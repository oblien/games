// How a traveller moves. Pure numbers: reads an Actor and a small memory, writes rotations, shifts and scales per bone. No three.js, no DOM.
//
// Angles in the bind pose (standing, arms down, looking to -z), order YXZ:
//   arms, legs   x > 0 swings forward, z outwards is + on the right and - on the left. arm(P, side, x, out, turn) hides that
//   spine, head  x < 0 leans forward, z < 0 leans to the right, y > 0 turns left
import { B, BONES } from './rig.js';
import { CARRY, NOBODY } from '../core/protocol.js';
import { EMOTES } from '../core/content.js';

const { sin, cos, abs, min, max, exp, PI, sign, hypot, floor } = Math;
const N = BONES.length;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const ease = (k) => k * k * (3 - 2 * k);
export const damp = (rate, dt) => 1 - exp(-rate * dt);
const wrap = (a) => a - PI * 2 * Math.round(a / (PI * 2));
const back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;

/** goal: what the state wants. now: what is shown. Both hold x y z per bone. */
export function newPose() {
  const make = () => ({ rot: new Float32Array(N * 3), off: new Float32Array(N * 3) });
  return { goal: make(), now: make(), scl: new Float32Array(N * 3).fill(1), show: { gun: 0, rod: 0, leaf: 0, wings: 0 }, snap: 18, pitch: 0, roll: 0 };
}
/** What a body remembers from frame to frame. */
export const newMemory = (seed = 0) => ({
  seed, age: 0, first: true, x: 0, y: 0, z: 0, yaw: 0, vy: 0, speed: 0, turn: 0, slow: 0, skid: 0, air: 0, was: true, fall: 0, land: 0,
  sq: 0, sqv: 0, kick: 0, swing: 9, thrown: 9, hit: 9, flinch: 0, tumble: 0, tumbleV: 0, happy: 9, cheer: 0, panic: 0, reach: 0, dizzy: 0,
  idle: 0, fidget: null, next: 3 + ((seed * 7.31) % 4), emote: 0, emoteT: 0, tail: [0, 0, 0, 0], lamp: [0, 0, 0, 0], hat: [0, 0], sprout: [0, 0], wing: 0, blink: 0, podium: 0, carry: 0, form: '', holder: NOBODY, grow: 1,
});

/** A shove or a hit in the wobble of the whole body. + stretches, - squashes. */
export const squash = (m, power) => (m.sqv += power * 14);

let P, R, O;
const set = (b, x, y = 0, z = 0) => ((R[b * 3] = x), (R[b * 3 + 1] = y), (R[b * 3 + 2] = z));
const add = (b, x, y = 0, z = 0) => ((R[b * 3] += x), (R[b * 3 + 1] += y), (R[b * 3 + 2] += z));
const move = (b, x, y, z) => ((O[b * 3] = x), (O[b * 3 + 1] = y), (O[b * 3 + 2] = z));
const lift = (b, y) => (O[b * 3 + 1] += y);
const ARM = { [-1]: [B.armL, B.foreL, B.handL], 1: [B.armR, B.foreR, B.handR] }, LEG = { [-1]: [B.legL, B.footL], 1: [B.legR, B.footR] };
/** x forward, out sideways, turn inwards, bend of the elbow. */
function arm(k, x, out = 0.16, bend = 0.25, turn = 0, twist = 0) {
  set(ARM[k][0], x, turn * k, out * k);
  set(ARM[k][1], bend, 0, 0);
  set(ARM[k][2], 0, twist * k, 0);
}
function leg(k, x, out = 0, knee = 0) {
  set(LEG[k][0], x, 0, out * k);
  set(LEG[k][1], -knee, 0, 0);
}
const both = (f) => (f(-1), f(1));

/* ---------------------------------------------------------------- states */

function idle(m, t) {
  const b = sin(t * 2.3 + m.seed);
  set(B.chest, 0.015 * b, 0, 0);
  lift(B.hips, 0.012 * b);
  set(B.head, 0.02 * sin(t * 1.3 + m.seed), 0.1 * sin(t * 0.7 + m.seed), 0.03 * sin(t * 0.9 + m.seed));
  both((k) => (arm(k, 0.05 + 0.04 * b, 0.2 + 0.035 * b, 0.28), leg(k, 0, 0.05)));
  const f = m.fidget;
  if (!f) return;
  const u = f.t / f.long, e = sin(PI * clamp(u)) ** 0.5;
  if (f.kind === 0) {
    // Looks around, up on the toes.
    const a = sin(u * PI * 2);
    set(B.head, 0.08, a * 0.95, a * -0.12);
    set(B.chest, -0.06, a * 0.32);
    arm(1, 1.9 * e, 0.35, 1.0 * e + 0.25, 0.6);
    lift(B.hips, 0.03 * e);
  } else if (f.kind === 1) {
    // A big stretch with a yawn.
    set(B.chest, 0.26 * e);
    set(B.head, 0.34 * e, 0, 0.12 * e);
    both((k) => arm(k, 0.2, 0.2 + 2.55 * e, 0.3 + sin(u * 20) * 0.08 * e));
    lift(B.hips, 0.05 * e);
  } else if (f.kind === 2) {
    // Kicks a pebble.
    const q = clamp((u - 0.45) * 5), w = clamp(u / 0.4);
    leg(1, u < 0.45 ? -0.7 * ease(w) : -0.7 + 1.9 * ease(q) * (1 - clamp((u - 0.7) * 3.3)), 0, u < 0.45 ? 0.9 * w : 0.1);
    set(B.chest, -0.1 * e, 0.2 * e);
    set(B.head, -0.25 * e, 0.1 * e);
    arm(-1, 0.6 * e, 0.6 * e + 0.2, 0.4);
  } else {
    // Hops the rucksack into place.
    const h = abs(sin(u * PI * 2));
    lift(B.root, 0.13 * h * e);
    both((k) => (arm(k, 0.9 * e, 0.3, 1.7 * e, 0.1), leg(k, 0.12 * h, 0.06, 0.3 * h)));
    set(B.pack, 0.12 * sin(u * PI * 4) * e);
  }
}

