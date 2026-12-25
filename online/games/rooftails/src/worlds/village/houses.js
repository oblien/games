// The six houses, outside and inside. Walls stand exactly where the collision of the rooms is, decoration lies flat on them or hangs above 2 m.
import { C, TAU, bloom, dot, folk, front, heart, horn, hoop, mix, painted, rim, shade, stud, taper, wheel, wisp } from './shapes.js';
import { arc, around, board, boardGable, braid, casing, chandelier, doorLeaf, face, flowerBox, hearth, herbs, logsH, masonry, onWall, pan, picture, planksV, plaster, plate, roof, rug, shutterLeaves, strut, STONES, WARM } from './building.js';
import { flagstones } from './terrain.js';
import { ivy, noise } from './nature.js';

const SIDES = ['n', 's', 'e', 'w'];
const TILES = ['#b8402a', '#c4533a', '#a63a2c', '#cc6644', '#9c3a30'], SLATE = ['#5b5f78', '#6a6f86', '#4f5570', '#74788c', '#5f6a78'], SHINGLE = ['#8a6a4c', '#9a7a58', '#7a5c42', '#a88a66', '#86705a'], THATCH = ['#c9a052', '#d8b468', '#b88f48', '#cfae62'];

/** What every house has: outer and inner faces, lining of the openings, floor under the doors */
function shell(m, r, o) {
  const h = r.h ?? 2.9, H = h + 0.2, base = o.base ?? 0.6;
  for (const side of SIDES) {
    onWall(m, r, side, false, ({ len, opens }) => {
      if (base) around(len, -0.1, base, opens, (a, b, y0, y1) => masonry(m, a, b, y0, y1, { palette: o.stones ?? STONES, moss: o.moss ?? 0.24, deep: 0.034 }));
      around(len, base, H, opens, (a, b, y0, y1) => o.outer(m, a, b, y0, y1));
      if (o.frame) timber(m, len, base, H, opens, o.frame, o.braces);
      const free = (a, b) => a > -len / 2 + 0.05 && b < len / 2 - 0.05 && !opens.some((q) => b > q.a - 0.08 && a < q.b + 0.08);
      for (const q of opens) {
        casing(m, q, r.t, o.trim);
        if (q.kind === 'window') { if (o.shutters) shutterLeaves(m, q, o.shutters, o.heart ?? C.cream, free); if (o.flowers && o.flowers.sides.includes(side)) flowerBox(m, q, o.trim, o.flowers.colors); }
        else {
          m.use('stone').quad([q.a, 0.011, r.t], [q.b, 0.011, r.t], [q.b, 0.011, 0], [q.a, 0.011, 0], '#a59a8a').box(q.c, -0.07, -0.2, q.w + 0.24, 0.083, 0.4, '#b0a490', { bevel: 0.015 });
          if (q.kind === 'door' && o.door) { const w = q.w * 0.92, left = q.a - 0.12 - w / 2, right = q.b + 0.12 + w / 2, x = free(left - w / 2, left + w / 2) ? left : free(right - w / 2, right + w / 2) ? right : null; if (x !== null) doorLeaf(m, x, w, 1.84, o.door, { trim: o.heart ?? C.cream, hinge: x === left ? 1 : -1 }); }
        }
      }
    });
    onWall(m, r, side, true, ({ len, opens }) => {
      const w = o.wainscot;
      if (w) around(len, 0, w.h, opens, (a, b, y0, y1) => (w.stone ? masonry(m, a, b, y0, y1, { palette: w.stone, deep: 0.018 }) : planksV(m, a, b, y0, y1, w.color, { w: w.w ?? 0.17, z: -0.014 })));
      around(len, w ? w.h : 0, h, opens, (a, b, y0, y1) => (o.inner ? o.inner(m, a, b, y0, y1) : plaster(m, a, b, y0, y1, o.wall, { dirt: 0.04 })));
      if (w?.rail) around(len, w.h - 0.03, w.h + 0.04, opens, (a, b) => board(m.use('plank'), a, b, w.h - 0.03, w.h + 0.04, 0.043, w.rail, { edge: 0.012 }));
      around(len, 0, 0.09, opens, (a, b) => board(m.use('plank'), a, b, 0, 0.09, 0.033, o.skirt ?? shade(o.trim, -0.2), { edge: 0.008 }));
      for (const q of opens) casing(m, q, r.t, o.trimIn ?? o.trim, { inside: true });
    });
  }
}
/** Half-timbering: corner posts, beams, posts next to the openings, diagonal braces */
function timber(m, len, lo, hi, opens, color, braces = true) {
  m.use('beam');
  const beam = (a, b, y, w) => around(len, y, y + w, opens, (p, q) => { const x0 = Math.max(a, p), x1 = Math.min(b, q); if (x1 - x0 > 0.05) board(m.use('plank'), x0, x1, y, y + w, 0.041, m.vary(color, 0.08), { edge: 0.012 }); });
  beam(-len / 2, len / 2, lo - 0.02, 0.13); beam(-len / 2, len / 2, hi - 0.17, 0.15); beam(-len / 2, len / 2, 1.98, 0.11);
  const X = [-len / 2 + 0.07, len / 2 - 0.07], n = Math.max(1, Math.round(len / 1.25));
  for (let k = 1; k < n; k++) { const x = -len / 2 + (len * k) / n; if (!opens.some((o) => x > o.a - 0.2 && x < o.b + 0.2)) X.push(x); }
  X.sort((a, b) => a - b);
  for (const x of X) strut(m, [x, lo + 0.1], [x, hi - 0.1], 0.13, color);
  if (braces) for (let k = 1; k < X.length; k++) { const a = X[k - 1], b = X[k]; if (b - a > 1.7 || b - a < 0.5 || opens.some((o) => o.b > a && o.a < b)) continue; if (k % 2) strut(m, [a + 0.06, lo + 0.14], [b - 0.06, 1.98], 0.1, color); else strut(m, [b - 0.06, lo + 0.14], [a + 0.06, 1.98], 0.1, color); if (k % 2) strut(m, [a + 0.08, 2.08], [b - 0.08, hi - 0.18], 0.085, color); }
}
/** Floor of worn boards with dark seams */
function boards(m, r, color, axis = 'x', top = color) {
  const n = Math.round((axis === 'x' ? r.d : r.w) / 0.27), y = r.y + 0.01, [x0, x1, z0, z1] = [r.x - r.w / 2, r.x + r.w / 2, r.z - r.d / 2, r.z + r.d / 2], flat = (a, b, c, d, h, q, e = q) => m.quad([a, h, d], [b, h, d], [b, h, c], [a, h, c], q, e, e, q);
  flat(x0, x1, z0, z1, y - 0.006, shade(color, -0.62));
  m.use(axis === 'x' ? 'plank' : 'beam');
  for (let k = 0; k < n; k++) {
    // Two boards end to end in every row, the joint wanders
    const c = m.vary(top, 0.16), e = m.vary(top, 0.16), t = 0.3 + 0.4 * m.random(), h = y - m.random() * 0.003, g = 0.006;
    if (axis === 'x') { const a = z0 + ((z1 - z0) * k) / n + g, b = z0 + ((z1 - z0) * (k + 1)) / n - g, s = x0 + (x1 - x0) * t; flat(x0, s - g, a, b, h, c, shade(c, 0.05)); flat(s + g, x1, a, b, h, e, shade(e, -0.05)); }
    else { const a = x0 + ((x1 - x0) * k) / n + g, b = x0 + ((x1 - x0) * (k + 1)) / n - g, s = z0 + (z1 - z0) * t; flat(a, b, z0, s - g, h, c); flat(a, b, s + g, z1, h, e); }
  }
}
/** Beam under the ceiling, along z: two sides, two worn edges, the underside. Hangs from y = 0 */
function joist(m, L, s, c) {
  const w = s * 0.475, b = 0.026, l = L / 2, q = (x0, y0, x1, y1, col) => m.quad([x0, y0, l], [x0, y0, -l], [x1, y1, -l], [x1, y1, l], col);
  q(w - b, -s, -(w - b), -s, shade(c, -0.14)); q(w, -s + b, w - b, -s, shade(c, 0.16)); q(-(w - b), -s, -w, -s + b, shade(c, 0.16)); q(w, 0, w, -s + b, c); q(-w, -s + b, -w, 0, c);
}
function ceiling(m, r, color, beam, { axis = 'z', n = 5, size = 0.17 } = {}) {
  const y = r.y + (r.h ?? 2.9), k = Math.round((axis === 'z' ? r.d : r.w) / 0.3);
  m.use('plank');
  for (let i = 0; i < k; i++) { const c = m.vary(color, 0.14), a = i / k, b = (i + 1) / k; if (axis === 'z') { const z0 = r.z - r.d / 2 + r.d * a + 0.006, z1 = r.z - r.d / 2 + r.d * b - 0.006; m.quad([r.x - r.w / 2, y - 0.002, z0], [r.x + r.w / 2, y - 0.002, z0], [r.x + r.w / 2, y - 0.002, z1], [r.x - r.w / 2, y - 0.002, z1], c); } else { const x0 = r.x - r.w / 2 + r.w * a + 0.006, x1 = r.x - r.w / 2 + r.w * b - 0.006; m.quad([x0, y - 0.002, r.z - r.d / 2], [x1, y - 0.002, r.z - r.d / 2], [x1, y - 0.002, r.z + r.d / 2], [x0, y - 0.002, r.z + r.d / 2], c); } }
  m.use('plain').quad([r.x - r.w / 2, y - 0.0005, r.z - r.d / 2], [r.x + r.w / 2, y - 0.0005, r.z - r.d / 2], [r.x + r.w / 2, y - 0.0005, r.z + r.d / 2], [r.x - r.w / 2, y - 0.0005, r.z + r.d / 2], shade(color, -0.6));
  m.use(axis === 'z' ? 'beam' : 'plank');
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5; const c = m.vary(beam, 0.08), L = axis === 'z' ? r.d : r.w; m.at(axis === 'z' ? r.x + t * r.w : r.x, y, axis === 'z' ? r.z : r.z + t * r.d, axis === 'z' ? 0 : 90, () => joist(m, L, size, c)); }
}
/** Curtains beside a window, inside */
function curtains(m, o, color, stripe) {
  m.use('beam').rod([o.a - 0.3, o.y1 + 0.13, -0.05], [o.b + 0.3, o.y1 + 0.13, -0.05], 0.013, C.dark, { sides: 5 });
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x0 = s < 0 ? o.a - 0.26 + k * 0.06 : o.b + 0.26 - k * 0.06, x1 = x0 - s * 0.06, z0 = k % 2 ? -0.065 : -0.035, z1 = k % 2 ? -0.035 : -0.065, a = Math.max(x0, x1), b = Math.min(x0, x1), za = a === x0 ? z0 : z1, zb = a === x0 ? z1 : z0; for (const [lo, hi, c] of [[o.y0 - 0.14, o.y0 - 0.02, stripe], [o.y0 - 0.02, o.y1 + 0.12, color]]) m.use('cloth').quad([a, lo, za], [b, lo, zb], [b, hi, zb], [a, hi, za], shade(c, k % 2 ? -0.12 : 0.02)); }
}
/** Iron arm that carries a lantern. The lantern hangs below (x, y, z), the wall is at w */
export function bracket(m, x, y, z, [wx, wz]) {
  m.use('metal').rod([wx, y + 0.02, wz], [x, y + 0.02, z], 0.014, C.iron, { sides: 5 }).rod([wx, y - 0.16, wz], [x + (wx - x) * 0.35, y + 0.015, z + (wz - z) * 0.35], 0.011, C.iron, { sides: 4 }).rod([x, y + 0.02, z], [x, y - 0.03, z], 0.01, C.iron, { sides: 4 });
  m.box(wx, y - 0.2, wz, 0.07, 0.28, 0.07, shade(C.iron, -0.1), { bevel: 0.01 });
}
/** Small roof on brackets over a porch. yaw: 0 = wall looks to -z */
function canopy(m, x, y, z, yaw, w, d, palette, wood) {
  m.at(x, y, z, yaw, () => {
    const rows = 4, n = Math.round(w / 0.27);
    for (let r = 0; r < rows; r++) for (let k = 0; k < n; k++) {
      const t0 = r / rows, t1 = (r + 1) / rows, a = -w / 2 + (k * w) / n, b = a + w / n - 0.008, P = (px, t, l) => [px, 0.42 - t * 0.38 + l, -d * t], c = m.vary(palette[Math.floor(m.random() * palette.length)], 0.1);
      m.use('tile').quad(P(b, t1, 0.03), P(a, t1, 0.03), P(a, t0, 0), P(b, t0, 0), shade(c, 0.08), shade(c, 0.08), shade(c, -0.12), shade(c, -0.12)).quad(P(b, t1, -0.02), P(a, t1, -0.02), P(a, t1, 0.03), P(b, t1, 0.03), shade(c, -0.35));
    }
    m.use('plank').quad([-w / 2, 0.37, 0], [w / 2, 0.37, 0], [w / 2, -0.01, -d], [-w / 2, -0.01, -d], shade(wood, -0.15));
    m.box(0, -0.07, -d + 0.05, w + 0.06, 0.09, 0.08, wood, { bevel: 0.014 });
    for (const s of [-1, -0.33, 0.33, 1]) { const q = s * (w / 2 - 0.08); m.use('beam').rod([q, -0.38, -0.02], [q, -0.06, -d + 0.1], 0.04, m.vary(wood, 0.1), { sides: 5 }).box(q, -0.42, -0.035, 0.08, 0.76, 0.07, wood, { bevel: 0.01 }); }
    for (const s of [-1, 1]) m.use('post').tri([s * w / 2, 0.4, 0], s > 0 ? [s * w / 2, -0.02, 0] : [s * w / 2, 0, -d], s > 0 ? [s * w / 2, 0, -d] : [s * w / 2, -0.02, 0], shade(wood, 0.05));
  });
}
const ridge = (m, r, alongX, opts) => { const t = r.t, y = r.y + (r.h ?? 2.9) + 0.2; let top = 0; m.at(r.x, y, r.z, alongX ? 0 : 90, () => { top = roof(m, alongX ? r.w + 2 * t : r.d + 2 * t, alongX ? r.d + 2 * t : r.w + 2 * t, opts); }); return y + top; };
/** Board with things burnt or painted on it, hanging from an arm above 2.1 m */
export function hangingSign(m, x, y, z, yaw, draw, wood = C.oak) {
  m.at(x, y, z, yaw, () => {
    m.use('metal').rod([0, 0.62, 0], [0, 0.62, -0.86], 0.02, C.iron, { sides: 6 }).rod([0, 0.28, 0], [0, 0.61, -0.42], 0.013, C.iron, { sides: 4 });
    for (const q of [-0.2, -0.72]) m.rod([0, 0.62, q], [0, 0.5, q], 0.008, C.iron, { sides: 4 });
    for (const s of [-1, 1]) m.at(s * 0.024, 0, -0.46, s > 0 ? -90 : 90, () => { m.use('plank').box(0, 0, 0.012, 0.66, 0.5, 0.024, wood, { bevel: 0.01 }); m.use('paint'); face(m, -0.29, 0.29, 0.04, 0.46, -0.0015, C.cream); draw(m); });
  });
}
/** Goat with a grumpy look, 1 x 1 around the origin, painted flat */
export function goat(m, z = -0.004) {
  m.use('paint');
  const g = '#6f6258', w = '#efe3cc';
  front(m, [[-0.2, -0.02], [0.2, -0.02], [0.13, -0.32], [0, -0.42], [-0.13, -0.32]], z, w); front(m, [[-0.22, 0.2], [-0.2, -0.02], [0.2, -0.02], [0.22, 0.2], [0, 0.28]], z, w);
  for (const s of [-1, 1]) {
    const f = (p) => front(m, s > 0 ? p : p.map(([x, y]) => [-x, y]).reverse(), z - 0.002, g);
    f([[0.06, 0.24], [0.17, 0.2], [0.3, 0.44], [0.27, 0.5], [0.16, 0.4]]); f([[0.2, 0.12], [0.42, 0.02], [0.4, 0.13], [0.24, 0.2]]);
    front(m, s > 0 ? [[0.04, 0.045], [0.17, 0.1], [0.17, 0.14], [0.04, 0.085]] : [[-0.17, 0.1], [-0.04, 0.045], [-0.04, 0.085], [-0.17, 0.14]], z - 0.004, '#3a2a22'); dot(m, s * 0.1, 0.035, z - 0.004, 0.03, '#d9902f', 6); m.quad([s * 0.1 + 0.022, 0.03, z - 0.006], [s * 0.1 - 0.022, 0.03, z - 0.006], [s * 0.1 - 0.022, 0.042, z - 0.006], [s * 0.1 + 0.022, 0.042, z - 0.006], '#241a16');
  }
  front(m, [[-0.05, -0.2], [0.05, -0.2], [0.02, -0.26], [-0.02, -0.26]], z - 0.003, '#7a4a42'); front(m, [[-0.09, -0.34], [-0.05, -0.315], [0.05, -0.315], [0.09, -0.34], [0, -0.3]], z - 0.003, '#3a2a22'); front(m, [[-0.07, -0.38], [0.07, -0.38], [0, -0.52]], z - 0.001, g);
}
/** Glass lamp with an enamel shade, hangs from the ceiling. y = height of the light */
function shadeLamp(m, x, y, z, up, color = '#2f7f7a', r = 0.24) {
  m.use('metal').rod([x, y + 0.12, z], [x, up, z], 0.011, C.iron, { sides: 5, ends: false }).lathe(x, y, z, [[0, r, shade(color, -0.1)], [0.03, r * 0.94], [0.12, r * 0.42, shade(color, 0.14)], [0.17, r * 0.2]], color, { sides: 12, open: true }).lathe(x, y - 0.004, z, [[0.13, r * 0.36, '#fff0cc'], [0.01, r * 0.95, '#ffe9b8']], '#fff0cc', { sides: 12, open: true });
  m.use('glow').ball(x, y + 0.02, z, 0.055, 0.07, 0.055, '#ffd98a', { sides: 8, rings: 5 });
}
/** Ham, sausage or cheese that hangs from a beam */
const ham = (m, x, y, z) => { m.use('straw').rod([x, y, z], [x, y - 0.1, z], 0.007, '#d9c08a', { sides: 3, ends: false }); m.use('clay').lathe(x, y - 0.5, z, [[0, 0.03, '#8f3f2c'], [0.06, 0.1], [0.18, 0.115, '#b05a38'], [0.32, 0.055], [0.4, 0.028, '#e8d8b8']], '#a5482f', { sides: 9 }); };
const netCheese = (m, x, y, z, c) => { m.use('straw').rod([x, y, z], [x, y - 0.12, z], 0.007, '#d9c08a', { sides: 3, ends: false }); m.use('clay').lathe(x, y - 0.4, z, [[0, 0.05], [0.05, 0.105], [0.15, 0.11], [0.23, 0.055], [0.29, 0.02]], c, { sides: 9, vary: 0.08 }); for (const q of [0.06, 0.16]) hoop(m.use('straw'), y - 0.4 + q, 0.108, 0.012, 0.005, '#d9c08a', { sides: 9, x, z }); };
/** Wheel of cheese on a high shelf */
const wheelOfCheese = (m, x, y, z, r, c) => m.use('clay').lathe(x, y, z, [[0, r * 0.94, shade(c, -0.12)], [0.03, r], [0.11, r], [0.14, r * 0.92, shade(c, 0.14)]], c, { sides: 9, top: shade(c, 0.2) });
/** Barrel head built into a wall */
function barrelHead(m, x, y, r, wood) {
  m.at(x, y, 0, 0, () => {
    rim(m.use('post'), 0, 0, -0.03, r, r * 0.86, 0.07, wood, 16, shade(wood, -0.15)); rim(m.use('metal'), 0, 0, -0.035, r * 1.03, r, 0.05, C.iron, 16, C.iron);
    const n = 7; m.use('post');
    for (let k = 0; k < n; k++) { const a = -r * 0.87 + (k * 2 * r * 0.87) / n, b = a + (2 * r * 0.87) / n - 0.006, s = (v) => Math.sqrt(Math.max(0, (r * 0.87) ** 2 - v * v)), c = m.vary(shade(wood, 0.12), 0.1); m.quad([b, -s(b), -0.025], [a, -s(a), -0.025], [a, s(a), -0.025], [b, s(b), -0.025], c); }
    m.use('metal').rod([0, -r * 0.5, -0.02], [0, -r * 0.5, -0.1], 0.02, C.brass, { sides: 6 }).box(0, -r * 0.5 + 0.015, -0.09, 0.09, 0.02, 0.014, C.brass, { bevel: 0 });
  });
}

