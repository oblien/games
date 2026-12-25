// Every authored movement as a function of time: kicks, slides, dives, falls, celebrations. No state in here, so replays and slow motion just work. Owner: heroes.
// Sizes are centimetres of a 1.8 m hero, `side` 1 = left, -1 = right, directions are [outwards, up, forward].
import { B, bump, ease, ramp } from './rig.js';

const { sin, cos, PI, abs, min, max } = Math;
const wave = (t, hz, at = 0) => sin((t * hz + at) * PI * 2);

/** Hands and feet for an animator: works on a poser of rig.js. */
export function createPuppet(p) {
  const K = (p.length[B.shinL] + p.length[B.footL]) / 80.2, R = new Float32Array(4), ankle = p.stand[B.footL * 3 + 1];
  /** How far joint j is turned away from the idle stance. */
  function space(j) {
    p.fk();
    const o = j * 4, Q = p.Q, b = p.base, x = Q[o], y = Q[o + 1], z = Q[o + 2], w = Q[o + 3], a = -b[o], c = -b[o + 1], d = -b[o + 2], e = b[o + 3];
    R[0] = w * a + x * e + y * d - z * c; R[1] = w * c - x * d + y * e + z * a; R[2] = w * d + x * c - y * a + z * e; R[3] = w * e - x * a - y * c - z * d;
  }
  const V = [0, 0, 0];
  function into(x, y, z) {
    const [a, b, c, w] = R, tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x);
    V[0] = x + w * tx + b * tz - c * ty; V[1] = y + w * ty + c * tx - a * tz; V[2] = z + w * tz + a * ty - b * tx;
    return V;
  }
  const u = {
    p, K, ankle,
    /** Shift the hips. */
    hips(x, y, z) { p.move(x * K, y * K, z * K); },
    /** Turn the whole body around the hips. */
    tilt(x, y = 0, z = 0) { p.turn(B.hips, x, y, z); },
    back: (x, y = 0, z = 0) => p.back(x, y, z),
    head(x, y = 0, z = 0) { p.turn(B.neck, x * 0.4, y * 0.4, z * 0.4); p.turn(B.head, x * 0.6, y * 0.6, z * 0.6); },
    /** Upper arm and forearm directions, seen from the chest. */
    arm(side, a, b, w = 1) {
      const A = side > 0 ? B.armL : B.armR;
      space(B.chest);
      into(a[0] * side, a[1], a[2]); const x = V[0], y = V[1], z = V[2];
      into(b[0] * side, b[1], b[2]); const X = V[0], Y = V[1], Z = V[2];
      p.aim(A, A + 1, x, y, z, w); p.aim(A + 1, A + 2, X, Y, Z, w);
    },
    /** Hand to a point in cm, elbow towards the pole. */
    hand(side, x, y, z, w = 1, pole = [0.6, -0.8, -0.3]) { const A = side > 0 ? B.armL : B.armR; p.reach(A, A + 1, A + 2, x, y, z, pole[0] * side, pole[1], pole[2], w); },
    /** Thigh and shin directions, seen from the hips: for legs in the air. */
    leg(side, a, b, w = 1) {
      const A = side > 0 ? B.legL : B.legR;
      space(B.hips);
      into(a[0] * side, a[1], a[2]); const x = V[0], y = V[1], z = V[2];
      into(b[0] * side, b[1], b[2]); const X = V[0], Y = V[1], Z = V[2];
      p.aim(A, A + 1, x, y, z, w); p.aim(A + 1, A + 2, X, Y, Z, w);
    },
    /** Foot on the ground: sideways, height above standing, forward. `open` turns knee and toes outwards. */
    foot(side, x, y, z, { w = 1, open = 0.2, pitch = 0, knee = 1 } = {}) {
      const A = side > 0 ? B.legL : B.legR;
      p.reach(A, A + 1, A + 2, x * side * K, ankle + y * K, z * K, open * side, 0.1, knee, w);
      p.level(A + 2, pitch, open * side, 0, w);
    },
    stance(width = 18, front = 0, open = 0.25) { u.foot(1, width, 0, front, { open }); u.foot(-1, width, 0, -front, { open }); },
  };
  return u;
}

/** Leg as a pendulum from the hip: 0 hangs down, 1.57 points forward. */
const swing = (u, side, angle, x = 8, bend = 0) => { const L = 78 * (1 - bend); u.foot(side, x, max(0, 92 - L * cos(angle) - 17), L * sin(angle), { open: 0.1, pitch: -angle * 0.55 - 0.15 }); };