function run(a, m, t, v) {
  const k = clamp(v / 7.6, 0, 1.25), q = clamp(v / 2.2), f = a.walk, s = sin(f), c = cos(f), A = 0.4 * q + 0.62 * k;
  both((d) => leg(d, -d * s * A, 0.04, max(0, -d * c) * 1.45 * min(1, k + 0.2)));
  lift(B.hips, 0.1 * k * abs(s) - 0.02 * k);
  set(B.hips, 0, 0.12 * s * k, 0.05 * s * k);
  set(B.chest, -0.08 - 0.24 * k, -0.3 * s * k, 0.05 * s * k);
  set(B.head, 0.06 + 0.2 * k + 0.05 * abs(c) * k, 0.12 * s * k, -0.07 * s * k);
  both((d) => arm(d, d * s * (0.5 * q + 0.75 * k), 0.28 + 0.14 * k, 0.55 + 0.75 * k));
  if (m.panic > 0.05) {
    // Somebody with a duck on the head comes closer: hands up and scream.
    const p = m.panic;
    both((d) => {
      add(ARM[d][0], -R[ARM[d][0] * 3] * p, 0, d * p * (2.15 + 0.35 * sin(t * 17 + d * 1.3)));
      add(ARM[d][1], (0.2 - R[ARM[d][1] * 3]) * p);
    });
    set(B.head, 0.25 * p, 0.35 * sin(t * 5) * p, 0.1 * sin(t * 9) * p);
  }
  if (m.reach > 0.05) both((d) => arm(d, 1.45 + 0.18 * sin(t * 11 + d), 0.12, 0.12, 0.1));
}

function skid(m) {
  const k = m.skid;
  set(B.chest, 0.34 * k, 0.2 * k);
  set(B.head, -0.2 * k);
  lift(B.hips, -0.09 * k);
  leg(-1, 0.85 * k, 0.1, 0.1);
  leg(1, 0.35 * k, 0.12, 0.6 * k);
  both((d) => arm(d, 1.0 * k, 0.75 * k + 0.2, 0.3));
}

function airborne(a, m, t) {
  const up = clamp(a.vy / 8, -1, 1), wild = clamp((-a.vy - 7) / 7) || clamp((m.air - 1.1) * 2);
  const tuck = max(0, up);
  leg(-1, 0.95 * tuck + 0.35 * (1 - tuck), 0.05, 1.2 * tuck + 0.35);
  leg(1, -0.55 * tuck - 0.2 * (1 - tuck), 0.05, 0.5);
  set(B.chest, -0.12 * tuck + 0.1 * (1 - tuck));
  set(B.head, 0.16 * up);
  both((d) => arm(d, 0.5 * tuck, 0.55 + 1.2 * (1 - abs(up)) + 1.3 * max(0, -up), 0.35));
  if (wild > 0) flail(t, wild, m.seed);
}
/** Arms like a windmill, legs ride a bicycle. */
function flail(t, k, seed = 0) {
  const w = t * 19 + seed;
  both((d) => {
    arm(d, sin(w + d) * 0.9 * k, 0.5 + (1.35 + 0.65 * sin(w * 0.93 + d * 2.1)) * k, 0.4);
    leg(d, sin(w * 0.8 + d * 1.6) * 0.95 * k, 0.2, 0.6 + 0.5 * cos(w * 0.8 + d * 1.6));
  });
  set(B.head, 0.2 * k, 0.3 * sin(w * 0.4) * k, 0.12 * sin(w * 0.7) * k);
}

/** Cannon flight: up like an arrow, over the top in panic, down like a sack. */
function shell(a, m, t) {
  const k = clamp(a.vy / 10, -1, 1);
  if (k > 0.25) {
    set(B.hips, -0.35);
    set(B.chest, 0.12);
    set(B.head, 0.3);
    both((d) => (arm(d, 0.2, m.seed % 2 < 1 ? 2.75 : 0.35, 0.15), leg(d, -0.25 + 0.2 * sin(t * 12 + d), 0.08, 0.35)));
  } else {
    set(B.hips, 0.3 * k - 0.1, 0, 0.25 * sin(t * 3 + m.seed));
    flail(t, 1, m.seed);
  }
}

