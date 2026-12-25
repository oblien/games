// Helpers for the core tests: a table that calls the rules directly, and players in the fake room of the test kit.
import { fakeRoom } from '../../../../testkit/fake-room.mjs';
import { createNet } from '../../../../shared/net.js';
import { createRng } from '../../../../shared/rng.js';
import { createClient, createRules } from '../../src/core/index.js';
import { createQa } from '../../src/core/qa.js';
import { FLAG } from '../../src/core/wire.js';
import { KIND } from '../../src/core/tables.js';
import { MOVER } from '../../src/core/space.js';
import { yawTo } from '../../src/core/math.js';
import greybox from '../../src/worlds/greybox/index.js';

export { fakeRoom, greybox };
export const about = { worlds: { greybox }, playable: ['greybox'], defaultWorld: 'greybox' };

/** People and bots around the rules, no network. seat 0 is the host. */
export function table(people, options = {}) {
  const rules = createRules(about), log = [], sent = [], list = [], poses = [];
  let state = null;
  const human = (index) => ({ id: 'p' + index, index, name: 'Player ' + index, isBot: false, isHost: index === 0, connected: true, owner: 'owner' + index });
  const sort = () => list.sort((a, b) => a.index - b.index), free = () => { let i = 0; while (list.some((s) => s.index === i)) i++; return i; };
  const ctx = {
    time: 1000, tick: 0, dt: 1 / 30, solo: false, saves: 0, get seats() { return list.slice(); }, seat: (id) => list.find((s) => s.id === id), input: (seat) => poses[seat.index] ?? null,
    broadcast: (name, data) => void log.push({ ...data, name, time: ctx.time }), send: (seat, name, data) => void sent.push({ ...data, seat: seat.index, name, time: ctx.time }),
    addBot() { const index = free(), seat = { id: 'bot-' + index, index, name: 'Bot ' + index, isBot: true, isHost: false, connected: true, owner: null }; list.push(seat); sort(); rules.join(state, seat, ctx); return seat; },
    removeBot(id) { const seat = list.find((s) => s.id === id); list.splice(list.indexOf(seat), 1); rules.leave(state, seat, ctx); },
    save: () => void ctx.saves++,
  };
  for (let i = 0; i < people; i++) list.push(human(i));
  state = rules.init(ctx);
  for (const seat of list) rules.join(state, seat, ctx);
  Object.assign(state.lobby.opts, { fill: 0, ...options });
  const g = rules.game;
  const t = {
    rules, ctx, g, log, sent, poses, seats: list, get state() { return state; }, get round() { return state.round; },
    step(ms = 34) { for (const end = ctx.time + ms; ctx.time < end; ) { ctx.time += 1000 / 30; ctx.tick++; rules.step(state, 1 / 30, ctx); } return t; },
    enter: () => g.enter(state, ctx),
    act(index, name, data) { return rules.action(state, list.find((s) => s.index === index), name, data, ctx); },
    cat: (index) => state.round.cats.get(index),
    /** Straight into a phase */
    start(phase = 'hunt') {
      state.lobby.phase = 'play';
      t.enter();
      g.flow.startMatch();
      if (phase === 'role') return t;
      state.round.endsAt = ctx.time;
      t.step();
      if (phase === 'hide') return t;
      g.flow.startHunt();
      return t.step();
    },
    skip() { state.round.endsAt = ctx.time; return t.step(); },
    role: (role) => [...state.round.cats.values()].filter((c) => c.role === role),
    put(cat, x, z, yaw = 0) { t.enter(); g.warp(cat, x, g.space.floor(x, z)?.y ?? 0, z, yaw, 1); g.sync(cat); return cat; },
    /** An innocent of one kind with room around it */
    innocent: (test = () => true) => g.props.find((p) => !p.hook && p.on < 0 && t.round.open[p.zone] && test(KIND[Object.keys(KIND)[p.kind]], p)),
    dress(cat, kind) { t.enter(); g.verbs.dress(g, cat, KIND[kind].index, 0, cat.body.yaw); return cat; },
    /** A floor spot where a thing may lock, with sight to a second one */
    spot(kind) {
      t.enter();
      for (const p of g.props) {
        if (p.on >= 0 || p.hook || !t.round.open[p.zone]) continue;
        const s = g.space.settle(KIND[kind].index, p.x + 0.9, p.y, p.z + 0.6, 0, { reach: 1.2 });
        if (s && !g.shut(s.x, s.z)) return s;
      }
      return null;
    },
    pose(index, more = {}) {
      const c = t.cat(index), b = c.body;
      poses[index] = { warp: c.warp[0], x: b.x, y: b.y, z: b.z, yaw: b.yaw, lookYaw: c.lookYaw, lookPitch: 0, flags: FLAG.ground | FLAG.awake, seen: ctx.time, ...more };
      return t;
    },
    /** Puts a Patrol cat where nothing stands between its nozzle and thing `id` */
    facing(cat, id, metres = 1.6) {
      t.enter();
      const q = g.thing(id), k = Object.values(KIND)[q.kind], to = { x: q.x, y: q.y + k.h * 0.55, z: q.z };
      for (let a = 0; a < 6.28; a += 0.2) {
        const d = metres + Math.max(k.w, k.d) / 2, x = q.x + Math.sin(a) * d, z = q.z + Math.cos(a) * d, f = g.space.floor(x, z, q.y + 0.6);
        if (!f || g.shut(x, z) || g.space.blocked(x, f.y + 0.03, z, 0.24, 0.6)) continue;
        const o = { x, y: f.y + 0.74, z }, l = Math.hypot(to.x - x, to.y - o.y, to.z - z), hit = g.space.ray(o.x, o.y, o.z, (to.x - x) / l, (to.y - o.y) / l, (to.z - z) / l, 9, { radius: 0.12 });
        if (hit.id !== id) continue;
        t.put(cat, x, z, yawTo(q.x - x, q.z - z));
        return to;
      }
      return null;
    },
    /** Fires from cat a at a point */
    fire(cat, to, more = {}) {
      t.enter();
      const b = cat.body, o = { x: b.x, y: b.y + 0.74, z: b.z };
      cat.shotNo = (cat.shotNo ?? 0) + 1;
      return t.act(cat.seat, 'fire', { q: cat.shotNo, ...o, yaw: yawTo(to.x - o.x, to.z - o.z), pitch: Math.atan2(to.y - o.y, Math.hypot(to.x - o.x, to.z - o.z)), seen: ctx.time, ...more });
    },
    no: (index) => sent.filter((e) => e.name === 'you.no' && e.seat === index).at(-1),
  };
  return t;
}

