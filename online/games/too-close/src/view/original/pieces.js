// Mesh builder and materials for things that can break: boards, sheets, leaves.
// Original picture code. The number above each piece is its line in the captured game.js.
import { Fn, attribute, cameraPosition, clamp, cos, cross, dFdx, dFdy, dot, float, floor, fract, length, max, min, mix, normalGeometry, normalize, positionGeometry, positionView, positionWorld, pow, reflect, screenCoordinate, sign, sin, smoothstep, sqrt, step, texture, texture3D, transformNormalToView, uniform, uniformArray, uv as uv_, varying, vec2, vec3, vec4 } from 'three/tsl';
import { BufferAttribute, BufferGeometry, DataTexture, Euler, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, Matrix4, MeshLambertNodeMaterial, MeshStandardNodeMaterial, NoColorSpace, RGBAFormat, UnsignedByteType, Vector2, Vector3 } from 'three/webgpu';
import { shared, withAir } from './storm.js';
import { ix } from './cars.js';
import { byQuality, reflectedSky } from './ring.js';
import { bake, noise } from './noise.js';
import { BUILD_LAYER, GROUND_LAYER } from './trail.js';
import { buildColor, buildDetail, groundColor } from './tracks.js';

// 10538
var nk = (e, t, n) => {
    let r = cos(n),
      i = sin(n);
    return e
      .mul(r)
      .add(cross(t, e).mul(i))
      .add(t.mul(dot(t, e)).mul(r.oneMinus()));
  };
// 10546
var rk = (e) => normalize(vec3(sin(e.mul(91)), cos(e.mul(57)), sin(e.mul(33).add(1))).add(0.01));
// 10547
var ik = (e, t, n, r, i) => {
    let a = normalize(vec3(t.z, 0, t.x.negate())),
      o = normalize(t.add(vec3(0, 1, 0).mul(r)).add(a.mul(i))),
      s = normalize(cross(vec3(0, 1, 0), o)),
      c = cross(o, s),
      l = cos(n),
      u = sin(n);
    return s
      .mul(e.x.mul(l).sub(e.y.mul(u)))
      .add(c.mul(e.x.mul(u).add(e.y.mul(l))))
      .add(o.mul(e.z));
  };
// 10559
var ak = 0.4;
// 10560
var ok = 64;
// 10561
var sk = Array.from({ length: ok }, () => new Vector2());
// 10562
var ck = uniformArray(sk, `vec2`);
// 10563
var lk = -1;
// 10564
var uk = new Vector2(1e6, 0);
// 10565
var dk = new Vector2();
// 10566
function stepFlight(e) {
  let { x: t, y: n } = shared.foot.value,
    r = ix.value / ak,
    i = Math.floor(r),
    a = Math.hypot(t - uk.x, n - uk.y) > 25;
  if (a) for (let e of sk) e.set(t, n);
  (!a && e > 0 ? dk.set(t - uk.x, n - uk.y).divideScalar(e) : dk.set(0, 0), uk.set(t, n));
  for (let e = Math.max(lk + 1, i - ok + 3); e <= i; e++)
    sk[e % ok]?.set(t + dk.x * (e - r) * ak, n + dk.y * (e - r) * ak);
  (sk[(i + 1) % ok]?.set(t + dk.x * (i + 1 - r) * ak, n + dk.y * (i + 1 - r) * ak), (lk = i));
}
// 10577
var pk = (e) => {
    let t = max(ix.sub(clamp(e, 0, 20)).div(ak), 0),
      n = floor(t),
      r = (e) => ck.element(e.mod(ok).toInt());
    return mix(r(n), r(n.add(1)), fract(t));
  };
// 10583
var mk = (e, t, n, r, i) => {
    let a = float(i).div(float(t).add(7)),
      o = float(i).div(float(n).add(7)),
      s = clamp(e.div(r), 0, 1),
      c = r.mul(s.mul(s).mul(s).sub(s.mul(s).mul(s).mul(s).mul(0.5))).add(max(e.sub(r), 0));
    return a.mul(e).add(o.sub(a).mul(c));
  };
// 10590
var hk = (e, t, n, r) => {
    let i = e.div(n),
      a = fract(i);
    return float(r)
      .div(float(t).add(7))
      .mul(n)
      .mul(floor(i).mul(0.8).add(a).sub(a.mul(a).mul(0.2)));
  };
// 10598
var gk = (e, t, n, r) => {
    let i = clamp(t.div(165), 0, 1);
    return vec3(
      shared.foot.x.add(cos(r).mul(e)).add(shared.lean.x.mul(i)),
      t.add(n),
      shared.foot.y.add(sin(r).mul(e)).add(shared.lean.y.mul(i)),
    );
  };
// 10606
var _k = (e) => {
    let t = cameraPosition.xz.sub(vec2(shared.foot.x, shared.foot.y)),
      n = e.xz.sub(vec2(shared.foot.x, shared.foot.y)),
      r = max(length(t), 1),
      i = max(length(n), 1);
    return smoothstep(0.45, 0.9, dot(t, n).div(r).div(i))
      .mul(smoothstep(6, 13, i))
      .mul(smoothstep(110, 70, r));
  };
