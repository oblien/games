// The ground of the village: meadows, worn paths, flagstones, the bed of the stream, cliffs, the mountain side and the painted mountains far away.
import { MeshBuilder, rgb } from '../../kit/mesh.js';
import { C, TAU, mix, shade, wisp } from './shapes.js';
import { boulder, farPine, flower, noise, shrub, tuft } from './nature.js';
import { LEFT, RIGHT, WATER } from './layout.js';

export const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const segment = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
/** Places that are trodden down as well: x, z, radius */
const YARDS = [[-0.6, 2.2, 3.6], [0.4, -2, 3], [2.4, 7.4, 2.6], [-3.4, 12.2, 2.3], [-15.6, 7, 1.6], [-16.6, 1.2, 1.4], [13.4, 8, 2.4], [17.2, 5.6, 2], [16.8, 0.4, 2.1], [0, -12.2, 2.4], [-1.8, -14.6, 1.8], [2.6, -15.8, 1.8], [-13.6, -8.9, 1.8], [-16.6, -12.6, 2], [-17.6, -17.6, 1.7], [13.6, -11.2, 2.2], [13.4, -16.4, 1.8], [18.1, -14.4, 1.6]];
export function trodden(layout) {
  const lanes = layout.lanes.flatMap((l) => l.slice(1).map((b, i) => [l[i], b]));
  /** 0 = meadow, 1 = middle of a path */
  return (x, z) => {
    let d = 9;
    for (const [a, b] of lanes) d = Math.min(d, segment(x, z, a, b));
    let v = 1 - smooth(0.55, 1.35, d + (noise(x * 1.1, z * 1.1, 7) - 0.5) * 0.75);
    for (const [a, b, r] of YARDS) v = Math.max(v, 1 - smooth(r * 0.62, r, Math.hypot(x - a, z - b) + (noise(x * 0.9, z * 0.9, 8) - 0.5) * 1.1));
    return v;
  };
}
const MEADOW = [['#5f9139', '#8fb648'], ['#4f8a38', '#93bb4a'], ['#7a9a40', '#b0bd55'], ['#4d8350', '#86ae58'], ['#4c7a3c', '#7da048'], ['#558b4e', '#9ab85a']];
const PATH = [['#b39a7c', '#c9b08c'], ['#b98a58', '#cfa36c'], ['#b89055', '#d2ae72'], ['#a89478', '#c2ab88'], ['#8f7353', '#a98c66'], ['#ab9268', '#c8ae80']];

/** Colour and finish of the ground at a point */
export function groundTone(layout) {
  const path = trodden(layout);
  return (zone, x, z) => {
    const p = path(x, z), n = noise(x * 0.33, z * 0.33), f = noise(x * 1.7, z * 1.7, 2), [a, b] = MEADOW[zone], [c, d] = PATH[zone];
    let grass = mix(a, b, smooth(0.2, 0.85, n * 0.7 + f * 0.3));
    if (f > 0.72) grass = mix(grass, '#d2c763', (f - 0.72) * 1.4);
    if (n < 0.28) grass = mix(grass, '#3f7a3a', (0.28 - n) * 1.8);
    const way = mix(c, d, f * 0.65 + n * 0.35);
    return { color: mix(grass, way, smooth(0.25, 0.75, p)), path: p };
  };
}

