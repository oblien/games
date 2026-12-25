// A small modelling kit for things made in code: every part adds painted triangles, finish() adds normals with crisp
// creases and returns plain arrays. No three.js in here, so models can be tested in Node.
// Units are metres, y is up, +z is the front.

/** What a surface is made of. Travels in the alpha channel of the vertex colour, the hat material reads it. */
export const FX = { PAINT: 0, OWNER: 1, GLOW: 2, METAL: 3, GLASS: 4 };
export const FX_STEPS = 5;

const TAU = Math.PI * 2;
const hex = (c) => (Array.isArray(c) ? c : [1, 3, 5].map((i) => linear(parseInt(c.slice(i, i + 2), 16) / 255)));
const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
/** Shade runs towards a cooler, richer version of the colour, not towards black (the look of the original outfits). */
const paint = (c, k) => (k < 1 ? c.map((v, i) => v * (k + (1 - k) * [0.17, 0.13, 0.24][i])) : c.map((v) => Math.min(1, v * k + 0.03 * (k - 1))));
export const mix = (a, b, t) => { const p = hex(a), q = hex(b); return p.map((v, i) => v + (q[i] - v) * t); };

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Placement: scale, then turn about x, y, z (radians), then move. */
export function place({ at = [0, 0, 0], rot = [0, 0, 0], scale = 1 } = {}) {
  const s = Array.isArray(scale) ? scale : [scale, scale, scale], [cx, cy, cz] = rot.map(Math.cos), [sx, sy, sz] = rot.map(Math.sin);
  return ([x, y, z]) => {
    (x *= s[0]), (y *= s[1]), (z *= s[2]);
    [y, z] = [y * cx - z * sx, y * sx + z * cx];
    [x, z] = [x * cy + z * sy, -x * sy + z * cy];
    [x, y] = [x * cz - y * sz, x * sz + y * cz];
    return [x + at[0], y + at[1], z + at[2]];
  };
}

