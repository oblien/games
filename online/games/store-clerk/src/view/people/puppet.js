// How everybody moves. Every limb has a wish and a spring carries it there, so motion overshoots and settles like a soft toy (the idea and
// the numbers of the original game, L950 and L1359-1449 there). Pure: position, speed, state, act, hold, wind and work go in, spring values come out.
//
// Hands are places in the space of the body (metres, x above 0 is the left hand), so a pose reads like a drawing: "both hands on the box".
import { ACT, CS, FX, HOLD, NS } from '../../protocol.js';
import { NPC, isShopper } from '../../data/people.js';
import { THING } from '../../data/goods.js';
import { C, CHANNELS } from './rig.js';

const { sin, cos, abs, min, max, PI } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;
const wrap = (a) => a - PI * 2 * Math.floor((a + PI) / (PI * 2));

/** What the eyes look like besides the lids */
export const EYES = { OPEN: 0, HAPPY: 1, CROSSED: 2, DIZZY: 3, SLEEP: 4, STAR: 5 };

// stiffness and damping of every spring
const K = new Float32Array(CHANNELS).fill(260), D = new Float32Array(CHANNELS).fill(17);
const spring = (list, k, d) => list.forEach((c) => ((K[c] = k), (D[c] = d)));
spring([C.LEAN, C.TWIST, C.SWAY], 200, 15);
spring([C.HX, C.HZ], 160, 10);
spring([C.HY], 110, 13);
spring([C.LIFT, C.PUSH], 300, 18);
spring([C.TIP, C.ROLL], 130, 12);
spring([C.SQ], 330, 13);
spring([C.SIZE], 90, 6);
spring([C.HOP], 230, 11);
spring([C.HATX, C.HATZ], 150, 8);
spring([C.AUXX, C.AUXZ], 80, 5);
spring([C.HANDL, C.HANDR], 420, 22);
spring([C.LID_L, C.LID_R], 700, 48);
spring([C.BROW_A, C.BROW_Y], 320, 20);
spring([C.OPEN, C.CURVE, C.WIDE], 380, 24);
spring([C.PX, C.PY, C.PUPIL, C.BLUSH], 260, 28);
const LIMBS = [C.LX, C.LY, C.LZ, C.RX, C.RY, C.RZ, C.LEG_LX, C.LEG_LZ, C.LEG_RX, C.LEG_RZ, C.HX, C.HY, C.HZ];

/** Seconds an act plays. 0: as long as the state says so */
export const ACT_TIME = { [ACT.SHOVE]: 0.34, [ACT.SLAP]: 0.32, [ACT.THROW]: 0.42, [ACT.CATCH]: 0.45, [ACT.PLACE]: 0.34, [ACT.SCAN]: 0.32, [ACT.MOP]: 0, [ACT.SORRY]: 0, [ACT.FIVE]: 0.55, [ACT.DANCE]: 0, [ACT.POINT]: 0, [ACT.CHEER]: 0, [ACT.SCRATCH]: 0, [ACT.SNEEZE]: 0, [ACT.WAVE]: 0 };
/** Beat of the shift music, so that dancing fits */
const BEAT = (112 / 60) * PI;