export function ground(m, layout, step = 0.6) {
  const tone = groundTone(layout), inRoom = (x, z) => layout.rooms.some((r) => Math.abs(x - r.x) < r.w / 2 - 0.3 && Math.abs(z - r.z) < r.d / 2 - 0.3);
  layout.zones.forEach((zone, id) => {
    const r = [Math.max(-21, zone.rect[0]), zone.rect[1], Math.min(21, zone.rect[2]), zone.rect[3]], y = zone.y;
    if (id === 0 || id === 3) r[0] = -6.6;
    if (id === 1 || id === 4) r[2] = -10;
    if (id === 0) r[2] = 7.6;
    if (id === 2) r[0] = 7.6;
    const nx = Math.ceil((r[2] - r[0]) / step), nz = Math.ceil((r[3] - r[1]) / step), X = (i) => lerp(r[0], r[2], i / nx), Z = (j) => lerp(r[1], r[3], j / nz);
    const T = Array.from({ length: (nx + 1) * (nz + 1) }, (_, k) => tone(id, X(k % (nx + 1)), Z(Math.floor(k / (nx + 1))))), at = (i, j) => T[j * (nx + 1) + i];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const [x0, x1, z0, z1] = [X(i), X(i + 1), Z(j), Z(j + 1)];
      if (inRoom((x0 + x1) / 2, (z0 + z1) / 2)) continue;
      const [a, b, c, d] = [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)];
      m.use(a.path + b.path + c.path + d.path > 1.9 ? 'dirt' : 'grass').quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], a.color, b.color, c.color, d.color);
    }
    // Earth under the edge
    m.use('dirt');
    const n = 6, under = '#6b4f37';
    for (let k = 0; k < n; k++) {
      const [xa, xb, za, zb] = [lerp(r[0], r[2], k / n), lerp(r[0], r[2], (k + 1) / n), lerp(r[1], r[3], k / n), lerp(r[1], r[3], (k + 1) / n)], lo = y - 2.3;
      m.quad([xa, lo, r[3]], [xb, lo, r[3]], [xb, y, r[3]], [xa, y, r[3]], under, under, '#7f8a45', '#7f8a45').quad([xb, lo, r[1]], [xa, lo, r[1]], [xa, y, r[1]], [xb, y, r[1]], under, under, '#7f8a45', '#7f8a45');
      m.quad([r[2], lo, zb], [r[2], lo, za], [r[2], y, za], [r[2], y, zb], under, under, '#7f8a45', '#7f8a45').quad([r[0], lo, za], [r[0], lo, zb], [r[0], y, zb], [r[0], y, za], under, under, '#7f8a45', '#7f8a45');
    }
  });
}

/** Irregular slabs set into the ground wherever `want(x, z)` says so (0 to 1) */
export function flagstones(m, [x0, z0, x1, z1], y, size, want, palette = ['#b8aa96', '#a89c8c', '#c4b49a', '#9a948c', '#b0a08a']) {
  const nx = Math.round((x1 - x0) / size), nz = Math.round((z1 - z0) / size), J = (i, j, s) => (noise(i * 3.7 + 0.5, j * 5.1 + 0.5, s) - 0.5) * 0.52;
  const P = (i, j) => [x0 + ((i + J(i, j, 21) + (j % 2 ? 0.25 : -0.25)) / nx) * (x1 - x0), z0 + ((j + J(i, j, 22)) / nz) * (z1 - z0)];
  m.use('stone');
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const q = [P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)], cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cz = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
    if (cx < x0 || cx > x1 || cz < z0 || cz > z1 || m.random() > want(cx, cz)) continue;
    const c = m.vary(palette[Math.floor(m.random() * palette.length)], 0.08), up = y + 0.012 + m.random() * 0.006, inset = (s) => q.map(([a, b]) => { const l = Math.hypot(a - cx, b - cz); return [cx + (a - cx) * (1 - s / l), cz + (b - cz) * (1 - s / l)]; }), out = inset(0.022), top = inset(0.07);
    // A dark slab with a lighter one on it: reads like a worn edge and costs four triangles
    m.quad(...out.map(([a, b]) => [a, y + 0.007, b]), shade(c, -0.3));
    m.quad(...top.map(([a, b]) => [a, up, b]), shade(c, 0.1), shade(c, 0.04), shade(c, 0.08), shade(c, 0.02));
  }
}

