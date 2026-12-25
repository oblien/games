// Everything around the six roofs that nobody can reach: the houses below, neighbouring roofs, towers with lit windows, big neon signs.
import { ART, C, acUnit, arc, blade, bulbs, card, dot, face, fish, flatFront, letters, mix, neonCat, paw, pixels, ring, shade, sign, tileRoof, tube, turned, windows } from './parts.js';

const WARM = [0xffb45a, 0xff9a4a, 0xffd08a, 0xe8823a], COOL = [0x4fc8e8, 0x7fa8ff, 0xffb45a, 0xff6fae], MIXED = [0xffb45a, 0xffd08a, 0x5ad0e8, 0xff6f9f, 0xb98aff];
const HAZE = 0x4a2a50;

/** House with lit windows. dirs = sides that somebody can see */
function house(m, x, z, w, d, y0, y1, color, dirs, { light = WARM, chance = 0.45, cell = [1.5, 1.9], haze = 0, roof = true, all = false } = {}) {
  const c = mix(color, HAZE, haze), dim = light.map((v) => mix(v, HAZE, haze * 0.75));
  m.use('plain').box(x, y0, z, w, y1 - y0, d, c, { bevel: 0, bottom: shade(c, -0.3), top: shade(c, -0.25) });
  for (const dir of dirs) {
    const [px, pz, L] = { n: [x, z - d / 2, w], s: [x, z + d / 2, w], e: [x + w / 2, z, d], w: [x - w / 2, z, d] }[dir], cols = Math.max(2, Math.round((L - 0.6) / cell[0])), rows = Math.max(2, Math.floor((y1 - y0 - 1) / cell[1]));
    face(m, px, 0, pz, dir, () => {
      windows(m, L - 0.7, y1 - 0.9 - rows * cell[1], y1 - 0.9, { cols, rows, colors: dim, chance, size: [m.rand(0.45, 0.66), m.rand(0.42, 0.62)], z: -0.03, dark: mix(shade(c, -0.35), 0x141020, 0.4), all });
      if (all) for (let k = 0; k <= Math.min(rows, 4); k += 2) m.use('plain').box(0, y1 - 0.98 - k * cell[1], -0.05, L, 0.09, 0.14, shade(c, 0.1), { bevel: 0 });
    });
  }
  if (roof) m.use('plain').box(x, y1 - 0.02, z, w + 0.3, 0.3, d + 0.3, shade(c, 0.08), { bevel: 0 });
}
/** Things on neighbouring roofs */
function clutter(m, x, z, y, w, d, k) {
  const tank = (px, pz, r) => { m.use('metal'); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.rod([px + a * r * 0.7, y, pz + b * r * 0.7], [px + a * r * 0.6, y + 1.2, pz + b * r * 0.6], 0.06, 0x3a3040, { sides: 4, ends: false }); turned(m.use('plank'), px, y + 1.15, pz, [[0, r], [1.5, r * 0.96], [1.5, r * 1.06, 0x4a3038], [2.2, 0.05, 0x3a2430]], 0x7a4a3a, { sides: 11, vary: 0.16 }); };
  if (k % 3 === 0) tank(x + w * 0.2, z - d * 0.15, Math.min(1, w * 0.18)); else if (k % 3 === 1) { m.use('metal').rod([x - w * 0.2, y, z], [x - w * 0.2, y + 3.6, z], 0.05, 0x5a5562, { sides: 4 }); for (const q of [2.2, 2.8, 3.3]) m.rod([x - w * 0.2 - 0.6, y + q, z], [x - w * 0.2 + 0.6, y + q, z], 0.025, 0x5a5562, { sides: 3 }); m.use('glow').ball(x - w * 0.2, y + 3.7, z, 0.08, 0.08, 0.08, 0xff3a2a, { sides: 6, rings: 4 }); }
  else m.use('plain').box(x, y, z, w * 0.4, 2, d * 0.35, 0x4a3448, { bevel: 0 });
  for (let i = 0; i < 3; i++) m.use('paint').box(x + m.rand(-0.35, 0.35) * w, y + 0.1, z + m.rand(-0.35, 0.35) * d, 0.9, 0.7, 0.5, 0x8a8090, { bevel: 0, yaw: i * 90 });
}