function glide(a, m, t) {
  const v = clamp(a.speed / 9), s = sin(t * 2.6 + m.seed);
  both((d) => (arm(d, 0.12, 2.62, 0.12), leg(d, -0.5 * v + 0.14 * s * d, 0.06, 0.35 + 0.25 * v)));
  set(B.hips, -0.22 * v, 0, 0.06 * s);
  set(B.chest, -0.06, 0, 0.04 * s);
  set(B.head, 0.22, 0, -0.06 * s);
  set(B.leaf, -0.18 * v + 0.05 * s, 0, 0.07 * s);
}

function fly(a, m, t) {
  const v = clamp(a.speed / 11), flat = 0.25 + 0.95 * v, s = sin(m.wing);
  set(B.hips, -flat, 0, 0);
  lift(B.hips, 0.12 + 0.05 * s);
  set(B.chest, 0.12 + 0.04 * s);
  set(B.head, 0.75 * flat);
  both((d) => (arm(d, a.boost ? -0.35 : 0.5 + 0.1 * s, a.boost ? 0.2 : 1.3 + 0.18 * s, 0.15), leg(d, -0.15 + 0.12 * sin(t * 6 + d * 1.2), 0.09, 0.3)));
}

function swim(a, m, t, v) {
  const k = clamp(v / 3.5), w = t * (4 + 4 * k) + m.seed;
  // The belly is in the water, head and rucksack look out. The surface is at y 0.
  move(B.root, 0, clamp(-0.62 - a.y, -0.4, 1.1) + 0.04 * sin(t * 2.2 + m.seed), 0);
  set(B.hips, -0.35 - 0.75 * k, 0, 0.1 * sin(w) * k);
  set(B.chest, 0.1, 0.22 * sin(w) * k);
  set(B.head, 0.3 + 0.6 * k, 0, 0.12 * sin(w) * k);
  both((d) => {
    arm(d, 1.2 + (1.25 * sin(w + (d > 0 ? 0 : PI))) * (0.3 + 0.7 * k), 0.5 + 0.7 * (1 - k), 0.35);
    leg(d, 0.5 * sin(w * 1.6 + (d > 0 ? 0 : PI)), 0.1, 0.35);
  });
}

function seat(a, m, t) {
  const c = a.car, st = c?.steer ?? 0, shake = 0.012 * sin(t * 31) * clamp((c?.speed ?? 0) / 14);
  move(B.root, 0, -0.34 + shake, 0);
  both((d) => (leg(d, 1.35, 0.12, 0.55), arm(d, 1.18 + d * st * 0.42, 0.08, 0.42, -0.02)));
  set(B.chest, -0.1 + (c?.brake ? -0.22 : 0), 0, -st * 0.22 + clamp(c?.slip ?? 0, -1, 1) * 0.25);
  set(B.head, 0.05, -st * 0.5, st * 0.12);
  if (c?.spin) {
    both((d) => arm(d, 0.4, 2.2 + 0.4 * sin(t * 15 + d), 0.2));
    set(B.head, 0.2, 0.7 * sin(t * 8), 0.2 * sin(t * 11));
  }
}
function saddle(a, m, t) {
  const v = clamp(a.speed / 22), w = sin(t * 5 + m.seed);
  move(B.root, 0, -0.36 + 0.025 * w, 0);
  both((d) => (leg(d, 0.62, 0.72, 0.9), arm(d, 0.95 + 0.06 * w, 0.16, 0.45, 0.05)));
  set(B.chest, -0.1 - 0.32 * v + 0.03 * w, 0, (a.bank ?? 0) * -0.3);
  set(B.head, 0.12 + 0.3 * v, 0, (a.bank ?? 0) * 0.3);
}

function bubble(m, t) {
  const w = t * 1.2 + m.seed;
  move(B.hips, 0, 0.2 + 0.06 * sin(t * 2), 0);
  set(B.hips, 0.6 * sin(w), w * 0.7, 0.55 * cos(w * 0.8));
  set(B.chest, 0.1);
  set(B.head, 0.15, 0.4 * sin(t * 2.1), 0.1);
  both((d) => (arm(d, 0.5 + 0.5 * sin(t * 6 + d * 1.4), 1.25 + 0.3 * sin(t * 5 + d), 0.5), leg(d, 0.5 + 0.5 * sin(t * 6.5 + d * 1.7), 0.35, 0.8)));
}
function snooze(m, t) {
  const b = sin(t * 1.5 + m.seed);
  move(B.root, 0, -0.27, 0);
  both((d) => (leg(d, 1.42, 0.24, 0.05), arm(d, 0.42, 0.24, 0.5, 0.25)));
  set(B.chest, -0.14 + 0.035 * b);
  set(B.head, -0.3 + 0.06 * b, 0.15, 0.32);
}
function held(m, t) {
  move(B.root, 0, -0.1, 0);
  flail(t, 0.8, m.seed);
}
function stunned(m, t) {
  const s = sin(t * 3.4);
  set(B.hips, 0.05 * cos(t * 3.4), 0, 0.12 * s);
  set(B.chest, -0.1, 0, 0.12 * s);
  set(B.head, -0.05, 0.3 * cos(t * 3.4), 0.25 * s);
  both((d) => (arm(d, 0.2, 0.35 + 0.2 * s * d, 0.1), leg(d, 0, 0.16, 0.12)));
}