export class Puppet {
  constructor(seed = 0) {
    this.x = new Float32Array(CHANNELS);
    this.v = new Float32Array(CHANNELS);
    this.T = new Float32Array(CHANNELS);
    this.seed = seed;
    /** where it is drawn */
    this.place = { x: 0, y: 0, z: 0, yaw: 0 };
    this.fresh = true;
    this.kind = -1;
    this.clear();
  }
  clear() {
    Object.assign(this, { t: (this.seed * 1.7) % 10, st: -1, stAge: 0, was: -1, act: 0, actAge: 0, rowAct: 0, phase: this.seed * 2.1, speed: 0, fast: 0, vx: 0, vz: 0, px: 0, pz: 0, turn: 0, skid: 0, blink: 1 + (this.seed % 3), look: 0, lookY: 0, lookX: 0, lookFor: 0, dizzy: 0, flash: 0, eyes: 0, onBack: 1, limp: 1, snap: 1, spin: 0, fidget: 3 + (this.seed % 5), fidgetK: 0, fidgetT: 0, landed: 0, air: 0, puffed: 0, heat: 0, laughT: 0, steps: 0, hold: 0 });
    this.x.fill(0), this.v.fill(0);
    this.neutral(this.x);
    this.fresh = true;
  }
  neutral(T) {
    T.fill(0);
    T[C.LX] = 0.31, T[C.LY] = 0.4, T[C.LZ] = 0.04, T[C.RX] = -0.31, T[C.RY] = 0.4, T[C.RZ] = 0.04;
    T[C.PUPIL] = 1, T[C.WIDE] = 0.3, T[C.CURVE] = 0.35;
  }
  /** Push a spring: a hit, a landing, a hop of the hat */
  kick(channel, speed) {
    this.v[channel] += speed;
  }
  /** Start a short action now, also when the same one is still running */
  start(act) {
    if (this.act === act && this.actAge < 0.14) return;
    this.act = act;
    this.actAge = 0;
  }
  /** One frame. row: a clerk or npc of the model. env: see crowd in index.js { me, wind, till, target, dance, deck, hold } */
  update(dt, row, env, clerk) {
    if (!(dt > 0)) dt = 0;
    const T = this.T, p = this;
    p.t += dt;
    // speed from the picture itself, so prediction, interpolation and the puppet show all look the same
    if (p.fresh || abs(row.x - p.px) + abs(row.z - p.pz) > 2.5) (p.px = row.x), (p.pz = row.z), (p.vx = p.vz = 0);
    if (dt > 0.0005) {
      const k = 1 - Math.exp(-14 * dt);
      p.vx += ((row.x - p.px) / dt - p.vx) * k;
      p.vz += ((row.z - p.pz) / dt - p.vz) * k;
      p.px = row.x, p.pz = row.z;
    }
    const hs = Math.hypot(p.vx, p.vz), slowing = dt > 0 ? (p.speed - hs) / dt : 0;
    if (slowing > 11 && p.speed > 2.6 && p.skid <= 0 && p.st === 0) p.skid = 0.26;
    p.skid -= dt;
    p.speed = hs;
    const yaw = row.yaw, d = wrap(yaw - p.place.yaw);
    p.turn += ((dt > 0 ? d / dt : 0) - p.turn) * min(1, dt * 10);
    if (row.st !== p.st) {
      p.was = p.st;
      p.st = row.st;
      p.stAge = 0;
      if (!p.fresh) p.changed(row, clerk, d);
    } else p.stAge += dt;
    const rowAct = clerk ? row.act : 0;
    if (rowAct !== p.rowAct) {
      p.rowAct = rowAct;
      if (rowAct) p.start(rowAct);
    }
    p.actAge += dt;
    if (p.act && (ACT_TIME[p.act] ? p.actAge > ACT_TIME[p.act] : p.rowAct !== p.act && p.actAge > 0.25)) p.act = 0;
    p.dizzy = max(0, p.dizzy - dt);
    p.flash = max(0, p.flash - dt * 5);
    p.heat += ((!clerk && isShopper(row.kind) && (row.st === NS.RAGE || row.mood < 1) ? 1 : 0) - p.heat) * min(1, dt * 3);
    p.phase += (hs * dt * PI) / (p.kind === NPC.BOSS || p.kind === NPC.INSPECTOR ? 0.3 : 0.44);

    p.neutral(T);
    p.limp = 1, p.snap = 1, p.eyes = EYES.OPEN;
    p.eyesAt(dt, row, env);
    if (clerk) clerkPose(p, T, row, env, dt);
    else if (row.kind === NPC.BOSS || row.kind === NPC.INSPECTOR) bossPose(p, T, row, env, dt);
    else if (row.kind === NPC.GOAT || row.kind === NPC.RACCOON) beastPose(p, T, row, env, dt);
    else if (row.kind === NPC.GOOSE) goosePose(p, T, row, env, dt);
    else shopperPose(p, T, row, env, dt);
    // blinking
    p.blink -= dt;
    if (p.blink < 0) p.blink = 1.6 + ((p.t * 7.3 + p.seed) % 3);
    if (p.blink < 0.11 && p.eyes === EYES.OPEN) (T[C.LID_L] = 1), (T[C.LID_R] = 1);

    if (p.fresh) (p.x.set(T), p.v.fill(0)), (p.fresh = false);
    else p.springs(dt);
    p.keepOut();
    Object.assign(p.place, { x: row.x, y: row.y, z: row.z, yaw: yaw + p.spin });
  }
  /** State changes that need a push */
  changed(row, clerk, d) {
    const p = this, low = clerk ? CS : NS, forward = p.vx * sin(row.yaw) + p.vz * cos(row.yaw);
    void d;
    if (row.st === low.DOWN) {
      const air = p.was === low.FLY;
      p.x[C.TIP] = wrap(p.x[C.TIP]);
      p.onBack = air ? (p.x[C.TIP] < 0 ? 1 : -1) : p.was === low.SLIP || forward < 0.3 ? 1 : -1;
      p.kick(C.SQ, air ? -7.5 : -4), p.kick(C.HOP, 3.2), p.kick(C.HATZ, 6);
      p.dizzy = 1.2;
    } else if (row.st === low.SLIP) p.kick(C.HOP, 3.6), p.kick(C.HATX, 5), (p.onBack = 1), (p.landed = 0);
    else if (row.st === low.FLY) (p.onBack = 1), p.kick(C.SQ, 3), p.kick(C.HOP, 2.2);
    else if (row.st === low.STUMBLE) p.kick(C.SQ, -2.4), p.kick(C.HOP, 2.4), p.kick(C.LEAN, forward > 0 ? 7 : -7), (p.flash = 0.8);
    else if (p.was === low.DOWN || p.was === low.SLIP) p.kick(C.SQ, 2.6), p.kick(C.LIFT, 1.2), (p.x[C.TIP] = wrap(p.x[C.TIP]));
    else if (p.was === low.FLY || p.was === low.CARRIED) p.kick(C.SQ, -5), (p.x[C.TIP] = wrap(p.x[C.TIP]));
    if (clerk && row.st === CS.ENTER) p.kick(C.SQ, 2);
  }
  /** Eyes and head follow what flies past, else look around */
  eyesAt(dt, row, env) {
    const p = this, T = p.T, at = env?.target;
    p.lookFor -= dt;
    let hy = 0, hx = 0, px = 0, py = 0;
    if (at) {
      const side = wrap(Math.atan2(at.x - row.x, at.z - row.z) - row.yaw), up = clamp((at.y - row.y - 1) * 0.5, -0.6, 0.7);
      hy = clamp(side, -1.15, 1.15), hx = -up * 0.7;
      px = clamp((side - hy * 0.7) * 1.6, -1, 1), py = clamp(up * 1.6, -1, 1);
    } else {
      if (p.lookFor <= 0) {
        const r = abs(sin(p.t * 12.9 + p.seed * 78.2)) * 43.7, k = r - Math.floor(r);
        p.lookFor = 1 + k * 2.2;
        p.lookY = k < 0.45 ? 0 : (k - 0.72) * 3.2;
        p.lookX = k > 0.8 ? 0.8 : 0;
      }
      if (p.speed < 0.4) hy = p.lookY * 0.8;
      px = clamp(p.lookY * 1.1, -1, 1) * (p.speed < 0.4 ? 1 : 0.3), py = p.lookX * 0.4;
    }
    T[C.HY] = hy, T[C.HX] = hx, T[C.PX] = px, T[C.PY] = py;
  }
  springs(dt) {
    const { x, v, T } = this, n = max(1, Math.ceil(dt / 0.0171)), h = dt / n;
    if (!h) return;
    const limp = this.limp, snap = this.snap;
    for (let i = 0; i < CHANNELS; i++) {
      let k = K[i], d = D[i];
      if (limp !== 1 && LIMBS.includes(i)) (k *= limp), (d *= 0.35 + 0.65 * limp);
      else if (snap !== 1 && i <= C.TWIST) (k *= snap), (d *= Math.sqrt(snap));
      let a = x[i], b = v[i];
      for (let j = 0; j < n; j++) {
        b += ((T[i] - a) * k - b * d) * h;
        a += b * h;
      }
      // Nothing may ever poison the picture, whatever came in
      x[i] = a > -60 && a < 60 ? a : T[i];
      v[i] = b > -900 && b < 900 ? b : 0;
    }
  }
  /** Hands never go through the belly or the head */
  keepOut() {
    const x = this.x;
    for (const i of [C.LX, C.RX]) {
      const y = x[i + 1], need = y < 0.3 ? 0.24 : y < 0.7 ? 0.27 : y < 1.27 ? 0.33 : 0;
      const r = Math.hypot(x[i], x[i + 2]);
      if (need && r < need && r > 0.001) (x[i] *= need / r), (x[i + 2] *= need / r);
    }
  }
}

const hands = (T, lx, ly, lz, rx, ry, rz) => ((T[C.LX] = lx), (T[C.LY] = ly), (T[C.LZ] = lz), (T[C.RX] = rx), (T[C.RY] = ry), (T[C.RZ] = rz));
const both = (T, x, y, z) => hands(T, x, y, z, -x, y, z);
const right = (T, x, y, z) => ((T[C.RX] = x), (T[C.RY] = y), (T[C.RZ] = z));
const left = (T, x, y, z) => ((T[C.LX] = x), (T[C.LY] = y), (T[C.LZ] = z));
const legs = (T, lx, rx, lz = 0, rz = lz) => ((T[C.LEG_LX] = lx), (T[C.LEG_RX] = rx), (T[C.LEG_LZ] = lz), (T[C.LEG_RZ] = rz));
/** lids 0 open to 1 closed, brow above 0 angry, below 0 worried, curve 1 smile to -1 sad */
function face(T, lids, brow, browY, open, curve, wide = 0.3) {
  T[C.LID_L] = T[C.LID_R] = lids;
  T[C.BROW_A] = brow, T[C.BROW_Y] = browY, T[C.OPEN] = open, T[C.CURVE] = curve, T[C.WIDE] = wide;
}

