// Props of class Large and Huge: what a whole room is built around. Origin = middle of the base, front = -z, v = colour 0 to 2.
import { C, TAU, apple, arc, bloom, dot, folk, front, heart, hoop, horn, leaf, loft, mix, painted, rim, shade, stud, taper, wheel, wisp } from '../shapes.js';

/** Prism along x. profile [z, y] of a convex shape */
export function beamX(m, profile, x0, x1, color, end = color) {
  const n = profile.length, mz = profile.reduce((s, p) => s + p[0], 0) / n, my = profile.reduce((s, p) => s + p[1], 0) / n;
  for (let k = 0; k < n; k++) {
    let [a, b] = [profile[k], profile[(k + 1) % n]];
    if ((a[1] - my) * (b[0] - a[0]) - (a[0] - mz) * (b[1] - a[1]) > 0) [a, b] = [b, a];
    const c = Array.isArray(color) ? color[k] : color;
    m.quad([x0, b[1], b[0]], [x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], c);
  }
  const area = profile.reduce((s, [z, y], k) => s + z * profile[(k + 1) % n][1] - profile[(k + 1) % n][0] * y, 0), o = area > 0 ? [...profile].reverse() : profile;
  m.disc(o.map(([z, y]) => [x1, y, z]), end);
  return m.disc([...o].reverse().map(([z, y]) => [x0, y, z]), end);
}

/** Farm table on trestles with a woven runner. A wedge lies under one foot, somebody carved a heart */
export function table(m, v) {
  const c = [{ t: C.honey, l: C.oak, r: C.red, r2: '#f3dba0' }, { t: '#7a4a2e', l: '#5a3522', r: '#f0e2c0', r2: '#35618f' }, { t: '#dcb981', l: '#5f8d8a', r: '#4f7f44', r2: '#f3dba0' }][v], H = 0.56;
  m.boards(0, H - 0.065, 0, 1.1, 0.065, 0.68, 4, c.t, { axis: 'x', vary: 0.12, top: shade(c.t, 0.08), bevel: 0.012 });
  for (const s of [-1, 1]) {
    m.use('beam').box(s * 0.4, 0, 0, 0.09, 0.075, 0.62, shade(c.l, -0.1), { bevel: 0.018 }).box(s * 0.4, H - 0.13, 0, 0.08, 0.068, 0.58, c.l, { bevel: 0.016 });
    for (const z of [-1, 1]) m.use('post').box(s * 0.4, 0.06, z * 0.13, 0.062, 0.39, 0.1, c.l, { pitch: z * 9, bevel: 0.014 });
    m.fine(() => m.use('plank').box(s * 0.475, 0.2, 0, 0.03, 0.09, 0.05, shade(c.l, 0.2), { bevel: 0 }));
  }
  m.use('plank').box(0, 0.2, 0, 0.96, 0.075, 0.048, c.l, { bevel: 0.012 });
  // runner: hangs over both ends
  const zs = 0.13, y = H + 0.004;
  m.use('cloth');
  const stripes = m.detail ? [[-1, 1, c.r]] : [[-1, -0.72, c.r2], [-0.72, 0.72, c.r], [0.72, 1, c.r2]];
  for (const [a, b, col] of stripes) {
    m.quad([-0.556, y, b * zs], [0.556, y, b * zs], [0.556, y, a * zs], [-0.556, y, a * zs], col);
    for (const s of [-1, 1]) { const p = [[s * 0.557, y, a * zs], [s * 0.557, y, b * zs], [s * 0.562, H - 0.15, b * zs * 0.97], [s * 0.562, H - 0.15, a * zs * 0.97]]; if (s > 0) m.quad(p[3], p[2], p[1], p[0], shade(col, -0.12)); else m.quad(p[2], p[3], p[0], p[1], shade(col, -0.12)); }
  }
  m.fine(() => {
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const z = (k - 2.5) * 0.045; m.use('cloth').box(s * 0.56, H - 0.186, z, 0.006, 0.036, 0.012, k % 2 ? c.r : c.r2, { bevel: 0 }); }
    for (let k = 0; k < 5; k++) { const x = (k - 2) * 0.2; m.disc([[x, y + 0.0015, 0.05], [x + 0.045, y + 0.0015, 0], [x, y + 0.0015, -0.05], [x - 0.045, y + 0.0015, 0]], c.r2); }
    m.use('post').box(-0.4, 0, -0.345, 0.12, 0.016, 0.05, C.pale, { bevel: 0, roll: 3 });
    m.at(0.4, H + 0.0005, -0.24, { pitch: 90 }, () => heart(m.use('plain'), 0, 0, 0, 0.055, shade(c.t, -0.5)));
  });
}

