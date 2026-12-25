// Sir Honks. System, see Hooks in world.js. OWNER: core.
// Mover states: 0 hisses before it runs, 1 runs after `by`, 2 bites, 3 leaves, 4 sits on its egg.
import { GOOSE, PACK } from '../tune.js';
import { BALE_GOLD } from '../content.js';
import { collide, distAt } from './arenas.js';
import { addBale, addMover, dropMover, emit, flying, live, packSize, rivals, scatter, toss } from './world.js';

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const turned = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
export const theGoose = (w) => w.movers.find((o) => o.kind === 'goose') ?? null;

/**
 * Wake the goose. It hunts the mower with the most lawn, or `target` (slot) when given.
 * `from`: -1 or 1, side of the lawn it comes from (Goose Whisperer in Neighbour Feud), 0 any. time: seconds it keeps running.
 * An awake goose just turns around and goes for the new target.
 */
export function wakeGoose(w, { target = -1, from = 0, time = GOOSE.time } = {}) {
  const prey = w.mowers[target] ?? favourite(w);
  if (!prey) return null;
  const old = theGoose(w);
  if (old && old.state < 2) {
    Object.assign(old, { by: prey.slot, last: -1, left: Math.max(old.left, time) });
    emit(w, 'goose', { state: 1, to: prey.slot, by: -1 });
    return old;
  }
  if (old) dropMover(w, old);
  const p = gate(w, prey, from);
  const g = addMover(w, { kind: 'goose', ...p, yaw: Math.atan2(prey.x - p.x, prey.z - p.z), by: prey.slot, left: time, wait: GOOSE.wake, last: -1, lastAt: -9, side: 1 });
  emit(w, 'goose', { state: 0, to: prey.slot, by: -1 });
  return g;
}
/** Free for all: the crown. Two teams: the biggest tower. */
function favourite(w) {
  const all = live(w);
  if (w.mode === 'rumble') return w.mowers[w.crown] ?? all.sort((a, b) => w.lawn.count[b.value] - w.lawn.count[a.value])[0];
  return all.sort((a, b) => b.pack.length - a.pack.length || w.lawn.count[b.value] - w.lawn.count[a.value])[0];
}
/** A place at the edge, far enough to run from. */
function gate(w, prey, from) {
  const X = w.arena.w / 2, Z = w.arena.h / 2;
  let best = { x: 0, z: 0 }, score = 1e9;
  for (let k = 0; k < 16; k++) {
    const t = (k / 16) * Math.PI * 2 + w.rng.range(0, 0.3);
    for (let part = 0.94; part > 0.5; part -= 0.06) {
      const p = { x: Math.cos(t) * X * part, z: Math.sin(t) * Z * part };
      if (distAt(w.arena, p.x, p.z) < 0.8) continue;
      const s = Math.abs(far(p, prey) - GOOSE.far) + (from && Math.sign(p.x) !== from ? 50 : 0) + (from ? Math.abs(X - Math.abs(p.x)) : 0);
      if (s < score) (score = s), (best = p);
      break;
    }
  }
  return best;
}
/**
 * Walk towards a point and around whatever stands in the way. For everything with legs. Remembers in o.side on which side it goes around.
 * @param {{x:number,z:number,yaw:number,side?:number}} o  @returns {number} metres left
 */
export function walk(w, o, x, z, speed, dt, turn = 8) {
  const want = Math.atan2(x - o.x, z - o.z), left = Math.hypot(x - o.x, z - o.z), side = o.side ?? 1;
  let best = want, cost = 1e9, way = 0;
  for (let k = 0; k <= 7 && cost > 0.01; k++)
    for (const s of k ? [side, -side] : [0]) {
      const yaw = want + s * k * 0.42, sx = Math.sin(yaw), sz = Math.cos(yaw);
      let free = 0;
      for (const r of [0.7, 1.4, 2.2, 3.2]) {
        if (r > left + 0.4) free = 3.2;
        else if (distAt(w.arena, o.x + sx * r, o.z + sz * r) < 0.35) break;
        else free = r;
      }
      const c = k * 0.42 * (s === side || !k ? 1 : 1.3) + (3.2 - free) * 1.6;
      if (c < cost) (cost = c), (best = yaw), (way = s);
    }
  if (way) o.side = way;
  const diff = turned(best - o.yaw);
  o.yaw = turned(o.yaw + Math.sign(diff) * Math.min(Math.abs(diff), turn * dt));
  const step = Math.min(left, speed * dt * Math.max(0.35, Math.cos(Math.min(Math.abs(diff), 1.3))));
  o.x += Math.sin(o.yaw) * step;
  o.z += Math.cos(o.yaw) * step;
  collide(w.arena, o, 0.35);
  return left;
}

