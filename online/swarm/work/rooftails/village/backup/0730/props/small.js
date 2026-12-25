// Props of class Small: things that stand on the floor and reach a cat's shoulders. Origin = middle of the base, front = -z, v = colour 0 to 2.
import { C, TAU, apple, arc, bloom, dot, fleece, folk, front, heart, hoop, horn, leaf, loft, mix, painted, shade, staves, stud, taper, wicker, wisp } from '../shapes.js';

/** Milking stool with three splayed legs. Their ends show in the seat */
export function stool(m, v) {
  const c = [{ s: C.honey, l: C.oak, e: C.cut }, { s: '#b23c2c', l: '#7d4a2c', e: '#e8b56c' }, { s: '#58885a', l: '#6a4630', e: '#e2b878' }][v];
  m.use('plank').lathe(0, 0.32, 0, [[0, 0.15, shade(c.s, -0.3)], [0.02, 0.176], [0.066, 0.18], [0.094, 0.166, shade(c.s, 0.2)], [0.1, 0.15, shade(c.s, 0.12)]], c.s, { sides: 14, bottom: shade(c.s, -0.4), top: shade(c.s, 0.08) });
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * TAU + Math.PI, s = Math.sin(a), q = Math.cos(a);
    m.use('post').rod([s * 0.156, 0, q * 0.156], [s * 0.098, 0.33, q * 0.098], 0.021, c.l, { r1: 0.029, sides: 7, end: c.e });
    m.fine(() => m.use('plain').rod([s * 0.098, 0.418, q * 0.098], [s * 0.098, 0.4225, q * 0.098], 0.024, c.e, { sides: 7 }));
  }
  const p = Array.from({ length: 3 }, (_, k) => { const a = (k / 3) * TAU + Math.PI; return [Math.sin(a) * 0.136, 0.13, Math.cos(a) * 0.136]; });
  m.use('beam').rod(p[0], p[1], 0.013, c.l, { sides: 5, ends: false }).rod(p[1], p[2], 0.013, c.l, { sides: 5, ends: false }).rod(p[2], p[0], 0.013, c.l, { sides: 5, ends: false });
  m.fine(() => { // three carved dots and a crack
    m.use('plain');
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; m.rod([Math.sin(a) * 0.03, 0.419, Math.cos(a) * 0.03], [Math.sin(a) * 0.03, 0.4215, Math.cos(a) * 0.03], 0.012, shade(c.s, -0.5), { sides: 5 }); }
    m.box(0.11, 0.4185, 0.02, 0.07, 0.003, 0.007, shade(c.s, -0.55), { yaw: 14, bevel: 0 });
  });
}

/** Wicker basket. What lies in it goes with the colour: cloth, wool, eggs. One rod stands out of the rim */
export function basket(m, v) {
  const c = [C.straw2, '#8a5a34', '#dcc08a'][v];
  wicker(m, 0.012, 0.222, 0.15, 0.196, c, { rows: 6, sides: 14 });
  m.use('straw').lathe(0, 0, 0, [[0, 0.15, shade(c, -0.4)], [0.016, 0.162, shade(c, -0.25)]], c, { sides: 14, bottom: shade(c, -0.5) });
  m.lathe(0, 0.222, 0, [[0, 0.202, shade(c, -0.2)], [0.016, 0.216], [0.034, 0.21, shade(c, 0.22)], [0.03, 0.184, shade(c, -0.1)], [0.012, 0.18, shade(c, -0.4)]], c, { sides: 14, vary: 0.12, open: true });
  for (const s of [-0.012, 0.012]) m.line(arc(0, 0.226, s, 0.202, 0, 180, m.detail ? 4 : 8, 'xy', 0.62), 0.0105, s < 0 ? c : shade(c, 0.16), { sides: 4 });
  if (v === 0) { // checked cloth over apples
    m.use('cloth').sheet(6, 6, (a, b) => { const x = (a - 0.5) * 0.36, z = (0.5 - b) * 0.36, r = Math.hypot(x, z), k = r > 0.175 ? 0.175 / r : 1; return [x * k, 0.244 + 0.034 * Math.cos(x * 11) * Math.cos(z * 9) - r * 0.06 + Math.sin(a * 9 + b * 4) * 0.005, z * k]; }, (a, b) => ((Math.floor(a * 6.01) + Math.floor(b * 6.01)) % 2 ? C.red : C.white), { both: false });
    m.quad([0.03, 0.244, -0.176], [-0.07, 0.244, -0.166], [-0.06, 0.13, -0.206], [0.05, 0.12, -0.208], C.white, C.red, C.red, C.white);
  } else if (v === 1) for (const [x, z, r, col] of [[-0.075, -0.05, 0.078, C.wool], [0.078, -0.06, 0.074, '#3f7f94'], [0.01, 0.082, 0.082, C.red]]) {
    m.use('fur').ball(x, 0.225, z, r, r, r, col, { sides: 8, rings: 5, top: shade(col, 0.2) });
    m.fine(() => m.rod([x - r * 0.72, 0.232, z - r * 0.62], [x + r * 0.5, 0.282, z - r * 0.62], 0.007, shade(col, -0.2), { sides: 3, ends: false }));
  } else {
    m.use('straw').lathe(0, 0.196, 0, [[0, 0.184], [0.02, 0.1], [0.026, 0]], C.straw, { sides: 12, vary: 0.2, open: true });
    for (const [x, z, a] of [[-0.07, -0.06, 0], [0.03, -0.085, 1], [0.085, 0.03, 0], [-0.02, 0.05, 1], [0.0, 0.0, 0]]) m.use('clay').ball(x, 0.238, z, 0.039, 0.046, 0.039, a ? '#f6ead0' : '#d9a273', { sides: 6, rings: 4, top: '#fff6e0' });
  }
  m.fine(() => { m.use('straw'); wisp(m, [0.2, 0.236, -0.06], [0.216, 0.31, -0.07], 0.006, shade(c, 0.2)); });
}

