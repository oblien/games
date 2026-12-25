// Geometry kit of the lab: machines, walls and plants are written as short recipes and land in four merged meshes per room
// (solid, ink lines, light, glass). Everything is plain arrays until bake(), so it runs and is tested in Node. Owner: world.
//
// Conventions: metres, x east, y up, z south. A recipe draws with its front to +z. `y` is always the bottom of a shape.
// Moving things are parts: k.part(x, y, z, draw, animate). Their vertices carry a part number, the shader moves them, so a room stays one draw call.
import * as THREE from 'three';

export const PARTS = 30; // moving parts per room, part 0 stands still
export const AREAS = 26; // rooms + halls + outside
export const OUTSIDE = AREAS - 1;
/** What a surface shows. Numbers are read by the shader in light.js. */
export const KIND = { plain: 0, lamp: 1, window: 2, radar: 3, wave: 4, bars: 5, bubbles: 6, pulse: 7, text: 8, alarm: 9, eye: 10, lava: 11, scan: 12, cameras: 13, blink: 14, reef: 15, status: 16, leaf: 17, ink: 31 };

const TAU = Math.PI * 2;
// The camera never turns: triangles that no camera position can see are left out, ink hulls keep only what can be behind a silhouette.
const VIEWS = [[-0.62, 0.4, 0.86], [0.62, 0.4, 0.86], [-0.5, 0.95, 0.3], [0.5, 0.95, 0.3], [0, 0.35, 0.94], [0, 0.98, 0.2]];
const hexes = new Map();
/** '#rrggbb' to sRGB 0..1 */
export function rgb(hex) {
  let c = hexes.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1), 16);
    hexes.set(hex, (c = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]));
  }
  return c;
}
export function mixHex(a, b, t) {
  const p = rgb(a), q = rgb(b);
  return '#' + [0, 1, 2].map((i) => Math.round((p[i] + (q[i] - p[i]) * t) * 255).toString(16).padStart(2, '0')).join('');
}

/** Growing vertex lists of one mesh. */
class Soup {
  p = [];
  n = [];
  c = [];
  i = [];
  u = [];
  t = [];
  get count() {
    return this.p.length / 3;
  }
  get triangles() {
    return this.t.length / 3;
  }
}

export class Kit {
  solid = new Soup();
  ink = new Soup();
  glow = new Soup();
  glass = new Soup();
  /** Lamps for the light buffer: { x, z, r, color, power, clip:[x0,z0,x1,z1]|null, area, flick } */
  lamps = [];
  /** Moving parts: { x, y, z, rx, ry, rz, sx, sy, sz, animate, area } index 0 = still */
  parts = [null];
  /** Footprints for the soft shadow on the floor: [x, z, half w, half d] */
  feet = [];
  /** Decals on the floor: { x, z, w, h, turn, cell, color, alpha } */
  marks = [];
  area = OUTSIDE;
  clip = null;
  #m = new THREE.Matrix4();
  #stack = [];
  #part = 0;
  #ink = true;

