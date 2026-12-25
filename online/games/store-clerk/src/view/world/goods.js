// What a thing looks like. Shared by shelves, floor, belts, hands, bubbles and buttons.
// Every type is one merged geometry with vertex colours, feet at y 0, middle at x 0 z 0, front towards +z, in real size.
import * as THREE from 'three';
import { GOODS, THING } from '../../data/goods.js';
import { C, blend, circle, createShape, pose, rect, roundRect, shade, starShape } from './kit.js';
import { drawIcon } from './raster.js';

/** Look colours: strong enough to tell eleven products apart from 13 m above. Used for tape, sign frames and sparks */
export const LOOK = ['#4fc3ff', '#ff6f5e', '#5fd3a8', '#e02c78', '#2f6fe8', '#ffffff', '#ffbe2e', '#8f63f4', '#3f9b46', '#4f9fd6', '#e8392f'];
export const lookOf = (t) => LOOK[t] ?? { 11: C.card, 12: C.sky, 13: C.berry, 14: C.sun, 15: '#a5794c', 16: C.lime, 17: '#ff8a3d' }[t] ?? C.sun;

// ------------------------------------------------------------------ flat pictures, about 1 x 1, for box labels, tags and mats
const PICTURE = [
  (s) => { // milk
    s.flat([[-0.3, -0.46], [0.3, -0.46], [0.3, 0.12], [-0.3, 0.12]], '#ffffff', 0.002), s.flat([[-0.3, 0.12], [0.3, 0.12], [0.17, 0.36], [-0.17, 0.36]], C.sky, 0.002), s.flat(rect(0.38, 0.1, 0, 0.41), '#2b9ad8', 0.002);
    s.flat(rect(0.6, 0.2, 0, -0.18), C.sky, 0.004);
  },
  (s) => { s.flat(rect(0.68, 0.92), C.coral, 0.002), s.flat(circle(0.26, 14, 0, -0.08), C.sun, 0.004), s.flat(circle(0.13, 12, 0, -0.08), '#ffffff', 0.006), s.flat(rect(0.5, 0.1, 0, 0.32), '#ffffff', 0.004); },
  (s) => { for (const x of [-0.27, 0, 0.27]) s.flat(circle(0.17, 12, x, 0.02).map(([a, b]) => [a, b * 1.25]), '#fffaf0', 0.002); s.flat([[-0.48, -0.02], [0.48, -0.02], [0.38, -0.36], [-0.38, -0.36]], '#5fd3a8', 0.004); },
  (s) => { s.flat(roundRect(0.7, 0.66, 0.14, 3, 0, -0.12), '#e02c78', 0.002), s.flat(rect(0.6, 0.18, 0, 0.32), C.sun, 0.004), s.flat(rect(0.7, 0.24, 0, -0.14), '#ffffff', 0.004), s.flat(circle(0.08, 10, 0, -0.14), '#e02c78', 0.006); },
  (s) => { s.flat(roundRect(0.52, 0.92, 0.1, 3), '#2f6fe8', 0.002), s.flat(rect(0.52, 0.22, 0, 0), '#ffffff', 0.004), s.flat(rect(0.4, 0.07, 0, 0.43), C.steel, 0.004), s.flat(starShape(0.12, 0.5), C.sun, 0.006); },
  (s) => { s.flat(rect(0.72, 0.52, 0, -0.14), '#ffffff', 0.002), s.flat(circle(0.36, 16, 0, 0.12).map(([a, b]) => [a, 0.12 + (b - 0.12) * 0.55]), '#f3ecdd', 0.004), s.flat(circle(0.13, 12, 0, 0.12).map(([a, b]) => [a, 0.12 + (b - 0.12) * 0.55]), '#b99e77', 0.006); },
  (s) => { s.flat([[-0.46, -0.3], [0.46, -0.3], [0.46, 0.0], [-0.3, 0.34], [-0.46, 0.0]], '#ffbe2e', 0.002), s.flat(circle(0.08, 10, -0.18, -0.12), '#d98e12', 0.004), s.flat(circle(0.06, 10, 0.2, -0.17), '#d98e12', 0.004), s.flat(circle(0.05, 8, 0.02, 0.04), '#d98e12', 0.004); },
  (s) => { s.flat([[-0.34, -0.42], [0.34, -0.42], [0.4, 0], [0.34, 0.42], [-0.34, 0.42], [-0.4, 0]], '#8f63f4', 0.002), s.flat(circle(0.2, 14), C.sun, 0.004), s.flat(rect(0.68, 0.07, 0, 0.4), '#d9ccff', 0.004), s.flat(rect(0.68, 0.07, 0, -0.4), '#d9ccff', 0.004); },
  (s) => { s.flat(circle(0.44, 18), '#3f9b46', 0.002); for (const x of [-0.24, 0, 0.24]) s.flat([[x - 0.05, -0.34 + Math.abs(x) * 0.4], [x + 0.05, -0.34 + Math.abs(x) * 0.4], [x + 0.05, 0.34 - Math.abs(x) * 0.4], [x - 0.05, 0.34 - Math.abs(x) * 0.4]], '#a8e06a', 0.004); },
  (s) => { s.flat(circle(0.3, 16, -0.08, 0).map(([a, b]) => [a * 1.15, b * 0.8]), '#4f9fd6', 0.002), s.flat([[0.18, 0], [0.48, 0.26], [0.42, 0], [0.48, -0.26]], C.coral, 0.003), s.flat(circle(0.06, 10, -0.24, 0.06), '#ffffff', 0.005), s.flat(circle(0.03, 8, -0.25, 0.06), C.ink, 0.007); },
  (s) => { s.flat([[-0.26, -0.46], [0.26, -0.46], [0.24, 0.12], [0.1, 0.26], [-0.1, 0.26], [-0.24, 0.12]], '#e8392f', 0.002), s.flat([[-0.1, 0.26], [0.1, 0.26], [0.05, 0.47], [-0.05, 0.47]], '#ffffff', 0.004), s.flat(rect(0.5, 0.26, 0, -0.16), '#ffffff', 0.004), s.flat(circle(0.09, 10, 0, -0.16), '#e8392f', 0.006); },
];
/** Write the flat picture of a product into a shape, middle at 0, about 1 x 1, facing +z */
export const drawPicture = (s, t) => PICTURE[t]?.(s);

