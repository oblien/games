import { arrival as r1 } from './arrival-iqX4wCR_.js';
import { i as k0, s as I, g as H, a as e0, b as x0, c as J, h as M1 } from './carve-CQ-KlVJI.js';
import { t as m1 } from './hostCloth-QyrJvwZi.js';
import { s as $1 } from './hostBody-BjIawV5Z.js';
import { k as Q0, l as g0, j as A1 } from './three.module-DmVVhVvg.js';
import { K as $0 } from './chibi-yW9gdNv3.js';
import { i as I1 } from './surface-CT07vKRX.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
import './cinderAssets-BjOfoaHH.js';
import './map-BTntZ7Ml.js';
import './changbaiLook-BCefswYW.js';
import './tianwangLight-6u5IUMdW.js';
const { sin: b0, cos: l1, abs: P1, PI: S0, max: W1 } = Math,
  y0 = 15657170,
  Y0 = 10796744,
  Z0 = 5467780,
  T1 = 1516853;
function B1(e) {
  const { p: s, joint: f, anchor: a, shape: d, tip: c } = e,
    l = s.spine,
    { panel: t, lod: i, wrap: o } = m1(e),
    n = (s.skull = f(l, [0, 0.097, 0.359]));
  (d(
    l,
    y0,
    [
      [0, 0.034, -0.493, 0.057, 0.041],
      [0, 0.012, -0.302, 0.116, 0.104],
      [0, 0, -0.041, 0.191, 0.162],
      [0, -0.005, 0.127, 0.167, 0.178],
      [0, 0.056, 0.283, 0.126, 0.147],
      [0, 0.111, 0.387, 0.089, 0.079],
    ],
    'fur',
    13,
  ),
    o(
      n,
      y0,
      'fur',
      i(7, 10, 19),
      [
        [0.137, -0.023, 0.018, 0.037],
        [0.104, -0.024, 0.096, 0.113],
        [0.035, 0.012, 0.117, 0.154],
        [-0.067, 0.014, 0.111, 0.133],
        [-0.116, -0.024, 0.077, 0.106],
        [-0.171, -0.063, 0.024, 0.032],
      ],
      null,
      { nap: i(0, 18, 253), length: 0.027 },
    ),
    d(
      n,
      15114544,
      [
        [0, 0.009, 0.109, 0.051, 0.051],
        [0, 0.009, 0.194, 0.043, 0.039],
        [0, 0.005, 0.269, 0.032, 0.044],
        [0, -0.018, 0.308, 0.024, 0.026],
        [0, -0.056, 0.303, 0],
      ],
      'bone',
      9,
    ),
    c(n, 11483678, [0, -0.026, 0.188], [0, -0.049, 0.291], 0.031, [0, -0.016, 0.008], 'bone'),
    e.level && c(n, k0, [0, -0.014, 0.119], [0, -0.027, 0.294], 0.046, [0, 0.002, 0.003], 'hide', 0.13),
    a('chest', l, [0, -0.094, 0.151]),
    (s.anchors.weaponTip = a('mouth', n, [0, -0.037, 0.303])));
  function r(u, x, h, g, b, v, w, j, k, y) {
    const M = Math.hypot(v, w);
    t(
      u,
      k,
      'fur',
      i(1, 1, 4),
      i(2, 3, 6),
      ($, W) => {
        const K = b0(S0 * W),
          s0 = j * ($ - 0.5) * (0.79 + 0.28 * K - 0.697 * W ** 5);
        return [
          x * (h + v * W + (s0 * w) / M + 0.039 * K),
          g + y * W + 0.038 * K + 0.196 * s0 + 0.013 * b0(S0 * $),
          b + w * W - (s0 * v) / M,
          0.592 + 0.496 * W + 0.261 * b0(S0 * $) + 0.173 * l1($ * 7),
        ];
      },
      { lined: !0, back: x < 0 },
    );
  }
  for (const u of I) {
    (e.oval(n, k0, [u * 0.089, 0.032, 0.107], [0.026, 0.026, 0.023]),
      e.level &&
        c(
          n,
          Z0,
          [u * 0.097, 0.042, 0.113],
          [u * 0.121, 0.021, -0.067],
          0.018,
          [u * 0.019, 0.012, 0],
          'fur',
          0.54,
          [0, 1, 0],
        ),
      e.level === 2 &&
        (e.oval(n, H, [u * 0.102, 0.036, 0.119], [0.012, 0.012, 0.014]),
        e.oval(n, k0, [u * 0.108, 0.036, 0.126], [0.009, 0.009, 0.011]),
        e.oval(n, e0, [u * 0.109, 0.04, 0.136], [0.004, 0.004, 0.003])));
    const x = f(l, [u * 0.093, 0.062, 0.077]),
      h = f(x, [u * 0.546, 0.091, 0.093]),
      g = [0, 0, 1];
    (d(
      x,
      Y0,
      [
        [0, 0.03, -0.089, 0.221, 0.104],
        [u * 0.268, 0.053, -0.076, 0.231, 0.084],
        [u * 0.451, 0.074, 0.029, 0.18, 0.059],
        [u * 0.566, 0.087, 0.091, 0.126, 0.042],
      ],
      'fur',
      9,
      g,
    ),
      d(
        h,
        Z0,
        [
          [0, 0, -0.017, 0.138, 0.048],
          [u * 0.273, -0.013, -0.034, 0.159, 0.039],
          [u * 0.56, -0.043, -0.162, 0.091, 0.027],
          [u * 0.721, -0.075, -0.292, 0.021, 0.011],
        ],
        'fur',
        8,
        g,
      ));
    const b = i(5, 6, 12),
      v = i(6, 7, 11);
    for (let j = 0; j < b; j++) {
      const k = j / (b - 1);
      (r(
        x,
        u,
        0.054 + 0.438 * k,
        0.048 + 0.047 * k,
        -0.152 + 0.144 * k,
        0.146 + 0.091 * k,
        -0.443 - 0.119 * k,
        0.184,
        j % 3 ? Y0 : y0,
        -0.056,
      ),
        e.level === 2 &&
          r(
            x,
            u,
            0.031 + 0.477 * k,
            0.091 + 0.048 * k,
            -0.086 + 0.099 * k,
            0.132,
            -0.383,
            0.087,
            j % 2 ? Y0 : 8690601,
            -0.047,
          ));
    }
    for (let j = 0; j < v; j++) {
      const k = j / (v - 1);
      (r(
        h,
        u,
        0.216 * k,
        0.016,
        -0.12 + 0.195 * k,
        0.079 + 0.607 * k,
        -0.577 + 0.128 * k,
        0.197,
        j < 2 ? Z0 : j % 3 ? T1 : k0,
        -0.147 + 0.069 * k,
      ),
        e.level === 2 &&
          r(
            h,
            u,
            0.193 * k,
            0.039,
            -0.04 + 0.121 * k,
            0.057 + 0.371 * k,
            -0.326,
            0.141,
            j % 2 ? Z0 : 7836584,
            -0.064,
          ));
    }
    c(
      h,
      e.elite ? H : y0,
      [u * 0.041, 0.043, 0.092],
      [u * 0.64, -0.022, -0.215],
      0.065,
      [0, 0.017, 0.049],
      'fur',
      0.256,
      g,
    );
    for (let j = 0; j < i(1, 2, 4); j++)
      r(h, u, 0.568 - 0.083 * j, -0.017 - 0.007 * j, -0.203 - 0.044 * j, 0.144, -0.136, 0.082, y0, -0.038);
    const w = f(l, [u * 0.072, -0.091, -0.147]);
    if (
      (d(
        w,
        11893576,
        [
          [0, 0, 0, 0.031],
          [0, -0.049, -0.137, 0.02],
          [u * 0.013, -0.055, -0.237, 0.012],
          [u * 0.024, -0.071, -0.319, 0.052, 0.011],
        ],
        'bone',
        6,
      ),
      e.level === 2)
    )
      for (let j = -1; j <= 1; j++)
        c(
          w,
          11363121,
          [u * 0.013, -0.055, -0.228],
          [u * 0.026 + j * 0.057, -0.075, -0.35],
          0.011,
          [0, 0.004, 0.001],
          'bone',
        );
    ((s.anchors[u < 0 ? 'handR' : 'handL'] = a(u < 0 ? 'wingR' : 'wingL', h, [u * 0.817, -0.077, -0.367])),
      e.animate(() => {
        const j = s.move,
          k = 5.94 * j.time,
          y = W1(0, j.swing);
        (x.rotation.set(0.084 * l1(k), u * 0.383 * y, u * (0.119 + 0.567 * b0(k) + 0.456 * y)),
          h.rotation.set(
            0.122 * b0(k - 0.52),
            u * (0.063 + 0.317 * y),
            u * (0.483 * b0(k - 0.981) - 0.174 - 0.33 * y),
          ),
          (w.rotation.x = -0.771 * y));
      }));
  }
  const p = f(l, [0, 0.036, -0.347]),
    m = i(2, 3, 5);
  for (let u = -m; u <= m; u++) {
    const x = P1(u / m);
    r(
      p,
      Math.sign(u) || 1,
      x * 0.06,
      0.009 * x,
      0,
      0.211 * x,
      -0.452 + 0.055 * x * x,
      0.163,
      u % 2 ? y0 : Y0,
      0.017 * x,
    );
  }
  return (
    e.animate(() => {
      p.rotation.set(0.123 * b0(s.move.time * 5.94 - 1.62) - 0.24 * s.move.swing, 0.123 * s.move.slash, 0);
    }),
    { y: 0, scale: 1.02, hz: 2.6, bounce: 0.071 }
  );
}
function L1() {
  const e = [],
    s = [],
    f = [],
    a = [];
  let d = 0,
    c = 0;
  function l(i, ...o) {
    const n = [...o.slice(1).reverse(), ...o],
      r = e.length / 3;
    for (const [m, [u, x, h, g = 0]] of n.entries()) {
      const b = u * (m < o.length - 1 ? -1 : 1);
      (e.push(b, i + g, x), f.push(h, h * 0.965, h * 0.952), s.push(0.5 + 0.5 * b, 0.5 + 0.5 * i));
    }
    const p = n.length - 1;
    if (d)
      for (let m = 0, u = 0; m < d || u < p;)
        (m + 1) * p <= (u + 1) * d ? a.push(c + m, r + u, c + ++m) : a.push(c + m, r + u, r + ++u);
    ((c = r), (d = p));
  }
  (l(1, [0, 0.58, 0.58], [0.868, 0.01, 0.36, -0.23]),
    l(0.31, [0, 0.806, 1.12], [0.412, 0.808, 1.19, 0.046], [0.81, 0.498, 0.71], [1, 0, 0.36]),
    l(0.147, [0, 0.835, 1.04], [0.397, 0.624, 0.018], [0.785, 0.533, 0.473, 0.028], [1, 0, 0.39]),
    l(-0.204, [0, 0.966, 1.34], [0.418, 0.743, 1.18, 0.146], [0.826, 0.562, 0.93, 0.077], [0.98, 0, 0.47]),
    l(-0.491, [0, 0.786, 0.182], [0.372, 0.716, 0.61], [0.88, 0.063, 0.389, 0.047]),
    l(-0.987, [0, 0.73, 0.897], [0.579, 0.29, 0.37, 0.121]));
  const t = new Q0();
  return (
    t.setAttribute('position', new g0(e, 3)),
    t.setAttribute('vcol', new g0(f, 3)),
    t.setAttribute('uv', new g0(s, 2)),
    t.setIndex(a),
    t.computeVertexNormals(),
    t
  );
}
const H1 = { warrior: 14195314, chief: 13142365, lady: 15910302, widow: 15053993, khan: 12481869 };
function U1(e, s, f, a) {
  const d = $0.part($0.geo('tide/portrait', L1), e.p.M.t(H1[f]), {
    pos: [0, -0.005, 0.022],
    scale: [a, 0.113, 0.123],
    outline: !1,
  });
  ($0.ptRaw(d, 'felt', [1, 1], 0), (d.userData.gloss = 0.24), s.add(d));
}
const C0 = new WeakMap();
function q1(e, s) {
  const { position: f, uv: a } = e.attributes,
    d = Math.round(1 / a.getX(1)),
    c = d + 1,
    l = f.count / c - 1;
  if (!Number.isInteger(l) || d < 5 || l < 2 || e.index.count !== 6 * d * l) return e;
  for (let r = 0; r < f.count; r += c)
    if (Math.hypot(f.getX(r) - f.getX(r + d), f.getY(r) - f.getY(r + d), f.getZ(r) - f.getZ(r + d)) > 0.001)
      return e;
  const t = l === 7 ? [0, 1, 2, 3, 5, 7] : l === 5 ? [0, 1, 2, 3, 5] : l === 4 ? [0, 1, 2, 4] : null;
  if (!t) return e;
  const i = s ? Math.max(5, d - 3) : Math.max(4, d - 2),
    o = new Q0(),
    n = [];
  for (const [r, p] of Object.entries(e.attributes)) {
    const m = [],
      u = p.itemSize;
    for (const x of t)
      for (let h = 0; h <= i; h++) {
        const g = (h * d) / i,
          b = Math.floor(g),
          v = Math.ceil(g),
          w = g - b,
          j = (x * c + b) * u,
          k = (x * c + v) * u;
        for (let y = 0; y < u; y++) m.push(p.array[j + y] * (1 - w) + p.array[k + y] * w);
      }
    o.setAttribute(r, new g0(m, u));
  }
  for (let r = 1; r < t.length; r++)
    for (let p = 1; p <= i; p++) {
      const m = r * (i + 1) + p;
      n.push(m - i - 2, m - 1, m - i - 1, m - i - 1, m - 1, m);
    }
  return (o.setIndex(n), o.normalizeNormals(), o);
}
function D1(e, s) {
  return {
    ...e,
    relief: (a, d, ...c) => e.relief(a, d === 'wolf' ? 'waves' : d === 'bull' ? 'dragon' : d, ...c),
    part: (a, d, c, l, ...t) => {
      e.level !== 2 && (C0.has(d) || C0.set(d, q1(d, e.level === 1)), (d = C0.get(d)));
      const i = e.part(a, d, c, l, ...t);
      if (
        (e.level && s.type === 'tideBlade' && (c === s.coat || c === s.dye) && (i.userData.gloss = 0.635),
        a.parent === e.body && a !== e.p.spine && (l === 'damask' || l === 'scale' || l === 'iron'))
      ) {
        const o = c === s.dye || l === 'scale' || (l === 'iron' && d.attributes.uv.getX(1) === 1);
        (o && (i.scale.x = 1.052), (i.scale.z = (s.length > 0.7 ? 1.241 : 1) * (o ? 1.111 : 1)));
      }
      return i;
    },
  };
}
const { PI: Q, cos: m0, sin: G, abs: K0, min: R1, max: F1 } = Math,
  e1 = 12044473,
  X0 = 2642526,
  A0 = 11368252,
  j0 = 13021319,
  X1 = 2367523;
function _1(e, s, f) {
  const a = s.lod(6, 10, 36),
    d = (c, l) => {
      const t = 3.91 * (c - 0.5),
        i = m0((e.level === 2 ? 18 : a) * Q * c),
        o = l * (0.264 + 0.019 * i);
      return [
        -0.132 - o * (0.316 + 0.762 * m0(t)),
        0.604 + 0.069 * G(Q * l) + 0.027 * i * l - (0.106 + 0.082 * K0(G(t))) * l * l,
        0.018 + o * 0.903 * G(t),
        0.403 + 0.614 * l + 0.396 * i * l,
      ];
    };
  if (
    (s.panel(f, e1, 'bone', a, s.lod(2, 3, 6), d, { lined: e.level === 2 }),
    !!e.level &&
      (s.panel(f, X0, 'hide', a, 1, (c, l) => {
        const t = d(c, 0.91 + 0.17 * l);
        return ((t[1] -= 0.013), t);
      }),
      e.level === 2))
  ) {
    for (const c of [0.764, 0.923])
      s.panel(f, H, 'iron', a, 1, (l, t) => {
        const i = d(l, c + 0.044 * t);
        return ((i[1] += 0.006), i);
      });
    for (let c = 0; c <= 9; c++)
      e.shape(
        f,
        c % 3 ? e0 : H,
        [0.131, 0.41, 0.76, 1.002].map((l) => {
          const [t, i, o] = d(c / 9, l);
          return [t, i + 0.002, o, 0.003 + 0.006 * l];
        }),
        'bone',
        5,
      );
  }
}
function u1(e, s, f, a, d) {
  const [c, l, t] = f;
  e.shape(
    s,
    d,
    [
      [c, l + a, t, 0.003],
      [c, l, t, a],
      [c, l - a, t, 0.003],
    ],
    'bone',
    5,
  );
}
function c1(e, s, f, a, d) {
  const c = s.lod(1, 2, d ? 5 : 4),
    l = d ? -1 : 1;
  for (const t of [-1, 1])
    for (let i = 1 - c; i < c; i++) {
      const o = F1(0, -i / c),
        n = R1(1, 1 - i / c),
        r = (m, u) => {
          const x = o + (n - o) * m,
            h = x + i / c,
            g = a((t > 0 ? h : 1 - h) + u, x);
          return ((g[2] += l * (e.level === 2 ? (t > 0 ? 0.014 : 0.022) : 0.029)), g);
        },
        p = t > 0 ? j0 : 10322260;
      if (e.level === 2) {
        const m = 2 * (c - K0(i));
        e.shape(
          f,
          p,
          Array.from({ length: m + 1 }, (u, x) => [
            ...r(x / m, 0).slice(0, 3),
            0.006,
            0.006,
            x % 2 ? 0.91 : 1.22,
          ]),
          'hemp',
          4,
          [0, 0, 1],
        );
      } else
        s.panel(f, p, 'bone', 1, (d ? 2 : 1) * (c - K0(i)), (m, u) => r(u, (m - 0.5) * 0.065), { back: d });
    }
  if (e.level === 2) {
    for (let t = 1; t < c * 2; t++)
      for (let i = 2 - (t % 2); i < c * 2; i += 2) {
        const o = a(i / (c * 2), t / (c * 2));
        ((o[2] += 0.019 * l), u1(e, f, o, 0.009, (i + t) % 4 ? A0 : e1));
      }
    for (const t of [0, 1])
      e.shape(
        f,
        A0,
        Array.from({ length: 11 }, (i, o) => {
          const [n, r, p] = a(t, o / 10);
          return [n, r, p + 0.018 * l, 0.009];
        }),
        'hemp',
        5,
      );
  }
}
function E1(e, s, f) {
  const { spine: a, move: d } = e.p;
  _1(e, s, a);
  const c = e.joint(a, [0.039, 0.601, -0.084]),
    l = (o, n) => {
      const r = (e.level === 2 ? 0.014 : 0.004) * m0(4 * Q * o + n * 1.723);
      return [
        0.284 * o + (0.362 * o - 0.205) * n + 0.048 * G(Q * n),
        0.046 * G(Q * o) - n * (0.732 - 0.204 * o + 0.036 * m0(3 * Q * o)),
        -0.049 + 0.024 * o - 0.441 * n + r,
        1 + r * 16 + 0.24 * G(7 * n),
      ];
    };
  if (
    (s.panel(
      c,
      X0,
      'hide',
      s.lod(2, 3, 16),
      s.lod(2, 3, 9),
      (o, n) => l(o, n * (e.level === 2 ? 0.846 : 1)),
      { back: !0, lined: e.level > 0 },
    ),
    c1(e, s, c, l, !0),
    e.animate(() => {
      c.rotation.x = 0.246 * d.run + 0.071 * G(d.time * 3.1);
    }),
    !e.level)
  )
    return;
  const t = (o, n) => [
    0.089 + 0.259 * o - 0.104 * n - 0.021 * G(Q * n),
    0.588 + 0.055 * G(Q * o) - n * (0.312 - 0.084 * o + 0.053 * G(Q * o)),
    0.098 + 0.094 * G(1.63 * n) + 0.028 * (1 - o) - 0.042 * o,
    0.88 + 0.193 * m0(12 * o + n),
  ];
  if ((s.panel(a, f.coat, 'hide', s.lod(2, 3, 10), s.lod(1, 2, 5), t), c1(e, s, a, t, !1), e.level !== 2))
    return;
  const i = (o, n) => {
    const [r, p, m] = t(o, 0),
      [u, x, h] = l(o, 0),
      g = 0.039 * G(Q * n);
    return [
      r + (0.039 + u - r) * n,
      p + (0.601 + x - p) * n + g,
      m + (-0.084 + h - m) * n,
      0.86 + 0.195 * G(18 * o + n),
    ];
  };
  s.panel(a, f.dye, 'hide', 10, 4, i, { lined: !0 });
  for (let o = 0; o < 5; o++)
    e.shape(
      a,
      o % 2 ? A0 : j0,
      Array.from({ length: 7 }, (n, r) => {
        const [p, m, u] = i(o / 4, r / 6);
        return [p, m + 0.011, u, 0.009];
      }),
      'hemp',
      5,
    );
  for (const [o, n, r] of [
    [a, t, 1],
    [c, l, -1],
  ]) {
    const p = Array.from({ length: 21 }, (m, u) => {
      const [x, h, g] = n(u / 20, 1);
      return [x, h, g + r * 0.021, 0.012];
    });
    e.shape(o, j0, p, 'hemp', 6);
    for (let m = 0; m < 6; m++) u1(e, o, p[4 * m], 0.029, m % 2 ? X0 : A0);
  }
  for (let o = 0; o < 2; o++) {
    const n = Array.from({ length: 21 }, (r, p) => {
      const m = (p * Q) / 10;
      return [
        0.179 + 0.022 * o + (0.067 - 0.011 * o) * G(m),
        -0.01 + (0.127 - 0.021 * o) * m0(m),
        0.258 + 0.016 * o - 0.079 * m0(m) - 0.013 * G(m),
        0.012,
      ];
    });
    e.shape(a, o ? j0 : A0, n, 'hemp', 6, [0, 0, 1]);
  }
  (e.shape(
    a,
    j0,
    [
      [0.166, 0.074, 0.151, 0.017],
      [0.18, 0.113, 0.199, 0.021],
      [0.181, 0.069, 0.232, 0.019],
      [0.181, 0.045, 0.198, 0.019],
    ],
    'hemp',
    6,
  ),
    e.relief(a, 'waves', [-0.128, 0.478, 0.141], [0.053, 0.053, 0.022], [0, -0.35, 0.06], !0));
}
function Y1(e, s, f, a) {
  const d = f.parent.parent;
  for (let l = 0; l < 3; l++) {
    const t = 0.096 - 0.007 * l;
    s.band(
      d,
      l === 1 ? X0 : j0,
      l === 1 ? 'hide' : 'hemp',
      14,
      -0.113 - l * 0.036,
      0.002,
      t,
      t,
      l === 1 ? 0.064 : 0.019,
      a * (l === 1 ? 0.021 : -0.023),
    );
  }
  const c = Array.from({ length: 25 }, (l, t) => {
    const i = t / 24,
      o = Q * 4 * i,
      n = 0.096 - 0.016 * i;
    return [n * G(o), -0.092 - 0.119 * i, 0.003 + n * m0(o), 0.009];
  });
  (e.shape(d, A0, c, 'hemp', 5), s.bead(d, e1, [a * 0.033, -0.148, 0.087], [0.021, 0.026, 0.015], 'bone'));
}
function Z1(e, s, f) {
  e.tube(f, X1, [0, -0.183, 0], [0, 0.129, 0], 0.023, 0.028, 'hide');
  const a = [0, 0.991, -0.216],
    d = [
      [0, 0.129, 0, 0.02, 0.043],
      [0, 0.416, 0.049, 0.017, 0.065],
      [0, 0.677, 0.015, 0.021, 0.088],
      [0, 0.846, -0.064, 0.02, 0.098],
      [...a, 0],
    ],
    c = [
      [0, 0.13, -0.075, 0.016],
      [0, 0.119, 0.068, 0.058],
      [0, 0.019, 0.142, 0.033],
      [0, -0.138, 0.111, 0.022],
      [0, -0.179, 0, 0.027],
    ];
  if (
    (e.level
      ? e.level === 2 &&
        (d.splice(3, 0, [0, 0.761, -0.013, 0.022, 0.096]),
        c.splice(2, 0, [0, 0.087, 0.122, 0.047]),
        c.splice(4, 0, [0, -0.076, 0.14, 0.026]),
        c.splice(6, 0, [0, -0.17, 0.067, 0.023]))
      : (d.splice(1, 1), c.splice(1, 3, [0, 0.079, 0.154, 0.055])),
    e.shape(f, 8039858, d, 'iron', s.lod(6, 6, 12)),
    e.shape(f, 12156223, c, 'iron', s.lod(6, 6, 8)),
    e.level === 2)
  ) {
    (s.band(f, H, 'iron', 14, 0.119, 0, 0.069, 0.123, 0.032),
      s.bead(f, H, [0, -0.178, 0], [0.043, 0.043, 0.045], 'iron'));
    for (const l of [-1, 1])
      (e.shape(
        f,
        e0,
        d.map(([t, i, o, n, r = n]) => [l * n * 0.56, i, o + 0.81 * r, 0.012]),
        'iron',
        5,
      ),
        e.shape(
          f,
          X0,
          d.map(([t, i, o, n, r = n]) => [l * n * 1.06, i, o - 0.23 * r, 0.009]),
          'scale',
          5,
        ));
  }
  e.anchor('weaponTip', f, a);
}
const { sin: P, cos: U, PI: c0, abs: N1 } = Math,
  o1 = 12883300,
  B0 = 15126442,
  _0 = 2169632,
  t1 = 10574902,
  x1 = {
    tideBlade: [0.213, 1516862, 2380130, 'warrior', 0.417, 1.071, 2.25, 0.071],
    tideHarpoon: [0.202, 1390168, 2328225, 'chief', 0.493, 1.064, 2.1, 0.055],
    tideRunner: [0.189, 4728867, 15236633, 'lady', 0.252, 0.982, 3.32, 0.186],
    tideDiver: [0.204, 1587268, 3250306, 'widow', 0.303, 1.008, 2.76, 0.19],
    tideBruiser: [0.267, 4989983, 12538919, 'khan', 0.429, 1.211, 1.86, 0.136],
    tideAnchor: [0.278, 1846604, 3827614, 'chief', 0.586, 1.274, 1.7, 0.083],
    tidePowder: [0.192, 4601896, 11832141, 'warrior', 0.313, 0.981, 3, 0.215],
    tideWitch: [0.196, 4530494, 10959218, 'widow', 0.763, 1.107, 1.97, 0.039],
  },
  h1 = new Set(Object.keys(x1));
