// Helper shapes of the Lantern Market. Everything takes the MeshBuilder first. "Front" is -z, like every prop.
import { MeshBuilder, mix, shade } from '../../kit/mesh.js';

/** Colours of the world. Lamps in layout.js use the same tones. */
export const C = {
  night: 0x1a0f1e, plum: 0x3a2036, iron: 0x3b3440, coal: 0x241c28, steel: 0x8b8f99, chrome: 0xc6ccd4, rust: 0xa5532f, wood: 0x8a5a34, dark: 0x4a2d24, pale: 0xc79a63, straw: 0xd9b268,
  red: 0xc4382f, wall: 0x8e2f35, lantern: 0xff5a2a, gold: 0xffb12f, amber: 0xffc46b, cream: 0xf6e3bd, paper: 0xffe2a6, cyan: 0x4fe3ff, pink: 0xff4f8b, mint: 0x7be0c0, teal: 0x2c7f86, navy: 0x27365e, leaf: 0x4f8a45, moss: 0x35604a, white: 0xf3efe6, black: 0x1c1820,
};

const TURN = Math.PI * 2;
/**
 * Lathe with crisp colour changes and no wasted triangles: write a point twice, the second time with the new colour. No bottom lid,
 * nobody sees it. lid = colour of the top disc, or undefined for an open top.
 */
export function turned(m, x, y, z, profile, color, { lid, ...o } = {}) {
  let from = 0;
  for (let j = 1; j <= profile.length; j++) {
    if (j < profile.length && !(profile[j][0] === profile[j - 1][0] && profile[j][1] === profile[j - 1][1])) continue;
    const part = profile.slice(from, j), last = j === profile.length;
    if (part.length > 1) m.lathe(x, y, z, part, color, { ...o, open: true });
    if (last && lid !== undefined) m.disc(Array.from({ length: m.sides(o.sides ?? 12) }, (_, k) => { const a = ((k + (o.phase ?? 0)) / m.sides(o.sides ?? 12)) * TURN, [h, r] = profile[j - 1]; return [x + r * Math.sin(a), y + h, z + r * Math.cos(a) * (o.squash ?? 1)]; }), lid);
    from = j;
  }
  return m;
}
/** Small flat rectangle that lies on something */
export const flat = (m, x, y, z, w, d, color, yaw = 0) => m.at(x, y, z, yaw, () => m.quad([-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], color));
/** Flat polygon in the xy plane that faces the front. points = [[x, y], ...] in any order around the middle */
export function flatFront(m, points, z, color) {
  const area = points.reduce((s, [ax, ay], k) => s + ax * points[(k + 1) % points.length][1] - points[(k + 1) % points.length][0] * ay, 0);
  return m.disc((area > 0 ? [...points].reverse() : points).map(([x, y]) => [x, y, z]), color);
}
/** Round disc that faces the front */
export function dot(m, x, y, z, r, color, { sides = 12, ry = r } = {}) {
  const n = m.sides(sides);
  return flatFront(m, Array.from({ length: n }, (_, k) => [x + Math.sin((k / n) * TURN) * r, y + Math.cos((k / n) * TURN) * ry]), z, color);
}
/** Rectangle that faces the front. y = bottom */
export const card = (m, x, y, z, w, h, color, top = color) => m.quad([x + w / 2, y, z], [x - w / 2, y, z], [x - w / 2, y + h, z], [x + w / 2, y + h, z], color, color, top, top);
/** Turned shape lying on its back: profile [distance towards the front, radius, colour?] */
export const lathe = (m, x, y, z, profile, color, o) => m.at(x, y, z, { pitch: -90 }, () => m.lathe(0, 0, 0, profile, color, o));
/** Turned shape along +x */
export const latheX = (m, x, y, z, profile, color, o) => m.at(x, y, z, { roll: -90 }, () => m.lathe(0, 0, 0, profile, color, o));
/** Ring of round bar. plane as in MeshBuilder.arc */
export const ring = (m, x, y, z, r, bar, color, { n = 12, plane = 'xy', sides = 5, from = 0, to = 360, squash = 1 } = {}) => m.line(MeshBuilder.arc(x, y, z, r, from, to, m.detail ? Math.max(5, Math.round(n * 0.5)) : n, plane, squash), bar, color, { sides });
/** Cat paw mark on a front face: one pad, four toes. s = total width */
export function paw(m, x, y, z, s, color, sides = 8) {
  dot(m, x, y - s * 0.14, z, s * 0.3, color, { sides, ry: s * 0.25 });
  for (const [dx, dy] of [[-0.38, 0.1], [-0.15, 0.33], [0.15, 0.33], [0.38, 0.1]]) dot(m, x + dx * s, y + dy * s, z, s * 0.115, color, { sides: Math.max(5, sides - 2), ry: s * 0.15 });
  return m;
}
/** Fish mark on a front face, looks to -x */
export function fish(m, x, y, z, s, color, eye = C.black) {
  flatFront(m, [[-0.5, 0], [-0.34, 0.16], [-0.08, 0.22], [0.16, 0.13], [0.3, 0.02], [0.3, -0.02], [0.16, -0.13], [-0.08, -0.22], [-0.34, -0.16]].map(([a, b]) => [x + a * s, y + b * s]), z, color);
  flatFront(m, [[0.24, 0], [0.5, 0.2], [0.42, 0], [0.5, -0.2]].map(([a, b]) => [x + a * s, y + b * s]).slice(0, 3), z, color);
  flatFront(m, [[0.24, 0], [0.42, 0], [0.5, -0.2]].map(([a, b]) => [x + a * s, y + b * s]), z, color);
  if (!m.detail) dot(m, x - 0.32 * s, y + 0.04 * s, z - 0.002, s * 0.035, eye, { sides: 6 });
  return m;
}
/**
 * Pixel picture on a front face. rows from top to bottom, one letter per pixel, '.' = empty. x = middle, y = bottom, cell = size of a pixel.
 * Neighbours of one colour become one quad.
 */