/* -------------------------------------------------------------- overlays */

/** Upper body towards the crosshair. */
function aiming(a, m, two = true) {
  const d = clamp(wrap(a.aim - a.yaw), -2.4, 2.4), up = clamp(a.pitch, -1, 1.1), rest = d - clamp(d * 0.8, -1.25, 1.25);
  set(B.chest, R[B.chest * 3] * 0.25 + 0.06 * m.kick, -clamp(d * 0.8, -1.25, 1.25), 0);
  set(B.head, 0.8 * up, -rest * 0.5, -0.1);
  set(B.armR, PI / 2 + up + 0.3 * m.kick, -rest - 0.12, 0);
  set(B.foreR, 0.02 + 0.25 * m.kick);
  set(B.handR, 0);
  if (two) {
    set(B.armL, 1.2 + up * 0.9 + 0.2 * m.kick, -rest - 0.72, 0);
    set(B.foreL, 0.42);
  }
}
/** The bucket goes from behind the hip to over the left shoulder. */
function bucket(a, m) {
  const u = m.swing / 0.5;
  if (u > 1) {
    set(B.armR, 0.85, 0.12, 0.12);
    set(B.foreR, 0.7);
    set(B.armL, 1.0, -0.45, 0);
    set(B.foreL, 0.75);
    return;
  }
  const k = u < 0.18 ? -ease(u / 0.18) * 0.6 : -0.6 + 1.6 * ease(clamp((u - 0.18) / 0.4)), d = clamp(wrap(a.aim - a.yaw), -1.4, 1.4);
  set(B.chest, -0.2 * k, -d + 0.75 * k);
  set(B.head, 0.1, -0.5 * k);
  set(B.armR, 1.35 + 0.75 * k, 0.55 * k, 0.4 * (1 - k));
  set(B.foreR, 0.15);
  set(B.armL, 1.4 + 0.6 * k, -0.3 + 0.55 * k, 0);
  set(B.foreL, 0.3);
}
function carrying(what, m, t, v) {
  const w = sin(t * 11) * clamp(v / 4) * 0.05;
  if (what === 'duck') {
    // Over the head with noodle arms. The duck does the rest.
    both((d) => arm(d, 0.05 + w, 2.72, 0.02));
    set(B.chest, 0.06, 0, w);
    set(B.head, 0.1, 0, w);
    return 1.95;
  }
  const heavy = what === 'gold' ? 1 : what === 'silver' || what === 'crate' ? 0.6 : 0.25;
  both((d) => arm(d, 1.12 + 0.05 * sin(t * 9) * heavy, 0.05, 0.42, 0.06));
  set(B.chest, 0.1 + 0.16 * heavy, 0, w * 2);
  set(B.head, -0.12, 0, w);
  return 1;
}
function throwing(m) {
  const u = m.thrown / 0.42, k = ease(clamp(u * 2.4));
  both((d) => arm(d, -0.35 + 2.0 * k, 2.6 - 2.3 * k, 0.1));
  set(B.chest, 0.25 - 0.75 * k);
  set(B.head, 0.35 * k);
}

/* ---------------------------------------------------------------- emotes */

