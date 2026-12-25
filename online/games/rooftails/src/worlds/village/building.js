// Bricks and mortar: stone faces, dry stone walls, timber, tiled roofs, windows, doors, fires. Everything takes the builder first.
// Faces are drawn in a frame of their own: the wall is the plane z = 0, it looks to -z, x runs along it, y up.
import { C, TAU, arc, bloom, dot, folk, front, heart, horn, mix, painted, rim, shade, stud, taper, wisp } from './shapes.js';
import { noise, tuft } from './nature.js';

const F = (m, x0, x1, y0, y1, z, c, top = c) => m.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], c, c, top, top);
export { F as face };
export const STONES = ['#a79c8c', '#b5a68e', '#948d86', '#c0ad8e', '#8b8d92', '#a08e78'];
export const WARM = ['#c4a67c', '#b3906a', '#d0b48c', '#a5876a', '#bfa58a', '#9c8a78'];

/** Board or stone on a wall: a front and four slanted edges, no back. Looks bevelled and costs 10 triangles. t = how far it sticks out */
export function board(m, x0, x1, y0, y1, t, color, { z = 0, edge = Math.min(0.014, t * 0.5, (x1 - x0) * 0.2, (y1 - y0) * 0.2), top = color, low = color } = {}) {
  const f = z - t, [a, b, c, d] = [x0 + edge, x1 - edge, y0 + edge, y1 - edge];
  m.quad([b, c, f], [a, c, f], [a, d, f], [b, d, f], low, low, top, top);
  m.quad([x1, y0, z], [x0, y0, z], [a, c, f], [b, c, f], shade(low, -0.34)).quad([x0, y1, z], [x1, y1, z], [b, d, f], [a, d, f], shade(top, 0.2));
  return m.quad([x0, y0, z], [x0, y1, z], [a, d, f], [a, c, f], shade(color, 0.05)).quad([x1, y1, z], [x1, y0, z], [b, c, f], [b, d, f], shade(color, -0.12));
}
/** Stones of a wall. deep = how far they stick out, 0 = flat mosaic. round = edges on all four sides, for places seen from very near */
export function masonry(m, x0, x1, y0, y1, { palette = STONES, size = 0.33, row = 0.245, deep = 0.03, joint = '#62594f', moss = 0, round = false } = {}) {
  if (x1 - x0 < 0.02 || y1 - y0 < 0.02) return m;
  m.use('stone');
  F(m, x0, x1, y0, y1, 0, joint);
  const n = Math.max(1, Math.round((y1 - y0) / row)), part = Array.from({ length: n }, () => m.rand(0.75, 1.3)), sum = part.reduce((a, b) => a + b, 0), g = 0.008;
  let y = y0;
  for (let r = 0; r < n; r++) {
    const h = ((y1 - y0) * part[r]) / sum;
    let x = x0;
    while (x < x1 - 0.01) {
      let w = size * m.rand(0.65, 1.75);
      if (x === x0 && r % 2) w *= 0.6;
      if (x1 - x - w < size * 0.42) w = x1 - x;
      const [a, b, lo, hi] = [x + g, x + w - g, y + g, y + h - g], c = m.vary(palette[Math.floor(m.random() * palette.length)], 0.1), green = moss && noise(x * 1.3, y * 2.1, 81) < moss ? mix(c, C.moss, 0.55) : c;
      if (deep) {
        const i = Math.min(0.045, (b - a) * 0.2, (hi - lo) * 0.3), e = round ? i : 0.004, z = -deep * m.rand(0.6, 1.3), j = () => m.rand(-0.008, 0.012), p = [[b - e + j(), lo + i + j()], [a + e + j(), lo + i + j()], [a + e + j(), hi - i + j()], [b - e + j(), hi - i + j()]], o = [[b, lo], [a, lo], [a, hi], [b, hi]], tone = [shade(green, -0.32), shade(green, -0.06), shade(green, 0.22), shade(green, -0.14)];
        m.quad(...p.map(([u, v]) => [u, v, z]), shade(green, -0.06), shade(green, -0.06), shade(green, 0.08), shade(green, 0.08));
        for (let k = 0; k < 4; k += round ? 1 : 2) { const q = (k + 1) % 4; m.quad([o[k][0], o[k][1], 0], [o[q][0], o[q][1], 0], [p[q][0], p[q][1], z], [p[k][0], p[k][1], z], tone[k]); }
      } else F(m, a, b, lo, hi, -0.004, shade(green, -0.05), shade(green, 0.06));
      x += w;
    }
    y += h;
  }
  return m;
}
/** Plaster with hand-made unevenness: darker below, warm spots */
export function plaster(m, x0, x1, y0, y1, color, { dirt = 0.16, finish = 'plaster', step = 0.7, z = 0 } = {}) {
  if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return m;
  const nx = Math.max(1, Math.round((x1 - x0) / step)), ny = Math.max(1, Math.round((y1 - y0) / step)), T = (i, j) => { const x = x0 + ((x1 - x0) * i) / nx, y = y0 + ((y1 - y0) * j) / ny; return shade(color, (noise(x * 0.9, y * 0.9, 82) - 0.5) * 0.14 - dirt * Math.max(0, 1 - y / 0.8)); };
  m.use(finish);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const [a, b, c, d] = [x0 + ((x1 - x0) * i) / nx, x0 + ((x1 - x0) * (i + 1)) / nx, y0 + ((y1 - y0) * j) / ny, y0 + ((y1 - y0) * (j + 1)) / ny]; m.quad([b, c, z], [a, c, z], [a, d, z], [b, d, z], T(i + 1, j), T(i, j), T(i, j + 1), T(i + 1, j + 1)); }
  return m;
}
/** Standing boards with seams */
export function planksV(m, x0, x1, y0, y1, color, { w = 0.2, vary = 0.16, z = -0.012, seam = '#3c2a1e', top = null } = {}) {
  if (x1 - x0 < 0.02 || y1 - y0 < 0.02) return m;
  const n = Math.max(1, Math.round((x1 - x0) / w)), s = (x1 - x0) / n;
  m.use('plain'); if (!top) F(m, x0, x1, y0, y1, -0.001, seam);
  m.use('post');
  for (let k = 0; k < n; k++) {
    const a = x0 + k * s + 0.006, b = x0 + (k + 1) * s - 0.006, c = m.vary(color, vary), q = z * m.rand(0.6, 1.5), ya = top ? top(a) : y1, yb = top ? top(b) : y1;
    if (ya <= y0 && yb <= y0) continue;
    m.quad([b, y0, q], [a, y0, q], [a, Math.max(y0, ya), q], [b, Math.max(y0, yb), q], shade(c, -0.12), shade(c, -0.12), shade(c, 0.04), shade(c, 0.04));
    m.quad([a, y0, q], [a, y0, 0], [a, ya, 0], [a, ya, q], shade(c, 0.12)).quad([b, y0, 0], [b, y0, q], [b, yb, q], [b, yb, 0], shade(c, -0.25));
  }
  return m;
}
/** Lying round logs */
export function logsH(m, x0, x1, y0, y1, color, { h = 0.24, deep = 0.055, chink = '#d9c7a0' } = {}) {
  if (x1 - x0 < 0.02 || y1 - y0 < 0.02) return m;
  const n = Math.max(1, Math.round((y1 - y0) / h)), s = (y1 - y0) / n;
  m.use('plaster'); F(m, x0, x1, y0, y1, -0.002, chink);
  m.use('plank');
  for (let k = 0; k < n; k++) {
    const y = y0 + k * s, c = m.vary(color, 0.13), P = [[0.02, 0], [0.18, 0.72], [0.5, 1], [0.82, 0.72], [0.98, 0]].map(([t, z]) => [y + t * s, -z * deep]), T = [-0.3, -0.12, 0.06, 0.22];
    for (let j = 1; j < P.length; j++) m.quad([x1, P[j - 1][0], P[j - 1][1]], [x0, P[j - 1][0], P[j - 1][1]], [x0, P[j][0], P[j][1]], [x1, P[j][0], P[j][1]], shade(c, T[j - 1]), shade(c, T[j - 1]), shade(c, T[j - 1] + 0.08), shade(c, T[j - 1] + 0.08));
  }
  return m;
}
/** Calls paint(x0, x1, y0, y1) for every part of a wall between lo and hi that is not an opening */
export function around(len, lo, hi, opens, paint) {
  const cuts = [...new Set([-len / 2, len / 2, ...opens.flatMap((o) => [o.a, o.b])])].filter((v) => v >= -len / 2 - 1e-6 && v <= len / 2 + 1e-6).sort((a, b) => a - b);
  // Merge columns that have no opening at this height, so stones run through
  let from = null;
  const flush = (to) => { if (from !== null && to - from > 0.01) paint(from, to, lo, hi); from = null; };
  for (let k = 1; k < cuts.length; k++) {
    const a = cuts[k - 1], b = cuts[k], mid = (a + b) / 2, o = opens.find((q) => mid > q.a && mid < q.b && q.y0 < hi - 0.01 && q.y1 > lo + 0.01);
    if (!o) { if (from === null) from = a; continue; }
    flush(a);
    if (o.y0 > lo + 0.01) paint(a, b, lo, o.y0);
    if (o.y1 < hi - 0.01) paint(a, b, o.y1, hi);
  }
  flush(len / 2);
}
const TURN = { n: [0, 1, 180, -1], s: [180, -1, 0, 1], w: [90, -1, -90, 1], e: [-90, 1, 90, -1] };
/** Frame of one wall of a room. fn({ len, opens, along }) draws with x along the wall and -z towards the viewer */
export function onWall(m, room, side, inside, fn) {
  const t = room.t, along = side === 'n' || side === 's', s = side === 'n' || side === 'w' ? -1 : 1, off = s * ((along ? room.d : room.w) / 2 + (inside ? 0 : t)), turn = TURN[side], [yaw, sx] = inside ? [turn[2], turn[3]] : [turn[0], turn[1]];
  const opens = room.openings.filter((o) => o.side === side).map((o) => { const y0 = o.kind === 'window' ? o.y ?? 0.85 : 0; return { a: sx * o.at - o.w / 2, b: sx * o.at + o.w / 2, c: sx * o.at, w: o.w, y0, y1: y0 + (o.h ?? (o.kind === 'window' ? 0.8 : 1.9)), kind: o.kind }; });
  m.at(room.x + (along ? 0 : off), room.y, room.z + (along ? off : 0), yaw, () => fn({ len: (along ? room.w : room.d) + (inside ? 0 : 2 * t), opens, sx, side }));
  return m;
}
/** Lining of an opening and boards around it, on one side of the wall */
export function casing(m, o, t, wood, { inside = false, wide = 0.09, sill = true } = {}) {
  const h = o.y1 - o.y0, low = o.kind === 'window';
  m.use('post');
  if (!inside) {
    m.quad([o.a, o.y0, t], [o.a, o.y0, 0], [o.a, o.y1, 0], [o.a, o.y1, t], shade(wood, -0.12)).quad([o.b, o.y0, 0], [o.b, o.y0, t], [o.b, o.y1, t], [o.b, o.y1, 0], shade(wood, -0.2));
    m.use('plank').quad([o.a, o.y1, t], [o.a, o.y1, 0], [o.b, o.y1, 0], [o.b, o.y1, t], shade(wood, -0.35));
    if (low) m.quad([o.a, o.y0, 0], [o.a, o.y0, t], [o.b, o.y0, t], [o.b, o.y0, 0], shade(wood, 0.16));
  }
  m.use('post');
  for (const s of [-1, 1]) { const x = s < 0 ? o.a - wide / 2 + 0.012 : o.b + wide / 2 - 0.012, y = o.y0 - (low ? 0.02 : 0); board(m, x - wide / 2, x + wide / 2, y, y + h + 0.03, 0.04, m.vary(wood, 0.07), { edge: 0.01 }); }
  const w = o.w / 2 + wide + 0.03;
  board(m.use('plank'), o.c - w, o.c + w, o.y1 - 0.012, o.y1 - 0.012 + wide * 1.1, 0.05, m.vary(wood, 0.07), { edge: 0.012 });
  if (low && sill) board(m, o.c - w, o.c + w, o.y0 - 0.05, o.y0 + 0.006, 0.064, shade(wood, 0.12), { edge: 0.012 });
  return m;
}
/** Open shutters beside a window, painted with a heart */
export function shutterLeaves(m, o, color, trim, free) {
  const w = Math.min(0.44, o.w / 2 - 0.03), h = o.y1 - o.y0;
  for (const s of [-1, 1]) {
    const x = s < 0 ? o.a - 0.1 - w / 2 : o.b + 0.1 + w / 2;
    if (!free(x - w / 2, x + w / 2)) continue;
    m.at(x, o.y0, -0.03, { roll: s * 0.8 }, () => {
      board(m.use('paint'), -w / 2, w / 2, 0, h, 0.03, color, { z: 0.015, edge: 0.008 });
      for (const y of [0.1, h - 0.16]) board(m, -w / 2 + 0.015, w / 2 - 0.015, y, y + 0.06, 0.01, shade(color, -0.18), { z: -0.015, edge: 0.004 });
      heart(m, 0, h * 0.52, -0.0165, w * 0.34, trim);
      F(m.use('metal'), s * -(w / 2 - 0.05) - 0.045, s * -(w / 2 - 0.05) + 0.045, h - 0.142, h - 0.116, -0.0265, C.iron);
    });
  }
}
/** Flower box on the wall below a window */
export function flowerBox(m, o, wood, petals) {
  m.use('plank').box(o.c, o.y0 - 0.24, -0.05, o.w * 0.94, 0.15, 0.1, wood, { bevel: 0 });
  const n = Math.round(o.w * 8);
  for (let k = 0; k < n; k++) {
    const x = o.c + ((k + 0.5) / n - 0.5) * o.w * 0.9, y = o.y0 - 0.08 + m.rand(-0.02, 0.05), c = petals[k % petals.length];
    m.use('leaf').ball(x, y - 0.03, -0.055, 0.085, 0.06, 0.055, m.vary(k % 2 ? C.leaf : C.leaf2, 0.1), { sides: 5, rings: 2, jitter: 0.2 });
    m.use('plain').ball(x + m.rand(-0.03, 0.03), y + 0.03, -0.075, 0.046, 0.038, 0.036, m.vary(c, 0.08), { sides: 5, rings: 2, top: shade(c, 0.28) });
    if (k % 3 === 0) { wisp(m.use('leaf'), [x, y - 0.07, -0.1], [x + m.rand(-0.05, 0.05), y - m.rand(0.2, 0.32), -0.108], 0.02, C.leaf2); m.use('plain').ball(x, y - 0.16, -0.106, 0.03, 0.028, 0.018, c, { sides: 4, rings: 2 }); }
  }
}
/** Plank door, opened flat against the wall */
export function doorLeaf(m, x, w, h, color, { iron = C.iron, trim = null, hinge = 1 } = {}) {
  m.at(x, 0.03, -0.034, 0, () => {
    m.use('paint').box(0, 0, 0, w, h, 0.036, shade(color, -0.35), { bevel: 0 });
    const n = 5; for (let k = 0; k < n; k++) board(m.use('post'), (k - 2.5) * (w / n) + 0.006, (k - 1.5) * (w / n) - 0.006, 0.01, h - 0.01, 0.014, m.vary(color, 0.1), { z: -0.014, edge: 0.008 });
    for (const y of [0.24, h - 0.34]) { m.use('metal').box(hinge * 0.06, y, -0.03, w * 0.82, 0.06, 0.014, iron, { bevel: 0.004 }); for (let k = 0; k < 4; k++) stud(m, (k - 1.5) * 0.2, y + 0.03, -0.037, 0.014, C.ironLight); }
    m.line(arc(-hinge * (w / 2 - 0.12), h * 0.5, -0.045, 0.045, 0, 360, 8), 0.009, iron, { sides: 4 });
    if (trim) { heart(m.use('plain'), 0, h * 0.56, -0.0285, w * 0.24, trim); }
  });
}
/** Timber beam on a face from a to b */
export function strut(m, a, b, w, color, z = -0.014, d = 0.045) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
  m.use('post').at(a[0], a[1], z, { roll: (Math.atan2(-dx, dy) * 180) / Math.PI }, () => board(m, -w / 2, w / 2, 0, l, d, m.vary(color, 0.09), { z: d / 2, edge: 0.012 }));
  return m;
}