/** Wooden pail with an iron band and a rope handle leaning to one side */
export function bucket(m, v) {
  const c = [{ w: C.honey, i: C.iron, in: '#4aa3b8', f: 'water' }, { w: '#a83a2c', i: '#434a55', in: C.white, f: 'clay' }, { w: '#6f8c93', i: C.copper, in: '#4aa3b8', f: 'water' }][v];
  staves(m, [[0, 0.126], [0.28, 0.166]], c.w, { sides: 11 });
  m.use('post').lathe(0, 0.28, 0, [[0, 0.166], [0.006, 0.164, shade(c.w, 0.3)], [0.006, 0.142, shade(c.w, 0.2)], [-0.06, 0.134, shade(c.w, -0.45)]], c.w, { sides: 11, open: true, flat: true });
  m.use(c.f).disc(Array.from({ length: m.sides(11) }, (_, k) => { const a = (k / m.sides(11)) * TAU; return [Math.sin(a) * 0.138, 0.244, Math.cos(a) * 0.138]; }), c.in);
  m.use('metal');
  hoop(m, 0.045, 0.13, 0.03, 0.006, c.i, { sides: 11, r1: 0.134 });
  hoop(m, 0.216, 0.155, 0.03, 0.006, c.i, { sides: 11, r1: 0.159 });
  for (const s of [-1, 1]) {
    m.use('post').box(s * 0.156, 0.262, 0, 0.022, 0.082, 0.062, shade(c.w, 0.12), { roll: -s * 6 });
    m.fine(() => m.use('metal').rod([s * 0.14, 0.318, 0], [s * 0.18, 0.318, 0], 0.011, c.i, { sides: 5 }));
  }
  m.use('straw').line([[-0.158, 0.318, 0], [-0.14, 0.352, -0.03], [-0.07, 0.373, -0.055], [0.07, 0.373, -0.055], [0.14, 0.352, -0.03], [0.158, 0.318, 0]], 0.0105, '#cfae74', { sides: 5 });
  m.fine(() => m.use('clay').ball(0.02, 0.246, -0.04, 0.05, 0.003, 0.02, shade(c.in, 0.5), { sides: 6, rings: 2 }));
}

