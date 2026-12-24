import { r as Dt, i as Ae, f as Je, t as Po, d as Do, h as Wo, c as Io, L as wo } from './toon-mYFpz2Z5.js';
import { o as zt, a as Lt, T as ht, r as W0 } from './stone-TEwUz6Hs.js';
import {
  G as He,
  V as rt,
  k as oe,
  l as Yt,
  a as Tt,
  M as We,
  A as Te,
  I as Ro,
  ax as Ee,
  g as Vt,
  Q as go,
  b as Ce,
  ad as Fe,
  X as ue,
  t as Lo,
  j as gt,
  T as Ie,
  e as xo,
  f as Bo,
  c as Ne,
  B as Uo,
  aU as Oo,
  aC as Vo,
  d as _o,
  C as No,
  Y as Go,
} from './three.module-DmVVhVvg.js';
import { M as vo, a as Se, b as Oe, D as jo } from './map-BTntZ7Ml.js';
import { v15kit as V0 } from './daimac-1lPaM1-w.js';
const to = [3226937, 6190182, 9150326, 12299901],
  Yo = [4539704, 8290641, 11906149, 15321208],
  Xo = [3819844, 6191209, 9215354, 12236164],
  Ko = [8924194, 11813412, 15691826, 16757051];
function he([t, n, s], f, h) {
  const i = Math.cos(f),
    r = Math.sin(f),
    y = Math.cos(h),
    b = Math.sin(h);
  return (N, m, S) => {
    const C = N * y + m * b;
    return [t + i * C + r * S, n + m * y - N * b, s + i * S - r * C];
  };
}
function de(t, n, s, f, h, i = 1, r = !0) {
  let y;
  for (let C = 0; C < s.length; C++) {
    const [Q, _, o0, Z = 0] = s[C],
      q = [];
    for (let x = 0; x < f; x++) {
      const P = o0 * (r && x % 2 ? 0.845 : 1),
        v = (ht * x) / f,
        j = P * Math.sin(v);
      q.push(n(Q + j * Math.cos(Z), _ - j * Math.sin(Z), P * i * Math.cos(v)));
    }
    if (y)
      for (let x = 0; x < f; x++) {
        const P = (x + 1) % f,
          v = r ? x % 2 : Math.cos((ht * x) / f) > -0.25 ? 1 : 0,
          j = h[v + (C > 1 ? 1 : 0)],
          R = h[v + (C === s.length - 1 ? 2 : 1)];
        t.quad(y[x], y[P], q[P], q[x], j, R);
      }
    y = q;
  }
  const [b, N, m] = s.at(-1),
    S = n(b, N + m * 0.38, 0);
  for (let C = 0; C < f; C++) t.tri(S, y[C], y[(C + 1) % f], h[3], h[2], h[2]);
}
function Ve(t, n, s, f, h, i) {
  for (let r = 0; r < h; ++r) {
    const y = (r * ht) / h,
      b = Math.sin(y),
      N = Math.cos(y);
    for (let m = 0; m < i; ++m) {
      const S = f * (0.17 + (0.68 * (m + (r % 2) * 0.37)) / i),
        C = n(b * s * 0.94, S - 0.024, N * s * 0.94),
        Q = n(b * (s + 0.027), S + 0.019, N * (s + 0.027)),
        _ = n(b * (s + 0.086), S + 0.065, N * (s + 0.086)),
        o0 = n(b * s - N * 0.027, S + 0.025, N * s + b * 0.027);
      for (const [Z, q] of [
        [o0, Q],
        [Q, o0],
      ])
        (t.tri(C, Z, q, 6502695, 15251045, 16768672), t.tri(_, q, Z, 16772028, 13866315, 16768418));
    }
  }
}
function qo(t, n, s) {
  const f = s ? 20 : n ? 8 : 12,
    h = he([0, -0.04, 0], 0, -0.042),
    i = [
      [0, 0, 0.193],
      [0, 0.44, 0.257],
      [0, 2.37, 0.235],
      [0, 2.55, 0.186],
      [0, 2.62, 0.1],
    ];
  (de(t, h, n ? [i[0], i[2], i[3], i[4]] : i, f, to), s && Ve(t, h, 0.24, 2.55, 10, 6));
  for (const [r, y, b, N] of [
    [0.16, 0.85, 0.61, 1.14],
    [3.94, 1.29, 0.53, 0.98],
  ]) {
    const m = he([-0.041 * y, y, 0], r, 0),
      S = [
        [0.07, 0, 0.142, 1.51],
        [b - 0.185, 0.04, 0.152, 1.17],
        [b - 0.047, 0.15, 0.161, 0.61],
        [b, 0.32, 0.165],
        [b, N - 0.125, 0.151],
        [b, N, 0.077],
      ];
    (de(t, m, n ? [S[0], S[2], S[3], S[4], S[5]] : S, s ? 14 : n ? 5 : 8, to),
      s && Ve(t, (C, Q, _) => m(b + C, Q + 0.28, _), 0.16, N - 0.32, 7, 3));
  }
}
function Zo(t, n, s) {
  const f = s ? 24 : n ? 8 : 12,
    h = [
      [0, 0, 1, -0.1],
      [0.38, 0.25, 0.64, 0.26],
      [-0.33, 0.24, 0.46, -0.33],
    ];
  for (const [i, r, y, b] of h) {
    const N = he([i, -0.085, r], i * 1.7, b),
      m = (C, Q, _) => N(C * y, Q * y, _ * y),
      S = [
        [0, 0, 0.234],
        [0, 0.32, 0.4],
        [0, 0.61, 0.375],
        [0, 0.78, 0.28],
        [0, 0.847, 0.144],
      ];
    if ((de(t, m, n ? [S[0], S[1], S[2], S[4]] : S, f, Yo), s && Ve(t, m, 0.39, 0.72, 12, 3), !n))
      for (let C = 0; C < 8; C++) {
        const Q = (C * ht) / 8,
          _ = (o0) => m(Math.sin(Q + o0) * 0.15, 0.84, Math.cos(Q + o0) * 0.15);
        t.tri(
          _(-0.3),
          m(Math.sin(Q) * 0.19, 0.945, Math.cos(Q) * 0.19),
          _(0.3),
          10766886,
          16763754,
          14582060,
        );
      }
  }
}
function $o(t, n, s) {
  function f(r, y, b, N, m) {
    const S = he(r, y, b),
      C = (_, o0, Z) => S(_ * N, o0 * N, Z * N),
      Q = [
        [0, 0, 0.092],
        [0, 0.26, 0.23],
        [0, 0.49, 0.248],
        [0, 0.619, 0.19],
        [0, 0.692, 0.078],
      ];
    if ((de(t, C, n ? [Q[0], Q[1], Q[2], Q[4]] : Q, s ? 12 : n ? 6 : 8, Xo, 0.44, !1), s))
      for (const _ of [-1, 1])
        for (let o0 = 0; o0 < 4; ++o0)
          for (const Z of [-0.105, 0, 0.105]) {
            const q = 0.218 + 0.111 * o0 + (Z === 0 ? 0.05 : 0),
              x = (Z === 0 ? 0.116 : 0.098) * _,
              P = C(Z - _ * 0.022, q, x),
              v = C(Z + _ * 0.022, q, x);
            t.tri(P, v, C(Z, q + 0.058, x + 0.032 * _), 9655081, 15845235, 16768405);
          }
    if (m && !n) {
      const _ = he(C(0.083, 0.63, 0), y, b + 0.34);
      de(
        t,
        _,
        [
          [0, 0, 0.039],
          [0, 0.097, 0.072],
          [0, 0.157, 0.043],
        ],
        s ? 8 : 5,
        Ko,
        1,
        !1,
      );
    }
    return C;
  }
  const h = f([0, -0.056, 0], 0.15, -0.19, 1.2, !1),
    i = f(h(-0.14, 0.51, 0), -0.28, -0.76, 0.94, !1);
  (f(h(0.11, 0.55, 0), 0.46, 0.43, 1.12, !0),
    f([0.15, -0.038, 0.02], -0.29, 0.86, 0.87, !1),
    n || (f(i(0.12, 0.48, 0), 0.29, 0.26, 0.72, !0), f([-0.03, -0.03, 0.16], 1.47, -0.49, 0.8, !1)));
}
function bo(t, n, s, f, h) {
  const i = Dt(h ?? { crag: 247, shelf: 783, ledge: 105, stack: 321 }[f]);
  function r(y, b, N, m, S) {
    const C = n ? 5 : s ? 9 : 7,
      Q = Array.from({ length: C }, (x, P) => {
        const v = (ht * (P + 0.36 * i())) / C,
          j = 0.77 + i() * 0.31;
        return [Math.sin(v) * j, Math.cos(v) * j * 0.68, i() * 0.19];
      }),
      _ = [
        [-0.2, 1.16, 6439996],
        [0.25, 1, 9855815],
        [0.33, 0.91, 6894639],
        [0.38, 0.96, 15841405],
        [0.63, 0.86, 11693909],
        [0.69, 0.82, 7749691],
        [0.73, 0.95, 16039813],
        [0.91, 0.85, 11758414],
        [1, 0.68, 14857867],
      ],
      o0 = n ? [0, 1, 5, 6, 8] : s ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [0, 1, 2, 3, 4, 5, 6, 8];
    let Z, q;
    for (const x of o0) {
      const [P, v, j] = _[x],
        R = Q.map(([M, d, F]) => [
          y + N * (M * (v - F * P) + S * P),
          m * (P + 0.115 * M - F * (0.3 + 0.9 * P)),
          b + N * d * (v + (0.12 - F) * P),
        ]);
      if (Z)
        for (let M = 0; M < C; ++M) {
          const d = (M + 1) % C;
          t.quad(Z[M], Z[d], R[d], R[M], q, x === 4 && Q[M][2] > 0.09 ? 8933961 : j);
        }
      ((Z = R), (q = j));
    }
    for (let x = 0; x < C; ++x) t.tri([y + N * S, m, b], Z[x], Z[(x + 1) % C], 15845518, q, q);
  }
  (f === 'mesa'
    ? (r(0, 0, 0.99, 1, 0.12 - i() * 0.24),
      r(-0.42, 0.4, 0.63, 0.33 + 0.51 * i(), -0.18),
      r(0.58, -0.26, 0.52, 0.32 + 0.3 * i(), 0.09),
      n || r(0.08, 0.66, 0.6, 0.23 + 0.16 * i(), 0.1))
    : f === 'crag'
      ? (r(0, 0, 0.61, 1.37, 0.21), r(-0.42, 0.14, 0.44, 0.7, -0.09))
      : f === 'stack'
        ? (r(-0.21, 0.04, 0.51, 0.76, -0.26), r(0.31, -0.12, 0.45, 0.98, -0.23))
        : f === 'ledge'
          ? (r(0.12, -0.16, 0.77, 0.44, -0.32), r(-0.39, 0.3, 0.5, 0.29, -0.21))
          : (r(0.04, 0, 0.74, 0.66, -0.17), r(-0.36, 0.22, 0.36, 0.36, 0.15)),
    n || r(0.45, 0.27, 0.36, 0.23, -0.29));
}
function zn(t, n) {
  const s = Lt();
  return (bo(s, n === 'low', n === 'high', 'mesa', t), s.geometry());
}
function Qo(t, n) {
  const s = Dt(n);
  for (let f = 0; f < 7; ++f) {
    const h = f * 2.4,
      i = 0.36 + s() * 0.43,
      r = 0.06 + s() ** 2 * 0.15,
      y = W0(h, i, -0.014),
      b = zt(y, [0.042, r, 0]);
    for (let N = 0; N < 5; N++) {
      const m = (S) => zt(y, W0(h + (ht * S) / 5, r * 1.25, 0));
      t.tri(b, m(N), m(N + 1), 15055240, 9394498, 11958611);
    }
  }
}
function Cn(t, n) {
  const s = Lt(),
    f = n === 'low',
    h = n === 'high';
  switch (t) {
    case 'column':
      qo(s, f, h);
      break;
    case 'pear':
      $o(s, f, h);
      break;
    case 'barrel':
      Zo(s, f, h);
      break;
    case 'crag':
    case 'shelf':
    case 'ledge':
    case 'stack':
      bo(s, f, h, t);
      break;
    default:
      throw new Error('Unknown desert prop ' + t);
  }
  return (f || Qo(s, t.charCodeAt(1) * 127), s.geometry());
}
function Fn(t) {
  const n = Lt();
  for (let s = 0; s < t; s++) {
    const f = s * 2.4,
      h = (s + 1) / t,
      i = 0.56 * (1 - 0.56 * h),
      r = 0.036,
      y = h * 0.37,
      b = W0(f, h * 0.106, -0.02),
      N = zt(b, W0(f - Math.PI / 2, r, 0)),
      m = zt(b, W0(f + Math.PI / 2, r, 0)),
      S = W0(f, y * 0.55, i * 0.69),
      C = zt(W0(f, y, i), [0.17, 0, 0]),
      Q = zt(S, W0(f + Math.PI / 2, r * 1.42, -0.038));
    (n.quad(N, m, Q, S, 7956297, 16314306),
      n.quad(m, N, S, Q, 9665625, 16776149),
      n.tri(S, Q, C, 15722417, 16777215, 16776149),
      n.tri(Q, S, C, 15722417, 16777215, 16776149));
  }
  return n.geometry();
}
function Pn(t) {
  const n = Dt(t ? 829 : 412),
    s = Array.from({ length: 176 }, () => [(n() - 0.5) * 12, (n() - 0.5) * 8]),
    f = [];
  for (const h of s) {
    const [i, r] = h,
      y = 1 - Math.hypot(i * 0.19, r * 0.31) + 0.16 * Math.sin(i - 2 * r);
    if (y <= 0 || n() > (t ? 0.35 : 0.03) + y) continue;
    let b = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    for (const m of s) {
      if (m === h) continue;
      const S = m[0] - i,
        C = m[1] - r,
        Q = (S * S + C * C) / 2;
      if (Q >= Math.abs(S) + Math.abs(C)) continue;
      const _ = [];
      let o0 = b.at(-1),
        Z = o0[0] * S + o0[1] * C - Q;
      for (const q of b) {
        const x = q[0] * S + q[1] * C - Q;
        if (Z > 0 != x > 0) {
          const P = Z / (Z - x);
          _.push([o0[0] + P * (q[0] - o0[0]), o0[1] + P * (q[1] - o0[1])]);
        }
        (x <= 0 && _.push(q), (o0 = q), (Z = x));
      }
      b = _;
    }
    const N = b.map(([m, S]) => [i + m + 0.41 * (r + S), r + S - 0.36 * (i + m)]);
    f.push({ points: N, alpha: Math.min(1, y) * (0.17 + 0.47 * n()) });
  }
  return f;
}
const Y0 = 3678506,
  se = 2311526,
  re = 2263427,
  E0 = 16038230,
  at = 16770994,
  It = 10496818,
  ut = 5647909,
  St = 7420191,
  ot = 13140024,
  ce = 4211284,
  eo = 2564395;
function Dn({ lathe2: t, sweep: n, mat4: s, mergeGeos: f, pat: h, colTorus: i }) {
  function r(x, P) {
    return t(x, P, (v) => x[Math.round(v * (x.length - 1))][2]);
  }
  function y() {
    const x = [];
    function P(j, R, M, d) {
      x.push({ g: j, m: s(R, M, d) });
    }
    function v(j, R, M, d = 5) {
      P(n(j, R, { col: M, steps: j.length - 1, seg: d, caps: ['none', 'none'] }));
    }
    return { put: P, cord: v, finish: () => f(x) };
  }
  function b(x, P, v, j, R) {
    for (let M = 0; M < 8; M++) {
      const d = (ht * M) / 8,
        F = [0, P, 0];
      for (const A of [-1, 1]) {
        const I = W0(d, v, P),
          H = W0(d + (A * ht) / 16, v * 0.42, P),
          [g0, P0] = A === 1 ? [I, H] : [H, I];
        x.tri(F, g0, P0, A === 1 ? j : R);
      }
    }
  }
  function N(x) {
    const P = x === 'low',
      v = x === 'high',
      j = P ? 9 : v ? 18 : 12,
      { put: R, cord: M, finish: d } = y(),
      F = Lt();
    for (let A = 0; A < 3; A++) {
      const I = (A * ht) / 3 + 0.33,
        H = r(
          [
            [0.039, 0, Y0],
            [0.037, 0.049, ot],
            [0.029, 0.063, ut],
            [0.026, 0.18, It],
            [0.045, 0.215, Y0],
            [0.038, 0.26, ut],
          ],
          P ? 4 : 6,
        );
      (R(H, W0(I, 0.209, -0.012), [-0.28, I, 0, 'YXZ']),
        P || M([W0(I, 0.173, 0.102), W0(I + ht / 3, 0.173, 0.102)], 0.014, ut, 4));
    }
    if (
      (R(
        r(
          [
            [0, 0.204, Y0],
            [0.201, 0.204, Y0],
            [0.233, 0.216, ot],
            [0.239, 0.241, ut],
            [0.279, 0.244, Y0],
            [0.288, 0.255, ot],
            [0.286, 0.273, E0],
            [0.272, 0.285, It],
            [0.266, 0.301, It],
            [0.249, 0.317, at],
            [0.232, 0.321, Y0],
            [0.209, 0.326, re],
            [0, 0.326, se],
          ],
          j,
        ),
      ),
      b(F, 0.327, 0.19, at, E0),
      v)
    )
      for (let A = 0; A < 12; ++A) {
        const I = (ht * A) / 12;
        F.quad(
          W0(I, 0.277, 0.274),
          W0(I + 0.088, 0.279, 0.29),
          W0(I, 0.268, 0.31),
          W0(I - 0.088, 0.279, 0.29),
          E0,
          at,
        );
      }
    return (R(F.geometry()), d());
  }
  function m(x) {
    const P = x === 'high',
      v = P ? 20 : x === 'mid' ? 14 : 10,
      { put: j, cord: R, finish: M } = y(),
      d = r(
        [
          [0, 0, Y0],
          [0.156, 0, Y0],
          [0.169, 0.023, ot],
          [0.16, 0.047, St],
          [0.195, 0.06, 10504230],
          [0.24, 0.116, 14713920],
          [0.247, 0.168, 15376484],
          [0.244, 0.182, ut],
          [0.244, 0.182, E0],
          [0.241, 0.205, ot],
          [0.24, 0.205, St],
          [0.219, 0.254, 13589552],
          [0.157, 0.296, 16755547],
          [0.14, 0.305, Y0],
          [0.147, 0.31, E0],
          [0.153, 0.334, ot],
          [0.136, 0.339, Y0],
          [0.13, 0.347, re],
          [0.078, 0.375, 4570544],
          [0.044, 0.382, E0],
          [0.027, 0.407, St],
          [0.044, 0.424, E0],
          [0, 0.45, at],
        ],
        v,
      );
    j(d);
    const F = n(
      [
        [0.173, 0.112, 0],
        [0.29, 0.145, 0],
        [0.363, 0.255, 0],
        [0.404, 0.327, 0],
        [0.489, 0.363, 0],
      ],
      [
        [0, 0.078],
        [0.3, 0.057],
        [0.68, 0.032],
        [1, 0.044],
      ],
      {
        col: (A) => (A > 0.78 ? E0 : A > 0.16 ? 13264179 : St),
        steps: P ? 10 : 6,
        seg: P ? 9 : 6,
        caps: ['none', 'none'],
      },
    );
    (j(F),
      j(
        r(
          [
            [0.042, 0, ot],
            [0.048, 0.014, at],
            [0.032, 0.018, E0],
            [0, 0.018, Y0],
          ],
          9,
        ),
        [0.487, 0.362, 0],
        [0, 0, -1.09],
      ),
      R(
        [
          [-0.19, 0.245, 0],
          [-0.263, 0.393, 0],
          [-0.224, 0.554, 0],
          [-0.116, 0.609, 0],
          [0.123, 0.609, 0],
          [0.218, 0.55, 0],
          [0.241, 0.398, 0],
          [0.19, 0.245, 0],
        ],
        0.021,
        ce,
        6,
      ),
      R(
        [
          [-0.13, 0.603, 0],
          [-0.104, 0.614, 0],
          [0.102, 0.614, 0],
          [0.131, 0.603, 0],
        ],
        0.034,
        ut,
        7,
      ));
    for (const A of [-1, 1])
      (R(
        [
          [A * 0.071, 0.614, 0],
          [A * 0.103, 0.614, 0],
        ],
        0.036,
        E0,
      ),
        j(
          r(
            [
              [0.042, 0, St],
              [0.039, 0.022, E0],
              [0.024, 0.032, re],
              [0, 0.036, 6343859],
            ],
            8,
          ),
          [A * 0.202, 0.246, 0],
          [0, 0, (-A * Math.PI) / 2],
        ));
    if (P) {
      const A = Lt();
      for (let I = 0; I < 14; ++I) {
        const H = (ht * I) / 14;
        A.quad(
          W0(H, 0.248, 0.127),
          W0(H + 0.074, 0.25, 0.152),
          W0(H, 0.249, 0.176),
          W0(H - 0.074, 0.25, 0.152),
          St,
          at,
        );
      }
      j(A.geometry());
    }
    return M();
  }
  function S(x) {
    const { put: P, finish: v } = y(),
      j = x === 'low' ? 9 : 16;
    P(
      r(
        [
          [0, 0, ut],
          [0.45, 0.008, ut],
          [0.49, 0.052, ot],
          [0.478, 0.065, E0],
          [0.457, 0.041, Y0],
          [0.415, 0.042, re],
          [0.392, 0.042, ot],
          [0.376, 0.042, Y0],
          [0, 0.042, se],
        ],
        j,
      ),
      [0, 0, 0],
      null,
      [1.18, 1, 0.91],
    );
    const R = r(
      [
        [0, 0, Y0],
        [0.071, 0, se],
        [0.077, 0.034, re],
        [0.112, 0.099, 6272945],
        [0.115, 0.109, E0],
        [0.11, 0.124, at],
        [0.092, 0.105, at],
        [0.092, 0.088, 9453599],
        [0, 0.088, 5315604],
      ],
      j,
    );
    for (const M of [-0.13, 0.13]) P(R, [-0.32, 0.042, M]);
    return v();
  }
  function C(x, P, v, j = !1) {
    const R = v === 'high',
      M = v === 'low',
      d = M ? 8 : R ? 18 : 11,
      { put: F, cord: A, finish: I } = y(),
      H = x % 2 ? se : It,
      g0 = [
        [0, 0, Y0],
        [0.203, 0.006, 8804157],
        [0.284, 0.04, P],
        [0.317, 0.114, P],
        [0.317, 0.114, H],
        [0.32, 0.157, H],
        [0.32, 0.157, at],
        [0.318, 0.179, at],
        [0.318, 0.179, P],
        [0.308, 0.296, P],
        [0.279, 0.385, P],
      ];
    j
      ? g0.push(
          [0.252, 0.414, ut],
          [0.272, 0.423, at],
          [0.269, 0.461, P],
          [0.219, 0.459, at],
          [0.204, 0.401, ut],
          [0, 0.413, St],
        )
      : g0.push(
          [0.193, 0.485, P],
          [0.112, 0.546, P],
          [0.081, 0.57, ut],
          [0.085, 0.592, ut],
          [0.14, 0.655, P],
          [0.165, 0.702, at],
          [0.119, 0.692, P],
          [0.068, 0.619, St],
          [0, 0.611, Y0],
        );
    const P0 = r(g0, d),
      B0 = P0.attributes.position,
      nt = P0.attributes.color;
    for (let F0 = 0; F0 < B0.count; F0++) {
      const $0 = B0.getX(F0),
        e = B0.getY(F0),
        D = B0.getZ(F0),
        k = Math.atan2($0, D),
        a = Math.cos(6 * k + x + 2 * e) * 0.67 + 0.33 * Math.sin(k * 3 + x),
        c = Math.max(0, (e - 0.32) / 0.38),
        B = 0.036 + c * 0.132,
        z = 1 + 0.068 * Math.cos(k * 2 + x) + 0.045 * Math.cos(4 * k) * (1 - c) + a * B,
        T = 0.92 + a * (0.1 + 0.23 * c);
      (B0.setXYZ(
        F0,
        $0 * z + Math.sin(x) * e * e * 0.123,
        e + (0.018 * Math.sin(k + x) + 0.026 * a) * c,
        D * z * 0.95 + 0.066 * c * c,
      ),
        nt.setXYZ(F0, nt.getX(F0) * T, nt.getY(F0) * T, nt.getZ(F0) * T));
    }
    if ((P0.computeVertexNormals(), F(h(P0, 'weave', 0.093, { k: 0.65 })), j)) {
      if (
        (F(
          r(
            [
              [0.212, 0.42, St],
              [0.181, 0.474, 8856870],
              [0.103, 0.494, 11875621],
              [0, 0.502, 16355636],
            ],
            d,
          ),
        ),
        !M)
      ) {
        const F0 = Lt();
        for (let $0 = 0; $0 < (R ? 31 : 15); $0++) {
          const e = 0.032 * Math.sqrt($0),
            D = $0 * 2.4,
            k = W0(D, e, 0.49 - 0.043 * (e / 0.184) ** 2);
          for (let a = 0; a < 4; a++)
            F0.tri(
              zt(k, W0((a * ht) / 4, 0.046, 0)),
              zt(k, W0(((a + 1) * ht) / 4, 0.046, 0)),
              zt(k, [0.007, 0.036, 0]),
              [10236704, 5380393, 12404511][$0 % 3],
              10236704,
              $0 % 4 ? 15300408 : 16762718,
            );
        }
        F(F0.geometry());
      }
    } else {
      const F0 = Math.sin(x) * 0.041;
      (F(
        r(
          [
            [0.115, 0.536, ut],
            [0.108, 0.558, E0],
            [0.113, 0.571, It],
            [0.111, 0.6, It],
            [0.133, 0.617, ot],
          ],
          d,
        ),
        [F0, 0, 0.033],
      ),
        R && F(i(0.098, 0.021, ot, 4, d), [F0, 0.566, 0.025], [Math.PI / 2, 0, 0]),
        M || F(i(0.095, 0.016, at, 4, d), [F0, 0.598, 0.032], [Math.PI / 2, 0, 0]),
        A(
          [
            [F0, 0.59, 0.113],
            [0.041, 0.54, 0.188],
            [0.094, 0.454, 0.263],
          ],
          0.014,
          St,
          4,
        ),
        A(
          [
            [F0, 0.59, 0.113],
            [-0.098, 0.49, 0.192],
            [-0.102, 0.428, 0.242],
          ],
          0.012,
          E0,
          4,
        ));
      const $0 = Lt(),
        e = (k, a, c) => [k + 0.091, a, 0.251 + (0.465 - a) * 0.74 + c],
        D = (k, a, c) => $0.quad(e(-0.061, k, 0), e(0.061, k, 0), e(0.061, a, 0), e(-0.061, a, 0), c);
      (D(0.332, 0.351, E0),
        D(0.351, 0.454, H),
        D(0.454, 0.472, E0),
        $0.quad(
          e(0, 0.358, 0.002),
          e(0.039, 0.403, 0.002),
          e(0, 0.449, 0.002),
          e(-0.039, 0.403, 0.002),
          E0,
          at,
        ),
        F($0.geometry()));
    }
    return I();
  }
  function Q(x) {
    const P = Lt(),
      v = (R, M, d = 0) => [R, 0.013 + d + 0.002 * Math.cos(6 * R + M), M];
    function j(R, M, d, F) {
      P.quad(v(-R, M, d), v(R, M, d), v(R, -M, d), v(-R, -M, d), F);
    }
    if (
      (j(1.05, 0.82, 0, Y0),
      j(1.03, 0.8, 0.003, It),
      j(0.992, 0.762, 0.006, at),
      j(0.966, 0.736, 0.009, se),
      j(0.834, 0.602, 0.012, ot),
      j(0.802, 0.57, 0.015, 8798264),
      x !== 'low')
    )
      for (const R of [-1, 1]) {
        for (let M = -5; M <= 5; M++) {
          const d = M * 0.158,
            F = R * 0.669;
          P.quad(
            v(d, F + 0.066, 0.014),
            v(d + 0.072, F, 0.014),
            v(d, F - 0.066, 0.014),
            v(d - 0.072, F, 0.014),
            M % 2 ? E0 : at,
          );
        }
        for (let M = 0; M < 22; M++) {
          const d = -0.745 + M * 0.071,
            F = 1.117 + 0.018 * Math.sin(M * 23),
            A = R < 0 ? -F : 1.036,
            I = R < 0 ? -1.036 : F;
          P.quad(v(A, d + 0.032), v(I, d + 0.039), v(I, d), v(A, d), M % 4 ? at : ot);
        }
      }
    return P.geometry();
  }
  function _(x) {
    const P = x === 'high' ? 16 : 10,
      { put: v, cord: j, finish: R } = y();
    if (
      (v(
        r(
          [
            [0, 0.6, 12800040],
            [0.21, 0.634, 11617828],
            [0.324, 0.706, 6697256],
            [0.376, 0.797, eo],
            [0.388, 0.868, ce],
            [0.383, 0.888, E0],
            [0.372, 0.907, ot],
            [0.358, 0.961, ce],
            [0.404, 0.981, Y0],
            [0.404, 1.015, ot],
            [0.376, 1.028, 16764796],
            [0.34, 1.014, ce],
            [0.327, 0.941, Y0],
            [0.326, 0.941, 12143136],
            [0, 0.941, 7680026],
          ],
          P,
        ),
      ),
      j(
        [
          [-0.395, 0.955, 0],
          [-0.337, 1.19, 0],
          [-0.18, 1.333, 0],
          [0, 1.386, 0],
          [0.18, 1.333, 0],
          [0.337, 1.19, 0],
          [0.395, 0.955, 0],
        ],
        0.02,
        ce,
      ),
      x !== 'low')
    )
      for (const M of [-1, 1]) v(i(0.053, 0.019, ot, 4, 8), [M * 0.396, 0.945, 0]);
    if (x !== 'low') {
      const M = Lt();
      for (let d = 0; d < 12; d++) {
        const F = (ht * d) / 12;
        M.quad(
          W0(F, 0.38, 0.799),
          W0(F + 0.063, 0.392, 0.826),
          W0(F, 0.395, 0.856),
          W0(F - 0.063, 0.392, 0.826),
          ot,
          at,
        );
        const A = W0(F, 0.12 + 0.117 * Math.sin(F * 7), 0.944);
        M.tri(
          zt(A, [-0.055, 0, 0.026]),
          zt(A, [0.047, 0, 0.01]),
          zt(A, [0.024, 0.008, -0.048]),
          [9745743, 16764518, 15364915][d % 3],
        );
      }
      v(M.geometry());
    }
    return R();
  }
  function o0(x) {
    const P = x === 'low',
      v = x === 'high',
      { put: j, finish: R } = y();
    for (let d = 0; d < (P ? 3 : 6); ++d) {
      const F = d * 2.4,
        A = 0.42 + 0.14 * Math.cos(d * 5),
        I = r(
          [
            [0.079, -0.02, ut],
            [0.085, A - 0.02, d % 2 ? 8276786 : ut],
            [0.081, A, Y0],
            [0.081, A, ot],
            [0.061, A, at],
            [0, A, St],
          ],
          P ? 5 : 7,
        );
      j(I, W0(F, 0.14, 0.06), [0.34, F, 0, 'YXZ']);
    }
    const M = r(
      [
        [0.216, 0, Y0],
        [0.234, 0.032, ut],
        [0.248, 0.048, ot],
        [0.282, 0.164, 16240001],
        [0.287, 0.178, It],
        [0.302, 0.229, 11092778],
        [0.316, 0.282, 15644256],
        [0.323, 0.307, Y0],
        [0.341, 0.319, E0],
        [0.339, 0.352, 16041855],
        [0.29, 0.354, ot],
        [0.273, 0.273, Y0],
        [0, 0.271, eo],
      ],
      P ? 8 : v ? 16 : 10,
    );
    if ((j(h(M, 'weave', 0.12, { k: 0.88 })), !P)) {
      const d = Lt();
      for (let F = 0; F < 12; F++) {
        const A = (ht * F) / 12;
        d.quad(
          W0(A - 0.043, 0.237, 0.032),
          W0(A + 0.043, 0.237, 0.032),
          W0(A + 0.043, 0.328, 0.305),
          W0(A - 0.043, 0.328, 0.305),
          St,
          ot,
        );
      }
      j(d.geometry());
    }
    return R();
  }
  function Z(x) {
    const { put: P, finish: v } = y();
    for (let j = 0; j < 5; ++j) {
      const R = (j * ht) / 5,
        M = r(
          [
            [0.085, 0, Y0],
            [0.09, 0.41, 5518385],
            [0.067, 0.53, 13847583],
            [0.055, 0.59, 16751666],
            [0, 0.59, Y0],
          ],
          x === 'low' ? 4 : 6,
        );
      P(M, W0(R, 0.697, 0.097), [-1.35, R + 0.23, 0, 'YXZ']);
    }
    return v();
  }
  function q(x) {
    const { put: P, cord: v, finish: j } = y();
    if (
      (P(
        r(
          [
            [0.121, 1.631, Y0],
            [0.125, 1.654, E0],
            [0.122, 1.68, It],
            [0.1, 1.792, It],
            [0.111, 1.821, E0],
            [0.11, 1.84, ut],
          ],
          10,
        ),
      ),
      x !== 'low')
    )
      for (let R = 0; R < 2; R++) {
        const M = [0.17 + 0.105 * R, 1.547 - 0.108 * R, 0.077];
        (v([[0, 1.769, 0.097], [0.104, 1.726, 0.119], M], 0.013, ot, 4),
          P(
            r(
              [
                [0.061, -0.175, 9114662],
                [0.041, -0.064, 15156521],
                [0.022, -0.038, Y0],
                [0.036, -0.023, E0],
                [0.018, 0, at],
              ],
              6,
            ),
            M,
            [0, 0, 0.24],
          ));
      }
    return j();
  }
  return {
    stool: N,
    kettle: m,
    teaTray: S,
    sack: C,
    blanket: Q,
    cauldron: _,
    kindling: o0,
    coals: Z,
    lash: q,
  };
}
const Ft = Math.PI * 2,
  ke = '#302435',
  Pt = '#e4b260',
  yo = '#218e90',
  _e = '#193552',
  Bt = '#ffe5ab',
  we = 4.61;
