// WORLD. The land as the painter sees it: where grass grows, where feet have worn it away, how cliffs break into ledges.
// Pure numbers on top of sim/ground.js, no DOM. Tested in dev/world.test.mjs.
import { DataUtils } from 'three';
import { PLATEAU } from '../data/maps.js';

export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (t) => ((t = clamp01(t)), t * t * (3 - 2 * t));
export const lerp = (a, b, t) => a + (b - a) * t;

/** The part of the world that is baked into `landMap`: half a metre per texel. */
export const LAND = Object.freeze({ x0: -56, z0: -56, width: 112, depth: 96, cols: 224, rows: 192 });
/** Trampled grass and tracks in the snow: a quarter metre per texel of the walkable area. */
export const TREAD = Object.freeze({ x0: -34, z0: -32, width: 68, depth: 62, cols: 272, rows: 248 });

const DICE = Float32Array.from({ length: 4096 }, (_, i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
});
/** Smooth noise 0..1, repeats after 64 */
export function noise(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  const a = i & 63, b = (i + 1) & 63, c = (j & 63) << 6, d = ((j + 1) & 63) << 6, p = DICE[a + c], q = DICE[a + d];
  return (p + (DICE[b + c] - p) * s) * (1 - t) + (q + (DICE[b + d] - q) * s) * t;
}
export const fbm = (x, z) => noise(x, z) * 0.55 + noise(x * 2.1 + 7.3, z * 2.1 - 3.1) * 0.3 + noise(x * 4.3 - 1.7, z * 4.3 + 9.2) * 0.15;

