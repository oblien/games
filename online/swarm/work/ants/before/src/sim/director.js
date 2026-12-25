// The picnic itself: what falls from the sky, when, and above all WHERE.
// A piece lands between two rivals who are equally far away and have had it quiet for the longest time. So trouble finds everybody.
import { T, FOOD, BERRY, ACORN, COOKIE, SANDWICH, CAKE, SACK, SLICE, OUT, GRIP } from '../tune.js';
import { TAU, between, count, dist, random } from './util.js';
import { strength } from './pull.js';
import { addFood, emit, scatter, tumble } from './world.js';
import { toss } from './charge.js';

export function supply(w) {
  const n = w.nests.length;
  if (w.t >= w.nextCrumb) {
    w.nextCrumb = w.t + T.crumbs.every * (4 / n);
    if (w.crumbs.length < T.crumbs.perNest * n) scatter(w, w.nests[Math.floor(random(w) * n)]);
  }
  const last = w.t > w.len - 8;
  if (w.t >= w.nextDrop && !last) {
    const loose = w.foods.filter((f) => f.k !== SACK && f.k !== SLICE && f.k !== CAKE).length + w.drops.length;
    if (!w.first) { // the round opens with a race to the middle
      w.first = true;
      w.nextDrop = w.t + 6;
      drop(w, n > 5 ? SANDWICH : COOKIE, T.mid.x, T.mid.z);
    } else if (loose < Math.max(1, Math.round(w.queens.length * T.drops.share * (w.cake ? 0.5 : 1)))) {
      w.nextDrop = w.t + T.drops.every * (4 / Math.max(3, w.queens.length));
      const p = spot(w);
      drop(w, kind(w), p.x, p.z);
    }
  }
  if (w.acorns < 2 && w.t >= [80, 150][w.acorns]) { // the golden acorn helps whoever is last
    w.acorns++;
    const nest = w.nests.filter((x) => w.queens.some((q) => q.nest === x.i)).reduce((a, b) => (b.pts < a.pts ? b : a)), a = nest.a + Math.PI + between(w, -0.4, 0.4);
    drop(w, ACORN, nest.x + Math.cos(a) * 11, nest.z + Math.sin(a) * 11);
  }
  if (!w.cake && w.t >= T.cake.at - T.drops.warn) {
    w.cake = true;
    const best = w.queens.map((q) => strength({ ...q, pull: 1 }, CAKE)).sort((a, b) => b - a).slice(0, 4).reduce((s, x) => s + x, 0);
    drop(w, CAKE, T.mid.x, T.mid.z, { pts: Math.max(T.cake.min, Math.round(w.delivered * T.cake.share)), w: T.cake.weight * best });
  }
  for (let i = w.drops.length - 1; i >= 0; i--) if (w.t >= w.drops[i].at) land(w, w.drops.splice(i, 1)[0]);
}
function kind(w) {
  const r = random(w);
  if (w.t < 60) return r < 0.65 ? BERRY : COOKIE;
  if (w.t < 140) return r < 0.4 ? BERRY : r < 0.85 ? COOKIE : SANDWICH;
  return r < 0.25 ? BERRY : r < 0.7 ? COOKIE : SANDWICH;
}
function spot(w) {
  let best = null, top = -Infinity;
  const free = w.queens.filter((q) => q.s !== OUT), quiet = (q) => Math.min(30, w.t - q.calm);
  for (let i = 0; i < 18; i++) {
    const a = random(w) * TAU, r = Math.sqrt(random(w)) * (w.radius - 7), p = { x: T.mid.x + Math.cos(a) * r, z: T.mid.z + Math.sin(a) * r };
    if (w.nests.some((n) => dist(n, p) < T.drops.nest) || w.obstacles.some((o) => dist(o, p) < o.r + 2.5) || [...w.foods, ...w.drops].some((f) => dist(f, p) < 6)) continue;
    const near = free.map((q) => ({ q, d: dist(q, p) + (q.s === GRIP ? 6 : 0) })).sort((x, y) => x.d - y.d), first = near[0], second = near.find((x) => x.q.nest !== first.q.nest);
    if (!second) return p;
    const value = -Math.abs(first.d - second.d) - Math.abs(second.d - T.drops.away) * 0.6 + (quiet(first.q) + quiet(second.q)) * 0.2;
    if (value > top) { top = value; best = p; }
  }
  return best ?? { x: T.mid.x + between(w, -3, 3), z: T.mid.z + between(w, -3, 3) };
}
/** A shadow grows for `warn` seconds, then it lands on whoever still stands there. */
export function drop(w, k, x, z, o = {}) {
  w.drops.push({ k, x, z, at: w.t + T.drops.warn, o });
  emit(w, 'drop', { k, x: +x.toFixed(1), z: +z.toFixed(1), at: w.t + T.drops.warn });
}
function land(w, d) {
  for (const q of w.queens)
    if (q.s !== OUT && Math.hypot(q.x - d.x, q.z - d.z) < FOOD[d.k].r + T.drops.squash) {
      tumble(w, q, 1, Math.atan2(q.z - d.z, q.x - d.x));
      for (let j = 0; j < 3 && count(q.ants) > 4; j++) toss(w, q, q.ants[0] ? 0 : -1, random(w) * TAU, null);
    }
  const f = addFood(w, d.k, d.x, d.z, d.o);
  if (f) emit(w, 'land', { f: f.n, k: f.k, x: f.x, z: f.z });
}