// ---------------------------------------------------------------------------------------------------- with the ball
/** The ball is gone at t = 0: start at the contact and follow through. c.v = ground speed in body units. */
function kick(u, t, c, { high = 1.75, lean = 0.22, twist = 0.55, rise = 5 } = {}) {
  const s = ramp(t, -0.02, 0.13), back = ramp(t, 0.2, 0.42), S = s * (1 - back), v = c.v ?? 0, trail = min(56, v * 100 * t), off = max(0, trail - 30);
  u.hips(0, -5 + rise * S, 4 * S);
  u.tilt(-0.12 + (lean + 0.12) * S, -0.35 + (0.35 + twist) * S - twist * back * 0.4, 0.1);
  u.back(0.05 + 0.2 * S, 0.2 - 1.05 * S * twist * 1.6, -0.08);
  u.arm(1, [0.85, 0.25 - 0.35 * S, 0.65 - 1.15 * S], [0.8, 0.35 - 0.3 * S, 0.55 - 1.2 * S]);
  u.arm(-1, [0.75, -0.25 + 0.1 * S, -0.65 + 1.2 * S], [0.55, -0.1 + 0.3 * S, -0.5 + 1.35 * S]);
  u.foot(1, 11, off * 0.55 + 6 * S, 4 - trail, { pitch: off * 0.018 + 0.25 * S });
  swing(u, -1, 0.42 + (high - 0.42) * S, 7 - 8 * S, 0.02);
}
const pass = (u, t, c) => { kick(u, t, c, { high: 0.95, lean: 0.12, twist: 0.35, rise: 1 }); u.p.turn(B.footR, 0, -0.7, 0); };
const lob = (u, t, c) => kick(u, t, c, { high: 1.45, lean: -0.32, twist: 0.25, rise: 3 });
/** Loading a shot. load 0..1 */
function charge(u, load, c) {
  const run = ramp(c.v ?? 0, 1.2, 3), k = 0.45 + 0.55 * load, tremble = load > 0.9 ? 0.02 * wave(c.time, 14) : 0;
  u.hips(0, -5 * k, -3 * k * (1 - run));
  u.tilt(-0.1 * k + tremble, 0, 0);
  u.back(-0.12 * k, -0.75 * k, 0.12 * k);
  u.arm(1, [0.75, 0.35, 0.75], [0.35, 0.45, 0.85], k);
  u.arm(-1, [0.7, 0.05, -0.85], [0.65, 0.3, -0.8], k);
  if (run < 0.98) { u.p.hold(); u.foot(1, 12, 0, 12, { open: 0.15 }); u.foot(-1, 11, 14 + 44 * k, -34 - 20 * k, { pitch: 1.25 * k, open: 0.3 }); u.p.fade((1 - run) * min(1, k * 1.4)); }
}
function volley(u, t, c) {
  if ((c.air ?? 0) > 0.55 || (c.ballY ?? 0) > 1.55) {
    // Overhead kick: the body turns around its hips, the right leg goes over the head.
    const s = ramp(t, -0.06, 0.12);
    u.hips(0, 14 * s, -8 * s); u.tilt(-1.25 - 0.95 * s, 0.15, 0);
    u.back(0.25, 0, 0);
    u.leg(-1, [0.05, -0.2 + 0.75 * s, 1], [0, 0.1 + 0.75 * s, 0.9]); u.leg(1, [0.2, -0.75 + 0.35 * s, 0.7], [0.1, -0.8, -0.35]);
    u.arm(1, [0.95, 0.1, -0.35], [0.8, 0.3, -0.3]); u.arm(-1, [0.95, 0.1, -0.35], [0.8, 0.3, -0.3]);
    return;
  }
  const s = ramp(t, -0.03, 0.14), back = ramp(t, 0.24, 0.42);
  u.hips(6, -9 + 5 * back, 0); u.tilt(0.05, -0.5 + 1.15 * s, -0.72 * (1 - back)); u.back(0.1, 0.35 - 0.8 * s, 0.25);
  u.foot(1, 8, 0, -2, { open: 0.5 });
  u.leg(-1, [0.95 - 0.75 * s, 0.1, 0.1 + 0.9 * s], [0.75 - 0.75 * s, 0.05, 0.35 + 0.6 * s], 1 - back);
  u.arm(1, [0.8, 0.45, 0.5 - 0.9 * s], [0.7, 0.6, 0.3]); u.arm(-1, [0.8, 0.5, -0.5 + s], [0.6, 0.65, 0]);
}
function header(u, t, c) {
  const s = ramp(t, -0.03, 0.09), back = ramp(t, 0.2, 0.42), air = 1 - ramp(t, 0.16, 0.32);
  u.hips(0, -2, -6 + 16 * s * (1 - back)); u.tilt(-0.3 + 0.5 * s * (1 - back), 0, 0); u.back(-0.45 + 1.05 * s * (1 - back), 0, 0); u.head(-0.35 + 0.8 * s * (1 - back));
  u.arm(1, [0.9, 0.1 - 0.2 * s, 0.45 - 1.15 * s], [0.45, 0.35, 0.7 - 0.7 * s]); u.arm(-1, [0.9, 0.1 - 0.2 * s, 0.45 - 1.15 * s], [0.45, 0.35, 0.7 - 0.7 * s]);
  if ((c.lift ?? 0) > 0.05) { u.p.hold(); u.leg(1, [0.15, -1, 0.1 - 0.35 * s], [0, -0.55, -0.85]); u.leg(-1, [0.15, -1, 0.3 - 0.4 * s], [0, -0.75, -0.65]); u.p.fade(air); } else u.stance(16, 10);
}
const trap = (u, t) => { const s = bump(t, 0, 0.05, 0.1, 0.22); u.hips(0, -4 * s, 0); u.back(0.12 * s); u.p.hold(); u.foot(-1, 7, 9, 34, { pitch: -0.35, open: 0.5 }); u.p.fade(0.7 * s); u.arm(1, [0.8, -0.3, 0.1], [0.7, 0.1, 0.5], 0.6 * s); u.arm(-1, [0.8, -0.3, -0.2], [0.7, 0.1, 0.4], 0.6 * s); };
/** Overcharged ball at the feet, last second: arms up, knees up, screaming. */
function panic(u, t, c) {
  const f = wave(c.time, 5.2), g = wave(c.time, 5.2, 0.25);
  u.back(-0.12, 0.2 * f, 0.1 * g); u.head(-0.2, 0.55 * wave(c.time, 2.6), 0.12 * f);
  u.arm(1, [0.45 + 0.35 * f, 0.9, 0.15 * g], [0.35 * g, 1, 0.45 * f]); u.arm(-1, [0.45 - 0.35 * f, 0.9, -0.15 * g], [-0.35 * g, 1, -0.45 * f]);
}