  // ---- place ----
  /** Everything drawn in fn stands at x, y, z, turned by ry around the upright axis. */
  at(x, y, z, ry, fn, s = 1) {
    this.#stack.push(this.#m.clone());
    this.#m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s)));
    fn(this);
    this.#m = this.#stack.pop();
    return this;
  }
  /** Same with a free rotation. */
  turn(x, y, z, [rx, ry, rz], fn, s = 1) {
    this.#stack.push(this.#m.clone());
    this.#m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(s, s, s)));
    fn(this);
    this.#m = this.#stack.pop();
    return this;
  }
  /** World position of a local point. */
  world(x, y, z) {
    const v = new THREE.Vector3(x, y, z).applyMatrix4(this.#m);
    return [v.x, v.y, v.z];
  }
  /**
   * A moving part. draw(k) works in the part's own space, animate(part, time, level) changes x..sz every frame while the room is on screen.
   * Falls back to a still shape when a room has too many.
   */
  part(x, y, z, draw, animate = null, extra = {}) {
    const [wx, wy, wz] = this.world(x, y, z), e = this.#m.elements, turned = Math.atan2(-e[2], e[0]);
    const part = { x: wx, y: wy, z: wz, rx: 0, ry: turned, rz: 0, sx: 1, sy: 1, sz: 1, bx: wx, by: wy, bz: wz, turn: turned, animate, area: this.area, seed: (wx * 7.3 + wz * 3.1) % 6.28, ...extra };
    if (this.parts.length >= PARTS) return this.at(x, y, z, 0, draw), part;
    const before = [this.#m, this.#part];
    this.#m = new THREE.Matrix4();
    this.#part = this.parts.length;
    this.parts.push(part);
    draw(this);
    [this.#m, this.#part] = before;
    return part;
  }
  /** Shapes without ink lines. */
  soft(fn) {
    const was = this.#ink;
    this.#ink = false;
    fn(this);
    this.#ink = was;
    return this;
  }

  // ---- raw ----
  /**
   * @param {Soup} soup @param {number[]} pos x,y,z.. @param {number[]} nor @param {(k:number, y:number) => number[]} tint rgb per vertex @param {number[]} tri
   * keep: 1 = drop what the camera never sees, -1 = keep only what can face away (ink), 0 = keep all
   */
  #emit(soup, pos, nor, tint, tri, { uv = null, e = 0, kind = 0, extra = 0, keep = 1 } = {}) {
    const m = this.#m.elements, base = soup.count, n = pos.length / 3;
    const flip = this.#m.determinant() < 0;
    for (let k = 0; k < n; k++) {
      const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2], a = nor[k * 3], b = nor[k * 3 + 1], c = nor[k * 3 + 2];
      soup.p.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
      const nx = m[0] * a + m[4] * b + m[8] * c, ny = m[1] * a + m[5] * b + m[9] * c, nz = m[2] * a + m[6] * b + m[10] * c, l = Math.hypot(nx, ny, nz) || 1;
      soup.n.push(nx / l, ny / l, nz / l);
      const q = tint(k, y);
      soup.c.push(q[0], q[1], q[2], e);
      soup.i.push(this.area, this.#part, kind, extra);
      soup.u.push(uv ? uv[k * 2] : 0, uv ? uv[k * 2 + 1] : 0);
    }
    const still = this.#part === 0 && keep;
    for (let k = 0; k < tri.length; k += 3) {
      const a = base + tri[k], b = base + tri[k + (flip ? 2 : 1)], c = base + tri[k + (flip ? 1 : 2)];
      if (still) {
        const P = soup.p, ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2];
        const ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, vx = P[c * 3] - ax, vy = P[c * 3 + 1] - ay, vz = P[c * 3 + 2] - az;
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        let any = false;
        for (const v of VIEWS) if ((nx * v[0] + ny * v[1] + nz * v[2]) * keep > 0) any = true;
        if (!any) continue;
      }
      soup.t.push(a, b, c);
    }
  }
  #foot(x, y, z, hw, hd) {
    if (this.#part) return;
    const [wx, wy, wz] = this.world(x, y, z);
    if (wy > 0.35 || wy < -0.3) return;
    const e = this.#m.elements, c = Math.abs(e[0]), s = Math.abs(e[2]);
    this.feet.push([wx, wz, hw * c + hd * s, hw * s + hd * c]);
  }
  #shade(color, low, y0, h) {
    const c = rgb(color);
    if (low >= 1 || !h) return () => c;
    const dark = [c[0] * low, c[1] * low, c[2] * (low + (1 - low) * 0.25)];
    return (_, y) => {
      const t = Math.max(0, Math.min(1, (y - y0) / h));
      return [dark[0] + (c[0] - dark[0]) * t, dark[1] + (c[1] - dark[1]) * t, dark[2] + (c[2] - dark[2]) * t];
    };
  }