/** Sheepskin in a low willow ring. Somebody slept here: there is a dent */
export function catbed(m, v) {
  const c = [{ f: '#f6ecd8', w: C.straw2, k: C.red }, { f: '#8a6248', w: '#7a4e30', k: C.ochre }, { f: '#a9a6a4', w: '#c9ab74', k: C.teal }][v];
  wicker(m, 0, 0.1, 0.262, 0.274, c.w, { rows: 3, sides: 16, belly: 0.006 });
  m.use('fur').lathe(0, 0, 0, [[0.098, 0.27, shade(c.f, -0.25)], [0.112, 0.2, shade(c.f, -0.05)], [0.092, 0.1, shade(c.f, 0.02)], [0.086, 0]], c.f, { sides: 14, open: true, vary: 0.06 });
  const n = m.detail ? 7 : 11;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU, s = (m.detail ? 0.092 : 0.078) * m.rand(0.9, 1.1), gap = !m.detail && k === 0, col = m.vary(c.f, 0.06);
    if (gap) continue; // the way in
    m.ball(Math.sin(a + Math.PI) * 0.206, 0.112, Math.cos(a + Math.PI) * 0.206, s, s * 1.04, s, col, { sides: 7, rings: 4, jitter: 0.16, top: shade(col, 0.14), bottom: shade(col, -0.3) });
  }
  m.fine(() => {
    m.use('cloth').quad([-0.05, 0.104, -0.272], [-0.13, 0.104, -0.244], [-0.142, 0.03, -0.248], [-0.054, 0.026, -0.283], c.k).quad([-0.054, 0.026, -0.283], [-0.142, 0.03, -0.248], [-0.13, 0.104, -0.244], [-0.05, 0.104, -0.272], c.k);
    m.use('fur').ball(0.05, 0.096, 0.03, 0.08, 0.026, 0.06, shade(c.f, 0.1), { sides: 6, rings: 3, jitter: 0.2 }).ball(-0.06, 0.094, -0.05, 0.06, 0.022, 0.05, c.f, { sides: 6, rings: 3, jitter: 0.2 });
  });
}

/** Geranium in a clay pot. The pot is cracked */
export function plant(m, v) {
  const c = [{ p: '#c0643a', f: '#d8372c', f2: '#f2664a' }, { p: '#34668f', f: '#f6efe0', f2: '#ffd9de' }, { p: '#e9d5a8', f: '#df5f8f', f2: '#f59ab8' }][v];
  m.use('clay').lathe(0, 0, 0, [[0, 0.098, shade(c.p, -0.2)], [0.13, 0.134], [0.134, 0.152], [0.182, 0.158, shade(c.p, 0.12)], [0.184, 0.136, shade(c.p, 0.18)], [0.168, 0.132, C.dark], [0.17, 0, '#4a2f20']], c.p, { sides: 12, open: true, bottom: shade(c.p, -0.4) });
  m.use('leaf');
  const blobs = m.detail ? [[0, 0.3, 0, 0.16]] : [[-0.07, 0.268, -0.05, 0.106], [0.078, 0.262, -0.04, 0.102], [0.004, 0.258, 0.086, 0.108], [0, 0.342, 0, 0.102]];
  blobs.forEach(([x, y, z, r], k) => { const g = k % 2 ? C.leaf : C.leaf2; m.ball(x, y, z, r, r * 0.86, r, g, { sides: 7, rings: 5, jitter: 0.13, top: shade(g, 0.25), bottom: shade(g, -0.4) }); });
  m.fine(() => { for (let k = 0; k < 6; k++) { const a = k * 1.1 + 0.3, s = Math.sin(a), q = Math.cos(a); leaf(m.use('leaf'), [s * 0.1, 0.2, q * 0.1], [s * 0.192, 0.176 + (k % 3) * 0.03, q * 0.192], 0.04, k % 2 ? C.leaf : C.leaf2, 0.03); } });
  const heads = [[-0.1, 0.4, -0.09, 0.056], [0.098, 0.39, -0.1, 0.054], [0.01, 0.482, -0.03, 0.064], [-0.085, 0.42, 0.09, 0.052], [0.11, 0.42, 0.07, 0.05], [0, 0.35, -0.152, 0.044]];
  heads.slice(0, m.detail ? 4 : 6).forEach(([x, y, z, r], k) => {
    m.fine(() => m.use('leaf').rod([x * 0.5, y - 0.14, z * 0.5], [x, y, z], 0.007, C.leaf, { sides: 3, ends: false }));
    m.use('plain').ball(x, y, z, r, r * 0.8, r, k % 2 ? c.f2 : c.f, { sides: 6, rings: 4, jitter: 0.16, top: shade(k % 2 ? c.f2 : c.f, 0.25), bottom: shade(c.f, -0.3) });
  });
  m.fine(() => m.use('plain').line([[0.03, 0.18, -0.159], [0.012, 0.142, -0.152], [0.026, 0.11, -0.133], [0.004, 0.07, -0.122]], 0.0035, shade(c.p, -0.6), { sides: 3 }));
}