// ---------------------------------------------------------------------------------------------------- winning it
function poke(u, t, c) {
  const s = bump(t, -0.02, 0.05, 0.13, 0.28), drift = min(26, (c.v ?? 0) * 100 * t * 0.5);
  u.hips(0, -15 * s, 12 * s); u.tilt(0.1 * s, 0.35 * s, 0); u.back(0.22 * s, -0.45 * s, 0);
  u.foot(-1, 6, 4 * s, 26 + 58 * s, { pitch: -0.25 * s, open: 0.35 }); u.foot(1, 13, 0, -14 - drift, { open: 0.45, pitch: 0.35 * s });
  u.arm(1, [0.85, 0.05, 0.6 * s], [0.6, 0.2, 0.8]); u.arm(-1, [0.9, -0.05, -0.7 * s], [0.85, 0.15, -0.35]);
}
function windup(u, t) {
  const s = ramp(t, 0, 0.1);
  u.hips(0, -20 * s, -12 * s); u.tilt(-0.2 * s, -0.25 * s, 0); u.back(0.3 * s, 0.2 * s, 0);
  u.foot(1, 13, 0, 34 * s, { pitch: -0.3 * s }); u.foot(-1, 14, 4 * s, -34 * s, { pitch: 0.7 * s, open: 0.4 });
  u.arm(1, [0.7, -0.35, -0.8], [0.6, 0, -0.75], s); u.arm(-1, [0.75, -0.3, -0.75], [0.6, 0.05, -0.7], s);
}
function lowSlide(u, s, c, slap = 0) {
  const jolt = 1.2 * wave(c.time, 11) * s;
  u.hips(0, -84 * s + jolt, -14 * s); u.tilt(-0.72 * s, 0.18 * s, 0.2 * s); u.back(0.2 * s, 0.25 * s, 0); u.head(0.45 * s);
  u.p.hold();
  u.foot(-1, 9, 0, 74, { pitch: -0.95, open: 0.05 }); u.leg(1, [0.85, 0.22, 0.6], [-0.75, -0.62, 0.1]);
  u.arm(-1, [0.55, -0.5, -0.7], [0.45, -0.85, -0.3]); u.arm(1, [0.75, 0.3 + slap * 0.5, 0.35], [0.45, 0.75 - slap * 1.7, 0.45]);
  u.p.fade(s);
}
const slide = (u, t, c) => lowSlide(u, ramp(t, -0.02, 0.09), c);
/** After a fall it takes a quarter of a second. After a slide into nothing the grass gets its beating first. */
function getup(u, t, c) {
  if (c.missed) { const s = 1 - ramp(t, 0.36, 0.62); lowSlide(u, s, { time: 0 }, bump(t, 0.05, 0.14, 0.17, 0.2) + bump(t, 0.2, 0.28, 0.31, 0.34)); return; }
  const s = 1 - ramp(t, 0, 0.27);
  u.hips(0, -42 * s, -6 * s); u.tilt(0.42 * s, 0, 0); u.back(0.35 * s, 0.2 * s, 0); u.foot(1, 15, 0, 18 * s); u.foot(-1, 17, 6 * s, -26 * s, { pitch: 0.7 * s });
  u.arm(-1, [0.35, -0.95, 0.3], [0.1, -1, 0.15], s); u.arm(1, [0.6, -0.5, 0.5], [0.1, -0.5, 0.8], s);
}
const clash = (u, t, c) => { const s = 1 - ramp(t, 0.22, 0.45); u.hips(0, 4 * s, -10 * s); u.tilt(-0.45 * s, 0, 0.1 * s); u.back(-0.3 * s); u.head(-0.35 * s); u.foot(1, 15, 6 * s, 34 * s, { pitch: -0.5 * s }); u.foot(-1, 16, 0, 18 * s, { pitch: -0.3 * s }); u.arm(1, [0.8, 0.45, 0.6], [0.5, 0.7, 0.7], s); u.arm(-1, [0.85, 0.3, 0.55], [0.6, 0.6, 0.7], s); };

// ---------------------------------------------------------------------------------------------------- in the air
/** c.rise: 1 leaving the ground, 0 at the top, -1 landing. */
function hop(u, t, c) {
  const top = 1 - c.rise * c.rise, up = max(0, c.rise), down = max(0, -c.rise);
  u.tilt(0.1 * up - 0.06 * down); u.back(0.1);
  u.leg(1, [0.18, -1 + 0.55 * top, 0.35 * down + 0.95 * top], [0.05, -0.9, -0.55 * top - 0.25 * up]); u.leg(-1, [0.18, -1 + 0.4 * top, 0.2 * down + 0.7 * top], [0.05, -0.75, -0.8 * top - 0.45 * up]);
  u.arm(1, [0.85, -0.2 + 0.55 * top, 0.25], [0.7, 0.35, 0.4]); u.arm(-1, [0.85, -0.2 + 0.55 * top, 0.1], [0.7, 0.35, 0.35]);
}
/** Flux Leap, everybody in his own way. */
function leap(u, t, c) {
  const x = (1 - c.rise) / 2, turn = ramp(x, 0.2, 0.8), mid = bump(x, 0.08, 0.35, 0.62, 0.86), end = ramp(x, 0.75, 1), start = 1 - ramp(x, 0, 0.25);
  if (c.hero === 'kira') u.tilt(0.08, turn * PI * 2, 0.12 * mid);
  else if (c.hero === 'ayla') u.tilt(0.25 * mid, 0, 0);
  else if (c.hero === 'nova') u.tilt(-turn * PI * 2, 0, 0);
  else if (c.hero === 'warden' || c.hero === 'brax') u.tilt(0.3 * mid, 0, 0);
  else u.tilt(turn * PI * 2, 0, 0);
  u.back(0.15 + 0.35 * mid * (c.hero === 'kira' || c.hero === 'ayla' ? 0.2 : 1));
  if (c.hero === 'kira') { u.leg(1, [0.05, -1, 0.15], [-0.1, -1, -0.15]); u.leg(-1, [0.05, -1, -0.1], [-0.15, -1, -0.45]); u.arm(1, [0.45, 0.1 + 0.8 * start, 0.7], [-0.6 * mid, 0.4, 0.6]); u.arm(-1, [0.45, 0.1 + 0.8 * start, 0.7], [-0.6 * mid, 0.4, 0.6]); return; }
  if (c.hero === 'ayla') { u.leg(1, [0.1, -0.75, 0.7 * start], [0, -0.8, -0.6]); u.leg(-1, [0.12, -0.9, -0.55], [0, -0.7, -0.8]); u.arm(1, [1, 0.25 + 0.3 * wave(c.time, 1.6), -0.2], [1, 0.3, -0.25]); u.arm(-1, [1, 0.25 + 0.3 * wave(c.time, 1.6), -0.2], [1, 0.3, -0.25]); return; }
  u.leg(1, [0.2, -0.8 + 0.75 * mid + 0.3 * start, 0.55 + 0.4 * mid], [0.05, -0.85, -0.6 * mid + 0.3 * end]); u.leg(-1, [0.2, -0.9 + 0.85 * mid, -0.35 * start + 0.95 * mid + 0.3 * end], [0.05, -0.8, -0.65 * mid - 0.4 * start]);
  u.arm(1, [0.4 + 0.4 * end, 0.9 * start - 0.5 * mid + 0.4 * end, 0.35 + 0.5 * mid], [0.2 + 0.6 * end, 0.9 * start - 0.4 * mid + 0.4 * end, 0.5]); u.arm(-1, [0.4 + 0.4 * end, 0.9 * start - 0.5 * mid + 0.4 * end, 0.35 + 0.5 * mid], [0.2 + 0.6 * end, 0.9 * start - 0.4 * mid + 0.4 * end, 0.5]);
}
/** Thrown up by a wind, a wall or a black hole. */
function lifted(u, t, c) {
  const a = c.time * 9 + c.slot, b = a + 2.1;
  u.tilt(0.35 * sin(a * 0.31), c.time * 1.4 + c.slot, 0.4 * sin(a * 0.23 + 1)); u.back(-0.2 + 0.15 * sin(a * 0.5), 0.2 * sin(b * 0.4), 0); u.head(-0.2, 0.4 * sin(a * 0.4));
  u.arm(1, [0.7, 0.55 + 0.45 * sin(a), 0.6 * cos(a)], [0.5, 0.6 * sin(a + 0.8), 0.7 * cos(a + 0.8)]); u.arm(-1, [0.7, 0.55 + 0.45 * sin(b), 0.6 * cos(b)], [0.5, 0.6 * sin(b + 0.8), 0.7 * cos(b + 0.8)]);
  u.leg(1, [0.3, -0.8, 0.65 * sin(a)], [0.1, -0.7, -0.55 + 0.4 * sin(a + 1)]); u.leg(-1, [0.3, -0.8, -0.65 * sin(a)], [0.1, -0.7, -0.55 - 0.4 * sin(a + 1)]);
}

