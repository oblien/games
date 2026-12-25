// Small helpers shared by the rules and by the pages. Pure.
import { ANT, T } from '../tune.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const delta = (a, b) => { const d = (b - a) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
/** Turn angle a towards b by at most `most`. */
export const turn = (a, b, most) => a + clamp(delta(a, b), -most, most);

/** Seeded random number of a world. The state is a plain number, so it travels in the checkpoint. */
export function random(w) {
  w.rng = (w.rng + 0x6d2b79f5) >>> 0;
  let t = Math.imul(w.rng ^ (w.rng >>> 15), 1 | w.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const between = (w, a, b) => a + random(w) * (b - a);

export const count = (ants) => ants[0] + ants[1] + ants[2] + ants[3] + ants[4];
/** Places taken: a guardian needs two, a beetle four. */
export const room = (ants) => ants[0] + ants[1] + ants[2] + ants[3] * 2 + ants[4] * 4;
export const bite = (ants) => ants.reduce((s, n, k) => s + n * ANT[k].bite, 0);
/** Radius of a swarm of n ants. The same on the host and on every page. */
export const swarmRadius = (n) => 0.5 + T.swarm.disc * Math.sqrt(n);
/** Place of ant i in the swarm, relative to its middle: a sunflower. The same on every page. */
export const place = (i) => ({ r: T.swarm.disc * Math.sqrt(i + 0.6), a: i * 2.399963 });

/** Push a circle out of everything solid and back inside the walls. Returns true when it touched something. */
export function collide(w, p, r) {
  let hit = false;
  for (const o of w.obstacles) {
    const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), min = r + o.r;
    if (d >= min) continue;
    hit = true;
    if (d < 1e-6) p.x += min;
    else { p.x += (dx / d) * (min - d); p.z += (dz / d) * (min - d); }
  }
  const dx = p.x - T.mid.x, dz = p.z - T.mid.z, d = Math.hypot(dx, dz), max = w.radius - r;
  if (d > max) { p.x = T.mid.x + (dx / d) * max; p.z = T.mid.z + (dz / d) * max; hit = true; }
  return hit;
}
