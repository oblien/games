// The reef as pure maths: a signed distance field. No three.js, no DOM, same result on every device.
// Ported from the original (class Sd, moteur 31510 to 31715). Shapes, noise and constants are the original's, the placement is new:
// a small arena in the middle, the wide landscape of the original around it as scenery.
import { createRng } from '../../../../shared/rng.js';

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Frame-rate independent approach */
export const damp = (v, to, speed, dt) => lerp(to, v, Math.exp(-speed * dt));
export const TAU = Math.PI * 2;
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const h2 = (x, y, s) => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
function noise2(x, y, s) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const a = u * u * u * (u * (u * 6 - 15) + 10), b = v * v * v * (v * (v * 6 - 15) + 10);
  return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), a), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), a), b) * 2 - 1;
}
export function fbm2(x, y, octaves, s = 0) {
  let k = 0.5, sum = 0;
  for (let o = 0; o < octaves; o++) { sum += k * noise2(x, y, s + o); x = x * 2.03 + 11.3; y = y * 2.03 - 7.1; k *= 0.5; }
  return sum;
}
const h3 = (x, y, z, s) => {
  let i = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1103515245) + Math.imul(s, 1442695041);
  i = Math.imul(i ^ (i >>> 13), 1274126177);
  return ((i ^ (i >>> 16)) >>> 0) / 4294967296;
};
export function noise3(x, y, z, s = 0) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let a = x - i, b = y - j, c = z - k;
  a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  const p = lerp(lerp(h3(i, j, k, s), h3(i + 1, j, k, s), a), lerp(h3(i, j + 1, k, s), h3(i + 1, j + 1, k, s), a), b);
  const q = lerp(lerp(h3(i, j, k + 1, s), h3(i + 1, j, k + 1, s), a), lerp(h3(i, j + 1, k + 1, s), h3(i + 1, j + 1, k + 1, s), a), b);
  return lerp(p, q, c) * 2 - 1;
}
const smin = (a, b, k) => { const n = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - n * n * k * 0.25; };

/**
 * @typedef {{x:number,y:number,z:number,wide:number,high:number,kind:string,blobs:object[],holes:object[],s:number,id:number,cx:number,cy:number,cz:number,radius:number}} Rock
 *   kind: heart (centre), rock, tunnel, arch, needle, mound (under a nest), far (scenery, not solid)
 */
