// Hats, the crown crab, the clown nose, the brass key and the lost boot. Every piece hangs on one bone and shares the vertex format of the body. Pure. Owner: actors.
import { createBuilder, linear, mix } from './mesh.js';
import { BONE, ZONE, PIVOT, headPoint } from './body.js';

const C = Object.fromEntries(Object.entries({
  ink: '#101b40', white: '#f7fbff', cream: '#fff1cf', orange: '#ff8a1f', yellow: '#ffd02e', red: '#ff3f45', aqua: '#4fe6e0', navy: '#22366f', gold: '#ffc531', brass: '#e9a92c', bronze: '#b87415', pink: '#ff6fae', grey: '#aab8cc', steel: '#7f90aa', glow: '#fff2ad', sky: '#aeefff', lens: '#4cc4f2', leather: '#7a4a28', crab: '#ff5a3c',
}).map(([k, v]) => [k, linear(v)]));
const HAT = [BONE.hat, 1], HEADSKIN = [BONE.head, 1], KEY = [BONE.key, 1], FREE = [BONE.free, 1];
/** Oval hats: the head is wider than deep. lean: pitch and roll of the hat around the top of the head. */
const oval = (kz = 0.84, dx = 0, dy = 0, dz = 0) => (p) => [p[0] + dx, p[1] + dy, p[2] * kz + dz];
const lean = (pitch, roll, at = PIVOT[BONE.hat], then = (p) => p) => (q) => {
  const p = then(q), x = p[0] - at[0], y = p[1] - at[1], z = p[2] - at[2], cr = Math.cos(roll), sr = Math.sin(roll), cp = Math.cos(pitch), sp = Math.sin(pitch), x1 = x * cr - y * sr, y1 = x * sr + y * cr;
  return [at[0] + x1, at[1] + y1 * cp - z * sp, at[2] + y1 * sp + z * cp];
};
/** A ring with a round section. frame moves the points of a ring lying in the x-z plane. */
function ring(b, radius, tube, around, sides, o) {
  const f = o.frame ?? ((p) => p);
  // A closed ring as an open tube whose last ring lies on the first one.
  b.tube(around + 1, sides, (v, u) => {
    const a = v * Math.PI * 2, c = u * Math.PI * 2, r = radius + Math.cos(c) * tube;
    return f([Math.sin(a) * r, Math.sin(c) * tube * (o.flat ?? 1), Math.cos(a) * r]);
  }, { ...o, open: true });
}
/** A hose along points. */
function hose(b, points, r, sides, o) {
  const n = points.length;
  b.tube(n, sides, (v, u) => {
    const i = Math.round(v * (n - 1)), p = points[i], q = points[Math.min(n - 1, i + 1)], s = points[Math.max(0, i - 1)], d = [q[0] - s[0], q[1] - s[1], q[2] - s[2]], l = Math.hypot(...d) || 1, t = d.map((x) => x / l);
    const up = Math.abs(t[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0], a = [up[1] * t[2] - up[2] * t[1], up[2] * t[0] - up[0] * t[2], up[0] * t[1] - up[1] * t[0]], al = Math.hypot(...a), e = a.map((x) => x / al), g = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], k = typeof r === 'function' ? r(v) : r, w = u * Math.PI * 2;
    return [0, 1, 2].map((j) => p[j] + (e[j] * Math.cos(w) + g[j] * Math.sin(w)) * k);
  }, o);
}