  // ---- shapes ----
  /** Box with rounded edges. x, z = centre, y = bottom. o: r edge, e glow, kind, low = brightness at the bottom, ink false, foot false */
  box(w, h, d, x, y, z, color, o = {}) {
    const { r = Math.min(0.05, w * 0.2, h * 0.2, d * 0.2), e = 0, kind = e ? KIND.lamp : 0, low = 0.74, ink = this.#ink, foot = true, extra = 0 } = o;
    const X = w / 2, Y = h / 2, Z = d / 2, cy = y + Y, pos = [], nor = [], tri = [];
    // 24 corners: each belongs to one face and is pulled in along the two other axes. Bevels join them, so light runs softly over the edges.
    const id = {};
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1])
      for (let axis = 0; axis < 3; axis++) {
        id[[sx, sy, sz, axis]] = pos.length / 3;
        pos.push(x + sx * (X - (axis === 0 ? 0 : r)), cy + sy * (Y - (axis === 1 ? 0 : r)), z + sz * (Z - (axis === 2 ? 0 : r)));
        nor.push(axis === 0 ? sx : 0, axis === 1 ? sy : 0, axis === 2 ? sz : 0);
      }
    const quad = (a, b, c, d2, out) => {
      const P = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], [p, q, s] = [P(a), P(b), P(c)];
      const u = q.map((v, i) => v - p[i]), v = s.map((t, i) => t - p[i]);
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const ok = n[0] * out[0] + n[1] * out[1] + n[2] * out[2] >= 0;
      if (d2 === undefined) return tri.push(a, ...(ok ? [b, c] : [c, b]));
      ok ? tri.push(a, b, c, a, c, d2) : tri.push(a, c, b, a, d2, c);
    };
    for (let axis = 0; axis < 3; axis++)
      for (const s of [-1, 1]) {
        const v = (p, q) => {
          const k = [0, 0, 0];
          k[axis] = s;
          k[(axis + 1) % 3] = p;
          k[(axis + 2) % 3] = q;
          return id[[...k, axis]];
        };
        const out = [0, 0, 0];
        out[axis] = s;
        quad(v(-1, -1), v(1, -1), v(1, 1), v(-1, 1), out);
      }
    if (r > 0.004) {
      for (let axis = 0; axis < 3; axis++)
        for (const p of [-1, 1]) for (const q of [-1, 1]) {
          const u = (axis + 1) % 3, w2 = (axis + 2) % 3, k = (s, face) => {
            const c = [0, 0, 0];
            c[axis] = s;
            c[u] = p;
            c[w2] = q;
            return id[[...c, face]];
          };
          const out = [0, 0, 0];
          out[u] = p;
          out[w2] = q;
          quad(k(-1, u), k(1, u), k(1, w2), k(-1, w2), out);
        }
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) quad(id[[sx, sy, sz, 0]], id[[sx, sy, sz, 1]], id[[sx, sy, sz, 2]], undefined, [sx, sy, sz]);
    }
    this.#emit(this.solid, pos, nor, this.#shade(color, e ? 1 : low, y, h), tri, { e, kind, extra });
    if (ink) this.#hullBox(X - r * 0.35, Y - r * 0.35, Z - r * 0.35, x, cy, z);
    if (foot) this.#foot(x, y, z, X, Z);
    return this;
  }
  #hullBox(X, Y, Z, x, y, z) {
    const pos = [], nor = [], k = 1 / Math.sqrt(3);
    for (let i = 0; i < 8; i++) {
      const s = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1];
      pos.push(x + s[0] * X, y + s[1] * Y, z + s[2] * Z);
      nor.push(s[0] * k, s[1] * k, s[2] * k);
    }
    this.#emit(this.ink, pos, nor, () => [0, 0, 0], [0, 4, 6, 0, 6, 2, 1, 3, 7, 1, 7, 5, 0, 1, 5, 0, 5, 4, 2, 6, 7, 2, 7, 3, 0, 2, 3, 0, 3, 1, 4, 5, 7, 4, 7, 6], { keep: -1 });
  }
  /**
   * Turned shape. profile = [[radius, y], ...] from bottom to top. n sides, arc 0..1 of the full circle.
   * o: e, kind, low, ink, smooth (degrees), uv true maps u around and v up, sx / sz stretch
   */
  lathe(profile, x, y, z, color, o = {}) {
    const { n = 14, e = 0, kind = e ? KIND.lamp : 0, low = 0.74, ink = this.#ink, smooth = 58, sx = 1, sz = 1, foot = true, extra = 0, soup = this.solid, start = 0 } = o;
    const pos = [], nor = [], uv = [], tri = [], hp = [], hn = [], ht = [], count = profile.length;
    const seg = [];
    for (let k = 0; k + 1 < count; k++) {
      const dr = profile[k + 1][0] - profile[k][0], dy = profile[k + 1][1] - profile[k][1], l = Math.hypot(dr, dy) || 1;
      seg.push([dy / l, -dr / l]);
    }
    const blend = (a, b) => {
      if (!a || !b) return a ?? b;
      if (a[0] * b[0] + a[1] * b[1] < Math.cos((smooth * Math.PI) / 180)) return null;
      const s = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...s) || 1;
      return [s[0] / l, s[1] / l];
    };
    const top = profile.reduce((v, p) => Math.max(v, p[1]), -9), bottom = profile.reduce((v, p) => Math.min(v, p[1]), 9);
    for (let k = 0; k < seg.length; k++) {
      const a = profile[k], b = profile[k + 1], na = blend(seg[k - 1], seg[k]) ?? seg[k], nb = blend(seg[k], seg[k + 1]) ?? seg[k], base = pos.length / 3;
      for (let j = 0; j <= n; j++) {
        const t = start + (j / n) * TAU, c = Math.cos(t), s = Math.sin(t);
        for (const [p, m] of [[a, na], [b, nb]]) {
          pos.push(x + c * p[0] * sx, y + p[1], z + s * p[0] * sz);
          nor.push((c * m[0]) / sx, m[1], (s * m[0]) / sz);
          uv.push(j / n, (p[1] - bottom) / (top - bottom || 1));
        }
      }
      for (let j = 0; j < n; j++) {
        const q = base + j * 2;
        if (b[0] > 1e-4) tri.push(q, q + 1, q + 3);
        if (a[0] > 1e-4) tri.push(q, q + 3, q + 2);
      }
    }
    this.#emit(soup, pos, nor, this.#shade(color, e ? 1 : low, y + bottom, top - bottom), tri, { uv, e, kind, extra });
    if (ink) {
      for (let k = 0; k < count; k++) {
        const a = seg[k - 1] ?? seg[k], b = seg[k] ?? seg[k - 1], m = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...m) || 1;
        for (let j = 0; j < n; j++) {
          const t = start + (j / n) * TAU, c = Math.cos(t), s = Math.sin(t);
          hp.push(x + c * profile[k][0] * sx, y + profile[k][1], z + s * profile[k][0] * sz);
          hn.push((c * m[0]) / l, m[1] / l, (s * m[0]) / l);
        }
      }
      for (let k = 0; k + 1 < count; k++) for (let j = 0; j < n; j++) {
        const a = k * n + j, b = k * n + ((j + 1) % n);
        ht.push(a, a + n, b + n, a, b + n, b);
      }
      this.#emit(this.ink, hp, hn, () => [0, 0, 0], ht, { keep: -1 });
    }
    if (foot && !this.#part) {
      const r = profile.reduce((v, p) => (p[1] - bottom < 0.4 ? Math.max(v, p[0]) : v), 0);
      this.#foot(x, y + bottom, z, r * sx * 0.92, r * sz * 0.92);
    }
    return this;
  }
  /** Upright drum. r1 radius on top, b rounding of the rim. */
  drum(r, h, x, y, z, color, o = {}) {
    const { r1 = r, b = Math.min(0.05, h * 0.25, r1 * 0.4) } = o;
    return this.lathe([[r, 0], [r1, h - b], [r1 - b, h], [0, h]], x, y, z, color, o);
  }
  ball(rx, ry, rz, x, y, z, color, o = {}) {
    const m = o.m ?? 7, from = o.from ?? 0, profile = [];
    for (let k = 0; k <= m; k++) {
      const a = -Math.PI / 2 + (from + (1 - from) * (k / m)) * Math.PI;
      profile.push([Math.max(0, Math.cos(a)), (Math.sin(a) + 1) * ry]);
    }
    return this.lathe(profile, x, y - 0, z, color, { smooth: 180, low: 0.7, n: 12, ...o, sx: rx, sz: rz, foot: false });
  }
  /** Lying drum along x or z. */
  roll(axis, r, length, x, y, z, color, o = {}) {
    return this.turn(x, y, z, axis === 'x' ? [0, 0, -Math.PI / 2] : [Math.PI / 2, 0, 0], () => this.lathe(o.profile ?? [[0, 0], [r - 0.03, 0], [r, 0.03], [r, length - 0.03], [r - 0.03, length], [0, length]], 0, -length / 2, 0, color, { low: 1, foot: false, ...o }));
  }
  /** Pipe through points. o: n sides, soft corners by `round` metres, closed */
  pipe(points, r, color, o = {}) {
    const { n = 7, round = r * 1.6, ink = this.#ink, e = 0, kind = e ? KIND.lamp : 0, taper = 1, steps = 3, extra = 0, closed = false, soup = this.solid } = o;
    const path = [];
    const V = (p) => new THREE.Vector3(...p);
    if (closed) points.forEach((p) => path.push(V(p)));
    else
      points.forEach((p, i) => {
        const at = V(p), a = points[i - 1], b = points[i + 1];
        if (!a || !b || round <= 0) return path.push(at);
        const d1 = V(a).sub(at), d2 = V(b).sub(at), q = Math.min(round, d1.length() / 2, d2.length() / 2), s = at.clone().add(d1.setLength(q)), t = at.clone().add(d2.setLength(q));
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          path.push(new THREE.Vector3().addScaledVector(s, (1 - u) ** 2).addScaledVector(at, 2 * u * (1 - u)).addScaledVector(t, u * u));
        }
      });
    const pos = [], nor = [], tri = [], uv = [], count = path.length, side = new THREE.Vector3(), up = new THREE.Vector3(), dir = new THREE.Vector3(), last = new THREE.Vector3();
    for (let k = 0; k < count; k++) {
      const prev = closed ? path[(k - 1 + count) % count] : path[Math.max(0, k - 1)], next = closed ? path[(k + 1) % count] : path[Math.min(count - 1, k + 1)];
      dir.copy(next).sub(prev).normalize();
      if (!k) up.set(Math.abs(dir.y) > 0.9 ? 1 : 0, Math.abs(dir.y) > 0.9 ? 0 : 1, 0);
      side.crossVectors(dir, up).normalize();
      if (side.lengthSq() < 0.5) side.set(0, 0, 1);
      up.crossVectors(side, dir).normalize();
      last.copy(up);
      const q = r * (1 + (taper - 1) * (k / (count - 1)));
      for (let j = 0; j < n; j++) {
        const t = (j / n) * TAU, c = Math.cos(t), s = Math.sin(t);
        nor.push(side.x * c + up.x * s, side.y * c + up.y * s, side.z * c + up.z * s);
        pos.push(path[k].x + (side.x * c + up.x * s) * q, path[k].y + (side.y * c + up.y * s) * q, path[k].z + (side.z * c + up.z * s) * q);
        uv.push(j / n, k / (count - 1));
      }
    }
    for (let k = 0; k + (closed ? 0 : 1) < count; k++) for (let j = 0; j < n; j++) {
      const a = k * n + j, b = k * n + ((j + 1) % n), c = ((k + 1) % count) * n + j, d = ((k + 1) % count) * n + ((j + 1) % n);
      tri.push(a, d, b, a, c, d);
    }
    if (!closed) for (const [k, turn] of [[0, 0], [count - 1, 1]]) for (let j = 1; j + 1 < n; j++) tri.push(k * n, k * n + (turn ? j + 1 : j), k * n + (turn ? j : j + 1));
    const c = rgb(color);
    this.#emit(soup, pos, nor, () => c, tri, { e, kind, uv, extra });
    if (ink) this.#emit(this.ink, pos, nor, () => [0, 0, 0], tri, { keep: -1 });
    return this;
  }
  /** Ring. axis = the direction it looks at. */
  ring(R, r, x, y, z, color, o = {}) {
    const { axis = 'y', m = 18, arc = 1, from = 0 } = o, points = [];
    for (let k = 0; k < (arc >= 1 ? m : m + 1); k++) {
      const t = (from + (k / m) * arc) * TAU, c = Math.cos(t) * R, s = Math.sin(t) * R;
      points.push(axis === 'y' ? [x + c, y, z + s] : axis === 'z' ? [x + c, y + s, z] : [x, y + s, z + c]);
    }
    return this.pipe(points, r, color, { n: 6, closed: arc >= 1, round: 0, ...o });
  }
  /** Flat shape from a polygon [[x, z]...] lying at y with thickness h, or standing when o.stand (then z = up). */
  slab(poly, h, x, y, z, color, o = {}) {
    const { grow = 1, low = 0.6, side = color, ink = this.#ink, e = 0, kind = e ? KIND.lamp : 0, stand = false, extra = 0 } = o, n = poly.length, pos = [], nor = [], tri = [], hp = [], hn = [], ht = [];
    const P = (px, py, pz) => (stand ? [x + px, y + pz, z + py] : [x + px, y + py, z + pz]), N = (a, b, c) => (stand ? [a, c, b] : [a, b, c]);
    // Outline as given may run either way round.
    let turn = 0;
    for (let k = 0; k < n; k++) turn += poly[k][0] * poly[(k + 1) % n][1] - poly[(k + 1) % n][0] * poly[k][1];
    const ring = turn > 0 ? [...poly].reverse() : poly;
    ring.forEach((p) => (pos.push(...P(p[0], h, p[1])), nor.push(...N(0, 1, 0))));
    const faces = THREE.ShapeUtils.triangulateShape(ring.map((p) => new THREE.Vector2(...p)), []);
    const fix = (a, b, c, out) => {
      const q = (i) => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), u = q(b).sub(q(a)), v = q(c).sub(q(a));
      u.cross(v).dot(new THREE.Vector3(...out)) >= 0 ? tri.push(a, b, c) : tri.push(a, c, b);
    };
    for (const f of faces) fix(f[0], f[1], f[2], N(0, 1, 0));
    for (let k = 0; k < n; k++) {
      const a = ring[k], b = ring[(k + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, base = pos.length / 3;
      for (const [q, up] of [[a, 1], [b, 1], [b, 0], [a, 0]]) (pos.push(...P(q[0] * (up ? 1 : grow), up ? h : 0, q[1] * (up ? 1 : grow))), nor.push(...N(nx, 0, nz)));
      fix(base, base + 1, base + 2, N(nx, 0, nz));
      fix(base, base + 2, base + 3, N(nx, 0, nz));
    }
    const c = rgb(color), s = rgb(side);
    this.#emit(this.solid, pos, nor, (k) => (k < n || (k - n) % 4 < 2 ? (k < n ? c : s) : [s[0] * low, s[1] * low, s[2] * low]), tri, { e, kind, extra });
    if (ink) {
      ring.forEach((p) => {
        const l = Math.hypot(...p) || 1;
        for (const up of [0, 1]) (hp.push(...P(p[0], up * h, p[1])), hn.push(...N((p[0] / l) * 0.7, up ? 0.7 : -0.7, (p[1] / l) * 0.7)));
      });
      const put = (a, b, c, out) => {
        const q = (i) => new THREE.Vector3(hp[i * 3], hp[i * 3 + 1], hp[i * 3 + 2]), u = q(b).sub(q(a)), v = q(c).sub(q(a));
        u.cross(v).dot(new THREE.Vector3(...out)) >= 0 ? ht.push(a, b, c) : ht.push(a, c, b);
      };
      for (let k = 0; k < n; k++) {
        const a = k * 2, b = ((k + 1) % n) * 2, p = ring[k], q = ring[(k + 1) % n], out = N(-(q[1] - p[1]), 0, q[0] - p[0]);
        put(a, a + 1, b + 1, out);
        put(a, b + 1, b, out);
      }
      for (const f of faces) put(f[0] * 2 + 1, f[1] * 2 + 1, f[2] * 2 + 1, N(0, 1, 0));
      this.#emit(this.ink, hp, hn, () => [0, 0, 0], ht, { keep: 0 });
    }
    return this;
  }
  /** Flat picture facing +z: screens, labels, windows. tilt leans it back. */
  plate(w, h, x, y, z, color, o = {}) {
    const { e = 0, kind = 0, tilt = 0, extra = 0, uv = [0, 0, 1, 0, 1, 1, 0, 1] } = o, c = Math.cos(tilt), s = Math.sin(tilt), pos = [], nor = [];
    for (const [a, b] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]) (pos.push(x + a * w, y + b * h * c, z - b * h * s), nor.push(0, s, c));
    this.#emit(this.solid, pos, nor, () => rgb(color), [0, 1, 2, 0, 2, 3], { uv, e, kind, extra });
    return this;
  }
  /** Picture lying on the ground at height y. */
  tile(w, d, x, y, z, color, o = {}) {
    const { e = 0, kind = 0, extra = 0 } = o;
    this.#emit(this.solid, [x - w / 2, y, z + d / 2, x + w / 2, y, z + d / 2, x + w / 2, y, z - d / 2, x - w / 2, y, z - d / 2], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], () => rgb(color), [0, 1, 2, 0, 2, 3], { uv: [0, 0, 1, 0, 1, 1, 0, 1], e, kind, extra });
    return this;
  }
  /** Leaf or petal: a bent blade from the origin outwards. dir = angle around y, rise = how steep, bend = how much it hangs. */
  leaf(length, width, x, y, z, dir, rise, bend, color, tip = color, o = {}) {
    const { steps = 4, e = 0, kind = e ? KIND.lamp : 0, fold = 0.25 } = o, pos = [], nor = [], tri = [], a = rgb(color), b = rgb(tip), cd = Math.cos(dir), sd = Math.sin(dir);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, ang = rise - bend * t, q = Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.1)) * width * 0.5, len = length * t;
      const out = Math.cos(rise - bend * t * 0.5) * len, up = Math.sin(rise - bend * t * 0.5) * len;
      for (const s of [-1, 0, 1]) {
        pos.push(x + cd * out - sd * s * q, y + up + (s ? fold * q : 0), z + sd * out + cd * s * q);
        nor.push(-cd * Math.sin(ang) - sd * s * 0.4, Math.cos(ang), -sd * Math.sin(ang) + cd * s * 0.4 + 0.2);
      }
    }
    for (let k = 0; k < steps; k++) for (const j of [0, 1]) {
      const p = k * 3 + j;
      tri.push(p, p + 1, p + 4, p, p + 4, p + 3);
    }
    // Both sides: a leaf has no thickness.
    const back = [];
    for (let k = 0; k < tri.length; k += 3) back.push(tri[k], tri[k + 2], tri[k + 1]);
    this.#emit(this.solid, pos, nor, (k) => {
      const t = Math.floor(k / 3) / steps, v = k % 3 === 1 ? 0.86 : 1;
      return [(a[0] + (b[0] - a[0]) * t) * v, (a[1] + (b[1] - a[1]) * t) * v, (a[2] + (b[2] - a[2]) * t) * v];
    }, [...tri, ...back], { e, kind });
    return this;
  }

  // ---- light ----
  /**
   * Additive light. shape 0 soft oval, 1 beam (fades along v), 2 soft bar, 3 window patch in the colour of the sun, 4 hologram.
   * corners = four points, u runs 0..1 from first to second, v from first to fourth.
   */
  light(corners, color, power, shape = 0) {
    const pos = corners.flat(), c = rgb(color);
    this.#emit(this.glow, pos, [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], () => c, [0, 1, 2, 0, 2, 3], { uv: [0, 0, 1, 0, 1, 1, 0, 1], e: Math.min(1, power), kind: shape, keep: 0 });
    return this;
  }
  /** Halo that looks at the camera (which never turns). */
  halo(w, h, x, y, z, color, power) {
    const s = 0.82, c = 0.57;
    return this.light([[x - w / 2, y - (h / 2) * c, z + (h / 2) * s], [x + w / 2, y - (h / 2) * c, z + (h / 2) * s], [x + w / 2, y + (h / 2) * c, z - (h / 2) * s], [x - w / 2, y + (h / 2) * c, z - (h / 2) * s]], color, power, 0);
  }
  /** Light lying on the floor. */
  pool(w, d, x, z, color, power, shape = 0) {
    return this.light([[x - w / 2, 0.018, z + d / 2], [x + w / 2, 0.018, z + d / 2], [x + w / 2, 0.018, z - d / 2], [x - w / 2, 0.018, z - d / 2]], color, power, shape);
  }
  /** Soft coloured disc for the light buffer. */
  disc(x, z, r, color, power, o = {}) {
    const [wx, , wz] = this.world(x, 0, z);
    this.lamps.push({ x: wx, z: wz, r, color, power, clip: this.clip, area: this.area, flick: 0, ...o });
    return this;
  }
  /** Lamp on a wall that looks to +z: glowing strip, halo, reflection on the wet floor, light in the buffer. */
  lamp(w, h, x, y, z, color, o = {}) {
    const { r = 2.4, power = 0.5, wet = true, frame = '#26395c' } = o;
    if (frame) this.box(w + 0.12, h + 0.12, 0.06, x, y - 0.06, z, frame, { foot: false, low: 1, r: 0.02 });
    this.box(w, h, 0.07, x, y, z + 0.03, color, { e: 1, ink: false, foot: false, r: 0.02 });
    this.halo(w + 0.9, h + 1, x, y + h / 2, z + 0.12, color, 0.5);
    if (wet) this.pool(w * 0.9, 1.1 + h, x, z + 0.55 + (y + h / 2) * 0.7, color, 0.34, 2);
    if (r) this.disc(x, z + 0.7, r, color, power);
    return this;
  }
  /** Sheet of glass between four corners. */
  pane(corners, color, power = 0.5, shape = 0) {
    const [a, b, , d] = corners.map((p) => new THREE.Vector3(...p)), n = b.clone().sub(a).cross(d.clone().sub(a)).normalize(), c = rgb(color);
    this.#emit(this.glass, corners.flat(), [...n.toArray(), ...n.toArray(), ...n.toArray(), ...n.toArray()], () => c, [0, 1, 2, 0, 2, 3], { uv: [0, 0, 1, 0, 1, 1, 0, 1], e: Math.min(1, power), kind: shape, keep: 0 });
    return this;
  }
  /** Glass drum with soft reflections. */
  jar(r, h, x, y, z, color, power = 0.5, o = {}) {
    return this.lathe(o.profile ?? [[r, 0], [r, h]], x, y, z, color, { ink: false, foot: false, low: 1, soup: this.glass, n: 14, ...o, e: Math.min(1, power), kind: o.kind ?? 1 });
  }
}

