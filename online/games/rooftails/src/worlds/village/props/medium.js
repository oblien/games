// Props of class Medium: chairs, crates, barrels. Origin = middle of the base, front = -z, v = colour 0 to 2.
import { C, TAU, apple, arc, bloom, dot, fleece, folk, front, heart, hoop, horn, lanternHead, leaf, loft, mix, painted, shade, staves, stud, taper, wheel, wisp } from '../shapes.js';

/** Carved alpine chair: heart in the back, legs stuck through the seat. The back leans, one leg is new wood */
export function chair(m, v) {
  const c = [{ s: C.honey, b: '#c98a48', l: C.oak, h: '#4a2a1a', p: C.red }, { s: '#a93a2c', b: '#b8432f', l: '#6e4128', h: '#f3dba0', p: '#f3dba0' }, { s: '#3a827c', b: '#2f756f', l: '#8a5a36', h: '#f3dba0', p: '#e8c36a' }][v];
  m.use('plank').box(0, 0.385, -0.012, 0.42, 0.055, 0.4, c.s, { top: shade(c.s, 0.1), bevel: 0.02 });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.use('post').rod([x * 0.185, 0, z * 0.18 + 0.002], [x * 0.14, 0.39, z * 0.13 - 0.01], 0.019, x > 0 && z < 0 ? C.pale : c.l, { r1: 0.028, sides: 7, end: C.cut });
  // back: a board with waist and horns, leaning
  m.at(0, 0.43, 0.165, { pitch: 8 }, () => {
    const half = [[0.075, 0], [0.095, 0.05], [0.082, 0.1], [0.145, 0.17], [0.19, 0.27], [0.15, 0.315], [0.075, 0.33], [0, 0.352]], n = half.length, t = 0.022;
    m.use('post');
    for (let k = 1; k < n; k++) {
      const [x0, y0] = half[k - 1], [x1, y1] = half[k];
      for (const s of [-1, 1]) {
        const A = [s * x0, y0], B = [s * x1, y1], f = [[0, y0, -t], [A[0], y0, -t], [B[0], y1, -t], [0, y1, -t]], g = f.map(([x, y]) => [x, y, t]), lit = shade(c.b, k * 0.02 - 0.04);
        if (s > 0) { m.quad(f[1], f[0], f[3], f[2], lit); m.quad(g[0], g[1], g[2], g[3], lit); m.quad(g[1], f[1], f[2], g[2], shade(c.b, 0.14)); }
        else { m.quad(f[0], f[1], f[2], f[3], lit); m.quad(g[1], g[0], g[3], g[2], lit); m.quad(f[1], g[1], g[2], f[2], shade(c.b, 0.14)); }
      }
    }
    m.use('plain');
    heart(m, 0, 0.215, -t - 0.002, 0.092, c.h);
    m.at(0, 0, 0, 180, () => heart(m, 0, 0.215, -t - 0.002, 0.092, c.h));
    m.fine(() => { m.use('paint'); for (const s of [-1, 1]) { painted(m, s * 0.07, 0.17, s * 0.13, 0.25, 0.014, -t - 0.002, c.p); painted(m, s * 0.03, 0.06, s * 0.062, 0.12, 0.01, -t - 0.002, c.p); } dot(m, 0, 0.296, -t - 0.002, 0.014, c.p, 5); });
  });
  m.fine(() => {
    m.use('plain'); for (const [x, z] of [[-1, -1], [1, -1]]) m.rod([x * 0.142, 0.438, z * 0.13 - 0.01], [x * 0.142, 0.4425, z * 0.13 - 0.01], 0.022, C.cut, { sides: 6 });
    m.use('plank').box(0, 0.33, -0.19, 0.27, 0.05, 0.02, shade(c.s, -0.12), { bevel: 0 });
  });
}

