// Geometry kitchen for the scenery: gathers three.js meshes into a few surface classes, removes what nobody can see, bakes soft contact shade
// into the vertices, thins the rest out and writes a small meshopt GLB. Runs in Node, no GPU.
import fs from 'node:fs';
import v8 from 'node:v8';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const { Document, NodeIO } = req('@gltf-transform/core'), { EXTMeshoptCompression, KHRMeshQuantization } = req('@gltf-transform/extensions');
const { MeshoptEncoder, MeshoptSimplifier } = req('meshoptimizer');

/** Vertex colours travel as sqrt(c / COLOR_MAX), uv as uv / UV_MAX. The materials undo it (src/view/world/materials.js). */
export const COLOR_MAX = 1.5, UV_MAX = 16;
/** Cut-out pictures share one sheet of 2048 x 1024: name -> x, y, width, height from the top left. */
export const SHEET = { W: 2048, H: 1024,
  wood: [0, 0, 1024, 1024], grass: [1024, 0, 768, 192], leaf: [1792, 0, 128, 128], white: [1920, 0, 128, 128], firs: [1024, 192, 512, 256], vine: [1536, 192, 256, 256], red: [1792, 192, 128, 256], blue: [1920, 192, 128, 256],
  hang0: [1024, 448, 256, 426], hang1: [1280, 448, 256, 426], hang2: [1536, 448, 256, 426], flag0: [1792, 448, 256, 149], flag1: [1792, 597, 256, 149], flag2: [1792, 746, 256, 149], signs: [1024, 896, 1024, 128] };
export function onSheet(name, u, v) {
  const [x, y, w, h] = SHEET[name], pad = 1.5;
  return [(x + pad + u * (w - 2 * pad)) / SHEET.W, 1 - (y + pad + (1 - v) * (h - 2 * pad)) / SHEET.H];
}

