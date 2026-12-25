// Things that exist several times or move: shelf, cart, big objects, outside props. Pure geometry, middle at x 0 z 0, feet at y 0.
import { C, blend, circle, createShape, pose, rect, roundRect, shade, starShape } from './kit.js';
import { CELL } from './atlas.js';
import { hot } from './store.js';

const TAU = Math.PI * 2, HALF = Math.PI / 2;
/** The shelf: 4 m long, goods face +z. Front edge and back edge are where it tips over */
export const SHELF = { front: 0.46, back: -0.4, h: 1.35, low: 0.2, high: 0.74 };

export function shelfGeometry(body = C.teal, dark = C.dteal) {
  const s = createShape({ ao: 0.22, aoHeight: 0.8 }), w = 3.88, inner = shade(dark, 0.86), board = '#8fded6';
  s.box(0, 0, 0.03, w - 0.1, 0.12, 0.84, dark, 0.03).box(0, 0.1, 0.03, w - 0.16, 0.1, 0.84, board, 0.025);
  s.box(0, 0.1, -0.34, w - 0.12, 1.2, 0.09, inner, 0.02).box(0, 0.12, -0.392, w - 0.2, 1.1, 0.03, body, 0.012);
  s.box(0, 0.66, 0.0, w - 0.16, 0.08, 0.78, board, 0.025);
  for (const y of [0.075, 0.64]) s.box(0, y, y > 0.5 ? 0.385 : 0.445, w - 0.2, 0.12, 0.035, '#ffffff', 0.012);
  s.box(0, 1.24, -0.24, w - 0.02, 0.12, 0.32, body, 0.045);
  for (const k of [-1, 1]) {
    s.box(k * (w / 2 - 0.075), 0, 0.03, 0.15, SHELF.h, 0.88, body, 0.055);
    s.box(k * (w / 2 - 0.075), 0, 0.03, 0.17, 0.11, 0.9, dark, 0.03);
  }
  // light pads mark every place, so an empty one is seen at once
  for (let i = 0; i < 5; i++) for (const y of [SHELF.low - 0.004, SHELF.high - 0.004]) s.inside(pose((i - 2) * (4 / 5.2), y + 0.007, y > 0.5 ? 0.17 : 0.2, 0, -HALF), () => s.flat(roundRect(0.52, 0.34, 0.07, 2), '#c6f3ee', 0));
  // header board, leaning back towards the camera
  s.inside(pose(0, 1.33, -0.2, 0, -0.42), () => { s.box(0, 0, 0, 1.36, 0.49, 0.07, C.ink, 0.05); for (const k of [-1, 1]) s.box(k * 0.42, -0.1, -0.01, 0.07, 0.16, 0.05, dark, 0.015); });
  return s.geometry({ uv: false });
}
/** The printed parts of a shelf: header, both end caps, four tags. Places inside the CELL block of atlas.js, moved per shelf by aCell */
export function shelfPrintGeometry(width, height) {
  const s = createShape(), part = ([x, y, w, h]) => ({ u0: (x + 0.5) / width, u1: (x + w - 0.5) / width, v0: 1 - (y + h - 0.5) / height, v1: 1 - (y + 0.5) / height }), w = 3.88;
  s.inside(pose(0, 1.33, -0.2, 0, -0.42), () => s.pic(part(CELL.head), 0, 0.245, 0.037, 1.3, 0.455));
  for (const k of [-1, 1]) s.inside(pose(k * (w / 2 + 0.003), 0.7, 0.03, k * HALF), () => s.pic(part(CELL.cap), 0, 0, 0, 0.76, 0.82));
  for (const [x, y, z, p] of [[-1.154, 0.7, 0.407, CELL.tag], [0.385, 0.7, 0.407, CELL.price], [-0.385, 0.135, 0.467, CELL.price], [1.154, 0.135, 0.467, CELL.tag]]) s.pic(part(p), x, y, z, 0.3, 0.22);
  return s.geometry();
}