const dances = {
  wiggle(t) {
    const w = sin(t * 11);
    set(B.hips, -0.12, 0.42 * w, 0.2 * w);
    set(B.chest, -0.48, -0.3 * w, -0.16 * w);
    set(B.head, 0.5, 0.1 * w, 0);
    both((d) => (arm(d, 0.95, 0.34, 0.5), leg(d, 0.12, 0.16, 0.35)));
    lift(B.hips, -0.05 + 0.03 * abs(w));
  },
  chicken(t) {
    const w = t * 8, s = sin(w), p = abs(sin(w));
    leg(-1, max(0, s) * 1.25, 0.05, max(0, s) * 1.3);
    leg(1, max(0, -s) * 1.25, 0.05, max(0, -s) * 1.3);
    set(B.chest, -0.35, 0.12 * s);
    set(B.head, 0.3 - 0.4 * p, 0, 0);
    move(B.head, 0, 0, -0.12 * p);
    both((d) => arm(d, 0.1, 0.7 + 0.5 * p, 1.9, -0.5));
    lift(B.hips, 0.06 * p);
  },
  worm(t) {
    const w = t * 6.5;
    move(B.root, 0, 0.0, 0.35);
    set(B.hips, -PI / 2 + 0.42 * sin(w), 0, 0);
    move(B.hips, 0, -0.18 + 0.16 * max(0, sin(w + 0.6)), 0);
    set(B.chest, 0.45 * sin(w - 1.1));
    set(B.head, 0.55 + 0.35 * sin(w - 2));
    both((d) => (arm(d, 1.7 + 0.3 * sin(w - 1.4), 0.55, 0.5), leg(d, -0.35 + 0.5 * sin(w + 1.3), 0.08, 0.25 + 0.25 * sin(w + 2.2))));
  },
  robot(t) {
    const n = floor(t * 2.6), k = clamp((t * 2.6 - n) * 5), q = (i) => (((n + i) * 7919) % 5) / 4, mix = (i) => q(i - 1) + (q(i) - q(i - 1)) * k;
    set(B.chest, 0, (mix(3) - 0.5) * 1.3);
    set(B.head, 0, (0.5 - mix(4)) * 1.6);
    arm(-1, 1.57 * floor(mix(1) * 2.99) * 0.5, 0.15 + 1.4 * mix(8), 1.57 * mix(5));
    arm(1, 1.57 * floor(mix(2) * 2.99) * 0.5, 0.15 + 1.4 * mix(9), 1.57 * mix(6));
    both((d) => leg(d, 0.2 * d * (mix(7) - 0.5), 0.1, 0));
    lift(B.hips, -0.03 * (1 - k));
  },
  bow(t) {
    const u = (t % 4) / 4, k = u < 0.7 ? ease(clamp(u * 2.6)) : 1 - ease((u - 0.7) / 0.3);
    set(B.hips, -0.25 * k);
    set(B.chest, -0.95 * k, 0.1 * k);
    set(B.head, -0.25 * k);
    arm(1, 0.6 * k, 0.2, 1.7 * k, 1.1 * k);
    arm(-1, -0.5 * k, 0.2 + 1.2 * k, 0.1);
    leg(-1, -0.35 * k, 0.05, 0.1);
    leg(1, 0.12 * k, 0, 0.15 * k);
  },
};
/** @returns {string} the face that goes with it */
function emoting(id, look, m, t) {
  const u = m.emoteT;
  if (id === 'wave') {
    const w = sin(t * 13);
    arm(1, 0.1, 2.5 + 0.34 * w, 0.25 + 0.2 * w);
    set(B.chest, 0.03, 0, 0.09 + 0.03 * w);
    set(B.head, 0.08, 0, 0.1);
    lift(B.hips, 0.03 * abs(w));
    return 'happy';
  }
  if (id === 'laugh') {
    const w = abs(sin(t * 12)), roll = clamp((u - 1.2) * 2);
    set(B.chest, 0.24 - 0.14 * w - 0.1 * roll, 0.12 * sin(t * 3));
    set(B.head, 0.38 - 0.2 * w, 0, 0.12 * sin(t * 3));
    both((d) => (arm(d, 0.75, 0.05, 1.55, 0.55), leg(d, 0.1, 0.12, 0.2)));
    lift(B.hips, 0.05 * w);
    return 'laugh';
  }
  if (id === 'dance') {
    (dances[look.dance] ?? dances.wiggle)(t);
    return look.dance === 'robot' ? 'smug' : look.dance === 'bow' ? 'smug' : 'laugh';
  }
  if (id === 'wiggle') {
    dances.wiggle(t);
    return 'smug';
  }
  if (id === 'cry') {
    const w = sin(t * 9);
    set(B.chest, -0.24, 0, 0.03 * w);
    set(B.head, -0.18 + 0.05 * w, 0.12 * sin(t * 2.4), 0);
    both((d) => (arm(d, 1.35 + 0.08 * w * d, 0.12, 1.45, 0.12), leg(d, 0.1, 0.06, 0.15)));
    lift(B.hips, -0.03 + 0.02 * abs(w));
    return 'cry';
  }
  if (id === 'point') {
    const j = 0.1 * abs(sin(t * 6));
    arm(1, 1.55 + j, 0.05, 0.02, -0.05);
    arm(-1, 0.3, 0.75, 1.5, 0.6);
    set(B.chest, -0.08 - j * 0.4, 0.28);
    set(B.head, 0.05, -0.22);
    leg(1, 0.32, 0.05, 0.2);
    leg(-1, -0.25, 0.05, 0.1);
    return 'angry';
  }
  if (id === 'bow') {
    dances.bow(min(u, 2.79));
    return 'smug';
  }
  if (id === 'quack') {
    dances.chicken(t * 0.9);
    return 'quack';
  }
  return 'happy';
}
/** What people do on the podium by place. 1 jumps, 2 claps, 3 flexes, the rest sulks. */
function podium(place, m, t) {
  if (place === 1) {
    const w = abs(sin(t * 5));
    lift(B.root, 0.32 * w);
    both((d) => (arm(d, 0.1, 2.5 + 0.25 * sin(t * 10 + d), 0.2), leg(d, 0.25 * w, 0.1 + 0.2 * w, 0.7 * w)));
    set(B.head, 0.2);
    return 'laugh';
  }
  if (place === 2) {
    const w = abs(sin(t * 8));
    both((d) => arm(d, 1.25, 0.05, 0.7, 0.45 - 0.5 * w));
    set(B.chest, 0.02, 0.2 * sin(t * 2));
    set(B.head, 0.05, 0.15 * sin(t * 2), 0.08);
    lift(B.hips, 0.03 * w);
    return 'happy';
  }
  if (place === 3) {
    const w = sin(t * 3);
    both((d) => arm(d, 0.1, 1.55, 1.9 + 0.2 * w, -PI / 2));
    set(B.chest, 0.12, 0.25 * w);
    set(B.head, 0.08, 0.4 * w);
    return 'smug';
  }
  const w = clamp(sin(t * 1.7) * 3, 0, 1);
  set(B.chest, -0.2);
  set(B.head, -0.3, 0.35 * sin(t * 2.6) * w, 0);
  both((d) => arm(d, 0.05, 0.1, 0.1));
  leg(1, 0.4 * w * abs(sin(t * 7)), 0.02, 0.2);
  return 'cry';
}