function Wn(t, n) {
  const s = Dt(8912);
  (t.save(), t.translate(n / 2, n / 2), t.scale(n / (2 * we), n / (2 * we)), (t.lineJoin = 'round'));
  const f = (m) => {
      ((t.fillStyle = m), t.fill());
    },
    h = (m, S) => {
      ((t.strokeStyle = m), (t.lineWidth = S), t.stroke());
    };
  function i(m, S, C, Q) {
    (t.beginPath(), t.arc(0, 0, m, 0, Ft), S && f(S), C && h(C, Q));
  }
  function r(m, S, C, Q) {
    t.beginPath();
    for (const [_, o0] of m) t.lineTo(_, o0);
    (t.closePath(), f(S), C && h(C, Q));
  }
  function y(m, S, C, Q) {
    (r(
      [
        [-S, m],
        [0, m - C],
        [S, m],
        [0, m + C],
      ],
      Q,
      Pt,
      0.031,
    ),
      r(
        [
          [-S * 0.75, m],
          [0, m - C * 0.75],
          [S * 0.75, m],
          [0, m + C * 0.75],
        ],
        '#fff5cc55',
      ),
      r(
        [
          [-S * 0.52, m],
          [0, m - C * 0.46],
          [S * 0.52, m],
          [0, m + C * 0.46],
        ],
        Bt,
      ));
  }
  i(we + 0.03, '#5e4440');
  function b(m, S, C, Q, _) {
    for (let o0 = 0; o0 < C; o0++) {
      let j = function (R, M) {
        const d = Z - (0.016 + R) / q,
          F = Z - (0.016 + R) / x,
          A = q + R,
          I = x - R;
        r(
          [
            v(A, -d + 0.009),
            v(A, 0),
            v(A, d - 0.009),
            v(A + 0.045, d),
            v(I - P, F),
            v(I, F - P / I),
            v(I, 0),
            v(I, -F + 0.012),
            v(I - 0.052, -F),
            v(A + 0.035, -d),
          ],
          M,
        );
      };
      (t.save(), t.rotate(((o0 + Q) * Ft) / C));
      const Z = Math.PI / C,
        q = m + 0.016,
        x = S - 0.016,
        P = 0.014 + s() ** 2 * 0.079,
        v = (R, M) => [Math.sin(M) * R, Math.cos(M) * R];
      if (
        (j(0, '#886350'),
        j(0.019, '#edc597'),
        j(0.041, _[Math.floor(s() * _.length)]),
        t.beginPath(),
        t.arc(0, 0, x - 0.04, Math.PI / 2 - Z + 0.021, Math.PI / 2 + Z - 0.021),
        h('#5c35436e', 0.041),
        s() < 0.29)
      ) {
        const R = (s() - 0.5) * 0.4;
        (t.beginPath(),
          t.moveTo(R, q + 0.02),
          t.lineTo(R + 0.09, q + 0.12),
          t.lineTo(R + 0.05, q + 0.17),
          t.lineTo(R + 0.14, q + 0.28),
          h('#53333868', 0.016));
      }
      t.restore();
    }
  }
  const N = ['#a58974', '#c6a58a', '#c09b7b', '#ae8f79', '#d2af90'];
  (b(3.85, we, 32, 0, N),
    b(3.12, 3.85, 24, 0, ['#95776c', '#9f8074', '#9a7767', '#a88b7d']),
    b(2.48, 3.12, 24, 0.5, N));
  for (let m = 0; m < 8; m++)
    (t.rotate(Ft / 8),
      r(
        [
          [-0.4, 4.22],
          [0, 3.92],
          [0.4, 4.22],
          [0, 4.52],
        ],
        ke,
      ),
      y(4.22, 0.33, 0.24, '#882e38'),
      r(
        [
          [-0.4, 3.37],
          [0, 3.56],
          [0.4, 3.37],
          [0, 3.69],
        ],
        '#634243',
        '#ebc286',
        0.025,
      ),
      r(
        [
          [-0.21, 3.37],
          [0, 3.25],
          [0.21, 3.37],
          [0, 3.48],
        ],
        yo,
        Pt,
        0.022,
      ));
  (i(2.49, _e, ke, 0.065),
    i(2.39, '#146166', Pt, 0.063),
    i(2.19, '#1a3650', Bt, 0.031),
    i(2.11, null, '#b47d49', 0.019));
  for (let m = 0; m < 64; m++)
    (t.rotate(Ft / 64),
      r(
        [
          [-0.066, 2.286],
          [0, 2.229],
          [0.066, 2.286],
          [0, 2.343],
        ],
        m % 2 ? '#55b9b5' : Bt,
      ));
  for (let m = 0; m < 8; m++) {
    (t.rotate(Ft / 8), t.save(), t.rotate(Ft / 16), y(1.57, 0.185, 0.42, '#9c343a'), t.restore());
    for (const S of [-1, 1]) {
      const C = [S * 0.475, 1.14];
      (r([[0, 0.24], C, [0, 2.07]], S > 0 ? '#167283' : '#58c5bf', Pt, 0.047),
        r(
          [
            [S * 0.06, 0.55],
            [S * 0.37, 1.14],
            [S * 0.06, 1.78],
          ],
          S > 0 ? '#0d536a' : '#3faaa8',
        ),
        r(
          [
            [S * 0.06, 0.55],
            [S * 0.37, 1.14],
            [S * 0.06, 1.04],
          ],
          '#17344973',
        ));
    }
    ((t.fillStyle = Bt), t.fillRect(-0.009, 0.57, 0.018, 1.46));
  }
  (i(0.59, '#8d353b', ke, 0.06), i(0.54, null, Pt, 0.03), i(0.385, _e, Bt, 0.039));
  for (let m = 0; m < 16; m++)
    (t.rotate(Ft / 16),
      r(
        [
          [-0.06, 0.18],
          [0, 0.33],
          [0.06, 0.18],
        ],
        Pt,
      ));
  (i(0.18, Pt, '#b87834', 0.025), i(0.11, Bt));
  for (let m = 0; m < 9400; m++) {
    const S = (s() - 0.5) * 9.3,
      C = (s() - 0.5) * 9.3;
    ((t.fillStyle = m % 2 ? '#39263c32' : '#fff0d43d'),
      t.fillRect(S, C, 0.012 + s() ** 4 * 0.076, 0.009 + s() * 0.021));
  }
  t.restore();
}
function In(t, n, s, { gates: f, hero: h, shops: i, kings: r, camps: y }) {
  const b = Dt(72171),
    N = (d) => d[Math.floor(b() * d.length)];
  (t.save(), t.translate(s / 2, s / 2), t.scale(s / n, s / n));
  const m = (d) => {
      ((t.fillStyle = d), t.fill());
    },
    S = (d, F) => {
      ((t.strokeStyle = d), (t.lineWidth = F), t.stroke());
    },
    C = (d, F, A, I) => {
      t.beginPath();
      for (const [H, g0] of d) t.lineTo(H, g0);
      (t.closePath(), m(F), A && S(A, I));
    },
    Q = (d, F, A, I) => {
      (t.beginPath(), t.arc(0, 0, d, 0, Ft), m(F));
    },
    _ = (d, F, A, I) => {
      const H = t.createRadialGradient(d, F, 0, d, F, A);
      (H.addColorStop(0, I),
        H.addColorStop(1, 'rgba(43,21,41,0)'),
        (t.fillStyle = H),
        t.fillRect(d - A, F - A, A * 2, A * 2));
    },
    o0 = (d, F, A, I, H, g0, P0) =>
      C(
        [
          [d - A, F],
          [d, F - I],
          [d + A, F],
          [d, F + I],
        ],
        H,
        g0,
        P0,
      );
  function Z(d, F, A, I, H, g0 = 0) {
    for (let P0 = 0; P0 < A; P0++) {
      const B0 = I + (P0 * Ft) / A,
        nt = I + ((P0 + 1) * Ft) / A,
        F0 = F - b() * g0,
        $0 = (e, D, k) => {
          (t.beginPath(), t.arc(0, 0, D, B0 + k, nt - k), t.arc(0, 0, e, nt - k, B0 + k, !0), t.closePath());
        };
      ($0(d, F0, 0),
        m('#473949'),
        S('#433546', 0.055),
        $0(d + 0.045, F0 - 0.045, 0.042 / d),
        m(N(H)),
        t.beginPath(),
        t.arc(0, 0, F0 - 0.075, B0 + 0.065 / d, nt - 0.065 / d),
        S(Math.sin(B0 - 0.7) > 0 ? '#ffdeaaad' : '#49374177', 0.072));
    }
  }
  const q = ['#93593329', '#78422f32', '#fff0bb45', '#a56f4344', '#fff1bb70', '#71422f66'].map((d) => ({
    color: d,
    p: new Path2D(),
  }));
  function x(d, F, A, I, H) {
    const g0 = q[d].p;
    (g0.moveTo(F - I, A + I * 0.65),
      g0.lineTo(F, A - H),
      g0.lineTo(F + I, A - I * 0.65),
      g0.lineTo(F + I * 0.18, A + H));
  }
  function P(d, F, A) {
    (x(5, d + A * 0.3, F - A * 0.3, A * 1.17, A),
      x(3, d, F, A, A),
      x(4, d - A * 0.16, F + A * 0.16, A * 0.8, A * 0.45));
  }
  for (let d = 0; d < 1800; d++) {
    const F = (b() - 0.5) * 158,
      A = (b() - 0.5) * 158,
      I = 0.8 + b() * 4.2,
      H = b() < 0.26;
    H && _(F, A, I * 0.65, 'rgba(115,65,42,0.11)');
    for (let g0 = 0; g0 < 17; g0++) {
      const P0 = (b() - 0.5) * I,
        B0 = (b() - 0.5) * I * 0.44,
        nt = F + P0 + B0,
        F0 = A - P0 + B0;
      g0 < 3 && H
        ? P(nt, F0, 0.055 + b() * 0.12)
        : x(H ? g0 % 2 : 2, nt, F0, 0.055 + b() ** 3 * 0.54, 0.045 + b() * 0.1);
    }
  }
  const v = ['#806463', '#917570', '#baa38c', '#b09279', '#695865'];
  for (const { color: d, p: F } of [q[0], q[1], q[2], q[5], q[3], q[4]]) ((t.fillStyle = d), t.fill(F));
  const j = ['#907665', '#ac9281', '#bc9d82', '#ae8a76', '#9d8172'],
    R = ['#297a81', '#265568', '#326c72', '#498888'];
  function M(d, F) {
    const A = d / 2;
    ((t.fillStyle = ke),
      t.fillRect(-A, 0, d, F),
      (t.fillStyle = '#9b3836'),
      t.fillRect(-A + 0.1, 0, d - 0.2, F - 0.1));
    for (const I of [-1, 1]) {
      ((t.fillStyle = Pt), t.fillRect(I * (A - 0.22) - 0.045, 0, 0.09, F - 0.18));
      for (let H = 0.19; H < F - 0.1; H += 0.38) o0(I * (A - 0.39), H, 0.1, 0.13, Bt);
    }
    for (let I = 0.45; I < F - 0.25; I += 0.93)
      (o0(0, I, A - 0.5, 0.47, _e, Pt, 0.072), o0(0, I, 0.21, 0.25, yo, Bt, 0.05));
    for (let I = -A + 0.04; I < A; I += 0.13)
      ((t.fillStyle = N([Pt, Bt])), t.fillRect(I, F - 0.07, 0.072, 0.14 + b() * 0.1));
  }
  for (const d of f) {
    const { x: F, z: A, heart: I } = d;
    (t.save(), t.translate(F, A));
    const H = d.rad;
    (Q(H + 0.87, '#503643'),
      Z(H - 0.12, H + 0.92, I ? 36 : 24, 0, j, 0.1),
      I && Z(H + 0.88, H + 1.4, 48, 0.1, R, 0.04),
      t.rotate(I ? -Math.PI / 4 : Math.atan2(-d.nx, d.nz)),
      t.translate(0, H - 0.08),
      M(I ? 2.55 : 1.92, I ? 3.02 : 2.1),
      t.restore());
  }
  for (const d of i)
    (t.save(),
      t.translate(d.x, d.z),
      t.rotate(Math.atan2(d.x, -d.z)),
      t.translate(0, -1.7),
      M(3.8, 3.95),
      t.restore());
  for (const { x: d, z: F, r: A } of r) {
    (t.save(), t.translate(d, F), _(0, 0, A + 1, '#521f37b0'), Z(A - 0.45, A + 0.24, 36, 0, v, 0.19));
    for (let I = 0; I < 12; I++)
      (t.rotate(Ft / 12),
        C(
          [
            [-0.59, A - 0.51],
            [0, A - 1.32],
            [0.59, A - 0.51],
          ],
          '#7f3234aa',
          '#60303a',
          0.085,
        ),
        o0(0, A - 0.84, 0.15, 0.18, Pt));
    t.restore();
  }
  _(h.x, h.z, 6.4, '#392038eb');
  for (let d = 0; d < 5700; d++)
    ((t.fillStyle = d % 2 ? '#39263c35' : '#ffebbd47'),
      t.fillRect(b() * 38 - 19, b() * 38 - 19, 0.04 + b() * 0.2, 0.04 + b() * 0.11));
  for (const { x: d, z: F, id: A } of y)
    if (
      (A === 'caravan' &&
        (t.save(),
        t.translate(d - 6.1, F + 0.45),
        t.rotate(0.27),
        (t.globalAlpha = 0.73),
        M(2.07, 2.86),
        t.restore()),
      !(A !== 'ruins' && A !== 'arch'))
    ) {
      (t.save(), t.translate(d, F - 6.4), _(0, 0, 6.8, '#592a3560'));
      for (let I = -6; I <= 6; I++)
        for (let H = -1; H <= 4; H++) {
          const g0 = 0.5 + 0.28 * Math.sin(0.8 * I + H) - 0.11 * H + b() * 0.27;
          if (g0 < 0.4) continue;
          const P0 = 0.46,
            B0 = 0.43 - b() * 0.1;
          ((t.globalAlpha = Math.min(0.75, g0 - 0.19)),
            C(
              [
                [I - P0, H - B0],
                [I + P0, H - 0.44],
                [I + P0, H + B0],
                [I - P0, H + 0.43],
              ],
              N(j),
              '#734437',
              0.075,
            ),
            (H === 1 || H === -1) && o0(I, H, 0.36, 0.32, N(R), Bt, 0.055));
        }
      t.restore();
    }
  t.restore();
}
const Re = ['high', 'mid', 'low'],
  ge = { best: 'high', fast: 'mid', lite: 'low' },
  xe = wo.preset === 'bold' ? [0.02, 0.045, 0.04, 0.035] : [0.016, 0.03, 0.028, 0.026],
  ve = wo.line ?? 1,
  Jo = {
    high: { thin: xe[0] * ve, med: xe[1] * ve, cast: !0, segS: 40, segG: 64, pat: 1, keep: 2, crease: !0 },
    mid: { thin: 0, med: xe[2] * ve, cast: !0, segS: 32, segG: 48, pat: 0.75, keep: 1, crease: !0 },
    low: { thin: 0, med: xe[3] * ve, cast: !1, segS: 24, segG: 32, pat: 0.5, keep: 0 },
  },
  Ho = new Ce(2824980),
  l = {
    felt: 15656402,
    feltRoof: 15916208,
    feltRoof2: 13807505,
    feltShade: 13812907,
    lip: 12167566,
    dust: 12559484,
    seam: 13615786,
    rope: 7230010,
    wood: 12081706,
    woodDark: 8141342,
    lattice: 12615752,
    interior: 2365199,
    gold: 14067770,
    goldDark: 10253348,
    cream: 15982500,
    hair: 15986662,
    hairTip: 13222322,
    char: 2761246,
    ash: 7169115,
    soot: 2234387,
    scorch: 6177842,
    brown: 9398858,
    ember: 16747066,
    stone: 10195073,
    stoneDark: 7760734,
    churn: 10119742,
    churnBand: 4929064,
    saddle: 10105634,
    iron: 3880757,
    felt2: 14207664,
    gRed: 11218997,
    gBlue: 1472389,
    pole: 7219740,
  };
Object.assign(l, { gold: 15251287, goldDark: 9787698, cream: 14271642, saddle: 8268832 });
const To = [10236710, 3100032, 4025152, 11897396, 11832382],
  Eo = [14238511, 3437782, 4169284, 14461482, 14067770],
  tn = ['red', 'blue', 'green', 'yellow', 'gold'],
  oo = {
    small: {
      r: Oe.r,
      Hw: 1.3,
      eave: Oe.r + 0.1,
      Hc: 2.4,
      rc: 0.5,
      tube: 0.08,
      ropes: [0.24, 0.55, 0.84],
      rope: 0.03,
      band: [0.98, 1.22],
      door: { w: 0.72, h: 0.98, y0: 0.07, fw: 0.09 },
      nRoofRopes: 8,
      bulge: 0.06,
    },
    great: {
      r: Se.r,
      Hw: 2,
      eave: Se.r + 0.14,
      Hc: 4.2,
      rc: 0.85,
      tube: 0.12,
      ropes: [0.36, 0.86, 1.32],
      rope: 0.042,
      band: [1.5, 1.92],
      door: { w: 1.4, h: 1.45, y0: 0.1, fw: 0.14 },
      nRoofRopes: 12,
      bulge: 0.08,
    },
  },
  be = { phi: Math.PI / 4, R: Se.r + 0.55, base: 0.38, disc: 5.55, tail: 1.25 },
  Xt = (t, n, s) => t + (n - t) * s,
  kt = (t, n, s) => (t < n ? n : t > s ? s : t),
  en = (t) => t * t * (3 - 2 * t),
  f0 = Math.PI * 2;
