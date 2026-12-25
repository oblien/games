// Exact arithmetic for the simulation. Every browser must compute the same bits, so nothing in src/sim or src/bots may use
// Math.hypot, exp, log, pow, sin, cos, tan, atan2, random, Date or the ** operator. test/sim.test.mjs checks the sources.
export const HZ = 60;
export const DT = 1 / 60;

/** One step of a clock that runs down to exactly 0. No tiny floating point rest that a keyframe would round away before the alarm rings */
export const cool = (v) => (v > 0.0167 ? v - DT : 0);
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const vec = (x, y) => ({ x, y });
export const dist = (a, b) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
export const mix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
/** Round to a grid that is exact in binary (step = 1/2, 1/4, 1/16 ...). Used by the codec. */
export const grid = (v, step) => Math.round(v / step) * step;
/** Point on a circle without sin/cos: turn 0..1, 32 steps, exact table. */
const RING = [[1, 0], [0.98078528, 0.19509032], [0.92387953, 0.38268343], [0.83146961, 0.55557023], [0.70710678, 0.70710678], [0.55557023, 0.83146961], [0.38268343, 0.92387953], [0.19509032, 0.98078528]];
export function ring(turn) {
  const i = ((Math.floor(turn * 32) % 32) + 32) % 32, [c, s] = RING[i & 7];
  return i < 8 ? { x: c, y: s } : i < 16 ? { x: -s, y: c } : i < 24 ? { x: -c, y: -s } : { x: s, y: -c };
}

/** mulberry32, the generator of the original. rng() in [0, 1), rng.state() to save it. */
export function createRandom(seed) {
  let a = seed | 0;
  const rng = () => {
    a = (a + 1831565813) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.state = () => a;
  return rng;
}
/** Seed from any small integers */
export function mixSeed(...parts) {
  let h = 2166136261;
  for (const p of parts) {
    h = Math.imul(h ^ (p | 0), 16777619);
    h = Math.imul(h ^ (h >>> 13), 1540483477);
  }
  return (h ^ (h >>> 15)) | 0;
}
/** 32-bit checksum of a text */
export function checksum(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h ^ (h >>> 15)) >>> 0;
}
/** x to the power 1.58 with + - * / only (growth of the endless waves in the original) */
export function power158(x) {
  let k = 0, m = x;
  while (m > 1.5) {
    m /= 2;
    k++;
  }
  const z = (m - 1) / (m + 1), z2 = z * z;
  let s = 0, p = z;
  for (let i = 1; i < 40; i += 2) {
    s += p / i;
    p *= z2;
  }
  const y = 1.58 * (2 * s + k * 0.6931471805599453), n = Math.floor(y), f = y - n;
  let r = 1, t = 1;
  for (let i = 1; i < 24; i++) {
    t *= f / i;
    r += t;
  }
  for (let i = 0; i < n; i++) r *= 2.718281828459045;
  return r;
}
