// Geometry helpers of the arena converter (world.mjs): read, cut into parts, throw away what nobody can see, simplify, and shine a
// virtual sun on everything. Plain arrays, no scene graph: { pos, nor, uv, uv1, col, extra, idx }.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
export const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

const SIZES = { pos: 3, nor: 3, uv: 2, uv1: 2, col: 4, extra: 4 };
const SEMANTIC = { pos: 'POSITION', nor: 'NORMAL', uv: 'TEXCOORD_0', uv1: 'TEXCOORD_1', col: 'COLOR_0', extra: '_EXTRA' };

/** Every mesh of a GLB in world space. @returns {Promise<Record<string, object>>} */
export async function readMeshes(file) {
  const out = {};
  for (const node of (await io.read(file)).getRoot().listNodes()) {
    const p = node.getMesh()?.listPrimitives()[0];
    if (!p) continue;
    const m = node.getWorldMatrix(), g = {}, v = [0, 0, 0, 0];
    for (const [key, semantic] of Object.entries(SEMANTIC)) {
      const a = p.getAttribute(semantic);
      if (!a) continue;
      const size = SIZES[key], n = a.getCount(), data = (g[key] = new Float32Array(n * size));
      for (let i = 0; i < n; i++) {
        v[3] = 1;
        a.getElement(i, v);
        if (key === 'pos') {
          for (let k = 0; k < 3; k++) data[i * 3 + k] = m[k] * v[0] + m[4 + k] * v[1] + m[8 + k] * v[2] + m[12 + k];
        } else if (key === 'nor') {
          const l = Math.hypot(v[0], v[1], v[2]) || 1; // scales in these files are uniform and nothing is turned
          for (let k = 0; k < 3; k++) data[i * 3 + k] = v[k] / l;
        } else for (let k = 0; k < size; k++) data[i * size + k] = v[k];
      }
    }
    g.idx = Uint32Array.from(p.getIndices().getArray());
    out[node.getName()] = g;
  }
  return out;
}

/** Keep the triangles for which keep(cx, cy, cz, i) is true, drop unused vertices. */
export function cut(g, keep) {
  const { pos, idx } = g, list = [];
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    if (keep((pos[a] + pos[b] + pos[c]) / 3, (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3, (pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3, i)) list.push(idx[i], idx[i + 1], idx[i + 2]);
  }
  return compact({ ...g, idx: Uint32Array.from(list) });
}
export function compact(g) {
  const n = g.pos.length / 3, map = new Int32Array(n).fill(-1), idx = new Uint32Array(g.idx.length);
  let count = 0;
  for (let i = 0; i < g.idx.length; i++) idx[i] = map[g.idx[i]] < 0 ? (map[g.idx[i]] = count++) : map[g.idx[i]];
  const out = { idx };
  for (const key in SIZES) {
    if (!g[key]) continue;
    const size = SIZES[key], data = (out[key] = new Float32Array(count * size));
    for (let i = 0; i < n; i++) if (map[i] >= 0) for (let k = 0; k < size; k++) data[map[i] * size + k] = g[key][i * size + k];
  }
  return out;
}
export function merge(list) {
  const out = {}, keys = Object.keys(SIZES).filter((k) => list.every((g) => g[k]));
  for (const key of keys) {
    out[key] = new Float32Array(list.reduce((s, g) => s + g[key].length, 0));
    let at = 0;
    for (const g of list) out[key].set(g[key], at), (at += g[key].length);
  }
  out.idx = new Uint32Array(list.reduce((s, g) => s + g.idx.length, 0));
  let at = 0, base = 0;
  for (const g of list) {
    for (let i = 0; i < g.idx.length; i++) out.idx[at++] = g.idx[i] + base;
    base += g.pos.length / 3;
  }
  return out;
}
export const triangles = (g) => g.idx.length / 3;

/** Connected parts (planks, tusks, stones). @returns {{ part: Int32Array per triangle, list: { min: number[], max: number[], count: number }[] }} */
export function parts(g) {
  const { pos, idx } = g, n = pos.length / 3, seen = new Map(), up = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const key = Math.round(pos[i * 3] * 2000) + ',' + Math.round(pos[i * 3 + 1] * 2000) + ',' + Math.round(pos[i * 3 + 2] * 2000), r = seen.get(key);
    if (r === undefined) seen.set(key, i);
    up[i] = r ?? i;
  }
  const find = (a) => {
    while (up[a] !== a) a = up[a] = up[up[a]];
    return a;
  };
  for (let i = 0; i < idx.length; i += 3) {
    const a = find(idx[i]);
    up[find(idx[i + 1])] = a;
    up[find(idx[i + 2])] = a;
  }
  const ids = new Map(), list = [], part = new Int32Array(idx.length / 3);
  for (let i = 0; i < idx.length; i += 3) {
    const r = find(idx[i]);
    let id = ids.get(r);
    if (id === undefined) ids.set(r, (id = list.push({ min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9], count: 0 }) - 1));
    part[i / 3] = id;
    const c = list[id];
    c.count++;
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) {
      const v = pos[idx[i + k] * 3 + j];
      if (v < c.min[j]) c.min[j] = v;
      if (v > c.max[j]) c.max[j] = v;
    }
  }
  for (const c of list) (c.at = c.min.map((v, k) => (v + c.max[k]) / 2)), (c.size = c.min.map((v, k) => c.max[k] - v));
  return { part, list };
}