/** Pieces by name: (builder, D) where D(a, b, c) picks a number for the level of detail. */
const PIECES = {
  hard(b, D) {
    b.set({ zone: ZONE.shiny, skin: HAT, tint: C.orange });
    b.lathe([[0.5, 1.452], [0.505, 1.478], [0.425, 1.49], [0.42, 1.57], [0.36, 1.68], [0.24, 1.765], [0, 1.8]], D(9, 14, 26), { frame: oval(0.86, 0, 0, 0.0), tint: (u, y) => (y < 1.482 ? mix(C.orange, C.red, 0.25) : C.orange) });
    b.ball([0, 1.465, 0.4], [0.3, 0.02, 0.17], D(2, 3, 5), D(8, 10, 18), { tint: mix(C.orange, C.red, 0.25) });
    b.ball([0, 1.7, 0], [0.055, 0.12, 0.33], D(3, 4, 7), D(6, 8, 14));
    b.ball([0, 1.6, 0.37], [0.085, 0.085, 0.05], D(2, 4, 7), D(6, 9, 16), { zone: ZONE.light, tint: C.glow });
  },
  party(b, D) {
    const f = lean(0.05, -0.2, [0, 1.56, 0]), stripes = [C.pink, C.white, C.aqua, C.white];
    b.set({ zone: ZONE.gear, skin: HAT });
    b.lathe([[0.235, 1.53], [0.178, 1.68], [0.178, 1.68], [0.12, 1.83], [0.12, 1.83], [0.062, 1.98], [0.062, 1.98], [0, 2.13]], D(8, 12, 22), { frame: f, tint: (u, y, p) => stripes[Math.min(3, Math.max(0, Math.floor((Math.hypot(p[0], p[1] - 1.5) - 0.18) / 0.145)))] });
    b.ball(f([0, 2.13, 0]), 0.085, D(3, 5, 8), D(6, 9, 16), { tint: C.yellow, zone: ZONE.shiny });
    ring(b, 0.235, 0.028, D(8, 12, 22), D(3, 4, 7), { frame: (p) => f([p[0], p[1] + 1.54, p[2]]), tint: C.yellow });
  },
  snorkel(b, D) {
    b.set({ zone: ZONE.shiny, skin: HEADSKIN });
    // Mask pushed up on the forehead, pipe beside the head.
    b.ball([0, 1.49, 0.29], [0.33, 0.15, 0.13], D(4, 6, 10), D(8, 12, 20), { tint: C.ink, shape: (p) => lean(-0.75, 0, [0, 1.49, 0.29])(p) });
    b.ball([0, 1.52, 0.33], [0.27, 0.1, 0.13], D(3, 5, 9), D(8, 12, 20), { tint: C.lens, shape: (p) => lean(-0.75, 0, [0, 1.52, 0.33])(p) });
    hose(b, [[-0.36, 1.06, 0.45], [-0.5, 1.02, 0.36], [-0.62, 1.12, 0.2], [-0.645, 1.4, 0.1], [-0.63, 1.78, 0.06], [-0.6, 2.02, 0.05]], 0.05, D(5, 7, 12), { tint: (u, v) => (v > 0.85 ? C.red : C.yellow) });
  },
  cone(b, D) {
    const f = lean(-0.04, 0.12, [0, 1.56, 0]), bands = [C.orange, C.white, C.orange, C.white, C.orange], at = [1.6, 1.72, 1.82, 1.94, 2.04, 2.2], r = (y) => 0.235 - ((y - 1.6) / 0.6) * 0.185;
    b.set({ zone: ZONE.shiny, skin: HAT });
    b.box([0, 1.575, 0], [0.62, 0.05, 0.62], { frame: f, tint: C.orange });
    const profile = [];
    for (let i = 0; i < 5; i++) profile.push([r(at[i]), at[i]], [r(at[i + 1]), at[i + 1]]);
    b.lathe([...profile, [0, 2.215]], D(8, 12, 22), { frame: f, tint: (u, y, p) => { const h = p[1]; let k = 0; while (k < 4 && h > at[k + 1] - 0.004) k++; return bands[k]; } });
  },
  bowl(b, D) {
    b.set({ skin: HEADSKIN });
    b.ball([0, 1.27, 0.02], [0.8, 0.74, 0.74], D(7, 11, 20), D(12, 20, 34), { zone: ZONE.glass, tint: C.sky });
    ring(b, 0.45, 0.05, D(10, 16, 28), D(4, 6, 10), { frame: (p) => [p[0], p[1] + 0.79, p[2] * 0.95], tint: C.brass, zone: ZONE.shiny });
  },
  duck(b, D) {
    const f = lean(-0.1, 0.14, [0, 1.58, 0]), y = 1.7;
    b.set({ zone: ZONE.shiny, skin: HAT, tint: C.yellow });
    b.ball([0, y, -0.02], [0.215, 0.15, 0.28], D(4, 7, 12), D(7, 11, 20), { shape: (p) => f([p[0], p[1] + (p[2] < -0.12 ? (-0.12 - p[2]) * 0.75 : 0), p[2]]) });
    b.ball([0, y + 0.23, 0.15], 0.145, D(4, 6, 10), D(7, 10, 18), { shape: f });
    b.ball([0, y + 0.205, 0.3], [0.085, 0.032, 0.085], D(2, 3, 6), D(6, 8, 12), { shape: f, tint: C.orange });
    for (const m of [-1, 1]) b.ball([m * 0.075, y + 0.27, 0.262], [0.026, 0.034, 0.02], D(1, 2, 5), D(5, 6, 10), { shape: f, tint: C.ink });
  },
  captain(b, D) {
    const f = lean(-0.1, -0.06, [0, 1.52, 0], oval(0.88));
    b.set({ zone: ZONE.gear, skin: HAT });
    b.lathe([[0.41, 1.47], [0.415, 1.585], [0.415, 1.585], [0.55, 1.71], [0.53, 1.765], [0.33, 1.795], [0, 1.79]], D(9, 14, 26), { frame: f, tint: (u, y, p) => (p[1] < 1.6 && Math.hypot(p[0], p[2]) < 0.44 ? C.navy : C.white) });
    b.ball([0, 1.475, 0.36], [0.31, 0.024, 0.2], D(2, 3, 5), D(8, 10, 18), { tint: C.ink, zone: ZONE.shiny, shape: (p) => [p[0], p[1] - Math.max(0, p[2] - 0.32) * 0.3, p[2]] });
    b.ball(f([0, 1.61, 0.475]), [0.075, 0.085, 0.045], D(2, 4, 7), D(6, 9, 14), { tint: C.gold, zone: ZONE.shiny });
    ring(b, 0.415, 0.018, D(9, 14, 26), 3, { frame: (p) => f([p[0], p[1] + 1.49, p[2]]), tint: C.gold });
  },
  nose(b, D) {
    const p = headPoint(-0.16, 0, 0.045);
    b.set({ zone: ZONE.shiny, skin: HEADSKIN }).ball(p, 0.115, D(4, 7, 12), D(8, 12, 22), { tint: C.red });
  },
  halo(b, D) {
    b.set({ zone: ZONE.light, skin: HAT });
    ring(b, 0.3, 0.042, D(12, 20, 34), D(4, 5, 9), { frame: (p) => lean(-0.12, 0.08, [0, 1.9, 0])([p[0], p[1] + 1.9, p[2] * 0.9]), tint: C.gold });
  },
  monocle(b, D) {
    const p = headPoint(0.09, 0.5, 0.03), n = [0.45, 0.08, 0.89], a = [0.89, 0, -0.45], e = [-0.04, 0.997, -0.07];
    b.set({ zone: ZONE.shiny, skin: HEADSKIN });
    ring(b, 0.17, 0.026, D(10, 16, 28), D(4, 5, 8), { frame: (q) => [0, 1, 2].map((i) => p[i] + a[i] * q[0] + e[i] * q[2] + n[i] * q[1]), tint: C.gold });
    hose(b, [[p[0] + 0.13, p[1] - 0.1, p[2] - 0.05], [p[0] + 0.17, p[1] - 0.24, p[2] - 0.1], [p[0] + 0.1, p[1] - 0.37, p[2] - 0.12], [p[0] - 0.02, p[1] - 0.42, p[2] - 0.12]], 0.014, 4, { tint: C.gold });
  },
  sock(b, D) {
    const pts = [[-0.12, 1.56, 0.22], [-0.05, 1.66, 0.1], [0.05, 1.68, -0.04], [0.24, 1.63, -0.1], [0.44, 1.48, -0.1], [0.56, 1.28, -0.06], [0.6, 1.08, -0.02], [0.61, 0.95, 0.06], [0.6, 0.9, 0.17]];
    b.set({ zone: ZONE.gear, skin: HAT });
    hose(b, pts, (v) => 0.12 + 0.03 * Math.sin(v * 9) - (v > 0.95 ? 0.03 : 0), D(5, 8, 14), { tint: (u, v) => (v < 0.2 || (v > 0.42 && v < 0.6) || v > 0.92 ? C.red : C.cream), skin: (u, v) => (v < 0.45 ? HEADSKIN : HAT) });
  },
  goggles(b, D) {
    b.set({ skin: HEADSKIN, zone: ZONE.gear });
    b.tube(3, D(12, 18, 32), (v, u) => headPoint(0.52 + (v - 0.5) * 0.16, u * Math.PI * 2, 0.022 + 0.02 * Math.sin(v * Math.PI)), { open: true, tint: C.leather });
    for (const m of [-1, 1]) {
      const p = headPoint(0.62, m * 0.38, 0.03), n = [m * 0.34, 0.62, 0.7], a = [0.9, m * -0.1, m * -0.4], e = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
      const to = (q) => [0, 1, 2].map((i) => p[i] + a[i] * q[0] + n[i] * q[1] + e[i] * q[2]);
      b.lathe([[0.15, -0.03], [0.165, 0.07], [0.125, 0.08], [0.115, 0.05]], D(8, 12, 22), { frame: to, tint: C.brass, zone: ZONE.shiny });
      b.lathe([[0.125, 0.045], [0.07, 0.075], [0, 0.085]], D(8, 12, 22), { frame: to, tint: C.lens, zone: ZONE.shiny });
    }
  },
  crown(b, D) {
    // A small proud crab that wears the crown of the night.
    const y = 1.68;
    b.set({ zone: ZONE.shiny, skin: HAT, tint: C.crab });
    b.ball([0, y, 0], [0.24, 0.12, 0.18], D(4, 6, 11), D(8, 12, 22));
    for (const m of [-1, 1]) {
      b.ball([m * 0.32, y + 0.17, 0.1], [0.085, 0.11, 0.065], D(3, 5, 9), D(6, 8, 14));
      b.ball([m * 0.27, y + 0.03, 0.08], [0.06, 0.075, 0.045], D(2, 3, 6), D(5, 6, 10));
      b.ball([m * 0.085, y + 0.115, 0.15], 0.05, D(2, 4, 7), D(5, 7, 12), { tint: C.white });
      b.ball([m * 0.085, y + 0.115, 0.192], [0.022, 0.028, 0.016], D(1, 2, 5), D(5, 6, 9), { tint: C.ink });
    }
    const n = 10, r = 0.165, rim = (k) => (k % 2 ? 0.1 : 0.245);
    b.tube(2, n, (v, u) => { const a = u * Math.PI * 2, k = Math.round(u * n); return [Math.sin(a) * (r + v * 0.045), y + 0.1 + v * rim(k), Math.cos(a) * (r + v * 0.045) - 0.03]; }, { tint: C.gold, to: [0, y + 0.13, -0.03] });
    for (let k = 0; k < 5; k++) { const a = ((k * 2) / n) * Math.PI * 2; b.ball([Math.sin(a) * 0.212, y + 0.36, Math.cos(a) * 0.212 - 0.03], 0.034, D(1, 2, 5), D(4, 6, 9), { tint: k % 2 ? C.aqua : C.red }); }
  },
  key(b, D) {
    // Sticks out of the back of the head, so it is seen from above.
    const [x, y, z] = PIVOT[BONE.key];
    b.set({ zone: ZONE.shiny, skin: KEY, tint: C.brass });
    b.tube(2, D(5, 7, 12), (v, u) => { const a = u * Math.PI * 2; return [x + Math.sin(a) * 0.042, y + Math.cos(a) * 0.042, z + 0.04 - v * 0.24]; }, { tint: C.bronze });
    b.ball([x, y, z - 0.035], [0.085, 0.085, 0.035], D(1, 3, 6), D(6, 8, 14), { tint: C.bronze });
    for (const m of [-1, 1]) ring(b, 0.115, 0.04, D(7, 11, 20), D(4, 5, 8), { frame: (p) => [x + m * 0.15 + p[0], y + p[1], z - 0.27 + p[2] * 0.92] });
  },
  boot(b, D) {
    // One lost boot, lies where the free bone puts it.
    b.set({ zone: ZONE.boot, skin: FREE });
    b.ball([0.16, 0.09, 0.075], [0.142, 0.125, 0.225], D(5, 7, 12), D(8, 10, 18), { shape: (p) => [p[0], Math.max(0.004, p[1]), p[2]] });
    b.lathe([[0.118, 0.05], [0.12, 0.13], [0.138, 0.3], [0.118, 0.305], [0.105, 0.2], [0, 0.19]], D(8, 10, 18), { frame: (p) => [p[0] + 0.155, p[1], p[2] - 0.02] });
  },
};
/** Gear in the order of HATS, then the extras. */
export const GEAR = ['', 'hard', 'party', 'snorkel', 'cone', 'bowl', 'duck', 'captain', 'nose', 'halo', 'monocle', 'sock', 'goggles', 'crown', 'key', 'boot'];
/** These sit on top of the head: the crown takes their place. */
const TOP = new Set(['hard', 'party', 'cone', 'duck', 'captain', 'halo']);

const built = new Map();
/** @param {string} name @param {0|1|2} detail @returns {import('./mesh.js').Geometry} */
export function gear(name, detail) {
  const id = name + detail;
  if (!built.has(id)) {
    const b = createBuilder();
    PIECES[name](b, (...v) => v[detail]);
    built.set(id, b.done());
  }
  return built.get(id);
}
/** What this look wears. @param {{hat:number, nose:boolean, crown:boolean, bot:string|null}} look @param {boolean} down out of the game: the key is gone, one boot lies beside it @returns {string[]} */
export function wears(look, down = false) {
  const list = [], hat = GEAR[look.hat] ?? '';
  if (hat && !(look.crown && TOP.has(hat))) list.push(hat);
  if (look.crown) list.push('crown');
  if (look.nose && hat !== 'nose') list.push('nose');
  if (down) list.push('boot');
  else if (look.bot) list.push('key');
  return list;
}
