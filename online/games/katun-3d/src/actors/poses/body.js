// How villagers move: a walk that follows the distance, one readable pose for every entry of BODY_MODES, loads that sway, faces.
// A pose is a flat record of numbers. Modes write into it, a short cross-fade joins them, apply() turns it into joints.
//
// Space: +z is where the villager looks, y up, metres before scaling. r* is the right hand and foot (side -1), l* the left (side +1).
// Hands are measured from their shoulder in the frame of the chest: x outwards, y up, z forward. Feet from under their hip: x outwards, y up, z forward.
import { Euler, Quaternion, Vector3 } from 'three';
import { footCycle } from '../../engine/gait.js';
import { TAU, clamp, lerp, smooth } from '../../engine/kit.js';

/** Everything a pose can say. tp tr ty th: the whole body falls, rolls, spins, is raised. ta tb tc: turn of the tool in the right hand. */
const KEYS = ['x', 'y', 'z', 'pitch', 'yaw', 'roll', 'sq', 'tp', 'tr', 'ty', 'th', 'hp', 'hy', 'hr', 'lx', 'ly', 'lz', 'rx', 'ry', 'rz', 'flx', 'fly', 'flz', 'flp', 'frx', 'fry', 'frz', 'frp', 'brow', 'mouth', 'lid', 'ta', 'tb', 'tc', 'heat'];
const blank = () => Object.fromEntries(KEYS.map((k) => [k, k === 'sq' || k === 'lid' ? 1 : 0]));
const fast = (t, a, b) => smooth((t - a) / (b - a));

/** Tools by mode, see TOOLS in models/tools.js. */
export const TOOL_OF = { mow: 'scythe', chop: 'axe', mine: 'pick', hammer: 'hammer', saw: 'saw', shear: 'shears', serve: 'tray', swing: 'rock' };
/** Loads that keep their own arms while the body does something else */
const OVERHEAD = new Set(['ewe', 'zvonko', 'body']);

const IDLE = {
  stana: (p, k, A) => { p.rx = -0.08; p.ry = -0.55 * A; p.rz = 0.32 * A; p.lx = -0.02; p.ly = -0.5 * A; p.lz = -0.45 * A; p.hy += 0.35 * Math.sin(k * 0.7) ** 3; p.brow -= 0.35; },
  petar: (p, k, A) => { for (const h of ['r', 'l']) { p[h + 'x'] = 0.12; p[h + 'y'] = -0.72 * A; p[h + 'z'] = 0.1; } p.pitch -= 0.06; p.hy += 0.3 * Math.sin(k * 0.5) ** 3; },
  jovana: (p, k, A) => { p.rx = -0.1; p.ry = -0.8 * A; p.rz = -0.3 * A; p.lx = -0.1; p.ly = -0.8 * A; p.lz = -0.3 * A; p.roll += 0.06 * Math.sin(k * 1.4); p.x += 0.03 * Math.sin(k * 1.4); p.lz -= 0; p.mouth += 0.1; p.brow += 0.3; },
  vasilije: (p, k, A) => { const s = fast(Math.sin(k * 0.6), 0.55, 0.8); p.rx = lerp(0.05, 0.12, s); p.ry = lerp(-0.94 * A, 0.6 * A, s); p.rz = lerp(0.02, 0.05, s); p.lx = 0.03; p.ly = -0.94 * A; p.hr += 0.12 * Math.sin(k * 0.9); p.roll += 0.03 * Math.sin(k * 0.8); p.brow += 0.4; },
  jela: (p, k, A) => { p.lx = 0.13; p.ly = -0.68 * A; p.lz = 0.08; p.rx = -0.02; p.ry = -0.5 * A + 0.02 * Math.sin(k * 9); p.rz = 0.45 * A; p.roll += 0.05 * Math.sin(k * 1.1); p.hr -= 0.08; },
  mitar: (p, k, A) => { p.rx = -0.12; p.ry = -0.66 * A; p.rz = 0.72 * A; p.lx = -0.12; p.ly = -0.72 * A; p.lz = 0.7 * A; p.pitch -= 0.05; p.sq *= 1 + 0.012 * Math.sin(k * 1.7); p.brow += 0.2; },
  vida: (p, k, A) => { const s = Math.sin(k * 6); p.rx = 0.12 + 0.12 * s; p.ry = 0.85 * A; p.rz = 0.15; p.lx = 0.12; p.ly = -0.68 * A; p.lz = 0.08; p.mouth += 0.4; p.brow += 0.6; },
};

/** u: 0 at the blow, up again until 0.62, then down */
const raise = (u) => (u < 0.62 ? smooth(u / 0.62) : 1 - ((u - 0.62) / 0.38) ** 1.7);
function blow(p, o, k, ms, A, H, heavy = 1) {
  const u = (((k - o.strike) * 1000) / ms) % 1, up = raise(u < 0 ? u + 1 : u), hit = u < 0.16 ? 1 - u / 0.16 : 0;
  p.pitch = lerp(0.62, -0.22, up) * heavy;
  p.y = lerp(-0.16, 0.02, up) * H;
  p.rx = p.lx = -0.13;
  p.ry = lerp(-0.12, 0.78, up) * A;
  p.rz = lerp(0.88, 0.16, up) * A;
  p.ly = lerp(-0.32, 0.7, up) * A;
  p.lz = lerp(0.7, 0.24, up) * A;
  p.ta = lerp(1.75, -0.75, up);
  p.frx = p.flx = 0.05;
  p.frz = 0.2 * H;
  p.flz = -0.24 * H;
  p.brow = -0.8;
  p.mouth = up > 0.7 ? 0.25 : 0.5 * hit;
  p.sq = 1 - 0.08 * hit;
  p.hp = -p.pitch * 0.6;
}