/** Banks, bed and water of the stream. North z -21, south 14.1. joints = where the height of the bank changes */
export function stream(m, layout) {
  const tone = groundTone(layout), N = 60, Z = (k) => lerp(-21.3, 14.15, k / N);
  for (const left of [true, false]) {
    const edge = left ? LEFT : RIGHT, flat = left ? -10.01 : -6.59, s = left ? 1 : -1;
    for (let k = 0; k < N; k++) {
      const a = Z(k), b = Z(k + 1), mid = (a + b) / 2, id = left ? (mid > -6.4 ? 1 : 4) : mid > -7.6 ? 0 : 3, y = layout.zones[id].y;
      const w = (z, d) => edge(z) + s * (d + (noise(z * 2.1, d * 3, left ? 4 : 5) - 0.5) * 0.12 * (d > 0 ? 1 : 0.4)), row = [[0, y], [0.1, y - 0.07], [0.22 + y * 0.05, lerp(y, WATER, 0.5)], [0.36 + y * 0.06, WATER - 0.02], [0.6, -1.1]];
      const put = (p, q, r2, t, ca, cb, cc, cd) => (left ? m.quad(p, q, r2, t, ca, cb, cc, cd) : m.quad(q, p, t, r2, cb, ca, cd, cc));
      const ga = tone(id, flat, a).color, gb = tone(id, flat, b).color, ea = tone(id, edge(a), a).color, eb = tone(id, edge(b), b).color;
      put([flat, y, b], [w(b, 0), y, b], [w(a, 0), y, a], [flat, y, a], gb, eb, ea, ga);
      const colors = [mix(ea, '#7d8f3f', 0.3), '#8a6b48', mix('#7d6a55', '#8b8d92', noise(a, 3, 6)), '#5d6a62', '#2c5560'];
      for (let j = 1; j < row.length; j++) {
        m.use(j < 2 ? 'grass' : j < 3 ? 'dirt' : 'stone');
        put([w(b, row[j - 1][0]), row[j - 1][1], b], [w(b, row[j][0]), row[j][1], b], [w(a, row[j][0]), row[j][1], a], [w(a, row[j - 1][0]), row[j - 1][1], a], colors[j - 1], colors[j], colors[j], colors[j - 1]);
      }
      m.use('grass');
    }
  }
  m.use('water');
  for (let k = 0; k < N; k++) {
    const a = Z(k), b = Z(k + 1), Q = (z, t) => [lerp(LEFT(z) + 0.2, RIGHT(z) - 0.2, t), WATER - 0.03, z];
    for (let i = 0; i < 3; i++) { const c = (z, t) => mix('#1f6f8c', '#58b6bd', noise(t * 3 + 9, z * 0.8, 11) * 0.8 + (t < 0.1 || t > 0.9 ? 0.3 : 0)); m.quad(Q(b, i / 3), Q(b, (i + 1) / 3), Q(a, (i + 1) / 3), Q(a, i / 3), c(b, i / 3), c(b, (i + 1) / 3), c(a, (i + 1) / 3), c(a, i / 3)); }
  }
  // Waterfall out of the mountain, and over the edge into the valley
  const fall = (z0, y0, y1, dz, x0, x1) => m.sheet(6, 7, (u, v) => [lerp(x0, x1, u) + Math.sin(v * 9 + u * 5) * 0.03, lerp(y0, y1, v), z0 + dz * Math.sqrt(1 - v) + Math.sin(u * 7) * 0.05], (u, v) => mix('#4aa6bb', '#eefaff', Math.max(noise(u * 7, v * 2.2, 12) * 0.9, v < 0.12 ? 1 - v * 5 : 0)), { both: true });
  fall(-21.75, WATER - 0.05, 4.9, 0.75, LEFT(-21) + 0.45, RIGHT(-21) - 0.25);
  fall(14.1, -9, WATER - 0.03, 1.2, LEFT(14) + 0.25, RIGHT(14) - 0.25);
  // Boulders in the water and at the steps of the banks
  for (const [x, z, w, h, y] of [[-9.55, -6.4, 1.2, 1.55, -0.9], [-7.0, -7.6, 1.1, 2.2, -0.9], [-9.2, -20.9, 1.1, 1.6, -0.9], [-7.3, -20.9, 1.1, 1.9, -0.9], [-8.9, 13.9, 1, 0.9, -0.9], [-7.3, 13.9, 0.9, 0.85, -0.9]]) boulder(m, x, y, z, w, h, w * 0.85, m.vary('#8d8b86', 0.08), 0.6);
  for (const [z, t, w] of [[-19.6, 0.2, 0.5], [-15.4, 0.78, 0.7], [-15.9, 0.6, 0.4], [-14.7, 0.12, 0.5], [-6.9, 0.55, 0.6], [-5.6, 0.15, 0.55], [-2.1, 0.8, 0.6], [-1.3, 0.18, 0.4], [3.6, 0.2, 0.7], [4.3, 0.34, 0.4], [7.4, 0.82, 0.65], [8.2, 0.7, 0.35], [12.4, 0.3, 0.55], [5.9, 0.6, 0.35]]) boulder(m, lerp(LEFT(z), RIGHT(z), t), -1, z, w, m.rand(0.62, 0.85), w * 0.9, m.vary('#7f8488', 0.1), 0.25);
}
/** Reeds, marsh marigolds and mossy stones along the water */
export function banks(m, z0, z1, left, y) {
  const edge = left ? LEFT : RIGHT, s = left ? -1 : 1;
  for (let z = z0; z < z1; z += 0.38) {
    const r = m.random();
    if (r < 0.42) tuft(m, edge(z) + s * m.rand(-0.02, 0.3), y - 0.02, z, m.rand(0.2, 0.42), r < 0.12 ? '#9fb04c' : null, 5);
    else if (r < 0.5) boulder(m, edge(z) + s * m.rand(-0.1, 0.15), y - 0.14, z, m.rand(0.3, 0.6), m.rand(0.24, 0.38), m.rand(0.26, 0.5), m.vary('#918e86', 0.1), 0.5);
    else if (r < 0.62) flower(m, edge(z) + s * m.rand(0.05, 0.4), y, z, m.rand(0.16, 0.28), r < 0.56 ? '#f7cf45' : '#8fb7f0');
    else if (r < 0.68) for (let k = 0; k < 5; k++) { const x = edge(z) + s * m.rand(-0.06, 0.12), q = z + m.rand(-0.12, 0.12), h = m.rand(0.45, 0.75); wisp(m.use('grass'), [x, y - 0.15, q], [x + m.rand(-0.1, 0.1), y + h, q + m.rand(-0.1, 0.1)], 0.018, k % 2 ? '#6f8f3a' : '#93a54a'); if (k < 2) m.use('clay').ball(x, y + h * 0.98, q, 0.022, 0.07, 0.022, '#7a4a2a', { sides: 5, rings: 3 }); }
  }
}