/** Dry stone wall that stands free. s = solid of the layout. skip = faces nobody sees, plain = faces only seen from outside the map, as 'n', 's', 'e', 'w' */
export function dryWall(m, s, { palette = STONES, moss = 0.32, cap = true, skip = '', plain = '', size = 0.36, row = 0.26, deep = 0.036 } = {}) {
  const alongX = s.w >= s.d, L = alongX ? s.w : s.d, D = alongX ? s.d : s.w, top = cap ? 0.1 : 0, body = D - 0.05, o = { palette, moss, size, row, deep }, far = (l) => F(m.use('stone'), -l / 2, l / 2, -0.03, s.h - top, 0, shade(palette[0], -0.3), shade(palette[0], -0.1));
  m.at(s.x, s.y, s.z, alongX ? 0 : 90, () => {
    const names = alongX ? ['n', 's', 'w', 'e'] : ['w', 'e', 's', 'n'];
    if (!skip.includes(names[0])) m.at(0, 0, -body / 2, 0, () => (plain.includes(names[0]) ? far(L) : masonry(m, -L / 2, L / 2, -0.03, s.h - top, o)));
    if (!skip.includes(names[1])) m.at(0, 0, body / 2, 180, () => (plain.includes(names[1]) ? far(L) : masonry(m, -L / 2, L / 2, -0.03, s.h - top, o)));
    if (!skip.includes(names[2])) m.at(-L / 2 + 0.02, 0, 0, 90, () => masonry(m, -body / 2, body / 2, -0.03, s.h - top, o));
    if (!skip.includes(names[3])) m.at(L / 2 - 0.02, 0, 0, -90, () => masonry(m, -body / 2, body / 2, -0.03, s.h - top, o));
    if (!cap) return;
    let x = -L / 2 - 0.01;
    while (x < L / 2 - 0.05) {
      let w = m.rand(0.26, 0.52);
      if (L / 2 - x - w < 0.2) w = L / 2 + 0.01 - x;
      const c = m.vary(palette[Math.floor(m.random() * palette.length)], 0.1), green = m.random() < moss ? mix(c, C.moss, 0.5) : c, lift = m.rand(-0.012, 0.012);
      taper(m.use('stone'), x + w / 2, s.h - top - 0.012, 0, w - 0.012, D + 0.05, top + 0.012 + lift, w - 0.05, D - 0.01, shade(green, -0.04), { top: shade(green, 0.14), bottom: shade(green, -0.3), under: false });
      x += w;
    }
  });
  return m;
}
/** Wooden fence: posts, bars that are not quite straight */
export function fence(m, s, color = C.grey, { bars = 3, pickets = false } = {}) {
  const alongX = s.w >= s.d, L = alongX ? s.w : s.d, n = Math.max(1, Math.round(L / 1.45));
  m.at(s.x, s.y, s.z, alongX ? 0 : 90, () => {
    for (let k = 0; k <= n; k++) { const x = -L / 2 + (L * k) / n; m.use('post').rod([x, -0.15, 0], [x + m.rand(-0.02, 0.02), s.h + m.rand(-0.02, 0.05), m.rand(-0.015, 0.015)], 0.055, m.vary(color, 0.12), { r1: 0.045, sides: 6, end: shade(color, 0.3) }); }
    for (let k = 0; k < n; k++) for (let j = 0; j < bars; j++) {
      const a = -L / 2 + (L * k) / n, b = -L / 2 + (L * (k + 1)) / n, y = s.h * (0.24 + (j * 0.62) / Math.max(1, bars - 1)), z = j % 2 ? 0.045 : -0.045;
      if (pickets) { m.use('plank').box((a + b) / 2, y, 0.03, b - a, 0.05, 0.025, m.vary(color, 0.1), { bevel: 0 }); continue; }
      m.use('plank').rod([a - 0.07, y + m.rand(-0.03, 0.03), z], [b + 0.07, y + m.rand(-0.03, 0.03), z], 0.03, m.vary(color, 0.14), { r1: 0.025, sides: 5, end: shade(color, 0.35) });
    }
    if (pickets) { const p = Math.round(L / 0.15); for (let k = 0; k < p; k++) { const x = -L / 2 + (L * (k + 0.5)) / p, h = s.h * m.rand(0.9, 1), c = m.vary(color, 0.1); m.use('post').box(x, 0.05, -0.012, 0.085, h - 0.1, 0.022, c, { bevel: 0, roll: m.rand(-1.5, 1.5) }); taper(m, x, h - 0.055, -0.012, 0.085, 0.022, 0.06, 0.01, 0.022, c); } }
  });
  return m;
}