/** One pose per mode on top of the walk. p: pose, t: seconds in this mode, k: clock, A: arm length, H: hip height, o: state, row */
export const MODES = {
  go() {},
  lunge(p, { A, H, t }) {
    const s = fast(t, 0, 0.07);
    Object.assign(p, { pitch: 0.62 * s, y: -0.14 * H, rx: 0.0, ry: 0.06, rz: A * lerp(0.4, 1.12, s), lx: 0.0, ly: 0.02, lz: A * lerp(0.4, 1.12, s), frz: -0.75 * H, fry: 0.1, frp: 0.7, flz: 0.55 * H, fly: 0, flp: 0, frx: 0, flx: 0, brow: -1, mouth: 0.55, hp: -0.4, yaw: 0, roll: 0, sq: 1.04 });
  },
  air(p, { t, k, A, H, o }) {
    const spin = o.far >= 4.5 ? -TAU : 0;
    Object.assign(p, { tp: lerp(0.15, -1.35, fast(t, 0, 0.34)) + spin * smooth(t / 0.5), th: 0.05, pitch: 0.35, y: 0, yaw: 0, roll: 0, brow: 1, mouth: 1, lid: 1.25, hp: 0.3 });
    for (const [h, s] of [['r', 0], ['l', 2.1]]) {
      p[h + 'x'] = 0.6 * A + 0.15 * A * Math.sin(k * 31 + s);
      p[h + 'y'] = 0.45 * A * Math.cos(k * 27 + s);
      p[h + 'z'] = 0.55 * A;
      p['f' + h + 'z'] = 0.45 * H + 0.25 * H * Math.sin(k * 33 + s);
      p['f' + h + 'y'] = 0.28 * H;
      p['f' + h + 'x'] = 0.08;
      p['f' + h + 'p'] = -0.5;
    }
  },
  down(p, { t, k, A, H }) {
    const kick = Math.exp(-t * 3) * Math.sin(k * 26);
    Object.assign(p, { tp: -1.42, th: -1, pitch: 0, y: 0, yaw: 0, roll: 0.05 * Math.sin(k * 5), brow: 0.8, mouth: 0.35, lid: 0.12, hp: -0.15, hr: 0.25 * Math.sin(k * 4), rx: 0.85 * A, ry: 0.32 * A, rz: 0.1, lx: 0.8 * A, ly: 0.18 * A, lz: 0.12, frx: 0.12, frz: 0.42 * H + 0.2 * kick, fry: 0.3 * H, frp: -0.5, flx: 0.14, flz: 0.12 * H - 0.2 * kick, fly: 0.02, flp: -0.3, sq: 1 - 0.12 * Math.exp(-t * 9) });
  },
  dazed(p, { k, A, H }) {
    Object.assign(p, { roll: 0.2 * Math.sin(k * 5.2), pitch: 0.12 + 0.14 * Math.cos(k * 5.2), y: -0.12 * H, x: 0.06 * Math.sin(k * 5.2), hr: -0.3 * Math.sin(k * 5.2 + 0.8), hp: 0.12 * Math.cos(k * 5.2), rx: 0.18, ry: -0.75 * A, rz: 0.3 * A + 0.1 * Math.sin(k * 5), lx: 0.2, ly: -0.7 * A, lz: 0.25 * A - 0.1 * Math.sin(k * 5), frx: 0.09, flx: 0.09, brow: 0.7, mouth: 0.3, lid: 0.42 });
  },
  shout(p, { t, k, A, H, S }) {
    const go = fast(t, 0.05, 0.16), shake = 0.012 * Math.sin(k * 71) * go;
    Object.assign(p, { pitch: lerp(-0.3, 0.3, go), y: lerp(-0.14, 0.0, go) * H, z: shake, sq: lerp(0.86, 1.06, go), hp: lerp(-0.1, -0.42, go), mouth: lerp(0.2, 1.5, go), brow: -0.9, lid: lerp(1, 0.55, go), heat: 0.55 * go, rx: 0.13 - S.shoulder, ry: 0.15 * S.trunk + 0.07, rz: 0.4 + shake, lx: 0.13 - S.shoulder, ly: 0.15 * S.trunk + 0.07, lz: 0.4 - shake, yaw: 0, roll: 0 });
  },
  work(p, { k, A, H }) {
    const s = Math.sin(k * 10);
    Object.assign(p, { pitch: 0.42 + 0.06 * s, y: -0.16 * H, rx: -0.04, ry: -0.2 * A + 0.1 * s, rz: 0.82 * A - 0.1 * s, lx: -0.04, ly: -0.2 * A - 0.1 * s, lz: 0.82 * A + 0.1 * s, frz: 0.25 * H, flz: -0.3 * H, frx: 0.04, flx: 0.05, brow: -0.6, mouth: 0.15, hp: -0.25, roll: 0.05 * s });
  },
  milk(p, { k, A, H, S }) {
    const s = Math.sin(k * 13);
    Object.assign(p, { y: -0.5 * H, pitch: 0.36, z: -0.05, rx: -0.6 * S.shoulder, ry: -0.72 * A + 0.09 * s, rz: 0.62 * A, lx: -0.6 * S.shoulder, ly: -0.72 * A - 0.09 * s, lz: 0.62 * A, frz: 0.42 * H, frx: 0.16, flz: 0.42 * H, flx: 0.16, fry: 0, fly: 0, hp: -0.05, hr: 0.32, brow: 0.5, mouth: 0.18, lid: 0.6, yaw: 0, roll: 0.02 * s });
  },
  mow(p, { k, A, H }) {
    const s = Math.sin(k * 5.6), c = Math.cos(k * 5.6);
    Object.assign(p, { yaw: 0.8 * s, pitch: 0.34, y: p.y - 0.1 * H, roll: 0.08 * c, rx: 0.02, ry: -0.5 * A, rz: 0.72 * A, lx: -0.1, ly: -0.34 * A, lz: 0.6 * A, ta: 2.05, tb: 0, tc: 0.0, hp: -0.12, hy: -0.55 * s, brow: -0.25, mouth: 0.15 + 0.12 * c });
  },
  chop: (p, c) => blow(p, c.o, c.k, 420, c.A, c.H),
  mine: (p, c) => blow(p, c.o, c.k, 420, c.A, c.H, 1.12),
  hammer(p, c) {
    blow(p, c.o, c.k, 350, c.A, c.H, 0.85);
    Object.assign(p, { lx: -0.1, ly: -0.45 * c.A, lz: 0.72 * c.A, y: p.y - 0.12 * c.H, rx: 0 });
  },
  saw(p, { k, A, H }) {
    const s = Math.sin(k * 9);
    Object.assign(p, { pitch: 0.5 - 0.16 * s, y: -0.2 * H, rx: -0.1, ry: -0.42 * A, rz: (0.68 + 0.26 * s) * A, lx: -0.12, ly: -0.34 * A, lz: (0.6 + 0.26 * s) * A, ta: 1.57, frz: 0.42 * H, flz: -0.4 * H, frx: 0.05, flx: 0.06, brow: -0.6, mouth: 0.25, hp: -0.3 });
  },
  tug(p, { k, A, H }) {
    const s = Math.sin(k * 21), q = Math.sin(k * 6.5);
    Object.assign(p, { pitch: -0.48 + 0.12 * q, y: -0.2 * H, z: -0.1 - 0.06 * q, x: 0.016 * s, rx: -0.06, ry: -0.05 * A, rz: 0.92 * A, lx: -0.06, ly: -0.05 * A, lz: 0.92 * A, frz: 0.55 * H, frx: 0.05, flz: 0.28 * H, flx: 0.1, frp: -0.35, flp: -0.2, brow: -1, mouth: 0.5, lid: 0.5, hp: 0.3, heat: 0.8, roll: 0.03 * s });
  },
  throw(p, { t, A, H }) {
    const s = fast(t, 0, 0.1);
    Object.assign(p, { pitch: lerp(-0.2, 0.62, s), rx: 0.02, ry: lerp(0.9, 0.1, s) * A, rz: lerp(0.1, 1.02, s) * A, lx: 0.02, ly: lerp(0.9, 0.1, s) * A, lz: lerp(0.1, 1.02, s) * A, frz: -0.55 * H * s, fry: 0.18 * s, frp: 0.6 * s, flz: 0.32 * H * s, y: -0.06 * H, brow: -0.7, mouth: 0.6, hp: -0.35, sq: 1.05 });
  },
  lifted(p, { k, A, H }) {
    Object.assign(p, { tp: -1.5, th: -1, pitch: 0.12, y: 0, brow: 1, mouth: 0.95, lid: 1.25, hp: 0.35, hr: 0.3 * Math.sin(k * 11) });
    for (const [h, s] of [['r', 0], ['l', 3.3]]) Object.assign(p, { [h + 'x']: 0.5 * A, [h + 'y']: 0.1 * A, [h + 'z']: (0.6 + 0.3 * Math.sin(k * 17 + s)) * A, ['f' + h + 'z']: (0.45 + 0.45 * Math.sin(k * 19 + s)) * H, ['f' + h + 'y']: 0.25 * H, ['f' + h + 'x']: 0.06, ['f' + h + 'p']: -0.4 });
  },
  float(p, { k, A, H }) {
    Object.assign(p, { tp: -0.95 + 0.12 * Math.sin(k * 3), th: 0, ty: 0.5 * Math.sin(k * 1.3), pitch: 0.25, y: 0, brow: 1, mouth: 0.55 + 0.4 * Math.sin(k * 9), hp: 0.35, hr: 0.2 * Math.sin(k * 5) });
    for (const [h, s] of [['r', 0], ['l', 3.14]]) Object.assign(p, { [h + 'x']: (0.7 + 0.2 * Math.cos(k * 11 + s)) * A, [h + 'y']: 0.35 * A * Math.sin(k * 11 + s), [h + 'z']: 0.45 * A, ['f' + h + 'z']: 0.5 * H + 0.2 * H * Math.sin(k * 13 + s), ['f' + h + 'y']: 0.18 * H, ['f' + h + 'x']: 0.05, ['f' + h + 'p']: -0.6 });
  },
  slide(p, { k, A, H }) {
    Object.assign(p, { tp: -0.28, th: -0.02, y: -0.72 * H, pitch: -0.1, rx: 0.42 * A, ry: 0.72 * A + 0.1 * Math.sin(k * 15), rz: 0.1, lx: 0.42 * A, ly: 0.72 * A + 0.1 * Math.cos(k * 15), lz: 0.1, frz: 1.05 * H, fry: 0.24, frp: -0.7, frx: 0.08, flz: 0.95 * H, fly: 0.16, flp: -0.7, flx: 0.1, brow: 1, mouth: 1.1, lid: 1.2, hp: 0.1 });
  },
  dash(p, { k, A }) {
    Object.assign(p, { pitch: 0.68, hp: -0.5, rx: 0.16, ry: -0.42 * A + 0.05 * Math.sin(k * 30), rz: -0.72 * A, lx: 0.16, ly: -0.42 * A + 0.05 * Math.cos(k * 30), lz: -0.72 * A, brow: -0.7, mouth: 0.45, sq: 1.02 });
  },
  play(p, { k, t, A, H, id, S }) {
    const s = Math.sin(k * 9.5), sing = 0.35 + 0.55 * Math.max(0, Math.sin(k * 4.7));
    if (id === 'vasilije') Object.assign(p, { rx: 0.1 - S.shoulder, ry: 0.2, rz: 0.52 * A, lx: 0.1 - S.shoulder, ly: 0.12, lz: 0.78 * A, ta: 1.75, hp: 0.12 + 0.06 * s, y: -0.05 * H * Math.abs(s), roll: 0.1 * Math.sin(k * 4.7), brow: 0.8, lid: 0.3, mouth: 0.05, frz: 0.12 });
    else Object.assign(p, { rx: -0.3 * S.shoulder + 0.13 * s, ry: -0.42 * A, rz: 0.86 * A, lx: -0.35 * S.shoulder, ly: 0.24 * A, lz: 0.62 * A, tb: 0, ta: 0.12, tc: 0.1 * s, pitch: lerp(-0.35, 0.02, fast(t, 0.1, 0.5)), y: -0.1 * H * Math.abs(Math.sin(k * 4.7)), roll: 0.13 * Math.sin(k * 4.7), hp: -0.28, hr: 0.18 * Math.sin(k * 4.7), brow: 0.9, lid: 0.25, mouth: sing * 1.2, frx: 0.08, flx: 0.08 });
  },
  dance(p, { k, A, H }) {
    const b = k * 7.2, s = Math.sin(b), up = Math.abs(s), side = s > 0;
    Object.assign(p, { y: 0.16 * up - 0.03, roll: 0.16 * s, yaw: 0.3 * Math.sin(b / 2), pitch: -0.08, hr: -0.14 * s, brow: 0.8, mouth: 0.5, lid: 1.1, rx: side ? 0.3 * A : 0.12, ry: side ? 0.92 * A : -0.7 * A, rz: 0.12, lx: side ? 0.12 : 0.3 * A, ly: side ? -0.7 * A : 0.92 * A, lz: 0.12, frx: 0.03, flx: 0.03, frz: side ? 0 : 0.5 * H, fry: side ? 0.02 + 0.15 * up : 0.1 + 0.35 * H * up, frp: side ? 0 : -0.5, flz: side ? 0.5 * H : 0, fly: side ? 0.1 + 0.35 * H * up : 0.02 + 0.15 * up, flp: side ? -0.5 : 0 });
  },
  swing(p, { k, A, H, row }) {
    const s = 0.5 - 0.5 * Math.cos(k * 7), back = Math.max(s * 0.6, row.prog);
    Object.assign(p, { pitch: -0.42 * back, y: -0.2 * H * back, yaw: 0.5 * back, rx: 0.05, ry: 0.3 * A, rz: -0.12 * A, lx: 0.1, ly: 0.25 * A, lz: 0.85 * A, frz: -0.45 * H, frx: 0.08, flz: 0.4 * H, flx: 0.04, fly: 0.12 * back, brow: -0.8, mouth: 0.2, lid: 0.7, hp: 0.1, heat: 0.3 });
  },
  shear(p, { k, A, H }) {
    const s = Math.sin(k * 24), w = Math.sin(k * 2.6);
    Object.assign(p, { pitch: 0.55, y: -0.18 * H, yaw: 0.25 * w, rx: -0.02, ry: -0.2 * A + 0.12 * w, rz: 0.85 * A + 0.03 * s, lx: 0.02, ly: -0.05 * A, lz: 0.8 * A, ta: 1.4, frz: -0.3 * H, flz: 0.26 * H, frx: 0.06, flx: 0.06, brow: -0.4, mouth: 0.3, hp: -0.3 });
  },
  cheer(p, { k, A, H }) {
    const s = Math.abs(Math.sin(k * 7.5)), q = Math.sin(k * 15);
    Object.assign(p, { y: 0.26 * s - 0.05, sq: 0.94 + 0.1 * s, pitch: -0.12, rx: 0.18 + 0.06 * q, ry: 0.94 * A, rz: 0.08, lx: 0.18 - 0.06 * q, ly: 0.94 * A, lz: 0.08, fry: 0.26 * s, fly: 0.26 * s, frz: -0.12 * s, flz: 0.1 * s, frp: 0.5 * s, flp: 0.4 * s, brow: 0.9, mouth: 1, lid: 0.3, hp: -0.25 });
  },
  sulk(p, { k, A, H, S }) {
    const tap = Math.max(0, Math.sin(k * 11)) * fast(Math.sin(k * 0.9), -0.2, 0.2);
    Object.assign(p, { pitch: 0.1, rx: -1.25 * S.shoulder, ry: -0.42 * A, rz: 0.56 * A, lx: -1.15 * S.shoulder, ly: -0.52 * A, lz: 0.62 * A, hp: 0.3, hy: 0.55, hr: 0.08, brow: -1.2, mouth: 0, lid: 0.55, frz: p.frz + 0.14 * (1 - Math.min(1, Math.abs(p.frz) * 9)), frp: p.frp - 0.4 * tap, y: p.y - 0.02 * H });
  },
  serve(p, { k, A }) {
    Object.assign(p, { rx: 0.12, ry: 0.42 * A, rz: 0.52 * A + 0.01 * Math.sin(k * 5), lx: -0.05, ly: -0.5 * A, lz: -0.4 * A, ta: 0, tb: 0, tc: 0, pitch: p.pitch - 0.08, hp: -0.12, brow: 0.6, lid: 0.7, mouth: 0.05 });
  },
  sleep(p, { k, A, H }) {
    const b = Math.sin(k * 1.8);
    Object.assign(p, { tr: 1.45, th: -1, pitch: 0.42, y: 0, yaw: 0, roll: 0, rx: -0.05, ry: 0.1 * A, rz: 0.6 * A, lx: -0.12, ly: 0.12 * A, lz: 0.55 * A, frz: 0.5 * H, fry: 0.35 * H, flz: 0.32 * H, fly: 0.3 * H, frp: 0.3, flp: 0.3, lid: 0.04, mouth: 0.15 + 0.35 * Math.max(0, b), brow: 0.6, hp: 0.25, sq: 1 + 0.03 * b });
  },
  shiver(p, { k, A, H, S }) {
    const s = Math.sin(k * 47);
    Object.assign(p, { x: p.x + 0.014 * s, pitch: 0.24, y: p.y - 0.1 * H, rx: -1.1 * S.shoulder, ry: -0.12 * A, rz: 0.4 * A, lx: -1.1 * S.shoulder, ly: -0.28 * A, lz: 0.46 * A, frx: -0.03, flx: -0.03, hp: 0.05, hr: 0.05 * s, brow: 0.9, mouth: 0.28 + 0.22 * Math.sin(k * 55), heat: -1 });
  },
  stumble(p, { t, k, A, H }) {
    const a = k * 19;
    Object.assign(p, { pitch: 0.42 * Math.sin(t * 13 + 0.6), roll: 0.24 * Math.sin(t * 15), rx: 0.45 * A, ry: 0.55 * A * Math.sin(a), rz: 0.55 * A * Math.cos(a), lx: 0.45 * A, ly: 0.55 * A * Math.sin(a + 2.4), lz: 0.55 * A * Math.cos(a + 2.4), frz: 0.45 * H, fry: 0.22, frp: -0.4, brow: 1, mouth: 0.75, lid: 1.2 });
  },
  wave(p, { k, A }) {
    const s = Math.sin(k * 11);
    Object.assign(p, { rx: 0.18 + 0.2 * s, ry: 0.9 * A, rz: 0.08, roll: p.roll - 0.05, hr: 0.1, brow: 0.8, mouth: 0.55, lid: 0.6 });
  },
};

