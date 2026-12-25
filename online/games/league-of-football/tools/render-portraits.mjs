// A small software renderer for the hero models: draws skinned GLBs, props and poses in Node, without a browser or a GPU. Owner: heroes.
//   node tools/render-portraits.mjs            writes art/export/ui/face_<id>.webp (192) and portrait_<id>.webp (600 x 900) for the heroes built by us
//   node tools/render-portraits.mjs warden     only one of them
// The same functions draw the contact sheets that were used to judge every pose (see sheet() and test/heroes-*.test.mjs).
import { existsSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { library } from '../../../shared/build.mjs';

const root = join(import.meta.dirname, '..');
/** The model that ships: our own export wins, otherwise the untouched original. */
export const modelPath = (id) => { const own = join(root, 'art/export/heroes', id + '.glb'); return existsSync(own) ? own : library('league-of-football/assets/hero_' + id + '.glb'); };

const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, KIND = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
/** Plain arrays of a one-mesh skinned GLB. Positions in the space of the skeleton (centimetres for these models). */
export function loadGlb(path) {
  const b = readFileSync(path), len = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + len).toString()), bin = b.subarray(20 + len + 8);
  const read = (i) => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView], n = SIZE[a.type], T = KIND[a.componentType], size = T.BYTES_PER_ELEMENT, step = v.byteStride || n * size, out = new (a.normalized || T === Float32Array ? Float32Array : T)(a.count * n), at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), dv = new DataView(bin.buffer, bin.byteOffset + at);
    const get = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType], max = a.normalized ? { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType] : 1;
    for (let e = 0; e < a.count; e++) for (let k = 0; k < n; k++) out[e * n + k] = dv[get](e * step + k * size, true) / max;
    return out;
  };
  const skin = j.skins[0], p = j.meshes[0].primitives[0], names = skin.joints.map((n) => j.nodes[n].name), parent = skin.joints.map((n) => skin.joints.findIndex((q) => j.nodes[q].children?.includes(n)));
  const im = j.images?.[0], v = im && j.bufferViews[im.bufferView];
  return {
    names, parent, rest: skin.joints.map((n) => j.nodes[n].translation ?? [0, 0, 0]), turn: skin.joints.map((n) => j.nodes[n].rotation ?? [0, 0, 0, 1]), inverse: read(skin.inverseBindMatrices),
    pos: read(p.attributes.POSITION), nor: read(p.attributes.NORMAL), uv: read(p.attributes.TEXCOORD_0), joints: read(p.attributes.JOINTS_0), weights: read(p.attributes.WEIGHTS_0), index: read(p.indices),
    image: im ? Buffer.from(bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength)) : null, unit: 0.01,
  };
}
/** @returns {Promise<{w:number,h:number,data:Uint8Array}>} RGBA pixels */
export async function decode(input, size = 0) {
  let s = sharp(input).ensureAlpha();
  if (size) s = s.resize(size, size);
  const { data, info } = await s.raw().toBuffer({ resolveWithObject: true });
  return { w: info.width, h: info.height, data };
}

/** Bend the mesh with joint positions P (cm) and turns Q of a poser. Returns metres. */
export function skin(m, P, Q, scale = [1, 1, 1]) {
  const J = m.names.length, M = new Float32Array(J * 12), n = m.pos.length / 3, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
  for (let i = 0; i < J; i++) {
    const x = Q[i * 4], y = Q[i * 4 + 1], z = Q[i * 4 + 2], w = Q[i * 4 + 3], I = i * 16, V = m.inverse;
    const R = [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)], S = m.scale?.[i] ?? 1;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) M[i * 12 + r * 4 + c] = S * (R[r * 3] * V[I + c * 4] + R[r * 3 + 1] * V[I + c * 4 + 1] + R[r * 3 + 2] * V[I + c * 4 + 2]) + (c === 3 ? P[i * 3 + r] : 0);
  }
  for (let i = 0; i < n; i++) {
    const X = m.pos[i * 3], Y = m.pos[i * 3 + 1], Z = m.pos[i * 3 + 2], a = m.nor[i * 3], b = m.nor[i * 3 + 1], c = m.nor[i * 3 + 2];
    let px = 0, py = 0, pz = 0, nx = 0, ny = 0, nz = 0;
    for (let k = 0; k < 4; k++) {
      const w = m.weights[i * 4 + k];
      if (!w) continue;
      const o = m.joints[i * 4 + k] * 12;
      px += w * (M[o] * X + M[o + 1] * Y + M[o + 2] * Z + M[o + 3]); py += w * (M[o + 4] * X + M[o + 5] * Y + M[o + 6] * Z + M[o + 7]); pz += w * (M[o + 8] * X + M[o + 9] * Y + M[o + 10] * Z + M[o + 11]);
      nx += w * (M[o] * a + M[o + 1] * b + M[o + 2] * c); ny += w * (M[o + 4] * a + M[o + 5] * b + M[o + 6] * c); nz += w * (M[o + 8] * a + M[o + 9] * b + M[o + 10] * c);
    }
    pos[i * 3] = px * m.unit * scale[0]; pos[i * 3 + 1] = py * m.unit * scale[1]; pos[i * 3 + 2] = pz * m.unit * scale[2];
    const l = 1 / (Math.hypot(nx, ny, nz) || 1); nor[i * 3] = nx * l; nor[i * 3 + 1] = ny * l; nor[i * 3 + 2] = nz * l;
  }
  return { pos, nor };
}