// ---------------------------------------------------------------------------------------------------- hero powers
function dash(u, t, c) {
  if (c.hero === 'kira') {
    const k = wave(t, 1.7) * 0.5 + 0.5;
    u.hips(0, -24, 6); u.tilt(0.42, 0.1, -0.12); u.back(0.35, -0.3, 0); u.head(-0.55);
    u.foot(1, 7, 0, 24, { pitch: 0, open: 0.1 }); u.leg(-1, [0.35, -0.15 - 0.2 * k, -0.95], [0.2, 0.05, -0.95]);
    u.arm(1, [0.35, -0.25, -0.9], [0.3, 0.05, -0.95]); u.arm(-1, [0.25, -0.35, 0.85], [-0.3, 0.1, 0.9]);
    return;
  }
  u.tilt(0.3, 0, 0); u.back(0.18); u.head(-0.45);
  u.arm(1, [0.4, -0.1, -0.95], [0.32, 0.12, -0.95]); u.arm(-1, [0.4, -0.1, -0.95], [0.32, 0.12, -0.95]);
}
/** Folded into nothing, then stretched out of it. */
const blink = (u, t) => { const s = 1 - ramp(t, 0.08, 0.3); u.hips(0, -16 * s, 0); u.back(0.45 * s); u.head(0.2 * s); u.arm(1, [0.15, -0.35, 0.85], [-0.8, 0.45, 0.4], s); u.arm(-1, [0.15, -0.35, 0.85], [-0.8, 0.25, 0.5], s); u.stance(13, 8 * s); };
function cast(u, t, c) {
  const s = bump(t, -0.02, 0.07, 0.22, 0.42);
  u.hips(0, -8 * s, 8 * s); u.tilt(0.08 * s, 0.3 * s, 0); u.back(0, 0.35 * s, 0); u.stance(17, 20 * s);
  u.arm(-1, [0.05, 0.12, 1], [-0.08, 0.2, 1], s); u.arm(1, [0.7, -0.25, -0.75], [0.35, 0.1, -0.6], s);
}
/** c.up = seconds of wind-up: everybody sees it coming. */
function ult(u, t, c) {
  const up = c.up ?? 0.45, g = ramp(t, 0, up * 0.45), e = ramp(t, up - 0.02, up + 0.09), out = ramp(t, up + 0.24, up + 0.42), G = g * (1 - e), E = e * (1 - out), shake = 0.022 * wave(c.time, 17) * G;
  u.hips(shake * 60, -27 * G + 9 * E, 0); u.tilt(0.12 * G - 0.12 * E, 0, shake); u.back(0.62 * G - 0.42 * E, 0, 0); u.head(0.25 * G - 0.45 * E);
  u.stance(20 + 9 * E, 0, 0.45);
  const nova = c.hero === 'nova', zane = c.hero === 'zane', brax = c.hero === 'brax';
  u.arm(1, G > E ? [0.35, -0.45, 0.75] : nova ? [0.75, -0.2, -0.55] : brax ? [0.35, -0.5, 0.8] : [0.8, 0.62, 0.05], G > E ? [-0.85, 0.2, 0.5] : nova ? [0.55, -0.3, -0.7] : brax ? [0, -0.95, 0.35] : [0.55, 0.85, 0.05], max(G, E));
  u.arm(-1, G > E ? [0.35, -0.55, 0.65] : zane ? [0.12, 1, 0.1] : nova ? [0.1, 0.45, 0.95] : brax ? [0.35, -0.5, 0.8] : [0.8, 0.62, 0.05], G > E ? [-0.85, 0.05, 0.55] : zane ? [0.02, 1, 0.02] : nova ? [-0.1, 0.6, 0.85] : brax ? [0, -0.95, 0.35] : [0.55, 0.85, 0.05], max(G, E));
  c.out.lift = 0.22 * bump(t, up - 0.05, up + 0.08, up + 0.2, up + 0.36);
}
const punch = (u, t) => { const s = bump(t, -0.03, 0.05, 0.3, 0.5); u.hips(0, -13 * s, 12 * s); u.tilt(0.1 * s, 0.5 * s, 0); u.back(0.05, 0.45 * s, 0); u.stance(20, 26 * s); u.arm(-1, [0.02, 0.08, 1], [-0.04, 0.08, 1], s); u.arm(1, [0.6, -0.45, -0.7], [0.1, 0.35, 0.6], s); };

