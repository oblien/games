// Everything flat is painted once per arena into one picture of the ground: soil, sand, shores, paths, beds, rugs' aprons, and into a second
// small one the soft shadows. No draw calls and no jagged cells, whatever the arena contains. Pure data, no three.js.
import { themeOf, rgbOf, mixHex } from './themes.js';
import { CELL } from '../../sim/lawn.js';

export const MARGIN = 26; // metres of painted ground around the arena
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Signed distance in metres, positive inside. Ovals are close enough for soft edges. */
export function insideOf(shape) {
  const c = Math.cos(shape.turn || 0), s = Math.sin(shape.turn || 0), { x, z, rx, rz } = shape;
  if (shape.oval) return (px, pz) => { const dx = px - x, dz = pz - z, u = (dx * c - dz * s) / rx, v = (dx * s + dz * c) / rz; return (1 - Math.hypot(u, v)) * Math.min(rx, rz); };
  return (px, pz) => {
    const dx = px - x, dz = pz - z, u = Math.abs(dx * c - dz * s) - rx, v = Math.abs(dx * s + dz * c) - rz;
    return u > 0 && v > 0 ? -Math.hypot(u, v) : -Math.max(u, v);
  };
}
/** Positive inside the fence, metres. */
export function insideArena(a) {
  const X = a.w / 2, Z = a.h / 2;
  if (a.shape === 'rect') return (x, z) => Math.min(X - Math.abs(x), Z - Math.abs(z));
  return (x, z) => {
    const u = x / X, v = z / Z, r = a.shape === 'blob' ? (1 + 0.08 * Math.sin(3 * Math.atan2(v, u))) / 1.08 : 1, d = Math.hypot(u, v);
    return (r - d) * (d > 0.01 ? Math.hypot(x, z) / d : Z);
  };
}

/**
 * @param {import('../../sim/arenas.js').Arena} a
 * @param {{kind:string, x:number, z:number, rx?:number, rz?:number, r?:number, turn?:number, color?:string, soft?:number, k?:number, glow?:number}[]} extra
 *   marks of the scenery: kind 'spot' (oval), 'patch' (box) with a colour, 'shadow' (oval, only darkens), 'rows' (field)
 * @param {number} ppm pixels per metre
 */
