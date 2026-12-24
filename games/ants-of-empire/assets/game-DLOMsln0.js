import {
  i as D0,
  a as m0,
  s as Ve,
  e as l0,
  b as ft,
  c as z0,
  d as vt,
  f as Dt,
  g as h0,
  h as Ct,
  j as $0,
  t as y,
  l as y0,
  k as Nt,
  m as nt,
  r as Be,
  n as j0,
  o as Ae,
  p as At,
  q as gt,
  u as Pe,
  v as w0,
  w as ut,
  x as T0,
  y as ee,
  z as Ge,
  A as he,
  B as Ke,
  C as ht,
  D as Ne,
  E as Oe,
  F as Ht,
  G as Ot,
  H as Xe,
  I as Ye,
  J as Mt,
  K as Ze,
  L as bt,
  M as Qe,
  N as Je,
} from './index-Cm8bdb08.js';
import {
  M as Z0,
  V as v0,
  E as Ie,
  C as Q0,
  B as se,
  F as X0,
  a as de,
  G as Fe,
  b as oe,
  D as B0,
  c as Pt,
  d as ts,
  R as es,
  e as ie,
  f as ss,
  L as ae,
  g as os,
  h as It,
  T as Te,
  S as je,
  I as Y0,
  P as ne,
  i as rt,
  A as is,
  j as as,
  k as Le,
  l as ns,
  m as ot,
  n as Re,
  o as fe,
  p as rs,
  q as cs,
  H as ls,
  r as ue,
  s as hs,
  t as ds,
  O as fs,
  W as us,
  u as ms,
} from './three-WgRMfEk8.js';
function gs(e, t, s) {
  const r = new Uint8Array(175616);
  let n = 1 / 0,
    a = 1 / 0,
    c = 1 / 0,
    d = -1 / 0,
    l = -1 / 0,
    f = -1 / 0;
  for (let b = 0; b < e.length; b += 3)
    ((n = Math.min(n, e[b])),
      (a = Math.min(a, e[b + 1])),
      (c = Math.min(c, e[b + 2])),
      (d = Math.max(d, e[b])),
      (l = Math.max(l, e[b + 1])),
      (f = Math.max(f, e[b + 2])));
  const m = 54 / Math.max(d - n, l - a, f - c),
    h = new Float32Array(e.length);
  for (let b = 0; b < e.length; b += 3)
    ((h[b] = 1 + (e[b] - n) * m),
      (h[b + 1] = 1 + (e[b + 1] - a) * m),
      (h[b + 2] = 1 + (e[b + 2] - c) * m));
  for (let b = 0; b < t.length; b += 3) {
    const w = 3 * t[b],
      $ = 3 * t[b + 1],
      S = 3 * t[b + 2],
      k = h[w],
      T = h[w + 1],
      P = h[w + 2],
      V = h[$] - k,
      N = h[$ + 1] - T,
      X = h[$ + 2] - P,
      g = h[S] - k,
      p = h[S + 1] - T,
      u = h[S + 2] - P,
      C =
        1 +
        Math.floor(
          Math.max(Math.abs(V), Math.abs(N), Math.abs(X), Math.abs(g), Math.abs(p), Math.abs(u)),
        );
    for (let z = 0; z <= C; z++) {
      const D = k + (z * V) / C,
        R = T + (z * N) / C,
        j = P + (z * X) / C;
      for (let A = 0; A <= C - z; A++)
        r[((D + (A * g) / C) | 0) + 56 * ((R + (A * p) / C) | 0) + 3136 * ((j + (A * u) / C) | 0)] = 1;
    }
  }
  const v = [];
  for (let b = 0; b < 16; b++) {
    const w = b * 2.39996323,
      $ = (b + 0.5) / 16,
      S = Math.sqrt(1 - $ * $);
    v.push([S * Math.cos(w), $, S * Math.sin(w)]);
  }
  const x = new Float32Array((e.length / 3) * 2);
  for (let b = 0, w = 0; b < e.length; b += 3, w += 2) {
    let $ = 0;
    const S = h[b],
      k = h[b + 1],
      T = h[b + 2];
    for (let N = 0; N < v.length; N++) {
      const X = v[N];
      for (let g = 1.6; g < 13; g += 1.38) {
        const p = S + X[0] * g,
          u = k + X[1] * g,
          C = T + X[2] * g;
        if (p < 0 || C < 0 || p >= 56 || u >= 56 || C >= 56) break;
        if (r[(p | 0) + (u | 0) * 56 + (C | 0) * 3136]) {
          $ += 1 - g * 0.054;
          break;
        }
      }
    }
    const P = 1 - $ / v.length;
    x[w] = 0.19 + 0.88 * P * P;
    let V = 0;
    for (let N = 0; N < s.length; N++) {
      const X = s[N],
        g = X[0],
        p = (e[b] - g[0]) ** 2 + (e[b + 1] - g[1]) ** 2 + (e[b + 2] - g[2]) ** 2;
      V += Math.max(0, 1 - p / (X[1] * X[1])) ** 2;
    }
    x[w + 1] = Math.min(1.5, V);
  }
  return x;
}
const K = (e, t = 0.07, s = 0, o = 0, i = 0.5) => ({ color: e, gloss: t, glow: s, team: o, grain: i }),
  k0 = K(11627050, 0.32, 0, 0, 0.32),
  U = K(16761692, 0.5, 0.05, 0, 0.22),
  Q = K(14194235, 0.3, 0.04, 0, 0.32),
  M0 = K(1232313, 0.16, 0.13, 1, 0.28),
  b0 = K(556407, 0.16, 0.06, 1, 0.48),
  I0 = K(873045, 0.35, 0.03, 1, 0.23),
  ct = K(16748820, 0.18, 1.05, 0, 0.08),
  C0 = K(16764006, 0.15, 1.35, 0, 0.07),
  q = Math.PI * 2,
  p0 = (e, t) => [e[0] + t[0], e[1] + t[1], e[2] + t[2]],
  ps = (e, t) => [e[0] - t[0], e[1] - t[1], e[2] - t[2]],
  Xt = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  me = (e, t) => [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]],
  qt = (e) => Xt(e, 1 / (Math.hypot(...e) || 1)),
  M = (e, t, s) => [Math.sin(t) * e, s, Math.cos(t) * e],
  s0 = [-1, 1],
  ge = new Map(),
  q0 = new v0();
class vs {
  xyz = [];
  rgb = [];
  facets = [];
  finish = [];
  motion = [];
  frame = new Z0();
  anim = 0;
  phase = 0;
  seed = 513;
  starts = [];
  bundle(t) {
    const s = this.starts.length;
    (t(), this.starts.length > s && (this.starts.length = s + 1));
  }
  growth() {
    const t = this.xyz,
      s = new Float32Array((t.length / 3) * 4);
    for (let o = 0; o < this.starts.length; o++) {
      const i = this.starts[o],
        r = this.starts[o + 1] ?? t.length;
      let n = 1 / 0,
        a = 1 / 0,
        c = 1 / 0,
        d = -1 / 0,
        l = -1 / 0,
        f = -1 / 0;
      for (let m = i; m < r; m += 3)
        ((n = Math.min(n, t[m])),
          (a = Math.min(a, t[m + 1])),
          (c = Math.min(c, t[m + 2])),
          (d = Math.max(d, t[m])),
          (l = Math.max(l, t[m + 1])),
          (f = Math.max(f, t[m + 2])));
      for (let m = (i / 3) * 4; m < (r / 3) * 4; m += 4)
        ((s[m] = (n + d) * 0.5),
          (s[m + 1] = a),
          (s[m + 2] = (c + f) * 0.5),
          (s[m + 3] = Math.max(l - a, 0.035)));
    }
    return s;
  }
  lights = [];
  illumination(t, s) {
    (q0.set(...t).applyMatrix4(this.frame),
      this.lights.push([[q0.x, q0.y, q0.z], s * this.frame.getMaxScaleOnAxis()]));
  }
  rnd = () => (
    (this.seed = (Math.imul(this.seed, 1664525) + 1013904223) | 0),
    (this.seed >>> 0) / 4294967296
  );
  place(t, s, o, i, r = 0, n = 0) {
    const a = this.frame;
    ((this.frame = a.clone().multiply(
      new Z0()
        .makeRotationFromEuler(new Ie(r, s, n, 'YXZ'))
        .scale(new v0(...(typeof o == 'number' ? [o, o, o] : o)))
        .setPosition(...t),
    )),
      i(),
      (this.frame = a));
  }
  animate(t, s, o) {
    const i = this.anim,
      r = this.phase;
    ((this.anim = t), (this.phase = s), o(), (this.anim = i), (this.phase = r));
  }
  vertex(t, s, o = 1, i = 1) {
    const {
      color: r,
      gloss: n,
      glow: a,
      team: c,
      grain: d,
    } = typeof s == 'number' ? { color: s, gloss: 0.055, glow: 0, team: 0, grain: 0.95 } : s;
    let l = ge.get(r);
    (l || ((l = new Q0(r)), ge.set(r, l)),
      q0.set(...t).applyMatrix4(this.frame),
      this.xyz.push(q0.x, q0.y, q0.z),
      this.rgb.push(l.r * o, l.g * o, l.b * o),
      this.finish.push(n, a, c, d),
      this.motion.push(this.anim, this.phase, i));
  }
  quad(t, s, o, i) {
    this.facets.push(t, s, o, o, i, t);
  }
  surface(t, s, o, i, r = !1) {
    this.starts.push(this.xyz.length);
    const n = this.xyz.length / 3,
      a = t + (r ? 0 : 1);
    for (let c = 0; c <= s; c++)
      for (let d = 0; d < a; d++) {
        const [l, f, m] = i(d / t, c / s, d, c);
        if ((this.vertex(l, o, f, m), c < s && d < t)) {
          const h = n + c * a + d,
            v = d + 1 === a ? h - d : h + 1;
          this.quad(h, v, v + a, h + a);
        }
      }
  }
  lathe(t, s, o, i = 14, r = 0, n = 0) {
    const a = Array.from({ length: i }, () => this.rnd() - 0.5);
    this.surface(
      i,
      s.length - 1,
      o,
      (c, d, l, f) => {
        const [m, h, v = 1] = s[f],
          x = 1 + a[l] * r + (this.rnd() - 0.5) * r * 0.25 + (l % 2 ? 0 : n);
        return [p0(t, M(h * x, c * q, m)), v * (1 + a[l] * r * 0.9) * (l % 2 ? 1 : 1 - n * 2.7), d];
      },
      !0,
    );
  }
  oval(t, s, o, i = 9, r = 6, n = 0, a = 0) {
    this.surface(
      i,
      r,
      o,
      (c, d) => {
        const l = 1 + (this.rnd() - 0.5) * n,
          f = Math.PI * (d - 0.5),
          m = Math.sin(f),
          h = 0.001 + Math.cos(f) * (1 + a * m);
        return [
          p0(t, [Math.sin(q * c) * h * l * s[0], m * l * s[1], Math.cos(q * c) * h * l * s[2]]),
          (0.88 + 0.21 * m) * l,
        ];
      },
      !0,
    );
  }
  stem(t, s, o, i = 6, r = !1, n) {
    const a = this.xyz.length / 3;
    let c = [1, 0, 0];
    const d = t.length,
      l = t.map((f, m) => {
        const h = m === 0 ? (r ? t[d - 1] : f) : t[m - 1],
          v = m === d - 1 ? (r ? t[0] : f) : t[m + 1],
          x = qt(ps(v, h));
        m === 0 && Math.abs(x[0]) > 0.87 && (c = [0, 0, 1]);
        const b = qt(me(c, x));
        return ((c = qt(me(x, b))), { x: c, z: b, w: typeof s == 'number' ? s : s[m] });
      });
    if (
      (this.surface(
        i,
        d - 1 + (r ? 1 : 0),
        o,
        (f, m, h, v) => {
          const x = v % d,
            { x: b, z: w, w: $ } = l[x];
          return [
            p0(t[x], p0(Xt(b, $ * Math.sin(f * q)), Xt(w, $ * Math.cos(f * q)))),
            0.88 + 0.12 * m,
            n?.[x] ?? m,
          ];
        },
        !0,
      ),
      !r)
    )
      for (const f of [0, d - 1]) {
        if (l[f].w < 0.024) continue;
        const m = this.xyz.length / 3;
        this.vertex(t[f], o, 0.96, n?.[f] ?? (f === 0 ? 0 : 1));
        for (let h = 0; h < i; h++) {
          const v = a + i * f + h,
            x = a + i * f + ((h + 1) % i);
          this.facets.push(m, f === 0 ? x : v, f === 0 ? v : x);
        }
      }
  }
  ring(t, s, o, i, r = 18, n = 5) {
    this.stem(
      Array.from({ length: r }, (a, c) => p0(t, M(s, (c / r) * q, 0))),
      o,
      i,
      n,
      !0,
    );
  }
  crystal(t, s, o, i, r = 6) {
    this.starts.push(this.xyz.length);
    const n = (a, c, d) => p0(t, M(c * s, a, d * o));
    for (let a = 0; a < r; a++) {
      const c = (a * q) / r,
        d = ((a + 1) * q) / r,
        l = 0.7 + this.rnd() * 0.55,
        f = (m, h, v, x, b) => {
          const w = this.xyz.length / 3;
          (this.vertex(n(c, m, h), i, l * 0.68 * b),
            this.vertex(n(d, m, h), i, l * 0.83 * b),
            this.vertex(n(d, v, x), i, l * 1.12 * b),
            this.vertex(n(c, v, x), i, l * b),
            this.quad(w, w + 1, w + 2, w + 3));
        };
      (f(0.45, 0, 1, 0.29, 0.7), f(1, 0.29, 0.83, 0.74, 1), f(0.83, 0.74, 0.001, 1, 1.33));
    }
  }
  leaf(t, s, o, i, r, n, a, c, d = 0, l = 0, f = 7) {
    this.place(t, s, 1, () => {
      const m = (h, v) => {
        const x = Math.pow(Math.max(1e-4, Math.sin(v * Math.PI)), 0.78),
          b =
            n * Math.sin(v * Math.PI) +
            r * v +
            x * i * (0.32 * Math.abs(h) + h * d + 0.09 * Math.sin(10 * v + h));
        return [h * i * x * (1 + l * Math.sin(26 * v)), b, o * v];
      };
      (this.surface(4, f, a, (h, v) => {
        const x = h * 2 - 1;
        return [
          m(x, v),
          (0.48 + 0.6 * v + Math.sin(v * q * 1.6) * 0.05) * (x === 0 ? 1.06 : 0.92 + 0.09 * x),
          v,
        ];
      }),
        c &&
          this.stem(
            Array.from({ length: 6 }, (h, v) => m(0, v / 5)),
            [0.07, 0.062, 0.047, 0.032, 0.02, 0.004].map((h) => h * i),
            c,
            4,
          ));
    });
  }
  finishMesh(t = !0) {
    const s = new se();
    return (
      s.setAttribute('position', new X0(this.xyz, 3)),
      s.setAttribute('color', new X0(this.rgb, 3)),
      s.setAttribute('finish', new X0(this.finish, 4)),
      s.setAttribute('motion', new X0(this.motion, 3)),
      t && s.setAttribute('growth', new de(this.growth(), 4)),
      t && s.setAttribute('bounce', new de(gs(this.xyz, this.facets, this.lights), 2)),
      (s.userData.lamps = this.lights),
      s.setIndex(this.facets),
      s.computeVertexNormals(),
      s.computeBoundingBox(),
      s.computeBoundingSphere(),
      s
    );
  }
}
const bs = K(4727065, 0.29, 0, 0, 0.2),
  pe = K(9320482, 0.31, 0, 0, 0.25),
  Ue = K(4069909, 0.19, 0, 0, 0.28),
  re = K(9390887, 0.28, 0, 0, 0.19),
  Ft = K(2167324, 0.33, 0, 0, 0.11),
  ys = K(1248274, 0.71, 0, 0, 0.06),
  xs = K(16773081, 0.8, 0.42, 0, 0.03),
  ve = K(12119367, 0.34, 0.31, 0, 0.12),
  mt = K(16768416, 0.46, 0.017, 0, 0.2),
  Tt = K(3612964, 0.51, 0, 0, 0.24);
function V0(e, t, s, o, i, r, n = 1.56) {
  e.surface(10, 2, r, (a, c) => {
    const d = (a - 0.5) * n * 2,
      l = 1 + Math.sin(c * Math.PI) * 0.034;
    return [
      p0(t, [l * s * Math.sin(d), l * o * Math.cos(d), (c - 0.5) * i]),
      0.85 + 0.22 * Math.sin(c * Math.PI),
    ];
  });
}
function De(e, t, s) {
  for (const o of s0)
    for (let i = -1; i < 2; i++)
      e.animate(1, o * (i === 0 ? -1 : 1), () => {
        const r = t ? 0.055 : 0.035,
          n = s ? 0.33 : 0.28,
          a = [o * 0.088, n, 0.178 * i],
          c = [o * (0.437 - 0.07 * Math.abs(i)), n + 0.108, i * 0.332],
          d = [o * (0.62 - 0.084 * Math.abs(i)), 0.053, i * 0.466],
          l = [o * (0.715 - 0.092 * Math.abs(i)), 0.013, i * 0.588];
        (e.stem(
          [a, [o * 0.22, n - 0.07, i * 0.24], c, d, l],
          [r * 0.82, r * 1.24, r * 1.04, r * 0.7, 0.009],
          Ue,
          5,
          !1,
          [0, 0.09, 0.49, 0.93, 1],
        ),
          e.stem(
            [[o * 0.22, n - 0.07, i * 0.24], c],
            [r * 1.18, r * 1.09],
            t ? k0 : re,
            5,
            !1,
            [0.09, 0.49],
          ),
          t &&
            e.stem(
              [c, [o * (0.53 - 0.08 * Math.abs(i)), n * 0.78, 0.399 * i], d],
              [r * 1.43, r * 1.2, r * 0.55],
              s ? Ft : I0,
              6,
              !1,
              [0.49, 0.7, 0.93],
            ));
      });
}
function ws(e, t, s, o, i) {
  for (const r of s0) {
    const n = [r * o * 0.843, s + 0.037, t + o * 0.39];
    (e.oval(n, [o * 0.253, o * 0.332, o * 0.295], ys, 7, 5),
      e.oval(p0(n, [r * o * 0.116, o * 0.225, o * 0.143]), [o * 0.066, o * 0.077, o * 0.064], xs, 5, 3),
      e.animate(3, r, () => {
        const a = i ? 0.026 : 0.019;
        (e.stem(
          [
            [r * o * 0.46, s + o * 0.49, t + o * 0.65],
            [r * o * 0.92, s + o * 1.39, t + o * 1.36],
            [r * o * 1.51, s + o * 1.12, t + o * 2.15],
            [r * o * 1.69, s + o * 0.96, t + o * 2.32],
          ],
          [a, a * 0.92, a * 0.73, a * 1.02],
          Ue,
          4,
        ),
          e.stem(
            [
              [r * o * 1.51, s + o * 1.12, t + o * 2.15],
              [r * o * 1.69, s + o * 0.96, t + o * 2.32],
            ],
            [a * 0.87, a * 1.3],
            i ? U : re,
            5,
            !1,
            [0.72, 1],
          ));
      }),
      e.animate(7, r, () => {
        const a = i ? 0.38 : 0.211,
          c = i ? 0.078 : 0.041,
          d = [
            [r * o * 0.48, s - 0.068, t + o * 0.6],
            [r * o * 0.696, s - 0.109, t + o * 0.896 + a * 0.311],
            [r * o * 0.464, s - 0.066, t + o * 0.89 + a * 0.777],
            [r * o * 0.088, s + 0.019, t + o * 0.9 + a],
          ];
        (e.stem(d, [c * 0.91, c * 1.18, c * 0.77, 0.002], i ? mt : Tt, 6),
          i &&
            (e.stem(
              [d[1], [r * o * 0.24, s - 0.071, t + o * 0.92 + a * 0.449]],
              [c * 0.7, 0.004],
              mt,
              5,
            ),
            e.oval(d[0], [c * 1.19, c, c], U, 6, 4)));
      }));
  }
}
function ks(e, t) {
  if (t === 'beetle') {
    Ms(e);
    return;
  }
  const s = t === 'soldier',
    o = t === 'guardian',
    i = t === 'spitter',
    r = s || o,
    n = o ? 0.348 : s ? 0.298 : 0.227,
    a = o ? 0.398 : s ? 0.371 : 0.324,
    c = i ? 0.317 : o ? 0.31 : 0.265;
  (De(e, o, !1),
    e.animate(2, 0, () => {
      if (
        (e.oval([0, 0.297, 0], [0.165, 0.17, 0.269], pe, 9, 6),
        e.oval([0, 0.289, -0.226], [0.093, 0.111, 0.139], re, 7, 5),
        e.oval([0, 0.31, 0.215], [0.123, 0.133, 0.123], bs, 7, 4),
        e.oval([0, 0.334, -0.551], [c, c * 0.933, 0.361], i ? ve : Ft, 12, 8),
        i)
      ) {
        for (const l of s0)
          (e.oval([l * 0.181, 0.404, -0.579], [0.161, 0.184, 0.236], ve, 8, 6),
            e.stem(
              [
                [l * 0.148, 0.44, -0.265],
                [l * 0.23, 0.532, -0.476],
                [l * 0.214, 0.521, -0.755],
                [0, 0.406, -0.897],
              ],
              [0.031, 0.028, 0.021, 0.005],
              k0,
              5,
            ));
        e.stem(
          [
            [0, 0.36, -0.87],
            [0, 0.45, -1.03],
            [0, 0.51, -1.069],
          ],
          [0.082, 0.04, 0.004],
          Tt,
          6,
        );
      } else
        (V0(e, [0, 0.339, -0.56], c * 1.014, c * 0.938, 0.165, M0, 2.1),
          V0(e, [0, 0.339, -0.485], c * 0.989, c * 0.925, 0.037, U, 2.08),
          V0(e, [0, 0.339, -0.678], c * 0.972, c * 0.895, 0.021, k0, 1.8),
          V0(e, [0, 0.34, -0.786], c * 0.801, c * 0.716, 0.022, k0));
      const d = r ? 0.214 : 0.17;
      if (
        (e.oval([0, 0.351, 0.018], [d, 0.152, 0.181], b0, 8, 6),
        V0(e, [0, 0.346, 0.016], d * 1.036, 0.163, 0.07, U),
        o)
      )
        for (const l of s0)
          e.stem(
            [
              [l * 0.149, 0.404, 0.051],
              [l * 0.252, 0.58, -0.074],
              [l * 0.267, 0.67, -0.143],
            ],
            [0.066, 0.049, 0.001],
            mt,
            6,
          );
    }),
    e.animate(6, 0, () => {
      const d = n;
      if (
        (e.oval([0, a, 0.46], [d, d * 0.881, d * 0.965], i ? 5781287 : pe, 12, 8),
        ws(e, 0.46, a, d, r),
        r)
      ) {
        (e.oval([0, a + 0.084, 0.418], [d * 1.068, d * 0.828, d * 1.003], o ? I0 : b0, 10, 7),
          e.stem(
            [
              [-d * 0.999, a + 0.009, 0.482],
              [-d * 0.741, a + 0.174, 0.588],
              [0, a + 0.196, 0.693],
              [d * 0.741, a + 0.174, 0.588],
              [d * 0.999, a + 0.009, 0.482],
            ],
            0.026,
            U,
            5,
          ),
          e.stem(
            [
              [0, a + 0.161, 0.698],
              [0, a + d + 0.089, 0.516],
              [0, a + d + 0.128, 0.272],
              [0, a + d + 0.096, 0.047],
            ],
            [0.043, 0.061, 0.049, 0.008],
            o ? U : M0,
            6,
          ));
        for (const l of s0)
          (e.stem(
            [
              [l * 0.039, a + d + 0.067, 0.522],
              [l * d * 0.672, a + d * 0.859, 0.471],
              [l * d * 0.91, a + 0.139, 0.384],
              [l * d * 0.94, a + 0.086, 0.344],
            ],
            [0.009, 0.014, 0.017, 0.007],
            U,
            5,
          ),
            e.stem(
              [
                [l * 0.046, a + d + 0.043, 0.386],
                [l * d * 0.672, a + d * 0.762, 0.311],
                [l * d * 0.85, a + 0.115, 0.281],
              ],
              [0.004, 0.011, 0.003],
              U,
              4,
            ));
        if (o)
          for (const l of s0)
            e.stem(
              [
                [l * 0.199, 0.592, 0.551],
                [l * 0.348, 0.717, 0.581],
                [l * 0.413, 0.813, 0.446],
              ],
              [0.068, 0.043, 0.004],
              mt,
              6,
            );
      }
    }));
}
function Ms(e) {
  (De(e, !0, !0),
    e.animate(2, 0, () => {
      e.oval([0, 0.333, -0.171], [0.421, 0.328, 0.752], Ft, 14, 9);
      for (const t of s0)
        e.place([t * 0.183, 0.436, -0.276], -0.098 * t, 1, () => {
          e.oval([0, 0, 0], [0.262, 0.316, 0.63], I0, 12, 8);
          for (let s = 0; s < 3; s++) {
            const o = s * 0.49 - 0.13,
              i = t * 0.261 * Math.sin(o),
              r = 0.308 * Math.cos(o);
            e.stem(
              [
                [i * 0.551, r * 0.55, -0.51],
                [i * 0.9, r * 0.91, -0.28],
                [i, r + 0.012, 0.001],
                [i * 0.835, r * 0.875, 0.301],
              ],
              [0.002, 0.011, 0.014, 0.003],
              s === 0 ? U : b0,
              4,
            );
          }
        });
      (V0(e, [0, 0.407, -0.063], 0.458, 0.336, 0.231, M0, 1.93),
        V0(e, [0, 0.407, -0.141], 0.466, 0.35, 0.048, U, 1.89),
        V0(e, [0, 0.407, 0.041], 0.438, 0.308, 0.038, U, 1.89));
      for (const t of s0) {
        e.stem(
          [
            [t * 0.383, 0.573, 0.314],
            [t * 0.407, 0.631, 0.107],
            [t * 0.429, 0.599, -0.128],
            [t * 0.381, 0.617, -0.414],
            [t * 0.189, 0.539, -0.821],
          ],
          [0.006, 0.026, 0.032, 0.019, 0.003],
          U,
          5,
        );
        for (let s = 0; s < 3; s++)
          e.oval([t * 0.339, 0.538, -0.368 - 0.126 * s], [0.042, 0.044, 0.042], U, 6, 4);
      }
      (e.oval([0, 0.753, -0.134], [0.135, 0.059, 0.126], Q, 9, 5),
        e.oval([0, 0.802, -0.134], [0.089, 0.055, 0.086], ct, 8, 5));
    }),
    e.animate(6, 0, () => {
      (e.oval([0, 0.406, 0.406], [0.383, 0.325, 0.392], Tt, 12, 8),
        e.oval([0, 0.475, 0.314], [0.387, 0.31, 0.346], k0, 10, 7),
        e.oval([0, 0.496, 0.318], [0.395, 0.321, 0.313], b0, 10, 7));
      for (const t of s0)
        (e.oval([t * 0.286, 0.468, 0.604], [0.092, 0.094, 0.069], Ft, 8, 5),
          e.oval([t * 0.311, 0.491, 0.648], [0.039, 0.044, 0.032], ct, 6, 4),
          e.stem(
            [
              [t * 0.222, 0.316, 0.581],
              [t * 0.346, 0.268, 0.858],
              [t * 0.255, 0.398, 1.065],
            ],
            [0.09, 0.071, 0.003],
            mt,
            6,
          ));
      (e.stem(
        [
          [0, 0.649, 0.393],
          [0, 0.793, 0.616],
          [0, 0.872, 0.856],
          [0, 0.84, 1.119],
        ],
        [0.16, 0.137, 0.077, 0.003],
        U,
        8,
      ),
        e.stem(
          [
            [0, 0.347, 0.687],
            [0, 0.344, 0.953],
            [0, 0.466, 1.19],
            [0, 0.542, 1.23],
          ],
          [0.157, 0.119, 0.078, 0.038],
          Tt,
          9,
        ),
        e.stem(
          [
            [0, 0.464, 1.184],
            [0, 0.558, 1.259],
            [0, 0.747, 1.315],
          ],
          [0.087, 0.063, 0.003],
          U,
          9,
        ));
    }));
}
function Ss(e, t) {
  e.animate(8, 0, () => {
    if (t === 'leaf')
      e.leaf([0, 0.42, 0.711], -2.84, 0.959, 0.286, 0.677, 0.175, 9753660, 15136391, 0.2);
    else if (t === 'food') {
      e.oval([0, 0.47, 0.77], [0.149, 0.182, 0.148], 16266259, 8, 5);
      for (let s = 0; s < 4; s++)
        e.leaf([0, 0.61, 0.77], (q * s) / 4, 0.14, 0.047, -0.038, 0.047, 7713842, void 0, 0, 0, 3);
    } else e.crystal([0, 0.312, 0.719], 0.157, 0.43, K(16752393, 0.32, 0.49), 5);
  });
}
const d0 = 6698781,
  g0 = 9653797,
  c0 = 11429939,
  f0 = 15118949,
  He = 10244912,
  ce = K(4728094, 0.14),
  F0 = K(16639415, 0.21, 0.03),
  J0 = K(5498570, 0.23, 0.09, 1, 0.41);