/**
 * Pitched roof. Frame: ridge along x, y = 0 at the top of the ceiling. kind tile | slate | shingle | thatch
 * @returns {number} height of the ridge
 */
export function roof(m, L, D, { kind = 'tile', palette, over = 0.46, end = 0.42, pitch = 0.66, gable, wood = C.dark, glow = true } = {}) {
  const S = D / 2, R = S * pitch, X = L / 2 + end, run = S + over, slope = Math.hypot(run, run * pitch), rows = Math.round(slope / { tile: 0.4, slate: 0.39, shingle: 0.39, thatch: 0.5 }[kind]), nz = 1 / Math.hypot(1, pitch), ny = nz, side = pitch * nz;
  const P = (x, t, s, lift = 0) => [x, R + 0.06 - run * pitch * t + lift * ny, s * (run * t + lift * side)]; // t 0 = ridge, 1 = eaves
  const quad = (s, a, b, c, d, ...tone) => (s > 0 ? m.quad(a, b, c, d, ...tone) : m.quad(b, a, d, c, tone[1] ?? tone[0], tone[0], tone[3] ?? tone[0], tone[2] ?? tone[0]));
  m.use(kind === 'tile' ? 'tile' : kind === 'slate' ? 'stone' : kind === 'thatch' ? 'straw' : 'plank');
  const w0 = { tile: 0.38, slate: 0.42, shingle: 0.35, thatch: 0.52 }[kind], th = kind === 'thatch' ? 0.11 : 0.055;
  for (const s of [1, -1]) for (let r = 0; r < rows; r++) {
    const t0 = r / rows, t1 = (r + 1) / rows, n = Math.round((2 * X) / w0), sag = (x) => Math.sin(((x + X) / (2 * X)) * Math.PI) * -0.035;
    for (let k = 0; k < n; k++) {
      const jit = (r % 2 ? 0.5 : 0) + 0, a = Math.max(-X, -X + ((k - jit) * 2 * X) / n), b = Math.min(X, -X + ((k + 1 - jit) * 2 * X) / n + (k === n - 1 ? jit * w0 : 0));
      const moss = noise(a * 0.7 + 3, r * 0.6 + s * 5, 91) < 0.2, c = m.vary(moss ? mix(palette[0], '#7f8f45', 0.6) : palette[Math.floor(m.random() * palette.length)], 0.1), low = t1 + (kind === 'tile' ? 0 : m.rand(-0.008, 0.012)), l = th * m.rand(0.75, 1.25), g = sag((a + b) / 2);
      const up = (p) => [p[0], p[1] + g, p[2]], e = kind === 'tile' ? 0.008 : 0.005;
      if (kind === 'tile') {
        const mid = (a + b) / 2, A = up(P(a + e, low, s, l * 0.35)), M = up(P(mid, low, s, l * 1.5)), B = up(P(b - e, low, s, l * 0.35)), A0 = up(P(a + e, t0, s, 0)), M0 = up(P(mid, t0, s, l * 0.55)), B0 = up(P(b - e, t0, s, 0)), U = up(P(a + e, low, s, -0.03)), V = up(P(b - e, low, s, -0.03));
        quad(s, A, M, M0, A0, shade(c, -0.04), shade(c, 0.12), shade(c, 0.02), shade(c, -0.14));
        quad(s, M, B, B0, M0, shade(c, 0.12), shade(c, -0.1), shade(c, -0.18), shade(c, 0.02));
        if (s > 0) m.tri(U, V, M, shade(c, -0.45), shade(c, -0.45), shade(c, -0.2)); // rounded front edge of the tile, seen from below
        else m.tri(U, M, V, shade(c, -0.45), shade(c, -0.2), shade(c, -0.45));
      } else {
        const A = up(P(a + e, low, s, l)), B = up(P(b - e, low, s, l)), A0 = up(P(a + e, t0, s, 0.004)), B0 = up(P(b - e, t0, s, 0.004)), U = up(P(a + e, low, s, -0.02)), V = up(P(b - e, low, s, -0.02));
        quad(s, A, B, B0, A0, shade(c, 0.07), shade(c, 0.07), shade(c, -0.12), shade(c, -0.12));
        quad(s, U, V, B, A, shade(c, -0.42), shade(c, -0.42), shade(c, -0.25), shade(c, -0.25));
      }
    }
  }
  // Ridge
  const caps = Math.round((2 * X) / 0.46);
  for (let k = 0; k < caps; k++) { const a = -X + (k * 2 * X) / caps, g = Math.sin(((k + 0.5) / caps) * Math.PI) * -0.035; m.use(kind === 'tile' ? 'tile' : kind === 'slate' ? 'stone' : 'plank').rod([a, R + 0.05 + g, 0], [a + (2 * X) / caps + 0.03, R + 0.066 + g, 0], kind === 'thatch' ? 0.17 : 0.115, m.vary(palette[k % palette.length], 0.1), { r1: kind === 'thatch' ? 0.16 : 0.095, sides: 6, ends: k === 0 || k === caps - 1 }); }
  // Underside, rafters, boards at the edges
  m.use('plank');
  for (const s of [1, -1]) {
    const A = P(-X, 1, s, -0.05), B = P(X, 1, s, -0.05), E = P(X, 0.02, s, -0.05), G = P(-X, 0.02, s, -0.05);
    quad(-s, A, B, E, G, shade(wood, -0.1), shade(wood, -0.1), shade(wood, -0.3), shade(wood, -0.3));
    const n = Math.round((2 * X) / 0.72);
    for (let k = 0; k <= n; k++) { const x = -X + 0.06 + ((2 * X - 0.12) * k) / n, p = P(x, 1.0, s, -0.1), q = P(x, 1 - (over + 0.12) / run, s, -0.1); m.use('beam').rod(p, q, 0.052, m.vary(wood, 0.1), { sides: 4, end: shade(wood, 0.35) }); }
    for (const e of [-1, 1]) { const a = P(e * (X + 0.012), 0, s, 0.0), b = P(e * (X + 0.012), 1.01, s, 0.0); m.use('beam').at(a[0], a[1], a[2], { yaw: s > 0 ? 180 : 0, pitch: 0 }, () => { const l = Math.hypot(b[2] - a[2], b[1] - a[1]); m.at(0, 0, 0, { pitch: -(Math.atan(pitch) * 180) / Math.PI }, () => m.box(0, -0.13, -l / 2, 0.045, 0.17, l, shade(wood, 0.16), { bevel: 0.01 })); }); }
  }
  for (const e of [-1, 1]) m.at(e * (X + 0.02), R - 0.02, 0, e > 0 ? -90 : 90, () => { heart(m.use('paint'), 0, 0, -0.03, 0.2, C.red); });
  // Gables
  for (const e of [-1, 1]) m.at(e * (L / 2 - 0.02), 0, 0, e > 0 ? -90 : 90, () => gable?.(m, S, R, (x) => R - Math.abs(x) * pitch, e));
  void glow;
  return R + 0.06;
}
/** Boarded gable with a small lit window */
export function boardGable(m, S, R, top, { wood = C.oak, trim = C.white, lit = true, beam = C.dark } = {}) {
  planksV(m, -S, S, -0.2, R, wood, { w: 0.21, top, z: -0.016 });
  m.use('beam').box(0, -0.2, -0.03, 2 * S, 0.14, 0.07, beam, { bevel: 0.012 });
  if (R < 1) return;
  m.use('post').box(0, R * 0.27, -0.03, 0.52, 0.6, 0.05, trim, { bevel: 0.01 });
  m.use(lit ? 'glow' : 'plain'); F(m, -0.19, 0.19, R * 0.27 + 0.07, R * 0.27 + 0.53, -0.057, lit ? C.glow : '#2b2a33', lit ? '#ffe2a0' : '#3b3a48');
  m.use('post').box(0, R * 0.27 + 0.05, -0.06, 0.035, 0.5, 0.02, trim, { bevel: 0 }).box(0, R * 0.27 + 0.28, -0.06, 0.4, 0.035, 0.02, trim, { bevel: 0 });
}
/** Chimney of field stone, from y0 up to y1 */
export function chimney(m, x, z, y0, y1, w = 0.62, d = 0.5, palette = STONES) {
  m.at(x, y0, z, 0, () => {
    const h = y1 - y0;
    for (const [dx, dz, yaw, l] of [[0, -d / 2, 0, w], [0, d / 2, 180, w], [-w / 2, 0, 90, d], [w / 2, 0, -90, d]]) m.at(dx, 0, dz, yaw, () => masonry(m, -l / 2, l / 2, 0, h, { palette, row: 0.23, size: 0.3, deep: 0 }));
    m.use('stone').box(0, h, 0, w + 0.14, 0.08, d + 0.14, shade(palette[0], -0.1), { bevel: 0.02 });
    for (const s of [-1, 1]) m.use('clay').lathe(s * w * 0.22, h + 0.08, 0, [[0, 0.09], [0.22, 0.075], [0.22, 0.05], [0.12, 0.05]], '#b8603a', { sides: 8, open: true, top: C.dark });
  });
}
/** Tongues of fire, seen from the front. w = width */
export function flames(m, x, y, z, w, h) {
  m.use('glow');
  const T = [[-0.34, 0.6, 0.2], [-0.12, 1, 0.26], [0.14, 0.78, 0.24], [0.36, 0.5, 0.18], [0.02, 0.5, 0.3]];
  T.forEach(([u, v, b], k) => { const X = x + u * w, H = h * v, B = b * w; for (const [q, c, dz] of [[1, k % 2 ? '#ff7a24' : '#ff8f2c', 0], [0.6, '#ffc04a', -0.012], [0.3, '#fff0b0', -0.02]]) front(m, [[X - B * 0.5 * q, y], [X + B * 0.5 * q, y], [X + B * 0.42 * q, y + H * 0.36 * q], [X + B * 0.1 * q, y + H * q], [X - B * 0.4 * q, y + H * 0.42 * q]], z + dz + k * 0.002, c); });
}
/**
 * Fireplace in a frame: origin in the middle of the solid, opening to -z. w, d, h = size of the solid
 * @param {{style?:'stone'|'oven'|'tiled', palette?:string[], hood?:string, mantel?:boolean}} o
 */