/** Solid shapes and their ink lines in one mesh: the hull is turned inside out, so one draw call shows both. @param {Kit} k */
export function bakeSolid(k) {
  return bake(join([[k.solid, false, 0], [k.ink, true, KIND.ink]]));
}
/** Glass first, light on top. Glass kinds start at 16. @param {Kit} k */
export function bakeClear(k) {
  return bake(join([[k.glass, false, 16], [k.glow, false, 0]]));
}
function join(list) {
  const out = new Soup();
  for (const [s, flip, kind] of list) {
    const base = out.count;
    for (const key of ['p', 'n', 'c', 'u']) for (let i = 0; i < s[key].length; i++) out[key].push(s[key][i]);
    for (let i = 0; i < s.i.length; i += 4) out.i.push(s.i[i], s.i[i + 1], kind === KIND.ink ? kind : s.i[i + 2] + kind, s.i[i + 3]);
    for (let i = 0; i < s.t.length; i += 3) out.t.push(base + s.t[i], base + s.t[i + (flip ? 2 : 1)], base + s.t[i + (flip ? 1 : 2)]);
  }
  return out;
}

/** @param {Soup} s @returns {THREE.BufferGeometry|null} */
export function bake(s) {
  const n = s.count;
  if (!n || !s.t.length) return null;
  const g = new THREE.BufferGeometry(), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4), info = new Uint8Array(n * 4);
  for (let k = 0; k < n; k++) {
    for (let j = 0; j < 3; j++) nor[k * 4 + j] = Math.round(s.n[k * 3 + j] * 127);
    for (let j = 0; j < 4; j++) col[k * 4 + j] = Math.max(0, Math.min(255, Math.round(s.c[k * 4 + j] * 255)));
    for (let j = 0; j < 4; j++) info[k * 4 + j] = s.i[k * 4 + j];
  }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(s.p), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  g.setAttribute('aColor', new THREE.BufferAttribute(col, 4, true));
  g.setAttribute('aInfo', new THREE.BufferAttribute(info, 4, false));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(s.u), 2));
  g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(s.t) : new Uint16Array(s.t), 1));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/** Writes all parts of a room as three rows of an affine matrix each. */
export function packParts(parts, out) {
  out[0] = out[5] = out[10] = 1;
  for (let k = 1; k < parts.length; k++) {
    const p = parts[k], o = k * 12;
    const cx = Math.cos(p.rx), sx = Math.sin(p.rx), cy = Math.cos(p.ry), sy = Math.sin(p.ry), cz = Math.cos(p.rz), sz = Math.sin(p.rz);
    // Y * X * Z, the same order as Euler 'YXZ'.
    out[o] = (cy * cz + sy * sx * sz) * p.sx;
    out[o + 1] = (sy * sx * cz - cy * sz) * p.sy;
    out[o + 2] = sy * cx * p.sz;
    out[o + 3] = p.x;
    out[o + 4] = cx * sz * p.sx;
    out[o + 5] = cx * cz * p.sy;
    out[o + 6] = -sx * p.sz;
    out[o + 7] = p.y;
    out[o + 8] = (cy * sx * sz - sy * cz) * p.sx;
    out[o + 9] = (cy * sx * cz + sy * sz) * p.sy;
    out[o + 10] = cy * cx * p.sz;
    out[o + 11] = p.z;
  }
  return out;
}