function V1(e, s) {
  const [f, a, d, c, l, t, i, o] = x1[s],
    n = f > 0.24,
    r = n || s === 'tideDiver',
    p = {
      type: s,
      w: f,
      coat: a,
      dye: d,
      face: c,
      length: l,
      scale: t,
      hz: i,
      lean: o,
      heavy: n,
      y: 0.94,
      z: f * 0.676,
      lead: s === 'tideBruiser' ? -0.411 : s === 'tideWitch' ? 0.22 : -0.24,
      scout: !r || e.level < 2,
      shoulder: e.level === 2 && r ? 'plate' : s === 'tideWitch' ? 'stole' : 'bare',
      plate: e.elite ? H : n ? 4933191 : 3490123,
    };
  return $1(D1(e, p), p, i2, c2);
}
function E0(e, s, f, a, d) {
  const c = s.lod(3, 6, 28),
    l = e.level === 2 ? 3 : 1;
  for (let t = 0; t < l; t++) {
    const i = [];
    for (let o = 0; o <= c; o++) {
      const n = o / c,
        [r, p, m] = a(n),
        u = n * 9 * c0 + (2 * c0 * t) / 3,
        x = l === 1 ? 0 : d * 0.47;
      i.push([r + x * U(u), p + x * P(u), m + x * P(u), d * (l === 1 ? 1 : 0.606)]);
    }
    e.shape(f, [o1, 9924675, 13413247][t], i, 'hemp', 6);
  }
}
function G1(e, s, f, a, d, c) {
  const { panel: l, lod: t } = s,
    i = t(6, 10, 36),
    o = (n, r) => {
      const p = (n - 0.5) * 3.94,
        m = U(18 * c0 * n),
        u = r * (0.194 + 0.049 * U(p) + m * 0.011);
      return [
        a * (d * 0.684 + u * (0.809 * U(p) + 0.281)),
        0.62 + 0.103 * r - 0.198 * r * r + 0.019 * m * r - 0.067 * N1(P(p)),
        -0.024 + u * P(p) * 1.08,
        0.49 + 0.61 * r + 0.224 * m,
      ];
    };
  if (
    (l(f, c, 'scale', i, t(2, 3, 8), o, { back: a > 0, lined: e.level === 2 }),
    e.level &&
      l(
        f,
        H,
        'iron',
        i,
        1,
        (n, r) => {
          const p = o(n, 0.923 + r * 0.108);
          return ((p[1] += 0.004), p);
        },
        { back: a > 0 },
      ),
    e.level === 2)
  )
    for (let n = 0; n < 10; n++) {
      const r = n / 9,
        p = [0.05, 0.34, 0.681, 1.04].map((m) => {
          const [u, x, h] = o(r, m);
          return [u, x + 0.004, h, 0.006 + 0.004 * m];
        });
      e.shape(f, n % 2 ? e0 : H, p, 'bone', 6);
    }
}
function O1(e, s, f, a) {
  const { type: d, face: c } = f,
    l = f.heavy ? 0.094 : 0.087,
    t = d === 'tideWitch' ? 13424081 : _0;
  if (
    (s.wrap(a, t, 'fur', s.lod(6, 9, 18), [
      [0.131, -0.02, 0.036, 0.04],
      [0.087, -0.016, l * 1.045, 0.112],
      [-0.021, -0.047, l * 1.09, 0.087],
      [-0.128, -0.058, 0.076, 0.073],
      [-0.156, -0.078, 0.034, 0.033],
    ]),
    e.level ? e.face(a, c, [0, -0.005, 0.022], [l, 0.113, 0.123], null, e.level < 2) : U1(e, a, c, l),
    e.level === 2)
  )
    for (const i of I) {
      (e.oval(a, 9917496, [i * l, -0.011, 0.009], [0.015, 0.029, 0.018], 'skin'),
        e.ring(a, H, [i * l, -0.051, 0.006], 0.022, 0.004, [0, i * 0.86, 0]));
      for (let o = 0; o < 7; o++) {
        const n = i * (0.081 + 0.003 * o),
          r = 0.041 - 0.009 * o;
        e.tip(
          a,
          o % 3 ? t : 5584183,
          [i * 0.052, 0.081, r],
          [n, -0.157 + 0.046 * P(5 * o), r - 0.037],
          0.013,
          [i * 0.026, 0.017, 0.013],
        );
      }
    }
}
function S1(e, s, f, a, d) {
  const c = a.type === 'tideBlade',
    l = c ? 13447201 : a.dye,
    t = s.lod(7, 11, 24),
    i = (n, r, p) => {
      ((n[1] += 0.027 * P(r + 0.69 * p) - 0.031 * (1 - U(r)) + 0.006 * U(9 * r)),
        (n[2] += 0.008 * P(16 * r + p)));
    };
  (s.wrap(
    f,
    l,
    'plum',
    t,
    [
      [0.149, -0.06, 0.036, 0.049],
      [0.107, -0.015, 0.102, 0.115],
      [0.066, 0.001, 0.117, 0.123],
      [0.037, 0.004, 0.105, 0.119, 0.61],
    ],
    i,
  ),
    e.level &&
      (!c || e.level === 2) &&
      s.wrap(
        f,
        d ? H : 7676702,
        'damask',
        t,
        [
          [0.077, 0, 0.122, 0.127],
          [0.055, 0.004, 0.119, 0.126],
        ],
        i,
      ));
  const o = e.joint(f, [0.063, 0.076, -0.094]);
  (s.ribbon(o, l, [0, 0, 0], [0.216, -0.231, d ? -1.01 : -0.701], d ? 0.089 : 0.128, 0.083),
    (e.level || d) &&
      s.ribbon(o, d ? 16759100 : 9707556, [0, 0, 0], [-0.197, -0.369, d ? -0.831 : -0.456], 0.074, 0.126),
    e.level === 2 &&
      (e.oval(o, l, [0, 0, 0], [0.058, 0.044, 0.064], 'damask'),
      e.relief(f, 'waves', [-0.063, 0.076, 0.112], [0.03, 0.032, 0.014], [0, -0.47, 0], !0)),
    e.animate(() => {
      const n = e.p.move;
      o.rotation.set(
        0.311 * n.run + 0.083 * P(n.time * 4.13),
        0.133 * P(n.time * 3.7) - 0.26 * n.slash,
        0.11 * P(n.time * 3),
      );
    }));
}
function C1(e, s, f, a) {
  const { type: d, dye: c } = f,
    l = d === 'tideBlade' ? -0.091 : -0.117;
  s.wrap(
    a,
    e.elite ? H : c,
    'cloud',
    s.lod(6, 10, 21),
    [
      [l, 0.026, 0.096, 0.112],
      [-0.128, 0.019, 0.128, 0.138, 0.48],
      [-0.163, 0.019, 0.147, 0.144, 1.16],
      [-0.219, 0.021, 0.131, 0.145, 0.46],
    ],
    (t, i, o) => {
      ((t[3] *= 0.793 + 0.189 * P(6 * i + o * 9)),
        (t[1] += 0.031 * P(i + 5 * o) - 0.061 * o * Math.max(0, U(i))),
        (t[2] += 0.014 * o * U(6 * i)));
    },
  );
}
function K1(e, s, f, a) {
  const d = s.lod(9, 14, 42),
    c = (t, i) => {
      const o = (t - 0.5) * 2 * c0,
        n = 0.021 + i * (0.293 + 0.015 * P(o * 5 + 0.7)),
        r = 0.009 * U(o * 21) * i;
      return [
        n * P(o),
        0.236 - 0.172 * i + 0.055 * U(o) * i + 0.027 * P(o * 2) * i + r,
        n * U(o) - 0.026,
        0.57 + 0.56 * i + 0.161 * U(o * 21),
      ];
    };
  if (
    (s.panel(a, o1, 'hemp', d, s.lod(1, 2, 6), c, { closed: !0, lined: !0 }),
    s.panel(
      a,
      e.elite ? H : f.dye,
      'hide',
      d,
      1,
      (t, i) => {
        const o = c(t, 0.816 + i * 0.196);
        return ((o[1] += 0.011), o);
      },
      { closed: !0 },
    ),
    e.level === 2)
  ) {
    for (let t = 0; t < 21; t++)
      e.tube(a, 9989186, c(t / 21, 0.062).slice(0, 3), c(t / 21, 1.024).slice(0, 3), 0.006, 0.004, 'hemp');
    for (const t of [0.24, 0.67, 0.97])
      s.panel(a, B0, 'hemp', d, 1, (i, o) => {
        const n = c(i, t + o * 0.024);
        return ((n[1] += 0.016), n);
      });
    for (const t of I) e.tube(a, J, [t * 0.167, 0.092, -0.016], [t * 0.05, -0.164, 0.12], 0.006);
  }
  const l = e.p.spine;
  for (let t = 0; t < s.lod(2, 3, 4); t++) {
    const i = 0.194 + 0.077 * t,
      o = 0.911 + 0.079 * P(4 * t);
    (e.tube(l, 7685674, [-0.109, 0.111, -0.167], [i, o, -0.238], 0.014, 0.018, 'hide'),
      e.tip(
        l,
        x0,
        [i - 0.033, o - 0.083, -0.234],
        [i + 0.059, o + 0.143, -0.249],
        0.048,
        [0, 0.02, 0],
        'iron',
      ));
  }
  e.level && E0(e, s, l, (t) => [0.19 - 0.182 * t, 0.642 - 0.135 * t, -0.237], 0.029);
}
function G0(e, s, f, a, d) {
  if (e.level === 2)
    for (let c = 0; c < 9; c++) {
      const l = 0.014 + 0.009 * P(3.17 * c),
        t = f + 0.045 * U(2.31 * c),
        i = a + 0.045 * P(4.9 * c);
      e.shape(
        s,
        c % 2 ? 11704697 : B0,
        [
          [t, i, d - 0.02, l * 1.34],
          [t, i, d + 0.006, l],
          [t, i, d + 0.01, l * 0.64],
          [t, i, d + 0.004, 0.001, 0.001, 0.11],
        ],
        'bone',
        7,
      );
    }
}
function b1(e, s, f, a, d, c) {
  const [l, t, i] = d;
  for (let o = 0; o < s.lod(1, 2, 5); o++) {
    const n = a * (0.126 + 0.043 * o),
      r = 0.32 - 0.05 * o,
      p = -0.168 + 0.024 * o;
    (e.shape(
      f,
      o % 2 ? 11876641 : c,
      [
        [l, t, i, 0.041],
        [l + n * 0.72, t + r * 0.28, i - 0.036, 0.029],
        [l + n * 0.761, t + r * 0.756, i + p * 0.61, 0.024],
        [l + n, t + r, i + p, 0.007],
      ],
      'bone',
      7,
    ),
      e.tip(
        f,
        o % 2 ? 16758161 : c,
        [l + n * 0.744, t + r * 0.418, i + p * 0.31],
        [l + n * 1.21, t + r * 0.827, i + p * 0.716],
        0.017,
        [a * 0.014, -0.024, 0],
        'bone',
        0.92,
      ),
      e.level === 2 &&
        (e.tip(
          f,
          c,
          [l + n * 0.769, t + r * 0.71, i + p * 0.56],
          [l + n * 0.41, t + r * 1.06, i + p - 0.013],
          0.019,
          [0, -0.006, 0.027],
          'bone',
        ),
        e.oval(f, e0, [l + n, t + r, i + p], [0.009, 0.012, 0.009], 'bone')));
  }
}
function J1(e, s, f) {
  const a = e.p.spine,
    d = s.lod(7, 10, 21);
  if (
    (s.wrap(
      f,
      e.elite ? H : t1,
      'iron',
      d,
      [
        [0.185, -0.032, 0.021],
        [0.148, -0.028, 0.109, 0.123],
        [0.077, -0.043, 0.143, 0.157],
        [0.044, -0.039, 0.145, 0.173, 0.611],
      ],
      (c, l) => {
        c[1] -= 0.047 * (1 - U(l));
      },
    ),
    s.wrap(f, 3490111, 'scale', d, [
      [-0.034, 0.061, 0.087, 0.102],
      [-0.112, 0.061, 0.129, 0.127],
      [-0.153, 0.039, 0.151, 0.159],
      [-0.198, 0.023, 0.136, 0.141],
    ]),
    s.band(f, H, 'iron', d, -0.126, 0.045, 0.154, 0.166, 0.026),
    e.level)
  )
    for (let c = -1; c <= 1; c++)
      e.tube(
        f,
        J,
        [0.041 * c, -0.037, 0.163 - 0.011 * c * c],
        [0.051 * c, -0.141, 0.21 - 0.012 * c * c],
        0.011,
      );
  for (const c of I) {
    const l = c * 0.101;
    if (
      (s.wrap(a, 2720888, 'scale', s.lod(5, 7, 14), [
        [0.681, -0.203, 0.018, 0.021, 1, l],
        [0.608, -0.214, 0.089, 0.092, 1, l],
        [0.122, -0.221, 0.091, 0.093, 1, l],
        [0.069, -0.218, 0.034, 0.04, 0.46, l],
      ]),
      e.shape(
        a,
        11237182,
        [
          [l, 0.582, -0.231, 0.034],
          [c * 0.191, 0.771, -0.207, 0.026],
          [c * 0.171, 0.788, 0.049, 0.027],
          [c * 0.109, 0.699, 0.118, 0.031],
        ],
        'hide',
        7,
      ),
      e.level === 2)
    ) {
      for (const t of [0.167, 0.502]) e.ring(a, H, [l, t, -0.219], 0.094, 0.013);
      (e.oval(f, 4151378, [c * 0.113, -0.013, 0.007], [0.054, 0.096, 0.097], 'scale'),
        e.relief(f, 'waves', [c * 0.166, -0.011, 0.014], [0.067, 0.067, 0.027], [0, c * 1.51, 0], !0),
        G0(e, f, c * 0.102, 0.084, 0.072));
    }
  }
}
function Q1(e, s, f) {
  const { p: a } = e,
    d = e.joint(a.spine, [0, 0.347, -0.327]),
    c = s.lod(6, 9, 22);
  s.wrap(
    d,
    10103324,
    'hide',
    c,
    [
      [0.351, 0, 0.013],
      [0.347, 0, 0.176],
      [0.091, 0, 0.231],
      [-0.091, 0, 0.231],
      [-0.297, 0, 0.192],
      [-0.306, 0, 0.049],
    ],
    (l, t) => {
      l[3] = 0.79 + 0.268 * P(9 * t);
    },
  );
  for (const l of [0.27, -0.21]) s.band(d, J, 'iron', c, l, 0, 0.227, 0.227, 0.053);
  if (
    (e.level && s.band(d, k0, 'scale', c, 0.024, 0, 0.24, 0.24, 0.065),
    e.shape(
      d,
      6506034,
      [
        [0, 0.332, 0, 0.034],
        [0.08, 0.476, 0.024, 0.018],
        [0.144, 0.476, -0.018, 0.013],
      ],
      'hemp',
      7,
    ),
    e.tip(
      d,
      [3.2, 0.69, 0.062],
      [0.144, 0.456, -0.018],
      [0.204, 0.631, -0.038],
      0.046,
      [0, 0.014, 0],
      'plum',
      0.88,
    ),
    (a.anchors.weaponTip = e.anchor('fuse', d, [0.161, 0.527, -0.018])),
    e.level === 2)
  ) {
    e.relief(d, 'sun', [0, 0.079, -0.23], [0.111, 0.119, 0.031], [0, c0, 0], !0);
    for (let l = 0; l < 12; l++) {
      const t = (l * c0) / 6,
        i = P(t),
        o = U(t);
      e.shape(
        d,
        6829098,
        [
          [i * 0.187, 0.348, o * 0.187, 0.008],
          [i * 0.237, 0.057, o * 0.237, 0.009],
          [i * 0.201, -0.278, o * 0.201, 0.008],
        ],
        'bone',
        6,
      );
    }
    for (const l of I) e.oval(f, J, [l * 0.093, 0.04, 0.019], [0.025, 0.027, 0.026], 'iron');
  }
  e.animate(() => {
    d.rotation.z = 0.132 * a.move.run * P(a.move.phase) - 0.186;
  });
}
function e2(e, s, f, a) {
  const d = e.p.spine,
    { w: c, type: l } = f,
    t = l === 'tideAnchor',
    i = s.lod(6, 10, 22);
  if (
    (s.wrap(
      a,
      t ? 4218505 : 9776928,
      t ? 'scale' : 'damask',
      i,
      [
        [0.188, -0.073, 0.019],
        [0.111, -0.042, 0.126, 0.136],
        [0.061, -0.009, 0.132, 0.139],
        [0.034, 0.006, 0.117, 0.128, 0.48],
      ],
      (o, n) => {
        o[1] -= 0.046 * (1 - U(n));
      },
    ),
    e.level === 2)
  ) {
    e.relief(a, t ? 'waves' : 'sun', [0, 0.091, 0.124], [0.043, 0.047, 0.021], [-0.19, 0, 0], !0);
    for (const o of I)
      e.shape(
        a,
        J,
        [
          [0, 0.063, 0.119, 0.011],
          [o * 0.094, 0.054, 0.091, 0.013],
          [o * 0.123, 0.049, -0.039, 0.013],
          [o * 0.059, 0.059, -0.149, 0.008],
        ],
        'iron',
        7,
        [0, 1, 0],
      );
  }
  for (const o of I)
    if (
      (G1(e, s, d, o, c, t ? 7707061 : 10308919),
      t
        ? (e.shape(
            a,
            B0,
            [
              [o * 0.086, 0.069, -0.016, 0.039],
              [o * 0.19, 0.139, -0.079, 0.048],
              [o * 0.216, 0.199, -0.126, 0.031],
              [o * 0.149, 0.306, -0.203, 0],
            ],
            'bone',
            8,
          ),
          e.tip(
            a,
            J,
            [o * 0.117, 0.065, 0.039],
            [o * 0.085, -0.143, 0.081],
            0.052,
            [o * 0.014, 0, 0],
            'scale',
            0.434,
            [0, 0, 1],
          ))
        : b1(e, s, d, o, [o * c, 0.562, -0.063], 15230774),
      G0(e, d, o * c, 0.524, 0.164),
      e.level === 2)
    )
      for (let n = 0; n < 7; n++)
        e.tip(
          a,
          n % 3 ? _0 : 5585208,
          [o * 0.076, -0.063, 0.078],
          [o * 0.026 * U(n), -0.241 + 0.036 * U(n * 4), 0.199],
          0.024,
          [o * 0.017, -0.024, 0.057],
        );
  if (t) {
    if (e.level === 2)
      for (let o = 0; o < 11; o++) {
        const n = o / 10;
        e.ring(
          d,
          o % 2 ? 12160083 : J,
          [0.218 - 0.448 * n, 0.568 - 0.479 * n, 0.118 + 0.159 * P(n * 2.71)],
          0.047,
          0.012,
          [0, o % 2 ? 1.16 : 0.41, -0.74],
          [0.77, 1.32, 1],
        );
      }
    for (const o of I)
      s.ribbon(d, f.dye, [o * 0.136, 0.517, -0.143], [o * 0.243, -0.293, -0.614], 0.164, 0.131);
  }
}
function o2(e, s, f, a) {
  const d = e.p.spine;
  s.wrap(
    f,
    J,
    'iron',
    s.lod(7, 10, 19),
    [
      [0.128, -0.018, 0.091, 0.099],
      [0.078, -0.011, 0.114, 0.117],
      [0.047, 0, 0.106, 0.114, 0.44],
    ],
    (l, t) => {
      l[1] += 0.023 * U(5 * t);
    },
  );
  const c = e.joint(f, [0, 0.083, -0.102]);
  for (const l of I) {
    b1(e, s, f, l, [l * 0.059, 0.087, -0.019], 13339007);
    for (let t = 0; t < s.lod(2, 3, 9); t++) {
      const i = l * (0.063 + 0.018 * t);
      e.shape(
        c,
        t % 2 ? 11057343 : 14736341,
        [
          [l * 0.037, 0, 0, 0.049],
          [i, -0.201, -0.083, 0.056],
          [i * 1.57, -0.471, -0.221, 0.043],
          [l * (0.34 + 0.066 * U(t * 3)), -0.791 + 0.179 * U(t * 5), -0.461, 0],
        ],
        'fur',
        7,
      );
    }
    if (
      (s.ribbon(d, a.dye, [l * 0.207, 0.594, 0.019], [l * 0.564, -0.51, -0.769], 0.104, 0.24), e.level === 2)
    )
      for (let t = 0; t < 5; t++) {
        const i = l * (0.119 + 0.016 * t);
        (e.tube(f, J, [i, 0.129, 0], [i, -0.129 - 0.025 * t, 0], 0.003),
          e.oval(f, e0, [i, -0.129 - 0.025 * t, 0], [0.012, 0.024, 0.012], 'bone'));
      }
  }
  e.animate(() => {
    c.rotation.set(0.354 * e.p.move.run + 0.071 * P(e.p.move.time * 2.6), 0.152 * P(e.p.move.time * 2.1), 0);
  });
}
function t2(e, s) {
  const f = e.joint(e.p.spine, [0, 0.648, -0.018]),
    a = (d, c) => {
      const l = 0.52 + d * 5.243,
        t = 0.042 * U(37 * l + 1.1 * c) + 0.014 * P(21 * l),
        i = 0.121 + 0.291 * c + 0.069 * P(c0 * c) + 0.009 * P(32 * l);
      return [
        i * P(l),
        0.043 - 0.097 * c - c * c * (0.187 + 0.073 * U(l) + t),
        -0.017 + (i + 0.174 * c * c) * U(l),
        0.68 + 3.42 * t + 0.248 * c - 0.49 * c ** 4,
      ];
    };
  if (
    (s.panel(f, o1, 'hemp', s.lod(9, 15, 54), s.lod(2, 2, 6), a, {
      lined: e.level === 2,
      nap: s.lod(0, 0, 373),
      length: 0.092,
    }),
    e.level === 2)
  ) {
    for (let d = 0; d < 48; d++) {
      const c = (d + 0.5) / 48;
      e.tip(
        f,
        d % 3 ? 12949866 : 7491637,
        a(c, 0.359).slice(0, 3),
        a(c, 1 + 0.091 * P(d * 4.63)).slice(0, 3),
        0.017,
        [0, 0.018, 0],
        'hemp',
      );
    }
    E0(e, s, f, (d) => a(d, 0.446), 0.012);
  }
  e.animate(() => {
    f.rotation.set(0.148 * e.p.move.run, 0.054 * P(e.p.move.time * 2.4), 0);
  });
}
function n2(e, s, f) {
  const { w: a, z: d, dye: c, heavy: l, type: t } = f,
    i = e.p.spine,
    o = (r) => {
      const p = (0.15 + r * 0.721) * c0;
      return [a * 0.743 * U(p), 0.532 - 0.209 * P(p) - 0.048 * r, 0.101 + d * 0.581 * P(p)];
    };
  E0(e, s, i, o, 0.007);
  for (let r = 0; r <= 13; r++) {
    const p = r / 13,
      [m, u, x] = o(p),
      h = r % 3 ? 0.009 : 0.015;
    e.oval(i, r % 3 ? e0 : 3705992, [m, u, x + 0.006], [h, h * 1.06, h], 'bone');
  }
  const n = e.joint(i, [a * 0.829, 0.083, d * 0.834]);
  t !== 'tideWitch' &&
    (s.wrap(n, 4861476, 'hide', 12, [
      [0.012, 0, 0.04, 0.041],
      [-0.044, 0, 0.08, 0.054],
      [-0.152, 0, 0.076, 0.053],
      [-0.176, 0, 0.054, 0.037],
      [-0.191, 0, 0],
    ]),
    s.band(n, c, 'plum', 12, -0.081, 0, 0.086, 0.059, 0.019),
    e.relief(n, 'waves', [0, -0.069, 0.048], [0.039, 0.049, 0.019], null, !0));
  for (let r = 0; r < 3; r++) {
    const p = 0.013 * r - 0.09;
    e.ring(n, r === 1 ? e0 : H, [p, -0.033 * r - 0.008, 0.036], 0.025, 0.006, [0, 1.08 * r, 0]);
  }
  if (
    (s.ribbon(n, c, [0, -0.05, -0.018], [0.187, -0.443, -0.367], 0.097, 0.029),
    e.animate(() => {
      n.rotation.x = 0.23 * e.p.move.run * (P(e.p.move.phase) + 1);
    }),
    !(l || t === 'tideHarpoon'))
  )
    for (const r of I)
      for (let p = 0; p < 5; p++) {
        const m = [r * (0.141 + p * 0.027), 0.563 - 0.007 * p, 0.091 - 0.018 * p];
        e.tip(
          i,
          p % 2 ? H : B0,
          m,
          [m[0] + 0.024 * r, m[1] - 0.136, m[2] + 0.047],
          0.021,
          [0.013 * r, 0, 0.041],
          'bone',
        );
      }
}
function i2(e, s, f, a) {
  const { p: d } = e,
    c = d.spine,
    { type: l, w: t, dye: i } = f;
  if (
    (O1(e, s, f, a),
    l !== 'tideDiver' && C1(e, s, f, a),
    l === 'tideHarpoon'
      ? (K1(e, s, f, a), t2(e, s))
      : l === 'tideDiver'
        ? J1(e, s, a)
        : l === 'tideWitch'
          ? o2(e, s, a, f)
          : f.heavy
            ? e2(e, s, f, a)
            : S1(e, s, a, f, l === 'tideRunner'),
    l === 'tidePowder' && Q1(e, s, a),
    l === 'tideBlade' && E1(e, s, f),
    l === 'tideRunner')
  ) {
    if (
      (s.ribbon(c, 15304475, [-0.076, 0.539, -0.121], [-0.284, -0.093, -0.421], 0.142, 0.071),
      e.shape(
        a,
        _0,
        [
          [0, 0.113, -0.068, 0.044],
          [0.008, 0.256, -0.135, 0.065],
          [0.022, 0.239, -0.314, 0.056],
          [0.052, 0.036, -0.511, 0],
        ],
        'fur',
        9,
      ),
      e.level)
    )
      for (const o of I)
        e.tip(
          a,
          e0,
          [o * 0.079, 0.061, -0.012],
          [o * 0.164, 0.212, -0.182],
          0.025,
          [o * 0.019, 0.018, 0],
          'bone',
        );
    if (e.level === 2)
      for (let o = -4; o <= 4; o++)
        e.tip(
          a,
          o % 2 ? 5190450 : _0,
          [0, 0.211, -0.19],
          [o * 0.029, -0.043 + 0.094 * P(o), -0.601 + 0.043 * U(o)],
          0.027,
          [o * 0.017, 0.086, -0.021],
        );
  }
  if (
    (e.level &&
      E0(
        e,
        s,
        c,
        (o) => [-t * 0.771 + o * t * 1.43, 0.556 - 0.437 * o, 0.096 + f.z * 0.607 * P(o * 2.497)],
        l === 'tideBlade' ? 0.029 : 0.022,
      ),
    e.level === 2 &&
      l !== 'tideBlade' &&
      (n2(e, s, f),
      E0(
        e,
        s,
        c,
        (o) => [-t * 0.771 + o * t * 1.43, 0.548 - 0.437 * o, -0.097 - f.z * 0.683 * P(2.46 * o)],
        0.019,
      ),
      e.relief(c, 'waves', [-0.105, 0.468, f.z + 0.021], [0.052, 0.055, 0.03], [0, -0.389, 0], !0)),
    e.elite && e.level === 2)
  )
    for (const o of I)
      e.tip(a, H, [o * 0.074, 0.054, 0], [o * 0.18, 0.257, -0.167], 0.034, [o * 0.047, 0, 0], 'iron');
}
function s2(e, s, f, a) {
  const d = s.lod(6, 8, 15);
  (s.wrap(f, 6636604, 'scale', d, [
    [0.136, 0, 0.069],
    [0.043, 0, 0.143, 0.152],
    [-0.044, 0.014, 0.149, 0.149],
    [-0.151, 0.043, 0.079, 0.106],
    [-0.159, 0.039, 0.021],
  ]),
    s.band(f, J, 'iron', d, 0.031, 0, 0.159, 0.164, 0.051));
  for (let c = -1; c <= 1; c++)
    e.tip(
      f,
      c ? B0 : 15101495,
      [0.054 * c, 0.007, 0.104],
      [0.098 * c, -0.19, 0.231],
      0.04,
      [0, -0.04, 0.026],
      'bone',
      0.86,
    );
  (G0(e, f, 0.011, 0.036, 0.137), a < 0 && e.anchor('weaponTip', f, [0, -0.19, 0.231]));
}
function r2(e, s, f) {
  (e.tube(f, 4933968, [0, -0.73, 0], [0, 0.473, 0], 0.047, 0.037),
    e.tube(f, J, [-0.314, 0.266, 0], [0.314, 0.266, 0], 0.048, 0.048));
  const a = s.lod(8, 11, 21);
  s.panel(
    f,
    H,
    'iron',
    a,
    s.lod(3, 4, 6),
    (d, c) => {
      const l = d * c0 * 2,
        t = c * c0 * 2,
        i = 0.124 + 0.026 * U(t);
      return [P(l) * i, 0.561 + U(l) * i, 0.026 * P(t), 0.83 + 0.23 * U(l * 4)];
    },
    { closed: !0 },
  );
  for (const d of I)
    (e.shape(
      f,
      x0,
      [
        [0, -0.681, 0, 0.069, 0.084],
        [d * 0.221, -0.612, 0, 0.061, 0.087],
        [d * 0.386, -0.467, 0, 0.044, 0.053],
        [d * 0.377, -0.206, 0, 0],
      ],
      'iron',
      8,
      [0, 0, 1],
    ),
      e.tip(
        f,
        7707804,
        [d * 0.376, -0.426, 0],
        [d * 0.22, -0.427, 0],
        0.066,
        [0, 0.024, 0],
        'scale',
        0.5,
        [0, 1, 0],
      ));
  if (e.level === 2) {
    for (const d of [-0.574, -0.493, 0.274, 0.443]) s.band(f, J, 'iron', a, d, 0, 0.063, 0.063, 0.044);
    (e.relief(f, 'waves', [0, -0.647, 0.054], [0.09, 0.076, 0.026], null, !0), G0(e, f, 0, -0.693, 0.081));
  }
  e.anchor('weaponTip', f, [0, -0.734, 0]);
}
function l2(e, s, f, a) {
  e.shape(
    f,
    5714729,
    [
      [0, -0.804, 0, 0.019],
      [0.01, -0.519, 0, 0.036],
      [0, 0.612, 0, 0.026],
      [0, 0.864, 0, 0.063],
    ],
    'hide',
    9,
  );
  for (const d of I)
    (e.shape(
      f,
      e0,
      [
        [0, 0.739, 0, 0.047],
        [d * 0.141, 0.891, 0, 0.036],
        [d * 0.159, 1.086, 0, 0.027],
        [d * 0.064, 1.218, 0, 0],
      ],
      'bone',
      9,
    ),
      e.tip(f, t1, [d * 0.128, 0.861, 0], [d * 0.264, 1.076, -0.114], 0.041, [d * 0.066, 0, 0], 'bone'),
      s.ribbon(f, a.dye, [d * 0.142, 0.963, 0], [d * 0.164, 0.414, -0.097], 0.054));
  (e.shape(
    f,
    [2.16, 0.23, 0.64],
    [
      [0, 0.838, 0, 0],
      [0, 0.966, 0, 0.072],
      [0, 1.113, 0, 0],
    ],
    'iron',
    11,
  ),
    (e.p.anchors.weaponTip = e.anchor('staffTip', f, [0, 0.966, 0])));
}
function c2(e, s, f, a, d) {
  const { type: c } = f,
    l = c === 'tideDiver',
    t = c === 'tideRunner' || l,
    i = c === 'tideHarpoon',
    o = c === 'tideWitch',
    n = c === 'tideBruiser',
    r = c === 'tideAnchor';
  if ((c === 'tideBlade' && e.level === 2 && Y1(e, s, d, a), c === 'tidePowder' || (a > 0 && !t && !n)))
    return;
  const p = e.joint(d);
  if (n) s2(e, s, p, a);
  else if (r) r2(e, s, p);
  else if (o) l2(e, s, p, f);
  else if (c === 'tideBlade') Z1(e, s, p);
  else if (i) {
    (e.tube(p, 6700580, [0, -0.823, 0], [0, 0.938, 0], 0.022, 0.031, 'hide'),
      s.band(p, H, 'iron', s.lod(5, 7, 13), 0.799, 0, 0.045, 0.045, 0.127),
      e.shape(
        p,
        x0,
        [
          [0, 0.86, 0, 0.031],
          [0, 0.979, 0, 0.065, 0.036],
          [0, 1.38, 0, 0],
        ],
        'iron',
        8,
      ));
    for (const m of I)
      e.tip(p, B0, [0, 1.062, 0], [0.118 * m, 0.821, -0.072], 0.047, [m * 0.044, 0.033, 0], 'bone');
    (e.level && s.ribbon(p, f.dye, [0, 0.796, 0], [0.094, 0.419, -0.219], 0.051),
      e.anchor('weaponTip', p, [0, 1.38, 0]));
  } else {
    const m = l ? 0.452 : 0.586;
    (e.tube(p, _0, [0, -0.183, 0], [0, 0.129, 0], 0.023, 0.028, 'hide'),
      s.band(p, J, 'iron', s.lod(5, 8, 14), 0.117, 0, 0.057, 0.106, 0.044),
      e.shape(
        p,
        l ? 7332033 : x0,
        [
          [0, 0.132, 0, 0.017, 0.043],
          [0, m * 0.573, 0, 0.019, 0.062],
          [0, m * 0.83, -0.058, 0.016, 0.081],
          [0, m, -0.216, 0],
        ],
        'iron',
        8,
      ),
      e.level && e.tip(p, H, [0.017, 0.133, -0.027], [0.01, m * 0.821, -0.093], 0.014, [0, 0, 0.022], 'iron'),
      e.level === 2 &&
        (e.shape(
          p,
          t1,
          [
            [0, 0.107, 0.09, 0.027],
            [0, 0.051, 0.129, 0.021],
            [0, -0.156, 0.082, 0.026],
            [0, -0.171, 0, 0.014],
          ],
          'iron',
          8,
        ),
        e.oval(p, H, [0, -0.183, 0], [0.037, 0.039, 0.034], 'iron'),
        s.ribbon(p, f.dye, [0, -0.169, 0], [0.093, -0.331, -0.162], 0.048)),
      a < 0 && e.anchor('weaponTip', p, [0, m, -0.216]));
  }
  e.animate(() => {
    const { swing: m, run: u, phase: x, cast: h } = e.p.move,
      g = r ? 0.263 : n ? -0.338 : i || o ? 0.165 : t ? 1.483 : 0.782;
    p.rotation.set(
      g + (i || o ? 0.532 : r ? -0.986 : n ? -0.704 : 1.136) * m - 0.49 * h + 0.117 * u * P(x),
      r ? 0.16 : i ? -0.572 : -0.431,
      -a * (r ? -0.137 : n ? 0.12 : o ? 0.719 + 0.411 * m : i ? 0.613 : t ? 0.79 : 0.746),
    );
  });
}
const X = 5661789,
  L = 9793867,
  n1 = 13741424,
  R = 7954501,
  C = 13944487,
  i1 = 1251361,
  I0 = 1118999,
  P0 = 6846338,
  E = (e, s) => Math.exp(-((e / s) ** 2)),
  f2 = (e, s, f) => e + (s - e) * f,
  f1 = (e) => Math.max(0, Math.min(1, e)),
  l0 = (e) => f1(e) ** 2 * (3 - 2 * f1(e));
