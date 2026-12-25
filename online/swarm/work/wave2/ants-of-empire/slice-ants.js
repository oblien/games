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