// ------------------------------------------------------------------ the models
/** Ground of the box label: pale products need a coloured one */
const LABEL = { 0: '#2b9ad8', 2: '#ffc83d', 5: '#ff9cc6' };
const label = (s, w, h, z, t, k) => (s.flat(roundRect(w, h, 0.05, 2), LABEL[t] ?? '#ffffff', z), s.inside(pose(0, 0, z, 0, 0, 0, k, k, 1), () => drawPicture(s, t)));

const MODEL = {
  0(s) { // milk: gable carton
    s.box(0, 0, 0, 0.33, 0.25, 0.33, '#ffffff', 0.03).box(0, 0.075, 0, 0.342, 0.085, 0.342, C.sky, 0.02);
    const a = 0.16, y = 0.245, top = 0.335, k = '#4fc3ff';
    for (const side of [0, Math.PI]) s.inside(pose(0, 0, 0, side), () => {
      const n = [0, 0.87, 0.5], v = [s.vertex(-a, y, a, 0, n[1], n[2], k), s.vertex(a, y, a, 0, n[1], n[2], k), s.vertex(a, top, 0.02, 0, n[1], n[2], k), s.vertex(-a, top, 0.02, 0, n[1], n[2], k)];
      s.I.push(v[0], v[1], v[2], v[0], v[2], v[3]);
      const w = [s.vertex(a, y, a, 1, 0.2, 0, '#e6f6ff'), s.vertex(a, y, -a, 1, 0.2, 0, '#e6f6ff'), s.vertex(a - 0.05, top, 0, 1, 0.2, 0, '#cdeeff')];
      s.I.push(w[0], w[1], w[2]);
    });
    s.box(0, 0.325, 0, 0.32, 0.05, 0.035, '#2b9ad8', 0.012);
  },
  1(s) { // cereal: tall box with a bowl on it
    s.box(0, 0, 0, 0.42, 0.43, 0.18, C.coral, 0.025);
    for (const side of [0, Math.PI]) s.inside(pose(0, 0.19, 0, side), () => {
      s.flat(circle(0.125, 16), C.sun, 0.0925), s.flat(circle(0.07, 12), '#ffffff', 0.094), s.flat(roundRect(0.3, 0.06, 0.028, 2, 0, 0.175), '#ffffff', 0.0925);
    });
    s.box(0, 0.425, 0, 0.3, 0.008, 0.1, '#ff9d90', 0.004);
  },
  2(s) { // eggs: open tray, six eggs
    s.box(0, 0, 0, 0.5, 0.085, 0.32, '#5fd3a8', 0.03).box(0, 0.03, 0, 0.51, 0.022, 0.33, '#3fae86', 0.01);
    for (const x of [-0.16, 0, 0.16]) for (const z of [-0.076, 0.076]) s.ball(x, 0.083, z, 0.068, (px, py) => (py > 0.12 ? '#ffffff' : '#fff0d8'), { sy: 1.05, seg: 8, rings: 3, to: Math.PI * 0.56 });
  },
  3(s) { // jam
    s.turn(0, 0, 0, [[0, 0], [0.11, 0], [0.142, 0.03], [0.148, 0.045, '#ffffff'], [0.148, 0.095, '#e02c78'], [0.142, 0.115], [0.125, 0.128, C.sun], [0.15, 0.13, C.sun], [0.15, 0.168, '#ffd970'], [0.135, 0.18, '#ffd970'], [0, 0.18]], '#e02c78', 12);
  },
  4(s) { // soda can
    s.turn(0, 0, 0, [[0, 0], [0.095, 0, C.steel], [0.12, 0.024], [0.122, 0.085, '#ffffff'], [0.122, 0.15, '#2f6fe8'], [0.12, 0.212, C.chrome], [0.1, 0.235, C.chrome], [0.088, 0.235, C.steel], [0.084, 0.226, C.steel], [0, 0.226]], '#2f6fe8', 12);
    s.box(0.015, 0.226, 0, 0.055, 0.012, 0.035, C.ink, 0.005);
  },
  5(s) { // toilet paper
    s.turn(0, 0, 0, [[0.06, 0], [0.185, 0], [0.21, 0.025], [0.21, 0.275], [0.185, 0.3], [0.075, 0.3, '#c8a97a'], [0.07, 0.29, '#8a6c46'], [0, 0.24]], '#ffffff', 14);
    s.inside(pose(0.07, 0.075, 0.196, 0.34, 0), () => s.box(0, 0, 0, 0.17, 0.13, 0.02, '#ffffff', 0.008));
    s.turn(0, 0.045, 0, [[0.2115, 0], [0.2115, 0.02]], '#ff9cc6', 14);
  },
  6(s) { // cheese wheel with a missing wedge
    const from = Math.PI * 0.42, to = Math.PI * 2.08, r = 0.27, h = 0.13;
    s.turn(0, 0, 0, [[0, 0], [r - 0.03, 0], [r, 0.03], [r, h - 0.03], [r - 0.03, h, '#ffd970'], [0, h]], '#ffae1f', 15, from, to);
    for (const [a, flip] of [[from, 1], [to, -1]]) {
      const x = Math.sin(a), z = Math.cos(a), nx = flip * -z, nz = flip * x, k = [[0, 0.004], [r - 0.012, 0.012], [r - 0.012, h - 0.012], [0, h - 0.002]].map(([d, y]) => s.vertex(x * d, y, z * d, nx, 0, nz, '#ffe9a8'));
      flip > 0 ? s.I.push(k[0], k[3], k[2], k[0], k[2], k[1]) : s.I.push(k[0], k[1], k[2], k[0], k[2], k[3]);
    }
    for (const [x, z, d] of [[-0.12, 0.06, 0.036], [-0.05, -0.15, 0.03], [0.08, -0.13, 0.022], [-0.17, -0.07, 0.024]]) s.inside(pose(x, h + 0.001, z, 0, -Math.PI / 2), () => s.flat(circle(d, 9), '#e79a1c', 0));
  },
  7(s) { // bag of crisps: a pillow
    const w = 0.44, h = 0.4, n = 6, bulge = (u, v) => 0.09 * Math.pow(Math.max(0, 1 - u * u * u * u), 0.5) * Math.pow(Math.max(0, 1 - v * v * v * v), 0.6);
    for (const side of [0, Math.PI]) s.inside(pose(0, 0.205, 0, side), () => {
      const first = s.count;
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
        const u = (i / n) * 2 - 1, v = (j / n) * 2 - 1, e = 0.04, dx = (bulge(u + e, v) - bulge(u - e, v)) / (e * w), dy = (bulge(u, v + e) - bulge(u, v - e)) / (e * h), l = Math.hypot(dx, dy, 1), pinch = 1 - 0.07 * (1 - v * v);
        s.vertex((u * w * pinch) / 2, (v * h) / 2, bulge(u, v), -dx / l, -dy / l, 1 / l, Math.abs(v) > 0.9 ? '#cfc0ff' : '#8f63f4');
      }
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = first + j * (n + 1) + i; s.I.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); }
      s.flat(circle(0.105, 14, 0, -0.01), C.sun, 0.094), s.flat(circle(0.05, 10, 0.012, 0), '#f09a2a', 0.096);
    });
    s.box(0, 0.385, 0, 0.46, 0.028, 0.03, '#cfc0ff', 0.008).box(0, 0, 0, 0.46, 0.028, 0.03, '#cfc0ff', 0.008);
  },
  8(s) { // melon with stripes and a stem
    const n = 14, m = 8, r = 0.22;
    s.inside(pose(0, 0.22, 0, 0.5, 0.35), () => {
      for (let k = 0; k < n; k++) for (let j = 0; j < m; j++) {
        const id = [];
        for (const [a, b] of [[j, k], [j, k + 1], [j + 1, k], [j + 1, k + 1]]) {
          const t = (a / m) * Math.PI, p = ((b + Math.sin(a * 2.1) * 0.22) / n) * Math.PI * 2, x = Math.sin(t) * Math.sin(p), y = Math.cos(t), z = Math.sin(t) * Math.cos(p);
          id.push(s.vertex(x * r, y * r, z * r, x, y, z, k % 2 ? '#2f8a3b' : '#9bdc5d'));
        }
        if (j) s.I.push(id[0], id[2], id[1]);
        if (j < m - 1) s.I.push(id[1], id[2], id[3]);
      }
      s.bar(0, 0.2, 0, 0.03, 0.27, 0.01, 0.016, '#7a5a34', 5);
    });
  },
  9(s) { // fish, looks along -x, belly down
    const seg = 8, ring = [[-0.3, 0.012], [-0.25, 0.055], [-0.14, 0.088], [0, 0.092], [0.12, 0.06], [0.2, 0.026]], first = s.count;
    for (const [i, [x, r]] of ring.entries()) for (let k = 0; k <= seg; k++) {
      const a = (k / seg) * Math.PI * 2, y = Math.cos(a), z = Math.sin(a), slope = ((ring[Math.min(5, i + 1)][1] - ring[Math.max(0, i - 1)][1]) / (ring[Math.min(5, i + 1)][0] - ring[Math.max(0, i - 1)][0])) * -1, l = Math.hypot(1, slope);
      s.vertex(x, 0.1 + y * r * 1.05, z * r * 0.86, slope / l, y / l, z / l, y < -0.25 ? '#eaf6ff' : y > 0.6 ? '#2f7fba' : '#5fb0e6');
    }
    for (let i = 0; i < 5; i++) for (let k = 0; k < seg; k++) { const a = first + i * (seg + 1) + k, b = a + seg + 1; s.I.push(a, a + 1, b, a + 1, b + 1, b); }
    s.inside(pose(0, 0.1, 0), () => {
      s.slab([[0.17, 0.015], [0.31, 0.1], [0.275, 0], [0.31, -0.1], [0.17, -0.015]], C.coral, -0.012, 0.024);
      s.slab([[-0.08, 0.08], [0.02, 0.15], [0.09, 0.14], [0.08, 0.06]], C.coral, -0.01, 0.02);
      for (const z of [1, -1]) s.inside(pose(-0.02, -0.02, 0.07 * z, 0, z * 0.5), () => s.slab([[-0.05, 0.01], [0.03, 0.03], [0.09, -0.05], [0.01, -0.03]], '#ff9a7e', 0, 0.012));
      for (const z of [1, -1]) s.ball(-0.2, 0.028, 0.055 * z, 0.026, '#ffffff', { seg: 6, rings: 4 }).ball(-0.21, 0.03, 0.073 * z, 0.014, C.ink, { seg: 5, rings: 3 });
    });
  },
  10(s) { // ketchup
    s.turn(0, 0, 0, [[0, 0], [0.095, 0], [0.12, 0.025], [0.126, 0.08, '#ffffff'], [0.124, 0.175, '#e8392f'], [0.115, 0.215], [0.06, 0.275], [0.056, 0.285, '#ffffff'], [0.062, 0.287, '#ffffff'], [0.058, 0.315, '#ffffff'], [0.016, 0.375, '#ffe3df'], [0, 0.378]], '#e8392f', 12);
    for (const a of [0, 1.57, 3.14, 4.71]) s.inside(pose(0, 0.127, 0, a), () => s.flat(circle(0.034, 9), '#e8392f', 0.1262));
  },
  [THING.BOX](s, a) {
    const tape = lookOf(a);
    s.box(0, 0, 0, 0.55, 0.5, 0.55, (x, y) => blend('#c98d54', '#e2af74', Math.min(1, y * 2.2)), 0.03);
    s.box(0, 0.002, 0, 0.15, 0.5, 0.556, tape, 0.012);
    s.box(0, 0.36, 0, 0.556, 0.014, 0.12, shade(C.dcard, 0.9), 0.004).box(0, 0.36, 0, 0.12, 0.014, 0.558, shade(tape, 0.8), 0.004);
    if (a >= 0 && a < GOODS.length) {
      for (let k = 0; k < 4; k++) s.inside(pose(0, 0.225, 0, (k * Math.PI) / 2), () => label(s, 0.38, 0.34, 0.281, a, 0.29));
      s.inside(pose(0, 0.505, 0, Math.PI / 4, -Math.PI / 2), () => label(s, 0.36, 0.36, 0, a, 0.3));
    }
  },
  [THING.MOP](s) { // lies along z, wet head at -z, grip at +z
    s.bar(0, 0.06, -0.46, 0, 0.06, 0.6, 0.026, '#f0b96b', 7).bar(0, 0.06, 0.42, 0, 0.06, 0.61, 0.034, C.berry, 7);
    s.box(0, 0.03, -0.5, 0.32, 0.07, 0.1, C.sky, 0.025);
    for (let i = 0; i < 6; i++) s.inside(pose(-0.15 + i * 0.06, 0, -0.56, (i - 2.5) * -0.12), () => s.box(0, 0, 0, 0.066, 0.075, 0.2, i % 2 ? '#ffffff' : '#dcecf4', 0.03));
  },
  [THING.MEGAPHONE](s) {
    s.inside(pose(0, 0.2, 0, 0, Math.PI / 2), () => {
      s.turn(0, 0, 0, [[0, -0.2], [0.055, -0.2, C.ink], [0.06, -0.15], [0.065, -0.1, '#ffffff'], [0.075, -0.06], [0.17, 0.2, '#ffffff'], [0.178, 0.23, '#ffffff'], [0.165, 0.23, '#c92f73'], [0.05, -0.02]], C.berry, 14);
    });
    s.box(0, 0.02, -0.05, 0.05, 0.14, 0.07, C.ink, 0.02);
  },
  [THING.COIN](s) {
    for (const [x, y, z, t] of [[0, 0, 0, 0], [0.02, 0.045, 0.01, 0.4]]) s.inside(pose(x, y, z, t), () => {
      s.cyl(0, 0, 0, 0.12, 0.12, 0.045, '#ffb81f', 14, 0.014), s.inside(pose(0, 0.0465, 0, 0, -Math.PI / 2), () => (s.flat(circle(0.09, 14), '#ffd85e', 0), s.flat(starShape(0.065), '#f09a12', 0.002)));
    });
  },
  [THING.SACK](s) {
    const k = (x, y) => (y < 0.12 ? '#8a6038' : '#b88a58');
    s.turn(0, 0, 0, [[0, 0], [0.17, 0], [0.24, 0.06], [0.25, 0.17], [0.19, 0.3], [0.09, 0.375, '#d9b17c'], [0.075, 0.39, '#d9b17c'], [0.14, 0.48, '#c79a64'], [0.03, 0.44]], k, 12);
    s.turn(0, 0.365, 0, [[0.09, 0], [0.105, 0.012], [0.09, 0.03]], C.ink, 10);
    s.inside(pose(0.17, 0.17, 0.17, Math.PI / 4), () => (s.flat(circle(0.1, 14), '#f7e6c4', 0.012), s.flat(starShape(0.07), C.ink, 0.014)));
  },
  [THING.SAMPLE](s) {
    s.box(0, 0, 0, 0.42, 0.03, 0.3, C.steel, 0.014).box(0, 0.024, 0, 0.36, 0.01, 0.24, '#ffffff', 0.004);
    for (let i = 0; i < 6; i++) { const x = -0.12 + (i % 3) * 0.12, z = i < 3 ? -0.055 : 0.055; s.cyl(x, 0.034, z, 0.03, 0.044, 0.055, '#ffffff', 9, 0.006, [C.lime, C.sun, C.berry][i % 3]); }
  },
  [THING.MUG](s) {
    s.turn(0, 0, 0, [[0, 0], [0.06, 0], [0.075, 0.015], [0.08, 0.17, '#ffffff'], [0.074, 0.18, '#ffffff'], [0.068, 0.17, '#5b321a'], [0, 0.155]], '#ff8a3d', 13);
    for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.6, b = a + 0.6; s.bar(0.075 + Math.cos(a) * 0.05, 0.09 + Math.sin(a) * 0.05, 0, 0.075 + Math.cos(b) * 0.05, 0.09 + Math.sin(b) * 0.05, 0, 0.013, '#ff8a3d', 5); }
  },
};

