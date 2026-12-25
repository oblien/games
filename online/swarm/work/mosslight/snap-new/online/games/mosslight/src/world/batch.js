// Meshes of the island: many small painted shapes in one buffer.
// Same words as the old Batch of core/mesh.js (tri quad box pole clump dot mount), but compact typed arrays, real normals and a glow channel,
// so that a whole 28 m square of trees, rocks and fences is one draw call with sun, shadow and lit windows.
//
//   b.glow = LAMP   everything added now shines at night      b.glow = NEON  shines always, without light and shadow      b.glow = 0  normal paint
//
// Vertex: position 3 floats, normal 4 signed bytes, ink 4 bytes (red green blue in display values, the fourth says how much it does NOT glow).
import * as T from 'three';
import { rgb, tint, blend } from '../core/mesh.js';

export { rgb, tint, blend };
export const LAMP = 0.45, NEON = 1;

const tau = Math.PI * 2;
const V = new T.Vector3();
const byte = (v) => (v <= 0 ? 0 : v >= 1 ? 255 : (v * 255 + 0.5) | 0);

export class Batch {
  constructor(room = 768) {
    this.n = 0;
    this.room = room;
    this.pos = new Float32Array(room * 3);
    this.nor = new Int8Array(room * 4);
    this.ink = new Uint8Array(room * 4);
    this.glow = 0;
    this.dots = false;
    this.core = null; // while set, faces look away from this point
    this.mesh = null;
  }
  /** Old code asks `batch.colors.length` to know if there is anything. */
  get colors() {
    return { length: this.n };
  }
  grow() {
    this.room *= 2;
    for (const key of ['pos', 'nor', 'ink']) {
      const next = new this[key].constructor(this.room * (key === 'pos' ? 3 : 4));
      next.set(this[key]);
      this[key] = next;
    }
  }
  vert(p, c, nx, ny, nz, w) {
    if (this.n >= this.room) this.grow();
    const i = this.n++, a = i * 3, b = i * 4;
    this.pos[a] = p[0];
    this.pos[a + 1] = p[1];
    this.pos[a + 2] = p[2];
    this.nor[b] = nx * 127;
    this.nor[b + 1] = ny * 127;
    this.nor[b + 2] = nz * 127;
    const q = typeof c === 'number' ? rgb(c) : c;
    this.ink[b] = byte(q[0]);
    this.ink[b + 1] = byte(q[1]);
    this.ink[b + 2] = byte(q[2]);
    this.ink[b + 3] = w ?? byte(1 - this.glow);
  }
  tri(a, b, c, one, two = one, three = one) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    const l = Math.hypot(x, y, z);
    if (l < 1e-9) return;
    x /= l;
    y /= l;
    z /= l;
    const o = this.core;
    if (o && x * ((a[0] + b[0] + c[0]) / 3 - o[0]) + y * ((a[1] + b[1] + c[1]) / 3 - o[1]) + z * ((a[2] + b[2] + c[2]) / 3 - o[2]) < 0) {
      this.vert(a, one, -x, -y, -z);
      this.vert(c, three, -x, -y, -z);
      this.vert(b, two, -x, -y, -z);
      return;
    }
    this.vert(a, one, x, y, z);
    this.vert(b, two, x, y, z);
    this.vert(c, three, x, y, z);
  }
  quad(a, b, c, d, one, two = one, three = one, four = one) {
    this.tri(a, b, c, one, two, three);
    this.tri(a, c, d, one, three, four);
  }
  /** One leaf or petal, drawn as a point. n: where it looks, for the light. */
  dot(p, c, size, nx = 0, ny = 1, nz = 0) {
    this.dots = true;
    this.vert(p, c, nx, ny, nz, Math.max(1, byte(size / 0.8)));
    this.nor[this.n * 4 - 1] = ((this.n * 71) % 255) - 127;
  }
  box(x, y, z, w, h, d, c, yaw = 0) {
    const co = Math.cos(yaw), si = Math.sin(yaw), low = [], high = [];
    for (let i = 0; i < 4; i++) {
      const u = i === 1 || i === 2 ? w / 2 : -w / 2, v = i > 1 ? d / 2 : -d / 2;
      low.push([x + co * u + si * v, y - h / 2, z + co * v - si * u]);
      high.push([low[i][0], y + h / 2, low[i][2]]);
    }
    const before = this.core;
    this.core = [x, y, z];
    this.quad(high[0], high[1], high[2], high[3], c);
    this.quad(low[0], low[1], low[2], low[3], this.glow ? c : tint(c, 0.7));
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.quad(low[i], low[j], high[j], high[i], this.glow ? c : tint(c, [0.98, 0.88, 0.93, 0.97][i]));
    }
    this.core = before;
  }
  /** Tapered pole or branch with a cap, between two points. smooth: round light instead of flat faces. */
  pole(a, b, r, tip, c, n = 6, smooth = r > 0.3 && n > 8) {
    const ax = V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), x = ax.x, y = ax.y, z = ax.z;
    // Two directions across the axis.
    let sx, sy, sz;
    if (Math.abs(y) > 0.96) (sx = 0), (sy = z), (sz = -y);
    else (sx = -z), (sy = 0), (sz = x);
    const l = Math.hypot(sx, sy, sz) || 1;
    sx /= l;
    sy /= l;
    sz /= l;
    const ux = sy * z - sz * y, uy = sz * x - sx * z, uz = sx * y - sy * x;
    const at = (p, i, rad) => {
      const w = (tau * i) / n, u = rad * Math.cos(w), v = rad * Math.sin(w);
      return [p[0] + u * sx + v * ux, p[1] + u * sy + v * uy, p[2] + u * sz + v * uz];
    };
    const before = this.core;
    this.core = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    for (let i = 0; i < n; i++) {
      const lit = this.glow ? c : tint(c, 0.93 + 0.07 * Math.sin((i * tau) / n)), d = at(b, i, tip), e = at(b, i + 1, tip), from = this.n;
      this.quad(at(a, i, r), at(a, i + 1, r), e, d, lit);
      if (smooth)
        for (let k = from; k < this.n; k++) {
          const px = this.pos[k * 3] - a[0], py = this.pos[k * 3 + 1] - a[1], pz = this.pos[k * 3 + 2] - a[2], along = px * x + py * y + pz * z;
          const dx = px - x * along, dy = py - y * along, dz = pz - z * along, m = Math.hypot(dx, dy, dz);
          if (m < 1e-5) continue;
          this.nor[k * 4] = (dx / m) * 127;
          this.nor[k * 4 + 1] = (dy / m) * 127;
          this.nor[k * 4 + 2] = (dz / m) * 127;
        }
      if (tip > 0.012) this.tri(d, e, b, c);
    }
    this.core = before;
  }
  /** Faceted ellipsoid: leaves, bushes, rocks, animals. */
  clump(x, y, z, rx, ry, rz, c, rand, n = 7) {
    const phase = rand() * 6.28;
    const ring = (sy, r) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i * 6.283) / n + phase + sy * 0.5, size = r * (0.84 + 0.27 * rand());
        return [x + rx * size * Math.cos(a), y + ry * (sy + rand() * 0.16), z + rz * size * Math.sin(a)];
      });
    const base = ring(-0.32, 1), top = ring(0.47, 0.86), before = this.core;
    this.core = [x, y, z];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, lit = 0.94 + 0.06 * rand();
      this.tri([x, y - ry, z], base[i], base[j], tint(c, 0.8));
      this.quad(base[i], base[j], top[j], top[i], tint(c, lit));
      this.tri(top[i], top[j], [x, y + ry, z], tint(c, 0.98 + 0.08 * rand()));
    }
    this.core = before;
  }
  geometry() {
    const g = new T.BufferGeometry(), n = this.n;
    g.setAttribute('position', new T.BufferAttribute(this.pos.slice(0, n * 3), 3));
    g.setAttribute('normal', new T.BufferAttribute(this.nor.slice(0, n * 4), 4, true));
    g.setAttribute('ink', new T.BufferAttribute(this.ink.slice(0, n * 4), 4, true));
    return g;
  }
  /** Finish the shape. The batch keeps its vertex ranges for track(), its arrays are given back. */
  mount(parent, material, { cast = !this.dots, receive = true } = {}) {
    const g = this.geometry(), mesh = this.dots ? new T.Points(g, material) : new T.Mesh(g, material);
    g.computeBoundingSphere();
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    parent?.add(mesh);
    this.mesh = mesh;
    this.pos = new Float32Array(0);
    this.nor = new Int8Array(0);
    this.ink = new Uint8Array(0);
    this.room = 0;
    return mesh;
  }
  /** Copy another finished-but-unmounted batch into this one. */
  add(other, at = [0, 0, 0], yaw = 0, scale = 1) {
    const co = Math.cos(yaw) * scale, si = Math.sin(yaw) * scale;
    while (this.n + other.n > this.room) this.grow();
    for (let i = 0; i < other.n; i++) {
      const a = i * 3, b = i * 4, to = this.n + i, x = other.pos[a], z = other.pos[a + 2], nx = other.nor[b], nz = other.nor[b + 2];
      this.pos[to * 3] = at[0] + co * x + si * z;
      this.pos[to * 3 + 1] = at[1] + other.pos[a + 1] * scale;
      this.pos[to * 3 + 2] = at[2] + co * z - si * x;
      this.nor[to * 4] = (co * nx + si * nz) / scale;
      this.nor[to * 4 + 1] = other.nor[b + 1];
      this.nor[to * 4 + 2] = (co * nz - si * nx) / scale;
      for (let k = 0; k < 4; k++) this.ink[to * 4 + k] = other.ink[b + k];
    }
    this.n += other.n;
    return this;
  }
}

