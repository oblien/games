// The light field: a 3D grid over the map that knows, for every 0.8 m cell, how much lamp light arrives, from which side, how much sky it
// sees and whether the sun reaches it. Baked once per world from layout.lamps. Walls, doors and windows come from space.solids, so light
// goes exactly where water goes. Everything drawn samples it: a cat walking into a dim room gets dim and warm by itself, and no lamp is a
// real light. Pure data, runs in Node.
export const CELL = 0.8;
/** Brightest lamp light a cell can store. Encoded as a square root, so dark cells keep their steps. */
export const GAIN = 4;

const SKY = [[0, 1, 0, 1.4]];
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2, e = i % 2 ? 0.62 : 1.02;
  SKY.push([Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e), 1]);
}
const linear = (hex) => {
  const n = typeof hex === 'number' ? hex : parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => (c / 255) ** 2.2);
};

export function fieldGrid(layout) {
  const [x0, z0, x1, z1] = layout.bounds, floors = layout.floors.flatMap((f) => [f.y, f.y1 ?? f.y]), low = Math.min(...floors) - 0.8, high = Math.max(...floors) + 5.4;
  const nx = Math.ceil((x1 - x0 + 3) / CELL), ny = Math.ceil((high - low) / CELL), nz = Math.ceil((z1 - z0 + 3) / CELL);
  return { nx, ny, nz, min: [(x0 + x1) / 2 - (nx * CELL) / 2, low, (z0 + z1) / 2 - (nz * CELL) / 2], cell: CELL };
}

/** Fixed scenery as a fine bitmap. A thousand times cheaper to march through than exact rays, and light does not need more. */
const VOXEL = 0.2;
export function voxelize(space, grid) {
  const { min, cell } = grid, nx = Math.ceil((grid.nx * cell) / VOXEL), ny = Math.ceil((grid.ny * cell) / VOXEL), nz = Math.ceil((grid.nz * cell) / VOXEL), full = new Uint8Array(nx * ny * nz), pad = VOXEL / 2;
  for (const s of space.solids) {
    if (s.tag === 'rail') continue;
    const rx = (Math.abs(s.c * s.w) + Math.abs(s.s * s.d)) / 2 + pad, rz = (Math.abs(s.s * s.w) + Math.abs(s.c * s.d)) / 2 + pad, turned = Math.abs(s.s) > 1e-3 && Math.abs(s.c) > 1e-3;
    const from = (v, m) => Math.max(0, Math.ceil((v - m) / VOXEL - 0.5)), to = (v, m, n) => Math.min(n - 1, Math.floor((v - m) / VOXEL - 0.5));
    for (let k = from(s.z - rz, min[2]); k <= to(s.z + rz, min[2], nz); k++)
      for (let i = from(s.x - rx, min[0]); i <= to(s.x + rx, min[0], nx); i++) {
        if (turned) {
          const dx = min[0] + (i + 0.5) * VOXEL - s.x, dz = min[2] + (k + 0.5) * VOXEL - s.z;
          if (Math.abs(dx * s.c - dz * s.s) > s.w / 2 + pad || Math.abs(dx * s.s + dz * s.c) > s.d / 2 + pad) continue;
        }
        for (let j = from(s.y - pad, min[1]); j <= to(s.y + s.h + pad, min[1], ny); j++) full[i + nx * (j + ny * k)] = 1;
      }
  }
  const step = 0.15;
  return {
    inside: (x, y, z) => {
      const i = Math.floor((x - min[0]) / VOXEL), j = Math.floor((y - min[1]) / VOXEL), k = Math.floor((z - min[2]) / VOXEL);
      return i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz && full[i + nx * (j + ny * k)] === 1;
    },
    /** Is the way free? Outside the grid everything is. */
    clear(x, y, z, dx, dy, dz, length) {
      let u = (x - min[0]) / VOXEL, v = (y - min[1]) / VOXEL, w = (z - min[2]) / VOXEL;
      const a = (dx * step) / VOXEL, b = (dy * step) / VOXEL, c = (dz * step) / VOXEL;
      for (let n = Math.floor(length / step); n > 0; n--) {
        u += a;
        v += b;
        w += c;
        if (u < 0 || v < 0 || w < 0 || u >= nx || v >= ny || w >= nz) return true;
        if (full[(u | 0) + nx * ((v | 0) + ny * (w | 0))]) return false;
      }
      return true;
    },
  };
}