/** Arms and back under a load, on top of walking. */
function carry(p, load, n, { A, S, k, o, id }) {
  const w = o.pace, bob = 0.03 * Math.sin(o.cycle * TAU * 2) * w;
  if (OVERHEAD.has(load)) Object.assign(p, { rx: -0.03, ry: 0.98 * A + bob, rz: 0.06, lx: -0.03, ly: 0.98 * A + bob, lz: 0.06, y: p.y - 0.05, pitch: p.pitch * 0.55 - 0.03, brow: -0.45, mouth: 0.15, heat: 0.35 });
  else if (load === 'lamb') Object.assign(p, { rx: 0.06, ry: -0.5 * A, rz: 0.5 * A, lx: n > 1 ? 0.06 : -0.12, ly: -0.5 * A, lz: 0.5 * A, pitch: p.pitch * 0.7, brow: 0.6, lid: 0.8 });
  else if (load === 'hay' || load === 'wheel') Object.assign(p, { rx: -0.45 * S.shoulder, ry: 0.02, rz: 0.3 * A + 0.05, lx: 0.04, ly: load === 'hay' && n < 3 ? 0.02 : -0.62 * A, lz: load === 'hay' && n < 3 ? 0.3 * A : -0.5 * A, pitch: p.pitch + 0.16 + 0.035 * n, y: p.y - 0.015 * n, hp: p.hp - 0.16, brow: n > 3 ? -0.7 : -0.2, mouth: n > 3 ? 0.3 : 0.08, heat: n > 3 ? 0.4 : 0 });
  else if (load === 'log') Object.assign(p, { lx: -0.02, ly: 0.36 * A, lz: 0.34 * A, roll: p.roll + 0.09, hr: p.hr - 0.14, y: p.y - 0.02 * n, brow: -0.3 });
  else if (load === 'stone') Object.assign(p, { rx: -0.35 * S.shoulder, ry: -0.72 * A, rz: 0.62 * A, lx: -0.35 * S.shoulder, ly: -0.72 * A, lz: 0.62 * A, pitch: p.pitch * 0.4 - 0.16, y: p.y - 0.05, brow: -0.8, mouth: 0.2, heat: 0.5 });
  else if (load === 'milk') Object.assign(p, { rx: 0.13, ry: -0.96 * A + bob, rz: 0.03, ...(n > 1 ? { lx: 0.13, ly: -0.96 * A - bob, lz: 0.03 } : { lx: 0.5 * A, ly: -0.5 * A }), hp: 0.02, hr: 0, hy: 0, roll: p.roll * 0.5, brow: 0.3 });
  else if (load === 'torch') Object.assign(p, { rx: 0.1, ry: 0.36 * A, rz: 0.62 * A, ta: 0.25, brow: -0.4 });
  else if (load === 'snowball') Object.assign(p, { rx: 0.2, ry: 0.42 * A, rz: -0.2 * A, lz: 0.5 * A, ly: -0.2 * A, brow: -0.4, mouth: 0.25 });
  if (id === 'stana' && OVERHEAD.has(load)) p.pitch -= 0.1;
  void k;
}