export class Kit {
  /** @param {number} detail 1: close up, below 1: fewer segments and no small parts (`fine`) */
  constructor(detail = 1) {
    this.detail = detail;
    this.fine = detail >= 1;
    this.tris = [];
  }
  seg(n, least = 4) { return Math.max(least, Math.round(n * this.detail)); }
  tri(a, b, c, color, fx = 0) {
    const [ca, cb, cc] = Array.isArray(color[0]) ? color : [color, color, color];
    this.tris.push({ p: [a, b, c], c: [ca, cb, cc], fx });
  }
  quad(a, b, c, d, color, fx = 0) {
    const [ca, cb, cc, cd] = Array.isArray(color[0]) ? color : [color, color, color, color];
    this.tri(a, b, c, [ca, cb, cc], fx);
    this.tri(a, c, d, [ca, cc, cd], fx);
  }
  /**
   * Turned shape. rows: [radius, height, color?, shade?] from bottom to top, a row without colour keeps the last one.
   * bend(angle, row, point) may move points, from/to cut a slice, square < 1 makes the section boxier.
   */
  lathe(rows, { segs = 14, color = '#ffffff', fx = 0, bend, from = 0, to = TAU, least = 5, ...where } = {}) {
    const n = this.seg(segs, least), put = place(where), full = to - from > TAU - 1e-6;
    let last = hex(color);
    const lines = rows.map(([r, y, c, k = 1]) => {
      if (c) last = hex(c);
      const line = [];
      for (let i = 0; i <= n; i++) {
        const a = from + ((to - from) * (full ? i % n : i)) / n;
        let p = [Math.sin(a) * r, y, Math.cos(a) * r];
        if (bend) p = bend(a, p, r, y) ?? p;
        line.push(put(p));
      }
      return { line, r, c: paint(last, k) };
    });
    for (let j = 1; j < lines.length; j++) {
      const A = lines[j - 1], B = lines[j];
      for (let i = 0; i < n; i++) {
        if (A.r > 1e-5) this.tri(A.line[i], A.line[i + 1], B.line[i + 1], [A.c, A.c, B.c], fx);
        if (B.r > 1e-5) this.tri(A.line[i], B.line[i + 1], B.line[i], [A.c, B.c, B.c], fx);
      }
    }
    return this;
  }
  /** Ellipsoid. shade(y -1..1) */
  ball(rx, ry, rz, { segs = 10, rows = 6, color = '#ffffff', fx = 0, shade = (v) => 0.86 + 0.2 * v, from = 0, to = Math.PI, least, ...where } = {}) {
    const m = this.seg(rows, 3), list = [];
    for (let j = 0; j <= m; j++) {
      const a = to - ((to - from) * j) / m;
      list.push([Math.max(0, Math.sin(a)) < 1e-6 ? 0 : Math.sin(a), Math.cos(a), null, shade(Math.cos(a))]);
    }
    const put = place(where);
    const base = this.tris.length;
    this.lathe(list, { segs, color, fx, least });
    for (const t of this.tris.slice(base)) t.p = t.p.map(([x, y, z]) => put([x * rx, y * ry, z * rz]));
    return this;
  }
  /** A round spot that looks along +z: eyes, holes, seeds. puff: how far the middle stands out. */
  dot(r, { segs = 7, color = '#ffffff', mid, fx = 0, puff = 0.25, least = 5, shade = 1, ...where } = {}) {
    const n = this.seg(segs, least), put = place(where), c = paint(hex(color), shade * 0.94), d = paint(hex(mid ?? color), shade * 1.06), o = put([0, 0, r * puff]);
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU; this.tri(o, put([Math.sin(b) * -r, Math.cos(b) * r, 0]), put([Math.sin(a) * -r, Math.cos(a) * r, 0]), [d, c, c], fx); }
    return this;
  }
  /** Eight triangles: stones, drops, pearls from afar. */
  gem(rx, ry, rz, { color = '#ffffff', fx = 0, ...where } = {}) {
    const put = place(where), c = hex(color), p = [[rx, 0, 0], [0, 0, rz], [-rx, 0, 0], [0, 0, -rz]].map(put), hi = put([0, ry, 0]), lo = put([0, -ry, 0]);
    for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4]; this.tri(a, hi, b, [paint(c, 0.95), paint(c, 1.35), paint(c, 0.95)], fx); this.tri(b, lo, a, [paint(c, 0.95), paint(c, 0.7), paint(c, 0.95)], fx); }
    return this;
  }
  box(w, h, d, { color = '#ffffff', fx = 0, taper = 1, shade = [0.8, 1.08], ...where } = {}) {
    const put = place(where), c = hex(color), x = w / 2, z = d / 2, lo = paint(c, shade[0]), hi = paint(c, shade[1]);
    const p = [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [-x * taper, h, -z * taper], [x * taper, h, -z * taper], [x * taper, h, z * taper], [-x * taper, h, z * taper]].map(put);
    for (const [a, b, cc, dd] of [[1, 0, 4, 5], [2, 1, 5, 6], [3, 2, 6, 7], [0, 3, 7, 4]]) this.quad(p[a], p[b], p[cc], p[dd], [lo, lo, hi, hi], fx);
    this.quad(p[7], p[6], p[5], p[4], paint(c, shade[1] + 0.06), fx);
    this.quad(p[0], p[1], p[2], p[3], paint(c, shade[0] - 0.1), fx);
    return this;
  }
  /** Round rod along points. r: number or (t) => radius. A radius of 0 at the end closes it to a point. */
  tube(points, { r = 0.02, sides = 6, color = '#ffffff', tip, fx = 0, shade = () => 1, least = 3, ...where } = {}) {
    const put = place(where), n = this.seg(sides, least), c0 = hex(color), c1 = tip ? hex(tip) : c0, rings = [];
    let up = [0, 1, 0];
    points.forEach((p, i) => {
      const t = i / (points.length - 1), dir = unit(sub(points[Math.min(points.length - 1, i + 1)], points[Math.max(0, i - 1)]));
      if (Math.abs(dot(dir, up)) > 0.95) up = [0, 0, 1];
      const side = unit(cross(dir, up)), top = cross(side, dir), rad = typeof r === 'function' ? r(t) : r, ring = [];
      up = top;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU;
        ring.push(put(add(add(p, side, Math.cos(a) * rad), top, Math.sin(a) * rad)));
      }
      rings.push({ ring, rad, c: paint(c0.map((v, j) => v + (c1[j] - v) * t), shade(t)) });
    });
    for (let i = 1; i < rings.length; i++) for (let k = 0; k < n; k++) {
      const A = rings[i - 1], B = rings[i], m = (k + 1) % n;
      if (A.rad > 1e-5) this.tri(A.ring[k], B.ring[m], A.ring[m], [A.c, B.c, A.c], fx);
      if (B.rad > 1e-5) this.tri(A.ring[k], B.ring[k], B.ring[m], [A.c, B.c, B.c], fx);
    }
    return this;
  }
  /** Leaf or feather along points: folded along the middle. width(t), side: direction across. */
  leaf(points, { width = 0.05, side = [1, 0, 0], fold = 0.35, color = '#ffffff', tip, fx = 0, edge = 1.12, ...where } = {}) {
    const put = place(where), c0 = hex(color), c1 = tip ? hex(tip) : c0, rows = points.map((p, i) => {
      const t = i / (points.length - 1), w = typeof width === 'function' ? width(t) : width * Math.sin(Math.PI * (0.12 + 0.88 * t)) ** 0.8;
      const dir = unit(sub(points[Math.min(points.length - 1, i + 1)], points[Math.max(0, i - 1)])), across = unit(sub(side, dir.map((v) => v * dot(side, dir)))), out = cross(dir, across);
      const c = c0.map((v, j) => v + (c1[j] - v) * t);
      return { l: put(add(add(p, across, -w), out, fold * w)), m: put(p), r: put(add(add(p, across, w), out, fold * w)), c, w };
    });
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1], b = rows[i], mid = (q) => paint(q.c, 0.74), out = (q) => paint(q.c, edge);
      if (b.w > 1e-4) this.quad(a.l, a.m, b.m, b.l, [out(a), mid(a), mid(b), out(b)], fx), this.quad(a.m, a.r, b.r, b.m, [mid(a), out(a), out(b), mid(b)], fx);
      else this.tri(a.l, a.m, b.m, [out(a), mid(a), out(b)], fx), this.tri(a.m, a.r, b.m, [mid(a), out(a), out(b)], fx);
    }
    return this;
  }
  /** Flat outline (counter-clockwise, x right, y up) with a thickness along z. Must be star shaped around `eye`. */
  plate(outline, depth, { color = '#ffffff', rim, fx = 0, eye = [0, 0], puff = 0, shade = [0.86, 1.1], ...where } = {}) {
    const put = place(where), c = hex(color), edge = hex(rim ?? color), ys = outline.map((p) => p[1]), low = Math.min(...ys), high = Math.max(...ys), n = outline.length;
    const k = (y) => shade[0] + ((shade[1] - shade[0]) * (y - low)) / (high - low || 1);
    for (const s of [1, -1]) for (let i = 0; i < n; i++) {
      const a = outline[i], b = outline[(i + 1) % n], z = (s * depth) / 2, m = put([eye[0], eye[1], z + s * puff]), A = put([a[0], a[1], z]), B = put([b[0], b[1], z]);
      const cols = [paint(c, k(eye[1])), paint(edge, k(a[1])), paint(edge, k(b[1]))];
      if (s > 0) this.tri(m, A, B, cols, fx);
      else this.tri(m, B, A, [cols[0], cols[2], cols[1]], fx);
    }
    if (depth > 0) for (let i = 0; i < n; i++) {
      const a = outline[i], b = outline[(i + 1) % n], z = depth / 2;
      this.quad(put([a[0], a[1], -z]), put([b[0], b[1], -z]), put([b[0], b[1], z]), put([a[0], a[1], z]), paint(edge, 0.82), fx);
    }
    return this;
  }
  /** Ring of quads: at(angle 0..2pi) gives the inner and the outer point. */
  brim(segs, at, { color = '#ffffff', edge, fx = 0, thick = 0.012, least = 8, from = 0, to = TAU, ...where } = {}) {
    const n = this.seg(segs, least), put = place(where), c = hex(color), e = hex(edge ?? color), full = to - from > TAU - 1e-6, pts = [];
    for (let i = 0; i <= n; i++) pts.push(at(from + ((to - from) * (full ? i % n : i)) / n));
    const low = (p) => [p[0], p[1] - thick, p[2]];
    for (let i = 0; i < n; i++) {
      const [a, b] = pts[i], [d, f] = pts[i + 1];
      this.quad(put(a), put(b), put(f), put(d), [paint(c, 0.84), paint(e, 1.1), paint(e, 1.1), paint(c, 0.84)], fx);
      if (thick) this.quad(put(b), put(low(b)), put(low(f)), put(f), paint(e, 0.95), fx);
    }
    return this;
  }
  /** The ribbon in the colour of the owner. Every hat wears one. */
  ribbon(r, y, h = 0.045, { segs = 14, bulge = 0.012, scale, ...where } = {}) {
    return this.lathe([[r, y, null, 0.74], [r + bulge, y + h * 0.55, null, 1.12], [r, y + h, null, 0.94]], { segs, color: '#ffffff', fx: FX.OWNER, scale, ...where });
  }
  /**
   * @returns {{position:Float32Array, normal:Float32Array, color:Uint8Array, index:Uint16Array, triangles:number, height:number, radius:number}}
   *   color: square root of linear rgb, FX / FX_STEPS in alpha
   */
  finish({ crease = 42 } = {}) {
    const limit = Math.cos((crease * Math.PI) / 180), faces = new Map(), tris = [];
    const key = (p) => (Math.round(p[0] * 4000) + 8192) * 268435456 + (Math.round(p[1] * 4000) + 8192) * 16384 + Math.round(p[2] * 4000) + 8192;
    let height = 0, radius = 0;
    for (const t of this.tris) {
      const n = cross(sub(t.p[1], t.p[0]), sub(t.p[2], t.p[0])), size = Math.hypot(n[0], n[1], n[2]);
      if (size < 1e-9) continue;
      t.n = n;
      t.u = [n[0] / size, n[1] / size, n[2] / size];
      t.k = t.p.map(key);
      tris.push(t);
      for (let i = 0; i < 3; i++) {
        const p = t.p[i], at = faces.get(t.k[i]);
        (height = Math.max(height, p[1])), (radius = Math.max(radius, Math.hypot(p[0], p[2])));
        if (at) at.push(t);
        else faces.set(t.k[i], [t]);
      }
    }
    const position = [], normal = [], color = [], index = [], seen = new Map();
    for (const t of tris) for (let i = 0; i < 3; i++) {
      const p = t.p[i], u = t.u;
      let x = 0, y = 0, z = 0;
      for (const f of faces.get(t.k[i])) if (f.u[0] * u[0] + f.u[1] * u[1] + f.u[2] * u[2] > limit) (x += f.n[0]), (y += f.n[1]), (z += f.n[2]);
      const l = Math.hypot(x, y, z) || 1;
      (x /= l), (y /= l), (z /= l);
      // Soft light from above is painted in, so that a hat reads even in flat light. Stored as square roots: finer steps in the dark.
      const k = 0.9 + 0.12 * y + 0.06 * Math.min(1, p[1] / (height || 1)), c = t.fx === FX.GLOW ? t.c[i] : paint(t.c[i], k);
      const r = Math.round(255 * Math.sqrt(Math.min(1, c[0]))), g = Math.round(255 * Math.sqrt(Math.min(1, c[1]))), b = Math.round(255 * Math.sqrt(Math.min(1, c[2]))), e = Math.round((255 * t.fx) / FX_STEPS);
      let list = seen.get(t.k[i]), v = -1;
      if (!list) seen.set(t.k[i], (list = []));
      for (const j of list) if (color[j * 4] === r && color[j * 4 + 1] === g && color[j * 4 + 2] === b && color[j * 4 + 3] === e && normal[j * 3] * x + normal[j * 3 + 1] * y + normal[j * 3 + 2] * z > 0.9995) { v = j; break; }
      if (v < 0) {
        list.push((v = position.length / 3));
        position.push(p[0], p[1], p[2]);
        normal.push(x, y, z);
        color.push(r, g, b, e);
      }
      index.push(v);
    }
    return { position: new Float32Array(position), normal: new Float32Array(normal), color: new Uint8Array(color), index: new Uint16Array(index), triangles: tris.length, height, radius };
  }
}