/** Straw beehive on a plank. Two bees come home */
export function cone(m, v) {
  const c = [{ s: '#e2b048', b: C.oak }, { s: '#a86a34', b: '#58331f' }, { s: '#efdcaa', b: '#3b7a72' }][v], coils = m.detail ? 3 : 7, prof = [];
  const R = (t) => 0.172 * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.18) / 0.86) ** 2.1));
  for (let j = 0; j < coils; j++) { const t = j / coils, q = (j + 0.5) / coils, r = R(t), y = 0.05 + t * 0.4; prof.push([y, r - 0.006, shade(c.s, -0.28)], [0.05 + q * 0.4, R(q) + 0.012, shade(c.s, 0.1)]); }
  prof.push([0.45, 0.05, shade(c.s, -0.1)], [0.462, 0]);
  m.use('plank').lathe(0, 0, 0, [[0, 0.176, shade(c.b, -0.2)], [0.036, 0.186], [0.044, 0.18, shade(c.b, 0.25)]], c.b, { sides: 10, flat: true });
  m.use('straw').lathe(0, 0, 0, prof, c.s, { sides: 14, open: true, vary: 0.06 });
  m.line(arc(0, 0.45, 0, 0.034, 0, 180, m.detail ? 3 : 5), 0.0105, shade(c.s, -0.12), { sides: 4 });
  m.use('plain').ball(0, 0.094, -0.158, 0.04, 0.034, 0.026, '#2a1a12', { sides: 8, rings: 4 });
  m.use('post').box(0, 0.045, -0.176, 0.11, 0.012, 0.026, shade(c.b, 0.2), { bevel: 0 });
  m.fine(() => {
    for (const [x, y, z, a] of [[0.062, 0.136, -0.166, 30], [-0.075, 0.19, -0.162, -40]]) m.at(x, y, z, a, () => { m.use('plain').ball(0, 0, 0, 0.012, 0.011, 0.02, '#e8b030', { sides: 5, rings: 3 }).box(0, -0.011, 0.002, 0.026, 0.023, 0.007, '#2a1a12', { bevel: 0 }); wisp(m, [0.006, 0.01, 0], [0.03, 0.022, 0.008], 0.008, '#ffffff'); wisp(m, [-0.006, 0.01, 0], [-0.03, 0.022, 0.008], 0.008, '#ffffff'); });
    m.use('straw'); wisp(m, [0.13, 0.27, -0.1], [0.176, 0.296, -0.12], 0.005, shade(c.s, 0.2)); wisp(m, [-0.15, 0.12, 0.09], [-0.186, 0.146, 0.1], 0.005, shade(c.s, 0.2));
  });
}

/** Flour sack, slumped, tied with a rope, a patch on the side and a stamp in front */
export function sack(m, v) {
  const c = [{ s: '#ecdcb4', p: C.blue, r: '#b98a4a' }, { s: '#b0834e', p: C.red, r: '#6a4630' }, { s: '#7f98a0', p: C.cream, r: '#e0c080' }][v], fold = (a, t, k) => (k % 2 ? 0.035 : -0.03) * Math.min(1, t * 2.2) + Math.sin(a * 2 + 1) * 0.03 * (1 - t);
  m.use('cloth');
  loft(m, [[0, 0.17, 0.142, 0, 0, shade(c.s, -0.25)], [0.03, 0.212, 0.176, 0, 0, shade(c.s, -0.1)], [0.13, 0.224, 0.186, 0.004, 0], [0.24, 0.208, 0.168, 0.004, 0.004], [0.32, 0.17, 0.134, -0.004, 0.006], [0.378, 0.1, 0.08, -0.012, 0.004], [0.402, 0.05, 0.044, -0.014, 0, shade(c.s, -0.2)], [0.43, 0.062, 0.054, -0.014, -0.004], [0.486, 0.108, 0.086, -0.024, -0.01, shade(c.s, 0.2)], [0.468, 0.03, 0.026, -0.018, -0.006, shade(c.s, -0.4)]], c.s, { sides: 14, pow: 2.5, bump: fold });
  m.use('straw').lathe(-0.014, 0.394, 0, [[0, 0.056], [0.01, 0.066], [0.022, 0.056]], c.r, { sides: 9, squash: 0.88, open: true });
  m.fine(() => {
    m.use('straw').line([[-0.04, 0.4, -0.05], [-0.07, 0.36, -0.105], [-0.074, 0.31, -0.142]], 0.007, c.r, { sides: 4 });
    const prof = [[0, 0.142], [0.03, 0.176], [0.13, 0.186], [0.24, 0.168], [0.32, 0.134]], rz = (y) => { for (let k = 1; k < prof.length; k++) if (y <= prof[k][0]) return prof[k - 1][1] + ((prof[k][1] - prof[k - 1][1]) * (y - prof[k - 1][0])) / (prof[k][0] - prof[k - 1][0]); return 0.13; };
    m.use('cloth');
    const P = (x, y) => [x, y, -rz(y) * 1.036 - 0.003 + Math.abs(x) * 0.17], L = (ax, ay, bx, by, w) => { const l = Math.hypot(bx - ax, by - ay), nx = (-(by - ay) / l) * w, ny = ((bx - ax) / l) * w, mx = (ax + bx) / 2, my = (ay + by) / 2; m.quad(P(mx + nx, my + ny), P(bx, by), P(mx - nx, my - ny), P(ax, ay), c.p); };
    L(0, 0.07, 0, 0.29, 0.008); // an ear of grain
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) L(0, 0.115 + k * 0.037, s * 0.052, 0.158 + k * 0.037, 0.014);
    m.at(0.19, 0.085, -0.075, { yaw: -62, pitch: 4 }, () => m.box(0, 0, 0, 0.1, 0.09, 0.03, mix(c.s, c.p, 0.6), { roll: 9, bevel: 0 }));
  });
}

