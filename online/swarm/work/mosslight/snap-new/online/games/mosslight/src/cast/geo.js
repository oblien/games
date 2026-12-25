// The sculpting kit of the cast. Everything that moves is made of soft shapes with colours per vertex, merged into one geometry.
// No DOM and no textures in here, so every model can be built and measured in a Node test.
//
//   const s = new Sculpt();
//   s.on(BONE.head).ball(0, 1.4, 0, 0.46, 0.42, 0.43, '#ffbe85');          rounded shapes, metres, model looks to -z
//   s.pill([0, 1, 0], [0, 2, 0], 0.1, 0.05, '#7a4a2b', { gloss: 0.5 });
//   const geometry = s.build();                                             position normal color aMask uv (skinIndex skinWeight)
//
// aMask: x how much the colour of the owner tints it, y how much it glows, z gloss, w cloth that gets dark when it is wet.
import * as T from 'three';

const { sin, cos, PI, abs, max, min, sqrt, hypot, sign } = Math;
const TAU = PI * 2;
const col = new T.Color(), col2 = new T.Color(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), up = new T.Vector3(0, 1, 0), quat = new T.Quaternion(), eul = new T.Euler(), one = new T.Vector3(1, 1, 1);

/** Unit shapes are made once and stamped many times. */
const units = new Map();
const unit = (key, make) => units.get(key) ?? units.set(key, make()).get(key);

/** A ball whose sides can be flattened towards a box. e 1 is round, 0.35 is a pillow, 0.15 a box with soft edges. */
function blobUnit(w, h, e) {
  return unit(`b${w},${h},${e}`, () => {
    const p = [], n = [], ix = [], pw = (x, k) => sign(x) * abs(x) ** k;
    for (let j = 0; j <= h; j++) {
      const v = -PI / 2 + (j / h) * PI, cv = cos(v), sv = sin(v);
      for (let i = 0; i <= w; i++) {
        const u = (i / w) * TAU, cu = cos(u), su = sin(u);
        p.push(pw(cv, e) * pw(cu, e), pw(sv, e), pw(cv, e) * pw(su, e));
        const a = pw(cv, 2 - e) * pw(cu, 2 - e), b = pw(sv, 2 - e), c = pw(cv, 2 - e) * pw(su, 2 - e), l = hypot(a, b, c) || 1;
        n.push(a / l, b / l, c / l);
      }
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = j * (w + 1) + i, b = a + w + 1;
      if (j > 0) ix.push(a, b, a + 1);
      if (j < h - 1) ix.push(b, b + 1, a + 1);
    }
    return { p, n, ix };
  });
}

export class Sculpt {
  constructor() {
    this.shapes = [];
    this.bone = 0;
    this.stack = [];
    this.m = new T.Matrix4();
    this.mirrored = false;
  }
  /** The next shapes belong to this bone. */
  on(bone) {
    this.bone = bone;
    return this;
  }
  /** Everything until pop() is placed inside this transform. */
  push(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
    this.stack.push(this.m.clone());
    const k = typeof s === 'number' ? v2.set(s, s, s) : v2.fromArray(s);
    this.m.multiply(new T.Matrix4().compose(v1.set(x, y, z), quat.setFromEuler(eul.set(rx, ry, rz)), k));
    return this;
  }
  pop() {
    this.m = this.stack.pop();
    return this;
  }
  /** Run a function twice, the second time mirrored in x: f(side) with side -1 and 1. */
  both(f) {
    for (const s of [-1, 1]) f(s);
    return this;
  }