const Q = new Quaternion(), E = new Euler(), a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), pole = new Vector3(), down = new Vector3(0, -1, 0);
/** Middle joint between a and b. Limbs stretch by up to a third when the goal is far, like in a cartoon. */
function bend(from, to, l1, l2, out) {
  d.subVectors(to, from);
  let len = d.length();
  const full = l1 + l2 - 0.004;
  if (len > full * 1.33) {
    to.copy(from).addScaledVector(d, (full * 1.33) / len);
    len = full * 1.33;
  }
  if (len > full) {
    l1 *= len / full;
    l2 *= len / full;
  }
  d.multiplyScalar(1 / Math.max(1e-4, d.length()));
  const k = clamp((l1 * l1 - l2 * l2 + len * len) / (2 * Math.max(1e-3, len)), 0.01, l1), h = Math.sqrt(Math.max(1e-6, l1 * l1 - k * k));
  pole.addScaledVector(d, -pole.dot(d)).normalize();
  return out.copy(from).addScaledVector(d, k).addScaledVector(pole, h);
}
function stretch(part, from, to) {
  d.subVectors(to, from);
  part.position.copy(from);
  const l = Math.max(1e-3, d.length());
  part.scale.y = l;
  part.quaternion.setFromUnitVectors(down, d.multiplyScalar(1 / l));
}