// ---- the mountain side around the village -----------------------------------------------------------------------------
const [X0, Z0, X1, Z1] = [-21.9, -21.9, 21.9, 14.15];
/** Height of the slopes outside the rim. d = distance from the rim */
export function slope(x, z, d) {
  const up = 1 - smooth(-9.5, -3.5, z), n = noise(x * 0.11 + 5, z * 0.11, 31), q = noise(x * 0.31, z * 0.31, 32);
  const high = 4.5 + (x > -6 ? 0.8 : 0) + d * 0.56 + (n - 0.4) * Math.min(9, d * 0.7) + q * Math.min(1.6, d * 0.4), low = -1.3 - Math.min(d, 7) * 0.62 - Math.max(0, d - 7) * 0.27 + (n - 0.5) * Math.min(7, d * 0.4) + (q - 0.5) * Math.min(1.4, d * 0.3);
  return lerp(low, high, up);
}
const RING = (() => {
  const out = [], step = 1.9, side = (ax, az, bx, bz, nx, nz) => { const n = Math.round(Math.hypot(bx - ax, bz - az) / step); for (let k = 0; k < n; k++) out.push([lerp(ax, bx, k / n), lerp(az, bz, k / n), nx, nz]); }, corner = (x, z, a) => { for (let k = 0; k < 4; k++) { const q = a + (k / 4) * (TAU / 4); out.push([x, z, Math.sin(q), Math.cos(q)]); } };
  side(X0, Z1, X1, Z1, 0, 1); corner(X1, Z1, 0); side(X1, Z1, X1, Z0, 1, 0); corner(X1, Z0, TAU / 4); side(X1, Z0, X0, Z0, 0, -1); corner(X0, Z0, TAU / 2); side(X0, Z0, X0, Z1, -1, 0); corner(X0, Z1, (TAU * 3) / 4);
  return out;
})();
export function mountainside(m) {
  const D = [0, 0.8, 2, 4, 7, 11, 17, 26, 40, 62], n = RING.length;
  const P = (k, j) => { const [x, z, a, b] = RING[k % n], d = D[j] * (1 + (j > 1 ? (noise(k * 0.7, j * 3, 33) - 0.5) * 0.35 : 0)), px = x + a * d, pz = z + b * d; return [px, slope(px, pz, D[j]), pz]; };
  const G = RING.map((_, k) => D.map((__, j) => P(k, j)));
  for (let k = 0; k < n; k++) for (let j = 1; j < D.length; j++) {
    const [a, b, c, d] = [G[k][j - 1], G[k][j], G[(k + 1) % n][j], G[(k + 1) % n][j - 1]], steep = Math.abs(b[1] - a[1]) / (Math.hypot(b[0] - a[0], b[2] - a[2]) + 0.01), q = noise(b[0] * 0.13, b[2] * 0.13, 35);
    const t = mix(mix('#4f8a3c', '#97b54c', q), '#3d6f4a', smooth(8, 40, D[j]) * 0.7), rock = steep > 0.85 && q > 0.35, col = rock ? mix('#8d8a88', '#a89a86', q) : t;
    m.use(rock ? 'stone' : 'grass').tri(a, b, c, shade(col, -0.05), m.vary(col, 0.06), col).tri(a, c, d, shade(col, -0.05), col, shade(col, 0.04));
  }
  // Forest and boulders on the slopes
  for (let k = 0; k < 118; k++) {
    const [x, z, a, b] = RING[Math.floor(m.random() * n)], d = 3 + m.random() ** 1.5 * 34, px = x + a * d + m.rand(-1, 1), pz = z + b * d + m.rand(-1, 1), y = slope(px, pz, d);
    if (pz > 13 && Math.abs(px + 2) < 13 && d < 14) continue; // keep the view over the valley open
    if (k % 6 === 0) boulder(m, px, y - 0.4, pz, m.rand(1.2, 2.8), m.rand(1, 2.4), m.rand(1.2, 2.6), m.vary('#8f8c88', 0.1), 0.4);
    else farPine(m, px, y - 0.3, pz, m.rand(4.2, 8.5), m.random() < 0.5 ? '#2a6152' : '#33704c', m.random() < 0.4 ? '#c98f3c' : '#7fa84a');
  }
}
/** Rock face from the ground to the slope above. a, b = foot [x, z] seen from inside, left to right turning clockwise */
export function cliff(m, a, b, y, nx, nz) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = Math.round(L / 0.75), nv = 6;
  const P = (i, j) => {
    const t = i / nu, v = j / nv, x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), rim = slope(x + nx, z + nz, 0) - y, big = noise(x * 0.42 + z * 0.42, j * 0.8, 41), fine = noise(x * 1.3 + z * 1.3, j * 1.7, 42);
    const back = j === nv ? 1.05 : Math.min(0.95, v * 0.32 + big * 0.55 + fine * 0.2 - 0.1);
    return [x + nx * Math.max(-0.02, back), y - 0.25 + (rim + 0.27) * Math.min(1, v + (j > 0 && j < nv ? (fine - 0.5) * 0.12 : 0)), z + nz * Math.max(-0.02, back)];
  };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const [p, q, r, s] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], n = noise(i * 0.7, j * 1.3, 43), c = mix(mix('#7c7b80', '#a7978a', n), '#6f8a4c', j === nv - 1 ? 0.65 : n > 0.72 ? 0.4 : 0), low = j === 0 ? shade(c, -0.25) : c;
    m.use('stone').tri(p, q, r, low, low, shade(c, 0.05)).tri(p, r, s, low, m.vary(c, 0.1), shade(c, 0.08));
  }
}
/** Painted mountains in the haze: three ranges, one behind the other */
export function mountains(m) {
  const ranges = [[88, 26, '#5f8f86', '#8fb09a', 0.5, 51, -16], [128, 46, '#7397a8', '#a9b9b8', 1.1, 52, -18], [176, 72, '#8fabc4', '#d3cdc4', 2.2, 53, -20]];
  m.use('plain');
  for (const [R, H, cool, warm, snow, seed, foot] of ranges) {
    const n = 66, ridge = (k) => { const a = (k / n) * TAU, u = Math.cos(a) * 3.1, v = Math.sin(a) * 3.1, north = 0.62 + 0.38 * smooth(0.6, -0.7, Math.cos(a)); return H * north * (0.35 + 0.65 * Math.abs(noise(u * 1.4 + 7, v * 1.4, seed) * 2 - 1) + 0.28 * noise(u * 4, v * 4, seed + 7)); };
    const rows = 6, P = (k, j) => { const q = (k + n) % n, t = j / rows, a = (q / n) * TAU + (noise(q * 1.7, j * 2.3, seed + 3) - 0.5) * 0.05 * (j && j < rows ? 1 : 0), r = R * (0.72 + 0.28 * t) + (noise(q * 0.9, j, seed + 4) - 0.5) * R * 0.05, h = foot + (ridge(q) - foot) * t ** 1.35 + (j && j < rows ? (noise(q * 0.8, j * 1.9, seed + 5) - 0.5) * H * 0.17 : 0); return [Math.sin(a) * r, h, Math.cos(a) * r]; };
    for (let k = 0; k < n; k++) for (let j = 0; j < rows; j++) {
      const A = P(k, j), B = P(k + 1, j), Q = P(k + 1, j + 1), D = P(k, j + 1);
      for (const [p, q, r] of [[B, A, D], [B, D, Q]]) {
        const e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], f = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], nn = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...nn) || 1, light = (-0.62 * nn[0] + 0.45 * nn[1] + 0.52 * nn[2]) / l, high = (p[1] + q[1] + r[1]) / 3 / H;
        let c = mix(cool, warm, smooth(-0.3, 0.75, light));
        if (snow > 1 && high > 0.52 + noise(k, j, seed + 9) * 0.22) c = mix('#c8d8ea', '#fff4e4', smooth(-0.2, 0.6, light));
        else if (snow < 1) c = mix(c, '#3f7466', 0.35 * (1 - high));
        m.tri(p, q, r, c);
      }
    }
  }
  // Valley floor with a river and small farms
  const V = (x, z) => [x, -15.5 + noise(x * 0.05, z * 0.05, 61) * 2.2, z];
  for (let i = -9; i < 9; i++) for (let j = 0; j < 9; j++) { const s = 11, x = i * s, z = 52 + j * s - 14, c = mix('#6f9a4c', '#b7b75c', noise(i * 1.7, j * 1.9, 62)); m.use('grass').quad(V(x, z + s), V(x + s, z + s), V(x + s, z), V(x, z), m.vary(c, 0.08)); }
  m.use('water');
  for (let k = 0; k < 16; k++) { const z = 40 + k * 6, x = (q) => -8 + Math.sin(q * 0.07) * 16; m.quad([x(z + 6) - 2.4, -13.1, z + 6], [x(z + 6) + 2.4, -13.1, z + 6], [x(z) + 2.4, -13.1, z], [x(z) - 2.4, -13.1, z], '#8fd0dc'); }
  for (const [x, z] of [[14, 48], [19, 52], [-22, 56], [30, 66], [-34, 74], [6, 78], [24, 84], [-12, 92]]) {
    const y = -14.2; m.use('plaster').box(x, y, z, 3.4, 2, 2.6, '#f0dfbe', { bevel: 0 });
    m.use('tile').quad([x - 2, y + 1.9, z + 1.7], [x + 2, y + 1.9, z + 1.7], [x + 2, y + 3.6, z], [x - 2, y + 3.6, z], '#b8452e').quad([x + 2, y + 1.9, z - 1.7], [x - 2, y + 1.9, z - 1.7], [x - 2, y + 3.6, z], [x + 2, y + 3.6, z], '#8f3626');
    m.use('glow').quad([x + 0.9, y + 0.7, z - 1.31], [x + 0.3, y + 0.7, z - 1.31], [x + 0.3, y + 1.3, z - 1.31], [x + 0.9, y + 1.3, z - 1.31], C.glow);
  }
}
/** Grass and flowers of a zone as plain numbers. look.js draws them, swaying, in one draw call. They keep to edges, trees and quiet corners
 *  and leave the paths free. plant(x, y, z, height, grass, petal or null, core) */
