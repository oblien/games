// Numbers and noise that track, terrain, forest and bumps share. The table comes from one seed (20261, the original's):
// physics on the page and meshes in the worker import THIS file, so picture and collision can never disagree.

const SEED = 20261;
const P = new Uint8Array(512);
{
  let t = SEED;
  const next = () => ((t = (Math.imul(t ^ (t >>> 15), 2246822519) + 2654435769) | 0) >>> 0) / 4294967296;
  const list = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const k = Math.floor(next() * (i + 1));
    [list[i], list[k]] = [list[k], list[i]];
  }
  for (let i = 0; i < 512; i++) P[i] = list[i & 255];
}
const GX = new Float64Array(256), GZ = new Float64Array(256);
for (let i = 0; i < 256; i++) ((GX[i] = Math.cos((i / 256) * Math.PI * 2)), (GZ[i] = Math.sin((i / 256) * Math.PI * 2)));
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/** Gradient noise, about -1 to 1 */
export function noise(x, y) {
  const x0 = Math.floor(x), y0 = Math.floor(y), a = x - x0, b = y - y0, u = fade(a), v = fade(b), i = x0 & 255, j = y0 & 255;
  const p = P[P[i] + j], q = P[P[i + 1] + j], r = P[P[i] + j + 1], s = P[P[i + 1] + j + 1];
  const top0 = GX[p] * a + GZ[p] * b, top1 = GX[q] * (a - 1) + GZ[q] * b;
  const low0 = GX[r] * a + GZ[r] * (b - 1), low1 = GX[s] * (a - 1) + GZ[s] * (b - 1);
  const top = top0 + (top1 - top0) * u, low = low0 + (low1 - low0) * u;
  return (top + (low - top) * v) * 1.5;
}
/** Several octaves of noise, turned a little each time */
export function fbm(x, y, octaves = 4, gain = 0.5) {
  let sum = 0, amp = 1, total = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x, y);
    total += amp;
    amp *= gain;
    const nx = x * 1.62 - y * 1.18 + 17.3;
    y = x * 1.18 + y * 1.62 - 9.1;
    x = nx;
  }
  return sum / total;
}
/** 0 to 1 from up to three whole numbers. The same everywhere, so the forest needs no seed */
export const hash = (a, b = 0, c = 0) => {
  let s = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177);
  s = Math.imul(s ^ (s >>> 13), 1103515245);
  s ^= s >>> 16;
  s = Math.imul(s, 2246822519);
  return ((s ^ (s >>> 13)) >>> 0) / 4294967296;
};
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** 0 below a, 1 above b, smooth between. a may be larger than b */
export const smooth = (v, a, b) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const mix = (a, b, t) => a + (b - a) * t;
/** Frame-rate independent approach of `to` */
export const damp = (from, to, speed, dt) => to + (from - to) * Math.exp(-speed * dt);
export const wrapAngle = (a) => ((a = (a + Math.PI) % (2 * Math.PI)), (a < 0 ? a + 2 * Math.PI : a) - Math.PI);
