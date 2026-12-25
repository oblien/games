// The game on the network: one world on the host, slots, snapshots, shared facts, checkpoint. Owned by the core package.
// Baseline: rounds start and end, people take slots, bots fill, late joiners take over a bot, leavers leave one behind.
import { createNet } from '../../../../shared/net.js';
import { BOT_NAMES, KIDS, MATCH, kidById, pitchFor, twistById } from '../data.js';
import { CHECKPOINT_VERSION, HOLD, encodeSnap, KEEPER_STATES, KEEPER0, KID_STATES, LAUNCHES, NOBODY, packLaunch, PHASES, PRESSES } from '../protocol.js';
import { KEEPER_IDS } from '../data.js';
import { addKid, ballNow, createWorld, everyone, press, setKeeper, setState } from '../sim/world.js';
import { think } from '../sim/bots.js';
import { MODES } from '../sim/modes/index.js';
import { lobby, perSide } from './lobby.js';

const num = (v, a, b) => Math.max(a, Math.min(b, Number.isFinite(+v) ? +v : 0));
/**
 * @param {object} game   ONVO's context
 * @param {{ onSnapshot:Function, onEvent:Function, onShared:Function, onPhase:Function, onPlayers:Function }} view   callbacks of the presenter and main.js
 */
export function createGameNet(game, view) {
  const fresh = () => ({ W: null, play: { mode: 'street', size: 'S', place: 'park', twist: 'none', bots: 'normal', length: MATCH.length, score: [0, 0], tally: [0, 0], light: false, keepers: ['kevin', 'kevin2'], cards: [], picker: -1, next: 'none', extra: null }, slots: Array(8).fill(null), people: {}, memory: {} });

  /** Builds the pitch for a round (or the warm-up) and puts everybody on it. */
  function setup(s, ctx, warm) {
    const o = s.lobby.opts, teams = !warm && o.mode === 'street', bots = o.bots !== 'off', people = ctx.seats, side = {};
    people.forEach((p, n) => { side[p.id] = teams ? s.lobby.seats[p.id]?.team ?? n % 2 : o.mode === 'heads' && !warm ? 0 : n % 2; });
    const sizes = [0, 1].map((t) => people.filter((p) => side[p.id] === t).length), each = teams || warm ? perSide(people.length, Math.max(...sizes), bots) : 0;
    const twist = twistById[s.play.next] ?? twistById.none;
    Object.assign(s.play, { mode: warm ? 'street' : o.mode, size: teams || warm ? pitchFor(each) : 'S', place: o.place, twist: twist.id, next: 'none', bots: o.bots, length: o.length, score: [0, 0], light: false, cards: [], extra: null });
    const W = (s.W = createWorld({ size: s.play.size, place: s.play.place, mods: twist.mod, seed: Math.round(ctx.time) + s.lobby.round * 7919 }));
    W.time = ctx.time; W.warm = warm;
    s.slots = Array(8).fill(null); s.memory = {};
    const used = new Set();
    const put = (i, seat, t) => {
      const pref = seat ? s.people[seat.id] ?? {} : {}, free = KIDS.findIndex((k, n) => !used.has(n) && (n * 5 + i) % 3 !== 1), kid = seat ? kidById[s.lobby.seats[seat.id]?.pick]?.i ?? 0 : Math.max(0, free);
      s.slots[i] = { seat: seat?.index ?? -1, id: seat?.id ?? null, name: seat ? '' : BOT_NAMES[(i * 3 + s.lobby.round) % BOT_NAMES.length], side: t, kid, alt: used.has(kid), party: pref.party ?? KIDS[kid].party, wheels: !!pref.wheels, away: false, style: 0 };
      used.add(kid);
      addKid(W, { i, id: seat?.id ?? 'bot-' + i, side: t, kid, human: !!seat, wheels: !!pref.wheels });
    };
    people.slice(0, 8).forEach((p, i) => put(i, p, side[p.id]));
    let i = people.length;
    if (each) for (const t of [0, 1]) for (let n = sizes[t]; n < (bots ? each : Math.max(1, sizes[t])) && i < 8; n++) put(i++, null, t);
    else if (bots && o.mode === 'keepup') while (i < 4) put(i++, null, i % 2);
    else if (bots && o.mode === 'heads') while (i < 2) put(i++, null, 0);
    const keepers = twist.mod.keepers ?? ['kevin', 'kevin2'];
    s.play.keepers = keepers;
    setKeeper(W, 0, keepers[0]); setKeeper(W, 1, keepers[1]);
    MODES[s.play.mode].start(W, { length: o.length, bots: o.bots, tally: s.play.tally });
  }
  const slotOf = (s, seat) => s.slots.findIndex((x) => x && x.id === seat.id);
  /** A person sits down in the place of a bot, on the side with fewer people. */
  function enter(s, seat, ctx) {
    if (!s.W || slotOf(s, seat) >= 0) return;
    const count = [0, 1].map((t) => s.slots.filter((x) => x?.id && x.side === t).length), seats = s.slots.map((x, i) => ({ x, i })).filter(({ x }) => x && !x.id).sort((a, b) => count[a.x.side] - count[b.x.side]);
    const place = seats[0];
    if (!place) return; // full: watches until the next kick-off
    const { i, x } = place, kid = kidById[s.lobby.seats[seat.id]?.pick]?.i ?? x.kid;
    Object.assign(x, { id: seat.id, seat: seat.index, name: '', kid, away: false });
    Object.assign(s.W.kids[i], { id: seat.id, human: true, kid, mod: { ...KIDS[kid].mod } });
    MODES[s.play.mode].join?.(s.W, s.W.kids[i]);
  }
  function exit(s, seat) {
    const i = slotOf(s, seat);
    if (i < 0) return;
    Object.assign(s.slots[i], { id: null, seat: -1, name: BOT_NAMES[(i * 3) % BOT_NAMES.length] });
    s.W.kids[i].human = false; s.W.kids[i].id = 'bot-' + i;
    MODES[s.play.mode].leave?.(s.W, s.W.kids[i]);
  }

  const net = createNet(game, {
    tick: 60, snapshotHz: 15, neutral: { x: 0, z: 0, h: 0 },
    init: (ctx) => ({ ...fresh(), lobby: lobby.init(ctx) }),
    checkpoint: (s) => ({ v: CHECKPOINT_VERSION, lobby: s.lobby, play: s.play, people: s.people, clock: s.W?.clock ?? 0, score: s.W?.mode?.score ?? [0, 0] }),
    handover: (s) => s,
    restore: (saved, ctx, last) => {
      const s = { ...fresh(), ...(saved ?? {}) };
      s.lobby = lobby.restore(saved?.lobby, last.shared?.lobby, ctx);
      s.play = { ...s.play, ...(last.shared?.play ?? {}) };
      if (!s.W) { const again = { clock: saved?.clock, score: saved?.score ?? s.play.score }; setup(s, ctx, s.lobby.phase === 'lobby'); if (s.lobby.phase === 'play' && again.clock) { s.W.clock = again.clock; if (s.W.mode.score) s.W.mode.score = [...again.score]; } }
      return s;
    },
    join(s, seat, ctx) { lobby.join(s.lobby, seat, ctx); if (!s.W) setup(s, ctx, true); else enter(s, seat, ctx); },
    leave(s, seat, ctx) { exit(s, seat); lobby.leave(s.lobby, seat, ctx); },
    input: (s, seat, d) => { const x = num(d?.x, -1, 1), z = num(d?.z, -1, 1), l = Math.max(1, Math.hypot(x, z)); return { x: x / l, z: z / l, h: num(d?.h, 0, 31) | 0 }; },
    action(s, seat, name, data, ctx) {
      if (lobby.owns(name)) return lobby.action(s.lobby, seat, name, data, ctx);
      if (name === 'profile') { s.people[seat.id] = { party: KIDS.some((k) => k.party === data?.party) ? data.party : undefined, wheels: !!data?.wheels }; return null; }
      if (!(name in PRESSES)) throw Error('Unknown action');
      const k = s.W?.kids[slotOf(s, seat)];
      if (!k) return null;
      if (!MODES[s.play.mode].press(s.W, k, name, data ?? {})) press(s.W, k, name, data ?? {});
      return null;
    },
    step(s, dt, ctx) {
      const change = lobby.step(s.lobby, ctx);
      if (change === 'countdown' || change === 'lobby') setup(s, ctx, change === 'lobby');
      const W = s.W;
      if (!W) return;
      if (s.lobby.phase === 'countdown') { W.time = ctx.time; if (change !== 'countdown') return; }
      if (change === 'play') setup(s, ctx, false);
      if (s.lobby.phase === 'results') { W.time = ctx.time; return; }
      for (const seat of ctx.seats) { const k = s.W.kids[slotOf(s, seat)]; if (k) { const d = ctx.input(seat); k.stick = { x: d.x, z: d.z }; k.held = d.h; } }
      for (const k of everyone(s.W)) if (!k.human || k.held & HOLD.auto) think(s.W, k, s.play.bots === 'off' ? 'normal' : s.play.bots, (s.memory[k.i] ??= {}));
      s.W.time = ctx.time - dt * 1000;
      if (s.W.warm) s.W.clock = MATCH.length;
      MODES[s.play.mode].step(s.W, dt);
      for (const [name, data] of s.W.out) ctx.broadcast(name, name === 'ball' ? { l: packLaunch(data.l) } : data);
      s.W.out.length = 0;
      if (s.W.mode?.score) s.play.score = [...s.W.mode.score];
      s.play.extra = MODES[s.play.mode].extra(s.W);
      const r = !s.W.warm && MODES[s.play.mode].over(s.W);
      if (r) {
        if (s.play.mode === 'street' && r.win >= 0) s.play.tally[r.win]++;
        const who = (i) => s.slots[i]?.id ?? 'bot-' + i;
        lobby.finish(s.lobby, { ...r, rows: r.rows.map((x) => ({ ...x, id: who(x.i) })), awards: r.awards.map((a) => ({ ...a, player: who(a.i) })) }, ctx);
      }
    },
    snapshot: (s) => snap(s.W),
    shared: (s) => ({ lobby: lobby.view(s.lobby), play: s.play, ...Object.fromEntries(s.slots.map((x, i) => ['s' + i, x && { seat: x.seat, name: x.name, side: x.side, kid: x.kid, alt: x.alt, party: x.party, wheels: x.wheels, away: x.away, style: s.W?.kids[i]?.stats.style ?? 0 }])) }),
    onSnapshot: (d, info) => view.onSnapshot(d, info),
    onEvent: (name, data, info) => view.onEvent(name, data, info),
    onShared: (shared, changed) => view.onShared?.(shared, changed),
    onPhase: (phase) => view.onPhase?.(phase),
    onPlayers: () => view.onPlayers?.(),
  });
  return net;
}
/** World -> snapshot text. */
export function snap(W) {
  if (!W) return encodeSnap({ ph: 0, clock: 0, kids: [], keepers: [], ball: null });
  const now = W.frozen || W.time, secs = (at) => Math.max(0, (now - at) / 1000), b = W.ball, p = ballNow(W, now), l = b.launch;
  return encodeSnap({
    ph: PHASES.indexOf(W.phase), clock: W.clock,
    kids: everyone(W).map((k) => ({ i: k.i, x: k.x, z: k.z, yaw: k.yaw, st: KID_STATES.indexOf(k.st), t: secs(k.at), cool: Math.min(7, Math.ceil(Math.max(0, k.cool - now) / 250)), hold: k.charge || k.lob ? Math.min(15, (secs(k.charge || k.lob) / 0.9) * 15) : 0 })),
    keepers: W.keepers.filter(Boolean).map((k) => ({ who: KEEPER_IDS.indexOf(k.who), x: k.x, z: k.z, st: KEEPER_STATES.indexOf(k.st), t: secs(k.at), dir: k.dir, h: k.h })),
    ball: { own: b.own, heat: b.heat, dead: b.dead, id: l?.id ?? W.launches, age: l ? secs(l.t0) : 0, p: l ? { x: l.p[0], y: l.p[1], z: l.p[2] } : { x: p.x, y: p.y, z: p.z }, v: l ? { x: l.v[0], y: l.v[1], z: l.v[2] } : { x: 0, y: 0, z: 0 }, kind: l ? LAUNCHES.indexOf(l.kind) : 0, by: l ? l.by : b.own, q: l?.q ?? 0 },
  });
}
export { KEEPER0, NOBODY, setState };