export function buildCity(m, layout) {
  // The houses the roofs belong to, seen through the gaps and from the bridges
  for (const [i, z] of layout.zones.entries()) {
    const [x0, z0, x1, z1] = z.rect, c = [0x5a3040, 0x3f4a42, 0x3a4458, 0x4a2f4c, 0x3f5a5c, 0x5a3f38][i];
    house(m, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0 - 0.1, z1 - z0 - 0.1, -13, z.y - 0.56, c, ['n', 's', 'e', 'w'], { light: i % 2 ? MIXED : WARM, chance: 0.5, cell: [1.7, 2.1], roof: false });
  }
  // Street: wet asphalt far below with light trails
  m.use('plain').quad([-90, -13, 90], [90, -13, 90], [90, -13, -90], [-90, -13, -90], 0x1c1424);
  m.use('glow');
  for (const [x, z, w, d, c] of [[-8.6, -4, 0.2, 40, 0xff5a3a], [-7.8, -4, 0.2, 40, 0xffc46b], [7.8, -4, 0.2, 40, 0xff5a3a], [8.7, -4, 0.2, 40, 0xffc46b], [0, -8.4, 44, 0.2, 0xff6f9f], [0, -7.6, 44, 0.2, 0x5ad0e8]]) m.quad([x - w / 2, -12.95, z + d / 2], [x + w / 2, -12.95, z + d / 2], [x + w / 2, -12.95, z - d / 2], [x - w / 2, -12.95, z - d / 2], shade(c, -0.35));

  // Near neighbours: a little lower or higher than the players, full of detail
  const near = [
    // x, z, w, d, top, side towards us
    [-15.5, 20.5, 9, 7, 1.5, 'n'], [-4, 21.5, 11, 8, -1.4, 'n'], [8, 20.6, 10, 7, 2.6, 'n'], [19.5, 21.6, 10, 8, 0.4, 'n'],
    [-28, 8, 8, 10, 2.2, 'e'], [-28.5, -4, 8, 11, -0.8, 'e'], [-28, -17, 8, 11, 3.2, 'e'],
    [28.5, 8.5, 9, 9, 3.4, 'w'], [28.4, -3.5, 9, 11, -0.6, 'w'], [28.6, -17, 9, 12, 2, 'w'],
    [-16, -29, 11, 8, 3.8, 's'], [-3, -28.6, 12, 8, 0.6, 's'], [9, -29, 10, 8, 4.4, 's'], [20.5, -29.5, 10, 9, 1.4, 's'],
  ];
  near.forEach(([x, z, w, d, top, dir], k) => {
    const c = [0x6a3844, 0x4a4a6a, 0x5f4a4a, 0x3f5560, 0x6a4a3a][k % 5];
    house(m, x, z, w, d, -13, top, c, [dir, ...(dir === 'n' || dir === 's' ? ['e', 'w'] : ['n', 's'])], { light: MIXED, chance: 0.6, cell: [1.6, 1.8], haze: 0.06, all: true });
    if (k % 4 === 0) tileRoof(m, x, top + 0.3, z, w * 0.96, d * 0.96, [0x5a3040, 0x3f5a5c, 0x5a4a3a][k % 3], { over: 0.3, pitch: 0.5, rib: 0.95 });
    else clutter(m, x, z, top + 0.28, w, d, k);
  });
  // Middle row: towers with signs
  const mid = [
    [-22, 34, 10, 9, 13], [-9, 36, 9, 9, 19], [3, 34, 9, 8, 11], [14, 37, 11, 9, 22], [27, 33, 10, 10, 14],
    [-41, 14, 10, 11, 16], [-42, 0, 11, 10, 23], [-40, -13, 10, 10, 12], [-42, -27, 12, 11, 20],
    [41, 15, 10, 10, 18], [43, 1, 11, 11, 12], [41, -12, 10, 10, 24], [43, -26, 11, 11, 15],
    [-27, -42, 11, 10, 17], [-13, -43, 10, 9, 25], [0, -41, 10, 9, 15], [12, -44, 11, 10, 21], [26, -42, 11, 10, 13],
  ];
  mid.forEach(([x, z, w, d, top], k) => {
    const dirs = z > 30 ? ['n', x > 0 ? 'w' : 'e'] : z < -38 ? ['s', x > 0 ? 'w' : 'e'] : [x > 0 ? 'w' : 'e', z > 0 ? 'n' : 's'];
    house(m, x, z, w, d, -13, top, [0x4a3050, 0x3a3a5c, 0x5a3548, 0x34485a][k % 4], dirs, { light: k % 3 ? MIXED : COOL, chance: 0.42, cell: [1.7, 2.0], haze: 0.24 });
    if (k % 2) clutter(m, x, z, top + 0.28, w, d, k); else m.use('plain').box(x, top, z, w * 0.55, 2.4, d * 0.55, 0x4a3252, { bevel: 0 });
  });
  // Far silhouettes in the haze
  for (let k = 0; k < 30; k++) {
    const a = (k / 30) * 6.283 + m.rand(-0.06, 0.06), R = m.rand(62, 84), x = Math.sin(a) * R, z = -4 - Math.cos(a) * R, w = m.rand(9, 16), top = m.rand(20, 46), dirs = Math.abs(x) > Math.abs(z + 4) ? [x > 0 ? 'w' : 'e'] : [z > 0 ? 'n' : 's'];
    house(m, x, z, w, w * 0.8, -13, top, 0x42305a, dirs, { light: MIXED, chance: 0.3, cell: [2.4, 2.8], haze: 0.5, roof: false });
    if (k % 3 === 0) m.use('glow').ball(x, top + 1.4, z, 0.35, 0.35, 0.35, 0xff3a3a, { sides: 6, rings: 4 }).use('plain').rod([x, top, z], [x, top + 1.3, z], 0.15, 0x42305a, { sides: 4 });
  }
  // Big signs. Each one faces the roofs
  face(m, -4, 0, 17.45, 'n', () => { sign(m, 0, -5.4, 6, 1.6, 0x2a1430, 'NIGHT MARKET', C.pink, { frame: C.cyan, size: 0.6, depth: 0.2 }); });
  face(m, 8, 0, 17.05, 'n', () => { sign(m, 1.6, 3.1, 5.6, 2, 0x1d1030, ['ra', 'dash', 'me', 'n'], C.lantern, { frame: C.gold, size: 1.3, depth: 0.25 }); });
  face(m, -15.5, 0, 16.95, 'n', () => { m.use('plain').box(1, 5.0, 0.6, 4.4, 4.6, 0.3, 0x1d1030, { bevel: 0 }); m.at(1, 6.6, 0.45, () => neonCat(m, 0, 0, 3.4, C.lantern, C.gold, -0.12)); });
  face(m, 41, 0, -7, 's', () => 0);
  face(m, -13, 0, -38.4, 's', () => { sign(m, 0.4, 14, 8.4, 3.4, 0x24103a, 'MEOW', C.cyan, { frame: C.pink, size: 2.2, depth: 0.4 }); });
  face(m, 12, 0, -38.9, 's', () => { m.use('plain').box(0, 9, -0.2, 7, 7, 0.4, 0x1a0f2a, { bevel: 0 }); m.at(0, 12.2, -0.5, () => { tube(m, [[-2.4, 0.5], [2.4, 0.5], [1.7, -1.4], [-1.7, -1.4], [-2.4, 0.5]], C.lantern, 0.09); tube(m, [[-1.1, -1.4], [-0.9, -1.8], [0.9, -1.8], [1.1, -1.4]], C.lantern, 0.09); for (const q of [-1.1, 0, 1.1]) tube(m, [[q, 0.9], [q + 0.3, 1.4], [q - 0.2, 1.9], [q + 0.2, 2.5]], C.cyan, 0.07); tube(m, [[1.2, 0.5], [2.9, 2.6]], C.gold, 0.07); tube(m, [[0.8, 0.5], [2.4, 2.8]], C.gold, 0.07); }); });
  face(m, 0, 0, -36.4, 's', () => { sign(m, 1.4, 11.4, 5.6, 2.2, 0x1d1030, ['moon', 'tea'], C.gold, { frame: C.lantern, size: 1.5, depth: 0.3 }); });
  face(m, -36.4, 0, 0, 'e', () => { blade(m, -3.6, 6, 2.4, 11, 0x1d1030, ['fish', 'ra', 'me', 'n'], C.pink, { frame: C.cyan, size: 1.6 }); m.at(1.2, 16, -0.1, () => { m.use('glow'); paw(m, 0, 0, 0, 4.2, 0xffb12f, 12); }); });
  face(m, 37.4, 0, 1, 'w', () => { m.use('glow'); pixels(m, ART.cat, 1.4, 3.4, -0.12, 0.62, { a: 0xff4f8b, b: 0x24103a, c: 0xffffff, C: 0xffffff }); });
  face(m, 36, 0, -12, 'w', () => { blade(m, 3.4, 8, 2.2, 10, 0x1d1030, ['tea', 'moon', 'wind'], C.cyan, { frame: C.pink, size: 1.5 }); sign(m, -0.6, 18.6, 6.4, 2.2, 0x24103a, 'PAWS', C.lantern, { frame: C.gold, size: 1.3, depth: 0.3 }); });
  face(m, 24.0, 0, -17, 'w', () => { sign(m, 1, 2.6, 5, 1.5, 0x1d1030, 'KITES 24H', C.gold, { frame: C.pink, size: 0.56, depth: 0.2 }); });
  face(m, -24, 0, -17, 'e', () => { sign(m, 1, 3.7, 4.8, 1.4, 0x0f2a2e, 'BATHS', C.mint, { frame: C.cyan, size: 0.7, depth: 0.2 }); });
  face(m, -36, 0, 14, 'e', () => { m.use('glow'); m.at(0, 11, -0.1, () => fish(m, 0, 0, 0, 7, 0x3fc0d8, 0x1d1030)); });
  // Moon behind the haze
  m.at(-46, 40, -78, 28, () => { m.use('glow'); dot(m, 0, 0, 0, 6.2, 0xcdb8c8, { sides: 32 }); for (const [a, b, q] of [[-2, 1.5, 1.2], [1.6, -1.8, 1.5], [2.2, 2, 0.8], [-1.2, -2.6, 0.7]]) dot(m, a, b, -0.05, q, 0xb49cb4, { sides: 16 }); });
}