/** Memory of one villager */
export const newBodyState = (seed = 0) => ({ seed, mode: 'go', since: 0, fade: 9, from: blank(), pose: blank(), cycle: seed * 0.37, pace: 0, run: 0, turn: 0, speed: 0, x: NaN, z: 0, yaw: 0, sq: 1, sv: 0, swayX: 0, swayZ: 0, svx: 0, svz: 0, strike: 0, far: 0, load: 'none', n: 0, heat: 9, tail: 0, tv: 0 });

/** Follow the row: speed, step cycle, springs. Call once per frame before pose(). */
export function follow(o, row, S, scale, dt) {
  if (dt <= 0) return;
  const dx = row.x - o.x, dz = row.z - o.z, far = Math.hypot(dx, dz);
  if (!(far < 2.5)) {
    o.speed = o.turn = 0;
    o.x = row.x;
    o.z = row.z;
    o.yaw = row.yaw;
    return;
  }
  const speed = far / dt, spin = Math.atan2(Math.sin(row.yaw - o.yaw), Math.cos(row.yaw - o.yaw)) / dt, before = o.speed;
  o.speed = lerp(o.speed, speed, 1 - Math.exp(-dt * 18));
  o.turn = lerp(o.turn, clamp(spin, -9, 9), 1 - Math.exp(-dt * 10));
  o.pace = lerp(o.pace, clamp(o.speed / 1.3), 1 - Math.exp(-dt * 16));
  o.run = lerp(o.run, smooth((o.speed - 2.4) / 2.4), 1 - Math.exp(-dt * 12));
  const strides = lerp(0.95, 2.35, smooth(o.speed / 5.6)) * S.stride * scale;
  o.cycle += far / strides;
  o.x = row.x;
  o.z = row.z;
  o.yaw = row.yaw;
  // squash spring
  o.sv += ((1 - o.sq) * 260 - o.sv * 15) * dt;
  o.sq = clamp(o.sq + o.sv * dt, 0.7, 1.3);
  // loads and loose ends lag behind: sideways with the turn, backwards with the acceleration
  const push = clamp(((o.speed - before) / Math.max(dt, 1 / 120)) * 0.012, -0.5, 0.5), side = clamp(o.turn * o.speed * 0.016, -0.6, 0.6), stiff = 60;
  o.svx += ((-push - o.swayX) * stiff - o.svx * 6) * dt;
  o.svz += ((side - o.swayZ) * stiff - o.svz * 6) * dt;
  o.swayX = clamp(o.swayX + o.svx * dt, -0.7, 0.7);
  o.swayZ = clamp(o.swayZ + o.svz * dt, -0.7, 0.7);
}

