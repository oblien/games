// Ways around hedges, ponds and through open gates: breadth-first search over every cell a mower fits on.
import { CELL } from '../lawn.js';
import { distAt } from '../arenas.js';

export const ROOM = 0.6; // metres to the next wall, the same as in the tests that check whether everything can be reached

export const cellAt = (a, x, z) => {
  const i = Math.min(a.W - 1, Math.max(0, Math.floor((x + a.w / 2) / CELL))), j = Math.min(a.H - 1, Math.max(0, Math.floor((z + a.h / 2) / CELL)));
  return j * a.W + i;
};
export const cellX = (a, i) => ((i % a.W) + 0.5) * CELL - a.w / 2;
export const cellZ = (a, i) => (Math.floor(i / a.W) + 0.5) * CELL - a.h / 2;

let queue = new Int32Array(0);
/** Steps from every cell to the nearest of `sources`, -1 where no way leads. About 1 ms for the largest garden. @returns {Int16Array} */
export function flow(a, sources, out = new Int16Array(a.N)) {
  const { W, N, dist } = a;
  if (queue.length < N) queue = new Int32Array(N);
  out.fill(-1);
  let head = 0, tail = 0;
  for (const s of sources) if (out[s] < 0) (out[s] = 0), (queue[tail++] = s);
  while (head < tail) {
    const i = queue[head++], d = out[i] + 1, col = i % W;
    if (col > 0 && out[i - 1] < 0 && dist[i - 1] > ROOM) (out[i - 1] = d), (queue[tail++] = i - 1);
    if (col < W - 1 && out[i + 1] < 0 && dist[i + 1] > ROOM) (out[i + 1] = d), (queue[tail++] = i + 1);
    if (i >= W && out[i - W] < 0 && dist[i - W] > ROOM) (out[i - W] = d), (queue[tail++] = i - W);
    if (i + W < N && out[i + W] < 0 && dist[i + W] > ROOM) (out[i + W] = d), (queue[tail++] = i + W);
  }
  return out;
}
/** Nothing solid between two points, for something this wide. */
export function clear(a, x0, z0, x1, z1, room = ROOM) {
  const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.45);
  for (let k = 1; k <= n; k++) if (distAt(a, x0 + ((x1 - x0) * k) / n, z0 + ((z1 - z0) * k) / n) < room) return false;
  return true;
}
/** Way from a cell down a flow field to its source, as cells. */
export function trace(a, field, from) {
  const { W } = a, out = [];
  let i = from;
  for (let guard = 0; field[i] > 0 && guard < 900; guard++) {
    let best = i;
    for (const d of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) if (field[i + d] >= 0 && field[i + d] < field[best]) best = i + d;
    if (best === i) break;
    out.push((i = best));
  }
  return out;
}
/** Next point to steer at on the way down a field: the furthest one in sight within `reach` metres. null: no way or already there */
export function lead(a, field, x, z, reach = 9) {
  let from = cellAt(a, x, z);
  if (field[from] < 0) {
    // squeezed into a corner: the nearest cell that knows the way
    let near = 1e9, found = -1;
    const j0 = Math.floor(from / a.W), i0 = from % a.W;
    for (let j = Math.max(0, j0 - 4); j <= Math.min(a.H - 1, j0 + 4); j++)
      for (let i = Math.max(0, i0 - 4); i <= Math.min(a.W - 1, i0 + 4); i++) {
        const k = j * a.W + i, d = (i - i0) ** 2 + (j - j0) ** 2;
        if (field[k] >= 0 && d < near) (near = d), (found = k);
      }
    if (found < 0) return null;
    return { x: cellX(a, found), z: cellZ(a, found) };
  }
  let best = null;
  for (const i of trace(a, field, from)) {
    const px = cellX(a, i), pz = cellZ(a, i);
    if (Math.hypot(px - x, pz - z) > reach) break;
    if (best && !clear(a, x, z, px, pz)) break;
    best = { x: px, z: pz };
  }
  return best;
}