/** Remember which vertices belong to one tree, so that a burned one can disappear. */
export function trackProp(paint, t, build, ...batches) {
  const starts = batches.map((b) => b.n);
  build();
  const spans = [];
  batches.forEach((batch, i) => {
    if (starts[i] < batch.n) spans.push({ batch, start: starts[i] * 3, end: batch.n * 3 });
  });
  (paint.groves ??= new Map()).set(t.id, spans);
}

/**
 * Several moving parts in one draw call: every part follows one bone completely.
 * parts: [{ batch, parent?: index, at?: [x, y, z], pick?: (x, y, z) => index of another bone }]
 * @returns {{mesh:T.SkinnedMesh, bones:T.Object3D[]}} move bones[i] like any object. mesh is the root
 */
export function rig(parts, material, { cast = true, receive = true, radius = 0 } = {}) {
  let n = 0;
  for (const p of parts) n += p.batch?.n ?? 0;
  const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), ink = new Uint8Array(n * 4), index = new Uint8Array(n * 4), weight = new Uint8Array(n * 4);
  let at = 0;
  parts.forEach(({ batch, pick }, b) => {
    if (!batch) return;
    const { n: m } = batch;
    pos.set(batch.pos.subarray(0, m * 3), at * 3);
    nor.set(batch.nor.subarray(0, m * 4), at * 4);
    ink.set(batch.ink.subarray(0, m * 4), at * 4);
    for (let i = 0; i < m; i++) {
      index[(at + i) * 4] = pick ? pick(batch.pos[i * 3], batch.pos[i * 3 + 1], batch.pos[i * 3 + 2]) : b;
      weight[(at + i) * 4] = 255;
    }
    at += m;
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(nor, 4, true));
  g.setAttribute('ink', new T.BufferAttribute(ink, 4, true));
  g.setAttribute('skinIndex', new T.BufferAttribute(index, 4));
  g.setAttribute('skinWeight', new T.BufferAttribute(weight, 4, true));
  const mesh = new T.SkinnedMesh(g, material), bones = parts.map(() => new T.Bone());
  parts.forEach((p, i) => {
    if (p.at) bones[i].position.fromArray(p.at);
    (p.parent === undefined ? mesh : bones[p.parent]).add(bones[i]);
  });
  mesh.bind(new T.Skeleton(bones, bones.map(() => new T.Matrix4())), new T.Matrix4());
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  // A posed skeleton has no cheap bounds: give it a ball around its origin, or draw it always.
  if (radius) {
    mesh.boundingSphere = new T.Sphere(new T.Vector3(), radius);
    mesh.computeBoundingSphere = () => {};
  } else mesh.frustumCulled = false;
  return { mesh, bones };
}
