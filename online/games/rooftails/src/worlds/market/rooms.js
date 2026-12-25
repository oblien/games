// The six houses you can walk into: walls with an outside and an inside, frames, ceilings, roofs, lamps and everything on the walls.
// Nothing here can be bumped into: it hangs above 2 m, lies flat on a wall (8 cm at most) or belongs to a solid of the layout.
import { roomPieces } from '../../core/space.js';
import {
  ART, C, acUnit, arc, blade, bulbs, card, dot, face, fish, flat, flatFront, flatRoof, kite, letters, litWindow, mix, neonCat, paperLantern, pave, paw, pipe, pixels, poster, shade, shadeLamp, sign, tileRoof, tube, turned,
} from './parts.js';

const OUT = { n: 'n', s: 's', e: 'e', w: 'w' }, IN = { n: 's', s: 'n', e: 'w', w: 'e' };
/** Wall colours. low = lower band, wood = frames and beams, trim = small parts */
const SKIN = {
  noodles: { out: ['plaster', 0x8a5540], outLow: ['plank', 0x8e2f35], in: ['plaster', 0xe0b27a], inLow: ['plank', 0x8a4a32], wood: 0x54302a, roof: [0x8a3a36, 0.6], ceiling: 0x7a4a36 },
  tea: { out: ['plaster', 0xa89878], outLow: ['plank', 0x4c382e], in: ['plaster', 0xd9c79a], inLow: ['plank', 0x7a5636], wood: 0x3f2c28, roof: [0x3f6a5c, 0.6], ceiling: 0x8a6844 },
  arcade: { out: ['metal', 0x3a3560], outLow: ['paint', 0x2a2448], in: ['paint', 0x3a2a68], inLow: ['paint', 0x221a40], wood: 0x1f1a34, ceiling: 0x17132a, flat: [0x2a2540, 0x3f3570] },
  fish: { out: ['paint', 0x4f8fa4], outLow: ['paint', 0x2c5f78], in: ['tile', 0xd4e4e6], inLow: ['tile', 0x5fa4b8], wood: 0x274a5c, roof: [0x2f6478, 0.55], ceiling: 0x8fb0b8 },
  wash: { out: ['tile', 0xcfe0d8], outLow: ['tile', 0x4fae9c], in: ['tile', 0xf0ece0], inLow: ['tile', 0x7cc7b6], wood: 0x2f6f68, ceiling: 0xd8dcd0, flat: [0x6f8f8c, 0x4fae9c] },
  kites: { out: ['plank', 0xa06a42], outLow: ['plank', 0x7a4a32], in: ['plank', 0xc99a64], inLow: ['plank', 0x9a6a42], wood: 0x5a3828, roof: [0x9a5a34, 0.6], ceiling: 0xb98a58 },
};

/** Floor patterns. Rooms and the open floor lie at the same height, so rooms are cut out of the outside paving. */
export const FLOOR = {
  noodles: (m, r, y) => pave(m, r, y, { w: 0.44, d: 0.44, gap: 0.012, finish: 'tile', color: (i, j) => ((i + j) % 2 ? 0x9a4a38 : 0xd8b888) }),
  tea(m, [x0, z0, x1, z1], y) {
    pave(m, [x0, z0, x1, z1], y, { w: 1.8, d: 0.9, gap: 0.03, finish: 'straw', color: () => 0xbfae6a, stagger: 0.5, vary: 0.05 });
    m.use('cloth'); for (let z = z0; z < z1 + 0.01; z += 0.9) flat(m, (x0 + x1) / 2, y + 0.004, Math.min(z1 - 0.03, Math.max(z0 + 0.03, z)), x1 - x0, 0.055, 0x3f5a44);
  },
  arcade(m, r, y) {
    pave(m, r, y, { w: 0.9, d: 0.9, gap: 0, finish: 'cloth', color: (i, j) => ((i + j) % 2 ? 0x3a2a78 : 0x30226a), vary: 0.03 });
    const [x0, z0, x1, z1] = r; m.use('paint');
    for (let k = 0; k < 46; k++) { const x = m.rand(x0 + 0.2, x1 - 0.2), z = m.rand(z0 + 0.2, z1 - 0.2), c = [0xff4f9b, 0x4fe3ff, 0xffd23f, 0x7dffb0][k % 4], s = m.rand(0.07, 0.16); if (k % 3 === 0) flat(m, x, y + 0.004, z, s, s, c, k * 31); else if (k % 3 === 1) { flat(m, x, y + 0.004, z, s * 2, 0.035, c, k * 47); flat(m, x, y + 0.005, z, 0.035, s * 2, c, k * 47); } else m.disc(Array.from({ length: 8 }, (_, i) => [x + Math.sin(i * 0.785) * s * 0.6, y + 0.004, z + Math.cos(i * 0.785) * s * 0.6]), c); }
  },
  fish: (m, r, y) => pave(m, r, y, { w: 0.3, d: 0.3, gap: 0.014, finish: 'tile', color: (i, j) => (j % 5 === 0 ? 0x2f7f94 : 0xa9c8cc), vary: 0.1 }),
  wash: (m, r, y) => pave(m, r, y, { w: 0.4, d: 0.4, gap: 0.012, finish: 'tile', color: (i, j) => ((i + j) % 2 ? 0x5fb4a4 : 0xe6e2d4) }),
  kites: (m, r, y) => pave(m, r, y, { w: 1.7, d: 0.2, gap: 0.01, finish: 'plank', color: () => 0xb07c4c, stagger: 0.37, vary: 0.14 }),
};
export const roomRect = (r) => [r.x - r.w / 2, r.z - r.d / 2, r.x + r.w / 2, r.z + r.d / 2];