export function pixels(m, rows, x, y, z, cell, colors) {
  const w = rows[0].length, h = rows.length;
  rows.forEach((row, j) => {
    for (let i = 0; i < w; ) {
      const c = row[i];
      let k = i + 1;
      while (k < w && row[k] === c) k++;
      if (c !== '.' && c !== ' ') {
        // Seen from the front (-z) the picture's left side is +x
        const a = x + (w / 2 - i) * cell, b = x + (w / 2 - k) * cell, y0 = y + (h - 1 - j) * cell;
        m.quad([a, y0, z], [b, y0, z], [b, y0 + cell, z], [a, y0 + cell, z], colors[c]);
      }
      i = k;
    }
  });
  return m;
}
export const ART = {
  cat: ['a......a', 'aa....aa', 'aaaaaaaa', 'abaaaaba', 'aaaaaaaa', 'aaacCaaa', '.aaaaaa.', '..aaaa..'],
  invader: ['..a....a..', '...a..a...', '..aaaaaa..', '.aabaabaa.', 'aaaaaaaaaa', 'a.aaaaaa.a', 'a.a....a.a', '...aa.aa..'],
  heart: ['.aa.aa.', 'aaaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'],
  fish: ['..aaaa...a', '.aaaaaa.aa', 'abaaaaaaaa', '.aaaaaa.aa', '..aaaa...a'],
  bowl: ['..c..c..c.', '...c..c..c', '..c..c..c.', 'aaaaaaaaaa', 'abbbbbbbba', '.aaaaaaaa.', '..aaaaaa..', '...aaaa...'],
};