function lt(e, t, s, o) {
  e.lathe(
    [0, 0, 0],
    [
      [-0.13, t * 0.992, 0.58],
      [0.09, t, 0.76],
      [s * 0.76, t * 0.944],
      [s, t * 0.831],
      [s + 0.02, 0.02],
    ],
    He,
    o,
    0.088,
  );
  for (let i = 0; i < o; i++) {
    const r = (q * (i + 0.22 * e.rnd())) / o,
      n = 0.45 + e.rnd() * 0.49,
      a = (q * t) / o;
    e.place(M(t * 0.948, r, 0.061), r, 1, () => {
      if (
        (e.oval(
          [0, 0, 0],
          [a * 0.599, n * s * 0.84, a * n * 0.51],
          [d0, g0, 8737590, 10844493][i % 4],
          6,
          4,
          0.236,
        ),
        i % 4 === 2 || Math.abs(r - 3.1) < 1.02)
      )
        for (let c = 0; c < 4; c++)
          e.leaf(
            [0, 0.045, a * 0.28],
            c * 0.675 - 0.96,
            a * n * 0.62,
            a * 0.148,
            e.rnd() * 0.586,
            0.133,
            c % 2 ? 9678646 : 6066476,
            void 0,
            0.31,
            0,
            4,
          );
    });
  }
}
function Lt(e, t, s, o, i, r = 0, n = !1) {
  e.lathe(
    [0, t, 0],
    [
      [0, s * 0.871, 0.63],
      [o * 0.389, s * 0.89, 0.93],
      [o * 0.84, s * 0.914, 0.77],
      [o * 0.97, s * 0.89, 0.62],
      [o, 0.001, 0.7],
    ],
    d0,
    i,
    0.048,
  );
  const a = (s * Math.PI) / i;
  for (let c = 0; c < i; c++) {
    if (c < r || c > i - r) continue;
    const d = (q * c) / i;
    e.place(
      M(s * 0.916, d, t),
      d,
      1,
      () => {
        const l = o * (0.873 + e.rnd() * 0.209);
        n
          ? (e.lathe(
              [0, 0, 0],
              [
                [0, a, 0.51],
                [l * 0.612, a, 0.76],
                [l, a * 0.87],
                [l + a * 1.91, 0.013],
              ],
              c % 2 ? c0 : g0,
              6,
              0.06,
            ),
            e.lathe(
              [0, l, 0],
              [
                [-0.03, a * 0.885],
                [a * 1.95, 0.002],
              ],
              f0,
              6,
            ))
          : e.lathe(
              [0, 0, 0],
              [
                [0, a, 0.65],
                [l * 0.47, a * 0.984],
                [l, a * 0.97, 0.74],
                [l + 0.02, 0.03],
              ],
              c % 3 ? g0 : c0,
              6,
              0.093,
            );
      },
      n ? 0.115 : 0,
    );
  }
  for (const c of [0.281, 0.777]) {
    const d = [];
    for (let l = r; l <= i - r; l++)
      d.push(
        M(
          s * 0.908 + a * 0.991 + (n ? c * o * 0.11 : 0),
          (l / i) * q,
          t + o * (c + 0.034 * Math.sin(l * 2)),
        ),
      );
    (e.stem(d, 0.047, f0, 5),
      n ||
        e.stem(
          d.map(([l, f, m]) => [l, f - 0.069, m]),
          0.039,
          c0,
          5,
        ));
  }
}
function G0(e, t, s) {
  e.bundle(() => {
    (e.illumination(t, s * 0.638),
      e.place(t, 0, s, () => {
        (e.lathe(
          [0, 0, 0],
          [
            [-0.272, 0.06],
            [-0.139, 0.125],
            [0.16, 0.119],
            [0.26, 0.025],
          ],
          k0,
          6,
        ),
          e.oval([0, 0, 0], [0.159, 0.187, 0.159], C0, 7, 5),
          e.ring([0, 0.132, 0], 0.131, 0.031, U, 7, 4));
        for (const o of s0)
          e.stem(
            [
              [o * 0.086, -0.164, 0.052],
              [o * 0.133, 0, 0.098],
              [o * 0.091, 0.159, 0.05],
            ],
            0.015,
            Q,
            4,
          );
      }));
  });
}
function K0(e, t, s, o = 0) {
  e.bundle(() => {
    e.place(t, o, s, () => {
      (e.stem(
        [
          [0, 0, 0],
          [0, 1.42, 0],
          [0, 1.742, 0],
        ],
        [0.05, 0.044, 0.014],
        d0,
        6,
      ),
        e.stem(
          [
            [0, 0.64, 0],
            [0, 1.591, 0],
          ],
          0.052,
          Q,
          5,
        ),
        e.crystal([0, 1.531, 0], 0.113, 0.317, U),
        e.ring([0, 1.514, 0], 0.081, 0.034, U, 7, 4),
        e.animate(4, 0, () => {
          const i = (a, c, d = 0) => [
              a * (1.654 - 0.579 * Math.sin(c * Math.PI) * a),
              1.457 - 0.882 * c - 0.136 * a + 0.113 * Math.sin(a * 7.9),
              0.158 * Math.sin(a * 8.6) + 0.041 * Math.sin(a * 14 + c * 3) + 0.035 + d,
            ],
            r = K(1100217, 0.173, 0.147, 1, 0.439),
            n = K(16768909, 0.314, 0.273, 0, 0.24);
          e.surface(18, 9, r, (a, c) => [
            i(a, c),
            0.93 + 0.269 * Math.sin(10.5 * a + c) + 0.061 * Math.cos(21 * a - c * 5.3),
            a,
          ]);
          for (const a of [0, 0.941]) e.surface(18, 1, n, (c, d) => [i(c, a + 0.058 * d, 0.024), 1, c]);
          e.surface(1, 9, n, (a, c) => {
            const d = 0.973 + 0.027 * a;
            return [i(d, c, 0.026), 1, d];
          });
          for (const [a, c, d] of [
            [0.217, 0.092, 0.139],
            [0.364, 0.051, 0.094],
            [0.467, 0.061, 0.092],
          ])
            e.surface(9, 2, n, (l, f) => {
              const m = a + c * Math.cos(l * Math.PI);
              return [i(m, 0.49 + (2 * f - 1) * d * Math.sin(l * Math.PI), 0.028), 1, m];
            });
          for (const a of s0)
            for (const [c, d] of [
              [0.356, -0.108],
              [0.376, -0.01],
              [0.402, 0.076],
              [0.491, 0.111],
            ])
              e.surface(1, 3, n, (l, f) => {
                const m = c + d * f + (0.5 - l) * 0.021,
                  h = 0.49 + a * f * (0.233 + 0.04 * Math.sin(f * Math.PI));
                return [i(m, h, 0.031), 1, m];
              });
        }));
    });
  });
}
function Rt(e, t, s, o = 0, i = !0) {
  e.bundle(() => {
    e.place(t, o, s, () => {
      const r = [
        [-0.809, 0.014, 0.19],
        [-0.736, 0.698, 0.05],
        [-0.56, 1.194, -0.091],
        [-0.289, 1.39, -0.147],
        [0, 1.484, -0.17],
        [0.289, 1.39, -0.147],
        [0.56, 1.194, -0.091],
        [0.736, 0.698, 0.05],
        [0.809, 0.014, 0.19],
      ];
      (e.surface(8, 7, K(4202511, 0.003, 0.032, 0, 0.24), (n, a, c) => {
        const [d, l, f] = r[c];
        return [
          [d, (0.018 + l) * a, f * a + 0.19 * (1 - a)],
          0.168 + 2.139 * (1 - a) ** 6 + 0.163 * Math.abs(d),
        ];
      }),
        e.stem(r, 0.154, d0, 8));
      for (const n of [1, 2, 3, 5, 6, 7]) {
        const [a, c, d] = r[n];
        (e.oval([a, c, d + 0.124], [0.071, 0.068, 0.071], Q, 6, 4),
          e.oval([a, c, d + 0.183], [0.031, 0.034, 0.032], U, 5, 3));
      }
      (e.stem(
        r.map(([n, a, c]) => [n * 0.989, a + 0.016, c + 0.129]),
        0.059,
        c0,
        5,
      ),
        e.stem(
          r.map(([n, a, c]) => [n * 0.813, a * 0.869, c + 0.042]),
          0.042,
          Q,
          5,
        ));
      for (const n of s0)
        (e.stem(
          [
            [n * 0.924, 0.043, 0.276],
            [n * 0.866, 0.872, 0.087],
            [n * 0.59, 1.403, -0.086],
            [n * 0.421, 1.74, -0.067],
          ],
          [0.143, 0.127, 0.106, 0.017],
          c0,
          7,
        ),
          e.stem(
            [
              [n * 0.819, 0.475, 0.264],
              [n * 0.791, 0.661, 0.19],
            ],
            [0.132, 0.144],
            k0,
            6,
          ),
          e.stem(
            [
              [n * 0.816, 0.55, 0.323],
              [n * 0.799, 0.621, 0.28],
            ],
            [0.105, 0.129],
            U,
            6,
          ),
          G0(e, [n * 0.796, 0.893, 0.181], 0.936));
      if (
        (e.crystal([0, 1.252, 0.054], 0.178, 0.424, Q, 5),
        e.oval([0, 1.478, 0.217], [0.088, 0.101, 0.077], M0, 7, 4),
        i)
      )
        for (let n = 0; n < 4; n++) {
          const a = 0.784 + 0.063 * n;
          (e.oval(
            [0, 0.025 - 0.078 * n, 0.239 + 0.186 * n],
            [a, 0.143, 0.278],
            n % 2 ? 10843982 : 12488025,
            9,
            4,
            0.123,
          ),
            e.stem(
              [
                [-a * 0.92, 0.096 - n * 0.078, 0.281 + n * 0.186],
                [0, 0.152 - n * 0.078, 0.362 + n * 0.186],
                [a * 0.92, 0.096 - n * 0.078, 0.281 + n * 0.186],
              ],
              [0.009, 0.028, 0.009],
              f0,
              4,
            ));
        }
    });
  });
}
function at(e, t, s, o, i, r = 1, n = !1) {
  e.bundle(() => {
    e.place(t, 0, [s, o, s], () => {
      (e.lathe(
        [0, 0, 0],
        [
          [-0.11, 0.083, 0.32],
          [-0.063, 0.878, 0.36],
          [0.107, 0.883, 0.52],
          [0.431, 0.563, 0.69],
          [1, 0.066],
        ],
        I0,
        i,
        0.033,
      ),
        e.ring([0, 0.02, 0], 0.866, 0.045, n ? U : Q, i, 5));
      for (let a = 0; a < r; a++) {
        const c = 1 - 0.27 * a,
          d = 0.041 + 0.341 * a;
        for (let l = 0; l < i; l++) {
          const f = ((l + 0.474 * a) * q) / i,
            m = M(0.047, f, 0.95 + 0.012 * (l % 3)),
            h = a ? (l % 2 ? J0 : M0) : l % 2 ? b0 : I0;
          if (
            (e.leaf(m, f, c, (0.38 * c * 9) / i, d - 0.98, -0.111, h, n ? U : b0, 0.148, 0.029, 9), n)
          ) {
            const v = [];
            for (let x = 0; x <= 7; x++) {
              const b = x / 7;
              v.push(
                M(
                  0.047 + c * b,
                  f,
                  0.989 + 0.012 * (l % 3) + (d - 0.98) * b - 0.111 * Math.sin(b * Math.PI),
                ),
              );
            }
            e.stem(v, [0.006, 0.012, 0.014, 0.013, 0.011, 0.011, 0.009, 0.002], Q, 4);
          }
        }
      }
      if ((e.ring([0, 0.937, 0], 0.142, 0.052, U, 9, 5), n)) {
        (e.ring([0, 0.864, 0], 0.16, 0.024, Q, 9, 4), e.ring([0, 0.798, 0], 0.209, 0.027, Q, 9, 4));
        for (let a = 0; a < 6; a++) {
          const c = (a * q) / 6;
          e.stem(
            [M(0.133, c, 0.927), M(0.176, c + 0.129, 0.838), M(0.221, c + 0.157, 0.725)],
            [0.055, 0.041, 0.002],
            U,
            5,
          );
        }
      }
    });
  });
}
function St(e, t, s, o) {
  e.bundle(() => {
    e.place(t, 0, s, () => {
      (e.lathe(
        [0, 0, 0],
        [
          [0, 0.864, 0.54],
          [0.06, 1.044],
          [0.18, 1.044],
          [0.212, 0.912],
          [0.893, 0.894, 0.79],
          [1, 0.967, 0.47],
        ],
        g0,
        o * 2,
        0.021,
      ),
        e.ring([0, 0.182, 0], 1.022, 0.052, Q, o * 2),
        e.ring([0, 0.954, 0], 0.959, 0.073, k0, o * 2));
      for (let i = 0; i < o; i++) {
        const r = (i / o) * q;
        e.place(M(0.893, r, 0), r, 1, () => {
          (e.illumination([0, 0.547, 0.126], 0.506),
            e.oval([0, 0.543, 0], [0.194, 0.316, 0.122], ce, 8, 5),
            e.oval([0, 0.557, 0.047], [0.137, 0.244, 0.103], ct, 7, 5),
            e.stem(
              [
                [0, 0.343, 0.142],
                [0, 0.78, 0.142],
              ],
              0.023,
              d0,
              4,
            ),
            e.stem(
              [
                [-0.132, 0.519, 0.139],
                [0.132, 0.519, 0.139],
              ],
              0.017,
              d0,
              4,
            ),
            e.stem(
              [
                [-0.188, 0.749, 0.088],
                [0, 0.862, 0.081],
                [0.188, 0.749, 0.088],
              ],
              [0.014, 0.042, 0.014],
              Q,
              4,
            ),
            e.stem(
              [
                [-0.179, 0.288, 0.089],
                [0.179, 0.288, 0.089],
              ],
              0.033,
              c0,
              5,
            ));
        });
        const n = r + Math.PI / o;
        e.stem(
          [M(1.047, n, 0.133), M(0.921, n, 0.542), M(1.047, n, 0.95)],
          [0.093, 0.061, 0.089],
          c0,
          6,
        );
      }
    });
  });
}
function zs(e, t) {
  (lt(e, 3.456, 0.559, 26),
    e.lathe(
      [0, 0, 0],
      [
        [0.04, 3.195, 0.632],
        [0.39, 3.227, 0.91],
        [0.83, 2.966],
        [1.39, 2.656],
        [1.759, 2.306],
        [2.028, 1.939],
        [2.13, 0.089],
      ],
      He,
      32,
      0.072,
    ));
  for (let s = 0; s < 126; s++) {
    const o = e.rnd() * q,
      i = e.rnd(),
      r = 3.19 - 0.616 * i - 0.509 * i * i,
      n = 0.07 + e.rnd() * 0.151;
    e.oval(
      M(r, o, 0.39 + 1.628 * i),
      [n, n * (0.42 + 0.356 * e.rnd()), n],
      [8340518, 12680002, 7550750, 11232321][s % 4],
      4,
      3,
      0.303,
    );
  }
  for (let s = 1; s < 12; s++) {
    const o = (q * s) / 12;
    (e.stem(
      [
        M(3.604, o + 0.13, 0.018),
        M(3.101, o + 0.117, 0.657),
        M(2.824, o, 1.277),
        M(2.43, o - 0.066, 1.789),
        M(1.516, o, 2.12),
      ],
      [0.051, 0.148, 0.169, 0.142, 0.162],
      d0,
      6,
    ),
      !(s === 1 || s === 11) &&
        e.place(
          M(2.901, o + 0.207, 0.997),
          o + 0.207,
          1,
          () => {
            (e.illumination([0, 0.022, 0.13], 0.526),
              e.oval([0, 0, 0], [0.317, 0.418, 0.242], d0, 8, 6),
              e.oval([0, 0.022, 0.053], [0.229, 0.295, 0.221], ct, 8, 5),
              e.stem(
                [
                  [0, -0.218, 0.247],
                  [0, 0.28, 0.249],
                ],
                0.032,
                ce,
                4,
              ),
              e.leaf([0, 0.537, -0.353], 0, 0.876, 0.47, -0.172, 0.104, b0, Q));
          },
          -0.44,
        ));
  }
  for (const s of s0)
    (e.place([s * 2.166, 0.315, 0.853], s * 0.71, 0.866, () => {
      (e.lathe(
        [0, 0, 0],
        [
          [0, 1.181, 0.612],
          [1.032, 0.941],
          [1.203, 0.779],
        ],
        g0,
        12,
        0.09,
        0.08,
      ),
        St(e, [0, 1.022, 0], 0.931, 7),
        at(e, [0, 1.966, 0], 1.187, 0.945, 8, 1, !0),
        e.crystal([0, 2.897, 0], 0.131, 0.472, U));
    }),
      e.place([s * 1.466, 0.262, 2.567], s * 0.154, 1, () => {
        (e.stem(
          [
            [0, 0, 0],
            [0, 0.952, 0],
            [0, 1.886, -0.24],
          ],
          [0.125, 0.103, 0.071],
          d0,
          7,
        ),
          e.stem(
            [
              [-0.402, 1.491, -0.093],
              [0.402, 1.491, -0.093],
            ],
            0.055,
            Q,
            5,
          ),
          e.surface(6, 7, M0, (o, i) => [
            [
              0.723 * (o - 0.5),
              1.466 - i * (1.083 - 0.324 * Math.abs(2 * o - 1)),
              0.013 + 0.221 * i + 0.062 * Math.cos(o * 11),
            ],
            0.84 + 0.112 * Math.sin(11 * o),
          ]),
          e.crystal([0, 0.664, 0.216], 0.139, 0.488, U, 4),
          G0(e, [0, 1.939, -0.216], 1.16));
      }));
  Rt(e, [0, 0.314, 3.124], 1.306);
  for (const s of s0) {
    e.leaf([0, 2.447, 1.633], s * 0.431, 1.481, 0.519, -0.325, -0.141, I0, Q, -0.1 * s);
    for (let o = 0; o < 2; o++) {
      const i = s * (0.646 + o * 0.593);
      for (let r = 0; r < 8; r++) {
        const n = 1.992 - 0.197 * r,
          a = 2.211 + 0.144 * r,
          c = M(a, i + 0.041 * Math.sin(r * 1.632 + o), n),
          d = i + (r % 2 ? -0.675 : 0.694);
        e.leaf(
          c,
          d,
          0.451,
          0.202,
          -0.343,
          0.081,
          [5801513, 6783275, 9612602][r % 3],
          void 0,
          0.245,
          0.052,
          5,
        );
      }
    }
  }
  (e.leaf([0, 2.549, 1.627], 0, 1.642, 0.816, -0.356, -0.073, b0, U),
    e.stem(
      [
        [0, 2.416, 3.019],
        [0, 2.742, 2.813],
        [0, 2.93, 2.56],
      ],
      [0.163, 0.095, 0.003],
      U,
      7,
    ),
    e.oval([0, 2.481, 3.126], [0.089, 0.107, 0.099], M0, 7, 5),
    St(e, [0, 1.93, -0.169], 1.646, 11),
    at(e, [0, 3.53, -0.169], 2.103, 1.397, 12, 2, !0),
    e.crystal([0, 4.779, -0.169], 0.298, 0.746, Q));
  for (let s = 0; s < 6; s++) {
    const o = (q * s) / 6;
    e.stem(
      [
        [0, 4.861, -0.169],
        p0([0, 0, -0.169], M(0.317, o, 5.059)),
        p0([0, 0, -0.169], M(0.379, o, 5.377)),
      ],
      [0.055, 0.076, 0.008],
      U,
      5,
    );
  }
  if ((K0(e, [0, 4.794, -0.169], 1.307, 0.187), t >= 2)) {
    for (const s of s0)
      e.place([s * 1.735, 0.41, -1.544], s * 0.57, 0.876, () => {
        (Lt(e, 0.15, 0.747, 2.854, 10),
          St(e, [0, 2.633, 0], 0.902, 6),
          at(e, [0, 3.523, 0], 1.093, 1.409, 8, 1, !0),
          e.crystal([0, 4.79, 0], 0.149, 0.612, C0));
      });
    e.ring([0, 3.43, -0.169], 1.712, 0.092, U);
  }
  if (t >= 3) {
    for (let s = 0; s < 8; s++) {
      const o = (s * q) / 8;
      (e.stem([M(2.09, o, 3.5), M(2.276, o, 3.89), M(2.201, o, 4.375)], [0.137, 0.095, 0.006], U, 6),
        e.oval(M(2.18, o, 3.687), [0.116, 0.136, 0.117], C0, 7, 5));
    }
    for (const s of s0) K0(e, [s * 2.166, 2.95, 0.853], 0.827, s * 0.432);
    e.ring([0, 4.276, -0.148], 1.233, 0.074, U);
  }
}
function $s(e) {
  (lt(e, 1.97, 0.337, 15),
    Lt(e, 0.15, 1.752, 0.861, 19, 2),
    Rt(e, [0, 0.131, 1.604], 0.638, 0, !1),
    e.ring([0, 0.968, 0], 1.544, 0.14, c0, 16),
    e.ring([0, 1.073, 0], 1.474, 0.084, f0, 16));
  for (let t = 0; t < 9; t++) {
    const s = (q * (t + 0.22)) / 9;
    (e.leaf(M(0.742, s, 0.92), s, 1.214, 0.492, 0.233, -0.19, b0, Q),
      e.leaf(M(0.771, s, 0.866), s, 0.791, 0.5, t % 2 ? 0.706 : 0.53, -0.107, M0, F0));
  }
  for (let t = 0; t < 6; t++) {
    const s = (t / 6) * q;
    e.place(
      M(0.829, s, 1.488),
      s,
      1,
      () => {
        e.oval(
          [0, 0, 0],
          [0.386, 0.649, 0.38],
          K(16773079, 0.316, 0.171, 0, 0.115),
          10,
          7,
          0.011,
          0.141,
        );
      },
      0.274,
    );
  }
  e.oval([0, 1.694, 0], [0.501, 0.821, 0.508], K(16768407, 0.417, 0.312), 10, 8);
  for (const t of s0)
    (e.stem(
      [
        [t * 1.617, 0.183, -0.066],
        [t * 1.506, 1.72, -0.189],
        [t * 1.07, 2.534, -0.389],
        [0, 2.781, -0.59],
      ],
      [0.131, 0.093, 0.092, 0.057],
      c0,
    ),
      e.stem(
        [
          [t * 1.581, 1.338, -0.159],
          [t * 1.547, 1.519, -0.184],
        ],
        0.132,
        f0,
      ),
      G0(e, [t * 1.261, 1.076, 1.034], 0.936));
  (at(e, [0, 2.509, -0.724], 1.336, 0.992, 9, 1), K0(e, [0, 3.376, -0.724], 0.63, 0.196));
}
function Cs(e) {
  (lt(e, 2.201, 0.401, 18),
    Lt(e, 0.17, 1.975, 1.192, 21, 3, !0),
    e.oval([0, 1.196, -0.174], [1.864, 1.165, 1.706], ce, 14, 7, 0.013));
  for (const t of s0)
    e.place(
      [t * 0.662, 1.723, -0.174],
      -0.041 * t,
      [1.09, 0.938, 1.413],
      () => {
        e.oval([0, 0, 0], [1.074, 1.173, 1.031], I0, 14, 9);
        for (let s = 0; s < 5; s++) {
          const o = t * (s * 0.463 - 0.384),
            i = 1.095 * Math.sin(o),
            r = 1.183 * Math.cos(o),
            n = [];
          for (let a = 0; a < 9; a++) {
            const c = ((a - 4) * Math.PI) / 9;
            n.push([i * Math.cos(c), r * Math.cos(c), 1.024 * Math.sin(c)]);
          }
          e.stem(n, s % 2 ? 0.062 : 0.047, s % 2 ? b0 : Q, 5);
        }
      },
      0.044,
      -t * 0.234,
    );
  Rt(e, [0, 0.202, 1.954], 1.021, 0, !1);
  for (const t of s0) {
    (e.stem(
      [
        [t * 1.241, 0.459, 1.441],
        [t * 1.356, 1.475, 1.246],
        [t * 1.261, 2.121, 1.239],
        [t * 0.891, 2.703, 1.218],
        [t * 0.396, 3.194, 1.082],
      ],
      [0.229, 0.286, 0.232, 0.158, 0.005],
      F0,
      9,
    ),
      e.stem(
        [
          [t * 1.339, 1.074, 1.349],
          [t * 1.356, 1.475, 1.246],
        ],
        [0.302, 0.316],
        k0,
        8,
      ),
      e.stem(
        [
          [t * 1.321, 1.061, 1.362],
          [t * 1.343, 1.169, 1.342],
        ],
        [0.314, 0.323],
        U,
        8,
      ),
      e.stem(
        [
          [t * 1.242, 2.154, 1.237],
          [t * 0.803, 2.242, 1.361],
        ],
        [0.134, 0.003],
        F0,
        5,
      ),
      e.oval([t * 0.676, 1.804, 1.134], [0.309, 0.174, 0.256], k0, 9, 5),
      e.oval([t * 0.676, 1.802, 1.178], [0.246, 0.129, 0.251], C0, 8, 5));
    for (let s = 0; s < 3; s++) {
      const o = t * (1.189 + s * 0.442);
      (e.stem([M(1.534, o, 0.516), M(1.891, o, 2.187)], [0.081, 0.058], d0, 5),
        e.stem(
          [M(1.851, o, 1.876), M(1.89, o, 2.022), M(2.011, o, 2.731)],
          [0.078, 0.124, 0.004],
          Q,
          6,
        ));
    }
  }
  K0(e, [0, 2.718, -0.241], 1.037, -0.261);
}
function it(e, t, s, o, i, r) {
  e.bundle(() => {
    e.place(
      t,
      0,
      s,
      () => {
        if (
          (e.lathe(
            [0, 0, 0],
            [
              [0, 0.331, 0.61],
              [0.451, 0.274],
              [1.085, 0.164],
              [1.34, 0.262, 0.67],
              [1.47, 0.412, 0.544],
            ],
            F0,
            9,
            0.087,
          ),
          e.lathe(
            [0, 1.332, 0],
            [
              [0, 0.177, 0.418],
              [0.143, 1, 0.977],
              [0.161, 0.829],
            ],
            14925188,
            16,
            0.061,
            0.041,
          ),
          e.lathe(
            [0, 1.421, 0],
            [
              [0, 1.002, 0.7],
              [0.093, 1.017],
              [0.244, 0.795],
              [0.362, 0.51],
              [0.423, 0.112],
              [0.428, 0.002],
            ],
            i,
            16,
            0.072,
          ),
          r)
        )
          for (let n = 0; n < 11; n++) {
            const a = (q * n) / 11,
              c = 0.351 + e.rnd() * 0.486;
            e.place(
              M(c, a, 1.893 - 0.09 * c - 0.285 * c * c),
              a,
              1,
              () => {
                e.oval([0, 0, 0], [0.088 + e.rnd() * 0.058, 0.066, 0.112], F0, 5, 3);
              },
              0.431,
            );
          }
      },
      o * 0.48,
      o,
    );
  });
}
function As(e) {
  (lt(e, 2.119, 0.292, 18),
    Lt(e, 0.074, 1.913, 0.489, 20),
    e.oval([0, 0.472, 0], [1.782, 0.282, 1.76], 6060324, 14, 6, 0.121),
    it(e, [-0.339, 0.549, -0.361], 1.181, 0.123, 14042131, !0),
    it(e, [0.686, 0.49, -0.366], 0.832, -0.439, 15493651, !0),
    it(e, [0.121, 0.51, 0.857], 0.687, 0.111, 15225366, !0));
  for (let t = 0; t < 8; t++) {
    const s = ((t + 0.41) * q) / 8;
    it(
      e,
      M(1.291, s, 0.571),
      0.288 + e.rnd() * 0.214,
      (e.rnd() - 0.5) * 0.455,
      t % 2 ? 14635539 : 16161074,
      !1,
    );
  }
  for (let t = 0; t < 10; t++) {
    const s = (t * q) / 10;
    e.leaf(M(1.417, s, 0.384), s, 0.724, 0.357, 0.511, -0.061, b0, M0, 0.438);
  }
  K0(e, [1.316, 0.408, 0.524], 0.973, -0.097);
}
function Ps(e) {
  lt(e, 1.192, 0.243, 11);
  for (let t = 0; t < 5; t++) {
    const s = ((t + 0.5) * q) / 5;
    e.stem(
      [M(1.067, s, 0.012), M(0.768, s, 0.99), M(0.509, s, 2.259), M(0.73, s, 3.426)],
      [0.212, 0.184, 0.146, 0.133],
      t % 2 ? d0 : g0,
      7,
    );
    for (const o of s0)
      e.stem([M(0.819, s, 0.784), M(0.61, s + (q * o) / 5, 2.419)], [0.082, 0.071], c0, 5);
  }
  for (const [t, s] of [
    [0.692, 0.875],
    [2.256, 0.571],
    [2.899, 0.695],
  ])
    for (let o = 0; o < 3; o++) e.ring([0, t + o * 0.083, 0], s + 0.08, 0.065, o % 2 ? U : f0, 10);
  (St(e, [0, 3.014, 0], 1.06, 7),
    e.ring([0, 3.18, 0], 1.147, 0.091, k0, 12),
    at(e, [0, 4.105, 0], 1.231, 1.297, 8, 1, !0));
  for (let t = 0; t < 7; t++) {
    const s = (q * (t + 0.514)) / 7;
    e.stem([M(0.693, s, 2.781), M(1.062, s, 3.314), M(1.376, s, 4.238)], [0.091, 0.157, 0.005], F0, 6);
  }
  (e.stem(
    [
      [0, 3.56, 0.81],
      [0, 3.649, 1.56],
      [0, 3.69, 1.897],
    ],
    [0.084, 0.111, 0.003],
    Q,
    6,
  ),
    e.stem(
      [
        [-0.99, 3.679, 1.05],
        [-0.373, 3.588, 1.419],
        [0.373, 3.588, 1.419],
        [0.99, 3.679, 1.05],
      ],
      [0.021, 0.089, 0.089, 0.021],
      c0,
      6,
    ),
    K0(e, [0, 5.23, 0], 0.671, -0.317));
}
function Is(e) {
  (lt(e, 2.062, 0.45, 15),
    e.lathe(
      [0, 0, 0],
      [
        [0.38, 1.713],
        [0.561, 1.604],
        [0.673, 1.604],
        [0.726, 1.36],
        [0.948, 1.262],
        [0.963, 0.06],
      ],
      I0,
      12,
    ));
  for (const [t, s] of [
    [0.59, 1.604],
    [0.952, 1.276],
    [1.341, 0.632],
  ])
    e.ring([0, t, 0], s, 0.071, U, 12);
  for (let t = 0; t < 8; t++) {
    const s = (t * q) / 8;
    (e.leaf([0, 0.886, 0], s, 1.482, 0.483, 0.377, -0.071, M0, U),
      e.crystal(M(1.673, s, 0.683), 0.137, 0.437, C0, 4));
  }
  e.lathe(
    [0, 0.912, 0],
    [
      [0, 0.721],
      [0.143, 0.661],
      [0.411, 0.518],
      [0.541, 0.76],
      [0.64, 0.742],
      [0.66, 0.011],
    ],
    k0,
    10,
    0.041,
    0.09,
  );
  for (const t of s0) {
    const s = [
      [t * 0.698, 0.839, -0.225],
      [t * 1.204, 1.596, -0.182],
      [t * 1.506, 2.536, -0.198],
      [t * 1.457, 3.373, -0.244],
      [t * 1.075, 4.019, -0.438],
      [t * 0.819, 4.116, -0.643],
    ];
    (e.stem(s, [0.338, 0.299, 0.234, 0.146, 0.095, 0.006], F0, 10),
      e.stem(
        s.map(([o, i, r]) => [o, i, r + 0.092]),
        [0.326, 0.287, 0.218, 0.14, 0.088, 0.001],
        Q,
        8,
      ),
      e.crystal([t * 1.411, 2.129, 0.053], 0.173, 0.916, M0),
      e.stem(
        [
          [t * 1.204, 1.676, -0.241],
          [t * 1.901, 2.091, -0.382],
          [t * 2.013, 3.165, -0.497],
        ],
        [0.196, 0.129, 0.002],
        Q,
        7,
      ));
  }
  (e.illumination([0, 2.4, 0], 1.9),
    e.bundle(() =>
      e.animate(5, 0.91, () => {
        (e.crystal([0, 1.749, 0], 0.683, 1.916, K(16356135, 0.81, 0.45), 7),
          e.ring([0, 2.726, 0], 0.756, 0.041, C0, 16),
          e.ring([0, 2.79, 0], 0.781, 0.023, U, 16));
        for (let t = 0; t < 7; t++) e.oval(M(0.76, (t / 7) * q, 2.724), [0.084, 0.085, 0.084], C0, 6, 4);
      }),
    ));
}
function Fs(e) {
  e.place([0, 0, 0], 0, 1 / 3, () => {
    const s = K(14662784, 0.126, 0.055, 0, 0.68),
      o = K(12744499, 0.293, 0.051, 0, 0.38),
      i = K(8041282, 0.193, 0.054, 0, 0.45),
      r = K(10929475, 0.11, 0.08, 0, 0.38);
    (e.ring([0, 2.544 - 0.216, 0], 2.672, 0.133, d0, 24),
      e.ring([0, 2.544 - 0.093, 0], 2.696, 0.084, f0, 24));
    for (let h = 0; h < 30; h++) {
      const v = (h / 30) * q,
        x = 3.246 + 0.172 * Math.cos(v * 3 + 1.37);
      e.place([0, 2.544, 0], v, 1, () => {
        (e.oval([0, 0, 2.638], [0.361, 0.112, x - 2.514], h % 3 ? c0 : g0, 7, 4, 0.083),
          h % 2 === 0 &&
            (e.stem(
              [
                [0, -1.23, 1.886],
                [0, -0.726, 2.491],
                [0, -0.096, x],
              ],
              [0.134, 0.119, 0.076],
              d0,
              6,
            ),
            e.stem(
              [
                [0, -0.691, 2.532],
                [0, -0.589, 2.647],
              ],
              0.143,
              f0,
              5,
            )));
      });
    }
    const n = [],
      a = [];
    for (let h = 0; h < 32; h++) {
      const v = (h / 32) * q,
        x = 3.211 + 0.172 * Math.cos(v * 3 + 1.37);
      (n.push(M(x, v, 2.544 - 0.114)), a.push(M(x, v, 2.544 + 0.023)));
    }
    (e.stem(n, 0.116, g0, 6, !0), e.stem(a, 0.054, Q, 5, !0));
    const c = [],
      d = [];
    for (let h = 0; h <= 18; h++) {
      const v = h / 18,
        x = 1.485 - 2.066 * v,
        b = 0.063 + v * (2.544 - 0.047),
        w = 3.178 - 0.188 * v + 0.358 * Math.sin(v * Math.PI);
      (e.place(M(w, x, b), x, 1, () => {
        (e.oval([0, 0, 0], [0.242, 0.094, 0.569], h % 2 ? 12155201 : 13339977, 8, 4, 0.065),
          e.stem(
            [
              [0.128, 0.074, -0.312],
              [0.128, 0.092, 0.021],
              [0.128, 0.078, 0.323],
            ],
            [0.004, 0.016, 0.004],
            s,
            4,
          ),
          h % 3 === 0 &&
            (e.stem(
              [
                [0, -0.172, 0.384],
                [0, 0.453, 0.424],
              ],
              [0.053, 0.045],
              d0,
              6,
            ),
            e.stem(
              [
                [0, 0.306, 0.408],
                [0, 0.427, 0.421],
              ],
              0.066,
              s,
              5,
            ),
            h % 6 === 0 && G0(e, [0, 0.528, 0.424], 0.716)));
      }),
        d.push(M(w + 0.288, x, b - 0.113)),
        c.push(M(w + 0.423, x, b + 0.368 - 0.069 * Math.abs(Math.sin((h * Math.PI) / 3)))));
    }
    (e.stem(d, 0.072, g0, 6), e.stem(c, 0.033, f0, 5));
    function l(h, v) {
      e.bundle(() =>
        e.place(h, 0, v, () => {
          (e.lathe(
            [0, 0, 0],
            [
              [0, 0.03],
              [0.023, 0.139],
              [0.204, 0.236],
              [0.369, 0.186],
              [0.413, 0.094],
              [0.541, 0.099],
            ],
            K(16752407, 0.43, 0.374, 0, 0.119),
            9,
          ),
            e.ring([0, 0.409, 0], 0.113, 0.036, o, 9, 4),
            e.ring([0, 0.223, 0], 0.231, 0.033, s, 9, 4),
            e.oval([0, 0.525, 0], [0.122, 0.048, 0.118], d0, 7, 4),
            e.illumination([0, 0.249, 0], 0.479));
        }),
      );
    }
    (l([0.193, 2.544 + 0.092, 2.847], 1.392),
      l([0.72, 2.544 + 0.082, 2.742], 1.031),
      l([0.502, 2.544 + 0.121, 3.179], 0.847));
    function f(h, v, x, b) {
      e.place(h, v, x, () => {
        (e.lathe(
          [0, 0, 0],
          [
            [-0.13, 0.683, 0.53],
            [0.086, 0.864],
            [0.704, 0.91],
            [1.046, 0.731],
            [1.342, 0.407],
            [1.531, 0.062],
          ],
          g0,
          12,
          0.069,
        ),
          e.ring([0, 0.116, 0], 0.88, 0.059, c0, 12));
        for (let w = 0; w < 7; w++) {
          const $ = (w / 7) * q;
          (w !== 0 &&
            e.place(M(0.872, $, 0.527), $, 1, () => {
              (e.oval([0, 0, 0], [0.182, 0.271, 0.111], d0, 7, 4),
                e.oval([0, 0.017, 0.041], [0.139, 0.207, 0.097], ct, 7, 5),
                e.illumination([0, 0.029, 0.114], 0.513),
                e.stem(
                  [
                    [0, -0.217, 0.124],
                    [0, 0.243, 0.124],
                  ],
                  0.023,
                  g0,
                  4,
                ));
            }),
            e.stem(
              [M(0.863, $ + 0.448, 0.054), M(0.953, $ + 0.437, 0.521), M(0.77, $ + 0.308, 1.079)],
              [0.069, 0.052, 0.044],
              f0,
              5,
            ));
        }
        (e.bundle(() => {
          const w = [-0.301, 2.323, -0.387];
          for (let $ = 0; $ < 9; $++) {
            const S = ($ / 9) * q,
              k = M(1.235, S, 0.924 + 0.162 * Math.sin(S * 2.7 + 0.646)),
              T = k[0] - w[0],
              P = k[2] - w[2],
              V = $ % 3 === 0 ? (b ? J0 : M0) : $ % 3 === 1 ? b0 : b ? i : r;
            e.leaf(
              w,
              Math.atan2(T, P),
              Math.hypot(T, P),
              0.514,
              k[1] - w[1],
              -0.122,
              V,
              U,
              0.187,
              0.041,
              8,
            );
          }
          for (let $ = 0; $ < 2; $++) {
            const S = [];
            for (let k = 0; k < 36; k++) {
              const T = (k / 36) * q,
                P = 0.924 + 0.162 * Math.sin(T * 2.7 + 0.646),
                V = ($ === 0 ? 0.34 : 0.648) + 0.037 * Math.sin(T * 5),
                N = k % 4 === 0 ? 0.057 : k % 2 === 0 ? 0.155 : 0.104,
                X = 1.235 * V + N,
                g = M(X, T, w[1] + (P - w[1]) * V - 0.122 * Math.sin(V * Math.PI) + N);
              S.push(p0(g, [w[0] * (1 - V), 0, w[2] * (1 - V)]));
            }
            e.stem(S, $ === 0 ? 0.026 : 0.033, s, 4, !0);
          }
          for (const $ of s0)
            e.stem(
              [
                [-0.192, 2.111, -0.291],
                w,
                [-0.302 + 0.214 * $, 2.587, -0.542],
                [-0.293 + 0.439 * $, 2.681, -0.671],
              ],
              [0.101, 0.083, 0.061, 0.004],
              Q,
              6,
            );
          e.ring([-0.278, 2.181, -0.338], 0.164, 0.052, U, 9, 5);
        }),
          b
            ? (Rt(e, [0, 0.053, 0.928], 0.559, 0, !1), K0(e, [-0.285, 2.267, -0.376], 0.768, 0.187))
            : (e.oval([0, 0.402, 0.874], [0.235, 0.369, 0.136], d0, 8, 5),
              e.oval([0, 0.401, 0.924], [0.182, 0.286, 0.138], C0, 8, 5),
              e.stem(
                [
                  [0, 0.122, 1.064],
                  [0, 0.683, 1.065],
                ],
                0.034,
                g0,
                5,
              )));
      });
    }
    (f([-1.442, 2.544 + 0.067, 2.072], -0.269, 1.026, !0),
      f([2.214, 2.544 + 0.044, 1.217], 0.36, 0.782, !1));
    for (const h of s0) {
      const v = h * 1.267;
      e.place(M(3.21, v, 2.544), h * 0.374, 1, () => {
        (e.stem(
          [
            [0, -0.341, 0],
            [0, 0.431, 0.031],
            [h * 0.166, 1.024, -0.081],
          ],
          [0.086, 0.062, 0.047],
          g0,
          6,
        ),
          e.stem(
            [
              [-0.346, 0.079, 0.084],
              [0.346, 0.079, 0.084],
            ],
            0.046,
            Q,
            5,
          ),
          e.surface(5, 6, M0, (x, b) => [
            [
              (x - 0.5) * 0.636,
              0.067 - (1.001 - 0.342 * Math.abs(2 * x - 1)) * b,
              0.129 + 0.128 * b + 0.051 * Math.sin(x * 9 - b),
            ],
            0.816 + 0.151 * Math.cos(x * 11),
          ]),
          e.crystal([0, -0.706, 0.253], 0.113, 0.416, U, 4),
          G0(e, [h * 0.171, 1.047, -0.082], 0.829));
      });
    }
    const m = [];
    for (let h = 0; h <= 14; h++) {
      const v = h / 14,
        x = -0.161 + v * 0.947,
        b = 3.361 - 0.127 * Math.sin(x * 2),
        w = 2.544 + 0.417 - 0.128 * Math.abs(Math.sin(v * Math.PI * 2));
      (m.push(M(b, x, w)),
        h % 7 === 0 &&
          (e.stem([M(b, x, 2.544 - 0.099), M(b, x, 2.544 + 0.532)], [0.064, 0.052], d0, 5),
          e.oval(M(b, x, 2.544 + 0.488), [0.082, 0.071, 0.082], U, 6, 4)));
    }
    e.stem(m, 0.032, s, 5);
    for (const h of s0) {
      const v = h * 1.144;
      e.place(M(3.189, v, 2.544 - 0.216), v, 1, () => {
        (e.stem(
          [
            [0, 0, 0],
            [0, -0.353, 0.087],
          ],
          0.028,
          s,
          4,
        ),
          G0(e, [0, -0.449, 0.139], 0.94));
      });
    }
  });
}
function jt(e, t, s, o) {
  e.place(t, 0, s, () => {
    e.lathe(
      [0, 0, 0],
      [
        [-0.96, 0.14, 0.56],
        [-0.81, 0.61, 0.72],
        [-0.54, 0.854],
        [-0.14, 1],
        [0, 0.943],
        [0.024, 0.76, 0.53],
        [-0.3, 0.01, 0.3],
      ],
      c0,
      10,
      0.052,
    );
    for (let i = 0; i < 8; i++) {
      const r = (i / 8) * q;
      e.stem(
        [M(0.424, r - 0.16, -0.87), M(0.922, r, -0.462), M(1.013, r + 0.144, -0.027)],
        [0.04, 0.082, 0.054],
        d0,
        4,
      );
    }
    (e.ring([0, -0.038, 0], 0.971, 0.09, f0, 10, 4),
      e.ring([0, -0.275, 0], 0.976, 0.065, Q, 10, 4),
      o());
  });
}
function Ts(e, t) {
  const s = K(16773079, 0.312, 0.149, 0, 0.099);
  for (const o of s0) {
    const i = [o * 1.567, 1.683, 0.381];
    (e.stem([[o * 1.033, 0.577, 0.322], [o * 1.679, 0.946, 0.311], i], [0.128, 0.146, 0.094], c0, 6),
      jt(e, i, 0.643, () => {
        for (let r = 0; r < 5; r++) {
          const n = (r / 5) * q;
          e.leaf(M(0.574, n, -0.278), n, 0.657, 0.401, 0.812, -0.043, r % 2 ? b0 : J0, f0, 0.159, 0, 4);
        }
        for (let r = 0; r < 3; r++) {
          const n = (r * q) / 3 + 0.21;
          e.oval(M(0.438, n, r ? 0.277 : 0.418), [0.356, 0.701, 0.349], s, 8, 6, 0.01, 0.112);
        }
      }));
  }
  if (t) {
    for (const o of s0) {
      const i = o * 1.146;
      (e.stem(
        [
          [o * 1.412, 1.422, -0.354],
          [o * 1.738, 2.117, -0.891],
          [i, 2.635, -1.033],
        ],
        [0.118, 0.103, 0.071],
        Q,
        6,
      ),
        jt(e, [o * 1.476, 2.564, -0.923], 0.507, () => {
          (e.oval([0, 0.549, 0], [0.619, 1.021, 0.628], K(16764528, 0.316, 0.376), 9, 7, 0.01, 0.16),
            e.illumination([0, 0.51, 0], 1.031));
        }));
    }
    for (let o = 0; o < 9; o++) {
      const i = (q * o) / 9;
      e.leaf(
        p0([0, 2.57, -0.706], M(0.57, i, 0)),
        i,
        1.043,
        0.423,
        (o % 2 ? 0.676 : 0.848) - 0.282 * Math.max(0, Math.cos(i)),
        0.044,
        o % 2 ? J0 : F0,
        U,
        0.132,
      );
    }
    (e.ring([0, 2.774, -0.721], 1.333, 0.06, U, 15), e.ring([0, 3.436, -0.72], 0.261, 0.067, U, 12));
  }
}
function js(e, t) {
  for (const s of s0) {
    const o = s * 1.813;
    (e.place([o, 0.082, 0.714], s * 0.452, 1, () => {
      e.lathe(
        [0, 0, 0],
        [
          [0, 0.44, 0.53],
          [0.431, 0.527],
          [0.696, 0.417],
          [1.223, 0.519],
          [1.349, 0.468],
        ],
        I0,
        10,
      );
      for (const i of [0.178, 0.542, 1.195]) e.ring([0, i, 0], 0.486, 0.059, Q, 10, 4);
      for (let i = 0; i < 10; i++) {
        const r = (i / 10) * q;
        e.stem(
          [M(0.501, r, 0.192), M(0.521, r + 0.285, 1.21), M(0.501, r + 0.628, 0.192)],
          0.021,
          f0,
          4,
        );
      }
      (e.oval([0, 1.28, 0], [0.506, 0.096, 0.503], F0, 10, 4),
        e.oval([0, 1.364, 0], [0.259, 0.026, 0.26], k0, 8, 3),
        e.stem(
          [
            [-0.367, 1.347, 0.391],
            [0.265, 1.405, -0.119],
          ],
          0.036,
          d0,
          5,
        ),
        e.oval([0.265, 1.415, -0.119], [0.089, 0.094, 0.1], U, 6, 4));
    }),
      e.place([s * 1.595, 0.351, -0.894], s * 0.313, 1, () => {
        for (let i = 0; i < 3; i++) {
          const r = s * (i - 1) * 0.243,
            n = 2.444 + 0.338 * i,
            a = r + s * 0.171;
          (e.stem(
            [
              [0, 0, 0],
              [a, n, 0],
            ],
            [0.079, 0.054],
            g0,
            5,
          ),
            e.stem(
              [
                [a, n - 0.306, 0],
                [a, n - 0.175, 0],
                [a + 0.084 * s, n + 0.499, 0],
              ],
              [0.049, 0.139, 0.002],
              i === 2 ? U : F0,
              6,
            ));
        }
        (e.stem(
          [
            [-0.391, 2.594, 0.057],
            [0.487, 2.594, 0.057],
          ],
          0.057,
          Q,
          6,
        ),
          e.surface(5, 6, M0, (i, r) => [
            [
              (i - 0.5) * 0.775,
              2.561 - (1.331 - 0.405 * Math.abs(i * 2 - 1)) * r,
              0.118 + 0.243 * r + 0.047 * Math.sin(10 * i),
            ],
            1 - 0.285 * r + 0.136 * Math.sin(10 * i),
          ]),
          e.crystal([0, 1.682, 0.244], 0.159, 0.536, U, 4));
      }));
  }
  if (t) {
    for (const s of s0)
      for (let o = 0; o < 3; o++) {
        const i = 0.177 + o * 0.286;
        e.stem(
          [
            [s * i, 2.371, 0.814],
            [s * (i + 0.447), 2.941, 0.657],
            [s * (i + 0.847), 3.183 - o * 0.056, 0.356],
            [s * (i + 1.176), 3.826 - o * 0.247, 0.176],
          ],
          [0.111, 0.192, 0.149, 0.003],
          o === 1 ? b0 : U,
          7,
        );
      }
    e.place(
      [0, 2.779, 1.424],
      0,
      1,
      () => {
        (e.oval([0, 0, 0], [0.563, 0.681, 0.238], U, 10, 6),
          e.oval([0, 0.019, 0.062], [0.459, 0.553, 0.25], b0, 10, 6),
          e.crystal([0, -0.426, 0.32], 0.254, 0.911, Q),
          e.oval([0, 0.015, 0.52], [0.108, 0.145, 0.116], C0, 7, 5));
      },
      -0.529,
    );
  }
}
function Ls(e, t) {
  const s = K(16399639, 0.305, 0.149, 0, 0.281);
  for (const o of s0) {
    (jt(e, [o * 0.887, 1.026, 1.559], 0.599, () => {
      for (let i = 0; i < 6; i++)
        e.oval(M(0.52, (i / 6) * q, 0.164), [0.318, 0.334, 0.325], i % 2 ? s : 16756261, 7, 5);
      (e.oval([0, 0.427, 0], [0.456, 0.41, 0.434], s, 8, 5),
        e.leaf([0, 0.732, 0], o * 1.39, 0.916, 0.338, 0.255, 0.226, 8957738, void 0, 0.226, 0, 5));
    }),
      e.stem(
        [
          [o * 1.684, 0.184, -0.011],
          [o * 1.824, 1.348, -0.146],
          [o * 1.834, 2.208, -0.381],
          [o * 1.373, 2.62, -0.771],
        ],
        [0.137, 0.109, 0.081, 0.034],
        c0,
      ),
      e.stem(
        [
          [o * 1.819, 1.749, -0.276],
          [o * 1.942, 1.971, 0.246],
          [o * 1.888, 1.901, 0.543],
        ],
        [0.085, 0.057, 0.032],
        c0,
        5,
      ),
      G0(e, [o * 1.888, 1.743, 0.544], 0.873));
    for (let i = 0; i < 5; i++)
      e.leaf(
        [o * 1.771, 1.188 + i * 0.274, -0.151 - i * 0.082],
        o * (i % 2 ? 1.762 : 0.614),
        0.746,
        0.291,
        0.262,
        0.312,
        i % 2 ? 7577897 : 10144305,
        void 0,
        0.241,
        0.045,
        5,
      );
  }
  e.stem(
    [
      [-1.4, 2.61, -0.77],
      [-0.715, 2.707, -1.169],
      [0.102, 2.618, -1.276],
      [0.734, 2.696, -1.082],
      [1.4, 2.61, -0.77],
    ],
    0.078,
    g0,
    5,
  );
  for (let o = 0; o < 8; o++) {
    const i = (o - 3.5) * 0.406,
      r = [i, 2.601, -1.191 + 0.201 * i * i];
    (e.leaf(
      r,
      Math.PI + o * 0.421,
      0.594,
      0.222,
      0.228,
      0.177,
      o % 2 ? 10144305 : 7711273,
      f0,
      0.168,
      0.046,
      5,
    ),
      (o > 4 || o < 2) && e.oval(p0(r, [0, -0.116, 0.044]), [0.178, 0.224, 0.182], s, 6, 5));
  }
  if (t) {
    (e.stem(
      [
        [0, 0.471, -1.247],
        [0.389, 1.628, -1.107],
        [0.548, 2.208, -1.259],
      ],
      [0.367, 0.287, 0.311],
      g0,
    ),
      e.ring([0.4, 1.832, -1.198], 0.285, 0.064, f0, 9, 4),
      it(e, [0.643, 1.871, -1.202], 0.929, -0.189, K(16756505, 0.138, 0.245), !0),
      it(e, [-0.54, 1.911, -1.169], 0.739, 0.224, K(16763446, 0.172, 0.182), !0));
    for (const o of s0)
      (e.leaf([0.11, 1.827, -1.199], o * 1.416, 1.555, 0.406, 0.994, -0.135, b0, U, 0.205),
        e.stem(
          [
            [o * 1.766, 1.909, -0.226],
            [o * 1.322, 2.663, -0.846],
            [o * 0.938, 2.862, -1.149],
          ],
          [0.079, 0.083, 0.01],
          Q,
        ));
  }
}
function Rs(e, t) {
  e.ring([0, 3.265, 0], 1.161, 0.091, U, 14);
  for (const s of s0)
    (e.place([s * 0.892, 3.455, 0.341], s * 0.942, 1, () => {
      (e.stem(
        [
          [0, -0.452, -0.26],
          [0, -0.093, 0.326],
          [0, 0, 0.758],
        ],
        [0.161, 0.135, 0.029],
        k0,
      ),
        e.stem(
          [
            [0, 0, -0.328],
            [0, 0.063, 0.583],
            [0, 0.094, 0.845],
            [0, 0.122, 1.329],
          ],
          [0.079, 0.086, 0.173, 0.005],
          F0,
          7,
        ));
      const o = [
        [-0.813, 0.094, 0.114],
        [-0.557, 0.038, 0.634],
        [0, 0.041, 0.738],
        [0.557, 0.038, 0.634],
        [0.813, 0.094, 0.114],
      ];
      (e.stem(o, [0.036, 0.093, 0.092, 0.093, 0.036], U, 6),
        e.stem([o[0], [0, 0.065, -0.151], o[4]], 0.023, f0, 4),
        e.oval([0, 0.146, 0.562], [0.117, 0.097, 0.131], J0, 6, 4));
    }),
      e.place([s * 0.457, 2.921, 0.667], s * 0.54, 1, () => {
        (e.stem(
          [
            [-0.389, 0, 0],
            [0.389, 0, 0],
          ],
          0.069,
          Q,
        ),
          e.surface(5, 6, M0, (o, i) => [
            [
              (o - 0.5) * 0.701,
              -i * (1.448 - 0.351 * Math.abs(2 * o - 1)),
              0.029 + 0.162 * i + 0.062 * Math.cos(o * 11),
            ],
            0.903 + 0.218 * Math.sin(11 * o),
          ]),
          e.crystal([0, -1.136, 0.19], 0.123, 0.505, U, 4));
      }));
  if (t) {
    for (let s = 0; s < 7; s++) {
      const o = ((s + 0.5) * q) / 7;
      (e.stem(
        [M(0.98, o, 3.991), M(1.374, o, 4.389), M(1.421, o, 4.868), M(1.221, o, 5.526)],
        [0.176, 0.152, 0.093, 0.003],
        U,
        7,
      ),
        e.oval(M(1.343, o, 4.383), [0.127, 0.139, 0.126], C0, 6, 4));
    }
    (e.ring([0, 4.387, 0], 1.381, 0.074, Q, 14, 5), e.ring([0, 5.159, 0], 0.494, 0.061, U, 12));
  }
}
function Us(e, t) {
  const s = K(4914386, 0.431, 0.426, 0, 0.167),
    o = K(16773073, 0.132, 0.243);
  for (const i of s0) {
    const r = [i * 1.374, 1.126, 1.037];
    e.stem([[i * 1.112, 0.317, 0.957], r], [0.121, 0.072], 6329913, 5);
    for (let n = 0; n < 7; n++) {
      const a = (q * n) / 7;
      (e.leaf(r, a, 0.743, 0.236, 0.257, 0.077, o, U, 0.09, 0.028, 6),
        e.leaf(
          p0(r, [0, -0.36, 0]),
          a + 0.222,
          0.86,
          0.215,
          0.296,
          -0.156,
          7582515,
          void 0,
          0.26,
          0,
          5,
        ));
    }
    (e.oval(p0(r, [0, 0.111, 0]), [0.304, 0.121, 0.317], Q, 9, 4),
      e.animate(5, i * 0.812, () => {
        e.oval(p0(r, [0, 0.763, 0]), [0.263, 0.421, 0.265], s, 9, 6, 0.011, -0.315);
      }),
      e.illumination(p0(r, [0, 0.609, 0]), 0.734));
  }
  t &&
    e.animate(5, 0.91, () => {
      e.place(
        [0, 2.799, -0.762],
        0,
        1,
        () => {
          (e.ring([0, 0, 0], 1.612, 0.062, U, 24, 5), e.ring([0, 0, 0], 1.781, 0.035, s, 24, 4));
          for (let i = 0; i < 13; i++) {
            const r = (i / 13) * q;
            (e.leaf(
              M(1.019, r, 0),
              r,
              i % 2 ? 1.208 : 1.027,
              0.307,
              0.297,
              -0.21,
              i % 2 ? b0 : J0,
              U,
              0.22,
              0,
              5,
            ),
              e.oval(M(1.781, r, 0.143), [0.082, 0.088, 0.083], s, 6, 4));
          }
        },
        1.161,
      );
    });
}
function Ds(e, t) {
  e.place([0, 0, 0], 0, 1 / 3, () => {
    for (const o of s0) {
      const i = o * 3.232;
      (jt(e, [i, 2.548, 1.112], 0.684, () => {
        for (let r = 0; r < 8; r++) {
          const n = (r / 8) * q;
          e.leaf(
            [0, -0.071, 0],
            n,
            1.161,
            0.49,
            1.169 + 0.632 * (r % 3),
            0.176,
            [7907365, 10209576, 11523373][r % 3],
            15723915,
            0.113,
            0.048,
            7,
          );
        }
      }),
        e.stem(
          [
            [i, 2.291, 1.516],
            [i, 3.737, 0.731],
            [o * 2.529, 3.981, 0.136],
            [o * 2.133, 3.801, 0.163],
          ],
          [0.029, 0.074, 0.093, 0.027],
          Q,
          5,
        ),
        G0(e, [o * 2.824, 3.846, 0.603], 1.076));
    }
    for (const [o, i, r] of [
      [-1.368, 4.257, 2.759],
      [2.107, 4.116, 1.995],
    ])
      (e.stem(
        [
          [o, i - 0.46, r - 0.57],
          [o, i, r],
        ],
        [0.082, 0.054],
        Q,
        5,
      ),
        e.oval([o, i, r], [0.105, 0.096, 0.117], U, 6, 4));
    e.stem(
      [
        [-1.368, 4.257, 2.759],
        [-0.436, 4.036, 2.808],
        [0.554, 3.966, 2.811],
        [1.321, 4.024, 2.536],
        [2.107, 4.116, 1.995],
      ],
      0.042,
      f0,
      5,
    );
    for (let o = 0; o < 5; o++) {
      const r = [
        -0.521 + 0.418 * o,
        4.036 - 0.076 * Math.sin(0.697 * o),
        2.804 - 0.115 * Math.max(o - 2, 0),
      ];
      (e.leaf(
        r,
        o % 2 ? 0.466 : -0.422,
        0.409,
        0.177,
        -0.598,
        0.016,
        o % 2 ? 9159977 : 12244776,
        f0,
        0,
        0,
        6,
      ),
        e.oval(r, [0.054, 0.068, 0.071], k0, 6, 4));
    }
    const s = [];
    for (let o = 0; o < 24; o++)
      s.push(M(3.21 + 0.171 * Math.cos((o / 24) * q * 3 + 1.37), (o / 24) * q, 2.454));
    (e.stem(s, 0.082, U, 5, !0),
      t &&
        e.place([2.294, 2.597, -1.101], 0.12, 1, () => {
          for (let o = 0; o < 4; o++) {
            const i = (o / 4) * q + 0.427;
            (e.stem(
              [M(0.703, i, 0.038), M(0.544, i, 1.441), M(0.529, i, 2.438)],
              [0.144, 0.093, 0.072],
              c0,
              5,
            ),
              e.stem([M(0.681, i, 0.112), M(0.549, i + Math.PI * 0.5, 1.45)], [0.073, 0.052], d0, 5));
          }
          (e.lathe(
            [0, 1.428, 0],
            [
              [-0.156, 0.519],
              [0, 0.907],
              [0.151, 0.89],
              [0.17, 0.071],
            ],
            g0,
            10,
            0.065,
          ),
            e.ring([0, 1.512, 0], 0.923, 0.066, U, 10, 5),
            at(e, [0, 2.348, 0], 1.071, 0.91, 8, 1, !0),
            K0(e, [0, 3.146, 0], 0.605, 0.147),
            e.place([0.127, 1.898, 0.269], 0.857, 1, () => {
              (e.stem(
                [
                  [0, 0, -0.33],
                  [0, 0.077, 0.166],
                  [0, 0.196, 1.023],
                ],
                [0.118, 0.144, 0.247],
                Q,
                9,
              ),
                e.stem(
                  [
                    [0, 0.191, 0.805],
                    [0, 0.221, 1.131],
                  ],
                  [0.263, 0.283],
                  U,
                  10,
                ),
                e.oval([0, 0.221, 1.14], [0.237, 0.243, 0.052], I0, 10, 6),
                e.oval([-0.059, 0.282, 1.196], [0.061, 0.068, 0.026], J0, 6, 4));
            }));
        }));
  });
}
function Hs(e, t, s) {
  const o = s >= 3;
  switch (t) {
    case 'nest':
      zs(e, s);
      break;
    case 'lodge':
      (Fs(e), s >= 2 && Ds(e, o));
      break;
    case 'barracks':
      (Cs(e), s >= 2 && js(e, o));
      break;
    case 'nursery':
      ($s(e), s >= 2 && Ts(e, o));
      break;
    case 'farm':
      (As(e), s >= 2 && Ls(e, o));
      break;
    case 'tower':
      (Ps(e), s >= 2 && Rs(e, o));
      break;
    case 'shrine':
      (Is(e), s >= 2 && Us(e, o));
      break;
  }
}
function qs(e) {
  for (let t = 0; t < 8; t++) {
    const s = (q * (t + 0.5)) / 8,
      o = 1.08 + 0.122 * e.rnd();
    if (
      (e.stem([M(1, s, 0), M(1.031, s, o * 0.62), M(0.968, s, o)], [0.054, 0.045, 0.032], g0, 6),
      e.stem([M(0.988, s, 0.565), M(1.096, s, 0.572)], [0.046, 0.043], c0, 5),
      t !== 7)
    ) {
      for (const i of [0.312, 0.873])
        (e.stem([M(1.029, s, i), M(1.018, s + q / 8, i + 0.013)], 0.04, c0, 5),
          e.stem([M(1.025, s, i - 0.043), M(1.023, s, i + 0.058)], [0.062, 0.062], f0, 6));
      e.stem([M(1.038, s, 0.225), M(1.031, s + q / 8, 0.947)], [0.034, 0.029], c0, 5);
    }
  }
  for (const t of s0) {
    for (let s = 0; s < 3; s++) {
      const o = 0.431 + s * 0.057;
      e.stem(
        [
          [o * t, 0.042, 0.746],
          [o * t, 0.059, 1.061],
        ],
        [0.05, 0.05],
        c0,
        6,
      );
    }
    e.stem(
      [
        [t * 0.432, 0.116, 0.919],
        [t * 0.541, 0.096, 0.917],
      ],
      0.024,
      f0,
      5,
    );
  }
}
const Ws = K(15672854, 0.27, 0.11, 0, 0.24),
  _s = K(16638576, 0.14, 0.12),
  Wt = K(16751115, 0.46, 0.39, 0, 0.11),
  Es = K(14964997, 0.41, 0.13, 0, 0.15),
  Yt = K(16767809, 0.61, 0.41, 0, 0.1);
