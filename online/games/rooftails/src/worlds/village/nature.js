// Trees, rocks, hedges, grass and flowers of the village. Every function takes the builder first and draws around a given place.
import { C, TAU, apple, horn, leaf, loft, mix, shade, wisp } from './shapes.js';

/** Smooth random hills, 0 to 1, the same on every device */
export function noise(x, z, seed = 0) {
  const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); };
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = h(ix, iz) + (h(ix + 1, iz) - h(ix, iz)) * u, b = h(ix, iz + 1) + (h(ix + 1, iz + 1) - h(ix, iz + 1)) * u;
  return a + (b - a) * v;
}

/** Boulder with moss on top */
export function boulder(m, x, y, z, w, h, d, color = C.stone2, moss = 0.5) {
  const n = Math.max(w, h, d) < 0.9 ? 6 : 8, rows = [[0, 0.92], [0.28, 1], [0.62, 0.86], [0.88, 0.5]], P = rows.map(([t, r], j) => Array.from({ length: n }, (_, k) => {
    const a = ((k + j * 0.4) / n) * TAU, q = r * m.rand(0.84, 1.1), s = Math.sin(a), c = Math.cos(a), f = (Math.abs(s) ** 3 + Math.abs(c) ** 3) ** (-1 / 3);
    return [x + s * f * q * w * 0.5, y + t * h * (j ? m.rand(0.93, 1.06) : 1), z + c * f * q * d * 0.5];
  }));
  const top = [x + m.rand(-0.08, 0.08) * w, y + h, z + m.rand(-0.08, 0.08) * d], green = mix(color, C.moss, moss);
  m.use('stone');
  for (let j = 1; j < P.length; j++) for (let k = 0; k < n; k++) {
    const c = m.vary(j === 3 ? mix(color, green, 0.6) : color, 0.12), low = j === 1 ? shade(c, -0.28) : c;
    m.tri(P[j - 1][k], P[j - 1][(k + 1) % n], P[j][k], low, low, c).tri(P[j - 1][(k + 1) % n], P[j][(k + 1) % n], P[j][k], low, c, c);
  }
  m.use(moss > 0.3 ? 'grass' : 'stone');
  for (let k = 0; k < n; k++) m.tri(P[3][k], P[3][(k + 1) % n], top, green, green, shade(green, 0.15));
  return m;
}

/** Pine made of drooping skirts, like cut paper. Trunk stands free so cats see under it */
export function pine(m, x, y, z, h, { r = h * 0.27, trunk = 0.16, tiers = 6, sides = 12, green = '#2f6b52', tip = '#7fa84a' } = {}) {
  m.use('post').rod([x, y - 0.1, z], [x, y + h * 0.5, z], trunk, C.bark, { r1: trunk * 0.6, sides: 6, ends: false });
  m.use('leaf');
  const base = h * 0.2;
  for (let j = 0; j < tiers; j++) {
    const t = j / tiers, y0 = y + base + (h - base) * t * 0.92, y1 = y0 + ((h - base) / tiers) * 1.9, rr = r * (1 - t * 0.86) * m.rand(0.93, 1.06), turn = m.rand(0, 1), col = m.vary(mix(green, '#3c7a4e', t), 0.08), sag = rr * 0.24;
    for (let k = 0; k < sides; k++) {
      const a = ((k + turn) / sides) * TAU, b = ((k + 1 + turn) / sides) * TAU, c = (a + b) / 2, long = rr * m.rand(0.94, 1.12), P = (q, rad, yy) => [x + Math.sin(q) * rad, yy, z + Math.cos(q) * rad];
      const A = P(a, rr * 0.86, y0 + sag * 0.45), B = P(b, rr * 0.86, y0 + sag * 0.45), T = P(c, long, y0 - sag), H = P(c, 0.02, Math.min(y + h, y1));
      m.tri(A, T, H, shade(col, -0.05), mix(col, tip, 0.55), shade(col, 0.05)).tri(T, B, H, mix(col, tip, 0.45), shade(col, -0.12), shade(col, 0.05));
      if (sides > 7) m.tri(T, A, P(c, rr * 0.25, y0 + sag * 0.5), shade(green, -0.45)).tri(B, T, P(c, rr * 0.25, y0 + sag * 0.5), shade(green, -0.45));
    }
  }
  return m;
}
/** Few triangles, for the slopes around the village */
export const farPine = (m, x, y, z, h, green, tip) => pine(m, x, y, z, h, { r: h * 0.24, trunk: h * 0.03, tiers: 3, sides: 5, green, tip });

