// Charge: run into a rival swarm and send ants flying. Loose ants belong to whoever picks them up.
import { T, ANT, KINDS, FREE, GRIP, CHARGE, DIG, TUMBLE, OUT } from '../tune.js';
import { between, bite, clamp, count, delta, dist, random, room, swarmRadius } from './util.js';
import { release } from './pull.js';
import { emit, limitOf, tumble, addCrumb, robLarder } from './world.js';

export function charge(w, q, angle) {
  if (q.s !== FREE || q.cool > w.t) return false;
  let a = angle ?? q.yaw, best = (T.charge.aim * Math.PI) / 180;
  const base = a;
  for (const o of w.queens) { // a little help with aiming
    if (o.nest === q.nest || o.s === OUT) continue;
    const to = Math.atan2(o.sz - q.z, o.sx - q.x), off = Math.abs(delta(base, to));
    if (off < best && Math.hypot(o.sx - q.x, o.sz - q.z) < T.charge.range) { best = off; a = to; }
  }
  Object.assign(q, { s: CHARGE, at: w.t + T.charge.wind, until: w.t + T.charge.wind + T.charge.time, cool: w.t + T.charge.cool, dir: a, yaw: a, bite: Math.max(3, bite(q.ants)), tossed: 0, hits: {} });
  q.stats.charges++;
  emit(w, 'charge', { q: q.i, a: +a.toFixed(2) });
  return true;
}
export function stepCharge(w, q, dt) {
  const step = T.charge.speed * dt, x = q.x + Math.cos(q.dir) * 0.6, z = q.z + Math.sin(q.dir) * 0.6;
  for (const o of w.queens) {
    if (o.nest === q.nest || o.s === OUT || o.safe > w.t) continue;
    const n = count(o.ants), R = swarmRadius(n), d = Math.hypot(o.sx - x, o.sz - z), front = T.charge.front;
    if (d < R + front * 0.5 && n) {
      const inside = clamp((R + front - d) / front, 0, 1);
      const hit = (q.hits[o.i] ??= { acc: 0.6 });
      hit.acc += (inside * n * 2 * front * step) / (Math.PI * R * R);
      if (!hit.bumped) { hit.bumped = true; q.stats.struck++; q.calm = o.calm = w.t; if (o.s === GRIP) o.hold -= T.tug.bump; if (o.s === DIG) o.s = FREE; emit(w, 'hit', { q: q.i, o: o.i }); }
      while (hit.acc >= 1 && q.tossed < T.charge.max) {
        const k = front_(o), cost = ANT[k].tough - (o.s === GRIP ? 1 : 0);
        if (k < 0 || q.bite < cost) { q.bite = 0; break; }
        q.bite -= cost;
        hit.acc--;
        q.tossed++;
        toss(w, o, k, q.dir, q);
      }
    }
    if (Math.hypot(o.x - x, o.z - z) < front + 0.4 && !q.hits[o.i]?.queen) {
      (q.hits[o.i] ??= { acc: 0 }).queen = true;
      const cost = T.queen.tough + count(o.ants) * T.queen.guard + (w.nests[o.nest].crown ? T.queen.crown : 0) - (o.s === GRIP ? 1 : 0);
      if (q.bite >= cost) { q.bite -= cost; knockOut(w, o, q); }
      else if (o.s !== GRIP) tumble(w, o, T.charge.tumble, q.dir);
    }
  }
}
/** Armour first: guardians and soldiers stand in front. */
const front_ = (o) => (o.ants[3] ? 3 : o.ants[1] ? 1 : o.ants[2] ? 2 : o.ants[0] ? 0 : o.ants[4] ? 4 : -1);

/** One ant leaves the swarm in a high arc and lies dizzy. */
export function toss(w, o, k, angle, by) {
  if (k < 0 || !o.ants[k]) return null;
  o.ants[k]--;
  if (w.loose.length >= T.loose.max) { o.ants[k]++; return null; }
  // They fly ahead of the charger, so the attacker runs into them first. The owner has to turn around.
  const a = angle + between(w, -0.55, 0.55), far = between(w, 2, 4.5), p = { x: o.sx, z: o.sz };
  const ant = { id: (w.made = (w.made + 1) % 256), k, q: o.i, x: p.x + Math.cos(a) * far, z: p.z + Math.sin(a) * far, land: w.t + T.loose.fly, until: w.t + T.loose.fly + T.loose.dizzy };
  w.loose.push(ant);
  if (by) by.stats.tossed++;
  if (o.crumbs > count(o.ants) * T.crumbs.perAnt) { o.crumbs--; addCrumb(w, ant.x, ant.z); }
  return ant;
}
export function knockOut(w, o, by) {
  const half = Math.min(8, Math.ceil(count(o.ants) / 2));
  release(w, o);
  for (let i = 0; i < half; i++) toss(w, o, front_(o), random(w) * 6.28, by);
  for (; o.crumbs > 0; o.crumbs--) addCrumb(w, o.x + between(w, -2, 2), o.z + between(w, -2, 2));
  const n = w.nests[o.nest];
  if (n.crown && by && n.pts >= T.crown.from) { const f = robLarder(w, n, T.crown.bounty, T.crown.min, o.x, o.z); if (f) emit(w, 'bounty', { q: by.i, n: n.i, p: f.pts }); }
  Object.assign(o, { s: OUT, until: w.t + T.queen.out });
  o.stats.outs++;
  if (by) by.stats.kos++;
  emit(w, 'out', { q: o.i, by: by?.i ?? -1 });
}
export function stepLoose(w) {
  for (let i = w.loose.length - 1; i >= 0; i--) {
    const a = w.loose[i];
    if (a.land > w.t) continue;
    let taker = null, near = T.loose.near;
    for (const q of w.queens) {
      if (q.s === OUT || q.s === TUMBLE || room(q.ants) + ANT[a.k].room > (a.q === q.i ? T.swarm.most : Math.min(T.swarm.most, limitOf(w, q) + T.loose.over))) continue;
      const d = dist(q, a);
      if (d < near) { near = d; taker = q; }
    }
    const owner = w.queens[a.q];
    if (!taker && a.until <= w.t) { // nobody came: back home on its own feet
      if (owner && room(owner.ants) + ANT[a.k].room <= limitOf(w, owner)) owner.ants[a.k]++;
      w.loose.splice(i, 1);
    } else if (taker) {
      taker.ants[a.k]++;
      if (taker !== owner) { if (taker.nest !== owner?.nest) { taker.stats.stolen++; w.stolen++; } }
      else taker.stats.rescued++;
      emit(w, 'pick', { q: taker.i, a: a.id });
      w.loose.splice(i, 1);
    }
  }
}
