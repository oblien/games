// One world: the hall, all ants, all people, one fixed step. No DOM, no three.js, no Math.random, no Date.
import { MAX_ANTS, SLOTS } from '../tune.js';
import { createRng, buildHall, anywhere, mouth } from './halls.js';
import { steer, settle } from './steer.js';
import { newAnt, dress, busy, freeAnt, wanted, think, ACT, NONE, LEAF, SUGAR } from './crowd.js';
import { planDay, stepSignals, stepTingle } from './signals.js';
import { newPerson, comeBack, thinkPerson, afterMove, through, stepFree, bodyOf } from './thieves.js';
import { MODES, RULES } from './modes/index.js';
import { TWISTS } from './twists.js';

/**
 * people: [{ name?, bot?, id? } | null] by slot, at most SLOTS. opts: { len } seconds, only where the mode allows it.
 * w.out collects events as [name, data, slot or -1]. slot -1 is public, so it must never say which ant is whose.
 */
export function createWorld({ hall = 'queen', mode = 'heist', twist = 'none', seed = 1, people = [], opts = {}, id = 1 } = {}) {
  const rng = createRng(seed), M = MODES[mode] ?? MODES.heist, rules = { ...RULES, ...M.rules, ...(TWISTS[twist]?.rules ?? {}) };
  if (M.rules.gap && TWISTS[twist]?.rules?.gap) rules.gap = M.rules.gap * TWISTS[twist].rules.gap;
  const len = M.length(people, opts), h = buildHall(hall);
  const w = {
    id, seed, mode: M, modeId: M.id, twist, rules, hallId: h.id, hall: h, rng, t: 0, len, count: Math.max(1, people.filter(Boolean).length), over: false,
    ants: Array.from({ length: MAX_ANTS }, (_, i) => newAnt(i)), people: Array(SLOTS).fill(null),
    outside: [], ring: null, rings: 0, lastRite: 'hush', dark: null, jelly: null, jellyAt: len - 50, plan: planDay(rng.fork('day'), len, rules.gap, rules.day),
    wish: { x: 0, z: 0, speed: 0 }, out: [], log: [], counted: 0, sock: 0, m: null,
    trace: Array.from({ length: SLOTS }, () => []), beside: Array.from({ length: SLOTS }, () => Array(SLOTS).fill(0)), traceAt: 0,
    emit: (name, data, to = -1) => w.out.push([name, data, to]),
    /** All suits fall at once. The one moment at which everybody may know who was who. */
    reveal: () => w.emit('reveal', { who: w.people.filter((p) => p?.state === 'suit').map((p) => [p.slot, p.ant]) }),
  };
  people.forEach((p, slot) => p && slot < SLOTS && (w.people[slot] = newPerson(slot, p)));
  const real = wanted(w);
  for (let i = 0; i < real; i++) {
    if (i < real * 0.12) w.outside.push(rng.range(1, 6)); // some are out for leaves
    else spawnInside(w, -1);
  }
  for (const p of w.people) if (p) enter(w, p);
  M.start(w);
  return w;
}
function spawnInside(w, who) {
  const a = freeAnt(w), [x, z] = anywhere(w.hall, w.rng);
  dress(w, a, who, x, z, w.rng.range(-3.1, 3.1), NONE);
  if (who < 0) busy(w, a);
  // People start with something on their back as well, or empty hands at 0:00 would give them away.
  else if (w.rng.chance(0.55)) a.load = w.rng.pick([SUGAR, LEAF, LEAF]);
  return a;
}
/** Start of a round: in the middle of the crowd, nobody saw you come in. */
export function enter(w, p) {
  const a = spawnInside(w, p.slot);
  Object.assign(p, { state: 'suit', ant: a.i });
  p.stats.suit = w.t;
}
/** Somebody joins in the middle of a round: out of a crack within three seconds. */
export function addPerson(w, slot, more = {}) {
  w.people[slot] = newPerson(slot, { ...more, back: w.t + 2.5 });
  w.count = Math.max(1, w.people.filter(Boolean).length);
  return w.people[slot];
}
/** Somebody left: an ant's mind takes over the suit, nobody notices. */
export function dropPerson(w, slot) {
  const p = w.people[slot];
  if (!p) return;
  if (p.state === 'suit') w.ants[p.ant].who = -1;
  if (w.jelly?.by === slot) w.jelly.by = -1;
  w.people[slot] = null;
  w.count = Math.max(1, w.people.filter(Boolean).length);
}

