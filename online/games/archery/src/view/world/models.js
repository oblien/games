// Shapes of everything that stands, runs or flies in the places: hat stand, drum, pie, crate, padlock, targets and birds. Made in code, +z is the front.
// A shape is a list of parts. limb: [pivot x, y, z, kind], the critter material moves the kinds (see critter.js).
import { FX, Kit } from '../actors/hats/kit.js';
import { buildHat } from '../actors/hats/models.js';
import { PEGS, peg } from '../../data/stand.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
/** How a part moves: wings beat, legs step, the head nods, `lid` opens with the pose, `extra` shows only while the pose says so. */
export const LIMB = { BODY: 0, WING_L: 1, WING_R: 2, LEG_L: 3, LEG_R: 4, HEAD: 5, LID: 6, EXTRA: 7 };
const OAK = '#9a5f30', DARKOAK = '#6b4226', PALE = '#e9c993', STONE = '#d9cdb4', BRASS = '#c98f3d', GOLD = '#ffc53a', PINK = '#e35bb0';

const part = (make, limb = [0, 0, 0, 0], crease) => { const m = new Kit(1); make(m); return { ...m.finish({ crease }), limb }; };

/** The Hat Stand: a crooked old tree, one branch for every peg. Hats hang on the ends (src/data/stand.js). */
export function standShape() {
  const lean = (y) => [0.05 * sin(y * 1.7), 0, 0.045 * cos(y * 2.1)];
  return [part((m) => {
    m.lathe([[1.0, 0, STONE, 0.7], [1.02, 0.09, STONE, 0.95], [0.96, 0.14, STONE, 1.12], [0.72, 0.15, STONE, 0.86], [0.7, 0.27, STONE, 1], [0.64, 0.32, STONE, 1.14], [0.2, 0.33, STONE, 0.8]], { segs: 18 });
    m.lathe([[0.985, 0.05], [1.035, 0.075], [0.985, 0.1]], { segs: 18, color: '#ffffff', fx: FX.OWNER });
    // trunk with roots
    const line = Array.from({ length: 9 }, (_, i) => { const y = 0.28 + (i / 8) * 3.3, l = lean(y); return [l[0], y, l[2]]; });
    m.tube(line, { r: (t) => 0.2 - 0.12 * t + 0.09 * (1 - Math.min(1, t * 6)), sides: 9, color: DARKOAK, tip: OAK, shade: (t) => 0.85 + 0.25 * t });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; m.tube([[sin(a) * 0.12, 0.52, cos(a) * 0.12], [sin(a) * 0.3, 0.38, cos(a) * 0.3], [sin(a + 0.2) * 0.52, 0.32, cos(a + 0.2) * 0.52]], { r: (t) => 0.075 - 0.05 * t, sides: 5, color: DARKOAK }); }
    // branches end in a pale knob right under the hat
    for (let i = 0; i < PEGS; i++) {
      const p = peg(i), l = lean(p.y), up = 0.16 + 0.05 * sin(i * 3.1), mid = [(p.x + l[0]) * 0.52, p.y - up * 0.55, (p.z + l[2]) * 0.52];
      m.tube([[l[0], p.y - up - 0.1, l[2]], mid, [p.x, p.y - 0.02, p.z]], { r: (t) => 0.052 - 0.022 * t, sides: 5, color: OAK, tip: PALE });
      m.gem(0.052, 0.05, 0.052, { color: '#ffe9c0', at: [p.x, p.y, p.z] });
    }
    // two bands, a ball on top, a banner in the colour of the side
    for (const [y, r] of [[0.62, 0.18], [1.9, 0.145], [3.2, 0.11]]) { const l = lean(y); m.lathe([[r, y - 0.05], [r + 0.03, y], [r, y + 0.05]], { segs: 10, color: BRASS, fx: FX.METAL, at: [l[0], 0, l[2]] }); }
    const top = lean(3.58);
    m.ball(0.13, 0.13, 0.13, { segs: 10, rows: 6, color: BRASS, fx: FX.METAL, at: [top[0], 3.66, top[2]] });
    m.tube([[top[0], 3.75, top[2]], [top[0], 5.05, top[2]]], { r: 0.028, sides: 5, color: DARKOAK });
    m.gem(0.07, 0.11, 0.07, { color: BRASS, fx: FX.METAL, at: [top[0], 5.12, top[2]] });
    const flag = (s) => { const pts = []; for (let i = 0; i <= 6; i++) pts.push([top[0] + 0.03 + i * 0.17, 4.98 - 0.035 * i + 0.05 * sin(i * 1.1), top[2] + 0.07 * sin(i * 1.25) + s * 0.006]); return pts; };
    for (const s of [1, -1]) { const a = flag(s); for (let i = 0; i < 6; i++) { const h = (k) => 0.62 - 0.075 * k, q = [[...a[i]], [...a[i + 1]], [a[i + 1][0], a[i + 1][1] - h(i + 1), a[i + 1][2]], [a[i][0], a[i][1] - h(i), a[i][2]]], k = 0.86 + 0.24 * (0.5 + 0.5 * cos(i * 1.25)), c = [k, k, k]; if (s > 0) m.quad(q[3], q[2], q[1], q[0], [c, c, c, c], FX.OWNER); else m.quad(q[0], q[1], q[2], q[3], [c, c, c, c], FX.OWNER); } }
  })];
}
/** Padlock above a closed stand. The shackle opens with the pose. */
export function lockShape() {
  const body = part((m) => {
    m.box(0.62, 0.5, 0.26, { color: '#ffffff', fx: FX.OWNER, taper: 0.94, at: [0, -0.25, 0] });
    m.box(0.66, 0.07, 0.3, { color: '#dfe6f2', fx: FX.METAL, at: [0, 0.2, 0] });
    m.box(0.66, 0.07, 0.3, { color: '#aab4c8', fx: FX.METAL, at: [0, -0.29, 0] });
    for (const s of [0, Math.PI]) { m.dot(0.085, { segs: 10, color: '#23283a', puff: 0, at: [sin(s) * 0.14, 0.03, cos(s) * 0.137], rot: [0, s, 0] }); m.plate([[-0.035, -0.17], [0.035, -0.17], [0.02, 0], [-0.02, 0]], 0.004, { color: '#23283a', at: [0, 0.02, cos(s) * 0.139], rot: [0, s, 0] }); }
  });
  const ring = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (i / 10); return [-cos(a) * 0.19, 0.3 + sin(a) * 0.24, 0]; });
  return [body, part((m) => m.tube([[-0.19, 0.08, 0], ...ring, [0.19, 0.08, 0]], { r: 0.052, sides: 7, color: '#cfd8e8', fx: FX.METAL }), [-0.19, 0.24, 0, LIMB.LID])];
}
/** Flat drum in the ground. Its skin is painted by marks.js. */
export function drumShape() {
  return [part((m) => {
    m.lathe([[1.16, 0, '#7a3d63', 0.8], [1.18, 0.05, '#fff0dc', 0.9], [1.1, 0.14, '#fff0dc', 1.05], [1.04, 0.165, BRASS, 1.1], [0.97, 0.165, BRASS, 1], [0.95, 0.13, '#8a3f6c', 0.8]], { segs: 28 });
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, b = ((i + 0.5) / 14) * TAU, c = ((i + 1) / 14) * TAU, at = (t, r, y) => [sin(t) * r, y, cos(t) * r]; m.tri(at(a, 1.175, 0.055), at(c, 1.175, 0.055), at(b, 1.115, 0.132), [0.75, 0.1, 0.42], 0); m.gem(0.042, 0.05, 0.042, { color: '#ffffff', at: at(b, 1.075, 0.17) }); }
  })];
}
/** A royal pie as big as a cartwheel. */
export function pieShape() {
  const crust = '#d98f3c', light = '#f6c774';
  return [part((m) => {
    m.lathe([[0.3, -0.03, '#c9d4ea', 0.8], [0.6, 0.02, '#eef3ff', 0.95], [0.66, 0.06, '#ffffff', 1.05], [0.58, 0.07, '#dfe8fa', 0.95]], { segs: 20 });
    m.lathe([[0.4, 0.05, crust, 0.72], [0.53, 0.25, crust, 0.95], [0.6, 0.3, light, 1], [0.57, 0.37, light, 1.12], [0.47, 0.355, crust, 0.9]], { segs: 20, bend: (a, p, r, y) => (y > 0.28 ? [p[0] * (1 + 0.035 * cos(a * 14)), p[1] + 0.012 * cos(a * 14), p[2] * (1 + 0.035 * cos(a * 14))] : p) });
    m.lathe([[0.48, 0.32, '#c21f3a', 0.85], [0.34, 0.39, '#e0324a', 1.05], [0, 0.42, '#f04a56', 1.15]], { segs: 16 });
    for (let k = 0; k < 2; k++) for (let i = -2; i <= 2; i++) {
      const o = i * 0.17, half = Math.sqrt(0.5 * 0.5 - o * o), pts = Array.from({ length: 6 }, (_, j) => { const t = -half + (2 * half * j) / 5; return [t, 0.425 - 0.3 * (t * t + o * o) + 0.022 * ((i + j + k) % 2 ? 1 : -0.2), o]; });
      m.tube(pts, { r: 0.034, sides: 5, color: light, rot: [0, k * (Math.PI / 2) + 0.4, 0] });
    }
    m.plate([[0, -0.1], [0.1, 0.02], [0.085, 0.085], [0.04, 0.09], [0, 0.05], [-0.04, 0.09], [-0.085, 0.085], [-0.1, 0.02]], 0.03, { color: '#ffe3a6', rim: light, puff: 0.02, at: [0, 0.47, 0], rot: [-Math.PI / 2 + 0.15, 0, 0], scale: 1.35 });
  })];
}
/** Royal Crate: violet boards, golden edges, a crown on every side. */
export function crateShape() {
  const violet = '#6a3fc0', dark = '#472a8a', s = 0.45;
  return [part((m) => {
    m.box(0.8, 0.62, 0.8, { color: violet, at: [0, 0.04, 0], shade: [0.75, 1.05] });
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { m.box(0.12, 0.7, 0.12, { color: GOLD, fx: FX.METAL, at: [x * 0.37, 0, z * 0.37] }); m.gem(0.07, 0.07, 0.07, { color: GOLD, fx: FX.METAL, at: [x * 0.38, 0.74, z * 0.38] }); }
    for (const y of [0.02, 0.6]) for (let k = 0; k < 4; k++) m.box(0.78, 0.09, 0.08, { color: y > 0.3 ? GOLD : BRASS, fx: FX.METAL, at: [sin(k * TAU / 4) * 0.38, y, cos(k * TAU / 4) * 0.38], rot: [0, (k * TAU) / 4, 0] });
    m.lathe([[0.5, 0.68, dark, 0.95], [0.46, 0.76, violet, 1.05], [0.22, 0.88, violet, 1.2], [0, 0.9, violet, 1.25]], { segs: 4, least: 4, rot: [0, TAU / 8, 0], scale: [1.12, 1, 1.12] });
    m.gem(0.1, 0.13, 0.1, { color: '#ff5d8f', fx: FX.GLOW, at: [0, 0.98, 0] });
    for (let k = 0; k < 4; k++) m.plate([[-0.2, -0.12], [0.2, -0.12], [0.24, 0.13], [0.1, 0.02], [0, 0.17], [-0.1, 0.02], [-0.24, 0.13]], 0.03, { color: GOLD, rim: '#fff0b0', fx: FX.METAL, eye: [0, -0.05], puff: 0.012, at: [sin((k * TAU) / 4) * (s - 0.03), 0.34, cos((k * TAU) / 4) * (s - 0.03)], rot: [0, (k * TAU) / 4, 0] });
  })];
}
/** Round straw target on a crossed frame, centre at the origin, looks along +z. */
export function strawShape() {
  return [part((m) => {
    const rot = [Math.PI / 2, 0, 0], rings = [['#ffcf3a', 0.17], ['#e8433a', 0.34], ['#3d7fe0', 0.52], ['#2b2f3e', 0.63], ['#fdf6e4', 0.77]];
    m.lathe([[0.72, -0.13, '#c08a35', 0.8], [0.86, -0.08, '#e0ad4d', 0.92], [0.88, 0.04, '#f0c868', 1.05], [0.79, 0.12, '#f7d986', 1.1]], { segs: 22, rot });
    m.lathe([[0.72, -0.13, '#b98436', 0.75], [0, -0.13, '#b98436', 0.75]].reverse(), { segs: 14, rot });
    let r0 = 0; const rows = [];
    for (const [c, r] of rings) rows.push([r0, 0.135, c, 1], [r, 0.133, c, 1]), (r0 = r);
    m.lathe([...rows.reverse()], { segs: 22, rot });
    for (const s of [-1, 1]) m.tube([[s * 0.62, -1.05, -0.24], [s * -0.1, 0.95, -0.17]], { r: 0.05, sides: 5, color: DARKOAK });
    m.lathe([[0.885, -0.03, '#a3422f', 1], [0.905, 0, '#a3422f', 1.1], [0.885, 0.03, '#a3422f', 1]], { segs: 22, rot });
  }, undefined, 34)];
}
const wing = (m, s, long, wide, color, tip, z = 0) => { for (let i = 0; i < 4; i++) { const t = i / 3, a = 0.05 + t * 0.95; m.leaf([[s * 0.04, 0.02 + 0.01 * i, z - 0.05 * i], [s * long * (0.45 + 0.1 * t), 0.07, z + wide * (0.4 - a * 0.9)], [s * long * (1 - 0.22 * t), 0.02, z + wide * (0.32 - a * 1.35)]], { width: wide * 0.27, side: [0.1 * s, 0, 1], color, tip, fold: 0.08, edge: 1.04 }); } };
const eye = (m, x, y, z, r = 0.05, look = 0.7) => { for (const s of [-1, 1]) { m.dot(r, { color: '#ffffff', puff: 0.5, at: [s * x, y, z], rot: [0, s * look, 0] }); m.dot(r * 0.5, { color: '#1d1a26', puff: 0.3, at: [s * x + s * r * 0.4 * sin(look), y, z + r * 0.42], rot: [0, s * look, 0] }); } };
export function pigeonShape() {
  const grey = '#8f9cc4', light = '#d9e0f4';
  return [part((m) => {
    m.ball(0.24, 0.22, 0.4, { segs: 12, rows: 8, color: grey });
    m.ball(0.2, 0.17, 0.26, { segs: 10, rows: 6, color: light, at: [0, -0.05, 0.12] });
    m.lathe([[0.17, 0, '#6bbf9e'], [0.15, 0.08, '#8b6fd0'], [0.13, 0.16, grey]], { segs: 10, at: [0, 0.08, 0.26], rot: [0.5, 0, 0] });
    m.ball(0.155, 0.15, 0.17, { segs: 10, rows: 6, color: '#7a89b8', at: [0, 0.3, 0.42] });
    m.tube([[0, 0.28, 0.55], [0, 0.26, 0.72]], { r: (t) => 0.045 * (1 - t), sides: 5, color: '#ffb23d' });
    eye(m, 0.1, 0.35, 0.5, 0.055);
    for (let i = -2; i <= 2; i++) m.leaf([[i * 0.03, 0.02, -0.3], [i * 0.1, 0.02, -0.55], [i * 0.17, 0, -0.78]], { width: 0.075, side: [1, 0, 0], color: grey, tip: '#4c5679', fold: 0.1 });
  }), part((m) => wing(m, -1, 0.95, 0.52, light, '#5a668f'), [-0.16, 0.08, 0.05, LIMB.WING_L]), part((m) => wing(m, 1, 0.95, 0.52, light, '#5a668f'), [0.16, 0.08, 0.05, LIMB.WING_R])].map(moved);
}
/** Wings are modelled around their own shoulder: bring them to it. */
function moved(p) {
  if (p.limb[3] === LIMB.WING_L || p.limb[3] === LIMB.WING_R) for (let i = 0; i < p.position.length; i += 3) (p.position[i] += p.limb[0]), (p.position[i + 1] += p.limb[1]), (p.position[i + 2] += p.limb[2]);
  return p;
}
export function gooseShape() {
  const gold = '#ffd34f', deep = '#f0a020';
  return [part((m) => {
    m.ball(0.38, 0.34, 0.62, { segs: 14, rows: 9, color: gold, fx: FX.METAL });
    m.tube([[0, 0.12, 0.45], [0, 0.4, 0.62], [0, 0.72, 0.62], [0, 0.95, 0.74]], { r: (t) => 0.17 - 0.06 * t, sides: 9, color: gold, fx: FX.METAL });
    m.ball(0.17, 0.15, 0.21, { segs: 10, rows: 6, color: gold, fx: FX.METAL, at: [0, 1.0, 0.8] });
    m.plate([[-0.09, 0], [0.09, 0], [0.06, 0.26], [0, 0.31], [-0.06, 0.26]], 0.07, { color: '#ff7f2a', puff: 0.02, at: [0, 0.95, 0.92], rot: [Math.PI / 2 - 0.12, 0, 0] });
    eye(m, 0.12, 1.06, 0.88, 0.055);
    for (let i = -2; i <= 2; i++) m.leaf([[i * 0.05, 0.1, -0.5], [i * 0.12, 0.2, -0.78], [i * 0.2, 0.32, -0.98]], { width: 0.11, side: [1, 0, 0], color: gold, tip: deep, fold: 0.12 });
    for (const s of [-1, 1]) m.tube([[s * 0.14, -0.25, -0.2], [s * 0.15, -0.36, -0.5]], { r: 0.035, sides: 5, color: '#ff7f2a' });
  }), part((m) => wing(m, -1, 1.35, 0.85, gold, deep), [-0.28, 0.14, 0.1, LIMB.WING_L]), part((m) => wing(m, 1, 1.35, 0.85, gold, deep), [0.28, 0.14, 0.1, LIMB.WING_R])].map(moved);
}
export function chickenShape() {
  const white = '#fff8ea', shade = '#e6d8c4', red = '#e8332f';
  const leg = (s) => part((m) => { m.tube([[s * 0.1, 0.24, 0], [s * 0.1, 0.03, 0.02]], { r: 0.026, sides: 5, color: '#ffb02e' }); for (const a of [-0.5, 0, 0.5]) m.tube([[s * 0.1, 0.025, 0.02], [s * 0.1 + sin(a) * 0.12, 0.012, 0.02 + cos(a) * 0.12]], { r: 0.018, sides: 4, color: '#ffb02e' }); }, [s * 0.1, 0.26, 0, s < 0 ? LIMB.LEG_L : LIMB.LEG_R]);
  return [part((m) => {
    m.ball(0.24, 0.23, 0.3, { segs: 12, rows: 8, color: white, at: [0, 0.42, -0.02], shade: (v) => 0.82 + 0.24 * v });
    for (let i = -1; i <= 1; i++) m.leaf([[i * 0.05, 0.5, -0.22], [i * 0.1, 0.7, -0.38], [i * 0.15, 0.82, -0.36]], { width: 0.09, side: [1, 0, 0], color: white, tip: shade, fold: 0.15 });
  }), part((m) => {
    m.tube([[0, 0.5, 0.14], [0, 0.66, 0.22], [0, 0.78, 0.24]], { r: (t) => 0.15 - 0.03 * t, sides: 9, color: white });
    m.ball(0.14, 0.14, 0.15, { segs: 10, rows: 6, color: white, at: [0, 0.83, 0.25] });
    m.tube([[0, 0.82, 0.36], [0, 0.79, 0.48]], { r: (t) => 0.05 * (1 - t), sides: 5, color: '#ffb02e' });
    m.ball(0.035, 0.07, 0.03, { segs: 6, rows: 4, color: red, at: [0, 0.71, 0.37] });
    eye(m, 0.085, 0.87, 0.33, 0.045);
    // a party hat in the colour of its kind
    m.lathe([[0.13, 0.94, '#ffffff', 0.9], [0.075, 1.09, '#ffffff', 1.05], [0, 1.27, '#ffffff', 1.15]], { segs: 10, fx: FX.OWNER, at: [0, 0, 0.22] });
    m.lathe([[0.135, 0.935, '#ffffff'], [0.15, 0.965, '#ffffff', 1.1], [0.128, 0.995, '#ffffff']], { segs: 10, at: [0, 0, 0.22] });
    m.gem(0.05, 0.05, 0.05, { color: '#ffffff', at: [0, 1.28, 0.22] });
  }, [0, 0.5, 0.14, LIMB.HEAD]), leg(-1), leg(1),
  part((m) => wing(m, -1, 0.3, 0.32, white, shade), [-0.2, 0.46, 0.04, LIMB.WING_L]), part((m) => wing(m, 1, 0.3, 0.32, white, shade), [0.2, 0.46, 0.04, LIMB.WING_R])].map(moved);
}
/** A grumpy turnip: the one thing nobody should shoot. */
export function turnipShape() {
  return [part((m) => {
    m.lathe([[0, -0.78, '#fff4e2'], [0.05, -0.62, '#fff4e2', 0.9], [0.3, -0.36, '#fff6ec', 0.95], [0.52, -0.06, '#fff0f0', 1.02], [0.55, 0.12, '#d987c9', 1], [0.44, 0.34, '#a83e9b', 1.05], [0.16, 0.45, '#8c2f86', 1.05], [0, 0.44, '#8c2f86', 1]], { segs: 16 });
    for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 0.32 + 0.1 * (i % 2); m.leaf([[sin(a) * 0.05, 0.4, cos(a) * 0.05], [sin(a) * r * 0.55, 0.78, cos(a) * r * 0.55], [sin(a) * r * 1.35, 0.98 - 0.09 * (i % 3), cos(a) * r * 1.35]], { width: 0.13, side: [cos(a), 0, -sin(a)], color: '#3f9b3a', tip: '#8fd65a', fold: 0.22 }); }
    eye(m, 0.19, 0.06, 0.48, 0.1, 0.35);
    for (const s of [-1, 1]) m.box(0.24, 0.055, 0.06, { color: '#54205a', at: [s * 0.19, 0.17, 0.5], rot: [0, s * 0.3, s * -0.42] });
    m.tube([[-0.13, -0.17, 0.44], [0, -0.1, 0.5], [0.13, -0.17, 0.44]], { r: 0.026, sides: 5, color: '#54205a' });
  })];
}
/** Straw man of the warm-up, 1.8 m tall. The cooking pot shows while the pose says so. */
export function dummyShape() {
  const straw = '#f0c55e', sack = '#e2c79a', pot = buildHat('pot', 1);
  for (let i = 0; i < pot.position.length; i += 3) (pot.position[i] *= 1.25), (pot.position[i + 1] = pot.position[i + 1] * 1.25 + 1.72), (pot.position[i + 2] *= 1.25);
  for (let i = 3; i < pot.color.length; i += 4) if (pot.color[i] === 51) pot.color[i] = 0; // no owner ribbon
  return [part((m) => {
    m.tube([[0, 0, -0.02], [0, 1.35, -0.02]], { r: 0.055, sides: 7, color: DARKOAK });
    m.lathe([[0.32, 0, '#b88b45', 0.8], [0.2, 0.09, straw, 0.95], [0.05, 0.16, straw]], { segs: 11 });
    m.lathe([[0.15, 0.62, '#c9963c', 0.8], [0.27, 0.78, straw, 0.95], [0.3, 1.02, straw, 1.05], [0.25, 1.26, straw, 1.1], [0.1, 1.4, straw, 1]], { segs: 13, scale: [1, 1, 0.82] });
    m.lathe([[0.285, 0.86, '#c43d3d', 0.9], [0.312, 0.9, '#d84a4a', 1.1], [0.3, 0.95, '#c43d3d', 0.95]], { segs: 13, scale: [1, 1, 0.82] });
    m.tube([[-0.62, 1.22, 0], [0.62, 1.22, 0]], { r: 0.045, sides: 6, color: OAK });
    for (const s of [-1, 1]) { m.lathe([[0.085, 0, '#8d5fb0'], [0.11, 0.18, '#8d5fb0', 1.1], [0.12, 0.34, '#8d5fb0', 0.9]], { segs: 9, at: [s * 0.2, 1.22, 0], rot: [0, 0, -s * TAU / 4] }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; m.leaf([[s * 0.55, 1.22 + sin(a) * 0.05, cos(a) * 0.05], [s * 0.72, 1.22 + sin(a) * 0.1, cos(a) * 0.1], [s * 0.84, 1.2 + sin(a) * 0.17, cos(a) * 0.17]], { width: 0.03, side: [0, cos(a), -sin(a)], color: straw, fold: 0.1 }); } }
    m.dot(0.17, { segs: 12, color: '#fff6e0', puff: 0.05, at: [0, 1.06, 0.247] }); m.dot(0.115, { segs: 12, color: '#e8433a', puff: 0.05, at: [0, 1.06, 0.254] }); m.dot(0.055, { segs: 10, color: '#fff6e0', puff: 0.05, at: [0, 1.06, 0.262] });
    m.ball(0.21, 0.24, 0.2, { segs: 12, rows: 8, color: sack, at: [0, 1.6, 0] });
    m.lathe([[0.13, 1.38, '#a8743c'], [0.15, 1.41, '#c48c4c'], [0.13, 1.44, '#a8743c']], { segs: 10 });
    for (const s of [-1, 1]) { m.dot(0.036, { color: '#3a2530', puff: 0.4, at: [s * 0.075, 1.64, 0.188], rot: [0, s * 0.35, 0] }); }
    m.tube([[-0.09, 1.54, 0.175], [-0.03, 1.51, 0.196], [0.03, 1.51, 0.196], [0.09, 1.55, 0.175]], { r: 0.012, sides: 4, color: '#3a2530' });
  }), { ...pot, limb: [0, 1.72, 0, LIMB.EXTRA] }];
}
export const SHAPES = { stand: standShape, lock: lockShape, drum: drumShape, pie: pieShape, crate: crateShape, straw: strawShape, pigeon: pigeonShape, goose: gooseShape, chicken: chickenShape, turnip: turnipShape, dummy: dummyShape };
export { PINK };
