// Props of class Tiny: things on tables and shelves. Origin = middle of the base, front = -z, v = colour 0 to 2.
import { C, apple, arc, bloom, dot, front, hoop, horn, lanternHead, leaf, loft, mix, painted, shade, taper, wisp } from '../shapes.js';

/** Wooden bowl with stew and a spoon. A chip is missing in the rim */
export function bowl(m, v) {
  const c = [{ w: '#c88a48', band: C.red, food: '#d9722c', bit: '#f6cf5e', bit2: '#7fae45', spoon: '#e8c084' }, { w: '#6d4027', band: C.cream, food: '#f7efdc', bit: '#c9402f', bit2: '#c9402f', spoon: '#d59a58' }, { w: '#2b7f7a', band: C.ochre, food: '#86ab45', bit: '#dcee93', bit2: '#f6cf5e', spoon: '#c48a50' }][v];
  m.use('post').lathe(0, 0, 0, [[0, 0.062, shade(c.w, -0.2)], [0.014, 0.076], [0.028, 0.068], [0.054, 0.104], [0.084, 0.12], [0.084, 0.124, c.band], [0.106, 0.129, c.band], [0.108, 0.127, c.w], [0.13, 0.129, shade(c.w, 0.3)], [0.13, 0.115, shade(c.w, 0.3)], [0.1, 0.109, shade(c.w, -0.25)]], c.w, { sides: 14, open: true, bottom: shade(c.w, -0.4) });
  m.use('clay').disc(Array.from({ length: m.sides(12) }, (_, k) => { const a = (k / m.sides(12)) * Math.PI * 2; return [Math.sin(a) * 0.112, 0.101, Math.cos(a) * 0.112]; }), c.food);
  m.fine(() => {
    m.use('plain').box(0.05, 0.095, 0.045, 0.03, 0.016, 0.026, c.bit, { yaw: 25 }).box(-0.055, 0.095, 0.02, 0.026, 0.014, 0.03, c.bit2, { yaw: 60 }).box(-0.01, 0.094, -0.055, 0.03, 0.015, 0.022, c.bit, { yaw: -20 });
    m.use('post').box(-0.112, 0.118, 0.056, 0.03, 0.016, 0.018, shade(c.w, -0.45), { yaw: 27, bevel: 0 });
  });
  m.use('post').rod([-0.01, 0.104, 0.012], [0.112, 0.158, -0.05], 0.0085, c.spoon, { r1: 0.012, sides: 5, end: shade(c.spoon, 0.2) }).ball(-0.026, 0.1, 0.02, 0.03, 0.012, 0.024, c.spoon, { sides: 6, rings: 3 });
}

/** Clay jug: glaze runs over raw clay, one drip longer than the others */
export function teapot(m, v) {
  const c = [{ clay: '#c0673a', glaze: '#f1dfb6', dots: C.red }, { clay: '#a5674a', glaze: '#2c6f9b', dots: '#f3e4c0' }, { clay: '#7c5236', glaze: '#d69a2d', dots: '#3b6b34' }][v];
  m.use('clay').lathe(-0.015, 0, 0, [[0, 0.066, shade(c.clay, -0.2)], [0.014, 0.08], [0.05, 0.104], [0.098, 0.11], [0.1, 0.112, c.glaze], [0.14, 0.104, c.glaze], [0.182, 0.066, c.glaze], [0.2, 0.06, c.glaze], [0.226, 0.074, shade(c.glaze, 0.15)], [0.226, 0.058, shade(c.glaze, -0.2)]], c.clay, { sides: 11, open: true });
  m.disc([[-0.05, 0.193, 0.02], [0.02, 0.193, 0.02], [0.02, 0.193, -0.03], [-0.05, 0.193, -0.03]], '#3a2418');
  taper(m, -0.093, 0.198, 0, 0.02, 0.05, 0.034, 0.05, 0.034, shade(c.glaze, 0.12), { sx: -0.022 });
  m.line([[0.045, 0.21, 0], [0.105, 0.21, 0], [0.138, 0.17, 0], [0.124, 0.112, 0], [0.08, 0.084, 0]], 0.0145, c.glaze, { sides: 5 });
  m.use('post').lathe(-0.02, 0.212, 0, [[0, 0.052], [0.016, 0.05], [0.024, 0.016], [0.046, 0.018]], C.honey, { sides: 7 });
  m.use('clay').fine(() => {
    for (let k = 0; k < 4; k++) { const a = -2.75 + k * 0.7, l = [0.02, 0.034, 0.016, 0.028][k]; m.ball(-0.015 + Math.sin(a) * 0.106, 0.098 - l * 0.5, Math.cos(a) * 0.106, 0.014, l, 0.01, c.glaze, { sides: 4, rings: 3 }); }
    for (let k = 0; k < 3; k++) { const a = -2.62 - k * 0.52; m.ball(-0.015 + Math.sin(a) * 0.1, 0.146, Math.cos(a) * 0.1, 0.013, 0.013, 0.008, c.dots, { sides: 4, rings: 2 }); }
  });
}