const made = new Map();
/**
 * One merged geometry with vertex colours per item type, feet at y 0, in real size. Use goodsMaterial() for it.
 * The mop lies along z with its head at -z. The fish lies along x.
 * @param {number} t type from data/goods.js @param {number} [a] product of a box: shows the picture of the product
 * @returns {THREE.BufferGeometry} shared, never dispose or change it
 */
export function goodsGeometry(t, a = 0) {
  const key = t === THING.BOX ? t + ':' + a : t;
  if (!made.has(key)) {
    const s = createShape();
    (MODEL[t] ?? MODEL[THING.SACK])(s, a);
    const g = s.geometry({ uv: false });
    g.userData.shared = true;
    made.set(key, g);
  }
  return made.get(key);
}

// ------------------------------------------------------------------ boxes as one picture sheet
/** Canvas pixels per face, and a sheet with one column per product plus plain cardboard: upper half the lid, lower half a side */
const FACE = 128, COLUMNS = GOODS.length + 1;
let sheet = null;
function paintBoxes() {
  const canvas = Object.assign(document.createElement('canvas'), { width: FACE * COLUMNS, height: FACE * 2 }), g = canvas.getContext('2d');
  /** Draws the flat pictures of PICTURE with canvas 2D. k: pixels per metre of the picture */
  const pen = (k) => ({ flat(points, color) { (g.fillStyle = color), g.beginPath(), points.forEach(([x, y], i) => (i ? g.lineTo(x * k, -y * k) : g.moveTo(x * k, -y * k))), g.closePath(), g.fill(); } });
  for (let a = 0; a < COLUMNS; a++) {
    const good = a < GOODS.length, tape = good ? lookOf(a) : '#e8cfa6';
    for (const side of [0, 1]) {
      g.save(), g.translate(a * FACE, side * FACE), g.beginPath(), g.rect(0, 0, FACE, FACE), g.clip();
      const shadeOf = g.createLinearGradient(0, 0, 0, FACE);
      side ? (shadeOf.addColorStop(0, '#e2af74'), shadeOf.addColorStop(1, '#c98d54')) : (shadeOf.addColorStop(0, '#e9bb83'), shadeOf.addColorStop(1, '#e2af74'));
      (g.fillStyle = shadeOf), g.fillRect(0, 0, FACE, FACE);
      (g.fillStyle = 'rgba(120,70,30,.16)'), g.fillRect(0, side ? FACE - 7 : FACE / 2 - 2, FACE, side ? 7 : 3);
      (g.fillStyle = tape), g.fillRect(FACE / 2 - 17, 0, 34, FACE);
      (g.fillStyle = 'rgba(255,255,255,.22)'), g.fillRect(FACE / 2 - 17, 0, 5, FACE);
      if (good) {
        g.translate(FACE / 2, FACE / 2 + (side ? 2 : 0));
        if (!side) g.rotate(-Math.PI / 4);
        (g.fillStyle = 'rgba(90,50,20,.28)'), g.beginPath(), g.roundRect(-45, -41, 92, 88, 13), g.fill();
        (g.fillStyle = LABEL[a] ?? '#ffffff'), g.beginPath(), g.roundRect(-46, -44, 92, 88, 13), g.fill();
        drawPicture(pen(70), a);
      }
      g.restore();
    }
  }
  return canvas;
}
/** Every box of a store in one draw call. cell(product) is where its pictures are, for the attribute aCell. Shared, never dispose it */
export function boxSheet() {
  if (sheet) return sheet;
  const canvas = typeof document === 'undefined' ? null : paintBoxes(), texture = canvas ? new THREE.CanvasTexture(canvas) : new THREE.Texture();
  Object.assign(texture, { colorSpace: THREE.SRGBColorSpace, anisotropy: 4, name: 'boxes' });
  texture.userData.shared = true;
  const s = createShape(), e = 0.004, w = 0.55, h = 0.5, part = (side) => ({ u0: e / 2, u1: 1 / COLUMNS - e / 2, v0: side ? e : 0.5 + e, v1: side ? 0.5 - e : 1 - e });
  s.box(0, 0, 0, w, h, w, '#ffffff', 0.03);
  for (let i = 0; i < s.count; i++) (s.U[i * 2] = 0.08 / COLUMNS), (s.U[i * 2 + 1] = 0.3); // the soft edges are plain cardboard
  const inner = 0.94;
  for (let k = 0; k < 4; k++) s.inside(pose(0, h / 2, 0, (k * Math.PI) / 2), () => s.pic(part(1), 0, 0, w / 2 + 0.0015, w * inner, h * inner));
  s.inside(pose(0, h + 0.0015, 0, 0, -Math.PI / 2), () => s.pic(part(0), 0, 0, 0, w * inner, w * inner));
  const geometry = s.geometry({ uv: true });
  geometry.deleteAttribute('color');
  geometry.userData.shared = true;
  return (sheet = { texture, geometry, cell: (a) => (a >= 0 && a < GOODS.length ? a : GOODS.length) / COLUMNS });
}

let material = null;
/** Satin toy plastic for every thing. Shared, never dispose it */
export const goodsMaterial = () => {
  if (!material) (material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0 })), (material.userData.shared = true), (material.name = 'goods');
  return material;
};

const canvases = new Map(), urls = new Map();
/** The picture as a canvas, for signs and labels painted with canvas 2D. Cached, never change it @returns {HTMLCanvasElement} */
export function goodsCanvas(t, a = 0, size = 96) {
  const key = t + ':' + a + ':' + size;
  if (!canvases.has(key)) canvases.set(key, drawIcon(goodsGeometry(t, a), size, t));
  return canvases.get(key);
}
/** Picture of a thing for the HTML interface and canvas labels. @returns {string} data URL, 96 x 96, transparent, cached */
export function goodsIcon(t, a = 0) {
  const key = t + ':' + a;
  if (!urls.has(key)) urls.set(key, goodsCanvas(t, a).toDataURL());
  return urls.get(key);
}