function _t(e, t, s, o, i) {
  e.place(
    t,
    0,
    s,
    () => {
      e.oval([0, 0, 0], [0.916, 1.14, 0.91], Ws, 14, 9, 0.044, 0.33);
      for (let r = 0; r < 5; r++) {
        const n = [6, 8, 10, 10, 8][r],
          a = (0.75 * Math.PI * (r - 2)) / 4;
        for (let c = 0; c < n; c++) {
          const d = Math.cos(a) * (0.92 + 0.299 * Math.sin(a)),
            l = M(d, ((c + (r % 2) * 0.5) * q) / n, Math.sin(a) * 1.12);
          e.oval(l, [0.046, 0.072, 0.046], _s, 4, 3);
        }
      }
      for (let r = 0; r < 7; r++)
        e.leaf(
          [0, 1.125, 0],
          (r * q) / 7,
          0.929,
          0.212,
          -0.35,
          0.085,
          r % 2 ? 7843365 : 5543730,
          void 0,
          0.2,
          0,
          4,
        );
      e.stem(
        [
          [0, 1, 0],
          [0, 1.34, 0.04],
          [0.15, 1.56, 0],
        ],
        [0.082, 0.065, 0.037],
        7772712,
      );
    },
    o,
    i,
  );
}
function Vs(e) {
  for (let t = 0; t < 9; t++) {
    const s = (q * (t + 0.22)) / 9;
    e.leaf(
      [0, 0.034, 0],
      s,
      1.23 + e.rnd() * 0.44,
      0.516,
      0.045 + 0.12 * e.rnd(),
      0.19 + e.rnd() * 0.15,
      t % 3 ? 5608750 : 8760860,
      11385159,
      0.131,
      0.066,
    );
  }
  (_t(e, [-0.34, 0.623, -0.276], 0.723, -0.233, 0.441),
    _t(e, [0.678, 0.428, 0.21], 0.52, 0.399, -0.79),
    _t(e, [-0.347, 0.347, 0.731], 0.46, 0.63, -0.212));
}
function Bs(e) {
  for (let t = 0; t < 14; t++) {
    const s = t % 5,
      o = ((s + 0.21 * e.rnd() + Math.floor(t / 5) * 0.51) * q) / 5,
      i = t / 14,
      r = 1.844 * i + 0.133,
      n = 1.642 - 0.894 * i * i + 0.15 * e.rnd(),
      a = M(0.21, o, 0.05),
      c = 0.498 - 0.188 * i,
      d = 0.6 - 0.25 * i;
    (e.leaf(
      a,
      o,
      n,
      c,
      r,
      d,
      [9948965, 7519265, 6071861, 12641844, 6073367][(s + t) % 5],
      15199083,
      0.35 * (e.rnd() - 0.5),
      0.09,
      9,
    ),
      e.place(a, o, 1, () => {
        for (let l = 1; l < 5; l++)
          for (const f of [-1, 1]) {
            const m = l / 6,
              h = (v) => r * v + d * Math.sin(v * Math.PI);
            e.stem(
              [
                [0, h(m) + 0.02, n * m],
                [
                  c * 0.62 * Math.sin(Math.PI * (m + 0.098)) * f,
                  h(m + 0.098) + 0.12 * c,
                  n * (m + 0.098),
                ],
              ],
              [0.017, 0.001],
              12704593,
              3,
            );
          }
      }));
  }
  for (let t = 0; t < 3; t++)
    e.place([0.58 * t - 0.45, 0.11, 1.08 + t * 0.13], 0.86, 0.9, () => {
      e.stem(
        [
          [0, 0, -0.753],
          [0.053, 0.04, 0.144],
          [0.112, 0.032, 0.7],
        ],
        [0.091, 0.081, 0.033],
        8953639,
      );
    });
}
function Gs(e) {
  (e.illumination([0, 0.266, 0], 1.68),
    e.oval([0, 0.07, 0], [1.235, 0.414, 1.121], 8667424, 12, 5, 0.231));
  for (let t = 0; t < 13; t++) {
    const s = (q * t) / 13;
    e.oval(
      M(1.09 + e.rnd() * 0.283, s, 0.084),
      [0.25, 0.25 * e.rnd() + 0.09, 0.27],
      t % 2 ? 7356712 : 9985585,
      6,
      4,
      0.296,
    );
  }
  for (let t = 0; t < 8; t++) {
    const s = (q * t) / 8,
      o = 0.52 + e.rnd() * 0.32,
      i = 1.03 + e.rnd() * 0.8 - 0.63 * Math.max(Math.cos(s), 0);
    e.place(
      M(o, s, 0.04),
      s,
      1,
      () => {
        e.crystal([0, 0, 0], 0.35 + e.rnd() * 0.19, i, [Wt, Es, Yt][t % 3]);
      },
      0.27 + e.rnd() * 0.42,
    );
  }
  e.place([0, 0.03, 0], -0.87, 1, () => e.crystal([0, 0, 0], 0.563, 2.139, Wt, 7), 0.15);
  for (let t = 0; t < 11; t++) {
    const s = (q * t) / 11;
    e.crystal(
      M(1.33 + e.rnd() * 0.21, s, 0.015),
      e.rnd() * 0.121 + 0.072,
      e.rnd() * 0.243 + 0.093,
      t % 2 ? Wt : Yt,
      5,
    );
  }
}
function Ks(e) {
  (e.lathe(
    [0, 0, 0],
    [
      [-0.04, 1.72],
      [0.28, 1.796],
      [0.32, 1.59],
      [0.5, 1.474],
      [0.6, 1.24],
      [0.61, 0.01],
    ],
    9466451,
    14,
    0.161,
  ),
    e.ring([0, 0.464, 0], 1.45, 0.063, Q, 14));
  for (let t = 0; t < 10; t++) {
    const s = (t / 10) * q;
    (e.leaf(M(0.21, s, 0.57), s, 1.55, 0.438, t % 2 ? 0.358 : 0.65, 0.062, t % 2 ? b0 : I0, U),
      e.crystal(M(1.55, s, 0.483), 0.124, 0.562, C0, 4),
      e.leaf(M(0.076, s + 0.262, 0.63), s + 0.262, 1.056, 0.383, 0.908, -0.216, M0, U));
  }
  (e.lathe(
    [0, 0, 0],
    [
      [0.4, 0.74],
      [0.96, 0.513],
      [1.34, 0.683],
      [1.49, 0.491],
      [1.591, 0.005],
    ],
    k0,
    12,
    0.026,
    0.13,
  ),
    e.ring([0, 1.36, 0], 0.644, 0.087, U, 12),
    e.animate(5, 0, () => {
      const t = [0, 2.84, 0];
      (e.illumination(t, 1.88),
        e.oval(t, [0.652, 0.652, 0.652], ct, 16, 10),
        e.oval(p0(t, [0, 0, 0.273]), [0.554, 0.555, 0.471], C0, 14, 9),
        e.place(
          t,
          0,
          1,
          () => {
            (e.ring([0, 0, 0], 0.779, 0.07, U, 24), e.ring([0, 0, 0], 1.086, 0.034, Q, 24));
            for (let s = 0; s < 16; s++) {
              const o = (q * s) / 16;
              e.stem(
                [M(0.76, o, 0), M(0.968, o + 0.067, 0), M(s % 2 ? 1.141 : 1.55, o + 0.165, 0)],
                [0.068, 0.115, 0.003],
                s % 2 ? Q : Yt,
                6,
              );
            }
          },
          1.031,
        ));
    }));
}
function Ns(e, t) {
  (t === 'food' && Vs(e), t === 'leaf' && Bs(e), t === 'amber' && Gs(e), t === 'relic' && Ks(e));
}
function qe(e, t = !0, s = 1) {
  const o = new vs();
  return (
    e === 'scaffold'
      ? qs(o)
      : m0(e)
        ? ks(o, e)
        : D0(e) || e === 'relic'
          ? Ns(o, e)
          : e === 'load-food' || e === 'load-leaf' || e === 'load-amber'
            ? Ss(o, e.slice(5))
            : Hs(o, e, s),
    o.finishMesh(t)
  );
}
const be = `
  attribute vec4 creature;
  attribute vec3 motion;
  uniform float seconds;
  attribute vec4 growth;
`,
  ye = `
  #include <begin_vertex>
  float tag=motion.x;
  float t=seconds+creature.y;
  float action=creature.z;
  if(tag==4.) {
    float flutter=motion.z/max(1.,length(instanceMatrix[0].xyz));
    transformed.z += flutter*.123*sin(t*4.8-motion.z*5.);
    transformed.y += flutter*.06*sin(t*5.2-motion.z*4.);
  }else if(tag==5.){
    transformed.y += .127*sin(t*1.93+motion.y);
  }else if(tag>0.){
    float walking=float(action==1.);
    float work=float(action==2.);
    float fight=float(action>=3.);
    float pace=t*16.;
    float wave=sin(pace);
    float attack=max(0.,action-3.);
    float toil=work*sin(t*10.4);
    float bounce=.009*sin(t*4.3)+walking*.034*abs(wave)-toil*.018;
    transformed.z += .17*attack;
    if(tag==1.){
      transformed.y += (1.-motion.z)*bounce+walking*.136*motion.z*max(0.,wave*motion.y);
      transformed.z += motion.z*walking*.239*cos(pace)*motion.y-.114*attack*motion.z;
      transformed.x += .048*sign(position.x)*walking*sin(pace)*motion.y*motion.z;
    }else{
      transformed.y += bounce;
      if(tag!=2.){
        transformed.y += (position.z-.182)*(.073*sin(t*3.)-.13*toil+.156*attack);
        transformed.z += attack*.08 + .064*toil;
        if(tag==3.){
          transformed.y += .062*motion.z*sin(t*8.+motion.y);
          transformed.x += .11*motion.z*sin(t*5.2+motion.y);
        }
        if(tag==7.) transformed.x += .056*motion.y*(toil+.43*fight-1.42*attack);
      }
    }
  }
  // Negative action codes belong to construction sites. Each piece
  // unfolds from its own pivot when the workers reach that layer.
  if(action<0.){
    float ratio=clamp((-action-growth.y)/growth.w,0.,1.);
    float spread=smoothstep(0.,.49,ratio);
    transformed=growth.xyz+(transformed-growth.xyz)*vec3(spread,ratio,spread);
  }
`,
  xe = `
  varying vec4 vFinish;
  varying vec3 vLocal;
  varying vec2 vBounce;
`;
function Os() {
  const e = { value: 0 },
    t = new oe({ vertexColors: !0, side: B0, specular: 16777215, shininess: 27, shadowSide: B0 }),
    s = new ts({ depthPacking: es, side: B0 }),
    o = new Uint8Array(16384);
  let i = 217;
  for (let a = 0; a < o.length; a++) ((i = (Math.imul(i, 1664525) + 1013904223) | 0), (o[a] = i >>> 24));
  const r = new ie(o, 128, 128, ss);
  ((r.magFilter = ae),
    (r.minFilter = os),
    (r.generateMipmaps = !0),
    (r.wrapS = r.wrapT = It),
    (r.needsUpdate = !0));
  const n = new Te().load('/forest/bark_brown_02.webp');
  return (
    (n.wrapS = n.wrapT = It),
    (n.anisotropy = 2),
    (s.onBeforeCompile = (a) => {
      ((a.uniforms.seconds = e),
        (a.vertexShader = be + a.vertexShader.replace('#include <begin_vertex>', ye)));
    }),
    (t.onBeforeCompile = (a) => {
      ((a.uniforms.seconds = e),
        (a.uniforms.grainMap = { value: r }),
        (a.uniforms.barkMap = { value: n }),
        (a.vertexShader =
          be +
          xe +
          `attribute vec4 finish; attribute vec2 bounce;
` +
          a.vertexShader.replace('#include <begin_vertex>', ye).replace(
            '#include <color_vertex>',
            `
        #include <color_vertex>
        vFinish=finish;
        vBounce=bounce;
        vLocal=position;
        if (finish.z>.01) {
          if(creature.x==1.) vColor.rgb=mix(vColor.rgb,vec3(vColor.g*1.34,vColor.g*.052,vColor.b*.083),finish.z);
          if(creature.x==2.) vColor.rgb=mix(vColor.rgb,vec3(vColor.g*1.46,vColor.g*.84,vColor.b*.22),finish.z);
        }
        vColor.rgb += max(0.,creature.w)*vec3(.24,.119,.012)*(.91+.42*sin(seconds*6.6));
        vColor.rgb += max(0.,-creature.w)*vec3(.39,.081,.017);
      `,
          )),
        (a.fragmentShader =
          xe +
          `uniform sampler2D grainMap, barkMap;
` +
          a.fragmentShader
            .replace(
              '#include <color_fragment>',
              `
        #include <color_fragment>
        vec2 st=(vLocal.xz + vLocal.y*vec2(.52,-.72));
        float n=texture2D(grainMap,st*.079).r*.52+texture2D(grainMap,st*.221).r*.48;
        vec2 woodUV=vec2(vLocal.x+.59*vLocal.z,vLocal.y+.243*vLocal.z-.279*vLocal.x);
        vec3 fibrous=texture2D(barkMap,woodUV*vec2(.148,.194)).rgb;
        float fiber=clamp(dot(fibrous,vec3(.84,1.67,.62)),.27,1.87);
        float abrasion=.59*n+.41*fiber;
        float fiberMix=mix(1.,fiber,vFinish.w*.73)+(n-.5)*vFinish.w*.97;
        float patina=clamp((vFinish.x-.21)*3.,0.,1.)*(1.-smoothstep(.31,.645,abrasion));
        vec3 base=diffuseColor.rgb;
        diffuseColor.rgb*=max(.25,fiberMix)*mix(1.,vBounce.x,.91);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.28,.627,.62),patina);
        totalEmissiveRadiance += base*vFinish.y;
        totalEmissiveRadiance += vBounce.y*vec3(.21,.066,.007)*(.26+base)*(.7+.3*vBounce.x);
      `,
            )
            .replace(
              '#include <specularmap_fragment>',
              `
        float specularStrength=vFinish.x*vBounce.x*mix(.56,1.28,n);
      `,
            )));
    }),
    { lit: t, depth: s, grain: r, bark: n, time: e }
  );
}
function Xs() {
  const e = new je({
      transparent: !0,
      depthWrite: !1,
      vertexShader: `
      varying vec2 vOffset;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        vOffset=uv*2.-1.;
      }
    `,
      fragmentShader: `
      varying vec2 vOffset;
      void main(){
        gl_FragColor=vec4(.055,.014,.008,.59*(1.-smoothstep(.2,1.,dot(vOffset,vOffset))));
        #include <colorspace_fragment>
      }
    `,
    }),
    t = new Y0(new ne(2, 2).rotateX(-Math.PI * 0.5), e, 1024);
  return (
    (t.frustumCulled = !1),
    (t.count = 0),
    (t.name = 'Colony contact shadows'),
    t.instanceMatrix.setUsage(rt),
    t
  );
}
function Ys(e) {
  const t = new je({
      transparent: !0,
      depthWrite: !1,
      blending: is,
      uniforms: { seconds: e },
      vertexShader: `
      uniform float seconds;
      varying vec2 vOffset;
      varying float glint;
      void main(){
        vec4 center=modelViewMatrix*instanceMatrix[3];
        float radius=instanceMatrix[0][0];
        center.xy+=position.xy*radius;
        center.z+=radius*.397;
        gl_Position=projectionMatrix*center;
        vOffset=position.xy;
        glint=.93+.071*sin(seconds*4.76+instanceMatrix[3].x*5.61+instanceMatrix[3].z*2.7);
      }
    `,
      fragmentShader: `
      varying vec2 vOffset;
      varying float glint;
      void main(){
        float d2=dot(vOffset,vOffset);
        float intensity=glint*max(0.,exp(-d2*4.8)-.01);
        gl_FragColor=vec4(1.,.51,.096,.291*intensity);
      }
    `,
    }),
    s = new Y0(new ne(2, 2), t, 1024);
  return ((s.frustumCulled = !1), (s.count = 0), (s.name = 'Hearths'), s.instanceMatrix.setUsage(rt), s);
}
function yt(e, t) {
  (e.clearUpdateRanges(), t > 0 && (e.addUpdateRange(0, t * e.itemSize), (e.needsUpdate = !0)));
}
function Zs(e) {
  const { lit: t, depth: s, grain: o, bark: i, time: r } = Os(),
    n = Xs(),
    a = Ys(r),
    c = new v0(),
    d = new Z0(),
    l = new Fe();
  ((l.name = 'Colonies'), l.add(n, a), e.add(l));
  const f = new Map(),
    m = 512,
    h = (w, $) => {
      const S = $ === 1 ? w : w + $;
      let k = f.get(S);
      if (!k) {
        const T = qe(w, !0, $);
        (T.setAttribute('creature', new as(new Float32Array(m * 4), 4).setUsage(rt)),
          (k = new Y0(T, t, m)),
          k.instanceMatrix.setUsage(rt),
          (k.customDepthMaterial = s),
          (k.name = S),
          (k.count = 0),
          (k.frustumCulled = !1),
          (k.castShadow = k.receiveShadow = !0),
          l.add(k),
          f.set(S, k));
      }
      return k;
    },
    v = new Z0(),
    x = new v0();
  function b(w, $, S = 1) {
    const k = h(w, S);
    if (k.count >= m) return;
    const T = k.count++;
    if ((k.setMatrixAt(T, v), ($.progress ?? 1) >= 1)) {
      const X = k.geometry.userData.lamps;
      for (let g = 0; g < X.length && a.count < 1024; g++) {
        const [p, u] = X[g];
        c.set(...p).applyMatrix4(v);
        const C = u * 1.243 * (w === 'lodge' ? $.r : 1);
        (d.makeScale(C, C, C).setPosition(c), a.setMatrixAt(a.count++, d));
      }
    }
    let P = $.action === 'walk' ? 1 : $.action === 'gather' || $.action === 'build' ? 2 : 0;
    if ($.action === 'attack') {
      const X = Ve[$.kind] ?? 1,
        g = r.value - ($.cooldown ?? 0) + X,
        p = Math.min(Math.abs(g - 0.048), Math.abs(X + 0.048 - g));
      P = 3 + Math.max(0, 1 - p / 0.229) ** 2;
    }
    w !== 'scaffold' &&
      ($.progress ?? 1) < 1 &&
      (P = -(0.18 + 0.82 * $.progress) * k.geometry.boundingBox.max.y);
    const V = $.hitAt === void 0 ? 0 : Math.max(0, 1 - (r.value - $.hitAt) / 0.141),
      N = V > 0 ? -V : ($.buff ?? 0) > 0 ? 1 : 0;
    k.geometry.getAttribute('creature').setXYZW(T, $.team, ($.id % 97) * 0.613, P, N);
  }
  return {
    update(w, $) {
      ((r.value = $), (n.count = 0), (a.count = 0), f.forEach((S) => (S.count = 0)));
      for (const S of w) {
        if (S.hp <= 0) continue;
        const k = S.kind,
          T = m0(k),
          P = D0(k),
          V = 0.18 + (S.progress ?? 1) * 0.82,
          N =
            k === 'lodge'
              ? S.r
              : T
                ? S.r * 1.87
                : P
                  ? 0.69 + 0.31 * Math.sqrt(Math.max(0, (S.amount ?? S.maxHp) / S.maxHp))
                  : 1,
          X =
            k === 'lodge'
              ? 0
              : T
                ? S.angle
                : P
                  ? S.id * 1.946
                  : k === 'nest'
                    ? 0.166
                    : k === 'barracks'
                      ? -0.256
                      : k === 'relic'
                        ? 0
                        : 0.275 * Math.sin(S.id),
          g = k === 'lodge' && S.treeKind === 'stump' ? 0.76 * N : N;
        v.makeRotationY(X)
          .scale(x.set(N, g, N))
          .setPosition(S.x, 0, S.z);
        const p = k === 'nest' ? S.age : S.level;
        if ((b(k, S, p === 2 || p === 3 ? p : 1), T && S.carry && b(`load-${S.carry}`, S), V < 1)) {
          const C = (k === 'tower' ? 4.73 : k === 'lodge' ? g * 1.41 : 2.564) * (0.527 + 0.473 * V);
          (v
            .makeRotationY(X)
            .scale(x.set(S.r, C, S.r))
            .setPosition(S.x, 0, S.z),
            b('scaffold', S));
        }
        const u = S.r * (T ? 1.42 : k === 'lodge' ? 1.242 : 1.248 * N);
        (v
          .makeRotationY(X)
          .scale(x.set(u, 1, u * (T ? 1.465 : 1)))
          .setPosition(S.x, 0.016, S.z),
          n.count < 1024 && n.setMatrixAt(n.count++, v));
      }
      (yt(n.instanceMatrix, n.count),
        yt(a.instanceMatrix, a.count),
        f.forEach((S) => {
          ((S.visible = S.count > 0),
            S.visible &&
              (yt(S.instanceMatrix, S.count), yt(S.geometry.getAttribute('creature'), S.count)));
        }));
    },
    dispose() {
      (l.removeFromParent(),
        f.forEach((w) => {
          (w.geometry.dispose(), w.dispose());
        }),
        f.clear(),
        n.material.dispose(),
        n.geometry.dispose(),
        n.dispose(),
        a.geometry.dispose(),
        a.material.dispose(),
        a.dispose(),
        o.dispose(),
        i.dispose(),
        s.dispose(),
        t.dispose());
    },
  };
}
function Qs(e) {
  const t = new oe({
    vertexColors: !0,
    transparent: !0,
    opacity: 0.66,
    side: B0,
    depthWrite: !1,
    specular: 1445897,
  });
  t.forceSinglePass = !0;
  const s = new Pt(qe(e, !1), t);
  return ((s.rotation.y = e === 'barracks' ? -0.256 : 0), s);
}
const { PI: Zt, sin: u0, cos: U0 } = Math,
  we = 2430738;