/** Shopping cart, pushed towards +z, handle at -z */
export function cartGeometry(handle = C.sun) {
  const s = createShape({ ao: 0.12, aoHeight: 0.4 }), k = '#eef4f7', d = '#b3c1cb', bar = (...a) => s.bar(...a, 0.013, k, 4);
  const y0 = 0.42, y1 = 0.86, a = 0.24, b = 0.3, z0 = -0.38, z1 = 0.4, Z0 = -0.44, Z1 = 0.5; // the basket opens upwards
  s.box(0, y0 - 0.02, 0.01, 0.5, 0.03, 0.8, d, 0.01);
  for (let i = 0; i <= 5; i++) { const t = i / 5; for (const m of [-1, 1]) bar(m * a, y0, z0 + (z1 - z0) * t, m * b, y1, Z0 + (Z1 - Z0) * t); }
  for (let i = 1; i < 4; i++) { const t = i / 4; bar(-a + 2 * a * t, y0, z0, -b + 2 * b * t, y1, Z0), bar(-a + 2 * a * t, y0, z1, -b + 2 * b * t, y1, Z1); }
  for (const t of [0.4, 1]) {
    const p = a + (b - a) * t, y = y0 + (y1 - y0) * t, f = z0 + (Z0 - z0) * t, e = z1 + (Z1 - z1) * t, r = t === 1 ? 0.024 : 0.013;
    for (const m of [-1, 1]) s.bar(m * p, y, f, m * p, y, e, r, t === 1 ? handle : k, 5);
    s.bar(-p, y, e, p, y, e, r, t === 1 ? handle : k, 5), s.bar(-p, y, f, p, y, f, r, t === 1 ? handle : k, 5);
  }
  s.box(0, 0.16, 0, 0.42, 0.03, 0.74, d, 0.012);
  for (const m of [-1, 1]) {
    s.bar(m * 0.2, 0.16, -0.34, m * 0.23, y0, -0.36, 0.02, d, 5), s.bar(m * 0.2, 0.16, 0.34, m * 0.22, y0, 0.3, 0.02, d, 5);
    s.bar(m * b, y1, Z0, m * b, 1.0, -0.56, 0.02, d, 5);
    for (const z of [-0.32, 0.34]) s.inside(pose(m * 0.2, 0.075, z, 0, 0, HALF), () => s.turn(0, -0.03, 0, [[0, 0], [0.075, 0], [0.075, 0.06], [0, 0.06]], C.ink, 9));
  }
  s.bar(-0.33, 1.0, -0.56, 0.33, 1.0, -0.56, 0.036, C.berry, 7);
  return s.geometry({ uv: false });
}