/** Bench made of half a log. A branch is still on it */
export function bench(m, v) {
  const c = [{ s: C.honey, b: '#7a5236' }, { s: '#efd6a2', b: '#e6ddcb' }, { s: '#b98352', b: '#55432f' }][v], n = m.detail ? 4 : 8, P = [[-0.2, 0.462], [-0.188, 0.48], [0.188, 0.48], [0.2, 0.462]];
  for (let k = 1; k < n; k++) { const a = (k / n) * Math.PI; P.push([Math.cos(a) * 0.202, 0.462 - Math.sin(a) * 0.165]); }
  const tone = P.map((_, k) => (k === 1 ? shade(c.s, 0.1) : k === 0 || k === 2 ? shade(c.s, 0.28) : m.vary(c.b, 0.14)));
  m.use('plank');
  beamX(m, P, -0.64, 0.64, tone, C.cut);
  for (const s of [-1, 1]) {
    m.use('post').lathe(s * 0.4, 0, s * 0.012, [[0, 0.158, shade(c.b, -0.25)], [0.05, 0.146], [0.3, 0.14], [0.36, 0.142]], c.b, { sides: 10, vary: 0.12, flat: true });
  }
  m.fine(() => {
    for (const s of [-1, 1]) for (const r of [0.055, 0.11]) front(m.use('plain'), Array.from({ length: 7 }, (_, k) => { const a = (k / 6) * Math.PI; return [0, 0]; }), 0, C.cut), m.use('plain').line(Array.from({ length: 6 }, (_, k) => { const a = (k / 5) * Math.PI; return [s * 0.642, 0.468 - Math.sin(a) * r * 1.1, Math.cos(a) * r * 1.3]; }), 0.004, C.oak, { sides: 3 });
    m.use('plank').box(-0.12, 0.4805, 0.06, 0.5, 0.0025, 0.008, shade(c.s, -0.45), { yaw: 3, bevel: 0 }).box(0.33, 0.4805, -0.08, 0.3, 0.0025, 0.007, shade(c.s, -0.45), { yaw: -4, bevel: 0 });
    horn(m.use('post'), [[-0.24, 0.36, -0.13], [-0.27, 0.35, -0.185], [-0.3, 0.38, -0.205]], 0.03, 0.017, c.b, C.cut, 6);
    if (v === 1) for (let k = 0; k < 9; k++) { const s = k % 2 ? 1 : -1, a = Math.PI + (k - 4) * 0.33, r = 0.147; m.use('plain').box(s * 0.4 + Math.sin(a) * r, 0.06 + ((k * 0.053) % 0.25), Math.cos(a) * r, 0.05, 0.012, 0.012, '#3d3632', { yaw: (a * 180) / Math.PI, bevel: 0 }); }
    else for (const [x, y, z, r] of [[0.4, 0.05, -0.13, 0.05], [-0.46, 0.09, -0.12, 0.04], [0.3, 0.02, -0.14, 0.036]]) m.use('grass').ball(x, y, z, r * 1.3, r * 0.6, r * 0.7, C.moss, { sides: 6, rings: 3, jitter: 0.2, top: C.leaf2 });
    m.at(0.05, 0.4808, -0.06, { pitch: 90 }, () => { heart(m.use('plain'), 0, 0, 0, 0.07, shade(c.s, -0.45)); });
  });
}

/** Door panel with frame, looks to -z */
const panel = (m, x, y, z, w, h, frame, field) => { m.use('paint').fine(() => m.box(x, y, z, w, h, 0.02, frame, { bevel: 0.007 })); const [a, b, c] = [x + (w - 0.056) / 2, x - (w - 0.056) / 2, z - 0.0145]; return m.quad([a, y + 0.028, c], [b, y + 0.028, c], [b, y + h - 0.028, c], [a, y + h - 0.028, c], field); };

/** Tall narrow cupboard with a painted door. The door does not close any more */
export function locker(m, v) {
  const c = [{ b: '#3a7d78', d: '#4c948c', p: '#efdcae', f: C.red, l: '#4f7f3a', w: C.oak }, { b: '#8f3a2c', d: '#a8493a', p: '#f0dcae', f: '#2f6a8f', l: '#4f7f3a', w: '#5f3a26' }, { b: '#d9bd85', d: '#e8d09a', p: '#fbf0d0', f: '#cf5a3a', l: '#3f7a5a', w: '#7a5236' }][v];
  for (const x of [-1, 1]) for (const z of [-1, 1]) taper(m.use('post'), x * 0.25, 0, z * 0.2, 0.05, 0.05, 0.07, 0.08, 0.08, c.w);
  m.use('plank').box(0, 0.06, 0, 0.6, 0.07, 0.5, c.w, { bevel: 0.016 });
  m.use('paint').box(0, 0.125, 0.012, 0.55, 1.31, 0.45, c.b, { bevel: 0.018, bottom: shade(c.b, -0.2) });
  m.use('plank').box(0, 1.42, 0, 0.58, 0.05, 0.48, c.w, { bevel: 0.012 }).box(0, 1.465, 0, 0.62, 0.05, 0.52, shade(c.w, 0.12), { bevel: 0.018 }).box(0, 1.515, 0.01, 0.55, 0.035, 0.45, shade(c.w, -0.05), { bevel: 0.01 });
  m.at(-0.225, 0.17, -0.214, { yaw: 3.5 }, () => {
    m.use('paint').box(0.225, 0, 0, 0.45, 1.215, 0.03, c.d, { bevel: 0.01 });
    panel(m, 0.225, 0.64, -0.014, 0.36, 0.52, shade(c.b, -0.25), c.p);
    panel(m, 0.225, 0.07, -0.014, 0.36, 0.5, shade(c.b, -0.25), c.p);
    const z = -0.03;
    if (m.detail) { bloom(m, 0.225, 0.9, z, 0.09, c.f, C.ochre, 5); heart(m, 0.225, 0.32, z, 0.17, c.f); }
    else {
      folk(m.use('paint'), 0.225, 0.69, z, 0.36, c.f, C.ochre, c.l);
      for (const s of [-1, 1]) { bloom(m, 0.225 + s * 0.1, 1.05, z, 0.034, mix(c.f, C.ochre, 0.5), C.white, 5); painted(m, 0.225 + s * 0.03, 0.14, 0.225 + s * 0.125, 0.24, 0.024, z, c.l); painted(m, 0.225 + s * 0.02, 0.2, 0.225 + s * 0.11, 0.33, 0.018, z, shade(c.l, 0.2)); }
      heart(m, 0.225, 0.345, z - 0.001, 0.19, c.f); dot(m, 0.225, 0.36, z - 0.003, 0.028, C.ochre, 6);
    }
    m.use('metal').ball(0.418, 0.6, -0.03, 0.02, 0.02, 0.02, C.brass, { sides: 7, rings: 5 });
    m.fine(() => { m.box(0.418, 0.535, -0.017, 0.022, 0.05, 0.008, C.brass, { bevel: 0 }); for (const y of [0.13, 1.03]) m.box(0.02, y, -0.018, 0.07, 0.035, 0.012, C.iron, { bevel: 0 }); });
  });
  m.fine(() => { for (const s of [-1, 1]) m.use('plank').box(s * 0.282, 0.3, 0.012, 0.012, 0.95, 0.3, shade(c.b, 0.1), { bevel: 0.004 }); bloom(m.use('paint'), 0, 1.492, -0.2612, 0.02, C.ochre, C.red, 5); });
}