export function createReef(seed, { R, ring, nests, rocks: count, tunnel = 0.4 }) {
  const rng = createRng(seed * 7919 + 13), rocks = [], far = [];
  /** Height of the sand. The bowl rises in the north and falls off in the south beyond 17 m, as in the original. */
  function ground(x, z) {
    const d = Math.hypot(x, z), open = smooth(-0.15, 0.55, -z / (d + 1e-6)) * smooth(6, 16, d);
    return 0.9 + 0.75 * fbm2(x * 0.075 + 4, z * 0.075 - 2, 3, seed) + 0.16 * fbm2(x * 0.42, z * 0.42, 2, seed + 40)
      + (1 - open) * smooth(17, 34, d) * 5 - open * (smooth(17, 30, d) * 7 + smooth(28, 50, d) * 16);
  }
  function add(list, x, z, { wide, high, kind, turn }) {
    const y = ground(x, z), blobs = [], holes = [];
    if (kind === 'arch') {
      const a = turn ?? rng() * TAU, c = Math.cos(a), s = Math.sin(a), v = wide * 0.92, m = high * 1.05;
      for (const g of [-1, 1]) {
        blobs.push({ x: x + c * v * g, y: y + m * 0.28, z: z + s * v * g, rx: wide * 0.52, ry: m * 0.72, rz: wide * 0.5 });
        blobs.push({ x: x + c * v * 0.62 * g, y: y + m * 0.95, z: z + s * v * 0.62 * g, rx: wide * 0.5, ry: m * 0.24, rz: wide * 0.42 });
      }
      blobs.push({ x, y: y + m * 1.06, z, rx: wide * 0.62, ry: m * 0.22, rz: wide * 0.44 });
    } else if (kind === 'mound') blobs.push({ x, y: y - high * 0.15, z, rx: wide, ry: high, rz: wide });
    else {
      const n = kind === 'needle' ? 5 : 3 + Math.floor(wide * 1.6);
      for (let f = 0; f < n; f++) {
        const d = f * 2.4 + rng(), p = f / n, v = kind === 'needle' ? 0.22 : f ? 0.62 : 0, m = wide * v * Math.sqrt(rng.range(0.3, 1));
        const g = kind === 'needle' ? lerp(0.78, 0.34, p) : rng.range(0.5, 0.78);
        blobs.push({
          x: x + Math.cos(d) * m, y: y + high * (kind === 'needle' ? p * 1.25 : rng.range(0.05, kind === 'heart' ? 0.3 : 0.52)), z: z + Math.sin(d) * m,
          rx: wide * g, ry: high * (kind === 'needle' ? 0.42 : rng.range(0.42, 0.72)), rz: wide * g * rng.range(0.8, 1.15),
        });
      }
    }
    if (kind === 'tunnel') {
      const a = turn ?? rng() * TAU, c = Math.cos(a) * wide * 1.8, s = Math.sin(a) * wide * 1.8, p = y + high * 0.3 + 0.2;
      holes.push({ x0: x - c, y0: p - 0.1, z0: z - s, x1: x + c, y1: p + 0.25, z1: z + s, r: tunnel });
    }
    const rock = { x, y, z, wide, high, kind, blobs, holes, s: rng() * 100, id: list.length, cx: x, cy: y + high * 0.6, cz: z, radius: 0 };
    for (const b of blobs) rock.radius = Math.max(rock.radius, Math.hypot(b.x - rock.cx, b.y - rock.cy, b.z - rock.cz) + Math.max(b.rx, b.ry, b.rz) + 0.45);
    list.push(rock);
    return rock;
  }

  add(rocks, 0, 0, { wide: 1.3, high: 1.7, kind: 'heart' });
  // Rocks stand on a ring in the gaps between nests, so that every nest has open water in front and cover to both sides.
  const start = rng() * TAU, homes = Array.from({ length: nests }, (_, i) => { const a = start + (i / nests) * TAU; return [Math.cos(a) * ring, Math.sin(a) * ring]; });
  const kinds = ['tunnel', 'arch', 'rock', 'tunnel', 'needle', 'arch', 'tunnel', 'rock'], turn = rng.int(0, kinds.length - 1);
  for (let i = 0; i < count; i++) {
    const kind = kinds[(i + turn) % kinds.length], a = start + ((i + 0.5) / count) * TAU + rng.range(-0.16, 0.16), wide = kind === 'arch' ? rng.range(0.8, 1) : rng.range(0.75, 1.1);
    let d = rng.range(ring * 0.66, ring * 0.78), x = 0, z = 0;
    for (let k = 0; k < 40; k++) {
      x = Math.cos(a) * d; z = Math.sin(a) * d;
      if (homes.every(([hx, hz]) => Math.hypot(hx - x, hz - z) > wide + 1.05)) break;
      d -= 0.06;
    }
    add(rocks, x, z, { wide, high: rng.range(1.5, 2.3) * (0.75 + wide * 0.3), kind, turn: kind === 'needle' ? undefined : a + rng.range(-0.5, 0.5) + (kind === 'arch' ? Math.PI / 2 : 0) });
  }
  for (const [x, z] of homes) add(rocks, x, z, { wide: 0.52, high: 0.42, kind: 'mound' });
  // Scenery outside of the play area. Never solid, nobody gets there.
  for (let n = 0; n < 500 && far.length < 11; n++) {
    const near = far.length < 5, d = near ? rng.range(R + 3.2, R + 7) : rng.range(R + 7, 29), a = rng() * TAU, x = Math.cos(a) * d, z = Math.sin(a) * d, wide = near ? rng.range(1.3, 2.1) : rng.range(1.7, 3.1);
    if (far.some((f) => Math.hypot(f.x - x, f.z - z) < f.wide + wide + 2)) continue;
    add(far, x, z, { wide, high: rng.range(1.7, 2.6) * (0.75 + wide * 0.35), kind: ['arch', 'rock', 'tunnel', 'rock', 'needle'][far.length % 5] });
  }

  function rockDist(t, x, y, z) {
    let s = 1000;
    for (const b of t.blobs) {
      const l = (x - b.x) / b.rx, h = (y - b.y) / b.ry, u = (z - b.z) / b.rz, f = Math.sqrt(l * l + h * h + u * u), d = l / b.rx, p = h / b.ry, v = u / b.rz;
      const m = Math.sqrt(d * d + p * p + v * v) + 1e-6;
      s = smin(s, f < 0.001 ? -Math.min(b.rx, b.ry, b.rz) : (f * (f - 1)) / m, 0.42);
    }
    if (s > 0.9) return s - 0.4;
    const k = t.kind === 'mound' ? 0.25 : t.kind === 'heart' || t.wide > 1.3 ? 1 : 0.72, o = t.s;
    s += k * 0.3 * noise3(x * 0.8 + o, y * 0.7, z * 0.8) + k * 0.13 * noise3(x * 2.1, y * 1.6 + o, z * 2.1) + 0.055 * noise3(x * 5.2, y * 4.4, z * 5.2 + o);
    for (const c of t.holes) {
      const l = c.x1 - c.x0, h = c.y1 - c.y0, u = c.z1 - c.z0, f = clamp(((x - c.x0) * l + (y - c.y0) * h + (z - c.z0) * u) / (l * l + h * h + u * u));
      const d = Math.hypot(x - c.x0 - l * f, y - c.y0 - h * f, z - c.z0 - u * f) - c.r - 0.07 * noise3(x * 1.7, y * 1.7, z * 1.7 + o);
      s = -smin(-s, d, 0.2);
    }
    return s;
  }
  /** Metres to the nearest rock or sand. Negative inside. */
  function dist(x, y, z) {
    let e = (y - ground(x, z)) * 0.86;
    for (const r of rocks) {
      const s = Math.hypot(x - r.cx, y - r.cy, z - r.cz) - r.radius;
      if (s < e) e = Math.min(e, s > 0.5 ? s : rockDist(r, x, y, z));
    }
    return e;
  }
  /** Unit vector away from the nearest surface, written into out */
  function normal(x, y, z, out = { x: 0, y: 1, z: 0 }, e = 0.03) {
    const i = dist(x + e, y - e, z - e), s = dist(x - e, y - e, z + e), o = dist(x - e, y + e, z - e), a = dist(x + e, y + e, z + e);
    const c = i - s - o + a, l = -i - s + o + a, h = -i + s - o + a, u = Math.hypot(c, l, h) || 1;
    out.x = c / u; out.y = l / u; out.z = h / u;
    return out;
  }
  /** Free distance from a towards b, Infinity when nothing is in the way */
  function ray(ax, ay, az, bx, by, bz, r = 0.02) {
    const L = Math.hypot(bx - ax, by - ay, bz - az) || 1e-6, dx = (bx - ax) / L, dy = (by - ay) / L, dz = (bz - az) / L;
    for (let c = 0, n = 0; c < L && n < 60; n++) {
      const d = dist(ax + dx * c, ay + dy * c, az + dz * c);
      if (d < r) return c;
      c += Math.max(d * 0.85, 0.03);
    }
    return Infinity;
  }
  const AROUND = [[0, 1, 0], [0.8, 0.6, 0], [-0.8, 0.6, 0], [0, 0.6, 0.8], [0, 0.6, -0.8], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
  /** 0 in open water, 1 in a crack or a tunnel. 0.75 and more is cover: the shark cannot bite there. */
  function shelter(x, y, z) {
    const e = dist(x, y, z);
    if (e > 0.6) return 0;
    let n = 0;
    for (const [i, s, o] of AROUND) if (dist(x + i * 0.55, y + s * 0.55, z + o * 0.55) < 0.08) n++;
    return clamp(n / 3 + smooth(0.3, 0.1, e) * 0.35);
  }
  return { seed, R, homes, rocks, far, ground, rockDist, dist, normal, ray, shelter };
}
