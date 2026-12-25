// Colours, matrices, material codes and the mesh builder every model is made with.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { BufferGeometry, Euler, Float32BufferAttribute, Matrix4, Quaternion, Uint8BufferAttribute, Vector3 } from 'three';

export function shadeColor(t, e) {
  return (
    (Math.min(255, Math.max(0, (t >> 16) * e)) << 16) |
    (Math.min(255, Math.max(0, ((t >> 8) & 255) * e)) << 8) |
    Math.min(255, Math.max(0, (t & 255) * e))
  );
}

export function mixColor(t, e, n) {
  return (
    (mix(t >> 16, e >> 16, n) << 16) |
    (mix((t >> 8) & 255, (e >> 8) & 255, n) << 8) |
    mix(t & 255, e & 255, n)
  );
}

export function place(t = 0, e = 0, n = 0, i = 0, r = 0, a = 0, s = 1, o = s, l = s) {
  return new Matrix4().compose(tmpPoint.set(t, e, n), tmpTurn.setFromEuler(tmpEuler.set(r, i, a, 'YXZ')), tmpScale.set(s, o, l));
}

export function placeIn(t, ...e) {
  return place(...e).premultiply(t);
}

export function placeBetween(t, e) {
  let n = new Vector3(e[0] - t[0], e[1] - t[1], e[2] - t[2]),
    i = n.length(),
    r = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), n.normalize());
  return new Matrix4().compose(
    tmpPoint.set((t[0] + e[0]) * 0.5, (t[1] + e[1]) * 0.5, (t[2] + e[2]) * 0.5),
    r,
    tmpScale.set(1, i, 1),
  );
}

