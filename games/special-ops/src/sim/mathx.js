// mathx.js: small maths for the simulation and the page, and a seeded random stream.
//
// Exports:
//   mx_clamp(v, lo, hi) -> number
//   mx_clamp01(v) -> number
//   mx_lerp(a, b, t) -> number
//   mx_smooth(a, b, x) -> 0..1                smoothstep between a and b
//   mx_approach(cur, target, maxStep) -> number   moves cur toward target by at most maxStep
//   mx_damp(cur, target, rate, dt) -> number  exponential approach, the same at any frame rate
//   mx_wrap(a) -> angle in [-PI, PI)
//   mx_angDiff(from, to) -> the shortest signed turn from one angle to the other, in [-PI, PI)
//   mx_lerpAngle(a, b, t) -> angle            along the shortest turn
//   mx_len2(x, z), mx_len3(x, y, z) -> length
//   mx_dist2(ax, az, bx, bz), mx_dist3(ax, ay, az, bx, by, bz) -> distance
//   mx_yawTo(dx, dz) -> yaw that looks along (dx, dz)   (forward = (-sin yaw, 0, -cos yaw))
//   mx_round3(v) -> v rounded to 0.001        what goes on the wire
//   mx_rng(seed) -> function returning [0, 1) (mulberry32): for code that needs its own stream.
//                   The match's own randomness is the rng the host hands to init and step, not this.

export const MX_TAU = 6.283185307179586;

export function mx_clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function mx_clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function mx_lerp(a, b, t) {
  return a + (b - a) * t;
}

export function mx_smooth(a, b, x) {
  const t = mx_clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export function mx_approach(cur, target, maxStep) {
  const d = target - cur;
  if (d > maxStep) return cur + maxStep;
  if (d < -maxStep) return cur - maxStep;
  return target;
}

export function mx_damp(cur, target, rate, dt) {
  return target + (cur - target) * Math.exp(-rate * dt);
}

export function mx_wrap(a) {
  return a - MX_TAU * Math.floor((a + Math.PI) / MX_TAU);
}

export function mx_angDiff(from, to) {
  return mx_wrap(to - from);
}

export function mx_lerpAngle(a, b, t) {
  return a + mx_wrap(b - a) * t;
}

export function mx_len2(x, z) {
  return Math.sqrt(x * x + z * z);
}

export function mx_len3(x, y, z) {
  return Math.sqrt(x * x + y * y + z * z);
}

export function mx_dist2(ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  return Math.sqrt(dx * dx + dz * dz);
}

export function mx_dist3(ax, ay, az, bx, by, bz) {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function mx_yawTo(dx, dz) {
  return Math.atan2(-dx, -dz);
}

export function mx_round3(v) {
  return Math.round(v * 1000) / 1000;
}

export function mx_rng(seed) {
  let a = seed >>> 0;
  return function mx_next() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