/** Shelf high on a wall with things on it. x = middle, y = height of the board */
function highShelf(m, x, y, w, wood, fill, depth = 0.24) {
  m.use('plank').box(x, y, -depth / 2, w, 0.035, depth, wood, { bevel: 0 });
  for (const s of [-1, 1]) m.use('post').box(x + s * (w / 2 - 0.12), y - 0.16, -0.05, 0.04, 0.16, 0.1, shade(wood, -0.2), { bevel: 0 });
  fill(x - w / 2 + 0.12, x + w / 2 - 0.12, y + 0.035, -depth / 2);
}
const strip = (m, x, y, h, text, ink = 0xb5332a) => { m.use('paper'); card(m, x, y, -0.016, 0.16, h, 0xf3e2bc); m.use('paint'); letters(m, text, x, y + 0.05, -0.021, ink, { size: Math.min(0.11, (h - 0.1) / text.length / 1.24), bar: 0.006, down: true, sides: 3 }); };

/** What makes each room special. m = solid, d = hanging things and lights */
const DRESS = {
  noodles(m, d, r) {
    const { x, y, z, w, d: depth } = r, X0 = x - w / 2, X1 = x + w / 2, Z0 = z - depth / 2, Z1 = z + depth / 2;
    // Kitchen wall: tiles, hood, bowls, menu strips
    face(m, 5.05, y, Z1, 'n', () => {
      m.use('tile').box(0, 0.8, 0.0, 3.4, 1.15, 0.03, 0xe6dcc6, { bevel: 0 });
      for (let i = 0; i < 17; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) card(m, 1.6 - i * 0.2, 0.86 + j * 0.2, -0.018, 0.18, 0.18, (i * 3 + j) % 7 === 0 ? 0xc4382f : 0x9ac4bc);
      highShelf(m, 0.55, 2.02, 2.1, 0x8a5a34, (a, b, yy, zz) => { for (let k = 0; k < 9; k++) { const px = a + ((b - a) * k) / 8; for (let q = 0; q < 1 + (k % 3); q++) turned(m.use('clay'), px, yy + q * 0.045, zz, [[0, 0.045], [0.05, 0.095], [0.075, 0.105]], [0xf3efe6, 0xc4382f, 0x2f6fb5][(k + q) % 3], { sides: 9, lid: 0x5a3a34 }); } });
      m.use('metal').box(-1.0, 2.08, -0.28, 1.2, 0.34, 0.5, 0xa9b0bb, { bevel: 0.03 }).box(-1.0, 2.42, -0.26, 0.42, 0.5, 0.36, 0x98a1ad, { bevel: 0 }); d.use('glow').box(5.05 + 1.0, y + 2.065, Z1 - 0.28, 0.8, 0.02, 0.1, 0xffe0a0, { bevel: 0 });
      ['ra', 'me', 'n'].forEach((n, k) => 0);
      for (let k = 0; k < 6; k++) strip(m, 1.52 - k * 0.2, 2.24, 0.52, [['ra', 'dash', 'me', 'n'], ['fish', 'ra'], ['tea'], ['moon', 'me', 'n'], ['ra', 'n'], ['fish']][k], k % 2 ? 0x2b2430 : 0xb5332a);
    });
    // East wall: clock with ears, posters, menu board
    face(m, X1, y, z, 'w', () => { poster(m, -1.0, 1.0, 0.62, 0, { tilt: 2 }); poster(m, -0.2, 1.05, 0.5, 2, { tilt: -3 }); m.use('paint').at(0.95, 1.98, -0.03, () => { dot(m, 0, 0, -0.01, 0.24, 0x2b2430, { sides: 18 }); dot(m, 0, 0, -0.014, 0.2, 0xfff0d2, { sides: 18 }); for (const s of [-1, 1]) flatFront(m, [[s * 0.23, 0.05], [s * 0.21, 0.32], [s * 0.05, 0.2]], -0.009, 0x2b2430); m.rod([0, 0, -0.022], [0.0, 0.14, -0.022], 0.009, 0x2b2430, { sides: 3 }).rod([0, 0, -0.022], [-0.1, 0.03, -0.022], 0.011, 0xc4382f, { sides: 3 }); }); });
    // North wall beside the window, west wall
    face(m, x, y, Z0, 's', () => { for (let k = 0; k < 5; k++) strip(m, -2.72 + k * 0.21, 1.84, 0.62, [['ra', 'me'], ['tea', 'n'], ['fish', 'me'], ['moon'], ['ra', 'dash', 'me', 'n']][k], k % 2 ? 0xb5332a : 0x2b2430); poster(m, -2.6, 0.9, 0.46, 1, { tilt: 2 }); poster(m, 2.45, 1.0, 0.55, 3, { tilt: -2 }); });
    face(m, X0, y, z, 'e', () => { poster(m, 0.8, 1.02, 0.6, 4, { tilt: 3 }); poster(m, 1.62, 1.1, 0.46, 0, { tilt: -4 }); });
    // Lamps over the counter and the tables
    for (const [px, pz, c] of [[3.7, 6.75, C.lantern], [4.75, 6.75, C.gold], [5.8, 6.75, C.lantern], [4.9, 5.0, C.amber], [2.0, 5.6, C.lantern]]) { d.use('metal').rod([px, y + 2.6, pz], [px, y + 2.9, pz], 0.006, C.black, { sides: 3 }); paperLantern(d, px, y + 2.1, pz, 0.2, 0.52, c, { ribs: 5, sides: 13, tassel: false }); }
    face(d, x, y, Z0 - r_t, 'n', () => {
      // Noren over the window, big sign on the roof edge, lanterns
      for (let k = 0; k < 6; k++) d.use('cloth').sheet(2, 1, (u, v) => [-0.9 + 1.16 - k * 0.4 - u * 0.37, 2.26 - v * 0.44 - 0.0 * u, -0.05 - 0.02 * Math.sin(u * 5 + k)], [0x24386a, 0x2b4278][k % 2]);
      d.use('paint'); ['ra', 'dash', 'me', 'n'].forEach((n, k) => letters(d, [n], -0.9 + 0.57 - k * 0.4 - 0.02 + 0.03, 1.94, -0.085, 0xfff0d2, { size: 0.24, bar: 0.012, sides: 4 }));
      neonCat(d, 2.35, 2.1, 0.62, C.lantern, C.gold, -0.08);
    });
    face(d, X0 - r_t, y, z, 'w', () => { sign(d, -1.3, 2.05, 1.5, 0.42, 0x24121a, 'NOODLES', C.gold, { frame: C.lantern, size: 0.21, z: -0.02 }); });
  },
  tea(m, d, r) {
    const { x, y, z, w, d: depth } = r, X0 = x - w / 2, X1 = x + w / 2, Z0 = z - depth / 2, Z1 = z + depth / 2, wood = 0x4f362c;
    // Paper screens, lit from behind
    const shoji = (px, h = 1.45, pw = 0.86, c = 0xe0a860) => litWindow(m, px, 0.42, pw, h, c, { nx: 3, ny: 4, frame: wood, sill: false });
    face(m, X1, y, z, 'w', () => { shoji(0.225, 1.45, 0.62); });
    face(m, x, y, Z1, 'n', () => { for (const px of [-0.4, 0.58]) shoji(px); m.at(1.05, 0, 0, () => { m.use('paper'); card(m, 0.55, 0.85, -0.016, 0.42, 1.1, 0xf0e2bd); m.use('paint'); dot(m, 0.55, 1.6, -0.02, 0.13, 0xc4382f, { sides: 16 }); m.line([[0.42, 0.95, -0.02], [0.5, 1.25, -0.02], [0.63, 1.42, -0.02], [0.68, 1.68, -0.02]], 0.012, 0x3a2a28, { sides: 3 }); for (const [a, b] of [[0.5, 1.28], [0.6, 1.36], [0.66, 1.52], [0.7, 1.66], [0.47, 1.12]]) dot(m, a, b, -0.024, 0.03, 0xff9ab0, { sides: 6 }); m.use('plank').rod([0.32, 0.85, -0.025], [0.78, 0.85, -0.025], 0.016, wood, { sides: 5 }).rod([0.32, 1.95, -0.025], [0.78, 1.95, -0.025], 0.016, wood, { sides: 5 }); }); });
    face(m, X0, y, z, 'e', () => { for (const px of [-1.7, 1.75]) { m.use('glow'); dot(m, px, 1.5, -0.014, 0.42, 0xd99a50, { sides: 22 }); m.use('plank').line(arc(px, 1.5, -0.03, 0.43, 0, 360, 20), 0.035, wood, { sides: 5 }); m.use('paint'); dot(m, px + 0.1, 1.42, -0.02, 0.16, 0xe8c080, { sides: 12 }); m.use('post').rod([px - 0.2, 1.12, -0.02], [px - 0.12, 1.88, -0.02], 0.014, 0x3a2a28, { sides: 4 }); } });
    face(m, x, y, Z0, 's', () => { shoji(1.75, 1.45, 0.86, 0xd99450); highShelf(m, -0.6, 2.05, 2.6, wood, (a, b, yy, zz) => { for (let k = 0; k < 11; k++) { const px = a + ((b - a) * k) / 10, h = 0.12 + ((k * 7) % 5) * 0.025; turned(m.use('clay'), px, yy, zz, [[0, 0.055], [h * 0.4, 0.085], [h, 0.05], [h + 0.02, 0.06], [h + 0.05, 0.045]], [0x7a3a2a, 0x4f7f6a, 0xc79a4a, 0x3a4a6a, 0xe6dcc6][k % 5], { sides: 9, lid: 0x3a2a28 }); } }); });
    // Lattice under the ceiling and a round paper lamp
    for (let k = 0; k < 5; k++) m.use('beam').box(X0 + 0.7 + k * 1.0, y + 2.72, z, 0.06, 0.09, depth, wood, { bevel: 0 }); for (let k = 0; k < 4; k++) m.use('plank').box(x, y + 2.76, Z0 + 0.8 + k * 1.13, w, 0.06, 0.06, wood, { bevel: 0 });
    d.use('glow').ball(-17.2, y + 2.42, 3.6, 0.34, 0.26, 0.34, 0xf0b868, { sides: 16, rings: 9, top: 0xc98a48 }); for (let k = 0; k < 4; k++) d.use('straw').lathe(-17.2, y + 2.28 + k * 0.09, 3.6, [[0, [0.29, 0.342, 0.34, 0.28][k]], [0.012, [0.292, 0.344, 0.338, 0.278][k]]], 0x8a5a34, { sides: 16, open: true });
    for (const [px, pz] of [[-19.4, 1.7], [-15.5, 5.3]]) { d.use('metal').rod([px, y + 2.6, pz], [px, y + 2.9, pz], 0.006, C.black, { sides: 3 }); paperLantern(d, px, y + 2.14, pz, 0.16, 0.44, 0xffc46b, { ribs: 5 }); }
    face(d, X1 + r_t, y, z, 'e', () => { sign(d, 1.35, 2.08, 0.9, 0.56, 0x2b2118, ['tea'], C.mint, { frame: C.gold, size: 0.36 }); paperLantern(d, 0.62, 2.02, -0.36, 0.17, 0.46, 0xffc46b, { ribs: 5 }); paperLantern(d, 2.1, 2.02, -0.36, 0.17, 0.46, 0xffc46b, { ribs: 5 }); });
  },
  arcade(m, d, r) {
    const { x, y, z, w, d: depth } = r, X0 = x - w / 2, X1 = x + w / 2, Z0 = z - depth / 2, Z1 = z + depth / 2;
    // Light strips along the ceiling and the floor
    for (const [q, c] of [[0.03, C.pink], [0.09, C.cyan]]) for (const [a, b] of [[[X0 + q, Z0 + q], [X1 - q, Z0 + q]], [[X1 - q, Z0 + q], [X1 - q, Z1 - q]], [[X1 - q, Z1 - q], [X0 + q, Z1 - q]], [[X0 + q, Z1 - q], [X0 + q, Z0 + q]]]) d.use('glow').rod([a[0], y + 2.8 - q * 1.2, a[1]], [b[0], y + 2.8 - q * 1.2, b[1]], 0.018, c, { sides: 5 });
    // Star ceiling
    for (let k = 0; k < 60; k++) { const px = d.rand(X0 + 0.2, X1 - 0.2), pz = d.rand(Z0 + 0.2, Z1 - 0.2), s = d.rand(0.015, 0.04); d.use('glow').quad([px - s, y + 2.893, pz - s], [px + s, y + 2.893, pz - s], [px + s, y + 2.893, pz + s], [px - s, y + 2.893, pz + s], [0xffffff, 0x9fe8ff, 0xffb0d8, 0xffe9a0][k % 4]); }
    // Giant pixel game on the south wall
    face(d, x, y, Z1, 'n', () => {
      d.use('paint').box(0, 1.72, -0.02, 3.3, 1.02, 0.05, 0x0d0a18, { bevel: 0 }); d.use('glow'); card(d, 0, 1.77, -0.047, 3.16, 0.92, 0x1c1244, 0x2b1a66);
      for (let k = 0; k < 6; k++) pixels(d, ART.invader, 1.2 - k * 0.42, 2.3, -0.052, 0.034, { a: [0x7dffb0, 0xffd23f, 0xff6f91][k % 3], b: 0x1c1244 }); pixels(d, ART.cat, -0.62, 1.83, -0.052, 0.036, { a: 0x4fe3ff, b: 0x1c1244, c: 0xff4f9b, C: 0xff4f9b }); for (let k = 0; k < 5; k++) card(d, 1.1 - k * 0.52, 2.12 + (k % 2) * 0.07, -0.052, 0.022, 0.08, 0xffffff); for (const px of [1.1, 0.4, -0.3, -1.2]) card(d, px, 1.98, -0.052, 0.2, 0.05, 0x7dffb0); letters(d, 'HI 999', 1.12, 1.8, -0.056, 0xffe06a, { size: 0.09, bar: 0.008, sides: 3 });
    });
    face(d, X1, y, z, 'w', () => { tube(d, [[2.4, 1.95], [1.5, 1.95], [1.2, 2.35], [-0.3, 2.35], [-0.6, 1.95], [-2.6, 1.95]], C.cyan, 0.02, -0.04); tube(d, [[2.4, 2.05], [1.55, 2.05], [1.25, 2.45], [-0.35, 2.45], [-0.65, 2.05], [-2.6, 2.05]], C.pink, 0.02, -0.04); d.use('glow'); letters(d, 'GAME', 0.45, 2.0, -0.05, 0xffe06a, { size: 0.24, bar: 0.017 }); });
    face(d, X0, y, z, 'e', () => { neonCat(d, 1.3, 2.18, 0.72, C.pink, C.cyan, -0.05); poster(d, -0.5, 1.0, 0.56, 5, { tilt: 2 }); poster(d, 0.25, 1.05, 0.5, 1, { tilt: -3 }); });
    face(d, x, y, Z0, 's', () => { poster(d, 2.43, 1.0, 0.4, 5); poster(d, 0.275, 1.05, 0.46, 4, { tilt: -2 }); for (let k = 0; k < 3; k++) pixels(d, ART.heart, 0.55 - k * 0.36, 2.2, -0.04, 0.042, { a: 0xff4f6f }); });
    // Outside: big cabinet front, pixel cat on the roof
    face(d, X0 - r_t, y, z, 'w', () => { sign(d, 1.2, 2.06, 2.7, 0.62, 0x140f24, 'ARCADE', C.pink, { frame: C.cyan, size: 0.36 }); tube(d, [[-0.2, 0.1], [-0.2, 2.8], [-2.8, 2.8]], C.cyan, 0.018, -0.03); tube(d, [[2.95, 0.3], [2.95, 2.8]], C.pink, 0.018, -0.03); });
    face(d, x, y, Z0 - r_t, 'n', () => { sign(d, -0.85, 2.12, 1.9, 0.5, 0x140f24, 'PLAY', C.cyan, { frame: C.pink, size: 0.3 }); for (const px of [0.55, 1.35]) pixels(d, ART.invader, px + 0.4, 2.1, -0.03, 0.05, { a: px > 1 ? 0xffd23f : 0x7dffb0, b: 0x2a2448 }); });
    d.use('metal'); for (const q of [-0.55, 0.55]) d.rod([X0 + 0.5, y + 3.0, z + q], [X0 + 0.5, y + 3.5, z + q], 0.03, C.iron, { sides: 5 });
    face(d, X0 + 0.5, y + 3.35, z, 'w', () => { for (const q of [1, -1]) d.at(0, 0, q > 0 ? 0 : -0.0, q > 0 ? 0 : 180, () => { d.use('glow'); pixels(d, ART.cat, 0, 0, -0.06, 0.2, { a: 0xff4f9b, b: 0x140f24, c: 0xffffff, C: 0xffffff }); }); d.use('paint'); for (let k = 0; k < 8; k++) d.box(0, 0.0 + k * 0.2, 0, k > 6 || k < 1 ? 0.6 : 1.55, 0.18, 0.09, 0x140f24, { bevel: 0 }); });
    acUnit(m, 0, 0, 0, { w: 0.001 });
  },
  fish(m, d, r) {
    const { x, y, z, w, d: depth } = r, X0 = x - w / 2, X1 = x + w / 2, Z0 = z - depth / 2, Z1 = z + depth / 2;
    // Tuna under the ceiling: 2.4 m of shop pride
    d.at(x + 0.1, y + 2.42, z - 0.05, 8, () => {
      d.use('clay').ball(0, 0, 0, 1.15, 0.29, 0.2, 0x5f8fae, { sides: 14, rings: 12, top: 0x2f5a7a, bottom: 0xf0ece4 });
      d.use('paint'); d.sheet(2, 1, (u, v) => [-1.05 - 0.45 * u, (v - 0.5) * (0.1 + 0.75 * u), 0], 0x2f5a7a); d.sheet(2, 1, (u, v) => [0.1 - u * 0.5, 0.26 + v * 0.2 * (1 - u), 0], 0xf0b23a); d.sheet(2, 1, (u, v) => [0.0 - u * 0.4, -0.27 - (1 - v) * 0.16 * (1 - u), 0], 0xf0b23a);
      for (const s of [-1, 1]) { d.use('paint').ball(0.86, 0.06, s * 0.125, 0.045, 0.045, 0.02, 0xf6f0e2, { sides: 8, rings: 5 }).ball(0.865, 0.06, s * 0.143, 0.022, 0.022, 0.01, 0x1c1820, { sides: 6, rings: 4 }); d.sheet(2, 1, (u, v) => [0.45 - u * 0.4, -0.05 - v * 0.09 - u * 0.1, s * (0.19 + 0.08 * u)], 0x2f5a7a); }
      d.use('straw').rod([0.6, 0.2, 0], [0.6, 0.5, 0], 0.012, 0xe3c98c, { sides: 4 }).rod([-0.6, 0.18, 0], [-0.6, 0.5, 0], 0.012, 0xe3c98c, { sides: 4 });
    });
    // Cold light tubes
    for (const px of [X0 + 1.1, X1 - 1.1]) { d.use('metal').box(px, y + 2.82, z, 0.16, 0.06, 2.6, 0x8fa4ae, { bevel: 0 }); d.use('glow').rod([px, y + 2.79, z - 1.2], [px, y + 2.79, z + 1.2], 0.026, 0xcfeeff, { sides: 6 }); }
    const price = (px, py, n, c) => { d.use('paper'); card(d, px, py, -0.018, 0.3, 0.22, [0xffd76a, 0xf6f0e2, 0xff9a8a][c]); d.use('paint'); letters(d, n, px, py + 0.055, -0.023, 0xb5332a, { size: 0.11, bar: 0.009, sides: 3 }); };
    face(m, x, y, Z0, 's', () => { m.use('paint').box(0, 2.0, -0.015, 4.6, 0.56, 0.04, 0x1f5a74, { bevel: 0 }); m.use('paint'); fish(m, 1.6, 2.28, -0.04, 0.62, 0xf6f0e2, 0x1f5a74); fish(m, 0.4, 2.28, -0.04, 0.62, 0xffd76a, 0x1f5a74); fish(m, -0.8, 2.28, -0.04, 0.62, 0xff9a7a, 0x1f5a74); letters(m, ['fish'], -1.85, 2.08, -0.05, 0xf6f0e2, { size: 0.4, bar: 0.022 }); });
    face(d, x, y, Z0, 's', () => { for (let k = 0; k < 7; k++) price(2.35 - k * 0.78, 1.56 + (k % 2) * 0.05, ['120', '90', '240', '77', '410', '19', '74'][k], k % 3); });
    face(m, X0, y, z, 'e', () => { poster(m, -1.2, 1.0, 0.6, 2, { tilt: 2 }); poster(m, -0.4, 1.1, 0.5, 3, { tilt: -2 }); m.use('metal').box(1.0, 2.05, -0.13, 0.5, 0.12, 0.2, 0xb6bdc7, { bevel: 0.01 }); m.at(1.0, 2.36, -0.14, () => { m.use('metal'); lathe2(m, 0.24, 0xe4e7ea); m.use('paint'); dot(m, 0, 0, -0.054, 0.19, 0xf6f0e2, { sides: 16 }); m.rod([0, 0, -0.06], [0.1, 0.1, -0.06], 0.009, 0xb5332a, { sides: 3 }); }); });
    face(m, X1, y, z, 'w', () => { m.at(-2.0, 0, 0, () => { m.use('plank').box(1.08, 2.42, -0.02, 1.36, 0.07, 0.04, 0x274a5c, { bevel: 0 }); for (let k = 0; k < 4; k++) { m.use('post').rod([1.6 - k * 0.32, 1.35, -0.03], [1.52 - k * 0.32, 2.4, -0.03], 0.014, 0xb98a58, { sides: 4 }); m.use('metal').box(1.52 - k * 0.32, 2.2, -0.04, 0.12 + (k % 2) * 0.05, 0.2, 0.02, k % 2 ? 0x8b8f99 : 0xc6ccd4, { bevel: 0 }); } }); });
    face(d, x, y, Z1 + r_t, 's', () => { sign(d, -1.6, 2.02, 2.3, 0.62, 0x102a3a, 'FISH', C.cyan, { frame: C.pink, size: 0.36 }); d.use('glow'); d.at(0.6, 2.32, -0.06, () => { const q = [[-0.6, 0], [-0.3, 0.2], [0.1, 0.22], [0.4, 0.04], [0.65, 0.22], [0.65, -0.2], [0.4, -0.02], [0.1, -0.2], [-0.3, -0.18], [-0.6, 0]]; d.line(q.map(([a, b]) => [a, b, 0]), 0.02, C.lantern, { sides: 5 }); d.line(arc(-0.34, 0.05, 0, 0.035, 0, 360, 6), 0.013, C.gold, { sides: 4 }); }); });
  },
  wash(m, d, r) {
    const { x, y, z, w, d: depth } = r, X0 = x - w / 2, X1 = x + w / 2, Z0 = z - depth / 2, Z1 = z + depth / 2;
    // Dryers in the wall: big round doors with clothes behind glass
    const dryer = (px, py, c, on) => {
      m.use('paint').box(px, py, -0.02, 0.72, 0.72, 0.06, 0xe4dfd0, { bevel: 0.015 }); m.at(px, py + 0.36, -0.045, () => { m.use('metal'); ringOf(m, 0.28, 0.035, 0xb6bdc7); m.use('glow'); dot(m, 0, 0, -0.008, 0.26, on ? 0x7a4a20 : 0x1d3040, { sides: 18 }); m.use('cloth'); for (const [a, b, q, e] of [[-0.08, -0.1, 0.12, c], [0.07, -0.12, 0.11, shade(c, 0.35)], [0.02, -0.02, 0.09, 0xf3efe6]]) dot(m, a, b, -0.014, q, e, { sides: 7, ry: q * 0.72 }); });
    };
    face(m, X0, y, z, 'e', () => { for (let k = 0; k < 3; k++) { dryer(0.95 - k * 0.86, 1.02, [0xe2483d, 0x4fa6b8, 0xf0b23a][k], k === 1); dryer(0.95 - k * 0.86, 1.8, [0x8a5fc0, 0xff8a5a, 0x57b45c][k], k === 2); } });
    face(m, x, y, Z0, 's', () => { highShelf(m, 0.4, 2.05, 3.4, 0x4fae9c, (a, b, yy, zz) => { for (let k = 0; k < 13; k++) { const px = a + ((b - a) * k) / 12, c = [0xff7a3c, 0x3a8fc0, 0xffd23f, 0x57b45c, 0xe2483d][k % 5]; if (k % 3) { m.use('plastic').box(px, yy, zz, 0.17, 0.24, 0.12, c, { bevel: 0.015 }); m.use('paint'); dot(m, px, yy + 0.13, zz - 0.0625, 0.05, 0xfffaf0, { sides: 8 }); } else turned(m.use('plastic'), px, yy, zz, [[0, 0.07], [0.16, 0.07], [0.2, 0.03], [0.26, 0.035]], c, { sides: 8, lid: 0xfffaf0 }); } }); m.use('paint'); letters(m, 'KEEP CLEAN', 0.4, 1.62, -0.012, 0x2f7f7c, { size: 0.16, bar: 0.012, sides: 3 }); });
    face(m, X1, y, z, 'w', () => { poster(m, -1.5, 1.0, 0.6, 3, { tilt: 2 }); poster(m, 1.5, 1.05, 0.55, 4, { tilt: -2 }); m.use('paint').at(-0.95, 1.4, -0.012, () => { for (const [a, b, q] of [[0, 0, 0.2], [0.24, 0.22, 0.12], [-0.2, 0.3, 0.09], [0.05, 0.42, 0.07]]) { dot(m, a, b, 0, q, 0x8fd8e8, { sides: 16 }); dot(m, a + q * 0.35, b + q * 0.35, -0.002, q * 0.22, 0xffffff, { sides: 7 }); } }); });
    // Line with socks under the ceiling
    d.use('straw').rod([X0, y + 2.52, z + 0.9], [X1, y + 2.6, z + 0.5], 0.008, 0xe3c98c, { sides: 3 });
    for (let k = 0; k < 9; k++) { const t = (k + 0.7) / 9.4, px = X0 + t * w, py = y + 2.52 + t * 0.08, pz = z + 0.9 - t * 0.4, c = [0xe2483d, 0xf0b23a, 0x4fa6b8, 0xf3efe6, 0x8a5fc0][k % 5]; d.use('cloth').box(px, py - 0.27, pz, 0.09, 0.27, 0.03, c, { bevel: 0 }).box(px + 0.035, py - 0.32, pz, 0.16, 0.08, 0.035, c, { bevel: 0 }).box(px, py - 0.07, pz, 0.1, 0.035, 0.036, shade(c, 0.5), { bevel: 0 }); }
    for (const px of [x - 1.2, x + 1.2]) { d.use('metal').box(px, y + 2.82, z, 0.18, 0.06, 1.7, 0x9fb4ae, { bevel: 0 }); d.use('glow').rod([px, y + 2.79, z - 0.78], [px, y + 2.79, z + 0.78], 0.028, 0xfff2cc, { sides: 6 }); }
    face(d, x, y, Z1 + r_t, 's', () => { sign(d, 0.5, 2.06, 2.2, 0.56, 0x0f3b3a, 'LAUNDRY', C.mint, { frame: C.cyan, size: 0.27 }); d.use('glow'); for (const [a, b, q, c] of [[-2.1, 2.3, 0.24, C.cyan], [-1.72, 2.58, 0.13, C.pink], [-2.35, 2.66, 0.1, C.mint], [-1.6, 2.24, 0.08, C.cyan]]) d.line(arc(a, b, -0.05, q, 0, 360, 14), 0.014, c, { sides: 4 }); });
  },
  kites(m, d, r) {
    const { x, y, z, w, d: depth } = r, X0 = x - w / 2, X1 = x + w / 2, Z0 = z - depth / 2, Z1 = z + depth / 2;
    const pair = [[0xe2483d, 0xffd23f], [0x2f8f94, 0xf6e3bd], [0x7a4fa0, 0xff8a5a], [0xf0b23a, 0x2f5a9a], [0xff6f91, 0xf6f0e2]];
    face(m, x, y, Z0, 's', () => { for (let k = 0; k < 4; k++) kite(m, 1.75 - k * 1.05, 1.62 + (k % 2) * 0.12, -0.03, 0.78, ...pair[k], { roll: (k % 2 ? 8 : -9), tail: false }); });
    // Pegboard with tools and spools
    face(m, X0, y, z, 'e', () => {
      m.use('plank').box(-1.1, 1.0, -0.012, 1.7, 1.25, 0.03, 0x8a5f3c, { bevel: 0 });
      for (let k = 0; k < 5; k++) { m.use('post').rod([-0.42 - k * 0.22, 1.72, -0.045], [-0.42 - k * 0.22, 1.98, -0.045], 0.018, [0xe2483d, 0x2f6fb5, 0xf0b23a, 0x3a3440, 0xe2483d][k], { sides: 6 }); m.use('metal').box(-0.42 - k * 0.22, 1.5, -0.045, 0.035 + (k % 2) * 0.05, 0.24, 0.016, 0xc6ccd4, { bevel: 0 }); }
      for (let k = 0; k < 4; k++) m.at(-0.5 - k * 0.3, 1.22, -0.03, { pitch: -90 }, () => m.use('straw').lathe(0, 0, 0, [[0, 0.09], [0.012, 0.09], [0.012, 0.06], [0.036, 0.06], [0.036, 0.09], [0.046, 0.09]], [0xe2483d, 0x4fa6b8, 0xffd23f, 0x57b45c][k], { sides: 10 }));
    });
    face(m, x, y, Z1, 'n', () => { poster(m, -2.2, 1.0, 0.42, 4, { tilt: 2 }); poster(m, 0.525, 1.05, 0.4, 1, { tilt: -3 }); });
    highRolls(m, X1, y, z);
    // Kites and a dragon under the ceiling
    kite(d, x - 1.3, y + 2.5, z + 0.7, 0.9, 0xff6f91, 0xffd23f, { yaw: 30, roll: 60, tail: false }); kite(d, x + 1.5, y + 2.55, z + 1.1, 0.8, 0x4fa6b8, 0xf6f0e2, { yaw: -40, roll: -70, tail: false });
    for (let k = 0; k < 9; k++) { const t = k / 8, px = x - 1.9 + t * 3.6, pz = z - 0.6 + Math.sin(t * 6) * 0.35, r0 = 0.17 - t * 0.09; d.at(px, y + 2.42 + Math.sin(t * 7) * 0.08, pz, { yaw: Math.cos(t * 6) * 30 }, () => { d.use('paper'); d.at(0, 0, 0, { roll: 90 }, () => d.lathe(0, -0.19, 0, [[0, r0 * 0.9], [0.19, r0], [0.38, r0 * 0.86]], k % 2 ? 0xe2483d : 0xf0b23a, { sides: 9, open: true })); if (!k) { d.use('paint').ball(-0.26, 0.02, 0, 0.17, 0.15, 0.15, 0xe2483d, { sides: 9, rings: 6 }); for (const s of [-1, 1]) d.ball(-0.34, 0.09, s * 0.09, 0.045, 0.045, 0.045, 0xfffaf0, { sides: 7, rings: 5 }).ball(-0.375, 0.09, s * 0.1, 0.02, 0.02, 0.02, 0x1c1820, { sides: 5, rings: 4 }).lathe(-0.2, 0.12, s * 0.07, [[0, 0.03], [0.16, 0]], 0xf0b23a, { sides: 5 }); } }); }
    for (const [px, pz] of [[17.4, -18.3], [19.2, -17.2]]) shadeLamp(d, px, y + 2.12, pz, 0.24, 0x2f7f7c, 0xffd58a, y + 2.9);
    face(d, x, y, Z1 + r_t, 's', () => { sign(d, -0.6, 2.05, 1.9, 0.56, 0x2b1a14, 'KITES', C.gold, { frame: C.lantern, size: 0.3 }); kite(d, 1.95, 2.42, -0.06, 0.6, 0xe2483d, 0xffd23f, { roll: 12 }); });
    face(d, X0 - r_t, y, z, 'w', () => { blade(d, 1.7, 2.02, 0.44, 0.86, 0x2b1a14, ['wind'], C.gold, { frame: C.lantern, size: 0.32 }); });
  },
};
const r_t = 0.17;
const lathe2 = (m, r, c) => m.at(0, 0, 0, { pitch: -90 }, () => m.lathe(0, 0, 0, [[0, r], [0.05, r]], c, { sides: 16 }));
const ringOf = (m, r, b, c) => m.line(arc(0, 0, 0, r, 0, 360, 16), b, c, { sides: 5 });
/** Rolls of paper in a rack above the shelf */
function highRolls(m, X1, y, z) {
  face(m, X1, y, z, 'w', () => { for (let k = 0; k < 2; k++) { m.use('plank').box(0, 2.02 + k * 0.32, -0.13, 3.2, 0.03, 0.26, 0x7a4a32, { bevel: 0 }); for (let i = 0; i < 6; i++) { const px = 1.3 - i * 0.52, c = [0xe2483d, 0xf0b23a, 0x4fa6b8, 0xf6e3bd, 0xff8fb0, 0x57b45c][(i + k * 2) % 6]; m.use('paper').rod([px - 0.2, 2.12 + k * 0.32, -0.12], [px + 0.2, 2.12 + k * 0.32, -0.12], 0.06, c, { sides: 7, end: 0xf6f0e2 }); if (i % 2) m.rod([px - 0.18, 2.2 + k * 0.32, -0.15], [px + 0.2, 2.2 + k * 0.32, -0.15], 0.045, shade(c, 0.3), { sides: 7, end: 0xf6f0e2 }); } } });
}

