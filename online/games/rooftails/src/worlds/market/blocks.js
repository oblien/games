// One drawing per `style` of layout.solids. Every function gets the solid itself, so size and place always match the collision.
// (m, s, d): m = solid parts, d = small and hanging parts that cast no shadow.
import {
  ART, C, acUnit, arc, awning, bamboo, blade, bulbs, card, doorLeaf, dot, face, fish, flat, flatFront, greens, kite, lathe, letters, litWindow, mix, neonCat, paperLantern, paw, pipe, pixels, poster, ring, roller, shade, sign, tileRoof, tube, turned,
} from './parts.js';

const corners = (s) => [s.x - s.w / 2, s.z - s.d / 2, s.x + s.w / 2, s.z + s.d / 2];
/** Middle of the side that looks to `dir`, and its width */
const front = (s, dir) => ({ n: [s.x, s.z - s.d / 2, s.w], s: [s.x, s.z + s.d / 2, s.w], e: [s.x + s.w / 2, s.z, s.d], w: [s.x - s.w / 2, s.z, s.d] })[dir];
const on = (m, s, dir, fn) => { const [x, z, w] = front(s, dir); return face(m, x, s.y, z, dir, () => fn(w)); };
/** Round-ish stone */
const stone = (m, x, y, z, w, h, d, color, jitter = 0.12) => m.use('stone').ball(x, y, z, w / 2, h / 2, d / 2, m.vary(color, 0.12), { sides: 8, rings: 5, jitter, top: shade(color, 0.12) });