// 10615
var vk = (e) => {
    let t = cameraPosition.xz.sub(vec2(shared.foot.x, shared.foot.y)),
      n = e.xz.sub(vec2(shared.foot.x, shared.foot.y)),
      r = max(length(t), 1),
      i = max(length(n), 1);
    return smoothstep(-0.35, 0.92, dot(t, n).div(r).div(i))
      .mul(smoothstep(4, 16, i))
      .mul(smoothstep(110, 70, r));
  };
// 10624
var yk = (e) =>
    e.add(
      vec3(
        0,
        vk(e)
          .mul(smoothstep(16, 8, cameraPosition.y))
          .mul(15),
        0,
      ),
    );
// 10634
function bk(e, t, n, r) {
  let i = sign(dot(t, vec3(0.31, 0.87, 0.39)).add(1e-4)),
    a = t.mul(i),
    o = normalize(cross(a, vec3(sin(n.mul(47)), cos(n.mul(29)).mul(0.6), cos(n.mul(71))).add(0.013))),
    s = dot(e, o),
    c = max(r, 0.01),
    l = c.mul(s);
  return {
    off: e.add(o.mul(sin(l).div(c).sub(s))).add(a.mul(cos(l).oneMinus().div(c))),
    facing: a
      .mul(cos(l))
      .sub(o.mul(sin(l)))
      .mul(i),
  };
}
// 10649
function xk(e, t, n, r, i, a, o, s = float(1), c = !1) {
  let l = n.mul(n).div(n.add(o)),
    u = t.y.add(sqrt(t.y.mul(t.y).add(max(e.w, 0).mul(30)))).div(15),
    d = min(l, u),
    f = e.xyz
      .add(vec3(t.x, 0, t.z).mul(d.mul(float(1).sub(clamp(d.mul(0.12), 0, 0.6)))))
      .add(vec3(0, t.y.mul(d).sub(d.mul(d).mul(7.5)), 0)),
    p = e.xz.sub(pk(n)),
    m = clamp(l.div(a), 0, 1),
    h = max(length(p), 6),
    g = float(15).add(r.mul(25)),
    _ = mix(h, g, smoothstep(0, 0.45, m)),
    v = p.y.atan(p.x).add(mk(l, h, g, float(a).mul(0.45), float(33).mul(s))),
    y = gk(_, m.mul(m).mul(t.y.mul(3).add(34)).add(m.mul(t.y)), e.y, v),
    b = e.xyz.add(vec3(t.x, t.y.mul(0.5), t.z).mul(l.mul(0.6))),
    x = mix(b, yk(y), smoothstep(0, 0.8, l)),
    S = float(1).add(r.mul(2.2)).mul(s),
    C = t.xz.div(max(length(t.xz), 0.1));
  return {
    way: normalize(mix(vec3(C.x, 0, C.y), vec3(sin(v).negate(), 0.16, cos(v)), i)),
    place: mix(f, x, i),
    turned: mix(d.mul(S.mul(1.8)), l.mul(S), i),
    rest: smoothstep(u.mul(0.86), u.add(0.2), l).mul(float(1).sub(i)),
    kept: mix(c ? float(1) : smoothstep(26, 21, n), smoothstep(1, 0.8, m), i),
  };
}
// 10675
function Sk(e, t, n) {
  let r = dFdx(positionView),
    i = dFdy(positionView),
    a = dFdx(t),
    o = dFdy(t),
    s = cross(i, e).mul(a.x).add(cross(e, r).mul(o.x)),
    c = cross(i, e).mul(a.y).add(cross(e, r).mul(o.y)),
    l = max(max(dot(s, s), dot(c, c)), 1e-12),
    u = float(1).div(sqrt(l));
  return normalize(e.add(s.mul(u).mul(n.x)).add(c.mul(u).mul(n.y)));
}
// 10686
var SURFACE = (function (e) {
    return (
      (e[(e.Plain = 0)] = `Plain`),
      (e[(e.Boards = 1)] = `Boards`),
      (e[(e.Siding = 2)] = `Siding`),
      (e[(e.Tin = 3)] = `Tin`),
      (e[(e.Rust = 4)] = `Rust`),
      (e[(e.Shingles = 5)] = `Shingles`),
      (e[(e.Brick = 6)] = `Brick`),
      (e[(e.Bark = 7)] = `Bark`),
      (e[(e.Glass = 8)] = `Glass`),
      (e[(e.Lit = 9)] = `Lit`),
      (e[(e.Cloth = 10)] = `Cloth`),
      (e[(e.Straw = 11)] = `Straw`),
      (e[(e.Sail = 12)] = `Sail`),
      (e[(e.Leaf = 13)] = `Leaf`),
      (e[(e.Timber = 14)] = `Timber`),
      (e[(e.TornBoards = 15)] = `TornBoards`),
      (e[(e.TornSiding = 16)] = `TornSiding`),
      e
    );
  })({});