/** Walking for everybody on two legs. energy: how much the body bounces */
function stride(p, T, energy = 1) {
  const hs = p.speed, run = min(1, hs / 2), fast = clamp((hs - 3) / 2, 0, 1), s = sin(p.phase) * run;
  legs(T, s * 0.95, -s * 0.95);
  T[C.LIFT] = abs(sin(p.phase)) * run * 0.075 * energy;
  T[C.SWAY] = s * 0.1 * energy - clamp(p.turn * 0.035, -0.22, 0.22) * run;
  T[C.TWIST] = -s * 0.16;
  hands(T, 0.31, 0.41 + run * 0.06 + max(0, s) * 0.12, 0.04 + s * 0.32, -0.31, 0.41 + run * 0.06 + max(0, -s) * 0.12, 0.04 - s * 0.32);
  T[C.LEAN] = run * 0.1 + fast * 0.13;
  T[C.HX] += -T[C.LEAN] * 0.5 + abs(sin(p.phase)) * run * 0.07;
  T[C.HATX] = -run * 0.07 - fast * 0.1;
  if (hs < 0.35) {
    T[C.SQ] = sin(p.t * 2.6) * 0.016;
    T[C.SWAY] = sin(p.t * 0.9 + p.seed) * 0.025;
  }
  if (p.skid > 0) {
    legs(T, -0.75, -0.5, 0.12);
    T[C.LEAN] = -0.36, T[C.LIFT] = -0.03, T[C.TWIST] = 0.35;
    hands(T, 0.5, 0.75, -0.12, -0.5, 0.82, 0.1);
  }
  return s;
}

function flail(p, T, speed = 24, size = 1) {
  const a = p.t * speed;
  hands(T, 0.42 + sin(a) * 0.08, 0.95 + sin(a * 0.9) * 0.28 * size, cos(a) * 0.3 * size, -0.42 - sin(a + 1) * 0.08, 0.95 + sin(a * 0.9 + 2) * 0.28 * size, cos(a + 2) * 0.3 * size);
}

/** Lying, flying, slipping, stumbling and being carried look the same for clerks and shoppers. @returns true when it took over */
function forced(p, T, st, S, row, env, dt) {
  const age = p.stAge;
  if (st === S.FLY) {
    // a starfish that turns somersaults
    const spin = (row.fx & FX.HEN ? 7 : 9.5) * dt;
    p.x[C.TIP] += spin, p.v[C.TIP] = 0, T[C.TIP] = p.x[C.TIP];
    const w = sin(p.t * 30) * 0.05;
    hands(T, 0.58, 1.02 + w, 0.02, -0.58, 1.02 - w, 0.02);
    legs(T, w * 2, -w * 2, 0.95);
    face(T, -0.35, -0.5, 0.18, 1, 0, 0.32);
    T[C.PUPIL] = 0.62, T[C.HX] = -0.25;
    p.air = 1;
    return true;
  }
  if (st === S.CARRIED) {
    const k = 1 + (env?.mash ? 0.5 : 0);
    T[C.TIP] = -1.5;
    flail(p, T, 21, 1.1);
    legs(T, sin(p.t * 24) * 1.0 * k - 0.4, -sin(p.t * 24) * 1.0 * k - 0.4, 0.15);
    T[C.SWAY] = sin(p.t * 17) * 0.14, T[C.TWIST] = sin(p.t * 13) * 0.2;
    T[C.HX] = -0.35, T[C.HY] = sin(p.t * 9) * 0.6;
    face(T, -0.25, sin(p.t * 3) > 0 ? 0.7 : -0.6, 0.12, 0.75 + sin(p.t * 19) * 0.25, 0, 0.3);
    T[C.PUPIL] = 0.75;
    return true;
  }
  if (st === S.SLIP) {
    // three beats: surprise, both feet in the air, flat
    if (age < 0.13) {
      T[C.TIP] = -0.42, legs(T, -1.5, -1.0, 0.2), flail(p, T, 40, 1), (T[C.LIFT] = 0.12);
      face(T, -0.45, -0.7, 0.24, 0.85, 0, 0.2), (T[C.PUPIL] = 0.6);
    } else if (age < 0.42) {
      T[C.TIP] = -1.38, T[C.LIFT] = 0.62, legs(T, -0.7, -0.35, 0.35);
      hands(T, 0.5, 1.12, 0.1, -0.5, 1.12, 0.1);
      face(T, -0.5, -0.8, 0.28, 0.5, 0, 0.14), (T[C.PUPIL] = 0.5);
    } else {
      if (!p.landed) (p.landed = 1), p.kick(C.SQ, -9), p.kick(C.HOP, 3);
      lying(p, T, 1, age - 0.42);
    }
    return true;
  }
  if (st === S.DOWN) {
    lying(p, T, p.onBack, age);
    return true;
  }
  if (st === S.STUMBLE) {
    const a = p.t * 21;
    hands(T, 0.5, 0.88 + sin(a) * 0.24, cos(a) * 0.36, -0.5, 0.88 + sin(a + 2.6) * 0.24, cos(a + 2.6) * 0.36);
    legs(T, sin(p.t * 19) * 0.75, -sin(p.t * 19) * 0.75, 0.16);
    T[C.LEAN] = -0.26 + sin(p.t * 9) * 0.2, T[C.SWAY] = sin(p.t * 11) * 0.26, T[C.LIFT] = 0.02;
    T[C.HX] = -0.15, T[C.HZ] = sin(p.t * 13) * 0.22;
    face(T, -0.3, -0.6, 0.2, 0.55, -0.3, 0.2);
    T[C.PUPIL] = 0.65;
    return true;
  }
  return false;
}
/** back: 1 on the back, -1 on the belly */
function lying(p, T, back, age) {
  const f = max(0, 1 - age * 1.4), twitch = max(0, sin(p.t * 2.2 + p.seed)) ** 12 * 0.5;
  T[C.TIP] = -1.57 * back;
  p.limp = 0.34;
  hands(T, 0.56, 0.86 + sin(p.t * 25) * 0.18 * f, back * -0.06, -0.52, 0.7 + sin(p.t * 25 + 2) * 0.18 * f + twitch * 0.2, back * -0.06);
  legs(T, back * -0.12 - f * 0.4 - twitch, back * -0.05 - f * 0.25, 0.42, 0.3);
  T[C.HZ] = 0.28 * sin(p.seed * 9), T[C.HX] = back > 0 ? 0.12 : -0.35;
  T[C.SQ] = sin(p.t * 3.2) * 0.02;
  p.eyes = age < 0.35 ? EYES.CROSSED : EYES.DIZZY;
  face(T, 0, -0.3, 0.1, 0.32, -0.35, 0.22);
}