/** Triangles without sharing: 3 corners x (3 position, 3 normal, 2 uv, 4 colour + shade, 1 flex). */
export class Soup {
  constructor() { this.parts = new Map(); }
  part(key) {
    let p = this.parts.get(key);
    if (!p) this.parts.set(key, (p = { pos: [], nor: [], uv: [], col: [], flex: [] }));
    return p;
  }
  /**
   * @param {string} key class or 'chunk.class' @param {any} geometry three.js geometry @param {any} matrix Matrix4 or null
   * @param {{tint?:number[], sheet?:string, uv?:(u:number,v:number)=>number[], keep?:(cx:number,cy:number,cz:number)=>boolean, flex?:number, shade?:number}} [o]
   */
  add(key, geometry, matrix, o = {}) {
    const g = geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, C = g.attributes.color, F = g.attributes.flex, I = g.index, n = (I ? I.count : P.count) / 3, e = matrix?.elements, t = o.tint ?? [1, 1, 1];
    const p = this.part(key), nm = e && normalMatrix(e), q = new Float64Array(9);
    for (let k = 0; k < n; k++) {
      for (let j = 0; j < 3; j++) {
        const i = I ? I.getX(k * 3 + j) : k * 3 + j, x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        q[j * 3] = e ? e[0] * x + e[4] * y + e[8] * z + e[12] : x;
        q[j * 3 + 1] = e ? e[1] * x + e[5] * y + e[9] * z + e[13] : y;
        q[j * 3 + 2] = e ? e[2] * x + e[6] * y + e[10] * z + e[14] : z;
      }
      if (o.keep && !o.keep((q[0] + q[3] + q[6]) / 3, (q[1] + q[4] + q[7]) / 3, (q[2] + q[5] + q[8]) / 3)) continue;
      const fx = (q[4] - q[1]) * (q[8] - q[2]) - (q[5] - q[2]) * (q[7] - q[1]), fy = (q[5] - q[2]) * (q[6] - q[0]) - (q[3] - q[0]) * (q[8] - q[2]), fz = (q[3] - q[0]) * (q[7] - q[1]) - (q[4] - q[1]) * (q[6] - q[0]);
      const area = Math.hypot(fx, fy, fz);
      if (!(area > 1e-9)) continue;
      for (let j = 0; j < 3; j++) {
        const i = I ? I.getX(k * 3 + j) : k * 3 + j;
        p.pos.push(q[j * 3], q[j * 3 + 1], q[j * 3 + 2]);
        let nx = N ? N.getX(i) : fx / area, ny = N ? N.getY(i) : fy / area, nz = N ? N.getZ(i) : fz / area;
        if (nm && N) [nx, ny, nz] = [nm[0] * nx + nm[3] * ny + nm[6] * nz, nm[1] * nx + nm[4] * ny + nm[7] * nz, nm[2] * nx + nm[5] * ny + nm[8] * nz];
        const l = Math.hypot(nx, ny, nz) || 1;
        p.nor.push(nx / l, ny / l, nz / l);
        let u = U ? U.getX(i) : 0, v = U ? U.getY(i) : 0;
        if (o.uv) [u, v] = o.uv(u, v);
        if (o.sheet) [u, v] = onSheet(o.sheet, u, v);
        p.uv.push(u, v);
        p.col.push((C ? C.getX(i) : 1) * t[0], (C ? C.getY(i) : 1) * t[1], (C ? C.getZ(i) : 1) * t[2], o.shade ?? 1);
        p.flex.push(o.flex ?? (F ? F.getX(i) : 0));
      }
    }
    return this;
  }
  /** Move everything of one part into another, uv fixed to one point. */
  pour(from, to, uv) {
    const p = this.parts.get(from), q = this.part(to);
    if (!p) return this;
    for (const k of ['pos', 'nor', 'col', 'flex']) for (const v of p[k]) q[k].push(v);
    for (let i = 0; i < p.uv.length; i += 2) uv ? q.uv.push(uv[0], uv[1]) : q.uv.push(p.uv[i], p.uv[i + 1]);
    this.parts.delete(from);
    return this;
  }
  /** Keep the state after the slow steps on disk. */
  save(file) { fs.writeFileSync(file, v8.serialize([...this.parts].map(([k, p]) => [k, Object.fromEntries(Object.entries(p).map(([a, l]) => [a, Float32Array.from(l)]))]))); }
  load(file) { this.parts = new Map(v8.deserialize(fs.readFileSync(file)).map(([k, p]) => [k, Object.fromEntries(Object.entries(p).map(([a, l]) => [a, Array.from(l)]))])); return this; }
  count(key) { return key ? (this.parts.get(key)?.pos.length ?? 0) / 9 : [...this.parts.values()].reduce((s, p) => s + p.pos.length / 9, 0); }
  /** Keep triangle k of part p when fn(p, k) says so. */
  filter(key, fn) {
    const p = this.parts.get(key), q = { pos: [], nor: [], uv: [], col: [], flex: [] };
    for (let k = 0; k < p.pos.length / 9; k++) if (fn(p, k)) copyTriangle(p, q, k);
    this.parts.set(key, q);
  }
  /** Split every part by a name for each triangle: 'class' -> 'chunk.class'. */
  split(name) {
    const parts = new Map();
    for (const [key, p] of this.parts) {
      if (key.includes('.')) { parts.set(key, p); continue; }
      for (let k = 0; k < p.pos.length / 9; k++) {
        const chunk = name((p.pos[k * 9] + p.pos[k * 9 + 3] + p.pos[k * 9 + 6]) / 3, (p.pos[k * 9 + 1] + p.pos[k * 9 + 4] + p.pos[k * 9 + 7]) / 3, (p.pos[k * 9 + 2] + p.pos[k * 9 + 5] + p.pos[k * 9 + 8]) / 3, key) + '.' + key;
        if (!parts.has(chunk)) parts.set(chunk, { pos: [], nor: [], uv: [], col: [], flex: [] });
        copyTriangle(p, parts.get(chunk), k);
      }
    }
    this.parts = parts;
  }
}
function copyTriangle(p, q, k) {
  for (let i = k * 9; i < k * 9 + 9; i++) q.pos.push(p.pos[i]), q.nor.push(p.nor[i]);
  for (let i = k * 6; i < k * 6 + 6; i++) q.uv.push(p.uv[i]);
  for (let i = k * 12; i < k * 12 + 12; i++) q.col.push(p.col[i]);
  for (let i = k * 3; i < k * 3 + 3; i++) q.flex.push(p.flex[i]);
}
function normalMatrix(e) {
  const a = e[0], b = e[4], c = e[8], d = e[1], f = e[5], g = e[9], h = e[2], i = e[6], j = e[10];
  // cofactors: right direction for any scale, length is normalised later
  const s = Math.sign(a * (f * j - g * i) - b * (d * j - g * h) + c * (d * i - f * h)) || 1;
  return [s * (f * j - g * i), s * (c * i - b * j), s * (b * g - c * f), s * (g * h - d * j), s * (a * j - c * h), s * (c * d - a * g), s * (d * i - f * h), s * (b * h - a * i), s * (a * f - b * d)];
}