// ---------------------------------------------------------------------------------------------------- goalkeeper
function dive(u, t, c, side) {
  const go = ramp(t, 0, 0.17), rise = ramp(t, 0.6, 0.92), lie = go * (1 - rise), fly = bump(t, 0.02, 0.14, 0.3, 0.46), land = ramp(t, 0.3, 0.46) * (1 - rise);
  u.hips(side * 10 * go * (1 - rise), -14 * bump(t, 0, 0.05, 0.08, 0.16) - 12 * fly - 70 * land - 24 * bump(t, 0.6, 0.7, 0.75, 0.95), 0);
  u.tilt(-0.12 * lie, 0, -side * 1.42 * lie); u.back(-0.1 * lie, 0.12 * side * lie, 0.18 * side * land); u.head(-0.15 * lie, 0, side * 0.5 * lie);
  u.p.hold();
  u.leg(side, [0.05, -1, -0.12 - 0.2 * fly], [0, -0.95, -0.35]); u.leg(-side, [0.22, -0.72, 0.65], [0.05, -0.75, -0.65]);
  u.p.fade(lie);
  if (lie < 0.98) { u.p.hold(); u.stance(24, 6, 0.4); u.p.fade(1 - lie); }
  u.p.hold();
  u.arm(side, [0.1, 1, 0.12], [-0.02, 1, 0.2]); u.arm(-side, [-0.05, 1, 0.3], [-0.22, 0.95, 0.3]);
  u.p.fade(ramp(t, 0, 0.1) * (1 - ramp(t, 0.58, 0.8)));
}
const diveL = (u, t, c) => dive(u, t, c, 1), diveR = (u, t, c) => dive(u, t, c, -1);
/** Both gloves on the ball. c.ball = place of the ball seen from the body in cm. */
function hold(u, t, c) {
  const b = c.ball ?? [0, 118, 34], x = max(-14, min(14, b[0])), y = max(96, min(132, b[1])), z = max(30, min(44, b[2])), s = t < 0.3 ? 1 - ramp(t, 0, 0.3) : 0;
  u.hips(0, -5 - 9 * s, 0); u.back(0.16 + 0.35 * s); u.stance(19, 5, 0.3);
  u.hand(1, x + 15, y, z + 2, 1); u.hand(-1, x - 15, y - 2, z + 2, 1); u.head(0.12);
}
const caught = (u, t, c) => hold(u, t, c);
function thrown(u, t, c) {
  const s = ramp(t, -0.02, 0.14), back = ramp(t, 0.18, 0.36), S = 1 - back;
  u.hips(0, -7 * S, (-2 + 12 * s) * S); u.tilt((0.02 + 0.2 * s) * S, (-0.25 + 0.6 * s) * S, 0); u.back((-0.05 + 0.25 * s) * S, (-0.2 + 0.6 * s) * S, 0); u.stance(17, 22 * S);
  u.arm(-1, [0.25, 0.95 - 1.1 * s, 0.35 + 0.6 * s], [-0.05 - 0.25 * s, 0.8 - 1.5 * s, 0.75], S); u.arm(1, [0.35, 0.25 - 0.5 * s, 0.9 - 1.5 * s], [0.2, 0.1, 0.9 - 1.2 * s], S);
}
const punt = (u, t, c) => { kick(u, t, c, { high: 1.95, lean: 0.05, twist: 0.4, rise: 8 }); u.arm(1, [0.9, 0.2, 0.2], [0.85, 0.4, 0.2]); };
const jump = (u, t, c) => { const k = 1 - 0.4 * max(0, -c.rise); u.tilt(-0.05); u.back(-0.12); u.head(-0.35); u.leg(1, [0.15, -0.55, 0.75], [0, -0.85, -0.5]); u.leg(-1, [0.12, -1, -0.1], [0, -0.95, -0.35]); u.arm(1, [0.2, 1, 0.2], [0.0, 1, 0.25], k); u.arm(-1, [0.2, 1, 0.2], [0.0, 1, 0.25], k); };

// ---------------------------------------------------------------------------------------------------- losing control
/** Thrown away. c.spin = turns so far (radians), c.fly 1 in the air, c.dir = [left, forward] of the flight, c.rest = seconds until the body is up again. */
function knocked(u, t, c) {
  const f = c.fly, [dx, dz] = c.dir, a = c.spin, low = 1 - f, up = c.rest < 0.3 ? 1 - c.rest / 0.3 : 0, face = dz >= 0 ? 1 : -1, d = c.time * 11 + c.slot;
  u.hips(0, -84 * low + 28 * up * low, 0); u.tilt(a * dz * (1 - 0.45 * up * low), 0, -a * dx * (1 - 0.45 * up * low));
  // Face down the back arches, on the back the knees come up.
  u.back(low * (face > 0 ? -0.22 : 0.12) + 0.3 * up, 0.12 * sin(d * 0.3) * low, 0); u.head(low * (face > 0 ? -0.35 : -0.1), 0.35 * sin(d * 0.35) * low);
  const w = 0.25 + 0.75 * f;
  u.arm(1, [0.75, 0.45 + 0.4 * sin(d) * w, (face > 0 ? 0.35 : -0.25) + 0.4 * cos(d) * f], [0.55, 0.75, 0.25 * face + 0.4 * sin(d) * w]); u.arm(-1, [0.8, 0.2 + 0.4 * sin(d + 2) * w, (face > 0 ? 0.35 : -0.25) + 0.4 * cos(d + 2) * f], [0.7, 0.35, 0.3 * face - 0.4 * sin(d) * w]);
  u.leg(1, [0.3, -0.95, (face > 0 ? -0.1 : 0.35) + 0.5 * sin(d) * f], [0.1, -0.95, (face > 0 ? 0.05 : -0.45) - 0.35 * f]); u.leg(-1, [0.35, -0.95, (face > 0 ? 0.08 : 0.1) - 0.5 * sin(d) * f], [0.15, -0.9, (face > 0 ? 0.3 : -0.15) - 0.35 * f]);
}
/** Stiff as a comb, all hair up. */
function zapped(u, t, c) {
  const n = c.time * 31, k = 0.09;
  u.hips(1.5 * sin(n * 1.7), -3 + 1.5 * sin(n), 0); u.tilt(-0.06 + k * sin(n) * 0.5, k * sin(n * 1.3), k * cos(n * 1.1)); u.back(-0.2, k * sin(n * 1.9), 0); u.head(-0.35 + k * sin(n * 1.4), k * 2 * sin(n * 2.1));
  u.arm(1, [0.95, 0.15 + k * sin(n * 1.2), 0.15], [0.65, 0.8, 0.2 + k * 2 * cos(n)]); u.arm(-1, [0.95, 0.05 + k * cos(n * 1.2), 0.15], [0.7, -0.75, 0.2 + k * 2 * sin(n)]);
  u.foot(1, 22, 3 + 2 * sin(n * 1.5), 4, { open: 0.5 }); u.foot(-1, 22, 3 + 2 * cos(n * 1.5), -4, { open: 0.5 });
}
/** Caught in the middle of it. */
const frozen = (u) => { u.hips(0, -6, 0); u.back(-0.15, 0.25, 0.08); u.head(-0.2, -0.3); u.foot(1, 14, 0, 22, { open: 0.2 }); u.foot(-1, 13, 22, -24, { pitch: 0.9 }); u.arm(1, [0.8, 0.3, 0.45], [0.35, 0.85, 0.4]); u.arm(-1, [0.8, -0.15, -0.5], [0.7, 0.45, 0.3]); };
/** Rolled flat, c.v = crawling. The body itself is squashed by the view. */
function pancake(u, t, c) {
  const k = c.time * 7, m = min(1, (c.v ?? 0) / 1.2);
  u.hips(0, -72, 0); u.tilt(1.5, 0, 0); u.head(-0.9, 0.25 * sin(k * 0.5));
  u.arm(1, [0.75, 0.75 + 0.35 * m * sin(k), 0.1], [0.45, 0.9, 0.1]); u.arm(-1, [0.75, 0.75 - 0.35 * m * sin(k), 0.1], [0.45, 0.9, 0.1]);
  u.leg(1, [0.6, -0.8 + 0.3 * m * sin(k), 0], [0.4, -0.95, 0]); u.leg(-1, [0.6, -0.8 - 0.3 * m * sin(k), 0], [0.4, -0.95, 0]);
}
/** Laid over running on ice: arms like windmills, knees apart. */
function slippery(u, w, c) {
  const a = c.time * 13 + c.slot * 2;
  u.tilt(0.14 * sin(a * 0.42) * w, 0, 0.16 * sin(a * 0.31 + 1) * w); u.back(-0.08 * w, 0.15 * sin(a * 0.4) * w, 0);
  u.arm(1, [0.75, sin(a), cos(a)], [0.6, sin(a + 0.5), cos(a + 0.5)], w); u.arm(-1, [0.75, sin(a + 1.4), cos(a + 1.4)], [0.6, sin(a + 1.9), cos(a + 1.9)], w);
}