function p2(e, s, f, a, d) {
  const c = [],
    l = [],
    t = [],
    i = [];
  for (let n = 0; n <= f; n++)
    for (let r = 0; r <= s; r++) {
      const p = r / s,
        m = n / f,
        u = c.length / 3,
        [x, h, g, b = 1, v = p, w = 1 - m] = e(p, m);
      if ((c.push(x, h, g), l.push(v, w), Array.isArray(b) ? t.push(...b) : t.push(b, b, b), r && n)) {
        const j = u - s - 2,
          k = u - s - 1,
          y = u - 1;
        a ? i.push(j, y, k, k, y, u) : i.push(j, k, y, k, u, y);
      }
    }
  const o = new Q0();
  if (
    (o.setAttribute('position', new g0(c, 3)),
    o.setAttribute('uv', new g0(l, 2)),
    o.setAttribute('vcol', new g0(t, 3)),
    o.setIndex(i),
    o.computeVertexNormals(),
    d)
  ) {
    const n = o.attributes.position.count;
    for (const [r, p] of Object.entries(o.attributes)) {
      const m = new Float32Array(p.array.length * 2);
      if ((m.set(p.array), m.set(p.array, p.array.length), r === 'normal'))
        for (let u = p.array.length; u < m.length; u++) m[u] *= -1;
      if (r === 'vcol') for (let u = p.array.length; u < m.length; u++) m[u] *= 0.42;
      o.setAttribute(r, new A1(m, p.itemSize));
    }
    o.setIndex(i.concat(i.map((r) => r + n).reverse()));
  }
  return o;
}
function s1(e, s = 2) {
  const f = [];
  for (let a = 0; a < e.length - 1; a++) {
    const d = e[a - 1] || e[a],
      c = e[a + 2] || e[a + 1];
    for (let l = 0; l < s; l++) {
      const t = l / s,
        i = 1 - t;
      f.push(
        e[a].map((o, n) => {
          const r = e[a + 1][n];
          return f2(o, r, t * t * (3 - 2 * t)) + 0.5 * (i * i * t * (r - d[n]) + i * t * t * (o - c[n]));
        }),
      );
    }
  }
  return (f.push(e.at(-1)), f);
}
function a2(e, s) {
  let f = 0;
  const { level: a } = e,
    d = [0.215, 0.35, 0.754][a],
    c = (o, n = 1) => Math.max(Math.round(o * d), n);
  function l(o, n, r, p, m, u, x = {}) {
    const h = 'drowned/' + s.type + '/' + f++,
      g = $0.geo(h, () => p2(u, c(p, x.minU || 1), c(m, x.minV || 1), x.flip, x.two)),
      b = $0.part(g, e.p.M.t(n), { outline: !1 }),
      [v, w] = I1[r];
    return ($0.ptRaw(b, v, x.tile || [1, 1], 0.33), (b.userData.gloss = x.gloss ?? w), o.add(b), b);
  }
  function t(o, n, r, p, m = 16, u = 'iron', x = 5) {
    const h = [],
      g = a === 2 ? c(m, 3) : Math.max(2, Math.round(m * (a ? 0.254 : 0.157)));
    for (let b = 0; b <= g; b++) {
      const v = b / g,
        w = typeof p == 'function' ? p(v) : p;
      h.push([...r(v).slice(0, 3), w, w, 0.89 + 0.114 * Math.sin(b * 1.48)]);
    }
    return e.shape(o, n, h, u, x);
  }
  function i(o, n, r, p = 'fur', m = 8, u) {
    const x = r.map(([h, g, b, v, w = v, j = 1]) => [h, g, b, v, w, j]);
    return e.shape(o, n, s1(x, [1, 1, 2][a]), p, m, u);
  }
  return { ...e, sheet: l, count: c, flow: i, piping: t };
}
function g1(e, s, f) {
  return ((e.userData.blend = { joint: s, fn: f }), e);
}
const { sin: A, cos: D, PI: n0, abs: W0, max: R0, min: d2 } = Math;
function m2(e, s) {
  const { joint: f, shape: a, animate: d, p: c, body: l } = e,
    t = s.y * 0.505,
    i = s.heavy ? 0.088 : 0.074,
    o = s.heavy ? 0.201 : s.adm ? 0.139 : s.slim ? 0.078 : 0.124;
  for (const n of I) {
    const r = f(l, [n * (0.106 + o * 0.26), 0, 0]),
      p = f(r, [0, -t, 0]),
      m = f(p, [0, -t, 0]);
    (a(
      r,
      i1,
      [
        [0, 0.03, 0, i],
        [0, -0.107, 0, i * 1.26, i * 1.36],
        [0, -0.278, 0, i * 1.15, i * 1.24],
        [0, -t + 0.05, 0, i * 0.86],
        [0, -t, 0, i * 0.79],
      ],
      'hemp',
      12,
    ),
      a(
        p,
        2236194,
        [
          [0, 0.031, 0, i * 0.47],
          [0, 0, 0, i * 0.78],
          [0, -t * 0.23, -0.013, i, i * 1.08],
          [0, -t * 0.66, -0.015, i * 0.76],
          [0, -t * 0.88, 0, i * 0.67],
          [0, -t, 0, i * 0.76],
        ],
        'hide',
        12,
      ),
      a(
        m,
        2827559,
        [
          [0, 0.068, 0, i * 0.61, i * 0.73],
          [0, 0.015, 0.029, i * 0.85, 0.103],
          [0, -0.022, 0.071, i, 0.154],
          [0, -0.064, 0.075, i, 0.158],
          [0, -0.076, 0.063, 0],
        ],
        'hide',
        14,
      ),
      a(
        m,
        I0,
        [
          [0, -0.047, 0.07, i, 0.158],
          [0, -0.061, 0.071, i * 1.022, 0.161],
          [0, -0.082, 0.066, i, 0.158],
          [0, -0.083, 0.066, 0],
        ],
        'hide',
        14,
      ),
      e.tip(m, R, [0, -0.033, 0.142], [0, 0.012, 0.232], 0.052, [0, -0.021, 0.022], 'iron', 0.25),
      e.level &&
        (a(
          m,
          1644827,
          [
            [0, -0.031, 0.213, 0],
            [0, -0.047, 0.192, i * 0.834, 0.038],
            [0, -0.067, 0.174, i * 0.879, 0.051],
            [0, -0.079, 0.174, i * 0.679, 0.033],
          ],
          'hide',
          10,
        ),
        e.tube(m, R, [0, 0.037, 0], [0, 0.059, 0], i * 0.826, i * 0.79)));
    const u = (x, h) => {
      const g = (x - 0.5) * 3.22,
        b = i * (0.91 + 0.22 * A(2 * n0 * h + 0.32));
      return [
        b * A(g),
        -0.017 - 0.345 * h + 0.036 * W0(A(g)),
        0.011 + 1.033 * b * D(g),
        0.76 + 0.226 * D(5 * g),
      ];
    };
    if ((e.sheet(p, s.adm ? X : s.deep, 'scale', 13, 6, u, { flip: !0 }), e.level === 2))
      for (const x of [0.12, 0.7]) e.piping(p, L, (h) => u(h, x), 0.006, 10);
    d(() => {
      const { phase: x, run: h, rise: g, dead: b, cast: v, swing: w } = c.move,
        j = x + (n * n0) / 2,
        k = h * A(j) * s.y * 0.418 + n * (s.adm ? 0.113 : s.slim ? 0.109 : 0.095) * (1 - 0.71 * h),
        y = s.y - 0.081 + g - h * s.y * 0.215 * R0(0, D(j)) - (b ? 0.211 : 0) - 0.062 * v,
        M = Math.acos(d2(1, Math.hypot(k, y) / (2 * t)));
      (r.rotation.set(-Math.atan2(k, y) - M, n * 0.167, n * (o + 0.051 * v + 0.034 * W0(w))),
        (p.rotation.x = 2 * M),
        m.rotation.set(-r.rotation.x - p.rotation.x, n * (n > 0 ? 0.041 : 0.278), -r.rotation.z));
    });
  }
}
function u2(e, s) {
  const { p: f, joint: a, body: d, sheet: c, piping: l } = e,
    { w: t, d: i, cloth: o, y: n, adm: r } = s,
    p = s.type === 'gateLake' ? 2439243 : o;
  for (const x of I) {
    let v = function (k, y, M = 0) {
      const $ = 0.032 + y * (0.121 + 0.16 * y),
        W = 0.014 + k * (n0 + 0.051) + $ * (1 - k),
        K = W + 0.054 * A(y * 3.1 + 0.7 * x) * y,
        s0 = R0(0, D(W)),
        _ = R0(0, -D(W)),
        T = k * 28.93 + 2 * x + 0.84 * D(y * 3.84 + k),
        F = A(T) + 0.42 * D(2.06 * T) + 0.21 * A(T * 3.28 + 0.41 * y),
        Y = A(33 * y + 3 * W) * E(y - 0.121, 0.137) * 0.008,
        o0 = (0.007 + 0.021 * y) * F + Y,
        r0 = t * 0.741 + 0.123 * A(1.61 * y) + y * (0.099 + 0.061 * _) + o0,
        L0 = i * 0.946 + 0.203 * A(y * 2.5) + 0.101 * y + o0,
        H0 = (s.slim ? 0.883 : 0.839) + 0.072 * _ - 0.123 * s0 + 0.044 * D(9 * k + x),
        w0 = (r ? 0.024 : 0.009) * A(9 * n0 * k + 12 * x) * l0((y - 0.79) / 0.21),
        U0 = y * n * (H0 + w0 - 0.037 * M),
        q0 = x * (r0 + M * 0.012) * A(K) + 0.046 * y * y * A(2.2 * W + x),
        D0 = (L0 + 0.015 * M) * D(K) - 0.089 * y * y - 0.179 * _ * y * y + 0.058 * A(2.72 * y) * s0,
        z1 = 0.72 + 0.17 * F - 0.17 * _ - 0.26 * E(y, 0.141) - 0.25 * l0((y - 0.78) / 0.22);
      return [q0, 0.014 - U0, D0, R0(0.19, z1), k * 1.32, 1 - y];
    };
    const h = a(d, [0, 0, 0]),
      g = a(h, [0, -0.361, -0.164]),
      b = (k) => g1(k, g, (y, M) => l0((-M - 0.27) / 0.49)),
      w = (k, y) => v(k, y, 0);
    b(c(h, x < 0 ? p : s.deep, 'plum', 39, 16, w, { flip: x > 0, two: !0 }));
    const j = (k, y) => v(0.08 + k * 0.363 + 0.042 * y, y, 1);
    b(c(h, x < 0 ? s.trim : s.cloth, 'cloud', 18, 14, j, { flip: x > 0 }));
    for (const k of [0, 1]) b(l(h, L, (y) => j(k, y), 0.005, 12));
    if ((b(l(h, R, (k) => w(k, 0.954), 0.0042, 44)), e.level === 2))
      for (let k = 0; k < 6; k++)
        b(l(h, R, (y) => j((k + 0.5 + 0.431 * A(2 * n0 * y)) / 6, 0.77 + 0.156 * y), 0.0027, 9, 'damask', 5));
    for (let k = 0; k < (e.level === 2 ? 3 : 1); k++) {
      const y = (M, $) => {
        const W = 1.15 + k * 0.63 + 0.68 * M + 0.142 * $,
          K =
            A(W) * x * (t * 0.814 + 0.304 * $) +
            x * $ * $ * (0.067 + 0.047 * A(k * 1.59)) +
            0.037 * $ * D(M * 5 + $ * 4),
          s0 = D(W) * (i + 0.304 * $) - 0.219 * $ * $ + 0.079 * $ * A($ * 6 + k),
          _ = 0.729 + 0.071 * A(3.4 * k) + 0.096 * A(M * 5.43 + k) + 0.037 * A(M * 19 + k) * $ * $,
          T = D(M * n0 * 5 + 1.18 * A(5 * $ + k));
        return [K + 0.024 * T, -n * $ * _ + 0.024 * A(4 * $ + 6 * M), s0 + 0.031 * T, 0.68 + 0.236 * T];
      };
      (b(c(h, k === 1 ? s.trim : x > 0 ? s.deep : o, 'damask', 12, 13, y, { two: !0 })),
        e.level && b(l(h, R, (M) => y(0.051, M), 0.004, 15)));
    }
    e.animate(() => {
      const { phase: k, run: y, time: M, cast: $, slash: W } = f.move,
        K = k + (x * n0) / 2;
      (h.rotation.set(
        -y * 0.274 * R0(0, A(K)) - 0.044 * x + 0.028 * A(2 * M + x),
        x * (0.027 + 0.061 * A(K) * y + 0.103 * $),
        x * (0.074 * $ + 0.064 * y),
      ),
        g.rotation.set(
          y * (0.217 + 0.194 * D(K)) + 0.148 * $ + 0.059 * A(2.6 * M + x),
          0.245 * W + 0.141 * A(2.42 * M + x),
          x * 0.097 * A(2.07 * M + 0.18),
        ));
    });
  }
  const m = a(d),
    u = (x, h) => {
      const g = D(x * 4 * n0 + h * 0.932);
      return [
        (x - 0.5) * (0.176 + 0.108 * h) + 0.057 * h * h,
        0.048 - n * h * (0.754 - 0.162 * W0(x - 0.5)),
        i + 0.055 + 0.254 * A(h * 1.78) + 0.028 * A(4.18 * h) + 0.018 * h * g,
        0.796 + 0.174 * g - 0.25 * E(h, 0.11),
      ];
    };
  c(m, r ? 2110007 : s.cloth, 'cloud', 16, 18, u, { flip: !0, two: !0 });
  for (const x of [0.053, 0.947]) l(m, L, (h) => u(x, h), 0.006, 18);
  if (e.level)
    for (const x of I) {
      const h = (w) => u(0.49 + x * (0.247 + 0.124 * A(3 * w + x)), 0.021 + w * 0.757);
      l(m, n1, h, 0.0037, 16);
      const [g, b, v] = h(1);
      e.shape(
        m,
        s.metal,
        [
          [g, b + 0.019, v, 0],
          [g, b, v, 0.016],
          [g, b - 0.034, v, 0.011],
          [g, b - 0.061, v, 0],
        ],
        'iron',
        9,
      );
      for (let w = -3; w <= 3; w++)
        e.tip(
          m,
          s.trim,
          [g, b - 0.026, v],
          [g + 0.007 * w, b - 0.159 + 0.013 * D(w), v + 0.04],
          0.007,
          [0.014, 0, 0],
          'plum',
        );
    }
  e.animate(() => {
    const x = f.move;
    m.rotation.set(
      -0.217 * W0(A(x.phase)) * x.run - 0.066 * x.cast,
      0.117 * x.slash,
      0.049 * A(2 * x.time) + 0.083 * x.run,
    );
  });
}
function x2(e, s) {
  const { w: f, d: a, metal: d, trigram: c, adm: l } = s,
    t = e.p.spine,
    i = (r, p) => {
      const m = (r - 0.5) * n0 * 2;
      return [
        f * (0.796 + 0.048 * A(n0 * p)) * A(m),
        0.106 - 0.128 * p + 0.019 * A(m - 0.54),
        (a + 0.027) * D(m),
        0.746 + 0.132 * D(m) + 0.057 * D(m * 38),
        r * 4,
        1 - p,
      ];
    };
  e.sheet(t, 3746855, 'hide', 39, 7, i, { flip: !0, minU: 16 });
  for (const r of [0.056, 0.907]) e.piping(t, d, (p) => i(p, r), 0.008, 41);
  if (e.level === 2)
    for (let r = -6; r <= 6; r++) {
      if (r === 0) continue;
      const p = 0.5 + r * 0.051;
      e.piping(t, r % 2 ? L : R, (m) => i(p, 0.04 + 0.91 * m), 0.01, 4, 'iron', 5);
    }
  for (const r of I) {
    const p = (m) => [r * A(m * 2.76) * f * 0.979, 0.006 - 0.087 * A(m * 4.1), D(m * 2.76) * (a + 0.064)];
    if ((e.piping(t, R, p, 0.008, 21), e.level === 2))
      for (let m = 2; m < 13; m += 2) {
        const [u, x, h] = p(m / 14);
        e.oval(t, m % 3 === 0 ? L : X, [u, x, h], [0.012, 0.017, 0.011], 'iron');
      }
  }
  const o = a + 0.039;
  if (
    (e.oval(t, d, [0, 0.049, o], [0.067, 0.058, 0.024], 'iron'),
    e.oval(t, s.deep, [0, 0.049, o + 0.026], [0.031, 0.041, 0.016], 'iron'),
    c === void 0)
  )
    return;
  const n = [-0.092, 0.252, a + 0.048];
  (e.oval(t, I0, n, [0.049, 0.054, 0.016], 'iron'), e.ring(t, L, n, 0.05, 0.005, [0, 0, 0]));
  for (let r = 0; r < 3; r++) {
    const p = (m, u) =>
      e.tube(
        t,
        n1,
        [m - 0.092, 0.23 + r * 0.021, a + 0.066],
        [u - 0.092, 0.23 + r * 0.021, a + 0.066],
        0.0048,
      );
    c & (1 << r) ? p(-0.031, 0.031) : (p(-0.031, -0.007), p(0.007, 0.031));
  }
}
function h2(e, s) {
  const { p: f, shape: a, sheet: d, piping: c } = e,
    { w: l, d: t, cloth: i, deep: o, metal: n, adm: r } = s,
    p = f.spine;
  function m(u, x) {
    const h = (u - 0.5) * n0 * 2,
      g = 0.008 * A(29 * x + 6 * h) * E(x - 0.594, 0.343) + 0.006 * A(h * 18 - 5 * x),
      b = l * (0.654 + 0.329 * E(x - 0.248, 0.316)) + 0.011 * x + g,
      v = t * (0.82 + 0.163 * E(x - 0.341, 0.253)) + g,
      w = b * A(h),
      j = 0.547 - x * 0.592;
    return [
      w,
      j,
      v * D(h) + 0.014 + 0.018 * E(x - 0.346, 0.186),
      0.836 + 0.11 * D(h) - 0.25 * E(x - 0.843, 0.123),
      u * 3,
      1 - x,
    ];
  }
  (d(p, i, 'damask', 48, 25, m, { flip: !0, minU: 16 }),
    a(
      p,
      i,
      [
        [0, 0.466, 0, l * 0.978, t],
        [0, 0.514, 0, l * 0.88, t * 0.852],
        [0, 0.564, 0, 0.071, 0.084],
      ],
      'plum',
      22,
    ),
    a(
      p,
      8550773,
      [
        [0, 0.453, 0, 0.091],
        [0, 0.538, 0.014, 0.083],
        [0, 0.619, 0.028, 0.071],
        [0, 0.688, 0.039, 0.076],
      ],
      'skin',
      16,
    ));
  for (const u of I) {
    const x = u < 0 ? 0.014 : 0,
      h = (b, v) => {
        const w = b - 0.5,
          j = 0.068 + 0.051 * v,
          k = 0.011 * D(w * 14 + v * 1.71),
          y = u * (0.091 + 0.063 * A(3.69 * v) - v * v * (0.231 - 0.01 * u) + j * w),
          M = 0.609 - 0.549 * v + 0.062 * w * v,
          $ =
            (0.005 + (t + 0.037) * l0(v / 0.329)) * (1 - 0.211 * W0(y / l)) +
            x +
            0.029 * A(2.73 * v) +
            k -
            0.021 * W0(w);
        return [y, M, $, 0.777 + 0.143 * D(w * 14 + v * 1.71) - 0.21 * E(v - 1, 0.201)];
      };
    d(p, u < 0 ? s.trim : o, 'cloud', 15, 22, h, { flip: u > 0 });
    for (const b of e.level === 2 ? [0.012, 0.097, 0.905, 0.988] : [0.034, 0.971])
      c(p, b < 0.08 || b > 0.96 ? n : R, (v) => h(b, v), 0.0046, 20);
    const g = (b, v) => {
      const w = 0.237 + b * 2.981,
        j = 0.136 + 0.069 * (1 - v) + 0.012 * A(b * 19);
      return [u * j * A(w), 0.565 + 0.091 * A(w * 0.65) - 0.201 * v, j * D(w) - 0.041, 0.61 + 0.31 * (1 - v)];
    };
    if ((d(p, s.deep, 'cloud', 17, 8, g, { two: !0 }), c(p, n, (b) => g(b, 0), 0.008, 16), r || s.heavy)) {
      const b = (v, w) => {
        const j = 0.316 + 1.89 * v + 0.091 * w,
          k = 0.02 * A(j * 7 + w * 3);
        return [
          u * (l * 0.971 + k) * A(j),
          0.491 - 0.342 * w + (0.041 + 0.023 * w) * D(4.1 * j),
          0.042 + (t + 0.019) * D(j),
          0.79 + 0.107 * D(j * 7 + w * 3) - 0.259 * E(w, 0.16),
        ];
      };
      d(p, r ? 3425609 : P0, 'scale', 16, 14, b, { flip: u > 0 });
      for (const v of [0, 1]) c(p, n, (w) => b(v, w), 0.006, 11);
    }
  }
  (r && e.relief(p, 'waves', [0, 0.318, t + 0.06], [0.111, 0.121, 0.047], void 0, !0),
    e.anchor('chest', p, [0, 0.332, t + 0.072]),
    u2(e, s),
    x2(e, s));
}
const { sin: f0, cos: a0, PI: d0 } = Math,
  b2 = [0, 0, 0],
  p1 = 3498600,
  g2 = 3417907;
