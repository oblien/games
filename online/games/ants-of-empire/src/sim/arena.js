// The meadow: nests on a ring, one sector repeated for everybody, so every seat is equal.
import { T } from '../tune.js';
import { TAU } from './util.js';

/** @returns {{ radius, nests: {x,z,a}[], borders: {x,z}[], obstacles: {kind,x,z,r}[] }} */
export function buildArena(count) {
  const n = Math.max(2, Math.min(8, count)), R = T.ring[n], out = [], nests = [], borders = [];
  const at = (a, r) => ({ x: T.mid.x + Math.cos(a) * r, z: T.mid.z + Math.sin(a) * r });
  for (let i = 0; i < n; i++) {
    const a = Math.PI / 2 + (i * TAU) / n, edge = a + Math.PI / n; // nest 0 is at the bottom of the picture
    nests.push({ ...at(a, R), a });
    const half = Math.max(R * Math.cos(Math.PI / n), R * 0.55);
    borders.push(at(edge, half));
    out.push({ kind: 'stump', ...at(edge, R * 0.36), r: n > 6 ? 1.7 : 2 });
    out.push({ kind: 'rock', ...at(edge, half + 6.2), r: 1.7 });
    if (n <= 4) out.push({ kind: 'tree', ...at(edge, R + T.rim - 1), r: 3 });
  }
  return { radius: R + T.rim, nests, borders, obstacles: out };
}