export const BLOCKS = {
  // ================================================================ Lantern Row
  /** Three shops under one tiled roof, 5.6 m high */
  shops(m, s, d) {
    m.use('plaster').box(s.x, s.y, s.z, s.w, s.h, s.d, 0x5a2f3a, { bevel: 0 });
    on(m, s, 'e', (w) => {
      // Timber frame
      m.use('post'); for (let k = 0; k <= 3; k++) m.box(-w / 2 + 0.09 + (k * (w - 0.18)) / 3, 0, -0.04, 0.18, s.h - 0.1, 0.16, 0x46262c, { bevel: 0.02 });
      m.use('plank').box(0, 2.62, -0.05, w, 0.2, 0.18, 0x46262c, { bevel: 0.02 }).box(0, 0, -0.03, w, 0.22, 0.12, 0x4a4150, { bevel: 0 }).box(0, 5.2, -0.05, w, 0.18, 0.18, 0x46262c, { bevel: 0.02 });
      const bay = (w - 0.18) / 3, X = [-bay, 0, bay];
      // Seen from the street the left shop is at +x local
      m.at(X[0], 0, 0, () => { m.use('plank').box(0, 0.22, -0.02, bay - 0.2, 0.62, 0.05, 0x8e2f35, { bevel: 0 }); litWindow(m, 0, 0.92, bay - 0.42, 1.15, 0xe29a4c, { nx: 4, ny: 2, shape: 'cat' }); for (let k = 0; k < 5; k++) m.use('paint').box(-0.75 + k * 0.37, 0.27, -0.05, 0.3, 0.52, 0.02, shade(0x8e2f35, k % 2 ? 0.1 : 0), { bevel: 0 }); });
      m.at(X[1], 0, 0, () => { doorLeaf(m, 0.5, 0.86, 1.95, 0x7a3a2c, 0xffb45a); litWindow(m, -0.52, 0.8, 0.86, 1.2, 0xffa94d, { nx: 2, ny: 3 }); m.use('plank').box(-0.52, 0.22, -0.02, 0.98, 0.5, 0.05, 0x6a2c30, { bevel: 0 }); sign(m, 0.5, 2.18, 0.8, 0.3, 0x2b1a24, 'OPEN', C.mint, { size: 0.17 }); });
      m.at(X[2], 0, 0, () => roller(m, 0, bay - 0.36, 2.25, 0x4d7f8c, () => { pixels(m, ART.cat, 0.05, -0.32, 0, 0.115, { a: 0xffb12f, b: 0x2b2430, c: 0xff6f91, C: 0xff6f91 }); letters(m, 'ZZZ', -0.68, 0.32, -0.01, 0xfff0d2, { size: 0.2, bar: 0.014 }); }));
      // Upper floor
      for (const [k, c] of [[0, 0xf0a350], [1, 0xc65a74], [2, 0xe8b060]]) litWindow(m, X[k], 3.45, bay - 0.7, 1.15, c, { nx: 4, ny: 3, shape: k === 1 ? 'cat' : undefined });
      m.use('plank').box(-bay / 2, 3.0, -0.42, bay * 2 - 0.1, 0.09, 0.8, 0x5a333a, { bevel: 0.015 });
      for (let k = 0; k < 15; k++) m.use('post').rod([-bay * 1.5 + 0.16 + k * 0.314, 3.08, -0.79], [-bay * 1.5 + 0.16 + k * 0.314, 3.68, -0.79], 0.018, 0x8e3a38, { sides: 4, ends: false });
      m.use('plank').box(-bay / 2, 3.68, -0.79, bay * 2 - 0.1, 0.06, 0.09, 0x8e3a38, { bevel: 0 });
      acUnit(m, X[2] - 0.45, 2.95, 0xb9b4aa);
      pipe(m, [[w / 2 - 0.34, 0.2], [w / 2 - 0.34, 5.1]], 0.045, 0x6d4a44);
    });
    on(d, s, 'e', (w) => {
      const bay = (w - 0.18) / 3;
      sign(d, 0.0, 4.75, 1.7, 0.42, 0x2b1420, ['ra', 'dash', 'me', 'n'], C.lantern, { frame: C.gold, size: 0.29, z: -0.16 });
      blade(d, bay * 0.5 + 0.02, 2.95, 0.56, 2.1, 0x24122a, ['tea', 'moon', 'fish'], C.pink, { frame: C.cyan });
      blade(d, -bay * 1.5 + 0.12, 2.9, 0.5, 1.3, 0x2a1016, ['tea'], C.gold, { frame: C.lantern, size: 0.36 });
      neonCat(d, bay, 4.72, 0.5, C.pink, C.cyan, -0.1);
      for (let k = 0; k < 3; k++) greens(d, -bay * 1.1 + k * 1.05, 3.1, -0.62, 0.5, 0.14, [0xff6f91, 0xffd23f, 0xffffff], 5);
    });
    on(m, s, 's', () => { poster(m, 0.45, 0.75, 0.55, 1, { tilt: 3 }); poster(m, -0.3, 0.7, 0.5, 5, { tilt: -4 }); pipe(m, [[0.9, 0], [0.9, 5.2]], 0.05); m.use('metal').box(-0.4, 2.2, -0.1, 0.5, 0.7, 0.18, 0x6d7482, { bevel: 0.015 }); });
    on(m, s, 'n', () => { poster(m, -0.35, 0.8, 0.6, 0, { tilt: 2 }); poster(m, 0.42, 0.85, 0.5, 3, { tilt: -3 }); sign(m, 0, 2.5, 1.5, 0.5, 0x7a1f2a, 'NOODLES', C.gold, { frame: C.lantern, size: 0.2 }); });
    tileRoof(m, s.x, s.y + s.h, s.z, s.w, s.d, 0x7a3a3c, { over: 0.55, pitch: 0.55 });
  },
  /** Base of the giant lucky cat */
  plinth(m, s, d) {
    const g = C.gold, red = 0xb5302c;
    m.use('paint').box(s.x, s.y, s.z, s.w, s.h, s.d, red, { bevel: 0.03 });
    m.box(s.x, s.y, s.z, s.w + 0.1, 0.22, s.d + 0.1, 0x3a2036, { bevel: 0.02 }).box(s.x, s.y + s.h - 0.24, s.z, s.w + 0.14, 0.24, s.d + 0.14, 0x7a1f2a, { bevel: 0.03 });
    m.use('metal').box(s.x, s.y + s.h - 0.28, s.z, s.w + 0.08, 0.05, s.d + 0.08, g, { bevel: 0 }).box(s.x, s.y + 0.22, s.z, s.w + 0.05, 0.05, s.d + 0.05, g, { bevel: 0 });
    for (const dir of ['n', 's', 'e', 'w']) on(m, s, dir, (w) => {
      m.use('paint').box(0, 0.42, -0.005, w - 0.24, 1.36, 0.03, 0x8e2426, { bevel: 0 });
      m.use('metal').line([[-w / 2 + 0.16, 0.46, -0.03], [w / 2 - 0.16, 0.46, -0.03], [w / 2 - 0.16, 1.74, -0.03], [-w / 2 + 0.16, 1.74, -0.03], [-w / 2 + 0.16, 0.46, -0.03]], 0.018, g, { sides: 4 });
      if (dir === 'n' || dir === 's') { m.use('glow'); dot(m, 0, 1.12, -0.026, 0.42, 0xffb24a, { sides: 20 }); paw(m, 0, 1.12, -0.03, 0.52, 0x8e2426, 10); }
      else { m.use('glow'); letters(m, dir === 'e' ? ['moon'] : ['tea'], 0, 0.78, -0.045, 0xffc46b, { size: 0.68, bar: 0.032, sides: 5 }); }
    });
    // The cat: 2.3 m, golden bell, one paw is a moving part
    const x = s.x, z = s.z, y = s.y + s.h, W = 0xf1ebdf, O = 0xe8892c;
    m.at(x, y, z, 180, () => {
      m.use('cloth').lathe(0, 0, 0, [[0, 0.66], [0.1, 0.74], [0.24, 0.7]], 0xc0342f, { sides: 18, squash: 0.86, top: 0xc0342f });
      m.use('clay').lathe(0, 0.2, 0, [[0, 0.5], [0.14, 0.6], [0.42, 0.62], [0.72, 0.53], [0.98, 0.38]], W, { sides: 20, squash: 0.86, open: true });
      m.ball(0, 1.5, -0.02, 0.56, 0.47, 0.49, W, { sides: 20, rings: 12 });
      for (const q of [-1, 1]) {
        m.at(q * 0.33, 1.8, 0.02, { roll: q * -22 }, () => { m.use('clay').lathe(0, 0, 0, [[0, 0.21], [0.32, 0]], q < 0 ? W : O, { sides: 8, squash: 0.55, open: true }); m.use('paint'); flatFront(m, [[-0.11, 0.05], [0, 0.23], [0.11, 0.05]], -0.105, 0xff8f8a); });
        m.use('clay').ball(q * 0.27, 0.27, -0.42, 0.16, 0.12, 0.2, W, { sides: 10, rings: 6 });
        // Happy closed eyes
        m.use('paint').line(arc(q * 0.21, 1.53, 0, 0.1, 15, 165, 7).map(([a, b]) => [a, b, -0.5 + Math.abs(a) * 0.12]), 0.02, 0x2b2028, { sides: 5 });
        for (const b of [-0.02, -0.11]) m.line([[q * 0.36, 1.38 + b, -0.4], [q * 0.62, 1.42 + b * 1.6, -0.3]], 0.011, 0x2b2028, { sides: 4 });
        m.use('paint'); m.at(q * 0.34, 1.37, -0.41, { yaw: q * -36 }, () => dot(m, 0, 0, -0.03, 0.075, 0xffa79a, { sides: 10, ry: 0.05 }));
      }
      m.use('clay').ball(-0.27, 1.78, -0.1, 0.24, 0.17, 0.3, O, { sides: 10, rings: 6 });
      m.use('paint').ball(0, 1.43, -0.51, 0.045, 0.032, 0.03, 0xff6f7f, { sides: 8, rings: 5 }).line([[-0.09, 1.35, -0.495], [-0.045, 1.315, -0.505], [0, 1.36, -0.515], [0.045, 1.315, -0.505], [0.09, 1.35, -0.495]], 0.014, 0x2b2028, { sides: 4 });
      m.use('cloth').lathe(0, 1.1, 0, [[0, 0.43], [0.05, 0.45], [0.1, 0.42]], 0xc0342f, { sides: 18, squash: 0.88, open: true });
      m.use('metal').ball(0, 1.04, -0.4, 0.1, 0.1, 0.1, g, { sides: 12, rings: 8 });
      // Big coin
      m.at(-0.12, 0.66, -0.6, { pitch: -8, roll: -8 }, () => { lathe(m, 0, 0, 0.03, [[0, 0.3], [0.06, 0.3]], g, { sides: 18 }); m.use('paint'); dot(m, 0, 0, -0.034, 0.235, shade(g, 0.25), { sides: 18 }); m.use('metal'); letters(m, ['fish'], 0, -0.17, -0.04, 0xa5642c, { size: 0.34, bar: 0.018, sides: 4 }); });
      m.use('clay').ball(-0.36, 0.72, -0.42, 0.15, 0.17, 0.17, W, { sides: 10, rings: 6 }).ball(-0.44, 0.88, -0.2, 0.17, 0.24, 0.22, W, { sides: 10, rings: 6 });
      m.line(arc(0.5, 0.42, 0, 0.3, -70, 100, 6, 'xy').map(([a, b]) => [a, b, 0.36]), 0.1, W, { sides: 8 });
      m.ball(0.45, 1.02, -0.02, 0.17, 0.2, 0.19, W, { sides: 10, rings: 6 });
    });
    bulbs(d, [x - 0.72, y - 0.1, z - 0.72], [x + 0.72, y - 0.1, z - 0.72], 0.1, 9, [0xffd58a, 0xffb24a]);
    bulbs(d, [x - 0.72, y - 0.1, z + 0.72], [x + 0.72, y - 0.1, z + 0.72], 0.1, 9, [0xffd58a, 0xffb24a]);
  },
  planter(m, s, d) {
    const [x0, z0, x1, z1] = corners(s), wood = s.y > 1.6 ? 0x9a6a42 : s.y > 1 ? 0x7f6a4c : 0x7a4a3a, long = s.w > s.d;
    m.use('stone').box(s.x, s.y, s.z, s.w, 0.07, s.d, 0x4a4150, { bevel: 0 });
    for (let k = 0; k < 2; k++) m.use(long ? 'plank' : 'beam').box(s.x, s.y + 0.06 + k * 0.17, s.z, s.w - 0.02, 0.16, s.d - 0.02, m.vary(wood, 0.12), { bevel: 0.014 });
    m.use('plank').box(s.x, s.y + s.h - 0.05, s.z, s.w, 0.05, s.d, shade(wood, 0.12), { bevel: 0.012 });
    m.use('dirt').box(s.x, s.y + s.h - 0.045, s.z, s.w - 0.14, 0.055, s.d - 0.14, 0x3a2a28, { bevel: 0 });
    m.use('metal'); for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) m.box(x, s.y + 0.04, z, 0.06, 0.34, 0.06, 0xb08a4a, { bevel: 0 });
    greens(d, s.x, s.y + s.h, s.z, s.w - 0.3, s.d - 0.3, [0xff6f91, 0xffd23f, 0xf3efe6, 0xc58aff], Math.round(s.w * s.d * 12));
    const n = Math.round(Math.max(s.w, s.d) * 1.7);
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n - 0.5; bamboo(d, s.x + (long ? t * (s.w - 0.3) : m.rand(-0.12, 0.12)), s.y + s.h, s.z + (long ? m.rand(-0.1, 0.1) : t * (s.d - 0.3)), m.rand(2.3, 3)); }
  },
  /** Columns of the big gate. The beam between them is drawn by scene.js */
  post(m, s) {
    m.use('stone').box(s.x, s.y, s.z, s.w + 0.16, 0.24, s.d + 0.16, 0x5a5062, { bevel: 0.03 });
    turned(m.use('paint'), s.x, s.y, s.z, [[0.2, 0.17], [1.8, 0.155], [s.h, 0.145]], 0xb5302c, { sides: 12 });
    m.use('metal'); for (const y of [0.24, 0.62, 2.5]) m.lathe(s.x, s.y + y, s.z, [[0, 0.18], [0.09, 0.178]], C.gold, { sides: 12 });
    m.use('straw').lathe(s.x, s.y + 2.1, s.z, [[0, 0.17], [0.05, 0.2], [0.1, 0.17]], 0xe3c98c, { sides: 10 });
  },
  /** Stove line behind the noodle counter. Cats may walk on it, so everything on top is flat */
  kitchen(m, s, d) {
    m.use('metal').box(s.x, s.y + 0.08, s.z, s.w, s.h - 0.13, s.d - 0.04, 0x9aa2ad, { bevel: 0.015 }).box(s.x, s.y + s.h - 0.06, s.z, s.w, 0.06, s.d, 0xc6ccd4, { bevel: 0.014 }).box(s.x, s.y, s.z + 0.05, s.w - 0.08, 0.1, s.d - 0.12, 0x2b2730, { bevel: 0 });
    face(m, s.x, s.y, s.z - s.d / 2 + 0.02, 'n', () => {
      for (let k = 0; k < 4; k++) { const x = s.w / 2 - 0.46 - k * 0.86; m.use('metal').box(x, 0.16, -0.01, 0.76, 0.5, 0.03, k === 1 ? 0x3a3440 : 0xb6bdc7, { bevel: 0.01 }); m.rod([x - 0.24, 0.6, -0.05], [x + 0.24, 0.6, -0.05], 0.013, 0xe4e7ea, { sides: 5 }); if (k === 1) { m.use('glow'); card(m, x, 0.24, -0.03, 0.56, 0.26, 0xc7401c, 0xff8a3a); } else m.use('plastic').fine(() => { for (const q of [-0.12, 0, 0.12]) dot(m, x + q, 0.71, -0.026, 0.028, 0x2b2730, { sides: 8 }); }); }
    });
    for (const [x, r] of [[3.75, 0.17], [4.35, 0.14], [6.1, 0.18]]) { m.use('metal').lathe(x, s.y + s.h, s.z, [[0, r], [0.012, r - 0.01]], 0x2b2730, { sides: 14 }); d.use('glow').lathe(x, s.y + s.h + 0.012, s.z, [[0, r * 0.62], [0.004, r * 0.6]], 0xff6a2a, { sides: 12 }); }
    m.use('plank').box(5.2, s.y + s.h, s.z, 0.5, 0.022, 0.3, 0xc79a63, { bevel: 0 });
  },
  /** Head of the staircase from the street */
  hut(m, s, d) {
    m.use('plaster').box(s.x, s.y, s.z, s.w, s.h, s.d, 0x4c5a72, { bevel: 0.02 }).use('paint').box(s.x, s.y, s.z, s.w + 0.03, 0.5, s.d + 0.03, 0x32405a, { bevel: 0 });
    m.use('metal').box(s.x - 0.05, s.y + s.h - 0.02, s.z - 0.12, s.w + 0.3, 0.1, s.d + 0.5, 0x2d3a50, { bevel: 0.02 });
    on(m, s, 'n', () => { doorLeaf(m, 0.3, 0.88, 1.92, 0x2f7f7c, 0xd6f0a0, { finish: 'paint' }); sign(m, 0.3, 2.14, 0.8, 0.27, 0x0f3b2a, 'EXIT', 0x8dffb0, { size: 0.16 }); m.use('metal').box(-0.52, 1.0, -0.06, 0.34, 0.5, 0.1, 0xb6bdc7, { bevel: 0.012 }); m.use('paint'); flatFront(m, [[-0.6, 1.14], [-0.52, 1.34], [-0.44, 1.14]], -0.118, 0xffd23f); poster(m, -0.52, 1.62, 0.3, 3, { tilt: 4 }); });
    on(m, s, 'w', () => { poster(m, 0, 0.7, 0.62, 4, { tilt: -3 }); pipe(m, [[-0.4, 0], [-0.4, 2.4]], 0.04); });
    on(d, s, 'n', () => { d.use('glow').ball(-0.52, 2.35, -0.2, 0.07, 0.07, 0.07, 0xffd58a, { sides: 8, rings: 5 }); });
  },

  // ================================================================ Tea Gardens
  pond(m, s, d) {
    const [x0, z0, x1, z1] = corners(s), y = s.y;
    d.use('water').quad([x0 + 0.2, y + 0.15, z1 - 0.2], [x1 - 0.2, y + 0.15, z1 - 0.2], [x1 - 0.2, y + 0.15, z0 + 0.2], [x0 + 0.2, y + 0.15, z0 + 0.2], 0x1f6a72, 0x2c8a86, 0x1d5562, 0x174a5a);
    m.use('stone').box(s.x, y - 0.02, s.z, s.w - 0.2, 0.06, s.d - 0.2, 0x1d3a42, { bevel: 0 });
    const ringOf = (n, a, b, dx, dz) => { for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, L = (Math.abs(dx) + Math.abs(dz)) / n; stone(m, a + dx * t, y + 0.12, b + dz * t, dx ? L * 1.12 : 0.36, 0.34 + m.random() * 0.1, dx ? 0.36 : L * 1.12, 0x7a7484); } };
    ringOf(8, x0, z0 + 0.14, s.w, 0); ringOf(8, x0, z1 - 0.14, s.w, 0); ringOf(7, x0 + 0.14, z0, 0, s.d); ringOf(7, x1 - 0.14, z0, 0, s.d);
    // Koi, lilies, a small stone lamp in the middle
    const koi = (x, z, a, c1, c2) => d.at(x, y + 0.156, z, a, () => { d.use('clay').ball(0, 0, 0, 0.06, 0.012, 0.2, c1, { sides: 8, rings: 5 }); d.ball(0, 0.004, -0.05, 0.045, 0.012, 0.06, c2, { sides: 6, rings: 4 }); flat(d, 0, 0.004, 0.23, 0.12, 0.1, c1, 45); });
    koi(-19.1, -5.0, 30, 0xff7a3c, 0xf6f0e2); koi(-18.2, -3.9, -70, 0xf6f0e2, 0xe2483d); koi(-17.7, -5.1, 150, 0xffb12f, 0xff7a3c); koi(-19.3, -3.8, 100, 0xf6f0e2, 0x2b2430); koi(-18.6, -4.6, 200, 0xe2483d, 0xf6f0e2);
    for (const [x, z, r] of [[-19.5, -4.3, 0.17], [-19.2, -4.15, 0.12], [-17.4, -4.2, 0.18], [-17.65, -3.75, 0.13], [-18.4, -5.4, 0.15]]) { d.use('leaf').disc(Array.from({ length: 9 }, (_, k) => { const a = 0.3 + (k / 8) * 5.7; return [x + Math.cos(a) * r, y + 0.165, z - Math.sin(a) * r]; }), m.vary(0x5a9a4c, 0.15)); if (r > 0.16) for (let k = 0; k < 6; k++) { const a = k * 1.05; d.use('leaf').ball(x + Math.cos(a) * 0.035, y + 0.2, z + Math.sin(a) * 0.035, 0.03, 0.035, 0.03, 0xffa8c8, { sides: 5, rings: 3, top: 0xffe0ea }); } }
    m.use('stone').box(s.x + 0.1, y + 0.05, s.z + 0.1, 0.34, 0.2, 0.34, 0x7a7484, { bevel: 0.03 }); turned(m, s.x + 0.1, y + 0.24, s.z + 0.1, [[0, 0.09], [0.4, 0.075]], 0x8a8494, { sides: 8 });
    m.box(s.x + 0.1, y + 0.64, s.z + 0.1, 0.36, 0.07, 0.36, 0x7a7484, { bevel: 0.02 }); d.use('glow').box(s.x + 0.1, y + 0.71, s.z + 0.1, 0.2, 0.2, 0.2, 0xffb45a, { bevel: 0 });
    m.use('stone'); for (const q of [-1, 1]) for (const p of [-1, 1]) m.box(s.x + 0.1 + q * 0.12, y + 0.71, s.z + 0.1 + p * 0.12, 0.05, 0.2, 0.05, 0x7a7484, { bevel: 0 }); m.lathe(s.x + 0.1, y + 0.9, s.z + 0.1, [[0, 0.34], [0.06, 0.32], [0.2, 0.1], [0.26, 0.07], [0.34, 0]], 0x8a8494, { sides: 8 });
  },
  /** Bamboo screen */
  fence(m, s, d) {
    const L = Math.max(s.w, s.d), n = Math.round(L / 0.1), wood = s.y > 1.6 ? 0xb88a58 : 0xb79a50;
    m.at(s.x, s.y, s.z, s.w > s.d ? 0 : 90, () => {
      for (let k = 0; k < n; k++) { const x = -L / 2 + ((k + 0.5) * L) / n; m.use('post').rod([x, 0, 0], [x, s.h - 0.06 + (k % 3) * 0.025, 0], 0.047, m.vary(wood, 0.2), { sides: 5, ends: false }); }
      for (const y of [0.24, s.h * 0.52, s.h - 0.24]) for (const z of [-0.05, 0.05]) m.use('plank').rod([-L / 2, y, z], [L / 2, y, z], 0.026, shade(wood, -0.25), { sides: 5 });
      for (const q of [-1, 1]) m.use('post').box(q * (L / 2 - 0.04), 0, 0, 0.1, s.h + 0.05, 0.12, 0x5a4130, { bevel: 0.014 });
      m.use('plank').box(0, s.h - 0.01, 0, L + 0.1, 0.05, 0.16, 0x5a4130, { bevel: 0.014 });
      for (let k = 0; k < 9; k++) { const x = d.rand(-L / 2 + 0.2, L / 2 - 0.2); d.at(0, 0, 0, () => 0); m.use('straw').box(x, s.h * 0.52 - 0.04, 0, 0.035, 0.08, 0.14, 0x4c3a30, { bevel: 0 }); }
    });
  },
  rock(m, s, d) {
    m.use('stone').ball(s.x, s.y + 0.18, s.z, s.w * 0.52, s.h - 0.18, s.d * 0.52, 0x7d7788, { sides: 9, rings: 6, jitter: 0.06, top: 0x9a94a2 });
    stone(m, s.x - 0.38, s.y + 0.1, s.z + 0.34, 0.34, 0.26, 0.3, 0x6d6878); stone(m, s.x + 0.42, s.y + 0.08, s.z - 0.28, 0.3, 0.22, 0.26, 0x6d6878);
    d.use('leaf').ball(s.x - 0.1, s.y + s.h - 0.045, s.z + 0.08, 0.27, 0.05, 0.22, 0x5f8f4c, { sides: 8, rings: 4, jitter: 0.15 });
  },
  /** Iron stove. The warm spot of a zone is in front of it */
  heater(m, s, d) {
    const iron = 0x3a333e, tall = s.h > 0.9;
    m.use('metal').box(s.x, s.y + 0.08, s.z, s.w - 0.04, s.h - 0.14, s.d - 0.04, tall ? 0xb5503a : iron, { bevel: 0.03 }).box(s.x, s.y + s.h - 0.06, s.z, s.w + 0.02, 0.06, s.d + 0.02, shade(iron, 0.12), { bevel: 0.014 });
    for (const q of [-1, 1]) for (const p of [-1, 1]) m.box(s.x + q * (s.w / 2 - 0.07), s.y, s.z + p * (s.d / 2 - 0.07), 0.06, 0.1, 0.06, 0x23202a, { bevel: 0 });
    for (const dir of ['n', 's', 'e', 'w']) on(d, s, dir, (w) => { const h = Math.min(0.34, s.h * 0.5), y = s.h * 0.26; d.use('glow'); card(d, 0, y, 0.002, w * 0.66, h, 0xff4a14, 0xffa63a); m.use('metal'); });
    for (const dir of ['n', 's', 'e', 'w']) on(m, s, dir, (w) => { const h = Math.min(0.34, s.h * 0.5), y = s.h * 0.26; for (let k = 0; k < 4; k++) m.use('metal').box(-w * 0.27 + k * w * 0.18, y, -0.004, 0.018, h, 0.02, iron, { bevel: 0 }); m.box(0, y - 0.03, -0.006, w * 0.74, 0.03, 0.03, shade(iron, 0.15), { bevel: 0 }).box(0, y + h, -0.006, w * 0.74, 0.03, 0.03, shade(iron, 0.15), { bevel: 0 }); });
  },
  pergola(m, s, d) {
    const [x0, z0, x1, z1] = corners(s), wood = 0x6a4a3a;
    for (const x of [x0 + 0.1, s.x, x1 - 0.1]) m.use('beam').box(x, s.y, s.z, 0.12, 0.16, s.d + 0.4, wood, { bevel: 0.02 });
    for (let k = 0; k < 10; k++) m.use('plank').box(s.x, s.y + 0.15, z0 + 0.15 + (k * (s.d - 0.3)) / 9, s.w + 0.5, 0.09, 0.07, m.vary(wood, 0.15), { bevel: 0 });
    // Wisteria: hanging clusters
    for (let k = 0; k < 34; k++) {
      const x = d.rand(x0, x1), z = d.rand(z0, z1), L = d.rand(0.22, 0.5), c = d.vary(k % 3 ? 0xb98af0 : 0xf0a8e0, 0.15);
      d.use('leaf').lathe(x, s.y + 0.08 - L, z, [[0, 0.012], [L * 0.35, 0.05], [L * 0.8, 0.085], [L, 0.05]], shade(c, -0.2), { sides: 5, open: true });
      if (k % 2) d.ball(x + 0.1, s.y + 0.24, z, 0.22, 0.09, 0.2, 0x4f8a45, { sides: 6, rings: 4, jitter: 0.3, top: 0x7db25a });
    }
    for (const [x, z] of [[s.x, z0 + 0.7], [s.x, z1 - 0.7]]) { d.use('metal').rod([x, s.y - 0.12, z], [x, s.y, z], 0.006, C.black, { sides: 3 }); paperLantern(d, x, s.y - 0.56, z, 0.17, 0.44, 0xffc46b, { ribs: 5 }); }
  },

  // ================================================================ Relay Station
  transformer(m, s, d) {
    const main = 0x5f7f86;
    m.use('stone').box(s.x, s.y, s.z, s.w, 0.16, s.d, 0x4a4652, { bevel: 0.02 });
    m.use('paint').box(s.x, s.y + 0.14, s.z, s.w - 0.24, s.h - 0.34, s.d - 0.3, main, { bevel: 0.03 }).box(s.x, s.y + s.h - 0.24, s.z, s.w - 0.1, 0.16, s.d - 0.12, shade(main, 0.14), { bevel: 0.03 });
    for (const dir of ['e', 'w']) on(m, s, dir, (w) => { const n = 9; for (let k = 0; k < n; k++) m.use('metal').box(-w / 2 + 0.2 + (k * (w - 0.4)) / (n - 1), 0.3, 0.03, 0.045, 1.4, 0.14, shade(main, -0.1), { bevel: 0 }); });
    for (const dir of ['n', 's']) on(m, s, dir, (w) => {
      for (const q of [-1, 1]) { m.use('paint').box(q * w * 0.23, 0.26, 0.1, w * 0.42, 1.5, 0.06, shade(main, 0.08), { bevel: 0.015 }); m.use('metal').box(q * w * 0.04 + q * 0.08, 0.95, 0.05, 0.04, 0.22, 0.05, C.chrome, { bevel: 0 }); for (let k = 0; k < 5; k++) m.box(q * w * 0.23, 0.38 + k * 0.055, 0.062, w * 0.3, 0.022, 0.02, shade(main, -0.3), { bevel: 0 }); }
      m.use('paint').at(w * 0.23, 1.32, 0.065, () => { flatFront(m, [[-0.2, -0.16], [0, 0.19], [0.2, -0.16]], 0, 0xffd23f); flatFront(m, [[0.03, 0.09], [-0.05, 0.0], [0.0, 0.0], [-0.03, -0.11], [0.055, 0.015], [0.01, 0.015]], -0.004, 0x2b2430); });
      poster(m, -w * 0.24, 0.95, 0.36, 5, { z: 0.06, tilt: -4 });
    });
    on(d, s, 'n', () => { d.use('glow'); for (let k = 0; k < 5; k++) dot(d, -0.6 + k * 0.09, 1.62, 0.062, 0.022, [0x7dffb0, 0x7dffb0, 0xffc24a, 0x7dffb0, 0xff5a5a][k], { sides: 7 }); });
    for (let k = 0; k < 3; k++) { const x = s.x - 0.6 + k * 0.6; turned(m.use('clay'), x, s.y + s.h - 0.09, s.z, [[0, 0.09], [0.05, 0.1], [0.07, 0.06], [0.12, 0.1], [0.15, 0.06], [0.2, 0.09], [0.23, 0.05], [0.3, 0.04]], 0x9a4a32, { sides: 9, lid: 0xb9c0ca }); }
  },
  /** Row of server cabinets */
  cabinets(m, s, d) {
    m.use('metal').box(s.x, s.y, s.z, s.w - 0.04, s.h, s.d, 0x343a4a, { bevel: 0.02 });
    on(m, s, s.face, (w) => {
      const n = 4, a = w / n;
      for (let k = 0; k < n; k++) {
        const x = -w / 2 + (k + 0.5) * a;
        m.use('metal').box(x, 0.1, -0.005, a - 0.05, s.h - 0.2, 0.05, 0x454d61, { bevel: 0.012 }); m.use('glass').box(x, 0.34, -0.03, a - 0.22, s.h - 0.62, 0.012, 0x141c28, { bevel: 0 });
        d.at(...(() => { const [fx, fz] = front(s, s.face); return [fx, s.y, fz]; })(), -90, () => { d.use('glow'); for (let j = 0; j < 7; j++) { for (let i = 0; i < 5; i++) if (d.random() > 0.35) card(d, x + 0.22 - i * 0.075, 0.42 + j * 0.16, -0.04, 0.034, 0.018, [0x4fe3ff, 0x7dffb0, 0xffc24a, 0xff4f8b][Math.floor(d.random() * 4)]); card(d, x - 0.2, 0.4 + j * 0.16, -0.04, 0.12, 0.05, j % 3 ? 0x1d4a5c : 0x2a7f9a); } });
        m.use('paint'); letters(m, String([1, 2, 4, 7][k]), x + 0.3, s.h - 0.2, -0.034, 0xe9b32e, { size: 0.09, bar: 0.007, sides: 3 });
      }
      m.use('paint').box(0, s.h - 0.02, 0, w + 0.05, 0.06, 0.2, 0xe9b32e, { bevel: 0 });
    });
    for (let k = 0; k < 6; k++) m.use('plastic').line([[s.x - 0.2, s.y + s.h - 0.02, s.z - 1.6 + k * 0.6], [s.x - 0.24, s.y + s.h + 0.12 + (k % 2) * 0.05, s.z - 1.4 + k * 0.6], [s.x - 0.2, s.y + s.h - 0.02, s.z - 1.15 + k * 0.6]], 0.022, [0x2b2730, 0xb5432f, 0x2f6fb5][k % 3], { sides: 5 });
  },
  /** Ventilation duct: a bridge for cats */
  duct(m, s) {
    const n = Math.round(s.w / 0.42);
    m.use('metal').box(s.x, s.y + 0.1, s.z, s.w, s.h - 0.1, s.d - 0.06, 0x98a1ad, { bevel: 0.02 });
    for (let k = 0; k <= n; k++) m.box(s.x - s.w / 2 + 0.03 + (k * (s.w - 0.06)) / n, s.y + 0.08, s.z, 0.05, s.h - 0.08, s.d, 0xb6bdc7, { bevel: 0 });
    for (let k = 0; k < 4; k++) m.box(s.x - s.w / 2 + 0.4 + k * 0.9, s.y, s.z, 0.08, 0.12, s.d - 0.1, 0x3b3440, { bevel: 0 });
    face(m, s.x, s.y, s.z - s.d / 2, 'n', () => { for (const x of [-1, 0.6]) { m.use('plain'); card(m, x, 0.2, 0.002, 0.6, 0.3, 0x1c1820); m.use('metal'); for (let k = 0; k < 5; k++) m.box(x, 0.215 + k * 0.057, -0.004, 0.6, 0.022, 0.026, 0x7d8694, { bevel: 0, pitch: 22 }); } });
    face(m, s.x, s.y, s.z + s.d / 2, 's', () => { m.use('paint'); letters(m, 'AIR 7', 0.4, 0.22, 0.02, 0xe9b32e, { size: 0.2, bar: 0.014, sides: 4 }); });
  },
  /** Radio mast, 9 m */
  mast(m, s, d) {
    const top = 9, red = 0xd0432f, white = 0xe4e0d8, y0 = s.y, half = s.w / 2 - 0.05, at = (t, q) => q * (half - (half - 0.13) * Math.max(0, (t * top - s.h) / (top - s.h)));
    m.use('stone').box(s.x, y0, s.z, s.w, 0.34, s.d, 0x5a5562, { bevel: 0.02 });
    const n = 12;
    for (let k = 0; k < n; k++) {
      const a = k / n, b = (k + 1) / n, c = Math.floor(k / 2) % 2 ? white : red, P = (t, q, p) => [s.x + at(t, q), y0 + 0.3 + t * (top - 0.3), s.z + at(t, p)];
      for (const [q, p] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.use('paint').rod(P(a, q, p), P(b, q, p), 0.035, c, { sides: 5, ends: false });
      for (const [q, p, u, v] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) m.rod(P(b, q, p), P(b, u, v), 0.018, c, { sides: 4, ends: false }).rod(P(a, q, p), P(b, u, v), 0.014, c, { sides: 3, ends: false }).rod(P(a, u, v), P(b, q, p), 0.014, c, { sides: 3, ends: false });
    }
    const dish = (x, y, z, yaw, r) => m.at(x, y, z, { yaw, pitch: 12 }, () => { lathe(m, 0, 0, -0.06, [[0, 0.03], [0.04, r * 0.55], [0.13, r * 0.9], [0.2, r]], 0xe4e0d8, { sides: 16, open: true }); m.at(0, 0, -0.065, { pitch: -90 }, () => m.lathe(0, 0, 0, [[0.2, r], [0.13, r * 0.88], [0.04, r * 0.5], [0, 0.001]], 0xb9b4c2, { sides: 16, open: true })); m.use('metal').rod([0, 0, 0], [0, 0, -0.42], 0.012, C.iron, { sides: 4 }).ball(0, 0, -0.42, 0.04, 0.04, 0.04, 0xe2483d, { sides: 6, rings: 4 }); });
    m.use('clay'); dish(s.x + 0.35, y0 + 4.4, s.z - 0.2, -60, 0.55); m.use('clay'); dish(s.x - 0.3, y0 + 5.5, s.z + 0.2, 150, 0.42); m.use('clay'); dish(s.x + 0.1, y0 + 6.4, s.z - 0.3, 10, 0.34);
    m.use('metal').rod([s.x, y0 + top - 0.1, s.z], [s.x, y0 + top + 1.6, s.z], 0.03, 0xb9c0ca, { sides: 5 }); for (const y of [0.6, 1, 1.3]) m.rod([s.x - 0.4 + y * 0.12, y0 + top + y, s.z], [s.x + 0.4 - y * 0.12, y0 + top + y, s.z], 0.014, 0xb9c0ca, { sides: 4 });
    d.use('glow').ball(s.x, y0 + top + 1.66, s.z, 0.09, 0.09, 0.09, 0xff3a2a, { sides: 8, rings: 6 }).ball(s.x + 0.24, y0 + 5, s.z, 0.05, 0.05, 0.05, 0xff3a2a, { sides: 7, rings: 5 });
    on(m, s, 's', () => sign(m, 0, 1.5, 0.62, 0.42, 0xe9b32e, 'HIGH', 0x2b2430, { size: 0.15, z: 0.02, depth: 0.04, lit: false }));
  },
  /** Low walls at the edge of a roof: pipes, posters, a painted cat */
  backwall(m, s, d) {
    const L = Math.max(s.w, s.d), moon = s.h > 2.2 && s.y > 1, wash = s.y < 0.6 && s.h > 2.2, kites = s.y > 1.6, base = moon ? 0x6a3a48 : wash ? 0x5f8f8c : kites ? 0x8a5a44 : 0x4a5a6c;
    m.use('plaster').box(s.x, s.y, s.z, s.w, s.h, s.d, base, { bevel: 0 }).use('stone').box(s.x, s.y + s.h - 0.02, s.z, s.w + 0.14, 0.12, s.d + 0.14, shade(base, 0.18), { bevel: 0.02 });
    face(m, s.x + (s.face === 'e' ? s.w / 2 : s.face === 'w' ? -s.w / 2 : 0), s.y, s.z + (s.face === 's' ? s.d / 2 : s.face === 'n' ? -s.d / 2 : 0), s.face, () => {
      m.use('paint').box(0, 0, -0.01, L, 0.62, 0.03, shade(base, -0.3), { bevel: 0 });
      m.use('post'); for (let k = 0; k <= Math.round(L / 1.6); k++) m.box(-L / 2 + (k * L) / Math.round(L / 1.6), 0, -0.02, 0.12, s.h, 0.07, shade(base, -0.2), { bevel: 0 });
      pipe(m, [[-L / 2, s.h - 0.35], [L / 2 - 0.5, s.h - 0.35], [L / 2 - 0.5, 0]], 0.035, 0x7a6a62); pipe(m, [[-L / 2, s.h - 0.5], [L / 2 - 0.72, s.h - 0.5], [L / 2 - 0.72, 0]], 0.022, 0xb08a4a);
      const n = Math.max(2, Math.round(L / 1.6)), room = L / n;
      for (let k = 0; k < n; k++) {
        const x = -L / 2 + (k + 0.5) * room;
        if (k % 3 === 1) m.use('paint').at(x, 1.16, -0.012, () => { if (kites) { flatFront(m, [[0, 0.46], [0.36, 0.1], [0, -0.46], [-0.36, 0.1]], 0, 0xffd23f); pixels(m, ART.cat, 0, -0.2, -0.002, 0.055, { a: 0xc0342f, b: 0xffd23f, c: 0xffffff, C: 0xffffff }); } else { pixels(m, ART.cat, 0, -0.42, 0, 0.12, { a: wash ? 0xf3efe6 : 0xff8a3a, b: 0x2b2430, c: 0xff6f91, C: 0xff6f91 }); letters(m, wash ? 'SOAP' : 'MEOW', 0, 0.62, -0.01, 0xffe06a, { size: 0.24, bar: 0.02, sides: 4 }); } });
        else { poster(m, x + 0.24, 0.82, 0.46, (k * 2 + (moon ? 0 : wash ? 3 : 1)) % 6, { tilt: m.rand(-4, 4) }); poster(m, x - 0.32, 0.9, 0.36, (k + 4) % 6, { tilt: m.rand(-6, 6) }); }
      }
    });
    face(d, s.x + (s.face === 'e' ? s.w / 2 : s.face === 'w' ? -s.w / 2 : 0), s.y, s.z + (s.face === 's' ? s.d / 2 : s.face === 'n' ? -s.d / 2 : 0), s.face, () => bulbs(d, [-L / 2, s.h + 0.16, -0.14], [L / 2, s.h + 0.16, -0.14], 0.14, Math.round(L * 2.2), kites ? [0xffd58a, 0xff8a5a] : [0xffd58a, 0xff6f91, 0x7fe8ff]));
  },

  // ================================================================ Moon Market
  /** Stone foot below the giant paper moon */
  moonbase(m, s, d) {
    const y = s.y;
    m.use('stone').lathe(s.x, y, s.z, [[0, 0.7], [0.18, 0.7]], 0x6d6678, { sides: 16 }).lathe(s.x, y + 0.18, s.z, [[0, 0.6], [0.14, 0.58], [0.64, 0.5], [0.74, 0.58], [0.86, 0.6]], 0x8a8296, { sides: 16 });
    m.use('metal').lathe(s.x, y + 1.02, s.z, [[0, 0.62], [0.09, 0.66]], C.gold, { sides: 16 });
    for (let k = 0; k < 8; k++) m.at(s.x, y, s.z, k * 45, () => { m.use('paint'); d.at(s.x, y, s.z, k * 45, () => { d.use('glow'); k % 2 ? d.fine(() => letters(d, ['moon'], 0, 0.42, -0.57, 0xffd58a, { size: 0.3, bar: 0.014 })) : paw(d, 0, 0.58, -0.575, 0.27, 0xffb24a, 8); }); });
    // The moon and the cat that sleeps on it
    const r = 1.12, cy = y + s.h + r - 0.12, moon = 0xf2dfae;
    d.use('glow').ball(s.x, cy, s.z, r, r, r, moon, { sides: 26, rings: 16, top: 0xfff1cc, bottom: 0xe0a860 });
    for (const [a, b, q] of [[20, 10, 0.2], [55, -18, 0.14], [-30, 22, 0.16], [100, 8, 0.24], [150, -12, 0.18], [-100, 14, 0.2], [-65, -20, 0.15], [-150, 25, 0.13], [190, 16, 0.17], [75, 32, 0.12]]) d.at(s.x, cy, s.z, { yaw: a, pitch: b }, () => { d.use('glow'); lathe(d, 0, 0, -r + 0.035, [[0, q], [0.012, q * 0.96]], 0xd9b06a, { sides: 12 }); });
    m.use('metal'); for (let k = 0; k < 3; k++) m.at(s.x, cy, s.z, k * 60, () => m.line(arc(0, 0, 0, r + 0.02, -178, -2, 14).map(([a, b]) => [a, b, 0]), 0.022, 0xb08a4a, { sides: 4 }));
    const cat = 0x2c2230;
    m.at(s.x, cy + r - 0.03, s.z, -30, () => { m.use('cloth').ball(0.02, 0.13, 0, 0.36, 0.17, 0.24, cat, { sides: 12, rings: 7 }).ball(0.33, 0.17, -0.1, 0.16, 0.14, 0.15, cat, { sides: 10, rings: 6 }).line(arc(-0.26, 0.1, 0, 0.2, 40, 250, 7, 'xz').map(([a, b, c]) => [a, 0.09, c]), 0.045, cat, { sides: 6 }); for (const q of [-1, 1]) m.lathe(0.33 + q * 0.08, 0.27, -0.1, [[0, 0.055], [0.1, 0]], cat, { sides: 5, open: true }); m.use('cloth').ball(0.33, 0.13, -0.235, 0.05, 0.035, 0.03, 0xffb7a8, { sides: 6, rings: 4 }); });
  },
  /** Tall narrow shops on the east side of the market */
  narrowshop(m, s, d) {
    m.use('plaster').box(s.x, s.y, s.z, s.w, s.h, s.d, 0x4a2f4c, { bevel: 0 });
    on(m, s, s.face, (w) => {
      m.use('post'); for (let k = 0; k <= 2; k++) m.box(-w / 2 + 0.08 + (k * (w - 0.16)) / 2, 0, -0.04, 0.16, s.h, 0.14, 0x33203a, { bevel: 0.02 });
      m.use('plank').box(0, 2.3, -0.05, w, 0.16, 0.16, 0x33203a, { bevel: 0.02 });
      m.at(-w / 4, 0, 0, () => { m.use('paint').box(0, 0.1, -0.02, w / 2 - 0.3, 0.6, 0.06, 0x7a3f78, { bevel: 0 }); litWindow(m, 0, 0.8, w / 2 - 0.5, 1.25, 0xe07a4a, { nx: 3, ny: 2, shape: 'cat', frame: 0x33203a }); });
      m.at(w / 4, 0, 0, () => { doorLeaf(m, 0.55, 0.85, 1.95, 0x7a3f78, 0xffb45a); litWindow(m, -0.55, 0.75, 0.85, 1.3, 0xc65a94, { nx: 2, ny: 3, frame: 0x33203a }); });
      for (const x of [-w / 4, w / 4]) litWindow(m, x, 2.75, w / 2 - 0.7, 0.95, x < 0 ? 0xf0a350 : 0x5aa8b8, { nx: 3, ny: 2, frame: 0x33203a });
      acUnit(m, 0, 3.1, 0xa9a4b0, { w: 0.7 });
    });
    on(d, s, s.face, (w) => { sign(d, w / 4, 2.08, 1.7, 0.34, 0x24122a, 'CANDY', C.pink, { frame: C.cyan, size: 0.2, z: -0.12 }); blade(d, -w / 2 + 0.2, 2.35, 0.5, 1.55, 0x2a1016, ['fish', 'tea'], C.cyan, { frame: C.pink }); blade(d, 0.42, 2.45, 0.5, 0.9, 0x2b1420, ['moon'], C.gold, { frame: C.lantern, size: 0.36 }); });
    on(m, s, 's', () => { poster(m, 0, 0.8, 0.6, 1); pipe(m, [[0.4, 0], [0.4, 4]]); });
    tileRoof(m, s.x, s.y + s.h, s.z, s.w, s.d, 0x3f5f78, { over: 0.45, pitch: 0.6 });
  },
  grill(m, s, d) {
    m.use('paint').box(s.x, s.y + 0.1, s.z, s.w - 0.05, s.h - 0.16, s.d - 0.05, 0x8e2f35, { bevel: 0.02 }); m.use('metal').box(s.x, s.y + s.h - 0.07, s.z, s.w, 0.07, s.d, 0x4a4450, { bevel: 0 });
    for (const q of [-1, 1]) for (const p of [-1, 1]) m.box(s.x + q * 0.25, s.y, s.z + p * 0.35, 0.05, 0.12, 0.05, 0x2b2730, { bevel: 0 });
    d.use('glow').box(s.x, s.y + s.h - 0.012, s.z, s.w - 0.14, 0.016, s.d - 0.14, 0xff5a1e, { bevel: 0 });
    for (let k = 0; k < 9; k++) m.use('metal').rod([s.x - s.w / 2 + 0.05, s.y + s.h + 0.012, s.z - 0.32 + k * 0.08], [s.x + s.w / 2 - 0.05, s.y + s.h + 0.012, s.z - 0.32 + k * 0.08], 0.006, 0x2b2730, { sides: 3 });
    on(m, s, 'w', (w) => { m.use('paint'); letters(m, ['fish'], 0, 0.22, 0.012, 0xfff0d2, { size: 0.34, bar: 0.02 }); }); on(d, s, 'w', (w) => { d.use('glow'); card(d, 0, 0.13, 0.014, w * 0.7, 0.05, 0xff5a1e); });
    for (let k = 0; k < 4; k++) d.at(s.x - 0.02, s.y + s.h + 0.022, s.z - 0.24 + k * 0.16, { yaw: m.rand(-8, 8) }, () => { d.use('clay').ball(0, 0.012, 0, 0.16, 0.016, 0.04, 0xb58a5a, { sides: 7, rings: 4, top: 0x8a5a34 }); flat(d, -0.18, 0.012, 0, 0.06, 0.06, 0x8a5a34, 45); });
  },

  // ================================================================ The Laundry
  /** Square roof tank made of pressed panels */
  tank(m, s, d) {
    const c = 0x8fb8b4;
    m.use('stone').box(s.x, s.y, s.z, s.w, 0.3, s.d, 0x55505e, { bevel: 0.02 });
    m.use('paint').box(s.x, s.y + 0.3, s.z, s.w - 0.1, s.h - 0.42, s.d - 0.1, c, { bevel: 0.02 }).box(s.x, s.y + s.h - 0.14, s.z, s.w, 0.14, s.d, shade(c, -0.18), { bevel: 0.02 });
    turned(m, s.x + 0.25, s.y + s.h, s.z - 0.2, [[0, 0.24], [0.1, 0.24], [0.14, 0.2]], shade(c, -0.25), { sides: 12, lid: shade(c, -0.1) });
    for (const dir of ['n', 's', 'e', 'w']) on(m, s, dir, (w) => {
      const p = (w - 0.1) / 2, q = (s.h - 0.44) / 3;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const x = -p / 2 + i * p, y = 0.31 + j * q; m.use('paint'); for (const [a, b, e] of [[[-1, 0], [1, 0], 0], [[1, 0], [1, 1], 0.05], [[1, 1], [-1, 1], 0.1], [[-1, 1], [-1, 0], -0.08]]) { const A = [x + a[0] * p * 0.47, y + a[1] * q * 0.95 + 0.02, 0.045], B = [x + b[0] * p * 0.47, y + b[1] * q * 0.95 + 0.02, 0.045], M = [x, y + q / 2, 0.0]; m.tri(B, A, M, shade(c, e)); } }
      if (dir === 's' || dir === 'e') m.at(0.05, 0, -0.012, () => { m.use('paint'); dot(m, 0, 1.38, 0, 0.4, 0xf3efe6, { sides: 18 }); fish(m, 0, 1.38, -0.004, 0.58, 0x2f7f94, 0xf3efe6); });
      m.use('metal').line([[-w / 2 + 0.1, 0.3, 0.02], [-w / 2 + 0.1, s.h - 0.1, 0.02]], 0.025, 0x6d7482, { sides: 5 });
    });
    on(m, s, 'n', (w) => { for (const x of [0.2, 0.55]) m.use('metal').rod([x, 0.1, -0.03], [x, s.h, -0.03], 0.016, 0xc6ccd4, { sides: 4 }); for (let k = 0; k < 8; k++) m.rod([0.2, 0.3 + k * 0.26, -0.03], [0.55, 0.3 + k * 0.26, -0.03], 0.012, 0xc6ccd4, { sides: 4 }); });
    d.use('glow').ball(s.x - 0.4, s.y + s.h + 0.07, s.z + 0.45, 0.06, 0.06, 0.06, 0xffc24a, { sides: 7, rings: 5 });
  },

  // ================================================================ everywhere
  /** Post of a bell frame. The little roof on top is drawn once per bell in scene.js */
  bellpost(m, s) {
    m.use('stone').box(s.x, s.y, s.z, 0.26, 0.16, 0.26, 0x5a5062, { bevel: 0.02 });
    m.use('post').box(s.x, s.y + 0.1, s.z, s.w, s.h - 0.1, s.d, 0xa8342c, { bevel: 0.018 }).use('metal').box(s.x, s.y + 0.3, s.z, s.w + 0.03, 0.08, s.d + 0.03, C.gold, { bevel: 0 }).box(s.x, s.y + 2.0, s.z, s.w + 0.03, 0.05, s.d + 0.03, C.gold, { bevel: 0 });
  },
  /** Striped cloth on a wall */
  awning(m, s, d) {
    const colors = { '-4.3': [0xc4382f, 0xf6e3bd], '0.05': [0xd06a2c, 0xf6e3bd], '4.75': [0xc4382f, 0xf6e3bd], '-16.5': [0x5a7f4a, 0xf0e2bd], '18.45': [0x7a3fa0, 0x2b2440], '-4.55': [0x2f7f94, 0xf3efe6], '-12.3': [0x4fae9c, 0xf3efe6], '-18.4': [0x4fae9c, 0xf6e3bd], '12.15': [0xe0862c, 0xf6e3bd] }[String(Math.round(s.x * 100) / 100)] ?? [0xc4382f, 0xf6e3bd];
    const back = { n: [s.x, s.z + s.d / 2, s.w, s.d], s: [s.x, s.z - s.d / 2, s.w, s.d], e: [s.x - s.w / 2, s.z, s.d, s.w], w: [s.x + s.w / 2, s.z, s.d, s.w] }[s.face], [x, z, w, depth] = back;
    face(m, x, s.y, z, s.face, () => {
      awning(m, 0, s.h + 0.24, 0, w, depth, 0.24, colors, { flap: 0.2, stripes: Math.max(5, Math.round(w / 0.36)) });
      m.use('metal').rod([-w / 2, s.h - 0.02, -depth + 0.01], [w / 2, s.h - 0.02, -depth + 0.01], 0.02, 0x8b8f99, { sides: 5 });
      for (const q of [-1, 1]) m.rod([q * (w / 2 - 0.06), s.h + 0.2, -0.02], [q * (w / 2 - 0.06), s.h - 0.02, -depth + 0.02], 0.016, 0x8b8f99, { sides: 5 }).rod([q * (w / 2 - 0.06), s.h - 0.26, -0.02], [q * (w / 2 - 0.06), s.h - 0.02, -depth * 0.72], 0.013, 0x8b8f99, { sides: 4 });
    });
  },
  /** Tarpaulin with ropes over a stall */
  tarp(m, s, d) {
    const [x0, z0, x1, z1] = corners(s), pair = s.y < 3 ? (s.x < 0 ? [0xd0503a, 0xf0c060] : [0x3f8f96, 0xf0e2bd]) : s.x < 0 ? [0x7a4a9a, 0xf0c060] : [0xc4445a, 0xf6e3bd], n = 6;
    m.use('cloth').sheet(n, 4, (u, v) => [x0 + (x1 - x0) * u, s.y + s.h + 0.16 - 0.2 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v) + 0.05 * Math.sin(u * 9), z1 - (z1 - z0) * v], (u) => (Math.floor(u * n + 0.01) % 2 ? pair[0] : pair[1]));
    for (const [x, z, a, b] of [[x0, z0, x0, z1], [x1, z0, x1, z1], [x0, z0, x1, z0], [x0, z1, x1, z1]]) m.use('straw').rod([x, s.y + s.h + 0.16, z], [a === x && b === z ? x : a, s.y + s.h + 0.16, b], 0.014, 0xe3c98c, { sides: 4 });
    for (const [x, z, sx, sz] of [[x0, z0, -1, -1], [x1, z0, 1, -1], [x0, z1, -1, 1], [x1, z1, 1, 1]]) d.use('straw').rod([x, s.y + s.h + 0.16, z], [x + sx * 0.5, s.y + s.h + 1.3, z + sz * 0.6], 0.01, 0xe3c98c, { sides: 3 });
  },
};
