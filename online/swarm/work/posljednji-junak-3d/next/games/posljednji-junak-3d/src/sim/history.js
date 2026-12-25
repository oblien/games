// Where was everybody a moment ago? Blows are judged against what the attacker saw, dangers against where the defender stood on their own screen.
// One ring buffer of typed arrays per world, kept outside the plain JSON state. No allocation while playing.
import { SLOTS } from '../protocol.js';

const DEPTH = 24, IDS = 512 + SLOTS; // 24 steps of 16.7 ms = 400 ms. Foe ids are 1 to 511, heroes follow
const books = new WeakMap(), out = { x: 0, y: 0 };

/** Once per step on the host, after everybody moved */
export function remember(world) {
  let b = books.get(world);
  if (!b) books.set(world, (b = { time: new Float64Array(DEPTH).fill(-1e12), x: new Float32Array(DEPTH * IDS), y: new Float32Array(DEPTH * IDS), n: 0 }));
  const row = b.n++ % DEPTH, base = row * IDS;
  b.time[row] = world.now;
  for (const f of world.foes) { b.x[base + f.id] = f.x; b.y[base + f.id] = f.y; }
  for (const h of world.heroes) { b.x[base + 512 + h.slot] = h.x; b.y[base + 512 + h.slot] = h.y; }
}
/** Position of a foe or hero at `time`. The result object is reused: read it at once. */
export function whereWas(world, body, time) {
  out.x = body.x; out.y = body.y;
  const b = books.get(world);
  if (!b || time >= world.now) return out;
  const id = body.slot === undefined ? body.id : 512 + body.slot, born = body.born ?? -1e12;
  let later = -1;
  for (let k = 1; k <= Math.min(DEPTH, b.n); k++) {
    const row = (b.n - k) % DEPTH, t = b.time[row], at = row * IDS + id;
    if (t < born || t < world.now - 1000) break;
    if (t <= time) {
      if (later < 0) { out.x = b.x[at]; out.y = b.y[at]; return out; }
      const next = later * IDS + id, span = b.time[later] - t, f = span > 0 ? (time - t) / span : 0;
      out.x = b.x[at] + (b.x[next] - b.x[at]) * f; out.y = b.y[at] + (b.y[next] - b.y[at]) * f;
      return out;
    }
    later = row;
  }
  if (later >= 0) { out.x = b.x[later * IDS + id]; out.y = b.y[later * IDS + id]; }
  return out;
}
/**
 * Where a hero stood on their own screen at `time`. People elsewhere report stamped positions (hero.trail, [t, x, y], newest last),
 * for everybody else the history is the truth.
 */
export function stoodAt(world, hero, time) {
  const t = hero.remote ? hero.trail : null;
  if (!t?.length) return whereWas(world, hero, time);
  for (let i = t.length - 1; i >= 0; i--) if (t[i][0] <= time) {
    const a = t[i], b = t[i + 1];
    if (!b) { // newer than anything heard: go on for a moment
      const p = t[i - 1], ahead = Math.min(100, time - a[0]);
      const f = p && a[0] > p[0] && a[0] - p[0] < 200 ? ahead / (a[0] - p[0]) : 0;
      out.x = a[1] + (p ? (a[1] - p[1]) * f : 0); out.y = a[2] + (p ? (a[2] - p[2]) * f : 0);
      return out;
    }
    const f = (time - a[0]) / (b[0] - a[0] || 1);
    out.x = a[1] + (b[1] - a[1]) * f; out.y = a[2] + (b[2] - a[2]) * f;
    return out;
  }
  out.x = t[0][1]; out.y = t[0][2];
  return out;
}