function boot(m, c, v) {
  const s = c.s;
  m.use('cloth');
  // foot, toes to -z
  loft(m, [[0.022, 0.058, 0.122, 0, -0.03, shade(s, -0.12)], [0.05, 0.062, 0.128, 0, -0.03], [0.085, 0.055, 0.112, 0, -0.026], [0.112, 0.046, 0.07, 0, 0.01, shade(s, 0.1)]], s, { sides: 10, pow: 2.3 });
  loft(m, [[0.08, 0.05, 0.062, 0, 0.034], [0.14, 0.051, 0.055, 0, 0.042], [0.2, 0.06, 0.062, 0, 0.044], [0.235, 0.066, 0.068, 0, 0.044]], s, { sides: 10, open: true });
  m.use(v === 2 ? 'fur' : 'cloth').lathe(0, 0.222, 0.044, [[0, 0.066, shade(c.k, -0.2)], [0.012, 0.079], [0.052, 0.082, c.k], [0.06, 0.07, shade(c.k, 0.25)], [0.03, 0.052, '#20140e'], [0.02, 0, '#20140e']], c.k, { sides: 10, open: true, vary: v === 2 ? 0.12 : 0 });
  m.use('post');
  loft(m, [[0, 0.06, 0.128, 0, -0.03], [0.026, 0.066, 0.135, 0, -0.03, shade(c.sole, 0.15)]], c.sole, { sides: 10, pow: 2.3, bottom: shade(c.sole, -0.3) });
  m.fine(() => {
    m.box(0, -0.0, 0.07, 0.1, 0.03, 0.06, shade(c.sole, -0.25), { bevel: 0 });
    m.use('straw');
    for (let k = 0; k < 3; k++) m.rod([-0.032, 0.104 + k * 0.034, [-0.03, -0.014, -0.012][k]], [0.032, 0.11 + k * 0.034, [-0.028, -0.012, -0.01][k]], 0.0065, c.l, { sides: 4 });
    m.use('metal').box(0.056, 0.13, 0.02, 0.012, 0.022, 0.022, C.brass, { bevel: 0 });
  });
}
/** Leather boots. The right one has fallen a little outwards */
export function boots(m, v) {
  const c = [{ s: '#9a5a32', k: '#c78a4e', sole: '#4a2c1c', l: '#f0d9a6' }, { s: '#3d4450', k: '#8c2f28', sole: '#20222a', l: '#d9a73c' }, { s: '#6d3527', k: '#f0e4cc', sole: '#3a2015', l: '#f0d9a6' }][v];
  m.at(-0.084, 0, 0.012, 7, () => boot(m, c, v));
  m.at(0.083, 0, -0.012, { yaw: -11, roll: 0 }, () => boot(m, c, v));
}