const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), srgb = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const LIN = Float32Array.from({ length: 256 }, (_, i) => lin(i / 255));
export const hex = (s) => { const n = parseInt(s.slice(1), 16); return [LIN[n >> 16], LIN[(n >> 8) & 255], LIN[n & 255]]; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Picture with depth. Colours are linear. */
export class Raster {
  constructor(w, h, { eye = [0, 1.2, 4], at = [0, 0.95, 0], fov = 32, key = [0.55, 0.75, 0.6], back = null } = {}) {
    this.w = w; this.h = h; this.rgb = new Float32Array(w * h * 3); this.a = new Float32Array(w * h); this.z = new Float32Array(w * h).fill(1e9);
    const f = [at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]], fl = Math.hypot(...f), F = f.map((v) => v / fl), r = [-F[2], 0, F[0]], rl = Math.hypot(...r), R = r.map((v) => v / rl), U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
    Object.assign(this, { eye, F, R, U, k: h / 2 / Math.tan((fov * Math.PI) / 360) });
    const kl = Math.hypot(...key); this.key = key.map((v) => v / kl);
    if (back) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = back(x / w, y / h), i = y * w + x; this.rgb.set(c, i * 3); this.a[i] = c[3] ?? 1; }
  }
  /** Grass-like floor with a soft spot, so feet can be judged. */
  floor(color = [0.03, 0.12, 0.05], every = 0.5) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const sx = (x + 0.5 - this.w / 2) / this.k, sy = -(y + 0.5 - this.h / 2) / this.k, d = [0, 1, 2].map((i) => this.F[i] + this.R[i] * sx + this.U[i] * sy);
      if (d[1] >= -1e-4) continue;
      const t = -this.eye[1] / d[1], X = this.eye[0] + d[0] * t, Z = this.eye[2] + d[2] * t, i = y * this.w + x;
      if (t > this.z[i] || t > 60) continue;
      const line = Math.min(Math.abs(X / every - Math.round(X / every)), Math.abs(Z / every - Math.round(Z / every))) < 0.02 ? 1.7 : 1;
      this.rgb[i * 3] = color[0] * line; this.rgb[i * 3 + 1] = color[1] * line; this.rgb[i * 3 + 2] = color[2] * line; this.a[i] = 1; this.z[i] = t;
    }
  }
  /**
   * @param {{pos:Float32Array,nor:Float32Array,uv?:Float32Array,index:ArrayLike<number>}} g world space, metres
   * @param {{tex?:any,mask?:any,main?:number[],trim?:number[],color?:Float32Array,tint?:number[],rim?:number[],glow?:number,flat?:boolean,at?:number[],yaw?:number,alpha?:number}} o
   */
  mesh(g, o = {}) {
    const { w, h, F, R, U, k, eye, key } = this, n = g.pos.length / 3, S = new Float32Array(n * 3), at = o.at ?? [0, 0, 0], c = Math.cos(o.yaw ?? 0), s = Math.sin(o.yaw ?? 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const x = g.pos[i * 3], z = g.pos[i * 3 + 2], a = g.nor[i * 3], b = g.nor[i * 3 + 2];
      P[i * 3] = x * c + z * s + at[0]; P[i * 3 + 1] = g.pos[i * 3 + 1] + at[1]; P[i * 3 + 2] = -x * s + z * c + at[2];
      N[i * 3] = a * c + b * s; N[i * 3 + 1] = g.nor[i * 3 + 1]; N[i * 3 + 2] = -a * s + b * c;
      const dx = P[i * 3] - eye[0], dy = P[i * 3 + 1] - eye[1], dz = P[i * 3 + 2] - eye[2], d = dx * F[0] + dy * F[1] + dz * F[2];
      S[i * 3] = w / 2 + (k * (dx * R[0] + dy * R[1] + dz * R[2])) / d; S[i * 3 + 1] = h / 2 - (k * (dx * U[0] + dy * U[1] + dz * U[2])) / d; S[i * 3 + 2] = d;
    }
    const tri = g.index.length, rim = o.rim ?? [0.25, 0.4, 0.62], tint = o.tint ?? [1, 1, 1], alpha = o.alpha ?? 1;
    for (let t = 0; t < tri; t += 3) {
      const A = g.index[t], B = g.index[t + 1], C = g.index[t + 2], ax = S[A * 3], ay = S[A * 3 + 1], bx = S[B * 3], by = S[B * 3 + 1], cx = S[C * 3], cy = S[C * 3 + 1], za = S[A * 3 + 2], zb = S[B * 3 + 2], zc = S[C * 3 + 2];
      if (za < 0.05 || zb < 0.05 || zc < 0.05) continue;
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (Math.abs(area) < 1e-9) continue;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy)));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        let u = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, v = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area, q = 1 - u - v;
        if (u < -1e-6 || v < -1e-6 || q < -1e-6) continue;
        u /= za; v /= zb; q /= zc; const z = 1 / (u + v + q), i = y * w + x;
        if (z >= this.z[i]) continue;
        u *= z; v *= z; q *= z;
        let nx = N[A * 3] * u + N[B * 3] * v + N[C * 3] * q, ny = N[A * 3 + 1] * u + N[B * 3 + 1] * v + N[C * 3 + 1] * q, nz = N[A * 3 + 2] * u + N[B * 3 + 2] * v + N[C * 3 + 2] * q; const l = 1 / (Math.hypot(nx, ny, nz) || 1); nx *= l; ny *= l; nz *= l;
        const ex = eye[0] - (P[A * 3] * u + P[B * 3] * v + P[C * 3] * q), ey = eye[1] - (P[A * 3 + 1] * u + P[B * 3 + 1] * v + P[C * 3 + 1] * q), ez = eye[2] - (P[A * 3 + 2] * u + P[B * 3 + 2] * v + P[C * 3 + 2] * q), el = 1 / Math.hypot(ex, ey, ez);
        let nv = (nx * ex + ny * ey + nz * ez) * el;
        if (nv < 0) { nx = -nx; ny = -ny; nz = -nz; nv = -nv; }
        let r = tint[0], gg = tint[1], b = tint[2], glow = o.glow ?? 0;
        if (o.color) { r *= o.color[A * 3] * u + o.color[B * 3] * v + o.color[C * 3] * q; gg *= o.color[A * 3 + 1] * u + o.color[B * 3 + 1] * v + o.color[C * 3 + 1] * q; b *= o.color[A * 3 + 2] * u + o.color[B * 3 + 2] * v + o.color[C * 3 + 2] * q; }
        if (o.tex) {
          const tu = g.uv[A * 2] * u + g.uv[B * 2] * v + g.uv[C * 2] * q, tv = g.uv[A * 2 + 1] * u + g.uv[B * 2 + 1] * v + g.uv[C * 2 + 1] * q, T = pick(o.tex, tu, tv);
          r *= T[0]; gg *= T[1]; b *= T[2];
          if (o.mask) { const K = pick(o.mask, tu, tv, true), d = K[2] * 2, m = K[0], e = K[1]; r += (o.main[0] * d - r) * m; gg += (o.main[1] * d - gg) * m; b += (o.main[2] * d - b) * m; r += (o.trim[0] * d - r) * e; gg += (o.trim[1] * d - gg) * e; b += (o.trim[2] * d - b) * e; }
          if (o.lamp) { const K = pick(o.lamp, tu, tv, true); glow = Math.max(glow, K[0] * (o.lampStrength ?? 1.6)); }
        }
        const nl = nx * key[0] + ny * key[1] + nz * key[2], lit = 0.62 * smooth(-0.03, 0.11, nl) + 0.38 * smooth(0.29, 0.41, nl), sky = 0.5 + 0.5 * ny;
        const LR = 0.26 + 0.12 * sky + 1.02 * lit, LG = 0.29 + 0.15 * sky + 0.92 * lit, LB = 0.4 + 0.22 * sky + 0.76 * lit, e0 = (1 - nv) ** 2.4, edge = smooth(0.3, 0.42, e0) * smooth(-0.35, 0.6, ny);
        r = r * (LR + glow) + rim[0] * edge * 0.55; gg = gg * (LG + glow) + rim[1] * edge * 0.55; b = b * (LB + glow) + rim[2] * edge * 0.55;
        if (alpha < 1) { this.rgb[i * 3] += (r - this.rgb[i * 3]) * alpha; this.rgb[i * 3 + 1] += (gg - this.rgb[i * 3 + 1]) * alpha; this.rgb[i * 3 + 2] += (b - this.rgb[i * 3 + 2]) * alpha; this.a[i] = Math.max(this.a[i], alpha); continue; }
        this.z[i] = z; this.a[i] = 1; this.rgb[i * 3] = r; this.rgb[i * 3 + 1] = gg; this.rgb[i * 3 + 2] = b;
      }
    }
  }
  /** Dark ink where the depth jumps. */
  ink(width = 0.06, dark = 0.25) {
    const { w, h, z } = this, hit = new Uint8Array(w * h);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, d = z[i]; if (Math.max(z[i - 1], z[i + 1], z[i - w], z[i + w]) - d > width * Math.max(1, d * 0.25) && d < 1e8) hit[i] = 1; }
    for (let i = 0; i < w * h; i++) if (hit[i]) { this.rgb[i * 3] *= dark; this.rgb[i * 3 + 1] *= dark; this.rgb[i * 3 + 2] *= dark; }
  }
  /** @returns {sharp.Sharp} */
  image() {
    const out = Buffer.alloc(this.w * this.h * 4);
    for (let i = 0; i < this.w * this.h; i++) { for (let c = 0; c < 3; c++) { const v = this.rgb[i * 3 + c], t = v < 0.75 ? v : 0.75 + 0.25 * (1 - Math.exp(-(v - 0.75) / 0.25)); out[i * 4 + c] = Math.round(255 * Math.min(1, srgb(Math.max(0, t)))); } out[i * 4 + 3] = Math.round(255 * Math.min(1, this.a[i])); }
    return sharp(out, { raw: { width: this.w, height: this.h, channels: 4 } });
  }
}
const T4 = [0, 0, 0, 0];
function pick(t, u, v, raw = false) {
  const x = Math.min(t.w - 1.001, Math.max(0, (u - Math.floor(u)) * t.w - 0.5)), y = Math.min(t.h - 1.001, Math.max(0, (v - Math.floor(v)) * t.h - 0.5)), ix = x | 0, iy = y | 0, fx = x - ix, fy = y - iy, a = (iy * t.w + ix) * 4, b = a + 4, c = a + t.w * 4, d = c + 4;
  for (let k = 0; k < 3; k++) { const f = raw ? (i) => t.data[i] / 255 : (i) => LIN[t.data[i]]; T4[k] = (f(a + k) * (1 - fx) + f(b + k) * fx) * (1 - fy) + (f(c + k) * (1 - fx) + f(d + k) * fx) * fy; }
  return T4;
}
/** Many small pictures on one sheet. cells: [{ raster, label }] */
export async function sheet(cells, columns, path) {
  const w = cells[0].raster.w, h = cells[0].raster.h, rows = Math.ceil(cells.length / columns), parts = [];
  for (let i = 0; i < cells.length; i++) {
    const left = (i % columns) * w, top = Math.floor(i / columns) * h;
    parts.push({ input: await cells[i].raster.image().png({ compressionLevel: 1 }).toBuffer(), left, top });
    if (cells[i].label) parts.push({ input: Buffer.from(`<svg width="${w}" height="20"><rect width="${w}" height="18" fill="#000" opacity=".45"/><text x="4" y="13" font-family="sans-serif" font-size="12" fill="#fff">${cells[i].label}</text></svg>`), left, top });
  }
  mkdirSync(dirname(path), { recursive: true });
  await sharp({ create: { width: w * columns, height: h * rows, channels: 3, background: '#1b2440' } }).composite(parts).jpeg({ quality: 86 }).toFile(path);
}
export const isMain = (url) => import.meta.url === url;
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { portraits } = await import('../art/blender/heroes/portraits.mjs');
  await portraits(process.argv.slice(2));
}