// 10708
var Ck = new Vector3();
// 10709
var wk = new Vector3();
// 10710
var Tk = new Vector3();
// 10711
var Ek = new Vector3();
// 10712
var eA = new Matrix4();
// 10713
var tA = new Euler();
// 10714
function packGeometry(e) {
  let t = Object.entries(e.attributes).map(([e, t]) => ({ name: e, size: t.itemSize, from: t.array })),
    n = e.getAttribute(`position`).count,
    r = t.reduce((e, { size: t }) => e + t, 0),
    i = new Int32Array(n * r),
    a = 0;
  for (let { size: e, from: o } of t)
    for (let t = 0; t < e; t++, a++)
      for (let s = 0, c = a; s < n; s++, c += r) i[c] = Math.round(o[s * e + t] * 1e4);
  let o = new Int32Array(2 ** Math.ceil(Math.log2(n * 2 + 2))),
    s = o.length - 1,
    c = new Int32Array(n),
    l = new Uint32Array(n),
    u = 0;
  for (let e = 0, t = 0; e < n; e++, t += r) {
    let n = 17;
    for (let e = 0; e < r; e++) ((n = Math.imul(n ^ i[t + e], 16777619)), (n ^= n >>> 15));
    let a = n & s;
    for (; o[a]; a = (a + 1) & s) {
      let e = c[o[a] - 1] * r,
        n = 0;
      for (; n < r && i[e + n] === i[t + n];) n++;
      if (n === r) break;
    }
    (o[a] || ((c[u++] = e), (o[a] = u)), (l[e] = o[a] - 1));
  }
  let d = new BufferGeometry();
  for (let { name: e, size: n, from: r } of t) {
    let t = new Float32Array(u * n);
    for (let e = 0, i = 0; e < u; e++) for (let a = 0; a < n; a++) t[i++] = r[c[e] * n + a];
    d.setAttribute(e, new BufferAttribute(t, n));
  }
  return (d.setIndex(new BufferAttribute(u <= 65535 ? new Uint16Array(l) : l, 1)), d);
}
// 10748
var MeshBuilder = class {
    at = [];
    facing = [];
    uv = [];
    tint = [];
    pivot = [];
    middle = [0, 0, 0, 9];
    state;
    isFar;
    constructor(e = 7, t = !1) {
      ((this.isFar = t), (this.state = e));
    }
    random() {
      return ((this.state = (this.state * 16807) % 0x7fffffff), this.state / 0x7fffffff);
    }
    any(e) {
      return (this.random() - 0.5) * 2 * e;
    }
    piece(e, t, n, r) {
      return ((this.middle = [e, t, n, r]), this);
    }
    corner(e, t, n, r, i, a, o, s, c, l) {
      (this.at.push(e, t, n),
        this.facing.push(r, i, a),
        this.uv.push(o, s),
        this.tint.push(c[0], c[1], c[2], l));
      let { middle: u } = this;
      this.pivot.push(u[0], u[1], u[2], u[3]);
    }
    face(e, t, n, r = !1) {
      let [i, a, o] = e;
      if (i && a && o) {
        (Ck.set(i[0], i[1], i[2]),
          wk.set(a[0], a[1], a[2]).sub(Ck),
          Tk.set(o[0], o[1], o[2]).sub(Ck),
          Ek.crossVectors(wk, Tk).normalize());
        for (let a = 1; a < e.length - 1; a++) {
          let o = e[a],
            s = e[a + 1];
          if (o && s) {
            for (let e of [i, o, s]) this.corner(e[0], e[1], e[2], Ek.x, Ek.y, Ek.z, e[3], e[4], t, n);
            if (r)
              for (let e of [i, s, o]) this.corner(e[0], e[1], e[2], -Ek.x, -Ek.y, -Ek.z, e[3], e[4], t, n);
          }
        }
      }
    }
    box(e, t, n, r, i, a, o, s = 0, c = [0, 0, 0], l = e >= t && e >= n ? 0 : t >= n ? 1 : 2) {
      let u = this.random() * 4,
        d = this.random() * 4;
      eA.makeRotationFromEuler(tA.set(c[0], c[1], c[2]));
      let f = [e / 2, t / 2, n / 2];
      for (let e = 0; e < 3; e++)
        for (let t of [-1, 1]) {
          let n = (e + 1) % 3,
            c = (e + 2) % 3,
            p = [0, 0, 0];
          ((p[e] = t), Ek.set(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0).applyMatrix4(eA));
          let m =
            t > 0
              ? [
                  [-1, -1],
                  [1, -1],
                  [1, 1],
                  [-1, -1],
                  [1, 1],
                  [-1, 1],
                ]
              : [
                  [-1, -1],
                  [1, 1],
                  [1, -1],
                  [-1, -1],
                  [-1, 1],
                  [1, 1],
                ];
          for (let [p = 0, h = 0] of m) {
            let m = [0, 0, 0];
            ((m[e] = t * f[e]), (m[n] = p * f[n]), (m[c] = h * f[c]));
            let g = n === l,
              _ = g ? m[c] : m[n],
              v = g ? m[n] : m[c];
            (Ck.set(m[0] ?? 0, m[1] ?? 0, m[2] ?? 0).applyMatrix4(eA),
              this.corner(
                Ck.x + r,
                Ck.y + i,
                Ck.z + a,
                Ek.x,
                Ek.y,
                Ek.z,
                (_ ?? 0) + u,
                (v ?? 0) + d,
                o,
                s,
              ));
          }
        }
      return this;
    }
    rod(e, t, n, r, i, a, o = 0, s = !1) {
      let c = new Vector3(t[0] - e[0], t[1] - e[1], t[2] - e[2]),
        l = c.length();
      c.normalize();
      let u = new Vector3(+(Math.abs(c.y) > 0.9), Math.abs(c.y) > 0.9 ? 0 : 1, 0).cross(c).normalize(),
        d = new Vector3().crossVectors(c, u),
        f = (e, t, n) => {
          let r = (e / i) * Math.PI * 2,
            a = u.x * Math.cos(r) + d.x * Math.sin(r),
            o = u.y * Math.cos(r) + d.y * Math.sin(r),
            s = u.z * Math.cos(r) + d.z * Math.sin(r);
          return { x: n[0] + a * t, y: n[1] + o * t, z: n[2] + s * t, ox: a, oy: o, oz: s };
        };
      for (let u = 0; u < i; u++) {
        let d = (u / i) * n * 6.28,
          p = ((u + 1) / i) * n * 6.28,
          m = f(u, n, e),
          h = f(u + 1, n, e),
          g = f(u + 1, r, t),
          _ = f(u, r, t);
        for (let [e, t, n] of [
          [m, d, 0],
          [h, p, 0],
          [g, p, l],
          [m, d, 0],
          [g, p, l],
          [_, d, l],
        ])
          this.corner(e.x, e.y, e.z, e.ox, e.oy, e.oz, t, n, a, o);
        if (s) {
          for (let e of [_, g]);
          (this.corner(t[0], t[1], t[2], c.x, c.y, c.z, 0, 0, a, o),
            this.corner(_.x, _.y, _.z, c.x, c.y, c.z, _.ox * r, _.oz * r, a, o),
            this.corner(g.x, g.y, g.z, c.x, c.y, c.z, g.ox * r, g.oz * r, a, o));
        }
      }
      return this;
    }
    lathe(e, t, n, r, i, a, o, s) {
      for (let c = 0; c < e.length - 1; c++) {
        let [l, u] = e[c] ?? [0, 0],
          [d, f] = e[c + 1] ?? [0, 0],
          p = Math.hypot(d - l, f - u) || 1,
          m = -(d - l) / p,
          h = (f - u) / p;
        for (let e = 0; e < a; e++) {
          let c = r + ((i - r) * e) / a,
            p = r + ((i - r) * (e + 1)) / a,
            g = (e, r, i) =>
              this.corner(
                t + Math.cos(i) * e,
                r,
                n + Math.sin(i) * e,
                Math.cos(i) * h,
                m,
                Math.sin(i) * h,
                i * Math.max(l, d),
                r + (Math.max(l, d) - e) * 0.5,
                o,
                s,
              );
          (g(l, u, c), g(d, f, p), g(l, u, p), g(l, u, c), g(d, f, c), g(d, f, p));
        }
      }
      return this;
    }
    finish() {
      let e = new BufferGeometry();
      return (
        e.setAttribute(`position`, new Float32BufferAttribute(this.at, 3)),
        e.setAttribute(`normal`, new Float32BufferAttribute(this.facing, 3)),
        e.setAttribute(`uv`, new Float32BufferAttribute(this.uv, 2)),
        e.setAttribute(`tint`, new Float32BufferAttribute(this.tint, 4)),
        e.setAttribute(`pivot`, new Float32BufferAttribute(this.pivot, 4)),
        packGeometry(e)
      );
    }
  };