function Js(e) {
  const t = [],
    s = [],
    o = [],
    i = new Q0();
  function r(d, l, f, m, h = 1) {
    (i.setHex(m), t.push(d, f, l), s.push(i.r * h, i.g * h, i.b * h));
  }
  function n(d, l, f, m, h) {
    const v = t.length / 3;
    for (let x = 0; x < 8; x++) {
      const b = (x * Zt) / 4;
      (r(d + U0(b) * f, l + u0(b) * f * 0.77, m, h), x > 1 && o.push(v, v + x - 1, v + x));
    }
  }
  function a(d, l, f) {
    const [m, h] = d,
      v = t.length / 3;
    (r(m, h, f, we),
      l.forEach(([x, b], w) => {
        (r(x, b, f, we), w > 0 && o.push(v, v + w, v + w + 1));
      }));
    for (const x of [-1, 1])
      for (let b = 1; b < l.length; b++) {
        let w = function (X, g, p) {
          r(m + X * ($ * (1 - g) + k * g - m), h + X * (S * (1 - g) + T * g - h), f + 0.002 * x, N, p);
        };
        const [$, S] = l[b - 1],
          [k, T] = l[b],
          P = t.length / 3,
          V = b === 1 || b === l.length - 1,
          N =
            e === 1
              ? V
                ? 16744741
                : 16756249
              : e === 2
                ? V
                  ? 8879103
                  : 10479103
                : V
                  ? 3053055
                  : 4515579;
        (w(0.07, 0.5, 0.56),
          w(0.76, 0.044, 0.98),
          w(0.86, 0.25, 1.34),
          w(0.84, 0.72, 1.34),
          w(0.73, 0.965, 0.91),
          o.push(P, P + 1, P + 2, P, P + 2, P + 3, P, P + 3, P + 4),
          n(
            m * 0.07 + ($ + k) * 0.465,
            h * 0.07 + (S + T) * 0.465,
            V ? 0.018 : 0.013,
            f + 0.003 * x,
            16775383,
          ));
      }
  }
  (a(
    [0.012, -0.041],
    [
      [0.068, 0.235],
      [0.124, 0.31],
      [0.22, 0.345],
      [0.298, 0.313],
      [0.38, 0.246],
      [0.428, 0.155],
      [0.432, 0.027],
      [0.366, -0.043],
    ],
    0,
  ),
    a(
      [0.009, -0.092],
      [
        [0.368, 0.054],
        [0.49, 0.018],
        [0.571, -0.054],
        [0.596, -0.161],
        [0.621, -0.26],
        [0.601, -0.375],
        [0.538, -0.395],
        [0.355, -0.325],
        [0.142, -0.203],
      ],
      0.012,
    ));
  const c = new se();
  return (
    c.setAttribute('position', new X0(t, 3)),
    c.setAttribute('color', new X0(s, 3)),
    c.setIndex(o),
    c
  );
}
function to(e, t, s, o, i) {
  const r = new Y0(
      i,
      new oe({ vertexColors: !0, specular: 7365463, shininess: 37, side: B0 }),
      o.length,
    ),
    n = { value: 0 };
  ((r.material.onBeforeCompile = (w) => {
    ((w.uniforms.ladyTime = n),
      (w.vertexShader =
        `uniform float ladyTime;
` +
        w.vertexShader.replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      float foot=smoothstep(.22,.31,abs(position.x))*(1.-smoothstep(.04,.1,position.y));
      float phase=ladyTime*13.+instanceMatrix[3].x;
      float stride=sin(phase)*sign(position.x)*(abs(position.z)>.1?-1.:1.);
      transformed.y+=foot*max(0.,stride)*.026;
      transformed.z+=foot*stride*.045;
    `,
        )));
  }),
    (r.name = 'Ladybirds'),
    r.instanceMatrix.setUsage(rt),
    (r.castShadow = r.receiveShadow = !0),
    (r.frustumCulled = !1),
    e.add(r));
  const c = t.obstacles
      .filter((w) => w.kind === 'pond' || w.kind === 'stump' || (w.kind === 'tree' && s() < 0.24))
      .map((w, $) => {
        const S = Zt * 2 * s(),
          k = w.kind === 'pond',
          T = w.x + (k ? 0 : U0(S) * w.r * 1.53),
          P = w.z + (k ? 0 : u0(S) * w.r * 1.53);
        return {
          x: T,
          z: P,
          pond: k,
          phase: $ * 2.39 + S,
          rate: 0.47 + 0.21 * s(),
          size: 0.91 + 0.34 * s(),
          radius: k ? w.r * 0.62 : 2.33,
        };
      }),
    d = new Le({ side: B0, vertexColors: !0 }),
    l = new Y0(Js(t.seed), d, c.length * 2),
    f = new Y0(new ns(1, 7, 5), new ot({ color: 2168595 }), c.length * 2);
  for (const [w, $] of [
    [l, 'Wings'],
    [f, 'Thoraxes'],
  ])
    ((w.name = 'Butterflies · ' + $),
      (w.castShadow = !0),
      (w.frustumCulled = !1),
      w.instanceMatrix.setUsage(rt),
      e.add(w));
  const m = new Z0(),
    h = new Z0(),
    v = new Ie(),
    x = new v0();
  function b(w) {
    n.value = w;
    for (let $ = 0; $ < c.length; $++) {
      const { x: S, z: k, pond: T, phase: P, rate: V, size: N, radius: X } = c[$],
        g = w * V + P,
        p = g + 0.37 * u0(g * 0.94),
        u = X * (u0(p) + 0.16 * u0(p * 2.11)),
        C = X * 0.79 * U0(p * 1.47 + P),
        z = Math.atan2(-U0(p) - 0.3376 * U0(p * 2.11), 1.1613 * u0(p * 1.47 + P)),
        D = 0.59 + 0.41 * u0(2.06 * g),
        R = u0(w * (18 + V * 8.6) + P + u0(g)),
        j = (T ? 1.31 : 2.48) + 0.62 * u0(p * 1.19) + 0.13 * u0(g * 5) + 0.047 * D * R;
      (v.set(0.22 + 0.12 * U0(p), z, 0.24 * u0(2.16 * p), 'YXZ'),
        m
          .makeRotationFromEuler(v)
          .scale(x.setScalar(N))
          .setPosition(S + u, j, k + C),
        f.setMatrixAt($ * 2, h.makeScale(0.039, 0.039, 0.249).premultiply(m)),
        f.setMatrixAt(
          $ * 2 + 1,
          h.makeScale(0.055, 0.055, 0.055).setPosition(0, 0, -0.17).premultiply(m),
        ));
      const A = 0.29 + (0.27 + 0.66 * D) * R;
      (l.setMatrixAt($ * 2, h.makeRotationZ(A).premultiply(m)),
        l.setMatrixAt($ * 2 + 1, h.makeRotationZ(Zt - A).premultiply(m)));
    }
    for (let $ = 0; $ < o.length; $++) {
      const { x: S, z: k, r: T, h: P, phase: V } = o[$],
        N = w * 0.37 + V,
        X = N + 0.38 * u0(2.4 * N),
        g = T * (0.28 + 0.048 * u0(3 * X)),
        p = 0.026 * u0(3 * X + V) + 0.024 * u0(9 * X - V) + 0.04 * U0(X),
        u = P * (0.966 + ((p + 0.034) * g * 1.78) / T);
      (v.set(0.03 * u0(5 * X), -X + 0.16 * U0(3 * X), 0.037 * u0(w * 11), 'YXZ'),
        m.makeRotationFromEuler(v).setPosition(S + g * U0(X), u, k + g * u0(X)),
        r.setMatrixAt($, m));
    }
    ((r.instanceMatrix.needsUpdate = !0),
      (l.instanceMatrix.needsUpdate = f.instanceMatrix.needsUpdate = !0));
  }
  return {
    update: b,
    dispose() {
      (r.material.dispose(), r.dispose(), f.material.dispose(), d.dispose(), l.dispose(), f.dispose());
    },
  };
}
const P0 = 768,
  Et = 128,
  xt = 14;
class eo {
  pixels = new Uint8Array(P0 * P0 * 4);
  constructor(t) {
    for (let s = 0; s < 2; s++) {
      const o = (i, r) => {
        const n = new rs(r.map(([c, d]) => new v0(s ? 100 - c : c, 0, s ? 100 - d : d))),
          a = Math.ceil(n.getLength() * 6);
        for (let c = 0; c <= a; c++) {
          const d = n.getPoint(c / a);
          this.dab(d.x, d.z, i * (1 + 0.11 * Math.sin(c * 0.085) + 0.08 * Math.sin(c * 0.039)), 0, 1);
        }
      };
      (o(2.85, [
        [2, 63],
        [12, 62],
        [26, 64],
        [32, 61],
        [36, 55],
        [42, 50],
        [50, 50],
      ]),
        o(2.25, [
          [26, 64],
          [32, 68],
          [41, 65],
          [48, 61],
          [50, 50],
        ]),
        o(2.05, [
          [24, 62],
          [24, 57],
          [29, 52],
          [29, 44],
          [23, 36],
          [23, 27],
          [26, 19],
          [38, 16],
          [50, 19],
        ]),
        o(1.95, [
          [26, 64],
          [22, 68],
          [24, 72],
          [21, 79],
          [24, 89],
          [17, 99],
        ]),
        o(2.4, [
          [21, 80],
          [28, 81],
          [39, 77],
          [47, 78],
          [50, 81],
        ]),
        o(1.95, [
          [50, 50],
          [51, 41],
          [47, 33],
          [50, 19],
        ]),
        o(1.8, [
          [4, 20],
          [14, 27],
          [23, 27],
        ]),
        this.dab(s ? 74 : 26, s ? 36 : 64, 10.6, 0, 1.08),
        this.dab(s ? 67 : 33, s ? 36 : 64, 5.6, 0, 0.98),
        this.dab(s ? 80 : 20, s ? 42 : 58, 5.1, 0, 0.94));
    }
    this.dab(50, 50, 7, 0, 1.22);
    for (const s of t.obstacles) this.dab(s.x, s.z, s.r * 1.65, 1, s.kind === 'pond' ? 0.95 : 1.55);
  }
  dab(t, s, o, i, r) {
    const n = P0 / Et;
    ((t = (t + xt) * n), (s = (s + xt) * n), (o *= n));
    const a = 255 * r,
      c = 1 / (o * o),
      d = Math.min(P0 - 1, t + o),
      l = Math.min(P0 - 1, s + o);
    for (let f = Math.max(0, Math.ceil(s - o)); f <= l; f++) {
      const m = (f - s) * (f - s);
      for (let h = Math.max(0, Math.ceil(t - o)); h <= d; h++) {
        const v = ((h - t) * (h - t) + m) * c;
        if (v >= 1) continue;
        const x = 4 * (f * P0 + h) + i,
          b = 1 - v;
        this.pixels[x] = Math.max(this.pixels[x], Math.min(255, a * b * b));
      }
    }
  }
  get(t, s, o = 0) {
    const i = Math.round(((t + xt) * P0) / Et),
      r = Math.round(((s + xt) * P0) / Et);
    return this.pixels[4 * (r * P0 + i) + o] / 255 || 0;
  }
  texture() {
    const t = new ie(this.pixels, P0, P0, Re);
    return ((t.magFilter = t.minFilter = ae), (t.needsUpdate = !0), t);
  }
}
function so(e) {
  const s = new Uint8Array(262144),
    o = (r) => r * r * (3 - 2 * r);
  for (let r = 0; r < 4; r++) {
    const n = 8 << r,
      a = Float32Array.from({ length: n * n }, e);
    for (let c = 0; c < 256; c++) {
      const d = (c * n) / 256,
        l = Math.floor(d),
        f = o(d - l),
        m = l * n,
        h = ((l + 1) % n) * n;
      for (let v = 0; v < 256; v++) {
        const x = (v * n) / 256,
          b = Math.floor(x),
          w = o(x - b),
          $ = (b + 1) % n,
          S = a[m + b] * (1 - w) + a[m + $] * w,
          k = a[h + b] * (1 - w) + a[h + $] * w;
        s[(c * 256 + v) * 4 + r] = Math.round(255 * (S * (1 - f) + k * f));
      }
    }
  }
  const i = new ie(s, 256, 256, Re);
  return ((i.magFilter = i.minFilter = ae), (i.wrapS = i.wrapT = It), (i.needsUpdate = !0), i);
}
const ke = `
  varying vec3 vForest;
  uniform float tForest;
`,
  oo = `
  uniform sampler2D noiseForest;
  vec3 sunlight(vec3 p) {
    vec2 uv = (p.xz - p.y*vec2(.696,.478))*.020;
    vec2 sway = 0.0025*vec2(sin(tForest*.47 + 6.*uv.y),cos(tForest*.34 - 4.*uv.x));
    vec4 n = texture2D(noiseForest, uv+sway);
    float beam = smoothstep(.34,.66,dot(n,vec4(.47,.27,.15,.11)));
    float fleck = smoothstep(.54,.76,dot(texture2D(noiseForest,uv*2.7-sway),vec4(.26,.26,.27,.21)));
    return mix(vec3(.36,.49,.59),vec3(1.24,1.14,.99),beam) + fleck*vec3(.39,.31,.16);
  }
`,
  io = `
  uniform sampler2D trailMap, duffMap, duffNormal;
  uniform vec3 turf, pathTint;
`,
  ao = `
  vec2 ground=vForest.xz;
  vec4 n=texture2D(noiseForest,ground*.031);
  vec4 gravel=texture2D(noiseForest,ground*.164);
  vec2 trailUV=(ground+vec2(14.)+(n.gb-.5)*.84+(gravel.rg-.5)*.28)/128.;
  vec2 paintField=texture2D(trailMap,trailUV).rg;
  paintField.g=texture2D(trailMap,(ground+vec2(14.08333))/128.).g;
  vec2 earthUV=vec2(ground.x,-ground.y)*.063+(n.rb-.5)*.026;
  vec2 mossUV=vec2(ground.x,-ground.y)*.071+(n.gb-.5)*.018;
  vec3 dirt=texture2D(map,earthUV).rgb;
  vec3 moss=texture2D(duffMap,mossUV).rgb;
  float luma=dot(moss,vec3(.29,.57,.14));
  float spread=dot(n,vec4(.44,.30,.15,.11))+.13*(gravel.r-.5);
  float erosion = paintField.r*.82 + .53*(.48-spread)+.16*(gravel.g-.5)+.37*(.31-luma);
  float cover = 1.-smoothstep(.0,.44,erosion);
  cover *= smoothstep(.14,.41,spread+.45*paintField.g);
  vec3 earth=pathTint*dirt*(.76+.41*n.r+.24*paintField.r+.13*gravel.g);
  // Desaturate the red cast in old leaf litter under the living moss.
  vec3 duff=mix(moss,vec3(luma),.79)*turf*(.69+.67*n.g+.25*gravel.r);
  duff *= mix(vec3(1.09,.92,.72),vec3(.64,1.,1.24),n.r);
  vec3 soil=mix(earth,duff,cover);
  soil *= 1.-.72*paintField.g;
  vec2 edge = max(-ground,ground-100.);
  soil *= (1.-.68*smoothstep(-1.,3.,max(edge.x,edge.y)));
  diffuseColor.rgb *= soil;
`,
  no = `
  vec3 mapN=mix(texture2D(normalMap,earthUV).xyz,texture2D(duffNormal,mossUV).xyz,cover)*2.-1.;
  mapN.xy *= .82;
  normal = normalize(tbn*mapN);
`;
function ro(e, t, s) {
  const o = new Te(),
    i = so(s),
    r = t.texture(),
    n = [i, r],
    a = {
      forest_ground_04: '#6a5a44',
      forest_leaves_02: '#8e703a',
      bark_brown_02: '#5f5640',
      mossy_rock: '#6c6b57',
    },
    c = (S, k = !1) => {
      const T = o.load('/forest/' + S + (k ? '_n' : '') + '.webp', (N) => {
          (N.dispose(), (N.needsUpdate = !0));
        }),
        P = document.createElement('canvas');
      P.width = P.height = 1;
      const V = P.getContext('2d');
      return (
        (V.fillStyle = k ? '#8080ff' : a[S]),
        V.fillRect(0, 0, 1, 1),
        (T.image = P),
        (T.needsUpdate = !0),
        k || (T.colorSpace = cs),
        (T.wrapS = T.wrapT = It),
        (T.anisotropy = 2),
        n.push(T),
        T
      );
    },
    d = (S) => ({ map: c(S), normalMap: c(S, !0) }),
    l = { value: 0 },
    f = { tForest: l, noiseForest: { value: i } },
    m = (S, k) => {
      S.customProgramCacheKey = () => 'woodland-' + k;
      const T =
        k === 'water'
          ? {
              deep: { value: new Q0(e === 2 ? 1324387 : e === 3 ? 2180930 : 939347) },
              shoal: { value: new Q0(e === 2 ? 5287133 : e === 3 ? 12041587 : 7980192) },
            }
          : k === 'floor'
            ? {
                trailMap: { value: r },
                duffMap: { value: c('forest_leaves_02') },
                duffNormal: { value: c('forest_leaves_02', !0) },
                turf: {
                  value:
                    e === 2
                      ? new v0(0.26, 0.76, 0.55)
                      : e === 3
                        ? new v0(0.82, 0.56, 0.235)
                        : new v0(0.49, 0.78, 0.203),
                },
                pathTint: { value: e === 2 ? new v0(1.15, 1.2, 1.18) : new v0(1.43, 1.125, 0.78) },
              }
            : {};
      return (
        (S.onBeforeCompile = (P) => {
          (Object.assign(P.uniforms, f, T),
            (P.vertexShader =
              ke +
              (k === 'flora'
                ? `attribute float bend;
`
                : '') +
              P.vertexShader.replace(
                '#include <begin_vertex>',
                `
          #include <begin_vertex>
          ${
            k === 'flora'
              ? `
          float phase = tForest*1.7 + position.x*.56 + position.z*.27;
          transformed.x += bend*(.056*sin(phase)+.028*cos(phase*1.83));
          transformed.z += bend*.032*sin(phase*.67);
          `
              : ''
          }
          vForest = (modelMatrix*vec4(transformed,1.)).xyz;
        `,
              )),
            (P.fragmentShader =
              ke +
              oo +
              (k === 'floor' ? io : '') +
              P.fragmentShader.replace(
                '#include <opaque_fragment>',
                `
          outgoingLight *= sunlight(vForest);
          #include <opaque_fragment>
        `,
              )),
            (k === 'floor' || k === 'water') &&
              (P.fragmentShader = P.fragmentShader.replace(
                '#include <lights_fragment_end>',
                `
          #include <lights_fragment_end>
          reflectedLight.directDiffuse *= 1.24;
          reflectedLight.indirectDiffuse *= .68;
        `,
              )),
            k === 'floor' &&
              (P.fragmentShader = P.fragmentShader
                .replace('#include <map_fragment>', ao)
                .replace('#include <normal_fragment_maps>', no)),
            k === 'water' &&
              ((P.vertexShader =
                `varying vec2 pondUV;
` + P.vertexShader.replace('#include <uv_vertex>', 'pondUV=uv;')),
              (P.fragmentShader =
                `varying vec2 pondUV; uniform vec3 deep, shoal;
` + P.fragmentShader.replace('#include <map_fragment>', co))),
            k === 'flora' &&
              ((P.vertexShader =
                `varying vec2 veinUV;
` + P.vertexShader.replace('#include <uv_vertex>', 'veinUV=uv;')),
              (P.fragmentShader =
                `varying vec2 veinUV;
` +
                P.fragmentShader
                  .replace(
                    '#include <color_fragment>',
                    `
          #include <color_fragment>
          vec2 rippleUV=vForest.xz+vForest.y*vec2(.31,.52);
          vec4 fleck=texture2D(noiseForest,rippleUV*.76);
          vec4 dust=texture2D(noiseForest,rippleUV*1.73);
          diffuseColor.rgb*=.78+.13*fleck.g+.17*fleck.a+.14*dust.a;
          if(veinUV.y>.0){
            float ribs=sin(veinUV.y*45.-abs(veinUV.x)*6.);
            float margin=1.-smoothstep(.0,.118,abs(veinUV.x));
            diffuseColor.rgb*=.91+.43*margin+.16*pow(.5+.5*ribs,6.);
            diffuseColor.rgb+=vec3(.038,.032,.011)*margin;
          }else if(veinUV.y<-.01){
            float r=-veinUV.y;
            float age=sin((r+fleck.g*.005)*164.);
            float crack=smoothstep(.88,.96,cos(veinUV.x*7.+sin(r*2.)*.04));
            diffuseColor.rgb*=(.73+.16*age+.09*fleck.r)*(1.-.56*crack*smoothstep(.31,.64,r));
          }
        `,
                  )
                  .replace(
                    '#include <normal_fragment_maps>',
                    `
          normal=normalize(normal+0.27*viewMatrix[1].xyz);
        `,
                  ))));
        }),
        S
      );
    },
    h = { vertexColors: !0, side: B0 },
    v = m(new ot(d('forest_ground_04')), 'floor'),
    x = m(new ot({ ...h, ...d('mossy_rock'), normalScale: new fe(0.74, 0.74) }), 'hard'),
    b = m(new ot({ ...h, ...d('bark_brown_02'), normalScale: new fe(0.82, 0.82) }), 'hard'),
    w = m(new ot(h), 'flora'),
    $ = m(new ot({ side: B0 }), 'water');
  return { materials: { ground: v, rock: x, bark: b, flora: w, water: $ }, time: l, textures: n };
}
const co = `
  vec2 lake=vForest.xz;
  vec2 drift=vec2(.018,.014)*tForest;
  vec2 uv=lake*vec2(.22,.53);
  vec4 a=texture2D(noiseForest,uv+drift);
  vec4 b=texture2D(noiseForest,uv*vec2(.74,1.42)-drift*.84);
  vec4 d=texture2D(noiseForest,uv*vec2(.61,.74)+drift*.67);
  float wave=dot(a+b-1.,vec4(.15,.16,.12,.07));
  float shore=length(pondUV)+wave*.04;
  vec2 reflectUV=lake*vec2(.038,.06)+wave*.043;
  vec4 trees=texture2D(noiseForest,reflectUV);
  float opening=smoothstep(.32,.68,dot(trees,vec4(.37,.32,.23,.08)));
  vec3 c=mix(deep,shoal,smoothstep(.41,1.09,shore+.038*wave));
  float shine=smoothstep(.16,.29,wave+.07*(d.g-.5));
  float ripple=smoothstep(.63,.86,d.a+wave);
  c=mix(c,vec3(.25,.64,.84),opening*.43);
  c*=.77+wave*.88+ripple*.09;
  c+=vec3(.53,.87,1.)*shine*opening;
  c+=vec3(.02,.075,.09)*smoothstep(.7,.9,a.b+wave);
  c*=1.-.78*smoothstep(.9,1.,shore);
  c+=vec3(.11,.18,.16)*(1.-smoothstep(.002,.011,abs(shore-.935+wave*.18)))*a.g;
  // An occasional drop from a leaf sends a train of ripples across the surface.
  float cycle=tForest*.163+.1;
  float seconds=fract(cycle)*6.13;
  vec2 origin=vec2(.26*sin(floor(cycle)*4.7),.24*cos(floor(cycle)*1.3));
  float radius=length(pondUV-origin);
  float fromFront=seconds*.37-radius;
  float fade=(1.-smoothstep(.0,.32,abs(fromFront)))*(1.-smoothstep(.2,1.9,seconds));
  c+=vec3(.17,.21,.23)*pow(max(0.,cos(fromFront*114.+wave*.7)),6.)*fade;
  diffuseColor.rgb*=c;
`,
  { PI: E0, sin: E, cos: O, abs: lo, sqrt: Qt } = Math,
  n0 = 2 * E0,
  Me = new Map();
function ho(e) {
  let t = Me.get(e);
  return (t || ((t = new Q0(e)), Me.set(e, t)), t);
}
class We {
  constructor(t) {
    this.layer = t;
  }
  layer;
  pos = [];
  col = [];
  uvs = [];
  wind = [];
  ix = [];
  get count() {
    return this.pos.length / 3;
  }
  vertex(t, s, o, i, r = 1, n = 0, a = 0, c = 0) {
    const d = ho(i);
    (this.pos.push(t, s, o),
      this.col.push(d.r * r, d.g * r, d.b * r),
      this.layer === 'flora' && this.wind.push(n),
      this.uvs.push(a, c));
  }
  strip(t, s, o = !1) {
    for (let i = 0; i < s; i++) {
      const r = t + i,
        n = r + s + 1;
      o ? this.ix.push(r, n, r + 1, n, n + 1, r + 1) : this.ix.push(r, r + 1, n, n, r + 1, n + 1);
    }
  }
  mesh(t) {
    const s = new se(),
      o = (r, n, a) => s.setAttribute(r, new X0(n, a));
    (o('position', this.pos, 3),
      o('color', this.col, 3),
      this.wind.length && o('bend', this.wind, 1),
      this.uvs.length && o('uv', this.uvs, 2),
      s.setIndex(this.ix),
      s.computeVertexNormals());
    const i = new Pt(s, t[this.layer]);
    return (
      (i.name = 'Glade · ' + this.layer),
      (i.matrixAutoUpdate = !1),
      (i.castShadow = this.layer !== 'water'),
      (i.receiveShadow = !0),
      i
    );
  }
  oval(t, s, o, i, r, n, a, c = 7, d = 4, l = 0) {
    for (let f = 0; f <= d; f++) {
      const m = E0 * (f / d - 0.5),
        h = this.count;
      for (let v = 0; v <= c; v++) {
        const x = (n0 * v) / c,
          b = O(m) + 0.001;
        this.vertex(
          t + i * O(x) * b,
          s + r * E(m),
          o + n * E(x) * b,
          a,
          0.89 + 0.18 * E(m),
          l,
          v / c,
          f / d,
        );
      }
      f && this.strip(h - c - 1, c, !0);
    }
  }
  stalk(t, s, o, i = 5, r = 0) {
    const n = new v0(),
      a = new v0(1, 0, 0),
      c = new v0(),
      d = new v0();
    let l = 0;
    for (let f = 0; f < t.length; f++) {
      const [m, h, v] = t[f],
        x = this.count;
      (c
        .fromArray(t[Math.min(f + 1, t.length - 1)])
        .sub(d.fromArray(t[Math.max(0, f - 1)]))
        .normalize(),
        !f && lo(c.x) > 0.9 && a.set(0, 0, 1),
        n.crossVectors(a, c).normalize(),
        a.crossVectors(c, n).normalize());
      const b = f / (t.length - 1);
      f && (l += d.distanceTo(c.set(m, h, v)));
      for (let w = 0; w <= i; w++) {
        const $ = (n0 * w) / i,
          S = O($) * s[f],
          k = E($) * s[f];
        this.vertex(
          m + a.x * S + n.x * k,
          h + a.y * S + n.y * k,
          v + a.z * S + n.z * k,
          o,
          0.56 + 0.52 * b,
          r * b,
          (w / i) * 0.62,
          l * 0.145,
        );
      }
      f && this.strip(x - i - 1, i, !0);
    }
  }
}
function fo(e, t, s, o, i) {
  const r = new Map();
  function n(g, p, u = 'flora') {
    const C = u + Math.floor(g / 16) + ':' + Math.floor(p / 16);
    let z = r.get(C);
    return (z || ((z = new We(u)), r.set(C, z)), z);
  }
  const a = (g, p) => g + (p - g) * i(),
    c = (g) => g[Math.floor(i() * g.length)],
    d = e.seed === 3,
    l = e.seed === 2,
    f = d
      ? [11769636, 8688437, 13733154, 11044649, 10919472]
      : l
        ? [6397043, 4429943, 7514183, 7714389, 4622424]
        : [6986793, 7708194, 4288282, 9350693, 7317801, 6524191, 4619305, 12303673],
    m = d
      ? [14702111, 15562009, 13121810, 16759851, 10108440]
      : [12350508, 8995106, 11765049, 10508320, 12811573, 14393144, 9851681],
    h = d
      ? [16743445, 16761900, 16742716, 16773091]
      : l
        ? [12229119, 13998079, 7923455, 15855103]
        : [16776420, 16762151, 16776424, 16746597, 16772556, 16776170, 11766775];
  function v(g, p, u, C = 7) {
    const z = n(g, p),
      D = c(f);
    for (let R = 0; R < C; R++) {
      const j = n0 * i(),
        A = a(0.45, 1.3) * u,
        I = a(0.025, 0.079) * u,
        F = g + u * a(-0.18, 0.18),
        L = p + u * a(-0.18, 0.18),
        B = A * a(0.12, 0.79),
        W = O(j),
        _ = E(j),
        t0 = A * a(0.59, 1.19),
        Y = i() < 0.6 ? D : c(f),
        G = z.count;
      (z.vertex(F - _ * I, -0.02, L + W * I, Y, 0.29),
        z.vertex(F + _ * I, -0.02, L - W * I, Y, 0.37),
        z.vertex(
          F + W * B * 0.27 - _ * I * 0.68,
          t0 * 0.55,
          L + _ * B * 0.27 + W * I * 0.68,
          Y,
          0.8,
          t0 * 0.26,
        ),
        z.vertex(
          F + W * B * 0.27 + _ * I * 0.68,
          t0 * 0.55,
          L + _ * B * 0.27 - W * I * 0.68,
          Y,
          0.98,
          t0 * 0.26,
        ),
        z.vertex(F + W * B, t0, L + _ * B, Y, 1.55, t0),
        z.ix.push(G, G + 1, G + 2, G + 2, G + 1, G + 3, G + 2, G + 3, G + 4));
    }
    t.dab(g, p, Math.max(0.32, u * 0.76), 1, 0.47);
  }
  function x(g, p, u, C, z, D, R, j, A, I, F, L = 'point') {
    const B = O(z),
      W = E(z),
      _ = D * a(-0.14, 0.14),
      t0 = L === 'dry' ? 8 : D < 0.26 ? 3 : 5;
    for (let Y = 0; Y <= t0; Y++) {
      const G = Y / t0;
      let H = R * Math.pow(0.002 + E(E0 * G), L === 'point' ? 0.93 : L === 'dry' ? 0.65 : 0.46);
      (L === 'petal' && (H *= (G + 0.42) * 0.88), L === 'dry' && (H *= Y % 2 === 0 ? 0.73 : 1));
      const r0 = D * G,
        Z = _ * G * G,
        e0 = p + B * r0 - W * Z,
        J = C + W * r0 + B * Z,
        o0 = u + G * j + E(G * E0) * A,
        a0 = g.count,
        i0 = L === 'petal' ? F : F * G,
        A0 = 0.55 + 0.65 * G;
      (g.vertex(e0 - W * H, o0, J + B * H, I, A0, i0, 1, G + 0.001),
        g.vertex(e0, o0 + H * (L === 'petal' ? -0.24 : 0.27), J, I, A0 * 1.35, i0, 0, G + 0.001),
        g.vertex(e0 + W * H, o0, J - B * H, I, A0 * 0.76, i0, -1, G + 0.001),
        Y && g.strip(a0 - 3, 2, !0));
    }
  }
  function b(g, p, u) {
    const C = n(g, p),
      z = 6 + Math.floor(i() * 5),
      D = c(f);
    for (let R = 0; R < z; R++) {
      const j = u * a(0.49, 1.1);
      x(
        C,
        g,
        0.025,
        p,
        (n0 * R) / z + i() * 0.39,
        j,
        j * a(0.13, 0.25),
        u * a(0.09, 0.71),
        u * a(0.24, 0.51),
        i() < 0.7 ? D : c(f),
        u * 0.8,
      );
    }
    t.dab(g, p, u * 1.37, 1, 0.62);
  }
  function w(g, p, u) {
    const C = n(g, p);
    for (let z = 0; z < 7; z++) {
      const D = (n0 * z) / 7 + i() * 0.6,
        R = O(D),
        j = E(D),
        A = u * a(0.49, 1),
        I = a(0.14, 0.66) * u,
        F = a(0.24, 0.45) * u,
        L = [],
        B = c(f);
      for (let W = 0; W <= 9; W++) {
        const _ = W / 9,
          t0 = _ * A,
          Y = g + R * t0,
          G = p + j * t0,
          H = 0.02 + _ * I + E(_ * E0) * F;
        if ((L.push([Y, H, G]), W >= 2))
          for (const r0 of [-1, 1]) {
            const Z = D + r0 * a(0.78, 1.19),
              e0 = (1.15 - _) * u * 0.36,
              J = C.count;
            (C.vertex(Y, H, G, B, 0.7, u * _ * 0.41),
              C.vertex(
                Y + O(Z) * e0 * 0.6 - j * 0.057 * u,
                H + 0.055 * u,
                G + E(Z) * e0 * 0.6 + R * 0.057 * u,
                B,
                1,
                u * _ * 0.41,
              ),
              C.vertex(Y + O(Z) * e0, H + 0.07 * u, G + E(Z) * e0, B, 1.29, u * _ * 0.41),
              C.vertex(
                Y + O(Z) * e0 * 0.51 + j * 0.057 * u,
                H + 0.06 * u,
                G + E(Z) * e0 * 0.51 - R * 0.057 * u,
                B,
                0.9,
                u * _ * 0.41,
              ),
              C.ix.push(J, J + 1, J + 2, J, J + 2, J + 3));
          }
      }
      C.stalk(
        L,
        [0.029, 0.026, 0.023, 0.02, 0.018, 0.016, 0.014, 0.011, 0.009, 0.005].map((W) => W * u),
        B,
        3,
        u * 0.41,
      );
    }
    t.dab(g, p, u, 1, 0.64);
  }
  function $(g, p, u) {
    const C = n(g, p),
      z = u * a(0.46, 0.93),
      D = i() * n0;
    C.stalk(
      [
        [g, 0, p],
        [g, z, p],
      ],
      [0.018 * u, 0.013 * u],
      7771434,
      3,
      z * 0.24,
    );
    const R = c([4360492, 6590243, 7053343, 7379756, 5344297]);
    for (let j = 0; j < 3; j++) {
      const A = D + (j * n0) / 3,
        I = O(A),
        F = E(A);
      for (let L = 0; L < 4; L++) {
        const B = [0, 0.21, 0.38, 0.47][L] * u,
          W = [0.018, 0.16, 0.19, 0.085][L] * u,
          _ = g + I * B,
          t0 = p + F * B,
          Y = z + [0, 0.14, 0.18, 0.15][L] * u,
          G = C.count,
          H = [0.52, 1.52, 1.13, 0.91][L];
        (C.vertex(_ - F * W, Y, t0 + I * W, R, H, z * 0.24),
          C.vertex(_, Y - W * 0.28, t0, L === 1 ? 12506464 : R, H, z * 0.24),
          C.vertex(_ + F * W, Y, t0 - I * W, R, 0.8 * H, z * 0.24),
          L && C.strip(G - 3, 2, !0));
      }
    }
    t.dab(g, p, u * 0.66, 1, 0.37);
  }
  function S(g, p, u, C, z = !1) {
    const D = n(g, p),
      R = i() * n0,
      j = g + u * O(R) * 0.24,
      A = p + u * E(R) * 0.24,
      I = u * a(1.37, 2.1),
      F = z ? u * 0.69 : u * 0.51,
      L = I * 0.85;
    if (
      (D.stalk(
        [
          [g, 0, p],
          [g, 0.36 * I, p],
          [(g + j) * 0.5, I * 0.75, (p + A) * 0.5],
          [j, I, A],
        ],
        [0.043 * u, 0.033 * u, 0.03 * u, 0.024 * u],
        7971882,
        5,
        L,
      ),
      z)
    )
      for (let _ = 0; _ < 4; _++)
        x(
          D,
          g,
          0.04 + I * 0.04 * _,
          p,
          R + _ * 2.39,
          u * 0.68,
          u * 0.14,
          u * 0.39,
          u * 0.14,
          c(f),
          u * 0.35,
        );
    const B = z ? 15 : 7,
      W = a(-0.21, 0.17);
    for (let _ = 0; _ < B; _++) {
      const t0 = R + (n0 * _) / B,
        Y = F * a(0.87, 1.1);
      x(
        D,
        j,
        I,
        A,
        t0,
        Y,
        F * (z ? 0.175 : 0.34),
        F * (W - 0.29 * E(t0) + a(-0.1, 0.1)),
        (_ % 2 === 0 ? 0.19 : 0.09) * F,
        C,
        L,
        'petal',
      );
    }
    if (
      (D.oval(j, I + 0.06 * F, A, F * 0.33, F * 0.22, F * 0.33, 16755467, z ? 12 : 6, z ? 6 : 3, L), z)
    )
      for (let _ = 0; _ < 16; _++) {
        const t0 = _ * 2.4,
          Y = F * 0.26 * Qt(_ / 16);
        D.oval(
          j + O(t0) * Y,
          I + (0.29 - (0.1 * _) / 16) * F,
          A + E(t0) * Y,
          0.054 * F,
          0.046 * F,
          0.054 * F,
          16766530,
          4,
          2,
          L,
        );
      }
    t.dab(g, p, u * 0.63, 1, 0.45);
  }
  function k(g, p, u, C = !0) {
    const z = n(g, p),
      D = u * a(0.69, 1.07),
      R = u * a(-0.18, 0.18),
      j = c(
        l
          ? [5762800, 8225791, 14327039]
          : C
            ? [13514272, 15946786, 15090206]
            : [14514214, 16759630, 13067299, 13667150],
      );
    (z.stalk(
      [
        [g, 0, p],
        [g, 0.23 * D, p],
        [g + R * 0.62, 0.66 * D, p],
        [g + R, D, p],
      ],
      [u * 0.23, u * 0.19, u * 0.118, u * 0.18],
      16770748,
      u < 0.44 ? 4 : 8,
    ),
      u > 0.44 && z.oval(g + R * 0.7, 0.78 * D, p, 0.21 * u, 0.079 * u, 0.21 * u, 15981740));
    const A = u * a(0.5, 0.71),
      I = [
        [0, -0.17],
        [0.78, -0.079],
        [0.96, -0.01],
        [1, 0.062],
        [0.88, 0.37],
        [0.61, 0.64],
        [0.32, 0.73],
        [0.005, 0.76],
      ],
      F = C ? 20 : u < 0.44 ? 6 : 11;
    for (let L = 0; L < I.length; L++) {
      const [B, W] = I[L],
        _ = z.count;
      for (let t0 = 0; t0 <= F; t0++) {
        const Y = (n0 * t0) / F,
          G = A * B * (1 + E(Y * 4) * 0.021);
        z.vertex(
          g + R + O(Y) * G,
          D + W * A + 0.09 * G * O(Y),
          p + E(Y) * G,
          L < 3 ? 16769963 : j,
          L < 2 ? 0.56 : L === 2 ? 1.2 : 0.69 + 0.47 * W,
        );
      }
      L && z.strip(_ - F - 1, F, !0);
    }
    if (C)
      for (let L = 0; L < 14; L++) {
        const B = 2.4 * L,
          W = 0.81 * Qt(L / 14),
          _ = a(0.045, 0.13) * A,
          t0 =
            W < 0.32
              ? 0.76 - (0.03 * W) / 0.32
              : W < 0.61
                ? 0.73 - (0.09 * (W - 0.32)) / 0.29
                : 0.64 - (0.27 * (W - 0.61)) / 0.27;
        z.oval(
          g + R + O(B) * A * W,
          D + (t0 + 0.09 * W * O(B)) * A,
          p + E(B) * A * W,
          _,
          _ * 0.41,
          _,
          16772546,
          5,
          3,
        );
      }
    t.dab(g, p, u * 0.95, 1, 0.78);
  }
  function T(g, p, u, C = !1) {
    const z = n(g, p, 'rock'),
      D = C ? 14 : u < 0.19 ? 5 : 7,
      R = C ? 6 : u < 0.19 ? 2 : 3,
      j = u * a(0.48, 0.95),
      A = a(0.66, 1.03),
      I = c([16777215, 14670542, 11447460, 11577746, 12759196]),
      F = a(-0.24, 0.24),
      L = i() * n0;
    for (let B = 0; B <= R; B++) {
      const W = B / R,
        _ = z.count,
        t0 = u * Math.pow(1e-4 + O(W * E0 * 0.5), 0.72);
      for (let Y = 0; Y <= D; Y++) {
        const G = (n0 * Y) / D,
          H = t0 * (0.95 + 0.13 * E(3 * G + L) + 0.055 * O(7 * G + B * 2 + L));
        z.vertex(
          g + H * O(G) + W * F * u,
          j * (Math.sin(W * E0 * 0.5) - 0.16 + E(G * 3 + L) * 0.07),
          p + H * E(G) * A,
          I,
          0.39 + 0.78 * W,
          0,
          (Y / D) * 1.93 + L * 0.2,
          W * 0.71,
        );
      }
      B && z.strip(_ - D - 1, D, !0);
    }
    t.dab(g, p, Math.max(0.27, u * 1.63), 1, 0.89);
  }
  const P = [];
  function V({ x: g, z: p, r: u, kind: C }, z = !1) {
    const D = n(g, p, 'bark'),
      R = n(g, p),
      j = 36,
      A = i() * n0,
      I = z ? u * a(1.7, 2.4) : u * (C === 'stump' ? 0.81 : 1.33 + 0.13 * E(A)),
      F = u * a(-0.18, 0.18);
    C === 'stump' && P.push({ x: g + F, z: p, r: u, h: I, phase: A });
    const L = [-0.055, 0.051, 0.23, 0.49, 0.79, 0.96, 1],
      B = [1.06, 1, 0.81, 0.71, 0.67, 0.67, 0.66],
      W = (H) => 1 + 0.068 * O(7 * H + A) + 0.051 * E(11 * H + 2 * A) + 0.027 * E(17 * H + A),
      _ = (H) =>
        1 +
        0.026 * E(3 * H + A) +
        0.024 * E(9 * H - A) +
        (C === 'tree' ? 0.036 : 0) * O(H * 8) +
        0.04 * O(H);
    for (let H = 0; H < L.length; H++) {
      const r0 = D.count,
        Z = L[H];
      for (let e0 = 0; e0 <= j; e0++) {
        const J = (n0 * e0) / j,
          o0 = u * B[H] * W(J) * (1 + Math.max(0, 0.27 - Z) * O(8 * J + A) * 0.59),
          a0 = I * Z * _(J);
        D.vertex(
          g + o0 * O(J) + F * Z,
          a0,
          p + o0 * E(J),
          H === 0 ? 6969912 : 15582871,
          (0.55 + 0.45 * Math.min(1, Z * 3)) * (1 + 0.11 * E(7 * J + A)),
          0,
          (e0 / j) * 3,
          Z * I * 0.206,
        );
      }
      H && D.strip(r0 - j - 1, j, !0);
    }
    const t0 = [
        0.66, 0.594, 0.572, 0.55, 0.49, 0.478, 0.402, 0.395, 0.33, 0.32, 0.264, 0.253, 0.199, 0.181,
        0.105, 0.093, 0.003,
      ],
      Y = [
        6374185, 7422499, 11828288, 15051873, 13932370, 10970677, 13867865, 9589540, 13470791, 9985586,
        12943941, 10510896, 12351036, 9195818, 11564351, 6698781, 5714201,
      ];
    for (let H = 0; H < t0.length; H++) {
      const r0 = R.count,
        Z = t0[H];
      for (let e0 = 0; e0 <= j; e0++) {
        const J = (n0 * e0) / j,
          o0 = Math.min(1, Z * 1.78),
          a0 = u * Z * (1 + (W(J) - 1) * o0),
          i0 = I * ((_(J) - 1) * o0 + 0.966 + 0.034 * o0) - (C === 'tree' ? (1 - o0) * u * 0.24 : 0);
        R.vertex(
          g + F + O(J) * a0 + E(A) * (1 - o0) * u * 0.05,
          i0,
          p + E(J) * a0,
          Y[H],
          (1 + 0.09 * O(J * 5)) * (C === 'tree' ? 0.45 : 0.87),
          0,
          J + A,
          -Z,
        );
      }
      H && R.strip(r0 - j - 1, j, !0);
    }
    for (let H = 0; H < 8; H++) {
      const r0 = (n0 * H) / 8 + A,
        Z = O(r0),
        e0 = E(r0),
        J = u * a(1.05, 1.43),
        o0 = [];
      for (let a0 = 0; a0 <= 5; a0++) {
        const i0 = a0 / 5,
          A0 = u * 0.38 + J * Math.pow(i0, 1.36),
          H0 = E(i0 * E0 * 2) * u * 0.048;
        o0.push([g + Z * A0 - e0 * H0, u * (0.62 * (1 - i0) ** 3 - 0.064), p + e0 * A0 + Z * H0]);
      }
      if (
        (D.stalk(
          o0,
          [0.32, 0.293, 0.255, 0.169, 0.103, 0.015].map((a0) => a0 * u),
          14860687,
          9,
        ),
        t.dab(o0[4][0], o0[4][2], u * 0.36, 1, 0.76),
        !z && H % 3 === 0)
      ) {
        const a0 = g + Z * u * 0.94,
          i0 = p + e0 * u * 0.94;
        H === 3 ? w(a0, i0, a(1.3, 1.9)) : b(a0, i0, a(0.9, 1.45));
      }
    }
    if (C === 'tree') {
      const H = d
        ? [12338202, 12868639, 15244066, 13207573, 9855530]
        : l
          ? [2647121, 3769195, 3572807, 5481539, 6859609]
          : [4157726, 3631905, 5866776, 7447844, 5735963, 4556059, 9286184];
      for (let r0 = 0; r0 < 4; r0++) {
        const Z = A + (n0 * r0) / 4,
          e0 = u * a(0.24, 0.54),
          J = g + F + O(Z) * e0,
          o0 = p + E(Z) * e0,
          a0 = I + u * a(0.14, 0.37);
        D.stalk(
          [
            [g + F, I - u * 0.29, p],
            [g + F + 0.53 * e0 * O(Z), I, p + 0.53 * e0 * E(Z)],
            [J, a0, o0],
          ],
          [u * 0.094, u * 0.08, u * 0.027],
          11830625,
          6,
        );
        for (let i0 = 0; i0 < 14; i0++) {
          const A0 = Z + 2.4 * i0,
            H0 = a(0.26, 0.64) * u,
            pt = i0 / 14;
          x(
            R,
            J,
            a0 - 0.19 * u + pt * u * 0.37,
            o0,
            A0,
            H0,
            H0 * a(0.18, 0.31),
            u * a(-0.24, 0.15),
            u * a(0.093, 0.24),
            c(H),
            0.86,
          );
        }
      }
      for (let r0 = 0; r0 < 20; r0++) {
        const Z = r0 * 2.39 + A,
          e0 = u * a(0.38, 0.67);
        x(
          R,
          g + F + O(Z) * e0,
          I - 0.034 * u,
          p + E(Z) * e0,
          Z + a(-0.64, 0.64),
          u * a(0.26, 0.47),
          u * a(0.066, 0.121),
          u * a(-0.37, -0.11),
          u * a(0.039, 0.19),
          c(H),
          0.5,
        );
      }
    }
    if (!z)
      for (let H = 0; H < (C === 'tree' ? 4 : 2); H++) {
        const r0 = 1.6 + H * 1.17 + a(-0.6, 0.6),
          Z = [],
          e0 = a(0.35, 0.8);
        for (let J = 0; J <= 12; J++) {
          const o0 = 1 - (J / 12) * e0,
            a0 = r0 + 0.14 * E(J * 0.36 + A),
            i0 = u * (0.72 + 0.16 * (1 - o0)) * W(a0),
            A0 = g + F * o0 + O(a0) * i0,
            H0 = p + E(a0) * i0,
            pt = I * o0 * _(a0);
          Z.push([A0, pt, H0]);
          const Ee = J % 2 === 0 ? 1 : -1,
            Ut = a(0.19, 0.42);
          x(R, A0, pt, H0, a0 + Ee * 1.09, Ut, 0.47 * Ut, -Ut * 0.66, 0.08, c(f), 0.085, 'round');
        }
        R.stalk(
          Z,
          Z.map((J, o0) => 0.037 - o0 * 0.0017),
          4613149,
          4,
        );
      }
    const G = a(0.47, 2.52);
    for (let H = 0; H < 6; H++) {
      const r0 = G + a(-0.53, 0.53),
        Z = a(0.22, 0.74),
        e0 = u * (0.88 - 0.18 * Z),
        J = g + F * Z + O(r0) * e0,
        o0 = p + E(r0) * e0,
        a0 = I * Z,
        i0 = u * a(0.12, 0.22);
      (R.oval(J, a0, o0, i0, 0.2 * i0, i0 * 0.86, 14992257, 11, 3),
        R.oval(J, a0 + 0.063 * i0, o0, i0 * 0.86, 0.23 * i0, i0 * 0.79, 12346664, 10, 3));
    }
  }
  function N(g, p, u, C) {
    const z = n(g, p),
      D = 16,
      R = i() * n0,
      j = z.count,
      A = c([5018920, 7316259, 8171314, 6071898]);
    z.vertex(g, 0.08, p, A, 0.65);
    for (let I = 0; I <= D; I++) {
      const F = R + (I * (n0 - 0.41)) / D;
      (z.vertex(g + O(F) * u, 0.119 + E(F * 3) * u * 0.046, p + E(F) * u, A, I % 2 ? 0.87 : 1.27),
        I && z.ix.push(j, j + I + 1, j + I));
    }
    if (C) {
      for (let I = 0; I < 20; I++) {
        const F = I >= 12;
        x(
          z,
          g,
          0.153,
          p,
          I * 2.4,
          u * (F ? 0.38 : 0.73),
          u * 0.147,
          u * (F ? 0.63 : 0.31),
          -0.052 * u,
          F ? 16766444 : 16752348,
          0,
          'petal',
        );
      }
      z.oval(g, 0.15 + u * 0.19, p, 0.19 * u, 0.23 * u, 0.19 * u, 16761900);
    }
  }
  function X({ x: g, z: p, r: u }) {
    const C = n(g, p, 'water'),
      z = i() * n0,
      D = 96,
      R = (A) => u * (0.974 + 0.038 * E(5 * A + z) + 0.028 * O(7 * A - z) + 0.018 * O(11 * A + z)),
      j = C.count;
    C.vertex(g, 0.022, p, 16777215);
    for (let A = 0; A <= D; A++) {
      const I = (n0 * A) / D,
        F = R(I);
      (C.vertex(g + O(I) * F, 0.022, p + E(I) * F, 16777215, 1, 0, O(I), E(I)),
        A && C.ix.push(j, j + A + 1, j + A));
    }
    for (let A = 0; A < 48; A++) {
      const I = z + (A * n0) / 48,
        F = u * a(0.041, 0.1),
        L = R(I) + a(-0.13, 0.14),
        B = g + O(I) * L,
        W = p + E(I) * L;
      (A % 4 !== 0 && T(B, W, F), i() < 0.6 && v(B, W, a(0.41, 0.9), 9), A % 9 === 1 && b(B, W, 0.9));
    }
    for (let A = 0; A < 4; A++) {
      const I = z + (n0 * A) / 4,
        F = R(I) - 0.34,
        L = g + O(I) * F,
        B = p + E(I) * F,
        W = n(L, B);
      for (let _ = 0; _ < 3; _++) {
        const t0 = L + a(-0.36, 0.36),
          Y = B + a(-0.42, 0.42),
          G = a(1.03, 1.68),
          H = a(-0.14, 0.14);
        (W.stalk(
          [
            [t0, 0, Y],
            [t0 + H, G, Y],
            [t0 + H, G + 0.39, Y],
          ],
          [0.034, 0.029, 0.015],
          8426803,
          4,
          0.34,
        ),
          W.oval(t0 + H, G - 0.05, Y, 0.087, 0.33, 0.087, 9127196, 6, 5, 0.31));
      }
      v(L, B, 1.4, 17);
    }
    for (let A = 0; A < 2; A++) {
      const I = z + A * 3.1 + 0.5;
      for (let F = 0; F < 5; F++) {
        const L = I + 0.23 * (F - 2),
          B = u * (F % 2 ? 0.73 : 0.52);
        N(g + O(L) * B, p + E(L) * B, F === 2 ? 0.77 : a(0.29, 0.54), F === 2);
      }
    }
  }
  for (const g of e.obstacles) {
    const { x: p, z: u, r: C, kind: z } = g;
    if (z === 'pond') X(g);
    else if (z === 'rock') {
      T(p, u, C, !0);
      for (let j = 0; j < 7; j++) {
        const A = i() * n0;
        T(p + C * 0.71 * O(A), u + C * 0.64 * E(A), C * a(0.15, 0.43), j === 0);
      }
    } else V(g);
    const D = c(h),
      R = i() * n0;
    for (let j = 0; j < 19; j++) {
      const A = R + (n0 * j) / 19,
        I = C * a(0.95, 1.14) + 0.13,
        F = p + O(A) * I,
        L = u + E(A) * I;
      (j < 5 && (z !== 'tree' || j < 2)
        ? S(F, L, a(0.48, 1.07), D, j % 2 === 0)
        : j === 5 && z !== 'pond'
          ? w(F, L, a(1.1, 1.59))
          : j > 11 && j < 15 && z !== 'pond' && (z !== 'tree' || R < 3.6)
            ? k(F, L, j === 13 ? 0.93 : a(0.43, 0.64), z !== 'rock' && z !== 'stump')
            : j % 3 === 0
              ? b(F, L, a(0.64, 1.03))
              : v(F, L, a(0.8, 1.16), 9),
        v(F + a(-0.33, 0.33), L + a(-0.33, 0.33), a(0.41, 0.73), 7));
    }
  }
  for (let g = 0; g < 2; g++) {
    let p = function (u, C, z, D) {
      (g && ((u = 100 - u), (C = 100 - C)),
        D === 'daisy'
          ? S(u, C, z, h[0], !0)
          : D === 'cap'
            ? k(u, C, z, !0)
            : D === 'fern'
              ? w(u, C, z)
              : b(u, C, z));
    };
    (p(15.7, 56.2, 1.6, 'daisy'),
      p(14.9, 57, 1.08, 'daisy'),
      p(17, 55.6, 1.46, 'fern'),
      p(12.8, 70.2, 1.36, 'cap'),
      p(13.9, 70.9, 0.86, 'cap'),
      p(13.6, 69.5, 0.7, 'cap'),
      p(12.1, 69.1, 1.4, 'tuft'),
      p(38.1, 59, 1.62, 'daisy'),
      p(37.8, 57.8, 1.1, 'daisy'),
      p(37.3, 58.4, 1.16, 'fern'),
      p(31, 75.2, 1.44, 'daisy'),
      p(32.4, 74.9, 1.18, 'daisy'),
      p(30.2, 75.7, 1.26, 'fern'));
  }
  for (let g = 0; g < 4; g++)
    for (let p = 0; p < 11; p++) {
      const u = p * 10 + a(-2, 2),
        C = a(-9, -5),
        [z, D] = g === 0 ? [u, C] : g === 1 ? [u, 103 - C] : g === 2 ? [C, u] : [100 - C, u];
      V({ kind: 'tree', x: z, z: D, r: a(3.1, 5.2) }, !0);
    }
  for (let g = 0; g < 1050; g++) {
    const p = a(-2, 102),
      u = a(-2, 102);
    if (t.get(p, u) > 0.42 || t.get(p, u, 1) > 0.38) continue;
    const C = i(),
      z = 3 + Math.floor(i() * 8),
      D = c(h);
    for (let R = 0; R < z; R++) {
      const j = p + a(-0.83, 0.83),
        A = u + a(-0.82, 0.82);
      C < 0.19
        ? $(j, A, a(0.39, 0.75))
        : C < 0.27 && R < 5
          ? S(j, A, a(0.16, 0.35), D)
          : C < 0.36 && R < 4
            ? k(j, A, a(0.17, 0.39), !1)
            : C < 0.47 && R === 0
              ? b(j, A, a(0.42, 0.71))
              : v(j, A, a(0.22, 0.56), 5);
    }
  }
  for (let g = 0; g < 3200; g++) {
    const p = a(-2, 102),
      u = a(-2, 102);
    t.get(p, u) > 0.66 || t.get(p, u, 1) > 0.42 || v(p, u, a(0.15, 0.38), 5);
  }
  for (let g = 0; g < (d ? 1780 : 1160); g++) {
    const p = a(-2, 102),
      u = a(-2, 102);
    if (t.get(p, u, 1) > 0.54) continue;
    const C = i() * n0,
      z = a(0.35, 1.28);
    if (g % 7 === 1 && t.get(p, u) < 0.14) {
      const D = O(C) * z,
        R = E(C) * z,
        j = n(p, u, 'bark');
      (j.stalk(
        [
          [p, 0, u],
          [p + D, 0.09, u + R],
          [p + D * 2.2, 0.03, u + R * 1.8],
        ],
        [0.059, 0.043, 0.018],
        15255949,
        4,
      ),
        j.stalk(
          [
            [p + D, 0.09, u + R],
            [p + D - R * 0.43, 0.06, u + R + D * 0.49],
          ],
          [0.028, 0.01],
          14662273,
          4,
        ));
    } else x(n(p, u), p, 0.029, u, C, z, z * a(0.15, 0.31), 0.022, z * 0.07, c(m), 0, 'dry');
    t.dab(p + O(C) * z * 0.5, u + E(C) * z * 0.5, z * 0.58, 1, 0.36);
  }
  for (let g = 0; g < 1920; g++) {
    const p = a(-1, 101),
      u = a(-1, 101);
    if (t.get(p, u, 1) > 0.54) continue;
    const C = a(0.047, 0.185);
    (T(p, u, C), i() < 0.39 && T(p + a(-0.4, 0.4), u + a(-0.4, 0.4), C * 0.61));
  }
  for (const g of r.values()) o.add(g.mesh(s));
  return (r.clear(), P);
}
function uo(e) {
  const t = new We('flora'),
    s = 13968655,
    o = 1906458;
  (t.oval(0, 0.098, 0, 0.257, 0.081, 0.32, o, 14, 6),
    t.oval(0, 0.121, 0.216, 0.204, 0.156, 0.168, o, 12, 7),
    t.oval(0, 0.108, 0.323, 0.119, 0.101, 0.132, 2301473, 10, 5),
    t.oval(0, 0.119, -0.038, 0.296, 0.243, 0.332, s, 20, 13));
  for (const i of [-1, 1]) {
    (t.oval(i * 0.132, 0.225, 0.244, 0.056, 0.031, 0.067, 16768437),
      t.oval(i * 0.073, 0.137, 0.401, 0.045, 0.042, 0.031, 1512481),
      t.stalk(
        [
          [i * 0.052, 0.13, 0.42],
          [i * 0.082, 0.156, 0.486],
          [i * 0.14, 0.16, 0.53],
        ],
        [0.015, 0.009, 0.008],
        o,
        4,
      ));
    for (const r of [-0.192, 0, 0.199])
      t.stalk(
        [
          [i * 0.142, 0.106, r],
          [i * 0.294, 0.086, r * 1.14],
          [i * 0.334, 0.026, r * 1.36],
        ],
        [0.034, 0.022, 0.013],
        o,
        4,
      );
    for (const [r, n, a] of [
      [0.11, -0.224, 0.052],
      [0.179, -0.05, 0.062],
      [0.132, 0.092, 0.057],
      [0.259, -0.111, 0.041],
    ]) {
      const c = 0.119 + 0.243 * Qt(Math.max(0, 1 - (r / 0.296) ** 2 - ((n + 0.038) / 0.332) ** 2));
      t.oval(r * i, c, n, a, 0.026, a, o, 9, 4);
    }
  }
  return (
    t.oval(0, 0.115, -0.04, 0.011, 0.251, 0.338, o, 10, 9),
    t.oval(-0.093, 0.326, -0.122, 0.048, 0.016, 0.045, 16756097, 6, 3),
    t.mesh(e).geometry
  );
}
function mo(e, t) {
  let s = t.seed * 4956127 + 735;
  function o() {
    return ((s = (Math.imul(s, 1664525) + 1013904223) | 0), (s >>> 0) / 4294967296);
  }
  const i = new Fe();
  i.name = 'Living forest';
  const r = new eo(t),
    { materials: n, time: a, textures: c } = ro(t.seed, r, o),
    d = new Pt(new ne(250, 250), n.ground);
  ((d.name = 'Forest floor'),
    (d.rotation.x = -Math.PI * 0.5),
    d.position.set(50, -0.012, 50),
    (d.receiveShadow = !0),
    i.add(d));
  const l = fo(t, r, n, i, o),
    f = to(i, t, o, l, uo(n)),
    m = t.seed === 2,
    h = t.seed === 3,
    v = new ls(m ? 11914751 : 14938879, m ? 9085872 : 13934439, 1.65),
    x = new ue(m ? 12705279 : h ? 16766881 : 16770992, m ? 2.16 : 2.45),
    b = new ue(m ? 15313407 : 16773586, 0.6);
  (b.position.set(16, 20, 18), (x.castShadow = !0), x.shadow.mapSize.set(2048, 2048));
  const w = new v0(-32, 46, -22),
    $ = new v0(0, 1, 0).cross(w).normalize(),
    S = [$, new v0().crossVectors(w, $).normalize()],
    k = x.shadow.camera;
  return (
    Object.assign(k, { left: -36, right: 36, top: 36, bottom: -36, near: 3, far: 130 }),
    k.updateProjectionMatrix(),
    (x.shadow.bias = -12e-5),
    (x.shadow.normalBias = 0.019),
    i.add(v, x, x.target, b),
    e.add(i),
    {
      update(T, P) {
        ((a.value = T), f.update(T));
        const V = P.scale ?? 1,
          N = V < 0.74 ? 26 : V < 1.26 ? 38 : 61;
        k.right !== N && ((k.left = k.bottom = -N), (k.right = k.top = N), k.updateProjectionMatrix());
        const X = (2 * N) / x.shadow.mapSize.x,
          g = x.target.position.set(P.x, 0, P.z);
        for (const p of S) {
          const u = g.dot(p);
          g.addScaledVector(p, Math.round(u / X) * X - u);
        }
        x.position.copy(g).add(w);
      },
      dispose() {
        (i.removeFromParent(),
          f.dispose(),
          i.traverse((T) => {
            T instanceof Pt && T.geometry.dispose();
          }),
          Object.values(n).forEach((T) => T.dispose()),
          c.forEach((T) => T.dispose()),
          x.dispose());
      },
    }
  );
}
const go = {
    lodge: 5,
    nest: 6.4,
    nursery: 4.15,
    barracks: 4.35,
    farm: 2.85,
    tower: 6.5,
    shrine: 4.1,
    relic: 4.25,
    food: 1.55,
    leaf: 2.2,
    amber: 2.2,
    worker: 0.8,
    soldier: 1,
    spitter: 0.8,
    guardian: 1.35,
    beetle: 2,
  },
  zt = '#59f4d2',
  $t = '#ff624c',
  x0 = '#ffd773',
  _0 = Math.sin((40 * Math.PI) / 180),
  Vt = Math.cos((40 * Math.PI) / 180),
  L0 = 512;
function Bt(e) {
  const t = document.createElement('canvas');
  return ((t.width = t.height = e), t.getContext('2d'));
}
const tt = (e) => {
    const t = (e.level ?? 1) - 1;
    return (
      (e.kind === 'lodge'
        ? e.r * (2.03 + 0.13 * t) * (e.treeKind === 'stump' ? 0.76 : 1)
        : go[e.kind] + (e.kind === 'farm' || e.kind === 'shrine' ? 0.4 * t : 0)) *
      (0.18 + 0.82 * (e.progress ?? 1))
    );
  },
  et = (e) => (e.team === 0 ? zt : e.team === 1 ? $t : x0);
function dt(e, t, s, o, i) {
  ((e.fillStyle = i), e.beginPath(), e.arc(t, s, o, 0, Math.PI * 2), e.fill());
}
function R0(e, t, s, o, i = 2, r = !1) {
  (e.beginPath(),
    e.ellipse(t.x, t.y, s, s * _0, 0, 0, Math.PI * 2),
    (e.strokeStyle = o),
    (e.lineWidth = i),
    e.stroke(),
    r && ((e.fillStyle = o + '26'), e.fill()));
}
function st(e, t, s, o, i, r = 0.55) {
  const n = e.createRadialGradient(t, s, 0, t, s, o);
  (n.addColorStop(0, i),
    n.addColorStop(0.28, i + '88'),
    n.addColorStop(1, i + '00'),
    e.save(),
    (e.globalAlpha *= r),
    (e.globalCompositeOperation = 'lighter'),
    (e.fillStyle = n),
    e.fillRect(t - o, s - o, o * 2, o * 2),
    e.restore());
}
const Se = (e, t) => (e.x - t.x) ** 2 + (e.z - t.z) ** 2,
  W0 = (e) => Math.sin(54.215 * e + 273.3) * 0.5 + 0.5;
class po {
  constructor(t, s, o, i) {
    if (
      ((this.state = t),
      s && (this.camera = { ...s }),
      o && (this.seen = new Set(o)),
      i?.startsWith('data:image/png;base64,'))
    ) {
      const a = new Image();
      ((a.onload = () => {
        ((this.memory.globalAlpha = 1), this.memory.drawImage(a, 0, 0, L0, L0));
      }),
        (a.src = i));
    }
    ((this.scene.background = new Q0(2504232)),
      (this.gl.shadowMap.enabled = !0),
      (this.gl.shadowMap.type = hs),
      (this.rings.frustumCulled = !1),
      (this.rings.renderOrder = 10),
      this.scene.add(this.rings),
      (this.forest = mo(this.scene, t)),
      (this.models = Zs(this.scene)),
      (this.mini.onload = () => {
        this.lastMini = -100;
      }),
      (this.mini.src = '/art/radar-' + t.seed + '.webp'));
    const r = this.stamp,
      n = r.createRadialGradient(64, 64, 0, 64, 64, 64);
    (n.addColorStop(0, '#000'),
      n.addColorStop(0.7, '#000'),
      n.addColorStop(0.85, '#000c'),
      n.addColorStop(1, '#0000'),
      (r.fillStyle = n),
      r.fillRect(0, 0, 128, 128),
      this.resize(),
      this.reveal());
  }
  state;
  field = l0('#field');
  overlay = l0('#overlay').getContext('2d');
  camera = { x: 26, z: 65.7, scale: 1 };
  scene = new ds();
  eye = new fs(-1, 1, 1, -1, 0.1, 320);
  gl = new us({ canvas: this.field, antialias: !0, alpha: !1, powerPreference: 'high-performance' });
  forest;
  models;
  preview;
  kind;
  rings = new Y0(
    new ms(0.988, 1.012, 96).rotateX(-Math.PI * 0.5),
    new Le({ transparent: !0, opacity: 0.93, depthWrite: !1 }),
    220,
  );
  fog = Bt(L0);
  memory = Bt(L0);
  stamp = Bt(128);
  lastFog = -100;
  mini = new Image();
  lastMini = -100;
  seen = new Set();
  effects = [];
  timestamp = 0;
  hiddenLandmarks = new Set();
  hoverTime = 0;
  hovering;
  groundWidth = 40;
  groundHeight = 24;
  ppu = 36;
  radar;
  smooth = new Map();
  visible = [];
  get fogMemory() {
    return this.memory.canvas.toDataURL();
  }
  get explored() {
    return Array.from(this.seen);
  }
  resize() {
    this.lastMini = -100;
    const t = Math.min(window.devicePixelRatio || 1, [0.78, 1, 1.65][ft.quality]);
    (this.gl.setPixelRatio(t), this.gl.setSize(innerWidth, innerHeight, !1));
    const s = Math.min(devicePixelRatio || 1, 2),
      o = this.overlay.canvas;
    ((o.width = innerWidth * s),
      (o.height = innerHeight * s),
      this.overlay.setTransform(s, 0, 0, s, 0, 0),
      this.updateEye());
  }
  updateEye() {
    const t = this.camera,
      s = Math.min((24 * innerWidth) / innerHeight, 54);
    ((this.groundWidth = z0(s, innerWidth < innerHeight ? 19 : 31, 54) * t.scale),
      (this.ppu = innerWidth / this.groundWidth),
      (this.groundHeight = innerHeight / this.ppu));
    const o = this.groundWidth / 2,
      i = this.groundHeight / 2;
    ((this.eye.left = -o),
      (this.eye.right = o),
      (this.eye.bottom = -i),
      (this.eye.top = i),
      this.eye.updateProjectionMatrix(),
      this.eye.position.set(t.x, _0 * 150, t.z + Vt * 150),
      this.eye.lookAt(t.x, 0, t.z));
  }
  jump(t) {
    ((this.camera.x = z0(t.x, 0, 100)), (this.camera.z = z0(t.z, 0, 100)), this.updateEye());
  }
  zoom(t, s = { x: innerWidth / 2, y: innerHeight / 2 }) {
    const o = this.ground(s);
    ((this.camera.scale = z0(this.camera.scale * t, 0.41, 1.85)), this.updateEye());
    const i = this.ground(s);
    this.jump({ x: this.camera.x + o.x - i.x, z: this.camera.z + o.z - i.z });
  }
  pan(t, s) {
    this.jump({ x: this.camera.x + t / this.ppu, z: this.camera.z + s / this.ppu / _0 });
  }
  screen(t, s = 0) {
    return {
      x: (t.x - this.camera.x) * this.ppu + innerWidth * 0.5,
      y: ((t.z - this.camera.z) * _0 - s * Vt) * this.ppu + innerHeight * 0.5,
    };
  }
  ground(t) {
    return {
      x: this.camera.x + (t.x - innerWidth * 0.5) / this.ppu,
      z: this.camera.z + (t.y - innerHeight * 0.5) / _0 / this.ppu,
    };
  }
  onScreen(t, s = 0) {
    const o = this.screen(t);
    return o.x >= -s && o.x <= innerWidth + s && o.y >= -s && o.y <= innerHeight + s;
  }
  pick(t, s = !1) {
    let o,
      i = 1 / 0;
    for (const r of this.visible) {
      const n = m0(r.kind),
        a = this.screen(r, tt(r) * (n ? 0.48 : 0.29)),
        c = Math.max(s ? 23 : 11, r.r * this.ppu * (n ? 1.38 : 1.05)),
        d = Math.max(s ? 21 : 10, n ? c * 0.8 : this.ppu * (tt(r) * 0.37 + r.r * 0.48)),
        l = ((a.x - t.x) / c) ** 2 + ((a.y - t.y) / d) ** 2,
        f = l + (n ? -0.35 : 0);
      l < 1 && f < i && ((o = r), (i = f));
    }
    return o;
  }
  reveal() {
    const t = this.state.entities.filter((n) => n.team === 0),
      s = (n) => t.some((a) => Se(n, a) <= vt(a) ** 2);
    if (
      (this.hiddenLandmarks.clear(),
      (this.visible = this.state.entities.filter((n) =>
        n.team === 0
          ? !0
          : n.kind === 'relic' || n.kind === 'nest'
            ? (s(n) || this.hiddenLandmarks.add(n.id), !0)
            : D0(n.kind) && this.seen.has(n.id)
              ? !0
              : s(n)
                ? (m0(n.kind) || this.seen.add(n.id), !0)
                : !1,
      )),
      this.state.time - this.lastFog < 0.085)
    )
      return;
    this.lastFog = this.state.time;
    const o = this.memory,
      i = this.fog,
      r = L0 / 100;
    for (const n of t) {
      const a = vt(n) * r;
      ((o.globalAlpha = 0.45), o.drawImage(this.stamp.canvas, n.x * r - a, n.z * r - a, a * 2, a * 2));
    }
    ((i.globalCompositeOperation = 'source-over'),
      i.clearRect(0, 0, L0, L0),
      (i.fillStyle = '#061116b9'),
      i.fillRect(0, 0, L0, L0),
      (i.globalCompositeOperation = 'destination-out'),
      (i.globalAlpha = 0.58),
      i.drawImage(o.canvas, 0, 0),
      (i.globalAlpha = 1));
    for (const n of t) {
      const a = (vt(n) + 1.4) * r;
      i.drawImage(this.stamp.canvas, n.x * r - a, n.z * r - a, 2 * a, 2 * a);
    }
  }
  place(t, s) {
    if (t === 'lodge') {
      const i = this.state.obstacles.find(
        (n) =>
          (n.kind === 'tree' || n.kind === 'stump') &&
          (s.x - n.x) ** 2 + ((s.z - n.z + 0.72 * n.r) * 0.72) ** 2 < (1.38 * n.r) ** 2,
      );
      if (!i) return { kind: t, p: s, err: 'Choose a tree or stump' };
      const r = { x: i.x, z: i.z };
      return { kind: t, p: r, tree: i, err: Dt(this.state, t, r) };
    }
    const o = h0(t)
      ? Dt(this.state, t, s)
      : t === 'surge' || t === 'summon'
        ? Ct(this.state, t, s)
        : void 0;
    return { kind: t, p: s, err: o };
  }
  clearGhost() {
    const t = this.preview;
    (t && (t.removeFromParent(), t.material.dispose(), t.geometry.dispose()),
      (this.kind = void 0),
      (this.preview = void 0));
  }
  ghost(t) {
    if (!t || !h0(t.kind) || (t.kind === 'lodge' && !t.tree)) {
      this.preview && this.clearGhost();
      return;
    }
    const { p: s, kind: o, err: i } = t;
    if (
      ((this.kind !== o || !this.preview) &&
        (this.clearGhost(), (this.preview = Qs(o)), this.scene.add(this.preview), (this.kind = o)),
      this.preview.material.color.setHex(i ? 16729139 : 10223590),
      t.tree)
    ) {
      const { r, kind: n } = t.tree;
      (this.preview.scale.set(r, n === 'stump' ? 0.76 * r : r, r), (this.preview.rotation.y = 0));
    }
    this.preview.position.set(s.x, 0.08, s.z);
  }
  mark(t, s) {
    this.effects.push({ x: t.x, z: t.z, type: s, start: this.timestamp, life: 0.88 });
  }
  event(t) {
    const s = t.type === 'alert',
      o = this.onScreen(t, 50);
    if (
      !s &&
      t.type !== 'capture' &&
      !this.state.entities.some((r) => r.team === 0 && Se(t, r) < (vt(r) + 1) ** 2)
    )
      return;
    (o &&
      ((t.type === 'hit' || t.type === 'shot') && $0('hit', t.kind === 'beetle' ? 1.5 : 0.7),
      t.type === 'death' && $0('break', t.kind && h0(t.kind) ? 1 : 0.44)),
      s && $0('warn'),
      t.team === 0 &&
        (t.type === 'ready' && $0('ready'),
        ['age', 'capture', 'surge', 'summon'].includes(t.type) && $0('magic')));
    const i = {
      alert: 5,
      death: 1.05,
      hit: 0.38,
      shot: 0.43,
      age: 2,
      ready: 1.1,
      summon: 1.4,
      surge: 1.8,
      capture: 2.3,
    }[t.type];
    this.effects.push({ ...t, start: this.timestamp, life: i });
  }
  selection(t, s) {
    const o = this.rings,
      i = new Z0(),
      r = new Q0();
    o.count = 0;
    const n = (a, c = !1) => {
      const d = o.count++,
        l = a.r * (m0(a.kind) ? 1.59 : 1.12);
      (i.makeScale(l, 1, l).setPosition(a.x, 0.095, a.z),
        o.setMatrixAt(d, i),
        o.setColorAt(d, r.set(c ? '#fff5b4' : et(a))));
    };
    for (const a of t) n(a);
    (s && !t.includes(s) && n(s, !0),
      (o.instanceMatrix.needsUpdate = !0),
      o.instanceColor && (o.instanceColor.needsUpdate = !0));
  }
  render(t, s, { hover: o, placement: i, box: r, highlight: n } = {}) {
    const a = z0(t - this.timestamp, 0, 0.2);
    ((this.timestamp = t), this.ghost(i), this.selection(s, n ?? o), this.forest.update(t, this.camera));
    const c = 1 - Math.exp(-a * 30),
      d = this.visible.map((h) => {
        if (!m0(h.kind)) return h;
        let v = this.smooth.get(h.id);
        v || ((v = { ...h }), this.smooth.set(h.id, v));
        const x = h.angle - v.angle,
          b = v.angle + Math.atan2(Math.sin(x), Math.cos(x)) * c;
        return Object.assign(v, h, { x: v.x + (h.x - v.x) * c, z: v.z + (h.z - v.z) * c, angle: b });
      });
    (this.smooth.size > 250 && this.smooth.clear(),
      this.models.update(
        d.filter((h) => this.onScreen(h, this.ppu * (m0(h.kind) ? 3 : 10))),
        t,
      ),
      this.gl.render(this.scene, this.eye));
    const l = this.overlay;
    (l.clearRect(0, 0, innerWidth, innerHeight), this.atmosphere(l));
    const f = this.screen({ x: 0, z: 0 }),
      m = this.screen({ x: 100, z: 100 });
    (l.drawImage(this.fog.canvas, f.x, f.y, m.x - f.x, m.y - f.y),
      (f.x > 0 || f.y > 0 || m.x < innerWidth || m.y < innerHeight) &&
        ((l.fillStyle = '#080e10c2'),
        l.beginPath(),
        l.rect(0, 0, innerWidth, innerHeight),
        l.rect(f.x, f.y, m.x - f.x, m.y - f.y),
        l.fill('evenodd'),
        (l.lineWidth = 1.5),
        (l.strokeStyle = '#eacf8366'),
        l.strokeRect(f.x, f.y, m.x - f.x, m.y - f.y)),
      (this.effects = this.effects.filter((h) => t - h.start <= h.life)));
    for (const h of this.effects) this.effect(l, h);
    o !== this.hovering && ((this.hovering = o), (this.hoverTime = performance.now()));
    for (const h of this.visible) {
      const v = s.includes(h),
        x = m0(h.kind);
      if (!this.onScreen(h, this.ppu * 7)) continue;
      if (this.hiddenLandmarks.has(h.id)) {
        if (!this.onScreen(h, -40)) continue;
        const S = this.screen(h, tt(h) * 0.75),
          k = h.kind === 'nest' ? '#ff8b69' : x0;
        st(l, S.x, S.y, this.ppu * 2.7, k, 0.18);
        const T = h.kind === 'nest' ? y('Crimson Nest', 'Nid écarlate') : y0('relic').name;
        this.label(l, T, { x: S.x, y: S.y - 15 }, k);
        const P = S.y + 7 + Math.sin(t * 3) * 3;
        ((l.fillStyle = k),
          l.beginPath(),
          l.moveTo(S.x - 6, P),
          l.lineTo(S.x + 6, P),
          l.lineTo(S.x, P + 7),
          l.fill());
        continue;
      }
      if (v && (h.kind === 'tower' || (h.kind === 'shrine' && (h.level ?? 1) > 1))) {
        const S = h.kind === 'shrine',
          k = S ? Nt : nt('tower', h.level).range + h.r;
        (l.save(),
          l.setLineDash([6, 5]),
          R0(l, this.screen(h), this.ppu * k, S ? '#86ffdaa0' : '#fff2bda0', 1.25),
          l.restore());
      }
      if (h.improvement) {
        const S = this.screen(h);
        for (let k = 0; k < 8; k++) {
          const T = (t * 0.57 + k * 0.375) % 1,
            P = h.id + t * 0.45 + k * 2.39,
            V = Math.cos(P) * this.ppu * h.r,
            N = (Math.sin(P) * h.r * _0 - T * tt(h) * Vt) * this.ppu;
          st(l, S.x + V, S.y + N, 8, x0, Math.sin(T * Math.PI) * 0.82);
        }
      }
      const b = h.hp / h.maxHp,
        w = (h.progress ?? 1) < 1,
        $ = h.kind === 'relic' ? Be(this.state).progress : 0;
      if (
        !D0(h.kind) &&
        (v || o === h || w || h.improvement || $ > 0 || ft.health || h.action === 'attack' || b < 0.999)
      ) {
        const S = this.screen(h, tt(h)),
          k = z0(this.ppu * h.r * (x ? 1.85 : 2.2), x ? 24 : 55, x ? 54 : 126),
          T = x ? 4 : 6,
          P = Math.round(S.x - k / 2),
          V = Math.round(S.y - T - 5);
        ((l.fillStyle = '#0a120df2'),
          l.fillRect(P - 1, V - 1, k + 2, T + 2),
          (l.fillStyle = h.kind === 'relic' ? x0 : b < 0.25 ? '#ff785e' : et(h)),
          l.fillRect(P, V, k * (w ? h.progress : $ > 0 ? $ : b), T),
          (l.fillStyle = '#fff6'),
          l.fillRect(P, V, k * (w ? h.progress : $ > 0 ? $ : b), 1));
        const N = h.improvement ?? h.queue?.[0];
        (N &&
          h.team === 0 &&
          ((l.fillStyle = '#131b16'),
          l.fillRect(P - 1, V + T + 1, k + 2, 5),
          (l.fillStyle = x0),
          l.fillRect(P, V + T + 2, k * (1 - N.left / N.total), 3)),
          (h.level ?? 1) > 1 &&
            (l.save(),
            (l.fillStyle = '#1f190dee'),
            l.fillRect(P - 21, V - 5, 20, 16),
            (l.strokeStyle = '#c39855'),
            l.strokeRect(P - 21.5, V - 5.5, 20, 16),
            (l.fillStyle = x0),
            (l.font = '700 11px Cinzel, Georgia'),
            (l.textAlign = 'center'),
            l.fillText(j0[h.level], P - 11, V + 7),
            l.restore()));
      }
      if ((v && h.rally && h.team === 0 && this.rally(l, h), x && ((h.buff ?? 0) > 0 || v || o === h))) {
        const S = this.screen(h);
        R0(l, S, h.r * this.ppu * 1.52, h.buff ? x0 : et(h), 1.25);
      }
    }
    if (o && !this.hiddenLandmarks.has(o.id) && performance.now() - this.hoverTime > 350 && !i && !r) {
      const h = this.screen(o, tt(o)),
        v = s.some(($) => $.team === 0 && $.kind === 'worker'),
        x = s.some(($) => $.team === 0 && m0($.kind));
      let b = '';
      o.team === 1 && x && o.kind !== 'relic'
        ? (b = y('Right-click to attack', 'Clic droit pour attaquer'))
        : o.kind === 'relic'
          ? (b = y('Hold with troops for 8s', 'Tenez la zone avec vos troupes pendant 8 s'))
          : v && D0(o.kind)
            ? (b = y('Right-click to gather', 'Clic droit pour récolter'))
            : v &&
              h0(o.kind) &&
              o.hp < o.maxHp &&
              (b =
                (o.progress ?? 1) < 1
                  ? y('Right-click to build', 'Clic droit pour construire')
                  : y('Right-click to repair', 'Clic droit pour réparer'));
      const w =
        y0(o.kind).name +
        (D0(o.kind)
          ? ' · ' + Math.ceil(o.amount ?? 0)
          : h0(o.kind)
            ? ' ' + j0[o.age ?? o.level ?? 1]
            : '');
      this.label(
        l,
        w + (b ? '    ' + b : ''),
        { x: h.x, y: Math.max(92, h.y - 33) },
        o.team === 1 ? '#ffac88' : '#fff0c8',
      );
    }
    if ((i && this.cursor(l, i), r)) {
      const [h, v] = r;
      ((l.fillStyle = '#75d9af30'),
        (l.strokeStyle = '#f8eab2'),
        (l.lineWidth = 1.2),
        l.fillRect(h.x, h.y, v.x - h.x, v.y - h.y),
        l.strokeRect(h.x, h.y, v.x - h.x, v.y - h.y));
    }
    t - this.lastMini > 0.06 && (this.minimap(), (this.lastMini = t));
  }
  label(t, s, o, i) {
    (t.save(), (t.font = '700 15px Alegreya, Georgia'), (t.textAlign = 'center'));
    const r = Math.min(innerWidth - 12, Math.ceil(t.measureText(s).width) + 19),
      n = z0(Math.round(o.x), r / 2 + 6, innerWidth - r / 2 - 6),
      a = Math.round(o.y);
    ((t.fillStyle = '#151208e6'),
      t.fillRect(n - r / 2, a - 13, r, 26),
      (t.strokeStyle = '#c1a061a0'),
      (t.lineWidth = 1),
      t.strokeRect(n - r / 2, a - 13, r, 26),
      (t.fillStyle = i),
      t.fillText(s, n, a + 5, r - 19),
      t.restore());
  }
  atmosphere(t) {
    const s = this.timestamp,
      o = this.state.seed === 2,
      i = innerWidth,
      r = innerHeight,
      n = t.createLinearGradient(i * 0.38, 0, i * 0.1, r * 0.87);
    if (
      (n.addColorStop(0, o ? '#83abff13' : '#ffce6716'),
      n.addColorStop(1, '#ffb85b00'),
      (t.fillStyle = n),
      t.fillRect(0, 0, i, r),
      !o && ft.quality > 0)
    ) {
      const a = Math.sin(s * 0.12) * i * 0.024 - this.camera.x * 3;
      (t.save(), (t.globalCompositeOperation = 'screen'));
      for (const [c, d, l] of [
        [0.11, 0.042, 0.063],
        [0.19, 0.015, 0.045],
        [0.23, 0.09, 0.082],
        [0.43, 0.026, 0.032],
        [0.76, 0.05, 0.058],
      ]) {
        const f = c * i + a,
          m = d * i,
          h = t.createLinearGradient(f, 0, f + 2 * m, -m);
        (h.addColorStop(0, '#ffd18100'),
          h.addColorStop(0.55, '#ffde8e'),
          h.addColorStop(1, '#ffee9500'),
          (t.fillStyle = h),
          (t.globalAlpha = l * (0.8 + 0.2 * Math.cos(c * 23 + s * 0.46))),
          t.fillRect(0, 0, i, r));
      }
      t.restore();
    }
    for (let a = 1; a <= 88; a++) {
      const c =
          (W0(a * 3) * i * 1.2 + Math.sin(s * 0.19 + a * 12) * 32 - this.camera.x * 3 + i) % (i * 1.1),
        d =
          (((W0(a * 2) * r - s * (6 + W0(a) * 6) - this.camera.z * 2) % (r * 1.1)) + r * 1.1) %
          (r * 1.1),
        l = W0(a * 47 + s * 0.016);
      ((t.globalAlpha = (o ? 0.88 : 0.63) * l),
        a % 4 === 0 && st(t, c, d, o ? 10 : 6, o ? '#a1fef7' : '#ffc848', 0.64),
        dt(t, c, d, 0.55 + W0(a) * 1.12, o ? '#adfff2' : '#fff8b6'));
    }
    t.globalAlpha = 1;
  }
  cursor(t, { kind: s, p: o, err: i, tree: r }) {
    const n = this.screen(o),
      a = i ? $t : s === 'attack' ? x0 : zt;
    if (s === 'lodge') {
      for (const d of this.state.obstacles)
        if (
          d !== r &&
          (d.kind === 'tree' || d.kind === 'stump') &&
          this.onScreen(d, 100) &&
          !Dt(this.state, s, d)
        ) {
          const l = this.screen(d);
          R0(t, l, this.ppu * d.r * 1.14, x0, 2.4);
          const f = this.screen(d, d.r * (d.kind === 'tree' ? 1.48 : 1.04));
          (st(t, f.x, f.y, 18, x0, 0.75),
            t.save(),
            t.translate(f.x, f.y),
            t.rotate(Math.PI / 4),
            (t.fillStyle = x0),
            t.fillRect(-5, -5, 10, 10),
            t.restore());
        }
    }
    const c = r ? r.r * 1.15 : h0(s) ? Ae(s).r : s === 'surge' ? 9 : 1.12;
    if (
      ((s !== 'lodge' || r) && R0(t, n, this.ppu * c, a, 2, !0),
      s === 'tower' &&
        (t.setLineDash([6, 5]), R0(t, n, this.ppu * (nt('tower').range + c), a, 1.3), t.setLineDash([])),
      i)
    ) {
      t.font = 'bold 15px Alegreya, Georgia';
      const d = At(i),
        l = Math.min(innerWidth - 20, t.measureText(d).width + 18),
        f = z0(n.x, 10 + l / 2, innerWidth - 10 - l / 2),
        m = n.y + 24;
      ((t.fillStyle = '#200e08dc'),
        t.fillRect(f - l / 2, m, l, 26),
        (t.fillStyle = '#ffcb9c'),
        (t.textAlign = 'center'),
        t.fillText(d, f, m + 18, l - 18));
    }
  }
  rally(t, s) {
    const o = this.screen(s.rally),
      i = this.screen(s);
    (t.beginPath(),
      t.moveTo(i.x, i.y),
      t.lineTo(o.x, o.y),
      (t.strokeStyle = '#fff0a9aa'),
      (t.lineWidth = 1.4),
      t.setLineDash([5, 6]),
      t.stroke(),
      t.setLineDash([]),
      t.beginPath(),
      t.moveTo(o.x, o.y),
      t.lineTo(o.x, o.y - 35),
      (t.strokeStyle = x0),
      (t.lineWidth = 2),
      t.stroke(),
      t.lineTo(o.x + 20, o.y - 28),
      t.lineTo(o.x, o.y - 21),
      (t.fillStyle = '#1bb290'),
      t.fill(),
      R0(t, o, 11, x0));
  }
  effect(t, s) {
    const o = (this.timestamp - s.start) / s.life;
    if (o < 0 || o > 1 || !this.onScreen(s, 200)) return;
    const i = this.screen(s),
      r = s.type;
    if (
      (t.save(),
      (t.globalAlpha = 1 - o * o),
      r === 'order' || r === 'move' || r === 'rally' || r === 'attack' || r === 'alert')
    ) {
      const n = r === 'alert' || r === 'attack' ? $t : r === 'rally' ? x0 : zt,
        a = r === 'alert' ? (o * 6) % 1 : o;
      (R0(t, i, (1 - a) * this.ppu * 1.2 + 6, n, 2.2),
        R0(t, i, (1 - a) * this.ppu * 0.8 + 3, n, 1.3, !0));
    } else if (r === 'shot' && s.to) {
      const n = this.screen(s, s.kind && h0(s.kind) ? 3.3 : 0.85),
        a = this.screen(s.to, 0.7),
        c = s.kind === 'spitter',
        d = c ? '#c2ff42' : '#ffdc83';
      for (let l = 0; l < 9; l++) {
        const f = z0(o * 1.15 - l * 0.024, 0, 1),
          m = n.x + (a.x - n.x) * f,
          h = n.y + (a.y - n.y) * f - Math.sin(f * Math.PI) * this.ppu * 1.4;
        (l === 0 && st(t, m, h, 17, d, 0.85),
          (t.globalAlpha = (1 - l * 0.11) * (1 - o ** 6)),
          dt(t, m, h, (c ? 5 : 3) * (1 - l * 0.09), d));
      }
    } else {
      const n = r === 'death',
        a = r === 'hit',
        c = r === 'surge',
        d = n && s.kind && h0(s.kind),
        l = this.screen(a && s.to ? s.to : s, a ? 0.6 : 0.18),
        f = n ? '#cd9862' : a ? '#ffb33f' : c ? '#64fff1' : x0;
      (!n && !a && R0(t, i, (c ? 9 : 2.5) * this.ppu * Math.sqrt(o), f, 2.4),
        st(t, l.x, l.y, this.ppu * (d ? 4 : 1.2), f, (1 - o) * 0.94));
      const m = d ? 42 : a ? 7 : 16;
      for (let h = 0; h < m; h++) {
        const v = h * 2.39 + s.x,
          x = (0.35 + W0(h)) * this.ppu * o * (d ? 3 : c ? 6 : 1.2),
          b = n || a ? Math.sin(o * 3) * W0(h * 4) * (d ? 3 : 1.3) : o * 3;
        dt(
          t,
          l.x + x * Math.cos(v),
          l.y + x * _0 * Math.sin(v) - b * this.ppu,
          1 + W0(h * 2) * (d ? 8 : n ? 4 : 2),
          h % 3 ? f : '#fff5c3',
        );
      }
    }
    t.restore();
  }
  minimap() {
    const t = (this.radar ??= l0('#radar')?.getContext('2d') ?? void 0);
    if (!t) return;
    (t.setTransform(4, 0, 0, 4, 0, 0),
      (t.fillStyle = '#514727'),
      t.fillRect(0, 0, 100, 100),
      this.mini.naturalWidth && t.drawImage(this.mini, 0, 0, 100, 100),
      (t.fillStyle = '#25190654'),
      t.fillRect(0, 0, 100, 100),
      (t.globalAlpha = 0.78),
      t.drawImage(this.fog.canvas, 0, 0, 100, 100),
      (t.globalAlpha = 1));
    for (const n of this.visible)
      if (n.kind !== 'relic')
        if (h0(n.kind)) {
          const a = n.kind === 'nest' ? 4.5 : 2.7;
          ((t.fillStyle = '#100b04'),
            t.fillRect(n.x - a / 2 - 0.45, n.z - a / 2 - 0.45, a + 0.9, a + 0.9),
            (t.fillStyle = et(n)),
            t.fillRect(n.x - a / 2, n.z - a / 2, a, a));
        } else
          m0(n.kind)
            ? dt(t, n.x, n.z, 0.96, et(n))
            : dt(t, n.x, n.z, 1, n.kind === 'leaf' ? '#9ee663' : n.kind === 'food' ? '#ffaa8d' : x0);
    const s = this.state.entities.find((n) => n.kind === 'relic'),
      o = (n, a, c) => {
        (t.save(),
          t.translate(n, a),
          t.rotate(Math.PI / 4),
          (t.fillStyle = c),
          t.fillRect(-2, -2, 4, 4),
          (t.strokeStyle = '#fff1bc'),
          (t.lineWidth = 0.6),
          t.strokeRect(-2, -2, 4, 4),
          t.restore());
      };
    (o(50, 50, et(s)), o(74, 36, $t));
    for (const n of this.effects)
      if (n.type === 'alert' || n.type === 'attack' || n.type === 'move') {
        const a = (this.timestamp - n.start) % 1;
        ((t.strokeStyle = n.type === 'move' ? zt : '#ff9562'),
          (t.lineWidth = 1),
          t.beginPath(),
          t.arc(n.x, n.z, a * 9 + 2, 0, Math.PI * 2),
          t.stroke());
      }
    const i = this.groundWidth,
      r = this.groundHeight / _0;
    ((t.strokeStyle = '#fff7da'),
      (t.lineWidth = 0.72),
      t.strokeRect(this.camera.x - i / 2, this.camera.z - r / 2, i, r));
  }
  destroy() {
    (this.clearGhost(),
      this.forest.dispose(),
      this.models.dispose(),
      this.rings.material.dispose(),
      this.rings.geometry.dispose(),
      this.rings.dispose(),
      this.gl.dispose());
  }
}
const O0 = (e) => String(e).replace('.', y('.', ',')),
  le = () => y('HP', 'PV'),
  Jt = (e) => y('Level ', 'Niveau ') + j0[e];
function te(e, t = 1) {
  const s = nt(e, t);
  switch (e) {
    case 'nest':
      return y('Colony center', 'Centre de la colonie');
    case 'barracks':
      return y('Training ', 'Formation ') + O0(s.training) + '×';
    case 'tower':
      return y(
        s.damage + ' damage · ' + O0(s.range) + ' range',
        s.damage + ' dégâts · Portée ' + O0(s.range),
      );
    case 'farm':
      return '+' + O0(s.food) + y(' food/s', ' nourriture/s');
    case 'nursery':
      return '+' + s.capacity + y(' population', ' places');
    case 'lodge':
      return '+' + O0(s.leaf) + y(' leaves/s', ' feuille/s');
    case 'shrine':
      return s.healing
        ? y('Healing ', 'Soins ') + '+' + s.healing + ' ' + le() + '/s'
        : y('Royal powers', 'Pouvoirs royaux');
  }
}
function _e(e, t) {
  const s = nt(e, t),
    o = nt(e, t + 1),
    i = [];
  switch (e) {
    case 'tower':
      i.push([y('Damage', 'Dégâts'), s.damage, o.damage], [y('Range', 'Portée'), s.range, o.range]);
      break;
    case 'barracks':
      i.push([y('Training', 'Formation'), s.training, o.training, '×']);
      break;
    case 'nursery':
      i.push([y('Housing', 'Places'), s.capacity, o.capacity]);
      break;
    case 'farm':
      i.push([y('Food/s', 'Nourriture/s'), s.food, o.food]);
      break;
    case 'lodge':
      i.push([y('Leaves/s', 'Feuilles/s'), s.leaf, o.leaf], [y('Vision', 'Vision'), s.vision, o.vision]);
      break;
    case 'shrine':
      i.push([y('Healing', 'Soins'), s.healing, o.healing, ' ' + le() + '/s']);
      break;
  }
  return (
    i.push([y('Health', 'Santé'), s.hp, o.hp]),
    i.map(([r, n, a, c = '']) => `<span>${r} <b>${O0(n)}${c}</b> → <strong>${O0(a)}${c}</strong></span>`)
  );
}
function vo(e, t) {
  if (!h0(e.kind)) return '';
  const s = gt(e),
    o = e.level ?? 1,
    i = `<div class="tipTitle"><b>${y0(e.kind).name}</b><span>${Jt(o)}</span></div>`;
  if (!s) return i + y('Fully upgraded.', 'Niveau maximal atteint.');
  const r = `<div class="tier-details">${_e(e.kind, o).join('')}</div>`;
  let n = '';
  return (
    (e.kind === 'barracks' || e.kind === 'shrine') &&
      (n = y(
        'The queue pauses during the upgrade.',
        'La file d’attente est suspendue pendant les travaux.',
      )),
    e.kind === 'shrine' &&
      (n =
        y(
          `Heals allied units within ${Nt} tiles. Only the strongest shrine applies. `,
          `Soigne les alliés dans un rayon de ${Nt} cases. Seul le sanctuaire le plus puissant agit. `,
        ) + n),
    e.kind === 'nursery' &&
      (n = y('The colony limit is 84 ants.', 'La colonie peut compter jusqu’à 84 fourmis.')),
    e.improvement
      ? i + r + n
      : i +
        r +
        n +
        `<div class="costs">${Pe(s.cost, t)}<span>${w0('Hourglass', 15)}${s.time} s</span></div>` +
        (t.age < s.age
          ? `<div class="gold">${y('Advance at the Queen’s Nest to unlock this level.', 'Passez à l’âge suivant au nid de la reine pour débloquer ce niveau.')}</div>`
          : '')
  );
}
function bo(e, t) {
  if (!h0(e.kind) || e.kind === 'nest' || (e.progress ?? 1) < 1 || e.team !== 0) return '';
  const s = gt(e),
    o = e.level ?? 1;
  if (!s)
    return `<div class="upgrade complete" data-upgrade>
    <b>${w0('Check', 18)}${Jt(o)} · ${y('Max', 'Max.')}</b>
    <span>${te(e.kind, o)}</span><span>${e.maxHp} ${le()}</span>
  </div>`;
  const i = e.kind === 'barracks' || e.kind === 'shrine';
  if (e.improvement)
    return `<div class="upgrade working">
    <div class="upgrade-title" data-upgrade><b>${w0('ChevronsUp', 17)}${Jt(s.level)}</b><span id="upgrade-time"></span></div>
    <div class="upgrade-track"><i></i></div>
    <div class="upgrade-footer"><span>${i ? y('Queue paused', 'File en pause') : y('Upgrading', 'En travaux')}</span>
    <button data-act="cancelImprove" data-hint="${y('Cancel and refund unused resources', 'Annuler et récupérer les ressources non utilisées')}">${y('Cancel', 'Annuler')}${w0('X', 13)}</button></div>
  </div>`;
  const r = t.age < s.age,
    n = y('Upgrade ', 'Améliorer ') + j0[s.level],
    a = ut
      .filter((c) => s.cost[c])
      .map(
        (c) =>
          `<span data-price="${c}" role="img" aria-label="${y0(c).name} ${s.cost[c]}">${T0(c)} ${s.cost[c]}</span>`,
      )
      .join('');
  return `<button class="upgrade ${r ? 'locked' : ''}" data-upgrade data-act="improve">
    <span class="upgrade-title">
      <b>${w0('ChevronsUp', 19)}${n}</b>
      ${r ? `<span>${w0('Lock', 13)} ${y('Age ', 'Âge ')}${j0[s.age]}</span>` : ee('U')}
    </span>
    <span class="upgrade-benefit">${_e(e.kind, o)[0]}</span>
    <span class="upgrade-cost">${a}<span>${w0('Hourglass', 13)}${s.time}s</span></span>
  </button>`;
}
function yo(e, t, s) {
  if (t.improvement) {
    const { left: r, total: n } = t.improvement,
      a = e.querySelector('.upgrade-track i');
    a && (a.style.width = 100 * (1 - r / n) + '%');
    const c = e.querySelector('#upgrade-time'),
      d = Math.ceil(r) + ' s';
    c && c.textContent !== d && (c.textContent = d);
    return;
  }
  const o = gt(t);
  if (!o) return;
  let i = !1;
  for (const r of ut) {
    const n = o.cost[r];
    if (!n) continue;
    const a = s[r] < n;
    (a && (i = !0), e.querySelector(`[data-price="${r}"]`)?.classList.toggle('red', a));
  }
  e.querySelector('.upgrade')?.classList.toggle('short', i);
}
const N0 = (e, t, s, o, i) =>
    `<button class="cmd basic" data-act="${e}" data-hint="${o}"><span>${['attack', 'move', 'rally'].includes(e) ? '<img alt="" src="/art/command-' + e + '.webp">' : w0(t, 27)}${i ? ee(i) : ''}</span><small>${s}</small></button>`,
  S0 = (e, t) => {
    const s = document.getElementById(e);
    s && s.textContent !== String(t) && (s.textContent = String(t));
  },
  ze = (e) =>
    `<button class="power" id="${e}" data-act="${e}" data-tip="${e}" aria-label="${y0(e).name}">${T0(e)}<span></span></button>`,
  wt = (e, t, s) =>
    `<button class="quick" data-act="${e}" aria-label="${y0(t).name}" data-hint="${s}">${T0(t)}<b id="num-${e}"></b></button>`,
  $e = 'QERTYU',
  xo = ['nursery', 'barracks', 'farm', 'tower', 'shrine', 'lodge'],
  Ce = () => ({
    spitter: y('Spitter', 'Cracheuse'),
    beetle: y('Beetle', 'Scarabée'),
    farm: y('Farm', 'Ferme'),
    tower: y('Tower', 'Tour'),
    lodge: y('Lodge', 'Refuge'),
    attack: y('Jaws', 'Morsure'),
    armor: y('Armor', 'Armure'),
    harvest: y('Leafcutters', 'Découpe'),
  }),
  wo = () => ({
    lodge: y(
      'Choose a tree or stump for your lodge',
      'Choisissez un arbre ou une souche pour votre refuge',
    ),
    move: y('Choose a destination', 'Choisissez une destination'),
    attack: y(
      'Attack move · Choose a destination or enemy',
      'Attaque en marche · Choisissez une destination ou un ennemi',
    ),
    rally: y('Choose a rally point', 'Choisissez un point de ralliement'),
    order: y(
      'Choose a resource, building or target',
      'Choisissez une ressource, un bâtiment ou une cible',
    ),
    surge: y('Royal Surge · Target your troops', 'Élan royal · Ciblez vos troupes'),
    summon: y(
      'Summon Beetle · Choose open ground',
      'Invocation du scarabée · Choisissez un terrain dégagé',
    ),
  });
class ko {
  constructor(t) {
    ((this.game = t),
      this.layout(),
      Ge(this.root, (s) => this.game.action(s)),
      (this.root.onpointerover = (s) => {
        if (s.pointerType === 'touch') return;
        const o = s.target.closest('[data-tip],[data-upgrade]');
        if (!o) return;
        const i = this.game.building;
        o.hasAttribute('data-upgrade') && i
          ? he(o, vo(i, this.game.state.sides[0]))
          : o.dataset.tip && this.displayTip(o);
      }));
  }
  game;
  root = l0('#hud');
  signature = '';
  mode = '';
  stamp = 0;
  groups = '';
  labels = Ce();
  shortcuts = new Map();
  relocalize() {
    ((this.signature = this.groups = this.mode = ''),
      (this.labels = Ce()),
      this.layout(),
      this.refresh(!0));
  }
  layout() {
    let t = this.root.querySelector('#radar');
    (t || ((t = document.createElement('canvas')), (t.id = 'radar'), (t.width = t.height = 400)),
      t.setAttribute('aria-label', y('Minimap', 'Mini-carte')),
      (this.root.innerHTML = `<header>
   <div id="supplies" class="trim">${ut.map((s) => `<div class="resource" data-tip="${s}">${T0(s)}<strong id="${s}"></strong></div>`).join('')}<div class="resource population" data-hint="${y('Includes queued ants. Nurseries house 12, 18 or 24 ants. Colony limit 84.', 'Les unités en formation sont comptées. Une nurserie abrite 12, 18 ou 24 fourmis. Limite de 84.')}">${Ke}<strong id="pop"></strong></div></div>
   <div id="ageBar">${ze('surge')}<button class="era trim" data-act="nest" data-hint="${y('Select the Queen’s Nest &nbsp; [H]', 'Sélectionner le nid de la reine &nbsp; [H]')}"><b id="numeral"></b><span id="epoch"></span></button>${ze('summon')}</div>
   <div id="utility"><div class="trim status"><button data-act="difficulty" data-hint="${y('Change enemy difficulty', 'Changer le niveau de l’adversaire')}"><span>${w0('Swords', 16)}</span><b id="diff"></b></button><button data-act="speed" data-hint="${y('Change game speed', 'Changer la vitesse du jeu')}"><b id="time">00:00</b><small id="speed"></small></button></div>
   ${ht('guide', 'BookOpen', y('How to play', 'Comment jouer'))}${ht('pause', 'Pause', y('Pause and settings [Esc]', 'Pause et paramètres [Échap]'))}</div>
  </header>
  <div class="objective"><button data-act="enemy" data-hint="${y('Find the rival colony in the northeast', 'Repérer la colonie rivale au nord-est')}">${w0('Target', 17)}${y('Destroy the red nest', 'Détruire le nid rouge')}</button>
  <button data-act="relic" id="claim" data-tip="relic">${w0('Sun', 16)}<span id="owner"></span></button></div>
  <div id="messages"></div>
  <div id="groupKeys"></div>
  <div id="prompt"></div>
  <div id="controls">
   <div id="shortcuts">
   ${wt('nest', 'nest', y('Go to your nest [H]', 'Voir votre nid [H]'))}${wt('workers', 'worker', y('Select a worker [Z]', 'Sélectionner une ouvrière [Z]'))}${wt('army', 'soldier', y('Select your army [F]', 'Sélectionner votre armée [F]'))}${wt('barracks', 'barracks', y('Go to your barracks [B]', 'Voir votre caserne [B]'))}
   <button id="idle" data-act="idle" data-hint="${y('Find idle workers [.]', 'Trouver une ouvrière libre [.]')}">${w0('Hourglass', 15)}<span><span id="idle-count"></span>${y(' idle', ' au repos')}</span></button>
   </div>
   <div class="dock trim">
    <div id="detail"></div>
    <div id="orders"></div>
   </div>
  </div>
  <div id="compass">
   <div id="mapTools">${ht('full', Ne(), y('Full screen', 'Plein écran'), 17)}${ht('zoomin', 'Plus', y('Zoom in', 'Zoom avant'), 18)}${ht('zoomout', 'Minus', y('Zoom out', 'Zoom arrière'), 18)}</div>
   <div class="mapFrame trim"><div class="mapName">${Oe()[this.game.state.seed - 1]}</div></div>
  </div>`),
      l0('.mapFrame').append(t));
  }
  displayTip(t) {
    const s = t.dataset.tip,
      o = this.game.state.sides[0],
      i = y0(s, o.age),
      r = s === 'surge' || s === 'summon',
      n = r
        ? At(Ct(this.game.state, s) ?? '')
        : i.age > o.age
          ? y('Requires Age ', 'Nécessite l’âge ') + j0[i.age]
          : void 0,
      a = Pe(i.cost, o),
      c = t.dataset.act?.startsWith('cancel')
        ? y('Click to cancel and refund', 'Cliquez pour annuler et récupérer les ressources')
        : '',
      d = t.classList.contains('portrait') ? this.game.selected[0] : void 0,
      l =
        s === 'age' && o.age < 3
          ? y(' Unlocks level ', ' Débloque le niveau ') +
            j0[o.age + 1] +
            y(' building upgrades.', ' des bâtiments.')
          : '',
      f =
        this.game.building?.kind === 'barracks' && m0(s)
          ? Math.round((10 * i.time) / nt('barracks', this.game.building.level).training) / 10
          : i.time,
      m = d && h0(d.kind) && d.kind !== 'nest' && (d.level ?? 1) > 1 ? te(d.kind, d.level) : i.desc,
      h = `<div class="tipTitle"><b>${i.name}</b>${f && !d ? `<span>${String(f).replace('.', y('.', ','))}s${r ? y(' cooldown', ' de recharge') : ''}</span>` : ''}</div>
  <div>${m}${l}</div>${a && !d ? `<div class="costs">${a}</div>` : ''}
  ${n || c ? `<div class="${n ? 'red' : 'gold'}">${n || c}</div>` : ''}`;
    he(t, h);
  }
  advance() {
    const t = this.game.state.sides[0].age,
      s = document.createElement('div');
    ((s.className = 'advance'),
      (s.innerHTML =
        T0('age') +
        '<div><b>' +
        Ht(t) +
        '</b><small>' +
        (t === 2
          ? y(
              'Level II buildings, guardians and shrines unlocked',
              'Bâtiments de niveau II, gardiennes et sanctuaires débloqués',
            )
          : y(
              'Level III buildings and siege beetles unlocked',
              'Bâtiments de niveau III et scarabées de siège débloqués',
            )) +
        '</small></div>'),
      this.root.append(s),
      setTimeout(() => s.remove(), 3800));
  }
  addMessage(t, s, o) {
    const i = l0('#messages'),
      r = document.createElement('button');
    for (
      r.className = s, r.textContent = t, o && (r.onclick = () => this.game.world.jump(o)), i.append(r);
      i.children.length > 4;
    )
      i.firstChild.remove();
    setTimeout(() => r.remove(), s === 'alert' ? 8e3 : 4400);
  }
  product(t, s) {
    const o = this.game.state.sides[0],
      i = y0(t, o.age),
      r = i.age > o.age,
      n = t === 'age' ? o.age === 3 : !h0(t) && !m0(t) && o.upgrades.includes(t),
      a = (h0(t) ? 'build:' : 'produce:') + t;
    n || this.shortcuts.set($e[s], a);
    const c = t === 'age' ? y('Age ', 'Âge ') + j0[Math.min(3, o.age + 1)] : (this.labels[t] ?? i.name);
    return `<button class="cmd ${r ? 'locked' : ''} ${n ? 'done' : ''} ${this.game.mode === t ? 'choosing' : ''}" data-item="${t}" data-tip="${t}" data-act="${a}" aria-label="${i.name}" ${n ? 'disabled' : ''}>
   <span>${T0(t)}${ee($e[s])}${r || n ? `<i>${w0(n ? 'Check' : 'Lock', 20)}</i>` : ''}</span><small>${c}</small>
  </button>`;
  }
  actions() {
    const t = this.game,
      s = t.units[0],
      o = t.building;
    if ((this.shortcuts.clear(), o && (o.progress ?? 1) >= 1)) {
      const i = bo(o, t.state.sides[0]);
      return (
        gt(o) && !o.improvement && this.shortcuts.set('U', 'improve'),
        Ot(o.kind).length
          ? Ot(o.kind)
              .map((r, n) => this.product(r, n))
              .join('') +
            N0(
              'rally',
              'Flag',
              y('Rally', 'Rallier'),
              y(
                'Set a rally point for new units. Workers can rally to a deposit.',
                'Définissez un point de ralliement. Les ouvrières peuvent rejoindre une ressource.',
              ),
              'L',
            ) +
            i
          : i
      );
    }
    if (o && (o.progress ?? 1) < 1)
      return (
        `<p>${y('Assign more workers to build faster.', 'Affectez plus d’ouvrières pour accélérer le chantier.')}</p>` +
        N0(
          'cancelBuild',
          'X',
          y('Cancel', 'Annuler'),
          y(
            'Cancel construction and reclaim unspent resources.',
            'Annulez la construction et récupérez les ressources inutilisées.',
          ),
        )
      );
    if (s && t.units.some((i) => i.kind === 'worker'))
      return (
        xo.map((i, r) => this.product(i, r)).join('') +
        N0(
          'order',
          'Pickaxe',
          y('Gather', 'Récolte'),
          y(
            'Choose a resource or help with construction.',
            'Choisissez une ressource ou aidez à construire.',
          ),
          'G',
        ) +
        N0(
          'stop',
          'CircleStop',
          y('Stop', 'Halte'),
          y('Stop the current task.', 'Interrompez la tâche en cours.'),
          'X',
        )
      );
    if (s)
      return (
        this.shortcuts.set('A', 'attack'),
        N0(
          'attack',
          'Swords',
          y('Attack', 'Attaque'),
          y(
            'Attack a target or fight enemies on the way.',
            'Attaquez une cible ou affrontez les ennemis en chemin.',
          ),
          'A',
        ) +
          N0(
            'move',
            'Move',
            y('Move', 'Marche'),
            y(
              'Move to a point, ignoring enemies on the way.',
              'Rejoignez une destination en ignorant les ennemis en chemin.',
            ),
            'M',
          ) +
          N0(
            'stop',
            'CircleStop',
            y('Stop', 'Halte'),
            y('Halt and defend this area.', 'Arrêtez-vous et défendez cette zone.'),
            'X',
          )
      );
    if (t.selected.length) {
      const i = t.selected[0];
      return (i.progress ?? 1) < 1
        ? `<p>${y('Select workers and right-click this site to help build.', 'Sélectionnez des ouvrières puis faites un clic droit sur le chantier.')}</p>`
        : `<p>${y0(i.kind).desc}</p>`;
    }
    return `<p>${t.touch ? y('Tap an ant or building to select it. Drag to pan the camera.', 'Touchez une fourmi ou un bâtiment. Faites glisser la carte pour déplacer la caméra.') : y('Select a building or drag around ants. Right-click to give orders.', 'Sélectionnez un bâtiment ou encadrez des fourmis. Faites un clic droit pour donner un ordre.')}</p>`;
  }
  detail(t) {
    const s = this.game,
      o = s.selected.length;
    if (!t)
      return `<div class="portrait">${T0('age')}</div><div class="stats"><strong>${y('Verdant Colony', 'Colonie verdoyante')}</strong><span>${Ht(s.state.sides[0].age)}</span></div>`;
    const i =
        t.team === 0
          ? y('Verdant Colony', 'Colonie verdoyante')
          : t.team === 1
            ? y('Crimson Colony', 'Colonie écarlate')
            : y('Wilds', 'Nature'),
      r = o > 1,
      n = [...new Set(s.selected.map((l) => l.kind))],
      a = r ? o + y(' selected', ' unités') : y0(t.kind).name,
      c = r
        ? `<div class="groupKinds">${n.map((l) => `<button data-act="unit:${l}" data-hint="${y('Select only ' + y0(l).name.toLowerCase() + 's', 'Isoler ce type · ' + y0(l).name)}">${T0(l)}<small>${s.selected.filter((f) => f.kind === l).length}</small></button>`).join('')}</div>`
        : '',
      d = h0(t.kind) && (t.progress ?? 1) >= 1 ? (t.age ?? t.level ?? 1) : 0;
    return `<button data-act="clear" class="clear" aria-label="${y('Clear selection', 'Désélectionner')}" data-hint="${y('Clear selection', 'Désélectionner')}">${w0('X', 13)}</button>
   <div class="portrait" data-tip="${t.kind}">${T0(t.kind)}${d ? `<b class="structure-tier">${j0[d]}</b>` : ''}</div>
   <div class="stats ${t.team === 1 ? 'enemy' : ''}"><small>${i}</small><strong>${a}</strong>
   <div class="life"><i id="hpBar"></i><b id="hitpoints"></b></div>${c || '<div id="training"></div><div id="subdetail"></div>'}</div>`;
  }
  updateLife(t) {
    const s = this.game,
      o = s.selected,
      i = Math.ceil(o.reduce((c, d) => c + d.hp, 0)),
      r = o.reduce((c, d) => c + d.maxHp, 0),
      n = t.progress ?? 1;
    if (
      ((l0('#hpBar').style.width =
        (D0(t.kind) ? (t.amount ?? 0) / t.maxHp : n < 1 ? n : i / r) * 100 + '%'),
      S0(
        'hitpoints',
        D0(t.kind)
          ? Math.ceil(t.amount ?? 0) + y(' remaining', ' en réserve')
          : n < 1
            ? y('Building · ', 'Chantier · ') + Math.floor(n * 100) + '%'
            : i + ' / ' + r,
      ),
      o.length > 1)
    )
      return;
    const a = t.queue ?? [];
    if (a.length && t.team === 0) {
      const c = a.map((l) => l.kind).join('-'),
        d = l0('#training');
      (d.dataset.keys !== c &&
        ((d.innerHTML = a
          .map(
            (l, f) =>
              `<button aria-label="${y('Cancel ', 'Annuler · ')}${y0(l.kind).name}" data-act="cancel:${f}" data-tip="${l.kind}">${T0(l.kind)}<i></i></button>`,
          )
          .join('')),
        (d.dataset.keys = c)),
        (l0('#training i').style.width = (1 - a[0].left / a[0].total) * 100 + '%'),
        S0('subdetail', ''));
    } else {
      const c = l0('#training');
      c.childElementCount && (c.replaceChildren(), (c.dataset.keys = ''));
      const d = y0(t.kind),
        l = s.state.entities.find((h) => h.id === t.target),
        f =
          t.action === 'gather'
            ? y('Gathering', 'Récolte')
            : t.action === 'build'
              ? y('Building', 'Construction')
              : t.action === 'walk'
                ? y('Moving', 'En marche')
                : t.action === 'attack'
                  ? y('Attacking', 'Au combat')
                  : y('Idle', 'En attente');
      let m = f + (t.action === 'gather' && l ? y(' ', ' · ') + y0(l.kind).name.toLowerCase() : '');
      if (h0(t.kind)) m = te(t.kind, t.level);
      else if (D0(t.kind)) m = y('Send workers', 'Envoyez des ouvrières');
      else if (t.kind === 'relic')
        m = t.team === 2 ? y('Unclaimed', 'Libre') : y('+1.5 amber / sec', '+1,5 ambre/s');
      else if (t.kind !== 'worker') {
        const h = t.team !== 2 && s.state.sides[t.team].upgrades.includes('attack');
        m =
          Math.round(d.damage * (h ? 1.25 : 1) * (t.buff ? 1.4 : 1)) + y(' damage · ', ' dégâts · ') + f;
      }
      S0('subdetail', n < 1 ? y('Under construction', 'En construction') : m);
    }
  }
  refresh(t = !1) {
    const s = this.game,
      o = s.state,
      i = o.sides[0],
      r = s.selected[0],
      n = performance.now();
    if (this.mode !== (s.mode ?? '')) {
      this.mode = s.mode ?? '';
      const f = this.mode ? (wo()[this.mode] ?? y('Place ', 'Placer · ') + y0(this.mode).name) : '';
      ((l0('#prompt').innerHTML = f
        ? `<span>${f}</span><button data-act="reset">${y('Cancel', 'Annuler')} ${w0('X', 15)}</button>`
        : ''),
        (t = !0));
    }
    if (!t && n - this.stamp < 90) return;
    this.stamp = n;
    for (const f of ut) S0(f, Math.floor(i[f]));
    (S0('pop', i.pop + '/' + i.cap),
      l0('.population').classList.toggle('red', i.pop >= i.cap),
      S0('numeral', j0[i.age]),
      S0('epoch', Ht(i.age)),
      S0('diff', Xe(o.difficulty)),
      S0('time', Ye(o.time)),
      S0('speed', String(s.speed).replace('.', y('.', ',')) + '×'));
    const a = o.entities.find((f) => f.kind === 'relic');
    (S0(
      'owner',
      a.team === 0
        ? y('Sun Relic  +1.5/s', 'Relique solaire +1,5/s')
        : a.team === 1
          ? y('Enemy holds relic', 'Relique aux mains de l’ennemi')
          : y('Claim the Sun Relic', 'Capturer la relique solaire'),
    ),
      (l0('#claim').className = a.team === 0 ? 'teal' : a.team === 1 ? 'red' : ''));
    for (const f of ['surge', 'summon']) {
      const m = l0('#' + f),
        h = Math.ceil(i.cooldown[f]),
        v = h + '',
        x = Ct(o, f);
      (m.classList.toggle('ready', !x), m.classList.toggle('using', s.mode === f));
      const b = h ? v : x ? 'lock' : 'ready';
      m.dataset.state !== b &&
        ((m.dataset.state = b), (m.querySelector('span').innerHTML = h ? v : x ? w0('Lock', 15) : ''));
    }
    const c = s.idle.length;
    ((l0('#idle').hidden = !c),
      S0('idle-count', c),
      S0('num-workers', s.workers.length),
      S0('num-army', s.troops.length));
    const d = Object.keys(s.groups)
      .filter((f) => s.groups[f].some((m) => o.entities.some((h) => h.id === m)))
      .join('');
    d !== this.groups &&
      ((l0('#groupKeys').innerHTML = [...d]
        .map(
          (f) =>
            `<button data-act="group:${f}" data-hint="${y('Recall control group ', 'Rappeler le groupe ')}${f}">${f}</button>`,
        )
        .join('')),
      (this.groups = d));
    const l =
      s.selected.map((f) => f.id).join(',') +
      '-' +
      i.age +
      '-' +
      i.upgrades.join() +
      '-' +
      (r?.progress === 1) +
      '-' +
      (r?.age ?? r?.level ?? 1) +
      '-' +
      !!r?.improvement +
      '-' +
      (r?.team ?? 0) +
      '-' +
      this.mode;
    (this.signature !== l &&
      (Mt(),
      (this.signature = l),
      (l0('#detail').innerHTML = this.detail(r)),
      (l0('#orders').innerHTML = this.actions())),
      r && (this.updateLife(r), r.team === 0 && h0(r.kind) && r.kind !== 'nest' && yo(this.root, r, i)),
      this.root.querySelectorAll('[data-item]').forEach((f) => {
        const m = f.dataset.item,
          h = y0(m, i.age).cost,
          v = ut.some((x) => i[x] < (h[x] ?? 0));
        f.classList.toggle('short', v || (m0(m) && i.pop >= i.cap));
      }));
  }
  destroy() {
    ((this.root.onpointerover = null), (this.root.onclick = null), this.root.replaceChildren());
  }
}
const kt = (e) => ({ x: e.clientX, y: e.clientY }),
  Gt = (e, t) => Math.hypot(e.x - t.x, e.y - t.y),
  Mo = (e) => e.reduce((t, s) => ({ x: t.x + s.x / e.length, z: t.z + s.z / e.length }), { x: 0, z: 0 }),
  Kt = [0.5, 1, 1.5, 2],
  So = 155,
  zo = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']);
class Ao {
  constructor(t, s, o) {
    ((this.state = t),
      (this.hooks = s),
      (this.world = new po(t, o?.camera, o?.explored, o?.fog)),
      (this.playTime = t.time),
      o
        ? ((this.groups = o.groups ?? {}),
          (this.speed = o.speed ?? 1),
          (this.selected = t.entities.filter((i) => o.selection.includes(i.id))))
        : (this.selected = [this.nest]),
      (this.hud = new ko(this)),
      this.bind(),
      this.world.render(this.playTime, this.selected),
      this.hud.refresh(!0),
      (this.last = performance.now()),
      (this.frame = requestAnimationFrame(this.tick)));
  }
  state;
  hooks;
  world;
  hud;
  paused = !1;
  preview;
  lastPreview = 0;
  selected = [];
  groups = {};
  mode;
  speed = 1;
  hover;
  pointer;
  drag;
  box;
  touches = new Map();
  scale = 0;
  keys = new Set();
  panTaps = new Set();
  attackTapUntil = 0;
  idleId = 0;
  lastClick = { when: -100, id: -1 };
  lastGroup = { when: -100, id: '' };
  frame = 0;
  last = performance.now();
  acc = 0;
  playTime = 0;
  abort = new AbortController();
  focusPoint;
  touched = !1;
  get nest() {
    return this.state.entities.find((t) => t.kind === 'nest' && t.team === 0);
  }
  get troops() {
    return this.state.entities.filter((t) => t.team === 0 && m0(t.kind) && t.kind !== 'worker');
  }
  get workers() {
    return this.state.entities.filter((t) => t.team === 0 && t.kind === 'worker');
  }
  get idle() {
    return this.workers.filter((t) => t.action === 'idle' && !t.target && !t.dest);
  }
  get own() {
    return this.selected.filter((t) => t.team === 0);
  }
  get units() {
    return this.own.filter((t) => m0(t.kind));
  }
  get building() {
    const t = this.selected[0];
    return t && t.team === 0 && h0(t.kind) ? t : void 0;
  }
  get touch() {
    return this.touched;
  }
  snapshot() {
    return {
      state: this.state,
      camera: this.world.camera,
      explored: this.world.explored,
      fog: this.world.fogMemory,
      groups: this.groups,
      selection: this.selected.map((t) => t.id),
      speed: this.speed,
    };
  }
  resetInput() {
    (this.keys.clear(),
      this.panTaps.clear(),
      (this.attackTapUntil = 0),
      (this.pointer = void 0),
      (this.hover = void 0),
      (this.drag = void 0),
      (this.box = void 0),
      this.touches.clear(),
      (this.scale = 0));
  }
  suspend() {
    ((this.paused = !0), this.resetInput(), Mt());
  }
  resume() {
    ((this.last = performance.now()), this.hud.refresh(!0));
  }
  resize() {
    (this.world.resize(), this.world.render(this.playTime, this.selected, this.preview));
  }
  destroy() {
    (this.abort.abort(),
      cancelAnimationFrame(this.frame),
      this.world.destroy(),
      this.hud.destroy(),
      Mt(),
      (l0('#notice').hidden = !0));
  }
  tick = (t) => {
    this.frame = requestAnimationFrame(this.tick);
    const s = z0((t - this.last) / 1e3, 0, 0.25);
    if (((this.last = t), this.paused)) {
      this.preview &&
        t - this.lastPreview > 120 &&
        (this.world.render(this.playTime, this.selected, this.preview), (this.lastPreview = t));
      return;
    }
    if (((this.playTime += s * this.speed), (this.acc += s * this.speed), this.acc >= 0.05)) {
      for (; this.acc >= 0.05;) (Ze(this.state, 0.05), (this.acc -= 0.05));
      (this.world.reveal(),
        this.selected.some((n) => !this.world.visible.includes(n)) &&
          ((this.selected = this.selected.filter((n) => this.world.visible.includes(n))),
          this.selected.length || (this.mode = void 0)));
      for (const n of this.state.events)
        (this.world.event(n),
          n.type === 'alert' && (this.focusPoint = n),
          n.type === 'age' && n.team === 0
            ? this.hud.advance()
            : n.message &&
              this.hud.addMessage(
                At(n.message),
                n.type === 'alert' ? 'alert' : n.type === 'age' ? 'age' : 'info',
                n,
              ));
      this.state.events.length = 0;
    }
    this.camera(s);
    const o = this.pointer,
      i = o && this.world.ground(o);
    this.hover = o && !this.drag && !this.mode ? this.world.pick(o) : void 0;
    const r = this.mode && i ? this.world.place(this.mode, i) : void 0;
    ((this.world.field.style.cursor =
      this.drag?.b === 1 ? 'grabbing' : this.mode ? 'crosshair' : this.hover ? 'pointer' : 'default'),
      this.world.render(this.playTime, this.selected, {
        hover: this.hover,
        placement: r,
        box: this.box,
      }),
      this.hud.refresh(),
      this.state.winner !== void 0 && (this.suspend(), this.hooks.finish(this.state)));
  };
  camera(t) {
    this.attackTapUntil && performance.now() >= this.attackTapUntil && (this.attackTapUntil = 0);
    const s = (n) => this.keys.has(n) || this.panTaps.has(n),
      o = s('ArrowLeft') || (s('KeyA') && !this.attackTapUntil);
    let i = Number(s('KeyD') || s('ArrowRight')) - Number(o),
      r = Number(s('KeyS') || s('ArrowDown')) - Number(s('KeyW') || s('ArrowUp'));
    if ((this.panTaps.clear(), ft.edges && this.pointer && !this.drag && !this.touched)) {
      const n = this.pointer;
      (n.x < 5 ? (i = -1) : n.x > innerWidth - 5 && (i = 1),
        n.y < 5 ? (r = -1) : n.y > innerHeight - 5 && (r = 1));
    }
    if (i || r) {
      const n = (t * Math.min(innerWidth, 1600) * (0.23 + 0.009 * ft.scroll)) / Math.hypot(i, r);
      this.world.pan(i * n, r * n);
    }
  }
  select(t, s = !1, o = !1) {
    if (s && t.length && t.every((i) => i.team === 0 && m0(i.kind))) {
      const i = new Set(this.units);
      for (const r of t) i.has(r) && t.length === 1 ? i.delete(r) : i.add(r);
      t = [...i];
    }
    (t.length && $0('select'),
      (this.attackTapUntil = 0),
      (this.selected = t),
      (this.mode = void 0),
      (this.hover = void 0),
      t.length && o && this.world.jump(Mo(t)),
      this.hud.refresh(!0));
  }
  selectWorker(t = !1) {
    let s = this.idle;
    if ((!s.length && !t && (s = this.workers), !s.length)) {
      bt(
        t
          ? y('No idle workers', 'Aucune ouvrière disponible')
          : y('Train workers at your nest', 'Formez des ouvrières au nid'),
      );
      return;
    }
    const o = s.findIndex((r) => r.id === this.idleId),
      i = s[(o + 1) % s.length];
    ((this.idleId = i.id), this.select([i], !1, !this.world.onScreen(i, -90)));
  }
  fail(t) {
    ($0('fail'), bt(At(t), 1700));
  }
  send(t) {
    const s = Qe(this.state, t);
    if (s) return (this.fail(s), !1);
    if ((this.world.reveal(), 'point' in t)) {
      if (t.type === 'build') ($0('build'), this.world.mark(t.point, 'order'));
      else if (t.type !== 'power') {
        const o =
          t.type === 'attackMove' ||
          ('target' in t && this.state.entities.some((i) => i.id === t.target && i.team === 1));
        (this.world.mark(t.point, t.type === 'rally' ? 'rally' : o ? 'attack' : 'move'), $0('order'));
      }
    } else $0('click');
    return (this.hud.refresh(!0), !0);
  }
  go(t, s, o = !1) {
    const i = this.own.map((c) => c.id),
      r = this.mode,
      n = r === 'lodge' ? this.world.place(r, t).p : { x: t.x, z: t.z };
    let a = !1;
    if (r && h0(r)) a = this.send({ type: 'build', ids: i, kind: r, point: n, append: o });
    else if (r === 'surge' || r === 'summon') a = this.send({ type: 'power', kind: r, point: n });
    else if (r === 'rally' || this.building)
      a = this.send({ type: 'rally', ids: i, point: s ? { x: s.x, z: s.z } : n });
    else if (i.length) {
      const c = r !== 'move' && s && (r !== 'attack' || s.team === 1 || s.kind === 'relic');
      a = this.send({
        type: r === 'attack' ? 'attackMove' : 'order',
        ids: i,
        point: n,
        target: c ? s?.id : void 0,
      });
    }
    a && !(o && r && h0(r)) && (this.mode = void 0);
  }
  click(t, s) {
    const o = this.world.pick(t, s.touch);
    if (s.b === 2 && this.mode) {
      this.mode = void 0;
      return;
    }
    if (this.mode || s.b === 2) {
      this.go(this.world.ground(t), o, s.shift);
      return;
    }
    if (
      s.touch &&
      this.own.length &&
      this.units.length &&
      (!o ||
        o.team !== 0 ||
        (h0(o.kind) && o.hp < o.maxHp && this.units.some((c) => c.kind === 'worker')))
    ) {
      this.go(this.world.ground(t), o);
      return;
    }
    if (!o) {
      this.select([]);
      return;
    }
    const i = performance.now(),
      r = this.lastClick.id === o.id && i - this.lastClick.when < 320;
    this.lastClick = { when: i, id: o.id };
    const n =
      r && o.team === 0 && m0(o.kind)
        ? this.world.visible.filter((a) => a.kind === o.kind && a.team === 0 && this.world.onScreen(a))
        : [o];
    this.select(n, s.shift);
  }
  bind() {
    const t = this.abort.signal,
      s = this.world.field,
      o = window;
    (o.addEventListener('resize', () => this.resize(), { signal: t }),
      o.addEventListener('blur', () => this.resetInput(), { signal: t }),
      l0('#world').addEventListener('contextmenu', (n) => n.preventDefault(), { signal: t }),
      s.addEventListener(
        'wheel',
        (n) => {
          (n.preventDefault(),
            this.paused ||
              this.world.zoom(Math.exp(z0(n.deltaY, -150, 150) * (n.ctrlKey ? 0.009 : 0.0016)), kt(n)));
        },
        { passive: !1, signal: t },
      ),
      s.addEventListener(
        'pointerdown',
        (n) => {
          if (this.paused || n.button > 2) return;
          this.touched = n.pointerType === 'touch';
          const a = kt(n);
          if (
            (s.setPointerCapture(n.pointerId),
            this.touched && (this.touches.set(n.pointerId, a), this.touches.size >= 2))
          ) {
            const [c, d] = this.touches.values();
            ((this.scale = Gt(c, d)), (this.drag = void 0), (this.pointer = void 0));
            return;
          }
          ((this.pointer = a),
            (this.drag = {
              at: a,
              prev: a,
              b: n.button,
              touch: this.touched,
              shift: n.shiftKey,
              moved: !1,
            }));
        },
        { signal: t },
      ),
      s.addEventListener(
        'pointermove',
        (n) => {
          if (this.paused) return;
          const a = kt(n),
            c = this.drag;
          if (
            this.touches.has(n.pointerId) &&
            (this.touches.set(n.pointerId, a), this.touches.size >= 2)
          ) {
            const [l, f] = this.touches.values(),
              m = Gt(l, f);
            (m &&
              this.scale &&
              this.world.zoom(this.scale / m, { x: (l.x + f.x) * 0.5, y: (l.y + f.y) * 0.5 }),
              (this.scale = m));
            return;
          }
          if (((this.pointer = a), !c)) return;
          (Gt(c.at, a) > (c.touch ? 8 : 4) && (c.moved = !0),
            c.moved &&
              (c.b === 1 || c.b === 2 || (c.touch && !this.mode)
                ? this.world.pan(c.prev.x - a.x, c.prev.y - a.y)
                : this.mode || (this.box = [c.at, a])),
            (c.prev = a));
        },
        { signal: t },
      ),
      s.addEventListener(
        'pointerleave',
        () => {
          this.drag || (this.pointer = void 0);
        },
        { signal: t },
      ),
      s.addEventListener(
        'pointercancel',
        (n) => {
          ((this.drag = void 0),
            (this.box = void 0),
            this.touches.delete(n.pointerId),
            (this.pointer = void 0));
        },
        { signal: t },
      ),
      s.addEventListener(
        'pointerup',
        (n) => {
          this.touches.delete(n.pointerId);
          const a = this.drag;
          if (!a || this.paused) return;
          const c = kt(n);
          if (this.box) {
            const d = this.world.visible.filter((l) => {
              if (l.team !== 0 || !m0(l.kind)) return !1;
              const f = this.world.screen(l, l.r * 0.65);
              return (f.x - c.x) * (f.x - a.at.x) <= 0 && (f.y - c.y) * (f.y - a.at.y) <= 0;
            });
            this.select(d, a.shift);
          } else a.b !== 1 && (!a.moved || (a.touch && this.mode)) && this.click(c, a);
          ((this.drag = void 0), (this.box = void 0), a.touch && (this.pointer = void 0));
        },
        { signal: t },
      ),
      o.addEventListener('keydown', this.keyDown, { signal: t }),
      o.addEventListener(
        'keyup',
        (n) => {
          (this.keys.delete(n.code),
            n.code === 'KeyA' &&
              this.attackTapUntil &&
              (performance.now() < this.attackTapUntil
                ? this.action('attack')
                : this.panTaps.add(n.code),
              (this.attackTapUntil = 0)));
        },
        { signal: t },
      ));
    const i = l0('#radar'),
      r = (n) => {
        const a = i.getBoundingClientRect();
        return {
          x: z0(((n.clientX - a.x) / a.width) * 100, 0, 100),
          z: z0(((n.clientY - a.y) / a.height) * 100, 0, 100),
        };
      };
    (i.addEventListener(
      'pointerdown',
      (n) => {
        this.paused ||
          (n.button === 2 || this.mode === 'attack' || this.mode === 'move' || this.mode === 'rally'
            ? n.button === 2 && this.mode
              ? (this.mode = void 0)
              : this.go(r(n))
            : (i.setPointerCapture(n.pointerId), this.world.jump(r(n))));
      },
      { signal: t },
    ),
      i.addEventListener(
        'pointermove',
        (n) => {
          !this.paused && i.hasPointerCapture(n.pointerId) && this.world.jump(r(n));
        },
        { signal: t },
      ));
  }
  keyDown = (t) => {
    if (this.paused || t.altKey) return;
    const s = t.code;
    (s === 'Space' || s.startsWith('Arrow')) && t.preventDefault();
    const o = /^Digit([1-9])$/.exec(s);
    if (o) {
      if ((t.preventDefault(), t.repeat)) return;
      this.controlGroup(o[1], t.ctrlKey || t.metaKey, t.shiftKey);
      return;
    }
    if (t.ctrlKey || t.metaKey || t.repeat) return;
    if (zo.has(s)) {
      (this.keys.add(s),
        s === 'KeyA' && !this.mode && this.hud.shortcuts.get('A') === 'attack'
          ? (this.attackTapUntil = performance.now() + So)
          : this.panTaps.add(s));
      return;
    }
    const i = {
      Space: 'nest',
      KeyH: 'nest',
      Period: 'idle',
      KeyF: 'army',
      KeyB: 'barracks',
      KeyP: 'pause',
      KeyX: 'stop',
      KeyG: 'order',
      KeyZ: 'workers',
      KeyM: 'move',
      KeyL: 'rally',
      KeyV: 'surge',
      KeyN: 'summon',
      Equal: 'zoomin',
      Minus: 'zoomout',
      Backquote: 'alert',
    };
    if (s === 'Escape') this.mode ? (this.mode = void 0) : this.hooks.pause();
    else if (i[s]) this.action(i[s]);
    else if (s.startsWith('Key') && 'QERTYU'.includes(s[3])) {
      const r = this.hud.shortcuts.get(s[3]);
      r && this.action(r);
    }
  };
  controlGroup(t, s = !1, o = !1) {
    const i = performance.now();
    if (s)
      ((this.groups[t] = this.own.map((r) => r.id)),
        bt(
          this.groups[t].length
            ? y('Group ' + t + ' assigned', 'Groupe ' + t + ' enregistré')
            : y('Group ' + t + ' cleared', 'Groupe ' + t + ' effacé'),
          1200,
        ));
    else {
      const r = this.state.entities.filter((n) => this.groups[t]?.includes(n.id) && n.team === 0);
      (r.length && this.select(r, o, this.lastGroup.id === t && i - this.lastGroup.when < 420),
        (this.lastGroup = { id: t, when: i }));
    }
  }
  action(t) {
    if (this.paused) return;
    const [s, o] = t.split(':'),
      i = this.building,
      r = this.units;
    switch ((Mt(), s !== 'cancel' && s !== 'produce' && $0('click'), s)) {
      case 'pause':
        this.hooks.pause();
        break;
      case 'guide':
        this.hooks.guide();
        break;
      case 'full':
        Je();
        break;
      case 'nest':
        this.nest && this.select([this.nest], !1, !0);
        break;
      case 'barracks': {
        const n = this.state.entities.find((a) => a.kind === 'barracks' && a.team === 0);
        n ? this.select([n], !1, !0) : this.fail('Build a barracks first');
        break;
      }
      case 'idle':
        this.selectWorker(!0);
        break;
      case 'workers':
        this.selectWorker();
        break;
      case 'army':
        this.troops.length ? this.select(this.troops) : this.fail('Train soldiers at your barracks');
        break;
      case 'unit':
        this.select(this.selected.filter((n) => n.kind === o));
        break;
      case 'group':
        this.controlGroup(o);
        break;
      case 'speed':
        this.speed = Kt[(Kt.indexOf(this.speed) + 1) % Kt.length];
        break;
      case 'difficulty':
        this.hooks.difficulty();
        break;
      case 'alert':
        this.focusPoint && this.world.jump(this.focusPoint);
        break;
      case 'relic':
        this.world.jump({ x: 50, z: 50 });
        break;
      case 'enemy':
        this.world.jump({ x: 74, z: 36 });
        break;
      case 'zoomin':
        this.world.zoom(0.8);
        break;
      case 'zoomout':
        this.world.zoom(1.25);
        break;
      case 'reset':
        this.mode = void 0;
        break;
      case 'clear':
        this.select([]);
        break;
      case 'attack':
      case 'order':
      case 'move':
        r.length && (this.mode = s);
        break;
      case 'rally':
        i && Ot(i.kind).some(m0) && (this.mode = 'rally');
        break;
      case 'stop':
        r.length && ((this.mode = void 0), this.send({ type: 'stop', ids: r.map((n) => n.id) }));
        break;
      case 'produce':
        i && this.send({ type: 'produce', id: i.id, kind: o });
        break;
      case 'improve':
      case 'cancelImprove': {
        if (!i) break;
        const n = gt(i);
        if (s === 'improve' && n && n.age > this.state.sides[0].age) {
          const a = n.age === 2 ? 'II' : 'III';
          bt(
            y(
              'Advance to Age ' + a + ' at your nest to unlock this upgrade.',
              'Passez à l’âge ' + a + ' au nid pour débloquer cette amélioration.',
            ),
            2600,
          );
          break;
        }
        this.send({ type: s, id: i.id }) && ((this.mode = void 0), s === 'improve' && $0('build'));
        break;
      }
      case 'cancel':
        i && this.send({ type: 'cancel', id: i.id, index: +o });
        break;
      case 'cancelBuild':
        i && (this.send({ type: 'cancelBuild', id: i.id }), this.select([]));
        break;
      case 'build': {
        const n = o,
          a = this.state.sides[0],
          c = Ae(n);
        r.some((d) => d.kind === 'worker')
          ? a.age < c.age
            ? this.fail('Requires Age II')
            : (c.cost.food ?? 0) > a.food
              ? this.fail('Not enough food')
              : (c.cost.leaf ?? 0) > a.leaf
                ? this.fail('Not enough leaves')
                : (c.cost.amber ?? 0) > a.amber
                  ? this.fail('Not enough amber')
                  : (this.mode = n)
          : this.fail('Select a worker first');
        break;
      }
      case 'surge':
      case 'summon': {
        const n = Ct(this.state, s);
        n ? this.fail(n) : (this.mode = s);
        break;
      }
    }
    this.hud.refresh(!0);
  }
}
export { Ao as Match };
