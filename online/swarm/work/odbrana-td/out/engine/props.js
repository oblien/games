// Scenery props: pines, rocks, houses, tents, carts, crates, lanterns.
// From the original 3D client of "Odbrana" (MIT, (c) 2026 Stevan Bogosavljevic). Names are minified, docs/PLAN.md section "View" has the dictionary.
import { $e, $t, De, Ef, Gt, Ne, Oi, Qe, Rf, Rn, Se, Z, _d, _f, cn, dt, ee, fe, h3, ie, me, o3, pi, r3, te, vi, yt, zt } from './core.js';
var bo, us, $d;
function Hr(i, e, t, n = !1, r = 1) {
  let s = (t() - 0.5) * e * 0.17,
    a = 0.82 + t() * 0.32,
    o = 5717286;
  if (
    (i.rod([0, -0.07 * e, 0], [s * 0.43, e * 0.61, 0], 0.032 * e, o, Z, 0.017 * e, 7),
    i.rod([s * 0.43, e * 0.59, 0], [s, e, 0], 0.019 * e, o, Z, 0.004 * e, 6),
    r)
  )
    for (let l = 0; l < 6; l++) {
      let c = (fe * l) / 6;
      i.rod(
        [0, e * 0.131, 0],
        [Math.cos(c) * e * 0.086, -e * 0.045, Math.sin(c) * e * 0.084],
        e * 0.012,
        o,
        Z,
        e * 0.024,
        5,
      );
    }
  let d = r ? 10 : 7;
  for (let l = 0; l < d; l++) {
    let c = l / (d - 1),
      h = e * (0.238 + c * 0.721),
      u = (r ? 10 : 8) - Math.round(c * 3),
      f = t() * fe,
      m = (1.07 - 0.68 * c * c) * (0.89 + t() * 0.21);
    for (let b = 0; b < u; b++) {
      let g = f + (b * fe) / u,
        p = Math.cos(g),
        L = Math.sin(g),
        M = e * 0.293 * m * (0.59 + t() * 0.51),
        v = M * (r ? 0.59 : 0.72),
        A = h + e * (t() - 0.5) * 0.087,
        P = M * (0.394 - c * 0.43 + t() * 0.42),
        E = s * (c * 0.82 + 0.132),
        _ = (I, C) => [
          E + p * I * M - L * C * v,
          A - I * P - Math.sin(I * Math.PI) * M * 0.057 - Math.abs(C) * v * 0.66 + M * I * I * 0.126,
          L * I * M + p * C * v,
        ],
        S = (0.69 + c * 0.32 + t() * 0.24) * a,
        x = n && (t() < 0.81 || l === d - 1) ? o3 : Ef;
      r && b % 2 === 0 && i.rod(_(0, 0), _(0.87, 0), M * 0.029, o, Z, 0.21, 4);
      for (let I of [-1, 1]) {
        let C = [p * 0.59 - L * I * 0.47, 0.78, L * 0.59 + p * I * 0.47],
          F = I < 0 ? 0 : 0.5;
        i.frond(
          _(-0.13, I < 0 ? -1 : 0),
          _(1.12, I < 0 ? -1 : 0),
          _(1.12, I < 0 ? 0 : 1),
          _(-0.13, I < 0 ? 0 : 1),
          C,
          x,
          S,
          F,
          F + 0.5,
        );
      }
      if (r) {
        let I = (C, F) => {
          let J = _(C, 0);
          return ((J[1] += v * (F * 0.54 - 0.13)), J);
        };
        i.frond(
          I(-0.05, -1),
          I(1, -1),
          I(1, 1),
          I(-0.05, 1),
          [p * 0.78, 0.59, L * 0.76],
          Ef,
          S * 0.85,
        );
      }
    }
  }
}
function B3(i, e, t, n, r, s, a, o, d, l) {
  let c = Math.sin(a),
    h = Math.cos(a),
    u = (f, m) => [
      t + s * (c * o * m + h * f * 0.456),
      n + m * s * (1 - o * 0.33),
      r + s * (h * o * m - c * f * 0.457),
    ];
  i.frond(u(-1, 0), u(-1, 1), u(1, 1), u(1, 0), [c * 0.71, 0.72 + e() * 0.15, h * 0.71], d, l);
}
function un(i, e, t, n = 6847541, r = !1) {
  let a = n >> 16 > ((n >> 8) & 255) * 1.069 ? _f : Rf;
  for (let o = 0; o < 10; o++) {
    let d = (fe * o) / 10,
      l = t * e() * 0.62,
      c = l * Math.cos(d),
      h = l * Math.sin(d),
      u = t * (0.59 + e() * 0.67);
    (B3(i, e, c, -t * 0.19, h, u, d, 0.21 + e() * 0.76, a, 0.76 + e() * 0.42),
      r && o % 3 === 0 && i.round(c, u * 0.61, h, 0.76, 1.07, 0.84, 13143617, ee, 5, 3));
  }
}
function Bd(i, e, t, n = 11951393) {
  let r = e * (t() - 0.5) * 0.18;
  i.rod([0, -0.06 * e, 0], [r, e * 0.65, 0], e * 0.046, 5651756, Z, e * 0.019);
  for (let s = 0; s < 12; s++) {
    let a = s * 2.399,
      o = e * (0.276 - 0.016 * s),
      d = Math.cos(a) * o + r,
      l = Math.sin(a) * o,
      c = e * (0.406 + 0.044 * s);
    i.rod([r * 0.57, e * (0.271 + 0.024 * s), 0], [d, c, l], e * 0.019, 4929063, Z, e * 0.008, 5);
    for (let h = 0; h < 5; h++) {
      let u = fe * t(),
        f = e * (0.14 + t() * 0.131),
        m = d + Math.cos(u) * f * 0.41,
        b = l + Math.sin(u) * f * 0.38,
        g = c + t() * f * 0.52;
      i.rod([d, c, l], [m, g + f * 0.38, b], e * 0.009, 6372648, Z, e * 0.002, 4);
      for (let p = 0; p < 6; p++)
        B3(
          i,
          t,
          m,
          g - f * 0.22,
          b,
          f,
          u + (p * fe) / 6,
          0.51 + t() * 0.62,
          n >> 16 > ((n >> 8) & 255) ? _f : Rf,
          0.73 + s * 0.02 + t() * 0.34,
        );
    }
  }
}
function hn(i, e, t, n, r, s = 9144963, a = 0, o = !1) {
  let d = 6 + Math.floor(e() * 3),
    l = e() * fe,
    c = (e() - 0.5) * 0.52,
    h = [],
    u = [],
    f = [],
    m = [],
    b = (e() - 0.5) * 0.49,
    g = Qe((l * 1e6) | 0),
    p = (g() - 0.5) * 0.3,
    L = n > 18 && t > 12,
    M = g() * 0.23 + 0.39,
    v = [],
    A = [],
    P = [],
    E = i.vertexStart,
    _ = o ? 14870767 : a ? h3(s, a, 0.39) : te(s, 1.07);
  for (let S = 0; S < d; S++) {
    let x = l + (fe * (S + (g() - 0.5) * 0.38)) / d,
      I = 0.78 + e() * 0.29,
      C = I * Math.cos(x) * t,
      F = I * Math.sin(x) * r,
      J = n * (0.884 + (b * C) / t + (p * F) / r + e() * 0.119),
      j = c * t,
      V = n * (M + ((b * C) / t + (p * F) / r) * 0.71 + 0.092 * (g() - 0.5)),
      z = 0.611 + g() * 0.285,
      Q = z - 0.036 - g() * 0.122,
      be = 0.48 + g() * 0.51,
      Le = 0.917 + g() * 0.115,
      Ie = V - n * (0.031 + g() * 0.041),
      st = V + n * 0.023;
    (h.push([C, -n * 0.48, F]),
      A.push([C * Le + j * 0.32, Ie, F * Le]),
      P.push([C * (Le - 0.089) + j * 0.34, V, F * (Le - 0.09)]),
      v.push([C * (Le - 0.018) + j * 0.38, st, F * (Le - 0.014)]),
      u.push([
        C * (Le - 0.047) + j * 0.63,
        Math.max(J - n * (0.11 + g() * 0.16), st + n * 0.043),
        F * Le * 0.964,
      ]),
      f.push([C * z + j * be, Math.max(J - n * (0.031 + g() * 0.061), u[S][1] + n * 0.015), F * z]),
      m.push([C * Q + j * be, Math.max(J, f[S][1] + n * 0.034), F * Q]));
  }
  for (let S = 0; S < d; S++) {
    let x = (S + 1) % d,
      I = te(s, 0.69 + e() * 0.32);
    (L
      ? (i.face(h[S], A[S], A[x], h[x], I, ee),
        i.face(A[S], P[S], P[x], A[x], te(I, 0.8), ee),
        i.face(P[S], v[S], v[x], P[x], te(I, 0.51), ee),
        i.face(v[S], u[S], u[x], v[x], te(I, 0.9 + g() * 0.26), ee))
      : i.face(h[S], u[S], u[x], h[x], I, ee),
      i.face(u[S], f[S], f[x], u[x], te(s, 0.83 + e() * 0.21), ee),
      i.face(f[S], m[S], m[x], f[x], te(s, 1.05 + e() * 0.14), ee));
  }
  (i.cap(m, _, o ? r3 : ee), i.soften(E, c * t * 0.29, n * 0.38, 0, t, n * 0.7, r, L ? 0.56 : 0.73));
}
function dr(i, e, t, n, r = 0, s = !1) {
  let a = te(9144452, 0.81 + e() * 0.33);
  if ((hn(i, e, t * 0.81, n * 0.86, t * 0.697, a, r, s), t >= 31)) {
    let o = Qe(((a & 65535) * 37 + t * 53 + n * 1.41) | 0),
      d = o() * fe;
    for (let l of [-1, 1]) {
      let c = d + (l === 1 ? 2.42 : 0);
      i.atPoint(Math.cos(c) * t * 0.457, -n * 0.037, Math.sin(c) * t * 0.41, -c + 0.23, () => {
        hn(
          i,
          o,
          t * (0.31 + o() * 0.19),
          n * (l === 1 ? 0.63 : 1.1),
          t * 0.6,
          te(a, l === 1 ? 0.86 : 1.12),
          r,
          s,
        );
      });
    }
    i.atPoint(Math.cos(d) * t * 0.29, n * 0.487, Math.sin(d) * t * 0.451, d, () =>
      un(i, o, t * 0.21, r || 7501902),
    );
  }
  for (let o = 0; o < 7; o++) {
    let d = (o * fe) / 7,
      l = t * (0.16 + e() * 0.26);
    i.atPoint(Math.cos(d) * t * 0.73, -1, Math.sin(d) * t * 0.76, d, () => {
      hn(
        i,
        e,
        l,
        n * (0.14 + 0.42 * e()),
        l * 0.93,
        te(a, 0.82 + e() * 0.32),
        r && e() < 0.46 ? r : 0,
        s,
      );
    });
  }
}
var Nh = ie(() => {
  'use strict';
  $t();
});
function jt(i, e, t, n, r, s, a = bo, o = 0.94) {
  let d = n / r,
    l = Math.max(2, Math.round(t / (d * 2.08)));
  i.block(0, n * 0.5, 0, t - 0.4, n - 0.7, s - 1.7, te(a, 0.49), ee);
  for (let c = 0; c < r; c++) {
    let h = -t * 0.5;
    for (let u = 0; u < l + (c % 2); u++) {
      let f =
        u === l - 1 + (c % 2) ? t * 0.5 : t * ((u + 1 - (c % 2) * 0.5 + e() * 0.27 - 0.14) / l - 0.5);
      (i.block(
        0.5 * (h + f),
        d * (c + 0.5),
        e() * 0.56,
        f - h - 0.29,
        d - 0.32,
        s + e() * 0.78,
        te(a, 0.76 + e() * 0.35),
        ee,
        o,
      ),
        (h = f));
    }
  }
}
function $3(i, e) {
  (jt(i, e, 57, 22, 3, 15, 10918019),
    i.atPoint(-19, 21, 0, 0, () => jt(i, e, 19, 17, 2, 15, 9997696)),
    i.atPoint(15, 21, 0, 0, () => jt(i, e, 27, 8, 1, 15)),
    i.atPoint(-22, 0, 13, fe * 0.25, () => jt(i, e, 22, 16, 2, 12)));
  for (let t = 0; t < 6; t++)
    i.at(De(e() * 29 - 9, 2, 11 + e() * 15, e() * 2, e() * 0.41, -e() * 0.31), () =>
      i.block(0, 0, 0, 8 + e() * 7, 6, 8, te(bo, 0.64 + e() * 0.32), ee, 1.3),
    );
}
function ia(i, e, t, n, r) {
  let s = t * 0.5;
  for (let a of [-1, 1])
    (i.atPoint(a * (s + 5), 0, 0, 0, () => jt(i, e, 12, n, 6, r, bo)),
      i.block(a * (s + 5), n - 1, 0, 16, 5, r + 4, 12496013, ee, 0.8));
  for (let a = 0; a < 13; a++) {
    let o = ((a + 0.5) * Math.PI) / 13;
    i.at(De(0, n, 0, 0, 0, o), () =>
      i.block(
        s + 5,
        0,
        0,
        a === 6 ? 17 : 12,
        ((s + 4.4) * Math.PI) / 13 - 0.23,
        r + (a === 6 ? 4 : 1),
        te(bo, 0.81 + e() * 0.3),
        ee,
        0.85,
      ),
    );
  }
}
function jh(i, e, t = !1) {
  i.block(0, 17, 0, 18, 34, 1.5, 2627875);
  for (let n = -2; n <= 2; n++)
    i.block(
      n * 3.37,
      16.4,
      1.1,
      3.19,
      32,
      1.3,
      t ? 16748593 : te(7684904, 0.89 + ((n + 2) % 3) * 0.12),
      t ? cn : Z,
      0.34,
    );
  for (let n of [-1, 1])
    (i.block(n * 10.1, 17, 1, 3.6, 34, 4, yt, Z, 0.61),
      i.block(0, 17 + n * 10, 2.1, 17.7, 2.14, 1, dt, me, 0.32),
      i.block(0, 18 + n * 3, 1.84, 17, 1.61, 0.4, vi, Z));
  (i.oval(5, 16, 3, 1.2, 1.6, 1.2, Ne, Se, 6), i.block(0, 35, 1, 25, 4.6, 5, 7956569, ee, 0.71));
  for (let n = 0; n < 2; n++) i.block(0, -n * 2.5, 3 + n * 6, 28 + 2 * n, 4, 8, 11312260, ee, 0.82);
  t && e.at(i, 0, 16, 6, 'window');
}
function hs(i, e, t, n = !1) {
  if (
    (i.block(0, 0, 0, 13, 17, 1.95, yt, Z, 0.55),
    i.block(0, 0, 1.08, 10.4, 14.2, 0.91, t ? 16752695 : 2631476, t ? cn : ee),
    t && e.at(i, 0, 0, 4.4, 'window'),
    i.block(0, 0, 1.97, 1.38, 14, 0.8, yt, Z),
    i.block(0, 1, 1.97, 11, 1.12, 0.8, yt, Z),
    i.block(0, -9, 1, 17.6, 2.3, 4.8, 11773067, ee, 0.34),
    n)
  )
    for (let r of [-1, 1]) {
      i.block(r * 9.5, 0, 0.81, 5.5, 16, 1.4, 3363655, Z, 0.54);
      for (let s = 0; s < 2; s++) i.block(r * 9.5, -5 + s * 9, 1.6, 5.8, 1, 0.5, dt, me);
    }
}
function fs(i, e, t, n, r, s, a = $d, o = 1) {
  let d = Math.atan2(r, n * 0.5),
    l = Math.hypot(r, 0.5 * n);
  for (let c of [-1, 1])
    i.at(De(0, s + r * 0.5, n * 0.25 * c, 0, c * d), () => {
      i.block(0, 0, 0, t, 4.5, l + 3, yt, Z, 1.4);
      for (let b of [-1, 1]) i.block(b * (t * 0.5 - 1.6), 0, 0, 4.4, 6, l + 4, vi, Z, 0.81);
      i.block(0, 0.7, c * l * 0.5, t + 3, 4.4, 3.4, yt, Z, 0.66);
      let h = o ? Math.max(4, Math.round(l / 10)) : 4,
        u = o ? Math.round(t / 9.1) : 1,
        f = l / h,
        m = t / u;
      for (let b = 0; b < h; b++) {
        let g = -c * (l * 0.5 - (b + 0.5) * f);
        for (let p = 0; p < u; p++)
          i.at(De(-t * 0.5 + m * (p + 0.5), 2.87, g, 0, c * 0.129), () => {
            let L = te(a, 0.73 + e() * 0.42);
            (i.block(0, 0, 0, m - 0.23, 2.04, f + 1.49, L, _d, o ? 0.54 : 0),
              o &&
                a === $d &&
                i.rod(
                  [m * 0.47, 0.73, -f * 0.51],
                  [m * 0.47, 0.73, f * 0.51],
                  1.29,
                  te(L, 1.13),
                  _d,
                  1.37,
                  5,
                ));
          });
      }
    });
  for (let c = 0; c < 8; c++)
    i.rod(
      [-t * 0.51 + (c * t) / 8, s + r + 3.43, 0],
      [-t * 0.51 + ((c + 1) * t) / 8, s + r + 3.43, 0],
      3.96,
      te(a, 1.09 + e() * 0.12),
      _d,
      3.36,
    );
}
function Lo(i, e, t, n = $d, r = 1) {
  i.block(0, 45 / 2 - 5, 0, 80, 54, 57, 11247241, ee, 2);
  for (let d = 0; d < 4; d++) {
    let l = d % 2 ? 57 : 80;
    i.at(De(0, 0, 0, d * fe * 0.25), () =>
      i.atPoint(0, -4, (d % 2 ? 80 : 57) / 2 - 1.27, 0, () => {
        if (
          (r ? jt(i, t, l, 49, 7, 4, bo, 0.73) : i.block(0, 12, 0, l, 13, 5.5, 9602936, ee, 1),
          i.block(0, 47, 0, l + 1, 4, 5.7, yt, Z, 0.62),
          d % 2)
        ) {
          if ((i.tri([-28.5, 47, 1], [28.5, 47, 1], [0, 75, 1], 10192236, ee), r)) {
            i.block(0, 56, 1, 3, 15, 3, vi, Z);
            for (let h = 0; h < 4; h++) i.block(0, 49.7 + h * 5.2, 1, 45 - h * 10, 5, 1.3, 8867889, Z);
          }
          i.atPoint(0, 28, 2, 0, () => hs(i, e, t() > 0.25, r === 1));
        } else if (!d) {
          i.atPoint(0, 5, 2.3, 0, () => jh(i, e));
          for (let c of [-1, 1]) i.atPoint(c * 25, 28, 2, 0, () => hs(i, e, !0));
          if (r) {
            i.at(De(0, 44, 8, 0, 0.24), () => i.block(0, 0, 0, 36, 3.5, 17, vi, Z, 0.72));
            for (let c of [-1, 1]) i.block(c * 15, 22, 13, 2.56, 42, 2.56, yt, Z);
            Gt(i, -13, 31, 8.8, e, 0.76);
          }
        }
      }),
    );
  }
  (fs(i, t, 96, 75, 34, 44, n, r),
    i.atPoint(24, 56, -8, 0, () => {
      (r ? jt(i, t, 11, 39, 6, 11, 12034701, 0.57) : i.block(0, 19, 0, 11, 38, 11, 11178623, ee, 0.61),
        i.block(0, 39, 0, 14, 3.4, 14, 8744033, ee, 0.93),
        i.block(0, 41, 0, 8, 1, 8, 4469809),
        e.at(i, 0, 40, 0, 'smoke', 0.71));
    }),
    r &&
      (i.atPoint(-34, 0, 40, 0.41, () => zt(i, 18)),
      i.atPoint(32, 0, 36, 0.14, () => pi(i, 12)),
      i.block(0, 0, 50, 32, 3.6, 9, 11708051, ee, 0.97),
      i.block(0, -1, 58, 39, 3.6, 9, 10917765, ee, 1)));
}
function Hd(i, e, t, n = !1, r = !0) {
  i.cone(0, -9, 0, 40, 99, 33, 6838608, ee, 14);
  let d = (l, c, h, u, f, m) => {
    i.at(De(0, 0, 0, c), () => i.block(0, l, u, (fe * u) / 14 - 1, h - 0.33, f, m, ee, 1.15));
  };
  for (let l = 0; l < 11; l++)
    for (let c = 0; c < 14; c++) {
      let h = (fe * (c + (l % 2) * 0.5)) / 14;
      (!r && l % 2) ||
        d(l * 9 + 2.5, h, r ? 9 : 17.7, 38 - l * 0.51, 9, te(10787464, 0.76 + t() * 0.36));
    }
  i.cone(0, -5, 0, 45, 13, 43, 8746856, ee, 14);
  for (let l of [44, 82]) i.cone(0, l, 0, 42 - l * 0.03, 4, 42 - l * 0.03, 11510410, ee, 14);
  i.atPoint(0, 1, 42, 0, () => jh(i, e, !0));
  for (let l = 0; l < 8; l++)
    i.at(De(0, 0, 0, (l * fe) / 8), () =>
      i.atPoint(0, 64, 37.6, 0, () => {
        l % 2 === 0 ? hs(i, e, !0) : i.block(0, 0, 0, 4, 16, 4, 3483434);
      }),
    );
  if (
    (i.cone(0, 88, 0, 39, 8, 43, 10983812, ee, 14), i.cone(0, 96, 0, 42, 3, 42, 7034184, Z, 14), n)
  ) {
    for (let l = 0; l < 6; l++)
      i.cone(
        0,
        96 + l * 9,
        0,
        48 - l * 7.42,
        11,
        39.5 - l * 7.42,
        te(8401445, 0.86 + t() * 0.29),
        _d,
        14,
      );
    i.cone(0, 146, 0, 4, 12, 0, Ne, Se);
  } else {
    for (let l = 0; l < 14; l++) d(104, (l * fe) / 14, 15, 37, 10, te(bo, 0.78 + t() * 0.32));
    i.atPoint(-8, 98, 0, 0.16, () => Rn(i, 64));
  }
}
function H3(i, e) {
  let t = [-40, 0, 33],
    n = [40, 0, 33],
    r = [0, 48, 33];
  for (let s of [-1, 1]) {
    let a = s > 0 ? n : t;
    (i.face(a, [a[0], 0, -33], [0, 48, -33], r, s > 0 ? 12232054 : 14537131, $e, [0.79 * s, 0.6, 0]),
      i.tri([s * 13, 0, 33], a, r, 13284237, $e, [0, 0, 1]),
      i.rod([0, 47, s * 33], [0, 0, s * 33], 1.42, yt));
    for (let o of [-1, 1]) i.rod([s * 22, 24, o * 32], [s * 47, 0, o * 38], 0.6, 9532757);
  }
  (i.tri([-40, 0, -33], [0, 48, -33], [40, 0, -33], 10254170, $e),
    i.rod([0, 48, -38], [0, 48, 38], 2.3, yt),
    Gt(i, -12, 11, 38, e, 0.88),
    i.atPoint(20, 1, 39, -0.14, () => pi(i)));
}
var na = ie(() => {
    'use strict';
    $t();
    Oi();
    ((bo = 12497819), (us = 5267304), ($d = 11946020));
  });
export { $3, $d, B3, Bd, H3, Hd, Hr, Lo, Nh, bo, dr, fs, hn, hs, ia, jh, jt, na, un, us };