/** Hands and body for what somebody carries. it: { k, w, h, d, mass, two } */
function carry(p, T, k, it, s) {
  const run = min(1, p.speed / 2);
  if (k === THING.MOP) {
    const w = p.t * 10.5, reach = p.act === ACT.MOP || p.working ? 1 : 0.35;
    hands(T, 0.06 + sin(w) * 0.13 * reach, 0.44, 0.44, -0.12 + sin(w) * 0.05 * reach, 0.74, 0.3);
    T[C.LEAN] = 0.16 + 0.14 * reach, T[C.TWIST] = sin(w) * 0.22 * reach, T[C.SWAY] += sin(w) * 0.06 * reach;
    if (reach === 1) face(T, 0.1, 0.25, 0.05, 0.05, 0.5, 0.24), (T[C.PY] = -0.6), (T[C.HX] = 0.25);
    return;
  }
  if (k === THING.BOX || it.mass >= 0.75) {
    // heavy: hug it, lean back, waddle, make a face
    const wob = sin(p.phase) * run, w = it.w / 2 + 0.05, big = k === THING.BOX;
    const y = big ? 0.62 : 0.66, z = 0.27 + it.d / 2;
    both(T, w, y + abs(wob) * 0.04, z - 0.04);
    T[C.LEAN] = -0.15 + sin(p.phase * 0.5) * 0.04, T[C.SWAY] = wob * 0.17;
    legs(T, T[C.LEG_LX] * 0.8, T[C.LEG_RX] * 0.8, 0.14);
    if (it.two) (T[C.HZ] = 0.34), (T[C.HY] = 0.35), (T[C.LEAN] = -0.2), (T[C.SWAY] += sin(p.t * 5) * 0.05);
    if (big) face(T, 0.22, 0.45, -0.02, 0.22, -0.25, 0.34), (T[C.LID_R] = 0.5);
    else face(T, 0.1, 0.3, 0, 0.1, 0.1, 0.3);
    return;
  }
  // light: up beside the head like a waiter
  right(T, -(0.29 + it.w * 0.42), 0.98 + abs(s) * 0.03, 0.1);
  T[C.SWAY] += -0.05;
  face(T, 0, 0, 0.06, 0.12, 0.75, 0.26);
}
function carryPerson(p, T) {
  const s = sin(p.phase) * min(1, p.speed / 2);
  both(T, 0.27, 1.36, 0.02);
  T[C.SWAY] = s * 0.14 + sin(p.t * 6) * 0.05, T[C.LEAN] = -0.04 + sin(p.t * 4.6) * 0.05;
  legs(T, T[C.LEG_LX], T[C.LEG_RX], 0.22);
  T[C.LIFT] -= 0.03;
  face(T, 0.18, 0.7, -0.03, 0.4, -0.1, 0.36);
}
function windUp(p, T, w, two) {
  const shake = w > 0.95 ? sin(p.t * 60) * 0.015 : 0;
  if (two) {
    both(T, 0.24, 1.22 + w * 0.12, -0.06 - w * 0.2 + shake);
    T[C.LEAN] = -0.12 - 0.2 * w;
  } else {
    right(T, -0.4 - w * 0.06, 0.98 + w * 0.16, -0.12 - w * 0.34 + shake);
    left(T, 0.2, 0.82, 0.46);
    T[C.TWIST] = -0.3 - w * 0.5, T[C.LEAN] = -0.06 - 0.2 * w;
    T[C.HY] += 0.3 + w * 0.4;
  }
  legs(T, -0.35 - w * 0.75, 0.2 + w * 0.12, 0.05, 0.16);
  T[C.LIFT] = 0.015;
  face(T, 0.05, 0.6, 0, 0.12, 0.55, 0.2);
  T[C.LID_R] = 0.7 * min(1, w * 3), T[C.PUPIL] = 0.9;
}
function emoteFace(T, happy) {
  if (happy) face(T, 0, -0.1, 0.16, 0.7, 0.9, 0.36);
}

/** Dances: 0 pump, 1 twist, 2 chicken */
function dance(p, T, style) {
  const b = p.t * BEAT, s = sin(b), q = sin(b * 2);
  T[C.LIFT] = abs(s) * 0.11, T[C.SQ] = -abs(cos(b)) * 0.06;
  if (style === 0) {
    hands(T, 0.36, s > 0 ? 1.38 : 0.5, 0.12, -0.36, s > 0 ? 0.5 : 1.38, 0.12);
    T[C.SWAY] = s * 0.24, legs(T, s * 0.35, -s * 0.35, 0.2), (T[C.HZ] = -s * 0.25);
  } else if (style === 1) {
    both(T, 0.34, 0.66, 0.24);
    T[C.LX] += s * 0.12, T[C.RX] += s * 0.12;
    T[C.TWIST] = s * 0.8, T[C.HY] = -s * 0.6, legs(T, q * 0.3, -q * 0.3, 0.15), (T[C.SWAY] = q * 0.06);
  } else {
    both(T, 0.42 + abs(q) * 0.12, 0.62 + q * 0.08, 0.0);
    T[C.LEAN] = 0.2 + q * 0.14, T[C.HX] = -0.2 - q * 0.25, legs(T, s * 0.6, -s * 0.6, 0.2);
  }
  p.eyes = EYES.HAPPY;
  face(T, 0, 0, 0.12, 0.45, 1, 0.34);
}

