// Shapes the village uses again and again: staves, hoops, wheels, folk paintings, carved blocks, leaves. They take the builder first.
// Shape language (fat staves, seams between boards, cut ends lighter than the bark, dark iron bands, warm lantern glass) after the props of
// Katun 3D and Posljednji Junak, MIT, (c) 2026 Stevan Bogosavljevic. All shapes here are written anew. See art/CREDITS.md.
import { MeshBuilder, mix, shade } from '../../kit/mesh.js';

export { mix, shade };
export const arc = MeshBuilder.arc;
export const TAU = Math.PI * 2;

/** Colours of the village */
export const C = {
  oak: '#a5673a', honey: '#cf9450', pale: '#e2b878', cut: '#efc07a', walnut: '#7d4a2c', dark: '#58331f', bark: '#6a4630', grey: '#8d7a66',
  iron: '#3f4650', ironLight: '#6d7884', copper: '#c97a3e', brass: '#e2a93c', steel: '#a9b4ba',
  red: '#b83a2b', rust: '#a4512c', teal: '#2b7f7a', blue: '#33608f', green: '#5a8c37', moss: '#6f8f3c', cream: '#f3e4c0', white: '#f7efdc', ochre: '#dd9e35', plum: '#7a3b5a', rose: '#e0738a',
  straw: '#e3b44d', straw2: '#c98f35', wool: '#f2e8d2', stone: '#a79c8c', stone2: '#8b8d92', leaf: '#4f8a35', leaf2: '#7fae45', glow: '#ffc765',
};

/**
 * Rounded or carved block built from rings.
 * @param {MeshBuilder} m @param {any[]} levels [y, rx, rz, cx, cz, colour] from bottom to top
 * @param {{sides?:number, pow?:number, flat?:boolean, bump?:(a:number, t:number, k:number) => number, turn?:number, top?:any, bottom?:any, open?:boolean, vary?:number}} [o]
 *   pow 2 = oval, 4 and more = box with cut corners. bump adds to the radius. flat = hard edges like carved wood
 */