/** Apple crate. One slat hangs loose */
export function crate(m, v) {
  const c = [{ w: C.honey, a: '#cf3b2c', b: '#e2662f' }, { w: '#8d7a66', a: '#7fb23c', b: '#b9cf4e' }, { w: '#3f8a86', a: '#e9b93c', b: '#d98a2c' }][v], [W, H, D] = [0.72, 0.5, 0.56];
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.use('post').box(x * (W / 2 - 0.045), 0, z * (D / 2 - 0.045), 0.06, H, 0.06, shade(c.w, -0.18), { top: shade(c.w, 0.25), bevel: 0.01 });
  for (let k = 0; k < 3; k++) {
    const y = 0.03 + k * 0.158, h = 0.125;
    for (const z of [-1, 1]) m.use('plank').box(0, y, z * (D / 2 - 0.009), W - 0.004, h, 0.018, m.vary(c.w, 0.13), z < 0 && k === 1 ? { roll: 2.6 } : { bevel: 0 });
    for (const x of [-1, 1]) m.use('beam').box(x * (W / 2 - 0.009), y, 0, 0.018, h, D - 0.04, m.vary(c.w, 0.13), { bevel: 0 });
  }
  m.use('plain').box(0, 0.02, 0, W - 0.06, 0.36, D - 0.06, '#3a2418', { bevel: 0 });
  const rows = m.detail ? [[-0.2, -0.1], [0, 0.08], [0.2, -0.08], [-0.16, 0.14], [0.18, 0.13], [0.0, -0.13]] : [[-0.25, -0.17], [-0.1, -0.18], [0.06, -0.16], [0.22, -0.17], [-0.22, -0.01], [-0.05, 0], [0.12, 0.01], [0.26, 0], [-0.24, 0.15], [-0.09, 0.16], [0.07, 0.17], [0.23, 0.15]];
  m.use('clay');
  rows.forEach(([x, z], k) => apple(m, x, 0.4 + (k % 3) * 0.012, z, m.detail ? 0.092 : 0.076, k % 4 === 1 ? c.b : c.a, k % 3 === 0));
  m.fine(() => { m.use('metal'); for (const x of [-1, 1]) for (const y of [0.09, 0.41]) stud(m, x * 0.315, y, -D / 2 - 0.001, 0.009, C.iron); leaf(m.use('leaf'), [-0.05, 0.47, -0.02], [-0.02, 0.485, -0.1], 0.02, C.leaf2, 0.01); });
}

/** Oak barrel with a tap. One stave is newer than the others */
export function barrel(m, v) {
  const c = [{ w: '#a9683a', i: C.iron, t: '#c9924e' }, { w: '#5f3a26', i: C.copper, t: '#8a5a36' }, { w: '#a33a2b', i: '#3f4650', t: '#d2a05c' }][v], P = [[0, 0.247], [0.15, 0.284], [0.365, 0.3], [0.58, 0.284], [0.73, 0.247]];
  staves(m, m.detail ? [P[0], P[2], P[4]] : P, c.w, { sides: 12, vary: 0.18 });
  m.use('metal');
  for (const [y, r, r1] of [[0.055, 0.258, 0.266], [0.185, 0.287, 0.291], [0.545, 0.291, 0.287], [0.675, 0.266, 0.258]]) hoop(m, y, r, 0.05, 0.007, c.i, { sides: 12, r1 });
  m.use('plank').lathe(0, 0.73, 0, [[0, 0.247], [0.002, 0.226, shade(c.w, 0.2)], [-0.028, 0.222, shade(c.w, -0.3)]], c.w, { sides: 12, open: true });
  m.disc(Array.from({ length: m.sides(12) }, (_, k) => { const a = (k / m.sides(12)) * TAU; return [Math.sin(a) * 0.224, 0.704, Math.cos(a) * 0.224]; }), shade(c.t, -0.2));
  m.fine(() => {
    for (let k = -2; k <= 2; k++) { const z = k * 0.085, w = 2 * Math.sqrt(0.222 ** 2 - z * z) - 0.014; m.use('plank').box(0, 0.7, z, w, 0.022, 0.077, m.vary(c.t, 0.14), { bevel: 0.006 }); }
    m.use('post').rod([0.01, 0.2, -0.28], [0.01, 0.2, -0.292], 0.032, C.cut, { sides: 8 });
    m.use('metal').rod([0.01, 0.2, -0.28], [0.01, 0.192, -0.3], 0.013, C.brass, { sides: 6 });
    const a = Math.PI + 0.26 + TAU / 12; m.use('post').quad(...[[0.215, -1], [0.215, 1], [0.365, 1], [0.365, -1]].map(([y, s]) => { const b = a + s * 0.225, r = y > 0.3 ? 0.294 : 0.2825; return [Math.sin(b) * r, y, Math.cos(b) * r]; }), C.pale).quad(...[[0.365, -1], [0.365, 1], [0.52, 1], [0.52, -1]].map(([y, s]) => { const b = a + s * 0.225, r = y < 0.4 ? 0.294 : 0.2825; return [Math.sin(b) * r, y, Math.cos(b) * r]; }), C.pale);
  });
}