const STYLE = {
  // ---- The Grumpy Goat: half-timbered inn, red tiles ------------------------------------------------------------------
  tavern(m, r) {
    const wall = '#f0d9a4', oak = '#5e3826';
    shell(m, r, { base: 0.62, stones: WARM, outer: (b, x0, x1, y0, y1) => plaster(b, x0, x1, y0, y1, '#f3e0b4', { dirt: 0.1 }), frame: oak, trim: '#6f4530', trimIn: '#7a4c33', door: '#8f3a2c', heart: C.ochre, shutters: '#2f7468', flowers: { sides: 'ne', colors: ['#d8372c', '#f07a5a', '#f7efdc'] }, wall, wainscot: { h: 1.02, color: '#8a5535', rail: '#5e3826' } });
    boards(m, r, '#8a5a3a', 'x');
    ceiling(m, r, '#a87648', '#5e3826', { n: 6 });
    ridge(m, r, true, { palette: TILES, kind: 'tile', wood: '#5e3826', gable: (b, S, R, top) => { plaster(b, -S, S, -0.2, 0, '#f3e0b4', { dirt: 0 }); gableWall(b, S, top, '#f3e0b4'); boardGableFrame(b, S, R, top, oak); } });
    m.at(1.95, r.y, 13.24, 0, () => hearth(m, 1.5, 0.52, 2.9, { palette: WARM, hood: '#ecd3a0' }));
    onWall(m, r, 's', true, ({ sx }) => {
      const X = (x) => sx * (x - r.x);
      for (const [x, y, q] of [[4.35, 1.35, 0.42], [5.35, 1.35, 0.42], [6.35, 1.35, 0.42]]) barrelHead(m, X(x), y, q, m.vary('#a5673a', 0.12));
      m.use('plank').box(X(5.35), 2.06, -0.1, 3, 0.04, 0.2, oak, { bevel: 0.01 });
      for (let k = 0; k < 13; k++) { const x = X(5.35) - 1.36 + k * 0.225, c = ['#3f7a4e', '#7a3b2c', '#c98f3c', '#2f6a8f'][k % 4], h = 0.22 + (k % 3) * 0.04; m.use('glass').lathe(x, 2.1, -0.1, [[0, 0.045], [h * 0.55, 0.048], [h * 0.75, 0.018], [h, 0.018, shade(c, 0.2)]], c, { sides: 6 }); }
      // The landlord over the mantel
      picture(m, X(1.95), 2.02, 0.5, 0.56, '#c08a3c', '#33608f', (b) => goat(b));
    });
    onWall(m, r, 'w', true, ({ sx }) => {
      const x = sx * (11.6 - r.z); // dart board
      m.use('plank').at(x, 1.62, 0, 0, () => { m.at(0, 0, -0.03, { pitch: -90 }, () => m.lathe(0, 0, 0, [[0, 0.24, '#3a2a22'], [0.03, 0.24]], '#3a2a22', { sides: 14, top: '#efe0bd' })); for (const [q, c] of [[0.2, '#b83a2b'], [0.15, '#efe0bd'], [0.1, '#3f7a4e'], [0.045, '#e2a93c']]) dot(m.use('straw'), 0, 0, -0.062 - (0.25 - q) * 0.01, q, c, 12); m.use('metal').rod([0.06, 0.04, -0.06], [0.1, 0.07, -0.075], 0.008, '#d8372c', { sides: 4 }); });
      picture(m, sx * (12.75 - r.z), 1.7, 0.42, 0.3, '#5e3826', '#26302c', (b) => { b.use('paper'); for (let k = 0; k < 4; k++) b.box(-0.1 + (k % 2) * 0.06, 0.26 - k * 0.17, -0.002, 0.9 - (k % 3) * 0.2, 0.05, 0.003, k ? '#e6e0cc' : '#f2b84a', { bevel: 0 }); });
    });
    onWall(m, r, 'e', true, ({ sx }) => { picture(m, sx * (12.6 - r.z), 1.72, 0.44, 0.34, '#c08a3c', '#9cc3cf', landscape); pan(m, sx * (9.3 - r.z), 1.66, 0.13); pan(m, sx * (9.66 - r.z), 1.6, 0.1); });
    rug(m, 4.5, r.y + 0.011, 10.05, 2.5, 1.7, 0, ['#9c3327', '#f0dcae', '#2f5f7f']);
    rug(m, 1.95, r.y + 0.011, 12.45, 1.25, 0.72, 0, ['#2f5f5a', '#f0dcae', '#c98f3c']);
    chandelier(m, 4.6, r.y + 2.28, 10.6, r.y + 2.78, 0.46);
    shadeLamp(m, 5.2, r.y + 1.98, 13, r.y + 2.9, '#8f3a2c');
    for (const [x, z] of [[6.55, 10], [6.55, 10.35], [2.75, 9.1]]) ham(m, x, r.y + 2.74, z);
    for (const [x, z] of [[3.1, 9], [3.45, 9.05]]) braid(m, x, r.y + 2.74, z, '#c8372c', 6, true);
    // Pennants from beam to beam
    for (let k = 0; k < 12; k++) { const x = 1 + k * 0.5, q = (p) => 2.62 - Math.sin(((p - 1) / 6) * Math.PI * 2) ** 2 * 0.12; m.use('cloth').tri([x + 0.17, r.y + q(x + 0.17), 9.5], [x - 0.17, r.y + q(x - 0.17), 9.5], [x, r.y + q(x) - 0.26, 9.5], ['#c8432f', '#e8b43c', '#2f7f7a', '#f3e4c0'][k % 4]).tri([x - 0.17, r.y + q(x - 0.17), 9.5], [x + 0.17, r.y + q(x + 0.17), 9.5], [x, r.y + q(x) - 0.26, 9.5], ['#a8372a', '#c8942c', '#256a66', '#d9caa6'][k % 4]); }
    canopy(m, 4.05, r.y + 2.18, r.z - r.d / 2 - r.t, 0, 3.3, 0.95, TILES, oak);
    hangingSign(m, 0.95, r.y + 2.35, r.z - r.d / 2 - r.t, 0, (b) => b.at(0, 0.25, -0.003, { scale: 0.4 }, () => goat(b)), '#5e3826');
    m.at(6.9, r.y, r.z - r.d / 2 - r.t, 0, () => ivy(m, 0, 0, 0, 0.7, 2.9, 34));
  },
  // ---- Farmhouse Kitchen: whitewash, blue wood, red tiles -------------------------------------------------------------
  farm(m, r) {
    const blue = '#3f7ba0', wood = '#8a5a3a';
    shell(m, r, { base: 0.5, stones: STONES, outer: (b, x0, x1, y0, y1) => plaster(b, x0, x1, y0, y1, '#f7ecd4', { dirt: 0.16 }), trim: blue, trimIn: '#5b93b0', door: '#35719a', heart: '#f7ecd4', shutters: '#35719a', flowers: { sides: 'n', colors: ['#e0738a', '#f7efdc', '#d8372c'] }, wall: '#faf0d8', wainscot: { h: 0.92, color: '#9cc0c4', rail: '#3f7ba0', w: 0.2 }, skirt: '#3f7ba0' });
    flagstones(m, [r.x - r.w / 2, r.z - r.d / 2, r.x + r.w / 2, r.z + r.d / 2], r.y - 0.004, 0.42, () => 1, ['#c4744c', '#b8623e', '#d08a5c', '#c06a44', '#cf9468']);
    m.use('stone').quad([r.x - r.w / 2, r.y + 0.002, r.z + r.d / 2], [r.x + r.w / 2, r.y + 0.002, r.z + r.d / 2], [r.x + r.w / 2, r.y + 0.002, r.z - r.d / 2], [r.x - r.w / 2, r.y + 0.002, r.z - r.d / 2], '#7d5540');
    ceiling(m, r, '#d9b98a', '#9a6840', { n: 5 });
    ridge(m, r, true, { palette: TILES, kind: 'tile', wood, gable: (b, S, R, top) => boardGable(b, S, R, top, { wood: '#a5744a', trim: '#f7ecd4', beam: wood }) });
    m.at(-19.8, r.y, 12.55, -90, () => hearth(m, 1.05, 0.95, 2.9, { style: 'oven', hood: '#f7ecd4', mantel: true }));
    onWall(m, r, 'n', true, ({ sx, opens }) => {
      const X = (x) => sx * (x - r.x);
      [[-18.55, 1.75, 0.15], [-18.12, 1.6, 0.13], [-17.7, 1.78, 0.15], [-17.28, 1.6, 0.13], [-18.34, 2.08, 0.12], [-17.5, 2.1, 0.12]].forEach(([x, y, q], k) => plate(m, X(x), y, q, ['#f7efdc', '#8fc0cc', '#f3dba0'][k % 3], ['#c8432f', '#f7efdc', '#33608f'][k % 3]));
      for (const o of opens) if (o.kind === 'window') curtains(m, o, '#f7efdc', '#c8432f');
      // Painted border of tulips above the panelling
      for (let k = 0; k < 6; k++) { const x = X(-18.6 + k * 0.36); folk(m.use('paint'), x, 0.99, -0.005, 0.2, k % 2 ? '#c8432f' : '#e2a93c', C.cream, '#4f7f3a'); }
    });
    onWall(m, r, 'w', true, ({ sx, opens }) => {
      const X = (z) => sx * (z - r.z);
      for (const o of opens) if (o.kind === 'window') curtains(m, o, '#f7efdc', '#33608f');
      m.use('plank').box(X(11.32), 1.98, -0.025, 1.0, 0.07, 0.05, wood, { bevel: 0.01 });
      [[10.95, 0.12], [11.25, 0.15], [11.6, 0.11]].forEach(([z, q], k) => { m.use('metal').rod([X(z), 2, -0.05], [X(z), 1.88, -0.05], 0.008, C.iron, { sides: 4 }); pan(m, X(z), 1.62, q, k === 1 ? C.copper : '#b86a34'); });
      braid(m, X(8.8), 1.95, -0.05, '#f0e2c4', 7);
    });
    onWall(m, r, 'e', true, ({ sx }) => {
      const x = sx * (11.6 - r.z); // embroidered cloth
      m.use('cloth').box(x, 1.32, -0.012, 1.3, 0.72, 0.012, '#f7efdc', { bevel: 0 }); m.use('paint');
      for (const s of [-1, 1]) { m.box(x, 1.68 + s * 0.33, -0.02, 1.3, 0.035, 0.006, '#33608f', { bevel: 0 }); for (let k = 0; k < 3; k++) folk(m, x + s * (0.2 + k * 0.17), 1.44, -0.0195, 0.36 - k * 0.07, k % 2 ? '#33608f' : '#c8432f', C.ochre, '#33608f'); }
      heart(m, x, 1.7, -0.0195, 0.22, '#c8432f');
      braid(m, sx * (12.7 - r.z), 2.0, -0.05, '#c8372c', 9, true); braid(m, sx * (12.5 - r.z), 1.95, -0.05, '#f0e2c4', 6);
    });
    rug(m, -17.2, r.y + 0.016, 10.9, 2.3, 1.5, 0, ['#35719a', '#f7ecd4', '#c8432f']);
    shadeLamp(m, -17.4, r.y + 2.12, 10.6, r.y + 2.9, '#c8432f', 0.27);
    for (const [k, x, z] of [[0, -19.7, 9], [1, -19.35, 9], [2, -19, 9], [3, -16.4, 12.6], [4, -16.05, 12.6], [5, -15.3, 11.4]]) herbs(m, x, r.y + 2.74, z, ['#6f8f4a', '#8a9a58', '#5a7f4a'][k % 3], [null, '#a98be0', '#e8c36a'][k % 3]);
    canopy(m, -18.45, r.y + 2.18, r.z - r.d / 2 - r.t, 0, 2.5, 0.9, TILES, wood);
    onWall(m, r, 'e', false, ({ sx }) => { m.use('plank').box(sx * (11.7 - r.z), 1.9, -0.03, 1.5, 0.06, 0.05, wood, { bevel: 0.01 }); for (let k = 0; k < 6; k++) braid(m, sx * (11.7 - r.z) - 0.6 + k * 0.24, 1.9, -0.05, ['#c8372c', '#e8c36a', '#f0e2c4'][k % 3], 8 + (k % 3) * 2, k % 3 === 0); });
  },
  // ---- Hay Barn: red-brown boards on stone, straw roof ------------------------------------------------------------------
  barn(m, r) {
    const red = '#8f4630', grey = '#8a6a4e';
    shell(m, r, { base: 0.55, stones: STONES, outer: (b, x0, x1, y0, y1) => planksV(b, x0, x1, y0, y1, red, { w: 0.23, vary: 0.2, z: -0.02 }), trim: '#e6d3ac', trimIn: '#8a6a4e', inner: (b, x0, x1, y0, y1) => planksV(b, x0, x1, y0, y1, '#96714f', { w: 0.26, vary: 0.18 }), wainscot: { h: 0.5, stone: STONES }, skirt: '#7a5c42' });
    // Trodden earth with straw
    const n = 11; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const P = (a, b) => [r.x - r.w / 2 + (r.w * a) / n, r.y + 0.004, r.z - r.d / 2 + (r.d * b) / n], t = (a, b) => mix('#8d6a45', '#d9b45e', noise(a * 0.7, b * 0.7, 95)); m.use('dirt').quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), t(i, j + 1), t(i + 1, j + 1), t(i + 1, j), t(i, j)); }
    for (let k = 0; k < 260; k++) { const x = r.x + m.rand(-0.48, 0.48) * r.w, z = r.z + m.rand(-0.48, 0.48) * r.d, a = m.rand(0, TAU), l = m.rand(0.08, 0.22); m.use('straw').tri([x, r.y + 0.008, z], [x + Math.cos(a) * l, r.y + 0.012, z + Math.sin(a) * l], [x + Math.cos(a + 0.12) * l, r.y + 0.012, z + Math.sin(a + 0.12) * l], m.vary('#e4bd5c', 0.2)).tri([x, r.y + 0.008, z], [x + Math.cos(a + 0.12) * l, r.y + 0.012, z + Math.sin(a + 0.12) * l], [x + Math.cos(a) * l, r.y + 0.012, z + Math.sin(a) * l], '#d9ae4c'); }
    ceiling(m, r, '#a5805a', '#6f4e36', { n: 5, size: 0.2 });
    ridge(m, r, false, { palette: THATCH, kind: 'thatch', wood: '#6f4e36', pitch: 0.72, over: 0.5, gable: (b, S, R, top) => { planksV(b, -S, S, -0.2, R, red, { w: 0.23, top, z: -0.02 }); b.use('plank').box(0, -0.24, -0.03, 2 * S, 0.14, 0.07, '#e6d3ac', { bevel: 0.012 }); b.use('post').box(0, 0.12, -0.025, 1.06, 1.0, 0.03, '#e6d3ac', { bevel: 0.008 }); b.use('straw'); face(b, -0.44, 0.44, 0.2, 1.04, -0.043, '#a87a30', '#e4bd5c'); for (let k = 0; k < 26; k++) wisp(b, [b.rand(-0.4, 0.4), b.rand(0.2, 0.9), -0.045], [b.rand(-0.5, 0.5), b.rand(0.1, 0.6), -0.09], 0.012, k % 2 ? '#f0d080' : '#d0a040'); } });
    // Loft with hay above the south end
    const L = r.y + 2.3, z0 = r.z + r.d / 2 - 1.5;
    m.boards(r.x, L, r.z + r.d / 2 - 0.75, r.w, 0.06, 1.5, 6, '#9a7550', { axis: 'x' });
    m.use('beam').box(r.x, L - 0.14, z0 + 0.06, r.w, 0.15, 0.13, '#6f4e36', { bevel: 0.02 });
    for (let k = 0; k < 8; k++) m.use('straw').ball(r.x - 2.3 + k * 0.66, L + 0.3, r.z + r.d / 2 - 0.62 + (k % 2) * 0.12, 0.5, 0.42, 0.55, m.vary('#ddb350', 0.12), { sides: 8, rings: 5, jitter: 0.2, top: '#f2d27c', bottom: '#b88a34' });
    for (let k = 0; k < 40; k++) { const x = r.x + m.rand(-0.48, 0.48) * r.w; wisp(m.use('straw'), [x, L + 0.08, z0 + 0.03], [x + m.rand(-0.1, 0.1), L - m.rand(0.05, 0.3), z0 - 0.05], 0.012, k % 2 ? '#e8c468' : '#caa044'); }
    onWall(m, r, 's', true, ({ sx }) => { for (const s of [-1, 1]) m.use('post').box(sx * -1.75 + s * 0.2, 0, -0.03, 0.05, 2.35, 0.05, '#c49a62', { bevel: 0.008 }); for (let k = 0; k < 7; k++) m.use('plank').rod([sx * -1.75 - 0.2, 0.3 + k * 0.31, -0.035], [sx * -1.75 + 0.2, 0.3 + k * 0.31, -0.035], 0.02, '#a5774a', { sides: 6 }); });
    onWall(m, r, 'n', true, ({ sx }) => {
      const x = sx * (16.5 - r.x);
      m.use('plank').box(x, 1.86, -0.025, 2.2, 0.09, 0.05, '#6f4e36', { bevel: 0.01 });
      const tool = (px, len, head) => { m.use('post').rod([px, 1.9 - len, -0.045], [px + 0.02, 2.0, -0.045], 0.016, '#d0a466', { sides: 6 }); head(px, 1.9 - len); };
      tool(x - 0.8, 1.35, (p, y) => { for (let k = -2; k <= 2; k++) m.use('beam').rod([p + k * 0.075, y, -0.045], [p + k * 0.075, y + 0.1, -0.05], 0.009, '#b98a52', { sides: 4 }); m.use('plank').box(p, y + 0.08, -0.045, 0.42, 0.04, 0.03, '#a5774a', { bevel: 0 }); });
      tool(x - 0.25, 1.4, (p, y) => m.use('metal').line([[p - 0.09, y - 0.18, -0.05], [p - 0.09, y - 0.02, -0.045], [p + 0.09, y - 0.02, -0.045], [p + 0.09, y - 0.18, -0.05]], 0.009, C.steel, { sides: 4 }).rod([p, y, -0.045], [p, y - 0.2, -0.05], 0.009, C.steel, { sides: 4 }));
      tool(x + 0.35, 1.3, (p, y) => { m.use('metal'); front(m, [[p - 0.02, y - 0.02], [p + 0.3, y - 0.1], [p + 0.6, y - 0.05], [p + 0.3, y - 0.03], [p, y + 0.06]], -0.05, C.steel); });
      m.use('cloth').at(x + 0.98, 1.5, -0.04, 0, () => { rim(m, 0, 0, 0, 0.24, 0.16, 0.06, '#7a4a2e', 12); });
    });
    onWall(m, r, 'e', true, ({ sx }) => { wheel(m, sx * (9.6 - r.z), 1.55, -0.045, 0.4, { color: '#a5774a', depth: 0.05 }); m.use('metal').line(arc(sx * (12 - r.z), 1.75, -0.02, 0.09, 20, 340, 8).map(([x, y, z]) => [sx * (12 - r.z) + (y - 1.75), 1.75 + (x - sx * (12 - r.z)), z]), 0.018, C.iron, { sides: 5 }); });
    shadeLamp(m, 17.2, r.y + 2.36, 8.6, r.y + 3.3, '#5c7f46', 0.28);
    shadeLamp(m, 15.6, r.y + 1.98, 11.24, r.y + 2.2, '#5c7f46', 0.2);
    onWall(m, r, 'w', false, ({ opens }) => { const o = opens[0]; for (const s of [-1, 1]) strut(m, [o.c + s * 0.05, 2.62], [o.c + s * 1.15, 2.62], 0.12, '#e6d3ac', -0.03); wheel(m, o.b + 0.75 > 2.6 ? o.a - 0.7 : o.b + 0.75, 1.75, -0.05, 0.42, { color: '#c49a62', depth: 0.05 }); });
  },
  // ---- Bell Keeper's Room: field stone, slate ---------------------------------------------------------------------------
  keeper(m, r) {
    const wood = '#5a3f2e', blue = '#4f7f9a';
    shell(m, r, { base: 1.9, moss: 0.16, outer: (b, x0, x1, y0, y1) => masonry(b, x0, x1, y0, y1, { palette: STONES, moss: 0.1, row: 0.26, size: 0.38, deep: 0 }), trim: wood, trimIn: '#7a5236', door: '#4a7a58', heart: C.ochre, shutters: '#4a7a58', flowers: { sides: 's', colors: ['#a98be0', '#f7efdc', '#e8c36a'] }, wall: '#a9c4c6', wainscot: { h: 0.86, color: '#6f4a33', rail: '#5a3f2e' }, skirt: '#4a3426' });
    boards(m, r, '#9a6a44', 'z');
    ceiling(m, r, '#c49a6a', '#5a3f2e', { n: 5, axis: 'x' });
    ridge(m, r, false, { palette: SLATE, kind: 'slate', wood, gable: (b, S, R, top) => boardGable(b, S, R, top, { wood: '#7a5a42', trim: '#d9c7a0', beam: wood }) });
    m.at(-5.72, r.y, -16.35, -90, () => hearth(m, 0.8, 0.7, 2.9, { style: 'tiled', tile: '#2f7f7a', hood: '#e6e0cc', mantel: false }));
    onWall(m, r, 'e', true, ({ sx }) => {
      const x = sx * (-16.75 - r.z); // clock with pendulum
      m.use('plank').box(x, 1.02, -0.035, 0.5, 1.02, 0.07, '#7a4a2e', { bevel: 0.015 }); taper(m.use('plank'), x, 2.04, -0.035, 0.56, 0.08, 0.16, 0.1, 0.06, '#5a3522');
      m.use('paint'); dot(m, x, 1.78, -0.073, 0.19, '#c98f3c', 14); dot(m, x, 1.78, -0.075, 0.165, '#fbf0d4', 14);
      for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; dot(m, x + Math.sin(a) * 0.135, 1.78 + Math.cos(a) * 0.135, -0.077, k % 3 ? 0.008 : 0.015, '#3a2a22', 5); }
      painted(m, x, 1.78, x - 0.06, 1.86, 0.012, -0.0785, '#3a2a22'); painted(m, x, 1.78, x + 0.02, 1.91, 0.01, -0.0785, '#b83a2b');
      m.use('plain'); face(m, x - 0.15, x + 0.15, 1.1, 1.52, -0.072, '#2b201a'); m.use('metal').rod([x, 1.52, -0.076], [x + 0.03, 1.24, -0.076], 0.007, C.brass, { sides: 4 }); dot(m, x + 0.03, 1.22, -0.079, 0.05, C.brass, 10);
      picture(m, sx * (-19.5 - r.z), 1.66, 0.5, 0.62, '#5a3f2e', '#f0e0b8', bellPlan);
    });
    onWall(m, r, 'w', true, ({ sx, opens }) => { for (const o of opens) curtains(m, o, '#d9a23a', '#a5482f'); picture(m, sx * (-19.6 - r.z), 1.7, 0.4, 0.4, '#7a4a2e', '#24364f', (b) => { b.use('plain'); for (let k = 0; k < 14; k++) dot(b, noise(k, 1, 97) - 0.5, noise(k, 2, 97) * 0.9 - 0.45, 0, 0.02 + (k % 3) * 0.01, '#ffe9b0', 4); dot(b, 0.2, 0.22, -0.001, 0.12, '#fff0c8', 9); }); });
    onWall(m, r, 's', true, ({ opens }) => { for (const o of opens) if (o.kind === 'window') curtains(m, o, '#d9a23a', '#a5482f'); });
    // Row of hand bells on a beam, above head height
    m.use('plank').box(r.x - 0.2, r.y + 2.42, -16.6, 2.6, 0.08, 0.09, wood, { bevel: 0.012 });
    for (const x of [-1.2, 1.1]) m.use('metal').rod([r.x - 0.2 + x, r.y + 2.48, -16.6], [r.x - 0.2 + x, r.y + 2.9, -16.6], 0.012, C.iron, { sides: 5 });
    for (let k = 0; k < 7; k++) { const x = r.x - 1.3 + k * 0.36, s = 0.13 - k * 0.009; m.use('metal').lathe(x, r.y + 2.4 - s * 2, -16.6, [[0, s], [s * 0.3, s * 0.86], [s * 1.2, s * 0.62], [s * 1.75, s * 0.4], [s * 2, s * 0.1]], m.vary(C.brass, 0.08), { sides: 9, bottom: '#6f4e1c' }).ball(x, r.y + 2.39 - s * 2, -16.6, s * 0.2, s * 0.3, s * 0.2, C.iron, { sides: 5, rings: 3 }); }
    rug(m, -3.9, r.y + 0.011, -17.75, 2.1, 1.5, 0, ['#35607a', '#f0dcae', '#c8632f']);
    chandelier(m, -3.4, r.y + 2.06, -17.8, r.y + 2.74, 0.36, '#7a5236');
    canopy(m, -4.3, r.y + 2.18, r.z + r.d / 2 + r.t, 180, 2.7, 0.9, SLATE, wood);
    void blue;
  },
  // ---- The Old Mill: stone below, dark boards above, mossy shingles -----------------------------------------------------
  mill(m, r) {
    const wood = '#6f5038', dark = '#4a3426';
    shell(m, r, { base: 1.35, stones: STONES, outer: (b, x0, x1, y0, y1) => planksV(b, x0, x1, y0, y1, '#a87850', { w: 0.24, vary: 0.2, z: -0.02 }), trim: '#5a4030', trimIn: '#7a5a40', door: '#a5673a', heart: '#f3e4c0', shutters: '#a5673a', flowers: { sides: 's', colors: ['#f2c53d', '#f7efdc', '#e8843a'] }, wall: '#e8d9b8', wainscot: { h: 1.1, stone: WARM, rail: '#5a4030' }, skirt: '#7a6a5a' });
    boards(m, r, '#b08258', 'x', '#bd9166');
    ceiling(m, r, '#a07850', dark, { n: 5, size: 0.2 });
    ridge(m, r, true, { palette: SHINGLE, kind: 'shingle', wood: dark, gable: (b, S, R, top) => boardGable(b, S, R, top, { wood: '#a87850', trim: '#e8d9b8', beam: dark }) });
    m.at(-14.98, r.y, -10.75, -90, () => hearth(m, 1.1, 0.6, 2.9, { palette: STONES, hood: '#e0cfa8' }));
    // Hopper over the millstone, hung from the ceiling
    const [hx, hz] = [-11, -11.55];
    taper(m.use('post'), hx, r.y + 2.08, hz, 0.3, 0.3, 0.44, 0.96, 0.96, '#b98a58', { top: '#5a4030' });
    m.use('beam'); for (const s of [-1, 1]) m.box(hx + s * 0.47, r.y + 2.44, hz, 0.06, 0.09, 1.04, wood, { bevel: 0.01 }).box(hx, r.y + 2.44, hz + s * 0.47, 1.04, 0.09, 0.06, wood, { bevel: 0.01 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.use('metal').rod([hx + x * 0.45, r.y + 2.5, hz + z * 0.45], [hx + x * 0.45, r.y + 2.9, hz + z * 0.45], 0.014, C.iron, { sides: 5, ends: false });
    m.use('cloth').lathe(hx, r.y + 1.98, hz, [[0, 0.07, '#e8dcc0'], [0.06, 0.09], [0.11, 0.14]], '#f3e8d0', { sides: 9, open: true });
    // Flour on the floor
    for (const [x, z, q] of [[-11, -11.55, 1.02], [-12.2, -10.9, 0.4], [-13.4, -13, 0.34]]) m.use('plaster').disc(Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * TAU, u = q * (0.86 + noise(k * 1.3, x, 98) * 0.28); return [x + Math.sin(a) * u, r.y + 0.013, z + Math.cos(a) * u]; }), '#efe4cc');
    onWall(m, r, 'e', true, ({ sx }) => {
      const X = (z) => sx * (z - r.z); // belt from the wheel to the gear, the gear itself is a moving part
      for (const s of [-1, 1]) m.use('cloth').box(X(-12.5) + s * 0.1, 0.2, -0.02, 0.05, 1.6, 0.012, '#6a4630', { bevel: 0 });
      m.use('beam').box(X(-12.5), 0.24, -0.03, 0.34, 0.34, 0.07, dark, { bevel: 0.02 }); rim(m.use('metal'), X(-12.5), 0.41, -0.05, 0.13, 0.05, 0.04, C.iron, 10);
      for (const [z, q] of [[-10.6, 0.22], [-11.1, 0.17]]) m.use('straw').at(X(z), 1.7, -0.025, 0, () => { rim(m, 0, 0, 0, q, q * 0.86, 0.05, '#c49a5c', 12); for (let k = -2; k <= 2; k++) m.use('metal').box(k * q * 0.32, -q * 0.75, -0.002, 0.006, q * 1.5, 0.004, '#a9a08c', { bevel: 0 }).box(0, k * q * 0.32, -0.002, q * 1.5, 0.006, 0.004, '#a9a08c', { bevel: 0 }); });
    });
    onWall(m, r, 'n', true, ({ sx }) => { const X = (x) => sx * (x - r.x); picture(m, X(-10.6), 1.75, 0.5, 0.4, '#5a4030', '#cfe0dc', landscape); for (let k = 0; k < 5; k++) wheatSheaf(m, X(-14.7) + k * 0.24, 2.0 - (k % 2) * 0.08); });
    onWall(m, r, 's', true, ({ opens }) => { for (const o of opens) if (o.kind === 'window') curtains(m, o, '#e8d9b8', '#6f8f3c'); });
    rug(m, -13.5, r.y + 0.011, -11.6, 1.6, 1.05, 90, ['#6f7f3a', '#f0dcae', '#b8502c']);
    chandelier(m, -12.8, r.y + 2.16, -12.8, r.y + 2.7, 0.42, '#6f5038');
    onWall(m, r, 'w', true, ({ sx }) => { const x = sx * (-13.9 - r.z); m.use('metal').rod([x, 2.2, -0.04], [x, 1.55, -0.04], 0.01, C.iron, { sides: 4 }); m.use('straw').line(arc(x, 1.42, -0.04, 0.16, 0, 360, 14), 0.028, '#cfae74', { sides: 5 }).line(arc(x, 1.38, -0.05, 0.13, 0, 360, 12), 0.028, '#d9bb84', { sides: 5 }); });
  },
  // ---- Cheese Cellar: whitewashed stone, logs, stones on the shingles ----------------------------------------------------
  dairy(m, r) {
    const wood = '#7a5236', dark = '#50382a';
    shell(m, r, { base: 1.05, stones: ['#e8dfcc', '#ddd3bf', '#f0e8d6', '#d6ccba', '#e3d8c2'], outer: (b, x0, x1, y0, y1) => logsH(b, x0, x1, y0, y1, '#a5703f', { deep: 0.06 }), trim: '#5a3f2c', trimIn: '#8a6242', door: '#c9702f', heart: '#fbf0d4', shutters: '#c9702f', flowers: { sides: 'we', colors: ['#f7efdc', '#6f8fe0', '#f2c53d'] }, wall: '#f3ead6', inner: (b, x0, x1, y0, y1) => plaster(b, x0, x1, y0, y1, '#f3ead6', { dirt: 0.06 }), wainscot: { h: 1.0, stone: ['#dfe6e2', '#cfdcd8', '#eef0e6', '#c4d4d2'], rail: '#7a5236' }, skirt: '#8fa8a8' });
    flagstones(m, [r.x - r.w / 2, r.z - r.d / 2, r.x + r.w / 2, r.z + r.d / 2], r.y - 0.004, 0.56, () => 1, ['#a9b0ae', '#b8bcb6', '#98a2a4', '#c2c0b4']);
    m.use('stone').quad([r.x - r.w / 2, r.y + 0.002, r.z + r.d / 2], [r.x + r.w / 2, r.y + 0.002, r.z + r.d / 2], [r.x + r.w / 2, r.y + 0.002, r.z - r.d / 2], [r.x - r.w / 2, r.y + 0.002, r.z - r.d / 2], '#5f6664');
    ceiling(m, r, '#b98a5a', dark, { n: 5, axis: 'x' });
    const top = r.y + 3.1;
    ridge(m, r, false, { palette: SHINGLE, kind: 'shingle', wood: dark, gable: (b, S, R, t) => boardGable(b, S, R, t, { wood: '#a5703f', trim: '#e8d9b8', beam: dark }) });
    m.at(19.4, r.y, -16.2, 90, () => { hearth(m, 1.1, 0.56, 2.9, { palette: ['#cfc4ae', '#ddd3bf', '#bfb49e'], hood: '#f3ead6' }); });
    // High shelves, full of cheese
    const shelf = (side, from, to) => onWall(m, r, side, true, ({ sx }) => {
      const a = sx * from, b = sx * to, w = Math.abs(b - a), c = (a + b) / 2;
      m.use('plank').box(c, 2.04, -0.17, w, 0.04, 0.34, wood, { bevel: 0.01 }); const n = Math.floor(w / 0.38);
      for (let k = 0; k < n; k++) { const x = c + ((k + 0.5) / n - 0.5) * w * 0.96, q = ['#e8b43c', '#f3dd9a', '#d9762c', '#e8c86a'][k % 4]; wheelOfCheese(m, x, 2.08, -0.18, 0.15, m.vary(q, 0.08)); if (k % 3) wheelOfCheese(m, x + 0.01, 2.22, -0.18, 0.135, m.vary(['#f3dd9a', '#e8b43c'][k % 2], 0.08)); }
      for (const s of [-1, 1]) m.use('beam').rod([c + s * w * 0.42, 1.78, -0.03], [c + s * w * 0.42, 2.04, -0.26], 0.022, dark, { sides: 5 });
    });
    shelf('n', -2.3, 2.3); shelf('w', -2.1, 0.35); shelf('e', -2.1, 0.3);
    onWall(m, r, 'w', true, ({ opens }) => { for (const o of opens) if (o.kind === 'window') curtains(m, o, '#f7efdc', '#4a7fa0'); });
    onWall(m, r, 's', true, ({ sx }) => {
      const X = (x) => sx * (x - r.x); m.use('plank').box(X(15.9), 1.78, -0.03, 1.7, 0.1, 0.06, wood, { bevel: 0.012 });
      for (let k = 0; k < 5; k++) cowbell(m, X(15.9) - 0.64 + k * 0.32, 1.77, -0.045, 0.1 + (k % 3) * 0.018, k % 2 ? C.brass : C.copper);
      picture(m, X(15.3), 1.36, 0.3, 0.24, dark, '#9fcfd8', landscape);
    });
    for (const [x, z, c] of [[16, -16.6, '#f0d890'], [16.35, -16.6, '#e8b43c'], [16.7, -16.6, '#f0d890'], [18.2, -18.35, '#e8b43c'], [17.85, -18.35, '#f3dd9a']]) netCheese(m, x, r.y + 2.72, z, c);
    shadeLamp(m, 16.8, r.y + 2.2, -17.6, r.y + 2.9, '#4a7fa0', 0.27);
    // Stones that hold the shingles down
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const q = 1.35; m.use('stone').ball(r.x + s * q, top + 0.96, r.z - 2.1 + k * 0.84, 0.17, 0.12, 0.15, m.vary('#a7a29a', 0.14), { sides: 6, rings: 4, jitter: 0.2 }); }
    canopy(m, 16.3, r.y + 2.18, r.z + r.d / 2 + r.t, 180, 2.6, 0.9, SHINGLE, dark);
  },
};
function gableWall(m, S, top, color) { m.use('plaster').tri([S, 0, 0], [-S, 0, 0], [0, top(0), 0], shade(color, -0.06), shade(color, -0.06), color); }
function boardGableFrame(m, S, R, top, oak) {
  m.use('plank').box(0, -0.2, -0.03, 2 * S, 0.16, 0.07, oak, { bevel: 0.012 }).box(0, R * 0.52, -0.02, S * 0.94, 0.11, 0.05, oak, { bevel: 0.01 });
  for (const s of [-1, 1]) { strut(m, [s * S * 0.94, -0.05], [s * 0.06, R - 0.06], 0.12, oak); strut(m, [s * S * 0.42, -0.05], [s * S * 0.42, top(S * 0.42) - 0.05], 0.1, oak); strut(m, [s * S * 0.4, 0.0], [s * 0.28, R * 0.52], 0.085, oak); }
  m.use('post').box(0, 0.12, -0.03, 0.5, 0.58, 0.05, C.cream, { bevel: 0.01 }); m.use('glow'); face(m, -0.18, 0.18, 0.19, 0.63, -0.057, C.glow, '#ffe2a0'); m.use('post').box(0, 0.18, -0.06, 0.035, 0.46, 0.02, C.cream, { bevel: 0 }).box(0, 0.4, -0.06, 0.38, 0.035, 0.02, C.cream, { bevel: 0 });
}
/** Little mountain picture, 1 x 1 around the origin */
function landscape(m) {
  m.use('paper'); front(m, [[-0.6, -0.1], [-0.25, 0.34], [0.05, 0], [0.3, 0.26], [0.6, -0.05], [0.6, -0.2], [-0.6, -0.2]], 0, '#6f93a8'); front(m, [[-0.33, 0.24], [-0.25, 0.34], [-0.16, 0.24], [-0.25, 0.2]], -0.001, '#f7f2e6');
  front(m, [[-0.6, -0.36], [0.6, -0.36], [0.6, -0.12], [0.1, -0.05], [-0.6, -0.16]], -0.001, '#7fa84a'); front(m, [[0.1, -0.24], [0.32, -0.24], [0.32, -0.08], [0.1, -0.08]], -0.002, '#f3e4c0'); front(m, [[0.05, -0.08], [0.37, -0.08], [0.21, 0.05]], -0.003, '#b8402a');
}
function bellPlan(m) { m.use('paper'); front(m, [[-0.32, -0.32], [0.32, -0.32], [0.2, -0.12], [0.16, 0.2], [0, 0.3], [-0.16, 0.2], [-0.2, -0.12]], 0, '#d8b45c'); for (const [y, w] of [[-0.25, 0.56], [-0.05, 0.36], [0.12, 0.33]]) m.box(0, y, -0.002, w, 0.016, 0.002, '#8a5a34', { bevel: 0 }); dot(m, 0, -0.37, -0.001, 0.05, '#8a5a34', 8); for (let k = 0; k < 3; k++) m.box(0, -0.56 + k * 0.05, -0.001, 0.6 - k * 0.1, 0.012, 0.002, '#7a6a5a', { bevel: 0 }); }
function wheatSheaf(m, x, y) { for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.09; wisp(m.use('straw'), [x, y - 0.12, -0.03], [x + Math.sin(a) * 0.42, y - 0.12 - Math.cos(a) * 0.42, -0.045], 0.01, '#d9ae4c'); m.use('straw').ball(x + Math.sin(a) * 0.44, y - 0.14 - Math.cos(a) * 0.42, -0.045, 0.018, 0.05, 0.018, '#e8c468', { sides: 4, rings: 3 }); wisp(m, [x, y - 0.12, -0.03], [x - Math.sin(a) * 0.14, y + 0.03, -0.045], 0.01, '#c99a3c'); } m.use('cloth').box(x, y - 0.14, -0.035, 0.07, 0.035, 0.05, C.red, { bevel: 0 }); }
export function cowbell(m, x, y, z, s, color) { m.use('cloth').box(x, y - s * 0.7, z, s * 0.9, s * 0.8, 0.014, '#8f3a2c', { bevel: 0 }); m.use('metal'); taper(m, x, y - s * 2.3, z, s * 1.5, s * 0.9, s * 1.6, s * 0.9, s * 0.5, color, { bottom: shade(color, -0.4), top: shade(color, 0.2) }); m.ball(x, y - s * 2.34, z, s * 0.18, s * 0.2, s * 0.18, C.iron, { sides: 5, rings: 3 }); void stud; void bloom; void horn; }

export function house(m, r) { STYLE[r.style](m, r); }