export function hearth(m, w, d, h, { style = 'stone', palette = STONES, hood = '#efe0c0', tile = '#2f7f7a', mantel = true } = {}) {
  const z = -d / 2, body = style === 'tiled' ? 2.05 : style === 'oven' ? 1.62 : 1.5, ow = Math.min(0.86, w * 0.62), oh = style === 'stone' ? 0.72 : 0.5, oy = style === 'stone' ? 0.1 : 0.42, open = [{ a: -ow / 2, b: ow / 2, y0: oy, y1: oy + oh, kind: 'fire' }];
  const skin = (len, holes) => around(len, 0, body, holes, (a, b, c, e) => {
    if (style === 'stone') masonry(m, a, b, c, e, { palette, size: 0.27, row: 0.2, deep: 0.03, round: true });
    else if (style === 'oven') plaster(m, a, b, c, e, hood, { dirt: 0.2 });
    else tiles(m, a, b, c, e, tile);
  });
  m.at(0, 0, z, 0, () => skin(w, open));
  for (const s of [-1, 1]) m.at((s * w) / 2, 0, 0, s < 0 ? 90 : -90, () => skin(d, []));
  // Fire box
  const back = z + Math.min(0.34, d * 0.6), soot = '#2a211d', hot = '#6a3a24';
  m.use('stone').quad([ow / 2, oy, back], [-ow / 2, oy, back], [-ow / 2, oy + oh, back], [ow / 2, oy + oh, back], hot, hot, soot, soot).quad([-ow / 2, oy, back], [-ow / 2, oy, z], [-ow / 2, oy + oh, z], [-ow / 2, oy + oh, back], hot, soot, soot, soot).quad([ow / 2, oy, z], [ow / 2, oy, back], [ow / 2, oy + oh, back], [ow / 2, oy + oh, z], soot, hot, soot, soot).quad([-ow / 2, oy, z], [-ow / 2, oy, back], [ow / 2, oy, back], [ow / 2, oy, z], hot).quad([-ow / 2, oy + oh, back], [-ow / 2, oy + oh, z], [ow / 2, oy + oh, z], [ow / 2, oy + oh, back], soot);
  for (const [a, b, r] of [[[-ow * 0.32, oy + 0.05, z + 0.1], [ow * 0.3, oy + 0.06, z + 0.16], 0.05], [[-ow * 0.28, oy + 0.06, z + 0.2], [ow * 0.34, oy + 0.05, z + 0.09], 0.045], [[-ow * 0.12, oy + 0.13, z + 0.1], [ow * 0.18, oy + 0.15, z + 0.2], 0.04]]) m.use('post').rod(a, b, r, '#5a3a28', { sides: 6, end: '#c98a4a' });
  m.use('glow').quad([-ow * 0.36, oy + 0.02, z + 0.05], [-ow * 0.36, oy + 0.02, back - 0.02], [ow * 0.36, oy + 0.02, back - 0.02], [ow * 0.36, oy + 0.02, z + 0.05], '#ff6a1c');
  flames(m, 0, oy + 0.08, z + 0.15, ow * 0.72, oh * 0.74);
  // Arch or lintel over the opening
  if (style === 'stone') { m.use('beam').box(0, oy + oh - 0.02, z - 0.012, ow + 0.34, 0.16, 0.1, C.dark, { bevel: 0.02 }); m.use('stone').box(0, 0, z - 0.02, ow + 0.24, 0.1, 0.12, shade(palette[0], 0.1), { bevel: 0.02 }); }
  else { const n = 9; for (let k = 0; k < n; k++) { const a = Math.PI * (k / (n - 1)), r = ow / 2 + 0.05; m.use('stone').box(Math.cos(a) * r, oy + oh * 0.72 + Math.sin(a) * r * 0.62 - 0.05, z - 0.01, 0.13, 0.13, 0.06, m.vary('#b8623e', 0.12), { roll: (a * 180) / Math.PI - 90, bevel: 0.012 }); } m.use('metal').box(0, oy - 0.05, z - 0.03, ow + 0.1, 0.04, 0.09, C.iron, { bevel: 0.006 }); }
  if (mantel) m.use('beam').box(0, body, 0 - 0.02, w + 0.08, 0.09, d + 0.05, shade(C.oak, -0.1), { bevel: 0.02 });
  // Hood up to the ceiling
  if (style === 'tiled') { m.use('clay').box(0, body, 0, w + 0.03, 0.12, d + 0.03, shade(tile, -0.2), { bevel: 0.025 }); tilesDome(m, w, d, body + 0.12, tile); taper(m.use('plaster'), 0, body + 0.12, 0, w * 0.72, d * 0.72, h - body - 0.12, w * 0.6, d * 0.6, hood, { bottom: shade(hood, -0.12) }); }
  else taper(m.use('plaster'), 0, body + (mantel ? 0.09 : 0), 0, w * 0.96, d * 0.96, h - body - (mantel ? 0.09 : 0), w * 0.62, d * 0.8, hood, { sz: d * 0.08, bottom: shade(hood, -0.14) });
  return m;
}
/** Glazed stove tiles with a flower */
function tiles(m, x0, x1, y0, y1, color) {
  const nx = Math.max(1, Math.round((x1 - x0) / 0.2)), ny = Math.max(1, Math.round((y1 - y0) / 0.2)), w = (x1 - x0) / nx, h = (y1 - y0) / ny;
  m.use('plain'); F(m, x0, x1, y0, y1, 0, shade(color, -0.45));
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const cx = x0 + (i + 0.5) * w, cy = y0 + j * h, c = m.vary(color, 0.09); taperTile(m, cx, cy, w - 0.012, h - 0.012, c); if ((i + j) % 2) bloom(m.use('clay'), cx, cy + h / 2, -0.0165, Math.min(w, h) * 0.3, C.cream, C.ochre, 4); }
}
const taperTile = (m, x, y, w, h, c) => { const i = 0.018, z = -0.014, [a, b, d, e] = [x - w / 2, x + w / 2, y + 0.006, y + h]; m.use('clay').quad([b - i, d + i, z], [a + i, d + i, z], [a + i, e - i, z], [b - i, e - i, z], c, c, shade(c, 0.12), shade(c, 0.12)).quad([b, d, 0], [a, d, 0], [a + i, d + i, z], [b - i, d + i, z], shade(c, -0.25)).quad([a, e, 0], [b, e, 0], [b - i, e - i, z], [a + i, e - i, z], shade(c, 0.25)); };
const tilesDome = (m, w, d, y, c) => { for (const x of [-1, 1]) for (const z of [-1, 1]) m.use('metal').ball(x * w * 0.42, y + 0.05, z * d * 0.42, 0.045, 0.05, 0.045, C.brass, { sides: 7, rings: 5 }); void c; };