// 10925
var iA = new DataTexture(null, 1, 1, RGBAFormat, UnsignedByteType);
// 10926
((iA.colorSpace = NoColorSpace),
  (iA.magFilter = LinearFilter),
  (iA.minFilter = LinearMipmapLinearFilter),
  (iA.generateMipmaps = !1),
  (iA.anisotropy = byQuality(16, 4)),
  (iA.flipY = !1));
// 10932
var leavesReady = bake(`leaves`).then((e) => {
    let t = e?.[0];
    t && ((iA.image = t), (iA.mipmaps = e), (iA.needsUpdate = !0));
  });
// 10936
var oA = (e) => texture(iA, e);
// 10937
var sA = (e) => [(e % 4) / 4, Math.floor(e / 4) / 2];
// 10938
var cA = [0.25, 0.5];
// 10939
var lA = (e, t) => step(t - 0.5, e).mul(step(e, t + 0.5));
// 10940
var uA = Fn(([e]) => fract(sin(e.mul(78.233).add(1.7)).mul(43758.5453)));
// 10941
var dA = [
    BUILD_LAYER.Planks,
    BUILD_LAYER.Planks,
    BUILD_LAYER.Siding,
    BUILD_LAYER.Tin,
    BUILD_LAYER.Rust,
    BUILD_LAYER.Shingles,
    BUILD_LAYER.Brick,
    BUILD_LAYER.Bark,
    BUILD_LAYER.Planks,
    BUILD_LAYER.Planks,
    BUILD_LAYER.Planks,
    BUILD_LAYER.Planks,
    BUILD_LAYER.Tin,
    BUILD_LAYER.Bark,
    BUILD_LAYER.Planks,
  ];
