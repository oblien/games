// A stand-in for the real session (src/net/session.js) with the same interface and no rules: people walk around, every ability,
// mark, combo, chicken and hazard happens again and again. Views can be built and photographed before the rules exist.
//
//   const session = createMockSession(game);          session.demo.fire('hit', { by: 0, to: 3, what: 'mage.smash', amount: 140, how: 'heavy' })
//   session.demo.play('warrior.smash')                the whole chain of events of one ability
//   session.demo.screen('title' | 'lobby' | 'countdown' | 'play' | 'draft' | 'results')   session.demo.pause(true)   session.demo.calm() no script, only what you fire
import { ABILITIES, ability } from '../data/abilities.js';
import { ARENAS } from '../data/arenas.js';
import { CLASSES, CLASS_IDS } from '../data/classes.js';
import { MARKS } from '../data/marks.js';
import { unitColor } from '../data/palette.js';
import { fireRadius } from '../sim/arena.js';
import { makeDrive, stepBody } from '../sim/body.js';
import { lineup } from '../sim/lineup.js';
import { makeLobby } from '../lobby.js';
import { bits, emptyFrame, packEvent, readEvent, STATUS } from '../protocol.js';

const NAMES = ['You', 'Mia', 'Leo', 'Ana', 'Tom', 'Grumbold', 'Professor Bang', 'Pim'];
const flag = (name) => 1 << STATUS.indexOf(name);