/* ------------------------------------------------------------- the frame */

/**
 * @param {ReturnType<typeof newPose>} pose
 * @param {import('../core/types.js').Actor} a
 * @param {ReturnType<typeof newMemory>} m
 * @param {{dance:string}} look readLook()
 * @param {number} t seconds since boot @param {number} dt
 * @returns {string} name of the face
 */
export function strike(pose, a, m, look, t, dt) {
  P = pose;
  ({ rot: R, off: O } = pose.goal);
  R.fill(0);
  O.fill(0);
  const { show } = pose, st = a.st, carry = CARRY[st.carry], v = a.speed;
  let face = '', noodle = 1, snap = 18;
  Object.assign(show, { gun: 0, rod: 0, leaf: 0, wings: 0 });

  remember(a, m, t, dt);
  const mode = a.mode, free = mode === 'walk';
  const armed = (a.armed || a.fire || m.swing < 0.6) && !st.carry && !(st.lock & 1) && st.form === 'traveller' && ['walk', 'swim', 'glide'].includes(mode);

  if (mode === 'car' || mode === 'rider') seat(a, m, t);
  else if (mode === 'dragon') saddle(a, m, t);
  else if (st.form === 'bubble') (bubble(m, t), (face = 'shock'));
  else if (st.form === 'snooze' || a.away) (snooze(m, t), (face = 'sleep'));
  else if (st.holder !== NOBODY) (held(m, t), (face = 'shock'));
  else if (mode === 'arc') (shell(a, m, t), (face = a.vy > 3 ? 'star' : 'shock'), (snap = 14));
  else if (mode === 'fly') (fly(a, m, t), (show.wings = 1), (face = a.boost ? 'effort' : 'happy'));
  else if (mode === 'glide') (glide(a, m, t), (show.leaf = 1), (face = 'happy'), (noodle = 1.55));
  else if (mode === 'swim') (swim(a, m, t, v), (face = v > 1.5 ? 'effort' : ''));
  else if (!a.grounded) (airborne(a, m, t), (face = a.vy < -9 ? 'shock' : ''), (snap = 16));
  else if (m.dizzy > 0) (stunned(m, t), (face = 'dizzy'));
  else if (v > 0.35) {
    run(a, m, t, v);
    snap = 30;
    if (m.skid > 0.1) skid(m);
    if (m.panic > 0.4) face = 'shock';
  } else if (a.emote && EMOTES[a.emote]) (face = emoting(EMOTES[a.emote].id, look, m, t)), (snap = look.dance === 'robot' ? 30 : 14);
  else if (m.podium) face = podium(m.podium, m, t);
  else idle(m, t);

  // A wave or a point also works while running.
  if (v > 0.35 && free && a.grounded && a.emote && ['wave', 'point', 'laugh'].includes(EMOTES[a.emote]?.id)) {
    if (EMOTES[a.emote].id === 'laugh') face = 'laugh';
    else arm(1, 0.1, EMOTES[a.emote].id === 'wave' ? 2.5 + 0.34 * sin(t * 13) : 1.5, 0.25);
  }
  if (carry && st.form === 'traveller') {
    noodle = carrying(carry, m, t, v);
    face ||= 'effort';
    snap = max(snap, 20);
  } else if (m.thrown < 0.42) (throwing(m), (face = 'laugh'), (noodle = 1 + 0.9 * (1 - m.thrown / 0.42)), (snap = 40));
  else if (armed) {
    show.gun = 1;
    if (st.gun === 1) bucket(a, m);
    else aiming(a, m, mode === 'walk');
    snap = max(snap, 26);
    if (a.fire || m.swing < 0.4) face = 'effort';
  }
  if (a.cast) {
    show.rod = 1;
    set(B.armR, 1.15 + 0.03 * sin(t * 2), -0.1);
    set(B.foreR, 0.35);
    set(B.armL, 0.9, -0.45);
    set(B.foreL, 0.8);
  }
  if (m.flinch > 0.02) {
    add(B.chest, 0.4 * m.flinch, 0.3 * m.flinch * (m.seed % 2 < 1 ? 1 : -1));
    add(B.head, 0.3 * m.flinch);
  }
  if (m.tumble) {
    // Somersault around the belly.
    add(B.hips, m.tumble);
    lift(B.hips, 0.25 * sin(min(PI, abs(m.tumble) / 2)));
    face = 'dizzy';
  }
  pose.snap = snap;
  settle(pose, a, m, dt, noodle, face !== 'sleep' && mode !== 'car' && mode !== 'rider' && mode !== 'dragon');

  // The face: what just happened beats what I do, what I do beats my mood.
  if (m.hit < 0.45 && face !== 'sleep') return m.hit < 0.12 ? 'wince' : 'shock';
  if (m.happy < 2.2) return m.happy < 1.4 ? 'laugh' : 'smug';
  if (face) return blinking(m, face);
  if (st.drops >= 2) return 'wince';
  if (m.fidget?.kind === 0) return sin((m.fidget.t / m.fidget.long) * PI * 2) > 0 ? 'left' : 'right';
  if (m.fidget?.kind === 1) return 'quack';
  if (a.rank === 1 && v < 0.35) return blinking(m, 'smug');
  return blinking(m, v > 9 ? 'laugh' : 'happy');
}
const blinking = (m, face) => (m.blink > 0 && ['happy', 'smug', 'effort', 'quack'].includes(face) ? 'blink' : face);