/** Signpost at a fork: two arrows, a bell and a fish. The lower arrow has slipped */
export function sign(m, v) {
  const c = [{ p: C.oak, a: C.honey, b: C.pale, i: '#5a3420' }, { p: '#5f4632', a: '#b23c2c', b: '#f1dcae', i: '#3a2418' }, { p: '#7a6a58', a: '#2f7a76', b: '#e0b050', i: '#27322f' }][v];
  m.use('beam').box(-0.0, 0, 0, 0.085, 0.07, 0.42, shade(c.p, -0.12)).use('plank').box(0, 0, 0, 0.42, 0.06, 0.085, shade(c.p, -0.05));
  m.use('post').box(0, 0.04, 0, 0.088, 0.775, 0.088, c.p, { yaw: 6, bevel: 0.016 });
  taper(m.use('tile'), 0, 0.81, 0, 0.15, 0.15, 0.046, 0.02, 0.02, shade(c.a, -0.1), { bottom: shade(c.a, -0.4) });
  const arrow = (y, s, yaw, roll, col, icon) => m.at(0, y, -0.052, { yaw, roll }, () => {
    const pts = [[-0.18, -0.08], [0.14, -0.08], [0.14, -0.108], [0.248, 0], [0.14, 0.108], [0.14, 0.08], [-0.18, 0.08]].map(([x, q]) => [x * s, q]), n = pts.length, t = 0.02, order = s > 0 ? pts : [...pts].reverse();
    m.use('plank');
    // two convex halves: shaft and head
    const shaft = [[-0.18, -0.08], [0.14, -0.08], [0.14, 0.08], [-0.18, 0.08]].map(([x, q]) => [x * s, q]), head = [[0.14, -0.108], [0.248, 0], [0.14, 0.108]].map(([x, q]) => [x * s, q]);
    for (const h of [shaft, head]) { const o = s > 0 ? h : [...h].reverse(); front(m, o, -t, col); m.disc(o.map(([x, q]) => [x, q, t]), shade(col, -0.1)); }
    for (let k = 0; k < n; k++) { const [ax, ay] = order[k], [bx, by] = order[(k + 1) % n]; m.quad([ax, ay, t], [ax, ay, -t], [bx, by, -t], [bx, by, t], shade(col, ay + by > 0 ? 0.25 : -0.3)); }
    m.fine(() => { m.use('metal'); stud(m, -0.0, 0.045, -t, 0.009, C.iron); stud(m, 0, -0.045, -t, 0.009, C.iron); m.use('paint'); icon(-t - 0.002, s); });
  });
  arrow(0.665, 1, 5, 2, c.a, (z) => { front(m, [[0.045, -0.032], [0.125, -0.032], [0.105, 0.0], [0.1, 0.03], [0.07, 0.03], [0.065, 0.0]], z, v === 0 ? c.i : c.b); dot(m, 0.085, -0.04, z, 0.011, v === 0 ? c.i : c.b, 5); for (const q of [-0.09, -0.06, -0.03]) front(m, [[q, -0.03], [q + 0.014, -0.03], [q + 0.014, 0.03], [q, 0.03]], z, v === 0 ? c.i : c.b); });
  arrow(0.43, -1, -7, 9, c.b, (z) => { front(m, [[-0.115, 0], [-0.085, -0.024], [-0.05, -0.012], [-0.05, 0.012], [-0.085, 0.024]], z, c.i); front(m, [[-0.05, 0], [-0.022, -0.026], [-0.022, 0.026]], z, c.i); dot(m, 0.03, 0.02, z, 0.013, c.i, 5); dot(m, 0.065, 0.004, z, 0.013, c.i, 5); dot(m, 0.03, -0.022, z, 0.013, c.i, 5); });
  m.fine(() => { m.use('leaf'); for (const [x, z, a] of [[0.07, 0.07, 1], [-0.08, 0.06, 3], [0.06, -0.09, 5]]) for (let k = 0; k < 3; k++) wisp(m, [x, 0, z], [x + Math.sin(a + k) * 0.05, 0.1 + k * 0.03, z + Math.cos(a + k) * 0.05], 0.009, C.leaf2); });
}