/** Round tree of leafy balls. fruit = colour of the apples or null */
export function leafy(m, x, y, z, size, { trunk = 0.17, bark = C.bark, a = '#5d9340', b = '#94b848', h = 1.75, crown = 1.25, fruit = null, puffs = 7, birch = false } = {}) {
  const H = h * size, R = crown * size, lean = m.rand(-0.12, 0.12) * size;
  m.use('post');
  horn(m, [[x, y - 0.08, z], [x + lean * 0.3, y + H * 0.45, z], [x + lean, y + H, z + lean * 0.4], [x + lean * 1.2, y + H + R * 0.5, z]], trunk * 1.12, trunk * 0.5, bark, shade(bark, 0.1), 8);
  for (let k = 0; k < 4; k++) { const q = k * 1.57 + 0.4; m.rod([x, y + 0.14, z], [x + Math.sin(q) * trunk * 2, y - 0.06, z + Math.cos(q) * trunk * 2], trunk * 0.55, shade(bark, -0.08), { r1: trunk * 0.25, sides: 5, ends: false }); }
  for (let k = 0; k < 3; k++) { const q = k * 2.1 + 0.5; m.rod([x + lean * 0.7, y + H * 0.8, z], [x + lean + Math.sin(q) * R * 0.62, y + H + R * 0.38, z + Math.cos(q) * R * 0.62], trunk * 0.42, bark, { r1: trunk * 0.22, sides: 5, ends: false }); }
  if (birch) for (let k = 0; k < 9; k++) { const q = k * 2.2, yy = y + 0.2 + k * 0.19 * size; m.box(x + lean * 0.3 * (k / 9) + Math.sin(q) * trunk * 0.93, yy, z + Math.cos(q) * trunk * 0.93, 0.1, 0.02, 0.02, '#3b3532', { yaw: (q * 180) / Math.PI, bevel: 0 }); }
  m.use('leaf');
  for (let k = 0; k < puffs; k++) {
    const top = k === puffs - 1, q = (k / (puffs - 1)) * TAU + 0.6, d = top ? 0 : R * (k % 2 ? 0.52 : 0.6), s = R * (top ? 0.66 : 0.5 + (k % 3) * 0.05), c = m.vary(k % 2 ? a : mix(a, b, 0.45), 0.06);
    m.ball(x + lean + Math.sin(q) * d, y + H + R * (top ? 0.92 : 0.4 + (k % 2) * 0.16), z + Math.cos(q) * d, s, s * 0.82, s, c, { sides: 8, rings: 5, jitter: 0.12, top: mix(c, b, 0.85), bottom: shade(c, -0.42) });
  }
  if (fruit) for (let k = 0; k < 15; k++) { const q = k * 2.4, d = R * (0.85 + (k % 3) * 0.1); m.use('clay').ball(x + lean + Math.sin(q) * d, y + H + R * (0.02 + ((k * 0.37) % 1) * 0.8), z + Math.cos(q) * d, 0.068, 0.062, 0.068, k % 4 ? fruit : shade(fruit, 0.3), { sides: 5, rings: 2, top: shade(fruit, 0.3) }); }
  return m;
}
/** Willow at the water: long hanging curtains */
export function willow(m, x, y, z, size) {
  leafy(m, x, y, z, size, { trunk: 0.2, a: '#7d9d4a', b: '#c0cd6a', h: 1.9, crown: 1.15, puffs: 5 });
  m.use('leaf');
  for (let k = 0; k < 34; k++) { const q = k * 2.4, r = (0.75 + (k % 4) * 0.13) * size, t = y + (2.55 - (k % 3) * 0.12) * size, l = m.rand(0.55, 1.15) * size; wisp(m, [x + Math.sin(q) * r, t, z + Math.cos(q) * r], [x + Math.sin(q) * r * 1.16, t - l, z + Math.cos(q) * r * 1.16], 0.05, k % 2 ? '#a5b95a' : '#86a34c'); }
}