function ie(t, n, s) {
  let f = Math.imul(t | 0, 374761393) + Math.imul(n | 0, 668265263) + Math.imul(s | 0, 2147483587);
  return ((f = Math.imul(f ^ (f >>> 13), 1274126177)), ((f ^ (f >>> 16)) >>> 0) / 4294967296);
}
const ze = new rt(0, 1, 0),
  on = new rt(0, 0, 1),
  Kt = new rt(),
  Mo = new rt(),
  qt = new go(),
  no = new Lo(),
  _t = new rt(),
  ao = new Map();
function mt(t) {
  let n = ao.get(t);
  return (n || ao.set(t, (n = new Ce(t))), n);
}
const nn = (t) => '#' + t.toString(16).padStart(6, '0');
function yt(t, n) {
  const s = new Ce(t);
  return ((s.r *= n), (s.g *= n), (s.b *= n), s.getHex());
}
function X0(t, n, s) {
  return (
    no.set(n ? n[0] : 0, n ? n[1] : 0, n ? n[2] : 0, (n && n[3]) || 'XYZ'),
    qt.setFromEuler(no),
    s === void 0 ? _t.set(1, 1, 1) : typeof s == 'number' ? _t.setScalar(s) : _t.set(s[0], s[1], s[2]),
    new Vt().compose(Kt.set(t ? t[0] : 0, t ? t[1] : 0, t ? t[2] : 0), qt, _t)
  );
}
function Ot(t, n, s = 1) {
  Kt.set(n[0] - t[0], n[1] - t[1], n[2] - t[2]);
  const f = Kt.length() || 1e-6;
  return (
    Kt.divideScalar(f),
    qt.setFromUnitVectors(ze, Kt),
    _t.set(s, f, s),
    new Vt().compose(Mo.set((t[0] + n[0]) / 2, (t[1] + n[1]) / 2, (t[2] + n[2]) / 2), qt, _t)
  );
}
function Et(t, n, s = 1) {
  return (
    Kt.set(n[0], n[1], n[2]).normalize(),
    qt.setFromUnitVectors(on, Kt),
    _t.setScalar(s),
    new Vt().compose(Mo.set(t[0], t[1], t[2]), qt, _t)
  );
}
function an(t, n, s, f, h) {
  return new Vt().compose(new rt(t, n, s), new go().setFromAxisAngle(ze, Math.atan2(f, h)), new rt(1, 1, 1));
}
function sn(t) {
  for (const n in t.attributes) {
    const s = t.attributes[n],
      f = s.itemSize,
      h = s.array;
    for (let i = 0; i < s.count; i += 3)
      for (let r = 0; r < f; r++) {
        const y = (i + 1) * f + r,
          b = (i + 2) * f + r,
          N = h[y];
        ((h[y] = h[b]), (h[b] = N));
      }
  }
}
const U0 = new Uo(1, 1, 1),
  so = new Map(),
  ro = new Map(),
  co = new Map(),
  io = new Map(),
  lt = (t) => {
    let n = so.get(t);
    return (n || so.set(t, (n = new Ne(1, 1, 1, t))), n);
  },
  $t = (t) => {
    let n = ro.get(t);
    return (n || ro.set(t, (n = new _o(1, 1, t))), n);
  },
  te = (t, n) => {
    const s = t * 100 + n;
    let f = co.get(s);
    return (f || co.set(s, (f = new xo(1, t, n))), f);
  },
  le = (t) => {
    let n = io.get(t);
    return (n || io.set(t, (n = new No(1, t))), n);
  },
  ye = new Vo(1, 0),
  lo = new Oo(1, 0);
function Qt(t, n) {
  const s = [];
  let f = 0,
    h = 0;
  for (const Z of t) {
    const q = Z.g.index ? Z.g.toNonIndexed() : Z.g.clone();
    (q.applyMatrix4(Z.m),
      Z.m.determinant() < 0 && sn(q),
      (Z.flat || !q.attributes.normal) && (q.deleteAttribute('normal'), q.computeVertexNormals()));
    const x = q.attributes.position.count;
    (s.push({ g: q, it: Z, n: x, o: 0 }), (f += x), n && Z.ol > 0 && (h += x));
  }
  const i = f + h,
    r = new Float32Array(i * 3),
    y = new Float32Array(i * 3),
    b = new Float32Array(i * 3),
    N = new Float32Array(i),
    m = new Float32Array(i),
    S = s.some((Z) => !Z.it.noPat && (Z.it.pat || Z.g.attributes.pat)),
    C = S ? new Float32Array(i * 2) : null,
    Q = S ? new Float32Array(i * 2).fill(-1) : null;
  let _ = 0;
  const o0 = new Ce();
  for (const Z of s) {
    const { g: q, it: x, n: P } = Z,
      v = q.attributes.position.array;
    if (
      (r.set(v, _ * 3),
      C &&
        !x.noPat &&
        (x.pat
          ? rn(C, Q, _, v, P, x.pat)
          : q.attributes.pat &&
            (C.set(q.attributes.patUv.array, _ * 2), Q.set(q.attributes.pat.array, _ * 2))),
      y.set(q.attributes.normal.array, _ * 3),
      x.f)
    )
      for (let R = 0; R < P; R += 3) {
        const M = R * 3,
          d = (v[M] + v[M + 3] + v[M + 6]) / 3,
          F = (v[M + 1] + v[M + 4] + v[M + 7]) / 3,
          A = (v[M + 2] + v[M + 5] + v[M + 8]) / 3,
          I = v[M + 3] - v[M],
          H = v[M + 4] - v[M + 1],
          g0 = v[M + 5] - v[M + 2],
          P0 = v[M + 6] - v[M],
          B0 = v[M + 7] - v[M + 1],
          nt = v[M + 8] - v[M + 2];
        let F0 = H * nt - g0 * B0,
          $0 = g0 * P0 - I * nt,
          e = I * B0 - H * P0;
        const D = Math.hypot(F0, $0, e) || 1;
        (o0.copy(mt(x.c !== void 0 ? x.c : 16777215)), x.f(d, F, A, F0 / D, $0 / D, e / D, R / 3, o0));
        for (let k = 0; k < 3; k++) {
          const a = (_ + R + k) * 3;
          ((b[a] = o0.r), (b[a + 1] = o0.g), (b[a + 2] = o0.b));
        }
      }
    else if (x.c === void 0 && q.attributes.color) b.set(q.attributes.color.array, _ * 3);
    else {
      const R = x.c === void 0 ? mt(16777215) : typeof x.c == 'number' ? mt(x.c) : x.c;
      for (let M = 0; M < P; M++) {
        const d = (_ + M) * 3;
        ((b[d] = R.r), (b[d + 1] = R.g), (b[d + 2] = R.b));
      }
    }
    const j = Z.it.gl ?? (typeof Z.it.c == 'number' && !Z.it.f ? cn.get(Z.it.c) : void 0);
    (j && m.fill(j, _, _ + P), (Z.o = _), (_ += P));
  }
  if (n) {
    for (const Z of s)
      if (Z.it.ol > 0) {
        const q = Z.it.ol;
        for (let x = 0; x < Z.n; x += 3)
          for (let P = 0; P < 3; P++) {
            const v = (Z.o + x + (P === 0 ? 0 : 3 - P)) * 3,
              j = (_ + x + P) * 3,
              R = y[v],
              M = y[v + 1],
              d = y[v + 2],
              F = Math.hypot(R, M, d) || 1;
            ((r[j] = r[v] + (R / F) * q),
              (r[j + 1] = r[v + 1] + (M / F) * q),
              (r[j + 2] = r[v + 2] + (d / F) * q),
              (y[j] = R / F),
              (y[j + 1] = M / F),
              (y[j + 2] = d / F),
              (b[j] = b[v]),
              (b[j + 1] = b[v + 1]),
              (b[j + 2] = b[v + 2]));
          }
        _ += Z.n;
      }
  }
  (N.fill(1, 0, f), N.fill(2, f));
  for (const Z of s) Z.g.dispose();
  return { pos: r, nor: y, col: b, flag: N, gl: m, pu: C, pp: Q, nb: f, n: i };
}
function rn(t, n, s, f, h, i) {
  const [r, y] = Array.isArray(i.tile) ? i.tile : [i.tile, i.tile],
    b = Math.max(1, Math.round((f0 * i.R) / r)),
    N = Wo(i);
  for (let m = 0; m < h; m += 3) {
    const S = [0, 1, 2].map((_) => Math.atan2(f[(m + _) * 3], f[(m + _) * 3 + 2])),
      C = Math.min(...S),
      Q = Math.max(...S);
    for (let _ = 0; _ < 3; _++) {
      const o0 = (m + _) * 3,
        Z = f[o0],
        q = f[o0 + 1],
        x = f[o0 + 2];
      let P = S[_];
      Q - C > Math.PI && P < 0 && (P += f0);
      const v = (s + m + _) * 2;
      ((t[v] = (P / f0) * b),
        (t[v + 1] =
          i.proj === 'band'
            ? (q - i.y0) / (i.y1 - i.y0)
            : i.proj === 'roof'
              ? ((i.R - Math.hypot(Z, x)) * 1.15) / y
              : q / y),
        (n[v] = N[0]),
        (n[v + 1] = N[1]));
    }
  }
}
const cn = new Map([
    [l.gold, 1],
    [l.goldDark, 1],
    [l.iron, 1],
    [l.pole, 0.5],
    [l.saddle, 0.5],
  ]),
  Le = new rt(22, 26, 22).normalize(),
  ln = [0.2, 0.35, 0.5, 0.7].map(
    (t) => new rt(Math.cos(t) * Math.SQRT1_2, Math.sin(t), Math.cos(t) * Math.SQRT1_2),
  ),
  fn = 21,
  un = -0.6,
  hn = -0.72;
function dn(t, n, s, f, h) {
  if (t * Le.x + n * Le.y + s * Le.z > un) return !0;
  if (Math.hypot(f, h) > fn) return !1;
  for (const i of ln) if (t * i.x + n * i.y + s * i.z > hn) return !0;
  return !1;
}
function fo(t, n) {
  const { pos: s, n: f } = t,
    h = new Uint8Array(f / 3),
    i = new rt(),
    r = new rt(),
    y = new rt();
  let b = 0;
  for (let S = 0; S < f / 3; S++) {
    (i.fromArray(s, S * 9),
      r.fromArray(s, S * 9 + 3),
      y.fromArray(s, S * 9 + 6),
      n && (i.applyMatrix4(n), r.applyMatrix4(n), y.applyMatrix4(n)),
      r.sub(i),
      y.sub(i));
    const C = i.x + (r.x + y.x) / 3,
      Q = i.z + (r.z + y.z) / 3;
    r.cross(y);
    const _ = r.length();
    _ < 1e-10 || (r.divideScalar(_), dn(r.x, r.y, r.z, C, Q) && ((h[S] = 1), (b += 3)));
  }
  const N = {
    pos: new Float32Array(b * 3),
    nor: new Float32Array(b * 3),
    col: new Float32Array(b * 3),
    flag: new Float32Array(b),
    gl: new Float32Array(b),
    pu: t.pu ? new Float32Array(b * 2) : null,
    pp: t.pu ? new Float32Array(b * 2) : null,
    nb: b,
    n: b,
  };
  let m = 0;
  for (let S = 0; S < f / 3; S++)
    if (h[S]) {
      const C = S * 3;
      (N.pos.set(t.pos.subarray(C * 3, C * 3 + 9), m * 3),
        N.nor.set(t.nor.subarray(C * 3, C * 3 + 9), m * 3),
        N.col.set(t.col.subarray(C * 3, C * 3 + 9), m * 3),
        N.flag.set(t.flag.subarray(C, C + 3), m),
        t.gl && N.gl.set(t.gl.subarray(C, C + 3), m),
        t.pu &&
          (N.pu.set(t.pu.subarray(C * 2, C * 2 + 6), m * 2),
          N.pp.set(t.pp.subarray(C * 2, C * 2 + 6), m * 2)),
        (m += 3));
    }
  return N;
}
function ko(t) {
  const n = new oe();
  return (
    n.setAttribute('position', new gt(t.pos, 3)),
    n.setAttribute('normal', new gt(t.nor, 3)),
    n.setAttribute('color', new gt(t.col, 3)),
    n.setAttribute('flag', new gt(t.flag, 1)),
    t.gl && n.setAttribute('gloss', new gt(t.gl, 1)),
    t.occ && n.setAttribute('occ', new gt(t.occ, 1)),
    t.pu && (n.setAttribute('patUv', new gt(t.pu, 2)), n.setAttribute('pat', new gt(t.pp, 2))),
    n.computeBoundingSphere(),
    n
  );
}
function* pn(t, n = 0) {
  const s = [];
  for (let b = n; b < t.n; b++) t.flag[b] < 1.5 && s.push(b);
  const f = s.length,
    h = new Float32Array(f * 3),
    i = new Float32Array(f * 3);
  s.forEach((b, N) => {
    (h.set(t.pos.subarray(b * 3, b * 3 + 3), N * 3), i.set(t.nor.subarray(b * 3, b * 3 + 3), N * 3));
  });
  const r = new oe();
  (r.setAttribute('position', new gt(h, 3)),
    r.setAttribute('normal', new gt(i, 3)),
    yield* Io(r, { radius: 0.3 }));
  const y = r.attributes.occ.array;
  ((t.occ = new Float32Array(t.n)),
    s.forEach((b, N) => {
      t.occ[b] = y[N];
    }));
}
function* uo(t, n = !1) {
  const s = t.reduce((y, b) => y + b.n, 0),
    f = t.some((y) => y.pu),
    h = {
      pos: new Float32Array(s * 3),
      nor: new Float32Array(s * 3),
      col: new Float32Array(s * 3),
      flag: new Float32Array(s),
      gl: new Float32Array(s),
      pu: f ? new Float32Array(s * 2) : null,
      pp: f ? new Float32Array(s * 2).fill(-1) : null,
      n: s,
    },
    i = [];
  let r = 0;
  for (const y of t)
    (h.pos.set(y.pos, r * 3),
      h.nor.set(y.nor, r * 3),
      h.col.set(y.col, r * 3),
      h.flag.set(y.flag, r),
      y.gl && h.gl.set(y.gl, r),
      y.pu && (h.pu.set(y.pu, r * 2), h.pp.set(y.pp, r * 2)),
      (r += y.n),
      i.push(r));
  return (n && (yield* pn(h, i[0])), { geo: ko(h), ends: i });
}
function pe(t) {
  const n = Qt(
      t.map((f) => ({ ol: 0, ...f, m: f.m || new Vt() })),
      !1,
    ),
    s = new oe();
  return (
    s.setAttribute('position', new gt(n.pos, 3)),
    s.setAttribute('normal', new gt(n.nor, 3)),
    s.setAttribute('color', new gt(n.col, 3)),
    s.computeBoundingSphere(),
    s
  );
}
const Ao = new Ne(1, 1, 1, 3, 1, !0);
function mn(t) {
  return pe([
    { g: Ao, m: X0([0, 0, 0.5], [Math.PI / 2, 0, 0], [0.032, 1, 0.032]), c: 10187081 },
    { g: $t(t ? 3 : 4), m: X0([0, 0, 0.84], [-Math.PI / 2, 0, 0], [0.09, 0.3, 0.02]), c: 15262418 },
  ]);
}
const wn = Po(16777215, { vertexColors: !0 }),
  ee = wn.clone();
ee.onBeforeCompile = (t) => {
  ((t.uniforms.hullColor = { value: Ho }),
    (t.vertexShader = t.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float flag;
varying float vFlag;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
	vFlag = flag;`,
      )),
    (t.fragmentShader = t.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform vec3 hullColor;
varying float vFlag;`,
      )
      .replace(
        '#include <lights_fragment_begin>',
        Go.lights_fragment_begin.replaceAll(
          'receiveShadow',
          '( receiveShadow && vFlag > 0.5 && vFlag < 1.5 )',
        ),
      )
      .replace(
        '#include <opaque_fragment>',
        `if ( vFlag > 1.5 ) outgoingLight = finInk( vColor );
	#include <opaque_fragment>`,
      )));
};
ee.customProgramCacheKey = () => 'toon-vc-hull-v15';
function gn(t, n, s, f, h) {
  const i = n.userData;
  ((i.dr0 = h.drawRange.start),
    (i.dr1 = h.drawRange.count),
    (h.drawRange.start = 0),
    (h.drawRange.count = i.castCount));
}
function xn(t, n, s, f, h) {
  const i = n.userData;
  ((h.drawRange.start = i.dr0), (h.drawRange.count = i.dr1));
}
function ho(t) {
  const n = [];
  let s = 0;
  for (let f = 0; f + 1 < t.length; f++) {
    const h = t[f],
      i = t[f + 1],
      r = Math.hypot(i[0] - h[0], i[1] - h[1]);
    (n.push({ a: h, b: i, l: r, L0: s }), (s += r));
  }
  return {
    pts: t,
    L: s,
    at(f) {
      const h = kt(f, 0, 1) * s;
      let i = 0;
      for (; i < n.length - 1 && h > n[i].L0 + n[i].l;) i++;
      const r = n[i],
        y = r.l > 0 ? (h - r.L0) / r.l : 0;
      return {
        R: Xt(r.a[0], r.b[0], y),
        y: Xt(r.a[1], r.b[1], y),
        nr: (r.b[1] - r.a[1]) / (r.l || 1),
        ny: -(r.b[0] - r.a[0]) / (r.l || 1),
      };
    },
    sAtY(f) {
      for (const h of n)
        if (f <= h.b[1] || h === n[n.length - 1]) {
          const i = kt((f - h.a[1]) / (h.b[1] - h.a[1] || 1), 0, 1);
          return (h.L0 + i * h.l) / s;
        }
      return 1;
    },
  };
}
function Mt(t, n, s, f = 0) {
  const h = t.at(n),
    i = h.R + h.nr * f,
    r = h.y + h.ny * f;
  return [i * Math.sin(s), r, i * Math.cos(s)];
}
function Be(t, n, s) {
  const f = t.at(n);
  return [f.nr * Math.sin(s), f.ny, f.nr * Math.cos(s)];
}
function Jt(t, n, s = 0, f = f0) {
  return new ue(
    t.map(([h, i]) => new Fe(h, i)),
    Math.max(1, n),
    s,
    f,
  );
}
function Ue(t, n, s, f, h, i, r = 5) {
  const y = [];
  for (let b = 0; b <= r; b++) {
    const N = -Math.PI / 2 + (b / r) * f0;
    y.push([t + Math.cos(N) * s, n + Math.sin(N) * s]);
  }
  return Jt(y, i, f, h);
}
function fe(t, n, s, f, h, i, r, y, b) {
  const N = [],
    m = [],
    S = (Q, _) => Mt(t, Xt(n, s, _ / r), Xt(f, h, Q / i), b);
  for (let Q = 0; Q < r; Q++)
    for (let _ = 0; _ < i; _++) {
      const o0 = ((_ + 0.5) / i) * 2 - 1,
        Z = ((Q + 0.5) / r) * 2 - 1,
        q = y(o0, Z, _, Q);
      if (q == null) continue;
      const x = S(_, Q),
        P = S(_ + 1, Q),
        v = S(_ + 1, Q + 1),
        j = S(_, Q + 1),
        R = mt(q);
      N.push(...x, ...P, ...v, ...x, ...v, ...j);
      for (let M = 0; M < 6; M++) m.push(R.r, R.g, R.b);
    }
  const C = new oe();
  return (
    C.setAttribute('position', new Yt(N, 3)),
    C.setAttribute('color', new Yt(m, 3)),
    C.computeVertexNormals(),
    C
  );
}
const Me = (t, n, s, f = 1) =>
    Math.hypot(t, n) +
    f *
      (0.12 * Math.sin(5.1 * t + s) +
        0.1 * Math.sin(6.3 * n + s * 1.7) +
        0.08 * Math.sin(4.2 * (t + n) + s * 2.3)),
  po = (() => {
    const t = [
        [0, 0],
        [0.5, 0.12],
        [0.6, 0.38],
        [0.48, 0.75],
        [0.24, 1.15],
        [0, 1.5],
      ].map(([r, y]) => new Fe(r, y)),
      n = new ue(t, 7),
      s = new ue(t, 6),
      f = pe([
        { g: n, c: 16777215 },
        { g: s, m: X0([0, 0.02, 0], null, [0.55, 0.7, 0.55]), c: 16777215 },
      ]),
      h = f.attributes.color,
      i = n.index ? n.index.count : n.attributes.position.count;
    for (let r = 0; r < h.count; r++) {
      const y = r >= i;
      h.setXYZ(r, y ? 1.9 : 1.05, y ? 0.95 : 0.3, y ? 0.22 : 0.04);
    }
    return (Ae(f), f);
  })(),
  vn = (() => {
    const t = [
        [0, 0],
        [0.55, 0.2],
        [0.5, 0.75],
        [0, 1.5],
      ].map(([h, i]) => new Fe(h, i)),
      n = pe([{ g: new ue(t, 5), c: 16777215 }]),
      s = n.attributes.color,
      f = n.attributes.position;
    for (let h = 0; h < s.count; h++) {
      const i = f.getY(h) < 0.9 && Math.hypot(f.getX(h), f.getZ(h)) < 0.3;
      s.setXYZ(h, i ? 1.6 : 1.1, i ? 0.75 : 0.35, i ? 0.18 : 0.05);
    }
    return (Ae(n), n);
  })();