/** Stone trough with water. A corner is broken, moss grows on it */
export function cooler(m, v) {
  const c = [{ s: '#a09a92', w: '#3f97ad' }, { s: '#c4a27a', w: '#4aa39a' }, { s: '#6f7a88', w: '#2f7f9a' }][v], n = 14;
  const chip = (a, t, k) => ((k * 7) % 5) * 0.004 - 0.008 - (Math.abs(a - 2.25) < 0.3 && t > 0.6 && t < 0.9 ? 0.05 : 0);
  m.use('stone');
  loft(m, [[0, 0.47, 0.222, 0, 0, shade(c.s, -0.25)], [0.05, 0.505, 0.255, 0, 0, shade(c.s, -0.12)], [0.3, 0.515, 0.264], [0.53, 0.513, 0.262, 0, 0, shade(c.s, 0.06)], [0.585, 0.5, 0.248, 0, 0, shade(c.s, 0.2)], [0.6, 0.475, 0.222, 0, 0, shade(c.s, 0.28)], [0.594, 0.42, 0.172, 0, 0, shade(c.s, 0.1)], [0.5, 0.41, 0.16, 0, 0, shade(c.s, -0.4)]], c.s, { sides: n, pow: 7, turn: 0.5, flat: true, bump: chip, vary: 0.08, top: C.dark });
  const k = m.sides(12), pow = 7;
  m.use('water').disc(Array.from({ length: k }, (_, i) => { const a = ((i + 0.5) / k) * TAU, s = Math.sin(a), q = Math.cos(a), r = (Math.abs(s) ** pow + Math.abs(q) ** pow) ** (-1 / pow); return [s * r * 0.418, 0.535, q * r * 0.17]; }), c.w);
  m.fine(() => {
    m.use('stone').box(-0.21, 0.13, -0.266, 0.3, 0.2, 0.02, shade(c.s, 0.1), { bevel: 0.008 }).box(0.24, 0.16, -0.266, 0.24, 0.15, 0.018, shade(c.s, -0.1), { bevel: 0.007 });
    m.use('metal').line(arc(0.0, 0.42, -0.288, 0.042, 180, 360, 5), 0.009, C.iron, { sides: 4 }); stud(m, 0, 0.424, -0.28, 0.022, C.iron);
    m.use('grass'); for (const [x, y, z, r] of [[0.4, 0.55, -0.22, 0.062], [-0.44, 0.05, -0.215, 0.06], [0.1, 0.025, -0.24, 0.05], [-0.36, 0.575, 0.19, 0.066], [0.48, 0.12, 0.1, 0.05]]) m.ball(x, y, z, r * 1.3, r * 0.42, r * 0.8, m.vary(C.moss, 0.14), { sides: 6, rings: 3, jitter: 0.24, top: C.leaf2, bottom: '#3f5a2a' });
    m.use('leaf'); leaf(m, [0.12, 0.54, 0.02], [0.2, 0.541, -0.03], 0.024, C.ochre, 0.004); leaf(m, [-0.2, 0.54, -0.05], [-0.27, 0.541, -0.01], 0.022, C.leaf2, 0.004);
    m.use('clay').lathe(-0.1, 0.537, 0.05, [[0, 0.05], [0, 0.044]], '#bfe6ea', { sides: 9, open: true });
  });
}

function cheese(m, x, y, z, r, h, color, cut = false) {
  m.use('clay').lathe(x, y, z, [[0, r * 0.93, shade(color, -0.15)], [h * 0.2, r], [h * 0.8, r], [h, r * 0.92, shade(color, 0.15)]], color, { sides: 10, top: shade(color, 0.2) });
  if (cut) m.fine(() => { m.use('paper'); taper(m, x - r * 0.25, y + 0.004, z - r * 0.72, r * 0.8, r * 0.62, h * 0.99, r * 0.78, r * 0.6, '#fbe9a6'); });
}
/** Cheese rack. Wheels, crocks and jars. One board bends under the weight */
export function shelf(m, v) {
  const c = [{ w: C.oak, a: '#e8b43c', b: '#f3dd9a', j: '#8fb8c0' }, { w: '#5f3f2c', a: '#d9762c', b: '#e8b43c', j: '#b8443a' }, { w: '#7f8a72', a: '#f4e6bc', b: '#d9a53a', j: '#4a8a86' }][v];
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.use('post').box(x * 0.44, 0, z * 0.165, 0.062, 1.365, 0.062, m.vary(c.w, 0.08), { bevel: 0.012 });
  const ys = [0.1, 0.5, 0.9];
  ys.forEach((y, k) => {
    m.boards(0, y, 0, 0.9, 0.035, 0.36, 2, c.w, { axis: 'x', vary: 0.12, top: shade(c.w, 0.16), bevel: 0.007 });
    m.use('beam'); for (const x of [-1, 1]) m.box(x * 0.44, y - 0.03, 0, 0.05, 0.04, 0.3, shade(c.w, -0.2), { bevel: 0 });
  });
  m.boards(0, 1.36, 0, 0.95, 0.04, 0.4, 2, c.w, { axis: 'x', vary: 0.1, top: shade(c.w, 0.16), bevel: 0.01 });
  cheese(m, -0.27, 0.135, 0, 0.145, 0.12, c.a);
  cheese(m, 0.03, 0.135, 0.01, 0.14, 0.11, c.b);
  if (!m.detail) cheese(m, -0.12, 0.25, -0.02, 0.13, 0.1, c.a);
  cheese(m, -0.26, 0.535, 0, 0.14, 0.11, c.b, true);
  cheese(m, 0.27, 0.935, 0.01, 0.145, 0.12, c.a);
  if (!m.detail) cheese(m, 0.26, 1.055, 0, 0.125, 0.09, c.b);
  const crock = (x, y, z, r, h, col, lid) => { m.use('clay').lathe(x, y, z, [[0, r * 0.8, shade(col, -0.2)], [h * 0.25, r], [h * 0.7, r * 0.96], [h * 0.86, r * 0.72, shade(col, 0.1)]], col, { sides: 9, open: true }); m.use('cloth').lathe(x, y + h * 0.82, z, [[0, r * 0.94, shade(lid, -0.15)], [h * 0.1, r * 0.8], [h * 0.2, r * 0.6, shade(lid, 0.15)]], lid, { sides: 9, open: true, top: shade(lid, 0.15) }); };
  crock(0.3, 0.135, -0.02, 0.095, 0.24, c.j, C.cream);
  crock(0.08, 0.535, 0, 0.085, 0.22, '#c0683c', C.red);
  crock(0.3, 0.535, 0.01, 0.092, 0.26, c.j, C.white);
  crock(-0.28, 0.935, 0, 0.09, 0.25, '#d9c08a', C.blue);
  m.use('plank').box(0, 0.7, 0.182, 1.16, 0.05, 0.02, shade(c.w, -0.15), { roll: 46, bevel: 0 });
  m.fine(() => m.use('paper').box(0.1, 0.915, -0.186, 0.12, 0.062, 0.008, C.cream, { roll: -4, bevel: 0 }).use('plain').box(0.1, 0.94, -0.1915, 0.08, 0.008, 0.003, C.dark, { roll: -4, bevel: 0 }));
}