/** Drop triangles that face away from every place a camera can be (a box). Exact for flat faces. */
export function dropBackFaces(soup, key, box) {
  soup.filter(key, (p, k) => {
    const o = k * 9, a = p.pos, ux = a[o + 3] - a[o], uy = a[o + 4] - a[o + 1], uz = a[o + 5] - a[o + 2], vx = a[o + 6] - a[o], vy = a[o + 7] - a[o + 1], vz = a[o + 8] - a[o + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const x = nx > 0 ? box.x1 : box.x0, y = ny > 0 ? box.y1 : box.y0, z = nz > 0 ? box.z1 : box.z0;
    return nx * (x - a[o]) + ny * (y - a[o + 1]) + nz * (z - a[o + 2]) > 0;
  });
}

// ---------------------------------------------------------------- rays

export class Rays {
  /** @param {Soup} soup @param {string[]} keys what blocks light @param {{ground?: boolean}} [o] */
  constructor(soup, keys, { ground = true } = {}) {
    const lists = keys.map((k) => soup.parts.get(k)?.pos ?? []), n = lists.reduce((s, l) => s + l.length / 9, 0), T = (this.T = new Float32Array(n * 9));
    let o = 0;
    for (const l of lists) for (let i = 0; i < l.length; i++) T[o++] = l[i];
    this.ground = ground;
    this.n = n;
    const cen = new Float32Array(n * 3), order = (this.order = new Uint32Array(n));
    for (let i = 0; i < n; i++) { order[i] = i; for (let a = 0; a < 3; a++) cen[i * 3 + a] = (T[i * 9 + a] + T[i * 9 + 3 + a] + T[i * 9 + 6 + a]) / 3; }
    const max = Math.max(4, n), B = (this.B = new Float32Array(max * 12)), L = (this.L = new Int32Array(max * 2)), R = (this.R = new Int32Array(max * 2));
    let nodes = 0;
    const build = (from, to) => {
      const id = nodes++, b = id * 6;
      let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9, cx0 = 1e9, cy0 = 1e9, cz0 = 1e9, cx1 = -1e9, cy1 = -1e9, cz1 = -1e9;
      for (let i = from; i < to; i++) {
        const t = order[i] * 9, c = order[i] * 3;
        for (let k = 0; k < 9; k += 3) { const x = T[t + k], y = T[t + k + 1], z = T[t + k + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        if (cen[c] < cx0) cx0 = cen[c]; if (cen[c] > cx1) cx1 = cen[c]; if (cen[c + 1] < cy0) cy0 = cen[c + 1]; if (cen[c + 1] > cy1) cy1 = cen[c + 1]; if (cen[c + 2] < cz0) cz0 = cen[c + 2]; if (cen[c + 2] > cz1) cz1 = cen[c + 2];
      }
      B[b] = x0; B[b + 1] = y0; B[b + 2] = z0; B[b + 3] = x1; B[b + 4] = y1; B[b + 5] = z1;
      const dx = cx1 - cx0, dy = cy1 - cy0, dz = cz1 - cz0, a = dx > dy && dx > dz ? 0 : dy > dz ? 1 : 2, cut = a === 0 ? (cx0 + cx1) / 2 : a === 1 ? (cy0 + cy1) / 2 : (cz0 + cz1) / 2;
      if (to - from <= 4 || Math.max(dx, dy, dz) < 1e-5) { L[id] = -from - 1; R[id] = to; return id; }
      let i = from, j = to - 1;
      while (i <= j) { if (cen[order[i] * 3 + a] < cut) i++; else { const s = order[i]; order[i] = order[j]; order[j--] = s; } }
      if (i === from || i === to) i = (from + to) >> 1;
      L[id] = build(from, i);
      R[id] = build(i, to);
      return id;
    };
    if (n) build(0, n);
    this.stack = new Int32Array(128);
  }
  /** Is something between o and o + d * length? */
  blocked(ox, oy, oz, dx, dy, dz, length) {
    if (this.ground && dy < 0 && -oy / dy < length) return true;
    if (!this.n) return false;
    const { B, L, R, T, order, stack } = this, ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    let top = 0;
    stack[top++] = 0;
    while (top) {
      const id = stack[--top], b = id * 6;
      const ax = (B[b] - ox) * ix, bx = (B[b + 3] - ox) * ix, ay = (B[b + 1] - oy) * iy, by = (B[b + 4] - oy) * iy, az = (B[b + 2] - oz) * iz, bz = (B[b + 5] - oz) * iz;
      const near = Math.max(Math.min(ax, bx), Math.min(ay, by), Math.min(az, bz), 0), far = Math.min(Math.max(ax, bx), Math.max(ay, by), Math.max(az, bz), length);
      if (!(near <= far)) continue;
      if (L[id] >= 0) { stack[top++] = L[id]; stack[top++] = R[id]; continue; }
      for (let i = -L[id] - 1; i < R[id]; i++) {
        const t = order[i] * 9, e1x = T[t + 3] - T[t], e1y = T[t + 4] - T[t + 1], e1z = T[t + 5] - T[t + 2], e2x = T[t + 6] - T[t], e2y = T[t + 7] - T[t + 1], e2z = T[t + 8] - T[t + 2];
        const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
        if (det > -1e-10 && det < 1e-10) continue;
        const inv = 1 / det, sx = ox - T[t], sy = oy - T[t + 1], sz = oz - T[t + 2], u = (sx * px + sy * py + sz * pz) * inv;
        if (u < 0 || u > 1) continue;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (dx * qx + dy * qy + dz * qz) * inv;
        if (v < 0 || u + v > 1) continue;
        const d = (e2x * qx + e2y * qy + e2z * qz) * inv;
        if (d > 1e-5 && d < length) return true;
      }
    }
    return false;
  }
}

const DIRECTIONS = Array.from({ length: 256 }, (_, i) => { const y = (i + 0.5) / 256, a = i * 2.399963, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r]; });
/**
 * Soft contact shade for every corner, and removal of triangles that see nothing but stone (backs of blocks inside a wall).
 * @param {Soup} soup @param {string[]} keys @param {Rays} rays
 */
export function shade(soup, keys, rays, { count = 18, reach = 1.5, strength = 0.85, hidden = 0.04 } = {}) {
  let seed = 1;
  const memo = new Map();
  const open = (x, y, z, nx, ny, nz) => {
    // around the normal: mirror the fixed directions into its half space
    let free = 0, sum = 0;
    const start = (seed = (seed * 16807) % 2147483647) % 256;
    for (let i = 0; i < count; i++) {
      let [dx, dy, dz] = DIRECTIONS[(start + i * 37) % 256];
      if (i & 1) dy = -dy;
      let d = dx * nx + dy * ny + dz * nz;
      if (d < 0) (dx -= 2 * d * nx), (dy -= 2 * d * ny), (dz -= 2 * d * nz), (d = -d);
      if (d < 0.05) continue;
      const length = reach * (0.12 + 0.88 * ((i * 0.618034) % 1));
      sum += d;
      if (!rays.blocked(x + nx * 0.006, y + ny * 0.006, z + nz * 0.006, dx, dy, dz, length)) free += d;
    }
    return sum ? free / sum : 1;
  };
  for (const key of keys) {
    const p = soup.parts.get(key);
    if (!p) continue;
    const drop = new Uint8Array(p.pos.length / 9);
    for (let k = 0; k < drop.length; k++) {
      const o = k * 9, a = p.pos, cx = (a[o] + a[o + 3] + a[o + 6]) / 3, cy = (a[o + 1] + a[o + 4] + a[o + 7]) / 3, cz = (a[o + 2] + a[o + 5] + a[o + 8]) / 3;
      const ux = a[o + 3] - a[o], uy = a[o + 4] - a[o + 1], uz = a[o + 5] - a[o + 2], vx = a[o + 6] - a[o], vy = a[o + 7] - a[o + 1], vz = a[o + 8] - a[o + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz);
      nx /= l; ny /= l; nz /= l;
      let most = open(cx, cy, cz, nx, ny, nz);
      for (let j = 0; j < 3; j++) {
        const x = a[o + j * 3], y = a[o + j * 3 + 1], z = a[o + j * 3 + 2], at = Math.round(x * 200) + ',' + Math.round(y * 200) + ',' + Math.round(z * 200) + ',' + Math.round(nx * 8) + ',' + Math.round(ny * 8) + ',' + Math.round(nz * 8);
        let s = memo.get(at);
        if (s === undefined) memo.set(at, (s = open(x + (cx - x) * 0.12, y + (cy - y) * 0.12, z + (cz - z) * 0.12, nx, ny, nz)));
        if (s > most) most = s;
        p.col[k * 12 + j * 4 + 3] = 1 - strength * (1 - s);
      }
      if (most < hidden) drop[k] = 1;
    }
    soup.filter(key, (_, k) => !drop[k]);
  }
}

// ---------------------------------------------------------------- weld, thin out, write

/** One part as an indexed mesh with whole-number attributes. Loose uv are moved by whole tiles so that they stay small. */
function weld(p, { tiled, grid = 0, fine = true, flat = false, bare = false }) {
  if (flat && bare) { // no normals, no pictures: corners can be shared between faces when their shade is the same
    const at = new Map(), key = (i) => Math.round(p.pos[i * 3] * 400) + ',' + Math.round(p.pos[i * 3 + 1] * 400) + ',' + Math.round(p.pos[i * 3 + 2] * 400);
    for (let i = 0; i < p.pos.length / 3; i++) { const k = key(i), e = at.get(k) ?? [0, 0]; e[0] += p.col[i * 4 + 3]; e[1]++; at.set(k, e); }
    p = { ...p, col: p.col.slice() };
    for (let i = 0; i < p.pos.length / 3; i++) { const e = at.get(key(i)); p.col[i * 4 + 3] = e[0] / e[1]; }
  }
  const n = p.pos.length / 3, min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (let i = 0; i < p.pos.length; i++) { const a = i % 3; if (p.pos[i] < min[a]) min[a] = p.pos[i]; if (p.pos[i] > max[a]) max[a] = p.pos[i]; }
  const centre = min.map((v, i) => (v + max[i]) / 2), half = Math.max(...max.map((v, i) => v - centre[i]), 0.01), step = Math.max(half / 32767, grid), levels = fine ? 63 : 31, turn = fine ? 1 : 4;
  const pos = [], nor = [], uv = [], col = [], flex = [], index = new Uint32Array(n), seen = new Map();
  for (let k = 0; k < n; k += 3) {
    let du = 0, dv = 0;
    if (tiled) (du = -Math.floor(Math.min(p.uv[k * 2], p.uv[k * 2 + 2], p.uv[k * 2 + 4]) + 1e-4)), (dv = -Math.floor(Math.min(p.uv[k * 2 + 1], p.uv[k * 2 + 3], p.uv[k * 2 + 5]) + 1e-4));
    for (let i = k; i < k + 3; i++) {
      const v = [Math.round((p.pos[i * 3] - centre[0]) / step), Math.round((p.pos[i * 3 + 1] - centre[1]) / step), Math.round((p.pos[i * 3 + 2] - centre[2]) / step),
        ...[0, 1, 2].map((c) => { const v = Math.round(p.nor[i * 3 + c] * 127); return Math.abs(v) > 124 ? v : Math.round(v / turn) * turn; }),
        Math.max(0, Math.min(65535, Math.round(((p.uv[i * 2] + du) / (tiled ? UV_MAX : 1)) * 65535 / 4) * 4)), Math.max(0, Math.min(65535, Math.round(((p.uv[i * 2 + 1] + dv) / (tiled ? UV_MAX : 1)) * 65535 / 4) * 4)),
        ...[0, 1, 2].map((c) => Math.round(Math.sqrt(Math.max(0, Math.min(1, p.col[i * 4 + c] / COLOR_MAX))) * levels) * Math.floor(255 / levels)), Math.round(Math.max(0, Math.min(1, p.col[i * 4 + 3])) * 15) * 17, Math.round(Math.max(0, Math.min(1, p.flex[i])) * 255)];
      if (flat) v[3] = v[4] = v[5] = 0;
      if (bare) v[6] = v[7] = 0;
      const key = v.join();
      let at = seen.get(key);
      if (at === undefined) {
        seen.set(key, (at = pos.length / 3));
        pos.push(v[0], v[1], v[2]); nor.push(v[3], v[4], v[5], 0); uv.push(v[6], v[7]); col.push(v[8], v[9], v[10], v[11]); flex.push(v[12], 0, 0, 0);
      }
      index[i] = at;
    }
  }
  return { pos: new Int16Array(pos), nor: new Int8Array(nor), uv: new Uint16Array(uv), col: new Uint8Array(col), flex: new Uint8Array(flex), index, centre, step };
}

/** Thin out one welded mesh. error in metres. */
function thin(m, error, share = 0.02) {
  const n = m.pos.length / 3, P = new Float32Array(n * 3), A = new Float32Array(n * 9);
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < 3; a++) (P[i * 3 + a] = m.pos[i * 3 + a] * m.step), (A[i * 9 + a] = m.nor[i * 4 + a] / 127), (A[i * 9 + 5 + a] = m.col[i * 4 + a] / 255);
    A[i * 9 + 3] = m.uv[i * 2] / 65535; A[i * 9 + 4] = m.uv[i * 2 + 1] / 65535; A[i * 9 + 8] = m.col[i * 4 + 3] / 255;
  }
  const [index] = MeshoptSimplifier.simplifyWithAttributes(m.index, P, 3, A, 9, [0.25, 0.25, 0.25, 2, 2, 0.15, 0.15, 0.15, 0.1], null, Math.max(3, Math.floor((m.index.length * share) / 3) * 3), error, ['ErrorAbsolute']);
  return { ...m, index };
}