/** Straw hat. Bent brim, one straw broken */
export function hat(m, v) {
  const c = [{ s: '#e8bd58', s2: '#c98f35', band: C.red }, { s: '#f1ddA4'.toLowerCase(), s2: '#d9b469', band: C.blue }, { s: '#7d8f45', s2: '#5c6d30', band: '#e8c36a' }][v], n = m.sides(16);
  const wave = (k) => Math.sin((k / n) * Math.PI * 4 + 0.6) * 0.014 + Math.sin((k / n) * Math.PI * 2) * 0.006, ringAt = (y, r, f = 1) => Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2; return [Math.sin(a) * r, y + wave(k) * f, Math.cos(a) * r]; });
  const rows = [ringAt(0.018, 0.09, 0.1), ringAt(0.021, 0.14, 0.7), ringAt(0.024, 0.178, 1)], up = [ringAt(0.036, 0.176, 1), ringAt(0.034, 0.138, 0.7), ringAt(0.036, 0.098, 0.1)];
  m.use('straw');
  for (let k = 0; k < n; k++) {
    const q = (k + 1) % n, t = k % 2 ? c.s : shade(c.s, -0.08);
    for (let j = 0; j < 2; j++) {
      m.quad(rows[j][q], rows[j][k], rows[j + 1][k], rows[j + 1][q], shade(c.s2, -0.2));
      m.quad(up[j][k], up[j][q], up[j + 1][q], up[j + 1][k], j ? t : c.s2, j ? t : c.s2, shade(t, -0.05), shade(t, -0.05));
    }
    m.quad(rows[2][k], rows[2][q], up[0][q], up[0][k], shade(c.s2, -0.1));
  }
  m.lathe(0, 0, 0, [[0.03, 0.1], [0.07, 0.098, shade(c.s, -0.06)], [0.132, 0.092], [0.166, 0.072, shade(c.s, 0.12)], [0.173, 0.05, shade(c.s, 0.18)], [0.161, 0.02, shade(c.s, -0.1)], [0.161, 0]], c.s, { sides: 14, vary: 0.05, open: true });
  m.use('cloth').lathe(0, 0.036, 0, [[0, 0.1025], [0.036, 0.0995]], c.band, { sides: 14, open: true });
  m.fine(() => {
    m.use('cloth').quad([0.085, 0.07, -0.056], [0.09, 0.038, -0.052], [0.142, 0.03, -0.078], [0.132, 0.05, -0.09], shade(c.band, 0.12)).quad([0.132, 0.05, -0.09], [0.142, 0.03, -0.078], [0.09, 0.038, -0.052], [0.085, 0.07, -0.056], shade(c.band, -0.2));
    if (v === 2) leaf(m.use('leaf'), [-0.03, 0.055, -0.1], [-0.09, 0.172, -0.06], 0.016, '#c9503a', 0.01);
    else { m.use('plain').ball(-0.045, 0.062, -0.1, 0.022, 0.022, 0.014, v ? C.red : C.white, { sides: 6, rings: 3 }).ball(-0.045, 0.062, -0.112, 0.009, 0.009, 0.007, C.ochre, { sides: 5, rings: 2 }); leaf(m.use('leaf'), [-0.045, 0.055, -0.1], [-0.095, 0.05, -0.092], 0.012, C.leaf, 0.006); }
    m.use('straw');
    wisp(m, [0.03, 0.03, 0.17], [0.05, 0.052, 0.178], 0.004, c.s);
    wisp(m, [-0.14, 0.03, 0.1], [-0.15, 0.056, 0.098], 0.004, c.s);
  });
}

/** Oil lantern with a warm flame. The ring hangs to one side */
export function lantern(m, v) {
  lanternHead(m, 0.3, 0.112, [C.iron, '#a83a2a', '#2f7468'][v], ['#ffc765', '#ffc765', '#ffd98a'][v], { ring: false, sides: 10 });
  m.use('metal').line(arc(0.006, 0.292, 0, 0.044, -8, 188, 6), 0.0065, [C.brass, C.iron, C.brass][v], { sides: 4 });
  m.fine(() => { m.box(0, 0.012, -0.108, 0.05, 0.022, 0.018, C.brass, { bevel: 0 }).rod([0.052, 0.04, -0.088], [0.075, 0.04, -0.112], 0.007, C.brass, { sides: 4 }); });
}

