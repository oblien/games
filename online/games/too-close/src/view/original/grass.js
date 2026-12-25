// Grass and crops around the camera.
// Original picture code. The number above each piece is its line in the captured game.js.
import { cN, sN } from './clods.js';
import { BufferGeometry, CanvasTexture, DataTexture, Float32BufferAttribute, FloatType, Group, HalfFloatType, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshLambertNodeMaterial, NearestFilter, NoColorSpace, NodeMaterial, QuadMesh, RGBAFormat, RenderTarget, Vector2 } from 'three/webgpu';
import { _4, byQuality, fieldNear, fieldTint, fieldWay, g4, landHeight, ringDashes, ringUniforms, roadLine } from './ring.js';
import { attribute, cameraPosition, clamp, cos, dot, float, floor, fract, instanceIndex, length, max, min, mix, normalize, output, outputStruct, positionGeometry, positionWorld, pow, sin, smoothstep, step, texture, texture3D, transformNormalToView, uniform, uniformArray, uv as uv_, varying, vec2, vec3, vec4 } from 'three/tsl';
import { packGeometry } from './pieces.js';
import { CROP, ROAD_HALF, heightAt } from '../../sim/fields.js';
import { S6, ab, b6, cb, cloudShade, drawTracks, rb, sb, x6 } from './land.js';
import { noise } from './noise.js';
import { trailTexture } from './trail.js';
import { trackAt } from './tracks.js';
import { fv, pv, shared } from './storm.js';
import { hM, mM } from './props.js';

// 14402
var lN = (function () {
    if (typeof document > `u`) return;
    let e = document.createElement(`canvas`);
    ((e.width = cN * 4), (e.height = cN));
    let t = e.getContext(`2d`);
    if (!t) return;
    let n = 977,
      r = () => (n = (n * 16807) % 0x7fffffff) / 0x7fffffff,
      i = (e) => (r() - 0.5) * 2 * e,
      a = (e, t, n = 0) => `rgb(${Math.max(1, Math.min(255, e * 255))},${t * 255},${n * 255})`;
    t.lineCap = `round`;
    let o = (e, n, r, i, o, s, c = 0.2) => {
        let l = (t) => [
          (1 - t) ** 2 * e[0] + 2 * t * (1 - t) * n[0] + t * t * r[0],
          (1 - t) ** 2 * e[1] + 2 * t * (1 - t) * n[1] + t * t * r[1],
        ];
        for (let e of [0, 1]) {
          ((t.fillStyle = a(o * (e ? 1.16 : 0.9), s)), t.beginPath());
          for (let n = 0; n <= 29; n++) {
            let r = (n <= 14 ? n : 29 - n) / 14,
              [a, o] = l(r),
              [s, u] = l(Math.max(0, r - 0.02)),
              [d, f] = l(Math.min(1, r + 0.02)),
              p = Math.hypot(d - s, f - u) || 1,
              m = i * (r < c ? 0.6 + (0.4 * r) / c : Math.sqrt(1 - ((r - c) / (1 - c)) ** 1.6)),
              h = n <= 14 ? (e ? -0.3 : -m) : e ? m : 0.3,
              g = a - ((f - u) / p) * h,
              _ = o + ((d - s) / p) * h;
            n === 0 ? t.moveTo(g, _) : t.lineTo(g, _);
          }
          t.fill();
        }
      },
      s = (e, n, r) => {
        ((t.strokeStyle = r),
          (t.lineWidth = n),
          t.beginPath(),
          e.forEach(([e, n], r) => (r ? t.lineTo(e, n) : t.moveTo(e, n))),
          t.stroke());
      },
      c = (e, t, n) => {
        for (let a = 0; a < e; a++) {
          let s = a / e,
            c = cN * (0.1 + r() * 0.8),
            l = cN * (t + (n - t) * r()) * (1.08 - s * 0.3),
            u = i(cN * 0.2),
            d = Math.max(8, Math.min(504, c + u));
          o(
            [c, 516],
            [c + u * 0.15, cN - l * 0.72],
            [d, cN - l * (1 - Math.abs(u / cN) * 0.55)],
            1.9 + r() * 1.5,
            0.26 + s * 0.34 + i(0.09),
            r(),
          );
        }
      };
    for (let e = 0; e < 4; e++) {
      if (
        (t.save(),
        t.beginPath(),
        t.rect(e * cN, 0, cN, cN),
        t.clip(),
        t.translate(e * cN, 0),
        e === 0 && c(150, 0.4, 0.97),
        e === 1)
      ) {
        c(80, 0.3, 0.74);
        for (let e = 0; e < 17; e++) {
          let e = cN * (0.12 + r() * 0.76),
            n = cN * (0.76 + r() * 0.2),
            o = i(cN * 0.09),
            c = r(),
            l = (t) => [e + o * t * t, cN - n * t];
          s([0, 0.25, 0.5, 0.75, 1].map(l), 1.7, a(0.42, c));
          let u = o < 0 ? -1 : 1;
          for (let e = 0; e < 26; e++) {
            let e = 0.7 + r() * 0.3,
              [n, o] = l(e),
              d = (7 + r() * 17) * (1.15 - Math.abs(e - 0.8) * 2.8),
              f = r() < 0.74 ? u : -u,
              p = n + f * d * (0.3 + r() * 0.35),
              m = o - d * (0.75 - r() * 0.95);
            (s(
              [
                [n, o],
                [p, m],
              ],
              0.9,
              a(0.45, c, 0.8),
            ),
              (t.fillStyle = a(0.42 + r() * 0.3, c, 1)));
            for (let e = 0; e < 4; e++) {
              let r = 0.4 + e * 0.2;
              (t.beginPath(),
                t.ellipse(n + (p - n) * r + i(1.5), o + (m - o) * r + i(1.5), 1.15, 2.7, f * 0.35, 0, 6.3),
                t.fill());
            }
          }
        }
      }
      if (e === 2)
        for (let e = 0; e < 46; e++) {
          let n = e / 46,
            c = cN * (0.1 + r() * 0.8),
            l = cN * (0.52 + r() * 0.36) * (1.06 - n * 0.14),
            u = i(cN * 0.07),
            d = r(),
            f = 0.2 + n * 0.34 + i(0.08),
            p = (e) => [c + u * e * e, cN - l * e];
          if ((s([0, 0.3, 0.6, 1].map(p), 2.3, a(f * 0.92, d)), e % 2 == 0)) {
            let [e, t] = p(0.25 + r() * 0.45),
              n = r() < 0.5 ? -1 : 1;
            o(
              [e, t],
              [e + n * 22, t - 62],
              [Math.max(6, Math.min(506, e + n * (46 + r() * 30))), t - 22 + i(24)],
              2.4,
              f,
              d,
            );
          }
          let m = Math.sign(u || 1) * (0.12 + r() * 0.5),
            [h, g] = p(1);
          for (let e = 0; e < 9; e++) {
            let n = (e / 9) * m;
            ((h += Math.sin(n) * 6.4), (g -= Math.cos(n) * 6.4));
            for (let r of [-1, 1]) {
              let i = n + r * 0.34;
              (s(
                [
                  [h + r * 2, g],
                  [h + r * 2 + Math.sin(i) * (32 - e), g - Math.cos(i) * (32 - e)],
                ],
                0.8,
                a(f * 1.18, d, 0.75),
              ),
                (t.fillStyle = a(f * (r > 0 ? 1.32 : 1.02), d, 1)),
                t.beginPath(),
                t.ellipse(
                  h + r * 2.3 * Math.cos(n),
                  g + r * 2.3 * Math.sin(n),
                  2.5,
                  4.9,
                  n + r * 0.3,
                  0,
                  6.3,
                ),
                t.fill());
            }
          }
        }
      if (e === 3)
        for (let e = 0; e < 34; e++) {
          let t = e / 34,
            n = cN * (0.16 + r() * 0.68),
            c = cN * (1 - (0.12 + 0.55 * t + r() * 0.12)),
            l = r() < 0.5 ? -1 : 1,
            u = cN * (0.16 + r() * 0.12),
            d = Math.max(8, Math.min(504, n + l * u));
          (s(
            [
              [n, cN],
              [n, c],
            ],
            5,
            a(0.2 + t * 0.15, 0.4),
          ),
            o(
              [n, c],
              [n + l * u * 0.45, c - cN * (0.2 + r() * 0.1)],
              [d, c - i(cN * 0.06)],
              7 + r() * 6,
              0.22 + t * 0.36 + i(0.07),
              r(),
              0.34,
            ));
        }
      t.restore();
    }
    return e;
  })();