/**
 * @param {Soup} soup keys 'chunk.class' become mesh names @param {string} file
 * @param {{tiled:(key:string)=>boolean, error:(key:string)=>number, flex:(key:string)=>boolean, extras?:any}} o
 */
export async function write(soup, file, o) {
  await MeshoptEncoder.ready;
  await MeshoptSimplifier.ready;
  const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene('scene'), report = [];
  doc.createExtension(KHRMeshQuantization).setRequired(true);
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  if (o.extras) scene.setExtras(o.extras);
  for (const [key, p] of [...soup.parts].sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (!p.pos.length) continue;
    let m = weld(p, { tiled: o.tiled(key), grid: o.grid?.(key) ?? 0, fine: o.fine?.(key) ?? true, flat: o.flat?.(key), bare: o.noUv?.(key) });
    const before = m.index.length / 3, error = o.error(key);
    if (error > 0) m = thin(m, error);
    if (!m.index.length) continue;
    const [remap, unique] = MeshoptEncoder.reorderMesh(m.index, true, true), take = (from, size, Type) => { const to = new Type(unique * size); for (let i = 0; i < remap.length; i++) if (remap[i] !== 0xffffffff) for (let a = 0; a < size; a++) to[remap[i] * size + a] = from[i * size + a]; return to; };
    const acc = (type, array, normalized) => doc.createAccessor().setType(type).setArray(array).setNormalized(normalized).setBuffer(buffer);
    const nor4 = take(m.nor, 4, Int8Array), nor = new Int8Array(unique * 3);
    for (let i = 0; i < unique; i++) for (let a = 0; a < 3; a++) nor[i * 3 + a] = nor4[i * 4 + a];
    const prim = doc.createPrimitive().setIndices(acc('SCALAR', unique < 65535 ? new Uint16Array(m.index) : m.index, false))
      .setAttribute('POSITION', acc('VEC3', take(m.pos, 3, Int16Array), false)).setAttribute('COLOR_0', acc('VEC4', take(m.col, 4, Uint8Array), true));
    if (!o.flat?.(key)) prim.setAttribute('NORMAL', acc('VEC3', nor, true));
    if (!o.noUv?.(key)) prim.setAttribute('TEXCOORD_0', acc('VEC2', take(m.uv, 2, Uint16Array), true));
    if (o.flex(key)) { const f = take(m.flex, 4, Uint8Array); prim.setAttribute('_FLEX', acc('SCALAR', f.filter((_, i) => i % 4 === 0), true)); }
    scene.addChild(doc.createNode(key).setMesh(doc.createMesh(key).addPrimitive(prim)).setTranslation(m.centre).setScale([m.step, m.step, m.step]));
    report.push([key, before, m.index.length / 3, unique]);
  }
  const io = new NodeIO().registerExtensions([KHRMeshQuantization, EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
  await io.write(file, doc);
  return report;
}

// ---------------------------------------------------------------- one body at a time

function bodies(p) {
  const n = p.pos.length / 9, ids = new Int32Array(n * 3), seen = new Map(), parent = [];
  for (let i = 0; i < n * 3; i++) {
    const key = Math.round(p.pos[i * 3] * 1000) + ',' + Math.round(p.pos[i * 3 + 1] * 1000) + ',' + Math.round(p.pos[i * 3 + 2] * 1000);
    let id = seen.get(key);
    if (id === undefined) seen.set(key, (id = parent.length)), parent.push(id);
    ids[i] = id;
  }
  const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  for (let k = 0; k < n; k++) { const a = find(ids[k * 3]); parent[find(ids[k * 3 + 1])] = a; parent[find(ids[k * 3 + 2])] = a; }
  const groups = new Map();
  for (let k = 0; k < n; k++) { const r = find(ids[k * 3]); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(k); }
  return [...groups.values()];
}
/** A bevelled block as a plain box: its three main directions, its size, and for every side the picture of the largest triangle that lies there. */
function asBox(p, list, q) {
  const tri = list.map((k) => {
    const a = p.pos, o = k * 9, ux = a[o + 3] - a[o], uy = a[o + 4] - a[o + 1], uz = a[o + 5] - a[o + 2], vx = a[o + 6] - a[o], vy = a[o + 7] - a[o + 1], vz = a[o + 8] - a[o + 2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], area = Math.hypot(...n);
    return { k, area, n: n.map((v) => v / (area || 1)) };
  }).filter((t) => t.area > 1e-8).sort((a, b) => b.area - a.area);
  if (tri.length < 2) return false;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], A = tri[0].n, second = tri.find((t) => Math.abs(dot(t.n, A)) < 0.08);
  if (!second) return false;
  const B = second.n, C = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], total = tri.reduce((s, t) => s + t.area, 0);
  if (tri.reduce((s, t) => s + (Math.max(Math.abs(dot(t.n, A)), Math.abs(dot(t.n, B)), Math.abs(dot(t.n, C))) > 0.97 ? t.area : 0), 0) < total * 0.7) return false;
  const axes = [A, B, C], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const t of tri) for (let j = 0; j < 3; j++) { const v = [p.pos[t.k * 9 + j * 3], p.pos[t.k * 9 + j * 3 + 1], p.pos[t.k * 9 + j * 3 + 2]]; axes.forEach((x, a) => { const d = dot(v, x); if (d < lo[a]) lo[a] = d; if (d > hi[a]) hi[a] = d; }); }
  const at = (u, v, w) => [0, 1, 2].map((i) => A[i] * u + B[i] * v + C[i] * w);
  let made = 0;
  for (let a = 0; a < 3; a++) for (const side of [1, -1]) {
    const d = axes[a].map((v) => v * side), t = tri.find((x) => dot(x.n, d) > 0.9);
    if (!t) continue;
    const b = (a + 1) % 3, c = (a + 2) % 3, corner = (s, r) => { const v = [0, 0, 0]; v[a] = side > 0 ? hi[a] : lo[a]; v[b] = s ? hi[b] : lo[b]; v[c] = r ? hi[c] : lo[c]; return at(...v); };
    const quad = side > 0 ? [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)] : [corner(0, 0), corner(0, 1), corner(1, 1), corner(1, 0)];
    const o = t.k * 9, P0 = p.pos.slice(o, o + 3), e1 = [0, 1, 2].map((i) => p.pos[o + 3 + i] - P0[i]), e2 = [0, 1, 2].map((i) => p.pos[o + 6 + i] - P0[i]), d11 = dot(e1, e1), d12 = dot(e1, e2), d22 = dot(e2, e2), det = d11 * d22 - d12 * d12 || 1e-9, u = p.uv.slice(t.k * 6, t.k * 6 + 6);
    const col = [0, 1, 2, 3].map((i) => (p.col[t.k * 12 + i] + p.col[t.k * 12 + 4 + i] + p.col[t.k * 12 + 8 + i]) / 3);
    const uv = quad.map((v) => { const w = [v[0] - P0[0], v[1] - P0[1], v[2] - P0[2]], x = dot(w, e1), y = dot(w, e2), s = (x * d22 - y * d12) / det, r = (y * d11 - x * d12) / det; return [u[0] + s * (u[2] - u[0]) + r * (u[4] - u[0]), u[1] + s * (u[3] - u[1]) + r * (u[5] - u[1])]; });
    // shading at the foot of walls lives in the vertex colours: take each corner's colour from the nearest original corner
    const tone = quad.map((v) => { let best = 1e9, pick = col; for (const x of tri) if (dot(x.n, d) > 0.9) for (let j = 0; j < 3; j++) { const i = x.k * 9 + j * 3, m = (p.pos[i] - v[0]) ** 2 + (p.pos[i + 1] - v[1]) ** 2 + (p.pos[i + 2] - v[2]) ** 2; if (m < best) (best = m), (pick = p.col.slice(x.k * 12 + j * 4, x.k * 12 + j * 4 + 4)); } return pick; });
    for (const f of [[0, 1, 2], [0, 2, 3]]) { for (const i of f) q.pos.push(...quad[i]), q.nor.push(...d), q.uv.push(...uv[i]), q.col.push(...tone[i]), q.flex.push(0); made++; }
  }
  return made > 0;
}
/** Mean colour of a tile, linear. */
export async function meanColour(file) {
  const { data } = await req('sharp')(file).resize(32, 32).removeAlpha().raw().toBuffer({ resolveWithObject: true }), sum = [0, 0, 0];
  for (let i = 0; i < data.length; i++) sum[i % 3] += Math.pow(data[i] / 255, 2.2) / (data.length / 3);
  return sum;
}
/**
 * Look at every separate body of a part. plan(centre, size, triangles) -> null (keep) | { drop } | { to: class, tint, box? } | { box } | { error: metres, weight? }.
 */