/** Post lantern: a stout post on a stone foot */
export function lamp(m, v) {
  const c = [{ p: C.oak, i: C.iron, g: '#ffc765' }, { p: '#4c3324', i: '#a83a2a', g: '#ffb84f' }, { p: '#d8c7a2', i: '#2f7468', g: '#ffe09a' }][v];
  m.use('stone').lathe(0, 0, 0, [[0, 0.168, shade(C.stone, -0.2)], [0.07, 0.176, C.stone], [0.09, 0.15, shade(C.stone, 0.2)], [0.15, 0.12, C.stone], [0.17, 0.09, shade(C.stone, 0.2)]], C.stone, { sides: 8, flat: true, vary: 0.12 });
  m.use('post').at(0, 0.15, 0, 45, () => loft(m, [[0, 0.062], [0.05, 0.058], [0.1, 0.044], [0.52, 0.04], [0.57, 0.052], [0.62, 0.052], [0.66, 0.042], [0.7, 0.042]], c.p, { sides: 8, pow: 5, turn: 0.5, flat: true }));
  m.use('metal'); hoop(m, 0.3, 0.052, 0.03, 0.006, c.i, { sides: 8 });
  m.use('plank').box(0, 0.838, 0, 0.21, 0.028, 0.21, shade(c.p, 0.1), { bevel: 0.008 });
  m.at(0, 0.864, 0, 0, () => lanternHead(m, 0.37, 0.142, c.i, c.g, { ring: false, sides: 8 }));
  m.fine(() => {
    m.use('metal').ball(0, 1.234, 0, 0.018, 0.02, 0.018, C.brass, { sides: 6, rings: 4 });
    for (const s of [-1, 1]) m.use('post').rod([s * 0.036, 0.72, 0], [s * 0.088, 0.842, 0], 0.013, shade(c.p, -0.15), { sides: 5, ends: false }).rod([0, 0.72, s * 0.036], [0, 0.842, s * 0.088], 0.013, shade(c.p, -0.15), { sides: 5, ends: false });
    m.use('leaf'); for (let k = 0; k < 5; k++) { const a = k * 1.3 + 2.4, s = Math.sin(a), q = Math.cos(a); wisp(m, [s * 0.12, 0.1, q * 0.12], [s * 0.165, 0.2 + (k % 2) * 0.05, q * 0.165], 0.012, k % 2 ? C.leaf : C.leaf2); }
  });
}

/** Milk can with a dent and milk running from the lid */
export function trash(m, v) {
  const c = [{ s: '#aeb9be', b: '#6d7884' }, { s: '#f2e8d0', b: '#35618f' }, { s: '#c8783e', b: '#8a4a26' }][v], dent = (a, t) => (Math.abs(a - 2.6) < 0.5 && t > 0.2 && t < 0.42 ? -0.09 : 0);
  m.use('metal');
  loft(m, [[0, 0.176, 0.176, 0, 0, shade(c.s, -0.25)], [0.02, 0.196, 0.196, 0, 0, shade(c.s, -0.12)], [0.2, 0.2], [0.4, 0.198], [0.455, 0.178, 0.178, 0, 0, shade(c.s, 0.12)], [0.52, 0.108, 0.108, 0, 0, shade(c.s, 0.18)], [0.565, 0.1], [0.6, 0.12, 0.12, 0, 0, shade(c.s, 0.1)]], c.s, { sides: 14, bump: dent });
  for (const [y, r, h] of [[0.035, 0.199, 0.04], [0.39, 0.2, 0.03]]) hoop(m, y, r, h, 0.005, c.b, { sides: 14 });
  m.lathe(0, 0.6, 0, [[0, 0.132, shade(c.b, -0.1)], [0.022, 0.136, c.b], [0.032, 0.124, shade(c.b, 0.25)], [0.05, 0.07, c.b], [0.058, 0.03], [0.086, 0.03, shade(c.b, 0.2)], [0.094, 0.02]], c.b, { sides: 12, flat: true });
  for (const s of [-1, 1]) m.line(arc(s * 0.17, 0.44, 0, 0.056, s > 0 ? -70 : 250, s > 0 ? 80 : 100, m.detail ? 3 : 5), 0.0125, c.b, { sides: 5 });
  m.fine(() => {
    m.use('paint'); if (v === 1) bloom(m, 0, 0.23, -0.203, 0.066, C.red, C.ochre, 6); else { m.use('metal').box(0, 0.2, -0.202, 0.11, 0.07, 0.008, C.brass, { bevel: 0 }); }
    m.use('clay').ball(-0.07, 0.6, -0.11, 0.017, 0.05, 0.014, '#fffaf0', { sides: 5, rings: 4 }).ball(-0.04, 0.612, -0.124, 0.013, 0.03, 0.01, '#fffaf0', { sides: 5, rings: 3 });
  });
}