// 14584
var uN = new CanvasTexture(lN ?? { width: 1, height: 1 });
// 14585
((uN.colorSpace = NoColorSpace),
  (uN.magFilter = LinearFilter),
  (uN.minFilter = LinearMipmapLinearFilter),
  (uN.generateMipmaps = !0),
  (uN.anisotropy = byQuality(16, 4)),
  (uN.premultiplyAlpha = !1),
  (uN.flipY = !1),
  (uN.needsUpdate = lN !== void 0));
// 14593
var dN = (e, t, n) => {
  let r = texture(uN, vec2(e.add(t.mul(0.98).add(0.01)).div(4), float(1).sub(n))).toVar();
  return vec4(r.rgb.div(max(r.a, 0.04)), r.a);
};
// 14597
function fN(e) {
  let t = new BufferGeometry();
  return (
    t.setAttribute(
      `position`,
      new Float32BufferAttribute(
        e.flatMap(({ at: e }) => e),
        3,
      ),
    ),
    t.setAttribute(
      `facing`,
      new Float32BufferAttribute(
        e.flatMap(({ facing: e }) => e),
        3,
      ),
    ),
    t.setAttribute(
      `side`,
      new Float32BufferAttribute(
        e.flatMap(({ across: e, part: t }) => [e, t]),
        2,
      ),
    ),
    packGeometry(t)
  );
}
// 14624
function pN(e, t, n) {
  let r = [];
  for (let i = 0; i < e; i++) {
    let a = (i / e) * Math.PI + 0.2 * i,
      o = Math.cos(a),
      s = Math.sin(a),
      c = e > 2 ? (i - 1) * 0.16 : 0,
      l = (e, n) => {
        let a = c + n * n * 0.1 * (i % 2 ? 1 : -1),
          l = (e - 0.5) * t;
        r.push({ at: [o * l - s * a, n, s * l + o * a], facing: [-s, 0, o], across: e, part: i });
      };
    for (let e = 0; e < n.length - 1; e++) {
      let t = n[e] ?? 0,
        r = n[e + 1] ?? 1;
      (l(0, t), l(1, t), l(1, r), l(0, t), l(1, r), l(0, r));
    }
  }
  return fN(r);
}
// 14644
function mN(e) {
  let t = [],
    n = [0, 0.16, 0.36, 0.58, 0.8, 1];
  for (let r = 0; r < e; r++) {
    let i = r / (e - 1),
      a = (r % 2) * Math.PI + Math.sin(r * 5.3) * 0.7,
      o = Math.cos(a),
      s = Math.sin(a),
      c = 0.08 + i * 0.46,
      l = 0.32 + 0.26 * Math.sin(Math.PI * (0.22 + i * 0.62)),
      u = 0.62 + i * 0.62,
      d = 0.98 - i * 0.24 + Math.sin(r * 3.1) * 0.1,
      f = 0.027 + 0.012 * Math.sin(Math.PI * i),
      p = Math.sin(r * 2.7) * 0.5,
      m = (e) => {
        let t = 0.012 + l * e * (1 - 0.12 * e),
          n = a + p * e * e * 0.7;
        return [Math.cos(n) * t, c + l * (u * e * 1.5 - d * e * e * 1.25), Math.sin(n) * t];
      },
      h = (t, n) => {
        let [i, a, c] = m(t),
          [l, u, d] = m(Math.max(0, t - 0.04)),
          [h, g, _] = m(Math.min(1, t + 0.04)),
          v = Math.hypot(h - l, _ - d),
          y = g - u,
          b = Math.hypot(v, y) || 1,
          x = [(-o * y) / b, v / b, (-s * y) / b],
          S = f * Math.min(1, 0.55 + t * 2) * (1 - Math.max(0, (t - 0.3) / 0.7) ** 1.7),
          C = p * t * 0.6;
        return {
          at: [i - s * S * n, a + S * n * C, c + o * S * n],
          facing: x,
          across: n * 0.5 + 0.5,
          part: r / e,
        };
      };
    for (let e = 0; e < n.length - 1; e++) {
      let r = n[e] ?? 0,
        i = n[e + 1] ?? 1;
      (t.push(h(r, -1), h(r, 1), h(i, 1)), i < 1 && t.push(h(r, -1), h(i, 1), h(i, -1)));
    }
  }
  for (let e of [0.5, 2.1]) {
    let n = Math.cos(e) * 0.013,
      r = Math.sin(e) * 0.013,
      i = [-r * 70, 0.3, n * 70],
      a = (e, t) => ({
        at: [n * e * (1 - t * 0.7), t * 0.62, r * e * (1 - t * 0.7)],
        facing: i,
        across: e * 0.5 + 0.5,
        part: 0.1,
      });
    t.push(a(-1, 0), a(1, 0), a(1, 1), a(-1, 0), a(1, 1), a(-1, 1));
  }
  return fN(t);
}
// 14700
function hN(e) {
  let t = [];
  for (let n = 0; n < e; n++) {
    let e = n * 2.2,
      r = Math.cos(e) * 0.07 * n,
      i = Math.sin(e) * 0.07 * n,
      a = 0.95 - n * 0.13,
      o = (n, o, s, c, l = n * a) =>
        t.push({
          at: [r + o + Math.cos(e) * 0.18 * n * n, l, i + s + Math.sin(e) * 0.18 * n * n],
          facing: [0, 1, 0],
          across: 0,
          part: c,
        });
    (o(0, -0.004, 0, 0), o(0, 0.004, 0, 0), o(1, 0, 0, 0));
    for (let [e, t] of [
      [1, 0.35],
      [-1, 0.52],
    ])
      (o(t, 0, 0, 0), o(t + 0.12, e * 0.07, 0.02, 0), o(t + 0.05, e * 0.04, -0.015, 0));
    for (let e = 0; e < 7; e++) {
      let t = (e / 7) * Math.PI * 2,
        n = t + ((Math.PI * 2) / 7) * 0.82,
        r = 0.024;
      (o(1, 0, 0, 1),
        o(1, Math.cos(t) * r, Math.sin(t) * r, 1, a + 0.018),
        o(1, Math.cos(n) * r, Math.sin(n) * r, 1, a + 0.018));
    }
    for (let e = 0; e < 3; e++) {
      let t = (e / 3) * Math.PI * 2,
        n = t + (Math.PI * 2) / 3;
      (o(1, 0, 0, 2, a + 0.022),
        o(1, Math.cos(t) * 0.009, Math.sin(t) * 0.009, 2, a + 0.012),
        o(1, Math.cos(n) * 0.009, Math.sin(n) * 0.009, 2, a + 0.012));
    }
  }
  return fN(t);
}
// 14738
var gN = pN(2, 2.5, [0, 1]);
// 14739
var _N = byQuality(
    [
      { plant: 0, shape: pN(3, 0.92, [0, 0.45, 1]), count: 13e4, side: 7, reach: 56 },
      { plant: 1, shape: gN, count: 11e4, side: 5, reach: 120 },
      { plant: 2, shape: mN(8), count: 1e5, side: 9, reach: 72 },
      { plant: 3, shape: hN(3), count: 2e4, side: 5, reach: 46 },
    ],
    [
      { plant: 0, shape: pN(3, 0.92, [0, 0.45, 1]), count: 44e3, side: 5, reach: 38 },
      { plant: 1, shape: gN, count: 62e3, side: 5, reach: 120 },
      { plant: 2, shape: mN(8), count: 34e3, side: 6, reach: 44 },
      { plant: 3, shape: hN(3), count: 8e3, side: 4, reach: 32 },
    ],
  );