function meadow(m, layout, tone, id, tufts, blossoms, plant) {
  const zone = layout.zones[id], r = zone.rect, y = zone.y, near = (x0, z0, x1, z1) => x1 > r[0] && x0 < r[2] && z1 > r[1] && z0 < r[3];
  const taken = [...layout.rooms.map((q) => [q.x - q.w / 2 - 0.3, q.z - q.d / 2 - 0.3, q.x + q.w / 2 + 0.3, q.z + q.d / 2 + 0.3]), ...layout.solids.filter((s) => s.art !== 'hidden' && s.y < y + 0.5).map((s) => [s.x - s.w / 2 - 0.03, s.z - s.d / 2 - 0.03, s.x + s.w / 2 + 0.03, s.z + s.d / 2 + 0.03]), ...layout.floors.filter((f) => f.y1 !== undefined).map((f) => [f.rect[0] - 0.3, f.rect[1] - 0.3, f.rect[2] + 0.3, f.rect[3] + 0.3])].filter((b) => near(...b));
  const blocked = (x, z) => taken.some((b) => x > b[0] && x < b[2] && z > b[1] && z < b[3]);
  const west = Math.max(r[0], id === 0 || id === 3 ? -6.7 : -20.9), east = Math.min(r[2], id === 1 || id === 4 ? -9.9 : 20.8), PETALS = [['#f7efdc', '#e05a4a', '#f2c53d'], ['#f7efdc', '#f2a0b0', '#8fb7f0'], ['#f2c53d', '#f7efdc', '#d8573f'], ['#a98be0', '#f7efdc', '#e88fb0'], ['#f2c53d', '#f7efdc', '#8fb7f0'], ['#6f8fe0', '#f7efdc', '#f2c53d']][id];
  const spot = (max) => { for (let k = 0; k < 12; k++) { const x = m.rand(west, east), z = m.rand(r[1] + 0.1, r[3] - 0.35); if (!blocked(x, z) && tone(x, z) < max) return [x, z]; } return null; };
  const blade = () => m.vary(mix(GRASS[Math.floor(m.random() * 4)], MEADOW[id][1], 0.35), 0.1);
  for (let k = 0; k < tufts; k++) { const p = spot(0.55); if (p) plant(p[0], y, p[1], m.rand(0.1, 0.25), blade(), null, 0); }
  // Flowers come in families of one colour
  for (let k = 0; k < blossoms; k++) { const p = spot(0.22); if (!p) continue; const c = PETALS[Math.floor(noise(p[0] * 0.4, p[1] * 0.4, 71) * 2.99)], n = 2 + Math.floor(m.random() * 4); for (let i = 0; i < n; i++) { const x = p[0] + m.rand(-0.3, 0.3), z = p[1] + m.rand(-0.3, 0.3); if (!blocked(x, z)) plant(x, y, z, m.rand(0.14, 0.28), blade(), m.vary(c, 0.08), c === '#f2c53d' ? '#c9862a' : '#f2c53d'); } }
}
const GRASS = ['#6e9a35', '#8fb244', '#b9c95a', '#5a8a38'];
/** Every plant of the meadows, mixed, so that the first part of the list is a thinner meadow. @returns {number[][]} [x, y, z, height, grass, petal | -1, core] */
export function plants(layout) {
  const out = [], tone = trodden(layout), m = new MeshBuilder({ seed: 17 });
  [[150, 30], [520, 120], [430, 80], [380, 90], [240, 44], [430, 110]].forEach(([t, b], id) => meadow(m, layout, tone, id, t, b, (x, y, z, h, grass, petal, core) => out.push([x, y, z, h, rgb(grass), petal === null ? -1 : rgb(petal), rgb(core)])));
  for (let k = out.length - 1; k > 0; k--) { const j = Math.floor(m.random() * (k + 1)); [out[k], out[j]] = [out[j], out[k]]; }
  return out;
}
/** Grass along the foot of a wall or fence from a to b */
export function fringe(m, ax, az, bx, bz, y, each = 0.3, off = 0.05) {
  const L = Math.hypot(bx - ax, bz - az);
  for (let d = 0; d < L; d += each * m.rand(0.7, 1.75)) { const t = d / L; if (m.random() < 0.88) tuft(m, lerp(ax, bx, t) + m.rand(-off, off), y, lerp(az, bz, t) + m.rand(-off, off), m.rand(0.1, 0.24), null, 4); }
}
export { shrub };