// ---------------------------------------------------------------------------------------------------- talking with the body
const call = (u, t, c) => { const k = wave(c.time, 2.4); u.arm(1, [0.3, 1, 0.05], [0.12 + 0.35 * k, 1, 0.1]); u.arm(-1, [0.55, -0.55, 0.6], [-0.55, 0.75, 0.4], 0.9); u.head(-0.1); };
const help = (u, t, c) => { const s = bump(t, 0, 0.12, 0.4, 0.6); u.hips(0, -14 * s, 4 * s); u.back(0.55 * s, 0.3 * s, 0); u.arm(-1, [0.2, -0.55, 0.9], [0.05, -0.65, 0.8], s); u.stance(18, 16 * s); };
const tired = (u, t, c) => { const k = wave(c.time, 0.9); u.hips(0, -12, -8); u.tilt(0.35); u.back(0.55 + 0.05 * k); u.head(0.15 + 0.08 * k); u.stance(20, 0, 0.3); u.hand(1, 19, 58, 14, 1, [1, 0.1, -0.5]); u.hand(-1, -19, 58, 14, 1, [1, 0.1, -0.5]); };
function sad(u, t, c) {
  const k = wave(c.time, 0.45, c.slot * 0.3), style = c.slot % 3;
  if (style === 0) { u.hips(0, -3, 0); u.back(0.22); u.head(0.45, 0.35 * k); u.stance(13, 3); u.arm(1, [0.6, 0.55, 0.35], [-0.65, 0.75, -0.1]); u.arm(-1, [0.6, 0.55, 0.35], [-0.65, 0.75, -0.1]); }
  else if (style === 1) { u.hips(0, -62, -4); u.tilt(0.1); u.back(0.6 + 0.05 * k); u.head(0.45); u.foot(1, 13, 0, 24, { open: 0.15 }); u.foot(-1, 13, 6, -44, { pitch: 1.3 }); u.arm(1, [0.25, -0.75, 0.65], [-0.35, -0.55, 0.6]); u.arm(-1, [0.45, -0.85, 0.35], [0.05, -1, 0.3]); }
  else { u.hips(0, -2, 0); u.back(0.3); u.head(0.6, 0.28 * k); u.stance(12, 0); u.arm(1, [0.12, -1, 0.12], [0.02, -1, 0.2]); u.arm(-1, [0.12, -1, 0.12], [0.02, -1, 0.2]); }
}
const clap = (u, t, c) => { const k = 0.5 + 0.5 * wave(c.time, 3.1, c.slot * 0.21), o = 8 + 13 * k; u.hips(0, 1.2 * wave(c.time, 1.5, c.slot * 0.2), 0); u.back(0.02, 0.1 * wave(c.time, 0.5)); u.stance(14, 2); u.hand(1, o, 122, 30); u.hand(-1, -o, 124, 30); };
/** Arms out like a plane, for the lap of honour. */
const plane = (u, t, c) => { const k = wave(c.time, 0.55); u.tilt(0.1, 0, 0.28 * k); u.back(0.05, 0, 0.12 * k); u.arm(1, [1, 0.12, -0.05], [1, 0.16, -0.05]); u.arm(-1, [1, 0.12, -0.05], [1, 0.16, -0.05]); };
const cheerRun = (u, t, c) => { const k = wave(c.time, 1.9, c.slot * 0.2); u.back(-0.08); u.head(-0.15); u.arm(1, [0.45, 0.95, 0.05], [0.2 + 0.2 * k, 1, 0.1]); u.arm(-1, [0.45, 0.95, 0.05], [0.2 - 0.2 * k, 1, 0.1]); };
/** Jump, fist up, again. */
function fistPump(u, t, c) {
  const k = (t * 1.55) % 1, air = bump(k, 0.12, 0.3, 0.45, 0.66), low = bump(k, 0, 0.09, 0.1, 0.2) + bump(k, 0.62, 0.72, 0.74, 0.95);
  u.hips(0, -16 * low, 0); u.back(0.12 * low - 0.15 * air); u.head(-0.3 * air);
  if (air > 0.02) { u.p.hold(); u.leg(1, [0.25, -0.8, 0.45], [0.05, -0.6, -0.8]); u.leg(-1, [0.25, -0.9, 0.1], [0.05, -0.5, -0.9]); u.p.fade(air); } if (air < 0.98) { u.p.hold(); u.stance(18, 4); u.p.fade(1 - air); }
  u.arm(-1, [0.25, -0.2 + 1.2 * air, 0.55 - 0.4 * air], [-0.05, 0.9, 0.35]); u.arm(1, [0.6, -0.5 + 0.5 * air, 0.1], [0.25, 0.5, 0.6]);
  c.out.lift = 0.42 * air;
}