/** Drop triangles that turn their back to every place a camera can be. */
export function onlySeen(g, cameras, slack = 0.02) {
  const { pos, idx } = g;
  return cut(g, (x, y, z, i) => {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
    return cameras.some((p) => (nx * (p[0] - x) + ny * (p[1] - y) + nz * (p[2] - z)) / l / Math.hypot(p[0] - x, p[1] - y, p[2] - z) > -slack);
  });
}
/** Points where eyes can be: on the floor, above it, in both start rooms. */
export function eyes(rx = 28.5, rz = 34.5) {
  const list = [];
  for (const y of [0.4, 3, 8, 15]) {
    list.push([0, y, 0], [0, y, 41], [0, y, -41], [4, y, 46], [-4, y, 46], [4, y, -46], [-4, y, -46]);
    for (let i = 0; i < 16; i++) list.push([Math.cos((i / 8) * Math.PI) * rx, y, Math.sin((i / 8) * Math.PI) * rz], [Math.cos((i / 8) * Math.PI) * rx * 0.55, y, Math.sin((i / 8) * Math.PI) * rz * 0.55]);
  }
  return list;
}

/** Fewer triangles with the same outline and texture. share: of the triangles, error: metres. */
export function simplify(g, share, error, { weights = 1, lock = false } = {}) {
  if (share >= 1) return g;
  const n = g.pos.length / 3, keys = ['nor', 'uv', 'uv1', 'col'].filter((k) => g[k]), stride = keys.reduce((s, k) => s + SIZES[k], 0);
  const attributes = new Float32Array(n * stride), w = [];
  let at = 0;
  for (const key of keys) {
    const size = SIZES[key], weight = { nor: 0.12, uv: 0.5, uv1: 0.25, col: 0.06 }[key] * weights;
    for (let k = 0; k < size; k++) w.push(weight);
    for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) attributes[i * stride + at + k] = g[key][i * size + k];
    at += size;
  }
  const goal = Math.max(3, Math.floor((g.idx.length / 3) * share) * 3), flags = ['ErrorAbsolute'];
  if (lock) flags.push('LockBorder');
  const [idx] = MeshoptSimplifier.simplifyWithAttributes(g.idx, g.pos, 3, attributes, stride, w, null, goal, error, flags);
  return compact({ ...g, idx: Uint32Array.from(idx) });
}