/** Iron cooking stove. Fire glows behind the grate, one ring is missing its lid */
export function washer(m, v) {
  const c = [{ b: '#454c57', t: '#59626e', a: C.brass, p: '#59626e' }, { b: '#2f7468', t: '#3a4149', a: '#e6c069', p: '#3f8f80' }, { b: '#efe3c8', t: '#4a515b', a: C.copper, p: '#4a7fa0' }][v], z = -0.3;
  for (const x of [-1, 1]) for (const q of [-1, 1]) horn(m.use('metal'), [[x * 0.29, 0, q * 0.26], [x * 0.27, 0.06, q * 0.24], [x * 0.28, 0.13, q * 0.25]], 0.032, 0.04, C.iron, C.iron, 6);
  m.use('paint').box(0, 0.11, 0, 0.66, 0.7, 0.6, c.b, { bevel: 0.03, bottom: shade(c.b, -0.3) });
  m.use('metal').box(0, 0.09, 0, 0.685, 0.045, 0.63, c.t, { bevel: 0.01 }).box(0, 0.8, 0, 0.7, 0.05, 0.65, c.t, { bevel: 0.014, top: shade(c.t, 0.12) });
  // fire door
  m.box(-0.13, 0.42, z - 0.006, 0.32, 0.29, 0.03, shade(c.t, -0.12), { bevel: 0.01 });
  m.use('glow').box(-0.13, 0.455, z - 0.0225, 0.25, 0.18, 0.006, '#ff7a24', { bevel: 0, top: '#ffc04a' });
  if (!m.detail) for (let k = 0; k < 4; k++) m.quad([-0.225 + k * 0.055 + 0.022, 0.458, z - 0.0262], [-0.225 + k * 0.055 - 0.022, 0.458, z - 0.0262], [-0.225 + k * 0.055 - 0.004, 0.458 + [0.12, 0.155, 0.1, 0.14][k], z - 0.0262], [-0.225 + k * 0.055 + 0.004, 0.458 + [0.12, 0.155, 0.1, 0.14][k], z - 0.0262], '#ffe28a');
  m.use('metal'); for (let k = 0; k < (m.detail ? 2 : 5); k++) m.box(-0.13 + (m.detail ? k - 0.5 : (k - 2) * 0.5) * 0.11, 0.44, z - 0.034, 0.017, 0.215, 0.014, C.iron, { bevel: 0 });
  // oven door and drawer
  m.use('paint').box(0.19, 0.42, z - 0.006, 0.22, 0.29, 0.03, c.p, { bevel: 0.01 }).box(0.03, 0.18, z - 0.006, 0.54, 0.17, 0.03, c.p, { bevel: 0.01 });
  m.fine(() => {
    bloom(m, 0.19, 0.575, z - 0.0225, 0.062, v === 2 ? C.white : c.a, C.red, 8);
    m.use('metal').line([[-0.17, 0.27, z - 0.025], [-0.17, 0.27, z - 0.045], [0.2, 0.27, z - 0.045], [0.2, 0.27, z - 0.025]], 0.0095, c.a, { sides: 5 }).ball(0.105, 0.48, z - 0.035, 0.016, 0.016, 0.014, c.a, { sides: 6, rings: 4 }).box(0.045, 0.545, z - 0.03, 0.03, 0.02, 0.026, c.a, { bevel: 0 });
    // rail with a cloth
    m.rod([-0.31, 0.755, z - 0.045], [0.31, 0.755, z - 0.045], 0.0105, c.a, { sides: 6 }); for (const s of [-1, 1]) m.rod([s * 0.3, 0.755, z - 0.045], [s * 0.3, 0.755, z], 0.0105, c.a, { sides: 5 });
    m.use('cloth').box(0.19, 0.585, z - 0.0545, 0.15, 0.185, 0.012, C.cream, { bevel: 0 }).box(0.19, 0.61, z - 0.056, 0.152, 0.022, 0.0125, C.red, { bevel: 0 }).box(0.19, 0.655, z - 0.056, 0.152, 0.012, 0.0125, C.red, { bevel: 0 });
  });
  for (const [x, q, r] of [[-0.17, -0.06, 0.125], [0.17, 0.08, 0.105]]) m.use('metal').lathe(x, 0.85, q, [[0, r + 0.012, shade(c.t, -0.2)], [0.01, r, shade(c.t, 0.18)], [0.01, r * 0.72, shade(c.t, -0.35)], [0.014, r * 0.7, shade(c.t, 0.05)], [0.014, r * 0.3, shade(c.t, -0.2)], [0.02, r * 0.26, shade(c.t, 0.2)]], c.t, { sides: 12, open: false, flat: true });
  m.fine(() => { for (const s of [-1, 1]) m.use('metal').box(s * 0.335, 0.42, 0, 0.012, 0.3, 0.42, shade(c.b, -0.12), { bevel: 0.004 }); m.use('metal').rod([0.2, 0.862, -0.16], [0.02, 0.874, -0.24], 0.008, C.iron, { sides: 5 }); });
}