// ---- in a room --------------------------------------------------------------------------------------------------------
export function sit(room, game) {
  const client = createClient(about), rules = createRules(about), net = createNet(game, { ...rules, ...client.handlers });
  client.bind(net, game);
  room.attach(game, net.handlers);
  return { net, client, rules, game, qa: createQa(net, client), controls: {}, frame: null, events: [], phases: [] };
}
export async function open(options) {
  const room = fakeRoom(options), list = room.games.map((game) => sit(room, game));
  await room.until(() => list.every((p) => p.net.phase === 'live'), 8000);
  return { room, list };
}
/** Pictures and time go on. each() returning false stops. think(p) may return Controls. */
export async function run(room, list, ms, each, frame = 33) {
  for (let t = 0; t < ms; t += frame) {
    for (const p of list) {
      if (p.away) continue;
      p.frame = p.client.update(frame / 1000, p.think ? p.think(p) : p.controls, { portrait: false });
      for (const e of p.frame.events) p.events.push(e);
      if (p.phases.at(-1) !== p.frame.match.phase) p.phases.push(p.frame.match.phase);
    }
    if (each && each(t) === false) return true;
    await room.advance(frame);
  }
  return false;
}
/** Somebody with thumbs: walks, hides, taunts, shoots, stomps and haunts through the same Controls the screen produces */
export function person(seed) {
  const rng = createRng(seed), m = { until: 0, turn: 0, go: 1, run: true, jump: false, next: 0, press: 0 };
  return (p) => {
    const f = p.frame, c = { move: { x: 0, y: 0, mag: 0 }, look: { dx: 0, dy: 0 }, turn: 0, taunt: -1, say: -1 };
    if (!f) return c;
    const { me } = f, t = f.clock, phase = f.match.phase, now = t > m.press;
    if (t > m.until) Object.assign(m, { until: t + rng.range(0.5, 2), turn: rng.range(-1.8, 1.8), go: rng.chance(0.85) ? 1 : 0, run: rng.chance(0.6), jump: rng.chance(0.3) });
    const walk = () => {
      Object.assign(c, { move: { x: 0, y: -m.go, mag: m.go }, run: m.run, jump: m.jump, jumpHeld: true, look: { dx: m.turn * f.dt, dy: 0 } });
      m.jump = false;
    };
    const push = (key, value = true, wait = 0.4) => {
      c[key] = value;
      m.press = t + wait;
    };
    if (me.role === 'patrol') {
      walk();
      c.mainHeld = t % 4 < 0.9;
      if (now && me.tools.stomp.ready && rng.chance(0.02)) push('stomp');
      if (now && me.tools.swat.show && me.tools.swat.ready) push('swat');
      if (now && rng.chance(0.004)) push('say', rng.int(0, 5), 3);
    } else if (me.role === 'ghost') {
      walk();
      if (now && me.target?.ok && me.energy >= 1) push(rng.pick(['main', 'main', 'hop', 'whistle']), true, 1.3);
    } else if (me.kind < 0) {
      walk();
      if (now && me.target?.ok && rng.chance(0.1)) push('main', true, 0.8);
      if (now && me.role === 'yard' && rng.chance(0.02)) push('stomp');
    } else if (!me.locked) {
      walk();
      if (now && (me.fit?.paws ?? 0) >= (f.match.left < 7 ? 0 : 2) && rng.chance(0.1)) push('lock', true, 0.7);
      if (now && rng.chance(0.01)) push('jump');
    } else {
      if (me.hopCue && Math.abs(me.hopCue.at) < 0.04) c.jump = true;
      if (now && phase !== 'hide' && rng.chance(0.004)) push('taunt', rng.int(0, 7), 3);
      if (now && phase !== 'hide' && me.tools.decoy.ready && rng.chance(0.002)) push('decoy');
      if (now && me.role === 'yard' && rng.chance(0.02)) push('jump');
    }
    return c;
  };
}
/** Everything a curious guest could read: broadcasts, motion messages and checkpoints of one player */
export function wiretap(game) {
  const heard = [], { emit, signal, save } = game;
  game.emit = (data, to) => (to === undefined && heard.push(['event', JSON.parse(JSON.stringify(data))]), emit.call(game, data, to));
  game.signal = (data) => (heard.push(['motion', JSON.parse(JSON.stringify(data))]), signal.call(game, data));
  game.save = (data) => (heard.push(['save', JSON.parse(JSON.stringify(data))]), save.call(game, data));
  return heard;
}
/** No complaint anywhere, and every message well inside the platform's limits */
export function healthy(room, list) {
  room.assertClean();
  for (const p of list) {
    const s = p.net.stats;
    if (s.warnings.length) throw Error(s.warnings.join('; '));
    if (s.snapshotMax > 1700) throw Error('snapshot of ' + s.snapshotMax + ' bytes');
    if (s.checkpointBytes > 7900) throw Error('checkpoint of ' + s.checkpointBytes + ' bytes');
  }
  if (room.counters.tooLarge) throw Error('too large');
}
export const ask = async (room, p, name, data) => {
  const [answer] = await Promise.all([p.client.act(name, data).then(() => 'ok', (e) => e.message), room.advance(600)]);
  return answer;
};
export const hostOf = (list) => list.find((p) => !p.away && p.net.state);
export { MOVER, KIND };