/**
 * @param {import('../core/types.js').Layout} layout @param {import('../core/space.js').Space} space
 * @param {{sun?:[number,number,number]}} [o] sun = unit vector towards the sun
 * Generator: yields the share that is done, returns { nx, ny, nz, min, cell, light, flow }.
 *   light = RGBA bytes: sqrt(lamp light / GAIN), sky 0..1.  flow = RGBA bytes: mean direction to the lamps * 0.5 + 0.5, sun 0..1
 */
export function* bakeField(layout, space, { sun = [0.4, 0.8, 0.4] } = {}) {
  const grid = fieldGrid(layout), { nx, ny, nz, min } = grid, n = nx * ny * nz, at = (i, j, k) => i + nx * (j + ny * k);
  const lamp = new Float32Array(n * 3), dir = new Float32Array(n * 4), sky = new Float32Array(n), lit = new Float32Array(n), solid = new Uint8Array(n), open = new Uint8Array(n);
  const px = (i) => min[0] + (i + 0.5) * CELL, py = (j) => min[1] + (j + 0.5) * CELL, pz = (k) => min[2] + (k + 0.5) * CELL, way = voxelize(space, grid);
  yield 0.05;

  // 1. Which cells are inside something, what sky and sun they see, and which neighbours light can flow to.
  const all = SKY.reduce((sum, s) => sum + s[3], 0);
  for (let k = 0; k < nz; k++) {
    for (let i = 0; i < nx; i++) {
      const x = px(i), z = pz(k), ground = space.floor(x, z)?.y ?? -Infinity;
      for (let j = 0; j < ny; j++) {
        const c = at(i, j, k), y = py(j);
        if (y < ground || way.inside(x, y, z)) {
          solid[c] = 1;
          continue;
        }
        let seen = 0;
        for (const s of SKY) if (way.clear(x, y, z, s[0], s[1], s[2], 6)) seen += s[3];
        sky[c] = seen / all;
        lit[c] = way.clear(x, y, z, sun[0], sun[1], sun[2], 12) ? 1 : 0;
        if (i + 1 < nx && way.clear(x, y, z, 1, 0, 0, CELL)) open[c] |= 1;
        if (j + 1 < ny && way.clear(x, y, z, 0, 1, 0, CELL)) open[c] |= 2;
        if (k + 1 < nz && way.clear(x, y, z, 0, 0, 1, CELL)) open[c] |= 4;
      }
    }
    yield 0.05 + (0.5 * (k + 1)) / nz;
  }

  // 2. Direct light of every lamp. The last 0.4 m do not count: lamps hang on posts and in cages.
  let done = 0;
  for (const l of layout.lamps) {
    const rgb = linear(l.color), r = l.range, lo = (v, a) => Math.max(0, Math.floor((v - r - a) / CELL)), hi = (v, a, m) => Math.min(m - 1, Math.ceil((v + r - a) / CELL));
    for (let k = lo(l.z, min[2]); k <= hi(l.z, min[2], nz); k++)
      for (let j = lo(l.y, min[1]); j <= hi(l.y, min[1], ny); j++)
        for (let i = lo(l.x, min[0]); i <= hi(l.x, min[0], nx); i++) {
          const c = at(i, j, k);
          if (solid[c]) continue;
          const x = px(i), y = py(j), z = pz(k), dx = l.x - x, dy = l.y - y, dz = l.z - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (d >= r || (d > 0.55 && !way.clear(x, y, z, dx / d, dy / d, dz / d, d - 0.4))) continue;
          const fade = 1 - (d / r) ** 2, a = (l.power * fade * fade * 1.9) / (1 + 0.34 * d * d);
          for (let q = 0; q < 3; q++) lamp[c * 3 + q] += rgb[q] * a;
          const w = a * (rgb[0] * 0.3 + rgb[1] * 0.6 + rgb[2] * 0.1 + 0.05), e = Math.max(d, 0.5);
          dir[c * 4] += (dx / e) * w;
          dir[c * 4 + 1] += (dy / e) * w;
          dir[c * 4 + 2] += (dz / e) * w;
          dir[c * 4 + 3] += w;
        }
    yield 0.55 + (0.3 * ++done) / layout.lamps.length;
  }

  // 3. Bounce: light and sky creep through open neighbours, never through walls. Corners of a room become dim instead of black.
  const links = [], steps = [1, nx, nx * ny];
  for (let c = 0; c < n; c++) for (let b = 0; b < 3; b++) if (open[c] & (1 << b) && !solid[c + steps[b]]) links.push(c, c + steps[b]);
  const pairs = Int32Array.from(links), count = new Uint8Array(n);
  for (const c of pairs) count[c]++;
  const spread = function* (data, size, amount, rounds) {
    const direct = Float32Array.from(data), sum = new Float32Array(n * size);
    for (let pass = 0; pass < rounds; pass++) {
      sum.fill(0);
      for (let p = 0; p < pairs.length; p += 2) {
        const a = pairs[p] * size, b = pairs[p + 1] * size;
        for (let q = 0; q < size; q++) {
          sum[a + q] += data[b + q];
          sum[b + q] += data[a + q];
        }
      }
      for (let c = 0; c < n; c++) if (count[c]) for (let q = c * size; q < c * size + size; q++) data[q] = direct[q] * (1 - amount * 0.35) + (sum[q] / count[c]) * amount;
      yield 0.88;
    }
  };
  yield 0.87;
  yield* spread(lamp, 3, 0.42, 3);
  yield 0.9;
  yield* spread(sky, 1, 0.5, 2);
  yield* spread(lit, 1, 0.4, 1);
  yield 0.95;

  // 4. Cells inside walls borrow from their neighbours, so that the smooth lookup next to a wall does not go black.
  for (let pass = 0; pass < 2; pass++) {
    const was = Uint8Array.from(solid);
    for (let k = 0; k < nz; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const c = at(i, j, k);
          if (!was[c]) continue;
          let m = 0;
          const add = [0, 0, 0, 0, 0, 0, 0, 0, 0];
          for (const [a, b, e] of [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]]) {
            const x = i + a, y = j + b, z = k + e;
            if (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz) continue;
            const o = at(x, y, z);
            if (was[o]) continue;
            m++;
            for (let q = 0; q < 3; q++) add[q] += lamp[o * 3 + q];
            for (let q = 0; q < 4; q++) add[3 + q] += dir[o * 4 + q];
            add[7] += sky[o];
            add[8] += lit[o];
          }
          if (!m) continue;
          solid[c] = 0;
          for (let q = 0; q < 3; q++) lamp[c * 3 + q] = add[q] / m;
          for (let q = 0; q < 4; q++) dir[c * 4 + q] = add[3 + q] / m;
          sky[c] = add[7] / m;
          lit[c] = add[8] / m;
        }
    yield 0.96 + pass * 0.02;
  }

  const light = new Uint8Array(n * 4), flow = new Uint8Array(n * 4), byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let c = 0; c < n; c++) {
    for (let q = 0; q < 3; q++) light[c * 4 + q] = byte(Math.sqrt(lamp[c * 3 + q] / GAIN));
    light[c * 4 + 3] = byte(sky[c]);
    const w = dir[c * 4 + 3] || 1;
    for (let q = 0; q < 3; q++) flow[c * 4 + q] = byte((dir[c * 4 + q] / w) * 0.5 + 0.5);
    flow[c * 4 + 3] = byte(lit[c]);
  }
  yield 1;
  return { ...grid, light, flow };
}