export function stepWorld(w, dt) {
  if (w.over) return;
  w.t += dt;
  stepSignals(w);
  // Real ants outside: they bring leaves in, unless the shift is over for them.
  let inside = 0;
  for (const a of w.ants) if (a.on && a.who < 0) inside++;
  const goal = wanted(w);
  for (let i = w.outside.length - 1; i >= 0; i--) {
    if ((w.outside[i] -= dt) > 0) continue;
    w.outside.splice(i, 1);
    if (inside + w.outside.length >= goal) continue;
    const a = freeAnt(w), c = w.rng.int(0, w.hall.cracks.length - 1), m = mouth(w.hall, c);
    if (!a) continue;
    inside++;
    dress(w, a, -1, m.x, m.z, m.yaw, w.rng.chance(0.8) ? LEAF : NONE);
    if (w.sock > 0 && w.rng.chance(0.15)) a.sock = 0.4;
    a.at = 'crack' + c;
    if (a.load) a.path = w.hall.route(a.x, a.z, (a.to = 'garden'), a.side);
  }
  for (const p of w.people) if (p?.state === 'away' && w.t >= p.back) comeBack(w, p);
  for (const a of w.ants) {
    if (!a.on) continue;
    if (a.sock > 0) a.sock -= dt;
    if (a.act && a.act !== ACT.chase && w.t >= a.until) {
      const was = a.act;
      a.act = 0;
      if (was === ACT.squeeze) {
        if (a.who >= 0) {
          w.sock = a.load && w.rules.sock ? w.rules.sock : 0;
          through(w, w.people[a.who], a);
        } else (a.on = false), w.outside.push(w.rng.range(1.2, 6));
        continue;
      }
    }
    const p = a.who >= 0 ? w.people[a.who] : null;
    if (p) thinkPerson(w, p, a);
    else think(w, a, dt);
    const s = w.wish;
    steer(a, s.x, s.z, s.speed, dt);
    if (a.act !== ACT.squeeze) settle(a, w.hall, w.ants, p || a.to.startsWith('crack') ? 0.2 : 0.36);
    if (p) afterMove(w, p, a);
  }
  for (const p of w.people) if (p && (p.state === 'bare' || p.state === 'guard')) stepFree(w, p, dt, steer, settle);
  if (w.rules.tingle) stepTingle(w);
  w.mode.step(w, dt);
  // The public list only changes with the drum. A point at the moment an ant walks into a crack would give its owner away.
  if (w.rings !== w.counted) {
    w.counted = w.rings;
    for (const p of w.people) if (p) p.shown = p.score;
  }
  if (w.t >= w.traceAt) follow(w);
  if (w.t >= w.len) finish(w);
}
/** Once per second: where everybody is, and who walks next to whom. For "Who was who". */
function follow(w) {
  w.traceAt += 1;
  for (const p of w.people) {
    if (!p) continue;
    const a = bodyOf(w, p);
    w.trace[p.slot].push(a ? Math.round(a.x * 10) : 999, a ? Math.round(a.z * 10) : 999);
    if (p.state !== 'suit') continue;
    for (const q of w.people) if (q && q !== p && q.state === 'suit' && Math.hypot(a.x - w.ants[q.ant].x, a.z - w.ants[q.ant].z) < 2) w.beside[p.slot][q.slot]++;
  }
}
function finish(w) {
  w.over = true;
  for (const p of w.people) {
    if (!p) continue;
    p.shown = p.score;
    if (p.state === 'suit') p.stats.bestSuit = Math.max(p.stats.bestSuit, w.t - p.stats.suit);
  }
  w.reveal();
}