/** Turns what an actor does into clocks and springs. */
function remember(a, m, t, dt) {
  const step = max(dt, 1e-3);
  if (m.first || hypot(a.x - m.x, a.z - m.z) > 6) Object.assign(m, { x: a.x, y: a.y, z: a.z, yaw: a.yaw, vy: a.vy, speed: a.speed, was: a.grounded, air: 0 });
  m.first = false;
  m.age += dt;
  for (const k of ['swing', 'thrown', 'hit', 'happy']) m[k] += dt;
  const turn = wrap(a.yaw - m.yaw) / step;
  m.turn += (clamp(turn, -9, 9) - m.turn) * damp(9, dt);
  const brake = (m.speed - a.speed) / step;
  if (a.grounded && brake > 26 && m.speed > 3.4 && a.mode === 'walk') m.skid = 1;
  m.skid = max(0, m.skid - dt * 3.6);
  // Landing: the faster, the flatter.
  if (a.grounded && !m.was && m.air > 0.12) {
    squash(m, -clamp(-m.fall / 22, 0.12, 0.62));
    m.land = clamp(-m.fall / 20);
  }
  if (!a.grounded && m.was && a.vy > 3) squash(m, 0.24);
  m.land = max(0, m.land - dt * 4);
  m.air = a.grounded || a.mode === 'swim' ? 0 : m.air + dt;
  m.fall = a.grounded ? 0 : a.vy;
  m.was = a.grounded;
  if (a.speed < 0.35 && a.grounded && !a.emote && !a.st.carry) {
    m.idle += dt;
    if (m.fidget && (m.fidget.t += dt) > m.fidget.long) (m.fidget = null), (m.next = m.idle + 4 + ((m.age * 13.7 + m.seed) % 5));
    if (!m.fidget && m.idle > m.next) m.fidget = { kind: floor(m.age * 3.1 + m.seed) % 4, t: 0, long: [2.2, 1.9, 1.1, 0.9][floor(m.age * 3.1 + m.seed) % 4] };
  } else (m.idle = 0), (m.fidget = null), (m.next = 2.5 + (m.seed % 3));
  m.emoteT = a.emote && a.emote === m.emote ? m.emoteT + dt : 0;
  m.emote = a.emote;
  m.blink = m.blink > 0 ? m.blink - dt : (t * 0.93 + m.seed * 1.7) % 3.4 < dt * 1.2 ? 0.13 : 0;
  m.kick = max(0, m.kick - dt * 7);
  m.flinch = max(0, m.flinch - dt * 4);
  m.dizzy = max(0, m.dizzy - dt);
  for (const k of ['panic', 'reach']) m[k + 'Want'] ??= 0;
  m.panic += ((m.panicWant ? 1 : 0) - m.panic) * damp(8, dt);
  m.reach += ((m.reachWant ? 1 : 0) - m.reach) * damp(8, dt);
  if (m.tumble) {
    m.tumble += m.tumbleV * dt;
    if (abs(m.tumble) > PI * 2 * 0.97) m.tumble = 0;
  }
  m.wing += dt * (a.boost ? 21 : a.speed > 6 ? 7 : 12);
  // The wobble of the whole body.
  for (let rest = min(dt, 0.1); rest > 0; rest -= 1 / 90) {
    const h = min(rest, 1 / 90);
    m.sqv += (-m.sq * 420 - m.sqv * 17) * h;
    m.sq = clamp(m.sq + m.sqv * h, -0.6, 0.6);
  }
  const sway = (s, tx, ty, k, d) => {
    for (let rest = min(dt, 0.1); rest > 0; rest -= 1 / 90) {
      const h = min(rest, 1 / 90);
      s[2] += ((tx - s[0]) * k - s[2] * d) * h;
      s[3] += ((ty - s[1]) * k - s[3] * d) * h;
      s[0] += s[2] * h;
      s[1] += s[3] * h;
    }
  };
  // Scarf: hangs down when you stand, flies behind when you run, up when you fall.
  const v = clamp(a.speed / 8, 0, 1.4), fall = clamp(-a.vy / 14, -0.6, 1.3) * (a.grounded ? 0 : 1);
  sway(m.tail, -1.25 + 1.2 * v + 1.5 * max(0, fall) + 0.12 * sin(t * 9 + m.seed) * v, clamp(m.turn * 0.14, -0.9, 0.9) + 0.2 * sin(t * 7 + m.seed) * v, 90, 11);
  sway(m.lamp, clamp(-a.speed * 0.045 + (m.speed - a.speed) * 0.35, -0.9, 0.9) + 0.09 * sin(a.walk * 2) * v, clamp(m.turn * 0.12, -0.8, 0.8), 70, 5);
  // The hat leaves the head for a moment in a deep fall.
  const float = a.grounded || a.mode !== 'walk' ? 0 : clamp((-a.vy - 5) / 22, 0, 0.42);
  m.hat[1] += ((float - m.hat[0]) * 160 - m.hat[1] * 15) * min(dt, 0.03);
  m.hat[0] = max(-0.03, m.hat[0] + m.hat[1] * min(dt, 0.03));
  Object.assign(m, { x: a.x, y: a.y, z: a.z, yaw: a.yaw, vy: a.vy, speed: a.speed });
}