function clerkPose(p, T, c, env, dt) {
  const hen = !!(c.fx & FX.HEN), hold = c.hold, k = hold?.k ?? -1, it = env.hold;
  p.working = false;
  if (forced(p, T, c.st, CS, c, env, dt)) return;
  let s = stride(p, T, hen ? 1.5 : 1);
  p.spin = 0;
  const wind = env.wind ?? c.wind;
  // calm and content, a bit wild when fast
  face(T, 0.02, 0, 0.04, 0, 0.55, 0.26);
  if (p.speed > 3.4) face(T, -0.05, -0.15, 0.12, 0.35, 0.7, 0.28);
  if (p.dizzy > 0 && c.st === CS.WALK && !hold) (T[C.HZ] = sin(p.t * 16) * 0.3 * min(1, p.dizzy)), face(T, 0.3, -0.4, 0.05, 0.15, -0.3, 0.2);
  if (c.st === CS.TUG) {
    both(T, 0.09, 0.66, 0.56);
    T[C.LEAN] = -0.5 + sin(p.t * 19) * 0.1, T[C.PUSH] = -0.06 + sin(p.t * 19) * 0.04;
    legs(T, -0.75, -0.45, 0.24);
    face(T, 0.25, 0.9, -0.04, 0.45, -0.6, 0.38);
    return;
  }
  if (c.st === CS.BIG || k === HOLD.BIG) {
    both(T, 0.3, 0.5 + abs(sin(p.phase)) * 0.03, 0.42);
    T[C.LEAN] = -0.22, T[C.LIFT] -= 0.04, legs(T, T[C.LEG_LX] * 0.8, T[C.LEG_RX] * 0.8, 0.3);
    T[C.SWAY] = sin(p.phase) * min(1, p.speed) * 0.12 + sin(p.t * 7) * 0.02;
    face(T, 0.2, 0.75, -0.04, 0.35, -0.5, 0.36);
    return;
  }
  if (c.st === CS.RIDE) {
    const f = min(1, p.speed / 3);
    legs(T, -1.35, -1.25, 0.16);
    T[C.LIFT] = 0.3, T[C.LEAN] = -0.12 - f * 0.14, T[C.SWAY] = sin(p.t * 9) * 0.05 * f - clamp(p.turn * 0.12, -0.35, 0.35);
    if (hold) carry(p, T, k, it, 0);
    else if (f > 0.3) hands(T, 0.4, 1.3 + sin(p.t * 16) * 0.05, 0.05, -0.4, 1.3 + cos(p.t * 16) * 0.05, 0.05), emoteFace(T, true);
    else both(T, 0.3, 0.52, 0.24);
    return;
  }
  if (c.st === CS.NAP) {
    // sat down and dozed off
    T[C.LIFT] = -0.2, legs(T, -1.45, -1.35, 0.22);
    both(T, 0.2, 0.3, 0.2);
    const n = sin(p.t * 1.5);
    T[C.LEAN] = 0.1 + n * 0.05, T[C.HX] = 0.42 + n * 0.1, T[C.HZ] = 0.25, T[C.HY] = 0, T[C.SQ] = n * 0.035;
    T[C.HATX] = 0.3;
    p.eyes = EYES.SLEEP;
    face(T, 0, -0.2, -0.02, 0.18 + n * 0.12, 0, 0.12);
    return;
  }
  if (c.st === CS.ENTER) {
    if (row_y(c) > 0.15) flail(p, T, 26, 1), legs(T, 0.5, -0.5, 0.4), face(T, -0.4, -0.6, 0.2, 1, 0, 0.3), (T[C.PUPIL] = 0.6);
    else both(T, 0.38, 1.34, 0.05), emoteFace(T, true);
    return;
  }
  if (c.fx & FX.JITTER) {
    T[C.SWAY] += sin(p.t * 47) * 0.05, T[C.LIFT] += abs(sin(p.t * 31)) * 0.03, T[C.PUPIL] = 0.45;
    face(T, -0.5, 0.1, 0.2, 0.3, 0.2, 0.4);
  }
  // what the hands hold
  if (k === HOLD.CLERK || k === HOLD.NPC) carryPerson(p, T);
  else if (k === HOLD.CART) {
    both(T, 0.2, 0.7, 0.44);
    T[C.LEAN] = 0.16 + min(1, p.speed / 5) * 0.2, T[C.HX] = -0.2;
    if (p.speed > 3.5) emoteFace(T, true);
  } else if (hold) {
    p.working = c.work > 0;
    if (wind > 0.02 && k !== THING.MOP) windUp(p, T, wind, it.mass >= 0.75 || k === THING.BOX);
    else carry(p, T, k, it, s);
  } else if (c.work > 0.01 && !p.act) {
    // heaving a shelf, holding a valve
    const a = p.t * 13;
    both(T, 0.24, 0.42 + sin(a) * 0.05, 0.46);
    T[C.LEAN] = 0.5 + sin(a) * 0.07, T[C.LIFT] = -0.05, legs(T, 0.75, -0.25, 0.14);
    T[C.HX] = -0.35 + sin(a * 2) * 0.03;
    face(T, 0.35, 0.95, -0.05, 0.4, -0.7, 0.4);
  } else if (env.till && p.speed < 0.5 && !p.act) {
    // at the till: hands on the belt, nodding along with it
    both(T, 0.2, 0.62, 0.38);
    T[C.HX] = 0.12, T[C.PY] = -0.5, T[C.SWAY] = sin(p.t * 2.4) * 0.05, T[C.LIFT] = abs(sin(p.t * 2.4)) * 0.015;
  } else if (hen && p.speed > 0.8) {
    const w = sin(p.t * 25);
    both(T, 0.62, 0.72 + w * 0.3, -0.05);
    T[C.SWAY] = sin(p.phase) * 0.17, T[C.LIFT] += abs(sin(p.phase)) * 0.06;
  } else if (p.speed < 0.3 && !p.act) idle(p, T, dt);
  if (env.sticky && p.speed > 0.3) (T[C.LEAN] = 0.34), face(T, 0.2, 0.5, 0, 0.3, -0.5, 0.3);
  if (p.act) act(p, T, p.act, p.actAge, hen, env);
  void s;
}
const row_y = (c) => c.y ?? 0;

/** Little habits, so that nobody stands like a statue */
function idle(p, T, dt) {
  p.fidget -= dt;
  if (p.fidget < 0) {
    p.fidgetK = (Math.floor(p.t * 3.7) + Math.floor(p.seed)) % 4;
    p.fidgetT = [1.1, 1.3, 1.2, 0.9][p.fidgetK];
    p.fidget = 3.5 + ((p.t * 5.1) % 4);
  }
  if ((p.fidgetT -= dt) <= 0) return;
  if (p.fidgetK === 0) both(T, 0.3, 0.52, 0.02), (T[C.LEG_LX] = -0.25 + max(0, sin(p.t * 16)) * -0.35); // hands on the hips, tapping a foot
  else if (p.fidgetK === 1) left(T, 0.16, 0.7, 0.34), (T[C.HX] = 0.3), (T[C.PY] = -0.8), (T[C.PX] = 0.5); // the watch
  else if (p.fidgetK === 2) both(T, 0.32, 1.32, -0.06), (T[C.SQ] = 0.06), (T[C.LEAN] = -0.1), face(T, 0.85, -0.2, 0.1, 0.75, 0, 0.2); // a yawn
  else both(T, 0.28, 0.44, -0.2), (T[C.LIFT] = abs(sin(p.t * 6)) * 0.03), (T[C.PY] = 0.6); // rocking on the heels
}