function v2(e, s, f, a) {
  const { type: d, cloth: c } = s,
    { tube: l, tip: t, shape: i, ring: o, oval: n } = e,
    r = a < 0,
    p = r ? x0 : p1,
    m = (v) => {
      (r || d === 'gateMountain') && e.anchor('weaponTip', f, v);
    };
  if (d === 'gateWind') {
    const v = e.joint(f),
      w = e.level === 2 ? 17 : 11,
      j = (k, y) => {
        const M = a * (k - 0.25) * 2.21,
          $ = 0.098 + 0.385 * y,
          W = a0(2 * d0 * k * w);
        return [$ * f0(M), $ * a0(M), 0.021 * W * y + 0.074 * f0(M) * y, 0.786 + 0.21 * W];
      };
    e.sheet(v, r ? c : p1, 'cloud', 53, 9, j, { two: !0 });
    for (let k = 0; k <= w; k++) e.piping(v, k % 2 ? L : C, (y) => j(k / w, y * 1.067), 0.0058, 6, 'bone', 5);
    for (const k of [0.91, 1]) e.piping(v, R, (y) => j(y, k), 0.005, 31);
    (l(v, R, [0, -0.093, 0], [0, 0.148, 0.004], 0.021),
      m([a * 0.433, 0.286, 0]),
      e.animate(() => {
        v.rotation.set(-0.36 + 0.39 * e.p.move.swing, 0, -a * (0.21 + e.p.move.cast * 0.64));
      }));
    return;
  }
  if (d === 'gateLake' || (d === 'gateEarth' && r)) {
    const v = d === 'gateLake',
      w = v ? 0.212 * a : -0.093,
      j = v ? 0.233 : 0.371;
    if (!v) {
      (n(f, 5132614, [w, 0.04, 0], [j, j, 0.107], 'scale'),
        e.relief(f, 'lion', [w, 0.04, 0.089], [j * 0.783, j * 0.783, 0.113]),
        o(f, L, [w, 0.04, 0.096], j * 0.837, 0.015, b2));
      for (let y = 0; y < (e.level ? 23 : 9); y++) {
        const M = (y * 2 * d0) / (e.level ? 23 : 9);
        n(f, R, [w + 0.907 * j * a0(M), 0.04 + 0.907 * j * f0(M), 0.057], [0.016, 0.016, 0.014], 'iron');
      }
    }
    const k = (y) => [w + j * f0(y * 2 * d0), 0.04 + j * a0(y * 2 * d0), 0.067 + 0.012 * f0(y * 8 * d0)];
    if ((e.piping(f, v ? x0 : L, k, (y) => 0.021 + 0.004 * a0(7 * d0 * y), 45, 'iron', 9), v))
      for (let y = 0; y < 6; y++) {
        const M = (y * d0) / 3,
          $ = f0(M),
          W = a0(M);
        e.flow(
          f,
          y % 2 ? X : L,
          [
            [w + $ * j, 0.04 + W * j, 0.068, 0.012],
            [w + $ * (j + 0.027) + 0.039 * W, 0.04 + W * (j + 0.027) - 0.039 * $, 0.078, 0.031],
            [w + $ * (j + 0.056) + 0.127 * W, 0.04 + W * (j + 0.056) - 0.127 * $, 0.088, 0],
          ],
          'iron',
          9,
          [W, -$, 0],
        );
      }
    m([w + a * j, 0.04, 0.083]);
    return;
  }
  if (d === 'gateMountain' && !r) {
    (l(f, M1, [0, -0.72, 0], [0, 0.24, 0], 0.046),
      i(
        f,
        4276552,
        [
          [0, -0.861, 0, 0.119],
          [0, -0.75, 0, 0.264],
          [0, -0.49, 0, 0.27],
          [0, -0.417, 0, 0.107],
        ],
        'scale',
        8,
      ),
      o(f, L, [0, -0.487, 0], 0.265, 0.021),
      o(f, R, [0, -0.74, 0], 0.26, 0.018));
    for (let v = 0; v < 6; v++) {
      const w = (v * d0) / 3;
      t(
        f,
        X,
        [0.156 * f0(w), -0.59, 0.156 * a0(w)],
        [0.363 * f0(w), -0.702, 0.363 * a0(w)],
        0.126,
        [0, 0, 0],
        'iron',
        0.76,
      );
    }
    (e.relief(f, 'bull', [0, -0.611, 0.262], [0.103, 0.104, 0.036], void 0, !0), m([0, -0.85, 0]));
    return;
  }
  if (d === 'gateFire' && r) {
    l(f, H, [0, -0.17, 0], [0, 0.29, 0], 0.033);
    const v = e.joint(f, [0, 0.216, 0]),
      w = [
        [0, 0, 0, 0.044],
        [-0.23, 0.387, 0, 0.074],
        [-0.66, 0.373, -0.12, 0.056],
        [-0.79, 0.036, -0.268, 0.035],
        [-0.642, -0.364, -0.38, 0.025],
        [-0.406, -0.617, -0.63, 0],
      ];
    (e.flow(
      v,
      c,
      w.map(([j, k, y, M]) => [j, k, y, 0.591 * M]),
      'plum',
      8,
    ),
      e.flow(
        v,
        L,
        w.map(([j, k, y, M]) => [j, k, y + 0.51 * M, M * 0.19]),
        'plum',
        6,
      ));
    for (const [j, k, y, M] of w.slice(1, -1))
      t(v, L, [j, k, y], [j - 0.137, k + 0.192, y - 0.057], M * 0.61, [0, 0, 0.027], 'iron');
    (e.anchor('weaponTip', v, w.at(-1).slice(0, 3)),
      e.animate(() => {
        v.rotation.set(e.p.move.swing, 0, 0.27 * f0(3 * e.p.move.time) + e.p.move.cast);
      }));
    return;
  }
  const u = d === 'gateWater';
  if ((!r && !u) || d === 'gateMountain') return;
  if (d === 'gateThunder' || d === 'tideAdmiral') {
    l(f, i1, [0, -0.762, 0], [0, 0.84, 0], 0.023);
    for (const w of [-0.677, -0.123, 0.121, 0.634]) l(f, L, [0, w, 0], [0, w + 0.036, 0], 0.027, 0.028);
    e.flow(
      f,
      X,
      [
        [0, 0.84 - 0.174, 0, 0.026],
        [0, 0.84 - 0.074, 0, 0.042],
        [0, 0.84, 0, 0.061],
        [0, 0.84 + 0.077, 0, 0.031],
        [0, 0.84 + 0.222, 0, 0.058],
        [0, 0.84 + 0.538, 0, 0],
      ],
      'iron',
      10,
    );
    for (const w of I)
      (d === 'tideAdmiral'
        ? (e.flow(
            f,
            L,
            [
              [0, 0.84 - 0.123, 0, 0.026],
              [w * 0.067, 0.84 - 0.03, 0, 0.039],
              [w * 0.146, 0.84 + 0.05, 0, 0.026],
              [w * 0.137, 0.84 + 0.21, 0, 0.023],
              [w * 0.172, 0.84 + 0.397, 0, 0],
            ],
            'iron',
            8,
          ),
          t(f, C, [w * 0.139, 0.84 + 0.191, 0], [w * 0.214, 0.84 + 0.062, 0], 0.024, [0, 0, 0.008], 'bone'))
        : t(f, x0, [0, 0.84 + 0.123, 0], [w * 0.118, 0.84 - 0.073, 0], 0.033, [w * 0.022, 0, 0], 'iron'),
        t(
          f,
          L,
          [0, 0.84 + 0.042, 0.024],
          [w * 0.064, 0.84 + 0.209, 0.011],
          0.017,
          [w * 0.024, 0, 0],
          'iron',
        ));
    (e.relief(f, 'dragon', [0, 0.84, 0.029], [0.041, 0.064, 0.017], void 0, !0), m([0, 0.84 + 0.531, 0]));
    return;
  }
  const x = d === 'gateHeaven',
    h = x ? -0.89 : u ? 0.537 : 0.782;
  l(f, g2, [0, -0.207, 0], [0, 0.158, 0], 0.038);
  const g = x ? -0.078 : 0.115;
  for (const v of I) t(f, H, [0, g, 0], [v * 0.18, g + 0.082, 0], 0.046, [0, -0.034, 0], 'iron');
  const b = x ? 0 : a * 0.198;
  (i(
    f,
    p,
    [
      [0, g, 0, 0.054, 0.028],
      [b * 0.074, h * 0.48, 0, 0.081, 0.032],
      [b * 0.59, h * 0.864, 0, 0.093, 0.024],
      [b, h, 0, 0],
    ],
    'iron',
    6,
  ),
    t(f, L, [0, g, 0.024], [b, h, 0.009], 0.015, [-b * 0.21, 0, 0.01]),
    d === 'gateWater' &&
      e.flow(
        f,
        C,
        [
          [b * 0.55, h * 0.83, 0, 0.046],
          [b * 1.22, h, 0, 0.039],
          [b * 1.49, h - 0.041, 0, 0.037],
          [b * 1.47, h - 0.21, 0, 0],
        ],
        'iron',
        6,
        [0, 0, 1],
      ),
    m([b, h, 0]));
}
const { sin: N, cos: O, PI: a1, abs: w2 } = Math;
function y2(e, s, f, a, d) {
  const { shape: c, flow: l } = e,
    t = a > 0 ? 6772562 : 5785408;
  c(
    f,
    t,
    [
      [0, 0, -0.082, 0.037, 0.032],
      [a * 0.008, 0, -0.045, 0.041, 0.048],
      [a * 0.025, 0, -0.015, 0.029, 0.053],
      [a * 0.035, 0, 0.021, 0.021, 0.049],
      [a * 0.039, 0, 0.048, 0.006, 0.043],
    ],
    'hide',
    10,
  );
  for (let i = 0; i < 4; i++) {
    const o = 0.034 - 0.023 * i,
      n = 0.012 - 0.001 * w2(1 - i),
      r = i === 3 ? 0.88 : i === 0 ? 0.93 : 1,
      p = d && e.level ? e.joint(f, [a * 0.039, o, 0.017]) : f,
      m = p === f ? a * 0.039 : 0,
      u = p === f ? o : 0,
      x = p === f ? 0.017 : 0,
      h = d ? 0.019 : 0.072,
      g = (b, v, w, j) => [m - b * a * h, u + o * v, x + w * r, n * j, n * j * 1.06];
    if (
      (c(
        p,
        t,
        [
          g(-0.09, 0, -0.023, 0.62),
          g(-0.04, 0, 0.001, 1.1),
          g(0.094, 0.036, 0.028, 0.95),
          g(0.28, 0.093, 0.039, 1),
          g(0.664, 0.119, d ? 0.078 : 0.033, 0.88),
          g(0.856, 0.126, d ? 0.088 : 0.019, 0.82),
          g(0.937, 0.162, d ? 0.099 : -0.001, 0.71),
          g(0.93, 0.15, d ? 0.102 : -0.006, 0),
        ],
        'hide',
        8,
        [0, 1, 0],
      ),
      e.level === 2)
    ) {
      const b = g(0.68, 0.12, d ? 0.078 : 0.033, 0);
      e.tip(
        p,
        s.metal,
        [m + a * 0.009, u, x],
        b.slice(0, 3),
        0.009,
        [a * 0.007, 0, 0.015],
        'iron',
        0.42,
        [0, 1, 0],
      );
    }
    p !== f &&
      e.animate(() => {
        const { time: b, cast: v, rage: w } = e.p.move;
        p.rotation.set(
          -o * (8 + v * 5),
          a * (-0.274 - 0.113 * i + 0.14 * N(b * 2 + 0.6 * i) + 0.43 * v - 0.17 * w),
          0,
        );
      });
  }
  if (
    (l(
      f,
      t,
      [
        [-a * 0.006, 0.027, -0.04, 0.022],
        [-a * 0.027, 0.046, -0.016, 0.017],
        [-a * 0.041, 0.04, 0.023, 0.013],
        [-a * 0.029, 0.019, 0.049, 0.011],
        [-a * 0.017, 0.017, 0.051, 0],
      ],
      'hide',
      7,
    ),
    e.level)
  )
    for (let i = 0; i < 3; i++) {
      const o = 0.022 - i * 0.022;
      e.tip(
        f,
        P0,
        [a * 0.039, o, -0.056],
        [a * 0.054, o, 0.026],
        0.013,
        [a * 0.009, 0, 0.005],
        'scale',
        0.28,
        [0, 1, 0],
      );
    }
}
function k2(e, s, f, a) {
  const { sheet: d, piping: c, flow: l } = e,
    t = s.heavy ? 0.179 : s.slim ? 0.103 : 0.146,
    i = e.level === 2 ? (s.adm ? 3 : s.slim ? 1 : 2) : 1;
  for (let n = 0; n < i; n++) {
    const r = (p, m) => {
      const u = (p - 0.5) * 3.68,
        x = t * (1 - 0.046 * n + 0.158 * N(1.84 * m)),
        h = 0.008 * O(9 * u + 0.21 * n) + 0.005 * O(18 * u),
        g = a * (0.009 + (x + h) * O(u) + m * 0.029),
        b = 0.121 - 0.056 * n - 0.124 * m + (0.091 - 0.025 * n) * O(u) + 0.015 * O(u * 3) * m,
        v = (x + h) * N(u);
      return [g, b, v, 0.831 + 0.068 * O(u * 8) - 0.314 * E(m, 0.142), p * 1.71, 1 - m];
    };
    (d(f, n % 2 ? s.deep : a > 0 ? X : P0, 'scale', 21, 6, r, { flip: a < 0 }),
      c(f, n ? R : s.metal, (p) => r(p, 0.957), 0.007, 22),
      e.level === 2 && !n && c(f, L, (p) => r(p, 0.871), 0.003, 21, 'iron', 5));
  }
  l(
    f,
    a > 0 ? X : s.metal,
    [
      [-a * 0.034, -0.067, -0.009, t * 0.87, t * 0.97],
      [0, 0.037, -0.014, t * 1.19, t * 1.039],
      [a * 0.048, 0.129, -0.016, t * 0.892, t * 0.721],
      [a * 0.108, 0.18, -0.036, t * 0.41, t * 0.38],
      [a * 0.153, 0.204, -0.072, 0],
    ],
    'iron',
    12,
  );
  const o = t * 0.784;
  if (
    (e.relief(
      f,
      a > 0 ? 'waves' : s.emblem,
      [a * (t * 0.72), 0.071, t * 0.797],
      [o, o * 0.884, t * 0.361],
      [-0.288, a * 0.696, -a * 0.223],
      e.level !== 2 || s.adm || a > 0,
    ),
    a < 0)
  )
    for (let n = 0; n < (s.adm ? 5 : 3); n++) {
      const r = 0.051 - 0.043 * n;
      l(
        f,
        n % 2 ? R : P0,
        [
          [a * 0.056, 0.076, r, 0.041],
          [a * 0.108, 0.145, r - 0.033, 0.033],
          [a * 0.191, 0.173, r - 0.046, 0.029],
          [a * (0.275 - 0.016 * n), 0.241 - 0.012 * n, r - 0.128, 0],
        ],
        'iron',
        7,
        [0, 0, 1],
      );
    }
  else
    for (let n = 0; n < (e.level ? 6 : 3); n++) {
      const r = 0.111 - n * 0.046,
        p = 0.232 + 0.061 * N(n * 2.117),
        m = 0.109 + 0.08 * O(n * 0.77);
      (l(
        f,
        n % 2 ? 8938582 : X,
        [
          [m * 0.566, 0.076, r, 0.032],
          [m, 0.142, r, 0.026],
          [m + 0.041, 0.189, r - 0.021, 0.018],
          [m + 0.022, p, r - 0.064, 0.008],
          [m + 0.023, p + 0.019, r - 0.073, 0],
        ],
        'bone',
        7,
      ),
        e.level &&
          e.tip(
            f,
            C,
            [m, 0.152, r],
            [m + 0.089, p + 0.037, r - 0.024],
            0.013,
            [0.041, 0.018, 0],
            'bone',
            0.79,
          ));
    }
}
function j2(e, s, f) {
  const { p: a, joint: d, sheet: c, piping: l, shape: t } = e,
    { w: i, slim: o, heavy: n, adm: r, type: p } = s,
    m = f < 0 ? s.cloth : s.deep,
    u = o ? 0.069 : n ? 0.107 : 0.084,
    x = d(a.spine, [f * i, 0.423, 0.014]),
    h = d(x, [f * 0.013, -0.327, 0.003]),
    g = d(h, [0, -0.326, 0.056]),
    b = p === 'gateEarth' && f < 0,
    v = p === 'gateMountain' && f > 0,
    w = !v && ((f > 0 && !['gateWater', 'gateLake', 'gateWind'].includes(p)) || p === 'gateMountain'),
    j = (_, T) => {
      const F = 2 * a1 * _,
        Y = O(6 * F + 1.812 * T) + 0.41 * N(11 * F + 0.961 * T),
        o0 = N(T * 28 + 3 * N(F)) * E(T - 0.827, 0.376) + 0.31 * N(F * 4.017 - T * 41),
        r0 = u * (1.12 + 0.223 * N(T * 2.81) + 0.12 * Y + 0.081 * o0),
        L0 = r0 * N(F) + f * 0.02 * T,
        H0 = 0.029 - 0.387 * T + 0.025 * O(F + 0.6) * T;
      return [
        L0,
        H0,
        r0 * O(F) - 0.027 * T,
        0.716 + 0.149 * Y + 0.105 * o0 - 0.163 * E(T - 0.334, 0.216),
        _ * 2,
        1 - T,
      ];
    };
  (c(x, m, 'damask', 27, 15, j, { flip: !0, minU: 10 }),
    l(x, s.metal, (_) => j(_, 0.872), 0.008, 22),
    t(
      h,
      i1,
      [
        [0, 0.084, 0, u * 0.898],
        [0, -0.016, 0.018, u * 1.104],
        [0, -0.14, 0.018, u * 0.994],
        [0, -0.249, 0.03, 0.051],
        [0, -0.329, 0.051, 0.038],
      ],
      'hide',
      12,
    ),
    t(
      h,
      4995378,
      [
        [0, -0.223, 0.041, 0.052],
        [0, -0.261, 0.041, 0.063],
        [0, -0.28, 0.045, 0.048],
        [0, -0.308, 0.052, 0.042],
        [0, -0.33, 0.061, 0],
      ],
      'hide',
      9,
    ));
  const k = (_, T) => {
    const F = (_ - 0.5) * 5.915,
      Y = u * 1.385 * (1 - T) + 0.064 * T + 0.003 * O(F * 6);
    return [
      Y * N(F),
      -0.041 - 0.222 * T + 0.057 * O(F) * (1 - T),
      Y * O(F) + 0.026 + 0.013 * T,
      0.762 + 0.174 * O(F * 7),
    ];
  };
  c(h, s.adm ? X : P0, 'iron', 18, 6, k, { flip: !0 });
  for (const _ of e.level ? [0.046, 0.962] : [0.046]) l(h, s.metal, (T) => k(T, _), 0.006, 18);
  if (
    (e.level === 2 &&
      r &&
      f > 0 &&
      e.relief(h, 'dragon', [0, -0.134, u + 0.039], [0.056, 0.082, 0.018], [-0.12, 0, 0], !0),
    e.level && (o || r))
  ) {
    const _ = d(x, [0, -0.22, -0.082]),
      T = (F, Y) => {
        const o0 = N(5 * a1 * F + 1.4 * Y),
          r0 = (F - 0.5) * 3.78;
        return [
          N(r0) * (0.094 + 0.061 * Y) + 0.019 * o0,
          -0.321 * Y + 0.052 * O(r0),
          0.061 * O(r0) - 0.123 * Y + 0.043 * o0 * Y,
          0.712 + 0.215 * o0,
        ];
      };
    (c(_, m, 'cloud', 14, 9, T, { two: !0 }),
      l(_, L, (F) => T(F, 0.951), 0.005, 14),
      e.animate(() => {
        _.rotation.set(-x.rotation.x * 0.73 + 0.131 * N(a.move.time * 2.14), 0, -x.rotation.z * 0.751);
      }));
  }
  (k2(e, s, x, f), y2(e, s, g, f, w), e.anchor(f < 0 ? 'handR' : 'handL', g, [0, 0, 0.032]));
  const y = d(g);
  v2(e, s, y, f);
  const M = p === 'gateWind' ? 0.764 : v ? 0.264 : b ? 0.182 : o ? 0.437 : 0.358,
    $ = b ? -1.47 : v ? -0.61 : r ? (f < 0 ? -1.383 : -0.982) : w ? -0.788 : -0.973,
    W = w && ['gateFire', 'gateHeaven', 'tideAdmiral'].includes(p),
    s0 = ['gateThunder', 'tideAdmiral'].includes(p) ? -0.381 : v ? 0.173 : -0.19;
  e.animate(() => {
    const { phase: _, time: T, run: F, cast: Y, swing: o0, slash: r0, dead: L0, rage: H0 } = a.move,
      w0 = o0 * 0.834 - r0 * f * (p === 'gateMountain' ? -0.411 : 0.411),
      U0 = 0.061 * N(T * 2.18 + f * 0.24),
      q0 =
        (W ? -0.481 : r ? -0.142 : 0.119) +
        f * 0.116 +
        f * F * N(_) * (v ? 0.25 : 0.442) -
        1.1 * w0 -
        (w ? 1.831 : 1.394) * Y,
      D0 = $ + U0 + (b ? 0.51 : 0.23) * w0;
    (x.rotation.set(q0, f * (0.126 - 0.364 * w0), f * (M + U0 * 0.63 + 0.476 * Y + 0.21 * L0 + 0.103 * H0)),
      (h.rotation.x = D0),
      w
        ? g.rotation.set(
            -q0 - D0 + (W ? -0.391 : 0.774) + U0 * 2,
            f * (0.684 + 0.16 * N(T * 1.54) + 0.247 * Y),
            -f * (W ? 0.784 : 0.37),
          )
        : g.rotation.set(-q0 - D0 + 0.16 + 0.988 * w0 - 0.637 * Y, f * 0.307, f * s0));
  });
}
const { sin: V, cos: S, PI: u0, abs: z2 } = Math;
function M2(e, s, f, a, d) {
  const { flow: c, count: l, tip: t } = e,
    i = s.adm ? 0.257 : s.type === 'gateHeaven' ? 0.334 : 0.091,
    o = e.joint(f, [0, -0.073, 0.082]),
    n = l(13, 3);
  for (let r = -n; r <= n; r++) {
    const p = r / n,
      m = 1 - z2(p),
      u = i * (0.29 + 0.71 * m + 0.124 * V(15 * p)),
      x = (0.011 + 0.002 * S(r * 3.15)) * (19 / n) ** 0.54,
      h = -0.024 * p * p,
      g = p * 0.071;
    c(
      o,
      r % 4 ? a : d,
      [
        [g, 0.035 * p * p, h - 0.026, x, 0.017, 0.53],
        [g * 0.941, -0.024 + 0.021 * p * p, h + 0.013, x * 1.07, x * 0.82],
        [g * 0.746, -u * 0.65, 0.037 + h + 0.011 * S(r * 4.6), x * 0.733, x * 0.54],
        [g * 0.717 + 0.024 * V(8 * p), -u, 0.082 + h + 0.009 * V(r * 9.41), 0],
      ],
      'fur',
      6,
    );
  }
  for (const r of I)
    for (let p = 0; p < (e.level ? 4 : 1); p++) {
      const m = p * 0.004;
      t(
        f,
        p % 3 === 0 ? d : a,
        [r * 0.003, -0.036 - m, 0.105],
        [r * (0.069 + m), -0.099 + 2 * m, 0.084],
        0.012,
        [r * 0.014, 0.012, 0.014],
        'fur',
        0.49,
        [0, 1, 0],
      );
    }
  e.animate(() => {
    o.rotation.set(
      -e.p.spine.rotation.x * 0.59 + 0.065 * V(e.p.move.time * 1.95),
      0.093 * V(e.p.move.time * 3),
      0,
    );
  });
}
function $2(e, s, f) {
  const { sheet: a, piping: d, flow: c } = e,
    l = (t, i) => {
      const o = (t - 0.5) * u0 * 2,
        n = 0.119 - 0.033 * i + 0.017 * V(i * u0) + 0.005 * S(12 * o),
        r = 0.201 + 0.061 * S(2 * o) + 0.03 * V(5 * o);
      return [
        V(o) * n,
        0.041 + i * r,
        (n + 0.015) * S(o) - 0.026 - 0.081 * i,
        0.78 + 0.174 * S(12 * o) - 0.287 * E(i, 0.126),
        2 * t,
        1 - i,
      ];
    };
  a(f, s.deep, 'scale', 39, 11, l, { minU: 15 });
  for (const t of [0.05, 0.161, 0.953]) d(f, L, (i) => l(i, t), 0.007, 41);
  (e.relief(f, 'demon', [0, 0.142, 0.091], [0.079, 0.095, 0.039], [-0.216, 0, 0], !0),
    c(
      f,
      P0,
      [
        [0, 0.063, 0.115, 0.017],
        [0, 0.18, 0.129, 0.027],
        [0, 0.274, 0.065, 0.024],
        [0, 0.324, 0.029, 0.012],
        [0, 0.451, -0.029, 0],
      ],
      'iron',
      9,
    ));
  for (const t of I) {
    const i = (o, n) => {
      const r = V(7 * u0 * o);
      return [
        t * (0.076 + n * (0.409 - 0.109 * o)),
        0.059 + o * 0.157 + 0.126 * n * n + 0.083 * o * n + 0.042 * r * n * n,
        -0.013 - 0.107 * n - 0.137 * n * n + 0.034 * r * n,
        0.562 + 0.196 * r + 0.212 * n,
      ];
    };
    a(f, X, 'cloud', 23, 10, i, { two: !0 });
    for (let o = 0; o <= 7; o++) {
      const n = o / 7;
      d(
        f,
        o % 2 ? L : C,
        (r) => i(n, r * 1.076),
        (r) => 0.011 * (1 - 0.975 * r),
        14,
      );
    }
    c(
      f,
      R,
      [
        [t * 0.102, 0.091, 0.068, 0.023],
        [t * 0.091, 0.039, 0.072, 0.019],
        [t * 0.077, -0.038, 0.073, 0.012],
        [t * 0.048, -0.108, 0.085, 0],
      ],
      'iron',
      7,
    );
    for (let o = 0; o < 4; o++)
      e.tip(
        f,
        o % 2 ? X : s.deep,
        [t * 0.116, 0.052, 0.026 - 0.036 * o],
        [t * (0.141 + 0.015 * o), -0.137, -0.014 - 0.038 * o],
        0.037,
        [0, 0, 0.029],
        'scale',
        0.284,
        [0, 0, 1],
      );
  }
}
function A2(e, s, f) {
  const { type: a, metal: d } = s,
    c = a === 'gateWind' || a === 'gateLake',
    l = a === 'gateFire';
  if (c)
    for (const i of I) {
      const o = (n) => [
        i * (0.064 + 0.052 * S(2 * n * u0)),
        0.118 + 0.071 * V(n * 2 * u0) + 0.052 * S(n * 2 * u0),
        -0.084 + 0.071 * S(n * u0 * 2),
      ];
      (e.piping(f, I0, o, a === 'gateLake' ? 0.033 : 0.019, 24, 'fur', 10),
        e.piping(f, d, (n) => o(0.12 * n), 0.024, 8));
    }
  else
    (e.flow(
      f,
      I0,
      [
        [0, 0.091, -0.052, 0.048],
        [0, 0.122, -0.077, 0.041],
        [0, 0.154, -0.074, 0.073, 0.061],
        [0, 0.185, -0.057, 0.059],
        [0, 0.212, -0.056, 0],
      ],
      'fur',
      12,
    ),
      e.ring(f, d, [0, 0.146, -0.073], 0.065, 0.006),
      e.shape(
        f,
        d,
        [
          [-0.169, 0.182, -0.053, 0],
          [-0.149, 0.182, -0.053, 0.012],
          [0.153, 0.182, -0.053, 0.006],
          [0.194, 0.182, -0.053, 0],
        ],
        'iron',
        8,
        [0, 1, 0],
      ));
  const t = (i, o) => {
    const n = (i - 0.5) * 2 * u0;
    return [
      0.103 * V(n),
      0.055 + 0.062 * o + 0.011 * S(5 * n) * o,
      0.114 * S(n) - 0.017,
      0.65 + 0.16 * S(n * 7),
    ];
  };
  (e.sheet(f, R, 'iron', 34, 5, t, { minU: 13 }),
    e.piping(f, n1, (i) => t(i, 0.943), 0.003, 32),
    e.oval(f, d, [0, 0.084, 0.093], [0.039, 0.038, 0.012], 'iron'));
  for (const i of I) {
    for (let o = 0; o < 4; o++) {
      const n = (0.063 + o * 0.026) * i,
        r = l ? 0.289 - 0.025 * o : c ? 0.121 + o * 0.013 : 0.247 - 0.044 * o,
        p = [n * 1.26, r, -0.104 + 0.031 * o];
      (e.flow(
        f,
        l ? C : o % 2 ? d : L,
        [
          [i * 0.046, 0.066, 0.093, 0.013],
          [n, 0.115, 0.045, 0.018],
          [n * 1.03, 0.071 + r * 0.416, -0.036, 0.012],
          [...p, 0],
        ],
        'iron',
        8,
      ),
        l &&
          e.tip(
            f,
            o % 2 ? 9527382 : C,
            [n, 0.136, 0.016],
            [n * 1.314, r + 0.031, -0.048],
            0.012,
            [i * 0.031, 0, 0],
            'bone',
          ));
    }
    if (s.slim || s.type === 'gateEarth')
      for (let o = 0; o < 3; o++) {
        const n = i * (0.097 + o * 0.016),
          r = -0.123 + 0.043 * o;
        (e.tube(f, L, [n, 0.089, 0.016], [n, r, 0.027], 0.002),
          e.shape(
            f,
            o % 2 ? C : X,
            [
              [n, r + 0.029, 0.027, 0],
              [n, r, 0.027, 0.009],
              [n, r - 0.022, 0.027, 0],
            ],
            'iron',
            8,
          ));
      }
  }
}
function I2(e, s) {
  const { p: f, flow: a, shape: d, level: c, count: l } = e,
    t = (f.skull = e.joint(f.spine, [0, s.heavy ? 0.683 : 0.687, 0.041])),
    i = s.type === 'gateHeaven',
    o = i ? 14999241 : s.adm ? 5726308 : 3485754,
    n = i ? 10000787 : I0,
    r = s.slim ? 0.082 : s.heavy ? 0.092 : 0.088;
  (d(
    t,
    7167824,
    [
      [0, -0.091, 0.023, 0.037, 0.035],
      [0, -0.063, 0.002, r * 0.81, 0.072],
      [0, -0.011, -0.027, r * 0.993, 0.077],
      [0, 0.061, -0.027, r, 0.079],
      [0, 0.11, -0.026, 0],
    ],
    'skin',
    19,
  ),
    e.face(t, s.face, [0, -0.005, 0.015], [r, 0.103, 0.098]),
    e.anchor('mouth', t, [0, -0.056, 0.119]));
  for (const u of I)
    (e.oval(t, 9662297, [u * r, -0.007, -0.013], [0.014, 0.031, 0.019], 'skin', [0, 0, -u * 0.21]),
      c && e.oval(t, 5650739, [u * (r + 0.009), -0.005, -0.003], [0.009, 0.021, 0.009], 'skin'));
  d(
    t,
    n,
    [
      [0, -0.073, -0.057, 0.062, 0.051],
      [0, 0.004, -0.047, r + 0.006, 0.083],
      [0, 0.065, -0.014, r + 0.012, 0.093],
      [0, 0.109, -0.028, 0.076, 0.086],
      [0, 0.133, -0.041, 0.044, 0.06],
      [0, 0.137, -0.046, 0],
    ],
    'fur',
    19,
  );
  const p = l(12, 3),
    m = e.joint(t, [0, 0.024, -0.062]);
  for (const u of I) {
    for (let x = 0; x < p; x++) {
      const h = (x + 0.5) / p,
        g = u * (0.092 - h * 0.087),
        b = (0.012 + 0.003 * V(x)) * (16 / p) ** 0.68,
        v = (s.slim ? 0.564 : 0.391) + 0.114 * S(18 * h) + 0.06 * V(44 * h);
      a(
        m,
        x % 5 ? n : o,
        [
          [g, 0.063, -0.006, b * 0.73, b],
          [u * 0.116 * V((1 - h) * 1.72), -0.042, -0.073 * h, b * 1.256, b * 1.64],
          [u * 0.142 * V((1 - h) * 1.59), -0.209, -0.107 * h - 0.078, b, b * 1.36],
          [g * 1.87 + u * 0.031 * V(19 * h), -v, -0.191 - 0.141 * h - 0.044 * S(x), 0],
        ],
        'fur',
        6,
      );
    }
    for (let x = 0; x < (c ? 4 : 1); x++) {
      const h = 0.013 * x;
      a(
        t,
        x ? n : o,
        [
          [u * (r - 0.014), 0.066, 0.038 - h, 0.014],
          [u * r, 0.013, 0.036 - h, 0.011],
          [u * (r + 0.006), -0.082, 0.044 - h, 0.01],
          [u * (r + 0.049), -0.239 + x * 0.024, 0.012 - h, 0],
        ],
        'fur',
        6,
      );
    }
  }
  if (
    (e.animate(() => {
      const u = f.move;
      m.rotation.set(
        0.061 * S(u.time * 2.2) + 0.196 * u.run - 0.139 * u.swing,
        0.111 * V(u.time * 2.24) + 0.211 * u.slash,
        0,
      );
    }),
    !s.adm)
  ) {
    a(
      t,
      s.metal,
      [
        [0.1, 0.088, 0.02, 0.011],
        [0.086, 0.043, 0.048, 0.007],
        [0.071, 0.026, 0.076, 0.007],
        [0.073, -0.023, 0.072, 0.008],
        [0.053, -0.049, 0.087, 0.004],
        [0.038, -0.069, 0.086, 0],
      ],
      'iron',
      8,
    );
    for (let u = 0; u < 3; u++)
      e.tip(
        t,
        X,
        [0.071, -0.026 + 0.016 * u, 0.071],
        [0.117, 0.083 * u, -0.031],
        0.016,
        [0.019, 0.012, 0.026],
        'scale',
        0.38,
        [0, 1, 0],
      );
  }
  ((i || s.adm || s.type === 'gateThunder') && M2(e, s, t, n, o), s.adm ? $2(e, s, t) : A2(e, s, t));
}
const { sin: t0, cos: z0, PI: N0 } = Math;
function P2(e, s, f, a) {
  const { w: d, type: c, trim: l } = f,
    t = c === 'gateEarth',
    i = c === 'gateMountain',
    o = i ? 0.412 : t ? 0.324 : 0.285,
    n = i ? 3 : 2;
  for (let r = 0; r < n; r++) {
    const p = (u, x) => {
        const h = (u - 0.5) * 3.62,
          g = z0(h),
          b = z0(17 * u),
          v = o * (0.613 + 0.174 * x + 0.125 * r),
          w = i ? 0.247 * g * g : t ? -0.115 * g : 0.257 * (1 - u);
        return [
          a * (d * 0.784 + g * v),
          0.621 - 0.169 * x - 0.101 * r + w + 0.021 * b * x,
          -0.043 + t0(h) * v,
          0.57 + 0.36 * x + 0.128 * b,
        ];
      },
      m = s.lod(5, 8, 19);
    if (
      (s.panel(e.p.spine, r === 0 ? l : r === 1 ? f.cloth : f.deep, 'scale', m, s.lod(1, 2, 6), p, {
        back: a > 0,
        lined: e.level === 2,
      }),
      e.level &&
        s.panel(
          e.p.spine,
          H,
          'iron',
          m,
          1,
          (u, x) => {
            const h = p(u, 0.901 + 0.107 * x);
            return ((h[0] += a * 0.008), h);
          },
          { back: a > 0 },
        ),
      e.level === 2)
    )
      for (let u = 0; u < 8; u++) {
        const x = p((u + 0.5) / 8, 0.74);
        e.oval(e.p.spine, e0, [x[0] + a * 0.007, x[1], x[2]], [0.012, 0.011, 0.011], 'bone');
      }
  }
}
function W2(e, s, f, a) {
  const { type: d, adm: c } = f,
    l = d === 'gateWind',
    t = d === 'gateFire',
    i = d === 'gateHeaven',
    o = d === 'gateLake',
    n = d === 'gateWater',
    r = t ? 0.58 : 0.562,
    p = e.joint(e.p.spine, [a * f.w * 0.494, r, -0.127]),
    m = (g, b) => {
      const v = g * N0,
        w = 0.044 * z0(5 * v + 3 * b + a) + 0.019 * z0(v * 13 - 2 * b),
        j = t0(N0 * b),
        k = t0(v * 7) * b * b;
      let y, M, $;
      return (
        c
          ? ((y = 0.28 * g + (0.18 + 0.329 * g) * b + 0.097 * j),
            (M = b * (1.313 - 0.298 * g + 0.107 * t0(v * 4) + 0.043 * z0(v * 11))),
            ($ = 0.08 * g - 0.179 - 0.584 * b - 0.18 * j + 0.233 * g * b))
          : l
            ? ((y = 0.191 * g + 0.882 * b + 0.136 * t0(v) * j),
              (M = 0.621 * b - 0.312 * t0(N0 * b * 1.47) - 0.235 * g * b),
              ($ = 0.024 - 0.994 * b + 0.252 * g * b))
            : t
              ? ((y = 0.156 * g + 0.536 * b),
                (M = (0.749 - 0.963 * g) * b + 0.079 * k - 0.273 * j),
                ($ = 0.011 - 0.421 * b + 0.141 * g * b))
              : o
                ? ((y = 0.232 * g + (0.144 + 0.271 * g) * b),
                  (M = (0.741 - 0.396 * g + 0.105 * t0(5 * v)) * b - 0.091 * j),
                  ($ = 0.031 - 0.524 * b + 0.328 * g * b))
                : i
                  ? ((y = 0.164 * g + (0.114 + 0.497 * g) * b + 0.091 * j),
                    (M = (1.347 - 0.621 * g + 0.071 * z0(v * 7)) * b - 0.16 * j),
                    ($ = 0.047 - 0.673 * b + 0.138 * g * b))
                  : ((y = 0.153 * g + (0.438 + 0.247 * g) * b + 0.16 * t0(b * N0 * 2.14)),
                    (M = b * (1.186 - 0.312 * g + 0.157 * t0(v * 3))),
                    ($ = 0.046 - 0.916 * b + 0.307 * g * b)),
        [
          a * (y + 0.61 * w),
          0.084 * g - M + 0.293 * w,
          $ + w,
          0.72 + w * 5 + 0.149 * j - 0.16 * b * b,
          g,
          1 - b,
        ]
      );
    },
    u = c ? 10559777 : t ? 13781017 : n ? 2655146 : f.trim,
    x = s.lod(4, 7, 24),
    h = s.lod(3, 4, 13);
  if ((s.panel(p, u, 'plum', x, h, m, { back: a > 0, lined: !0 }), e.level))
    for (const g of [0, 0.944])
      s.panel(
        p,
        i || l ? e0 : H,
        'iron',
        1,
        h,
        (b, v) => {
          const w = m(g + b * 0.056, v);
          return ((w[2] -= 0.012), w);
        },
        { back: a > 0, lined: e.level === 2 },
      );
  if (e.level === 2) {
    for (const g of [0.853, 0.931])
      s.panel(
        p,
        H,
        'iron',
        x,
        1,
        (b, v) => {
          const w = m(b, g + 0.023 * v);
          return ((w[2] -= 0.019), w);
        },
        { back: a > 0, lined: !0 },
      );
    for (let g = 0; g < 6; g++) {
      const [b, v, w] = m((g + 0.5) / 6, 0.969);
      e.tip(
        p,
        c ? 13013056 : f.cloth,
        [b, v, w],
        [b + 0.035 * a, v - 0.111, w - 0.037],
        0.016,
        [0, 0, -0.027],
        'damask',
      );
    }
  }
  e.animate(() => {
    const { run: g, phase: b, time: v, cast: w, slash: j, dead: k } = e.p.move,
      y = 0.057 * t0(2.64 * v + a) + 0.084 * g * t0(b);
    p.rotation.set(
      0.221 * g + 0.083 * w + y,
      0.127 * j + a * y,
      a * (0.076 * g + 0.11 * w - 0.153 * k) + 0.73 * y,
    );
  });
}
function T2(e, s, f, a) {
  const { adm: d, w: c, trim: l, type: t } = f,
    i = t === 'gateLake',
    o = s.lod(1, 2, 5);
  for (let n = 0; n < o; n++) {
    const r = n / o,
      p = d ? 0.341 : i ? 0.271 : 0.246,
      m = a * (c * 0.691 + p * 0.997),
      u = i ? 0.582 - 0.177 * r : d ? 0.923 - 0.247 * r : 0.941 - 0.317 * r,
      x = [a * c * 0.708, 0.481, -0.006 - 0.049 * r],
      h = [m, u, -0.323 + 0.227 * r];
    (e.shape(
      e.p.spine,
      d ? (n % 2 ? H : 5539970) : n % 2 ? f.cloth : l,
      [
        [...x, 0.049, 0.043],
        [a * (c + 0.046), 0.641 - 0.139 * r, -0.076, 0.081, 0.042],
        [a * (c + 0.124), u - 0.044, -0.176 + 0.131 * r, 0.061, 0.03],
        [...h, 0],
      ],
      d ? 'scale' : 'plum',
      7,
      [0, 0, 1],
    ),
      e.level === 2 && e.tip(e.p.spine, H, x, h, 0.013, [0.041 * a, 0.085, 0.061], 'iron'));
  }
}
function B2(e, s) {
  const f = m1(e);
  for (const a of I)
    (s.heavy && !s.adm ? P2(e, f, s, a) : W2(e, f, s, a),
      (s.adm || s.type === 'gateFire' || s.type === 'gateLake') && T2(e, f, s, a));
}
const { sin: q, cos: i0, PI: p0 } = Math,
  d1 = (e) => q(73 * e + 3.2 * i0(15 * e)) * 0.56 + i0(107 * e + 1.314) * 0.29 + 0.15 * q(271 * e);