/**
 * Write the pose of this moment into the joints of the rig.
 * @param {any} rig from makeVillager() @param {ReturnType<newBodyState>} o @param {any} row BodyRow (load, n, mode, prog, nap) @param {number} k clock in seconds @param {number} dt
 */
export function poseBody(rig, o, row, k, dt) {
  const { shape: S, id } = rig, H = S.hip, A = S.arm * 2, p = o.pose, w = o.pace, r = o.run, T = o.cycle * TAU;
  if (row.mode !== o.mode) {
    // A new mode: remember how the body looked and melt into the new pose.
    Object.assign(o.from, o.shown ?? p);
    o.fade = 0;
    o.since = k;
    if (row.mode === 'chop' || row.mode === 'mine' || row.mode === 'hammer') o.strike = k - 0.02;
    o.mode = row.mode;
  }
  if (o.load !== row.load || o.n !== row.n) {
    if (row.n > o.n) o.sv -= row.load === 'ewe' || row.load === 'zvonko' || row.load === 'body' ? 4.6 : 2.4;
    else o.sv += 2;
    o.load = row.load;
    o.n = row.n;
  }
  // ---- walk
  const step = lerp(0.95, 2.35, smooth(o.speed / 5.6)) * S.stride, stance = lerp(0.58, 0.36, r), sin = Math.sin(T), cos = Math.cos(T), wind = Math.sin(k * 1.9 + o.seed);
  for (const key of KEYS) p[key] = 0;
  p.sq = p.lid = 1;
  for (let i = 0; i < 2; i++) {
    const f = footCycle(o.cycle + i * 0.5, stance, step), h = i ? 'fl' : 'fr', reach = 0.46 * H + 0.12;
    p[h + 'z'] = reach * Math.tanh(f.z / reach) * w;
    p[h + 'y'] = f.lift * w * (0.07 + 0.17 * r) * (0.6 + 0.5 * S.bounce);
    p[h + 'p'] = w * (Math.sin(f.swing * TAU) * 0.5 + r * 0.5 * Math.max(0, Math.sin(f.swing * Math.PI)));
    p[h + 'x'] = -0.02 * w;
  }
  p.y = -0.012 - 0.035 * w * r + w * S.bounce * (0.018 + 0.034 * r) * Math.cos(2 * (T - 0.92 * TAU)) + 0.005 * wind;
  p.x = -0.025 * sin * w;
  p.pitch = S.bend * lerp(1, 0.75, r) + 0.05 * w + 0.2 * r;
  p.yaw = -0.17 * cos * w;
  p.roll = sin * S.waddle * w - 0.035 * o.turn * w;
  p.hp = -p.pitch * 0.72;
  p.hy = 0.15 * cos * w;
  p.hr = -p.roll * 0.6 + 0.02 * wind;
  const arm = S.swing * w * (0.4 + 0.45 * r) * A;
  p.rx = 0.05 + 0.05 * r;
  p.lx = 0.05 + 0.05 * r;
  p.ry = lerp(-0.95, -0.6, r) * A + Math.max(0, -cos) * 0.22 * A * r;
  p.ly = lerp(-0.95, -0.6, r) * A + Math.max(0, cos) * 0.22 * A * r;
  p.rz = 0.03 + 0.16 * A * r - cos * arm;
  p.lz = 0.03 + 0.16 * A * r + cos * arm;
  p.mouth = 0.12 * r;
  const context = { t: k - o.since, k: k + o.seed, A, H, S, o, row, id };
  if (row.mode === 'go' && w < 0.98 && !row.n) {
    const keep = { ...p };
    IDLE[id]?.(p, k + o.seed * 3, A);
    for (const key of KEYS) p[key] = lerp(p[key], keep[key], w);
  }
  if (row.n && row.load !== 'none') carry(p, row.load, row.n, context);
  if (row.nap && !row.n && row.mode === 'go') Object.assign(p, { rx: 0.0, ry: 0.02 + 0.03 * Math.sin(k * 3), rz: 0.95 * A, lx: 0.0, ly: 0.02 - 0.03 * Math.sin(k * 3), lz: 0.95 * A, hr: 0.22, hp: 0.12 });
  (MODES[row.mode] ?? MODES.go)(p, context);
  if (row.nap) {
    p.lid = 0.05;
    p.brow = 0.5;
    p.mouth = 0.15 + 0.15 * Math.sin(k * 2);
  }
  // Faces are made for a camera high above: everybody looks up a little when facing it.
  if (Math.abs(p.tp) < 0.2 && !p.tr) p.hp -= 0.2 + 0.14 * Math.max(0, Math.cos(row.yaw));
  const blink = (k + o.seed * 1.7) % 3.9;
  if (blink < 0.13) p.lid = Math.min(p.lid, Math.abs(blink - 0.065) / 0.065);
  // ---- cross-fade
  o.fade += dt;
  const span = row.mode === 'go' && (o.from.th < -0.4 || o.from.tr) ? 0.3 : row.mode === 'lunge' || row.mode === 'air' || row.mode === 'throw' ? 0.05 : 0.12;
  if (o.fade < span) {
    const f = smooth(o.fade / span);
    if (!o.shown) o.shown = blank();
    for (const key of KEYS) o.shown[key] = lerp(o.from[key], p[key], f);
  } else if (o.shown) Object.assign(o.shown, p);
  else o.shown = { ...p };
  apply(rig, o, o.shown, k);
}