export function loft(m, levels, color, { sides = 12, pow = 2, flat = false, bump, turn = 0, top, bottom, open = false, vary = 0 } = {}) {
  const n = m.sides(sides), last = levels.length - 1, tint = Array.from({ length: n }, () => (vary ? (m.random() * 2 - 1) * vary : 0));
  const rows = levels.map(([y, rx, rz = rx, cx = 0, cz = 0], j) => Array.from({ length: n }, (_, k) => {
    const a = ((k + turn) / n) * TAU, s = Math.sin(a), c = Math.cos(a), q = pow === 2 ? 1 : (Math.abs(s) ** pow + Math.abs(c) ** pow) ** (-1 / pow), b = bump ? 1 + bump(a, j / last, k) : 1;
    return [cx + s * q * rx * b, y, cz + c * q * rz * b];
  }));
  const shadeOf = (j, k) => { const c = levels[j][5] ?? color; return tint[k] ? shade(c, tint[k]) : c; };
  const normal = (j, k) => {
    const a = rows[j][(k + 1) % n], b = rows[j][(k + n - 1) % n], c = rows[Math.min(last, j + 1)][k], d = rows[Math.max(0, j - 1)][k];
    const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]], r = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    return Math.hypot(...r) > 1e-9 ? r : [rows[j][k][0], 0.01, rows[j][k][2]];
  };
  for (let j = 1; j <= last; j++)
    for (let k = 0; k < n; k++) {
      const q = (k + 1) % n, N = (a, b) => (flat ? undefined : normal(a, b));
      const i = m.vertex(rows[j - 1][k], shadeOf(j - 1, k), N(j - 1, k));
      m.vertex(rows[j - 1][q], shadeOf(j - 1, k), N(j - 1, q));
      m.vertex(rows[j][q], shadeOf(j, k), N(j, q));
      m.vertex(rows[j][k], shadeOf(j, k), N(j, k));
      if (levels[j - 1][1] > 1e-5) m.idx.push(i, i + 1, i + 2);
      if (levels[j][1] > 1e-5) m.idx.push(i, i + 2, i + 3);
    }
  if (!open) {
    if (levels[0][1] > 1e-5) m.disc([...rows[0]].reverse(), bottom ?? levels[0][5] ?? color);
    if (levels[last][1] > 1e-5) m.disc(rows[last], top ?? levels[last][5] ?? color);
  }
  return m;
}
/** Block that gets narrower: legs, carved heads, roofs. w d below, w1 d1 above */
export function taper(m, x, y, z, w, d, h, w1, d1, color, { sx = 0, sz = 0, top = color, bottom = color, under = true } = {}) {
  const c = [[-1, 1], [1, 1], [1, -1], [-1, -1]], lo = c.map(([a, b]) => [x + (a * w) / 2, y, z + (b * d) / 2]), hi = c.map(([a, b]) => [x + sx + (a * w1) / 2, y + h, z + sz + (b * d1) / 2]);
  for (let k = 0; k < 4; k++) m.quad(lo[k], lo[(k + 1) % 4], hi[(k + 1) % 4], hi[k], bottom, bottom, color, color);
  m.quad(hi[0], hi[1], hi[2], hi[3], top);
  return under ? m.quad(lo[3], lo[2], lo[1], lo[0], bottom) : m;
}
/** Flat picture on a front (looks to -z). points [x, y] counter-clockwise with x right and y up */
export const front = (m, points, z, color) => m.disc([...points].reverse().map(([x, y]) => [x, y, z]), color);
const spot = (x, y, r, n = 6, turn = 0) => Array.from({ length: n }, (_, k) => { const a = ((k + turn) / n) * TAU; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
export const dot = (m, x, y, z, r, color, n = 6) => front(m, spot(x, y, r, n), z, color);
/** Heart, as cut out or painted on alpine furniture. s = width */
export function heart(m, x, y, z, s, color) {
  const h = s / 2;
  front(m, [[x, y - h], [x + h, y + h * 0.3], [x + h * 0.8, y + h * 0.75], [x + h * 0.35, y + h * 0.8], [x, y + h * 0.4]], z, color);
  return front(m, [[x, y + h * 0.4], [x - h * 0.35, y + h * 0.8], [x - h * 0.8, y + h * 0.75], [x - h, y + h * 0.3], [x, y - h]], z, color);
}
/** Painted flower with petals */
export function bloom(m, x, y, z, r, petal, core, n = 6) {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU + 0.3, c = Math.cos(a), s = Math.sin(a), w = r * 0.42;
    front(m, [[x + c * r * 0.2, y + s * r * 0.2], [x + c * r * 0.72 + s * w, y + s * r * 0.72 - c * w], [x + c * r, y + s * r], [x + c * r * 0.72 - s * w, y + s * r * 0.72 + c * w]], z, k % 2 ? petal : shade(petal, 0.18));
  }
  return dot(m, x, y, z - 0.002, r * 0.32, core, 5);
}
/** Painted leaf from a to b */
export function painted(m, ax, ay, bx, by, w, z, color) {
  const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * w, ny = (dx / l) * w, mx = ax + dx * 0.45, my = ay + dy * 0.45;
  return front(m, [[ax, ay], [mx - nx, my - ny], [bx, by], [mx + nx, my + ny]], z, color);
}
/** Folk painting: a flower on a stalk with leaves, growing from (x, y). h = height */
export function folk(m, x, y, z, h, petal, core, green) {
  painted(m, x, y, x, y + h * 0.7, h * 0.02, z, green);
  painted(m, x, y + h * 0.05, x - h * 0.3, y + h * 0.36, h * 0.09, z, green);
  painted(m, x, y + h * 0.05, x + h * 0.3, y + h * 0.36, h * 0.09, z, shade(green, 0.18));
  painted(m, x, y + h * 0.3, x - h * 0.24, y + h * 0.62, h * 0.06, z, shade(green, 0.18));
  painted(m, x, y + h * 0.3, x + h * 0.24, y + h * 0.62, h * 0.06, z, green);
  return bloom(m, x, y + h * 0.78, z - 0.002, h * 0.23, petal, core);
}
/** Head of a nail on a front */
export const stud = (m, x, y, z, r, color) => {
  const p = [[x - r, y - r, z], [x + r, y - r, z], [x + r, y + r, z], [x - r, y + r, z]], t = [x, y, z - r * 0.9];
  for (let k = 0; k < 4; k++) m.tri(p[(k + 1) % 4], p[k], t, color, color, shade(color, 0.3));
  return m;
};

/** Round wooden vessel made of staves with dark seams. profile [height, radius][] outside */
export function staves(m, profile, color, { sides = 12, vary = 0.16, seam = '#4a2a1c', x = 0, y = 0, z = 0, phase = 0 } = {}) {
  m.lathe(x, y, z, profile, color, { sides, vary, flat: true, open: true, phase });
  if (m.detail) return m;
  for (let k = 0; k < sides; k++) {
    const a = ((k + phase) / sides) * TAU, s = Math.sin(a), c = Math.cos(a), w = 0.0065;
    for (let j = 1; j < profile.length; j++) {
      const [h0, r0] = profile[j - 1], [h1, r1] = profile[j], P = (h, r, q) => [x + s * r * 1.006 + c * q, y + h, z + c * r * 1.006 - s * q];
      m.quad(P(h0, r0, -w), P(h0, r0, w), P(h1, r1, w), P(h1, r1, -w), seam);
    }
  }
  return m;
}
/** Metal or willow band around something round */
export const hoop = (m, y, r, h, t, color, { sides = 12, x = 0, z = 0, r1 = r, phase = 0 } = {}) =>
  m.lathe(x, y - h / 2, z, [[0, r + t, shade(color, -0.12)], [h, r1 + t, shade(color, 0.16)], [h, r1 - 0.004]], color, { sides, open: true, flat: true, phase });
/** Ring of square section standing in the xy plane: rims of wheels */
export function rim(m, x, y, z, r, r1, depth, color, n = 14, tire = color) {
  n = m.sides(n);
  const P = (k, q, s) => { const a = (k / n) * TAU; return [x + Math.cos(a) * q, y + Math.sin(a) * q, z + (s * depth) / 2]; };
  for (let k = 0; k < n; k++) {
    const c = m.vary(color, 0.1);
    m.quad(P(k, r1, 1), P(k, r, 1), P(k + 1, r, 1), P(k + 1, r1, 1), c);
    m.quad(P(k + 1, r1, -1), P(k + 1, r, -1), P(k, r, -1), P(k, r1, -1), c);
    m.quad(P(k, r, 1), P(k, r, -1), P(k + 1, r, -1), P(k + 1, r, 1), tire);
    m.quad(P(k + 1, r1, 1), P(k + 1, r1, -1), P(k, r1, -1), P(k, r1, 1), shade(c, -0.2));
  }
  return m;
}
/** Cart wheel in the xy plane */
export function wheel(m, x, y, z, r, { color = C.oak, tire = C.iron, spokes = 8, depth = 0.06, n = 14, hub = C.brass, thick = 0.16 } = {}) {
  rim(m, x, y, z, r, r * (1 - thick), depth, color, n, tire);
  for (let k = 0; k < spokes; k++) {
    const a = ((k + 0.5) / spokes) * TAU, c = Math.cos(a), s = Math.sin(a);
    m.rod([x + c * r * 0.12, y + s * r * 0.12, z], [x + c * r * 0.87, y + s * r * 0.87, z], depth * 0.3, shade(color, 0.12), { sides: 4, ends: false });
  }
  m.rod([x, y, z - depth * 0.95], [x, y, z + depth * 0.95], r * 0.17, shade(color, -0.15), { sides: 8, end: C.cut });
  m.fine(() => m.rod([x, y, z - depth * 1.2], [x, y, z + depth * 1.2], r * 0.075, hub, { sides: 6 }));
  return m;
}
/** Horn or root: bars that get thinner */
export function horn(m, points, r0, r1, color, tip = color, sides = 5) {
  for (let k = 1; k < points.length; k++) {
    const a = (k - 1) / (points.length - 1), b = k / (points.length - 1);
    m.rod(points[k - 1], points[k], r0 + (r1 - r0) * a, mix(color, tip, b), { r1: r0 + (r1 - r0) * b, sides, ends: k === 1 || k === points.length - 1 });
  }
  return m;
}
/** One leaf, seen from both sides. from base to tip, w = half width, up = how far the middle bends up */
export function leaf(m, a, b, w, color, up = 0.02, tip = shade(color, 0.22)) {
  const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * w, nz = (dx / l) * w, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + up, (a[2] + b[2]) / 2];
  const p = [c[0] + nx, c[1] - up * 0.6, c[2] + nz], q = [c[0] - nx, c[1] - up * 0.6, c[2] - nz];
  m.tri(a, p, c, shade(color, -0.12), color, color).tri(p, b, c, color, tip, color).tri(b, q, c, tip, color, color).tri(q, a, c, color, shade(color, -0.12), color);
  return m.tri(p, a, c, shade(color, -0.2)).tri(b, p, c, shade(color, -0.2)).tri(q, b, c, shade(color, -0.2)).tri(a, q, c, shade(color, -0.2));
}
/** Straw or grass sticking out: a thin double-sided blade */
export function wisp(m, a, b, w, color) {
  const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * w, nz = (dx / l) * w, p = [a[0] + nx, a[1], a[2] + nz], q = [a[0] - nx, a[1], a[2] - nz];
  return m.tri(p, q, b, shade(color, -0.1), shade(color, -0.1), shade(color, 0.2)).tri(q, p, b, shade(color, -0.2));
}
export function apple(m, x, y, z, r, color, stalk = true) {
  m.ball(x, y, z, r, r * 0.92, r, color, { sides: 6, rings: 4, top: shade(color, 0.22), bottom: shade(color, -0.2) });
  return stalk ? m.fine(() => m.rod([x, y + r * 0.8, z], [x + r * 0.2, y + r * 1.35, z], r * 0.1, C.dark, { sides: 3, ends: false })) : m;
}
/** Small lantern: iron cage, warm glass, hat, ring. Origin = middle of the base, h = height without the ring */
export function lanternHead(m, h, r, iron, glass = C.glow, { ring = true, sides = 8 } = {}) {
  m.use('metal').lathe(0, 0, 0, [[0, r * 0.78], [h * 0.05, r], [h * 0.12, r], [h * 0.17, r * 0.72]], iron, { sides, flat: true });
  m.use('glow').lathe(0, h * 0.17, 0, [[0, r * 0.62, '#ff9a3c'], [h * 0.2, r * 0.74, glass], [h * 0.42, r * 0.66, '#ffe39a']], glass, { sides, flat: true, open: true });
  m.use('metal');
  const n = m.detail ? 0 : 4;
  for (let k = 0; k < n; k++) { const a = ((k + 0.5) / 4) * TAU, s = Math.sin(a), c = Math.cos(a); m.rod([s * r * 0.86, h * 0.1, c * r * 0.86], [s * r * 0.78, h * 0.62, c * r * 0.78], r * 0.075, shade(iron, 0.1), { sides: 4, ends: false }); }
  m.lathe(0, h * 0.58, 0, [[0, r * 0.8], [h * 0.03, r * 1.02], [h * 0.09, r * 0.98], [h * 0.25, r * 0.42], [h * 0.3, r * 0.44], [h * 0.36, r * 0.4], [h * 0.42, r * 0.12]], shade(iron, 0.06), { sides, flat: true });
  if (ring) m.fine(() => m.line(arc(0, h * 0.97, 0, r * 0.4, -10, 190, 6), r * 0.055, iron, { sides: 4 }));
  return m;
}
/** Fluffy ball made of puffs around an oval. fn(k) may change the colour */
export function fleece(m, x, y, z, rx, ry, rz, puffs, size, color) {
  m.use('fur').ball(x, y, z, rx * 0.9, ry * 0.9, rz * 0.9, shade(color, -0.1), { sides: 8, rings: 5 });
  const n = m.detail ? Math.ceil(puffs * 0.45) : puffs, s = m.detail ? size * 1.3 : size;
  for (let k = 0; k < n; k++) {
    const t = Math.acos(1 - (2 * (k + 0.5)) / n), a = k * 2.399963, c = m.vary(color, 0.07), q = s * m.rand(0.88, 1.12);
    m.ball(x + Math.sin(t) * Math.cos(a) * rx * 0.72, y + Math.cos(t) * ry * 0.72, z + Math.sin(t) * Math.sin(a) * rz * 0.72, q, q * 0.92, q, c, { sides: 6, rings: 4, top: shade(c, 0.12), bottom: shade(c, -0.2) });
  }
  return m;
}
/** Wicker body: rods go over and under */
export function wicker(m, y, h, r0, r1, color, { rows = 6, sides = 14, belly = 0.02, squash = 1 } = {}) {
  const n = m.sides(sides), rr = m.detail ? 2 : rows, R = (t) => r0 + (r1 - r0) * t + Math.sin(t * Math.PI) * belly, P = (t, k, off) => { const a = (k / n) * TAU, r = R(t) + off; return [Math.sin(a) * r, y + t * h, Math.cos(a) * r * squash]; };
  m.use('straw');
  for (let j = 0; j < rr; j++)
    for (let k = 0; k < n; k++) {
      const over = (j + k) % 2, off = m.detail ? 0 : over ? 0.007 : -0.006, c = shade(color, (over ? 0.1 : -0.2) + (m.random() - 0.5) * 0.12);
      m.quad(P(j / rr, k, off), P(j / rr, k + 1, off), P((j + 1) / rr, k + 1, off), P((j + 1) / rr, k, off), shade(c, -0.14), shade(c, -0.14), c, c);
    }
  return m;
}