function* Rn({ tier: t = 'high', gates: n = vo.daimac.GATES, time: s = 'dusk', dressTent: f } = {}) {
  const h = new He();
  h.name = 'camp';
  let i = Re.includes(ge[t] || t) ? ge[t] || t : 'high',
    r = s === 'night' ? 'night' : 'dusk';
  const y = n.map((e, D) => {
      const k = e.id === 'heart' || !!e.heart,
        a = k ? oo.great : oo.small,
        c = k ? Math.SQRT1_2 : e.nx,
        B = k ? Math.SQRT1_2 : e.nz,
        z = an(e.x, 0, e.z, c, B),
        T = Math.atan2(c, B),
        Y = To[k ? 4 : Math.min(D, 3)];
      return {
        g: e,
        gi: D,
        great: k,
        D: a,
        F: z,
        theta: T,
        nx: c,
        nz: B,
        color: Y,
        wallR: (w0) =>
          a.r - a.bulge * 0.85 + a.bulge * Math.sin(Math.PI * kt((w0 / a.Hw) * 0.9 + 0.05, 0, 1)),
        W: (w0, a0, g) => new rt(w0, a0, g).applyMatrix4(z),
        at: (w0, a0, g) => [g * Math.sin(w0), a0, g * Math.cos(w0)],
        seed: 101 + D * 37,
      };
    }),
    b = y.map((e) => [e.g.x, e.g.z, e.D.r]),
    N = y.find((e) => e.great);
  let m = null;
  if (N) {
    const e = N.W(...N.at(be.phi, 0, be.R));
    ((m = [e.x, e.z]), b.push([+e.x.toFixed(3), +e.z.toFixed(3), be.base]));
  }
  function S(e) {
    const { D } = e,
      k = D.r,
      a = D.Hc + 0.25;
    if (!e.great)
      return [
        ['smoke', 0.4, 0.35, k + 0.25, 0.4, 1, 1],
        ['fire', ...Q(e), 0.32, 2, 3],
        ['smoke', 0, a, 0, 0.9, 2],
        ['smoke', -0.75, 0.6, k + 0.3, 0.8, 2, 2],
        ['fire', -0.4, 0.04, k + 0.22, 0.85, 3, 3],
        ['fire', 0.62, 0.04, k + 0.2, 0.65, 3, 3],
        ['fire', 0.72, 0.45, k + 0.12, 0.45, 3, 3],
        ['smoke', 0.7, 1.2, k + 0.3, 1.3, 3, 3],
        ['fire', -0.55, D.Hw + 0.55, k * 0.55, 0.45, 3, 3],
        ['fire', 0.3, 0.55, k * 0.35, 0.8, 4, 4],
        ['fire', -1.5, 0.3, k * 0.6, 0.6, 4, 4],
        ['fire', 2.4, 0.35, k * 0.5, 0.55, 4, 4],
        ['smoke', 0, 1.4, 0.3, 1.8, 4, 4],
      ];
    const c = Math.PI / 2;
    return [
      ['smoke', c - 0.2, 0.4, k + 0.25, 0.5, 1, 1],
      ['smoke', -c + 0.2, 0.4, k + 0.25, 0.5, 1, 1],
      ['smoke', 0, a, 0, 1.4, 2],
      ['smoke', 0.52, 1, k + 0.3, 1, 2, 2],
      ['smoke', -0.95, 1, k + 0.3, 1, 2, 2],
      ['fire', 0.95, 0.05, k + 0.25, 1, 3, 3],
      ['fire', 1.25, 0.05, k + 0.2, 0.7, 3, 3],
      ['fire', -0.55, 0.05, k + 0.25, 1, 3, 3],
      ['fire', -0.85, 0.05, k + 0.2, 0.7, 3, 3],
      ['fire', 2.25, D.Hw + 0.8, k * 0.6, 0.6, 3, 3],
      ['smoke', 0.95, 1.6, k + 0.4, 1.6, 3, 3],
      ['smoke', -0.55, 1.6, k + 0.4, 1.6, 3, 3],
      ['fire', 0.4, 0.8, k * 0.3, 1.1, 4, 4],
      ['fire', 2, 0.5, k * 0.55, 0.8, 4, 4],
      ['fire', -1.6, 0.45, k * 0.6, 0.8, 4, 4],
      ['fire', -0.3, 0.3, k * 0.75, 0.6, 4, 4],
      ['smoke', 0, 2.2, 0.5, 2.4, 4, 4],
      ['smoke', 2.6, 1.6, k * 0.5, 1.8, 4, 4],
    ];
  }
  const C = 0.75 * Math.PI;
  function Q(e) {
    return [C, e.D.Hc + 0.95, e.D.rc * 0.85];
  }
  const _ = new rt(1, 0, 0.12).normalize(),
    o0 = (() => {
      const c = [],
        B = [],
        z = [],
        T = [],
        Y = [],
        O = [],
        E = [],
        A0 = [],
        w0 = [],
        a0 = [],
        g = [],
        x0 = new rt().crossVectors(_, ze).normalize();
      for (const t0 of y) {
        if (t0.great) continue;
        const [K, e0, O0] = Q(t0),
          u0 = t0.W(...t0.at(K, e0, O0)),
          q0 = B.length / 3,
          R0 = mt(t0.color);
        for (const s0 of [1, -1]) {
          const k0 = B.length / 3;
          for (let dt = 0; dt <= 2; dt++)
            for (let K0 = 0; K0 <= 6; K0++) {
              const W = K0 / 6,
                r0 = dt / 2,
                b0 = 0.52 * (1 - 0.72 * W);
              let D0 = u0.y - 0.02 - r0 * b0;
              W > 0.8 && dt === 1 && (D0 += ((0.12 * (W - 0.8)) / 0.2) * b0);
              const G0 = [u0.x + _.x * (0.04 + W * 1.25), D0, u0.z + _.z * (0.04 + W * 1.25)];
              (B.push(...G0),
                E.push(...G0),
                z.push(x0.x * s0, 0, x0.z * s0),
                T.push(R0.r, R0.g, R0.b),
                Y.push(1),
                A0.push(Math.pow(W, 1.2)),
                w0.push(W),
                a0.push(t0.gi * 1.9 + r0 * 0.5),
                g.push(c.length));
            }
          for (let dt = 0; dt < 2; dt++)
            for (let K0 = 0; K0 < 6; K0++) {
              const W = k0 + dt * 7 + K0,
                r0 = W + 1,
                b0 = W + 6 + 1,
                D0 = b0 + 1;
              s0 > 0 ? O.push(W, r0, b0, r0, D0, b0) : O.push(W, b0, r0, r0, b0, D0);
            }
        }
        c.push({
          gi: t0.gi,
          start: q0,
          count: B.length / 3 - q0,
          cut: 1,
          burnt: -1,
          color: t0.color,
          top: u0.x,
          hidden: !1,
        });
      }
      const $ = new oe();
      ($.setAttribute('position', new Yt(B, 3)),
        $.setAttribute('normal', new Yt(z, 3)),
        $.setAttribute('color', new Yt(T, 3)),
        $.setAttribute('flag', new Yt(Y, 1)),
        $.setIndex(O),
        $.computeBoundingSphere(),
        ($.boundingSphere.radius += 1));
      const l0 = new Tt($, ee);
      ((l0.matrixAutoUpdate = !1), (l0.castShadow = !1), (l0.name = 'campPennants'));
      const v0 = Float32Array.from(E),
        M0 = Float32Array.from(A0),
        p0 = Float32Array.from(w0),
        _0 = Float32Array.from(a0),
        S0 = Uint8Array.from(g);
      function Q0(t0) {
        const K = $.attributes.position.array;
        for (let e0 = 0; e0 < M0.length; e0++) {
          const O0 = c[S0[e0]],
            u0 = M0[e0];
          if (O0.hidden) {
            K[e0 * 3 + 1] = -50;
            continue;
          }
          const q0 = Math.sin(t0 * 5.2 + _0[e0] - p0[e0] * 5.5),
            R0 = Math.sin(t0 * 3.1 + _0[e0] * 1.3 - p0[e0] * 3),
            s0 = 0.13 * u0 * q0,
            k0 = 0.05 * u0 * R0,
            dt = Math.min(p0[e0], O0.cut),
            K0 = (p0[e0] - dt) * 0.95;
          ((K[e0 * 3] = v0[e0 * 3] - _.x * K0 + x0.x * s0),
            (K[e0 * 3 + 1] = v0[e0 * 3 + 1] + k0 - 0.05 * u0),
            (K[e0 * 3 + 2] = v0[e0 * 3 + 2] - _.z * K0 + x0.z * s0));
        }
        $.attributes.position.needsUpdate = !0;
      }
      function d0(t0, K) {
        const e0 = c[t0];
        if (e0.burnt === K) return;
        ((e0.burnt = K), (e0.cut = K === 0 ? 1 : K === 1 ? 0.5 : 0), (e0.hidden = K === 2));
        const O0 = $.attributes.color,
          u0 = mt(e0.color);
        for (let q0 = e0.start; q0 < e0.start + e0.count; q0++) {
          const R0 = p0[q0],
            s0 = K === 0 ? 1 : R0 > 0.32 ? 0.25 : 0.7;
          O0.setXYZ(q0, u0.r * s0, u0.g * s0, u0.b * s0);
        }
        O0.needsUpdate = !0;
      }
      const J = new Map(c.map((t0, K) => [t0.gi, K]));
      return { mesh: l0, wave: Q0, burn: d0, byGate: J, recs: c };
    })();
  h.add(o0.mesh);
  const Z = new We({ vertexColors: !0, transparent: !0, blending: Te, depthWrite: !1 }),
    q = 48,
    x = new Ro(po, Z, q);
  ((x.count = 0),
    (x.visible = !1),
    (x.frustumCulled = !1),
    (x.castShadow = !1),
    (x.name = 'campFlames'),
    h.add(x));
  let P = [];
  const v = (() => {
      const e = Dt(77),
        D = [];
      for (let Y = 0; Y < 11; Y++) {
        const O = (Y / 11) * f0 + e(),
          E = 0.8 + e() * 0.5;
        D.push({
          g: new Ee(1, 1),
          m: X0(
            [Math.cos(O) * (0.85 + e() * 0.3), 0.35 + e() * 0.5, Math.sin(O) * (0.85 + e() * 0.3)],
            null,
            [0.16 * E, 0.55 * E, 0.16 * E],
          ),
          c: 16777215,
        });
      }
      const k = new We({ color: 14271644, transparent: !0, opacity: 0, depthWrite: !1 }),
        a = pe(D),
        c = pe(D.map((Y) => ({ ...Y, g: new Ee(1, 0) }))),
        B = new Tt(a, k);
      ((B.visible = !1), (B.castShadow = !1), (B.renderOrder = 2), (B.name = 'campDust'), h.add(B));
      let z = -1,
        T = 1;
      return {
        setLow(Y) {
          B.geometry = Y ? c : a;
        },
        setNight(Y) {
          k.color.set(Y ? 7105144 : 14271644);
        },
        start(Y) {
          (B.position.set(Y.g.x, 0, Y.g.z), (T = Y.D.r), (z = 0), (B.visible = !0));
        },
        update(Y) {
          if (z < 0) return;
          z += Y;
          const O = z / 1.8;
          if (O >= 1) {
            ((z = -1), (B.visible = !1));
            return;
          }
          const E = 1 - (1 - O) ** 3;
          (B.scale.set(T * (0.85 + 0.4 * E), 0.7 + 1.1 * E, T * (0.85 + 0.4 * E)),
            (k.opacity = 0.6 * (1 - O) ** 1.6));
        },
      };
    })(),
    j = (() => {
      const e = [],
        D = [],
        k = [],
        a = ($, l0, v0) => {
          const M0 = e.length / 3;
          (v0(), k.push({ gi: $, show: l0, start: M0, end: e.length / 3 }));
        },
        c = ($, l0, v0, M0, p0, _0) => {
          (e.push(...$, ...l0, ...v0), D.push(...M0, ...p0, ..._0));
        },
        B = ($, l0, v0, M0, p0, _0 = 18) => {
          const S0 = (J, t0) => {
              const K = (J / _0) * f0,
                e0 = Math.cos(K) * t0,
                O0 = Math.sin(K) * t0,
                u0 = $.W(
                  l0[0] + v0[0] * e0 + M0[0] * O0,
                  l0[1] + v0[1] * e0 + M0[1] * O0,
                  l0[2] + v0[2] * e0 + M0[2] * O0,
                );
              return [u0.x, u0.y, u0.z];
            },
            Q0 = $.W(...l0),
            d0 = [Q0.x, Q0.y, Q0.z];
          for (let J = 0; J < _0; J++)
            p0.forEach(([t0, K], e0) => {
              if (e0 === 0) return;
              const O0 = p0[e0 - 1][0],
                u0 = p0[e0 - 1][1];
              if (O0 === 0) c(d0, S0(J, t0), S0(J + 1, t0), u0, K, K);
              else {
                const q0 = S0(J, O0),
                  R0 = S0(J + 1, O0),
                  s0 = S0(J + 1, t0),
                  k0 = S0(J, t0);
                (c(q0, k0, s0, u0, K, K), c(q0, s0, R0, u0, K, u0));
              }
            });
        },
        z = ($, l0, v0, M0, p0, _0, S0, Q0) => {
          const d0 = (O0, u0) => {
              const q0 = $.W(
                l0[0] + v0[0] * O0 + M0[0] * u0,
                l0[1] + v0[1] * O0 + M0[1] * u0,
                l0[2] + v0[2] * O0 + M0[2] * u0,
              );
              return [q0.x, q0.y, q0.z];
            },
            J = d0(-p0 / 2, -_0 / 2),
            t0 = d0(p0 / 2, -_0 / 2),
            K = d0(p0 / 2, _0 / 2),
            e0 = d0(-p0 / 2, _0 / 2);
          (c(J, t0, K, S0, S0, Q0), c(J, K, e0, S0, Q0, Q0));
        },
        T = [1, 0, 0],
        Y = [0, 1, 0];
      for (const $ of y) {
        const { D: l0, gi: v0 } = $,
          M0 = l0.r,
          p0 = l0.door;
        a(
          v0,
          (d0) => d0 <= 3,
          () =>
            B(
              $,
              [0, l0.Hc - 0.015, 0],
              T,
              [0, 0, -1],
              [
                [0, [2.2, 1.05, 0.32]],
                [l0.rc * 0.6, [1.5, 0.62, 0.16]],
                [l0.rc * 0.95, [0.55, 0.2, 0.05]],
              ],
              16,
            ),
        );
        const _0 = M0 + 0.075,
          S0 = [2.3, 1.05, 0.32],
          Q0 = [1.5, 0.6, 0.15];
        (a(
          v0,
          (d0) => d0 <= 2,
          () => {
            const d0 = p0.w,
              J = p0.y0,
              t0 = p0.h,
              K = 0.045 * ($.great ? 1.3 : 1);
            for (const e0 of [-1, 1]) z($, [e0 * (d0 / 2 + K * 0.2), J + t0 / 2, _0], T, Y, K, t0, S0, Q0);
            (z($, [0, J + t0 + K * 0.3, _0], T, Y, d0, K, Q0, Q0),
              z($, [0, J * 0.5, _0], T, Y, d0, Math.max(0.04, J * 0.8), S0, S0),
              $.great && z($, [0, J + t0 / 2, _0 + 0.01], T, Y, K * 0.9, t0 * 0.96, S0, Q0));
          },
        ),
          a(
            v0,
            (d0) => d0 <= 3,
            () =>
              B(
                $,
                [0, 0.035, M0 + ($.great ? 1.15 : 0.75)],
                T,
                [0, 0, -1].map((d0) => d0),
                [
                  [0, [0.42, 0.2, 0.06]],
                  [0.55, [0.22, 0.1, 0.03]],
                  [1, [0, 0, 0]],
                ].map(([d0, J]) => [d0 * ($.great ? 1.5 : 1), J]),
                16,
              ),
          ),
          a(
            v0,
            (d0) => d0 === 3,
            () =>
              z(
                $,
                [0, p0.y0 + p0.h / 2, M0 + 0.03],
                T,
                Y,
                p0.w * 0.96,
                p0.h * 0.96,
                [1.6, 0.7, 0.2],
                [0.7, 0.26, 0.06],
              ),
          ));
        for (const d0 of R($))
          a(
            v0,
            (J) => J >= d0.from && J <= 3,
            () => {
              const J = [Math.cos(d0.phi), 0, -Math.sin(d0.phi)],
                t0 = $.at(d0.phi, d0.y, $.wallR(d0.y) + 0.016);
              B(
                $,
                t0,
                J.map((K) => K * d0.rw * 0.8),
                [0, d0.rh * 0.8, 0],
                [
                  [0, [1.3, 0.55, 0.14]],
                  [0.55, [0.9, 0.35, 0.08]],
                  [1, [0.25, 0.08, 0.02]],
                ],
                14,
              );
            },
          );
        a(
          v0,
          (d0) => d0 === 4,
          () =>
            B(
              $,
              [0, 0.04, 0],
              T,
              [0, 0, -1],
              [
                [0, [0.3, 0.09, 0.02]],
                [M0 * 0.8, [0.32, 0.1, 0.02]],
                [M0 * 1.18, [0, 0, 0]],
              ],
              20,
            ),
        );
      }
      const O = Float32Array.from(e),
        E = new oe();
      (E.setAttribute('position', new Yt(e, 3)),
        E.setAttribute('color', new Yt(D, 3)),
        E.computeBoundingSphere());
      const A0 = new We({ vertexColors: !0, transparent: !0, blending: Te, depthWrite: !1 });
      ((A0.polygonOffset = !0), (A0.polygonOffsetFactor = -1), (A0.polygonOffsetUnits = -2));
      const w0 = new Tt(E, A0);
      ((w0.matrixAutoUpdate = !1),
        (w0.castShadow = !1),
        (w0.renderOrder = 1),
        (w0.frustumCulled = !1),
        (w0.name = 'campGlow'));
      const a0 = y.map(() => 0),
        g = k.map(() => null);
      function x0() {
        const $ = E.attributes.position.array;
        let l0 = !1;
        (k.forEach((v0, M0) => {
          const p0 = v0.show(a0[v0.gi]);
          g[M0] !== p0 &&
            ((g[M0] = p0),
            (l0 = !0),
            p0
              ? $.set(O.subarray(v0.start * 3, v0.end * 3), v0.start * 3)
              : $.fill(0, v0.start * 3, v0.end * 3));
        }),
          l0 && (E.attributes.position.needsUpdate = !0),
          (w0.visible = r === 'night'));
      }
      return {
        mesh: w0,
        mat: A0,
        apply: x0,
        setStage($, l0) {
          ((a0[$] = l0), x0());
        },
      };
    })();
  h.add(j.mesh);
  function R(e) {
    const { D } = e;
    return e.great
      ? [
          { from: 2, phi: 0.52, y: 1.05, rw: 0.62, rh: 0.42, seed: 3 },
          { from: 2, phi: -0.95, y: 1, rw: 0.6, rh: 0.4, seed: 4 },
          { from: 3, phi: -0.55, y: 0.8, rw: 0.85, rh: 0.55, seed: 5 },
          { from: 3, phi: 0.95, y: 0.85, rw: 0.95, rh: 0.55, seed: 6 },
        ].map((k) => ({ ...k, y: Math.min(k.y, D.Hw - k.rh - 0.08) }))
      : [
          { from: 2, phi: -0.78, y: 0.5, rw: 0.42, rh: 0.3, seed: 1 },
          { from: 3, phi: 0.72, y: 0.48, rw: 0.62, rh: 0.36, seed: 2 },
        ];
  }
  const M = {};
  function* d(e) {
    const D = Jo[e],
      k = new He();
    k.name = 'camp-' + e;
    const a = [];
    for (const z of y) (a.push(yield* F(z, D, e)), yield);
    for (const z of a) k.add(z.body, z.heap);
    const c = N ? A(D, e) : null;
    (c && k.add(c.mesh), h.add(k));
    let B = 0;
    for (const z of a) B += z.tris;
    return { group: k, tents: a, std: c, tris: B };
  }
  function* F(e, D, k) {
    const { D: a, great: c } = e,
      B = a.r,
      z = k === 'low',
      T = k === 'high',
      Y = c ? D.segG : D.segS,
      O = Dt(e.seed + 7),
      E = { proxy: [], rope0: [], band01: [], door02: [], common: [], d1: [], d2: [], d3: [] },
      A0 = [],
      w0 = (o) => (o === 'med' ? D.med : o === 'thin' ? D.thin : 0),
      a0 = (o) => !o || (o === 'mid' ? D.keep >= 1 : D.keep >= 2),
      g = (o, u, w = {}) => {
        if (!a0(w.min)) return;
        const G = w.m ? w.m.clone() : X0(w.p, w.r, w.s);
        (o === 'heap' ? A0 : E[o]).push({
          g: u,
          m: G,
          c: w.c,
          f: w.f,
          flat: w.flat,
          ol: w0(w.ol),
          gl: w.gl,
          pat: z ? null : w.pat,
          noPat: z,
        });
      },
      x0 = (o) => Math.max(2, Math.round(o * D.pat)),
      $ = e.at,
      l0 = a.rope,
      v0 = c ? 0.07 : 0.05,
      M0 = c ? 0.17 : 0.12,
      p0 = new Set([0, M0, a.Hw]);
    if (!z)
      for (const o of a.ropes) (p0.add(+(o - l0 - v0).toFixed(4)), p0.add(+(o - l0 + 0.004).toFixed(4)));
    p0.add(+(a.Hw * 0.5).toFixed(4));
    const _0 = [...p0].sort((o, u) => o - u).map((o) => [e.wallR(o), o]),
      S0 = ho(_0),
      Q0 = a.Hc - a.Hw - 0.03,
      d0 = c ? [0.06, 0.17] : [0.05, 0.16],
      J = [
        ...new Set([
          0,
          ...d0,
          0.21,
          0.65,
          0.71,
          0.78,
          0.87,
          ...(z ? [0.35, 0.7] : D.keep === 1 ? [0.3, 0.55, 0.78] : [0.3, 0.5, 0.68, 0.84]),
          1,
        ]),
      ].sort((o, u) => o - u),
      t0 = [
        [a.eave - 0.03, a.Hw - 0.07],
        ...J.map((o) => [Xt(a.eave, a.rc, o), a.Hw + 0.03 + Q0 * (1 - Math.pow(1 - o, 2.1))]),
      ],
      K = ho(t0),
      e0 = (o) => K.at(Xt(O0, 1, o)),
      O0 = Math.hypot(t0[1][0] - t0[0][0], t0[1][1] - t0[0][1]) / K.L,
      u0 = (o) => Xt(O0, 1, o);
    E.proxy.push({
      g: Jt(
        [
          [B - 0.06, 0],
          [B, a.Hw],
          [a.eave, a.Hw],
          [a.rc, a.Hc],
          [0.01, a.Hc + 0.05],
        ],
        12,
      ),
      m: new Vt(),
      c: 16777215,
      ol: 0,
    });
    const q0 = (o, u, w, G, n0, V, L, U) => {
        let X = u < M0 ? l.dust : l.felt;
        if (!z) for (const c0 of a.ropes) u < c0 - l0 + 0.004 && u > c0 - l0 - v0 && (X = l.feltShade);
        U.copy(mt(X)).multiplyScalar(Xt(0.84, 1, kt(u / a.Hw, 0, 1)));
      },
      R0 = { name: 'felt', tile: 0.6, k: 0.5, proj: 'cyl', R: B };
    if ((g('common', Jt(_0, Y), { f: q0, ol: 'med', pat: R0 }), a0('mid')))
      for (let o = 0; o < (c ? 9 : 6); o++) {
        const u = (o + 0.5) * (f0 / (c ? 9 : 6)) + 0.2;
        Math.abs(Math.atan2(Math.sin(u), Math.cos(u))) < 0.35 ||
          g(
            'common',
            fe(
              S0,
              S0.sAtY(M0 + 0.02),
              S0.sAtY(a.Hw - 0.04),
              u - (0.012 * 3) / B,
              u + (0.012 * 3) / B,
              1,
              6,
              () => l.seam,
              0.006,
            ),
            {},
          );
      }
    const s0 = (a.door.w / 2 + a.door.fw) / B + 0.02,
      k0 = c ? [-Math.PI / 2 + 0.25, -Math.PI / 2 + 0.6] : [-0.98, -0.55],
      dt = (o) => Math.max(3, Math.round((Y * 0.5 * o) / f0));
    a.ropes.forEach((o, u) => {
      const w = e.wallR(o) + l0 * 0.55,
        G =
          u === 1
            ? [
                [s0, f0 + k0[0] - s0],
                [f0 + k0[1], f0 - s0 - (f0 + k0[1])],
              ]
            : [[s0, f0 - 2 * s0]];
      for (const [n0, V] of G) g('common', Ue(w, o, l0, n0, V, dt(V), 3), { c: l.rope, ol: 0 });
      u === 1 &&
        g('rope0', Ue(w, o, l0, f0 + k0[0], k0[1] - k0[0], dt(k0[1] - k0[0]), 3), { c: l.rope, ol: 0 });
    });
    {
      const o = a.ropes[1],
        u = e.wallR(o) + l0;
      for (const [w, G] of [
        [k0[0], -1],
        [k0[1], 1],
      ]) {
        const n0 = $(w, o, u),
          V = $(w + G * 0.03, o - 0.28, u + 0.05);
        (g('d1', lt(4), { m: Ot(n0, V, l0), c: l.rope }),
          g('d1', lt(4), { m: Ot(V, $(w + G * 0.05, o - 0.4, u + 0.09), l0 * 0.8), c: l.rope, min: 'mid' }));
      }
    }
    const [K0, W] = a.band,
      r0 = c ? l.gRed : e.color,
      b0 = (o) => e.wallR(o) + 0.014,
      D0 = c ? [0.24, 0.5] : [0.32, 0.82],
      G0 =
        c && z
          ? (o, u, w, G, n0, V, L, U) => {
              const X = Math.atan2(o, w),
                c0 = Math.floor((((X + f0) % f0) / f0) * Y),
                m0 = (u - K0) / (W - K0);
              U.copy(mt(m0 > 0.34 && m0 < 0.66 && c0 % 3 === 0 ? l.gold : r0));
            }
          : null,
      xt = (o, u) =>
        new Ne(b0(W), b0(K0), W - K0, Math.max(2, Math.round((Y * u) / f0)), c ? 3 : 1, !0, o, u),
      wt = {
        name: 'border',
        tile: (W - K0) * 3.2,
        k: c ? 0.55 : 0.8,
        accent: c ? 13148240 : 13811604,
        proj: 'band',
        R: B,
        y0: K0,
        y1: W,
      };
    for (const [o, u] of [
      [s0, D0[0] - s0],
      [D0[1], f0 - s0 - D0[1]],
    ])
      g('common', xt(o, u), { p: [0, (K0 + W) / 2, 0], c: r0, f: G0, ol: 'thin', pat: wt });
    if (
      (g('band01', xt(D0[0], D0[1] - D0[0]), { p: [0, (K0 + W) / 2, 0], c: r0, f: G0, ol: 'thin', pat: wt }),
      c)
    )
      for (const o of [K0, W])
        g('common', Ue(b0(o) + 0.005, o, 0.03, s0, f0 - 2 * s0, Math.round(Y / 2), 3), { c: l.gold, ol: 0 });
    {
      const o = (D0[1] - D0[0]) * e.wallR(W),
        u = D0[1],
        w = [Math.cos(u), 0, -Math.sin(u)],
        G = [Math.sin(u), 0, Math.cos(u)],
        n0 = 1.05,
        V = [-w[0] * Math.cos(n0), -Math.sin(n0), -w[2] * Math.cos(n0)],
        L = [-w[0] * Math.sin(n0), Math.cos(n0), -w[2] * Math.sin(n0)],
        U = $(u, W - 0.02, e.wallR(W) + 0.05),
        X = new Vt().makeBasis(new rt(...V), new rt(...L), new rt(...G));
      (X.scale(new rt(o * 0.9, W - K0, 0.025)).setPosition(
        U[0] + V[0] * o * 0.45,
        U[1] + V[1] * o * 0.45,
        U[2] + V[2] * o * 0.45,
      ),
        g('d2', U0, { m: X, c: yt(r0, 0.85), ol: 'thin' }),
        c && g('d2', U0, { m: X.clone().multiply(X0([0, 0.45, 0.6], null, [1, 0.12, 1])), c: l.gold }));
    }
    const C0 = c ? { phi: 2.25, w: 0.9 } : { phi: -0.55, w: 1 },
      tt = c ? 12 : 8,
      J0 = (o, u, w, G, n0, V, L, U) => {
        const X = Math.hypot(o, w),
          c0 = Math.atan2(o, w);
        let m0 = Math.floor((((c0 + f0) % f0) / f0) * tt + 0.5) & 1 ? l.feltRoof2 : l.feltRoof;
        if (u < a.Hw + 0.02) m0 = l.lip;
        else {
          const i0 = (a.eave - X) / (a.eave - a.rc);
          i0 > d0[0] && i0 < d0[1]
            ? (m0 =
                Math.floor((((c0 + f0) % f0) / f0) * Y) % 4 === 0
                  ? c
                    ? l.gold
                    : l.cream
                  : c
                    ? l.gBlue
                    : e.color)
            : i0 <= d0[0]
              ? (m0 = c ? l.gBlue : l.lip)
              : i0 < 0.21 || (i0 > 0.65 && i0 < 0.71) || (i0 > 0.84 && i0 < 0.87)
                ? (m0 = l.gold)
                : i0 >= 0.71 && (m0 = c ? (i0 < 0.87 ? 1196120 : l.gBlue) : e.color);
        }
        const y0 = Math.cos(c0 * tt) * 0.085 + 0.045 * Math.sin(c0 * 31 + X * 4);
        U.copy(mt(m0)).multiplyScalar(0.66 + (0.39 * (u - a.Hw)) / Q0 + y0);
      },
      ft = Math.max(3, Math.round((Y * C0.w) / f0)),
      At = Math.max(3, Y - ft),
      N0 = { name: 'felt', tile: 0.6, k: 0.45, proj: 'roof', R: a.eave };
    (g('common', Jt(t0, At, C0.phi + C0.w / 2, f0 - C0.w), { f: J0, ol: 'med', pat: N0 }),
      g('door02', Jt(t0, ft, C0.phi - C0.w / 2, C0.w), { f: J0, ol: 'med', pat: N0 }));
    {
      const o = T
          ? t0.flatMap((V, L) => (L < 2 ? [V] : [[(V[0] + t0[L - 1][0]) / 2, (V[1] + t0[L - 1][1]) / 2], V]))
          : t0,
        u = Jt(o, ft * (z ? 1 : 2), C0.phi - C0.w / 2, C0.w),
        w = u.attributes.position,
        G = (V, L, U) => {
          const X = Math.atan2(V, U),
            c0 = Math.atan2(Math.sin(X - C0.phi), Math.cos(X - C0.phi)) / (C0.w / 2),
            m0 = Math.hypot(V, U),
            y0 = kt((a.eave - m0) / (a.eave - a.rc), 0, 1);
          return Math.max(0, Math.cos((c0 * Math.PI) / 2)) * Math.sin(Math.PI * kt(y0 * 1.15, 0, 1));
        },
        n0 = c ? 0.85 : 0.45;
      for (let V = 0; V < w.count; V++) w.setY(V, w.getY(V) - n0 * G(w.getX(V), w.getY(V), w.getZ(V)));
      (u.computeVertexNormals(),
        g('d3', u, {
          ol: 'med',
          f: (V, L, U, X, c0, m0, y0, i0) => {
            const I0 = G(V, L, U);
            I0 > 0.85
              ? i0.copy(mt(l.interior))
              : I0 > 0.68
                ? i0.copy(mt(l.char))
                : I0 > 0.45
                  ? i0.copy(mt(l.scorch))
                  : I0 > 0.25
                    ? i0.copy(mt(11770492))
                    : J0(V, L, U, X, c0, m0, y0, i0);
          },
        }));
      for (let V = 0; V < 2; V++) {
        const L = C0.phi + (V - 0.5) * C0.w * 0.35,
          U = Mt(K, u0(0.45), L, -0.05 - n0 * 0.6),
          X = [U[0] * (0.7 + 0.1 * V), U[1] + 0.5 + 0.15 * V, U[2] * (0.7 + 0.1 * V)];
        g('d3', lt(4), { m: Ot(U, X, c ? 0.045 : 0.032), c: V ? l.wood : l.char, ol: 'thin' });
      }
    }
    const ct = [];
    for (let o = 0; o < a.nRoofRopes; o++) ct.push(((o + 0.5) / a.nRoofRopes) * f0);
    for (const o of ct) {
      if (z) {
        g('common', U0, {
          m: Ot(Mt(K, u0(0.02), o, 0.018), Mt(K, u0(0.98), o, 0.018), c ? 0.05 : 0.036),
          c: l.rope,
        });
        continue;
      }
      const u = [0, 0.2, 0.42, 0.64, 0.84, 0.98],
        w = c ? 0.022 : 0.016;
      (g(
        'common',
        V0.sweep(
          u.map((G) => Mt(K, u0(G), o, w * 0.8)),
          w,
          { seg: 3, res: 0.5, capN: 1, caps: ['round', 'none'], col: l.rope },
        ),
        {},
      ),
        g(
          'common',
          V0.sweep([Mt(K, u0(0), o - 0.012, w), Mt(K, u0(0), o + 0.012, w)], w * 1.5, {
            seg: 5,
            steps: 1,
            caps: ['round', 'round'],
            col: l.rope,
          }),
          { min: 'high' },
        ));
    }
    if (!z) {
      const o = u0(c ? 0.62 : 0.5),
        u = (0.05 / K.L) * (c ? 1.4 : 1),
        w = (V, L) => {
          const U = Mt(K, o + V * u, 0, L);
          return [U[0], U[1]];
        },
        G = [w(-0.2, 0), w(0, 0.008), w(0.12, 0.034), w(1, 0.03), w(2.6, 0.004)],
        n0 = w(0.25, 0.03)[1];
      g('common', Jt(G, Math.round(Y * (1 - C0.w / f0)), C0.phi + C0.w / 2, f0 - C0.w), {
        f: (V, L, U, X, c0, m0, y0, i0) => i0.copy(mt(L < n0 ? yt(l.feltRoof2, 0.82) : l.feltRoof)),
        pat: N0,
      });
    }
    const H0 = ct
      .filter((o) => Math.abs(Math.atan2(Math.sin(o), Math.cos(o))) > (c ? 0.55 : 0.75))
      .filter((o, u) => u % (c ? 2 : 1) === 0);
    for (const o of H0) {
      const u = $(o, a.Hw - 0.03, a.eave + 0.02),
        w = $(o + 0.02, 0.12, B + (c ? 0.6 : 0.45));
      (z || g('common', lt(3), { m: Ot(u, w, c ? 0.022 : 0.016), c: l.rope }),
        g('common', z ? lo : ye, {
          p: [w[0], 0.1, w[2]],
          r: [O(), O() * 3, O()],
          s: [0.2, 0.15, 0.17].map((G) => G * (c ? 1.3 : 1)),
          c: O() < 0.5 ? l.stone : l.stoneDark,
          flat: !0,
          ol: 0,
        }));
    }
    const z0 = c ? 32 : 20;
    for (let o = 0; o < z0; o++) {
      const u = ((o + 0.5) * f0) / z0,
        w = (f0 / z0) * a.eave,
        G = $(u, a.Hw - 0.05, a.eave + 0.04);
      Math.min(u, f0 - u) < s0 ||
        (g('common', U0, { p: G, r: [0, u, 0], s: [w * 0.94, 0.17, 0.08], c: c ? l.gBlue : e.color }),
        g('common', U0, {
          p: $(u, a.Hw - 0.12, a.eave + 0.095),
          r: [0, u, Math.PI / 4, 'YXZ'],
          s: [0.19, 0.19, 0.055],
          c: l.gold,
        }),
        o % 2 &&
          !z &&
          (g('common', $t(5), { p: $(u, a.Hw - 0.32, a.eave + 0.08), s: [0.09, 0.35, 0.09], c: l.gRed }),
          g('common', te(5, 3), { p: $(u, a.Hw - 0.25, a.eave + 0.08), s: 0.069, c: l.gold })));
    }
    (g('common', le(z ? 10 : 16), {
      p: [0, a.Hc - 0.04, 0],
      r: [-Math.PI / 2, 0, 0],
      s: a.rc,
      c: l.interior,
    }),
      g('common', new Ie(a.rc, a.tube, z ? 3 : 4, Math.round(Y * (c ? 0.5 : 0.4))), {
        p: [0, a.Hc + 0.01, 0],
        r: [Math.PI / 2, 0, 0],
        c: c ? l.gold : l.wood,
        ol: 'thin',
      }));
    for (const o of [0, Math.PI / 2])
      g('common', U0, {
        p: [0, a.Hc, 0],
        r: [0, o + 0.4, 0],
        s: [a.rc * 2, a.tube * 0.7, a.tube * 0.7],
        c: c ? l.goldDark : l.woodDark,
      });
    {
      const o = Math.PI + 0.3,
        u = Mt(K, u0(0.78), o, 0.03),
        w = Be(K, u0(0.78), o),
        G = Et(u, w).multiply(X0(null, [0, 0, 0], [c ? 1.7 : 0.95, c ? 1.3 : 0.75, 0.05]));
      if ((g('common', U0, { m: G, c: l.felt2, ol: 'thin' }), a0('mid')))
        for (const n0 of [-1, 1])
          g('common', lt(3), {
            m: Ot(Mt(K, u0(0.72), o + n0 * 0.28, 0.04), Mt(K, u0(0.08), o + n0 * 0.35, 0.03), 0.014),
            c: l.rope,
          });
    }
    if (c) {
      if (z)
        (g('common', lt(8), { p: [0, a.Hc + 0.18, 0], s: [0.09, 0.36, 0.09], c: l.goldDark }),
          g('common', $t(10), {
            p: [0, a.Hc + 0.32, 0],
            r: [Math.PI, 0, 0],
            s: [0.22, 0.2, 0.22],
            c: l.gold,
            ol: 'thin',
          }),
          g('common', te(10, 7), { p: [0, a.Hc + 0.55, 0], s: 0.2, c: l.gold, ol: 'thin' }),
          g('common', $t(8), { p: [0, a.Hc + 0.92, 0], s: [0.07, 0.5, 0.07], c: l.gold, ol: 'thin' }));
      else {
        const o = [
          [0.1, 0],
          [0.085, 0.08],
          [0.07, 0.2],
          [0.09, 0.24],
          [0.2, 0.3],
          [0.24, 0.36],
          [0.22, 0.38],
          [0.15, 0.39],
          [0.19, 0.45],
          [0.2, 0.55],
          [0.17, 0.66],
          [0.09, 0.73],
          [0.065, 0.76],
          [0.08, 0.79],
          [0.06, 0.82],
          [0.035, 1],
          [0, 1.25],
        ];
        g(
          'common',
          V0.pat(
            V0.lathe2(o, T ? 14 : 10, (u) => (u < 0.18 || (u > 0.72 && u < 0.86) ? l.goldDark : l.gold)),
            'engrave',
            0.14,
            { k: 0.85 },
          ),
          { p: [0, a.Hc, 0], ol: 'thin', gl: 1 },
        );
      }
      g('common', new Ie(0.11, 0.025, 4, 10), {
        p: [0, a.Hc + 0.78, 0],
        r: [Math.PI / 2, 0, 0],
        c: l.goldDark,
        min: 'mid',
      });
      for (let o = 0; o < 8; o++) {
        const u = (o / 8) * f0 + f0 / 16,
          w = 0.42,
          G = 0.16,
          n0 = 0.62,
          V = u0(w - G),
          L = u0(w + G),
          U = e0(w).R,
          X = n0 / U,
          c0 = o & 1 ? l.gRed : l.gBlue,
          m0 = x0(10),
          y0 = x0(10);
        g(
          'common',
          fe(
            K,
            V,
            L,
            u - X,
            u + X,
            m0,
            y0,
            (i0, I0) => {
              const vt = Math.abs(i0) + Math.abs(I0);
              return vt < 0.3 ? l.gold : vt < 0.72 ? c0 : vt < 0.98 ? l.gold : null;
            },
            0.012,
          ),
          {},
        );
      }
    } else {
      a0('mid') &&
        g(
          'common',
          V0.lathe2(
            [
              [0.06, -0.1],
              [0.06, 0.44],
              [0.068, 0.46],
              [0.068, 0.5],
              [0.06, 0.52],
              [0.06, 0.74],
              [0.095, 0.76],
              [0.1, 0.8],
              [0.06, 0.82],
              [0.05, 0.81],
            ],
            8,
            (V) => (V > 0.85 ? l.soot : l.iron),
          ),
          { p: [0.16, a.Hc - 0.1, -0.12], ol: 'thin', gl: 1 },
        );
      const [o, u, w] = Q(e),
        G = $(o, a.Hc, w),
        n0 = $(o, u + 0.08, w);
      (g('common', lt(z ? 3 : 5), { m: Ot(G, n0, 0.028), c: l.woodDark, ol: 'thin' }),
        g('common', te(6, 4), { p: [n0[0], n0[1] + 0.03, n0[2]], s: 0.05, c: l.gold }));
    }
    const p = a.door,
      h0 = B + 0.02,
      et = c ? l.gRed : e.color,
      T0 = c ? l.gRed : l.wood;
    if (z) {
      for (const o of [-1, 1])
        g('common', U0, {
          p: [o * (p.w / 2 + p.fw / 2), (p.y0 + p.h + p.fw) / 2, h0],
          s: [p.fw, p.y0 + p.h + p.fw, 0.12],
          c: T0,
          ol: 'thin',
        });
      (g('common', U0, {
        p: [0, p.y0 + p.h + p.fw / 2, h0],
        s: [p.w + p.fw * 2 + 0.08, p.fw, 0.13],
        c: T0,
        ol: 'thin',
      }),
        g('common', U0, { p: [0, p.y0 / 2, h0 + 0.02], s: [p.w + p.fw * 2, p.y0, 0.16], c: l.woodDark }));
    } else {
      const o = p.y0 + p.h + p.fw,
        u = yt(T0, 0.72),
        w = p.w + p.fw * 2 + 0.08;
      for (const V of [-1, 1])
        (g('common', V0.pat(V0.cbox(p.fw, o, 0.12, 0.022, T0), 'wood', [0.5, 1.5], { k: c ? 0.45 : 0.85 }), {
          p: [V * (p.w / 2 + p.fw / 2), o / 2, h0],
          ol: 'thin',
          gl: c ? 0.5 : 0,
        }),
          c ||
            g('common', V0.cbox(0.018, o - 0.16, 0.01, 0.004, u), {
              p: [V * (p.w / 2 + p.fw / 2), o / 2, h0 + 0.062],
            }));
      if (
        (g('common', V0.pat(V0.cbox(w, p.fw, 0.13, 0.024, T0), 'wood', [0.5, 1.5], { k: c ? 0.45 : 0.85 }), {
          p: [0, p.y0 + p.h + p.fw / 2, h0],
          ol: 'thin',
          gl: c ? 0.5 : 0,
        }),
        !c)
      )
        for (const V of [-1, 1]) {
          const L = (V * w) / 2,
            U = p.y0 + p.h + p.fw / 2;
          (g(
            'common',
            V0.sweep(
              [
                [L - V * 0.06, U, h0],
                [L + V * 0.04, U + 0.02, h0],
                [L + V * 0.08, U + 0.1, h0],
                [L + V * 0.03, U + 0.15, h0],
                [L - V * 0.01, U + 0.1, h0],
              ],
              [
                [0, 0.05, 0.06],
                [0.6, 0.035, 0.05],
                [1, 0.02, 0.04],
              ],
              { seg: 6, res: 0.05, up: [0, 0, 1], caps: ['none', 'round'], col: T0 },
            ),
            { ol: 'thin' },
          ),
            g('common', V0.cbox(0.05, 0.05, 0.02, 0.01, l.cream), {
              p: [V * (p.w / 2 + p.fw / 2), U, h0 + 0.068],
              r: [0, 0, Math.PI / 4],
              min: 'mid',
            }));
        }
      g(
        'common',
        V0.pat(V0.cbox(p.w + p.fw * 2 + 0.06, p.y0 + 0.02, 0.2, 0.03, l.woodDark), 'wood', [0.5, 1.5]),
        { p: [0, (p.y0 + 0.02) / 2 - 0.01, h0 + 0.03], ol: 'thin' },
      );
      const G = c ? yt(l.gRed, 0.85) : yt(e.color, 0.75),
        n0 = c ? l.goldDark : yt(l.cream, 0.85);
      (g('common', V0.cbox(p.w + 0.3, 0.02, c ? 1 : 0.7, 0.008, n0), {
        p: [0, 0, h0 + (c ? 0.62 : 0.47)],
        r: [0, 0.03, 0],
      }),
        g(
          'common',
          V0.pat(
            V0.cbox(p.w + 0.18, 0.02, c ? 0.88 : 0.58, 0.008, G),
            c ? 'brocade' : 'border',
            c ? 0.3 : [0.36, c ? 0.88 : 0.58],
            { k: 0.85, accent: c ? 13148240 : 13811604 },
          ),
          { p: [0, 0.006, h0 + (c ? 0.62 : 0.47)], r: [0, 0.03, 0] },
        ));
    }
    if (c) {
      if (z)
        g('common', U0, {
          p: [0, p.y0 + p.h + p.fw + 0.09, h0 + 0.01],
          s: [p.w + p.fw * 2 + 0.3, 0.18, 0.14],
          c: l.gold,
          ol: 'thin',
        });
      else {
        const o = p.w + p.fw * 2 + 0.3,
          u = p.y0 + p.h + p.fw + 0.09;
        g('common', V0.pat(V0.cbox(o, 0.18, 0.14, 0.03, l.gold), 'engrave', 0.16, { k: 0.85 }), {
          p: [0, u, h0 + 0.01],
          ol: 'thin',
          gl: 1,
        });
        for (const G of [-1, 1])
          g(
            'common',
            V0.sweep(
              [
                [G * (o / 2 - 0.08), u + 0.05, h0 + 0.01],
                [G * (o / 2 + 0.06), u + 0.08, h0 + 0.01],
                [G * (o / 2 + 0.1), u + 0.2, h0 + 0.01],
                [G * (o / 2 + 0.02), u + 0.26, h0 + 0.01],
                [G * (o / 2 - 0.03), u + 0.18, h0 + 0.01],
              ],
              [
                [0, 0.07, 0.07],
                [0.6, 0.05, 0.06],
                [1, 0.03, 0.05],
              ],
              { seg: 6, res: 0.06, up: [0, 0, 1], caps: ['none', 'round'], col: l.gold },
            ),
            { ol: 'thin', gl: 1 },
          );
        const w = [];
        for (let G = 0; G <= 8; G++) {
          const n0 = G / 8,
            V = Math.PI * n0;
          w.push([
            Math.cos(V) * 0.36,
            u + 0.09 + Math.sin(V) * 0.2 + 0.03 * Math.sin(n0 * Math.PI * 4),
            h0 + 0.02,
          ]);
        }
        (g(
          'common',
          V0.sweep(
            w,
            [
              [0, 0.03, 0.05],
              [0.5, 0.05, 0.06],
              [1, 0.03, 0.05],
            ],
            { seg: 6, res: 0.06, up: [0, 0, 1], caps: ['round', 'round'], col: l.gold },
          ),
          { ol: 'thin', gl: 1 },
        ),
          g(
            'common',
            V0.lathe2(
              [
                [0, -0.03],
                [0.07, -0.03],
                [0.09, 0],
                [0.07, 0.03],
                [0, 0.04],
              ],
              10,
              l.gRed,
            ),
            { p: [0, u + 0.17, h0 + 0.06], r: [Math.PI / 2, 0, 0], gl: 0.5 },
          ));
      }
      g('common', U0, {
        p: [0, p.y0 + p.h + p.fw + 0.09, h0 + 0.085],
        s: [p.w + p.fw * 2, 0.08, 0.02],
        c: l.gRed,
      });
      for (const o of [-1, 1])
        g('common', U0, {
          p: [o * (p.w / 2 + p.fw / 2), (p.y0 + p.h) / 2, h0 + 0.065],
          s: [0.035, p.h - 0.1, 0.01],
          c: l.gold,
          min: 'mid',
        });
    } else if (
      (g('common', lt(z ? 6 : 9), {
        p: [0, p.y0 + p.h + p.fw + 0.07, h0 + 0.09],
        r: [0, 0, Math.PI / 2],
        s: [0.075, p.w + 0.24, 0.075],
        c: l.felt2,
        ol: 'thin',
      }),
      a0('mid'))
    )
      for (const o of [-1, 1])
        g('common', lt(6), {
          p: [o * p.w * 0.32, p.y0 + p.h + p.fw + 0.07, h0 + 0.09],
          r: [0, 0, Math.PI / 2],
          s: [0.085, 0.04, 0.085],
          c: l.rope,
        });
    const Z0 = (o, u, w, G, n0, V = 0) => {
        const L = (i0, I0) => g(o, i0, { ...I0, m: n0.clone().multiply(I0.m || X0(I0.p, I0.r, I0.s)) }),
          U = u + w / 2,
          X = G / 2;
        L(U0, { p: [U, X, 0], s: [w, G, 0.05], c: V ? yt(et, 0.55) : et, ol: 'thin' });
        const c0 = c ? l.gold : l.cream,
          m0 = 0.07 * (c ? 1.4 : 1);
        if (!z)
          for (const [i0, I0, vt, Gt] of [
            [U, m0, w - m0 * 2, 0.025],
            [U, G - m0, w - m0 * 2, 0.025],
            [u + m0, X, 0.025, G - m0 * 2],
            [u + w - m0, X, 0.025, G - m0 * 2],
          ])
            L(U0, { p: [i0, I0, 0.03], s: [vt, Gt, 0.012], c: c0 });
        const y0 = Math.min(w, G) * (c ? 0.36 : 0.42);
        if (
          (L(U0, { p: [U, X, 0.031], r: [0, 0, Math.PI / 4], s: [y0, y0, 0.012], c: c0 }),
          L(U0, {
            p: [U, X, 0.037],
            r: [0, 0, Math.PI / 4],
            s: [y0 * 0.55, y0 * 0.55, 0.012],
            c: c ? l.gRed : et,
          }),
          !z)
        )
          for (const [i0, I0] of [
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0],
          ])
            L(le(8), { p: [U + i0 * y0 * 0.78, X + I0 * y0 * 0.78, 0.034], s: y0 * 0.12, c: c0 });
        V && L(le(10), { p: [U - w * 0.1, G * 0.25, 0.04], s: [w * 0.45, G * 0.3, 1], c: l.soot });
      },
      st = X0([0, p.y0, B + 0.045]);
    (c
      ? (Z0('door02', -p.w / 2, p.w / 2 - 0.01, p.h, st),
        Z0('door02', 0.01, p.w / 2 - 0.01, p.h, st),
        g('door02', te(6, 4), { p: [-0.07, p.y0 + p.h * 0.5, B + 0.08], s: 0.045, c: l.gold }),
        g('door02', te(6, 4), { p: [0.07, p.y0 + p.h * 0.5, B + 0.08], s: 0.045, c: l.gold }))
      : Z0('door02', -p.w / 2, p.w, p.h, st),
      g('d3', U0, { p: [0, p.y0 + p.h / 2, B + 0], s: [p.w, p.h, 0.02], c: l.interior }));
    {
      const o = c ? p.w / 2 - 0.01 : p.w * 0.55,
        u = X0([-p.w / 2, p.y0 + p.h, B + 0.06])
          .multiply(X0(null, [0.12, 0.25, 0.42, 'YXZ']))
          .multiply(X0([0, -p.h, 0]));
      Z0('d3', 0, o, p.h, u, 1);
      const w = X0([p.w * 0.12, 0.06, B + 0.25 + p.h * 0.5])
        .multiply(X0(null, [-Math.PI / 2 + 0.12, 0.35, 0.1, 'YXZ']))
        .multiply(X0([0, -p.h / 2, 0]));
      if ((Z0('d3', 0, c ? o : p.w - o, p.h, w, 1), !z))
        for (let G = 0; G < 4; G++)
          g('d3', U0, {
            p: [(O() - 0.5) * p.w * 1.6, 0.03, B + 0.4 + O() * 0.7],
            r: [0, O() * 3, 0],
            s: [0.04, 0.03, 0.22 + O() * 0.2],
            c: G & 1 ? l.cream : yt(et, 0.6),
          });
    }
    {
      const u = -1 * (c ? 0.32 : 0.42),
        w = B + (c ? 0.5 : 0.4),
        [G, , n0] = $(u, 0, w),
        V = u,
        L = c ? 4 : 3;
      for (let y0 = 0; y0 < L; y0++) {
        const i0 = {
          p: [G, 0.07 + y0 * 0.13, n0],
          r: [0, V + (O() - 0.5) * 0.25, 0],
          s: [c ? 0.75 : 0.56, 0.12, c ? 0.5 : 0.4],
          c: y0 & 1 ? l.felt2 : l.felt,
          ol: 'thin',
        };
        if (z) g('common', U0, i0);
        else {
          const [I0, vt, Gt] = i0.s;
          g(
            'common',
            V0.pat(
              V0.cbox(I0, vt, Gt, 0.05, (j0, it, bt, pt, Ct) =>
                bt > I0 / 2 - 0.02 && Math.abs(pt) < vt * 0.3 ? yt(i0.c, 0.84) : i0.c,
              ),
              'felt',
              0.35,
              { k: 0.7 },
            ),
            { p: i0.p, r: i0.r, ol: 'thin' },
          );
        }
      }
      a0('mid') &&
        g('common', U0, {
          p: [G, 0.07 + (L - 1) * 0.065, n0],
          r: [0, V, 0],
          s: [0.05, L * 0.13 + 0.02, (c ? 0.5 : 0.4) + 0.02],
          c: c ? l.gold : e.color,
        });
      const U = c ? 0.34 : 0.44,
        [X, , c0] = $(U, 0, B + (c ? 0.5 : 0.38));
      if (!c && (e.gi & 1) === 0) {
        if (z)
          (g('common', lt(6), { p: [X, 0.27, c0], s: [0.17, 0.54, 0.17], c: l.churn, ol: 'thin' }),
            g('common', lt(6), { p: [X, 0.56, c0], s: [0.12, 0.04, 0.12], c: l.churnBand }));
        else {
          const y0 = [
            [0, 0],
            [0.15, 0],
            [0.165, 0.02],
            [0.18, 0.08],
            [0.185, 0.08],
            [0.185, 0.12],
            [0.18, 0.12],
            [0.18, 0.27],
            [0.175, 0.42],
            [0.18, 0.42],
            [0.18, 0.46],
            [0.172, 0.46],
            [0.16, 0.53],
            [0.13, 0.545],
            [0.13, 0.58],
            [0.07, 0.59],
            [0, 0.59],
          ];
          g(
            'common',
            V0.lathe2(y0, T ? 12 : 9, (i0, I0) =>
              i0 > 0.82 || (i0 > 0.24 && i0 < 0.36) || (i0 > 0.55 && i0 < 0.66)
                ? l.churnBand
                : Math.floor((I0 * 12) / f0) & 1
                  ? l.churn
                  : yt(l.churn, 0.9),
            ),
            {
              p: [X, 0, c0],
              ol: 'thin',
              pat: { name: 'wood', tile: [0.3, 1.2], k: 0.6, proj: 'cyl', R: 0.18 },
            },
          );
        }
        g('common', lt(3), {
          p: [X, 0.7, c0],
          r: [0.15, 0, 0.1],
          s: [0.02, 0.36, 0.02],
          c: l.woodDark,
          min: 'mid',
        });
      } else {
        const y0 = X0([X, 0, c0], [0, U + Math.PI / 2, 0]),
          i0 = (j0, it) => g('common', j0, { ...it, m: y0.clone().multiply(X0(it.p, it.r, it.s)) }),
          I0 = (j0) =>
            z
              ? i0(U0, j0)
              : i0(
                  j0.pt
                    ? V0.pat(V0.cbox(j0.s[0], j0.s[1], j0.s[2], j0.b ?? 0.012, j0.c), ...j0.pt)
                    : V0.cbox(j0.s[0], j0.s[1], j0.s[2], j0.b ?? 0.012, j0.c),
                  { ...j0, s: void 0, c: void 0, gl: j0.gl },
                ),
          vt = ['wood', [0.5, 1.5], { k: 0.8 }],
          Gt = ['leather', 0.2, { k: 0.9 }];
        I0({ p: [0, 0.46, 0], s: [0.62, 0.06, 0.06], c: l.woodDark, ol: 'thin', pt: vt });
        for (const j0 of [-1, 1])
          for (const it of [-1, 1])
            I0({
              p: [j0 * 0.24, 0.22, it * 0.09],
              r: [it * 0.35, 0, 0],
              s: [0.04, 0.48, 0.04],
              c: l.woodDark,
              b: 0.008,
              pt: vt,
            });
        (I0({
          p: [0, 0.47, 0],
          s: [0.46, 0.04, 0.4],
          c: c ? yt(l.gBlue, 0.8) : yt(e.color, 0.75),
          b: 0.015,
          pt: ['border', [0.2, 0.4], { k: 0.8, accent: 13811604 }],
        }),
          I0({ p: [0, 0.55, 0], s: [0.36, 0.08, 0.24], c: l.saddle, ol: 'thin', b: 0.035, gl: 0.5, pt: Gt }));
        for (const j0 of [-1, 1])
          I0({
            p: [j0 * 0.17, 0.66, 0],
            r: [0, 0, -j0 * 0.25],
            s: [0.06, 0.2, 0.24],
            c: l.saddle,
            b: 0.025,
            gl: 0.5,
            pt: Gt,
          });
        if (a0('mid'))
          for (const j0 of [-1, 1]) i0(U0, { p: [0.02, 0.33, j0 * 0.2], s: [0.06, 0.2, 0.02], c: l.iron });
      }
    }
    f == null || f(e, g, V0, k);
    const Ht = mn(z),
      L0 = c ? [0, Math.PI / 2, -Math.PI / 2, Math.PI] : [0],
      ne = c ? 0.55 : 1.15,
      Pe = (o, u, w) => {
        const G = S0.sAtY(w),
          n0 = Mt(S0, G, u, -0.08),
          V = Be(S0, G, u),
          L = [Math.cos(u), 0, -Math.sin(u)],
          U = (O() - 0.5) * 0.7,
          X = 0.15 + O() * 0.35;
        g(o, Ht, { m: Et(n0, [V[0] + L[0] * U, V[1] + X, V[2] + L[2] * U], 0.82) });
      },
      Ge = (o, u, w) => {
        const G = u0(w),
          n0 = Mt(K, G, u, -0.08),
          V = Be(K, G, u),
          L = (O() - 0.5) * 0.6;
        g(o, Ht, { m: Et(n0, [V[0] + Math.cos(u) * L, V[1] * 0.6, V[2] - Math.sin(u) * L], 0.82) });
      },
      zo = (o, u, w) => {
        const G = $(u, -0.1, w);
        g(o, Ht, {
          m: Et(G, [Math.sin(u) * 0.6 + (O() - 0.5) * 0.5, 1.1, Math.cos(u) * 0.6 + (O() - 0.5) * 0.5], 0.82),
        });
      },
      Co = (o, u) => {
        for (let w = 0; w < u; w++)
          g(o, Ht, {
            m: Et(
              [(O() - 0.5) * p.w * 0.75, p.y0 + p.h * (0.25 + O() * 0.6), B + 0.02],
              [(O() - 0.5) * 0.5, 0.25 + O() * 0.3, 1],
              0.82,
            ),
          });
      },
      ae = (o, u, w, G, n0, V, L = 0.012) => {
        const U = S0.sAtY(Math.max(0.005, w - n0)),
          X = S0.sAtY(Math.min(a.Hw - 0.01, w + n0)),
          c0 = G / B;
        g(
          o,
          fe(
            S0,
            U,
            X,
            u - c0,
            u + c0,
            x0(8),
            x0(6),
            (m0, y0) => {
              const i0 = Me(m0, y0, V);
              return i0 > 1 ? null : i0 < 0.45 ? l.soot : i0 < 0.75 ? l.scorch : l.brown;
            },
            L,
          ),
          {},
        );
      },
      je = (o, u, w, G, n0, V) => {
        const L = e0(w).R;
        g(
          o,
          fe(
            K,
            u0(kt(w - n0, 0, 1)),
            u0(kt(w + n0, 0, 1)),
            u - G / L,
            u + G / L,
            x0(12),
            x0(9),
            (U, X) => {
              const c0 = Me(U, X, V, 0.6);
              return c0 > 1 ? null : c0 < 0.4 ? l.scorch : c0 < 0.75 ? l.brown : 11770492;
            },
            0.014,
          ),
          {},
        );
      },
      Ye = (o, u, w) => {
        const { phi: G, y: n0, rw: V, rh: L, seed: U } = u,
          X = V / B,
          c0 = S0.sAtY(Math.max(0.01, n0 - L)),
          m0 = S0.sAtY(Math.min(a.Hw - 0.01, n0 + L)),
          y0 = x0(w ? 12 : 10),
          i0 = x0(w ? 9 : 8);
        g(
          o,
          fe(
            S0,
            c0,
            m0,
            G - X,
            G + X,
            y0,
            i0,
            (it, bt) => {
              const pt = Me(it, bt, U);
              return pt > 1
                ? w && pt < 1.25
                  ? l.scorch
                  : null
                : pt < 0.72
                  ? l.interior
                  : w
                    ? l.char
                    : l.felt2;
            },
            0.01,
          ),
          {},
        );
        const I0 = (it, bt, pt) => {
            const Ct = G + it * X,
              jt = n0 + bt * L;
            return $(Ct, jt, e.wallR(jt) + pt);
          },
          vt = z ? 0.5 : 0.28,
          Gt = w ? l.char : l.lattice,
          j0 = c ? 0.026 : 0.02;
        for (const it of [1, -1])
          for (let bt = -1.6; bt <= 1.6; bt += z ? 0.55 : 0.4) {
            let pt = null;
            for (let Ct = -1.2; Ct <= 1.2001; Ct += vt) {
              const jt = Ct,
                Zt = it * Ct + bt,
                Qe = Me(jt, Zt, U) < 0.9 && Math.abs(Zt) < 1;
              (Qe &&
                pt &&
                (!w || ie(Math.round(Ct * 10), Math.round(bt * 10), U) > 0.3) &&
                g(o, Ao, { m: Ot(I0(pt[0], pt[1], 0.022), I0(jt, Zt, 0.022), j0 * 1.2), c: Gt }),
                (pt = Qe ? [jt, Zt] : null));
            }
          }
        if (a0('mid'))
          for (let it = 0; it < (w ? 3 : 4); it++) {
            const bt = (it / 4) * f0 + U,
              pt = Math.cos(bt) * 0.95,
              Ct = Math.sin(bt) * 0.95,
              jt = I0(pt, Ct, 0.03),
              Zt = [Math.sin(G), 0, Math.cos(G)];
            g(o, U0, {
              m: Et(jt, [
                Zt[0] + Math.cos(G) * pt * 0.6,
                Ct * 0.5 + 0.2,
                Zt[2] - Math.sin(G) * pt * 0.6,
              ]).multiply(X0([0, 0, 0.05], null, [V * 0.35, L * 0.25, 0.1])),
              c: w ? l.char : l.felt,
              ol: 'thin',
            });
          }
      };
    for (const o of L0) {
      const u = c ? 3 : 5;
      for (let w = 0; w < u; w++) Pe('d1', o + (O() - 0.5) * 2 * ne, 0.25 + O() * (a.Hw - 0.45));
      for (let w = 0; w < (c ? 2 : 3); w++) Ge('d1', o + (O() - 0.5) * 2 * ne, 0.15 + O() * 0.5);
      if (D.keep >= 1)
        for (let w = 0; w < (c ? 2 : 3); w++) zo('d1', o + (O() - 0.5) * 1.4, B + 0.7 + O() * 1.2);
    }
    (Co('d1', c ? 3 : 2),
      ae('d1', c ? 0.32 : 0.36, 0.28, c ? 0.55 : 0.36, 0.26, 3.1),
      c && (ae('d1', 1.2, 0.3, 0.6, 0.28, 4.2), ae('d1', -1.15, 0.3, 0.6, 0.28, 5.3)));
    const Xe = R(e);
    for (const o of Xe.filter((u) => u.from === 2)) Ye('d2', o, !1);
    (je('d2', c ? -2.3 : 0.25, 0.35, c ? 1.2 : 0.6, 0.18, 7.7),
      c && je('d2', Math.PI / 2 + 0.2, 0.25, 0.9, 0.15, 8.1));
    for (const o of L0)
      (Pe('d2', o + (O() - 0.5) * 2 * ne, 0.3 + O() * 0.5),
        Ge('d2', o + (O() - 0.5) * 2 * ne, 0.2 + O() * 0.4));
    for (const o of Xe.filter((u) => u.from === 3))
      (Ye('d3', o, !0),
        ae('d3', o.phi, Math.min(a.Hw - 0.25, o.y + o.rh + 0.15), o.rw * 1.1, 0.22, o.seed + 2, 0.008));
    ae('d3', -0.3, 0.3, c ? 0.6 : 0.45, 0.3, 9.4, 0.008);
    for (const o of L0) for (let u = 0; u < 2; u++) Pe('d3', o + (O() - 0.5) * 2 * ne, 0.3 + O() * 0.5);
    {
      const o = Dt(e.seed + 900),
        u = B * 0.95,
        w = c ? 1.5 : 1,
        G = new xo(1, z ? 10 : 18, z ? 3 : 6, 0, f0, 0, Math.PI / 2),
        n0 = G.attributes.position;
      for (let L = 0; L < n0.count; L++) {
        const U = n0.getX(L),
          X = n0.getY(L),
          c0 = n0.getZ(L),
          m0 = 1 + 0.22 * (ie(Math.round(U * 20), Math.round(c0 * 20), e.gi) - 0.5) * (X > 0.02 ? 1 : 0.4);
        n0.setXYZ(
          L,
          U * m0,
          X * (0.85 + 0.3 * ie(Math.round(U * 20) + 3, Math.round(c0 * 20), e.gi)),
          c0 * m0,
        );
      }
      const V = [l.char, 4865075, l.ash, l.scorch, 8221284, 3813160];
      (G.computeVertexNormals(),
        g('heap', G, {
          s: [u, w, u],
          f: (L, U, X, c0, m0, y0, i0, I0) =>
            I0.copy(
              mt(
                V[
                  Math.floor(
                    ie(Math.floor(L / 0.9 + 0.3 * Math.sin(X * 2)), Math.floor(X / 0.9), e.gi) * V.length,
                  )
                ],
              ),
            ),
          ol: 'thin',
        }),
        g('heap', le(z ? 10 : 18), { p: [0, 0.025, 0], r: [-Math.PI / 2, 0, 0], s: B * 1.1, c: 9071692 }),
        g('heap', le(z ? 10 : 18), { p: [0, 0.03, 0], r: [-Math.PI / 2, 0, 0], s: B * 1, c: 5916214 }));
      for (let L = 0; L < (z ? 5 : 11); L++) {
        const U = o() * f0,
          X = u * Math.sqrt(o()) * 0.75,
          c0 = w * Math.sqrt(Math.max(0, 1 - (X / u) ** 2)),
          m0 = (c ? 0.75 : 0.5) * (0.6 + o() * 0.6);
        g('heap', z ? lo : ye, {
          p: [Math.sin(U) * X, c0 - m0 * 0.25, Math.cos(U) * X],
          r: [o(), o() * 3, o()],
          s: [m0 * 1.4, m0 * 0.6, m0],
          flat: !0,
          c: [l.felt2, l.char, 11905427, l.ash, l.scorch][L % 5],
          ol: 'thin',
        });
      }
      for (let L = 0; L < (z ? 3 : 6); L++) {
        const U = (L / 6) * f0 + o(),
          X = u * (0.25 + o() * 0.5),
          c0 = w * Math.sqrt(Math.max(0, 1 - (X / u) ** 2)) + 0.03;
        g('heap', U0, {
          p: [Math.sin(U) * X, c0, Math.cos(U) * X],
          r: [-(X / u) * 0.9 * Math.cos(U) + (o() - 0.5) * 0.3, o() * 3, (X / u) * 0.9 * Math.sin(U)],
          s: [B * 0.45, 0.04, B * 0.32],
          c: L % 3 === 0 ? l.felt : L % 3 === 1 ? 11905427 : l.scorch,
          ol: 'thin',
        });
      }
      for (let L = 0; L < (z ? 2 : 4); L++) {
        const U = (L / 4) * f0 + 0.6 + o() * 0.5,
          X = u * 0.88,
          c0 = X0([Math.sin(U) * X, 0.32, Math.cos(U) * X], [0, U, 0]).multiply(X0(null, [-0.6, 0, 0]));
        for (const m0 of [1, -1])
          for (let y0 = -2; y0 <= 2; y0++)
            g('heap', U0, {
              m: c0.clone().multiply(X0([y0 * 0.18, 0, 0], [0, 0, m0 * 0.75], [0.035, 0.75, 0.035])),
              c: y0 & 1 ? l.lattice : l.char,
            });
      }
      for (let L = 0; L < (z ? 6 : 12); L++) {
        const U = (L / 12) * f0 + o() * 0.4,
          X = 0.5 + o() * 0.7,
          c0 = (c ? 2.6 : 1.6) * (0.6 + o() * 0.5),
          m0 = u * 0.2,
          y0 = [Math.sin(U) * m0, w * 0.85, Math.cos(U) * m0],
          i0 = [
            y0[0] + Math.sin(U) * c0 * Math.cos(X),
            y0[1] + c0 * Math.sin(X) * (o() < 0.5 ? 0.6 : -0.15),
            y0[2] + Math.cos(U) * c0 * Math.cos(X),
          ];
        g('heap', lt(z ? 3 : 5), {
          m: Ot(y0, i0, c ? 0.05 : 0.035),
          c: L % 3 === 0 ? l.char : l.wood,
          ol: 'thin',
        });
      }
      (g('heap', new Ie(a.rc, a.tube, 4, z ? 10 : 16), {
        p: [0.2, w + 0.05, -0.15],
        r: [Math.PI / 2 + 0.35, 0.2, 0],
        c: c ? l.goldDark : l.char,
        ol: 'thin',
      }),
        Z0(
          'heap',
          -p.w / 2,
          p.w,
          p.h,
          X0([0, 0.08, u * 0.9]).multiply(X0(null, [-Math.PI / 2 + 0.25, 0.2, 0, 'YXZ'])),
          1,
        ));
      for (let L = 0; L < 3; L++) {
        const U = o() * f0,
          X = u * (0.4 + o() * 0.4);
        g('heap', U0, {
          p: [Math.sin(U) * X, w * 0.6, Math.cos(U) * X],
          r: [o() - 0.5, o() * 3, o() - 0.5],
          s: [0.7, 0.03, 0.18],
          c: yt(r0, 0.6),
        });
      }
      for (let L = 0; L < (z ? 4 : 9); L++) {
        const U = o() * f0,
          X = u * o() * 0.8,
          c0 = w * Math.sqrt(Math.max(0, 1 - (X / u) ** 2));
        g('heap', U0, {
          p: [Math.sin(U) * X, c0, Math.cos(U) * X],
          r: [o(), o() * 3, o()],
          s: 0.12 + o() * 0.1,
          c: l.ember,
        });
      }
      for (const L of H0) {
        const U = $(L + 0.02, 0.1, B + (c ? 0.6 : 0.45));
        g('heap', ye, { p: U, s: [0.2, 0.15, 0.17].map((X) => X * (c ? 1.3 : 1)), c: l.stoneDark, flat: !0 });
      }
    }
    const Ke = ['proxy', 'rope0', 'band01', 'door02', 'common', 'd1', 'd2', 'd3'];
    yield;
    const qe = [];
    for (const o of Ke)
      (qe.push(o === 'proxy' ? Qt(E.proxy, !1) : fo(Qt(E[o], D.med > 0 || D.thin > 0), e.F)), yield);
    const { geo: De, ends: Wt } = yield* uo(qe, !!D.crease);
    (yield, yield* Do(De));
    const Ut = new Tt(De, ee);
    ((Ut.name = 'campTent-' + e.g.id),
      Ut.position.set(e.g.x, 0, e.g.z),
      (Ut.rotation.y = e.theta),
      (Ut.receiveShadow = D.cast),
      (Ut.castShadow = D.cast),
      (Ut.userData.castCount = Wt[0]),
      (Ut.onBeforeShadow = gn),
      (Ut.onAfterShadow = xn));
    const me = (o) => (o === 0 ? 0 : Wt[o - 1]),
      Ze = [
        [me(1), Wt[4]],
        [me(2), Wt[5]],
        [me(3), Wt[6]],
        [me(4), Wt[7]],
      ].map(([o, u]) => [o, u - o]);
    De.setDrawRange(...Ze[0]);
    const $e = D.cast ? Qt(A0, D.thin > 0) : fo(Qt(A0, !1), e.F),
      Nt = new Tt(ko($e), ee);
    (Ae(Nt.geometry),
      (Nt.name = 'campHeap-' + e.g.id),
      Nt.position.set(e.g.x, 0, e.g.z),
      (Nt.rotation.y = e.theta),
      (Nt.castShadow = D.cast),
      (Nt.receiveShadow = D.cast),
      (Nt.visible = !1));
    const Fo = Object.fromEntries(Ke.map((o, u) => [o, (Wt[u] - (u ? Wt[u - 1] : 0)) / 3]));
    return { body: Ut, heap: Nt, ranges: Ze, tris: (Wt[7] - Wt[0]) / 3, heapTris: $e.n / 3, blocks: Fo };
  }
  function A(e, D) {
    const k = D === 'low',
      a = (J) => (J === 'med' ? e.med : J === 'thin' ? e.thin : 0),
      c = [],
      B = [],
      z = (J, t0, K) =>
        J.push({
          g: t0,
          m: K.m ? K.m.clone() : X0(K.p, K.r, K.s),
          c: K.c,
          f: K.f,
          flat: K.flat,
          ol: a(K.ol),
        }),
      T = be,
      Y = Dt(4242),
      O = (J) => {
        for (let t0 = 0; t0 < (k ? 4 : 6); t0++) {
          const K = (t0 / 6) * f0 + 0.3;
          z(J, ye, {
            p: [Math.cos(K) * 0.28, 0.1, Math.sin(K) * 0.28],
            r: [Y(), Y() * 3, Y()],
            s: [0.15, 0.12, 0.14],
            c: t0 & 1 ? l.stone : l.stoneDark,
            flat: !0,
            ol: 'thin',
          });
        }
        z(J, lt(6), { p: [0, 0.18, 0], s: [0.16, 0.36, 0.16], c: l.woodDark, ol: 'thin' });
      },
      E = (J, t0, K) => {
        const e0 = (R0, s0) => z(J, R0, { ...s0, m: t0.clone().multiply(s0.m || X0(s0.p, s0.r, s0.s)) });
        if (
          (e0(lt(k ? 5 : 7), {
            p: [0, (K + T.disc + 0.1) / 2, 0],
            s: [0.07, T.disc + 0.1 - K, 0.07],
            c: l.pole,
            ol: 'thin',
          }),
          !k)
        )
          for (const R0 of [0.4, 2.6])
            e0(U0, {
              p: [Math.cos(R0) * 0.09, T.disc - T.tail - 0.25, Math.sin(R0) * 0.09],
              r: [0, -R0, 0.12],
              s: [0.05, 0.55, 0.14],
              c: 6262736,
            });
        (e0(lt(k ? 8 : 12), { p: [0, T.disc, 0], s: [0.3, 0.09, 0.3], c: l.woodDark, ol: 'thin' }),
          e0(lt(k ? 8 : 12), { p: [0, T.disc + 0.055, 0], s: [0.32, 0.03, 0.32], c: l.gold }));
        const O0 = k ? 8 : 14,
          u0 = [
            [0, -1.25],
            [0.06, -1],
            [0.1, -0.7],
            [0.11, -0.35],
            [0.07, -0.08],
            [0, 0],
          ].map(([R0, s0]) => new Fe(R0, s0)),
          q0 = new ue(u0, k ? 5 : 7);
        for (let R0 = 0; R0 < O0; R0++) {
          const s0 = (R0 / O0) * f0,
            k0 = 0.28;
          e0(q0, {
            p: [Math.cos(s0) * k0, T.disc - 0.02, Math.sin(s0) * k0],
            r: [Math.sin(s0) * 0.3, 0, -Math.cos(s0) * 0.3],
            s: [1, 0.85 + 0.25 * ie(R0, 3, 9), 1],
            f: (dt, K0, W, r0, b0, D0, G0, xt) =>
              xt.copy(
                mt(
                  K0 < t0.elements[13] + T.disc - T.tail * 0.75 && t0.elements[5] > 0.9 ? l.hairTip : l.hair,
                ),
              ),
            ol: 'thin',
          });
        }
        (e0(te(k ? 6 : 10, k ? 4 : 7), { p: [0, T.disc + 0.2, 0], s: 0.12, c: l.gold, ol: 'thin' }),
          e0($t(k ? 4 : 6), { p: [0, T.disc + 0.62, 0], s: [0.09, 0.75, 0.05], c: l.gold, ol: 'thin' }),
          e0(U0, { p: [0, T.disc + 0.32, 0], s: [0.44, 0.05, 0.05], c: l.gold }));
        for (const R0 of [-1, 1])
          e0($t(4), {
            p: [R0 * 0.2, T.disc + 0.5, 0],
            r: [0, 0, -R0 * 0.12],
            s: [0.05, 0.38, 0.04],
            c: l.gold,
          });
      };
    (O(c),
      E(c, new Vt(), 0.3),
      O(B),
      z(B, lt(6), { p: [0, 0.55, 0], s: [0.07, 0.6, 0.07], c: l.pole, ol: 'thin' }),
      z(B, $t(4), { p: [0.02, 0.92, 0], r: [0, 0, 0.3], s: [0.06, 0.18, 0.06], c: l.char }));
    const A0 = X0([-0.15, 0.85, 0.1], [0, 0, Math.PI / 2 - 0.3]).multiply(X0([0, -1, 0]));
    E(B, A0, 1);
    const w0 = [-(m[0] - N.g.x), -(m[1] - N.g.z)],
      a0 = Math.atan2(-w0[1], -w0[0]),
      g = [Qt(c, e.thin > 0 || e.med > 0), Qt(B, e.thin > 0 || e.med > 0)],
      { geo: x0, ends: $ } = Je(uo(g)),
      l0 = new Uint8Array($[1]).fill(1, 0, $[0]);
    (x0.setAttribute('upright', new gt(l0, 1)), Ae(x0));
    const v0 = x0.attributes.upright.array.indexOf(0);
    x0.deleteAttribute('upright');
    const M0 = new Tt(x0, ee);
    ((M0.name = 'campStandard'),
      M0.position.set(m[0], 0, m[1]),
      (M0.rotation.order = 'YXZ'),
      (M0.rotation.y = -a0),
      (M0.castShadow = e.cast),
      (M0.receiveShadow = e.cast),
      x0.setDrawRange(0, $[0]));
    const p0 = x0.attributes.position.array,
      _0 = new Float32Array(v0),
      S0 = new Float32Array(v0),
      Q0 = p0.slice(0, v0 * 3),
      d0 = [];
    for (let J = 0; J < v0; J++) {
      const t0 = p0[J * 3],
        K = p0[J * 3 + 1],
        e0 = p0[J * 3 + 2],
        O0 = Math.hypot(t0, e0);
      K < T.disc - 0.01 &&
        K > T.disc - T.tail - 0.1 &&
        O0 > 0.11 &&
        ((_0[J] = kt((T.disc - K) / T.tail, 0, 1)), (S0[J] = Math.atan2(e0, t0) * 1.3), _0[J] && d0.push(J));
    }
    return (
      x0.attributes.position.setUsage(Bo),
      { mesh: M0, ends: $, wt: _0, phs: S0, base: Q0, moving: d0, lo: k }
    );
  }
  const I = y.map((e) => {
      const D = S(e),
        k = D.map(([O, E, A0, w0, a0]) => {
          const g = e.W(...e.at(E, A0, w0));
          return { x: g.x, y: g.y, z: g.z, kind: O, size: a0, active: !1, gate: e.gi };
        }),
        a = { stage: -1, shake: 0, collapse: -1, lastT: NaN, fall: -1 },
        c = () => M[i].tents[e.gi],
        B = e.W(0, e.great ? 0.75 : 0.5, e.D.r + (e.great ? 0.55 : 0.45));
      function z(O) {
        const { body: E } = c();
        if (a.collapse >= 0) {
          const g = kt(a.collapse / 0.45, 0, 1),
            x0 = g * g;
          (E.scale.set(1 + 0.12 * x0, 1 - 0.8 * x0, 1 + 0.12 * x0),
            E.rotation.set(0.05 * x0, e.theta, -0.04 * x0),
            (E.visible = a.collapse < 0.45));
          return;
        }
        const A0 = a.stage >= 4 ? 0 : a.shake,
          w0 = Math.sin(O * 37 + e.gi) * A0,
          a0 = Math.sin(O * 26 + e.gi * 2) * A0;
        (E.scale.set(1 + 0.02 * a0, 1 - 0.015 * Math.abs(w0), 1 + 0.02 * a0),
          E.rotation.set(w0 * 0.012, e.theta, a0 * 0.012));
      }
      function T() {
        const { body: O, heap: E, ranges: A0 } = c(),
          w0 = a.stage;
        ((O.visible = w0 < 4 || a.collapse >= 0),
          w0 < 4 && O.geometry.setDrawRange(...A0[w0]),
          (E.visible = w0 === 4),
          (E.scale.y = a.collapse >= 0 ? 0.05 : 1),
          (w0 < 4 || a.collapse < 0) && (O.scale.set(1, 1, 1), O.rotation.set(0, e.theta, 0)),
          z(0));
      }
      function Y(O) {
        const E = a.stage;
        ((a.stage = O),
          (a.collapse = O === 4 && E >= 0 && E < 4 ? 0 : -1),
          a.collapse === 0 && v.start(e),
          O >= 4 && (a.shake = 0),
          D.forEach((w0, a0) => {
            k[a0].active = w0[6] !== void 0 ? O >= w0[5] && O <= w0[6] : O >= w0[5];
          }));
        const A0 = o0.byGate.get(e.gi);
        (A0 !== void 0 && o0.burn(A0, O >= 4 ? 2 : O >= 2 ? 1 : 0),
          j.setStage(e.gi, O),
          e.great && H.setFallen(O >= 4, a.collapse === 0),
          g0(),
          T());
      }
      return {
        T: e,
        S: a,
        fx: D,
        applyStage: T,
        ctl: {
          point: { x: B.x, y: B.y, z: B.z },
          emitters: k,
          setHealth(O) {
            const E = +O,
              A0 = E > 0 ? (E < 0.25 ? 3 : E < 0.5 ? 2 : E < 0.75 ? 1 : 0) : 4;
            A0 !== a.stage && Y(A0);
          },
          hit(O) {
            if (a.stage >= 4) return;
            const E = kt(+O || 0, 0, 1);
            ((a.shake = Math.min(1.2, Math.max(a.shake, E))), e.great && H.kick(E));
          },
          update(O, E) {
            if (E === a.lastT) return;
            a.lastT = E;
            const { heap: A0 } = c();
            a.collapse >= 0
              ? ((a.collapse += O),
                (A0.scale.y = 0.05 + 0.95 * en(kt((a.collapse - 0.2) / 0.5, 0, 1))),
                a.collapse > 0.75 ? ((a.collapse = -1), (A0.scale.y = 1), (c().body.visible = !1)) : z(E))
              : a.shake > 0.002
                ? ((a.shake *= Math.exp(-O * 5.5)), z(E))
                : a.shake !== 0 && ((a.shake = 0), z(E));
          },
        },
      };
    }),
    H = (() => {
      const e = { kick: 0, fallen: !1, fall: -1 },
        D = () => (N ? M[i].std : null);
      function k() {
        const a = D();
        a &&
          (e.fallen && e.fall < 0
            ? a.mesh.geometry.setDrawRange(a.ends[0], a.ends[1] - a.ends[0])
            : a.mesh.geometry.setDrawRange(0, a.ends[0]));
      }
      return {
        kick(a) {
          e.kick = Math.min(1.2, Math.max(e.kick, a));
        },
        setFallen(a, c) {
          ((e.fallen = a), (e.fall = a && c ? 0 : -1), k());
        },
        show: k,
        update(a, c) {
          const B = D();
          if (!B) return;
          const z = B.mesh;
          if (e.fallen) {
            if (e.fall >= 0) {
              e.fall += a;
              const a0 = kt(e.fall / 0.8, 0, 1);
              ((z.rotation.z = 1.32 * a0 * a0),
                (z.rotation.x = 0),
                a0 >= 1 && ((e.fall = -1), (z.rotation.z = 0), k()));
            } else ((z.rotation.z = 0), (z.rotation.x = 0));
            return;
          }
          e.kick > 0.002 ? (e.kick *= Math.exp(-a * 3.5)) : (e.kick = 0);
          const T = 0.012 * Math.sin(c * 0.9) + 0.006 * Math.sin(c * 2.3 + 1),
            Y = e.kick * Math.sin(c * 18) * 0.035;
          if (
            ((z.rotation.z = T + Y),
            (z.rotation.x = 0.008 * Math.sin(c * 0.7 + 2) + Y * 0.5),
            B.lo || !B.moving.length)
          )
            return;
          const O = z.geometry.attributes.position.array,
            E = B.base;
          for (const a0 of B.moving) {
            const g = B.wt[a0],
              x0 =
                g *
                g *
                (0.16 + 0.08 * Math.sin(c * 2.6 + B.phs[a0]) + e.kick * 0.25 * Math.sin(c * 14 + B.phs[a0]));
            ((O[a0 * 3] = E[a0 * 3] + x0 * 0.7),
              (O[a0 * 3 + 1] = E[a0 * 3 + 1] + x0 * 0.25),
              (O[a0 * 3 + 2] = E[a0 * 3 + 2] + x0 * 0.3 * Math.sin(c * 1.7 + B.phs[a0])));
          }
          const A0 = z.geometry.attributes.position,
            w0 = B.moving[0];
          (A0.clearUpdateRanges(),
            A0.addUpdateRange(w0 * 3, (B.moving[B.moving.length - 1] + 1 - w0) * 3),
            (A0.needsUpdate = !0));
        },
      };
    })();
  function g0() {
    P = [];
    for (const e of I)
      e.S.stage < 0 ||
        e.fx.forEach(([D, k, a, c, B, z, T], Y) => {
          if (D !== 'fire') return;
          const O = T !== void 0 ? e.S.stage >= z && e.S.stage <= T : e.S.stage >= z;
          if (!(O && i === 'low' && B < 0.6 && Y % 2) && O) {
            const E = e.T.W(...e.T.at(k, a, c));
            P.push({ x: E.x, y: E.y, z: E.z, s: B * 0.75, ph: Y * 1.7 + e.T.gi * 3.1 });
          }
        });
    ((x.count = Math.min(q, P.length)), (x.visible = x.count > 0));
  }
  const P0 = new Vt();
  function B0(e) {
    for (let D = 0; D < x.count; D++) {
      const k = P[D],
        a = 1 + 0.16 * Math.sin(e * 9.3 + k.ph) + 0.08 * Math.sin(e * 15.1 + k.ph * 2);
      (qt.setFromAxisAngle(ze, e * 0.8 + k.ph),
        P0.compose(
          Kt.set(k.x, k.y, k.z),
          qt,
          _t.set(k.s * (1.05 - 0.1 * a), k.s * a, k.s * (1.05 - 0.1 * a)),
        ),
        x.setMatrixAt(D, P0));
    }
    x.count && (x.instanceMatrix.needsUpdate = !0);
  }
  function* nt(e) {
    ((e = ge[e] || e), !(!Re.includes(e) || M[e]) && ((M[e] = yield* d(e)), (M[e].group.visible = !1)));
  }
  function F0(e) {
    if (((e = ge[e] || e), !!Re.includes(e))) {
      ((i = e), Je(nt(e)));
      for (const D in M) M[D].group.visible = D === e;
      ((x.geometry = e === 'low' ? vn : po), v.setLow(e === 'low'));
      for (const D of I) D.S.stage >= 0 && D.applyStage();
      (H.show(), g0());
    }
  }
  function $0(e) {
    ((r = e === 'night' ? 'night' : 'dusk'), j.apply(), v.setNight(r === 'night'));
  }
  ((M[i] = yield* d(i)), F0(i));
  for (const e of I) e.ctl.setHealth(1);
  return (
    $0(r),
    {
      group: h,
      circles: b,
      boxes: [],
      gates: I.map((e) => e.ctl),
      lights: [],
      colors: Eo.map(nn),
      colorNames: tn.slice(),
      prepareDetail: nt,
      setDetail: F0,
      setTime: $0,
      getTime: () => r,
      update(e, D, k) {
        o0.wave(D);
        for (const a of I) a.ctl.update(e, D);
        (H.update(e, D), x.visible && B0(D), v.update(e));
      },
      get detail() {
        return i;
      },
      get stats() {
        const e = M[i];
        return {
          blocks: e.tents.map((D) => D.blocks),
          tentTris: e.tents.map((D) => D.tris),
          heapTris: e.tents.map((D) => D.heapTris),
          standard: e.std ? e.std.ends[0] / 3 : 0,
        };
      },
    }
  );
}
const mo = 480,
  Rt = { a: 92, b: 50, fwd: 6 },
  So = 'float hash(vec2 p) { p = mod(p, 64.0); return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }';