/** Blends what is shown towards the goal and hangs the loose parts on. */
function settle(pose, a, m, dt, noodle, loose) {
  const { goal, now, scl, show } = pose, k = m.age < dt * 1.5 ? 1 : damp(pose.snap, dt);
  for (let i = 0; i < N * 3; i++) {
    now.off[i] += (goal.off[i] - now.off[i]) * k;
    // Hips and arms may go round and round: take the short way.
    now.rot[i] += wrap(goal.rot[i] - now.rot[i]) * k;
  }
  const r = now.rot, o = now.off;
  if (m.tumble) r[B.hips * 3] = goal.rot[B.hips * 3];
  r[B.tailA * 3] = m.tail[0];
  r[B.tailA * 3 + 1] = m.tail[1];
  r[B.tailB * 3] = m.tail[2] * -0.03 + m.tail[0] * 0.25;
  r[B.tailB * 3 + 1] = m.tail[1] * 0.6;
  r[B.lamp * 3] = m.lamp[0] - r[B.chest * 3] - r[B.hips * 3];
  r[B.lamp * 3 + 2] = m.lamp[1];
  r[B.sprout * 3] = clamp(-m.sqv * 0.02 + a.speed * 0.045, -0.7, 0.7) + 0.08 * sin(m.age * 4);
  r[B.sprout * 3 + 2] = 0.1 * cos(m.age * 3.3) + clamp(m.turn * 0.09, -0.5, 0.5);
  o[B.hat * 3 + 1] = m.hat[0];
  r[B.hat * 3] += m.hat[0] * 0.8;
  // Turning at speed: the whole body leans in.
  const lean = loose && a.grounded ? clamp(m.turn * 0.055 * clamp(a.speed / 5), -0.34, 0.34) : 0;
  pose.roll += (lean - pose.roll) * damp(10, dt);
  // Scale: squash of the whole body, noodle arms, what is out of the bag.
  const s = 1 + m.sq, w = 1 / Math.sqrt(max(0.4, s)), n = pose.noodle = (pose.noodle ?? 1) + (noodle - (pose.noodle ?? 1)) * damp(22, dt);
  const size = (b, x, y = x, z = x) => ((scl[b * 3] = x), (scl[b * 3 + 1] = y), (scl[b * 3 + 2] = z));
  size(B.root, w, s, w);
  size(B.armL, 1, n);
  size(B.armR, 1, n);
  size(B.handL, 1, 1 / n);
  size(B.handR, 1, 1 / n);
  for (const key of ['gun', 'rod', 'leaf', 'wings']) pose[key] = (pose[key] ?? 0) + (show[key] - (pose[key] ?? 0)) * damp(24, dt);
  const seen = (x) => (x < 0.02 ? 1e-4 : x);
  size(B.gun, seen(back(clamp(pose.gun))));
  size(B.rod, seen(pose.rod));
  size(B.leaf, seen(back(clamp(pose.leaf))));
  wings(pose, a, m, size, seen);
}
/** Open in the air. On the ground they rest folded and small on the rucksack. */
function wings(pose, a, m, size, seen) {
  const r = pose.now.rot, open = pose.wings, f = 1 - open, beat = sin(m.wing), amp = a.boost ? 0.5 : a.speed > 6 ? 0.22 : 0.42;
  const s = 0.34 + 0.66 * open;
  for (const [k, w, tip] of [[-1, B.wingL, B.tipL], [1, B.wingR, B.tipR]]) {
    r[w * 3] = 0.55 * open + 0.5 * f;
    r[w * 3 + 1] = k * (-0.5 * f);
    r[w * 3 + 2] = k * (open * (0.18 + amp * beat) + f * (0.75 + 0.05 * sin(m.age * 2)));
    r[tip * 3 + 1] = k * -0.4 * f;
    r[tip * 3 + 2] = k * (open * (-0.12 + amp * 0.9 * sin(m.wing - 0.9)) - f * 2.2);
    size(w, seen(s));
  }
}
export { P, sign, wrap };