/** One-stroke letters on a 4 x 6 field, for tubes and paint. Katakana and simple signs use 8 x 8. */
const GLYPHS = {
  A: '0,0 0,4 2,6 4,4 4,0|0,2.4 4,2.4', B: '0,0 0,6 2.8,6 3.8,5 3.8,4 2.8,3.2 0,3.2|2.8,3.2 4,2.2 4,1 3,0 0,0', C: '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1', D: '0,0 0,6 2.4,6 4,4.4 4,1.6 2.4,0 0,0',
  E: '4,6 0,6 0,0 4,0|0,3.2 3,3.2', F: '4,6 0,6 0,0|0,3.2 3,3.2', G: '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.8 2.4,2.8', H: '0,0 0,6|4,0 4,6|0,3 4,3', I: '2,0 2,6', J: '4,6 4,1 3,0 1,0 0,1',
  K: '0,0 0,6|4,6 0,2.6|1.4,3.6 4,0', L: '0,6 0,0 4,0', M: '0,0 0,6 2,3 4,6 4,0', N: '0,0 0,6 4,0 4,6', O: '1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0', P: '0,0 0,6 3,6 4,5 4,3.8 3,2.8 0,2.8',
  R: '0,0 0,6 3,6 4,5 4,3.9 3,3 0,3|2,3 4,0', S: '4,5 3,6 1,6 0,5 0,4 1,3.2 3,2.8 4,2 4,1 3,0 1,0 0,1', T: '0,6 4,6|2,6 2,0', U: '0,6 0,1 1,0 3,0 4,1 4,6', V: '0,6 2,0 4,6', W: '0,6 0.8,0 2,3.4 3.2,0 4,6', X: '0,0 4,6|0,6 4,0', Y: '0,6 2,3 4,6|2,3 2,0', Z: '0,6 4,6 0,0 4,0', Q: '1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0|2.4,1.8 4.2,-0.4',
  0: '1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0', 1: '1,5 2,6 2,0', 2: '0,5 1,6 3,6 4,5 4,4 0,0 4,0', 4: '3,0 3,6 0,2 4,2', 7: '0,6 4,6 1.4,0', 9: '4,3 1,3 0,4 0,5 1,6 3,6 4,5 4,1 3,0 1,0', '!': '2,6 2,2|2,0.4 2,0', '-': '0.6,3 3.4,3',
};
const SIGNS = {
  ra: '1,7.6 6.6,7.6|0.6,5 7.2,5 6.6,3 5,1.2 2.6,0', bar: '4,8 4,0', dash: '0.4,4 7.6,4', me: '6.6,7.8 4.4,3.2 1,0.2|1.4,5.6 6.2,1.4', n: '1,7.2 2.8,5.8|0.8,0.8 4,1.6 7,5.6',
  tea: '0.4,6.8 7.6,6.8|2.7,8 2.7,6|5.3,8 5.3,6|4,6 0.4,3.4|4,6 7.6,3.4|2,3 6,3|4,4.4 4,0|2.8,1.8 1.4,0.4|5.2,1.8 6.6,0.4', moon: '1.6,8 1.6,2.6 0.6,0|1.6,8 6.4,8 6.4,0.4 5.2,0.2|1.6,5.6 6.4,5.6|1.6,3.2 6.4,3.2',
  fish: '3,8 1,6.2|2.6,7.3 5.6,7.3 4.6,6|1.2,6 6.8,6 6.8,2.4 1.2,2.4 1.2,6|4,6 4,2.4|1.2,4.2 6.8,4.2|1.4,1.5 0.6,0.3|2.6,1.4 2.8,0.4|4.5,1.4 4.8,0.4|6.4,1.5 7.4,0.3', wind: '1.4,7.6 1.4,3 0.2,0.2|1.4,7.6 6.4,7.6 6.4,1.2 7.6,0.4 7.7,1.8|2.6,5.4 2.6,1.8|2.6,5.4 5.3,5.4 5.3,2.1|4,6.5 4,0.4',
};
const strokes = new Map();
const parse = (text) => { if (!strokes.has(text)) strokes.set(text, text.split('|').map((s) => s.split(' ').map((p) => p.split(',').map(Number)))); return strokes.get(text); };
/**
 * Lettering made of round bars, readable from the front. x = middle, y = bottom of the letters.
 * @param {string|string[]} text letters, or an array of names from SIGNS
 * @param {{size?:number, bar?:number, gap?:number, down?:boolean, sides?:number}} [o] size = height of a letter, down = one below the other,
 *   sides: 3 = flat brush strokes, more = tubes
 */
export function letters(m, text, x, y, z, color, { size = 0.3, bar = size * 0.055, gap = 0.34, down = false, sides = 4 } = {}) {
  const wide = Array.isArray(text), list = wide ? text : [...text], h = wide ? 8 : 6, w = wide ? 8 : 4, u = size / h, step = down ? size * 1.24 : (w * u) * (1 + gap), all = list.length;
  list.forEach((name, k) => {
    const g = wide ? SIGNS[name] : GLYPHS[name];
    if (!g) return;
    const at = down ? 0 : ((all - 1) / 2 - k) * step, low = down ? (all - 1 - k) * step : 0;
    for (const s of parse(g)) {
      const points = s.map(([a, b]) => [x + at + (w / 2 - a) * u, y + low + b * u, z]);
      if (sides > 3) m.line(points, bar, color, { sides: sides - 1 });
      else for (let q = 1; q < points.length; q++) ribbon(m, points[q - 1], points[q], bar, color);
    }
  });
  return m;
}
/** Painted stroke that faces the front, 2 triangles. A little longer than its points, so that corners close */
export function ribbon(m, [ax, ay, z], [bx, by], r, color) {
  const l = Math.hypot(bx - ax, by - ay) || 1, dx = ((bx - ax) / l) * r, dy = ((by - ay) / l) * r;
  return m.quad([ax - dx - dy, ay - dy + dx, z], [ax - dx + dy, ay - dy - dx, z], [bx + dx + dy, by + dy - dx, z], [bx + dx - dy, by + dy + dx, z], color);
}
/** Width of a line of letters */
export const lettersWidth = (text, size, gap = 0.34) => { const u = size / (Array.isArray(text) ? 8 : 6), w = Array.isArray(text) ? 8 : 4; return (text.length * (1 + gap) - gap) * w * u; };