/** Spinning wheel with wool on the distaff */
export function tv(m, v) {
  const c = [{ w: C.honey, r: C.oak, y: '#f5ead2' }, { w: '#6a3f28', r: '#8a5230', y: '#c23d30' }, { w: '#35807a', r: '#e0ad55', y: '#e9b24a' }][v];
  m.use('plank').box(-0.02, 0.2, 0, 0.6, 0.05, 0.16, c.w, { roll: 9, top: shade(c.w, 0.12), bevel: 0.014 });
  for (const [x, z, y] of [[-0.24, -0.175, 0.17], [-0.24, 0.175, 0.17], [0.27, 0, 0.23]]) m.use('post').rod([x * 1.08, 0, z * 1.32], [x * 0.92, y + 0.02, z * 0.4], 0.018, c.r, { r1: 0.025, sides: 6 });
  wheel(m, 0.125, 0.36, 0, 0.238, { color: c.r, tire: shade(c.r, -0.2), spokes: m.detail ? 5 : 8, depth: 0.042, n: 14, hub: C.brass, thick: 0.14 });
  for (const z of [-0.055, 0.055]) m.use('post').rod([0.125, 0.22, z], [0.125, 0.375, z], 0.0145, c.w, { sides: 5 });
  m.use('post').rod([-0.2, 0.17, 0.04], [-0.215, 0.5, 0.04], 0.0165, c.w, { sides: 6 }).rod([-0.25, 0.4, -0.06], [-0.25, 0.4, 0.13], 0.012, c.r, { sides: 5 });
  m.use('fur').ball(-0.215, 0.522, 0.04, 0.068, 0.09, 0.068, c.y, { sides: 7, rings: 5, jitter: 0.13, top: shade(c.y, 0.16) });
  m.rod([-0.25, 0.4, -0.035], [-0.25, 0.4, 0.03], 0.033, shade(c.y, -0.06), { sides: 7 });
  m.fine(() => {
    m.use('cloth').line([[-0.25, 0.43, -0.004], [0.1, 0.6, 0]], 0.0035, shade(c.y, 0.2), { sides: 3 }).line([[-0.25, 0.37, -0.004], [0.06, 0.135, 0]], 0.0035, shade(c.y, 0.2), { sides: 3 }).line([[-0.21, 0.47, 0.0], [-0.24, 0.43, -0.006]], 0.004, c.y, { sides: 3 });
    m.use('plank').box(-0.05, 0.03, -0.09, 0.19, 0.018, 0.1, shade(c.w, -0.1), { roll: -7, bevel: 0 }).use('post').rod([0.04, 0.045, -0.06], [0.125, 0.33, -0.05], 0.006, C.dark, { sides: 4 });
    dot(m.use('paint'), 0.125, 0.36, -0.052, 0.022, C.red, 6);
  });
}