/** Butter churn with its plunger. Butter ran down the lid */
export function fan(m, v) {
  const c = [{ w: C.honey, i: C.iron, l: C.oak }, { w: '#efe3c6', i: '#35618f', l: '#8a5a34' }, { w: '#8c4a2c', i: C.brass, l: '#d9a35c' }][v], T = m.detail ? 1 : 0;
  staves(m, [[0, 0.158], [0.42, 0.112]], c.w, { sides: 12 });
  m.use('metal');
  for (const [y, r] of [[0.05, 0.1525], [0.22, 0.134], [0.38, 0.1165]]) hoop(m, y, r, 0.028, 0.006, c.i, { sides: 12, r1: r - 0.003 });
  m.use('plank').lathe(0, 0.412, 0, [[0, 0.118], [0.004, 0.132], [0.034, 0.132, shade(c.l, 0.12)], [0.04, 0.12, shade(c.l, 0.24)]], c.l, { sides: 12 });
  m.lathe(0, 0.45, 0, [[0, 0.044], [0.026, 0.036]], c.l, { sides: 8 });
  m.use('post').rod([0, 0.44, 0], [0.012, 0.6, 0.006], 0.0125, C.pale, { sides: 6 }).rod([-0.062, 0.588, 0.006], [0.084, 0.6, 0.006], 0.0155, C.pale, { sides: 6, end: C.cut });
  if (!T) {
    m.use('clay').ball(0.052, 0.452, -0.05, 0.05, 0.014, 0.036, '#f7e08a', { sides: 7, rings: 3 }).ball(0.062, 0.424, -0.116, 0.017, 0.04, 0.012, '#f7e08a', { sides: 5, rings: 4 }).ball(0.094, 0.43, -0.094, 0.012, 0.026, 0.01, '#f3d874', { sides: 5, rings: 3 });
    heart(m.use('paint'), 0, 0.3, -0.1335, 0.064, v === 1 ? C.red : v ? C.cream : C.red);
    for (const s of [-1, 1]) m.use('post').box(s * 0.15, 0.13, 0, 0.026, 0.05, 0.07, shade(c.l, 0.1));
  }
}

/** Accordion, half pulled out, one key missing */
export function radio(m, v) {
  const c = [{ b: '#b8322a', f: '#e9d5a2', g: C.brass }, { b: '#24716f', f: '#d9b05a', g: '#e9d5a2' }, { b: '#33302f', f: '#c33a34', g: C.brass }][v];
  for (const s of [-1, 1]) {
    const x = s * 0.187, w = s > 0 ? 0.116 : 0.104;
    m.use('paint').box(x, 0, 0, w, 0.3, 0.22, c.b, { top: shade(c.b, 0.12), bevel: 0.02 });
    m.use('metal');
    for (const y of [0.018, 0.27]) m.box(x, y, 0, w + 0.008, 0.014, 0.226, c.g, { bevel: 0 });
    m.fine(() => { bloom(m.use('paint'), x - s * 0.012, 0.2, -0.1125, 0.036, c.g, s > 0 ? c.b : C.white, 6); });
  }
  // bellows
  const n = m.detail ? 3 : 6, w = 0.27 / n;
  m.use('paper');
  for (let k = 0; k < n; k++) {
    const x0 = -0.137 + k * w, xm = x0 + w / 2, x1 = x0 + w, R = (x, h, d) => [[x, h, d], [x, h, -d], [x, 0.014 + (0.28 - h), -d], [x, 0.014 + (0.28 - h), d]], a = R(x0, 0.252, 0.088), b = R(xm, 0.284, 0.112), e = R(x1, 0.252, 0.088), lift = Math.sin(((k + 0.5) / n) * Math.PI) * 0.02;
    for (const q of [b]) for (const p of q) p[1] += p[1] > 0.1 ? lift : 0;
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      m.quad(a[j], a[i], b[i], b[j], shade(c.f, -0.3), shade(c.f, -0.3), c.f, c.f);
      m.quad(b[j], b[i], e[i], e[j], c.f, c.f, shade(c.f, -0.3), shade(c.f, -0.3));
    }
  }
  m.fine(() => {
    m.use('plastic').box(0.187, 0.05, -0.116, 0.074, 0.106, 0.014, '#2a2320', { bevel: 0 });
    for (let k = 0; k < 6; k++) if (k !== 4) m.box(0.187 + (k - 2.5) * 0.0118, 0.055, -0.126, 0.0098, 0.096 - (k % 2) * 0.03, 0.01, '#fdf3dc', { bevel: 0 });
    for (let k = 0; k < 6; k++) m.use('plastic').ball(-0.187 + ((k % 3) - 1) * 0.027, 0.06 + Math.floor(k / 3) * 0.034, -0.112, 0.009, 0.009, 0.008, '#fdf3dc', { sides: 5, rings: 2 });
    m.use('cloth').line([[-0.2, 0.296, 0.05], [-0.187, 0.318, 0], [-0.2, 0.296, -0.05]], 0.009, C.oak, { sides: 4 });
  });
}