// ---------------------------------------------------------------------------------------------------- six dances, 120 beats per minute
const beat = (c) => c.time * 2;
export const DANCES = {
  /** THE ROBOT */
  robot(u, t, c) {
    const b = beat(c), step = Math.floor(b), k = ease(min(1, (b - step) * 3.2)), P0 = [[0.5, 0.9], [-0.5, -0.9], [0.9, 0.9], [-0.9, 0.5]], a = P0[step % 4], z = P0[(step + 3) % 4], l = z[0] + (a[0] - z[0]) * k, r = z[1] + (a[1] - z[1]) * k;
    u.hips(5 * l, -5 - 3 * abs(l), 0); u.tilt(0, 0.35 * l, 0); u.back(0.03, 0.3 * r, 0); u.head(0, -0.7 * l); u.stance(19, 4 * r);
    u.arm(1, [0.98, 0.02, 0.1], [0.12, l, 0.35]); u.arm(-1, [0.98, 0.02, 0.1], [0.12, r, 0.35]);
  },
  /** CHICKEN STRUT */
  chicken(u, t, c) {
    const b = beat(c), f = abs(sin(b * PI)), s = sin(b * PI / 2), peck = bump((b / 2) % 1, 0.0, 0.12, 0.16, 0.34);
    u.hips(0, -16 + 4 * f, -8); u.tilt(0.32, 0.25 * s, 0); u.back(-0.1); u.head(-0.25 + 0.6 * peck, 0.2 * s);
    u.arm(1, [0.8, 0.1 + 0.45 * f, -0.35], [-0.35, -0.35 + 0.3 * f, 0.75]); u.arm(-1, [0.8, 0.1 + 0.45 * f, -0.35], [-0.35, -0.35 + 0.3 * f, 0.75]);
    u.foot(1, 14, max(0, 26 * s), 8 * s, { open: 0.5, pitch: max(0, s) * 0.4 }); u.foot(-1, 14, max(0, -26 * s), -8 * s, { open: 0.5, pitch: max(0, -s) * 0.4 });
  },
  /** AIR GUITAR */
  guitar(u, t, c) {
    const b = beat(c), hit = wave(b, 1), nod = 0.5 + 0.5 * wave(b, 0.5), lean = wave(b, 0.125);
    u.hips(0, -13 + 3 * nod, 0); u.tilt(-0.18, -0.35, 0.12 * lean); u.back(-0.12 + 0.12 * nod, -0.1, 0); u.head(0.1 + 0.55 * nod, 0.2);
    u.foot(1, 24, 0, 12, { open: 0.5 }); u.foot(-1, 24, 5 * nod, -8, { open: 0.5, pitch: 0.25 * nod });
    u.arm(1, [0.85, -0.05, 0.55], [0.35, 0.75, 0.45]); u.hand(-1, -4 + 3 * hit, 98 + 13 * hit, 28, 1, [1, 0.1, -0.4]);
  },
  /** ROYAL WAVE */
  royal(u, t, c) {
    const b = beat(c), s = wave(b, 0.25), w = wave(b, 0.5);
    u.hips(5 * s, -2, 0); u.tilt(0, 0.25 * s, -0.04 * s); u.back(-0.08, 0.1 * s, 0); u.head(-0.12, 0.35 * s, -0.14); u.foot(1, 7, 0, 6, { open: 0.25 }); u.foot(-1, 9, 3, -6, { open: 0.35, pitch: 0.25 });
    u.arm(-1, [0.5, 0.35, 0.45], [0.08 + 0.12 * w, 1, 0.1]); u.p.turn(B.handR, 0, 0.8 * w, 0); u.arm(1, [0.75, -0.55, -0.15], [-0.75, -0.25, 0.55]);
  },
  /** NAP TIME: yawns, lies down on the grass, wakes up with a start */
  nap(u, t, c) {
    const k = (t % 5.2) / 5.2, lie = bump(k, 0.16, 0.3, 0.82, 0.88), snore = 0.5 + 0.5 * wave(c.time, 0.5), yawn = bump(k, 0, 0.06, 0.1, 0.18), start = bump(k, 0.86, 0.9, 0.93, 0.99);
    u.hips(0, -80 * lie + 2 * snore * lie, 0); u.tilt(-0.08 * yawn, 0, -1.45 * lie); u.back(-0.3 * yawn + 0.35 * lie + 0.05 * snore * lie - 0.2 * start); u.head(-0.4 * yawn, 0, 0.1 * lie);
    u.p.hold(); u.leg(1, [0.05, -0.75, 0.7], [0, -0.7, -0.75]); u.leg(-1, [0.02, -0.6, 0.85], [0, -0.75, -0.75]); u.p.fade(lie); if (lie < 0.98) { u.p.hold(); u.stance(15, 3); u.p.fade(1 - lie); }
    u.arm(1, lie > 0.5 ? [0.1, 0.95, 0.35] : [0.6, 0.9 * yawn + start - 0.5, 0.2], lie > 0.5 ? [-0.7, 0.35, 0.3] : [0.2, 0.8, 0.1]); u.arm(-1, lie > 0.5 ? [-0.1, 0.45, 0.9] : [0.6, 0.9 * yawn + start - 0.5, 0.2], lie > 0.5 ? [-0.5, 0.85, -0.1] : [0.2, 0.8, 0.1]);
  },
  /** KNEE SLIDE, then shaking both fists at the sky */
  knees(u, t, c) {
    const s = ramp(t, 0, 0.22), k = wave(beat(c), 1);
    u.hips(0, -56 * s, 0); u.tilt(-0.3 * s); u.back(-0.38 * s + 0.05 * k); u.head(-0.4 * s);
    u.p.hold(); u.leg(1, [0.35, -0.72, 0.65], [0.1, -0.3, -1]); u.leg(-1, [0.35, -0.72, 0.65], [0.1, -0.3, -1]); u.p.fade(s);
    u.arm(1, [0.75, 0.65, -0.1], [0.3, 0.9, 0.1 + 0.2 * k]); u.arm(-1, [0.75, 0.65, -0.1], [0.3, 0.9, 0.1 - 0.2 * k]);
  },
};
export const DANCE_IDS = Object.keys(DANCES);
/** What each hero does by himself. Nobody has to choose anything. */
export const DANCE_OF = { kira: 'royal', nova: 'guitar', zane: 'chicken', brax: 'robot', pip: 'nap', ayla: 'knees', warden: 'robot' };
export const dance = (u, t, c) => (DANCES[c.dance ?? DANCE_OF[c.hero]] ?? DANCES.robot)(u, t, c);