/** Paper lantern: ribbed, lit from inside. y = bottom, h = height without the hook. mark = paw print on both sides */
export function paperLantern(m, x, y, z, r, h, color, { ribs = 6, sides = 12, cap = C.black, mark = true, tassel = false } = {}) {
  const body = [], n = m.detail ? 2 : ribs, low = h * 0.1, tall = h * 0.8;
  for (let j = 0; j <= n * 2; j++) {
    const t = j / (n * 2), bulge = 0.62 + 0.38 * Math.sin(Math.PI * Math.min(0.96, Math.max(0.04, t))) ** 0.7, valley = !m.detail && j % 2 === 0 ? 0.95 : 1;
    body.push([low + tall * t, r * bulge * valley, mix(shade(color, -0.32), t > 0.5 ? shade(color, 0.12) : shade(color, 0.32), Math.sin(Math.PI * t) ** 0.6)]);
  }
  m.use('glow').lathe(x, y, z, body, color, { sides, open: true });
  m.use('paint').lathe(x, y, z, [[0, r * 0.56], [low + 0.004, r * 0.62]], cap, { sides: Math.max(6, sides - 3), open: true });
  turned(m, x, y, z, n > 2 ? [[h * 0.9 - 0.004, r * 0.62], [h * 0.97, r * 0.58], [h, r * 0.42]] : [[h * 0.9 - 0.004, r * 0.64], [h, r * 0.44]], cap, { sides: Math.max(6, sides - 3), lid: cap });
  if (mark && !m.detail) for (const yaw of [0, 180]) m.at(x, y + h * 0.5, z, yaw, () => m.use('glow') && paw(m, 0, 0, -r * 1.012, r * 0.86, mix(color, 0x5a0d12, 0.72), 6));
  if (tassel) m.use('cloth').lathe(x, y - h * 0.3, z, [[0, r * 0.13], [h * 0.2, r * 0.1], [h * 0.3, r * 0.04]], shade(color, -0.35), { sides: 5 });
  return m;
}
/** Hanging cable between two points as a list of points */
export function sag(a, b, drop, n = 8) {
  return Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 4 * drop * u * (1 - u), a[2] + (b[2] - a[2]) * u]; });
}
/** Striped awning. x z = middle of the wall edge, y = height there, it comes down towards the front */
export function awning(m, x, y, z, w, depth, drop, colors, { stripes = Math.max(4, Math.round(w / 0.32)), flap = 0.16, sag: hang = 0.03 } = {}) {
  const step = w / stripes;
  m.use('cloth');
  for (let i = 0; i < stripes; i++) {
    const c = colors[i % colors.length], x0 = x - w / 2 + i * step, x1 = x0 + step;
    m.sheet(1, 3, (u, v) => [x0 + (x1 - x0) * u, y - drop * v - hang * Math.sin(Math.PI * v), z - depth * v], c);
    m.sheet(2, 1, (u, v) => [x0 + (x1 - x0) * u, y - drop - flap * v * (0.72 + 0.28 * Math.sin(Math.PI * u)), z - depth - 0.012 * v], i % 2 ? shade(c, -0.1) : c);
  }
  return m;
}
/** Bottle with coloured label. y = bottom */
export function bottle(m, x, y, z, h, color, { r = h * 0.17, label, sides = 7, plain = false } = {}) {
  turned(m.use('glass'), x, y, z, plain ? [[0, r], [h * 0.52, r], [h * 0.72, r * 0.42], [h, r * 0.42]] : [[0, r * 0.92], [h * 0.05, r], [h * 0.52, r], [h * 0.7, r * 0.42], [h * 0.93, r * 0.36], [h * 0.93, r * 0.48], [h, r * 0.46]], color, { sides, lid: shade(color, 0.4) });
  if (label !== undefined) m.fine(() => m.use('paper').lathe(x, y, z, [[h * 0.16, r * 1.05], [h * 0.42, r * 1.05]], label, { sides, open: true }));
  return m;
}
export { MeshBuilder, mix, shade };