function bn(t, n) {
  var y;
  if (!((y = n == null ? void 0 : n.extensions) != null && y.has('EXT_color_buffer_float'))) return null;
  const s = new t.WebGLRenderTarget(64, 64, {
      type: t.HalfFloatType,
      format: t.RedFormat,
      depthBuffer: !1,
      wrapS: t.RepeatWrapping,
      wrapT: t.RepeatWrapping,
      minFilter: t.LinearFilter,
      magFilter: t.LinearFilter,
    }),
    f = new t.PlaneGeometry(2, 2),
    h = new t.ShaderMaterial({
      vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: So + 'void main() { gl_FragColor = vec4(hash(floor(gl_FragCoord.xy))); }',
      depthTest: !1,
      depthWrite: !1,
      toneMapped: !1,
    });
  function i() {
    const b = n.getRenderTarget();
    try {
      (n.setRenderTarget(s), n.render(new t.Mesh(f, h), new t.OrthographicCamera(-1, 1, 1, -1, 0, 1)));
    } finally {
      (n.setRenderTarget(b), f.dispose(), h.dispose());
    }
  }
  (i(), n.domElement.addEventListener('webglcontextrestored', i));
  const r = () => {
    (n.domElement.removeEventListener('webglcontextrestored', i), s.dispose());
  };
  return { texture: s.texture, dispose: r };
}
function Ln({
  THREE: t,
  root: n,
  onDetail: s = [],
  rng: f,
  level: h = 'soft',
  time: i = 'dusk',
  tier: r = 'high',
  chibiPhone: y = !1,
  lifted: b = !1,
  renderer: N,
} = {}) {
  const m = (f || Dt)(9113),
    S = new t.Vector2(1, -0.42).normalize(),
    C = new t.Vector2(Math.SQRT1_2, -Math.SQRT1_2),
    Q = new t.Vector2(-Math.SQRT1_2, -Math.SQRT1_2),
    _ = new t.Vector2(S.dot(C), S.dot(Q)),
    o0 = vo.daimac,
    Z = [
      ...jo.map(([W, r0, b0]) => [W, r0, b0, 1]),
      ...o0.GATES.map((W, r0) => [W.x, W.z, r0 === 4 ? Se.r : Oe.r, 0]),
    ],
    q = [];
  for (let W = 0; W < o0.LANES.length; W++) {
    const r0 = o0.ROUTES[W][W];
    for (let b0 = 1; b0 < r0.length; b0++) q.push([r0[b0 - 1][0], r0[b0 - 1][1], r0[b0][0], r0[b0][1]]);
  }
  const x = Z.length,
    P = q.length,
    v = {
      low: {
        ribbons: 44,
        wisp: 10,
        billow: 7,
        grit: 56,
        grain: 80,
        near: 14,
        fbillow: 9,
        fwisp: 12,
        size: 1.35,
        alpha: 1.15,
      },
      mid: {
        ribbons: 76,
        wisp: 18,
        billow: 11,
        grit: 104,
        grain: 140,
        near: 26,
        fbillow: 13,
        fwisp: 20,
        size: 1.1,
        alpha: 1.05,
      },
      high: {
        ribbons: 104,
        wisp: 26,
        billow: 15,
        grit: 164,
        grain: 220,
        near: 44,
        fbillow: 18,
        fwisp: 28,
        size: 1,
        alpha: 1,
      },
    },
    j = ['low', 'mid', 'high'],
    R = 8,
    M = `
    #define PER ${mo.toFixed(1)}
    const float TAU = 6.2831853;
    uniform float uT;                 // the clock, wrapped to [0, PER)
    uniform vec2 uWind, uAx, uUp;     // the wind (xz), screen right and screen up on the ground
    uniform vec2 uC, uCab, uBox;      // the box centre (world xz), the same in box coordinates, the box size
    uniform float uSpread;            // pack the same moving field around the close lobby camera
    float rq(float hz) { return floor(hz * PER + 0.5) / PER; }      // a rate that repeats on the wrapped clock
    float ph(float hz, float off) { return fract(uT * rq(hz) + off); }
    vec2 boxRel(vec2 p) { return mod(p - uCab + 0.5 * uBox, uBox) - 0.5 * uBox; }
    vec2 boxWorld(vec2 rel) { return uC + (uAx * rel.x + uUp * rel.y) * uSpread; }
    float boxEdge(vec2 rel, float m) { // fades out near the box's sides (where it wraps)
      return (1.0 - smoothstep(0.5 * uBox.x - m - 4.0, 0.5 * uBox.x - 1.0, abs(rel.x))) * (1.0 - smoothstep(0.5 * uBox.y - m, 0.5 * uBox.y - 1.0, abs(rel.y)));
    }`,
    d = `
    uniform vec4 uObs[${x}];       // x, z, r, lee
    uniform vec4 uSeg[${P}];       // the roads: ax, az, bx, bz
    // How much loose sand the wind finds at p: open flats some, roads and the lee of the dunes most, none under a dune
    // or a tent, less inside the camp.
    float sandField(vec2 p) {
      float road = 0.0, lee = 0.0, under = 0.0;
      vec2 side = vec2(-uWind.y, uWind.x);
      for (int i = 0; i < ${P}; i++) {
        vec2 a = uSeg[i].xy, ba = uSeg[i].zw - a, pa = p - a;
        float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
        road = max(road, 1.0 - smoothstep(1.5, 5.5, length(pa - ba * h)));
      }
      for (int i = 0; i < ${x}; i++) {
        vec4 o = uObs[i];
        vec2 d = p - o.xy;
        float al = dot(d, uWind), ac = dot(d, side);
        lee = max(lee, o.w * smoothstep(0.4 * o.z, 1.3 * o.z, al) * (1.0 - smoothstep(2.0 * o.z, 5.0 * o.z, al)) * (1.0 - smoothstep(0.55 * o.z, 1.35 * o.z, abs(ac))));
        under = max(under, 1.0 - smoothstep(0.8 * o.z, 1.15 * o.z, length(d)));
      }
      float camp = mix(0.78, 1.0, smoothstep(7.0, 24.0, length(p)));
      return min(1.2, 0.78 + 0.17 * road + 0.6 * lee) * (1.0 - under) * camp;
    }`,
    F = `
    uniform vec3 uCol, uWarm;          // the sand's colour now; the firelight's
    uniform float uNight;              // 0 dusk … 1 night
    uniform float uOcc;                // how much the sand may hide what is behind it (night: little, so that the
                                       // fires and lanterns are never dimmed: by moonlight the sand only lightens)
    vec3 sandCol(vec3 w, float lift) {
      float fire = uNight * (1.0 - smoothstep(5.0, 21.0, length(w.xz))) * (1.0 - smoothstep(1.0, 6.0, w.y));
      return mix(uCol * (1.0 + lift), uWarm, 0.55 * fire);
    }
    vec4 finish(vec3 col, float a, float occ) { // premultiplied: (colour · a, how much it hides what is behind)
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return vec4(gl_FragColor.rgb * a, a * occ * uOcc);
    }`,
    A = () => ({
      uT: { value: 0 },
      uWind: { value: S.clone() },
      uAx: { value: C.clone() },
      uUp: { value: Q.clone() },
      uC: { value: new t.Vector2() },
      uCab: { value: new t.Vector2() },
      uBox: { value: new t.Vector2(Rt.a, Rt.b) },
      uSpread: { value: 1 },
      uCol: { value: new t.Vector3(1, 0.8, 0.55) },
      uWarm: { value: new t.Vector3(1, 0.62, 0.36) },
      uNight: { value: 0 },
      uOcc: { value: 1 },
      uObs: { value: Z.map(([W, r0, b0, D0]) => new t.Vector4(W, r0, b0, D0)) },
      uSeg: { value: q.map(([W, r0, b0, D0]) => new t.Vector4(W, r0, b0, D0)) },
      uMask: { value: new t.Vector4(0.62, 0.72, 0.35, 1.05) },
      uOD: { value: 0 },
    }),
    I = {
      transparent: !0,
      depthWrite: !1,
      depthTest: !0,
      blending: t.CustomBlending,
      blendSrc: t.OneFactor,
      blendDst: t.OneMinusSrcAlphaFactor,
      blendEquation: t.AddEquation,
    },
    H = (() => {
      const W = [],
        r0 = [],
        b0 = [],
        D0 = [],
        G0 = [],
        xt = (H0) => {
          const z0 = D0.length;
          for (let p = 0; p < 4; p++) (W.push(0, 0, 0), r0.push(p, 0), b0.push(0, 0, 0, 0), D0.push(H0));
          G0.push(z0, z0 + 1, z0 + 2, z0, z0 + 2, z0 + 3);
        };
      (xt(3), xt(4));
      const wt = 2;
      for (let H0 = 0; H0 < v.high.ribbons; H0++) {
        const z0 = [m() * Rt.a, 0, m() * Rt.b],
          p = [m(), m(), m(), m()],
          h0 = m(),
          et = h0 < 0.4 ? 0 : h0 < 0.66 ? 1 : 2,
          T0 = D0.length;
        for (let Z0 = 0; Z0 <= R; Z0++)
          for (const st of [-1, 1])
            (W.push(...z0), r0.push(-1 + (2 * Z0) / R, st), b0.push(...p), D0.push(et));
        for (let Z0 = 0; Z0 < R; Z0++) {
          const st = T0 + Z0 * 2;
          G0.push(st, st + 1, st + 3, st, st + 3, st + 2);
        }
      }
      const C0 = new t.BufferGeometry();
      (C0.setAttribute('position', new t.BufferAttribute(new Float32Array(W), 3)),
        C0.setAttribute('aCorner', new t.BufferAttribute(new Float32Array(r0), 2)),
        C0.setAttribute('aRand', new t.BufferAttribute(new Float32Array(b0), 4)),
        C0.setAttribute('aKind', new t.BufferAttribute(new Float32Array(D0), 1)),
        C0.setIndex(new t.BufferAttribute(new Uint16Array(G0), 1)));
      const tt = y ? bn(t, N) : null,
        J0 = new t.ShaderMaterial({
          defines: tt ? { SAND_LATTICE: 1 } : {},
          uniforms: {
            ...A(),
            uLattice: { value: tt == null ? void 0 : tt.texture },
            uDrift: { value: new t.Vector2() },
            uSlide: { value: 0 },
            uWindK: { value: 0.3 },
            uFull: { value: 0 },
            uLen: { value: 1 },
            uRibA: { value: 1 },
            uCorn: { value: Array.from({ length: 8 }, () => new t.Vector3()) },
            uBandOn: { value: 1 },
            uVeilOn: { value: 0 },
            uNoise: { value: new t.Vector2() },
            uHaze: { value: 0.1 },
            uCurt: { value: 0 },
            uVeil: { value: 0 },
            uOuter: { value: 0 },
          },
          vertexShader: `
        ${M}
        ${d}
        uniform vec2 uDrift; uniform float uWindK, uFull, uLen, uRibA, uBandOn, uVeilOn;
        uniform vec3 uCorn[8];
        attribute vec2 aCorner; attribute vec4 aRand; attribute float aKind;
        varying vec2 vUv; varying float vA, vKind, vSeed, vAlong; varying vec3 vW; varying vec4 vClip;
        void main() {
          vKind = aKind; vSeed = aRand.w; vAlong = 0.0;
          if (aKind > 2.5) {
            // a screen quad: its corners are where the screen's corners meet the ground (so the sand in it can be laid
            // out on the ground and carried by the wind), drawn just behind the near plane (over everything)
            bool band = aKind < 3.5;
            vec3 g = uCorn[int(aCorner.x + 0.5) + (band ? 0 : 4)];
            vW = g; vUv = vec2(0.0); vA = band ? uBandOn : uVeilOn;
            vClip = projectionMatrix * viewMatrix * vec4(g, 1.0);
            gl_Position = vA > 0.001 ? vec4(vClip.xy, -vClip.w * 0.9998, vClip.w) : vec4(2.0, 2.0, 2.0, 1.0);
            return;
          }
          // a ribbon of sand skating over the ground
          float role = aKind < 0.5 ? 1.0 : aKind < 1.5 ? smoothstep(0.5, 1.0, uWindK) : uFull;
          // All vertices of an inactive strip share this role. Skip the road
          // and obstacle loops before placing the entire strip off screen.
          if (role == 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          float r = aRand.x, r2 = aRand.y, r3 = aRand.z, r4 = aRand.w;
          float cls = 0.75 + 0.25 * floor(r4 * 2.999);              // its speed class (3/4, 4/4, 5/4 of the drift)
          vec2 rel = boxRel(position.xz + uDrift * cls);
          vec2 c = boxWorld(rel);
          float life = ph(0.045 + 0.035 * r2, r3);                    // fades in and out over 12–22 s
          float env = sin(3.14159 * life); env *= env;
          float a = env * role * sandField(c) * boxEdge(rel, 6.0) * uRibA * (0.45 + 0.55 * min(uWindK, 1.2));
          float s = aCorner.x;
          float L = (7.0 + 12.0 * r) * uLen * (0.85 + 0.3 * min(uWindK, 1.2)), W = 0.85 + 3.3 * r2 * r2;
          vec2 side = vec2(-uWind.y, uWind.x);
          // it snakes: a slow wave travels along it; narrower at the ends
          float bend = (0.07 + 0.065 * r3) * L * 0.5 * sin(s * (1.6 + r) + r4 * 19.0 - TAU * ph(0.055 + 0.04 * r, r2));
          float taper = 0.3 + 0.7 * (1.0 - s * s);
          vec2 xz = c + uWind * s * L * 0.5 + side * (bend + aCorner.y * W * 0.5 * taper);
          vW = vec3(xz.x, 0.07 + 0.05 * r3 + 0.06 * (1.0 - s * s), xz.y);
          vClip = projectionMatrix * modelViewMatrix * vec4(vW, 1.0);
          vUv = aCorner; vAlong = s * L * 0.5; vA = a;
          gl_Position = a > 0.003 ? vClip : vec4(2.0, 2.0, 2.0, 1.0); // faded out: no pixels
        }`,
          fragmentShader: `
        ${M}
        ${F}
        uniform float uSlide, uHaze, uCurt, uVeil, uOuter, uOD;
        uniform vec2 uNoise; uniform vec4 uMask;
        varying vec2 vUv; varying float vA, vKind, vSeed, vAlong; varying vec3 vW; varying vec4 vClip;
        ${So}
        uniform sampler2D uLattice;
        float vnoise(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          #ifdef SAND_LATTICE
            return texture2D(uLattice, (i + f + .5) / 64.0).r;
          #else
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
          #endif
        }
        void main() {
          if (uOD > 0.5) { gl_FragColor = vec4(1.0 / 64.0, 0.0, 0.0, 0.0); return; }
          vec2 n = vClip.xy / vClip.w;
          if (vKind > 2.5) {
            // the haze and the veil: broad clouds of fine sand laid out on the ground and carried by the wind
            vec2 q = vW.xz * 0.055;
            vec2 qa = vec2(dot(q, uWind), dot(q, vec2(-uWind.y, uWind.x)) * 1.8); // stretched along the wind
            float nz = 0.62 * vnoise(qa - uNoise) + 0.38 * vnoise(qa * 2.0 - uNoise * 2.0 + 9.3);
            float haze = uHaze * smoothstep(0.3, 1.05, n.y) * (0.65 + 0.7 * nz);
            // In calm air there is no curtain. Skip its noise octave across the haze band.
            float curtain = 0.0;
            if (uCurt > 0.0) {
              float st = vnoise(vec2(qa.x * 0.4 - uNoise.x, qa.y * 2.6 + 3.7));
              float outer = mix(smoothstep(0.3, 0.85, abs(n.x)), 1.0, uOuter);
              curtain = uCurt * outer * smoothstep(0.3, 0.8, nz * (0.6 + 0.7 * st)) * (0.55 + 0.45 * smoothstep(-0.9, 0.6, n.y));
            }
            float a = (haze + curtain + uVeil * (0.7 + 0.6 * nz)) * vA;
            if (a < 0.003) discard;
            gl_FragColor = finish(sandCol(vec3(vW.x, 2.0, vW.z), -0.06), a, 0.6);
            return;
          }
          // a ribbon: soft edges, fibres along it, lumps of sand sliding downwind through it faster than it moves
          float s = vUv.x, t = vUv.y;
          float across = 1.0 - smoothstep(0.0, 1.0, abs(t)); across *= across;
          float ends = smoothstep(-1.0, -0.4, s) * (1.0 - smoothstep(0.3, 1.0, s));
          // fine streaks along the wind (low contrast: a veil, not threads) …
          float fib = 0.63 + 0.37 * sin(t * 17.0 + vSeed * 23.0 + vAlong * 0.55) * sin(t * 5.1 - vSeed * 7.0 + vAlong * 0.2);
          // … and broad lumps of sand sliding through it downwind, faster than the veil itself moves
          float lump = (0.5 + 0.5 * sin(TAU * (vAlong * 0.2 - uSlide + vSeed))) * (0.7 + 0.3 * sin(TAU * (vAlong * 0.45 - 2.0 * uSlide) + vSeed * 31.0));
          float mid = mix(0.4, 1.0, smoothstep(uMask.z, uMask.w, length(n / uMask.xy))); // faint in the middle of the screen
          float a = min(0.67, across * ends * fib * (0.48 + 0.52 * lump) * vA * mid);
          if (a < 0.003) discard;
          gl_FragColor = finish(sandCol(vW, 0.05), a, 0.45);
        }`,
          ...I,
          side: t.DoubleSide,
        }),
        ft = new t.Mesh(C0, J0);
      ((ft.frustumCulled = !1),
        (ft.renderOrder = 9),
        (ft.name = 'sandwind-ground'),
        tt && J0.addEventListener('dispose', () => tt.dispose()));
      const At = [
          [-1, 0.3],
          [1, 0.3],
          [1, 1],
          [-1, 1],
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ],
        N0 = new t.Vector3(),
        ct = new t.Vector3();
      return (
        (ft.onBeforeRender = (H0, z0, p) => {
          (ct.setFromMatrixPosition(p.matrixWorld),
            At.forEach(([h0, et], T0) => {
              N0.set(h0, et, 0.5).unproject(p).sub(ct);
              const Z0 = N0.y < -0.02 ? -ct.y / N0.y : 400 / N0.length();
              J0.uniforms.uCorn.value[T0].copy(ct).addScaledVector(N0, Z0);
            }));
        }),
        n.add(ft),
        { g: C0, mat: J0, mesh: ft, nQuad: wt }
      );
    })(),
    g0 = (() => {
      const W = [],
        r0 = (H0) => {
          let z0 = Object.fromEntries(H0.map(([p]) => [p, 0]));
          for (const p of j) {
            for (const [h0, et] of H0) for (let T0 = z0[h0]; T0 < v[p][h0]; T0++) W.push(et);
            z0 = v[p];
          }
        };
      r0([
        ['wisp', 0],
        ['billow', 1],
        ['grit', 2],
      ]);
      const b0 = W.length;
      r0([
        ['grain', 2],
        ['near', 3],
        ['fbillow', 1],
        ['fwisp', 0],
      ]);
      const D0 = W.length,
        G0 = new Float32Array(D0 * 12),
        xt = new Float32Array(D0 * 8),
        wt = new Float32Array(D0 * 16),
        C0 = new Float32Array(D0 * 4),
        tt = new Uint16Array(D0 * 6);
      W.forEach((H0, z0) => {
        const p = H0 === 3 ? [m(), m(), 2.6 + Math.pow(m(), 1.4) * 10] : [m() * Rt.a, m(), m() * Rt.b],
          h0 = [m(), m(), m(), m()];
        ([
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].forEach(([et, T0], Z0) => {
          const st = z0 * 4 + Z0;
          (G0.set(p, st * 3), xt.set([et, T0], st * 2), wt.set(h0, st * 4), (C0[st] = H0));
        }),
          tt.set([z0 * 4, z0 * 4 + 1, z0 * 4 + 2, z0 * 4, z0 * 4 + 2, z0 * 4 + 3], z0 * 6));
      });
      const J0 = new t.BufferGeometry();
      (J0.setAttribute('position', new t.BufferAttribute(G0, 3)),
        J0.setAttribute('aCorner', new t.BufferAttribute(xt, 2)),
        J0.setAttribute('aRand', new t.BufferAttribute(wt, 4)),
        J0.setAttribute('aKind', new t.BufferAttribute(C0, 1)),
        J0.setIndex(new t.BufferAttribute(tt, 1)));
      const ft = {};
      for (const H0 of j) {
        const z0 = v[H0];
        ft[H0] = { soft: z0.wisp + z0.billow + z0.grit, full: z0.grain + z0.near + z0.fbillow + z0.fwisp };
      }
      const At = new t.ShaderMaterial({
          uniforms: {
            ...A(),
            uDrift: { value: new t.Vector2() },
            uDriftB: { value: new t.Vector2() },
            uDriftG: { value: new t.Vector2() },
            uSpeed: { value: 2 },
            uWindK: { value: 0.3 },
            uGust: { value: 0 },
            uFull: { value: 0 },
            uWispA: { value: 1 },
            uBillowA: { value: 0 },
            uGrainA: { value: 0 },
            uCentre: { value: 1 },
            uNear: { value: new t.Vector2() },
            uNearVel: { value: new t.Vector3() },
            uTan: { value: new t.Vector2(0.27, 0.58) },
            uRes: { value: new t.Vector2(1280, 720) },
            uScale: { value: 800 },
            uPx: { value: 1 },
            uSize: { value: 1 },
            uAlpha: { value: 1 },
            uSunScr: { value: new t.Vector2(-0.84, 0.54) },
            uForm: { value: 1 },
          },
          vertexShader: `
        ${M}
        ${d}
        ${y ? '#define TIGHT_SAND' : ''}
        uniform vec2 uDrift, uDriftB, uDriftG, uNear, uTan, uRes;
        uniform vec3 uNearVel; uniform vec4 uMask;
        uniform float uSpeed, uWindK, uGust, uFull, uWispA, uBillowA, uGrainA, uCentre, uScale, uPx, uSize, uAlpha;
        attribute vec2 aCorner; attribute vec4 aRand; attribute float aKind;
        varying vec2 vUv; varying float vA, vSeed, vLumpy, vLit; varying vec3 vW;
        uniform vec2 uSunScr;
        void main() {
          float r = aRand.x, r2 = aRand.y, r3 = aRand.z, r4 = aRand.w;
          float cls = 0.75 + 0.25 * floor(r4 * 2.999);
          vec3 w, vel; vec4 v0;
          float size, alpha, spin = 0.0, maxLen, mask = 0.0, lumpy = 1.0, stretch = 1.0;
          if (aKind < 0.5) {
            // a wisp: a lump of sand lifted off the ground, rolled a few metres downwind, swelling and dissolving
            float life = ph(0.12 + 0.07 * r, r2);
            vec2 rel = boxRel(position.xz + uDrift * cls);
            vec2 c = boxWorld(rel);
            float run = (2.5 + 3.5 * r3) * (0.6 + 0.4 * uWindK);
            vec2 xz = c + uWind * life * run;
            float h = 0.12 + (0.35 + 1.1 * r3) * life * (1.0 - 0.45 * life) + 0.1 * sin(TAU * (life * 1.5 + r));
            w = vec3(xz.x, h, xz.y);
            vel = vec3(uWind.x, 0.2, uWind.y) * run * rq(0.12 + 0.07 * r);
            size = (0.62 + 0.66 * r) * (0.55 + 1.3 * life) * uSize;
            float env = smoothstep(0.0, 0.25, life) * (1.0 - smoothstep(0.45, 1.0, life));
            alpha = 1.0 * env * sandField(c) * boxEdge(rel, 3.0) * uWispA * smoothstep(0.1, 0.6, uWindK + 0.3 * r2 - 0.15);
            spin = (0.25 + 0.3 * r4) * sin(TAU * (life * 1.3 + r)); // it rolls: rocks to and fro as it goes
            maxLen = 0.5; stretch = 3.0; mask = uCentre;
          } else if (aKind < 1.5) {
            // a billow: a big soft cloud of blown sand, a few metres up, carried across the view
            vec2 rel = boxRel(position.xz + uDriftB * cls);
            vec2 c = boxWorld(rel);
            float swell = 0.5 + 0.5 * sin(TAU * ph(0.05 + 0.04 * r2, r3));
            w = vec3(c.x, 0.7 + 2.6 * position.y, c.y);
            vel = vec3(uWind.x, 0.0, uWind.y) * uSpeed;
            size = (2.6 + 3.4 * r) * (0.8 + 0.3 * swell) * mix(1.0, 0.8, uFull) * uSize;
            alpha = (0.22 + 0.12 * swell) * uBillowA * boxEdge(rel, 8.0);
            spin = TAU * ph(0.008 + 0.01 * r3, r4) * (r2 < 0.5 ? 1.0 : -1.0);
            maxLen = 0.3; stretch = 2.2; mask = 2.0; // the outer thirds (in 'full' faint in the middle)
          } else if (aKind < 2.5) {
            // Tiny grains blown off the crest in fair weather. In the full
            // storm this same geometry becomes broad sheets of airborne dust.
            vec2 rel = boxRel(position.xz + uDriftG * cls);
            vec2 c = boxWorld(rel);
            float h = 0.3 + pow(position.y, 2.0) * 7.0;
            h += 0.25 * sin(TAU * ph(0.3 + 0.3 * r, r3));
            w = vec3(c.x, h * uSpread, c.y);
            vel = vec3(uWind.x, 0.0, uWind.y) * (uSpeed * uSpread) * (0.7 + 0.15 * cls * 2.0);
            size = mix(0.045 + 0.092 * r, 0.6 + 0.7 * r, uFull) * uSize;
            alpha = mix(0.28 + 0.52 * r2, 0.09 + 0.09 * r2, uFull) * uGrainA * boxEdge(rel, 4.0);
            maxLen = mix(2.4, 1.0, uFull); stretch = 2.2; lumpy = 0.5 * uFull; mask = 1.0 + 2.0 * uFull;
          } else {
            // a near grain (the full storm): big soft ones just in front of the camera, in view space
            float d = position.z;
            vec2 s = fract(position.xy + uNear / (2.0 * uTan * d));
            v0 = vec4((s * 2.0 - 1.0) * uTan * 1.15 * d, -d, 1.0);
            w = (inverse(viewMatrix) * v0).xyz;
            vel = vec3(0.0);
            size = (0.08 + 0.08 * r) * uSize;
            alpha = 0.16 * uGrainA * smoothstep(2.6, 4.5, d) * (0.5 + 0.5 * r2);
            maxLen = 1.2; stretch = 2.0; lumpy = 0.0; mask = 3.0;
          }
          vec4 c0, c1;
          if (aKind > 2.5) {
            c0 = projectionMatrix * v0;
            c1 = projectionMatrix * vec4(v0.xyz - uNearVel * 0.04, 1.0);
          } else {
            // The selector can translate and turn this entire map around a different lobby's hero.
            v0 = modelViewMatrix * vec4(w, 1.0);
            c0 = projectionMatrix * v0;
            c1 = projectionMatrix * (modelViewMatrix * vec4(w - vel * 0.06, 1.0));
          }
          c1.w = max(c1.w, 0.1);
          vec2 n0 = c0.xy / c0.w, n1 = c1.xy / c1.w;
          // the clear middle: wisps fade there; billows keep to the outer thirds; the full storm thins a little there
          float m = smoothstep(uMask.z, uMask.w, length(n0 / uMask.xy));
          if (mask > 2.5) alpha *= mix(0.65, 1.0, m);
          else if (mask > 1.5) alpha *= mix(smoothstep(0.32, 0.75, abs(n0.x)), mix(0.45, 1.0, m), uFull);
          else if (mask > 0.5) alpha *= m;
          float dd = -v0.z;
          alpha *= smoothstep(2.0, 5.0, dd) * uAlpha;
          // the quad: round, or a little drawn out along its motion on screen (never a thin streak)
          vec2 dpx = (n0 - n1) * 0.5 * uRes;
          float L = length(dpx);
          vec2 dir = L > 0.001 ? dpx / L : vec2(1.0, 0.0);
          if (L < 0.5 * uPx) { // (hardly moving on screen: lie along the wind as seen from here)
            vec4 cw = projectionMatrix * (modelViewMatrix * vec4(w + vec3(uWind.x, 0.0, uWind.y), 1.0));
            vec2 sw = cw.xy / max(cw.w, 0.1) - n0; dir = length(sw) > 1e-5 ? normalize(sw * uRes) : vec2(1.0, 0.0);
          }
          float raw = size * uScale / max(dd, 0.1);
          float thin = min(1.0, raw / (1.5 * uPx));
          float wpx = clamp(raw, 1.5 * uPx, 420.0 * uPx);
          L = min(L, maxLen * wpx);
          float len = L + wpx * stretch;
          vec2 cs = vec2(cos(spin), sin(spin));
          vA = min(1.0, alpha * thin);
          vUv = aCorner;
          #ifdef TIGHT_SAND
            // Each billboard has a constant peak opacity. At radius d its
            // alpha is at most vA * (1-d)^4 * (1+2d)^2. Outside this bound
            // the fragment shader always discards (< .003), even at the
            // brightest part of a wisp. Crop geometry and UVs together.
            float edge = sqrt(sqrt(.0029 / (9.0 * max(.004, vA))));
            vUv *= 1.0 - edge;
          #endif
          vec2 cr = vec2(vUv.x * cs.x - vUv.y * cs.y, vUv.x * cs.y + vUv.y * cs.x); // (the soft ones turn slowly)
          vec2 off = dir * (cr.x * 0.5 * len) + vec2(-dir.y, dir.x) * (cr.y * 0.5 * wpx);
          vec2 ndc = n0 + off * 2.0 / uRes;
          vSeed = r3; vLumpy = lumpy; vW = w;
          vLit = dot(off, uSunScr) / (0.5 * len); // across the sprite on screen: −1 on the side away from the sun … +1 toward it
          gl_Position = vA > 0.004 ? vec4(ndc * c0.w, c0.z, c0.w) : vec4(2.0, 2.0, 2.0, 1.0);
        }`,
          fragmentShader: `
        ${M}
        ${F}
        uniform float uOD, uForm;
        varying vec2 vUv; varying float vA, vSeed, vLumpy, vLit; varying vec3 vW;
        void main() {
          if (uOD > 0.5) { gl_FragColor = vec4(1.0 / 64.0, 0.0, 0.0, 0.0); return; }
          float d = length(vUv);
          float a = 1.0 - smoothstep(0.0, 1.0, d); a *= a;
          // Outside the soft disc the alpha is already zero.
          if (a == 0.0) discard;
          // lumpy (wisps, billows): thicker and thinner in broad patches, so a turning one is seen to turn
          a *= mix(1.0, 0.6 + 0.4 * sin(vUv.x * 2.7 + vSeed * 20.0) * sin(vUv.y * 2.2 + vSeed * 13.0 + 1.3), vLumpy);
          a *= vA;
          if (a < 0.003) discard;
          // a cloud of sand has a lit side and a shaded side (the low sun, upper left on screen): it has form even
          // against sand of its own colour; and higher up it catches more of the sun
          float lit = mix(1.0, 0.78 + 0.42 * (0.5 + 0.5 * vLit), uForm * vLumpy);
          gl_FragColor = finish(sandCol(vW, 0.06 * min(vW.y, 3.0)) * lit, a, 0.55 + 0.3 * uForm * vLumpy);
        }`,
          ...I,
        }),
        N0 = new t.Mesh(J0, At);
      ((N0.frustumCulled = !1), (N0.renderOrder = 10), (N0.name = 'sandwind-air'));
      const ct = At.uniforms;
      return (
        (N0.onBeforeRender = (H0, z0, p) => {
          const h0 = H0.domElement,
            et = H0.getRenderTarget(),
            T0 = et ? et.width : h0.width,
            Z0 = et ? et.height : h0.height;
          ((ct.uScale.value = p.projectionMatrix.elements[5] * Z0 * 0.5),
            ct.uRes.value.set(T0, Z0),
            (ct.uPx.value = Math.max(1, Z0 / 720)),
            ct.uTan.value.set(1 / p.projectionMatrix.elements[0], 1 / p.projectionMatrix.elements[5]),
            (nt = p));
        }),
        n.add(N0),
        { g: J0, mat: At, mesh: N0, softN: b0, counts: ft }
      );
    })();
  let P0 = j.includes(r) ? r : 'high',
    B0 = 'soft',
    nt = null;
  const F0 = 0.22,
    $0 = 0.05;
  let e = 'battle',
    D = F0;
  const k = () => B0 === 'full' && e === 'battle',
    a = ['soft', 'full', 'off'];
  function c() {
    const W = v[P0],
      r0 = B0 !== 'off';
    if (
      ((H.mesh.visible = g0.mesh.visible = r0), H.g.setDrawRange(0, H.nQuad * 6 + W.ribbons * R * 6), k())
    ) {
      let b0 = g0.softN;
      g0.g.setDrawRange(b0 * 6, g0.counts[P0].full * 6);
    } else g0.g.setDrawRange(0, g0.counts[P0].soft * 6);
    g0.mat.uniforms.uAlpha.value = W.alpha;
  }
  s.push((W) => {
    j.includes(W) && ((P0 = W), c());
  });
  function B(W) {
    !a.includes(W) || W === B0 || ((B0 = W), c());
  }
  const z = {
    dusk: { col: [1, 0.65, 0.28], warm: [1, 0.62, 0.36], night: 0, k: 1, form: 1, occ: 1, curt: 1, haze: 1 },
    night: {
      col: [0.5, 0.57, 0.72],
      warm: [0.9, 0.56, 0.32],
      night: 1,
      k: 0.6,
      form: 0.5,
      occ: 0.25,
      curt: 0.9,
      haze: 0.7,
    },
  };
  let T = z[i] ? i : 'dusk';
  const Y = {
      col: new t.Vector3(...z[T].col),
      warm: new t.Vector3(...z[T].warm),
      night: z[T].night,
      k: z[T].k,
      form: z[T].form,
      occ: z[T].occ,
    },
    O = new t.Vector3(),
    E = new t.Vector3();
  function A0() {
    for (const W of [H.mat.uniforms, g0.mat.uniforms])
      (W.uCol.value.copy(Y.col),
        W.uWarm.value.copy(Y.warm),
        (W.uNight.value = Y.night),
        (W.uOcc.value = Y.occ));
    g0.mat.uniforms.uForm.value = Y.form;
  }
  function w0(W) {
    z[W] &&
      ((T = W),
      a0 === null &&
        (Y.col.set(...z[W].col),
        Y.warm.set(...z[W].warm),
        (Y.night = z[W].night),
        (Y.k = z[W].k),
        (Y.form = z[W].form),
        (Y.occ = z[W].occ),
        A0()));
  }
  let a0 = null,
    g = -1 / 0,
    x0 = 0,
    $ = 0;
  const l0 = (W, r0) => W - Math.floor(W / r0) * r0,
    v0 = (W) => ((W = Math.min(1, Math.max(0, W))), W * W * (3 - 2 * W)),
    M0 = (f || Dt)(Math.floor(Math.random() * 4294967296));
  let p0 = 0.38,
    _0 = p0,
    S0 = 0,
    Q0 = 0;
  function d0(W) {
    return (
      (S0 += W),
      S0 >= Q0 &&
        ((S0 -= Q0),
        (Q0 = 2.8 + M0() * 2),
        (p0 = _0),
        (_0 = p0 > 0.5 ? 0.18 + 0.28 * M0() : Math.min(1, 0.65 + 0.45 * M0()))),
      p0 + (_0 - p0) * v0(S0 / Q0)
    );
  }
  const J = {
      rib: new t.Vector2(),
      wisp: new t.Vector2(),
      bil: new t.Vector2(),
      grain: new t.Vector2(),
      noise: new t.Vector2(),
      slide: 0,
      near: new t.Vector2(),
    },
    t0 = 4 * Rt.a,
    K = 4 * Rt.b,
    e0 = (W, r0, b0) => {
      ((W.x = l0(W.x + _.x * r0 * b0, t0)), (W.y = l0(W.y + _.y * r0 * b0, K)));
    },
    O0 = new t.Matrix4(),
    u0 = new t.Vector3(),
    q0 = new t.Vector3(),
    R0 = new t.Vector2(),
    s0 = H.mat.uniforms,
    k0 = g0.mat.uniforms;
  function dt(W, r0, b0, D0 = 'battle') {
    if (e !== D0) {
      const L0 = k();
      ((e = D0), L0 !== k() && c(), e !== 'battle' && ((x0 = $ = 0), (g = -1 / 0)));
    }
    (a0 === null || r0 < a0 || r0 - a0 > 1) &&
      (a0 !== null && r0 < a0 && ((g = -1 / 0), (x0 = 0)), (a0 = r0));
    const G0 = r0 - a0;
    $ > 0 && ((g = Math.max(g, r0 + $)), ($ = 0));
    const xt = Math.min(G0, Math.max(0, g - a0));
    ((x0 = Math.max(0, Math.min(1, x0 + xt / 1.5) - (G0 - xt) / 3)), (a0 = r0));
    const wt = z[T],
      C0 = Math.min(1, G0 * 1.5);
    if (
      (O.set(...wt.col),
      E.set(...wt.warm),
      Y.col.lerp(O, C0),
      Y.warm.lerp(E, C0),
      (Y.night += (wt.night - Y.night) * C0),
      (Y.k += (wt.k - Y.k) * C0),
      (Y.form += (wt.form - Y.form) * C0),
      (Y.occ += (wt.occ - Y.occ) * C0),
      B0 === 'off')
    )
      return;
    const tt = k(),
      J0 = e === 'lobby',
      ft = v0(x0);
    if (e === 'battle') {
      const L0 = d0(G0);
      D = L0 + (1 - L0) * 0.35 * ft;
    } else e === 'preview' ? (D = $0) : (D = F0 - Math.max(0, F0 - D) * Math.exp(-4 * G0));
    let At, N0, ct, H0, z0, p, h0, et;
    if (tt) {
      const L0 = D;
      ((At = 1.05 + 0.25 * L0),
        (N0 = 6 + 6 * L0),
        (ct = 0.18 + 0.06 * L0),
        (H0 = 0.22 + 0.14 * L0),
        (z0 = 0.09 + 0.06 * L0),
        (p = 0.75 + 0.25 * L0),
        (h0 = 1.3),
        (et = 0.7 + 0.3 * L0));
    } else {
      const L0 = D;
      ((At = 0.65 + 0.35 * L0),
        (N0 = 4.6 + 2.8 * L0 + 3.6 * ft),
        (ct = 0.12 + 0.09 * L0),
        (H0 = z0 = 0),
        (p = 0.55 + 0.43 * L0),
        (h0 = 0.74 + 0.26 * L0),
        (et = 0.63 + 0.28 * L0));
    }
    const T0 = Y.k * D,
      Z0 = tt ? T0 : T0 * z[T].curt,
      st = T0 * z[T].haze;
    (e0(J.rib, N0 * 0.3, G0),
      (J.slide = l0(J.slide + N0 * 0.2 * 0.9 * G0, 1)),
      e0(J.wisp, N0 * 0.25, G0),
      e0(J.bil, N0 * 0.8, G0),
      e0(J.grain, N0, G0),
      (J.noise.x = l0(J.noise.x + N0 * 0.6 * 0.055 * G0, 64)),
      (J.noise.y = 0));
    const Ht = l0(r0, mo);
    ((s0.uSpread.value = J0 ? 0.38 : 1),
      (k0.uSpread.value = J0 ? 0.23 : 1),
      (k0.uSize.value = v[P0].size * (J0 ? 0.68 : 1)),
      J0 && ((ct = p = 0), (et *= 3.6), (h0 *= 2.1)),
      b0 && R0.set(b0.x + Q.x * Rt.fwd * k0.uSpread.value, b0.z + Q.y * Rt.fwd * k0.uSpread.value));
    for (const L0 of [s0, k0])
      ((L0.uT.value = Ht),
        b0 && (L0.uC.value.copy(R0), L0.uCab.value.set(R0.dot(C), R0.dot(Q))),
        L0.uCol.value.copy(Y.col),
        L0.uWarm.value.copy(Y.warm),
        (L0.uNight.value = Y.night),
        (L0.uOcc.value = Y.occ),
        J0 && L0.uCol.value.multiplyScalar(1.55));
    (s0.uDrift.value.copy(J.rib),
      (s0.uSlide.value = J.slide),
      (s0.uWindK.value = At),
      (s0.uFull.value = tt ? 1 : 0),
      (s0.uLen.value = J0 ? 0.58 : 1.22 + (tt ? 0.25 : 0)),
      s0.uNoise.value.copy(J.noise),
      (s0.uHaze.value = ct * st),
      (s0.uCurt.value = H0 * Z0),
      (s0.uVeil.value = z0 * st),
      (s0.uOuter.value = tt ? 0.6 : 0),
      (s0.uBandOn.value = tt || J0 ? 0 : 1),
      (s0.uVeilOn.value = tt ? 1 : 0),
      (s0.uRibA.value = v[P0].alpha * T0 * (tt ? 1.25 : 1) * (b ? 0.32 : 1)),
      k0.uDrift.value.copy(J.wisp),
      k0.uDriftB.value.copy(J.bil),
      k0.uDriftG.value.copy(J.grain),
      (k0.uSpeed.value = N0),
      (k0.uWindK.value = At),
      (k0.uGust.value = ft),
      (k0.uFull.value = tt ? 1 : 0),
      (k0.uForm.value = Y.form),
      (k0.uWispA.value = h0 * T0 * (b ? 0.5 : 1)),
      (k0.uBillowA.value = p * Z0),
      (k0.uGrainA.value = et * T0),
      (k0.uCentre.value = 1),
      tt &&
        nt &&
        (u0.set(S.x * N0, 0, S.y * N0),
        q0.copy(u0).applyMatrix4(O0.extractRotation(nt.matrixWorldInverse)).multiplyScalar(1.2),
        k0.uNearVel.value.copy(q0),
        (J.near.x = l0(J.near.x + q0.x * G0, 4096)),
        (J.near.y = l0(J.near.y + q0.y * G0, 4096)),
        k0.uNear.value.copy(J.near)));
  }
  const K0 = {
    update: dt,
    setLevel: B,
    level: () => B0,
    gust(W = 8) {
      W > 0 && (a0 === null ? ($ = Math.max($, W)) : (g = Math.max(g, a0 + W)));
    },
    setTime: w0,
    getTime: () => T,
    meshes: [H.mesh, g0.mesh],
    state: () => ({ level: B0, tier: P0, time: T, gust: v0(x0), view: e, density: B0 === 'off' ? 0 : D }),
  };
  return ((H.mesh.userData.sandwind = K0), (B0 = a.includes(h) ? h : 'soft'), c(), A0(), K0);
}
export { we as C, Ln as a, Rn as b, Pn as c, In as d, Cn as e, Dn as f, zn as m, Wn as p, Fn as t };