export function bakePaint(a, extra = [], ppm = 4) {
  const T = themeOf(a), w = Math.round((a.w + MARGIN * 2) * ppm), h = Math.round((a.h + MARGIN * 2) * ppm), x0 = -a.w / 2 - MARGIN, z0 = -a.h / 2 - MARGIN;
  const data = new Uint8Array(w * h * 4), half = ppm / 2, w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2), shade = new Uint8Array(w2 * h2 * 2);
  const inside = insideArena(a), ground = rgbOf(T.ground), ground2 = rgbOf(T.ground2), soil = rgbOf(T.soil);
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k += 4) {
      const x = x0 + (i + 0.5) / ppm, z = z0 + (j + 0.5) / ppm, d = inside(x, z);
      // Around the arena: broad mowing lanes that follow the fence, a trampled edge under the fence.
      const lane = a.theme === 'frost' || a.theme === 'volcano' ? 0.5 + 0.5 * Math.sin(x * 0.21 + Math.sin(z * 0.17) * 2) : smooth(-0.2, 0.2, Math.sin(d * 1.15 + 1));
      const under = smooth(-1.5, -0.3, d), lawn = smooth(-0.35, 0.15, d);
      for (let c = 0; c < 3; c++) {
        const out = ground2[c] + (ground[c] - ground2[c]) * lane;
        data[k + c] = out + (soil[c] - out) * under * 0.75;
      }
      data[k + 3] = lawn * 255;
    }
  /** dist(x, z): positive inside. cover: takes the lawn away. */
  const stamp = (bounds, dist, color, { soft = 0.35, k = 1, cover = true, grain = 0 } = {}) => {
    const rgb = rgbOf(color), r = Math.max(bounds.rx ?? bounds.r, bounds.rz ?? bounds.r) * 1.45 + 1.5;
    const i0 = clamp(Math.floor((bounds.x - r - x0) * ppm), 0, w), i1 = clamp(Math.ceil((bounds.x + r - x0) * ppm), 0, w), j0 = clamp(Math.floor((bounds.z - r - z0) * ppm), 0, h), j1 = clamp(Math.ceil((bounds.z + r - z0) * ppm), 0, h);
    for (let j = j0; j < j1; j++)
      for (let i = i0; i < i1; i++) {
        const x = x0 + (i + 0.5) / ppm, z = z0 + (j + 0.5) / ppm, on = clamp(0.5 + dist(x, z) / soft) * k;
        if (on <= 0) continue;
        const p = (j * w + i) * 4, g = grain ? 1 + grain * (((i * 7919 + j * 104729) % 97) / 97 - 0.5) : 1;
        for (let c = 0; c < 3; c++) data[p + c] = clamp(data[p + c] + (rgb[c] * g - data[p + c]) * on, 0, 255);
        if (cover) data[p + 3] *= 1 - on;
      }
  };
  /** Darken or light up the small second picture. */
  const dim = (bounds, dist, k, soft, channel = 0) => {
    const r = Math.max(bounds.rx ?? bounds.r, bounds.rz ?? bounds.r) * 1.45 + soft + 0.5;
    const i0 = clamp(Math.floor((bounds.x - r - x0) * half), 0, w2), i1 = clamp(Math.ceil((bounds.x + r - x0) * half), 0, w2), j0 = clamp(Math.floor((bounds.z - r - z0) * half), 0, h2), j1 = clamp(Math.ceil((bounds.z + r - z0) * half), 0, h2);
    for (let j = j0; j < j1; j++)
      for (let i = i0; i < i1; i++) {
        const v = smooth(0, 1, 0.5 + dist(x0 + (i + 0.5) / half, z0 + (j + 0.5) / half) / soft) * k * 255, p = (j * w2 + i) * 2 + channel;
        if (v > shade[p]) shade[p] = v;
      }
  };

  for (const e of extra) {
    const s = { rx: e.r, rz: e.r, oval: e.kind !== 'patch' && e.kind !== 'rows', turn: 0, ...e }, d = insideOf(s);
    if (e.kind === 'shadow') dim(s, d, e.k ?? 0.6, e.soft ?? 1.4);
    else if (e.kind === 'rows') {
      const c = Math.cos(s.turn), n = Math.sin(s.turn), row = (x, z) => ((x - s.x) * c - (z - s.z) * n) * Math.PI * 1.1;
      stamp(s, d, e.color, { soft: 0.5, cover: false });
      stamp(s, (x, z) => Math.min(d(x, z) - 0.3, Math.sin(row(x, z)) * 0.3), mixHex(e.color, '#000000', 0.28), { soft: 0.4, cover: false });
    } else stamp(s, (x, z) => d(x, z) + (e.wobble ? Math.sin(x * 1.7 + z) * Math.sin(z * 1.3 - x * 0.6) * e.wobble : 0), e.color, { soft: e.soft ?? 0.5, k: e.k ?? 1, cover: false, grain: e.grain ?? 0 });
    if (e.glow) dim(s, d, e.glow, 0.5, 1);
  }

  for (const p of a.props) {
    const d = insideOf(p), shape = p, wide = (m) => (x, z) => d(x, z) + m;
    const wob = (m, amount = 0.18) => (x, z) => d(x, z) + m + amount * Math.sin(x * 2.3 + z * 1.1) * Math.sin(z * 2.9 - x);
    if (p.kind === 'water') {
      stamp(shape, wob(0.55), T.edge, { soft: 0.5 });
      stamp(shape, wob(0.35), T.shore, { soft: 0.35, grain: 0.06 });
      stamp(shape, wide(-0.15), T.water[0], { soft: 0.3 });
    } else if (p.kind === 'lava') {
      stamp(shape, wob(0.8, 0.3), '#4a3230', { soft: 0.7, k: 0.9 });
      stamp(shape, wob(0.35, 0.2), '#2c1c20', { soft: 0.4, grain: 0.2 });
      stamp(shape, wide(-0.2), '#ff7a1e', { soft: 0.3 });
      dim(shape, wide(-0.1), 1, 1.4, 1);
    } else if (p.kind === 'sand') {
      stamp(shape, wob(0.3, 0.12), mixHex(T.sand, '#8a6a30', 0.42), { soft: 0.3 });
      stamp(shape, wob(0.02, 0.12), T.sand, { soft: 0.35, grain: 0.05 });
      dim(shape, (x, z) => Math.min(wide(0.2)(x, z), -d(x, z - 0.9) + 0.15), 0.34, 0.6);
    } else if (p.kind === 'ice') {
      stamp(shape, wob(0.7), '#ffffff', { soft: 0.6 });
      stamp(shape, wide(0), '#9fd8f0', { soft: 0.3 });
    } else if (p.kind === 'bridge' || p.kind === 'path' || p.kind === 'gate') stamp(shape, wide(0.35), T.path, { soft: 0.4, grain: 0.08 });
    else if (p.kind === 'hedge' || p.kind === 'hay') {
      stamp(shape, wide(0.3), p.kind === 'hay' ? '#c99a4a' : T.soil, { soft: 0.4, grain: 0.12 });
      dim(shape, wide(0.7), 0.62, 1.5);
    } else if (p.kind === 'rock' || p.kind === 'snowman') {
      stamp(shape, wob(0.3), p.kind === 'rock' ? T.edge : '#ffffff', { soft: 0.6, grain: 0.1 });
      dim(shape, wide(0.6), 0.62, 1.3);
    } else if (p.kind === 'picket') dim(shape, wide(0.2), 0.2, 1);
  }
  for (const s of [...a.stalls, a.shop].filter(Boolean)) {
    const box = { ...s, rx: s.rx + 0.25, rz: s.rz + 0.25 }, d = insideOf(box);
    stamp(box, (x, z) => d(x, z) + 0.12 * Math.sin(x * 2.1) * Math.sin(z * 2.7), T.path, { soft: 0.4, grain: 0.1 });
    dim(box, (x, z) => d(x, z) + 0.2, 0.45, 1.2);
  }
  // Contact shadow along the fence, so the lawn sits in a frame.
  for (let j = 0; j < h2; j++)
    for (let i = 0; i < w2; i++) {
      const d = Math.abs(inside(x0 + (i + 0.5) / half, z0 + (j + 0.5) / half)), v = d < 1.7 ? smooth(1.7, 0.1, d) * 0.4 * 255 : 0, p = (j * w2 + i) * 2;
      if (v > shade[p]) shade[p] = v;
    }
  return { data, w, h, shade, w2, h2, rect: [x0, z0, a.w + MARGIN * 2, a.h + MARGIN * 2], ppm };
}

/** Per cell for the tufts: grass type, brightness, tint. */
export function bakeFixed(a, paint) {
  const out = new Uint8Array(a.N * 4), half = paint.ppm / 2;
  const noise = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.61 + 1.3 * Math.sin(z * 0.37)) + 0.25 * Math.sin(z * 0.53 - 1.1 * Math.sin(x * 0.29 + 2));
  for (let i = 0; i < a.N; i++) {
    const x = ((i % a.W) + 0.5) * CELL - a.w / 2, z = (Math.floor(i / a.W) + 0.5) * CELL - a.h / 2;
    const px = Math.min(paint.w2 - 1, Math.floor((x - paint.rect[0]) * half)), pz = Math.min(paint.h2 - 1, Math.floor((z - paint.rect[1]) * half));
    out[i * 4] = a.grass[i];
    out[i * 4 + 1] = paint.shade[(pz * paint.w2 + px) * 2];
    out[i * 4 + 2] = noise(x, z) * 255;
    out[i * 4 + 3] = 255;
  }
  return out;
}