/** @param {import('../sim/ground.js').Ground} ground */
export function createField(ground) {
  const { map, ramps } = ground, water = {};
  const near = (pts, x, z) => {
    let best = Infinity;
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1], dx = pts[i][0] - ax, dz = pts[i][1] - az, t = clamp01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1));
      best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
    }
    return best;
  };
  const road = (x, z) => near(map.road, x, z);
  const riverX = (z) => map.river.x + 1.2 * Math.sin(z * 0.16);
  /** Metres to the edge of the next trail or chute, negative inside. out.kind says which. */
  function rampEdge(x, z, out = {}) {
    let best = 99;
    out.kind = '';
    if (z < -8 && z > -23) for (const r of ramps) {
      const dx = r.bx - r.ax, dz = r.bz - r.az, n = Math.hypot(dx, dz), t = ((x - r.ax) * dx + (z - r.az) * dz) / n, side = Math.abs((x - r.ax) * dz - (z - r.az) * dx) / n - r.half;
      const over = Math.max(-t, t - n, 0), d = over > 0 ? Math.hypot(Math.max(0, side), over) : side;
      if (d < best) {
        best = d;
        out.kind = r.kind;
        out.t = t / n;
      }
    }
    return (out.d = best);
  }
  const edge = {};
  /** 1 where the slope of the plateau is bare rock, 0 elsewhere and on trails */
  function cliff(x, z) {
    const p = ground.lift(x, z);
    if (p <= 0.02 || p >= 0.99) return 0;
    return smooth((p - 0.02) / 0.1) * smooth((0.99 - p) / 0.08) * smooth((rampEdge(x, z, edge) - 0.2) / 0.85);
  }
  /** The slope broken into three ledges. Returns the difference to the smooth slope in metres. face: 1 on a wall, 0 on a ledge. */
  function ledge(x, z, out = {}) {
    const p = ground.lift(x, z), t = p * 3 + (fbm(x * 0.23, z * 0.23) - 0.5) * 1.1 + (noise(x * 0.9, z * 0.9) - 0.5) * 0.35, f = Math.floor(t), r = t - f;
    out.face = smooth((r - 0.45) / 0.12) * smooth((0.98 - r) / 0.1);
    return ((f + smooth((r - 0.52) / 0.32) - t) / 3) * PLATEAU + 0.3;
  }
  /** Height of what is drawn */
  function height(x, z) {
    const c = cliff(x, z), h = ground.height(x, z);
    return c > 0 ? h + c * ledge(x, z, edge) - (1 - c) * 0.05 : h;
  }
  const spots = [];
  for (const home of map.homes) {
    for (const [p, r] of [[home.fire, 1], [home.stack, 1.3], [home.pile, 0.8], [home.vat, 0.8], [home.rack, 0.7]]) spots.push([p.x, p.z, r, 0]);
    spots.push([home.gate.x, home.gate.z, 1.7, 0.1]);
    for (const p of home.plots) spots.push([p.x, p.z, 1.6, 0.4]);
  }
  if (map.well) spots.push([map.well.x, map.well.z, map.well.r + 0.5, 0]);
  spots.push([map.caravan.x, map.caravan.z, 1.8, 0.1]);
  for (const t of ground.trees) spots.push([t.x, t.z, 0.35, 0.3]);
  for (const r of ground.rocks) spots.push([r.x, r.z, 0.6, 0]);
  /** 0..1: how thick the grass stands */
  function grass(x, z) {
    let g = smooth((road(x, z) - 1.05) / 0.6);
    const e = rampEdge(x, z, edge);
    g *= edge.kind === 'gully' ? smooth((e - 0.35) / 0.5) : 0.06 + 0.94 * smooth((e + 0.75) / 0.8);
    if (map.brook) g *= smooth((ground.brookAt(x, z, water).d - 1.05) / 0.3);
    if (map.lake) g *= smooth((ground.lakeAt(x, z) - 1.04) / 0.06);
    g *= smooth((Math.abs(x - riverX(z)) - map.river.half - 1.1) / 0.8);
    g *= smooth((Math.hypot(x - map.floor.x, z - map.floor.z) - map.floor.r + 0.1) / 1.2);
    if (g <= 0) return 0;
    for (const home of map.homes) {
      const { house, hut, fold } = home;
      if (Math.abs(x - house.x) < house.hx + 0.1 && Math.abs(z - house.z) < house.hz + 0.1) return 0;
      if (Math.abs(x - hut.x) < 1.6 && Math.abs(z - hut.z) < 1.3) return 0;
      if (Math.abs(x - fold.x) < fold.hx - 0.3 && Math.abs(z - fold.z) < fold.hz - 0.3) g *= 0.16 + 0.35 * smooth((Math.hypot((x - fold.x) / fold.hx, (z - fold.z) / fold.hz) - 0.75) / 0.4);
    }
    for (const [sx, sz, r, least] of spots) {
      const d = Math.abs(x - sx) + Math.abs(z - sz);
      if (d < r * 1.5 + 1) g *= least + (1 - least) * smooth((Math.hypot(x - sx, z - sz) - r) / 0.6);
    }
    if (ground.onPlank(x, z)) return 0;
    if (ground.cellAt(x, z) >= 0) g *= 0.1;
    const c = cliff(x, z);
    if (c > 0.15) {
      ledge(x, z, edge);
      g *= edge.face > 0.12 ? 0 : 0.5;
    }
    return g * (0.34 + 0.9 * smooth((fbm(x * 0.37, z * 0.37) - 0.25) / 0.5));
  }
  /** 0..1: drifts of flowers */
  const flowers = (x, z) => smooth((fbm(x * 0.17 + 9, z * 0.17 - 4) - 0.46) / 0.16) * smooth((fbm(x * 0.9, z * 0.9 + 5) - 0.36) / 0.2);
  /** 0..1: which of the two ground colours of the season */
  function mix(x, z) {
    let v = smooth((fbm(x * 0.11 + 3, z * 0.11) - 0.22) / 0.55);
    if (ground.cellAt(x, z) >= 0) v *= 0.35;
    if (ground.lift(x, z) > 0.9) v = 0.3 + 0.7 * v;
    return v;
  }
  /** Half floats: height, grass, flowers, mix. Everything that grows reads it in the vertex shader. */
  function bake() {
    const { x0, z0, width, depth, cols, rows } = LAND, data = new Uint16Array(cols * rows * 4), half = DataUtils.toHalfFloat;
    for (let r = 0, i = 0; r < rows; r++)
      for (let c = 0; c < cols; c++, i += 4) {
        const x = x0 + ((c + 0.5) / cols) * width, z = z0 + ((r + 0.5) / rows) * depth, rim = c < 2 || r < 2 || c > cols - 3 || r > rows - 3;
        const g = rim ? 0 : grass(x, z);
        data[i] = half(height(x, z));
        data[i + 1] = half(g);
        data[i + 2] = half(g > 0.12 ? flowers(x, z) : 0);
        data[i + 3] = half(mix(x, z));
      }
    return data;
  }
  return { ground, map, road, riverX, rampEdge, cliff, ledge, height, grass, flowers, mix, bake };
}
/** @typedef {ReturnType<typeof createField>} Field */