/** Bread loaf with three cuts and flour on top. One end is torn off */
export function loaf(m, v) {
  const c = [{ s: '#c97b2e', d: '#8a4a1c', f: '#f3d9a0' }, { s: '#7a4a2a', d: '#4d2c18', f: '#d9b98a' }, { s: '#e6b863', d: '#b57a30', f: '#fff0cf' }][v], sq = 0.62;
  m.use('clay').lathe(0, 0, 0, [[0, 0.135, c.d], [0.02, 0.16, c.d], [0.055, 0.168], [0.095, 0.146], [0.122, 0.096, shade(c.s, 0.14)], [0.134, 0.04, shade(c.s, 0.2)], [0.136, 0]], c.s, { sides: 14, squash: sq });
  const top = (x, z) => { const q = Math.hypot(x, z / sq) / 0.168; return 0.136 - 0.075 * q ** 2.6; };
  for (let k = 0; k < 3; k++) {
    const x = (k - 1) * 0.082, pts = [-1, -0.35, 0.35, 1].map((t) => { const px = x + t * 0.026, pz = -t * 0.066 * (k === 1 ? 1.15 : 0.95); return [px, top(px, pz) - 0.003, pz]; });
    m.use('paper').line(pts, 0.0125, c.f, { sides: 5 });
  }
  m.fine(() => {
    m.use('paper').ball(0.142, 0.052, -0.02, 0.022, 0.034, 0.05, c.f, { sides: 6, rings: 4, jitter: 0.12 });
    for (let k = 0; k < 7; k++) { const a = k * 2.4, r = 0.03 + 0.012 * k, x = Math.cos(a) * r * 1.2, z = Math.sin(a) * r * 0.6; m.box(x, top(x, z) - 0.002, z, 0.012, 0.005, 0.009, v === 2 ? '#4a3a2a' : C.white, { yaw: k * 40, bevel: 0 }); }
  });
}

/** Carved goat with a bell. One horn is shorter */
export function statue(m, v) {
  const c = [{ w: '#c58a4c', h: '#6e4128', base: C.red, k: C.brass }, { w: '#54382a', h: '#dfa63e', base: C.ochre, k: C.brass }, { w: '#efe2c4', h: '#8a6a4a', base: C.blue, k: C.red }][v];
  m.use('paint').lathe(0, 0, 0.004, [[0, 0.104], [0.024, 0.1], [0.032, 0.09, shade(c.base, 0.25)]], c.base, { sides: 10, flat: true });
  m.use('post');
  loft(m, [[0.03, 0.074, 0.07, 0, 0.022], [0.075, 0.084, 0.078, 0, 0.02], [0.13, 0.066, 0.062, 0, 0.008], [0.185, 0.047, 0.044, 0, -0.006], [0.222, 0.04, 0.036, 0, -0.012]], c.w, { sides: 8, pow: 2.6, flat: true, turn: 0.5, bottom: C.dark });
  for (const s of [-1, 1]) {
    horn(m, [[s * 0.034, 0.15, -0.032], [s * 0.042, 0.032, -0.068]], 0.027, 0.018, c.w, shade(c.w, -0.3), 5);
    horn(m, [[s * 0.02, 0.262, 0], [s * 0.042, 0.306, 0.014], ...(s > 0 ? [[s * 0.108, 0.338, 0.04]] : [[s * 0.088, 0.346, 0.034]])], 0.018, 0.008, c.h, shade(c.h, 0.2), 5);
    taper(m.use('post'), s * 0.056, 0.234, -0.004, 0.05, 0.016, 0.012, 0.036, 0.01, shade(c.w, 0.08), { sx: s * 0.008 });
    m.use('plain').box(s * 0.027, 0.238, -0.052, 0.01, 0.014, 0.014, '#20160f', { bevel: 0 });
    m.use('post');
  }
  m.at(0, 0.246, 0.006, { pitch: -112 }, () => loft(m, [[-0.014, 0.034, 0.03], [0.03, 0.037, 0.034], [0.074, 0.025, 0.024], [0.092, 0.017, 0.015]], shade(c.w, 0.06), { sides: 8, pow: 2.6, flat: true, turn: 0.5 }));
  taper(m, 0, 0.158, -0.072, 0.008, 0.008, 0.046, 0.026, 0.02, shade(c.w, -0.25));
  m.use('metal').lathe(0, 0.172, -0.004, [[0, 0.053], [0.013, 0.051]], c.base, { sides: 8, open: true }).ball(0, 0.158, -0.058, 0.014, 0.015, 0.013, c.k, { sides: 5, rings: 3 });
}