// 14753
var vN = [
    { plant: 0, shape: pN(2, 1.5, [0, 1]), count: 7e3, side: 5, reach: 34 },
    { plant: 2, shape: mN(5), count: 4500, side: 5, reach: 34 },
  ];
// 14757
var yN = 512;
// 14758
var bN = (e) => {
    let t = 7,
      n = () => (t = (t * 16807) % 0x7fffffff) / 0x7fffffff,
      r = e.map((e) => {
        let t = Math.round(Math.sqrt(e.count / e.side ** 2)),
          n = t ** 2;
        return { ...e, across: t, each: n, rows: Math.ceil((n * e.side ** 2) / yN), from: 0 };
      }),
      i = 0;
    for (let e of r) ((e.from = i), (i += e.rows));
    let a = new Float32Array(yN * i * 4);
    for (let { side: e, across: t, each: i, from: o } of r) {
      let r = Array.from({ length: i }, (e, t) => t);
      for (let s = 0; s < e ** 2; s++)
        for (let c of r) {
          let r = ((c % t) + n() * 0.98) / t,
            l = (Math.floor(c / t) + n() * 0.98) / t;
          a.set([((s % e) + r) / e, (Math.floor(s / e) + l) / e, n(), n()], (o * yN + s * i + c) * 4);
        }
    }
    return { parts: r, rows: i, seeds: a };
  };
