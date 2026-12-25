// Finds ways through a world. The grid is made from the collision space, so layouts carry no navigation data.
import { STEP } from './space.js';

/**
 * @param {import('./space.js').Space} space
 * @param {{cell?:number, r?:number, climb?:number, big?:number}} [options] climb = highest edge a bot jumps up on its way
 */
export function createNav(space, { cell = 0.4, r = 0.21, climb = 0.5 } = {}) {
  const [x0, z0, x1, z1] = space.layout.bounds, nx = Math.ceil((x1 - x0) / cell), nz = Math.ceil((z1 - z0) / cell), size = nx * nz;
  const height = new Float32Array(size).fill(NaN);
  const cost = new Float32Array(size), back = new Int32Array(size), seenAt = new Uint32Array(size), doneAt = new Uint32Array(size);
  let stamp = 0;
  const px = (i) => x0 + ((i % nx) + 0.5) * cell, pz = (i) => z0 + (Math.floor(i / nx) + 0.5) * cell;
  for (let i = 0; i < size; i++) {
    const f = space.floor(px(i), pz(i));
    if (f && !space.blocked(px(i), f.y + STEP, pz(i), r, 0.4, { propsToo: false })) height[i] = f.y;
  }
  const index = (x, z) => {
    const cx = Math.floor((x - x0) / cell), cz = Math.floor((z - z0) / cell);
    return cx < 0 || cz < 0 || cx >= nx || cz >= nz ? -1 : cz * nx + cx;
  };
  /** Closest walkable cell, -1 when there is none within about 3 m */
  function near(x, z) {
    const at = index(x, z);
    if (at >= 0 && height[at] === height[at]) return at;
    let best = -1, far = Infinity;
    for (let dz = -7; dz <= 7; dz++)
      for (let dx = -7; dx <= 7; dx++) {
        const i = index(x + dx * cell, z + dz * cell), d = dx * dx + dz * dz;
        if (i >= 0 && height[i] === height[i] && d < far) [best, far] = [i, d];
      }
    return best;
  }
  const next = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  function* around(i) {
    const cx = i % nx, cz = Math.floor(i / nx), y = height[i];
    for (const [dx, dz, cost] of next) {
      const ax = cx + dx, az = cz + dz;
      if (ax < 0 || az < 0 || ax >= nx || az >= nz) continue;
      const j = az * nx + ax, h = height[j];
      if (h !== h || h - y > climb || y - h > 1.2) continue;
      if (dx && dz && (height[cz * nx + ax] !== height[cz * nx + ax] || height[az * nx + cx] !== height[az * nx + cx])) continue;
      yield [j, cost + Math.max(0, h - y - 0.25) * 4];
    }
  }
  /** Straight walk without leaving the grid? */
  function straight(ax, az, bx, bz) {
    const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / (cell * 0.5));
    let y = height[index(ax, az)];
    for (let k = 1; k <= n; k++) {
      const i = index(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n), h = i < 0 ? NaN : height[i];
      if (h !== h || Math.abs(h - y) > 0.25) return false;
      y = h;
    }
    return true;
  }
  /**
   * Corner points from a to b, b included. null when there is no way.
   * @param {(x:number, z:number, cell:number) => number} [extra] additional cost of a place, for example near danger
   * @returns {[number, number][]|null}
   */
  function path(ax, az, bx, bz, extra) {
    const from = near(ax, az), to = near(bx, bz);
    if (from < 0 || to < 0) return null;
    // Flat arrays with a stamp instead of Maps: bots ask for many ways, this keeps one request well below a millisecond.
    const now = ++stamp, tx = to % nx, tz = Math.floor(to / nx), keys = [0], heap = [from];
    seenAt[from] = now;
    cost[from] = 0;
    back[from] = -1;
    let found = from === to;
    while (heap.length && !found) {
      const i = heap[0], lastKey = keys.pop(), last = heap.pop();
      if (heap.length) {
        let at = 0;
        for (;;) {
          let c = 2 * at + 1;
          if (c >= heap.length) break;
          if (c + 1 < heap.length && keys[c + 1] < keys[c]) c++;
          if (lastKey <= keys[c]) break;
          keys[at] = keys[c];
          heap[at] = heap[c];
          at = c;
        }
        keys[at] = lastKey;
        heap[at] = last;
      }
      if (i === to) {
        found = true;
        break;
      }
      if (doneAt[i] === now) continue;
      doneAt[i] = now;
      const cx = i % nx, cz = (i - cx) / nx, y = height[i], base = cost[i];
      for (let n = 0; n < 8; n++) {
        const dx = next[n][0], dz = next[n][1], gx = cx + dx, gz = cz + dz;
        if (gx < 0 || gz < 0 || gx >= nx || gz >= nz) continue;
        const j = gz * nx + gx, h = height[j];
        if (h !== h || h - y > climb || y - h > 1.2 || doneAt[j] === now) continue;
        if (dx && dz && (height[cz * nx + gx] !== height[cz * nx + gx] || height[gz * nx + cx] !== height[gz * nx + cx])) continue;
        const c = base + next[n][2] + Math.max(0, h - y - 0.25) * 4 + (extra ? extra(px(j), pz(j), j) : 0);
        if (seenAt[j] === now && c >= cost[j]) continue;
        seenAt[j] = now;
        cost[j] = c;
        back[j] = i;
        const key = c + Math.hypot(gx - tx, gz - tz);
        let at = heap.length;
        heap.push(j);
        keys.push(key);
        while (at > 0) {
          const p = (at - 1) >> 1;
          if (keys[p] <= key) break;
          keys[at] = keys[p];
          heap[at] = heap[p];
          at = p;
        }
        keys[at] = key;
        heap[at] = j;
      }
    }
    if (!found) return null;
    const cells = [to];
    while (cells.at(-1) !== from) cells.push(back[cells.at(-1)]);
    cells.reverse();
    const points = cells.map((i) => [px(i), pz(i)]), out = [];
    if (index(bx, bz) === to) points.push([bx, bz]);
    for (let i = 0; i < points.length - 1; ) {
      let j = Math.min(points.length - 1, i + 24);
      while (j > i + 1 && !straight(points[i][0], points[i][1], points[j][0], points[j][1])) j--;
      out.push(points[(i = j)]);
    }
    return out.length ? out : [[bx, bz]];
  }
  /** All cells that can be reached from a point */
  function reach(x, z) {
    const seen = new Uint8Array(size), start = near(x, z), stack = start < 0 ? [] : [start];
    if (start >= 0) seen[start] = 1;
    while (stack.length) for (const [j] of around(stack.pop())) if (!seen[j]) stack.push(j), (seen[j] = 1);
    return seen;
  }
  return { cell, nx, nz, x0, z0, height, index, near, path, straight, reach, x: px, z: pz, walkable: (x, z) => { const i = index(x, z); return i >= 0 && height[i] === height[i]; } };
}