/** Painted dowry chest: flowers on two panels, iron straps, a lock that hangs open */
export function chest(m, v) {
  const c = [{ b: '#2c6f86', p: '#e9d6a4', f: C.red, l: '#5a9040', w: C.oak }, { b: '#a5342a', p: '#f0dcae', f: '#35618f', l: '#4f8a4a', w: '#6a3f28' }, { b: '#567f3d', p: '#f2e3b8', f: '#d4683a', l: '#2f6f5a', w: '#8a5a36' }][v], [W, D] = [0.84, 0.43];
  m.use('plank').box(0, 0, 0, W, 0.075, D, shade(c.w, -0.1), { bevel: 0.014 });
  m.use('paint').box(0, 0.07, 0, W - 0.05, 0.4, D - 0.045, c.b, { bevel: 0.014, bottom: shade(c.b, -0.25) });
  m.use('plank').box(0, 0.468, 0, W, 0.03, D, shade(c.w, 0.1), { bevel: 0 });
  loft(m.use('paint'), [[0.496, W / 2, D / 2], [0.55, W / 2, D / 2, 0, 0, shade(c.b, 0.06)], [0.595, W / 2 - 0.03, D / 2 - 0.045, 0, 0, shade(c.b, 0.16)], [0.618, W / 2 - 0.09, D / 2 - 0.1, 0, 0, shade(c.b, 0.2)]], c.b, { sides: 12, pow: 12, turn: 0.5, top: shade(c.b, 0.2) });
  const z = -(D - 0.045) / 2;
  for (const s of [-1, 1]) {
    m.use('paint').box(s * 0.2, 0.115, z - 0.002, 0.29, 0.31, 0.012, shade(c.b, -0.3), { bevel: 0 }).box(s * 0.2, 0.127, z - 0.006, 0.264, 0.286, 0.012, c.p, { bevel: 0 });
    if (m.detail) bloom(m, s * 0.2, 0.29, z - 0.014, 0.07, c.f, C.ochre, 5);
    else { folk(m, s * 0.2, 0.14, z - 0.0135, 0.245, c.f, C.ochre, c.l); for (const q of [-1, 1]) bloom(m, s * 0.2 + q * 0.086, 0.345, z - 0.0135, 0.026, mix(c.f, c.p, 0.35), c.f, 5); }
  }
  m.use('metal');
  for (const s of [-1, 1]) m.box(s * 0.385, 0.0, 0, 0.035, 0.5, D - 0.03, C.iron, { bevel: 0 });
  m.fine(() => {
    m.box(0, 0.4, z - 0.012, 0.075, 0.13, 0.016, C.brass, { bevel: 0.004 }).box(0.006, 0.34, z - 0.02, 0.045, 0.05, 0.02, C.iron, { roll: 14, bevel: 0 });
    for (const s of [-1, 1]) m.line(arc(s * 0.415, 0.3, 0, 0.05, 180, 360, 4, 'zy'), 0.009, C.iron, { sides: 4 });
  });
}

/** Barrel with brooms, a rake and a stick */
export function stand(m, v) {
  const c = [{ w: C.oak, i: C.iron, b: C.straw, s: C.pale }, { w: '#37677f', i: C.brass, b: '#b9763a', s: '#8a5a36' }, { w: '#7a8a4a', i: C.copper, b: '#e8d49a', s: '#c98a48' }][v];
  staves(m, m.detail ? [[0, 0.146], [0.44, 0.158]] : [[0, 0.142], [0.2, 0.17], [0.44, 0.158]], c.w, { sides: 11 });
  m.use('metal'); hoop(m, 0.06, 0.151, 0.032, 0.006, c.i, { sides: 11, r1: 0.154 }); hoop(m, 0.36, 0.163, 0.032, 0.006, c.i, { sides: 11, r1: 0.161 });
  m.use('post').lathe(0, 0.44, 0, [[0, 0.158], [0.004, 0.136, shade(c.w, 0.25)], [-0.05, 0.132, C.dark], [-0.05, 0, '#2a1a12']], c.w, { sides: 11, open: true });
  const broom = (x, z, tx, tz, len, col) => {
    const a = [x * 0.4, 0.2, z * 0.4], b = [tx, len, tz];
    m.use('post').rod(a, b, 0.0115, c.s, { sides: 5 });
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), k = Math.max(m.detail ? 5 : 7);
    m.at(b[0] - (d[0] / l) * 0.17, b[1] - (d[1] / l) * 0.17, b[2] - (d[2] / l) * 0.17, { roll: (-Math.atan2(d[0], d[1]) * 180) / Math.PI, pitch: (Math.atan2(d[2], d[1]) * 180) / Math.PI }, () => {
      m.use('straw').lathe(0, 0, 0, [[0, 0.022, shade(col, -0.25)], [0.05, 0.032], [0.12, 0.05], [0.178, 0.062, shade(col, 0.2)], [0.165, 0.03, shade(col, -0.2)]], col, { sides: k, vary: 0.2, flat: true });
      m.fine(() => m.use('cloth').lathe(0, 0.03, 0, [[0, 0.031], [0.02, 0.036]], C.red, { sides: k, open: true }));
    });
  };
  broom(-0.1, 0.02, -0.108, 0.05, 0.87, c.b);
  broom(0.09, 0.05, 0.1, 0.07, 0.79, shade(c.b, -0.18));
  m.use('post').rod([0.02, 0.2, -0.06], [0.05, 0.84, -0.12], 0.011, C.honey, { sides: 5 });
  m.fine(() => { m.use('post').box(0.05, 0.832, -0.122, 0.15, 0.026, 0.026, C.oak, { yaw: 12, bevel: 0 }); for (let k = 0; k < 5; k++) m.rod([0.05 + (k - 2) * 0.031, 0.836, -0.122 - (k - 2) * 0.0065], [0.05 + (k - 2) * 0.031, 0.79, -0.135 - (k - 2) * 0.0065], 0.005, C.pale, { sides: 3 }); m.use('metal').line(arc(-0.02, 0.6, -0.06, 0.04, 0, 200, 5), 0.009, c.i, { sides: 4 }).rod([0.02, 0.3, -0.05], [0.02, 0.6, -0.06], 0.009, c.i, { sides: 4 }); });
}