/** Hay bale with two ropes. One corner has come loose and a poppy got caught */
export function bale(m, v) {
  const c = [{ s: '#e4b54e', d: '#b88630', r: '#8a5a34' }, { s: '#a9b455', d: '#74803a', r: '#d9c08a' }, { s: '#d08f45', d: '#94602c', r: '#4a3a30' }][v], rough = (a, t, k) => Math.sin(k * 5.1 + t * 17) * 0.018 - 0.012;
  loft(m.use('straw'), [[0, 0.45, 0.3, 0, 0, shade(c.d, -0.2)], [0.03, 0.48, 0.328, 0, 0, c.d], [0.16, 0.492, 0.337], [0.32, 0.484, 0.33, 0.004, 0, shade(c.s, -0.1)], [0.48, 0.492, 0.337], [0.6, 0.48, 0.326, 0, 0, shade(c.s, 0.1)], [0.645, 0.45, 0.3, 0, 0, shade(c.s, 0.2)]], c.s, { sides: 20, pow: 9, turn: 0.5, flat: true, vary: 0.12, bump: rough, top: shade(c.s, 0.16) });
  m.use('straw');
  for (const x of [-0.24, 0.25]) m.line([[x, 0.012, -0.322], [x, 0.3, -0.34], [x + 0.008, 0.625, -0.318], [x + 0.008, 0.65, -0.28], [x, 0.65, 0.28], [x, 0.625, 0.318], [x, 0.3, 0.34], [x, 0.012, 0.322]], 0.0115, c.r, { sides: 5 });
  m.fine(() => {
    m.ball(-0.24, 0.45, -0.345, 0.03, 0.024, 0.016, c.r, { sides: 6, rings: 3 }); wisp(m, [-0.24, 0.45, -0.35], [-0.28, 0.36, -0.36], 0.01, c.r); wisp(m, [-0.24, 0.45, -0.35], [-0.2, 0.35, -0.36], 0.01, c.r);
    for (let k = 0; k < 90; k++) {
      const side = k % 5, a = m.rand(-0.46, 0.46), y = m.rand(0.04, 0.6), l = m.rand(0.05, 0.12), col = m.random() < 0.5 ? shade(c.s, 0.28) : k % 3 ? c.s : c.d, t = m.rand(-1, 1);
      if (side < 2) wisp(m, [a, y, -0.322], [a + t * l, y + l * 0.6, -0.358], 0.0075, col);
      else if (side === 2) { const s = t > 0 ? 1 : -1; wisp(m, [s * 0.485, y, a * 0.66], [s * 0.515, y + l * 0.5, a * 0.66 + t * l * 0.8], 0.0075, col); }
      else if (side === 3) wisp(m, [a, 0.64, m.rand(-0.28, 0.28)], [a + t * l, 0.668, m.rand(-0.3, 0.3)], 0.0075, col);
      else wisp(m, [a, y, 0.322], [a + t * l, y + l * 0.6, 0.358], 0.0075, col);
    }
    for (let k = 0; k < 8; k++) wisp(m, [0.4 + m.rand(-0.06, 0.08), 0.0, -0.3 - m.rand(0, 0.03)], [0.4 + m.rand(-0.12, 0.1), m.rand(0.02, 0.05), -0.358], 0.009, k % 2 ? c.s : shade(c.s, 0.25)); // the loose corner
    m.use('leaf').rod([0.1, 0.42, -0.33], [0.15, 0.53, -0.35], 0.005, C.leaf, { sides: 3 }); m.use('plain').ball(0.152, 0.545, -0.35, 0.032, 0.026, 0.014, '#d8372c', { sides: 7, rings: 3 }).ball(0.152, 0.545, -0.362, 0.011, 0.011, 0.006, C.dark, { sides: 5, rings: 2 });
  });
}