export const STONE = 0;
export const WOOD = 1;
export const METAL = 2;
export const BRASS = 3;
export const CLOTH = 4;
export const SNOW_CAP = 7;
export const GLOW = 8;
export const FLAME = 9;
export const WATER = 10;
export const SKIN = 11;
export const TILE = 12;
export const GROUND = 13;
export const CAPE = 15;
export const FEATHER = 17;
export const FLAG = 18;
export const LEATHER = 19;
export const FACE = 20;
export const EMBER = 21;
export const NEEDLES = 22;
export const NEEDLES_SNOW = 23;
export const LEAVES = 24;
export const LEAVES_AUTUMN = 25;
export const GRASS = 26;
export const GRASS_DRY = 27;
export const GRASS_FLOWER = 28;
export const PI = Math.PI;
export const TAU = PI * 2;
export const mix = (t, e, n) => t + (e - t) * n;
export const tmpPoint = new Vector3();
export const tmpScale = new Vector3();
export const tmpEuler = new Euler();
export const tmpTurn = new Quaternion();
export const tmpA = new Vector3();
export const tmpB = new Vector3();
export const tmpC = new Vector3();
export const tmpD = new Vector3();
export const tmpNormal = new Vector3();
export const tmpDirection = new Vector3();
export const IDENTITY = new Matrix4();
export class MeshBuilder {
  vertices = [];
  normals = [];
  colors = [];
  order = [];
  cutouts = [];
  matrix = IDENTITY;
  surface = STONE;
  get count() {
    return (this.order.length + this.cutouts.length) / 3;
  }
  at(e, n) {
    let i = this.matrix;
    ((this.matrix = e.premultiply(i)), n(), (this.matrix = i));
  }
  atPoint(e, n, i, r, a, s = 1) {
    this.at(place(e, n, i, r, 0, 0, s), a);
  }
  point(e, n, i) {
    return tmpPoint.set(e, n, i).applyMatrix4(this.matrix).toArray();
  }
  get vertexStart() {
    return this.vertices.length;
  }
  soften(e, n, i, r, a, s, o, l) {
    let [d, c, h] = this.point(n, i, r),
      u = Math.max(a, s, o),
      f = Math.max(a, u * 0.29),
      g = Math.max(s, u * 0.29),
      b = Math.max(o, u * 0.29);
    for (let p = e; p < this.vertices.length; p += 3) {
      (tmpDirection
        .set(
          (this.vertices[p] - d) / f,
          (this.vertices[p + 1] - c) / g,
          (this.vertices[p + 2] - h) / b,
        )
        .normalize(),
        tmpNormal.fromArray(this.normals, p));
      let m = tmpNormal.dot(tmpDirection);
      m < 0.01 ||
        tmpNormal
          .lerp(tmpDirection, l * Math.min(1, m * 3.6))
          .normalize()
          .toArray(this.normals, p);
    }
  }
  vertex(e, n, i, r) {
    (this.vertices.push(e.x, e.y, e.z),
      this.normals.push(n.x, n.y, n.z),
      this.colors.push(i >> 16, (i >> 8) & 255, i & 255, r));
  }
  face(e, n, i, r, a, s = this.surface, o) {
    (tmpA.fromArray(e).applyMatrix4(this.matrix),
      tmpB.fromArray(n).applyMatrix4(this.matrix),
      tmpC.fromArray(i).applyMatrix4(this.matrix),
      o
        ? tmpNormal.fromArray(o).transformDirection(this.matrix)
        : tmpNormal.subVectors(tmpB, tmpA).cross(tmpDirection.subVectors(tmpC, tmpA)).normalize());
    let l = this.vertices.length / 3;
    (this.vertex(tmpA, tmpNormal, a, s),
      this.vertex(tmpB, tmpNormal, a, s),
      this.vertex(tmpC, tmpNormal, a, s),
      this.order.push(l, l + 1, l + 2),
      r &&
        (tmpD.fromArray(r).applyMatrix4(this.matrix),
        this.vertex(tmpD, tmpNormal, a, s),
        this.order.push(l, l + 2, l + 3)));
  }
  frond(e, n, i, r, a, s, o, l = 0, d = 1, c = 0, h = 1) {
    let u = this.colors.length;
    this.face(e, n, i, r, 0, s, a);
    let f = this.order.length - 6;
    for (let g = f; g < this.order.length; g++) this.cutouts.push(this.order[g]);
    this.order.length = f;
    for (let [g, b, p] of [
      [0, l, c],
      [1, l, h],
      [2, d, h],
      [3, d, c],
    ])
      ((this.colors[u + g * 4] = Math.round(b * 255)),
        (this.colors[u + g * 4 + 1] = Math.round(p * 255)),
        (this.colors[u + g * 4 + 2] = Math.round(Math.min(255, o * 185))));
  }
  fabric(e, n, i, r, a, s, o, l, d) {
    let c = this.colors.length;
    this.face(e, n, i, r, 0, FLAG);
    for (let [h, u, f] of [
      [0, a, o],
      [1, a, l],
      [2, s, l],
      [3, s, o],
    ])
      ((this.colors[c + h * 4] = Math.round(u * 255)),
        (this.colors[c + h * 4 + 1] = Math.round(f * 255)),
        (this.colors[c + h * 4 + 2] = d >> 16));
  }
  tri(e, n, i, r, a = this.surface, s) {
    this.face(e, n, i, null, r, a, s);
  }
  cap(e, n, i = this.surface, r = !0) {
    for (let a = 1; a < e.length - 1; a++)
      this.tri(e[0], e[r ? a + 1 : a], e[r ? a : a + 1], n, i);
  }
  connect(e, n, i, r = this.surface) {
    for (let a = 0; a < e.length; a++) {
      let s = (a + 1) % e.length;
      n[a] === n[s] ? this.tri(e[a], n[a], e[s], i, r) : this.face(e[a], n[a], n[s], e[s], i, r);
    }
  }
  sculpt(e, n, i, r = 12, a, s = 3) {
    let o = [],
      l = this.vertices.length / 3;
    for (let [c, [h, u, f, g = 0, b = 0]] of e.entries()) {
      let p = [];
      for (let m = 0; m < r; m++) {
        let M = (TAU * m) / r,
          x = [g + u * Math.cos(M), h, b + f * Math.sin(M)];
        (a && a(x, M, c), p.push(new Vector3(...x).applyMatrix4(this.matrix)));
      }
      if ((o.push(p), (c === 0 && s & 1) || (c === e.length - 1 && s & 2))) {
        (tmpNormal.subVectors(p[2], p[0]).cross(tmpDirection.subVectors(p[1], p[0])).normalize(),
          c || tmpNormal.negate());
        for (let M of p) this.vertex(M, tmpNormal, shadeColor(n, e[c][5] ?? 1), i);
        let m = this.vertices.length / 3 - r;
        for (let M = 1; M < r - 1; M++)
          this.order.push(m, m + (c ? M + 1 : M), m + (c ? M : M + 1));
      }
    }
    let d = l + (s & 1 ? r : 0) + (s & 2 ? r : 0);
    for (let c = 0; c < o.length; c++) {
      let h = o[c],
        u = o[Math.min(o.length - 1, c + 1)],
        f = o[Math.max(0, c - 1)],
        g = shadeColor(n, e[c][5] ?? 1);
      for (let b = 0; b < r; b++) {
        let p = (b + 1) % r,
          m = (b + r - 1) % r;
        if (
          (tmpNormal.subVectors(u[b], f[b]).cross(tmpDirection.subVectors(h[p], h[m])).normalize(),
          this.vertex(h[b], tmpNormal, g, i),
          c === 0)
        )
          continue;
        let M = d + c * r;
        this.order.push(M + b - r, M + b, M + p, M + b - r, M + p, M + p - r);
      }
    }
  }
  round(e, n, i, r, a, s, o, l = SKIN, d = 10, c = 6) {
    let h = [];
    for (let u = 0; u <= c; u++) {
      let f = (u / c - 0.5) * 3.04;
      h.push([n + a * Math.sin(f), r * Math.cos(f), s * Math.cos(f), e, i]);
    }
    this.sculpt(h, o, l, d);
  }
  loft(e, n, i, r, a = STONE, s = 8, o = 0, l = 3) {
    let d;
    for (let c = 0; c < i.length; c++) {
      let [h, u, f, g = 0, b = 0] = i[c],
        p = [],
        m = [e + g, h, n + b];
      for (let M = 0; M < s; M++) {
        let x = (M * TAU) / s + o;
        p.push(u === 0 && f === 0 ? m : [e + g + u * Math.cos(x), h, n + b + f * Math.sin(x)]);
      }
      (d ? this.connect(d, p, r, a) : l & 1 && this.cap(p, r, a, !1),
        c === i.length - 1 && l & 2 && u * f && this.cap(p, r, a),
        (d = p));
    }
  }
  cone(e, n, i, r, a, s, o, l = STONE, d = 8, c = 3) {
    this.loft(
      e,
      i,
      [
        [n, r, r],
        [n + a, s, s],
      ],
      o,
      l,
      d,
      0,
      c,
    );
  }
  oval(e, n, i, r, a, s, o, l = STONE, d = 9) {
    this.loft(
      e,
      i,
      [
        [-0.96, 0.32],
        [-0.49, 0.88],
        [0.18, 1],
        [0.75, 0.7],
        [1, 0.21],
      ].map(([c, h]) => [n + a * c, h * r, h * s]),
      o,
      l,
      d,
    );
  }
  hewn(e, n, i, r, a, s, o, l) {
    let d = this.point(e, n, i),
      c = ((d[0] * 3779 + d[1] * 37199 + d[2] * 9277 + r * 569 + s * 113) | 0) ^ 95817,
      h = () => ((c = (Math.imul(c, 1664525) + 1013904223) | 0), (c >>> 0) / 4294967296),
      u = r * 0.5,
      f = s * 0.5,
      g = a * 0.5,
      b = n + g,
      p = n - g,
      m = this.vertexStart,
      M = Math.min(u * 0.285, f * 0.285, g * 0.49, l * 1.24),
      x = [],
      v = [],
      T = [],
      A = [];
    for (let [_, E] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      let L = h() < 0.194,
        y = L ? 2.34 + h() * 1.77 : 0.49 + h() * 1.12,
        R = Math.min(u * 0.63, M * (y + 0.58 * h())),
        C = Math.min(f * 0.62, M * (y + 0.49 * h()));
      for (let $ = 0; $ < 2; $++) {
        let j = (_ === E) == ($ === 1),
          Q = j ? R : 0,
          N = j ? 0 : C,
          z = M * (0.31 + h() * 0.54),
          J = M * (L ? 1.34 + h() * 0.58 : 0.37 + h() * 0.65);
        (x.push([e + _ * (u - Q - z), p, i + E * (f - N - z)]),
          v.push([e + _ * (u - Q), p + z, i + E * (f - N)]),
          T.push([e + _ * (u - Q - h() * 0.13), b - J, i + E * (f - N - h() * 0.13)]),
          A.push([e + _ * (u - Q - J * 0.739), b, i + E * (f - N - J * 0.739)]));
      }
    }
    (this.cap(x, shadeColor(o, 0.61), STONE, !1),
      this.connect(x, v, shadeColor(o, 0.69), STONE),
      this.connect(v, T, shadeColor(o, 0.948), STONE),
      this.connect(T, A, shadeColor(o, 1.09), STONE),
      this.cap(A, o, STONE),
      this.soften(m, e, n, i, u, g, f, 0.27));
  }
  block(e, n, i, r, a, s, o, l = STONE, d = 0) {
    if (l === STONE && d > 0.19 && r > 5 && a > 2.71 && s > 4)
      return this.hewn(e, n, i, r, a, s, o, d);
    let c = r * 0.5,
      h = s * 0.5,
      u = a * 0.5,
      f = Math.min(d * 1.23, c * 0.64, h * 0.64, u * 0.82),
      g = (m, M, x, v) =>
        v
          ? [
              [e - m + v, M, i - x],
              [e + m - v, M, i - x],
              [e + m, M, i - x + v],
              [e + m, M, i + x - v],
              [e + m - v, M, i + x],
              [e - m + v, M, i + x],
              [e - m, M, i + x - v],
              [e - m, M, i - x + v],
            ]
          : [
              [e - m, M, i - x],
              [e + m, M, i - x],
              [e + m, M, i + x],
              [e - m, M, i + x],
            ],
      b = g(c, n - u, h, f),
      p = g(c, n + u - f, h, f);
    if ((this.cap(b, o, l, !1), this.connect(b, p, o, l), f)) {
      let m = g(c - f * 0.8, n + u, h - f * 0.8, f * 0.48);
      (this.connect(p, m, shadeColor(o, 1.05), l), this.cap(m, o, l));
    } else this.cap(p, o, l);
  }
  timber(e, n, i, r, a, s = WOOD) {
    this.at(placeBetween(e, n), () => this.block(0, 0, 0, i, 1, r, a, s));
  }
  rod(e, n, i, r, a = WOOD, s = i, o = 6) {
    this.at(placeBetween(e, n), () => this.cone(0, -0.5, 0, i, 1, s, r, a, o));
  }
  done() {
    let e = new BufferGeometry();
    return (
      e.setAttribute('position', new Float32BufferAttribute(this.vertices, 3)),
      e.setAttribute('normal', new Float32BufferAttribute(this.normals, 3)),
      e.setAttribute('paint', new Uint8BufferAttribute(this.colors, 4, !0)),
      this.cutouts.length
        ? (this.order.length && e.addGroup(0, this.order.length, 0),
          e.addGroup(this.order.length, this.cutouts.length, 1),
          e.setIndex(this.order.concat(this.cutouts)),
          (this.cutouts = []))
        : e.setIndex(this.order),
      e.computeBoundingSphere(),
      (this.vertices = []),
      (this.colors = []),
      (this.order = []),
      (this.normals = []),
      e
    );
  }
}

export function mixPoint(t, e, n) {
  return [mix(t[0], e[0], n), mix(t[1], e[1], n), mix(t[2], e[2], n)];
}