function apply(rig, o, p, k) {
  const { shape: S, tumble, inner, hips, head, eye, brows, lips, tails, skirts, arms, legs, hold } = rig, H = S.hip, middle = (H + S.trunk) * 0.62;
  // th -1 means lying: the middle of the body rests on the ground.
  const lying = p.th < 0 ? -p.th : 0, lift = p.th > 0 ? p.th : -lying * (middle - (rig.id === 'mitar' || rig.id === 'petar' ? 0.32 : 0.25));
  tumble.position.set(0, middle + lift, 0);
  tumble.rotation.set(p.tp, p.ty, p.tr, 'YXZ');
  inner.position.y = -middle;
  const s = p.sq * o.sq, wide = 1 / Math.sqrt(s);
  rig.root.scale.set(rig.size * wide, rig.size * s, rig.size * wide);
  hips.position.set(p.x, H + p.y, p.z);
  E.set(p.pitch, p.yaw, p.roll, 'YXZ');
  hips.quaternion.copy(Q.setFromEuler(E));
  head.rotation.set(p.hp, p.hy, p.hr, 'YXZ');
  eye.scale.y = clamp(p.lid, 0.07, 1.3);
  brows.forEach((o2, i) => {
    const d2 = i ? 1 : -1;
    o2.position.y = 0.385 + 0.04 * p.brow - 0.03 * (1 - Math.min(1, p.lid));
    o2.rotation.z = -d2 * 0.42 * p.brow - d2 * 0.06;
  });
  lips.scale.set(1 + 0.15 * p.mouth, clamp(0.12 + p.mouth, 0.1, 1.7), 1);
  if (rig.front && tails[0]) {
    // moustache and beard follow the mouth
    tails[0].rotation.x = 0.16 * p.mouth + 0.05 * Math.sin(k * 3 + o.seed) + 0.5 * o.swayX;
    tails[0].position.y = (rig.id === 'mitar' ? 0.12 : 0.135) + (rig.id === 'mitar' ? -0.05 : 0.035) * Math.min(1.2, p.mouth);
    tails[0].rotation.z = 0.25 * o.swayZ;
  } else tails.forEach((t, i) => {
    const run = 0.75 * o.run + 0.18 * o.pace;
    t.rotation.set((i ? 0.32 : 1) * (run + 1.5 * Math.max(0, -o.swayX)) - (i ? 0 : p.hp * 0.7) + 0.12 * Math.sin(k * 7 - i * 1.1 + o.cycle * 12) * (0.3 + o.pace), 0, (i ? 0.5 : 1) * (o.swayZ * 1.6 + 0.16 * Math.sin(o.cycle * TAU - i * 0.9) * o.pace));
  });
  const crouch = clamp((H + p.y) / H, 0.35, 1.15);
  skirts.forEach((sk, i) => {
    sk.position.copy(hips.position);
    sk.position.y += 0.02;
    sk.scale.set(1, crouch, 1 + 0.22 * Math.max(Math.abs(p.frz), Math.abs(p.flz)) * (i ? 2 : 1));
    sk.rotation.set(p.pitch * 0.3 + (i ? 1 : 0.55) * (0.16 * o.run + 0.5 * o.swayX * -1 + 0.06 * Math.sin(o.cycle * TAU * 2) * o.pace), p.yaw * (i ? 0.4 : 0.8), p.roll * 0.5 - (i ? 0.75 : 0.4) * o.swayZ + 0.05 * Math.sin(o.cycle * TAU - i) * o.pace);
  });
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1, h = i ? 'l' : 'r', L = legs[i], R = arms[i];
    // leg
    a.set(p.x + side * S.stance * 0.82, H + p.y - 0.02, p.z);
    b.set(side * (S.stance + p['f' + h + 'x']), 0.085 + p['f' + h + 'y'], p['f' + h + 'z']);
    pole.set(side * 0.16, 0, 1);
    bend(a, b, H * 0.5, H * 0.46, c);
    if (L.thigh) stretch(L.thigh, a, c);
    stretch(L.shin, c, b);
    L.foot.position.copy(b);
    L.foot.rotation.set(p['f' + h + 'p'], side * 0.16, 0, 'YXZ');
    // arm
    a.set(side * S.shoulder, S.trunk * 0.84, 0).applyQuaternion(Q).add(hips.position);
    b.set(side * (S.shoulder + p[h + 'x']), S.trunk * 0.84 + p[h + 'y'], p[h + 'z']).applyQuaternion(Q).add(hips.position);
    pole.set(side * 0.75, -0.45, -0.7).applyQuaternion(Q);
    bend(a, b, S.arm, S.arm, c);
    stretch(R.upper, a, c);
    stretch(R.fore, c, b);
    R.hand.position.copy(b);
    R.hand.quaternion.copy(R.fore.quaternion);
    const grip = i ? hold.left : hold.grip;
    grip.position.copy(b);
    E.set(p.ta, p.tb, p.tc, 'YXZ');
    grip.quaternion.setFromEuler(E).premultiply(Q);
  }
  // Faces redden and freeze
  if (Math.abs(o.heat - p.heat) > 0.08) {
    o.heat = p.heat;
    rig.skin?.(p.heat);
  }
}