/** Wheelbarrow, loaded: pumpkins, hay or logs. The wheel is in front, two handles behind. One handle is mended with rope */
export function trolley(m, v) {
  const c = [{ w: C.honey, f: C.oak }, { w: '#a33a2c', f: '#6a3f28' }, { w: '#3f7f86', f: '#b98a52' }][v];
  m.at(0, 0.2, -0.29, 90, () => wheel(m, 0, 0, 0, 0.2, { color: c.f, spokes: m.detail ? 4 : 6, depth: 0.055, n: 12, thick: 0.2 }));
  for (const s of [-1, 1]) {
    m.use('beam').rod([s * 0.07, 0.2, -0.33], [s * 0.155, 0.33, -0.02], 0.022, c.f, { sides: 6 }).rod([s * 0.155, 0.33, -0.02], [s * 0.262, 0.46, 0.49], 0.023, c.f, { r1: 0.018, sides: 6, end: C.cut });
    m.use('post').rod([s * 0.2, 0.36, 0.17], [s * 0.225, 0, 0.23], 0.021, c.f, { sides: 6 });
  }
  m.use('metal').rod([-0.1, 0.2, -0.29], [0.1, 0.2, -0.29], 0.016, C.iron, { sides: 6 });
  loft(m.use('plank'), [[0.28, 0.165, 0.17, 0, 0.055, shade(c.w, -0.25)], [0.4, 0.232, 0.232, 0, 0.03, shade(c.w, -0.05)], [0.402, 0.235, 0.235, 0, 0.03, shade(c.w, 0.05)], [0.515, 0.292, 0.29, 0, 0.005, shade(c.w, 0.08)], [0.52, 0.264, 0.262, 0, 0.005, shade(c.w, 0.25)], [0.44, 0.23, 0.23, 0, 0.02, shade(c.w, -0.4)]], c.w, { sides: 12, pow: 9, turn: 0.5, flat: true, top: shade(C.dark, -0.1) });
  if (v === 0) {
    const list = m.detail ? [[0, 0.5, 0, 0.16]] : [[-0.125, 0.5, -0.09, 0.118], [0.12, 0.49, -0.06, 0.106], [-0.02, 0.51, 0.13, 0.126]];
    for (const [x, y, z, r] of list) {
      m.use('clay').lathe(x, y - r * 0.8, z, [[0, r * 0.4, '#b8531c'], [r * 0.3, r * 0.92], [r * 0.8, r], [r * 1.25, r * 0.82], [r * 1.5, r * 0.34, '#f0a04a'], [r * 1.42, 0, '#c96a26']], '#e07b2c', { sides: 10, vary: 0.1, open: true });
      m.fine(() => m.use('leaf').rod([x, y + r * 0.6, z], [x + r * 0.16, y + r * 1.04, z - r * 0.1], r * 0.14, '#6f8f3c', { sides: 5 }));
    }
  } else if (v === 1) {
    m.use('straw').ball(0, 0.49, 0.01, 0.25, 0.155, 0.245, C.straw, { sides: 9, rings: 6, jitter: 0.12, top: shade(C.straw, 0.2), bottom: C.straw2 });
    m.fine(() => { for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 0.13 + (k % 4) * 0.032, x = Math.cos(a) * r, z = Math.sin(a) * r, y = 0.6 - r * 0.36; wisp(m, [x, y, z], [x * 1.4, y + 0.06, z * 1.4], 0.008, k % 2 ? C.straw : '#f4d584'); } });
  } else {
    const at = m.detail ? [[0, 0.5, 0.13]] : [[-0.13, 0.475, 0.072], [0.015, 0.48, 0.07], [0.15, 0.475, 0.066], [-0.055, 0.592, 0.066], [0.085, 0.59, 0.062]];
    for (const [x, y, r] of at) m.use('beam').rod([x, y, -0.235 + (y > 0.55 ? 0.03 : 0)], [x + 0.01, y, 0.26], r, m.vary(C.bark, 0.14), { sides: 7, end: C.cut });
  }
  m.fine(() => {
    m.use('straw').rod([0.236, 0.428, 0.365], [0.248, 0.443, 0.425], 0.027, '#dcc08a', { sides: 6 });
    m.use('metal'); for (const s of [-1, 1]) m.box(s * 0.12, 0.3, -0.152, 0.03, 0.17, 0.012, C.iron, { pitch: -17, bevel: 0 });
  });
}