function L2(e, s) {
  const { sheet: f, piping: a, level: d } = e,
    c = e.joint(s, [0, 0.113, 0]);
  function l(o, n) {
    const r = o * 2 - 1,
      p = 1.246 - 0.18 * r * r + 0.133 * q(7.9 * o) + 0.041 * i0(18 * o),
      m = l0((n - 0.561) / 0.547),
      u = m * p0 * 0.697,
      x = 0.011 * d1(o) + 0.046 * q(o * 29),
      h = d1(0.731 * o + 0.143 * i0(7.731 * n) + 0.069 * r * n),
      g = 0.012 * h + 0.043 * q(16 * o + 8.1 * n),
      b = n * 1.44 - 0.302 * m + 0.103 * q(u),
      v =
        r * (0.202 + 0.584 * n + 0.147 * q(p0 * n)) - 0.323 * q(p0 * n * 0.868) + 0.21 * q(u) + 0.068 * r * x,
      w = -0.81 + p * b + m * (x - 0.153 * m) + 0.034 * r * q(10 * n),
      j = 0.194 - 0.474 * q(p0 * 0.774 * n) + g + 0.303 * (1 - i0(u)) + 0.083 * x,
      k = l0((n - 0.668 - 0.183 * h - 0.063 * q(27 * o)) / 0.246),
      y = 0.895 + 0.209 * q(87 * o - 7 * n) + 0.34 * h + 0.142 * i0(193 * o + n * 11),
      M = (0.083 + 0.426 * n + 0.228 * m) * y,
      $ = [M * (0.082 + 0.913 * k), M * (0.246 + 0.846 * k), M * (0.321 + 0.794 * k)];
    return [v, w, j, $, o * 3, n * 1.3];
  }
  const t = (o) => g1(o, c, (n, r) => l0((r + 0.126) / 0.511));
  t(f(s, 13231324, 'hide', 54, 32, l, { two: !0, gloss: 0.39 }));
  const i = e.count(19, 4);
  for (let o = 0; o < i; o++) {
    const n = (o + 0.5) / i,
      r = 0.932 + 0.123 * q(17 * o),
      p = 0.613 + 0.064 * q(o * 41.06) + 0.068 * i0(o * 3.84),
      m = (u) => {
        const x = p + (r - p) * u,
          h = n + 0.013 * q(8 * x + o * 3),
          [g, b, v] = l(h, x);
        return [g, b + 0.012 * u, v + 0.017 - 0.022 * u * u];
      };
    if (
      (t(
        a(
          s,
          o % 5 === 0 ? 7838865 : o % 4 === 1 ? 3431773 : 1389882,
          m,
          (u) => 0.003 + 0.008 * q(u * p0) ** 2,
          10,
          'skin',
          5,
        ),
      ),
      o % 2 === 0)
    ) {
      const u = (x) => {
        const [h, g, b] = l(n + 0.037 * q(3 * x), 0.705 + 0.302 * x);
        return [h + 0.052 * x, g + 0.061 * q(x * p0), b + 0.053 * x];
      };
      t(a(s, o % 3 ? 10399650 : 8231318, u, (x) => 0.003 + 0.014 * q(x * p0) ** 2, 10, 'bone', 6));
    }
  }
  for (let o = 0; o < (d === 2 ? 83 : d ? 9 : 4); o++) {
    const n = (0.41831 * o) % 1,
      r = (0.2731 * o) % 1,
      [p, m, u] = l(n, 0.802 + 0.163 * r),
      x = 0.004 + 0.013 * (1 - r) * (1 - r),
      h = [p + 0.116 * q(6 * o) * r, m + 0.027 + 0.106 * r + 0.069 * q(o * 11), u + 0.083 * r];
    t(
      e.shape(
        s,
        o % 3 ? 12241084 : 4683376,
        [
          [...h, 0],
          [h[0] + 0.004, h[1] + x * 1.36, h[2], x, x * 0.94],
          [h[0] + 0.008, h[1] + x * 2.87, h[2] - 0.003, 0],
        ],
        'skin',
        5,
      ),
    );
  }
  e.animate(() => {
    const { time: o, cast: n, rage: r, swing: p } = e.p.move;
    (c.rotation.set(0.107 * q(2.231 * o) + 0.229 * p, 0.056 * q(2.627 * o), 0.086 * i0(1.96 * o) - 0.126 * n),
      (c.scale.y = 1 + 0.059 * q(o * 3.163) + 0.191 * r));
  });
}
function H2(e, s) {
  const { p: f, flow: a } = e,
    d = e.joint(f.spine, [0.153, 0.149, -0.174]);
  a(
    d,
    7627082,
    [
      [0, 0, 0, 0.042],
      [0.173, 0.213, -0.024, 0.042],
      [0.299, 0.613, 0.014, 0.034],
      [0.421, 0.876, 0.172, 0.031],
      [0.513, 1.038, 0.431, 0.019],
      [0.537, 0.997, 0.694, 0.019],
      [0.501, 0.954, 0.731, 0.012],
      [0.486, 0.947, 0.713, 0],
    ],
    'bone',
    10,
  );
  for (let t = 0; t < 4; t++) {
    const i = 0.194 + 0.052 * t,
      o = 0.289 + 0.158 * t;
    e.tip(d, X, [i, o, 0.016], [i + 0.123, o + 0.095, -0.061], 0.027, [0.043, 0.034, 0.018], 'iron');
  }
  const c = e.joint(d, [0.502, 0.959, 0.729]);
  if (e.level) for (let t = 0; t < 3; t++) e.ring(c, R, [0, -0.173 - 0.063 * t, 0], 0.094, 0.004);
  const l = 8937787;
  for (let t = 0; t < 2; t++)
    e.ring(c, l, [0, -t * 0.045, 0], 0.031, 0.006, [0, t * p0 * 0.5, 0], [1, 1.24, 1]);
  e.shape(
    c,
    s.map((t) => t * 0.481),
    [
      [0, -0.147, 0, 0.052],
      [0, -0.191, 0, 0.078],
      [0, -0.26, 0, 0.084],
      [0, -0.311, 0, 0.068],
      [0, -0.331, 0, 0.041],
    ],
    'iron',
    12,
  );
  for (let t = 0; t < 8; t++) {
    const i = (t * p0) / 4,
      o = q(i),
      n = i0(i);
    (a(
      c,
      R,
      [
        [o * 0.081, -0.143, n * 0.081, 0.009],
        [o * 0.097, -0.21, n * 0.097, 0.008],
        [o * 0.099, -0.281, n * 0.099, 0.009],
        [o * 0.066, -0.332, n * 0.066, 0.009],
      ],
      'iron',
      7,
    ),
      e.tip(
        c,
        L,
        [o * 0.062, -0.149, n * 0.062],
        [o * 0.144, -0.105, n * 0.144],
        0.021,
        [0, -0.016, 0],
        'iron',
      ));
  }
  (e.shape(
    c,
    X,
    [
      [0, -0.057, 0, 0.014],
      [0, -0.082, 0, 0.041],
      [0, -0.129, 0, 0.101],
      [0, -0.138, 0, 0.126],
      [0, -0.159, 0, 0.097],
      [0, -0.171, 0, 0.046],
    ],
    'iron',
    16,
  ),
    e.shape(
      c,
      l,
      [
        [0, -0.304, 0, 0.064],
        [0, -0.322, 0, 0.107],
        [0, -0.349, 0, 0.083],
        [0, -0.371, 0, 0.032],
        [0, -0.406, 0, 0],
      ],
      'iron',
      12,
    ));
  for (let t = -2; t <= 2; t++)
    e.tip(c, t % 2 ? L : C, [0.005 * t, -0.378, 0], [0.017 * t, -0.53 + 0.029 * q(4 * t), 0.03], 0.008);
  (e.anchor('lantern', c, [0, -0.229, 0]),
    e.animate(() => {
      const t = f.move;
      c.rotation.set(
        -f.spine.rotation.x + 0.146 * q(t.time * 2.93),
        0.32 * i0(1.2 * t.time),
        0.194 * i0(t.time * 2.74) + 0.318 * t.cast,
      );
    }));
}
function U2(e, s, f) {
  (L2(e, s), H2(e, f));
}
const { sin: z, cos: B, PI: Z, abs: v1, max: O0 } = Math,
  v0 = 1846073,
  M0 = 3756363,
  F0 = 9873310,
  V0 = [0, 0, 1],
  q2 = [0, 1, 0];