// ---- things that hang or lie flat, all fixed ----------------------------------------------------------------------------
/** Bunch of herbs, head down. y = height of the string */
export function herbs(m, x, y, z, color, bloomColor = null) {
  m.use('straw').rod([x, y, z], [x, y - 0.12, z], 0.006, '#cfae74', { sides: 3, ends: false });
  m.use('leaf');
  for (let k = 0; k < 9; k++) { const a = k * 2.4, r = 0.05 + (k % 3) * 0.025; wisp(m, [x, y - 0.1, z], [x + Math.sin(a) * r, y - 0.3 - (k % 3) * 0.05, z + Math.cos(a) * r], 0.022, m.vary(color, 0.16)); if (bloomColor && k % 2) m.use('plain').ball(x + Math.sin(a) * r, y - 0.31 - (k % 3) * 0.05, z + Math.cos(a) * r, 0.024, 0.032, 0.024, bloomColor, { sides: 4, rings: 2 }).use('leaf'); }
}
/** Garlic, onions or peppers on a string against a wall or beam */
export function braid(m, x, y, z, color, n = 7, long = false) {
  m.use('straw').rod([x, y, z], [x, y - n * 0.065, z], 0.01, '#d9c08a', { sides: 4, ends: false });
  for (let k = 0; k < n; k++) for (const s of [-1, 1]) m.use('clay').ball(x + s * 0.035, y - 0.06 - k * 0.063, z - 0.01 * (k % 2), long ? 0.02 : 0.036, long ? 0.05 : 0.034, long ? 0.02 : 0.036, m.vary(color, 0.12), { sides: 5, rings: 2, top: shade(color, 0.25) });
}
/** Copper pan or pot flat on a wall, in the frame of the wall */
export function pan(m, x, y, r, color = C.copper) {
  m.use('metal').at(x, y, -0.005, { pitch: -90 }, () => m.lathe(0, 0, 0, [[0, r * 0.8, shade(color, -0.2)], [0.045, r], [0.05, r * 0.9, shade(color, 0.25)], [0.02, r * 0.72, shade(color, -0.1)]], color, { sides: 12, top: shade(color, -0.05) }));
  m.box(x, y + r * 0.9, -0.03, 0.03, r * 1.25, 0.012, shade(color, -0.25), { bevel: 0 });
}
/** Painted plate on a wall */
export function plate(m, x, y, r, color, petal) {
  m.use('clay').at(x, y, -0.004, { pitch: -90 }, () => m.lathe(0, 0, 0, [[0, r * 0.6, shade(color, -0.2)], [0.03, r], [0.034, r * 0.94, shade(color, 0.1)], [0.016, r * 0.6, color]], color, { sides: 12, top: shade(color, 0.04) }));
  bloom(m.use('clay'), x, y, -0.026, r * 0.42, petal, C.ochre, 6);
}
/** Framed picture. draw(m) paints between -0.5 and 0.5 */
export function picture(m, x, y, w, h, wood, paper, draw) {
  m.use('plank').box(x, y - h / 2 - 0.04, -0.018, w + 0.08, h + 0.08, 0.036, wood, { bevel: 0.01 });
  m.use('paper'); F(m, x - w / 2, x + w / 2, y - h / 2, y + h / 2, -0.0375, paper);
  m.at(x, y, -0.039, { scale: Math.min(w, h) }, () => draw(m));
}
/** Woven rug on the floor with borders, diamonds and fringe */
export function rug(m, x, y, z, w, d, yaw, [a, b, c]) {
  m.at(x, y, z, yaw, () => {
    m.use('cloth').box(0, 0, 0, w, 0.014, d, a, { bevel: 0, top: a });
    const f = (x0, z0, x1, z1, col, h) => m.quad([x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], col);
    f(-w * 0.45, -d * 0.4, w * 0.45, d * 0.4, b, 0.0152); f(-w * 0.41, -d * 0.35, w * 0.41, d * 0.35, a, 0.0163);
    const n = Math.max(3, Math.round(w / 0.34));
    for (let k = 0; k < n; k++) { const q = ((k + 0.5) / n - 0.5) * w * 0.8, s = (w * 0.4) / n, t = d * 0.24; m.disc([[q - s, 0.0174, 0], [q, 0.0174, t], [q + s, 0.0174, 0], [q, 0.0174, -t]], k % 2 ? c : b).disc([[q - s * 0.5, 0.0186, 0], [q, 0.0186, t * 0.5], [q + s * 0.5, 0.0186, 0], [q, 0.0186, -t * 0.5]], a); }
    const e = Math.round(d / 0.06); for (const s of [-1, 1]) for (let k = 0; k < e; k++) { const q = ((k + 0.5) / e - 0.5) * d; f(s * (w / 2 + 0.03) - 0.03, q - 0.011, s * (w / 2 + 0.03) + 0.03, q + 0.011, k % 2 ? b : C.cream, 0.008); }
  });
}
/** Lamp made of a cart wheel, candles on top. y = height of the light, up = height of the ceiling */
export function chandelier(m, x, y, z, up, r = 0.42, wood = C.oak) {
  m.at(x, y, z, 12, () => {
    m.at(0, 0, 0, { pitch: 90 }, () => { rim(m.use('beam'), 0, 0, 0, r, r * 0.82, 0.06, wood, 12, C.iron); for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI; m.rod([Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, 0], [-Math.cos(a) * r * 0.85, -Math.sin(a) * r * 0.85, 0], 0.024, shade(wood, 0.08), { sides: 5, ends: false }); } });
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; m.use('metal').rod([Math.sin(a) * r * 0.9, 0.03, Math.cos(a) * r * 0.9], [0, 0.4, 0], 0.008, C.iron, { sides: 4, ends: false }); }
    m.rod([0, 0.38, 0], [0, up - y, 0], 0.012, C.iron, { sides: 5, ends: false });
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, q = r * 0.91, X = Math.sin(a) * q, Z = Math.cos(a) * q, h = 0.1 + (k % 3) * 0.02; m.use('paper').lathe(X, 0.03, Z, [[0, 0.03], [h, 0.026], [h, 0.01, '#fff0c8']], '#f7e8c4', { sides: 6 }); m.use('glow').lathe(X, 0.032 + h, Z, [[0, 0.008, '#ff9a3c'], [0.025, 0.018, '#ffd070'], [0.075, 0, '#fff4c0']], '#ffd070', { sides: 5, open: true }); }
  });
}
export { TAU, arc, bloom, dot, folk, horn, painted, tuft };