function act(p, T, a, age, hen, env) {
  const t = p.t;
  switch (a) {
    case ACT.SHOVE: {
      p.snap = 2.6;
      if (age < 0.07) both(T, 0.22, 0.62, 0.2), (T[C.LEAN] = -0.16);
      else both(T, 0.14, 0.7, 0.68), (T[C.LEAN] = 0.5), (T[C.PUSH] = 0.12), legs(T, 0.8, -0.5, 0.08), (T[C.HANDL] = T[C.HANDR] = 0.35);
      face(T, 0.1, 0.95, 0, 0.55, -0.3, 0.34);
      return;
    }
    case ACT.SLAP: {
      p.snap = 3;
      if (age < 0.09) right(T, -0.6, 0.98, -0.2), (T[C.TWIST] = -0.75);
      else right(T, 0.3, 0.84, 0.56), (T[C.TWIST] = 0.85), (T[C.LEAN] = 0.14);
      left(T, 0.36, 0.5, -0.1);
      T[C.HANDR] = 0.95;
      face(T, 0.12, 0.9, 0, 0.35, 0.3, 0.32);
      return;
    }
    case ACT.THROW: {
      p.snap = 2.2;
      right(T, 0.02, age < 0.1 ? 1.2 : 0.62, 0.62), left(T, 0.4, 0.55, -0.25);
      T[C.TWIST] = 0.7, T[C.LEAN] = 0.42, legs(T, -0.35, 1.1), (T[C.HANDR] = 0.3);
      face(T, -0.1, 0.5, 0.05, 0.75, 0.4, 0.28);
      return;
    }
    case ACT.CATCH: {
      p.snap = 1.8;
      both(T, 0.17, 1.0, 0.42), (T[C.HANDL] = T[C.HANDR] = 0.5);
      T[C.LEAN] = -0.2, T[C.LIFT] = 0.12 * max(0, 1 - age * 3), legs(T, -0.3, 0.3, 0.2);
      emoteFace(T, true);
      return;
    }
    case ACT.PLACE:
      p.snap = 1.5;
      both(T, 0.17, 0.56, 0.52), (T[C.LEAN] = 0.36), (T[C.LIFT] = -0.02);
      face(T, 0.05, 0, 0.08, 0.1, 0.9, 0.28);
      return;
    case ACT.SCAN: {
      const k = min(1, age / 0.26);
      right(T, mix(-0.34, 0.26, k), 0.78, 0.46), left(T, 0.26, 0.6, 0.36);
      T[C.TWIST] = mix(-0.3, 0.35, k), T[C.HX] = 0.16, T[C.PY] = -0.6, T[C.PX] = mix(-0.7, 0.7, k), T[C.LIFT] = sin(k * PI) * 0.03;
      return;
    }
    case ACT.MOP:
      return;
    case ACT.SORRY: {
      const b = 0.5 - 0.5 * cos(min(1, age * 5) * PI) * (age < 0.2 ? 1 : 1) + sin(t * 7) * 0.12;
      both(T, 0.07, 0.62, 0.32);
      T[C.LEAN] = 0.95 * clamp(b, 0, 1.1), T[C.HX] = 0.3, T[C.PUSH] = -0.08;
      face(T, 0, -1, 0.14, 0.3, -0.6, 0.18);
      T[C.PUPIL] = 1.35, T[C.PY] = 0.7;
      return;
    }
    case ACT.FIVE:
      p.snap = 2;
      right(T, -0.12, 1.38, 0.34), (T[C.HANDR] = 0.7), (T[C.LIFT] = 0.16 * sin(min(1, age / 0.5) * PI)), legs(T, 0.6, -0.2);
      T[C.TWIST] = 0.25;
      emoteFace(T, true);
      return;
    case ACT.DANCE:
      if (hen) return dance(p, T, 2);
      return dance(p, T, Math.floor(p.seed) % 2);
    case ACT.POINT:
      right(T, -0.12, 0.86 + sin(t * 9) * 0.015, 0.68), left(T, 0.29, 0.5, 0), (T[C.LEAN] = 0.1), (T[C.TWIST] = 0.2);
      face(T, 0, 0.3, 0.06, 0.6, 0.1, 0.24);
      return;
    case ACT.CHEER:
      hands(T, 0.36, 1.36 + sin(t * 18) * 0.07, 0.06, -0.36, 1.36 + sin(t * 18 + 2) * 0.07, 0.06);
      T[C.LIFT] = abs(sin(t * 9)) * 0.2, legs(T, 0.2, -0.2, 0.25), (T[C.HX] = -0.2);
      p.eyes = EYES.HAPPY;
      face(T, 0, 0, 0.15, 0.95, 1, 0.38);
      return;
    case ACT.SCRATCH:
      right(T, -0.27 + sin(t * 26) * 0.035, 1.24, 0.12), (T[C.HZ] = 0.3), (T[C.HY] = 0.2);
      face(T, 0.05, -0.5, 0.1, 0.1, -0.3, 0.16), (T[C.LID_L] = 0.45), (T[C.PX] = 0.6), (T[C.PY] = 0.8);
      return;
    case ACT.SNEEZE:
      if (age < 0.5) both(T, 0.2, 0.86, 0.3), (T[C.LEAN] = -0.3 - age * 0.3), (T[C.HX] = -0.45), face(T, 0.85, -0.6, 0.15, 0.7, 0, 0.16);
      else (p.snap = 3), both(T, 0.34, 0.6, -0.1), (T[C.LEAN] = 0.75), (T[C.HX] = 0.45), (T[C.LIFT] = 0.06), face(T, 1, 0.6, 0, 0.35, -0.5, 0.3);
      return;
    case ACT.WAVE:
      right(T, -0.42 + sin(t * 15) * 0.14, 1.26, 0.1), (T[C.SWAY] = sin(t * 7.5) * 0.08), (T[C.HANDR] = 0.3);
      emoteFace(T, true);
      return;
    default:
  }
  void env;
}

/** Win, sad and so on for the results screen. Used by portraits, too */
export function pose(p, name) {
  const T = p.T;
  p.neutral(T);
  p.eyes = EYES.OPEN;
  if (name === 'cheer') hands(T, 0.4, 1.34, 0.08, -0.4, 1.3, 0.1), (T[C.LIFT] = 0.05), legs(T, 0.25, -0.3, 0.2), (T[C.SWAY] = -0.08), face(T, 0, 0, 0.15, 0.9, 1, 0.38), (p.eyes = EYES.HAPPY), (T[C.HX] = -0.1);
  else if (name === 'point') right(T, -0.2, 0.86, 0.7), left(T, 0.31, 0.5, 0.02), (T[C.TWIST] = 0.25), (T[C.LEAN] = 0.06), face(T, 0, 0.25, 0.06, 0.55, 0.8, 0.3), (T[C.LID_R] = 0.35);
  else if (name === 'sad') hands(T, 0.27, 0.34, 0.1, -0.27, 0.34, 0.1), (T[C.LEAN] = 0.12), (T[C.HX] = 0.22), (T[C.HZ] = 0.14), face(T, 0.2, -1, 0.1, 0.12, -0.9, 0.24), (T[C.PY] = -0.7), (T[C.PUPIL] = 1.25);
  else hands(T, 0.31, 0.5, 0.0, -0.36, 0.44, 0.1), (T[C.SWAY] = 0.03), face(T, 0, 0, 0.06, 0.16, 0.9, 0.32);
  p.x.set(T);
  p.v.fill(0);
}

// ---------------------------------------------------------------------------------------------- shoppers and thieves