/** One house. m = solid parts, d = hanging and shining parts */
export function buildRoom(m, d, r) {
  const k = SKIN[r.style], half = 0.08, low = 0.62, t = 0.16;
  // Walls: two skins, a lower band on both sides
  for (const p of roomPieces(r)) {
    if (p.role === 'ceiling') {
      m.use('plank').box(p.x, p.y, p.z, p.w, p.h, p.d, k.ceiling, { bevel: 0, top: shade(k.wood, -0.1), bottom: k.ceiling });
      const n = Math.round(r.w / 1.25);
      if (r.style !== 'tea') for (let i = 0; i <= n; i++) m.use(r.style === 'arcade' ? 'metal' : 'beam').box(r.x - r.w / 2 + 0.07 + (i * (r.w - 0.14)) / n, r.y + 2.78, r.z, 0.13, 0.125, r.d, k.wood, { bevel: 0 });
      continue;
    }
    const along = p.side === 'n' || p.side === 's', sgn = p.side === 'n' || p.side === 'w' ? -1 : 1, put = (off, [fin, col], y, h, th) => { if (h > 0.02) m.use(fin === 'plank' && !along ? 'beam' : fin).box(p.x + (along ? 0 : off * sgn), y, p.z + (along ? off * sgn : 0), along ? p.w : th, h, along ? th : p.d, col, { bevel: 0 }); };
    put(half / 2, k.out, p.y, p.h, half);
    put(-half / 2, k.in, p.y, p.h, half);
    if (p.y < r.y + 0.01) { const h = Math.min(low, p.h - 0.04); put(half + 0.008, k.outLow, p.y, h, 0.03); put(-half - 0.008, k.inLow, p.y, h, 0.03); put(half + 0.016, ['plank', k.wood], p.y + h, 0.05, 0.05); put(-half - 0.012, ['plank', k.wood], p.y + h, 0.04, 0.045); }
  }
  // Frames around doors and windows, on the wall and never in the opening
  for (const o of r.openings) {
    const along = o.side === 'n' || o.side === 's', sgn = o.side === 'n' || o.side === 'w' ? -1 : 1, cx = along ? r.x + o.at : r.x + sgn * (r.w / 2 + half), cz = along ? r.z + sgn * (r.d / 2 + half) : r.z + o.at;
    const y0 = o.kind === 'window' ? (o.y ?? 0.85) : 0, h = o.h ?? (o.kind === 'window' ? 0.8 : 1.9), W = o.w, th = t + 0.09;
    m.at(cx, r.y, cz, along ? 0 : 90, () => {
      for (const s of [-1, 1]) m.use('post').box(s * (W / 2 + 0.044), y0, 0, 0.1, h + (o.kind === 'window' ? 0 : 0.02), th, k.wood, { bevel: 0.012 });
      m.use('plank').box(0, y0 + h - 0.006, 0, W + 0.3, 0.11, th + 0.04, k.wood, { bevel: 0.014 });
      if (y0) m.box(0, y0 - 0.069, 0, W + 0.28, 0.075, th + 0.1, shade(k.wood, 0.16), { bevel: 0.012 });
      else m.use('metal').box(0, -0.012, 0, W, 0.02, t, 0x6a6470, { bevel: 0 });
    });
  }
  // Corner posts and the beam on top of the wall
  const X = r.w / 2 + t, Z = r.d / 2 + t;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.use('post').box(r.x + sx * (X - 0.06), r.y, r.z + sz * (Z - 0.06), 0.192, 2.92, 0.192, k.wood, { bevel: 0.016 });
  for (const s of [-1, 1]) { m.use('plank').box(r.x, r.y + 2.76, r.z + s * (Z + 0.01), X * 2, 0.16, 0.08, k.wood, { bevel: 0 }); m.use('beam').box(r.x + s * (X + 0.01), r.y + 2.76, r.z, 0.08, 0.16, Z * 2, k.wood, { bevel: 0 }); }
  if (k.roof) tileRoof(m, r.x, r.y + 3.02, r.z, X * 2, Z * 2, k.roof[0], { over: k.roof[1] });
  else flatRoof(m, r.x, r.y + 3.08, r.z, X * 2, Z * 2, ...k.flat);
  DRESS[r.style](m, d, r);
}