/** Painted wardrobe: two doors, a crown, a drawer. A red sleeve hangs out */
export function machine(m, v) {
  const c = [{ b: '#2c6f77', d: '#3a8488', p: '#f0dfb2', f: C.red, l: '#4f7f3a', w: C.oak, k: C.ochre }, { b: '#8f3126', d: '#a63f31', p: '#f2dfae', f: '#2f6a94', l: '#46763a', w: '#5a3522', k: '#e8c36a' }, { b: '#5c7f46', d: '#6f9455', p: '#f6e8bf', f: '#d9622f', l: '#2f6f5a', w: '#7a4e30', k: C.brass }][v];
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.use('post').lathe(x * 0.39, 0, z * 0.31, [[0, 0.04], [0.03, 0.062], [0.065, 0.058], [0.09, 0.044]], c.w, { sides: 8 });
  m.use('plank').box(0, 0.08, 0, 0.94, 0.08, 0.79, c.w, { bevel: 0.02 });
  m.use('paint').box(0, 0.15, 0.012, 0.86, 1.36, 0.72, c.b, { bevel: 0.022, bottom: shade(c.b, -0.25) });
  // drawer
  m.box(0, 0.185, -0.352, 0.76, 0.2, 0.03, c.d, { bevel: 0.01 });
  m.use('plank').box(0, 0.402, -0.345, 0.88, 0.035, 0.05, shade(c.w, 0.1), { bevel: 0.01 });
  const door = (s, yaw) => m.at(s * 0.4, 0.45, -0.35, { yaw }, () => {
    const x = -s * 0.194;
    m.use('paint').box(x, 0, -0.008, 0.38, 1.035, 0.032, c.d, { bevel: 0.01 });
    panel(m, x, 0.54, -0.022, 0.3, 0.45, shade(c.b, -0.3), c.p);
    panel(m, x, 0.05, -0.022, 0.3, 0.45, shade(c.b, -0.3), c.p);
    const z = -0.0385;
    m.use('paint');
    if (m.detail) { bloom(m, x, 0.78, z, 0.085, c.f, c.k, 5); bloom(m, x, 0.28, z, 0.085, c.f, c.k, 5); }
    else {
      folk(m, x, 0.585, z, 0.33, c.f, c.k, c.l); folk(m, x, 0.095, z, 0.33, mix(c.f, c.k, 0.45), C.white, c.l);
      for (const q of [-1, 1]) { bloom(m, x + q * 0.083, 0.9, z, 0.028, c.k, c.f, 5); bloom(m, x + q * 0.083, 0.41, z, 0.028, c.f, c.k, 5); }
    }
    m.use('metal').ball(x - s * 0.158, 0.5, -0.04, 0.019, 0.019, 0.019, C.brass, { sides: 7, rings: 5 });
    m.fine(() => { m.box(x - s * 0.158, 0.425, -0.027, 0.022, 0.055, 0.008, C.brass, { bevel: 0 }); for (const y of [0.12, 0.88]) m.box(-s * 0.012, y, -0.028, 0.035, 0.07, 0.014, C.iron, { bevel: 0 }); });
  });
  door(-1, 0);
  door(1, 3.4);
  // cornice and crown
  m.use('plank').box(0, 1.5, 0, 0.9, 0.05, 0.76, c.w, { bevel: 0.012 }).box(0, 1.545, 0, 0.95, 0.055, 0.8, shade(c.w, 0.12), { bevel: 0.02 });
  const crown = m.detail ? 4 : 9, pts = [];
  for (let k = 0; k <= crown; k++) { const t = k / crown; pts.push([-0.4 + t * 0.8, 1.6 + 0.06 + 0.13 * Math.sin(Math.PI * t) ** 1.5 - (k === 0 || k === crown ? 0.05 : 0)]); }
  m.use('paint');
  for (let k = 1; k < pts.length; k++) { const [ax, ay] = pts[k - 1], [bx, by] = pts[k], f = -0.36, g = -0.315; m.quad([bx, 1.595, f], [ax, 1.595, f], [ax, ay, f], [bx, by, f], c.d); m.quad([ax, 1.595, g], [bx, 1.595, g], [bx, by, g], [ax, ay, g], c.b); m.quad([ax, ay, f], [ax, ay, g], [bx, by, g], [bx, by, f], shade(c.w, 0.25)); }
  m.fine(() => {
    heart(m, 0, 1.69, -0.3625, 0.1, c.f); dot(m, 0, 1.7, -0.3645, 0.018, c.k, 6);
    for (const s of [-1, 1]) { painted(m, s * 0.07, 1.68, s * 0.2, 1.695, 0.018, -0.3625, c.l); painted(m, s * 0.17, 1.66, s * 0.32, 1.645, 0.015, -0.3625, shade(c.l, 0.2)); bloom(m, s * 0.225, 1.675, -0.3635, 0.028, c.k, c.f, 5); bloom(m, s * 0.24, 0.285, -0.3685, 0.045, c.k, c.f, 6); }
    m.use('metal'); for (const s of [-1, 1]) m.ball(s * 0.09, 0.285, -0.376, 0.016, 0.016, 0.014, C.brass, { sides: 6, rings: 4 });
    // sleeve
    m.use('cloth').quad([0.03, 0.8, -0.374], [-0.02, 0.8, -0.374], [-0.045, 0.6, -0.386], [0.022, 0.585, -0.386], shade(C.red, 0.1), shade(C.red, 0.1), C.red, C.red).quad([0.022, 0.585, -0.386], [-0.045, 0.6, -0.386], [-0.05, 0.565, -0.387], [0.018, 0.55, -0.387], C.white);
    for (const s of [-1, 1]) for (const [y, h] of [[0.24, 0.55], [0.86, 0.55]]) m.use('paint').box(s * 0.433, y, 0.01, 0.014, h, 0.5, shade(c.b, 0.1), { bevel: 0.004 });
  });
}