function shopperPose(p, T, n, env, dt) {
  if (forced(p, T, n.st, NS, n, env, dt)) return;
  p.spin = 0;
  if (n.kind === NPC.THIEF) return thiefPose(p, T, n, env);
  const mood = n.mood, calm = mood >= 5 ? 2 : mood >= 3 ? 1 : 0;
  const s = stride(p, T, mood >= 5 ? 1.35 : 0.8), run = min(1, p.speed / 2), busy = n.kind === NPC.HURRY;
  // the basket hangs on the left arm
  left(T, 0.33, 0.5 + abs(s) * 0.02, 0.2);
  if (busy && p.speed > 0.5) (T[C.LEAN] += 0.16), (T[C.LIFT] *= 1.3);
  if (n.kind === NPC.CLUMSY) (T[C.SWAY] *= 1.8), (T[C.LEAN] += 0.12), (T[C.SWAY] += sin(p.t * 3.1) * 0.06);
  if (n.kind === NPC.BIG) both(T, 0.2, 0.72, 0.42), (T[C.LEAN] = 0.08 + run * 0.08);
  // four moods, in the face and in the shoulders
  if (calm === 2) face(T, 0, -0.05, 0.1, mood >= 6 ? 0.25 : 0, 0.95, 0.3), (T[C.BLUSH] = 0.8);
  else if (calm === 1) face(T, 0.42, -0.1, 0.02, 0, -0.1, 0.24), (T[C.HX] += 0.1), (T[C.LEAN] += 0.05), (T[C.PX] *= 1.2);
  else if (mood >= 1) face(T, 0.2, 0.85, -0.03, 0, -0.8, 0.28), (T[C.LEAN] += 0.1), right(T, -0.3, 0.38 + (T[C.RY] - 0.41) * 0.6, T[C.RZ] * 1.2);
  else {
    face(T, 0.1, 1.15, -0.06, 0.55 + sin(p.t * 22) * 0.12, -0.9, 0.36);
    T[C.SWAY] += sin(p.t * 38) * 0.03, T[C.LEAN] += 0.12, T[C.BLUSH] = 1;
    right(T, -0.36, 0.62 + sin(p.t * 24) * 0.05, 0.2);
  }
  const age = p.stAge;
  switch (n.st) {
    case NS.WAIT: // in front of an empty shelf
    case NS.QUEUE: {
      if (n.ask) {
        // EXCUSE ME
        right(T, -0.4 + sin(p.t * 13) * 0.16, 1.28, 0.12), (T[C.HANDR] = 0.3);
        T[C.LIFT] = abs(sin(p.t * 7)) * 0.13, T[C.LEAN] = -0.06;
        face(T, -0.1, calm ? -0.5 : 0.8, 0.12, 0.7 + sin(p.t * 14) * 0.3, 0, 0.28);
      } else if (calm < 2 && p.speed < 0.4) {
        const beat = max(0, sin(p.t * (calm ? 9 : 15)));
        T[C.LEG_RX] = -0.2 - beat * 0.35; // a tapping foot
        right(T, -0.29, 0.52, 0.02);
        if (n.st === NS.QUEUE && sin(p.t * 0.8 + p.seed) > 0.35) (T[C.SWAY] = -0.3), (T[C.HZ] = -0.2), (T[C.HY] = 0.3); // leaning out of the queue
        else if (sin(p.t * 0.6 + p.seed * 2) > 0.7) left(T, 0.2, 0.74, 0.32), (T[C.HX] = 0.3), (T[C.PY] = -0.8);
      }
      return;
    }
    case NS.PAY: {
      const b = sin(p.t * 4.2);
      right(T, -0.12, 0.6 + max(0, b) * 0.14, 0.36 + max(0, b) * 0.16);
      T[C.HX] = 0.08 + max(0, b) * 0.1;
      return;
    }
    case NS.HAPPY: {
      const b = p.t * 11;
      T[C.LIFT] = abs(sin(b * 0.5)) * 0.16, right(T, -0.38, 1.24 + sin(b) * 0.08, 0.1);
      p.eyes = EYES.HAPPY;
      face(T, 0, 0, 0.14, 0.6, 1, 0.34), (T[C.BLUSH] = 1);
      return;
    }
    case NS.STORM: {
      const a = sin(p.phase);
      legs(T, a * 1.15, -a * 1.15), hands(T, 0.33, 0.38 + max(0, a) * 0.2, a * 0.42, -0.33, 0.38 + max(0, -a) * 0.2, -a * 0.42);
      T[C.LEAN] = 0.24, T[C.LIFT] = abs(a) * 0.1, T[C.HX] = -0.1;
      face(T, 0.16, 1.2, -0.05, 0.5, -1, 0.36);
      return;
    }
    case NS.RAGE: {
      const a = p.t * 17;
      hands(T, 0.4, 1.02 + sin(a) * 0.24, 0.24, -0.4, 1.02 - sin(a) * 0.24, 0.24), (T[C.HANDL] = T[C.HANDR] = 0.35);
      T[C.LIFT] = abs(sin(a * 0.5)) * 0.15, T[C.SWAY] = sin(a) * 0.12, legs(T, sin(a) * 0.55, -sin(a) * 0.55, 0.12);
      face(T, 0.05, 1.3, -0.05, 1, -0.6, 0.4), (T[C.PUPIL] = 0.7);
      return;
    }
    case NS.FIGHT: {
      const a = p.t * 23 + p.seed;
      hands(T, 0.16 + sin(a) * 0.1, 0.72, 0.36 + sin(a) * 0.26, -0.16 + sin(a) * 0.1, 0.72, 0.36 - sin(a) * 0.26), (T[C.HANDL] = T[C.HANDR] = 0.45);
      T[C.TWIST] = sin(a) * 0.5, T[C.LEAN] = 0.24, T[C.LIFT] = abs(cos(a * 0.5)) * 0.09, legs(T, 0.4, -0.4, 0.2);
      face(T, 0.2, 1.2, -0.04, 0.6, -0.5, 0.36);
      return;
    }
    case NS.LAUGH: {
      const h = abs(sin(p.t * 15));
      hands(T, 0.17, 0.5, 0.28, -0.14, 0.86, 0.6);
      T[C.LEAN] = -0.18 + sin(p.t * 3) * 0.24, T[C.LIFT] = h * 0.05, T[C.SQ] = -h * 0.07, T[C.HX] = -0.24;
      p.eyes = EYES.HAPPY;
      face(T, 0, 0, 0.16, 0.8 + h * 0.2, 1, 0.38), (T[C.BLUSH] = 1);
      return;
    }
    case NS.POINT:
      right(T, -0.12, 0.88, 0.66);
      return;
    default:
  }
  void age;
}

function thiefPose(p, T, n) {
  const run = min(1, p.speed / 1.6), a = p.phase * 0.62, s = sin(a) * run;
  T[C.BLUSH] = 0;
  if (n.st === NS.STORM || p.speed > 3.6) {
    // off with the loot
    stride(p, T, 1.3);
    right(T, -0.2, 0.9, 0.12), (T[C.LEAN] = 0.34), (T[C.HX] = -0.24);
    face(T, 0.1, 0.8, 0.04, 0.6, 1, 0.42);
    if (sin(p.t * 3) > 0.4) (T[C.HY] = 1), (T[C.PX] = 1);
    return;
  }
  // tiptoe: knees up to the chin, paws in front, one look left, one look right
  legs(T, s * 1.25, -s * 1.25, 0.04);
  T[C.LIFT] = 0.05 + abs(s) * 0.12, T[C.LEAN] = 0.34, T[C.SWAY] = s * 0.12;
  hands(T, 0.19, 0.76 + sin(p.t * 7) * 0.05, 0.36, -0.19, 0.76 + sin(p.t * 7 + 1.6) * 0.05, 0.36);
  T[C.HX] = -0.3, T[C.HY] = clamp(sin(p.t * 1.7) * 1.8, -1, 1), T[C.PX] = clamp(sin(p.t * 1.7) * 3, -1, 1);
  face(T, 0.36, 0.7, 0.06, 0, 1, 0.38);
}

// ---------------------------------------------------------------------------------------------- Mr. Crumb. His own size, his own measures