// 10958
function fA(e, t, n, r, i) {
  let a = e.w.add(0.01).toVar(),
    o = noise(),
    s = dA.slice(1).reduce((e, t, n) => a.greaterThan(n + 0.5).select(float(t), e), float(dA[0] ?? 0)),
    c = lA(a, SURFACE.Bark),
    l = float(2).sub(c.mul(0.7)),
    u = buildColor(t.div(l), s),
    d = buildDetail(t.div(l), s),
    f = texture3D(o, n.mul(vec3(0.21, 0.09, 0.21)).add(r)).r,
    p = texture3D(o, vec3(t.x.mul(0.45), t.y.mul(0.035).add(r), 0.3)).r,
    m = lA(a, SURFACE.Boards),
    h = step(0.5, a)
      .mul(step(a, SURFACE.Bark + 0.5))
      .add(lA(a, SURFACE.Timber))
      .add(lA(a, SURFACE.Sail)),
    g = vec3(0.135, 0.112, 0.09),
    _ = i.greaterThan(0.7).select(g, i.greaterThan(0.3).select(vec3(0.4, 0.38, 0.33), e.xyz)),
    v = mix(e.xyz, _, m).mul(mix(vec3(1), u, h)),
    y = smoothstep(0.5, 0.68, p.mul(0.6).add(f.mul(0.3)).add(u.x.mul(0.06))).mul(m);
  v = mix(v, g.mul(u), y.mul(0.8));
  let b = smoothstep(0.52, 0.66, p.mul(0.6).add(f.mul(0.4))).mul(lA(a, SURFACE.Tin));
  ((v = mix(v, vec3(0.16, 0.06, 0.025).mul(u), b.mul(0.8))),
    (v = mix(v, v.mul(vec3(1.05, 0.62, 0.42)), lA(a, SURFACE.Rust))),
    (v = v.mul(mix(float(1), mix(float(0.7), float(1.12), f), h))));
  let x = lA(a, SURFACE.Straw),
    S = groundColor(vec2(t.x.mul(1.35), t.y.mul(0.42)), float(GROUND_LAYER.Straw)).mul(
      groundColor(vec2(t.x.mul(0.52).add(t.y.mul(0.07)).add(0.31), t.y.mul(0.2)), float(GROUND_LAYER.Straw))
        .mul(0.7)
        .add(0.3),
    ),
    C = mix(
      e.xyz,
      vec3(dot(e.xyz, vec3(0.4, 0.45, 0.15))).mul(vec3(1.1, 0.96, 0.66)),
      smoothstep(0.35, 0.65, f).mul(0.42).add(0.06),
    );
  v = mix(v, C.mul(mix(vec3(1), S, 0.9)), x);
  let w = max(lA(a, SURFACE.Tin), lA(a, SURFACE.Sail));
  return { color: v, detail: d, rust: b, isTin: w, isScanned: h, skin: a };
}
// 10997
var pA = (e) => vec3(0.38, 0.262, 0.15).mul(buildColor(e.mul(vec2(2.2, 0.35)), float(BUILD_LAYER.Planks)));
// 10998
var mA = uniform(new Vector3(0, -999, 0));
// 10999
var hA = (e, t) => {
    let n = mA.sub(cameraPosition),
      r = max(length(n), 0.1),
      i = n.div(r),
      a = e.sub(cameraPosition),
      o = clamp(dot(a, i), 0, r.lessThan(40).select(r.add(2), 0));
    return smoothstep(float(t).mul(0.45), t, length(a.sub(i.mul(o))));
  };
// 11007
var gA = (function (e) {
    return ((e[(e.Plain = 0)] = `Plain`), (e[(e.Leafy = 1)] = `Leafy`), (e[(e.Thin = 2)] = `Thin`), e);
  })({});