/** Move, turn (around y, then tilt) and scale a copy. t: { at, yaw, tilt, roll, scale } */
export function placed(g, { at = [0, 0, 0], yaw = 0, tilt = 0, roll = 0, scale = 1 }) {
  const pos = new Float32Array(g.pos.length), nor = new Float32Array(g.nor.length);
  const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll);
  const turn = (x, y, z) => {
    let a = x * cy + z * sy, c = z * cy - x * sy; // y axis (spin of the part itself)
    const y1 = y * ct - c * st, z1 = y * st + c * ct; // x axis (lean towards +z)
    return [a * cr + z1 * sr, y1, z1 * cr - a * sr]; // y axis again (direction of the lean)
  };
  for (let i = 0; i < pos.length; i += 3) {
    const p = turn(g.pos[i] * scale, g.pos[i + 1] * scale, g.pos[i + 2] * scale), n = turn(g.nor[i], g.nor[i + 1], g.nor[i + 2]);
    for (let k = 0; k < 3; k++) (pos[i + k] = p[k] + at[k]), (nor[i + k] = n[k]);
  }
  return { ...g, pos, nor };
}

// ---------------------------------------------------------------- the sun

/** Depth picture of the scene as the sun sees it. */
export function sunMap(meshes, dir, { size = 4096, half = 62 } = {}) {
  const l = Math.hypot(...dir), s = dir.map((v) => v / l), rl = Math.hypot(s[2], s[0]);
  const right = [s[2] / rl, 0, -s[0] / rl], up = [s[1] * right[2] - s[2] * right[1], s[2] * right[0] - s[0] * right[2], s[0] * right[1] - s[1] * right[0]];
  const depth = new Float32Array(size * size).fill(-1e9), k = size / (2 * half);
  const to = (x, y, z, out) => {
    out[0] = (x * right[0] + y * right[1] + z * right[2] + half) * k;
    out[1] = (x * up[0] + y * up[1] + z * up[2] + half) * k;
    out[2] = x * s[0] + y * s[1] + z * s[2];
    return out;
  };
  const A = [0, 0, 0], B = [0, 0, 0], C = [0, 0, 0];
  for (const { pos, idx } of meshes) {
    for (let i = 0; i < idx.length; i += 3) {
      to(pos[idx[i] * 3], pos[idx[i] * 3 + 1], pos[idx[i] * 3 + 2], A);
      to(pos[idx[i + 1] * 3], pos[idx[i + 1] * 3 + 1], pos[idx[i + 1] * 3 + 2], B);
      to(pos[idx[i + 2] * 3], pos[idx[i + 2] * 3 + 1], pos[idx[i + 2] * 3 + 2], C);
      const area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
      if (Math.abs(area) < 1e-9) continue;
      const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(size - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(size - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const b = ((px - A[0]) * (C[1] - A[1]) - (py - A[1]) * (C[0] - A[0])) / area, c = ((B[0] - A[0]) * (py - A[1]) - (B[1] - A[1]) * (px - A[0])) / area;
        if (b < -0.02 || c < -0.02 || b + c > 1.02) continue;
        const d = A[2] + (B[2] - A[2]) * b + (C[2] - A[2]) * c, at = y * size + x;
        if (d > depth[at]) depth[at] = d;
      }
    }
  }
  const spiral = Array.from({ length: 24 }, (_, i) => [Math.sqrt((i + 0.5) / 24) * Math.cos(i * 2.39996), Math.sqrt((i + 0.5) / 24) * Math.sin(i * 2.39996)]);
  const P = [0, 0, 0];
  /** 0..1 how much sun reaches a point. blur: size of the soft edge per metre of distance to the thing that shades. */
  function lit(x, y, z, { bias = 0.05, blur = 0.05, least = 0.035 } = {}) {
    to(x, y, z, P);
    let sum = 0, hits = 0;
    for (let i = 0; i < 24; i += 2) {
      const u = (P[0] + spiral[i][0] * 0.4 * k) | 0, v = (P[1] + spiral[i][1] * 0.4 * k) | 0;
      if (u < 0 || v < 0 || u >= size || v >= size) continue;
      const d = depth[v * size + u] - P[2];
      if (d > bias) (sum += d), hits++;
    }
    if (!hits) return 1;
    const r = Math.min(0.9, Math.max(least, (sum / hits) * blur)) * k;
    let free = 0;
    for (let i = 0; i < 24; i++) {
      const u = (P[0] + spiral[i][0] * r) | 0, v = (P[1] + spiral[i][1] * r) | 0;
      if (u < 0 || v < 0 || u >= size || v >= size || depth[v * size + u] - P[2] <= bias) free++;
    }
    return free / 24;
  }
  return { lit, dir: s };
}

/** Sun on the floor: a grey picture over x -hx..hx, z -hz..hz. height(x, z) metres. */
export function bakeFloor(sun, width, height, hx, hz, ground = () => 0) {
  const out = Buffer.alloc(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const px = ((x + 0.5) / width) * 2 * hx - hx, pz = ((y + 0.5) / height) * 2 * hz - hz;
    out[y * width + x] = Math.round(sun.lit(px, ground(px, pz) + 0.02, pz, { bias: 0.06, blur: 0.055, least: 0.05 }) * 255);
  }
  return out;
}

/** Sun on every wall: a grey picture in the layout of the second UV set. */
export function bakeWalls(sun, meshes, size) {
  const out = Buffer.alloc(size * size, 0), done = new Uint8Array(size * size);
  for (const { pos, nor, uv1, idx } of meshes) {
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]];
      const ax = uv1[a * 2] * size, ay = uv1[a * 2 + 1] * size, bx = uv1[b * 2] * size, by = uv1[b * 2 + 1] * size, cx = uv1[c * 2] * size, cy = uv1[c * 2 + 1] * size;
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (Math.abs(area) < 1e-9) continue;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(size - 1, Math.ceil(Math.max(ax, bx, cx) + 0.5)), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(size - 1, Math.ceil(Math.max(ay, by, cy) + 0.5));
      if ((x1 - x0) * (y1 - y0) > size * 40) continue;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const at = y * size + x;
        if (done[at] === 2) continue;
        const px = x + 0.5, py = y + 0.5;
        let v = ((px - ax) * (cy - ay) - (py - ay) * (cx - ax)) / area, w = ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / area;
        const inside = v >= 0 && w >= 0 && v + w <= 1;
        if (!inside && (done[at] || v < -0.6 || w < -0.6 || v + w > 1.6)) continue;
        v = Math.min(1, Math.max(0, v));
        w = Math.min(1 - v, Math.max(0, w));
        const u = 1 - v - w, p = [0, 1, 2].map((k) => pos[a * 3 + k] * u + pos[b * 3 + k] * v + pos[c * 3 + k] * w), n = [0, 1, 2].map((k) => nor[a * 3 + k] * u + nor[b * 3 + k] * v + nor[c * 3 + k] * w);
        const face = n[0] * sun.dir[0] + n[1] * sun.dir[1] + n[2] * sun.dir[2];
        out[at] = face < -0.15 ? 0 : Math.round(sun.lit(p[0] + n[0] * 0.05, p[1] + n[1] * 0.05, p[2] + n[2] * 0.05, { bias: 0.09, blur: 0.05, least: 0.06 }) * 255);
        done[at] = inside ? 2 : 1;
      }
    }
  }
  // Grow the islands by a few pixels so that smaller mip levels do not pick up the empty space between them.
  for (let pass = 0; pass < 3; pass++) {
    const copy = Buffer.from(out), was = Uint8Array.from(done);
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const at = y * size + x;
      if (was[at]) continue;
      let sum = 0, n = 0;
      for (const d of [1, -1, size, -size]) if (was[at + d]) (sum += copy[at + d]), n++;
      if (n) (out[at] = sum / n), (done[at] = 1);
    }
  }
  return out;
}