function h0(e, s, f, a, d, c, l) {
  for (const t of I) {
    const i = [-0.116, t * 0.43, t * 0.199];
    (e.oval(s, I0, [t * a, d, c], [1.22 * l, 0.658 * l, 0.63 * l], 'hide', i),
      e.oval(s, f, [t * (a + 0.14 * l), d, c + l * 0.46], [0.64 * l, 0.328 * l, l * 0.197], 'hide', i),
      e.level &&
        (e.tip(
          s,
          X,
          [t * (a - 0.839 * l), d + 0.019 * l, c + 0.631 * l],
          [t * (a + 2.571 * l), d + 1.9 * l, c - 1.91 * l],
          0.59 * l,
          [0, 0.381 * l, 0.906 * l],
          'hide',
          0.65,
          [0, 1, 0],
        ),
        e.oval(s, k0, [t * (a + 0.156 * l), d, c + l * 0.665], [0.099 * l, 0.354 * l, 0.07 * l], 'hide', i)));
  }
}
function T0(e, s, f, a, d, c = R) {
  const l = (t, i) => {
    const [o, n, r, p = 1] = a(t, i),
      m = B(2 * Z * t * d + 0.437 * i);
    return [o, n, r + 0.012 * m * i, p * (0.69 + 0.126 * m + 0.196 * i), t * 1.36, i];
  };
  if ((e.sheet(s, f, 'skin', d * 4, 12, l, { two: !0 }), e.level))
    for (let t = 0; t <= d; t++)
      e.piping(
        s,
        c,
        (i) => l(t / d, i),
        (i) => 0.003 + 0.008 * (1 - i),
        10,
        'bone',
        5,
      );
}
function D2(e, s, f) {
  const d = (c, l) => {
    const t = (c - 0.5) * 2 * Z,
      i = z(Z * l) ** 0.439 * (0.302 - 0.144 * l + 0.018 * z(t * 8 + 3 * l) - 0.041 * E(l - 0.656, 0.09)),
      o = 0.463 - 0.784 * l;
    return [
      i * z(t),
      o,
      B(t) * i - 0.139 * (1 - l) ** 2,
      0.736 + 0.156 * z(t * 8 + 3 * l) + 0.133 * z(53 * c - 7 * l),
    ];
  };
  e.sheet(s, 5256531, 'hide', 39, 17, d, { flip: !0, minU: 14 });
  for (const c of I) {
    (e.flow(
      s,
      v0,
      [
        [c * 0.061, -0.221, 0.053, 0.072],
        [c * 0.157, -0.137, 0.109, 0.076],
        [c * 0.179, -0.069, 0.132, 0.083],
        [c * 0.194, 0.024, 0.054, 0.075],
        [c * 0.147, 0.221, 0.042, 0],
      ],
      'hide',
      10,
    ),
      e.flow(
        s,
        X,
        [
          [c * 0.082, -0.19, 0.153, 0.011],
          [c * 0.168, -0.135, 0.193, 0.019],
          [c * 0.251, -0.037, 0.094, 0.016],
          [c * 0.152, 0.123, 0.114, 0],
        ],
        'bone',
        7,
      ));
    for (let l = 0; l < 4; l++) {
      const t = e.joint(s, [c * 0.083, -0.188, -0.041 - l * 0.02]),
        i = 0.757 + 0.143 * B(l * 2.51 + c * 0.68),
        o = l % 2 ? 1 : -1,
        n = [
          [0, 0, 0, 0.139],
          [c * 0.26, -0.128, 0.062, 0.109],
          [c * 0.538, -0.021, -0.042, 0.088],
          [c * i, 0.134 * o, 0.011, 0.073],
          [c * (i + 0.184), 0.117 * o, 0.076, 0.064],
          [c * (i + 0.262), -0.051 * o, 0.08, 0.052],
          [c * (i + 0.208), -0.172 * o, 0.069, 0.043],
          [c * (i + 0.073), -0.177 * o, 0.135, 0.031],
          [c * (i + 0.02), -0.066 * o, 0.18, 0.02],
          [c * (i + 0.068), -0.018 * o, 0.181, 0.011],
          [c * (i + 0.133), -0.063 * o, 0.202, 0],
        ],
        r = s1(n, [1, 1, 3][e.level]);
      if (
        (e.shape(t, l % 2 ? 5256531 : v0, r, 'hide', 10, V0),
        e.shape(
          t,
          7491926,
          r.map(([p, m, u, x]) => [p, m, u + 0.74 * x, 0.361 * x, 0.538 * x]),
          'skin',
          5,
          V0,
        ),
        e.level)
      )
        for (let p = 1; p < r.length - 2; p++) {
          const [m, u, x, h] = r[p],
            g = m + (p % 2 ? -0.18 : 0.18) * h;
          e.shape(
            t,
            p % 5 ? 10713447 : X,
            [
              [g, u, x + 0.94 * h, 0.173 * h],
              [g, u, x + 1.19 * h, 0.297 * h],
              [g, u, x + 1.33 * h, 0.243 * h],
              [g, u, x + 1.089 * h, 0],
            ],
            'bone',
            5,
          );
        }
      e.animate(() => {
        const p = e.p.move;
        t.rotation.set(
          0.234 * z(p.time * 1.79 + l) + p.cast * 0.375,
          c * (0.085 * l - 0.148 * p.swing),
          c * (0.691 - l * 0.591 + 0.094 * z(1.88 * p.time + l * 1.76) + p.cast * 0.19),
        );
      });
    }
  }
  h0(e, s, f, 0.163, -0.083, 0.205, 0.036);
}
function w1(e, s, f) {
  const { flow: a, tip: d } = e,
    c = 4798005,
    l = 2629161,
    t = (i, o) => {
      const n = (i - 0.5) * Z * 2,
        r = z(n * 9 + 1.41 * o) + 0.65 * B(n * 26),
        p = z(Z * o) ** 0.541 * (0.922 + 0.057 * r + 0.042 * z(o * 19 + n * 4));
      return [z(n) * p * 0.676, 0.232 - o * 0.894, B(n) * p * 0.334, 0.789 + 0.112 * r];
    };
  e.sheet(s, c, 'scale', 48, 21, t, { flip: !0, minU: 16 });
  for (let i = -8; i <= 8; i++) {
    const o = i * 0.195,
      n = z(o),
      r = B(o),
      p = (h) => [
        n * (0.226 + 0.331 * h),
        -0.242 + r * (0.133 + 0.341 * h),
        0.284 - 0.174 * h * h + 0.041 * B(o * 4),
      ],
      [m, u, x] = p(1);
    (e.level && e.piping(s, 6246727, p, (h) => 0.014 + 0.024 * h, 9, 'bone', 6),
      d(
        s,
        i % 3 ? 8417891 : 7161923,
        [m * 0.88, u - 0.071, x],
        [m + 0.126 * n, u + 0.094 * r, x - 0.131],
        0.069,
        [0, 0.016, 0.026],
        'bone',
      ));
  }
  h0(e, s, f, 0.191, 0.016, 0.244, 0.046);
  for (const i of I) {
    for (let p = 0; p < 3; p++) {
      const m = i * (0.073 + 0.059 * p);
      a(
        s,
        X,
        [
          [m, 0.027, 0.219, 0.03],
          [m + 0.044 * i, -0.051, 0.261, 0.036],
          [m, -0.172, 0.346, 0.022],
          [m * 0.47, -0.161, 0.42, 0],
        ],
        'bone',
        7,
      );
    }
    for (let p = 0; p < 3; p++) {
      const m = -0.303 - p * 0.147,
        u = 0.719 - 0.092 * p;
      (a(
        s,
        l,
        [
          [i * 0.251, m, 0.029, 0.061],
          [i * u, m - 0.045, 0.079, 0.078],
          [i * (u + 0.022), m - 0.18, 0.256, 0.054],
          [i * (u - 0.162), m - 0.372, 0.427, 0],
        ],
        'scale',
        7,
      ),
        d(s, C, [i * u, m - 0.045, 0.079], [i * (u + 0.136), m - 0.016, 0.066], 0.054));
    }
    const o = e.joint(s, [i * 0.439, -0.169, 0.017]);
    a(
      o,
      l,
      [
        [0, 0, 0, 0.119],
        [i * 0.231, -0.094, 0.096, 0.114],
        [i * 0.347, -0.091, 0.212, 0.136],
        [i * 0.367, 0.184, 0.361, 0.116],
      ],
      'scale',
      8,
    );
    const n = e.joint(o, [i * 0.369, 0.147, 0.337]);
    (a(
      n,
      c,
      [
        [0, -0.066, 0, 0.063],
        [i * 0.052, 0.077, 0, 0.206, 0.163],
        [i * 0.121, 0.241, 0.023, 0.171, 0.145],
        [i * 0.186, 0.371, 0.032, 0.103],
        [i * 0.152, 0.536, 0.088, 0.069],
        [i * 0.053, 0.654, 0.117, 0],
      ],
      'scale',
      14,
    ),
      d(
        n,
        11898736,
        [i * 0.161, 0.494, 0.055],
        [i * 0.041, 0.679, 0.14],
        0.051,
        [i * 0.025, 0, 0.018],
        'bone',
      ));
    const r = e.joint(n, [-i * 0.027, 0.187, 0.048]);
    a(
      r,
      9659216,
      [
        [0, 0, 0, 0.102],
        [-i * 0.092, 0.137, 0.032, 0.086],
        [-i * 0.083, 0.271, 0.049, 0.049],
        [0, 0.376, 0.089, 0],
      ],
      'bone',
      11,
    );
    for (let p = 0; p < 5; p++)
      (d(
        n,
        p % 2 ? X : L,
        [i * 0.202, 0.085 + 0.058 * p, 0.014],
        [i * (0.322 + 0.05 * z(p)), 0.109 + 0.079 * p, 0],
        0.043,
      ),
        d(r, C, [-i * 0.066, 0.104 + 0.04 * p, 0.043], [i * 0.027, 0.092 + 0.047 * p, 0.05], 0.023));
    if (e.level)
      for (let p = 0; p < 6; p++) {
        const m = 0.011 + p * 0.047;
        e.flow(
          n,
          R,
          [
            [i * 0.047, 0.018, 0.101, 0.013],
            [i * m, 0.151, 0.173 - 0.042 * p * 0.172, 0.016],
            [i * (0.097 + m * 0.644), 0.303, 0.121, 0.018],
            [i * 0.163, 0.409, 0.117, 0],
          ],
          'bone',
          6,
        );
      }
    e.animate(() => {
      const p = e.p.move;
      ((o.rotation.x = 0.143 * z(2 * p.time + i) + 0.56 * p.swing),
        (n.rotation.z = -i * (0.214 + 0.18 * p.cast)),
        (r.rotation.z = i * (0.145 + 0.135 * z(3.4 * p.time + i) + 0.42 * p.cast - 0.23 * p.swing)));
    });
  }
}
function R2(e, s, f) {
  const { tip: a, shape: d, flow: c } = e,
    l = 1721670,
    t = 7838598,
    o = s1(
      [
        [-0.562, -0.982, -0.067, 0],
        [-0.317, -0.815, -0.013, 0.082],
        [0.124, -0.814, 0.022, 0.118],
        [0.317, -0.648, 0.034, 0.157],
        [0.087, -0.447, -0.015, 0.174],
        [0.103, -0.143, -0.033, 0.171],
        [0.251, 0.123, -0.016, 0.161],
        [0.529, 0.196, 0.117, 0.154],
        [0.691, 0.073, 0.323, 0.143],
        [0.717, -0.102, 0.52, 0.123],
      ],
      [1, 2, 4][e.level],
    );
  (d(s, l, o, 'scale', 17, V0),
    d(
      s,
      t,
      o.map(([r, p, m, u]) => [r, p, m + u * 0.79, u * 0.361, u * 0.62]),
      'scale',
      8,
      V0,
    ));
  for (let r = 3; r < o.length - 1; r++) {
    const [p, m, u, x] = o[r],
      h = O0(0, r / [1, 2, 4][e.level] - 4) * 0.72 - 1.17,
      g = z(h),
      b = B(h),
      v = 0.237 + 0.074 * B(r * 3.417);
    c(
      s,
      r % 4 ? L : X,
      [
        [p + 0.083 * g, m + 0.083 * b, u, x * 0.349],
        [p + v * 0.785 * g, m + v * 0.785 * b, u - 0.107, x * 0.281],
        [p + v * g - 0.084 * b, m + v * b + 0.084 * g, u - 0.213, 0],
      ],
      'bone',
      6,
    );
  }
  const n = e.joint(s, [0.708, -0.072, 0.46]);
  (c(
    n,
    v0,
    [
      [0, 0.061, -0.109, 0.127],
      [0, 0, 0.016, 0.193],
      [0, -0.052, 0.177, 0.167, 0.096],
      [0, -0.071, 0.293, 0.127, 0.061],
      [0, -0.101, 0.364, 0.069, 0.037],
      [0, -0.107, 0.37, 0],
    ],
    'scale',
    16,
  ),
    c(
      n,
      t,
      [
        [0, -0.064, 0.019, 0.101],
        [0, -0.168, 0.12, 0.117, 0.076],
        [0, -0.259, 0.295, 0.102, 0.036],
        [0, -0.242, 0.384, 0],
      ],
      'hide',
      9,
    ),
    h0(e, n, f, 0.122, 0.009, 0.183, 0.038));
  for (const r of I) {
    c(
      n,
      L,
      [
        [r * 0.076, 0.06, 0, 0.048],
        [r * 0.156, 0.149, -0.105, 0.038],
        [r * 0.109, 0.172, -0.183, 0.027],
        [r * 0.206, 0.301, -0.34, 0],
      ],
      'bone',
      8,
    );
    for (let p = 0; p < 6; p++) {
      const m = r * (0.115 - p * 0.012);
      (a(
        n,
        C,
        [m, -0.094, 0.196 + p * 0.024],
        [m, -0.151 - 0.024 * z(p), 0.203 + p * 0.024],
        0.011,
        [0, 0, 0.013],
        'bone',
      ),
        a(n, C, [m, -0.232, 0.226 + p * 0.023], [m, -0.187, 0.219 + p * 0.023], 0.01, [0, 0, 0.012], 'bone'));
    }
    c(
      n,
      L,
      [
        [r * 0.071, -0.096, 0.317, 0.019],
        [r * 0.26, -0.165, 0.29, 0.017],
        [r * 0.342, -0.381, 0.063, 0.011],
        [r * 0.122, -0.616, -0.107, 0],
      ],
      'bone',
      6,
    );
    for (let p = 0; p < 5; p++)
      a(
        n,
        p % 2 ? x0 : R,
        [r * 0.118, -0.04 * p, 0.065],
        [r * (0.334 - p * 0.025), 0.131 - 0.077 * p, -0.133],
        0.052,
        [0, 0.031, 0],
        'iron',
        0.437,
        q2,
      );
  }
  e.animate(() => {
    n.rotation.set(0.063 * z(e.p.move.time * 3.4) + e.p.move.swing * 0.245, -0.29, 0);
  });
}
function F2(e, s, f) {
  const { tip: a, flow: d } = e;
  (d(
    s,
    M0,
    [
      [0, -0.538, 0, 0.023],
      [0, -0.266, 0, 0.16, 0.093],
      [0, 0.028, 0, 0.278, 0.151],
      [0, 0.211, 0, 0.291, 0.106],
      [0, 0.303, 0.023, 0.153, 0.061],
      [0, 0.306, 0.023, 0],
    ],
    'hide',
    16,
  ),
    h0(e, s, f, 0.219, 0.178, 0.081, 0.043));
  for (const l of I) {
    d(
      s,
      F0,
      [
        [l * 0.174, 0.169, 0, 0.073],
        [l * 0.293, 0.298, 0, 0.061],
        [l * 0.244, 0.442, 0.011, 0.029],
        [l * 0.184, 0.363, 0.053, 0],
      ],
      'skin',
      8,
    );
    const t = e.joint(s, [l * 0.129, 0, 0]),
      i = (o, n) => {
        const r = 0.683 * (1 - n) ** 0.934 * (1 + 0.113 * z(9 * n)),
          p = 0.143 * B(6 * n + 0.61) - 0.024 * n + 0.113 * n * n;
        return [
          l * n * 1.23,
          0.273 - 0.723 * n ** 1.65 - o * r,
          p - 0.064 * z(4 * o) * n,
          0.926 + 0.197 * B(11 * n) + 0.21 * B(19 * o),
        ];
      };
    if (
      (T0(e, t, 6068364, i, 11, M0),
      e.piping(
        t,
        F0,
        (o) => i(0, o),
        (o) => 0.027 * (1 - o),
        24,
        'skin',
      ),
      e.level)
    )
      for (let o = 0; o < 4; o++)
        e.piping(
          t,
          o === 0 ? C : v0,
          (n) => i(0.154 + 0.601 * n, 0.083 + o * 0.048 + 0.191 * n),
          0.009,
          11,
          'skin',
        );
    if (e.level === 2)
      for (let o = 0; o < 31; o++) {
        const n = (o * 0.3198) % 1,
          r = 0.16 + 0.627 * ((o * 0.94) % 1),
          [p, m, u] = i(n, r),
          x = 0.005 + 0.006 * z(17 * o) ** 2;
        e.shape(
          t,
          F0,
          [
            [p, m + x, u, 0],
            [p, m, u + 0.013, x],
            [p, m - x, u, 0],
          ],
          'bone',
          5,
        );
      }
    e.animate(() => {
      const o = e.p.move;
      t.rotation.y = l * (0.361 * z(o.time * 2.88) - 0.391 * o.cast);
    });
  }
  const c = e.joint(s, [0, -0.4, 0]);
  d(
    c,
    M0,
    [
      [0, 0, 0, 0.059],
      [0.15, -0.421, -0.12, 0.048],
      [0.604, -0.621, -0.181, 0.025],
      [0.894, -0.853, -0.351, 0.019],
      [0.962, -1.123, -0.491, 0],
    ],
    'skin',
    9,
  );
  for (let l = -2; l <= 2; l++)
    a(
      c,
      l ? M0 : F0,
      [0.858, -0.828, -0.293],
      [1.117 + 0.062 * l, -1.317 + 0.053 * l, -0.462],
      0.046,
      [0.099, 0, 0],
      'plum',
      0.22,
    );
  e.animate(() => {
    c.rotation.y = 0.217 * z(e.p.move.time * 2.48);
  });
}
function X2(e, s, f) {
  const { flow: a, tip: d } = e,
    c = 8400161,
    l = 11493431;
  (a(
    s,
    c,
    [
      [0, -0.583, -0.09, 0.051],
      [0, -0.239, -0.061, 0.233, 0.181],
      [0, 0.071, 0.059, 0.187, 0.199],
      [0, 0.101, 0.229, 0.139, 0.134],
      [0, 0.039, 0.306, 0.039],
    ],
    'scale',
    17,
  ),
    h0(e, s, f, 0.124, 0.121, 0.242, 0.038));
  for (let t = -6; t <= 6; t++)
    a(
      s,
      t % 3 ? c : L,
      [
        [0.012 * t, 0.087, 0.046, 0.029],
        [0.034 * t, 0.271, 0.079, 0.039],
        [0.066 * t, 0.437 - 0.004 * t * t, -0.074, 0.018],
        [t * 0.086, 0.69 - 0.008 * t * t, -0.297, 0],
      ],
      'bone',
      6,
    );
  for (const t of I) {
    const i = e.joint(s, [t * 0.117, -0.127, 0]),
      o = (n, r) => {
        const p = n * 2.046 - 0.925 + 0.226 * z(r * 3.11),
          m = 0.736 + 0.164 * B(3 * p) + 0.058 * z(51 * n + 0.21) + 0.054 * z(29 * n),
          u = 0.65 + 0.77 * E(r - 0.346 + 0.035 * B(14 * n), 0.052) + 0.517 * E(r - 0.784, 0.069);
        return [t * r * m * B(p), r * m * z(p), 0.112 * z(r * 3) - 0.241 * r * r + 0.057 * B(28 * n) * r, u];
      };
    T0(e, i, c, o, 13, l);
    for (let n = 0; n < 11; n++) {
      const r = n / 10,
        p = r * 2.031 - 0.941,
        [m, u, x] = o(r, 0.768),
        h = -0.29 - 0.081 * z(n * 2.45);
      a(
        i,
        n % 2 ? l : L,
        [
          [0, 0, 0, 0.014],
          [m * 0.618, u * 0.62, x + 0.058, 0.023],
          [m, u, x, 0.016],
          [t * (0.89 + 0.079 * z(n * 4)) * B(p), (0.976 + 0.11 * B(n)) * z(p), h, 0],
        ],
        'bone',
        6,
      );
    }
    for (let n = 0; n < 3; n++)
      d(
        s,
        l,
        [t * 0.11, 0.051, 0.173],
        [t * (0.302 - 0.044 * n), -0.184 - 0.058 * n, 0.304],
        0.023,
        [0, 0, 0.059],
        'bone',
      );
    e.animate(() => {
      i.rotation.y = t * (0.127 * z(3 * e.p.move.time) + e.p.move.cast * 0.492);
    });
  }
  a(
    s,
    v0,
    [
      [0, 0.064, 0.263, 0.091, 0.053],
      [0, 0.027, 0.316, 0.124, 0.032],
      [0, -0.007, 0.323, 0.075, 0.021],
      [0, -0.05, 0.266, 0],
    ],
    'hide',
    8,
  );
}
function y1(e, s, f) {
  const { flow: a, sheet: d } = e;
  d(
    s,
    4281418,
    'scale',
    46,
    24,
    (t, i) => {
      const o = (t - 0.5) * Z * 2,
        r = z(i * Z) ** 0.619 * (0.951 + 0.049 * B(23 * o) * E(i - 0.5, 0.134) + 0.026 * B(8 * o + 11 * i));
      return [
        z(o) * r * 0.624,
        -0.221 + i * 1.314 - 0.632,
        B(o) * r * 0.327,
        0.713 + 0.132 * B(o * 12) + 0.166 * z(23 * i),
      ];
    },
    { minU: 13 },
  );
  for (let t = -2; t <= 2; t++)
    for (let i = -2; i <= 2; i++) {
      if (t * t + i * i > 5) continue;
      const o = 0.211 * t,
        n = 0.233 * i + 0.061 * z(t * Z * 0.5),
        r = 0.302 * Math.sqrt(O0(0, 1 - 0.146 * t * t - 0.128 * i * i));
      e.shape(
        s,
        (t + i) % 2 ? 3426112 : 5331009,
        [
          [o, n - 0.25, -r + 0.058, 0.144, 0.173],
          [o, n - 0.25, -r - 0.029, 0.146, 0.146],
          [o * 0.937, n * 0.92 - 0.25, -r - 0.069, 0],
        ],
        'scale',
        7,
      );
    }
  for (const t of I) {
    e.piping(
      s,
      R,
      (n) => [t * z(Z * n) * 0.594, -0.224 + 0.647 * B(Z * n), 0.025],
      (n) => 0.027 + 0.013 * z(41 * n),
      26,
      'bone',
    );
    const i = e.joint(s, [t * 0.428, -0.223, 0.023]);
    (T0(
      e,
      i,
      5728346,
      (n, r) => {
        const p = 0.637 * r + 0.137 * z(Z * r);
        return [
          t * p,
          0.124 - 0.703 * r * r - 0.273 * n * (1 - 0.57 * r) - 0.091 * z(7.24 * r) * n,
          0.016 + 0.142 * r + 0.106 * z(n * 3),
          0.632 + 0.137 * B(26 * n),
        ];
      },
      8,
      X,
    ),
      e.animate(() => {
        i.rotation.z = t * (0.173 * z(2.3 * e.p.move.time) + e.p.move.cast * 0.484);
      }));
  }
  a(
    s,
    6383176,
    [
      [0.152, -0.143, 0, 0.171],
      [0.386, 0.017, 0.204, 0.152],
      [0.538, 0.063, 0.389, 0.136],
      [0.571, -0.032, 0.524, 0.116],
    ],
    'scale',
  );
  const l = e.joint(s, [0.568, -0.017, 0.489]);
  (a(
    l,
    M0,
    [
      [0, 0.025, -0.123, 0.109],
      [0, 0.03, 0.003, 0.177, 0.15],
      [0, 0.011, 0.141, 0.188, 0.126],
      [0, 0.005, 0.236, 0.123, 0.083],
      [0, -0.025, 0.302, 0.059, 0.048],
      [0, -0.059, 0.326, 0],
    ],
    'scale',
    16,
  ),
    a(
      l,
      R,
      [
        [0, 0.06, 0.182, 0.115, 0.05],
        [0, 0.039, 0.261, 0.077, 0.064],
        [0, -0.072, 0.344, 0.039, 0.027],
        [0, -0.121, 0.318, 0],
      ],
      'bone',
      10,
    ),
    a(
      l,
      X,
      [
        [0, -0.061, 0.08, 0.116, 0.058],
        [0, -0.106, 0.209, 0.102, 0.073],
        [0, -0.117, 0.316, 0],
      ],
      'bone',
      9,
    ),
    h0(e, l, f, 0.122, 0.025, 0.219, 0.032),
    e.animate(() => {
      l.rotation.x = 0.069 * z(e.p.move.time * 2) + 0.49 * e.p.move.swing;
    }));
}
function k1(e, s, f) {
  const { flow: a } = e,
    d = 9780526,
    c = e.joint(s, [0.839, 0, 0]),
    l = (o, n) => {
      const r = o * 2 * Z,
        p = z(Z * (0.083 + n * 0.901)) ** 0.75 * (1.19 - 0.482 * n),
        m = 0.141 + 0.817 * l0((B(3 * r + 11 * n + z(22 * n)) + 0.263 * z(17 * r + 0.082 * n) + 0.097) * 3);
      return [
        z(r) * p * 0.167 - n * n * 0.214,
        B(r) * p * 0.226 + 0.099 * n * n,
        0.468 - n * 0.976,
        [0.722, 0.421 * m, 0.319 * m],
        o * 2,
        n,
      ];
    };
  (e.sheet(c, 16112322, 'hide', 29, 29, l, { minU: 11 }), h0(e, c, f, 0.118, 0.035, 0.331, 0.028));
  for (const o of I)
    (a(
      c,
      R,
      [
        [o * 0.049, 0, 0.423, 0.013],
        [o * 0.113, -0.041, 0.476, 0.009],
        [o * 0.184, -0.139, 0.416, 0.006],
        [o * 0.229, -0.233, 0.234, 0],
      ],
      'skin',
      6,
    ),
      T0(
        e,
        c,
        11040860,
        (n, r) => [
          o * (0.127 + 0.211 * r - 0.048 * z(r * 6)),
          0.047 - 0.061 * r - 0.061 * n,
          0.167 - 0.315 * r - 0.167 * n,
        ],
        5,
        12757140,
      ));
  e.flow(
    c,
    d,
    [
      [0, 0.146, 0.231, 0.016],
      [0, 0.216, 0.046, 0.071],
      [-0.108, 0.227, -0.27, 0.071],
      [-0.186, 0.297, -0.427, 0],
    ],
    'skin',
    8,
  );
  const t = e.joint(c, [-0.201, 0.098, -0.472]);
  (T0(
    e,
    t,
    8295586,
    (o, n) => {
      const r = -n * (0.621 + 0.317 * v1(o - 0.5) + 0.116 * z(11 * o)),
        p = (o - 0.5) * (0.074 + 0.636 * n) + 0.044 * B(6 * n),
        m = -0.432 * z(2.51 * n) * (0.716 + 0.133 * B(11 * o)) + 0.127 * n * n;
      return [r, p, m, 0.86 + 0.196 * z(21 * o)];
    },
    14,
    12821377,
  ),
    e.animate(() => {
      const o = e.p.move;
      (s.rotation.set(0.716 + 0.1 * z(2 * o.time), 0.714 * o.time + o.cast * 1.47, 0, 'XYZ'),
        (t.rotation.y = 0.213 * z(5.13 * o.time)),
        (c.rotation.z = 0.236 * z(o.time * 3.11)));
    }));
}
function J0(e, s, f) {
  const a = (d, c) => {
    const l = (d - 0.5) * Z * 2,
      t = O0(0, B(l)),
      i = 0.032 + 0.413 * z(Z * c ** 0.562) ** 0.623 * (1 - 0.553 * c),
      o = 0.011 * B(46 * l) * t * E(c - 0.317, 0.294),
      n = i + o,
      r = l0((t - 0.285) * 1.65) * l0((c - 0.071) / 0.09),
      p = 0.872 + 0.127 * z(57 * d + 23 * c);
    return [
      z(l) * n,
      0.397 - c * 1.854,
      B(l) * n * 0.814 + 0.181 * c * c + 0.074 * t,
      [(0.075 + 0.36 * r) * p, (0.126 + 0.381 * r) * p, (0.162 + 0.323 * r) * p],
      d * 2,
      c,
    ];
  };
  if ((e.sheet(s, 11846089, 'hide', 53, 28, a, { flip: !0, minU: 15 }), e.level))
    for (let d = 0; d < 58; d++) {
      const c = (d * 0.6291) % 1,
        l = 0.079 + 0.41 * ((d * 0.3157) % 1),
        [t, i, o] = a(c, l),
        n = 0.007 + 0.012 * v1(z(d * 35.69));
      e.shape(
        s,
        d % 3 ? 5661547 : 9145214,
        [
          [t, i + n, o, 0],
          [t, i, o, n],
          [t, i - n, o, 0],
        ],
        'bone',
        5,
      );
    }
  for (let d = -6; d <= 6; d++) {
    const c = d * 0.018;
    (e.level || d % 2 === 0) &&
      e.piping(
        s,
        d % 2 ? 4412501 : 6912375,
        (l) => a(0.5 + c * (1 - 0.413 * l), 0.131 + 0.576 * l),
        (l) => 0.011 - 0.007 * l,
        17,
        'skin',
      );
  }
  e.piping(s, v0, (d) => a(0.286 + 0.428 * d, 0.152 + 0.024 * z(d * Z)), 0.017, 21, 'hide');
  for (const d of I)
    e.flow(
      s,
      v0,
      [
        [d * 0.277, 0.193, 0.089, 0.047],
        [d * 0.314, 0.121, 0.166, 0.057],
        [d * 0.351, 0.058, 0.183, 0.036],
        [d * 0.372, 0.016, 0.076, 0],
      ],
      'hide',
      8,
    );
  h0(e, s, f, 0.348, 0.075, 0.166, 0.047);
  for (const d of I) {
    const c = e.joint(s, [d * 0.274, -0.223, 0.047]),
      l = (t, i) => {
        const o = z(Z * i) ** 0.43,
          n = 0.317 * z(i * 2.63) - 0.483 * i * i - 0.094;
        return [
          d * (0.028 + 0.984 * i),
          n + (t - 0.5) * 0.356 * o,
          0.044 + 0.133 * i + 0.058 * z(Z * t),
          0.517 + 0.393 * t,
        ];
      };
    (T0(e, c, 8294292, l, 7, 5332322),
      e.piping(
        c,
        F0,
        (t) => l(0.968, t),
        (t) => 0.017 + 0.012 * z(28 * t),
        23,
        'skin',
      ),
      e.tip(s, M0, [0, -1.24, 0.117], [d * 0.485, -1.565, 0.246], 0.16, [d * 0.114, 0.135, 0], 'skin'),
      e.animate(() => {
        c.rotation.z = d * (0.123 + 0.162 * z(e.p.move.time * 2.14) + 0.49 * e.p.move.cast);
      }));
  }
}
const _2 = {
  gateWater: [D2, 1.011, -0.284, 0.801],
  gateMountain: [w1, 0.901, -0.274, 0.86],
  gateThunder: [R2, 0.987, -0.28, 0.86],
  gateWind: [F2, 1.157, -0.424, 0.792],
  gateFire: [X2, 1.037, -0.292, 0.813],
  gateEarth: [y1, 0.889, -0.289, 0.926],
  gateLake: [k1, 0.392, 0, 0.927],
  gateHeaven: [J0, 1.246, -0.537, 0.898],
  tideAdmiral: [U2, 0.702, -0.378, 0.917],
};
function E2(e, { type: s, light: f }) {
  const [a, d, c, l] = _2[s],
    t = a === w1 || a === y1,
    i = e.joint(e.p.spine, [a === J0 ? 0.237 : 0, d, c]);
  (i.scale.setScalar(l),
    a(e, i, f),
    e.animate(() => {
      const o = e.p.move;
      i.position.y = d + 0.039 * z(2.41 * o.time) + 0.166 * o.cast + 0.107 * (o.rage || 0) - 0.247 * o.dead;
      const n = t ? O0(0, o.swing) : 0;
      ((i.position.y += 0.171 * n),
        (i.position.z = c + 0.131 * o.swing - 0.369 * n),
        a === J0
          ? i.rotation.set(
              0.261 - 0.21 * o.swing,
              1.146 + 0.114 * z(o.time * 1.6),
              -0.878 + 0.109 * B(o.time * 2) + 0.141 * o.cast,
              'ZXY',
            )
          : a !== k1 &&
            i.rotation.set(0.072 * B(o.time * 2) - 0.29 * o.swing, 0.078 * z(o.time * 1.6), 0.083 * o.slash));
    }));
}
const j1 = {
  gateWater: [0.216, 0.943, 2117252, 7647174, [0.119, 0.819, 1.34], 'warrior', 'waves', 2, 1.78],
  gateMountain: [0.277, 0.934, 4929881, 10587055, [1.01, 0.624, 1.16], 'chief', 'bull', 4, 1.94],
  gateThunder: [0.245, 0.935, 1401683, 4830365, [0.694, 1.09, 1.43], 'khan', 'dragon', 1, 1.86],
  gateWind: [0.193, 0.964, 4227442, 11196607, [0.23, 1.142, 0.81], 'lady', 'floral', 6, 1.72],
  gateFire: [0.199, 0.943, 9970712, 14578744, [1.86, 0.477, 0.116], 'widow', 'sun', 5, 1.75],
  gateEarth: [0.25, 0.932, 8867869, 14459206, [1.52, 0.83, 0.171], 'widow', 'lion', 0, 1.91],
  gateLake: [0.197, 0.922, 9713495, 14914203, [1.34, 0.315, 0.479], 'lady', 'floral', 3, 1.84],
  gateHeaven: [0.224, 0.949, 3425146, 13159908, [0.537, 0.944, 1.48], 'seer', 'dragon', 7, 1.81],
  tideAdmiral: [0.276, 0.961, 1518132, 2522238, [0.106, 1.196, 0.813], 'wraith', 'demon', null, 2.02],
};
function Y2(e, s) {
  const [f, a, d, c, l, t, i, o, n] = j1[s],
    r = s === 'tideAdmiral',
    p = f < 0.203,
    m = f > 0.24,
    u = 0.043 + 0.423 * f,
    x = {
      w: f,
      y: a,
      d: u,
      cloth: d,
      trim: c,
      light: l,
      face: t,
      emblem: i,
      trigram: o,
      type: s,
      adm: r,
      slim: p,
      heavy: m,
      deep: r ? 1123377 : 1517109,
      metal: r ? 12817228 : 11240018,
    },
    h = a2(e, x),
    { spine: g, move: b } = e.p;
  (m2(h, x), h2(h, x), I2(h, x));
  const v = s === 'gateMountain' ? -0.18 : r ? 0.229 : 0.123;
  e.animate(() => {
    const { run: w, swing: j, phase: k, time: y, rage: M, cast: $ } = b,
      W = Math.sin(y * 1.962);
    ((g.rotation.x += (r ? 0.128 : m ? 0.092 : 0.039) + 0.017 * W + 0.041 * M),
      (g.rotation.y += v * (1 - 0.548 * w) + 0.064 * Math.sin(k) * w),
      (g.rotation.z += 0.034 + 0.019 * W - 0.063 * $),
      (e.p.skull.rotation.x += 0.051 - 0.042 * j - 0.076 * M),
      (e.p.skull.rotation.y -= v * 0.851),
      (e.p.skull.rotation.z -= 0.031));
  });
  for (const w of I) j2(h, x, w);
  return (B2(e, x), E2(h, x), { y: a, scale: n, hz: m ? 1.58 : p ? 1.91 : 1.726, bounce: m ? 0.026 : 0.041 });
}
const ie = [...h1, 'tideGull', ...Object.keys(j1)];
function se(e, s) {
  if (h1.has(s)) return V1(e, s);
  if (s === 'tideGull') return B1(e);
  const f = Y2(e, s);
  if (((f.scale *= s === 'tideAdmiral' ? 1.183 : 1.143), s === 'tideAdmiral'))
    return ((f.bind = r1(e, s)), f);
  let a = !1;
  const d = r1(e, s, (c, l) => a || (!l.wild && c.near(l.pos, 13)));
  return (
    (f.bind = (c) => {
      ((c.onWake = () => {
        ((a = !0), delete c.onWake);
      }),
        d(c));
    }),
    f
  );
}
export { se as build, h1 as painted, ie as roster };