// 14780
var xN = (e, t, n, r) => {
    let i = e.xy.mul(t).floor().add(0.5).mul(float(n).div(t));
    return e.xy.mul(n).add(floor(r.sub(i).div(n).add(0.5)).mul(n));
  };
// 14784
function SN({ parts: e, rows: t, seeds: n }, r, i) {
  let a = new DataTexture(n, yN, t, RGBAFormat, FloatType);
  a.needsUpdate = !0;
  let o = texture(a, uv_()).toVar(),
    s = uv_().y.mul(t),
    c = (t) => e.slice(1).reduce((e, n) => s.greaterThan(n.from).select(float(t(n)), e), float(t(e[0]))),
    l = c(({ plant: e }) => Number(e === 1)).toVar(),
    u = c(({ plant: e }) => Number(e === 2)).toVar(),
    d = c(({ plant: e }) => Number(e === 3)).toVar(),
    f = c((e) => e.reach).toVar(),
    p = c((e) => e.reach * (1 - 1 / e.side)).toVar(),
    m = xN(
      o,
      c((e) => e.side),
      f.mul(2),
      r,
    ).toVar(),
    h = (e) => {
      let t = fract(e.div(220).add(0.5)).sub(0.5).mul(220),
        n = t.abs();
      return e.add(
        step(n, ROAD_HALF + 0.9)
          .mul(t.sign())
          .mul(ROAD_HALF + 0.9 + 0.2),
      );
    },
    g = roadLine(m),
    _ = g.x.lessThan(g.y),
    v = vec2(_.select(h(m.x), m.x), _.select(m.y, h(m.y))).toVar(),
    y = fieldNear(v).toVar(),
    b = fieldWay(v).toVar(),
    x = b.x,
    S = b6(x, [0, 0, 1, 0, 0, 0]),
    C = b6(x, [0, 1, 0, 0, 0, 0]),
    w = b6(x, [0, 0, 0, 0, 1, 0]),
    T = b6(x, [0, 0, 0, 0, 0, 1]),
    E = rb(v, y, b),
    D = vec2(fieldNear(v.add(vec2(1, 0))).x.sub(fieldNear(v.sub(vec2(1, 0))).x), fieldNear(v.add(vec2(0, 1))).x.sub(fieldNear(v.sub(vec2(0, 1))).x)),
    O = D.div(max(length(D), 0.01)),
    k = floor(E.across.div(0.94).add(0.5)).mul(0.94).sub(E.across).mul(0.93).mul(S).mul(step(0.3, y.x)),
    A = v.add(E.isTurned.select(O.mul(k), E.isAlongZ.select(vec2(k, 0), vec2(0, k)))).toVar(),
    j = A.sub(r),
    ee = length(vec3(j.x, j.y, i)),
    te = noise(),
    ne = roadLine(A),
    M = min(ne.x, ne.y),
    re = texture3D(te, vec3(A.x.div(11), 0.4, A.y.div(11))).r.toVar(),
    N = texture3D(te, vec3(A.x.div(3.1), 0.8, A.y.div(3.1))).r.toVar(),
    ie = fieldTint(A).toVar(),
    ae = trailTexture(A),
    oe = trackAt(A),
    se = smoothstep(
      -0.2,
      0.3,
      y.x.add(S6(texture3D(te, vec3(A.x.div(7.3), 0.2, A.y.div(7.3))).r)).add(o.z.sub(0.5).mul(1.5)),
    ).toVar(),
    ce = fract(o.z.mul(7.31).add(o.w.mul(3.7))),
    le = smoothstep(p, p.mul(0.86), ee.add(ce.mul(p).mul(0.34))),
    ue = mix(float(1), smoothstep(p.mul(0.2), p.mul(0.25), ee.add(ce.mul(p).mul(0.12))).mul(smoothstep(13, 3, i)), l),
    de = smoothstep(ROAD_HALF + 0.75, ROAD_HALF + 2.6, M.add(N.sub(0.5).mul(1.9))),
    fe = y.y,
    pe = smoothstep(2.6, 1.9, fe),
    me = smoothstep(0.75, 0.45, fe.sub(0.88).abs()),
    he = smoothstep(-1, 1, y.w),
    ge = y.z,
    _e = ab(E.across, float(0.5)).mul(w).mul(se).toVar(),
    ve = sb(E.across, N).mul(T).mul(se).toVar(),
    ye = mix(float(0.3), float(0.95), smoothstep(0.24, 0.66, re.mul(0.7).add(N.mul(0.3))))
      .mul(mix(float(0.42), float(1), smoothstep(ROAD_HALF + 1, ROAD_HALF + 4.6, M)))
      .add(smoothstep(7, 3.4, ge).mul(0.55)),
    be = de
      .mul(me.mul(pe).oneMinus())
      .mul(pe.mul(0.72).oneMinus())
      .mul(mix(float(1), step(0.62, re.add(o.z.mul(0.35))).mul(0.4), he))
      .mul(smoothstep(1.7, 2.7, ge.add(N.sub(0.5)))),
    xe = o.z.mul(0.3).add(re.sub(0.5).mul(0.9)).add(N.sub(0.5).mul(0.7)).add(0.2),
    Se = mix(float(1), smoothstep(0.08, -0.08, ae.sub(max(xe, 0.03))), step(0.02, ae)),
    Ce = smoothstep(0.01, 0.24, ae),
    we = max(max(w.mul(_e.oneMinus()), T), b6(x, [1, 0, 0, 0, 0, 0])).mul(se),
    Te = max(w, T).mul(se),
    Ee = smoothstep(50, 30, ee.add(ce.mul(14))),
    et = be
      .mul(mix(float(1), smoothstep(7, 0.5, i), we))
      .mul(mix(float(1), Ee, Te))
      .mul(le)
      .mul(ue)
      .mul(Se),
    tt = S.mul(se).toVar(),
    nt = mix(float(0.7), float(1), smoothstep(0, 3.6, y.x.add(N.sub(0.5).mul(3)))),
    rt = C.mul(se),
    it = smoothstep(0.42, 0.26, E.across.div(24).fract().sub(0.5).mul(24).abs().sub(1).abs()).mul(rt),
    at = texture3D(te, vec3(A.x.div(31), 0.23, A.y.div(31))),
    ot = smoothstep(0.6, 0.7, at.r.add(N.sub(0.5).mul(0.16)))
      .mul(rt)
      .toVar(),
    st = se.oneMinus().mul(step(0.5, texture3D(te, vec3(A.x.div(23), 0.11, A.y.div(23))).g.add(o.w.sub(0.5).mul(0.3)))),
    ct = mix(mix(mix(tt.oneMinus(), float(1), l), step(0.5, tt), u), st, d),
    lt = ie.w.mul(nt).add(_e.mul(0.13).mul(smoothstep(1.5, 9, i).mul(0.5).oneMinus())),
    ut = mix(mix(float(0.8), float(1.16), re).mul(mix(float(0.88), float(1.1), N)), float(0.96), l.mul(0.6)),
    dt = mix(mix(ye.mul(0.92), lt.mul(ut), se), ye.mul(1.05).add(0.1), d).mul(mix(float(0.78), float(1.22), o.z)),
    ft = vec2(shared.foot.x, shared.foot.y).sub(A),
    pt = max(length(ft), 1).toVar(),
    mt = ft.div(pt),
    ht = vec2(mt.y, mt.x.negate()),
    gt = smoothstep(96, 24, pt).toVar(),
    _t = smoothstep(37, 21, pt.add(re.sub(0.5).mul(16))).toVar(),
    vt = smoothstep(1.5, 9, i),
    yt = dt
      .mul(et)
      .mul(_t.mul(vt).mul(1.4).oneMinus().max(0))
      .mul(ct)
      .mul(mix(float(1), float(0.5), _t))
      .mul(oe.z.mul(0.6).oneMinus())
      .mul(max(it, ve.y).mul(0.93).oneMinus())
      .mul(ot.mul(0.38).oneMinus())
      .mul(mix(float(1), float(1.06), l)),
    bt = texture3D(
      te,
      vec3(
        A.x.div(46).sub(ht.x.mul(shared.seconds).mul(0.3)),
        shared.seconds.mul(0.05),
        A.y.div(46).sub(ht.y.mul(shared.seconds).mul(0.3)),
      ),
    ).r.toVar(),
    xt = sin(shared.seconds.mul(15).add(o.w.mul(40)).add(A.x)).mul(gt.mul(0.15).add(0.03)),
    St = mix(float(1), float(0.74), tt),
    Ct = mix(bt.mul(0.62).add(0.05), bt.mul(0.62).add(0.52).add(_t.mul(0.5)), gt)
      .add(xt)
      .add(max(ot.mul(0.75), Ce.mul(0.8)))
      .mul(St)
      .mul(max(_e, ve.x).mul(0.6).oneMinus())
      .mul(max(_e, w).mul(vt).mul(0.75).oneMinus()),
    wt = ht
      .mul(mix(float(0.9), float(0.4), gt))
      .add(mt.mul(mix(float(0.5), float(0.95), gt)))
      .mul(Ct),
    Tt = vec2(cos(o.w.mul(6.283)), sin(o.w.mul(6.283))).mul(o.z.mul(0.2).add(max(_e, ve.x).mul(1.1))),
    Et = clamp(length(oe.xy), 0, 1),
    en = mix(wt.add(Tt), oe.xy.mul(1.9).add(Tt), Et),
    tn = mix(
      mix(float(sN.Grass), float(sN.Seeded), step(0.42, re.add(o.z.sub(0.5).mul(0.7))).mul(step(0.5, dt))),
      mix(mix(float(sN.Grass), float(sN.Wheat), C), float(sN.Broad), S),
      step(0.5, se),
    ),
    nn = S.mul(se)
      .greaterThan(0.5)
      .select(E.isAlongZ.select(0.25, 0).add(o.w.sub(0.5).mul(0.05)).add(0.03), o.w.mul(0.9).add(0.03)),
    rn = mix(ie.xyz.mul(C.mul(0.14).oneMinus()), vec3(0.36, 0.265, 0.105), max(max(_e, w.mul(0.2)), ve.x.mul(0.75))),
    an = mix(x6(A, y.z), rn, se),
    on = mix(vec3(dot(an, vec3(0.32, 0.5, 0.18))), an, 0.8),
    sn = mix(float(1), float(0.35), l).mul(vt.mul(0.6).oneMinus()).mul(C.mul(se).mul(0.62).oneMinus()),
    cn = on
      .mul(mix(vec3(1), mix(vec3(0.84, 0.86, 0.82), vec3(1.1, 1.08, 1.02), smoothstep(0.35, 0.65, at.g)), rt))
      .mul(cloudShade(A))
      .mul(mix(float(1), mix(float(0.7), float(1.28), o.z), sn))
      .mul(mix(vec3(1), mix(vec3(1.14, 0.95, 0.74), vec3(0.86, 1.05, 1), o.w), sn))
      .mul(mix(vec3(1), vec3(0.62, 0.5, 0.4), Ce.mul(o.w.mul(0.5).add(0.5)))),
    ln = A.sub(m),
    un = new RenderTarget(yN, t, {
      count: 3,
      type: HalfFloatType,
      format: RGBAFormat,
      magFilter: NearestFilter,
      minFilter: NearestFilter,
      depthBuffer: !1,
      generateMipmaps: !1,
    }),
    dn = new NodeMaterial();
  ((dn.name = `grass table`),
    (dn.fragmentNode = outputStruct(
      vec4(
        ln.x,
        ln.y,
        landHeight(A).add(
          _e
            .mul(_e)
            .mul(cb * 0.8)
            .mul(oe.z.mul(0.8).oneMinus()),
        ),
        yt,
      ),
      vec4(en.x, en.y, tn.add(nn), _t.mul(0.9).add(step(0.5, Et))),
      vec4(cn, bt.mul(gt.add(0.35))),
    )),
    (dn.depthTest = dn.depthWrite = !1));
  let fn = new QuadMesh(dn);
  return {
    seeds: a,
    pages: un.textures,
    draw(e) {
      let t = e.getRenderTarget();
      (e.setRenderTarget(un), fn.render(e), e.setRenderTarget(t));
    },
  };
}
// 14979
function CN(e, t, n, r, i) {
  let { plant: a, shape: o, side: s, reach: c, each: l } = e,
    u = a === 0 || a === 1,
    d = a === 1,
    f = new InstancedBufferGeometry();
  f.setIndex(o.index);
  for (let e of [`position`, `facing`, `side`]) f.setAttribute(e, o.getAttribute(e));
  let p = Array.from({ length: s ** 2 }, (e, t) => ({
      tile: t,
      x: (((t % s) + 0.5) / s) * c * 2,
      z: ((Math.floor(t / s) + 0.5) / s) * c * 2,
      away: 0,
    })),
    m = uniformArray(
      p.map(({ tile: e }) => e),
      `float`,
    ),
    h = new MeshLambertNodeMaterial({ side: 2 }),
    g = uniform(l, `uint`),
    _ = instanceIndex.div(g),
    v = instanceIndex.sub(_.mul(g)).mul(7919).mod(l),
    y = m.element(_).mul(l).add(float(v)).add(0.5).toVar(),
    b = floor(y.div(yN)),
    x = vec2(y.sub(b.mul(yN)).div(yN), b.add(e.from + 0.5).div(t)),
    S = texture(n.seeds, x).level(0).toVar(),
    [C, w, T] = n.pages.map((e) => texture(e, x).level(0).toVar()),
    E = c * 2,
    D = c * (1 - 1 / s),
    O = xN(S, float(s), E, r).add(C.xy).toVar(),
    k = C.w,
    A = O.sub(r),
    j = length(vec3(A.x, A.y, i)),
    ee = fract(w.z).sub(0.03).mul(6.283),
    te = cos(ee),
    ne = sin(ee),
    M = (e, t) => vec2(e.mul(te).sub(t.mul(ne)), e.mul(ne).add(t.mul(te))),
    re = attribute(`facing`, `vec3`),
    N = attribute(`side`, `vec2`),
    ie = positionGeometry.y,
    ae = u
      ? mix(float(0.78), float(1.1), smoothstep(0.1, 0.8, k))
      : float(a === 2 ? 1.15 : 1)
          .mul(j.div(a === 2 ? 90 : 34).add(1))
          .mul(S.z.mul(0.4).add(0.8)),
    oe = step(sN.Broad - 0.5, w.z),
    se = d ? oe.mul(step(0.5, N.y)).oneMinus() : float(1),
    ce = M(positionGeometry.x, positionGeometry.z).mul(ae).mul(se).toVar(),
    le = step(0.95, w.w),
    ue = max(length(w.xy), 0.001).toVar(),
    de = min(ue, 2.2).mul(ie),
    fe = w.xy.div(ue).toVar(),
    pe = dot(ce, fe),
    me = mix(ce, fe.mul(pe.abs().mul(1.15)).add(ce.sub(fe.mul(pe)).mul(0.55)), le),
    he = fe.mul(sin(de).mul(ie).mul(k)),
    ge = max(cos(de).mul(ie), ie.mul(0.05)).mul(k).mul(le.mul(0.8).oneMinus());
  h.positionNode = k
    .lessThan(0.03)
    .select(
      vec3(O.x, C.z.sub(4), O.y),
      vec3(O.x.add(me.x).add(he.x), C.z.add(ge).sub(0.02), O.y.add(me.y).add(he.y)),
    );
  let _e = varying(T.xyz),
    ve = varying(ie),
    ye = varying(clamp(T.w, 0, 1)),
    be = varying(max(fract(w.w).div(0.9), le.mul(0.5))),
    xe = varying(N.x),
    Se = varying(N.y),
    Ce = varying(S.w),
    we = normalize(positionWorld.sub(cameraPosition)),
    Te = normalize(vec2(shared.sun.x, shared.sun.z)),
    Ee = normalize(we.xz),
    et = Te.mul(smoothstep(0.35, -0.75, dot(Ee, Te)).mul(0.5)),
    tt = smoothstep(1.5, 9, i),
    nt = varying(max(smoothstep(d ? 34 : 14, d ? D * 0.8 : 46, j), tt.mul(0.9))),
    rt = max(dot(we, shared.sun), 0),
    it = pow(rt, 5),
    at,
    ot;
  if (u) {
    let e = varying(floor(w.z)),
      t = dN(floor(e.add(0.5)), xe, ve).toVar();
    h.maskNode = t.a.greaterThan(mix(float(d ? 0.3 : 0.42), float(0.13), nt));
    let n = smoothstep(0.4, 0.8, t.b),
      r = mix(vec3(1.18, 0.96, 0.7), vec3(0.84, 1.04, 0.98), t.g),
      i = mix(float(0.24), float(1.3), smoothstep(0, 0.85, ve)),
      a = t.r.mul(2.3).mul(i);
    at = _e
      .mul(mix(a, float(0.94), nt.mul(e.greaterThan(2.5).select(0.45, 0.86))))
      .mul(mix(r, vec3(1), max(nt.mul(0.7), e.sub(1).abs().sub(1).abs().oneMinus().max(0).mul(0.6))));
    let o = e.greaterThan(1.5).select(vec3(1.22, 1.1, 0.92), mix(vec3(1.9, 1.35, 1), vec3(1.35, 0.92, 0.8), Ce));
    ((at = at.mul(mix(vec3(1), o, n.mul(tt.mul(0.8).oneMinus())))),
      (ot = at
        .mul(vec3(1, 0.74, 0.34))
        .mul(ve.mul(0.8).add(0.2))
        .mul(it.mul(0.85).add(0.05))
        .mul(tt.mul(0.7).oneMinus())));
    let s = t.g.sub(0.5).mul(nt.oneMinus());
    h.normalNode = transformNormalToView(normalize(vec3(et.x.add(s.mul(0.9)), 1, et.y.sub(s.mul(0.7)))));
  } else if (a === 2) {
    let e = M(re.x, re.z),
      t = normalize(varying(vec3(e.x.add(w.x.mul(ie).mul(0.6)), re.y, e.y.add(w.y.mul(ie).mul(0.6))))),
      n = xe.sub(0.5).mul(2),
      r = smoothstep(0.16, 0.05, n.abs()),
      i = varying(vec3(M(re.z, re.x.negate()).x, 0, M(re.z, re.x.negate()).y)),
      a = normalize(t.add(i.mul(n.sign()).mul(0.4))),
      o = dot(a, we).negate(),
      s = a.mul(clamp(o.mul(5), -1, 1)),
      c = sin(n.mul(21)).mul(0.06).mul(nt.oneMinus()),
      l = mix(float(0.2), float(1.32), smoothstep(0.04, 0.72, ve)),
      u = mix(vec3(1.2, 1, 0.62), vec3(0.8, 1.02, 0.9), fract(Ce.mul(7).add(Se.mul(3.7))));
    at = _e
      .mul(u)
      .mul(l)
      .mul(r.mul(0.45).add(c).add(1))
      .mul(mix(float(1.18), float(1), nt));
    let d = smoothstep(0.72, 1, Se.add(Ce.mul(0.3))).mul(smoothstep(0.5, 0.9, fract(Ce.mul(13).add(Se.mul(9)))));
    at = mix(at, vec3(0.13, 0.1, 0.045).mul(l), d.mul(0.5));
    let f = dot(s, shared.sun),
      p = clamp(f.negate().mul(1.6), 0, 1).mul(smoothstep(0.12, 0.7, ve));
    ((ot = at
      .mul(vec3(2.1, 1.75, 0.5))
      .mul(p.mul(rt.mul(0.9).add(0.35)))
      .add(at.mul(0.05))),
      (h.normalNode = transformNormalToView(normalize(mix(s, vec3(et.x, 1, et.y), mix(float(0.42), float(0.85), nt))))));
  } else {
    let e = Ce.lessThan(0.5).select(
        vec3(0.6, 0.58, 0.5),
        Ce.lessThan(0.82).select(vec3(0.5, 0.31, 0.04), vec3(0.25, 0.11, 0.22)),
      ),
      t = Ce.lessThan(0.5).select(vec3(0.6, 0.36, 0.03), vec3(0.12, 0.05, 0.02));
    ((at = Se.lessThan(0.4).select(vec3(0.05, 0.075, 0.02), Se.lessThan(1.4).select(e, t))),
      (ot = at.mul(it.mul(0.6).add(0.06))),
      (h.normalNode = transformNormalToView(normalize(vec3(et.x, 1, et.y)))));
  }
  h.colorNode = at
    .mul(mix(float(0.9), float(1.3), ye))
    .mul(mix(vec3(1), vec3(0.66, 0.53, 0.42), be))
    .mul(mix(vec3(1), vec3(1.5, 1.2, 1.05), varying(le)));
  let st = varying(length(O.sub(vec2(shared.foot.x, shared.foot.y))).sub(ringUniforms.radius)),
    ct = mix(float(0.36), float(0.05), smoothstep(0.05, 0.75, ve)),
    lt = smoothstep(1.35, 0.3, st.abs())
      .mul(0.95)
      .mul(varying(ringDashes(O)))
      .add(
        smoothstep(-7, 0, st)
          .mul(smoothstep(0.4, 0, st))
          .mul(0.05),
      )
      .mul(ct);
  ((h.emissiveNode = ot.add(ringUniforms.color.mul(lt).mul(ringUniforms.strength))),
    (function (e) {
      let t = varying(fv(positionWorld, length(positionWorld.sub(cameraPosition))));
      return ((e.outputNode = vec4(mix(clamp(output.rgb, 0, 100), pv, t), output.a)), (e.fog = !1), e);
    })(h));
  let ut = new Group(),
    dt = new Mesh(f, h);
  ((dt.frustumCulled = !1),
    (dt.receiveShadow = !d),
    (dt.onBeforeRender = (e) => {
      wN = e;
    }),
    ut.add(dt));
  let ft = new Map(),
    pt = (e, t, n) => {
      if (a !== 2 || !g4()) return !0;
      let r = Math.round(e) * 100003 + Math.round(t),
        i = ft.get(r);
      return (
        i === void 0 && (ft.size > 4e3 && ft.clear(), (i = _4(e, t, n + 1, CROP.Rows)), ft.set(r, i)),
        i
      );
    };
  return {
    group: ut,
    setShare(e) {
      g.value = Math.max(1, Math.round(l * e));
    },
    show(e, t, n) {
      let r = (c / s) * 1.42,
        i = p.filter((i) => {
          let a = i.x + Math.floor((e - i.x) / E + 0.5) * E,
            o = i.z + Math.floor((t - i.z) / E + 0.5) * E;
          return (
            (i.away = Math.hypot(a - e, o - t)),
            Math.hypot(i.away, n) - r < D && !(d && n > 13) && hM(a, heightAt(a, o), o, r + 4) && pt(a, o, c / s)
          );
        });
      (i.sort((e, t) => e.away - t.away).forEach(({ tile: e }, t) => (m.array[t] = e)),
        (f.instanceCount = i.length * g.value),
        (dt.visible = i.length > 0));
    },
  };
}
// 15172
var wN;
// 15173
function createGrass(e) {
  let t = uniform(new Vector2()),
    n = uniform(0),
    r = bN(e ? vN : _N),
    i = SN(r, t, n),
    a = r.parts.map((e) => CN(e, r.rows, i, t, n));
  return {
    objects: a.map(({ group: e }) => e),
    setShare(e) {
      for (let t of a) t.setShare(e);
    },
    update(r) {
      let o = r.matrixWorld.elements,
        s = -(o[8] ?? 0),
        c = -(o[10] ?? 1),
        l = Math.hypot(s, c) || 1,
        u = r.position.x + (s / l) * 20,
        d = r.position.z + (c / l) * 20;
      (t.value.set(u, d),
        (n.value = Math.max(0, r.position.y - heightAt(r.position.x, r.position.z) - 8) * 0.8),
        mM(r));
      let f = !1;
      for (let e of a) (e.show(u, d, n.value), (f ||= e.group.children[0]?.visible ?? !1));
      wN && (e || drawTracks(wN), f && i.draw(wN));
    },
  };
}

export { createGrass };