/** Hay cart: four wheels, ladders at the sides, a fork in the hay. One rung is broken */
export function cart(m, v) {
  const c = [{ w: C.honey, r: C.oak, h: '#e4b54e', h2: '#b88630', t: C.iron }, { w: '#a5382b', r: '#7a4a2e', h: '#b4ba5c', h2: '#7f883c', t: C.iron }, { w: '#3d7d83', r: '#c99a5c', h: '#efcf80', h2: '#c2984a', t: '#6a4a34' }][v];
  for (const x of [-0.5, 0.52]) {
    const r = x < 0 ? 0.27 : 0.31;
    m.use('beam').rod([x, r, -0.4], [x, r, 0.4], 0.034, shade(c.r, -0.2), { sides: 6 });
    for (const z of [-1, 1]) wheel(m, x, r, z * 0.42, r, { color: c.r, tire: c.t, spokes: m.detail ? 5 : 8, depth: 0.06, n: 14, thick: 0.17 });
    m.use('beam').box(x, r, 0, 0.09, 0.56 - r, 0.44, c.r, { bevel: 0.014 });
  }
  m.boards(0, 0.55, 0, 1.52, 0.05, 0.62, 4, c.w, { axis: 'x', vary: 0.14, bevel: 0.01 });
  // ladders
  for (const s of [-1, 1]) {
    const lo = [0.3, 0.6], hi = [0.435, 1.04], at = (t) => [s * (lo[0] + (hi[0] - lo[0]) * t), lo[1] + (hi[1] - lo[1]) * t], [z0, y0] = at(0.08), [z1, y1] = at(0.96), [zm, ym] = at(0.52);
    m.use('plank').rod([-0.8, y0, z0], [0.8, y0, z0], 0.026, c.w, { sides: 6, end: C.cut }).rod([-0.84, y1, z1], [0.84, y1 + 0.02, z1], 0.026, c.w, { sides: 6, end: C.cut });
    if (!m.detail) m.rod([-0.8, ym, zm], [0.8, ym, zm], 0.017, shade(c.w, 0.1), { sides: 5, end: C.cut });
    const n = m.detail ? 3 : 7;
    for (let k = 0; k < n; k++) { const x = -0.7 + (1.4 * k) / (n - 1), broken = s < 0 && k === 4 && !m.detail; m.use('post').rod([x, y0, z0], broken ? [x + 0.03, ym - 0.05, zm - s * 0.01] : [x, y1, z1], 0.0165, shade(c.w, -0.08), { sides: 5, end: C.cut }); }
  }
  for (const x of [-1, 1]) m.use('beam').box(x * 0.76, 0.6, 0, 0.03, 0.26, 0.6, shade(c.w, -0.05), { bevel: 0.008 });
  // hay
  const hay = (a, t, k) => Math.sin(k * 3.7 + t * 11) * 0.035;
  loft(m.use('straw'), [[0.6, 0.72, 0.29, 0, 0, c.h2], [0.82, 0.76, 0.345, 0, 0, shade(c.h, -0.1)], [1.04, 0.77, 0.4], [1.22, 0.7, 0.4, 0.01, 0, shade(c.h, 0.06)], [1.38, 0.53, 0.32, 0.03, 0, shade(c.h, 0.14)], [1.48, 0.28, 0.18, 0.05, 0, shade(c.h, 0.24)], [1.515, 0.08, 0.06, 0.05, 0, shade(c.h, 0.3)]], c.h, { sides: 16, pow: 2.6, bump: hay, flat: true, vary: 0.14 });
  m.fine(() => {
    for (const [x, y, z, r] of [[-0.45, 1.2, -0.24, 0.17], [-0.12, 1.32, -0.2, 0.18], [0.3, 1.28, -0.24, 0.17], [0.56, 1.13, -0.16, 0.16], [-0.6, 1.1, 0.12, 0.16], [-0.25, 1.36, 0.12, 0.17], [0.2, 1.4, 0.06, 0.16], [0.5, 1.2, 0.2, 0.16], [-0.3, 1.0, -0.36, 0.13], [0.12, 1.06, -0.37, 0.13]]) m.use('straw').ball(x, y, z, r * 1.25, r * 0.7, r * 0.8, m.vary(c.h, 0.12), { sides: 7, rings: 4, jitter: 0.28, top: shade(c.h, 0.3), bottom: c.h2 });
    for (let k = 0; k < 130; k++) {
      const a = m.rand(0, TAU), t = m.random(), y = 0.75 + t * 0.62, rx = 0.78 - Math.max(0, y - 1.1) * 0.95, rz = 0.4 - Math.max(0, y - 1.15) * 0.62, s = Math.sin(a), q = Math.cos(a), k2 = (Math.abs(s) ** 2.6 + Math.abs(q) ** 2.6) ** (-1 / 2.6), x = s * k2 * rx * 0.96, z = q * k2 * rz * 0.96, l = m.rand(0.09, 0.2);
      wisp(m.use('straw'), [x, y, z], [Math.max(-0.86, Math.min(0.86, x + s * 0.05 + m.rand(-l, l) * 0.7)), y + m.rand(-0.5, 0.8) * l, Math.max(-0.47, Math.min(0.47, z + q * 0.07))], 0.012, k % 3 ? shade(c.h, m.rand(0, 0.35)) : c.h2);
    }
    // fork
    m.use('post').rod([0.32, 1.12, -0.1], [0.62, 1.53, -0.2], 0.013, C.pale, { sides: 6 });
    m.use('metal').line([[-0.785, 0.7, -0.13], [-0.8, 0.62, -0.15], [-0.8, 0.52, -0.1]], 0.011, C.iron, { sides: 4 });
    m.use('beam').rod([-0.78, 0.5, 0.06], [-0.845, 0.24, 0.06], 0.026, c.r, { sides: 6, end: C.cut });
    m.use('paint'); for (const x of [-0.45, 0, 0.45]) bloom(m, x, 0.576, -0.3125, 0.022, c.t === C.iron ? C.cream : C.red, C.ochre, 5);
  });
}