function book(m, x, y, z, w, h, d, yaw, color, gold = '#e6bd5c') {
  m.at(x, y, z, yaw, () => {
    const t = Math.min(0.009, h * 0.2);
    m.use('cloth').box(0, 0, 0, w, t, d, shade(color, -0.08), { bevel: 0 }).box(0, h - t, 0, w, t, d, color, { top: shade(color, 0.1), bevel: 0 }).box(0, t, -d / 2 + 0.008, w, h - 2 * t, 0.016, shade(color, 0.06), { bevel: 0 });
    m.use('paper').box(0, t, 0.006, w - 0.018, h - 2 * t, d - 0.03, '#f3e3bd', { bevel: 0 });
    m.fine(() => { m.use('metal'); for (const s of [-0.36, 0.36]) m.quad([s * w + 0.008, t, -d / 2 - 0.0012], [s * w - 0.008, t, -d / 2 - 0.0012], [s * w - 0.008, h - t, -d / 2 - 0.0012], [s * w + 0.008, h - t, -d / 2 - 0.0012], gold); });
  });
}
/** Four old books, badly stacked, with a ribbon */
export function books(m, v) {
  const c = [[C.red, '#7c4a28', C.ochre, C.teal], [C.blue, '#3f6a4f', '#8c9aa0', C.cream], ['#4c7a35', '#b9762f', '#6b2f3c', '#c9b27a']][v];
  book(m, 0.004, 0, 0.002, 0.284, 0.062, 0.226, 2, c[0]);
  book(m, -0.012, 0.062, -0.004, 0.252, 0.044, 0.2, -8, c[1]);
  book(m, 0.014, 0.106, 0.004, 0.262, 0.056, 0.204, 6, c[2]);
  book(m, -0.006, 0.162, 0, 0.226, 0.048, 0.174, -14, c[3]);
  m.fine(() => {
    m.use('cloth').quad([0.04, 0.128, -0.1], [0.022, 0.128, -0.101], [0.026, 0.076, -0.113], [0.042, 0.07, -0.112], C.red).quad([0.042, 0.07, -0.112], [0.026, 0.076, -0.113], [0.022, 0.128, -0.101], [0.04, 0.128, -0.1], C.red);
    m.at(-0.006, 0.2105, 0, -14, () => m.use('metal').box(0, 0, 0, 0.07, 0.003, 0.07, '#e6bd5c', { yaw: 45, bevel: 0 }));
  });
}

/** Cabbage: thick round leaves with pale ribs, one leaf hangs down */
export function cabbage(m, v) {
  const c = [{ g: '#8cc054', o: '#4a8f3c', rib: '#dcebae' }, { g: '#a4528a', o: '#6d3366', rib: '#f0c4d8' }, { g: '#e2e07c', o: '#9fb846', rib: '#fdf9d2' }][v], n = m.detail ? 5 : 6;
  m.use('leaf').ball(0, 0.142, 0, 0.108, 0.114, 0.108, c.g, { sides: 9, rings: 6, top: shade(c.g, 0.3), bottom: shade(c.g, -0.25) });
  for (let row = 0; row < (m.detail ? 1 : 2); row++)
    for (let k = 0; k < n; k++) {
      const a = ((k + row * 0.5) / n) * Math.PI * 2 + (row ? 0 : 0.2), low = !row && k === 2 ? 1 : 0, wide = row ? 0.62 : 0.74, col = m.vary(row ? mix(c.g, c.o, 0.4) : c.o, 0.08);
      // u across, w from the stalk up. The leaf lies on a ball and rolls outwards at its edge.
      const P = (u, w) => {
        const q = (u - 0.5) * 2, b = a + q * wide * (0.35 + 0.75 * Math.sin(Math.PI * (0.06 + w * 0.6))), t = 0.3 + w * (row ? 1.75 : 1.3), roll = row ? 0.012 * w ** 3 : 0.02 * w ** 2.4;
        const r = (row ? 0.119 : 0.124) * Math.sin(t) + roll + 0.007 * (1 - q * q) + low * w * w * 0.006, y = 0.128 - (row ? 0.121 : 0.124) * Math.cos(t) - q * q * w * 0.038 - low * w * w * 0.07;
        return [Math.sin(b) * r, Math.max(0.004, y), Math.cos(b) * r];
      };
      m.sheet(4, 2, P, (u, w) => (u === 0.5 ? mix(c.rib, col, w * 0.55) : shade(col, w * 0.24 - 0.06)), { both: !row && k % 2 === 0 });
    }
}