export async function tidy(soup, key, plan) {
  await MeshoptSimplifier.ready;
  const p = soup.parts.get(key);
  if (!p) return;
  const own = { pos: [], nor: [], uv: [], col: [], flex: [] };
  let q = own;
  for (const list of bodies(p)) {
    q = own;
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const k of list) for (let i = 0; i < 9; i++) { const v = p.pos[k * 9 + i], a = i % 3; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
    const size = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), what = plan(lo.map((v, i) => (v + hi[i]) / 2), size, list.length, lo, hi);
    if (what?.drop) continue;
    if (what?.to) { // another class, its mean colour painted into the corners
      const from = soup.part(what.to), start = from.col.length;
      q = from;
      if (!(what.box && asBox(p, list, q))) for (const k of list) copyTriangle(p, q, k);
      for (let i = start; i < q.col.length; i++) if (i % 4 < 3) q.col[i] *= what.tint[i % 4];
      continue;
    }
    if (what?.box && asBox(p, list, q)) continue;
    if (!what?.error || list.length < 6) { for (const k of list) copyTriangle(p, q, k); continue; }
    // weld and simplify this body alone
    const seen = new Map(), verts = [], index = new Uint32Array(list.length * 3);
    list.forEach((k, t) => { for (let j = 0; j < 3; j++) {
      const i = k * 3 + j, id = [0, 1, 2].map((a) => Math.round(p.pos[i * 3 + a] * 4000) + ':' + Math.round(p.nor[i * 3 + a] * 40) + ':' + Math.round(p.col[i * 4 + a] * 60)).join() + Math.round(p.uv[i * 2] * 500) + ',' + Math.round(p.uv[i * 2 + 1] * 500);
      let at = seen.get(id);
      if (at === undefined) seen.set(id, (at = verts.length)), verts.push(i);
      index[t * 3 + j] = at;
    } });
    const P = new Float32Array(verts.length * 3), A = new Float32Array(verts.length * 5);
    verts.forEach((i, v) => { for (let a = 0; a < 3; a++) (P[v * 3 + a] = p.pos[i * 3 + a] - lo[a]), (A[v * 5 + a] = p.nor[i * 3 + a]); A[v * 5 + 3] = p.uv[i * 2]; A[v * 5 + 4] = p.uv[i * 2 + 1]; });
    const w = what.weight ?? 0.1, [thinned] = MeshoptSimplifier.simplifyWithAttributes(index, P, 3, A, 5, [w, w, w, w * 0.3, w * 0.3], null, 3, what.error, ['ErrorAbsolute']);
    for (let t = 0; t < thinned.length; t++) { const i = verts[thinned[t]]; for (let a = 0; a < 3; a++) q.pos.push(p.pos[i * 3 + a]), q.nor.push(p.nor[i * 3 + a]); q.uv.push(p.uv[i * 2], p.uv[i * 2 + 1]); for (let a = 0; a < 4; a++) q.col.push(p.col[i * 4 + a]); q.flex.push(p.flex[i]); }
  }
  soup.parts.set(key, own);
}