// 11010
function createPieceMaterial(e, t = !1) {
  let n = e === 1,
    r = n || t ? new MeshLambertNodeMaterial({ side: n ? 2 : 0 }) : new MeshStandardNodeMaterial({ roughness: 0.9 }),
    i = attribute(`tint`, `vec4`),
    a = attribute(`pivot`, `vec4`),
    o = attribute(`stand`, `vec4`),
    s = attribute(`broke`, `vec4`),
    c = attribute(`own`, `vec4`),
    l = cos(o.w),
    u = sin(o.w),
    d = (e) => vec3(e.x.mul(l).add(e.z.mul(u)), e.y, e.z.mul(l).sub(e.x.mul(u))),
    f = uA(a.x.mul(3.1).add(a.y.mul(7.7)).add(a.z.mul(1.3)).add(c.y.mul(31))),
    p = uA(f.mul(17).add(0.3)),
    m = i.w,
    h = shared.seconds,
    g = vec2(shared.foot.x, shared.foot.y).sub(o.xz),
    _ = max(length(g), 1),
    v = step(5, a.w),
    y = ix.sub(s.x).sub(a.w.mul(c.w)),
    b = max(y, 0).mul(v.oneMinus()),
    x = uA(f.mul(5.7).add(0.9)),
    S = c.x,
    C = uA(c.y.mul(13.7).add(0.21)),
    w = n
      ? vec3(
          mix(float(1.16), float(0.86), C),
          mix(float(0.84), float(1.22), C),
          mix(float(1.16), float(0.86), C).mul(mix(float(0.86), float(1.1), uA(c.y.mul(5.3)))),
        )
      : vec3(1),
    T = step(0.27, a.w)
      .mul(step(a.w, 0.79))
      .mul(step(uA(a.x.mul(2.3).add(a.z.mul(5.9)).add(a.y).add(c.y.mul(47))), 0.1)),
    E = a.xyz.mul(w),
    D = n ? mix(positionGeometry, vec3(0, a.y, 0), T).mul(w) : positionGeometry,
    O = normalGeometry;
  if (e === 2) {
    let e = length(cameraPosition.sub(o.xyz));
    D = vec3(D.x.mul(e.div(150).add(1).min(3.2)), D.y, D.z.mul(e.div(150).add(1).min(3.2)));
  } else if (!n) {
    let e = lA(m, SURFACE.Sail),
      t = vec3(0, 10.6, 0),
      n = h.mul(4.2).add(c.y.mul(9)).mul(e);
    ((D = nk(D.sub(t), vec3(0, 0, 1), n).add(t)), (O = nk(O, vec3(0, 0, 1), n)));
    let r = lA(m, SURFACE.Cloth),
      i = max(a.y.sub(D.y), 0),
      o = sin(h.mul(9).add(D.x.mul(2.4)).add(D.y.mul(3)).add(c.y.mul(20)))
        .mul(0.2)
        .add(0.8);
    D = D.add(vec3(0, i.mul(0.45), i.mul(o)).mul(r));
    let l = max(sin(h.mul(21).add(f.mul(60))), 0)
      .mul(step(0.8, p))
      .mul(smoothstep(120, 45, _))
      .mul(lA(m, SURFACE.Tin))
      .mul(0.14);
    D = D.add(vec3(0, l, 0));
    let u = x,
      d = smoothstep(-0.4, 0.25, y).mul(u.mul(0.62).add(0.3)),
      g = sin(h.mul(u.mul(4).add(5)).add(u.mul(40)))
        .mul(0.26)
        .mul(smoothstep(0, 0.3, y))
        .mul(smoothstep(9, 4, y)),
      b = bk(D.sub(a.xyz), O, u, d.add(g).mul(v.oneMinus())),
      S = step(0.2, fract(m));
    ((D = mix(D, a.xyz.add(b.off), S)), (O = mix(O, b.facing, S)));
    let C = smoothstep(0.75, 1.05, ix.sub(s.x).div(c.w));
    D = D.sub(vec3(0, step(7.5, a.w).mul(step(a.w, 8.5)).mul(C.oneMinus()).mul(2.5), 0));
  }
  let k = d(E.mul(S)).add(o.xyz),
    A = vec2(g.y, g.x.negate()).div(_).add(g.div(_).mul(0.35)),
    j = s.w.mul(step(0.5, uA(f.mul(41).add(0.7)))),
    ee = s.w.sub(j),
    te = d(normalize(vec3(a.x, 0, a.z).add(0.001))),
    ne = mix(float(2.6), float(6), s.w),
    M = vec3(
      s.y.mul(f.mul(0.6).add(0.45)).add(te.x.mul(ne)).add(p.sub(0.5).mul(5)),
      mix(float(2).add(p.mul(5)), float(4).add(p.mul(8)), s.w),
      s.z.mul(f.mul(0.6).add(0.45)).add(te.z.mul(ne)).add(f.sub(0.5).mul(5)),
    ).add(vec3(A.x, 0, A.y).mul(j).mul(p.mul(13).add(6))),
    re = xk(
      vec4(k, max(a.y.mul(S).sub(0.25), 0)),
      M,
      b,
      f,
      ee,
      float(6.5).add(f.mul(6)),
      float(0.6),
      float(0.6).add(p.mul(0.4)),
      !n,
    ),
    N = rk(f),
    ie = mix(float(1), n ? smoothstep(3, 1.5, b) : smoothstep(3.6, 2, b), ee.mul(step(n ? 0.11 : 0.24, p))),
    ae = b.greaterThan(0).select(re.kept.mul(ie), 1),
    oe = re.turned.mul(step(1e-4, b)),
    se = _k(re.place)
      .mul(smoothstep(0.3, 0.8, b))
      .mul(re.rest.oneMinus())
      .mul(step(0.2, uA(f.mul(23).add(c.y)))),
    ce = b
      .greaterThan(0.05)
      .select(hA(re.place, float(n ? 13 : 11)), 1)
      .mul(se.mul(0.8).oneMinus()),
    le = d(normalize(vec3(a.x, 0, a.z).add(0.001))),
    ue = re.way.negate(),
    de = ue.xz.div(max(length(ue.xz), 0.01)),
    fe = de.x
      .mul(le.z)
      .sub(de.y.mul(le.x))
      .atan(de.x.mul(le.x).add(de.y.mul(le.z)))
      .mul(smoothstep(0, 0.9, b)),
    pe = (e) => (n ? nk(nk(e, vec3(0, 1, 0), fe), ue, oe.mul(0.55)) : nk(e, N, oe)),
    me = pe(d(D.sub(E).mul(S))),
    he = mix(float(1), float(n ? 0.2 : 0.42), re.rest.mul(step(1e-4, b))),
    ge = re.place.add(
      me
        .mul(vec3(1, he, 1))
        .mul(ae)
        .mul(ce),
    );
  if (!n) {
    let t = mA.xz.sub(cameraPosition.xz),
      n = max(length(t), 0.1),
      r = k.xz.sub(cameraPosition.xz),
      i = dot(r, t).div(n),
      a = length(r.sub(t.div(n).mul(clamp(i, 0, n)))),
      s = e === 2 ? float(1) : step(b, 1e-4).mul(step(0.5, E.y)),
      c = smoothstep(2.7, 1.7, a)
        .mul(step(i, n.sub(1.5)))
        .mul(step(0, i.add(3)))
        .mul(step(n, 40))
        .mul(s);
    ge = mix(ge, vec3(k.x, o.y, k.z), c);
  }
  if (n) {
    let e = clamp(float(64).div(_), 0.14, 1.35),
      t = v.mul(lA(m, SURFACE.Leaf)),
      n = mix(smoothstep(0.8, 10, positionGeometry.y), max(positionGeometry.y, 0).mul(0.16), t),
      r = sin(h.mul(1.9).add(o.x.mul(0.05)).add(o.z.mul(0.04)).add(c.y.mul(6)))
        .mul(0.24)
        .add(sin(h.mul(5.3).add(c.y.mul(17))).mul(0.12))
        .add(1),
      i = max(ix.sub(s.x), 0),
      l = smoothstep(0, 1, clamp(i, 0, a.w.mul(c.w)).div(c.w)).mul(v.oneMinus()),
      u = mix(s.yz.div(max(length(s.yz), 0.01)), A, s.w),
      d = A.mul(e.mul(n).mul(r).mul(2.6)).add(u.mul(l.mul(positionGeometry.y).mul(0.62))),
      p = sin(h.mul(15).add(f.mul(40)).add(positionGeometry.x.mul(3)).add(positionGeometry.y.mul(2)))
        .mul(e)
        .mul(lA(m, SURFACE.Leaf))
        .mul(0.1),
      g = smoothstep(1.6, 0, b);
    ge = ge.add(
      vec3(d.x.add(p), dot(d, d).mul(-0.07).add(p.mul(0.6)), d.y.sub(p))
        .mul(g)
        .mul(ce),
    );
  }
  r.positionNode = ge;
  let _e = varying(pe(d(O))),
    ve = normalize(transformNormalToView(normalize(_e))),
    ye = varying(i),
    be = varying(positionGeometry),
    xe = varying(c.y),
    Se = uv_(),
    Ce = normalize(positionWorld.sub(cameraPosition));
  if (n) {
    let e = step(SURFACE.Leaf - 0.5, ye.w),
      n = oA(Se),
      i = t ? vec3(0.8) : buildColor(Se.div(1.3), float(BUILD_LAYER.Bark)),
      a = length(positionWorld.sub(cameraPosition)),
      c = mix(vec3(1.22, 0.95, 0.72), vec3(0.86, 1.02, 1.04), n.g.mul(0.55).add(xe.mul(0.45))),
      l = ye.xyz.mul(n.r.mul(2.6)).mul(c),
      u = mix(vec3(dot(l, vec3(0.3, 0.5, 0.2))), l, 0.82),
      d = normalize(_e),
      m = smoothstep(-0.15, 0.55, dot(d, Ce)).mul(e),
      h = mix(ye.xyz.mul(i), u.mul(mix(vec3(1), vec3(0.72, 0.6, 0.36), m)), e);
    r.colorNode = h;
    let g = t
      ? vec3(0)
      : vec3(n.b.sub(0.5), n.g.sub(0.5).mul(0.7), n.r.sub(0.4)).mul(e.mul(smoothstep(90, 15, a)).mul(0.9));
    r.normalNode = normalize(transformNormalToView(normalize(d.add(g))));
    let y = mA.sub(cameraPosition),
      x = length(y),
      S = y.div(x),
      C = clamp(dot(positionWorld.sub(cameraPosition), S), 0, x.add(9)),
      w = length(
        positionWorld
          .sub(cameraPosition)
          .sub(S.mul(C))
          .mul(vec3(1, 0.42, 1)),
      ),
      T = smoothstep(9.5, 5, w).mul(smoothstep(40, 24, x)),
      E = step(b, 1e-4).max(re.rest.oneMinus()),
      D = max(T.mul(1.02), smoothstep(14, 7, a).mul(1.02)).mul(varying(E)),
      O = smoothstep(2.6, 1.7, w).mul(step(C, x.sub(1.5))),
      k = ix.sub(s.x).sub(p.mul(0.5)),
      A = smoothstep(46, 26, _).mul(_k(o.xyz).mul(0.34).add(0.3)),
      j = smoothstep(0, 1.6, k)
        .mul(0.5)
        .add(smoothstep(1.4, 3.6, k).mul(s.w.mul(0.3).add(0.2))),
      ee = varying(max(j, A).mul(v.oneMinus())),
      te = floor(Se.mul(vec2(104, 52))),
      ne = t
        ? float(0.5)
        : uA(te.x.add(te.y.mul(57)).add(floor(varying(f).mul(9))))
            .mul(0.98)
            .add(0.01),
      M = floor(Se.mul(vec2(30, 15))),
      N = uA(M.x.add(M.y.mul(31)).add(floor(varying(f).mul(9)).mul(3)))
        .mul(0.62)
        .add(ne.mul(0.38)),
      ie = n.a.greaterThan(
        ne
          .sub(0.5)
          .mul(smoothstep(14, 70, a))
          .mul(0.56)
          .add(0.5),
      ),
      ae = fract(fract(dot(screenCoordinate.xy, vec2(0.06711056, 0.00583715))).mul(52.9829189)),
      oe = pow(max(dot(Ce, shared.sun), 0), 4);
    return (
      (r.emissiveNode = u.mul(vec3(1.9, 1.25, 0.42).mul(oe).mul(e)).add(h.mul(0.07))),
      (r.maskNode = e
        .lessThan(0.5)
        .and(ae.greaterThan(D.mul(max(smoothstep(1.5, 3, be.y), O))))
        .or(e.greaterThan(0.5).and(ie).and(n.g.greaterThanEqual(D)).and(N.greaterThanEqual(ee)))),
      (r.maskShadowNode = e.lessThan(0.5).or(n.a.greaterThan(0.5))),
      withAir(r, varying(smoothstep(0.3, 1.5, b).mul(re.rest.oneMinus())))
    );
  }
  if (t) {
    let e = ye.w.add(0.01),
      t = dA.slice(1).reduce((t, n, r) => e.greaterThan(r + 0.5).select(float(n), t), float(dA[0] ?? 0)),
      n = varying(c.z),
      i = lA(e, SURFACE.Boards),
      a = vec3(0.135, 0.112, 0.09),
      o = n.greaterThan(0.7).select(a, n.greaterThan(0.3).select(vec3(0.4, 0.38, 0.33), ye.xyz)),
      s = step(0.5, e)
        .mul(step(e, SURFACE.Bark + 0.5))
        .add(lA(e, SURFACE.Timber))
        .add(lA(e, SURFACE.Sail)),
      l = mix(vec3(0.5, 0.44, 0.38), vec3(1), varying(smoothstep(0, 1.4, positionGeometry.y))),
      u = mix(ye.xyz, o, i)
        .mul(mix(vec3(1), buildColor(Se.div(2), t), s))
        .mul(mix(float(1), float(0.9), s))
        .mul(l),
      d = lA(e, SURFACE.Lit);
    return (
      (r.colorNode = u.mul(d.oneMinus())),
      (r.normalNode = ve),
      (r.emissiveNode = u.mul(0.06).add(ye.xyz.mul(d).mul(1.7))),
      withAir(r)
    );
  }
  let we = step(SURFACE.TornBoards - 0.5, ye.w),
    Te = mix(ye.w, mix(float(SURFACE.Boards), float(SURFACE.Siding), step(SURFACE.TornSiding - 0.5, ye.w)), we),
    Ee = fA(vec4(ye.xyz, Te), Se, be, xe, varying(c.z)),
    et = varying(smoothstep(0, 0.12, ix.sub(s.x).sub(min(a.w, 0.5).mul(c.w))));
  Ee.color = mix(Ee.color, pA(Se), we.mul(et));
  let tt = mix(vec3(0.5, 0.44, 0.38), vec3(1), smoothstep(0, 1.4, be.y.add(Ee.detail.z.sub(0.5).mul(0.5)))),
    nt = Sk(ve, Se, Ee.detail.xy.mul(Ee.isScanned).mul(0.8)),
    rt = lA(Ee.skin, SURFACE.Glass),
    it = lA(Ee.skin, SURFACE.Lit);
  ((r.colorNode = Ee.color.mul(tt).mul(it.oneMinus())),
    (r.normalNode = nt),
    (r.roughnessNode = mix(float(0.93), float(0.5), Ee.isTin.mul(Ee.rust.oneMinus())).sub(rt.mul(0.6))));
  let at = pow(clamp(float(1).add(dot(Ce, normalize(_e))), 0, 1), 3)
      .mul(0.5)
      .add(0.05),
    ot = reflectedSky(reflect(Ce, normalize(_e)), float(0.4)),
    st = sin(h.mul(11).add(xe.mul(50)))
      .mul(0.08)
      .add(1);
  return (
    (r.emissiveNode = ot
      .mul(at)
      .mul(rt.add(Ee.isTin.mul(Ee.rust.oneMinus()).mul(0.55)))
      .add(ye.xyz.mul(it).mul(1.7).mul(st))
      .add(
        Ee.color.mul(
          lA(Ee.skin, SURFACE.Cloth)
            .mul(0.25)
            .add(varying(smoothstep(0, 0.4, b)).mul(0.1)),
        ),
      )),
    withAir(r, varying(smoothstep(0.3, 1.5, b).mul(re.rest.oneMinus())))
  );
}

export { MeshBuilder, SURFACE, _k, cA, createPieceMaterial, fA, gA, gk, hA, hk, ik, leavesReady, mA, mk, nk, oA, pA, packGeometry, pk, sA, stepFlight, yk };
