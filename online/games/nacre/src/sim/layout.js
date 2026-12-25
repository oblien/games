// Finds the places of a reef on the distance field, never on a mesh: phones and desktops mesh differently but play the same reef.
import { createRng } from '../../../../shared/rng.js';
import { CEIL, NEST, CLAM } from '../tune.js';
import { createReef, clamp, TAU } from './reef.js';

const round = (v) => Math.round(v * 1000) / 1000;
/**
 * @typedef {{x:number,y:number,z:number,nx?:number,ny?:number,nz?:number}} Spot
 * @returns {{nests:Spot[], clams:Spot[], giant:Spot, holes:Spot[], covers:Spot[], currents:Spot[][]}}
 */
export function createLayout(reef, { R, clams: want, holes: holeCount }) {
  const rng = createRng(reef.seed * 131 + 7), out = { x: 0, y: 0, z: 0 };
  /** First surface below a point */
  const drop = (x, z, y = CEIL) => { for (let n = 0; n < 90; n++) { const d = reef.dist(x, y, z); if (d < 0.004) break; y -= Math.max(0.003, d * 0.8); } return y; };
  const at = (x, y, z) => { reef.normal(x, y, z, out); return { x: round(x), y: round(y), z: round(z), nx: round(out.x), ny: round(out.y), nz: round(out.z) }; };

  const nests = reef.homes.map(([x, z]) => ({ x: round(x), y: round(drop(x, z) + NEST.up), z: round(z) }));
  const top = drop(0, 0);
  const giant = { ...at(0, top, 0), y: round(top + 0.3) };

  // Clams: open spots with a flat floor, as far from each other as possible, every nest with the same number close by.
  const pool = [];
  for (let n = 0; n < 1400 && pool.length < 260; n++) {
    const a = rng() * TAU, d = Math.sqrt(rng()) * (R - 0.7), x = Math.cos(a) * d, z = Math.sin(a) * d, y = drop(x, z);
    if (y > 3 || nests.some((h) => Math.hypot(h.x - x, h.z - z) < 1.25) || Math.hypot(x, z) < 1.5) continue;
    if (reef.normal(x, y, z, out).y < 0.86 || reef.dist(x, y + 0.6, z) < 0.42) continue;
    pool.push(at(x, y, z));
  }
  const clams = [], share = nests.map(() => 0);
  const near = (p) => nests.reduce((b, h, i) => { const d = Math.hypot(h.x - p.x, h.z - p.z); return d < b[1] ? [i, d] : b; }, [0, 1e9]);
  while (clams.length < want && pool.length) {
    let best = -1e9, pick = 0;
    pool.forEach((p, i) => {
      const [k, d] = near(p), gap = Math.min(2.6, ...clams.map((c) => Math.hypot(c.x - p.x, c.y - p.y, c.z - p.z)));
      const score = gap * 2 - share[k] * 1.5 - Math.abs(d - 2.2) * 0.35 + rng() * 0.3;
      if (score > best) { best = score; pick = i; }
    });
    const [c] = pool.splice(pick, 1);
    share[near(c)[0]]++;
    clams.push(c);
  }

  // Eel holes: steep walls at fish height, with open water in front.
  const holes = [], covers = [];
  for (let n = 0; n < 4000 && (holes.length < holeCount || covers.length < 26); n++) {
    const r = reef.rocks[rng.int(0, reef.rocks.length - nests.length - 1)], a = rng() * TAU, y = reef.ground(r.x, r.z) + rng.range(0.3, 1.5);
    let x = r.x + Math.cos(a) * r.wide * 2, z = r.z + Math.sin(a) * r.wide * 2;
    for (let k = 0; k < 40; k++) { const d = reef.dist(x, y, z); if (d < 0.01) break; x -= Math.cos(a) * Math.max(0.01, d * 0.8); z -= Math.sin(a) * Math.max(0.01, d * 0.8); }
    if (Math.hypot(x - r.x, z - r.z) > r.wide * 1.9 || Math.hypot(x, z) > R - 0.6) continue;
    const p = at(x, y, z);
    if (holes.length < holeCount && Math.abs(p.ny) < 0.4 && y - reef.ground(x, z) > 0.35 && reef.dist(x + p.nx, y, z + p.nz) > 0.5
      && holes.every((h) => Math.hypot(h.x - x, h.z - z) > R * 0.7) && nests.every((h) => Math.hypot(h.x - x, h.z - z) > 1.6)) { holes.push(p); continue; }
    if (covers.length < 26) {
      const cx = x + p.nx * 0.12, cy = y + p.ny * 0.12, cz = z + p.nz * 0.12;
      if (reef.shelter(cx, cy, cz) >= 0.95 && covers.every((c) => Math.hypot(c.x - cx, c.y - cy, c.z - cz) > 0.5)) covers.push({ x: round(cx), y: round(cy), z: round(cz) });
    }
  }
  for (const r of reef.rocks) for (const h of r.holes) for (const t of [0.35, 0.5, 0.65]) {
    const x = h.x0 + (h.x1 - h.x0) * t, y = h.y0 + (h.y1 - h.y0) * t, z = h.z0 + (h.z1 - h.z0) * t;
    if (reef.dist(x, y, z) > 0.12 && reef.shelter(x, y, z) > 0.8) covers.push({ x: round(x), y: round(y), z: round(z) });
  }
  return { nests, clams, giant, holes, covers, currents: [loop(reef, R, 1, 0.62, 2.3), loop(reef, R, -1, 0.93, 1.5)] };
}

/** A closed current around the reef, 64 points, pushed away from rocks. way: 1 or -1 */
function loop(reef, R, way, share, height) {
  const N = 64, n = { x: 0, y: 0, z: 0 };
  let p = Array.from({ length: N }, (_, i) => { const a = way * (i / N) * TAU, d = R * share * (1 + 0.1 * Math.sin(a * 3 + reef.seed)); return { x: Math.cos(a) * d, y: 0.9 + height + 0.35 * Math.sin(a * 2), z: Math.sin(a) * d }; });
  for (let k = 0; k < 30; k++) {
    for (const q of p) {
      const d = reef.dist(q.x, q.y, q.z);
      if (d < 0.6) { reef.normal(q.x, q.y, q.z, n, 0.1); const s = Math.min(0.2, 0.65 - d); q.x += n.x * s; q.y += (n.y + 0.3) * s; q.z += n.z * s; }
      q.y = clamp(q.y, 0.9, CEIL - 0.4);
    }
    p = p.map((q, i) => { const a = p[(i + 1) % N], b = p[(i + N - 1) % N]; return { x: q.x * 0.7 + (a.x + b.x) * 0.15, y: q.y * 0.7 + (a.y + b.y) * 0.15, z: q.z * 0.7 + (a.z + b.z) * 0.15 }; });
  }
  return p.map((q) => ({ x: round(q.x), y: round(q.y), z: round(q.z) }));
}

const cache = new Map();
/** Reef and places for a seed. Kept, because a lobby asks for the same one again and again. */
export function reefFor(seed, size) {
  const key = seed + size.R;
  if (!cache.has(key)) { if (cache.size > 6) cache.delete(cache.keys().next().value); const reef = createReef(seed, size); cache.set(key, { reef, layout: createLayout(reef, size) }); }
  return cache.get(key);
}
