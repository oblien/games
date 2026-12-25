import {
  G as W,
  D as _0,
  b as St,
  k as Lt,
  l as O0,
  j as Q0,
  P as Q1,
  V as X0,
  g as ie,
  M as Ne,
  b7 as zs,
  aa as rn,
  c as l0,
  Q as Ue,
  T as G0,
  e as He,
  t as to,
  as as R0,
  h as Is,
  u as An,
  a5 as Ps,
  _ as Ni,
  aB as zi,
  d as yt,
  C as Ii,
  B as xn,
  ar as Pi,
  m as Nn,
  a6 as Us,
  aA as Ui,
  a as $i,
  X as $s,
  ad as Yn,
  at as Vi,
  i as Xe,
  E as Re,
  az as ji,
} from './three.module-DmVVhVvg.js';
import {
  l as qi,
  j as gs,
  o as N,
  k as Vs,
  a as M0,
  p as i,
  t as Wn,
  f as Ji,
  m as Qi,
  c as tr,
  d as er,
  L as ys,
  w as nr,
} from './toon-mYFpz2Z5.js';
import { m as ln, a as or } from './BufferGeometryUtils-Da9MWot5.js';
import { p as sr, b as ar, t as Bs, j as ir, a as js, r as rr, c as lr } from './crowd-CNJqra3Q.js';
const { PI: yn, sin: dt, cos: De } = Math,
  cr = [0, 0.042, 0.25, 0.5, 0.75, 0.958],
  dr = [0, 0.05, 0.5, 0.95];
function Es(t, e, n) {
  const o = [],
    a = [],
    s = [],
    d = [];
  for (const [c, r] of e.entries())
    for (let h = 0; h <= t; h++) {
      const l = h / t,
        [R, S, f, X, p] = n(l, r);
      if ((o.push(R, S, f), a.push(l, r), s.push(X.r * p, X.g * p, X.b * p), h < t && c)) {
        const L = (c - 1) * (t + 1) + h,
          x = L + t + 1;
        d.push(L, x, L + 1, x, x + 1, L + 1);
      }
    }
  const u = new Lt();
  return (
    u.setAttribute('position', new O0(o, 3)),
    u.setAttribute('uv', new O0(a, 2)),
    u.setAttribute('vcol', new O0(s, 3)),
    u.setIndex(d),
    u.computeVertexNormals(),
    u
  );
}
function ur(t, e, n, { fit: o, waist: a, shoulder: s = 1 }) {
  const {
      part: d,
      geo: u,
      ptRaw: c,
      gl: r,
      olk: h,
      blendTo: l,
      ss: R,
      sg: S,
      J: f,
      outlineThin: X,
      TORSO_SZ: p,
    } = e,
    { torso: L, rig: x, M: b } = t,
    w = e.LV === 2,
    M = (v, C) => u('passWear|' + n + '|' + v, C),
    E = new W();
  for (const v of [...L.children]) [t.neck, t.shR, t.shL, t.anchors.chest].includes(v) || E.add(v);
  (E.scale.set(o, 1, (o + 1) / 2), L.add(E), (t.shR.position.x *= s), (t.shL.position.x *= s));
  const Z = (t.skirt = new W());
  ((Z.position.y = 0.032), x.add(Z));
  function A(v, C, O, I, e0 = 0.32, q = 0.5) {
    const z = d(C, b.t(16777215, { side: _0 }), { outline: q ? X : !1 });
    return (v.add(c(r(h(z, q), e0), O, I, 0.58)), z);
  }
  function G(
    v,
    C,
    O,
    I,
    e0,
    {
      hem: q,
      piping: z,
      flare: J = 0.11,
      lift: P = 0,
      twist: Q = 0,
      spread: a0 = 1,
      side: w0 = 0,
      pattern: E0 = 'twill',
      folds: k0 = 9,
      depth: N0 = 0.015,
      gloss: Ft,
      weight: Jt = 0.54,
      border: n0 = 0.14,
      peaks: d0 = 0,
      patches: T = !1,
    } = {},
  ) {
    const V = M('panel|' + v, () => {
        const g0 = new St(e0),
          z0 = new St(q ?? e0),
          kt = new St(z ?? q ?? e0),
          y0 = 1 - n0,
          _e = T ? [0, 0.29, 0.33, 0.37, 0.52, 0.56, 0.6] : w ? [0, 0.15, 0.32, 0.5, 0.65] : [0, 0.35, 0.61];
        (q && _e.push(y0 - 0.009, y0), z && _e.push(0.95, 0.96), _e.push(1));
        const Xs = Math.max(1, Math.round(O / (w ? 0.56 : 0.68))),
          Qe = w ? cr : dr,
          Rs = T ? Xs * Qe.length : Math.max(w ? 10 : 6, Math.ceil(O * (w ? 10 : 5)));
        return Es(Rs, _e, (d1, At) => {
          let Ss = !1;
          if (T) {
            const f1 = Math.round(d1 * Rs),
              bs = Math.floor(f1 / Qe.length);
            ((d1 = (bs + Qe[f1 % Qe.length]) / Xs),
              (Ss = At < y0 && (f1 % Qe.length === 0 || At === (bs % 2 ? 0.33 : 0.56))));
          }
          const xs = 2 * d1 - 1,
            Fe = C + O * 0.5 * xs,
            ms = Fe + At * (Q + (a0 - 1) * (Fe - C)),
            vi = d0 * (0.5 + 0.5 * De(15 * Fe)) * (0.84 + 0.16 * dt(8 * Fe)),
            u1 = At - vi * R(0.65, y0 - 0.01, At) * R(0.951, y0, At),
            Ci = typeof I == 'number' ? I : I(xs, Fe),
            ws = De(k0 * Fe + 0.8 * At),
            Ms = a + P + u1 * (J + N0 * ws) + 0.012 * dt(u1 * yn),
            Oi = Ss || (z && At >= 0.96) ? kt : q && At >= y0 ? z0 : g0;
          return [
            Ms * dt(ms),
            -Ci * u1,
            Ms * De(ms) * p,
            Oi,
            (0.74 + 0.34 * R(0, 0.45, At)) * (1 + 0.16 * ws * At),
          ];
        });
      }),
      p0 = A(Z, V, E0, [O * 1.28, 1.6], Ft);
    w0 && l(p0, w0 === 1 ? t.hipL : t.hipR, (g0, z0) => Jt * R(-0.055, -0.27, z0) * R(-0.035, 0.12, w0 * g0));
  }
  function F(
    v,
    C,
    O,
    I,
    e0,
    q,
    {
      side: z = 1,
      yaw: J = 0.94,
      pitch: P = 1.21,
      phase: Q = 0,
      edge: a0,
      notch: w0 = 0.1,
      curl: E0 = 0.25,
    } = {},
  ) {
    const k0 = f(new W()),
      N0 = f(new W());
    (C.add(k0), k0.position.set(...O), k0.add(N0), (N0.position.y = -0.46 * I));
    const Ft = M('silk|' + v + '|' + q + '|' + a0, () => {
        const n0 = new St(q),
          d0 = new St(a0 ?? q),
          T = w ? 16 : 9;
        return Es(
          w ? 8 : 5,
          Array.from({ length: T + 1 }, (V, p0) => p0 / T),
          (V, p0) => {
            const g0 = 2 * V - 1,
              z0 = z * (0.94 + 0.61 * dt(5 * p0 + Q)),
              kt = g0 * e0 * (0.32 + 0.22 * dt(p0 * yn) + 0.12 * p0),
              y0 = e0 * (0.19 * dt(3 * g0 + p0 * 5) + 0.34 * dt(p0 * 7)) * p0,
              _e = -I * p0 + e0 * w0 * p0 ** 9 * (1 - Math.abs(g0));
            return [
              kt * De(z0) - y0 * dt(z0),
              _e,
              kt * dt(z0) + y0 * De(z0),
              Math.abs(g0) > 0.96 ? d0 : n0,
              0.94 + 0.2 * dt(p0 * 5 + V * 7) + 0.13 * p0,
            ];
          },
        );
      }),
      Jt = A(k0, Ft, 'silk', [1.6, 5], 0.48, 0);
    (l(Jt, N0, (n0, d0) => R(0.27, 0.8, -d0 / I)),
      t.sec.push((n0, d0) => {
        var z0;
        const T = ((z0 = n0.wind) == null ? void 0 : z0.strength) || 0,
          V = d0 ? n0.time + n0.seed : 0,
          p0 = 4.1 * V + Q + 0.5 * T,
          g0 = Math.max(n0.run, n0.act === 'cast' || n0.act === 'spin' ? dt((yn * n0.actT) / n0.actDur) : 0);
        (k0.rotation.set(
          P + (1.65 - P) * 0.65 * g0 + 0.09 * dt(p0) + 0.13 * T,
          -z * (J * (1 - 0.37 * n0.run) + 0.095 * dt(2.3 * V + Q)),
          0,
          'YXZ',
        ),
          N0.rotation.set(
            d0 ? E0 + (0.33 + 0.12 * T) * dt(p0 - 1.65) + 0.2 * g0 * dt(V * 11) : 0,
            d0 ? 0.24 * De(p0) : 0,
            d0 ? 0.14 * dt(p0) : 0,
          ));
      }));
  }
  function D(v, C, O, I, e0 = 1, q = 0.95) {
    v.add(r(d(e.sph(O, 10, 7), b.t(I), { pos: C, scale: e0, outline: !1 }), q));
  }
  function $(
    v,
    C,
    O,
    I,
    e0,
    { pitch: q = 0, tilt: z = 0, depth: J = 1, pattern: P = 'silk', gloss: Q = 0.4 } = {},
  ) {
    const a0 = e.torusG(O, I, 6, O >= 0.16 ? 28 : 14),
      w0 = d(a0, b.t(e0), { pos: C, rot: [yn / 2 + q, z, 0], scale: [1, J, 1], outline: !1 });
    v.add(c(r(w0, Q), P, [8, 2], 0.56));
  }
  function o0(v, C, O, I, e0 = 'hair') {
    const q = M('locks|' + v, () => e.merged(I.map(([z, J, ...P]) => e.passLock(P, z, J))));
    C.add(c(r(h(d(q, b.t(O), { outline: X }), 0.57), e0 === 'hair' ? 0.55 : 0.28), e0, [5, 2], 0.64));
  }
  function U(v, C, O, I = 1) {
    const e0 = M('boot', () =>
      e.shapedRevolve(
        [
          [0.057, -0.133],
          [0.071, -0.105],
          [0.074, -0.059],
          [0.085, -0.01],
          [0.084, 0.018],
          [0.061, 0.026],
        ],
        S(14, 6, 9),
        (q, z, J) => [q * I, z, J * I],
        !0,
      ),
    );
    for (const q of [t.kneeR, t.kneeL]) {
      const z = q === t.kneeR ? -1 : 1;
      (q.add(c(r(d(e0, b.t(v), { outline: X }), 0.38), 'leather', [4, 2], 0.52)),
        $(q, [0, 0.009, 0], 0.084 * I, 0.013, C, { tilt: -z * 0.11 }),
        $(q, [0, -0.087, 0], 0.071 * I, 0.012, C, { pitch: -0.12 }),
        $(q, [0, -0.037, 0], 0.081 * I, 0.008, O, { tilt: z * 0.34, gloss: 0.86 }),
        w && D(q, [z * 0.042 * I, 0.002, 0.075 * I], 0.014, O));
    }
  }
  return { panel: G, bead: D, roll: $, locks: o0, streamer: F, gaiters: U, jacket: E };
}
const qs = Math.PI * 2,
  it = [-1, 1],
  fr = { wolfKing: hr, boss: pr, bearKing: Lr, tigerVanguard: Xr, bullKing: Rr };
function mn(t, e, n) {
  if (!n.opts.passScale) return t.finish(e, n);
  let o = !1;
  (e.sec.unshift((s, d) => {
    const u = s.fury || 0;
    s.fury = u + ((o && !s.dead ? 1 : 0) - u) * (1 - Math.exp(-d * 5));
  }),
    fr[n.key](t, e, n),
    !n.wolf && n.key !== 'boss' && (n.footSpread = 0.216));
  const a = t.finish(e, n);
  return (
    (a.setEnraged = (s) => {
      o = !!s;
    }),
    a
  );
}
function xt(t, e, n = 0, o = 0, a = 0) {
  const s = t.J(new W());
  return (s.position.set(n, o, a), e.add(s), s);
}
function ut(t, e, n, o, a, s, d = 0.6) {
  const u = t.geo('ldq/' + o, () => {
    const c = t.merged(s()),
      r = c.attributes.position,
      h = c.attributes.uv,
      l = new Float32Array(3 * r.count);
    for (let R = 0; R < r.count; R++) {
      const S = h.getY(R),
        f = h.getX(R),
        X = 0.54 + Math.min(1.18, 2.24 * Math.max(0, S)) + 0.1 * Math.sin(63 * f + 5 * S);
      ((l[3 * R] = X), (l[3 * R + 1] = 0.055 + 0.97 * X), (l[3 * R + 2] = 0.115 + 0.91 * X));
    }
    return (c.setAttribute('vcol', new Q0(l, 3)), c);
  });
  n.add(t.ptRaw(t.gl(t.part(u, e.M.t(a), { outline: !1 }), 0.45), 'longfur', [5, 2], d));
}
function X1(t, e, n, o, a, s) {
  const d = xt(t, e.torso, 0.27 * n, 0.2, -0.15),
    u = t.geo('ldq/tie/' + [n, o, a], () => {
      const r = new Q1(1, 1, 4, t.sg(13, 5, 8)),
        h = r.attributes.position,
        l = [];
      for (let R = 0; R < h.count; R++) {
        const S = h.getX(R),
          f = 0.5 - h.getY(R),
          X = R % 5 === 1 || R % 5 === 3 ? 0.2 * f ** 5 : 0;
        h.setXYZ(
          R,
          o * S + n * (f * 0.36 + 0.12 * Math.sin(6 * f)),
          -0.035 * f + 0.113 * Math.sin(7 * f) + 0.05 * Math.cos(7 * S + 3 * f),
          -a * f + X,
        );
        const p = 0.69 + 0.42 * f;
        l.push(...(Math.abs(S) > 0.48 ? [1.81, 3.18, 2.6] : [p, p, p]));
      }
      return (r.setAttribute('vcol', new O0(l, 3)), r.computeVertexNormals(), r);
    }),
    c = e.M.t(s, { side: _0 });
  (d.add(t.ptRaw(t.gl(t.part(u, c, { outline: !1 }), 0.51), 'brocade', [1, 5], 0.55, 12818538)),
    e.sec.push((r) => {
      const h = r.time + r.seed + n,
        l = r.fury;
      (d.rotation.set(
        -0.23 + r.run * 0.38 + 0.16 * Math.sin(h * 5.6) + l * 0.46,
        -n * 0.46 + 0.14 * Math.sin(h * 4.3),
        0.52 * Math.cos(h * 5),
      ),
        (d.scale.z = 1 + l * 0.22));
    }));
}
function Js(t, e, n, o, a, s = [0, 0, 0], d = 0) {
  const u = xt(t, n, ...s);
  u.rotation.z = d;
  const c = t.geo('ldq/faults/' + o, () => {
    const r = [];
    for (const h of t.LV ? it : [1]) {
      const R = [
        [0.32, 0.69, 0.29],
        [0.56, 0.566, 0.28],
        [0.6, 0.49, 0.43],
        [0.78, 0.34, 0.34],
        [0.754, 0.27, 0.54],
        [0.876, 0.026, 0.508],
      ].map(([S, f, X]) => [o * S, f, h * X]);
      for (let S = 1; S < R.length; S++)
        r.push(t.rodBetween(R[S - 1], R[S], S === 1 ? 0.012 : 0.038, 3, 0.034));
    }
    return t.merged(r);
  });
  (u.add(t.part(c, t.basicHDR(2.1, 0.59, 0.13), { scale: a, cast: !1, outline: !1 })),
    e.sec.push((r) => {
      const h = r.time + r.seed;
      u.scale.setScalar(0.54 + r.fury * (0.51 + 0.019 * Math.sin(h * 9)));
    }));
}
function Qs(t, e, n, o, a, s) {
  const d = xt(t, n > 0 ? e.shL : e.shR, n * 0.048, 0.025),
    u = t.geo('ldq/pauldron', () => {
      const r = t.revolve(
        [
          [1, -0.13],
          [1, 0.04],
          [0.94, 0.18],
          [0.81, 0.4],
          [0.48, 0.64],
          [0, 0.73],
        ],
        t.sg(19, 8, 12),
        0,
        qs,
        !0,
      );
      return t.tintBy(r, (h, l, R) => {
        const S = (l < 0 ? 0.43 : 0.88 + 0.45 * l) + 0.12 * Math.sin(18 * h + 34 * R);
        return [S, S, S];
      });
    }),
    c = t.LV === 0 ? 1 : 2;
  for (let r = 0; r < c; r++) {
    const h = o * (1 - 0.11 * r),
      l = -0.11 * r;
    (d.add(
      t.ptRaw(
        t.gl(t.part(u, e.M.t(r ? t.shade(a, 0.6) : a), { pos: [0, l, 0], scale: h, outline: !1 }), 0.84),
        'engrave',
        [5, 0.9],
        0.85,
        s,
      ),
    ),
      d.add(
        t.gl(
          t.part(t.ringG(h, 0.016, 4, 18), e.M.t(s), {
            pos: [0, l - 0.017, 0],
            rot: [Math.PI / 2, 0, 0],
            outline: !1,
          }),
          0.88,
        ),
      ));
  }
  if (t.LV)
    for (let r = -2; r <= 2; r++) {
      const h = r * 0.59;
      d.add(
        t.gl(
          t.part(t.gem(0.026, 6, 2), e.M.t(s), {
            pos: [o * n * 0.93 * Math.cos(h), o * 0.24, o * 0.93 * Math.sin(h)],
            outline: !1,
          }),
          0.95,
        ),
      );
    }
  return (
    e.sec.push((r) => {
      d.rotation.z = -n * (0.39 - r.fury * 0.75 - r.run * 0.1);
    }),
    Js(t, e, d, n, o),
    d
  );
}
function eo(t, e, n, o, a) {
  for (const s of [e.kneeR, e.kneeL])
    (s.add(
      t.ptRaw(
        t.gl(t.part(t.cyl(n, n * 0.91, 0.096, 12, !0), e.M.t(o), { pos: [0, -0.038, 0], outline: !1 }), 0.5),
        'leather',
        [3, 1],
        0.74,
      ),
    ),
      s.add(
        t.gl(
          t.part(t.ringG(n, 0.013, 4, 14), e.M.t(a), {
            pos: [0, -0.004, 0],
            rot: [Math.PI / 2, 0, 0],
            outline: !1,
          }),
          0.8,
        ),
      ));
}
function hr(t, e, n) {
  const { part: o, passLock: a, sg: s, CI: d } = t,
    { head: u, rig: c, M: r } = e;
  (e.neck.position.set(0, 0.205, 0.38),
    (e.neck.scale.z = 1.13),
    (e.legBL.position.y -= 0.019),
    (e.legBR.position.y -= 0.019),
    (e.legFR.position.y += 0.017),
    (e.legFL.position.x = 0.19),
    (e.legFR.position.x = -0.19));
  for (const S of it) {
    const f = S > 0 ? e.legFL : e.legFR;
    if (
      (f.add(
        t.ptRaw(
          o(t.sph(0.112, 12, 7), r.t(6453130), {
            pos: [0, -0.205, 0.007],
            scale: [1, 1.14, 0.97],
            outline: !1,
          }),
          'fur',
          [2, 1],
          0.62,
        ),
      ),
      t.LV)
    )
      for (const X of [-0.06, 0, 0.06])
        f.add(
          o(t.coneG(0.02, 0.075, 5), r.t(3617857), {
            pos: [X, -0.295, 0.128],
            rot: [1.84, 0, 0],
            outline: !1,
          }),
        );
  }
  const h = xt(t, c);
  for (let S = 0; S < 2; S++)
    ut(t, e, h, 'fang/ruff/' + S, S ? 12769258 : 5599118, () => {
      const f = [],
        X = s(13, 7, 9);
      for (let p = 0; p < X; p++) {
        const L = (p / (X - 1) - 0.5) * 4.88 + 0.09 * S,
          x = Math.sin(L),
          b = Math.cos(L),
          w = 0.21 + 0.132 * S,
          M = 0.07 * Math.sin(p * 11.2 + S);
        f.push(
          a(
            [
              [0.16 * x, 0.13 + 0.14 * b, w],
              [0.31 * x, 0.13 + 0.25 * b, w - 0.04],
              [0.37 * x, 0.115 + 0.31 * b, w - 0.18],
              [x * (0.43 + M), 0.1 + b * (0.3 + M), w - 0.53 + M + 0.21 * S],
            ],
            0.195,
            0.13,
          ),
        );
      }
      return f;
    });
  (ut(t, e, u, 'fang/cheeks', 15134454, () =>
    it.flatMap((S) => [
      a(
        [
          [0.16 * S, -0.035, 0.135],
          [0.29 * S, -0.035, 0.14],
          [0.38 * S, -0.034, 0.054],
          [S * 0.46, -0.043, -0.15],
        ],
        0.133,
        0.09,
      ),
      a(
        [
          [0.2 * S, -0.07, 0.13],
          [0.29 * S, -0.125, 0.11],
          [0.36 * S, -0.179, 0.031],
          [0.365 * S, -0.21, -0.08],
        ],
        0.144,
        0.106,
      ),
    ]),
  ),
    ut(t, e, u, 'fang/brows', 2505300, () =>
      it.flatMap((S) => [
        a(
          [
            [0.035 * S, 0.061, 0.27],
            [0.124 * S, 0.108, 0.256],
            [0.234 * S, 0.129, 0.161],
            [0.32 * S, 0.171, 0.064],
          ],
          0.07,
          0.053,
        ),
        a(
          [
            [0.105 * S, 0.011, 0.263],
            [0.206 * S, 0.003, 0.216],
            [0.28 * S, -0.02, 0.159],
            [0.388 * S, 0.054, 0.04],
          ],
          0.052,
          0.044,
        ),
      ]),
    ),
    ut(t, e, u, 'fang/crest', 8494783, () =>
      [-2, -1, 0, 1, 2].map((S) => {
        const f = S * 0.056,
          X = 0.3 - 0.015 * Math.abs(S);
        return a(
          [
            [f, 0.128, 0.187],
            [1.23 * f, X - 0.079, 0.121],
            [1.38 * f, X, 0.026],
            [f * 2.2, X + 0.036, -0.228],
          ],
          0.122,
          0.065,
        );
      }),
    ));
  const l = e.tailWag;
  l.scale.setScalar(1);
  for (const S of [0, 1])
    ut(t, e, l, 'fang/tail/' + S, S ? 13032428 : 5137537, () => {
      const f = [];
      for (let X = -2; X <= 2; X++) {
        const p = X * 0.055,
          L = -0.3 * S,
          x = 0.118 * S - 0.038 * Math.abs(X);
        f.push(
          a(
            [
              [0, x * 0.58, L],
              [p * 0.86, x + 0.08, L - 0.16],
              [p * 1.2, x + 0.14, L - 0.29],
              [p * 1.12 + 0.041, x + 0.18 + 0.105 * S, L - 0.53 + 0.045 * Math.abs(X)],
            ],
            0.145,
            0.136,
          ),
        );
      }
      return f;
    });
  for (const S of e.eyes) ((S.scale.x = 1.17), S.rotateZ(Math.sign(S.position.x) * 0.44));
  const R = xt(t, c, 0, 0.27, 0.04);
  R.name = 'frost crest';
  for (const S of [0, 1]) {
    const f = t.geo('ldq/wolf/ice/' + S, () =>
      t.merged(
        (S ? it : [0]).flatMap((X) =>
          Array.from({ length: S ? 3 : 5 }, (p, L) =>
            t.coneAt(
              [0.164 * X, 0.027 - 0.046 * L, 0.108 - L * 0.107],
              [X * 0.55, 0.91, -0.77],
              (0.465 - 0.044 * L) * (S ? 0.72 : 1),
              0.056,
              5,
            ),
          ),
        ),
      ),
    );
    R.add(o(f, S ? r.t(9289940) : t.basicHDR(0.27, 1.08, 1.62), { outline: !1 }));
  }
  (e.sec.push((S) => {
    const f = S.time + S.seed,
      X = S.fury;
    for (const p of e.eyes) p.scale.y *= 0.61 + X * 0.19;
    ((R.scale.y = 0.63 + X * 0.8 + 0.032 * Math.sin(5 * f)),
      h.scale.set(1 + 0.16 * X, 1 + 0.034 * Math.sin(3 * f) + 0.18 * X, 1),
      (l.rotation.y = -0.52 + (0.33 - S.run * 0.21) * Math.sin(f * 2.6)));
  }),
    (n.quad = {
      ...t.QUAD_WOLF_KING,
      pitch: 0.79,
      bob: 0.82,
      rest: t.K({
        HX: -0.28,
        BX: 0.045,
        BY: -0.01,
        ERX: 0.24,
        SRX: 0.18,
        SLX: -0.36,
        LRX: 0.08,
        LLX: -0.08,
        X1: -0.39,
      }),
      dead: t.K({ HX: 0.27, HY: 0.22, ERX: 0.12, SLX: -0.81, LRX: 0.51, X1: -0.61 }, t.W_DEAD),
      idle(S, f, X) {
        const p = Math.max(0, Math.sin(X * 1.54)) ** 8;
        ((f[d.ERX] += 0.08 * Math.sin(4.9 * X) + 0.2 * (S.fury || 0)),
          (f[d.HX] += 0.1 * p),
          (f[d.HY] *= 0.55),
          (f[d.BF] += 0.06 * p));
      },
    }));
}
function pr(t, e, n) {
  const { part: o, passLock: a, sg: s, CI: d } = t,
    { head: u, torso: c, M: r } = e,
    h = xt(t, u, 0, -0.026);
  (ut(t, e, h, 'tu/coif', 5323568, () => {
    const p = [],
      L = s(13, 7, 9);
    for (let x = 0; x < L; x++) {
      const b = (x / (L - 1) - 0.5) * 3.22,
        w = Math.sin(b),
        M = Math.cos(b);
      p.push(
        a(
          [
            [0.363 * w, 0.215, 0.311 * M],
            [0.416 * w, 0.305, 0.24 * M],
            [0.276 * w, 0.413 + 0.035 * Math.sin(x * 7), 0.092 * M - 0.153],
            [0.065 * w - 0.044, 0.44, -0.38],
          ],
          0.203,
          0.116,
        ),
      );
    }
    for (const x of it)
      p.push(
        a(
          [
            [x * 0.31, 0.17, 0.11],
            [x * 0.434, 0.054, 0.046],
            [x * 0.421, -0.137, -0.06],
            [x * 0.502, -0.27, -0.365],
          ],
          0.199,
          0.112,
        ),
      );
    return p;
  }),
    ut(t, e, h, 'tu/queue', 4731179, () =>
      [-1, 0, 1].map((p) =>
        a(
          [
            [0, 0.422, -0.22],
            [p * 0.102, 0.509, -0.298],
            [p * 0.15 - 0.078, 0.48, -0.459],
            [p * 0.157 - 0.23, 0.259 - p * 0.16, -0.801],
          ],
          0.202,
          0.144,
        ),
      ),
    ),
    ut(t, e, u, 'tu/grey', 10387557, () =>
      it.flatMap((p) => [
        a(
          [
            [p * 0.34, 0.16, 0.161],
            [p * 0.43, 0.284, 0.113],
            [p * 0.311, 0.4, -0.141],
            [p * 0.09, 0.433, -0.38],
          ],
          0.078,
          0.051,
        ),
        a(
          [
            [p * 0.19, -0.16, 0.288],
            [p * 0.227, -0.257, 0.3],
            [p * 0.183, -0.352, 0.344],
            [p * 0.061, -0.47, 0.33],
          ],
          0.106,
          0.076,
        ),
      ]),
    ),
    u.add(
      t.ptRaw(
        o(t.ringG(0.419, 0.054, 5, 32), r.t(10040369), {
          pos: [0, 0.144, 0],
          rot: [Math.PI / 2 - 0.09, 0, 0],
          scale: [1, 0.95, 1],
          outline: !1,
        }),
        'twill',
        [5, 1],
        0.64,
      ),
    ),
    u.add(
      t.gl(
        o(t.ringG(0.112, 0.025, 5, 14), r.t(11763792), {
          pos: [0, 0.431, -0.267],
          rot: [0.58, 0.15, 0],
          outline: !1,
        }),
        0.81,
      ),
    ));
  const l = new W();
  (t.onSurf(l, -0.155, -0.03, 0.027),
    u.add(l),
    l.add(t.gl(o(t.ringG(0.09, 0.011, 4, 15), r.t(9791563), { scale: [1, 0.96, 1], outline: !1 }), 0.72)));
  for (const p of it)
    u.add(
      t.gl(
        o(t.ringG(0.059, 0.014, 4, 14), r.t(13410653), {
          pos: [p * 0.437, -0.121, 0.069],
          rot: [0.15, p * 0.44, 0],
          outline: !1,
        }),
        0.87,
      ),
    );
  const R = new W();
  (t.onSurf(R, 0.253, -0.045, 0.012, 0.61),
    u.add(R),
    R.add(o(t.capsule(0.013, 0.16, 5), r.t(8863019), { outline: !1 })),
    t.pt(c.children[0], 'leather', 2.25, 0.76),
    t.wCapelet(e, 7357745, { jag: 0.06, rB: 0.412, h: 0.194 }));
  const S = xt(t, c);
  S.name = 'pelt';
  for (const p of [0, 1])
    ut(t, e, S, 'tu/ruff/' + p, p ? 13018234 : 8475705, () => {
      const L = [],
        x = s(16, 7, 10);
      for (let b = 0; b < x; b++) {
        const w = (qs * (b + p * 0.5)) / x,
          M = Math.sin(w),
          E = Math.cos(w),
          Z = 0.07 * p;
        L.push(
          a(
            [
              [0.25 * M, 0.49, 0.2 * E],
              [0.38 * M, 0.436 + Z, 0.293 * E],
              [0.472 * M, 0.358 + Z, 0.34 * E],
              [
                (0.507 + 0.038 * p) * M,
                0.13 + Z * 2 + 0.057 * Math.cos(b * 8.3) + 0.15 * Math.max(0, E),
                0.37 * E - 0.042,
              ],
            ],
            0.209,
            0.139,
          ),
        );
      }
      return L;
    });
  eo(t, e, 0.094, 5847596, 11567704);
  const f = o(t.ringG(0.36, 0.057, 6, 24), r.t(11744551), {
    pos: [0, 0.107, 0],
    rot: [Math.PI / 2, 0.17, 0],
    scale: [1, 0.92, 1],
    outline: !1,
  });
  c.add(t.ptRaw(f, 'twill', [6, 1], 0.58));
  const X = o(t.cyl(0.068, 0.068, 0.024, 8), r.t(13409110), {
    pos: [0.097, 0.106, 0.374],
    rot: [Math.PI / 2, 0.097, 0.2],
    outline: !1,
  });
  c.add(t.gl(X, 0.82));
  for (const p of [e.elR, e.elL])
    (p.add(
      t.ptRaw(
        o(t.cyl(0.116, 0.106, 0.137, 9, !0), r.t(5518893), { pos: [0, -0.049, 0], outline: !1 }),
        'leather',
        [3, 1],
        0.8,
      ),
    ),
      p.add(
        t.gl(
          o(t.ringG(0.108, 0.017, 4, 12), r.t(12685650), {
            pos: [0, -0.11, 0],
            rot: [Math.PI / 2, 0, 0],
            outline: !1,
          }),
          0.76,
        ),
      ));
  (X1(t, e, 1, 0.235, 1.12, 10038565),
    X1(t, e, 1, 0.127, 1.56, 7349538),
    e.sec.push((p) => {
      const L = p.time + p.seed;
      ((h.rotation.x = 0.055 * Math.sin(L * 4.6) + p.fury * 0.18),
        S.scale.set(1 + 0.14 * p.fury, 1 + 0.033 * Math.sin(3.5 * L), 1 + 0.084 * p.fury));
    }),
    (n.passHeads = 2.25),
    (n.deadAxis = 'z'),
    (n.deadRot = -1.55),
    (n.deadKeys = t.K({ HX: 0.36, HY: 0.3, SRZ: 0.29, SLZ: 0.95, ERX: -0.69, LRX: -0.5, KR: 0.85 }, t.DEAD)),
    (n.rest = t.K({
      BY: -0.107,
      BX: 0.11,
      BYAW: -0.17,
      HY: 0.13,
      TX: 0.058,
      HX: -0.36,
      SRX: -0.34,
      ERX: -1.14,
      SRZ: 0.94,
      WR: -0.89,
      SLX: -0.74,
      SLZ: 0.94,
      ELX: -0.74,
      LRX: 0.19,
      KR: 0.3,
      LRZ: 0.83,
      LLX: -0.95,
      KL: 0.67,
      LLZ: 0.51,
    })),
    (n.preAct = (p, L) => {
      const x = p.time + p.seed;
      ((L[d.TY] += 0.091 * Math.sin(1.57 * x)),
        (L[d.SLZ] += 0.08 * Math.cos(1.57 * x)),
        (L[d.HZ] += 0.059 * Math.sin(0.955 * x)));
    }));
}
function Lr(t, e, n) {
  const { part: o, passLock: a, sg: s, CI: d } = t,
    { torso: u, head: c, M: r } = e;
  (t.pt(u.children[0], 'brocade', 2.8, 0.73, 14198371), t.ptRaw(e.skirt, 'lamellar', [5, 1], 0.81, 12550994));
  const h = xt(t, c);
  for (let f = 0; f < 2; f++)
    ut(t, e, h, 'bear/coif/' + f, f ? 4274232 : 2235940, () => {
      const X = [],
        p = s(12, 6, 8);
      for (let L = 0; L < p; L++) {
        const x = (L / (p - 1) - 0.5) * 4.26 + 0.04 * f,
          b = Math.sin(x),
          w = -Math.cos(x),
          M = 0.11 * f;
        X.push(
          a(
            [
              [0.3 * b, 0.05 + M, 0.31 * w],
              [0.426 * b, -0.028 + M, 0.397 * w],
              [0.483 * b, -0.17 + M, 0.471 * w],
              [b * (0.53 + 0.06 * Math.sin(L * 7)), M - 0.422 + 0.066 * Math.cos(L * 7.24), 0.55 * w - 0.062],
            ],
            0.243,
            0.17,
          ),
        );
      }
      return X;
    });
  (ut(t, e, c, 'bear/ridge', 4338737, () =>
    [-2, -1, 0, 1, 2].map((f) => {
      const X = f * 0.098,
        p = 0.42 - 0.029 * Math.abs(f);
      return a(
        [
          [X, 0.231, 0.217],
          [X, p - 0.07, 0.13],
          [X * 1.28 - 0.034, p, -0.034],
          [X * 1.12 + 0.046, p - 0.068, -0.327],
        ],
        0.185,
        0.128,
      );
    }),
  ),
    ut(t, e, c, 'bear/whiskers', 11903621, () =>
      it.flatMap((f) => [
        a(
          [
            [0.054 * f, 0.075, 0.402],
            [0.166 * f, 0.125, 0.361],
            [0.265 * f, 0.141, 0.303],
            [0.395 * f, 0.188, 0.245],
          ],
          0.069,
          0.065,
        ),
        a(
          [
            [0.12 * f, -0.135, 0.354],
            [0.269 * f, -0.188, 0.281],
            [0.388 * f, -0.197, 0.177],
            [0.489 * f, -0.359, 0.016],
          ],
          0.137,
          0.091,
        ),
      ]),
    ));
  const l = o(t.cyl(0.382, 0.412, 0.08, 30, !0), r.t(8409142), {
    pos: [0, 0.211, 0],
    scale: [1, 1, 0.98],
    outline: !1,
  });
  c.add(t.ptRaw(t.gl(l, 0.67), 'engrave', [5, 1], 0.82, 14330217));
  for (const f of it) {
    const X = Qs(t, e, f, 0.302, 9528385, 14856312),
      p = o(t.sph(0.063, 10, 7), r.t(14527081), {
        pos: [0, 0.22, 0],
        scale: [1.14, 0.81, 1.14],
        outline: !1,
      });
    X.add(t.gl(p, 0.83));
  }
  eo(t, e, 0.106, 5325117, 12616776);
  const R = xt(t, u, 0, 0.428, 0.074);
  for (let f = -4; f <= 4; f++) {
    const X = f * 0.346,
      p = Math.cos(X),
      L = Math.sin(X),
      x = f === 0 ? 0.107 : 0.086,
      b = r.t(f % 3 === 0 ? 14131290 : f % 2 ? 7351840 : 10043170),
      w = o(t.LV ? t.sph(x, 11, 7) : t.gem(x, 7, 2), b, {
        pos: [L * 0.437, -0.342 * p, 0.352 * p + 0.031],
        outline: !1,
      });
    R.add(t.ptRaw(t.gl(w, 0.81), 'wood', [2, 1], 0.67));
  }
  const S = xt(t, c, 0, 0.201, 0.401);
  ((S.name = 'circlet stone'),
    S.add(o(t.gem(0.041, 6, 2), t.basicHDR(1.8, 0.57, 0.12), { scale: [0.82, 1.29, 0.63], outline: !1 })),
    e.sec.push((f) => {
      const X = f.time + f.seed,
        p = f.run * Math.sin(f.runPh - 0.44);
      ((R.rotation.x = -0.17 - 0.09 * Math.sin(3.41 * X) - f.fury * 0.28),
        (R.rotation.z = 0.041 * Math.sin(1.7 * X) + 0.183 * p),
        h.scale.set(1 + 0.11 * f.fury, 1 + 0.06 * Math.sin(X * 2.3), 1 + 0.1 * f.run),
        S.scale.setScalar(1 + 1.22 * f.fury));
    }),
    (n.passHeads = 2.37),
    (n.deadKeys = t.K(
      { BX: 0.12, HY: -0.16, SRZ: 0.43, SLZ: 0.49, SRX: -0.8, SLX: -0.76, KR: 0.75, KL: 0.72 },
      t.DEAD,
    )),
    (n.rest = t.K({
      BY: -0.15,
      BX: 0.033,
      TX: -0.055,
      HX: -0.176,
      BYAW: 0.22,
      HY: -0.2,
      SLX: -0.74,
      ELX: -0.66,
      SLZ: 0.99,
      SRX: -0.67,
      ERX: -0.79,
      SRZ: 1.05,
      WR: 0.62,
      LRZ: 0.74,
      LLZ: 0.9,
      LRX: -0.66,
      KR: 0.65,
      LLX: 0.18,
      KL: 0.16,
    })),
    (n.waddle = 0.123),
    (n.stride = 0.62),
    (n.preAct = (f, X) => {
      const p = f.time + f.seed,
        L = f.run;
      ((X[d.BY] += Math.sin(p * 2.12) * 0.011 + (0.04 - 0.057 * Math.cos(f.runPh * 2)) * L),
        (X[d.BX] += 0.037 * Math.sin(p * 2.13 - 0.3)),
        (X[d.HX] += 0.042 * Math.sin(p * 1.76 + 1.2)),
        (X[d.TY] += 0.071 * Math.sin(p * 1.32)));
    }));
}
function Xr(t, e, n) {
  const { part: o, passLock: a, CI: s } = t,
    { head: d, M: u, torso: c } = e;
  (t.ptRaw(e.skirt, 'leather', [4, 1], 0.71),
    t.pt(c.children[0], 'fur', 3.8, 0.72),
    ut(t, e, d, 'tiger/stripes', 2956058, () =>
      it.flatMap((l) => [
        a(
          [
            [l * 0.066, 0.252, -0.304],
            [l * 0.081, 0.356, -0.15],
            [l * 0.117, 0.38, 0.026],
            [l * 0.082, 0.341, 0.224],
          ],
          0.085,
          0.049,
        ),
        a(
          [
            [l * 0.214, 0.135, -0.288],
            [l * 0.239, 0.299, -0.124],
            [l * 0.234, 0.326, 0.082],
            [l * 0.136, 0.26, 0.312],
          ],
          0.085,
          0.053,
        ),
        a(
          [
            [l * 0.32, 0.05, -0.215],
            [l * 0.386, 0.15, -0.052],
            [l * 0.345, 0.16, 0.179],
            [l * 0.187, 0.196, 0.317],
          ],
          0.091,
          0.04,
        ),
        a(
          [
            [l * 0.365, -0.015, -0.15],
            [l * 0.418, 0.025, 0.031],
            [l * 0.367, 0.068, 0.191],
            [l * 0.242, 0.039, 0.348],
          ],
          0.087,
          0.042,
        ),
      ]),
    ));
  const r = xt(t, d);
  ((r.name = 'cheek ruff'),
    ut(t, e, r, 'tiger/ruff', 15455924, () =>
      it.flatMap((l) => [
        a(
          [
            [l * 0.198, -0.06, 0.301],
            [l * 0.33, -0.098, 0.25],
            [l * 0.479, -0.075, 0.158],
            [l * 0.637, 0.044, -0.086],
          ],
          0.189,
          0.118,
        ),
        a(
          [
            [l * 0.183, -0.131, 0.309],
            [l * 0.311, -0.207, 0.237],
            [l * 0.414, -0.214, 0.146],
            [l * 0.58, -0.197, -0.077],
          ],
          0.186,
          0.131,
        ),
        a(
          [
            [l * 0.157, -0.186, 0.243],
            [l * 0.231, -0.292, 0.203],
            [l * 0.286, -0.336, 0.131],
            [l * 0.46, -0.407, -0.041],
          ],
          0.162,
          0.112,
        ),
      ]),
    ),
    ut(t, e, r, 'tiger/jaw', 4268827, () =>
      it.flatMap((l) => [
        a(
          [
            [l * 0.202, -0.102, 0.322],
            [l * 0.327, -0.156, 0.291],
            [l * 0.444, -0.131, 0.171],
            [l * 0.586, -0.02, 0.013],
          ],
          0.056,
          0.062,
        ),
        a(
          [
            [l * 0.257, -0.22, 0.236],
            [l * 0.328, -0.25, 0.231],
            [l * 0.383, -0.265, 0.157],
            [l * 0.46, -0.289, 0.071],
          ],
          0.066,
          0.063,
        ),
      ]),
    ),
    ut(t, e, d, 'tiger/brow', 16048829, () =>
      it.map((l) =>
        a(
          [
            [l * 0.051, 0.071, 0.388],
            [l * 0.139, 0.135, 0.375],
            [l * 0.247, 0.167, 0.296],
            [l * 0.338, 0.197, 0.202],
          ],
          0.096,
          0.061,
        ),
      ),
    ));
  for (const l of e.eyes) (l.rotateZ(0.38 * Math.sign(l.position.x)), (l.scale.x = 1.18));
  for (const l of it) {
    const R = Qs(t, e, l, l > 0 ? 0.243 : 0.191, 12218675, 15973222),
      S = o(t.coneG(0.055, 0.159, 6), u.t(15653294), {
        pos: [l * 0.128, 0.175, 0],
        rot: [0, 0, -l * 0.52],
        outline: !1,
      });
    (R.add(t.gl(S, 0.54)),
      d.add(
        o(t.coneG(0.034, 0.168, 8), u.t(16770233), {
          pos: [l * 0.107, -0.247, 0.435],
          rot: [Math.PI - 0.17, 0, l * 0.064],
          outline: !1,
        }),
      ));
  }
  (eo(t, e, 0.1, 4665637, 14128714), X1(t, e, -1, 0.179, 1.14, 8598571));
  const h = o(t.ringG(0.407, 0.043, 6, 26), u.t(8660517), {
    pos: [0, 0.081, 0],
    rot: [Math.PI / 2, 0.122, 0],
    scale: [1, 0.887, 1],
    outline: !1,
  });
  (c.add(t.ptRaw(h, 'twill', [5, 1], 0.77)),
    e.sec.push((l) => {
      const R = l.time + l.seed;
      (r.scale.set(1 + 0.115 * l.fury, 1 + 0.038 * Math.sin(4.5 * R), 1),
        (r.rotation.x = -0.084 * l.run - 0.291 * l.fury + 0.05 * Math.sin(R * 4)));
    }),
    (n.passHeads = 2.31),
    (n.deadAxis = 'z'),
    (n.deadKeys = t.K(
      { BYAW: -0.22, LRX: 0.21, KR: 0.37, LLX: -1.21, KL: 1.47, TX: 0.31, SLZ: 0.52, SRZ: 0.24 },
      t.DEAD,
    )),
    (n.rest = t.K({
      BY: -0.173,
      BX: 0.192,
      TX: 0.118,
      HX: -0.462,
      BYAW: -0.45,
      HY: 0.464,
      TY: 0.12,
      SLX: -0.58,
      SLZ: 1.12,
      ELX: -0.72,
      WL: 1.194,
      SRX: 0.083,
      ERX: -0.82,
      SRZ: 1.19,
      WR: -1.039,
      LRX: 0.11,
      KR: 0.28,
      LLX: -1.01,
      KL: 0.804,
      LRZ: 0.84,
      LLZ: 0.82,
    })),
    (n.preAct = (l, R) => {
      const S = l.time + l.seed,
        f = Math.sin(S * 2.65);
      ((R[s.TY] += 0.121 * f),
        (R[s.TX] += 0.036 * f),
        (R[s.SLZ] += 0.096 * Math.cos(S * 2.65)),
        (R[s.BY] -= 0.025 * Math.sin(S * 2.65)),
        (R[s.HY] -= 0.12 * f));
    }));
}
function Rr(t, e, n) {
  const { M: o, head: a, torso: s } = e,
    { part: d, passLock: u, CI: c } = t,
    r = d(t.cyl(0.414, 0.447, 0.106, 32, !0), o.t(8664869), {
      pos: [0, 0.181, 0],
      scale: [1, 0.97, 0.937],
      rot: [-0.073, 0, 0],
      outline: !1,
    });
  a.add(t.ptRaw(t.gl(r, 0.73), 'engrave', [7, 1], 0.87, 14658152));
  const h = t.geo('ldq/ox/diadem', () =>
    t.merged(
      it.flatMap((f) => [
        u(
          [
            [0, 0.16, 0.422],
            [0.136 * f, 0.195, 0.411],
            [0.255 * f, 0.226, 0.331],
            [0.4 * f, 0.361, 0.16],
          ],
          0.091,
          0.056,
        ),
        u(
          [
            [0, 0.214, 0.399],
            [0.055 * f, 0.276, 0.368],
            [0.116 * f, 0.316, 0.296],
            [0.188 * f, 0.429, 0.253],
          ],
          0.065,
          0.047,
        ),
      ]),
    ),
  );
  (a.add(t.gl(d(h, o.t(15051874), { outline: !1 }), 0.93)),
    a.add(
      t.gl(
        d(t.gem(0.077, 5, 2), o.t(12682319), { pos: [0, 0.209, 0.42], scale: [1, 1.46, 0.59], outline: !1 }),
        0.81,
      ),
    ));
  const l = xt(t, a, 0, 0.205, 0.468);
  l.add(d(t.gem(0.049, 5, 2), t.basicHDR(2.22, 0.35, 0.021), { scale: [0.84, 1.41, 0.61], outline: !1 }));
  const R = xt(t, a, 0, 0.097, -0.208);
  R.name = 'ember mane';
  for (const f of it) Js(t, e, f > 0 ? e.shL : e.shR, f, 0.303, [0.08 * f, 0.07, 0], -0.29 * f);
  for (let f = 0; f < 2; f++) {
    const X = t.geo('ldq/ox/flame/' + f, () => {
      const p = [],
        L = t.sg(10, 5, 7);
      for (let x = 0; x < L; x++) {
        const b = (2 * x) / (L - 1) - 1,
          w = 0.45 - 0.47 * b * b + 0.031 * Math.sin(x * 22.4);
        p.push(
          u(
            [
              [b * 0.36, 0.05, 0],
              [b * 0.45, w * 0.51, -0.165],
              [b * 0.561, w + 0.018, -0.28],
              [b * 0.715 - 0.124, w + 0.174 - 0.17 * f, -0.563 + 0.117 * f + 0.077 * Math.cos(x * 7)],
            ],
            0.189 - 0.082 * f,
            0.104,
          ),
        );
      }
      return t.tintBy(t.merged(p), (x, b, w) => {
        const M = t.ss(-0.018, -0.56, w);
        return [0.38 + M, 0.24 + M * M, 0.28 + M * M];
      });
    });
    R.add(
      d(X, f ? t.basicHDR(2.4, 0.78, 0.09) : t.basicHDR(1.38, 0.174, 0.042), {
        pos: [0, 0, 0.044 * f],
        outline: !1,
        cast: !1,
      }),
    );
  }
  t.ptRaw(e.skirt, 'lamellar', [6, 1], 0.79, 13864010);
  const S = d(t.ringG(0.466, 0.036, 6, 30), o.t(8660772), {
    pos: [0, 0.065, 0],
    rot: [Math.PI / 2, 0.102, 0],
    scale: [1, 0.857, 1],
    outline: !1,
  });
  (s.add(t.ptRaw(S, 'twill', [6, 1], 0.86)),
    e.sec.push((f) => {
      const X = f.time + f.seed,
        p = f.fury;
      (l.scale.setScalar(1 + p * (0.42 + 0.096 * Math.sin(9 * X))),
        R.scale.set(0.28 + 1.2 * p, 0.31 + p * (1.05 + 0.134 * Math.sin(X * 10)), 0.2 + p * 1.2),
        (R.rotation.y = 0.16 * Math.sin(X * 4.8) + 0.17 * f.run));
    }),
    (n.rest = t.K({ LRZ: 0.855, LLX: -0.827, LLZ: 0.523, KL: 0.749 }, n.rest)),
    (n.deadKeys = t.K(
      { SLZ: 1.24, SRZ: 1.18, SRX: 0.05, SLX: 0.05, ERX: -0.24, HY: -0.06, HX: 0.13 },
      t.DEAD,
    )),
    (n.preAct = (f, X) => {
      const p = f.time + f.seed;
      ((X[c.HX] += 0.059 * Math.sin(p * 1.85)),
        (X[c.SLZ] += 0.07 * Math.cos(p * 1.85)),
        (X[c.TX] += 0.029 * Math.sin(p * 1.85 + 0.34)));
    }));
}
const B = Math.PI,
  r0 = B * 2,
  wn = new X0(0, 1, 0),
  Zs = new X0(0, 0, 1),
  Ot = new X0(),
  tt = new X0(),
  j0 = new X0(),
  Bn = new X0(),
  zn = new Ue(),
  Sr = new Ue(),
  R1 = new to(),
  no = new ie(),
  j = (t, e, n) => {
    const o = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return o * o * (3 - 2 * o);
  },
  m0 = (t, e, n) => (t < e ? j(t, e, n) : 1 - j(e, t, n)),
  cn = { low: 0, mid: 1, high: 2 },
  dn = ['low', 'mid', 'high'];
let un = 2,
  m = 2;
function ta(t) {
  if (Object.hasOwn(cn, t)) {
    un = cn[t];
    return;
  }
  const e = +t;
  un = !(e > 0) || e >= 0.8 ? 2 : e >= 0.55 ? 1 : 0;
}
function ea() {
  return dn[un];
}
let oo = !1,
  Tt = !1;
function na(t) {
  oo = !!t;
}
function oa() {
  return oo;
}
function $e(t) {
  return ((Tt = t && typeof t.winter == 'boolean' ? t.winter : oo), Tt);
}
function F0(t) {
  return ((Tt = !1), (m = t && Object.hasOwn(cn, t.detail) ? cn[t.detail] : un), m);
}
const S1 = new Map();
function y(t, e) {
  m < 2 && (t += '@' + m);
  let n = S1.get(t);
  return (n || ((n = e()), S1.set(t, n)), n);
}
const _ = (t, e, n) => (m === 2 ? t : m === 1 ? (n ?? Math.max(e, Math.round(t * 0.6))) : e),
  k = (t, e = 18, n = 12) => (
    m === 1
      ? ((e = Math.max(6, Math.round(e * 0.5))), (n = Math.max(4, Math.round(n * 0.45))))
      : m === 0 && ((e = Math.max(5, Math.round(e * 0.36))), (n = Math.max(3, Math.round(n * 0.3)))),
    y(`sph|${t}|${e}|${n}`, () => new He(t, e, n))
  ),
  b0 = (t, e, n, o = 12, a = !1) => (
    (o = _(o, Math.max(5, Math.round(o * 0.42)), Math.max(6, Math.round(o * 0.65)))),
    y(`cyl|${t}|${e}|${n}|${o}|${a}`, () => new l0(t, e, n, o, 1, a))
  ),
  C0 = (t, e, n = 10) =>
    m < 2
      ? y(`cap|${t}|${e}|${n}`, () => (m ? x1(t, e, Math.max(6, Math.round(n * 0.7)), 1) : x1(t, e, 5, 0)))
      : y(`cap|${t}|${e}|${n}|4`, () => new Pi(t, e, 4, n)),
  f0 = (t, e, n) => y(`box|${t}|${e}|${n}`, () => new xn(t, e, n)),
  Xt = (t, e, n = 10) => (
    (n = _(n, Math.max(4, Math.round(n * 0.5)), Math.max(5, Math.round(n * 0.7)))),
    y(`cone|${t}|${e}|${n}`, () => new yt(t, e, n))
  ),
  K0 = (t, e, n = 8, o = 24, a = r0) => (
    (n = _(n, 3, 3)),
    (o = _(o, Math.max(6, Math.round(o * 0.4)), Math.max(8, Math.round(o * 0.55)))),
    y(`tor|${t}|${e}|${n}|${o}|${a}`, () => new G0(t, e, n, o, a))
  ),
  B0 = (t, e = 16, n = 0, o = r0) => (
    (e = _(e, Math.max(5, Math.round(e * 0.4)), Math.max(8, Math.round(e * 0.6)))),
    y(`circ|${t}|${e}|${n}|${o}`, () => new Ii(t, e, n, o))
  ),
  lt = (t, e, n, o, a, s, d, u, c, r, h) => new He(t, _(e, u, r), _(n, c, h), o, a, s, d);
function P0(t, e, n = 0, o = r0, a = !1) {
  const s = o >= r0 - 1e-6,
    d = s && !a,
    u = d ? e : e + 1,
    c = [],
    r = [],
    h = [],
    l = [];
  let R = 0;
  for (let X = 0; X < t.length; X++) {
    const [p, L] = t[X];
    X && (R += Math.hypot(p - t[X - 1][0], L - t[X - 1][1]));
    const x = c.length / 3;
    if (p <= 1e-6) {
      (c.push(0, L, 0), l.push((0.5 * o) / r0, R), h.push({ start: x, pole: !0 }));
      continue;
    }
    for (let b = 0; b < u; b++) {
      const w = n + (b / e) * o;
      (c.push(Math.sin(w) * p, L, Math.cos(w) * p), l.push(((b / e) * o) / r0, R));
    }
    h.push({ start: x, pole: !1 });
  }
  const S = (X, p) => (X.pole ? X.start : X.start + (d ? p % e : p));
  for (let X = 0; X < h.length - 1; X++) {
    const p = h[X],
      L = h[X + 1];
    if (!(p.pole && L.pole))
      for (let x = 0; x < e; x++) {
        const b = S(p, x),
          w = S(p, x + 1),
          M = S(L, x),
          E = S(L, x + 1);
        p.pole ? r.push(b, E, M) : L.pole ? r.push(b, w, M) : r.push(b, w, M, w, E, M);
      }
  }
  const f = new Lt();
  return (
    f.setAttribute('position', new O0(c, 3)),
    a && (f.setAttribute('uv', new O0(l, 2)), (f.userData.uvU = r0 * Math.max(...t.map((X) => X[0])))),
    f.setIndex(r),
    f.computeVertexNormals(),
    a && Se(f),
    f
  );
}
function Se(t) {
  const e = t.attributes.position,
    n = t.attributes.normal,
    o = new Map(),
    a = (s) => Math.round(s * 1e5);
  for (let s = 0; s < e.count; s++) {
    const d = a(e.getX(s)) + ',' + a(e.getY(s)) + ',' + a(e.getZ(s)),
      u = o.get(d);
    u ? u.push(s) : o.set(d, [s]);
  }
  for (const s of o.values()) {
    if (s.length < 2) continue;
    let d = 0,
      u = 0,
      c = 0;
    for (const h of s) ((d += n.getX(h)), (u += n.getY(h)), (c += n.getZ(h)));
    const r = Math.hypot(d, u, c) || 1;
    for (const h of s) n.setXYZ(h, d / r, u / r, c / r);
  }
  return ((n.needsUpdate = !0), t);
}
function x1(t, e, n, o) {
  const a = e / 2,
    s = o
      ? [
          [0, -a - t],
          [t * 0.72, -a - t * 0.7],
          [t, -a],
          [t, a],
          [t * 0.72, a + t * 0.7],
          [0, a + t],
        ]
      : [
          [0, -a - t * 0.8],
          [t, -a],
          [t, a],
          [0, a + t * 0.8],
        ];
  return P0(s, n);
}
const h0 = (t, e = 5, n = 1) =>
    y(`gem|${t}|${e}|${n}`, () =>
      P0(
        n === 1
          ? [
              [0, -t],
              [t, 0],
              [0, t],
            ]
          : [
              [0, -t],
              [t * 0.87, -t * 0.5],
              [t * 0.87, t * 0.5],
              [0, t],
            ],
        e,
      ),
    ),
  bt = (t, e, n = 10) =>
    y(`band|${t}|${e}|${n}`, () =>
      P0(
        [
          [t + e * 0.3, -e],
          [t + e, 0],
          [t + e * 0.3, e],
        ],
        n,
      ),
    ),
  v0 = (t, e, n, o, a = 10) =>
    m === 0
      ? bt(t, e, a)
          .clone()
          .rotateX(B / 2)
      : new G0(t, e, _(n, 3, 3), _(o, 8, Math.max(8, Math.round(o * 0.55)))),
  c0 = (t, e, n, o, a = 10) =>
    m === 0
      ? y(`ringBand|${t}|${e}|${a}`, () =>
          bt(t, e, a)
            .clone()
            .rotateX(B / 2),
        )
      : K0(t, e, n, o);
function g(t, e, n, o) {
  const a = t.clone();
  return (
    R1.set(n ? n[0] : 0, n ? n[1] : 0, n ? n[2] : 0),
    o === void 0 ? Bn.set(1, 1, 1) : typeof o == 'number' ? Bn.setScalar(o) : Bn.set(o[0], o[1], o[2]),
    a.applyMatrix4(no.compose(Ot.set(e ? e[0] : 0, e ? e[1] : 0, e ? e[2] : 0), zn.setFromEuler(R1), Bn)),
    a
  );
}
function K(t, e, n, o, a = 7) {
  a = _(a, Math.max(4, Math.round(a * 0.55)), Math.max(5, Math.round(a * 0.75)));
  const s = new yt(o, n, a, 1, m === 0);
  return (
    s.translate(0, n / 2, 0),
    s.applyQuaternion(zn.setFromUnitVectors(wn, tt.set(e[0], e[1], e[2]).normalize())),
    s.translate(t[0], t[1], t[2]),
    s
  );
}
function S0(t, e, n, o = 7, a = n) {
  (o > 4 && (o = _(o, Math.max(4, Math.round(o * 0.6)), Math.max(5, Math.round(o * 0.8)))),
    tt.set(e[0] - t[0], e[1] - t[1], e[2] - t[2]));
  const s = tt.length(),
    d = new l0(a, n, s, o);
  return (
    d.translate(0, s / 2, 0),
    d.applyQuaternion(zn.setFromUnitVectors(wn, tt.normalize())),
    d.translate(t[0], t[1], t[2]),
    d
  );
}
function H(t) {
  const e = t.every((n) => n.attributes.uv);
  return m === 2
    ? ln(
        t.map((n) => {
          if (
            (n.index && (n = n.toNonIndexed()),
            Object.keys(n.attributes).length === (e ? 3 : 2) && (!e || n.attributes.uv))
          )
            return n;
          const o = new Lt();
          return (
            o.setAttribute('position', n.attributes.position),
            o.setAttribute('normal', n.attributes.normal),
            e && o.setAttribute('uv', n.attributes.uv),
            o
          );
        }),
        !1,
      )
    : ln(
        t.map((n) => {
          const o = new Lt();
          return (
            o.setAttribute('position', n.attributes.position),
            o.setAttribute('normal', n.attributes.normal),
            e && o.setAttribute('uv', n.attributes.uv),
            o.setIndex(n.index ? n.index : [...Array(n.attributes.position.count).keys()]),
            o
          );
        }),
        !1,
      );
}
const de = 0.42,
  Bt = 0.92,
  st = 0.96,
  et = de,
  at = de * Bt,
  Rt = de * st,
  nt = new X0(),
  h1 = new X0(),
  tn = new X0();
function Kn(t) {
  const e = t.y / at,
    n = t.z / Rt,
    o = m0(-0.18, -1, e),
    a = m0(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.1 + 0.08 * a) * o), n > 0)) {
    const s = m0(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.19);
    ((t.z += 0.02 * s), (t.y -= 0.012 * s));
  }
  return (n < 0.2 && (t.z -= 0.035 * o * m0(0.2, -0.7, n)), t);
}
function Oe(t, e, n, o) {
  const a = Math.max(0, 1 - (t / et) ** 2 - (e / at) ** 2);
  return Kn(o.set(t, e, Rt * Math.sqrt(a) * (n ? -1 : 1)));
}
function sa(t, e, n) {
  const a = (s, d) => Math.max(-d * 0.995, Math.min(d * 0.995, s));
  if (
    (Oe(a(t + 0.004, et), e, n, h1),
    Oe(a(t - 0.004, et), e, n, tn),
    h1.sub(tn),
    Oe(t, a(e + 0.004, at), n, tn),
    Oe(t, a(e - 0.004, at), n, nt),
    tn.sub(nt),
    j0.crossVectors(h1, tn),
    n && j0.negate(),
    !(j0.lengthSq() > 1e-12) || 1 - (t / et) ** 2 - (e / at) ** 2 < 0.03)
  ) {
    const s = Math.max(0, 1 - (t / et) ** 2 - (e / at) ** 2),
      d = Rt * Math.sqrt(s) * (n ? -1 : 1);
    j0.set(t / (et * et), e / (at * at), d / (Rt * Rt));
  }
  return j0.normalize();
}
function gt(t, e, n = 0, o = !1) {
  Oe(t, e, o, nt);
  const a = nt.x,
    s = nt.y,
    d = nt.z;
  return (sa(t, e, o), [a + j0.x * n, s + j0.y * n, d + j0.z * n]);
}
function q0(t, e, n, o = 0, a = 0, s = et, d = at, u = Rt) {
  if (s === et && d === at && u === Rt) {
    const c = Math.max(-et * 0.99, Math.min(et * 0.99, e));
    (Oe(c, n, !1, nt),
      1 - (e / s) ** 2 - (n / d) ** 2 < 0.02 && (nt.z = Math.max(nt.z, u * Math.sqrt(0.02))));
    const r = nt.x,
      h = nt.y,
      l = nt.z;
    (sa(c, n, !1), t.position.set(r + j0.x * o, h + j0.y * o, l + j0.z * o));
  } else {
    const c = Math.max(0.02, 1 - (e / s) ** 2 - (n / d) ** 2),
      r = u * Math.sqrt(c);
    (j0.set(e / (s * s), n / (d * d), r / (u * u)).normalize(),
      t.position.set(e + j0.x * o, n + j0.y * o, r + j0.z * o));
  }
  return (t.quaternion.setFromUnitVectors(Zs, j0), a && t.quaternion.multiply(Sr.setFromAxisAngle(Zs, a)), t);
}
const fn = new Map();
function i0(t, e = 1) {
  const n = t + '|' + e;
  let o = fn.get(n);
  return (
    o ||
      ((o = new Ne({ color: t })),
      e < 1 && ((o.transparent = !0), (o.opacity = e), (o.depthWrite = !1)),
      fn.set(n, o)),
    o
  );
}
function $0(t, e, n, o = 1) {
  const a = `hdr|${t}|${e}|${n}|${o}`;
  let s = fn.get(a);
  return (
    s ||
      ((s = new Ne({ color: new St(t, e, n), toneMapped: !0 })),
      (s.userData.hdr = !0),
      o < 1 && ((s.transparent = !0), (s.opacity = o), (s.depthWrite = !1)),
      fn.set(a, s)),
    s
  );
}
const m1 = new Map();
function so(t, e = rn) {
  const n = t + '|' + e;
  let o = m1.get(n);
  return (o || ((o = Wn(t, e !== rn ? { side: e } : void 0)), m1.set(n, o)), o);
}
function In() {
  const t = [],
    e = new Map();
  return m < 2
    ? {
        list: t,
        t(n, o) {
          return so(n, o && o.side !== void 0 ? o.side : rn);
        },
      }
    : {
        list: t,
        t(n, o) {
          if (!o) {
            let s = e.get(n);
            return (s || ((s = Wn(n)), e.set(n, s), t.push(s)), s);
          }
          const a = Wn(n, o);
          return (t.push(a), a);
        },
      };
}
const t0 = (t) => ((t.userData.joint = !0), t),
  xr = 2824980,
  aa = new Map([
    [N, 0.02],
    [M0, 0.045],
    [Vs, 0.1],
  ]),
  u0 = (t, e) => ((t.userData.gloss = e), t),
  mr = (t) => t.userData.olTh ?? aa.get(t) ?? 0.02,
  wr = (t) => t.userData.gloss ?? t.material.userData.gloss ?? 0,
  Tn = (t, e) => {
    const [n, o] = Array.isArray(e) ? e : [e, e],
      a = t && t.userData.uvU;
    return [a ? Math.max(1, Math.round(n * a)) : n, o];
  },
  Gt = (t, e, n, o, a) => (
    (t.userData.pat = { name: e, scale: Tn(t.geometry, n), k: o, ...(a != null ? { accent: a } : {}) }),
    t
  ),
  Ve = (t, e = [6, 2]) => ((t.userData.hair = e), t),
  Y0 = (t, e, n, o, a) => (
    (t.userData.pat = { name: e, scale: n, k: o, ...(a != null ? { accent: a } : {}) }),
    t
  );
function Mr(t) {
  const e = t.userData,
    n = t.geometry;
  return !n || !n.attributes.uv
    ? null
    : e.hair
      ? { name: 'hair', scale: Tn(n, e.hair), k: 0.45 }
      : e.cloth
        ? { name: 'weave', scale: Tn(n, e.cloth), k: 0.2 }
        : null;
}
function hn(t) {
  const e = gs({ vertexColors: !0, ...t }, { role: 'char' }),
    n = gs({ vertexColors: !0, ...t }, { role: 'char' });
  return (n.emissive.setScalar(0.85), [e, n]);
}
const x0 = (() => {
    const [t, e] = hn(),
      [n, o] = hn({ side: _0 }),
      a = qi({ attr: 'olOff', vertexColors: !0 }),
      s = new Ne({ vertexColors: !0 }),
      d = new Ne({ vertexColors: !0, transparent: !0, depthWrite: !1 });
    return { toonF: t, toonFFlash: e, toonD: n, toonDFlash: o, outline: a, unlit: s, unlitT: d };
  })(),
  w1 = { uGhost: { value: 0.3 }, uGhostTint: { value: new St(9414358) } };
function be(t, e) {
  const n = t.onBeforeCompile,
    o = t.customProgramCacheKey();
  return (
    (t.onBeforeCompile = (a, s) => {
      (n.call(t, a, s),
        (a.uniforms.uGhost = w1.uGhost),
        (a.uniforms.uGhostTint = w1.uGhostTint),
        (a.fragmentShader =
          `uniform float uGhost;
uniform vec3 uGhostTint;
` +
          a.fragmentShader.replace(
            '#include <dithering_fragment>',
            `#include <dithering_fragment>
  vec2 gq = floor(gl_FragCoord.xy);
  vec2 gh = floor(gq * 0.5);
  float gb = fract(dot(gh, vec2(0.5, gh.y * 0.75))) * 0.25 + fract(dot(gq, vec2(0.5, gq.y * 0.75)));
  float grim = ${e ? '1.0 - abs(dot(normalize(normal), normalize(vViewPosition)))' : '0.0'};
  grim *= grim;
  if (gb >= uGhost + grim * 0.5) discard;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uGhostTint, 0.5) + uGhostTint * grim * 0.6;`,
          )));
    }),
    (t.customProgramCacheKey = () => o + '|chibi-ghost' + (e ? '-rim' : '')),
    t
  );
}
{
  const [t, e] = hn(),
    [n, o] = hn({ side: _0 });
  ((x0.ghostF = be(t, !0)),
    (x0.ghostFFlash = be(e, !0)),
    (x0.ghostD = be(n, !0)),
    (x0.ghostDFlash = be(o, !0)),
    (x0.ghostU = be(new Ne({ vertexColors: !0 }), !1)),
    (x0.ghostKept = be(new Ne({ color: 6976920 }), !1)));
}
for (const t of Object.values(x0)) {
  if (t === x0.ghostKept) continue;
  const e = t.onBeforeCompile,
    n = t.customProgramCacheKey();
  ((t.onBeforeCompile = (o, a) => {
    (e.call(t, o, a), sr(o));
  }),
    (t.customProgramCacheKey = () => n + '|two-joint'));
}
const ao = { toonF: x0.toonF, toonD: x0.toonD, unlit: x0.unlit, unlitT: x0.unlitT, outline: x0.outline };
ar(x0.toonF, x0.toonFFlash, x0.toonD, x0.toonDFlash, x0.unlit, x0.outline);
const br = new Map([
  [x0.toonF, x0.toonFFlash],
  [x0.toonD, x0.toonDFlash],
]);
function gr() {
  const t = new Lt(),
    e = (c, r) => new Q0(new Float32Array(3 * c).fill(r), c);
  (t.setAttribute('position', e(3, 0)),
    t.setAttribute('normal', e(3, 0)),
    t.setAttribute('color', e(3, 1)),
    t.setAttribute('olOff', e(3, 0)),
    t.setAttribute('skinWeight', e(4, 0)),
    t.setAttribute('skinIndex', new Q0(new Uint16Array(12), 4)),
    t.setIndex([0, 1, 2]));
  const n = new W();
  n.position.set(0, -300, 0);
  const o = new Ui();
  (n.add(o), n.updateMatrixWorld(!0));
  const a = new Ps([o]),
    s = t.clone().setAttribute('color', e(4, 1)),
    d = [x0.unlitT, x0.ghostF, x0.ghostFFlash, x0.ghostD, x0.ghostDFlash, x0.ghostU];
  for (const c of new Set([...lr(), ...d])) {
    const r = new Us(c === x0.unlitT ? s : t, c);
    ((r.frustumCulled = !1), n.add(r), r.bind(a));
  }
  const u = new $i(t, x0.ghostKept);
  return ((u.frustumCulled = !1), n.add(u), n);
}
class io extends Us {
  add(...e) {
    for (const n of e)
      n &&
        n.isMesh &&
        !n.isSkinnedMesh &&
        n.geometry === this.geometry &&
        (Object.setPrototypeOf(n, io.prototype),
        (n.isSkinnedMesh = !0),
        (n.type = 'SkinnedMesh'),
        (n.bindMode = this.bindMode),
        (n.bindMatrix = new ie()),
        (n.bindMatrixInverse = new ie()),
        (n.boundingBox = null),
        (n.skeleton = this.skeleton),
        (n.boundingSphere = this.boundingSphere ? this.boundingSphere.clone() : null),
        (n.frustumCulled = this.frustumCulled));
    return super.add(...e);
  }
}
const Hn = new Map(),
  ia = 2,
  yr = '|v15',
  En = Math.max(0, (ia - 2) / 0.7),
  Br = new ie(),
  Ge = new ie(),
  Ys = new zs(),
  Hs = new zs(),
  Me = new St(),
  on = new X0(),
  en = new X0(),
  nn = new X0();
function* ra(t, e) {
  let n = 0,
    o = 0;
  for (const M of t) {
    const E = M.mesh.geometry,
      Z = M.dbl ? 2 : 1;
    ((n += E.attributes.position.count * Z),
      (o += (E.index ? E.index.count : E.attributes.position.count) * Z));
  }
  const a = new Float32Array(n * 3),
    s = e === 'toonF' || e === 'toonD',
    d = s ? new Float32Array(n * 3) : null,
    u = e === 'unlitT' ? 4 : 3,
    c = new Float32Array(n * u),
    r = s ? new Float32Array(n) : null,
    h = s ? new Float32Array(n * 2) : null,
    l = s ? new Float32Array(n * 2) : null,
    R = e === 'outline' ? new Float32Array(n * 3) : null,
    S = new Uint16Array(n * 4),
    f = new Float32Array(n * 4),
    X = n > 65535 ? new Uint32Array(o) : new Uint16Array(o);
  let p = 0,
    L = 0;
  const x = (M, E) => {
    const Z = M.mesh.geometry,
      A = Z.attributes.position,
      G = Z.attributes.normal,
      F = A.count;
    (Ge.copy(M.rel), Ys.getNormalMatrix(Ge), Hs.setFromMatrix4(Ge));
    const D = Ge.determinant() < 0 !== E,
      $ = E ? -1 : 1;
    c && Me.copy(M.color);
    const o0 = Z.attributes.vcol || null,
      U = (R && Z.attributes.olK) || null,
      v = (R && Z.attributes.olN) || G,
      C = M.blendBone !== void 0 ? M.mesh.userData.blend : null;
    for (let O = 0; O < F; O++) {
      const I = p + O;
      if (
        (on.fromBufferAttribute(A, O).applyMatrix4(Ge),
        (a[I * 3] = on.x),
        (a[I * 3 + 1] = on.y),
        (a[I * 3 + 2] = on.z),
        d &&
          (G ? en.fromBufferAttribute(G, O).applyMatrix3(Ys).normalize() : en.set(0, 1, 0),
          (d[I * 3] = en.x * $),
          (d[I * 3 + 1] = en.y * $),
          (d[I * 3 + 2] = en.z * $)),
        R &&
          (v
            ? nn
                .fromBufferAttribute(v, O)
                .normalize()
                .multiplyScalar(M.th * (U ? U.getX(O) : 1))
                .applyMatrix3(Hs)
            : nn.set(0, 0, 0),
          (R[I * 3] = nn.x),
          (R[I * 3 + 1] = nn.y),
          (R[I * 3 + 2] = nn.z)),
        c)
      )
        if (o0) {
          const q = o0.itemSize;
          ((c[I * u] = Me.r * o0.array[O * q]),
            (c[I * u + 1] = Me.g * o0.array[O * q + 1]),
            (c[I * u + 2] = Me.b * o0.array[O * q + 2]),
            u === 4 && (c[I * u + 3] = M.alpha * (q === 4 ? o0.array[O * q + 3] : 1)));
        } else
          ((c[I * u] = Me.r),
            (c[I * u + 1] = Me.g),
            (c[I * u + 2] = Me.b),
            u === 4 && (c[I * u + 3] = M.alpha));
      r && (r[I] = M.gloss);
      const e0 = C ? Math.min(1, Math.max(0, C.fn(A.getX(O), A.getY(O), A.getZ(O)))) : 0;
      e0 > 0
        ? ((S[I * 4] = M.bone), (f[I * 4] = 1 - e0), (S[I * 4 + 1] = M.blendBone), (f[I * 4 + 1] = e0))
        : ((S[I * 4] = M.bone), (f[I * 4] = 1));
    }
    if (Z.index) {
      const O = Z.index.array;
      for (let I = 0; I < O.length; I += 3)
        ((X[L + I] = O[I] + p),
          (X[L + I + 1] = O[D ? I + 2 : I + 1] + p),
          (X[L + I + 2] = O[D ? I + 1 : I + 2] + p));
      L += O.length;
    } else {
      for (let O = 0; O < F; O += 3)
        ((X[L + O] = p + O),
          (X[L + O + 1] = p + (D ? O + 2 : O + 1)),
          (X[L + O + 2] = p + (D ? O + 1 : O + 2)));
      L += F;
    }
    (h && nr(h, l, p, Z, M.pat), (p += F));
  };
  let b = 4096;
  for (const M of t) (p >= b && ((b = p + 4096), yield), x(M, !1), M.dbl && x(M, !0));
  const w = new Lt();
  return (
    w.setAttribute('position', new Q0(a, 3)),
    d && w.setAttribute('normal', new Q0(d, 3)),
    c && w.setAttribute('color', new Q0(c, u)),
    R && w.setAttribute('olOff', new Q0(R, 3)),
    r && w.setAttribute('gloss', new Q0(r, 1)),
    h && (w.setAttribute('patUv', new Q0(h, 2)), w.setAttribute('pat', new Q0(l, 2))),
    w.setAttribute('skinIndex', new zi(S, 4)),
    w.setAttribute('skinWeight', new Q0(f, 4)),
    w.setIndex(new Q0(X, 1)),
    w.computeBoundingSphere(),
    w
  );
}
function la(t) {
  return !t || Array.isArray(t) || t.visible === !1
    ? null
    : t.isMeshToonMaterial
      ? t.transparent || t.map || t.vertexColors
        ? null
        : t.side === _0
          ? 'toonD'
          : t.side === rn
            ? 'toonF'
            : null
      : t.isMeshBasicMaterial && !t.map && !t.vertexColors && t.side === rn
        ? t.transparent
          ? 'unlitT'
          : 'unlit'
        : null;
}
function ca(t, e, n) {
  return n === 2
    ? t
    : t === 'toonF' || t === 'toonD'
      ? 'toonF'
      : t === 'unlit'
        ? n === 1 || e.userData.hdr
          ? 'unlit'
          : 'toonF'
        : null;
}
function* da(t, e) {
  const n = t.root,
    o = e.lv;
  n.updateMatrixWorld(!0);
  const a = e.outline !== !1,
    s = [],
    d = [],
    u = [],
    c = new Map(),
    r = (L) => {
      let x = L.parent;
      for (; x && x !== n && !x.userData.joint;) x = x.parent;
      return x && x !== n ? x : o < 2 ? t.inner : n;
    },
    h = (L) => {
      for (const x of L.children.slice()) {
        if (x.isMesh) {
          if (x.userData.isOutline) continue;
          const b = x.userData.keep && o === 2 ? null : la(x.material),
            w = b && ca(b, x.material, o);
          if (w) {
            const M = r(x);
            c.has(M) || (c.set(M, u.length), u.push(M));
            const E = x.children.find((G) => G.isMesh && G.userData.isOutline),
              Z = { mesh: x, kind: w, dbl: o < 2 && b === 'toonD', bone: c.get(M), boneObj: M, ol: E },
              A = x.userData.blend;
            (A &&
              A.joint &&
              A.joint.userData.joint &&
              A.joint !== M &&
              (c.has(A.joint) || (c.set(A.joint, u.length), u.push(A.joint)), (Z.blendBone = c.get(A.joint))),
              s.push(Z));
          } else if (b && o < 2) s.push({ mesh: x, drop: !0 });
          else if ((d.push(x), !a)) for (const M of x.children.slice()) M.userData.isOutline && x.remove(M);
        }
        h(x);
      }
    };
  h(n);
  const l = e.key ? e.key + (o === 2 ? '' : '@' + dn[o]) + (a ? '' : '|noOL') + yr : null;
  let R = l && Hn.get(l);
  if (R) R.nBones !== u.length && console.warn('chibi bake: cache/structure mismatch for', l);
  else {
    const L = { toonF: [], toonD: [], unlit: [], unlitT: [], outline: [] },
      x = n.matrixWorld.clone().invert();
    for (const Z of s)
      Z.drop ||
        ((Z.rel = new ie().multiplyMatrices(x, Z.mesh.matrixWorld)),
        (Z.color = Z.mesh.material.color),
        (Z.gloss = wr(Z.mesh)),
        (Z.pat = Qi(Z.mesh) || Mr(Z.mesh)),
        (Z.alpha = Z.mesh.material.transparent ? Z.mesh.material.opacity : 1),
        L[Z.kind].push(Z),
        a &&
          Z.ol &&
          L.outline.push({
            ...Z,
            dbl: !1,
            th: mr(Z.ol.material) * (Z.mesh.userData.olK ?? 1) * e.lineWeight,
          }));
    const b = {};
    for (const Z in L) L[Z].length && (b[Z] = yield* ra(L[Z], Z));
    {
      const Z = ['toonF', 'toonD'].map((A) => b[A]).filter(Boolean);
      for (const A of Z) yield* tr(A, { bones: null, others: Z.filter((G) => G !== A), radius: 0.11 });
    }
    for (const Z of Object.values(b)) yield* er(Z);
    const w = globalThis.__CHIBI_ITEMS;
    if (w) {
      for (const Z of s)
        if (!Z.drop) {
          const A = Z.mesh.geometry;
          w.push({
            key: l,
            kind: Z.kind,
            tris: ((A.index ? A.index.count : A.attributes.position.count) / 3) * (Z.dbl ? 2 : 1),
            type: A.type,
            params: A.parameters ? JSON.stringify(A.parameters).slice(0, 80) : '',
            color: '#' + Z.mesh.material.color.getHexString(),
          });
        }
    }
    let M = 0;
    for (const Z in b) Z !== 'outline' && (M += b[Z].index.count / 3);
    const E = u.map((Z) => new ie().multiplyMatrices(x, Z.matrixWorld).invert());
    ((R = { geos: b, nBones: u.length, tris: M, olTris: b.outline ? b.outline.index.count / 3 : 0, inv: E }),
      l && !Hn.has(l) && Hn.set(l, R));
  }
  if (e.prepareGeometry) return;
  for (const L of s) {
    const x = L.mesh;
    for (const b of x.children.slice()) b.userData.isOutline || x.parent.attach(b);
    x.removeFromParent();
  }
  const S = new Ps(
      u,
      R.inv.map((L) => L.clone()),
    ),
    f = o < 2 || (e.crowd && !d.length && !c.has(n)),
    X = [],
    p = new ie();
  for (const L of ['toonF', 'toonD', 'unlit', 'unlitT', 'outline']) {
    const x = R.geos[L];
    if (!x) continue;
    const b = new io(x, ao[L]);
    (b.bind(S, p),
      f &&
        ((b.bindMode = Ni),
        (b.matrixAutoUpdate = !1),
        (b.updateMatrixWorld = R0.prototype.updateMatrixWorld)),
      (b.boundingSphere = e.sphere.clone()),
      (b.castShadow = L === 'toonF' || L === 'toonD'),
      b.castShadow && (b.customDepthMaterial = ir),
      L === 'outline' && (b.userData.isOutline = !0),
      (b.userData.chibiKind = L),
      n.add(b),
      X.push(b),
      f && ((b.userData.crowdRig = R), js.add(b)));
  }
  return { skeleton: S, meshes: X, kept: d, bones: u, info: R, localRig: f };
}
function _n(t, e) {
  for (const n of t.children.slice()) (_n(n, e), !n.children.length && !n.isMesh && !e.has(n) && t.remove(n));
}
const Pn = [
    'BY',
    'BX',
    'BYAW',
    'BZ',
    'BF',
    'TX',
    'TY',
    'TZ',
    'HX',
    'HY',
    'HZ',
    'SRX',
    'SRY',
    'SRZ',
    'ERX',
    'SLX',
    'SLY',
    'SLZ',
    'ELX',
    'LRX',
    'LRZ',
    'KR',
    'LLX',
    'LLZ',
    'KL',
    'WR',
    'WL',
    'X1',
  ],
  re = Pn.length,
  ro = {};
Pn.forEach((t, e) => {
  ro[t] = e;
});
const [
  Yt,
  Et,
  ue,
  Zt,
  Un,
  ge,
  zt,
  _t,
  Pt,
  wt,
  Ut,
  V0,
  $n,
  $t,
  ct,
  rt,
  Vn,
  It,
  mt,
  Qt,
  jn,
  fe,
  te,
  qn,
  he,
  Jn,
  lo,
  Ee,
] = Pn.map((t, e) => e);
function Y(t, e) {
  const n = e ? Float32Array.from(e) : new Float32Array(re).fill(NaN);
  for (const o in t) n[ro[o]] = t[o];
  return n;
}
const ua = [
    [V0, rt],
    [$n, Vn],
    [$t, It],
    [ct, mt],
    [Qt, te],
    [jn, qn],
    [fe, he],
    [Jn, lo],
  ],
  fa = [ue, Zt, zt, _t, wt, Ut];
function J0(t) {
  const e = Float32Array.from(t);
  for (const [n, o] of ua) ((e[n] = t[o]), (e[o] = t[n]));
  for (const n of fa) e[n] = -t[n];
  return e;
}
function ha(t, e) {
  for (let n = 0; n < re; n++) {
    const o = e[n];
    o === o && (t[n] = o);
  }
}
function A0(t, e, n, o, a) {
  if (!(a <= 0))
    for (let s = 0; s < re; s++) {
      let d = e[s],
        u = n[s];
      const c = d !== d,
        r = u !== u;
      (c && r) || (c && (d = t[s]), r && (u = t[s]), (t[s] += (d + (u - d) * o - t[s]) * a));
    }
}
const vt = Y({
    BX: 0.14,
    BY: -0.08,
    BF: 0.04,
    SRX: -1.5,
    SLX: -1.5,
    SRZ: -0.16,
    SLZ: -0.16,
    SRY: 0,
    SLY: 0,
    ERX: -0.06,
    ELX: -0.06,
    LRZ: 0.36,
    LLZ: 0.36,
    LRX: -0.38,
    LLX: -0.38,
    KR: 0.55,
    KL: 0.55,
    HX: -0.16,
    TX: 0,
    TY: 0,
  }),
  se = Y({
    SRX: -2.6,
    SRZ: 0.62,
    ERX: -0.12,
    SLX: 0.25,
    SLZ: 0.5,
    ELX: -0.35,
    HX: -0.5,
    BX: -0.12,
    TX: -0.05,
    TY: 0.12,
    LRZ: 0.14,
    LLZ: 0.14,
    BY: 0.02,
  }),
  ae = Y({
    SRX: -1.05,
    SRZ: -0.12,
    ERX: -0.04,
    SLX: 0.45,
    SLZ: 0.55,
    ELX: -0.3,
    HX: -0.12,
    BX: 0.42,
    TX: 0.1,
    TY: 0.25,
    BY: -0.13,
    LRX: -0.45,
    LLX: -0.45,
    KR: 0.65,
    KL: 0.65,
    LRZ: 0.3,
    LLZ: 0.3,
  }),
  U0 = Y({
    SRZ: 1.45,
    SLZ: 1.45,
    SRX: 0,
    SLX: 0,
    ERX: -0.05,
    ELX: -0.05,
    BX: 0.06,
    LRZ: 0.14,
    LLZ: 0.14,
    HX: 0,
    HY: 0,
    TY: 0,
  }),
  M1 = Y({
    BX: -0.3,
    BF: -0.1,
    BY: -0.03,
    HX: -0.32,
    TX: -0.14,
    SRZ: 0.6,
    SLZ: 0.6,
    SRX: -0.45,
    SLX: -0.45,
    ERX: -0.9,
    ELX: -0.9,
    LRX: -0.25,
    LLX: 0.25,
    KR: 0.25,
    KL: 0.25,
  }),
  pn = Y({
    BX: 0.55,
    BY: -0.1,
    BF: 0.1,
    HX: -0.45,
    TX: 0.1,
    SRX: 1.05,
    SLX: 1.05,
    SRZ: 0.38,
    SLZ: 0.38,
    ERX: -0.15,
    ELX: -0.15,
    LRX: -0.8,
    KR: 0.7,
    LLX: 0.85,
    KL: 0.35,
  }),
  pe = Y({
    BY: 0,
    BX: 0,
    BYAW: 0,
    BZ: 0,
    BF: 0,
    TX: 0,
    TY: 0,
    TZ: 0,
    HX: 0.42,
    HY: 0.3,
    HZ: 0,
    SRX: 0.4,
    SLX: 0.4,
    SRZ: 1.1,
    SLZ: 1.1,
    SRY: 0,
    SLY: 0,
    ERX: -0.35,
    ELX: -0.25,
    LRX: 0.5,
    LLX: 0.42,
    LRZ: 0.16,
    LLZ: 0.2,
    KR: 0.15,
    KL: 0.25,
  }),
  Fn = Y({
    BY: -0.04,
    BX: -0.05,
    TY: -0.5,
    HY: 0.42,
    SRX: 0.5,
    SRZ: 0.28,
    ERX: -1.95,
    SLX: -1.05,
    SLZ: 0.05,
    ELX: -1.25,
    LRX: 0.35,
    LLX: -0.35,
    KR: 0.3,
    KL: 0.2,
    SRY: 0,
    SLY: 0,
  }),
  Dn = Y({
    BY: -0.08,
    BX: 0.26,
    BF: 0.2,
    TY: 0.6,
    HY: -0.5,
    HX: -0.1,
    SRX: -1.62,
    SRZ: -0.05,
    ERX: -0.04,
    SLX: 0.4,
    SLZ: 0.22,
    ELX: -1.85,
    LRX: 0.5,
    LLX: -0.55,
    KR: 0.1,
    KL: 0.35,
  }),
  pa = Y({
    SRX: -2.7,
    SRZ: 0.4,
    ERX: -0.6,
    WR: -0.5,
    TY: -0.5,
    BX: -0.1,
    HY: 0.4,
    SLX: -0.5,
    SLZ: 0.4,
    ELX: -0.8,
    LRX: 0.3,
    LLX: -0.3,
  }),
  La = Y({
    SRX: -0.85,
    SRZ: -0.2,
    ERX: -0.1,
    WR: 2.3,
    TY: 0.55,
    BX: 0.25,
    BF: 0.12,
    HY: -0.4,
    SLX: 0.4,
    SLZ: 0.35,
    LRX: 0.45,
    LLX: -0.5,
    KL: 0.3,
    BY: -0.05,
  }),
  Xa = Y({
    SRX: -1.4,
    SRZ: -0.7,
    ERX: -1.3,
    WR: 1.6,
    TY: -0.75,
    HY: 0.5,
    BX: 0.05,
    LRX: 0.25,
    LLX: -0.25,
    SLX: 0.3,
    SLZ: 0.5,
  }),
  Ra = Y({
    SRX: -1.45,
    SRZ: 1.2,
    ERX: -0.1,
    WR: 1.6,
    TY: 0.55,
    HY: -0.3,
    BX: 0.15,
    BF: 0.08,
    LRX: 0.4,
    LLX: -0.4,
    SLX: 0.3,
    SLZ: 0.6,
  }),
  b1 = Y({
    SLX: -1.55,
    SLZ: 0,
    ELX: -0.02,
    WL: 0,
    SRX: -1.45,
    SRZ: -0.45,
    ERX: -2.05,
    TY: -0.85,
    HY: 0.75,
    BX: 0.02,
    LRX: 0.3,
    LLX: -0.3,
    LRZ: 0.22,
    LLZ: 0.22,
    X1: 1,
  }),
  g1 = Y({
    SLX: -1.55,
    SLZ: 0,
    ELX: -0.02,
    WL: 0,
    SRX: -1,
    SRZ: 0.75,
    ERX: -1,
    TY: -0.85,
    HY: 0.75,
    BX: -0.05,
    LRX: 0.3,
    LLX: -0.3,
    LRZ: 0.22,
    LLZ: 0.22,
    X1: 0,
  }),
  co = Y({
    SRX: -2.5,
    SRZ: 0.55,
    ERX: -0.5,
    WR: -0.7,
    SLX: -2.2,
    SLZ: 0.1,
    ELX: -0.9,
    TY: -0.6,
    HY: 0.4,
    BX: -0.12,
    LRX: 0.3,
    LLX: -0.3,
  }),
  uo = Y({
    SRX: -0.8,
    SRZ: -0.25,
    ERX: -0.05,
    WR: 2.2,
    SLX: -0.7,
    SLZ: 0.05,
    ELX: -0.4,
    TY: 0.6,
    HY: -0.4,
    BX: 0.3,
    BF: 0.15,
    BY: -0.07,
    LRX: 0.45,
    LLX: -0.5,
    KL: 0.35,
  }),
  Qn = Y({
    SRX: -1.35,
    SRZ: -0.7,
    ERX: -1.2,
    WR: 1.55,
    TY: -0.8,
    HY: 0.5,
    SLX: -0.4,
    SLZ: 0.5,
    LRX: 0.3,
    LLX: -0.3,
  }),
  t1 = Y({
    SRX: -1.45,
    SRZ: 1.25,
    ERX: -0.08,
    WR: 1.55,
    TY: 0.6,
    HY: -0.3,
    SLX: 0.3,
    SLZ: 0.7,
    BX: 0.15,
    BF: 0.1,
    LRX: 0.4,
    LLX: -0.4,
  }),
  Sa = Y({
    SRX: -2.95,
    SRZ: 0.05,
    ERX: -0.35,
    WR: -0.85,
    SLX: -2.85,
    SLZ: -0.05,
    ELX: -0.6,
    HX: -0.35,
    BX: -0.2,
    TX: -0.06,
    LRZ: 0.2,
    LLZ: 0.2,
    BY: 0.02,
  }),
  xa = Y({
    SRX: -1,
    SRZ: -0.05,
    ERX: -0.02,
    WR: 2.05,
    SLX: -0.95,
    SLZ: -0.3,
    ELX: -0.25,
    HX: -0.05,
    BX: 0.45,
    TX: 0.12,
    BY: -0.15,
    LRX: -0.45,
    LLX: -0.45,
    KR: 0.65,
    KL: 0.65,
    LRZ: 0.32,
    LLZ: 0.32,
  }),
  y1 = Y({
    SRX: 0.35,
    SRZ: 0.25,
    ERX: -1.7,
    WR: 1.57,
    TY: -0.45,
    HY: 0.4,
    SLX: -0.7,
    SLZ: 0.2,
    ELX: -1,
    LRX: 0.3,
    LLX: -0.3,
    BY: -0.04,
  }),
  B1 = Y({
    SRX: -1.5,
    SRZ: 0,
    ERX: -0.05,
    WR: 1.57,
    TY: 0.5,
    HY: -0.4,
    SLX: 0.3,
    SLZ: 0.3,
    ELX: -0.5,
    BX: 0.2,
    BF: 0.16,
    LRX: 0.5,
    LLX: -0.55,
    KL: 0.3,
    BY: -0.06,
  }),
  Ln = Y({ SRX: -2.5, SRZ: 0.3, ERX: -0.5, WR: -0.4, TY: -0.4, HY: 0.3, BX: -0.08 }),
  Xn = Y({ SRX: -1, SRZ: -0.1, ERX: -0.1, WR: 1.9, TY: 0.4, HY: -0.3, BX: 0.22, BF: 0.08 }),
  W0 = {
    palm: { atk: [Fn, Dn], atk2: [J0(Fn), J0(Dn)], cast: vt, castUp: [se, ae], spin: U0 },
    sabre: {
      atk: [pa, La],
      atk2: [Xa, Ra],
      cast: Y({ WR: 1.4 }, vt),
      castUp: [Y({ WR: 0.15 }, se), Y({ WR: 1.9 }, ae)],
      spin: Y({ WR: 1.57 }, U0),
    },
    bow: { atk: [b1, g1], atk2: [b1, g1], cast: vt, castUp: [se, ae], spin: U0 },
    blade: {
      atk: [co, uo],
      atk2: [Qn, t1],
      cast: Y({ WR: 1.3 }, vt),
      castUp: [Sa, xa],
      spin: Y({ WR: 1.57 }, U0),
    },
    spear: {
      atk: [y1, B1],
      atk2: [y1, B1],
      cast: Y({ WR: 1 }, vt),
      castUp: [Y({ WR: 0 }, se), Y({ WR: 1.7 }, ae)],
      spin: Y({ WR: 1.57 }, U0),
    },
    staff: {
      atk: [Ln, Xn],
      atk2: [Ln, Xn],
      cast: Y({ WR: 0.9 }, vt),
      castUp: [Y({ WR: 0 }, se), Y({ WR: 1.8 }, ae)],
      spin: Y({ WR: 1.57 }, U0),
    },
  };
W0.tray = { ...W0.palm, atk: W0.palm.atk2, cast: Y({ SRX: -0.9 }, vt) };
function Er(t, e, n, o) {
  const a = Math.min(0.215, 0.102 * t.lean),
    s = (2 * n * n - 1) * t.bob;
  ((e[Yt] = -0.026 + 0.029 * s),
    (e[Et] = 0.22 * a),
    (e[ge] = 0.78 * a - 0.014 * s),
    (e[Pt] = -0.76 * a + 0.01 * s),
    (e[ue] = -0.105 * n),
    (e[zt] = 0.2 * e[zt] + 0.19 * n),
    (e[wt] = -e[zt] - e[ue]),
    (e[Zt] = 0.026 * o),
    (e[_t] = 0.25 * e[_t] - 0.015 * o),
    (e[Ut] = 0.3 * e[Ut] - 0.011 * o));
  const d = t.stride * n,
    u = Math.max(0, -o),
    c = Math.max(0, o);
  ((e[jn] = e[qn] = t.footSpread),
    (e[Qt] = d - 0.14 - 0.39 * u),
    (e[te] = -d - 0.14 - 0.39 * c),
    (e[fe] = 0.17 + 1.08 * u + 0.1 * c),
    (e[he] = 0.17 + 1.08 * c + 0.1 * u));
}
function fo(t, e) {
  ((t.walks = t.stride > 0),
    e.fill(0),
    (e[$t] = e[It] = 0.17),
    (e[ct] = e[mt] = -0.22),
    (e[jn] = e[qn] = 0.03),
    ha(e, t.rest));
  const n = t.time + t.seed,
    o = Math.sin(n * 2.2);
  if (
    ((e[Yt] += o * 0.01),
    (e[ge] += o * 0.022),
    (e[Pt] -= o * 0.018),
    (e[wt] += Math.sin(n * 0.47) * 0.1),
    (e[Ut] += Math.sin(n * 0.71) * 0.035),
    t.holdR || ((e[$t] += 0.035 * Math.sin(n * 1.3)), (e[V0] += 0.05 * Math.sin(n * 1.1))),
    t.holdL || ((e[It] += 0.035 * Math.sin(n * 1.3 + 1)), (e[rt] += 0.05 * Math.sin(n * 1.1 + 2))),
    t.nod && (e[Pt] += Math.sin(n * 1.3) * 0.1 + 0.03),
    t.base === 'run')
  ) {
    const a = Math.sin(t.runPh),
      s = Math.cos(t.runPh);
    (t.walks
      ? Er(t, e, a, s)
      : ((e[Yt] += (Math.abs(a) * 0.06 - 0.03) * t.bob), (e[ue] += a * 0.12), (e[wt] = -a * 0.1)),
      t.waddle && ((e[Zt] += s * t.waddle), (e[_t] -= s * t.waddle * 0.6)));
    const d = t.walks ? 0.17 : 0;
    (t.holdR ? (e[V0] -= a * 0.12) : ((e[V0] = d - a * 0.9), (e[ct] = -1.15)),
      t.holdL ? (e[rt] += a * 0.12) : ((e[rt] = d + a * 0.9), (e[mt] = -1.15)));
  }
  if (t.runPose && t.run > 0.001 && (A0(e, t.runPose, t.runPose, 0, t.run), t.base === 'run')) {
    const a = Math.sin(t.runPh);
    ((e[V0] -= a * 0.1), (e[rt] += a * 0.1));
  }
  if ((t.preAct && t.preAct(t, e), t.act)) {
    const a = t.actT / t.actDur,
      s = t.style;
    switch (t.act) {
      case 'attack':
      case 'attack2': {
        const d = t.act === 'attack' ? s.atk : s.atk2;
        A0(e, d[0], d[1], j(0.3, 0.42, a), j(0, 0.1, a) * (1 - j(0.62, 1, a)));
        break;
      }
      case 'cast':
        A0(e, s.cast, s.cast, 0, j(0, 0.12, a) * (1 - j(0.93, 1, a)));
        break;
      case 'castUp':
        A0(e, s.castUp[0], s.castUp[1], j(0.75, 0.84, a), j(0, 0.15, a));
        break;
      case 'spin':
        A0(e, s.spin, s.spin, 0, j(0, 0.08, a) * (1 - j(0.92, 1, a)));
        break;
      case 'hit':
        A0(e, s.hit || M1, s.hit || M1, 0, a < 0.2 ? j(0, 0.2, a) : 1 - j(0.2, 1, a));
        break;
      case 'dash':
        s.dash3
          ? Xo(e, s.dash3, a)
          : A0(e, s.dash || pn, s.dash || pn, 0, j(0, 0.12, a) * (1 - j(0.85, 1, a)));
        break;
    }
    t.postAct && t.postAct(t, e, a);
  }
  t.dead && A0(e, t.deadKeys, t.deadKeys, 0, 1);
}
function ma(t, e) {
  const n = t.p;
  (n.rig.position.set(0, t.pelvisY + e[Yt], e[Un]),
    n.rig.rotation.set(e[Et], e[ue], e[Zt]),
    n.torso.rotation.set(e[ge], e[zt], e[_t]),
    n.neck.rotation.set(e[Pt], e[wt], e[Ut]),
    n.shR.rotation.set(e[V0], -e[$n], -e[$t]),
    n.elR.rotation.x !== e[ct] && (n.elR.rotation.x = e[ct]),
    n.shL.rotation.set(e[rt], e[Vn], e[It]),
    n.elL.rotation.x !== e[mt] && (n.elL.rotation.x = e[mt]),
    n.hipR.rotation.set(e[Qt], 0, -e[jn]),
    n.kneeR.rotation.x !== e[fe] && (n.kneeR.rotation.x = e[fe]),
    n.hipL.rotation.set(e[te], 0, e[qn]),
    n.kneeL.rotation.x !== e[he] && (n.kneeL.rotation.x = e[he]),
    n.weaponR && Z1(n.weaponR, n.shR, n.elR, e[Jn], -e[$t] * Math.min(1, Math.max(0, -e[V0] / 1.57))),
    n.weaponL && Z1(n.weaponL, n.shL, n.elL, e[lo], e[It] * Math.min(1, Math.max(0, -e[rt] / 1.57))));
}
const E1 = new Ue(),
  ks = new Ue(),
  Zr = new to(0, 0, 0, 'YXZ');
function Z1(t, e, n, o, a) {
  (E1.multiplyQuaternions(e.quaternion, n.quaternion).invert(),
    ks.setFromEuler(Zr.set(o, a, 0, 'YXZ')),
    t.quaternion.multiplyQuaternions(E1, ks));
}
const wa = Y({
    BY: -0.08,
    BX: 0.14,
    BF: -0.12,
    HX: -0.05,
    ERX: 0.25,
    SRX: 0.35,
    SLX: 0.35,
    LRX: -0.35,
    LLX: -0.35,
    X1: 0,
  }),
  Ma = Y({
    BY: 0.08,
    BX: -0.18,
    BF: 0.42,
    HX: 0.3,
    ERX: 0.8,
    SRX: -1.1,
    SLX: -1,
    LRX: 0.85,
    LLX: 0.8,
    X1: 0.5,
  }),
  Y1 = Y({ BX: -0.22, BY: 0.02, HX: -0.95, ERX: 0.55, SRX: -0.15, SLX: -0.15, LRX: -0.4, LLX: -0.4, X1: 0 }),
  ho = Y({
    BX: 0.32,
    BY: -0.08,
    BF: 0.25,
    HX: 0.35,
    ERX: 0.6,
    SRX: -0.9,
    SLX: -0.9,
    LRX: 0.5,
    LLX: 0.5,
    X1: 0.6,
  }),
  e1 = Y({ SRX: -0.5, SLX: -0.5, LRX: 0.5, LLX: 0.5, BY: 0.05, HX: 0.1, X1: 0.8 }),
  n1 = Y({ BX: -0.28, BF: -0.15, HX: -0.3, ERX: 0.35, X1: -0.5, SRX: -0.5, SLX: -0.4, LRX: -0.2, LLX: -0.2 }),
  ba = Y({ BY: 0.05, BX: 0, BF: 0.1, HX: 0.15, SRX: -1.1, SLX: -1, LRX: 1, LLX: 1, X1: 0.1, ERX: 0.15 }),
  ga = Y({
    BX: -0.42,
    BY: 0.04,
    BF: -0.06,
    HX: -1.25,
    HZ: 0,
    HY: 0,
    ERX: 0.75,
    SRX: -0.3,
    SLX: -0.3,
    LRX: -0.25,
    LLX: -0.25,
    X1: 0.5,
  }),
  po = Y({
    BX: 0.1,
    BY: -0.12,
    BF: -0.12,
    HX: 0.12,
    ERX: 0.3,
    SRX: 0.45,
    SLX: 0.45,
    LRX: -0.5,
    LLX: -0.5,
    X1: 0.1,
  }),
  ya = Y({
    BX: -0.22,
    BY: 0.32,
    BF: 0.45,
    HX: 0.15,
    ERX: 0.85,
    SRX: -1.35,
    SLX: -1.25,
    LRX: 1.15,
    LLX: 1.05,
    X1: 0.75,
  }),
  Ba = Y({
    BX: 0.18,
    BY: -0.08,
    BF: 0.4,
    HX: 0.25,
    ERX: 0.6,
    SRX: -0.6,
    SLX: -0.5,
    LRX: 0.3,
    LLX: 0.3,
    X1: 0.4,
  }),
  o1 = Y({
    BY: 0,
    BX: 0,
    BF: 0,
    BYAW: 0,
    BZ: 0,
    HX: 0.25,
    HY: 0,
    HZ: 0,
    ERX: 0.45,
    SRX: -0.35,
    SLX: -0.15,
    LRX: 0.35,
    LLX: 0.15,
    X1: -0.4,
  }),
  Lo = { atk: [wa, Ma], cast: Y1, castUp: [Y1, ho], spin: e1, hit: n1, dash: ba, dead: o1 },
  Ea = { ...Lo, castUpHold: ga, dash3: [po, ya, Ba] };
function Xo(t, e, n) {
  (A0(t, e[0], e[1], j(0.22, 0.38, n), j(0, 0.12, n) * (1 - j(0.62, 0.78, n))),
    A0(t, e[2], e[2], 0, j(0.62, 0.74, n) * (1 - j(0.85, 1, n))));
}
function Za(t, e) {
  e.fill(0);
  const n = t.quad,
    o = t.time + t.seed,
    a = Math.sin(o * 2.6);
  if (
    ((e[Yt] = a * 0.008),
    (e[Pt] = Math.sin(o * 0.6) * 0.06 - a * 0.02),
    (e[wt] = Math.sin(o * 0.37) * 0.25),
    (e[Ut] = Math.sin(o * 0.53) * 0.06),
    (e[Ee] = 0.3),
    n.rest)
  )
    for (let s = 0; s < re; s++) {
      const d = n.rest[s];
      d === d && (e[s] += d);
    }
  if (t.base === 'run') {
    const s = t.runPh,
      d = Math.sin(s),
      u = n.amp ?? 0.95;
    ((e[V0] = Math.sin(s) * u),
      (e[rt] = Math.sin(s + 0.55) * u),
      (e[Qt] = Math.sin(s + B) * u),
      (e[te] = Math.sin(s + B + 0.55) * u),
      (e[Et] = Math.cos(s) * 0.14 * (n.pitch ?? 1)),
      (e[Yt] += Math.max(0, -Math.cos(s + 0.3)) * 0.09 * (n.bob ?? 1)),
      (e[Pt] -= e[Et] * 0.75),
      (e[wt] *= 0.2),
      (e[Ee] = 0.15 + d * 0.2),
      (e[ct] = 0.12),
      n.runPose && A0(e, n.runPose, n.runPose, 0, 1));
  }
  if ((n.idle && n.idle(t, e, o), t.act)) {
    const s = t.actT / t.actDur;
    switch (t.act) {
      case 'attack':
      case 'attack2': {
        const d = t.act === 'attack2' && n.atk2 ? n.atk2 : n.atk;
        A0(e, d[0], d[1], j(0.3, 0.42, s), j(0, 0.1, s) * (1 - j(0.62, 1, s)));
        break;
      }
      case 'cast':
        A0(e, n.cast, n.cast, 0, j(0, 0.15, s) * (1 - j(0.93, 1, s)));
        break;
      case 'castUp':
        n.castUpHold
          ? A0(e, n.castUpHold, n.castUpHold, 0, j(0, 0.18, s) * (1 - j(0.88, 1, s)))
          : A0(e, n.castUp[0], n.castUp[1], j(0.75, 0.84, s), j(0, 0.15, s));
        break;
      case 'spin':
        A0(e, n.spin, n.spin, 0, j(0, 0.08, s) * (1 - j(0.92, 1, s)));
        break;
      case 'hit':
        A0(e, n.hit, n.hit, 0, s < 0.2 ? j(0, 0.2, s) : 1 - j(0.2, 1, s));
        break;
      case 'dash':
        n.dash3 ? Xo(e, n.dash3, s) : A0(e, n.dash, n.dash, 0, j(0, 0.12, s) * (1 - j(0.85, 1, s)));
        break;
    }
    n.act && n.act(t, e, s);
  }
  t.dead && A0(e, n.dead, n.dead, 0, 1);
}
function Ya(t, e) {
  const n = t.p;
  (n.rig.position.set(0, t.pelvisY + e[Yt], e[Un]),
    n.rig.rotation.set(e[Et], e[ue], e[Zt]),
    n.neck.rotation.set(e[Pt], e[wt], e[Ut]),
    (n.legFR.rotation.x = e[V0]),
    (n.legFL.rotation.x = e[rt]),
    (n.legBR.rotation.x = e[Qt]),
    (n.legBL.rotation.x = e[te]),
    (n.jaw.rotation.x = e[ct]),
    (n.tail.rotation.x = e[Ee]));
}
const Ha = new Set(['attack', 'attack2', 'cast', 'castUp', 'spin', 'hit', 'dash']);
function Yr(t, e, n) {
  var p, L, x;
  const o =
    ((p = n.opts) == null ? void 0 : p.heads) ??
    ((L = n.opts) != null && L.passScale && n.passHeads ? n.passHeads : ia);
  if (o === 2 || n.wolf || n.statureFixed) return;
  const { rig: a, hipR: s, hipL: d, torso: u, neck: c, head: r } = t;
  if (
    !a ||
    !s ||
    !d ||
    !u ||
    !c ||
    !r ||
    c.parent !== u ||
    r.parent !== c ||
    s.parent !== a ||
    d.parent !== a
  )
    return;
  const h = (o - 2) / 0.7,
    l = 1 - 0.19 * h,
    R = 1 + 0.86 * h,
    S = 1 + 0.18 * h;
  t.root.updateMatrixWorld(!0);
  const f = a.matrixWorld.clone().invert(),
    X = new An();
  for (const b of [...a.children])
    b === u ||
      b === s ||
      b === d ||
      ((x = n.opts) != null && x.passScale && b === t.skirt) ||
      (X.setFromObject(b).applyMatrix4(f),
      !X.isEmpty() &&
        (X.max.y - X.min.y > 0.15 && X.min.y < -0.1
          ? ((b.scale.y *= R), (b.position.y *= R))
          : X.max.y < 0.02 && (b.position.y += ((X.min.y + X.max.y) / 2) * (R - 1))));
  (r.scale.multiplyScalar(l),
    (r.position.y *= l),
    (s.scale.y *= R),
    (d.scale.y *= R),
    (e.pelvisY += (e.pelvisY + s.position.y) * (R - 1)),
    (u.scale.y *= S),
    (c.scale.y /= S));
}
function As({ info: t, bones: e }) {
  const n = new X0(),
    o = new X0(),
    a = ys.off ? 1 : ys.line;
  if (!t.jointBoxes || t.boundLine !== a) {
    const s = t.inv.map(() => new An());
    for (const d of Object.values(t.geos)) {
      const { position: u, skinIndex: c, skinWeight: r, olOff: h } = d.attributes;
      for (let l = 0; l < u.count; l++)
        for (let R = 0; R < 2; R++) {
          if (!r.getComponent(l, R)) continue;
          const S = c.getComponent(l, R);
          (s[S].expandByPoint(n.fromBufferAttribute(u, l).applyMatrix4(t.inv[S])),
            h &&
              s[S].expandByPoint(
                n
                  .fromBufferAttribute(u, l)
                  .addScaledVector(o.fromBufferAttribute(h, l), a)
                  .applyMatrix4(t.inv[S]),
              ));
        }
    }
    ((t.jointBoxes = s.map((d, u) => ({ box: d, i: u })).filter(({ box: d }) => !d.isEmpty())),
      (t.boundLine = a));
  }
  return (s, d, u) => {
    for (const c of s.planes) {
      let { normal: r, constant: h } = c;
      if (d) {
        if (c.distanceToPoint(u.center) >= 0) continue;
        const R = d.elements;
        ((h += r.x * R[12] + r.y * R[13] + r.z * R[14]),
          (r = n.set(
            r.x * R[0] + r.y * R[1] + r.z * R[2],
            r.x * R[4] + r.y * R[5] + r.z * R[6],
            r.x * R[8] + r.y * R[9] + r.z * R[10],
          )));
      }
      let l = !1;
      for (const {
        box: { min: R, max: S },
        i: f,
      } of t.jointBoxes) {
        const X = e[f].matrixWorld.elements,
          p = r.x * X[0] + r.y * X[1] + r.z * X[2],
          L = r.x * X[4] + r.y * X[5] + r.z * X[6],
          x = r.x * X[8] + r.y * X[9] + r.z * X[10];
        if (
          r.x * X[12] +
            r.y * X[13] +
            r.z * X[14] +
            h +
            p * (p > 0 ? S.x : R.x) +
            L * (L > 0 ? S.y : R.y) +
            x * (x > 0 ? S.z : R.z) >=
          -0.002
        ) {
          l = !0;
          break;
        }
      }
      if (!l) return !1;
    }
    return !0;
  };
}
let ka = 0;
function Z0(t, e) {
  var Jt, n0, d0;
  const n = m,
    o = new Float32Array(re),
    a = new Float32Array(re),
    s = {
      p: t,
      P: a,
      base: 'idle',
      act: null,
      actT: 0,
      actDur: 1,
      time: 0,
      seed: Math.random() * 100,
      runPh: Math.random() * r0,
      run: 0,
      dead: !1,
      deadAmt: 0,
      spinAng: 0,
      flashT: 0,
      flashing: !1,
      blinkT: 0.5 + Math.random() * 3,
      rest: e.rest || Y({}),
      style: W0[e.style || 'palm'],
      walks: !1,
      footSpread: e.footSpread ?? 0.13,
      holdR: !!e.holdR,
      holdL: !!e.holdL,
      nod: !!e.nod,
      stride: e.stride ?? 0.85,
      lean: e.lean ?? 1,
      runHz: e.runHz ?? 1.65,
      pelvisY: e.pelvisY ?? Ro,
      deadKeys: e.deadKeys || pe,
      runPose: e.runPose || null,
      waddle: e.waddle || 0,
      bob: e.bob ?? 1,
      king: !!e.king,
      quad: e.quad || (e.king ? Ea : Lo),
      preAct: e.preAct || null,
      postAct: e.postAct || null,
      lv: n,
      acc: 0,
      tick: 0,
      parity: (Jt = e.opts) != null && Jt.prepareGeometry ? 0 : ka++ & 1,
      still: 0,
    };
  e.styleObj && (s.style = e.styleObj);
  const d = e.pose || (e.wolf ? Za : fo),
    u = e.apply || (e.wolf ? Ya : ma),
    c = e.kMul ?? 1,
    r = e.deadAxis ? e.deadAxis === 'z' : !!e.wolf,
    h = t.eyes || [],
    l = t.sec || [],
    R = e.deadLift ?? 0.26,
    S = e.deadRot ?? B / 2,
    f = t.anchors,
    X = e.opts || {};
  (X.passScale && t.inner.scale.multiplyScalar(X.passScale),
    Yr(t, s, e),
    (n0 = X.tailor) == null || n0.call(X, t, e, n, s));
  for (const T of [
    'root',
    'inner',
    'deadPivot',
    'spinG',
    'rig',
    'torso',
    'neck',
    'shR',
    'elR',
    'shL',
    'elL',
    'hipR',
    'kneeR',
    'hipL',
    'kneeL',
    'weaponR',
    'weaponL',
    'legFR',
    'legFL',
    'legBR',
    'legBL',
    'jaw',
    'tail',
  ])
    t[T] && t0(t[T]);
  for (const T of h) t0(T);
  if (t.joints) for (const T of t.joints) t0(T);
  const p = s.seed;
  ((s.seed = 0),
    d(s, o),
    a.set(o),
    u(s, a),
    (s.seed = p),
    s.walks && s.runPose && (s.runPose = Y({ BY: NaN, BX: NaN, TX: NaN, HX: NaN }, s.runPose)),
    (d0 = t.advance) == null || d0.call(t, s));
  for (const T of l) T(s, 0);
  (t.preBake && t.preBake(), t.root.updateMatrixWorld(!0));
  const L = new An().setFromObject(t.headTop || t.root),
    x = Math.round(L.max.y * 100) / 100,
    b = new An().setFromObject(t.root),
    w = Math.max(b.max.y, b.max.x, -b.min.x, b.max.z, -b.min.z),
    M = e.sphere || new Is(new X0(0, b.max.y * 0.4, 0), w * 1.25 + 0.3),
    E = e.key && e.key + (Tt ? '|w' : '') + (X.passScale ? '|pass' + X.passScale : ''),
    Z = da(t, {
      key: E,
      outline: X.outline,
      sphere: M,
      lv: n,
      crowd: X.crowd,
      lineWeight: X.passScale ? 0.52 : 1,
      prepareGeometry: X.prepareGeometry,
    });
  if (X.prepareGeometry) return Z;
  const A = Ji(Z),
    G = A.meshes,
    F = e.surfaces || ao;
  if (e.surfaces) for (const T of G) T.material = F[T.userData.chibiKind];
  const D = new Set();
  for (const T of A.kept)
    T.traverse((V) => {
      V.isMesh &&
        V.material &&
        V.material.isMeshToonMaterial &&
        t.M.list.includes(V.material) &&
        D.add(V.material);
    });
  const $ = [...D];
  for (const T of t.M.list) D.has(T) || T.dispose();
  const o0 = new Set(A.bones);
  for (const T in f) o0.add(f[T]);
  for (const T of A.kept) o0.add(T);
  const U = { mat: !0, bone: !0 },
    v = A.localRig && X.crowd && !A.kept.length,
    C = v && !e.apply,
    O = C || (v && X.deferLimbs && e.poseLimbsOnDemand);
  let I = !1,
    e0 = 0,
    q = null;
  if (A.localRig) {
    const T = t.inner.removeFromParent();
    (_n(T, o0),
      v && (A.skeleton.poseRoot = T),
      C && (A.skeleton.skinInView = As(A)),
      (q = () => {
        if (I) {
          ((I = !1), C && u(s, a));
          for (const p0 of l) p0(s, e0);
        }
        U.mat &&
          (A.skeleton.winterPose ? A.skeleton.winterPose.update() : T.updateMatrixWorld(!0), (U.mat = !1));
      }));
    const V = A.bones;
    ((A.skeleton.update = function () {
      if (!U.bone) return;
      (q(), (U.bone = !1));
      const p0 = this.boneMatrices,
        g0 = this.boneInverses;
      if (this.winterPose) this.winterPose.write(p0);
      else
        for (let z0 = 0; z0 < V.length; z0++)
          Br.multiplyMatrices(V[z0].matrixWorld, g0[z0]).toArray(p0, z0 * 16);
      (Bs(this), this.boneTexture && (this.boneTexture.needsUpdate = !0));
    }),
      A.kept.length && console.warn('chibi: unmerged parts are not drawn below high detail', e.key));
  } else {
    _n(t.root, o0);
    const T = A.skeleton.update;
    A.skeleton.update = function () {
      (Bs(this), T.call(this));
    };
  }
  const z = () => {
    U.mat = U.bone = !0;
  };
  if (t.preBake) for (const T of l) T(s, 0);
  if (X.campLife) {
    s.campLife = X.campLife;
    const T = s.preAct;
    ((s.preAct = (V, p0) => {
      (T == null || T(V, p0), (!V.act || !X.tailor) && V.campLife.pose(p0, V.pourPose));
    }),
      d(s, o),
      a.set(o),
      u(s, a));
    for (const V of l) V(s, 0);
  }
  const J = [];
  if (
    (t.root.traverse((T) => {
      T.isMesh && T.castShadow && J.push(T);
    }),
    X.shadow === !1)
  )
    for (const T of J) T.castShadow = !1;
  const P = [];
  t.root.traverse((T) => {
    T.isMesh && T.userData.isOutline && P.push(T);
  });
  const Q = [];
  for (const T of A.kept)
    T.traverse((V) => {
      V.isMesh && !V.userData.isOutline && Q.push(V);
    });
  let a0 = !1,
    w0 = !0,
    E0 = X.shadow !== !1;
  function k0() {
    const T = s.flashing;
    for (let V = 0; V < G.length; V++) {
      const p0 = G[V],
        g0 = p0.userData.chibiKind;
      g0 === 'toonF'
        ? (p0.material = a0 ? (T ? x0.ghostFFlash : x0.ghostF) : T ? x0.toonFFlash : F.toonF)
        : g0 === 'toonD'
          ? (p0.material = a0 ? (T ? x0.ghostDFlash : x0.ghostD) : T ? x0.toonDFlash : F.toonD)
          : (g0 === 'unlit' || g0 === 'unlitT') && (p0.material = a0 ? x0.ghostU : F[g0]);
    }
  }
  function N0(T) {
    for (let V = 0; V < $.length; V++) $[V].emissive.setScalar(T ? 0.85 : 0);
    ((s.flashing = T), k0());
  }
  const Ft = {
    group: t.root,
    passScale: X.passScale,
    height: x,
    radius: e.radius,
    detail: dn[n],
    setWind(T) {
      s.wind = T;
    },
    get stepSide() {
      var T;
      return !s.walks || s.dead || !(s.base === 'run' || ((T = s.campLife) != null && T.walk))
        ? 0
        : a[fe] < a[he]
          ? -1
          : 1;
    },
    setBase(T) {
      s.base = T === 'run' ? 'run' : 'idle';
    },
    play(T, V = 0.5) {
      Ha.has(T) && ((s.act = T), (s.actT = 0), (s.actDur = Math.max(0.05, V)));
    },
    cancelAction() {
      ((I = !1),
        (s.base = 'idle'),
        (s.act = null),
        (s.actT = s.run = s.acc = s.recoilT = s.flashT = s.spinAng = 0),
        (t.spinG.rotation.y = 0),
        s.flashing && N0(!1),
        d(s, o),
        a.set(o),
        u(s, a),
        z());
    },
    setDead(T) {
      ((T = !!T),
        T !== s.dead &&
          ((s.dead = T),
          (s.still = 0),
          T
            ? (s.act = null)
            : ((s.deadAmt = 0),
              (s.act = null),
              (s.spinAng = 0),
              t.deadPivot.rotation.set(0, 0, 0),
              (t.deadPivot.position.y = 0),
              (t.spinG.rotation.y = 0),
              d(s, o),
              a.set(o),
              u(s, a),
              z())));
    },
    flash(T = 0.1) {
      ((s.flashT = Math.max(s.flashT, T)), N0(!0));
    },
    recoil(T) {
      const V = t.root.rotation.y,
        p0 = Math.sin(V),
        g0 = Math.cos(V);
      ((s.recoilPitch = p0 * T.x + g0 * T.z), (s.recoilRoll = p0 * T.z - g0 * T.x), (s.recoilT = 0.12));
    },
    update(T) {
      var kt;
      if ((T > 0 || (T = 0), n < 2))
        if (s.dead) {
          if (s.deadAmt >= 1 && (s.still += T) > 1.5 && s.flashT <= 0) {
            s.time += T;
            return;
          }
        } else if (!s.act && s.base === 'idle' && s.run < 0.01 && s.flashT <= 0) {
          if (((s.acc += T), (++s.tick & 1) !== s.parity)) return;
          ((T = s.acc), (s.acc = 0));
        } else s.acc && ((T += s.acc), (s.acc = 0));
      if (
        (T > 0.1 && (T = 0.1),
        (s.time += T),
        s.base === 'run' && (s.runPh = (s.runPh + T * r0 * s.runHz) % r0),
        (s.run += ((s.base === 'run' ? 1 : 0) - s.run) * (1 - Math.exp(-6 * T))),
        s.act && ((s.actT += T), s.actT >= s.actDur && (s.act = null)),
        d(s, o),
        s.recoilT > 0)
      ) {
        const y0 = s.dead ? 0 : s.recoilT / 0.12;
        ((o[ge] += 0.32 * y0 * s.recoilPitch),
          (o[_t] += 0.32 * y0 * s.recoilRoll),
          (o[Pt] += 0.18 * y0 * s.recoilPitch),
          (s.recoilT -= T));
      }
      const V =
          (s.act ? (s.act === 'attack' || s.act === 'attack2' ? 30 : s.act === 'hit' ? 24 : 16) : 11) * c,
        p0 = 1 - Math.exp(-V * T);
      for (let y0 = 0; y0 < re; y0++) a[y0] += (o[y0] - a[y0]) * p0;
      if (
        ((kt = t.advance) == null || kt.call(t, s), C || u(s, a), O && ((I = !0), (e0 = T)), s.act === 'spin')
      )
        s.spinAng = ((s.actT / 0.35) * r0) % r0;
      else if (s.spinAng !== 0) {
        const y0 = s.spinAng > B ? r0 : 0;
        ((s.spinAng += (y0 - s.spinAng) * (1 - Math.exp(-14 * T))),
          Math.abs(y0 - s.spinAng) < 0.01 && (s.spinAng = 0));
      }
      (t.spinG.rotation.y !== s.spinAng && (t.spinG.rotation.y = s.spinAng),
        s.dead && s.deadAmt < 1 && (s.deadAmt = Math.min(1, s.deadAmt + T / 0.4)));
      const g0 = s.deadAmt * s.deadAmt;
      (r
        ? t.deadPivot.rotation.z !== S * g0 && (t.deadPivot.rotation.z = S * g0)
        : t.deadPivot.rotation.x !== -S * g0 && (t.deadPivot.rotation.x = -S * g0),
        (t.deadPivot.position.y = R * g0),
        (s.blinkT -= T));
      let z0 = 1;
      if (s.blinkT < 0) {
        const y0 = -s.blinkT / 0.14;
        y0 >= 1 ? (s.blinkT = 1.4 + Math.random() * 3.6) : (z0 = Math.max(0.1, Math.abs(1 - 2 * y0)));
      }
      s.dead && s.deadAmt > 0.5 && (z0 = 0.1);
      for (let y0 = 0; y0 < h.length; y0++) h[y0].scale.y = z0;
      if ((s.flashT > 0 && ((s.flashT -= T), s.flashT <= 0 && s.flashing && N0(!1)), !O))
        for (let y0 = 0; y0 < l.length; y0++) l[y0](s, T);
      A.localRig && z();
    },
    getAnchor(T, V) {
      const p0 = f[T] || f.chest;
      return q
        ? (q(),
          t.root.updateWorldMatrix(!0, !1),
          V.setFromMatrixPosition(p0.matrixWorld).applyMatrix4(t.root.matrixWorld))
        : (p0.updateWorldMatrix(!0, !1), V.setFromMatrixPosition(p0.matrixWorld));
    },
    setOutline(T) {
      w0 = !!T;
      for (const V of P) V.visible = w0 && !a0;
    },
    setShadow(T) {
      E0 = !!T;
      for (const V of J) V.castShadow = E0 && !a0;
    },
    setGhost(T) {
      if (((T = !!T), T !== a0)) {
        ((a0 = T), k0());
        for (const V of P) V.visible = w0 && !a0;
        for (const V of J) V.castShadow = E0 && !a0;
        for (const V of Q)
          a0
            ? ((V.userData.solidMat = V.material), (V.material = x0.ghostKept), (V.castShadow = !1))
            : V.userData.solidMat && ((V.material = V.userData.solidMat), (V.userData.solidMat = null));
      }
    },
    get ghost() {
      return a0;
    },
    dispose() {
      for (const T of G) js.delete(T);
      (rr(A.skeleton), A.skeleton.dispose());
      for (const T of $) T.dispose();
      t.root.removeFromParent();
    },
    info() {
      return {
        detail: dn[n],
        triangles: A.info.tris,
        outlineTriangles: A.info.olTris,
        bones: A.bones.length,
      };
    },
  };
  if ((X.campNPC || X.campLife) && !X.crowd && !A.localRig && G.length) {
    const T = As(A);
    Ft.cullCamp = (V, p0) => {
      const g0 = !V || T(V),
        z0 = !g0 && p0 && T(p0);
      for (const kt of G) kt.visible = g0 ? !kt.userData.isOutline || (w0 && !a0) : !!z0 && kt.castShadow;
    };
  }
  return Ft;
}
const Ro = 0.4,
  an = [
    [0.001, -0.03],
    [0.28, -0.03],
    [0.285, 0.08],
    [0.27, 0.22],
    [0.25, 0.33],
    [0.21, 0.41],
    [0.14, 0.47],
    [0.06, 0.5],
    [0.001, 0.505],
  ],
  s0 = 0.85,
  Aa = [
    [0.28, -0.03],
    [0.285, 0.08],
    [0.27, 0.22],
    [0.25, 0.33],
    [0.21, 0.41],
    [0.12, 0.48],
    [0, 0.505],
  ],
  Wa = [
    [0.28, -0.03],
    [0.283, 0.12],
    [0.25, 0.33],
    [0.14, 0.47],
    [0, 0.505],
  ];
function Ka(t) {
  return m < 2
    ? y('torso|' + t, () =>
        P0(
          (m ? Aa : Wa).map(([e, n]) => [e * t, n]),
          m ? 12 : 8,
          0,
          r0,
          m === 1,
        ),
      )
    : y('torso|' + t, () => {
        const e = an.map(([s, d]) => [s * t, d]),
          n = new $s(
            e.map(([s, d]) => new Yn(s, d)),
            22,
          ),
          o = [0];
        for (let s = 1; s < e.length; s++)
          o.push(o[s - 1] + Math.hypot(e[s][0] - e[s - 1][0], e[s][1] - e[s - 1][1]));
        const a = n.attributes.uv;
        for (let s = 0; s < a.count; s++) a.setY(s, o[s % e.length]);
        return ((n.userData.uvU = r0 * Math.max(...e.map((s) => s[0]))), n);
      });
}
function pt(t, e) {
  for (let n = 1; n < an.length - 1; n++) {
    const [o, a] = an[n],
      [s, d] = an[n + 1];
    if (t <= d) return (o + (s - o) * Math.max(0, (t - a) / (d - a))) * e;
  }
  return 0.05;
}
function je(t, e, n, o = 0, a = 18) {
  return (
    (a = _(a, 8, 12)),
    y(`skirt|${t}|${e}|${n}|${o}|${a}`, () => {
      const s = new l0(t, e, n, a, m === 2 ? 2 : 1, !0);
      if (o) {
        const d = s.attributes.position;
        for (let u = 0; u < d.count; u++)
          if (d.getY(u) < -n / 2 + 1e-4) {
            const c = Math.atan2(d.getX(u), d.getZ(u)),
              r = Math.round(((c + B) / r0) * a);
            d.setY(u, d.getY(u) - (r % 2 ? o : 0) - (o * 0.35 * ((r * 7) % 3)) / 2);
          }
        s.computeVertexNormals();
      }
      return (s.translate(0, -n / 2, 0), s);
    })
  );
}
function Vt(t, e, n, o, a = 0.004) {
  const s = pt(n, o) + a;
  return (
    t.position.set(Math.sin(e) * s, n, Math.cos(e) * s * s0),
    t.rotation.set(0, Math.atan2(Math.sin(e), Math.cos(e) / s0), 0),
    t
  );
}
function Ta(t, e, n, o) {
  const a = new W();
  q0(a, e, n, o.eyeLift ?? -0.004);
  const s = o.eyeW ?? 0.07,
    d = o.eyeH ?? 0.1,
    u = i0(o.eyeColor ?? 2759190);
  return (
    a.add(i(B0(1, 16), u, { outline: !1, pos: [0, 0, 0.02], scale: [s, d, 1] })),
    o.iris !== void 0 &&
      m === 1 &&
      a.add(
        i(B0(1, 12), i0(o.iris), { outline: !1, pos: [0, -d * 0.36, 0.023], scale: [s * 0.72, d * 0.46, 1] }),
      ),
    a.add(
      i(B0(1, 10), i0(16777215), { outline: !1, pos: [-s * 0.3, d * 0.4, 0.026], scale: [0.03, 0.032, 1] }),
    ),
    m === 1 && a.add(i(B0(0.014, 8), i0(16777215), { outline: !1, pos: [s * 0.36, -d * 0.38, 0.026] })),
    m === 1 &&
      a.add(
        i(_a(Math.sign(e) || 1, 0.024), i0(Kt(o.eyeColor ?? 2759190, 0.6)), {
          outline: !1,
          scale: [s, d, 1],
        }),
      ),
    t.add(a),
    a
  );
}
function So(t, e, n, o = 1.2) {
  const a = [],
    s = [];
  for (let r = 0; r < t.length; r++) {
    const h = t[Math.max(0, r - 1)],
      l = t[Math.min(t.length - 1, r + 1)];
    let R = l[0] - h[0],
      S = l[1] - h[1];
    const f = Math.hypot(R, S) || 1;
    ((R /= f), (S /= f));
    const X = e[r] / 2,
      [p, L] = t[r];
    if (
      (a.push(p - S * X, L + R * X, n - (p - S * X) ** 2 * o, p + S * X, L - R * X, n - (p + S * X) ** 2 * o),
      r)
    ) {
      const x = r * 2;
      s.push(x - 2, x - 1, x, x - 1, x + 1, x);
    }
  }
  const d = new Lt();
  (d.setAttribute('position', new O0(a, 3)),
    d.setAttribute(
      'normal',
      new O0(
        a.map((r, h) => (h % 3 === 2 ? 1 : 0)),
        3,
      ),
    ),
    d.setIndex(s));
  const u = d.attributes.position,
    c = d.index.array;
  for (let r = 0; r < c.length; r += 3) {
    const h = u.getX(c[r]),
      l = u.getY(c[r]),
      R = u.getX(c[r + 1]),
      S = u.getY(c[r + 1]),
      f = u.getX(c[r + 2]),
      X = u.getY(c[r + 2]);
    if ((R - h) * (X - l) - (S - l) * (f - h) < 0) {
      const p = c[r + 1];
      ((c[r + 1] = c[r + 2]), (c[r + 2] = p));
    }
  }
  return d;
}
function _a(t, e) {
  return y(`lid15|${t}|${e}`, () => {
    const n = _(12, 5, 7),
      o = [],
      a = [];
    for (let s = 0; s <= n; s++) {
      const d = s / n,
        u = B * (0.06 + 0.86 * d);
      (o.push([Math.cos(u) * 1.04 * t, Math.sin(u) * 1.02]), a.push(0.34 * (1 - d) + 0.12 * d));
    }
    return (o.unshift([1.22 * t, 0.3]), a.unshift(0.06), So(o, a, e, 0));
  });
}
function Hr(t, e, n, o) {
  return y(`brow15|${t}|${e}|${n}|${o}`, () => {
    const a = _(8, 3, 5),
      s = [],
      d = [],
      u = t / 2 + e;
    for (let c = 0; c <= a; c++) {
      const r = c / a;
      (s.push([n * (-u + 2 * u * r), o * Math.sin(B * Math.min(1, r * 1.15)) - e * 0.4 * r]),
        d.push(e * (2.5 * (1 - r) + 0.7 * r) * (r < 0.08 ? 0.75 : 1)));
    }
    return So(s, d, 0.004, 1.1);
  });
}
function kr(t, e) {
  return y(`smile15|${t}|${e}`, () => {
    const n = _(10, 4, 6),
      o = [],
      a = [];
    for (let s = 0; s <= n; s++) {
      const d = s / n,
        u = 2 * d - 1;
      (o.push([u * t, -e * (1 - u * u) + 0.006 * u ** 4]), a.push(0.0045 + 0.011 * (1 - u * u)));
    }
    return So(o, a, 0.004, 1.1);
  });
}
function Ar(t, e, n) {
  const o = new ji(1e-4, 1, t, e);
  o.deleteAttribute('uv');
  const a = o.attributes.position,
    s = new Float32Array(a.count * 4);
  for (let d = 0; d < a.count; d++) {
    const u = a.getX(d),
      c = a.getY(d);
    s.set(n(Math.hypot(u, c), c), d * 4);
  }
  return (o.setAttribute('vcol', new Q0(s, 4)), o);
}
const ht = (t, e) =>
  y(`quad|${t}|${e}`, () => {
    const n = new Q1(t, e);
    return (n.deleteAttribute('uv'), n);
  });
function H1(t, e, n, o = B) {
  return y(`arc|${t}|${e}|${n}|${o}`, () => {
    const a = [],
      s = [];
    for (let u = 0; u <= n; u++) {
      const c = -B / 2 - o / 2 + (u / n) * o;
      if (
        (a.push(
          Math.cos(c) * (t + e / 2),
          Math.sin(c) * (t + e / 2) + t,
          0,
          Math.cos(c) * (t - e / 2),
          Math.sin(c) * (t - e / 2) + t,
          0,
        ),
        u)
      ) {
        const r = u * 2;
        s.push(r - 2, r, r - 1, r - 1, r, r + 1, r - 2, r - 1, r, r - 1, r + 1, r);
      }
    }
    const d = new Lt();
    return (
      d.setAttribute('position', new O0(a, 3)),
      d.setAttribute(
        'normal',
        new O0(
          a.map((u, c) => (c % 3 === 2 ? 1 : 0)),
          3,
        ),
      ),
      d.setIndex(s),
      d
    );
  });
}
function Fa(t, e, n, o) {
  if (m < 2) return Ta(t, e, n, o);
  const a = new W();
  q0(a, e, n, o.eyeLift ?? -0.004);
  const s = o.eyeW ?? 0.07,
    d = o.eyeH ?? 0.1,
    u = o.eyeColor ?? 2759190;
  if (
    (a.add(i(k(1, 16, 12), i0(u), { outline: !1, scale: [s, d, 0.03] })),
    o.iris !== void 0 &&
      (a.add(
        i(
          y('iris15', () => {
            const c = new He(1, 16, 12);
            c.deleteAttribute('uv');
            const r = c.attributes.position,
              h = new Float32Array(r.count * 3);
            for (let l = 0; l < r.count; l++) {
              const R = r.getY(l),
                S = Math.hypot(r.getX(l), R),
                f = 0.42 + 0.95 * m0(0.75, -0.85, R) * (1 - 0.35 * m0(0.75, 1, S));
              h.set([f, f, f], l * 3);
            }
            return (c.setAttribute('vcol', new Q0(h, 3)), c);
          }),
          i0(o.iris),
          { outline: !1, pos: [0, -d * 0.3, 0.012], scale: [s * 0.76, d * 0.54, 0.022] },
        ),
      ),
      a.add(
        i(k(1, 10, 8), i0(Kt(u, 0.55)), {
          outline: !1,
          pos: [0, -d * 0.2, 0.02],
          scale: [s * 0.3, d * 0.26, 0.018],
        }),
      )),
    a.add(i(_a(Math.sign(e) || 1, 0.026), i0(Kt(u, 0.55)), { outline: !1, scale: [s, d, 1] })),
    a.add(
      i(
        y(`eyeHi|${s}|${d}`, () =>
          H([
            g(k(1, 10, 8), [-s * 0.3, d * 0.4, 0.028], null, [0.03, 0.032, 0.012]),
            g(k(1, 8, 6), [s * 0.36, -d * 0.38, 0.026], null, 0.014),
          ]),
        ),
        i0(16777215),
        { outline: !1 },
      ),
    ),
    o.lashes)
  ) {
    const c = Math.sign(e);
    a.add(
      i(C0(0.011, 0.05, 6), i0(o.eyeColor ?? 2759190), {
        outline: !1,
        pos: [c * s * 1, d * 0.62, 0.012],
        rot: [0, 0, -c * 0.9],
      }),
    );
  }
  return (t.add(a), a);
}
function Da(t, e) {
  if (e.none) return [];
  const n = [],
    o = e.eyeX ?? 0.16,
    a = e.eyeY ?? -0.035,
    s = e.eyeH ?? 0.1;
  for (const h of [-1, 1]) (e.patchRight && h === -1) || n.push(Fa(t, h * o, a, e));
  const d = e.brow || {};
  for (const h of [-1, 1]) {
    const l = new W();
    if (
      (q0(l, h * (o + (d.dx ?? 0)), a + s + (d.dy ?? 0.045), d.lift ?? 0.006, h * (d.angle ?? 0)), m === 0)
    ) {
      const R = d.r ?? 0.017;
      l.add(
        i(ht((d.len ?? 0.08) + R * 2, R * 2.2), i0(d.color ?? 2759190), { outline: !1, pos: [0, 0, 0.016] }),
      );
    } else
      l.add(
        i(Hr(d.len ?? 0.08, d.r ?? 0.017, h, d.arch ?? 0.008), i0(d.color ?? 2759190), {
          outline: !1,
          pos: [0, 0, m === 1 ? 0.01 : 0],
        }),
      );
    t.add(l);
  }
  const u = e.mouthY ?? -0.2,
    c = new W();
  q0(c, 0, u, e.mouthLift ?? 0.003);
  const r = e.mouthColor ?? 5906978;
  if (m < 2) {
    switch (e.mouth) {
      case 'open':
        (c.add(i(B0(0.05, 14, B, B), i0(7219750), { outline: !1, pos: [0, 0, 0.016], scale: [1, 0.85, 1] })),
          m === 1 &&
            c.add(i(B0(0.028, 10, B, B), i0(14250618), { outline: !1, pos: [0, -0.016, 0.016 + 0.002] })));
        break;
      case 'smile':
        c.add(i(H1(0.04, 0.02, m ? 5 : 3), i0(r), { outline: !1, pos: [0, -0.02, 0.016] }));
        break;
      case 'frown':
        c.add(i(H1(0.04, 0.02, m ? 5 : 3), i0(r), { outline: !1, pos: [0, 0.015, 0.016], rot: [0, 0, B] }));
        break;
      case 'grit':
        (c.add(i(ht(0.12, 0.04), i0(15920352), { outline: !1, pos: [0, 0, 0.016] })),
          c.add(i(ht(0.13, 0.01), i0(3807764), { outline: !1, pos: [0, 0, 0.016 + 0.002] })));
        break;
      case 'flat':
        c.add(i(ht(0.076, 0.018), i0(r), { outline: !1, pos: [0, 0, 0.016] }));
        break;
    }
    return (t.add(c), n);
  }
  switch (e.mouth) {
    case 'open':
      (c.add(i(B0(0.05, 14, B, B), i0(7219750), { outline: !1, scale: [1, 0.85, 1] })),
        c.add(i(B0(0.028, 10, B, B), i0(14250618), { outline: !1, pos: [0, -0.016, 0.001] })));
      break;
    case 'smile':
      c.add(i(kr(0.042, 0.022), i0(r), { outline: !1, pos: [0, 0.008, 0] }));
      break;
    case 'frown':
      c.add(i(K0(0.04, 0.009, 4, 12, B), i0(r), { outline: !1, pos: [0, -0.025, 0] }));
      break;
    case 'grit':
      (c.add(i(f0(0.12, 0.04, 0.004), i0(15920352), { outline: !1 })),
        c.add(i(f0(0.13, 0.008, 0.006), i0(3807764), { outline: !1 })));
      break;
    case 'flat':
      c.add(i(C0(0.008, 0.06, 4), i0(r), { outline: !1, rot: [0, 0, B / 2] }));
      break;
  }
  return (
    t.add(c),
    e.blush &&
      t.add(
        i(
          y('blush15', () => {
            const h = new R0();
            return ln(
              [-1, 1].map(
                (l) => (
                  q0(h, l * 0.25, -0.125, 0.004),
                  h.scale.set(0.075, 0.048, 1),
                  h.updateMatrix(),
                  Ar(20, 4, (R) => [1, 1, 1, Math.pow(Math.max(0, 1 - R), 1.4) * 1.25]).applyMatrix4(h.matrix)
                ),
              ),
              !1,
            );
          }),
          i0(e.blushColor ?? 16748431, 0.55),
          { outline: !1 },
        ),
      ),
    n
  );
}
function Dt(t, e, n) {
  return ((t.userData.blend = { joint: e, fn: n }), t);
}
function xe(t, e, n, o = !1) {
  const a = P0(t, e, 0, r0, o),
    s = a.attributes.position;
  for (let d = 0; d < s.count; d++) {
    const u = n(s.getX(d), s.getY(d), s.getZ(d));
    s.setXYZ(d, u[0], u[1], u[2]);
  }
  return (a.computeVertexNormals(), o && Se(a), a);
}
function ee(t, e, n, o = !1) {
  let a = new He(1, t, e);
  o || (a.deleteAttribute('uv'), a.deleteAttribute('normal'), (a = or(a, 1e-5)));
  const s = a.attributes.position;
  for (let d = 0; d < s.count; d++) {
    const u = n(s.getX(d), s.getY(d), s.getZ(d));
    s.setXYZ(d, u[0], u[1], u[2]);
  }
  return (a.computeVertexNormals(), o && Se(a), a);
}
const Mn = (t, e) =>
  (m === 2 ? t : t.filter((n, o) => o === 0 || o === t.length - 1 || o % 2 === 1)).map(([n, o]) => [
    n * e,
    o,
  ]);
function k1(t) {
  return y('upperArmT|' + t, () =>
    xe(
      Mn(
        [
          [0, -0.222],
          [0.034, -0.214],
          [0.05, -0.198],
          [0.056, -0.17],
          [0.058, -0.13],
          [0.062, -0.085],
          [0.067, -0.035],
          [0.066, 0],
          [0.05, 0.03],
          [0, 0.045],
        ],
        t,
      ),
      _(14, 6, 6),
      (e, n, o) => [e * 0.93, n, o],
      !0,
    ),
  );
}
function A1(t) {
  return y('forearmT|' + t, () =>
    xe(
      Mn(
        [
          [0, -0.158],
          [0.034, -0.152],
          [0.045, -0.138],
          [0.048, -0.115],
          [0.054, -0.075],
          [0.059, -0.035],
          [0.06, 0],
          [0.055, 0.03],
          [0.04, 0.05],
          [0, 0.06],
        ],
        t,
      ),
      _(12, 6, 6),
      (e, n, o) => [e * 0.94, n, o],
      !0,
    ),
  );
}
function Wr(t, e) {
  return y(`sleeve|${t}|${e}`, () => {
    const n = _(16, 8, 8),
      o = [
        [0.106, -0.142],
        [0.11, -0.134],
        [0.106, -0.118],
        [0.094, -0.075],
        [0.08, -0.025],
        [0.071, 0.012],
        [0.058, 0.036],
        [0, 0.045],
      ],
      a = [
        [0.06, -0.03],
        [0.074, -0.075],
        [0.088, -0.11],
        [0.096, -0.132],
        [0.104, -0.143],
      ],
      s = (d, u, c) => {
        const r = Math.atan2(d, c),
          l = 1 + m0(0, -0.14, u) * 0.07 * Math.sin(r * 5 + 0.6) * 0.5 - (c < 0, 0);
        return [d * l, u - (c < 0 ? 0.012 * m0(-0.06, -0.14, u) : 0), c * l];
      };
    return xe(Mn(e ? a : o, t), n, s, !0);
  });
}
function Ga(t, e) {
  return y(`hand15|${t}|${e}`, () => {
    const n = -t,
      o = ee(_(16, 6, 7), _(12, 4, 5), (s, d, u) => {
        const r =
          Math.pow(Math.abs(s) ** 2.7 + Math.abs(d) ** 2.7 + Math.abs(u) ** 2.7, 0.37037037037037035) || 1;
        let h = (s / r) * 0.062,
          l = (d / r) * 0.083,
          R = (u / r) * 0.072;
        const S = m0(0.1, -0.9, d);
        return (
          (h += n * 0.018 * S * m0(-0.6, 0.6, u)),
          (R -= 0.012 * S),
          (l -= 0.006),
          [h * e, l * e, R * e]
        );
      }),
      a = H([
        S0(
          [n * 0.03 * e, 0.03 * e, 0.042 * e],
          [n * 0.048 * e, -0.022 * e, 0.07 * e],
          0.026 * e,
          _(8, 5, 4),
          0.019 * e,
        ),
        ...(m === 2 ? [g(k(0.019 * e, 8, 6), [n * 0.048 * e, -0.022 * e, 0.07 * e])] : []),
      ]);
    return H([o, a]);
  });
}
function Kr(t) {
  return y('thigh15|' + t, () =>
    xe(
      Mn(
        [
          [0, -0.2],
          [0.045, -0.192],
          [0.064, -0.175],
          [0.07, -0.15],
          [0.078, -0.11],
          [0.085, -0.05],
          [0.087, 0],
          [0.07, 0.035],
          [0, 0.05],
        ],
        t,
      ),
      _(14, 6, 6),
      (e, n, o) => [e, n, o],
      !0,
    ),
  );
}
function Tr(t) {
  return y('shin15|' + t, () =>
    xe(
      Mn(
        [
          [0, -0.13],
          [0.04, -0.125],
          [0.053, -0.112],
          [0.058, -0.09],
          [0.068, -0.05],
          [0.074, -0.015],
          [0.073, 0.015],
          [0.06, 0.045],
          [0, 0.06],
        ],
        t,
      ),
      _(14, 6, 6),
      (e, n, o) => [e, n, o - (o < 0 ? o * 0.22 * m0(-0.1, -0.03, n) * m0(0.04, -0.01, n) : 0)],
      !0,
    ),
  );
}
function _r(t) {
  return y('shoe15|' + t, () =>
    ee(
      _(18, 6, 7),
      _(12, 4, 5),
      (e, n, o) => {
        const a = Math.max(0, o);
        let s = e * 0.075 * t * (1 - 0.3 * a * a),
          d = -0.133 + n * 0.052,
          u = 0.035 + o * (o > 0 ? 0.115 : 0.1);
        return (
          d < -0.172 && (d = -0.172 - (d + 0.172) * 0.3),
          (d += 0.02 * m0(0.55, 1, o) * (1 - Math.abs(n) * 0.5)),
          n > 0.55 && o < 0.4 && (d += 0.012 * (n - 0.55) * 2),
          [s, d, u]
        );
      },
      !0,
    ),
  );
}
function Fr(t) {
  return y('sole15|' + t, () =>
    ee(_(16, 6, 6), m === 2 ? 4 : 3, (e, n, o) => {
      const a = Math.max(0, o);
      return [
        e * 0.079 * t * (1 - 0.3 * a * a),
        -0.178 + n * 0.009 + 0.02 * m0(0.6, 1, o),
        0.035 + o * (o > 0 ? 0.121 : 0.106),
      ];
    }),
  );
}
function Dr() {
  return y('neck15', () =>
    xe(
      [
        [0.072, 0.38],
        [0.07, 0.44],
        [0.064, 0.5],
        [0.062, 0.56],
        [0, 0.6],
      ],
      _(12, 6, 6),
      (t, e, n) => [t, e, n * 0.9 - 0.006],
    ),
  );
}
function D0(t) {
  const e = In(),
    n = new W(),
    o = new W();
  (o.scale.setScalar(t.scale || 1), n.add(o));
  const a = new W();
  o.add(a);
  const s = new W();
  a.add(s);
  const d = new W();
  ((d.position.y = Ro), s.add(d));
  const u = new W();
  d.add(u);
  const c = t.tw || 1,
    r = { M: e, root: n, inner: o, deadPivot: a, spinG: s, rig: d, torso: u, tw: c, sec: [], anchors: {} },
    h = t.face && t.face.skin,
    l = (b, w) => (m > 0 && w !== h && (b.userData.cloth = 3.5), b);
  if (((r.cloth = l), u.add(l(i(Ka(c), e.t(t.top), { outline: M0, scale: [1, 1, s0] }), t.top)), t.skirt)) {
    const b = t.skirt,
      w = e.t(b.color, { side: _0 });
    ((r.skirt = i(je(0.28 * c, b.bot * c, b.len, b.jag || 0), w, {
      outline: M0,
      pos: [0, 0.05, 0],
      scale: [1, 1, s0],
    })),
      d.add(r.skirt));
  }
  const R = t.legs,
    S = (b) => {
      const w = new W();
      (w.position.set(b * 0.12 * c, -0.06, 0), d.add(w));
      const M = new W();
      if (((M.position.y = -0.15), w.add(M), R)) {
        const E = R.thick || 1;
        if (m === 0)
          (w.add(i(C0(0.085 * E, 0.06), e.t(R.thigh), { pos: [0, -0.07, 0] })),
            M.add(i(C0(0.075 * E, 0.05), e.t(R.shin), { pos: [0, -0.04, 0] })),
            M.add(
              i(k(0.085, 14, 10), e.t(R.foot), { pos: [0, -0.135, 0.035], scale: [0.88 * E, 0.6, 1.25] }),
            ));
        else {
          (w.add(
            l(
              Dt(i(Kr(E), e.t(R.thigh)), M, (A, G) => m0(-0.085, -0.215, G)),
              R.thigh,
            ),
          ),
            M.add(
              l(
                Dt(i(Tr(E), e.t(R.shin)), w, (A, G) => m0(-0.06, 0.06, G)),
                R.shin,
              ),
            ));
          const Z = i(_r(E), e.t(R.foot));
          (M.add(Z),
            (r.shoes ??= []).push(Z),
            R.sole !== void 0 && M.add(i(Fr(E), e.t(R.sole), { outline: !1 })));
        }
      }
      return [w, M];
    };
  (([r.hipR, r.kneeR] = S(-1)), ([r.hipL, r.kneeL] = S(1)));
  const f = t.arms,
    X = (b) => {
      const w = f.thick || 1,
        M = new W();
      (M.position.set(b * 0.225 * c, 0.4, 0), u.add(M));
      const E = new W();
      ((E.position.y = -0.17), M.add(E));
      const Z = (F, D) => m0(-0.115, -0.225, D),
        A = (F, D) => m0(-0.055, 0.055, D);
      if (
        (m === 0
          ? (M.add(i(C0(0.072 * w, 0.1), e.t(f.upper), { pos: [0, -0.06, 0] })),
            (f.shoulder ?? f.upper) !== f.upper &&
              M.add(i(h0(0.085 * w, m ? 7 : 5, m ? 2 : 1), e.t(f.shoulder), { scale: [1, 0.8, 1] })))
          : (f.shoulder ?? f.upper) === f.upper
            ? M.add(
                l(
                  Dt(
                    i(
                      y('upperArm15|' + w, () =>
                        H([g(k(0.085 * w, 14, 10), [0, 0, 0], null, [0.94, 0.92, 1]), k1(w)]),
                      ),
                      e.t(f.upper),
                    ),
                    E,
                    Z,
                  ),
                  f.upper,
                ),
              )
            : (M.add(
                i(
                  m === 2 ? k(0.085 * w, 14, 10) : h0(0.085 * w, 7, 2),
                  e.t(f.shoulder),
                  m === 2 ? void 0 : { scale: [1, 0.8, 1] },
                ),
              ),
              M.add(l(Dt(i(k1(w), e.t(f.upper)), E, Z), f.upper))),
        m === 0)
      )
        f.wide
          ? E.add(i(b0(0.068 * w, 0.105 * w, 0.15, 12), e.t(f.forearm), { pos: [0, -0.06, 0] }))
          : E.add(i(C0(0.058 * w, 0.08), e.t(f.forearm), { pos: [0, -0.07, 0] }));
      else if (f.wide) {
        const F = f.sleeveGeo || Wr,
          D = l(
            Dt(i(F(w, !1), e.t(f.forearm)), M, (o0, U) => 0.75 * m0(-0.06, 0.04, U)),
            f.forearm,
          ),
          $ = Dt(
            i(F(w, !0), e.t(f.lining ?? Kt(f.forearm, 0.42)), { outline: !1 }),
            M,
            (o0, U) => 0.75 * m0(-0.06, 0.04, U),
          );
        if ((E.add(D, $), (r.sleeves ??= []).push(D, $), f.hem !== void 0)) {
          const o0 = Dt(i(F(w, 'hem'), e.t(f.hem)), M, (U, v) => 0.75 * m0(-0.06, 0.04, v));
          (E.add(o0), r.sleeves.push(o0));
        }
        E.add(i(A1(w * 0.72), e.t(f.hand), { outline: !1 }));
      } else E.add(l(Dt(i(A1(w), e.t(f.forearm)), M, A), f.forearm));
      f.cuff !== void 0 &&
        (m === 0
          ? E.add(i(bt(0.058 * w, 0.022 * w, 5), e.t(f.cuff), { pos: [0, -0.12, 0] }))
          : E.add(
              i(K0(0.062 * w, 0.02 * w, 6, 14), e.t(f.cuff), { pos: [0, -0.12, 0], rot: [B / 2, 0, 0] }),
            ));
      const G = new W();
      return (
        (G.position.y = -0.165),
        E.add(G),
        G.add(i(m === 0 ? k(0.08 * w, 14, 10) : Ga(b, w), e.t(f.hand))),
        [M, E, G]
      );
    };
  (([r.shR, r.elR, r.handR] = X(-1)), ([r.shL, r.elL, r.handL] = X(1)));
  const p = new W();
  ((p.position.y = 0.47), u.add(p));
  const L = new W();
  ((L.position.y = 0.37),
    p.add(L),
    (r.neck = p),
    (r.head = L),
    (r.headTop = L),
    L.add(u0(i(t.headGeo ? t.headGeo() : va(), e.t(t.face.skin), { outline: M0 }), 0.35)),
    m > 0 &&
      !t.headGeo &&
      u.add(
        u0(
          Dt(i(Dr(), e.t(t.face.skin), { outline: !1 }), p, (b, w) => m0(0.43, 0.53, w)),
          0.35,
        ),
      ),
    (r.eyes = Da(L, t.face)));
  const x = new R0();
  return (
    x.position.set(0, 0.26, 0.12),
    u.add(x),
    (r.anchors = { handR: r.handR, handL: r.handL, head: L, chest: x }),
    r
  );
}
function va() {
  if (m === 0) return y('head15', () => ee(10, 6, (e, n, o) => Kn(nt.set(e * et, n * at, o * Rt)).toArray()));
  const t = () =>
    ee(m === 2 ? 36 : 14, m === 2 ? 26 : 10, (e, n, o) => Kn(nt.set(e * et, n * at, o * Rt)).toArray());
  return y('head15', () => H([t(), Ws(-1), Ws(1)]));
}
function Ws(t) {
  const e = ee(_(12, 5, 6), _(10, 4, 4), (n, o, a) => {
    let s = n * 0.03,
      d = o * 0.078 - 0.012 * m0(-0.3, -1, o),
      u = a * 0.06 * (1 - 0.25 * m0(0, -1, o));
    return (n > 0 && (s -= 0.024 * Math.max(0, 1 - (o * o + a * a) * 1.25)), [s, d, u]);
  });
  return (
    t < 0 && (e.scale(-1, 1, 1), e.setIndex(new Q0(Gr(e.index), 1))),
    e.rotateY(t * -0.38),
    e.translate(t * 0.41, -0.05, -0.025),
    e.computeVertexNormals(),
    e
  );
}
function Gr(t) {
  const e = t.array.slice();
  for (let n = 0; n < e.length; n += 3) {
    const o = e[n + 1];
    ((e[n + 1] = e[n + 2]), (e[n + 2] = o));
  }
  return e;
}
function ot(t = 0.45, e = 0.445, n = 0.52) {
  return y(`hcap|${t}|${e}|${n}`, () =>
    g(lt(e, 26, 12, 0, r0, 0, B * n, 10, 3, 14, 5), [0, 0.01, -0.01], [-t, 0, 0], [1, Bt, st]),
  );
}
function H0(t, e, n, o = 0.86) {
  tt.set(t[0], t[1], t[2]).normalize();
  const a = [tt.x * et * o, tt.y * at * o, tt.z * Rt * o];
  return K(a, t, e, n);
}
function T0(t, e, n, o = 0.25, a = 0.18, s = 0.5) {
  const d = gt(t, o, -0.03);
  return K(d, [t * a * 3, -1, s], e, n);
}
const xo = () =>
    g(
      lt(0.47, 26, 16, 0, r0, B * 0.27, B * 0.73, 9, 4, 14, 7),
      [0, 0, -0.01],
      [B / 2 + 0.12, 0, 0],
      [1, Bt, st],
    ),
  s1 = () =>
    y('archerMask', () =>
      g(
        lt(0.432, 22, 8, B * 0.12, B * 0.76, B * 0.635, B * 0.2, 7, 2, 11, 3),
        [0, 0, 0],
        [0, 0, 0],
        [1, Bt, st],
      ),
    );
function mo() {
  return y('gourd', () =>
    H([
      g(k(0.07, 14, 10), [0, -0.07, 0]),
      g(k(0.048, 12, 8), [0, 0.02, 0]),
      g(b0(0.012, 0.016, 0.04, 6), [0, 0.075, 0]),
    ]),
  );
}
function L0(t, e, n, o, a, s = 0.028, d = N) {
  const u = t0(new W());
  return (
    u.position.set(n[0], n[1], n[2]),
    t.add(u),
    m === 0
      ? u.add(i(ht(o, a), so(e.color.getHex(), _0), { pos: [0, -a / 2, 0], outline: d }))
      : u.add(i(f0(o, a, s), e, { pos: [0, -a / 2, 0], outline: d })),
    u
  );
}
function jt(t, e, n = !1, o = r0, a = 22) {
  const s = _(a, Math.max(5, Math.round(a * 0.32)), Math.max(7, Math.round(a * 0.5)));
  return y(`furRoll|${t}|${e}|${n}|${o}|${s}`, () => {
    const d =
        m === 2
          ? [
              [t - e * 0.35, -e * 0.85],
              [t + e * 0.65, -e * 0.7],
              [t + e, e * 0.05],
              [t + e * 0.6, e * 0.78],
              [t - e * 0.3, e],
            ]
          : m
            ? [
                [t - e * 0.3, -e * 0.85],
                [t + e * 1.05, -e * 0.05],
                [t - e * 0.25, e],
              ]
            : [
                [t, -e * 0.8],
                [t + e, 0],
                [t, e * 0.9],
              ],
      u = o >= r0 - 1e-6,
      c = u ? 0 : B - o / 2,
      r = P0(d, s, c, o);
    if (n && m > 0) {
      const h = r.attributes.position;
      for (let l = 0; l < h.count; l++) {
        const R = h.getX(l),
          S = h.getZ(l),
          f = Math.hypot(R, S);
        if (f < 1e-6) continue;
        let X = Math.atan2(R, S) - c;
        X = ((X % r0) + r0) % r0;
        const p = Math.round(X / (o / s)) % 2 ? 1.32 : 0.86,
          L = t + (f - t) * p;
        h.setXYZ(l, (R / f) * L, h.getY(l) * (p > 1 ? 1.12 : 0.94), (S / f) * L);
      }
      r.computeVertexNormals();
    }
    return r;
  });
}
function Ca(t, e, n, o = 0, a = 0.9) {
  const s = _(20, 7, 11);
  return y(`capelet|${t}|${e}|${n}|${o}|${a}|${s}`, () => {
    const d =
        m === 2
          ? [
              [e, -n],
              [e * 0.97, -n * 0.6],
              [e * 0.87, -n * 0.3],
              [t + (e - t) * 0.45, -n * 0.08],
              [t, 0],
            ]
          : m
            ? [
                [e, -n],
                [e * 0.92, -n * 0.42],
                [t + (e - t) * 0.42, -n * 0.07],
                [t, 0],
              ]
            : [
                [e, -n],
                [e * 0.88, -n * 0.36],
                [t, 0],
              ],
      u = P0(d, s);
    if (o) {
      const c = u.attributes.position;
      for (let r = 0; r < s; r++) c.setY(r, -n - (r % 2 ? o : 0) - ((r * 7) % 3) * o * 0.22);
    }
    return (u.scale(1, 1, a), u.computeVertexNormals(), u);
  });
}
function Oa(t) {
  const e = t.clone(),
    n = e.index.array,
    o = e.attributes.normal.array;
  for (let a = 0; a < n.length; a += 3) {
    const s = n[a + 1];
    ((n[a + 1] = n[a + 2]), (n[a + 2] = s));
  }
  for (let a = 0; a < o.length; a++) o[a] = -o[a];
  return e;
}
function qt(t, e, n = {}) {
  t.torso.add(
    i(jt(n.R ?? 0.18, n.t ?? 0.075, !0, r0, n.segs ?? 22), t.M.t(e), {
      outline: n.outline ?? N,
      pos: [0, n.y ?? 0.45, n.z ?? 0],
      rot: [n.tilt ?? 0.12, 0, 0],
      scale: [1, 1, 0.92],
    }),
  );
}
function ke(t, e, n = {}) {
  const o = n.rT ?? 0.15,
    a = n.rB ?? 0.39,
    s = n.h ?? 0.26,
    d = n.y ?? 0.5,
    u = n.sz ?? 0.9;
  (t.torso.add(i(Ca(o, a, s, n.jag ?? 0, u), t.M.t(e), { outline: M0, pos: [0, d, 0] })),
    n.trim !== void 0 &&
      m === 2 &&
      t.torso.add(
        i(jt(a - 0.005, n.trimT ?? 0.035, !0, r0, 24), t.M.t(n.trim), {
          outline: !1,
          pos: [0, d - s, 0],
          scale: [1, 1, u],
        }),
      ));
}
function qe(t, e) {
  const { M: n, torso: o } = t,
    a = s0,
    s = e.arc ?? B * 0.72,
    d = _(12, 3, 6),
    u = (x, b, w, M, E) =>
      y(`cloak|${x}|${b}|${w}|${s}|${M}|${d}|${E}`, () => {
        if (E) return Oa(u(x, b, w, M, !1));
        const Z = P0(
          m === 2
            ? [
                [b, -w],
                [(x + b) / 2, -w / 2],
                [x, 0],
              ]
            : [
                [b, -w],
                [x, 0],
              ],
          d,
          B - s / 2,
          s,
        );
        if (M) {
          const A = Z.attributes.position;
          for (let G = 0; G <= d; G++) A.setY(G, -w - (G % 2 ? M : 0) - ((G * 5) % 3) * M * 0.2);
        }
        return (Z.scale(1, 1, a).translate(0, 0, x * a), Z.computeVertexNormals(), Z);
      }),
    { rT: c, rM: r, rB: h, L1: l, L2: R } = e,
    S = t0(new W());
  (S.position.set(0, e.y ?? 0.44, -c * a),
    o.add(S),
    S.add(i(u(c, r, l, 0, !1), n.t(e.color), { outline: N })),
    S.add(i(u(c, r, l, 0, !0), n.t(e.lining ?? e.color), { outline: !1 })));
  const f = 0.03,
    X = r - ((r - c) * f) / l + 0.006,
    p = t0(new W());
  (p.position.set(0, -l + f, (c - X) * a),
    S.add(p),
    p.add(i(u(X, h, R + f, e.jag ?? 0, !1), n.t(e.color), { outline: N })),
    p.add(i(u(X, h, R + f, e.jag ?? 0, !0), n.t(e.lining ?? e.color), { outline: !1 })),
    e.trim !== void 0 &&
      p.add(
        i(jt(h, e.trimT ?? 0.04, !0, s + 0.06, 16), n.t(e.trim), {
          outline: m ? N : !1,
          pos: [0, -(R + f) - (e.jag ?? 0) * 0.5, X * a],
          scale: [1, 1, a],
        }),
      ));
  const L = {
    up: S,
    lo: p,
    min: e.min ?? 0.03,
    k: e.k ?? 1,
    deadA: e.deadA ?? -0.12,
    deadB: e.deadB ?? -0.1,
  };
  return (t.sec.push((x) => Na(x, L)), L);
}
function Na(t, e) {
  var S;
  const n = t.time + t.seed,
    o = t.P,
    a = t.run;
  let s = 0,
    d = 0;
  if (t.act === 'dash' || t.act === 'spin') {
    const f = t.actT / t.actDur,
      X = j(0, 0.18, f) * (1 - j(0.78, 1, f));
    t.act === 'dash' ? (s = X) : (d = X);
  }
  const u = ((S = t.wind) == null ? void 0 : S.strength) || 0,
    c = Math.max(a, s, d, u * 0.77),
    r = Math.sin(n * 1.7) * 0.025 + (Math.sin(n * 8.3) * 0.05 + Math.sin(n * 13.1) * 0.03) * c;
  let h = 0.07 + a * 0.5 + s * 0.62 + d * 0.7 + r - o[Et] - o[ge] + 0.13 * u * (1 - a * 0.65);
  h = Math.max(h, e.min - o[ge], -0.05);
  let l =
    0.05 + a * 0.2 + s * 0.42 + d * 0.3 + Math.sin(n * 1.7 - 0.9) * 0.035 + Math.sin(n * 10.7 - 1) * 0.1 * c;
  const R = t.deadAmt;
  (R > 0 && ((h += (e.deadA - o[ge] - h) * R), (l += (e.deadB - l) * R)),
    e.up.rotation.set(h * e.k, 0, Math.sin(n * 1.3) * 0.02 * (1 - c)),
    e.lo.rotation.set(l * e.k, 0, (Math.sin(n * 2.3 + 0.7) * 0.05 * c + Math.sin(n * 1.1) * 0.015) * e.k));
}
function bn(t, e, n = {}) {
  const { M: o, head: a } = t;
  (a.add(
    i(jt(n.R ?? 0.43, n.t ?? 0.06, !0, r0, 22), o.t(e), {
      outline: N,
      pos: [0, n.y ?? 0.07, n.z ?? -0.02],
      rot: [n.tilt ?? -0.32, 0, 0],
      scale: [1, 1, st],
    }),
  ),
    n.puffs !== !1 &&
      a.add(
        i(
          y('wEarPuffs', () =>
            H(
              [-1, 1].map((s) =>
                g(
                  m === 2 ? k(0.1, 8, 6) : h0(0.1, m ? 5 : 4, m ? 2 : 1),
                  [s * 0.41, -0.06, -0.02],
                  null,
                  [0.62, 1, 0.92],
                ),
              ),
            ),
          ),
          o.t(n.puff ?? e),
          { outline: N },
        ),
      ));
}
function wo(t, e) {
  const { M: n, head: o } = t,
    a = new W();
  (a.position.set(0, e.y ?? 0, e.z ?? -0.015),
    (a.rotation.x = e.tilt ?? -0.26),
    o.add(a),
    m || a.scale.setScalar(1.05));
  const s = e.r ?? 0.47,
    d = e.theta ?? 0.4;
  a.add(
    i(
      y(`wHatDome|${s}|${d}|${e.sy ?? 1}`, () =>
        g(lt(s, 18, 8, 0, r0, 0, B * d, 8, 3, 10, 4), null, null, [1, Bt * (e.sy ?? 1), st]),
      ),
      n.t(e.crown),
      { outline: M0 },
    ),
  );
  const u = s * Math.cos(B * d) * Bt * (e.sy ?? 1),
    c = s * Math.sin(B * d);
  return (
    (a.userData.brimY = u),
    (a.userData.brimR = c),
    a.add(i(jt(c, e.t ?? 0.065, !0, r0, 22), n.t(e.fur), { outline: N, pos: [0, u, 0], scale: [1, 1, st] })),
    e.knob !== void 0 &&
      m &&
      a.add(
        i(m === 2 ? k(0.06, 8, 6) : h0(0.065, 5, 1), n.t(e.knob), {
          outline: m === 2 ? N : !1,
          pos: [0, s * Bt * (e.sy ?? 1) + 0.02, 0],
        }),
      ),
    e.flaps !== void 0 && gn(t, e.flaps),
    a
  );
}
function gn(t, e, n = 0) {
  t.head.add(
    i(
      y('wEarFlaps|' + n, () =>
        H(
          [-1, 1].map((o) =>
            g(
              m === 2 ? k(0.1, 8, 6) : h0(0.1, m ? 5 : 4, m ? 2 : 1),
              [o * (0.425 + n), -0.07, -0.03],
              [0, 0, o * 0.12],
              [0.42, 1.45, 1.05],
            ),
          ),
        ),
      ),
      t.M.t(e),
      { outline: m ? N : !1 },
    ),
  );
}
function me(t, e, n = 0.083, o = 0.032) {
  if (!(m < 2))
    for (const a of [t.kneeR, t.kneeL])
      a.add(i(jt(n, o, !0, r0, 12), t.M.t(e), { outline: !1, pos: [0, -0.03, 0] }));
}
function Mo(t, e, n = 0.1, o = 0.03, a = -0.14) {
  if (!(m < 2))
    for (const s of [t.elR, t.elL]) s.add(i(jt(n, o, !0, r0, 12), t.M.t(e), { outline: !1, pos: [0, a, 0] }));
}
function za() {
  return y('heroHair', () => {
    const t = [ot(0.45)],
      e = [
        [0.1, 1, -0.5, 0.2, 0.13],
        [-0.62, 0.68, -0.5, 0.21, 0.125],
        [0.66, 0.62, -0.45, 0.19, 0.12],
        [-0.3, 0.3, -1, 0.2, 0.125],
        [0.35, 0.25, -1, 0.18, 0.12],
        [-0.92, 0.3, -0.2, 0.16, 0.11],
        [0.94, 0.25, -0.12, 0.15, 0.11],
        [0, -0.2, -1, 0.17, 0.12],
        [-0.32, 0.95, 0.42, 0.18, 0.11],
        [0.38, 0.93, 0.3, 0.15, 0.1],
      ];
    for (const n of m ? e : e.slice(0, 7)) t.push(H0(n, n[3], n[4], 0.84));
    return (
      t.push(T0(-0.18, 0.17, 0.1, 0.26), T0(-0.01, 0.2, 0.11, 0.29), T0(0.16, 0.15, 0.09, 0.25)),
      t.push(
        K([-0.36, 0.08, 0.12], [-0.12, -1, 0.15], 0.2, 0.075),
        K([0.36, 0.08, 0.12], [0.12, -1, 0.15], 0.2, 0.075),
      ),
      t.push(g(k(0.11, 14, 10), [0, 0.39, -0.15])),
      t.push(K([0, 0.43, -0.2], [0, 0.45, -0.9], 0.19, 0.08)),
      H(t)
    );
  });
}
function vr() {
  return y('heroHairW', () => {
    const t = [ot(0.45)],
      e = [
        [0, -0.25, -1, 0.17, 0.12],
        [-0.55, -0.15, -0.85, 0.16, 0.11],
        [0.55, -0.2, -0.85, 0.15, 0.11],
      ];
    m && e.push([-0.95, 0.05, 0.1, 0.13, 0.09], [0.95, 0.02, 0.15, 0.12, 0.09]);
    for (const n of e) t.push(H0(n, n[3], n[4], 0.84));
    return (
      t.push(T0(-0.18, 0.17, 0.1, 0.26), T0(-0.01, 0.2, 0.11, 0.29), T0(0.16, 0.15, 0.09, 0.25)),
      t.push(
        K([-0.36, 0.08, 0.12], [-0.12, -1, 0.15], 0.2, 0.075),
        K([0.36, 0.08, 0.12], [0.12, -1, 0.15], 0.2, 0.075),
      ),
      H(t)
    );
  });
}
const Ia = [
    { scarf: 10566449, belt: 13610610, patch: 7311278, hair: 3877413, skin: 15978414 },
    { scarf: 4165584, belt: 5153752, patch: 13280888, hair: 2499120, skin: 15978414 },
    { scarf: 6075746, belt: 7127152, patch: 7311278, hair: 5913126, skin: 15253660 },
    { scarf: 13787519, belt: 14183050, patch: 7311278, hair: 4859440, skin: 16176312 },
    { scarf: 9663444, belt: 10847200, patch: 13280888, hair: 3877413, skin: 15978414 },
    { scarf: 10666546, belt: 11850814, patch: 7311278, hair: 2499120, skin: 15978414 },
    { scarf: 3388323, belt: 4179124, patch: 13280888, hair: 5913126, skin: 15253660 },
    { scarf: 12896978, belt: 14015458, patch: 7311278, hair: 4859440, skin: 16176312 },
  ],
  Ae = [14263361, 5153752, 7127152, 14183050, 10847200, 11850814, 4179124, 14015458],
  bo = 10135482,
  Pa = ['caibang', 'thieulam', 'vodang', 'ngami', 'ngudoc'];
function Mt(t = {}) {
  (F0(t), $e(t));
  const e = Math.max(0, Math.min(7, t.variant | 0));
  switch (t.sect) {
    case 'thieulam':
      return C2(t, e);
    case 'vodang':
      return X2(t, e);
    case 'ngami':
      return m2(t, e);
    case 'ngudoc':
      return Z2(t, e);
  }
  const n = Ia[e],
    o = t.build === 'bong',
    a = n.skin,
    s = n.hair,
    d = 9268039,
    u = 5981750,
    c = 14866104,
    r = n.scarf,
    h = e ? new St(c).lerp(new St(n.belt), 0.55).getHex() : c,
    l = Tt,
    R = 10323561,
    S = 14930864,
    f = 6968384,
    X = D0({
      top: d,
      skirt: { color: d, bot: 0.345, len: 0.27, jag: 0.055 },
      legs: l
        ? { thigh: u, shin: S, foot: 6178354, sole: 13807978 }
        : { thigh: u, shin: c, foot: a, sole: 13807978 },
      arms: l ? { upper: d, forearm: h, hand: h } : { upper: a, forearm: h, hand: a },
      face: {
        skin: a,
        eyeColor: 2759190,
        iris: 8014378,
        eyeW: 0.072,
        eyeH: 0.104,
        brow: { color: s, angle: 0.2, r: 0.019, len: 0.085, dy: 0.05 },
        mouth: 'open',
        blush: !0,
      },
    }),
    { M: p, torso: L, rig: x, head: b, tw: w } = X;
  b.add(Ve(u0(i(l ? vr() : za(), p.t(s), { outline: N }), 0.5)));
  let M;
  if (l) {
    const z = wo(X, { crown: 8218192, fur: S, flaps: S, tilt: -0.34, theta: 0.4, r: 0.48 });
    (z.add(i(c0(0.4, 0.03, 5, 24, 10), p.t(r), { pos: [0, 0.24, 0], rot: [B / 2, 0, 0], scale: [1, st, 1] })),
      m > 0 &&
        z.add(
          i(f0(0.12, 0.1, 0.012), p.t(n.patch), {
            outline: !1,
            pos: [-0.17, 0.33, 0.25],
            rot: [-0.75, -0.45, 0.25],
          }),
        ),
      m > 0 &&
        z.add(
          i(f0(0.1, 0.09, 0.012), p.t(f), { outline: !1, pos: [0.26, 0.3, -0.2], rot: [0.6, 2.4, -0.2] }),
        ),
      (M = L0(z, p.t(r), [0.05, 0.18, -0.39], 0.05, 0.16, 0.02)));
  } else
    (b.add(i(K0(0.08, 0.03, 6, 16), p.t(r), { pos: [0, 0.34, -0.13], rot: [B / 2 + 0.45, 0, 0] })),
      (M = L0(b, p.t(r), [0.04, 0.33, -0.21], 0.05, 0.14, 0.02)));
  const E = (z, J, P, Q, a0, w0 = L) => {
    const E0 = new W();
    (Vt(E0, J, P, w, 0.006),
      w0.add(E0),
      m === 0
        ? E0.add(i(ht(Q, Q * 0.9), p.t(z), { rot: [0, 0, a0], pos: [0, 0, 0.012] }))
        : E0.add(i(f0(Q, Q * 0.9, 0.012), p.t(z), { rot: [0, 0, a0] })));
  };
  if (
    (E(n.patch, 0.55, 0.26, 0.11, 0.2),
    m > 0 && E(10766394, -0.85, 0.12, 0.1, -0.25),
    m > 0 && E(13280888, 2.6, 0.3, 0.12, 0.1),
    m > 0)
  ) {
    const z = new W(),
      J = -0.25,
      P = 0.31;
    (z.position.set(Math.sin(J) * P, -0.12, Math.cos(J) * P * s0 + 0.01),
      z.rotation.set(-0.2, J, 0),
      z.add(i(f0(0.1, 0.09, 0.012), p.t(13280888), { rot: [0, 0, 0.3] })),
      x.add(z));
  }
  const Z = n.belt;
  if (
    (m === 0
      ? L.add(i(c0(0.283, 0.024), p.t(Z), { pos: [0, 0.02, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] }))
      : L.add(
          i(
            y('ropeBelt', () =>
              H([
                g(K0(0.283, 0.022, 6, 30), [0, 0, 0], [B / 2, 0, 0], [1, s0, 1]),
                g(k(0.042, 10, 8), [0.13, -0.005, 0.225]),
                S0([0.14, -0.01, 0.235], [0.16, -0.13, 0.26], 0.016, 5),
              ]),
            ),
            p.t(Z),
            { pos: [0, 0.02, 0] },
          ),
        ),
    !o)
  ) {
    L.add(
      i(c0(0.268, 0.016, 5, 28), p.t(6111273), {
        pos: [0, 0.24, 0],
        rot: [B / 2, 0.62, 0],
        scale: [1, s0, 1],
      }),
    );
    const z = y('bambooStaff', () => {
      const P = [new l0(0.036, 0.036, 1.5, _(9, 5, 6))];
      if (m > 0)
        for (const Q of [-0.55, -0.2, 0.15, 0.5])
          P.push(g(K0(0.037, 0.011, 5, 12), [0, Q, 0], [B / 2, 0, 0]));
      return H(P);
    });
    L.add(i(z, p.t(8365646), { pos: [0, 0.22, -0.3], rot: [0.12, 0, 0.66] }));
  }
  if (l) {
    ke(X, R, { rT: 0.15, rB: 0.4, h: 0.27, y: 0.47, jag: 0.045 });
    const z = (J, P, Q, a0, w0, E0) => {
      const k0 = new W();
      (k0.position.set(Math.sin(P) * 0.36, Q, Math.cos(P) * 0.36 * 0.9),
        k0.rotation.set(E0, P, 0),
        L.add(k0),
        k0.add(
          i(m ? f0(a0, a0 * 0.9, 0.012) : ht(a0, a0 * 0.9), p.t(J), {
            outline: !1,
            rot: [0, 0, w0],
            pos: [0, 0, m ? 0 : 0.008],
          }),
        ));
    };
    (z(n.patch, 0.7, 0.3, 0.12, 0.2, -0.5),
      m > 0 && (z(10766394, -2.3, 0.31, 0.11, -0.3, -0.45), z(S, 2.8, 0.28, 0.1, 0.4, -0.4)));
  }
  l
    ? L.add(
        i(
          y('heroScarfW', () =>
            H([
              g(K0(0.185, 0.078, 8, 20), [0, 0, 0], [B / 2 + 0.12, 0, 0], [1, 0.92, 1]),
              g(k(0.06, 10, 8), [0.11, -0.04, 0.18], null, [1, 0.85, 0.8]),
            ]),
          ),
          p.t(r),
          { pos: [0, 0.47, 0.01] },
        ),
      )
    : L.add(
        i(
          y('heroScarf', () =>
            H([
              g(K0(0.165, 0.07, 8, 20), [0, 0, 0], [B / 2 + 0.12, 0, 0], [1, 0.92, 1]),
              g(k(0.05, 10, 8), [0.1, -0.03, 0.16], null, [1, 0.85, 0.8]),
            ]),
          ),
          p.t(r),
          { pos: [0, 0.43, 0.01] },
        ),
      );
  const A = p.t(r),
    G = l ? -0.08 : 0,
    F = l ? 0.5 : 0,
    D = L0(L, A, [-0.06, 0.45 + (l ? 0.03 : 0), -0.17 + G], 0.1, m ? 0.2 : 0.34),
    $ = m ? L0(D, A, [0, -0.2, 0], 0.09, 0.17) : new R0(),
    o0 = L0(L, A, [0.07, 0.44 + (l ? 0.03 : 0), -0.16 + G], 0.09, m ? 0.16 : 0.28),
    U = m ? L0(o0, A, [0, -0.16, 0], 0.08, 0.15) : new R0();
  l && me(X, S);
  const v = t0(new W());
  (v.position.set(0.27, 0, 0.1),
    x.add(v),
    v.add(i(mo(), p.t(14394954), { pos: [0, -0.05, 0] })),
    m > 0 &&
      v.add(i(K0(0.035, 0.009, 4, 10), p.t(r), { outline: !1, pos: [0, -0.035, 0], rot: [B / 2, 0, 0] })));
  let C = null,
    O = null;
  if (o) {
    const z = new W();
    (X.handR.add(z),
      (X.weaponR = z),
      z.add(i(Ir(), p.t(Cr))),
      z.add(i(Pr(), p.t(Or), { outline: !1 })),
      z.add(i(Ur(), p.t(Nr), { outline: !1 })),
      (O = new R0()),
      O.position.set(0, Rn, 0),
      z.add(O),
      m > 0 && ((C = t0(new W())), C.position.set(0, Rn - 0.2, 0), z.add(C), C.add(i(go(), p.t(zr)))));
  }
  const I = t0(X.handR),
    e0 = t0(X.handL),
    q = X.root;
  return (
    X.sec.push((z) => {
      const J = z.time + z.seed,
        P = z.run;
      ((D.rotation.x = 0.35 + F + P * 0.95 + Math.sin(J * 2.1) * 0.07 + Math.sin(J * 11) * 0.08 * P),
        (D.rotation.z = Math.sin(J * 1.3) * 0.08 - 0.08),
        ($.rotation.x = 0.12 + P * 0.25 + Math.sin(J * 2.1 - 0.9) * 0.12 + Math.sin(J * 13 - 1) * 0.22 * P),
        (o0.rotation.x =
          0.28 + F + P * 0.85 + Math.sin(J * 2.4 + 1) * 0.07 + Math.sin(J * 12 + 2) * 0.09 * P),
        (o0.rotation.z = Math.sin(J * 1.1 + 1) * 0.08 + 0.1),
        (U.rotation.x = 0.1 + P * 0.3 + Math.sin(J * 2.4 + 0.2) * 0.12 + Math.sin(J * 14 + 1) * 0.25 * P),
        (v.rotation.x = Math.sin(z.runPh) * 0.35 * P + Math.sin(J * 1.7) * 0.04),
        (v.rotation.z = Math.cos(z.runPh) * 0.12 * P),
        M.rotation.set(0.7 + Math.sin(J * 2.7) * 0.12 + P * 0.5, 0, -0.3 + Math.sin(J * 1.9) * 0.1));
      let Q = 1,
        a0 = 1;
      if (z.act) {
        const w0 = z.actT / z.actDur;
        if (z.act === 'attack' || z.act === 'attack2') {
          const E0 = 0.45 * j(0.3, 0.42, w0) * (1 - j(0.62, 1, w0));
          z.act === 'attack' ? (Q += E0) : (a0 += E0);
        } else
          z.act === 'cast'
            ? (Q = a0 = 1 + 0.32 * j(0, 0.15, w0) * (1 - j(0.93, 1, w0)))
            : z.act === 'castUp' && (Q = 1 + 0.4 * j(0.05, 0.25, w0));
      }
      (o && ((Q = a0 = 1), C && Le(C, q, 1, P * 0.7 + Math.sin(J * 2.4) * 0.15, Math.sin(J * 1.9) * 0.18)),
        I.scale.setScalar(Q),
        e0.scale.setScalar(a0));
    }),
    o
      ? ((X.anchors.weaponTip = O),
        Z0(X, {
          style: 'drunkStaff',
          radius: 0.5,
          holdR: !0,
          ...qa,
          rest: Y({
            SRX: -0.32,
            SRZ: 0.5,
            ERX: -0.85,
            WR: 0.2,
            SLX: -0.15,
            SLZ: 0.32,
            ELX: -0.75,
            HX: 0.04,
            HZ: 0.08,
          }),
          opts: t,
          key: 'heroBong' + e,
        }))
      : ((X.anchors.weaponTip = X.handR), Z0(X, { style: 'palm', radius: 0.45, opts: t, key: 'hero' + e }))
  );
}
const Ks = -0.55,
  Rn = 1.4,
  Cr = 13949310,
  Or = 6713390,
  Nr = 3120754,
  zr = 5226382;
function Ir() {
  return y('cbStaff', () => g(new l0(0.031, 0.036, Rn - Ks, _(9, 5, 6), 1, m === 0), [0, (Rn + Ks) / 2, 0]));
}
function Pr() {
  return y('cbNodes', () =>
    H(
      (m === 2 ? [-0.4, -0.13, 0.3, 0.66, 1] : m ? [-0.3, 0.42, 0.95] : [0.6]).map((e) =>
        g(new l0(0.0395, 0.0405, 0.028, _(8, 4, 4), 1, !0), [0, e, 0]),
      ),
    ),
  );
}
function Ur() {
  return y('cbBand', () => g(new l0(0.041, 0.041, 0.075, _(8, 5, 5), 1, !0), [0, Rn - 0.165, 0]));
}
function go() {
  return y('lightTassel', () =>
    H([
      g(new l0(0.006, 0.006, 0.07, 3, 1, !0), [0, -0.035, 0]),
      g(h0(0.02, m ? 5 : 4, 1), [0, -0.075, 0]),
      g(new yt(0.032, 0.12, _(7, 4, 5), 1, m < 2), [0, -0.15, 0]),
    ]),
  );
}
function We(t, e) {
  t.run < 0.001 || ((e[ct] += 0.07 * t.run * Math.sin(t.runPh)), (e[Jn] += 0.05 * t.run * Math.cos(t.runPh)));
}
function Ua(t, e) {
  t.run < 0.001 || ((e[mt] -= 0.07 * t.run * Math.sin(t.runPh)), (e[lo] -= 0.05 * t.run * Math.cos(t.runPh)));
}
const a1 = Y({ SRX: -0.28, SRZ: 0.58, ERX: -1.17, WR: 0.83 }),
  $a = { runPose: Y({ WR: 0.8, SLX: 0.26, SLZ: 0.42, ELX: -0.82 }, a1), preAct: We },
  Va = {
    runPose: Y({ SRX: -0.24, SLX: -0.24, SRZ: 0.55, SLZ: 0.55, ERX: -1.12, ELX: -1.12, WR: 0.7, WL: 0.7 }),
    preAct(t, e) {
      (We(t, e), Ua(t, e));
    },
  };
function ja(t, e) {
  (We(t, e), (e[zt] -= 0.18 * t.run), (e[wt] += 0.18 * t.run));
}
const qa = {
  stride: 0.8,
  runHz: 1.6,
  waddle: 0.07,
  preAct: $r,
  runPose: Y({ SRX: -0.46, SRZ: 0.72, ERX: -1.24, WR: 0.31 }),
};
function $r(t, e) {
  ja(t, e);
  const n = t.time + t.seed,
    o = 1 - 0.6 * t.run,
    a = Math.sin(n * 1.15);
  ((e[Zt] += a * 0.07 * o),
    (e[_t] -= Math.sin(n * 1.15 - 0.6) * 0.05 * o),
    (e[Ut] += Math.sin(n * 1.15 - 1.1) * 0.09 * o),
    (e[ue] += Math.sin(n * 0.6) * 0.08 * o),
    (e[Un] += Math.sin(n * 0.85) * 0.02 * o));
}
const Kt = (t, e) => new St(t).multiplyScalar(e).getHex(),
  sn = new Ue(),
  Vr = new Ue(),
  jr = new to();
function Le(t, e, n, o, a) {
  sn.identity();
  for (let s = t.parent; s && s !== e; s = s.parent) sn.premultiply(s.quaternion);
  (sn.invert().multiply(Vr.setFromEuler(jr.set(o, 0, a))), t.quaternion.identity().slerp(sn, n));
}
function yo(t, e, n, o, a = 0.5) {
  return y('hairSheet|' + t, () => {
    const s = _(10, 5, 7),
      d = [
        g(new l0(n, o, e, s, 1, !0), [0, -e / 2, 0]),
        K([0, -e, 0], [0, -1, 0], o * 0.9, o, s),
        g(k(n, s, 6), [0, 0, 0]),
      ];
    return H(d).scale(1, 1, a);
  });
}
function i1(t, e, n, o) {
  let a = 1,
    s = 1;
  if (t.act) {
    const d = t.actT / t.actDur;
    if (t.act === 'attack' || t.act === 'attack2') {
      const u = o * j(0.3, 0.42, d) * (1 - j(0.62, 1, d));
      t.act === 'attack' ? (a += u) : (s += u);
    } else
      t.act === 'cast'
        ? (a = s = 1 + o * 0.7 * j(0, 0.15, d) * (1 - j(0.93, 1, d)))
        : t.act === 'castUp' && (a = s = 1 + o * 0.6 * j(0.05, 0.25, d));
  }
  (e.scale.setScalar(a), n.scale.setScalar(s));
}
function qr(t, e, n, o, a, s, d = 0, u = 0.006) {
  const c = new W();
  return (
    Vt(c, n, o, t.tw, u),
    t.torso.add(c),
    m === 0
      ? c.add(i(ht(a, s), t.M.t(e), { outline: !1, rot: [0, 0, d], pos: [0, 0, 0.01] }))
      : c.add(i(f0(a, s, 0.012), t.M.t(e), { outline: !1, rot: [0, 0, d] })),
    c
  );
}
function ze(t, e, n, o, a = 0.009) {
  const s = _(10, 3, 5);
  return y(`tstrip|${t}|${e}|${o}`, () => {
    const d = [],
      u = [],
      c = [],
      r = [];
    for (const l of n) {
      const R = d.length / 3,
        S = [];
      let f = 0;
      for (let X = 0; X <= s; X++) {
        const p = (X / s) * (l.length - 1),
          L = Math.min(l.length - 2, Math.floor(p)),
          x = p - L,
          b = l[L][0] + (l[L + 1][0] - l[L][0]) * x,
          w = l[L][1] + (l[L + 1][1] - l[L][1]) * x,
          M = pt(w, e) + a;
        S.push([
          new X0(Math.sin(b) * M, w, Math.cos(b) * M * s0),
          new X0(Math.sin(b), 0, Math.cos(b) / s0).normalize(),
        ]);
      }
      for (let X = 0; X <= s; X++) {
        const [p, L] = S[X];
        if (
          (Ot.subVectors(S[Math.min(s, X + 1)][0], S[Math.max(0, X - 1)][0]).normalize(),
          tt
            .crossVectors(L, Ot)
            .normalize()
            .multiplyScalar(o / 2),
          d.push(p.x - tt.x, p.y - tt.y, p.z - tt.z, p.x + tt.x, p.y + tt.y, p.z + tt.z),
          u.push(L.x, L.y, L.z, L.x, L.y, L.z),
          X && (f += p.distanceTo(S[X - 1][0])),
          r.push(f, 0, f, 1),
          X)
        ) {
          const x = R + X * 2;
          c.push(x - 2, x, x - 1, x - 1, x, x + 1);
        }
      }
    }
    const h = new Lt();
    return (
      h.setAttribute('position', new O0(d, 3)),
      h.setAttribute('normal', new O0(u, 3)),
      h.setAttribute('uv', new O0(r, 2)),
      h.setIndex(c),
      h
    );
  });
}
function Ie(t, e, n, o, a = 0.012) {
  const s = _(12, 4, 6),
    d = m ? 3 : 2;
  return y(`tband|${t}|${e}|${o}`, () => {
    const u = [],
      c = [],
      r = [],
      h = [],
      l = (S, f) => {
        const X = f * (S.length - 1),
          p = Math.min(S.length - 2, Math.floor(X)),
          L = X - p;
        return [S[p][0] + (S[p + 1][0] - S[p][0]) * L, S[p][1] + (S[p + 1][1] - S[p][1]) * L];
      };
    for (const S of n) {
      const f = u.length / 3;
      let X = 0,
        p = 0,
        L = 0,
        x = 0;
      for (let b = 0; b <= s; b++) {
        const [w, M] = l(S, b / s),
          [E, Z] = l(S, Math.max(0, b - 1) / s),
          [A, G] = l(S, Math.min(s, b + 1) / s),
          F = pt(M, e);
        let D = (A - E) * F,
          $ = G - Z;
        const o0 = Math.hypot(D, $) || 1;
        ((D /= o0), ($ /= o0));
        {
          const U = pt(M, e) + a,
            v = Math.sin(w) * U,
            C = Math.cos(w) * U * s0;
          (b && (X += Math.hypot(v - p, M - L, C - x)), (p = v), (L = M), (x = C));
        }
        for (let U = 0; U < d; U++) {
          const v = (U / (d - 1) - 0.5) * o;
          h.push(X, U / (d - 1));
          const C = Math.min(0.465, M + D * v),
            O = w - ($ * v) / F,
            I = pt(C, e) + a;
          (u.push(Math.sin(O) * I, C, Math.cos(O) * I * s0),
            Ot.set(Math.sin(O), 0, Math.cos(O) / s0).normalize(),
            c.push(Ot.x, Ot.y, Ot.z));
        }
        if (b)
          for (let U = 0; U < d - 1; U++) {
            const v = f + (b - 1) * d + U,
              C = f + b * d + U;
            r.push(v, C, v + 1, v + 1, C, C + 1);
          }
      }
    }
    const R = new Lt();
    return (
      R.setAttribute('position', new O0(u, 3)),
      R.setAttribute('normal', new O0(c, 3)),
      R.setAttribute('uv', new O0(h, 2)),
      R.setIndex(r),
      R
    );
  });
}
function Bo(t, e, n = 0.045) {
  const { M: o, torso: a } = t;
  (a.add(
    i(c0(0.14, 0.026, 6, 20, 8), o.t(e), {
      pos: [0, 0.448, 0],
      rot: [B / 2 + 0.25, 0, 0],
      scale: [1, 0.92, 1],
    }),
  ),
    a.add(
      i(
        ze(
          'collar',
          t.tw,
          [
            [
              [0.95, 0.468],
              [0.35, 0.41],
              [-0.15, 0.33],
              [-0.55, 0.24],
              [-0.85, 0.15],
            ],
            [
              [-0.95, 0.468],
              [-0.42, 0.405],
              [-0.14, 0.35],
            ],
          ],
          n,
        ),
        o.t(e),
        { outline: !1 },
      ),
    ));
}
const Eo = Y({
    SRX: -2.45,
    SRZ: 0.85,
    ERX: -0.7,
    WR: -0.6,
    TY: -0.5,
    HY: 0.3,
    BX: -0.08,
    BY: -0.02,
    LRX: 0.25,
    LLX: -0.3,
  }),
  Zo = Y({
    SRX: -0.85,
    SRZ: -0.5,
    ERX: -0.1,
    WR: 2.15,
    TY: 0.6,
    HY: -0.4,
    BX: 0.22,
    BF: 0.16,
    BY: -0.08,
    SLX: 0.3,
    SLZ: 0.95,
    ELX: -0.45,
    LRX: -0.55,
    KR: 0.45,
    LLX: 0.45,
    KL: 0.15,
  }),
  Ja = Y({
    SRX: -1.4,
    SRZ: -0.9,
    ERX: -1.25,
    WR: 1.6,
    TY: 0.7,
    HY: -0.45,
    BX: 0.04,
    BY: -0.04,
    SLX: 0.25,
    SLZ: 0.65,
    ELX: -0.5,
    LRX: 0.3,
    LLX: -0.3,
  }),
  Yo = Y({
    SRX: -1.5,
    SRZ: 1.35,
    ERX: -0.04,
    WR: 1.6,
    TY: -0.65,
    HY: 0.35,
    BX: 0.14,
    BF: 0.1,
    BY: -0.06,
    LRX: 0.45,
    LLX: -0.45,
    KL: 0.3,
  }),
  Qa = Y({
    SRX: -1.62,
    SRZ: 0.06,
    ERX: -0.02,
    WR: 1.4,
    TY: 0.45,
    HY: -0.4,
    HX: -0.05,
    BX: 0.18,
    BF: 0.2,
    BY: -0.12,
    SLX: 0.25,
    SLZ: 1.3,
    ELX: -0.85,
    LRX: -0.8,
    KR: 0.65,
    LLX: 0.55,
    KL: 0.1,
  }),
  Ho = Y({
    SRX: -3,
    SRZ: 0.08,
    ERX: -0.06,
    WR: 0,
    TY: 0.1,
    HX: -0.45,
    BX: -0.12,
    TX: -0.06,
    BY: 0.03,
    LRZ: 0.1,
    LLZ: 0.1,
  }),
  ko = Y({
    SRX: -1.3,
    SRZ: 0.05,
    ERX: -0.05,
    WR: 2.2,
    HX: -0.08,
    BX: 0.36,
    TX: 0.08,
    BY: -0.13,
    LRX: -0.45,
    LLX: -0.45,
    KR: 0.62,
    KL: 0.62,
    LRZ: 0.3,
    LLZ: 0.3,
  });
W0.jian = {
  atk: [Eo, Zo],
  atk2: [Ja, Yo],
  cast: Qa,
  castUp: [Ho, ko],
  spin: Y({
    SRX: -1.35,
    SRZ: 1.15,
    ERX: -0.05,
    WR: 1.57,
    SLX: 0,
    SLZ: 1.45,
    ELX: -0.05,
    BX: 0.06,
    LRZ: 0.14,
    LLZ: 0.14,
    HY: 0,
    TY: 0,
  }),
};
const W1 = Y({
    BY: -0.03,
    TY: -0.45,
    HY: 0.3,
    HZ: 0.05,
    SRX: 0.4,
    SRZ: 0.3,
    ERX: -1.7,
    SLX: -1.4,
    SLZ: 0.5,
    ELX: -0.35,
    LRX: 0.2,
    LLX: -0.25,
    KL: 0.15,
  }),
  K1 = Y({
    BY: -0.02,
    BX: 0.12,
    BF: 0.18,
    TY: 0.5,
    HY: -0.4,
    HZ: -0.06,
    SRX: -1.55,
    SRZ: 0,
    ERX: -0.05,
    SLX: 0.55,
    SLZ: 1.05,
    ELX: -0.25,
    LRX: -0.35,
    KR: 0.15,
    LLX: 0.7,
    KL: 0.55,
  }),
  t2 = Y({
    BX: 0.1,
    BY: -0.05,
    BF: 0.06,
    HX: -0.08,
    SRX: -1.45,
    SLX: -1.7,
    SRZ: -0.06,
    SLZ: -0.06,
    ERX: -0.12,
    ELX: -0.3,
    LRX: -0.2,
    LLX: 0.45,
    KL: 0.4,
  }),
  e2 = Y({
    SRX: -2.95,
    SLX: -2.95,
    SRZ: -0.24,
    SLZ: -0.24,
    ERX: -0.3,
    ELX: -0.3,
    HX: -0.42,
    BX: -0.1,
    TX: -0.06,
    BY: 0.04,
    LRZ: 0.05,
    LLZ: 0.05,
  }),
  n2 = Y({
    SRX: -2.2,
    SLX: -2.2,
    SRZ: 1,
    SLZ: 1,
    ERX: -0.1,
    ELX: -0.1,
    HX: -0.2,
    BX: 0.02,
    BY: -0.02,
    TX: 0.02,
  });
W0.lotus = { atk: [W1, K1], atk2: [J0(W1), J0(K1)], cast: t2, castUp: [e2, n2], spin: U0 };
const o2 = Y({
    SRX: -1.3,
    SRZ: -0.75,
    ERX: -1.9,
    TY: 0.55,
    HY: -0.3,
    BX: -0.04,
    BY: -0.03,
    LRX: 0.2,
    LLX: -0.25,
  }),
  s2 = Y({
    SRX: -1.5,
    SRZ: 0.65,
    ERX: -0.05,
    TY: -0.5,
    HY: 0.35,
    BX: 0.12,
    BF: 0.12,
    BY: -0.05,
    LRX: -0.35,
    KR: 0.25,
    LLX: 0.4,
  }),
  a2 = Y({
    SLX: -2.7,
    SLZ: 0.35,
    ELX: -1.3,
    TY: -0.45,
    HY: 0.3,
    BX: -0.12,
    SRX: -0.35,
    SRZ: 0.35,
    ERX: -0.8,
    LLX: 0.3,
    LRX: -0.2,
  }),
  i2 = Y({
    SLX: -1.15,
    SLZ: -0.1,
    ELX: -0.08,
    TY: 0.5,
    HY: -0.3,
    BX: 0.25,
    BF: 0.18,
    BY: -0.07,
    SRX: 0.35,
    SRZ: 0.4,
    ERX: -0.6,
    LLX: -0.5,
    KL: 0.3,
    LRX: 0.4,
  }),
  Ao = Y({
    BX: 0.24,
    BY: -0.1,
    BF: 0.06,
    HX: -0.12,
    SRX: -1.25,
    SLX: -1.25,
    SRZ: 0.25,
    SLZ: 0.25,
    ERX: -0.45,
    ELX: -0.45,
    LRX: -0.3,
    LLX: 0.3,
    KR: 0.4,
    KL: 0.4,
    LRZ: 0.25,
    LLZ: 0.25,
  }),
  Wo = Y({
    SRX: -2.7,
    SLX: -2.6,
    SRZ: 0.45,
    SLZ: 0.55,
    ERX: -0.35,
    ELX: -0.5,
    HX: -0.4,
    BX: -0.14,
    TX: -0.06,
    BY: 0.03,
  }),
  Ko = Y({
    SRX: -0.85,
    SLX: -0.85,
    SRZ: 0.55,
    SLZ: 0.55,
    ERX: -0.05,
    ELX: -0.05,
    HX: 0.05,
    BX: 0.42,
    TX: 0.1,
    BY: -0.14,
    LRX: -0.45,
    LLX: -0.45,
    KR: 0.65,
    KL: 0.65,
    LRZ: 0.3,
    LLZ: 0.3,
  });
W0.venom = { atk: [o2, s2], atk2: [a2, i2], cast: Ao, castUp: [Wo, Ko], spin: U0 };
const Jr = Y({
    SRX: -1.3,
    SRZ: 1.2,
    ERX: -0.4,
    WR: 1.5,
    TY: -0.8,
    HY: 0.45,
    BZ: 0.14,
    BX: -0.04,
    BY: -0.04,
    SLX: 0.35,
    SLZ: 0.7,
    ELX: -0.7,
    LRZ: 0.18,
    LLZ: 0.18,
    LRX: 0.2,
    LLX: -0.2,
  }),
  Qr = Y({
    SRX: -1.4,
    SRZ: -0.85,
    ERX: -0.18,
    WR: 1.55,
    TY: 0.85,
    HY: -0.4,
    HZ: -0.12,
    BZ: -0.16,
    BX: 0.16,
    BF: 0.12,
    BY: -0.1,
    SLX: 0.55,
    SLZ: 1,
    ELX: -0.35,
    LRZ: 0.22,
    LLZ: 0.22,
    KR: 0.3,
    KL: 0.38,
  }),
  t5 = Y({
    SRX: 0.4,
    SRZ: 0.3,
    ERX: -1.65,
    WR: 1.57,
    TY: -0.6,
    HY: 0.45,
    BX: -0.1,
    BZ: 0.12,
    BY: -0.05,
    SLX: -1,
    SLZ: 0.15,
    ELX: -0.9,
    LRX: 0.3,
    LLX: -0.3,
    KR: 0.25,
    KL: 0.15,
  }),
  e5 = Y({
    SRX: -1.55,
    SRZ: 0.06,
    ERX: -0.04,
    WR: 1.5,
    TY: 0.5,
    HY: -0.35,
    HZ: 0.1,
    BX: 0.26,
    BF: 0.24,
    BY: -0.11,
    BZ: -0.1,
    SLX: 0.45,
    SLZ: 0.85,
    ELX: -0.5,
    LRX: -0.65,
    KR: 0.55,
    LLX: 0.5,
    KL: 0.2,
  });
W0.drunkStaff = {
  atk: [Jr, Qr],
  atk2: [t5, e5],
  cast: Y({
    BX: 0.16,
    BF: 0.08,
    BY: -0.05,
    BZ: 0.08,
    HX: -0.22,
    HZ: 0.1,
    TY: -0.2,
    SLX: -1.75,
    SLZ: -0.55,
    ELX: -2.05,
    SRX: -0.2,
    SRZ: 0.75,
    ERX: -0.5,
    WR: 0.7,
    LRX: -0.3,
    KR: 0.3,
    LLX: 0.3,
  }),
  castUp: [Y({ WR: 0, BZ: 0.1 }, se), Y({ WR: 1.85, BZ: -0.06 }, ae)],
  spin: Y({
    SRX: -1.3,
    SRZ: 0.9,
    ERX: -0.15,
    WR: 1.85,
    SLX: -0.3,
    SLZ: 1.3,
    ELX: -0.2,
    BX: 0.14,
    BY: -0.1,
    BZ: 0.1,
    TY: 0,
    HY: 0,
    LRZ: 0.22,
    LLZ: 0.22,
    KR: 0.3,
    KL: 0.3,
  }),
  dash: Y({
    BX: 0.5,
    BY: -0.12,
    BF: 0.12,
    HX: -0.4,
    TX: 0.1,
    SRX: -1.5,
    SRZ: 0.08,
    ERX: -0.05,
    WR: 1.25,
    SLX: 0.9,
    SLZ: 0.45,
    ELX: -0.3,
    LRX: -0.8,
    KR: 0.7,
    LLX: 0.85,
    KL: 0.35,
  }),
};
const Ts = Y({
    SRX: 0.25,
    SRZ: 0.25,
    ERX: -2,
    TY: -0.5,
    HY: 0.4,
    SLX: -1.25,
    SLZ: 0.05,
    ELX: -1.3,
    BX: -0.04,
    BY: -0.05,
    LRX: 0.3,
    LLX: -0.35,
    KR: 0.3,
    KL: 0.2,
  }),
  _s = Y({
    SRX: -1.6,
    SRZ: -0.06,
    ERX: -0.04,
    TY: 0.6,
    HY: -0.5,
    HX: -0.06,
    SLX: 0.35,
    SLZ: 0.25,
    ELX: -2,
    BX: 0.2,
    BF: 0.18,
    BY: -0.09,
    LRX: 0.5,
    LLX: -0.55,
    KR: 0.1,
    KL: 0.35,
  });
W0.monkFist = {
  atk: [Ts, _s],
  atk2: [J0(Ts), J0(_s)],
  cast: Y({
    SRX: -1.6,
    SRZ: 0,
    ERX: -0.03,
    TY: 0.65,
    HY: -0.5,
    SLX: 0.4,
    SLZ: 0.25,
    ELX: -2,
    BX: 0.2,
    BF: 0.2,
    BY: -0.14,
    LRX: -0.7,
    KR: 0.75,
    LLX: 0.55,
    KL: 0.3,
    LRZ: 0.25,
    LLZ: 0.25,
  }),
  castUp: [
    Y({
      SRX: -2.8,
      SLX: -2.8,
      SRZ: 0.3,
      SLZ: 0.3,
      ERX: -0.65,
      ELX: -0.65,
      HX: -0.35,
      BX: -0.1,
      TX: -0.05,
      BY: 0.02,
      LRZ: 0.1,
      LLZ: 0.1,
    }),
    Y({
      SRX: -0.95,
      SLX: -0.95,
      SRZ: 0.12,
      SLZ: 0.12,
      ERX: -0.1,
      ELX: -0.1,
      HX: 0.05,
      BX: 0.42,
      TX: 0.1,
      BY: -0.14,
      LRX: -0.45,
      LLX: -0.45,
      KR: 0.65,
      KL: 0.65,
      LRZ: 0.3,
      LLZ: 0.3,
    }),
  ],
  spin: U0,
};
const Fs = Y({
    SRX: 0.35,
    SRZ: 0.3,
    ERX: -2,
    TY: -0.55,
    HY: 0.4,
    BX: -0.05,
    BY: -0.04,
    SLX: -1.15,
    SLZ: -0.1,
    ELX: -1.1,
    LRX: 0.3,
    LLX: -0.3,
    KR: 0.25,
    KL: 0.15,
  }),
  Ds = Y({
    SRX: -1.55,
    SRZ: 0.05,
    ERX: -0.04,
    TY: 0.55,
    HY: -0.45,
    BX: 0.18,
    BF: 0.18,
    BY: -0.08,
    SLX: 0.35,
    SLZ: 0.3,
    ELX: -1.65,
    LRX: -0.5,
    KR: 0.4,
    LLX: 0.45,
    KL: 0.15,
  });
W0.qiPalm = {
  atk: [Fs, Ds],
  atk2: [J0(Fs), J0(Ds)],
  cast: Y({
    SRX: -1.5,
    SLX: -1.5,
    SRZ: 0.1,
    SLZ: 0.1,
    ERX: -0.08,
    ELX: -0.08,
    HX: -0.08,
    BX: 0.12,
    BF: 0.12,
    BY: -0.08,
    LRX: -0.5,
    KR: 0.4,
    LLX: 0.45,
    KL: 0.15,
    TY: 0,
    HY: 0,
  }),
  castUp: [
    Y({
      SRX: -2.9,
      SLX: -2.9,
      SRZ: 0.4,
      SLZ: 0.4,
      ERX: -0.15,
      ELX: -0.15,
      HX: -0.45,
      BX: -0.1,
      TX: -0.05,
      BY: 0.03,
      LRZ: 0.08,
      LLZ: 0.08,
    }),
    Y({
      SRX: -1.05,
      SLX: -1.05,
      SRZ: 0.35,
      SLZ: 0.35,
      ERX: -0.1,
      ELX: -0.1,
      HX: 0.05,
      BX: 0.38,
      TX: 0.1,
      BY: -0.13,
      LRX: -0.45,
      LLX: -0.45,
      KR: 0.62,
      KL: 0.62,
      LRZ: 0.3,
      LLZ: 0.3,
    }),
  ],
  spin: U0,
};
const n5 = Y({
    SRX: 0.3,
    SRZ: 0.22,
    ERX: -1.7,
    WR: 1.57,
    TY: -0.5,
    HY: 0.35,
    BX: -0.04,
    BY: -0.03,
    SLX: -0.9,
    SLZ: 0.3,
    ELX: -0.9,
    LRX: 0.2,
    LLX: -0.25,
    KL: 0.15,
  }),
  o5 = Y({
    SRX: -1.6,
    SRZ: 0.02,
    ERX: -0.02,
    WR: 1.45,
    TY: 0.5,
    HY: -0.4,
    HX: -0.05,
    BX: 0.16,
    BF: 0.22,
    BY: -0.1,
    SLX: 0.45,
    SLZ: 1.15,
    ELX: -0.35,
    LRX: -0.75,
    KR: 0.6,
    LLX: 0.55,
    KL: 0.1,
  });
W0.ngJian = {
  atk: [n5, o5],
  atk2: [Y({ SLX: -0.3, SLZ: 0.9, ELX: -0.6 }, Eo), Y({ SLX: 0.3, SLZ: 1.1, ELX: -0.3 }, Zo)],
  cast: Y({ SLX: 0.3, SLZ: 1, ELX: -0.4 }, Yo),
  castUp: [Ho, ko],
  spin: W0.jian.spin,
  dash: Y({ WR: -1.9, SLX: 0.9, SLZ: 0.5 }, pn),
};
const r2 = Y({
    SRX: -2.4,
    SRZ: 0.7,
    ERX: -0.8,
    WR: -0.3,
    TY: -0.45,
    HY: 0.3,
    BX: -0.06,
    BY: -0.03,
    SLX: -0.45,
    SLZ: 0.4,
    ELX: -1.2,
    WL: 1.2,
    LRX: 0.2,
    LLX: -0.25,
  }),
  l2 = Y({
    SRX: -0.9,
    SRZ: -0.45,
    ERX: -0.1,
    WR: 2.1,
    TY: 0.5,
    HY: -0.35,
    BX: 0.2,
    BF: 0.14,
    BY: -0.06,
    SLX: -2.3,
    SLZ: 0.6,
    ELX: -0.8,
    WL: -0.3,
    LRX: -0.4,
    KR: 0.3,
    LLX: 0.35,
  }),
  c2 = Y({
    SLX: -0.9,
    SLZ: -0.45,
    ELX: -0.1,
    WL: 2.1,
    TY: -0.55,
    HY: 0.35,
    BX: 0.22,
    BF: 0.2,
    BY: -0.07,
    SRX: 0.2,
    SRZ: 0.45,
    ERX: -1.3,
    WR: 0.9,
    LLX: -0.45,
    KL: 0.3,
    LRX: 0.4,
  }),
  s5 = J0(r2),
  a5 = J0(c2),
  i5 = J0(l2);
W0.twinDao = {
  atk: [r2, l2],
  atk2: [s5, i5],
  cast: Y({ WR: 1.3, WL: 1.3 }, Ao),
  castUp: [Y({ WR: 0.1, WL: 0.1 }, Wo), Y({ WR: 2.2, WL: 2.2 }, Ko)],
  spin: Y({
    SRX: -1.35,
    SRZ: 1.15,
    ERX: -0.05,
    WR: 1.57,
    SLX: -1.35,
    SLZ: 1.15,
    ELX: -0.05,
    WL: 1.57,
    BX: 0.08,
    BY: -0.04,
    LRZ: 0.16,
    LLZ: 0.16,
    HY: 0,
    TY: 0,
  }),
  dash: Y({ WR: -1.7, WL: -1.7 }, pn),
};
function r5(t, e, n) {
  if (t.act !== 'attack' && t.act !== 'attack2') return;
  const o = j(0.42, 0.5, n) * (1 - j(0.82, 1, n));
  if (o > 0) {
    const a = t.act === 'attack' ? c2 : a5;
    A0(e, a, a, 0, o);
  }
}
const To = 0.82;
function d2() {
  return y('jianBlade', () => {
    const t = P0(
      [
        [0.036, 0.1],
        [0.032, 0.7],
        [0, To],
      ],
      4,
    ).toNonIndexed();
    return (t.scale(0.3, 1, 1), t.computeVertexNormals(), t);
  });
}
function u2() {
  return y('jianFittings', () =>
    H([
      g(f0(0.05, 0.034, 0.16), [0, 0.09, 0]),
      m ? g(k(0.032, 10, 8), [0, -0.105, 0]) : g(h0(0.034, 5, 1), [0, -0.105, 0]),
      ...(m ? [g(Xt(0.032, 0.05, 6), [0, 0.125, 0], null, [1, 1, 0.5])] : []),
    ]),
  );
}
function _o() {
  return y('jianTassel', () =>
    H([
      g(new l0(0.007, 0.007, 0.075, _(5, 3, 4)), [0, -0.0375, 0]),
      g(m ? k(0.02, 8, 6) : h0(0.022, 5, 1), [0, -0.08, 0]),
      g(new yt(0.036, 0.13, _(8, 4, 6), 1, m === 0), [0, -0.155, 0]),
    ]),
  );
}
function f2() {
  return y('vdHair', () => {
    const t = [ot(0.42, 0.448, 0.52)];
    return (
      t.push(T0(-0.09, 0.17, 0.1, 0.3, 0.95, 0.42), T0(0.09, 0.17, 0.1, 0.3, 0.95, 0.42)),
      m && t.push(T0(-0.25, 0.15, 0.085, 0.22, 0.55, 0.4), T0(0.25, 0.15, 0.085, 0.22, 0.55, 0.4)),
      t.push(
        K([-0.36, 0.1, 0.1], [-0.07, -1, 0.1], 0.38, 0.062),
        K([0.36, 0.1, 0.1], [0.07, -1, 0.1], 0.38, 0.062),
      ),
      t.push(g(k(0.13, 14, 10), [0, 0.42, -0.05], null, [1, 0.85, 1])),
      H(t)
    );
  });
}
function r1(t, e, n, o) {
  const a = new W();
  (Vt(a, e, n, t.tw, 0.007), t.torso.add(a));
  const s = t.M.t(2038553),
    d = t.M.t(16513524);
  return (
    a.add(i(B0(o * 1.12, 20), s, { outline: !1 })),
    a.add(i(B0(o, 20, -B / 2, B), d, { outline: !1, pos: [0, 0, 0.003] })),
    a.add(i(B0(o / 2, 12), d, { outline: !1, pos: [0, o / 2, 0.006] })),
    a.add(i(B0(o / 2, 12), s, { outline: !1, pos: [0, -o / 2, 0.006] })),
    m > 0 &&
      (a.add(i(B0(o * 0.15, 8), s, { outline: !1, pos: [0, o / 2, 0.009] })),
      a.add(i(B0(o * 0.15, 8), d, { outline: !1, pos: [0, -o / 2, 0.009] }))),
    a
  );
}
const Nt = 0.62,
  h2 = 0.23;
function l5() {
  return y('vdScabbard', () => {
    const t = _(8, 4, 6),
      e = m === 0;
    return H([
      g(new l0(0.036, 0.03, Nt, t, 1, e).rotateY(B / t), [0, -Nt / 2, 0], null, [t > 4 ? 1 : 0.75, 1, 0.55]),
      g(new l0(0.021, 0.023, 0.16, _(6, 4, 5), 1, e), [0, 0.115, 0]),
    ]);
  });
}
function c5() {
  return y('vdSheathFit', () => {
    const t = [g(f0(0.13, 0.03, 0.05), [0, 0.03, 0])];
    return (
      m > 0 &&
        (t.push(g(h0(0.03, m === 2 ? 6 : 5, 2), [0, h2 - 0.02, 0])),
        t.push(g(new l0(0.04, 0.04, 0.05, _(8, 4, 6), 1, !0), [0, -0.025, 0], null, [1, 1, 0.6])),
        t.push(g(new l0(0.035, 0.022, 0.06, _(8, 4, 6), 1, m < 2), [0, -Nt + 0.03, 0], null, [1, 1, 0.6]))),
      H(t)
    );
  });
}
function d5(t) {
  return y('vdPalm' + t, () =>
    H([
      g(k(0.06, 8, 6), [0, -0.08, 0.004], null, [0.82, 1.4, 0.42]),
      g(k(0.019, 6, 4), [t * 0.052, -0.05, 0.018], [0.3, 0, t * 0.8], [1, 2, 1]),
    ]),
  );
}
function p2(t, e) {
  let n = 0,
    o = 1.15 * (1 - t.run);
  if (t.act) {
    const a = t.actT / t.actDur;
    if (t.act === 'attack' || t.act === 'attack2') {
      const s = j(0.25, 0.4, a) * (1 - j(0.7, 1, a));
      t.act === 'attack'
        ? ((n = 1.45 * s), (o = Math.max(o * (1 - s), 0.9 * s)))
        : ((o = 1.45 * s), (n = 0.9 * s));
    } else
      t.act === 'cast'
        ? (n = o = 1.45 * j(0, 0.15, a) * (1 - j(0.9, 1, a)))
        : t.act === 'castUp' && (n = o = 1.2 * j(0.6, 0.8, a));
  }
  ((e[0].rotation.x = -n), (e[1].rotation.x = -o));
}
function ne(t, e, n) {
  const o = et * Math.cos(e) * Math.sin(t),
    a = at * Math.sin(e),
    s = Rt * Math.cos(e) * Math.cos(t);
  return (
    nt.set(o, a, s),
    Kn(nt),
    j0.set(o / (et * et), a / (at * at), s / (Rt * Rt)).normalize(),
    new X0(nt.x + j0.x * n, nt.y + j0.y * n, nt.z + j0.z * n)
  );
}
function Ze(t, e, n, o, a, s = new X0(0, -0.05, 0), d = 0) {
  if (d > 0) return u5(t, e, n, o, a, s, d);
  const c = new Nn(t, !1, 'centripetal').getSpacedPoints(o),
    r = [],
    h = [],
    l = new X0(),
    R = new X0(),
    S = new X0();
  for (let L = 0; L <= o; L++) {
    const x = L / o;
    (l.subVectors(c[Math.min(o, L + 1)], c[Math.max(0, L - 1)]).normalize(),
      R.subVectors(c[L], s).normalize(),
      S.crossVectors(l, R).normalize(),
      R.crossVectors(S, l).normalize());
    const b = e(x) / 2,
      w = n(x) / 2;
    for (let M = 0; M < a; M++) {
      const E = (M / a) * r0,
        Z = Math.cos(E) * b,
        A = Math.sin(E) * w + w * 0.35;
      r.push(c[L].x + S.x * Z + R.x * A, c[L].y + S.y * Z + R.y * A, c[L].z + S.z * Z + R.z * A);
    }
    if (L < o)
      for (let M = 0; M < a; M++) {
        const E = L * a + M,
          Z = L * a + ((M + 1) % a),
          A = E + a,
          G = Z + a;
        h.push(E, A, Z, Z, A, G);
      }
  }
  l.subVectors(c[1], c[0]).normalize();
  const f = r.length / 3;
  (r.push(c[0].x - l.x * 0.01, c[0].y - l.y * 0.01, c[0].z - l.z * 0.01),
    l.subVectors(c[o], c[o - 1]).normalize());
  const X = r.length / 3;
  r.push(c[o].x + l.x * 0.025, c[o].y + l.y * 0.025, c[o].z + l.z * 0.025);
  for (let L = 0; L < a; L++) (h.push(f, L, (L + 1) % a), h.push(X, o * a + ((L + 1) % a), o * a + L));
  const p = new Lt();
  return (p.setAttribute('position', new O0(r, 3)), p.setIndex(h), p.computeVertexNormals(), p);
}
function u5(t, e, n, o, a, s, d) {
  const c = new Nn(t, !1, 'centripetal').getSpacedPoints(o),
    r = a + 1,
    h = [],
    l = [],
    R = [],
    S = new X0(),
    f = new X0(),
    X = new X0();
  let p = 0;
  for (let w = 0; w <= o; w++) {
    const M = w / o;
    (w && (p += c[w].distanceTo(c[w - 1])),
      S.subVectors(c[Math.min(o, w + 1)], c[Math.max(0, w - 1)]).normalize(),
      f.subVectors(c[w], s).normalize(),
      X.crossVectors(S, f).normalize(),
      f.crossVectors(X, S).normalize());
    const E = e(M) / 2,
      Z = n(M) / 2;
    for (let A = 0; A <= a; A++) {
      const G = (A / a) * r0 - B / 2,
        F = Math.cos(G) * E,
        D = Math.sin(G) * Z + Z * 0.35;
      (h.push(c[w].x + X.x * F + f.x * D, c[w].y + X.y * F + f.y * D, c[w].z + X.z * F + f.z * D),
        R.push((A / a) * d, p));
    }
    if (w < o)
      for (let A = 0; A < a; A++) {
        const G = w * r + A,
          F = G + 1,
          D = G + r,
          $ = F + r;
        l.push(G, D, F, F, D, $);
      }
  }
  S.subVectors(c[1], c[0]).normalize();
  const L = h.length / 3;
  (h.push(c[0].x - S.x * 0.01, c[0].y - S.y * 0.01, c[0].z - S.z * 0.01),
    R.push(d / 2, -0.01),
    S.subVectors(c[o], c[o - 1]).normalize());
  const x = h.length / 3;
  (h.push(c[o].x + S.x * 0.025, c[o].y + S.y * 0.025, c[o].z + S.z * 0.025), R.push(d / 2, p + 0.025));
  for (let w = 0; w < a; w++) (l.push(L, w, w + 1), l.push(x, o * r + w + 1, o * r + w));
  const b = new Lt();
  return (
    b.setAttribute('position', new O0(h, 3)),
    b.setAttribute('uv', new O0(R, 2)),
    b.setIndex(l),
    b.computeVertexNormals(),
    Se(b)
  );
}
function f5(t, e, n, o, a, s = 0.12, d = 0) {
  return Ze(
    t.map(([u, c, r]) => ne(u, c, r)),
    (u) => e * (1 - (1 - s) * Math.pow(u, 1.3)) * (0.75 + 0.25 * Math.min(1, u * 5)),
    (u) => n * (1 - 0.7 * u),
    o,
    a,
    void 0,
    d,
  );
}
const h5 = (t) => t.map(([e, n, o]) => [-e, n, o]);
function oe(t, e) {
  return ((t.userData.olK = e), t);
}
function Fo(t, e) {
  const n = t.attributes.position,
    o = new Float32Array(n.count * 3);
  for (let a = 0; a < n.count; a++) o.set(e(n.getX(a), n.getY(a), n.getZ(a)), a * 3);
  return (t.setAttribute('vcol', new Q0(o, 3)), t);
}
function p5(t = !1) {
  return y('vd15Hair8' + (t ? 'w' : ''), () => {
    const e = m === 2,
      n = e ? 16 : 7,
      o = e ? 11 : 6,
      a = [
        g(lt(0.444, 26, 12, 0, r0, 0, B * 0.5, 10, 3, 18, 7), [0, 0.01, -0.01], [-0.6, 0, 0], [1, Bt, st]),
      ],
      s = [];
    (s.push([
      [
        [-0.05, 1.18, 0.026],
        [-0.22, 0.86, 0.03],
        [-0.45, 0.56, 0.026],
        [-0.63, 0.34, 0.018],
      ],
      0.27,
      0.05,
      0.22,
    ]),
      s.push([
        [
          [-0.03, 1.05, 0.026],
          [-0.12, 0.74, 0.028],
          [-0.2, 0.47, 0.022],
        ],
        0.19,
        0.045,
        0.25,
      ]),
      s.push([
        [
          [-0.92, 0.78, 0.024],
          [-1.08, 0.35, 0.024],
          [-1.16, 0, 0.02],
          [-1.2, -0.3, 0.015],
        ],
        0.15,
        0.04,
        0.3,
      ]),
      s.push([
        [
          [-0.7, 0.5, 0.016],
          [-0.95, 0.85, 0.022],
          [-1.45, 1.15, 0.022],
          [-2.1, 1.3, 0.016],
        ],
        0.34,
        0.04,
        0.4,
      ]),
      s.push([
        [
          [-1.35, 1.05, 0.024],
          [-1.7, 0.45, 0.026],
          [-1.85, -0.16, 0.018],
        ],
        0.3,
        0.045,
        0.25,
      ]));
    const d = 0.02 / 0.045,
      u = [1, 1, 1, 0.3, 0.45].map((f) => f * d),
      c = [],
      r = [1],
      h = t && e;
    if (
      (s.forEach(([f, X, p, L], x) => {
        const b = h && x >= 3;
        (c.push([f, X, p, L, b], [h5(f), X, p, L, b]), r.push(u[x], u[x]));
      }),
      e)
    )
      for (const f of [B - 0.36, B + 0.36])
        (c.push([
          [
            [f, 1, 0.016],
            [f, 0.45, 0.018],
            [f + 0.03, -0.1, 0.014],
            [f + 0.05, -0.42, 0.01],
          ],
          0.36,
          0.04,
          0.3,
          h,
        ]),
          r.push(0.3 * d));
    else
      (c.push([
        [
          [B, 1, 0.02],
          [B, 0.4, 0.024],
          [B, -0.4, 0.014],
        ],
        0.46,
        0.05,
        0.3,
      ]),
        r.push(0.3 * d));
    for (const [f, X, p, L, x] of c) a.push(f5(f, X, p, x ? 12 : n, x ? 8 : o, L ?? 0.25, Pe(X, p)));
    const l = (f) => (m === 2 && f.index ? f.index.count : f.attributes.position.count),
      R = a.map(l),
      S = H(a);
    {
      const f = S.attributes.position,
        X = S.attributes.normal,
        p = [0, 0.04, -0.02];
      S.setAttribute('olN', X.clone());
      for (let L = 0; L < f.count; L++)
        (Ot.set((f.getX(L) - p[0]) / et, (f.getY(L) - p[1]) / at, (f.getZ(L) - p[2]) / Rt).normalize(),
          tt.set(X.getX(L), X.getY(L), X.getZ(L)).lerp(Ot, 0.7).normalize(),
          X.setXYZ(L, tt.x, tt.y, tt.z));
    }
    {
      const f = new Float32Array(S.attributes.position.count);
      let X = 0;
      (R.forEach((p, L) => {
        (f.fill(r[L], X, X + p), (X += p));
      }),
        S.setAttribute('olK', new Q0(f, 1)));
    }
    return Fo(S, (f, X, p) => {
      const L = p > 0.2 ? m0(0.28, 0.12, X) * m0(0.2, 0.36, p) : 0,
        x = Math.atan2(Math.hypot(f, p), X - 0.05),
        b = m0(0.5, 0.58, x) * m0(0.92, 0.84, x) * (X < 0.5 ? 1 : 0),
        w = 1 + 0.6 * L + 1.3 * b;
      return [1 + (w - 1) * 0.9, w, 1 + (w - 1) * 0.94];
    });
  });
}
function Gs(t, e, n) {
  return y(`vd15Finger|${t}|${e}|${n}`, () => {
    const o = t / 2,
      a = (e + n) / 2,
      s = [
        [0, -o - n],
        [n * 0.55, -o - n * 0.85],
        [n * 0.88, -o - n * 0.4],
        [n, -o],
        [a * 0.97, -o * 0.35],
        [a * 1.05, 0.05 * o],
        [e * 0.97, o * 0.55],
        [e, o],
        [e * 0.8, o + e * 0.6],
        [0, o + e],
      ];
    return P0(m === 2 ? s : s.filter((d, u) => u % 2 === 0 || u === s.length - 1), _(12, 5, 7));
  });
}
function L5() {
  return y('vd15Bun', () =>
    g(k(0.12, m === 2 ? 20 : 10, m === 2 ? 14 : 7), [0, 0.445, -0.07], null, [1, 0.88, 1]),
  );
}
const Pe = (t, e) => (Math.PI * (t + e)) / 2 / (r0 * 0.444);
function X5() {
  return y('vd15Strand', () =>
    H([
      Ze(
        [ne(0.1, 0.98, 0.03), ne(0.18, 0.62, 0.04), ne(0.23, 0.32, 0.042), ne(0.25, 0.14, 0.045)],
        (t) => 0.036 * (1 - 0.8 * t),
        (t) => 0.018 * (1 - 0.6 * t),
        _(8, 3, 4),
        _(5, 3, 3),
        void 0,
        Pe(0.036, 0.018),
      ),
      Ze(
        [ne(-0.16, 0.95, 0.03), ne(-0.26, 0.6, 0.04), ne(-0.32, 0.35, 0.042)],
        (t) => 0.03 * (1 - 0.8 * t),
        (t) => 0.016 * (1 - 0.6 * t),
        _(7, 3, 4),
        _(5, 3, 3),
        void 0,
        Pe(0.03, 0.016),
      ),
    ]),
  );
}
function R5() {
  return y('vd15BackHair2', () => {
    const t = _(9, 3, 5),
      e = _(6, 3, 4),
      n = new X0(0, -0.15, 0.25),
      o = (s, d, u) =>
        Ze(
          [
            new X0(s * 0.4, 0.04, 0.02),
            new X0(s * 0.8, -0.12, -0.04),
            new X0(s, -d * 0.7, -0.06),
            new X0(s * 1.2, -d, -0.03),
          ],
          (c) => u * (1 - 0.85 * c ** 1.5),
          (c) => 0.06 * (1 - 0.6 * c),
          t,
          e,
          n,
          Pe(u, 0.06),
        ),
      a = H(
        m === 2 ? [o(-0.04, 0.3, 0.095), o(0.045, 0.27, 0.09)] : [o(-0.03, 0.3, 0.1), o(0.035, 0.28, 0.1)],
      );
    return Fo(a, (s, d) => {
      const u = 1 + 1.2 * Math.exp(-(((d + 0.07) / 0.1) ** 2));
      return [u, u * 0.98, u * 0.97];
    });
  });
}
function S5() {
  return y('vd15Crown2', () => {
    const t = P0(
        [
          [0.118, -0.03],
          [0.128, 0],
          [0.133, 0.04],
          [0.136, 0.062],
          [0.127, 0.068],
          [0.12, 0.05],
        ],
        _(30, 14, 18),
        0,
        r0,
        !0,
      ),
      e = t.attributes.position;
    for (let o = 0; o < e.count; o++) {
      const a = e.getX(o),
        s = e.getY(o),
        d = e.getZ(o);
      s > 0.03 &&
        e.setY(o, s + 0.038 * Math.pow(0.5 + 0.5 * Math.cos(Math.atan2(a, d) * 5), 2) * m0(0.03, 0.062, s));
    }
    (t.computeVertexNormals(), Se(t));
    const n = ee(
      _(12, 6, 8),
      _(8, 4, 5),
      (o, a, s) => {
        const d = m0(0.1, 1, a);
        return [o * 0.044 * (1 - 0.65 * d), a * 0.052 + 0.014 * d, s * 0.012 - 0.01 * o * o];
      },
      !0,
    );
    return H([
      g(t, [0, 0.43, -0.07], [0.2, 0, 0]),
      g(n, [0, 0.466, 0.072], [0.2, 0, 0]),
      S0([-0.26, 0.49, -0.05], [0.26, 0.5, -0.09], 0.013, _(6, 4, 5)),
      g(m === 2 ? k(0.026, 10, 8) : h0(0.026, 6, 2), [-0.26, 0.49, -0.05]),
      g(m === 2 ? k(0.026, 10, 8) : h0(0.026, 6, 2), [0.26, 0.5, -0.09]),
    ]);
  });
}
function x5(t, e) {
  const n = new St(t),
    o = new St(e);
  return [n.r / o.r, n.g / o.g, n.b / o.b];
}
function m5(t, e) {
  return y(`vd15Sleeve|${t}|${e}`, () => {
    const n =
        m === 2
          ? [
              [0.128, -0.15],
              [0.134, -0.141],
              [0.13, -0.126],
              [0.124, -0.114],
              [0.103, -0.07],
              [0.085, -0.022],
              [0.072, 0.012],
              [0.058, 0.036],
              [0, 0.045],
            ]
          : [
              [0.128, -0.15],
              [0.133, -0.135],
              [0.124, -0.114],
              [0.095, -0.05],
              [0.072, 0.012],
              [0, 0.045],
            ],
      o = [
        [0.06, -0.03],
        [0.084, -0.075],
        [0.108, -0.118],
        [0.121, -0.14],
        [0.126, -0.151],
      ],
      a = n.filter(([, c]) => c < -0.11).length,
      s = e === 'hem' ? n.slice(0, a) : e ? o : n.slice(a - 1),
      d = P0(
        s.map(([c, r]) => [c * t, r]),
        _(18, 10, 10),
        0,
        r0,
        !0,
      ),
      u = d.attributes.position;
    for (let c = 0; c < u.count; c++) {
      const r = u.getX(c),
        h = u.getY(c),
        l = u.getZ(c),
        R = Math.atan2(r, l),
        S = Math.pow(Math.max(0, -Math.cos(R)), 1.3),
        f = m0(-0.02, -0.15, h),
        X = 1 + 0.04 * f * Math.sin(R * 5 + 0.6);
      u.setXYZ(c, r * X, h - 0.14 * S * f, l * X - 0.04 * S * f);
    }
    return (d.computeVertexNormals(), Se(d), d);
  });
}
function w5(t) {
  return y('vd15Torso|' + t, () =>
    xe(
      (m === 2
        ? [
            [0.001, -0.03],
            [0.262, -0.03],
            [0.254, 0.03],
            [0.26, 0.1],
            [0.272, 0.17],
            [0.27, 0.22],
            [0.25, 0.33],
            [0.21, 0.41],
            [0.14, 0.47],
            [0.06, 0.5],
            [0.001, 0.505],
          ]
        : [
            [0.262, -0.03],
            [0.254, 0.04],
            [0.27, 0.17],
            [0.25, 0.33],
            [0.21, 0.41],
            [0.12, 0.48],
            [0, 0.505],
          ]
      ).map(([n, o]) => [n * t, o]),
      _(26, 12, 12),
      (n, o, a) => {
        const s = Math.hypot(n, a) || 1,
          d = (n / s) ** 2,
          u = m0(0.24, 0.35, o) * m0(0.47, 0.39, o);
        return [n * (1 + 0.14 * d * u), o + 0.012 * d * u, a];
      },
      !0,
    ),
  );
}
const Do = 0.98;
function M5() {
  return y('vd15Blade', () => {
    const t = P0(
      [
        [0.043, 0.105],
        [0.04, 0.2],
        [0.035, 0.86],
        [0, Do],
      ],
      4,
    ).toNonIndexed();
    return (t.scale(0.28, 1, 1), t.computeVertexNormals(), t);
  });
}
function b5() {
  return y('vd15Fuller', () =>
    H([-1, 1].map((t) => g(f0(0.004, 0.5, 0.008), [t * 0.0075, 0.43, 0], [0, 0, 0]))),
  );
}
function g5() {
  return y('vd15Edge2', () => {
    const t = m === 2 ? 0.0042 : 0.0036,
      e = m === 2 ? 6 : 4,
      n = (o) => [
        S0([0, 0.12, o * 0.0425], [0, 0.86, o * 0.0352], t, e),
        S0([0, 0.86, o * 0.0352], [0, Do - 0.006, 0], t, e),
      ];
    return H([...n(1), ...n(-1)]);
  });
}
function vs() {
  return y('vd15Guard', () => {
    const t = [g(k(1, 12, 8), [0, 0.095, 0], null, [0.034, 0.022, 0.06])];
    for (const e of [-1, 1]) t.push(S0([0, 0.1, e * 0.045], [0, 0.072, e * 0.095], 0.016, 6, 0.007));
    return (
      t.push(g(b0(0.024, 0.02, 0.022, 10), [0, 0.12, 0], null, [0.75, 1, 1.35])),
      t.push(g(m === 2 ? k(0.03, 12, 8) : h0(0.03, 6, 2), [0, -0.102, 0], null, [1, 0.8, 1])),
      t.push(g(b0(0.026, 0.02, 0.018, 10), [0, -0.085, 0])),
      H(t)
    );
  });
}
function Cs() {
  return y('vd15Grip', () => {
    const t = [g(b0(0.02, 0.022, 0.16, 8), [0, -0.005, 0])];
    if (m === 2)
      for (let e = 0; e < 6; e++)
        t.push(g(v0(0.021, 0.0045, 3, 10), [0, -0.07 + e * 0.026, 0], [B / 2 + 0.25, 0, 0]));
    return H(t);
  });
}
function Os() {
  return y('vd15Tassel', () => {
    const t = [
      g(new l0(0.006, 0.006, 0.07, _(5, 3, 4)), [0, -0.035, 0]),
      g(new yt(0.04, 0.15, _(10, 4, 6), 1, !0), [0, -0.165, 0], [B, 0, 0]),
    ];
    if (m === 2)
      for (let e = 0; e < 6; e++) {
        const n = (e / 6) * r0;
        t.push(
          S0(
            [Math.sin(n) * 0.01, -0.1, Math.cos(n) * 0.01],
            [Math.sin(n) * 0.045, -0.255, Math.cos(n) * 0.045],
            0.007,
            4,
            0.004,
          ),
        );
      }
    return H(t);
  });
}
const ye = { rT: 0.262, rB: 0.41, h: 0.34, slitA: 0.45, gap0: 0.42 };
function L2(t, e) {
  const { rT: n, rB: o } = ye;
  return (
    (n + (o - n) * Math.pow(e, 0.85)) *
    (1 + 0.055 * Math.pow(e, 1.3) * Math.sin(t * 7 + 0.5) + 0.018 * Math.pow(e, 2) * Math.sin(t * 13))
  );
}
function Zn(t) {
  return (
    t === !0 ? (t = 'band') : t === !1 && (t = 'main'),
    t === 'flap' || t === 'flapTrim'
      ? y5(t === 'flapTrim')
      : y('vd15Skirt4|' + t, () => {
          const { h: e, slitA: n, gap0: o } = ye,
            a = t === 'band' || t === 'bandw',
            s = _(44, 14, 20),
            d = a ? [0.86, 1] : Array.from({ length: _(6, 1, 2) + 1 }, (f, X) => X / _(6, 1, 2)),
            u = a
              ? [
                  [0.86, 0, 0],
                  [1, 0, 0],
                  null,
                  [1, 0, 0],
                  [1, -0.026, 0.002],
                  ...(t === 'bandw' && m === 1 ? [] : [null, [1, -0.026, 0.002], [0.93, -0.026, 0]]),
                ]
              : d.map((f) => [f, 0, 0]),
            c = [],
            r = [],
            h = [];
          for (const f of u) {
            if (!f) continue;
            const [X, p, L] = f,
              x = o * m0(0.5, 1, X);
            for (let b = 0; b <= s; b++) {
              const w = n + x / 2 + (b / s) * (r0 - x),
                M = L2(w, X) + (a ? 0.006 : 0) + p,
                E = 0.012 * Math.max(0, -Math.cos(w)) * X;
              (c.push(Math.sin(w) * M, -X * e - E + L, Math.cos(w) * M * s0),
                h.push(w / r0, (a ? X - 0.86 : X) * e));
            }
          }
          const l = s + 1;
          let R = 0;
          for (let f = 0; f < u.length - 1; f++)
            if (u[f]) {
              if (u[f + 1])
                for (let X = 0; X < s; X++) {
                  const p = R * l + X,
                    L = p + l;
                  r.push(p, L, p + 1, p + 1, L, L + 1);
                }
              R++;
            }
          const S = new Lt();
          if (
            (S.setAttribute('position', new O0(c, 3)),
            S.setAttribute('uv', new O0(h, 2)),
            (S.userData.uvU = (r0 * (ye.rT + ye.rB)) / 2),
            S.setIndex(r),
            S.computeVertexNormals(),
            a)
          ) {
            const f = S.clone();
            (Se(f), S.setAttribute('olN', f.attributes.normal));
          }
          return S;
        })
  );
}
function y5(t) {
  return y('vd15Flap4|' + t, () => {
    const { h: e, slitA: n } = ye,
      o = _(14, 5, 7),
      a = m === 2 ? [0, 0.3, 0.6, 0.8, 0.86, 1] : [0, 0.5, 0.86, 1],
      s = a.length - 1,
      d = n - 1.15,
      u = n + 0.01,
      c = 1 - 0.032 / ((u - d) * 0.33),
      r = (p, L) => {
        const x = p === o - 1 ? c : p / o,
          b = d + x * (u - d),
          w = L2(b, L) + 0.011 + 0.004 * L,
          M = 0.012 * Math.max(0, -Math.cos(b)) * L;
        return [Math.sin(b) * w, -L * e - M, Math.cos(b) * w * s0];
      },
      h = [],
      l = [],
      R = [],
      S = (p, L, x, b, w) => {
        const M = h.length / 3,
          E = L - p + 1;
        for (let Z = x; Z <= b; Z++) for (let A = p; A <= L; A++) (h.push(...r(A, a[Z])), R.push(...w(A, Z)));
        for (let Z = 0; Z < b - x; Z++)
          for (let A = 0; A < L - p; A++) {
            const G = M + Z * E + A,
              F = G + E;
            l.push(G, F, G + 1, G + 1, F, F + 1);
          }
      },
      f = (p, L) => {
        let x = 0;
        for (let b = 1; b <= p; b++) {
          const w = r(b, a[L]),
            M = r(b - 1, a[L]);
          x += Math.hypot(w[0] - M[0], w[1] - M[1], w[2] - M[2]);
        }
        return x;
      };
    if (!t) S(0, o - 1, 0, s - 1, (p, L) => [(d + (p === o - 1 ? c : p / o) * (u - d)) / r0, a[L] * e]);
    else {
      const p = (1 - a[s - 1]) * e;
      S(0, o - 1, s - 1, s, (w, M) => [f(w, s) / p, M === s ? 1 : 0]);
      const L = r(o - 1, 0.5),
        x = r(o, 0.5),
        b = Math.hypot(x[0] - L[0], x[2] - L[2]);
      S(o - 1, o, 0, s, (w, M) => [(a[M] * e) / b, w === o ? 1 : 0]);
    }
    const X = new Lt();
    return (
      X.setAttribute('position', new O0(h, 3)),
      X.setAttribute('uv', new O0(R, 2)),
      t || (X.userData.uvU = (r0 * (ye.rT + ye.rB)) / 2),
      X.setIndex(l),
      X.computeVertexNormals(),
      X
    );
  });
}
function p1(t, e, n) {
  return y(`ribbonEnd|${t}|${e}|${n}`, () => {
    const o = new xn(t, e, n, 2, 1, 1);
    o.translate(0, -e / 2, 0);
    const a = o.attributes.position;
    for (let s = 0; s < a.count; s++)
      a.getY(s) < -e + 1e-4 && Math.abs(a.getX(s)) < 1e-4 && a.setY(s, -e + t * 0.45);
    return (o.computeVertexNormals(), o);
  });
}
function B5() {
  return y('vd15Knot', () =>
    H([
      g(k(0.042, 12, 9), [0, 0, 0], null, [1.05, 0.9, 0.7]),
      g(v0(0.034, 0.014, 5, 14, 10), [-0.04, 0.012, -0.005], [0, 0, 0.35], [1.2, 0.8, 0.6]),
      g(v0(0.034, 0.014, 5, 14, 10), [0.04, 0.012, -0.005], [0, 0, -0.35], [1.2, 0.8, 0.6]),
    ]),
  );
}
function E5() {
  return y('vd15Scabbard', () =>
    g(
      P0(
        [
          [0, -Nt],
          [0.022, -Nt + 0.012],
          [0.032, -Nt + 0.05],
          [0.04, -0.2],
          [0.043, -0.02],
          [0.043, 0],
          [0, 0],
        ],
        _(12, 6, 8),
        0,
        r0,
        !0,
      ),
      null,
      null,
      [1, 1, 0.55],
    ),
  );
}
function Z5() {
  return y('vd15ScabbardFit', () => {
    const t = _(12, 6, 8),
      e = (o, a, s) => g(new l0(a, a, s, t, 1, !0), [0, o, 0], null, [1, 1, 0.55]),
      n = [
        e(-0.025, 0.047, 0.05),
        e(-0.15, 0.046, 0.022),
        e(-0.32, 0.044, 0.022),
        g(
          P0(
            [
              [0, -Nt - 0.006],
              [0.026, -Nt + 0.01],
              [0.036, -Nt + 0.06],
              [0.037, -Nt + 0.075],
            ],
            t,
            0,
            r0,
            !0,
          ),
          null,
          null,
          [1, 1, 0.55],
        ),
      ];
    return H(n);
  });
}
function Y5(t) {
  return y('vd15Palm' + t, () =>
    H([
      ee(_(12, 6, 8), _(9, 4, 6), (e, n, o) => {
        const a = m0(0, -1, n);
        return [e * 0.05 * (1 - 0.15 * a), -0.085 + n * 0.085, o * 0.024 + 0.004 - 0.008 * a * a];
      }),
      S0([t * 0.04, -0.035, 0.012], [t * 0.058, -0.085, 0.024], 0.016, _(6, 4, 5), 0.012),
    ]),
  );
}
function H5(t, e, n, o) {
  const {
      panel: a,
      roll: s,
      locks: d,
      gaiters: u,
      jacket: c,
      streamer: r,
      bead: h,
    } = ur(t, Te, e ? 'vdQi' : 'vdSword', { fit: 0.865, waist: 0.231, shoulder: 0.935 }),
    l = 1522513,
    R = 3308935,
    S = 12968667,
    f = 15121777,
    X = 16774365,
    p = e ? X : l,
    L = e ? l : X;
  a('inside', B, r0, (w, M) => 0.285 - 0.112 * Math.cos(M), R, {
    hem: l,
    piping: f,
    pattern: 'silk',
    flare: 0.074,
    lift: -0.016,
    depth: 0.007,
    twist: 0.14,
  });
  for (const w of [-1, 1]) {
    a('coat' + w, w * 1.48, 2.96, (E) => 0.385 + w * E * 0.118 - 0.095 * E ** 4, w < 0 ? p : L, {
      side: w,
      lift: 0.012,
      spread: 0.83,
      flare: 0.18,
      hem: w < 0 ? R : l,
      piping: f,
      pattern: 'brocade',
      weight: 0.39,
    });
    const M = w < 0 ? t.shR : t.shL;
    (s(M, [0, -0.032, 0], 0.091, 0.022, w < 0 ? p : R, { tilt: 0.21 * w }),
      s(M, [0, -0.061, 0], 0.091, 0.009, f, { tilt: 0.21 * w }),
      d('temple' + w, t.head, n, [
        [
          0.121,
          0.072,
          [0.08 * w, 0.36, 0.24],
          [0.293 * w, 0.236, 0.29],
          [0.354 * w, 0.008, 0.274],
          [0.338 * w, -0.212, 0.222],
        ],
        [
          0.081,
          0.053,
          [0.334 * w, 0.227, 0.185],
          [0.442 * w, 0.03, 0.113],
          [0.433 * w, -0.186, 0.117],
          [0.466 * w, -0.308, 0.025],
        ],
      ]));
  }
  const x = [
    [0.92, 0.444],
    [0.55, 0.333],
    [0.1, 0.245],
    [-0.3, 0.185],
    [-0.91, 0.11],
  ];
  (c.add(
    Y0(i(Ie('passCloud', t.tw, [x], 0.11, 0.029), t.M.t(l), { outline: !1 }), 'brocade', [3, 0.26], 0.85, R),
  ),
    c.add(
      Y0(i(Ie('passCloudPiping', t.tw, [x], 0.019, 0.036), t.M.t(f), { outline: !1 }), 'silk', [4, 1], 0.65),
    ));
  const b = r1(t, 0.385, 0.189, 0.063);
  (b.translateZ(0.037),
    b.add(u0(i(K0(0.074, 0.009, 5, 22), t.M.t(f), { outline: !1 }), 1)),
    c.add(b),
    s(t.torso, [0, 0.112, 0], 0.24, 0.018, R, { tilt: -0.12, depth: 0.93 }),
    u(l, R, f),
    d('knot', t.head, n, [
      [0.22, 0.16, [0, 0.4, -0.13], [-0.07, 0.558, -0.14], [0.014, 0.649, -0.181], [0.149, 0.522, -0.276]],
      [
        0.17,
        0.126,
        [0, 0.44, -0.116],
        [0.106, 0.567, -0.106],
        [0.094, 0.659, -0.194],
        [-0.073, 0.554, -0.225],
      ],
      [
        0.21,
        0.094,
        [0.068, 0.373, 0.215],
        [-0.006, 0.319, 0.366],
        [-0.17, 0.23, 0.414],
        [-0.302, 0.107, 0.352],
      ],
    ]),
    s(t.head, [0, 0.528, -0.137], 0.135, 0.022, R, { pitch: -0.18 }),
    h(t.head, [0, 0.532, 0.005], 0.038, S),
    r('long', t.head, [0.082, 0.526, -0.19], 0.886, 0.127, e ? S : R, {
      edge: f,
      pitch: 1.03,
      yaw: 0.93,
      curl: -0.29,
    }),
    r('short', t.head, [0.088, 0.502, -0.176], 0.722, 0.071, o, {
      pitch: 1.14,
      phase: 1.9,
      yaw: 1.07,
      curl: -0.24,
    }));
}
function X2(t, e) {
  if (m === 0) return k5(t, e);
  const n = m === 2,
    o = [15978414, 15978414, 15253660, 16176312][e & 3],
    a = [2763574, 2764350, 3813164, 3681076][e & 3],
    s = 16512228,
    d = 15390894,
    u = 16776436,
    c = 13214287,
    r = 14859100,
    h = 3812903,
    l = 15326400,
    R = 15659250,
    S = e === 0 ? 12876310 : e === 7 ? bo : Ae[e],
    f = Kt(S, 0.8),
    X = $0(2.1, 1.9, 1.35),
    p = t.build === 'khi',
    L = Tt,
    x = !!t.passScale && !L,
    b = 16513782,
    w = D0({
      top: x && !p ? 12245720 : s,
      legs: { thigh: x ? 3493475 : l, shin: L ? 15128244 : l, foot: h, sole: 14273456 },
      arms: { upper: s, shoulder: s, forearm: s, hand: o, wide: !0, sleeveGeo: m5, lining: 11770478, hem: c },
      face: {
        skin: o,
        eyeColor: 2365972,
        iris: 10118184,
        eyeW: 0.066,
        eyeH: x ? 0.085 : 0.096,
        brow: { color: a, angle: 0.12, r: 0.017, len: 0.088, dy: 0.05, arch: 0.01 },
        mouth: 'smile',
        blush: !0,
        blushColor: 16752783,
      },
    }),
    { M, torso: E, rig: Z, head: A } = w;
  ((E.children[0].geometry = w5(w.tw)), (w.shR.position.x *= 1.06), (w.shL.position.x *= 1.06));
  const G = [1.3, 1.5],
    F = 0.38,
    D = 16048806;
  Gt(E.children[0], 'brocade', G, F);
  for (let n0 = 0; n0 < w.sleeves.length; n0 += 3)
    (Gt(w.sleeves[n0], 'brocade', G, F),
      Gt(w.sleeves[n0 + 1], 'silk', 1.2, 0.35),
      Y0(w.sleeves[n0 + 2], 'brocade', [3, 5], 0.8, D));
  for (const n0 of w.shoes || []) Y0(n0, 'felt', [2, 1], 0.55);
  (A.add(Y0(u0(i(p5(L), M.t(a), { outline: M0 }), 0.5), 'hair', [4, 1.5], 0.6)),
    A.add(Y0(u0(i(L5(), M.t(a), { outline: M0 }), 0.3), 'hair', [3, 3], 0.6)));
  const $ = n ? t0(new W()) : null;
  ($ &&
    ($.position.set(0, 0.36, 0.2),
    A.add($),
    $.add(
      Y0(u0(i(X5(), M.t(Kt(a, 1.25)), { outline: !1, pos: [0, -0.36, -0.2] }), 0.5), 'hair', [4, 1.5], 0.6),
    )),
    A.add(Y0(u0(i(S5(), M.t(r), { outline: N }), 1), 'engrave', [3, 4], 0.55)),
    A.add(
      i(m === 2 ? k(0.012, L ? 8 : 10, L ? 6 : 8) : h0(0.012, 5, 1), $0(1.3, 1.12, 0.72), {
        outline: !1,
        pos: [0, 0.471, 0.086],
      }),
    ));
  const o0 = M.t(S),
    U = L0(A, o0, [-0.04, 0.47, -0.17], 0.045, 0.2, 0.016),
    v = L0(U, o0, [0, -0.2, 0], 0.04, 0.14, 0.016),
    C = L0(A, o0, [0.045, 0.47, -0.17], 0.045, 0.17, 0.016),
    O = t0(new W());
  (O.position.set(0, 0.06, -0.33),
    A.add(O),
    O.add(Y0(u0(i(R5(), M.t(a), { outline: M0 }), 0.5), 'hair', [4, 1.5], 0.6)),
    L ||
      E.add(
        Y0(
          i(c0(0.142, 0.03, 6, 22, 8), M.t(c), {
            pos: [0, 0.452, 0],
            rot: [B / 2 + 0.25, 0, 0],
            scale: [1, 0.92, 1],
          }),
          'brocade',
          [3, 0.4],
          0.75,
          D,
        ),
      ));
  const I = [
      [0.95, 0.468],
      [0.35, 0.41],
      [-0.15, 0.33],
      [-0.55, 0.24],
      [-0.85, 0.15],
    ],
    e0 = [
      [-0.95, 0.468],
      [-0.42, 0.405],
      [-0.14, 0.35],
    ],
    q = (n0, d0) => n0.map(([T, V], p0) => [T, Math.min(0.468, V + d0 * (p0 ? 1 : 0))]);
  E.add(
    Y0(
      i(
        ze('vd15Inner3', w.tw, [q([...I.slice(0, 2), [0, 0.355]], 0.035), q(e0, 0.035)], 0.06, 0.008),
        M.t(u),
        { outline: !1 },
      ),
      'silk',
      [1.2, 0.15],
      0.35,
    ),
  );
  const z = Ie('vd15Collar', w.tw, [I, e0], 0.062, 0.016);
  let J = 0;
  {
    const n0 = z.attributes.uv;
    for (let d0 = 0; d0 < n0.count; d0++) J = Math.max(J, n0.getX(d0));
  }
  if ((E.add(Y0(u0(i(z, M.t(c), { outline: !1 }), 0.5), 'brocade', [1.5 / J, 0.2], 0.8, D)), !x)) {
    const n0 = new W();
    ((n0.position.y = 0.05), Z.add(n0), (w.skirt = n0));
    const d0 = L && m === 1,
      T = (V) => (d0 ? M.t(V) : M.t(V, { side: _0 }));
    (n0.add(Gt(i(Zn('main'), T(d), { outline: M0 }), 'brocade', G, F)),
      n0.add(Y0(u0(i(Zn(d0 ? 'bandw' : 'band'), M.t(c), { outline: M0 }), 0.5), 'brocade', [7, 4.2], 0.8, D)),
      n0.add(Gt(i(Zn('flap'), T(d), { outline: N }), 'brocade', G, F)),
      n0.add(Y0(oe(u0(i(Zn('flapTrim'), T(c), { outline: N }), 0.5), 0.5), 'brocade', [0.13, 0.2], 0.8, D)));
  }
  L &&
    (Mo(w, b, 0.132, 0.03, -0.14),
    bn(w, b, { R: 0.43, t: 0.06, y: 0.075, tilt: -0.32 }),
    qt(w, b, { R: 0.18, t: 0.085, y: 0.455, segs: m === 1 ? 16 : 22 }));
  const P = [];
  (E.add(
    u0(
      i(
        y('vd15Sash2', () =>
          P0(
            [
              [0.262, -0.048],
              [0.272, -0.036],
              [0.276, 0],
              [0.272, 0.036],
              [0.262, 0.048],
            ],
            _(32, 10, 18),
            0,
            r0,
            !0,
          ),
        ),
        M.t(S),
        { pos: [0, 0.03, 0], scale: [1, 1, s0] },
      ),
      0.5,
    ),
  ),
    Gt(E.children[E.children.length - 1], 'silk', 1, 0.6),
    E.add(
      Y0(
        oe(u0(i(B5(), M.t(S), { pos: [0.11, 0.03, 0.222], rot: [-0.1, 0.42, 0] }), 0.5), 0.4),
        'silk',
        [0.7, 0.7],
        0.5,
      ),
    ));
  const Q = M.t(f),
    a0 = t0(new W());
  (a0.position.set(0.1, 0, 0.226),
    E.add(a0),
    a0.add(Y0(oe(u0(i(p1(0.06, 0.18, 0.014), Q), 0.5), 0.6), 'silk', [1, 1], 0.45)));
  const w0 = t0(new W());
  (w0.position.set(0, -0.18, 0),
    a0.add(w0),
    w0.add(Y0(oe(u0(i(p1(0.055, 0.12, 0.014), Q), 0.5), 0.6), 'silk', [1, 0.7], 0.45)));
  const E0 = t0(new W());
  (E0.position.set(0.15, 0, 0.202),
    E.add(E0),
    E0.add(Y0(oe(u0(i(p1(0.052, 0.24, 0.014), Q), 0.5), 0.6), 'silk', [1, 1.3], 0.45)));
  let k0 = null;
  if (L) {
    k0 = qe(w, {
      color: d,
      lining: S,
      trim: b,
      trimT: 0.045,
      y: 0.44,
      rT: 0.18,
      rM: 0.3,
      rB: 0.47,
      L1: 0.38,
      L2: 0.36,
      arc: B * 0.72,
      k: p ? 0.7 : 1,
    });
    const n0 = new W();
    (n0.position.set(0, -0.2, -0.065 * s0 - 0.006), n0.rotation.set(-0.26, B, 0), k0.up.add(n0));
    const d0 = M.t(2038553),
      T = M.t(16513524),
      V = 0.085,
      p0 = m === 1 ? 14 : 20,
      g0 = m === 1 ? 8 : 12;
    (n0.add(i(B0(V * 1.12, p0), d0, { outline: !1 })),
      n0.add(i(B0(V, p0, -B / 2, B), T, { outline: !1, pos: [0, 0, 0.003] })),
      n0.add(i(B0(V / 2, g0), T, { outline: !1, pos: [0, V / 2, 0.006] })),
      n0.add(i(B0(V / 2, g0), d0, { outline: !1, pos: [0, -V / 2, 0.006] })));
  } else r1(w, B, 0.27, 0.085);
  let N0 = null;
  const Ft = [];
  if (p) {
    E.add(
      Y0(
        u0(
          i(
            ze(
              'vd15Baldric',
              w.tw,
              [
                [
                  [-2.2, 0.42],
                  [-1.6, 0.46],
                  [-1, 0.45],
                  [-0.5, 0.36],
                  [0.1, 0.27],
                  [0.7, 0.21],
                  [1.25, 0.19],
                ],
              ],
              0.042,
            ),
            M.t(h),
            { outline: !1 },
          ),
          0.5,
        ),
        'leather',
        [6, 0.25],
        0.45,
      ),
    );
    const n0 = new W();
    (n0.position.set(-0.284, 0.472, -0.27),
      n0.rotation.set(0.06, 0, 0.6),
      E.add(n0),
      k0 &&
        (k0.up.updateMatrix(),
        (n0.position.z -= 0.035),
        n0.updateMatrix(),
        n0.matrix.premultiply(no.copy(k0.up.matrix).invert()).decompose(n0.position, n0.quaternion, n0.scale),
        k0.up.add(n0)),
      n0.add(Gt(u0(i(E5(), M.t(4663071)), 0.5), 'leather', 8, 0.35)),
      n0.add(Y0(u0(i(Z5(), M.t(r), { outline: !1 }), 1), 'engrave', [3, 1], 0.6)));
    const d0 = new W();
    (d0.position.set(0, 0.1, 0),
      d0.rotation.set(0, 0, B),
      n0.add(d0),
      d0.add(Y0(u0(i(Cs(), M.t(h)), 0.5), 'twill', [2, 3], 0.5)),
      d0.add(Y0(u0(i(vs(), M.t(r)), 1), 'engrave', [2, 2], 0.5)),
      (N0 = t0(new W())),
      N0.position.set(0, 0.215, 0),
      n0.add(N0),
      N0.add(Y0(oe(i(Os(), M.t(S)), 0.35), 'hair', [2, 3], 0.5)),
      N0.add(
        i(m === 2 ? k(0.019, L ? 8 : 10, L ? 6 : 8) : h0(0.019, 6, 2), X, {
          outline: !1,
          pos: [0, -0.078, 0],
        }),
      ));
    for (const T of [w.handR, w.handL]) {
      const V = t0(new W());
      (T.add(V), V.add(i(Y5(T === w.handR ? 1 : -1), M.t(o))), Ft.push(V));
    }
    w.anchors.weaponTip = w.handR;
  } else {
    const n0 = new W();
    (w.handR.add(n0),
      (w.weaponR = n0),
      n0.add(Y0(u0(i(Cs(), M.t(h)), 0.5), 'twill', [2, 3], 0.5)),
      n0.add(Y0(u0(i(vs(), M.t(r)), 1), 'engrave', [2, 2], 0.5)),
      n0.add(u0(i(M5(), M.t(Kt(R, 0.9)), { outline: N }), 0.7)),
      n && n0.add(u0(i(b5(), M.t(10134445), { outline: !1 }), 1)),
      n0.add(i(g5(), $0(1.2, 1.1, 0.8), { outline: !1 })));
    const d0 = new R0();
    (d0.position.set(0, Do, 0),
      n0.add(d0),
      (N0 = t0(new W())),
      N0.position.set(0, -0.122, 0),
      n0.add(N0),
      N0.add(Y0(oe(i(Os(), M.t(S)), 0.35), 'hair', [2, 3], 0.5)),
      N0.add(
        i(m === 2 ? k(0.019, L ? 8 : 10, L ? 6 : 8) : h0(0.019, 6, 2), X, {
          outline: !1,
          pos: [0, -0.078, 0],
        }),
      ),
      w.handL.add(
        u0(
          i(
            y('swordFinger15b', () =>
              H([
                g(Gs(0.088, 0.0175, 0.0135), [0.001, -0.112, 0.03], [0.12, 0, 0.04]),
                g(Gs(0.078, 0.017, 0.013), [0.026, -0.106, 0.029], [0.12, 0, -0.03]),
              ]),
            ),
            M.t(o),
          ),
          0.35,
        ),
      ),
      (w.anchors.weaponTip = d0));
  }
  const Jt = w.root;
  return (
    w.sec.push((n0) => {
      const d0 = n0.time + n0.seed,
        T = n0.run;
      (U.rotation.set(
        0.5 + T * 0.7 + Math.sin(d0 * 2.3) * 0.1 + Math.sin(d0 * 12) * 0.1 * T,
        0,
        -0.18 + Math.sin(d0 * 1.7) * 0.06,
      ),
        (v.rotation.x = 0.15 + T * 0.3 + Math.sin(d0 * 2.3 - 0.9) * 0.15 + Math.sin(d0 * 13 - 1) * 0.2 * T),
        C.rotation.set(
          0.42 + T * 0.65 + Math.sin(d0 * 2.6 + 1) * 0.1 + Math.sin(d0 * 13 + 1) * 0.1 * T,
          0,
          0.2 + Math.sin(d0 * 1.4) * 0.06,
        ),
        (O.rotation.x = 0.1 + T * 0.55 + Math.sin(d0 * 1.8) * 0.05 + Math.sin(d0 * 10) * 0.06 * T),
        (O.rotation.z = Math.sin(d0 * 1.1) * 0.06),
        $ &&
          $.rotation.set(
            Math.sin(d0 * 2.1) * 0.05 - T * 0.12 + Math.sin(d0 * 9) * 0.05 * T,
            0,
            Math.sin(d0 * 1.6) * 0.06,
          ),
        a0.rotation.set(
          (x ? -0.68 : -0.3) - T * 0.15 + Math.sin(d0 * 2) * 0.07 - Math.abs(Math.sin(d0 * 11)) * 0.14 * T,
          0,
          0.06 + Math.sin(d0 * 1.5) * 0.07,
        ),
        (w0.rotation.x = -0.05 + Math.sin(d0 * 2 - 0.8) * 0.14 + Math.sin(d0 * 12) * 0.22 * T),
        E0.rotation.set(
          (x ? -0.64 : -0.32) -
            T * 0.15 +
            Math.sin(d0 * 2.2 + 1) * 0.07 -
            Math.abs(Math.sin(d0 * 11 + 1)) * 0.14 * T,
          0,
          -0.1 + Math.sin(d0 * 1.3) * 0.07,
        ));
      for (let V = 0; V < P.length; V++)
        Le(P[V], Jt, 0.85, T * 0.5 + Math.sin(d0 * 2.2 + V) * 0.08, Math.sin(d0 * 1.7 + V * 2) * 0.08);
      (N0 && Le(N0, Jt, 1, T * 0.7 + Math.sin(d0 * 2.4) * 0.15, Math.sin(d0 * 1.9) * 0.18),
        Ft.length && p2(n0, Ft));
    }),
    x && ((a0.position.z = 0.25), (E0.position.z = 0.231), (a0.scale.y = E0.scale.y = 0.68), H5(w, p, a, S)),
    p
      ? Z0(w, {
          passHeads: x && 2.43,
          style: 'qiPalm',
          radius: 0.45,
          deadKeys: pe,
          rest: Y({
            SRX: 0.06,
            SRZ: 0.24,
            ERX: -0.4,
            SLX: -0.62,
            SLZ: -0.3,
            ELX: -1.55,
            HX: -0.04,
            ...(x && {
              SLZ: 0.12,
              SRZ: 0.45,
              BYAW: 0.26,
              HY: -0.18,
              LRZ: 0.24,
              LLZ: 0.17,
              LRX: -0.22,
              KR: 0.19,
            }),
          }),
          opts: t,
          key: 'heroVDkhi' + e,
        })
      : Z0(w, {
          passHeads: x && 2.43,
          style: 'jian',
          radius: 0.45,
          holdR: !0,
          deadKeys: Y({ WR: 0.25 }, pe),
          rest: Y({
            SRX: -0.22 - 0.08 * En,
            ERX: -0.35 - 0.1 * En,
            SRZ: 0.55 + 0.12 * En,
            WR: 1.98 - 0.05 * En,
            SLX: -0.4,
            SLZ: -0.3,
            ELX: -1.95,
            HX: -0.05,
            ...(x && {
              SLZ: 0.25,
              SRZ: 0.64,
              BYAW: -0.19,
              HY: 0.19,
              LLX: -0.205,
              LLZ: 0.28,
              KL: 0.22,
              LRZ: 0.24,
              WR: 1.84,
            }),
          }),
          runPose: a1,
          preAct: We,
          opts: t,
          key: 'heroVD' + e,
        })
  );
}
function k5(t, e) {
  const n = [15978414, 15978414, 15253660, 16176312][e & 3],
    o = [3815494, 3290694, 4470836, 4207420][e & 3],
    a = 16511968,
    s = 15785908,
    d = 13609566,
    u = 4010281,
    c = 15853258,
    r = 16248016,
    h = 12884556,
    l = 15198698,
    R = e === 0 ? 12876310 : e === 7 ? bo : Ae[e],
    S = Kt(R, 0.82),
    f = t.build === 'khi',
    X = Tt,
    p = 16513782,
    L = D0({
      top: a,
      skirt: { color: s, bot: 0.4, len: 0.34, jag: 0 },
      legs: { thigh: c, shin: X ? 15128244 : c, foot: u, sole: 15985366 },
      arms: { upper: a, shoulder: a, forearm: a, hand: n, wide: !0 },
      face: {
        skin: n,
        eyeColor: 2365972,
        iris: 10118184,
        eyeW: 0.066,
        eyeH: 0.096,
        brow: { color: o, angle: 0.1, r: 0.017, len: 0.088, dy: 0.05 },
        mouth: 'smile',
        blush: !0,
        blushColor: 16752783,
      },
    }),
    { M: x, torso: b, rig: w, head: M } = L;
  (M.add(u0(i(f2(), x.t(o), { outline: N }), 0.5)),
    M.add(
      i(
        y('vdCrown', () =>
          H([
            g(new l0(0.1, 0.07, 0.1, _(12, 6, 8)), [0, 0.52, -0.05], [-0.15, 0, 0], [1, 1, 0.85]),
            g(new yt(0.06, 0.08, _(8, 4, 5)), [0, 0.6, -0.065], [-0.15, 0, 0], [1, 1, 0.55]),
          ]),
        ),
        x.t(r),
        { outline: N },
      ),
    ),
    M.add(
      i(
        y('vdPin', () =>
          H([
            S0([-0.2, 0.52, -0.035], [0.2, 0.535, -0.065], 0.015, 5),
            ...(m ? [g(k(0.024, 8, 6), [-0.2, 0.52, -0.035]), g(k(0.024, 8, 6), [0.2, 0.535, -0.065])] : []),
          ]),
        ),
        x.t(d),
        { outline: !1 },
      ),
    ));
  const E = x.t(R),
    Z = L0(M, E, [-0.035, 0.5, -0.13], 0.045, m ? 0.2 : 0.3, 0.018),
    A = m ? L0(Z, E, [0, -0.2, 0], 0.04, 0.12, 0.018) : new R0(),
    G = L0(M, E, [0.04, 0.5, -0.13], 0.045, m ? 0.17 : 0.26, 0.018),
    F = t0(new W());
  if (
    (F.position.set(0, 0, -0.3),
    M.add(F),
    F.add(u0(i(yo('vd', 0.36, 0.12, 0.08, 0.5), x.t(o), { outline: N }), 0.5)),
    Bo(L, d),
    w.add(
      i(c0(0.4, 0.024, 5, 32, 12), x.t(d), { pos: [0, -0.28, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] }),
    ),
    X &&
      (Mo(L, p, 0.1, 0.03, -0.13),
      bn(L, p, { R: 0.43, t: 0.06, y: 0.075, tilt: -0.32 }),
      qt(L, p, { R: 0.18, t: 0.085, y: 0.455 }),
      me(L, p)),
    !X || m === 1)
  )
    for (const e0 of [L.elR, L.elL])
      e0.add(i(c0(0.1, 0.02, 5, 16, 7), x.t(d), { pos: [0, -0.128, 0], rot: [B / 2, 0, 0] }));
  (b.add(i(c0(0.287, 0.04, 6, 28), x.t(R), { pos: [0, 0.03, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] })),
    m > 0 && b.add(i(k(0.045, 10, 8), x.t(R), { pos: [0.11, 0.025, 0.235], scale: [1.1, 0.85, 0.8] })));
  const D = x.t(S),
    $ = L0(b, D, [0.1, 0, 0.24], 0.06, m ? 0.2 : 0.3, 0.018),
    o0 = m ? L0($, D, [0, -0.2, 0], 0.055, 0.1, 0.018) : new R0(),
    U = L0(b, D, [0.15, 0, 0.22], 0.055, 0.24, 0.018);
  let v = null;
  if (X) {
    v = qe(L, {
      color: s,
      lining: R,
      trim: p,
      trimT: 0.045,
      y: 0.44,
      rT: 0.18,
      rM: 0.3,
      rB: 0.47,
      L1: 0.38,
      L2: 0.36,
      arc: B * 0.72,
      k: f ? 0.7 : 1,
    });
    const e0 = new W();
    (e0.position.set(0, -0.2, -0.065 * s0 - 0.006), e0.rotation.set(-0.26, B, 0), v.up.add(e0));
    const q = x.t(2038553),
      z = x.t(16513524),
      J = 0.085;
    (e0.add(i(B0(J * 1.12, 20), q, { outline: !1 })),
      e0.add(i(B0(J, 20, -B / 2, B), z, { outline: !1, pos: [0, 0, 0.003] })),
      e0.add(i(B0(J / 2, 12), z, { outline: !1, pos: [0, J / 2, 0.006] })),
      e0.add(i(B0(J / 2, 12), q, { outline: !1, pos: [0, -J / 2, 0.006] })));
  } else r1(L, B, 0.27, 0.085);
  let C = null;
  const O = [];
  if (f) {
    b.add(
      i(
        ze(
          'vdBaldric',
          L.tw,
          [
            [
              [-2.2, 0.42],
              [-1.6, 0.46],
              [-1, 0.45],
              [-0.5, 0.33],
              [0.1, 0.2],
              [0.7, 0.09],
              [1.25, 0],
            ],
          ],
          0.04,
        ),
        x.t(u),
        { outline: !1 },
      ),
    );
    const e0 = new W();
    if (
      (e0.position.set(-0.284, 0.472, -0.27),
      e0.rotation.set(0.06, 0, 0.6),
      b.add(e0),
      v &&
        (v.up.updateMatrix(),
        (e0.position.z -= 0.035),
        e0.updateMatrix(),
        e0.matrix.premultiply(no.copy(v.up.matrix).invert()).decompose(e0.position, e0.quaternion, e0.scale),
        v.up.add(e0)),
      e0.add(i(l5(), x.t(u))),
      e0.add(i(c5(), x.t(h), { outline: m ? !1 : N })),
      m > 0 && ((C = t0(new W())), C.position.set(0, h2 + 0.02, 0), e0.add(C), C.add(i(go(), x.t(R)))),
      m > 0)
    )
      for (const q of [L.handR, L.handL]) {
        const z = t0(new W());
        (q.add(z), z.add(i(d5(q === L.handR ? 1 : -1), x.t(n))), O.push(z));
      }
    L.anchors.weaponTip = L.handR;
  } else {
    const e0 = new W();
    (L.handR.add(e0),
      (L.weaponR = e0),
      e0.add(i(b0(0.022, 0.024, 0.17, 7), x.t(u), { pos: [0, -0.005, 0] })),
      e0.add(u0(i(u2(), x.t(h)), 1)),
      e0.add(u0(i(d2(), x.t(l), { outline: N }), 1)));
    const q = new R0();
    (q.position.set(0, To, 0),
      e0.add(q),
      (C = t0(new W())),
      C.position.set(0, -0.125, 0),
      e0.add(C),
      C.add(i(_o(), x.t(R))),
      m > 0 &&
        L.handL.add(
          i(
            y('swordFinger', () =>
              H([
                g(C0(0.017, 0.06, 6), [-0.012, -0.085, 0.01]),
                g(C0(0.017, 0.055, 6), [0.014, -0.08, 0.01]),
              ]),
            ),
            x.t(n),
          ),
        ),
      (L.anchors.weaponTip = q));
  }
  const I = L.root;
  return (
    L.sec.push((e0) => {
      const q = e0.time + e0.seed,
        z = e0.run;
      (Z.rotation.set(
        0.5 + z * 0.7 + Math.sin(q * 2.3) * 0.1 + Math.sin(q * 12) * 0.1 * z,
        0,
        -0.18 + Math.sin(q * 1.7) * 0.06,
      ),
        (A.rotation.x = 0.15 + z * 0.3 + Math.sin(q * 2.3 - 0.9) * 0.15 + Math.sin(q * 13 - 1) * 0.2 * z),
        G.rotation.set(
          0.42 + z * 0.65 + Math.sin(q * 2.6 + 1) * 0.1 + Math.sin(q * 13 + 1) * 0.1 * z,
          0,
          0.2 + Math.sin(q * 1.4) * 0.06,
        ),
        (F.rotation.x = 0.08 + z * 0.55 + Math.sin(q * 1.8) * 0.04 + Math.sin(q * 10) * 0.05 * z),
        (F.rotation.z = Math.sin(q * 1.1) * 0.05),
        $.rotation.set(
          -0.3 - z * 0.15 + Math.sin(q * 2) * 0.06 - Math.abs(Math.sin(q * 11)) * 0.12 * z,
          0,
          0.06 + Math.sin(q * 1.5) * 0.06,
        ),
        (o0.rotation.x = -0.05 + Math.sin(q * 2 - 0.8) * 0.12 + Math.sin(q * 12) * 0.2 * z),
        U.rotation.set(
          -0.32 - z * 0.15 + Math.sin(q * 2.2 + 1) * 0.06 - Math.abs(Math.sin(q * 11 + 1)) * 0.12 * z,
          0,
          -0.1 + Math.sin(q * 1.3) * 0.06,
        ),
        C && Le(C, I, 1, z * 0.7 + Math.sin(q * 2.4) * 0.15, Math.sin(q * 1.9) * 0.18),
        O.length && p2(e0, O));
    }),
    f
      ? Z0(L, {
          style: 'qiPalm',
          radius: 0.45,
          deadKeys: pe,
          rest: Y({ SRX: 0.06, SRZ: 0.24, ERX: -0.4, SLX: -0.62, SLZ: -0.3, ELX: -1.55, HX: 0.03 }),
          opts: t,
          key: 'heroVDkhi' + e,
        })
      : Z0(L, {
          style: 'jian',
          radius: 0.45,
          holdR: !0,
          deadKeys: Y({ WR: 0.25 }, pe),
          rest: Y({
            SRX: -0.12,
            ERX: -0.55,
            SRZ: 0.24,
            WR: 1.85,
            SLX: -0.62,
            SLZ: -0.3,
            ELX: -1.55,
            HX: 0.03,
          }),
          runPose: a1,
          preAct: We,
          opts: t,
          key: 'heroVD' + e,
        })
  );
}
function R2() {
  return y('ngHair', () => {
    const t = [ot(0.38, 0.448, 0.53)];
    (t.push(
      T0(-0.2, 0.15, 0.085, 0.24, 0.5, 0.45),
      T0(-0.05, 0.17, 0.095, 0.29, 0.4, 0.5),
      T0(0.12, 0.16, 0.09, 0.28, 0.4, 0.5),
    ),
      m && t.push(T0(0.26, 0.14, 0.08, 0.22, 0.5, 0.45)),
      t.push(
        K([-0.37, 0.06, 0.08], [-0.05, -1, 0.12], 0.44, 0.066),
        K([0.37, 0.06, 0.08], [0.05, -1, 0.12], 0.44, 0.066),
      ),
      t.push(g(k(0.12, 12, 10), [0, 0.41, -0.1])));
    for (const e of [-1, 1])
      t.push(
        g(new G0(0.1, 0.043, _(8, 3, 4), _(16, 6, 10)), [e * 0.15, 0.5, -0.07], [0, e * 0.45, -e * 0.42]),
      );
    return H(t);
  });
}
function A5() {
  return y('ngHairW', () => {
    const t = [ot(0.38, 0.448, 0.53)];
    return (
      t.push(
        T0(-0.2, 0.15, 0.085, 0.24, 0.5, 0.45),
        T0(-0.05, 0.17, 0.095, 0.29, 0.4, 0.5),
        T0(0.12, 0.16, 0.09, 0.28, 0.4, 0.5),
      ),
      m && t.push(T0(0.26, 0.14, 0.08, 0.22, 0.5, 0.45)),
      t.push(
        K([-0.37, 0.06, 0.08], [-0.05, -1, 0.12], 0.44, 0.066),
        K([0.37, 0.06, 0.08], [0.05, -1, 0.12], 0.44, 0.066),
      ),
      H(t)
    );
  });
}
function W5() {
  return y('ngHood', () =>
    g(
      lt(0.475, 24, 14, 0, r0, B * 0.27, B * 0.73, 9, 4, 13, 6),
      [0, 0, -0.01],
      [B / 2 + 0.12, 0, 0],
      [1, Bt, st],
    ),
  );
}
function K5() {
  const t = 0.475 * Math.sin(B * 0.27),
    e = 0.475 * Math.cos(B * 0.27);
  return y('ngHoodRim', () =>
    g(g(jt(t - 0.015, 0.055, !0, r0, 24), [0, e, 0]), [0, 0, -0.01], [B / 2 + 0.12, 0, 0], [1, Bt, st]),
  );
}
function T1() {
  return y('lotus', () => {
    if (m === 0) return h0(0.06, 5, 1).clone().scale(1, 1, 0.6);
    const t = m === 2 ? 7 : 5,
      e = [];
    for (let n = 0; n < t; n++) {
      const o = (n / t) * r0;
      e.push(
        g(
          k(0.045, 8, 6),
          [Math.sin(o) * 0.04, Math.cos(o) * 0.04, 0],
          [0.35 * Math.cos(o), -0.35 * Math.sin(o), -o],
          [0.5, 1, 0.3],
        ),
      );
    }
    return H(e);
  });
}
function S2() {
  return y('ngBeads', () => {
    const e = [];
    m === 2 && e.push(g(new G0(0.19, 0.008, 4, 28), null, [B / 2, 0, 0]));
    const n = m === 2 ? 11 : m ? 7 : 3;
    for (let o = 0; o < n; o++) {
      const a = -1.45 + (o / (n - 1)) * 2.9,
        s = [Math.sin(a) * 0.19, 0, Math.cos(a) * 0.19];
      e.push(g(m === 2 ? k(0.025, 8, 6) : h0(0.03, m ? 5 : 4, 1), s));
    }
    return H(e);
  });
}
const x2 = 0.78;
function T5() {
  return y('ngBlade', () => {
    const t = P0(
      [
        [0.03, 0.085],
        [0.027, 0.68],
        [0, x2],
      ],
      4,
    ).toNonIndexed();
    return (t.scale(1, 1, 0.3), t.computeVertexNormals(), t);
  });
}
function _5() {
  return y('ngGrip', () => g(new l0(0.018, 0.02, 0.15, _(6, 4, 5), 1, m < 2), [0, -0.005, 0]));
}
function F5() {
  return y('ngGuard', () =>
    H([
      g(f0(0.12, 0.026, 0.042), [0, 0.08, 0]),
      ...(m ? [g(h0(0.025, 5, m === 2 ? 2 : 1), [0, -0.09, 0])] : []),
    ]),
  );
}
function m2(t, e) {
  const n = [16242882, 16242882, 15781040, 16374987][e & 3],
    o = [4863048, 3946568, 5126192, 5124164][e & 3],
    a = 16316148,
    s = 13231860,
    d = 15971526,
    u = 14846630,
    c = 6962218,
    r = e === 7 ? bo : Ae[e],
    h = Kt(r, 0.85),
    l = 0.92,
    R = t.build === 'kiem',
    S = Tt,
    f = 16645627,
    X = D0({
      tw: l,
      top: a,
      skirt: { color: s, bot: 0.46, len: 0.38, jag: 0 },
      legs: { thigh: a, shin: S ? 15659250 : a, foot: u },
      arms: { upper: a, shoulder: a, forearm: a, hand: n, wide: !0 },
      face: {
        skin: n,
        eyeColor: 2759204,
        iris: 5214144,
        eyeW: 0.074,
        eyeH: 0.108,
        eyeY: -0.04,
        lashes: !0,
        brow: { color: o, angle: -0.12, r: 0.012, len: 0.07, dy: 0.055 },
        mouth: 'smile',
        mouthColor: 12867182,
        blush: !0,
        blushColor: 16752564,
      },
    }),
    { M: p, torso: L, rig: x, head: b } = X,
    w = p.t(r);
  let M, E;
  if (S) {
    b.add(u0(i(A5(), p.t(o), { outline: N }), 0.5));
    const P = new W();
    (m || P.scale.setScalar(1.06),
      b.add(P),
      P.add(i(W5(), p.t(f), { outline: M0 })),
      P.add(i(K5(), p.t(15986416), { outline: N })),
      P.add(
        i(
          y('ngFoxEars', () =>
            H(
              [-1, 1].map((Q) =>
                K([Q * 0.25, 0.33, -0.06], [Q * 0.45, 1, -0.15], 0.2, 0.1, 6).scale(1, 1, 0.6),
              ),
            ),
          ),
          p.t(f),
          { outline: N },
        ),
      ),
      m > 0 &&
        P.add(
          i(
            y('ngFoxEarsIn', () =>
              H(
                [-1, 1].map((Q) =>
                  K([Q * 0.25, 0.34, -0.035], [Q * 0.45, 1, -0.12], 0.15, 0.06, 5).scale(1, 1, 0.6),
                ),
              ),
            ),
            p.t(d),
            { outline: !1 },
          ),
        ),
      P.add(i(T1(), p.t(d), { pos: [0.3, 0.29, 0.22], rot: [-0.5, 0.6, 0] })),
      m > 0 && P.add(i(k(0.022, 8, 6), p.t(16110442), { outline: !1, pos: [0.31, 0.3, 0.235] })),
      (M = L0(b, w, [-0.07, -0.06, -0.44], 0.045, m ? 0.2 : 0.3, 0.016)),
      (E = L0(b, w, [0.07, -0.06, -0.44], 0.045, m ? 0.2 : 0.3, 0.016)),
      m > 0 && b.add(i(k(0.045, 10, 8), w, { pos: [0, -0.04, -0.45], scale: [1.4, 0.8, 0.7] })));
  } else
    (b.add(Ve(u0(i(R2(), p.t(o), { outline: N }), 0.5))),
      b.add(i(T1(), p.t(d), { pos: [0.19, 0.41, 0.1], rot: [-0.75, 0.35, 0] })),
      m > 0 && b.add(i(k(0.022, 8, 6), p.t(16110442), { outline: !1, pos: [0.19, 0.425, 0.115] })),
      m > 0 && b.add(i(S0([0.12, 0.38, 0], [0.33, 0.47, -0.2], 0.01, 5), p.t(15327954), { outline: !1 })),
      (M = L0(b, w, [-0.12, 0.42, -0.17], 0.04, m ? 0.2 : 0.3, 0.016)),
      (E = L0(b, w, [0.12, 0.42, -0.17], 0.04, m ? 0.2 : 0.3, 0.016)));
  const Z = t0(new W());
  (Z.position.set(0, -0.02, -0.3),
    b.add(Z),
    Z.add(u0(i(yo('ng', 0.52, 0.2, 0.17, 0.42), p.t(o), { outline: N }), 0.5)),
    x.add(
      i(
        y('ngOverskirt', () => {
          const P = new l0(0.285 * l, 0.42, 0.27, _(18, 8, 12), 1, !0, 0.5, r0 - 1);
          return (P.translate(0, -0.135, 0), P);
        }),
        p.t(a, { side: _0 }),
        { outline: N, pos: [0, 0.05, 0], scale: [1, 1, s0] },
      ),
    ),
    x.add(
      i(c0(0.46 * l, 0.022, 5, 32, 12), p.t(d), {
        pos: [0, -0.32, 0],
        rot: [B / 2, 0, 0],
        scale: [1, s0, 1],
      }),
    ),
    Bo(X, d),
    L.add(
      i(c0(0.28 * l + 0.005, 0.05, 6, 28), p.t(r), {
        pos: [0, 0.04, 0],
        rot: [B / 2, 0, 0],
        scale: [1, s0, 1],
      }),
    ));
  const A = new W();
  (A.position.set(0, 0.05, -0.23),
    L.add(A),
    A.add(
      i(
        y('ngBow', () =>
          H([
            g(k(0.07, 10, 8), [-0.075, 0.01, 0], [0, 0, 0.35], [1, 0.62, 0.5]),
            g(k(0.07, 10, 8), [0.075, 0.01, 0], [0, 0, -0.35], [1, 0.62, 0.5]),
            g(k(0.035, 8, 6), [0, 0, 0.01]),
          ]),
        ),
        p.t(r),
      ),
    ));
  const G = p.t(h),
    F = L0(A, G, [-0.03, -0.01, -0.01], 0.055, m ? 0.2 : 0.34, 0.016),
    D = m ? L0(F, G, [0, -0.2, 0], 0.05, 0.16, 0.016) : new R0(),
    $ = L0(A, G, [0.03, -0.01, -0.01], 0.055, m ? 0.18 : 0.3, 0.016),
    o0 = m ? L0($, G, [0, -0.18, 0], 0.05, 0.14, 0.016) : new R0();
  (S &&
    (ke(X, s, { rT: 0.14, rB: 0.36, h: 0.22, y: 0.48, trim: f, trimT: 0.032 }),
    qt(X, f, { R: 0.165, t: 0.09, y: 0.465 }),
    me(X, f, 0.083, 0.036)),
    L.add(i(S2(), p.t(c), { outline: !1, pos: [0, 0.44, 0], rot: [0.42, 0, 0] })),
    L.add(i(m ? k(0.036, 10, 8) : h0(0.04, 5, 1), p.t(u), { pos: [0, 0.37, 0.18] })));
  const U = p.t(a),
    v = [];
  for (const P of [X.elR, X.elL]) {
    P.add(i(c0(0.104, 0.022, 5, 16, 7), p.t(d), { pos: [0, -0.13, 0], rot: [B / 2, 0, 0] }));
    const Q = L0(P, U, [0, -0.11, -0.035], 0.16, 0.27, 0.02);
    (m > 0 && Q.add(i(f0(0.16, 0.03, 0.026), p.t(d), { outline: !1, pos: [0, -0.255, 0] })), v.push(Q));
  }
  const C = t0(new W());
  (C.position.set(0, 0.43, -0.13),
    L.add(C),
    m > 0 &&
      C.add(
        i(
          y('ngShawl', () => {
            const P = B * 0.92,
              Q = new G0(0.205, 0.024, _(5, 3, 3), _(22, 7, 11), P);
            return (Q.rotateZ(-B / 2 - P / 2), Q.scale(1, 1.15, 0.4));
          }),
          w,
          { outline: N },
        ),
      ));
  const O = [];
  for (const P of [-1, 1]) {
    const Q = L0(L, w, [P * 0.2, 0.42, -0.12], 0.07, m ? 0.26 : 0.46, 0.016),
      a0 = m ? L0(Q, w, [0, -0.26, 0], 0.065, 0.24, 0.016) : new R0();
    O.push(Q, a0);
  }
  let I = null,
    e0 = null;
  if (R) {
    const P = new W();
    (X.handR.add(P),
      (X.weaponR = P),
      P.add(i(_5(), p.t(u), { outline: m ? !1 : N })),
      P.add(i(F5(), p.t(15781738))),
      P.add(i(T5(), p.t(14871282), { outline: N })),
      (e0 = new R0()),
      e0.position.set(0, x2, 0),
      P.add(e0),
      m > 0 && ((I = t0(new W())), I.position.set(0, -0.105, 0), P.add(I), I.add(i(go(), p.t(10476738)))));
  }
  const q = t0(X.handR),
    z = t0(X.handL),
    J = X.root;
  return (
    X.sec.push((P) => {
      const Q = P.time + P.seed,
        a0 = P.run;
      ((C.rotation.x = 0.62 + a0 * 0.55 + Math.sin(Q * 1.9) * 0.05 + Math.sin(Q * 10) * 0.06 * a0),
        M.rotation.set(
          0.45 + a0 * 0.7 + Math.sin(Q * 2.2) * 0.1 + Math.sin(Q * 12) * 0.1 * a0,
          0,
          -0.25 + Math.sin(Q * 1.6) * 0.07,
        ),
        E.rotation.set(
          0.45 + a0 * 0.7 + Math.sin(Q * 2.5 + 1) * 0.1 + Math.sin(Q * 12.5 + 1) * 0.1 * a0,
          0,
          0.25 + Math.sin(Q * 1.3) * 0.07,
        ),
        (Z.rotation.x = 0.1 + a0 * 0.6 + Math.sin(Q * 1.7) * 0.04 + Math.sin(Q * 10) * 0.05 * a0),
        (Z.rotation.z = Math.sin(Q * 1.05) * 0.05),
        F.rotation.set(
          0.5 + a0 * 0.6 + Math.sin(Q * 2.1) * 0.08 + Math.sin(Q * 11) * 0.1 * a0,
          0,
          -0.12 + Math.sin(Q * 1.4) * 0.06,
        ),
        (D.rotation.x = 0.1 + a0 * 0.3 + Math.sin(Q * 2.1 - 0.9) * 0.14 + Math.sin(Q * 13 - 1) * 0.22 * a0),
        $.rotation.set(
          0.48 + a0 * 0.6 + Math.sin(Q * 2.4 + 1) * 0.08 + Math.sin(Q * 12 + 2) * 0.1 * a0,
          0,
          0.14 + Math.sin(Q * 1.2 + 1) * 0.06,
        ),
        (o0.rotation.x = 0.1 + a0 * 0.3 + Math.sin(Q * 2.4 + 0.2) * 0.14 + Math.sin(Q * 14 + 1) * 0.24 * a0));
      for (let w0 = 0; w0 < 2; w0++) {
        const E0 = w0 ? 1 : -1,
          k0 = w0 * 1.7;
        (O[w0 * 2].rotation.set(
          0.32 + a0 * 0.85 + Math.sin(Q * 1.9 + k0) * 0.08 + Math.sin(Q * 10 + k0) * 0.1 * a0,
          0,
          E0 * (0.3 + 0.1 * a0),
        ),
          O[w0 * 2 + 1].rotation.set(
            0.12 + a0 * 0.35 + Math.sin(Q * 1.9 + k0 - 1) * 0.16 + Math.sin(Q * 12 + k0) * 0.25 * a0,
            0,
            E0 * Math.sin(Q * 1.3 + k0) * 0.1,
          ),
          Le(
            v[w0],
            J,
            0.85,
            0.12 + a0 * 0.6 + Math.sin(Q * 2 + k0) * 0.08,
            E0 * 0.08 + Math.sin(Q * 1.5 + k0) * 0.06,
          ));
      }
      (I && Le(I, J, 1, a0 * 0.7 + Math.sin(Q * 2.4) * 0.15, Math.sin(Q * 1.9) * 0.18),
        R || i1(P, q, z, 0.32));
    }),
    R
      ? ((X.anchors.weaponTip = e0),
        Z0(X, {
          style: 'ngJian',
          radius: 0.45,
          holdR: !0,
          holdL: !0,
          stride: 0.6,
          lean: 0.85,
          runHz: 1.8,
          deadKeys: Y({ WR: 0.25 }, pe),
          rest: Y({ SRX: -0.1, SRZ: 0.3, ERX: -0.45, WR: 1.9, SLX: -0.25, SLZ: 0.5, ELX: -0.85, HZ: 0.06 }),
          ...$a,
          opts: t,
          key: 'heroNMkiem' + e,
        }))
      : ((X.anchors.weaponTip = X.handR),
        Z0(X, {
          style: 'lotus',
          radius: 0.45,
          holdR: !0,
          holdL: !0,
          stride: 0.55,
          lean: 0.75,
          runHz: 1.8,
          rest: Y({ SRZ: 0.36, SLZ: 0.36, ERX: -0.35, ELX: -0.35, SRX: -0.08, SLX: -0.08, HZ: 0.06 }),
          runPose: Y({ SRX: 0.75, SLX: 0.75, SRZ: 0.32, SLZ: 0.32, ERX: -0.12, ELX: -0.12 }),
          opts: t,
          key: 'heroNM' + e,
        }))
  );
}
const Gn = 0.3,
  w2 = B * 0.82;
function M2() {
  return y('ndHair', () => {
    const t = [ot(0.34, 0.448, 0.53)];
    return (
      t.push(
        T0(-0.19, 0.15, 0.09, 0.25, 0.3, 0.5),
        T0(-0.03, 0.16, 0.1, 0.29, 0.3, 0.5),
        T0(0.14, 0.15, 0.09, 0.27, 0.3, 0.5),
      ),
      m && t.push(T0(0.28, 0.13, 0.075, 0.2, 0.4, 0.45), T0(-0.3, 0.13, 0.075, 0.2, 0.4, 0.45)),
      t.push(
        K([-0.37, 0.06, 0.06], [-0.04, -1, 0.1], 0.36, 0.064),
        K([0.37, 0.06, 0.06], [0.04, -1, 0.1], 0.36, 0.064),
      ),
      t.push(g(k(0.15, 14, 10), [0, 0.38, -0.2], null, [1, 0.9, 1])),
      H(t)
    );
  });
}
function b2() {
  return y('ndCrown', () => {
    const t = Gn,
      e = w2,
      n = e / 2,
      o = new G0(t, 0.044, _(5, 3, 3), _(22, 8, 11), e);
    (o.rotateZ(-B / 2 - n), o.scale(1, 1, 0.62), o.translate(0, t, 0));
    const a = t * Math.sin(n),
      s = t - t * Math.cos(n),
      d = [
        o,
        K([a, s, 0], [Math.cos(n), Math.sin(n), 0], 0.14, 0.044, 7),
        K([-a, s, 0], [-Math.cos(n), Math.sin(n), 0], 0.14, 0.044, 7),
        K([0, 0, 0], [0, 1, 0], 0.2, 0.04, 6),
        g(new l0(0.06, 0.06, 0.025, _(12, 6, 8)), [0, 0, 0.02], [B / 2, 0, 0]),
      ];
    if (m > 0)
      for (const u of [-1, 1])
        d.push(g(k(0.026, 8, 6), [u * t * Math.sin(n * 0.55), t - t * Math.cos(n * 0.55), 0.015]));
    return H(d);
  });
}
function g2() {
  return y('ndSnake', () => {
    const t = [];
    for (let r = 0; r <= 14; r++) {
      const h = r / 14,
        l = 1.2 + h * 1.7 * r0;
      t.push(new X0(Math.sin(l) * 0.1, -0.16 + h * 0.13, Math.cos(l) * 0.1));
    }
    t.push(new X0(0.15, -0.03, 0.07), new X0(0.2, 0.04, 0.08));
    const a = new Nn(t),
      s = new Vi(a, _(40, 10, 16), 0.022, _(6, 3, 4), !1),
      d = a.getPointAt(0),
      u = a.getTangentAt(0).negate(),
      c = K([d.x, d.y, d.z], [u.x, u.y, u.z], 0.07, 0.022, 6);
    return m < 2 ? H([s, c]) : ln([s.toNonIndexed(), c.toNonIndexed()], !1);
  });
}
const y2 = 0.085,
  B2 = 0.47,
  E2 = -0.09;
function Ns(t) {
  return y('ndDao' + (t ? 'Edge' : 'Body'), () => {
    const e = _(6, 2, 3),
      n = [];
    for (let u = 0; u <= e; u++) {
      const c = u / e,
        r = y2 + c * B2,
        h = E2 * c * c;
      let l = 0.05 + 0.028 * c;
      c > 0.76 && (l *= (1 - c) / 0.24);
      const R = 0.01 * (1 - 0.6 * c);
      n.push({
        B: [0, r, h - l * 0.35],
        L: [-R, r, h + l * 0.2],
        R: [R, r, h + l * 0.2],
        E: [0, r, h + l * 0.65],
        c: [0, r, h],
      });
    }
    const o = t
        ? [
            ['L', 'E'],
            ['E', 'R'],
          ]
        : [
            ['B', 'L'],
            ['R', 'B'],
          ],
      a = [],
      s = (u, c, r, h) => {
        const l = c[0] - u[0],
          R = c[1] - u[1],
          S = c[2] - u[2],
          f = r[0] - u[0],
          X = r[1] - u[1],
          p = r[2] - u[2],
          L = R * p - S * X,
          x = S * f - l * p,
          b = l * X - R * f,
          w = (u[0] + c[0] + r[0]) / 3 - h[0],
          M = (u[2] + c[2] + r[2]) / 3 - h[2];
        L * w + b * M + x * 0 < 0 ? a.push(...u, ...r, ...c) : a.push(...u, ...c, ...r);
      };
    for (let u = 0; u < e; u++) {
      const c = n[u],
        r = n[u + 1],
        h = c.c;
      for (const [l, R] of o)
        u < e - 1 ? (s(c[l], r[l], r[R], h), s(c[l], r[R], c[R], h)) : s(c[l], r[l], c[R], h);
    }
    const d = new Lt();
    return (d.setAttribute('position', new O0(a, 3)), d.computeVertexNormals(), d);
  });
}
function D5() {
  return y('ndDaoGrip', () => g(new l0(0.019, 0.022, 0.15, _(6, 3, 5), 1, m < 2), [0, 0, 0]));
}
function G5() {
  return y('ndDaoGuard', () =>
    H([g(f0(0.05, 0.016, 0.08), [0, 0.078, 0]), ...(m === 2 ? [g(h0(0.024, 5, 1), [0, -0.088, 0])] : [])]),
  );
}
function Z2(t, e) {
  const n = [15847611, 15847611, 15320232, 16045766][e & 3],
    o = [3155007, 2566718, 3483180, 3810368][e & 3],
    a = 3878254,
    s = 2827090,
    d = 2794899,
    u = 8010906,
    c = 15002096,
    r = 7327820,
    h = 10211914,
    l = Ae[e],
    R = 0.92,
    S = t.build === 'dao',
    f = Tt,
    X = 3089976,
    p = 7101820,
    L = 6273098,
    x = D0({
      tw: R,
      top: a,
      skirt: { color: s, bot: 0.42, len: 0.3, jag: 0.02 },
      legs: { thigh: s, shin: f ? X : 2383459, foot: 2037800, sole: c },
      arms: { upper: a, shoulder: a, forearm: a, hand: n, cuff: c },
      face: {
        skin: n,
        eyeColor: 2363946,
        iris: 8377946,
        eyeW: 0.072,
        eyeH: 0.098,
        lashes: !0,
        brow: { color: o, angle: 0.22, r: 0.013, len: 0.075, dy: 0.05 },
        mouth: 'smile',
        mouthColor: 6957674,
        blush: !0,
        blushColor: 14192856,
      },
    }),
    { M: b, torso: w, rig: M, head: E } = x;
  (E.add(Ve(u0(i(M2(), b.t(o), { outline: N }), 0.5))),
    E.add(i(c0(0.11, 0.035, 6, 18, 8), b.t(l), { pos: [0, 0.4, -0.2], rot: [B / 2 - 0.5, 0, 0] })));
  const Z = b.t(l),
    A = L0(E, Z, [-0.04, 0.33, -0.31], 0.045, m ? 0.17 : 0.24, 0.016),
    G = L0(E, Z, [0.05, 0.33, -0.3], 0.045, m ? 0.14 : 0.2, 0.016),
    F = b.t(c),
    D = new W();
  (D.position.set(0, 0.4, 0.07), (D.rotation.x = -0.28), E.add(D), D.add(i(b2(), F, { outline: N })));
  const $ = [];
  if (m > 0) {
    const z = w2 / 2;
    for (const J of [-1, 1]) {
      const P = t0(new W());
      (P.position.set(J * Gn * Math.sin(z * 0.8), Gn * (1 - Math.cos(z * 0.8)) - 0.02, 0),
        D.add(P),
        P.add(
          i(
            y('ndDangle', () =>
              H([g(new l0(0.005, 0.005, 0.1, 4), [0, -0.05, 0]), g(k(0.022, 8, 6), [0, -0.115, 0])]),
            ),
            F,
            { outline: !1 },
          ),
        ),
        $.push(P));
    }
    if (m === 2)
      for (const J of [-1, 1])
        E.add(
          i(K0(0.036, 0.009, 4, 10), F, { outline: !1, pos: [J * 0.41, -0.17, -0.01], rot: [0, B / 2, 0] }),
        );
  }
  if (f) {
    (bn(x, p, { R: 0.435, t: 0.065, y: 0.06, tilt: -0.3 }),
      m > 0 &&
        E.add(
          i(c0(0.445, 0.016, 4, 26, 12), b.t(L), {
            outline: !1,
            pos: [0, 0.06, -0.02],
            rot: [B / 2 - 0.3, 0, 0],
            scale: [1, st, 1],
          }),
        ),
      qt(x, p, { R: 0.17, t: 0.08, y: 0.47 }),
      me(x, 9077910));
    const z = qe(x, {
      color: X,
      lining: l,
      trim: L,
      trimT: 0.04,
      y: 0.44,
      rT: 0.17,
      rM: 0.29,
      rB: 0.44,
      L1: 0.36,
      L2: 0.27,
      arc: B * 0.7,
    });
    if (m > 0) {
      const J = m === 2 ? 9 : 5,
        P = 0.44,
        Q = B - B * 0.35;
      z.lo.add(
        i(
          y('ndCloakScales' + J, () =>
            H(
              Array.from({ length: J }, (a0, w0) => {
                const E0 = Q + ((w0 + 0.5) / J) * B * 0.7;
                return g(
                  h0(0.022, 4, 1),
                  [Math.sin(E0) * (P + 0.035), -0.3, (Math.cos(E0) * (P + 0.035) + 0.29) * s0],
                  [0, E0, 0],
                  [1, 1, 0.5],
                );
              }),
            ),
          ),
          b.t(3107370),
          { outline: !1 },
        ),
      );
    }
  }
  (f || w.add(i(c0(0.155, 0.036, 5, 20, 9), F, { pos: [0, 0.455, 0], rot: [B / 2 + 0.2, 0, 0] })),
    m > 0 &&
      w.add(
        i(c0(0.2, 0.026, 5, 22), F, { pos: [0, 0.41, 0.02], rot: [B / 2 + 0.38, 0, 0], scale: [1, 0.9, 1] }),
      ));
  const o0 = new W();
  (Vt(o0, 0, 0.3, R, 0.012),
    w.add(o0),
    o0.add(
      i(m ? b0(0.055, 0.055, 0.022, 12) : h0(0.06, 5, 1), F, {
        rot: [B / 2, 0, 0],
        scale: m ? [1, 1, 0.8] : [1, 0.5, 0.8],
      }),
    ),
    w.add(
      i(c0(0.283 * R + 0.005, 0.04, 5, 24), b.t(d), {
        pos: [0, 0.03, 0],
        rot: [B / 2, 0, 0],
        scale: [1, s0, 1],
      }),
    ));
  const U = L0(M, Z, [0, 0.02, 0.255], 0.2, 0.28, 0.02);
  (m > 0 && U.add(i(f0(0.2, 0.045, 0.026), b.t(d), { outline: !1, pos: [0, -0.255, 0] })),
    m > 0 && U.add(i(f0(0.2, 0.02, 0.026), b.t(c), { outline: !1, pos: [0, -0.215, 0] })),
    M.add(
      i(c0(0.42 * R, 0.024, 4, 28, 12), b.t(d), {
        pos: [0, -0.22, 0],
        rot: [B / 2, 0, 0],
        scale: [1, s0, 1],
      }),
    ),
    m === 2 &&
      M.add(
        i(K0(0.395 * R, 0.016, 4, 24), b.t(u), {
          outline: !1,
          pos: [0, -0.165, 0],
          rot: [B / 2, 0, 0],
          scale: [1, s0, 1],
        }),
      ),
    x.shR.add(i(c0(0.07, 0.02, 5, 14, 6), b.t(d), { pos: [0, -0.1, 0], rot: [B / 2, 0, 0] })),
    x.shL.add(i(g2(), b.t(r), { outline: N })));
  const v = t0(new W());
  (v.position.set(0.2, 0.045, 0.08),
    x.shL.add(v),
    v.add(
      i(m ? k(0.064, 12, 8) : h0(0.068, 5, 1), b.t(5221946), {
        pos: [0, 0.02, 0.045],
        scale: [0.95, 0.66, 1.3],
      }),
    ),
    m > 0 &&
      (v.add(
        i(
          y('snakeEyes', () =>
            H([g(k(0.018, 6, 5), [-0.037, 0.05, 0.08]), g(k(0.018, 6, 5), [0.037, 0.05, 0.08])]),
          ),
          i0(16048202),
          { outline: !1 },
        ),
      ),
      v.add(
        i(
          y('snakePupils', () =>
            H([
              g(k(0.01, 6, 5), [-0.04, 0.054, 0.093], null, [0.5, 1, 0.6]),
              g(k(0.01, 6, 5), [0.04, 0.054, 0.093], null, [0.5, 1, 0.6]),
            ]),
          ),
          i0(1314824),
          { outline: !1 },
        ),
      )));
  const C = t0(new W());
  (C.position.set(0, 0.012, 0.125),
    v.add(C),
    m > 0 &&
      C.add(
        i(
          y('snakeTongue', () =>
            H([K([0, 0, 0], [-0.3, 0, 1], 0.05, 0.006, 4), K([0, 0, 0], [0.3, 0, 1], 0.05, 0.006, 4)]),
          ),
          i0(14169162),
          { outline: !1 },
        ),
      ));
  const O = t0(new W());
  (O.position.set(-0.27, 0, 0.1),
    M.add(O),
    O.add(
      i(
        y('ndGourd', () =>
          H(
            m
              ? [g(k(0.068, 10, 8), [0, -0.07, 0]), g(k(0.046, 8, 6), [0, 0.015, 0])]
              : [g(h0(0.068, 5, 2), [0, -0.07, 0]), g(h0(0.046, 4, 1), [0, 0.015, 0])],
          ),
        ),
        b.t(h),
        { pos: [0, -0.05, 0] },
      ),
    ),
    O.add(i(m ? k(0.022, 8, 6) : h0(0.024, 4, 1), b.t(u), { pos: [0, 0.045, 0] })),
    m > 0 &&
      O.add(i(K0(0.035, 0.009, 4, 10), b.t(u), { outline: !1, pos: [0, -0.035, 0], rot: [B / 2, 0, 0] })));
  let I = null;
  if (S)
    for (const z of ['R', 'L']) {
      const J = new W();
      (x['hand' + z].add(J), (x['weapon' + z] = J));
      const P = new W();
      ((P.rotation.y = z === 'R' ? B / 2 : -B / 2),
        J.add(P),
        P.add(i(D5(), b.t(2037800), { outline: m ? !1 : N })),
        m > 0 && P.add(i(G5(), F, { outline: m === 2 ? N : !1 })),
        P.add(i(Ns(!1), b.t(6976388), { outline: N })),
        P.add(i(Ns(!0), i0(h), { outline: N })),
        z === 'R' && ((I = new R0()), I.position.set(0, y2 + B2, E2), P.add(I)));
    }
  const e0 = t0(x.handR),
    q = t0(x.handL);
  return (
    x.sec.push((z) => {
      const J = z.time + z.seed,
        P = z.run;
      (A.rotation.set(
        0.35 + P * 0.7 + Math.sin(J * 2.4) * 0.1 + Math.sin(J * 12) * 0.12 * P,
        0,
        -0.2 + Math.sin(J * 1.6) * 0.06,
      ),
        G.rotation.set(
          0.3 + P * 0.65 + Math.sin(J * 2.7 + 1) * 0.1 + Math.sin(J * 13 + 1) * 0.12 * P,
          0,
          0.22 + Math.sin(J * 1.3) * 0.06,
        ),
        U.rotation.set(
          -0.28 - P * 0.25 + Math.sin(J * 1.9) * 0.04 - Math.abs(Math.sin(J * 10)) * 0.1 * P,
          0,
          Math.sin(J * 1.3) * 0.04,
        ));
      for (let a0 = 0; a0 < $.length; a0++)
        $[a0].rotation.set(
          0.28 + Math.sin(J * 2.6 + a0 * 1.3) * 0.18 + P * 0.4,
          0,
          Math.sin(J * 2.1 + a0) * 0.2,
        );
      v.rotation.set(
        -0.15 + Math.sin(J * 1.3) * 0.18,
        0.35 + Math.sin(J * 0.7) * 0.45,
        Math.sin(J * 1.9) * 0.12,
      );
      const Q = Math.sin(J * 3.3);
      (C.scale.set(1, 1, Q > 0.55 ? 0.3 + (Q - 0.55) * 1.6 : 0.01),
        (O.rotation.x = Math.sin(z.runPh) * 0.35 * P + Math.sin(J * 1.7) * 0.04),
        (O.rotation.z = Math.cos(z.runPh) * 0.12 * P),
        S || i1(z, e0, q, 0.22));
    }),
    m < 2 && (x.preBake = () => C.scale.set(1, 1, 1)),
    S
      ? ((x.anchors.weaponTip = I),
        Z0(x, {
          style: 'twinDao',
          radius: 0.45,
          holdR: !0,
          holdL: !0,
          stride: 0.85,
          runHz: 1.8,
          postAct: r5,
          rest: Y({
            SRX: -0.32,
            SRZ: 0.42,
            ERX: -0.95,
            WR: 0.6,
            SLX: -0.3,
            SLZ: 0.46,
            ELX: -1.05,
            WL: 0.6,
            HZ: -0.06,
            TX: 0.03,
            BX: 0.04,
            BY: -0.02,
            KR: 0.1,
            KL: 0.1,
          }),
          ...Va,
          opts: t,
          key: 'heroNDdao' + e,
        }))
      : ((x.anchors.weaponTip = x.handR),
        Z0(x, {
          style: 'venom',
          radius: 0.45,
          stride: 0.8,
          runHz: 1.75,
          rest: Y({
            SLX: -0.3,
            SLZ: 0.38,
            ELX: -1.25,
            SRX: -0.12,
            SRZ: 0.3,
            ERX: -0.55,
            HZ: -0.06,
            TX: 0.03,
          }),
          opts: t,
          key: 'heroND' + e,
        }))
  );
}
const Sn = -0.6,
  Be = 1.42,
  Y2 = Y({
    SRX: -1.3,
    SRZ: -0.75,
    ERX: -0.85,
    WR: 1.45,
    TY: 0.65,
    HY: -0.35,
    SLX: -1.15,
    SLZ: 0.25,
    ELX: -1.1,
    BX: 0.02,
    BY: -0.05,
    LRZ: 0.18,
    LLZ: 0.18,
    LRX: 0.2,
    LLX: -0.2,
  }),
  H2 = Y({
    SRX: -1.45,
    SRZ: 1.3,
    ERX: -0.12,
    WR: 1.45,
    TY: -0.75,
    HY: 0.4,
    SLX: -1.35,
    SLZ: -0.65,
    ELX: -0.45,
    BX: 0.16,
    BF: 0.1,
    BY: -0.09,
    LRZ: 0.22,
    LLZ: 0.22,
    KR: 0.3,
    KL: 0.3,
  }),
  k2 = Y({
    SRX: -1.4,
    SRZ: 1.1,
    ERX: -0.3,
    WR: 1.45,
    TY: -0.65,
    HY: 0.35,
    SLX: -1.2,
    SLZ: -0.5,
    ELX: -0.7,
    BX: 0.02,
    BY: -0.05,
    LRZ: 0.18,
    LLZ: 0.18,
    LRX: -0.2,
    LLX: 0.2,
  }),
  A2 = Y({
    SRX: -1.35,
    SRZ: -0.95,
    ERX: -0.25,
    WR: 1.45,
    TY: 0.8,
    HY: -0.4,
    SLX: -1.3,
    SLZ: 0.6,
    ELX: -0.3,
    BX: 0.16,
    BF: 0.1,
    BY: -0.09,
    LRZ: 0.22,
    LLZ: 0.22,
    KR: 0.3,
    KL: 0.3,
  }),
  W2 = Y({
    SRX: -0.3,
    SRZ: 0.36,
    ERX: -1.05,
    WR: 0,
    SLX: -1.6,
    SLZ: -0.04,
    ELX: -0.02,
    TY: -0.45,
    HY: 0.35,
    BX: 0.1,
    BF: 0.14,
    BY: -0.06,
    LLX: -0.65,
    KL: 0.45,
    LRX: 0.4,
    KR: 0.12,
  }),
  K2 = Y({
    SRX: -2.95,
    SRZ: 0.22,
    ERX: -0.25,
    WR: 1.57,
    SLX: -2.95,
    SLZ: 0.22,
    ELX: -0.25,
    HX: -0.42,
    BX: -0.1,
    TX: -0.05,
    BY: 0.03,
    LRZ: 0.1,
    LLZ: 0.1,
  }),
  T2 = Y({
    SRX: -0.95,
    SRZ: 0.02,
    ERX: -0.95,
    WR: -0.38,
    SLX: -1,
    SLZ: -0.42,
    ELX: -0.85,
    HX: 0.12,
    BX: 0.3,
    TX: 0.08,
    BY: -0.15,
    LRX: -0.45,
    LLX: -0.45,
    KR: 0.65,
    KL: 0.65,
    LRZ: 0.3,
    LLZ: 0.3,
  }),
  _2 = { runPose: Y({ SRX: -0.44, SRZ: 0.59, ERX: -1.35, WR: 0.12 }), preAct: We };
W0.monkStaff = {
  atk: [Y2, H2],
  atk2: [k2, A2],
  cast: W2,
  castUp: [K2, T2],
  spin: Y({
    SRX: -1.35,
    SRZ: 0.75,
    ERX: -0.2,
    WR: 1.57,
    SLX: -1.3,
    SLZ: -0.45,
    ELX: -0.45,
    BX: 0.08,
    BY: -0.04,
    TY: 0,
    HY: 0,
    LRZ: 0.16,
    LLZ: 0.16,
  }),
  dash: Y({
    BX: 0.6,
    BY: -0.17,
    BF: 0.12,
    HX: -0.5,
    TX: 0.12,
    SRX: 0.85,
    SRZ: 0.3,
    ERX: -0.2,
    WR: -2.1,
    SLX: 1,
    SLZ: 0.35,
    ELX: -0.15,
    LRX: -0.9,
    KR: 0.8,
    LLX: 0.9,
    KL: 0.4,
  }),
};
const _1 = Y(
  {
    BY: -0.25,
    BX: 0,
    BF: -0.02,
    TX: 0.32,
    TY: 0,
    HX: 0.55,
    HY: 0.15,
    HZ: 0.08,
    SRX: -0.2,
    SRZ: 0.3,
    ERX: -0.35,
    WR: 1.36,
    SLX: -0.35,
    SLZ: 0.15,
    ELX: -0.55,
    LRX: -1.45,
    LLX: -1.45,
    LRZ: 0.12,
    LLZ: 0.12,
    KR: 2.55,
    KL: 2.55,
  },
  pe,
);
function F2() {
  return y('tlStaff', () => H([g(new l0(0.033, 0.036, Be - Sn - 0.16, _(8, 5, 6)), [0, (Be + Sn) / 2, 0])]));
}
function D2() {
  return y('tlStaffBands', () => {
    const t = (n, o, a) => g(new l0(a, a, o, _(10, 5, 7)), [0, n, 0]),
      e = [t(Be - 0.065, 0.13, 0.043), t(Sn + 0.065, 0.13, 0.043)];
    return (
      m > 0 &&
        e.push(
          t(Be - 0.2, 0.035, 0.045),
          t(Sn + 0.2, 0.035, 0.045),
          g(k(0.045, 10, 6), [0, Be, 0], null, [1, 0.5, 1]),
        ),
      H(e)
    );
  });
}
function G2() {
  return y('tlBeads', () => {
    const e = m === 2 ? 11 : m ? 9 : 5,
      n = [];
    for (let o = 0; o < e; o++) {
      const a = -1.55 + (o / (e - 1)) * 3.1;
      n.push(
        g(m === 2 ? k(0.038, 9, 6) : h0(0.042, m ? 5 : 4, m ? 2 : 1), [
          Math.sin(a) * 0.255,
          0,
          Math.cos(a) * 0.255,
        ]),
      );
    }
    return H(n);
  });
}
function v2() {
  return y('tlDots', () => {
    const t = new R0(),
      e = [];
    for (const [n, o] of [
      [-0.075, 0.355],
      [0, 0.365],
      [0.075, 0.355],
      [-0.075, 0.3],
      [0, 0.31],
      [0.075, 0.3],
    ])
      (q0(t, n, o, m === 2 ? 0.003 : 0.014),
        t.updateMatrix(),
        e.push(B0(0.019, 8).clone().applyMatrix4(t.matrix)));
    return H(e);
  });
}
function v5() {
  return y('tlFistWrap', () =>
    P0(
      [
        [0.096, -0.045],
        [0.102, 0],
        [0.094, 0.04],
      ],
      _(10, 5, 7),
    ),
  );
}
function C2(t, e) {
  const n = !!t.elderFace,
    o = n ? 14195826 : [15647644, 15647644, 14857356, 15911336][e & 3],
    a = n ? 11609369 : 15239466,
    s = n ? 16758599 : 12083738,
    d = n ? 13991972 : 7233875,
    u = 14536882,
    c = 5913122,
    r = 10251060,
    h = 3810328,
    l = e === 0 ? 15979068 : Ae[e],
    R = Kt(l, 0.82),
    S = n ? 1.25 : 1.1,
    f = t.build === 'quyen',
    X = Tt,
    p = 9329196,
    L = 6965811,
    x = 12753514,
    b = D0({
      tw: S,
      top: d,
      skirt: { color: a, bot: 0.42, len: 0.3, jag: 0 },
      legs: { thigh: d, shin: X ? L : u, foot: X ? 3352093 : 4864816, sole: 14207396, thick: 1.12 },
      arms: X
        ? { upper: p, shoulder: p, forearm: f ? u : p, hand: u, cuff: r, thick: 1.22 }
        : { upper: d, shoulder: d, forearm: f ? u : d, hand: o, cuff: r, thick: 1.15 },
      face: {
        skin: o,
        eyeColor: 2168335,
        iris: 5913120,
        eyeW: 0.066,
        eyeH: n ? 0.054 : 0.09,
        eyeY: -0.045,
        brow: { color: 2759186, angle: 0.16, r: n ? 0.014 : 0.025, len: 0.1, dy: n ? 0.016 : 0.04 },
        mouth: 'flat',
        blush: !n,
        blushColor: 16751232,
      },
    }),
    { M: w, torso: M, rig: E, head: Z } = b;
  if (n) {
    t.elderFace(b);
    for (const C of [b.shR, b.shL]) C.scale.set(1.17, 1, 1.16);
  }
  (X
    ? (wo(b, { crown: a, fur: L, flaps: L, knob: l, tilt: -0.32, theta: 0.41, sy: 0.92 }),
      m === 2 && qt(b, x, { R: 0.19, t: 0.075, y: 0.455 }),
      me(b, x, 0.093, 0.034))
    : Z.add(i(v2(), i0(8014386), { outline: !1 })),
    M.add(
      i(
        Ie(
          'kasaya',
          S,
          [
            [
              [0.85, 0.47],
              [0.3, 0.36],
              [-0.35, 0.2],
              [-0.95, 0.05],
            ],
            [
              [2.35, 0.47],
              [2.95, 0.34],
              [3.6, 0.19],
              [4.25, 0.05],
            ],
          ],
          0.22,
          0.01,
        ),
        w.t(a),
        { outline: !1 },
      ),
    ),
    M.add(
      i(
        Ie(
          'kasayaEdge',
          S,
          [
            [
              [0.58, 0.47],
              [0.03, 0.355],
              [-0.62, 0.19],
              [-1.18, 0.05],
            ],
          ],
          0.03,
          0.016,
        ),
        w.t(s),
        { outline: !1 },
      ),
    ),
    b.shL.add(
      i(
        y('tlShoulderCloth', () => lt(0.115, 14, 8, 0, r0, 0, B * 0.55, 6, 3, 9, 4)),
        w.t(a),
        { pos: [0.015, 0, 0], rot: [0, 0, -0.35], scale: [1.1, 1, 1.1] },
      ),
    ),
    E.add(
      i(c0(0.42 * S, 0.026, 5, 30, 12), w.t(s), {
        pos: [0, -0.24, 0],
        rot: [B / 2, 0, 0],
        scale: [1, s0, 1],
      }),
    ),
    M.add(
      i(c0(0.285 * S + 0.006, 0.045, 5, 26), w.t(l), {
        pos: [0, 0.03, 0],
        rot: [B / 2, 0, 0],
        scale: [1, s0, 1],
      }),
    ),
    m > 0 && M.add(i(k(0.05, 10, 8), w.t(l), { pos: [-0.17, 0.03, 0.25], scale: [1.1, 0.85, 0.8] })));
  const A = w.t(R),
    G = L0(M, A, [-0.17, 0, 0.26], 0.065, m ? 0.2 : 0.28, 0.018),
    F = m ? L0(G, A, [0, -0.2, 0], 0.06, 0.09, 0.018) : new R0(),
    D = L0(M, A, [-0.23, 0, 0.23], 0.06, 0.22, 0.018);
  if (
    (M.add(
      i(c0(0.038, 0.012, 4, 12, 6), w.t(l), { outline: !1, pos: [0.13, 0.36, 0.215], rot: [0.2, 0.35, 0] }),
    ),
    M.add(i(G2(), w.t(h), { pos: [0, 0.455, 0.035], rot: [0.45, 0, 0] })),
    m > 0)
  )
    for (const C of [b.elR, b.elL])
      C.add(i(c0(0.072, 0.018, 4, 14, 6), w.t(r), { outline: !1, pos: [0, -0.035, 0], rot: [B / 2, 0, 0] }));
  if (f) {
    for (const C of [b.handR, b.handL]) C.add(i(v5(), w.t(u), { outline: !1 }));
    if (m > 0)
      for (const C of [b.elR, b.elL])
        C.add(
          i(c0(0.071, 0.012, 4, 14, 6), w.t(12562056), {
            outline: !1,
            pos: [0, -0.075, 0],
            rot: [B / 2, 0, 0],
          }),
        );
    b.anchors.weaponTip = b.handR;
  }
  const $ = t0(b.handR),
    o0 = t0(b.handL),
    U = b.root;
  let v = null;
  if (
    (X &&
      qe(b, {
        color: 9189926,
        lining: l,
        trim: m ? x : void 0,
        trimT: 0.045,
        y: 0.44,
        rT: 0.2,
        rM: 0.34,
        rB: 0.53,
        L1: 0.38,
        L2: 0.33,
        arc: B * 0.72,
      }),
    !f)
  ) {
    const C = new W();
    (b.handR.add(C), (b.weaponR = C), C.add(i(F2(), w.t(c))), C.add(i(D2(), w.t(r))));
    const O = new R0();
    (O.position.set(0, Be, 0),
      C.add(O),
      (v = t0(new W())),
      v.position.set(0, Be - 0.24, 0),
      C.add(v),
      v.add(i(_o(), w.t(l))),
      (b.anchors.weaponTip = O));
  }
  return (
    b.sec.push((C) => {
      const O = C.time + C.seed,
        I = C.run;
      if (
        (G.rotation.set(
          -0.3 - I * 0.15 + Math.sin(O * 2) * 0.06 - Math.abs(Math.sin(O * 11)) * 0.12 * I,
          0,
          -0.06 + Math.sin(O * 1.5) * 0.06,
        ),
        (F.rotation.x = -0.05 + Math.sin(O * 2 - 0.8) * 0.12 + Math.sin(O * 12) * 0.2 * I),
        D.rotation.set(
          -0.32 - I * 0.15 + Math.sin(O * 2.2 + 1) * 0.06 - Math.abs(Math.sin(O * 11 + 1)) * 0.12 * I,
          0,
          0.1 + Math.sin(O * 1.3) * 0.06,
        ),
        f)
      ) {
        (i1(C, $, o0, 0.3), $.scale.multiplyScalar(1.12), o0.scale.multiplyScalar(1.12));
        return;
      }
      Le(v, U, 1, I * 0.7 + Math.sin(O * 2.4) * 0.15, Math.sin(O * 1.9) * 0.18);
      let e0 = 1;
      if (C.act === 'cast') {
        const q = C.actT / C.actDur;
        e0 = 1 + 0.3 * j(0, 0.15, q) * (1 - j(0.93, 1, q));
      }
      (o0.scale.setScalar(e0), $.scale.setScalar(1));
    }),
    f
      ? Z0(b, {
          style: 'monkFist',
          radius: 0.5,
          holdR: !0,
          holdL: !0,
          stride: 0.8,
          runHz: 1.6,
          lean: 1,
          rest: Y({
            SRX: -1.05,
            SRZ: 0.3,
            ERX: -1.75,
            SLX: -1.3,
            SLZ: 0.22,
            ELX: -1.45,
            TY: -0.22,
            HY: 0.18,
            HX: 0.04,
            BY: -0.03,
            LRX: 0.18,
            LLX: -0.22,
            KR: 0.18,
            KL: 0.12,
          }),
          runPose: Y({ SRX: -0.35, SLX: -0.35, SRZ: 0.22, SLZ: 0.22, ERX: -1.9, ELX: -1.9, TY: 0, HY: 0 }),
          deadKeys: _1,
          deadRot: 0,
          deadLift: 0,
          opts: t,
          key: 'heroTLquyen' + e + (n ? '-elder' : ''),
        })
      : Z0(b, {
          style: 'monkStaff',
          radius: 0.5,
          holdR: !0,
          stride: 0.8,
          runHz: 1.55,
          lean: 0.9,
          rest: Y({ SRX: -0.32, SRZ: 0.32, ERX: -0.95, WR: 0, SLX: -0.62, SLZ: -0.3, ELX: -1.55, HX: 0.03 }),
          ..._2,
          deadKeys: _1,
          deadRot: 0,
          deadLift: 0,
          opts: t,
          key: 'heroTL' + e + (n ? '-elder' : ''),
        })
  );
}
function O2() {
  return y('sabre', () => {
    const t = new Xe();
    (t.moveTo(-0.03, 0),
      t.lineTo(-0.032, 0.36),
      t.quadraticCurveTo(-0.03, 0.56, 0.02, 0.66),
      t.quadraticCurveTo(0.06, 0.5, 0.05, 0.3),
      t.lineTo(0.035, 0));
    const e = new Re(t, { depth: 0.016, bevelEnabled: !1, curveSegments: _(6, 2, 3) });
    return (e.translate(0, 0, -0.008), e.rotateY(-B / 2), e.translate(0, 0.1, 0), e);
  });
}
function N2() {
  return m < 2
    ? y('sabreHilt', () => H([new l0(0.026, 0.026, 0.17, 4), g(new xn(0.12, 0.02, 0.085), [0, 0.095, 0])]))
    : y('sabreHilt', () =>
        H([
          new l0(0.024, 0.024, 0.17, 7),
          g(new l0(0.06, 0.06, 0.02, 10), [0, 0.095, 0], [0, 0, 0], [1, 1, 0.7]),
          g(new He(0.032, 8, 6), [0, -0.09, 0]),
        ]),
      );
}
function Go(t = {}) {
  F0(t);
  const e = 15187352,
    n = 8154202,
    o = 4931640,
    a = 9184035,
    s = 3812390,
    d = !!t.elite,
    u = D0({
      scale: d ? Ht : 1,
      top: n,
      skirt: { color: n, bot: 0.33, len: 0.2, jag: 0.035 },
      legs: { thigh: o, shin: o, foot: 3813418, sole: 2892832 },
      arms: { upper: n, shoulder: n, forearm: e, hand: e, cuff: 10127986 },
      face: {
        skin: e,
        eyeColor: 2037010,
        eyeW: 0.066,
        eyeH: 0.092,
        brow: { color: s, angle: 0.42, r: 0.022, len: 0.09, dy: 0.035 },
        mouth: 'frown',
      },
    }),
    { M: c, torso: r, head: h } = u;
  if (t.passScale) {
    const L = y('raiderLocks', () => {
      const b = [];
      for (let w = -3; w <= 3; w++) {
        const M = w * 0.43,
          E = Math.sin(M),
          Z = Math.cos(M),
          A = Math.sin(w * 8.1);
        (b.push(
          Wt(
            [
              [0.24 * E, 0.32, 0.19 * Z],
              [0.43 * E - 0.06, 0.41 * Z + 0.07 + 0.046 * A, 0.18 * Z],
              [0.47 * E - 0.03, 0.4 * Z + 0.061, -0.14],
              [0.33 * E + 0.15, 0.36 * Z + 0.08 + 0.095 * A, -0.34 + 0.11 * A],
            ],
            0.25,
            0.16,
          ),
        ),
          m &&
            b.push(
              Wt(
                [
                  [E * 0.31, 0.23, -0.14 * Z],
                  [E * 0.44, 0.1, -0.36 * Z],
                  [E * 0.49, -0.02, -0.44 * Z],
                  [E * 0.51, -0.15, -0.49 * Z],
                ],
                0.18,
                0.12,
              ),
            ));
      }
      return H(b);
    });
    (h.add(Ve(u0(i(L, c.t(4731693), { outline: !1 }), 0.52))),
      ke(u, 9073246, { jag: 0.085, rB: 0.395, h: 0.24, trim: 11967095, trimT: 0.029 }));
    const x = y('raiderPelt', () =>
      H(
        Array.from({ length: _(15, 6, 9) }, (b, w) => {
          const M = (w * r0) / _(15, 6, 9),
            E = Math.sin(M),
            Z = Math.cos(M);
          return Wt(
            [
              [0.205 * E, 0.48, 0.155 * Z],
              [0.31 * E, 0.375, 0.24 * Z],
              [0.402 * E, 0.26, 0.324 * Z],
              [0.465 * E, 0.14 + 0.07 * Math.sin(7 * w), 0.383 * Z - 0.045],
            ],
            0.19,
            0.1,
          );
        }),
      ),
    );
    r.add(Gt(i(x, c.t(11241831), { outline: !1 }), 'fur', 4.6, 0.5));
    for (const b of [u.kneeR, u.kneeL])
      b.add(
        i(c0(0.08, 0.018, 4, 12), c.t(11568478), { pos: [0, -0.066, 0], rot: [B / 2, 0, 0], outline: !1 }),
      );
    for (const b of [u.elL, u.elR])
      b.add(
        i(c0(0.086, 0.022, 4, 12), c.t(6309172), { pos: [0, -0.14, 0], rot: [B / 2, 0, 0], outline: !1 }),
      );
  }
  const l = y('banditHair', () =>
    H([
      ot(0.3, 0.442, 0.5),
      H0([0, 1, 0.2], 0.14, 0.1),
      H0([0.5, 0.85, 0], 0.14, 0.09),
      H0([-0.5, 0.85, 0], 0.14, 0.09),
      H0([0.2, 0.7, -0.6], 0.15, 0.1),
      H0([-0.25, 0.65, -0.65], 0.15, 0.1),
      H0([0, 0.2, -1], 0.13, 0.1),
      ...(m
        ? [
            H0([0.15, 0.95, 0.5], 0.12, 0.08),
            H0([-0.15, 0.95, 0.5], 0.12, 0.08),
            H0([0.35, 1, -0.3], 0.13, 0.09),
            H0([-0.35, 1, -0.3], 0.13, 0.09),
          ]
        : []),
      H0([0, 1, -0.2], 0.16, 0.1),
    ]),
  );
  (h.add(u0(i(l, c.t(s), { outline: N }), 0.5)),
    h.add(
      i(c0(0.425, 0.036, 6, 30, 12), c.t(a), {
        pos: [0, 0.15, 0],
        rot: [B / 2 + 0.12, 0, 0],
        scale: [1, 0.96, 1],
      }),
    ),
    m > 0 && h.add(i(k(0.06, 10, 8), c.t(a), { pos: [0, 0.12, -0.42] })));
  const R = c.t(a),
    S = L0(h, R, [-0.04, 0.12, -0.44], 0.07, 0.24, 0.02),
    f = L0(h, R, [0.05, 0.12, -0.43], 0.06, 0.2, 0.02);
  let X = 0;
  if (
    (t.passScale &&
      (u.advance = (L) => {
        X += 0.2 * Math.sin((L.time + L.seed) * 6);
      }),
    m === 2)
  ) {
    const L = new W();
    (q0(L, 0, -0.24, 0.002),
      L.add(i(B0(0.15, 20), i0(9071192, 0.35), { outline: !1, scale: [1, 0.55, 1] })),
      h.add(L));
  }
  (r.add(
    i(c0(0.265, 0.024, 5, 28), c.t(4863014), { pos: [0, 0.24, 0], rot: [B / 2, -0.6, 0], scale: [1, s0, 1] }),
  ),
    r.add(
      i(c0(0.285, 0.036, 6, 28), c.t(4009508), { pos: [0, 0.02, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] }),
    ),
    m > 0 && r.add(i(f0(0.09, 0.07, 0.03), c.t(11569726), { pos: [0, 0.02, 0.245] })),
    u.shL.add(i(k(0.11, 10, 8), c.t(10126960), { pos: [0.01, 0.03, 0], scale: [1.1, 0.75, 1.1] })));
  const p = new W();
  return (
    u.handR.add(p),
    (u.weaponR = p),
    p.add(i(N2(), c.t(3811872))),
    p.add(i(O2(), c.t(13884386))),
    d &&
      (m > 0 &&
        h.add(
          i(
            y('eliteBandStuds', () =>
              H(
                [-0.5, -0.25, 0, 0.25, 0.5].map((L) =>
                  g(m === 2 ? k(0.032, 8, 6) : h0(0.034, 5, 1), [
                    Math.sin(L) * 0.44,
                    0.15 + Math.cos(L) * 0.05,
                    Math.cos(L) * 0.41,
                  ]),
                ),
              ),
            ),
            c.t(I0),
          ),
        ),
      r.add(i(b0(0.1, 0.1, 0.03, 12), c.t(I0), { pos: [0, 0.03, 0.25], rot: [B / 2, 0, 0] })),
      p.add(
        i(
          y('eliteGuard', () => g(new l0(0.075, 0.075, 0.025, 12), [0, 0.095, 0], null, [1, 1, 0.7])),
          c.t(I0),
        ),
      ),
      we(u, 0)),
    u.sec.push((L) => {
      const x = L.time + L.seed,
        b = L.run;
      ((S.rotation.x = 0.5 + b * 0.8 + Math.sin(x * 2.3) * 0.1 + Math.sin(x * 12) * 0.1 * b),
        (f.rotation.x = 0.4 + b * 0.7 + Math.sin(x * 2.7 + 1) * 0.1 + Math.sin(x * 13 + 1) * 0.1 * b),
        (S.rotation.z = -0.15),
        (f.rotation.z = 0.2),
        t.passScale &&
          ((S.rotation.x += 0.85 - 0.5 * b),
          (f.rotation.x += 0.58 - 0.4 * b),
          S.scale.set(1.55, 2.8, 1),
          f.scale.set(1.48, 2.55, 1),
          (S.rotation.z -= 0.19),
          (f.rotation.z += 0.21),
          (S.rotation.x += 0.23 * Math.sin(x * 7.5)),
          (f.rotation.y = X)));
    }),
    Z0(u, {
      style: 'sabre',
      passHeads: 2.36,
      radius: 0.45 * (d ? Ht : 1),
      rest: t.passScale
        ? Y({
            WR: 1.31,
            ERX: -0.87,
            SRZ: 0.58,
            SRX: -0.69,
            SLX: 0.53,
            ELX: -0.49,
            SLZ: 0.41,
            TX: 0.31,
            TY: 0.3,
            HX: -0.4,
            HY: -0.29,
            BY: -0.078,
            LLX: 0.14,
            LLZ: 0.46,
            KL: 0.26,
            LRX: -0.78,
            LRZ: 0.36,
            KR: 0.73,
          })
        : Y({ WR: 1.55, ERX: -0.45 }),
      opts: t,
      key: d ? 'banditE' : 'bandit',
    })
  );
}
function z2() {
  return y('bow', () => {
    const n = new G0(0.42, 0.022, _(6, 3, 4), _(22, 8, 12), 2);
    (n.rotateZ(-2 / 2), n.rotateY(-B / 2), n.translate(0, 0, -0.42));
    const o = new l0(0.03, 0.03, 0.12, _(8, 4, 6));
    if (m === 0) return H([n, o]);
    const a = [
      g(k(0.025, 6, 5), [0, 0.42 * Math.sin(2 / 2), 0.42 * Math.cos(2 / 2) - 0.42]),
      g(k(0.025, 6, 5), [0, -0.42 * Math.sin(2 / 2), 0.42 * Math.cos(2 / 2) - 0.42]),
    ];
    return H([n, o, ...a]);
  });
}
const F1 = 0.42 * Math.sin(1),
  L1 = 0.42 * Math.cos(1) - 0.42;
function vo(t = {}) {
  F0(t);
  const e = 15647648,
    n = 6257979,
    o = 7233872,
    s = D0({
      top: o,
      skirt: { color: 5599290, bot: 0.33, len: 0.22, jag: 0.04 },
      legs: { thigh: 4538426, shin: 9075298, foot: 4010795, sole: 2892832 },
      arms: { upper: o, shoulder: o, forearm: 5982778, hand: e },
      face: {
        skin: e,
        eyeColor: 2168335,
        iris: 5204526,
        eyeW: 0.066,
        eyeH: 0.094,
        brow: { color: 3811870, angle: 0.3, r: 0.016, len: 0.075, dy: 0.045 },
        mouth: 'none',
      },
    }),
    { M: d, torso: u, head: c } = s,
    r = y('hood', () => H([xo(), K([0, 0.18, -0.3], [0, -0.35, -1], 0.32, 0.17, 10)]));
  (c.add(i(r, d.t(n, { side: _0 }), { outline: M0 })),
    c.add(i(s1(), d.t(4609324, m === 2 ? { side: _0 } : void 0), { outline: N })),
    u.add(i(je(0.17, 0.33, 0.2, 0.03, 16), d.t(n, { side: _0 }), { pos: [0, 0.5, 0], scale: [1, 1, 0.9] })),
    u.add(
      i(c0(0.285, 0.032, 6, 28), d.t(4009508), { pos: [0, 0.02, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] }),
    ));
  const h = y('quiver', () => {
      const D = [new l0(0.075, 0.065, 0.42, _(10, 5, 7))];
      if (m > 0)
        for (const [$, o0, U] of [
          [-0.03, 0.02, 0.12],
          [0.03, -0.01, 0.15],
          [0, -0.03, 0.1],
        ])
          D.push(g(new l0(0.008, 0.008, 0.2, 5), [$, 0.25 + U / 3, o0]));
      return H(D);
    }),
    l = y('fletch', () =>
      H(
        [
          [-0.03, 0.02, 0.12],
          [0.03, -0.01, 0.15],
          [0, -0.03, 0.1],
        ].map(([D, $, o0]) => g(new yt(0.03, 0.08, 4), [D, 0.33 + o0 / 3 + 0.04, $])),
      ),
    ),
    R = new W();
  (R.position.set(0.05, 0.25, -0.27),
    R.rotation.set(-0.2, 0, -0.45),
    u.add(R),
    R.add(i(h, d.t(7227948))),
    R.add(i(l, d.t(15328470))));
  const S = new W();
  (s.handL.add(S), (s.weaponL = S), S.add(i(z2(), d.t(7029798))));
  const f = i0(15854296),
    X = t0(new W()),
    p = t0(new W());
  m > 0 &&
    (X.add(i(b0(0.006, 0.006, 1, 4), f, { outline: !1 })),
    p.add(i(b0(0.006, 0.006, 1, 4), f, { outline: !1 })),
    S.add(X, p));
  const L = y('arrow', () =>
      H([
        g(new l0(0.009, 0.009, 0.62, _(5, 3, 4)), [0, 0.31, 0]),
        g(new yt(0.025, 0.07, _(6, 4, 4)), [0, 0.65, 0]),
        g(new yt(0.03, 0.08, _(4, 3, 4)), [0, 0.06, 0]),
      ]).rotateX(B / 2),
    ),
    x = m === 2 ? i(L, d.t(14274488), { outline: N, cast: !1 }) : t0(new W());
  (m === 2 ? (x.userData.keep = !0) : x.add(i(L, d.t(14274488), { outline: N, cast: !1 })), S.add(x));
  const b = new X0(0, F1, L1),
    w = new X0(0, -F1, L1),
    M = new X0(),
    E = new X0(0, 0, L1),
    Z = new X0(),
    A = (D, $, o0) => {
      Z.subVectors(o0, $);
      const U = Z.length();
      (D.position.addVectors($, o0).multiplyScalar(0.5),
        D.quaternion.setFromUnitVectors(wn, Z.multiplyScalar(1 / U)),
        D.scale.set(1, U, 1));
    },
    G = m;
  return (
    s.sec.push((D) => {
      const $ = D.act === 'attack' || D.act === 'attack2' ? Math.max(0, Math.min(1, D.P[Ee])) : 0;
      (G === 2 || $ > 0
        ? (s.handR.getWorldPosition(M),
          S.worldToLocal(M),
          (M.x = 0),
          M.z > E.z && (M.z = E.z),
          M.lerpVectors(E, M, $))
        : M.copy(E),
        G > 0 && (A(X, b, M), A(p, M, w)));
      const o0 = $ > 0.3 && !!D.act && D.actT / D.actDur < 0.42;
      (G === 2 ? (x.visible = o0) : x.scale.setScalar(o0 ? 1 : 0), x.position.copy(M));
    }),
    G < 2 && (s.preBake = () => x.scale.setScalar(1)),
    Z0(s, { style: 'bow', radius: 0.45, rest: Y({ WL: 0, ELX: -0.4, SLX: -0.15 }), opts: t, key: 'archer' })
  );
}
const Ke = () => y('bossPauldron', () => H([lt(0.15, 14, 8, 0, r0, 0, B * 0.55, 6, 3, 9, 4)])),
  Co = () =>
    y('bossSpikes', () =>
      H([
        K([0.03, 0.12, 0], [0.2, 1, 0], 0.13, 0.04, 6),
        K([0.1, 0.08, 0.06], [0.8, 0.6, 0.4], 0.12, 0.035, 6),
        K([0.1, 0.08, -0.06], [0.8, 0.6, -0.4], 0.12, 0.035, 6),
      ]),
    );
function I2() {
  return y('bigBlade', () => {
    const t = new Xe();
    (t.moveTo(-0.05, 0),
      t.lineTo(-0.06, 0.5),
      t.quadraticCurveTo(-0.04, 0.72, 0.1, 0.8),
      t.quadraticCurveTo(0.2, 0.62, 0.19, 0.3),
      t.quadraticCurveTo(0.17, 0.1, 0.12, 0.04),
      t.lineTo(0.1, 0.08),
      t.lineTo(0.07, 0));
    const e = new Re(t, { depth: 0.03, bevelEnabled: !1, curveSegments: 8 });
    return (e.translate(0, 0, -0.015), e.rotateY(-B / 2), e.translate(0, 0.52, 0), e);
  });
}
function P2() {
  return y('bigPole', () =>
    H([
      g(new l0(0.034, 0.034, 1, 8), [0, 0.02, 0]),
      g(new l0(0.06, 0.05, 0.07, 10), [0, 0.53, 0]),
      g(new yt(0.045, 0.12, 8), [0, -0.53, 0], [B, 0, 0]),
    ]),
  );
}
function Oo(t = {}) {
  F0(t);
  const e = !!t.passScale,
    n = 1.75,
    o = 13999992,
    a = 6044202,
    s = 3484197,
    d = 3482910,
    u = 10191976,
    c = 4935768,
    r = D0({
      scale: n,
      tw: 1.2,
      top: a,
      skirt: { color: 7219748, bot: e ? 0.31 : 0.36, len: e ? 0.18 : 0.22, jag: 0.045 },
      legs: { thigh: s, shin: s, foot: 2300695, sole: 1709074, thick: 1.15 },
      arms: { upper: o, shoulder: o, forearm: o, hand: o, cuff: 3023904, thick: 1.25 },
      face: {
        skin: o,
        eyeColor: 1708044,
        iris: 9054746,
        eyeW: 0.066,
        eyeH: 0.088,
        eyeX: 0.155,
        brow: { color: d, angle: 0.5, r: 0.03, len: 0.11, dy: 0.03 },
        mouth: 'grit',
        mouthY: -0.17,
        patchRight: !0,
      },
    }),
    { M: h, torso: l, head: R, rig: S } = r,
    f = new W();
  (q0(f, -0.155, -0.03, 0.006),
    f.add(i(k(1, 14, 10), h.t(1446159), { outline: N, scale: [0.095, 0.085, 0.022] })),
    R.add(f),
    R.add(i(K0(0.43, 0.014, 5, 32), h.t(1446159), { rot: [B / 2, 0, 0.32], scale: [1, st * 1.02, 1] })));
  const X = new W();
  (q0(X, -0.16, 0.1, 0.006, 0.5), X.add(i(C0(0.008, 0.08, 4), i0(10111546), { outline: !1 })), R.add(X));
  const p = e
    ? ot(0.58, 0.449, 0.52)
    : y('bossMane', () => {
        const M = [ot(0.3, 0.45, 0.55)];
        return (
          [
            [0.05, 1, -0.2],
            [0.6, 0.8, -0.1],
            [-0.6, 0.8, -0.1],
            [0.9, 0.35, -0.2],
            [-0.9, 0.35, -0.2],
            [0.35, 0.6, -0.8],
            [-0.35, 0.6, -0.8],
            [0, 0.2, -1],
            [0.75, -0.05, -0.65],
            [-0.75, -0.05, -0.65],
            [0.25, 0.95, 0.4],
            [-0.3, 0.9, 0.35],
          ].forEach((Z, A) => M.push(H0(Z, 0.17 + (A % 3) * 0.03, 0.13, 0.84))),
          H(M)
        );
      });
  R.add(u0(i(p, h.t(d), { outline: N }), 0.5));
  const L = t0(new W());
  (L.position.set(0, -0.2, 0.2), R.add(L));
  const x = y('bossBeard', () =>
    H([
      g(k(0.25, 16, 12), [0, -0.02, 0], [0, 0, 0], [1.15, 0.7, 0.75]),
      K([0, -0.05, 0.03], [0, -1, 0.35], 0.32, 0.2, 9),
      K([-0.15, -0.03, 0], [-0.35, -1, 0.25], 0.24, 0.12, 7),
      K([0.15, -0.03, 0], [0.35, -1, 0.25], 0.24, 0.12, 7),
      g(k(0.16, 12, 8), [-0.3, 0.1, -0.12], [0, 0, 0], [0.6, 1.3, 0.9]),
      g(k(0.16, 12, 8), [0.3, 0.1, -0.12], [0, 0, 0], [0.6, 1.3, 0.9]),
    ]),
  );
  (L.add(u0(i(x, h.t(d), { outline: N }), 0.5)),
    R.add(
      i(
        y('bossStache', () =>
          H([
            K([0, -0.11, 0.39], [-1, -0.45, 0.25], 0.17, 0.05, 7),
            K([0, -0.11, 0.39], [1, -0.45, 0.25], 0.17, 0.05, 7),
          ]),
        ),
        h.t(d),
      ),
    ),
    e ||
      l.add(
        i(
          y('bossFur', () => {
            const M = [];
            for (let E = 0; E < 12; E++) {
              const Z = (E / 12) * r0;
              M.push(
                g(
                  k(0.13, 10, 8),
                  [Math.sin(Z) * 0.25, 0.42 + (E % 2) * 0.03, Math.cos(Z) * 0.21],
                  [0, Z, 0],
                  [1.1, 0.85, 1],
                ),
              );
            }
            return H(M);
          }),
          h.t(u),
          { outline: M0 },
        ),
      ),
    r.shL.add(i(Ke(), h.t(c), { pos: [0.02, 0, 0], rot: [0, 0, -0.35], outline: N })),
    r.shL.add(i(Co(), h.t(13225942), { outline: N })),
    l.add(
      i(K0(0.34, 0.05, 6, 28), h.t(2826267), { pos: [0, 0.03, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] }),
    ),
    l.add(i(b0(0.07, 0.07, 0.03, 12), h.t(13148227), { pos: [0, 0.03, 0.3], rot: [B / 2, 0, 0] })),
    l.add(
      i(K0(0.32, 0.03, 5, 28), h.t(2826267), { pos: [0, 0.25, 0], rot: [B / 2, 0.6, 0], scale: [1, s0, 1] }),
    ));
  const b = new W();
  (r.handR.add(b), (r.weaponR = b));
  const w = new W();
  return (
    w.rotation.set(0, -0.75, 0.12),
    b.add(w),
    w.add(i(P2(), h.t(4860446))),
    w.add(i(I2(), h.t(13620956), { outline: N })),
    w.add(i(Xt(0.07, 0.12, 8), h.t(11545122), { pos: [0, 0.46, 0], rot: [B, 0, 0] })),
    r.sec.push((M) => {
      const E = M.time + M.seed;
      ((L.rotation.x = Math.sin(E * 1.6) * 0.04 + M.run * 0.15), (L.rotation.z = Math.sin(E * 1.1) * 0.04));
    }),
    mn(Te, r, {
      style: 'blade',
      radius: 0.45 * n * 1.08,
      holdR: !0,
      runHz: 1.4,
      stride: 0.75,
      rest: Y({ SRX: -0.3, ERX: -0.9, SRZ: 0.42, WR: 0.28, SLZ: 0.3, ELX: -0.35 }),
      deadLift: 0.3,
      opts: t,
      key: 'boss',
    })
  );
}
const U2 = {
  FUR: 15133937,
  BACK: 9214635,
  BELLY: 16777215,
  DARK: 2830392,
  EAR: 14264240,
  MOUTH: 8006453,
  PUPIL: 1319738,
  BROW: 5003884,
};
function No(t) {
  const e = In(),
    { FUR: n, BACK: o, BELLY: a, DARK: s } = t,
    d = new W(),
    u = new W();
  (u.scale.setScalar(t.scale || 1), d.add(u));
  const c = new W();
  u.add(c);
  const r = new W();
  c.add(r);
  const h = 0.4,
    l = new W();
  ((l.position.y = h), r.add(l));
  const R = { M: e, root: d, inner: u, deadPivot: c, spinG: r, rig: l, sec: [] };
  (l.add(i(k(0.3, 22, 16), e.t(n), { outline: M0, pos: [0, 0.02, -0.06], scale: [1, 0.92, 1.45] })),
    l.add(
      i(lt(0.312, 22, 10, 0, r0, 0, B * 0.36, 8, 2, 12, 4), e.t(o), {
        outline: !1,
        pos: [0, 0.035, -0.08],
        scale: [1, 0.92, 1.42],
      }),
    ),
    l.add(i(k(0.25, 16, 12), e.t(a), { outline: N, pos: [0, -0.02, 0.24], scale: [1, 1.05, 0.85] })));
  const S = (G, F, D) => {
    const $ = new W();
    return (
      $.position.set(G, D ? -0.02 : -0.06, F),
      l.add($),
      D && $.add(i(k(0.13, 12, 10), e.t(n), { pos: [0, 0, 0], scale: [0.8, 1, 1.05] })),
      $.add(i(C0(0.072, D ? 0.14 : 0.16), e.t(n), { pos: [0, -0.16, 0] })),
      $.add(i(k(0.085, 12, 8), e.t(a), { pos: [0, D ? -0.31 : -0.29, 0.03], scale: [1, 0.6, 1.2] })),
      $
    );
  };
  ((R.legFR = S(-0.15, 0.22, !1)),
    (R.legFL = S(0.15, 0.22, !1)),
    (R.legBR = S(-0.16, -0.36, !0)),
    (R.legBL = S(0.16, -0.36, !0)));
  const f = new W();
  (f.position.set(0, 0.12, -0.46), l.add(f), (R.tail = f));
  const X = t0(new W());
  (f.add(X),
    t.pass ||
      X.add(
        i(
          y('wolfTail', () => H([g(k(0.12, 14, 10), [0, 0.1, -0.16], [0.7, 0, 0], [1, 1, 2])])),
          e.t(o),
          { outline: N },
        ),
      ),
    t.pass ||
      X.add(i(k(0.1, 12, 8), e.t(a), { pos: [0, 0.25, -0.31], scale: [1, 1.3, 1.1], rot: [0.7, 0, 0] })));
  const p = new W();
  (p.position.set(0, 0.18, 0.32), l.add(p), (R.neck = p));
  const L = new W();
  (L.position.set(0, 0.1, 0.08), p.add(L), (R.head = L), (R.headTop = L));
  const x = 0.3 * 1.05,
    b = 0.3 * 0.9,
    w = 0.3 * 0.95;
  (L.add(i(k(0.3, 26, 18), e.t(n), { outline: M0, scale: [1.05, 0.9, 0.95] })),
    L.add(
      i(lt(0.308, 22, 8, 0, r0, 0, B * 0.3, 8, 2, 12, 3), e.t(o), {
        outline: !1,
        rot: [-0.35, 0, 0],
        scale: [1.05, 0.9, 0.95],
      }),
    ),
    L.add(
      i(
        y('wolfCheek', () =>
          H([
            K([-0.22, -0.08, 0.02], [-1, -0.3, -0.3], 0.14, 0.09, 6),
            K([0.22, -0.08, 0.02], [1, -0.3, -0.3], 0.14, 0.09, 6),
            K([-0.2, -0.13, -0.02], [-0.8, -0.8, -0.3], 0.12, 0.07, 6),
            K([0.2, -0.13, -0.02], [0.8, -0.8, -0.3], 0.12, 0.07, 6),
          ]),
        ),
        e.t(a),
        { outline: N },
      ),
    ));
  for (const G of [-1, 1]) {
    const F = t0(new W());
    (F.position.set(G * 0.16, 0.2, -0.04),
      F.rotation.set(-0.15, 0, -G * 0.32),
      L.add(F),
      F.add(i(Xt(0.095, 0.22, 8), e.t(o), { pos: [0, 0.1, 0], scale: [1, 1, 0.6] })),
      F.add(i(Xt(0.05, 0.13, 6), e.t(t.EAR), { outline: !1, pos: [0, 0.08, 0.035], scale: [1, 1, 0.4] })),
      R.sec.push((D) => {
        F.rotation.z = -G * (0.32 + Math.max(0, Math.sin((D.time + D.seed) * 0.9 + G) - 0.92) * 3);
      }));
  }
  (L.add(i(k(0.13, 16, 12), e.t(a), { pos: [0, -0.06, 0.25], scale: [0.85, 0.65, 1.15] })),
    L.add(i(k(0.042, 10, 8), e.t(s), { pos: [0, -0.015, 0.395], scale: [1.2, 0.85, 0.9] })),
    m > 0 &&
      L.add(i(k(0.07, 10, 8), e.t(t.MOUTH), { outline: !1, pos: [0, -0.12, 0.22], scale: [1, 0.5, 1.2] })));
  const M = new W();
  (M.position.set(0, -0.1, 0.12),
    L.add(M),
    (R.jaw = M),
    M.add(i(k(0.1, 12, 8), e.t(a), { pos: [0, -0.02, 0.13], scale: [0.78, 0.4, 1.15] })),
    m > 0 &&
      (M.add(i(Xt(0.014, 0.04, 4), e.t(16777215), { outline: !1, pos: [-0.04, 0.025, 0.2] })),
      M.add(i(Xt(0.014, 0.04, 4), e.t(16777215), { outline: !1, pos: [0.04, 0.025, 0.2] }))));
  const E = [];
  for (const G of [-1, 1]) {
    const F = new W();
    (q0(F, G * 0.135, 0.02, -0.004, 0, x, b, w),
      m === 2
        ? (F.add(i(k(1, 14, 10), i0(t.PUPIL), { outline: !1, scale: [0.06, 0.075, 0.03] })),
          F.add(
            i(k(1, 14, 10), t.irisMat || i0(7328511), {
              outline: !1,
              pos: [0, -0.02, 0.012],
              scale: [0.048, 0.05, 0.022],
            }),
          ),
          F.add(
            i(k(1, 10, 8), i0(16777215), {
              outline: !1,
              pos: [-0.018, 0.03, 0.03],
              scale: [0.022, 0.024, 0.01],
            }),
          ),
          F.add(i(k(1, 8, 6), i0(16777215), { outline: !1, pos: [0.022, -0.03, 0.028], scale: 0.01 })))
        : (F.add(i(B0(1, 16), i0(t.PUPIL), { outline: !1, pos: [0, 0, 0.022], scale: [0.06, 0.075, 1] })),
          F.add(
            i(B0(1, 12), t.irisMat || i0(7328511), {
              outline: !1,
              pos: [0, -0.02, 0.025],
              scale: [0.048, 0.05, 1],
            }),
          ),
          F.add(
            i(B0(1, 10), i0(16777215), { outline: !1, pos: [-0.018, 0.03, 0.028], scale: [0.022, 0.024, 1] }),
          )),
      L.add(F),
      E.push(F));
    const D = new W();
    (q0(D, G * 0.13, 0.11, 0.005, G * 0.35, x, b, w),
      m === 2
        ? D.add(i(C0(t.browR || 0.014, 0.06, 5), i0(t.BROW), { outline: !1, rot: [0, 0, B / 2] }))
        : D.add(
            i(ht(0.06 + 2 * (t.browR || 0.014), 2.2 * (t.browR || 0.014)), i0(t.BROW), {
              outline: !1,
              pos: [0, 0, 0.016],
            }),
          ),
      L.add(D));
  }
  R.eyes = E;
  const Z = new R0();
  (Z.position.set(0, -0.08, 0.36), L.add(Z));
  const A = new R0();
  return (
    A.position.set(0, 0, 0.22),
    l.add(A),
    (R.anchors = { handR: Z, handL: Z, head: L, chest: A }),
    R.sec.push((G) => {
      const F = G.time + G.seed;
      X.rotation.y = Math.sin(F * (G.run > 0.5 ? 9 : 3.2)) * (0.35 - G.run * 0.15);
    }),
    (R.jawG = M),
    (R.tailWag = X),
    (R.RIGY = h),
    (R.WABC = [x, b, w]),
    R
  );
}
function zo(t = {}) {
  F0(t);
  const e = No(U2);
  return Z0(e, { wolf: !0, radius: 0.48, pelvisY: e.RIGY, runHz: 2.2, deadLift: 0.3, opts: t, key: 'wolf' });
}
function $2() {
  return m === 0
    ? y('gnarledStaff', () =>
        H([
          S0([0, -0.64, 0], [0.02, -0.2, 0.01], 0.031, 4, 0.032),
          S0([0.02, -0.2, 0.01], [0.03, 0.5, 0], 0.032, 4, 0.04),
          g(h0(0.06, 5, 1), [0.035, 0.53, 0]),
        ]),
      )
    : y('gnarledStaff', () =>
        H([
          S0([0, -0.64, 0], [0.02, -0.2, 0.01], 0.03, 7, 0.032),
          S0([0.02, -0.2, 0.01], [-0.015, 0.2, -0.01], 0.032, 7, 0.033),
          S0([-0.015, 0.2, -0.01], [0.03, 0.5, 0], 0.033, 7, 0.04),
          g(k(0.06, 10, 8), [0.035, 0.53, 0]),
          g(k(0.04, 8, 6), [0, 0, 0]),
          S0([0.03, 0.46, 0], [0.12, 0.6, 0.02], 0.016, 5, 0.008),
        ]),
      );
}
function Io(t = {}) {
  F0(t);
  const e = $e(t),
    n = 15648162,
    o = 9211270,
    a = 15921128,
    s = 14204280,
    d = 15130578,
    u = D0({
      top: o,
      skirt: { color: o, bot: 0.37, len: 0.31, jag: 0.03 },
      legs: { thigh: 7039588, shin: e ? 11836532 : 7039588, foot: e ? 6967352 : n, sole: 13215845 },
      arms: { upper: o, shoulder: o, forearm: o, hand: e ? 7307150 : n, wide: !0 },
      face: {
        skin: n,
        eyeColor: 2759702,
        eyeW: 0.055,
        eyeH: 0.07,
        eyeY: -0.05,
        brow: { color: a, angle: -0.32, r: 0.03, len: 0.11, dy: 0.04, dx: 0.01 },
        mouth: 'none',
        blush: !0,
        blushColor: 16751242,
      },
    }),
    { M: c, torso: r, head: h, rig: l, tw: R } = u;
  h.add(i(ot(0.7, 0.44, 0.5), c.t(a), { outline: N }));
  const S = new W();
  (S.position.set(0, 0.33, -0.04),
    S.rotation.set(-0.24, 0, 0.05),
    h.add(S),
    S.add(i(Xt(0.66, 0.32, 28), c.t(s), { outline: M0, pos: [0, 0.16, 0] })));
  {
    const L = m === 2 ? 4 : 3,
      x = m === 2 ? 1 : m ? 0.5 : 0.36;
    (S.add(
      i(
        y('hatRings', () =>
          H([
            g(new G0(0.44, 0.012, L, Math.round(32 * x)), [0, 0.105, 0], [B / 2, 0, 0]),
            g(new G0(0.235, 0.012, L, Math.round(28 * x)), [0, 0.205, 0], [B / 2, 0, 0]),
          ]),
        ),
        c.t(11770458),
        { outline: !1 },
      ),
    ),
      m > 0 && S.add(i(k(0.045, 8, 6), c.t(11770458), { pos: [0, 0.32, 0] })));
  }
  S.add(i(c0(0.36, 0.03, 5, 24, 10), c.t(6048310), { pos: [0, 0.01, 0], rot: [B / 2, 0, 0] }));
  const f = t0(new W());
  (f.position.set(0, -0.2, 0.28),
    h.add(f),
    f.add(
      i(
        y('elderBeard', () =>
          H([
            K([0, 0.05, 0], [0, -1, 0.18], 0.5, 0.17, 10),
            g(k(0.17, 14, 10), [0, 0.02, -0.03], [0, 0, 0], [1.2, 0.7, 0.7]),
          ]),
        ),
        c.t(a),
        { outline: N },
      ),
    ),
    h.add(
      i(
        y('elderStache', () =>
          H([
            K([0, -0.13, 0.4], [-1, -0.7, 0.2], 0.19, 0.045, 7),
            K([0, -0.13, 0.4], [1, -0.7, 0.2], 0.19, 0.045, 7),
          ]),
        ),
        c.t(a),
      ),
    ),
    h.add(
      i(
        y('elderBrowTufts', () =>
          H([
            K(gt(-0.24, 0.08, -0.01), [-0.6, -1, 0.5], 0.09, 0.03, 5),
            K(gt(0.24, 0.08, -0.01), [0.6, -1, 0.5], 0.09, 0.03, 5),
          ]),
        ),
        c.t(a),
        { outline: !1 },
      ),
    ),
    e &&
      (gn(u, d),
      ke(u, 6254206, { rT: 0.15, rB: 0.4, h: 0.25, y: 0.48, jag: 0.025 }),
      qt(u, d, { R: 0.17, t: 0.075, y: 0.47 }),
      me(u, d)),
    r.add(
      i(c0(0.285, 0.03, 6, 28), c.t(13610610), { pos: [0, 0.02, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] }),
    ),
    r.add(
      i(c0(0.15, 0.035, 6, 18, 8), c.t(7105894), {
        pos: [0, 0.445, 0],
        rot: [B / 2, 0, 0],
        scale: [1, 0.9, 1],
      }),
    ));
  for (const [L, x, b, w, M] of [
    [7243424, 0.6, 0.24, 0.1, 0.2],
    [10119752, -0.7, 0.14, 0.09, -0.3],
  ]) {
    const E = new W();
    (Vt(E, x, b, R, 0.006),
      r.add(E),
      m === 0
        ? E.add(i(ht(w, w), c.t(L), { rot: [0, 0, M], pos: [0, 0, 0.012] }))
        : E.add(i(f0(w, w, 0.012), c.t(L), { rot: [0, 0, M] })));
  }
  if (m > 0) {
    const L = new W(),
      x = 0.35,
      b = 0.335;
    (L.position.set(Math.sin(x) * b, -0.18, Math.cos(x) * b * s0 + 0.01),
      L.rotation.set(-0.15, x, 0.2),
      L.add(i(f0(0.09, 0.09, 0.012), c.t(11903610))),
      l.add(L));
  }
  const X = new W();
  (u.handR.add(X), (u.weaponR = X), X.add(i($2(), c.t(8016434))));
  const p = t0(new W());
  return (
    p.position.set(0.04, 0.38, 0.03),
    X.add(p),
    p.add(i(mo(), c.t(14263108), { pos: [0, -0.07, 0], scale: 0.8 })),
    m > 0 && p.add(i(K0(0.04, 0.008, 4, 10), c.t(10566449), { pos: [0, 0, 0], rot: [B / 2, 0, 0] })),
    u.sec.push((L) => {
      const x = L.time + L.seed;
      ((f.rotation.x = Math.sin(x * 1.3 + 0.6) * 0.05 + L.run * 0.2),
        (p.rotation.z = Math.sin(x * 1.7) * 0.15));
    }),
    Z0(u, {
      style: 'staff',
      radius: 0.45,
      holdR: !0,
      nod: !0,
      runHz: 1.3,
      stride: 0.6,
      lean: 0.6,
      rest: Y({
        TX: 0.22,
        HX: -0.12,
        BX: 0.03,
        SRX: -0.5,
        ERX: -0.75,
        SRZ: 0.32,
        WR: -0.05,
        SLX: -0.25,
        ELX: -1.2,
        SLZ: 0.25,
      }),
      opts: t,
      key: 'elder',
    })
  );
}
function V2(t) {
  return y('spear|' + t, () => H([g(new l0(0.022, 0.024, t, 7), [0, t / 2 - 0.62, 0])]));
}
function j2(t) {
  return y('spearHead|' + t, () => {
    const e = t - 0.62;
    return H([
      g(new yt(0.05, 0.24, 4), [0, e + 0.14, 0], [0, B / 4, 0], [1, 1, 0.45]),
      g(new l0(0.03, 0.028, 0.05, 8), [0, e, 0]),
    ]);
  });
}
function Po(t, e, n) {
  const { M: o } = t,
    a = new W();
  (t.handR.add(a), (t.weaponR = a), a.add(i(V2(e), o.t(5913382))), a.add(i(j2(e), o.t(14213094))));
  const s = t0(new W());
  ((s.position.y = e - 0.62 - 0.02),
    a.add(s),
    s.add(i(Xt(0.065, 0.15, 9), o.t(n), { pos: [0, -0.075, 0], rot: [B, 0, 0] })),
    t.sec.push((d) => {
      const u = d.time + d.seed;
      ((s.rotation.x = Math.sin(u * 2.2) * 0.12 + d.run * 0.3), (s.rotation.z = Math.sin(u * 1.7) * 0.1));
    }));
}
function Je(t, e) {
  return (
    m < 2 && (e = e.filter((n, o) => o % 2 === 0)),
    y('lamellar|' + t + e.join(), () =>
      H(e.map((n) => g(v0(pt(n, t) + 0.006, 0.02, 4, 26, 8), [0, n, 0], [B / 2, 0, 0], [1, s0, 1]))),
    )
  );
}
function Uo(t = {}) {
  F0(t);
  const e = $e(t),
    n = 15647390,
    o = 5205910,
    a = 3954294,
    s = 14264639,
    d = 11741738,
    u = 4082268,
    c = 12170412,
    r = D0({
      top: o,
      skirt: { color: a, bot: 0.35, len: 0.24, jag: 0.03 },
      legs: { thigh: u, shin: 3025448, foot: 2762019, sole: 1972760 },
      arms: { upper: u, shoulder: o, forearm: a, hand: e ? 4863528 : n, cuff: s },
      face: {
        skin: n,
        eyeColor: 2037524,
        iris: 4864556,
        eyeW: 0.066,
        eyeH: 0.094,
        brow: { color: 2760216, angle: 0.18, r: 0.022, len: 0.095, dy: 0.04 },
        mouth: 'flat',
      },
    }),
    { M: h, torso: l, head: R, rig: S, tw: f } = r;
  (l.add(i(Je(f, [0.1, 0.18, 0.26, 0.34]), h.t(a), { outline: !1 })),
    l.add(i(c0(0.15, 0.03, 6, 18, 8), h.t(s), { pos: [0, 0.45, 0], rot: [B / 2, 0, 0], scale: [1, 0.9, 1] })),
    l.add(i(c0(0.29, 0.035, 6, 28), h.t(s), { pos: [0, 0.02, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] })),
    l.add(i(b0(0.075, 0.075, 0.025, 14), h.t(s), { pos: [0, 0.24, 0.215], rot: [B / 2 - 0.15, 0, 0] })),
    m > 0 &&
      S.add(
        i(K0(0.345, 0.018, 4, 28), h.t(s), {
          outline: !1,
          pos: [0, -0.19, 0],
          rot: [B / 2, 0, 0],
          scale: [1, s0, 1],
        }),
      ));
  for (const L of [r.shR, r.shL]) {
    const x = L === r.shR ? -1 : 1;
    (L.add(
      i(lt(0.13, 14, 8, 0, r0, 0, B * 0.55, 6, 3, 9, 4), h.t(o), {
        pos: [x * 0.02, 0.01, 0],
        rot: [0, 0, -x * 0.4],
      }),
    ),
      m > 0 &&
        L.add(
          i(K0(0.125, 0.016, 4, 18), h.t(s), {
            outline: !1,
            pos: [x * 0.035, -0.015, 0],
            rot: [B / 2, x * 0.4, 0],
          }),
        ));
  }
  (R.add(i(ot(0.1, 0.455, 0.5), h.t(o), { outline: M0 })),
    R.add(
      i(c0(0.44, 0.03, 6, 32, 12), h.t(s), {
        pos: [0, 0.055, -0.04],
        rot: [B / 2 - 0.1, 0, 0],
        scale: [1, st, 1],
      }),
    ),
    R.add(
      i(
        y('helmCrest', () => g(new yt(0.07, 0.16, 3), [0, 0, 0], [0, 0, 0], [1, 1, 0.35])),
        h.t(s),
        { pos: [0, 0.22, 0.4], rot: [0.35, 0, 0] },
      ),
    ),
    R.add(i(b0(0.025, 0.035, 0.1, 8), h.t(s), { pos: [0, 0.43, -0.02] })));
  const X = t0(new W());
  (X.position.set(0, 0.47, -0.02),
    R.add(X),
    X.add(
      i(
        y('plume', () =>
          H([
            g(k(0.1, 12, 10), [0, 0.12, -0.05], [-0.5, 0, 0], [0.75, 1.5, 0.75]),
            K([0, 0.2, -0.1], [0, 0.3, -1], 0.3, 0.075, 8),
          ]),
        ),
        h.t(d),
        { outline: N },
      ),
    ),
    m > 0 &&
      R.add(
        i(
          y('captStache', () =>
            H([
              K(gt(0, -0.14, 0), [-1, -0.25, 0], 0.09, 0.022, 5),
              K(gt(0, -0.14, 0), [1, -0.25, 0], 0.09, 0.022, 5),
            ]),
          ),
          h.t(2760216),
          { outline: !1 },
        ),
      ));
  const p = t0(new W());
  return (
    p.position.set(0, 0.44, -0.08),
    l.add(p),
    p.add(
      i(
        y('cape', () => {
          const L = new l0(0.2, 0.36, 0.72, _(14, 6, 9), 1, !0, B * 0.55, B * 0.9);
          return (L.translate(0, -0.36, 0), L);
        }),
        h.t(d, { side: _0 }),
        { outline: N, scale: [1, 1, 0.85] },
      ),
    ),
    e &&
      (p.add(
        i(jt(0.36, 0.04, !0, B * 0.9 + 0.04, 16), h.t(c), {
          outline: m ? N : !1,
          pos: [0, -0.72, 0],
          scale: [1, 1, 0.85],
        }),
      ),
      qt(r, c, { R: 0.2, t: 0.09, y: 0.455 }),
      gn(r, c, 0.02),
      me(r, c)),
    Po(r, 2.05, d),
    r.sec.push((L) => {
      var b;
      const x = L.time + L.seed;
      if (
        ((X.rotation.x = Math.sin(x * 2) * 0.08 + L.run * 0.35),
        (p.rotation.x = 0.06 + Math.sin(x * 1.6) * 0.03 + L.run * 0.55 + Math.sin(x * 9) * 0.05 * L.run),
        L.campLife)
      ) {
        const w = ((b = L.wind) == null ? void 0 : b.strength) || 0;
        ((X.rotation.z = w * (0.26 + 0.06 * Math.sin(x * 6.4))),
          (p.rotation.x += w * (0.23 + 0.07 * Math.sin(x * 5.7))),
          (p.rotation.z = w * (0.12 + 0.05 * Math.sin(x * 3.6))));
      }
    }),
    Z0(r, {
      style: 'spear',
      radius: 0.45,
      holdR: !0,
      rest: Y({ SRX: -0.22, ERX: -1.3, SRZ: 0.3, WR: 0, SLZ: 0.22 }),
      opts: t,
      key: 'captain',
    })
  );
}
function $o(t = {}) {
  var X;
  F0(t);
  const e = !!t.campLife,
    n = ((X = t.campLife) == null ? void 0 : X.role) === 'fire',
    o = $e(t),
    a = 15647390,
    s = 6122880,
    d = 8018490,
    u = 7305348,
    c = 11741738,
    r = 10784628,
    h = D0({
      top: d,
      skirt: { color: s, bot: 0.33, len: 0.22, jag: 0 },
      legs: { thigh: s, shin: o ? r : 13221540, foot: 3024676, sole: 1972760 },
      arms: {
        upper: n ? 7945011 : s,
        forearm: s,
        hand: n ? 11363641 : o ? 4864556 : a,
        cuff: n ? 15253152 : d,
      },
      face: {
        skin: a,
        eyeColor: 2037524,
        iris: 4864556,
        eyeW: 0.066,
        eyeH: 0.094,
        brow: { color: 2760216, angle: 0.06, r: 0.019, len: 0.085, dy: 0.04 },
        mouth: 'flat',
      },
    }),
    { M: l, torso: R, head: S } = h;
  (R.add(i(Je(h.tw, [0.14, 0.26]), l.t(6243628), { outline: !1 })),
    R.add(
      i(c0(0.29, 0.035, 6, 28), l.t(3812386), { pos: [0, 0.02, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] }),
    ),
    m > 0 &&
      R.add(i(K0(0.15, 0.03, 6, 18), l.t(s), { pos: [0, 0.445, 0], rot: [B / 2, 0, 0], scale: [1, 0.9, 1] })),
    S.add(
      i(
        y('guardHelm', () =>
          H([
            ot(0.08, 0.455, 0.47),
            g(new l0(0.47, 0.5, 0.04, _(28, 10, 16), 1), [0, 0.07, -0.02], [-0.08, 0, 0], [1, 1, st]),
          ]),
        ),
        l.t(u),
        { outline: M0 },
      ),
    ),
    S.add(i(b0(0.02, 0.03, 0.08, 6), l.t(3817286), { pos: [0, 0.41, -0.02] })));
  const f = t0(new W());
  if (
    (f.position.set(0, 0.45, -0.02),
    S.add(f),
    f.add(
      i(
        y('smallPlume', () => g(k(0.07, 10, 8), [0, 0.06, -0.02], [-0.4, 0, 0], [0.8, 1.3, 0.8])),
        l.t(c),
      ),
    ),
    t.passScale &&
      (f.add(
        i(
          y('passPlume', () =>
            Wt(
              [
                [0, 0.02, 0],
                [0, 0.15, -0.04],
                [0, 0.17, -0.23],
                [0.07, 0.09, -0.43],
              ],
              0.14,
              0.13,
            ),
          ),
          l.t(11285545),
          { outline: !1 },
        ),
      ),
      S.add(
        u0(
          i(
            y('helmRivets', () =>
              H(
                Array.from({ length: 10 }, (p, L) => {
                  const x = (L * r0) / 10;
                  return g(k(0.026, 6, 4), [
                    0.467 * Math.sin(x),
                    0.112 + 0.04 * Math.cos(x),
                    0.44 * Math.cos(x),
                  ]);
                }),
              ),
            ),
            l.t(11964513),
            { outline: !1 },
          ),
          0.94,
        ),
      )),
    o &&
      (gn(h, r, 0.02),
      ke(h, n ? 7945011 : 4674410, { rT: 0.15, rB: 0.38, h: n ? 0.18 : 0.22, y: 0.48, sz: n ? 0.73 : 0.9 }),
      qt(h, r, { R: 0.17, t: 0.075, y: 0.47 })),
    n || Po(h, 1.9, c),
    e)
  ) {
    n && ((h.shR.position.z = h.shL.position.z = 0.104), (h.shR.position.y = h.shL.position.y = 0.373));
    const p = n ? 0.3 : 0.26,
      L = n ? 0.73 : 0.9;
    (R.add(
      i(K0(0.378, 0.017, 4, _(20, 7, 11)), l.t(n ? 12884068 : 9338727), {
        outline: !1,
        pos: [0, p, 0],
        rot: [B / 2, 0, 0],
        scale: [1, L, 1],
      }),
    ),
      R.add(
        u0(
          i(f0(0.076, 0.076, 0.032), l.t(12685392), {
            outline: !1,
            pos: [0, p + 0.05, 0.372 * L],
            rot: [0, 0, B / 4],
          }),
          0.87,
        ),
      ),
      S.add(
        i(K0(0.474, 0.021, 4, _(24, 10, 14)), l.t(4208691), {
          outline: !1,
          pos: [0, 0.07, -0.02],
          rot: [B / 2 - 0.08, 0, 0],
          scale: [1, st, 1],
        }),
      ));
    const x = qe(h, {
      color: n ? 7420466 : 4017767,
      lining: n ? 12809797 : 6452107,
      rT: 0.2,
      rM: 0.39,
      rB: 0.425,
      L1: 0.31,
      L2: 0.36,
      arc: B * 0.76,
      jag: 0.018,
      k: 1.1,
    });
    h.sec.push((b) => {
      var E;
      if (!b.campLife) return;
      const w = b.campLife.walk,
        M = ((E = b.wind) == null ? void 0 : E.strength) || 0;
      ((x.up.rotation.x += w * 0.31),
        (x.lo.rotation.x += w * (0.13 + 0.07 * Math.sin(b.campLife.stride * 2))),
        (f.rotation.z = M * (0.24 + 0.1 * Math.sin((b.time + b.seed) * 5.2))));
    });
  }
  return (
    h.sec.push((p) => {
      var L;
      f.rotation.x =
        Math.sin((p.time + p.seed) * 2.3) * 0.1 +
        (((L = p.campLife) == null ? void 0 : L.walk) ?? p.run) * 0.3;
    }),
    Z0(h, {
      style: 'spear',
      passHeads: 2.36,
      radius: 0.45,
      holdR: !0,
      rest: Y({
        SRX: -0.22,
        ERX: -1.3,
        SRZ: 0.3,
        WR: 0,
        SLZ: 0.2,
        ...(t.passScale && {
          TX: 0.17,
          HX: -0.22,
          LLZ: 0.44,
          LRZ: 0.39,
          BY: -0.057,
          LRX: -0.33,
          KR: 0.52,
          KL: 0.27,
        }),
      }),
      opts: t,
      key: n ? 'guardFire' : e ? 'guardWatch' : 'guard',
    })
  );
}
function Vo() {
  return y('teapot', () =>
    H([
      g(k(0.085, 14, 10), [0, 0, 0], [0, 0, 0], [1, 0.8, 1]),
      g(k(0.035, 8, 6), [0, 0.07, 0]),
      g(k(0.015, 6, 5), [0, 0.105, 0]),
      K([0, -0.01, 0.07], [0, 0.6, 1], 0.1, 0.022, 6),
      g(new G0(0.045, 0.012, 5, 12), [0, 0.01, -0.085], [0, B / 2, 0]),
    ]),
  );
}
function C5(t, e) {
  const { M: n, torso: o } = t,
    a = t0(new W());
  (a.position.set(0.044, 0.044, 0.117),
    (a.rotation.order = 'YXZ'),
    (a.rotation.y = 1.48),
    a.scale.setScalar(1.25),
    e.add(a),
    a.add(i(Vo(), n.t(8701615))));
  for (const f of [0.032, 0.051])
    a.add(
      i(K0(f > 0.04 ? 0.056 : 0.076, 0.006, 4, 14), n.t(f > 0.04 ? 13280892 : 3107167), {
        outline: !1,
        pos: [0, f, 0],
        rot: [B / 2, 0, 0],
      }),
    );
  const s = (t.anchors.spout = new R0());
  (s.position.set(0, 0.041, 0.155), a.add(s));
  const d = (t.weaponL = new W());
  t.handL.add(d);
  const u = new W();
  (u.position.set(-0.05, 0, 0.18),
    d.add(u),
    u.add(i(b0(0.092, 0.052, 0.08, 12), n.t(16313554), { pos: [0, 0.025, 0] })),
    u.add(i(b0(0.091, 0.094, 0.014, 12), n.t(2646364), { pos: [0, 0.059, 0], outline: !1 })),
    u.add(i(b0(0.079, 0.079, 0.009, 12), n.t(11097629), { pos: [0, 0.066, 0], outline: !1 })));
  const c = (t.anchors.tea = new R0());
  ((c.position.y = 0.066), u.add(c));
  const r = t0(new W());
  (o.add(r),
    (r.name = 'tea stream'),
    r.position.set(0, 0.25, 0.4),
    r.add(i(b0(0.012, 0.009, 0.18, 5), n.t(15703353), { outline: !1, cast: !1 })));
  const h = new X0(),
    l = new X0(),
    R = new X0(),
    S = (f, X) => {
      X.set(0, 0, 0);
      for (let p = f; p !== o; p = p.parent)
        X.multiply(p.scale).applyQuaternion(p.quaternion).add(p.position);
    };
  t.sec.push((f) => {
    if (!f.campLife) return;
    const X = f.P[Ee],
      p = j(0.66, 0.9, X);
    if (((a.rotation.x = 0.88 * X), !p)) {
      r.scale.setScalar(1e-4);
      return;
    }
    (S(s, h), S(c, l));
    const L = R.subVectors(h, l).length();
    (r.position.lerpVectors(h, l, 0.5),
      r.quaternion.setFromUnitVectors(wn, R.normalize()),
      r.scale.set(p, L / 0.18, p));
  });
}
function jo(t = {}) {
  F0(t);
  const e = $e(t),
    n = 16043952,
    o = 11553388,
    a = 15984588,
    s = 4006936,
    d = 14856778,
    u = 16513266,
    c = D0({
      top: o,
      skirt: { color: o, bot: 0.42, len: 0.43, jag: 0 },
      legs: null,
      arms: { upper: o, shoulder: o, forearm: o, hand: n, wide: !0 },
      face: {
        skin: n,
        eyeColor: 2758160,
        iris: 9062954,
        eyeW: 0.07,
        eyeH: 0.1,
        lashes: !0,
        brow: { color: s, angle: -0.15, r: 0.014, len: 0.075, dy: 0.05 },
        mouth: 'open',
        blush: !0,
      },
    }),
    { M: r, torso: h, head: l, rig: R } = c;
  (l.add(
    i(
      y('ladyHair', () =>
        H([
          ot(0.38, 0.448, 0.53),
          g(k(0.14, 14, 10), [-0.27, 0.33, -0.08]),
          g(k(0.14, 14, 10), [0.27, 0.33, -0.08]),
          T0(-0.15, 0.15, 0.09, 0.25, 0.4, 0.45),
          T0(0.15, 0.15, 0.09, 0.25, 0.4, 0.45),
          K([-0.37, 0.08, 0.1], [-0.08, -1, 0.1], 0.24, 0.06),
          K([0.37, 0.08, 0.1], [0.08, -1, 0.1], 0.24, 0.06),
        ]),
      ),
      r.t(s),
      { outline: M0 },
    ),
  ),
    l.add(i(S0([0.12, 0.32, -0.02], [0.45, 0.42, -0.16], 0.012, 5), r.t(d), { outline: !1 })),
    l.add(i(k(0.03, 8, 6), r.t(d), { pos: [0.12, 0.32, -0.02] })),
    l.add(i(k(0.035, 8, 6), r.t(15231626), { pos: [-0.22, 0.45, -0.02] })));
  const S = t0(new W());
  (S.position.set(0.42, 0.41, -0.15),
    l.add(S),
    S.add(i(b0(0.004, 0.004, 0.1, 4), r.t(d), { outline: !1, pos: [0, -0.05, 0] })),
    S.add(i(k(0.022, 8, 6), r.t(14240346), { pos: [0, -0.11, 0] })),
    R.add(
      i(
        y('apron', () => {
          const p = new l0(0.29, 0.43, 0.37, 12, 1, !0, -0.8, 1.6);
          return (p.translate(0, -0.185, 0), p);
        }),
        r.t(a, { side: _0 }),
        { outline: N, pos: [0, 0.03, 0], scale: [1, 1, s0 * 1.02] },
      ),
    ),
    h.add(
      i(K0(0.29, 0.045, 6, 28), r.t(14721088), { pos: [0, 0.04, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] }),
    ));
  const f = new W();
  (f.position.set(0, 0.04, -0.25),
    h.add(f),
    f.add(i(k(0.07, 10, 8), r.t(14721088), { pos: [-0.07, 0, 0], scale: [1, 0.7, 0.5] })),
    f.add(i(k(0.07, 10, 8), r.t(14721088), { pos: [0.07, 0, 0], scale: [1, 0.7, 0.5] })),
    h.add(i(K0(0.15, 0.03, 6, 18), r.t(a), { pos: [0, 0.445, 0], rot: [B / 2, 0, 0], scale: [1, 0.9, 1] })),
    e &&
      (bn(c, 12072014, { R: 0.44, t: 0.05, y: 0.07, tilt: -0.32, puff: u }),
      ke(c, 7614542, { rT: 0.15, rB: 0.38, h: 0.24, y: 0.48, trim: u }),
      qt(c, u, { R: 0.165, t: 0.08, y: 0.47 })));
  const X = new W();
  return (
    c.handR.add(X),
    (c.weaponR = X),
    t.campLife && !t.tailor
      ? C5(c, X)
      : X.add(i(Vo(), r.t(9421996), { pos: [0, 0.06, 0.08], rot: [0, 0, 0] })),
    c.sec.push((p) => {
      const L = p.time + p.seed;
      ((S.rotation.z = Math.sin(L * 2.4) * 0.2), (S.rotation.x = Math.sin(L * 1.9) * 0.15 + p.run * 0.3));
    }),
    Z0(c, {
      style: 'tray',
      radius: 0.45,
      holdR: !0,
      stride: 0.2,
      runHz: 2,
      lean: 0.6,
      rest: Y({ SRX: -0.4, ERX: -1.15, SRZ: 0.22, WR: 0, SLZ: 0.55, SLX: 0.15, ELX: -1 }),
      opts: t,
      key: t.campLife ? 'teaLadyServing' : 'teaLady',
    })
  );
}
const Ht = 1.18,
  I0 = 14857283;
function q2() {
  return y('bannerTail', () => {
    const t = new Xe();
    (t.moveTo(-0.22, 0),
      t.lineTo(0.22, 0),
      t.lineTo(0.22, -0.27),
      t.lineTo(0, -0.17),
      t.lineTo(-0.22, -0.27),
      t.lineTo(-0.22, 0));
    const e = new Re(t, { depth: 0.018, bevelEnabled: !1 });
    return (e.translate(0, 0, -0.009), e);
  });
}
function we(t, e = 0) {
  const { M: n, torso: o, tw: a } = t,
    s = 13116203,
    d = 4861730,
    u = new W();
  (u.position.set(0.05, 0.3 + e, -0.24 * a - 0.05),
    u.rotation.set(-0.1, 0, -0.05),
    o.add(u),
    u.add(
      i(
        y('bannerPole', () =>
          H([
            g(new l0(0.022, 0.026, 1.5, _(7, 4, 5)), [0, 0.47, 0]),
            g(new l0(0.016, 0.016, 0.5, _(6, 4, 4)), [0, 1.18, 0], [0, 0, B / 2]),
          ]),
        ),
        n.t(d),
      ),
    ),
    u.add(
      i(
        y('bannerFinials', () =>
          H([
            K([0, 1.2, 0], [0, 1, 0], 0.15, 0.045, 6),
            ...(m ? [g(k(0.032, 8, 6), [-0.25, 1.18, 0]), g(k(0.032, 8, 6), [0.25, 1.18, 0])] : []),
          ]),
        ),
        n.t(I0),
      ),
    ));
  const c = t0(new W());
  (c.position.set(0, 1.17, 0),
    u.add(c),
    c.add(i(f0(0.44, 0.3, 0.018), n.t(s), { pos: [0, -0.15, 0] })),
    c.add(
      i(
        y('bannerTrim', () =>
          H([
            g(f0(0.46, 0.035, 0.026), [0, -0.012, 0]),
            g(f0(0.03, 0.3, 0.026), [-0.215, -0.15, 0]),
            g(f0(0.03, 0.3, 0.026), [0.215, -0.15, 0]),
          ]),
        ),
        n.t(I0),
      ),
    ),
    c.add(i(b0(0.085, 0.085, 0.03, 16), n.t(I0), { pos: [0, -0.19, 0], rot: [B / 2, 0, 0] })),
    m > 0 &&
      c.add(
        i(b0(0.05, 0.05, 0.034, 14), n.t(2364954), { outline: !1, pos: [0, -0.19, 0], rot: [B / 2, 0, 0] }),
      ));
  const r = t0(new W());
  return (
    r.position.set(0, -0.3, 0),
    c.add(r),
    r.add(i(q2(), n.t(s))),
    t.sec.push((h) => {
      const l = h.time + h.seed,
        R = h.run;
      ((c.rotation.x = -0.04 + R * 0.35 + Math.sin(l * 2.1) * 0.05 + Math.sin(l * 9) * 0.05 * R),
        (c.rotation.y = Math.sin(l * 1.3) * 0.12),
        (r.rotation.x = 0.04 + R * 0.4 + Math.sin(l * 2.1 - 0.8) * 0.1 + Math.sin(l * 11 - 1) * 0.14 * R));
    }),
    u
  );
}
function J2() {
  return y('mallet', () =>
    H([
      g(new l0(0.04, 0.047, 1.3, _(8, 4, 6)), [0, 0.3, 0]),
      g(new l0(0.17, 0.17, 0.46, _(14, 7, 10), 1, m === 0), [0, 1.03, 0], [B / 2, 0, 0]),
    ]),
  );
}
function Q2() {
  return m === 0
    ? y('malletIron', () =>
        H([
          g(new l0(0.165, 0.165, 0.05, 7), [0, 1.03, 0.235], [B / 2, 0, 0]),
          g(new l0(0.165, 0.165, 0.05, 7), [0, 1.03, -0.235], [B / 2, 0, 0]),
          g(new l0(0.062, 0.062, 0.08, 5, 1, !0), [0, 0.83, 0]),
          g(bt(0.165, 0.03, 7), [0, 1.03, 0.14], [B / 2, 0, 0]),
          g(bt(0.165, 0.03, 7), [0, 1.03, -0.14], [B / 2, 0, 0]),
          K([0, 1.03, 0.25], [0, 0, 1], 0.1, 0.04, 4),
          K([0, 1.03, -0.25], [0, 0, -1], 0.1, 0.04, 4),
        ]),
      )
    : y('malletIron', () => {
        const t = [
          g(new G0(0.172, 0.03, _(6, 3, 3), _(18, 8, 10)), [0, 1.03, 0.14]),
          g(new G0(0.172, 0.03, _(6, 3, 3), _(18, 8, 10)), [0, 1.03, -0.14]),
          g(new l0(0.155, 0.155, 0.04, _(14, 7, 10)), [0, 1.03, 0.235], [B / 2, 0, 0]),
          g(new l0(0.155, 0.155, 0.04, _(14, 7, 10)), [0, 1.03, -0.235], [B / 2, 0, 0]),
          g(new l0(0.062, 0.062, 0.08, _(10, 5, 6)), [0, 0.83, 0]),
          g(new G0(0.05, 0.015, 5, 10), [0, -0.12, 0], [B / 2, 0, 0]),
          g(new G0(0.05, 0.015, 5, 10), [0, 0.05, 0], [B / 2, 0, 0]),
          g(k(0.06, 8, 6), [0, -0.37, 0]),
        ];
        m === 1 && (t.length = 5);
        for (const e of [-1, 1])
          for (const [n, o] of [
            [0.075, 0.075],
            [-0.075, 0.075],
            [0.075, -0.075],
            [-0.075, -0.075],
            [0, 0],
          ])
            t.push(K([n, 1.03 + o, e * 0.25], [0, 0, e], n || o ? 0.06 : 0.09, 0.028, 5));
        return H(t);
      });
}
const vn = Y({
    SRX: -2.75,
    SRZ: 0.12,
    ERX: -0.55,
    WR: -1.05,
    SLX: -2.65,
    SLZ: -0.02,
    ELX: -0.7,
    HX: -0.3,
    BX: -0.2,
    TX: -0.08,
    LRZ: 0.2,
    LLZ: 0.2,
    BY: 0.03,
  }),
  Cn = Y({
    SRX: -0.95,
    SRZ: -0.05,
    ERX: -0.02,
    WR: 1.95,
    SLX: -0.9,
    SLZ: -0.3,
    ELX: -0.2,
    HX: 0,
    BX: 0.5,
    TX: 0.14,
    BY: -0.16,
    LRX: -0.5,
    LLX: -0.5,
    KR: 0.7,
    KL: 0.7,
    LRZ: 0.34,
    LLZ: 0.34,
  });
W0.mallet = {
  atk: [vn, Cn],
  atk2: [Qn, t1],
  cast: Y({ WR: 1.3 }, vt),
  castUp: [vn, Cn],
  spin: Y({ WR: 1.57 }, U0),
};
function qo(t = {}) {
  F0(t);
  const e = !!t.elite,
    n = e ? Ht : 1,
    o = 1.32 * n,
    a = 13208162,
    s = 3882567,
    d = 8134434,
    u = 4672340,
    c = 7107196,
    r = 2103318,
    h = 2759960,
    l = D0({
      scale: o,
      tw: 1.34,
      top: s,
      skirt: { color: d, bot: 0.37, len: 0.25, jag: 0.05 },
      legs: { thigh: 3090987, shin: u, foot: 1972761, sole: 1315090, thick: 1.3 },
      arms: { upper: a, shoulder: a, forearm: a, hand: a, cuff: u, thick: 1.55 },
      face: {
        skin: a,
        eyeColor: 1707788,
        iris: 9051156,
        eyeW: 0.062,
        eyeH: 0.072,
        eyeY: -0.02,
        eyeX: 0.165,
        brow: { color: r, angle: 0.62, r: 0.034, len: 0.125, dy: 0.012 },
        mouth: 'grit',
        mouthY: -0.205,
      },
    }),
    { M: R, torso: S, head: f, tw: X } = l;
  if (
    (f.scale.setScalar(0.86),
    (f.position.y = 0.32),
    f.add(
      i(
        y('bruteHair', () =>
          H([
            ot(0.62, 0.434, 0.4),
            g(k(0.1, 12, 8), [0, 0.41, -0.13]),
            K([0, 0.45, -0.17], [0, 0.25, -1], 0.24, 0.075, 7),
          ]),
        ),
        R.t(r),
      ),
    ),
    f.add(i(c0(0.428, 0.05, 6, 30, 12), R.t(e ? I0 : c), { pos: [0, 0.12, 0], rot: [B / 2 + 0.16, 0, 0] })),
    f.add(
      i(
        y('bruteWrapTails', () =>
          H([
            g(f0(0.08, 0.2, 0.02), [-0.05, 0.02, -0.43], [0.35, 0, 0.2]),
            g(f0(0.07, 0.17, 0.02), [0.05, 0.03, -0.43], [0.4, 0, -0.25]),
          ]),
        ),
        R.t(d),
      ),
    ),
    m > 0)
  ) {
    f.add(i(k(0.055, 10, 8), R.t(12089941), { pos: gt(0, -0.1, 0.012), scale: [1.1, 0.85, 0.8] }));
    const L = new W();
    (q0(L, 0.2, -0.13, 0.005, -0.7),
      L.add(
        i(m === 2 ? C0(0.009, 0.11, 4) : ht(0.016, 0.13), i0(9058864), {
          outline: !1,
          rot: [0, 0, B / 2],
          pos: [0, 0, m === 2 ? 0 : 0.012],
        }),
      ),
      f.add(L));
  }
  (S.add(
    i(
      y('bruteHarness|' + X, () =>
        H([
          g(v0(0.27 * X, 0.028, 5, 30), [0, 0.24, 0], [B / 2, 0.62, 0], [1, s0, 1]),
          g(v0(0.27 * X, 0.028, 5, 30), [0, 0.24, 0], [B / 2, -0.62, 0], [1, s0, 1]),
          g(v0(0.29 * X, 0.045, 6, 30), [0, 0.02, 0], [B / 2, 0, 0], [1, s0, 1]),
        ]),
      ),
      R.t(h),
    ),
  ),
    S.add(
      i(
        y('bruteIron|' + X, () =>
          H([
            ...(m ? [g(v0(0.05, 0.016, 5, 12), [0, 0.25, pt(0.25, X) * s0 + 0.01])] : []),
            g(f0(0.16, 0.1, 0.03), [0, 0.03, 0.29 * X * s0 + 0.02]),
          ]),
        ),
        R.t(e ? I0 : c),
      ),
    ),
    l.shL.add(i(Ke(), R.t(u), { pos: [0.03, 0.01, 0], rot: [0, 0, -0.35], scale: 1.12, outline: N })),
    l.shL.add(i(Co(), R.t(c), { pos: [0.01, 0.01, 0], scale: 1.12, outline: N })));
  for (const L of [l.elR, l.elL]) L.add(i(b0(0.105, 0.115, 0.12, 12), R.t(c), { pos: [0, -0.075, 0] }));
  const p = new W();
  return (
    l.handR.add(p),
    (l.weaponR = p),
    p.add(i(J2(), R.t(6965811))),
    p.add(i(Q2(), R.t(e ? I0 : u))),
    e && we(l, 0.05),
    Z0(l, {
      style: 'mallet',
      radius: 0.62 * n,
      holdR: !0,
      runHz: 1.15,
      stride: 0.72,
      lean: 1.7,
      rest: Y({ SRX: -0.6, ERX: -1.6, SRZ: 0.25, WR: -0.95, SLZ: 0.32, ELX: -0.3, BX: 0.06, HX: 0.06 }),
      deadLift: 0.34,
      opts: t,
      key: e ? 'bruteE' : 'brute',
    })
  );
}
function ti() {
  return y('dagger', () => {
    const t = new Xe();
    (t.moveTo(-0.024, 0), t.lineTo(-0.032, 0.2), t.lineTo(0, 0.33), t.lineTo(0.032, 0.2), t.lineTo(0.024, 0));
    const e = new Re(t, { depth: 0.012, bevelEnabled: !1 });
    return (e.translate(0, 0, -0.006), e.rotateY(-B / 2), e.rotateX(B), e.translate(0, -0.07, 0), e);
  });
}
function Jo() {
  return m < 2
    ? y('daggerHilt', () => H([new l0(0.022, 0.022, 0.15, 4), g(new xn(0.09, 0.018, 0.055), [0, -0.068, 0])]))
    : y('daggerHilt', () =>
        H([
          new l0(0.02, 0.02, 0.13, 7),
          g(new l0(0.045, 0.045, 0.018, 8), [0, -0.068, 0], null, [1, 1, 0.6]),
          g(k(0.026, 8, 6), [0, 0.075, 0]),
        ]),
      );
}
const D1 = Y({
    SRX: 0.6,
    SRZ: 0.32,
    ERX: -1.55,
    WR: 2.3,
    TY: -0.5,
    HY: 0.35,
    BX: 0.06,
    BY: -0.04,
    SLX: -0.7,
    SLZ: 0.3,
    ELX: -1.3,
    WL: 2.6,
    LRX: 0.25,
    LLX: -0.25,
    KR: 0.2,
    KL: 0.2,
  }),
  G1 = Y({
    SRX: -1.6,
    SRZ: 0,
    ERX: -0.05,
    WR: -1.57,
    TY: 0.6,
    HY: -0.45,
    BX: 0.3,
    BF: 0.3,
    BY: -0.08,
    SLX: 0.55,
    SLZ: 0.35,
    ELX: -1.1,
    WL: 2.6,
    LRX: 0.6,
    LLX: -0.65,
    KL: 0.4,
    KR: 0.1,
  });
W0.dagger = {
  atk: [D1, G1],
  atk2: [J0(D1), J0(G1)],
  cast: Y({ WR: 2.6, WL: 2.6 }, vt),
  castUp: [Y({ WR: 2.4, WL: 2.6 }, se), Y({ WR: -1.2, WL: 2.6 }, ae)],
  spin: Y({ WR: 1.57, WL: 1.57 }, U0),
};
function Qo(t = {}) {
  F0(t);
  const e = 0.885,
    n = 15319970,
    o = 4995698,
    a = 3352399,
    s = 2082998,
    d = 10129592,
    c = D0({
      scale: e,
      tw: 0.86,
      top: o,
      skirt: { color: a, bot: 0.3, len: 0.17, jag: 0.045 },
      legs: { thigh: a, shin: d, foot: 2234926, sole: 1380380 },
      arms: { upper: o, shoulder: o, forearm: d, hand: n, cuff: s },
      face: {
        skin: n,
        eyeColor: 1708578,
        iris: 1557168,
        eyeW: 0.07,
        eyeH: 0.074,
        eyeY: -0.015,
        brow: { color: 2366e3, angle: 0.5, r: 0.018, len: 0.085, dy: 0.03 },
        mouth: 'none',
      },
    }),
    { M: r, torso: h, head: l, rig: R } = c;
  (l.add(
    i(
      y('runnerHood', () => H([xo(), K([0, 0.02, -0.33], [0, -1, -0.45], 0.26, 0.15, 9)])),
      r.t(o, { side: _0 }),
      { outline: M0 },
    ),
  ),
    l.add(i(s1(), r.t(a, m === 2 ? { side: _0 } : void 0), { outline: N })),
    l.add(
      i(c0(0.468, 0.034, 6, 30, 12), r.t(s), {
        pos: [0, 0.17, -0.02],
        rot: [B / 2 + 0.2, 0, 0],
        scale: [1, 0.97, 1],
      }),
    ),
    m > 0 && l.add(i(k(0.06, 10, 8), r.t(s), { pos: [0, 0.08, -0.47] })));
  const S = r.t(s),
    f = L0(l, S, [-0.04, 0.08, -0.48], 0.07, m ? 0.24 : 0.44, 0.02),
    X = m ? L0(f, S, [0, -0.24, 0], 0.065, 0.22, 0.02) : new R0(),
    p = L0(l, S, [0.05, 0.08, -0.47], 0.06, m ? 0.2 : 0.38, 0.02),
    L = m ? L0(p, S, [0, -0.2, 0], 0.055, 0.2, 0.02) : new R0();
  h.add(i(c0(0.255, 0.034, 6, 26), r.t(s), { pos: [0, 0.03, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] }));
  const x = L0(R, S, [0.08, 0.02, -0.23], 0.07, 0.2, 0.02);
  h.add(
    i(c0(0.235, 0.02, 5, 26), r.t(2760760), { pos: [0, 0.25, 0], rot: [B / 2, 0.6, 0], scale: [1, s0, 1] }),
  );
  for (const b of ['R', 'L']) {
    const w = new W();
    (c['hand' + b].add(w),
      (c['weapon' + b] = w),
      w.add(i(Jo(), r.t(2760760))),
      w.add(i(ti(), r.t(14673902))));
  }
  return (
    c.sec.push((b) => {
      const w = b.time + b.seed,
        M = b.run;
      ((f.rotation.x = 0.45 + M * 1 + Math.sin(w * 2.3) * 0.08 + Math.sin(w * 15) * 0.12 * M),
        (X.rotation.x = 0.1 + M * 0.3 + Math.sin(w * 2.3 - 0.9) * 0.12 + Math.sin(w * 17 - 1) * 0.3 * M),
        (p.rotation.x = 0.38 + M * 0.95 + Math.sin(w * 2.6 + 1) * 0.08 + Math.sin(w * 16 + 2) * 0.12 * M),
        (L.rotation.x = 0.1 + M * 0.3 + Math.sin(w * 2.6 + 0.2) * 0.12 + Math.sin(w * 18 + 1) * 0.3 * M),
        (f.rotation.z = -0.18),
        (p.rotation.z = 0.22),
        (x.rotation.x = 0.25 + M * 0.9 + Math.sin(w * 2) * 0.06 + Math.sin(w * 14) * 0.15 * M));
    }),
    Z0(c, {
      style: 'dagger',
      radius: 0.38,
      holdR: !0,
      holdL: !0,
      runHz: 2.7,
      stride: 1,
      lean: 1.9,
      rest: Y({
        SRX: -0.45,
        ERX: -1.25,
        SRZ: 0.3,
        WR: -0.75,
        SLX: -0.45,
        ELX: -1.25,
        SLZ: 0.3,
        WL: -0.75,
        BX: 0.1,
        BY: -0.03,
        LRX: -0.12,
        LLX: -0.12,
        KR: 0.2,
        KL: 0.2,
      }),
      runPose: Y({
        SRX: 0.95,
        SLX: 0.95,
        SRZ: 0.3,
        SLZ: 0.3,
        ERX: -0.3,
        ELX: -0.3,
        WR: 1.7,
        WL: 1.7,
        HX: -0.12,
      }),
      opts: t,
      key: 'runner',
    })
  );
}
const v1 = 0.2,
  O5 = new X0(0.52, 0.12, 0.08);
function C1() {
  return m < 2
    ? y('keg', () => {
        const t = m ? 5 : 4,
          e = [[0, -0.17]];
        for (let n = 0; n <= t; n++) {
          const o = -0.17 + (0.34 * n) / t;
          e.push([0.175 + 0.025 * (1 - (o / 0.17) ** 2), o]);
        }
        return (e.push([0, 0.17]), P0(e, m ? 10 : 8));
      })
    : y('keg', () => {
        const t = [new Yn(0.001, -0.17)];
        for (let e = 0; e <= 8; e++) {
          const n = -0.17 + (0.34 * e) / 8;
          t.push(new Yn(0.175 + 0.025 * (1 - (n / 0.17) ** 2), n));
        }
        return (t.push(new Yn(0.001, 0.17)), new $s(t, 18));
      });
}
function kn(t, e, n = 0.006) {
  const o = 0.175 + 0.025 * (1 - (e / 0.17) ** 2) + n;
  return [Math.sin(t / o) * o, e, Math.cos(t / o) * o];
}
const O1 = () =>
    H(
      m === 0
        ? [g(bt(0.178, 0.014, 8), [0, 0.115, 0]), g(bt(0.178, 0.014, 8), [0, -0.115, 0])]
        : m === 1
          ? [
              g(new G0(0.19, 0.016, 3, 10), [0, 0.115, 0], [B / 2, 0, 0]),
              g(new G0(0.19, 0.016, 3, 10), [0, -0.115, 0], [B / 2, 0, 0]),
            ]
          : [
              g(new G0(0.19, 0.016, 5, 22), [0, 0.115, 0], [B / 2, 0, 0]),
              g(new G0(0.19, 0.016, 5, 22), [0, -0.115, 0], [B / 2, 0, 0]),
              g(new G0(0.176, 0.014, 5, 22), [0, 0.165, 0], [B / 2, 0, 0]),
              g(new G0(0.176, 0.014, 5, 22), [0, -0.165, 0], [B / 2, 0, 0]),
              g(new l0(0.035, 0.04, 0.035, 8), [0, 0.18, 0]),
            ],
    ),
  N1 = () => new l0(v1 + 0.004, v1 + 0.004, 0.16, _(10, 3, 5), 1, !0, -0.5, 1);
function z1() {
  return y('kegGlyph', () => {
    const t = [
        [
          [-0.058, 0.032],
          [-0.048, 0.016],
          [-0.036, -0.002],
        ],
        [
          [0.058, 0.036],
          [0.047, 0.018],
          [0.036, 0],
        ],
        [
          [0, 0.066],
          [0, 0.03],
          [-0.012, -0.012],
          [-0.032, -0.042],
          [-0.06, -0.064],
        ],
        [
          [0, 0],
          [0.018, -0.026],
          [0.038, -0.048],
          [0.062, -0.064],
        ],
      ],
      e = [];
    for (const n of t) {
      for (let o = 0; o < n.length - 1; o++) {
        const a = kn(n[o][0], n[o][1], 0.009),
          s = kn(n[o + 1][0], n[o + 1][1], 0.009);
        (e.push(S0(a, s, 0.0105, 5)), e.push(g(k(0.0105, 6, 5), s)));
      }
      e.push(g(k(0.0105, 6, 5), kn(n[0][0], n[0][1], 0.009)));
    }
    return H(e);
  });
}
const le = Y({
    SRX: -2.3,
    SLX: -2.3,
    SRZ: 0.1,
    SLZ: 0.1,
    ERX: -0.5,
    ELX: -0.5,
    BX: -0.22,
    TX: -0.08,
    HX: -0.3,
    BY: 0.03,
    LRZ: 0.12,
    LLZ: 0.12,
  }),
  ce = Y({
    SRX: -0.95,
    SLX: -0.95,
    SRZ: -0.08,
    SLZ: -0.08,
    ERX: -0.15,
    ELX: -0.15,
    BX: 0.5,
    TX: 0.14,
    BY: -0.14,
    HX: -0.05,
    LRX: -0.45,
    LLX: -0.45,
    KR: 0.65,
    KL: 0.65,
    LRZ: 0.3,
    LLZ: 0.3,
  });
W0.keg = {
  atk: [le, ce],
  atk2: [le, ce],
  cast: Y({ SRX: -1.45, SLX: -1.45, SRZ: -0.05, SLZ: -0.05, ERX: -0.3, ELX: -0.3, BX: 0.05 }),
  castUp: [le, ce],
  spin: U0,
};
function ts(t = {}) {
  F0(t);
  const e = 15250572,
    n = 3814454,
    o = 2893609,
    a = 13904414,
    s = 2760732,
    d = 12035203,
    u = 14714412,
    c = D0({
      scale: 0.97,
      tw: 1.14,
      top: n,
      skirt: { color: 3156781, bot: 0.35, len: 0.17, jag: 0.04 },
      legs: { thigh: o, shin: d, foot: 2827040, sole: 1840917, thick: 1.12 },
      arms: { upper: n, shoulder: n, forearm: e, hand: e, cuff: a },
      face: {
        skin: e,
        eyeColor: 1905423,
        iris: 8010264,
        eyeW: 0.078,
        eyeH: 0.104,
        eyeY: -0.02,
        brow: { color: s, angle: -0.22, r: 0.02, len: 0.08, dy: 0.065 },
        mouth: 'grit',
        mouthY: -0.19,
      },
    }),
    { M: r, torso: h, head: l } = c;
  (l.add(
    i(
      y('bomberHair', () =>
        H([
          ot(0.32, 0.442, 0.5),
          H0([0, 1, 0.3], 0.16, 0.1),
          H0([0.55, 0.85, 0.1], 0.17, 0.1),
          H0([-0.55, 0.85, 0.1], 0.17, 0.1),
          H0([0.3, 0.75, -0.6], 0.18, 0.11),
          H0([-0.3, 0.75, -0.6], 0.18, 0.11),
          H0([0, 0.3, -1], 0.15, 0.11),
          ...(m ? [H0([0.85, 0.5, -0.2], 0.15, 0.09), H0([-0.85, 0.5, -0.2], 0.15, 0.09)] : []),
          H0([0.2, 1, -0.2], 0.19, 0.1),
          ...(m ? [H0([-0.25, 1, -0.1], 0.18, 0.1)] : []),
        ]),
      ),
      r.t(s),
    ),
  ),
    l.add(
      i(c0(0.43, 0.042, 6, 30, 12), r.t(a), {
        pos: [0, 0.15, 0],
        rot: [B / 2 + 0.1, 0, 0],
        scale: [1, 0.96, 1],
      }),
    ),
    m > 0 && l.add(i(k(0.065, 10, 8), r.t(a), { pos: [0.1, 0.13, -0.42] })));
  const R = r.t(a),
    S = L0(l, R, [0.06, 0.12, -0.44], 0.075, 0.26, 0.02),
    f = L0(l, R, [0.14, 0.12, -0.41], 0.065, 0.22, 0.02);
  (m === 2 &&
    l.add(
      i(
        y('bomberSoot', () => {
          const E = new R0();
          return H(
            [
              [0.24, -0.15, 0.07, 0.6],
              [-0.12, 0.2, 0.05, 0.7],
              [-0.27, -0.1, 0.04, 0.8],
            ].map(
              ([Z, A, G, F]) => (
                q0(E, Z, A, 0.004),
                E.scale.set(1, F, 1),
                E.updateMatrix(),
                B0(G, 14).clone().applyMatrix4(E.matrix)
              ),
            ),
          );
        }),
        i0(2761248, 0.4),
        { outline: !1 },
      ),
    ),
    h.add(
      i(c0(0.29, 0.026, 5, 28), r.t(6966062), { pos: [0, 0.24, 0], rot: [B / 2, 0.6, 0], scale: [1, s0, 1] }),
    ),
    m > 0 &&
      h.add(
        i(
          y('bomberTubes', () => {
            const E = new R0();
            return H(
              [
                [2.3, 0.36],
                [2.75, 0.26],
                [3.2, 0.16],
                [-2.6, 0.06],
              ].map(
                ([Z, A]) => (
                  Vt(E, Z, A, 1.14, 0.03),
                  E.updateMatrix(),
                  new l0(0.03, 0.03, 0.1, _(8, 4, 5)).applyMatrix4(E.matrix)
                ),
              ),
            );
          }),
          r.t(13214826),
        ),
      ),
    h.add(i(c0(0.3, 0.045, 6, 28), r.t(u), { pos: [0, 0.02, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] })));
  const X = new W();
  (X.position.set(0, 0.24, -0.36),
    X.rotation.set(0.1, B, 0),
    X.scale.setScalar(0.85),
    h.add(X),
    X.add(i(C1(), r.t(2038816), { outline: M0 })),
    m === 2 &&
      (X.add(i(y('kegHoops', O1), r.t(7369851))),
      X.add(i(y('kegSeal', N1), r.t(15391924), { outline: !1 })),
      X.add(i(z1(), r.t(13640731), { outline: !1 }))));
  const p = t0(new W());
  h.add(p);
  const L = new W();
  (L.scale.setScalar(1.18),
    p.add(L),
    L.add(i(C1(), r.t(2038816), { outline: M0 })),
    L.add(i(y('kegHoops', O1), r.t(7369851))),
    L.add(i(y('kegSeal', N1), r.t(15391924), { outline: !1 })),
    m === 2 && L.add(i(z1(), r.t(13640731), { outline: !1 })),
    L.add(
      i(
        y('kegFuse', () =>
          H(
            m
              ? [
                  S0([0, 0.19, 0], [0.015, 0.25, -0.01], 0.012, 5),
                  S0([0.015, 0.25, -0.01], [0.045, 0.3, 0], 0.012, 5),
                  S0([0.045, 0.3, 0], [0.06, 0.335, 0.02], 0.011, 5),
                ]
              : [S0([0, 0.17, 0], [0.06, 0.335, 0.02], 0.014, 4)],
          ),
        ),
        r.t(12884570),
        { outline: N },
      ),
    ));
  const x = t0(new W());
  (x.position.set(0.062, 0.34, 0.022),
    L.add(x),
    m === 2
      ? (x.add(i(k(0.024, 8, 6), $0(4.5, 2.4, 0.6), { outline: !1, cast: !1 })),
        x.add(i(k(0.048, 10, 8), $0(3.2, 1.2, 0.2, 0.45), { outline: !1, cast: !1 })))
      : x.add(i(h0(0.036, m ? 6 : 5, m ? 2 : 1), $0(4.5, 2.4, 0.6), { outline: !1, cast: !1 })),
    (c.anchors.fuse = x));
  const b = new X0(),
    w = new X0(),
    M = new X0(0, 0.4, 0);
  return (
    c.sec.push((E) => {
      const Z = E.time + E.seed,
        A = E.run;
      if (
        (c.handR.getWorldPosition(b),
        c.handL.getWorldPosition(w),
        h.worldToLocal(b),
        h.worldToLocal(w),
        b.add(w).multiplyScalar(0.5),
        w.copy(b).sub(M).normalize(),
        p.position.copy(b).addScaledVector(w, 0.15 + Math.max(0, w.y) * 0.3),
        p.rotation.set(w.z * 0.25 - 0.08, 0, 0),
        E.deadAmt > 0)
      ) {
        const G = j(0, 1, E.deadAmt);
        (p.position.lerp(O5, G), p.rotation.set(0, 0, G * B * 0.5));
      }
      (x.scale.setScalar(0.8 + 0.35 * Math.abs(Math.sin(Z * 23) * Math.sin(Z * 7.3 + 1))),
        (S.rotation.x = 0.5 + A * 0.85 + Math.sin(Z * 2.3) * 0.1 + Math.sin(Z * 13) * 0.12 * A),
        (f.rotation.x = 0.4 + A * 0.75 + Math.sin(Z * 2.7 + 1) * 0.1 + Math.sin(Z * 14 + 1) * 0.12 * A),
        (S.rotation.z = 0.1),
        (f.rotation.z = 0.3));
    }),
    Z0(c, {
      style: 'keg',
      radius: 0.46,
      holdR: !0,
      holdL: !0,
      runHz: 2.35,
      stride: 0.5,
      lean: 0.75,
      waddle: 0.13,
      rest: Y({ SRX: -0.85, SLX: -0.85, SRZ: -0.05, SLZ: -0.05, ERX: -0.85, ELX: -0.85, BX: -0.04 }),
      opts: t,
      key: 'bomber',
    })
  );
}
const Ct = 0.86;
function ei() {
  return m === 0
    ? y('boneStaff', () => {
        const t = B * 1.25,
          e = [
            S0([0, -0.63, 0], [0, 0.73, 0], 0.036, 5, 0.04),
            g(new G0(0.135, 0.026, 3, 8, t), [0, Ct, 0], [0, 0, -B / 2 - t / 2]),
          ];
        for (const n of [-1, 1]) {
          const o = -B / 2 + (n * t) / 2;
          e.push(K([Math.cos(o) * 0.135, Ct + Math.sin(o) * 0.135, 0], [n * 0.35, 1, 0], 0.1, 0.026, 4));
        }
        return H(e);
      })
    : y('boneStaff', () => {
        const t = B * 1.25,
          e = [
            S0([0, -0.62, 0], [0.012, -0.2, 0], 0.032, 7, 0.036),
            S0([0.012, -0.2, 0], [-0.01, 0.26, 0], 0.036, 7, 0.036),
            S0([-0.01, 0.26, 0], [0, 0.73, 0], 0.036, 7, 0.042),
            g(k(0.046, 10, 8), [0.012, -0.2, 0], null, [1, 0.8, 1]),
            g(k(0.05, 10, 8), [-0.01, 0.26, 0], null, [1, 0.8, 1]),
            g(k(0.04, 8, 6), [0, -0.63, 0]),
            g(new G0(0.135, 0.024, _(6, 3, 4), _(16, 8, 10), t), [0, Ct, 0], [0, 0, -B / 2 - t / 2]),
          ];
        for (const n of [-1, 1]) {
          const o = -B / 2 + (n * t) / 2;
          e.push(K([Math.cos(o) * 0.135, Ct + Math.sin(o) * 0.135, 0], [n * 0.35, 1, 0], 0.09, 0.022, 6));
        }
        return H(e);
      });
}
const ni = Y({
    SRX: -2.3,
    SRZ: 0.15,
    ERX: -0.35,
    WR: -0.25,
    SLX: -1,
    SLZ: 0.3,
    ELX: -1.1,
    HX: -0.25,
    BX: -0.08,
    TX: -0.05,
  }),
  oi = Y({
    SRX: -2.8,
    SRZ: 0.35,
    ERX: -0.2,
    WR: -0.05,
    SLX: -2.4,
    SLZ: 0.5,
    ELX: -0.3,
    HX: -0.45,
    BX: -0.14,
    TX: -0.06,
    BY: 0.03,
  }),
  si = Y({
    SRX: -1,
    SRZ: 0.05,
    ERX: -0.3,
    WR: 0.25,
    SLX: -0.6,
    SLZ: 0.5,
    ELX: -0.6,
    HX: -0.05,
    BX: 0.32,
    BY: -0.1,
    TX: 0.1,
  });
W0.hex = { atk: [Ln, Xn], atk2: [Ln, Xn], cast: ni, castUp: [oi, si], spin: Y({ WR: 1.57 }, U0) };
function es(t = {}) {
  F0(t);
  const e = 0.92,
    n = 12569252,
    o = 3885108,
    a = 2765605,
    s = 15722706,
    d = 8837196,
    u = 5213998,
    c = 1843226,
    r = D0({
      scale: e,
      top: o,
      skirt: { color: o, bot: 0.45, len: 0.44, jag: 0.05 },
      legs: null,
      arms: { upper: o, shoulder: o, forearm: o, hand: n, wide: !0 },
      face: {
        skin: n,
        eyeColor: 1053708,
        iris: 9240394,
        eyeW: 0.064,
        eyeH: 0.086,
        eyeY: -0.03,
        brow: { color: c, angle: 0.35, r: 0.016, len: 0.08, dy: 0.045 },
        mouth: 'flat',
      },
    }),
    { M: h, torso: l, head: R, rig: S } = r;
  (R.add(
    i(
      y('shamanPaint', () => {
        const M = new R0();
        return H(
          [-1, 1].map(
            (E) => (
              q0(M, E * 0.16, -0.02, m === 2 ? 0.002 : 0.012),
              M.scale.set(1.25, 1.2, 1),
              M.updateMatrix(),
              B0(0.085, 16).clone().applyMatrix4(M.matrix)
            ),
          ),
        );
      }),
      m === 2 ? i0(1713174, 0.5) : i0(7173984),
      { outline: !1 },
    ),
  ),
    R.add(
      i(
        y('shamanStripes', () => {
          const M = new R0();
          return H(
            [-1, 1].flatMap((E) =>
              [0, 1].map(
                (Z) => (
                  q0(M, E * (0.13 + Z * 0.06), -0.17, m === 2 ? 0.004 : 0.016, E * 0.15),
                  M.updateMatrix(),
                  (m === 2 ? C0(0.012, 0.06, 4) : ht(0.024, 0.084)).clone().applyMatrix4(M.matrix)
                ),
              ),
            ),
          );
        }),
        i0(6270522),
        { outline: !1 },
      ),
    ),
    R.add(i(ot(0.3, 0.452, 0.46), h.t(a), { outline: M0 })),
    R.add(
      i(
        y('shamanSkull', () => {
          const M = [
            g(k(0.15, 16, 12), [0, 0.37, 0.06], null, [1, 0.82, 1.05]),
            g(k(0.085, 12, 8), [0, 0.31, 0.2], null, [0.9, 0.7, 1]),
          ];
          for (const E of [-1, 1]) {
            const Z = [E * 0.11, 0.42, 0.05],
              A = [E * 0.3, 0.56, 0],
              G = [E * 0.42, 0.7, -0.08];
            (M.push(
              S0(Z, A, 0.034, 6, 0.03),
              S0(A, G, 0.03, 6, 0.024),
              K(G, [E * 0.7, 1, 0.1], 0.15, 0.024, 6),
            ),
              m > 0 && M.push(g(k(0.034, 8, 6), A), g(k(0.026, 8, 6), G)),
              M.push(K([E * 0.24, 0.52, 0.01], [-E * 0.15, 1, 0.45], 0.16, 0.022, 6)),
              M.push(K([E * 0.37, 0.64, -0.05], [E * 1, 0.45, 0.1], 0.15, 0.02, 6)));
          }
          return H(M);
        }),
        h.t(s),
        { outline: N },
      ),
    ),
    m === 2
      ? R.add(
          i(
            y('shamanSkullHoles', () =>
              H([
                g(k(0.03, 8, 6), [-0.055, 0.37, 0.205], null, [1, 0.8, 0.6]),
                g(k(0.03, 8, 6), [0.055, 0.37, 0.205], null, [1, 0.8, 0.6]),
                g(k(0.016, 6, 5), [-0.02, 0.3, 0.282]),
                g(k(0.016, 6, 5), [0.02, 0.3, 0.282]),
              ]),
            ),
            i0(1185294),
            { outline: !1 },
          ),
        )
      : m === 1 &&
        R.add(
          i(
            y('shamanSkullHoles', () =>
              H([
                g(h0(0.03, 5, 1), [-0.055, 0.37, 0.205], null, [1, 0.8, 0.6]),
                g(h0(0.03, 5, 1), [0.055, 0.37, 0.205], null, [1, 0.8, 0.6]),
              ]),
            ),
            i0(1185294),
            { outline: !1 },
          ),
        ),
    R.add(
      i(
        y('shamanHair', () =>
          H([
            K([-0.2, 0, -0.32], [-0.15, -1, -0.25], 0.42, 0.12, 7),
            K([0.2, 0, -0.32], [0.15, -1, -0.25], 0.42, 0.12, 7),
            K([0, 0.05, -0.38], [0, -1, -0.3], 0.5, 0.15, 7),
          ]),
        ),
        h.t(c),
      ),
    ),
    l.add(i(je(0.17, 0.34, 0.21, 0.045, 16), h.t(s, { side: _0 }), { pos: [0, 0.5, 0], scale: [1, 1, 0.9] })),
    m > 0 &&
      l.add(
        i(
          y('toothNecklace', () => {
            const M = [
              g(
                m === 2 ? new G0(0.2, 0.014, 5, 22) : new G0(0.2, 0.014, 3, 12),
                [0, 0, 0],
                [B / 2 + 0.25, 0, 0],
              ),
            ];
            for (let E = -3; E <= 3; E++) {
              const Z = E * 0.32,
                A = Math.sin(Z) * 0.2,
                G = Math.cos(Z) * 0.2 * Math.cos(0.25),
                F = -Math.cos(Z) * 0.2 * Math.sin(0.25);
              M.push(K([A, F, G], [A * 0.3, -1, G * 0.3], 0.07, 0.018, 5));
            }
            return H(M);
          }),
          h.t(s),
          { pos: [0, 0.43, 0.02] },
        ),
      ),
    l.add(i(c0(0.29, 0.04, 6, 28), h.t(d), { pos: [0, 0.03, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] })));
  const f = h.t(u),
    X = L0(S, f, [0, 0, 0.27], 0.12, m ? 0.22 : 0.38, 0.02),
    p = m ? L0(X, f, [0, -0.22, 0], 0.11, 0.18, 0.02) : new R0();
  for (const M of [r.elR, r.elL])
    M.add(i(c0(0.105, 0.02, 5, 16, 6), h.t(d), { pos: [0, -0.135, 0], rot: [B / 2, 0, 0] }));
  const L = new W();
  (r.handR.add(L), (r.weaponR = L), L.add(i(ei(), h.t(s))));
  let x;
  m === 2
    ? (L.add(i(k(0.078, 14, 10), $0(0.6, 2.6, 0.35), { outline: !1, cast: !1, pos: [0, Ct, 0] })),
      (x = t0(new W())),
      x.position.set(0, Ct, 0),
      L.add(x),
      x.add(i(k(0.135, 14, 10), $0(0.45, 1.7, 0.25, 0.32), { outline: !1, cast: !1 })))
    : ((x = t0(new W())),
      x.position.set(0, Ct, 0),
      L.add(x),
      x.add(i(h0(0.095, m ? 8 : 6, 2), $0(0.6, 2.6, 0.35), { outline: !1, cast: !1 })));
  const b = new R0();
  (b.position.set(0, Ct, 0), L.add(b), (r.anchors.staffTip = b));
  const w = [];
  for (const [M, E, Z] of m
    ? [
        [-0.1, 0.02, 0],
        [0.1, -0.02, 1],
        [0, 0.05, 2],
      ]
    : []) {
    const A = t0(new W());
    (A.position.set(M, Ct - 0.1 + (Z === 2 ? -0.03 : 0), E),
      L.add(A),
      w.push(A),
      A.add(i(b0(0.005, 0.005, 0.12, 4), i0(2763298), { outline: !1, cast: !1, pos: [0, -0.06, 0] })),
      Z === 0
        ? A.add(i(C0(0.016, 0.06, 6), h.t(s), { pos: [0, -0.15, 0] }))
        : Z === 1
          ? A.add(i(k(0.028, 10, 8), h.t(d), { pos: [0, -0.14, 0] }))
          : (A.add(i(k(0.032, 10, 8), h.t(s), { pos: [0, -0.145, 0] })),
            m === 2 &&
              A.add(
                i(
                  y('charmSkullEyes', () =>
                    H([
                      g(k(0.008, 5, 4), [-0.011, -0.142, 0.027]),
                      g(k(0.008, 5, 4), [0.011, -0.142, 0.027]),
                    ]),
                  ),
                  i0(922124),
                  { outline: !1 },
                ),
              )));
  }
  return (
    r.sec.push((M) => {
      const E = M.time + M.seed,
        Z = M.run;
      x.scale.setScalar(1 + 0.12 * Math.sin(E * 3.1) + 0.05 * Math.sin(E * 7.7));
      for (let A = 0; A < w.length; A++) {
        const G = w[A];
        ((G.rotation.x = Math.sin(E * 2.4 + A * 1.7) * 0.18 + Z * 0.4),
          (G.rotation.z = Math.sin(E * 1.9 + A) * 0.15));
      }
      ((X.rotation.x = -0.05 - Z * 0.35 + Math.sin(E * 1.7) * 0.05),
        (p.rotation.x = -0.02 - Z * 0.25 + Math.sin(E * 1.7 - 0.8) * 0.08));
    }),
    Z0(r, {
      style: 'hex',
      radius: 0.45,
      holdR: !0,
      holdL: !0,
      runHz: 1.25,
      stride: 0.22,
      lean: 0.45,
      bob: 0.25,
      rest: Y({
        SRX: -0.35,
        ERX: -0.85,
        SRZ: 0.3,
        WR: 0,
        SLX: -0.35,
        ELX: -1.15,
        SLZ: 0.22,
        TX: 0.08,
        HX: -0.05,
      }),
      opts: t,
      key: 'shaman',
    })
  );
}
function I1(t) {
  const e = H(t.map(([n, o, a, s]) => K(n, o, a, s, 5)));
  return (e.computeVertexNormals(), e);
}
function ns(t = {}) {
  F0(t);
  const e = !!t.passScale,
    n = 2.05,
    o = 13822203,
    a = 9428223,
    s = No({
      pass: e,
      FUR: e ? 11650520 : 15003384,
      BACK: e ? 4215919 : 7314628,
      BELLY: e ? 15395295 : 16777215,
      DARK: 2240585,
      EAR: 10467542,
      MOUTH: 5906480,
      PUPIL: 726320,
      BROW: 2964824,
      browR: 0.02,
      irisMat: $0(0.45, 1.5, 3.4),
      scale: n,
    }),
    { M: d, rig: u, head: c, neck: r } = s,
    h = s.jawG,
    [l, R, S] = s.WABC;
  (e ||
    u.add(
      i(
        y('kingRuff', () => {
          const f = [];
          for (let X = 0; X < 17; X++) {
            const p = -B * 0.88 + (X / 16) * B * 1.76,
              L = Math.sin(p),
              x = Math.cos(p);
            f.push(
              K(
                [L * 0.2, 0.12 + x * 0.19, 0.25 - Math.abs(L) * 0.05],
                [L * 0.9, x * 0.7 + 0.15, -0.6],
                0.17 + (X % 2) * 0.06,
                0.1,
                7,
              ),
            );
          }
          return (f.push(g(k(0.27, 16, 12), [0, 0.12, 0.25], null, [1, 1, 0.75])), H(f));
        }),
        d.t(o),
        { outline: N },
      ),
    ),
    e ||
      c.add(
        i(
          y('kingCrest', () =>
            H([
              K([0, 0.2, -0.12], [0, 0.4, -1], 0.24, 0.08, 7),
              K([-0.12, 0.17, -0.12], [-0.4, 0.35, -1], 0.2, 0.07, 7),
              K([0.12, 0.17, -0.12], [0.4, 0.35, -1], 0.2, 0.07, 7),
              K([-0.2, 0.05, -0.1], [-0.6, 0.1, -1], 0.2, 0.07, 7),
              K([0.2, 0.05, -0.1], [0.6, 0.1, -1], 0.2, 0.07, 7),
            ]),
          ),
          d.t(o),
          { outline: N },
        ),
      ),
    e ||
      u.add(
        i(
          y('kingShards', () => {
            const f = [];
            return (
              [0.12, 0, -0.12, -0.24, -0.35, -0.44].forEach((p, L) => {
                const x = 0.02 + 0.276 * Math.sqrt(Math.max(0, 1 - ((p + 0.06) / 0.435) ** 2)),
                  b = 0.26 - L * 0.025;
                if ((f.push([[0, x - 0.04, p], [0, 1, -0.35], b, 0.055 - L * 0.004]), L % 2 === 0))
                  for (const w of [-1, 1])
                    f.push([[w * 0.09, x - 0.06, p - 0.03], [w * 0.5, 1, -0.3], b * 0.6, 0.04]);
              }),
              I1(f)
            );
          }),
          d.t(a),
          { outline: N },
        ),
      ),
    c.add(
      i(
        y('kingFangs', () =>
          H([
            K([-0.065, -0.1, 0.31], [0.05, -1, 0.15], 0.11, 0.022, 6),
            K([0.065, -0.1, 0.31], [-0.05, -1, 0.15], 0.11, 0.022, 6),
          ]),
        ),
        d.t(16186367),
        { outline: N },
      ),
    ),
    h.add(
      i(
        y('kingFangsLo', () =>
          H([
            K([-0.05, 0, 0.2], [0, 1, 0.1], 0.07, 0.016, 5),
            K([0.05, 0, 0.2], [0, 1, 0.1], 0.07, 0.016, 5),
          ]),
        ),
        d.t(16186367),
        { outline: !1 },
      ),
    ));
  for (const [f, X, p, L] of [
    [0.11, 0.1, -0.9, 0.12],
    [0.15, 0.06, -0.9, 0.14],
    [0.19, 0.03, -0.9, 0.1],
    [-0.2, -0.06, 0.6, 0.08],
  ]) {
    const x = new W();
    (q0(x, f, X, 0.006, p, l, R, S),
      c.add(x),
      x.add(i(C0(0.009, L, 4), i0(8009284), { outline: !1, rot: [0, 0, B / 2] })));
  }
  return (
    e ||
      c.add(
        i(
          y('kingCrown', () =>
            I1([
              [[0, 0.22, 0.02], [0, 1, 0.25], 0.16, 0.04],
              [[-0.07, 0.2, 0.04], [-0.35, 1, 0.3], 0.12, 0.032],
              [[0.07, 0.2, 0.04], [0.35, 1, 0.3], 0.12, 0.032],
            ]),
          ),
          d.t(a),
          { outline: N },
        ),
      ),
    s.tailWag.scale.setScalar(1.2),
    s.eyes.forEach((f) => f.scale.set(1, 1, 1)),
    mn(Te, s, {
      wolf: !0,
      king: !0,
      radius: 0.95,
      pelvisY: s.RIGY,
      runHz: 1.6,
      deadLift: 0.3,
      opts: t,
      key: 'wolfKing',
    })
  );
}
function l1(t, e) {
  const n = In(),
    o = new W(),
    a = new W();
  (a.scale.setScalar(t), o.add(a));
  const s = new W();
  a.add(s);
  const d = new W();
  s.add(d);
  const u = new W();
  return (
    (u.position.y = e),
    d.add(u),
    { M: n, root: o, inner: a, deadPivot: s, spinG: d, rig: u, sec: [], anchors: {}, joints: [] }
  );
}
function c1(t, e) {
  const [n, o, a] = e.abc,
    s = [],
    d = e.irisMat || i0(e.iris),
    u = e.w,
    c = e.h;
  for (const r of [-1, 1]) {
    const h = new W();
    if (
      (q0(h, r * e.x, e.y, e.lift ?? -0.004, r * (e.roll || 0), n, o, a),
      m === 2
        ? (h.add(i(k(1, 14, 10), i0(e.pupil), { outline: !1, scale: [u, c, 0.03] })),
          h.add(
            i(k(1, 14, 10), d, {
              outline: !1,
              pos: [0, -c * 0.22, 0.012],
              scale: [u * 0.78, c * 0.66, 0.022],
            }),
          ),
          h.add(
            i(k(1, 10, 8), i0(16777215), {
              outline: !1,
              pos: [-u * 0.3, c * 0.4, 0.03],
              scale: [u * 0.36, c * 0.32, 0.01],
            }),
          ))
        : (h.add(i(B0(1, 16), i0(e.pupil), { outline: !1, pos: [0, 0, 0.022], scale: [u, c, 1] })),
          h.add(i(B0(1, 12), d, { outline: !1, pos: [0, -c * 0.22, 0.025], scale: [u * 0.78, c * 0.66, 1] })),
          h.add(
            i(B0(1, 10), i0(16777215), {
              outline: !1,
              pos: [-u * 0.3, c * 0.4, 0.028],
              scale: [u * 0.36, c * 0.32, 1],
            }),
          )),
      t.add(h),
      s.push(h),
      e.brow)
    ) {
      const l = e.brow,
        R = new W();
      (q0(R, r * (l.x ?? e.x), l.y, l.lift ?? 0.005, r * l.angle, n, o, a),
        m === 2
          ? R.add(i(C0(l.r, l.len, 5), i0(l.color), { outline: !1, rot: [0, 0, B / 2] }))
          : R.add(i(ht(l.len + 2 * l.r, 2.2 * l.r), i0(l.color), { outline: !1, pos: [0, 0, 0.016] })),
        t.add(R));
    }
  }
  return s;
}
function ve(t, e, n = 0.014) {
  return y(`feather|${t}|${e}|${n}`, () => {
    const o = new Xe();
    (o.moveTo(0, -e * 0.3),
      o.lineTo(t * 0.55, -e * 0.5),
      o.lineTo(t, 0),
      o.lineTo(t * 0.62, e * 0.5),
      o.lineTo(0, e * 0.3),
      o.lineTo(0, -e * 0.3));
    const a = new Re(o, { depth: n, bevelEnabled: !1 });
    return (a.deleteAttribute('uv'), a.translate(0, 0, -n / 2), a.rotateX(-B / 2), a);
  });
}
function Ye(t, e, n, o = 8) {
  const a = [],
    s = t.length - 1;
  for (let c = 0; c < s - 1; c++) {
    const r = e + (n - e) * (c / s),
      h = e + (n - e) * ((c + 1) / s);
    (a.push(S0(t[c], t[c + 1], r, o, h)), m > 0 && a.push(g(k(h, o, Math.max(3, o >> 1)), t[c + 1])));
  }
  const d = t[s - 1],
    u = t[s];
  return (
    a.push(
      K(
        d,
        [u[0] - d[0], u[1] - d[1], u[2] - d[2]],
        Math.hypot(u[0] - d[0], u[1] - d[1], u[2] - d[2]),
        e + (n - e) * ((s - 1) / s),
        o,
      ),
    ),
    a
  );
}
function P1(t, e, n) {
  return y(`gear|${t}|${e}|${n}`, () => {
    const o = [g(new l0(t, t, e, m ? n : 6), null, [B / 2, 0, 0])];
    if (m > 0)
      for (let a = 0; a < n; a++) {
        const s = (a / n) * r0;
        o.push(g(new xn(t * 0.32, t * 0.3, e * 0.9), [Math.cos(s) * t, Math.sin(s) * t, 0], [0, 0, s]));
      }
    return (m === 2 && o.push(g(new l0(t * 0.32, t * 0.32, e * 1.6, 8), null, [B / 2, 0, 0])), H(o));
  });
}
function ai(t, e, n, o = 0) {
  const a = new W();
  return (a.position.set(n[0], n[1], n[2]), e.add(a), we({ M: t.M, torso: a, tw: 0, sec: t.sec }, o), a);
}
const N5 = (t) => [t, t],
  ii = Y({
    BX: 0.12,
    BY: -0.09,
    BF: -0.14,
    HX: 0.55,
    HY: 0,
    ERX: 0.1,
    SRX: 0.3,
    SLX: 0.3,
    LRX: -0.3,
    LLX: -0.3,
    X1: 0.1,
  }),
  ri = Y({
    BX: -0.24,
    BY: 0.07,
    BF: 0.42,
    HX: -0.7,
    HY: 0,
    ERX: 0.5,
    SRX: -0.85,
    SLX: -0.7,
    LRX: 0.7,
    LLX: 0.6,
    X1: 0.7,
  }),
  li = Y({ HY: 0.6, HX: 0.4, HZ: -0.25, BYAW: 0.28, BY: -0.06, BF: -0.06, SRX: 0.2, SLX: 0.25, ERX: 0.1 }),
  ci = Y({
    HY: -0.65,
    HX: -0.45,
    HZ: 0.35,
    BYAW: -0.28,
    BF: 0.3,
    BY: 0.03,
    ERX: 0.45,
    SRX: -0.5,
    SLX: -0.3,
    LRX: 0.4,
    LLX: 0.4,
  }),
  di = {
    rest: Y({ HX: 0.12 }),
    amp: 0.85,
    bob: 1.3,
    pitch: 1.2,
    runPose: Y({ HX: 0.3 }),
    atk: [ii, ri],
    atk2: [li, ci],
    cast: Y({ HX: 0.42, BX: 0.06, BY: -0.04, SRX: -0.3, ERX: 0.25, X1: 0.7 }),
    castUp: [
      Y({
        BX: -0.6,
        BY: 0.15,
        BF: -0.12,
        HX: -0.45,
        SRX: -1.15,
        SLX: -0.95,
        LRX: -0.55,
        LLX: -0.55,
        ERX: 0.45,
        X1: 0.7,
      }),
      Y({
        BX: 0.24,
        BY: -0.1,
        BF: 0.18,
        HX: 0.45,
        SRX: -0.3,
        SLX: -0.25,
        LRX: 0.3,
        LLX: 0.3,
        ERX: 0.2,
        X1: 0.2,
      }),
    ],
    spin: e1,
    hit: n1,
    dead: o1,
    dash: Y({ BX: 0.12, BY: -0.04, BF: 0.14, HX: 0.62, HY: 0, HZ: 0, ERX: 0.05, X1: 0.95 }),
    act(t, e, n) {
      if (t.act === 'dash') {
        const o = j(0, 0.12, n) * (1 - j(0.85, 1, n)),
          a = t.time * r0 * 3.4;
        ((e[V0] += (Math.sin(a) * 1.05 - e[V0]) * o),
          (e[rt] += (Math.sin(a + 0.5) * 1.05 - e[rt]) * o),
          (e[Qt] += (Math.sin(a + B) * 1 - e[Qt]) * o),
          (e[te] += (Math.sin(a + B + 0.5) * 1 - e[te]) * o),
          (e[Yt] += Math.max(0, -Math.cos(a + 0.3)) * 0.08 * o),
          (e[Et] += Math.cos(a) * 0.1 * o));
      } else if (t.act === 'cast') {
        const o = j(0, 0.15, n) * (1 - j(0.9, 1, n));
        e[V0] += (-0.15 - 0.75 * Math.max(0, Math.sin(n * r0 * 3.5)) - e[V0]) * o;
      }
    },
  };
function os(t = {}) {
  F0(t);
  const e = !!t.elite,
    n = e ? Ht : 1,
    o = 8213301,
    a = 5781540,
    s = 2891028,
    d = 12754026,
    u = 13867654,
    c = 16051156,
    r = 2365458,
    h = 0.37,
    l = l1(1.32 * n, h),
    { M: R, rig: S } = l;
  (S.add(i(k(0.34, 22, 16), R.t(o), { outline: M0, pos: [0, 0.04, -0.07], scale: [1, 0.92, 1.38] })),
    S.add(
      i(lt(0.346, 22, 8, 0, r0, B * 0.6, B * 0.4, 8, 2, 12, 4), R.t(d), {
        outline: !1,
        pos: [0, 0.04, -0.07],
        scale: [1, 0.92, 1.38],
      }),
    ),
    S.add(i(k(0.27, 18, 12), R.t(a), { outline: N, pos: [0, 0.17, 0.15], scale: [0.95, 0.85, 1] })),
    S.add(
      i(
        y('boarBristles', () => {
          const F = [
              [0.34, 0.36],
              [0.24, 0.42],
              [0.13, 0.43],
              [0.02, 0.41],
              [-0.1, 0.38],
              [-0.22, 0.34],
              [-0.33, 0.28],
              [-0.43, 0.2],
            ],
            D = [];
          return (
            F.forEach(([$, o0], U) => {
              if (
                !(m === 0 && U % 2) &&
                (D.push(
                  K(
                    [0, o0 - 0.06, $],
                    [0, 1, -0.55],
                    0.2 - U * 0.012 + (m === 0 ? 0.03 : 0),
                    m === 0 ? 0.085 : 0.06,
                    5,
                  ),
                ),
                m > 0 && U < 6)
              )
                for (const v of [-1, 1])
                  D.push(K([v * 0.09, o0 - 0.08, $ - 0.04], [v * 0.6, 1, -0.5], 0.13, 0.045, 5));
            }),
            H(D)
          );
        }),
        R.t(s),
        { outline: N },
      ),
    ),
    m > 0 &&
      S.add(
        i(
          y('boarClods', () =>
            H(
              [
                [0.3, -0.06, -0.2, 0.07],
                [-0.31, -0.02, 0.05, 0.06],
                [0.24, -0.14, 0.18, 0.05],
                [-0.26, -0.13, -0.3, 0.065],
              ].map(([F, D, $, o0]) => g(h0(o0, 6, 2), [F, D, $], [0.3, F, 0], [1, 0.6, 1.2])),
            ),
          ),
          R.t(d),
        ),
      ));
  const f = (F, D, $) => {
    const o0 = new W();
    return (
      o0.position.set(F, $ ? -0.06 : -0.1, D),
      S.add(o0),
      $ && o0.add(i(k(0.15, 12, 10), R.t(o), { scale: [0.8, 1, 1.05] })),
      o0.add(i(C0(0.085, 0.1), R.t(o), { pos: [0, $ ? -0.15 : -0.12, 0] })),
      o0.add(i(b0(0.092, 0.098, 0.09, 10), R.t(d), { pos: [0, $ ? -0.23 : -0.19, 0] })),
      o0.add(i(b0(0.07, 0.08, 0.07, 8), R.t(r), { pos: [0, $ ? -0.275 : -0.235, 0.01] })),
      o0
    );
  };
  ((l.legFR = f(-0.18, 0.22, !1)),
    (l.legFL = f(0.18, 0.22, !1)),
    (l.legBR = f(-0.18, -0.36, !0)),
    (l.legBL = f(0.18, -0.36, !0)));
  const X = new W();
  (X.position.set(0, 0.12, -0.52), S.add(X), (l.tail = X));
  const p = t0(new W());
  (X.add(p),
    p.add(
      i(
        y('boarTail', () =>
          H([
            S0([0, 0, 0], [0, -0.05, -0.12], 0.022, 5, 0.018),
            K([0, -0.05, -0.11], [0, -0.6, -1], 0.1, 0.045, 5),
          ]),
        ),
        R.t(s),
      ),
    ));
  const L = new W();
  (L.position.set(0, 0.1, 0.34), S.add(L), (l.neck = L));
  const x = new W();
  (x.position.set(0, -0.02, 0.1), L.add(x), (l.head = x), (l.headTop = x));
  const b = 0.25,
    w = 0.25 * 0.95,
    M = 0.25 * 1.08;
  (x.add(i(k(0.25, 22, 16), R.t(o), { outline: M0, scale: [1, 0.95, 1.08] })),
    x.add(
      i(
        y('boarJowls', () =>
          H([
            g(k(0.13, 12, 8), [-0.16, -0.09, 0.05], null, [0.8, 0.9, 1.1]),
            g(k(0.13, 12, 8), [0.16, -0.09, 0.05], null, [0.8, 0.9, 1.1]),
            S0([0, -0.04, 0.12], [0, -0.09, 0.4], 0.135, 12, 0.105),
          ]),
        ),
        R.t(o),
      ),
    ),
    x.add(i(b0(0.108, 0.108, 0.05, 14), R.t(u), { pos: [0, -0.095, 0.415], rot: [B / 2 - 0.18, 0, 0] })),
    x.add(
      i(
        y('boarNostrils', () =>
          H([
            g(k(0.022, 8, 6), [-0.04, -0.09, 0.44], null, [1, 1.3, 0.6]),
            g(k(0.022, 8, 6), [0.04, -0.09, 0.44], null, [1, 1.3, 0.6]),
          ]),
        ),
        i0(3807768),
        { outline: !1 },
      ),
    ));
  const E = (F) => [
    [F * 0.085, -0.15, 0.3],
    [F * 0.14, -0.13, 0.37],
    [F * 0.19, -0.03, 0.4],
    [F * 0.2, 0.08, 0.35],
  ];
  (x.add(
    i(
      y('boarTusks', () => H([...Ye(E(-1), 0.034, 0.01, 7), ...Ye(E(1), 0.034, 0.01, 7)])),
      R.t(c),
      { outline: N },
    ),
  ),
    e &&
      x.add(
        i(
          y('boarTuskCaps', () =>
            H([
              K([-0.192, 0, 0.39], [-0.1, 1, -0.4], 0.1, 0.03, 6),
              K([0.192, 0, 0.39], [0.1, 1, -0.4], 0.1, 0.03, 6),
            ]),
          ),
          R.t(I0),
        ),
      ));
  const Z = new W();
  (Z.position.set(0, -0.13, 0.12),
    x.add(Z),
    (l.jaw = Z),
    Z.add(i(k(0.1, 12, 8), R.t(a), { pos: [0, -0.02, 0.14], scale: [0.85, 0.4, 1.35] })),
    m > 0 &&
      x.add(i(k(0.07, 10, 8), R.t(6957606), { outline: !1, pos: [0, -0.15, 0.25], scale: [1, 0.45, 1.3] })));
  for (const F of [-1, 1]) {
    const D = t0(new W());
    (D.position.set(F * 0.16, 0.16, -0.03),
      D.rotation.set(-0.3, 0, -F * 0.75),
      x.add(D),
      D.add(i(Xt(0.08, 0.2, 7), R.t(a), { pos: [0, 0.09, 0], scale: [1, 1, 0.5] })),
      m > 0 &&
        D.add(i(Xt(0.045, 0.12, 5), R.t(u), { outline: !1, pos: [0, 0.07, 0.025], scale: [1, 1, 0.35] })),
      l.sec.push(($) => {
        D.rotation.z = -F * (0.75 + Math.max(0, Math.sin(($.time + $.seed) * 1.1 + F * 2) - 0.9) * 4);
      }));
  }
  (m > 0 &&
    x.add(
      i(
        y('boarForelock', () =>
          H([
            K([0, 0.18, 0.08], [0, 0.7, 1], 0.16, 0.06, 5),
            K([-0.06, 0.17, 0.06], [-0.4, 0.8, 0.8], 0.13, 0.05, 5),
            K([0.06, 0.17, 0.06], [0.4, 0.8, 0.8], 0.13, 0.05, 5),
          ]),
        ),
        R.t(s),
      ),
    ),
    (l.eyes = c1(x, {
      abc: [b, w, M],
      x: 0.12,
      y: 0.03,
      w: 0.045,
      h: 0.052,
      pupil: 1707016,
      iris: 16738842,
      roll: 0.25,
      brow: { y: 0.11, x: 0.11, r: 0.02, len: 0.085, angle: 0.55, color: s },
    })));
  const A = new R0();
  (A.position.set(0, -0.1, 0.46), x.add(A));
  const G = new R0();
  return (
    G.position.set(0, 0.05, 0.3),
    S.add(G),
    (l.anchors = { handR: A, handL: A, mouth: A, head: x, chest: G }),
    e &&
      (x.add(
        i(
          y('boarBrowPlate', () => g(k(0.16, 14, 8), [0, 0.12, 0.17], [0.6, 0, 0], [1.1, 0.5, 0.9])),
          R.t(I0),
          { outline: N },
        ),
      ),
      L.add(
        i(c0(0.2, 0.05, 6, 20, 10), R.t(13116203), {
          pos: [0, 0, -0.02],
          rot: [B / 2 - 0.4, 0, 0],
          scale: [1.15, 1.2, 1],
        }),
      ),
      L.add(
        i(c0(0.21, 0.018, 5, 20, 10), R.t(I0), {
          pos: [0, 0.04, 0],
          rot: [B / 2 - 0.4, 0, 0],
          scale: [1.15, 1.2, 1],
        }),
      ),
      ai(l, S, [0, 0.12, -0.22], -0.05)),
    l.sec.push((F) => {
      const D = F.time + F.seed;
      p.rotation.y = Math.sin(D * (F.run > 0.5 ? 11 : 4)) * 0.45;
    }),
    Z0(l, {
      wolf: !0,
      quad: di,
      radius: 0.6 * n,
      pelvisY: h,
      runHz: 2.5,
      deadLift: 0.34,
      opts: t,
      key: e ? 'boarE' : 'boar',
    })
  );
}
const ui = {
  rest: Y({ BY: -0.01, HX: -0.04 }),
  amp: 1.05,
  bob: 0.7,
  pitch: 0.8,
  runPose: Y({ HX: 0.16, BY: -0.05 }),
  atk: [
    Y({
      BX: 0.1,
      BY: -0.11,
      BF: -0.16,
      HX: 0.18,
      ERX: 0.2,
      SRX: 0.45,
      SLX: 0.4,
      LRX: -0.45,
      LLX: -0.4,
      X1: 0.2,
    }),
    Y({
      BX: -0.12,
      BY: 0.06,
      BF: 0.52,
      HX: 0.28,
      ERX: 0.9,
      SRX: -1.05,
      SLX: -0.95,
      LRX: 0.9,
      LLX: 0.8,
      X1: 0.6,
    }),
  ],
  atk2: [
    Y({
      BX: 0.08,
      BY: -0.1,
      BF: -0.12,
      HX: 0.15,
      HY: 0.55,
      ERX: 0.2,
      SRX: 0.4,
      SLX: 0.3,
      LRX: -0.4,
      LLX: -0.35,
      X1: 0.2,
    }),
    Y({
      BX: -0.08,
      BY: 0.04,
      BF: 0.42,
      HX: 0.25,
      HY: -0.45,
      HZ: 0.2,
      ERX: 0.9,
      SRX: -0.9,
      SLX: -0.8,
      LRX: 0.8,
      LLX: 0.7,
      X1: 0.6,
    }),
  ],
  cast: Y({
    BX: -0.12,
    BY: 0.01,
    HX: -0.2,
    ERX: 0.85,
    X1: 0.9,
    SRX: -0.15,
    SLX: -0.15,
    LRX: -0.3,
    LLX: -0.3,
  }),
  castUp: [po, ho],
  spin: e1,
  hit: n1,
  dead: o1,
  dash: Y({
    BX: 0.04,
    BY: -0.08,
    BF: 0.22,
    HX: 0.22,
    SRX: -1.25,
    SLX: -1.15,
    LRX: 1.15,
    LLX: 1.05,
    X1: 0,
    ERX: 0.1,
  }),
  act(t, e, n) {
    (t.act === 'attack' || t.act === 'attack2') && (e[ct] *= 1 - j(0.44, 0.52, n) * 0.9);
  },
};
function ss(t = {}) {
  F0(t);
  const e = !!t.elite,
    n = e ? Ht : 1,
    o = 13193770,
    a = 15698490,
    s = 16181462,
    d = 2892320,
    u = 1840146,
    c = 0.4,
    r = l1(1 * n, c),
    { M: h, rig: l } = r;
  (l.add(i(k(0.26, 22, 16), h.t(o), { outline: M0, pos: [0, 0.03, -0.08], scale: [0.84, 0.84, 1.6] })),
    l.add(
      i(lt(0.268, 20, 8, 0, r0, 0, B * 0.3, 8, 2, 12, 3), h.t(a), {
        outline: !1,
        pos: [0, 0.04, -0.1],
        scale: [0.84, 0.84, 1.55],
      }),
    ),
    l.add(i(k(0.2, 16, 12), h.t(s), { outline: N, pos: [0, -0.01, 0.22], scale: [0.95, 1.05, 0.85] })));
  const R = m === 0 ? i0(16761690) : $0(3.2, 1.3, 0.3);
  l.add(
    i(
      y('foxEmbers', () =>
        H(
          [
            [0.06, 0.23, 0.06],
            [-0.05, 0.24, -0.08],
            [0.04, 0.23, -0.22],
            [-0.06, 0.21, -0.34],
            [0, 0.19, -0.44],
          ]
            .slice(0, m ? 5 : 3)
            .map(([U, v, C]) => g(h0(0.026, 4, 1), [U, v, C], [0, 0.5, 0], [1, 0.5, 1.6])),
        ),
      ),
      R,
      { outline: !1, cast: !1 },
    ),
  );
  const S = (U, v, C) => {
    const O = new W();
    return (
      O.position.set(U, C ? -0.02 : -0.06, v),
      l.add(O),
      C && O.add(i(k(0.12, 12, 10), h.t(o), { scale: [0.75, 1, 1.05] })),
      O.add(i(C0(0.056, 0.12), h.t(o), { pos: [0, C ? -0.1 : -0.08, 0] })),
      O.add(i(C0(0.05, 0.1), h.t(d), { pos: [0, C ? -0.24 : -0.21, 0] })),
      O.add(i(k(0.065, 10, 8), h.t(d), { pos: [0, C ? -0.33 : -0.3, 0.03], scale: [1, 0.6, 1.25] })),
      O
    );
  };
  ((r.legFR = S(-0.13, 0.2, !1)),
    (r.legFL = S(0.13, 0.2, !1)),
    (r.legBR = S(-0.13, -0.36, !0)),
    (r.legBL = S(0.13, -0.36, !0)));
  const f = new W();
  (f.position.set(0, 0.12, -0.45), l.add(f), (r.tail = f));
  const X = t0(new W());
  (f.add(X), X.add(i(k(0.11, 14, 10), h.t(o), { pos: [0, 0, -0.14], scale: [1, 1, 1.6] })));
  const p = t0(new W());
  (p.position.set(0, 0, -0.28),
    (p.rotation.x = 0.45),
    X.add(p),
    p.add(i(k(0.17, 16, 12), h.t(o), { outline: M0, pos: [0, 0, -0.18], scale: [1, 0.95, 1.45] })),
    p.add(
      i(lt(0.174, 16, 6, 0, r0, 0, B * 0.35, 8, 2, 10, 3), h.t(a), {
        outline: !1,
        pos: [0, 0.01, -0.2],
        rot: [-0.5, 0, 0],
        scale: [1, 0.95, 1.45],
      }),
    ));
  const L = t0(new W());
  (L.position.set(0, 0, -0.38),
    (L.rotation.x = 0.5),
    p.add(L),
    L.add(i(k(0.13, 14, 10), h.t(16757575), { outline: N, pos: [0, 0, -0.08], scale: [1, 0.95, 1.3] })));
  const x = t0(new W());
  (x.position.set(0, 0.02, -0.14), L.add(x));
  const b = m === 0 ? i0(16742942) : $0(1.45, 0.36, 0.04),
    w = m === 0 ? i0(16765530) : $0(2, 1.15, 0.16);
  (x.add(
    i(
      y('foxFlameO', () =>
        H([
          K([0, 0, 0], [0, 0.8, -1], 0.42, 0.13, 7),
          K([0.07, -0.02, 0.02], [0.5, 0.6, -1], 0.27, 0.08, 5),
          K([-0.07, -0.02, 0.02], [-0.5, 0.7, -1], 0.29, 0.08, 5),
          ...(m ? [K([0, 0.05, 0.03], [0, 1, -0.3], 0.26, 0.07, 5)] : []),
        ]),
      ),
      b,
      { outline: !1, cast: !1 },
    ),
  ),
    x.add(
      i(
        y('foxFlameI', () => H([K([0, 0.01, 0.03], [0, 0.8, -1], 0.26, 0.075, 6)])),
        w,
        { outline: !1, cast: !1 },
      ),
    ));
  const M = new R0();
  if ((M.position.set(0, 0.12, -0.2), x.add(M), t.passScale)) {
    const U = (v, C, O, I, e0) => {
      const q = y(C, () =>
        H(
          [-1, 0, 1].map((z) =>
            Wt(
              [
                [0, 0, 0.02],
                [0.11 * z, 0.09, I * 0.36],
                [0.13 * z, 0.14, I * 0.66],
                [0.2 * z, 0.22 + 0.04 * z, I],
              ],
              e0,
              0.15,
            ),
          ),
        ),
      );
      v.add(Gt(u0(i(q, h.t(O), { outline: !1 }), 0.51), 'fur', 4, 0.67));
    };
    (U(l, 'foxRuff', 14578998, -0.59, 0.23),
      U(p, 'foxBrush', 13391652, -0.46, 0.205),
      U(L, 'foxSnow', 16768424, -0.45, 0.18));
  }
  const E = new W();
  (E.position.set(0, 0.17, 0.3), l.add(E), (r.neck = E));
  const Z = new W();
  (Z.position.set(0, 0.1, 0.06), E.add(Z), (r.head = Z), (r.headTop = Z));
  const A = 0.24 * 1.05,
    G = 0.24 * 0.88,
    F = 0.24 * 0.95;
  (Z.add(i(k(0.24, 24, 16), h.t(o), { outline: M0, scale: [1.05, 0.88, 0.95] })),
    Z.add(
      i(
        y('foxCheeks', () =>
          H([
            K([-0.17, -0.08, 0.04], [-1, -0.35, -0.15], 0.17, 0.09, 6),
            K([0.17, -0.08, 0.04], [1, -0.35, -0.15], 0.17, 0.09, 6),
            g(k(0.12, 12, 8), [0, -0.1, 0.12], null, [1.2, 0.7, 1]),
            K([0, -0.115, 0.15], [0, -0.1, 1], 0.24, 0.07, 8),
          ]),
        ),
        h.t(s),
        { outline: N },
      ),
    ),
    Z.add(
      i(
        y('foxSnout', () => K([0, -0.05, 0.13], [0, -0.16, 1], 0.28, 0.085, 9)),
        h.t(o),
      ),
    ),
    Z.add(i(k(0.032, 10, 8), h.t(u), { pos: [0, -0.085, 0.41], scale: [1.2, 0.9, 1] })));
  const D = new W();
  (D.position.set(0, -0.12, 0.13),
    Z.add(D),
    (r.jaw = D),
    D.add(i(k(0.07, 10, 8), h.t(s), { pos: [0, -0.01, 0.13], scale: [0.7, 0.35, 1.7] })),
    m > 0 &&
      D.add(
        i(
          y('foxFangs', () =>
            H([
              K([-0.025, 0, 0.2], [0, 1, 0.1], 0.04, 0.011, 4),
              K([0.025, 0, 0.2], [0, 1, 0.1], 0.04, 0.011, 4),
            ]),
          ),
          h.t(16777215),
          { outline: !1 },
        ),
      ),
    m > 0 &&
      Z.add(i(k(0.05, 10, 8), h.t(7219754), { outline: !1, pos: [0, -0.12, 0.24], scale: [0.9, 0.4, 1.5] })));
  for (const U of [-1, 1]) {
    const v = t0(new W());
    (v.position.set(U * 0.14, 0.15, -0.03),
      v.rotation.set(-0.1, 0, -U * 0.28),
      Z.add(v),
      v.add(i(Xt(0.1, 0.3, 8), h.t(o), { pos: [0, 0.13, 0], scale: [1, 1, 0.55] })),
      v.add(i(Xt(0.052, 0.11, 6), h.t(u), { outline: !1, pos: [0, 0.235, -0.006], scale: [1, 1, 0.6] })),
      m > 0 &&
        v.add(i(Xt(0.055, 0.17, 6), h.t(s), { outline: !1, pos: [0, 0.1, 0.03], scale: [1, 1, 0.35] })),
      r.sec.push((C) => {
        v.rotation.z = -U * (0.28 + Math.max(0, Math.sin((C.time + C.seed) * 0.8 + U * 1.3) - 0.93) * 3);
      }));
  }
  if (
    ((r.eyes = c1(Z, {
      abc: [A, G, F],
      x: 0.12,
      y: 0.02,
      w: 0.06,
      h: 0.048,
      pupil: 1838600,
      iris: 16757802,
      roll: 0.38,
      brow: { y: 0.1, x: 0.115, r: 0.012, len: 0.06, angle: -0.15, color: u },
    })),
    e)
  ) {
    (l.add(
      i(c0(0.15, 0.03, 6, 18, 9), h.t(I0), {
        pos: [0, 0.17, 0.3],
        rot: [B / 2 - 0.5, 0, 0],
        scale: [1, 1.15, 1],
      }),
    ),
      l.add(i(k(0.04, 8, 6), h.t(I0), { pos: [0, 0.07, 0.43] })));
    const U = L0(l, h.t(13116203), [0.05, 0.13, 0.4], 0.07, 0.2, 0.02);
    r.sec.push((v) => {
      ((U.rotation.x = -0.3 - v.run * 0.6 + Math.sin((v.time + v.seed) * 2.4) * 0.1), (U.rotation.z = 0.2));
    });
  }
  const $ = new R0();
  ($.position.set(0, -0.1, 0.42), Z.add($));
  const o0 = new R0();
  return (
    o0.position.set(0, 0, 0.24),
    l.add(o0),
    (r.anchors = { handR: $, handL: $, mouth: $, head: Z, chest: o0, tail: M }),
    r.joints.push(p, L, x),
    r.sec.push((U) => {
      const v = U.time + U.seed,
        C = U.run,
        O = C > 0.5 ? 7 : 2.2,
        I = 0.32 - C * 0.12;
      ((X.rotation.y = Math.sin(v * O) * I),
        (p.rotation.y = Math.sin(v * O - 0.7) * I * 1.1),
        (L.rotation.y = Math.sin(v * O - 1.4) * I * 1.2),
        (p.rotation.x = 0.45 - C * 0.3 + Math.sin(v * 1.7) * 0.06),
        (L.rotation.x = 0.5 - C * 0.25 + Math.sin(v * 1.7 - 0.6) * 0.1),
        x.scale.set(
          1 + 0.12 * Math.sin(v * 17),
          1 + 0.25 * Math.sin(v * 13 + 1) * Math.sin(v * 5.3),
          1 + 0.2 * Math.sin(v * 11),
        ));
    }),
    Z0(r, {
      wolf: !0,
      quad: ui,
      radius: 0.45 * n,
      pelvisY: c,
      runHz: 2.7,
      deadLift: 0.28,
      opts: t,
      key: e ? 'foxE' : 'fox',
    })
  );
}
const ft = {
  atk: [
    Y({
      BY: 0.22,
      BX: -0.45,
      BF: -0.12,
      SRZ: 1.15,
      SLZ: 1.15,
      TZ: 0.4,
      SRY: 0,
      SLY: 0,
      LRX: -0.4,
      LLX: -0.4,
      KR: -0.2,
      KL: -0.2,
      X1: 0.4,
      HX: 0.35,
    }),
    Y({
      BY: -1.05,
      BF: 0.5,
      BX: -0.5,
      SRZ: 0.35,
      SLZ: 0.35,
      SRY: 0.65,
      SLY: 0.65,
      ERX: 0.5,
      ELX: 0.5,
      TZ: -0.2,
      LRX: -1.5,
      LLX: -1.4,
      KR: -0.3,
      KL: -0.3,
      X1: -0.3,
      HX: 0.6,
      WR: 0.4,
    }),
  ],
  atk2: [
    Y({ BX: -0.3, BY: 0.1, BF: -0.12, HX: -0.5, SRZ: 0.9, SLZ: 0.9, TZ: 0.3, WR: 0.55 }),
    Y({ BX: 0.55, BY: -0.3, BF: 0.38, HX: 0.75, SRZ: -0.2, SLZ: -0.2, SRY: 0.3, SLY: 0.3, WR: 0, X1: 0.5 }),
  ],
  cast: Y({
    BX: -0.35,
    HX: -0.3,
    WR: 0.65,
    SRZ: 0.55,
    SLZ: 0.55,
    SRY: -0.15,
    SLY: -0.15,
    TZ: 0.35,
    ERX: 0,
    ELX: 0,
    X1: -0.4,
    LRX: -0.2,
    LLX: -0.2,
    KR: -0.3,
    KL: -0.3,
    BY: 0.1,
  }),
  castUp: [
    Y({
      BY: 0.55,
      BX: -0.5,
      SRZ: 1.3,
      SLZ: 1.3,
      TZ: 0.5,
      SRY: 0,
      SLY: 0,
      HX: 0.25,
      WR: 0.6,
      X1: 0.5,
      ERX: 0,
      ELX: 0,
    }),
    Y({
      BY: -1.3,
      BF: 0.35,
      BX: 0.95,
      SRZ: 0.45,
      SLZ: 0.45,
      SRY: 1.05,
      SLY: 1.05,
      ERX: 0.7,
      ELX: 0.7,
      TZ: 0.2,
      HX: -0.5,
      LRX: 0.6,
      LLX: 0.6,
      WR: 0.4,
    }),
  ],
  spin: Y({ SRZ: 0.05, SLZ: 0.05, TZ: 0, SRY: 0, SLY: 0, ERX: 0, ELX: 0, BX: 0, X1: 0, HX: 0 }),
  hit: Y({ BY: 0.15, BX: -0.45, BF: -0.2, HX: -0.5, SRZ: 1, SLZ: 0.6, TZ: -0.4, BZ: 0.25, X1: 0.6, WR: 0.4 }),
  dash: Y({
    BX: 0.4,
    BY: -0.1,
    SRZ: 0.02,
    SLZ: 0.02,
    SRY: 1.15,
    SLY: 1.15,
    ERX: 0.8,
    ELX: 0.8,
    TZ: -0.05,
    HX: -0.35,
    LRX: 1.4,
    LLX: 1.4,
    KR: 1,
    KL: 1,
    X1: 0,
  }),
  dead: Y({
    BY: 0,
    BX: 0.3,
    BZ: 0,
    BF: 0,
    BYAW: 0,
    HX: 0.9,
    HY: 0.4,
    HZ: 0,
    SRZ: -0.5,
    SLZ: 0.3,
    SRY: 0.7,
    SLY: 0.3,
    ERX: 0.9,
    ELX: 0.5,
    TZ: -0.3,
    SRX: 0,
    SLX: 0,
    LRX: -0.8,
    LLX: -0.4,
    KR: 1.2,
    KL: 1.2,
    X1: 0,
    TY: 0,
    WR: 0.3,
  }),
};
function fi(t, e) {
  e.fill(0);
  const n = t.time + t.seed,
    o = t.run,
    a = Math.max(0, t.time - (t.lastT ?? t.time));
  t.lastT = t.time;
  const s = o * j(0.15, 0.7, Math.sin(n * 0.8 + 1));
  t.wingPh = ((t.wingPh ?? t.seed) + a * r0 * (1.45 + o * 1.35)) % r0;
  const d = t.wingPh,
    u = Math.sin(d),
    c = (0.72 - o * 0.12) * (1 - s * 0.88);
  if (
    ((e[$t] = e[It] = 0.14 + c * u + s * 0.1),
    (e[_t] = -c * 0.55 * Math.sin(d - 0.9)),
    (e[ct] = e[mt] = 0.08 + 0.3 * Math.max(0, Math.cos(d)) * (1 - s)),
    (e[V0] = e[rt] = -0.14 * u * (1 - s)),
    (e[$n] = e[Vn] = 0.06 + o * 0.12),
    (e[Yt] = -0.06 * Math.sin(d - 0.6) * (1 - s) + Math.sin(n * 0.9) * 0.04),
    (e[Et] = -0.14 + o * 0.42),
    (e[Zt] = Math.sin(n * 0.7) * 0.08 * (1 - o) + Math.sin(n * 0.45) * 0.16 * o),
    (e[Pt] = -e[Et] * 0.8 + Math.sin(n * 0.6) * 0.05),
    (e[wt] = Math.sin(n * 0.43) * 0.4 * (1 - o * 0.7)),
    (e[Ut] = -e[Zt] * 0.6),
    (e[Qt] = e[te] = 0.35 + o * 0.95),
    (e[fe] = e[he] = 0.55 + o * 0.4),
    (e[Ee] = 0.08 - e[Et] * 0.35 + 0.05 * u),
    (e[zt] = -e[Zt] * 0.5),
    t.act)
  ) {
    const r = t.actT / t.actDur;
    switch (t.act) {
      case 'attack':
      case 'attack2': {
        const h = t.act === 'attack' ? ft.atk : ft.atk2;
        if ((A0(e, h[0], h[1], j(0.3, 0.42, r), j(0, 0.1, r) * (1 - j(0.62, 1, r))), t.act === 'attack')) {
          const l = j(0.42, 0.5, r);
          ((e[fe] += 1.4 * l), (e[he] += 1.4 * l));
        }
        break;
      }
      case 'cast':
        A0(e, ft.cast, ft.cast, 0, j(0, 0.12, r) * (1 - j(0.93, 1, r)));
        break;
      case 'castUp':
        A0(e, ft.castUp[0], ft.castUp[1], j(0.72, 0.84, r), j(0, 0.15, r) * (1 - j(0.92, 1, r)));
        break;
      case 'spin':
        A0(e, ft.spin, ft.spin, 0, j(0, 0.08, r) * (1 - j(0.92, 1, r)));
        break;
      case 'hit':
        A0(e, ft.hit, ft.hit, 0, r < 0.2 ? j(0, 0.2, r) : 1 - j(0.2, 1, r));
        break;
      case 'dash':
        A0(e, ft.dash, ft.dash, 0, j(0, 0.12, r) * (1 - j(0.85, 1, r)));
        break;
    }
  }
  t.dead && A0(e, ft.dead, ft.dead, 0, 1);
}
function hi(t, e) {
  const n = t.p;
  (n.rig.position.set(0, t.pelvisY + e[Yt], e[Un]),
    n.rig.rotation.set(e[Et], e[ue], e[Zt]),
    n.neck.rotation.set(e[Pt], e[wt], e[Ut]),
    n.wingR.rotation.set(e[V0], -e[$n], -e[$t]),
    n.wingL.rotation.set(e[rt], e[Vn], e[It]),
    n.wristR.rotation.set(0, -e[ct], -e[_t]),
    n.wristL.rotation.set(0, e[mt], e[_t]),
    (n.legR.rotation.x = e[Qt]),
    (n.legL.rotation.x = e[te]),
    (n.footR.rotation.x = e[fe]),
    (n.footL.rotation.x = e[he]),
    n.tailP.rotation.set(e[Ee], e[zt], 0),
    (n.jaw.rotation.x = e[Jn]));
}
function as(t = {}) {
  F0(t);
  const e = !!t.elite,
    n = e ? Ht : 1,
    o = 7108484,
    a = 4410199,
    s = 14672871,
    d = 9081758,
    u = e ? I0 : 13818852,
    c = 15316028,
    r = 2500140,
    h = l1(n, 0),
    { M: l, rig: R } = h;
  (R.add(i(k(0.22, 22, 16), l.t(o), { outline: M0, pos: [0, 0.01, -0.04], scale: [0.95, 0.86, 1.45] })),
    R.add(i(k(0.19, 18, 12), l.t(s), { outline: N, pos: [0, -0.045, 0.08], scale: [0.9, 0.92, 1.1] })),
    m > 0 &&
      R.add(
        i(
          y('hawkBars', () =>
            H(
              [0, 1, 2].map((U) =>
                g(
                  v0(0.15 - U * 0.014, 0.01, 3, 14, 8),
                  [0, -0.08 - U * 0.045, 0.1],
                  [B / 2 + 0.5, 0, 0],
                  [1, 1.1, 1],
                ),
              ),
            ),
          ),
          l.t(d),
          { outline: !1 },
        ),
      ));
  const S = y('hawkWingIn', () => H([g(k(0.1, 16, 10), [0.18, 0, -0.01], null, [1.95, 0.42, 1.15])])),
    f = y('hawkWingSec', () =>
      H(
        [0, 1, 2, 3]
          .slice(0, m ? 4 : 3)
          .map((U) =>
            g(ve(0.32, 0.12), [0.06 + U * (m ? 0.085 : 0.11), -0.012, -0.05], [0, 1.32 - U * 0.12, 0]),
          ),
      ),
    ),
    X = y('hawkWingOut', () => H([g(k(0.08, 14, 8), [0.07, 0, -0.02], null, [1.5, 0.4, 1.05])])),
    p = y('hawkPrimaries', () =>
      H(
        [
          [0.56, -0.02],
          [0.54, 0.17],
          [0.5, 0.36],
          [0.44, 0.55],
          [0.38, 0.74],
        ]
          .slice(0, m ? 5 : 4)
          .map(([U, v], C) =>
            g(
              ve(U, 0.125, 0.016),
              [0.05 + C * 0.012, 0.004 * C, -0.015 - C * 0.012],
              [0, m ? v : v * 1.2, -0.04],
            ),
          ),
      ),
    ),
    L = (U) => {
      const v = new W();
      (v.position.set(U * 0.15, 0.06, 0.03), (v.rotation.order = 'YZX'), R.add(v));
      const C = [U, 1, 1];
      (v.add(i(S, l.t(o), { outline: N, scale: C })), v.add(i(f, l.t(a), { outline: N, scale: C })));
      const O = new W();
      return (
        O.position.set(U * 0.36, 0, 0),
        v.add(O),
        O.add(i(X, l.t(o), { outline: N, scale: C })),
        O.add(i(p, l.t(u), { outline: N, scale: C })),
        [v, O]
      );
    };
  (([h.wingR, h.wristR] = L(-1)), ([h.wingL, h.wristL] = L(1)));
  const x = new W();
  (x.position.set(0, 0, -0.3),
    R.add(x),
    (h.tailP = x),
    x.add(
      i(
        y('hawkTail', () =>
          H(
            [-0.42, -0.21, 0, 0.21, 0.42]
              .slice(m ? 0 : 1, m ? 5 : 4)
              .map((U) => g(ve(0.34, 0.1), [0, 0, 0.02], [0, B / 2 + U, 0])),
          ),
        ),
        l.t(a),
        { outline: N },
      ),
    ),
    x.add(i(ve(0.3, 0.07), l.t(u), { outline: !1, pos: [0, 0.012, 0], rot: [0, B / 2, 0] })));
  const b = (U) => {
    const v = new W();
    (v.position.set(U * 0.08, -0.13, 0.02),
      R.add(v),
      v.add(i(k(0.06, 10, 8), l.t(s), { pos: [0, -0.02, 0], scale: [1, 1.3, 1] })),
      v.add(i(C0(0.022, 0.07, 6), l.t(c), { pos: [0, -0.1, 0] })));
    const C = new W();
    if (
      (C.position.set(0, -0.15, 0),
      v.add(C),
      C.add(
        i(
          y('hawkTalons', () =>
            H([
              K([-0.022, 0, 0], [-0.4, -0.5, 1], 0.09, 0.016, 5),
              K([0.022, 0, 0], [0.4, -0.5, 1], 0.09, 0.016, 5),
              K([0, 0, 0], [0, -0.45, 1], 0.1, 0.017, 5),
              K([0, 0, -0.01], [0, -0.5, -1], 0.07, 0.015, 5),
            ]),
          ),
          l.t(r),
          { outline: N },
        ),
      ),
      e)
    ) {
      const O = L0(v, l.t(13116203), [0, -0.06, -0.03], 0.05, 0.22, 0.016);
      h.sec.push((I) => {
        O.rotation.x = 0.4 + I.run * 0.8 + Math.sin((I.time + I.seed) * 7 + U) * 0.2;
      });
    }
    return [v, C];
  };
  (([h.legR, h.footR] = b(-1)), ([h.legL, h.footL] = b(1)));
  const w = new W();
  (w.position.set(0, 0.09, 0.22), R.add(w), (h.neck = w));
  const M = new W();
  (M.position.set(0, 0.08, 0.07), w.add(M), (h.head = M), (h.headTop = M), M.scale.setScalar(1.18));
  const E = 0.16 * 0.95,
    Z = 0.16 * 0.92,
    A = 0.16 * 1.05;
  (M.add(i(k(0.16, 22, 16), l.t(s), { outline: M0, scale: [0.95, 0.92, 1.05] })),
    M.add(
      i(lt(0.166, 20, 8, 0, r0, 0, B * 0.42, 8, 2, 12, 4), l.t(a), {
        outline: !1,
        rot: [-0.25, 0, 0],
        scale: [0.95, 0.92, 1.05],
      }),
    ),
    M.add(
      i(
        y('hawkBeak', () =>
          H([
            K([0, -0.01, 0.12], [0, -0.2, 1], 0.17, 0.062, 8),
            K([0, -0.04, 0.26], [0, -1, 0.5], 0.09, 0.034, 6),
          ]),
        ),
        l.t(c),
        { outline: N },
      ),
    ),
    M.add(
      i(
        y('hawkHook', () => K([0, -0.05, 0.275], [0, -1, 0.3], 0.085, 0.02, 5)),
        l.t(r),
        { outline: !1 },
      ),
    ));
  const G = new W();
  (G.position.set(0, -0.06, 0.12),
    M.add(G),
    (h.jaw = G),
    G.add(
      i(
        y('hawkJaw', () => K([0, 0, 0], [0, -0.1, 1], 0.1, 0.035, 6)),
        l.t(c),
        { outline: !1 },
      ),
    ),
    M.add(
      i(
        y('hawkCrest', () =>
          H(
            [-0.2, 0.2, 0].map((U, v) =>
              g(ve(0.18 - v * 0.03, 0.06), [0, 0.08 - v * 0.02, -0.08], [0, B / 2 + U, -0.5 + v * 0.1]),
            ),
          ),
        ),
        l.t(u),
        { outline: N },
      ),
    ),
    (h.eyes = c1(M, {
      abc: [E, Z, A],
      x: 0.085,
      y: 0.01,
      w: 0.046,
      h: 0.04,
      pupil: 1182728,
      iris: 16762154,
      roll: 0.12,
      brow: { y: 0.07, x: 0.075, r: 0.02, len: 0.085, angle: 0.55, color: 1711654, lift: 0.012 },
    })));
  const F = new R0();
  (F.position.set(0, -0.06, 0.29), M.add(F));
  const D = new R0();
  (D.position.set(0, -0.06, 0.06), h.footR.add(D));
  const $ = new R0();
  ($.position.set(0, -0.06, 0.06), h.footL.add($));
  const o0 = new R0();
  return (
    o0.position.set(0, -0.05, 0.15),
    R.add(o0),
    (h.anchors = { handR: D, handL: $, mouth: F, head: M, chest: o0 }),
    h.joints.push(h.wingR, h.wristR, h.wingL, h.wristL, h.legR, h.legL, h.footR, h.footL, h.tailP, G),
    Z0(h, {
      pose: fi,
      apply: hi,
      deadAxis: 'z',
      deadLift: -2.45,
      radius: 0.45 * n,
      pelvisY: 0,
      opts: t,
      key: e ? 'hawkE' : 'hawk',
      sphere: new Is(new X0(0, -1.1, 0), 2.9 * n),
    })
  );
}
const pi = Y({
    SRX: -2.75,
    SRZ: 0.35,
    ERX: -1.55,
    TY: -0.65,
    HY: 0.45,
    BX: -0.16,
    TX: -0.08,
    SLX: -1.1,
    SLZ: 0.35,
    ELX: -0.4,
    LRX: 0.35,
    LLX: -0.35,
    KR: 0.35,
    KL: 0.15,
    BY: -0.03,
  }),
  Li = Y({
    SRX: -1,
    SRZ: -0.15,
    ERX: -0.05,
    TY: 0.65,
    HY: -0.4,
    BX: 0.32,
    TX: 0.12,
    BF: 0.12,
    SLX: 0.5,
    SLZ: 0.35,
    ELX: -0.6,
    LRX: 0.55,
    LLX: -0.55,
    KR: 0.1,
    KL: 0.45,
    BY: -0.07,
  }),
  Xi = Y({
    SLX: -2.4,
    SLZ: 0.6,
    ELX: -1.2,
    TY: 0.5,
    HY: -0.3,
    BX: -0.05,
    SRX: -0.4,
    SRZ: 0.4,
    ERX: -1,
    BY: 0.02,
    KR: 0.3,
    KL: 0.3,
  }),
  Ri = Y({
    SLX: -0.9,
    SLZ: -0.25,
    ELX: -0.1,
    TY: -0.55,
    HY: 0.35,
    BX: 0.35,
    BF: 0.18,
    BY: -0.08,
    SRX: 0.3,
    SRZ: 0.35,
    ERX: -0.8,
    LRX: -0.45,
    LLX: 0.45,
    KR: 0.4,
    KL: 0.3,
  }),
  U1 = Y({ SLX: -2.85, SLZ: 0.1, ELX: -2.05, HZ: -0.22, HX: 0.12, TZ: 0.08 });
W0.monkey = {
  atk: [pi, Li],
  atk2: [Xi, Ri],
  cast: Y({
    SRX: -2.6,
    SLX: -2.6,
    SRZ: 0.7,
    SLZ: 0.7,
    ERX: -0.6,
    ELX: -0.6,
    HX: -0.35,
    BX: -0.12,
    BY: 0.04,
    KR: 0.2,
    KL: 0.2,
  }),
  castUp: [le, ce],
  spin: Y({ BY: 0.12, KR: 1.1, KL: 1.1, LRX: -0.8, LLX: -0.8 }, U0),
  dash3: [
    Y({
      BY: -0.12,
      BX: 0.3,
      BF: 0,
      LRX: -0.7,
      LLX: -0.7,
      KR: 1.2,
      KL: 1.2,
      SRX: 0.4,
      SLX: 0.4,
      SRZ: 0.3,
      SLZ: 0.3,
      ERX: -0.3,
      ELX: -0.3,
      HX: -0.2,
    }),
    Y({
      BY: 0.34,
      BX: -0.45,
      BF: -0.42,
      LRX: -1.1,
      LLX: -1,
      KR: 1.6,
      KL: 1.5,
      SRX: -2.6,
      SLX: -2.5,
      SRZ: 0.6,
      SLZ: 0.6,
      ERX: -0.3,
      ELX: -0.3,
      HX: 0.25,
    }),
    Y({
      BY: -0.1,
      BX: 0.35,
      BF: -0.38,
      LRX: -0.6,
      LLX: -0.6,
      KR: 1,
      KL: 1,
      SRX: -0.7,
      SLX: -0.7,
      SRZ: 0.5,
      SLZ: 0.5,
      ERX: -0.2,
      ELX: -0.2,
      HX: -0.25,
    }),
  ],
};
function Si(t, e) {
  const n = t.time + t.seed,
    o = (1 - t.run) * (t.act ? 0.3 : 1);
  ((e[Yt] += Math.abs(Math.sin(n * 3.1)) * 0.03 * o),
    (e[wt] += Math.sin(n * 1.7) * 0.28 * o + Math.sin(n * 4.3) * 0.06 * o));
  const a = (n * 0.23) % 1,
    s = j(0.5, 0.58, a) * (1 - j(0.86, 0.94, a)) * o;
  if (
    (s > 0.001 &&
      (A0(e, U1, U1, 0, s), (e[mt] += Math.sin(n * 19) * 0.22 * s), (e[It] += Math.sin(n * 19) * 0.08 * s)),
    t.run > 0.01)
  ) {
    const d = t.runPh,
      u = t.run * (t.act ? 0.2 : 1);
    ((e[V0] += (-0.95 + Math.sin(d) * 0.8 - e[V0]) * u),
      (e[rt] += (-0.95 - Math.sin(d) * 0.8 - e[rt]) * u),
      (e[ct] += (-0.12 - e[ct]) * u),
      (e[mt] += (-0.12 - e[mt]) * u),
      (e[$t] += (0.22 - e[$t]) * u),
      (e[It] += (0.22 - e[It]) * u));
  }
}
function is(t = {}) {
  F0(t);
  const e = !!t.elite,
    n = e ? Ht : 1,
    o = 9337442,
    a = 6246206,
    s = 14469284,
    d = 15174520,
    u = 11888474,
    c = 6258740,
    r = 4151844,
    l = D0({
      scale: 0.8 * n,
      tw: 0.92,
      top: o,
      skirt: { color: 9071166, bot: 0.31, len: 0.13, jag: 0.05 },
      legs: { thigh: o, shin: o, foot: u },
      arms: { upper: o, shoulder: o, forearm: o, hand: u },
      face: {
        skin: o,
        eyeColor: 1707786,
        iris: 13666844,
        eyeW: 0.074,
        eyeH: 0.09,
        eyeX: 0.148,
        eyeY: 0,
        eyeLift: 0.048,
        brow: { color: a, angle: -0.3, r: 0.02, len: 0.075, dy: 0.035, lift: 0.04 },
        mouth: 'grit',
        mouthY: -0.205,
        mouthLift: 0.088,
      },
    }),
    { M: R, torso: S, head: f, rig: X } = l;
  (f.add(
    i(
      y('monkeyFace', () =>
        H([
          g(k(1, 22, 16), [0, -0.06, 0.3], null, [0.3, 0.25, 0.125]),
          g(k(1, 16, 12), [0, -0.165, 0.34], null, [0.15, 0.1, 0.1]),
        ]),
      ),
      R.t(d),
      { outline: N },
    ),
  ),
    m > 0 &&
      f.add(
        i(
          y('monkeyNostrils', () =>
            H([g(k(0.014, 6, 5), [-0.024, -0.135, 0.44]), g(k(0.014, 6, 5), [0.024, -0.135, 0.44])]),
          ),
          i0(3807764),
          { outline: !1 },
        ),
      ),
    f.add(
      i(
        y('monkeyEars', () =>
          H([
            g(k(0.13, 12, 8), [-0.45, 0, -0.03], [0, 0.35, 0.3], [0.4, 1, 0.9]),
            g(k(0.13, 12, 8), [0.45, 0, -0.03], [0, -0.35, -0.3], [0.4, 1, 0.9]),
          ]),
        ),
        R.t(d),
      ),
    ),
    f.add(
      i(
        y('monkeyCrest', () =>
          H([
            ot(0.12, 0.446, 0.5),
            K([-0.36, 0.12, 0.1], [-0.5, -1, 0.3], 0.24, 0.1, 6),
            K([0.36, 0.12, 0.1], [0.5, -1, 0.3], 0.24, 0.1, 6),
            H0([0, 1, 0.25], 0.15, 0.09),
            H0([0.3, 0.9, 0], 0.13, 0.08),
            H0([-0.3, 0.9, 0], 0.13, 0.08),
            H0([0, 0.8, -0.6], 0.14, 0.09),
            ...(m ? [H0([0.15, 1, -0.3], 0.13, 0.08), H0([-0.15, 1, -0.3], 0.13, 0.08)] : []),
          ]),
        ),
        R.t(a),
      ),
    ),
    f.add(
      i(
        y('monkeyWhiskers', () =>
          H([
            K([-0.3, -0.12, 0.2], [-1, -0.2, 0.1], 0.16, 0.07, 5),
            K([0.3, -0.12, 0.2], [1, -0.2, 0.1], 0.16, 0.07, 5),
            K([-0.28, -0.2, 0.16], [-0.8, -0.6, 0.1], 0.13, 0.06, 5),
            K([0.28, -0.2, 0.16], [0.8, -0.6, 0.1], 0.13, 0.06, 5),
          ]),
        ),
        R.t(s),
      ),
    ));
  for (const [b, w, M] of [
    [l.shR, l.elR, l.handR],
    [l.shL, l.elL, l.handL],
  ])
    (b.add(i(C0(0.06, 0.07), R.t(o), { pos: [0, -0.16, 0] })),
      (w.position.y = -0.22),
      (M.position.y = -0.2),
      w.add(i(C0(0.056, 0.06), R.t(o), { pos: [0, -0.13, 0] })));
  (S.add(
    i(je(0.215, 0.31, 0.4, 0.05, 14), R.t(c, { side: _0 }), {
      outline: N,
      pos: [0, 0.5, 0],
      scale: [1, 1, 0.92],
    }),
  ),
    m > 0 &&
      S.add(
        i(
          y('monkeyPatches', () =>
            H(
              [
                [0.9, 0.22, 0.09, 0.3],
                [-2.4, 0.3, 0.1, -0.2],
                [2.7, 0.18, 0.08, 0.5],
              ].map(([b, w, M, E]) => {
                const Z = 0.215 + (0.095 * (0.5 - w)) / 0.4 + 0.008;
                return g(f0(M, M * 0.85, 0.012), [Math.sin(b) * Z, w, Math.cos(b) * Z * 0.92], [0, b, E]);
              }),
            ),
          ),
          R.t(r),
          { outline: !1 },
        ),
      ),
    S.add(
      i(c0(0.27, 0.03, 5, 22, 10), R.t(12098146), {
        pos: [0, 0.03, 0],
        rot: [B / 2, 0, 0],
        scale: [1, s0, 1],
      }),
    ));
  const p = [];
  let L = X;
  for (let b = 0; b < 3; b++) {
    const w = t0(new W());
    (w.position.set(0, 0, b ? -0.2 : -0.24),
      L.add(w),
      p.push(w),
      (L = w),
      w.add(i(C0(0.055 - b * 0.008, 0.15), R.t(b === 2 ? a : o), { pos: [0, 0, -0.1], rot: [B / 2, 0, 0] })));
  }
  const x = t0(new W());
  return (
    x.position.set(0, -0.07, 0.02),
    l.handR.add(x),
    x.add(i(h0(0.085, m ? 7 : 5, 2), R.t(9276032), { scale: [1, 0.85, 1.1] })),
    e &&
      (f.add(
        i(c0(0.44, 0.035, 6, 30, 12), R.t(I0), {
          pos: [0, 0.14, 0],
          rot: [B / 2 + 0.1, 0, 0],
          scale: [1, 0.96, 1],
        }),
      ),
      we(l, 0)),
    (l.preBake = () => x.scale.setScalar(1)),
    l.sec.push((b) => {
      const w = b.time + b.seed,
        M = b.run;
      for (let Z = 0; Z < 3; Z++)
        ((p[Z].rotation.x = (0.55 + Z * 0.25) * (1 - M * 0.55) + Math.sin(w * 2.2 - Z * 0.7) * 0.12),
          (p[Z].rotation.y = Math.sin(w * 1.6 - Z * 0.8) * 0.25));
      const E = b.act === 'attack' ? b.actT / b.actDur : 1;
      x.scale.setScalar(E < 0.42 ? 1 : 0);
    }),
    Z0(l, {
      style: 'monkey',
      radius: 0.4 * n,
      stride: 0.95,
      runHz: 2.4,
      lean: 2.1,
      preAct: Si,
      rest: Y({
        BX: 0.3,
        BY: -0.06,
        TX: 0.18,
        HX: -0.38,
        LRX: -0.45,
        LLX: -0.45,
        KR: 0.75,
        KL: 0.75,
        LRZ: 0.16,
        LLZ: 0.16,
        SRX: -0.3,
        SLX: -0.3,
        SRZ: 0.3,
        SLZ: 0.3,
        ERX: -0.35,
        ELX: -0.35,
      }),
      opts: t,
      key: e ? 'monkeyE' : 'monkey',
    })
  );
}
function xi() {
  return y('assassinBlade', () => {
    const t = new Xe();
    (t.moveTo(-0.022, 0),
      t.lineTo(-0.03, 0.25),
      t.quadraticCurveTo(-0.022, 0.37, 0.012, 0.44),
      t.lineTo(0.032, 0.26),
      t.lineTo(0.022, 0));
    const e = new Re(t, { depth: 0.012, bevelEnabled: !1, curveSegments: _(5, 2, 3) });
    return (
      e.deleteAttribute('uv'),
      e.translate(0, 0, -0.006),
      e.rotateY(-B / 2),
      e.rotateX(B),
      e.translate(0, -0.07, 0),
      e
    );
  });
}
const $1 = Y({
    SRX: -2.6,
    SRZ: 0.25,
    ERX: -0.9,
    WR: -1.6,
    TY: -0.45,
    HY: 0.3,
    BX: -0.05,
    SLX: -0.6,
    SLZ: 0.35,
    ELX: -1.4,
    WL: -0.75,
    LRX: 0.3,
    LLX: -0.3,
    KR: 0.2,
  }),
  V1 = Y({
    SRX: -1.15,
    SRZ: -0.15,
    ERX: -0.05,
    WR: -0.2,
    TY: 0.55,
    HY: -0.4,
    BX: 0.38,
    BF: 0.32,
    BY: -0.12,
    SLX: 0.6,
    SLZ: 0.4,
    ELX: -1,
    WL: -0.75,
    LRX: 0.65,
    LLX: -0.6,
    KL: 0.5,
    KR: 0.15,
  });
W0.assassin = {
  atk: [$1, V1],
  atk2: [J0($1), J0(V1)],
  cast: Y({
    SRX: -1.35,
    SLX: -1.35,
    SRZ: -0.55,
    SLZ: -0.55,
    ERX: -1.3,
    ELX: -1.3,
    WR: 2.6,
    WL: 2.6,
    HX: 0.1,
    BY: -0.04,
    KR: 0.2,
    KL: 0.2,
  }),
  castUp: [
    Y({
      SRX: -2.9,
      SLX: -2.9,
      SRZ: 0.3,
      SLZ: 0.3,
      ERX: -0.3,
      ELX: -0.3,
      WR: -1.5,
      WL: -1.5,
      HX: -0.3,
      BX: -0.15,
      BY: 0.08,
    }),
    Y({
      SRX: -1,
      SLX: -1,
      SRZ: -0.1,
      SLZ: -0.1,
      ERX: -0.1,
      ELX: -0.1,
      WR: 0.1,
      WL: 0.1,
      BX: 0.55,
      BY: -0.18,
      TX: 0.12,
      LRX: -0.5,
      LLX: -0.5,
      KR: 0.9,
      KL: 0.9,
    }),
  ],
  spin: Y({ WR: 1.57, WL: 1.57 }, U0),
  dash: Y({
    BX: 0.65,
    BY: -0.16,
    BF: 0.2,
    HX: -0.5,
    SRX: 1.2,
    SLX: 1.2,
    SRZ: 0.35,
    SLZ: 0.35,
    ERX: -0.2,
    ELX: -0.2,
    WR: 1.5,
    WL: 1.5,
    LRX: -0.9,
    KR: 0.9,
    LLX: 0.9,
    KL: 0.4,
  }),
};
function rs(t = {}) {
  F0(t);
  const e = !!t.elite,
    n = e ? Ht : 1,
    o = 14991518,
    a = 2302506,
    s = 3552575,
    d = 6052456,
    u = e ? 13116203 : 10099494,
    c = 3090982,
    r = 14673903,
    h = D0({
      scale: 0.95 * n,
      tw: 0.84,
      top: s,
      skirt: { color: a, bot: 0.3, len: 0.2, jag: 0.06 },
      legs: { thigh: a, shin: d, foot: a, sole: 1118229 },
      arms: { upper: s, shoulder: s, forearm: d, hand: a, cuff: u },
      face: {
        skin: o,
        eyeColor: 921110,
        iris: 12576511,
        eyeW: 0.072,
        eyeH: 0.058,
        eyeY: 0,
        brow: { color: a, angle: 0.55, r: 0.017, len: 0.085, dy: 0.028 },
        mouth: 'none',
      },
    }),
    { M: l, torso: R, head: S, rig: f } = h;
  (S.add(i(s1(), l.t(a, m === 2 ? { side: _0 } : void 0), { outline: N })),
    S.add(i(ot(0.35, 0.448, 0.5), l.t(a), { outline: N })));
  const X = t0(new W());
  (X.position.set(0, 0.24, 0),
    (X.rotation.x = 0.17),
    S.add(X),
    X.add(
      i(
        y('assassinHat', () =>
          P0(
            [
              [0, 0.02],
              [0.6, -0.03],
              [0.65, -0.03],
              [0.62, 0],
              [0.34, 0.13],
              [0.1, 0.27],
              [0, 0.31],
            ],
            _(24, 9, 14),
          ),
        ),
        l.t(c),
        { outline: M0 },
      ),
    ),
    X.add(i(c0(0.3, 0.022, 5, 22, 9), l.t(u), { pos: [0, 0.15, 0], rot: [B / 2, 0, 0] })),
    e && X.add(i(c0(0.63, 0.016, 5, 30, 12), l.t(I0), { pos: [0, -0.015, 0], rot: [B / 2, 0, 0] })));
  const p = t0(new W());
  (p.position.set(0, -0.02, 0),
    X.add(p),
    p.add(
      i(
        y('assassinVeil', () => {
          const M = new l0(0.54, 0.6, 0.42, _(14, 6, 9), 1, !0, B * 0.6, B * 0.8);
          return (M.translate(0, -0.21, 0), M);
        }),
        l.t(a, { side: _0 }),
        { outline: N },
      ),
    ),
    R.add(i(c0(0.255, 0.036, 6, 24), l.t(u), { pos: [0, 0.03, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] })));
  const L = l.t(u),
    x = L0(f, L, [0.07, 0.03, -0.22], 0.07, m ? 0.24 : 0.36, 0.02),
    b = m ? L0(x, L, [0, -0.24, 0], 0.065, 0.2, 0.02) : new R0(),
    w = L0(f, L, [0.13, 0.03, -0.19], 0.06, m ? 0.2 : 0.3, 0.02);
  (R.add(
    i(c0(0.235, 0.02, 5, 24), l.t(1710368), { pos: [0, 0.25, 0], rot: [B / 2, -0.6, 0], scale: [1, s0, 1] }),
  ),
    m > 0 &&
      R.add(
        i(
          y('assassinKnives', () => {
            const M = new R0();
            return H(
              [
                [-0.55, 0.36],
                [-0.3, 0.29],
                [-0.05, 0.21],
              ].map(
                ([E, Z]) => (
                  Vt(M, E, Z, 0.84, 0.02),
                  M.rotateZ(-0.6),
                  M.updateMatrix(),
                  H([
                    g(f0(0.03, 0.11, 0.012), [0, 0.02, 0]),
                    K([0, 0.075, 0], [0, 1, 0], 0.05, 0.016, 4),
                  ]).applyMatrix4(M.matrix)
                ),
              ),
            );
          }),
          l.t(r),
          { outline: !1 },
        ),
      ));
  for (const M of ['R', 'L']) {
    const E = new W();
    (h['hand' + M].add(E),
      (h['weapon' + M] = E),
      E.add(i(Jo(), l.t(e ? I0 : 1710368))),
      E.add(i(xi(), l.t(r))));
  }
  return (
    e && we(h, 0),
    h.sec.push((M) => {
      const E = M.time + M.seed,
        Z = M.run;
      ((p.rotation.x = -0.04 - Z * 0.45 + Math.sin(E * 1.9) * 0.04 + Math.sin(E * 13) * 0.05 * Z),
        (x.rotation.x = 0.3 + Z * 1 + Math.sin(E * 2.3) * 0.08 + Math.sin(E * 15) * 0.12 * Z),
        (b.rotation.x = 0.1 + Z * 0.3 + Math.sin(E * 2.3 - 0.9) * 0.12 + Math.sin(E * 17 - 1) * 0.3 * Z),
        (w.rotation.x = 0.25 + Z * 0.9 + Math.sin(E * 2.6 + 1) * 0.08 + Math.sin(E * 16 + 2) * 0.12 * Z),
        (x.rotation.z = -0.1),
        (w.rotation.z = 0.15));
    }),
    Z0(h, {
      style: 'assassin',
      radius: 0.4 * n,
      holdR: !0,
      holdL: !0,
      runHz: 2.5,
      stride: 0.95,
      lean: 2.2,
      rest: Y({
        SRX: -0.5,
        ERX: -1.3,
        SRZ: 0.3,
        WR: -0.75,
        SLX: -0.3,
        ELX: -1,
        SLZ: 0.3,
        WL: -0.75,
        BX: 0.12,
        BY: -0.05,
        LRX: -0.18,
        LLX: -0.05,
        KR: 0.35,
        KL: 0.25,
        TY: -0.2,
        HY: 0.15,
      }),
      runPose: Y({ SRX: 1.1, SLX: 1.1, SRZ: 0.25, SLZ: 0.25, ERX: -0.2, ELX: -0.2, WR: 1.6, WL: 1.6 }),
      opts: t,
      key: e ? 'assassinE' : 'assassin',
    })
  );
}
const mi = Y({
    SRX: -2.9,
    SRZ: 0.25,
    ERX: -0.9,
    TY: -0.35,
    BX: -0.22,
    TX: -0.1,
    HX: -0.25,
    SLX: 0.3,
    SLZ: 0.4,
    ELX: -0.5,
    LRX: 0.25,
    LLX: -0.3,
    BY: 0.02,
  }),
  wi = Y({
    SRX: -0.55,
    SRZ: -0.05,
    ERX: -0.05,
    TY: 0.3,
    BX: 0.5,
    TX: 0.25,
    HX: 0,
    BY: -0.17,
    BF: 0.15,
    SLX: 0.3,
    SLZ: 0.5,
    LRX: -0.5,
    LLX: -0.5,
    KR: 0.75,
    KL: 0.75,
    LRZ: 0.3,
    LLZ: 0.3,
  });
W0.mutant = {
  atk: [mi, wi],
  atk2: [
    Y({ SRX: -1.3, SRZ: -0.8, ERX: -1.2, TY: 0.7, HY: -0.3, BX: 0.05 }),
    Y({ SRX: -1.4, SRZ: 1.3, ERX: -0.1, TY: -0.65, HY: 0.3, BX: 0.15, BF: 0.08, LRX: 0.4, LLX: -0.4 }),
  ],
  cast: Y({
    SRX: -0.6,
    SLX: -0.6,
    SRZ: 0.9,
    SLZ: 0.9,
    ERX: -0.5,
    ELX: -0.5,
    TX: -0.2,
    HX: -0.4,
    BX: -0.1,
    BY: 0.02,
  }),
  castUp: [le, ce],
  spin: U0,
  dash: Y({
    BX: 0.5,
    BY: -0.12,
    BF: 0.15,
    HX: -0.4,
    TX: 0.1,
    SRX: -1.4,
    SRZ: 0.1,
    ERX: -0.3,
    SLX: 0.9,
    SLZ: 0.3,
    LRX: -0.8,
    KR: 0.7,
    LLX: 0.85,
    KL: 0.35,
  }),
};
function Mi(t, e) {
  if (t.run < 0.01) return;
  const n = t.runPh,
    o = t.run;
  ((e[Zt] += (Math.sin(n) * 0.13 + 0.06) * o),
    (e[_t] += Math.sin(n + 0.6) * 0.1 * o),
    (e[Yt] -= Math.max(0, Math.sin(n * 2 + 0.4)) * 0.03 * o),
    t.act || ((e[V0] = -0.25 + Math.sin(n) * 0.35), (e[ct] = -0.35), (e[$t] += 0.1 * o)));
}
const bi = Y({
    SRX: -2.4,
    SLX: -2.4,
    SRZ: 0.5,
    SLZ: 0.5,
    ERX: -0.8,
    ELX: -0.8,
    BY: -0.08,
    KR: 0.6,
    KL: 0.6,
    LRX: -0.4,
    LLX: -0.4,
    HX: -0.3,
    BX: 0,
  }),
  gi = Y({
    SRX: -1.1,
    SLX: -1.1,
    SRZ: -0.1,
    SLZ: -0.1,
    ERX: -0.1,
    ELX: -0.1,
    BX: 0.6,
    BF: 0.35,
    BY: 0.05,
    HX: -0.45,
    LRX: 0.5,
    LLX: 0.5,
    KR: 0.1,
    KL: 0.1,
  });
W0.spawn = {
  atk: [bi, gi],
  atk2: [J0(Fn), J0(Dn)],
  cast: W0.mutant.cast,
  castUp: [le, ce],
  spin: U0,
  dash: Y({
    BX: 0.75,
    BY: -0.1,
    BF: 0.2,
    HX: -0.6,
    SRX: -1.5,
    SLX: -1.5,
    SRZ: 0.2,
    SLZ: 0.2,
    ERX: -0.3,
    ELX: -0.3,
    LRX: -0.8,
    KR: 0.7,
    LLX: 0.85,
    KL: 0.35,
  }),
};
function yi(t, e) {
  if (t.run < 0.01) return;
  const n = t.runPh,
    o = t.run * (t.act ? 0.3 : 1);
  ((e[V0] += (-1.25 + Math.sin(n) * 0.55 - e[V0]) * o),
    (e[rt] += (-1.25 - Math.sin(n) * 0.55 - e[rt]) * o),
    (e[ct] += (-0.5 - e[ct]) * o),
    (e[mt] += (-0.5 - e[mt]) * o),
    (e[Zt] += Math.cos(n) * 0.08 * o));
}
const On = { SKIN: 9678444, SKIN_D: 7113292, RAG: 6048870, RAG_D: 4602448, BONE: 15262404 },
  ls = () => (m === 0 ? i0(13631322) : $0(1.3, 3, 0.35));
function cs(t = {}) {
  F0(t);
  const e = !!t.elite,
    n = e ? Ht : 1,
    { SKIN: o, SKIN_D: a, RAG: s, RAG_D: d, BONE: u } = On,
    c = D0({
      scale: 1.12 * n,
      tw: 1.25,
      top: o,
      skirt: { color: s, bot: 0.4, len: 0.25, jag: 0.08 },
      legs: { thigh: s, shin: o, foot: a, thick: 1.3 },
      arms: { upper: o, shoulder: o, forearm: o, hand: o },
      face: {
        skin: o,
        eyeColor: 1054218,
        iris: 14090048,
        eyeW: 0.08,
        eyeH: 0.1,
        eyeX: 0.15,
        eyeY: 0,
        patchRight: !0,
        brow: { color: 3820074, angle: 0.5, r: 0.022, len: 0.09, dy: 0.035 },
        mouth: 'grit',
        mouthY: -0.2,
      },
    }),
    { M: r, torso: h, head: l, tw: R } = c,
    S = ls();
  (l.scale.setScalar(0.9),
    (l.position.y = 0.33),
    l.add(
      i(
        y('mutantLump', () =>
          H([
            g(k(0.2, 16, 12), [-0.2, 0.04, 0.2], null, [1, 1.05, 0.9]),
            g(k(0.12, 12, 8), [-0.3, 0.22, 0.06]),
          ]),
        ),
        r.t(a),
        { outline: N },
      ),
    ),
    l.add(
      i(
        y('mutantLumpGlow', () =>
          H([
            g(h0(0.05, 6, 2), [-0.23, 0.08, 0.37]),
            g(h0(0.035, 5, 2), [-0.12, -0.04, 0.39]),
            ...(m ? [g(h0(0.03, 5, 1), [-0.33, 0.24, 0.15])] : []),
          ]),
        ),
        S,
        { outline: !1, cast: !1 },
      ),
    ),
    l.add(
      i(
        y('mutantHair', () =>
          H([
            K([0.05, 0.36, 0.02], [0.4, 1, 0.3], 0.16, 0.03, 4),
            K([0.15, 0.32, -0.08], [0.8, 0.5, -0.2], 0.14, 0.028, 4),
            K([-0.05, 0.35, -0.15], [-0.2, 0.7, -0.8], 0.15, 0.03, 4),
          ]),
        ),
        r.t(2763294),
      ),
    ),
    h.add(
      i(
        y('mutantHump', () =>
          H([
            g(k(0.27, 18, 12), [-0.08, 0.42, -0.17], null, [1.1, 0.95, 1]),
            g(k(0.17, 12, 8), [0.14, 0.32, -0.2]),
          ]),
        ),
        r.t(o),
        { outline: M0 },
      ),
    ));
  const f = t0(new W());
  return (
    f.position.set(-0.08, 0.42, -0.17),
    h.add(f),
    f.add(
      i(
        y('mutantPustules', () =>
          H(
            [
              [0.1, 0.18, -0.12, 0.06],
              [-0.15, 0.1, -0.16, 0.05],
              [0.02, 0, -0.27, 0.055],
              [0.2, -0.05, -0.14, 0.04],
              [-0.12, 0.22, 0.02, 0.04],
            ]
              .slice(0, m ? 5 : 3)
              .map(([X, p, L, x]) => g(h0(x, m ? 7 : 5, 2), [X, p, L])),
          ),
        ),
        S,
        { outline: !1, cast: !1 },
      ),
    ),
    m > 0 &&
      h.add(
        i(
          y('mutantBlotch|' + R, () => {
            const X = new R0();
            return H(
              [
                [0.5, 0.3, 0.07],
                [-0.4, 0.15, 0.06],
                [1.6, 0.25, 0.08],
                [-1.8, 0.35, 0.07],
                [0.1, 0.05, 0.05],
              ].map(
                ([p, L, x]) => (
                  Vt(X, p, L, R, -0.01),
                  X.updateMatrix(),
                  g(k(x, 10, 6), null, null, [1, 0.8, 0.35]).applyMatrix4(X.matrix)
                ),
              ),
            );
          }),
          r.t(a),
          { outline: !1 },
        ),
      ),
    h.add(
      i(c0(0.31 * R * 0.95, 0.045, 5, 24, 10), r.t(d), {
        pos: [0, 0.27, 0],
        rot: [B / 2, 0.7, 0],
        scale: [1, s0, 1],
      }),
    ),
    c.shL.add(i(lt(0.13, 12, 6, 0, r0, 0, B * 0.5, 6, 2, 8, 3), r.t(d, { side: _0 }), { pos: [0, 0.01, 0] })),
    h.add(
      i(c0(0.35, 0.03, 5, 24), r.t(9073736), { pos: [0, 0.03, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] }),
    ),
    c.shR.add(i(k(0.22, 16, 12), r.t(o), { outline: M0, pos: [-0.04, -0.08, 0], scale: [1.1, 1.3, 1.1] })),
    (c.elR.position.y = -0.21),
    c.elR.add(i(k(0.18, 16, 12), r.t(o), { outline: M0, pos: [0, -0.1, 0], scale: [1.05, 1.35, 1.05] })),
    (c.handR.position.y = -0.25),
    c.handR.add(i(k(0.21, 16, 12), r.t(a), { outline: M0, pos: [0, -0.05, 0], scale: [1, 0.92, 1.05] })),
    c.elR.add(
      i(
        y('mutantSpurs', () =>
          H([
            K([-0.1, -0.02, -0.08], [-0.6, 0.3, -1], 0.13, 0.04, 5),
            K([-0.13, -0.11, -0.05], [-0.8, 0.1, -0.7], 0.11, 0.035, 5),
            K([-0.06, 0.06, -0.12], [-0.3, 0.6, -1], 0.1, 0.03, 5),
          ]),
        ),
        r.t(u),
      ),
    ),
    c.shR.add(
      i(
        y('mutantVeins', () =>
          H(
            m
              ? [
                  S0([-0.1, 0, 0.14], [-0.14, -0.15, 0.13], 0.014, 4, 0.012),
                  S0([-0.14, -0.15, 0.13], [-0.1, -0.25, 0.16], 0.012, 4, 0.01),
                  S0([-0.16, -0.05, 0.1], [-0.21, -0.18, 0], 0.012, 4, 0.01),
                  g(h0(0.035, 5, 2), [-0.17, -0.12, 0.13]),
                  g(h0(0.03, 5, 2), [-0.06, -0.21, 0.17]),
                ]
              : [
                  S0([-0.1, 0, 0.15], [-0.14, -0.2, 0.15], 0.018, 4, 0.016),
                  g(h0(0.04, 5, 1), [-0.17, -0.12, 0.13]),
                ],
          ),
        ),
        S,
        { outline: !1, cast: !1 },
      ),
    ),
    c.shL.scale.setScalar(0.82),
    c.elL.add(i(c0(0.07, 0.025, 5, 14, 7), r.t(5001046), { pos: [0, -0.13, 0], rot: [B / 2, 0, 0] })),
    m > 0 &&
      c.elL.add(
        i(
          y('mutantChain', () =>
            H([
              g(v0(0.025, 0.008, 4, 8), [0.05, -0.17, 0], [0, B / 2, 0]),
              g(v0(0.025, 0.008, 4, 8), [0.06, -0.21, 0], [0, 0, 0]),
              g(v0(0.025, 0.008, 4, 8), [0.07, -0.25, 0], [0, B / 2, 0]),
            ]),
          ),
          r.t(5001046),
          { outline: !1 },
        ),
      ),
    e &&
      (c.elR.add(i(c0(0.16, 0.03, 5, 20, 10), r.t(I0), { pos: [0, -0.02, 0], rot: [B / 2, 0, 0] })),
      h.add(i(c0(0.18, 0.03, 5, 20, 10), r.t(I0), { pos: [0, 0.47, 0.02], rot: [B / 2 + 0.2, 0, 0] })),
      we(c, 0.08)),
    (c.anchors.fist = c.handR),
    c.sec.push((X) => {
      const p = X.time + X.seed,
        L = X.act === 'cast' ? 0.35 * j(0, 0.15, X.actT / X.actDur) : 0;
      f.scale.setScalar(1 + 0.1 * Math.sin(p * 3.3) + 0.06 * Math.sin(p * 7.9) + L);
    }),
    Z0(c, {
      style: 'mutant',
      radius: 0.55 * n,
      runHz: 1.35,
      stride: 0.6,
      lean: 1.3,
      waddle: 0.1,
      preAct: Mi,
      deadLift: 0.3,
      rest: Y({
        TX: 0.28,
        HX: -0.2,
        BX: 0.08,
        TZ: 0.12,
        SRX: -0.15,
        SRZ: 0.28,
        ERX: -0.4,
        SLZ: 0.2,
        ELX: -0.7,
        KR: 0.2,
        KL: 0.1,
        LRX: -0.1,
        HZ: -0.12,
      }),
      opts: t,
      key: e ? 'mutantE' : 'mutant',
    })
  );
}
function ds(t = {}) {
  F0(t);
  const e = !!t.elite,
    n = e ? Ht : 1,
    { SKIN: o, SKIN_D: a, RAG: s } = On,
    d = D0({
      scale: 0.52 * n,
      tw: 1.15,
      top: o,
      skirt: { color: s, bot: 0.32, len: 0.11, jag: 0.06 },
      legs: { thigh: o, shin: o, foot: a },
      arms: { upper: o, shoulder: o, forearm: o, hand: a },
      face: {
        skin: o,
        eyeColor: 1053706,
        iris: 14090048,
        eyeW: 0.095,
        eyeH: 0.115,
        eyeX: 0.155,
        eyeY: -0.01,
        brow: { color: 3820074, angle: 0.6, r: 0.022, len: 0.08, dy: 0.03 },
        mouth: 'grit',
        mouthY: -0.215,
      },
    }),
    { M: u, torso: c, head: r } = d,
    h = ls();
  if (
    (r.scale.setScalar(1.12),
    r.add(
      i(
        y('spawnLump', () =>
          H([g(k(0.14, 12, 8), [0.22, 0.25, -0.05]), g(k(0.1, 10, 6), [-0.15, 0.32, -0.12])]),
        ),
        u.t(a),
      ),
    ),
    r.add(
      i(
        y('spawnHeadGlow', () =>
          H([
            g(h0(0.06, m ? 6 : 5, m ? 2 : 1), [0.24, 0.36, -0.02]),
            g(h0(0.045, 5, 1), [-0.12, 0.42, -0.1]),
          ]),
        ),
        h,
        { outline: !1, cast: !1 },
      ),
    ),
    c.add(i(k(0.22, 14, 10), u.t(o), { pos: [0, 0.38, -0.15], scale: [1.1, 0.9, 1] })),
    c.add(
      i(
        y('spawnPustules', () =>
          H(
            [
              [0.08, 0.5, -0.3, 0.06],
              [-0.1, 0.42, -0.33, 0.05],
              ...(m ? [[0.02, 0.32, -0.36, 0.045]] : []),
            ].map(([l, R, S, f]) => g(h0(f, m ? 6 : 5, m ? 2 : 1), [l, R, S])),
          ),
        ),
        h,
        { outline: !1, cast: !1 },
      ),
    ),
    m > 0)
  )
    for (const l of [d.handR, d.handL])
      l.add(
        i(
          y('spawnClaws', () =>
            H([
              K([-0.04, -0.05, 0.04], [-0.3, -1, 0.5], 0.08, 0.02, 4),
              K([0, -0.06, 0.05], [0, -1, 0.5], 0.09, 0.02, 4),
              K([0.04, -0.05, 0.04], [0.3, -1, 0.5], 0.08, 0.02, 4),
            ]),
          ),
          u.t(On.BONE),
          { outline: !1 },
        ),
      );
  return (
    e && c.add(i(c0(0.18, 0.035, 5, 18, 9), u.t(I0), { pos: [0, 0.47, 0.02], rot: [B / 2 + 0.2, 0, 0] })),
    Z0(d, {
      style: 'spawn',
      radius: 0.32 * n,
      runHz: 3.6,
      stride: 0.95,
      lean: 2,
      bob: 1.4,
      preAct: yi,
      rest: Y({
        BX: 0.3,
        TX: 0.2,
        HX: -0.4,
        SRX: -0.5,
        SLX: -0.5,
        ERX: -0.8,
        ELX: -0.8,
        SRZ: 0.38,
        SLZ: 0.38,
        KR: 0.45,
        KL: 0.45,
        LRX: -0.35,
        LLX: -0.35,
        BY: -0.04,
      }),
      opts: t,
      key: e ? 'spawnE' : 'spawn',
    })
  );
}
const Bi = Y({ SRX: -1.2, SRZ: 0.05, ERX: -0.5, TY: -0.3, HY: 0.25, SLX: 0.2, SLZ: 0.25, ELX: -0.6 }),
  Ei = Y({ SRX: -1.62, SRZ: -0.02, ERX: 0, TY: 0.25, HY: -0.2, SLX: 0.3, SLZ: 0.3, ELX: -0.8, BX: 0.02 }),
  Zi = Y({
    SLX: 0.5,
    SLZ: 0.25,
    ELX: -1.9,
    TY: 0.5,
    HY: -0.3,
    BX: -0.05,
    SRX: -0.4,
    SRZ: 0.3,
    ERX: -1.2,
    LRX: -0.3,
    LLX: 0.3,
  }),
  Yi = Y({
    SLX: -1.6,
    SLZ: 0.05,
    ELX: -0.04,
    TY: -0.6,
    HY: 0.4,
    BX: 0.22,
    BF: 0.18,
    BY: -0.06,
    SRX: 0.3,
    SRZ: 0.3,
    ERX: -1.6,
    LRX: -0.45,
    LLX: 0.45,
    KR: 0.3,
  });
W0.puppet = {
  atk: [Bi, Ei],
  atk2: [Zi, Yi],
  cast: Y({
    SRX: -0.4,
    SLX: -0.4,
    SRZ: 0.95,
    SLZ: 0.95,
    ERX: -0.3,
    ELX: -0.3,
    BX: -0.15,
    TX: -0.12,
    HX: -0.25,
  }),
  castUp: [le, ce],
  spin: U0,
  dash: Y({
    BX: 0.45,
    BY: -0.08,
    BF: 0.12,
    HX: -0.3,
    SRX: 0.7,
    SLX: 0.7,
    SRZ: 0.3,
    SLZ: 0.3,
    ERX: -0.2,
    ELX: -0.2,
    LRX: -0.7,
    KR: 0.6,
    LLX: 0.7,
    KL: 0.3,
  }),
};
function Hi(t, e) {
  const n = t.time,
    o = t.runPh;
  ((t.time = Math.floor(n * 6) / 6),
    (t.runPh = Math.floor(o / (r0 / 10)) * (r0 / 10)),
    fo(t, e),
    (t.time = n),
    (t.runPh = o));
}
function ki(t, e) {
  const n = t.time + t.seed;
  ((e[wt] = (Math.round(Math.sin(n * 0.55) * 2) / 2) * 0.4),
    (e[zt] += (Math.round(Math.sin(n * 0.37 + 1) * 2) / 2) * 0.08));
}
function Ai(t, e, n) {
  if (t.act === 'attack') {
    const o = j(0.38, 0.42, n) * (1 - j(0.85, 0.9, n)),
      a = Math.max(0, Math.sin(((n - 0.4) / 0.45) * 3 * B)) * o;
    ((e[V0] += 0.28 * a), (e[ct] -= 0.22 * a), (e[Et] -= 0.05 * a), (e[zt] -= 0.06 * a));
  }
}
function us(t = {}) {
  F0(t);
  const e = !!t.elite,
    n = e ? Ht : 1,
    o = e ? 9316898 : 6967360,
    a = e ? 6167062 : 4863530,
    s = e ? I0 : 13803587,
    d = e ? 11569710 : 10120748,
    u = 4145996,
    c = 12068394,
    r = m === 0 ? i0(16765562) : $0(3.6, 2, 0.55),
    h = D0({
      scale: 1.1 * n,
      tw: 1.22,
      top: o,
      skirt: { color: d, bot: 0.37, len: 0.19, jag: 0 },
      legs: { thigh: a, shin: o, foot: u, sole: 2895411, thick: 1.22 },
      arms: { upper: o, shoulder: s, forearm: a, hand: s, thick: 1.25 },
      face: { none: !0, skin: o },
      headGeo: () =>
        y('puppetHead', () => {
          const M = new l0(0.36, 0.32, 0.56, 8, 1).rotateY(B / 8).toNonIndexed();
          return (M.computeVertexNormals(), M.scale(1, 1, 0.92), M.translate(0, -0.03, 0), M);
        }),
    }),
    { M: l, torso: R, head: S, rig: f, tw: X } = h;
  (S.add(
    i(
      y('puppetHelm', () =>
        H([
          g(new l0(0.38, 0.39, 0.12, 8).rotateY(B / 8).toNonIndexed(), [0, 0.27, 0], null, [1, 1, 0.94]),
          g(new l0(0.06, 0.09, 0.1, _(8, 5, 6)), [0, 0.37, 0]),
          g(k(0.06, 10, 8), [0, 0.44, 0]),
          g(f0(0.34, 0.05, 0.06), [-0.13, 0.15, 0.31], [0, 0, -0.32]),
          g(f0(0.34, 0.05, 0.06), [0.13, 0.15, 0.31], [0, 0, 0.32]),
          g(f0(0.28, 0.035, 0.04), [0, -0.12, 0.29]),
          g(f0(0.28, 0.035, 0.04), [0, -0.18, 0.28]),
          ...(m ? [g(f0(0.26, 0.035, 0.04), [0, -0.24, 0.27])] : []),
          g(v0(0.075, 0.022, 5, 14, 7), [-0.14, 0.03, 0.295]),
          g(v0(0.075, 0.022, 5, 14, 7), [0.14, 0.03, 0.295]),
        ]),
      ),
      l.t(s),
      { outline: N },
    ),
  ),
    S.add(
      i(
        y('puppetTassel', () => K([0, 0.44, 0], [0, -1, -0.5], 0.24, 0.07, 7)),
        l.t(c),
        { outline: N },
      ),
    ));
  for (const M of [-1, 1]) S.add(i(P1(0.12, 0.05, 8), l.t(d), { pos: [M * 0.36, 0, 0], rot: [0, B / 2, 0] }));
  (S.add(
    i(
      y('puppetEyes', () =>
        H([
          g(b0(0.062, 0.062, 0.02, 12), [-0.14, 0.03, 0.295], [B / 2, 0, 0]),
          g(b0(0.062, 0.062, 0.02, 12), [0.14, 0.03, 0.295], [B / 2, 0, 0]),
        ]),
      ),
      r,
      { outline: !1, cast: !1 },
    ),
  ),
    m > 0 &&
      S.add(
        i(
          y('puppetPupils', () =>
            H([g(f0(0.018, 0.09, 0.01), [-0.14, 0.03, 0.31]), g(f0(0.018, 0.09, 0.01), [0.14, 0.03, 0.31])]),
          ),
          i0(3807752),
          { outline: !1 },
        ),
      ));
  const p = pt(0.27, X) * s0;
  (R.add(
    i(
      y('puppetPlate|' + X, () =>
        H([
          g(f0(0.44, 0.34, 0.06), [0, 0.27, p + 0.01]),
          g(f0(0.2, 0.06, 0.06), [-0.25, 0.4, p - 0.03], [0, -0.5, -0.3]),
          g(f0(0.2, 0.06, 0.06), [0.25, 0.4, p - 0.03], [0, 0.5, 0.3]),
          ...(m
            ? [-1, 1].flatMap((M) => [
                g(k(0.022, 6, 5), [M * 0.19, 0.41, p + 0.04]),
                g(k(0.022, 6, 5), [M * 0.19, 0.13, p + 0.04]),
              ])
            : []),
        ]),
      ),
      l.t(s),
      { outline: N },
    ),
  ),
    R.add(i(Je(X, [0.06, 0.12, 0.18]), l.t(u))));
  const L = t0(new W());
  (L.position.set(0, 0.27, p + 0.045),
    R.add(L),
    L.add(
      i(
        y('puppetCoreRing', () => v0(0.1, 0.028, 5, 16, 8)),
        l.t(u),
        { outline: !1 },
      ),
    ),
    L.add(i(b0(0.09, 0.09, 0.02, 14), r, { outline: !1, cast: !1, rot: [B / 2, 0, 0] })),
    m > 0 &&
      L.add(
        i(
          y('puppetCoreBars', () =>
            H([g(f0(0.19, 0.018, 0.02), [0, 0, 0.015]), g(f0(0.018, 0.19, 0.02), [0, 0, 0.015])]),
          ),
          l.t(u),
          { outline: !1 },
        ),
      ),
    (h.anchors.fuse = L));
  const x = t0(new W());
  (x.position.set(0, 0.33, -pt(0.33, X) * s0 + 0.02),
    R.add(x),
    x.add(
      i(
        y('puppetKey', () =>
          H([
            g(new l0(0.035, 0.035, 0.24, _(8, 5, 6)), [0, 0, -0.12], [B / 2, 0, 0]),
            g(k(0.13, 14, 8), [-0.12, 0, -0.3], null, [1, 0.3, 1.05]),
            g(k(0.13, 14, 8), [0.12, 0, -0.3], null, [1, 0.3, 1.05]),
            g(k(0.055, 8, 6), [0, 0, -0.24]),
          ]),
        ),
        l.t(s),
        { outline: N },
      ),
    ));
  for (const [M, E] of [
    [h.shR, -1],
    [h.shL, 1],
  ])
    M.add(i(P1(0.08, 0.04, 8), l.t(d), { pos: [E * 0.1, 0, 0], rot: [0, B / 2, 0] }));
  for (const M of [h.kneeR, h.kneeL])
    M.add(i(k(0.075, 10, 8), l.t(s), { pos: [0, 0, 0.05], scale: [1, 0.9, 0.7] }));
  (h.elR.add(
    i(
      y('puppetCrossbow', () =>
        H([
          g(f0(0.075, 0.34, 0.07), [0, -0.15, 0.075]),
          S0([0, -0.3, 0.09], [-0.2, -0.24, 0.09], 0.02, 5, 0.014),
          S0([0, -0.3, 0.09], [0.2, -0.24, 0.09], 0.02, 5, 0.014),
          g(f0(0.06, 0.16, 0.06), [0, -0.12, 0.14]),
          ...(m ? [S0([-0.2, -0.24, 0.09], [0.2, -0.24, 0.09], 0.006, 4)] : []),
        ]),
      ),
      l.t(a),
      { outline: N },
    ),
  ),
    h.elR.add(
      i(
        y('puppetBolts', () =>
          H([
            K([-0.018, -0.3, 0.12], [0, -1, 0], 0.07, 0.014, 4),
            K([0.018, -0.3, 0.12], [0, -1, 0], 0.07, 0.014, 4),
            g(f0(0.065, 0.03, 0.065), [0, -0.33, 0.075]),
          ]),
        ),
        l.t(u),
        { outline: !1 },
      ),
    ));
  const b = new R0();
  (b.position.set(0, -0.37, 0.1),
    h.elR.add(b),
    h.elL.add(i(b0(0.085, 0.095, 0.17, 10), l.t(u), { pos: [0, -0.07, 0] })));
  const w = t0(h.handL);
  return (
    w.add(i(f0(0.17, 0.15, 0.17), l.t(s), { pos: [0, -0.03, 0] })),
    w.add(i(b0(0.028, 0.028, 0.22, 6), l.t(10133672), { pos: [0, 0.1, 0] })),
    e && we(h, 0.05),
    h.sec.push((M) => {
      const E = M.time + M.seed;
      x.rotation.z = Math.floor(E * 3) * (B / 6);
      let Z = 0;
      if (M.act === 'attack2') {
        const G = M.actT / M.actDur;
        Z = j(0.36, 0.44, G) * (1 - j(0.6, 0.8, G));
      }
      w.position.y = -0.165 - 0.13 * Z;
      const A = M.act === 'cast' ? j(0, 0.15, M.actT / M.actDur) * (1 - j(0.9, 1, M.actT / M.actDur)) : 0;
      L.scale.setScalar(1 + 0.06 * (Math.floor(E * 6) % 2) + 0.4 * A);
    }),
    (h.anchors.handR = b),
    (h.anchors.weaponTip = b),
    (h.anchors.fist = w),
    Z0(h, {
      style: 'puppet',
      radius: 0.55 * n,
      pose: Hi,
      preAct: ki,
      postAct: Ai,
      kMul: 2.6,
      runHz: 1.5,
      stride: 0.6,
      lean: 0.6,
      bob: 1.6,
      deadLift: 0.3,
      rest: Y({ SRZ: 0.22, SLZ: 0.22, ERX: -0.35, ELX: -0.35, BX: 0 }),
      opts: t,
      key: e ? 'puppetE' : 'puppet',
    })
  );
}
const fs = () =>
  y('beastHead', () => g(m === 0 ? new He(de, 12, 8) : k(de, 32, 24), null, null, [1, Bt, st]));
function Ce(t, e, n, o, a, s, d = 0, u = 0.008) {
  const c = new W();
  return (
    q0(c, n, o, u, d),
    t.add(c),
    c.add(i(m === 0 ? ht(a, s) : f0(a, s, 0.012), e, { outline: !1, pos: [0, 0, m === 0 ? 0.012 : 0] })),
    c
  );
}
const Wi = Y({
    SRX: -1.35,
    SRZ: -0.75,
    ERX: -1.1,
    WR: 1.55,
    TY: 0.75,
    HY: -0.4,
    SLX: -0.6,
    SLZ: 0.6,
    ELX: -0.9,
    LRX: 0.3,
    LLX: -0.3,
  }),
  Ki = Y({
    SRX: -1.45,
    SRZ: 1.25,
    ERX: -0.08,
    WR: 1.55,
    TY: -0.7,
    HY: 0.35,
    BX: 0.15,
    BF: 0.1,
    SLX: 0.3,
    SLZ: 0.7,
    LRX: 0.45,
    LLX: -0.45,
    BY: -0.05,
  }),
  Ti = Y({
    SLX: -2.7,
    SLZ: 0.5,
    ELX: -1,
    TY: 0.55,
    HY: -0.3,
    BX: -0.12,
    SRX: -0.3,
    ERX: -0.9,
    WR: 0.25,
    LRX: -0.25,
    LLX: 0.3,
  }),
  _i = Y({
    SLX: -0.8,
    SLZ: -0.35,
    ELX: -0.1,
    TY: -0.6,
    HY: 0.35,
    BX: 0.35,
    BF: 0.2,
    BY: -0.08,
    SRX: 0.2,
    ERX: -0.8,
    WR: 0.25,
    LRX: -0.45,
    LLX: 0.45,
    KR: 0.4,
  });
W0.bear = {
  atk: [Wi, Ki],
  atk2: [Ti, _i],
  cast: Y({
    SRX: -0.5,
    SRZ: 1,
    SLX: -0.5,
    SLZ: 1,
    ERX: -0.4,
    ELX: -0.4,
    WR: 0.4,
    HX: -0.45,
    TX: -0.15,
    BX: -0.1,
  }),
  castUp: [
    Y({
      SRX: -2.9,
      SLX: -2.9,
      SRZ: 0.2,
      SLZ: 0.2,
      ERX: -0.5,
      ELX: -0.5,
      WR: -0.6,
      HX: -0.45,
      BX: -0.28,
      TX: -0.1,
      BY: 0.06,
      LRZ: 0.12,
      LLZ: 0.12,
    }),
    Y({
      SRX: -0.9,
      SLX: -0.9,
      SRZ: 0.05,
      SLZ: 0.05,
      ERX: -0.1,
      ELX: -0.1,
      WR: 0.1,
      BX: 0.5,
      TX: 0.15,
      BY: -0.16,
      HX: 0,
      LRX: -0.5,
      LLX: -0.5,
      KR: 0.75,
      KL: 0.75,
      LRZ: 0.32,
      LLZ: 0.32,
    }),
  ],
  spin: Y({
    WR: 1.57,
    SRZ: 1.45,
    SRX: 0,
    ERX: -0.05,
    SLZ: 1.3,
    SLX: 0,
    ELX: -0.05,
    BX: 0.06,
    LRZ: 0.14,
    LLZ: 0.14,
  }),
  dash: Y({
    BX: 0.45,
    BY: -0.1,
    BF: 0.15,
    TY: -0.75,
    HY: 0.5,
    HX: -0.2,
    SRX: 0.5,
    SRZ: 0.25,
    ERX: -1.3,
    WR: 1.2,
    SLX: -0.3,
    SLZ: -0.1,
    ELX: -1.6,
    LRX: -0.8,
    KR: 0.7,
    LLX: 0.8,
    KL: 0.35,
  }),
};
function Fi() {
  return y('bearSpear', () => {
    const t = new Xe();
    (t.moveTo(-0.05, 0),
      t.quadraticCurveTo(-0.11, 0.12, -0.04, 0.3),
      t.lineTo(0, 0.4),
      t.lineTo(0.04, 0.3),
      t.quadraticCurveTo(0.11, 0.12, 0.05, 0));
    const e = new Re(t, { depth: 0.024, bevelEnabled: !1, curveSegments: _(5, 2, 3) });
    return (e.deleteAttribute('uv'), e.translate(0, 0.98, -0.012), e.rotateY(-B / 2 + 0.6), e);
  });
}
function hs(t = {}) {
  F0(t);
  const e = !!t.passScale,
    n = 2,
    o = 2762276,
    a = 10122838,
    s = 1183245,
    d = 15919832,
    u = 8014370,
    c = 10365472,
    r = 3488324,
    h = 5857388,
    l = 12159802,
    R = 6040088,
    S = D0({
      scale: n,
      tw: 1.45,
      top: u,
      skirt: { color: u, bot: e ? 0.345 : 0.4, len: e ? 0.19 : 0.3, jag: 0.03 },
      legs: { thigh: u, shin: o, foot: o, thick: 1.35 },
      arms: { upper: o, shoulder: o, forearm: o, hand: o, cuff: l, thick: 1.6 },
      face: {
        skin: o,
        eyeColor: 787974,
        iris: 16726554,
        eyeW: 0.054,
        eyeH: 0.05,
        eyeX: 0.15,
        eyeY: 0.05,
        brow: { color: 10127992, angle: 0.62, r: 0.026, len: 0.1, dy: 0.02 },
        mouth: 'none',
      },
      headGeo: fs,
    }),
    { M: f, torso: X, head: p, rig: L, tw: x } = S;
  (p.scale.setScalar(1.06),
    p.add(
      i(
        y('bearMuzzle', () =>
          H([
            g(k(0.17, 18, 12), [0, -0.13, 0.33], null, [1.15, 0.8, 0.95]),
            g(k(0.1, 12, 8), [0, -0.24, 0.3], null, [1, 0.6, 1]),
          ]),
        ),
        f.t(a),
        { outline: N },
      ),
    ),
    p.add(i(k(0.07, 12, 8), f.t(s), { pos: [0, -0.07, 0.49], scale: [1.25, 0.85, 0.9] })),
    p.add(
      i(
        y('bearFangs', () =>
          H([
            K([-0.07, -0.2, 0.44], [0.1, -1, 0.2], 0.08, 0.022, 5),
            K([0.07, -0.2, 0.44], [-0.1, -1, 0.2], 0.08, 0.022, 5),
          ]),
        ),
        f.t(16183520),
        { outline: !1 },
      ),
    ),
    p.add(
      i(
        y('bearEars', () =>
          H([
            g(k(0.13, 12, 8), [-0.29, 0.3, -0.04], null, [1, 1, 0.6]),
            g(k(0.13, 12, 8), [0.29, 0.3, -0.04], null, [1, 1, 0.6]),
          ]),
        ),
        f.t(o),
        { outline: N },
      ),
    ),
    m > 0 &&
      p.add(
        i(
          y('bearEarIn', () =>
            H([
              g(k(0.075, 10, 6), [-0.29, 0.3, 0.02], null, [1, 1, 0.4]),
              g(k(0.075, 10, 6), [0.29, 0.3, 0.02], null, [1, 1, 0.4]),
            ]),
          ),
          f.t(a),
          { outline: !1 },
        ),
      ),
    e ||
      p.add(
        i(
          y('bearScruff', () =>
            H([
              K([-0.34, -0.2, 0.08], [-1, -0.5, 0.1], 0.18, 0.1, 6),
              K([0.34, -0.2, 0.08], [1, -0.5, 0.1], 0.18, 0.1, 6),
              K([-0.3, -0.3, -0.05], [-0.7, -0.9, -0.2], 0.18, 0.1, 6),
              K([0.3, -0.3, -0.05], [0.7, -0.9, -0.2], 0.18, 0.1, 6),
              ...(m
                ? [
                    K([0, 0.3, -0.25], [0, 0.4, -1], 0.16, 0.09, 6),
                    K([-0.15, 0.36, -0.15], [-0.3, 0.8, -0.6], 0.14, 0.08, 6),
                    K([0.15, 0.36, -0.15], [0.3, 0.8, -0.6], 0.14, 0.08, 6),
                  ]
                : []),
            ]),
          ),
          f.t(o),
        ),
      ),
    p.add(
      i(c0(0.415, 0.032, 5, 30, 12), f.t(l), {
        pos: [0, e ? 0.167 : 0.13, 0],
        rot: [B / 2 + (e ? -0.02 : 0.15), 0, 0],
      }),
    ),
    p.add(
      i(h0(0.05, 6, 2), $0(1.6, 0.22, 0.06), {
        outline: !1,
        cast: !1,
        pos: gt(0, 0.19, 0.03),
        scale: [1, 1.3, 0.6],
      }),
    ));
  const b = pt(0.3, x) * s0;
  if (
    (X.add(i(k(1, 18, 12), f.t(o), { outline: !1, pos: [0, 0.31, b - 0.06], scale: [0.27, 0.2, 0.1] })),
    X.add(
      i(
        y('bearCrescent', () =>
          g(
            new G0(0.13, 0.032, _(6, 3, 4), _(16, 6, 10), B * 0.8),
            [0, 0.37, b + 0.03],
            [0.35, 0, B + B * 0.1],
          ),
        ),
        f.t(d),
        { outline: !1 },
      ),
    ),
    X.add(i(Je(x, [0.03, 0.08, 0.13, 0.18, 0.23]), f.t(r))),
    X.add(i(c0(0.3 * x, 0.05, 6, 28), f.t(l), { pos: [0, 0, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] })),
    X.add(i(b0(0.085, 0.085, 0.035, 12), f.t(l), { pos: [0, 0, pt(0, x) * s0 + 0.05], rot: [B / 2, 0, 0] })),
    X.add(
      i(c0(0.29 * x, 0.045, 5, 28), f.t(c), { pos: [0, 0.25, 0], rot: [B / 2, -0.7, 0], scale: [1, s0, 1] }),
    ),
    e ||
      L.add(
        i(je(0.3 * x, 0.39 * x, 0.2, 0, 14), f.t(r, { side: _0 }), {
          outline: N,
          pos: [0, 0.06, 0],
          scale: [1, 1, s0],
        }),
      ),
    !e)
  )
    for (const [Z, A] of [
      [S.shR, -1],
      [S.shL, 1],
    ])
      (Z.add(i(Ke(), f.t(h), { pos: [A * 0.02, 0.01, 0], rot: [0, 0, -A * 0.35], scale: 1.45, outline: N })),
        Z.add(
          i(
            y('bearPauldronRim', () => g(v0(0.15, 0.022, 4, 16, 8), [0, 0, 0], [B / 2, 0, 0])),
            f.t(l),
            { pos: [A * 0.03, 0, 0], rot: [0, 0, -A * 0.35], scale: 1.45 },
          ),
        ));
  (e ||
    X.add(
      i(
        y('bearBeads', () => {
          const Z = [],
            A = m ? 13 : 9;
          for (let G = 0; G < A; G++) {
            const F = (G / A) * r0;
            Z.push(
              g(m ? k(0.075, 10, 8) : h0(0.08, 6, 2), [
                Math.sin(F) * 0.3,
                0.47 - (Math.cos(F) + 1) * 0.11,
                Math.cos(F) * 0.28,
              ]),
            );
          }
          return H(Z);
        }),
        f.t(R),
        { outline: N },
      ),
    ),
    e || X.add(i(k(0.085, 12, 8), f.t(I0), { pos: [0, 0.24, 0.3] })));
  for (const Z of [S.handR, S.handL])
    Z.add(
      i(
        y('bearClaws', () =>
          H([-0.06, 0, 0.06].map((A) => K([A, -0.06, 0.07], [A, -0.6, 1], 0.09, 0.022, 4))),
        ),
        f.t(15261900),
        { outline: !1 },
      ),
    );
  const w = new W();
  (S.handR.add(w),
    (S.weaponR = w),
    w.add(
      i(
        y('bearShaft', () =>
          H([
            g(new l0(0.03, 0.034, 1.72, _(8, 5, 6)), [0, 0.12, 0]),
            g(new l0(0.055, 0.045, 0.08, _(10, 6, 7)), [0, 0.96, 0]),
            K([0, -0.74, 0], [0, -1, 0], 0.12, 0.04, 6),
          ]),
        ),
        f.t(2760216),
      ),
    ),
    w.add(i(Fi(), f.t(14081508), { outline: N })),
    w.add(
      i(
        y('bearSpearRing', () => g(v0(0.06, 0.018, 4, 12, 7), [0, 0.92, 0], [B / 2, 0, 0])),
        f.t(l),
      ),
    ));
  const M = t0(new W());
  ((M.position.y = 0.9),
    w.add(M),
    M.add(
      i(
        y('bearTassel', () =>
          H([
            K([0, 0, 0], [0, -1, 0.08], 0.32, 0.11, 8),
            K([0.04, 0, 0], [0.3, -1, 0], 0.26, 0.07, 6),
            K([-0.04, 0, 0], [-0.3, -1, -0.1], 0.27, 0.07, 6),
          ]),
        ),
        f.t(1315348),
        { outline: N },
      ),
    ));
  const E = new R0();
  return (
    E.position.set(0, 1.38, 0),
    w.add(E),
    (S.anchors.weaponTip = E),
    S.sec.push((Z) => {
      const A = Z.time + Z.seed;
      ((M.rotation.x = Math.sin(A * 2) * 0.14 + Z.run * 0.35), (M.rotation.z = Math.sin(A * 1.5) * 0.12));
    }),
    mn(Te, S, {
      style: 'bear',
      radius: 1,
      holdR: !0,
      runHz: 1.3,
      stride: 0.72,
      lean: 1.2,
      deadLift: 0.34,
      rest: Y({
        SRX: -0.3,
        ERX: -0.95,
        SRZ: 0.42,
        WR: 0.22,
        SLZ: 0.42,
        ELX: -0.55,
        SLX: -0.15,
        BX: -0.04,
        TX: -0.06,
        HX: 0.06,
        LRZ: 0.08,
        LLZ: 0.08,
      }),
      opts: t,
      key: 'bearKing',
    })
  );
}
function Di() {
  return y('tigerDao', () => {
    const t = new Xe();
    (t.moveTo(-0.045, 0),
      t.lineTo(-0.05, 0.42),
      t.quadraticCurveTo(-0.04, 0.68, 0.06, 0.8),
      t.quadraticCurveTo(0.12, 0.58, 0.11, 0.3),
      t.lineTo(0.05, 0));
    const e = new Re(t, { depth: 0.022, bevelEnabled: !1, curveSegments: _(6, 2, 3) });
    return (e.deleteAttribute('uv'), e.translate(0, 0.1, -0.011), e.rotateY(-B / 2), e);
  });
}
const j1 = Y({
    SRX: -2.6,
    SRZ: 0.9,
    ERX: -0.7,
    WR: -0.6,
    TY: -0.5,
    HY: 0.3,
    BX: -0.08,
    BY: -0.02,
    SLX: -0.5,
    SLZ: 0.5,
    ELX: -0.9,
    WL: 0.8,
    LRX: 0.25,
    LLX: -0.3,
  }),
  q1 = Y({
    SRX: -0.85,
    SRZ: -0.5,
    ERX: -0.1,
    WR: 2.15,
    TY: 0.6,
    HY: -0.4,
    BX: 0.22,
    BF: 0.16,
    BY: -0.08,
    SLX: -0.3,
    SLZ: 0.6,
    ELX: -0.8,
    WL: 0.8,
    LRX: 0.5,
    LLX: -0.45,
    KL: 0.3,
  });
W0.tiger = {
  atk: [J0(j1), J0(q1)],
  atk2: [j1, q1],
  cast: Y({
    BX: 0.25,
    BY: -0.08,
    HX: -0.3,
    SRX: 0.4,
    SLX: 0.4,
    SRZ: 0.6,
    SLZ: 0.6,
    ERX: -0.3,
    ELX: -0.3,
    WR: 1,
    WL: 1,
    KR: 0.5,
    KL: 0.5,
    LRX: -0.4,
    LLX: -0.4,
  }),
  castUp: [
    Y({
      SRX: -2.8,
      SLX: -2.8,
      SRZ: 0.55,
      SLZ: 0.55,
      ERX: -0.3,
      ELX: -0.3,
      WR: 0.2,
      WL: 0.2,
      HX: -0.6,
      TX: -0.15,
      BX: -0.15,
      BY: 0.03,
    }),
    Y({
      SRX: -2.55,
      SLX: -2.55,
      SRZ: 0.8,
      SLZ: 0.8,
      ERX: -0.15,
      ELX: -0.15,
      WR: -0.1,
      WL: -0.1,
      HX: -0.75,
      TX: -0.22,
      BX: -0.2,
      BY: 0.05,
      LRZ: 0.22,
      LLZ: 0.22,
    }),
  ],
  spin: Y({
    WR: 1.57,
    WL: 1.57,
    SRZ: 1.45,
    SLZ: 1.45,
    SRX: 0,
    SLX: 0,
    ERX: -0.05,
    ELX: -0.05,
    BX: 0.06,
    LRZ: 0.14,
    LLZ: 0.14,
  }),
  dash3: [
    Y({
      BY: -0.14,
      BX: 0.35,
      LRX: -0.7,
      LLX: -0.7,
      KR: 1.1,
      KL: 1.1,
      SRX: 0.5,
      SLX: 0.5,
      SRZ: 0.4,
      SLZ: 0.4,
      ERX: -0.5,
      ELX: -0.5,
      WR: 1,
      WL: 1,
      HX: -0.3,
    }),
    Y({
      BY: 0.3,
      BX: 0.1,
      BF: 0.45,
      LRX: 0.6,
      LLX: -0.5,
      KR: 0.8,
      KL: 1.2,
      SRX: -2.7,
      SLX: -2.7,
      SRZ: 0.35,
      SLZ: 0.35,
      ERX: -0.4,
      ELX: -0.4,
      WR: -0.4,
      WL: -0.4,
      HX: -0.2,
    }),
    Y({
      BY: -0.16,
      BX: 0.55,
      BF: 0.5,
      LRX: -0.7,
      LLX: 0.3,
      KR: 1,
      KL: 0.4,
      SRX: -1,
      SLX: -1,
      SRZ: -0.1,
      SLZ: -0.1,
      ERX: -0.05,
      ELX: -0.05,
      WR: 2,
      WL: 2,
      HX: 0,
    }),
  ],
};
function ps(t = {}) {
  F0(t);
  const e = !!t.passScale,
    n = 1.85,
    o = e ? 12677430 : 14911791,
    a = 2759186,
    s = 16248800,
    d = 15524032,
    u = 11894068,
    c = 6175780,
    r = 3883344,
    h = 14542058,
    l = D0({
      scale: n,
      tw: 1.3,
      top: o,
      skirt: { color: c, bot: e ? 0.32 : 0.41, len: e ? 0.18 : 0.27, jag: e ? 0.04 : 0.08 },
      legs: { thigh: r, shin: u, foot: o, thick: 1.25 },
      arms: { upper: o, shoulder: o, forearm: o, hand: o, cuff: u, thick: 1.45 },
      face: {
        skin: o,
        eyeColor: 1182212,
        iris: e ? 15376181 : 13168704,
        eyeW: 0.066,
        eyeH: e ? 0.049 : 0.064,
        eyeX: 0.16,
        eyeY: 0.04,
        brow: { color: a, angle: 0.62, r: 0.027, len: 0.1, dy: 0.025 },
        mouth: 'none',
      },
      headGeo: fs,
    }),
    { M: R, torso: S, head: f, rig: X, tw: p } = l;
  f.scale.setScalar(1.05);
  const L = R.t(a);
  (f.add(
    i(
      y('tigerMuzzle', () =>
        H([
          g(k(0.12, 14, 10), [-0.085, -0.15, 0.35], null, [1, 0.8, 0.85]),
          g(k(0.12, 14, 10), [0.085, -0.15, 0.35], null, [1, 0.8, 0.85]),
          g(k(0.1, 12, 8), [0, -0.28, 0.29], null, [1.1, 0.6, 0.9]),
        ]),
      ),
      R.t(s),
      { outline: N },
    ),
  ),
    f.add(
      i(
        y('tigerNose', () => g(k(0.06, 10, 8), [0, -0.07, 0.45], null, [1.3, 0.75, 0.8])),
        R.t(3809824),
      ),
    ),
    f.add(
      i(
        y('tigerMouth', () => g(k(0.09, 12, 8), [0, -0.22, 0.38], null, [1.1, 0.45, 0.6])),
        R.t(5903384),
        { outline: !1 },
      ),
    ),
    f.add(
      i(
        y('tigerFangs', () =>
          H([
            K([-0.06, -0.17, 0.43], [0, -1, 0.15], 0.11, 0.024, 5),
            K([0.06, -0.17, 0.43], [0, -1, 0.15], 0.11, 0.024, 5),
            K([-0.045, -0.27, 0.4], [0, 1, 0.2], 0.06, 0.016, 4),
            K([0.045, -0.27, 0.4], [0, 1, 0.2], 0.06, 0.016, 4),
          ]),
        ),
        R.t(16775920),
        { outline: !1 },
      ),
    ),
    e ||
      f.add(
        i(
          y('tigerRuff', () =>
            H([
              K([-0.33, -0.12, 0.12], [-1, -0.3, 0.1], 0.2, 0.11, 6),
              K([0.33, -0.12, 0.12], [1, -0.3, 0.1], 0.2, 0.11, 6),
              K([-0.3, -0.24, 0.08], [-0.8, -0.8, 0.1], 0.17, 0.09, 6),
              K([0.3, -0.24, 0.08], [0.8, -0.8, 0.1], 0.17, 0.09, 6),
            ]),
          ),
          R.t(s),
          { outline: N },
        ),
      ),
    f.add(
      i(
        y('tigerEars', () =>
          H([
            g(k(0.12, 12, 8), [-0.3, 0.3, -0.05], null, [1, 1, 0.55]),
            g(k(0.12, 12, 8), [0.3, 0.3, -0.05], null, [1, 1, 0.55]),
          ]),
        ),
        R.t(o),
        { outline: N },
      ),
    ),
    m > 0 &&
      f.add(
        i(
          y('tigerEarIn', () =>
            H([
              g(k(0.07, 10, 6), [-0.3, 0.29, 0], null, [1, 1, 0.4]),
              g(k(0.07, 10, 6), [0.3, 0.29, 0], null, [1, 1, 0.4]),
            ]),
          ),
          R.t(s),
          { outline: !1 },
        ),
      ));
  for (const E of [0.3, 0.24, 0.18]) Ce(f, L, 0, E, E === 0.24 ? 0.12 : 0.16, 0.03);
  if ((Ce(f, L, 0, 0.24, 0.03, 0.15), !e))
    for (const E of [-1, 1])
      (Ce(f, L, E * 0.33, 0.12, 0.15, 0.035, E * 0.5),
        Ce(f, L, E * 0.36, 0, 0.12, 0.032, E * 0.3),
        m > 0 && Ce(f, L, E * 0.23, 0.3, 0.12, 0.03, E * 0.9));
  m > 0 &&
    f.add(
      i(
        y('tigerWhiskers', () =>
          H(
            [-1, 1].flatMap((E) =>
              [0, 1, 2].map((Z) =>
                S0([E * 0.15, -0.13 - Z * 0.025, 0.42], [E * 0.42, -0.08 - Z * 0.07, 0.38], 0.006, 4),
              ),
            ),
          ),
        ),
        R.t(16777215),
        { outline: !1 },
      ),
    );
  const x = pt(0.3, p) * s0;
  (S.add(i(k(1, 16, 12), R.t(s), { outline: !1, pos: [0, 0.3, x - 0.07], scale: [0.2, 0.2, 0.1] })),
    S.add(
      i(
        y('tigerBodyStripes|' + p, () => {
          const E = new R0(),
            Z = [];
          for (const [A, G, F] of [
            [1.25, 0.3, 0.5],
            [1.4, 0.15, 0.4],
            [-1.25, 0.3, -0.5],
            [-1.4, 0.15, -0.4],
            [2.6, 0.35, 0.3],
            [-2.6, 0.35, -0.3],
            [3, 0.2, 0.2],
            [-3, 0.2, -0.2],
          ].slice(0, m ? 8 : 4))
            (Vt(E, A, G, p, 0.004),
              E.rotateZ(F),
              E.updateMatrix(),
              Z.push(f0(0.2, 0.04, 0.012).clone().applyMatrix4(E.matrix)));
          return H(Z);
        }),
        L,
        { outline: !1 },
      ),
    ));
  for (const E of [l.shR, l.shL])
    E.add(
      i(
        y('tigerArmStripes', () =>
          H([
            g(bt(0.07, 0.016, 7), [0, -0.06, 0], [0.3, 0, 0]),
            g(bt(0.066, 0.016, 7), [0, -0.12, 0], [-0.2, 0, 0]),
          ]),
        ),
        L,
        { outline: !1, scale: 1.45 },
      ),
    );
  for (const E of [l.elR, l.elL])
    E.add(
      i(
        y('tigerForeStripe', () => g(bt(0.06, 0.015, 7), [0, -0.05, 0], [0.25, 0, 0])),
        L,
        { outline: !1, scale: 1.45 },
      ),
    );
  (S.add(
    i(
      y('tigerHarness|' + p, () =>
        H([
          g(v0(0.28 * p, 0.03, 5, 28), [0, 0.25, 0], [B / 2, 0.62, 0], [1, s0, 1]),
          g(v0(0.28 * p, 0.03, 5, 28), [0, 0.25, 0], [B / 2, -0.62, 0], [1, s0, 1]),
          g(v0(0.3 * p, 0.05, 6, 28), [0, 0.02, 0], [B / 2, 0, 0], [1, s0, 1]),
        ]),
      ),
      R.t(c),
    ),
  ),
    S.add(
      i(
        y('tigerBronze|' + p, () =>
          H([
            g(b0(0.11, 0.11, 0.035, 12), [0, 0.25, x + 0.03], [B / 2, 0, 0]),
            g(f0(0.18, 0.11, 0.04), [0, 0.02, pt(0.02, p) * s0 + 0.05]),
          ]),
        ),
        R.t(u),
        { outline: N },
      ),
    ),
    S.add(
      i(
        y('tigerSkull', () =>
          H([
            g(k(0.075, 12, 8), [0, 0.27, x + 0.07], null, [1, 0.9, 0.7]),
            g(f0(0.07, 0.04, 0.05), [0, 0.21, x + 0.065]),
          ]),
        ),
        R.t(d),
        { outline: N },
      ),
    ),
    m > 0 &&
      S.add(
        i(
          y('tigerSkullEyes', () =>
            H([g(k(0.018, 6, 5), [-0.028, 0.28, x + 0.12]), g(k(0.018, 6, 5), [0.028, 0.28, x + 0.12])]),
          ),
          i0(1708560),
          { outline: !1 },
        ),
      ),
    S.add(
      i(
        y('tigerToothNecklace', () => {
          const E = [g(v0(0.22, 0.014, 4, 18), [0, 0, 0], [B / 2 + 0.25, 0, 0])];
          for (let Z = -3; Z <= 3; Z++) {
            if (!m && Z % 2) continue;
            const A = Z * 0.3,
              G = Math.sin(A) * 0.22,
              F = Math.cos(A) * 0.22 * Math.cos(0.25),
              D = -Math.cos(A) * 0.22 * Math.sin(0.25);
            E.push(K([G, D, F], [G * 0.3, -1, F * 0.3], 0.09, 0.022, 5));
          }
          return H(E);
        }),
        R.t(d),
        { pos: [0, 0.43, 0.02] },
      ),
    ),
    e || l.shL.add(i(Ke(), R.t(u), { pos: [0.03, 0.01, 0], rot: [0, 0, -0.35], scale: 1.3, outline: N })),
    l.shL.add(
      i(
        y('tigerSpaulderBones', () =>
          H([
            ...Ye(
              [
                [0.05, 0.12, 0.04],
                [0.14, 0.24, 0.06],
                [0.2, 0.36, 0],
              ],
              0.035,
              0.012,
              6,
            ),
            ...Ye(
              [
                [0.08, 0.1, -0.06],
                [0.2, 0.18, -0.1],
                [0.3, 0.26, -0.18],
              ],
              0.03,
              0.01,
              6,
            ),
          ]),
        ),
        R.t(d),
        { outline: N },
      ),
    ));
  const b = [];
  let w = X;
  for (let E = 0; E < 3; E++) {
    const Z = t0(new W());
    (Z.position.set(0, E ? 0 : -0.04, E ? -0.25 : -0.3),
      w.add(Z),
      b.push(Z),
      (w = Z),
      Z.add(i(C0(0.062 - E * 0.01, 0.2), R.t(E === 2 ? a : o), { pos: [0, 0, -0.125], rot: [B / 2, 0, 0] })),
      E < 2 &&
        Z.add(
          i(
            y('tigerTailBand' + E, () => g(bt(0.062 - E * 0.01, 0.02, 7), [0, 0, -0.15], [B / 2, 0, 0])),
            L,
            { outline: !1 },
          ),
        ));
  }
  for (const E of ['R', 'L']) {
    const Z = new W();
    (l['hand' + E].add(Z),
      (l['weapon' + E] = Z),
      Z.add(
        i(
          y('tigerHilt', () =>
            H([
              new l0(0.03, 0.03, 0.2, _(7, 4, 5)),
              g(new l0(0.08, 0.08, 0.025, _(10, 6, 7)), [0, 0.1, 0], null, [1, 1, 0.7]),
              g(k(0.04, 8, 6), [0, -0.11, 0]),
            ]),
          ),
          R.t(u),
        ),
      ),
      Z.add(i(Di(), R.t(h), { outline: N })),
      m > 0 &&
        Z.add(
          i(
            y('tigerDaoRing', () => g(v0(0.03, 0.009, 4, 10), [0, 0.38, -0.05], [0, B / 2, 0])),
            R.t(u),
            { outline: !1 },
          ),
        ));
  }
  const M = new R0();
  return (
    M.position.set(0, 0.88, 0.04),
    l.weaponR.add(M),
    (l.anchors.weaponTip = M),
    l.sec.push((E) => {
      const Z = E.time + E.seed,
        A = E.run,
        G = 2.4 + A * 4,
        F = 0.35;
      for (let D = 0; D < 3; D++)
        ((b[D].rotation.x = (D ? 0.35 : 0.5) * (1 - A * 0.5) + Math.sin(Z * 1.3 - D * 0.6) * 0.15),
          (b[D].rotation.y = Math.sin(Z * G - D * 0.9) * F * (1 + D * 0.25)));
    }),
    mn(Te, l, {
      style: 'tiger',
      radius: 0.9,
      holdR: !0,
      holdL: !0,
      runHz: 1.6,
      stride: 0.85,
      lean: 1.5,
      deadLift: 0.32,
      rest: Y({
        SRX: -0.35,
        SRZ: 0.5,
        ERX: -0.85,
        WR: 0.7,
        SLX: -0.35,
        SLZ: 0.5,
        ELX: -0.85,
        WL: 0.7,
        BX: 0.1,
        BY: -0.03,
        KR: 0.3,
        KL: 0.3,
        LRX: -0.18,
        LLX: -0.12,
        HX: -0.06,
      }),
      opts: t,
      key: 'tigerVanguard',
    })
  );
}
const Gi = Y({
  BX: 0.45,
  BY: -0.1,
  BF: 0.2,
  HX: 0.45,
  TX: 0.15,
  SRX: 0.6,
  SLX: 0.6,
  SRZ: 0.35,
  SLZ: 0.35,
  ERX: -0.5,
  ELX: -0.4,
  WR: 1.6,
  LRX: -0.85,
  KR: 0.75,
  LLX: 0.85,
  KL: 0.35,
});
W0.bull = {
  atk: [co, uo],
  atk2: [Qn, t1],
  cast: Y({
    SRX: -0.4,
    SRZ: 0.9,
    SLX: -0.5,
    SLZ: 1,
    ERX: -0.4,
    ELX: -0.4,
    WR: 0.5,
    HX: -0.45,
    TX: -0.15,
    BX: -0.1,
  }),
  castUp: [vn, Cn],
  spin: Y({ WR: 1.57 }, U0),
  dash: Gi,
};
function J1(t) {
  return [
    [t * 0.3, 0.2, 0],
    [t * 0.55, 0.23, 0],
    [t * 0.75, 0.34, 0.06],
    [t * 0.84, 0.53, 0.17],
    [t * 0.78, 0.71, 0.3],
    [t * 0.65, 0.81, 0.38],
  ];
}
function Wt(t, e, n) {
  const o = (a) => (0.84 + 0.16 * Math.min(1, 5 * a)) * (1 - 0.96 * a ** 1.55);
  return Ze(
    t.map((a) => new X0(...a)),
    (a) => e * o(a),
    (a) => n * o(a),
    _(7, 3, 4),
    _(7, 4, 5),
    void 0,
    Pe(e, n),
  );
}
function z5(t, e) {
  for (let n = 0; n < 3; n++) {
    const o = y('oxMane' + n, () => {
      const a = [],
        s = _(11, 5, 7),
        d = 0.28 - 0.22 * n;
      for (let u = 0; u < s; u++) {
        const c = (u / (s - 1) - 0.5) * 3.72 + 0.13 * (n % 2 ? 1 : -1),
          r = Math.sin(c),
          h = -Math.cos(c),
          l = 0.075 * Math.sin(u * 11 + n * 4);
        a.push(
          Wt(
            [
              [0.31 * r, d, 0.3 * h],
              [0.45 * r, d + 0.065, 0.42 * h - 0.055],
              [0.5 * r + 0.04, d - 0.018 + l, 0.49 * h - 0.14],
              [(0.535 + l) * r + 0.085, d + 0.026 - 0.11 * n + l, 0.52 * h - 0.37 + l],
            ],
            0.34 - 0.04 * n,
            0.2,
          ),
        );
      }
      if (n === 0)
        for (let u = -2; u <= 2; u++) {
          const c = u * 0.094,
            r = 0.56 - Math.abs(c) * 0.88 + 0.075 * Math.sin(u * 8);
          a.push(
            Wt(
              [
                [c, 0.25, 0.22],
                [c, 0.43, 0.145],
                [c * 1.35 - 0.063, r, 0.034],
                [c * 1.7 - 0.145, r - 0.035, -0.29 - 0.085 * Math.cos(u * 7)],
              ],
              0.185,
              0.13,
            ),
          );
        }
      if (n === 1)
        for (const u of [-1, 1])
          (a.push(
            Wt(
              [
                [u * 0.075, 0.09, 0.4],
                [u * 0.15, 0.15, 0.4],
                [u * 0.29, 0.19, 0.31],
                [u * 0.46, 0.15, 0.14],
              ],
              0.095,
              0.09,
            ),
          ),
            a.push(
              Wt(
                [
                  [u * 0.15, -0.12, 0.39],
                  [u * 0.26, -0.13, 0.35],
                  [u * 0.38, -0.17, 0.3],
                  [u * 0.53, -0.34, 0.14],
                ],
                0.14,
                0.13,
              ),
            ));
      if (n === 2)
        for (let u = -2; u <= 2; u++) {
          const c = u * 0.083;
          a.push(
            Wt(
              [
                [c, -0.24, 0.29],
                [c * 1.3, -0.34, 0.31],
                [c * 1.55, -0.42, 0.31],
                [c * 2, -0.53 + 0.1 * Math.abs(u), 0.39],
              ],
              0.165,
              0.125,
            ),
          );
        }
      return H(a);
    });
    t.add(Ve(u0(i(o, e.t([5322288, 7884859, 3613985][n]), { outline: !1 }), 0.54)));
  }
}
function I5(t, e) {
  for (const n of [-1, 1]) {
    const o = new Nn(
        [
          [0.27, 0.2, 0.01],
          [0.54, 0.23, -0.035],
          [0.76, 0.32, -0.02],
          [0.91, 0.5, 0.04],
          [0.91, 0.67, 0.15],
          [0.78, 0.8, 0.275],
          [0.65, 0.81, 0.36],
        ].map(([c, r, h]) => new X0(c * n, r, h)),
      ),
      a = (c) => 0.155 * (1 - 0.8 * c - 0.19 * c * c),
      s = y('passHorn' + n, () => {
        const c = Ze(
            o.points,
            (R) => a(R) * 2,
            (R) => a(R) * 2,
            _(22, 9, 14),
            _(12, 6, 8),
            new X0(0, 0.62, 0),
            1,
          ),
          r = c.attributes.uv,
          h = new Float32Array(r.count * 3),
          l = o.getLength();
        for (let R = 0; R < r.count; R++) {
          const S = r.getY(R) / l,
            f = r.getX(R),
            X = 0.041 * Math.cos(31 * f + 8 * S + n),
            p = 1 - 0.9 * m0(0.65, 1, S + X),
            L = 0.54 + 0.58 * m0(0, 0.44, S);
          h.set([L * p, L * p ** 1.32, L * p ** 1.5], 3 * R);
        }
        return c.setAttribute('vcol', new Q0(h, 3));
      });
    t.add(Y0(u0(i(s, e.t(15123356), { outline: N }), 0.44), 'wood', [2, 2], 0.65));
    const d = y('passHornBands' + n, () =>
      H(
        [0.14, 0.22, 0.34, 0.48, 0.6, 0.71, 0.8].map((c, r) => {
          const h = r < 2 ? 0.028 : 0.009;
          return S0(
            o.getPointAt(c - h).toArray(),
            o.getPointAt(c + h).toArray(),
            a(c - h) + 0.01,
            10,
            a(c + h) + 0.008,
          );
        }),
      ),
    );
    t.add(u0(i(d, e.t(8937540), { outline: !1 }), 0.78));
    const u = y('passHornMount' + n, () =>
      S0(
        o.getPointAt(0.158).toArray(),
        o.getPointAt(0.211).toArray(),
        a(0.158) + 0.014,
        _(15, 7, 10),
        a(0.211) + 0.014,
      ),
    );
    t.add(Y0(u0(i(u, e.t(14196051), { outline: !1 }), 0.94), 'engrave', [4, 1], 0.83, 16768155));
  }
  (t.add(
    i(
      y('oxSnarl', () => g(k(0.135, 12, 8), [0, -0.25, 0.396], null, [1.25, 0.65, 0.85])),
      e.t(3149581),
      { outline: !1 },
    ),
  ),
    t.add(
      i(
        y('oxFangs', () =>
          H([-1, 1].map((n) => K([n * 0.125, -0.19, 0.47], [-n * 0.1, -1, 0.22], 0.11, 0.031, 6))),
        ),
        e.t(16770225),
        { outline: !1 },
      ),
    ));
}
function P5(t, e) {
  t.torso.add(u0(i(Je(t.tw, [0.105, 0.18, 0.26, 0.34]), e.t(6108199), { outline: !1 }), 0.74));
  for (const [o, a] of [
    [t.elR, t.kneeR],
    [t.elL, t.kneeL],
  ]) {
    (o.add(u0(i(b0(0.139, 0.119, 0.13, 13), e.t(7291955), { pos: [0, -0.054, 0], outline: !1 }), 0.64)),
      a.add(u0(i(b0(0.133, 0.118, 0.129, 14), e.t(8473909), { pos: [0, -0.044, 0], outline: !1 }), 0.66)));
    for (const s of [-0.09, 0.01])
      (o.add(
        u0(
          i(c0(0.13, 0.017, 5, 12), e.t(14328147), { pos: [0, s, 0], rot: [B / 2, 0, 0], outline: !1 }),
          0.92,
        ),
      ),
        a.add(
          u0(
            i(c0(0.126, 0.012, 5, 12), e.t(11894092), { pos: [0, s, 0], rot: [B / 2, 0, 0], outline: !1 }),
            0.9,
          ),
        ));
  }
  const n = [];
  for (let o = -1; o <= 1; o++) {
    const a = t0(new W());
    (t.torso.add(a), a.position.set(0.235 * o, 0.41, -0.26));
    const s = y('oxCloth' + o, () => {
      const d = new Q1(1, 1, 6, _(16, 6, 10)),
        u = d.attributes.position;
      for (let r = 0; r < u.count; r++) {
        const h = u.getX(r),
          l = 0.5 - u.getY(r),
          R = (r % 7 === 2 || r % 7 === 5 ? 0.2 : 0.04) * l ** 7;
        u.setXYZ(
          r,
          0.33 * h * (1 - 0.48 * l * l) + 0.19 * o * l + 0.075 * Math.sin(l * 6 + o) * l,
          0.13 * Math.sin(l * 7 + o * 0.83) + 0.18 * l + 0.06 * Math.cos(h * 8 + o + l * 4),
          -l * (1.82 - 0.23 * o + 0.25 * h) + R,
        );
      }
      const c = new Float32Array(u.count * 3);
      for (let r = 0; r < u.count; r++) {
        const h = 1 - d.attributes.uv.getY(r),
          l = r % 7 === 0 || r % 7 === 6,
          R = 0.66 + 0.55 * h;
        c.set(l ? [2.25, 5.8, 2.7] : [R, R * 0.84, R * 0.82], 3 * r);
      }
      return (d.setAttribute('vcol', new Q0(c, 3)), d.computeVertexNormals(), d);
    });
    (a.add(
      Y0(
        u0(i(s, e.t(o ? 10494755 : 12531248, { side: _0 }), { outline: !1 }), 0.44),
        'brocade',
        [1, 5],
        0.72,
        13271882,
      ),
    ),
      n.push(a));
  }
  t.sec.push((o) => {
    const a = o.time + o.seed;
    for (let s = 0; s < n.length; s++)
      n[s].rotation.set(
        -0.1 + 0.14 * Math.sin(a * 4 + s) - 0.19 * o.run + 0.52 * o.fury,
        (0.15 + 0.15 * o.fury) * (1 - s) + 0.09 * Math.cos(a * 3 + s),
        0.35 * Math.sin(a * 3.7 + s),
      );
  });
  for (const [o, a] of [
    [t.shR, -1],
    [t.shL, 1],
  ])
    for (let s = 0; s < 3; s++) {
      const d = a * (0.08 - 0.022 * s),
        u = 0.07 - 0.096 * s,
        c = 2.01 - 0.13 * s,
        r = [0, 0, -a * 0.29];
      if (m && s < 2)
        for (let h = -2; h <= 2; h++) {
          const l = h * 0.55;
          o.add(
            u0(
              i(k(0.023, 7, 5), e.t(14857591), {
                pos: [
                  d + a * 0.143 * c * Math.cos(l),
                  u + 0.046 - 0.29 * 0.143 * c * Math.cos(l),
                  0.144 * c * Math.sin(l),
                ],
                outline: !1,
              }),
              0.9,
            ),
          );
        }
      (o.add(
        Y0(
          u0(
            i(Ke(), e.t([8205097, 9985083, 5649706][s]), {
              pos: [d, u, 0],
              rot: r,
              scale: [c, 0.79 * c, c],
              outline: N,
            }),
            0.82,
          ),
          'engrave',
          [5, 1.1],
          0.89,
          15907939,
        ),
      ),
        o.add(
          u0(
            i(c0(0.15 * c, 0.016, 5, 22), e.t(13605207), {
              pos: [d, u - 0.019, 0],
              rot: [B / 2, -a * 0.29, 0],
              outline: !1,
            }),
            0.95,
          ),
        ));
    }
}
function Ls(t = {}) {
  F0(t);
  const e = 2.2,
    n = !!t.passScale,
    o = n ? 4796457 : 3943464,
    a = 9202778,
    s = 15326402,
    d = 3811876,
    u = n ? 11959107 : 14723644,
    c = n ? 8400931 : 11150109,
    r = n ? 4402728 : 7213588,
    h = 6033172,
    l = 3026998,
    R = D0({
      scale: e,
      tw: 1.5,
      top: c,
      skirt: { color: r, bot: n ? 0.335 : 0.4, len: n ? 0.192 : 0.3, jag: n ? 0.065 : 0 },
      legs: { thigh: 2761252, shin: c, foot: l, sole: 1579036, thick: 1.4 },
      arms: { upper: o, shoulder: o, forearm: o, hand: o, cuff: u, thick: 1.7 },
      face: {
        skin: o,
        eyeColor: 1181188,
        iris: 16752672,
        eyeW: 0.062,
        eyeH: 0.058,
        eyeX: 0.165,
        eyeY: 0.05,
        brow: { color: 15255696, angle: 0.62, r: 0.028, len: 0.11, dy: 0.02 },
        mouth: 'none',
      },
      headGeo: () =>
        y('bullHead', () => g(m === 0 ? new He(de, 12, 8) : k(de, 32, 24), null, null, [1.08, Bt, st])),
    }),
    { M: S, torso: f, head: X, rig: p, tw: L } = R;
  (X.add(
    i(
      y('bullMuzzle', () => g(k(0.2, 18, 12), [0, -0.15, 0.32], null, [1.28, 0.85, 0.95])),
      S.t(a),
      { outline: N },
    ),
  ),
    X.add(
      i(
        y('bullNostrils', () =>
          H([
            g(k(0.035, 8, 6), [-0.08, -0.14, 0.5], null, [1, 1.3, 0.6]),
            g(k(0.035, 8, 6), [0.08, -0.14, 0.5], null, [1, 1.3, 0.6]),
          ]),
        ),
        i0(1707018),
        { outline: !1 },
      ),
    ),
    X.add(
      i(
        y('bullRing', () => g(v0(0.075, 0.017, 5, 16, 8), [0, -0.23, 0.51], [0, 0, 0])),
        S.t(u),
      ),
    ),
    n
      ? I5(X, S)
      : (X.add(
          i(
            y('bullHorns', () => H([...Ye(J1(-1), 0.1, 0.035, 9), ...Ye(J1(1), 0.1, 0.035, 9)])),
            S.t(s),
            { outline: N },
          ),
        ),
        X.add(
          i(
            y('bullHornTips', () =>
              H([
                K([-0.69, 0.79, 0.36], [0.7, 0.35, 0.5], 0.12, 0.034, 6),
                K([0.69, 0.79, 0.36], [-0.7, 0.35, 0.5], 0.12, 0.034, 6),
              ]),
            ),
            S.t(d),
            { outline: N },
          ),
        )),
    X.add(
      i(
        y('bullEars', () =>
          H([
            g(k(0.11, 12, 8), [-0.42, 0.02, 0], [0, 0, 0.6], [1.6, 0.55, 0.8]),
            g(k(0.11, 12, 8), [0.42, 0.02, 0], [0, 0, -0.6], [1.6, 0.55, 0.8]),
          ]),
        ),
        S.t(o),
        { outline: N },
      ),
    ),
    n ||
      (X.add(
        i(
          y('bullDiadem', () =>
            H([
              g(v0(0.405, 0.035, 5, 30, 12), [0, 0.17, 0], [B / 2 + 0.18, 0, 0]),
              K(gt(0, 0.24, -0.02), [0, 1, 0.35], 0.24, 0.09, 6),
              K(gt(-0.13, 0.22, -0.02), [-0.3, 1, 0.3], 0.16, 0.06, 5),
              K(gt(0.13, 0.22, -0.02), [0.3, 1, 0.3], 0.16, 0.06, 5),
            ]),
          ),
          S.t(u),
          { outline: N },
        ),
      ),
      X.add(
        i(h0(0.055, 6, 2), $0(1.7, 0.25, 0.05), {
          outline: !1,
          cast: !1,
          pos: gt(0, 0.19, 0.04),
          scale: [1, 1.2, 0.6],
        }),
      )));
  const x = t0(new W());
  if ((X.add(x), n)) z5(x, S);
  else {
    const F = $0(1.15, 0.2, 0),
      D = $0(1.5, 0.85, 0.05);
    (x.add(
      i(
        y('bullFireO', () => {
          const $ = [],
            o0 = m ? 9 : 6;
          for (let U = 0; U < o0; U++) {
            const v = -B * 0.75 + (U / (o0 - 1)) * B * 1.5,
              C = Math.sin(v),
              O = Math.cos(v);
            $.push(
              K(
                [C * 0.3, 0.12 + (1 - Math.abs(C)) * 0.12, -Math.abs(O) * 0.3 - 0.05],
                [C * 0.6, 1, -0.6],
                0.3 + (U % 2) * 0.12,
                0.11,
                6,
              ),
            );
          }
          return (
            $.push(
              K([0, -0.3, 0.3], [0, -0.35, 1], 0.32, 0.12, 6),
              K([-0.12, -0.28, 0.27], [-0.4, -0.6, 0.8], 0.26, 0.09, 5),
              K([0.12, -0.28, 0.27], [0.4, -0.6, 0.8], 0.26, 0.09, 5),
            ),
            H($)
          );
        }),
        F,
        { outline: !1, cast: !1 },
      ),
    ),
      m > 0 &&
        x.add(
          i(
            y('bullFireI', () =>
              H([
                K([0, 0.25, -0.3], [0, 1, -0.6], 0.34, 0.08, 5),
                K([-0.2, 0.2, -0.25], [-0.4, 1, -0.5], 0.28, 0.07, 5),
                K([0.2, 0.2, -0.25], [0.4, 1, -0.5], 0.28, 0.07, 5),
                K([0, -0.3, 0.32], [0, -0.3, 1], 0.22, 0.07, 5),
              ]),
            ),
            D,
            { outline: !1, cast: !1 },
          ),
        ));
  }
  const b = new R0();
  (b.position.set(0, 0.35, -0.3), x.add(b));
  const w = pt(0.28, L) * s0;
  if (
    (f.add(
      i(
        ze(
          'bullTrim',
          L,
          [
            [
              [-0.9, 0.44],
              [-0.5, 0.36],
              [0, 0.32],
              [0.5, 0.36],
              [0.9, 0.44],
            ],
            [
              [-0.8, 0.12],
              [-0.4, 0.1],
              [0, 0.09],
              [0.4, 0.1],
              [0.8, 0.12],
            ],
          ],
          0.05,
        ),
        S.t(u),
        { outline: !1 },
      ),
    ),
    f.add(
      i(
        y('bullMedallion', () =>
          H([
            g(b0(0.12, 0.12, 0.04, 14), [0, 0.24, w + 0.03], [B / 2, 0, 0]),
            K([-0.06, 0.3, w + 0.04], [-0.5, 1, 0.2], 0.08, 0.025, 4),
            K([0.06, 0.3, w + 0.04], [0.5, 1, 0.2], 0.08, 0.025, 4),
          ]),
        ),
        S.t(u),
        { outline: N },
      ),
    ),
    f.add(
      i(
        y('bullMedEyes', () =>
          H([g(h0(0.022, 5, 1), [-0.04, 0.25, w + 0.06]), g(h0(0.022, 5, 1), [0.04, 0.25, w + 0.06])]),
        ),
        $0(1.8, 0.4, 0.05),
        { outline: !1, cast: !1 },
      ),
    ),
    f.add(i(c0(0.3 * L, 0.06, 6, 28), S.t(u), { pos: [0, 0.01, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] })),
    n)
  )
    P5(R, S);
  else {
    p.add(
      i(c0(0.4 * L, 0.03, 5, 28, 12), S.t(u), { pos: [0, -0.23, 0], rot: [B / 2, 0, 0], scale: [1, s0, 1] }),
    );
    for (const [F, D] of [
      [R.shR, -1],
      [R.shL, 1],
    ])
      (F.add(i(Ke(), S.t(u), { pos: [D * 0.03, 0.02, 0], rot: [0, 0, -D * 0.35], scale: 1.6, outline: N })),
        F.add(
          i(
            y('bullPauldronFlames', () =>
              H([
                K([0.03, 0.2, 0], [0.25, 1, 0], 0.2, 0.05, 5),
                K([0.15, 0.13, 0.08], [0.8, 0.7, 0.3], 0.16, 0.04, 5),
                K([0.15, 0.13, -0.08], [0.8, 0.7, -0.3], 0.16, 0.04, 5),
              ]),
            ),
            S.t(c),
            { scale: [D, 1, 1], outline: N },
          ),
        ));
  }
  const M = y('bullCape', () => {
      const F = new l0(0.34, 0.42, 0.42, _(10, 5, 7), 1, !0, B * 0.62, B * 0.76);
      return (F.translate(0, -0.21, 0), F);
    }),
    E = t0(new W());
  (E.position.set(0, 0.44, 0.02), f.add(E), n || E.add(i(M, S.t(h, { side: _0 }), { outline: N })));
  const Z = t0(new W());
  (Z.position.set(0, -0.4, -0.02),
    E.add(Z),
    n || Z.add(i(M, S.t(h, { side: _0 }), { outline: N, scale: [1.12, 1.05, 1.12] })),
    n ||
      Z.add(
        i(
          y('bullCapeHem', () =>
            g(new l0(0.47, 0.47, 0.04, _(10, 5, 7), 1, !0, B * 0.62, B * 0.76), [0, -0.44, 0]),
          ),
          S.t(u, { side: _0 }),
          { outline: !1 },
        ),
      ));
  const A = new W();
  (R.handR.add(A),
    (R.weaponR = A),
    A.add(
      i(
        y('bullCudgel', () =>
          H([
            g(new l0(0.05, 0.045, 1.7, _(10, 6, 7)), [0, 0.12, 0]),
            g(new l0(0.11, 0.09, 0.3, _(10, 6, 8)), [0, 1.07, 0]),
            ...(m
              ? [0, 1, 2, 3, 4, 5].map((F) =>
                  g(
                    f0(0.05, 0.26, 0.07),
                    [Math.cos((F * B) / 3) * 0.11, 1.07, Math.sin((F * B) / 3) * 0.11],
                    [0, (-F * B) / 3, 0],
                  ),
                )
              : [g(f0(0.3, 0.22, 0.05), [0, 1.07, 0]), g(f0(0.05, 0.22, 0.3), [0, 1.07, 0])]),
            K([0, 1.22, 0], [0, 1, 0], 0.14, 0.07, 6),
          ]),
        ),
        S.t(l),
        { outline: N },
      ),
    ),
    A.add(
      i(
        y('bullCudgelBands', () =>
          H([0.9, 1.24, 0.3, -0.18, -0.68].map((F) => g(new l0(0.068, 0.068, 0.06, _(10, 6, 7)), [0, F, 0]))),
        ),
        S.t(u),
      ),
    ));
  const G = new R0();
  return (
    G.position.set(0, 1.3, 0),
    A.add(G),
    (R.anchors.weaponTip = G),
    (R.anchors.mane = b),
    R.sec.push((F) => {
      const D = F.time + F.seed,
        $ = F.run;
      if (n) {
        x.rotation.x = 0.025 * Math.sin(D * 6) + 0.055 * $;
        return;
      }
      (x.scale.set(
        1 + 0.05 * Math.sin(D * 13),
        1 + 0.12 * Math.sin(D * 9 + 1) * Math.sin(D * 4.1),
        1 + 0.06 * Math.sin(D * 11),
      ),
        (E.rotation.x = 0.12 + $ * 0.55 + Math.sin(D * 1.6) * 0.04 + Math.sin(D * 8) * 0.04 * $),
        (Z.rotation.x = 0.06 + $ * 0.35 + Math.sin(D * 1.6 - 0.8) * 0.07 + Math.sin(D * 9 - 1) * 0.08 * $));
    }),
    mn(Te, R, {
      style: 'bull',
      passHeads: 2.76,
      radius: 1.15,
      holdR: !0,
      runHz: 1.15,
      stride: 0.7,
      lean: 1.4,
      deadLift: 0.36,
      rest: Y(
        n
          ? {
              BX: 0.05,
              BY: -0.175,
              BYAW: -0.77,
              TX: -0.19,
              TY: 0.16,
              HX: -0.075,
              HY: 0.53,
              SLX: -0.8,
              ELX: -0.5,
              SLZ: 0.85,
              SRX: 0.04,
              ERX: -1.26,
              SRZ: 0.63,
              WR: -1.08,
              LRZ: 0.72,
              LRX: 0.07,
              KR: 0.29,
              LLZ: 0.74,
              LLX: -1.16,
              KL: 0.81,
            }
          : {
              SRX: -0.65,
              ERX: -1.6,
              SRZ: 0.3,
              WR: -0.95,
              SLZ: 0.4,
              SLX: -0.1,
              ELX: -0.5,
              BX: -0.05,
              TX: -0.06,
              HX: 0.04,
              LRZ: 0.1,
              LLZ: 0.1,
            },
      ),
      opts: t,
      key: 'bullKing',
    })
  );
}
const U5 = {
    hero: Mt,
    bandit: Go,
    archer: vo,
    boss: Oo,
    wolf: zo,
    elder: Io,
    captain: Uo,
    guard: $o,
    teaLady: jo,
    brute: qo,
    runner: Qo,
    bomber: ts,
    shaman: es,
    wolfKing: ns,
    boar: os,
    hawk: as,
    monkey: is,
    fox: ss,
    assassin: rs,
    puppet: us,
    mutant: cs,
    spawnling: ds,
    bearKing: hs,
    tigerVanguard: ps,
    bullKing: Ls,
    heroThieulam: (t = {}) => Mt({ ...t, sect: 'thieulam' }),
    heroVodang: (t = {}) => Mt({ ...t, sect: 'vodang' }),
    heroNgami: (t = {}) => Mt({ ...t, sect: 'ngami' }),
    heroNgudoc: (t = {}) => Mt({ ...t, sect: 'ngudoc' }),
    heroBong: (t = {}) => Mt({ ...t, sect: 'caibang', build: 'bong' }),
    heroThieulamQuyen: (t = {}) => Mt({ ...t, sect: 'thieulam', build: 'quyen' }),
    heroVodangKhi: (t = {}) => Mt({ ...t, sect: 'vodang', build: 'khi' }),
    heroNgamiKiem: (t = {}) => Mt({ ...t, sect: 'ngami', build: 'kiem' }),
    heroNgudocDao: (t = {}) => Mt({ ...t, sect: 'ngudoc', build: 'dao' }),
  },
  Te = {
    carrySway: We,
    leftCarrySway: Ua,
    wideCarry: ja,
    CB_WALK: qa,
    TL_WALK: _2,
    SWORD_RUN: a1,
    NG_WALK: $a,
    DAO_WALK: Va,
    get DETAIL() {
      return un;
    },
    get LV() {
      return m;
    },
    get PARITY() {
      return ka;
    },
    get WEAR() {
      return Tt;
    },
    gl: u0,
    ss: m0,
    shapedRevolve: xe,
    shapedSphere: ee,
    tintBy: Fo,
    tintRatio: x5,
    olk: oe,
    lockTube: Ze,
    blendTo: Dt,
    upperArmGeo: k1,
    forearmGeo: A1,
    handGeo: Ga,
    pt: Gt,
    ptRaw: Y0,
    hairy: Ve,
    patScale: Tn,
    seamNormals: Se,
    HAIR_UV: Pe,
    passLock: Wt,
    setWinter: na,
    getWinter: oa,
    winterOf: $e,
    furRollGeo: jt,
    capeletGeo: Ca,
    insideOut: Oa,
    wCollar: qt,
    wCapelet: ke,
    wCloak: qe,
    cloakSwing: Na,
    wHeadBand: bn,
    wHat: wo,
    wEarFlaps: gn,
    wBootCuffs: me,
    wSleeveCuffs: Mo,
    mergeGeometries: ln,
    toon: Wn,
    part: i,
    outlineThin: N,
    outlineMed: M0,
    outlineThick: Vs,
    PI: B,
    AY: wn,
    _v1: Ot,
    _q1: zn,
    _e1: R1,
    smooth: j,
    LEVEL_IDX: cn,
    LEVEL_NAME: dn,
    GEO: S1,
    sg: _,
    sph: k,
    cyl: b0,
    capsule: C0,
    boxG: f0,
    coneG: Xt,
    torusG: K0,
    circleG: B0,
    sphPart: lt,
    gem: h0,
    bandG: bt,
    torusRaw: v0,
    ringG: c0,
    HEAD_R: de,
    HA: et,
    BASIC: fn,
    STANDIN: m1,
    J: t0,
    OUTLINE_COLOR: xr,
    OUTLINE_TH: aa,
    MAT: x0,
    GHOST_U: w1,
    KIND_MAT: ao,
    FLASH_OF: br,
    BAKED: Hn,
    _mRel: Ge,
    _p: on,
    CHN: Pn,
    NCH: re,
    CI: ro,
    PAIRS: ua,
    NEGS: fa,
    CAST: vt,
    CU_RAISE: se,
    CU_SLAM: ae,
    SPIN: U0,
    HIT: M1,
    DASH: pn,
    DEAD: pe,
    PALM_W: Fn,
    PALM_S: Dn,
    SAB_W: pa,
    SAB_S: La,
    SAB2_W: Xa,
    SAB2_S: Ra,
    BOW_W: b1,
    BOW_S: g1,
    BL_W: co,
    BL_S: uo,
    BL2_W: Qn,
    BL2_S: t1,
    BL_UP: Sa,
    BL_SLAM: xa,
    SP_W: y1,
    SP_S: B1,
    ST_W: Ln,
    ST_S: Xn,
    STYLES: W0,
    _qa: E1,
    W_ATK_W: wa,
    W_ATK_S: Ma,
    W_HOWL: Y1,
    W_POUNCE: ho,
    W_SPIN: e1,
    W_HIT: n1,
    W_DASH: ba,
    W_HOWL_UP: ga,
    W_CROUCH: po,
    W_LEAP: ya,
    W_LAND: Ba,
    W_DEAD: o1,
    QUAD_WOLF: Lo,
    QUAD_WOLF_KING: Ea,
    ACTIONS: Ha,
    PELVIS_Y: Ro,
    TORSO_PROFILE: an,
    TORSO_SZ: s0,
    TORSO_PROFILE_MID: Aa,
    TORSO_PROFILE_LOW: Wa,
    quadG: ht,
    hoodShell: xo,
    maskGeo: s1,
    HERO_VARIANTS: Ia,
    HERO_ACCENTS: Ae,
    HERO_SECTS: Pa,
    shade: Kt,
    _hq: sn,
    JN_W: Eo,
    JN_S: Zo,
    JN2_W: Ja,
    JN2_S: Yo,
    JN_THRUST: Qa,
    JN_UP: Ho,
    JN_DOWN: ko,
    NG_W: W1,
    NG_S: K1,
    NG_CAST: t2,
    NG_PRAY: e2,
    NG_BLOOM: n2,
    ND_W: o2,
    ND_S: s2,
    ND2_W: a2,
    ND2_S: i2,
    ND_CAST: Ao,
    ND_UP: Wo,
    ND_SLAM: Ko,
    JIAN_TIP: To,
    ND_HORN_R: Gn,
    TL_BUTT: Sn,
    TL_L: Y2,
    TL_R: H2,
    TL_R2: k2,
    TL_L2: A2,
    TL_PALM: W2,
    TL_RAISE: K2,
    TL_DRIVE: T2,
    TL_DEAD: _1,
    BOW_TIP_Y: F1,
    pauldronGeo: Ke,
    pauldronSpikesGeo: Co,
    WOLF_COLORS: U2,
    ELITE_SCALE: Ht,
    MAL_UP: vn,
    MAL_SLAM: Cn,
    DG_W: D1,
    DG_S: G1,
    KEG_R: v1,
    kegHoopsGeo: O1,
    kegSealGeo: N1,
    KEG_UP: le,
    KEG_SLAM: ce,
    ORB_Y: Ct,
    SH_CAST: ni,
    SH_UP: oi,
    SH_SLAM: si,
    HOLD: N5,
    BOAR_GORE_W: ii,
    BOAR_GORE_S: ri,
    BOAR_HOOK_W: li,
    BOAR_HOOK_S: ci,
    QUAD_BOAR: di,
    QUAD_FOX: ui,
    HK: ft,
    MK_THROW_W: pi,
    MK_THROW_S: Li,
    MK_CLAW_W: Xi,
    MK_CLAW_S: Ri,
    MK_SCRATCH: U1,
    AS_W: $1,
    AS_S: V1,
    MU_W: mi,
    MU_S: wi,
    SPN_W: bi,
    SPN_S: gi,
    MUT: On,
    mutGlow: ls,
    PUP_AIM_W: Bi,
    PUP_AIM_S: Ei,
    PUP_PUNCH_W: Zi,
    PUP_PUNCH_S: Yi,
    beastHeadGeo: fs,
    BR_SWEEP_W: Wi,
    BR_SWEEP_S: Ki,
    BR_PAW_W: Ti,
    BR_PAW_S: _i,
    TG_W: j1,
    TG_S: q1,
    BULL_CHARGE: Gi,
    setDetail: ta,
    getDetail: ea,
    begin: F0,
    geo: y,
    revolve: P0,
    pill: x1,
    xf: g,
    coneAt: K,
    rodBetween: S0,
    merged: H,
    headPt: gt,
    onSurf: q0,
    basic: i0,
    basicHDR: $0,
    standin: so,
    matBag: In,
    vcToon: hn,
    ghostify: be,
    mergeKind: ra,
    mergeableMat: la,
    kindAt: ca,
    bake: da,
    prune: _n,
    K: Y,
    mirror: J0,
    overKeys: ha,
    blendKeys: A0,
    poseBiped: fo,
    applyBiped: ma,
    weaponPose: Z1,
    hop3: Xo,
    poseWolf: Za,
    applyWolf: Ya,
    finish: Z0,
    torsoGeo: Ka,
    torsoR: pt,
    skirtGeo: je,
    onTorso: Vt,
    buildEyeLite: Ta,
    arcG: H1,
    buildEye: Fa,
    buildFace: Da,
    buildBiped: D0,
    headGeo: va,
    hairCapGeo: ot,
    spikeFrom: H0,
    bang: T0,
    gourdGeo: mo,
    tailSeg: L0,
    heroHairGeo: za,
    makeHero: Mt,
    hangDown: Le,
    hairSheetGeo: yo,
    palmSwell: i1,
    torsoCard: qr,
    torsoStripGeo: ze,
    torsoBandGeo: Ie,
    crossCollar: Bo,
    jianBladeGeo: d2,
    jianFittingsGeo: u2,
    jianTasselGeo: _o,
    vdHairGeo: f2,
    taijiDecal: r1,
    makeHeroVoDang: X2,
    ngHairGeo: R2,
    lotusGeo: T1,
    beadsGeo: S2,
    makeHeroNgaMi: m2,
    ndHairGeo: M2,
    ndCrownGeo: b2,
    ndSnakeGeo: g2,
    makeHeroNguDoc: Z2,
    tlStaffGeo: F2,
    tlStaffBandsGeo: D2,
    tlBeadsGeo: G2,
    tlDotsGeo: v2,
    makeHeroThieuLam: C2,
    sabreGeo: O2,
    sabreHiltGeo: N2,
    makeBandit: Go,
    bowGeo: z2,
    makeArcher: vo,
    bigBladeGeo: I2,
    bigPoleGeo: P2,
    makeBoss: Oo,
    buildWolf: No,
    makeWolf: zo,
    gnarledStaffGeo: $2,
    makeElder: Io,
    spearGeo: V2,
    spearHeadGeo: j2,
    addSpear: Po,
    lamellarGeo: Je,
    makeCaptain: Uo,
    makeGuard: $o,
    teapotGeo: Vo,
    makeTeaLady: jo,
    bannerTailGeo: q2,
    addWarBanner: we,
    malletGeo: J2,
    malletIronGeo: Q2,
    makeBrute: qo,
    daggerGeo: ti,
    daggerHiltGeo: Jo,
    makeRunner: Qo,
    kegGeo: C1,
    kegPt: kn,
    kegGlyphGeo: z1,
    makeBomber: ts,
    boneStaffGeo: ei,
    makeShaman: es,
    iceShardGeo: I1,
    makeWolfKing: ns,
    beastBase: l1,
    beastEyes: c1,
    featherGeo: ve,
    hornGeo: Ye,
    gearGeo: P1,
    beastBanner: ai,
    makeBoar: os,
    makeFox: ss,
    poseHawk: fi,
    applyHawk: hi,
    makeHawk: as,
    monkeyPre: Si,
    makeMonkey: is,
    assassinBladeGeo: xi,
    makeAssassin: rs,
    mutantPre: Mi,
    spawnPre: yi,
    makeMutant: cs,
    makeSpawnling: ds,
    posePuppet: Hi,
    puppetPre: ki,
    puppetPost: Ai,
    makePuppet: us,
    headStroke: Ce,
    bearSpearGeo: Fi,
    makeBearKing: hs,
    tigerDaoGeo: Di,
    makeTigerVanguard: ps,
    bullHornPts: J1,
    makeBullKing: Ls,
  },
  J5 = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        CHIBI_FACTORIES: U5,
        HERO_ACCENTS: Ae,
        HERO_SECTS: Pa,
        KIT: Te,
        getDetail: ea,
        getWinter: oa,
        makeArcher: vo,
        makeAssassin: rs,
        makeBandit: Go,
        makeBearKing: hs,
        makeBoar: os,
        makeBomber: ts,
        makeBoss: Oo,
        makeBrute: qo,
        makeBullKing: Ls,
        makeCaptain: Uo,
        makeElder: Io,
        makeFox: ss,
        makeGuard: $o,
        makeHawk: as,
        makeHero: Mt,
        makeMonkey: is,
        makeMutant: cs,
        makePuppet: us,
        makeRunner: Qo,
        makeShaman: es,
        makeSpawnling: ds,
        makeTeaLady: jo,
        makeTigerVanguard: ps,
        makeWolf: zo,
        makeWolfKing: ns,
        materialKeeper: gr,
        setDetail: ta,
        setWinter: na,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  );
export {
  Ae as H,
  Te as K,
  Io as a,
  Uo as b,
  J5 as c,
  jo as d,
  $o as e,
  Oo as f,
  ea as g,
  zo as h,
  vo as i,
  Go as j,
  na as k,
  gr as l,
  Mt as m,
  ur as p,
  ta as s,
};