/** Two-person objects, order of BIGS: fridge, piano, cake, statue */
export function bigGeometry(k) {
  const s = createShape({ ao: 0.18, aoHeight: 0.5 });
  if (k === 0) {
    s.box(0, 0.04, 0, 0.88, 1.64, 0.76, '#ffffff', 0.1).box(0, 0, 0, 0.8, 0.08, 0.66, C.ink, 0.02);
    s.box(0, 0.12, 0.375, 0.82, 0.92, 0.05, '#eaf7ff', 0.03).box(0, 1.08, 0.375, 0.82, 0.55, 0.05, '#eaf7ff', 0.03);
    s.box(-0.32, 0.55, 0.42, 0.05, 0.4, 0.05, C.chrome, 0.02).box(-0.32, 1.14, 0.42, 0.05, 0.28, 0.05, C.chrome, 0.02);
    s.inside(pose(0.12, 1.36, 0.402, 0, 0, 0.12), () => s.flat(circle(0.1, 5), C.berry, 0.002)), s.inside(pose(0.26, 1.28, 0.402), () => s.flat(starShape(0.08), C.sun, 0.002)), s.flat(roundRect(0.26, 0.3, 0.02, 2, 0.12, 0.72), C.sun, 0.403), s.flat(rect(0.18, 0.03, 0.12, 0.78), C.ink, 0.405), s.flat(rect(0.18, 0.03, 0.12, 0.7), C.ink, 0.405);
    for (const m of [-1, 1]) s.box(m * 0.46, 0.7, 0, 0.05, 0.1, 0.36, C.sun, 0.02);
  } else if (k === 1) { // piano
    s.box(0, 0.06, -0.14, 1.46, 1.0, 0.44, '#7b3fb0', 0.06).box(0, 1.0, -0.14, 1.52, 0.08, 0.52, '#5a2a86', 0.03);
    s.box(0, 0.5, 0.2, 1.46, 0.12, 0.34, '#7b3fb0', 0.04).box(0, 0.61, 0.21, 1.3, 0.03, 0.24, '#ffffff', 0.008);
    for (let i = 0; i < 13; i++) if (i % 7 !== 2 && i % 7 !== 6) s.box(-0.58 + i * 0.096, 0.635, 0.17, 0.05, 0.025, 0.14, C.ink, 0.006);
    for (const m of [-1, 1]) s.box(m * 0.66, 0.04, 0.24, 0.1, 0.48, 0.1, '#5a2a86', 0.03), s.box(m * 0.66, 0, 0.1, 0.14, 0.08, 0.6, '#5a2a86', 0.03), s.ball(m * 0.6, 0.04, 0.38, 0.05, C.sun, { seg: 6, rings: 4 });
    s.box(0, 0.72, 0.085, 0.6, 0.26, 0.02, '#fff4de', 0.01), s.flat(circle(0.03, 7, -0.1, 0.85), C.ink, 0.097), s.flat(circle(0.03, 7, 0.08, 0.88), C.ink, 0.097), s.flat(rect(0.012, 0.1, -0.072, 0.9), C.ink, 0.097), s.flat(rect(0.012, 0.1, 0.108, 0.93), C.ink, 0.097);
  } else if (k === 2) { // wedding cake on a trolley
    s.box(0, 0.12, 0, 0.98, 0.07, 0.98, C.chrome, 0.03);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s.inside(pose(x * 0.4, 0.06, z * 0.4, 0, 0, HALF), () => s.turn(0, -0.03, 0, [[0, 0], [0.06, 0], [0.06, 0.06], [0, 0.06]], C.ink, 8));
    for (const [y, r, h, c] of [[0.19, 0.46, 0.4, '#ffffff'], [0.59, 0.34, 0.34, '#ffe3ef'], [0.93, 0.22, 0.28, '#ffffff']]) {
      s.cyl(0, y, 0, r, r, h, c, 20, 0.04);
      const n = Math.round(r * 32);
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU; s.ball(Math.sin(a) * r, y + h - 0.05, Math.cos(a) * r, 0.052, i % 2 ? C.pink : '#ffffff', { seg: 6, rings: 4 }); if (i % 3 === 0) s.ball(Math.sin(a) * (r + 0.01), y + h * 0.42, Math.cos(a) * (r + 0.01), 0.035, C.berry, { seg: 5, rings: 3 }); }
    }
    for (const [x, c] of [[-0.06, C.ink], [0.06, '#ffffff']]) s.cyl(x, 1.21, 0, 0.05, 0.035, 0.15, c, 8, 0.01).ball(x, 1.41, 0, 0.045, '#ffcfa8', { seg: 7, rings: 5 });
    s.ball(0, 1.5, 0, 0.05, '#e8392f', { seg: 6, rings: 4 });
  } else { // bronze statue of Mr. Crumb
    const m = '#c08a3e', d = '#9c6a28';
    s.box(0, 0, 0, 0.8, 0.3, 0.8, '#d6d0c4', 0.05).box(0, 0.28, 0, 0.66, 0.1, 0.66, '#efe9dd', 0.03).box(0, 0.1, 0.402, 0.44, 0.13, 0.02, C.sun, 0.01);
    for (const k2 of [-1, 1]) s.box(k2 * 0.12, 0.38, 0, 0.16, 0.18, 0.22, d, 0.05);
    s.ball(0, 0.92, 0, 0.36, m, { sy: 1.15, seg: 14, rings: 9 }), s.ball(0, 1.45, 0.02, 0.22, m, { sy: 1.05, seg: 12, rings: 8 });
    for (const k2 of [-1, 1]) s.ball(k2 * 0.1, 1.4, 0.2, 0.1, d, { sx: 1.3, sy: 0.6, sz: 0.7, seg: 8, rings: 5 });
    s.cyl(0, 1.6, 0, 0.24, 0.24, 0.05, d, 14, 0.015).cyl(0, 1.62, 0, 0.15, 0.16, 0.2, d, 12, 0.02);
    s.bar(0.28, 1.0, 0.1, 0.42, 1.3, 0.34, 0.07, m, 7).bar(-0.3, 1.0, 0.05, -0.36, 0.72, 0.22, 0.07, m, 7), s.ball(0.43, 1.33, 0.36, 0.08, d, { seg: 7, rings: 5 });
  }
  return s.geometry({ uv: false });
}