/** Sheep. Front to -z. It listens with one ear */
export function wanderer(m, v) {
  const c = [{ f: '#f6ecd6', h: '#3a3234', l: '#3a3234' }, { f: '#8d6448', h: '#e9d5b2', l: '#5a4030' }, { f: '#5b5a60', h: '#2a2828', l: '#2a2828' }][v];
  fleece(m, 0, 0.4, 0.06, 0.29, 0.235, 0.3, 11, 0.136, c.f);
  for (const [x, z] of [[-1, -0.12], [1, -0.12], [-1, 0.25], [1, 0.25]]) m.use('post').rod([x * 0.125, 0, z], [x * 0.12, 0.24, z], 0.033, c.l, { r1: 0.04, sides: 6, end: '#1f1a1a' });
  m.at(0, 0.475, -0.24, { pitch: -100 }, () => loft(m.use('fur'), [[-0.05, 0.08, 0.085], [0.03, 0.083, 0.085], [0.09, 0.066, 0.066], [0.15, 0.052, 0.05], [0.166, 0.034, 0.034]], c.h, { sides: 8, pow: 2.5 }));
  for (const s of [-1, 1]) {
    const up = s > 0 ? 0.035 : -0.03;
    leaf(m.use('fur'), [s * 0.062, 0.52, -0.26], [s * 0.18, 0.515 + up, -0.255], 0.034, c.h, 0.012, shade(c.h, 0.25));
    m.use('plain').ball(s * 0.058, 0.505, -0.328, 0.018, 0.022, 0.014, '#fff6e2', { sides: 6, rings: 4 }).ball(s * 0.061, 0.504, -0.341, 0.009, 0.012, 0.006, '#17120f', { sides: 5, rings: 3 });
  }
  const top = m.detail ? 1 : 3;
  for (let k = 0; k < top; k++) { const r = m.detail ? 0.1 : 0.062; m.use('fur').ball(m.detail ? 0 : [-0.045, 0.045, 0, 0.0][k], 0.572 + (k === 3 ? 0.03 : 0), [-0.25, -0.245, -0.285, -0.23][k], r, r * 0.8, r, m.vary(c.f, 0.06), { sides: 6, rings: 4, bottom: shade(c.f, -0.2) }); }
  m.use('cloth').at(0, 0.41, -0.215, { pitch: -28 }, () => m.lathe(0, 0, 0, [[0, 0.102], [0.028, 0.1]], [C.red, C.teal, C.ochre][v], { sides: 9, open: true }));
  m.fine(() => { m.use('metal').lathe(0, 0.29, -0.305, [[0, 0.035, shade(C.brass, -0.2)], [0.01, 0.034], [0.045, 0.024], [0.055, 0.01]], C.brass, { sides: 7 }); m.use('plain').ball(0, 0.442, -0.408, 0.018, 0.012, 0.01, shade(c.h, -0.4), { sides: 5, rings: 3 }); m.use('leaf'); wisp(m, [0.02, 0.43, -0.4], [0.09, 0.455, -0.41], 0.005, C.leaf2); });
  m.use('fur').ball(0, 0.46, 0.375, 0.05, 0.07, 0.03, shade(c.f, -0.05), { sides: 6, rings: 4 });
}