export function createMockSession(game, { size = 3, arena = 'tusk', screen = 'play' } = {}) {
  const frame = emptyFrame(), listeners = new Set(), changes = new Set(), later = [];
  const bodies = frame.units.map(() => ({ x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, radius: 0.45, drive: null }));
  let intent = { x: 0, z: 0, yaw: 0, strike: false, flex: false }, time = 0, paused = false, script = true, beat = 0, thing = 0, zone = 0;
  const m = frame.match;
  Object.assign(m, { n: 1, mode: 'arena', arena, size, phase: 'fight', round: 2, score: [1, 0], startsAt: 0, endsAt: 0, seed: 7 });
  frame.screen = screen;
  const count = size * 2;

  function setup() {
    frame.units.forEach((u, i) => {
      if (i >= count) return;
      const team = i % 2, cls = CLASS_IDS[i % CLASS_IDS.length];
      Object.assign(u, { on: true, seat: 's' + i, name: NAMES[i], isBot: i > 4, me: i === 0, ally: team === 0, cls, team, color: unitColor(team, i, m.ffa), form: 'fighter', hpMax: CLASSES[cls].health, hp: 1 - i * 0.07, hype: 20 + i * 12, hat: i === 2 ? 'party' : 'none', size: 1 });
      const a = (i / count) * Math.PI * 2;
      Object.assign(bodies[i], { x: Math.sin(a) * 7, z: Math.cos(a) * 7 + 4, yaw: a + Math.PI, radius: CLASSES[cls].radius });
    });
    frame.me = frame.watch = frame.units[0];
    frame.tally = frame.units.map((_, i) => [i, 1, 2, 900 + i * 210, i * 80, 40 + i * 11]);
  }
  setup();

  function fire(name, data) {
    const ev = { ...readEvent(packEvent(name, data)), at: time * 1000, local: !!data?.local };
    react(ev);
    for (const fn of listeners) fn(ev, frame);
    return ev;
  }
  const after = (ms, fn) => later.push([time + ms / 1000, fn]);
  const act = (slot, name, castT = 0) => Object.assign(frame.units[slot], { act: name, actT: 0, castT });

  /** What the snapshot would say after an event. Rough, only for looks. */
  function react(e) {
    const to = frame.units[e.to], by = frame.units[e.by];
    if (e.name === 'use' && by) act(e.by, e.what.endsWith('.strike') ? 'strike' + (1 + (beat % 3)) : { mark: 'mark', smash: 'smash', dash: 'dash', hush: 'hush', ult: 'ult', big: 'channel' }[e.what.split('.')[1]] ?? 'none');
    if (e.name === 'cast') act(e.by, 'cast', e.ms / 1000);
    if (e.name === 'castEnd') act(e.by, e.how === 'done' ? 'release' : 'none');
    if (e.name === 'hit' && to) to.hp = to.hp - e.amount / to.hpMax < 0.08 ? 1 : to.hp - e.amount / to.hpMax;
    if (e.name === 'heal' && to) to.hp = Math.min(1, to.hp + e.amount / to.hpMax);
    if (e.name === 'mark' && to) Object.assign(to, { mark: e.mark, markT: e.ms / 1000, markBy: e.by });
    if (e.name === 'pop' && to) to.mark = 'none';
    if (e.name === 'cc' && to) {
      const key = { stun: 'stun', root: 'root', down: 'down', disarm: 'unarmed', slow: 'slow', immune: 'immune' }[e.kind];
      if (key) {
        to.status |= flag(key);
        after(e.ms, () => (to.status &= ~flag(key)));
      }
      if (e.kind === 'stun' || e.kind === 'down') act(e.to, e.kind);
      if (e.kind === 'chicken') {
        to.form = 'chicken';
        after(e.ms, () => ((to.form = 'fighter'), act(e.to, 'none')));
      }
    }
    if (e.name === 'knock' && to) {
      bodies[e.to].drive = { kind: 'knock', vx: e.vx, vz: e.vz, left: e.ms / 1000, time: e.ms / 1000, hop: 0.9, drag: 0.8 };
      act(e.to, 'down');
    }
    if (e.name === 'slip' && to) act(e.to, 'down');
    if (e.name === 'fall' && to) {
      act(e.to, 'fall');
      after(1400, () => (to.form = 'egg'));
      after(2400, () => fire('hatch', { to: e.to, as: 'chicken', x: to.x, z: to.z }));
      after(9000, () => fire('hatch', { to: e.to, as: 'fighter', x: to.x, z: to.z }));
    }
    if (e.name === 'hatch' && to) Object.assign(to, { form: e.as === 'chicken' ? 'chicken' : 'fighter', hp: 1, act: 'hatch', actT: 0 });
    if (e.name === 'ult' && by) {
      by.status = e.on ? by.status | flag('ult') : by.status & ~flag('ult');
      by.hype = 0;
    }
    if (e.name === 'flex' && by) act(e.by, e.how === 'start' ? 'flex' : 'none');
    if (['peck', 'bawk'].includes(e.name) && by) act(e.by, e.name);
    if (e.name === 'egg') frame.things.push({ id: thing++ % 64, kind: 'egg', x: e.x, y: 0, z: e.z, yaw: 1, state: 1, team: by?.team ?? 2, until: time + 12 });
    if (e.name === 'zone') frame.zones.push({ id: ++zone, shape: e.shape, what: e.what, by: e.by, ally: !!by?.ally, x: e.x, z: e.z, yaw: e.yaw, r: e.r, angle: e.angle, t: 0, left: e.ms / 1000, total: e.ms / 1000 });
    if (e.name === 'crown') {
      for (const u of frame.units) u.status &= ~flag('crown');
      if (to) to.status |= flag('crown');
    }
  }

  /** All events of one ability from `by` to `to`, with the right timing. */
  function play(id, by = frame.units.findIndex((u) => u.on && u.cls === id.split('.')[0]), to = null) {
    const a = ABILITIES[id], me = frame.units[by];
    if (!me) return;
    to ??= frame.units.findIndex((u) => u.on && u.team !== me.team);
    const enemy = frame.units[to], yaw = Math.atan2(enemy.x - me.x, enemy.z - me.z), dx = Math.sin(yaw), dz = Math.cos(yaw), base = { by, to, what: id, x: me.x, z: me.z, yaw };
    if (!a) {
      fire('use', base);
      const ranged = CLASSES[me.cls].strike.ranged, ms = ranged ? 350 : 120;
      if (ranged) fire('shot', { ...base, ms });
      return after(ms, () => fire('hit', { by, to, what: id, amount: 40, how: 'plain' }));
    }
    const land = (how = 'heavy') => {
      if (a.damage) fire('hit', { by, to, what: id, amount: a.damage, how });
      if (a.knock > 1) fire('knock', { by, to, x: enemy.x, z: enemy.z, vx: (dx * a.knock) / 0.36, vz: (dz * a.knock) / 0.36, ms: 600 });
      if (a.stun) fire('cc', { by, to, kind: 'stun', ms: a.stun * 1000 });
      if (a.root) fire('cc', { by, to, kind: 'root', ms: a.root * 1000 });
    };
    if (a.button === 'big' && a.cast) {
      fire('cast', { by, to, what: id, ms: a.cast * 1000 });
      return after(a.cast * 1000 + 200, () => {
        fire('castEnd', { by, to, what: id, how: 'done' });
        if (a.heal) fire('heal', { by, to: by, what: id, amount: a.heal });
        if (a.chicken) fire('cc', { by, to, kind: 'chicken', ms: a.chicken * 1000 });
        if (a.steal) fire('hype', { to: by, from: to, amount: a.steal, why: 'steal' }), fire('cc', { by, to, kind: 'disarm', ms: 3000 });
        if (a.damage) land();
      });
    }
    fire('use', base);
    if (a.button === 'mark') {
      if (a.speed) fire('shot', { ...base, ms: 260 });
      after(a.speed ? 260 : a.windup * 1000, () => (land('plain'), fire('mark', { by, to, mark: CLASSES[a.cls].mark, ms: 6000 })));
    } else if (a.button === 'smash') {
      if (a.shape === 'circle') fire('zone', { id: 0, by, what: id, shape: 'circle', x: me.x, z: me.z, yaw, r: a.range, angle: 0, ms: a.windup * 1000 });
      if (a.shape === 'cone') fire('zone', { id: 0, by, what: id, shape: 'cone', x: me.x, z: me.z, yaw, r: a.range, angle: (a.cone * Math.PI) / 180, ms: a.windup * 1000 });
      after(a.windup * 1000, () => {
        fire('boom', { by, what: id, x: a.shape === 'target' ? enemy.x : me.x, z: a.shape === 'target' ? enemy.z : me.z, r: a.range });
        if (enemy.mark !== 'none') fire('pop', { by, to, mark: enemy.mark, owner: enemy.markBy, how: enemy.markBy === by ? 'own' : 'friend', amount: MARKS[enemy.mark].friend });
        land();
      });
    } else if (a.button === 'dash') bodies[by].drive = makeDrive(a.shape === 'line' ? 'dash' : 'leap', dx, dz, Math.min(a.range, 7), a.shape === 'blink' ? 0.05 : a.range / a.speed, { hop: a.hop ?? 0 });
    else if (a.button === 'hush') after(120, () => fire('hush', { by, to, ok: 1 }));
    else if (a.button === 'big') for (let i = 0; i < a.channel.ticks; i++) after(300 + i * 480, () => land('plain'));
    else if (a.button === 'ult') {
      after(500, () => fire('ult', { by, on: 1 }));
      after(500 + a.time * 1000, () => fire('ult', { by, on: 0 }));
      if (id === 'mage.ult') for (let i = 0; i < 4; i++) after(900 + i * 1000, () => {
        fire('zone', { id: 0, by, what: id, shape: 'circle', x: enemy.x, z: enemy.z, yaw: 0, r: a.radius, angle: 0, ms: a.warn * 1000 });
        const { x, z } = enemy;
        after(a.warn * 1000, () => (fire('boom', { by, what: id, x, z, r: a.radius }), land()));
      });
    }
  }
  const extras = [
    () => fire('fall', { to: 5, by: 0, help: 2, what: 'paladin.smash' }), () => fire('egg', { by: 4, x: frame.units[3].x + 1, z: frame.units[3].z }), () => fire('slip', { to: 3, by: 4, x: frame.units[3].x, z: frame.units[3].z }),
    () => fire('bonk', { by: 0, to: 1, kind: 'spikes', x: 17, z: 0 }), () => fire('flex', { by: 0, how: 'start' }), () => fire('flex', { by: 0, how: 'fail' }), () => fire('say', { by: 2, line: 'smash' }),
    () => fire('stage', { kind: 'warn', x: 0, z: -30, yaw: 0, ms: 2500 }), () => fire('stage', { kind: m.arena === 'tusk' ? 'barrels' : 'roar', x: 0, z: -30, yaw: 0, ms: 4000 }), () => fire('stage', { kind: 'drumstick', x: 3, z: 3, yaw: 0, ms: 0 }),
    () => fire('crown', { to: 2, from: null }), () => fire('punt', { by: 0, to: 5, vx: 16, vz: 4 }), () => fire('peck', { by: 5, to: 0 }), () => fire('bawk', { by: 5 }), () => fire('free', { by: 3 }),
  ];
  const order = Object.keys(ABILITIES).filter((id) => !id.endsWith('.ult')).concat(CLASS_IDS.map((c) => c + '.ult'));

  // A lobby that reacts to clicks, a boon draft and results, so that every screen can be built.
  const lobby = makeLobby(), L = lobby.init(), seats = frame.units.slice(0, count).map((u) => ({ id: u.seat, index: u.slot, name: u.name, isBot: u.isBot, isHost: u.slot === 0, connected: true, owner: null }));
  const fake = { seats, solo: true, get time() { return time * 1000; }, seat: (id) => seats.find((x) => x.id === id), save() {}, addBot() {}, removeBot() {} };
  for (const seat of seats) lobby.join(L, seat);
  frame.units.slice(0, count).forEach((u) => Object.assign(L.seats[u.seat], { pick: u.cls, team: u.team, ready: u.slot > 1 }));
  L.results = {
    title: 'Tusk Clan wins the night 3-2', subtitle: 'Best of five', winners: ['s0', 's2', 's4'],
    rows: frame.units.slice(0, count).map((u) => ({ id: u.seat, takedowns: 6 - u.slot, falls: u.slot, damage: 5200 - u.slot * 610, healing: u.slot * 420, fame: 180 - u.slot * 17 })),
    awards: [{ id: 'librarian', player: 's0', n: 6 }, { id: 'eggface', player: 's1', n: 4 }, { id: 'bestfriends', player: 's2', with: 's4', n: 5 }, { id: 'drama', player: 's3', n: 7 }, { id: 'nurse', player: 's4', n: 1240 }, { id: 'pinball', player: 's5', n: 5 }],
  };
  function show(name) {
    if (name === 'draft') {
      m.phase = 'draft';
      frame.draft = { endsAt: time * 1000 + 8000, cards: frame.units.map((_, i) => [['bigweapon', 'loudmouth', 'bowling'], ['hotfeet', 'lunch', 'flock', 'spiky']][i % 2]), picked: frame.units.map((_, i) => (i === 2 ? 'goose' : null)) };
      name = 'play';
    } else (m.phase = 'fight'), (frame.draft = null);
    if (name === 'play' && frame.screen !== 'play') setup();
    frame.screen = name;
    Object.assign(session.net, { online: name !== 'title', phase: name === 'title' ? 'solo' : 'live' });
    Object.assign(L, { phase: name === 'title' ? 'lobby' : name, startsAt: time * 1000 + 3200, endsAt: time * 1000 + 24000 });
    session.net.shared = { lobby: lobby.view(L), night: { score: [3, 2], matches: 5 } };
    for (const fn of changes) fn();
  }
  const session = {
    frame, lobby: lobby.def,
    net: { phase: 'live', isHost: true, online: true, me: { id: 's0', index: 0, name: 'You', isHost: true }, players: frame.units.slice(0, count).map((u) => ({ id: u.seat, index: u.slot, name: u.name, color: u.color, connected: true, isBot: u.isBot, isHost: u.slot === 0 })), player: (id) => session.net.players.find((p) => p.id === id), byIndex: (i) => session.net.players[i], act: (name, data) => session.act(name, data), time: () => time * 1000, hostTime: () => time * 1000, delay: 0, rtt: 40, shared: {}, stats: {}, leaveReason: null },
    handlers: {},
    setIntent: (next) => Object.assign(intent, next),
    press(button) {
      const me = frame.me;
      if (me.cd[button] > 0) return fire2('deny', { what: button, why: 'cooldown' }), false;
      play(me.cls + '.' + button, me.slot, frame.target?.slot);
      me.cd[button] = ability(me.cls, button).cd;
      return true;
    },
    lock(slot) {
      const foes = frame.units.filter((u) => u.on && !u.ally);
      frame.target = slot === 'next' ? foes[(foes.indexOf(frame.target) + 1) % foes.length] : slot == null ? null : frame.units[slot];
    },
    async act(name, data) {
      if (name === 'boon' && frame.draft) frame.draft.picked[0] = data.id;
      else if (name === 'say') fire('say', { by: 0, line: data.line });
      else if (lobby.owns(name)) {
        lobby.action(L, seats[0], name, data, fake);
        frame.units.slice(0, count).forEach((u) => ((u.cls = L.seats[u.seat].pick), (u.team = L.seats[u.seat].team ?? u.slot)));
      }
      session.net.shared = { ...session.net.shared, lobby: lobby.view(L) };
      for (const fn of changes) fn();
      return null;
    },
    onEvent: (fn) => (listeners.add(fn), () => listeners.delete(fn)), onChange: (fn) => (changes.add(fn), () => changes.delete(fn)),
    dispose() {},
    update(dt) {
      frame.dt = Math.min(dt, 0.1);
      if (paused) return ((frame.dt = 0), frame);
      time += frame.dt;
      frame.time = time;
      frame.clock = time;
      frame.fire = fireRadius(time % 130);
      frame.heat = 0.35 + 0.3 * Math.sin(time * 0.5);
      for (let i = later.length - 1; i >= 0; i--) if (later[i] && later[i][0] <= time) later.splice(i, 1)[0][1]();
      if (frame.screen !== 'play') {
        const crew = frame.units.filter((u) => u.on), kind = frame.screen === 'results' ? 'results' : frame.screen === 'title' ? 'title' : 'lobby';
        lineup(crew, kind, m.ffa, 0).forEach((place, i) => {
          Object.assign(crew[i], { y: 0, vx: 0, vz: 0, status: 0, mark: 'none' }, place, { actT: crew[i].act === place.act ? crew[i].actT + frame.dt : 0 });
          Object.assign(bodies[crew[i].slot], { x: place.x, z: place.z, yaw: place.yaw, vx: 0, vz: 0, drive: null });
        });
        frame.zones = [];
        frame.things = [];
        frame.fire = 99;
        return frame;
      }
      if (script && time > beat * 0.9 + 1) {
        const n = beat++;
        if (n % 3 === 2) extras[((n / 3) | 0) % extras.length]();
        else play(order[n % order.length]);
        if (n % 2) play(CLASS_IDS[n % 5] + '.strike');
      }
      frame.units.forEach((u, i) => {
        if (!u.on) return;
        const b = bodies[i], still = u.status & (flag('stun') | flag('down') | flag('root')) || ['cast', 'flex', 'fall', 'down', 'stun'].includes(u.act);
        const a = time * 0.35 + i * 1.3, want = u.me ? intent : { x: Math.sin(a), z: Math.cos(a), yaw: a };
        if (!paused) stepBody(m.arena, b, want, still || u.form === 'egg' ? 0 : CLASSES[u.cls].speed * (u.me ? 1 : 0.55), frame.dt);
        Object.assign(u, { x: b.x, y: b.y, z: b.z, yaw: b.yaw, vx: b.vx, vz: b.vz, actT: u.actT + frame.dt, markT: Math.max(0, u.markT - frame.dt), hype: Math.min(100, u.hype + frame.dt * 2) });
        if (u.markT <= 0) u.mark = 'none';
        if (u.actT > (u.act === 'channel' ? 2.4 : u.act === 'cast' ? 9 : u.act === 'fall' ? 1.4 : 0.8) && !['stun', 'down'].includes(u.act)) u.act = 'none';
        if (['stun', 'down'].includes(u.act) && u.actT > 1.1) u.act = 'none';
        for (const key in u.cd) u.cd[key] = Math.max(0, u.cd[key] - frame.dt);
      });
      frame.target = frame.target?.on ? frame.target : frame.units.find((u) => u.on && !u.ally) ?? null;
      frame.zones = frame.zones.filter((z) => ((z.left -= frame.dt), (z.t = 1 - z.left / z.total), z.left > 0));
      frame.things = frame.things.filter((t) => !t.until || t.until > time);
      return frame;
    },
    demo: {
      fire, play, order, extras: extras.length, frame, extra: (i) => extras[i](),
      pause: (on) => (paused = on), calm: () => (script = false),
      screen: show,
      arena(id) {
        if (ARENAS[id]) m.arena = id;
      },
      place: (slot, x, z, yaw = 0) => Object.assign(bodies[slot], { x, z, yaw, vx: 0, vz: 0, drive: null }),
      status: (slot, names) => (frame.units[slot].status = bits(names)),
      time: (t) => (time = t),
    },
  };
  show(screen);
  function fire2(name, data) {
    for (const fn of listeners) fn({ name, at: time * 1000, local: true, ...data }, frame);
  }
  return session;
}