// ------------------------------------------------------------------ outside, written into the static shape of the store
export function lampPost(s, glow, x, z, lit = false) {
  s.cyl(x, 0, z, 0.2, 0.16, 0.22, C.ink, 10, 0.03), s.bar(x, 0.2, z, x, 2.5, z, 0.05, C.ink, 8);
  s.bar(x, 2.5, z, x + 0.34, 2.72, z, 0.04, C.ink, 6), s.cyl(x + 0.44, 2.6, z, 0.24, 0.1, 0.16, C.ink, 10, 0.03);
  (lit ? glow : s).ball(x + 0.44, 2.59, z, 0.15, lit ? hot('#ffe7a8', 2.2) : '#fff3c4', { sy: 0.7, seg: 10, rings: 6 });
}
export function tree(s, x, z, k = 1, leaf = ['#4faa3f', '#8fd65a']) {
  const c = (px, py) => blend(leaf[0], leaf[1], Math.max(0, Math.min(1, (py - 1.0 * k) / (1.5 * k))));
  s.box(x, 0, z, 0.9 * k, 0.16, 0.9 * k, '#fff4de', 0.05).box(x, 0.1, z, 0.74 * k, 0.09, 0.74 * k, '#a5714a', 0.03);
  s.bar(x, 0.15, z, x, 1.3 * k, z, 0.1 * k, '#a5714a', 8);
  for (const [a, b, d, r] of [[0, 1.75, 0, 0.62], [-0.38, 1.5, 0.16, 0.42], [0.36, 1.52, 0.2, 0.44], [0.08, 1.42, -0.32, 0.42], [0.05, 2.18, 0.05, 0.42]]) s.ball(x + a * k, b * k, z + d * k, r * k, c, { seg: 10, rings: 7 });
}
export function pine(s, x, z, k = 1) {
  s.bar(x, 0, z, x, 0.5 * k, z, 0.1 * k, '#8a5a34', 7);
  for (const [y, r, h] of [[0.4, 0.72, 0.8], [0.88, 0.56, 0.72], [1.36, 0.4, 0.68]]) s.turn(x, y * k, z, [[0, 0], [r * k, 0, '#ffffff'], [r * 0.92 * k, 0.1 * k, '#3f9b6e'], [0.03, h * k, '#3f9b6e']], '#2f7d57', 10);
  s.ball(x, 2.0 * k, z, 0.12 * k, '#ffffff', { seg: 7, rings: 5 });
}
export function bench(s, x, z, yaw = 0) {
  s.inside(pose(x, 0, z, yaw), () => {
    for (let i = 0; i < 3; i++) s.box(0, 0.4, -0.14 + i * 0.14, 1.4, 0.05, 0.12, C.wood, 0.02);
    for (let i = 0; i < 2; i++) s.inside(pose(0, 0.56 + i * 0.16, -0.25, 0, -0.15), () => s.box(0, 0, 0, 1.4, 0.12, 0.05, C.wood, 0.02));
    for (const k of [-1, 1]) s.box(k * 0.56, 0, -0.02, 0.07, 0.42, 0.4, C.ink, 0.02), s.box(k * 0.56, 0.4, -0.27, 0.07, 0.42, 0.06, C.ink, 0.02);
  });
}
/** Delivery van. Its open back looks along +z */
export function van(s, glass, atlasPic, body = '#ffffff', trim = C.berry) {
  s.box(0, 0.34, 0.95, 1.66, 0.12, 2.1, C.ink, 0.04);
  s.box(-0.8, 0.42, 0.95, 0.1, 1.42, 2.1, body, 0.045).box(0.8, 0.42, 0.95, 0.1, 1.42, 2.1, body, 0.045).box(0, 1.76, 0.95, 1.7, 0.1, 2.12, body, 0.045).box(0, 0.42, -0.08, 1.66, 1.42, 0.1, '#e4dccf', 0.03);
  s.box(0, 0.44, 0.95, 1.5, 0.05, 2.0, '#d9b98f', 0.01);
  for (const k of [-1, 1]) s.box(k * 0.855, 0.62, 0.95, 0.02, 0.2, 2.06, trim, 0.008), s.inside(pose(k * 0.87, 1.24, 0.95, k * HALF), () => s.pic(atlasPic, 0, 0, 0, 1.25, 0.8));
  s.box(0, 0.34, -0.9, 1.66, 0.62, 1.55, body, 0.14).box(0, 0.86, -0.62, 1.56, 0.92, 0.98, body, 0.16).box(0, 0.34, -1.72, 1.6, 0.2, 0.12, C.ink, 0.05);
  s.box(0, 0.58, -0.9, 1.69, 0.16, 1.5, trim, 0.05);
  s.inside(pose(0, 1.06, -1.1, Math.PI, -0.3), () => s.box(0, 0, 0, 1.34, 0.56, 0.05, '#8fdcff', 0.03));
  for (const k of [-1, 1]) s.box(k * 0.785, 1.08, -0.62, 0.03, 0.5, 0.6, '#8fdcff', 0.02), s.box(k * 0.62, 0.62, -1.69, 0.24, 0.16, 0.06, '#fff3c4', 0.05), s.box(k * 0.98, 1.0, -1.05, 0.12, 0.2, 0.06, C.ink, 0.03);
  for (const k of [-1, 1]) for (const z of [-1.0, 1.35]) s.inside(pose(k * 0.72, 0.32, z, 0, 0, HALF), () => (s.cyl(0, -0.13, 0, 0.32, 0.32, 0.26, C.ink, 14, 0.05), s.cyl(0, k > 0 ? -0.15 : 0.07, 0, 0.16, 0.16, 0.08, '#e6edf2', 10, 0.02)));
  // back doors stand open
  for (const k of [-1, 1]) s.inside(pose(k * 0.86, 0.44, 2.02, k * -0.45 + (k > 0 ? 0 : 0)), () => s.box(k * 0.0, 0, 0.38, 0.06, 1.36, 0.74, body, 0.025).box(k * 0.035, 0.18, 0.38, 0.02, 0.2, 0.7, trim, 0.008));
  void glass;
}
export function pigeonGeometry() {
  const s = createShape();
  s.ball(0, 0.13, 0, 0.1, '#8c93a8', { sy: 0.85, sz: 1.35, seg: 8, rings: 5 }).ball(0, 0.24, 0.12, 0.055, '#5d6f8f', { seg: 7, rings: 5 }).ball(0, 0.18, 0.09, 0.06, '#5fa88f', { seg: 7, rings: 4 });
  s.box(0, 0.13, -0.17, 0.09, 0.03, 0.14, '#5b6178', 0.012).box(0, 0.225, 0.185, 0.025, 0.02, 0.05, '#ff9a2e', 0.008);
  for (const k of [-1, 1]) s.ball(k * 0.035, 0.255, 0.155, 0.013, C.ink, { seg: 5, rings: 3 }).bar(k * 0.035, 0, 0, k * 0.035, 0.06, 0, 0.01, '#ff7d5e', 4).ball(k * 0.075, 0.14, -0.03, 0.07, '#767d95', { sx: 0.35, sy: 0.7, sz: 1.5, seg: 6, rings: 4 });
  return s.geometry({ uv: false });
}
export function gullGeometry() {
  const s = createShape();
  s.ball(0, 0, 0, 0.13, '#ffffff', { sy: 0.8, sz: 1.7, seg: 8, rings: 5 }).ball(0, 0.06, 0.24, 0.075, '#ffffff', { seg: 7, rings: 5 }).box(0, 0.04, 0.32, 0.035, 0.03, 0.08, '#ff9a2e', 0.01);
  for (const k of [-1, 1]) s.inside(pose(k * 0.08, 0.03, 0, 0, 0, k * 0.3), () => s.slab([[0, -0.1], [k * 0.5, -0.02], [k * 0.52, 0.06], [0, 0.12]].map(([a, b]) => [a, b]), '#eef3f7', -0.01, 0.02)), s.ball(k * 0.045, 0.085, 0.29, 0.014, C.ink, { seg: 5, rings: 3 });
  return s.geometry({ uv: false });
}
/** City bus, looks along +z */
export function busGeometry() {
  const s = createShape({ ao: 0.15, aoHeight: 0.5 }), body = '#e8392f', L = 6.2;
  s.box(0, 0.3, 0, 2.1, 0.95, L, body, 0.14).box(0, 1.2, 0, 2.06, 0.82, L - 0.1, '#8fdcff', 0.1).box(0, 1.95, 0, 2.12, 0.22, L, '#ffffff', 0.1).box(0, 0.95, 0, 2.13, 0.16, L + 0.02, C.sun, 0.05);
  for (let i = 0; i < 6; i++) for (const k of [-1, 1]) s.box(k * 1.03, 1.18, -L / 2 + 0.35 + i * 1.1, 0.06, 0.82, 0.12, '#ffffff', 0.02);
  for (const k of [-1, 1]) {
    s.box(k * 0.72, 0.52, L / 2, 0.34, 0.2, 0.06, '#fff3c4', 0.05), s.box(k * 0.72, 0.52, -L / 2, 0.26, 0.16, 0.05, '#ff8a70', 0.03);
    for (const z of [-1.95, 1.95]) s.inside(pose(k * 0.92, 0.36, z, 0, 0, HALF), () => (s.cyl(0, -0.15, 0, 0.36, 0.36, 0.3, C.ink, 14, 0.05), s.cyl(0, k > 0 ? -0.17 : 0.1, 0, 0.17, 0.17, 0.07, '#e6edf2', 10, 0.02)));
  }
  s.box(0, 1.62, L / 2 + 0.02, 1.4, 0.3, 0.06, C.ink, 0.03).box(0, 0.36, L / 2 + 0.02, 1.9, 0.12, 0.1, C.ink, 0.04);
  for (let i = 0; i < 7; i++) s.box(-0.42 + i * 0.14, 1.7, L / 2 + 0.055, 0.09, 0.14, 0.02, C.sun, 0.006);
  return s.geometry({ uv: false });
}