/** Waiting for the whistle, hero by hero. */
export function signature(u, t, c) {
  const s = wave(c.time, 0.3, c.slot * 0.17), q = wave(c.time, 1.3, c.slot * 0.3);
  if (c.hero === 'nova') { u.hips(3 * s, -1, 0); u.back(-0.06, 0.1 * s); u.head(-0.08, 0.25 * s); u.foot(1, 14, 0, 7, { open: 0.3 }); u.foot(-1, 12, 0, -5, { open: 0.3 }); u.arm(1, [0.45, -0.75, 0.45], [-0.9, 0.12, 0.35]); u.arm(-1, [0.5, -0.65, 0.5], [-0.9, 0.0, 0.42]); }
  else if (c.hero === 'zane') { const j = abs(q); u.hips(0, -5 + 6 * j, 0); u.back(0.12, 0.25 * q); u.foot(1, 14, 5 * j, 9, { pitch: 0.2 }); u.foot(-1, 14, 5 * j, -9, { pitch: 0.2 }); u.arm(1, [0.4, -0.45, 0.4 + 0.5 * max(0, q)], [-0.2, 0.55, 0.75]); u.arm(-1, [0.4, -0.45, 0.4 + 0.5 * max(0, -q)], [-0.2, 0.55, 0.75]); }
  else if (c.hero === 'kira') { const r = c.time * 2.2; u.hips(4 * s, -1, 0); u.tilt(0, 0, 0.05 * s); u.head(-0.05, 0.3 * s, 0.12 * s); u.foot(1, 12, 0, 8, { open: 0.3 }); u.foot(-1, 14, 0, -4, { open: 0.35 }); u.arm(1, [0.7, -0.6, -0.1], [-0.55, -0.1, 0.45]); u.arm(-1, [0.6, 0.15 * sin(r), 0.6], [0.1, 0.85, 0.4 + 0.2 * cos(r)]); }
  else if (c.hero === 'brax') { const j = bump((c.time * 0.8) % 1, 0, 0.1, 0.16, 0.4); u.hips(0, -8, 0); u.back(0.06, 0.15 * s); u.stance(26, 0, 0.5); u.arm(1, [0.75, -0.35, 0.3 + 0.4 * j], [-0.5, 0.3, 0.75]); u.arm(-1, [0.75, -0.35, 0.3], [-0.55 - 0.3 * j, 0.25, 0.6]); }
  else if (c.hero === 'pip') { const j = abs(wave(c.time, 1.1)); u.hips(0, -6 + 12 * j, 0); u.head(-0.15, 0.3 * s, 0.2 * q); u.foot(1, 13, 9 * j, 3); u.foot(-1, 13, 9 * j, -3); u.arm(1, [0.55, 0.9, 0.1], [0.3 * q, 1, 0.1]); u.arm(-1, [0.8, -0.35, 0.2], [0.5, 0.4, 0.5]); }
  else if (c.hero === 'ayla') { u.hips(2 * s, 0, 0); u.back(-0.12, 0.1 * s); u.head(-0.15, 0.2 * s); u.foot(1, 5, 0, 5); u.foot(-1, 7, 30, -4, { pitch: 0.5 }); u.arm(1, [0.95, 0.15 + 0.1 * q, -0.1], [0.95, 0.35, 0]); u.arm(-1, [0.95, 0.15 + 0.1 * q, -0.1], [0.95, 0.35, 0]); }
  else { const j = bump((c.time * 0.9) % 1, 0, 0.08, 0.14, 0.4), o = 26 - 14 * j; u.hips(0, -7, 0); u.back(0.12); u.stance(25, 0, 0.45); u.hand(1, o, 118, 36, 1, [1, 0, -0.2]); u.hand(-1, -o, 118, 36, 1, [1, 0, -0.2]); }
}
/** Emote wheel: HERE!, SHOOT!, SORRY, NICE!, HAHA, UH-OH, then the dances. */
export const EMOTES = [
  call,
  (u, t) => { const s = bump(t, 0, 0.1, 1, 1.3); u.arm(-1, [0.15, 0.1, 1], [0, 0.12, 1], s); u.back(0.05, 0.3 * s); },
  (u, t, c) => { u.back(0.25); u.head(0.3); u.hand(1, 5, 122, 26); u.hand(-1, -5, 122, 26); },
  (u, t, c) => clap(u, t, c),
  (u, t, c) => { const k = wave(c.time, 4.2); u.hips(0, -5 + 1.5 * k, 0); u.back(0.35 + 0.08 * k); u.head(-0.3 + 0.12 * k); u.hand(1, 9, 100, 20); u.hand(-1, -9, 104, 20); u.stance(17, 3); },
  (u, t, c) => { u.back(0.1); u.head(0.1, 0.3 * wave(c.time, 0.9)); u.arm(1, [0.75, 0.55, 0.3], [-0.75, 0.6, -0.1]); u.arm(-1, [0.75, 0.55, 0.3], [-0.75, 0.6, -0.1]); },
  ...Object.values(DANCES),
];

/** protocol.js ACTS -> look. over: only laid over running, legs keep going. in / out: seconds to glide in and out. */
export const ACTION = {
  none: null,
  kick: { fn: kick, in: 0.045, out: 0.2 }, pass: { fn: pass, in: 0.05, out: 0.16 }, lob: { fn: lob, in: 0.05, out: 0.18 }, volley: { fn: volley, in: 0.05, out: 0.22 }, header: { fn: header, in: 0.05, out: 0.18 },
  poke: { fn: poke, in: 0.05, out: 0.14 }, slide: { fn: slide, in: 0.06, out: 0.1 }, windup: { fn: windup, in: 0.06, out: 0.06 }, getup: { fn: getup, in: 0.09, out: 0.14 }, clash: { fn: clash, in: 0.05, out: 0.16 }, trap: { fn: trap, over: true, in: 0.05, out: 0.12 },
  hop: { fn: hop, in: 0.06, out: 0.1 }, leap: { fn: leap, in: 0.08, out: 0.12 }, jump: { fn: jump, in: 0.07, out: 0.14 },
  dash: { fn: dash, in: 0.07, out: 0.16 }, blink: { fn: blink, in: 0.03, out: 0.12 }, cast: { fn: cast, in: 0.05, out: 0.16 }, ult: { fn: ult, in: 0.08, out: 0.18 }, punch: { fn: punch, in: 0.05, out: 0.16 },
  diveL: { fn: diveL, in: 0.05, out: 0.16 }, diveR: { fn: diveR, in: 0.05, out: 0.16 }, catch: { fn: caught, in: 0.05, out: 0.12 }, throw: { fn: thrown, in: 0.05, out: 0.16 }, punt: { fn: punt, in: 0.045, out: 0.2 },
  call: { fn: call, over: true, in: 0.1, out: 0.2 }, help: { fn: help, in: 0.1, out: 0.16 }, cheer: { fn: fistPump, in: 0.14, out: 0.2 }, dance: { fn: dance, in: 0.2, out: 0.2 }, sad: { fn: sad, in: 0.35, out: 0.25 }, panic: { fn: panic, over: true, in: 0.08, out: 0.12 }, tired: { fn: tired, in: 0.25, out: 0.2 },
};
/** protocol.js STATUSES -> look. */
export const STATE = { none: null, knocked: { fn: knocked, in: 0.07, out: 0.12 }, frozen: { fn: frozen, in: 0.05, out: 0.14 }, zapped: { fn: zapped, in: 0.04, out: 0.12 }, lifted: { fn: lifted, in: 0.12, out: 0.16 }, pancake: { fn: pancake, in: 0.05, out: 0.16 } };
export { call, cheerRun, clap, fistPump, hold, panic, plane, sad, slippery, charge };