/** Value at a point, smooth like the graphics card does it. For tests and for effects that need the light of a place. */
export function sampleField(field, x, y, z) {
  const { nx, ny, nz, min, cell, light, flow } = field, u = (x - min[0]) / cell - 0.5, v = (y - min[1]) / cell - 0.5, w = (z - min[2]) / cell - 0.5, lim = (a, m) => Math.max(0, Math.min(m - 1, a)), out = new Float32Array(8);
  for (let c = 0; c < 8; c++) {
    const i = Math.floor(u) + (c & 1), j = Math.floor(v) + ((c >> 1) & 1), k = Math.floor(w) + (c >> 2), f = (c & 1 ? u - Math.floor(u) : 1 - u + Math.floor(u)) * (c & 2 ? v - Math.floor(v) : 1 - v + Math.floor(v)) * (c & 4 ? w - Math.floor(w) : 1 - w + Math.floor(w));
    const o = (lim(i, nx) + nx * (lim(j, ny) + ny * lim(k, nz))) * 4;
    for (let q = 0; q < 4; q++) {
      out[q] += (light[o + q] / 255) * f;
      out[4 + q] += (flow[o + q] / 255) * f;
    }
  }
  return { lamp: [0, 1, 2].map((q) => out[q] * out[q] * GAIN), sky: out[3], dir: [0, 1, 2].map((q) => out[4 + q] * 2 - 1), sun: out[7] };
}