export const goose = {
  id: 'goose',
  step(w, dt) {
    for (const o of [...w.movers]) {
      if (o.kind === 'egg') egg(w, o, dt);
      if (o.kind === 'goose') hunt(w, o, dt);
    }
  },
  /** Touching another mower hands the goose over, but not straight back. */
  touch(w, a, b) {
    const g = theGoose(w);
    if (!g || g.state > 1) return;
    const from = g.by === a.slot ? a : g.by === b.slot ? b : null, to = from === a ? b : a;
    if (!from || !rivals(from, to) || w.t - g.lastAt < 0.35 || (g.last === to.slot && w.t - g.lastAt < GOOSE.noBack)) return;
    from.stat.passed++;
    Object.assign(g, { by: to.slot, last: from.slot, lastAt: w.t, left: Math.min(GOOSE.time, g.left + 1.5) });
    emit(w, 'goose', { state: 1, to: to.slot, by: from.slot });
  },
};
function hunt(w, g, dt) {
  const prey = w.mowers[g.by];
  if (g.state === 0) {
    g.wait -= dt;
    if (prey) g.yaw = Math.atan2(prey.x - g.x, prey.z - g.z);
    if (g.wait <= 0) g.state = 1;
  } else if (g.state === 1) {
    g.left -= dt;
    if (!prey) return leave(w, g);
    if (g.left <= 0) {
      Object.assign(g, { state: 4, by: -1, wait: 1.8 });
      addMover(w, { kind: 'egg', x: g.x, z: g.z, yaw: g.yaw, left: GOOSE.eggLife });
      return emit(w, 'goose', { state: 3, to: prey.slot, by: -1 });
    }
    if (walk(w, g, prey.x, prey.z, GOOSE.speed, dt) < GOOSE.reach && !flying(prey)) bite(w, g, prey);
  } else if (g.state === 3) {
    g.wait -= dt;
    if (g.wait <= 0 || walk(w, g, g.exit.x, g.exit.z, GOOSE.speed, dt) < 0.8) dropMover(w, g);
  } else if ((g.wait -= dt) <= 0) leave(w, g);
}
function bite(w, g, m) {
  const count = scatter(w, m, GOOSE.bite), d = far(g, m) || 1;
  m.stat.bites++;
  m.safe = Math.max(m.safe, 1.5);
  toss(w, m, GOOSE.hop, 0.9, { x: ((m.x - g.x) / d) * 6, z: ((m.z - g.z) / d) * 6 });
  Object.assign(g, { state: 2, wait: 1 });
  emit(w, 'goose', { state: 2, to: m.slot, by: -1 });
  if (count) emit(w, 'drop', { slot: m.slot, count });
}
function leave(w, g) {
  Object.assign(g, { state: 3, by: -1, wait: 4, exit: { x: (g.x < 0 ? -1 : 1) * (w.arena.w / 2 - 1), z: g.z } });
  emit(w, 'goose', { state: 4, to: -1, by: -1 });
}
function egg(w, o, dt) {
  o.left -= dt;
  if (o.left <= 0) return dropMover(w, o);
  if (o.left > GOOSE.eggLife - 0.6) return; // the goose still sits on it
  const m = live(w).find((q) => q.stun <= 0 && !flying(q) && q.pack.length < packSize(w, q) && far(q, o) < PACK.pickup);
  if (!m) return;
  let count = 0;
  while (count < GOOSE.egg && addBale(w, m, BALE_GOLD)) count++;
  emit(w, 'take', { slot: m.slot, x: o.x, z: o.z, count, gold: count });
  dropMover(w, o);
}