function bossPose(p, T, n, env, dt) {
  const hs = p.speed, run = min(1, hs / 1.2), s = sin(p.phase) * run, age = p.stAge;
  T[C.PUPIL] = 0.85;
  if (n.st === NS.DOWN || n.st === NS.SLIP || n.st === NS.FLY || n.st === NS.STUMBLE) {
    // on his back like a beetle
    const flat = n.st === NS.DOWN || (n.st === NS.SLIP && age > 0.34);
    if (flat && !p.landed) (p.landed = 1), p.kick(C.SQ, -9);
    if (n.st === NS.SLIP && age < 0.34) (T[C.TIP] = -1.2), (T[C.LIFT] = 0.5), (p.landed = 0);
    else T[C.TIP] = n.st === NS.STUMBLE ? -0.3 : -1.5;
    const a = p.t * 15;
    hands(T, 0.8, 1.05 + sin(a) * 0.2, 0.35, -0.8, 1.05 + cos(a) * 0.2, 0.35);
    legs(T, sin(a) * 1.1 - 0.4, -sin(a) * 1.1 - 0.4, 0.3);
    T[C.ROLL] = flat ? sin(p.t * 5) * 0.16 : 0;
    p.eyes = age < 0.6 ? EYES.CROSSED : EYES.OPEN;
    face(T, -0.3, -0.7, 0.16, 1, 0, 0.3), (T[C.PUPIL] = 0.5);
    return;
  }
  p.landed = 0;
  p.spin = 0;
  legs(T, s * 1.0, -s * 1.0);
  T[C.LIFT] = abs(s) * 0.05, T[C.SWAY] = s * 0.13, T[C.TWIST] = -s * 0.12, T[C.LEAN] = -0.07 + sin(p.t * 2) * 0.01;
  // clipboard on the left arm, pencil in the right hand
  hands(T, 0.36, 0.86 + abs(s) * 0.02, 0.44, -0.44, 0.66 + max(0, -s) * 0.06, 0.1 - s * 0.3);
  T[C.AUXX] = sin(p.phase * 2) * 0.05 * run, T[C.AUXZ] = s * 0.07;
  face(T, 0.3, 0.55, 0.02, 0, -0.5, 0.2);
  T[C.HX] += 0.04;
  if (hs < 0.3) {
    if (sin(p.t * 0.9 + p.seed) > -0.1) right(T, 0.0 + sin(p.t * 19) * 0.05, 0.96, 0.62), (T[C.HX] = 0.32), (T[C.PY] = -0.9); // writes it down
    else (T[C.LEG_RX] = -0.2 - max(0, sin(p.t * 9)) * 0.4), (T[C.HY] = sin(p.t * 1.3) * 0.7);
  }
  if (n.st === NS.POINT) {
    if (age < 0.4) {
      // HARRUMPH: he swells
      T[C.SQ] = 0.09 + sin(p.t * 50) * 0.02, T[C.LEAN] = -0.2, both(T, 0.56, 0.62, 0.05);
      face(T, 0.05, 1.2, 0.06, 0.4, -1, 0.24), (T[C.AUXX] = -0.3), (T[C.AUXZ] = sin(p.t * 45) * 0.18);
    } else {
      right(T, -0.24, 1.08 + sin(p.t * 14) * 0.02, 1.0), left(T, 0.5, 0.6, 0.05);
      T[C.LEAN] = 0.16, T[C.TWIST] = 0.2, T[C.HANDR] = 0.35, T[C.LIFT] = abs(sin(p.t * 7)) * 0.03;
      face(T, 0.02, 1.25, 0.04, 0.95, -0.5, 0.26), (T[C.AUXX] = sin(p.t * 26) * 0.16), (T[C.BLUSH] = 1);
    }
  }
  void env, dt;
}

// ---------------------------------------------------------------------------------------------- animals: arms are the front legs

function beastPose(p, T, n, env, dt) {
  const goat = n.kind === NPC.GOAT, hs = p.speed, run = min(1, hs / 1.4), a = p.phase * (goat ? 0.8 : 1.1), s = sin(a) * run, c = cos(a) * run;
  const y0 = goat ? 0.36 : 0.24, x0 = goat ? 0.13 : 0.12, len = goat ? 0.33 : 0.21;
  p.spin = 0;
  const step = (u) => [y0 - len + max(0, cos(u)) * 0.1 * run, sin(u) * 0.2 * run];
  const [ly, lz] = step(a), [ry, rz] = step(a + PI * 0.85);
  hands(T, x0, ly, lz, -x0, ry, rz);
  legs(T, s * 0.8, -s * 0.8);
  T[C.LIFT] = abs(c) * 0.05, T[C.LEAN] = c * 0.09;
  T[C.AUXX] = goat ? sin(p.t * 11) * 0.5 * (run + 0.3) : sin(p.t * 4) * 0.2, T[C.AUXZ] = sin(p.t * (goat ? 17 : 5)) * 0.3;
  face(T, 0, 0, 0.05, 0, 0.3, 0.2);
  if (n.st === NS.EAT) {
    T[C.HX] = 0.75 + sin(p.t * 17) * 0.13, T[C.OPEN] = max(0, sin(p.t * 17)) * 0.7, T[C.PY] = -0.4, T[C.HY] *= 0.3;
    if (!goat) hands(T, 0.07, 0.52 + sin(p.t * 17) * 0.02, 0.36, -0.07, 0.52 - sin(p.t * 17) * 0.02, 0.36), (T[C.LEAN] = -0.75), (T[C.HX] = 0.7);
  } else if (goat) T[C.HX] += 0.05, (T[C.OPEN] = max(0, sin(p.t * 6)) * 0.22); // always chewing something
  if (n.st === NS.RAGE || n.st === NS.POINT) (T[C.HX] = 0.9), (T[C.LEAN] = 0.15), face(T, 0.2, 1, 0, 0.2, -0.5, 0.2); // head down, about to butt
  if (n.st === NS.CARRIED || n.st === NS.FLY) {
    const w = p.t * 22;
    hands(T, x0 + 0.1, y0 - 0.25 + sin(w) * 0.15, 0.25, -x0 - 0.1, y0 - 0.25 - sin(w) * 0.15, 0.25), legs(T, sin(w) * 1.0, -sin(w) * 1.0, 0.3);
    T[C.HX] = -0.4, T[C.HZ] = sin(w * 0.5) * 0.4, T[C.TIP] = n.st === NS.FLY ? 0 : -0.15, T[C.SWAY] = sin(w * 0.6) * 0.2;
    face(T, -0.4, -0.5, 0.15, 1, 0, 0.25);
    if (n.st === NS.FLY) (p.x[C.TIP] += 8 * dt), (T[C.TIP] = p.x[C.TIP]);
  } else if (n.st === NS.DOWN || n.st === NS.SLIP || n.st === NS.STUMBLE) {
    p.x[C.ROLL] = wrap(p.x[C.ROLL]);
    if (n.st !== NS.STUMBLE) (T[C.ROLL] = 1.5), legs(T, 0.3, -0.3, 0.2), (p.eyes = EYES.DIZZY);
    else (T[C.SWAY] = sin(p.t * 14) * 0.35), (T[C.HZ] = sin(p.t * 11) * 0.4);
  }
}
function goosePose(p, T, n, env, dt) {
  const hs = p.speed, run = min(1, hs / 1.4), s = sin(p.phase) * run, angry = n.st === NS.RAGE || n.st === NS.STORM || hs > 3;
  p.spin = 0;
  legs(T, s * 0.9, -s * 0.9);
  T[C.SWAY] = s * 0.24, T[C.LIFT] = abs(s) * 0.04, T[C.AUXZ] = sin(p.t * 9) * 0.25;
  both(T, 0.2, 0.3, -0.12);
  T[C.HX] = sin(p.phase * 2) * 0.12 * run;
  if (angry || n.st === NS.CARRIED || n.st === NS.FLY) both(T, 0.52, 0.5 + sin(p.t * 24) * 0.24, -0.08), (T[C.HX] = angry ? 0.75 : -0.2), (T[C.OPEN] = 0.6 + sin(p.t * 21) * 0.4), (T[C.LEAN] = 0.12);
  else if (hs < 0.3 && sin(p.t * 0.7 + p.seed) > 0.6) (T[C.HX] = 1.1), (T[C.HY] = 0.3 * sin(p.t * 9));
  if (n.st === NS.DOWN || n.st === NS.SLIP) (T[C.ROLL] = 1.5), (p.eyes = EYES.DIZZY);
  if (n.st === NS.FLY) (p.x[C.TIP] += 8 * dt), (T[C.TIP] = p.x[C.TIP]);
}