/** Loom with a half-woven cloth. The weaver sits in front (-z). A thread has snapped */
export function cabinet(m, v) {
  const c = [{ w: C.honey, d: C.oak, a: C.red, b: '#f4e4b8', e: '#2f7f7a' }, { w: '#7a4a2e', d: '#5a3522', a: '#35618f', b: '#f1e6cc', e: '#d9a23a' }, { w: '#d9bf8e', d: '#a5673a', a: '#5a8c37', b: '#f6ead0', e: '#d4563a' }][v], [X, Z] = [0.355, 0.4];
  for (const x of [-1, 1]) {
    m.use('post').box(x * X, 0, -Z + 0.03, 0.075, 0.82, 0.075, c.w, { bevel: 0.014 }).box(x * X, 0, Z - 0.03, 0.075, 1.6, 0.075, c.w, { bevel: 0.014 }).box(x * X, 0, 0.02, 0.07, 1.6, 0.085, c.w, { bevel: 0.014 });
    m.use('beam').box(x * X, 0.1, 0, 0.055, 0.075, 0.78, c.d, { bevel: 0.012 }).box(x * X, 0.7, 0, 0.055, 0.075, 0.78, c.d, { bevel: 0.012 }).box(x * X, 1.53, 0.19, 0.085, 0.085, 0.46, c.d, { bevel: 0.016 });
    m.fine(() => m.use('beam').rod([x * X, 0.78, -Z + 0.06], [x * X, 1.2, -0.02], 0.02, c.d, { sides: 5 }));
  }
  m.use('plank').box(0, 1.55, 0.02, 0.8, 0.09, 0.09, c.w, { bevel: 0.016 }).box(0, 1.55, Z - 0.03, 0.8, 0.075, 0.07, c.w, { bevel: 0.014 }).box(0, 0.3, Z - 0.03, 0.72, 0.06, 0.05, c.d, { bevel: 0.01 });
  // rollers
  m.rod([-0.4, 0.8, -Z + 0.035], [0.4, 0.8, -Z + 0.035], 0.045, c.d, { sides: 8, end: C.cut }).rod([-0.4, 0.82, Z - 0.03], [0.4, 0.82, Z - 0.03], 0.055, c.d, { sides: 8, end: C.cut });
  // cloth: hangs in front, then the woven part, then bare warp
  const W = 0.29, n = m.detail ? 4 : 11, band = (k) => [c.a, c.b, c.a, c.e, c.b, c.e, c.a, c.b, c.a, c.e, c.b][k % 11];
  m.use('cloth');
  for (let k = 0; k < n; k++) {
    const t0 = k / n, t1 = (k + 1) / n, P = (t) => (t < 0.55 ? [0.24 + (t / 0.55) * 0.6, -Z - 0.013 + Math.sin(t * 9) * 0.004] : [0.846, -Z + 0.035 + ((t - 0.55) / 0.45) * 0.3]), [y0, z0] = P(t0), [y1, z1] = P(t1), col = band(k);
    m.quad([W, y0, z0], [-W, y0, z0], [-W, y1, z1], [W, y1, z1], col);
    m.quad([-W, y0, z0], [W, y0, z0], [W, y1, z1], [-W, y1, z1], shade(col, -0.25));
    if (!m.detail && k % 3 !== 1) for (let q = 0; q < 4; q++) { const x = (q - 1.5) * 0.145, ym = (y0 + y1) / 2, zm = (z0 + z1) / 2, h = 0.45; const A = [x + 0.045, y0 + (y1 - y0) * 0.5, z0 + (z1 - z0) * 0.5], u = [(y1 - y0) * h, (z1 - z0) * h], o = k < 6 ? [0, -0.002] : [0.002, 0]; m.quad([x + 0.045, ym + o[0], zm + o[1]], [x, ym - u[0] + o[0], zm - u[1] + o[1]], [x - 0.045, ym + o[0], zm + o[1]], [x, ym + u[0] + o[0], zm + u[1] + o[1]], col === c.b ? c.a : c.b); }
  }
  m.use('paper');
  const threads = m.detail ? 1 : 9;
  for (let k = 0; k < threads; k++) {
    const x = m.detail ? 0 : (k - 4) * 0.066, w = m.detail ? W : 0.006, snapped = k === 6;
    m.quad([x + w, 0.846, -0.065], [x - w, 0.846, -0.065], [x - w, snapped ? 0.79 : 0.875, snapped ? 0.1 : Z - 0.05], [x + w, snapped ? 0.79 : 0.875, snapped ? 0.1 : Z - 0.05], C.white);
  }
  // beater and shafts
  m.use('plank').box(0, 0.86, -0.1, 0.68, 0.05, 0.035, c.w, { bevel: 0.008 }).box(0, 1.0, -0.1, 0.68, 0.045, 0.035, c.w, { bevel: 0.008 });
  for (const x of [-1, 1]) m.use('post').box(x * 0.31, 0.88, -0.1, 0.035, 0.72, 0.03, c.w, { bevel: 0, pitch: -9 });
  for (const [z, y] of [[0.06, 0.02], [0.13, -0.03]]) {
    m.use('plank').box(0, 1.06 + y, z, 0.62, 0.032, 0.02, c.d, { bevel: 0 }).box(0, 0.7 + y, z, 0.62, 0.032, 0.02, c.d, { bevel: 0 });
    m.fine(() => { m.use('paper'); for (let k = 0; k < 8; k++) { const x = (k - 3.5) * 0.074; m.quad([x + 0.004, 0.73 + y, z], [x - 0.004, 0.73 + y, z], [x - 0.004, 1.06 + y, z], [x + 0.004, 1.06 + y, z], C.white); } m.use('straw'); for (const x of [-0.22, 0.22]) m.rod([x, 1.09 + y, z], [x, 1.55, 0.04], 0.006, '#cfae74', { sides: 3, ends: false }); });
  }
  m.fine(() => {
    for (const x of [-0.12, 0.12]) m.use('beam').box(x, 0.05 + (x > 0 ? 0.05 : 0), -0.1, 0.075, 0.025, 0.5, c.d, { pitch: x > 0 ? 7 : 2, bevel: 0.006 });
    m.use('post').at(0.12, 0.862, -0.22, 74, () => loft(m, [[0, 0.02, 0.07], [0.022, 0.024, 0.085], [0.036, 0.014, 0.05]], C.oak, { sides: 8 }));
    m.use('fur').ball(-0.28, 0.13, 0.22, 0.062, 0.062, 0.062, c.e, { sides: 8, rings: 5, top: shade(c.e, 0.2) }).ball(-0.17, 0.125, 0.27, 0.05, 0.05, 0.05, c.a, { sides: 8, rings: 5, top: shade(c.a, 0.2) });
    m.use('paint'); heart(m, 0, 1.6, -0.0265, 0.06, c.a); for (const s of [-1, 1]) bloom(m, s * 0.16, 1.596, -0.0265, 0.027, c.e, c.b, 5);
  });
}