/** Hedge along a box, with small white flowers */
export function hedge(m, x, y, z, w, h, d, flower = C.white) {
  const long = Math.max(w, d), n = Math.max(2, Math.round(long / 0.52)), s = Math.min(w, d) * 0.62;
  m.use('leaf').box(x, y, z, w * 0.96, h * 0.72, d * 0.96, '#35592f', { bevel: 0 });
  for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) {
    const t = ((k + 0.5) / n - 0.5) * (long - s), c = m.vary(j ? '#6f9a42' : '#4f8038', 0.12), px = x + (w > d ? t : 0), pz = z + (w > d ? 0 : t);
    m.ball(px, y + h * (j ? 0.74 : 0.3), pz, w > d ? 0.38 : s, h * (j ? 0.3 : 0.36), w > d ? s : 0.38, c, { sides: 7, rings: 4, jitter: 0.13, top: shade(c, 0.28), bottom: shade(c, -0.35) });
  }
  m.use('plain');
  for (let k = 0; k < n * 3; k++) { const t = m.rand(-0.47, 0.47) * long, sd = k % 2 ? 1 : -1, yy = y + m.rand(0.3, 0.95) * h, o = s * (1.03 - Math.max(0, (yy - y) / h - 0.7)); m.ball(x + (w > d ? t : sd * o), yy, z + (w > d ? sd * o : t), 0.04, 0.034, 0.04, k % 3 ? flower : '#f6c7cf', { sides: 4, rings: 2 }); }
}

const BLADES = ['#6e9a35', '#8fb244', '#b9c95a', '#5a8a38'];
/** Grass tuft, up to a cat's knee. The meadows get many more of them, swaying, from look.js */
export function tuft(m, x, y, z, h = 0.18, color = null, n = 5) {
  n = Math.max(3, n - 1);
  m.use('grass');
  const turn = m.rand(0, TAU);
  for (let k = 0; k < n; k++) { const a = turn + (k / n) * TAU, r = h * 0.18, l = h * m.rand(0.3, 0.55), c = color ?? BLADES[(k + Math.floor(m.random() * 4)) % 4]; wisp(m, [x + Math.sin(a) * r, y - 0.01, z + Math.cos(a) * r], [x + Math.sin(a) * (r + l), y + h * m.rand(0.7, 1.1), z + Math.cos(a) * (r + l)], h * 0.11, c); }
  return m;
}
/** Meadow flower */
export function flower(m, x, y, z, h, petal, core = '#f2c53d') {
  const lx = m.rand(-0.04, 0.04), lz = m.rand(-0.04, 0.04), t = [x + lx, y + h, z + lz], r = h * 0.19 + 0.012;
  wisp(m.use('grass'), [x, y - 0.01, z], t, 0.009, '#6e9a35');
  m.use('plain');
  const n = 5, turn = m.rand(0, 1), P = (a, q, up) => [t[0] + Math.sin(a) * q, t[1] + up, t[2] + Math.cos(a) * q];
  for (let k = 0; k < n; k++) { const a = ((k + turn) / n) * TAU; m.tri(P(a - 0.52, r, 0.012), P(a + 0.52, r, 0.012), t, petal, petal, core); }
  return m;
}
/** Low shrub or fern in a corner */
export function shrub(m, x, y, z, r, color = '#5d8f3e', flowers = null) {
  m.use('leaf');
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + x, c = m.vary(color, 0.12); m.ball(x + Math.sin(a) * r * 0.45, y + r * 0.38, z + Math.cos(a) * r * 0.45, r * 0.62, r * 0.56, r * 0.62, c, { sides: 7, rings: 4, jitter: 0.16, top: shade(c, 0.3), bottom: shade(c, -0.4) }); }
  if (flowers) for (let k = 0; k < 7; k++) { const a = k * 2.4; m.use('plain').ball(x + Math.sin(a) * r * 0.8, y + r * (0.45 + (k % 3) * 0.2), z + Math.cos(a) * r * 0.8, r * 0.13, r * 0.11, r * 0.13, k % 3 ? flowers : shade(flowers, 0.35), { sides: 5, rings: 2 }); }
  return m;
}
/** Ivy that climbs a wall which looks to -z */
export function ivy(m, x, y, z, w, h, n = 26) {
  m.use('leaf');
  for (let k = 0; k < n; k++) { const t = m.random(), px = x + (m.random() - 0.5) * w * (1 - t * 0.6), py = y + t * h, c = m.vary(k % 3 ? '#4c7f3a' : '#7f9f45', 0.12), s = m.rand(0.07, 0.12), zz = z - m.rand(0.015, 0.05); m.disc([[px - s, py + s * 0.4, zz], [px, py + s * 0.9, zz - 0.01], [px + s, py + s * 0.4, zz], [px, py - s, zz - 0.02]], c); }
  return m;
}