  /** Lowest level: raw arrays in local space. shape: { p, n, ix, uv? }, local: Matrix4 */
  raw(shape, local, color, o = {}) {
    const m = local ? new T.Matrix4().multiplyMatrices(this.m, local) : this.m.clone();
    const flip = m.determinant() < 0, nm = new T.Matrix3().getNormalMatrix(m), e = m.elements, q = nm.elements, count = shape.p.length / 3;
    const p = new Float32Array(count * 3), n = new Float32Array(count * 3), c = new Float32Array(count * 3);
    const low = col.set(color), high = o.top !== undefined ? col2.set(o.top) : low;
    let lo = Infinity, hi = -Infinity;
    for (let i = 1; i < shape.p.length; i += 3) (lo = min(lo, shape.p[i])), (hi = max(hi, shape.p[i]));
    const lr = low.r, lg = low.g, lb = low.b, hr = high.r, hg = high.g, hb = high.b, wide = hi - lo || 1;
    for (let i = 0; i < count; i++) {
      const x = shape.p[i * 3], y = shape.p[i * 3 + 1], z = shape.p[i * 3 + 2], a = shape.n[i * 3], b = shape.n[i * 3 + 1], d = shape.n[i * 3 + 2];
      p[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12];
      p[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
      p[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const nx = q[0] * a + q[3] * b + q[6] * d, ny = q[1] * a + q[4] * b + q[7] * d, nz = q[2] * a + q[5] * b + q[8] * d, l = hypot(nx, ny, nz) || 1;
      n[i * 3] = nx / l;
      n[i * 3 + 1] = ny / l;
      n[i * 3 + 2] = nz / l;
      const k = (y - lo) / wide;
      const paint = shape.c;
      c[i * 3] = paint ? paint[i * 3] : lr + (hr - lr) * k;
      c[i * 3 + 1] = paint ? paint[i * 3 + 1] : lg + (hg - lg) * k;
      c[i * 3 + 2] = paint ? paint[i * 3 + 2] : lb + (hb - lb) * k;
    }
    this.shapes.push({ p, n, c, ix: shape.ix, flip, uv: shape.uv ?? null, bone: this.bone, mask: [o.tint ?? 0, o.glow ?? 0, o.gloss ?? 0, o.cloth ?? 0], shade: o.shade ?? 1, solid: o.solid !== false && !o.glow, face: o.face ?? null });
    return this;
  }

  #place(x, y, z, sx, sy, sz, rot) {
    const m = new T.Matrix4();
    if (Array.isArray(rot)) quat.setFromEuler(eul.set(rot[0], rot[1], rot[2]));
    else quat.identity();
    return m.compose(v1.set(x, y, z), quat, v2.set(sx, sy, sz));
  }
  /** Ellipsoid with half sizes. o: rot [x,y,z], seg, box (1 round .. 0.2 boxy), top, tint, glow, gloss, cloth */
  ball(x, y, z, rx, ry = rx, rz = rx, color = '#fff', o = {}) {
    const w = o.seg ?? 14, h = o.rows ?? Math.max(5, Math.round(w * 0.62));
    return this.raw(blobUnit(w, h, o.box ?? 1), this.#place(x, y, z, rx, ry, rz, o.rot), color, o);
  }
  /** Box with soft edges, full sizes. */
  box(x, y, z, w, h, d, color, o = {}) {
    return this.ball(x, y, z, w / 2, h / 2, d / 2, color, { box: 0.28, seg: 16, rows: 8, ...o });
  }
  /** Round stick between two points with round ends. */
  pill(a, b, r0, r1 = r0, color = '#fff', o = {}) {
    return this.rope([a, b], [r0, r1], color, o);
  }
  /** Swept tube through points. radius: number or one per point. */
  rope(points, radius, color, o = {}) {
    const sides = o.seg ?? 9, P = points.map((p) => new T.Vector3(...p)), rad = (i) => (Array.isArray(radius) ? (radius[i] ?? radius.at(-1)) : radius);
    const rings = [], N = P.length, tan = (i) => v3.copy(P[min(N - 1, i + 1)]).sub(P[max(0, i - 1)]).normalize().clone();
    let side = null;
    const frame = (t) => {
      if (!side) side = abs(t.y) > 0.92 ? new T.Vector3(1, 0, 0) : new T.Vector3().crossVectors(up, t).normalize();
      side = side.clone().addScaledVector(t, -side.dot(t)).normalize();
      return [side, new T.Vector3().crossVectors(t, side)];
    };
    const flat = o.flat ?? 1; // width against thickness
    const caps = o.caps ?? 2;
    for (let i = 0; i < N; i++) {
      const t = tan(i), [a, b] = frame(t), r = rad(i);
      if (i === 0) for (let k = 0; k < caps; k++) rings.push({ c: P[0].clone().addScaledVector(t, -r * cos((k / caps) * PI * 0.5)), a, b, r: r * sin((k / caps) * PI * 0.5) + 1e-4, t, s: -cos((k / caps) * PI * 0.5) });
      rings.push({ c: P[i], a, b, r, t, s: 0 });
      if (i === N - 1) for (let k = caps - 1; k >= 0; k--) rings.push({ c: P[N - 1].clone().addScaledVector(t, r * cos((k / caps) * PI * 0.5)), a, b, r: r * sin((k / caps) * PI * 0.5) + 1e-4, t, s: cos((k / caps) * PI * 0.5) });
    }
    const p = [], n = [], ix = [], c = o.stripes ? [] : null, paint = o.stripes?.map((h) => new T.Color(h));
    rings.forEach((g, j) => {
      for (let i = 0; i <= sides; i++) {
        const u = (i / sides) * TAU, cu = cos(u), su = sin(u), k = sqrt(1 - g.s * g.s);
        p.push(g.c.x + (g.a.x * cu * flat + g.b.x * su) * g.r, g.c.y + (g.a.y * cu * flat + g.b.y * su) * g.r, g.c.z + (g.a.z * cu * flat + g.b.z * su) * g.r);
        v1.set(0, 0, 0).addScaledVector(g.a, (cu / flat) * k).addScaledVector(g.b, su * k).addScaledVector(g.t, g.s).normalize();
        n.push(v1.x, v1.y, v1.z);
        if (c) {
          const h = paint[Math.floor((j / rings.length) * (o.bands ?? paint.length)) % paint.length];
          c.push(h.r, h.g, h.b);
        }
      }
      if (j) for (let i = 0; i < sides; i++) {
        const a = (j - 1) * (sides + 1) + i, b = a + sides + 1;
        ix.push(a, a + 1, b, a + 1, b + 1, b);
      }
    });
    return this.raw({ p, n, ix, c }, null, color, o);
  }
  /** Turned on a lathe: [[radius, y], ...] from bottom to top. o.ripple: [count, depth] waves around. */
  turn(x, y, z, profile, color, o = {}) {
    const seg = o.seg ?? 16, p = [], n = [], ix = [], c = o.bands ? [] : null, [waves, deep] = o.ripple ?? [0, 0], paint = o.bands?.map((h) => new T.Color(h));
    const arc = o.arc ?? TAU;
    profile.forEach(([r, h], j) => {
      const a = profile[max(0, j - 1)], b = profile[min(profile.length - 1, j + 1)], dr = b[0] - a[0], dh = b[1] - a[1], l = hypot(dr, dh) || 1;
      for (let i = 0; i <= seg; i++) {
        const u = (i / seg) * arc, k = r * (1 + deep * cos(u * waves));
        p.push(cos(u) * k, h, sin(u) * k);
        n.push((cos(u) * dh) / l, -dr / l, (sin(u) * dh) / l);
        if (c) {
          const g = paint[(o.vertical ? Math.floor((i / seg) * (o.count ?? paint.length)) : j) % paint.length];
          c.push(g.r, g.g, g.b);
        }
      }
      if (j) for (let i = 0; i < seg; i++) {
        const q = (j - 1) * (seg + 1) + i, w = q + seg + 1;
        ix.push(q, w, q + 1, q + 1, w, w + 1);
      }
    });
    return this.raw({ p, n, ix, c }, this.#place(x, y, z, 1, 1, 1, o.rot), color, o);
  }
  /** Ring around the y axis. */
  hoop(x, y, z, R, r, color, o = {}) {
    const seg = o.seg ?? 18, sides = o.sides ?? 7, p = [], n = [], ix = [], c = o.stripes ? [] : null, paint = o.stripes?.map((h) => new T.Color(h)), arc = o.arc ?? TAU;
    for (let i = 0; i <= seg; i++) {
      const u = (i / seg) * arc;
      for (let j = 0; j <= sides; j++) {
        const w = (j / sides) * TAU, k = R + r * cos(w) * (o.flat ?? 1);
        p.push(cos(u) * k, r * sin(w), sin(u) * k);
        n.push(cos(u) * cos(w), sin(w), sin(u) * cos(w));
        if (c) {
          const h = paint[Math.floor((i / seg) * (o.count ?? paint.length)) % paint.length];
          c.push(h.r, h.g, h.b);
        }
      }
      if (i) for (let j = 0; j < sides; j++) {
        const a = (i - 1) * (sides + 1) + j, b = a + sides + 1;
        ix.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    return this.raw({ p, n, ix, c }, this.#place(x, y, z, 1, 1, 1, o.rot), color, o);
  }
  /** Thin cloth seen from both sides. at(u, v) -> [x, y, z], paint(u, v) -> colour. */
  sheet(at, paint, nu, nv, o = {}) {
    const p = [], c = [], ix = [], n = [];
    const put = (u, v) => {
      const q = at(u, v), d = 1e-3, a = at(u + d, v), b = at(u, v + d);
      v1.set(a[0] - q[0], a[1] - q[1], a[2] - q[2]);
      v2.set(b[0] - q[0], b[1] - q[1], b[2] - q[2]);
      v3.crossVectors(v1, v2).normalize();
      return [q, v3.clone()];
    };
    // Flat colour per patch: four own corners each.
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const h = col.set(paint((i + 0.5) / nu, (j + 0.5) / nv)).clone();
      const corner = [put(i / nu, j / nv), put((i + 1) / nu, j / nv), put(i / nu, (j + 1) / nv), put((i + 1) / nu, (j + 1) / nv)];
      for (const f of [1, -1]) {
        const base = p.length / 3;
        for (const [q, m] of corner) {
          p.push(...q);
          n.push(m.x * f, m.y * f, m.z * f);
          c.push(h.r, h.g, h.b);
        }
        if (f > 0) ix.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        else ix.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      }
    }
    return this.raw({ p, n, c, ix }, null, '#fff', { solid: false, ...o });
  }
  /** Leaf or petal: a flat pointed ball lying along +x from the origin of (x, y, z). */
  leaf(x, y, z, long, wide, color, o = {}) {
    const p = [], n = [], ix = [], N = 6, thick = o.thick ?? 0.03, bend = o.bend ?? 0.2;
    for (const f of [1, -1]) {
      const base = p.length / 3;
      for (let i = 0; i <= N; i++) {
        const u = i / N, w = wide * sin(PI * u ** 0.8) * 0.5, y0 = bend * long * sin(PI * u * 0.9) * 0.5;
        for (const s of [-1, 0, 1]) {
          p.push(u * long, y0 + (s ? -0.12 * wide : thick) * (s ? 1 : f), w * s);
          v1.set(-0.2, f, s * 0.45).normalize();
          n.push(v1.x, v1.y, v1.z);
        }
      }
      for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) {
        const a = base + i * 3 + k, b = a + 3;
        if (f > 0) ix.push(a, a + 1, b, a + 1, b + 1, b);
        else ix.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    return this.raw({ p, n, ix }, this.#place(x, y, z, 1, 1, 1, o.rot), color, { solid: false, ...o });
  }

  get triangles() {
    return this.shapes.reduce((n, s) => n + s.ix.length / 3, 0);
  }
  /**
   * One geometry with soft shadows between the shapes baked into the colours.
   * @param {{ skin?: boolean, ao?: number, reach?: number }} [o] ao: darkness 0..1, reach: metres
   */
  build({ skin = false, ao = 0.62, reach = 0.3 } = {}) {
    let count = 0, tris = 0;
    for (const s of this.shapes) (count += s.p.length / 3), (tris += s.ix.length);
    const P = new Float32Array(count * 3), N = new Float32Array(count * 3), C = new Float32Array(count * 3), M = new Uint8Array(count * 4), U = new Float32Array(count * 2).fill(-5);
    const I = count > 65535 ? new Uint32Array(tris) : new Uint16Array(tris), B = skin ? new Uint8Array(count * 4) : null, W = skin ? new Uint8Array(count * 4) : null;
    const hull = ao > 0 ? this.shapes.filter((s) => s.solid).map(hullOf) : [];
    let v = 0, k = 0;
    this.shapes.forEach((s) => {
      const n = s.p.length / 3;
      for (let i = 0; i < n; i++) {
        const j = (v + i) * 3, x = s.p[i * 3], y = s.p[i * 3 + 1], z = s.p[i * 3 + 2];
        P[j] = x; P[j + 1] = y; P[j + 2] = z;
        N[j] = s.n[i * 3]; N[j + 1] = s.n[i * 3 + 1]; N[j + 2] = s.n[i * 3 + 2];
        let light = 1;
        if (!s.mask[1]) for (const h of hull) if (h.s !== s) light *= 1 - ao * shadeOf(h, x, y, z, N[j], N[j + 1], N[j + 2], reach);
        light = max(0.3, light) * s.shade;
        C[j] = s.c[i * 3] * light; C[j + 1] = s.c[i * 3 + 1] * light ** 1.08; C[j + 2] = s.c[i * 3 + 2] * light ** 0.94;
        for (let q = 0; q < 4; q++) M[(v + i) * 4 + q] = s.mask[q] * 255;
        if (s.face) {
          const f = s.face, u = (x - f.x) / f.w + 0.5, w = (y - f.y) / f.h + 0.5;
          U[(v + i) * 2] = z < f.z ? u : u + 10;
          U[(v + i) * 2 + 1] = w;
        }
        if (skin) (B[(v + i) * 4] = s.bone), (W[(v + i) * 4] = 255);
      }
      for (let i = 0; i < s.ix.length; i += 3) {
        I[k++] = s.ix[i] + v;
        I[k++] = s.ix[i + (s.flip ? 2 : 1)] + v;
        I[k++] = s.ix[i + (s.flip ? 1 : 2)] + v;
      }
      v += n;
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3));
    g.setAttribute('normal', new T.BufferAttribute(N, 3));
    g.setAttribute('color', new T.BufferAttribute(C, 3));
    g.setAttribute('aMask', new T.BufferAttribute(M, 4, true));
    g.setAttribute('aFace', new T.BufferAttribute(U, 2));
    if (skin) {
      g.setAttribute('skinIndex', new T.BufferAttribute(B, 4));
      g.setAttribute('skinWeight', new T.BufferAttribute(W, 4, true));
    }
    g.setIndex(new T.BufferAttribute(I, 1));
    g.computeBoundingSphere();
    return g;
  }
  /** Put the shapes of another sculpture into this one. */
  join(other) {
    this.shapes.push(...other.shapes);
    return this;
  }
}

/** Box around a shape as an ellipsoid, good enough to guess how much light it takes away. */
function hullOf(s) {
  const a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < s.p.length; i++) (a[i % 3] = min(a[i % 3], s.p[i])), (b[i % 3] = max(b[i % 3], s.p[i]));
  const r = [0, 1, 2].map((i) => max(0.012, (b[i] - a[i]) / 2));
  return { s, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, rx: r[0], ry: r[1], rz: r[2], far: max(...r) };
}
function shadeOf(h, x, y, z, nx, ny, nz, reach) {
  const dx = h.x - x, dy = h.y - y, dz = h.z - z, d = hypot(dx, dy, dz);
  if (d > h.far + reach || d < 1e-5) return 0;
  const ux = dx / h.rx, uy = dy / h.ry, uz = dz / h.rz, u = hypot(ux, uy, uz);
  if (u <= 1) return h.far > 0.05 ? 0.55 : 0;
  const gap = (1 - 1 / u) * d;
  if (gap > reach) return 0;
  // Direction to the nearest side of the ellipsoid, not to its middle: flat brims shade what is below them.
  const ax = ux / h.rx, ay = uy / h.ry, az = uz / h.rz, l = hypot(ax, ay, az) || 1, facing = (nx * ax + ny * ay + nz * az) / l;
  return facing <= 0 ? 0 : facing * (1 - gap / reach) ** 2 * min(1, h.far / 0.16);
}

/* ---------------------------------------------------------------- material */

/** Values every clay material shares: change them once per frame. */
export const CLAY = { uRim: { value: 0.34 }, uGlow: { value: 1 }, uSky: { value: new T.Color('#dff1ff') } };

/**
 * Standard material for everything the cast draws. Casts and takes shadows, works with fog, tone mapping and post like any other.
 * skinned: owns uTint, uFlash, uWet, uCell per person. Instances bring their colour in the attribute aTint (rgb, a: how hot).
 */
export function clay({ faces = null, skinned = false, roughness = 0.74, side = T.FrontSide } = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness, metalness: 0, side });
  const u = { uTint: { value: new T.Vector4(1, 1, 1, 0) }, uFlash: { value: new T.Vector4(1, 1, 1, 0) }, uWet: { value: 0 }, uCell: { value: new T.Vector2() }, uFaces: { value: faces } };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, CLAY, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aMask; varying vec4 vMask; varying vec4 vTint;
        #ifdef USE_INSTANCING
          attribute vec4 aTint;
        #else
          uniform vec4 uTint;
        #endif
        ${faces ? 'attribute vec2 aFace; varying vec2 vFace;' : ''}`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        vMask = aMask;
        #ifdef USE_INSTANCING
          vTint = aTint;
        #else
          vTint = uTint;
        #endif
        ${faces ? 'vFace = aFace;' : ''}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec4 vMask; varying vec4 vTint; uniform vec4 uFlash; uniform float uWet, uRim, uGlow; uniform vec3 uSky;
        ${faces ? 'uniform sampler2D uFaces; uniform vec2 uCell; varying vec2 vFace;' : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= mix(vec3(1.0), vTint.rgb, vMask.x);
        ${faces ? `{
          vec2 q = clamp(vFace, 0.004, 0.996);
          vec4 face = texture2D(uFaces, (uCell + q) * 0.25);
          face *= step(0.0, vFace.x) * step(vFace.x, 1.0) * step(0.0, vFace.y) * step(vFace.y, 1.0);
          diffuseColor.rgb = diffuseColor.rgb * (1.0 - face.a) + face.rgb;
        }` : ''}
        diffuseColor.rgb *= 1.0 - 0.42 * uWet * vMask.w;
        diffuseColor.rgb = mix(diffuseColor.rgb, vTint.rgb, vTint.a * 0.8);
        diffuseColor.rgb = mix(diffuseColor.rgb, uFlash.rgb, uFlash.a);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.2, max(vMask.z, uWet * 0.75 * vMask.w));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * (vMask.y * uGlow + vTint.a * 0.55 + uFlash.a * 0.5);`)
      .replace('#include <opaque_fragment>', `{
          float edge = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6);
          edge *= smoothstep(-0.5, 0.8, dot(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
          outgoingLight += mix(uSky, diffuseColor.rgb * 1.6, 0.55) * edge * uRim;
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'mosslight-clay' + (faces ? 'F' : '') + (skinned ? 'S' : '');
  return m;
}
