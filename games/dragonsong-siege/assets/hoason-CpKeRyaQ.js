const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      'assets/twilight-CTE5NF0u.js',
      'assets/three.module-DmVVhVvg.js',
      'assets/map-BTntZ7Ml.js',
      'assets/changbaiLook-BCefswYW.js',
      'assets/field-PjvKIDgU.js',
      'assets/cinderAssets-BjOfoaHH.js',
      'assets/firelight-BSdzo6cN.js',
      'assets/toon-mYFpz2Z5.js',
      'assets/stone-TEwUz6Hs.js',
    ]),
) => i.map((i) => d[i]);
import { _ as Vi } from './preload-helper-ckwbz45p.js';
import {
  F as G1,
  g as O0,
  G as le,
  b as X0,
  V as Co,
  a as wo,
  P as Pe,
  q as Ec,
  ax as Vn,
  I as Zl,
  as as Ol,
  Q as Ft,
  t as Rn,
  B as Do,
  k as Dt,
  j as At,
  ad as Os,
  i as Bi,
  E as ji,
  aU as xe,
  T as Va,
  c as st,
  X as fr,
  l as J0,
  S as Qs,
  d as vt,
  D as Ba,
  a2 as Ri,
  a3 as Hi,
  n as Ui,
  Y as Qi,
  e as Ht,
  C as Wl,
  az as Ji,
  aC as Oe,
  M as cs,
  A as Ki,
  aV as t2,
  aH as o2,
} from './three.module-DmVVhVvg.js';
import { i as n2, r as tt, t as Tn, f as e2, e as s2, a as We, o as Fe, p as qc } from './toon-mYFpz2Z5.js';
import { t as Fl, p as Vl, a as a2, h as ho, b as c2, l as r2 } from './passWoods-B-KZTmgu.js';
import { s as l2 } from './mergeScenery-DRBigSk7.js';
import { s as i2 } from './battleView-DuvLsIHW.js';
import { m as f2 } from './resolve-C556_1NC.js';
import { M as h2, Y as ea, e as u2, H as d2, Z as Is, _ as Lo, $ as p2 } from './map-BTntZ7Ml.js';
import { f as $n } from './stone-TEwUz6Hs.js';
import {
  makeCanvas as Hn,
  canvasTex as Ve,
  mat4 as k0,
  instancedChunksHull as sa,
  mergeGeos as zo,
  C as wt,
  boxGeo as nt,
  matBetween as Qt,
  cylY as Jt,
  pineGeo as m2,
  instancedChunks as x2,
} from './world-CfRIBNY1.js';
import { e as M2, g as Zr, s as ws, i as Or } from './changbaiLook-BCefswYW.js';
import { N as Wr } from './fx-SsD-wn0D.js';
import { p as b2 } from './passWeather-B1jDYkiz.js';
import './elements-QiB4Q42q.js';
import './cinderAssets-BjOfoaHH.js';
import './winterBanner-BrmZ5tN0.js';
import './passLanes-CF3-DP1V.js';
function w2(t = !1) {
  const o = [],
    s = [],
    a = new G1(),
    i = new O0(),
    n = new G1();
  let e;
  return {
    landscape(c) {
      return (
        c.traverse((r) => {
          !r.isMesh ||
            r.userData.isOutline ||
            (t && (r.updateMatrix(), (r.matrixAutoUpdate = !1)),
            r.geometry.index || n2(r.geometry),
            o.push(r));
        }),
        c
      );
    },
    instances(c) {
      return (
        s.push(Fl(c, 0, !1, !1, t)),
        c.traverse((r) => {
          (r.updateMatrix(), (r.matrixAutoUpdate = !1));
        }),
        c
      );
    },
    cull(c, r, l, f) {
      (a.setFromProjectionMatrix(i.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)),
        (e ??= l2({ visible: !0, children: o }, !0)),
        e(a, l, r));
      const h = f && r ? i2(a, r, n) : null;
      for (const d of s) d(a, r, null, h);
      return h;
    },
  };
}
const Et = Math.PI * 2,
  ja = -0.7071,
  Ra = -0.7071,
  ut = (t, o = 1) => `rgba(${t[0] | 0},${t[1] | 0},${t[2] | 0},${o})`,
  jo = (t, o) => t.map((s) => Math.max(0, Math.min(255, s * o))),
  bn = (t, o, s) => t.map((a, i) => a + (o[i] - a) * s),
  Ko = (t, o, s) => (t < o ? o : t > s ? s : t);
function So(t, o, s, a, i) {
  for (let n = -1; n <= 1; n++) {
    const e = o + n * t;
    if (!(e + a < 0 || e - a > t))
      for (let c = -1; c <= 1; c++) {
        const r = s + c * t;
        r + a < 0 || r - a > t || i(e, r);
      }
  }
}
function dn(t, o, s = 16, a = 0.07, i = 0.18) {
  const e = o / 32,
    c = new Float32Array(1024),
    r = Array.from({ length: s }, () => [
      t() * o,
      t() * o,
      o * (a + t() * (i - a)),
      t() < 0.5 ? -1 : 1,
      0.6 + t() * 0.4,
    ]);
  let l = 1e-6;
  for (let f = 0; f < 32; f++)
    for (let h = 0; h < 32; h++) {
      const d = (h + 0.5) * e,
        u = (f + 0.5) * e;
      let p = 0;
      for (const [m, M, b, x, g] of r) {
        let y = Math.abs(d - m),
          k = Math.abs(u - M);
        (y > o / 2 && (y = o - y),
          k > o / 2 && (k = o - k),
          (p += x * g * Math.exp(-(y * y + k * k) / (b * b))));
      }
      ((c[f * 32 + h] = p), Math.abs(p) > l && (l = Math.abs(p)));
    }
  for (let f = 0; f < c.length; f++) c[f] /= l;
  return (f, h) => {
    let d = f / e - 0.5,
      u = h / e - 0.5;
    const p = Math.floor(d),
      m = Math.floor(u),
      M = d - p,
      b = u - m,
      x = ((p % 32) + 32) % 32,
      g = ((m % 32) + 32) % 32,
      y = (x + 1) % 32,
      k = (g + 1) % 32,
      w = c[g * 32 + x] + (c[g * 32 + y] - c[g * 32 + x]) * M,
      S = c[k * 32 + x] + (c[k * 32 + y] - c[k * 32 + x]) * M;
    return w + (S - w) * b;
  };
}
function we(t, o, s, a = 12) {
  let i = 0,
    n = 0;
  for (let e = 0; e < a && ((i = t() * o), (n = t() * o), !(t() < s(i, n))); e++);
  return [i, n];
}
function ln(t, o, s, a, i, n, e, c, r, l = null) {
  for (let f = 0; f < a; f++) {
    const [h, d] = l ? we(s, o, l) : [s() * o, s() * o],
      u = i + s() * (n - i),
      p = e[(s() * e.length) | 0],
      m = c + s() * (r - c),
      M = 0.65 + s() * 0.5;
    So(o, h, d, u, (b, x) => {
      (t.save(), t.translate(b, x), t.scale(1, M));
      const g = t.createRadialGradient(0, 0, 0, 0, 0, u);
      (g.addColorStop(0, ut(p, m)),
        g.addColorStop(0.55, ut(p, m * 0.6)),
        g.addColorStop(1, ut(p, 0)),
        (t.fillStyle = g),
        t.beginPath(),
        t.arc(0, 0, u, 0, Et),
        t.fill(),
        t.restore());
    });
  }
}
function On(t, o, s, a, i, n, e, c, r = 0.55, l = null, f = null) {
  const h = e.map(() => []);
  for (let d = 0; d < a; d++) {
    const [u, p] = l ? we(s, o, l) : [s() * o, s() * o],
      m = i + s() * (n - i),
      M = m * (r + s() * (1 - r) * 0.6),
      b = s() * Math.PI,
      x = f ? f(u, p, s) : (s() * e.length) | 0;
    h[Ko(x, 0, e.length - 1)].push([u, p, m, M, b]);
  }
  h.forEach((d, u) => {
    if (d.length) {
      ((t.fillStyle = ut(e[u], c)), t.beginPath());
      for (const [p, m, M, b, x] of d)
        So(o, p, m, M, (g, y) => {
          (t.moveTo(g + M * Math.cos(x), y + M * Math.sin(x)), t.ellipse(g, y, M, b, x, 0, Et));
        });
      t.fill();
    }
  });
}
function fn(t, o, s, a, i, n = 0, e = 0) {
  if (o.length) {
    ((t.strokeStyle = ut(s, i)), (t.lineWidth = a), t.beginPath());
    for (const c of o)
      (t.moveTo(c[0] + n, c[1] + e), t.quadraticCurveTo(c[2] + n, c[3] + e, c[4] + n, c[5] + e));
    t.stroke();
  }
}
function Ha(t, o, s, a) {
  const i = a.shades.length,
    n = a.shades.map(() => []),
    e = [],
    c = [];
  for (let r = 0; r < a.clumps; r++) {
    const [l, f] = a.where ? we(s, o, a.where) : [s() * o, s() * o],
      h = a.r[0] + s() * (a.r[1] - a.r[0]);
    c.push([l + h * 0.3, f + h * 0.38, h * 0.95, h * 0.6]);
    const d = Math.max(3, Math.round(h * a.density)),
      u = (s() - 0.5) * 1.4;
    for (let p = 0; p < d; p++) {
      const m = s() * Et,
        M = Math.sqrt(s()) * h * 0.55,
        b = l + Math.cos(m) * M,
        x = f + Math.sin(m) * M;
      let g = m + (s() - 0.5) * 1.1;
      const y = Math.cos(g) * (1 - a.lean),
        k = Math.sin(g) * (1 - a.lean) - a.lean,
        w = Math.hypot(y, k) || 1,
        S = (a.len[0] + s() * (a.len[1] - a.len[0])) * (1 - (M / h) * 0.35),
        A = b + (y / w) * S,
        D = x + (k / w) * S,
        I = (s() - 0.5) * S * 0.5,
        z = (b + A) / 2 - (k / w) * I,
        P = (x + D) / 2 + (y / w) * I,
        v = (Math.cos(m) * ja + Math.sin(m) * Ra) * ((M / (h * 0.55)) * 0.7 + 0.3),
        T = Ko(Math.floor((v * 0.5 + 0.5) * i + u + (s() - 0.5) * 1.2), 0, i - 1),
        C = T >= i - 2 && s() < a.tipRate;
      So(o, b, x, S + 3, (L, $) => {
        const X = L - b,
          E = $ - x,
          N = [L, $, z + X, P + E, A + X, D + E];
        (n[T].push(N), C && e.push([z + X, P + E, (z + A) / 2 + X, (P + D) / 2 + E, A + X, D + E]));
      });
    }
  }
  ((t.fillStyle = ut(a.shadow, a.shadowA)), t.beginPath());
  for (const [r, l, f, h] of c)
    So(o, r, l, f, (d, u) => {
      (t.moveTo(d + f, u), t.ellipse(d, u, f, h, 0, 0, Et));
    });
  (t.fill(), (t.lineCap = 'round'));
  for (let r = 0; r < i; r++) fn(t, n[r], a.shadow, a.width * 1.3, a.bladeShadowA, 1.2, 1.6);
  for (let r = 0; r < i; r++) fn(t, n[r], a.shades[r], a.width, a.alpha);
  fn(t, e, a.tip, a.width * 0.7, a.tipA);
}
function hr(t, o, s, a, i, n, e, c, r) {
  const l = e.map(() => []);
  for (let f = 0; f < a; f++) {
    const h = s() * o,
      d = s() * o,
      u = -Math.PI / 2 + (s() - 0.5) * 2.4,
      p = i * (0.5 + s()),
      m = Ko(r(h, d, s), 0, e.length - 1),
      M = h + Math.cos(u) * p,
      b = d + Math.sin(u) * p;
    So(o, h, d, p + 2, (x, g) =>
      l[m].push([x, g, (x + M - h + x) / 2 + 1, (g + b - d + g) / 2, M - h + x, b - d + g]),
    );
  }
  ((t.lineCap = 'round'), l.forEach((f, h) => fn(t, f, e[h], n, c)));
}
function Ua(t, o, s, a, i, n, e, c = null) {
  const r = [];
  for (let f = 0; f < a; f++) {
    const [h, d] = c ? we(s, o, c) : [s() * o, s() * o],
      u = i * (0.7 + s() * 0.6),
      p = s() * Et;
    So(o, h, d, u * 2, (m, M) => r.push([m, M, u, p]));
  }
  const l = (f, h, d) => {
    t.beginPath();
    for (const [u, p, m, M] of r)
      for (let b = 0; b < 5; b++) {
        const x = M + (b * Et) / 5,
          g = u + f + Math.cos(x) * m * 0.75,
          y = p + h + Math.sin(x) * m * 0.75;
        (t.moveTo(g + m * 0.55 * d, y), t.arc(g, y, m * 0.55 * d, 0, Et));
      }
    t.fill();
  };
  ((t.fillStyle = 'rgba(30,44,20,0.32)'),
    l(1.2, 1.5, 1),
    (t.fillStyle = ut(jo(n, 0.82), 1)),
    l(0, 0, 1),
    (t.fillStyle = ut(bn(n, [255, 255, 250], 0.5), 0.9)),
    l(-0.5, -0.6, 0.55),
    (t.fillStyle = ut(e, 1)),
    t.beginPath());
  for (const [f, h, d] of r) (t.moveTo(f + d * 0.38, h), t.arc(f, h, d * 0.38, 0, Et));
  t.fill();
}
const Nc = [
  [-1, 0],
  [-0.75, -0.42],
  [-0.2, -0.62],
  [0.45, -0.55],
  [0.9, -0.3],
  [1, -0.12],
  [0.8, 0],
  [1, 0.12],
  [0.9, 0.3],
  [0.45, 0.55],
  [-0.2, 0.62],
  [-0.75, 0.42],
];
function y2(t, o, s, a, i, n, e) {
  const c = n.map(() => []);
  for (let f = 0; f < a; f++) {
    const [h, d] = we(s, o, e, 16),
      u = i * (0.6 + s() * 0.7),
      p = s() * Et,
      m = 0.75 + s() * 0.35,
      M = (s() * n.length) | 0;
    So(o, h, d, u + 2, (b, x) => c[M].push([b, x, u, p, m]));
  }
  const r = c.flat(),
    l = (f, h, d, u, p, m, M, b, x = 0) => {
      const g = Math.cos(u) * d * m,
        y = Math.sin(u) * d * m;
      for (let k = 0; k < Nc.length; k++) {
        const w = Nc[k][0] + x,
          S = Nc[k][1] * p,
          A = f + M + w * g - S * y,
          D = h + b + w * y + S * g;
        k === 0 ? t.moveTo(A, D) : t.lineTo(A, D);
      }
      t.closePath();
    };
  ((t.fillStyle = 'rgba(40,52,26,0.3)'), t.beginPath());
  for (const [f, h, d, u, p] of r) l(f, h, d, u, p, 1.05, 1, 1.3);
  (t.fill(),
    c.forEach((f, h) => {
      ((t.fillStyle = ut(n[h], 0.97)), t.beginPath());
      for (const [d, u, p, m, M] of f) l(d, u, p, m, M, 1, 0, 0);
      (t.fill(), (t.fillStyle = ut(bn(n[h], [206, 104, 140], 0.45), 0.6)), t.beginPath());
      for (const [d, u, p, m, M] of f) l(d, u, p, m, M, 0.45, 0, 0, -1.1);
      t.fill();
    }),
    (t.fillStyle = 'rgba(255,252,250,0.5)'),
    t.beginPath());
  for (const [f, h, d, u, p] of r) l(f, h, d, u, p * 0.6, 0.6, -d * 0.18, -d * 0.22);
  t.fill();
}
function g2(t, o, s, a, i, n, e, c) {
  const r = [];
  for (let f = 0; f < a; f++) {
    const [h, d] = we(s, o, c),
      u = n * (3 + s() * 4);
    for (let p = 0; p < i; p++) {
      const m = s() * Et,
        M = Math.sqrt(s()) * u,
        b = h + Math.cos(m) * M,
        x = d + Math.sin(m) * M * 0.8,
        g = n * (0.7 + s() * 0.5),
        y = s() * Et;
      So(o, b, x, g * 2.5, (k, w) => r.push([k, w, g, y]));
    }
  }
  const l = (f, h, d) => {
    t.beginPath();
    for (const [u, p, m, M] of r)
      for (let b = 0; b < 3; b++) {
        const x = M + (b * Et) / 3,
          g = u + f + Math.cos(x) * m * 0.62,
          y = p + h + Math.sin(x) * m * 0.62;
        (t.moveTo(g + m * 0.62 * d, y), t.arc(g, y, m * 0.62 * d, 0, Et));
      }
    t.fill();
  };
  ((t.fillStyle = ut(jo(e, 0.5), 0.3)),
    l(1.1, 1.4, 1),
    (t.fillStyle = ut(jo(e, 0.92), 1)),
    l(0, 0, 1),
    (t.fillStyle = ut(bn(e, [230, 240, 180], 0.3), 0.6)),
    l(-0.5, -0.6, 0.6));
}
const Bl = [
    [0, -1],
    [0.13, -0.74],
    [0.24, -0.8],
    [0.3, -0.56],
    [0.42, -0.5],
    [0.5, -0.62],
    [0.58, -0.4],
    [0.96, -0.36],
    [0.82, -0.18],
    [0.88, -0.04],
    [0.6, 0.06],
    [0.64, 0.3],
    [0.4, 0.24],
    [0.28, 0.46],
    [0.08, 0.34],
    [0, 0.34],
  ],
  jl = (t) => {
    const o = t.slice(0, -1);
    for (let s = t.length - 1; s >= 1; s--) o.push([-t[s][0], t[s][1]]);
    return o;
  },
  Aa = jl(Bl),
  k2 = [
    [0, -1],
    [0.96, -0.36],
    [0.64, 0.3],
    [-0.96, -0.36],
    [-0.64, 0.3],
  ],
  Rl = (() => {
    const t = [];
    for (let o = 0; o <= 6; o++) {
      const s = (o / 12) * Et;
      t.push([Math.sin(s) * 0.45 * (1 - 0.25 * Math.cos(s)), -Math.cos(s)]);
    }
    return t;
  })(),
  Hl = jl(Rl),
  S2 = new Map([
    [Aa, Bl],
    [Hl, Rl],
  ]);
function Fr(t, o, s, a, i, n, e = 1, c = 0, r = 0) {
  const l = Math.cos(n) * i * e,
    f = Math.sin(n) * i * e;
  for (let h = 0; h < o.length; h++) {
    const [d, u] = o[h],
      p = s + c + d * l - u * f,
      m = a + r + d * f + u * l;
    h === 0 ? t.moveTo(p, m) : t.lineTo(p, m);
  }
  t.closePath();
}
function Vr(t, o, s, a) {
  for (let i = 0; i < a.layers; i++) {
    const n = a.cols.map(() => []);
    for (let c = 0; c < a.perLayer; c++) {
      const [r, l] = we(s, o, a.where, 14),
        f = s() < a.mapleRate,
        h = (f ? a.size : a.size * 0.85) * (0.65 + s() * 0.6),
        d = s() * Et,
        u = Ko(a.colOf(r, l, s), 0, a.cols.length - 1);
      So(o, r, l, h * 1.2, (p, m) => n[u].push([p, m, h, d, f ? Aa : Hl]));
    }
    const e = n.flat();
    ((t.fillStyle = ut(a.shadow, a.shadowA)), t.beginPath());
    for (const [c, r, l, f, h] of e) Fr(t, h, c, r, l, f, 1.04, l * 0.18 + 0.8, l * 0.24 + 1);
    (t.fill(),
      n.forEach((c, r) => {
        if (!c.length) return;
        ((t.fillStyle = ut(a.cols[r], 1)), t.beginPath());
        for (const [d, u, p, m, M] of c) Fr(t, M, d, u, p, m);
        t.fill();
        const l = [],
          f = [];
        for (const d of c) {
          const u = d[3],
            p = Math.cos(u),
            m = Math.sin(u);
          ((p * ja + m * Ra > 0 ? l : f).push([d, 1]), (p * ja + m * Ra > 0 ? f : l).push([d, -1]));
        }
        const h = (d) => {
          t.beginPath();
          for (const [[u, p, m, M, b], x] of d) {
            const g = S2.get(b),
              y = Math.cos(M) * m,
              k = Math.sin(M) * m;
            (g.forEach(([w, S], A) => {
              w *= x;
              const D = u + w * y - S * k,
                I = p + w * k + S * y;
              A ? t.lineTo(D, I) : t.moveTo(D, I);
            }),
              t.closePath());
          }
          t.fill();
        };
        ((t.fillStyle = ut(bn(a.cols[r], [255, 236, 180], 0.32), 0.6)),
          h(l),
          (t.fillStyle = ut(jo(a.cols[r], 0.7), 0.35)),
          h(f));
      }),
      (t.strokeStyle = ut(a.vein, 0.45)),
      (t.lineWidth = 0.9),
      (t.lineCap = 'round'),
      t.beginPath());
    for (const [c, r, l, f, h] of e) {
      const d = Math.cos(f) * l,
        u = Math.sin(f) * l,
        p = (y, k) => [c + y * d - k * u, r + y * u + k * d],
        m = h === Aa ? k2 : [[0, -0.9]],
        [M, b] = p(0, 0.12);
      for (const [y, k] of m) {
        const [w, S] = p(y * 0.8, k * 0.8);
        (t.moveTo(M, b), t.lineTo(w, S));
      }
      const [x, g] = p(0, h === Aa ? 0.75 : 1.25);
      (t.moveTo(M, b), t.lineTo(x, g));
    }
    t.stroke();
  }
}
function P2(t, o, s, a, i, n, e, c = null) {
  const r = [];
  for (let f = 0; f < a; f++) {
    const [h, d] = c ? we(s, o, c) : [s() * o, s() * o],
      u = i + s() * (n - i),
      p = u * (0.6 + s() * 0.3),
      m = s() * Math.PI,
      M = e[(s() * e.length) | 0];
    So(o, h, d, u * 1.6, (b, x) => r.push([b, x, u, p, m, M]));
  }
  const l = (f, h, d) => {
    t.beginPath();
    for (const [u, p, m, M, b] of r) {
      const x = u + f * m,
        g = p + h * m;
      (t.moveTo(x + m * d * Math.cos(b), g + m * d * Math.sin(b)), t.ellipse(x, g, m * d, M * d, b, 0, Et));
    }
    t.fill();
  };
  ((t.fillStyle = 'rgba(40,30,22,0.38)'), l(0.3, 0.42, 1.12));
  for (const [f, h, d, u, p, m] of r)
    ((t.fillStyle = ut(jo(m, 0.78), 1)),
      t.beginPath(),
      t.ellipse(f, h, d, u, p, 0, Et),
      t.fill(),
      (t.fillStyle = ut(m, 1)),
      t.beginPath(),
      t.ellipse(f - d * 0.12, h - d * 0.12, d * 0.8, u * 0.78, p, 0, Et),
      t.fill(),
      (t.fillStyle = ut(bn(m, [255, 250, 236], 0.45), 0.8)),
      t.beginPath(),
      t.ellipse(f - d * 0.3, h - d * 0.32, d * 0.38, u * 0.34, p, 0, Et),
      t.fill());
}
function z2(t, o, s) {
  const a = tt(s),
    i = [134, 170, 88],
    n = [176, 196, 104],
    e = [86, 128, 66],
    c = [58, 92, 50],
    r = dn(a, o, 18, 0.07, 0.16),
    l = dn(a, o, 24, 0.05, 0.11),
    f = dn(a, o, 24, 0.04, 0.09);
  ((t.fillStyle = ut(i)),
    t.fillRect(0, 0, o, o),
    ln(t, o, a, 40, o * 0.07, o * 0.16, [n, [184, 194, 110]], 0.3, 0.5, (p, m) => 0.5 + 0.5 * r(p, m)),
    ln(t, o, a, 36, o * 0.06, o * 0.14, [e, [96, 134, 80]], 0.25, 0.45, (p, m) => 0.5 - 0.5 * r(p, m)));
  const h = [c, e, [110, 150, 74], i, [158, 186, 96], n, [200, 210, 124]],
    d = (p, m, M) => Math.floor((r(p, m) * 0.5 + 0.5) * 5 + M() * 2.2);
  (On(t, o, a, 900, o * 0.012, o * 0.03, h, 0.4, 0.45, null, d),
    hr(t, o, a, 2600, o * 0.016, 1.5, h, 0.75, d),
    g2(t, o, a, 16, 11, o * 0.0095, [118, 164, 86], (p, m) => Ko(f(p, m) * 1.4 - 0.2, 0, 1)),
    Ha(t, o, a, {
      clumps: 150,
      r: [o * 0.018, o * 0.045],
      density: 0.75,
      len: [o * 0.018, o * 0.04],
      lean: 0.25,
      width: 1.7,
      shades: [e, [108, 148, 72], [140, 176, 86], [172, 198, 100], [204, 214, 126]],
      alpha: 0.95,
      shadow: [44, 70, 36],
      shadowA: 0.16,
      bladeShadowA: 0.22,
      tip: [214, 222, 146],
      tipA: 0.7,
      tipRate: 0.4,
      where: (p, m) => 0.45 + 0.4 * r(p, m),
    }),
    Ua(t, o, a, 14, o * 0.0075, [250, 248, 236], [236, 196, 84], (p, m) => 0.3 + 0.5 * r(p, m)),
    Ua(t, o, a, 8, o * 0.007, [238, 190, 92], [246, 226, 150], (p, m) => 0.3 + 0.5 * r(p, m)));
  const u = (p, m) => Ko(0.4 + 0.6 * l(p, m), 0.08, 1);
  (ln(t, o, a, 14, o * 0.04, o * 0.08, [[212, 196, 172]], 0.1, 0.18, u),
    y2(
      t,
      o,
      a,
      300,
      o * 0.0095,
      [
        [244, 186, 204],
        [250, 222, 230],
        [252, 242, 240],
        [228, 156, 182],
      ],
      u,
    ));
}
function v2(t, o, s) {
  const a = tt(s),
    i = [72, 124, 60],
    n = [110, 158, 72],
    e = [46, 90, 46],
    c = [30, 62, 36],
    r = dn(a, o, 18, 0.07, 0.16),
    l = dn(a, o, 24, 0.05, 0.1);
  ((t.fillStyle = ut(i)),
    t.fillRect(0, 0, o, o),
    ln(t, o, a, 40, o * 0.07, o * 0.15, [n, [120, 160, 80]], 0.28, 0.48, (u, p) => 0.5 + 0.5 * r(u, p)),
    ln(t, o, a, 40, o * 0.06, o * 0.14, [e, c], 0.28, 0.48, (u, p) => 0.5 - 0.5 * r(u, p)));
  const f = [c, [38, 76, 40], e, [58, 106, 52], i, [92, 142, 66], n],
    h = (u, p, m) => Math.floor((r(u, p) * 0.5 + 0.5) * 5 + m() * 2.2);
  (On(t, o, a, 900, o * 0.012, o * 0.032, f, 0.42, 0.45, null, h),
    hr(t, o, a, 3200, o * 0.02, 1.6, f, 0.8, h),
    Ha(t, o, a, {
      clumps: 120,
      r: [o * 0.03, o * 0.06],
      density: 0.7,
      len: [o * 0.028, o * 0.056],
      lean: 0.3,
      width: 2,
      shades: [c, [40, 82, 42], [58, 108, 52], [84, 136, 62], [118, 166, 76]],
      alpha: 0.95,
      shadow: [16, 36, 20],
      shadowA: 0.22,
      bladeShadowA: 0.28,
      tip: [150, 190, 92],
      tipA: 0.75,
      tipRate: 0.45,
      where: (u, p) => 0.4 + 0.5 * r(u, p),
    }),
    Ha(t, o, a, {
      clumps: 120,
      r: [o * 0.014, o * 0.03],
      density: 0.9,
      len: [o * 0.016, o * 0.03],
      lean: 0.25,
      width: 1.5,
      shades: [
        [34, 70, 38],
        [52, 100, 50],
        [76, 130, 60],
        [108, 158, 72],
        [140, 184, 88],
      ],
      alpha: 0.95,
      shadow: [16, 36, 20],
      shadowA: 0.16,
      bladeShadowA: 0.24,
      tip: [168, 204, 104],
      tipA: 0.75,
      tipRate: 0.5,
    }));
  const d = (u, p) => Ko(0.15 + 0.7 * l(u, p), 0.05, 1);
  (Ua(t, o, a, 16, o * 0.0075, [244, 210, 72], [196, 120, 40], d),
    Ua(t, o, a, 12, o * 0.007, [246, 244, 230], [232, 200, 90], d));
}
function A2(t, o, s) {
  const a = tt(s),
    i = [176, 146, 92],
    n = [204, 178, 118],
    e = [146, 116, 70],
    c = [116, 88, 62],
    r = dn(a, o, 22, 0.06, 0.13),
    l = dn(a, o, 22, 0.06, 0.13),
    f = dn(a, o, 22, 0.05, 0.11);
  ((t.fillStyle = ut(i)),
    t.fillRect(0, 0, o, o),
    ln(t, o, a, 30, o * 0.06, o * 0.14, [n], 0.25, 0.45, (m, M) => 0.5 + 0.4 * f(m, M)),
    ln(t, o, a, 30, o * 0.06, o * 0.14, [e, [150, 104, 64]], 0.25, 0.45, (m, M) => 0.5 - 0.4 * f(m, M)));
  const h = (m, M) => Ko(f(m, M) * 1.6 - 0.6, 0, 1);
  (ln(t, o, a, 16, o * 0.035, o * 0.07, [c, [128, 100, 72]], 0.4, 0.65, h),
    On(
      t,
      o,
      a,
      300,
      o * 0.008,
      o * 0.02,
      [
        [100, 76, 54],
        [138, 110, 80],
        [156, 128, 94],
      ],
      0.5,
      0.5,
      h,
    ));
  const d = [[120, 92, 56], e, [162, 132, 82], i, [194, 166, 108], n, [222, 200, 142]],
    u = (m, M, b) => Math.floor((0.5 - 0.3 * f(m, M)) * 5 + b() * 2.4);
  (On(t, o, a, 700, o * 0.012, o * 0.03, d, 0.38, 0.45, null, u),
    hr(t, o, a, 2200, o * 0.024, 1.4, d, 0.75, u),
    Ha(t, o, a, {
      clumps: 70,
      r: [o * 0.02, o * 0.045],
      density: 0.6,
      len: [o * 0.03, o * 0.055],
      lean: 0.3,
      width: 1.4,
      shades: [
        [118, 90, 54],
        [146, 116, 70],
        [172, 142, 90],
        [196, 168, 112],
        [214, 192, 136],
      ],
      alpha: 0.85,
      shadow: [70, 50, 30],
      shadowA: 0.16,
      bladeShadowA: 0.25,
      tip: [222, 204, 150],
      tipA: 0.5,
      tipRate: 0.35,
      where: (m, M) => 0.6 - 0.4 * r(m, M),
    }),
    ln(t, o, a, 24, o * 0.05, o * 0.1, [[120, 70, 40]], 0.18, 0.3, (m, M) =>
      Ko(0.5 + 0.6 * r(m, M), 0.05, 1),
    ));
  const p = [
    [146, 48, 34],
    [172, 62, 40],
    [192, 86, 44],
    [212, 114, 46],
    [222, 148, 54],
    [224, 176, 72],
    [196, 156, 74],
  ];
  (Vr(t, o, a, {
    layers: 3,
    perLayer: 340,
    size: o * 0.023,
    mapleRate: 0.8,
    cols: p,
    where: (m, M) => Ko(0.45 + 0.6 * r(m, M) - 0.6 * h(m, M), 0.04, 1),
    colOf: (m, M, b) => Math.floor((l(m, M) * 0.5 + 0.5) * 5 + b() * 2.5),
    shadow: [56, 34, 18],
    shadowA: 0.42,
    vein: [96, 40, 22],
  }),
    Vr(t, o, a, {
      layers: 1,
      perLayer: 40,
      size: o * 0.018,
      mapleRate: 0.7,
      cols: p,
      where: () => 1,
      colOf: (m, M, b) => Math.floor(b() * p.length),
      shadow: [56, 34, 18],
      shadowA: 0.4,
      vein: [96, 40, 22],
    }));
}
function T2(t, o, s) {
  const a = tt(s),
    i = [150, 132, 110],
    n = [176, 160, 136],
    e = [118, 100, 82],
    c = dn(a, o, 20, 0.06, 0.15),
    r = dn(a, o, 24, 0.04, 0.1);
  ((t.fillStyle = ut(i)),
    t.fillRect(0, 0, o, o),
    ln(t, o, a, 44, o * 0.05, o * 0.13, [n, [170, 154, 128]], 0.3, 0.5, (p, m) => 0.5 + 0.4 * c(p, m)),
    ln(
      t,
      o,
      a,
      44,
      o * 0.04,
      o * 0.11,
      [e, [122, 104, 86], [130, 108, 86]],
      0.3,
      0.5,
      (p, m) => 0.5 - 0.4 * c(p, m),
    ));
  const l = [[108, 92, 76], e, [136, 118, 98], i, [164, 146, 122], n, [190, 176, 152]],
    f = (p, m, M) => Math.floor((c(p, m) * 0.5 + 0.5) * 5 + M() * 2.2);
  (On(t, o, a, 1600, o * 0.006, o * 0.02, l, 0.28, 0.6, null, f),
    On(t, o, a, 2400, o * 0.002, o * 0.006, l, 0.4, 0.6, null, f));
  const h = [];
  for (let p = 0; p < 34; p++) {
    const m = a() * o,
      M = a() * o,
      b = 0.4 + (a() - 0.5) * 1.4,
      x = o * (0.03 + a() * 0.05),
      g = (a() - 0.5) * x * 0.5,
      y = m + Math.cos(b) * x,
      k = M + Math.sin(b) * x,
      w = (m + y) / 2 - Math.sin(b) * g,
      S = (M + k) / 2 + Math.cos(b) * g;
    So(o, m, M, x + 4, (A, D) => h.push([A, D, w - m + A, S - M + D, y - m + A, k - M + D]));
  }
  ((t.lineCap = 'round'),
    fn(t, h, [104, 88, 70], 9, 0.12),
    fn(t, h, [92, 76, 60], 3.2, 0.26),
    fn(t, h, [200, 186, 162], 2, 0.32, 1.6, 2));
  const d = [];
  for (let p = 0; p < 12; p++) {
    const m = a() * o,
      M = a() * o,
      b = a() * Et,
      x = o * (0.008 + a() * 0.004),
      g = a() < 0.5;
    So(o, m, M, x * 3, (y, k) => d.push([y, k, b, x, g]));
  }
  const u = (p, m, M, b) => {
    ((t.fillStyle = ut(M, b)), t.beginPath());
    for (const [x, g, y, k, w] of d) {
      const S = Math.cos(y),
        A = Math.sin(y),
        D = w
          ? [
              [-0.55, 0, 0.5, 1],
              [0.55, 0, 0.5, 1],
            ]
          : [
              [0, 0.5, 0.9, 0.75],
              [-0.9, -0.5, 0.32, 0.36],
              [-0.3, -0.95, 0.32, 0.36],
              [0.3, -0.95, 0.32, 0.36],
              [0.9, -0.5, 0.32, 0.36],
            ];
      for (const [I, z, P, v] of D) {
        const T = x + p + (I * S - z * A) * k,
          C = g + m + (I * A + z * S) * k;
        (t.moveTo(T + P * k * S, C + P * k * A), t.ellipse(T, C, P * k, v * k, y, 0, Et));
      }
    }
    t.fill();
  };
  (u(1.1, 1.4, [200, 186, 162], 0.5),
    u(0, 0, [92, 76, 60], 0.5),
    On(
      t,
      o,
      a,
      900,
      o * 0.0015,
      o * 0.004,
      [
        [84, 70, 56],
        [104, 88, 72],
        [196, 182, 158],
        [214, 202, 180],
      ],
      0.6,
      0.7,
      (p, m) => 0.35 + 0.5 * (r(p, m) * 0.5 + 0.5),
    ),
    P2(
      t,
      o,
      a,
      70,
      o * 0.004,
      o * 0.011,
      [
        [150, 142, 130],
        [168, 156, 138],
        [132, 124, 114],
        [176, 168, 150],
      ],
      (p, m) => Ko(0.2 + 0.7 * r(p, m), 0.05, 1),
    ));
}
function I2(t, o, s) {
  const a = tt(s),
    i = [82, 84, 60],
    n = [96, 124, 62],
    e = [134, 156, 78],
    c = dn(a, o, 18, 0.06, 0.14);
  ((t.fillStyle = ut(i)),
    t.fillRect(0, 0, o, o),
    On(
      t,
      o,
      a,
      500,
      o * 0.006,
      o * 0.018,
      [
        [64, 66, 48],
        [92, 98, 64],
        [110, 120, 70],
      ],
      0.6,
    ));
  const r = [72, 64, 80, 68, 76, 72, 80],
    l = [];
  let f = 0;
  for (const y of r) {
    let k = a() * o;
    const w = k + o;
    for (; k < w - 4;) {
      let S = o * (0.13 + a() * 0.12);
      if ((w - k - S < o * 0.09 && (S = w - k), y > 62 && a() < 0.28)) {
        const A = y * (0.4 + a() * 0.2);
        if (a() < 0.65) (l.push([k, f, S, A]), l.push([k + a() * 12 - 6, f + A, S, y - A]));
        else {
          const D = S * (0.4 + a() * 0.2);
          (l.push([k, f, D, y]), l.push([k + D, f, S - D, A]), l.push([k + D, f + A, S - D, y - A]));
        }
      } else l.push([k, f, S, y]);
      k += S;
    }
    f += y;
  }
  const h = 3.2,
    d = (y, k, w, S, A, D = 0, I = 0, z = 0) => {
      const P = y + h + z + A[0] + D,
        v = k + h + z + A[1] + I,
        T = y + w - h - z + A[2] + D,
        C = k + S - h - z + A[3] + I,
        L = Math.min(7, (T - P) / 3, (C - v) / 3);
      (t.moveTo(P + L, v + A[4]),
        t.lineTo(T - L, v + A[5]),
        t.quadraticCurveTo(T, v, T + A[6], v + L),
        t.lineTo(T + A[7], C - L),
        t.quadraticCurveTo(T, C, T - L, C + A[8]),
        t.lineTo(P + L, C + A[9]),
        t.quadraticCurveTo(P, C, P + A[10], C - L),
        t.lineTo(P + A[11], v + L),
        t.quadraticCurveTo(P, v, P + L, v + A[4]),
        t.closePath());
    },
    u = [
      [178, 172, 156],
      [166, 162, 150],
      [186, 176, 156],
      [158, 152, 138],
      [172, 168, 160],
      [182, 170, 148],
      [150, 148, 140],
    ];
  for (const [y, k, w, S] of l) {
    const A = Array.from({ length: 12 }, () => (a() - 0.5) * 3),
      D = jo(u[(a() * u.length) | 0], 0.94 + a() * 0.1),
      I = y + w / 2,
      z = k + S / 2,
      P = Array.from({ length: 4 }, () => [a(), a(), 3 + a() * 7, 0.4 + a() * 0.4, a() * Math.PI, a() < 0.5]),
      v = Array.from({ length: 5 }, () => [a(), a(), 0.7 + a() * 1.2]),
      T = a() < 0.35 ? [a(), a(), 5 + a() * 9, a() * Math.PI] : null,
      C = Array.from({ length: 2 + ((a() * 2) | 0) }, () => [a(), a(), a() * Math.PI]);
    let L = null;
    if (a() < 0.3) {
      let $ = w * (0.2 + a() * 0.6),
        X = 4;
      L = [[$, X]];
      for (let E = 0; E < 4; E++) (($ += (a() - 0.5) * w * 0.25), (X += S / 4.5), L.push([$, X]));
    }
    So(o, I, z, Math.max(w, S) / 2 + 8, ($, X) => {
      const E = $ - I,
        N = X - z,
        q = y + E,
        O = k + N;
      ((t.fillStyle = ut(jo(D, 0.42), 0.8)),
        t.beginPath(),
        d(q, O, w, S, A, 1.8, 2.4),
        t.fill(),
        (t.fillStyle = ut(jo(D, 0.74))),
        t.beginPath(),
        d(q, O, w, S, A),
        t.fill(),
        (t.fillStyle = ut(bn(D, [250, 244, 226], 0.4))),
        t.beginPath(),
        d(q, O, w, S, A, -0.8, -0.8, 1.2),
        t.fill(),
        (t.fillStyle = ut(D)),
        t.beginPath(),
        d(q, O, w, S, A, 0.6, 0.7, 2.6),
        t.fill(),
        t.save(),
        t.beginPath(),
        d(q, O, w, S, A, 0.6, 0.7, 2.6),
        t.clip());
      const _ = t.createLinearGradient(q, O, q + w, O + S);
      (_.addColorStop(0, ut([255, 250, 232], 0.16)),
        _.addColorStop(0.5, ut([255, 250, 232], 0)),
        _.addColorStop(1, ut([40, 36, 30], 0.16)),
        (t.fillStyle = _),
        t.fillRect(q, O, w, S));
      for (const [V, R, F] of C) {
        const W = q + V * w,
          H = O + R * S,
          n0 = Math.cos(F),
          c0 = Math.sin(F),
          o0 = -c0,
          e0 = n0,
          s0 = w + S,
          d0 = o0 * ja + e0 * Ra > 0;
        ((t.fillStyle = d0 ? ut([255, 250, 232], 0.13) : ut([50, 44, 36], 0.12)),
          t.beginPath(),
          t.moveTo(W - n0 * s0, H - c0 * s0),
          t.lineTo(W + n0 * s0, H + c0 * s0),
          t.lineTo(W + n0 * s0 + o0 * s0, H + c0 * s0 + e0 * s0),
          t.lineTo(W - n0 * s0 + o0 * s0, H - c0 * s0 + e0 * s0),
          t.fill());
      }
      for (const [V, R, F, W, H, n0] of P)
        ((t.fillStyle = ut(n0 ? bn(D, [240, 234, 216], 0.3) : jo(D, 0.86), 0.3)),
          t.beginPath(),
          t.ellipse(q + V * w, O + R * S, F, F * W, H, 0, Et),
          t.fill());
      ((t.fillStyle = ut(bn(D, [255, 250, 236], 0.45), 0.4)), t.beginPath());
      for (const [V, R, F] of v) {
        const W = q + V * w + F * 0.5,
          H = O + R * S + F * 0.6;
        (t.moveTo(W + F, H), t.arc(W, H, F, 0, Et));
      }
      (t.fill(), (t.fillStyle = ut(jo(D, 0.66), 0.4)), t.beginPath());
      for (const [V, R, F] of v) {
        const W = q + V * w,
          H = O + R * S;
        (t.moveTo(W + F, H), t.arc(W, H, F, 0, Et));
      }
      if ((t.fill(), T)) {
        const [V, R, F, W] = T;
        ((t.fillStyle = ut([196, 198, 150], 0.28)),
          t.beginPath(),
          t.ellipse(q + V * w, O + R * S, F, F * 0.7, W, 0, Et),
          t.fill(),
          t.beginPath(),
          t.ellipse(q + V * w + F * 0.5, O + R * S - F * 0.3, F * 0.6, F * 0.45, W, 0, Et),
          t.fill());
      }
      (L &&
        ((t.lineWidth = 1.1),
        (t.lineCap = 'round'),
        (t.strokeStyle = ut(jo(D, 0.45), 0.8)),
        t.beginPath(),
        L.forEach(([V, R], F) => (F ? t.lineTo(q + V, O + R) : t.moveTo(q + V, O + R))),
        t.stroke(),
        (t.strokeStyle = ut(bn(D, [255, 250, 236], 0.5), 0.6)),
        t.beginPath(),
        L.forEach(([V, R], F) => (F ? t.lineTo(q + V + 1, O + R + 1) : t.moveTo(q + V + 1, O + R + 1))),
        t.stroke()),
        t.restore());
    });
  }
  const p = [];
  for (const [y, k, w, S] of l) {
    for (let A = 0; A < w; A += 5) p.push([y + A, k]);
    for (let A = 0; A < S; A += 5) p.push([y, k + A]);
  }
  const m = (y, k) => Ko(0.45 + 0.5 * c(y, k), 0.1, 1),
    M = [[], [], []];
  for (const [y, k] of p) {
    const w = m(y, k);
    if (a() > w * 0.6) continue;
    const S = 2 + ((a() * 4 * w) | 0),
      A = 2 + w * 5;
    for (let D = 0; D < S; D++) {
      const I = 1.2 + a() * (1.5 + 2.5 * w);
      M[(a() * 3) | 0].push([y + (a() - 0.5) * 2 * A, k + (a() - 0.5) * 2 * A, I]);
    }
  }
  const b = M.flat(),
    x = (y, k, w, S, A, D) => {
      ((t.fillStyle = ut(A, D)), t.beginPath());
      for (const [I, z, P] of y)
        So(o, I, z, P + 3, (v, T) => {
          (t.moveTo(v + k + P * S, T + w), t.arc(v + k, T + w, P * S, 0, Et));
        });
      t.fill();
    };
  (x(b, 1.1, 1.5, 1.1, [30, 36, 22], 0.4),
    x(M[0], 0, 0, 1, jo(n, 0.8), 1),
    x(M[1], 0, 0, 1, n, 1),
    x(M[2], 0, 0, 1, bn(n, e, 0.5), 1),
    x(b, -0.6, -0.7, 0.55, e, 0.55),
    x(M[2], -0.9, -1, 0.3, [180, 192, 110], 0.6));
  const g = [[], [], []];
  for (const [y, k] of p) {
    if (a() > m(y, k) * 0.16) continue;
    const w = 2 + ((a() * 4) | 0);
    for (let S = 0; S < w; S++) {
      const A = -Math.PI / 2 + (a() - 0.5) * 2,
        D = 5 + a() * 9,
        I = y + (a() - 0.5) * 4,
        z = k + (a() - 0.5) * 4,
        P = I + Math.cos(A) * D,
        v = z + Math.sin(A) * D,
        T = (a() * 3) | 0;
      So(o, I, z, D + 2, (C, L) =>
        g[T].push([C, L, (C + P - I + C) / 2 + 1, (L + v - z + L) / 2, P - I + C, v - z + L]),
      );
    }
  }
  ((t.lineCap = 'round'),
    g.forEach((y) => fn(t, y, [30, 40, 22], 1.9, 0.3, 1, 1.4)),
    fn(t, g[0], [72, 104, 50], 1.4, 0.95),
    fn(t, g[1], [110, 144, 66], 1.4, 0.95),
    fn(t, g[2], [140, 164, 84], 1.3, 0.95),
    On(
      t,
      o,
      a,
      160,
      1,
      2.6,
      [
        [196, 196, 160],
        [150, 158, 112],
        [206, 200, 176],
      ],
      0.5,
      0.7,
    ));
}
function C2(t, o = 512) {
  const s = (a, i) => {
    const n = t(o, o),
      e = n.getContext('2d'),
      c = o / 512;
    return (e.save(), e.scale(c, c), a(e, 512, i), e.restore(), n);
  };
  return {
    spring: s(z2, 2101),
    summer: s(v2, 2202),
    autumn: s(A2, 2303),
    earth: s(T2, 2404),
    moss: s(I2, 2505),
  };
}
const Be = 384,
  Br = Math.PI * 2;
function D2(t, o) {
  const {
    W: s,
    H: a,
    PX: i,
    GX0: n,
    GZ0: e,
    GW: c,
    GH: r,
    makeCanvas: l,
    tiles: f,
    art: h,
    weights: d,
    rng: u,
    hash2: p,
  } = o;
  if (!f || !h) return !1;
  const m = 256,
    M = Math.max(2, Math.round((m * r) / c)),
    b = [0, 1, 2, 3].map(() => l(m, M));
  {
    const v = b.map((C) => C.getContext('2d').createImageData(m, M)),
      T = [0, 0, 0, 0];
    for (let C = 0; C < M; C++)
      for (let L = 0; L < m; L++) {
        d(n + ((L + 0.5) / m) * c, e + ((C + 0.5) / M) * r, T);
        const $ = (C * m + L) * 4;
        for (let X = 0; X < 4; X++) {
          const E = v[X].data;
          ((E[$] = E[$ + 1] = E[$ + 2] = 255), (E[$ + 3] = Math.round(255 * T[X])));
        }
      }
    b.forEach((C, L) => C.getContext('2d').putImageData(v[L], 0, 0));
  }
  const x = [
      [
        [f.spring, 7.4, 17, !1],
        [f.spring, 11.8, -38, !1],
      ],
      [
        [f.summer, 7, -23, !1, 'rgba(126,168,84,0.14)'],
        [f.summer, 12.4, 31, !1, 'rgba(126,168,84,0.14)'],
      ],
      [
        [f.autumn, 7.8, 11, !1, 'rgba(104,82,70,0.26)'],
        [f.autumn, 12.9, -42, !1, 'rgba(104,82,70,0.26)'],
      ],
      [
        [h.snow, 8.4, 29, !0],
        [h.snow, 13.1, -19, !0],
      ],
    ],
    g = l(s, Be),
    y = g.getContext('2d'),
    k = l(s, Be),
    w = k.getContext('2d'),
    S = 192,
    A = Math.max(2, Math.round((S * r) / c)),
    D = l(S, A);
  {
    const v = D.getContext('2d'),
      T = u(4117);
    for (let C = 0; C < 170; C++) {
      const L = T() * S,
        $ = T() * A,
        X = 5 + T() * 13,
        E = v.createRadialGradient(L, $, 0, L, $, X);
      (E.addColorStop(0, 'rgba(255,255,255,0.62)'),
        E.addColorStop(0.55, 'rgba(255,255,255,0.3)'),
        E.addColorStop(1, 'rgba(255,255,255,0)'),
        (v.fillStyle = E),
        v.beginPath(),
        v.ellipse(L, $, X, X * (0.55 + T() * 0.4), T() * Br, 0, Br),
        v.fill());
    }
  }
  const I = (v, T, C) => {
      const L = Math.max(48, Math.min(v.width, Math.round(T * i * 1.15)));
      if (L >= v.width && !C) return v;
      let $ = v;
      for (; $.width > L * 2;) {
        const N = l($.width >> 1, $.height >> 1),
          q = N.getContext('2d');
        ((q.imageSmoothingEnabled = !0),
          (q.imageSmoothingQuality = 'high'),
          q.drawImage($, 0, 0, N.width, N.height),
          ($ = N));
      }
      const X = l(L, L),
        E = X.getContext('2d');
      return (
        (E.imageSmoothingEnabled = !0),
        (E.imageSmoothingQuality = 'high'),
        E.drawImage($, 0, 0, L, L),
        C && ((E.fillStyle = C), E.fillRect(0, 0, L, L)),
        X
      );
    },
    z = x.map((v) => v.map(([T, C, L, $, X]) => Vl(y, I(T, C, X), i, C, L, $))),
    P = (v, T, C, L) => {
      ((y.globalCompositeOperation = 'source-over'),
        y.clearRect(0, 0, s, Be),
        y.save(),
        y.translate(0, -C),
        (y.fillStyle = z[v][T]),
        y.fillRect(0, C, s, L),
        y.restore(),
        (y.globalCompositeOperation = 'destination-in'),
        (y.imageSmoothingEnabled = !0),
        y.drawImage(b[v], 0, 0, m, M, 0, -C, s, a),
        T && y.drawImage(D, 0, 0, S, A, 0, -C, s, a));
    };
  for (let v = 0; v < a; v += Be) {
    const T = Math.min(Be, a - v);
    ((w.globalCompositeOperation = 'source-over'),
      w.clearRect(0, 0, s, Be),
      (w.globalCompositeOperation = 'lighter'));
    for (let C = 0; C < 4; C++) (P(C, 0, v, T), w.drawImage(g, 0, 0));
    ((t.globalCompositeOperation = 'source-over'), t.drawImage(k, 0, 0, s, T, 0, v, s, T));
    for (let C = 0; C < 4; C++) (P(C, 1, v, T), t.drawImage(g, 0, 0, s, T, 0, v, s, T));
  }
  {
    const T = Math.max(2, Math.round((96 * r) / c)),
      C = l(96, T),
      L = C.getContext('2d'),
      $ = L.createImageData(96, T);
    for (let X = 0; X < T; X++)
      for (let E = 0; E < 96; E++) {
        const N = p(E >> 2, X >> 2, 41) * 0.5 + p(E >> 1, X >> 1, 42) * 0.3 + p(E, X, 43) * 0.2,
          q = (X * 96 + E) * 4,
          O = N < 0.5;
        (($.data[q] = $.data[q + 1] = O ? 22 : 255),
          ($.data[q + 2] = O ? 44 : 236),
          ($.data[q + 3] = Math.round(Math.abs(N - 0.5) * 2 * (O ? 74 : 52))));
      }
    (L.putImageData($, 0, 0),
      t.save(),
      (t.imageSmoothingEnabled = !0),
      (t.imageSmoothingQuality = 'high'),
      t.drawImage(C, 0, 0, 96, T, 0, 0, s, a),
      t.restore());
  }
  return ((g.width = g.height = k.width = k.height = 0), !0);
}
function $2(t, o, s) {
  const { PX: a, GX0: i, GZ0: n, art: e, rng: c } = o,
    r = (p) => (p - i) * a,
    l = (p) => (p - n) * a,
    f = c(977),
    h = e ? Vl(t, e.stone, a, 9.5, 14, !0) : 'rgb(132,126,118)';
  (t.save(),
    t.beginPath(),
    t.rect(r(s.minX) - 4e3, l(s.minZ) - 4e3, 8e3 + (s.maxX - s.minX) * a, 8e3 + (s.maxZ - s.minZ) * a));
  const d = [],
    u = (p, m, M, b) => {
      const x = Math.hypot(M - p, b - m),
        g = Math.round(x / 2.2);
      for (let y = 0; y < g; y++) {
        const k = y / g,
          w = 0.3 + f() * 1.5,
          S = -(b - m) / x,
          A = (M - p) / x;
        d.push([p + (M - p) * k + S * w, m + (b - m) * k + A * w]);
      }
    };
  (u(s.minX, s.minZ, s.maxX, s.minZ),
    u(s.maxX, s.minZ, s.maxX, s.maxZ),
    u(s.maxX, s.maxZ, s.minX, s.maxZ),
    u(s.minX, s.maxZ, s.minX, s.minZ),
    d.forEach(([p, m], M) => (M ? t.lineTo(r(p), l(m)) : t.moveTo(r(p), l(m)))),
    t.closePath(),
    (t.fillStyle = h),
    t.fill('evenodd'),
    (t.fillStyle = 'rgba(96,88,84,0.42)'),
    t.fill('evenodd'),
    t.restore(),
    t.save(),
    (t.strokeStyle = 'rgba(52,44,40,0.3)'),
    (t.lineWidth = 0.7 * a),
    (t.lineJoin = 'round'),
    t.beginPath(),
    d.forEach(([p, m], M) => (M ? t.lineTo(r(p), l(m)) : t.moveTo(r(p), l(m)))),
    t.closePath(),
    t.stroke(),
    t.restore());
}
function L2(t) {
  const { look: o, GW: s, GH: a, rng: i, tier: n = 'high' } = t,
    e = new le();
  e.name = 'hoasonCloudSea';
  const c = new X0(o.sea),
    r = new X0(o.puff),
    l = new X0(o.sky),
    f = new Co(...(t.sun || [-20, 35, 12])).normalize(),
    h = {
      uTime: { value: 0 },
      uLit: { value: c },
      uShade: { value: r },
      uSky: { value: l },
      uSun: { value: f },
    },
    d = new wo(
      new Pe(1100, 1100).rotateX(-Math.PI / 2),
      new Ec({
        uniforms: h,
        vertexShader: `
      varying vec2 at;
      void main() { vec4 w = modelMatrix * vec4(position, 1.); at = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `
      varying vec2 at;
      uniform float uTime;
      uniform vec3 uLit, uShade, uSky, uSun;
      ${Wr}
      float field(vec2 q) { float n = fbm(q); return .64 * n + .36 * fbm(q * 2.3 + 7.1 + n); }
      void main() {
        vec2 q = at * .017 + vec2(uTime * .0035, uTime * .0012);
        float h = field(q);
        float toSun = field(q + normalize(uSun.xz + .0001) * .05) - h; // (higher toward the sun: this side is in its own shade)
        float billow = smoothstep(.26, .74, h);
        vec3 c = mix(uShade, uLit, billow);
        c += (uLit - uShade) * clamp(-toSun * 5.5, -.35, .5) * (.35 + .65 * billow);
        c = mix(c, uSky, smoothstep(150., 430., length(at)));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
      }),
    );
  ((d.position.y = -16), (d.frustumCulled = !1), e.add(d));
  const u = (t.hours || []).map((y) => [new X0(y.sea), new X0(y.puff), new X0(y.sky)]),
    p = {
      group: e,
      update(y) {
        h.uTime.value = y;
      },
      setHour(y) {
        u.length < 2 ||
          (c.copy(u[0][0]).lerp(u[1][0], y),
          r.copy(u[0][1]).lerp(u[1][1], y),
          l.copy(u[0][2]).lerp(u[1][2], y));
      },
    };
  if (t.mist) {
    d.renderOrder = 2;
    const y = new wo(
      d.geometry,
      new Ec({
        uniforms: h,
        transparent: !0,
        depthWrite: !1,
        vertexShader: d.material.vertexShader,
        fragmentShader: `
        varying vec2 at;
        uniform float uTime;
        uniform vec3 uLit, uShade;
        ${Wr}
        void main(){
          vec2 p = vec2(at.x-.51*at.y,at.y+.36*at.x)*vec2(.041,.077) - vec2(.053,.016)*uTime;
          float n = fbm(p*.61);
          float mist = .59*n+.41*fbm(p*1.53+n*2.5);
          gl_FragColor = vec4(mix(uShade, uLit, .41+mist*.62),.69*smoothstep(.29,.75,mist));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      }),
    );
    return ((y.position.y = -5), (y.name = 'hoasonMist'), e.add(y), p);
  }
  const m = new Vn(1, n === 'low' ? 1 : 2),
    M = Math.round((n === 'low' ? 0.2 : 0.3) * (s + a)),
    b = new Zl(
      m,
      new Ec({
        uniforms: h,
        vertexShader: `
      varying vec3 vN, vW;
      void main() {
        mat4 m = modelMatrix * instanceMatrix;
        vec4 w = m * vec4(position, 1.);
        vW = w.xyz; vN = normalize(mat3(m) * normal);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
        fragmentShader: `
      varying vec3 vN, vW;
      uniform vec3 uLit, uShade, uSky, uSun;
      void main() {
        vec3 n = normalize(vN);
        float l = smoothstep(-.35, .85, .55 * n.y + .45 * dot(n, uSun));
        vec3 c = mix(uShade, uLit, l);
        c = mix(c, uSky, smoothstep(150., 430., length(vW.xz)));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
      }),
      M,
    ),
    x = new Ol(),
    g = i(31007);
  for (let y = 0; y < M; y++) {
    const k = g() * Math.PI * 2,
      w = s / 2 + 9 + g() * 30,
      S = a / 2 + 9 + g() * 30;
    (x.position.set(Math.cos(k) * w, -7 - g() * 8, Math.sin(k) * S),
      x.scale.set(7 + g() * 9, 2.2 + g() * 2.6, 6 + g() * 8),
      x.rotation.set(0, g() * 3, 0),
      x.updateMatrix(),
      b.setMatrixAt(y, x.matrix));
  }
  return ((b.castShadow = !1), (b.frustumCulled = !1), e.add(b), p);
}
const gt = Math.PI * 2,
  ur = -Math.SQRT1_2,
  dr = -Math.SQRT1_2,
  X2 = 5,
  aa = [201, 191, 173],
  jr = [146, 134, 118],
  E2 = [170, 159, 142],
  q2 = [92, 84, 75],
  N2 = [164, 153, 136],
  G2 = [186, 176, 157],
  Y2 = [122, 110, 92],
  Gc = [192, 181, 160],
  _2 = [138, 127, 111],
  Z2 = [162, 152, 136],
  Ta = [204, 158, 70],
  Xs = [246, 214, 136],
  Qa = [118, 84, 36],
  Rr = [46, 40, 36],
  O2 = [
    [204, 118, 148],
    [74, 140, 70],
    [192, 94, 40],
    [118, 158, 206],
  ],
  Hr = [
    [214, 170, 182],
    [196, 150, 112],
    [200, 160, 104],
    [196, 210, 226],
  ],
  zt = (t, o = 1) => `rgba(${t[0] | 0},${t[1] | 0},${t[2] | 0},${o})`,
  en = (t, o) => [t[0] * o, t[1] * o, t[2] * o],
  gc = (...t) => {
    let o = 2166136261;
    for (const s of t) ((o ^= Math.round(s * 64) | 0), (o = Math.imul(o, 16777619)));
    return o >>> 0;
  };
function Ja(t, o) {
  if (typeof OffscreenCanvas < 'u') return new OffscreenCanvas(t, o);
  const s = document.createElement('canvas');
  return ((s.width = t), (s.height = o), s);
}
const Qo = (t, o, s) => [t[0] * o + s, t[1] * o + s * 0.2, t[2] * o - s];
function gn(t, o) {
  t.moveTo(o[0][0], o[0][1]);
  for (let s = 1; s < o.length; s++) t.lineTo(o[s][0], o[s][1]);
  t.closePath();
}
function Ia(t) {
  let o = 0;
  for (let s = 0; s < t.length; s++) {
    const a = t[s],
      i = t[(s + 1) % t.length];
    o += a[0] * i[1] - i[0] * a[1];
  }
  return o / 2;
}
function hs(t, o) {
  const s = t.length,
    a = Ia(t) > 0 ? 1 : -1,
    i = [];
  for (let r = 0; r < s; r++) {
    const l = t[r],
      f = t[(r + 1) % s],
      h = f[0] - l[0],
      d = f[1] - l[1],
      u = Math.hypot(h, d) || 1,
      p = (-d / u) * a,
      m = (h / u) * a;
    i.push([l[0] + p * o, l[1] + m * o, h / u, d / u, p, m]);
  }
  const n = [];
  for (let r = 0; r < s; r++) {
    const l = i[(r + s - 1) % s],
      f = i[r],
      h = l[2] * f[3] - l[3] * f[2];
    if (Math.abs(h) < 1e-6) {
      n.push([f[0], f[1]]);
      continue;
    }
    const d = ((f[0] - l[0]) * f[3] - (f[1] - l[1]) * f[2]) / h;
    n.push([l[0] + l[2] * d, l[1] + l[3] * d]);
  }
  const e = Ia(t),
    c = Ia(n);
  return Math.sign(c) !== Math.sign(e) || Math.abs(c) < 2 || (o > 0 && Math.abs(c) > Math.abs(e)) ? null : n;
}
function W2(t, o, s, a, i) {
  const n = [],
    e = t.length;
  for (let c = 0; c < e; c++) {
    const r = t[c];
    if (o() >= s) {
      n.push(r);
      continue;
    }
    const l = t[(c + e - 1) % e],
      f = t[(c + 1) % e],
      h = Math.hypot(l[0] - r[0], l[1] - r[1]),
      d = Math.hypot(f[0] - r[0], f[1] - r[1]),
      u = Math.min(a + o() * (i - a), h * 0.35, d * 0.35);
    (n.push([r[0] + ((l[0] - r[0]) / h) * u, r[1] + ((l[1] - r[1]) / h) * u]),
      n.push([
        r[0] + ((f[0] - r[0]) / d) * u * (0.6 + o() * 0.6),
        r[1] + ((f[1] - r[1]) / d) * u * (0.6 + o() * 0.6),
      ]));
  }
  return n;
}
function Ca(t, o, s, a, i, n, e) {
  const c = Math.max(1, Math.ceil(((e - n) * i) / 0.7)),
    r = [];
  for (let l = 0; l <= c; l++) {
    const f = n + ((e - n) * l) / c;
    r.push([t + Math.cos(f) * i * s, o + Math.sin(f) * i * s]);
  }
  for (let l = c; l >= 0; l--) {
    const f = n + ((e - n) * l) / c;
    r.push([t + Math.cos(f) * a * s, o + Math.sin(f) * a * s]);
  }
  return r;
}
function Y1(t, o, s) {
  const a = t.length,
    i = Ia(t) > 0 ? 1 : -1;
  for (let n = 0; n < a; n++) {
    const e = t[n],
      c = t[(n + 1) % a],
      r = c[0] - e[0],
      l = c[1] - e[1],
      f = Math.hypot(r, l);
    if (f < o * 1.2) continue;
    const h = r / f,
      d = l / f,
      u = -d * i,
      p = h * i,
      m = -(u * ur + p * dr),
      M = m > 0.65 ? s.hi : m > 0.2 ? s.hiW : m < -0.65 ? s.lo : m < -0.2 ? s.loW : null;
    if (!M) continue;
    const b = Math.min(o * 0.7, f * 0.2),
      x = o * 0.5;
    (M.moveTo(e[0] + h * b + u * x, e[1] + d * b + p * x),
      M.lineTo(c[0] - h * b + u * x, c[1] - d * b + p * x));
  }
}
function F2(t, o, s, a, i) {
  const n = t.length,
    e = (o() * n) | 0,
    c = (e + 1 + ((o() * (n - 1)) | 0)) % n;
  if (e === c) return;
  const r = (y, k) => {
      const w = t[y],
        S = t[(y + 1) % n];
      return [w[0] + (S[0] - w[0]) * k, w[1] + (S[1] - w[1]) * k];
    },
    l = r(e, 0.25 + o() * 0.5),
    f = r(c, 0.25 + o() * 0.5),
    h = 3 + ((o() * 2) | 0),
    d = f[0] - l[0],
    u = f[1] - l[1],
    p = Math.hypot(d, u) || 1,
    m = -u / p,
    M = d / p,
    b = [l];
  for (let y = 1; y < h; y++) {
    const k = y / h,
      w = (o() - 0.5) * 0.35 * s;
    b.push([l[0] + d * k + m * w, l[1] + u * k + M * w]);
  }
  b.push(f);
  const x = ur * 0.05 * s,
    g = dr * 0.05 * s;
  (a.moveTo(b[0][0], b[0][1]), i.moveTo(b[0][0] - x, b[0][1] - g));
  for (let y = 1; y < b.length; y++) (a.lineTo(b[y][0], b[y][1]), i.lineTo(b[y][0] - x, b[y][1] - g));
}
const Ur = [
    [100, 14, 150, 52],
    [16, 102, 145, 52],
    [200, 102, 128, 52],
    [128, 186, 130, 52],
    [298, 186, 126, 52],
    [202, 272, 144, 52],
    [112, 357, 134, 52],
    [192, 442, 130, 52],
    [16, 442, 136, 52],
    [290, 14, 100, 52],
    [372, 102, 120, 52],
  ],
  Yc = new WeakMap();
let _c = null;
const Qr = new Map();
function Ul(t, o, s) {
  let a = 0,
    i = 0;
  for (let c = 0; c < o; c++) ((a += t[c]), (i += t[c] * t[c]));
  const n = a / o,
    e = Math.sqrt(Math.max(1e-6, i / o - n * n));
  return (c) => Math.max(0, Math.min(255, 128 + ((c - n) / e) * s));
}
function V2(t) {
  if (Yc.has(t)) return Yc.get(t);
  const o = t.stone,
    s = 512,
    a = o.getContext('2d').getImageData(0, 0, o.width, o.height).data,
    i = o.width,
    n = new Float32Array(s * s),
    e = new Float32Array(s * s),
    c = (() => {
      let b = 7;
      return () => ((b = (b * 1103515245 + 12345) >>> 0), b / 4294967296);
    })(),
    r = 10,
    l = s / r,
    f = 12;
  for (let b = 0; b < r; b++) {
    let x = c() * 128;
    const g = b * l - 4;
    for (let y = 0; y < 4; y++) {
      const [k, w, S, A] = Ur[(c() * Ur.length) | 0],
        D = c() < 0.5,
        I = Math.min(S, 128 + 2 * f),
        z = Math.min(A, l + 2 * f),
        P = k + ((c() * (S - I + 1)) | 0);
      for (let v = 0; v < z; v++)
        for (let T = 0; T < I; T++) {
          const C = P + (D ? I - 1 - T : T),
            L = w + v,
            $ = (L * i + C) * 4,
            X = a[$] * 0.3 + a[$ + 1] * 0.59 + a[$ + 2] * 0.11,
            E = Math.min(T, I - 1 - T, v, z - 1 - v),
            N = Math.min(1, (E + 1) / f),
            q = ((((x + T - f) | 0) % s) + s) % s,
            O = ((((g + v - f) | 0) % s) + s) % s,
            _ = O * s + q;
          ((n[_] += X * N), (e[_] += N));
        }
      x += 128;
    }
  }
  let h = 0,
    d = 0;
  for (let b = 0; b < s * s; b++) e[b] > 0 && ((n[b] /= e[b]), (h += n[b]), d++);
  for (let b = 0; b < s * s; b++) e[b] > 0 || (n[b] = h / d);
  const u = Ul(n, s * s, 26),
    p = Ja(s, s),
    m = p.getContext('2d'),
    M = m.createImageData(s, s);
  for (let b = 0; b < s * s; b++) {
    const x = u(n[b]);
    ((M.data[b * 4] = M.data[b * 4 + 1] = M.data[b * 4 + 2] = x), (M.data[b * 4 + 3] = 255));
  }
  return (m.putImageData(M, 0, 0), Yc.set(t, p), p);
}
function B2() {
  if (_c) return _c;
  const t = 256,
    o = new Float32Array(t * t),
    s = (r, l, f) => {
      let h = Math.imul(r, 374761393) + Math.imul(l, 668265263) + Math.imul(f, 982451653);
      return ((h = Math.imul(h ^ (h >>> 13), 1274126177)), ((h ^ (h >>> 16)) >>> 0) / 4294967296);
    },
    a = (r) => r * r * (3 - 2 * r);
  for (const [r, l, f] of [
    [64, 0.5, 1],
    [32, 0.8, 2],
    [16, 0.6, 3],
    [8, 0.4, 4],
    [4, 0.25, 5],
  ]) {
    const h = t / r;
    for (let d = 0; d < t; d++)
      for (let u = 0; u < t; u++) {
        const p = u / r,
          m = d / r,
          M = Math.floor(p),
          b = Math.floor(m),
          x = a(p - M),
          g = a(m - b),
          y = s(M % h, b % h, f),
          k = s((M + 1) % h, b % h, f),
          w = s(M % h, (b + 1) % h, f),
          S = s((M + 1) % h, (b + 1) % h, f);
        o[d * t + u] += l * (y + (k - y) * x + (w - y) * g + (y - k - w + S) * x * g);
      }
  }
  const i = Ul(o, t * t, 24),
    n = Ja(t, t),
    e = n.getContext('2d'),
    c = e.createImageData(t, t);
  for (let r = 0; r < t * t; r++) {
    const l = i(o[r]);
    ((c.data[r * 4] = c.data[r * 4 + 1] = c.data[r * 4 + 2] = l), (c.data[r * 4 + 3] = 255));
  }
  return (e.putImageData(c, 0, 0), (_c = n));
}
function j2(t) {
  let o;
  try {
    o = t.art && t.art.stone ? V2(t.art) : B2();
  } catch {
    o = null;
  }
  if (!o) return null;
  const s = Math.max(16, Math.round(X2 * t.PX)),
    a = o;
  let i = Qr.get(a);
  if ((i || Qr.set(a, (i = new Map())), i.has(s))) return i.get(s);
  let n = o;
  for (; n.width / 2 > s;) {
    const r = Ja(Math.max(s, n.width >> 1), Math.max(s, n.height >> 1)),
      l = r.getContext('2d');
    ((l.imageSmoothingEnabled = !0),
      (l.imageSmoothingQuality = 'high'),
      l.drawImage(n, 0, 0, r.width, r.height),
      (n = r));
  }
  const e = Ja(s, s),
    c = e.getContext('2d');
  return (
    (c.imageSmoothingEnabled = !0),
    (c.imageSmoothingQuality = 'high'),
    c.drawImage(n, 0, 0, s, s),
    i.set(s, e),
    e
  );
}
function ie(t, o, s, a) {
  const { PX: i } = o,
    n = a.R,
    e = s.map((d) => {
      let u = d.p;
      return (a.chip && (u = W2(u, n, a.chip, 0.06 * i, (a.chipMax || 0.28) * i)), hs(u, (a.joint * i) / 2));
    });
  for (let d = 0; d < s.length; d++) {
    const u = e[d];
    u && ((t.fillStyle = zt(s[d].c)), t.beginPath(), gn(t, u), t.fill());
  }
  const c = a.grain > 0 ? j2(o) : null;
  if (c) {
    const d = t.createPattern(c, 'repeat');
    if (d && typeof DOMMatrix < 'u') {
      (t.save(), (t.globalCompositeOperation = 'soft-light'), (t.globalAlpha = a.grain));
      for (let u = 0; u < s.length; u++) {
        const p = e[u];
        if (!p) continue;
        const m = n() * gt,
          M = Math.cos(m),
          b = Math.sin(m);
        (d.setTransform(new DOMMatrix([M, b, -b, M, p[0][0] + n() * c.width, p[0][1] + n() * c.height])),
          (t.fillStyle = d),
          t.beginPath(),
          gn(t, p),
          t.fill());
      }
      t.restore();
    }
  }
  const r = { hi: new Path2D(), hiW: new Path2D(), lo: new Path2D(), loW: new Path2D() },
    l = new Path2D(),
    f = new Path2D(),
    h = Math.max(0.9, a.bevel * i);
  for (let d = 0; d < s.length; d++) {
    const u = e[d];
    u && (Y1(u, h, r), s[d].crack && F2(u, n, i, l, f));
  }
  return (
    t.save(),
    (t.lineCap = 'butt'),
    (t.lineWidth = h),
    (t.strokeStyle = `rgba(255,248,230,${a.hi})`),
    t.stroke(r.hi),
    (t.strokeStyle = `rgba(255,248,230,${a.hi * 0.5})`),
    t.stroke(r.hiW),
    (t.strokeStyle = `rgba(52,42,34,${a.lo})`),
    t.stroke(r.lo),
    (t.strokeStyle = `rgba(52,42,34,${a.lo * 0.5})`),
    t.stroke(r.loW),
    (t.lineCap = 'round'),
    (t.lineJoin = 'round'),
    (t.lineWidth = Math.max(0.8, 0.06 * i)),
    (t.strokeStyle = 'rgba(255,246,226,0.28)'),
    t.stroke(f),
    (t.lineWidth = Math.max(0.8, 0.07 * i)),
    (t.strokeStyle = 'rgba(58,48,40,0.6)'),
    t.stroke(l),
    t.restore(),
    e
  );
}
function kc(t, o, s, a, i, n, e, c, r) {
  const l = new Path2D(),
    f = o.PX;
  for (const h of s) {
    if (!h || a() >= i) continue;
    const d = (a() * h.length) | 0,
      u = h[d],
      p = h[(d + 2) % h.length],
      m = u[0] + (p[0] - u[0]) * (0.2 + a() * 0.3),
      M = u[1] + (p[1] - u[1]) * (0.2 + a() * 0.3),
      b = (c + a() * (r - c)) * f;
    (l.moveTo(m + b, M), l.ellipse(m, M, b, b * (0.5 + a() * 0.4), a() * 3, 0, gt));
  }
  ((t.fillStyle = zt(n, e)), t.fill(l));
}
function Ws(t, o, s, a, i, n, e, c) {
  const r = new Path2D();
  for (const l of s) {
    if (a() >= i) continue;
    const f = l.p,
      h = (a() * f.length) | 0,
      d = f[h],
      u = f[(h + 1) % f.length],
      p = a() * 0.4,
      m = p + 0.25 + a() * 0.4;
    (r.moveTo(d[0] + (u[0] - d[0]) * p, d[1] + (u[1] - d[1]) * p),
      r.lineTo(d[0] + (u[0] - d[0]) * Math.min(1, m), d[1] + (u[1] - d[1]) * Math.min(1, m)));
  }
  (t.save(),
    (t.lineCap = 'round'),
    (t.lineWidth = c * o.PX),
    (t.strokeStyle = zt(n, e)),
    t.stroke(r),
    t.restore());
}
function R2(t, o, s, a, i) {
  const n = a * i;
  ((t.fillStyle = 'rgba(40,30,22,0.45)'),
    t.beginPath(),
    t.arc(o + 0.06 * i, s + 0.06 * i, n * 1.08, 0, gt),
    t.fill());
  const e = t.createRadialGradient(o - n * 0.35, s - n * 0.35, n * 0.1, o, s, n);
  (e.addColorStop(0, zt(Xs)),
    e.addColorStop(0.55, zt(Ta)),
    e.addColorStop(1, zt(Qa)),
    (t.fillStyle = e),
    t.beginPath(),
    t.arc(o, s, n, 0, gt),
    t.fill(),
    (t.strokeStyle = zt(Qa, 0.9)),
    (t.lineWidth = Math.max(0.8, 0.07 * i)),
    t.beginPath(),
    t.arc(o, s, n * 0.5, 0, gt),
    t.stroke(),
    (t.fillStyle = zt(Xs, 0.9)),
    t.beginPath(),
    t.arc(o - n * 0.3, s - n * 0.3, n * 0.18, 0, gt),
    t.fill());
}
function H2(t, o, s) {
  const { X: a, Y: i, PX: n } = o,
    e = o.rng(gc(s.x, s.z, 101)),
    c = a(s.x),
    r = i(s.z),
    l = s.plat ?? 16.8,
    f = s.seasonA,
    h = s.tri || [7, 0, 5, 2, 6, 1, 4, 3],
    d = s.inlay || O2,
    u = s.entries || [-Math.PI / 2, Math.PI / 4, (3 * Math.PI) / 4, -Math.PI / 4, (-3 * Math.PI) / 4],
    p = (x, g) => [c + Math.cos(g) * x * n, r + Math.sin(g) * x * n],
    m = (x) => (x / 8) * gt + Math.PI / 8,
    M = (x) => {
      t.beginPath();
      for (let g = 0; g < 8; g++) {
        const [y, k] = p(x, m(g));
        g ? t.lineTo(y, k) : t.moveTo(y, k);
      }
      t.closePath();
    },
    b = (x) => {
      (t.beginPath(), t.arc(c, r, x * n, 0, gt));
    };
  (t.save(), (t.lineJoin = 'round'));
  for (const [x, g] of [
    [1.2, 0.07],
    [0.6, 0.1],
  ])
    (M(l + 0.9), (t.lineWidth = x * n), (t.strokeStyle = `rgba(40,34,24,${g})`), t.stroke());
  (t.restore(), M(l + 0.9), (t.fillStyle = zt(q2)), t.fill(), M(l + 0.05), (t.fillStyle = zt(jr)), t.fill());
  {
    const x = [];
    for (let g = 0; g < 8; g++) {
      const y = m(g),
        k = m(g + 1),
        w = p(l + 0.02, y),
        S = p(l + 0.02, k),
        A = p(l + 0.84, y),
        D = p(l + 0.84, k),
        I = Math.max(3, Math.round((0.765 * (l + 0.45)) / 1.35)),
        z = [0];
      for (let P = 1; P < I; P++) z.push((P + (e() - 0.5) * 0.35) / I);
      z.push(1);
      for (let P = 0; P < I; P++) {
        const v = z[P],
          T = z[P + 1],
          C = (L, $, X) => [L[0] + ($[0] - L[0]) * X, L[1] + ($[1] - L[1]) * X];
        x.push({
          p: [C(w, S, v), C(w, S, T), C(A, D, T), C(A, D, v)],
          c: Qo(E2, 0.9 + e() * 0.14, (e() - 0.5) * 8),
          crack: e() < 0.12,
        });
      }
    }
    ie(t, o, x, {
      joint: 0.11,
      bevel: 0.14,
      hi: 0.42,
      lo: 0.32,
      grain: 0.75,
      chip: 0.22,
      chipMax: 0.22,
      R: e,
    });
  }
  {
    const x = [];
    for (let k = 4.4; k < l; k += 1.8) x.push(k);
    x.push(l);
    const g = [];
    for (let k = 0; k < x.length - 1; k++) {
      const w = x[k],
        S = x[k + 1],
        A = (w + S) / 2,
        D = Math.max(2, Math.round((0.765 * A) / 1.75));
      for (let I = 0; I < 8; I++) {
        const z = m(I),
          P = m(I + 1),
          v = p(w, z),
          T = p(w, P),
          C = p(S, z),
          L = p(S, P),
          $ = ((k + I) % 2) * 0.5 + (e() - 0.5) * 0.2,
          X = [0];
        for (let E = 0; E <= D; E++) {
          const N = (E + $) / D + (e() - 0.5) * (0.22 / D);
          N > 0.1 / D + 0.04 && N < 1 - 0.04 - 0.1 / D && X.push(N);
        }
        X.push(1);
        for (let E = 0; E < X.length - 1; E++) {
          const N = X[E],
            q = X[E + 1],
            O = (R, F, W) => [R[0] + (F[0] - R[0]) * W, R[1] + (F[1] - R[1]) * W],
            _ = e(),
            V = _ < 0.07 ? 1.05 : _ < 0.13 ? 0.9 : 0.93 + e() * 0.1;
          g.push({
            p: [O(v, T, N), O(v, T, q), O(C, L, q), O(C, L, N)],
            c: Qo(aa, V, (e() - 0.35) * 9),
            crack: e() < 0.06,
          });
        }
      }
    }
    const y = ie(t, o, g, {
      joint: 0.1,
      bevel: 0.13,
      hi: 0.3,
      lo: 0.13,
      grain: 0.9,
      chip: 0.06,
      chipMax: 0.26,
      R: e,
    });
    kc(t, o, y, e, 0.18, [120, 104, 84], 0.06, 0.3, 0.7);
  }
  (t.save(), (t.lineCap = 'round'));
  for (const x of u) {
    const [g, y] = p(l - 0.6, x),
      [k, w] = p(5.6, x);
    for (const [S, A] of [
      [3.2, 0.06],
      [2, 0.07],
      [1, 0.06],
    ])
      ((t.strokeStyle = `rgba(250,240,220,${A})`),
        (t.lineWidth = S * n),
        t.beginPath(),
        t.moveTo(g, y),
        t.lineTo(k, w),
        t.stroke());
  }
  t.restore();
  {
    const x = t.createRadialGradient(c, r, 5.4 * n, c, r, 11 * n);
    (x.addColorStop(0, 'rgba(255,246,228,0.10)'),
      x.addColorStop(1, 'rgba(255,246,228,0)'),
      b(11),
      (t.fillStyle = x),
      t.fill());
  }
  {
    (b(4.42), (t.fillStyle = zt(jr)), t.fill());
    const x = [],
      g = 12,
      y = e() * gt;
    for (let k = 0; k < g; k++)
      x.push({
        p: Ca(c, r, n, 3.3, 4.42, y + (k / g) * gt, y + ((k + 1) / g) * gt),
        c: Qo(N2, 0.94 + e() * 0.08, (e() - 0.5) * 6),
      });
    ie(t, o, x, { joint: 0.1, bevel: 0.12, hi: 0.3, lo: 0.2, grain: 0.6, R: e });
  }
  {
    (t.beginPath(),
      t.arc(c, r, 5.4 * n, 0, gt),
      t.arc(c, r, 4.42 * n, 0, gt, !0),
      (t.fillStyle = zt(en(aa, 0.8))),
      t.fill());
    const k = 16,
      w = (gt / k) * 0.36,
      S = 0.27,
      A = [];
    for (let D = 0; D < k; D++) {
      const I = (D / k) * gt + gt / k / 2;
      A.push({
        p: [p(4.92, I - w), p(4.92 - S, I), p(4.92, I + w), p(4.92 + S, I)],
        c: Qo(aa, 1.02 + e() * 0.03, 2),
      });
    }
    (t.save(),
      (t.lineJoin = 'round'),
      (t.strokeStyle = 'rgba(70,58,48,0.7)'),
      (t.lineWidth = Math.max(1, 0.1 * n)));
    for (const D of A) (t.beginPath(), gn(t, D.p), t.stroke());
    (t.restore(), ie(t, o, A, { joint: 0, bevel: 0.1, hi: 0.55, lo: 0.4, grain: 0.4, R: e }));
    for (let D = 0; D < k; D++) {
      const [I, z] = p(4.92, (D / k) * gt);
      ((t.fillStyle = 'rgba(60,50,42,0.55)'),
        t.beginPath(),
        t.arc(I, z, 0.15 * n, 0, gt),
        t.fill(),
        (t.fillStyle = zt(en(aa, 0.98))),
        t.beginPath(),
        t.arc(I - 0.02 * n, z - 0.02 * n, 0.1 * n, 0, gt),
        t.fill());
    }
    ((t.strokeStyle = 'rgba(64,54,46,0.75)'), (t.lineWidth = Math.max(1, 0.1 * n)), b(4.42), t.stroke());
  }
  for (const x of [5.4, 10])
    (b(x),
      (t.lineWidth = 0.36 * n),
      (t.strokeStyle = zt(Ta)),
      t.stroke(),
      (t.lineWidth = 0.2 * n),
      (t.strokeStyle = zt(Rr)),
      t.stroke(),
      t.save(),
      (t.lineWidth = Math.max(0.8, 0.06 * n)),
      (t.strokeStyle = 'rgba(180,170,160,0.45)'),
      t.beginPath(),
      t.arc(c, r, (x - 0.04) * n, Math.PI * 0.85, Math.PI * 1.65),
      t.stroke(),
      t.restore());
  {
    const x = [];
    for (let w = 0; w < 8; w++) {
      const S = (w / 8) * gt,
        A = c + Math.cos(S) * 7.7 * n,
        D = r + Math.sin(S) * 7.7 * n,
        I = S + Math.PI / 2,
        z = Math.cos(I),
        P = Math.sin(I),
        v = (C, L) => [A + (C * z - L * P) * n, D + (C * P + L * z) * n],
        T = (C, L, $, X) => [v(C, L), v(C + $, L), v(C + $, L + X), v(C, L + X)];
      for (let C = 0; C < 3; C++) {
        const L = (h[w] >> C) & 1,
          $ = (C - 1) * 0.5,
          X = 1.9,
          E = 0.28;
        L
          ? (x.push(T(-X / 2, $ - E / 2, X * 0.42, E)), x.push(T(X * 0.08, $ - E / 2, X * 0.42, E)))
          : x.push(T(-X / 2, $ - E / 2, X, E));
      }
    }
    const g = Math.max(0.75, 0.05 * n);
    t.fillStyle = 'rgba(60,46,34,0.3)';
    for (const w of x) {
      const S = hs(w, -g * 1.6);
      S &&
        (t.beginPath(),
        gn(
          t,
          S.map(([A, D]) => [A + 0.03 * n, D + 0.03 * n]),
        ),
        t.fill());
    }
    t.fillStyle = zt(Ta);
    for (const w of x) {
      const S = hs(w, -g);
      S && (t.beginPath(), gn(t, S), t.fill());
    }
    const y = { hi: new Path2D(), hiW: new Path2D(), lo: new Path2D(), loW: new Path2D() };
    for (const w of x) {
      const S = hs(w, -g);
      S && Y1(S, g, y);
    }
    (t.save(),
      (t.lineWidth = g),
      (t.strokeStyle = zt(Xs, 0.85)),
      t.stroke(y.hi),
      (t.strokeStyle = zt(Xs, 0.45)),
      t.stroke(y.hiW),
      (t.strokeStyle = zt(Qa, 0.7)),
      t.stroke(y.lo),
      (t.strokeStyle = zt(Qa, 0.35)),
      t.stroke(y.loW),
      t.restore(),
      (t.fillStyle = zt(Rr)));
    for (const w of x) (t.beginPath(), gn(t, w), t.fill());
    const k = { hi: new Path2D(), hiW: new Path2D(), lo: new Path2D(), loW: new Path2D() };
    for (const w of x) Y1(w, Math.max(1, 0.07 * n), k);
    (t.save(),
      (t.lineWidth = Math.max(1, 0.07 * n)),
      (t.strokeStyle = 'rgba(170,160,150,0.55)'),
      t.stroke(k.hi),
      (t.strokeStyle = 'rgba(170,160,150,0.3)'),
      t.stroke(k.hiW),
      t.restore());
  }
  for (let x = 0; x < 4; x++) {
    const g = f[x] - Math.PI / 4,
      y = f[x] + Math.PI / 4;
    (t.save(),
      (t.lineCap = 'butt'),
      (t.strokeStyle = 'rgba(64,52,44,0.92)'),
      (t.lineWidth = 1.15 * n),
      t.beginPath(),
      t.arc(c, r, 13 * n, g + 0.05, y - 0.05),
      t.stroke(),
      (t.strokeStyle = zt(Ta)),
      (t.lineWidth = 1.03 * n),
      t.beginPath(),
      t.arc(c, r, 13 * n, g + 0.055, y - 0.055),
      t.stroke());
    const k = g + 0.06,
      w = y - 0.06,
      S = 14,
      A = d[x];
    for (let D = 0; D < S; D++) {
      const I = k + ((w - k) * D) / S,
        z = k + ((w - k) * (D + 1)) / S,
        P = 0.94 + e() * 0.1;
      ((t.strokeStyle = zt(en(A, P))),
        (t.lineWidth = 0.85 * n),
        t.beginPath(),
        t.arc(c, r, 13 * n, I, z + 0.002),
        t.stroke());
      const v = (I + z) / 2,
        T = Math.cos(v) * ur + Math.sin(v) * dr,
        C = T > 0 ? 1 : -1,
        L = Math.abs(T);
      ((t.strokeStyle = `rgba(255,255,250,${0.12 + 0.2 * L})`),
        (t.lineWidth = 0.16 * n),
        t.beginPath(),
        t.arc(c, r, (13 + C * 0.22) * n, I + 0.004, z - 0.004),
        t.stroke(),
        (t.strokeStyle = `rgba(30,20,20,${0.08 + 0.12 * L})`),
        (t.lineWidth = 0.12 * n),
        t.beginPath(),
        t.arc(c, r, (13 - C * 0.33) * n, I, z),
        t.stroke());
    }
    ((t.strokeStyle = 'rgba(40,30,26,0.45)'), (t.lineWidth = Math.max(0.8, 0.06 * n)));
    for (let D = 1; D < S; D++) {
      const I = k + ((w - k) * D) / S,
        [z, P] = p(12.575, I),
        [v, T] = p(13.425, I);
      (t.beginPath(), t.moveTo(z, P), t.lineTo(v, T), t.stroke());
    }
    t.lineWidth = Math.max(0.8, 0.05 * n);
    for (const D of [12.55, 13.45])
      ((t.strokeStyle = zt(Xs, 0.5)), t.beginPath(), t.arc(c, r, D * n, k, w), t.stroke());
    t.restore();
  }
  for (let x = 0; x < 4; x++) {
    const g = f[x] + Math.PI / 4,
      [y, k] = p(13, g);
    R2(t, y, k, 0.55, n);
  }
  (t.save(), M(l), t.clip(), (t.lineJoin = 'round'));
  for (const [x, g] of [
    [2.8, 0.05],
    [1.6, 0.06],
    [0.7, 0.08],
  ])
    (M(l), (t.lineWidth = x * n), (t.strokeStyle = `rgba(56,46,36,${g})`), t.stroke());
  t.restore();
  {
    const x = t.createRadialGradient(c, r, 3.45 * n, c, r, 4.7 * n);
    (x.addColorStop(0, 'rgba(46,38,30,0.5)'),
      x.addColorStop(0.4, 'rgba(46,38,30,0.2)'),
      x.addColorStop(1, 'rgba(46,38,30,0)'),
      b(4.7),
      (t.fillStyle = x),
      t.fill());
  }
  s.ring &&
    (t.save(),
    (t.strokeStyle = 'rgba(70,60,50,0.25)'),
    (t.lineWidth = 0.35 * n),
    t.setLineDash([1 * n, 1 * n]),
    b(s.ring + 0.5),
    t.stroke(),
    t.restore());
}
function U2(t, o, s) {
  const { X: a, Y: i, PX: n } = o,
    e = o.rng(gc(s.x, s.z, 202)),
    c = a(s.x),
    r = i(s.z),
    l = s.r + 2.2,
    f = Hr[s.season] || Hr[0],
    h = en(f, 0.6),
    d = en(f, 0.8),
    u = (x) => {
      (t.beginPath(), t.arc(c, r, x * n, 0, gt));
    };
  {
    const x = t.createRadialGradient(c, r, l * n, c, r, (l + 1.2) * n);
    (x.addColorStop(0, 'rgba(40,34,26,0.3)'),
      x.addColorStop(1, 'rgba(40,34,26,0)'),
      u(l + 1.2),
      (t.fillStyle = x),
      t.fill());
  }
  (u(l + 0.4), (t.fillStyle = zt(en(f, 0.5))), t.fill(), u(l + 0.02), (t.fillStyle = zt(h)), t.fill());
  {
    const x = Math.round((gt * (l + 0.2)) / 1.2),
      g = e() * gt,
      y = [];
    for (let k = 0; k < x; k++)
      y.push({
        p: Ca(c, r, n, l + 0.02, l + 0.38, g + (k / x) * gt, g + ((k + 1) / x) * gt),
        c: Qo(d, 0.9 + e() * 0.14, (e() - 0.5) * 6),
        crack: e() < 0.1,
      });
    ie(t, o, y, { joint: 0.1, bevel: 0.1, hi: 0.4, lo: 0.3, grain: 0.7, chip: 0.2, chipMax: 0.16, R: e });
  }
  const p = [];
  for (let x = 1.6; x < l - 0.1; x += 1.6) p.push(x);
  p.push(l);
  const m = [];
  for (let x = 0; x < p.length - 1; x++) {
    const g = p[x],
      y = p[x + 1],
      k = x === p.length - 2,
      w = (g + y) / 2,
      S = Math.max(8, Math.round((gt * w) / (k ? 1.45 : 1.6))),
      A = e() * gt;
    for (let D = 0; D < S; D++) {
      const I = (e() - 0.5) * 0.18 * (gt / S),
        z = A + (D / S) * gt + (D ? I : 0),
        P = A + ((D + 1) / S) * gt,
        v = k ? 0.88 + e() * 0.06 : 0.93 + e() * 0.1;
      m.push({ p: Ca(c, r, n, g, y, z, P), c: Qo(f, v, (e() - 0.5) * 8), crack: e() < 0.07, border: k });
    }
  }
  m.push({ p: Ca(c, r, n, 1e-4, 1.6, 0, gt), c: Qo(f, 1, 0) });
  const M = ie(t, o, m, {
    joint: 0.1,
    bevel: 0.12,
    hi: 0.34,
    lo: 0.2,
    grain: 0.65,
    chip: 0.06,
    chipMax: 0.22,
    R: e,
  });
  {
    const x = new Path2D(),
      g = new Path2D(),
      y = n;
    for (let k = 0; k < m.length; k++) {
      if (!m[k].border || !M[k]) continue;
      const w = hs(M[k], 0.17 * y);
      w &&
        (gn(x, w),
        gn(
          g,
          w.map(([S, A]) => [S + 0.05 * y, A + 0.05 * y]),
        ));
    }
    (t.save(),
      (t.lineJoin = 'round'),
      (t.lineWidth = Math.max(0.8, 0.07 * n)),
      (t.strokeStyle = 'rgba(255,248,232,0.35)'),
      t.stroke(g),
      (t.lineWidth = Math.max(0.9, 0.08 * n)),
      (t.strokeStyle = zt(en(f, 0.45), 0.7)),
      t.stroke(x),
      t.restore(),
      (t.strokeStyle = zt(en(f, 0.42), 0.7)),
      (t.lineWidth = Math.max(1, 0.1 * n)),
      u(p[p.length - 2]),
      t.stroke());
  }
  {
    (t.save(),
      (t.lineWidth = Math.max(0.9, 0.08 * n)),
      (t.strokeStyle = 'rgba(255,248,232,0.35)'),
      t.beginPath(),
      t.arc(c + 0.04 * n, r + 0.04 * n, 1.12 * n, 0, gt),
      t.stroke(),
      (t.strokeStyle = zt(en(f, 0.45), 0.75)),
      u(1.12),
      t.stroke(),
      (t.lineJoin = 'round'));
    for (let x = 0; x < 8; x++) {
      const g = (x / 8) * gt + Math.PI / 8,
        y = (w, S) => [c + Math.cos(S) * w * n, r + Math.sin(S) * w * n],
        k = [y(0.22, g), y(0.62, g - 0.32), y(0.95, g), y(0.62, g + 0.32)];
      (t.beginPath(), gn(t, k), t.stroke());
    }
    t.restore();
  }
  const b = s.season;
  if (
    (b === 3
      ? Ws(t, o, m, e, 0.35, [236, 242, 250], 0.75, 0.13)
      : b === 1
        ? Ws(t, o, m, e, 0.12, [92, 120, 58], 0.5, 0.12)
        : kc(t, o, M, e, 0.12, en(f, 0.6), 0.08, 0.25, 0.6),
    b !== 1)
  ) {
    const x =
      b === 0
        ? [
            [242, 186, 204],
            [252, 226, 232],
            [220, 150, 176],
          ]
        : b === 2
          ? [
              [196, 74, 40],
              [222, 128, 46],
              [236, 182, 70],
            ]
          : [
              [246, 250, 252],
              [226, 234, 244],
            ];
    for (let g = 0; g < 26; g++) {
      const y = e() * gt,
        k = Math.sqrt(e()) * l,
        w = c + Math.cos(y) * k * n,
        S = r + Math.sin(y) * k * n,
        A = (b === 2 ? 0.17 : 0.11) * n * (0.7 + e() * 0.7);
      ((t.fillStyle = zt(x[(e() * x.length) | 0], 0.9)),
        t.beginPath(),
        t.ellipse(w, S, A, A * 0.6, e() * 3, 0, gt),
        t.fill());
    }
  }
}
function Q2(t, o, s) {
  const { X: a, Y: i, PX: n } = o,
    e = o.rng(gc(s.minX, s.minZ, 303)),
    c = s.minX - 0.4,
    r = s.maxX + 0.4,
    l = s.minZ - 0.4,
    f = s.maxZ + 0.4,
    h = 0.8,
    d = (M, b, x, g) => [
      [a(M), i(b)],
      [a(x), i(b)],
      [a(x), i(g)],
      [a(M), i(g)],
    ];
  (t.save(), (t.lineJoin = 'round'));
  for (const [M, b] of [
    [1.2, 0.07],
    [0.6, 0.1],
  ])
    ((t.lineWidth = M * n),
      (t.strokeStyle = `rgba(40,34,24,${b})`),
      t.strokeRect(a(c), i(l), (r - c) * n, (f - l) * n));
  (t.restore(), (t.fillStyle = zt(_2)), t.fillRect(a(c), i(l), (r - c) * n, (f - l) * n));
  const u = [];
  {
    const M = (x, g, y) => {
        let k = x;
        for (; k < g - 0.01;) {
          let w = 1.6 + e() * 0.9;
          (g - k - w < 0.9 && (w = g - k), y(k, k + w), (k += w));
        }
      },
      b = () => Qo(Z2, 0.92 + e() * 0.1, (e() - 0.35) * 7);
    for (const [x, g] of [
      [c, l],
      [r - h, l],
      [c, f - h],
      [r - h, f - h],
    ])
      u.push({ p: d(x, g, x + h, g + h), c: b() });
    (M(c + h, r - h, (x, g) => {
      u.push({ p: d(x, l, g, l + h), c: b(), crack: e() < 0.05 });
    }),
      M(c + h, r - h, (x, g) => {
        u.push({ p: d(x, f - h, g, f), c: b(), crack: e() < 0.05 });
      }),
      M(l + h, f - h, (x, g) => {
        u.push({ p: d(c, x, c + h, g), c: b(), crack: e() < 0.05 });
      }),
      M(l + h, f - h, (x, g) => {
        u.push({ p: d(r - h, x, r, g), c: b(), crack: e() < 0.05 });
      }));
  }
  const p = u.length;
  {
    const M = l + h,
      b = f - h,
      x = c + h,
      g = r - h,
      y = Math.max(1, Math.round((b - M) / 1.75)),
      k = [];
    for (let A = 0; A < y; A++) k.push(0.8 + e() * 0.4);
    const w = k.reduce((A, D) => A + D, 0);
    let S = M;
    for (let A = 0; A < y; A++) {
      const D = (k[A] / w) * (b - M),
        I = S,
        z = I + D;
      S = z;
      let P = x,
        v = 0.6 + e() * 1.8;
      for (; P < g - 0.01;) {
        let T = v || 1.9 + e() * 1.2;
        ((v = 0), g - P - T < 0.9 && (T = g - P));
        const C = e(),
          L = C < 0.06 ? 1.05 : C < 0.12 ? 0.89 : 0.93 + e() * 0.1,
          $ = (e() - 0.35) * 10;
        if (T > 2.6 && e() < 0.12) {
          const X = P + T * (0.4 + e() * 0.2);
          (u.push({ p: d(P, I, X, z), c: Qo(Gc, L, $) }),
            u.push({ p: d(X, I, P + T, z), c: Qo(Gc, 0.93 + e() * 0.1, (e() - 0.35) * 10) }));
        } else u.push({ p: d(P, I, P + T, z), c: Qo(Gc, L, $), crack: e() < 0.05 });
        P += T;
      }
    }
  }
  const m = ie(t, o, u, {
    joint: 0.11,
    bevel: 0.14,
    hi: 0.36,
    lo: 0.22,
    grain: 0.72,
    chip: 0.1,
    chipMax: 0.3,
    R: e,
  });
  (Ws(t, o, u.slice(p), e, 0.2, [96, 116, 60], 0.5, 0.13),
    Ws(t, o, u, e, 0.14, [96, 82, 62], 0.45, 0.12),
    kc(t, o, m, e, 0.16, [112, 98, 78], 0.08, 0.35, 0.9),
    (t.strokeStyle = 'rgba(64,54,44,0.4)'),
    (t.lineWidth = Math.max(1, 0.1 * n)),
    t.strokeRect(a(c + h), i(l + h), (r - c - 2 * h) * n, (f - l - 2 * h) * n));
}
function J2(t, o, s, a) {
  const { X: i, Y: n, PX: e } = o,
    c = o.rng(gc(s[0][0], s[0][1], s[s.length - 1][0], s[s.length - 1][1], 404));
  if (s.length < 2) return;
  const r = [0];
  for (let y = 1; y < s.length; y++)
    r.push(r[y - 1] + Math.hypot(s[y][0] - s[y - 1][0], s[y][1] - s[y - 1][1]));
  const l = r[r.length - 1],
    f = (y) => {
      y = Math.max(0, Math.min(l, y));
      let k = 1;
      for (; k < r.length - 1 && r[k] < y;) k++;
      const w = (y - r[k - 1]) / (r[k] - r[k - 1] || 1);
      return [s[k - 1][0] + (s[k][0] - s[k - 1][0]) * w, s[k - 1][1] + (s[k][1] - s[k - 1][1]) * w];
    },
    h = (y) => {
      const k = f(y - 1.4),
        w = f(y + 1.4),
        S = Math.hypot(w[0] - k[0], w[1] - k[1]) || 1;
      return [(w[0] - k[0]) / S, (w[1] - k[1]) / S];
    },
    d = (y, k) => {
      const w = f(y),
        S = h(y);
      return [i(w[0] - S[1] * k), n(w[1] + S[0] * k)];
    },
    u = () => {
      (t.beginPath(), s.forEach(([y, k], w) => (w ? t.lineTo(i(y), n(k)) : t.moveTo(i(y), n(k)))));
    };
  (t.save(), (t.lineCap = 'butt'), (t.lineJoin = 'round'));
  for (const [y, k] of [
    [a + 0.8, 0.06],
    [a + 0.35, 0.1],
  ])
    (u(), (t.lineWidth = y * e), (t.strokeStyle = `rgba(40,36,22,${k})`), t.stroke());
  (u(), (t.lineWidth = (a - 0.3) * e), (t.strokeStyle = zt(Y2)), t.stroke(), t.restore());
  const p = [];
  for (let y = -0.4 - c() * 0.8; y < l + 1.6; y += 0.8 + c() * 0.8) p.push([y, (c() - 0.5) * 0.16]);
  const m = [],
    M = [],
    b = [],
    x = a / 2;
  for (let y = 0; y < p.length - 1; y++) {
    const [k, w] = p[y],
      [S, A] = p[y + 1],
      D = (z, P, v) => z + P * (v / x),
      I = c() < 0.36 ? [-x, -x + a * (0.35 + c() * 0.3), x] : [-x, x];
    for (let z = 0; z < I.length - 1; z++) {
      let P = I[z],
        v = I[z + 1];
      (z === 0 && (P -= -0.1 + c() * 0.26), z === I.length - 2 && (v += -0.1 + c() * 0.26));
      const T = d(D(k, w, P), P),
        C = d(D(S, A, P), P),
        L = d(D(S, A, v), v),
        $ = d(D(k, w, v), v),
        X = [(k + S) / 2, (P + v) / 2];
      if (I.length > 2 && c() < 0.04 && k > 3 && S < l - 3) {
        b.push({ mid: X, p: [T, C, L, $] });
        continue;
      }
      const E = c(),
        N = E < 0.06 ? 1.05 : E < 0.12 ? 0.88 : 0.93 + c() * 0.1;
      if (
        (m.push({ p: [T, C, L, $], c: Qo(G2, N, (c() - 0.35) * 10), crack: c() < 0.06, s: X[0], u: X[1] }),
        o.grass)
      )
        for (const q of [-1, 1])
          c() < 0.45 && M.push([k + (S - k) * (0.15 + c() * 0.7), q * (x + 0.02 + (c() - 0.5) * 0.24)]);
    }
  }
  const g = ie(t, o, m, {
    joint: 0.1,
    bevel: 0.13,
    hi: 0.34,
    lo: 0.22,
    grain: 0.7,
    chip: 0.1,
    chipMax: 0.3,
    R: c,
  });
  if ((kc(t, o, g, c, 0.12, [110, 96, 74], 0.08, 0.3, 0.8), o.grass)) {
    const y = new Map(),
      k = (S, A, D) => {
        const I = o.grass(S, A);
        if (!I) return;
        const z = ((I[0] >> 3) << 10) | ((I[1] >> 3) << 5) | (I[2] >> 3);
        let P = y.get(z);
        P || y.set(z, (P = { c: I, p: new Path2D() }));
        const v = i(S),
          T = n(A),
          C = D * e;
        (P.p.moveTo(v + C, T), P.p.ellipse(v, T, C, C * (0.55 + c() * 0.4), c() * 3, 0, gt));
      };
    for (const [S, A] of M) {
      const D = f(S),
        I = h(S);
      for (let z = 0, P = 1 + ((c() * 3) | 0); z < P; z++) {
        const v = (c() - 0.5) * 0.6,
          T = A + (c() - 0.5) * 0.2;
        k(D[0] - I[1] * T + I[0] * v, D[1] + I[0] * T + I[1] * v, 0.12 + c() * 0.16);
      }
    }
    for (const {
      mid: [S, A],
      p: D,
    } of b) {
      const I = f(S),
        z = h(S),
        P = o.grass(I[0] - z[1] * A, I[1] + z[0] * A);
      if (P) {
        const v = hs(D, 0.12 * e) || D;
        ((t.fillStyle = zt(en(P, 0.9), 0.95)), t.beginPath(), gn(t, v), t.fill());
      }
      for (let v = 0; v < 6; v++) {
        const T = (c() - 0.5) * 0.8,
          C = A + (c() - 0.5) * 1;
        k(I[0] - z[1] * C + z[0] * T, I[1] + z[0] * C + z[1] * T, 0.12 + c() * 0.14);
      }
    }
    for (const S of y.values()) ((t.fillStyle = zt(S.c, 0.92)), t.fill(S.p));
    const w = m.filter((S) => {
      const A = f(S.s),
        D = h(S.s),
        I = o.grass(A[0] - D[1] * S.u, A[1] + D[0] * S.u);
      return I && I[0] + I[1] + I[2] > 615;
    });
    w.length && Ws(t, o, w, c, 0.4, [238, 244, 250], 0.8, 0.14);
  }
}
const et = Math.PI * 2,
  Ka = -Math.SQRT1_2,
  tc = -Math.SQRT1_2,
  K2 = 4.5,
  Un = [206, 195, 177],
  Zc = [118, 106, 92],
  tf = [180, 168, 150],
  of = [82, 74, 66],
  Oc = [190, 178, 160],
  Jr = [150, 138, 121],
  Wc = [208, 197, 179],
  Fc = [98, 89, 80],
  nf = [112, 103, 94],
  Ln = [210, 164, 76],
  ae = [252, 224, 152],
  ns = [122, 88, 40],
  _1 = [160, 120, 72],
  ce = [230, 196, 136],
  Xn = [78, 56, 34],
  ef = [128, 98, 64],
  Ql = [
    [200, 112, 142],
    [70, 136, 72],
    [190, 92, 40],
    [112, 152, 202],
  ],
  Kr = [
    [252, 230, 236],
    [206, 232, 178],
    [250, 204, 100],
    [242, 248, 255],
  ],
  tl = [
    [232, 160, 182],
    [236, 168, 186],
    [132, 40, 26],
    [196, 220, 244],
  ],
  V0 = (t, o = 1) => `rgba(${t[0] | 0},${t[1] | 0},${t[2] | 0},${o})`,
  vn = (t, o) => [t[0] * o, t[1] * o, t[2] * o],
  sf = (...t) => {
    let o = 2166136261;
    for (const s of t) ((o ^= Math.round(s * 64) | 0), (o = Math.imul(o, 16777619)));
    return o >>> 0;
  };
function Z1(t, o) {
  if (typeof OffscreenCanvas < 'u') return new OffscreenCanvas(t, o);
  const s = document.createElement('canvas');
  return ((s.width = t), (s.height = o), s);
}
const je = (t, o, s) => [t[0] * o + s, t[1] * o + s * 0.2, t[2] * o - s];
function lo(t, o) {
  t.moveTo(o[0][0], o[0][1]);
  for (let s = 1; s < o.length; s++) t.lineTo(o[s][0], o[s][1]);
  t.closePath();
}
function Da(t) {
  let o = 0;
  for (let s = 0; s < t.length; s++) {
    const a = t[s],
      i = t[(s + 1) % t.length];
    o += a[0] * i[1] - i[0] * a[1];
  }
  return o / 2;
}
function $a(t, o) {
  const s = t.length,
    a = Da(t) > 0 ? 1 : -1,
    i = [];
  for (let r = 0; r < s; r++) {
    const l = t[r],
      f = t[(r + 1) % s],
      h = f[0] - l[0],
      d = f[1] - l[1],
      u = Math.hypot(h, d) || 1,
      p = (-d / u) * a,
      m = (h / u) * a;
    i.push([l[0] + p * o, l[1] + m * o, h / u, d / u]);
  }
  const n = [];
  for (let r = 0; r < s; r++) {
    const l = i[(r + s - 1) % s],
      f = i[r],
      h = l[2] * f[3] - l[3] * f[2];
    if (Math.abs(h) < 1e-6) {
      n.push([f[0], f[1]]);
      continue;
    }
    const d = ((f[0] - l[0]) * f[3] - (f[1] - l[1]) * f[2]) / h;
    n.push([l[0] + l[2] * d, l[1] + l[3] * d]);
  }
  const e = Da(t),
    c = Da(n);
  return Math.sign(c) !== Math.sign(e) || Math.abs(c) < 2 || (o > 0 && Math.abs(c) > Math.abs(e)) ? null : n;
}
function af(t, o, s, a, i) {
  const n = [],
    e = t.length;
  for (let c = 0; c < e; c++) {
    const r = t[c];
    if (o() >= s) {
      n.push(r);
      continue;
    }
    const l = t[(c + e - 1) % e],
      f = t[(c + 1) % e],
      h = Math.hypot(l[0] - r[0], l[1] - r[1]),
      d = Math.hypot(f[0] - r[0], f[1] - r[1]);
    if (h < 0.001 || d < 0.001) {
      n.push(r);
      continue;
    }
    const u = Math.min(a + o() * (i - a), h * 0.3, d * 0.3);
    (n.push([r[0] + ((l[0] - r[0]) / h) * u, r[1] + ((l[1] - r[1]) / h) * u]),
      n.push([
        r[0] + ((f[0] - r[0]) / d) * u * (0.6 + o() * 0.6),
        r[1] + ((f[1] - r[1]) / d) * u * (0.6 + o() * 0.6),
      ]));
  }
  return n;
}
function La(t, o, s) {
  const a = t.length,
    i = Da(t) > 0 ? 1 : -1;
  for (let n = 0; n < a; n++) {
    const e = t[n],
      c = t[(n + 1) % a],
      r = c[0] - e[0],
      l = c[1] - e[1],
      f = Math.hypot(r, l);
    if (f < o * 1.2) continue;
    const h = r / f,
      d = l / f,
      u = -d * i,
      p = h * i,
      m = -(u * Ka + p * tc),
      M = m > 0.6 ? s.hi : m > 0.15 ? s.hiW : m < -0.6 ? s.lo : m < -0.15 ? s.loW : null;
    if (!M) continue;
    const b = Math.min(o * 0.7, f * 0.2),
      x = o * 0.5;
    (M.moveTo(e[0] + h * b + u * x, e[1] + d * b + p * x),
      M.lineTo(c[0] - h * b + u * x, c[1] - d * b + p * x));
  }
}
const Xa = () => ({ hi: new Path2D(), hiW: new Path2D(), lo: new Path2D(), loW: new Path2D() });
function Ea(t, o, s, a, i, n, e) {
  ((t.lineWidth = s),
    (t.lineCap = 'butt'),
    (t.strokeStyle = V0(a, i)),
    t.stroke(o.hi),
    (t.strokeStyle = V0(a, i * 0.5)),
    t.stroke(o.hiW),
    (t.strokeStyle = V0(n, e)),
    t.stroke(o.lo),
    (t.strokeStyle = V0(n, e * 0.5)),
    t.stroke(o.loW));
}
function cf(t, o, s, a, i) {
  const n = t.length,
    e = (o() * n) | 0,
    c = (e + 1 + ((o() * (n - 1)) | 0)) % n;
  if (e === c) return;
  const r = (y, k) => {
      const w = t[y],
        S = t[(y + 1) % n];
      return [w[0] + (S[0] - w[0]) * k, w[1] + (S[1] - w[1]) * k];
    },
    l = r(e, 0.25 + o() * 0.5),
    f = r(c, 0.25 + o() * 0.5),
    h = 4 + ((o() * 3) | 0),
    d = f[0] - l[0],
    u = f[1] - l[1],
    p = Math.hypot(d, u) || 1,
    m = -u / p,
    M = d / p,
    b = [l];
  for (let y = 1; y < h; y++) {
    const k = y / h,
      w = (o() - 0.5) * 0.3 * s;
    b.push([l[0] + d * k + m * w, l[1] + u * k + M * w]);
  }
  b.push(f);
  const x = -Ka * 0.035 * s,
    g = -tc * 0.035 * s;
  (a.moveTo(b[0][0], b[0][1]), i.moveTo(b[0][0] + x, b[0][1] + g));
  for (let y = 1; y < b.length; y++) (a.lineTo(b[y][0], b[y][1]), i.lineTo(b[y][0] + x, b[y][1] + g));
  if (o() < 0.5) {
    const y = 1 + ((o() * (b.length - 2)) | 0),
      k = b[y],
      w = Math.atan2(u, d) + (o() < 0.5 ? 1 : -1) * (0.5 + o() * 0.6),
      S = (0.25 + o() * 0.35) * s;
    (a.moveTo(k[0], k[1]),
      a.lineTo(k[0] + Math.cos(w) * S * 0.5 + (o() - 0.5) * 0.06 * s, k[1] + Math.sin(w) * S * 0.5),
      a.lineTo(k[0] + Math.cos(w) * S, k[1] + Math.sin(w) * S));
  }
}
const An = (t, o) => {
    const s = [];
    for (let a = 0; a <= o; a++) s.push(t(a / o));
    return s;
  },
  ol = [
    [100, 14, 150, 52],
    [16, 102, 145, 52],
    [200, 102, 128, 52],
    [128, 186, 130, 52],
    [298, 186, 126, 52],
    [202, 272, 144, 52],
    [112, 357, 134, 52],
    [192, 442, 130, 52],
    [16, 442, 136, 52],
    [290, 14, 100, 52],
    [372, 102, 120, 52],
  ],
  Vc = new WeakMap();
let Bc = null;
const nl = new Map();
function rf(t, o, s) {
  let a = 0,
    i = 0;
  for (let c = 0; c < o; c++) ((a += t[c]), (i += t[c] * t[c]));
  const n = a / o,
    e = Math.sqrt(Math.max(1e-6, i / o - n * n));
  return (c) => Math.max(0, Math.min(255, 128 + ((c - n) / e) * s));
}
function Jl(t, o, s) {
  const a = rf(t, o * o, s),
    i = Z1(o, o),
    n = i.getContext('2d'),
    e = n.createImageData(o, o);
  for (let c = 0; c < o * o; c++) {
    const r = a(t[c]);
    ((e.data[c * 4] = e.data[c * 4 + 1] = e.data[c * 4 + 2] = r), (e.data[c * 4 + 3] = 255));
  }
  return (n.putImageData(e, 0, 0), i);
}
function lf(t) {
  if (Vc.has(t)) return Vc.get(t);
  const o = t.stone,
    s = 512,
    a = o.getContext('2d').getImageData(0, 0, o.width, o.height).data,
    i = o.width,
    n = new Float32Array(s * s),
    e = new Float32Array(s * s),
    c = (() => {
      let p = 11;
      return () => ((p = (p * 1103515245 + 12345) >>> 0), p / 4294967296);
    })(),
    r = 10,
    l = s / r,
    f = 10;
  for (let p = 0; p < r; p++) {
    let m = c() * 128;
    const M = p * l - 4;
    for (let b = 0; b < 5; b++) {
      const [x, g, y, k] = ol[(c() * ol.length) | 0],
        w = Math.min(y, 104 + 2 * f),
        S = Math.min(k, l + 2 * f),
        A = x + ((c() * (y - w + 1)) | 0);
      for (let D = 0; D < S; D++)
        for (let I = 0; I < w; I++) {
          const z = ((g + D) * i + A + I) * 4,
            P = a[z] * 0.3 + a[z + 1] * 0.59 + a[z + 2] * 0.11,
            v = Math.min(I, w - 1 - I, D, S - 1 - D),
            T = Math.min(1, (v + 1) / f),
            C = ((((m + I - f) | 0) % s) + s) % s,
            L = ((((M + D - f) | 0) % s) + s) % s,
            $ = L * s + C;
          ((n[$] += P * T), (e[$] += T));
        }
      m += 104;
    }
  }
  let h = 0,
    d = 0;
  for (let p = 0; p < s * s; p++) e[p] > 0 && ((n[p] /= e[p]), (h += n[p]), d++);
  for (let p = 0; p < s * s; p++) e[p] > 0 || (n[p] = h / d);
  const u = Jl(n, s, 38);
  return (Vc.set(t, u), u);
}
function ff() {
  if (Bc) return Bc;
  const t = 256,
    o = new Float32Array(t * t),
    s = (i, n, e) => {
      let c = Math.imul(i, 374761393) + Math.imul(n, 668265263) + Math.imul(e, 982451653);
      return ((c = Math.imul(c ^ (c >>> 13), 1274126177)), ((c ^ (c >>> 16)) >>> 0) / 4294967296);
    },
    a = (i) => i * i * (3 - 2 * i);
  for (const [i, n, e] of [
    [64, 0.5, 1],
    [32, 0.8, 2],
    [16, 0.7, 3],
    [8, 0.5, 4],
    [4, 0.3, 5],
  ]) {
    const c = t / i;
    for (let r = 0; r < t; r++)
      for (let l = 0; l < t; l++) {
        const f = l / i,
          h = r / i,
          d = Math.floor(f),
          u = Math.floor(h),
          p = a(f - d),
          m = a(h - u),
          M = s(d % c, u % c, e),
          b = s((d + 1) % c, u % c, e),
          x = s(d % c, (u + 1) % c, e),
          g = s((d + 1) % c, (u + 1) % c, e);
        o[r * t + l] += n * (M + (b - M) * p + (x - M) * m + (M - b - x + g) * p * m);
      }
  }
  return (Bc = Jl(o, t, 30));
}
function hf(t) {
  let o;
  try {
    o = t.art && t.art.stone ? lf(t.art) : ff();
  } catch {
    o = null;
  }
  if (!o) return null;
  const s = Math.max(16, Math.round(K2 * t.PX));
  let a = nl.get(o);
  if ((a || nl.set(o, (a = new Map())), a.has(s))) return a.get(s);
  let i = o;
  for (; i.width / 2 > s;) {
    const c = Z1(Math.max(s, i.width >> 1), Math.max(s, i.height >> 1)),
      r = c.getContext('2d');
    ((r.imageSmoothingEnabled = !0),
      (r.imageSmoothingQuality = 'high'),
      r.drawImage(i, 0, 0, c.width, c.height),
      (i = c));
  }
  const n = Z1(s, s),
    e = n.getContext('2d');
  return (
    (e.imageSmoothingEnabled = !0),
    (e.imageSmoothingQuality = 'high'),
    e.drawImage(i, 0, 0, s, s),
    a.set(s, n),
    n
  );
}
function es(t, o, s, a, i, n = null) {
  const e = hf(o);
  if (!e || typeof DOMMatrix > 'u') return;
  const c = t.createPattern(e, 'repeat');
  if (c) {
    if ((t.save(), (t.globalCompositeOperation = 'overlay'), (t.globalAlpha = i), (t.fillStyle = c), n))
      (c.setTransform(new DOMMatrix([1, 0, 0, 1, s() * e.width, s() * e.height])), t.fill(n));
    else
      for (const r of a)
        r &&
          (c.setTransform(new DOMMatrix([1, 0, 0, 1, (s() * e.width) | 0, (s() * e.height) | 0])),
          t.beginPath(),
          lo(t, r),
          t.fill());
    t.restore();
  }
}
function ys(t, o, s, a) {
  const { PX: i } = o,
    n = a.R,
    e = s.map((h) => {
      let d = h.p;
      return (a.chip && (d = af(d, n, a.chip, 0.05 * i, (a.chipMax || 0.24) * i)), $a(d, (a.joint * i) / 2));
    });
  for (let h = 0; h < s.length; h++) {
    const d = e[h];
    d && ((t.fillStyle = V0(s[h].c)), t.beginPath(), lo(t, d), t.fill());
  }
  if (a.vary)
    for (let h = 0; h < s.length; h++) {
      const d = e[h];
      if (!d) continue;
      let u = 1 / 0,
        p = 1 / 0,
        m = -1 / 0,
        M = -1 / 0;
      for (const [I, z] of d) (I < u && (u = I), I > m && (m = I), z < p && (p = z), z > M && (M = z));
      const b = n() * et,
        x = (m - u) / 2,
        g = (M - p) / 2,
        y = u + x,
        k = p + g,
        w = Math.cos(b) * x,
        S = Math.sin(b) * g,
        A = t.createLinearGradient(y - w, k - S, y + w, k + S),
        D = a.vary * (0.5 + n());
      (A.addColorStop(0, `rgba(255,250,238,${D * 0.7})`),
        A.addColorStop(0.5, 'rgba(255,250,238,0)'),
        A.addColorStop(1, `rgba(70,56,44,${D})`),
        (t.fillStyle = A),
        t.beginPath(),
        lo(t, d),
        t.fill());
    }
  if ((a.grain > 0 && es(t, o, n, e, a.grain), a.damp)) {
    const h = new Path2D();
    for (const d of e) d && lo(h, d);
    (t.save(),
      (t.lineJoin = 'round'),
      (t.strokeStyle = `rgba(74,60,48,${a.damp})`),
      (t.lineWidth = Math.max(2, 0.2 * i)),
      t.stroke(h),
      (t.lineWidth = Math.max(1, 0.09 * i)),
      t.stroke(h),
      t.restore());
  }
  const c = Xa(),
    r = new Path2D(),
    l = new Path2D(),
    f = Math.max(1, a.bevel * i);
  for (let h = 0; h < s.length; h++) {
    const d = e[h];
    d && (La(d, f, c), s[h].crack && cf(d, n, i, r, l));
  }
  return (
    t.save(),
    Ea(t, c, f, [255, 249, 232], a.hi, [60, 48, 38], a.lo),
    (t.lineCap = 'round'),
    (t.lineJoin = 'round'),
    (t.lineWidth = Math.max(1, 0.045 * i)),
    (t.strokeStyle = 'rgba(255,246,226,0.35)'),
    t.stroke(l),
    (t.lineWidth = Math.max(1, 0.045 * i)),
    (t.strokeStyle = 'rgba(70,56,44,0.62)'),
    t.stroke(r),
    t.restore(),
    e
  );
}
function ca(t, o, s, a, i, n, e, c, r) {
  const l = new Path2D(),
    f = o.PX;
  for (const h of s) {
    if (!h || a() >= i) continue;
    const d = (a() * h.length) | 0,
      u = h[d],
      p = h[(d + 2) % h.length],
      m = u[0] + (p[0] - u[0]) * (0.15 + a() * 0.3),
      M = u[1] + (p[1] - u[1]) * (0.15 + a() * 0.3),
      b = (c + a() * (r - c)) * f;
    (l.moveTo(m + b, M), l.ellipse(m, M, b, b * (0.5 + a() * 0.4), a() * 3, 0, et));
  }
  ((t.fillStyle = V0(n, e)), t.fill(l));
}
function ra(t, o, s, a, i, n, e, c) {
  const r = new Path2D(),
    l = new Path2D(),
    f = o.PX;
  for (const h of s) {
    if (!h || a() >= i) continue;
    const d = (a() * h.length) | 0,
      u = h[d],
      p = h[(d + 1) % h.length],
      m = a() * 0.5,
      M = Math.min(1, m + 0.2 + a() * 0.45);
    (r.moveTo(u[0] + (p[0] - u[0]) * m, u[1] + (p[1] - u[1]) * m),
      r.lineTo(u[0] + (p[0] - u[0]) * M, u[1] + (p[1] - u[1]) * M));
    for (let b = 0; b < 3; b++) {
      const x = m + (M - m) * a(),
        g = u[0] + (p[0] - u[0]) * x + (a() - 0.5) * 0.12 * f,
        y = u[1] + (p[1] - u[1]) * x + (a() - 0.5) * 0.12 * f,
        k = (0.04 + a() * 0.06) * f;
      (l.moveTo(g + k, y), l.arc(g, y, k, 0, et));
    }
  }
  (t.save(),
    (t.lineCap = 'round'),
    (t.lineWidth = c * f),
    (t.strokeStyle = V0(n, e)),
    t.stroke(r),
    (t.fillStyle = V0(n, e * 0.9)),
    t.fill(l),
    t.restore());
}
function la(t, o, s, a, i = 0.045, n = 0.4, e = 0.4) {
  const c = i * a;
  (t.save(),
    t.translate(c * 0.8, c * 0.8),
    (t.fillStyle = `rgba(52,40,30,${n})`),
    t.fill(o),
    t.translate(-c * 1.5, -c * 1.5),
    (t.fillStyle = `rgba(255,250,236,${e})`),
    t.fill(o),
    t.restore(),
    (t.fillStyle = s),
    t.fill(o));
}
function gs(t, o, s, a = 0.05, i = 0.55, n = 0.4) {
  const e = 0.028 * s;
  (t.save(),
    (t.lineCap = 'round'),
    (t.lineJoin = 'round'),
    t.translate(e, e),
    (t.lineWidth = Math.max(1, a * 0.8 * s)),
    (t.strokeStyle = `rgba(255,248,230,${n})`),
    t.stroke(o),
    t.translate(-e, -e),
    (t.lineWidth = Math.max(1, a * s)),
    (t.strokeStyle = `rgba(62,50,40,${i})`),
    t.stroke(o),
    t.restore());
}
function Re(t, o, s, a, [i, n, e]) {
  (t.save(),
    (t.lineCap = 'round'),
    (t.lineJoin = 'round'),
    (t.lineWidth = Math.max(1.4, (a + 0.035) * s)),
    (t.strokeStyle = V0(e, 0.85)),
    t.stroke(o),
    (t.lineWidth = Math.max(1, a * s)),
    (t.strokeStyle = V0(i)),
    t.stroke(o));
  const c = Math.min(0.012 * s, 0.45);
  (t.translate(-c, -c),
    (t.lineWidth = Math.max(0.7, a * 0.35 * s)),
    (t.strokeStyle = V0(n, 0.75)),
    t.stroke(o),
    t.restore());
}
function uf(t, o, s) {
  const { X: a, Y: i, PX: n } = o,
    e = o.rng(sf(s.x, s.z, 707)),
    c = a(s.x),
    r = i(s.z),
    l = s.plat ?? 16.8,
    f = s.seasonA,
    h = s.tri || [7, 0, 5, 2, 6, 1, 4, 3],
    d = s.entries || [-Math.PI / 2, Math.PI / 4, (3 * Math.PI) / 4, -Math.PI / 4, (-3 * Math.PI) / 4],
    u = l - 0.8,
    p = Math.cos(Math.PI / 8),
    m = (I, z) => [c + Math.cos(z) * I * n, r + Math.sin(z) * I * n],
    M = (I) => (I / 8) * et + Math.PI / 8,
    b = (I, z = Math.PI / 8) => {
      const P = [];
      for (let v = 0; v < 8; v++) P.push(m(I, (v / 8) * et + z));
      return P;
    },
    x = (I, z = new Path2D()) => (lo(z, b(I)), z),
    g = (I, z = new Path2D(), P = !1) => (z.moveTo(c + I * n, r), z.arc(c, r, I * n, 0, et, P), z),
    y = (I, z) => {
      const P = g(z);
      return (g(I, P, !0), P);
    },
    k = (I) => {
      let z = 0,
        P = 9;
      for (let v = 0; v < 4; v++) {
        let T = Math.abs(I - f[v]) % et;
        (T > Math.PI && (T = et - T), T < P && ((P = T), (z = v)));
      }
      return z;
    },
    w = (I, z, P) => [I[0] + (z[0] - I[0]) * P, I[1] + (z[1] - I[1]) * P],
    S = (I, z, P, v, T, C) => {
      const L = (I + z) / 2,
        $ = Math.max(6, Math.round((et * L) / P)),
        X = e() * et,
        E = [];
      for (let q = 0; q < $; q++) E.push(X + ((q + (q ? (e() - 0.5) * 0.36 : 0)) / $) * et);
      E.push(X + et);
      const N = [];
      for (let q = 0; q < $; q++) {
        const O = E[q],
          _ = E[q + 1],
          V = Math.max(2, Math.ceil(((_ - O) * z) / 0.5)),
          R = An((H) => m(z, O + (_ - O) * H), V).concat(An((H) => m(I, _ - (_ - O) * H), V)),
          F = e(),
          W = F < 0.06 ? 1.04 : F < 0.12 ? 0.91 : 0.95 + e() * T;
        N.push({ p: R, c: je(v, W, (e() - 0.4) * 8), crack: e() < C, a: (O + _) / 2, r: L });
      }
      return N;
    };
  ((t.fillStyle = V0(of)), t.fill(x(l + 0.9)), (t.fillStyle = V0(Zc)), t.fill(x(l + 0.03)));
  {
    const I = [];
    for (let P = 0; P < 8; P++) {
      const v = M(P),
        T = M(P + 1),
        C = m(l + 0.05, v),
        L = m(l + 0.05, T),
        $ = m(l + 0.9, v),
        X = m(l + 0.9, T),
        E = Math.max(4, Math.round((2 * (l + 0.45) * Math.sin(Math.PI / 8)) / 1.25)),
        N = [0];
      for (let q = 1; q < E; q++) N.push((q + (e() - 0.5) * 0.4) / E);
      N.push(1);
      for (let q = 0; q < E; q++) {
        const O = N[q],
          _ = N[q + 1];
        I.push({
          p: [w(C, L, O), w(C, L, _), w($, X, _), w($, X, O)],
          c: je(tf, 0.92 + e() * 0.1, (e() - 0.5) * 8),
          crack: e() < 0.1,
        });
      }
    }
    const z = ys(t, o, I, {
      joint: 0.08,
      bevel: 0.1,
      hi: 0.4,
      lo: 0.3,
      grain: 0.85,
      damp: 0.1,
      vary: 0.05,
      chip: 0.25,
      chipMax: 0.2,
      R: e,
    });
    for (let P = 0; P < 8; P++) {
      const v = M(P),
        T = M(P + 1),
        C = (v + T) / 2,
        L = Math.cos(C) * Ka + Math.sin(C) * tc,
        $ = (X, E) => {
          const N = new Path2D();
          return (lo(N, [m(X, v), m(X, T), m(E, T), m(E, v)]), N);
        };
      ((t.fillStyle = `rgba(255,248,230,${0.16 + 0.22 * Math.max(0, L)})`),
        t.fill($(l + 0.58, l + 0.67)),
        (t.fillStyle = `rgba(60,48,38,${0.32 - 0.1 * L})`),
        t.fill($(l + 0.69, l + 0.73)),
        (t.fillStyle = `rgba(60,48,38,${0.2 - 0.12 * L})`),
        t.fill($(l + 0.73, l + 0.9)),
        (t.fillStyle = `rgba(255,248,230,${0.1 + 0.12 * Math.max(0, L)})`),
        t.fill($(l + 0.75, l + 0.79)),
        (t.fillStyle = 'rgba(52,42,34,0.45)'),
        t.fill($(l + 0.86, l + 0.9)));
    }
    ca(t, o, z, e, 0.3, [96, 108, 70], 0.1, 0.1, 0.3);
  }
  ((t.fillStyle = V0(Zc)), t.fill(x(l + 0.02)));
  const A = [];
  {
    const I = (l - u) * p,
      z = 0.78,
      P = [],
      v = [];
    for (let _ = 0; _ < 8; _++) {
      const V = m(l, M(_)),
        R = m(l, M(_ + 1)),
        F = Math.hypot(R[0] - V[0], R[1] - V[1]),
        W = [(R[0] - V[0]) / F, (R[1] - V[1]) / F],
        H = M(_) + Math.PI / 8,
        n0 = [-Math.cos(H), -Math.sin(H)];
      v.push({
        O0: V,
        Le: F,
        e: W,
        n: n0,
        at: (c0, o0) => [V[0] + W[0] * c0 + n0[0] * o0, V[1] + W[1] * c0 + n0[1] * o0],
      });
    }
    for (let _ = 0; _ < 8; _++) {
      const V = v[_],
        R = v[(_ + 7) % 8],
        F = I * n,
        W = z * n;
      P.push({
        p: [V.at(0, 0), V.at(W, 0), V.at(W, F), m(u, M(_)), R.at(R.Le - W, F), R.at(R.Le - W, 0)],
        c: je(Oc, 0.96 + e() * 0.05, 2),
        corner: _,
      });
      const H = V.Le - 2 * W,
        n0 = Math.max(3, Math.round(H / (1.6 * n))),
        c0 = [W];
      for (let o0 = 1; o0 < n0; o0++) c0.push(W + (H * (o0 + (e() - 0.5) * 0.3)) / n0);
      c0.push(V.Le - W);
      for (let o0 = 0; o0 < n0; o0++)
        P.push({
          p: [V.at(c0[o0], 0), V.at(c0[o0 + 1], 0), V.at(c0[o0 + 1], F), V.at(c0[o0], F)],
          c: je(Oc, 0.94 + e() * 0.08, (e() - 0.4) * 7),
          crack: e() < 0.08,
        });
    }
    const T = ys(t, o, P, {
      joint: 0.08,
      bevel: 0.1,
      hi: 0.38,
      lo: 0.22,
      grain: 0.82,
      damp: 0.1,
      vary: 0.05,
      chip: 0.12,
      chipMax: 0.16,
      R: e,
    });
    A.push(...T);
    const C = new Path2D(),
      L = new Path2D(),
      $ = new Path2D(),
      X = new Path2D(),
      E = 0.17 * I,
      N = 0.83 * I,
      q = N - E,
      O = [
        [0.12, 0],
        [0.12, 1],
        [0.9, 1],
        [0.9, 0.3],
        [0.38, 0.3],
        [0.38, 0.7],
        [0.64, 0.7],
      ];
    for (const _ of v) {
      const V = (z + 0.12) * n,
        R = _.Le - (z + 0.12) * n,
        F = q * 1.05 * n,
        W = Math.max(1, Math.floor((R - V) / F)),
        H = V + (R - V - W * F) / 2,
        n0 = (c0, o0) => _.at(H + c0 * F, (E + o0 * q) * n);
      (L.moveTo(..._.at(V, (E - 0.08 * I) * n)),
        L.lineTo(..._.at(R, (E - 0.08 * I) * n)),
        L.moveTo(..._.at(V, (N + 0.08 * I) * n)),
        L.lineTo(..._.at(R, (N + 0.08 * I) * n)),
        C.moveTo(...n0(0, 0)),
        C.lineTo(...n0(W, 0)));
      for (let c0 = 0; c0 < W; c0++) {
        C.moveTo(...n0(c0 + O[0][0], O[0][1]));
        for (let o0 = 1; o0 < O.length; o0++) C.lineTo(...n0(c0 + O[o0][0], O[o0][1]));
      }
    }
    for (let _ = 0; _ < 8; _++) {
      const [V, R] = m(l - 0.43, M(_)),
        F = 0.27 * n;
      (X.moveTo(V + F, R), X.arc(V, R, F, 0, et));
      for (let W = 0; W < 6; W++) {
        const H = M(_) + (W / 6) * et,
          n0 = Math.cos(H),
          c0 = Math.sin(H),
          o0 = [],
          e0 = 0.2 * n;
        for (const [s0, d0] of [
          [0, 0],
          [0.45, 0.32],
          [1, 0],
          [0.45, -0.32],
        ])
          o0.push([V + (n0 * s0 - c0 * d0) * e0, R + (c0 * s0 + n0 * d0) * e0]);
        lo($, o0);
      }
    }
    (gs(t, L, n, 0.04, 0.42, 0.3),
      gs(t, C, n, 0.055, 0.5, 0.36),
      gs(t, X, n, 0.045, 0.45, 0.3),
      la(t, $, V0(vn(Oc, 1.02)), n, 0.03, 0.35, 0.35));
  }
  const D = [];
  {
    const z = u * p,
      P = [];
    for (let T = 0; T < 8; T++) {
      const C = M(T),
        L = M(T + 1),
        $ = C + Math.PI / 8,
        X = (q) => z / Math.cos(q - $),
        E = Math.max(4, Math.round(((L - C) * 14.8) / 1.9)),
        N = [C];
      for (let q = 1; q < E; q++) N.push(C + ((L - C) * (q + (e() - 0.5) * 0.4)) / E);
      N.push(L);
      for (let q = 0; q < E; q++) {
        const O = N[q],
          _ = N[q + 1],
          V = (O + _) / 2,
          R = Math.max(2, Math.ceil(((_ - O) * 13.62) / 0.5)),
          F = (c0) =>
            An((o0) => {
              const e0 = O + (_ - O) * o0;
              return m(13.62 + (X(e0) - 13.62) * c0, e0);
            }, R),
          W = (c0) =>
            An((o0) => {
              const e0 = _ - (_ - O) * o0;
              return m(13.62 + (X(e0) - 13.62) * c0, e0);
            }, R),
          H = X(V) - 13.62 > 1.75,
          n0 = (c0, o0) => ({
            p: F(o0).concat(W(c0)),
            c: je(Un, 0.94 + e() * 0.09, (e() - 0.4) * 8),
            crack: e() < 0.07,
            a: V,
          });
        if (H) {
          const c0 = 0.42 + e() * 0.16;
          P.push(n0(0, c0), n0(c0, 1));
        } else P.push(n0(0, 1));
      }
    }
    const v = ys(t, o, P, {
      joint: 0.09,
      bevel: 0.1,
      hi: 0.32,
      lo: 0.16,
      grain: 0.8,
      damp: 0.12,
      vary: 0.05,
      chip: 0.08,
      chipMax: 0.22,
      R: e,
    });
    (P.forEach((T, C) => D.push({ p: v[C], a: T.a })), ca(t, o, v, e, 0.22, [112, 98, 78], 0.06, 0.3, 0.8));
  }
  {
    const I = [
        ...S(10.27, 11.3, 2.3, Un, 0.08, 0.06),
        ...S(11.3, 12.38, 2.4, Un, 0.08, 0.06),
        ...S(5.67, 7.7, 1.9, Un, 0.08, 0.06),
        ...S(7.7, 9.73, 2, Un, 0.08, 0.06),
      ],
      z = ys(t, o, I, {
        joint: 0.09,
        bevel: 0.1,
        hi: 0.3,
        lo: 0.14,
        grain: 0.78,
        damp: 0.1,
        vary: 0.045,
        chip: 0.06,
        chipMax: 0.22,
        R: e,
      });
    ca(t, o, z, e, 0.18, [116, 102, 82], 0.05, 0.3, 0.8);
  }
  {
    (t.save(), t.clip(x(l)), (t.lineCap = 'butt'));
    for (const I of d) {
      const [z, P] = m(l - 0.2, I),
        [v, T] = m(5.8, I),
        [C, L] = m(11, I),
        $ = t.createLinearGradient(z, P, v, T);
      ($.addColorStop(0, V0(vn(Un, 1.05), 0.2)),
        $.addColorStop(0.55, V0(vn(Un, 1.04), 0.14)),
        $.addColorStop(1, V0(vn(Un, 1.04), 0)));
      for (const [X, E] of [
        [3, 0.55],
        [1.9, 0.75],
        [1, 1],
      ])
        ((t.globalAlpha = E),
          (t.strokeStyle = $),
          (t.lineWidth = X * n),
          t.beginPath(),
          t.moveTo(z, P),
          t.lineTo(C, L),
          t.lineTo(v, T),
          t.stroke());
    }
    t.restore();
  }
  {
    ((t.fillStyle = V0(Zc)), t.fill(g(5.17)));
    const I = [],
      z = 8;
    for (let P = 0; P < z; P++) {
      const v = M(P),
        T = M(P + 1);
      I.push({
        p: [m(0.01, (v + T) / 2), m(3.72, v), ...An((C) => m(3.72, v + (T - v) * C), 4).slice(1)],
        c: je(vn(Jr, 0.92), 0.96 + e() * 0.06, 0),
      });
    }
    ys(t, o, I, { joint: 0.06, bevel: 0.06, hi: 0.2, lo: 0.2, grain: 0.22, R: e });
  }
  {
    const I = y(3.72, 5.15);
    ((t.fillStyle = V0(Jr)), t.fill(I), es(t, o, e, null, 0.5, I));
    const z = 20,
      P = new Path2D(),
      v = new Path2D(),
      T = new Path2D(),
      C = new Path2D(),
      L = ($, X, E, N, q, O, _ = 1) => {
        const V = Math.cos($),
          R = Math.sin($),
          F = (s0, d0) => [c + (V * (X + d0) - R * s0) * n, r + (R * (X + d0) + V * s0) * n],
          W = (s0, d0, b0, B) => (G) => {
            const U = 1 - G;
            return [
              U * U * U * s0[0] + 3 * U * U * G * d0[0] + 3 * U * G * G * b0[0] + G * G * G * B[0],
              U * U * U * s0[1] + 3 * U * U * G * d0[1] + 3 * U * G * G * b0[1] + G * G * G * B[1],
            ];
          },
          H = q * _,
          n0 = E * _,
          c0 = (E - n0) * 0.35,
          o0 = An(W([-N * _, c0], [-H * 1.15, c0 + 0.35 * n0], [-H * 0.55, c0 + 0.8 * n0], [0, c0 + n0]), 9),
          e0 = An(
            W([0, c0 + n0], [H * 0.55, c0 + 0.8 * n0], [H * 1.15, c0 + 0.35 * n0], [N * _, c0]),
            9,
          ).slice(1);
        return (
          lo(
            O,
            o0.concat(e0).map(([s0, d0]) => F(s0, d0)),
          ),
          F
        );
      };
    for (let $ = 0; $ < z; $++) L((($ + 0.5) / z) * et, 3.74, 1.36, 0.3, 0.5, P);
    for (let $ = 0; $ < z; $++) {
      const X = L(($ / z) * et, 3.74, 1.22, 0.34, 0.6, v);
      (L(($ / z) * et, 3.74, 1.22, 0.34, 0.6, C, 0.66), T.moveTo(...X(0, 0.16)), T.lineTo(...X(0, 0.82)));
    }
    (la(t, P, V0(vn(Wc, 0.9)), n, 0.04, 0.35, 0.25),
      la(t, v, V0(Wc), n, 0.05, 0.42, 0.4),
      es(t, o, e, null, 0.45, v),
      gs(t, C, n, 0.035, 0.38, 0.32),
      gs(t, T, n, 0.03, 0.3, 0.22),
      t.save(),
      (t.lineJoin = 'round'));
    for (const [$, X] of [
      [0.9, 0.12],
      [0.5, 0.16],
      [0.22, 0.22],
    ])
      ((t.lineWidth = $ * n), (t.strokeStyle = `rgba(48,38,30,${X})`), t.stroke(x(3.6)));
    t.restore();
  }
  {
    ((t.fillStyle = V0(Fc)), t.fill(y(5.15, 5.65)));
    const I = new Path2D(),
      z = Math.round((et * 5.4) / 0.2);
    for (let v = 0; v < z; v++) {
      const T = (v / z) * et,
        [C, L] = m(5.4, T),
        $ = T + Math.PI / 2 + 0.8;
      (I.moveTo(C + Math.cos($) * 0.19 * n, L + Math.sin($) * 0.19 * n),
        I.ellipse(C, L, 0.19 * n, 0.07 * n, $, 0, et));
    }
    (la(t, I, V0(vn(Wc, 0.94)), n, 0.03, 0.5, 0.3),
      t.save(),
      (t.lineWidth = Math.max(1, 0.025 * n)),
      (t.strokeStyle = 'rgba(70,56,44,0.35)'),
      t.stroke(I),
      t.restore());
    const P = new Path2D();
    (g(5.18, P), g(5.62, P), Re(t, P, n, 0.055, [Ln, ae, ns]));
  }
  {
    ((t.fillStyle = V0(Fc)), t.fill(y(9.74, 10.26)), es(t, o, e, null, 0.4, y(9.74, 10.26)));
    const I = Math.round((et * 10) / 0.78),
      z = et / I,
      P = 9.83,
      v = 0.34,
      T = new Path2D(),
      C = (X, E) => {
        const N = X / 10,
          q = P + E;
        return m(q, N);
      },
      L = z * 10;
    for (let X = 0; X < I; X++) {
      const E = X * L,
        N = E + 0.62 * L,
        q = 0.5 * v,
        O = 0.36 * v,
        _ = [E, 0.1 * v],
        V = [N - O, q],
        R = [];
      for (let F = 0; F <= 6; F++) {
        const W = F / 6,
          H = 1 - W;
        R.push([
          H * H * H * _[0] + 3 * H * H * W * (E + 0.22 * L) + 3 * H * W * W * (N - O) + W * W * W * V[0],
          H * H * H * _[1] + 3 * H * H * W * 0.1 * v + 3 * H * W * W * (q - 0.32 * v) + W * W * W * V[1],
        ]);
      }
      for (let F = 1; F <= 22; F++) {
        const W = F / 22,
          H = Math.PI - W * 2.3 * Math.PI,
          n0 = O * (1 - 0.72 * W);
        R.push([N + Math.cos(H) * n0, q + Math.sin(H) * n0]);
      }
      T.moveTo(...C(...R[0]));
      for (let F = 1; F < R.length; F++) T.lineTo(...C(...R[F]));
    }
    Re(t, T, n, 0.05, [_1, ce, Xn]);
    const $ = new Path2D();
    (g(9.77, $), g(10.23, $), Re(t, $, n, 0.055, [Ln, ae, ns]));
  }
  {
    const I = [],
      z = [],
      P = [],
      v = new Path2D(),
      T = [];
    for (let N = 0; N < 8; N++) {
      const q = (N / 8) * et,
        O = c + Math.cos(q) * 7.7 * n,
        _ = r + Math.sin(q) * 7.7 * n,
        V = q + Math.PI / 2,
        R = Math.cos(V),
        F = Math.sin(V),
        W = (c0, o0) => [O + (c0 * R - o0 * F) * n, _ + (c0 * F + o0 * R) * n],
        H = (c0, o0, e0) => [
          W(-c0 + e0, -o0),
          W(c0 - e0, -o0),
          W(c0, -o0 + e0),
          W(c0, o0 - e0),
          W(c0 - e0, o0),
          W(-c0 + e0, o0),
          W(-c0, o0 - e0),
          W(-c0, -o0 + e0),
        ];
      (I.push(H(1.46, 1.1, 0.36)), z.push(H(1.34, 0.98, 0.31)), lo(v, H(1.2, 0.84, 0.25)));
      for (const [c0, o0] of [
        [-1.4, -1.04],
        [1.4, -1.04],
        [1.4, 1.04],
        [-1.4, 1.04],
      ])
        T.push(W(c0 * 0.93, o0 * 0.93));
      const n0 = (c0, o0, e0, s0) => [W(c0, o0), W(c0 + e0, o0), W(c0 + e0, o0 + s0), W(c0, o0 + s0)];
      for (let c0 = 0; c0 < 3; c0++) {
        const o0 = (h[N] >> c0) & 1,
          e0 = (c0 - 1) * 0.5,
          s0 = 1.9,
          d0 = 0.28;
        o0
          ? (P.push(n0(-s0 / 2, e0 - d0 / 2, s0 * 0.42, d0)),
            P.push(n0(s0 * 0.08, e0 - d0 / 2, s0 * 0.42, d0)))
          : P.push(n0(-s0 / 2, e0 - d0 / 2, s0, d0));
      }
    }
    t.fillStyle = 'rgba(56,44,34,0.55)';
    for (const N of I) {
      const q = $a(N, -0.05 * n);
      q && (t.beginPath(), lo(t, q), t.fill());
    }
    t.fillStyle = V0(ef);
    for (const N of I) (t.beginPath(), lo(t, N), t.fill());
    const C = Xa();
    for (const N of I) La(N, Math.max(1, 0.045 * n), C);
    (t.save(), Ea(t, C, Math.max(1, 0.045 * n), ce, 0.6, Xn, 0.6), t.restore(), (t.fillStyle = V0(nf)));
    for (const N of z) (t.beginPath(), lo(t, N), t.fill());
    es(t, o, e, z, 0.55);
    const L = Xa(),
      $ = Math.max(1.5, 0.11 * n);
    for (const N of z) La(N, $, L);
    (t.save(),
      Ea(t, { hi: L.lo, hiW: L.loW, lo: L.hi, loW: L.hiW }, $, [255, 240, 214], 0.22, [30, 24, 20], 0.5),
      t.restore(),
      Re(t, v, n, 0.03, [Ln, ae, ns]),
      (t.fillStyle = 'rgba(30,22,16,0.6)'));
    for (const N of P) {
      const q = $a(N, -0.04 * n);
      q && (t.beginPath(), lo(t, q), t.fill());
    }
    t.fillStyle = V0(_1);
    for (const N of P) (t.beginPath(), lo(t, N), t.fill());
    const X = Xa(),
      E = Math.max(1, 0.06 * n);
    for (const N of P) La(N, E, X);
    (t.save(), Ea(t, X, E, ce, 0.85, Xn, 0.75), t.restore(), t.save(), (t.fillStyle = V0(ce, 0.18)));
    for (const N of P) {
      const q = $a(N, 0.09 * n);
      q && (t.beginPath(), lo(t, q), t.fill());
    }
    t.restore();
    for (const [N, q] of T) {
      const O = Math.max(1.5, 0.07 * n);
      ((t.fillStyle = V0(Xn)),
        t.beginPath(),
        t.arc(N + O * 0.3, q + O * 0.3, O, 0, et),
        t.fill(),
        (t.fillStyle = V0(ce)),
        t.beginPath(),
        t.arc(N - O * 0.15, q - O * 0.15, O * 0.75, 0, et),
        t.fill());
    }
  }
  {
    const I = y(12.4, 13.6);
    ((t.fillStyle = V0(Fc)), t.fill(I), es(t, o, e, null, 0.4, I));
    const z = 0.72 / 13,
      P = 12.58,
      v = 13.42,
      T = new Path2D(),
      C = new Path2D();
    for (let L = 0; L < 4; L++) {
      const $ = f[L] - Math.PI / 4 + z,
        X = f[L] + Math.PI / 4 - z,
        E = Ql[L],
        N = Math.round(((X - $) * 13) / 1.05),
        q = [];
      for (let _ = 0; _ < N; _++) {
        const V = $ + ((X - $) * _) / N,
          R = $ + ((X - $) * (_ + 1)) / N,
          F = 6;
        (q.push({
          p: An((W) => m(v, V + (R - V) * W), F).concat(An((W) => m(P, R - (R - V) * W), F)),
          a: (V + R) / 2,
          i: _,
        }),
          _ && (T.moveTo(...m(P, V)), T.lineTo(...m(v, V))));
      }
      for (const _ of q) {
        const V = 0.95 + e() * 0.08,
          [R, F] = m(13, _.a),
          W = t.createRadialGradient(R, F, 0.1 * n, R, F, 0.75 * n);
        (W.addColorStop(0, V0(vn(E, V * 1.07))),
          W.addColorStop(1, V0(vn(E, V * 0.9))),
          (t.fillStyle = W),
          t.beginPath(),
          lo(t, _.p),
          t.fill());
      }
      for (const _ of q) {
        const [V, R] = m(13, _.a),
          F = _.a + Math.PI / 2;
        (t.save(), t.translate(V, R), t.rotate(F), t.scale(n, n), df(t, L, _.i, n), t.restore());
      }
      (t.save(), (t.lineCap = 'butt'));
      const O = 24;
      for (let _ = 0; _ < O; _++) {
        const V = $ + ((X - $) * _) / O,
          R = $ + ((X - $) * (_ + 1)) / O,
          F = (V + R) / 2,
          W = Math.cos(F) * Ka + Math.sin(F) * tc,
          H = W > 0 ? 1 : -1,
          n0 = Math.abs(W);
        ((t.strokeStyle = `rgba(255,255,248,${0.06 + 0.12 * n0})`),
          (t.lineWidth = 0.14 * n),
          t.beginPath(),
          t.arc(c, r, (13 + H * 0.28) * n, V, R),
          t.stroke(),
          (t.strokeStyle = `rgba(30,20,20,${0.06 + 0.1 * n0})`),
          (t.lineWidth = 0.1 * n),
          t.beginPath(),
          t.arc(c, r, (13 - H * 0.36) * n, V, R),
          t.stroke());
      }
      (t.restore(),
        C.moveTo(...m(12.5, $)),
        C.arc(c, r, 12.5 * n, $, X),
        C.moveTo(...m(13.5, $)),
        C.arc(c, r, 13.5 * n, $, X),
        T.moveTo(...m(P, $)),
        T.lineTo(...m(v, $)),
        T.moveTo(...m(P, X)),
        T.lineTo(...m(v, X)));
    }
    (Re(t, T, n, 0.03, [Ln, ae, ns]), Re(t, C, n, 0.09, [Ln, ae, ns]));
    for (let L = 0; L < 4; L++) pf(t, ...m(13, f[L] + Math.PI / 4), n);
  }
  {
    t.save();
    for (const I of d)
      for (const z of [13, 10, 5.4]) {
        const [P, v] = m(z, I),
          T = t.createRadialGradient(P, v, 0, P, v, 1.3 * n);
        (T.addColorStop(0, 'rgba(240,230,210,0.16)'),
          T.addColorStop(1, 'rgba(240,230,210,0)'),
          (t.fillStyle = T),
          t.beginPath(),
          t.arc(P, v, 1.3 * n, 0, et),
          t.fill());
      }
    t.restore();
  }
  {
    const I = D.filter((X) => X.p),
      z = [[], [], [], []];
    for (const X of I) z[k(X.a)].push(X.p);
    const P = [[], [], [], []];
    for (const X of A)
      if (X) {
        let E = 0,
          N = 0;
        for (const [q, O] of X) ((E += q), (N += O));
        P[k(Math.atan2(N / X.length - r, E / X.length - c))].push(X);
      }
    (ra(t, o, z[1].concat(P[1]), e, 0.5, [86, 118, 56], 0.55, 0.1),
      ra(t, o, z[0].concat(P[0]), e, 0.32, [104, 130, 66], 0.45, 0.09),
      ra(t, o, z[2].concat(P[2]), e, 0.22, [112, 104, 60], 0.4, 0.09),
      ra(t, o, z[3].concat(P[3]), e, 0.4, [236, 242, 248], 0.55, 0.075));
    for (const [X, E] of [
      [I.map((N) => N.p), [150, 156, 118]],
      [A, [168, 162, 120]],
    ])
      ca(t, o, X, e, 0.35, E, 0.12, 0.06, 0.18);
    const v = [
      [
        [244, 190, 208],
        [252, 226, 234],
      ],
      null,
      [
        [198, 82, 40],
        [224, 138, 50],
        [236, 186, 76],
      ],
      null,
    ];
    for (let X = 0; X < 4; X++)
      if (v[X])
        for (let E = 0; E < 16; E++) {
          const N = f[X] + (e() - 0.5) * 1.4,
            q = 13.9 + e() * 2.4,
            [O, _] = m(q, N);
          if (Math.hypot(O - c, _ - r) > u * p * n * 1.04) continue;
          const V = (X === 2 ? 0.12 : 0.07) * n * (0.7 + e() * 0.6);
          ((t.fillStyle = V0(v[X][(e() * v[X].length) | 0], 0.85)),
            t.beginPath(),
            t.ellipse(O, _, V, V * 0.6, e() * 3, 0, et),
            t.fill());
        }
    (t.save(), t.clip(x(l)), (t.lineJoin = 'round'));
    const T = f[3],
      [C, L] = m(l - 0.3, T),
      $ = t.createRadialGradient(C, L, 0, C, L, 4.5 * n);
    ($.addColorStop(0, 'rgba(240,246,252,0.32)'),
      $.addColorStop(1, 'rgba(240,246,252,0)'),
      (t.fillStyle = $),
      t.fillRect(C - 4.5 * n, L - 4.5 * n, 9 * n, 9 * n),
      t.restore());
  }
  (t.save(), t.clip(x(l)), (t.lineJoin = 'round'));
  for (const [I, z] of [
    [1, 0.06],
    [0.5, 0.08],
    [0.2, 0.12],
  ])
    ((t.lineWidth = I * n), (t.strokeStyle = `rgba(56,46,36,${z})`), t.stroke(x(l)));
  t.restore();
}
function df(t, o, s, a, i) {
  const n = V0(Kr[o]),
    e = V0(tl[o]),
    c = V0(Ln, 0.95),
    r = 1 / a,
    l = Math.max(r, 0.022);
  if (((t.lineJoin = 'round'), (t.lineCap = 'round'), o === 0)) {
    const f = (d, u, p, m) => {
        const M = new Path2D();
        for (let b = 0; b < 5; b++) {
          const x = m + (b / 5) * et,
            g = d + Math.cos(x) * p * 0.55,
            y = u + Math.sin(x) * p * 0.55;
          (M.moveTo(g + p * 0.45, y), M.arc(g, y, p * 0.45, 0, et));
        }
        ((t.fillStyle = n),
          t.fill(M),
          (t.lineWidth = l),
          (t.strokeStyle = c),
          t.stroke(M),
          (t.fillStyle = e),
          t.beginPath(),
          t.arc(d, u, p * 0.3, 0, et),
          t.fill(),
          (t.fillStyle = V0(ae)),
          t.beginPath(),
          t.arc(d, u, p * 0.14, 0, et),
          t.fill());
      },
      h = new Path2D();
    (h.moveTo(-0.5, s % 2 ? 0.25 : -0.25),
      h.quadraticCurveTo(0, s % 2 ? -0.05 : 0.05, 0.5, s % 2 ? 0.22 : -0.22),
      (t.lineWidth = Math.max(r, 0.035)),
      (t.strokeStyle = V0([96, 52, 54], 0.85)),
      t.stroke(h),
      f(-0.06, s % 2 ? 0.04 : -0.04, 0.24, s * 0.7),
      f(0.36, s % 2 ? 0.16 : -0.16, 0.12, s * 1.3),
      (t.fillStyle = e),
      t.beginPath(),
      t.arc(-0.42, s % 2 ? 0.22 : -0.22, 0.055, 0, et),
      t.fill());
  } else if (o === 1) {
    const f = new Path2D();
    for (const h of [0.24, 0.32]) {
      f.moveTo(-0.5, h);
      for (let d = -0.5; d <= 0.5001; d += 0.125) f.quadraticCurveTo(d + 0.0625, h - 0.05, d + 0.125, h);
    }
    if (((t.lineWidth = Math.max(r, 0.025)), (t.strokeStyle = V0(Kr[1], 0.7)), t.stroke(f), s % 2 === 0)) {
      const h = new Path2D(),
        d = (p, m, M) => {
          const b = Math.cos(p),
            x = Math.sin(p),
            g = (y, k) => [y * b - k * x, y * x + k * b];
          (h.moveTo(...g(0, 0.16)),
            h.quadraticCurveTo(...g(-M, 0.16 - m * 0.5), ...g(0, 0.16 - m)),
            h.quadraticCurveTo(...g(M, 0.16 - m * 0.5), ...g(0, 0.16)));
        };
      for (const [p, m, M] of [
        [-1.15, 0.32, 0.2],
        [1.15, 0.32, 0.2],
        [-0.55, 0.42, 0.22],
        [0.55, 0.42, 0.22],
        [0, 0.5, 0.22],
      ])
        d(p, m, M);
      ((t.fillStyle = V0(tl[1])), t.fill(h), (t.lineWidth = l), (t.strokeStyle = c), t.stroke(h));
      const u = new Path2D();
      (u.ellipse(0, 0.15, 0.17, 0.07, 0, 0, et),
        (t.fillStyle = V0([250, 214, 222])),
        t.fill(u),
        t.stroke(u),
        (t.fillStyle = V0(ae)),
        t.beginPath(),
        t.ellipse(0, 0.13, 0.08, 0.03, 0, 0, et),
        t.fill());
    } else {
      const h = new Path2D();
      (h.moveTo(0, 0),
        h.arc(0, 0, 0.26, -Math.PI / 2 + 0.3, -Math.PI / 2 - 0.3 + et),
        h.closePath(),
        (t.fillStyle = n),
        t.fill(h),
        (t.lineWidth = l),
        (t.strokeStyle = c),
        t.stroke(h));
      const d = new Path2D();
      for (let u = 0; u < 7; u++) {
        const p = -Math.PI / 2 + 0.5 + (u / 6) * (et - 1);
        (d.moveTo(0, 0), d.lineTo(Math.cos(p) * 0.22, Math.sin(p) * 0.22));
      }
      ((t.lineWidth = Math.max(r, 0.02)), (t.strokeStyle = V0(Ql[1], 0.9)), t.stroke(d));
    }
  } else if (o === 2) {
    const f = (h, d, u, p, m) => {
      const M = [],
        b = [
          [-2, 0.55],
          [-1, 0.82],
          [0, 1],
          [1, 0.82],
          [2, 0.55],
        ];
      M.push([0, 0.12]);
      for (const [k, w] of b) {
        const S = -Math.PI / 2 + k * 0.78;
        M.push(
          [Math.cos(S - 0.36) * 0.3, Math.sin(S - 0.36) * 0.3],
          [Math.cos(S - 0.12) * w * 0.62, Math.sin(S - 0.12) * w * 0.62],
          [Math.cos(S) * w, Math.sin(S) * w],
          [Math.cos(S + 0.12) * w * 0.62, Math.sin(S + 0.12) * w * 0.62],
        );
      }
      M.push([Math.cos(-Math.PI / 2 + 1.56 + 0.36) * 0.3, Math.sin(-Math.PI / 2 + 1.56 + 0.36) * 0.3]);
      const x = Math.cos(p),
        g = Math.sin(p),
        y = new Path2D();
      (lo(
        y,
        M.map(([k, w]) => [h + (k * x - w * g) * u, d + (k * g + w * x) * u]),
      ),
        y.moveTo(h + 0.12 * -g * u, d + 0.12 * x * u),
        y.lineTo(h + 0.42 * -g * u, d + 0.42 * x * u),
        (t.fillStyle = m),
        t.fill(y),
        (t.lineWidth = l),
        (t.strokeStyle = c),
        t.stroke(y));
    };
    (f(-0.08, 0.02, 0.3, ((s % 3) - 1) * 0.5 + (s % 2 ? Math.PI : 0) * 0.15, s % 2 ? e : n),
      f(0.34, s % 2 ? -0.18 : 0.18, 0.15, s * 1.1, s % 2 ? n : e));
  } else {
    const f = (h, d, u, p) => {
      const m = new Path2D();
      for (let M = 0; M < 6; M++) {
        const b = p + (M / 6) * et,
          x = Math.cos(b),
          g = Math.sin(b);
        (m.moveTo(h, d), m.lineTo(h + x * u, d + g * u));
        for (const y of [0.45, 0.72]) {
          const k = h + x * u * y,
            w = d + g * u * y,
            S = u * (y < 0.5 ? 0.32 : 0.22);
          for (const A of [-1, 1]) {
            const D = b + A * 1;
            (m.moveTo(k, w), m.lineTo(k + Math.cos(D) * S, w + Math.sin(D) * S));
          }
        }
      }
      ((t.lineWidth = Math.max(1.6 * r, u * 0.2)),
        (t.strokeStyle = V0(Ln, 0.8)),
        t.stroke(m),
        (t.lineWidth = Math.max(r, u * 0.13)),
        (t.strokeStyle = n),
        t.stroke(m),
        (t.fillStyle = n),
        t.beginPath(),
        t.arc(h, d, u * 0.16, 0, et),
        t.fill());
    };
    (f(-0.05, s % 2 ? 0.03 : -0.03, 0.3, s * 0.3),
      f(0.38, s % 2 ? -0.2 : 0.2, 0.12, s * 0.5),
      (t.fillStyle = e));
    for (const [h, d] of [
      [-0.4, 0.26],
      [-0.36, -0.28],
      [0.22, 0.3],
      [0.3, -0.3],
    ])
      (t.beginPath(), t.arc(h, d, 0.03, 0, et), t.fill());
  }
}
function pf(t, o, s, a) {
  const i = 0.62 * a;
  ((t.fillStyle = 'rgba(40,30,22,0.4)'),
    t.beginPath(),
    t.arc(o + 0.05 * a, s + 0.05 * a, i * 1.04, 0, et),
    t.fill());
  const n = t.createRadialGradient(o - i * 0.4, s - i * 0.4, i * 0.1, o, s, i);
  (n.addColorStop(0, V0(ce)),
    n.addColorStop(0.6, V0(_1)),
    n.addColorStop(1, V0(Xn)),
    (t.fillStyle = n),
    t.beginPath(),
    t.arc(o, s, i, 0, et),
    t.fill(),
    (t.strokeStyle = V0(Xn, 0.9)),
    (t.lineWidth = Math.max(1, 0.035 * a)),
    t.beginPath(),
    t.arc(o, s, i * 0.8, 0, et),
    t.stroke());
  for (let r = 0; r < 16; r++) {
    const l = (r / 16) * et,
      f = o + Math.cos(l) * i * 0.9,
      h = s + Math.sin(l) * i * 0.9,
      d = i * 0.07;
    ((t.fillStyle = V0(Xn)),
      t.beginPath(),
      t.arc(f + d * 0.35, h + d * 0.35, d, 0, et),
      t.fill(),
      (t.fillStyle = V0(ce)),
      t.beginPath(),
      t.arc(f - d * 0.2, h - d * 0.2, d * 0.75, 0, et),
      t.fill());
  }
  const e = new Path2D();
  for (let r = 0; r < 8; r++) {
    const l = (r / 8) * et + Math.PI / 8,
      f = Math.cos(l),
      h = Math.sin(l),
      d = [];
    for (const [u, p] of [
      [0.22, 0],
      [0.42, 0.17],
      [0.72, 0],
      [0.42, -0.17],
    ])
      d.push([o + (f * u - h * p) * i, s + (h * u + f * p) * i]);
    lo(e, d);
  }
  (t.save(),
    t.translate(0.025 * a, 0.025 * a),
    (t.fillStyle = V0(Xn, 0.9)),
    t.fill(e),
    t.restore(),
    t.save(),
    t.translate(-0.015 * a, -0.015 * a),
    (t.fillStyle = V0(ce, 0.9)),
    t.fill(e),
    t.restore(),
    (t.fillStyle = V0(Ln)),
    t.fill(e));
  const c = t.createRadialGradient(o - i * 0.1, s - i * 0.1, i * 0.02, o, s, i * 0.24);
  (c.addColorStop(0, V0(ae)),
    c.addColorStop(0.7, V0(Ln)),
    c.addColorStop(1, V0(ns)),
    (t.fillStyle = V0(Xn, 0.8)),
    t.beginPath(),
    t.arc(o + 0.02 * a, s + 0.02 * a, i * 0.24, 0, et),
    t.fill(),
    (t.fillStyle = c),
    t.beginPath(),
    t.arc(o, s, i * 0.22, 0, et),
    t.fill());
}
const mf = [3286839, 5259600, 6904677, 9469561, 12101784, 14405295],
  xf = [4933184, 7301472, 9275002, 11577239, 13879733, 15722192],
  Qn = new X0(),
  Kl = (t, o, s) => `${Math.fround(t)}|${Math.fround(o)}|${Math.fround(s)}`,
  Mf = new Map(
    mf.map((t, o) => {
      Qn.set(t);
      const s = Kl(Qn.r, Qn.g, Qn.b);
      return (Qn.set(xf[o]), [s, [Qn.r, Qn.g, Qn.b]]);
    }),
  );
function Js(t) {
  const o = t.attributes.color.array;
  for (let s = 0; s < o.length; s += 3) {
    const a = Mf.get(Kl(o[s], o[s + 1], o[s + 2]));
    a && ((o[s] = a[0]), (o[s + 1] = a[1]), (o[s + 2] = a[2]));
  }
  return t;
}
const jc = new Map(),
  ks = (t, o, s, a) => {
    const i = `${t}|${o}|${s}|${a}`;
    if (!jc.has(i)) {
      const n = $n(t, o, s, a);
      jc.set(i, o === 'summit' ? Js(n) : n);
    }
    return jc.get(i);
  },
  el = Co,
  bf = Ft,
  wf = Rn,
  sl = (t, o, s, a, i, n, e, c, r) =>
    new O0().compose(new el(t, o, s), new bf().setFromEuler(new wf(a, i, n)), new el(e, c, r)),
  ia = (t, o, s) => new X0().setRGB(t, o, s),
  al = [
    ['summit', 'moss', 'bare', ia(1.04, 0.98, 0.99)],
    ['summit', 'moss', 'moss', ia(0.95, 1, 0.92)],
    ['summit', 'bare', 'bare', ia(1.06, 0.98, 0.9)],
    ['slate', 'snow', 'snow', ia(1, 1, 1)],
  ];
function He(t, o, s, a, i, n, e = 'high') {
  const c = tt(7001 + n * 131),
    [r, l, f, h] = al[i] || al[0],
    d = e === 'high' ? 'mid' : 'low',
    u = 'low',
    p = [],
    m = (k, w, S, A, D, I, z, P = 0.2) =>
      p.push({ g: k, m: sl(w, A, S, (c() - 0.5) * P, c() * 6.283, (c() - 0.5) * P, D, I, z), t: h }),
    M = (1.16 + c() * 0.22) * s;
  p.push({
    g: ks(11 + (n % 5) * 13, r, e, l),
    m: sl(t, 0.34 * M, o, (c() - 0.5) * 0.14, a, (c() - 0.5) * 0.12, 0.98 * s, M, 0.92 * s),
    t: h,
  });
  const b = Math.PI / 4 + (c() - 0.5) * 1.5,
    x = (0.56 + c() * 0.14) * s;
  m(
    ks(29 + (n % 4) * 7, r, d, f),
    t + Math.cos(b) * 0.62 * s,
    o + Math.sin(b) * 0.62 * s,
    0.3 * x,
    1.02 * x,
    1.14 * x,
    0.96 * x,
    0.26,
  );
  const g = b + 2 + c() * 1.3,
    y = (0.46 + c() * 0.14) * s;
  if (
    (m(
      ks(47 + (n % 3) * 5, r, d, l),
      t + Math.cos(g) * 0.66 * s,
      o + Math.sin(g) * 0.66 * s,
      0.27 * y,
      1.12 * y,
      0.92 * y,
      1.02 * y,
      0.22,
    ),
    e !== 'low')
  ) {
    const k = b - 1.25 + (c() - 0.5) * 0.5,
      w = (0.34 + c() * 0.1) * s;
    m(
      ks(53 + (n % 3) * 9, r, 'low', f),
      t + Math.cos(k) * 0.86 * s,
      o + Math.sin(k) * 0.86 * s,
      0.2 * w,
      1.25 * w,
      0.66 * w,
      1.05 * w,
      0.16,
    );
  }
  for (let k = 0, w = e === 'high' ? 4 : e === 'mid' ? 2 : 1; k < w; k++) {
    const S = b + (k - 1.5) * 0.9 + (c() - 0.5) * 0.5,
      A = (0.13 + c() * 0.11) * s,
      D = (1 + c() * 0.24) * s;
    m(
      ks(61 + k * 17 + (n % 2), r, u, 'bare'),
      t + Math.cos(S) * D,
      o + Math.sin(S) * D,
      0.26 * A,
      A,
      A * (0.7 + c() * 0.3),
      A,
      0.9,
    );
  }
  return p;
}
function yf(t, o = 'high', s = 3) {
  const a = [];
  for (let i = 0; i < s; i++) {
    const n = $n(3 + i * 23 + (t ? 4 : 0), t ? 'slate' : 'summit', o, t ? 'snow' : i === 1 ? 'bare' : 'moss');
    a.push(t ? n : Js(n));
  }
  return a;
}
const so = Co,
  ve = Math.PI / 8,
  gf = Math.cos(ve),
  ti = Math.tan(ve),
  kf = [1.66, 1.8, 1.22],
  R0 = {
    riser: 9800830,
    tread: 11313808,
    nosing: 11182480,
    waist: 8024422,
    post: 10721930,
    medal: 11708824,
    soffit: 6182734,
    bronze: 10517822,
    bronzeHi: 13412446,
    bronzeLo: 6244132,
    verd: 7305826,
    steelHi: 16185853,
    steelLit: 14871024,
    steelDark: 12371922,
    steelEdge: 13490145,
    inlay: 4608094,
    steelBack: 10135219,
    grime: 7104351,
    star: 15779944,
    garnet: 10102305,
    garnetHi: 14047819,
    cord: 10234915,
    cordGap: 5578778,
    silk: 12069151,
    silkDark: 8001555,
    knot: 13121835,
    censer: 7034424,
    censerHi: 11045458,
    ash: 10327950,
    stick: 8006688,
    ember: 16751178,
  },
  Sf = (t) => (t < 0 ? 0 : t > 1 ? 1 : t),
  Cs = (t, o, s) => {
    const a = Sf((s - t) / (o - t));
    return a * a * (3 - 2 * a);
  },
  To = (t, o, s) => t + (o - t) * s,
  Pf = (t) => (t && t.isColor ? t.clone() : new X0(t)),
  ct = (t) => {
    const o = Pf(t);
    return [o.r, o.g, o.b];
  },
  Nt = (t, o) => [t[0] * o, t[1] * o, t[2] * o],
  Rc = (t, o, s) => [To(t[0], o[0], s), To(t[1], o[1], s), To(t[2], o[2], s)],
  Ao = (t, o, s, a = 0, i = 0, n = 0, e = 1, c = e, r = e) =>
    new O0().compose(new so(t, o, s), new Ft().setFromEuler(new Rn(a, i, n)), new so(e, c, r)),
  uo = Ao(0, 1.05, 0, 0.05, 0.62, 0.07),
  cl = (t) => Math.cos(t - Math.PI / 4) > -0.2;
function Ae() {
  const t = [],
    o = [],
    s = [],
    a = [0, 0],
    i = {
      n: 0,
      tri(n, e, c, r, l = r, f = r, h = a, d = a, u = a) {
        (t.push(...n, ...e, ...c), o.push(...r, ...l, ...f), s.push(...h, ...d, ...u), i.n++);
      },
      quad(n, e, c, r, l, f, h) {
        const d = [e[0] - n[0], e[1] - n[1], e[2] - n[2]],
          u = [c[0] - n[0], c[1] - n[1], c[2] - n[2]],
          p = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]],
          m = Array.isArray(f[0]) ? f : [f, f, f, f],
          M = h || [a, a, a, a];
        p[0] * l[0] + p[1] * l[1] + p[2] * l[2] >= 0
          ? (i.tri(n, e, c, m[0], m[1], m[2], M[0], M[1], M[2]),
            i.tri(n, c, r, m[0], m[2], m[3], M[0], M[2], M[3]))
          : (i.tri(n, c, e, m[0], m[2], m[1], M[0], M[2], M[1]),
            i.tri(n, r, c, m[0], m[3], m[2], M[0], M[3], M[2]));
      },
      triOut(n, e, c, r, l, f = l, h = l) {
        const d = [e[0] - n[0], e[1] - n[1], e[2] - n[2]],
          u = [c[0] - n[0], c[1] - n[1], c[2] - n[2]],
          p = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
        p[0] * r[0] + p[1] * r[1] + p[2] * r[2] >= 0 ? i.tri(n, e, c, l, f, h) : i.tri(n, c, e, l, h, f);
      },
      geo(n) {
        const e = new Dt();
        return (
          e.setAttribute('position', new J0(t, 3)),
          e.setAttribute('uv', new J0(s, 2)),
          e.setAttribute('color', new J0(o, 3)),
          n && e.applyMatrix4(n),
          e.computeVertexNormals(),
          e
        );
      },
    };
  return i;
}
function Ro(t, o, s, a, i = {}) {
  const n = o.index ? o.toNonIndexed() : o.clone();
  for (const h of Object.keys(n.attributes))
    h !== 'position' && h !== 'normal' && h !== 'uv' && n.deleteAttribute(h);
  (s && n.applyMatrix4(s),
    (i.flat || i.face || !n.attributes.normal) && (n.deleteAttribute('normal'), n.computeVertexNormals()),
    n.attributes.uv || n.setAttribute('uv', new At(new Float32Array(n.attributes.position.count * 2), 2)));
  const e = n.attributes.position,
    c = n.attributes.normal,
    r = e.count,
    l = new Float32Array(r * 3),
    f = typeof a == 'function' ? null : Array.isArray(a) ? a : ct(a);
  for (let h = 0; h < r; h++) {
    let d = f;
    if (!d)
      if (i.face) {
        const u = h - (h % 3),
          p = (e.getX(u) + e.getX(u + 1) + e.getX(u + 2)) / 3,
          m = (e.getY(u) + e.getY(u + 1) + e.getY(u + 2)) / 3,
          M = (e.getZ(u) + e.getZ(u + 1) + e.getZ(u + 2)) / 3;
        d = a(p, m, M, c.getX(h), c.getY(h), c.getZ(h), u / 3);
      } else d = a(e.getX(h), e.getY(h), e.getZ(h), c.getX(h), c.getY(h), c.getZ(h), (h / 3) | 0);
    ((l[h * 3] = d[0]), (l[h * 3 + 1] = d[1]), (l[h * 3 + 2] = d[2]));
  }
  if ((n.setAttribute('color', new At(l, 3)), i.post && n.applyMatrix4(i.post), i.shade)) {
    const h = n.attributes.position,
      d = n.attributes.normal;
    for (let u = 0; u < r; u++) {
      const p = i.shade(h.getY(u), d.getY(u));
      ((l[u * 3] *= p), (l[u * 3 + 1] *= p), (l[u * 3 + 2] *= p));
    }
  }
  t.push({ g: n });
}
function qa(t, o) {
  return new fr(
    t.map(([s, a]) => new Os(s, a)),
    o,
  );
}
const Hc = new Do(1, 1, 1),
  mo = (t, o, s) => {
    const a = t / gf;
    return [Math.cos(s) * a, o, Math.sin(s) * a];
  },
  O1 = (t) => ((t + 1) * Math.PI) / 4,
  En = (t) => ve + (t * Math.PI) / 4,
  Es = [
    {
      y0: 0,
      A: 3.326,
      prof: [
        [3.395, 0, 'ln'],
        [3.395, 0.05, 'ln'],
        [3.367, 0.075, 'tp'],
        [3.29, 0.075, 'ws'],
        [3.29, 0.215, 'sf'],
        [3.37, 0.215, 'ln'],
        [3.37, 0.282, 'ln'],
        [3.335, 0.32],
      ],
      course: 0,
    },
    {
      y0: 0.32,
      A: 2.772,
      prof: [
        [2.8, 0.32, 'rs'],
        [2.782, 0.55, 'sf'],
        [2.832, 0.55, 'ln'],
        [2.832, 0.6, 'ln'],
        [2.797, 0.64],
      ],
      course: 2,
    },
    {
      y0: 0.64,
      A: 2.217,
      prof: [
        [2.245, 0.64, 'rs'],
        [2.227, 0.87, 'sf'],
        [2.277, 0.87, 'ln'],
        [2.277, 0.92, 'ln'],
        [2.242, 0.96],
      ],
      course: 4,
    },
  ],
  Yn = 0.96;
function zf(t) {
  var r;
  const o = Ae(),
    s = Ae(),
    a = !!((r = t.art) != null && r.stone),
    i = tt(7713),
    n = Array.from({ length: 24 }, () => i()),
    e = Array.from({ length: 24 }, () => 0.94 + i() * 0.1),
    c = (l, f) =>
      a
        ? Nt(kf, l === 'tp' ? f * 1.25 : f)
        : Nt(ct(l === 'tread' || l === 'tp' ? R0.tread : l === 'rs' ? R0.riser : R0.nosing), f);
  Es.forEach((l, f) => {
    const h = l.prof,
      d = 0.23,
      u = d * 6;
    for (let p = 0; p < 8; p++) {
      const m = En(p),
        M = En(p + 1),
        b = O1(p),
        x = [Math.cos(b), 0, Math.sin(b)],
        g = e[f * 8 + p],
        y = n[f * 8 + p];
      for (let A = 0; A < h.length - 1; A++) {
        const [D, I, z] = h[A],
          [P, v] = h[A + 1],
          T = P - D,
          C = v - I,
          L = [x[0] * C, -T, x[2] * C],
          $ = mo(D, I, m),
          X = mo(D, I, M),
          E = mo(P, v, M),
          N = mo(P, v, m),
          q = (s0) => s0 * ti;
        if (z === 'sf') {
          s.quad($, X, E, N, L, Nt(ct(R0.soffit), 0.8));
          continue;
        }
        if (z === 'ws') {
          const s0 = Nt(ct(R0.waist), 0.9 * g),
            d0 = Nt(ct(R0.waist), 0.62 * g);
          s.quad($, X, E, N, L, [s0, s0, d0, d0]);
          continue;
        }
        let O, _, V, R;
        if (z === 'rs') {
          const s0 = u,
            d0 = (l.course % 6) / 6 + 0.004;
          ((O = (-q(D) + y * 3) / s0), (_ = (q(D) + y * 3) / s0), (V = d0), (R = d0 + (v - I) / s0));
          const b0 = 0.8 * g,
            B = 1 * g;
          (a ? o : s).quad(
            $,
            X,
            E,
            N,
            L,
            [c('rs', b0), c('rs', b0), c('rs', B), c('rs', B)],
            [
              [O, V],
              [_, V],
              [_, R],
              [O, R],
            ],
          );
          continue;
        }
        const F = u,
          W = ((l.course + 1) % 6) / 6 + 0.035,
          H = 0.1,
          n0 = (s0) => W + ((s0 - l.y0) / 0.32) * H * 1;
        ((O = (-q(D) + y * 3) / F), (_ = (q(D) + y * 3) / F));
        const c0 = (q(P) + y * 3) / F,
          o0 = (-q(P) + y * 3) / F;
        ((V = n0(I)), (R = n0(v) + (z === 'tp' ? Math.abs(T) / F : 0)));
        const e0 = z === 'tp' ? 1.02 * g : (C > 0 && Math.abs(T) > 0.01 ? 1.06 : 0.95) * g;
        (a ? o : s).quad($, X, E, N, L, c(z, e0), [
          [O, V],
          [_, V],
          [c0, R],
          [o0, R],
        ]);
      }
      const [k, w] = h[h.length - 1],
        S = f < 2 ? Es[f + 1].prof[0][0] : 0.9;
      vf(s, k, S, w, m, M, f, p, i);
    }
  });
  for (let l = 0; l < 8; l++) {
    const f = mo(0.9, Yn - 0.002, En(l)),
      h = mo(0.9, Yn - 0.002, En(l + 1));
    s.triOut(f, h, [0, Yn - 0.002, 0], [0, 1, 0], Nt(ct(R0.tread), 0.6));
  }
  (a && t.out.stone.push({ g: o.geo() }), t.out.items.push({ g: s.geo() }), (t.tris.dais = o.n + s.n));
}
function vf(t, o, s, a, i, n, e, c, r) {
  const l = mo(o, a, i),
    f = mo(o, a, n),
    h = mo(s, a, n),
    d = mo(s, a, i),
    u = Math.hypot(f[0] - l[0], f[2] - l[2]),
    p = (k, w, S = 0) => {
      const A = [To(l[0], f[0], k), 0, To(l[2], f[2], k)],
        D = [To(d[0], h[0], k), 0, To(d[2], h[2], k)];
      return [To(A[0], D[0], w), a + S, To(A[2], D[2], w)];
    },
    m = ct(R0.tread),
    M = Nt(ct(R0.tread), 0.32);
  t.quad(p(0, 0, -0.004), p(1, 0, -0.004), p(1, 1, -0.004), p(0, 1, -0.004), [0, 1, 0], M);
  const b = Math.max(2, Math.round(u / (e === 2 ? 0.75 : 0.95))),
    x = [0];
  for (let k = 1; k < b; k++) x.push((k + (r() - 0.5) * 0.35) / b);
  x.push(1);
  const g = 0.018 / u,
    y = 0.018 / (o - s);
  for (let k = 0; k < b; k++) {
    const w = x[k] + g,
      S = x[k + 1] - g,
      A = 0.86 + r() * 0.2,
      D = (r() - 0.5) * 0.06,
      I = [m[0] * A * (1 + D), m[1] * A, m[2] * A * (1 - D)],
      z = Nt(I, 1.05),
      P = Nt(I, e === 2 ? 0.78 : 0.84);
    t.quad(p(w, 0), p(S, 0), p(S, 1 - y), p(w, 1 - y), [0, 1, 0], [z, z, P, P]);
  }
}
function Af(t) {
  const o = Ae(),
    s = !t.low,
    a = 0.075,
    i = 0.215,
    n = 3.29;
  if (s)
    for (let c = 0; c < 8; c++) {
      const r = O1(c);
      if (!cl(r)) continue;
      const l = [Math.cos(r), 0, Math.sin(r)],
        f = [-Math.sin(r), 0, Math.cos(r)],
        h = n * ti,
        d = 4,
        u = (2 * h) / d,
        p = (m, M, b) => [l[0] * (n + M) + f[0] * m, b, l[2] * (n + M) + f[2] * m];
      for (let m = 1; m < d; m++) {
        const M = -h + m * u,
          b = 0.05,
          x = 0.035,
          g = Nt(ct(R0.post), 1),
          y = Nt(ct(R0.post), 0.72),
          k = [p(M - b, x, a), p(M + b, x, a), p(M + b, x, i), p(M - b, x, i)];
        o.quad(k[0], k[1], k[2], k[3], l, [g, g, y, y]);
        for (const w of [-1, 1]) {
          const S = [p(M + w * b, 0, a), p(M + w * b, x, a), p(M + w * b, x, i), p(M + w * b, 0, i)];
          o.quad(S[0], S[1], S[2], S[3], [f[0] * w, 0, f[2] * w], Nt(y, 0.92));
        }
      }
      for (let m = 0; m < d; m++) {
        const M = -h + (m + 0.5) * u,
          b = (a + i) / 2,
          x = u * 0.26,
          g = 0.042,
          y = 0.016,
          k = p(M - x, y, b),
          w = p(M + x, y, b),
          S = p(M, y, b + g),
          A = p(M, y, b - g),
          D = p(M - x - 0.03, 0, b),
          I = p(M + x + 0.03, 0, b),
          z = p(M, 0, b + g + 0.02),
          P = p(M, 0, b - g - 0.02),
          v = ct(R0.medal),
          T = Nt(ct(R0.medal), 0.78),
          C = Nt(ct(R0.medal), 1.08);
        (o.tri(k, A, w, v), o.tri(k, w, S, v));
        for (const [L, $, X, E, N] of [
          [k, S, D, z, C],
          [S, w, z, I, C],
          [w, A, I, P, T],
          [A, k, P, D, T],
        ])
          o.quad(X, E, $, L, [l[0], (L[1] + $[1]) / 2 > b ? 1 : -1, l[2]], N);
      }
    }
  const e = (c, r = 1) => Nt(ct(c > 0.5 ? R0.bronzeHi : c < -0.3 ? R0.bronzeLo : R0.bronze), r);
  (Es.forEach((c) => {
    const r = c.prof,
      l = r.length,
      [f, h] = r[l - 3],
      [d, u] = r[l - 2],
      [p, m] = r[l - 1];
    for (let M = 0; M < 8; M++) {
      const b = En(M);
      if (!(Math.cos(b - Math.PI / 4) < 0.3) && !(t.low && c !== Es[0])) {
        for (const x of [-1, 1]) {
          const g = b + x * ve,
            y = [Math.cos(g), 0, Math.sin(g)],
            k = [-Math.sin(g) * x, 0, Math.cos(g) * x],
            w = (T, C) => mo(T, C, b),
            S = (T, C, L) => [T[0] - k[0] * C + y[0] * L, T[1], T[2] - k[2] * C + y[2] * L],
            A = 0.11,
            D = 0.008,
            I = w(f, h - 0.012),
            z = w(d, u),
            P = w(p, m + 0.004),
            v = w(p - 0.06, m + 0.004);
          (o.quad(S(I, 0, D), S(I, A, D), S(z, A, D), S(z, 0, D), y, e(0)),
            o.quad(S(z, 0, D), S(z, A, D), S(P, A * 0.9, D * 0.5), S(P, 0, D * 0.5), [y[0], 1, y[2]], e(0.8)),
            o.quad(
              S(P, 0, D * 0.5),
              S(P, A * 0.9, D * 0.5),
              S(v, A * 0.6, 0),
              S(v, 0, 0),
              [0, 1, 0],
              e(0.8, 0.95),
            ),
            o.quad(S(I, A, 0), S(I, A, D), S(z, A, D), S(z, A, 0), [-k[0], 0, -k[2]], e(0, 0.7)));
        }
        if (!t.low) {
          const x = mo(d + 0.016, (h + u) / 2, b),
            g = 0.03,
            y = [Math.cos(b), 0, Math.sin(b)],
            k = [x[0] + y[0] * g, x[1], x[2] + y[2] * g],
            w = [-Math.sin(b), 0, Math.cos(b)],
            S = [
              [0, 1],
              [1, 0],
              [0, -1],
              [-1, 0],
            ].map(([A, D]) => [x[0] + w[0] * A * g, x[1] + D * g, x[2] + w[2] * A * g]);
          for (let A = 0; A < 4; A++) {
            const D = S[A],
              I = S[(A + 1) % 4],
              z = (D[1] + I[1]) / 2 >= x[1];
            o.triOut(k, D, I, [y[0], z ? 0.6 : -0.6, y[2]], e(z ? 0.8 : -0.5));
          }
        }
      }
    }
  }),
    s &&
      Es.forEach((c) => {
        const r = c.prof,
          [l, f] = r[r.length - 3],
          h = f,
          d = f + 0.026,
          u = l + 0.006;
        for (let p = 0; p < 8; p++) {
          const m = O1(p);
          if (!cl(m)) continue;
          const M = [Math.cos(m), 0, Math.sin(m)],
            b = mo(u, h, En(p)),
            x = mo(u, h, En(p + 1)),
            g = mo(u, d, En(p + 1)),
            y = mo(u, d, En(p));
          o.quad(b, x, g, y, M, [e(0, 0.85), e(0, 0.85), e(0.6), e(0.6)]);
        }
      }),
    t.out.items.push({ g: o.geo() }),
    (t.tris.dressing = o.n));
}
const Tf = [
    [41, -0.1, -0.15, 0.4, 2.55, 2.2, 1.95, 0.05, -0.06, 'bare', 0],
    [17, 0.9, -0.3, 2.2, 1.45, 1.3, 1.38, -0.06, 0.14, 'bare', 0],
    [151, -0.72, -0.82, 1.3, 1.15, 0.95, 2.3, 0.08, -0.12, 'bare', 3],
    [29, -0.78, 0.55, 4.1, 1.4, 1.25, 1.12, 0.12, 0.05, 'bare', 0],
    [53, 0.45, 0.8, 1.1, 1.05, 0.9, 0.6, 0.04, -0.06, 'moss', 1],
    [64, -1.25, -0.6, 2.9, 0.85, 0.75, 0.8, 0, 0.1, 'bare', 1],
    [72, 1.38, 0.42, 0.7, 0.58, 0.52, 0.38, 0.12, 0, 'moss', 2],
    [83, -0.35, 1.36, 5.2, 0.48, 0.4, 0.28, 0, 0, 'bare', 2],
    [91, 1.02, 1.18, 3.3, 0.4, 0.36, 0.22, 0.1, 0, 'bare', 2],
    [97, -1.42, 0.62, 1.9, 0.42, 0.36, 0.3, 0, 0.1, 'moss', 2],
    [111, 1.6, -0.62, 4.4, 0.34, 0.3, 0.2, 0, 0, 'bare', 2],
  ],
  Uc = 0.1,
  rl = 1;
function If(t) {
  const o = t.low,
    s = t.mid;
  let a = 0;
  const i = [];
  for (const [n, e, c, r, l, f, h, d, u, p, m] of Tf) {
    if (o && ((m === 2 && n !== 83 && n !== 72) || m === 3)) continue;
    const b = Js(
      $n(
        n,
        'summit',
        o ? (n === 41 ? 'mid' : 'low') : m === 0 ? (s ? 'mid' : 'high') : m === 1 || m === 3 ? 'mid' : 'low',
        p,
      ),
    );
    b.computeBoundingBox();
    const x = b.boundingBox,
      g = x.min.y,
      y = x.max.y,
      k = g + (y - g) * (0.7 / 1.49),
      w = h / (y - k),
      S = l / (x.max.x - x.min.x),
      A = f / (x.max.z - x.min.z),
      D = (x.max.x + x.min.x) / 2,
      I = (x.max.z + x.min.z) / 2,
      z = Ao(e, Yn - 0.03 - k * w, c, d, r, u)
        .multiply(new O0().makeScale(S, w, A))
        .multiply(new O0().makeTranslation(-D, 0, -I)),
      P = b.clone().applyMatrix4(z),
      v = P.attributes.position,
      T = P.attributes.color,
      C = [];
    for (let E = 0; E < v.count; E += 3)
      Math.max(v.getY(E), v.getY(E + 1), v.getY(E + 2)) >= Yn - 0.02 && C.push(E);
    const L = new Float32Array(C.length * 9),
      $ = new Float32Array(C.length * 9);
    C.forEach((E, N) => {
      for (let q = 0; q < 3; q++) {
        const O = v.getY(E + q),
          _ = rl * (0.8 + 0.2 * Cs(Yn, Yn + 0.3, O));
        ((L[N * 9 + q * 3] = v.getX(E + q)),
          (L[N * 9 + q * 3 + 1] = O),
          (L[N * 9 + q * 3 + 2] = v.getZ(E + q)));
        const V = T.getX(E + q),
          R = T.getY(E + q),
          F = T.getZ(E + q),
          W = 0.3 * V + 0.55 * R + 0.15 * F;
        (($[N * 9 + q * 3] = To(V, W * 1.04, Uc) * _),
          ($[N * 9 + q * 3 + 1] = To(R, W, Uc) * _),
          ($[N * 9 + q * 3 + 2] = To(F, W * 0.94, Uc) * _));
      }
    });
    const X = new Dt();
    (X.setAttribute('position', new At(L, 3)),
      X.setAttribute('color', new At($, 3)),
      X.setAttribute('uv', new At(new Float32Array(C.length * 6), 2)),
      X.computeVertexNormals(),
      (X.userData.fieldstone = !0),
      t.out.items.push({ g: X }),
      (m === 0 || m === 3) && i.push(L),
      (a += C.length));
  }
  {
    const n = Ae(),
      e = (x, g) => {
        let y = -1;
        for (const k of i)
          for (let w = 0; w < k.length; w += 9) {
            const S = k[w],
              A = k[w + 2],
              D = k[w + 3],
              I = k[w + 5],
              z = k[w + 6],
              P = k[w + 8],
              v = (I - P) * (S - z) + (z - D) * (A - P);
            if (Math.abs(v) < 1e-9) continue;
            const T = ((I - P) * (x - z) + (z - D) * (g - P)) / v,
              C = ((P - A) * (x - z) + (S - z) * (g - P)) / v,
              L = 1 - T - C;
            if (T < 0 || C < 0 || L < 0) continue;
            const $ = T * k[w + 1] + C * k[w + 4] + L * k[w + 7];
            $ > y && (y = $);
          }
        return y;
      },
      c = (x) => new so(0, x, 0).applyMatrix4(uo);
    let r = 1.2;
    for (let x = 0; x < 40; x++) {
      const g = c(r);
      if (e(g.x, g.z) < g.y) break;
      r += 0.05;
    }
    const l = c(r),
      f = new so(1, 0, 0).transformDirection(uo).setY(0).normalize(),
      h = new so(0, 0, 1).transformDirection(uo).setY(0).normalize(),
      d = (x, g, y) => {
        const k = l.x + f.x * x + h.x * g,
          w = l.z + f.z * x + h.z * g,
          S = e(k, w);
        return [k, (S > 0 ? S : l.y) + y, w];
      },
      u = o ? 4 : 8,
      p = 0.52,
      m = ct(1511695),
      M = Nt(ct(12101784), rl),
      b = ct(4864576);
    for (let x = 0; x < u; x++) {
      const g = -p + (2 * p * x) / u,
        y = -p + (2 * p * (x + 1)) / u,
        k = (w) => 0.035 + 0.075 * (1 - (w / p) ** 2);
      n.quad(d(g, -k(g), 0.012), d(y, -k(y), 0.012), d(y, k(y), 0.012), d(g, k(g), 0.012), [0, 1, 0], m);
      for (const w of [-1, 1])
        n.quad(
          d(g, w * k(g), 0.012),
          d(y, w * k(y), 0.012),
          d(y, w * (k(y) + 0.06), 0.006),
          d(g, w * (k(g) + 0.06), 0.006),
          [0, 1, 0],
          [b, b, M, M],
        );
    }
    (t.out.items.push({ g: n.geo() }), (a += n.n));
  }
  t.tris.rock = a;
}
const Ue = 0.9,
  fa = 5.44,
  Qe = 5.64;
function Cf(t) {
  const o = t.out.items;
  let s = 0;
  const a = (r) => 0.9 + 0.1 * Cs(Yn, 3.2, r);
  {
    const r = Ae(),
      l = t.low ? [Ue, 1.9, 2.55, 3.8, fa] : [Ue, 1.9, 2.55, 3.45, 3.8, 4.15, fa],
      f = (w) => To(0.31, 0.405, (w - Ue) / (fa - Ue)),
      h = (w) => To(0.07, 0.092, (w - Ue) / (fa - Ue)),
      d = 0.06,
      u = 0.026,
      p = 0.008,
      m = 0.03,
      M = (w, S) => {
        const A = f(w),
          D = h(w);
        return D - (Math.min(Math.abs(S), A - d) / (A - d)) * (D - u);
      },
      b = (w, S) => {
        const A = f(w);
        return [
          [-A, p],
          [-(A - d), u],
          [-m, M(w, m)],
          [0, h(w)],
          [m, M(w, m)],
          [A - d, u],
          [A, p],
        ].map(([D, I]) => [D, w, S * I]);
      },
      x = {
        hi: ct(R0.steelHi),
        lit: ct(R0.steelLit),
        dark: ct(R0.steelDark),
        edge: ct(R0.steelEdge),
        inl: ct(R0.inlay),
        back: ct(R0.steelBack),
        grime: ct(R0.grime),
      },
      g = [x.hi, x.lit, x.inl, Nt(x.inl, 0.85), x.dark, x.edge],
      y = (w, S, A) => {
        const D = 1 + (A <= 1 ? 0.16 : A >= 4 ? 0.08 : 0) * Math.exp(-(((S - 3.8) / 0.12) ** 2)),
          I = 0.96 + 0.06 * Cs(2.6, 5.2, S),
          z = Cs(1.75, 2.6, S);
        return Rc(Nt(x.grime, 0.85), Nt(w, D * I), 0.35 + 0.65 * z);
      };
    for (let w = 0; w < l.length - 1; w++) {
      const S = l[w],
        A = l[w + 1];
      for (const D of [1, -1]) {
        const I = b(S, D),
          z = b(A, D);
        for (let P = 0; P < 6; P++) {
          const v = D > 0 ? y(g[P], S, P) : y(P === 0 || P === 5 ? x.edge : x.back, S, 9),
            T = D > 0 ? y(g[P], A, P) : y(P === 0 || P === 5 ? x.edge : x.back, A, 9),
            C = (I[P][0] + I[P + 1][0]) / 2;
          r.quad(I[P], I[P + 1], z[P + 1], z[P], [C * 0.5, 0, D], [v, v, T, T]);
        }
      }
      for (const D of [0, 6]) {
        const I = b(S, 1)[D],
          z = b(A, 1)[D],
          P = b(S, -1)[D],
          v = b(A, -1)[D],
          T = y(x.edge, S, 9),
          C = y(x.edge, A, 9);
        r.quad(P, I, z, v, [D ? 1 : -1, 0, 0], [T, T, C, C]);
      }
    }
    if (!t.low) {
      const w = ct(R0.star),
        S = Nt(w, 0.8);
      for (let A = 0; A < 7; A++) {
        const D = 2.95 + A * 0.36,
          I = h(D) + 0.006,
          z = 0.075,
          P = 0.042,
          v = (O) => M(D, O) + 0.006,
          T = [0, D + z, v(0)],
          C = [0, D - z, v(0)],
          L = [-P, D, v(P)],
          $ = [P, D, v(P)],
          X = [0, D + P * 0.45, I],
          E = [0, D - P * 0.45, I],
          N = [-P * 0.4, D, v(P * 0.4)],
          q = [P * 0.4, D, v(P * 0.4)];
        (r.quad(L, E, $, X, [0, 0, 1], [w, S, S, w]), r.quad(C, q, T, N, [0, 0, 1], [S, S, w, w]));
      }
    }
    const k = r.geo(uo);
    (Df(k, a), o.push({ g: k }), (s += r.n));
  }
  {
    const r = [
        [0, -0.34],
        [0.16, -0.22],
        [0.38, -0.12],
        [0.58, -0.12],
        [0.72, -0.2],
        [0.8, -0.32],
        [0.9, -0.31],
        [0.96, -0.18],
        [0.92, -0.03],
        [0.8, 0.06],
        [0.6, 0.09],
        [0.4, 0.13],
        [0.22, 0.2],
        [0.08, 0.24],
        [0, 0.25],
      ],
      l = [
        ...r.map(([p, m]) => new Os(p, m)),
        ...r
          .slice(1, -1)
          .reverse()
          .map(([p, m]) => new Os(-p, m)),
      ],
      f = new Bi(l.reverse()),
      h = 0.15,
      d = new ji(f, {
        depth: h,
        bevelEnabled: !0,
        bevelThickness: 0.045,
        bevelSize: 0.035,
        bevelSegments: 1,
        curveSegments: 1,
        steps: 1,
      }),
      u = (p, m, M, b, x, g) => {
        const y = Math.abs(g) > 0.9;
        let k = y
          ? ct(R0.bronze)
          : x > 0.35
            ? ct(R0.bronzeHi)
            : x < -0.35
              ? ct(R0.bronzeLo)
              : Nt(ct(R0.bronze), 0.85);
        return (
          y && (k = Rc(k, ct(R0.bronzeHi), 0.35 * Cs(-0.1, 0.2, m - Qe) * (1 - Math.abs(p) / 1.1))),
          !y && x < -0.2 && Math.abs(p) > 0.5 && (k = Rc(k, ct(R0.verd), 0.35)),
          g < -0.5 && (k = Nt(k, 0.8)),
          k
        );
      };
    if (
      (Ro(o, d, Ao(0, Qe, -h / 2, 0, 0, 0, 1.16, 1.2, 1), u, { face: !0, post: uo }),
      (s += (d.index ? d.index.count : d.attributes.position.count) / 3),
      !t.low)
    ) {
      const p = new xe(1, 0);
      Ro(
        o,
        p,
        Ao(0, Qe - 0.05, h / 2 + 0.045, 0, 0, 0, 0.11, 0.14, 0.055),
        (M, b, x, g, y) => (y > 0.2 ? ct(R0.garnetHi) : ct(R0.garnet)),
        { face: !0, post: uo },
      );
      const m = new Va(0.12, 0.022, 3, 8);
      (Ro(
        o,
        m,
        Ao(0, Qe - 0.05, h / 2 + 0.045, 0, 0, 0, 1, 1.2, 1),
        (M, b, x, g, y) => ct(y > 0.2 ? R0.bronzeHi : R0.bronze),
        { face: !0, post: uo },
      ),
        (s += 56));
    }
  }
  const i = t.low ? 6 : 8,
    n = (r, l, f, h, d) => ct(d > 0.35 ? R0.bronzeHi : d < -0.35 ? R0.bronzeLo : R0.bronze),
    e = Qe + 0.27,
    c = 7.18;
  {
    const r = qa(
      [
        [0.17, 0],
        [0.215, 0.03],
        [0.205, 0.1],
        [0.165, 0.14],
      ],
      i,
    );
    Ro(o, r, Ao(0, Qe + 0.17, 0, 0, ve / 2, 0, 1.12, 1, 0.9), n, { face: !0, post: uo });
    const l = qa(
      [
        [0.16, 0],
        [0.19, 0.03],
        [0.19, 0.1],
        [0.16, 0.13],
      ],
      i,
    );
    (Ro(o, l, Ao(0, c - 0.02, 0, 0, ve / 2, 0, 1.12, 1, 0.9), n, { face: !0, post: uo }), (s += 6 * i * 2));
  }
  {
    const r = Ae(),
      l = 6,
      f = t.low ? 6 : t.mid ? 10 : 12,
      h = ct(R0.cord),
      d = ct(R0.cordGap),
      u = (M) => {
        const b = M / f;
        return 0.15 + 0.018 * Math.sin(Math.PI * b);
      },
      p = (M, b) => {
        const x = ((b + (M % 2) * 0.5) / l) * Math.PI * 2,
          g = u(M);
        return [Math.sin(x) * g * 1.14, e + ((c - e) * M) / f, Math.cos(x) * g * 0.92];
      };
    for (let M = 0; M < f; M++)
      for (let b = 0; b < l; b++) {
        const x = M % 2,
          g = p(M, b),
          y = p(M, b + 1),
          k = p(M + 1, b + (x ? 1 : 0)),
          w = M % 2 === 0 ? h : d,
          S = (M + 1) % 2 === 0 ? h : d,
          A = [(g[0] + y[0]) / 2, 0, (g[2] + y[2]) / 2];
        r.triOut(g, y, k, A, w);
        const D = p(M + 1, b + 1 + (x ? 1 : 0)),
          I = [(k[0] + D[0]) / 2, 0, (k[2] + D[2]) / 2];
        r.triOut(k, D, y, I, S);
      }
    const m = r.geo(uo);
    (o.push({ g: m }), (s += r.n));
  }
  {
    const r = qa(
      [
        [0.16, 0],
        [0.235, 0.05],
        [0.272, 0.14],
        [0.255, 0.22],
        [0.17, 0.29],
        [0.07, 0.325],
        [0, 0.33],
      ],
      i,
    );
    (Ro(
      o,
      r,
      Ao(0, c + 0.1, 0, 0, ve / 2, 0, 1.08, 1, 0.72),
      (f, h, d, u, p) => ct(p > 0.55 ? R0.bronzeHi : p < -0.3 ? R0.bronzeLo : R0.bronze),
      { face: !0, post: uo },
    ),
      (s += 6 * i * 2));
    const l = new Va(0.1, 0.03, 4, t.low ? 6 : 10);
    (Ro(o, l, Ao(0, c + 0.1 + 0.33 + 0.085, 0), n, { face: !0, post: uo }), (s += 4 * (t.low ? 6 : 10) * 2));
  }
  {
    const r = Ae(),
      l = new so(0, c + 0.1 + 0.33 + 0.02, 0).applyMatrix4(uo),
      f = new so(-1, 0, 0).transformDirection(uo);
    ((f.y = 0), f.normalize());
    const h = new so(0, 0, 1).transformDirection(uo);
    ((h.y = 0), h.normalize());
    const d = f.clone().multiplyScalar(0.85).add(h.clone().multiplyScalar(0.35)).normalize(),
      u = (v, T, C, L = 0) =>
        v
          .clone()
          .addScaledVector(d, T)
          .add(new so(0, C, 0))
          .addScaledVector(h, L),
      p = u(l, 0.2, -0.55, 0.12),
      m = [l, u(l, 0.03, -0.22, 0.08), p],
      M = ct(R0.silk),
      b = ct(R0.silkDark),
      x = ct(R0.knot),
      g = (v, T, C, L) => {
        const $ = v.map((X, E) => {
          const N = v[Math.min(E + 1, v.length - 1)]
              .clone()
              .sub(v[Math.max(E - 1, 0)])
              .normalize(),
            q = new so().crossVectors(N, h).normalize(),
            O = new so().crossVectors(q, N).normalize();
          return Array.from({ length: C }, (_, V) => {
            const R = (V / C) * Math.PI * 2;
            return X.clone()
              .addScaledVector(q, Math.cos(R) * T[E])
              .addScaledVector(O, Math.sin(R) * T[E] * 0.8);
          });
        });
        for (let X = 0; X < v.length - 1; X++)
          for (let E = 0; E < C; E++) {
            const N = $[X][E],
              q = $[X][(E + 1) % C],
              O = $[X + 1][(E + 1) % C],
              _ = $[X + 1][E],
              V = v[X].clone()
                .add(v[X + 1])
                .multiplyScalar(0.5),
              R = N.clone().add(O).multiplyScalar(0.5).sub(V),
              F = L(X, E),
              W = L(X + 1, E);
            r.quad(N.toArray(), q.toArray(), O.toArray(), _.toArray(), R.toArray(), [F, F, W, W]);
          }
      },
      y = t.low ? 4 : 5;
    g(m, [0.022, 0.022, 0.022], 4, (v, T) => (T === 0 || T === 3 ? M : b));
    {
      const v = new so().crossVectors(new so(0, 1, 0), h).normalize(),
        T = p.clone().add(new so(0, -0.12, 0)),
        C = [
          [0, 0.14],
          [0.13, 0],
          [0, -0.14],
          [-0.13, 0],
        ].map(([X, E]) =>
          T.clone()
            .addScaledVector(v, X)
            .add(new so(0, E, 0)),
        ),
        L = T.clone().addScaledVector(h, 0.05),
        $ = T.clone().addScaledVector(h, -0.05);
      for (let X = 0; X < 4; X++) {
        const E = C[X],
          N = C[(X + 1) % 4],
          q = E.clone().add(N).multiplyScalar(0.5).sub(T),
          O = X === 0 || X === 3;
        (r.triOut(
          L.toArray(),
          E.toArray(),
          N.toArray(),
          q.clone().addScaledVector(h, 1).toArray(),
          O ? Nt(x, 1.12) : x,
        ),
          r.triOut($.toArray(), E.toArray(), N.toArray(), q.clone().addScaledVector(h, -1).toArray(), b));
      }
    }
    const k = p.clone().add(new so(0, -0.28, 0)),
      w = t.low ? 3 : 5,
      S = [],
      A = [];
    for (let v = 0; v <= w; v++) {
      const T = v / w;
      (S.push(u(k, 0.42 * T * T + 0.04 * T, -0.95 * T + 0.08 * T * T, 0.1 * T)),
        A.push(0.035 + 0.07 * Math.sqrt(T)));
    }
    (g([k.clone().add(new so(0, 0.07, 0)), k.clone().add(new so(0, -0.02, 0))], [0.05, 0.055], y, (v) =>
      ct(v ? R0.bronze : R0.bronzeHi),
    ),
      g(S, A, y, (v, T) => Nt(T < 2 ? M : b, 0.92 + 0.12 * (v / w))));
    const D = S[w],
      I = S[w - 1],
      z = D.clone().sub(I).normalize(),
      P = new so().crossVectors(z, h).normalize();
    if (!t.low)
      for (let v = 0; v < 4; v++) {
        const T = (v - 1.5) * 0.06,
          C = D.clone().addScaledVector(P, T - 0.03),
          L = D.clone().addScaledVector(P, T + 0.03),
          $ = D.clone()
            .addScaledVector(z, 0.16 + 0.05 * (v % 2))
            .addScaledVector(P, T * 1.6)
            .addScaledVector(d, 0.04 * v);
        r.triOut(C.toArray(), L.toArray(), $.toArray(), h.toArray(), M, M, Nt(M, 1.1));
      }
    (o.push({ g: r.geo() }), (s += r.n));
  }
  t.tris.sword = s;
}
function Df(t, o) {
  const s = t.attributes.position,
    a = t.attributes.color;
  for (let i = 0; i < s.count; i++) {
    const n = o(s.getY(i));
    a.setXYZ(i, a.getX(i) * n, a.getY(i) * n, a.getZ(i) * n);
  }
}
function $f(t) {
  const o = t.out.items,
    s = 1.3,
    a = 1.3,
    i = Yn,
    n = t.low ? 8 : 10;
  let e = 0;
  const c = (l, f, h, d, u) => ct(u > 0.6 ? R0.censerHi : u < -0.4 ? Nt(ct(R0.censer), 0.7) : R0.censer),
    r = qa(
      [
        [0, 0],
        [0.15, 0],
        [0.23, 0.05],
        [0.26, 0.14],
        [0.245, 0.2],
        [0.275, 0.215],
        [0.27, 0.235],
        [0.215, 0.215],
        [0, 0.205],
      ],
      n,
    );
  (Ro(
    o,
    r,
    Ao(s, i + 0.1, a, 0, Math.PI / 4, 0),
    (l, f, h, d, u) =>
      f > i + 0.1 + 0.2 && u > 0.8 && Math.hypot(l - s, h - a) < 0.2 ? ct(R0.ash) : c(l, f, h, d, u),
    { face: !0 },
  ),
    (e += 8 * n * 2));
  for (let l = 0; l < 3; l++) {
    const f = Math.PI / 4 + (l / 3) * Math.PI * 2 + Math.PI / 3;
    (Ro(
      o,
      new st(0.035, 0.025, 1, 5, 1, !0),
      Ao(s + Math.cos(f) * 0.16, i + 0.07, a + Math.sin(f) * 0.16, 0, 0, 0, 1, 0.14, 1),
      R0.censer,
    ),
      (e += 10));
  }
  for (const l of [-1, 1]) {
    const f = -Math.PI / 4,
      h = Math.cos(f) * l,
      d = Math.sin(f) * l;
    (Ro(o, Hc, Ao(s + h * 0.25, i + 0.39, a + d * 0.25, 0, -f, 0, 0.03, 0.13, 0.1), c, { face: !0 }),
      (e += 12));
  }
  if (!t.low)
    for (const [l, f, h, d] of [
      [-0.05, 0.02, 0.36, 0.06],
      [0.04, -0.03, 0.32, -0.05],
      [0, 0.06, 0.28, 0.1],
    ]) {
      const u = s + l,
        p = a + f,
        m = i + 0.3,
        M = Ao(u, m + h / 2, p, d, 0, -d * 0.5);
      (Ro(o, Hc, M.clone().multiply(new O0().makeScale(0.014, h, 0.014)), R0.stick),
        Ro(o, Hc, M.clone().multiply(Ao(0, h / 2 + 0.012, 0, 0, 0, 0, 0.022, 0.03, 0.022)), R0.ember),
        (e += 24));
    }
  t.tris.censer = e;
}
function Lf(t, o) {
  const s = (t && t.art) || null,
    a = (t && t.tier) || 'high',
    i = { art: s, low: a === 'low', mid: a === 'mid', out: { items: [], stone: [], paving: [] }, tris: {} };
  return (
    zf(i),
    Af(i),
    If(i),
    o ? o(uo, a) : Cf(i),
    $f(i),
    Object.defineProperty(i.out, 'parts', { value: i.tris, enumerable: !1 }),
    i.out
  );
}
const kn = Co,
  W1 = new kn(0, 1, 0),
  sn = Math.PI * 2,
  oc = [Math.SQRT1_2, Math.SQRT1_2],
  H0 = {
    stone: 11710116,
    stoneDark: 9604741,
    stoneLight: 12894131,
    stoneDeep: 7762538,
    moss: 6711631,
    lac: 10695722,
    gold: 13934652,
    bronze: 5195572,
    bronzeDark: 3090976,
    bronzeIn: 2367257,
    verd: 6263938,
    gilt: 12751943,
    ash: 11709602,
    stick: 9057572,
    ember: 16747580,
    snow: 15791352,
  },
  ha = { stone: [132, 116, 124], paving: [97, 92, 105] },
  oi = {};
for (const t in ha) oi[t] = new X0().setRGB(ha[t][0] / 255, ha[t][1] / 255, ha[t][2] / 255, Qs);
const Xf = [
    [181, 346.5, 83.5, 167.5],
    [346.5, 510, 83.5, 167.5],
    [107, 277, 167.5, 253.5],
    [277, 441.5, 167.5, 253.5],
    [180.5, 363.5, 253.5, 338.5],
    [92, 265, 338.5, 422.5],
    [265, 448.5, 338.5, 422.5],
    [169.5, 339.5, 422.5, 508],
  ],
  rs = Xf.map(([t, o, s, a]) => [t / 512, 1 - a / 512, o / 512, 1 - s / 512]),
  nc = { vB: 1 - 167.5 / 512, vT: 1 - 83.5 / 512 },
  ec = nc.vT - nc.vB,
  Qc = 1.62,
  Ef = (t) => (t < 0 ? 0 : t > 1 ? 1 : t),
  yo = (t, o, s) => {
    const a = Ef((s - t) / (o - t));
    return a * a * (3 - 2 * a);
  },
  Jc = new Map(),
  io = (t) => (t && t.isColor ? t : (Jc.has(t) || Jc.set(t, new X0(t)), Jc.get(t))),
  qf = (t, o) => {
    const s = Math.sin(t * 12.9898 + o * 78.233) * 43758.5453;
    return s - Math.floor(s);
  },
  Je = Math.PI / 8;
function Sc(t, o, s, a = 0, i = 1) {
  const n = (t && t.art) || null,
    e = (t && t.tier) || 'high',
    c = Math.cos(a),
    r = Math.sin(a);
  return {
    art: n,
    tier: e,
    low: e === 'low',
    mid: e === 'mid',
    s: i,
    cx: o,
    cz: s,
    yaw: a,
    seen: (l, f) => (c * l + r * f) * oc[0] + (-r * l + c * f) * oc[1] > -0.25,
    base: new O0()
      .makeRotationY(a)
      .scale(new kn(i, i, i))
      .setPosition(o, 0, s),
    out: { items: [], stone: [], paving: [] },
    shade: () => 1,
    seed: Math.floor(qf(o, s) * 997),
  };
}
function yt(t, o, s, a, i = {}) {
  const n = o.index ? o.toNonIndexed() : o.clone();
  (n.applyMatrix4(s ? new O0().multiplyMatrices(t.base, s) : t.base),
    (i.flat || !n.attributes.normal) && (n.deleteAttribute('normal'), n.computeVertexNormals()),
    n.attributes.uv || n.setAttribute('uv', new At(new Float32Array(n.attributes.position.count * 2), 2)));
  const e = i.sheet && t.art && t.art[i.sheet] ? i.sheet : null,
    c = typeof a == 'function' ? null : io(a),
    r = n.attributes.position,
    l = n.attributes.normal,
    f = n.attributes.ao,
    h = r.count,
    d = new Float32Array(h * 3),
    u = new X0(),
    p = i.k ?? 1,
    m = e ? oi[e] : null;
  for (let M = 0; M < h; M++) {
    const b = r.getY(M) / t.s,
      x = l.getY(M);
    c ? u.copy(c) : a((r.getX(M) - t.cx) / t.s, b, (r.getZ(M) - t.cz) / t.s, l.getX(M), x, l.getZ(M), u);
    let g = p * (i.noShade ? 1 : t.shade(b, x));
    (f && (g *= f.getX(M)),
      m && ((u.r *= Qc / m.r), (u.g *= Qc / m.g), (u.b *= Qc / m.b)),
      (d[M * 3] = u.r * g),
      (d[M * 3 + 1] = u.g * g),
      (d[M * 3 + 2] = u.b * g));
  }
  (f && n.deleteAttribute('ao'),
    n.setAttribute('color', new At(d, 3)),
    (e ? t.out[e] : t.out.items).push({ g: n }));
}
const Go = (t, o, s, a = 0, i = 0, n = 0, e = 1, c = e, r = e) =>
  new O0().compose(new kn(t, o, s), new Ft().setFromEuler(new Rn(a, i, n, 'YXZ')), new kn(e, c, r));
function Nf(t, o, s, a) {
  const i = new kn(o[0] - t[0], o[1] - t[1], o[2] - t[2]),
    n = i.length();
  i.divideScalar(n || 1);
  const e = new kn().crossVectors(i, W1);
  (e.lengthSq() < 1e-8 && e.set(1, 0, 0), e.normalize());
  const c = new kn().crossVectors(e, i).normalize(),
    r = new O0().makeBasis(e.multiplyScalar(s), i.multiplyScalar(n), c.multiplyScalar(a));
  return (r.setPosition((t[0] + o[0]) / 2, (t[1] + o[1]) / 2, (t[2] + o[2]) / 2), r);
}
const ni = (t) => {
    const o = new Do(1, 1, 1),
      s = Array.from(o.index.array);
    return (s.splice(t * 6, 6), o.setIndex(s), o);
  },
  ei = ni(3),
  Gf = ni(5),
  Yf = new Pe(1, 1),
  Na = (t, o, s, a, i, n, e) => yt(t, Gf, Nf(o, s, a, i), n, e),
  ne = (t, o, s, a, i, n, e, c, r, l = 0) => yt(t, ei, Go(i, n, e, 0, l, 0, o, s, a), c, r);
function ls(t, o, s, a = 'block', i = 0) {
  const n = new Do(t, o, s),
    e = n.attributes.uv,
    c = [
      [s, o],
      [s, o],
      [t, s],
      [t, s],
      [t, o],
      [t, o],
    ];
  for (let l = 0; l < 6; l++) {
    const [f, h] = c[l],
      d = rs[(i + l * 3) % rs.length];
    for (let u = 0; u < 4; u++) {
      const p = l * 4 + u,
        m = e.getX(p),
        M = e.getY(p);
      if (a === 'block')
        h > f * 1.15
          ? e.setXY(p, d[0] + M * (d[2] - d[0]), d[1] + (1 - m) * (d[3] - d[1]))
          : e.setXY(p, d[0] + m * (d[2] - d[0]), d[1] + M * (d[3] - d[1]));
      else {
        const b = a.course;
        if (l === 2 || l === 3) e.setXY(p, (m * f) / b + i * 0.13, (M * h) / b);
        else {
          const x = h / ec;
          e.setXY(p, (m * f) / x + i * 0.29 + l * 0.31, nc.vB + M * ec);
        }
      }
    }
  }
  const r = Array.from(n.index.array);
  return (r.splice(18, 6), n.setIndex(r), n);
}
function oo(t, o, s = {}) {
  const a = s.phase ?? 0,
    i = t.length,
    n = o + 1,
    e = [];
  for (let m = 0; m < i; m++) {
    const M = [];
    for (let b = 0; b <= o; b++) {
      const x = a + (b / o) * sn;
      let g = t[m][0],
        y = t[m][1],
        k = 1;
      if (s.mod && t[m][0] > 0) {
        const w = s.mod(m, b % o, x, g, y);
        w && ((g *= w.r ?? 1), (y += w.y ?? 0), (k = w.k ?? 1));
      }
      M.push({ p: [g * Math.sin(x), y, g * Math.cos(x)], uv: s.uv ? s.uv(m, b, x, g, y) : [0, 0], k });
    }
    e.push(M);
  }
  const c = [],
    r = [],
    l = [],
    f = [],
    h = s.hard ? Array.from({ length: i - 1 }, (m, M) => [M, M + 1]) : [[0, i - 1]];
  for (const [m, M] of h) {
    const b = c.length / 3,
      x = [];
    for (let g = m; g <= M; g++)
      for (let y = 0; y <= o; y++) {
        const k = e[g][y];
        (c.push(...k.p), r.push(...k.uv), l.push(k.k));
      }
    for (let g = 0; g < M - m; g++) {
      const y = t[m + g][0] === 0,
        k = t[m + g + 1][0] === 0;
      for (let w = 0; w < o; w++) {
        const S = b + g * n + w,
          A = S + 1,
          D = S + n,
          I = D + 1;
        !y && !k ? x.push(S, A, D, A, I, D) : y && !k ? x.push(A, I, D) : !y && k && x.push(S, A, D);
      }
    }
    f.push({ base: b, rows: M - m + 1, idx: x });
  }
  const d = new Dt();
  (d.setAttribute('position', new J0(c, 3)),
    d.setAttribute('uv', new J0(r, 2)),
    d.setAttribute('ao', new J0(l, 1)),
    d.setIndex(f.flatMap((m) => m.idx)),
    d.computeVertexNormals());
  const u = d.attributes.normal;
  for (const m of f)
    for (let M = 0; M < m.rows; M++) {
      const b = m.base + M * n,
        x = b + o,
        g = u.getX(b) + u.getX(x),
        y = u.getY(b) + u.getY(x),
        k = u.getZ(b) + u.getZ(x),
        w = Math.hypot(g, y, k) || 1;
      (u.setXYZ(b, g / w, y / w, k / w), u.setXYZ(x, g / w, y / w, k / w));
    }
  let p = d.toNonIndexed();
  if ((s.flat && (p.deleteAttribute('normal'), p.computeVertexNormals()), s.capTop && t[i - 1][0] > 0)) {
    const m = e[i - 1],
      M = [],
      b = [],
      x = [],
      g = s.capUV || 0;
    for (let k = 1; k < o - 1; k++)
      for (const w of [m[0], m[k + 1], m[k]])
        (M.push(...w.p), b.push(g ? w.p[0] / g : 0, g ? w.p[2] / g : 0), x.push(1));
    const y = new Dt();
    (y.setAttribute('position', new J0(M, 3)),
      y.setAttribute('uv', new J0(b, 2)),
      y.setAttribute('ao', new J0(x, 1)),
      y.computeVertexNormals(),
      y.attributes.normal.getY(0) < 0 && us(y),
      (p = _f([p, y])));
  }
  return p;
}
function us(t) {
  for (const o of Object.values(t.attributes))
    for (let s = 0; s < o.count; s += 3)
      for (let a = 0; a < o.itemSize; a++) {
        const i = (s + 1) * o.itemSize + a,
          n = (s + 2) * o.itemSize + a,
          e = o.array[i];
        ((o.array[i] = o.array[n]), (o.array[n] = e));
      }
  t.computeVertexNormals();
}
function _f(t) {
  const o = new Dt();
  for (const s of Object.keys(t[0].attributes)) {
    const a = t[0].attributes[s].itemSize,
      i = new Float32Array(t.reduce((e, c) => e + c.attributes[s].array.length, 0));
    let n = 0;
    for (const e of t) (i.set(e.attributes[s].array, n), (n += e.attributes[s].array.length));
    o.setAttribute(s, new At(i, a));
  }
  return o;
}
function ds(t) {
  const o = [];
  for (const a of t) for (const i of a) o.push(...i);
  const s = new Dt();
  return (s.setAttribute('position', new J0(o, 3)), s.computeVertexNormals(), s);
}
function Zf(t) {
  const o = t.attributes.position,
    s = t.attributes.normal,
    a = new Map(),
    i = (n) => `${Math.round(o.getX(n) * 1e4)}|${Math.round(o.getY(n) * 1e4)}|${Math.round(o.getZ(n) * 1e4)}`;
  for (let n = 0; n < o.count; n++) {
    const e = i(n),
      c = a.get(e) || [0, 0, 0];
    ((c[0] += s.getX(n)), (c[1] += s.getY(n)), (c[2] += s.getZ(n)), a.set(e, c));
  }
  for (let n = 0; n < o.count; n++) {
    const e = a.get(i(n)),
      c = Math.hypot(e[0], e[1], e[2]) || 1;
    s.setXYZ(n, e[0] / c, e[1] / c, e[2] / c);
  }
  return t;
}
function Of(t, o, s, a = {}) {
  const i = [],
    n = [],
    e = s + 1,
    c = a.phase ?? 0;
  t.forEach((f, h) => {
    for (let d = 0; d <= s; d++) {
      const u = c + (d / s) * sn;
      let p = o[h];
      (a.mod && (p *= a.mod(h, d % s, u) ?? 1), i.push(f[0] + p * Math.sin(u), f[1], f[2] + p * Math.cos(u)));
    }
  });
  for (let f = 0; f < t.length - 1; f++)
    for (let h = 0; h < s; h++) {
      const d = f * e + h,
        u = d + 1,
        p = d + e,
        m = p + 1;
      n.push(d, p, u, u, p, m);
    }
  const r = new Dt();
  (r.setAttribute('position', new J0(i, 3)), r.setIndex(n), r.computeVertexNormals());
  const l = r.attributes.normal;
  for (let f = 0; f < t.length; f++) {
    const h = f * e,
      d = h + s,
      u = l.getX(h) + l.getX(d),
      p = l.getY(h) + l.getY(d),
      m = l.getZ(h) + l.getZ(d),
      M = Math.hypot(u, p, m) || 1;
    (l.setXYZ(h, u / M, p / M, m / M), l.setXYZ(d, u / M, p / M, m / M));
  }
  return r.toNonIndexed();
}
const Kc = new Map();
function xs(t, o, s = 4) {
  const a = `${t}|${o}|${s}`;
  if (!Kc.has(a)) {
    const i = new vt(t, o, s, 1, !0);
    (i.translate(0, o / 2, 0), Kc.set(a, i.toNonIndexed()));
  }
  return Kc.get(a);
}
function Fs(t, o, s, a, i, n, e = [1, 1, 1], c = 0) {
  const r = new Ft().setFromUnitVectors(W1, new kn(a, i, n).normalize());
  return (
    c && r.multiply(new Ft().setFromAxisAngle(W1, c)),
    new O0().compose(new kn(t, o, s), r, new kn(...e))
  );
}
const sc = (t, o = 0.5, s = 0.22) => {
    const a = io(t),
      i = io(H0.moss);
    return (n, e, c, r, l, f, h) => {
      h.copy(a).lerp(i, s * (1 - yo(0, o, e)));
    };
  },
  Wf = (t, o, s, a) => {
    const i = io(t),
      n = io(o);
    return (e, c, r, l, f, h, d) => {
      d.copy(i).lerp(n, yo(s, a, c));
    };
  };
function Ff(t, o, s, a, i = 1) {
  const n = [],
    e = [],
    c = (l, f, h) => {
      const d = s + (h / o) * sn;
      return [l * Math.sin(d), f, l * Math.cos(d)];
    };
  for (let l = 0; l < t.length - 1; l++)
    for (let f = 0; f < o; f++) {
      const [h, d] = t[l],
        [u, p] = t[l + 1],
        m = c(h, d, f),
        M = c(h, d, f + 1),
        b = c(u, p, f + 1),
        x = c(u, p, f),
        g =
          i > 1
            ? [
                181 / 512 + ((a + f) % 2) * (164.5 / 512),
                rs[0][1],
                181 / 512 + (((a + f) % 2) + i) * (164.5 / 512),
                rs[0][3],
              ]
            : rs[(a + l * 3 + f * 5) % rs.length],
        y = 9 / 512,
        k = (w, S) => [g[0] + S * (g[2] - g[0]), g[1] + y + (1 - w) * (g[3] - g[1] - 2 * y)];
      (n.push([m, M, x], [M, b, x]), e.push([k(0, 0), k(1, 0), k(0, 1)], [k(1, 0), k(1, 1), k(0, 1)]));
    }
  const r = ds(n);
  return (r.setAttribute('uv', new J0(e.flat(2), 2)), r);
}
function Vf(t, o, s, a, i, n) {
  const e = Sc(t, o, s, Math.PI / 2 - a),
    c = e.low,
    r = e.mid;
  e.shade = (I, z) => {
    if (z < -0.6) return 0.66;
    const P = 0.8 + 0.2 * yo(0, 1.1, I);
    return z > 0.6 ? 1.04 * (0.9 + 0.1 * P) : P * (1 + 0.32 * Math.min(0, z));
  };
  const l = (I, z, P, v, T) => {
    const C = (P - z) / ec,
      L = 2 * I * Math.sin(Je);
    yt(
      e,
      oo(
        [
          [I, z],
          [I, P],
        ],
        8,
        {
          phase: Je,
          flat: !0,
          capTop: !0,
          capUV: C,
          uv: ($, X, E, N, q) => [(X * L) / C + T, nc.vB + ((q - z) / (P - z)) * ec],
        },
      ),
      null,
      sc(v, 0.4),
      { sheet: 'stone' },
    );
  };
  (l(0.8, 0, 0.3, H0.stoneDark, (e.seed % 7) * 0.11),
    l(0.66, 0.3, 0.5, H0.stone, (e.seed % 5) * 0.17 + 0.4),
    c
      ? yt(
          e,
          oo(
            [
              [0.56, 0.5],
              [0.42, 0.78],
            ],
            8,
            { phase: Je, flat: !0 },
          ),
          null,
          H0.stoneLight,
        )
      : yt(
          e,
          oo(
            [
              [0.56, 0.5],
              [0.6, 0.6],
              [0.42, 0.78],
            ],
            r ? 8 : 16,
            { mod: (I, z) => (I === 1 ? (z % 2 ? { r: 0.9, y: 0.03, k: 0.78 } : { r: 1, y: -0.01 }) : null) },
          ),
          null,
          H0.stoneLight,
        ));
  const f = c
      ? [
          [0.42, 0.78],
          [0.38, 3.3],
        ]
      : [
          [0.42, 0.78],
          [0.44, 1.62],
          [0.415, 2.46],
          [0.38, 3.3],
        ],
    h = (I) => {
      for (let z = 0; z < f.length - 1; z++)
        if (I <= f[z + 1][1])
          return f[z][0] + ((f[z + 1][0] - f[z][0]) * (I - f[z][1])) / (f[z + 1][1] - f[z][1]);
      return f[f.length - 1][0];
    };
  if ((yt(e, Ff(f, 8, Je, e.seed, c ? 3 : 1), null, sc(H0.stone, 1.2, 0.16), { sheet: 'stone' }), !c && !r))
    for (let I = 0; I < 8; I++) {
      const z = (I * sn) / 8,
        P = Math.sin(z),
        v = Math.cos(z);
      if (!e.seen(P, v)) continue;
      const T = Math.cos(z),
        C = -Math.sin(z),
        L = (_, V, R) => {
          const F = h(V) * Math.cos(Je) + 0.006 + R;
          return [P * F + T * _, V, v * F + C * _];
        },
        $ = 3.3,
        X = [
          [-0.15, $],
          [-0.12, 3.13],
          [0, 2.92],
          [0.12, 3.13],
          [0.15, $],
        ],
        E = L(0, 3.16, 0.022),
        N = X.map(([_, V]) => L(_, V, 0.022 * yo($, 2.9, V))),
        q = [];
      for (let _ = 0; _ < N.length - 1; _++) q.push([E, N[_ + 1], N[_]]);
      for (let _ = 0; _ < N.length - 1; _++) {
        const V = N[_],
          R = N[_ + 1],
          F = L(X[_][0], X[_][1], 0),
          W = L(X[_ + 1][0], X[_ + 1][1], 0);
        q.push([V, R, W], [V, W, F]);
      }
      const O = ds(q);
      (O.attributes.normal.getX(0) * P + O.attributes.normal.getZ(0) * v < 0 && us(O),
        yt(e, O, null, H0.stoneDeep, { k: 0.95, flat: !0 }));
    }
  const d = c || r ? 8 : 10;
  if (
    (yt(
      e,
      oo(
        [
          [0.4, 3.3],
          [0.4, 3.86],
        ],
        d,
      ),
      null,
      H0.lac,
    ),
    yt(
      e,
      oo(
        [
          [0.425, 3.28],
          [0.425, 3.36],
        ],
        d,
      ),
      null,
      H0.gold,
      { noShade: !0 },
    ),
    c ||
      yt(
        e,
        oo(
          [
            [0.425, 3.78],
            [0.425, 3.86],
          ],
          d,
        ),
        null,
        H0.gold,
        { noShade: !0 },
      ),
    !c && !r)
  )
    for (let I = 0; I < 8; I++) {
      const z = ((I + 0.5) * sn) / 8,
        P = Math.sin(z),
        v = Math.cos(z);
      e.seen(P, v) &&
        yt(e, xs(0.045, 0.04), Fs(P * 0.395, 3.57, v * 0.395, P, 0, v), H0.gold, { noShade: !0, flat: !0 });
    }
  c
    ? yt(
        e,
        oo(
          [
            [0.4, 3.86],
            [0.58, 4.06],
          ],
          8,
          { phase: Je, flat: !0 },
        ),
        null,
        H0.stoneLight,
      )
    : yt(
        e,
        oo(
          [
            [0.4, 3.86],
            [0.47, 3.96],
            [0.58, 4.07],
          ],
          r ? 8 : 12,
          { mod: (I, z) => (I === 2 ? (z % 2 ? { r: 0.9, y: -0.04, k: 0.8 } : { r: 1.02, y: 0.02 }) : null) },
        ),
        null,
        H0.stoneLight,
      );
  const u = i === 3,
    p = c ? 8 : 10,
    m = u && c ? (I, z, P, v, T, C, L) => L.copy(T > 0.5 ? io(H0.snow) : io(H0.stone)) : H0.stone;
  yt(
    e,
    oo(
      c
        ? [
            [0.6, 4.05],
            [0.6, 4.22],
          ]
        : [
            [0.6, 4.05],
            [0.6, 4.16],
            [0.5, 4.22],
          ],
      p,
      { hard: !0, capTop: !0 },
    ),
    null,
    m,
  );
  const M = io(n),
    b = io(16777215),
    x = M.clone().lerp(b, 0.42),
    g = M.clone().multiplyScalar(0.62);
  c ||
    yt(
      e,
      oo(
        [
          [0.19, 4.22],
          [0.15, 4.33],
          [0.19, 4.39],
        ],
        r ? 6 : 8,
        { phase: Math.PI / 8 },
      ),
      null,
      Wf(H0.stoneDark, H0.gold, 4.31, 4.35),
    );
  const y = c ? 4.22 : 4.39,
    k = 1.35,
    w = new O0().makeTranslation(0, y, 0).multiply(new O0().makeScale(k, k, k)),
    S = (I, z, P, v) => yt(e, I, z ? w.clone().multiply(z) : w, P, v),
    A = (I) => y + I * k,
    D = (I, z, P, v) => (T, C, L, $, X, E, N) => {
      N.copy(I).lerp(z, yo(A(P), A(v), C));
    };
  if (i === 0) {
    S(
      oo(
        [
          [0.08, 0],
          [0.15, 0.09],
          [0.17, 0.21],
          [0.11, 0.35],
          [0, 0.49],
        ],
        c ? 4 : 6,
        { phase: 0.3 },
      ),
      null,
      D(g, x, 0, 0.45),
    );
    const I = c ? 4 : 5,
      z = new xe(1, 0);
    for (let P = 0; P < I; P++) {
      const v = (P * sn) / I + 0.2,
        T = new O0()
          .makeTranslation(Math.sin(v) * 0.13, 0.12, Math.cos(v) * 0.13)
          .multiply(new O0().makeRotationY(v))
          .multiply(new O0().makeRotationX(0.85))
          .multiply(new O0().makeScale(0.11, 0.17, 0.035));
      S(z, T, D(M, M.clone().lerp(b, 0.6), 0, 0.28), { flat: !0 });
    }
  } else if (i === 1)
    (S(
      oo(
        [
          [0.1, 0],
          [0.26, 0.12],
          [0.34, 0.3],
          [0, 0.18],
        ],
        c ? 10 : r ? 12 : 16,
        {
          mod: (I, z) =>
            I === 1
              ? z % 2
                ? { r: 0.86, k: 0.82 }
                : null
              : I === 2 && z % 2
                ? { r: 0.66, y: -0.13, k: 0.8 }
                : null,
        },
      ),
      null,
      (I, z, P, v, T, C, L) => {
        (L.copy(g).lerp(x, yo(A(0), A(0.3), z)), T > 0.4 && L.lerp(x, 0.3));
      },
    ),
      S(
        oo(
          [
            [0.1, 0.15],
            [0.1, 0.22],
            [0, 0.24],
          ],
          c ? 5 : 6,
        ),
        null,
        H0.gold,
        { noShade: !0 },
      ));
  else if (i === 2) {
    S(new Vn(0.13, 0), Go(0, 0.18, 0, 0.3, 0.4, 0), io(H0.gold).clone().lerp(b, 0.2), {
      flat: !0,
      noShade: !0,
    });
    const I = io(16765562),
      z = (T, C, L, $, X, E, N) => {
        N.copy(g)
          .lerp(M, yo(A(0), A(0.18), C))
          .lerp(I, yo(A(0.22), A(0.62), C));
      },
      P = (T, C, L, $, X, E) => {
        const N = Math.sin(L),
          q = Math.cos(L),
          O = [T, 0.02, C],
          _ = [T + N * E, $ * 0.5, C + q * E],
          V = [T + N * E * 0.2, $, C + q * E * 0.2],
          R = (d0, b0) =>
            [0, 1, 2].map((B) => {
              const G = L + (B * sn) / 3;
              return [d0[0] + Math.sin(G) * b0, d0[1], d0[2] + Math.cos(G) * b0];
            }),
          F = R(O, X),
          W = R(_, X * 0.62),
          H = [];
        for (let d0 = 0; d0 < 3; d0++) {
          const b0 = (d0 + 1) % 3;
          H.push([F[d0], F[b0], W[b0]], [F[d0], W[b0], W[d0]], [W[d0], W[b0], V]);
        }
        const n0 = ds(H),
          c0 = n0.attributes.normal.getX(0),
          o0 = n0.attributes.normal.getZ(0),
          e0 = (F[0][0] + F[1][0]) / 2 - T,
          s0 = (F[0][2] + F[1][2]) / 2 - C;
        (c0 * e0 + o0 * s0 < 0 && us(n0), S(n0, null, z, { flat: !0, noShade: !0 }));
      },
      v = c ? 4 : 6;
    for (let T = 0; T < v; T++) {
      const C = (T * sn) / v + 0.4;
      P(Math.sin(C) * 0.13, Math.cos(C) * 0.13, C, 0.38 + (T % 2) * 0.07, 0.065, 0.09);
    }
    P(0, 0, 0.9, 0.64, 0.06, 0.035);
  } else {
    const I = oo(
        [
          [0, 0],
          [0.1, 0.09],
          [0.1, 0.4],
          [0, 0.6],
        ],
        6,
        { flat: !0 },
      ),
      z = oo(
        [
          [0, 0],
          [0.1, 0.09],
          [0.1, 0.4],
          [0, 0.6],
        ],
        4,
        { flat: !0 },
      ),
      P = (T, C, L, $, X, E, N) => {
        N.copy(M).lerp(b, 0.25 + 0.5 * yo(A(0), A(0.6), C));
      };
    S(I, Go(0, -0.03, 0, 0, 0.3, 0), P, { flat: !0, noShade: !0, k: 0.95 });
    const v = c || r ? 2 : 3;
    for (let T = 0; T < v; T++) {
      const C = (T * sn) / v + 0.5;
      S(z, Go(Math.sin(C) * 0.09, -0.02, Math.cos(C) * 0.09, 0.5, C, 0, 0.62, 0.62, 0.62), P, {
        flat: !0,
        noShade: !0,
        k: 0.92,
      });
    }
    c ||
      yt(
        e,
        oo(
          [
            [0.6, 4.18],
            [0.47, 4.245],
            [0, 4.26],
          ],
          8,
          { mod: (T, C) => (T === 0 ? { y: C % 3 === 0 ? -0.045 : 0 } : null) },
        ),
        null,
        H0.snow,
        { k: 1.02 },
      );
  }
  return e.out;
}
function Bf(t, o, s, a) {
  let [i, n] = o,
    [e, c] = s,
    r = e - i,
    l = c - n;
  const f = Math.hypot(r, l);
  ((r /= f),
    (l /= f),
    (-l * (i + e)) / 2 + (r * (n + c)) / 2 < 0 && (([i, n, e, c] = [e, c, i, n]), (r = -r), (l = -l)));
  const h = Sc(t, i, n, Math.atan2(-l, r)),
    d = h.low,
    u = f / a;
  h.shade = (g, y) => {
    if (y < -0.6) return 0.68;
    const k = 0.8 + 0.2 * yo(0, 0.5, g);
    return y > 0.6 ? 1.03 : k;
  };
  const p = h.seen(0, -1),
    m = h.seen(0, 1),
    M = (g) => (g === 0 || g === a ? 0.3 : 0.22);
  for (let g = 0; g <= a; g++) {
    const y = g * u,
      k = g === 0 || g === a,
      w = M(g),
      S = k ? 1 : 0.9;
    if (d) {
      (ne(h, w, S, w, y, S / 2, 0, k ? H0.stoneDark : H0.stone),
        yt(h, xs(w * 0.55, 0.16, 4), Go(y, S, 0, 0, Math.PI / 4, 0), H0.stoneLight, { flat: !0 }));
      continue;
    }
    (yt(h, ls(w, S, w, 'block', h.seed + g), Go(y, S / 2, 0), sc(k ? H0.stoneDark : H0.stone, 0.4), {
      sheet: 'stone',
    }),
      k && ne(h, 0.36, 0.07, 0.36, y, S + 0.035, 0, H0.stoneLight));
    const A = k ? S + 0.07 : S,
      D = k ? 1.3 : 1;
    yt(
      h,
      oo(
        [
          [0.075 * D, A],
          [0.115 * D, A + 0.09 * D],
          [0, A + 0.25 * D],
        ],
        4,
        { phase: Math.PI / 4, hard: !1 },
      ),
      null,
      H0.stoneLight,
      { flat: !0 },
    );
  }
  const b = 0.76,
    x = 0.87;
  if ((ne(h, f + 0.06, 0.12, 0.3, f / 2, 0.06, 0, H0.stoneDeep, { k: 0.95 }), d))
    ne(h, f, 0.4, 0.1, f / 2, 0.32, 0, H0.stone);
  else
    for (let g = 0; g < a; g++) {
      const y = g * u + M(g) / 2,
        k = (g + 1) * u - M(g + 1) / 2,
        w = k - y,
        S = (y + k) / 2;
      yt(h, ls(w, 0.4, 0.1, 'block', h.seed + 5 + g * 2), Go(S, 0.32, 0), H0.stone, { sheet: 'stone' });
      for (const [A, D] of [
        [1, m],
        [-1, p],
      ])
        D &&
          (yt(h, Yf, Go(S, 0.32, A * 0.053, 0, A > 0 ? 0 : Math.PI, 0, w - 0.16, 0.24, 1), H0.stoneLight, {
            k: 1.02,
          }),
          yt(
            h,
            xs(0.1, 0.03, 4),
            Fs(S, 0.32, A * 0.066, 0, 0, A, [1, 1, 1], 0).multiply(new O0().makeScale(1.8, 1, 1)),
            H0.stone,
            { flat: !0 },
          ));
      (Na(h, [S, 0.52, 0], [S, b - 0.05, 0], 0.075, 0.075, H0.stone),
        ne(h, 0.24, 0.06, 0.1, S, b - 0.03, 0, H0.stoneLight));
    }
  return (
    ne(h, f, x - b, 0.13, f / 2, (b + x) / 2, 0, H0.stoneLight),
    d || ne(h, f, 0.035, 0.085, f / 2, x + 0.017, 0, H0.stoneLight, { k: 1.03 }),
    h.out
  );
}
function t1(t, o, s, a = 1) {
  const i = Sc(t, o, s, 0, a),
    n = i.low;
  ((i.shade = (k, w) => {
    if (w < -0.6) return 0.66;
    const S = 0.82 + 0.18 * yo(0, 0.5, k);
    return w > 0.6 ? 1.03 : S * (k > 1.25 && k < 1.62 ? 0.9 : 1) * (1 + 0.3 * Math.min(0, w));
  }),
    yt(i, ls(0.74, 0.14, 0.74, 'block', i.seed), Go(0, 0.07, 0), sc(H0.stoneDark, 0.3), { sheet: 'stone' }),
    yt(
      i,
      oo(
        n
          ? [
              [0.32, 0.14],
              [0.13, 0.3],
              [0.12, 0.92],
              [0.33, 1.12],
            ]
          : [
              [0.34, 0.14],
              [0.3, 0.21],
              [0.17, 0.3],
              [0.125, 0.35],
              [0.12, 0.6],
              [0.155, 0.62],
              [0.155, 0.67],
              [0.12, 0.69],
              [0.11, 0.92],
              [0.18, 0.97],
              [0.34, 1.12],
            ],
        n ? 4 : 6,
        { phase: n ? Math.PI / 4 : Math.PI / 6 },
      ),
      null,
      H0.stone,
    ),
    yt(i, ls(0.64, 0.11, 0.64, 'block', i.seed + 2), Go(0, 1.175, 0), H0.stone, { sheet: 'stone' }));
  for (const [k, w] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    yt(i, ls(0.12, 0.3, 0.12, 'block', i.seed + k + 2 * w + 4), Go(k * 0.24, 1.38, w * 0.24), H0.stone, {
      sheet: 'stone',
    });
  yt(i, ls(0.62, 0.08, 0.62, 'block', i.seed + 6), Go(0, 1.57, 0), H0.stoneLight, { sheet: 'stone' });
  const c = 1.66,
    r = 0.26,
    l = 0.45,
    f = 0.085,
    h = 0.06,
    d = n ? [-1, 1] : [-1, 0, 1],
    u = [0, 0.5, 0.84],
    p = (k, w, S) => {
      const A = (k * Math.PI) / 2,
        D = Math.sin(A),
        I = Math.cos(A),
        z = Math.cos(A),
        P = -Math.sin(A),
        v = l * (1 - S),
        T = w * w * (1 - S) * (1 - S),
        C = 1 + h * T;
      return [(D * v + z * w * v) * C, c + r * Math.pow(S, 1.6) + f * T, (I * v + P * w * v) * C];
    },
    m = [],
    M = [],
    b = [];
  for (let k = 0; k < 4; k++) {
    for (let w = 0; w < u.length - 1; w++)
      for (let S = 0; S < d.length - 1; S++) {
        const A = p(k, d[S], u[w]),
          D = p(k, d[S + 1], u[w]),
          I = p(k, d[S + 1], u[w + 1]),
          z = p(k, d[S], u[w + 1]);
        m.push([A, D, I], [A, I, z]);
      }
    for (let w = 0; w < d.length - 1; w++) {
      const S = p(k, d[w], 0),
        A = p(k, d[w + 1], 0),
        D = [S[0], S[1] - 0.055, S[2]],
        I = [A[0], A[1] - 0.055, A[2]];
      b.push([D, I, A], [D, A, S]);
    }
  }
  const g = Zf(
    ((k, w) => {
      const S = ds(k);
      return (S.attributes.normal.getY(0) < 0 && us(S), S);
    })(m),
  );
  yt(i, g, null, H0.stoneDark);
  {
    const k = ds(b);
    (k.attributes.normal.getZ(0) < 0 && us(k), yt(i, k, null, H0.stoneDeep, { flat: !0 }));
  }
  {
    const k = p(0, -1, 0),
      w = p(0, 1, 0),
      S = p(2, -1, 0),
      A = p(2, 1, 0),
      D = -0.055,
      I = [k, w, S, A].map((P) => [P[0], P[1] + D, P[2]]);
    M.push([I[0], I[1], I[2]], [I[0], I[2], I[3]]);
    const z = ds(M);
    (z.attributes.normal.getY(0) > 0 && us(z),
      yt(i, z, null, H0.stoneDeep, { flat: !0, noShade: !0, k: 0.75 }));
  }
  if (!n)
    for (let k = 0; k < 4; k++) {
      const w = p(k, 1, 0),
        S = Math.hypot(w[0], w[2]);
      yt(
        i,
        xs(0.035, 0.13, 3),
        Fs(w[0], w[1] - 0.02, w[2], (w[0] / S) * 0.6, 1, (w[2] / S) * 0.6),
        H0.stoneDark,
      );
    }
  const y = c + r * Math.pow(0.84, 1.6) - 0.01;
  return (
    yt(
      i,
      oo(
        n
          ? [
              [0.1, y],
              [0.07, y + 0.06],
              [0.095, y + 0.13],
              [0, y + 0.25],
            ]
          : [
              [0.11, y],
              [0.135, y + 0.045],
              [0.07, y + 0.085],
              [0.1, y + 0.15],
              [0.075, y + 0.21],
              [0, y + 0.28],
            ],
        n ? 4 : 6,
        { phase: Math.PI / 6 },
      ),
      null,
      H0.stoneLight,
    ),
    i.out
  );
}
function jf(t, o, s, a = 0) {
  const i = Sc(t, o, s, a),
    n = i.low;
  i.shade = (b, x) => (x < -0.5 ? 0.62 : x > 0.6 ? 1.02 : 0.86 + 0.14 * yo(0, 0.9, b));
  const e = Math.cos(a),
    c = Math.sin(a),
    r = io(H0.bronze),
    l = io(H0.bronzeDark),
    f = io(H0.verd),
    h = io(H0.gilt),
    d = io(H0.bronzeIn),
    u = io(H0.ash),
    p = (b, x, g, y, k, w, S) => {
      const A = Math.hypot(b, g),
        D = y * b + w * g < 0;
      if (k > 0.75 && A < 0.73 && x < 1.3) {
        S.copy(u).multiplyScalar(0.62 + 0.3 * (1 - A / 0.73));
        return;
      }
      if (x > 1.29 && A > 0.84) {
        S.copy(h);
        return;
      }
      if (x > 1.3 && A > 0.72) {
        S.copy(r).lerp(h, 0.25);
        return;
      }
      if (D && x > 1.14) {
        S.copy(d);
        return;
      }
      (S.copy(r),
        S.lerp(f, 0.5 * yo(1.06, 1.16, x) * (1 - yo(1.2, 1.27, x))),
        k < -0.2 && S.lerp(l, 0.35).lerp(f, 0.22),
        x > 0.96 && x < 1.1 && S.multiplyScalar(0.88));
    };
  yt(
    i,
    oo(
      n
        ? [
            [0.22, 0.6],
            [0.8, 0.9],
            [0.78, 1.18],
            [0.87, 1.32],
            [0.76, 1.36],
            [0, 1.2],
          ]
        : [
            [0.22, 0.6],
            [0.7, 0.74],
            [0.83, 0.98],
            [0.76, 1.18],
            [0.8, 1.27],
            [0.87, 1.32],
            [0.78, 1.36],
            [0.72, 1.16],
            [0, 1.22],
          ],
      n ? 8 : 12,
    ),
    null,
    p,
  );
  for (let b = 0; b < 3; b++) {
    const x = (b * sn) / 3,
      g = Math.sin(x),
      y = Math.cos(x),
      k = (z, P) => [g * z, P, y * z],
      w = n
        ? [k(0.5, 0.74), k(0.62, 0.4), k(0.63, 0.16), k(0.66, 0)]
        : [k(0.5, 0.74), k(0.62, 0.42), k(0.62, 0.18), k(0.64, 0.09), k(0.66, 0)],
      A = Of(w, n ? [0.1, 0.11, 0.08, 0.13] : [0.1, 0.12, 0.07, 0.125, 0.14], n ? 4 : 6, {
        phase: x,
        mod: (z, P, v) => (z >= w.length - 2 && !n ? 1 + 0.22 * Math.max(0, Math.cos(3 * (v - x))) : 1),
      });
    yt(i, A, null, (z, P, v, T, C, L, $) => {
      ($.copy(r).lerp(l, 0.2 * (1 - yo(0, 0.3, P))), P < 0.14 && $.lerp(f, 0.25));
    });
    const D = e * g + c * y,
      I = -c * g + e * y;
    !n &&
      D * oc[0] + I * oc[1] > -0.25 &&
      yt(
        i,
        ei,
        Fs(g * 0.72, 0.5, y * 0.72, g * 0.35, 1, y * 0.35, [0.2, 0.17, 0.07], x),
        h.clone().lerp(r, 0.45),
      );
  }
  if (!n)
    for (let b = 0; b < 12; b++) {
      const x = ((b + 0.5) * sn) / 12,
        g = Math.sin(x),
        y = Math.cos(x);
      i.seen(g, y) &&
        yt(i, xs(0.04, 0.04, 4), Fs(g * 0.815, 1.03, y * 0.815, g, 0.1, y), h.clone().lerp(r, 0.3), {
          flat: !0,
        });
    }
  for (const b of [-1, 1]) {
    if (n) {
      ne(i, 0.08, 0.32, 0.36, b * 0.84, 1.48, 0, r);
      continue;
    }
    for (const x of [-1, 1]) Na(i, [b * 0.8, 1.3, x * 0.15], [b * 0.86, 1.62, x * 0.15], 0.07, 0.07, r);
    Na(i, [b * 0.86, 1.62, -0.19], [b * 0.86, 1.62, 0.19], 0.08, 0.075, h.clone().lerp(r, 0.6));
  }
  const M = (b, x, g, y, k, w, S) => {
    S.copy(io(H0.stick));
  };
  for (const [b, x, g, y] of [
    [-0.12, 0.05, 0.56, -0.05],
    [0.04, -0.1, 0.62, 0.03],
    [0.12, 0.1, 0.52, 0.06],
  ]) {
    const k = [b, 1.19, x],
      w = [b + y, 1.19 + g, x + y * 0.4];
    (Na(i, k, w, 0.022, 0.022, M),
      yt(i, xs(0.022, 0.05, 3), Go(w[0], w[1] - 0.005, w[2]), H0.ember, { noShade: !0, k: 1.2 }));
  }
  return i.out;
}
const hn = Co,
  si = new hn(0, 1, 0),
  cn = Math.PI * 2,
  o1 = Math.PI / 4,
  ll = 0.36,
  il = 0.2,
  nn = 1,
  fl = 0.47,
  Rf = 0.56,
  ao = {
    wood: 10783334,
    woodFoot: 7100998,
    rope: 12362356,
    iron: 4867908,
    steel: 13488598,
    rod: 5914672,
    gilt: 13934652,
    cream: 16248796,
    bone: 15129796,
    horn: 3813417,
    hornBase: 13483935,
    socket: 2760216,
    moss: 7304262,
    snow: 15659766,
  },
  Hf = [4933184, 7301472, 9275002, 11577239, 13879733, 15722192],
  Uf = [2631477, 4276314, 5593200, 8159637, 10594750, 13488343],
  n1 = [0.152, 0.226],
  e1 = [0.32, 0.93],
  s1 = [0.444, 0.331, 0.278],
  qs = (t) => (t < 0 ? 0 : t > 1 ? 1 : t),
  is = (t, o, s) => {
    const a = qs((s - t) / (o - t));
    return a * a * (3 - 2 * a);
  },
  a1 = new Map(),
  Kt = (t) => (t && t.isColor ? t : (a1.has(t) || a1.set(t, new X0(t)), a1.get(t))),
  ai = (t, o) => {
    const s = Math.sin(t * 12.9898 + o * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
function Qf(t, o, s) {
  const a = (t && t.art) || null,
    i = (t && t.tier) || 'high',
    n = Math.cos(o1),
    e = Math.sin(o1);
  return {
    art: a,
    tier: i,
    low: i === 'low',
    mid: i === 'mid',
    dark: t == null ? void 0 : t.dark,
    cx: o,
    cz: s,
    c: n,
    sn: e,
    base: new O0().makeRotationY(o1).setPosition(o, 0, s),
    out: { items: [], stripe: [], stone: [], door: [] },
    shade: (c, r) => (r < -0.5 ? 0.74 : 1) * (0.8 + 0.2 * is(0, 0.45, c)),
  };
}
function It(t, o, s, a, i = {}) {
  const n = o.index ? o.toNonIndexed() : o.clone();
  (n.applyMatrix4(s ? new O0().multiplyMatrices(t.base, s) : t.base),
    (i.flat || !n.attributes.normal) && (n.deleteAttribute('normal'), n.computeVertexNormals()),
    n.attributes.uv || n.setAttribute('uv', new At(new Float32Array(n.attributes.position.count * 2), 2)));
  const e = i.sheet && t.art && t.art[i.sheet] ? i.sheet : null,
    c = typeof a == 'function' ? null : Kt(a),
    r = n.attributes.position,
    l = n.attributes.normal,
    f = r.count,
    h = new Float32Array(f * 3),
    d = new X0(),
    u = i.k ?? 1;
  for (let p = 0; p < f; p++) {
    const m = r.getX(p) - t.cx,
      M = r.getZ(p) - t.cz,
      b = r.getY(p),
      x = l.getX(p),
      g = l.getY(p),
      y = l.getZ(p);
    c
      ? d.copy(c)
      : a(t.c * m - t.sn * M, b, t.sn * m + t.c * M, t.c * x - t.sn * y, g, t.sn * x + t.c * y, d);
    const k = u * (i.noShade ? 1 : t.shade(b, g));
    (e && ((d.r /= s1[0]), (d.g /= s1[1]), (d.b /= s1[2])),
      (h[p * 3] = d.r * k),
      (h[p * 3 + 1] = d.g * k),
      (h[p * 3 + 2] = d.b * k));
  }
  (n.setAttribute('color', new At(h, 3)), i.seal && ci(n), (e ? t.out[e] : t.out.items).push({ g: n }));
}
function ci(t) {
  const o = t.attributes.position,
    s = t.attributes.normal,
    a = new Map(),
    i = (n) => `${Math.round(o.getX(n) * 1e4)}|${Math.round(o.getY(n) * 1e4)}|${Math.round(o.getZ(n) * 1e4)}`;
  for (let n = 0; n < o.count; n++) {
    const e = i(n),
      c = a.get(e) || [0, 0, 0];
    ((c[0] += s.getX(n)), (c[1] += s.getY(n)), (c[2] += s.getZ(n)), a.set(e, c));
  }
  for (let n = 0; n < o.count; n++) {
    const e = a.get(i(n)),
      c = Math.hypot(e[0], e[1], e[2]) || 1;
    s.setXYZ(n, e[0] / c, e[1] / c, e[2] / c);
  }
  return t;
}
const Fo = (t, o, s, a = 0, i = 0, n = 0, e = 1, c = e, r = e) =>
  new O0().compose(new hn(t, o, s), new Ft().setFromEuler(new Rn(a, i, n, 'YXZ')), new hn(e, c, r));
function F1(t, o, s, a, i, n, e = [1, 1, 1]) {
  const c = new Ft().setFromUnitVectors(si, new hn(a, i, n).normalize());
  return new O0().compose(new hn(t, o, s), c, new hn(...e));
}
function hl(t, o, s = 1) {
  const a = new hn(o[0] - t[0], o[1] - t[1], o[2] - t[2]),
    i = a.length();
  return F1(t[0], t[1], t[2], a.x, a.y, a.z, [s, i, s]);
}
const Jf = (t) => {
    const o = new Do(1, 1, 1),
      s = Array.from(o.index.array);
    return (s.splice(t * 6, 6), o.setIndex(s), o);
  },
  Kf = Jf(3),
  th = new Pe(1, 1),
  c1 = new Map(),
  pr = (t, o) => (c1.has(t) || c1.set(t, o()), c1.get(t)),
  Ds = (t, o, s) =>
    pr(`p${t}|${o}|${s}`, () => new st(o, t, 1, s, 1, !0).translate(0, 0.5, 0).toNonIndexed()),
  ul = (t, o, s) => pr(`y${t}|${o}|${s}`, () => new vt(t, o, s, 1, !0).translate(0, o / 2, 0).toNonIndexed()),
  ri = (t, o, s) =>
    pr(`t${t}|${o}|${s}`, () => new vt(t, o, s, 1, !0).translate(0, -o / 2, 0).toNonIndexed());
function se(t, o, s = {}) {
  const a = s.phase ?? 0,
    i = t.length,
    n = o + 1,
    e = [],
    c = [];
  for (let f = 0; f < i; f++)
    for (let h = 0; h <= o; h++) {
      const d = a + (h / o) * cn;
      let u = t[f][0],
        p = t[f][1];
      if (s.mod && u > 0) {
        const m = s.mod(f, h % o, d, u, p);
        m && ((u *= m.r ?? 1), (p += m.y ?? 0));
      }
      e.push(u * Math.sin(d), p, u * Math.cos(d));
    }
  for (let f = 0; f < i - 1; f++) {
    const h = t[f][0] === 0,
      d = t[f + 1][0] === 0;
    for (let u = 0; u < o; u++) {
      const p = f * n + u,
        m = p + 1,
        M = p + n,
        b = M + 1;
      !h && !d ? c.push(p, m, M, m, b, M) : h && !d ? c.push(m, b, M) : !h && d && c.push(p, m, M);
    }
  }
  if (s.capTop && t[i - 1][0] > 0) {
    const f = (i - 1) * n;
    for (let h = 1; h < o - 1; h++) c.push(f, f + h, f + h + 1);
  }
  const r = new Dt();
  (r.setAttribute('position', new J0(e, 3)), r.setIndex(c), r.computeVertexNormals());
  const l = r.attributes.normal;
  for (let f = 0; f < i; f++) {
    const h = f * n,
      d = h + o,
      u = l.getX(h) + l.getX(d),
      p = l.getY(h) + l.getY(d),
      m = l.getZ(h) + l.getZ(d),
      M = Math.hypot(u, p, m) || 1;
    (l.setXYZ(h, u / M, p / M, m / M), l.setXYZ(d, u / M, p / M, m / M));
  }
  return r.toNonIndexed();
}
function qn(t, o = null, s = null, a = !1) {
  const i = [],
    n = [];
  t.forEach((c, r) => {
    let [l, f, h] = c,
      d = s && s[r];
    if (o) {
      const u = o((l[0] + f[0] + h[0]) / 3, (l[1] + f[1] + h[1]) / 3, (l[2] + f[2] + h[2]) / 3),
        p = f[0] - l[0],
        m = f[1] - l[1],
        M = f[2] - l[2],
        b = h[0] - l[0],
        x = h[1] - l[1],
        g = h[2] - l[2],
        y = m * g - M * x,
        k = M * b - p * g,
        w = p * x - m * b;
      y * (l[0] - u[0]) + k * (l[1] - u[1]) + w * (l[2] - u[2]) < 0 &&
        (([f, h] = [h, f]), d && (d = [d[0], d[2], d[1]]));
    }
    (i.push(...l, ...f, ...h), d && n.push(...d[0], ...d[1], ...d[2]));
  });
  const e = new Dt();
  return (
    e.setAttribute('position', new J0(i, 3)),
    s && e.setAttribute('uv', new J0(n, 2)),
    e.computeVertexNormals(),
    a ? ci(e) : e
  );
}
function oh(t, o, s, a = 0) {
  const i = t.map((r, l) => {
      const f = t[Math.max(0, l - 1)],
        h = t[Math.min(t.length - 1, l + 1)],
        d = new hn(h[0] - f[0], h[1] - f[1], h[2] - f[2]).normalize(),
        u = Math.abs(d.y) > 0.9 ? new hn(1, 0, 0) : si,
        p = new hn().crossVectors(d, u).normalize(),
        m = new hn().crossVectors(p, d);
      return o[l] === 0
        ? [r]
        : Array.from({ length: s }, (M, b) => {
            const x = a + (b / s) * cn,
              g = Math.cos(x) * o[l],
              y = Math.sin(x) * o[l];
            return [r[0] + p.x * g + m.x * y, r[1] + p.y * g + m.y * y, r[2] + p.z * g + m.z * y];
          });
    }),
    n = [],
    e = [];
  for (let r = 0; r < i.length - 1; r++)
    for (let l = 0; l < s; l++) {
      const f = i[r],
        h = i[r + 1],
        d = (l + 1) % s,
        u = [(t[r][0] + t[r + 1][0]) / 2, (t[r][1] + t[r + 1][1]) / 2, (t[r][2] + t[r + 1][2]) / 2];
      h.length === 1
        ? (n.push([f[l], f[d], h[0]]), e.push(u))
        : (n.push([f[l], f[d], h[d]], [f[l], h[d], h[l]]), e.push(u, u));
    }
  let c = 0;
  return qn(n, () => e[c++], null, !0);
}
function r1(t, o, s, a) {
  const i = [],
    n = [],
    e = a() * cn;
  for (let l = 0; l < s; l++) {
    const f = e + ((l + (a() - 0.5) * 0.5) * cn) / s,
      h = t * (0.88 + a() * 0.24),
      d = h * (0.56 + a() * 0.2);
    (i.push([Math.sin(f) * h, -0.04, Math.cos(f) * h]),
      n.push([Math.sin(f) * d, o * (0.74 + a() * 0.3), Math.cos(f) * d]));
  }
  const c = [
      n.reduce((l, f) => l + f[0], 0) / s,
      o * (0.98 + a() * 0.1),
      n.reduce((l, f) => l + f[2], 0) / s,
    ],
    r = [];
  for (let l = 0; l < s; l++) {
    const f = (l + 1) % s;
    r.push([i[l], i[f], n[f]], [i[l], n[f], n[l]], [c, n[l], n[f]]);
  }
  return qn(r);
}
const nh = (t, o) => {
    const s = t === 3 ? Uf : Hf;
    return (a, i, n, e, c, r, l) => {
      if (t === 3 && c > 0.42) {
        l.copy(Kt(ao.snow));
        return;
      }
      if (c > 0.55) l.copy(Kt(s[4]));
      else {
        const f = ai(e * 7.1 + o, r * 5.3);
        l.copy(Kt(s[f < 0.3 ? 2 : f < 0.72 ? 3 : 4]));
      }
      (c > 0.55 && (t === 1 || t === 0) && l.lerp(Kt(ao.moss), t === 1 ? 0.5 : 0.28),
        i < 0.05 && l.lerp(Kt(s[1]), 0.5));
    };
  },
  eh = (t) => (o, s, a, i, n, e, c) => {
    (c.copy(Kt(t)), n > 0.5 && c.lerp(Kt(16777215), 0.14));
  };
function sh(t, o, s, a, i, n) {
  const e = t.low,
    c = !t.low && !t.mid,
    r = Math.cos(ll),
    l = Math.sin(ll),
    f = Math.cos(il),
    h = Math.sin(il),
    d = [r, 0, l],
    u = [-l, 0, r],
    p = [u[0] * h, -f, u[2] * h],
    m = [u[0] * f, h, u[2] * f],
    [M, b] = i(o),
    x = n(o) - 0.012,
    g = [M + d[0] * x, o, b + d[2] * x],
    y = a() * cn,
    k = e ? 0.032 : 0.046,
    w = 0.56,
    S = ($, X) => k * Math.sin((cn * $) / w + y) * Math.min(1, X / fl) * (0.45 + (0.55 * $) / nn),
    A = ($, X, E = 0) => {
      const N = S($, X) + E;
      return [
        g[0] + d[0] * $ + p[0] * X + m[0] * N,
        g[1] + p[1] * X + m[1] * N,
        g[2] + d[2] * $ + p[2] * X + m[2] * N,
      ];
    },
    D = ($, X) => [n1[0] + (n1[1] - n1[0]) * qs(X / 0.52), e1[0] + (e1[1] - e1[0]) * qs($ / (nn + 0.1))],
    I = ($) => 0.03 + (fl - 0.03) * (1 - Math.pow(qs($ / nn), 1.7)),
    z = ($) => I($) + 0.03,
    P = e ? [0, 0.48, nn] : [0.05, 0.22, 0.4, 0.58, 0.76, 0.9, nn],
    v = ($, X, E, N, q) => {
      const O = [],
        _ = [],
        V = (F) => [A(F, X, q), D(F, X)],
        R = (F) => [A(F, E(F), q), D(F, E(F))];
      for (let F = 0; F < $.length - 1; F++) {
        const W = V($[F]),
          H = R($[F]);
        if (F === $.length - 2 && N) {
          const n0 = [A(N[0], N[1], q), D(N[0], N[1])];
          (O.push([W[0], H[0], n0[0]]), _.push([W[1], H[1], n0[1]]));
        } else {
          const n0 = V($[F + 1]),
            c0 = R($[F + 1]);
          (O.push([W[0], H[0], n0[0]], [n0[0], H[0], c0[0]]),
            _.push([W[1], H[1], n0[1]], [n0[1], H[1], c0[1]]));
        }
      }
      return [O, _];
    },
    T = { sheet: 'stripe', noShade: !0 };
  {
    const [$, X] = v(
        e ? [0, 0.5, nn] : [0, 0.22, 0.4, 0.58, 0.76, 0.9, nn],
        -0.006,
        z,
        [nn + 0.085, 0.018],
        -0.014,
      ),
      E = e ? 2 : 5,
      N = 0.16,
      q = (0.9 * nn - N) / E;
    for (let O = 0; O < E; O++) {
      const _ = N + O * q,
        V = _ + q * 0.94,
        R = (_ + V) / 2 + 0.03,
        F = [_, z(_) - 0.012],
        W = [V, z(V) - 0.012],
        H = [R, z(R) + 0.058];
      ($.push([A(F[0], F[1], -0.014), A(H[0], H[1], -0.014), A(W[0], W[1], -0.014)]),
        X.push([D(...F), D(...H), D(...W)]));
    }
    It(t, qn($, null, X, !0), null, t.dark ? 14858354 : ao.cream, T);
  }
  {
    const [$, X] = v(P, 0.02, I, [nn, 0.025], 0);
    It(t, qn($, null, X, !0), null, s, { ...T, k: t.dark ? 0.62 : 1.04 });
  }
  if (t.dark) {
    const $ = (X, E, N) => {
      const q = A(0.292, 0.206 - X, E),
        O = A(0.292, 0.206 + X, E),
        _ = A(0.292 - X, 0.206, E),
        V = A(0.292 + X, 0.206, E);
      It(
        t,
        qn(
          [
            [q, _, O],
            [O, V, q],
          ],
          null,
          null,
          !0,
        ),
        null,
        N,
        { noShade: !0 },
      );
    };
    ($(0.131, 0.018, 4794647), $(0.097, 0.027, 16175498), c && $(0.046, 0.039, 5320993));
  }
  if (!e) {
    const [$, X] = v([0, 0.05], 0.02, I, null, 0.002);
    It(t, qn($, null, X, !0), null, Kt(s).clone().multiplyScalar(0.5), T);
  }
  const C = [g[0] - d[0] * 0.04, o + 0.004, g[2] - d[2] * 0.04],
    L = A(nn + 0.1, -0.004, 0.004);
  {
    const $ = (W, H, n0, c0) => [W[0] + m[0] * c0 * H, W[1] + n0 * H + m[1] * c0 * H, W[2] + m[2] * c0 * H],
      N = $(C, 0.024, 1, -0.3),
      q = $(C, 0.024, 0, 1),
      O = $(C, 0.024, -1, -0.3),
      _ = $(L, 0.016, 1, -0.3),
      V = $(L, 0.016, 0, 1),
      R = $(L, 0.016, -1, -0.3);
    It(
      t,
      qn(
        [
          [N, q, V],
          [N, V, _],
          [q, O, R],
          [q, R, V],
        ],
        (W, H, n0) => [W - m[0], H - m[1], n0 - m[2]],
        null,
        !0,
      ),
      null,
      ao.rod,
      { k: 1 },
    );
  }
  e ||
    (It(t, ri(0.036, 0.14, 4), Fo(L[0], L[1] - 0.012, L[2]), Kt(s).clone().multiplyScalar(0.82)),
    c && It(t, Ds(n(o) + 0.016, n(o) + 0.016, 4), Fo(M, o - 0.045, b, 0, 0.3, 0, 1, 0.08, 1), ao.rope));
}
function l1(t, o, s, a, i, n = !0) {
  const e = t.low,
    c = (d) => new O0().makeTranslation(o, s, a).multiply(new O0());
  (n &&
    !e &&
    It(
      t,
      se(
        [
          [0.074, -0.03],
          [0.084, 0.05],
          [0.05, 0.13],
        ],
        5,
        { capTop: !0 },
      ),
      c(),
      ao.iron,
    ),
    It(
      t,
      se(
        [
          [0.19, -0.08],
          [0.052, 0.13],
        ],
        e ? 5 : 8,
        { phase: 0.2, mod: (d, u) => (d === 0 ? (u % 2 ? { y: -0.06, r: 1.08 } : { r: 0.94 }) : null) },
      ),
      c(),
      (d, u, p, m, M, b, x) => {
        x.copy(Kt(i)).multiplyScalar(0.78 + 0.22 * is(s + 0.12, s - 0.04, u));
      },
    ));
  const r = [0, 0.11, 0],
    l = [0, 0.66, 0],
    f = [
      [0.082, 0.27, 0],
      [0, 0.27, 0.026],
      [-0.082, 0.27, 0],
      [0, 0.27, -0.026],
    ],
    h = [];
  for (let d = 0; d < 4; d++) {
    const u = f[d],
      p = f[(d + 1) % 4];
    h.push([r, u, p], [l, p, u]);
  }
  It(
    t,
    qn(h, (d, u, p) => [0, u, 0]),
    c(),
    (d, u, p, m, M, b, x) => {
      (x.copy(Kt(ao.steel)), b < 0 && x.multiplyScalar(0.8));
    },
    { seal: !0 },
  );
}
function ah(t, o, s, a, i, n) {
  const e = Math.max(1, Math.min(5, Math.round(a) || 1)),
    c = Qf(t, o, s),
    r = c.low,
    l = !c.low && !c.mid,
    f = tt(1009 + Math.floor(ai(o, s) * 99991)),
    h = i,
    d = 1.6 + e * 0.56,
    u = d + 0.2,
    p = f() * cn,
    m = 0.03 + f() * 0.02,
    M = [(f() - 0.5) * 0.03, (f() - 0.5) * 0.03],
    b = (w) => {
      const S = w / u,
        A = Math.sin(Math.PI * S) * m;
      return [Math.cos(p) * A + M[0] * S, Math.sin(p) * A + M[1] * S];
    },
    x = (w) => 0.088 - 0.024 * (w / u);
  {
    const w = r ? [u, 0.02] : [u, u * 0.64, u * 0.3, 0.02],
      S = [],
      A = [],
      D = r ? 4 : 5,
      I = D + 1;
    w.forEach((C) => {
      const [L, $] = b(C),
        X = x(C);
      for (let E = 0; E <= D; E++) {
        const N = 0.3 + (E / D) * cn;
        S.push(L + X * Math.sin(N), C, $ + X * Math.cos(N));
      }
    });
    for (let C = 0; C < w.length - 1; C++)
      for (let L = 0; L < D; L++) {
        const $ = C * I + L,
          X = $ + 1,
          E = $ + I,
          N = E + 1;
        A.push($, E, X, X, E, N);
      }
    const z = new Dt();
    (z.setAttribute('position', new J0(S, 3)), z.setIndex(A), z.computeVertexNormals());
    const P = z.attributes.normal;
    for (let C = 0; C < w.length; C++) {
      const L = C * I,
        $ = L + D,
        X = P.getX(L) + P.getX($),
        E = P.getY(L) + P.getY($),
        N = P.getZ(L) + P.getZ($),
        q = Math.hypot(X, E, N) || 1;
      (P.setXYZ(L, X / q, E / q, N / q), P.setXYZ($, X / q, E / q, N / q));
    }
    const v = Kt(ao.wood),
      T = Kt(ao.woodFoot);
    It(c, z, null, (C, L, $, X, E, N, q) => {
      (q.copy(T).lerp(v, is(0.1, 1.3, L)), L > u - 0.5 && q.multiplyScalar(0.92));
    });
  }
  {
    const w = nh(n, Math.floor(f() * 9));
    if (
      (It(c, r1(0.31, 0.3, r ? 5 : 7, f), Fo(0, 0, 0, 0, f() * cn, 0), w, { flat: !0, seal: !0 }),
      r || It(c, r1(0.15, 0.17, 5, f), Fo(0.29, 0, 0.17, 0.12, f() * cn, -0.22), w, { flat: !0, seal: !0 }),
      l && It(c, r1(0.12, 0.13, 5, f), Fo(-0.2, 0, 0.27, 0.2, f() * cn, 0.1), w, { flat: !0, seal: !0 }),
      !r)
    ) {
      const [S, A] = b(0.4);
      It(c, Ds(x(0.4) + 0.014, x(0.4) + 0.014, 5), Fo(S, 0.33, A, 0, 0.5, 0, 1, 0.13, 1), ao.rope);
    }
  }
  if (c.dark) {
    const [w, S] = b(0.57);
    It(
      c,
      se(
        r
          ? [
              [0.17, 0.24],
              [0.133, 0.46],
              [0.1, 0.62],
            ]
          : [
              [0.165, 0.22],
              [0.19, 0.32],
              [0.14, 0.365],
              [0.129, 0.53],
              [0.144, 0.555],
              [0.092, 0.68],
            ],
        r ? 5 : 8,
      ),
      Fo(w, 0, S),
      7554852,
    );
    for (const D of [0.35, 0.535, 1.36]) {
      const [I, z] = b(D),
        P = D < 0.6 ? 0.16 : 0.106;
      It(
        c,
        se(
          [
            [P, D - 0.04],
            [P + 0.009, D],
            [P - 0.014, D + 0.034],
          ],
          r ? 5 : 8,
        ),
        Fo(I, 0, z),
        15052629,
      );
    }
  }
  for (let w = 0; w < e; w++) sh(c, d + 0.12 - w * Rf, h, f, b, x);
  const [g, y] = b(u),
    k = (w) => new O0().makeTranslation(g, u, y).multiply(new O0());
  if (e <= 2) {
    r ||
      It(
        c,
        se(
          [
            [0.082, -0.05],
            [0.082, 0.012],
          ],
          6,
        ),
        k(),
        ao.gilt,
        { noShade: !0 },
      );
    const w =
      e === 1
        ? r
          ? [
              [0.08, 0],
              [0.155, 0.11],
              [0, 0.31],
            ]
          : [
              [0.08, 0],
              [0.16, 0.11],
              [0.12, 0.24],
              [0, 0.34],
            ]
        : r
          ? [
              [0.07, 0],
              [0.13, 0.11],
              [0, 0.46],
            ]
          : [
              [0.07, 0],
              [0.14, 0.09],
              [0.13, 0.2],
              [0.07, 0.33],
              [0, 0.48],
            ];
    if (c.dark) {
      const S = e === 1 ? 0.39 : 0.53;
      (It(
        c,
        se(
          [
            [0.09, -0.056],
            [0.13, 0.016],
            [0.119, 0.061],
            [0.074, 0.09],
          ],
          6,
        ),
        k(),
        13404471,
      ),
        It(
          c,
          se(
            [
              [0.062, 0.064],
              [0.133, 0.14],
              [0.072, S * 0.58],
              [0, S],
            ],
            6,
            { mod: (A, D) => ({ r: D % 2 ? 0.63 : 1 }) },
          ),
          k(),
          (A, D, I, z, P, v, T) => T.copy(Kt(h)).lerp(Kt(16768653), 0.2 + 0.65 * is(u + 0.135, u + S, D)),
          { flat: !0 },
        ));
    } else It(c, se(w, r ? 4 : e === 1 ? 6 : 5, { phase: 0.4 }), k(), eh(h));
    if (e === 2 && !r) {
      const S = [g - 0.07, u + 0.02, y + 0.07],
        A = [g - 0.1, u - 0.1, y + 0.1];
      (It(c, Ds(0.01, 0.01, 3), hl(S, A), ao.rod),
        It(c, ri(0.045, 0.2, 4), Fo(A[0], A[1], A[2]), Kt(h).clone().multiplyScalar(0.85)));
    }
  } else if (e === 3) l1(c, g, u, y, h);
  else if (e === 4) {
    l1(c, g, u, y, h);
    const w = u + 0.2;
    It(c, Ds(0.024, 0.024, 3), hl([g - 0.19, w, y], [g + 0.19, w, y]), ao.iron);
    for (const S of [-1, 1])
      It(
        c,
        ul(0.03, 0.36, 3),
        F1(g + S * 0.185, w - 0.02, y, S * 0.22, 1, 0),
        (A, D, I, z, P, v, T) => {
          (T.copy(Kt(ao.steel)), v < 0 && T.multiplyScalar(0.8));
        },
        { flat: !0 },
      );
  } else {
    const w = Kt(ao.bone);
    It(
      c,
      Kf,
      Fo(g, u + 0.1, y + 0.04, 0, 0, 0, 0.27, 0.2, 0.23),
      (S, A, D, I, z, P, v) => {
        (v.copy(w), z > 0.5 && v.multiplyScalar(1.04));
      },
      { seal: !0 },
    );
    {
      const S = [g, u + 0.08, y + 0.12],
        A = [g, u - 0.12, y + 0.21],
        D = (v, T) => [
          [v[0] - T, v[1], v[2]],
          [v[0], v[1], v[2] + T * 0.85],
          [v[0] + T, v[1], v[2]],
          [v[0], v[1], v[2] - T * 0.85],
        ],
        I = D(S, 0.1),
        z = D(A, 0.055),
        P = [];
      for (let v = 0; v < 4; v++) {
        const T = (v + 1) % 4;
        P.push([I[v], I[T], z[T]], [I[v], z[T], z[v]]);
      }
      It(
        c,
        qn(P, (v, T, C) => {
          const L = qs((S[1] - T) / 0.2);
          return [g, T, S[2] + L * 0.09];
        }),
        null,
        (v, T, C, L, $, X, E) => {
          E.copy(w).multiplyScalar(0.92 + 0.08 * is(u - 0.12, u + 0.08, T));
        },
        { flat: !0, seal: !0 },
      );
    }
    if (!r)
      for (const S of [-1, 1])
        It(c, th, Fo(g + S * 0.072, u + 0.12, y + 0.04 + 0.116, 0, 0, S * 0.35, 0.075, 0.06, 1), ao.socket, {
          noShade: !0,
        });
    for (const S of [-1, 1]) {
      const A = [
          [g + S * 0.11, u + 0.16, y + 0.04],
          [g + S * 0.27, u + 0.19, y + 0.07],
          [g + S * 0.37, u + 0.31, y + 0.1],
          [g + S * 0.34, u + 0.47, y + 0.08],
        ],
        D = r ? ul(0.045, 0.42, 3) : oh(A, [0.048, 0.034, 0.02, 0], 3, 0.5),
        I = r ? F1(A[0][0], A[0][1], A[0][2], S * 0.8, 0.9, 0.1) : null,
        z = Kt(ao.hornBase),
        P = Kt(ao.horn);
      It(c, D, I, (v, T, C, L, $, X, E) => {
        E.copy(z).lerp(P, is(0.2, 0.42, Math.hypot(v - g, T - u - 0.16)));
      });
    }
    (It(c, Ds(0.042, 0.04, 5), Fo(g, u + 0.18, y + 0.01, 0, 0, 0, 1, 0.2, 1), ao.wood),
      l1(c, g, u + 0.33, y + 0.01, h, !1));
  }
  return c.out;
}
const eo = Co,
  ac = new eo(0, 1, 0),
  Nn = Math.PI * 2,
  dl = [Math.SQRT1_2, Math.SQRT1_2],
  i1 = 0.62,
  ch = 3.2,
  ua = { tent: [154, 134, 127] },
  rh = { tent: 1.12 },
  li = {};
for (const t in ua) li[t] = new X0().setRGB(ua[t][0] / 255, ua[t][1] / 255, ua[t][2] / 255, Qs);
const ft = {
    pole: 8281664,
    poleDark: 6046256,
    rope: 12755052,
    ropeDark: 9071684,
    peg: 5914152,
    inNear: 4864558,
    inDeep: 1972244,
    floor: 3813158,
    snow: 15922938,
    snowShade: 11846874,
    iron: 3814964,
    ironLight: 6051408,
    char: 2761246,
    ember: 13783070,
    hide: 12884586,
    hideDark: 9069632,
    fur: 8154202,
    furLight: 14538442,
  },
  lh = [
    { cloth: 15128240, hem: 8818338, sag: 0.1, bulge: -0.04, roll: 14206624 },
    { cloth: 15787724, hem: 10243636, collar: 12097648, sag: -0.035, bulge: 0.05, roll: 14865590 },
    {
      cloth: 12088382,
      hem: 6175780,
      stripe: 9325100,
      patch: 8024664,
      sag: 0.055,
      bulge: -0.03,
      roll: 11036730,
    },
    { cloth: 8018498, hem: 13615268, sag: 0.03, bulge: -0.02, roll: 7230016 },
  ],
  ih = [4872312, 9062964, 6186048],
  fh = [4933184, 7301472, 9275002, 11577239, 13879733, 15722192],
  hh = [2631477, 4276314, 5593200, 8159637, 10594750, 13488343],
  uh = [14806520, 15792127, 16579839],
  dh = (t) => (t < 0 ? 0 : t > 1 ? 1 : t),
  go = (t, o, s) => {
    const a = dh((s - t) / (o - t));
    return a * a * (3 - 2 * a);
  },
  f1 = new Map(),
  Xt = (t) => (t && t.isColor ? t : (f1.has(t) || f1.set(t, new X0(t)), f1.get(t)));
function mr(t, o, s, a = 0) {
  const i = (t && t.art) || null,
    n = (t && t.tier) || 'high',
    e = Math.cos(a),
    c = Math.sin(a),
    r = (l, f) => (e * l + c * f) * dl[0] + (-c * l + e * f) * dl[1];
  return {
    art: i,
    tier: n,
    low: n === 'low',
    mid: n === 'mid',
    high: n !== 'low' && n !== 'mid',
    yaw: a,
    seen: (l, f, h = -0.25) => r(l, f) > h,
    dot: r,
    base: new O0().makeRotationY(a).setPosition(o, 0, s),
    out: { items: [], tent: [] },
    shade: (l, f) => (f < -0.6 ? 0.7 : 1),
    world: (l) => {
      const f = new eo(l[0], l[1], l[2]).applyMatrix4(new O0().makeRotationY(a).setPosition(o, 0, s));
      return [f.x, f.y, f.z];
    },
  };
}
function it(t, o, s, a, i = {}) {
  const n = o.index ? o.toNonIndexed() : o.clone();
  (s && n.applyMatrix4(s),
    (i.flat || !n.attributes.normal) && (n.deleteAttribute('normal'), n.computeVertexNormals()),
    n.attributes.uv || n.setAttribute('uv', new At(new Float32Array(n.attributes.position.count * 2), 2)));
  const e = i.sheet && t.art && t.art[i.sheet] ? i.sheet : null,
    c = a === null ? n.attributes.color : null,
    r = typeof a == 'function' || c ? null : Xt(a),
    l = n.attributes.position,
    f = n.attributes.normal,
    h = n.attributes.ao,
    d = l.count,
    u = new Float32Array(d * 3),
    p = new X0(),
    m = i.k ?? 1,
    M = e ? li[e] : null,
    b = e ? rh[e] : 1;
  for (let x = 0; x < d; x++) {
    const g = l.getY(x),
      y = f.getY(x);
    r
      ? p.copy(r)
      : c
        ? p.setRGB(c.getX(x), c.getY(x), c.getZ(x))
        : a(l.getX(x), g, l.getZ(x), f.getX(x), y, f.getZ(x), p);
    let k = m * (i.noShade ? 1 : t.shade(g, y));
    (h && (k *= h.getX(x)),
      M && ((p.r *= b / M.r), (p.g *= b / M.g), (p.b *= b / M.b)),
      (u[x * 3] = p.r * k),
      (u[x * 3 + 1] = p.g * k),
      (u[x * 3 + 2] = p.b * k));
  }
  (h && n.deleteAttribute('ao'),
    n.setAttribute('color', new At(u, 3)),
    i.weld && xh(n),
    n.applyMatrix4(t.base),
    (e ? t.out[e] : t.out.items).push({ g: n }));
}
const In = (t, o, s, a = 0, i = 0, n = 0, e = 1, c = e, r = e) =>
    new O0().compose(new eo(t, o, s), new Ft().setFromEuler(new Rn(a, i, n, 'YXZ')), new eo(e, c, r)),
  ph = (t) => {
    const o = new Do(1, 1, 1),
      s = Array.from(o.index.array);
    return (s.splice(t * 6, 6), o.setIndex(s), o);
  },
  mh = ph(3),
  V1 = (t, o, s, a, i, n, e, c, r, l = 0) => it(t, mh, In(i, n, e, 0, l, 0, o, s, a), c, r),
  h1 = new Map(),
  xr = (t, o) => (h1.has(t) || h1.set(t, o()), h1.get(t)),
  Vs = (t) => xr(`rod${t}`, () => new st(1, 1, 1, t, 1, !0).toNonIndexed()),
  u1 = (t) => xr(`log${t}`, () => new st(1, 1, 1, t, 1, !1).toNonIndexed()),
  re = (t, o, s = 4) =>
    xr(`pyr${t}|${o}|${s}`, () => {
      const a = new vt(t, o, s, 1, !0);
      return (a.translate(0, o / 2, 0), a.toNonIndexed());
    });
function Bs(t, o, s, a = 0) {
  const i = new eo(o[0] - t[0], o[1] - t[1], o[2] - t[2]),
    n = i.length() || 1e-6,
    e = new Ft().setFromUnitVectors(ac, i.clone().divideScalar(n));
  return (
    a && e.multiply(new Ft().setFromAxisAngle(ac, a)),
    new O0().compose(new eo((t[0] + o[0]) / 2, (t[1] + o[1]) / 2, (t[2] + o[2]) / 2), e, new eo(s, n, s))
  );
}
const po = (t, o, s, a, i, n = 4, e) => it(t, Vs(n), Bs(o, s, a), i, e);
function ze(t, o, s, a, i, n = {}) {
  const e = Math.cos(t.yaw),
    c = Math.sin(t.yaw),
    r = new eo(e * 0.543 - c * 0.543, 0.642, c * 0.543 + e * 0.543),
    l = new eo(s[0] - o[0], s[1] - o[1], s[2] - o[2]).normalize(),
    f = new eo().crossVectors(l, r);
  (f.lengthSq() < 1e-6 && f.set(1, 0, 0), f.normalize().multiplyScalar(a / 2));
  const h = [o[0] - f.x, o[1] - f.y, o[2] - f.z],
    d = [o[0] + f.x, o[1] + f.y, o[2] + f.z],
    u = [s[0] - f.x, s[1] - f.y, s[2] - f.z],
    p = [s[0] + f.x, s[1] + f.y, s[2] + f.z],
    m = Ne([
      [h, d, p],
      [h, p, u],
    ]);
  it(t, cc(m, [r.x, r.y, r.z]), null, i, { noShade: !0, ...n });
}
function Ss(t, o, s, a, i, n, e = [1, 1, 1], c = 0) {
  const r = new Ft().setFromUnitVectors(ac, new eo(a, i, n).normalize());
  return (
    c && r.multiply(new Ft().setFromAxisAngle(ac, c)),
    new O0().compose(new eo(t, o, s), r, new eo(...e))
  );
}
function ii(t) {
  for (const o of Object.values(t.attributes))
    for (let s = 0; s < o.count; s += 3)
      for (let a = 0; a < o.itemSize; a++) {
        const i = (s + 1) * o.itemSize + a,
          n = (s + 2) * o.itemSize + a,
          e = o.array[i];
        ((o.array[i] = o.array[n]), (o.array[n] = e));
      }
  (t.deleteAttribute('normal'), t.computeVertexNormals());
}
function xh(t) {
  const o = t.attributes.position,
    s = t.attributes.normal,
    a = new Map(),
    i = (n) => `${Math.round(o.getX(n) * 1e4)}|${Math.round(o.getY(n) * 1e4)}|${Math.round(o.getZ(n) * 1e4)}`;
  for (let n = 0; n < o.count; n++) {
    const e = i(n),
      c = a.get(e) || [0, 0, 0];
    ((c[0] += s.getX(n)), (c[1] += s.getY(n)), (c[2] += s.getZ(n)), a.set(e, c));
  }
  for (let n = 0; n < o.count; n++) {
    const e = a.get(i(n)),
      c = Math.hypot(e[0], e[1], e[2]) || 1;
    s.setXYZ(n, e[0] / c, e[1] / c, e[2] / c);
  }
  return t;
}
function Ne(t, o) {
  const s = [];
  for (const i of t) for (const n of i) s.push(...n);
  const a = new Dt();
  return (
    a.setAttribute('position', new J0(s, 3)),
    o && a.setAttribute('uv', new J0(o.flat(2), 2)),
    a.computeVertexNormals(),
    a
  );
}
function cc(t, o) {
  const s = t.attributes.normal;
  return (s.getX(0) * o[0] + s.getY(0) * o[1] + s.getZ(0) * o[2] < 0 && ii(t), t);
}
function Mh(t, o) {
  const s = t.attributes.position,
    a = t.attributes.normal;
  for (let i = 0; i < s.count; i += 3) {
    if (a.getX(i) * o[0] + a.getY(i) * o[1] + a.getZ(i) * o[2] >= 0) continue;
    const n = [s.getX(i + 1), s.getY(i + 1), s.getZ(i + 1)];
    (s.setXYZ(i + 1, s.getX(i + 2), s.getY(i + 2), s.getZ(i + 2)), s.setXYZ(i + 2, n[0], n[1], n[2]));
  }
  return (t.deleteAttribute('normal'), t.computeVertexNormals(), t);
}
function Mn(t, o, s, a = null, i = !0) {
  const n = [],
    e = [],
    c = i ? o.length : o.length - 1;
  for (let l = 0; l < c; l++) {
    const f = o[l],
      h = o[(l + 1) % o.length];
    (n.push([t, f, h]), a && e.push([a(t), a(f), a(h)]));
  }
  const r = Ne(n, a ? e : null);
  return cc(r, s);
}
function d1(t, o, s, a) {
  const i = t.length,
    n = t[0].length,
    e = [],
    c = [],
    r = [],
    l = [];
  for (let x = 0; x < i; x++)
    for (let g = 0; g < n; g++)
      (e.push(...t[x][g]), c.push(...(o ? o[x][g] : [0, 0])), r.push(s ? s[x][g] : 1));
  const f = Math.floor((i - 1) / 2),
    h = Math.floor((n - 1) / 2),
    d = t[f][h],
    u = t[f][h + 1],
    p = t[f + 1][h],
    m = new eo().crossVectors(
      new eo(u[0] - d[0], u[1] - d[1], u[2] - d[2]),
      new eo(p[0] - d[0], p[1] - d[1], p[2] - d[2]),
    ),
    M = m.x * a[0] + m.y * a[1] + m.z * a[2] < 0;
  for (let x = 0; x < i - 1; x++)
    for (let g = 0; g < n - 1; g++) {
      const y = x * n + g,
        k = y + 1,
        w = y + n,
        S = w + 1;
      M ? l.push(y, w, k, k, w, S) : l.push(y, k, w, k, S, w);
    }
  const b = new Dt();
  return (
    b.setAttribute('position', new J0(e, 3)),
    b.setAttribute('uv', new J0(c, 2)),
    b.setAttribute('ao', new J0(r, 1)),
    b.setIndex(l),
    b.computeVertexNormals(),
    b.toNonIndexed()
  );
}
function bh(t, o, s, a = null) {
  const i = [],
    n = [],
    e = [],
    c = s + 1,
    r = new eo(),
    l = new eo(),
    f = new eo(),
    h = new eo();
  t.forEach((p, m) => {
    const M = t[Math.max(0, m - 1)],
      b = t[Math.min(t.length - 1, m + 1)];
    (r.set(b[0] - M[0], b[1] - M[1], b[2] - M[2]).normalize(),
      h.set(Math.abs(r.y) > 0.9 ? 1 : 0, Math.abs(r.y) > 0.9 ? 0 : 1, 0),
      l.crossVectors(r, h).normalize(),
      f.crossVectors(r, l));
    for (let x = 0; x <= s; x++) {
      const g = (x / s) * Nn,
        y = Math.cos(g) * o[m],
        k = Math.sin(g) * o[m];
      (i.push(p[0] + l.x * y + f.x * k, p[1] + l.y * y + f.y * k, p[2] + l.z * y + f.z * k),
        n.push(a ? a[m] : 1));
    }
  });
  for (let p = 0; p < t.length - 1; p++)
    for (let m = 0; m < s; m++) {
      const M = p * c + m,
        b = M + 1,
        x = M + c,
        g = x + 1;
      e.push(M, b, x, b, g, x);
    }
  const d = new Dt();
  (d.setAttribute('position', new J0(i, 3)),
    d.setAttribute('ao', new J0(n, 1)),
    d.setIndex(e),
    d.computeVertexNormals());
  const u = d.attributes.normal;
  for (let p = 0; p < t.length; p++) {
    const m = p * c,
      M = m + s,
      b = u.getX(m) + u.getX(M),
      x = u.getY(m) + u.getY(M),
      g = u.getZ(m) + u.getZ(M),
      y = Math.hypot(b, x, g) || 1;
    (u.setXYZ(m, b / y, x / y, g / y), u.setXYZ(M, b / y, x / y, g / y));
  }
  return d.toNonIndexed();
}
function fi(t, o, s = 0) {
  const a = t.map(([n, e]) => new Os(n, e));
  return new fr(a, o, s).toNonIndexed();
}
function p1(t, o, s, a, i, n, e, c = 0.2) {
  const r = Math.sin(a),
    l = Math.cos(a),
    f = [t, o, s],
    h = [t + r * e, o + i * 0.48, s + l * e],
    d = [t + r * e * c, o + i, s + l * e * c],
    u = (w, S) =>
      [0, 1, 2].map((A) => {
        const D = a + (A * Nn) / 3;
        return [w[0] + Math.sin(D) * S, w[1], w[2] + Math.cos(D) * S];
      }),
    p = u(f, n),
    m = u(h, n * 0.66),
    M = [];
  for (let w = 0; w < 3; w++) {
    const S = (w + 1) % 3;
    M.push([p[w], p[S], m[S]], [p[w], m[S], m[w]], [m[w], m[S], d]);
  }
  const b = Ne(M),
    x = b.attributes.normal.getX(0),
    g = b.attributes.normal.getZ(0),
    y = (p[0][0] + p[1][0]) / 2 - t,
    k = (p[0][2] + p[1][2]) / 2 - s;
  return (x * y + g * k < 0 && ii(b), b);
}
const hi = (t) => Math.atan2(-Math.cos(t), -Math.sin(t));
function wh(t, o, s, a, i, n = 0) {
  const e = Math.max(0, Math.min(3, i | 0)),
    c = lh[e],
    r = e === 3,
    l = mr(t, o, s, hi(a)),
    f = l.low,
    h = l.mid,
    d = l.high,
    u = n | 0,
    p = tt(4049 + u * 7919 + e * 613),
    m = 1.5 + (p() - 0.5) * 0.06,
    M = 1.06,
    b = 1.04 + (p() - 0.5) * 0.03,
    x = u % 2 ? 1 : -1,
    g = (u + e) % 3,
    y = ch;
  l.shade = (G, U) => (U < -0.6 ? 0.72 : 1);
  const k = d ? 6 : h ? 4 : 2,
    w = Array.from({ length: k + 1 }, (G, U) => -b + (2 * b * U) / k),
    S = (4 * b) / k,
    A = (G) => {
      const U = Math.sin((Math.PI * (G + b)) / S);
      return U * U;
    },
    D = (G) => 1 - Math.pow(Math.min(1, Math.abs(G) / b), 4),
    I = Math.hypot(M, m),
    z = m / I,
    P = M / I,
    v = (G, U, i0, r0 = 0) => {
      const p0 = D(i0),
        y0 = A(i0) * p0,
        S0 = c.sag * Math.sin(Math.PI * U) * p0 + 0.1 * U * U * y0,
        $0 = 0.045 * U ** 4 * p0 * (1 - y0),
        G0 = M * U + $0 - z * (S0 - r0),
        q0 = m * (1 - U) + 0.02 * U - P * (S0 - r0) + 0.1 * U ** 3 * y0;
      return [G * G0, q0, i0];
    },
    T = [0.54 + p() * 0.26, 0.54 + p() * 0.26],
    C = p(),
    L = (G, U, i0) => [T[G > 0 ? 1 : 0] + (i0 + b) / y, C + (I * (1 - U)) / y],
    $ = (G, U) => 1.02 - 0.06 * G - 0.1 * A(U) * G * G - 0.08 * go(0.7, 1, G),
    X = (G, U, i0, r0 = () => 0, p0 = (S0) => S0, y0 = 1) => {
      const S0 = [],
        $0 = [],
        G0 = [];
      for (const q0 of U) {
        const lt = [],
          j0 = [],
          Tt = [];
        for (const St of i0) {
          const Gt = p0(q0, St);
          (lt.push(v(G, Gt, St, r0(Gt, St))), j0.push(L(G, Gt, St)), Tt.push($(Gt, St) * y0));
        }
        (S0.push(lt), $0.push(j0), G0.push(Tt));
      }
      return d1(S0, $0, G0, [G * z, P, 0]);
    },
    E = [-1, 1].map((G) => l.dot(G, 0) > -0.62),
    N = (G) => E[G > 0 ? 1 : 0],
    q = l.dot(0, 1) > -0.55;
  l.dot(0, -1) > -0.55;
  const O = f ? 1 : 0.86,
    _ = (G) => (d ? (N(G) && !r ? [0, 0.3, 0.6, O] : [0, 0.55, O]) : h ? [0, 0.45, O] : [0, 0.5, 1]);
  for (const G of [-1, 1]) {
    const U = N(G),
      i0 = _(G);
    if (
      (it(l, X(G, i0, w), null, c.cloth, { sheet: 'tent' }),
      f ||
        it(
          l,
          X(
            G,
            [O, 1],
            w,
            () => 0,
            (r0) => r0,
            0.94,
          ),
          null,
          c.hem,
          { sheet: 'tent' },
        ),
      !(!U || f))
    ) {
      if (
        (e === 1
          ? it(
              l,
              X(
                G,
                [0, 0.2],
                w,
                (r0) => 0.03 - 0.03 * r0,
                (r0, p0) => (r0 > 0.1 ? 0.15 + 0.08 * A(p0) : 0),
              ),
              null,
              c.collar,
              { sheet: 'tent' },
            )
          : e === 2 &&
            it(
              l,
              X(G, [0.42, 0.55], w, () => 0.008),
              null,
              c.stripe,
              { sheet: 'tent', k: 0.98 },
            ),
        d && (e === 2 || (e === 0 && G === -x)))
      ) {
        const r0 = (p() - 0.5) * b * 0.9,
          p0 = 0.5 + p() * 0.14,
          y0 = 0.2,
          S0 = 0.12,
          $0 = e === 2 ? c.patch : c.cloth,
          G0 = [
            [p0, r0 - y0],
            [p0, r0 + y0],
            [p0 + S0, r0 + y0 * 1.05],
            [p0 + S0, r0 - y0 * 0.95],
          ].map(([j0, Tt]) => v(G, j0, Tt, 0.018)),
          q0 = (j0) => [0.71 + ((j0[2] - r0 + y0) / y) * 1, 0.41 + (j0[1] - 0.2) / y],
          lt = Ne(
            [
              [G0[0], G0[1], G0[2]],
              [G0[0], G0[2], G0[3]],
            ],
            [
              [q0(G0[0]), q0(G0[1]), q0(G0[2])],
              [q0(G0[0]), q0(G0[2]), q0(G0[3])],
            ],
          );
        it(l, cc(lt, [G * z, P, 0]), null, $0, { sheet: 'tent', k: e === 2 ? 0.95 : 0.9 });
      }
      if (r && d) {
        const r0 = [];
        for (let y0 = 0; y0 < 10; y0++) {
          const S0 = -b + (2 * b * (y0 - 0.25)) / 10,
            $0 = -b + (2 * b * (y0 + 1.25)) / 10,
            G0 = (S0 + $0) / 2 + (((y0 * 7) % 3) - 1) * 0.03,
            q0 = (St) => Math.max(-b, Math.min(b, St)),
            lt = v(G, 0.86, q0(S0), 0.02),
            j0 = v(G, 0.86, q0($0), 0.02),
            Tt = v(G, y0 % 2 ? 0.99 : 0.95, q0(G0), 0.045);
          r0.push([lt, j0, Tt]);
        }
        it(
          l,
          cc(Ne(r0), [G * z, P * 0.3, 0]),
          null,
          (y0, S0, $0, G0, q0, lt, j0) => j0.copy(Xt(ft.furLight)).lerp(Xt(ft.fur), go(0.4, 0.05, S0)),
          { flat: !0 },
        );
      }
    }
  }
  const V = (G) => [0.5 + G[0] / y, 0.2 + G[1] / y],
    R = (G, U) => v(G, 0.5, U);
  {
    const G = -b,
      U = f
        ? [v(-1, 1, G), [0, m, G], v(1, 1, G), [0, 0.1, G]]
        : [v(-1, 1, G), R(-1, G), [0, m, G], R(1, G), v(1, 1, G), [0, 0.1, G]];
    it(l, Mn([0, m * 0.36, G - c.bulge], U, [0, 0, -1], V), null, c.cloth, { sheet: 'tent', k: 0.96 });
  }
  const F = b,
    W = (G) => {
      const U = f
        ? [[0, m, F], v(G, 1, F), [-G * 0.02, 0.03, F]]
        : [[0, m, F], R(G, F), v(G, 1, F), [G * 0.45, 0.07, F], [-G * 0.02, 0.03, F]];
      it(l, Mn([G * 0.3, 0.55, F + c.bulge * 0.6], U, [0, 0, 1], V), null, c.cloth, {
        sheet: 'tent',
        k: 0.98,
      });
    };
  if ((W(-x), !(q || d))) W(x);
  else {
    const G = [x * 0.6, 0.64, F + 0.05],
      U = [[0, m, F + 0.01], R(x, F + 0.01), v(x, 1, F + 0.01), [x * 0.8, 0.02, F + 0.04], G];
    it(l, Mn([x * 0.6, 0.6, F + 0.04], U, [0, 0, 1], V), null, c.roll, { sheet: 'tent', k: 0.86 });
    const i0 = [
        [0, m - 0.03, F + 0.035],
        [x * 0.31, 1.12, F + 0.07],
        G,
        [x * 0.72, 0.3, F + 0.075],
        [x * 0.82, 0.04, F + 0.06],
      ],
      r0 = f ? [0.03, 0.09, 0.06] : [0.025, 0.06, 0.088, 0.072, 0.06],
      p0 = f ? [i0[0], i0[2], i0[4]] : i0;
    if (
      (it(l, bh(p0, r0, f ? 3 : 4, f ? [0.95, 1, 0.85] : [0.95, 1, 1, 0.95, 0.85]), null, c.roll, {
        k: 0.97,
      }),
      d &&
        it(
          l,
          Vs(5),
          Bs([G[0] - x * 0.03, G[1] + 0.06, G[2]], [G[0] + x * 0.03, G[1] - 0.06, G[2]], 0.1),
          ft.ropeDark,
        ),
      f)
    ) {
      const y0 = Mn(
        [x * 0.3, 0.5, F - 0.04],
        [
          [0, m - 0.05, F - 0.04],
          [x * 0.62, 0.62, F - 0.04],
          [x * 0.78, 0.02, F - 0.04],
          [0, 0.02, F - 0.04],
        ],
        [0, 0, 1],
      );
      it(l, y0, null, ft.inDeep, { noShade: !0 });
    } else {
      const y0 = d ? b / 3 : 0,
        S0 = w.filter((j0) => j0 >= y0 - 1e-6),
        $0 = (j0, Tt, St, Gt, Rt, zn, Yt) =>
          Yt.copy(Xt(ft.inDeep)).lerp(Xt(ft.inNear), go(y0, b, St) * (0.5 + 0.5 * go(1.2, 0.2, Tt)));
      for (const j0 of [-1, 1]) {
        const Tt = [..._(j0), ...(O < 1 ? [1] : [])].map((St) => S0.map((Gt) => v(j0, St, Gt, -0.006)));
        it(l, d1(Tt, null, null, [-j0 * z, -P, 0]), null, $0, { noShade: !0 });
      }
      const G0 = (j0) => [..._(j0), ...(O < 1 ? [1] : [])],
        q0 = [
          ...G0(-1)
            .slice()
            .reverse()
            .map((j0) => v(-1, j0, y0, -0.03)),
          ...G0(1)
            .slice(1)
            .map((j0) => v(1, j0, y0, -0.03)),
        ];
      it(l, Mn([0, 0.45, y0], q0, [0, 0, 1], null, !1), null, ft.inDeep, { noShade: !0 });
      const lt = M - 0.16;
      (it(
        l,
        Mn(
          [0, 0.012, (y0 + b) / 2],
          [
            [-lt, 0.012, y0],
            [lt, 0.012, y0],
            [lt, 0.012, b],
            [-lt, 0.012, b],
          ],
          [0, 1, 0],
        ),
        null,
        ft.floor,
        { noShade: !0 },
      ),
        g !== 1
          ? it(l, u1(5), In(x * 0.4, 0.1, b - 0.33, 0, 0, Math.PI / 2, 0.095, 0.56, 0.095), ih[u % 3], {
              k: 0.8,
            })
          : V1(l, 0.42, 0.34, 0.36, x * 0.42, 0.17, b - 0.42, 7229492, { k: 0.75 }, 0.2));
    }
  }
  const n0 = b + 0.035,
    c0 = f ? 3 : 4;
  for (const G of [-n0, n0]) {
    for (const U of [-1, 1]) {
      const i0 = [U * M * 1.03, 0, G],
        r0 = [0, m + 0.02, G],
        p0 = [r0[0] - i0[0], r0[1] - i0[1]],
        y0 = Math.hypot(p0[0], p0[1]),
        S0 = 0.3 + (U > 0 ? 0.02 : -0.02);
      po(l, i0, [r0[0] + (p0[0] / y0) * S0, r0[1] + (p0[1] / y0) * S0, G], 0.03, ft.pole, c0);
    }
    d && it(l, Vs(5), Bs([0, m - 0.03, G], [0, m + 0.1, G], 0.06), ft.ropeDark);
  }
  po(l, [0, m + 0.035, -b - 0.16], [0, m + 0.035, b + 0.16], 0.034, ft.poleDark, c0);
  const o0 = (G) => it(l, re(0.035, 0.16, 3), In(G[0], -0.02, G[2], 0, 0.5, 0), ft.peg, { flat: !0 }),
    e0 = w.filter((G, U) => U % 2 === 0 && Math.abs(G) < b - 0.001);
  for (const G of [-1, 1]) {
    if (f && !N(G)) continue;
    const U = f ? [0] : e0.length ? e0 : [0];
    if (!(!d && !N(G))) {
      for (const i0 of U) {
        const r0 = v(G, 0.45, i0, 0.01),
          p0 = [G * 1.5, 0.06, i0 * 1.04];
        (ze(l, r0, p0, 0.028, ft.rope), o0(p0));
      }
      if (d && N(G)) for (const i0 of [-b, b]) o0([G * (M + 0.06), 0, i0]);
    }
  }
  if (!f) {
    const G = [0, m + 0.06, -n0 - 0.02],
      U = [0, 0.06, -b - 0.5];
    (ze(l, G, U, 0.028, ft.rope), o0(U));
  }
  const d0 = ((G) => [x * M * 1.03 * (1 - G / (m + 0.02)), G, n0])(1.2),
    b0 = [x * 0.5, 1.26, n0 + 0.27],
    B = [x * 0.5, 0.96, n0 + 0.27];
  if (
    (po(l, d0, b0, 0.018, ft.poleDark, 3),
    ze(l, b0, [B[0], B[1] + 0.14, B[2]], 0.018, ft.iron),
    it(l, re(0.1, 0.08, 4), In(B[0], B[1] + 0.1, B[2], 0, Math.PI / 4, 0), ft.iron, { flat: !0 }),
    V1(l, 0.13, 0.025, 0.13, B[0], B[1] - 0.11, B[2], ft.ironLight),
    d)
  )
    for (const G of [-1, 1]) {
      const U = l.dot(0, 1) >= 0 ? 1 : -1;
      ze(
        l,
        [B[0] + 0.055 * G, B[1] - 0.1, B[2] + 0.055 * U],
        [B[0] + 0.055 * G, B[1] + 0.1, B[2] + 0.055 * U],
        0.016,
        ft.iron,
      );
    }
  if (!f) {
    const G = N(-x) ? -x : x,
      U = G * (M + 0.2),
      i0 = b * 0.42;
    if (g === 0)
      it(
        l,
        u1(6),
        In(U, 0.12, i0, Math.PI / 2, 0, 0, 0.12, 0.66, 0.12),
        (r0, p0, y0, S0, $0, G0, q0) =>
          q0.copy(Xt(Math.abs(G0) > 0.8 ? 8020024 : e === 3 ? 9075302 : 11047002)),
        { k: 0.95 },
      );
    else if (g === 1)
      it(
        l,
        fi(
          [
            [0.15, 0],
            [0.19, 0.15],
            [0.11, 0.34],
            [0.05, 0.42],
            [0.08, 0.47],
          ],
          5,
        ),
        In(U - G * 0.04, 0, i0, 0, 0, -G * 0.18),
        10259042,
        { k: 0.95 },
      );
    else
      for (let r0 = 0; r0 < 3; r0++) {
        const p0 = 0.07 + (r0 === 2 ? 0.11 : 0),
          y0 = r0 === 2 ? 0 : (r0 - 0.5) * 0.14;
        it(
          l,
          u1(3),
          In(U + G * y0, p0, i0 + (r0 - 1) * 0.04, Math.PI / 2, 0.15 * (r0 - 1), 0, 0.065, 0.62, 0.065),
          (S0, $0, G0, q0, lt, j0, Tt) => Tt.copy(Xt(Math.abs(j0) > 0.8 ? 12623984 : 6966324)),
          { flat: !0, weld: !0 },
        );
      }
  }
  if (r) {
    for (const G of [-1, 1]) {
      const U = N(G),
        i0 = w,
        r0 = i0.map(
          (q0, lt) =>
            0.4 +
            0.1 * Math.sin(lt * 2.3 + G * 1.7 + u * 1.3) * (f ? 0 : 1) +
            0.06 * Math.sin(lt * 5.1 + u) * (d ? 1 : 0) -
            0.05 * A(q0),
        ),
        p0 = (q0) => 1 - Math.pow(Math.min(1, Math.abs(q0) / b), 6) * 0.85,
        y0 = f
          ? [
              [0, 0.1],
              [1, 0.035],
              [1.08, 0],
            ]
          : U && d && !h
            ? [
                [0, 0.11],
                [1, 0.05],
                [1.09, 0],
              ]
            : [
                [0, 0.11],
                [1, 0.04],
                [1.09, 0],
              ],
        S0 = [],
        $0 = [];
      for (const [q0, lt] of y0) {
        const j0 = [],
          Tt = [];
        (i0.forEach((St, Gt) => {
          const Rt = q0 * r0[Gt],
            zn = p0(St);
          let Yt = v(G, Math.min(1, Rt), St, lt * zn);
          (q0 === 0 && (Yt = [0, m + 0.13 * zn, St]), j0.push(Yt), Tt.push(q0 > 1 ? 0.8 : 1 - 0.06 * q0));
        }),
          S0.push(j0),
          $0.push(Tt));
      }
      const G0 = (q0, lt, j0, Tt, St, Gt, Rt) =>
        Rt.copy(Xt(ft.snow)).lerp(Xt(ft.snowShade), go(0.55, -0.1, St) * 0.8);
      it(l, d1(S0, null, $0, [G * z, P, 0]), null, G0, { noShade: !0 });
    }
    for (const G of [-n0, n0])
      it(l, re(0.11, 0.07, 4), In(0, m + 0.1, G, 0, Math.PI / 4, 0), ft.snow, { flat: !0, noShade: !0 });
  }
  return { ...l.out, lamp: l.world(B) };
}
function yh(t, o, s, a, i) {
  const n = Math.max(0, Math.min(3, i | 0)),
    e = n === 3,
    c = mr(t, o, s, hi(a)),
    r = c.low;
  c.mid;
  const l = c.high;
  c.shade = (k, w) => (w < -0.6 ? 0.72 : 0.86 + 0.14 * go(0, 1, k));
  const f = c.seen(0, 1) ? 1 : -1,
    h = 1.6,
    d = 0.74;
  for (const k of [-1, 1]) {
    if ((po(c, [k * d, 0, 0], [k * (d + 0.02), h - 0.06, 0], 0.04, ft.pole, l ? 5 : r ? 3 : 4), !r))
      for (const w of [-1, 1])
        po(c, [k * (d + 0.02), h - 0.1, 0], [k * (d + 0.03), h + 0.13, w * 0.08], 0.022, ft.pole, 3);
    l && it(c, Vs(5), Bs([k * (d + 0.02), h - 0.09, 0], [k * (d + 0.02), h + 0.03, 0], 0.058), ft.ropeDark);
  }
  (po(c, [-0.88, h, 0], [0.88, h + 0.015, 0], 0.035, ft.poleDark, r ? 3 : 4),
    r || po(c, [-d, 0.5, 0], [d, 0.52, 0], 0.028, ft.pole, 3));
  const u = -0.66,
    p = -0.08,
    m = 0.58,
    M = h - 0.08,
    b = (u + p) / 2,
    x = (m + M) / 2;
  r ||
    (po(c, [u - 0.03, M, 0.03], [p + 0.03, M, 0.03], 0.018, ft.pole, 3),
    po(c, [u - 0.03, m, 0.03], [p + 0.03, m, 0.03], 0.018, ft.pole, 3),
    po(c, [u, m - 0.05, 0.03], [u, h + 0.04, 0.03], 0.018, ft.pole, 3),
    po(c, [p, m - 0.05, 0.03], [p, h + 0.04, 0.03], 0.018, ft.pole, 3));
  {
    const k = (p - u) / 2 - 0.05,
      w = (M - m) / 2 - 0.05,
      A = (
        r
          ? [
              [0, 1],
              [0.9, 0.75],
              [0.8, -0.9],
              [-0.8, -0.9],
              [-0.9, 0.75],
            ]
          : [
              [0, 1],
              [0.55, 0.78],
              [0.95, 0.92],
              [0.7, 0.1],
              [0.92, -0.95],
              [0.25, -0.72],
              [-0.25, -0.72],
              [-0.92, -0.95],
              [-0.7, 0.1],
              [-0.95, 0.92],
              [-0.55, 0.78],
            ]
      ).map(([I, z]) => [b + I * k, x + z * w, 0.03]),
      D = (I, z, P, v, T, C, L) => {
        const $ = Math.hypot((I - b) / k, (z - x) / w);
        L.copy(Xt(e ? 14208184 : ft.hide)).lerp(Xt(ft.hideDark), go(0.4, 1, $) * 0.85);
      };
    if (
      (it(c, Mn([b, x, 0.035], A, [0, 0, 1]), null, D, { noShade: !0, k: 0.97 }),
      it(c, Mn([b, x, 0.025], A, [0, 0, -1]), null, D, { noShade: !0, k: 0.82 }),
      l)
    )
      for (const I of [2, 4, 7, 9]) {
        const z = A[I],
          P = [z[0] < b ? u : p, z[1] > x ? M : m, 0.03];
        ze(c, z, P, 0.018, ft.rope);
      }
  }
  {
    const S = h + 0.045,
      A = e ? ft.furLight : n === 2 ? 9071178 : ft.fur;
    for (const D of [1, -1]) {
      const I = [0.02, S, D * 0.03],
        z = [0.4, S, D * 0.03],
        P = (0.02 + 0.4) / 2,
        T = (
          r
            ? [
                [0.02 - 0.03, 0.98],
                [P, 1.12],
                [P + 0.02, 0.86],
                [0.4 + 0.03, 1],
              ]
            : [
                [0.02 - 0.04, 0.96],
                [0.02 + 0.06, 1.14],
                [P - 0.03, 1.1],
                [P + 0.01, 0.84],
                [P + 0.05, 1.1],
                [0.4 - 0.05, 1.13],
                [0.4 + 0.04, 0.98],
              ]
        ).map(([$, X]) => [$, X, D * 0.085]),
        C = [];
      for (let $ = 0; $ < T.length - 1; $++) C.push([$ < T.length / 2 ? I : z, T[$], T[$ + 1]]);
      C.push([I, T[Math.floor((T.length - 1) / 2)], z]);
      const L = Ne(C);
      it(
        c,
        Mh(L, [0, 0, D]),
        null,
        ($, X, E, N, q, O, _) => _.copy(Xt(A)).multiplyScalar(0.72 + 0.28 * go(0.9, 1.6, X)),
        { flat: !0 },
      );
    }
  }
  const g = r
    ? [[0.2, 0.4]]
    : [
        [0.1, 0.42],
        [0.27, 0.36],
      ];
  for (const [k, w] of g) {
    const S = [k, 0, f * w],
      A = [k + 0.03, h, f * 0.05],
      D = [A[0] - S[0], A[1] - S[1], A[2] - S[2]],
      I = Math.hypot(...D),
      z = D.map((T) => T / I),
      P = 2.08,
      v = [S[0] + z[0] * P, S[1] + z[1] * P, S[2] + z[2] * P];
    (po(c, S, v, 0.02, 8018490, 3),
      it(c, re(0.045, 0.24, 4), Ss(v[0], v[1] - 0.02, v[2], z[0], z[1], z[2], [1, 1, 0.45]), 12107974, {
        flat: !0,
      }),
      l &&
        it(
          c,
          re(0.05, 0.14, 3),
          Ss(v[0] - z[0] * 0.02, v[1] - z[1] * 0.02 - 0.02, v[2] - z[2] * 0.02, -z[0], -z[1], -z[2]),
          11024938,
          { flat: !0 },
        ));
  }
  if (l) {
    const w = f * 0.32,
      S = f * 0.08,
      A = [0, 0.25, 0.5, 0.75, 1].map((D) => [
        -0.5 - 0.14 * Math.sin(Math.PI * D) + 0.04 * D,
        0.04 + D * 1.36,
        w + (S - w) * D,
      ]);
    for (let D = 0; D < 4; D++) po(c, A[D], A[D + 1], 0.018, 5911584, 3);
    ze(c, A[0], A[4], 0.014, 14208176);
  }
  const y = r ? [0.62] : [0.47, 0.6];
  if (n === 0)
    for (const k of y)
      it(
        c,
        re(0.07, 0.3, 4),
        Ss(k, h - 0.02, 0.04, 0, -1, 0),
        (w, S, A, D, I, z, P) => P.copy(Xt(6982202)).lerp(Xt(10138708), go(h - 0.1, h - 0.3, S)),
        { flat: !0 },
      );
  else if (n === 1)
    for (const k of y)
      it(
        c,
        new xe(1, 0),
        In(k, h - 0.22, 0.04, 0, 0.2, 0, 0.055, 0.19, 0.03),
        (w, S, A, D, I, z, P) => P.copy(Xt(I > 0.2 ? 5595242 : 11187382)),
        { flat: !0 },
      );
  else if (n === 2)
    for (const k of y)
      for (let w = 0; w < (r ? 2 : 3); w++)
        it(
          c,
          re(0.04, 0.12, 3),
          Ss(k + (w % 2) * 0.02, h - 0.04 - w * 0.11, 0.04, 0, -1, 0),
          w % 2 ? 12071966 : 13650466,
          { flat: !0 },
        );
  else {
    for (const k of [-0.8, 0.45, 0.62, 0.85].slice(r ? 2 : 0))
      it(c, re(0.025, 0.12 + (Math.abs(k * 7) % 1) * 0.1, 3), Ss(k, h - 0.03, 0, 0, -1, 0), 13032687, {
        flat: !0,
        noShade: !0,
      });
    V1(c, 1.72, 0.04, 0.09, 0, h + 0.055, 0, ft.snow, { noShade: !0 });
  }
  return c.out;
}
function gh(t, o, s, a, i, n, e, c, r) {
  const l = tt(e),
    f = c ? hh : fh,
    h = l() * Nn,
    d = -r[1],
    u = r[0],
    p = 1.25 + l() * 0.25,
    m = (l() - 0.5) * 0.5,
    M = (T, C) => [o + d * T * p + r[0] * C, s + u * T * p + r[1] * C],
    b = [],
    x = [];
  for (let T = 0; T < n; T++) {
    const C = h + (T / n) * Nn,
      L = 0.82 + l() * 0.36,
      $ = Math.cos(C) * a * L,
      X = Math.sin(C) * a * L * 0.8,
      [E, N] = M($, X),
      [q, O] = M($ * 0.84, X * 0.78);
    (b.push([E, -0.03, N]), x.push([q, i * (0.48 + l() * 0.22) + m * $, O]));
  }
  const [g, y] = M((l() - 0.5) * a * 0.9, (l() - 0.5) * a * 0.5),
    k = [g, i * (0.85 + l() * 0.15) + m * (g - o) * 0.5, y],
    w = [],
    S = [],
    A = (T) => Xt(f[T]);
  for (let T = 0; T < n; T++) {
    const C = (T + 1) % n;
    w.push([b[T], b[C], x[C]], [b[T], x[C], x[T]]);
    const L = l();
    S.push(A(L < 0.4 ? 1 : 2), A(L < 0.7 ? 2 : 3));
  }
  for (let T = 0; T < n; T++) {
    const C = (T + 1) % n;
    (w.push([k, x[T], x[C]]), S.push(c ? Xt(uh[T % 3]) : A(l() < 0.35 ? 4 : 3)));
  }
  const D = Ne(w),
    I = D.attributes.normal,
    z = D.attributes.position,
    P = new Float32Array(z.count * 3),
    v = Xt(2235416);
  for (let T = 0; T < w.length; T++) {
    const C = T * 3,
      L = (z.getX(C) + z.getX(C + 1) + z.getX(C + 2)) / 3 - o,
      $ = (z.getY(C) + z.getY(C + 1) + z.getY(C + 2)) / 3 - i * 0.3,
      X = (z.getZ(C) + z.getZ(C + 1) + z.getZ(C + 2)) / 3 - s;
    if (I.getX(C) * L + I.getY(C) * $ + I.getZ(C) * X < 0)
      for (const E of [z, I]) {
        const N = [E.getX(C + 1), E.getY(C + 1), E.getZ(C + 1)];
        (E.setXYZ(C + 1, E.getX(C + 2), E.getY(C + 2), E.getZ(C + 2)), E.setXYZ(C + 2, ...N));
      }
  }
  (D.deleteAttribute('normal'), D.computeVertexNormals());
  for (let T = 0; T < w.length; T++) {
    const C = T * 3,
      L = S[T].clone(),
      $ = I.getX(C) * r[0] + I.getZ(C) * r[1],
      X = T >= 2 * n;
    $ > 0.25 && L.lerp(v, (X ? 0.35 : 0.6) * go(0.25, 0.9, $));
    for (let E = 0; E < 3; E++)
      ((P[(C + E) * 3] = L.r), (P[(C + E) * 3 + 1] = L.g), (P[(C + E) * 3 + 2] = L.b));
  }
  (D.setAttribute('color', new At(P, 3)), it(t, D, null, null, { weld: !0 }));
}
function kh(t, o, s, a) {
  const i = Math.max(0, Math.min(3, a | 0)),
    n = i === 3,
    e = mr(t, o, s, 0),
    c = e.low,
    r = e.mid,
    l = e.high;
  e.shade = (M, b) => (b < -0.6 ? 0.7 : 1);
  const f = Math.floor(Math.abs(o * 31.7 + s * 17.3)) % 997,
    h = l ? 8 : r ? 7 : 6,
    d = l ? 5 : 4,
    u = tt(311 + f);
  for (let M = 0; M < h; M++) {
    const b = (M / h) * Nn + u() * 0.25,
      x = 0.54 + u() * 0.04,
      g = Math.cos(b) * x,
      y = Math.sin(b) * x,
      k = 0.15 + u() * 0.04 + (l ? 0 : 0.02),
      w = 0.11 + u() * 0.07;
    gh(e, g, y, k, w, d, 977 + f * 13 + M * 71, n, [-Math.cos(b), -Math.sin(b)]);
  }
  if (!c) {
    const M = Array.from({ length: 7 }, (b, x) => {
      const g = (x / 7) * Nn + 0.3;
      return [Math.cos(g) * 0.4, 0.015, Math.sin(g) * 0.4];
    });
    it(
      e,
      Mn([0, 0.04, 0], M, [0, 1, 0]),
      null,
      (b, x, g, y, k, w, S) => S.copy(Xt(10105878)).lerp(Xt(4603964), go(0.02, 0.2, Math.hypot(b, g))),
      { noShade: !0 },
    );
  }
  const p = c ? 2 : 3;
  for (let M = 0; M < p; M++) {
    const b = (M / p) * Nn + 0.5,
      x = Math.cos(b),
      g = Math.sin(b),
      y = [x * 0.47, 0.06, g * 0.47],
      k = [x * 0.04 - g * 0.04, 0.16, g * 0.04 + x * 0.04];
    it(
      e,
      Vs(3),
      Bs(y, k, 0.065, 0.4 + M),
      (w, S, A, D, I, z, P) => P.copy(Xt(ft.char)).lerp(Xt(ft.ember), go(0.26, 0.05, Math.hypot(w, A))),
      { noShade: !0 },
    );
  }
  const m = (M, b, x, g) => {
    const y = Xt(M),
      k = Xt(b);
    return (w, S, A, D, I, z, P) => P.copy(y).lerp(k, go(x, g, S));
  };
  for (let M = 0; M < 3; M++) {
    const b = (M / 3) * Nn + 0.6,
      x = 0.34 + (M % 2) * 0.08;
    it(
      e,
      p1(Math.sin(b) * 0.1, 0.08, Math.cos(b) * 0.1, b, x, 0.09, 0.075, -0.35),
      null,
      m(10100236, 15228954, 0.1, 0.42),
      { flat: !0, noShade: !0, weld: !0, k: i1 },
    );
  }
  if (!c) {
    for (let M = 0; M < 1; M++) {
      const b = M * Math.PI + 1.4;
      it(
        e,
        p1(Math.sin(b) * 0.045, 0.1, Math.cos(b) * 0.045, b, 0.5 - M * 0.07, 0.07, 0.05, -0.5),
        null,
        m(14700570, 16753202, 0.16, 0.55),
        { flat: !0, noShade: !0, weld: !0, k: i1 },
      );
    }
    it(e, p1(0, 0.1, 0, 2.2, 0.32, 0.05, 0.03, 0.4), null, m(16757834, 16769162, 0.14, 0.4), {
      flat: !0,
      noShade: !0,
      weld: !0,
      k: i1,
    });
  }
  if (l) {
    const M = Math.SQRT1_2,
      b = -Math.SQRT1_2,
      x = 0.86,
      g = 0.64;
    for (const k of [-1, 1]) {
      const w = M * g * k,
        S = b * g * k;
      (po(e, [w, 0, S], [w, x + 0.1, S], 0.022, ft.poleDark, 3),
        po(e, [w, x - 0.1, S], [w + M * k * 0.07, x + 0.1, S + b * k * 0.07], 0.018, ft.poleDark, 3));
    }
    po(e, [-M * (g + 0.1), x, -b * (g + 0.1)], [M * (g + 0.06), x, b * (g + 0.06)], 0.014, 9071176, 3);
    const y = x - 0.2;
    (ze(e, [0, x, 0], [0, y + 0.13, 0], 0.02, ft.iron),
      it(
        e,
        fi(
          [
            [0, y - 0.12],
            [0.12, y - 0.085],
            [0.155, y + 0.02],
            [0.125, y + 0.12],
          ],
          5,
          0.3,
        ),
        null,
        (k, w, S, A, D, I, z) =>
          z
            .copy(Xt(1972760))
            .lerp(Xt(ft.iron), go(y - 0.1, y + 0.02, w))
            .lerp(Xt(ft.ironLight), go(y + 0.09, y + 0.12, w)),
        { weld: !0 },
      ),
      it(
        e,
        Mn(
          [0, y + 0.105, 0],
          Array.from({ length: 5 }, (k, w) => {
            const S = 0.3 + (w / 5) * Nn;
            return [Math.sin(S) * 0.12, y + 0.105, Math.cos(S) * 0.12];
          }),
          [0, 1, 0],
        ),
        null,
        6965802,
        { noShade: !0, k: 0.8 },
      ));
  }
  return { ...e.out, fire: [o, 0.3, s] };
}
const Mo = Co,
  B1 = new Mo(0, 1, 0),
  rc = Math.PI * 2,
  pl = [Math.SQRT1_2, Math.SQRT1_2],
  da = 0.85,
  m1 = 1.2,
  x1 = new X0().setRGB(132 / 255, 116 / 255, 124 / 255, Qs),
  M1 = 1.62,
  Sh = [
    [181, 346.5, 83.5, 167.5],
    [346.5, 510, 83.5, 167.5],
    [107, 277, 167.5, 253.5],
    [277, 441.5, 167.5, 253.5],
    [180.5, 363.5, 253.5, 338.5],
    [92, 265, 338.5, 422.5],
    [265, 448.5, 338.5, 422.5],
    [169.5, 339.5, 422.5, 508],
  ],
  ml = Sh.map(([t, o, s, a]) => [t / 512, 1 - a / 512, o / 512, 1 - s / 512]),
  rn = { vB: 1 - 167.5 / 512, vT: 1 - 83.5 / 512 },
  Ga = rn.vT - rn.vB,
  xl = 1.44,
  ui = { tile: [1.34, 1.32, 0.94], plank: [0.88, 0.8, 0.8] },
  Jn = [0.004, 0.121],
  b1 = [0.32, 0.95],
  mt = {
    stone: 11710116,
    stoneDark: 9604741,
    stoneLight: 12894131,
    tile: 4151907,
    tileEdge: 4872801,
    ridge: 6189435,
    ridgeTop: 8623260,
    under: 4862760,
    lac: 10108979,
    beamPlain: 9321006,
    inDeep: 1446158,
    inNear: 4863014,
    bronze: 5917748,
    verd: 6263938,
    brass: 13146696,
    brassLight: 15254642,
    ash: 11709602,
    stick: 9057572,
    ember: 16747580,
    cloth: 11547690,
    snow: 15922938,
    snowShade: 12372959,
    ice: 13032687,
    leaf: [13123626, 14711338, 14196788, 11032106],
    rope: 8006178,
  },
  Ph = [
    [8030790, 0.4],
    [6195774, 0.6],
    [8022600, 0.12],
    [0, 0],
  ],
  zh = [15901834, 15119424, 14707232, 15239210],
  w1 = [13119530, 11544102, 14178892, 11019300, 12728880],
  Ya = (t) => (t < 0 ? 0 : t > 1 ? 1 : t),
  Vo = (t, o, s) => {
    const a = Ya((s - t) / (o - t));
    return a * a * (3 - 2 * a);
  },
  y1 = new Map(),
  Bt = (t) => (t && t.isColor ? t : (y1.has(t) || y1.set(t, new X0(t)), y1.get(t))),
  di = (t, o = 1) => new X0(t[0] * o, t[1] * o, t[2] * o);
function vh(t, o, s, a) {
  const i = (t && t.art) || null,
    n = (t && t.tier) || 'high',
    e = Math.cos(a),
    c = Math.sin(a),
    r = (f, h) => (e * f + c * h) * pl[0] + (-c * f + e * h) * pl[1],
    l = new O0().makeRotationY(a).setPosition(o, 0, s);
  return {
    art: i,
    tier: n,
    low: n === 'low',
    mid: n === 'mid',
    high: n !== 'low' && n !== 'mid',
    yaw: a,
    seen: (f, h, d = -0.25) => r(f, h) > d,
    dot: r,
    base: l,
    cam: new Mo(0.543 * (e - c), 0.642, 0.543 * (c + e)),
    out: { items: [], stone: [], roof: [], door: [], stripe: [] },
    shade: () => 1,
    world: (f) => {
      const h = new Mo(f[0], f[1], f[2]).applyMatrix4(l);
      return [h.x, h.y, h.z];
    },
  };
}
function Mt(t, o, s, a, i = {}) {
  const n = o.index ? o.toNonIndexed() : o.clone();
  (s && n.applyMatrix4(s),
    (i.flat || !n.attributes.normal) && (n.deleteAttribute('normal'), n.computeVertexNormals()),
    n.attributes.uv || n.setAttribute('uv', new At(new Float32Array(n.attributes.position.count * 2), 2)));
  const e = i.sheet && t.art && t.art[i.sheet] ? i.sheet : null,
    c = e || i.plain === void 0 ? a : i.plain,
    r = c === null ? n.attributes.color : null,
    l = typeof c == 'function' || r ? null : Bt(c),
    f = n.attributes.position,
    h = n.attributes.normal,
    d = n.attributes.ao,
    u = f.count,
    p = new Float32Array(u * 3),
    m = new X0(),
    M = i.k ?? 1,
    b = e === 'stone';
  for (let x = 0; x < u; x++) {
    const g = f.getY(x),
      y = h.getY(x);
    l
      ? m.copy(l)
      : r
        ? m.setRGB(r.getX(x), r.getY(x), r.getZ(x))
        : c(f.getX(x), g, f.getZ(x), h.getX(x), y, h.getZ(x), m);
    let k = M * (i.noShade ? 1 : t.shade(g, y));
    (d && (k *= d.getX(x)),
      b && ((m.r *= M1 / x1.r), (m.g *= M1 / x1.g), (m.b *= M1 / x1.b)),
      (p[x * 3] = m.r * k),
      (p[x * 3 + 1] = m.g * k),
      (p[x * 3 + 2] = m.b * k));
  }
  (d && n.deleteAttribute('ao'),
    n.attributes.color && r && n.deleteAttribute('color'),
    n.setAttribute('color', new At(p, 3)),
    i.weld && Dh(n),
    n.applyMatrix4(t.base),
    (e ? t.out[e] : t.out.items).push({ g: n }));
}
const qt = (t, o, s, a = 0, i = 0, n = 0, e = 1, c = e, r = e) =>
    new O0().compose(new Mo(t, o, s), new Ft().setFromEuler(new Rn(a, i, n, 'YXZ')), new Mo(e, c, r)),
  Mr = (t) => {
    const o = new Do(1, 1, 1),
      s = Array.from(o.index.array),
      a = [];
    for (let i = 0; i < 6; i++) t.includes(i) || a.push(...s.slice(i * 6, i * 6 + 6));
    return (o.setIndex(a), o.toNonIndexed());
  },
  pi = Mr([3]);
Mr([5]);
const Ah = Mr([2, 3, 5]),
  Th = (t, o, s, a, i, n, e, c, r, l = 0) => Mt(t, pi, qt(i, n, e, 0, l, 0, o, s, a), c, r),
  Ml = new vt(0.5, 1, 4, 1, !0).rotateY(Math.PI / 4).toNonIndexed();
function j1(t, o, s, a) {
  const i = new Mo(o[0] - t[0], o[1] - t[1], o[2] - t[2]),
    n = i.length();
  i.divideScalar(n || 1);
  const e = new Mo().crossVectors(i, B1);
  (e.lengthSq() < 1e-8 && e.set(1, 0, 0), e.normalize());
  const c = new Mo().crossVectors(e, i).normalize(),
    r = new O0().makeBasis(e.multiplyScalar(s), i.multiplyScalar(n), c.multiplyScalar(a));
  return (r.setPosition((t[0] + o[0]) / 2, (t[1] + o[1]) / 2, (t[2] + o[2]) / 2), r);
}
const pa = (t, o, s, a, i, n, e) => Mt(t, Ah, j1(o, s, a, i), n, e),
  g1 = new Map(),
  Ih = (t, o) => (g1.has(t) || g1.set(t, o()), g1.get(t)),
  R1 = (t, o, s = 4) =>
    Ih(`pyr${t}|${o}|${s}`, () => {
      const a = new vt(t, o, s, 1, !0);
      return (a.translate(0, o / 2, 0), a.toNonIndexed());
    });
function Ch(t, o, s, a, i, n, e = [1, 1, 1], c = 0) {
  const r = new Ft().setFromUnitVectors(B1, new Mo(a, i, n).normalize());
  return (
    c && r.multiply(new Ft().setFromAxisAngle(B1, c)),
    new O0().compose(new Mo(t, o, s), r, new Mo(...e))
  );
}
function Dh(t) {
  const o = t.attributes.position,
    s = t.attributes.normal,
    a = new Map(),
    i = (n) => `${Math.round(o.getX(n) * 1e4)}|${Math.round(o.getY(n) * 1e4)}|${Math.round(o.getZ(n) * 1e4)}`;
  for (let n = 0; n < o.count; n++) {
    const e = i(n),
      c = a.get(e) || [0, 0, 0];
    ((c[0] += s.getX(n)), (c[1] += s.getY(n)), (c[2] += s.getZ(n)), a.set(e, c));
  }
  for (let n = 0; n < o.count; n++) {
    const e = a.get(i(n)),
      c = Math.hypot(e[0], e[1], e[2]) || 1;
    s.setXYZ(n, e[0] / c, e[1] / c, e[2] / c);
  }
  return t;
}
class Gn {
  constructor() {
    ((this.p = []), (this.uv = []), (this.ao = []));
  }
  tri(o, s, a, i, n = [0, 0], e = [0, 0], c = [0, 0], r = 1, l = 1, f = 1) {
    const h = s[0] - o[0],
      d = s[1] - o[1],
      u = s[2] - o[2],
      p = a[0] - o[0],
      m = a[1] - o[1],
      M = a[2] - o[2],
      b = d * M - u * m,
      x = u * p - h * M,
      g = h * m - d * p;
    return (
      b * i[0] + x * i[1] + g * i[2] < 0 && (([s, a] = [a, s]), ([e, c] = [c, e]), ([l, f] = [f, l])),
      this.p.push(...o, ...s, ...a),
      this.uv.push(...n, ...e, ...c),
      this.ao.push(r, l, f),
      this
    );
  }
  quad(o, s, a, i, n, e = null, c = null) {
    const r = e || [
        [0, 0],
        [0, 0],
        [0, 0],
        [0, 0],
      ],
      l = c || [1, 1, 1, 1];
    return (
      this.tri(o, s, a, n, r[0], r[1], r[2], l[0], l[1], l[2]),
      this.tri(o, a, i, n, r[0], r[2], r[3], l[0], l[2], l[3]),
      this
    );
  }
  get count() {
    return this.p.length / 9;
  }
  geo() {
    const o = new Dt();
    return (
      o.setAttribute('position', new J0(this.p, 3)),
      o.setAttribute('uv', new J0(this.uv, 2)),
      o.setAttribute('ao', new J0(this.ao, 1)),
      o.computeVertexNormals(),
      o
    );
  }
}
function ma(t, o, s = 0) {
  const a = new Gn(),
    i = (n, e, c) => {
      const r = s + (c / o) * rc;
      return [n * Math.sin(r), e, n * Math.cos(r)];
    };
  for (let n = 0; n < t.length - 1; n++) {
    const [e, c] = t[n],
      [r, l] = t[n + 1],
      f = l - c,
      h = -(r - e);
    for (let d = 0; d < o; d++) {
      const u = s + ((d + 0.5) / o) * rc,
        p = [Math.sin(u) * f, h, Math.cos(u) * f],
        m = i(e, c, d),
        M = i(e, c, d + 1),
        b = i(r, l, d + 1),
        x = i(r, l, d);
      e === 0 ? a.tri(m, b, x, p) : r === 0 ? a.tri(m, M, x, p) : a.quad(m, M, b, x, p);
    }
  }
  return a.geo();
}
function xa(t, o, s, a) {
  const i = t.length,
    n = t[0].length,
    e = [],
    c = [],
    r = [],
    l = [];
  for (let x = 0; x < i; x++)
    for (let g = 0; g < n; g++)
      (e.push(...t[x][g]), c.push(...(o ? o[x][g] : [0, 0])), r.push(s ? s[x][g] : 1));
  const f = Math.floor((i - 1) / 2),
    h = Math.floor((n - 1) / 2),
    d = t[f][h],
    u = t[f][h + 1],
    p = t[f + 1][h],
    m = new Mo().crossVectors(
      new Mo(u[0] - d[0], u[1] - d[1], u[2] - d[2]),
      new Mo(p[0] - d[0], p[1] - d[1], p[2] - d[2]),
    ),
    M = m.x * a[0] + m.y * a[1] + m.z * a[2] < 0;
  for (let x = 0; x < i - 1; x++)
    for (let g = 0; g < n - 1; g++) {
      const y = x * n + g,
        k = y + 1,
        w = y + n,
        S = w + 1;
      M ? l.push(y, w, k, k, w, S) : l.push(y, k, w, k, S, w);
    }
  const b = new Dt();
  return (
    b.setAttribute('position', new J0(e, 3)),
    b.setAttribute('uv', new J0(c, 2)),
    b.setAttribute('ao', new J0(r, 1)),
    b.setIndex(l),
    b.computeVertexNormals(),
    b.toNonIndexed()
  );
}
function Ma(t, o, s, a, i = {}) {
  const n = t.cam,
    e = new Gn(),
    c = (l) => {
      const f = o[Math.max(0, l - 1)],
        h = o[Math.min(o.length - 1, l + 1)],
        d = new Mo(h[0] - f[0], h[1] - f[1], h[2] - f[2]).normalize(),
        u = new Mo().crossVectors(d, n);
      u.lengthSq() < 1e-6 && u.set(1, 0, 0);
      const p = Array.isArray(s) ? s[l] : s;
      return u.normalize().multiplyScalar(p / 2);
    },
    r = o.map((l, f) => {
      const h = c(f);
      return [
        [l[0] - h.x, l[1] - h.y, l[2] - h.z],
        [l[0] + h.x, l[1] + h.y, l[2] + h.z],
      ];
    });
  for (let l = 0; l < o.length - 1; l++) e.quad(r[l][0], r[l][1], r[l + 1][1], r[l + 1][0], [n.x, n.y, n.z]);
  Mt(t, e.geo(), null, a, { noShade: !0, ...i });
}
const Kn = (t, o, s, a = 0.12, i = null) => {
  const n = Bt(t),
    e = Bt(s[0]),
    c = s[1];
  return (r, l, f, h, d, u, p) => {
    if ((p.copy(n), !c)) return;
    let m = (1 - Vo(o, o + a, l)) * (d > 0.6 ? 0.4 : 1);
    (i &&
      d > 0.6 &&
      (m = Math.max(m, 0.75 * Vo(0.6, 0.95, Math.max(Math.abs(r) / i[0], Math.abs(f - i[2]) / i[1])))),
      p.lerp(e, c * m));
  };
};
function Ke(t, o, s, a, i) {
  const n = t / 2,
    e = o / 2,
    c = [
      [n, e],
      [-n, e],
      [-n, -e],
      [n, -e],
    ],
    r = [];
  return (
    c.forEach(([l, f], h) => {
      const d = i[h],
        u = Math.sign(l),
        p = Math.sign(f);
      if (d <= 0.001) {
        r.push([s + l, a + f]);
        return;
      }
      const m = h % 2 === 0 ? [l, f - p * d] : [l - u * d, f],
        M = h % 2 === 0 ? [l - u * d, f] : [l, f - p * d];
      r.push([s + m[0], a + m[1]], [s + M[0], a + M[1]]);
    }),
    r
  );
}
function ba(t, o, s, a = 0, i = !0, n = !0) {
  const e = new Gn(),
    c = (s - o) / Ga;
  let r = 0,
    l = 0;
  for (const h of t) ((r += h[0] / t.length), (l += h[1] / t.length));
  let f = a * 0.37;
  for (let h = 0; n && h < t.length; h++) {
    const d = t[h],
      u = t[(h + 1) % t.length],
      p = Math.hypot(u[0] - d[0], u[1] - d[1]),
      m = [(d[0] + u[0]) / 2 - r, 0, (d[1] + u[1]) / 2 - l],
      M = f / c,
      b = (f + p) / c;
    (e.quad(
      [d[0], o, d[1]],
      [u[0], o, u[1]],
      [u[0], s, u[1]],
      [d[0], s, d[1]],
      m,
      [
        [M, rn.vB],
        [b, rn.vB],
        [b, rn.vT],
        [M, rn.vT],
      ],
      [0.84, 0.84, 1, 1],
    ),
      (f += p));
  }
  if (i) {
    const h = [r, s, l],
      d = (u) => [u[0] / c + a * 0.13, u[2] / c];
    for (let u = 0; u < t.length; u++) {
      const p = [t[u][0], s, t[u][1]],
        m = [t[(u + 1) % t.length][0], s, t[(u + 1) % t.length][1]];
      e.tri(h, p, m, [0, 1, 0], d(h), d(p), d(m));
    }
  }
  return e.geo();
}
function wa(t, o, s, a = 0, i = []) {
  const n = new Do(t, o, s),
    e = n.attributes.uv,
    c = [
      [s, o],
      [s, o],
      [t, s],
      [t, s],
      [t, o],
      [t, o],
    ];
  for (let f = 0; f < 6; f++) {
    const [h, d] = c[f],
      u = ml[(a + f * 3) % ml.length];
    for (let p = 0; p < 4; p++) {
      const m = f * 4 + p,
        M = e.getX(m),
        b = e.getY(m);
      d > h * 1.15
        ? e.setXY(m, u[0] + b * (u[2] - u[0]), u[1] + (1 - M) * (u[3] - u[1]))
        : e.setXY(m, u[0] + M * (u[2] - u[0]), u[1] + b * (u[3] - u[1]));
    }
  }
  const r = Array.from(n.index.array),
    l = [];
  for (let f = 0; f < 6; f++) f !== 3 && !i.includes(f) && l.push(...r.slice(f * 6, f * 6 + 6));
  return (n.setIndex(l), n.toNonIndexed());
}
function ts(t, o, s, a, i = [], n = 0, e = 0) {
  const c = new Do(t, o, s),
    r = c.attributes.uv,
    l = [
      [s, o],
      [s, o],
      [t, s],
      [t, s],
      [t, o],
      [t, o],
    ];
  for (let d = 0; d < 6; d++)
    for (let u = 0; u < 4; u++) {
      const p = d * 4 + u;
      r.setXY(p, (r.getX(p) * l[d][0]) / a + e + d * 0.31, (r.getY(p) * l[d][1]) / a + n);
    }
  const f = Array.from(c.index.array),
    h = [];
  for (let d = 0; d < 6; d++) d !== 3 && !i.includes(d) && h.push(...f.slice(d * 6, d * 6 + 6));
  return (c.setIndex(h), c.toNonIndexed());
}
function $h(t, o, s) {
  const { W: a, D: i, H: n, yE: e, zc: c = 0, curl: r = 0.26, thick: l = 0.09 } = o,
    f = t.low,
    h = s === 3,
    d = f ? 3 : 6,
    u = f ? 2 : 3,
    p = f ? 2 : 4,
    m = a / 2,
    M = i / 2,
    b = 0.9 * Math.min(m, M),
    x = (q) => n * (0.28 * q + 0.72 * q * q),
    g = (q) => {
      const O = (R) => Math.hypot(M, n * (0.28 + 1.44 * R));
      let _ = 0;
      const V = 8;
      for (let R = 0; R < V; R++) {
        const F = (q * R) / V,
          W = (q * (R + 1)) / V;
        _ += ((W - F) / 6) * (O(F) + 4 * O((F + W) / 2) + O(W));
      }
      return _;
    },
    y = (q, O, _) => {
      const V = Ya((Math.abs(q) - (m - b)) / b),
        R = Ya((Math.abs(O) - (M - b)) / b);
      return V * V * R * R * (1 - _) * (1 - _);
    },
    k = (q, O, _) => l * (1 - 0.45 * _) + 0.5 * r * Math.sqrt(y(q, O, _)),
    w = (q, O, _, V = 0) => {
      const R = y(q, O, _),
        F = 0.42 * r * R;
      return [q + Math.sign(q) * F, e + x(_) + r * R - V, c + O + Math.sign(O) * F];
    },
    S = (q) =>
      Array.from({ length: q + 1 }, (O, _) => {
        const V = (_ / q) * 2 - 1;
        return Math.sign(V) * Math.pow(Math.abs(V), 0.8);
      }),
    A = (q) => Array.from({ length: q + 1 }, (O, _) => _ / q),
    D = t.art && t.art.roof ? di(ui.tile, 0.88) : Bt(mt.tile),
    I = (q, O, _, V, R, F, W) => {
      const H = Ya((O - e) / n);
      W.copy(D).multiplyScalar((0.94 + 0.12 * (1 - H)) * (0.88 + 0.14 * Math.max(0, R)));
    },
    z = (q, O, _, V, R, F, W) => W.copy(Bt(mt.snow)).lerp(Bt(mt.snowShade), Vo(0.6, -0.1, R) * 0.8),
    P = { sheet: 'roof', noShade: !0 },
    v = [];
  for (const q of [1, -1])
    v.push({
      ts: S(d),
      P: (O, _, V = 0) => {
        const R = m - M * _,
          F = q * M * (1 - _);
        return w(R * O, F, _, V ? k(R * O, F, _) : 0);
      },
      U: (O, _) => [(q * (m - M * _) * O) / da, g(_) / da],
      out: [0, 1, q],
      dir: [0, q],
    });
  for (const q of [1, -1])
    v.push({
      ts: S(p),
      P: (O, _, V = 0) => {
        const R = M * (1 - _),
          F = q * (m - M * _);
        return w(F, R * O, _, V ? k(F, R * O, _) : 0);
      },
      U: (O, _) => [(-q * M * (1 - _) * O) / da + 0.4, g(_) / da],
      out: [q, 1, 0],
      dir: [q, 0],
    });
  for (const q of v) {
    const O = f && h,
      _ = O ? [0, 0.3] : A(u),
      V = _.map((H) => q.ts.map((n0) => q.P(n0, H))),
      R = _.map((H) => q.ts.map((n0) => q.U(n0, H)));
    (Mt(t, xa(V, R, null, q.out), null, I, { ...P, plain: I }),
      O &&
        Mt(
          t,
          xa(
            [0.3, 1].map((H) => q.ts.map((n0) => q.P(n0, H))),
            null,
            null,
            q.out,
          ),
          null,
          z,
          { noShade: !0 },
        ));
    const F = t.seen(q.dir[0], q.dir[1]);
    if (!f) {
      const H = q.ts.filter((c0, o0) => o0 % 2 === 0 || o0 === q.ts.length - 1);
      Mt(
        t,
        xa(
          (f ? [0, 1] : [0, 0.5, 1]).map((c0) => H.map((o0) => q.P(o0, c0, 1))),
          null,
          null,
          [-q.out[0] * 0.2, -1, -q.out[2] * 0.2],
        ),
        null,
        mt.under,
        { noShade: !0, k: 0.8 },
      );
    }
    if (((q.rows = V), f && !F)) continue;
    const W = new Gn();
    for (let H = 0; H < q.ts.length - 1; H++) {
      const n0 = q.P(q.ts[H], 0),
        c0 = q.P(q.ts[H + 1], 0),
        o0 = q.P(q.ts[H], 0, 1),
        e0 = q.P(q.ts[H + 1], 0, 1);
      W.quad(o0, e0, c0, n0, [q.dir[0], 0, q.dir[1]]);
    }
    Mt(t, W.geo(), null, mt.tileEdge, { noShade: !0 });
  }
  h &&
    !f &&
    v.forEach((q, O) => {
      const _ = q.ts.length,
        V = q.ts.map((H, n0) =>
          n0 === 0 || n0 === _ - 1 ? 0.3 : 0.14 + 0.1 * Math.abs(Math.sin(n0 * 2.1 + O * 1.3)),
        ),
        R = [
          [0, 0.07],
          [1, 0.035],
          [1.1, 0],
        ],
        F = [],
        W = [];
      for (const [H, n0] of R)
        (F.push(
          q.ts.map((c0, o0) => {
            const e0 = Math.max(0, 1 - H * (1 - V[o0])),
              s0 = q.P(c0, e0);
            return [s0[0], s0[1] + n0, s0[2]];
          }),
        ),
          W.push(q.ts.map(() => (H > 1 ? 0.84 : 1))));
      Mt(t, xa(F, null, W, q.out), null, z, { noShade: !0 });
    });
  const T = 0.1,
    C = 0.11,
    L = Math.max(0, m - M),
    $ = e + n + C * 0.3,
    X = h ? (q, O, _, V, R, F, W) => W.copy(Bt(R > 0.5 ? mt.snow : mt.ridge)) : mt.ridge,
    E = { noShade: !0 };
  (pa(t, [-L, $, c], [L, $, c], T, C, X, E),
    f || pa(t, [-L, $ + C * 0.55, c], [L, $ + C * 0.55, c], T * 0.7, 0.05, h ? mt.snow : mt.ridgeTop, E));
  for (const q of [1, -1]) {
    const O = [q * (L - 0.03), $, c],
      _ = [q * (L + 0.1), $ + 0.07, c],
      V = [q * (L + 0.22), $ + 0.25, c];
    (f || pa(t, O, _, T, C, X, E),
      Mt(t, Ml, j1([_[0] - q * 0.04, _[1] - 0.03, c], V, T, C), X, { ...E, flat: !0 }));
  }
  const N = f ? 1 : 2;
  for (const q of [1, -1])
    for (const O of [1, -1]) {
      const _ = [];
      for (let W = 0; W <= N; W++) {
        const H = 1 - W / N,
          n0 = w(q * (m - M * H), O * M * (1 - H), H);
        _.push([n0[0], n0[1] + C * 0.2, n0[2]]);
      }
      for (let W = 0; W < N; W++) pa(t, _[W], _[W + 1], T * 0.7, C * 0.7, X, E);
      const V = _[N],
        R = q * Math.SQRT1_2,
        F = O * Math.SQRT1_2;
      Mt(
        t,
        Ml,
        j1(
          [V[0] - R * 0.06, V[1] - 0.02, V[2] - F * 0.06],
          [V[0] + R * 0.06, V[1] + 0.13, V[2] + F * 0.06],
          T * 0.7,
          C * 0.7,
        ),
        X,
        { ...E, flat: !0 },
      );
    }
  if (h && !f)
    for (const q of v) {
      if (!t.seen(q.dir[0], q.dir[1], 0.1)) continue;
      const O = f ? 2 : q.ts.length - 2;
      for (let _ = 1; _ <= O; _++) {
        const V = f ? (_ === 1 ? -0.4 : 0.45) : q.ts[_] + 0.12 * (_ % 2 ? 1 : -1),
          R = q.P(V, 0.02, 1),
          F = 0.08 + 0.1 * Math.abs(Math.sin(_ * 3.7 + q.dir[0] * 2));
        Mt(t, R1(0.022, F, 3), Ch(R[0], R[1] + 0.01, R[2], 0, -1, 0), mt.ice, { flat: !0, noShade: !0 });
      }
    }
  return { Pt: w, downAt: k, hw: m, hd: M, ys: x, y0: $, rh: C, xr: L };
}
const Lh = (t) => Math.atan2(-Math.cos(t), -Math.sin(t));
function bl(t, o, s, a, i, n = 0) {
  const e = Math.max(0, Math.min(3, i | 0)),
    c = e === 3,
    r = e === 2,
    l = vh(t, o, s, Lh(a)),
    f = l.low;
  l.mid;
  const h = l.high,
    d = Math.abs(n | 0),
    u = tt(7151 + d * 4211 + e * 389),
    p = Ph[e],
    m = u() < 0.5 ? -1 : 1,
    M = f ? 2 : 2 + Math.floor(u() * 3),
    b = u() < 0.5,
    x = Math.floor(u() * 4),
    g = r,
    y = g ? mt.brass : mt.bronze;
  l.shade = (e0, s0) => (s0 < -0.6 ? 0.7 : 0.88 + 0.12 * Vo(0, 0.5, e0));
  const k = 0.2,
    w = 0.4,
    S = -0.05,
    A = { sheet: 'stone' };
  if (f)
    (Mt(l, ts(1.6, k, 1.44, k / Ga, [], rn.vB), qt(0, k / 2, 0), Kn(mt.stoneDark, 0, p), A),
      Mt(
        l,
        ts(1.3, w - k, 1.14, (w - k) / Ga, [], rn.vB, 0.4),
        qt(0, (k + w) / 2, S),
        Kn(mt.stone, k, p),
        A,
      ));
  else {
    const e0 = [0.05, 0.04, 0.06, 0.05].map((d0, b0) => d0 + u() * 0.03 + (b0 === x ? 0.1 : 0)),
      s0 = [0.04, 0.05, 0.04, 0.05].map((d0) => d0 + u() * 0.025);
    (Mt(l, ba(Ke(1.6, 1.44, 0, 0, e0), 0, k, d), null, Kn(mt.stoneDark, 0, p, 0.17, [0.8, 0.72, 0]), A),
      Mt(l, ba(Ke(1.3, 1.14, 0, S, s0), k, w, d + 3), null, Kn(mt.stone, k, p, 0.12, [0.65, 0.57, S]), A));
  }
  const D = 0.93,
    I = (u() - 0.5) * 0.08,
    z = 0.12;
  {
    const e0 = f
      ? ts(0.74, z, 0.32, z / Ga, [], rn.vB, 0.7)
      : ba(Ke(0.74, 0.32, 0, 0, [0.03, 0.04 + u() * 0.03, 0.02, 0.03]), 0, z, d + 7);
    if ((Mt(l, e0, f ? qt(0, z / 2, D, 0, I) : qt(0, 0, D, 0, I), Kn(mt.stoneDark, 0, p, 0.08), A), b && h)) {
      const s0 = Math.cos(I),
        d0 = Math.sin(I),
        b0 = (G, U) => [G * s0 + U * d0, z + 0.004, D - G * d0 + U * s0],
        B = new Gn();
      (B.quad(b0(-0.08, -0.16), b0(-0.06, -0.16), b0(0.03, 0.02), b0(0.01, 0.02), [0, 1, 0]),
        B.quad(b0(0.01, 0.02), b0(0.03, 0.02), b0(0, 0.16), b0(-0.02, 0.16), [0, 1, 0]),
        Mt(l, B.geo(), null, 2762274, { noShade: !0 }));
    }
  }
  const P = 0.98,
    v = 0.78,
    T = -0.52,
    C = T + v,
    L = 1.36,
    $ = 0.27,
    X = 0.55,
    E = 1.12,
    N = C - 0.44,
    q = Kn(mt.stone, w, p, 0.15);
  if (f) {
    Mt(l, ts(P, L - w, v, xl, [], rn.vB), qt(0, (w + L) / 2, (T + C) / 2), q, A);
    const e0 = new Gn();
    (e0.quad(
      [-$, X, C + 0.005],
      [$, X, C + 0.005],
      [$, E, C + 0.005],
      [-$, E, C + 0.005],
      [0, 0, 1],
      null,
      [1.6, 1.6, 1, 1],
    ),
      Mt(l, e0.geo(), null, mt.inDeep, { noShade: !0 }));
  } else {
    Mt(l, ts(P, L - w, v, xl, [4], rn.vB), qt(0, (w + L) / 2, (T + C) / 2), q, A);
    const e0 = 0.1,
      s0 = C - e0 / 2 + 0.04,
      d0 = P / 2 - $;
    for (const q0 of [-1, 1])
      Mt(
        l,
        wa(d0, L - w, e0, d + (q0 > 0 ? 2 : 5)),
        qt(q0 * ($ + d0 / 2), (w + L) / 2, s0),
        Kn(mt.stoneLight, w, p, 0.12),
        A,
      );
    (Mt(l, wa(2 * $, X - w, e0, d + 1, [0, 1]), qt(0, (w + X) / 2, s0), Kn(mt.stoneLight, w, p, 0.1), A),
      Mt(l, wa(2 * $, L - E, e0, d + 4, [0, 1]), qt(0, (E + L) / 2, s0), mt.stoneLight, A));
    const b0 = C - e0 + 0.04,
      B = (q0, lt, j0, Tt, St, Gt, Rt) =>
        Rt.copy(Bt(mt.inDeep)).lerp(Bt(mt.inNear), Vo(N, b0 + 0.05, j0) * 0.55 + Vo(E, X, lt) * 0.25),
      G = new Gn(),
      U = [-$, X, N],
      i0 = [$, X, N],
      r0 = [$, E, N],
      p0 = [-$, E, N],
      y0 = [-$, X, b0],
      S0 = [$, X, b0],
      $0 = [$, E, b0],
      G0 = [-$, E, b0];
    (G.quad(U, i0, r0, p0, [0, 0, 1])
      .quad(U, y0, G0, p0, [1, 0, 0])
      .quad(i0, S0, $0, r0, [-1, 0, 0])
      .quad(U, i0, S0, y0, [0, 1, 0])
      .quad(p0, r0, $0, G0, [0, -1, 0]),
      Mt(l, G.geo(), null, B, { noShade: !0 }),
      Mt(l, wa(P + 0.12, 0.08, v + 0.1, d + 6), qt(0, L + 0.04, (T + C) / 2), mt.stoneLight, A));
  }
  const O = 0.6,
    _ = 0.42,
    V = 1.52,
    R = 0.055,
    F = di(ui.plank, 1.06);
  for (const e0 of [-1, 1]) {
    const s0 = f ? 4 : 6,
      d0 = new st(R * 0.94, R, V - w, s0, 1, !0).toNonIndexed(),
      b0 = d0.attributes.uv;
    for (let B = 0; B < b0.count; B++)
      b0.setXY(B, (b0.getX(B) * rc * R) / m1 + e0 * 0.3 + d * 0.11, (b0.getY(B) * (V - w)) / m1);
    (Mt(
      l,
      d0,
      qt(e0 * O, (w + V) / 2, _),
      (B, G, U, i0, r0, p0, y0) => y0.copy(F).multiplyScalar(0.84 + 0.16 * Vo(w, w + 0.4, G)),
      {
        sheet: 'door',
        plain: (B, G, U, i0, r0, p0, y0) =>
          y0.copy(Bt(mt.lac)).multiplyScalar(0.84 + 0.16 * Vo(w, w + 0.4, G)),
      },
    ),
      f || Th(l, 0.16, 0.07, 0.16, e0 * O, w + 0.035, _, mt.stoneLight, { k: 0.95 }),
      !f &&
        g &&
        Mt(l, new st(R * 1.18, R * 1.18, 0.06, 6, 1, !0).toNonIndexed(), qt(e0 * O, V - 0.08, _), mt.brass, {
          noShade: !0,
        }));
  }
  {
    const e0 = 2 * O + 0.2,
      s0 = 0.1,
      b0 = ts(e0, s0, 0.1, m1, [3]),
      B = b0.attributes.uv;
    for (let G = 0; G < B.count; G++) B.setXY(G, B.getY(G), B.getX(G));
    Mt(l, b0, qt(0, V + s0 / 2, _), F, { sheet: 'door', plain: mt.beamPlain });
  }
  {
    const e0 = _ + 0.055,
      s0 = V + 0.07,
      d0 = -O + 0.04,
      b0 = O - 0.04,
      B = f ? 3 : 9,
      G = [],
      U = [],
      i0 = [],
      r0 = [];
    for (let S0 = 0; S0 <= B; S0++) {
      const $0 = S0 / B,
        G0 = d0 + (b0 - d0) * $0,
        q0 = Math.abs(Math.sin($0 * Math.PI * 3)),
        lt = s0 - 0.17 - (f ? 0.04 : 0.07 * q0),
        j0 = e0 + (f ? 0.01 : 0.03 * q0);
      (G.push([G0, s0, e0]), U.push([G0, lt, j0]));
      const Tt = b1[0] + (b1[1] - b1[0]) * $0;
      (i0.push([Jn[1], Tt]), r0.push([Jn[0] + (Jn[1] - Jn[0]) * (0.08 + 0.1 * (1 - q0)), Tt]));
    }
    const p0 = new Gn();
    for (let S0 = 0; S0 < B; S0++)
      p0.quad(
        G[S0],
        G[S0 + 1],
        U[S0 + 1],
        U[S0],
        [0, 0, 1],
        [i0[S0], i0[S0 + 1], r0[S0 + 1], r0[S0]],
        [1, 1, 0.86, 0.86],
      );
    if (!f)
      for (const S0 of [-1, 1]) {
        const $0 = S0 * (O - 0.07),
          G0 = S0 * (O - 0.15),
          q0 = s0 - 0.42;
        p0.quad(
          [$0, s0, e0 + 0.005],
          [G0, s0, e0 + 0.005],
          [G0 + S0 * 0.01, q0, e0 + 0.03],
          [$0 + S0 * 0.02, q0 + 0.03, e0 + 0.03],
          [0, 0, 1],
          [
            [Jn[1], 0.4],
            [Jn[0], 0.4],
            [Jn[0], 0.62],
            [Jn[1], 0.62],
          ],
          [1, 1, 0.85, 0.85],
        );
      }
    const y0 = c ? 0.86 : 0.98;
    Mt(l, p0.geo(), null, new X0(y0, y0, y0), {
      sheet: 'stripe',
      plain: (S0, $0, G0, q0, lt, j0, Tt) => Tt.copy(Bt(mt.cloth)).multiplyScalar(y0),
      noShade: !0,
    });
  }
  const W = X,
    H = f ? C + 0.07 : C - 0.17;
  f && Mt(l, pi, qt(0, X - 0.04, C + 0.065, 0, 0, 0, 2 * $ + 0.08, 0.08, 0.13), mt.stoneLight);
  const n0 = [];
  {
    Mt(
      l,
      ma(
        f
          ? [
              [0.07, 0],
              [0.11, 0.06],
              [0, 0.065],
            ]
          : [
              [0.07, 0],
              [0.105, 0.03],
              [0.115, 0.075],
              [0.09, 0.08],
              [0, 0.062],
            ],
        f ? 4 : 6,
        Math.PI / 6,
      ),
      qt(0, W, H),
      (d0, b0, B, G, U, i0, r0) => {
        (r0.copy(Bt(U > 0.8 ? mt.ash : y)), !g && U < 0.3 && r0.lerp(Bt(mt.verd), 0.25));
      },
      { weld: !0, noShade: !0, k: 0.75 },
    );
    const s0 = f
      ? [[0, 0, 0.24, 0]]
      : [
          [-0.035, 0.01, 0.23, -0.03],
          [0, -0.02, 0.27, 0.01],
          [0.04, 0.015, 0.21, 0.035],
        ];
    for (const [d0, b0, B, G] of s0) {
      const U = [d0, W + 0.06, H + b0],
        i0 = [d0 + G, W + 0.06 + B, H + b0];
      (Ma(l, [U, i0], 0.016, mt.stick),
        Mt(l, R1(0.014, 0.035, 3), qt(i0[0], i0[1] - 0.004, i0[2]), mt.ember, {
          noShade: !0,
          k: 1.3,
          flat: !0,
        }),
        n0.push(i0));
    }
    if (!f) {
      const d0 = -m * 0.17;
      Mt(
        l,
        ma(
          [
            [0.05, 0],
            [0.095, 0.025],
            [0, 0.02],
          ],
          6,
        ),
        qt(d0, W, H + 0.02),
        (B, G, U, i0, r0, p0, y0) => y0.copy(Bt(r0 > 0.8 ? 10123866 : 8018498)),
        { noShade: !0, k: 0.85, flat: !0 },
      );
      const b0 = zh[(e + (u() < 0.3 ? 1 : 0)) % 4];
      for (const [B, G, U] of [
        [-0.04, 0.05, 0.015],
        [0.04, 0.05, 0.02],
        [0, 0.11, 0.01],
      ].slice(0, h ? 3 : 2))
        Mt(
          l,
          new xe(0.045, 0),
          qt(d0 + B, W + G, H + 0.02 + U, 0, 0.4, 0),
          (i0, r0, p0, y0, S0, $0, G0) => G0.copy(Bt(b0)).multiplyScalar(0.62 + 0.3 * Vo(-0.5, 0.8, S0)),
          { noShade: !0, weld: !0 },
        );
      h &&
        Mt(
          l,
          ma(
            [
              [0.025, 0],
              [0.04, 0.05],
              [0, 0.045],
            ],
            5,
          ),
          qt(m * 0.17, W, H + 0.04),
          (B, G, U, i0, r0, p0, y0) => y0.copy(Bt(r0 > 0.8 ? 6969920 : 14209732)),
          { noShade: !0, k: 0.9, flat: !0 },
        );
    }
  }
  const c0 = $h(l, { W: 1.76, D: 1.26, H: 0.54, yE: 1.68, zc: -0.06, curl: 0.22, thick: 0.08 }, e);
  g &&
    !f &&
    Mt(l, new Vn(0.075, 0), qt(0, c0.y0 + c0.rh + 0.07, 0), mt.brassLight, { noShade: !0, flat: !0 });
  for (const e0 of g && !f ? [m, -m] : [m]) {
    const s0 = e0 * (c0.hw - 0.16),
      d0 = c0.hd - 0.1,
      b0 = 0.1 / c0.hd,
      B = c0.Pt(s0, d0, b0, c0.downAt(s0, d0, b0)),
      G = g ? 1.2 : 1,
      U = B[1] - 0.17;
    Ma(
      l,
      [
        [B[0], B[1] + 0.02, B[2]],
        [B[0], U, B[2]],
      ],
      0.014,
      3811872,
    );
    const i0 = f
      ? [
          [0.075 * G, -0.17 * G],
          [0, 0],
        ]
      : [
          [0.08 * G, -0.17 * G],
          [0.058 * G, -0.12 * G],
          [0.042 * G, -0.035 * G],
          [0, 0],
        ];
    (Mt(
      l,
      f ? R1(0.075 * G, 0.17 * G, 4) : ma(i0, 6),
      f ? qt(B[0], U - 0.17 * G, B[2]) : qt(B[0], U, B[2]),
      (r0, p0, y0, S0, $0, G0, q0) => {
        (q0.copy(Bt(y)),
          g
            ? q0.lerp(Bt(mt.brassLight), 0.3 * Vo(0, 0.8, $0))
            : q0.lerp(Bt(mt.verd), 0.35 * (1 - Vo(U - 0.16, U - 0.05, p0))));
      },
      { weld: !0, noShade: !0, k: 0.95 },
    ),
      f ||
        Ma(
          l,
          [
            [B[0], U - 0.17 * G, B[2]],
            [B[0] + 0.01, U - 0.17 * G - 0.13, B[2] + 0.01],
          ],
          [0.02, 0.035],
          w1[0],
        ));
  }
  {
    const e0 = -m * O,
      s0 = 1 + u() * 0.12;
    f ||
      Mt(l, new st(R * 1.22, R * 1.22, 0.05, 6, 1, !0).toNonIndexed(), qt(e0, s0, _), mt.rope, {
        noShade: !0,
      });
    const d0 = -m,
      b0 = l.seen(0, 1) ? 1 : -1;
    for (let B = 0; B < M; B++) {
      const G = (B / Math.max(1, M - 1) - 0.5) * 2 + (u() - 0.5) * 0.3,
        U = 0.4 + u() * 0.3,
        i0 = 0.08 + u() * 0.14,
        r0 = d0 * Math.cos(G),
        p0 = b0 * Math.abs(Math.sin(G)) * 0.8 + 0.2,
        y0 = [e0 + r0 * R * 1.25, s0, _ + p0 * R * 1.25],
        S0 = [y0[0] + r0 * i0 * 0.6, s0 - U * 0.5, y0[2] + p0 * i0 * 0.6],
        $0 = [y0[0] + r0 * i0, s0 - U, y0[2] + p0 * i0];
      Ma(l, f ? [y0, $0] : [y0, S0, $0], f ? 0.05 : [0.055, 0.05, 0.04], w1[(d + B * 2) % w1.length], {
        k: c ? 0.85 : 1,
      });
    }
  }
  if (!f && (e === 0 || e === 1) && h) {
    const e0 =
      e === 1
        ? [
            [0.86, 0.5],
            [-0.86, 0.25],
            [0.45, 0.78],
            [0.86, -0.35],
          ]
        : [
            [0.86, 0.45],
            [-0.45, 0.78],
          ];
    for (const [s0, d0] of e0)
      l.seen(s0, d0) &&
        Mt(
          l,
          new xe(1, 0),
          qt(s0, 0.02, d0, 0, u() * 3, 0, 0.13 + u() * 0.05, 0.07, 0.11),
          (b0, B, G, U, i0, r0, p0) => p0.copy(Bt(p[0])).multiplyScalar(0.8 + 0.3 * Math.max(0, i0)),
          { noShade: !0, weld: !0 },
        );
  }
  if (r && !f) {
    const e0 = [
        [0.55, k, 0.62],
        [-0.45, k, 0.66],
        [0.62, k, -0.1],
        [0.2, w, 0.45],
        [-0.2, z, D + 0.05],
        [0.18, z, D - 0.04],
        [-0.62, k, 0.3],
        [0.35, w, 0.5],
      ].slice(0, h ? 8 : 4),
      s0 = new Gn(),
      d0 = [];
    for (const [G, U, i0] of e0) {
      const r0 = u() * rc,
        p0 = 0.06 + u() * 0.03,
        y0 = Math.cos(r0) * p0,
        S0 = Math.sin(r0) * p0,
        $0 = U + 0.006;
      s0.quad(
        [G + y0, $0, i0 + S0],
        [G - S0 * 0.5, $0, i0 + y0 * 0.5],
        [G - y0, $0, i0 - S0],
        [G + S0 * 0.5, $0, i0 - y0 * 0.5],
        [0, 1, 0],
      );
      const G0 = Bt(mt.leaf[Math.floor(u() * 4)]);
      d0.push(G0, G0);
    }
    const b0 = s0.geo(),
      B = new Float32Array(b0.attributes.position.count * 3);
    for (let G = 0; G < d0.length; G++)
      for (let U = 0; U < 3; U++) B.set([d0[G].r, d0[G].g, d0[G].b], (G * 3 + U) * 3);
    (b0.setAttribute('color', new At(B, 3)), Mt(l, b0, null, null, { noShade: !0 }));
  }
  if (c) {
    const e0 = { noShade: !0 },
      s0 = (b0, B, G, U, i0, r0, p0) => p0.copy(Bt(mt.snow)).lerp(Bt(mt.snowShade), Vo(0.5, -0.2, i0) * 0.75),
      d0 = (b0, B, G, U = null) => Mt(l, ba(b0, B - 0.01, B + G, 0, !0, !f), U, s0, e0);
    (d0(Ke(1.56, 1.4, 0, 0, [0.08, 0.07, 0.09, 0.08]), k, 0.04),
      d0(Ke(1.26, 1.1, 0, S, [0.07, 0.08, 0.07, 0.08]), w, 0.045),
      d0(Ke(0.68, 0.27, 0, 0, [0.04, 0.04, 0.04, 0.04]), z, 0.035, qt(0, 0, D, 0, I)));
  }
  const o0 = n0.reduce(
    (e0, s0) => [e0[0] + s0[0] / n0.length, e0[1] + s0[1] / n0.length, e0[2] + s0[2] / n0.length],
    [0, 0, 0],
  );
  return { ...l.out, glow: l.world(o0) };
}
const ot = Math.PI * 2,
  fo = [0.022, 0.05],
  Xh = 0.27,
  te = 0.034,
  Yo = (t, o) => [t[0] - o[0], t[1] - o[1], t[2] - o[2]],
  bt = (t, o) => [t[0] + o[0], t[1] + o[1], t[2] + o[2]],
  xt = (t, o) => [t[0] * o, t[1] * o, t[2] * o],
  Eh = (t, o) => t[0] * o[0] + t[1] * o[1] + t[2] * o[2],
  Bn = (t, o) => [t[1] * o[2] - t[2] * o[1], t[2] * o[0] - t[0] * o[2], t[0] * o[1] - t[1] * o[0]],
  Zt = (t) => {
    const o = Math.hypot(t[0], t[1], t[2]) || 1;
    return [t[0] / o, t[1] / o, t[2] / o];
  },
  qh = (t, o, s) => [t[0] + (o[0] - t[0]) * s, t[1] + (o[1] - t[1]) * s, t[2] + (o[2] - t[2]) * s],
  mi = (t) => (t < 0 ? 0 : t > 1 ? 1 : t),
  Ns = (t, o, s) => {
    const a = mi((s - t) / (o - t));
    return a * a * (3 - 2 * a);
  },
  Wo = [0, 1, 0],
  jn = Zt([22, 26, 22]),
  Pc = Zt([1, 0, -1]),
  Nh = Zt(Bn(jn, Pc)),
  zc = (t) => Math.max(0, Math.min(3, t | 0)),
  xi = (...t) => {
    let o = 2166136261;
    for (const s of t) ((o ^= Math.round(s * 64) | 0), (o = Math.imul(o, 16777619)));
    return o >>> 0;
  },
  wl = new Map(),
  z0 = (t) => {
    let o = wl.get(t);
    if (!o) {
      const s = new X0(t);
      ((o = [s.r, s.g, s.b]), wl.set(t, o));
    }
    return o;
  },
  jt = (t, o, s) => [t[0] + (o[0] - t[0]) * s, t[1] + (o[1] - t[1]) * s, t[2] + (o[2] - t[2]) * s],
  Uo = (t, o) => [t[0] * o, t[1] * o, t[2] * o];
function br(t) {
  const o = (t && t.tier) || 'high';
  return { lo: o === 'low', mid: o === 'mid', hi: o !== 'low' && o !== 'mid', P: [], N: [], C: [] };
}
function Wt(t, o, s, a, i, n, e, c, r) {
  let l = Bn(Yo(s, o), Yo(a, o));
  const f = r === 'cam' ? jn : r === 'up' ? Wo : r;
  if (f && Eh(l, f) < 0) {
    let p = s;
    ((s = a),
      (a = p),
      (p = n),
      (n = e),
      (e = p),
      c && Array.isArray(c[0]) && (c = [c[0], c[2], c[1]]),
      (l = xt(l, -1)));
  }
  let h;
  if (c == null) {
    const p = Zt(l);
    h = [p, p, p];
  } else if (typeof c == 'number') {
    const p = Zt(qh(Zt(l), Wo, c));
    h = [p, p, p];
  } else Array.isArray(c[0]) ? (h = c) : (h = [c, c, c]);
  const d = [o, s, a],
    u = [i, n, e];
  for (let p = 0; p < 3; p++)
    (t.P.push(d[p][0], d[p][1], d[p][2]),
      t.N.push(h[p][0], h[p][1], h[p][2]),
      t.C.push(u[p][0], u[p][1], u[p][2]));
}
const _n = (t, o, s, a, i, n, e, c, r, l, f) => {
  (Wt(t, o, s, a, n, e, c, l, f), Wt(t, o, a, i, n, c, r, l, f));
};
function lc(t) {
  if (!t.P.length) return { items: [] };
  const o = new Dt();
  return (
    o.setAttribute('position', new J0(t.P, 3)),
    o.setAttribute('normal', new J0(t.N, 3)),
    o.setAttribute('color', new J0(t.C, 3)),
    o.setAttribute('uv', new J0(new Float32Array((t.P.length / 3) * 2), 2)),
    { items: [{ g: o }] }
  );
}
function Zn(t, o, s, a, i, n, e, c, r, l, f = {}) {
  const h = Math.cos(s),
    d = Math.sin(s),
    u = a / c;
  let p = [o.slice()],
    m = o.slice();
  for (let A = 1; A <= c; A++) {
    const D = (A - 0.5) / c;
    let I = i + n * D * D;
    (f.kink != null && D > f.kink && (I = f.kinkTo),
      (m = [m[0] + Math.sin(I) * h * u, m[1] + Math.cos(I) * u, m[2] + Math.sin(I) * d * u]),
      p.push(m));
  }
  if (f.reach) {
    const [A, D, I] = f.reach;
    for (let z = 0; z < 12; z++) {
      let P = 0;
      for (const v of p) P = Math.max(P, Math.hypot(v[0] - A, v[2] - D) + e * 0.5);
      if (P <= I) break;
      p = p.map((v) => [o[0] + (v[0] - o[0]) * 0.85, v[1], o[2] + (v[2] - o[2]) * 0.85]);
    }
  }
  if (((p = p.map((A) => (A[1] < o[1] + 0.01 && A !== p[0] ? [A[0], o[1] + 0.01, A[2]] : A))), f.top)) {
    let A = 0;
    for (const D of p) A = Math.max(A, D[1]);
    A > f.top && (p = p.map((D) => [D[0], o[1] + (D[1] - o[1]) * ((f.top - o[1]) / (A - o[1])), D[2]]));
  }
  const M = f.nUp ?? 0.55,
    b = Zt(bt(bt(xt(Wo, M), xt(jn, 1 - M)), [h * 0.3, 0, d * 0.3])),
    x = f.wProf || ((A) => 1 - 0.75 * A),
    g = (A) => {
      let D = jt(r, l, Math.pow(A, 0.8));
      return (f.frost && (D = jt(D, f.frost[0], Ns(f.frost[1], 1, A))), D);
    },
    y = [],
    k = [],
    w = [];
  for (let A = 0; A < c; A++) {
    const D = A / c,
      I = p[Math.max(0, A - 1)],
      z = p[A + 1];
    let P = Bn(Yo(z, I), jn);
    (Math.hypot(...P) < 1e-6 && (P = Pc.slice()),
      (P = xt(Zt(P), (e * x(D)) / 2)),
      y.push(Yo(p[A], P)),
      k.push(bt(p[A], P)),
      w.push(g(D)));
  }
  for (let A = 0; A < c - 1; A++)
    _n(t, y[A], k[A], k[A + 1], y[A + 1], w[A], w[A], w[A + 1], w[A + 1], b, 'cam');
  const S = g(1);
  return (Wt(t, y[c - 1], k[c - 1], p[c], w[c - 1], w[c - 1], S, b, 'cam'), p);
}
function qo(t, o, s, a, i, n, e) {
  let c = Bn(Yo(s, o), jn);
  (Math.hypot(...c) < 1e-6 && (c = Pc.slice()), (c = Zt(c)));
  const r = Zt(bt(xt(Wo, 0.5), xt(jn, 0.5)));
  _n(
    t,
    Yo(o, xt(c, a / 2)),
    bt(o, xt(c, a / 2)),
    bt(s, xt(c, i / 2)),
    Yo(s, xt(c, i / 2)),
    n,
    n,
    e,
    e,
    r,
    'cam',
  );
}
function wn(t, o, s, a, i, n, e, c, r = {}) {
  s = Zt(s);
  const l = Math.abs(s[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    f = Zt(Bn(s, l)),
    h = Bn(s, f),
    d = r.phase || 0,
    u = bt(o, xt(s, a * (r.midT ?? 0.5))),
    p = r.inside || u,
    m = n.map(([M, b]) => {
      const x = bt(o, xt(s, a * M)),
        g = i * b,
        y = [],
        k = [];
      for (let w = 0; w < (b > 0 ? e : 1); w++) {
        const S = d + (w / e) * ot,
          A = bt(xt(f, Math.cos(S)), xt(h, Math.sin(S)));
        y.push(bt(x, xt(A, g)));
        const D = (M - (r.midT ?? 0.5)) * 2;
        k.push(
          b > 0 ? Zt(bt(xt(A, 1 - Math.min(0.9, D * D) * 0.6), xt(s, D * 0.9))) : xt(s, M < 0.5 ? -1 : 1),
        );
      }
      return { ring: y, nor: k, col: c(M), pt: b === 0 };
    });
  for (let M = 0; M < m.length - 1; M++) {
    const b = m[M],
      x = m[M + 1];
    for (let g = 0; g < e; g++) {
      const y = (g + 1) % e,
        k = (S, A, D) => Yo(xt(bt(bt(S, A), D), 1 / 3), p),
        w = (S, A, D) => (r.flat ? null : [S, A, D]);
      if (b.pt && !x.pt) {
        const S = b.ring[0],
          A = x.ring[g],
          D = x.ring[y];
        Wt(t, S, A, D, b.col, x.col, x.col, r.flat ? r.flat : w(b.nor[0], x.nor[g], x.nor[y]), k(S, A, D));
      } else if (!b.pt && x.pt) {
        const S = b.ring[g],
          A = b.ring[y],
          D = x.ring[0];
        Wt(t, S, A, D, b.col, b.col, x.col, r.flat ? r.flat : w(b.nor[g], b.nor[y], x.nor[0]), k(S, A, D));
      } else if (!b.pt && !x.pt) {
        const S = b.ring[g],
          A = b.ring[y],
          D = x.ring[y],
          I = x.ring[g];
        (Wt(t, S, A, D, b.col, b.col, x.col, r.flat ? r.flat : w(b.nor[g], b.nor[y], x.nor[y]), k(S, A, D)),
          Wt(t, S, D, I, b.col, x.col, x.col, r.flat ? r.flat : w(b.nor[g], x.nor[y], x.nor[g]), k(S, D, I)));
      }
    }
  }
}
function _a(t, o, s, a, i, n, e, c, r = 0, l = 2, f = null) {
  const h = (x, g, y) => Zt([x / (a * a), ((g + 0.02) / (i * i)) * 0.6, y / (a * a)]),
    d = (x, g, y) => {
      const k = r + (y / n) * ot,
        w = f ? 0.85 + 0.3 * f() : 1;
      return [o + Math.cos(k) * a * x * w, g, s + Math.sin(k) * a * x * w];
    },
    u = [o, i, s],
    p = [],
    m = [];
  for (let x = 0; x < n; x++)
    (p.push(l > 1 ? d(0.62, i * 0.72, x) : d(1, -0.008, x)), l > 1 && m.push(d(1, -0.008, x)));
  const M = jt(c, e, 0.7),
    b = (x) => h(x[0] - o, x[1], x[2] - s);
  for (let x = 0; x < n; x++) {
    const g = (x + 1) % n;
    (Wt(t, u, p[x], p[g], e, l > 1 ? M : c, l > 1 ? M : c, [b(u), b(p[x]), b(p[g])], 'up'),
      l > 1 && _n(t, p[x], m[x], m[g], p[g], M, c, c, M, 0.5, 'up'));
  }
}
function wr(t, o, s, a, i, n = !0) {
  const e = n ? s.length : s.length - 1;
  for (let c = 0; c < e; c++) Wt(t, o, s[c], s[(c + 1) % s.length], a, i, i, Wo, 'up');
}
function k1(t, o, s, a, i, n, e, c, r, l, f = {}) {
  const h = f.notch ?? 0.32,
    d = [],
    u = e + (h > 0 ? h : 0),
    p = ot - (h > 0 ? 2 * h : 0),
    m = h > 0 ? i + 1 : i;
  for (let b = 0; b < m; b++) {
    const x = u + (p * b) / (h > 0, i),
      g = 1 + (l() - 0.5) * (f.wob ?? 0.1) - (f.tear && b === f.tear ? 0.35 : 0);
    d.push([o + Math.cos(x) * a * g, n - 0.002, s + Math.sin(x) * a * g]);
  }
  const M = h > 0 ? [o + Math.cos(e) * a * 0.08, n + 0.002, s + Math.sin(e) * a * 0.08] : [o, n + 0.002, s];
  if (!f.vein) {
    wr(t, M, d, c, r, h <= 0);
    return;
  }
  for (let b = 0; b < d.length; b++) {
    const x = (b + 1) % d.length;
    Wt(t, M, d[b], d[x], c, b % 2 ? f.vein : r, x % 2 ? f.vein : r, Wo, 'up');
  }
}
function Za(t, o, s, a, i, n, e, c, r, l = 0) {
  const f = Math.cos(e),
    h = Math.sin(e),
    d = (p, m, M = a) => [o + f * p - h * m, M, s + h * p + f * m];
  if (!l) {
    const p = d(-i / 2, 0),
      m = d(0, n / 2),
      M = d(i / 2, 0),
      b = d(0, -n / 2);
    (Wt(t, p, m, M, r, c, r, Wo, 'up'), Wt(t, p, M, b, r, r, c, Wo, 'up'));
    return;
  }
  const u = [];
  for (let p = 0; p < l * 2; p++) {
    const m = (p / (l * 2)) * ot + Math.PI / 2,
      M = p % 2 ? 0.42 : p === 0 ? 1 : 0.86;
    u.push(d(Math.cos(m) * i * 0.5 * M, Math.sin(m) * i * 0.5 * M));
  }
  wr(t, d(0, 0, a + 0.002), u, c, r);
}
function yl(t, o, s, a, i, n, e = 0.5, c = 0, r = 0.4) {
  const l = Zt(bt(xt(jn, 1 - e), xt(Wo, e))),
    f = Zt(Bn(l, [0, 0, 1])),
    h = Bn(l, f),
    d = [];
  for (let p = 0; p < s * 2; p++) {
    const m = c + (p / (s * 2)) * ot,
      M = p % 2 ? a * r : a;
    d.push(bt(o, bt(xt(f, Math.cos(m) * M), xt(h, Math.sin(m) * M))));
  }
  const u = Zt(bt(xt(l, 0.35), Wo));
  for (let p = 0; p < d.length; p++) Wt(t, o, d[p], d[(p + 1) % d.length], i, n, n, u, 'cam');
}
function yr(t, o, s, a, i, n, e, c, r = 0.3) {
  const l = bt(o, xt(s, a * 0.45)),
    f = bt(o, xt(s, a)),
    h = bt(l, xt(n, i / 2)),
    d = Yo(l, xt(n, i / 2)),
    u = jt(e, c, 0.5);
  (Wt(t, o, h, f, e, u, c, r, 'cam'), Wt(t, o, f, d, e, c, u, r, 'cam'));
}
const Gh = [
    {
      greens: [7319102, 8962636, 6068788, 10275928],
      tip: 12903034,
      tipK: 0.45,
      foot: 0.55,
      len: [0.95, 1.5],
      w: 0.1,
    },
    {
      greens: [5216826, 6532164, 4162610, 7780428],
      tip: 11064426,
      tipK: 0.4,
      foot: 0.5,
      len: [1.25, 1.88],
      w: 0.11,
    },
    {
      greens: [13149276, 11568710, 14204024, 10254910],
      tip: 15390884,
      tipK: 0.5,
      foot: 0.6,
      len: [1, 1.6],
      w: 0.1,
    },
    {
      greens: [12101766, 10391146, 13286554, 9075292],
      tip: 14208176,
      tipK: 0.3,
      foot: 0.62,
      len: [0.75, 1.3],
      w: 0.09,
    },
  ],
  ya = [7240250, 5913122, 8016438, 4863014],
  Te = 16054524,
  Mi = 12899044,
  bi = 15791868;
function gl(t, o, s, a, i = 0) {
  const n = zc(a),
    e = br(t),
    c = Gh[n],
    r = tt(7121 + (i | 0) * 7919 + n * 613),
    l = [o, s, 0.49],
    f = 1.88,
    h = e.lo ? 4 : e.mid ? 6 : n === 3 ? 8 : 9,
    d = e.lo ? 2 : 3,
    u = r() * ot;
  for (let M = 0; M < h; M++) {
    const b = u + (M / h) * ot + (r() - 0.5) * 0.5,
      x = 0.04 + r() * 0.16,
      g = [o + Math.cos(b) * x, 0, s + Math.sin(b) * x],
      y = b + (r() - 0.5) * 0.9,
      k = 1 - x * 1.6,
      w = (c.len[0] + r() * (c.len[1] - c.len[0])) * (0.75 + 0.25 * k),
      S = z0(c.greens[M % c.greens.length]),
      A = { reach: l, top: f, frost: n === 3 ? [z0(bi), 0.62] : null };
    let D = 0.1 + r() * 0.16,
      I = 0.35 + r() * 0.55;
    (n === 3 && M % 3 === 1 && ((A.kink = 0.4 + r() * 0.2), (A.kinkTo = 1.9 + r() * 0.5)),
      n === 3 && (I += 0.3),
      Zn(e, g, y, w, D, I, c.w * (0.8 + r() * 0.4), d, Uo(S, c.foot), jt(S, z0(c.tip), c.tipK), A));
  }
  const p = (M, b) => {
      const x = u + 0.7 + M * 2.3,
        g = 0.05 + 0.04 * M;
      return [o + Math.cos(x) * g, 0, s + Math.sin(x) * g, x];
    },
    m = (M, b, x, g = {}) => {
      const [y, , k, w] = p(M),
        S = Math.cos(w) * 0.12,
        A = Math.sin(w) * 0.12,
        D = [y + S, b, k + A],
        I = g.hl ?? 0.26,
        z = Zt([S, b, A]),
        P = Yo(D, xt(z, I + 0.02));
      if (
        (qo(
          e,
          [y, 0, k],
          P,
          0.03,
          0.022,
          Uo(z0(5929524), n === 3 ? 1.3 : 0.8),
          z0(n === 3 ? 9075290 : 6982202),
        ),
        g.broken)
      )
        return;
      const v = z0(x);
      (wn(
        e,
        P,
        z,
        I,
        g.r ?? 0.055,
        e.lo
          ? [
              [0, 0],
              [0.5, 1],
              [1, 0],
            ]
          : [
              [0, 0],
              [0.12, 0.85],
              [0.88, 1],
              [1, 0],
            ],
        3,
        (T) => Uo(v, 0.8 + 0.3 * T),
        { phase: w },
      ),
        e.lo ||
          (n === 3
            ? wn(
                e,
                bt(D, xt(z, -0.03)),
                [0, 1, 0],
                0.06,
                0.06,
                [
                  [0, 0.6],
                  [0.4, 1],
                  [1, 0],
                ],
                3,
                () => z0(Te),
                { phase: w + 0.5, inside: bt(D, [0, -0.02, 0]) },
              )
            : qo(e, Yo(D, xt(z, 0.02)), bt(D, xt(z, 0.13)), 0.018, 0.004, z0(6969914), z0(9075290))));
    };
  if (n === 0) {
    e.lo || m(0, 1.15 + r() * 0.2, ya[0], { hl: 0.18, r: 0.04 });
    const M = e.hi ? 2 : 1;
    for (let b = 0; b < M; b++) {
      const x = u + 2 + b * 2.6,
        g = 0.18 + 0.08 * b,
        y = [o + Math.cos(x) * g, 0, s + Math.sin(x) * g],
        k = 0.72 + r() * 0.22,
        w = [y[0] + Math.cos(x) * 0.08, k, y[2] + Math.sin(x) * 0.08];
      e.lo || qo(e, y, w, 0.03, 0.02, z0(5212724), z0(6987840));
      const S = e.lo
        ? [
            [-Math.PI / 2, 0.12],
            [Math.PI / 6, 0.1],
            [(5 * Math.PI) / 6, 0.1],
          ]
        : [
            [-0.45 * Math.PI, 0.13],
            [-0.95 * Math.PI, 0.12],
            [-0.05 * Math.PI, 0.12],
            [0.5 * Math.PI, 0.11],
          ];
      for (const [A, D] of S) {
        const I = bt(xt(Pc, Math.cos(A)), xt(Nh, Math.sin(A))),
          z = Bn(I, jn);
        e.lo
          ? Wt(
              e,
              w,
              bt(w, bt(xt(I, D), xt(z, 0.05))),
              bt(w, Yo(xt(I, D), xt(z, 0.05))),
              z0(12088858),
              z0(16174120),
              z0(16174120),
              0.4,
              'cam',
            )
          : yr(
              e,
              w,
              I,
              D,
              A > 0 ? 0.075 : 0.09,
              Zt(z),
              z0(A > 0 ? 15778874 : 11561492),
              z0(A > 0 ? 16507514 : 16172580),
              0.4,
            );
      }
    }
  } else if (n === 1) {
    const M = e.lo ? 1 : 2;
    for (let b = 0; b < M; b++) m(b, 1.42 + r() * 0.3 - b * 0.12, ya[1]);
  } else if (n === 2) {
    const M = e.lo ? 1 : 2;
    for (let b = 0; b < M; b++) {
      const [x, , g, y] = p(b),
        k = Zn(e, [x, 0, g], y + 0.3, 1.25 + r() * 0.25, 0.08, 0.5, 0.025, 2, z0(10123846), z0(12098146), {
          reach: l,
          top: f,
          wProf: () => 1,
        }),
        w = k[k.length - 1],
        S = e.lo ? 1 : 3;
      for (let A = 0; A < S; A++) {
        const D = (A - (S - 1) / 2) * 0.5;
        Zn(
          e,
          Yo(w, [0, 0.04, 0]),
          y + Math.PI * 0.75 + D,
          A === 1 || S === 1 ? 0.5 : 0.38,
          0.35 + Math.abs(D) * 0.4,
          1.7,
          0.13,
          2,
          z0(13676682),
          z0(16183004),
          { reach: l, top: f, wProf: (I) => 1 - 0.3 * I, nUp: 0.5 },
        );
      }
    }
    e.hi && m(2, 1.3, ya[2], { hl: 0.24, r: 0.06 });
  } else
    (e.lo || m(0, 1 + r() * 0.15, ya[3], { hl: 0.22 }),
      _a(e, o, s, 0.4, e.lo ? 0.08 : 0.11, e.lo ? 5 : 6, z0(Te), z0(Mi), u, e.lo ? 1 : 2, r));
  return lc(e);
}
const Yh = [
    {
      deep: [52, 98, 96],
      mid: [80, 126, 104],
      edge: [116, 132, 92],
      sheen: [196, 216, 220],
      shore: [84, 70, 48],
      shoreA: 0.72,
      rim: [214, 230, 214],
    },
    {
      deep: [34, 82, 88],
      mid: [56, 112, 102],
      edge: [96, 120, 82],
      sheen: [176, 208, 214],
      shore: [72, 62, 42],
      shoreA: 0.75,
      rim: [200, 228, 214],
    },
    {
      deep: [52, 86, 92],
      mid: [84, 116, 112],
      edge: [120, 118, 90],
      sheen: [214, 206, 186],
      shore: [84, 60, 38],
      shoreA: 0.72,
      rim: [226, 214, 186],
    },
    {
      deep: [150, 184, 210],
      mid: [178, 206, 228],
      edge: [206, 224, 238],
      sheen: [240, 246, 252],
      shore: [236, 242, 250],
      shoreA: 0.9,
      rim: [250, 252, 255],
    },
  ],
  Xo = (t, o = 1) => `rgba(${t[0] | 0},${t[1] | 0},${t[2] | 0},${o})`;
function kl(t, o, s) {
  const { X: a, Y: i, PX: n } = o,
    e = zc(s.season),
    c = s.rx,
    r = s.rz,
    l = s.turn || 0,
    f = Yh[e],
    h = tt(xi(s.x, s.z, e, 7)),
    d = r / c,
    u = c * n,
    p = (y, k) => {
      const w = Math.cos(-l),
        S = Math.sin(-l);
      return [(w * y - S * k) * n, ((S * y + w * k) * n) / d];
    };
  (t.save(), t.translate(a(s.x), i(s.z)), t.rotate(l), t.scale(1, d));
  let m = t.createRadialGradient(0, 0, u * 0.86, 0, 0, u * 1.34);
  (m.addColorStop(0, Xo(f.shore, f.shoreA)),
    m.addColorStop(0.32, Xo(f.shore, f.shoreA * 0.82)),
    m.addColorStop(1, Xo(f.shore, 0)),
    (t.fillStyle = m),
    t.beginPath(),
    t.arc(0, 0, u * 1.34, 0, ot),
    t.fill(),
    t.save(),
    t.beginPath(),
    t.arc(0, 0, u, 0, ot),
    t.clip());
  const [M, b] = p(c * 0.3, c * 0.3);
  ((m = t.createRadialGradient(M, b, 0, M * 0.4, b * 0.4, u * 1.1)),
    m.addColorStop(0, Xo(f.deep)),
    m.addColorStop(0.55, Xo(f.mid)),
    m.addColorStop(0.9, Xo(f.edge)),
    m.addColorStop(1, Xo(f.edge)),
    (t.fillStyle = m),
    t.fillRect(-u * 1.2, -u * 1.2, u * 2.4, u * 2.4),
    e === 3 &&
      ((m = t.createRadialGradient(0, 0, u * 0.4, 0, 0, u)),
      m.addColorStop(0, 'rgba(110,146,182,0)'),
      m.addColorStop(0.3, 'rgba(110,146,182,0)'),
      m.addColorStop(0.62, 'rgba(110,146,182,0.62)'),
      m.addColorStop(0.9, 'rgba(110,146,182,0.5)'),
      m.addColorStop(1, 'rgba(110,146,182,0.1)'),
      (t.fillStyle = m),
      t.fillRect(-u, -u, 2 * u, 2 * u)));
  const [x, g] = p(-c * 0.45, -c * 0.45);
  if (
    ((m = t.createRadialGradient(x, g, 0, x, g, u * 0.9)),
    m.addColorStop(0, Xo(f.sheen, e === 3 ? 0.55 : 0.42)),
    m.addColorStop(1, Xo(f.sheen, 0)),
    (t.fillStyle = m),
    t.fillRect(-u, -u, 2 * u, 2 * u),
    (t.lineCap = 'round'),
    e === 3)
  ) {
    ((t.strokeStyle = 'rgba(84,116,150,0.6)'), (t.lineWidth = Math.max(1, 0.055 * n)));
    for (let y = 0; y < 4; y++) {
      let k = h() * ot,
        w = Math.cos(k) * u * 0.12,
        S = Math.sin(k) * u * 0.12,
        A = k + (h() - 0.5) * 0.8;
      (t.beginPath(), t.moveTo(w, S));
      const D = 3 + ((h() * 2) | 0);
      for (let I = 0; I < D; I++)
        ((A += (h() - 0.5) * 1.1),
          (w += Math.cos(A) * u * 0.16),
          (S += Math.sin(A) * u * 0.16),
          t.lineTo(w, S),
          I === 1 &&
            (t.moveTo(w, S),
            t.lineTo(w + Math.cos(A + 1.1) * u * 0.12, S + Math.sin(A + 1.1) * u * 0.12),
            t.moveTo(w, S)));
      t.stroke();
    }
    ((t.strokeStyle = 'rgba(250,252,255,0.45)'), (t.lineWidth = Math.max(1, 0.12 * n)));
    for (let y = 0; y < 3; y++) {
      const k = h() * ot,
        w = u * (0.2 + h() * 0.25);
      (t.beginPath(), t.arc(Math.cos(k) * u * 0.2, Math.sin(k) * u * 0.2, w, k, k + 0.9), t.stroke());
    }
  } else {
    ((t.strokeStyle = Xo(f.sheen, 0.34)), (t.lineWidth = Math.max(1, 0.06 * n)));
    for (let w = 0; w < 3; w++) {
      const S = h() * ot,
        A = u * (0.2 + h() * 0.4),
        D = Math.cos(S) * A,
        I = Math.sin(S) * A,
        z = u * (0.1 + h() * 0.08),
        P = h() * ot;
      for (const v of [1, 1.7]) (t.beginPath(), t.arc(D, I, z * v, P, P + 2.2), t.stroke());
    }
    const [y, k] = p(-c * 0.8, -c * 0.8);
    ((m = t.createRadialGradient(y, k, 0, y, k, u * 0.55)),
      m.addColorStop(0, Xo(_h(f.deep, 0.8), 0.32)),
      m.addColorStop(1, Xo(f.deep, 0)),
      (t.fillStyle = m),
      t.fillRect(-u, -u, 2 * u, 2 * u));
  }
  (t.restore(),
    (t.strokeStyle = Xo(f.rim, e === 3 ? 0.7 : 0.24)),
    (t.lineWidth = Math.max(1, (e === 3 ? 0.14 : 0.08) * n)),
    t.beginPath(),
    t.arc(0, 0, u * 0.975, 0, ot),
    t.stroke(),
    t.restore());
}
const _h = (t, o) => [t[0] * o, t[1] * o, t[2] * o],
  at = {
    lotusC: 11851914,
    lotus: 5018708,
    lotusR: 3042886,
    lotusLift: 5940316,
    lilyC: 9225302,
    lilyR: 5148216,
    brownC: 9998398,
    brownR: 9067050,
    pinkB: 16773364,
    pinkT: 15753358,
    pinkIn: 16769258,
    seedHead: 16046160,
    bud: 16757960,
    budTip: 15885454,
    budFoot: 8038994,
    stalk: 5933626,
    stalkDry: 8021056,
    pod: 10137674,
    podTop: 12635240,
    podDry: 5914664,
    podDryTop: 8018488,
    petal: 16172240,
    petalW: 16773364,
    ripple: 10273468,
    mudIn: 4867128,
    mudRidge: 7103570,
    mudOut: 6971982,
    iceC: 13821684,
    iceR: 16186367,
  },
  fe = [14170156, 16014910, 15768106, 16761418, 12856358],
  $s = [10115626, 12089908, 9062948],
  Sl = [9275002, 11577239, 7301472, 10721930];
function Pl(t, o, s, a, i, n, e, c = 0) {
  const r = zc(e),
    l = br(t),
    f = tt(5807 + (c | 0) * 7919 + r * 421 + (xi(o, s) % 100003)),
    h = Math.cos(n),
    d = Math.sin(n),
    u = (P, v) => [o + h * a * P - d * i * v, s + d * a * P + h * i * v],
    p = (P, v) => u(P * Math.cos(v), P * Math.sin(v)),
    m = Math.min(a, i),
    M = [],
    b = (P, v, T) => M.every(([C, L, $]) => Math.hypot(P - C, v - L) > T + $ + 0.03),
    x = (P, v, T, C, L = 0.5) => {
      const $ = Math.min(C, 0.97 - v / m);
      for (let X = 0; X < 14; X++) {
        const E = T + f() * Math.max(0, $ - T),
          N = P + (f() - 0.5) * 2 * L,
          [q, O] = p(E, N);
        if (b(q, O, v)) return (M.push([q, O, v]), [q, O, N, E]);
      }
      return null;
    },
    g = f() * ot,
    y = l.lo,
    k = l.hi,
    w = (P) => fo[0] + 0.006 + (P % 4) * 0.002;
  let S = 0;
  if (r === 1) {
    const P = [g, g + 2.3 + f() * 0.5],
      v = y ? 4 : 5;
    for (let X = 0; X < v; X++) {
      const E = 0.28 + f() * 0.14,
        N = x(P[X % 2], E, 0.4, 0.92, 0.6);
      N &&
        k1(
          l,
          N[0],
          N[1],
          E,
          y ? 5 : 8,
          w(S++),
          f() * ot,
          z0(at.lotusC),
          z0(X % 3 ? at.lotus : at.lotusR),
          f,
          { notch: 0, vein: z0(at.lotusR) },
        );
    }
    const T = y ? 0 : l.mid ? 1 : 2;
    for (let X = 0; X < T; X++) {
      const E = 0.28 + f() * 0.05,
        N = x(P[X % 2] + 0.35, E, 0.6, 0.94, 0.5);
      if (!N) continue;
      const q = Xh - 0.1 - f() * 0.03,
        O = 7,
        _ = f() * ot,
        V = [N[0], q, N[1]],
        R = [];
      for (let F = 0; F < O; F++) {
        const W = _ + (F / O) * ot;
        R.push([N[0] + Math.cos(W) * E, q + 0.07 + (F % 2) * 0.018 - 0.01, N[1] + Math.sin(W) * E]);
      }
      for (let F = 0; F < O; F++)
        Wt(l, V, R[F], R[(F + 1) % O], z0(at.lotusC), z0(at.lotusLift), z0(at.lotusLift), 0.5, 'up');
      qo(l, [N[0] + 0.03, te, N[1]], [N[0], q, N[1]], 0.03, 0.025, z0(at.stalk), z0(at.stalk));
    }
    const C = (X, E, N, q) => {
        const O = [X, N, E];
        qo(l, [X - 0.02, te, E + 0.02], O, 0.032, 0.026, z0(at.stalk), z0(at.stalk));
        const _ = y
          ? [[5, 0.85, 0.2, 0.14]]
          : q
            ? [
                [5, 1, 0.22, 0.15],
                [4, 0.45, 0.17, 0.12],
              ]
            : [
                [5, 0.9, 0.19, 0.13],
                [3, 0.4, 0.15, 0.11],
              ];
        let V = f() * ot;
        for (const [R, F, W, H] of _) {
          for (let n0 = 0; n0 < R; n0++) {
            const c0 = V + (n0 / R) * ot,
              o0 = Zt([Math.cos(c0) * Math.sin(F), Math.cos(F), Math.sin(c0) * Math.sin(F)]),
              e0 = [-Math.sin(c0), 0, Math.cos(c0)];
            yr(l, bt(O, xt(o0, 0.015)), o0, W, H, e0, z0(F < 0.6 ? at.pinkIn : at.pinkB), z0(at.pinkT), 0.8);
          }
          V += Math.PI / R;
        }
        y ||
          wn(
            l,
            bt(O, [0, 0.02, 0]),
            [0, 1, 0],
            0.06,
            0.05,
            [
              [0, 0.6],
              [1, 1],
              [1, 0],
            ],
            4,
            () => z0(at.seedHead),
            { phase: 0.4, inside: bt(O, [0, 0.03, 0]), flat: 0.6 },
          );
      },
      L = y ? 1 : 2;
    for (let X = 0; X < L; X++) {
      const E = x(P[X % 2] - 0.3, 0.2, 0.45, 0.88, 0.5);
      E && C(E[0], E[1], 0.24 + f() * 0.07, X === 0);
    }
    const $ = y ? 1 : 2;
    for (let X = 0; X < $; X++) {
      const E = x(P[(X + 1) % 2] + 0.2, 0.06, 0.45, 0.88, 0.6);
      if (!E) continue;
      const N = 0.2 + f() * 0.08,
        q = [(f() - 0.5) * 0.08, 0, (f() - 0.5) * 0.08],
        O = bt([E[0], N, E[1]], q);
      (qo(l, [E[0], te, E[1]], O, 0.026, 0.02, z0(at.stalk), z0(at.stalk)),
        wn(
          l,
          O,
          Zt(bt([0, 1, 0], xt(q, 2))),
          0.2,
          0.07,
          y
            ? [
                [0, 0],
                [0.4, 1],
                [1, 0],
              ]
            : [
                [0, 0],
                [0.35, 1],
                [0.75, 0.6],
                [1, 0],
              ],
          y ? 3 : 4,
          (_) => jt(jt(z0(at.budFoot), z0(at.bud), Ns(0, 0.35, _)), z0(at.budTip), Ns(0.5, 1, _)),
          { phase: f() * 3, flat: 0.6 },
        ));
    }
    if (!y) {
      const X = x(P[0] + 0.6, 0.08, 0.5, 0.88, 0.5);
      if (X) {
        const E = 0.3 + f() * 0.06,
          N = [X[0], E, X[1]];
        (qo(l, [X[0], te, X[1]], N, 0.026, 0.022, z0(at.stalk), z0(at.stalk)),
          wn(
            l,
            N,
            Zt([0.15, 1, 0.1]),
            0.08,
            0.07,
            [
              [0, 0.3],
              [0.85, 1],
              [1, 0],
            ],
            5,
            (q) => (q > 0.9 ? z0(at.podTop) : jt(z0(at.stalk), z0(at.pod), q)),
            { phase: 0.2, inside: bt(N, [0, 0.03, 0]) },
          ));
      }
    }
  } else if (r === 0) {
    const P = [g, g + 2.6],
      v = y ? 4 : l.mid ? 5 : 7;
    for (let N = 0; N < v; N++) {
      const q = 0.13 + f() * 0.1,
        O = x(P[N % 2], q, 0.4, 0.9, 0.6);
      O && k1(l, O[0], O[1], q, y ? 5 : 7, w(S++), f() * ot, z0(at.lilyC), z0(at.lilyR), f);
    }
    if (!y) {
      const N = x(P[0] + 0.25, 0.05, 0.5, 0.85, 0.4);
      N &&
        wn(
          l,
          [N[0], te, N[1]],
          [0, 1, 0],
          0.13,
          0.05,
          [
            [0, 0],
            [0.4, 1],
            [1, 0],
          ],
          4,
          (q) => jt(z0(9087056), z0(16774896), Ns(0.1, 0.5, q)),
          { phase: 0.3 },
        );
    }
    const T = y ? 6 : l.mid ? 12 : 16,
      C = g + Math.PI + (f() - 0.5),
      [L, $] = p(0.7, C),
      [X, E] = p(0.2, C + 0.9);
    for (let N = 0; N < T; N++) {
      const q = f(),
        O = L + (X - L) * q + (f() - 0.5) * 0.5,
        _ = $ + (E - $) * q + (f() - 0.5) * 0.5;
      Za(l, O, _, w(S++), 0.11, 0.075, f() * ot, z0(N % 3 ? at.petal : at.petalW), z0(at.petal));
    }
    if (!y) {
      const [N, q] = p(0.45, g + 1.3),
        O = f() * ot;
      for (const [_, V, R] of [
        [0.2, 7, 4.4],
        [0.38, 10, 4],
      ]) {
        const W = fo[0] + 0.001,
          H = z0(at.ripple);
        for (let n0 = 0; n0 < V; n0++) {
          const c0 = O + (R * n0) / V,
            o0 = O + (R * (n0 + 1)) / V,
            e0 = (s0, d0) => [N + Math.cos(s0) * (_ + d0), W, q + Math.sin(s0) * (_ + d0) * 0.92];
          _n(
            l,
            e0(c0, -0.03 / 2),
            e0(c0, 0.03 / 2),
            e0(o0, 0.03 / 2),
            e0(o0, -0.03 / 2),
            H,
            H,
            H,
            H,
            Wo,
            'up',
          );
        }
      }
    }
  } else if (r === 2) {
    const P = [g, g + 2.4],
      v = y ? 3 : l.mid ? 4 : 5;
    for (let L = 0; L < v; L++) {
      const $ = 0.17 + f() * 0.12,
        X = x(P[L % 2], $, 0.42, 0.9, 0.6);
      X &&
        k1(
          l,
          X[0],
          X[1],
          $,
          y ? 5 : 7,
          w(S++),
          f() * ot,
          z0(L % 2 ? at.brownC : at.lilyC),
          z0(at.brownR),
          f,
          { tear: L % 2 ? 3 : 0, wob: 0.2, notch: L % 2 ? 0.5 : 0 },
        );
    }
    const T = y ? 4 : l.mid ? 8 : 10;
    for (let L = 0; L < T; L++) {
      const $ = x(g + f() * ot, 0.08, 0.2, 0.9, 3.2);
      if (!$) continue;
      const X = k && L < 3,
        E = X ? fe[L % fe.length] : L % 3 === 0 ? $s[L % 3] : fe[(L * 3) % fe.length];
      Za(l, $[0], $[1], w(S++), X ? 0.26 : 0.2, 0.11, f() * ot, Uo(z0(E), 1.05), Uo(z0(E), 0.82), X ? 5 : 0);
    }
    const C = y ? 1 : 2;
    for (let L = 0; L < C; L++) {
      const $ = x(P[L % 2] + 0.4, 0.1, 0.5, 0.88, 0.5);
      if (!$) continue;
      const X = 0.3 + f() * 0.1,
        E = f() * ot,
        N = [$[0] + Math.cos(E) * 0.04, X * 0.6, $[1] + Math.sin(E) * 0.04],
        q = [$[0] + Math.cos(E) * 0.12, X, $[1] + Math.sin(E) * 0.12];
      (qo(l, [$[0], te, $[1]], N, 0.026, 0.022, z0(at.stalkDry), z0(at.stalkDry)),
        qo(l, N, q, 0.022, 0.02, z0(at.stalkDry), z0(at.stalkDry)),
        wn(
          l,
          q,
          Zt([Math.cos(E) * 1.2, 0.5, Math.sin(E) * 1.2]),
          0.08,
          0.07,
          [
            [0, 0.3],
            [0.85, 1],
            [1, 0],
          ],
          y ? 4 : 5,
          (O) => (O > 0.9 ? z0(at.podDryTop) : z0(at.podDry)),
          { phase: 0.2 },
        ));
    }
    if (k)
      for (let L = 0; L < 2; L++) {
        const $ = x(g + 1.2 + L * 2.5, 0.05, 0.55, 0.9, 0.5);
        $ &&
          Zn(l, [$[0], te, $[1]], f() * ot, 0.34, 0.15, 0, 0.03, 2, z0(at.stalkDry), z0(10123850), {
            kink: 0.5,
            kinkTo: 2.2,
            top: 0.45,
            wProf: () => 1,
          });
      }
  } else {
    const P = y ? 4 : l.mid ? 6 : 8,
      v = [];
    for (let C = 0; C < P; C++) {
      const L = (C % 3 === 2 ? 0.2 : 0.3) + f() * 0.2,
        $ = x(g + (C / P) * ot, L, 0.42, 0.95, 0.45);
      if (!$) continue;
      const X = y ? 4 : 6,
        E = f() * ot,
        N = [];
      for (let q = 0; q < X; q++) {
        const O = E + ((q + (f() - 0.5) * 0.5) / X) * ot,
          _ = 0.72 + f() * 0.38;
        N.push([$[0] + Math.cos(O) * L * _, fo[0] + 0.004, $[1] + Math.sin(O) * L * _]);
      }
      (wr(l, [$[0], fo[0] + 0.008, $[1]], N, z0(at.iceC), z0(at.iceR)), v.push([$[0], $[1], L]));
    }
    if (!y)
      for (let C = 0; C < Math.min(3, v.length); C++) {
        const [L, $, X] = v[C];
        Za(
          l,
          L + (f() - 0.5) * X * 0.3,
          $ + (f() - 0.5) * X * 0.3,
          fo[0] + 0.012,
          X * 1.1,
          X * 0.6,
          f() * ot,
          z0(Te),
          z0(14871284),
        );
      }
    const T = y ? 2 : l.mid ? 4 : 6;
    for (let C = 0; C < T; C++) {
      const [L, $] = p(0.62 + f() * 0.3, g + f() * ot);
      Zn(
        l,
        [L, te, $],
        f() * ot,
        0.3 + f() * 0.16,
        0.12 + f() * 0.3,
        0.4,
        0.04,
        2,
        z0(9075290),
        z0(12101768),
        { top: 0.45, frost: [z0(bi), 0.5], wProf: (X) => 1 - 0.4 * X, kink: C % 2 ? 0.5 : null, kinkTo: 2 },
      );
    }
  }
  if (t.stoneBank) return lc(l);
  const A = r === 3,
    D = y ? 2 : (l.mid, 3),
    I = y ? 3 : 5;
  for (let P = 0; P < D; P++) {
    const v = g + 0.4 + (P / D) * ot + f() * 0.4,
      T = 0.9 + f() * 0.5,
      C = A ? 0.08 : 0.042,
      L = z0(A ? 14477554 : at.mudIn),
      $ = z0(A ? Te : at.mudRidge),
      X = z0(A ? 15265526 : at.mudOut);
    for (let E = 0; E < I; E++) {
      const N = v + (T * E) / I,
        q = v + (T * (E + 1)) / I,
        O = (e0) => Math.sin(Math.PI * mi((e0 - v) / T)),
        _ = (e0, s0, d0) => {
          const [b0, B] = p(s0, e0);
          return [b0, d0, B];
        },
        V = O(N),
        R = O(q),
        F = _(N, 0.97, fo[0] + 0.002),
        W = _(q, 0.97, fo[0] + 0.002),
        H = _(N, 1 + 0.06 * V, fo[0] + (C - fo[0]) * V),
        n0 = _(q, 1 + 0.06 * R, fo[0] + (C - fo[0]) * R),
        c0 = _(N, 1.04 + 0.12 * V, fo[0]),
        o0 = _(q, 1.04 + 0.12 * R, fo[0]);
      if (y) {
        _n(l, F, c0, o0, W, L, X, X, L, Wo, 'up');
        continue;
      }
      (_n(l, F, H, n0, W, L, $, $, L, 0.6, 'up'), _n(l, H, c0, o0, n0, $, X, X, $, 0.6, 'up'));
    }
  }
  const z = y ? 3 : l.mid ? 4 : 5;
  for (let P = 0; P < z; P++) {
    const v = g + 1.1 + (P / z) * ot + f() * 0.5,
      T = 0.98 + f() * 0.12,
      [C, L] = p(T, v),
      $ = 0.08 + f() * 0.07,
      X = 0.035 + f() * 0.015,
      E = y ? 3 : 5,
      N = f() * ot,
      q = [C + (f() - 0.5) * $ * 0.4, X + fo[0], L + (f() - 0.5) * $ * 0.4],
      O = [];
    for (let R = 0; R < E; R++) {
      const F = N + (R / E) * ot,
        W = 0.8 + f() * 0.4;
      O.push([C + Math.cos(F) * $ * W, fo[0], L + Math.sin(F) * $ * W * 0.75]);
    }
    const _ = z0(Sl[P % Sl.length]),
      V = A ? z0(Te) : Uo(_, 1.15);
    for (let R = 0; R < E; R++) Wt(l, q, O[R], O[(R + 1) % E], V, Uo(_, 0.85), Uo(_, 0.85), 0.35, 'up');
  }
  return lc(l);
}
const Ps = [
    { a: 11064418, b: 5212722, root: 4090410 },
    { a: 8174668, b: 3107370, root: 2379818 },
    { a: 15121484, b: 10119722, root: 6965796 },
    { a: 11045468, b: 6967864, root: 4864554 },
  ],
  ge = [
    [9225296, 6199862],
    [6201408, 3041832],
    [13148240, 9071152],
    [12101768, 9075292],
  ],
  S1 = [[15918276, 14203018], [16775404, 15259832], [14697518, 11561528, 15242812], [14203018]];
function Zh(t, o, s, a, i = 0) {
  const n = zc(a),
    e = br(t),
    c = i | 0,
    r = tt(9203 + c * 7919 + n * 337),
    l = ((c % 4) + 4) % 4,
    f = r() * ot,
    h = [o, s, 0.58],
    d = 0.48,
    u = e.lo,
    p = e.hi,
    m = Zt(bt(xt(Wo, 0.85), xt(jn, 0.15))),
    M = (A, D, I, z, P = !1) => {
      for (let v = 0; v < A; v++) {
        const T = f + (v / A) * ot + (r() - 0.5) * 0.4,
          C = D[0] + r() * (D[1] - D[0]),
          L = I[0] + r() * (I[1] - I[0]),
          $ = o + Math.cos(T) * 0.04,
          X = s + Math.sin(T) * 0.04,
          E = Math.cos(T),
          N = Math.sin(T),
          q = (U, i0, r0 = 0) => {
            const p0 = C * U,
              y0 = 0.025 + L * 4 * U * (1 - U) + (P ? 0 : 0.04) * U + r0;
            return [$ + E * p0 - N * i0, Math.min(d, y0), X + N * p0 + E * i0];
          },
          O = z0(z.a),
          _ = z0(z.b),
          V = z0(z.root),
          R = q(0, 0),
          F = q(1, 0);
        if (u) {
          const U = q(0.45, -0.1),
            i0 = q(0.45, 0.1);
          (Wt(e, R, U, i0, V, _, O, m, 'cam'), Wt(e, U, F, i0, _, jt(O, _, 0.3), O, m, 'cam'));
          continue;
        }
        const W = 0.095 + r() * 0.025,
          H = 0.075,
          n0 = q(0.32, -W, -0.02),
          c0 = q(0.32, 0, 0.012),
          o0 = q(0.32, W, -0.02),
          e0 = q(0.68, -H, -0.02),
          s0 = q(0.68, 0, 0.01),
          d0 = q(0.68, H, -0.02),
          b0 = -0.742 * N - 0.453 * E > 0,
          B = b0 ? O : _,
          G = b0 ? _ : O;
        (Wt(e, R, n0, c0, V, B, jt(B, O, 0.5), 0.55, 'cam'),
          Wt(e, R, c0, o0, V, jt(G, O, 0.5), G, 0.55, 'cam'),
          _n(e, n0, e0, s0, c0, B, B, jt(B, O, 0.5), jt(B, O, 0.5), 0.55, 'cam'),
          _n(e, c0, s0, d0, o0, jt(G, O, 0.5), jt(G, O, 0.5), G, G, 0.55, 'cam'),
          Wt(e, e0, F, s0, B, jt(O, _, 0.4), B, 0.55, 'cam'),
          Wt(e, s0, F, d0, G, jt(O, _, 0.4), G, 0.55, 'cam'));
      }
    },
    b = (A, D, I, z = 0.3) => {
      const [P, v] = I;
      for (let T = 0; T < A; T++) {
        const C = f + 0.4 + (T / A) * ot + (r() - 0.5) * 0.8,
          L = r() * z;
        Zn(
          e,
          [o + Math.cos(C) * L, 0, s + Math.sin(C) * L],
          C + (r() - 0.5),
          D[0] + r() * (D[1] - D[0]),
          0.15 + r() * 0.25,
          0.6 + r() * 0.5,
          0.045,
          u ? 1 : 2,
          Uo(z0(v), 0.75),
          T % 2 ? z0(P) : jt(z0(P), z0(v), 0.4),
          { reach: h, top: d, nUp: 0.7 },
        );
      }
    },
    x = (A, D, I, z, P, v, T = 4880944) => {
      for (let C = 0; C < A; C++) {
        const L = f + 1.1 + (C / A) * ot + (r() - 0.5) * 0.7,
          $ = 0.1 + r() * 0.3,
          X = [o + Math.cos(L) * $, 0, s + Math.sin(L) * $],
          E = D[0] + r() * (D[1] - D[0]),
          N = [X[0] + Math.cos(L) * 0.05, E, X[2] + Math.sin(L) * 0.05];
        (u || qo(e, X, N, 0.024, 0.016, Uo(z0(T), 0.8), z0(T)),
          u ? yl(e, N, 3, v, z0(I), z0(z), 0.55, r() * 3, 1) : yl(e, N, P, v, z0(I), z0(z), 0.55, r() * 3));
      }
    },
    g = (A, D, I = 0.3) => {
      for (let z = 0; z < A; z++) {
        const P = f + (z / A) * ot * 0.8 + (r() - 0.5) * 0.3,
          v = I * (0.85 + r() * 0.3),
          T = o + Math.cos(P) * v,
          C = s + Math.sin(P) * v,
          L = z === 0,
          $ = (L ? 0.15 : 0.08) + r() * 0.05,
          X = (L ? 0.12 : 0.075) + r() * 0.025,
          E = z0(D[z % D.length]),
          N = [(r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.04];
        qo(e, [T, 0, C], bt([T, $, C], N), L ? 0.05 : 0.035, L ? 0.04 : 0.028, z0(14208180), z0(15788248));
        const q = bt([T, $ - 0.01, C], N);
        wn(
          e,
          q,
          [0, 1, 0],
          X * 0.6,
          X,
          u || !L
            ? [
                [0, 1],
                [1, 0],
              ]
            : [
                [0, 1],
                [0.4, 0.8],
                [1, 0],
              ],
          u ? 4 : 6,
          (O) => (O < 0.1 ? jt(z0(15260864), E, 0.25) : jt(E, jt(E, z0(16777215), 0.2), Ns(0.1, 1, O))),
          { phase: r() * 3, inside: bt(q, [0, X * 0.2, 0]), flat: 0.55 },
        );
      }
    },
    y = (A, D, I, z, P = 0.5, v = 0, T = 0) => {
      for (let C = 0; C < A; C++) {
        const L = r() * ot,
          $ = Math.sqrt(r()) * P,
          X = o + Math.cos(L) * $,
          E = s + Math.sin(L) * $ * 0.8,
          N = z0(D[C % D.length]),
          q = Math.min(I * (0.8 + r() * 0.4), 2 * (0.58 - $));
        Za(
          e,
          X,
          E,
          fo[0] + 0.004 + (1 - $ / P) * 0.02 + (C % 3) * 0.002,
          q,
          z * (0.8 + r() * 0.4),
          r() * ot,
          Uo(N, 1.04),
          Uo(N, 0.8),
          C < T ? v : 0,
        );
      }
    },
    k = (A, D) =>
      _a(e, o + (r() - 0.5) * 0.1, s + (r() - 0.5) * 0.1, A, D, u ? 5 : 6, z0(Te), z0(Mi), f, u ? 1 : 2, r),
    w = (A, D = !0) => {
      for (let I = 0; I < A; I++) {
        const z = f + (I / A) * ot + (r() - 0.5) * 0.5,
          P = 0.05 + r() * 0.2,
          v = Zn(
            e,
            [o + Math.cos(z) * P, 0, s + Math.sin(z) * P],
            z,
            0.32 + r() * 0.16,
            0.1 + r() * 0.2,
            1.1 + r() * 0.5,
            0.04,
            u ? 1 : 2,
            z0(6969924),
            z0(11049082),
            { reach: h, top: d, nUp: 0.65, wProf: (T) => 1 - 0.5 * T },
          );
        if (D && !u) {
          const T = v[v.length - 2];
          wn(
            e,
            bt(T, [0, -0.012, 0]),
            [0, 1, 0],
            0.045,
            0.05,
            [
              [0, 1],
              [1, 0],
            ],
            3,
            () => z0(Te),
            { phase: z, inside: bt(T, [0, -0.03, 0]) },
          );
        }
      }
    },
    S = (A, D = 0.22) => {
      for (let I = 0; I < A; I++) {
        const z = f + (I / A) * ot * 1.3 + (r() - 0.5) * 0.4,
          P = D * (0.4 + r() * 0.7),
          v = 0.12 + r() * 0.12,
          T = [o + Math.cos(z) * P, v, s + Math.sin(z) * P];
        wn(
          e,
          bt(T, [0, -0.035, 0]),
          [0, 1, 0],
          0.07,
          0.04,
          [
            [0, 0],
            [0.5, 1],
            [1, 0],
          ],
          3,
          (C) => jt(z0(10097696), z0(15216698), C),
          { phase: z },
        );
      }
    };
  if (n === 0)
    if (l === 0) {
      if ((M(5, [0.34, 0.46], [0.18, 0.26], Ps[0]), !u))
        for (let A = 0; A < 2; A++) {
          const D = f + 0.5 + A * 2.5,
            I = 0.08;
          Zn(
            e,
            [o + Math.cos(D) * I, 0, s + Math.sin(D) * I],
            D,
            0.26,
            0.05,
            3.4,
            0.045,
            3,
            z0(6195764),
            z0(12114040),
            { reach: h, top: d, wProf: () => 1 },
          );
        }
      p && b(2, [0.25, 0.35], ge[0]);
    } else
      l === 1
        ? (b(u ? 2 : 4, [0.18, 0.28], ge[0], 0.25),
          x(u ? 3 : 5, [0.12, 0.22], 16773808, 10650864, 5, 0.085),
          p && y(4, [16172240, 16773364], 0.11, 0.075, 0.5))
        : l === 2
          ? (y(u ? 8 : 18, [16299208, 16773364, 16027824], 0.14, 0.09, 0.5),
            u || b(3, [0.2, 0.3], ge[0], 0.2),
            p && x(2, [0.12, 0.2], 16773808, 10650864, 5, 0.08))
          : (_a(e, o, s, 0.36, 0.09, u ? 4 : 6, z0(10273878), z0(5933622), f, u ? 1 : 2, r),
            g(u ? 2 : 3, S1[0], 0.32),
            p && y(4, [16172240, 16773364], 0.11, 0.075, 0.55));
  else if (n === 1)
    l === 0
      ? (M(u ? 5 : 6, [0.42, 0.52], [0.26, 0.36], Ps[1]), p && b(2, [0.3, 0.42], ge[1]))
      : l === 1
        ? (b(u ? 3 : 7, [0.32, 0.48], ge[1]), x(u ? 2 : 4, [0.24, 0.42], 15913024, 16447210, 6, 0.07))
        : l === 2
          ? (_a(e, o, s, 0.38, 0.1, u ? 4 : 6, z0(9223244), z0(4881972), f, u ? 1 : 2, r),
            g(u ? 2 : 3, S1[1], 0.33),
            p && b(2, [0.3, 0.4], ge[1]))
          : (M(u ? 3 : 4, [0.38, 0.5], [0.24, 0.34], Ps[1]),
            b(u ? 3 : 4, [0.34, 0.48], ge[1]),
            u || x(1, [0.3, 0.4], 15913024, 16447210, 6, 0.07));
  else if (n === 2)
    if (l === 0) y(u ? 8 : 18, [...fe, ...$s], 0.22, 0.12, 0.5, 5, p ? 3 : 0);
    else if (l === 1) (g(u ? 2 : 4, S1[2], 0.3), u || y(p ? 8 : 5, [...fe, ...$s], 0.2, 0.11, 0.5));
    else if (l === 2) {
      const A = u ? 2 : 3;
      for (let D = 0; D < A; D++) {
        const I = f + (D / A) * ot + r() * 0.5,
          z = 0.12 + r() * 0.18,
          P = [o + Math.cos(I) * z, 0, s + Math.sin(I) * z],
          v = [P[0] + Math.cos(I) * 0.04, 0.3 + r() * 0.07, P[2] + Math.sin(I) * 0.04];
        qo(e, P, v, 0.026, 0.018, z0(4090412), z0(5933626));
        const T = u ? 3 : 6,
          C = r() * ot;
        for (let L = 0; L < T; L++) {
          const $ = C + (L / T) * ot,
            X = Zt([Math.cos($), -0.25 + (L % 2) * 0.2, Math.sin($)]),
            E = [-Math.sin($), 0, Math.cos($)];
          (yr(e, v, X, 0.11, 0.04, E, z0(11015198), z0(15745068), 0.35),
            !u &&
              L % 2 === 0 &&
              qo(
                e,
                v,
                bt(v, [Math.cos($ + 0.5) * 0.1, 0.1, Math.sin($ + 0.5) * 0.1]),
                0.014,
                0.006,
                z0(14164010),
                z0(16281706),
              ));
        }
      }
      u || y(p ? 6 : 3, [...fe, ...$s], 0.2, 0.11, 0.5);
    } else (M(5, [0.36, 0.48], [0.2, 0.3], Ps[2]), y(p ? 6 : 3, [...fe, ...$s], 0.2, 0.11, 0.5));
  else if (l === 0) (k(0.42, 0.1), w(u ? 3 : 6));
  else if (l === 1) {
    if ((k(0.36, 0.09), !u))
      for (let A = 0; A < 4; A++) {
        const D = f + A * 1.6;
        Zn(
          e,
          [o + Math.cos(D) * 0.05, 0, s + Math.sin(D) * 0.05],
          D,
          0.3,
          0.3,
          0.9,
          0.03,
          2,
          z0(4863016),
          z0(6965816),
          { reach: h, top: d, wProf: () => 1 },
        );
      }
    (S(u ? 3 : 7), p && y(3, [3037748, 4090426], 0.12, 0.06, 0.3));
  } else
    l === 2
      ? (M(u ? 2 : 4, [0.34, 0.44], [0.12, 0.18], Ps[3], !0), k(0.4, 0.11))
      : (k(0.38, 0.09), w(u ? 2 : 3), S(u ? 2 : 5, 0.25));
  return lc(e);
}
const Ut = Co,
  wi = new Ut(0, 1, 0),
  ro = Math.PI * 2,
  zs = [0.5426, 0.6412, 0.5426],
  ht = {
    bone: 15656655,
    boneShade: 12167304,
    boneEnd: 14207398,
    socket: 2760218,
    ivory: 15919826,
    ivoryBase: 12100218,
    antler: 15787726,
    antlerBase: 11047024,
    inLip: 4075815,
    inNear: 2760987,
    inMid: 1182987,
    inDeep: 197122,
    earth: 7233098,
    earthDark: 4865586,
    earthLight: 9206884,
    pebble: 11050640,
    root: 4994600,
    rootTip: 7230012,
    branch: 8021584,
    branchDark: 5128244,
    claw: 2762274,
    clawLight: 15788248,
    snow: 15922938,
    snowShade: 11846874,
    ice: 13624564,
    iceTip: 10274020,
    rime: 14674419,
    rope: 12560252,
    ropeDark: 8810574,
    stake: 6967352,
    moss: 7307072,
    mossLight: 10136152,
  },
  zl = [12855324, 14172202, 10886170, 14708826, 13382178],
  Ie = [
    [6261304, 11061350],
    [3107372, 6988872],
    [9073728, 13283952],
    [9079402, 13158576],
  ],
  H1 = [16169164, 16774890, 16308320, 13936876],
  Me = [13124650, 14718510, 12073514, 13924394, 10115626, 15512640],
  vl = [3041840, 5939274],
  Oh = [4933184, 7301472, 9275002, 11577239, 13879733, 15722192],
  Wh = [2631477, 4276314, 5593200, 8159637, 10594750, 13488343],
  Fh = [14806520, 15792127, 16579839],
  Vh = [
    ['summit', 'moss', 'bare', [1.04, 0.98, 0.99]],
    ['summit', 'moss', 'moss', [0.95, 1, 0.92]],
    ['summit', 'bare', 'bare', [1.06, 0.98, 0.9]],
    ['slate', 'snow', 'snow', [1, 1, 1]],
  ],
  U1 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t),
  ko = (t, o, s) => {
    const a = U1((s - t) / (o - t));
    return a * a * (3 - 2 * a);
  },
  P1 = new Map(),
  Lt = (t) => (t && t.isColor ? t : (P1.has(t) || P1.set(t, new X0(t)), P1.get(t))),
  yn = (t, o, s, a) => (i, n, e, c, r, l, f) => f.copy(Lt(t)).lerp(Lt(o), ko(s, a, n)),
  Bh = (t) => Math.atan2(-Math.cos(t), -Math.sin(t));
function vc(t, o, s, a, i) {
  const n = (t && t.art) || null,
    e = (t && t.tier) || 'high',
    c = Math.max(0, Math.min(3, i | 0)),
    r = Math.cos(a),
    l = Math.sin(a),
    f = [r * zs[0] - l * zs[2], zs[1], l * zs[0] + r * zs[2]],
    h = Math.hypot(f[0], f[2]),
    d = Vh[c];
  return {
    art: n,
    tier: e,
    low: e === 'low',
    mid: e === 'mid',
    high: e !== 'low' && e !== 'mid',
    yaw: a,
    x: o,
    z: s,
    sIx: c,
    winter: c === 3,
    cam: f,
    camH: [f[0] / h, f[2] / h],
    right: [f[2] / h, -f[0] / h],
    strata: d[0],
    capMain: d[1],
    capLess: d[2],
    tint: new X0(d[3][0], d[3][1], d[3][2]),
    seen: (u, p, m = -0.25) => (u * f[0] + p * f[2]) / (h * (Math.hypot(u, p) || 1)) > m,
    base: new O0().makeRotationY(a).setPosition(o, 0, s),
    out: { items: [], stone: [], mud: [], stripe: [] },
    tally: (t && t.tally) || null,
    tag: '',
    noFit: !!(t && t.fit === !1),
    hits: [],
    shade: (u, p) => (p < -0.6 ? 0.72 : 1) * (0.8 + 0.2 * ko(0, 0.45, u)),
  };
}
function jh(t, o) {
  const s = t.attributes.position,
    a = [];
  for (let n = 0; n < s.count; n += 3) Math.max(s.getY(n), s.getY(n + 1), s.getY(n + 2)) >= o && a.push(n);
  if (a.length * 3 === s.count) return t;
  const i = new Dt();
  for (const [n, e] of Object.entries(t.attributes)) {
    const c = new Float32Array(a.length * 3 * e.itemSize);
    (a.forEach((r, l) => {
      for (let f = 0; f < 3 * e.itemSize; f++) c[l * 3 * e.itemSize + f] = e.array[r * e.itemSize + f];
    }),
      i.setAttribute(n, new At(c, e.itemSize)));
  }
  return i;
}
function $t(t, o, s, a, i = {}) {
  let n = o.index ? o.toNonIndexed() : o.clone();
  if ((s && n.applyMatrix4(s), i.cull !== void 0 && (n = jh(n, i.cull)), !n.attributes.position.count))
    return null;
  (i.flat || !n.attributes.normal) && (n.deleteAttribute('normal'), n.computeVertexNormals());
  const e = a === null ? n.attributes.color : null,
    c = typeof a == 'function' || e ? null : Lt(a),
    r = n.attributes.position,
    l = n.attributes.normal,
    f = r.count,
    h = new Float32Array(f * 3),
    d = new X0(),
    u = i.k ?? 1;
  for (let p = 0; p < f; p++) {
    const m = r.getX(p),
      M = r.getY(p),
      b = r.getZ(p),
      x = l.getX(p),
      g = l.getY(p),
      y = l.getZ(p);
    (c ? d.copy(c) : e ? d.setRGB(e.getX(p), e.getY(p), e.getZ(p)) : a(m, M, b, x, g, y, d),
      i.tint && d.multiply(i.tint),
      i.post && i.post(m, M, b, x, g, y, d));
    const k = u * (i.noShade ? 1 : t.shade(M, g));
    ((h[p * 3] = d.r * k), (h[p * 3 + 1] = d.g * k), (h[p * 3 + 2] = d.b * k));
  }
  return (
    n.setAttribute('color', new At(h, 3)),
    t.tally && (t.tally[t.tag] = (t.tally[t.tag] || 0) + f / 3),
    n.attributes.uv && n.deleteAttribute('uv'),
    i.weld && Rh(n),
    i.hit && t.hits.push(n.clone()),
    n.applyMatrix4(t.base),
    t.tally && (n.userData.tag = t.tag),
    t.out.items.push({ g: n }),
    n
  );
}
const gr = (t, o, s, a = 0, i = 0, n = 0, e = 1, c = e, r = e) =>
    new O0().compose(new Ut(t, o, s), new Ft().setFromEuler(new Rn(a, i, n, 'YXZ')), new Ut(e, c, r)),
  z1 = new Map(),
  Ac = (t, o) => (z1.has(t) || z1.set(t, o()), z1.get(t)),
  kr = (t) => Ac(`rod${t}`, () => new st(1, 1, 1, t, 1, !0).toNonIndexed()),
  js = (t, o, s = 3) =>
    Ac(`pyr${t}|${o}|${s}`, () => {
      const a = new vt(t, o, s, 1, !0);
      return (a.translate(0, o / 2, 0), a.toNonIndexed());
    }),
  yi = () => Ac('oct', () => new xe(1, 0));
function Sr(t, o, s) {
  const a = new Ut(o[0] - t[0], o[1] - t[1], o[2] - t[2]),
    i = a.length() || 1e-6,
    n = new Ft().setFromUnitVectors(wi, a.clone().divideScalar(i));
  return new O0().compose(
    new Ut((t[0] + o[0]) / 2, (t[1] + o[1]) / 2, (t[2] + o[2]) / 2),
    n,
    new Ut(s, i, s),
  );
}
function Rs(t, o, s, a, i, n, e = [1, 1, 1]) {
  const c = new Ft().setFromUnitVectors(wi, new Ut(a, i, n).normalize());
  return new O0().compose(new Ut(t, o, s), c, new Ut(...e));
}
function Rh(t) {
  const o = t.attributes.position,
    s = t.attributes.normal,
    a = new Map(),
    i = (n) => `${Math.round(o.getX(n) * 1e4)}|${Math.round(o.getY(n) * 1e4)}|${Math.round(o.getZ(n) * 1e4)}`;
  for (let n = 0; n < o.count; n++) {
    const e = i(n),
      c = a.get(e) || [0, 0, 0];
    ((c[0] += s.getX(n)), (c[1] += s.getY(n)), (c[2] += s.getZ(n)), a.set(e, c));
  }
  for (let n = 0; n < o.count; n++) {
    const e = a.get(i(n)),
      c = Math.hypot(e[0], e[1], e[2]) || 1;
    s.setXYZ(n, e[0] / c, e[1] / c, e[2] / c);
  }
  return t;
}
function pn(t, { from: o = null, dir: s = null, cols: a = null } = {}) {
  const i = [],
    n = [];
  t.forEach((c, r) => {
    let [l, f, h] = c;
    const d = [f[0] - l[0], f[1] - l[1], f[2] - l[2]],
      u = [h[0] - l[0], h[1] - l[1], h[2] - l[2]],
      p = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    let m = s;
    if (!m && o) {
      const M = [(l[0] + f[0] + h[0]) / 3, (l[1] + f[1] + h[1]) / 3, (l[2] + f[2] + h[2]) / 3],
        b = typeof o == 'function' ? o(M) : o;
      m = [M[0] - b[0], M[1] - b[1], M[2] - b[2]];
    }
    if (
      (m && p[0] * m[0] + p[1] * m[1] + p[2] * m[2] < 0 && ([f, h] = [h, f]), i.push(...l, ...f, ...h), a)
    ) {
      const M = a[r];
      for (let b = 0; b < 3; b++) n.push(M.r, M.g, M.b);
    }
  });
  const e = new Dt();
  return (
    e.setAttribute('position', new J0(i, 3)),
    a && e.setAttribute('color', new J0(n, 3)),
    e.computeVertexNormals(),
    e
  );
}
function Ce(t, o, s, a, i = {}) {
  const n = new Ut(...t.cam),
    e = [];
  o.forEach((r, l) => {
    const f = o[Math.max(0, l - 1)],
      h = o[Math.min(o.length - 1, l + 1)],
      d = new Ut(h[0] - f[0], h[1] - f[1], h[2] - f[2]).normalize(),
      u = new Ut().crossVectors(d, n);
    (u.lengthSq() < 1e-8 && u.set(1, 0, 0), u.normalize().multiplyScalar((Array.isArray(s) ? s[l] : s) / 2));
    const p = new Ut(...r).addScaledVector(n, i.off || 0);
    e.push([p.clone().sub(u).toArray(), p.clone().add(u).toArray()]);
  });
  const c = [];
  for (let r = 0; r < e.length - 1; r++) {
    const [l, f] = e[r],
      [h, d] = e[r + 1];
    Math.hypot(h[0] - d[0], h[1] - d[1], h[2] - d[2]) < 1e-4
      ? c.push([l, f, h])
      : c.push([l, f, d], [l, d, h]);
  }
  return $t(t, pn(c, { dir: t.cam }), null, a, { noShade: !0, ...i });
}
function De(t, o, s) {
  let a = null;
  for (const i of t.hits) {
    const n = i.attributes.position.array;
    for (let e = 0; e < n.length; e += 9) {
      const c = n[e + 3] - n[e],
        r = n[e + 4] - n[e + 1],
        l = n[e + 5] - n[e + 2],
        f = n[e + 6] - n[e],
        h = n[e + 7] - n[e + 1],
        d = n[e + 8] - n[e + 2],
        u = s[1] * d - s[2] * h,
        p = s[2] * f - s[0] * d,
        m = s[0] * h - s[1] * f,
        M = c * u + r * p + l * m;
      if (Math.abs(M) < 1e-10) continue;
      const b = 1 / M,
        x = o[0] - n[e],
        g = o[1] - n[e + 1],
        y = o[2] - n[e + 2],
        k = (x * u + g * p + y * m) * b;
      if (k < 0 || k > 1) continue;
      const w = g * l - y * r,
        S = y * c - x * l,
        A = x * r - g * c,
        D = (s[0] * w + s[1] * S + s[2] * A) * b;
      if (D < 0 || k + D > 1) continue;
      const I = (f * w + h * S + d * A) * b;
      if (I > 1e-4 && (!a || I < a.t)) {
        let z = r * d - l * h,
          P = l * f - c * d,
          v = c * h - r * f;
        const T = Math.hypot(z, P, v) || 1;
        ((z /= T),
          (P /= T),
          (v /= T),
          z * s[0] + P * s[1] + v * s[2] > 0 && ((z = -z), (P = -P), (v = -v)),
          (a = { t: I, n: [z, P, v] }));
      }
    }
  }
  return a ? { t: a.t, n: a.n, p: [o[0] + s[0] * a.t, o[1] + s[1] * a.t, o[2] + s[2] * a.t] } : null;
}
function vo(t, o, s) {
  const a = De(t, [o, 6, s], [0, -1, 0]);
  return a && a.p[1] > 0 ? a : { p: [o, 0, s], n: [0, 1, 0], t: 6 };
}
function Tc(t, o, s) {
  if (t.noFit) return t.out;
  const a = (i, n) => {
    const e = n * 0.85;
    return i <= e ? i : e + (n - e) * Math.tanh((i - e) / (n - e));
  };
  for (const i of t.out.items) {
    const n = i.g.attributes.position;
    for (let e = 0; e < n.count; e++) {
      const c = n.getX(e) - t.x,
        r = n.getZ(e) - t.z,
        l = Math.hypot(c, r),
        f = n.getY(e),
        h = l > o * 0.85 ? a(l, o) / l : 1,
        d = f > s * 0.85 ? a(f, s) : f;
      (h !== 1 || d !== f) && n.setXYZ(e, t.x + c * h, d, t.z + r * h);
    }
  }
  return t.out;
}
function Hh(t, o, s, a) {
  return Ac(`fs${t}|${o}|${s}|${a}`, () => {
    const i = $n(t, o, s, a);
    (o === 'summit' && Js(i), i.computeBoundingBox());
    const n = i.boundingBox;
    return (
      i.translate(-(n.min.x + n.max.x) / 2, -n.min.y, -(n.min.z + n.max.z) / 2),
      i.scale(1 / (n.max.x - n.min.x), 1 / (n.max.y - n.min.y), 1 / (n.max.z - n.min.z)),
      i
    );
  });
}
function fs(t, o, s, a, i, n, e, c, r, l, f = 0, h = 0, d = 0, u = {}) {
  const p = u.bury ?? 0.38,
    m = n / (1 - p),
    M = Hh(o, t.strata, s, a);
  return $t(t, M, gr(c, r - m * p, l, h, f, d, i, m, e), null, {
    tint: t.tint,
    hit: !0,
    cull: u.cull ?? -0.03,
    post: u.post,
    k: u.k,
  });
}
function ps(t, o, s, a, i, n, e, c, r = {}) {
  const l = tt(c),
    f = t.winter ? Wh : Oh,
    h = l() * ro,
    d = r.yaw ?? l() * ro,
    u = r.long ?? 1.15 + l() * 0.3,
    p = r.tilt ?? (l() - 0.5) * 0.5,
    m = Math.cos(d),
    M = Math.sin(d),
    b = (I, z) => [o + m * I * u - M * z, a + M * I * u + m * z],
    x = [],
    g = [];
  for (let I = 0; I < e; I++) {
    const z = h + (I / e) * ro,
      P = 0.82 + l() * 0.36,
      v = Math.cos(z) * i * P,
      T = Math.sin(z) * i * P * 0.85,
      [C, L] = b(v, T),
      [$, X] = b(v * 0.86, T * 0.8);
    (x.push([C, s - 0.03, L]), g.push([$, s + n * (0.5 + l() * 0.2) + p * v * 0.5, X]));
  }
  const [y, k] = b((l() - 0.5) * i * 0.8, (l() - 0.5) * i * 0.5),
    w = [y, s + n * (0.86 + l() * 0.14), k],
    S = [],
    A = [],
    D = t.winter && r.snow !== !1;
  for (let I = 0; I < e; I++) {
    const z = (I + 1) % e,
      P = l();
    (S.push([x[I], x[z], g[z]], [x[I], g[z], g[I]]), A.push(Lt(f[P < 0.4 ? 1 : 2]), Lt(f[P < 0.7 ? 2 : 3])));
  }
  for (let I = 0; I < e; I++)
    (S.push([w, g[I], g[(I + 1) % e]]), A.push(Lt(D ? Fh[I % 3] : f[l() < 0.4 ? 4 : 3])));
  return $t(t, pn(S, { from: [o, s + n * 0.25, a], cols: A }), null, null, {
    tint: t.winter ? null : t.tint,
    hit: !0,
    cull: -0.03,
  });
}
function $e(t, o, s, a, i, n, e = {}) {
  const c = [],
    [r, l] = t.right;
  for (let d = 0; d < a; d++) {
    const u = a === 1 ? 0 : d / (a - 1) - 0.5,
      p = 0.035 + n() * 0.02,
      m = u * 0.9 + (n() - 0.5) * 0.3,
      M = s * (0.7 + n() * 0.45) * (1 - Math.abs(u) * 0.35),
      b = o[0] + r * u * 0.1,
      x = o[2] + l * u * 0.1;
    c.push([
      [b - r * p, o[1] - 0.02, x - l * p],
      [b + r * p, o[1] - 0.02, x + l * p],
      [b + r * m * M * 0.6, o[1] + M, x + l * m * M * 0.6],
    ]);
  }
  const [f, h] = i;
  return $t(t, pn(c, { dir: t.cam }), null, yn(f, h, o[1], o[1] + s), { noShade: !0, k: e.k ?? 1 });
}
function Ic(t, o, s, a, i, n) {
  const e = new Ut(...s).normalize(),
    c = new Ut(Math.cos(n), 0, Math.sin(n)),
    r = new Ut();
  (c.addScaledVector(e, -c.dot(e)).normalize(), r.crossVectors(e, c));
  const l = new Ut(...o).addScaledVector(e, 0.012),
    f = l.clone().addScaledVector(c, a),
    h = l.clone().addScaledVector(c, -a * 0.8),
    d = l
      .clone()
      .addScaledVector(r, a * 0.42)
      .addScaledVector(c, a * 0.1),
    u = l
      .clone()
      .addScaledVector(r, -a * 0.42)
      .addScaledVector(c, a * 0.1);
  $t(
    t,
    pn(
      [
        [f.toArray(), d.toArray(), h.toArray()],
        [f.toArray(), h.toArray(), u.toArray()],
      ],
      { dir: e.toArray() },
    ),
    null,
    i,
    { noShade: !0, k: 0.92 },
  );
}
function Q1(t, o, s, a) {
  const [i, n] = t.right,
    e = o,
    c = [e[0] + i * s, e[1], e[2] + n * s],
    r = [e[0] - i * s, e[1], e[2] - n * s],
    l = [e[0] - t.camH[0] * s * 0.4, e[1] + s * 0.9, e[2] - t.camH[1] * s * 0.4],
    f = [e[0] + t.camH[0] * s * 0.4, e[1] - s * 0.5, e[2] + t.camH[1] * s * 0.4];
  $t(
    t,
    pn(
      [
        [c, l, r],
        [c, r, f],
      ],
      { dir: t.cam },
    ),
    null,
    a,
    { noShade: !0 },
  );
}
function Uh(t, o, s, a, i) {
  const n = [];
  for (let e = 0; e < a; e++) {
    const c = (e / a) * ro + i() * 0.5,
      r = Math.cos(c),
      l = Math.sin(c),
      f = -l,
      h = r,
      d = s * (0.8 + i() * 0.4),
      u = [o[0], o[1], o[2]],
      p = [o[0] + r * d * 0.5, o[1] + d * 0.5, o[2] + l * d * 0.5],
      m = [o[0] + r * d, o[1] + d * 0.18, o[2] + l * d],
      M = d * 0.17,
      b = [u[0] + f * M * 0.2, u[1], u[2] + h * M * 0.2],
      x = [u[0] - f * M * 0.2, u[1], u[2] - h * M * 0.2],
      g = [p[0] + f * M, p[1], p[2] + h * M],
      y = [p[0] - f * M, p[1], p[2] - h * M];
    n.push([b, x, y], [b, y, g], [g, y, m]);
  }
  $t(t, pn(n, { dir: [0, 1, 0] }), null, yn(vl[0], vl[1], o[1], o[1] + s * 0.5), { noShade: !0 });
}
function he(t, o, s, a, i, n, e, c, r, l = {}) {
  const f = c() * ro,
    h = [],
    d = [];
  for (let m = 0; m < e; m++) {
    const M = f + (m / e) * ro,
      b = 0.86 + c() * 0.28;
    (h.push([o + Math.cos(M) * a * b, -0.03, s + Math.sin(M) * i * b]),
      d.push([o + Math.cos(M) * a * b * 0.56, n * (0.62 + c() * 0.22), s + Math.sin(M) * i * b * 0.56]));
  }
  const u = [o + (c() - 0.5) * a * 0.2, n, s + (c() - 0.5) * i * 0.2],
    p = [];
  for (let m = 0; m < e; m++) {
    const M = (m + 1) % e;
    (p.push([h[m], h[M], d[M]], [h[m], d[M], d[m]]), l.flatTop || p.push([u, d[m], d[M]]));
  }
  if (l.flatTop) for (let m = 1; m < e - 1; m++) p.push([d[0], d[m], d[m + 1]]);
  return $t(t, pn(p, { from: [o, -n * 0.6, s] }), null, r, {
    hit: l.hit !== !1,
    flat: !0,
    noShade: l.noShade,
    k: l.k,
  });
}
const v1 = (t, o) => (s, a, i, n, e, c, r) => {
    r.copy(Lt(ht.earthDark))
      .lerp(Lt(ht.earth), ko(-0.02, 0.14, a))
      .lerp(Lt(ht.earthLight), ko(0.4, 0.95, e) * 0.55);
    const l = Math.sin(n * 91.7 + c * 47.3 + e * 13.1 + o) * 4375.85,
      f = l - Math.floor(l);
    (r.multiplyScalar(0.84 + 0.3 * f),
      f > 0.86 && r.lerp(Lt(ht.pebble), 0.4),
      t.winter && e > 0.5 && r.copy(Lt(ht.snow)).lerp(Lt(ht.snowShade), ko(0.9, 0.5, e) * 0.6));
  },
  Ks = (t, o, s, a, i, n, e) => e.copy(Lt(ht.snow)).lerp(Lt(ht.snowShade), ko(0.85, 0.2, i) * 0.7);
function J1(t, o, s, a, i) {
  const n = [];
  for (let l = 0; l < i; l++) {
    const f = (l / i) * ro + 0.4,
      h = vo(t, o + Math.cos(f) * a, s + Math.sin(f) * a * 0.8);
    n.push([h.p[0], h.p[1] + 0.025, h.p[2]]);
  }
  const e = vo(t, o, s),
    c = [e.p[0], e.p[1] + 0.06, e.p[2]],
    r = [];
  for (let l = 0; l < i; l++) r.push([c, n[l], n[(l + 1) % i]]);
  $t(t, pn(r, { dir: [0, 1, 0] }), null, Ks, { noShade: !0 });
}
function K1(t, o, s, a = {}) {
  const i = t.sIx;
  o.forEach((n, e) => {
    if (i === 0)
      ($e(t, n, 0.2, t.low ? 2 : 3, Ie[0], s),
        (!t.low || e === 0) &&
          Q1(
            t,
            [n[0] + t.right[0] * 0.07, n[1] + 0.13, n[2] + t.right[1] * 0.07],
            0.06,
            H1[(e + (a.seed || 0)) % 4],
          ),
        !t.low &&
          e % 2 === 0 &&
          Q1(
            t,
            [n[0] - t.right[0] * 0.09, n[1] + 0.08, n[2] - t.right[1] * 0.09],
            0.05,
            H1[(e + 1 + (a.seed || 0)) % 4],
          ));
    else if (i === 1)
      !t.low && a.ferns !== !1 && (a.fernAt ? a.fernAt(e) : e % 2 === 1)
        ? Uh(t, n, a.fernSize || 0.36, t.high ? 5 : 4, s)
        : $e(t, n, 0.3, t.low ? 2 : 4, Ie[1], s);
    else if (i === 2) {
      e === 0 && $e(t, n, 0.22, t.low ? 2 : 3, Ie[2], s);
      for (let c = 0; c < (t.low ? 1 : 3); c++) {
        const r = s() * ro,
          l = 0.08 + s() * 0.2,
          f = vo(t, n[0] + Math.cos(r) * l, n[2] + Math.sin(r) * l);
        Ic(t, f.p, f.n, 0.07 + s() * 0.03, Me[(e * 3 + c + (a.seed || 0)) % Me.length], s() * ro);
      }
    }
  });
}
const Pr = (t, o) => (s, a, i, n, e, c, r) =>
  r.copy(Lt(ht.boneShade)).lerp(Lt(ht.bone), ko(-0.4, 0.6, e) * 0.6 + ko(t, o, a) * 0.4);
function tr(t, o, s, a, i = {}) {
  const n = t.low,
    e = Pr(Math.min(o[1], s[1]) - 0.02, Math.max(o[1], s[1]) + a);
  $t(t, kr(n ? 3 : 4), Sr(o, s, a), e, { weld: !0 });
  const c = new Ut(s[0] - o[0], s[1] - o[1], s[2] - o[2]).normalize();
  for (const [r, l, f] of [
    [o, -1, i.snapA],
    [s, 1, i.snapB],
  ]) {
    if (f) {
      $t(t, js(a * 1.1, a * 3.2, 3), Rs(r[0], r[1], r[2], c.x * l, c.y * l, c.z * l), ht.boneEnd, {
        flat: !0,
      });
      continue;
    }
    if (n) {
      $t(
        t,
        js(a * 1.8, a * 2.2, 3),
        Rs(r[0] - c.x * l * a, r[1], r[2] - c.z * l * a, c.x * l, c.y * l, c.z * l),
        ht.bone,
        { flat: !0 },
      );
      continue;
    }
    $t(t, yi(), gr(r[0], r[1] + a * 0.2, r[2], 0, Math.atan2(c.x, c.z), 0, a * 2.1, a * 1.5, a * 1.9), e, {
      weld: !0,
    });
  }
}
function gi(t, o, s, a, i) {
  const n = Math.sin(s),
    e = Math.cos(s),
    c = t.low,
    r = Pr(o[1], o[1] + 0.18 * a),
    l = o[1] + 0.075 * a;
  $t(t, yi(), gr(o[0] - n * 0.04 * a, l, o[2] - e * 0.04 * a, 0, s, 0, 0.1 * a, 0.08 * a, 0.12 * a), r, {
    weld: !0,
  });
  const f = i === 0 ? 0.24 : 0.19;
  if (
    ($t(
      t,
      js(0.065 * a, f * a, c ? 3 : 4),
      Rs(o[0] + n * 0.04 * a, l - 0.005 * a, o[2] + e * 0.04 * a, n, -0.22, e, [1, 1, 0.75]),
      r,
      { flat: !0, weld: !0 },
    ),
    !c)
  )
    for (const h of [-1, 1]) {
      const d = o[0] + n * 0.035 * a + e * h * 0.055 * a,
        u = o[2] + e * 0.035 * a - n * h * 0.055 * a;
      Ce(
        t,
        [
          [d - n * 0.02 * a, l + 0.035 * a, u - e * 0.02 * a],
          [d + n * 0.025 * a, l + 0.03 * a, u + e * 0.025 * a],
        ],
        0.035 * a,
        ht.socket,
        { off: 0.03 * a },
      );
    }
  if (i === 1)
    for (const h of [-1, 1]) {
      const d = o[0] + n * 0.13 * a + e * h * 0.045 * a,
        u = o[2] + e * 0.13 * a - n * h * 0.045 * a;
      $t(
        t,
        js(0.022 * a, 0.13 * a, 3),
        Rs(d, l - 0.02 * a, u, e * h * 0.6 + n * 0.2, 1, -n * h * 0.6 + e * 0.2),
        ht.ivory,
        { flat: !0, weld: !0 },
      );
    }
  if (i === 2 && !c)
    for (const h of [-1, 1]) {
      const d = [
          o[0] - n * 0.06 * a + e * h * 0.07 * a,
          l + 0.05 * a,
          o[2] - e * 0.06 * a - n * h * 0.07 * a,
        ],
        u = [e * h, 0, -n * h],
        p = [d[0] + u[0] * 0.09 * a - n * 0.08 * a, d[1] + 0.06 * a, d[2] + u[2] * 0.09 * a - e * 0.08 * a],
        m = [p[0] + u[0] * 0.04 * a - n * 0.02 * a, d[1] - 0.04 * a, p[2] + u[2] * 0.04 * a - e * 0.02 * a];
      $t(
        t,
        ss([d, p, m], [0.035 * a, 0.028 * a, 0.008 * a], 3),
        null,
        yn(5917242, 10127978, d[1] - 0.04 * a, d[1] + 0.06 * a),
        { weld: !0 },
      );
    }
}
function ss(t, o, s) {
  const a = [],
    i = [],
    n = s + 1,
    e = new Ut(),
    c = new Ut(),
    r = new Ut(),
    l = new Ut();
  t.forEach((h, d) => {
    const u = t[Math.max(0, d - 1)],
      p = t[Math.min(t.length - 1, d + 1)];
    (e.set(p[0] - u[0], p[1] - u[1], p[2] - u[2]).normalize(),
      l.set(Math.abs(e.y) > 0.9 ? 1 : 0, Math.abs(e.y) > 0.9 ? 0 : 1, 0),
      c.crossVectors(e, l).normalize(),
      r.crossVectors(e, c));
    for (let m = 0; m <= s; m++) {
      const M = (m / s) * ro,
        b = Math.cos(M) * o[d],
        x = Math.sin(M) * o[d];
      a.push(h[0] + c.x * b + r.x * x, h[1] + c.y * b + r.y * x, h[2] + c.z * b + r.z * x);
    }
  });
  for (let h = 0; h < t.length - 1; h++)
    for (let d = 0; d < s; d++) {
      const u = h * n + d,
        p = u + 1,
        m = u + n,
        M = m + 1;
      i.push(u, p, m, p, M, m);
    }
  const f = new Dt();
  return (
    f.setAttribute('position', new J0(a, 3)),
    f.setIndex(i),
    f.computeVertexNormals(),
    f.toNonIndexed()
  );
}
function Qh(t, o, s, a, i, n = 0) {
  const e = vc(t, o, s, Bh(a), i),
    c = e.low,
    r = e.mid,
    l = e.high,
    f = e.winter,
    h = e.sIx,
    d = Math.abs(n | 0),
    u = tt(9173 + d * 7919 + h * 613),
    p = tt(331 + d * 104729),
    m = p() < 0.45 ? (p() < 0.5 ? -1 : 1) : (p(), 0),
    M = p() < 0.55 ? (p() < 0.5 ? -1 : 1) : (p(), 0),
    b = (d + Math.floor(p() * 3)) % 3,
    x = p() < 0.5 ? -1 : 1,
    g = d * 13 + h * 5,
    y = e.cam[0] >= 0 ? 1 : -1,
    k = f ? (c ? 'bare' : 'snow') : e.capMain,
    w = f ? (c ? 'bare' : 'snow') : e.capLess,
    S = l ? 'mid' : 'low',
    A = l && !f ? 'mid' : 'low';
  ((e.tag = 'the hillside'),
    fs(
      e,
      11 + (g % 7) * 13,
      S,
      k,
      2.45,
      1.36 + u() * 0.16,
      1.02,
      (u() - 0.5) * 0.1,
      0,
      -0.56,
      (u() - 0.5) * 0.16,
      -0.1,
      (u() - 0.5) * 0.1,
      { bury: 0.3 },
    ),
    f && c && J1(e, 0, -0.7, 0.55, 5),
    l &&
      !f &&
      !M &&
      fs(
        e,
        29 + (g % 5) * 7,
        'low',
        e.capLess,
        0.66,
        0.62,
        0.62,
        -x * 0.98,
        0,
        -0.08,
        u() * 3,
        0,
        -x * 0.08,
        { bury: 0.36 },
      ),
    (e.tag = 'the jambs'));
  const D = [0, 0];
  for (const P of [-1, 1]) {
    const v = P === m,
      T = v ? 0.7 : 0.98 + u() * 0.06;
    ((D[P > 0 ? 1 : 0] = T),
      c
        ? ps(e, P * 0.68, 0, 0.04, 0.29, T, 4, 401 + g + P * 17, {
            long: 1.45,
            yaw: Math.PI / 2 + Math.PI / 4 + (u() - 0.5) * 0.3,
            tilt: 0.1,
            snow: !1,
          })
        : fs(
            e,
            47 + ((g + (P > 0 ? 3 : 0)) % 6) * 5,
            'low',
            'bare',
            0.52,
            T,
            0.8,
            P * 0.68,
            0,
            0.04,
            (u() - 0.5) * 0.3,
            0,
            P * (v ? 0.3 : 0.05),
            { bury: 0.3 },
          ));
  }
  (m && l && ps(e, m * 0.96, 0, 0.52, 0.2, 0.22, 4, 433 + g, { long: 1.4 }), (e.tag = 'the lintel'));
  const I = (D[0] + D[1]) / 2 - 0.1,
    z = m ? -m * 0.16 : (u() - 0.5) * 0.16;
  (fs(
    e,
    53 + (g % 9) * 9,
    A,
    w,
    2.1,
    0.4,
    0.96,
    (u() - 0.5) * 0.08,
    I + 0.04,
    0.02,
    (u() - 0.5) * 0.2,
    0.07,
    z,
    { bury: 0, cull: -1 },
  ),
    f && c && J1(e, 0, -0.05, 0.5, 5),
    (e.tag = 'the mouth'));
  {
    const P = c
        ? [
            [-1, 0],
            [-1.02, 0.62],
            [0, 1],
            [1.02, 0.62],
            [1, 0],
          ]
        : [
            [-1, 0],
            [-1.03, 0.55],
            [-0.72, 0.9],
            [0, 1],
            [0.72, 0.9],
            [1.03, 0.55],
            [1, 0],
          ],
      v = 0.44,
      T = 0.11,
      C = I + 0.04 - T,
      L = c
        ? [
            [0.43, 1, T],
            [-0.4, 0.42, 0.04],
          ]
        : [
            [0.43, 1, T],
            [0, 0.74, 0.07],
            [-0.42, 0.44, 0.035],
          ],
      $ = L.map(([F, W, H]) =>
        P.map(([n0, c0]) => [n0 * v * W + (m ? m * c0 * 0.04 : 0), H + c0 * C * W, F]),
      ),
      X = [];
    for (let F = 0; F < $.length - 1; F++) {
      const W = $[F],
        H = $[F + 1];
      for (let n0 = 0; n0 < W.length - 1; n0++)
        X.push([W[n0], W[n0 + 1], H[n0 + 1]], [W[n0], H[n0 + 1], H[n0]]);
      X.push([W[W.length - 1], W[0], H[0]], [W[W.length - 1], H[0], H[H.length - 1]]);
    }
    const E = L[0][0],
      N = L[L.length - 1][0],
      q = (F) => {
        const W = U1((E - F[2]) / (E - N)),
          H = 1 + (L[L.length - 1][1] - 1) * W;
        return [0, L[0][2] + C * H * 0.45, F[2]];
      },
      O = (F, W, H, n0, c0, o0, e0) => {
        const s0 = U1((E - H) / (E - N));
        (e0
          .copy(Lt(ht.inLip))
          .lerp(Lt(ht.inNear), ko(0, 0.25, s0))
          .lerp(Lt(ht.inMid), ko(0.2, 0.65, s0))
          .lerp(Lt(ht.inDeep), ko(0.6, 1, s0)),
          c0 > 0.5 && s0 < 0.3 && e0.lerp(Lt(ht.earthDark), 0.35 * (1 - s0 / 0.3)));
      };
    $t(
      e,
      pn(X, {
        from: (F) => {
          const W = q(F);
          return [2 * F[0] - W[0], 2 * F[1] - W[1], 2 * F[2] - W[2]];
        },
      }),
      null,
      O,
      { noShade: !0 },
    );
    const _ = $[$.length - 1],
      V = [0, _[0][1] + C * L[L.length - 1][1] * 0.4, N - 0.02],
      R = [];
    for (let F = 0; F < _.length - 1; F++) R.push([V, _[F], _[F + 1]]);
    (R.push([V, _[_.length - 1], _[0]]), $t(e, pn(R, { dir: [0, 0, 1] }), null, ht.inDeep, { noShade: !0 }));
  }
  if (((e.tag = 'the thrown-out'), he(e, x * 0.18, 0.8, 0.8, 0.46, 0.13, l ? 8 : r ? 7 : 5, u, v1(e, d)), !c))
    for (let P = 0; P < (l ? 2 : 1); P++) {
      const v = (x > 0 ? 0.3 : Math.PI - 0.3) + (P - 0.5) * 1.1 + (u() - 0.5) * 0.4,
        T = x * 0.18 + Math.cos(v) * 0.72,
        C = 0.8 + Math.sin(v) * 0.42;
      he(e, T, C, 0.13, 0.11, 0.1, 4, u, v1(e, d + 7 * P));
    }
  if (((e.tag = 'claw scores'), !c)) {
    const P = y * 0.64;
    for (let v = 0; v < 3; v++) {
      const T = [];
      for (const C of [0, 1]) {
        const L = P + (v - 1) * 0.08 + (C - 0.5) * 0.1 * y,
          $ = 0.8 - C * 0.36 - v * 0.025,
          X = De(e, [L, $, 2], [0, 0, -1]);
        X && T.push(X.p.map((E, N) => E + X.n[N] * 0.012));
      }
      T.length < 2 ||
        (Ce(e, T, [0.04, 0.02], ht.clawLight, { off: 0.02 }),
        Ce(
          e,
          T.map((C) => [C[0] + y * 0.022, C[1] - 0.012, C[2]]),
          [0.025, 0.012],
          ht.claw,
          { off: 0.015 },
        ));
    }
  }
  if (((e.tag = 'roots down'), !c)) {
    const P = -y,
      v = De(e, [P * 0.68 + (u() - 0.5) * 0.1, I + 0.06, 2], [0, 0, -1]);
    if (v) {
      const E = v.p.map((O, _) => O + v.n[_] * 0.03),
        N = [E[0] + P * 0.05, E[1] - 0.26, E[2] + 0.05],
        q = [N[0] + P * 0.03, N[1] - 0.22, N[2] - 0.02];
      $t(e, ss([E, N, q], [0.04, 0.026, 0.008], 3), null, yn(ht.rootTip, ht.root, q[1], E[1]), { weld: !0 });
    }
    const T = vo(e, -x * 0.55, -0.5),
      C = vo(e, x * 0.4, -0.95),
      L = [T.p[0], T.p[1] + 0.03, T.p[2]],
      $ = [C.p[0], C.p[1] + 0.05, C.p[2]],
      X = [(L[0] + $[0]) / 2, Math.max(L[1], $[1]) + 0.06, (L[2] + $[2]) / 2];
    $t(
      e,
      ss([L, X, $], [0.045, 0.04, 0.025], 3),
      null,
      yn(ht.branchDark, ht.branch, X[1] - 0.2, X[1] + 0.05),
      { weld: !0 },
    );
  }
  if (((e.tag = 'jammed in'), !c))
    if (b === 0) {
      const P = y,
        v = [P * 0.5, I - 0.04, 0.42],
        T = [P * 0.78, I + 0.22, 0.52],
        C = [P * 0.86, I + 0.52, 0.4],
        L = [P * 0.78, I + 0.8, 0.22];
      $t(
        e,
        ss([v, T, C, L], [0.06, 0.05, 0.036, 0.012], l ? 4 : 3),
        null,
        yn(ht.antlerBase, ht.antler, v[1], v[1] + 0.3),
        { weld: !0 },
      );
      for (const [$, X] of [
        [T, [-0.05, 0.26, 0.14]],
        [C, [-0.1, 0.24, 0.12]],
        [C.map((E, N) => (E + L[N]) / 2), [0.02, 0.18, 0.12]],
      ])
        $t(e, ss([$, [$[0] + P * X[0], $[1] + X[1], $[2] + X[2]]], [0.032, 0.008], 3), null, ht.antler, {
          weld: !0,
        });
    } else if (b === 1)
      for (const P of [-1, 1]) {
        const v = [P * 0.46, 0.26 + u() * 0.12, 0.46],
          T = [P * 0.62, v[1] + 0.1, 0.74],
          C = [P * 0.56, v[1] + 0.44, 0.84];
        $t(
          e,
          ss([v, T, C], [0.07, 0.05, 0.008], l ? 4 : 3),
          null,
          yn(ht.ivoryBase, ht.ivory, v[1], v[1] + 0.12),
          { weld: !0 },
        );
      }
    else {
      const P = vo(e, 0.1, 0.2);
      gi(e, [P.p[0], P.p[1] - 0.015, P.p[2]], 0, 1.4, 2);
    }
  if (((e.tag = 'a second'), M && !c)) {
    const P = M * 1.04,
      v = 0.24,
      T = M * 0.45,
      C = 0.9,
      L = Math.hypot(T, C),
      $ = T / L,
      X = C / L;
    he(e, P - $ * 0.12, v - X * 0.12, 0.3, 0.26, 0.2, 5, u, v1(e, d + 3));
    const E = [P + $ * 0.1, 0.09, v + X * 0.1],
      N = X,
      q = -$,
      O = [];
    for (let V = 0; V <= 5; V++) {
      const R = Math.PI * (V / 5);
      O.push([E[0] + N * Math.cos(R) * 0.18, 0.015 + Math.sin(R) * 0.17, E[2] + q * Math.cos(R) * 0.18]);
    }
    const _ = [];
    for (let V = 0; V < 5; V++) _.push([[E[0] - $ * 0.06, 0.06, E[2] - X * 0.06], O[V], O[V + 1]]);
    $t(
      e,
      pn(_, { dir: [$, 0.4, X] }),
      null,
      (V, R, F, W, H, n0, c0) =>
        c0.copy(Lt(ht.inDeep)).lerp(Lt(ht.inNear), ko(0.05, 0.18, Math.hypot(V - E[0], R - 0.03, F - E[2]))),
      { noShade: !0 },
    );
  }
  if (((e.tag = 'gnawed bones'), !c)) {
    const P = vo(e, -x * 0.3, 0.86),
      v = u() * ro,
      T = 0.22,
      C = [P.p[0] - Math.cos(v) * T, 0, P.p[2] - Math.sin(v) * T],
      L = [P.p[0] + Math.cos(v) * T, 0, P.p[2] + Math.sin(v) * T];
    ((C[1] = vo(e, C[0], C[2]).p[1] + 0.03),
      (L[1] = vo(e, L[0], L[2]).p[1] + 0.03),
      tr(e, C, L, 0.034, { snapB: d % 2 === 1 }));
  }
  if (((e.tag = 'the season'), f)) {
    const P = c ? 2 : 5;
    for (let v = 0; v < P; v++) {
      const T = -0.34 + (0.68 * (v + 0.5)) / P + (u() - 0.5) * 0.05,
        C = De(e, [T, 0.2, 0.45], [0, 1, 0]);
      if (!C) continue;
      const L = 0.22 + u() * 0.18;
      $t(
        e,
        js(0.05, L, 3),
        Rs(C.p[0], C.p[1] + 0.02, C.p[2], 0, -1, 0),
        yn(ht.iceTip, ht.ice, C.p[1] - L, C.p[1]),
        { flat: !0, noShade: !0 },
      );
    }
    c || he(e, x * 0.84, 0.02, 0.4, 0.3, 0.22, 6, u, Ks, { noShade: !0, hit: !1 });
  } else {
    const P = [];
    for (const [v, T] of [
      [-1, 0.48],
      [1, 0.48],
      [x * 0.9, 1],
      [-x * 0.5, 1.12],
    ])
      e.seen(v, T - 0.2, -0.4) && P.push(vo(e, v, T).p);
    if (
      (K1(e, P.slice(0, c ? 1 : r ? 3 : 4), u, { seed: d, fernAt: (v) => v === 0, fernSize: 0.32 }),
      h === 1 && l)
    ) {
      const v = vo(e, 0.35, -0.7);
      v.p[1] > 0.5 && $e(e, v.p, 0.26, 3, Ie[1], u);
    }
    if (h === 0 && l) {
      const v = vo(e, 0.4, -0.7);
      v.p[1] > 0.5 && $e(e, v.p, 0.2, 3, Ie[0], u);
    }
    if (h === 2)
      for (let v = 0; v < (c ? 1 : 5); v++) {
        const T = (u() - 0.5) * 0.9,
          C = v % 2 ? 0.4 + u() * 0.8 : -0.05 + u() * 0.35,
          L = vo(e, T, C);
        Ic(e, L.p, L.n, 0.08 + u() * 0.03, Me[(v + d) % Me.length], u() * ro);
      }
  }
  return Tc(e, 1.4, 1.9);
}
function Jh(t, o, s, a, i = 0) {
  const n = Math.abs(i | 0),
    e = tt(7717 + n * 3571),
    c = vc(t, o, s, e() * ro, a),
    r = c.low,
    l = c.high,
    f = c.sIx,
    h = tt(5101 + n * 7919 + f * 211),
    d = (n + Math.floor(e() * 3)) % 3;
  ((c.shade = (b, x) => (x < -0.5 ? 0.78 : 1)), (c.tag = 'the spine'));
  const u = -0.34,
    p = 0.26;
  $t(c, kr(r ? 3 : 4), Sr([u, 0.035, 0], [p, 0.045, 0.02], r ? 0.03 : 0.034), Pr(0, 0.1), { weld: !0 });
  const m = r ? 2 : 4,
    M = r ? 2 : l ? 4 : 3;
  for (let b = 0; b < m; b++) {
    const x = m === 1 ? 0.5 : b / (m - 1),
      g = u + 0.08 + x * (p - u - 0.16),
      y = 0.78 + 0.3 * Math.sin(Math.PI * (0.15 + x * 0.7)),
      k = 0.06 * (x - 0.5),
      w = 0.15 * y,
      S = l && b === 2 ? 0.55 : 1,
      A = [],
      D = [];
    for (let I = 0; I <= M; I++) {
      const z = (I / M) * S,
        P = z * Math.PI * 0.9;
      (A.push([g + k * z * 2, 0.04 + w * Math.sin(P) * 1.15, 0.01 + w * (1 - Math.cos(P))]),
        D.push(0.046 - 0.02 * z));
    }
    Ce(c, A, D, (I, z, P, v, T, C, L) => L.copy(Lt(ht.boneShade)).lerp(Lt(ht.bone), ko(0.03, 0.16, z)));
  }
  if (
    ((c.tag = 'the skull'),
    gi(c, [p + 0.12, 0, 0.04], Math.PI / 2 - 0.5 + (h() - 0.5) * 0.4, r ? 1.05 : 1.15, d),
    (c.tag = 'long bones'),
    !r)
  ) {
    const b = 0.6 + h() * 0.5;
    tr(
      c,
      [-0.15 - Math.cos(b) * 0.24, 0.03, -0.24 - Math.sin(b) * 0.1],
      [-0.15 + Math.cos(b) * 0.24, 0.03, -0.24 + Math.sin(b) * 0.1],
      0.03,
      {},
    );
  }
  if (
    (l && d !== 2 && tr(c, [-0.5, 0.025, 0.2], [-0.36, 0.03, 0.45], 0.026, { snapB: !0 }),
    (c.tag = 'the season'),
    c.winter)
  )
    he(c, -0.1, 0.24, 0.46, 0.24, 0.12, r ? 4 : 6, h, Ks, { noShade: !0, hit: !1, flatTop: r });
  else if (f === 2)
    for (let b = 0; b < (r ? 1 : 4); b++) {
      const x = h() * ro,
        g = 0.2 + h() * 0.35;
      Ic(c, [Math.cos(x) * g, 0, Math.sin(x) * g], [0, 1, 0], 0.07, Me[(b + n) % Me.length], h() * ro);
    }
  else
    r ||
      ($e(c, [-0.05, 0, 0.18], f === 1 ? 0.24 : 0.18, 3, Ie[f], h),
      f === 0 && Q1(c, [0.05, 0.1, 0.3], 0.05, H1[n % 4]));
  return Tc(c, 0.75, 0.3);
}
function Kh(t, o, s, a, i = 0) {
  const n = vc(t, o, s, 0, a),
    e = n.low,
    c = n.high,
    r = n.winter,
    l = Math.abs(i | 0),
    f = tt(6007 + l * 7919 + n.sIx * 409),
    h = f() * ro,
    d = 0.03 + f() * 0.012,
    u = Math.cos(h) * d,
    p = Math.sin(h) * d,
    m = [-n.right[0], -n.right[1]],
    M = r
      ? (I, z, P, v, T, C, L) => {
          const $ = -(v * m[0] + C * m[1]);
          $ > 0.25 && T < 0.6 && L.lerp(Lt(ht.rime), 0.55 * ko(0.25, 0.85, $));
        }
      : void 0;
  n.tag = 'the stones';
  const b = e
    ? [
        [1.3, 0.38],
        [0.98, 0.36],
        [0.74, 0.34],
        [0.52, 0.32],
        [0.36, 0.42],
      ]
    : [
        [1.3, 0.4],
        [1.04, 0.37],
        [0.88, 0.36],
        [0.74, 0.34],
        [0.6, 0.33],
        [0.47, 0.32],
        [0.33, 0.46],
      ];
  let x = 0;
  const g = [];
  if (
    (b.forEach(([I, z], P) => {
      const v = P === b.length - 1,
        T = u * P * (e ? 1.6 : 1),
        C = p * P * (e ? 1.6 : 1),
        L = r
          ? P === 3 || v
            ? 'snow'
            : 'bare'
          : P === 0
            ? n.capMain
            : n.sIx === 1 && P % 3 === 1
              ? 'moss'
              : 'bare',
        $ = v ? I * 0.82 : I * (0.82 + f() * 0.1);
      (e
        ? ps(n, T, x, C, I / 2, z * 1.05, 5, 701 + l * 31 + P * 13, {
            long: 1.12,
            tilt: (f() - 0.5) * 0.3,
            snow: !r || L === 'snow',
          })
        : fs(
            n,
            61 + ((l * 3 + P * 7) % 11) * 17,
            'low',
            L,
            I,
            z,
            $,
            T,
            x,
            C,
            f() * ro,
            (f() - 0.5) * 0.08,
            (f() - 0.5) * 0.08,
            { bury: P === 0 ? 0.35 : 0.3, cull: P === 0 ? -0.03 : x + 0.03, post: M },
          ),
        g.push([x, T, C, I]),
        (x += z * (v ? 1 : 0.88)));
    }),
    (n.tag = 'chips wedged'),
    !e)
  )
    for (let I = 1; I < b.length - 1; I += c ? 2 : 3) {
      const [z, P, v, T] = g[I],
        C = Math.atan2(n.camH[1], n.camH[0]) + (f() - 0.5) * 2.2,
        L = De(n, [P + Math.cos(C) * 1.5, z + 0.02, v + Math.sin(C) * 1.5], [-Math.cos(C), 0, -Math.sin(C)]);
      L &&
        ps(
          n,
          L.p[0] + Math.cos(C) * 0.02,
          z - 0.03,
          L.p[2] + Math.sin(C) * 0.02,
          0.08 + f() * 0.03,
          0.09,
          3,
          811 + l + I * 5,
          { snow: !1 },
        );
    }
  if (!e) {
    const I = Math.atan2(n.camH[1], n.camH[0]) + 0.9;
    ps(n, Math.cos(I) * 0.74, 0, Math.sin(I) * 0.74, 0.15, 0.17, 4, 877 + l);
  }
  n.tag = 'the cloth';
  const [y, k] = n.right,
    w = Math.atan2(n.camH[1], n.camH[0]),
    S = (I, z, P, v) => {
      const C = Lt(zl[v % zl.length]),
        L = [
          I,
          [I[0] + z[0] * 0.04 + y * P * 0.35, I[1] - P * 0.4, I[2] + z[1] * 0.04 + k * P * 0.35],
          [
            I[0] + z[0] * 0.06 + y * P * 0.8,
            I[1] - P * 0.62 + (v % 2 ? 0.05 : -0.03),
            I[2] + z[1] * 0.06 + k * P * 0.8,
          ],
        ];
      Ce(
        n,
        e ? [L[0], L[2]] : L,
        e ? [0.115, 0.115 * 0.7] : [0.115, 0.115 * 0.92, 0.115 * 0.7],
        ($, X, E, N, q, O, _) => _.copy(C).multiplyScalar(0.7 + 0.3 * ko(I[1], I[1] - P * 0.5, X)),
        { off: 0.01 },
      );
    },
    A = e ? [1, 3] : c ? [2, 4] : [3];
  let D = l;
  for (const I of A) {
    const [z, P, v, T] = g[Math.min(I, g.length - 1)],
      C = z + b[Math.min(I, b.length - 1)][1] * 0.45,
      L = [],
      $ = e ? 4 : 8;
    for (let E = 0; E <= $; E++) {
      const N = w - 1.75 + (3.5 * E) / $,
        q = [P + Math.cos(N) * 1.6, C, v + Math.sin(N) * 1.6],
        O = De(n, q, [-Math.cos(N), 0, -Math.sin(N)]);
      L.push(
        O
          ? [O.p[0] + Math.cos(N) * 0.025, C + Math.sin(E * 1.7) * 0.012, O.p[2] + Math.sin(N) * 0.025]
          : [P + Math.cos(N) * T * 0.48, C, v + Math.sin(N) * T * 0.48],
      );
    }
    Ce(n, L, 0.04, ht.rope, { off: 0.01 });
    const X = e ? [1, 2, 3] : [1, 3, 4, 6];
    for (const E of X) {
      const N = w - 1.75 + (3.5 * E) / $;
      S(L[E], [Math.cos(N), Math.sin(N)], 0.46 + f() * 0.14, D++);
    }
  }
  if (((n.tag = 'the old'), !e)) {
    const [I, z, P] = g[g.length - 2],
      v = w - Math.PI / 2,
      T = De(n, [z + Math.cos(v) * 1.5, I + 0.12, P + Math.sin(v) * 1.5], [-Math.cos(v), 0, -Math.sin(v)]),
      C = T ? [T.p[0] + Math.cos(v) * 0.02, T.p[1], T.p[2] + Math.sin(v) * 0.02] : [z, I + 0.12, P],
      L = [Math.cos(v + 0.35) * 0.9, 0, Math.sin(v + 0.35) * 0.9];
    $t(
      n,
      kr(4),
      Sr([L[0], -0.02, L[2]], [L[0] - Math.cos(v) * 0.04, 0.42, L[2] - Math.sin(v) * 0.04], 0.03),
      yn(ht.branchDark, ht.stake, 0, 0.42),
      { weld: !0 },
    );
    const $ = [L[0] - Math.cos(v) * 0.04, 0.38, L[2] - Math.sin(v) * 0.04],
      X = 6,
      E = [];
    for (let N = 0; N <= X; N++) {
      const q = N / X;
      E.push([
        C[0] + ($[0] - C[0]) * q,
        C[1] + ($[1] - C[1]) * q - 0.16 * Math.sin(Math.PI * q),
        C[2] + ($[2] - C[2]) * q,
      ]);
    }
    Ce(n, E, 0.032, ht.ropeDark, { off: 0.01 });
    for (const N of c ? [1, 2, 4, 5] : [2, 4]) S(E[N], [Math.cos(v), Math.sin(v)], 0.36 + f() * 0.12, D++);
  }
  return (
    (n.tag = 'winter snow'),
    r &&
      he(n, (f() - 0.5) * 0.2, (f() - 0.5) * 0.2, 0.95, 0.9, 0.14, e ? 5 : 8, f, Ks, {
        noShade: !0,
        hit: !1,
        flatTop: !0,
      }),
    Tc(n, 1, 2.6)
  );
}
function t5(t, o, s, a, i, n = 0) {
  const e = Math.abs(n | 0),
    c = tt(4421 + e * 6151),
    r = vc(t, o, s, c() * ro, i),
    l = r.low,
    f = r.high,
    h = r.winter,
    d = r.sIx,
    u = tt(3301 + e * 7919 + d * 97),
    p = f && !h ? 'mid' : 'low',
    m = h ? (l ? 'bare' : 'snow') : d === 1 || (d === 0 && e % 2 === 0) ? 'moss' : 'bare';
  ((r.tag = 'the stone'),
    fs(
      r,
      3 + (e % 8) * 23 + (h ? 4 : 0),
      p,
      m,
      1.5 * a,
      0.6 * a,
      1.28 * a,
      0,
      0,
      0,
      0,
      (u() - 0.5) * 0.1,
      (u() - 0.5) * 0.1,
      { bury: 0.5, cull: 0.01 },
    ),
    h && l && J1(r, 0, 0, 0.36 * a, 5));
  const M = Math.atan2(r.camH[1], r.camH[0]);
  if (((r.tag = 'the chip'), f)) {
    const x = M + (e % 2 ? 0.9 : -0.9);
    ps(r, Math.cos(x) * 0.66 * a, 0, Math.sin(x) * 0.62 * a, 0.17 * a, 0.14 * a, 3, 919 + e);
  }
  r.tag = 'the season';
  const b = (x, g = 0.7) => {
    const y = M + x;
    return vo(r, Math.cos(y) * g * a, Math.sin(y) * g * a).p;
  };
  if (h) {
    if (!l) {
      const x = M + (u() - 0.5) * 0.8;
      he(r, Math.cos(x) * 0.55 * a, Math.sin(x) * 0.55 * a, 0.4 * a, 0.3 * a, 0.16 * a, 5, u, Ks, {
        noShade: !0,
        hit: !1,
      });
    }
  } else if (l)
    d === 2 ? Ic(r, b(0.3), [0, 1, 0], 0.08, Me[e % Me.length], u() * ro) : $e(r, b(0.3), 0.24, 2, Ie[d], u);
  else if (d === 0) {
    const x = M - 0.1;
    (he(
      r,
      Math.cos(x) * 0.62 * a,
      Math.sin(x) * 0.6 * a,
      0.26 * a,
      0.2 * a,
      0.035,
      4,
      u,
      yn(ht.moss, ht.mossLight, 0, 0.03),
      { noShade: !0, hit: !1, flatTop: !0 },
    ),
      K1(r, [b(0.5)], u, { seed: e }));
  } else K1(r, [b(-0.5), b(0.45)], u, { seed: e, ferns: a > 0.7, fernAt: (x) => x === 1, fernSize: 0.3 });
  return Tc(r, a * 1, a * 0.8);
}
const co = Co,
  ic = new co(0, 1, 0),
  Ot = Math.PI * 2,
  Bo = Math.PI / 8,
  ue = [Math.SQRT1_2, Math.SQRT1_2],
  A1 = [0.5426, 0.6412, 0.5426],
  Al = [0.97, -0.24],
  o5 = 1.5,
  n5 = 3,
  ga = { stone: [132, 116, 124], door: [119, 40, 33] },
  e5 = { stone: 1.62, door: 1.12 },
  ki = {};
for (const t in ga) ki[t] = new X0().setRGB(ga[t][0] / 255, ga[t][1] / 255, ga[t][2] / 255, Qs);
const s5 = [
    [181, 346.5, 83.5, 167.5],
    [346.5, 510, 83.5, 167.5],
    [107, 277, 167.5, 253.5],
    [277, 441.5, 167.5, 253.5],
    [180.5, 363.5, 253.5, 338.5],
    [92, 265, 338.5, 422.5],
    [265, 448.5, 338.5, 422.5],
    [169.5, 339.5, 422.5, 508],
  ],
  Ho = s5.map(([t, o, s, a]) => [t / 512, 1 - a / 512, o / 512, 1 - s / 512]),
  E0 = {
    stone: 11710116,
    stoneDark: 9604741,
    stoneLight: 12894131,
    stoneDeep: 7762538,
    brk: 14472388,
    brkDeep: 11445651,
    groove: 5722956,
    crack: 4670269,
    lac: 10107438,
    lacFade: 11032138,
    moss: [8227402, 6257718],
    ivy: [4090412, 5933622, 7840838],
    grass: [
      [6261304, 10928224],
      [4024874, 8038472],
    ],
    leaf: [13656106, 14916142, 11680798, 13137950],
    snow: 15922938,
    snowShade: 12372958,
    bronze: 10119728,
    bronzeDark: 5585438,
    bronzeWorn: 14461528,
    verd: 5216904,
    verdLight: 8701100,
    iron: 3814964,
    wood: 13146722,
    woodPale: 15123596,
    woodDeep: 9067060,
    earth: 8150076,
  },
  a5 = [4933184, 7301472, 9275002, 11577239, 13879733, 15722192],
  c5 = [2631477, 4276314, 5593200, 8159637, 10594750, 13488343],
  zr = (t) => (t < 0 ? 0 : t > 1 ? 1 : t),
  un = (t, o, s) => {
    const a = zr((s - t) / (o - t));
    return a * a * (3 - 2 * a);
  },
  ka = (t, o, s) => (t < o ? o : t > s ? s : t),
  T1 = new Map(),
  B0 = (t) => (t && t.isColor ? t : (T1.has(t) || T1.set(t, new X0(t)), T1.get(t))),
  Jo = (t, o) => {
    const s = Math.sin(t * 12.9898 + o * 78.233) * 43758.5453;
    return s - Math.floor(s);
  },
  or = (t) => Math.atan2(Math.sin(t), Math.cos(t)),
  vr = (t) => Math.max(0, Math.min(3, t | 0)),
  Ar = (t) => Math.abs(Math.floor(+t || 0)) % 100003,
  bo = [0, 0];
function Tr(t, o, s, a = 0) {
  const i = (t && t.art) || null,
    n = (t && t.tier) || 'high',
    e = Math.cos(a),
    c = Math.sin(a),
    r = (u, p) => [e * u + c * p, -c * u + e * p],
    l = (u, p) => [e * u - c * p, c * u + e * p],
    f = (u, p) => {
      const m = r(u, p);
      return m[0] * ue[0] + m[1] * ue[1];
    },
    h = l(A1[0], A1[2]),
    d = l(Al[0], Al[1]);
  return {
    art: i,
    tier: n,
    low: n === 'low',
    mid: n === 'mid',
    high: n !== 'low' && n !== 'mid',
    yaw: a,
    wdir: r,
    loc: l,
    dot: f,
    seen: (u, p, m = -0.25) => f(u, p) > m,
    cam: [h[0], A1[1], h[1]],
    ivy: d,
    base: new O0().makeRotationY(a).setPosition(o, 0, s),
    out: { items: [], stone: [], door: [] },
    shade: (u, p) => (p < -0.6 ? 0.7 : 1),
  };
}
function F0(t, o, s, a, i = {}) {
  if (!o) return;
  const n = o.index ? o.toNonIndexed() : o.clone();
  (s && n.applyMatrix4(s),
    (i.flat || !n.attributes.normal) && (n.deleteAttribute('normal'), n.computeVertexNormals()),
    n.attributes.uv || n.setAttribute('uv', new At(new Float32Array(n.attributes.position.count * 2), 2)));
  const e = i.sheet && t.art && t.art[i.sheet] ? i.sheet : null,
    c = a === null ? n.attributes.color : null,
    r = typeof a == 'function' || c ? null : B0(a),
    l = n.attributes.position,
    f = n.attributes.normal,
    h = l.count,
    d = new Float32Array(h * 3),
    u = new X0(),
    p = i.k ?? 1,
    m = e ? ki[e] : null,
    M = e ? e5[e] : 1;
  for (let x = 0; x < h; x++) {
    const g = l.getX(x),
      y = l.getY(x),
      k = l.getZ(x),
      w = f.getX(x),
      S = f.getY(x),
      A = f.getZ(x);
    (r ? u.copy(r) : c ? u.setRGB(c.getX(x), c.getY(x), c.getZ(x)) : a(g, y, k, w, S, A, u),
      i.post && i.post(g, y, k, w, S, A, u));
    const D = p * (i.noShade ? 1 : t.shade(y, S));
    (m && ((u.r *= M / m.r), (u.g *= M / m.g), (u.b *= M / m.b)),
      (d[x * 3] = u.r * D),
      (d[x * 3 + 1] = u.g * D),
      (d[x * 3 + 2] = u.b * D));
  }
  (n.setAttribute('color', new At(d, 3)), i.weld && l5(n), n.applyMatrix4(t.base));
  const b = r5(n);
  b && (e ? t.out[e] : t.out.items).push({ g: b });
}
function r5(t) {
  const o = t.attributes.position,
    s = o.count,
    a = [];
  for (let n = 0; n < s; n += 3)
    (o.getY(n) > -0.03 || o.getY(n + 1) > -0.03 || o.getY(n + 2) > -0.03) && a.push(n);
  if (a.length * 3 === s) return t;
  if (!a.length) return null;
  const i = new Dt();
  for (const [n, e] of Object.entries(t.attributes)) {
    const c = e.itemSize,
      r = new Float32Array(a.length * 3 * c);
    (a.forEach((l, f) => r.set(e.array.subarray(l * c, (l + 3) * c), f * 3 * c)),
      i.setAttribute(n, new At(r, c)));
  }
  return i;
}
function l5(t) {
  const o = t.attributes.position,
    s = t.attributes.normal,
    a = new Map(),
    i = (n) => `${Math.round(o.getX(n) * 1e4)}|${Math.round(o.getY(n) * 1e4)}|${Math.round(o.getZ(n) * 1e4)}`;
  for (let n = 0; n < o.count; n++) {
    const e = i(n),
      c = a.get(e) || [0, 0, 0];
    ((c[0] += s.getX(n)), (c[1] += s.getY(n)), (c[2] += s.getZ(n)), a.set(e, c));
  }
  for (let n = 0; n < o.count; n++) {
    const e = a.get(i(n)),
      c = Math.hypot(e[0], e[1], e[2]) || 1;
    s.setXYZ(n, e[0] / c, e[1] / c, e[2] / c);
  }
  return t;
}
function Io(t, o) {
  if (!t) return t;
  const s = t.attributes.position,
    a = t.attributes.normal,
    i = s.count,
    n = new Float32Array(i * 3),
    e = new X0();
  for (let c = 0; c < i; c += 3) {
    const r = (s.getX(c) + s.getX(c + 1) + s.getX(c + 2)) / 3,
      l = (s.getY(c) + s.getY(c + 1) + s.getY(c + 2)) / 3,
      f = (s.getZ(c) + s.getZ(c + 1) + s.getZ(c + 2)) / 3;
    o(r, l, f, a.getX(c), a.getY(c), a.getZ(c), e);
    for (let h = 0; h < 3; h++) n.set([e.r, e.g, e.b], (c + h) * 3);
  }
  return (t.setAttribute('color', new At(n, 3)), t);
}
function Si(t, o) {
  if (!t) return t;
  const s = t.attributes.position,
    a = t.attributes.normal,
    i = s.count,
    n = new Float32Array(i * 3),
    e = new X0();
  for (let c = 0; c < i; c++)
    (o(s.getX(c), s.getY(c), s.getZ(c), a.getX(c), a.getY(c), a.getZ(c), e), n.set([e.r, e.g, e.b], c * 3));
  return (t.setAttribute('color', new At(n, 3)), t);
}
function rt() {
  const t = [],
    o = [],
    s = (n, e, c, r, l, f) => {
      (t.push(n[0], n[1], n[2], e[0], e[1], e[2], c[0], c[1], c[2]),
        o.push(r[0], r[1], l[0], l[1], f[0], f[1]));
    },
    a = (n, e, c) => {
      const r = e[0] - n[0],
        l = e[1] - n[1],
        f = e[2] - n[2],
        h = c[0] - n[0],
        d = c[1] - n[1],
        u = c[2] - n[2];
      return [l * u - f * d, f * h - r * u, r * d - l * h];
    },
    i = {
      tri(n, e, c, r, l = bo, f = bo, h = bo) {
        const d = a(n, e, c),
          u = (n[0] + e[0] + c[0]) / 3 - r[0],
          p = (n[1] + e[1] + c[1]) / 3 - r[1],
          m = (n[2] + e[2] + c[2]) / 3 - r[2];
        d[0] * u + d[1] * p + d[2] * m < 0 ? s(n, c, e, l, h, f) : s(n, e, c, l, f, h);
      },
      triD(n, e, c, r, l = bo, f = bo, h = bo) {
        const d = a(n, e, c);
        d[0] * r[0] + d[1] * r[1] + d[2] * r[2] < 0 ? s(n, c, e, l, h, f) : s(n, e, c, l, f, h);
      },
      quad(n, e, c, r, l, f = bo, h = bo, d = bo, u = bo) {
        (i.tri(n, e, c, l, f, h, d), i.tri(n, c, r, l, f, d, u));
      },
      quadD(n, e, c, r, l, f = bo, h = bo, d = bo, u = bo) {
        (i.triD(n, e, c, l, f, h, d), i.triD(n, c, r, l, f, d, u));
      },
      get n() {
        return t.length / 9;
      },
      geo() {
        if (!t.length) return null;
        const n = new Dt();
        return (
          n.setAttribute('position', new J0(t, 3)),
          n.setAttribute('uv', new J0(o, 2)),
          n.computeVertexNormals(),
          n
        );
      },
    };
  return i;
}
const an = (t, o, s, a = 0, i = 0, n = 0, e = 1, c = e, r = e) =>
    new O0().compose(new co(t, o, s), new Ft().setFromEuler(new Rn(a, i, n, 'YXZ')), new co(e, c, r)),
  i5 = (t) => {
    const o = new Do(1, 1, 1),
      s = Array.from(o.index.array);
    return (s.splice(t * 6, 6), o.setIndex(s), o);
  },
  Pi = i5(3);
function zi(t, o, s, a = 0) {
  const i = new Do(t, o, s),
    n = i.attributes.uv,
    e = [
      [s, o],
      [s, o],
      [t, s],
      [t, s],
      [t, o],
      [t, o],
    ];
  for (let r = 0; r < 6; r++) {
    const [l, f] = e[r],
      h = Ho[(a + r * 3) % Ho.length];
    for (let d = 0; d < 4; d++) {
      const u = r * 4 + d,
        p = n.getX(u),
        m = n.getY(u);
      f > l * 1.15
        ? n.setXY(u, h[0] + m * (h[2] - h[0]), h[1] + (1 - p) * (h[3] - h[1]))
        : n.setXY(u, h[0] + p * (h[2] - h[0]), h[1] + m * (h[3] - h[1]));
    }
  }
  const c = Array.from(i.index.array);
  return (c.splice(18, 6), i.setIndex(c), i);
}
const I1 = new Map(),
  vi = (t, o) => (I1.has(t) || I1.set(t, o()), I1.get(t)),
  Ir = (t, o, s = 4) =>
    vi(`pyr${t}|${o}|${s}`, () => {
      const a = new vt(t, o, s, 1, !0);
      return (a.translate(0, o / 2, 0), a.toNonIndexed());
    }),
  Ai = (t) => vi(`rod${t}`, () => new st(1, 1, 1, t, 1, !0).toNonIndexed());
function Ti(t, o, s, a = 0) {
  const i = new co(o[0] - t[0], o[1] - t[1], o[2] - t[2]),
    n = i.length() || 1e-6,
    e = new Ft().setFromUnitVectors(ic, i.clone().divideScalar(n));
  return (
    a && e.multiply(new Ft().setFromAxisAngle(ic, a)),
    new O0().compose(new co((t[0] + o[0]) / 2, (t[1] + o[1]) / 2, (t[2] + o[2]) / 2), e, new co(s, n, s))
  );
}
function Cr(t, o, s, a, i, n, e = [1, 1, 1], c = 0) {
  const r = new Ft().setFromUnitVectors(ic, new co(a, i, n).normalize());
  return (
    c && r.multiply(new Ft().setFromAxisAngle(ic, c)),
    new O0().compose(new co(t, o, s), r, new co(...e))
  );
}
function C1(t, o, s) {
  const a = new co(...o).normalize(),
    i = new co(...s),
    n = new co().crossVectors(a, i).normalize(),
    e = new co().crossVectors(n, a);
  return new O0().makeBasis(a, e, n).setPosition(t[0], t[1], t[2]);
}
function Le(t, o, s = {}) {
  const a = s.phase ?? 0,
    i = t.length,
    n = o + 1,
    e = [],
    c = [];
  for (let h = 0; h < i; h++)
    for (let d = 0; d <= o; d++) {
      const u = a + (d / o) * Ot;
      let p = t[h][0],
        m = t[h][1];
      if (s.mod && p > 0) {
        const M = s.mod(h, d % o, u, p, m);
        M && ((p *= M.r ?? 1), (m += M.y ?? 0));
      }
      e.push(p * Math.sin(u), m, p * Math.cos(u));
    }
  for (let h = 0; h < i - 1; h++) {
    const d = t[h][0] === 0,
      u = t[h + 1][0] === 0;
    for (let p = 0; p < o; p++) {
      const m = h * n + p,
        M = m + 1,
        b = m + n,
        x = b + 1;
      !d && !u ? c.push(m, M, b, M, x, b) : d && !u ? c.push(M, x, b) : !d && u && c.push(m, M, b);
    }
  }
  const r = new Dt();
  (r.setAttribute('position', new J0(e, 3)), r.setIndex(c), r.computeVertexNormals());
  const l = r.attributes.normal;
  for (let h = 0; h < i; h++) {
    const d = h * n,
      u = d + o,
      p = l.getX(d) + l.getX(u),
      m = l.getY(d) + l.getY(u),
      M = l.getZ(d) + l.getZ(u),
      b = Math.hypot(p, m, M) || 1;
    (l.setXYZ(d, p / b, m / b, M / b), l.setXYZ(u, p / b, m / b, M / b));
  }
  const f = r.toNonIndexed();
  return (s.flat && (f.deleteAttribute('normal'), f.computeVertexNormals()), f);
}
function Hs(t, o, s, a, i, n, e, c = 5) {
  const r = rt(),
    l = [],
    f = [],
    h = e() * Ot;
  for (let M = 0; M < c; M++) {
    const b = h + ((M + (e() - 0.5) * 0.5) * Ot) / c,
      x = a * (0.85 + e() * 0.3),
      g = x * (0.5 + e() * 0.25);
    (l.push([o + Math.sin(b) * x, -0.04, s + Math.cos(b) * x]),
      f.push([o + Math.sin(b) * g, i * (0.7 + e() * 0.3), s + Math.cos(b) * g]));
  }
  const d = [o + (e() - 0.5) * a * 0.3, i, s + (e() - 0.5) * a * 0.3],
    u = [o, i * 0.35, s];
  for (let M = 0; M < c; M++) {
    const b = (M + 1) % c;
    (r.quad(l[M], l[b], f[b], f[M], u), r.tri(d, f[M], f[b], u));
  }
  const p = n === 3 ? c5 : a5,
    m = e() * 9;
  F0(
    t,
    Io(r.geo(), (M, b, x, g, y, k, w) => {
      if (n === 3 && y > 0.42) {
        w.copy(B0(E0.snow));
        return;
      }
      const S = Jo(g * 7.1 + m, k * 5.3);
      (w.copy(B0(y > 0.55 ? p[4] : p[S < 0.3 ? 2 : S < 0.72 ? 3 : 4])),
        y > 0.55 && n < 2 && w.lerp(B0(E0.moss[n]), n === 1 ? 0.5 : 0.3));
    }),
    null,
    null,
    { weld: !0 },
  );
}
function Dr(t, o, s, a, i, n, e = 4) {
  const c = rt(),
    r = t.cam,
    l = [-r[2], 0, r[0]],
    f = Math.hypot(l[0], l[2]) || 1;
  ((l[0] /= f), (l[2] /= f));
  for (let u = 0; u < e; u++) {
    const p = (u / (e - 1 || 1) - 0.5) * 2,
      m = o + l[0] * p * 0.09 * a + (n() - 0.5) * 0.05,
      M = s + l[2] * p * 0.09 * a + (n() - 0.5) * 0.05,
      b = (0.22 + n() * 0.16) * a * (1 - 0.3 * Math.abs(p)),
      x = 0.035 * a,
      g = p * 0.12 * a + (n() - 0.5) * 0.06;
    c.triD(
      [m - l[0] * x, 0, M - l[2] * x],
      [m + l[0] * x, 0, M + l[2] * x],
      [m + l[0] * g, b, M + l[2] * g],
      r,
    );
  }
  const [h, d] = E0.grass[i === 1 ? 1 : 0].map(B0);
  F0(t, c.geo(), null, (u, p, m, M, b, x, g) => g.copy(h).lerp(d, un(0, 0.3 * a, p)), { noShade: !0 });
}
function Xe(t, o, s, a, i, n) {
  const e = new co(...s).cross(new co(...a)).normalize(),
    c = new co(...a).normalize(),
    r = (u, p) => [
      o[0] + c.x * u + e.x * p + s[0] * 0.012,
      o[1] + c.y * u + e.y * p + s[1] * 0.012,
      o[2] + c.z * u + e.z * p + s[2] * 0.012,
    ],
    l = r(-i * 0.5, 0),
    f = r(i * 0.5, 0),
    h = r(-i * 0.05, -n * 0.5),
    d = r(-i * 0.05, n * 0.5);
  (t.triD(l, h, f, s), t.triD(l, f, d, s));
}
const Ee = (t) => (o, s, a, i, n, e, c) => c.copy(B0(t[Math.floor(Jo(o * 3.1 + a, s * 7.7) * t.length)]));
function pe(t, o, s, a) {
  for (let i = 0; i < o.length - 1; i++) {
    const n = o[i],
      e = o[i + 1],
      c = new co(e[0] - n[0], e[1] - n[1], e[2] - n[2]),
      r = new co(...s)
        .cross(c)
        .normalize()
        .multiplyScalar(a / 2),
      l = [s[0] * 0.006, s[1] * 0.006, s[2] * 0.006],
      f = [n[0] - r.x + l[0], n[1] - r.y + l[1], n[2] - r.z + l[2]],
      h = [n[0] + r.x + l[0], n[1] + r.y + l[1], n[2] + r.z + l[2]],
      d = [e[0] - r.x + l[0], e[1] - r.y + l[1], e[2] - r.z + l[2]],
      u = [e[0] + r.x + l[0], e[1] + r.y + l[1], e[2] + r.z + l[2]];
    t.quadD(f, h, u, d, s);
  }
}
function Gs(t, o, s, a, i, n, e, c = !1) {
  const r = (o + s) / 2,
    l = (a + i) / 2,
    f = 0.025;
  if (c) {
    t.quadD([o, n + 0.012, a], [s, n + 0.012, a], [s, n + 0.012, i], [o, n + 0.012, i], [0, 1, 0]);
    return;
  }
  const h = [
      [o + f, a + f],
      [r, a],
      [s - f, a + f],
      [s, l],
      [s - f, i - f],
      [r, i],
      [o + f, i - f],
      [o, l],
    ].map(([m, M]) => [m, n + e * 0.6, M]),
    d = h.map((m) => [m[0] + (m[0] - r) * 0.02, n - 0.01, m[2] + (m[2] - l) * 0.04]),
    u = [r, n + e, l],
    p = [r, n - 0.2, l];
  for (let m = 0; m < 8; m++) {
    const M = (m + 1) % 8;
    (t.tri(u, h[m], h[M], p), t.quad(d[m], d[M], h[M], h[m], [r, n, l]));
  }
}
const ms = (t, o, s, a, i, n, e) => e.copy(B0(E0.snow)).lerp(B0(E0.snowShade), un(0.6, -0.1, i) * 0.7);
function qe(t, o, s, a) {
  (a.copy(B0(E0.bronze)).lerp(B0(E0.bronzeWorn), t * 0.8),
    s < -0.3 && a.lerp(B0(E0.bronzeDark), 0.45),
    a.lerp(B0(o > 0.6 ? E0.verdLight : E0.verd), zr(o) * 0.75));
}
function as(t, o, s, a, i, n, e, c) {
  const r = t.length,
    l = t.reduce((m, M) => m + M[0], 0) / r,
    f = t.reduce((m, M) => m + M[1], 0) / r,
    h = (m, M) => (m.cut ? 0 : m.d[M]),
    d = t.map(([m, M], b) => [o - h(a, b), m, M]),
    u = t.map(([m, M], b) => [s + h(i, b), m, M]),
    p = [(o + s) / 2, l, f];
  for (let m = 0; m < r; m++) {
    const M = (m + 1) % r,
      b = n(m);
    if (!b) continue;
    const x = b.uv || (() => bo);
    b.M.quad(
      d[m],
      d[M],
      u[M],
      u[m],
      [p[0], l, f],
      x(d[m][0], 0, m),
      x(d[M][0], 1, m),
      x(u[M][0], 1, m),
      x(u[m][0], 0, m),
    );
  }
  for (const [m, M, b, x] of [
    [a, d, o, -1],
    [i, u, s, 1],
  ]) {
    const g = m.cut ? [b, l, f] : [b + x * m.c, l + (m.cy || 0), f + (m.cz || 0)],
      y = m.cut ? e : c,
      k = [b - x * 0.6, l, f];
    if (!(!y || m.skip)) for (let w = 0; w < r; w++) y.tri(g, M[w], M[(w + 1) % r], k);
  }
}
const Tl = (t, o, s) => [
    [0, -t / 2 + s],
    [0, t / 2 - s],
    [s, t / 2],
    [o - s, t / 2],
    [o, t / 2 - s],
    [o, -t / 2 + s],
    [o - s, -t / 2],
    [s, -t / 2],
  ],
  Ys = (t) => {
    const o = t * Math.cos(Bo);
    return Array.from({ length: 8 }, (s, a) => {
      const i = Bo + (a * Math.PI) / 4;
      return [o - t * Math.cos(i), t * Math.sin(i)];
    });
  },
  f5 = (t) => {
    const o = [0];
    for (let s = 1; s <= t.length; s++) {
      const a = t[s - 1],
        i = t[s % t.length];
      o.push(o[s - 1] + Math.hypot(i[0] - a[0], i[1] - a[1]));
    }
    return o;
  };
function Oa(t, o, s, a = !1) {
  return {
    d: Array.from({ length: t }, (n, e) =>
      a ? (e % 2 ? o * (0.55 + 0.6 * s()) : o * (0.05 + 0.2 * s())) : o * (s() * 1.5 - 0.45),
    ),
    c: a ? o * 0.05 : o * (0.15 + s() * 0.3),
    cy: (s() - 0.5) * 0.06,
    cz: (s() - 0.5) * 0.06,
  };
}
const fc = (t, o) => (s, a, i, n, e, c, r) => {
    if (t && e > 0.45) {
      r.copy(B0(E0.snow));
      return;
    }
    const l = Jo(s * 5.3 + o, a * 3.7 + i * 9.1);
    r.copy(B0(E0.brk)).lerp(B0(E0.brkDeep), l * 0.6);
  },
  h5 = (t) => (o, s, a, i, n, e, c) => {
    const r = Jo(o * 4.1 + t, s * 6.3 + a * 2.9);
    c.copy(B0(E0.woodPale)).lerp(B0(E0.woodDeep), 0.15 + r * 0.55);
  },
  nr =
    (t, o = E0.stone) =>
    (s, a, i, n, e, c, r) => {
      (r.copy(B0(o)),
        t < 2 && r.lerp(B0(E0.moss[t]), (t === 1 ? 0.4 : 0.26) * (1 - un(0, 0.3, a)) + (e > 0.6 ? 0.12 : 0)));
    };
function u5(t, o, s, a, i, n = 0) {
  const e = vr(i),
    c = e === 3,
    r = e === 2,
    l = e < 2,
    f = Ar(n),
    h = tt(6151 + f * 7919 + e * 389),
    d = Tr(t, o, s, h() * Ot),
    u = d.low,
    p = d.mid,
    m = d.high,
    M = ka(a ?? 2, 1.1, 3);
  d.shade = (B, G) => (G < -0.6 ? 0.68 : 1) * (0.8 + 0.2 * un(0, 0.8, B));
  const b = 0.96,
    x = 0.26,
    g = 0.42,
    y = 0.39,
    k = x + 0.22,
    w = Math.cos(Bo);
  if (
    (F0(
      d,
      zi(b, x, b, f),
      an(0, x / 2, 0),
      (B, G, U, i0, r0, p0, y0) => {
        (y0.copy(B0(E0.stoneDark)),
          l && y0.lerp(B0(E0.moss[e]), (e ? 0.5 : 0.32) * (1 - un(0, 0.16, G)) + (r0 > 0.5 ? 0.2 : 0)));
      },
      { sheet: 'stone' },
    ),
    c)
  ) {
    const B = rt();
    (Gs(B, -b / 2 + 0.02, b / 2 - 0.02, -b / 2 + 0.02, b / 2 - 0.02, x, 0.05, u),
      F0(d, B.geo(), null, ms, { noShade: !0 }));
  }
  const S = Math.floor(h() * 8);
  F0(
    d,
    Le(
      u
        ? [
            [0.53, x],
            [0.44, k],
          ]
        : [
            [0.54, x],
            [0.58, x + 0.1],
            [0.44, k],
          ],
      8,
      { phase: Bo, flat: !0, mod: (B, G) => (G === S && B > 0 && !u ? { r: 0.88, y: -0.03 } : null) },
    ),
    null,
    (B, G, U, i0, r0, p0, y0) => {
      if (c && r0 > 0.5) {
        y0.copy(B0(E0.snow));
        return;
      }
      (y0.copy(B0(E0.stoneLight)), l && y0.lerp(B0(E0.moss[e]), 0.25));
    },
  );
  const A = u ? 8 : 16,
    D = Math.floor(h() * A),
    I = (D + A / 2 + Math.floor(h() * 3) - 1) % A,
    z = (B, G) => {
      const U = Math.abs(B - G) % A;
      return Math.min(U, A - U);
    },
    P = M + 0.1,
    v = (D + Math.floor(A * (0.25 + h() * 0.15))) % A,
    C = Array.from({ length: A }, (B, G) =>
      ka(
        0.4 * Math.pow(Math.max(0, 1 - z(G, D) / (A * 0.15)), 0.8) +
          0.2 * Math.max(0, 1 - z(G, v) / (A * 0.08)) -
          0.26 * Math.max(0, 1 - z(G, I) / (A * 0.14)) +
          (h() - 0.5) * 0.1 +
          (u ? 0 : G % 2 ? 0.07 : -0.07),
        -0.3,
        0.48,
      ),
    ).map((B) => P + B),
    L = Math.min(...C) - (u ? 0.04 : 0.1),
    $ = (B) => g + ((y - g) * (B - k)) / (P - k),
    X = (B) => Bo + (B * Math.PI) / 4,
    E = (B, G, U) => [B * Math.sin(G), U, B * Math.cos(G)],
    N = u ? 0 : Math.min(2, Math.max(1, Math.round((L - k) / 0.85))),
    q = u ? k : L,
    O = Array.from({ length: N + 1 }, (B, G) => k + ((L - k) * G) / Math.max(1, N)),
    _ = rt(),
    V = rt(),
    R = 9 / 512,
    F = (B, G, U) => [B[0] + U * (B[2] - B[0]), B[1] + R + (1 - G) * (B[3] - B[1] - 2 * R)];
  for (let B = 0; B < N; B++)
    for (let G = 0; G < 8; G++) {
      const U = Ho[(f + B * 3 + G * 5) % Ho.length],
        i0 = O[B],
        r0 = O[B + 1],
        p0 = E($(i0), X(G), i0),
        y0 = E($(i0), X(G + 1), i0),
        S0 = E($(r0), X(G + 1), r0),
        $0 = E($(r0), X(G), r0);
      _.quad(p0, y0, S0, $0, [0, (i0 + r0) / 2, 0], F(U, 0, 0), F(U, 1, 0), F(U, 1, 1), F(U, 0, 1));
    }
  const W = C.map((B, G) => {
    const U = Bo + (G * Ot) / A,
      i0 = $(B) * (G % 2 && !u ? w : 1);
    return E(i0, U, B);
  });
  {
    const B = P + 0.6 - q;
    for (let G = 0; G < 8; G++) {
      const U = Ho[(f + N * 3 + G * 5) % Ho.length],
        i0 = E($(q), X(G), q),
        r0 = E($(q), X(G + 1), q),
        p0 = (S0) => (S0[1] - q) / B,
        y0 = [0, q, 0];
      if (u) {
        const S0 = W[(G + 1) % 8],
          $0 = W[G];
        V.quad(i0, r0, S0, $0, y0, F(U, 0, 0), F(U, 1, 0), F(U, 1, p0(S0)), F(U, 0, p0($0)));
      } else {
        const S0 = W[2 * G],
          $0 = W[2 * G + 1],
          G0 = W[(2 * G + 2) % 16];
        (V.tri(i0, S0, $0, y0, F(U, 0, 0), F(U, 0, p0(S0)), F(U, 0.5, p0($0))),
          V.tri(i0, $0, r0, y0, F(U, 0, 0), F(U, 0.5, p0($0)), F(U, 1, 0)),
          V.tri(r0, $0, G0, y0, F(U, 1, 0), F(U, 0.5, p0($0)), F(U, 1, p0(G0))));
      }
    }
  }
  const H = d.ivy,
    n0 = Math.atan2(H[0], H[1]),
    c0 = (B, G, U, i0, r0, p0, y0) => {
      if ((y0.copy(B0(E0.stone)), l)) {
        const S0 = zr((i0 * H[0] + p0 * H[1]) * 1.2);
        y0.lerp(
          B0(E0.moss[e]),
          (e ? 0.5 : 0.34) * Math.max(S0 * (1 - un(0.6, M * 0.8, G)), 1 - un(k, k + 0.5, G)),
        );
      } else r && y0.lerp(B0(10127986), 0.25);
    };
  (F0(d, _.geo(), null, c0, { sheet: 'stone' }), F0(d, V.geo(), null, c0, { sheet: 'stone', weld: !0 }));
  {
    const B = rt(),
      G = C.reduce((r0, p0) => r0 + p0, 0) / A,
      U = [0, L - 0.3, 0],
      i0 = [(h() - 0.5) * 0.08, G - 0.07 + (h() - 0.5) * 0.05, (h() - 0.5) * 0.08];
    if (u) for (let r0 = 0; r0 < 8; r0++) B.tri(i0, W[r0], W[(r0 + 1) % 8], U);
    else {
      const r0 = Array.from({ length: 8 }, (p0, y0) => {
        const S0 = X(y0) + 0.1,
          $0 = Math.min(C[2 * y0], (C[2 * y0] - G) * 0.3 + G - 0.03 + (h() - 0.5) * 0.1);
        return E(0.22 + h() * 0.06, S0, $0);
      });
      for (let p0 = 0; p0 < 8; p0++) {
        const y0 = W[2 * p0],
          S0 = W[2 * p0 + 1],
          $0 = W[(2 * p0 + 2) % 16],
          G0 = r0[p0],
          q0 = r0[(p0 + 1) % 8];
        (B.tri(y0, S0, G0, U), B.tri(S0, q0, G0, U), B.tri(S0, $0, q0, U), B.tri(i0, G0, q0, U));
      }
    }
    F0(d, Io(B.geo(), fc(c, f)), null, null, { weld: !0 });
  }
  const o0 = (B) => {
      const G = X(B) + Bo;
      return [Math.sin(G), 0, Math.cos(G)];
    },
    e0 = [0, 1, 2, 3, 4, 5, 6, 7].filter((B) => {
      const G = o0(B);
      return d.dot(G[0], G[2]) > 0.25;
    });
  if (!u) {
    const B = rt(),
      G = m && !r && e0.length > 2 ? 2 : 1;
    for (let U = 0; U < G && U < e0.length; U++) {
      const i0 = e0[(U * (e0.length - 1) + f) % e0.length],
        r0 = o0(i0),
        p0 = X(i0) + Bo,
        y0 = Math.cos(p0),
        S0 = -Math.sin(p0),
        G0 =
          !u && !r && M > 2.25 && L - 0.5 > k + 1
            ? L - 0.56
            : Math.min(C[(2 * i0 + 1) % A], C[(2 * i0) % A]) - 0.02,
        q0 = 0.45 + h() * 0.4,
        lt = h() < 0.5 ? 1 : -1;
      let j0 = -lt * (0.04 + h() * 0.06);
      const Tt = [0, 1, 2, 3, 4].map((St) => {
        const Gt = G0 - (q0 * St) / 4,
          Rt = $(Gt) * w;
        return (
          St && (j0 = ka(j0 + lt * (0.025 + h() * 0.04) * (St === 2 ? -0.4 : 1), -0.14, 0.14)),
          [r0[0] * Rt + y0 * j0, Gt, r0[2] * Rt + S0 * j0]
        );
      });
      pe(B, Tt, r0, 0.03);
    }
    F0(d, B.geo(), null, (U, i0, r0, p0, y0, S0, $0) => $0.copy(B0(E0.crack)).lerp(B0(E0.stoneDeep), 0.3), {
      noShade: !0,
    });
  }
  const s0 = (B, G, U) => {
    if (B + 0.1 > L) return;
    const i0 = $(B) + 0.028;
    if (
      (F0(
        d,
        Le(
          [
            [i0, B - 0.075],
            [i0, B + 0.075],
          ],
          8,
          { phase: Bo, flat: !0 },
        ),
        null,
        G,
      ),
      U)
    )
      for (const r0 of e0) {
        const p0 = o0(r0),
          y0 = $(B) * w + 0.03;
        F0(
          d,
          Ir(0.065, 0.035, 4),
          Cr(p0[0] * y0, B, p0[2] * y0, p0[0], 0, p0[2], [1, 1, 1], Math.PI / 4),
          E0.stoneLight,
          { flat: !0 },
        );
      }
  };
  !r &&
    !u &&
    s0(
      N > 1 ? O[1] : k + 0.55,
      (B, G, U, i0, r0, p0, y0) => {
        (y0.copy(B0(E0.stoneLight)), c && r0 > 0.5 && y0.copy(B0(E0.snow)));
      },
      m,
    );
  const d0 = (B, G, U, i0, r0, p0, y0) =>
      qe(r0 > 0.3 ? 0.6 : 0.15, 0.35 + 0.5 * Jo(Math.floor(Math.atan2(B, U) * 2), G), r0, y0),
    b0 = r && !u ? [k + 0.4] : [];
  for (const B of b0) s0(B, d0, !1);
  if (r && !u && b0.length) {
    const B = rt();
    for (const G of b0)
      for (const U of e0.slice(0, 2)) {
        const i0 = o0(U),
          r0 = X(U) + Bo,
          p0 = Math.cos(r0),
          y0 = -Math.sin(r0),
          S0 = (Jo(U, G) - 0.5) * 0.18,
          $0 = 0.22 + Jo(G, U) * 0.3,
          G0 = [G - 0.07, G - 0.07 - $0].map((q0) => {
            const lt = $(q0) * w;
            return [i0[0] * lt + p0 * S0, q0, i0[2] * lt + y0 * S0];
          });
        pe(B, G0, i0, 0.06);
      }
    F0(d, B.geo(), null, (G, U, i0, r0, p0, y0, S0) => S0.copy(B0(E0.verd)).lerp(B0(E0.stone), 0.15), {
      noShade: !0,
    });
  }
  if (!u && !r && M > 2.25 && L - 0.5 > k + 1) {
    const B = rt(),
      G = L - 0.48,
      U = L - 0.12;
    for (let i0 = 0; i0 < 8; i0++) {
      if (h() < 0.5) continue;
      const r0 = G + h() * 0.16,
        p0 = U - h() * 0.1,
        y0 = E($(r0) + 0.008, X(i0), r0),
        S0 = E($(r0) + 0.008, X(i0 + 1), r0 + (h() - 0.5) * 0.1),
        $0 = E($(p0) + 0.008, X(i0 + 1), p0),
        G0 = E($(p0) + 0.008, X(i0), p0 - h() * 0.08);
      B.quad(y0, S0, $0, G0, [0, G, 0]);
    }
    F0(d, B.geo(), null, (i0, r0, p0, y0, S0, $0, G0) =>
      G0.copy(B0(E0.lac))
        .lerp(B0(E0.lacFade), 0.25 + 0.35 * Jo(i0 * 9, p0 * 9))
        .lerp(B0(E0.stone), 0.2),
    );
  }
  if (r && !u && e0.length) {
    const B = e0[Math.floor(e0.length / 2)],
      G = o0(B),
      U = ka(L - 0.3, k + 0.45, 1.55);
    if (U + 0.2 < L) {
      const i0 = $(U) * w,
        r0 = i0 + 0.22;
      (F0(
        d,
        Pi,
        C1([(G[0] * (i0 + r0)) / 2, U, (G[2] * (i0 + r0)) / 2], [G[0], 0, G[2]], [0, 1, 0]).multiply(
          an(0, 0, 0, 0, 0, 0, r0 - i0 + 0.02, 0.09, 0.08),
        ),
        (y0, S0, $0, G0, q0, lt, j0) => qe(0.2, q0 > 0.5 ? 0.7 : 0.2, q0, j0),
      ),
        F0(
          d,
          Ai(4),
          Ti([G[0] * i0, U - 0.24, G[2] * i0], [G[0] * (r0 - 0.05), U - 0.03, G[2] * (r0 - 0.05)], 0.025),
          E0.iron,
        ));
      const p0 = Le(
        [
          [0.16, -0.035],
          [0.16, 0.035],
          [0.1, 0.05],
          [0, 0.05],
        ],
        6,
        { flat: !0 },
      );
      F0(
        d,
        p0,
        C1([G[0] * (r0 + 0.02), U, G[2] * (r0 + 0.02)], [G[2], 0, -G[0]], [G[0], 0, G[2]]),
        (y0, S0, $0, G0, q0, lt, j0) => qe(0.45, q0 > 0.5 ? 0.7 : 0.12, q0, j0),
      );
    }
  }
  {
    const B = or(Math.atan2(ue[0], ue[1]) + (h() - 0.5) * 1.8),
      G = d.loc(Math.sin(B), Math.cos(B)),
      U = Math.atan2(G[0], G[1]),
      i0 = Math.round(U / (Math.PI / 2)) * (Math.PI / 2),
      r0 = [Math.sin(i0), 0, Math.cos(i0)],
      p0 = [Math.cos(i0), 0, -Math.sin(i0)],
      y0 = 0.17,
      S0 = y0 * w,
      $0 = 0.145,
      G0 = C1([r0[0] * 0.57, 0.18 - S0, r0[2] * 0.57], p0, [0, 1, 0])
        .multiply(an(0, S0, 0, h() * 0.8, 0, 0))
        .multiply(an(0, -S0, 0)),
      q0 = rt(),
      lt = rt(),
      j0 = rt(),
      Tt = u ? Ys(y0).filter((Gt, Rt) => Rt % 2 === 0) : Ys(y0),
      St = Ho[(f + 5) % Ho.length];
    (as(
      Tt,
      -$0,
      $0,
      { cut: !0 },
      Oa(Tt.length, 0.07, h),
      () => ({
        M: q0,
        uv: (Gt, Rt) => [
          St[0] + (0.15 + (0.7 * (Gt + $0 + 0.1)) / (2 * $0 + 0.2)) * (St[2] - St[0]),
          St[1] + (0.12 + 0.76 * Rt) * (St[3] - St[1]),
        ],
      }),
      lt,
      j0,
    ),
      F0(d, q0.geo(), G0, nr(e), { sheet: 'stone' }),
      F0(d, lt.geo(), G0, (Gt, Rt, zn, Yt, Ze, Xc, na) => {
        (na.copy(B0(E0.stoneLight)), c && Ze > 0.5 && na.copy(B0(E0.snow)));
      }),
      F0(d, Io(j0.geo(), fc(c, f + 3)), G0, null, { weld: !0 }),
      (d.slab = i0));
  }
  if (l) {
    const B = m ? 10 : p ? 7 : 3,
      G = rt(),
      U = Math.min(L - 0.05, k + M * 0.72),
      i0 = h() * Ot,
      r0 = u ? 1.5 : 1;
    for (let p0 = 0; p0 < B; p0++) {
      const y0 = (p0 + 0.5) / B,
        S0 = x + 0.06 + (U - x - 0.06) * Math.pow(y0, 0.85),
        $0 = n0 + 0.32 * Math.sin(S0 * 3.1 + i0) + (p0 % 2 ? 0.16 : -0.16) * (1 - y0 * 0.5),
        G0 = Math.round(($0 - Math.PI / 4) / (Math.PI / 4)),
        q0 = Math.PI / 4 + G0 * (Math.PI / 4),
        lt = (S0 < k ? 0.56 : $(S0) * w) / Math.cos($0 - q0),
        j0 = [Math.sin(q0), 0.25, Math.cos(q0)],
        Tt = Math.hypot(...j0),
        St = [Math.sin($0) * lt, S0, Math.cos($0) * lt],
        Gt = (p0 % 2 ? 0.7 : -0.7) * (0.6 + h() * 0.4),
        Rt = Math.cos(q0),
        zn = -Math.sin(q0);
      Xe(
        G,
        St,
        j0.map((Yt) => Yt / Tt),
        [Rt * Gt, 1, zn * Gt],
        (0.17 + h() * 0.05) * r0,
        (0.12 + h() * 0.04) * r0,
      );
    }
    F0(d, Io(G.geo(), Ee(E0.ivy)), null, null, { noShade: !0, k: 0.95 });
    for (let p0 = 0; p0 < (m ? 2 : p ? 1 : 0); p0++) {
      const y0 = (Math.floor(h() * 4) + p0 * 2) * (Math.PI / 2) + (h() - 0.5) * 0.3,
        S0 = 0.52;
      Dr(d, Math.sin(y0) * S0, Math.cos(y0) * S0, 0.8 + h() * 0.2, e, h);
    }
  } else if (r && !u) {
    const B = rt(),
      G = m ? 8 : 4;
    for (let U = 0; U < G; U++) {
      const i0 = Math.PI / 4 + Math.floor(h() * 4) * (Math.PI / 2) + (h() - 0.5) * 0.3,
        r0 = U % 2 === 0,
        p0 = r0 ? 0.58 + h() * 0.05 : 0.56 + h() * 0.1,
        y0 = r0 && p0 < 0.64 ? x + 0.012 : 0.012,
        S0 = h() * Ot;
      Xe(
        B,
        [Math.sin(i0) * p0, y0, Math.cos(i0) * p0],
        [0, 1, 0],
        [Math.cos(S0), 0, Math.sin(S0)],
        0.13,
        0.09,
      );
    }
    F0(d, Io(B.geo(), Ee(E0.leaf)), null, null, { noShade: !0 });
  }
  if (m) {
    const B = (d.slab ?? 0) + ((h() < 0.5 ? 1 : -1) * Math.PI) / 2 + (h() - 0.5) * 0.3,
      G = 0.6;
    Hs(d, Math.sin(B) * G, Math.cos(B) * G, 0.1 + h() * 0.02, 0.1 + h() * 0.05, e, h);
  }
  return d.out;
}
function er(t, o, s, a, i, n = {}) {
  const e = rt(),
    c = i / 2,
    r = -i / 2,
    l = Math.PI / t,
    f = l * 0.56,
    h = l * (n.lo ? 0.3 : 0.34),
    d = (m, M, b) => [m * Math.cos(M), m * Math.sin(M), b],
    u = [0, 0, 0];
  for (let m = 0; m < t; m++) {
    const M = (m / t) * Ot,
      b = ((m + 1) / t) * Ot,
      x = [
        [o, M - f],
        [s, M - h],
        [s, M + h],
        [o, M + f],
        [o, b - f],
      ],
      g = x.map(([k, w]) => d(k, w, c)),
      y = x.map(([k, w]) => d(k, w, r));
    (e.triD(g[0], g[1], g[2], [0, 0, 1]),
      e.triD(g[0], g[2], g[3], [0, 0, 1]),
      n.back && (e.triD(y[0], y[1], y[2], [0, 0, -1]), e.triD(y[0], y[2], y[3], [0, 0, -1])));
    for (let k = 0; k < 4; k++) e.quad(g[k], g[k + 1], y[k + 1], y[k], u);
    if (a > 0) {
      const k = d(a, M - f, c),
        w = d(a, M + f, c),
        S = d(a, b - f, c);
      (e.quadD(k, g[0], g[3], w, [0, 0, 1]), e.quadD(w, g[3], g[4], S, [0, 0, 1]));
      const A = d(a, M - f, r),
        D = d(a, M + f, r),
        I = d(a, b - f, r);
      (e.quad(k, w, D, A, [k[0] * 3, k[1] * 3, 0]),
        e.quad(w, S, I, D, [w[0] * 3, w[1] * 3, 0]),
        n.back && (e.quadD(A, y[0], y[3], D, [0, 0, -1]), e.quadD(D, y[3], y[4], I, [0, 0, -1])));
    } else {
      const k = [0, 0, c + 0.01];
      (e.triD(k, g[0], g[3], [0, 0, 1]), e.triD(k, g[3], g[4], [0, 0, 1]));
    }
  }
  const p = e.geo();
  if (n.hub) {
    const m = Le(
      [
        [n.hub, 0],
        [n.hub, 0.05],
        [n.hub * 0.4, 0.09],
      ],
      6,
      { flat: !0 },
    ).applyMatrix4(new O0().makeRotationX(Math.PI / 2).premultiply(new O0().makeTranslation(0, 0, c - 0.01)));
    return d5([p, m]);
  }
  return p;
}
function d5(t) {
  const o = new Dt();
  for (const s of ['position', 'uv']) {
    const a = s === 'uv' ? 2 : 3,
      i = t.map((c) =>
        c.attributes[s] ? c.attributes[s].array : new Float32Array(c.attributes.position.count * a),
      ),
      n = new Float32Array(i.reduce((c, r) => c + r.length, 0));
    let e = 0;
    for (const c of i) (n.set(c, e), (e += c.length));
    o.setAttribute(s, new At(n, a));
  }
  return (o.computeVertexNormals(), o);
}
function sr(t, o, s) {
  return Si(t, (a, i, n, e, c, r, l) => {
    const f = Math.hypot(a, i),
      h = Math.atan2(i, a),
      d = f > s - 0.01 && Math.abs(e * a + c * i) > 0.7 * f,
      u = Jo(Math.floor(h * 2.2), 3.1) > 0.62 ? 0.5 : 0.08;
    qe(d ? 0.9 : f > o - 0.01 ? 0.35 : 0.22, f < o - 0.01 ? u + 0.1 : u, 0, l);
  });
}
const Wa = (t, o, s, a, i, n, e) => {
  i > 0.55 ? e.lerp(B0(E0.verdLight), 0.3) : i < -0.4 && e.multiplyScalar(0.7);
};
function p5(t, o, s, a, i, n = 0) {
  const e = vr(i),
    c = e === 3,
    r = e === 2,
    l = e < 2,
    f = Ar(n),
    h = tt(3373 + f * 6007 + e * 211),
    d = Tr(t, o, s, Math.atan2(-Math.cos(a), -Math.sin(a))),
    u = d.low,
    p = d.mid,
    m = d.high;
  d.shade = (y, k) => (k < -0.6 ? 0.66 : 1) * (0.84 + 0.16 * un(0, 0.45, y));
  const M = f % 2 ? 1 : -1,
    b = d.seen(0, 1, 0) ? 1 : -1,
    x = M > 0 ? b : -b,
    g = (y, k, w, S, A) => an(y * M, k, w, 0, M > 0 ? S : Math.PI - S, A);
  if (r) {
    const y = u
        ? [
            [0, -0.24],
            [0, 0.24],
            [0.46, 0.24],
            [0.46, -0.24],
          ]
        : Tl(0.48, 0.46, 0.06),
      k = y.length,
      w = f5(y),
      S = 0.46,
      A = [
        { L: 1.5, cx: -0.85, cz: 0.02, yaw: 0.04, tilt: 0, ends: ['cut', 'splinter'], gear: !0, band: -0.12 },
        { L: 0.9, cx: 0.42, cz: -0.08, yaw: 0.2, tilt: -0.12, y: 0.06, ends: ['splinter', 'cut'] },
      ];
    for (const [I, z] of A.entries()) {
      const P = rt(),
        v = rt(),
        T = -z.L / 2,
        C = z.L / 2,
        L = z.ends.map((_) => (_ === 'cut' ? { cut: !0 } : Oa(k, u ? 0.16 : 0.3, h, !0))),
        $ = h();
      as(
        y,
        T,
        C,
        L[0],
        L[1],
        (_) => ({ M: P, uv: (V, R) => [(w[_] + R * (w[_ + 1] - w[_])) / n5 + I * 0.37, $ + (V - T) / o5] }),
        null,
        v,
      );
      const X = g(z.cx, z.y || 0, z.cz, z.yaw, z.tilt);
      if (
        (F0(
          d,
          P.geo(),
          X,
          (_, V, R, F, W, H, n0) => {
            (n0.copy(B0(E0.lac)), W > 0.6 && n0.lerp(B0(E0.lacFade), 0.25));
          },
          { sheet: 'door' },
        ),
        F0(d, Io(v.geo(), h5(f + I)), X, null, { weld: !0 }),
        !u)
      ) {
        const _ = z.ends[0] === 'splinter' ? -1 : 1,
          V = _ > 0 ? C : T;
        for (let R = 0; R < 2; R++) {
          const F = 0.1 + h() * 0.28,
            W = (h() - 0.5) * 0.32,
            H = 0.22 + h() * 0.16;
          F0(
            d,
            Ir(0.035, H, 3),
            Cr(V + _ * 0.05, F, W, _, (h() - 0.5) * 0.4, (h() - 0.5) * 0.4),
            (n0, c0, o0, e0, s0, d0, b0) => b0.copy(B0(E0.woodPale)).lerp(B0(E0.wood), 0.4),
            { flat: !0 },
          );
        }
      }
      const E = S / 2,
        N = z.ends[0] === 'cut' ? -1 : 1,
        q = N > 0 ? C : T,
        O = (_, V, R, F) => {
          const W = y.map(([n0, c0]) => [E + (n0 - E) * R, c0 * R]),
            H = rt();
          (as(W, _, V, { cut: !0, skip: F !== -1 }, { cut: !0, skip: F !== 1 }, () => ({ M: H }), H, null),
            F0(d, H.geo(), X, (n0, c0, o0, e0, s0, d0, b0) =>
              qe(s0 > 0.5 ? 0.55 : 0.3, s0 > 0.5 ? 0.85 : 0.35 + 0.3 * Jo(n0 * 3, o0 * 3), s0, b0),
            ));
        };
      if (
        (O(N > 0 ? q - 0.2 : q - 0.015, N > 0 ? q + 0.015 : q + 0.2, 1.1, N),
        z.band !== void 0 && !u && O(z.band - 0.05, z.band + 0.05, 1.07, 0),
        z.gear && !u)
      ) {
        const _ = T + 0.62,
          V = 0.3,
          R = x * (0.24 + 0.1);
        F0(d, Ai(4), X.clone().multiply(Ti([_, V, x * 0.2], [_, V, x * 0.42], 0.035)), E0.iron);
        const F = er(6, 0.22, 0.29, 0, 0.07, { lo: !0 });
        (sr(F, 0.22, 0.29),
          F0(d, F, X.clone().multiply(an(_, V, R, 0, x > 0 ? 0.08 : Math.PI + 0.08, 0.2)), null, {
            post: Wa,
          }));
      }
      if (c) {
        const _ = rt();
        (Gs(_, T + 0.1, C - 0.1, -0.2, 0.2, S, 0.06, u), F0(d, _.geo(), X, ms, { noShade: !0 }));
      }
      if (!u) {
        const _ = rt();
        for (let V = 0; V < 2; V++) {
          const R = h() * Ot;
          Xe(
            _,
            [T + 0.2 + h() * (z.L - 0.4), S + 0.002, (h() - 0.5) * 0.36],
            [0, 1, 0],
            [Math.cos(R), 0, Math.sin(R)],
            0.14,
            0.1,
          );
        }
        F0(d, Io(_.geo(), Ee(E0.leaf)), X, null, { noShade: !0 });
      }
    }
    if (!u) {
      const I = [
          [-0.28, 0.15],
          [0.28, 0.15],
          [0.28, 0.07],
          [0.22, 0],
          [-0.22, 0],
          [-0.28, 0.07],
        ],
        z = rt(),
        P = 0.11,
        v = [0, 0.075, 0],
        T = I.map(([$, X]) => [$, X, P / 2]),
        C = I.map(([$, X]) => [$, X, -P / 2]);
      for (let $ = 0; $ < 6; $++) {
        const X = ($ + 1) % 6;
        z.quad(T[$], T[X], C[X], C[$], v);
      }
      for (let $ = 1; $ < 5; $++)
        (z.triD(T[0], T[$], T[$ + 1], [0, 0, 1]), z.triD(C[0], C[$], C[$ + 1], [0, 0, -1]));
      const L = an(M * 1.27, P / 2, b * 0.12, -Math.PI / 2, -0.3 * M, 0).multiply(an(0, -0.075, 0));
      (F0(d, z.geo(), L, ($, X, E, N, q, O, _) => {
        (_.copy(B0(E0.lac)).lerp(B0(E0.woodDeep), 0.35), q > 0.6 && _.lerp(B0(E0.lacFade), 0.3));
      }),
        F0(d, Pi, an(M * 1.28, 0.08, -b * 0.12, 0.25, 0.5, 0, 0.22, 0.16, 0.2), ($, X, E, N, q, O, _) => {
          _.copy(B0(E0.wood)).lerp(B0(E0.woodDeep), 0.3);
        }));
    }
    const D = rt();
    for (let I = 0; I < (m ? 4 : p ? 2 : 0); I++) {
      const z = h() * Ot;
      Xe(
        D,
        [M * (-1.3 + h() * 2.6), 0.012, (h() - 0.5) * 0.8],
        [0, 1, 0],
        [Math.cos(z), 0, Math.sin(z)],
        0.14,
        0.1,
      );
    }
    (F0(d, Io(D.geo(), Ee(E0.leaf)), null, null, { noShade: !0 }),
      u || Hs(d, M * -0.02, -b * 0.34, 0.12, 0.11, e, h));
  } else {
    const y = (f >> 1) % 2 === 1,
      k = y
        ? Ys(u ? 0.3 : 0.29)
        : u
          ? [
              [0, -0.25],
              [0, 0.25],
              [0.48, 0.25],
              [0.48, -0.25],
            ]
          : Tl(0.5, 0.48, 0.05),
      S =
        y && u
          ? Array.from({ length: 4 }, (P, v) => {
              const T = Math.PI / 4 + (v * Math.PI) / 2,
                C = 0.3;
              return [C * Math.SQRT1_2 - C * Math.cos(T), C * Math.sin(T)];
            })
          : k,
      A = S.length,
      D = Math.max(...S.map((P) => P[0])),
      I = [
        { L: 1.45, cx: -0.86, cz: 0.02, yaw: 0.05, tilt: 0, ends: ['cut', 'break'], carve: !0 },
        { L: 0.92, cx: 0.44, cz: -0.06, yaw: 0.22, tilt: 0.09, y: 0.03, ends: ['break', 'cut'] },
      ];
    for (const [P, v] of I.entries()) {
      const T = rt(),
        C = rt(),
        L = rt(),
        $ = -v.L / 2,
        X = v.L / 2,
        E = v.ends.map((_) => (_ === 'cut' ? { cut: !0 } : Oa(A, u ? 0.08 : 0.13, h))),
        N = $ - 0.2,
        q = X + 0.2;
      as(
        S,
        $,
        X,
        E[0],
        E[1],
        (_) => {
          const V = Ho[(f + P * 3 + _ * 5) % Ho.length];
          return {
            M: T,
            uv: (R, F) => [
              V[0] + (0.08 + (0.84 * (R - N)) / (q - N)) * (V[2] - V[0]),
              V[1] + (0.12 + 0.76 * F) * (V[3] - V[1]),
            ],
          };
        },
        C,
        L,
      );
      const O = g(v.cx, v.y || 0, v.cz, v.yaw, v.tilt);
      if (
        (F0(d, T.geo(), O, nr(e), { sheet: 'stone' }),
        F0(d, C.geo(), O, (_, V, R, F, W, H, n0) => n0.copy(B0(E0.stoneDark))),
        F0(d, Io(L.geo(), fc(c, f + P)), O, null, { weld: !0 }),
        v.carve && !u)
      ) {
        const _ = $ + 0.24,
          V = 0.15,
          R = 1.07,
          F = S.reduce((n0, c0) => n0 + c0[0], 0) / A,
          W = S.map(([n0, c0]) => [F + (n0 - F) * R, c0 * R]),
          H = rt();
        if (
          (as(W, _ - V / 2, _ + V / 2, { cut: !0 }, { cut: !0 }, () => ({ M: H }), H, null),
          F0(d, H.geo(), O, (n0, c0, o0, e0, s0, d0, b0) => {
            (b0.copy(B0(E0.stoneLight)), c && s0 > 0.6 && b0.copy(B0(E0.snow)));
          }),
          !y && m && !c)
        ) {
          const n0 = rt(),
            c0 = D + 0.004,
            o0 = _ + 0.14,
            e0 = X - 0.2;
          (n0.quadD([o0, c0, -0.19], [e0, c0, -0.19], [e0, c0, 0.19], [o0, c0, 0.19], [0, 1, 0]),
            F0(d, n0.geo(), O, E0.stoneLight, { k: 1.02 }));
          const s0 = rt(),
            d0 = (o0 + e0) / 2,
            b0 = c0 + 0.002,
            B = (e0 - o0) / 2 - 0.06,
            G = 0.13;
          (pe(
            s0,
            [
              [d0 - B, b0, -G],
              [d0 + B, b0, -G],
              [d0 + B, b0, G],
              [d0 - B, b0, G],
              [d0 - B, b0, -G - 0.022],
            ],
            [0, 1, 0],
            0.04,
          ),
            pe(
              s0,
              [
                [d0 - 0.2, b0, 0],
                [d0, b0, -0.085],
                [d0 + 0.2, b0, 0],
                [d0, b0, 0.085],
                [d0 - 0.2 - 0.02, b0, -0.01],
              ],
              [0, 1, 0],
              0.04,
            ),
            F0(d, s0.geo(), O, E0.groove, { noShade: !0 }));
        }
      }
      if (c) {
        const _ = rt(),
          V = y ? 0.11 : 0.22;
        (Gs(_, $ + 0.08, X - 0.12, -V, V, D, 0.06, u), F0(d, _.geo(), O, ms, { noShade: !0 }));
      }
      if (l && m && P === 0) {
        const _ = rt(),
          V = 9;
        for (let R = 0; R < V; R++) {
          const F = R / (V - 1),
            W = $ + 0.25 + F * (v.L * 0.55),
            H = R > 3,
            n0 = H ? D : 0.08 + F * 0.6 * D * 1.6,
            c0 = H ? [W, D, x * (0.16 - (R - 4) * 0.03)] : [W, Math.min(n0, D - 0.06), x * (y ? 0.29 : 0.25)],
            o0 = H ? [0, 1, 0] : [0, 0.3, x * 0.95];
          Xe(_, c0, o0, [1, H ? 0 : 0.6, R % 2 ? 0.6 : -0.6], 0.17, 0.12);
        }
        F0(d, Io(_.geo(), Ee(E0.ivy)), O, null, { noShade: !0, k: 0.95 });
      }
    }
    {
      const P = u ? 0.27 : 0.28,
        v = 0.36,
        T = Ys(P),
        C = rt(),
        L = rt(),
        $ = rt(),
        X = u ? { cut: !0 } : { ...Oa(8, 0.06, h), c: 0 };
      as(
        u
          ? Array.from({ length: 6 }, (N, q) => {
              const O = (q * Ot) / 6 + Math.PI / 6;
              return [P * Math.cos(Math.PI / 6) - P * Math.cos(O), P * Math.sin(O)];
            })
          : T,
        -v / 2,
        v / 2,
        { cut: !0 },
        X,
        (N) => {
          const q = Ho[(f + 2 + N * 3) % Ho.length];
          return {
            M: C,
            uv: (O, _) => [
              q[0] + (0.15 + (0.7 * (O + v / 2 + 0.1)) / (v + 0.2)) * (q[2] - q[0]),
              q[1] + (0.1 + 0.8 * _) * (q[3] - q[1]),
            ],
          };
        },
        L,
        $,
      );
      const E = an(M * 1.3, 0, 0.14, 0, Math.PI / 2 + 0.35 * M, 0);
      if (
        (F0(d, C.geo(), E, nr(e), { sheet: 'stone' }),
        F0(d, L.geo(), E, (N, q, O, _, V, R, F) => {
          (F.copy(B0(E0.stoneLight)), c && V > 0.5 && F.copy(B0(E0.snow)));
        }),
        F0(d, Io($.geo(), fc(c, f + 7)), E, null, { weld: !0 }),
        c)
      ) {
        const N = rt();
        (Gs(N, -v / 2 + 0.03, v / 2 - 0.05, -0.1, 0.1, 2 * P * Math.cos(Bo), 0.05, u),
          F0(d, N.geo(), E, ms, { noShade: !0 }));
      }
      if (!u && !c) {
        const N = new co(-1, 0, 0).transformDirection(E);
        if (d.dot(N.x, N.z) > -0.1) {
          const q = rt(),
            O = P * Math.cos(Bo),
            _ = -v / 2 - 0.004;
          (pe(
            q,
            [
              [_, O + 0.15, 0],
              [_, O, 0.12],
              [_, O - 0.15, 0],
              [_, O, -0.12],
              [_, O + 0.165, 0.012],
            ],
            [-1, 0, 0],
            0.04,
          ),
            F0(d, q.geo(), E, E0.groove, { noShade: !0 }));
        }
      }
    }
    const z = m ? 4 : p ? 2 : 1;
    for (let P = 0; P < z; P++) {
      const v = M * (P < 2 ? -0.1 + (h() - 0.5) * 0.2 : 0.85 + h() * 0.25),
        T = (P % 2 ? 1 : -1) * (0.3 + h() * 0.06);
      Hs(d, v, T, 0.1 + h() * 0.04, 0.1 + h() * 0.08, e, h);
    }
    if (l)
      for (let P = 0; P < (m ? 4 : p ? 2 : 0); P++) {
        const v = M * [-1.42, -0.05, 0.95, 1.4][P] + (h() - 0.5) * 0.08,
          T = b * [0.14, 0.3, 0.3, 0.08][P];
        Dr(d, v, T, 0.9 + h() * 0.4, e, h);
      }
  }
  return d.out;
}
function m5(t, o, s, a, i, n = 0) {
  const e = vr(i),
    c = e === 3,
    r = e === 2,
    l = e < 2,
    f = Ar(n),
    h = tt(9029 + f * 4421 + e * 97);
  let d = a - 0.6;
  Math.cos(d) * ue[0] + Math.sin(d) * ue[1] < 0 && (d += Math.PI);
  const u = Math.atan2(ue[1], ue[0]),
    p = or(d - u),
    m = 0.95;
  Math.abs(p) > m && (d = u + Math.sign(p) * m);
  const M = [Math.cos(d), Math.sin(d)],
    b = Tr(t, o, s, Math.atan2(M[0], M[1])),
    x = b.low,
    g = b.mid,
    y = b.high;
  b.shade = (S, A) => (A < -0.6 ? 0.66 : 1) * (0.82 + 0.18 * un(0, 0.6, S));
  const k = 0.25,
    w = f % 2 ? 1 : -1;
  if (r) {
    const S = y ? 12 : g ? 11 : 7,
      A = 0.95,
      D = 0.83,
      I = x ? 0 : 0.71,
      z = 0.15,
      v = new O0()
        .makeTranslation(0, 0.24, 0)
        .multiply(new O0().makeRotationX(-k))
        .multiply(new O0().makeRotationZ(h() * Ot)),
      T = er(S, D, A, I, z, { lo: x });
    if ((sr(T, D, A), F0(b, T, v, null, { post: Wa }), x))
      F0(
        b,
        Le(
          [
            [0.2, 0],
            [0.2, z / 2 + 0.08],
            [0, z / 2 + 0.1],
          ],
          5,
          { flat: !0 },
        ),
        v.clone().multiply(new O0().makeRotationX(Math.PI / 2)),
        E0.bronzeDark,
      );
    else {
      const L = rt();
      for (let E = 0; E < 5; E++) {
        const N = (E / 5) * Ot + 0.3,
          q = Math.cos(N),
          O = Math.sin(N),
          _ = -O,
          V = q,
          R = 0.065,
          F = z / 2 - 0.015,
          W = -z / 2 + 0.02,
          H = 0.16,
          n0 = I + 0.01,
          c0 = (s0, d0, b0) => [q * s0 + _ * d0, O * s0 + V * d0, b0],
          o0 = [c0(H, -R * 1.3, F), c0(H, R * 1.3, F), c0(n0, R, F), c0(n0, -R, F)],
          e0 = [c0(H, -R * 1.3, W), c0(H, R * 1.3, W), c0(n0, R, W), c0(n0, -R, W)];
        (L.quadD(o0[0], o0[1], o0[2], o0[3], [0, 0, 1]),
          L.quad(o0[0], o0[3], e0[3], e0[0], [q * 0.4, O * 0.4, 0]),
          L.quad(o0[1], o0[2], e0[2], e0[1], [q * 0.4, O * 0.4, 0]));
      }
      const $ = Si(L.geo(), (E, N, q, O, _, V, R) =>
        qe(0.15, 0.25 + 0.5 * Jo(Math.floor(Math.atan2(N, E) * 1.6), 2), 0, R),
      );
      F0(b, $, v, null, { post: Wa });
      const X = Le(
        [
          [0.21, -z / 2],
          [0.21, z / 2 + 0.05],
          [0.09, z / 2 + 0.09],
          [0.09, z / 2 + 0.2],
        ],
        6,
        { flat: !0 },
      );
      F0(b, X, v.clone().multiply(new O0().makeRotationX(Math.PI / 2)), (E, N, q, O, _, V, R) =>
        qe(0.35, _ > 0.4 ? 0.8 : 0.3, _, R),
      );
    }
    {
      const C = x
        ? Le(
            [
              [0.33, -0.05],
              [0.33, 0.05],
              [0, 0.06],
            ],
            6,
            { flat: !0 },
          ).applyMatrix4(new O0().makeRotationX(Math.PI / 2))
        : er(7, 0.27, 0.35, 0, 0.1, { hub: y ? 0.09 : 0, back: !1, lo: g });
      sr(C, 0.27, 0.35);
      const L = new O0()
        .makeTranslation(w * 0.42, 0.17, 0.42)
        .multiply(new O0().makeRotationX(-1.05))
        .multiply(new O0().makeRotationZ(h()));
      F0(b, C, L, null, { post: Wa });
    }
    {
      const C = rt(),
        L = [];
      for (let X = 0; X < 8; X++) {
        const E = (X / 8) * Ot;
        L.push([Math.cos(E) * 0.9, -0.02, Math.sin(E) * 0.24 + 0.02]);
      }
      const $ = [
        [-0.6, 0.09, 0.05],
        [0, 0.11, 0.06],
        [0.6, 0.09, 0.05],
      ];
      for (let X = 0; X < 8; X++) {
        const E = (X + 1) % 8,
          N = $[Math.min(2, Math.floor(((Math.cos(((X + 0.5) / 8) * Ot) + 1) / 2) * 3))];
        C.tri(N, L[X], L[E], [N[0], -0.5, N[2]]);
      }
      if (
        (F0(
          b,
          Io(C.geo(), (X, E, N, q, O, _, V) => V.copy(B0(E0.earth)).multiplyScalar(0.9 + 0.2 * Jo(X, N))),
          null,
          null,
        ),
        !x)
      ) {
        const X = rt();
        for (let E = 0; E < (y ? 7 : 4); E++) {
          const N = h() * Ot,
            q = (h() - 0.5) * 1.4,
            O = 0.2 + h() * 0.4;
          Xe(
            X,
            [q, 0.012 + (Math.abs(q) < 0.9 && O < 0.3 ? 0.08 : 0), O],
            [0, 1, 0],
            [Math.cos(N), 0, Math.sin(N)],
            0.14,
            0.1,
          );
        }
        F0(b, Io(X.geo(), Ee(E0.leaf)), null, null, { noShade: !0 });
      }
    }
  } else {
    const I = x ? 0 : 0.035,
      z = 0.24 / 2,
      P = 0.84 * Math.cos(k) - 0.03,
      v = new O0().makeTranslation(0, P, 0).multiply(new O0().makeRotationX(-k)),
      T = (f >> 1) % 2 === 1,
      C = y ? 16 : g ? 14 : 10,
      L = Math.floor(C * 0.15 + h() * C * 0.2),
      $ = (o0) => (o0 === L || o0 === L + 1 ? 0.84 * 0.86 : 0.84),
      X = (o0) => Math.PI / 2 + w * 0.3 + (o0 / C) * Ot,
      E = (o0, e0, s0) => [o0 * Math.cos(X(e0)), o0 * Math.sin(X(e0)), s0],
      N = T ? 8 : 4,
      q = T ? 0.15 : 0.17 * Math.SQRT2,
      O = T ? Math.PI / 8 : Math.PI / 4,
      _ = (o0, e0) => {
        const s0 = O + (o0 / N) * Ot;
        return [q * Math.cos(s0), q * Math.sin(s0), e0];
      },
      V = rt(),
      R = rt(),
      F = rt();
    for (let o0 = 0; o0 < C; o0++) {
      const e0 = (o0 + 1) % C;
      (R.quad(E($(o0), o0, z), E($(e0), e0, z), E($(e0), e0, -z), E($(o0), o0, -z), [0, 0, 0]),
        V.quadD(E($(o0), o0, z), E($(e0), e0, z), E(0.66, e0, z), E(0.66, o0, z), [0, 0, 1]),
        I &&
          R.quad(E(0.66, o0, z), E(0.66, e0, z), E(0.66, e0, z - I), E(0.66, o0, z - I), [
            E(0.66, o0, 0)[0] * 3,
            E(0.66, o0, 0)[1] * 3,
            z,
          ]));
    }
    const W = z - I,
      H = 0.66,
      n0 = (o0) => {
        let e0 = 0,
          s0 = 9;
        for (let d0 = 0; d0 < N; d0++) {
          const b0 = Math.abs(or(O + (d0 / N) * Ot - o0));
          b0 < s0 && ((s0 = b0), (e0 = d0));
        }
        return e0;
      };
    for (let o0 = 0; o0 < C; o0++) {
      const e0 = (o0 + 1) % C,
        s0 = (X(o0) + X(o0 + 1)) / 2,
        d0 = n0(s0),
        b0 = n0(X(e0) + (Ot / C) * 0.5);
      (F.triD(E(H, o0, W), E(H, e0, W), _(d0, W), [0, 0, 1]),
        b0 !== d0 && F.triD(E(H, e0, W), _(b0, W), _(d0, W), [0, 0, 1]));
    }
    for (let o0 = 0; o0 < N; o0++) {
      const e0 = _(o0, W),
        s0 = _((o0 + 1) % N, W);
      R.quad(e0, s0, _((o0 + 1) % N, -z), _(o0, -z), [(e0[0] + s0[0]) * 2, (e0[1] + s0[1]) * 2, 0]);
    }
    const c0 = (o0) => (e0, s0, d0, b0, B, G, U) => {
      if ((U.copy(B0(o0)), c && B > 0.55)) {
        U.copy(B0(E0.snow));
        return;
      }
      l && U.lerp(B0(E0.moss[e]), (e ? 0.45 : 0.3) * (1 - un(0.05, 0.55, s0)) + (B > 0.6 ? 0.25 : 0));
    };
    if (
      (F0(b, V.geo(), v, c0(E0.stoneLight)),
      F0(b, R.geo(), v, c0(E0.stone), { k: 0.92 }),
      F0(b, F.geo(), v, c0(E0.stone)),
      !x)
    ) {
      const o0 = rt(),
        e0 = z + 0.002,
        s0 = (0.84 + 0.66) / 2;
      if (!T && y)
        for (let G = 0; G < 8; G++) {
          const U = (G / 8) * Ot + Math.PI / 8,
            i0 = [Math.cos(U) * s0, Math.sin(U) * s0, z];
          F0(
            b,
            Ir(0.075, 0.035, 4),
            v
              .clone()
              .multiply(Cr(i0[0], i0[1], i0[2], 0, 0, 1, [1, 1, 0.62], 0))
              .multiply(new O0().makeRotationY(Math.PI / 4)),
            E0.stoneLight,
            { flat: !0 },
          );
        }
      else if (T)
        for (let G = 0; G < 6; G++)
          for (let U = 0; U < (y ? 3 : 2); U++) {
            const i0 = (G / 6) * Ot + 0.15,
              r0 = (U - 1) * 0.09,
              p0 = Math.cos(i0),
              y0 = Math.sin(i0),
              S0 = -y0,
              $0 = p0;
            pe(
              o0,
              [
                [p0 * 0.22 + S0 * r0, y0 * 0.22 + $0 * r0, W + 0.002],
                [p0 * 0.62 + S0 * (r0 + 0.08), y0 * 0.62 + $0 * (r0 + 0.08), W + 0.002],
              ],
              [0, 0, 1],
              0.035,
            );
          }
      else {
        const G = [];
        for (let U = 0; U <= 12; U++) {
          const i0 = (U / 12) * Ot;
          G.push([Math.cos(i0) * s0, Math.sin(i0) * s0, e0]);
        }
        pe(o0, G, [0, 0, 1], 0.03);
      }
      F0(b, o0.geo(), v, E0.groove, { noShade: !0 });
      const d0 = rt(),
        b0 = X(L + 1),
        B = (T ? [0.84 * 0.86, 0.76, 0.68] : [0.84 * 0.86, 0.72, 0.56, 0.42, 0.3]).map((G, U) => {
          const i0 = b0 + U * 0.045 + (U === 2 ? 0.04 : 0);
          return [Math.cos(i0) * G, Math.sin(i0) * G, (G > 0.66 ? z : W) + 0.003];
        });
      (pe(d0, B, [0, 0, 1], 0.04), F0(b, d0.geo(), v, E0.crack, { noShade: !0 }));
    }
    {
      const o0 = an(w * 0.5, 0.25, -0.34, 0, 0.25 * w, 0);
      if (
        (F0(
          b,
          zi(0.6, 0.5, 0.42, f + 3),
          o0,
          (e0, s0, d0, b0, B, G, U) => {
            (U.copy(B0(E0.stoneDark)),
              l && U.lerp(B0(E0.moss[e]), (B > 0.5 ? 0.35 : 0.15) + 0.2 * (1 - un(0, 0.2, s0))));
          },
          { sheet: 'stone' },
        ),
        c)
      ) {
        const e0 = rt();
        (Gs(e0, -0.28, 0.28, -0.19, 0.19, 0.25, 0.06, x), F0(b, e0.geo(), o0, ms, { noShade: !0 }));
      }
    }
    if (c) {
      const o0 = rt(),
        e0 = [];
      for (let s0 = 0; s0 <= C; s0++) {
        const d0 = X(s0);
        Math.sin(d0) > 0.45 && e0.push(s0);
      }
      for (let s0 = 0; s0 < e0.length - 1; s0++) {
        const d0 = e0[s0],
          b0 = e0[s0 + 1];
        if (b0 !== d0 + 1) continue;
        const B = (G, U, i0) => {
          const r0 = $(G % C) + i0;
          return [r0 * Math.cos(X(G)), r0 * Math.sin(X(G)), U];
        };
        (o0.quad(B(d0, z + 0.02, 0), B(b0, z + 0.02, 0), B(b0, 0, 0.07), B(d0, 0, 0.07), [0, 0, 0]),
          o0.quad(B(d0, 0, 0.07), B(b0, 0, 0.07), B(b0, -z - 0.02, 0), B(d0, -z - 0.02, 0), [0, 0, 0]));
      }
      F0(b, o0.geo(), v, ms, { noShade: !0 });
    }
    if (l) {
      const o0 = rt(),
        e0 = y ? 11 : g ? 6 : 3,
        s0 = x ? 1.5 : 1;
      for (let d0 = 0; d0 < e0; d0++) {
        const b0 = d0 / Math.max(1, e0 - 1),
          B = -Math.PI / 2 - w * (0.25 + b0 * 1.25),
          G = 0.84 - 0.1 - 0.05 * Math.sin(d0 * 1.7);
        Xe(
          o0,
          [Math.cos(B) * G, Math.sin(B) * G, z + 0.004],
          [0, 0, 1],
          [-Math.sin(B) * w + (d0 % 2 ? 0.5 : -0.5) * Math.cos(B), Math.cos(B) * w, 0],
          (0.17 + h() * 0.04) * s0,
          (0.12 + h() * 0.03) * s0,
        );
      }
      F0(b, Io(o0.geo(), Ee(E0.ivy)), v, null, { noShade: !0, k: 0.95 });
      for (let d0 = 0; d0 < (y ? 3 : g ? 1 : 0); d0++)
        Dr(b, (d0 - 1) * 0.45 + (h() - 0.5) * 0.1, 0.22 + h() * 0.1, 0.9 + h() * 0.4, e, h);
    }
    (y && Hs(b, -w * 0.62, 0.32, 0.13, 0.12, e, h), x || Hs(b, w * 0.15, 0.42, 0.09, 0.08, e, h));
  }
  return b.out;
}
const dt = Math.PI * 2,
  U0 = (t, o, s) => new Co(t, o, s),
  on = U0(0, 1, 0),
  Pn = (t, o = 0, s = 1) => (t < o ? o : t > s ? s : t),
  Wn = (t, o, s) => t + (o - t) * s;
function Sn(...t) {
  let o = 2166136261;
  for (const s of t)
    ((o = Math.imul(o ^ (Math.round(s * 1e3) | 0), 16777619)),
      (o ^= o >>> 13),
      (o = Math.imul(o, 1540483477)));
  return (o ^ (o >>> 15)) >>> 0;
}
function Ii(t) {
  const o = ((t >> 16) & 255) / 255,
    s = ((t >> 8) & 255) / 255,
    a = (t & 255) / 255,
    i = Math.max(o, s, a),
    n = Math.min(o, s, a),
    e = (i + n) / 2;
  if (i === n) return [0, e];
  const c = i - n;
  return [(i === o ? (s - a) / c + (s < a ? 6 : 0) : i === s ? (a - o) / c + 2 : (o - s) / c + 4) / 6, e];
}
const ar = (t) => Ii(t)[0],
  $r = (t) => Ii(t)[1],
  xo = (t, o) => U0(Math.cos(o) * Math.cos(t), Math.sin(o), Math.cos(o) * Math.sin(t)),
  Il = (t) => Math.atan2(t.z, t.x),
  x5 = (t) => Math.asin(Pn(t.y / (t.length() || 1), -1, 1)),
  Y0 = {
    blossomA: 0,
    blossomB: 1,
    blossomCloud: 2,
    plum: 3,
    leafA: 4,
    leafB: 5,
    leafCluster: 6,
    willow: 7,
    mapleRed: 8,
    mapleGold: 9,
    mapleMix: 10,
    bamboo: 11,
    fir: 12,
    grass: 13,
    meadow: 13.5,
    shrub: 14,
    azalea: 14.5,
    white: 15,
  },
  hc = 0.012,
  Cc = (t, o) => ((t % 4) + hc + o * ((t >= Y0.grass && t < Y0.white ? 0.5 : 1) - 2 * hc)) / 4,
  Lr = (t, o) => 1 - (Math.floor(t / 4) + 1 - (hc + o * (1 - 2 * hc))) / 4,
  Ci = Cc(Y0.white, 0.5),
  Xr = Lr(Y0.white, 0.5);
let D1 = null;
function M5(t) {
  if (!t && D1) return D1;
  const o = new Ui(b5(t));
  return ((o.colorSpace = Qs), (o.anisotropy = 4), t || (D1 = o), o);
}
function b5(t) {
  const a = document.createElement('canvas');
  ((a.width = 1024), (a.height = 1024));
  const i = a.getContext('2d'),
    n = (e, c, r = !1) => {
      (i.save(),
        i.translate((e % 4) * 256, Math.floor(e / 4) * 256),
        i.beginPath(),
        i.rect(4, 4, 248, 248),
        i.clip(),
        c(i, tt(91031 + e * 977)),
        (i.globalCompositeOperation = 'destination-in'),
        i.save(),
        i.translate(128, 128),
        i.scale(r ? 0.62 : 1, 1));
      const l = i.createRadialGradient(0, 0, 96, 0, 0, 126);
      (l.addColorStop(0, 'rgba(0,0,0,1)'),
        l.addColorStop(1, 'rgba(0,0,0,0)'),
        (i.fillStyle = l),
        i.fillRect(-130 / (r ? 0.62 : 1), -130, 260 / (r ? 0.62 : 1), 260),
        i.restore(),
        (i.globalCompositeOperation = 'source-over'),
        i.restore());
    };
  if (
    (n(Y0.blossomA, (e, c) => Cl(e, c, 0)),
    n(Y0.blossomB, (e, c) => Cl(e, c, 1)),
    n(Y0.blossomCloud, (e, c) => y5(e, c)),
    n(Y0.plum, (e, c) => k5(e, c)),
    n(Y0.leafA, (e, c) => Dl(e, c, 0)),
    n(Y0.leafB, (e, c) => Dl(e, c, 1)),
    n(Y0.leafCluster, (e, c) => S5(e, c)),
    n(Y0.willow, (e, c) => P5(e, c), !0),
    n(Y0.mapleRed, (e, c) => $1(e, c, $l, 0)),
    n(Y0.mapleGold, (e, c) => $1(e, c, cr, 1)),
    n(Y0.mapleMix, (e, c) => $1(e, c, [...$l, ...cr], 2)),
    n(Y0.bamboo, (e, c) => v5(e, c)),
    t)
  ) {
    const e = (r, l, f = 0, h = 0, d = 1) => {
      const u = (r % 4) * 256,
        p = Math.floor(r / 4) * 256,
        m = l.naturalWidth / d,
        M = l.naturalHeight / d;
      (i.clearRect(u, p, 256, 256), i.drawImage(l, f * m, h * M, m, M, u + 4, p + 4, 248, 248));
    };
    (e(Y0.blossomA, t.boughs, 0, 0, 2),
      e(Y0.blossomB, t.boughs, 0, 1, 2),
      e(Y0.blossomCloud, t.boughs, 1, 1, 2),
      e(Y0.plum, t.boughs, 1, 0, 2),
      e(Y0.mapleRed, t.maple),
      e(Y0.mapleMix, t.maple),
      e(Y0.fir, t.fir));
    const c = t.undergrowth;
    for (let r = 0; r < 4; r++) {
      const l = c.naturalWidth / 2,
        f = c.naturalHeight / 2;
      i.drawImage(
        c,
        (r % 2) * l,
        Math.floor(r / 2) * f,
        l,
        f,
        256 * (1 + 0.5 * r) + 4,
        256 * 3 + 4,
        256 / 2 - 8,
        248,
      );
    }
  }
  return ((i.fillStyle = '#ffffff'), i.fillRect(3 * 256, 3 * 256, 256, 256), a);
}
function Fn(t, o, s, a, i, n) {
  ((t.lineCap = 'round'), (t.lineJoin = 'round'));
  for (let e = 0; e < o.length - 1; e++) {
    const c = Wn(s, a, e / Math.max(1, o.length - 2));
    ((t.strokeStyle = i),
      (t.lineWidth = c),
      t.beginPath(),
      t.moveTo(o[e][0], o[e][1]),
      t.lineTo(o[e + 1][0], o[e + 1][1]),
      t.stroke(),
      n &&
        ((t.strokeStyle = n),
        (t.lineWidth = c * 0.32),
        t.beginPath(),
        t.moveTo(o[e][0] - c * 0.18, o[e][1] - c * 0.2),
        t.lineTo(o[e + 1][0] - c * 0.18, o[e + 1][1] - c * 0.2),
        t.stroke()));
  }
}
function Zo(t, o, s, a, i, n, e, c = 0.25) {
  const r = [[o, s]];
  for (let l = 0; l < i; l++)
    ((a += e + (t() - 0.5) * c), (o += Math.sin(a) * n), (s -= Math.cos(a) * n), r.push([o, s]));
  return r;
}
const mn = (t, o) => {
    const s = o * (t.length - 1),
      a = Math.min(t.length - 2, Math.floor(s)),
      i = s - a;
    return [Wn(t[a][0], t[a + 1][0], i), Wn(t[a][1], t[a + 1][1], i)];
  },
  tn = (t, o) => {
    const s = o * (t.length - 1),
      a = Math.min(t.length - 2, Math.floor(s));
    return Math.atan2(t[a + 1][0] - t[a][0], -(t[a + 1][1] - t[a][1]));
  };
function Er(t, o, s, a, i, { base: n, tip: e, heart: c, edge: r, stamen: l, notch: f = !0, squash: h = 1 }) {
  (t.save(), t.translate(o, s), t.rotate(i), t.scale(1, h));
  for (let d = 0; d < 5; d++) {
    (t.save(), t.rotate((d / 5) * dt));
    const u = t.createLinearGradient(0, 0, 0, -a);
    (u.addColorStop(0, n),
      u.addColorStop(0.45, e),
      u.addColorStop(1, e),
      (t.fillStyle = u),
      (t.strokeStyle = r),
      (t.lineWidth = Math.max(0.8, a * 0.07)),
      t.beginPath(),
      t.moveTo(0, 0),
      t.bezierCurveTo(-a * 0.55, -a * 0.25, -a * 0.62, -a * 0.85, -a * 0.2, -a * 0.98),
      f
        ? (t.lineTo(0, -a * 0.84), t.lineTo(a * 0.2, -a * 0.98))
        : t.quadraticCurveTo(0, -a * 1.08, a * 0.2, -a * 0.98),
      t.bezierCurveTo(a * 0.62, -a * 0.85, a * 0.55, -a * 0.25, 0, 0),
      t.fill(),
      t.stroke(),
      t.restore());
  }
  ((t.fillStyle = c), t.beginPath(), t.arc(0, 0, a * 0.26, 0, dt), t.fill(), (t.fillStyle = l));
  for (let d = 0; d < 7; d++) {
    const u = (d / 7) * dt + 0.3;
    (t.beginPath(),
      t.arc(Math.cos(u) * a * 0.36, Math.sin(u) * a * 0.36, Math.max(0.9, a * 0.075), 0, dt),
      t.fill());
  }
  t.restore();
}
function Di(t, o, s, a, i, n, e) {
  (t.save(),
    t.translate(o, s),
    t.rotate(i),
    (t.fillStyle = n),
    t.beginPath(),
    t.ellipse(0, -a * 0.3, a * 0.62, a, 0, 0, dt),
    t.fill(),
    (t.fillStyle = e),
    t.beginPath(),
    t.ellipse(0, a * 0.45, a * 0.42, a * 0.38, 0, 0, dt),
    t.fill(),
    t.restore());
}
function Dc(t, o, s, a, i, n, e, c, r, l) {
  (t.save(),
    t.translate(o, s),
    t.rotate(a),
    (t.fillStyle = c),
    t.beginPath(),
    t.moveTo(0, 0),
    t.bezierCurveTo(n * 0.9, -i * 0.25, n * 0.7, -i * 0.8, 0, -i),
    t.lineTo(0, 0),
    t.fill(),
    (t.fillStyle = e),
    t.beginPath(),
    t.moveTo(0, 0),
    t.bezierCurveTo(-n * 0.9, -i * 0.25, -n * 0.7, -i * 0.8, 0, -i),
    t.lineTo(0, 0),
    t.fill(),
    (t.strokeStyle = r),
    (t.lineWidth = 1.1),
    t.beginPath(),
    t.moveTo(0, 0),
    t.bezierCurveTo(n * 0.9, -i * 0.25, n * 0.7, -i * 0.8, 0, -i),
    t.bezierCurveTo(-n * 0.7, -i * 0.8, -n * 0.9, -i * 0.25, 0, 0),
    t.stroke(),
    l &&
      ((t.strokeStyle = l),
      (t.lineWidth = 1),
      t.beginPath(),
      t.moveTo(0, -i * 0.05),
      t.lineTo(0, -i * 0.85),
      t.stroke()),
    t.restore());
}
function w5(t, o, s, a, i, n, e, c, r, l = 5) {
  (t.save(), t.translate(o, s), t.rotate(a));
  const f = l === 7 ? 0.5 : 0.62,
    h = [];
  for (let p = 0; p < l; p++) {
    const m = (p - (l - 1) / 2) * f,
      M = i * (1 - Math.abs(p - (l - 1) / 2) * (l === 7 ? 0.14 : 0.17));
    h.push([m, M]);
  }
  const d = (p, m) => [Math.sin(p) * m, -Math.cos(p) * m],
    u = () => {
      t.beginPath();
      const [p, m] = d(h[0][0] - f * 0.7, i * 0.3);
      t.moveTo(p * 0.4, m * 0.4 + i * 0.12);
      for (let M = 0; M < h.length; M++) {
        const [b, x] = h[M],
          [g, y] = d(b - f * 0.3, x * 0.55),
          [k, w] = d(b, x),
          [S, A] = d(b + f * 0.3, x * 0.55);
        (t.quadraticCurveTo(g, y, k, w), t.quadraticCurveTo(S, A, ...d(b + f * 0.5, x * 0.38)));
      }
      (t.lineTo(0, i * 0.14), t.closePath());
    };
  ((t.fillStyle = n),
    u(),
    t.fill(),
    t.save(),
    u(),
    t.clip(),
    (t.fillStyle = e),
    t.beginPath(),
    t.rect(-i * 1.2, -i * 1.2, i * 1.2, i * 2.4),
    t.fill(),
    t.restore(),
    (t.strokeStyle = c),
    (t.lineWidth = 1.1),
    u(),
    t.stroke(),
    (t.strokeStyle = r),
    (t.lineWidth = 0.9));
  for (const [p, m] of h) (t.beginPath(), t.moveTo(0, 0), t.lineTo(...d(p, m * 0.8)), t.stroke());
  t.restore();
}
const $i = {
    base: '#f4c8d3',
    tip: '#fffbfc',
    heart: '#e08aa0',
    edge: 'rgba(190,110,132,0.4)',
    stamen: '#f8dc7a',
    notch: !0,
  },
  Li = {
    base: '#e6b4b8',
    tip: '#f4e2e2',
    heart: '#c8787e',
    edge: 'rgba(160,90,96,0.4)',
    stamen: '#e8c868',
    notch: !0,
  };
function Cl(t, o, s) {
  const a = Zo(o, 128 + (o() - 0.5) * 20, 252, (o() - 0.5) * 0.3, 6, 36, s ? 0.06 : -0.06, 0.35),
    i = [a];
  for (const [c, r] of [
    [0.3, -1],
    [0.45, 1],
    [0.62, -1],
    [0.75, 1],
  ]) {
    const [l, f] = mn(a, c),
      h = tn(a, c) + r * (0.7 + o() * 0.4);
    i.push(Zo(o, l, f, h, 3, 20 + o() * 10, -r * 0.12, 0.3));
  }
  i.forEach((c, r) => Fn(t, c, r ? 5 : 10, r ? 1.6 : 2.4, '#3d2224', 'rgba(140,90,80,0.55)'));
  const n = [];
  (i.forEach((c, r) => {
    for (let l = r ? 0.25 : 0.32; l <= 1.001; l += r ? 0.24 : 0.11) n.push(mn(c, l));
  }),
    (t.fillStyle = '#ecc0c4'));
  for (const [c, r] of n) (t.beginPath(), t.arc(c + (o() - 0.5) * 6, r + 3, 15 + o() * 7, 0, dt), t.fill());
  const e = [];
  for (const [c, r] of n)
    for (let l = 0; l < 3; l++)
      (l < 2 || o() < 0.4) &&
        e.push([c + (o() - 0.5) * 34, r + (o() - 0.5) * 30, 14 + o() * 8, o() * dt, o() < 0.3]);
  e.sort((c, r) => (c[4] === r[4] ? c[1] - r[1] : c[4] ? -1 : 1));
  for (const [c, r, l, f, h] of e) c < l + 4 || c > 252 - l || r < l + 4 || Er(t, c, r, l, f, h ? Li : $i);
  for (const c of i.slice(1)) {
    const [r, l] = c[c.length - 1];
    Di(t, r, l, 4.5, tn(c, 1), '#e898aa', '#6a3a30');
  }
}
function y5(t, o) {
  (Fn(t, Zo(o, 128, 252, 0, 3, 34, 0.05), 9, 3, '#3d2224'),
    Fn(t, Zo(o, 128, 200, -0.8, 3, 26, 0.2), 5, 1.5, '#3d2224'),
    Fn(t, Zo(o, 128, 190, 0.7, 3, 26, -0.15), 5, 1.5, '#3d2224'),
    (t.fillStyle = '#ecc0c4'));
  for (let a = 0; a < 22; a++) {
    const i = o() * dt,
      n = Math.sqrt(o()) * 72;
    (t.beginPath(),
      t.arc(128 + Math.cos(i) * n, 118 + Math.sin(i) * n * 0.9, 24 + o() * 10, 0, dt),
      t.fill());
  }
  const s = [];
  for (let a = 0; a < 56; a++) {
    const i = o() * dt,
      n = Math.sqrt(o()) * 90;
    s.push([
      128 + Math.cos(i) * n,
      118 + Math.sin(i) * n * 0.9,
      15 + o() * 8,
      o() * dt,
      n > 70 ? o() < 0.25 : o() < 0.4,
    ]);
  }
  s.sort((a, i) => (a[4] === i[4] ? a[1] - i[1] : a[4] ? -1 : 1));
  for (const [a, i, n, e, c] of s) Er(t, a, i, n, e, c ? Li : $i);
}
const g5 = {
  base: '#b4182c',
  tip: '#e8384a',
  heart: '#5e0a16',
  edge: 'rgba(90,10,24,0.55)',
  stamen: '#ffd86a',
  notch: !1,
};
function k5(t, o) {
  const s = Zo(o, 128, 252, (o() - 0.5) * 0.3, 5, 44, 0, 0.9),
    a = [s];
  for (const [n, e] of [
    [0.35, -1],
    [0.55, 1],
    [0.8, -1],
  ]) {
    const [c, r] = mn(s, n);
    a.push(Zo(o, c, r, tn(s, n) + e * (0.6 + o() * 0.5), 3, 22 + o() * 10, 0, 0.8));
  }
  a.forEach((n, e) => {
    (Fn(t, n, e ? 6 : 11, e ? 2 : 3.5, '#2e1c1a', 'rgba(120,80,70,0.5)'),
      (t.strokeStyle = '#f4f7ff'),
      (t.lineCap = 'round'));
    for (let c = 0; c < n.length - 1; c++) {
      const [r, l] = n[c],
        [f, h] = n[c + 1];
      if (Math.abs(f - r) < Math.abs(h - l) * 0.6) continue;
      const d = Wn(e ? 6 : 11, e ? 2 : 3.5, c / (n.length - 1));
      ((t.lineWidth = d * 0.55),
        t.beginPath(),
        t.moveTo(r, l - d * 0.45),
        t.lineTo(f, h - d * 0.45),
        t.stroke());
    }
  });
  const i = [];
  a.forEach((n, e) => {
    for (let c = 0.2; c <= 1.001; c += e ? 0.33 : 0.16) i.push([...mn(n, c), tn(n, c)]);
  });
  for (const [n, e, c] of i)
    o() < 0.62
      ? Er(t, n + (o() - 0.5) * 10, e + (o() - 0.5) * 10, 10 + o() * 4, o() * dt, g5)
      : Di(t, n + (o() - 0.5) * 8, e, 4.5 + o() * 1.5, c + (o() - 0.5), '#9a1626', '#3a1414');
}
const uc = [
  ['#a6d06a', '#6c9c44'],
  ['#94c25c', '#5e8e3c'],
  ['#b8da78', '#7aa84c'],
  ['#88b852', '#507e34'],
];
function Dl(t, o, s) {
  const a = Zo(o, 128 + (o() - 0.5) * 16, 252, (o() - 0.5) * 0.3, 6, 37, s ? 0.07 : -0.07, 0.3),
    i = [a];
  for (const [e, c] of [
    [0.38, -1],
    [0.58, 1],
  ]) {
    const [r, l] = mn(a, e);
    i.push(Zo(o, r, l, tn(a, e) + c * (0.75 + o() * 0.3), 3, 24, -c * 0.1, 0.3));
  }
  const n = [];
  (i.forEach((e, c) => {
    let r = o() < 0.5 ? -1 : 1;
    for (let l = 0.18; l <= 1.001; l += c ? 0.2 : 0.085) {
      const [f, h] = mn(e, l),
        d = tn(e, l);
      (n.push([f, h, d + r * (0.75 + o() * 0.45), 34 + o() * 16, 12 + o() * 6, o() < 0.35]), (r = -r));
    }
    n.push([...e[e.length - 1], tn(e, 1) + (o() - 0.5) * 0.3, 40 + o() * 10, 15, !1]);
  }),
    i.forEach((e, c) => Fn(t, e, c ? 4 : 7, 1.4, '#4b3a22')),
    n.sort((e, c) => (e[5] === c[5] ? 0 : e[5] ? -1 : 1)));
  for (const [e, c, r, l, f, h] of n) {
    const [d, u] = uc[(o() * uc.length) | 0];
    Dc(
      t,
      e,
      c,
      r,
      l,
      f,
      h ? u : d,
      h ? '#3e6a2c' : u,
      'rgba(34,58,22,0.55)',
      h ? null : 'rgba(225,240,190,0.55)',
    );
  }
}
function S5(t, o) {
  t.fillStyle = '#4a7a34';
  for (let a = 0; a < 14; a++) {
    const i = o() * dt,
      n = Math.sqrt(o()) * 66;
    (t.beginPath(), t.arc(128 + Math.cos(i) * n, 124 + Math.sin(i) * n, 22 + o() * 10, 0, dt), t.fill());
  }
  const s = [];
  for (let a = 0; a < 70; a++) {
    const i = o() * dt,
      n = Math.sqrt(o()) * 96;
    s.push([
      128 + Math.cos(i) * n,
      124 + Math.sin(i) * n,
      i + Math.PI / 2 + (o() - 0.5) * 1.2,
      30 + o() * 14,
      11 + o() * 5,
      n,
    ]);
  }
  s.sort((a, i) => i[1] - a[1] - (a[5] - i[5]) * 0.6);
  for (const [a, i, , n, e, c] of s) {
    const r = Math.atan2(a - 128, -(i - 124)) + (o() - 0.5) * 0.9,
      l = ((124 - i) / 96) * 0.5 + 0.5 - c / 300,
      [f, h] = uc[(o() * uc.length) | 0];
    Dc(
      t,
      a - Math.sin(r) * n * 0.4,
      i + Math.cos(r) * n * 0.4,
      r,
      n,
      e,
      l > 0.35 ? f : h,
      l > 0.35 ? h : '#3e6a2c',
      'rgba(34,58,22,0.5)',
      l > 0.5 ? 'rgba(225,240,190,0.5)' : null,
    );
  }
}
function P5(t, o) {
  const s = [];
  for (let i = 0; i < 9; i++) {
    const n = 128 + (i - 4) * 9 + (o() - 0.5) * 6;
    s.push(Zo(o, n, 252, (i - 4) * 0.07 + (o() - 0.5) * 0.08, 8, 30, (o() - 0.5) * 0.05, 0.12));
  }
  for (const i of s) Fn(t, i, 2.4, 1, '#6a6a30');
  const a = [
    ['#c4e07c', '#8cb850'],
    ['#b0d46a', '#7aa844'],
    ['#d4ea92', '#9cc45c'],
    ['#a2c860', '#6c9a3a'],
  ];
  s.forEach((i, n) => {
    let e = 1;
    for (let c = 0.05; c <= 1.001; c += 0.034) {
      const [r, l] = mn(i, c),
        f = tn(i, c),
        [h, d] = a[(n + Math.floor(c * 9)) % a.length];
      (Dc(
        t,
        r,
        l,
        f + e * (0.32 + o() * 0.3),
        15 + o() * 8,
        4.8 + o() * 1.8,
        h,
        d,
        'rgba(60,84,30,0.45)',
        null,
      ),
        (e = -e));
    }
  });
}
const $l = [
    ['#d8382c', '#f45e3e'],
    ['#c42c26', '#e64a34'],
    ['#e8502e', '#ff7c46'],
    ['#b82424', '#da3e30'],
  ],
  cr = [
    ['#f09a2a', '#ffc24a'],
    ['#f8b838', '#ffe068'],
    ['#ec8a26', '#ffac3e'],
    ['#ffd24a', '#fff08c'],
  ];
function $1(t, o, s, a) {
  const i = Zo(o, 128 + (o() - 0.5) * 16, 252, (o() - 0.5) * 0.4, 5, 40, (a - 1) * 0.06, 0.35),
    n = [i];
  for (const [c, r] of [
    [0.4, -1],
    [0.55, 1],
    [0.75, -1],
    [0.85, 1],
  ]) {
    const [l, f] = mn(i, c);
    n.push(Zo(o, l, f, tn(i, c) + r * (0.8 + o() * 0.4), 2, 24 + o() * 8, 0, 0.3));
  }
  n.forEach((c, r) => Fn(t, c, r ? 3.5 : 6.5, 1.3, '#4a2a22'));
  const e = [];
  ((t.fillStyle = s === cr ? '#b0641c' : '#8a1e1c'),
    n.forEach((c, r) => {
      for (let l = r ? 0.5 : 0.45; l <= 1.001; l += 0.25) {
        const [f, h] = mn(c, l);
        (t.beginPath(), t.arc(f, h - 4, 12 + o() * 8, 0, dt), t.fill());
      }
    }),
    n.forEach((c, r) => {
      for (let l = r ? 0.45 : 0.4; l <= 1.001; l += r ? 0.55 : 0.2) {
        const [f, h] = mn(c, l),
          d = tn(c, l);
        for (let u = 0; u < (r ? 2 : 3); u++) {
          const p = d + (u - 1) * 0.9 + (o() - 0.5) * 0.5,
            m = 8 + o() * 10;
          e.push([f + Math.sin(p) * m, h - Math.cos(p) * m, p, 19 + o() * 9, o() < 0.3]);
        }
      }
    }),
    e.sort((c, r) => (c[4] === r[4] ? r[1] - c[1] : c[4] ? -1 : 1)));
  for (const [c, r, l, f, h] of e) {
    if (c < f + 4 || c > 252 - f || r < f + 4) continue;
    const [d, u] = s[(o() * s.length) | 0];
    ((t.strokeStyle = '#6a2a1a'),
      (t.lineWidth = 1.2),
      t.beginPath(),
      t.moveTo(c - Math.sin(l) * f * 0.9, r + Math.cos(l) * f * 0.9),
      t.lineTo(c, r),
      t.stroke(),
      w5(
        t,
        c,
        r,
        l,
        f,
        h ? z5(d, 0.72) : d,
        h ? d : u,
        'rgba(90,20,14,0.5)',
        'rgba(120,30,16,0.45)',
        o() < 0.4 ? 7 : 5,
      ));
  }
}
function z5(t, o) {
  const s = new X0(t);
  return (s.multiplyScalar(o), '#' + s.getHexString());
}
function v5(t, o) {
  const s = Zo(o, 128, 252, (o() - 0.5) * 0.2, 4, 34, 0.04, 0.15);
  Fn(t, s, 4, 1.8, '#6a7a34');
  const a = [
      ['#8cc05a', '#5c923c'],
      ['#7ab04c', '#4e8434'],
      ['#a2cc68', '#6a9e44'],
    ],
    i = (l, f, h, d, u) => {
      for (let p = 0; p < d; p++) {
        const m = h + (p - (d - 1) / 2) * 0.42 + (o() - 0.5) * 0.15,
          [M, b] = a[(o() * a.length) | 0];
        Dc(t, l, f, m, u * (0.8 + o() * 0.3), u * 0.11, M, b, 'rgba(30,60,24,0.55)', 'rgba(220,240,180,0.6)');
      }
    },
    [n, e] = mn(s, 0.55),
    [c, r] = s[s.length - 1];
  (i(n, e, tn(s, 0.55), 4, 92), i(c, r, tn(s, 1), 5, 104));
}
class ye {
  constructor() {
    ((this.P = []),
      (this.N = []),
      (this.C = []),
      (this.U = []),
      (this.F = []),
      (this.I = []),
      (this.cast = []),
      (this.rest = []),
      (this.fine = !1));
  }
  get n() {
    return this.P.length / 3;
  }
  vert(o, s, a, i, n, e) {
    return (
      this.P.push(o.x, o.y, o.z),
      this.N.push(s.x, s.y, s.z),
      this.C.push(a.r, a.g, a.b),
      this.U.push(i, n),
      this.F.push(e),
      this.n - 1
    );
  }
  tube(o, s, a, i) {
    let n = null,
      e = -1;
    const c = new X0();
    for (let r = 0; r < o.length; r++) {
      const l = o[Math.min(o.length - 1, r + 1)]
        .clone()
        .sub(o[Math.max(0, r - 1)])
        .normalize();
      (n
        ? n.addScaledVector(l, -l.dot(n))
        : ((n = on.clone().addScaledVector(l, -l.dot(on))),
          n.lengthSq() < 0.04 && n.set(1, 0, 0).addScaledVector(l, -l.x)),
        n.normalize());
      const f = l.clone().cross(n).normalize();
      n = f.clone().cross(l);
      const h = this.n;
      for (let d = 0; d < a; d++) {
        const u = (d / a) * dt,
          p = n.clone().multiplyScalar(Math.cos(u)).addScaledVector(f, Math.sin(u));
        (i(d, p, r, c), this.vert(o[r].clone().addScaledVector(p, s[r]), p, c, Ci, Xr, 0));
      }
      if (e >= 0)
        for (let d = 0; d < a; d++) {
          const u = (d + 1) % a;
          this.T.push(e + d, e + u, h + u, e + d, h + u, h + d);
        }
      e = h;
    }
  }
  card(
    o,
    s,
    a,
    i,
    n,
    e,
    c,
    {
      curl: r = 0.18,
      arch: l = 0.06,
      droop: f = 0.12,
      rows: h = 2,
      cols: d = 2,
      crown: u = null,
      light: p = null,
      flut: m = 1,
      flip: M = !1,
      up: b = 0.45,
    } = {},
  ) {
    const x = a.clone().cross(s).normalize(),
      g = this.n,
      y = a.clone().normalize(),
      k = new X0(),
      w = new Co(),
      S = new Co();
    for (let D = 0; D <= h; D++)
      for (let I = 0; I <= d; I++) {
        const z = D / h,
          P = d ? I / d : 0.5,
          v = 2 * P - 1;
        if (
          (S.copy(o)
            .addScaledVector(s, z * i)
            .addScaledVector(x, v * n * 0.5)
            .addScaledVector(y, (l * 4 * z * (1 - z) - r * v * v) * i)
            .add(U0(0, -f * i * z * z, 0)),
          w.copy(y),
          u)
        ) {
          const T = S.clone().sub(u.c);
          ((T.y *= u.sy || 1.2), T.lengthSq() > 1e-6 && w.lerp(T.normalize(), u.k).normalize());
        }
        (w.y < 0 && !u && w.negate(),
          (w.y += b),
          w.normalize(),
          k.copy(c).multiplyScalar(p ? p(S, w, z) : 1),
          this.vert(S, w, k, Cc(e, M ? 1 - P : P), Lr(e, z), z * m));
      }
    const A = d + 1;
    for (let D = 0; D < h; D++)
      for (let I = 0; I < d; I++) {
        const z = g + D * A + I,
          P = z + 1,
          v = z + A,
          T = v + 1;
        this.T.push(z, P, T, z, T, v);
      }
  }
  get T() {
    return this.fine ? this.rest : this.cast;
  }
  build() {
    const o = new Dt();
    return (
      (this.I = [...this.cast, ...this.rest]),
      (o.userData.castCount = this.cast.length),
      o.setAttribute('position', new J0(this.P, 3)),
      o.setAttribute('normal', new J0(this.N, 3)),
      o.setAttribute('color', new J0(this.C, 3)),
      o.setAttribute('uv', new J0(this.U, 2)),
      o.setAttribute('flut', new J0(this.F, 1)),
      o.setIndex(this.I),
      o.computeBoundingSphere(),
      o.computeBoundingBox(),
      o
    );
  }
}
function Ye(t, o, { snow: s = 0, low: a = 0, lowY: i = 0 } = {}) {
  const n = new X0(t),
    e = new X0(15134458),
    c = o() * dt;
  return (r, l, f, h) =>
    s && l.y > 0.5 - s * 0.2
      ? h.copy(e).multiplyScalar(0.92 + l.y * 0.12)
      : h.copy(n).multiplyScalar(0.7 + 0.22 * Math.sin(r * 8 + c) + 0.2 * l.y + 0.12 * o());
}
function $c(t, o, s, a, i, n, e, c) {
  const r = c.segs[e] ?? 3,
    l = [s.clone()],
    f = [n];
  let h = s.clone(),
    d = a.clone();
  const u = n * (c.taper[e] ?? 0.45);
  for (let b = 1; b <= r; b++) {
    const x = c.wander[e] ?? 0.3;
    (d.add(U0((o() - 0.5) * x, (o() - 0.5) * x * 0.5 + (c.gravity[e] ?? 0) / r, (o() - 0.5) * x)).normalize(),
      (h = h.clone().addScaledVector(d, i / r)),
      l.push(h),
      f.push(Wn(n, u, b / r)));
  }
  const p = { pts: l, radii: f, depth: e, len: i };
  t.limbs.push(p);
  const m = e < c.kids.length ? c.kids[e] : 0;
  if (!m) return (t.tips.push({ p: h.clone(), d: d.clone(), depth: e, limb: p }), p);
  let M = Il(d) + o() * dt;
  for (let b = 0; b < m; b++) {
    const x = m === 1 ? 1 : Wn(c.from[e] ?? 0.45, 1, b / (m - 1)),
      g = be(l, x);
    M += 2.4 + (o() - 0.5) * 0.6;
    const y = Nr(l, x),
      k = Il(y),
      w = x5(y),
      S = (c.spread[e] ?? 0.8) * (0.7 + o() * 0.6),
      A = k + Math.sin(M) * S,
      D = Pn(
        w * (c.elK[e] ?? 0.6) + (c.elAdd[e] ?? 0.1) + (o() - 0.5) * 0.3 + Math.cos(M) * S * 0.3,
        -1.2,
        1.4,
      ),
      I = i * (c.lenK[e] ?? 0.6) * (0.75 + o() * 0.5) * (x < 1 ? 1 : 0.85);
    $c(t, o, g, xo(A, D), I, Wn(n, u, x) * (c.radK[e] ?? 0.62), e + 1, c);
  }
  return p;
}
function qr(t, o, s, a = 1) {
  let i = 0,
    n = 0;
  for (const f of t.tips) ((i = Math.max(i, Math.hypot(f.p.x, f.p.z))), (n = Math.max(n, f.p.y)));
  const e = Math.min(1, o / i),
    c = Math.min(a, s / n),
    r = new Set(),
    l = (f) => {
      r.has(f) || (r.add(f), (f.x *= e), (f.z *= e), f.y > 0 && (f.y *= c));
    };
  for (const f of t.limbs) f.pts.forEach(l);
  for (const f of t.tips) (l(f.p), f.d.set(f.d.x * e, f.d.y * c, f.d.z * e).normalize());
}
function be(t, o) {
  const s = o * (t.length - 1),
    a = Math.min(t.length - 2, Math.floor(s)),
    i = s - a;
  return t[a].clone().lerp(t[a + 1], i);
}
function Nr(t, o) {
  const s = o * (t.length - 1),
    a = Math.min(t.length - 2, Math.floor(s));
  return t[a + 1].clone().sub(t[a]).normalize();
}
function A5(t, o, s) {
  return t === 'high'
    ? ([s ? 8 : 7, 5, 4, 3, 3][o] ?? 3)
    : t === 'mid'
      ? ([6, 4, 3, 3, null][o] ?? null)
      : ([5, 3, null, null, null][o] ?? null);
}
function ta(t, o, s, a, i = {}) {
  for (const n of o.limbs) {
    const e = A5(s, n.depth, i.thick);
    if (!e || (s === 'low' && n.depth === 1 && n.radii[0] < (i.lowMin ?? 0.05))) continue;
    let c = n.pts,
      r = n.radii;
    (s === 'low' &&
      c.length > 3 &&
      ((c = [c[0], c[Math.floor(c.length / 2)], c[c.length - 1]]),
      (r = [r[0], r[Math.floor(r.length / 2)], r[r.length - 1]])),
      (t.fine = n.depth >= 2),
      t.tube(
        c,
        r.map((l, f) => (f === r.length - 1 && n.depth === o.maxDepth ? l * 0.4 : l)),
        e,
        a,
      ));
  }
  t.fine = !1;
}
const Ms = { high: { rows: 2, cols: 2 }, mid: { rows: 2, cols: 1 }, low: { rows: 1, cols: 1 } };
function _e(t, o, s) {
  return t === 'high'
    ? 1
    : t === 'mid'
      ? s > 0 || o % 4 !== 3
        ? 1.08
        : 0
      : s > 1 || (s > 0 && o % 2 === 0) || o % 3 === 0
        ? 1.3
        : 0;
}
function Xi(t, o, s, { inner: a = 0.55, top: i = 0.3, base: n = 1 } = {}) {
  return (e, c, r) => {
    const l = Pn((e.y - (t.y - o)) / (2 * o)),
      f = Pn(Math.hypot(e.x - t.x, e.z - t.z) / s);
    return n * (a + (1 - a) * (0.45 * f + 0.55 * l) + i * (l - 0.5) * 0.4) * (0.82 + 0.18 * r);
  };
}
function me(t, o = 0, s = 0.25) {
  const a = t.clone();
  ((a.y = Pn(a.y, -0.2, 0.3) + s), a.normalize());
  const i = on.clone().cross(a);
  (i.lengthSq() < 1e-4 && i.set(1, 0, 0), i.normalize());
  let n = a.clone().cross(i).normalize();
  return (n.y < 0 && n.negate(), o && n.applyAxisAngle(a, o), [a, n]);
}
function Oo(t, o) {
  const s = {};
  return {
    isTreeKind: !0,
    name: t,
    build(a = 'high') {
      return (s[a] ||= o(a));
    },
    tris(a = 'high') {
      return this.build(a).index.count / 3;
    },
    dispose() {
      for (const a in s) s[a].dispose();
    },
  };
}
function T5(t, o = 2, s = !1) {
  if (s) return Oo('plum', (i) => I5(t, o, i));
  const a = $r(t[0]) > 0.9;
  return o === 11
    ? Oo('great blossom', (i) => Ll(a, o, i, !0))
    : Oo(a ? 'white blossom' : 'blossom', (i) => Ll(a, o, i, !1));
}
function Ll(t, o, s, a) {
  const i = tt(Sn(o, 37, t ? 2 : 1)),
    n = new ye(),
    e = { limbs: [], tips: [], maxDepth: a ? 4 : 3 },
    c = i() * dt,
    r = i() * dt,
    l = [U0(0, -0.15, 0)],
    f = a ? 1.7 : 1.45;
  for (const [P, v] of [
    [0.55, 0.1],
    [1, 0.2],
    [f, 0.26],
  ]) {
    const T = c + P * 2.2;
    l.push(U0(Math.cos(T) * v + Math.cos(r) * P * 0.08, P, Math.sin(T) * v + Math.sin(r) * P * 0.08));
  }
  const h = a ? 0.36 : 0.27;
  e.limbs.push({ pts: l, radii: [h, h * 0.8, h * 0.7, h * 0.62], depth: 0, len: f });
  const d = {
      kids: a ? [0, 3, 3, 2] : [0, 3, 3],
      segs: [3, 3, 3, 2, 2],
      taper: [0.6, 0.5, 0.45, 0.35, 0.3],
      wander: [0.2, 0.35, 0.45, 0.5, 0.5],
      gravity: [0, -0.12, -0.1, 0.05, 0.05],
      from: [0.4, 0.45, 0.5, 0.5],
      spread: [0.9, 0.9, 1, 1],
      elK: [0.6, 0.3, 0.3, 0.3],
      elAdd: [0.1, 0.12, 0.16, 0.16],
      lenK: [0.6, 0.55, 0.55, 0.6],
      radK: [0.6, 0.55, 0.6, 0.6],
    },
    u = l[l.length - 1],
    p = a ? 6 : 5,
    m = i() * dt;
  for (let P = 0; P < p; P++) {
    const v = P < 2 ? be(l, 0.8) : u,
      T = m + (P / p) * dt + (i() - 0.5) * 0.5,
      C = P === p - 1 ? 0.95 : 0.36 + i() * 0.24,
      L = (a ? 1.9 : 1.55) * (0.85 + i() * 0.3) * (P === p - 1 ? 0.75 : 1);
    $c(e, i, v, xo(T, C), L, h * 0.55 * (P === p - 1 ? 0.8 : 1), 1, d);
  }
  if (a)
    for (let P = 0; P < 4; P++) {
      const v = c + (P / 4) * dt + 0.4;
      e.limbs.push({
        pts: [
          U0(0, 0.28, 0),
          U0(Math.cos(v) * 0.42, 0.08, Math.sin(v) * 0.42),
          U0(Math.cos(v) * 0.85, -0.08, Math.sin(v) * 0.85),
        ],
        radii: [0.2, 0.12, 0.03],
        depth: 1,
        len: 0.9,
      });
    }
  qr(e, a ? 1.8 : 1.6, a ? 3.85 : 3.7, 1.5);
  const M = Ye(4072994, i);
  ta(n, e, s, M, { thick: !0 });
  let b = 1 / 0,
    x = -1 / 0,
    g = 0;
  for (const P of e.tips)
    ((b = Math.min(b, P.p.y)), (x = Math.max(x, P.p.y)), (g = Math.max(g, Math.hypot(P.p.x, P.p.z))));
  const y = U0(u.x, (b + x) / 2 + 0.2, u.z),
    k = (x - b) / 2 + 0.6,
    w = t ? new X0(1.12, 1.08, 1.04) : new X0(1.1, 0.86, 0.86),
    S = Xi(y, k, g + 0.5, { inner: 0.68 }),
    A = { c: y, k: 0.62, sy: 1.25 },
    D = Ms[s];
  let I = 0;
  const z = [];
  for (const P of e.tips) {
    const [v, T] = me(P.d, (i() - 0.5) * 0.8, 0.15 + i() * 0.2),
      C = (a ? 0.62 : 1) * (0.85 + i() * 0.3);
    if (
      (z.push({
        p: P.p.clone().addScaledVector(v, -0.25),
        f: v,
        n: T,
        L: C,
        tile: i() < 0.5 ? Y0.blossomA : Y0.blossomB,
        prio: 1,
        tw: 0.9 + i() * 0.2,
      }),
      i() < 0.45)
    )
      continue;
    const [L, $] = me(
      P.d.clone().applyAxisAngle(on, (i() < 0.5 ? 1 : -1) * (0.9 + i() * 0.5)),
      (i() - 0.5) * 0.8,
      0.3,
    );
    z.push({
      p: P.p.clone().addScaledVector(P.d, -0.35),
      f: L,
      n: $,
      L: C * 0.8,
      tile: Y0.blossomB,
      prio: 0,
      tw: 0.85 + i() * 0.2,
    });
  }
  for (const P of e.limbs)
    if (P.depth === 2 || (a && P.depth === 3)) {
      const v = be(P.pts, 0.75).add(U0(0, 0.25, 0)),
        T = Nr(P.pts, 0.7),
        [C, L] = me(T, (i() - 0.5) * 0.5, 0.05);
      z.push({
        p: v.addScaledVector(C, -0.5),
        f: C,
        n: L,
        L: (a ? 0.8 : 1.2) * (0.85 + i() * 0.3),
        tile: Y0.blossomCloud,
        prio: 2,
        tw: 1 + i() * 0.1,
      });
    }
  for (const P of z) {
    const v = _e(s, I++, P.prio);
    v &&
      ((n.fine = !P.prio),
      n.card(P.p, P.f, P.n, P.L * v, P.L * v * 0.95, P.tile, w.clone().multiplyScalar(P.tw), {
        ...D,
        crown: A,
        light: S,
        curl: 0.16,
        arch: 0.08,
        droop: 0.1,
        flip: i() < 0.5,
      }));
  }
  return n.build();
}
function I5(t, o, s) {
  const a = tt(Sn(o, 53)),
    i = new ye(),
    n = { limbs: [], tips: [], maxDepth: 3 },
    e = [U0(0, -0.15, 0)];
  let c = 0,
    r = 0,
    l = a() * dt;
  for (const M of [0.75, 1.35, 1.85])
    ((l += 2.3 + a() * 0.9), (c += Math.cos(l) * 0.22), (r += Math.sin(l) * 0.22), e.push(U0(c, M, r)));
  n.limbs.push({ pts: e, radii: [0.32, 0.25, 0.2, 0.16], depth: 0, len: 2 });
  const f = {
      kids: [0, 3, 2],
      segs: [3, 3, 2, 1],
      taper: [0.6, 0.5, 0.4, 0.25],
      wander: [0.3, 0.9, 0.7, 0.2],
      gravity: [0, 0.05, 0.15, 0.3],
      from: [0.4, 0.35, 0.5],
      spread: [0.9, 1, 0.8],
      elK: [0.6, 0.5, 0.3],
      elAdd: [0.1, 0.2, 0.5],
      lenK: [0.6, 0.55, 0.6],
      radK: [0.6, 0.55, 0.6],
    },
    h = a() * dt;
  for (let M = 0; M < 5; M++) {
    const b = e[1 + (M % 3)],
      x = h + (M / 5) * dt + (a() - 0.5) * 0.4;
    $c(n, a, b, xo(x, 0.35 + a() * 0.45), 1.45 * (0.85 + a() * 0.3), 0.145, 1, f);
  }
  qr(n, 1.6, 3.6, 1.3);
  const d = Ye(3022106, a, { snow: 0.55 });
  if ((ta(i, n, s, d, {}), s !== 'low')) {
    const M = (b, x, g, y) => y.setRGB(0.86, 0.9, 0.98).multiplyScalar(0.9 + 0.12 * x.y);
    for (const b of n.limbs)
      if (b.depth <= 2)
        for (let x = 0; x < b.pts.length - 1; x++) {
          const g = b.pts[x],
            y = b.pts[x + 1],
            k = y.clone().sub(g);
          if (Math.abs(k.y) > k.length() * 0.6) continue;
          const w = b.radii[x],
            S = b.radii[x + 1];
          i.tube(
            [
              g.clone().add(U0(0, w * 0.75, 0)),
              g
                .clone()
                .lerp(y, 0.5)
                .add(U0(0, (w + S) * 0.5 * 0.85, 0)),
              y.clone().add(U0(0, S * 0.6, 0)),
            ],
            [w * 0.35, (w + S) * 0.5 * 0.55, S * 0.2],
            4,
            M,
          );
        }
  }
  const u = new X0(1, 1, 1),
    p = Ms[s];
  let m = 0;
  for (const M of n.tips)
    for (const b of [0, 0.5]) {
      const x = b ? be(M.limb.pts, 0.5) : M.p.clone(),
        [g, y] = me(M.d.clone().applyAxisAngle(on, b ? 1.2 : 0), (a() - 0.5) * 0.6, 0.3),
        k = _e(s, m++, b ? 0 : 1);
      if (!k) continue;
      i.fine = !!b;
      const w = (0.8 + a() * 0.25) * k;
      i.card(
        x.addScaledVector(g, -w * 0.35),
        g,
        y,
        w,
        w,
        Y0.plum,
        u.clone().multiplyScalar(0.9 + a() * 0.2),
        {
          ...p,
          curl: 0.1,
          arch: 0.04,
          droop: 0.04,
          light: (S, A, D) => 0.85 + 0.15 * D,
          flip: a() < 0.5,
          flut: 0.5,
        },
      );
    }
  return i.build();
}
function C5(t, o = 5192234, s = !1, a = 1) {
  const i = ar(t[0]);
  if (i < 0.16 || i > 0.93) {
    const n = t.map(ar),
      e = n.every((l) => l > 0.06 && l < 0.16),
      c = n.every((l) => l < 0.06 || l > 0.93),
      r = e ? 'gold' : c ? 'red' : 'mixed';
    return Oo('maple ' + r, (l) => $5(r, Sn(a, ...t), l));
  }
  return $r(t[0]) > 0.5
    ? Oo('willow', (n) => L5(Sn(a, 5, ...t), n))
    : Oo('broadleaf', (n) => D5(Sn(a, 7, ...t), n));
}
function D5(t, o) {
  const s = tt(t),
    a = new ye(),
    i = { limbs: [], tips: [], maxDepth: 3 },
    n = s() * dt,
    e = [
      U0(0, -0.15, 0),
      U0(Math.cos(n) * 0.05, 0.6, Math.sin(n) * 0.05),
      U0(Math.cos(n) * 0.12, 1.25, Math.sin(n) * 0.12),
      U0(Math.cos(n) * 0.18, 1.6, Math.sin(n) * 0.18),
    ];
  i.limbs.push({ pts: e, radii: [0.32, 0.25, 0.21, 0.18], depth: 0, len: 1.7 });
  const c = {
      kids: [0, 3, 2],
      segs: [3, 3, 2, 2],
      taper: [0.6, 0.5, 0.45, 0.3],
      wander: [0.2, 0.3, 0.4, 0.4],
      gravity: [0, 0.05, 0, 0],
      from: [0.4, 0.5, 0.5],
      spread: [0.9, 0.8, 0.9],
      elK: [0.6, 0.55, 0.4],
      elAdd: [0.1, 0.1, 0.15],
      lenK: [0.6, 0.6, 0.55],
      radK: [0.6, 0.55, 0.6],
    },
    r = e[3],
    l = s() * dt;
  for (let w = 0; w < 4; w++) {
    const S = l + (w / 4) * dt + (s() - 0.5) * 0.4,
      A = w === 3 ? 1.25 : 0.75 + s() * 0.25;
    $c(i, s, w === 0 ? be(e, 0.75) : r, xo(S, A), 1.55 * (0.85 + s() * 0.3), 0.12, 1, c);
  }
  (qr(i, 1.35, 3.6, 1.2), ta(a, i, o, Ye(4863526, s), { thick: !0 }));
  const f = [];
  for (const w of i.limbs)
    if (w.depth === 1) {
      const S = w.pts[w.pts.length - 1];
      f.push({ c: U0(S.x * 1.05, S.y + 0.35, S.z * 1.05), r: 0.95 + s() * 0.2 });
    }
  f.push({ c: U0(r.x, 3.6 + s() * 0.2, r.z), r: 1.15 });
  let h = 1 / 0,
    d = -1 / 0,
    u = 0;
  for (const w of f)
    ((h = Math.min(h, w.c.y - w.r)),
      (d = Math.max(d, w.c.y + w.r)),
      (u = Math.max(u, Math.hypot(w.c.x, w.c.z) + w.r)));
  const p = U0(r.x, (h + d) / 2, r.z),
    m = (d - h) / 2,
    M = new X0(0.84, 1, 0.74),
    b = Xi(p, m, u, { inner: 0.6 }),
    x = { c: p, k: 0.7, sy: 1.2 },
    g = Ms[o],
    y = [];
  for (const w of f)
    for (let A = 0; A < 9; A++) {
      const D = (A + 0.5) / 9,
        I = Math.asin(Wn(-0.25, 0.95, D)),
        z = A * 2.4 + s() * 0.5,
        P = xo(z, I),
        v = w.c.clone().addScaledVector(P, w.r * (0.72 + s() * 0.15)),
        T = P.clone().cross(on);
      (T.lengthSq() < 0.001 && T.set(1, 0, 0), T.normalize().applyAxisAngle(P, s() * dt));
      const C = w.r * (0.95 + s() * 0.25);
      y.push({
        p: v.addScaledVector(T, -C * 0.5),
        f: T,
        n: P,
        L: C,
        tile: Y0.leafCluster,
        prio: A % 3 === 0 ? 2 : 1,
      });
    }
  for (const w of i.tips) {
    const [S, A] = me(w.d, (s() - 0.5) * 0.7, 0.1);
    y.push({
      p: w.p.clone().addScaledVector(S, -0.2),
      f: S,
      n: A,
      L: 1 + s() * 0.2,
      tile: s() < 0.5 ? Y0.leafA : Y0.leafB,
      prio: 0,
    });
  }
  let k = 0;
  for (const w of y) {
    const S = _e(o, k++, w.prio);
    S &&
      ((a.fine = !w.prio),
      a.card(w.p, w.f, w.n, w.L * S, w.L * S, w.tile, M.clone().multiplyScalar(0.92 + s() * 0.16), {
        ...g,
        crown: x,
        light: b,
        curl: 0.2,
        arch: 0.1,
        droop: 0.06,
        flip: s() < 0.5,
      }));
  }
  return a.build();
}
function $5(t, o, s) {
  const a = tt(o),
    i = new ye(),
    n = { limbs: [], maxDepth: 2 },
    e = [U0(0, -0.15, 0)];
  let c = 0,
    r = 0,
    l = a() * dt;
  for (const g of [0.8, 1.6, 2.45, 3.3, 4.05])
    ((l += 2.2 + a() * 0.8), (c += Math.cos(l) * 0.14), (r += Math.sin(l) * 0.14), e.push(U0(c, g, r)));
  n.limbs.push({ pts: e, radii: [0.26, 0.2, 0.16, 0.12, 0.08, 0.035], depth: 0, len: 4.1 });
  const f = [
      [1.55, 1.7, 4],
      [2.35, 1.4, 3],
      [3.1, 1.05, 3],
      [3.75, 0.6, 2],
    ],
    h = [],
    d =
      t === 'red'
        ? [[Y0.mapleRed, Y0.mapleRed, Y0.mapleMix]]
        : t === 'gold'
          ? [[Y0.mapleGold, Y0.mapleGold, Y0.mapleGold, Y0.mapleMix]]
          : [
              [Y0.mapleRed, Y0.mapleRed, Y0.mapleMix],
              [Y0.mapleRed, Y0.mapleMix],
              [Y0.mapleMix, Y0.mapleGold],
              [Y0.mapleGold, Y0.mapleGold],
            ];
  let u = a() * dt;
  f.forEach(([g, y, k], w) => {
    u += 1.1 + a() * 0.6;
    const S = be(e, Pn((g + 0.15) / 4.2)),
      A = d[Math.min(w, d.length - 1)];
    for (let D = 0; D < k; D++) {
      const I = u + (D / k) * dt + (a() - 0.5) * 0.5,
        z = y * (0.85 + a() * 0.3),
        P = S.clone().add(U0(0, (a() - 0.5) * 0.15, 0)),
        v = P.clone().addScaledVector(xo(I, 0.35), z * 0.45),
        T = v.clone().addScaledVector(xo(I + (a() - 0.5) * 0.5, 0.12), z * 0.6);
      n.limbs.push({ pts: [P, v, T], radii: [0.085 - w * 0.014, 0.055 - w * 0.008, 0.02], depth: 1, len: z });
      for (const [$, X] of [
        [v, 1],
        [v, -1],
        [T, 0],
      ]) {
        const E = xo(I + X * (0.75 + a() * 0.3), 0.08),
          N = $.clone().addScaledVector(E, 0.42 + a() * 0.18);
        n.limbs.push({
          pts: [
            $.clone(),
            $.clone()
              .lerp(N, 0.5)
              .add(U0(0, 0.04, 0)),
            N,
          ],
          radii: [0.025, 0.016, 0.006],
          depth: 2,
          len: 0.5,
        });
      }
      const C = xo(I, 0),
        L = U0(-C.z, 0, C.x);
      for (const [$, X, E, N] of [
        [0.35, 0, 1.15, 2],
        [0.62, 0.45, 1.05, 1],
        [0.62, -0.45, 1.05, 1],
        [0.9, 0.2, 1, 1],
        [0.95, -0.32, 0.95, 0],
        [0.75, 0, 1, 0],
        [0.45, 0.6, 0.9, 0],
        [0.45, -0.6, 0.9, 0],
        [1.05, 0, 0.85, 1],
      ]) {
        const q = P.clone()
            .lerp(T, $)
            .addScaledVector(L, X * z * 0.55)
            .add(U0(0, 0.1 + 0.12 * (1 - Math.abs(X)), 0)),
          O = I + X * 1.2 + (a() - 0.5) * 0.6,
          _ = xo(O, (a() - 0.5) * 0.12),
          V = on
            .clone()
            .addScaledVector(C, 0.18 * $)
            .addScaledVector(L, X * 0.3)
            .normalize(),
          R = V.clone().addScaledVector(_, -V.dot(_)).normalize(),
          F = E * (0.9 + a() * 0.2) * (w === 3 ? 0.8 : 1);
        h.push({
          p: q.addScaledVector(_, -F * 0.45),
          f: _,
          n: R,
          L: F,
          tile: A[(a() * A.length) | 0],
          prio: N,
          ti: w,
        });
      }
    }
  });
  const p = e[e.length - 1];
  for (let g = 0; g < 3; g++) {
    const y = xo(g * 2.1 + a(), 0.25),
      k = on.clone().addScaledVector(y, -y.y).normalize();
    h.push({
      p: p.clone().addScaledVector(y, -0.3),
      f: y,
      n: k,
      L: 0.75,
      tile: d[d.length - 1][g % d[d.length - 1].length],
      prio: g === 0 ? 2 : 1,
      ti: 3,
    });
  }
  ta(i, n, s, Ye(4861478, a), {});
  const M = { c: U0(c * 0.5, 2.6, r * 0.5), k: 0.3, sy: 2.2 },
    b = Ms[s];
  let x = 0;
  for (const g of h) {
    const y = _e(s, x++, g.prio);
    if (!y) continue;
    i.fine = !g.prio;
    const k = [0.78, 0.88, 0.98, 1.06][g.ti];
    i.card(
      g.p,
      g.f,
      g.n,
      g.L * y,
      g.L * y,
      g.tile,
      new X0(1.06, 1.02, 1).multiplyScalar(k * (0.92 + a() * 0.16)),
      {
        ...b,
        crown: M,
        curl: 0.14,
        arch: 0.08,
        droop: 0.16,
        flip: a() < 0.5,
        up: 0.6,
        light: (w, S, A) => 0.86 + 0.14 * A,
      },
    );
  }
  return i.build();
}
function L5(t, o) {
  const s = tt(t),
    a = new ye(),
    i = { limbs: [], maxDepth: 2 },
    n = s() * dt,
    e = 0.35,
    c = [
      U0(0, -0.15, 0),
      U0(Math.cos(n) * e * 0.3, 0.8, Math.sin(n) * e * 0.3),
      U0(Math.cos(n) * e * 0.75, 1.7, Math.sin(n) * e * 0.75),
      U0(Math.cos(n) * e, 2.35, Math.sin(n) * e),
    ];
  i.limbs.push({ pts: c, radii: [0.3, 0.24, 0.2, 0.17], depth: 0, len: 2.5 });
  const r = c[3],
    l = [],
    f = 7,
    h = s() * dt;
  for (let b = 0; b < f; b++) {
    const x = h + (b / f) * dt + (s() - 0.5) * 0.4,
      g = 1.5 + s() * 0.45,
      y = 1.5 + s() * 0.7,
      k = r.clone().add(U0((s() - 0.5) * 0.15, (s() - 0.3) * 0.25, (s() - 0.5) * 0.15)),
      w = [];
    for (let S = 0; S <= 5; S++) {
      const A = S / 5,
        D = g * A,
        I = y * Math.sin(A * Math.PI * 0.62) - A * A * 0.4;
      w.push(U0(k.x + Math.cos(x) * D, k.y + I, k.z + Math.sin(x) * D));
    }
    (i.limbs.push({ pts: w, radii: [0.09, 0.07, 0.055, 0.04, 0.03, 0.015], depth: 1, len: g + y }),
      l.push({ pts: w, az: x }));
  }
  ta(a, i, o, Ye(4865066, s), { thick: !0, lowMin: 0 });
  const d = new X0(0.95, 1, 0.88),
    p = { c: U0(r.x, 3.2, r.z), k: 0.55, sy: 0.8 },
    m = o === 'high' ? { rows: 4, cols: 1 } : o === 'mid' ? { rows: 3, cols: 1 } : { rows: 2, cols: 1 };
  let M = 0;
  for (const b of l) {
    for (let x = 0; x < 6; x++) {
      const g = 0.32 + x * 0.13,
        y = be(b.pts, Math.min(1, g)),
        k = b.az + (s() - 0.5) * 0.9,
        w = xo(k, 0),
        S = U0(0, -1, 0),
        A = _e(o, M++, x % 2 ? 0 : 1);
      if (!A) continue;
      a.fine = x % 2 === 1;
      const D = y.y - 0.9 - s() * 0.9,
        I = (0.7 + s() * 0.25) * A,
        z = w
          .clone()
          .add(U0(0, 0.45, 0))
          .normalize(),
        P = S.clone().addScaledVector(w, 0.28).normalize(),
        v = z.clone().cross(P).normalize(),
        T = P.clone().cross(v).normalize();
      a.card(
        y.clone().addScaledVector(w, 0.05),
        P,
        T,
        Math.max(1, D),
        I,
        Y0.willow,
        d.clone().multiplyScalar(0.88 + s() * 0.2),
        {
          ...m,
          crown: p,
          curl: 0.06,
          arch: -0.05,
          droop: 0,
          flut: 2.6,
          flip: s() < 0.5,
          light: (C, L, $) => (0.95 - 0.35 * $) * (0.9 + 0.2 * Pn((C.y - 1) / 3)),
        },
      );
    }
    a.fine = !1;
    for (let x = 0; x < 4; x++) {
      if ((o === 'low' && x % 2) || (o === 'mid' && x === 3)) continue;
      const g = 0.08 + x * 0.24,
        y = be(b.pts, g),
        k = Nr(b.pts, Math.min(0.95, g + 0.05)),
        [w, S] = me(k.clone().applyAxisAngle(on, (s() - 0.5) * 0.7), (s() - 0.5) * 0.6, -0.05);
      a.card(
        y.clone().add(U0(0, 0.06, 0)),
        w,
        S,
        1.1,
        0.95,
        Y0.willow,
        d.clone().multiplyScalar(1.02 + s() * 0.1),
        {
          rows: o === 'high' ? 3 : 2,
          cols: 1,
          crown: p,
          curl: 0.08,
          arch: 0.04,
          droop: 0.45,
          flut: 1.4,
          flip: s() < 0.5,
          light: (A, D, I) => 1.05 - 0.2 * I,
        },
      );
    }
  }
  return a.build();
}
function X5(t = 3) {
  return Oo('bamboo ' + t, (o) => E5(t, o));
}
function E5(t, o) {
  const s = tt(Sn(t, 71)),
    a = new ye(),
    i = t === 3,
    n = i ? 9 : 6,
    e = [8299082, 6985280, 9745494, 6195768],
    c = s() * dt,
    r = Ms[o];
  let l = 0;
  for (let f = 0; f < n; f++) {
    const h = c + (f / n) * dt + (s() - 0.5) * 0.7,
      d = 0.08 + s() * 0.42,
      u = U0(Math.cos(h) * d, -0.1, Math.sin(h) * d),
      p = (i ? 4.6 : 3.7) + s() * (i ? 1.3 : 1.1),
      m = 0.06 + s() * 0.1,
      M = h + (s() - 0.5) * 0.6,
      b = (z) => U0(u.x + Math.cos(M) * m * p * z ** 1.6, u.y + p * z, u.z + Math.sin(M) * m * p * z ** 1.6),
      x = o === 'high' ? 8 : o === 'mid' ? 5 : 3,
      g = [],
      y = [];
    for (let z = 0; z <= x; z++) (g.push(b(z / x)), y.push(z === x ? 0.02 : 0.068 - z * (0.035 / x)));
    const k = new X0(e[f % e.length]),
      w = k.clone().multiplyScalar(0.62);
    a.tube(
      g,
      y,
      o === 'low' ? 3 : o === 'mid' ? 4 : 5,
      (z, P, v, T) => (
        T.copy(v > 0 && v < x && o !== 'low' ? w : k).multiplyScalar(
          0.85 + 0.25 * Math.max(0, P.x * 0.5 + P.y * 0.5),
        ),
        T
      ),
    );
    const S = i ? 5 : 4;
    for (let z = 0; z < S; z++) {
      const P = 0.5 + (z / S) * 0.48,
        v = b(P),
        T = M + (z % 2 ? 1 : -1) * (1.2 + s() * 0.6) + Math.PI * (z % 2),
        C = xo(T, -0.05 - s() * 0.15),
        L = _e(o, l++, z === S - 1 ? 2 : z % 2);
      if (!L) continue;
      a.fine = z % 2 === 0 && z !== S - 1;
      const [$, X] = me(C, (s() - 0.5) * 0.8, 0.1),
        E = (1 + s() * 0.3) * L;
      a.card(v, $, X, E, E * 0.9, Y0.bamboo, new X0(1, 1, 1).multiplyScalar(0.82 + s() * 0.25), {
        ...r,
        curl: 0.12,
        arch: 0.05,
        droop: 0.28,
        flut: 1.4,
        flip: s() < 0.5,
        light: (N, q, O) => 0.75 + 0.3 * Pn(N.y / p),
      });
    }
    a.fine = !1;
    const A = b(1),
      [D, I] = me(xo(M, -0.3), 0.3, 0.15);
    a.card(A.clone().addScaledVector(D, -0.2), D, I, 0.95, 0.8, Y0.bamboo, new X0(1.05, 1.05, 1), {
      ...r,
      curl: 0.1,
      arch: 0.04,
      droop: 0.4,
      flut: 1.6,
      light: () => 1,
    });
  }
  return a.build();
}
function q5(t, o = 4, s = !1) {
  if (s) return Oo('winter bush', (c) => O5(Sn(o, 113), c));
  const a = ar(t[0]),
    i = a < 0.16 || a > 0.93,
    n = t.length > 2 && !i ? new X0(t[2]) : null,
    e = i ? 'autumn' : $r(t[0]) > 0.5 ? 'spring' : 'summer';
  return Oo(e + ' bush', (c) => G5(e, n, Sn(o, 89, ...t), c));
}
function N5(t, o, s) {
  const a = tt(8829 + o * 31),
    i = new X0(3751976),
    n = new X0([8623689, 5797951, 11565627][o]),
    e = new X0([14994044, 12959602, 15184996][o]),
    c = s === 'low' ? 3 : s === 'mid' ? 6 : 10;
  for (let r = 0; r < c; r++) {
    const l = 2.4 * r + 0.39 * a(),
      f = 0.035 + 0.11 * a(),
      h = 0.21 + 0.31 * a(),
      d = Math.sin(l),
      u = Math.cos(l),
      p = 0.32 + 0.4 * a(),
      m = 0.011 + 0.012 * a(),
      M = 0.58 + 0.24 * a(),
      b = U0(d, 0.96, u).normalize(),
      x = t.n,
      g = (y, k, w, S, A) => t.vert(U0(d * y + u * w, k, u * y - d * w), b, S, Cc(Y0.white, 0.19), Xr, A);
    (g(f, -0.03, m, i, 0),
      g(f, -0.03, -m, i, 0),
      g(f + h * 0.45, p * M, -m * 0.62, n, 0.43),
      g(f + h * 0.45, p * M, m * 0.62, n, 0.43),
      g(f + h, p, 0, e, 1.31),
      t.T.push(x, x + 1, x + 2, x, x + 2, x + 3, x + 3, x + 2, x + 4));
  }
}
function rr(t, o = !1) {
  const s = t === 3;
  return Oo(o ? (s ? 'dwarf fir' : 'azalea') : 'alpine grass', (a) => {
    const i = new ye(),
      n = a === 'low',
      e = tt(681 + t * 47 + (o ? 3 : 0)),
      c = [15594733, 12970968, 16757879, 14480383][t],
      r = o ? (n ? 6 : a === 'mid' ? 10 : 14) : n ? 2 : 4;
    o || N5(i, t, a);
    const l = Ye(5847335, e);
    for (let f = 0; f < r; f++) {
      const h = o && f < 3,
        d = f * 2.39996 + e() * 0.34,
        u = h ? 0.09 + 0.23 * e() : 0.33 + (o ? 0.74 : 0.41) * e(),
        p = h ? 0.025 : o ? 0.08 + 0.16 * e() : f < 2 ? 0.05 : 0.24 + 0.43 * e(),
        m = U0(Math.cos(d), 0, Math.sin(d)),
        M = m.clone().multiplyScalar(p).setY(-0.038),
        b = m.clone().multiplyScalar(Math.sin(u)).setY(Math.cos(u)),
        x = m.clone().multiplyScalar(-Math.cos(u)).setY(Math.sin(u)),
        g = o ? (h ? 1.13 : 0.77) + 0.36 * e() : (f === 0 ? 0.58 : 0.31) + 0.17 * e(),
        y = f % 3 === 0 ? Y0.azalea : Y0.shrub,
        k = s ? Y0.fir : t === 2 ? Y0.mapleRed : y,
        w = o ? k : f === 1 ? Y0.grass : Y0.meadow;
      o &&
        !n &&
        f % 2 === 0 &&
        i.tube(
          [M, M.clone().addScaledVector(b, 0.33), M.clone().addScaledVector(b, 0.69)],
          [0.04, 0.024, 0.009],
          3,
          l,
        );
      const S = new X0(c).multiplyScalar((s ? 1.75 : 0.8) + 0.38 * e());
      i.card(M, b, x, g, g * (0.79 + e() * 0.37), w, S, {
        rows: n ? 1 : 2,
        cols: o && !n ? 2 : 1,
        arch: n ? 0 : 0.075,
        curl: 0.035,
        flut: o ? 0.75 : 1.28,
        droop: o && !h ? 0.15 : 0.045,
        flip: f % 2,
        up: 0.95,
        light: (A, D, I) => 0.39 + I * (o ? 0.89 : 0.67),
      });
    }
    return i.build();
  });
}
function G5(t, o, s, a) {
  const i = tt(s),
    n = new ye(),
    e =
      t === 'spring'
        ? new X0(0.98, 1.05, 0.82)
        : t === 'summer'
          ? new X0(0.55, 0.72, 0.55)
          : new X0(1, 0.92, 0.85),
    c = t === 'autumn' ? [Y0.mapleMix, Y0.mapleRed, Y0.mapleGold] : [Y0.leafCluster, Y0.leafA, Y0.leafB],
    l = { c: U0(0, 0.35, 0), k: 0.75, sy: 1.3 },
    f = (m, M, b) => (0.6 + 0.45 * Pn(m.y / 1.1)) * (0.85 + 0.15 * b),
    h = Ye(4863526, i);
  if (a !== 'low')
    for (let m = 0; m < 4; m++) {
      const M = m * 1.7 + i();
      n.tube(
        [
          U0(0, -0.05, 0),
          U0(Math.cos(M) * 0.25, 0.4, Math.sin(M) * 0.25),
          U0(Math.cos(M) * 0.45, 0.7, Math.sin(M) * 0.45),
        ],
        [0.04, 0.03, 0.01],
        3,
        h,
      );
    }
  const d = Ms[a],
    u = 14;
  let p = 0;
  for (let m = 0; m < u; m++) {
    const M = (m + 0.5) / u,
      b = Math.asin(Wn(0, 0.98, M)),
      x = m * 2.4 + i() * 0.4,
      g = xo(x, b),
      y = U0(g.x * 0.55, 0.32 + g.y * 0.42, g.z * 0.55),
      k = g.clone().cross(on);
    (k.lengthSq() < 0.001 && k.set(1, 0, 0), k.normalize().applyAxisAngle(g, i() * dt));
    const w = _e(a, p++, m % 3 === 0 ? 2 : 1);
    if (!w) continue;
    const S = (0.75 + i() * 0.2) * w;
    n.card(
      y.addScaledVector(k, -S * 0.5),
      k,
      g,
      S,
      S,
      c[m % c.length],
      e.clone().multiplyScalar(0.9 + i() * 0.2),
      { ...d, crown: l, light: f, curl: 0.2, arch: 0.1, droop: 0.05, flut: 0.6, flip: i() < 0.5 },
    );
  }
  if (o && a !== 'low') {
    const m = o.clone();
    ((m.r = Math.min(1.1, m.r * 1.15)), (m.g = Math.min(1.1, m.g * 1.15)), (m.b = Math.min(1.1, m.b * 1.15)));
    for (let M = 0; M < 5; M++) {
      const b = M * 2.5 + i(),
        x = xo(b, 0.7 + i() * 0.5),
        g = U0(x.x * 0.6, 0.38 + x.y * 0.5, x.z * 0.6),
        y = x.clone().cross(on);
      (y.lengthSq() < 0.001 && y.set(1, 0, 0),
        y.normalize().applyAxisAngle(x, i() * dt),
        n.card(g.addScaledVector(y, -0.25), y, x, 0.5, 0.5, Y0.blossomCloud, m, {
          rows: 1,
          cols: 1,
          crown: l,
          curl: 0.15,
          arch: 0.05,
          droop: 0,
          flut: 0.5,
          light: () => 1,
        }));
    }
  }
  return n.build();
}
function Y5(t = 0.3, o) {
  return o
    ? Oo('summit fir', (s) => {
        const a = o(s),
          { uv: i } = a.attributes,
          n = new Float32Array(i.count);
        for (let e = 0; e < i.count; e++) {
          const c = i.getX(e),
            r = i.getY(e);
          (i.setXY(e, Cc(Y0.fir, c), Lr(Y0.fir, r)), (n[e] = r * 0.44));
        }
        return (
          a.setAttribute('flut', new At(n, 1)),
          t >= 1 && a.scale(1, 1.17, 1),
          Xl(a, t < 1 ? 0.86 : 0.68)
        );
      })
    : t < 1
      ? Oo('pine (the pass)', (s) => Xl(dc(Ei, s), 0.8))
      : Oo('pine spire', (s) => dc({ ..._5, seeds: [Sn(t, 97), Sn(t, 98)] }, s));
}
function Xl(t, o) {
  return (t.scale(o, 1, o), t.computeBoundingSphere(), t.computeBoundingBox(), t);
}
const Ei = {
    seeds: [1245, 8792],
    trunk: (t) => U0(0.065 * Math.sin(t * 1.3), t, 0.031 * t),
    trunkH: [0.5, 1.8, 3.1, 4.7, 5.6],
    trunkR: [0.29, 0.23, 0.15, 0.083, 0.028, 0.004],
    roots: [6, 3],
    whorls: [7, 7, 6, 6, 5, 5],
    y0: 1.96,
    dy: 0.61,
    len0: 2.06,
    lenK: 0.27,
    wid0: 0.69,
    widK: 0.069,
    rise0: -0.42,
    riseK: 0.078,
    jit: 0.34,
    lightK: 0.055,
    boughJ: 4,
    smallJ: 5,
    tip: [5.39, 5.29, 5.49, 5.68],
    tipSpray: [0.58, 0.28],
    drift: 0.86,
    fan: [5, 3, 2],
    needles: !0,
  },
  _5 = {
    seeds: [0, 0],
    trunk: null,
    lean: !0,
    trunkH: [0.5, 1.9, 3.4, 5, 5.95],
    trunkR: [0.25, 0.2, 0.13, 0.075, 0.025, 0.004],
    roots: [5, 3],
    whorls: [6, 6, 6, 5, 5, 5, 4, 4],
    y0: 1.55,
    dy: 0.53,
    len0: 1.62,
    lenK: 0.17,
    wid0: 0.6,
    widK: 0.05,
    rise0: -0.48,
    riseK: 0.07,
    jit: 0.3,
    lightK: 0.04,
    boughJ: 5,
    smallJ: 4,
    tip: [5.6, 5.5, 5.72, 5.95],
    tipSpray: [0.55, 0.26],
    drift: 0.8,
    fan: [3, 3, 2],
    needles: !1,
  },
  Z5 = {
    seeds: [0, 0],
    trunk: null,
    lean: !0,
    trunkH: [0.15, 0.4, 0.7],
    trunkR: [0.12, 0.09, 0.05, 0.01],
    roots: [0, 0],
    whorls: [7, 6, 5],
    y0: 0.2,
    dy: 0.24,
    len0: 0.95,
    lenK: 0.18,
    wid0: 0.42,
    widK: 0.06,
    rise0: 0.05,
    riseK: 0.12,
    jit: 0.12,
    lightK: 0.1,
    boughJ: 0,
    smallJ: 1,
    tip: [0.65, 0, 0, 0],
    tipSpray: [0.45, 0.24],
    drift: 0.5,
    fan: [3, 3, 2],
    needles: !1,
    bush: !0,
  };
function O5(t, o) {
  return dc({ ...Z5, seeds: [t, t ^ 1540483477] }, o);
}
function dc(t, o) {
  const s = o === 'high',
    a = o === 'low',
    i = tt(t.seeds[0]),
    n = tt(t.seeds[1]),
    e = [],
    c = [],
    r = [],
    l = [];
  let f = r;
  const h = new X0(),
    d = U0,
    u = dt,
    p = on,
    m = (z, P, v, T) => U0(z.x + Math.cos(P) * v, z.y + T, z.z + Math.sin(P) * v);
  function M(z, P, v = 1) {
    return (e.push(z.x, z.y, z.z), h.setHex(P).multiplyScalar(v), c.push(h.r, h.g, h.b), e.length / 3 - 1);
  }
  function b(z, P, v) {
    for (let T = 0; T < v; T++) {
      const C = (T + 1) % v;
      f.push(z + T, z + C, P + T, z + C, P + C, P + T);
    }
  }
  function x(z, P, v, T = 6308665, C = !1) {
    let L,
      $ = d(1, 0, 0);
    const X = n() * u;
    for (let E = 0; E < z.length; E++) {
      const N = z[Math.min(z.length - 1, E + 1)]
        .clone()
        .sub(z[Math.max(0, E - 1)])
        .normalize();
      Math.abs($.dot(N)) > 0.97 && ($ = Math.abs(N.y) < 0.97 ? p.clone() : d(1, 0, 0));
      const q = N.clone().cross($).normalize();
      $ = q.clone().cross(N);
      const O = e.length / 3;
      for (let _ = 0; _ < v; _++) {
        const V = (_ / v) * u + X + E * 0.13,
          R = $.clone().multiplyScalar(Math.cos(V)).addScaledVector(q, Math.sin(V)),
          F = P[E] * (1 + 0.105 * Math.sin(_ * 8 + X)),
          W = C && R.y > 0.45;
        M(
          z[E].clone().addScaledVector(R, F),
          W ? 14476538 : T,
          W ? 1 : 0.77 + 0.26 * Math.sin(_ * 8) + n() * 0.28,
        );
      }
      (E && b(L, O, v), (L = O));
    }
  }
  function g(z, P, v, T, C, L, $ = !1) {
    const X = f;
    $ && (f = l);
    const E = (s0, d0, b0) => m(m(z, P, s0 * v, C * s0 + b0 * T), P + Math.PI / 2, d0 * T, 0),
      N = 4815203,
      q = 1526082,
      O = 0.68 + 0.27 * n(),
      _ = 13490928,
      V = 16186111,
      R = a || $ ? t.fan[2] : s ? t.fan[0] : t.fan[1],
      F = n() * 0.28 - 0.14,
      W = M(E(0.25, F, 0.48), V, L * 1.25),
      H = M(E(0.35, 0, -0.51), q, L * 0.6),
      n0 = R * 2 + 1;
    let c0, o0, e0;
    for (let s0 = 0; s0 <= n0; s0++) {
      const d0 = (s0 / n0) * Math.PI,
        b0 = (s0 % 2 ? 1 : 0.73) * (0.85 + n() * 0.24),
        B = 0.08 + Math.sin(d0) * b0,
        G = -Math.cos(d0) * (0.45 + Math.sin(d0) * 0.86) * b0,
        U = -0.16 * Math.sin(d0) - n() * 0.16 + F * G,
        i0 = O * (s0 % 2 ? 0.87 : 1),
        r0 = M(E(B * i0, G * i0, U + 0.14), _, L * (0.69 + 0.31 * n())),
        p0 = s && !$ ? M(E(B * i0 * 0.88, G * i0 * 0.87, U + 0.38), V, L * (0.96 + 0.28 * n())) : r0,
        y0 = M(E(B, G, U - (s0 % 2 ? 0.18 : 0)), s0 % 2 ? N : q, L * (0.78 + 0.38 * n()));
      if (
        s0 &&
        (f.push(W, p0, e0, o0, r0, y0, o0, y0, c0, H, c0, y0),
        p0 !== r0 && f.push(e0, p0, r0, e0, r0, o0),
        s && !$ && s0 > 1 && s0 < n0 && t.needles)
      ) {
        const S0 = E(B * 1.12 + 0.06, G * 1.15 + 0.09, U - 0.3),
          $0 = M(S0, N, L * 1.23),
          G0 = M(S0, q, L);
        l.push(c0, y0, $0, G0, y0, c0);
      }
      if (s0 === 0 || s0 === n0) {
        const S0 = [W, p0, H, H, r0, y0];
        (p0 !== r0 && S0.push(H, p0, r0), f.push(...(s0 ? S0.reverse() : S0)));
      }
      ((e0 = p0), (c0 = y0), (o0 = r0));
    }
    f = X;
  }
  const y = d(0, -0.08, 0);
  let k = t.trunk;
  if (!k) {
    const z = i() * dt,
      P = 0.05 + i() * 0.06;
    k = (v) => d((P * Math.cos(z) * v) / 3 + 0.04 * Math.sin(v * 1.3), v, (P * Math.sin(z) * v) / 3);
  }
  const w = s ? t.roots[0] : t.roots[1];
  if (!a)
    for (let z = 0; z < w; z++) {
      const P = (u * z) / w + n() * 0.4;
      x([d(0, 0.42, 0), m(y, P, 0.23, 0.21), m(y, P - 0.25, 0.52 + n() * 0.5, 0.03)], [0.16, 0.13, 0.022], 4);
    }
  x([y, ...t.trunkH.map(k)], t.trunkR, a || t.bush ? 4 : 7);
  for (let z = 0; z < t.whorls.length; z++) {
    const P = t.whorls[z],
      v = t.y0 + z * t.dy;
    for (let T = 0; T < P; T++) {
      const C = (u * T) / P + z * 2.48 + i() * 0.39,
        L = (t.len0 - t.lenK * z) * (0.84 + i() * 0.23),
        $ = (t.wid0 - t.widK * z) * (0.83 + i() * 0.3),
        X = t.rise0 + z * t.riseK + i() * 0.24,
        E = k(v + (i() - 0.5) * t.jit),
        N = 0.84 + z * t.lightK + i() * 0.24;
      if (a && T >= P - 2) continue;
      const q = m(E, C, 0.03, 0);
      if (
        (s &&
          z < t.boughJ &&
          ((f = l), x([E, m(E, C, L * 0.7, X * 0.77 - $ * 0.29)], [0.07, 0.024], 3), (f = r)),
        g(q, a ? (u * T) / (P - 2) + z : C, L, $ * (a ? 1.34 : 1), X, N),
        s && z < t.smallJ)
      ) {
        const O = T % 2 ? -1 : 1;
        g(m(q, C, L * 0.41, X * 0.41 + 0.035), C + O * 0.53, L * 0.54, $ * 0.56, X * 0.56, N, !0);
      }
    }
  }
  for (let z = 0; z < (a ? 3 : 5); z++)
    g(k(t.tip[0] + 0.09 * n()), z * 2.34, t.tipSpray[0], t.tipSpray[1], -0.39, 1.38, !0);
  if ((t.bush || x([k(t.tip[1]), k(t.tip[2]), k(t.tip[3])], [0.19, 0.14, 0.023], 6, 15134463), !a)) {
    f = l;
    const z = t.drift,
      P = [1.12, 0.73, 0.11],
      v = [-0.075, 0.15, 0.28],
      T = s ? 13 : 8;
    let C;
    for (let L = 0; L < 3; L++) {
      const $ = e.length / 3;
      for (let X = 0; X < T; X++) {
        const E = (-u * X) / T,
          N = z * P[L] * (0.93 + 0.21 * Math.sin(3 * E) + n() * 0.21),
          q = z * (v[L] + 0.04 * Math.cos(4 * E));
        M(
          d(Math.cos(E) * N - z * 0.19, q, Math.sin(E) * N * 0.73),
          L === 0 ? 8885678 : L === 1 ? 14213877 : 11715293,
        );
      }
      (L && b(C, $, T), (C = $));
    }
    for (let L = 1; L < T - 1; L++) f.push(C, C + L, C + L + 1);
  }
  const S = new Dt();
  (S.setAttribute('position', new J0(e, 3)),
    S.setAttribute('color', new J0(c, 3)),
    S.setIndex([...r, ...l]),
    S.computeVertexNormals(),
    (S.userData.castCount = r.length));
  const A = e.length / 3,
    D = new Float32Array(A * 2),
    I = new Float32Array(A);
  for (let z = 0; z < A; z++)
    ((D[z * 2] = Ci),
      (D[z * 2 + 1] = Xr),
      (I[z] = Pn((Math.hypot(e[z * 3], e[z * 3 + 2]) - 0.5) / 1.6) * 0.35));
  return (
    S.setAttribute('uv', new At(D, 2)),
    S.setAttribute('flut', new At(I, 1)),
    S.computeBoundingSphere(),
    S.computeBoundingBox(),
    S
  );
}
const W5 = (t) => [a2('pine', t), dc(Ei, t)];
function F5(t, o, s, a) {
  const i = M5(a),
    n = Tn(16777215, { vertexColors: !0, map: i, alphaTest: 0.42, side: Ba }),
    e = new Ri({ depthPacking: Hi, map: i, alphaTest: 0.42, side: Ba }),
    c = `
    #include <begin_vertex>
    #ifdef USE_INSTANCING
      vec2 baseXZ = instanceMatrix[3].xz;
      vec2 vel = hsFlow.xy;
      float ripple = dot(baseXZ, vec2(.46, .33)) - hsFlow.z * 1.38;
      float hh = max(0., position.y - .34);
      vec2 dd = (.0026 * hh * hh) * (.82 + .25 * sin(ripple + hh * .31)) * vel;
      float ph = dot(position, vec3(2.7, 1.9, 2.3)) + dot(baseXZ, vec2(.71, .93));
      float amp = flut * (.028 + .012 * length(vel));
      dd += amp * vec2(sin(hsClock * 2.9 + ph), cos(hsClock * 2.3 + ph * 1.3)) + flut * .018 * vel;
      transformed.y += amp * .55 * sin(hsClock * 3.4 + ph * .7);
      transformed.xz += vec2(dot(dd, instanceMatrix[0].xz), dot(dd, instanceMatrix[2].xz));
    #endif`,
    r = `uniform vec4 hsFlow;
uniform float hsClock;
attribute float flut;
`,
    l = (f, h, d) => {
      const u = f.onBeforeCompile,
        p = f.customProgramCacheKey();
      ((f.onBeforeCompile = (m, M) => {
        (u.call(f, m, M),
          (m.uniforms.hsFlow = t),
          (m.uniforms.hsClock = o),
          (m.vertexShader = r + m.vertexShader.replace('#include <begin_vertex>', c)),
          d == null || d(m));
      }),
        (f.customProgramCacheKey = () => p + '|hs-trees-' + h));
    };
  return (
    l(e, 'depth'),
    l(n, 'surface', (f) => {
      ((f.uniforms.hsFocus = { value: s }),
        (f.vertexShader =
          `uniform vec3 hsFocus;
varying vec3 hsSight;
` +
          f.vertexShader.replace(
            '#include <project_vertex>',
            `
      #include <project_vertex>
      vec3 aim = (viewMatrix * vec4(hsFocus, 1.)).xyz;
      hsSight = vec3(mvPosition.xy - aim.xy * (mvPosition.z / min(aim.z, -1.)), mvPosition.z - aim.z);`,
          )),
        (f.fragmentShader =
          `varying vec3 hsSight;
` +
          f.fragmentShader
            .replace(
              '#include <clipping_planes_fragment>',
              `
        #include <clipping_planes_fragment>
        {
          float d = dot(hsSight.xy, hsSight.xy);
          if (hsSight.z > 0. && d < 6.25) {
            float coverage = (1. - smoothstep(1.6, 6.25, d)) * smoothstep(0., .65, hsSight.z) * .9;
            float threshold = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584))));
            if (threshold < coverage) discard;
          }
        }`,
            )
            .replace(
              '#include <normal_fragment_begin>',
              Qi.normal_fragment_begin.replace('normal *= faceDirection;', ''),
            )));
    }),
    { surface: n, depth: e }
  );
}
const El = 24;
function qi(t, { tier: o = 'high', chibiPhone: s = !1, reuse: a = !1, focus: i = null, sprays: n } = {}) {
  const e = b2(),
    c = { value: 0 },
    r = i ?? new Co(0, 1.2, 0),
    { surface: l, depth: f } = F5(e.flow, c, r, n),
    h = new le(),
    d = new le();
  ((h.name = 'hoasonTrees'), (d.name = 'hoasonBushes'));
  const u = {};
  let p = null;
  const m = new G1(),
    M = new O0();
  function* b(g) {
    if (u[g]) return;
    const y = new le(),
      k = new le();
    for (const S of t) {
      if (!S.list.length) continue;
      yield;
      const A = S.kind.build(g),
        D = new Map();
      for (const [I, z] of S.list.entries()) {
        if (S.grass && g === 'low' && I % 3) continue;
        const P = Math.floor(z.p[0] / El) * 4096 + Math.floor(z.p[2] / El);
        let v = D.get(P);
        (v || D.set(P, (v = [])), v.push(z));
      }
      for (const I of D.values())
        (S.small ? k : y).add(s2(A, l, I, { cast: g !== 'low' && !S.small, receive: !1 }));
    }
    const w = [];
    for (const S of [y, k])
      (S.traverse((A) => {
        if (!A.isInstancedMesh || !A.castShadow) return;
        A.customDepthMaterial = f;
        const D = A.geometry.userData.castCount;
        D &&
          D < A.geometry.index.count &&
          ((A.onBeforeShadow = function () {
            this.geometry.drawRange.count = D;
          }),
          (A.onAfterShadow = function () {
            this.geometry.drawRange.count = 1 / 0;
          }));
      }),
        w.push(Fl(S, S === y ? 1.2 : 0.3, !1, s, a)),
        S.traverse((A) => {
          (A.updateMatrix(), (A.matrixAutoUpdate = !1));
        }));
    ((y.visible = k.visible = !1), h.add(y), d.add(k), (u[g] = { G: y, S: k, sel: w }));
  }
  function x(g) {
    if (!(!['high', 'mid', 'low'].includes(g) || g === p)) {
      ((p = g), e2(b(g)));
      for (const y in u) ((u[y].G.visible = y === g), (u[y].S.visible = y === g));
    }
  }
  return (
    x(o),
    {
      group: h,
      small: d,
      surface: l,
      prepareDetail: b,
      setDetail: x,
      update(g, y, k) {
        (e.update(Math.min(g || 0, 0.1)), (c.value = y || 0), k && !i && r.set(k.x, 1.2, k.z));
      },
      cull(g, y, k, w) {
        var A;
        if (!h.parent) return;
        m.setFromProjectionMatrix(M.multiplyMatrices(g.projectionMatrix, g.matrixWorldInverse));
        const S = u[p];
        (S.sel[0](m, y, k, w),
          d.visible && ((A = d.parent) == null ? void 0 : A.visible) !== !1 && S.sel[1](m, y, k, w));
      },
    }
  );
}
const V5 = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        _passPineCheck: W5,
        bambooGeo: X5,
        blossomGeo: T5,
        bushGeo: q5,
        groves: qi,
        leafTreeGeo: C5,
        pineGeo: Y5,
        undergrowth: rr,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  no = Co,
  B5 = new no(0, 1, 0),
  Sa = 1.65,
  pc = 1.5,
  oe = [0.133, 0.242],
  vs = [0.3, 0.96],
  T0 = {
    lac: 11023915,
    lacDark: 8136481,
    gold: 13934652,
    goldDark: 10253352,
    plaster: 15327435,
    dado: 9342088,
    stone: 10327947,
    stoneDark: 7828074,
    stoneLight: 12235942,
    tile: 5204594,
    tileEdge: 5662317,
    ridge: 6650244,
    ridgeTop: 9083811,
    under: 4862760,
    teal: 3960432,
    tealDark: 2772048,
    lattice: 3482908,
    backing: 2761248,
    wood: 8016948,
    woodDark: 5519911,
    woodLight: 10648144,
    door: 8794154,
    cream: 15392710,
  },
  mc = { tile: [1.34, 1.32, 0.94], plank: [0.88, 0.8, 0.8], gable: [0.95, 0.86, 0.84] },
  Fa = (t) => (t < 0 ? 0 : t > 1 ? 1 : t),
  Ge = (t, o, s) => {
    const a = Fa((s - t) / (o - t));
    return a * a * (3 - 2 * a);
  },
  _s = (t) => (t && t.isColor ? t.clone() : new X0(t)),
  Ni = new Do(1, 1, 1),
  Gi = (t) => {
    const o = new Do(1, 1, 1),
      s = Array.from(o.index.array);
    return (s.splice(t * 6, 6), o.setIndex(s), o);
  },
  Yi = Gi(3),
  j5 = Gi(5),
  R5 = (() => {
    const t = new Do(1, 1, 1),
      o = Array.from(t.index.array);
    return (t.setIndex([...o.slice(0, 12), ...o.slice(24, 30)]), t);
  })(),
  ql = [Math.SQRT1_2, Math.SQRT1_2];
function Lc(t, o, s, a = 0) {
  const i = (t && t.art) || null,
    n = (t && t.tier) || 'high';
  return {
    art: i,
    tier: n,
    low: n === 'low',
    mid: n === 'mid',
    yaw: a,
    seen: (c, r) =>
      (Math.cos(a) * c + Math.sin(a) * r) * ql[0] + (-Math.sin(a) * c + Math.cos(a) * r) * ql[1] > -0.25,
    base: new O0().makeRotationY(a).setPosition(o, 0, s),
    out: { items: [], tiled: [], planks: [], cloth: [] },
    shade: () => 1,
  };
}
const H5 = { tiled: 'roof', planks: 'door', cloth: 'stripe' };
function K0(t, o, s, a, i = {}) {
  const n = o.index ? o.toNonIndexed() : o.clone();
  (n.applyMatrix4(s ? new O0().multiplyMatrices(t.base, s) : t.base),
    (i.flat || !n.attributes.normal) && (n.deleteAttribute('normal'), n.computeVertexNormals()),
    n.attributes.uv || n.setAttribute('uv', new At(new Float32Array(n.attributes.position.count * 2), 2)));
  const e = i.sheet && t.art && t.art[H5[i.sheet]],
    c = e || i.plain === void 0 ? a : i.plain,
    r = typeof c == 'function' ? null : _s(c),
    l = n.attributes.position,
    f = n.attributes.normal,
    h = l.count,
    d = new Float32Array(h * 3),
    u = new X0(),
    p = i.k ?? 1;
  for (let m = 0; m < h; m++) {
    const M = l.getY(m),
      b = f.getY(m);
    r ? u.copy(r) : c(l.getX(m), M, l.getZ(m), f.getX(m), b, f.getZ(m), u);
    const x = p * (i.noShade ? 1 : t.shade(M, b));
    ((d[m * 3] = u.r * x), (d[m * 3 + 1] = u.g * x), (d[m * 3 + 2] = u.b * x));
  }
  (n.setAttribute('color', new At(d, 3)), (e ? t.out[i.sheet] : t.out.items).push({ g: n }));
}
const xc = (t) => new X0(t[0], t[1], t[2]);
function Us(t, o, s, a) {
  const i = new no(o[0] - t[0], o[1] - t[1], o[2] - t[2]),
    n = i.length();
  i.divideScalar(n || 1);
  const e = new no().crossVectors(i, B5);
  (e.lengthSq() < 1e-8 && e.set(1, 0, 0), e.normalize());
  const c = new no().crossVectors(e, i).normalize(),
    r = new O0().makeBasis(e.multiplyScalar(s), i.multiplyScalar(n), c.multiplyScalar(a));
  return (r.setPosition((t[0] + o[0]) / 2, (t[1] + o[1]) / 2, (t[2] + o[2]) / 2), r);
}
const No = (t, o, s, a, i, n, e) => K0(t, j5, Us(o, s, a, i), n, e),
  Nl = new vt(0.5, 1, 4, 1).rotateY(Math.PI / 4),
  As = (t, o, s, a, i, n, e) => K0(t, R5, Us(o, s, a, i), n, e),
  kt = (t, o, s, a = 0, i = 0, n = 0, e = 1, c = e, r = e) =>
    new O0().compose(new no(t, o, s), new Ft().setFromEuler(new Rn(a, i, n)), new no(e, c, r)),
  Z0 = (t, o, s, a, i, n, e, c, r, l = 0) => K0(t, Yi, kt(i, n, e, 0, l, 0, o, s, a), c, r);
function _i(t, o, s, a) {
  const i = new Do(t, o, s),
    n = i.attributes.uv,
    e = [
      [s, o],
      [s, o],
      [t, s],
      [t, s],
      [t, o],
      [t, o],
    ];
  for (let c = 0; c < 6; c++)
    for (let r = 0; r < 4; r++) {
      const l = c * 4 + r;
      n.setXY(l, (n.getX(l) * e[c][0]) / a, (n.getY(l) * e[c][1]) / a);
    }
  return i;
}
const L1 = new Map();
function _o(t, o, s, a = !1) {
  const i = `${t}|${o}|${s}|${a}`;
  return (L1.has(i) || L1.set(i, new st(t, o, 1, s, 1, a)), L1.get(i));
}
function Zs(t, o) {
  return new fr(
    t.map(([s, a]) => new Os(s, a)),
    o,
  );
}
function de(t, o, s) {
  const a = t.length,
    i = t[0].length,
    n = [],
    e = [],
    c = [];
  for (let M = 0; M < a; M++)
    for (let b = 0; b < i; b++) (n.push(...t[M][b]), e.push(...(o ? o[M][b] : [0, 0])));
  const r = Math.floor((a - 1) / 2),
    l = Math.floor((i - 1) / 2),
    f = t[r][l],
    h = t[r][l + 1],
    d = t[r + 1][l],
    p =
      new no()
        .crossVectors(
          new no(h[0] - f[0], h[1] - f[1], h[2] - f[2]),
          new no(d[0] - f[0], d[1] - f[1], d[2] - f[2]),
        )
        .dot(s) < 0;
  for (let M = 0; M < a - 1; M++)
    for (let b = 0; b < i - 1; b++) {
      const x = M * i + b,
        g = x + 1,
        y = x + i,
        k = y + 1;
      p ? c.push(x, y, g, g, y, k) : c.push(x, g, y, g, k, y);
    }
  const m = new Dt();
  return (
    m.setAttribute('position', new J0(n, 3)),
    m.setAttribute('uv', new J0(e, 2)),
    m.setIndex(c),
    m.computeVertexNormals(),
    m
  );
}
function X1(t) {
  const o = [],
    s = [];
  for (const i of t) {
    const [n, e, c, r] = i,
      l = i[4] || [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ];
    for (const [f, h] of [
      [n, l[0]],
      [e, l[1]],
      [c, l[2]],
      [n, l[0]],
      [c, l[2]],
      [r, l[3]],
    ])
      (o.push(...f), s.push(...h));
  }
  const a = new Dt();
  return (
    a.setAttribute('position', new J0(o, 3)),
    a.setAttribute('uv', new J0(s, 2)),
    a.computeVertexNormals(),
    a
  );
}
function Mc(t, o) {
  const {
      ox: s = 0,
      oy: a = 0,
      oz: i = 0,
      W: n,
      D: e,
      H: c,
      curl: r = 0.35,
      sweep: l = 0.9,
      gable: f = 1,
      thick: h = 0.18,
    } = o,
    d = t.low,
    u = Math.max(4, Math.round((o.nu || 12) * (d ? 0.6 : 1))),
    p = Math.max(3, Math.round((o.nv || 5) * (d ? 0.7 : 1))),
    m = Math.max(2, Math.round((o.ne || 6) * (d ? 0.6 : 1))),
    M = n / 2,
    b = e / 2,
    x = l * Math.min(M, b),
    g = f,
    y = M - b * g,
    k = (W) => c * (0.28 * W + 0.72 * W * W),
    w = (W) => {
      const H = (o0) => Math.hypot(b, c * (0.28 + 1.44 * o0));
      let n0 = 0;
      const c0 = 12;
      for (let o0 = 0; o0 < c0; o0++) {
        const e0 = (W * o0) / c0,
          s0 = (W * (o0 + 1)) / c0;
        n0 += ((s0 - e0) / 6) * (H(e0) + 4 * H((e0 + s0) / 2) + H(s0));
      }
      return n0;
    },
    S = (W, H, n0) => {
      const c0 = Fa((Math.abs(W) - (M - x)) / x),
        o0 = Fa((Math.abs(H) - (b - x)) / x);
      return c0 * c0 * o0 * o0 * (1 - n0) * (1 - n0);
    },
    A = (W, H, n0) => h * (1 - 0.45 * n0) + 0.5 * r * Math.sqrt(S(W, H, n0)),
    D = (W, H, n0, c0 = 0) => {
      const o0 = S(W, H, n0),
        e0 = 0.42 * r * o0;
      return [s + W + Math.sign(W) * e0, a + k(n0) + r * o0 - c0, i + H + Math.sign(H) * e0];
    },
    I = (W) =>
      Array.from({ length: W + 1 }, (H, n0) => {
        const c0 = (n0 / W) * 2 - 1;
        return Math.sign(c0) * Math.pow(Math.abs(c0), 0.8);
      }),
    z = (W, H) => Array.from({ length: H + 1 }, (n0, c0) => (c0 / H) * W),
    P = g < 1 ? Math.max(2, Math.round(p * g)) : p,
    v = g < 1 ? Math.max(2, p - P + 1) : 0,
    T =
      g < 1
        ? [
            ...z(g, P),
            ...z(1 - g, v)
              .slice(1)
              .map((W) => g + W),
          ]
        : z(1, p),
    L = t.art && t.art.roof ? xc(mc.tile) : _s(T0.tile),
    $ = (W) => (H, n0, c0, o0, e0, s0, d0) => {
      const b0 = W(n0);
      d0.copy(L).multiplyScalar((0.94 + 0.1 * (1 - b0)) * (0.9 + 0.12 * Math.max(0, e0)));
    },
    X = (W) => Fa((W - a) / c),
    E = 0.18 * c * (2 / (T.length - 1)) ** 2 < 0.6 * h ? 2 : 1;
  for (const W of [1, -1]) {
    const H = I(u),
      n0 = [],
      c0 = [],
      o0 = [];
    for (const B of T) {
      const G = B < g ? M - b * B : y;
      (n0.push(H.map((U) => D(G * U, W * b * (1 - B), B))),
        c0.push(H.map((U) => [(W * G * U) / Sa, w(B) / Sa])),
        o0.push(
          H.filter((U, i0) => i0 % 2 === 0 || i0 === u).map((U) =>
            D(G * U, W * b * (1 - B), B, A(G * U, W * b * (1 - B), B)),
          ),
        ));
    }
    (K0(t, de(n0, c0, new no(0, 1, W)), null, $(X), { sheet: 'tiled', plain: $(X), noShade: !0 }),
      K0(
        t,
        de(
          o0.filter((B, G) => G % E === 0 || G === o0.length - 1),
          null,
          new no(0, -1, -W * 0.2),
        ),
        null,
        T0.under,
        { noShade: !0, k: 0.8 },
      ));
    const e0 = n0[0],
      s0 = [],
      d0 = H.map((B) => A(M * B, W * b, 0));
    for (let B = 0; B < e0.length - 1; B++) {
      const G = e0[B],
        U = e0[B + 1];
      s0.push([[G[0], G[1] - d0[B], G[2]], [U[0], U[1] - d0[B + 1], U[2]], U, G]);
    }
    const b0 = X1(s0);
    (E1(b0, new no(0, 0, W)), K0(t, b0, null, T0.tileEdge, { noShade: !0 }));
  }
  const N = g < 1 ? Math.min(1, g + 0.1 / b) : 1;
  for (const W of [1, -1]) {
    const H = I(m),
      n0 = [],
      c0 = [],
      o0 = [];
    for (const B of z(N, g < 1 ? P : p)) {
      const G = b * (1 - B),
        U = W * (M - b * B);
      (n0.push(H.map((i0) => D(U, G * i0, B))),
        c0.push(H.map((i0) => [(-W * G * i0) / Sa, w(B) / Sa])),
        o0.push(
          H.filter((i0, r0) => r0 % 2 === 0 || r0 === m).map((i0) => D(U, G * i0, B, A(U, G * i0, B))),
        ));
    }
    (K0(t, de(n0, c0, new no(W, 1, 0)), null, $(X), { sheet: 'tiled', plain: $(X), noShade: !0 }),
      K0(t, de(o0, null, new no(-W * 0.2, -1, 0)), null, T0.under, { noShade: !0, k: 0.8 }));
    const e0 = n0[0],
      s0 = [],
      d0 = H.map((B) => A(W * M, b * B, 0));
    for (let B = 0; B < e0.length - 1; B++) {
      const G = e0[B],
        U = e0[B + 1];
      s0.push([[G[0], G[1] - d0[B], G[2]], [U[0], U[1] - d0[B + 1], U[2]], U, G]);
    }
    const b0 = X1(s0);
    (E1(b0, new no(W, 0, 0)), K0(t, b0, null, T0.tileEdge, { noShade: !0 }));
  }
  if (g < 1)
    for (const W of [1, -1]) {
      const H = s + W * (y - 0.1),
        n0 = [N, ...T.filter((e0) => e0 > N + 0.001)],
        c0 = [];
      for (let e0 = 0; e0 < n0.length - 1; e0++) {
        const s0 = n0[e0],
          d0 = n0[e0 + 1],
          b0 = b * (1 - s0),
          B = b * (1 - d0),
          G = a + k(s0) - 0.03,
          U = a + k(d0) - 0.03,
          i0 = (r0, p0) => [r0 / pc, (p0 - a) / pc];
        c0.push([
          [H, G, i - b0],
          [H, G, i + b0],
          [H, U, i + B],
          [H, U, i - B],
          [i0(-b0, G), i0(b0, G), i0(B, U), i0(-B, U)],
        ]);
      }
      const o0 = X1(c0);
      (E1(o0, new no(W, 0, 0)),
        K0(t, o0, null, xc(mc.gable), { sheet: 'planks', plain: T0.lac, noShade: !0, k: 0.92 }),
        K0(t, Ni, kt(H + W * 0.03, a + c - 0.42, i, Math.PI / 4, 0, 0, 0.05, 0.22, 0.22), T0.gold, {
          noShade: !0,
        }));
    }
  const q = o.ridgeW ?? 0.22,
    O = o.ridgeH ?? 0.26,
    _ = (W, H) => [W[0], W[1] + H, W[2]],
    V = g < 1 ? y : Math.max(0, M - b);
  if (V > 0.05) {
    (As(t, [s - V, a + c + O * 0.35, i], [s + V, a + c + O * 0.35, i], q, O, T0.ridge, { noShade: !0 }),
      As(t, [s - V, a + c + O * 0.88, i], [s + V, a + c + O * 0.88, i], q * 0.7, 0.07, T0.ridgeTop, {
        noShade: !0,
      }));
    for (const W of [1, -1]) {
      const H = o.orn ?? 1,
        n0 = a + c + O * 0.35,
        c0 = [s + W * (V - 0.05), n0, i],
        o0 = [s + W * (V + 0.2 * H), n0 + 0.16 * H, i],
        e0 = [s + W * (V + 0.3 * H), n0 + 0.52 * H, i];
      (As(t, c0, o0, q, O, T0.ridge, { noShade: !0 }),
        K0(t, Nl, Us([o0[0] - W * 0.06 * H, o0[1] - 0.04, i], e0, q * 1.05, O * 1.05), T0.ridge, {
          noShade: !0,
          flat: !0,
        }));
    }
    o.pearl &&
      (K0(t, new Vn(0.12, 0), kt(s, a + c + O + 0.1, i), T0.gold, { noShade: !0, flat: !0 }),
      K0(t, Yi, kt(s, a + c + O * 0.95, i, 0, 0, 0, 0.34, 0.08, 0.14), T0.goldDark, { noShade: !0 }));
  } else if (o.finial !== !1) {
    const W = [s, a + c, i],
      H = typeof o.finial == 'number' ? o.finial : 1;
    (K0(t, _o(0.1 * H, 0.15 * H, 6), kt(W[0], W[1] + 0.06 * H, W[2], 0, 0, 0, 1, 0.2 * H, 1), T0.ridge, {
      noShade: !0,
    }),
      K0(t, new Ht(0.11 * H, 6, 4), kt(W[0], W[1] + 0.25 * H, W[2]), T0.gold, { noShade: !0 }),
      K0(t, new vt(0.045 * H, 0.22 * H, 6), kt(W[0], W[1] + 0.44 * H, W[2]), T0.gold, { noShade: !0 }));
  }
  const R = g < 1 ? g : 1,
    F = d ? 2 : o.hipSeg || 4;
  for (const W of [1, -1])
    for (const H of [1, -1]) {
      const n0 = [];
      for (let b0 = 0; b0 <= F; b0++) {
        const B = R * (1 - b0 / F);
        n0.push(_(D(W * (M - b * B), H * b * (1 - B), B), O * 0.18));
      }
      for (let b0 = 0; b0 < F; b0++) As(t, n0[b0], n0[b0 + 1], q * 0.8, O * 0.8, T0.ridge, { noShade: !0 });
      const c0 = n0[F],
        o0 = W * Math.SQRT1_2,
        e0 = H * Math.SQRT1_2,
        s0 = o.tip ?? 1,
        d0 = [c0[0] + o0 * 0.26 * s0, c0[1] + 0.34 * s0, c0[2] + e0 * 0.26 * s0];
      if (
        (K0(
          t,
          Nl,
          Us([c0[0] - o0 * 0.08, c0[1] - 0.03, c0[2] - e0 * 0.08], d0, q * 0.8, O * 0.75),
          T0.ridge,
          { noShade: !0, flat: !0 },
        ),
        g < 1)
      ) {
        const b0 = [],
          B = T.filter((G) => G >= g - 1e-6);
        for (const G of [...B].reverse()) b0.push(_(D(W * y, H * b * (1 - G), G), O * 0.18));
        for (let G = 0; G < b0.length - 1; G++)
          As(t, b0[G], b0[G + 1], q * 0.75, O * 0.75, T0.ridge, { noShade: !0 });
      }
    }
  return { ys: k, hw: M, hd: b, Pt: D };
}
function E1(t, o) {
  const s = t.attributes.normal;
  if (!s || !s.count || s.getX(0) * o.x + s.getY(0) * o.y + s.getZ(0) * o.z >= 0) return;
  const a = t.attributes.position,
    i = t.attributes.uv;
  for (let n = 0; n < a.count; n += 3)
    for (const e of [a, i])
      if (e)
        for (let c = 0; c < e.itemSize; c++) {
          const r = (n + 1) * e.itemSize + c,
            l = (n + 2) * e.itemSize + c,
            f = e.array[r];
          ((e.array[r] = e.array[l]), (e.array[l] = f));
        }
  t.computeVertexNormals();
}
function Gr(t, o, s, a, i, n, e = {}) {
  const c = t.low ? 6 : 8;
  (e.base !== !1 && Z0(t, n * 2.9, 0.12, n * 2.9, o, a + 0.06, s, T0.stoneLight, { k: 0.95 }),
    K0(t, _o(n * 0.96, n, c, !0), kt(o, (a + i) / 2, s, 0, 0, 0, 1, i - a, 1), e.col ?? T0.lac),
    e.collar !== !1 &&
      K0(t, _o(n * 1.12, n * 1.12, c, !0), kt(o, i - (e.collarAt ?? 0.3), s, 0, 0, 0, 1, 0.07, 1), T0.gold));
}
function Pa(t, o, s, a, i, n, e, c = 1) {
  if (t.low || !t.seen(n, e)) return;
  const r = 0.42 * c;
  (Z0(t, 0.2 * c, 0.14 * c, r, o + n * r * 0.3, s + 0.07 * c, a + e * r * 0.3, T0.tealDark),
    Z0(t, 0.64 * c, 0.1 * c, 0.12 * c, o, s + 0.19 * c, a, T0.teal),
    Z0(t, 0.15 * c, 0.1 * c, 0.15 * c, o + n * r * 0.62, s + 0.19 * c, a + e * r * 0.62, T0.gold));
}
function U5(t, o, s, a, i, n, e = 1) {
  const c = a + e * 0.06,
    r = 0.08;
  if (
    (Z0(t, i + 2 * r, r, 0.12, o, s + n / 2 + r / 2, c, T0.lacDark),
    Z0(t, i + 2 * r, r, 0.12, o, s - n / 2 - r / 2, c, T0.lacDark),
    Z0(t, r, n, 0.12, o - i / 2 - r / 2, s, c, T0.lacDark),
    Z0(t, r, n, 0.12, o + i / 2 + r / 2, s, c, T0.lacDark),
    Z0(t, i + 0.34, 0.06, 0.18, o, s - n / 2 - r - 0.03, a + e * 0.08, T0.lac),
    t.low)
  )
    return;
  const l = a + e * 0.1;
  for (const f of [-0.3, 0, 0.3]) Z0(t, 0.03, n, 0.03, o + f * i, s, l, T0.lattice, { noShade: !0, k: 0.8 });
  for (const f of [-0.22, 0.22]) Z0(t, i, 0.03, 0.03, o, s + f * n, l, T0.lattice, { noShade: !0, k: 0.8 });
}
function Q5(t, o, s, a, i, n) {
  const c = n * 0.05;
  (K0(t, new Wl(i, 8), kt(o + n * 0.015, s, a, 0, (n * Math.PI) / 2, 0), T0.backing, { noShade: !0 }),
    K0(t, new Ji(i - 0.02, i + 0.11, 8, 1), kt(o + c, s, a, 0, (n * Math.PI) / 2, 0), T0.lacDark),
    !t.low &&
      (Z0(t, 0.03, i * 2, 0.03, o + c, s, a, T0.lattice, { noShade: !0 }),
      Z0(t, 0.03, 0.03, i * 2, o + c, s, a, T0.lattice, { noShade: !0 }),
      Z0(t, 0.03, i * 1.4, 0.03, o + c, s, a - i * 0.45, T0.lattice, { noShade: !0 }),
      Z0(t, 0.03, i * 1.4, 0.03, o + c, s, a + i * 0.45, T0.lattice, { noShade: !0 })));
}
function J5(t, o, s) {
  const a = Lc(t, o, s, 0);
  a.shade = (r, l) => (Math.abs(l) < 0.7 ? 0.84 + 0.16 * Ge(0, 1.2, r) : l > 0 ? 1.04 : 0.8);
  const i = 5,
    n = 1.9;
  for (const r of [-i, -n, n, i]) {
    const l = Math.abs(r) === n,
      f = l ? 6.15 : 4.95,
      h = l ? 0.27 : 0.25;
    if (
      (Z0(a, 0.86, 0.22, 0.86, r, 0.11, 0, T0.stoneDark),
      K0(
        a,
        Zs(
          [
            [0.36, 0],
            [0.42, 0.15],
            [0.32, 0.4],
            [0, 0.4],
          ],
          a.low ? 6 : 8,
        ),
        kt(r, 0.22, 0, 0, Math.PI / 8),
        T0.stone,
        { k: 1 },
      ),
      K0(a, _o(h * 0.96, h, a.low ? 6 : 10, !0), kt(r, (0.6 + f) / 2, 0, 0, 0, 0, 1, f - 0.6, 1), T0.lac),
      K0(a, _o(h * 1.12, h * 1.12, 10, !0), kt(r, 0.66, 0, 0, 0, 0, 1, 0.1, 1), T0.gold),
      a.low || K0(a, _o(h * 1.1, h * 1.1, 10, !0), kt(r, 3.78, 0, 0, 0, 0, 1, 0.08, 1), T0.gold),
      !a.low)
    )
      for (const d of [1, -1])
        a.seen(0, d) &&
          (Z0(a, 0.26, 0.42, 0.42, r, 0.43, d * 0.5, T0.stone),
          K0(a, _o(0.24, 0.24, 8), kt(r, 0.86, d * 0.48, 0, 0, Math.PI / 2, 1, 0.24, 1), T0.stoneLight));
  }
  const e = 4.08;
  Z0(a, 10.7, 0.32, 0.34, 0, e, 0, T0.lac);
  for (const r of [-1, 1]) Z0(a, 10.5, 0.035, 0.36, 0, e + r * 0.13, 0, T0.gold);
  for (const r of [-1, 1]) Z0(a, 0.1, 0.34, 0.36, r * 5.37, e, 0, T0.goldDark);
  for (const r of [-1, 1]) {
    const l = r * 3.45;
    (Z0(a, 3, 0.26, 0.16, l, e + 0.29, 0, T0.tealDark), Z0(a, 3.1, 0.08, 0.3, l, e + 0.46, 0, T0.lacDark));
    for (const f of [-1, 0, 1])
      (Pa(a, l + f * 0.95, e + 0.5, 0, 'x', 0, 1, 0.8), Pa(a, l + f * 0.95, e + 0.5, 0, 'x', 0, -1, 0.8));
    (Mc(a, {
      ox: l,
      oy: 4.9,
      W: 3.9,
      D: 1.55,
      H: 0.78,
      curl: 0.3,
      sweep: 0.95,
      nu: 7,
      nv: 4,
      ne: 3,
      thick: 0.11,
      ridgeW: 0.17,
      ridgeH: 0.18,
      orn: 0.75,
      tip: 0.8,
      hipSeg: 3,
    }),
      No(a, [l, e - 0.1, 0.17], [l, e - 0.1, 0.5], 0.04, 0.04, 2761760, { noShade: !0 }),
      No(a, [l, e - 0.1, 0.46], [l, 3.78, 0.45], 0.022, 0.022, 2760728, { noShade: !0 }));
  }
  Z0(a, 2.66, 1.36, 0.08, 0, 4.85, 0.2, T0.lacDark);
  for (const r of [-1, 1]) Z0(a, 2.74, 0.08, 0.12, 0, 4.85 + r * 0.66, 0.22, T0.gold);
  for (const r of [-1, 1]) Z0(a, 0.08, 1.4, 0.12, r * 1.36, 4.85, 0.22, T0.gold);
  for (const r of [-1, 1]) Z0(a, 0.42, 1.2, 0.14, r * 1.62, 4.85, 0, T0.tealDark);
  const c = 5.72;
  Z0(a, 4.6, 0.3, 0.34, 0, c, 0, T0.lac);
  for (const r of [-1, 1]) Z0(a, 4.4, 0.035, 0.36, 0, c + r * 0.12, 0, T0.gold);
  Z0(a, 4.5, 0.08, 0.36, 0, c + 0.19, 0, T0.lacDark);
  for (const r of [-1.8, -0.9, 0, 0.9, 1.8])
    (Pa(a, r, c + 0.23, 0, 'x', 0, 1, 0.85), Pa(a, r, c + 0.23, 0, 'x', 0, -1, 0.85));
  return (
    Mc(a, {
      pearl: !0,
      ox: 0,
      oy: 6.18,
      W: 5.5,
      D: 1.7,
      H: 0.98,
      curl: 0.36,
      sweep: 0.95,
      nu: 10,
      nv: 4,
      ne: 3,
      thick: 0.12,
      ridgeW: 0.2,
      ridgeH: 0.24,
      orn: 1,
      tip: 0.9,
      hipSeg: 3,
    }),
    a.out
  );
}
function K5(t, o, s, a = 7, i = 4.4) {
  const n = Lc(t, o, s, 0),
    e = a / 2,
    c = i / 2,
    r = 0.5,
    l = 3.22,
    f = 3.5;
  ((n.shade = (p, m) =>
    m > 0.7 ? 1.05 : m < -0.7 ? 0.7 : (1 - 0.3 * Ge(2.2, 3.4, p)) * (0.86 + 0.14 * Ge(0.1, 1.2, p))),
    Z0(n, a + 0.6, 0.26, i + 0.6, 0, 0.13, 0, T0.stoneDark),
    Z0(n, a + 0.34, 0.24, i + 0.34, 0, 0.38, 0, T0.stone),
    Z0(n, a + 0.4, 0.04, i + 0.4, 0, 0.49, 0, T0.stoneLight),
    Z0(n, 1.9, 0.22, 0.4, 0, 0.11, c + 0.48, T0.stone));
  const h = l - r;
  if (
    (Z0(n, a, h, i, 0, r + h / 2, 0, T0.plaster),
    Z0(n, a + 0.02, 0.62, i + 0.02, 0, r + 0.31, 0, T0.dado),
    Z0(n, a + 0.06, 0.07, i + 0.06, 0, r + 0.65, 0, T0.lacDark),
    Z0(n, a + 0.06, 0.09, i + 0.06, 0, 2.66, 0, T0.lac),
    Z0(n, a + 0.2, 0.26, i + 0.2, 0, 3, 0, T0.lac),
    !n.low)
  )
    for (const p of [-1, 1]) Z0(n, a + 0.24, 0.03, i + 0.24, 0, 3 + p * 0.1, 0, T0.gold);
  Z0(n, a + 0.34, 0.08, i + 0.34, 0, 3.17, 0, T0.tealDark);
  const d = [
    [-e, c],
    [e, c],
    [-e, -c],
    [e, -c],
    [-1.6, c],
    [1.6, c],
    [-1.6, -c],
    [1.6, -c],
  ];
  for (const [p, m] of d)
    Gr(n, p, m, r, l, Math.abs(p) === e && Math.abs(m) === c ? 0.19 : 0.16, {
      collarAt: 0.42,
      collar: n.seen(0, Math.sign(m)) || n.seen(Math.sign(p), 0),
    });
  const u = c;
  (Z0(n, 0.13, 2.08, 0.16, -0.83, r + 1.04, u + 0.04, T0.lacDark),
    Z0(n, 0.13, 2.08, 0.16, 0.83, r + 1.04, u + 0.04, T0.lacDark),
    Z0(n, 1.9, 0.16, 0.18, 0, r + 2.12, u + 0.05, T0.lacDark),
    Z0(n, 1.66, 0.08, 0.2, 0, r + 0.04, u + 0.06, T0.stoneDark));
  for (const p of [-1, 1])
    K0(n, _i(0.76, 2, 0.05, pc), kt(p * 0.385, r + 1.04, u + 0.03), xc(mc.plank), {
      sheet: 'planks',
      plain: T0.door,
    });
  if ((Z0(n, 0.02, 2, 0.06, 0, r + 1.04, u + 0.04, T0.lattice), !n.low)) {
    for (const p of [-1, 1])
      (K0(n, _o(0.07, 0.07, 6), kt(p * 0.45, r + 2.12, u + 0.16, Math.PI / 2, 0, 0, 1, 0.08, 1), T0.gold),
        Z0(n, 0.1, 0.1, 0.03, p * 0.12, r + 1.05, u + 0.065, T0.gold, {}, 0));
    for (const p of [-1, 1]) Z0(n, 1.5, 0.04, 0.02, 0, r + 1.04 + p * 0.62, u + 0.06, T0.goldDark);
  }
  for (const p of [-1, 1]) U5(n, p * 2.6, 2, c, 0.92, 0.72, 1);
  for (const p of [-1, 1]) n.seen(p, 0) && Q5(n, p * e, 1.9, 0, 0.42, p);
  return (
    n.low || Z0(n, a + 0.22, 0.11, 0.02, 0, 3, c + 0.105, T0.teal),
    Mc(n, {
      oy: f,
      W: a + 1.5,
      D: i + 1.1,
      H: 2,
      curl: 0.42,
      sweep: 0.9,
      gable: 0.5,
      nu: 10,
      nv: 5,
      ne: 5,
      thick: 0.13,
      hipSeg: 3,
    }),
    n.out
  );
}
function tu(t, o, s, a, i, n) {
  const e = Lc(t, o, s, a);
  ((e.shade = (S, A) =>
    A < -0.7
      ? 0.72
      : Math.abs(A) < 0.7
        ? (0.82 + 0.18 * Ge(0, 0.9, S)) * (1 - 0.18 * Ge(1.6, 2.5, S))
        : 1.04),
    Z0(e, 2.46, 0.1, 0.8, 0, 0.05, -0.02, T0.woodDark),
    Z0(e, 2.4, 0.78, 0.74, 0, 0.47, -0.02, T0.lacDark),
    K0(e, _i(2.18, 0.56, 0.04, pc), kt(0, 0.47, -0.4), xc(mc.plank), {
      sheet: 'planks',
      plain: T0.door,
      k: 0.9,
    }));
  for (const S of [-1.17, 1.17]) Z0(e, 0.1, 0.78, 0.1, S, 0.47, -0.4, T0.lac);
  (Z0(e, 2.36, 0.06, 0.08, 0, 0.8, -0.41, T0.gold, { k: 0.9 }),
    Z0(e, 2.64, 0.07, 0.96, 0, 0.895, -0.02, T0.woodLight));
  const c = 2.5,
    r = 2.9,
    l = -0.88,
    f = 0.72,
    h = 1.5,
    d = (S) => c + ((S - l) / (f - l)) * (r - c);
  for (const [S, A] of [
    [-1.35, -0.55],
    [1.35, -0.55],
    [-1.35, 0.62],
    [1.35, 0.62],
  ])
    (Gr(e, S, A, 0, d(A) - 0.03, 0.065, { base: !1, collar: !1 }),
      K0(e, new Ht(0.06, 6, 3), kt(S, d(A) + 0.03, A), T0.gold));
  for (const S of [l + 0.04, f - 0.04])
    No(e, [-h, d(S) - 0.04, S], [h, d(S) - 0.04, S], 0.07, 0.07, T0.woodDark);
  for (const S of [-1.35, 1.35])
    No(e, [S, d(l) - 0.06, l + 0.05], [S, d(f) - 0.06, f - 0.05], 0.06, 0.06, T0.woodDark);
  const u = new X0(0.73, 0.62, 0.47),
    p = (S, A) => {
      const D = _s(S % 2 ? T0.cream : i);
      return A ? D : new X0(D.r / u.r, D.g / u.g, D.b / u.b).multiplyScalar(S % 2 ? 0.95 : 1.05);
    },
    m = 10,
    M = e.low ? 2 : 3,
    b = 0.06,
    x = (S, A) =>
      d(A) +
      0.02 -
      b * Math.sin((Math.PI * (A - l)) / (f - l)) * (0.6 + 0.4 * Math.cos((S / h) * Math.PI * 0.5)),
    g = [],
    y = (S) => S[0].map((A, D) => S.map((I) => I[D]));
  for (let S = 0; S < m; S++) {
    const A = -h + (2 * h * S) / m,
      D = -h + (2 * h * (S + 1)) / m,
      I = [],
      z = [];
    for (let $ = 0; $ <= M; $++) {
      const X = l + ((f - l) * $) / M,
        E = vs[0] + ((vs[1] - vs[0]) * $) / M;
      (I.push([
        [A, x(A, X), X],
        [D, x(D, X), X],
      ]),
        z.push([
          [oe[0], E],
          [oe[1], E],
        ]));
    }
    K0(e, de(I, z, new no(0, 1, 0)), null, p(S, !1), { sheet: 'cloth', plain: p(S, !0), noShade: !0 });
    const P = e.low ? 2 : 3,
      v = [],
      T = [],
      C = l - 0.015,
      L = x(A, l) + 0.01;
    for (let $ = 0; $ <= P; $++) {
      const X = $ / P,
        E = A + (D - A) * X,
        N = L - 0.09 - 0.1 * Math.sin(Math.PI * X);
      (v.push([
        [E, L, C],
        [E, N, C],
      ]),
        T.push([
          [oe[0] + (oe[1] - oe[0]) * X, vs[0]],
          [oe[0] + (oe[1] - oe[0]) * X, vs[0] - (L - N) / 2.4],
        ]),
        ($ < P || S === m - 1) &&
          g.push([
            [E, L, C + 0.01],
            [E, N, C + 0.01],
          ]));
    }
    K0(e, de(y(v), y(T), new no(0, 0, -1)), null, p(S, !1), {
      sheet: 'cloth',
      plain: p(S, !0),
      noShade: !0,
      k: 0.92,
    });
  }
  const k = _s(i).lerp(_s(T0.cream), 0.4),
    w = [0, 0.5, 1].map((S) => {
      const A = l + (f - l) * S;
      return Array.from({ length: m + 1 }, (D, I) => {
        const z = -h + (2 * h * I) / m;
        return [z, x(z, A) - 0.03, A];
      });
    });
  (K0(e, de(w, null, new no(0, -1, 0)), null, k, { noShade: !0, k: 0.6 }),
    K0(e, de(y(g), null, new no(0, 0, 1)), null, k, { noShade: !0, k: 0.6 }),
    No(e, [-h - 0.02, d(l) + 0.03, l - 0.02], [h + 0.02, d(l) + 0.03, l - 0.02], 0.05, 0.05, T0.gold, {
      noShade: !0,
    }));
  for (const S of [-1.3, 1.3])
    No(e, [S, x(S, -0.78) - 0.02, -0.78], [S, 2.2, -0.78], 0.02, 0.02, 2760728, { noShade: !0 });
  return (ou(e, n, 0.93), e.out);
}
function ou(t, o, s) {
  const a = !t.low;
  if (o === 'herb') {
    const i = Zs(
      [
        [0, 0],
        [0.1, 0],
        [0.15, 0.09],
        [0.14, 0.22],
        [0.07, 0.29],
        [0.075, 0.33],
        [0, 0.33],
      ],
      6,
    );
    if (
      (K0(t, i, kt(-0.85, s, 0.05), 8016438),
      K0(t, i, kt(-0.5, s, 0.12, 0, 0, 0, 0.8), 9416858),
      K0(t, _o(0.27, 0.23, 10, !0), kt(0.15, s + 0.05, -0.05, 0, 0, 0, 1, 0.1, 1), 11569746),
      K0(t, new Ht(0.25, 6, 3), kt(0.15, s + 0.08, -0.05, 0, 0, 0, 1, 0.35, 1), 7313992),
      K0(t, _o(0.22, 0.19, 10, !0), kt(0.75, s + 0.05, 0.05, 0, 0, 0, 1, 0.1, 1), 11569746),
      K0(t, new Ht(0.2, 6, 3), kt(0.75, s + 0.08, 0.05, 0, 0, 0, 1, 0.4, 1), 12601418),
      a)
    )
      for (const [n, e] of [
        [-0.75, 0.24],
        [-0.2, 0.2],
        [0.35, 0.26],
        [0.85, 0.2],
      ])
        K0(t, new vt(0.05, e, 5), kt(n, 2.43 - e / 2 - 0.04, -0.83, Math.PI, 0, 0), 7304262, { flat: !0 });
  } else if (o === 'book') {
    const i = [3099242, 8006186, 4020794, 6969914, 3099242, 8006186];
    [
      [-0.85, 4],
      [-0.45, 2],
      [0.85, 3],
    ].forEach(([n, e], c) => {
      for (let r = 0; r < e; r++)
        Z0(
          t,
          0.34,
          0.06,
          0.24,
          n,
          s + 0.03 + r * 0.065,
          0.02 * (r % 2),
          i[(c * 2 + r) % i.length],
          {},
          0.12 * (r % 3) - 0.1,
        );
    });
    for (const n of [-1, 1])
      K0(t, Ni, kt(0.12 + n * 0.14, s + 0.04, -0.12, 0, 0, n * 0.14, 0.28, 0.03, 0.34), 15129792);
    if (a)
      for (const [n, e, c] of [
        [0.45, 0.12, 0.05],
        [0.55, 0, 0.05],
        [0.5, 0.06, 0.13],
      ])
        K0(t, _o(0.05, 0.05, 6), kt(n, s + c, e, 0, 0.3, Math.PI / 2, 1, 0.5, 1), 14733992);
  } else if (o === 'arms') {
    Z0(t, 1.3, 0.05, 0.3, -0.25, s + 0.025, 0.12, T0.woodDark);
    for (const i of [-0.8, 0.3]) Z0(t, 0.06, 0.48, 0.06, i, s + 0.26, 0.12, T0.woodDark);
    for (let i = 0; i < 3; i++) {
      const n = s + 0.16 + i * 0.13,
        e = 0.12 - 0.05;
      (Z0(t, 1.05, 0.035, 0.012, -0.2, n, e, 13226714, { noShade: !0 }),
        Z0(t, 0.04, 0.12, 0.05, -0.75, n, e, T0.gold),
        Z0(t, 0.2, 0.04, 0.04, -0.87, n, e, i === 1 ? T0.lacDark : 2761248));
    }
    (a &&
      (No(t, [1.42, 0, 0.3], [1.42, 2.2, 0.48], 0.04, 0.04, T0.woodDark),
      K0(t, new vt(0.05, 1, 5), Us([1.42, 2.2, 0.48], [1.42, 2.48, 0.5], 1, 1), 13226714),
      No(t, [1.3, 0, 0.12], [1.45, 2, 0.36], 0.04, 0.04, T0.woodDark),
      Z0(t, 0.03, 0.26, 0.18, 1.45, 1.95, 0.36, 11844804, { noShade: !0 })),
      Z0(t, 0.36, 0.22, 0.26, 0.75, s + 0.11, -0.05, 6967360));
  }
}
function nu(t, o, s) {
  const a = Lc(t, o, s, 0);
  a.shade = (c, r) =>
    r < -0.7 ? 0.72 : Math.abs(r) < 0.7 ? (0.82 + 0.18 * Ge(0, 0.9, c)) * (1 - 0.15 * Ge(1.8, 2.5, c)) : 1.04;
  const i = 1.12,
    n = 2.48;
  Z0(a, 2.8, 0.08, 2.8, 0, 0.04, 0, T0.stone, { k: 0.95 });
  for (const c of [-1, 1])
    for (const r of [-1, 1]) Gr(a, c * i, r * i, 0.08, n, 0.075, { collarAt: 0.16, base: !1 });
  for (const [c, r] of [
    [
      [-i, -i],
      [i, -i],
    ],
    [
      [i, -i],
      [i, i],
    ],
    [
      [i, i],
      [-i, i],
    ],
    [
      [-i, i],
      [-i, -i],
    ],
  ]) {
    No(a, [c[0], n - 0.1, c[1]], [r[0], n - 0.1, r[1]], 0.1, 0.16, T0.lac);
    const l = (c[0] + r[0]) / 2,
      f = (c[1] + r[1]) / 2,
      h = c[1] === r[1];
    if (!a.low && a.seen(h ? 0 : Math.sign(l), h ? Math.sign(f) : 0)) {
      for (const d of [-0.6, 0, 0.6]) {
        const u = h ? l + d * i : l,
          p = h ? f : f + d * i;
        No(a, [u, n - 0.18, p], [u, n - 0.36, p], 0.03, 0.03, T0.lacDark);
      }
      No(
        a,
        h ? [-i, n - 0.36, f] : [l, n - 0.36, -i],
        h ? [i, n - 0.36, f] : [l, n - 0.36, i],
        0.03,
        0.03,
        T0.lacDark,
      );
    }
  }
  (Mc(a, {
    oy: 2.52,
    W: 3,
    D: 3,
    H: 0.98,
    curl: 0.34,
    sweep: 0.85,
    nu: 6,
    nv: 3,
    ne: 6,
    thick: 0.1,
    ridgeW: 0.12,
    ridgeH: 0.12,
    tip: 0.9,
    hipSeg: 4,
    finial: 0.8,
  }),
    K0(a, _o(0.62, 0.62, 10), kt(0, 0.8, 0, 0, 0, 0, 1, 0.08, 1), T0.woodLight),
    K0(
      a,
      Zs(
        [
          [0, 0],
          [0.22, 0],
          [0.1, 0.1],
          [0.09, 0.76],
        ],
        6,
      ),
      kt(0, 0, 0),
      T0.woodDark,
    ),
    K0(
      a,
      Zs(
        [
          [0, 0],
          [0.1, 0],
          [0.15, 0.08],
          [0.12, 0.17],
          [0.05, 0.2],
          [0, 0.23],
        ],
        6,
      ),
      kt(0.05, 0.84, -0.05),
      6255208,
    ),
    No(a, [0.17, 0.92, -0.05], [0.29, 1, -0.05], 0.03, 0.03, 6255208),
    K0(a, new Ht(0.035, 6, 4), kt(0.05, 1.09, -0.05), T0.gold));
  for (const [c, r] of [
    [-0.3, 0.2],
    [0.3, 0.25],
    [-0.15, -0.35],
  ])
    K0(a, _o(0.05, 0.04, 6), kt(c, 0.875, r, 0, 0, 0, 1, 0.07, 1), 15261900);
  const e = Zs(
    [
      [0.22, 0],
      [0.3, 0.2],
      [0.26, 0.45],
      [0, 0.45],
    ],
    6,
  );
  for (const c of [0, 2.1, 4.2]) K0(a, e, kt(Math.cos(c) * 1.2, 0, Math.sin(c) * 1.2), T0.wood);
  Z0(a, 1.9, 0.07, 0.36, 0, 0.46, -i + 0.05, T0.woodLight);
  for (const c of [-0.8, 0.8]) Z0(a, 0.08, 0.42, 0.3, c, 0.25, -i + 0.05, T0.woodDark);
  return (No(a, [0.95, 2.62, 0.95], [0.95, 2.32, 0.95], 0.02, 0.02, 2760728, { noShade: !0 }), a.out);
}
const oa = h2.hoason,
  Q0 = d2,
  Cn = oa.KING_SPOTS,
  Se = oa.CAMPS,
  bc = oa.SHOPS,
  Dn = oa.HERO_SPAWN,
  Zi = oa.NPC_SPOTS,
  Ct = u2,
  za = 3.5,
  W0 = Math.PI * 2,
  to = 16.8,
  wc = Q0.maxX - Q0.minX,
  yc = Q0.maxZ - Q0.minZ,
  q1 = (wc * yc) / 1e3,
  eu = 2 * (wc + yc),
  lr = 1.5,
  su = [8309610, 15257434, 15768126, 14833482, 11561688],
  ke = p2.map((t) => Math.atan2(t.sz, t.sx)),
  Gl = 0.2,
  au = (t, o) => {
    let s = Math.abs(t - o) % W0;
    return s > Math.PI ? W0 - s : s;
  };
function Ls(t, o, s = [0, 0, 0, 0]) {
  const a = Math.atan2(o, t);
  let i = 0;
  for (let n = 0; n < 4; n++) {
    const e = au(a, ke[n]),
      c = Math.max(0, Math.min(1, (Math.PI / 4 + Gl - e) / (2 * Gl)));
    ((s[n] = c * c * (3 - 2 * c)), (i += s[n]));
  }
  for (let n = 0; n < 4; n++) s[n] /= i || 1;
  return s;
}
const Eo = (t, o) => {
    const s = Ls(t, o);
    let a = 0;
    for (let i = 1; i < 4; i++) s[i] > s[a] && (a = i);
    return a;
  },
  N1 = [
    {
      a: [128, 176, 92],
      b: [104, 156, 78],
      dots: [
        [242, 186, 204],
        [252, 226, 232],
        [220, 150, 176],
      ],
    },
    {
      a: [78, 146, 66],
      b: [60, 124, 56],
      dots: [
        [246, 222, 96],
        [250, 250, 236],
        [214, 92, 110],
      ],
    },
    {
      a: [184, 142, 78],
      b: [160, 116, 62],
      dots: [
        [196, 74, 40],
        [222, 128, 46],
        [236, 182, 70],
      ],
    },
    {
      a: [232, 238, 244],
      b: [204, 216, 230],
      dots: [
        [178, 194, 214],
        [246, 250, 252],
        [190, 60, 64],
      ],
    },
  ],
  va = [186, 178, 160],
  Ts = [150, 142, 126];
function cu(t, o = 5192234, s = !1, a = 1) {
  const i = [{ g: new st(0.17, 0.27, 2.2, 6), m: k0([0, 1.1, 0]), c: o }];
  (i.push({ g: Jt(0.07, 0.1, 5), m: Qt([0, 1.5, 0], [0.8, 2.4, 0.3]), c: o }),
    i.push({ g: Jt(0.07, 0.1, 5), m: Qt([0, 1.7, 0], [-0.7, 2.5, -0.3]), c: o }));
  const n = [
      [0, 3, 0, 1.35],
      [0.85, 2.55, 0.35, 0.95],
      [-0.75, 2.65, -0.25, 1],
      [0.1, 2.4, -0.8, 0.85],
    ],
    e = new X0(15659766);
  return (
    n.forEach(([c, r, l, f], h) => {
      const d = new X0(t[h % t.length]),
        u = new X0(t[(h + 1) % t.length]);
      i.push({
        g: new Vn(f, 0),
        m: k0([c, r, l], [0.3, c + a, 0.2]),
        f: (p, m, M, b, x, g, y, k) => {
          s && x > 0.6 && ho(y, h, 9) < 0.8 ? k.copy(e) : k.copy(ho(y, h, (a * 7) | 0) < 0.25 ? u : d);
        },
      });
    }),
    zo(i)
  );
}
function ru(t, o = 2, s = !1) {
  const a = tt(o),
    i = 4074022,
    n = [],
    e = [
      [0, 0, 0],
      [0.25, 1.2, 0.1],
      [-0.15, 2.1, -0.1],
      [0.2, 2.8, 0.15],
    ];
  for (let l = 0; l < e.length - 1; l++)
    n.push({ g: Jt(0.12 - l * 0.025, 0.2 - l * 0.03, 5), m: Qt(e[l], e[l + 1]), c: i });
  const c = [
      [1.3, 2.6, 0.4],
      [-1.2, 2.9, -0.2],
      [0.4, 3.4, -0.9],
      [-0.3, 3.5, 0.9],
      [0.9, 3.3, -0.2],
    ],
    r = new X0(15659766);
  return (
    c.forEach((l, f) => {
      n.push({ g: Jt(0.04, 0.08, 4), m: Qt(e[1 + (f % 2)], l), c: i });
      const h = new X0(t[f % t.length]),
        d = new X0(t[(f + 1) % t.length]),
        u = 0.75 + a() * 0.35;
      n.push({
        g: new Vn(u, 0),
        m: k0(l, [a(), a(), a()], [1, 0.8, 1]),
        f: (p, m, M, b, x, g, y, k) => {
          s && x > 0.65 ? k.copy(r) : k.copy(ho(y, f, o) < 0.3 ? d : h);
        },
      });
    }),
    zo(n)
  );
}
function lu(t = 3) {
  const o = tt(t),
    s = [];
  for (let a = 0; a < 7; a++) {
    const i = o() * W0,
      n = o() * 0.7,
      e = Math.cos(i) * n,
      c = Math.sin(i) * n,
      r = 3.6 + o() * 2.2,
      l = [e + (o() - 0.5) * 0.6, r, c + (o() - 0.5) * 0.6];
    s.push({ g: Jt(0.07, 0.08, 5), m: Qt([e, 0, c], l), c: a % 2 ? 7313980 : 6130228 });
    for (let f = 0; f < 3; f++) {
      const h = r * (0.55 + f * 0.17);
      s.push({
        g: new vt(0.42, 0.9, 4),
        m: k0(
          [e + (l[0] - e) * (h / r), h, c + (l[2] - c) * (h / r)],
          [Math.PI / 2 + (o() - 0.5), o() * W0, 0],
          [1, 1, 0.35],
        ),
        c: f % 2 ? 5212730 : 6989382,
      });
    }
  }
  return zo(s);
}
function iu(t, o = 4, s = !1) {
  const a = tt(o),
    i = [],
    n = new X0(15659766);
  for (let e = 0; e < 4; e++) {
    const c = new X0(t[e % t.length]);
    i.push({
      g: new Vn(0.45 + a() * 0.25, 0),
      m: k0([(a() - 0.5) * 0.9, 0.35 + a() * 0.2, (a() - 0.5) * 0.9], [a(), a(), a()]),
      f: (r, l, f, h, d, u, p, m) => {
        m.copy(s && d > 0.55 ? n : c);
      },
    });
  }
  return zo(i);
}
function Yl(t, o, s = 1, a = 16765562) {
  return [
    { g: nt(0.7 * s, 0.25 * s, 0.7 * s), m: k0([t, 0.12 * s, o]), c: 9077880 },
    { g: new st(0.16 * s, 0.2 * s, 0.9 * s, 6), m: k0([t, 0.7 * s, o]), c: 10854290 },
    { g: nt(0.55 * s, 0.45 * s, 0.55 * s), m: k0([t, 1.38 * s, o]), c: 10854290 },
    { g: nt(0.34 * s, 0.26 * s, 0.6 * s), m: k0([t, 1.38 * s, o]), c: a },
    { g: new vt(0.62 * s, 0.4 * s, 4), m: k0([t, 1.8 * s, o], [0, Math.PI / 4, 0]), c: 9077880 },
    { g: new Ht(0.1 * s, 6, 4), m: k0([t, 2.05 * s, o]), c: 9077880 },
  ];
}
function os(t, o, s, a, i, n, e = 0, c = 3813162) {
  const r = [],
    l = (h, d) => [t + Math.cos(e) * h + Math.sin(e) * d, o - Math.sin(e) * h + Math.cos(e) * d],
    f = new vt(1, 1, 4, 1);
  (f.rotateY(Math.PI / 4),
    r.push({ g: f, m: k0([t, i + a * 0.28, o], [0, e, 0], [s * 0.78, a * 0.56, a * 0.78]), c: n }),
    r.push({ g: nt(s * 0.62, 0.16, 0.2), m: k0([t, i + a * 0.56, o], [0, e, 0]), c }));
  for (const [h, d] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const [u, p] = l(h * s * 0.53, d * a * 0.53);
    r.push({ g: new vt(0.12, 0.55, 4), m: k0([u, i + 0.2, p], [d * 0.6, e, -h * 0.6]), c });
  }
  return r;
}
function _l(t = [3, 1.5, 0.4], o = 1) {
  const s = new le(),
    a = new wo(new vt(0.28 * o, 0.85 * o, 6), new cs({ color: new X0(...t) }));
  a.position.y = 0.4 * o;
  const i = new wo(
    new vt(0.15 * o, 0.55 * o, 5),
    new cs({ color: new X0(t[0] * 1.3, t[1] * 1.5, t[2] * 1.6) }),
  );
  return ((i.position.y = 0.3 * o), s.add(a, i), s);
}
let ee = null,
  fu = null,
  ir = null;
async function Tu() {
  typeof Image > 'u' ||
    ([ee, ir] = await Promise.all([
      r2(Zr),
      Zr &&
        Vi(() => import('./twilight-CTE5NF0u.js'), __vite__mapDeps([0, 1, 2, 3, 4, 5, 6, 7, 8])).then((t) =>
          t.loadSummit(),
        ),
    ]));
}
function Iu(t, o = {}) {
  let s = ['high', 'mid', 'low'].includes(o.tier) ? o.tier : 'high';
  const a = new le();
  a.name = 'hoason';
  const i = o.chibiPhone || o.cinderPhone ? w2(o.cinderPhone) : null,
    n = (j) => (i ? i.landscape(j) : j),
    e = (...j) => {
      const l0 = sa(...j);
      return i ? i.instances(l0) : l0;
    };
  t.add(a);
  const c = Tn(16777215, { vertexColors: !0 }),
    r = [],
    l = [],
    f = 8,
    h = new Map(),
    d = (j, l0) => (j + 1024) * 4096 + (l0 + 1024),
    u = (j, l0, Y) => {
      const J = { x: j, z: l0, r: Y };
      r.push(J);
      for (let t0 = Math.floor((j - Y) / f); t0 <= Math.floor((j + Y) / f); t0++)
        for (let u0 = Math.floor((l0 - Y) / f); u0 <= Math.floor((l0 + Y) / f); u0++) {
          const Z = d(t0, u0);
          let Q = h.get(Z);
          (Q || h.set(Z, (Q = [])), Q.push(J));
        }
    },
    p = (j, l0, Y, J = 0) => {
      const t0 = Y + J;
      for (let u0 = Math.floor((j - t0) / f); u0 <= Math.floor((j + t0) / f); u0++)
        for (let Z = Math.floor((l0 - t0) / f); Z <= Math.floor((l0 + t0) / f); Z++) {
          const Q = h.get(d(u0, Z));
          if (Q) {
            for (const m0 of Q) if (Math.hypot(j - m0.x, l0 - m0.z) < m0.r + t0) return !0;
          }
        }
      return !1;
    },
    m = (j, l0, Y, J) => l.push({ minX: j, maxX: l0, minZ: Y, maxZ: J }),
    M = tt(1990),
    b = [],
    x = [],
    g = [],
    y = [],
    k = o.look || M2(),
    w = !!k.art && !!ee,
    S = w && ir ? ir(a, k, o.cinderPhone) : null,
    A = w ? V5 : { leafTreeGeo: cu, blossomGeo: ru, bambooGeo: lu, bushGeo: iu, pineGeo: m2 },
    D = [],
    I = [];
  let z = null,
    P = k.shaft;
  const v = (j, l0, Y, J, t0) => {
      k.lamps > 0 && D.push({ x: j, y: l0, z: Y, radius: J, power: t0 * k.lamps, gate: !1 });
    },
    T = (j, l0) => {
      k.lamps > 0 && I.push({ g: j, m: l0, c: 16777215 });
    },
    C = (j, l0, Y) => {
      (T(nt(0.36 * Y, 0.28 * Y, 0.62 * Y), k0([j, 1.38 * Y, l0])),
        T(nt(0.62 * Y, 0.28 * Y, 0.36 * Y), k0([j, 1.38 * Y, l0])),
        v(j, 1.38 * Y, l0, 3.9 * Y, 1));
    },
    L = (j, l0, Y, J, t0, u0) => {
      (T(new Ht(J, 8, 6), k0([j, l0, Y], 0, [1, 1.3, 1])), v(j, l0, Y, t0, u0));
    },
    $ = [],
    X = [];
  for (const j of Se) $.push({ x: j.x, z: j.z, r: j.r + 4.6, grass: j.r + 1.2 });
  for (const j of Cn) $.push({ x: j.x, z: j.z, r: j.r + 3.6 });
  for (const j of ea) $.push({ x: j.x, z: j.z, r: j.r + 1.5 });
  ($.push({ x: Ct.x, z: Ct.z, r: to + 4 }),
    X.push({ minX: Lo.minX - 2, maxX: Lo.maxX + 2, minZ: Lo.minZ - 2, maxZ: Lo.maxZ + 2 }));
  const E = (j, l0, Y, J) => {
      const t0 = J[0] - Y[0],
        u0 = J[1] - Y[1],
        Z = t0 * t0 + u0 * u0 || 1,
        Q = Math.max(0, Math.min(1, ((j - Y[0]) * t0 + (l0 - Y[1]) * u0) / Z));
      return Math.hypot(j - Y[0] - t0 * Q, l0 - Y[1] - u0 * Q);
    },
    N = (j, l0) => {
      let Y = 1 / 0;
      for (const J of Is)
        for (let t0 = 0; t0 < J.length - 1; t0++) Y = Math.min(Y, E(j, l0, J[t0], J[t0 + 1]));
      return Y;
    },
    q = (j, l0, Y = 0) => j > Q0.minX + Y && j < Q0.maxX - Y && l0 > Q0.minZ + Y && l0 < Q0.maxZ - Y,
    O = (j, l0, Y) =>
      $.some((J) => Math.hypot(j - J.x, l0 - J.z) < J.r + Y) ||
      X.some((J) => j > J.minX - Y && j < J.maxX + Y && l0 > J.minZ - Y && l0 < J.maxZ + Y) ||
      N(j, l0) < 2.4 + Y
        ? !1
        : !p(j, l0, Y, 0.3),
    _ = (j, l0, Y) =>
      !q(j, l0, 1 + Y) ||
      N(j, l0) < 2 + Y ||
      Se.some((J) => Math.hypot(j - J.x, l0 - J.z) < J.r + lr + Y) ||
      Cn.some((J) => Math.hypot(j - J.x, l0 - J.z) < J.r + 3.6 + Y) ||
      ea.some((J) => Math.hypot(j - J.x, l0 - J.z) < J.r + 1.5 + Y) ||
      Math.hypot(j - Ct.x, l0 - Ct.z) < to + 4 + Y ||
      X.some((J) => j > J.minX - Y && j < J.maxX + Y && l0 > J.minZ - Y && l0 < J.maxZ + Y)
        ? !1
        : !p(j, l0, Y, 0.2),
    V = Q0.minX - za,
    R = Q0.maxX + za,
    F = Q0.minZ - za,
    W = Q0.maxZ + za,
    H = R - V,
    n0 = W - F;
  let c0 = null,
    o0 = null;
  const e0 = s0();
  function s0() {
    const j = Math.max(1024, Math.min(4096, o.groundPx || 2048)),
      l0 = Math.round((j * n0) / H),
      Y = j / H,
      J = (K) => (K - V) * Y,
      t0 = (K) => (K - F) * Y,
      u0 = Hn(j, l0),
      Z = u0.getContext('2d'),
      Q = {
        W: j,
        H: l0,
        PX: Y,
        GX0: V,
        GZ0: F,
        GW: H,
        GH: n0,
        makeCanvas: Hn,
        tiles: w ? (fu ||= C2(Hn, 512)) : null,
        art: w ? ee : null,
        weights: Ls,
        rng: tt,
        hash2: ho,
      },
      m0 = D2(Z, Q);
    if (m0) $2(Z, Q, Q0);
    else {
      const a0 = Math.round((256 * n0) / H),
        f0 = Hn(256, a0),
        h0 = f0.getContext('2d'),
        P0 = h0.createImageData ? h0.createImageData(256, a0) : null;
      if (P0) {
        const M0 = [0, 0, 0, 0];
        for (let A0 = 0; A0 < a0; A0++)
          for (let D0 = 0; D0 < 256; D0++) {
            const N0 = V + ((D0 + 0.5) / 256) * H,
              _0 = F + ((A0 + 0.5) / a0) * n0;
            Ls(N0, _0, M0);
            const pt = ho(D0 >> 1, A0 >> 1, 5) * 0.6 + ho(D0, A0, 6) * 0.4;
            let Pt = 0,
              Vt = 0,
              _t = 0;
            for (let $o = 0; $o < 4; $o++) {
              if (!M0[$o]) continue;
              const xn = N1[$o];
              ((Pt += M0[$o] * (xn.a[0] + (xn.b[0] - xn.a[0]) * pt)),
                (Vt += M0[$o] * (xn.a[1] + (xn.b[1] - xn.a[1]) * pt)),
                (_t += M0[$o] * (xn.a[2] + (xn.b[2] - xn.a[2]) * pt)));
            }
            const Po = Math.max(Q0.minX + 1 - N0, N0 - Q0.maxX + 1, Q0.minZ + 1 - _0, _0 - Q0.maxZ + 1);
            if (Po > 0) {
              const $o = Math.min(1, Po / 3);
              ((Pt += (132 - Pt) * $o), (Vt += (126 - Vt) * $o), (_t += (118 - _t) * $o));
            }
            const bs = (A0 * 256 + D0) * 4;
            ((P0.data[bs] = Pt), (P0.data[bs + 1] = Vt), (P0.data[bs + 2] = _t), (P0.data[bs + 3] = 255));
          }
        h0.putImageData(P0, 0, 0);
      }
      ((Z.imageSmoothingEnabled = !0), Z.drawImage(f0, 0, 0, j, l0));
    }
    const w0 = (K, a0 = 1) => `rgba(${K[0] | 0},${K[1] | 0},${K[2] | 0},${a0})`,
      x0 = tt(77),
      g0 = (H * n0) / 1e3;
    for (let K = 0, a0 = Math.round(203 * g0); K < a0; K++) {
      const f0 = V + x0() * H,
        h0 = F + x0() * n0,
        P0 = Eo(f0, h0),
        M0 = N1[P0];
      ((Z.fillStyle = w0(M0.b, m0 ? 0.16 : 0.35)),
        Z.beginPath(),
        Z.ellipse(J(f0), t0(h0), (0.4 + x0() * 1.2) * Y, (0.3 + x0() * 0.8) * Y, x0() * 3, 0, W0),
        Z.fill());
    }
    for (let K = 0, a0 = Math.round(701 * g0); K < a0; K++) {
      const f0 = V + x0() * H,
        h0 = F + x0() * n0,
        P0 = Eo(f0, h0),
        M0 = N1[P0];
      if (P0 === 3 && x0() < 0.93) continue;
      const A0 = M0.dots[(x0() * M0.dots.length) | 0];
      Z.fillStyle = w0(A0, 0.9);
      const D0 = (P0 === 2 ? 0.16 : 0.09) * Y * (0.7 + x0() * 0.8);
      (Z.beginPath(), Z.ellipse(J(f0), t0(h0), D0, D0 * 0.6, x0() * 3, 0, W0), Z.fill());
    }
    for (let K = 0, a0 = Math.round(20.3 * g0); K < a0; K++) {
      const f0 = V + x0() * H * 0.6,
        h0 = F + x0() * n0 * 0.6;
      Eo(f0, h0) === 3 &&
        ((Z.fillStyle = 'rgba(176,196,222,0.28)'),
        Z.beginPath(),
        Z.ellipse(J(f0), t0(h0), (1.5 + x0() * 3) * Y, (0.6 + x0() * 1.2) * Y, -0.5 + x0() * 0.3, 0, W0),
        Z.fill());
    }
    for (const K of Se) {
      const a0 = K.season,
        f0 = a0 === 3 ? [196, 204, 214] : a0 === 2 ? [150, 112, 70] : [128, 118, 84],
        h0 = Z.createRadialGradient(J(K.x), t0(K.z), 0, J(K.x), t0(K.z), (K.r + 1.5) * Y);
      if (
        (h0.addColorStop(0, w0(f0, 0.85)),
        h0.addColorStop(0.7, w0(f0, 0.55)),
        h0.addColorStop(1, w0(f0, 0)),
        (Z.fillStyle = h0),
        Z.beginPath(),
        Z.arc(J(K.x), t0(K.z), (K.r + 1.5) * Y, 0, W0),
        Z.fill(),
        K.look === 'pond')
      ) {
        const P0 = ho(K.x | 0, K.z | 0, 8) * 3,
          M0 = K.r * 0.62;
        if (w) kl(Z, { X: J, Y: t0, PX: Y }, { x: K.x, z: K.z, rx: M0, rz: M0 * 0.78, turn: P0, season: a0 });
        else {
          const A0 = Z.createRadialGradient(J(K.x), t0(K.z), 0, J(K.x), t0(K.z), M0 * Y);
          (a0 === 3
            ? (A0.addColorStop(0, '#c4dcee'),
              A0.addColorStop(0.85, '#a8c8e0'),
              A0.addColorStop(1, 'rgba(232,240,246,0.6)'))
            : (A0.addColorStop(0, 'rgba(84,110,96,0.95)'),
              A0.addColorStop(0.8, 'rgba(98,116,88,0.9)'),
              A0.addColorStop(1, 'rgba(110,104,76,0.4)')),
            (Z.fillStyle = A0),
            Z.beginPath(),
            Z.ellipse(J(K.x), t0(K.z), M0 * Y, M0 * 0.78 * Y, P0, 0, W0),
            Z.fill());
        }
      }
    }
    const v0 = [0, 0, 0, 0],
      I0 = [
        [136, 165, 92],
        [64, 108, 53],
        [170, 119, 68],
        [208, 216, 236],
      ],
      C0 = {
        X: J,
        Y: t0,
        PX: Y,
        art: w ? ee : null,
        rng: tt,
        grass: (K, a0) => {
          Ls(K, a0, v0);
          const f0 = [0, 0, 0];
          for (let h0 = 0; h0 < 4; h0++) for (let P0 = 0; P0 < 3; P0++) f0[P0] += v0[h0] * I0[h0][P0];
          return f0;
        },
      };
    if (w) for (const K of Is) J2(Z, C0, K, 3.2);
    else {
      const K = (a0, f0) => {
        ((Z.lineCap = 'round'),
          (Z.lineJoin = 'round'),
          (Z.strokeStyle = w0(Ts, 0.9)),
          (Z.lineWidth = (f0 + 0.5) * Y),
          Z.beginPath(),
          a0.forEach(([h0, P0], M0) => (M0 ? Z.lineTo(J(h0), t0(P0)) : Z.moveTo(J(h0), t0(P0)))),
          Z.stroke(),
          (Z.strokeStyle = w0(va)),
          (Z.lineWidth = f0 * Y),
          Z.stroke(),
          (Z.strokeStyle = w0(Ts, 0.75)),
          (Z.lineWidth = 0.08 * Y));
        for (let h0 = 0; h0 < a0.length - 1; h0++) {
          const [P0, M0] = a0[h0],
            [A0, D0] = a0[h0 + 1],
            N0 = Math.hypot(A0 - P0, D0 - M0),
            _0 = (A0 - P0) / N0,
            pt = (D0 - M0) / N0;
          for (let Pt = 0.6; Pt < N0; Pt += 1.2) {
            const Vt = P0 + _0 * Pt,
              _t = M0 + pt * Pt,
              Po = (ho(h0, (Pt * 10) | 0, 3) - 0.5) * 0.3;
            (Z.beginPath(),
              Z.moveTo(J(Vt - (pt * f0) / 2 + _0 * Po), t0(_t + (_0 * f0) / 2 + pt * Po)),
              Z.lineTo(J(Vt + (pt * f0) / 2 + _0 * Po), t0(_t - (_0 * f0) / 2 + pt * Po)),
              Z.stroke());
          }
        }
      };
      for (const a0 of Is) K(a0, 3.2);
    }
    if (w) Q2(Z, C0, Lo);
    else {
      const K = Lo;
      ((Z.fillStyle = w0(Ts)),
        Z.fillRect(
          J(K.minX - 0.4),
          t0(K.minZ - 0.4),
          (K.maxX - K.minX + 0.8) * Y,
          (K.maxZ - K.minZ + 0.8) * Y,
        ));
      for (let a0 = K.minZ; a0 < K.maxZ; a0 += 1.5)
        for (let f0 = K.minX + ((a0 / 1.5) & 1 ? 0 : 0.9); f0 < K.maxX; f0 += 1.8) {
          const h0 = 0.9 + ho((f0 * 10) | 0, (a0 * 10) | 0, 1) * 0.15,
            P0 = [va[0] * h0, va[1] * h0, va[2] * h0];
          Z.fillStyle = w0(P0);
          const M0 = Math.min(K.maxX, f0 + 1.8);
          Z.fillRect(
            J(Math.max(K.minX, f0)) + 1,
            t0(a0) + 1,
            (M0 - Math.max(K.minX, f0)) * Y - 2,
            1.5 * Y - 2,
          );
        }
    }
    if (w) for (const K of Cn) U2(Z, C0, K);
    else
      for (const K of Cn) {
        const a0 = [
          [214, 170, 182],
          [196, 150, 112],
          [200, 160, 104],
          [196, 210, 226],
        ][K.season];
        ((Z.fillStyle = w0(Ts)),
          Z.beginPath(),
          Z.arc(J(K.x), t0(K.z), (K.r + 2.6) * Y, 0, W0),
          Z.fill(),
          (Z.fillStyle = w0(a0)),
          Z.beginPath(),
          Z.arc(J(K.x), t0(K.z), (K.r + 2.2) * Y, 0, W0),
          Z.fill(),
          (Z.strokeStyle = w0(Ts, 0.8)),
          (Z.lineWidth = 0.1 * Y));
        for (let f0 = 1.6; f0 < K.r + 2.2; f0 += 1.6)
          (Z.beginPath(), Z.arc(J(K.x), t0(K.z), f0 * Y, 0, W0), Z.stroke());
        for (let f0 = 0; f0 < 16; f0++) {
          const h0 = (f0 / 16) * W0;
          (Z.beginPath(),
            Z.moveTo(J(K.x + Math.cos(h0) * 1.6), t0(K.z + Math.sin(h0) * 1.6)),
            Z.lineTo(J(K.x + Math.cos(h0) * (K.r + 2.2)), t0(K.z + Math.sin(h0) * (K.r + 2.2))),
            Z.stroke());
        }
      }
    for (const K of ea)
      if (K.kind === 'ice' && S)
        kl(Z, { X: J, Y: t0, PX: Y }, { x: K.x, z: K.z, rx: K.r, rz: K.r * 0.8, turn: 0.4, season: 3 });
      else if (K.kind === 'ice') {
        const a0 = Z.createRadialGradient(J(K.x), t0(K.z), 0, J(K.x), t0(K.z), K.r * Y);
        (a0.addColorStop(0, '#cfe4f2'),
          a0.addColorStop(0.8, '#b4d2e8'),
          a0.addColorStop(1, '#e8f0f6'),
          (Z.fillStyle = a0),
          Z.beginPath(),
          Z.ellipse(J(K.x), t0(K.z), K.r * Y, K.r * 0.8 * Y, 0.4, 0, W0),
          Z.fill(),
          (Z.strokeStyle = 'rgba(255,255,255,0.7)'),
          (Z.lineWidth = 0.06 * Y));
        for (let f0 = 0; f0 < 9; f0++) {
          const h0 = x0() * W0,
            P0 = x0() * K.r * 0.8;
          (Z.beginPath(),
            Z.moveTo(J(K.x), t0(K.z)),
            Z.lineTo(J(K.x + Math.cos(h0) * P0), t0(K.z + Math.sin(h0) * P0 * 0.8)),
            Z.stroke());
        }
      } else
        S ||
          ((Z.fillStyle = '#6f6a52'),
          Z.beginPath(),
          Z.arc(J(K.x), t0(K.z), (K.r + 0.9) * Y, 0, W0),
          Z.fill());
    if (w) {
      const K = { x: Ct.x, z: Ct.z, plat: to, ring: Ct.r, seasonA: ke };
      H2(Z, C0, K);
      const a0 = 2 * (to + 1),
        f0 = j >= 3072 ? 2048 : 1024,
        h0 = f0 / a0,
        P0 = Ct.x - a0 / 2,
        M0 = Ct.z - a0 / 2,
        A0 = Hn(f0, f0),
        D0 = A0.getContext('2d');
      ((D0.fillStyle = '#5c544b'), D0.fillRect(0, 0, f0, f0));
      const N0 = (pt) => (pt - P0) * h0,
        _0 = (pt) => (pt - M0) * h0;
      (uf(D0, { ...C0, X: N0, Y: _0, PX: h0 }, K),
        (o0 = { canvas: A0, g: D0, X: N0, Y: _0, PX: h0, side: a0, x0: P0, z0: M0 }));
    } else {
      const K = J(Ct.x),
        a0 = t0(Ct.z),
        f0 = (M0) => {
          Z.beginPath();
          for (let A0 = 0; A0 <= 8; A0++) {
            const D0 = (A0 / 8) * W0 + Math.PI / 8;
            Z[A0 ? 'lineTo' : 'moveTo'](K + Math.cos(D0) * M0 * Y, a0 + Math.sin(D0) * M0 * Y);
          }
          Z.closePath();
        };
      (f0(to + 0.9),
        (Z.fillStyle = w0([104, 98, 90])),
        Z.fill(),
        f0(to + 0.35),
        (Z.fillStyle = w0([160, 152, 138])),
        Z.fill(),
        f0(to),
        (Z.fillStyle = w0([200, 192, 176])),
        Z.fill(),
        (Z.strokeStyle = w0([152, 144, 130], 0.9)),
        (Z.lineWidth = 0.09 * Y));
      for (let M0 = 4.4; M0 < to; M0 += 1.8) (f0(M0), Z.stroke());
      for (let M0 = 0; M0 < 24; M0++) {
        const A0 = (M0 / 24) * W0;
        (Z.beginPath(),
          Z.moveTo(K + Math.cos(A0) * 4.4 * Y, a0 + Math.sin(A0) * 4.4 * Y),
          Z.lineTo(K + Math.cos(A0) * to * Y, a0 + Math.sin(A0) * to * Y),
          Z.stroke());
      }
      ((Z.strokeStyle = 'rgba(92,80,70,0.8)'),
        (Z.lineWidth = 0.18 * Y),
        Z.beginPath(),
        Z.arc(K, a0, 5.4 * Y, 0, W0),
        Z.stroke(),
        Z.beginPath(),
        Z.arc(K, a0, 10 * Y, 0, W0),
        Z.stroke());
      const h0 = ['#d98aa4', '#5b9a54', '#c7672e', '#8fb2d8'];
      for (let M0 = 0; M0 < 4; M0++)
        ((Z.strokeStyle = 'rgba(80,66,56,0.9)'),
          (Z.lineWidth = 1.15 * Y),
          Z.beginPath(),
          Z.arc(K, a0, 13 * Y, ke[M0] - Math.PI / 4 + 0.05, ke[M0] + Math.PI / 4 - 0.05),
          Z.stroke(),
          (Z.strokeStyle = h0[M0]),
          (Z.lineWidth = 0.85 * Y),
          Z.beginPath(),
          Z.arc(K, a0, 13 * Y, ke[M0] - Math.PI / 4 + 0.06, ke[M0] + Math.PI / 4 - 0.06),
          Z.stroke());
      Z.fillStyle = '#d4a03c';
      for (let M0 = 0; M0 < 4; M0++) {
        const A0 = ke[M0] + Math.PI / 4;
        (Z.beginPath(),
          Z.arc(K + Math.cos(A0) * 13 * Y, a0 + Math.sin(A0) * 13 * Y, 0.55 * Y, 0, W0),
          Z.fill());
      }
      Z.fillStyle = 'rgba(58,48,42,0.85)';
      const P0 = [7, 0, 5, 2, 6, 1, 4, 3];
      for (let M0 = 0; M0 < 8; M0++) {
        const A0 = (M0 / 8) * W0,
          D0 = K + Math.cos(A0) * 7.7 * Y,
          N0 = a0 + Math.sin(A0) * 7.7 * Y;
        (Z.save(), Z.translate(D0, N0), Z.rotate(A0 + Math.PI / 2));
        for (let _0 = 0; _0 < 3; _0++) {
          const pt = (P0[M0] >> _0) & 1,
            Pt = (_0 - 1) * 0.5 * Y,
            Vt = 1.9 * Y,
            _t = 0.28 * Y;
          pt
            ? (Z.fillRect(-Vt / 2, Pt - _t / 2, Vt * 0.42, _t),
              Z.fillRect(Vt * 0.08, Pt - _t / 2, Vt * 0.42, _t))
            : Z.fillRect(-Vt / 2, Pt - _t / 2, Vt, _t);
        }
        Z.restore();
      }
      ((Z.fillStyle = 'rgba(70,62,54,0.35)'),
        Z.beginPath(),
        Z.arc(K, a0, 4 * Y, 0, W0),
        Z.fill(),
        (Z.strokeStyle = 'rgba(70,60,50,0.25)'),
        (Z.lineWidth = 0.35 * Y),
        Z.setLineDash([1 * Y, 1 * Y]),
        Z.beginPath(),
        Z.arc(K, a0, (Ct.r + 0.5) * Y, 0, W0),
        Z.stroke(),
        Z.setLineDash([]));
    }
    c0 = { g: Z, X: J, Y: t0, PX: Y };
    const L0 = Ve(u0, !1);
    return ((L0.anisotropy = 8), L0);
  }
  const d0 = Tn(16777215, { map: e0 }),
    b0 = new wo(new Pe(H, n0).rotateX(-Math.PI / 2), d0);
  (b0.position.set((V + R) / 2, 0, (F + W) / 2),
    (b0.receiveShadow = !0),
    (b0.name = 'ground'),
    i && ((d0.defines[o.cinderPhone ? 'WINTER_PLAIN' : 'FIN_PAVING'] = 1), (b0.renderOrder = 0.5)),
    a.add(b0));
  let B = null;
  if (o0) {
    const { side: j, x0: l0, z0: Y } = o0,
      J = to + 0.9,
      t0 = [],
      u0 = [],
      Z = (w0, x0) => {
        (t0.push(w0, 0, x0), u0.push((w0 - l0) / j, 1 - (x0 - Y) / j));
      };
    for (let w0 = 0; w0 < 8; w0++) {
      const x0 = (w0 / 8) * W0 + Math.PI / 8,
        g0 = ((w0 + 1) / 8) * W0 + Math.PI / 8;
      (Z(Ct.x, Ct.z),
        Z(Ct.x + Math.cos(g0) * J, Ct.z + Math.sin(g0) * J),
        Z(Ct.x + Math.cos(x0) * J, Ct.z + Math.sin(x0) * J));
    }
    const Q = new Dt();
    (Q.setAttribute('position', new J0(t0, 3)),
      Q.setAttribute('uv', new J0(u0, 2)),
      Q.computeVertexNormals(),
      (B = Ve(o0.canvas, !1)),
      (B.anisotropy = 8));
    const m0 = new wo(Q, Tn(16777215, { map: B }));
    ((m0.position.y = 0.007),
      (m0.receiveShadow = !0),
      (m0.name = 'platformFloor'),
      i &&
        ((m0.material.defines[o.cinderPhone ? 'WINTER_PLAIN' : 'FIN_PAVING'] = 1), (m0.renderOrder = 0.45)),
      a.add(m0));
  }
  {
    const j = [],
      l0 = tt(31),
      Y = [
        [V, F],
        [R, F],
        [R, W],
        [V, W],
      ];
    for (let Q = 0; Q < 4; Q++) {
      const [m0, w0] = Y[Q],
        [x0, g0] = Y[(Q + 1) % 4],
        v0 = Math.hypot(x0 - m0, g0 - w0),
        I0 = (x0 - m0) / v0,
        C0 = (g0 - w0) / v0,
        L0 = C0,
        K = -I0;
      for (let a0 = 0; a0 < v0; a0 += 2.6) {
        const f0 = m0 + I0 * a0,
          h0 = w0 + C0 * a0,
          P0 = Ls(f0, h0),
          M0 = P0[3] > 0.5,
          A0 = 9 + l0() * 10,
          D0 = 0.8 + l0() * 1.6;
        if (S) {
          const Vt = $n(Math.round(a0 * 13) + Q, 'slate', 'low', M0 ? 'snow' : 'bare'),
            _t = Vt.attributes.position;
          for (let Po = 0; Po < _t.count; Po++) _t.getY(Po) < 0 && _t.setY(Po, _t.getY(Po) * A0);
          (Vt.computeVertexNormals(),
            j.push({
              g: Vt,
              m: k0(
                [f0 + L0 * D0 * 0.58, -0.69 - l0() * 0.47, h0 + K * D0 * 0.58],
                [0, l0() * W0, 0],
                [2.14 + l0() * 0.65, 1.6, 1.97 + l0() * 0.5],
              ),
            }));
          continue;
        }
        const N0 = new X0(M0 ? 9278108 : 8222574),
          _0 = new X0(M0 ? 7172990 : 6249043),
          pt = new X0(M0 ? 15659766 : P0[2] > 0.5 ? 11766350 : P0[0] > 0.5 ? 8827486 : 6199884),
          Pt = new Oe(1, 0);
        j.push({
          g: Pt,
          flat: !0,
          m: k0(
            [f0 + L0 * D0, -A0 * 0.45, h0 + K * D0],
            [l0(), l0() * 3, l0()],
            [1.8 + l0() * 0.8, A0 * 0.55, 1.6 + l0() * 0.8],
          ),
          f: (Vt, _t, Po, bs, $o, xn, Wi, Fi) => {
            Fi.copy($o > 0.75 ? pt : Wi % 3 ? N0 : _0);
          },
        });
      }
    }
    const J = S ? new wo(zo(j), S.rockMaterial) : sa(zo(j), c, [{ p: [0, 0, 0] }], { outline: We }, 0);
    if (
      (J.traverse((Q) => {
        Q.castShadow = !1;
      }),
      a.add(n(J)),
      w)
    )
      ((z = L2({
        look: k,
        hours: [ws.dusk, ws.night],
        GW: H,
        GH: n0,
        rng: tt,
        tier: s,
        mist: !!S,
        sun: k.sunAt || [-20, 35, 12],
      })),
        a.add(z.group));
    else {
      const Q = new wo(new Pe(900, 900).rotateX(-Math.PI / 2), new cs({ color: k.sea }));
      ((Q.position.y = -16), a.add(Q));
      const m0 = new Vn(1, 1),
        w0 = Tn(16777215, { emissive: new X0(k.puff) }),
        x0 = [];
      for (let I0 = 0, C0 = Math.round(0.325 * (H + n0)); I0 < C0; I0++) {
        const L0 = l0() * W0,
          K = H / 2 + 8 + l0() * 26,
          a0 = n0 / 2 + 8 + l0() * 26,
          f0 = Math.cos(L0) * K,
          h0 = Math.sin(L0) * a0;
        x0.push({
          p: [f0, -6 - l0() * 8, h0],
          s: [6 + l0() * 7, 2 + l0() * 2.5, 5 + l0() * 6],
          r: [0, l0() * 3, 0],
        });
      }
      const g0 = new Zl(m0, w0, x0.length),
        v0 = new Ol();
      (x0.forEach((I0, C0) => {
        (v0.position.set(...I0.p),
          v0.scale.set(...I0.s),
          v0.rotation.set(...I0.r),
          v0.updateMatrix(),
          g0.setMatrixAt(C0, v0.matrix));
      }),
        (g0.castShadow = !1),
        a.add(g0));
    }
    const t0 = [],
      u0 = Math.sqrt(wc * yc) / 162;
    for (const [Q, m0, w0, x0] of [
      [-0.46, -2.5, 92, 42],
      [0.62, -2.76, 76, 36],
      [-1.86, -1.59, 84, 44],
      [-2.32, 0.17, 66, 36],
      [1.55, -2.33, 60, 32],
      [-1.48, -2.83, 72, 34],
    ]) {
      const g0 = (Q * wc) / 2,
        v0 = (m0 * yc) / 2,
        I0 = w0 * u0,
        C0 = x0 * u0,
        L0 = new vt(C0, I0, 7, 3),
        K = L0.attributes.position;
      for (let M0 = 0; M0 < K.count; M0++) {
        const A0 = K.getY(M0);
        if (A0 < I0 / 2 - 0.01) {
          const D0 = 0.8 + ho(M0, I0 | 0, 4) * 0.4;
          K.setXYZ(M0, K.getX(M0) * D0, A0, K.getZ(M0) * D0);
        }
      }
      const a0 = new X0(9080992),
        f0 = new X0(7765132),
        h0 = new X0(15922680),
        P0 = new X0(5139038);
      t0.push({
        g: L0,
        flat: !0,
        m: k0([g0, I0 / 2 - 20, v0], [0, g0 * 0.1, 0]),
        f: (M0, A0, D0, N0, _0, pt, Pt, Vt) => {
          const _t = (A0 - (I0 / 2 - 20 - I0 / 2)) / I0;
          Vt.copy(_t > 0.72 ? h0 : _t < 0.3 ? P0 : Pt % 2 ? a0 : f0);
        },
      });
    }
    const Z = new wo(zo(t0), c);
    ((Z.castShadow = !1), a.add(Z));
  }
  const G = [[], [], [], [], []],
    U = (j, l0) =>
      Math.hypot(j, l0) < to + 6 || (j > Lo.minX - 6 && j < Lo.maxX + 6 && l0 < Lo.maxZ + 4) ? 4 : Eo(j, l0),
    i0 = [],
    r0 = (j, l0, Y) => {
      const J = G[U(j, l0)];
      for (const t0 of Y) (S && t0.g.userData.fieldstone ? i0 : J).push(t0);
    },
    p0 = { art: w ? ee : null, tier: s, dark: !!S },
    y0 = { stone: [], paving: [], tent: [], stripe: [], door: [], roof: [], mud: [], snow: [] },
    S0 = (j, l0, Y) => {
      r0(l0, Y, j.items);
      for (const J in y0) j[J] && y0[J].push(...j[J]);
    },
    $0 = [14256804, 6003284, 13068078, 9417432];
  {
    if (w) S0(Lf(p0, S == null ? void 0 : S.mountBlade), 0, 0);
    else {
      const Y = (Z, Q, m0, w0) => ({
          g: new st(Z, Z * 1.03, Q, 8),
          m: k0([0, m0 + Q / 2, 0], [0, Math.PI / 8, 0]),
          c: w0,
        }),
        J = [
          Y(3.6, 0.32, 0, 8683124),
          Y(3, 0.32, 0.32, 10722447),
          Y(2.4, 0.32, 0.64, 12235684),
          ...[
            [3.6, 0.28],
            [3, 0.6],
            [2.4, 0.92],
          ].map(([Z, Q]) => ({
            g: new st(Z + 0.05, Z + 0.06, 0.07, 8),
            m: k0([0, Q, 0], [0, Math.PI / 8, 0]),
            c: wt.gold,
          })),
          {
            g: new Oe(1, 0),
            flat: !0,
            m: k0([0, 1.35, 0], [0.15, 0.4, 0.05], [1.7, 0.95, 1.5]),
            f: (Z, Q, m0, w0, x0, g0, v0, I0) => {
              I0.set(x0 > 0.8 ? 10130570 : v0 % 3 ? 8157038 : 6512472);
            },
          },
        ],
        t0 = [
          { g: nt(0.95, 5.4, 0.16), m: k0([0, 2.7, 0]), c: 14213352 },
          { g: nt(0.2, 5, 0.2), m: k0([0, 2.9, 0]), c: 10003632 },
          { g: nt(0.98, 0.12, 0.18), m: k0([0, 5.35, 0]), c: 12108492 },
          { g: nt(2.5, 0.34, 0.44), m: k0([0, 5.6, 0]), c: wt.gold },
          { g: new vt(0.2, 0.55, 5), m: k0([1.35, 5.78, 0], [0, 0, -0.5]), c: wt.gold },
          { g: new vt(0.2, 0.55, 5), m: k0([-1.35, 5.78, 0], [0, 0, 0.5]), c: wt.gold },
          { g: new Ht(0.2, 8, 6), m: k0([0, 5.6, 0.24]), c: 12595246 },
          { g: new Ht(0.2, 8, 6), m: k0([0, 5.6, -0.24]), c: 12595246 },
          { g: new st(0.17, 0.17, 1.5, 8), m: k0([0, 6.52, 0]), c: 8003354 },
          ...[6, 6.35, 6.7, 7.05].map((Z) => ({
            g: new st(0.2, 0.2, 0.07, 8),
            m: k0([0, Z, 0]),
            c: wt.goldDark,
          })),
          { g: new Vn(0.32, 0), m: k0([0, 7.45, 0]), c: wt.gold },
          { g: Jt(0.04, 0.04, 4), m: Qt([0, 7.3, 0], [0.45, 6.6, 0.1]), c: 11545126 },
          { g: new vt(0.16, 0.7, 6), m: k0([0.5, 6.25, 0.12], [0, 0, 0.1]), c: 12595246 },
        ],
        u0 = k0([0, 1.05, 0], [0.05, 0.62, 0.07]);
      for (const Z of t0) (Z.m.premultiply(u0), J.push(Z));
      r0(0, 0, J);
    }
    u(0, 0, 3.7);
    {
      const Y = w ? new st(1, 1.9, 11, 16, 3, !0) : new st(1.1, 2.4, 11, 16, 1, !0);
      if (w) {
        const t0 = Y.attributes.position,
          u0 = new Float32Array(t0.count * 3);
        for (let Z = 0; Z < t0.count; Z++) {
          const Q = Math.max(0, Math.min(1, (t0.getY(Z) + 5.5 - 0.6) / 5));
          u0.fill(0.04 + 0.96 * Q * Q, Z * 3, Z * 3 + 3);
        }
        Y.setAttribute('color', new At(u0, 3));
      }
      const J = new wo(
        Y,
        new cs({
          color: new X0(1, 0.82, 0.45),
          transparent: !0,
          opacity: 0.13,
          blending: Ki,
          depthWrite: !1,
          side: Ba,
          vertexColors: w,
        }),
      );
      (J.position.set(0, 5.5, 0),
        (J.renderOrder = 5),
        S == null || S.bladeLight(J),
        a.add(J),
        g.push((t0) => {
          ((J.material.opacity = P + Math.sin(t0 * 1.4) * 0.04), (J.rotation.y = t0 * 0.2));
        }));
    }
    for (let Y = 0; Y < 12; Y++) {
      const J = (Y / 12) * W0 + Math.PI / 12,
        t0 = Math.cos(J) * (to + 3.4),
        u0 = Math.sin(J) * (to + 3.4);
      if (N(t0, u0) < 2.8) continue;
      const Z = $0[Eo(t0, u0)];
      (w
        ? S0(Vf(p0, t0, u0, J, Eo(t0, u0), Z), t0, u0)
        : r0(t0, u0, [
            { g: nt(1.5, 0.45, 1.5), m: k0([t0, 0.22, u0], [0, J, 0]), c: 9077880 },
            { g: nt(1.25, 0.2, 1.25), m: k0([t0, 0.55, u0], [0, J, 0]), c: 10788240 },
            { g: new st(0.5, 0.56, 3.4, 8), m: k0([t0, 2.35, u0]), c: 11775131 },
            { g: new st(0.53, 0.53, 0.5, 8), m: k0([t0, 3.4, u0]), c: 11023915 },
            { g: new st(0.56, 0.56, 0.08, 8), m: k0([t0, 3.68, u0]), c: wt.gold },
            { g: nt(1.3, 0.34, 1.3), m: k0([t0, 4.2, u0], [0, J, 0]), c: 9077880 },
            { g: new vt(0.62, 0.6, 4), m: k0([t0, 4.66, u0], [0, J + Math.PI / 4, 0]), c: Z },
            { g: new Ht(0.16, 6, 4), m: k0([t0, 5.02, u0]), c: wt.gold },
          ]),
        u(t0, u0, 0.8));
    }
    for (let Y = 0; Y < 8; Y++) {
      const J = (Y / 8) * W0 + Math.PI / 8,
        t0 = Math.cos(J) * (to + 0.55),
        u0 = Math.sin(J) * (to + 0.55);
      N(t0, u0) < 2 ||
        (w ? S0(t1(p0, t0, u0, 0.95), t0, u0) : r0(t0, u0, Yl(t0, u0, 0.95)),
        C(t0, u0, 0.95),
        u(t0, u0, 0.45));
    }
    const j = (Y, J) => {
      const t0 = (Y / 8) * W0 + Math.PI / 8;
      return [Math.cos(t0) * J, Math.sin(t0) * J];
    };
    for (let Y = 0; Y < 8; Y++) {
      const [J, t0] = j(Y, to + 0.55),
        [u0, Z] = j(Y + 1, to + 0.55),
        Q = (J + u0) / 2,
        m0 = (t0 + Z) / 2;
      if (N(Q, m0) < 3) continue;
      const w0 = Math.hypot(u0 - J, Z - t0),
        x0 = (u0 - J) / w0,
        g0 = (Z - t0) / w0,
        v0 = Math.atan2(g0, x0),
        I0 = [];
      for (const [a0, f0] of [
        [0.08, 0.4],
        [0.6, 0.92],
      ]) {
        const h0 = [J + x0 * w0 * a0, t0 + g0 * w0 * a0],
          P0 = [J + x0 * w0 * f0, t0 + g0 * w0 * f0],
          M0 = w0 * (f0 - a0),
          A0 = (h0[0] + P0[0]) / 2,
          D0 = (h0[1] + P0[1]) / 2,
          N0 = Math.max(2, Math.round(M0 / 1.2));
        w
          ? S0(Bf(p0, h0, P0, N0), Q, m0)
          : (I0.push({ g: nt(M0, 0.14, 0.26), m: k0([A0, 0.82, D0], [0, -v0, 0]), c: 12893614 }),
            I0.push({ g: nt(M0, 0.1, 0.18), m: k0([A0, 0.3, D0], [0, -v0, 0]), c: 10722447 }));
        for (let _0 = 0; _0 <= N0; _0++) {
          const pt = h0[0] + (P0[0] - h0[0]) * (_0 / N0),
            Pt = h0[1] + (P0[1] - h0[1]) * (_0 / N0);
          (w ||
            (I0.push({
              g: nt(0.26, 0.95, 0.26),
              m: k0([pt, 0.47, Pt], [0, -v0, 0]),
              c: _0 === 0 || _0 === N0 ? 10130310 : 11775131,
            }),
            (_0 === 0 || _0 === N0) &&
              I0.push({ g: new Ht(0.17, 6, 4), m: k0([pt, 1.05, Pt]), c: 11775131 })),
            u(pt, Pt, 0.3));
        }
        for (let _0 = 0.6; _0 < M0; _0 += 0.9) u(h0[0] + x0 * _0, h0[1] + g0 * _0, 0.28);
      }
      const C0 = Math.atan2(m0, Q),
        L0 = Math.cos(C0) * (to + 3.2),
        K = Math.sin(C0) * (to + 3.2);
      if (w)
        (S0(jf(p0, L0, K, -C0 + Math.PI / 2), Q, m0),
          S &&
            (T(new Ht(0.29, 8, 4), k0([L0, 1.38, K], 0, [1, 0.26, 1])),
            v(L0, 1.6, K, 3.25, 0.73),
            S.brazier(L0, 1.46, K, 0.49)));
      else {
        (I0.push({ g: new st(0.75, 0.55, 0.75, 10), m: k0([L0, 1, K]), c: 6967858 }),
          I0.push({ g: new st(0.82, 0.82, 0.1, 10), m: k0([L0, 1.4, K]), c: wt.goldDark }));
        for (let a0 = 0; a0 < 3; a0++) {
          const f0 = (a0 / 3) * W0;
          I0.push({
            g: Jt(0.07, 0.09, 5),
            m: Qt(
              [L0 + Math.cos(f0) * 0.5, 0.75, K + Math.sin(f0) * 0.5],
              [L0 + Math.cos(f0) * 0.7, 0, K + Math.sin(f0) * 0.7],
            ),
            c: 5915690,
          });
        }
        for (const a0 of [-1, 1])
          I0.push({
            g: new Va(0.2, 0.05, 4, 8),
            m: k0(
              [L0 + Math.cos(C0 + Math.PI / 2) * 0.85 * a0, 1.45, K + Math.sin(C0 + Math.PI / 2) * 0.85 * a0],
              [0, C0, 0],
            ),
            c: wt.goldDark,
          });
        for (let a0 = 0; a0 < 3; a0++)
          I0.push({
            g: Jt(0.025, 0.025, 3),
            m: Qt([L0 + (a0 - 1) * 0.2, 1.3, K], [L0 + (a0 - 1) * 0.22, 1.95, K]),
            c: 11550768,
          });
      }
      (r0(Q, m0, I0), u(L0, K, 0.9));
    }
    const l0 = (Y, J, t0) => {
      const u0 = '#fff6e0';
      if (
        (Y.save(),
        Y.translate(64, 128),
        (Y.fillStyle = u0),
        (Y.strokeStyle = u0),
        (Y.lineCap = 'round'),
        (Y.lineJoin = 'round'),
        J === 0)
      ) {
        for (let Z = 0; Z < 5; Z++)
          (Y.save(),
            Y.rotate((Z * W0) / 5),
            Y.beginPath(),
            Y.moveTo(0, -9),
            Y.bezierCurveTo(-14, -15, -25, -30, -17, -42),
            Y.quadraticCurveTo(-9, -49, 0, -39),
            Y.quadraticCurveTo(9, -49, 17, -42),
            Y.bezierCurveTo(25, -30, 14, -15, 0, -9),
            Y.fill(),
            Y.restore());
        ((Y.fillStyle = t0),
          Y.beginPath(),
          Y.arc(0, 0, 11, 0, W0),
          Y.fill(),
          (Y.fillStyle = u0),
          Y.beginPath(),
          Y.arc(0, 0, 6.5, 0, W0),
          Y.fill());
        for (let Z = 0; Z < 5; Z++) {
          const Q = ((Z + 0.5) * W0) / 5;
          (Y.beginPath(), Y.arc(Math.sin(Q) * 15, -Math.cos(Q) * 15, 3, 0, W0), (Y.fillStyle = t0), Y.fill());
        }
      } else if (J === 1) {
        const Z = (Q, m0, w0) => {
          (Y.save(),
            Y.translate(0, 18),
            Y.rotate((Q * Math.PI) / 180),
            Y.beginPath(),
            Y.moveTo(0, 0),
            Y.bezierCurveTo(w0, -m0 * 0.3, w0 * 0.75, -m0 * 0.75, 0, -m0),
            Y.bezierCurveTo(-w0 * 0.75, -m0 * 0.75, -w0, -m0 * 0.3, 0, 0),
            Y.fill(),
            (Y.lineWidth = 3.5),
            (Y.strokeStyle = t0),
            Y.stroke(),
            Y.restore());
        };
        (Z(-62, 42, 15),
          Z(62, 42, 15),
          Z(-30, 52, 16),
          Z(30, 52, 16),
          Z(0, 60, 17),
          (Y.fillStyle = u0),
          Y.beginPath(),
          Y.moveTo(-46, 25),
          Y.quadraticCurveTo(0, 52, 46, 25),
          Y.quadraticCurveTo(0, 36, -46, 25),
          Y.fill());
      } else if (J === 2) {
        const Z = [
          [0, -46],
          [6, -34],
          [12, -38],
          [10, -22],
          [15, -15],
          [22, -26],
          [24, -19],
          [36, -30],
          [44, -18],
          [34, -12],
          [38, -6],
          [22, -1],
          [30, 6],
          [34, 18],
          [20, 12],
          [16, 17],
          [3, 9],
        ];
        Y.beginPath();
        for (const [Q, m0] of Z) Y.lineTo(Q, m0 + 2);
        for (let Q = Z.length - 1; Q >= 0; Q--) Y.lineTo(-Z[Q][0], Z[Q][1] + 2);
        (Y.closePath(),
          Y.fill(),
          (Y.lineWidth = 6),
          Y.beginPath(),
          Y.moveTo(0, 8),
          Y.lineTo(3, 44),
          Y.stroke(),
          (Y.strokeStyle = t0),
          (Y.lineWidth = 3));
        for (const [Q, m0] of [
          [0, -32],
          [28, -18],
          [-28, -18],
          [22, 8],
          [-22, 8],
        ])
          (Y.beginPath(), Y.moveTo(0, 6), Y.lineTo(Q, m0 + 2), Y.stroke());
      } else {
        Y.lineWidth = 7;
        for (let Q = 0; Q < 6; Q++) {
          (Y.save(), Y.rotate((Q * W0) / 6), Y.beginPath(), Y.moveTo(0, -8), Y.lineTo(0, -44));
          for (const [m0, w0] of [
            [-22, 10],
            [-33, 8],
          ])
            (Y.moveTo(0, m0), Y.lineTo(-w0, m0 - w0), Y.moveTo(0, m0), Y.lineTo(w0, m0 - w0));
          (Y.stroke(), Y.restore());
        }
        const Z = (Q) => {
          Y.beginPath();
          for (let m0 = 0; m0 < 6; m0++) {
            const w0 = (m0 * W0) / 6;
            Y.lineTo(Math.sin(w0) * Q, -Math.cos(w0) * Q);
          }
          Y.closePath();
        };
        (Z(13), Y.fill(), (Y.fillStyle = t0), Z(6), Y.fill());
      }
      Y.restore();
    };
    for (const Y of Cn) {
      const J = Math.sign(Y.x),
        t0 = Math.sign(Y.z),
        u0 = J * 13.9,
        Z = t0 * 13.9,
        Q = Y.x - J * 5,
        m0 = Y.z - t0 * 4.5,
        w0 = Math.hypot(Y.x - Q, Y.z - m0),
        x0 = (Q - Y.x) / w0,
        g0 = (m0 - Y.z) / w0,
        v0 = [
          [u0 + -t0 * -1 * 3 * Math.SQRT1_2 + J * 2.2, Z + J * -1 * 3 * Math.SQRT1_2 + t0 * 2.2],
          [Q + x0 * 1.6 - g0 * 3.2, m0 + g0 * 1.6 + x0 * 3.2],
        ];
      for (const [I0, C0] of v0) {
        if ((u(I0, C0, 0.35), S)) {
          r0(I0, C0, [S.standard(I0, C0, Y.season, $0[Y.season], s)]);
          continue;
        }
        r0(I0, C0, [
          { g: nt(0.7, 0.4, 0.7), m: k0([I0, 0.2, C0]), c: 9077880 },
          { g: new st(0.09, 0.11, 7.2, 6), m: k0([I0, 3.6, C0]), c: 3811874 },
          { g: new Ht(0.18, 6, 4), m: k0([I0, 7.3, C0]), c: wt.gold },
          { g: nt(1.7, 0.08, 0.08), m: k0([I0, 6.85, C0]), c: 3811874 },
        ]);
        const L0 = Hn(128, 256),
          K = L0.getContext('2d'),
          a0 = '#' + $0[Y.season].toString(16).padStart(6, '0');
        ((K.fillStyle = a0),
          K.fillRect(0, 0, 128, 256),
          (K.fillStyle = 'rgba(0,0,0,0.18)'),
          K.fillRect(0, 0, 128, 14),
          K.fillRect(0, 242, 128, 14),
          (K.strokeStyle = '#e8c068'),
          (K.lineWidth = 6),
          K.strokeRect(10, 20, 108, 216),
          l0(K, Y.season, a0));
        const f0 = new wo(new Pe(1.5, 3, 1, 4), Tn(16777215, { map: Ve(L0, !1), side: Ba }));
        (f0.position.set(I0, 5.3, C0 + 0.12),
          (f0.castShadow = !0),
          a.add(f0),
          y.push({ o: f0, ph: Y.season * 1.7 }));
      }
    }
    for (let Y = 0; Y < 14; Y++) {
      const J = (Y / 14) * W0 + 0.2 + (M() - 0.5) * 0.25,
        t0 = 26 + M() * 6,
        u0 = Math.cos(J) * t0,
        Z = Math.sin(J) * t0;
      if (!O(u0, Z, 1.6)) continue;
      const Q = 1.1 + M() * 0.6,
        m0 = [M(), M() * 3, M()];
      (w
        ? r0(u0, Z, He(u0, Z, Q, m0[1], Eo(u0, Z), Y, s))
        : r0(u0, Z, [
            {
              g: new Oe(1, 0),
              flat: !0,
              m: k0([u0, Q * 0.45, Z], m0, [Q * 1.2, Q * 0.85, Q]),
              f: (w0, x0, g0, v0, I0, C0, L0, K) => {
                const a0 = Eo(u0, Z) === 3;
                K.set(a0 && I0 > 0.55 ? 15659766 : L0 % 3 ? 8815226 : 7104866);
              },
            },
          ]),
        u(u0, Z, Q * 1.05));
    }
  }
  {
    const j = Lo,
      l0 = 11023915,
      Y = 4153192,
      J = { art: w ? ee : null, tier: s },
      t0 = { tiled: [], planks: [], cloth: [] },
      u0 = (x0, g0, v0) => {
        r0(g0, v0, x0.items);
        for (const I0 in t0) t0[I0].push(...x0[I0]);
      },
      Z = 0,
      Q = j.minZ + 0.6,
      m0 = [];
    for (const x0 of [-5, -1.9, 1.9, 5])
      (m0.push({
        g: new st(0.28, 0.3, x0 === -5 || x0 === 5 ? 4.6 : 5.6, 8),
        m: k0([Z + x0, (x0 === -5 || x0 === 5 ? 4.6 : 5.6) / 2, Q]),
        c: l0,
      }),
        m0.push({ g: nt(0.9, 0.5, 0.9), m: k0([Z + x0, 0.25, Q]), c: 9077880 }),
        u(Z + x0, Q, 0.45));
    (m0.push({ g: nt(10.8, 0.4, 0.5), m: k0([Z, 4.3, Q]), c: l0 }),
      m0.push({ g: nt(4.6, 0.5, 0.55), m: k0([Z, 5.3, Q]), c: l0 }),
      m0.push(...os(Z, Q, 5.2, 1.6, 5.6, Y, 0, wt.goldDark)),
      m0.push(...os(Z - 3.5, Q, 3.6, 1.3, 4.55, Y, 0, wt.goldDark)),
      m0.push(...os(Z + 3.5, Q, 3.6, 1.3, 4.55, Y, 0, wt.goldDark)));
    for (const x0 of [-3.45, 3.45])
      (m0.push({
        g: Jt(0.02, 0.02, 4),
        m: Qt([Z + x0, 4.1, Q + 0.45], [Z + x0, 3.75, Q + 0.45]),
        c: 2760728,
      }),
        L(Z + x0, 3.45, Q + 0.45, 0.3, 4.4, 0.94));
    if ((w ? u0(J5(J, Z, Q), Z, Q) : r0(Z, Q, m0), S))
      for (const x0 of [-1, 1]) {
        const g0 = [];
        let v0 = [x0 * 5, 4.31, Q];
        for (let I0 = 1; I0 <= 10; I0++) {
          const C0 = I0 / 10,
            L0 = x0 * (5 + 8.1 * C0),
            K = 4.31 - 0.99 * C0 - 3.7 * C0 * (1 - C0),
            a0 = Q + 1.7 * C0;
          if (
            (g0.push({ g: Jt(0.027, 0.027, 5), m: Qt(v0, [L0, K, a0]), c: wt.woodDark }),
            (v0 = [L0, K, a0]),
            I0 % 2 !== 0)
          ) {
            g0.push({ g: Jt(0.015, 0.015, 4), m: Qt(v0, [L0, K - 0.28, a0]), c: wt.goldDark });
            for (const f0 of [0.22, 0.71])
              g0.push({ g: new st(0.14, 0.14, 0.075, 8), m: k0([L0, K - f0, a0]), c: wt.goldDark });
            (g0.push({ g: new vt(0.055, 0.32, 6), m: k0([L0, K - 0.9, a0]), c: l0 }),
              L(L0, K - 0.46, a0, 0.19, 2.7, 0.82));
          }
        }
        r0(x0 * 9, Q, g0);
      }
    {
      const x0 = Hn(256, 128),
        g0 = x0.getContext('2d');
      ((g0.fillStyle = '#1d2a33'),
        g0.fillRect(0, 0, 256, 128),
        (g0.strokeStyle = '#d4a03c'),
        (g0.lineWidth = 8),
        g0.strokeRect(6, 6, 244, 116));
      const v0 = '#e8c068',
        I0 = '#1d2a33';
      (g0.save(), (g0.fillStyle = v0), g0.beginPath(), g0.moveTo(24, 108));
      for (const [L0, K] of [
        [50, 76],
        [66, 90],
        [90, 58],
        [108, 78],
        [128, 44],
        [148, 78],
        [166, 58],
        [190, 90],
        [206, 76],
        [232, 108],
      ])
        g0.lineTo(L0, K);
      (g0.closePath(),
        g0.fill(),
        (g0.fillStyle = I0),
        g0.beginPath(),
        g0.moveTo(118, 37),
        g0.lineTo(138, 37),
        g0.lineTo(138, 86),
        g0.lineTo(128, 102),
        g0.lineTo(118, 86),
        g0.closePath(),
        g0.fill(),
        (g0.fillStyle = v0),
        g0.beginPath(),
        g0.moveTo(123, 37),
        g0.lineTo(133, 37),
        g0.lineTo(133, 84),
        g0.lineTo(128, 94),
        g0.lineTo(123, 84),
        g0.closePath(),
        g0.fill(),
        g0.fillRect(108, 31, 40, 7),
        g0.fillRect(125, 22, 6, 10),
        g0.beginPath(),
        g0.arc(128, 19, 5.5, 0, W0),
        g0.fill(),
        g0.restore());
      const C0 = new wo(new Pe(2.4, 1.2), new cs({ map: Ve(x0, !1) }));
      (C0.position.set(Z, 4.85, Q + 0.3), a.add(C0));
    }
    for (const x0 of [-1, 1]) {
      const g0 = x0 * 16.5,
        v0 = j.minZ + 3.2,
        I0 = 7,
        C0 = 4.4;
      w
        ? u0(K5(J, g0, v0, I0, C0), g0, v0)
        : r0(g0, v0, [
            { g: nt(I0 + 0.6, 0.5, C0 + 0.6), m: k0([g0, 0.25, v0]), c: 9077880 },
            { g: nt(I0, 2.6, C0), m: k0([g0, 1.8, v0]), c: 14536878 },
            { g: nt(I0 + 0.1, 0.3, C0 + 0.1), m: k0([g0, 3.1, v0]), c: l0 },
            { g: nt(1.4, 2, 0.1), m: k0([g0, 1.5, v0 + C0 / 2 + 0.02]), c: 7027234 },
            ...[-2.6, 2.6].map((L0) => ({
              g: nt(1.1, 0.9, 0.08),
              m: k0([g0 + L0, 2, v0 + C0 / 2 + 0.02]),
              c: 10250812,
            })),
            ...[-I0 / 2, I0 / 2].flatMap((L0) =>
              [-C0 / 2, C0 / 2].map((K) => ({
                g: new st(0.2, 0.2, 2.8, 6),
                m: k0([g0 + L0, 1.7, v0 + K]),
                c: l0,
              })),
            ),
            ...os(g0, v0, I0 + 1.6, C0 + 1.4, 3.2, Y, 0, wt.goldDark),
          ]);
      for (const L0 of [-2.6, 2.6])
        (T(nt(0.92, 0.72, 0.05), k0([g0 + L0, 2, v0 + C0 / 2 + 0.06])),
          v(g0 + L0, 2, v0 + C0 / 2 + 0.35, 2.4, 0.63));
      m(g0 - I0 / 2 - 0.3, g0 + I0 / 2 + 0.3, v0 - C0 / 2 - 0.3, v0 + C0 / 2 + 0.3);
    }
    const w0 = { herb: 5147210, book: 3103370, arms: 11023915 };
    for (const x0 of bc) {
      const g0 = x0.x - Dn.x,
        v0 = x0.z - Dn.z,
        I0 = Math.hypot(g0, v0) || 1,
        C0 = g0 / I0,
        L0 = v0 / I0,
        K = x0.x + C0 * 2.3,
        a0 = x0.z + L0 * 2.3,
        f0 = Math.atan2(C0, L0),
        h0 = (A0, D0) => [
          K + Math.cos(f0) * A0 + Math.sin(f0) * D0,
          a0 - Math.sin(f0) * A0 + Math.cos(f0) * D0,
        ],
        P0 = [{ g: nt(2.6, 0.9, 1), m: k0([K, 0.45, a0], [0, f0, 0]), c: wt.wood }];
      for (const [A0, D0] of [
        [-1.35, -0.5],
        [1.35, -0.5],
        [-1.35, 0.6],
        [1.35, 0.6],
      ]) {
        const [N0, _0] = h0(A0, D0);
        P0.push({ g: new st(0.07, 0.07, 2.4, 5), m: k0([N0, 1.2, _0]), c: wt.woodDark });
      }
      (P0.push({ g: nt(3, 0.1, 1.6), m: k0([K, 2.45, a0], [0, f0, 0]), c: w0[x0.id] }),
        (x0.id === 'herb'
          ? [8018490, 13226618, 10119738]
          : x0.id === 'book'
            ? [2767450, 8006186, 14208168]
            : [10134702, 6974066, 13226714]
        ).forEach((A0, D0) => {
          const [N0, _0] = h0(-0.8 + D0 * 0.8, 0);
          P0.push({ g: nt(0.45, 0.3 + (D0 % 2) * 0.2, 0.35), m: k0([N0, 1.05, _0], [0, f0 + D0, 0]), c: A0 });
        }));
      for (const A0 of [-1.3, 1.3]) {
        const [D0, N0] = h0(A0, -0.78);
        (P0.push({ g: Jt(0.015, 0.015, 4), m: Qt([D0, 2.42, N0], [D0, 2.2, N0]), c: 2760728 }),
          L(D0, 2.02, N0, 0.17, 3, 0.8));
      }
      (w ? u0(tu(J, K, a0, f0, w0[x0.id], x0.id), K, a0) : r0(K, a0, P0),
        u(K, a0, 1.35),
        u(...h0(-1.2, 0), 0.6),
        u(...h0(1.2, 0), 0.6));
    }
    {
      const [x0, g0] = Zi.teaLady,
        v0 = x0 + 2.2,
        I0 = g0 + 0.4;
      (w
        ? u0(nu(J, v0, I0), v0, I0)
        : r0(v0, I0, [
            { g: new st(0.75, 0.75, 0.12, 10), m: k0([v0, 0.82, I0]), c: wt.woodLight },
            { g: new st(0.12, 0.18, 0.8, 6), m: k0([v0, 0.4, I0]), c: wt.woodDark },
            { g: new Ht(0.22, 8, 6), m: k0([v0, 1.02, I0], 0, [1, 0.8, 1]), c: 5925466 },
            ...[0, 2.1, 4.2].map((C0) => ({
              g: new st(0.28, 0.3, 0.45, 8),
              m: k0([v0 + Math.cos(C0) * 1.2, 0.22, I0 + Math.sin(C0) * 1.2]),
              c: wt.wood,
            })),
            ...os(v0, I0, 2.6, 2.6, 2.5, 9071162, 0.3, 5914672),
            ...[
              [-1, -1],
              [1, -1],
              [1, 1],
              [-1, 1],
            ].map(([C0, L0]) => ({
              g: new st(0.06, 0.06, 2.5, 5),
              m: k0([v0 + C0 * 1, 1.25, I0 + L0 * 1]),
              c: wt.woodDark,
            })),
          ]),
        L(v0 + 0.95, 2.15, I0 + 0.95, 0.16, 2.8, 0.75),
        u(v0, I0, 1));
    }
    {
      const g0 = j.minZ + 4.8;
      (r0(-3.2, g0, [
        ...Array.from({ length: 8 }, (I0, C0) => {
          const L0 = (C0 * W0) / 8,
            K = [-3.2 + Math.cos(L0) * 0.85, 0.15, g0 + Math.sin(L0) * 0.85];
          return S
            ? { g: $n(C0, 'slate', 'low'), m: k0(K, [0, L0, 0.05], [0.39, 0.43, 0.32]) }
            : { g: new Oe(0.32, 0), m: k0(K), c: 7104866 };
        }),
        {
          g: Jt(0.1, 0.12, 5),
          m: Qt([-3.2 - 0.5, 0.15, g0 - 0.3], [-3.2 + 0.5, 0.4, g0 + 0.3]),
          c: wt.woodDark,
        },
        {
          g: Jt(0.1, 0.12, 5),
          m: Qt([-3.2 + 0.4, 0.15, g0 - 0.45], [-3.2 - 0.4, 0.4, g0 + 0.45]),
          c: wt.woodDark,
        },
      ]),
        u(-3.2, g0, 1.1));
      const v0 = _l([3, 1.4, 0.35], 1.3);
      (v0.position.set(-3.2, 0.25, g0),
        a.add(v0),
        x.push(v0),
        b.push({ x: -3.2, y: 0.6, z: g0, size: 1 }),
        v(-3.2, 0.6, g0, 5.75, 1.48));
    }
    for (const [x0, g0] of [
      [j.minX + 1.5, j.maxZ - 5],
      [j.maxX - 1.5, j.maxZ - 5],
      [j.minX + 1.5, j.maxZ - 12],
      [j.maxX - 1.5, j.maxZ - 12],
    ])
      (S
        ? r0(x0, g0, [S.standard(x0, g0, -1, 2704733, s)])
        : r0(x0, g0, [
            { g: new st(0.1, 0.12, 5.2, 6), m: k0([x0, 2.6, g0]), c: wt.woodDark },
            { g: nt(0.06, 2.6, 1.1), m: k0([x0, 3.6, g0 + 0.6]), c: 3099242 },
            { g: nt(0.07, 0.5, 0.5), m: k0([x0, 4.2, g0 + 0.6]), c: wt.gold },
          ]),
        u(x0, g0, 0.3));
    for (const [x0, g0, v0] of [
      [-11, j.minZ + 1, 0],
      [11, j.minZ + 1, 0],
    ]) {
      const I0 = [
        { g: nt(2.4, 0.12, 0.3), m: k0([x0, 1.6, g0], [0, v0, 0]), c: wt.wood },
        { g: nt(2.4, 0.12, 0.3), m: k0([x0, 0.5, g0], [0, v0, 0]), c: wt.wood },
      ];
      for (const C0 of [-1.1, 1.1])
        I0.push({ g: new st(0.06, 0.06, 1.9, 5), m: k0([x0 + C0, 0.95, g0]), c: wt.woodDark });
      for (let C0 = 0; C0 < 5; C0++)
        I0.push({
          g: nt(0.06, 2.2, 0.1),
          m: k0([x0 - 0.9 + C0 * 0.45, 1.2, g0 + 0.12], [0.15, 0, 0]),
          c: C0 % 2 ? 11844804 : 9071178,
        });
      (r0(x0, g0, I0), m(x0 - 1.3, x0 + 1.3, g0 - 0.35, g0 + 0.4));
    }
    if (w)
      for (const [x0, g0, v0] of [
        ['tiled', 'roof', We],
        ['planks', 'door', Fe],
        ['cloth', 'stripe', Fe],
      ])
        t0[x0].length &&
          a.add(
            qc(zo(t0[x0]), Tn(16777215, { map: Ve(ee[g0]), vertexColors: !0 }), { outline: v0, receive: !0 }),
          );
  }
  const G0 = [
      [0.8, 3, 0.6],
      [3, 1.2, 0.3],
      [3, 2.4, 0.9],
      [0.9, 2.2, 3],
    ],
    q0 = [];
  for (const j of Cn) {
    const l0 = j.season,
      Y = [];
    for (let u0 = 0; u0 < 4; u0++) {
      const Z = j.f + Math.PI / 4 + (u0 / 4) * W0,
        Q = j.x + Math.sin(Z) * (j.r + 2.7),
        m0 = j.z + Math.cos(Z) * (j.r + 2.7);
      (Y.push({ g: new st(0.3, 0.4, 0.9, 6), m: k0([Q, 0.45, m0]), c: 5919306 }),
        Y.push({ g: new st(0.5, 0.32, 0.35, 8), m: k0([Q, 1.05, m0]), c: 3814964 }),
        u(Q, m0, 0.5));
      const w0 = _l(G0[l0], 0.9);
      (w0.position.set(Q, 1.15, m0), a.add(w0), x.push(w0));
    }
    const J = j.x + Math.sign(j.x) * 9.4,
      t0 = j.z + Math.sign(j.z) * 8.4;
    if (l0 === 0) {
      const u0 = A.blossomGeo([15906504, 16507112, 14715560], 11),
        Z = [{ p: [J, 0, t0], s: 2.2, r: [0, 0.7, 0] }];
      (u0.isTreeKind ? q0.push({ kind: u0, list: Z }) : a.add(sa(u0, c, Z, { outline: We }, 0)),
        u(J, t0, 1.1));
    } else if (l0 === 1 && S) {
      Y.push(...He(J, t0, 2.78, 0.91, l0, 87, s));
      const u0 = J - 1.45,
        Z = t0 - 1.45;
      (S0(bl(p0, u0, Z, Math.PI / 4, l0, 302), u0, Z), v(u0 - 0.51, 1.24, Z - 0.51, 3.7, 0.88), u(J, t0, 3));
    } else if (l0 === 1)
      (Y.push({
        g: new Oe(1, 0),
        flat: !0,
        m: k0([J, 2.2, t0], [0.3, 0.8, 0.1], [3.2, 3.4, 2.6]),
        f: (u0, Z, Q, m0, w0, x0, g0, v0) => {
          v0.set(w0 > 0.7 ? 6199884 : g0 % 3 ? 8222574 : 6249043);
        },
      }),
        Y.push({
          g: nt(1.4, 4.2, 0.2),
          m: k0([J - Math.sign(j.x) * 2.2, 2.1, t0 - Math.sign(j.z) * 1.6], [0, Math.atan2(j.x, j.z), 0]),
          c: 13625586,
        }),
        u(J, t0, 3));
    else if (l0 === 2 && S) (S0(t1(p0, J, t0, 2.55), J, t0), C(J, t0, 2.55), u(J, t0, 1.4));
    else if (l0 === 2) {
      for (let u0 = 0; u0 < 4; u0++) {
        const Z = 0.5 + u0 * 1.2,
          Q = 1.9 - u0 * 0.3;
        (Y.push({ g: nt(Q * 0.8, 1, Q * 0.8), m: k0([J, Z, t0]), c: 10788240 }),
          Y.push({ g: new vt(Q, 0.45, 4), m: k0([J, Z + 0.7, t0], [0, Math.PI / 4, 0]), c: 7301730 }));
      }
      (Y.push({ g: Jt(0.05, 0.08, 5), m: Qt([J, 5.2, t0], [J, 6.3, t0]), c: wt.gold }), u(J, t0, 1.4));
    } else if (S)
      (Y.push(...He(J, t0, 1.85, 2.3, l0, 82, s)),
        Y.push({
          g: $n(137, 'slate', s, 'snow'),
          m: k0([J, 1.32, t0], [0.04, 1.6, 0.18], [1.3, 3.68, 1.05]),
        }),
        u(J, t0, 1.8));
    else {
      for (let u0 = 0; u0 < 6; u0++) {
        const Z = u0 * 1.05,
          Q = 0.6 + (u0 % 3) * 0.4;
        Y.push({
          g: new xe(1, 0),
          flat: !0,
          m: k0(
            [J + Math.cos(Z) * Q, 1.4, t0 + Math.sin(Z) * Q],
            [0.2 * u0, Z, 0.3],
            [0.7, 2.4 + (u0 % 3) * 0.8, 0.7],
          ),
          f: (m0, w0, x0, g0, v0, I0, C0, L0) => {
            L0.set(C0 % 2 ? 12575476 : 10275814);
          },
        });
      }
      u(J, t0, 1.8);
    }
    r0(j.x, j.z, Y);
  }
  for (const j of ea)
    if (j.kind === 'lotus') {
      const l0 = new wo(
        new Wl(j.r, 40).rotateX(-Math.PI / 2),
        Tn(6134440, { transparent: !0, opacity: 0.92 }),
      );
      ((l0.name = 'lotusPond'),
        l0.position.set(j.x, S ? 0.016 : 0.03, j.z),
        (l0.receiveShadow = !0),
        a.add(l0));
      const Y = [];
      if (S) {
        const Z = tt(935);
        for (let m0 = 0; m0 < 40; m0++) {
          const w0 = (m0 * W0) / 40,
            x0 = j.x + Math.cos(w0) * j.r,
            g0 = j.z + Math.sin(w0) * j.r;
          (Z() > 0.32 && Y.push(...He(x0, g0, 0.33 + Z() * 0.54, w0, 1, m0, 'low')),
            Z() > 0.48 && Y.push(...gl(p0, x0, g0, 1, m0).items));
        }
        const Q = { ...p0, stoneBank: !0 };
        for (let m0 = 0; m0 < 4; m0++) Y.push(...Pl(Q, j.x, j.z, j.r, j.r, (m0 * W0) / 4, 1, 717 + m0).items);
      } else
        Y.push({
          g: new Va(j.r + 0.15, 0.4, 5, 40),
          m: k0([j.x, 0, j.z], [Math.PI / 2, 0, 0], [1, 1, 0.5]),
          c: 9077880,
        });
      for (let Z = 0; Z < 16; Z++) {
        const Q = M() * W0,
          m0 = M() * (j.r - 0.8),
          w0 = j.x + Math.cos(Q) * m0,
          x0 = j.z + Math.sin(Q) * m0;
        if (S) {
          M();
          continue;
        }
        (Y.push({
          g: new st(0.55, 0.55, 0.05, 9, 1, !1, 0, W0 * 0.88),
          m: k0([w0, 0.07, x0], [0, M() * W0, 0]),
          c: Z % 2 ? 5212730 : 6265412,
        }),
          Z % 3 === 0 &&
            (Y.push({ g: new vt(0.22, 0.4, 6), m: k0([w0 + 0.1, 0.3, x0], [Math.PI, 0, 0]), c: 15771840 }),
            Y.push({ g: new Ht(0.08, 5, 4), m: k0([w0 + 0.1, 0.42, x0]), c: 16177248 })));
      }
      (r0(j.x, j.z, Y), u(j.x, j.z, j.r + 0.2));
      let J = 0,
        t0 = 0,
        u0 = !1;
      for (const Z of [-0.2, 0.5, -0.9, 1.2, -1.6, 2, -2.4, 2.8])
        if (
          ((J = j.x + Math.cos(Z) * (j.r + 3.4)),
          (t0 = j.z + Math.sin(Z) * (j.r + 3.4)),
          (u0 = O(J, t0, 1.6)))
        )
          break;
      if (u0) {
        r0(J, t0, [
          ...[
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([Z, Q]) => ({
            g: new st(0.12, 0.12, 2.4, 6),
            m: k0([J + Z * 1.1, 1.2, t0 + Q * 1.1]),
            c: 11023915,
          })),
          { g: new st(1.95, 1.95, 0.16, 8), m: k0([J, 2.45, t0], [0, Math.PI / 8, 0]), c: 11023915 },
          { g: new vt(2.25, 1.25, 8), m: k0([J, 3.15, t0], [0, Math.PI / 8, 0]), c: 4153192 },
          { g: new Ht(0.2, 6, 4), m: k0([J, 3.85, t0]), c: wt.gold },
        ]);
        for (const [Z, Q] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ])
          u(J + Z * 1.1, t0 + Q * 1.1, 0.25);
      }
    } else {
      const l0 = [];
      for (let Y = 0; Y < 6; Y++) {
        const J = (Y / 6) * W0 + 0.3,
          t0 = j.x + Math.cos(J) * (j.r + 0.6),
          u0 = j.z + Math.sin(J) * (j.r + 0.6) * 0.8;
        N(t0, u0) < 2.4 ||
          (S
            ? l0.push(...He(t0, u0, 0.37 + 0.14 * (Y % 3), J, 3, 7 + Y, s))
            : l0.push({
                g: new xe(1, 0),
                flat: !0,
                m: k0([t0, 0.4, u0], [0.3, J, 0.2], [0.35, 0.9, 0.35]),
                f: (Z, Q, m0, w0, x0, g0, v0, I0) => {
                  I0.set(v0 % 2 ? 14085368 : 11457772);
                },
              }),
          u(t0, u0, 0.35));
      }
      r0(j.x, j.z, l0);
    }
  const lt = [
      [
        { geo: A.blossomGeo([15906504, 16507112, 14715560], 5), r: 0.5, w: 5 },
        { geo: A.blossomGeo([16508910, 15910098, 16777215], 6), r: 0.5, w: 3 },
        { geo: A.leafTreeGeo([9226336, 7319628, 10933358]), r: 0.55, w: 3 },
        { geo: A.bushGeo([8174680, 10145904, 15906504]), r: 0.6, w: 3, small: !0 },
      ],
      [
        { geo: A.leafTreeGeo([4164154, 3109940, 5677124]), r: 0.55, w: 5 },
        { geo: A.bambooGeo(3), r: 0.7, w: 4 },
        { geo: A.bambooGeo(8), r: 0.7, w: 2 },
        { geo: A.bushGeo([4164154, 5677124, 16177248]), r: 0.6, w: 3, small: !0 },
      ],
      [
        { geo: A.leafTreeGeo([13124650, 11022378, 14705198]), r: 0.55, w: 4 },
        { geo: A.leafTreeGeo([14718510, 13924394, 15512640]), r: 0.55, w: 3 },
        { geo: A.leafTreeGeo([12073514, 14718510, 9054756]), r: 0.55, w: 3 },
        { geo: A.bushGeo([12607530, 14195258, 9067050]), r: 0.6, w: 3, small: !0 },
      ],
      [
        { geo: A.pineGeo(0.3, S == null ? void 0 : S.fir), r: 0.6, w: 6 },
        { geo: A.pineGeo(1.1, S == null ? void 0 : S.fir), r: 0.6, w: 3 },
        { geo: A.blossomGeo([12855866, 14696528, 11018286], 9, !0), r: 0.5, w: 2 },
        { geo: A.bushGeo([3102541, 2377279], 12, !0), r: 0.6, w: 2, small: !0 },
      ],
    ],
    j0 = lt.map((j) => j.map(() => [])),
    Tt = (j) => {
      const l0 = lt[j],
        Y = l0.reduce((t0, u0) => t0 + u0.w, 0);
      let J = M() * Y;
      for (let t0 = 0; t0 < l0.length; t0++) if (((J -= l0[t0].w), J <= 0)) return t0;
      return 0;
    },
    St = (j, l0, Y) => {
      const J = Eo(j, l0),
        t0 = Tt(J),
        u0 = lt[J][t0],
        Z = (u0.small ? 0.9 : 0.85) + M() * (u0.small ? 0.5 : 0.55),
        Q = u0.r * Z * (Y ? 1 : 1.1);
      return !q(j, l0, -1.5) || !O(j, l0, Q + 0.4)
        ? !1
        : (j0[J][t0].push({ p: [j, 0, l0], s: Z, r: [0, M() * W0, 0] }), q(j, l0, 0.5) && u(j, l0, Q), !0);
    };
  {
    const j =
        (Q, m0, w0 = 15659766, x0 = 0.6) =>
        (g0, v0, I0, C0, L0, K, a0, f0) => {
          f0.set(Q === 3 && L0 > x0 ? w0 : m0);
        },
      l0 = (Q) => (m0, w0, x0, g0, v0, I0, C0, L0) => {
        L0.set(Q === 3 && v0 > 0.5 ? 15659766 : C0 % 3 ? 8815226 : 7104866);
      },
      Y = [15128240, 15787724, 12088382, 8018498],
      J = (Q, m0) => (w && m0 !== 3 ? Js(Q) : Q),
      t0 = [0, 1, 2, 3].map((Q) =>
        [0, 1, 2].map((m0) =>
          J(
            $n(
              Q * 17 + m0 * 5,
              Q === 3 ? 'slate' : 'summit',
              'mid',
              Q === 3 ? 'snow' : Q === 1 ? 'moss' : 'bare',
            ),
            Q,
          ),
        ),
      ),
      u0 = (Q, m0, w0, x0, g0) => {
        const v0 = [M() * 0.16, M() * 3, M() * 0.1];
        if (w) {
          S0(t5(p0, w0, x0, g0, m0, Math.abs(Math.round(w0 * 31 + x0 * 17))), w0, x0);
          return;
        }
        Q.push({ g: t0[m0][Math.abs(Math.round(w0 + x0)) % 3], m: k0([w0, g0 * 0.32, x0], v0, g0) });
      },
      Z = (Q, m0) => Math.abs(Math.round(Q.x * 7 + Q.z * 13)) + Q.tier * 101 + m0 * 17;
    for (const Q of Se) {
      const m0 = Q.season,
        w0 = [],
        x0 = Math.atan2(Ct.z - Q.z, Ct.x - Q.x),
        g0 = Q.r + lr,
        v0 = (-3 * Math.PI) / 4,
        I0 = Math.atan2(Math.sin(v0 - x0), Math.cos(v0 - x0)),
        C0 = Math.abs(I0) < 1.5 ? x0 + (I0 >= 0 ? 1.5 : -1.5) : v0,
        L0 = (K, a0, f0 = 0, h0 = !1) => {
          for (const P0 of [0, 0.22, -0.22, 0.45, -0.45, 0.7, -0.7]) {
            if (!h0 && Math.abs(Math.atan2(Math.sin(K + P0 - x0), Math.cos(K + P0 - x0))) < 0.85) continue;
            const M0 = g0 + a0 + 0.15 + f0,
              A0 = Q.x + Math.cos(K + P0) * M0,
              D0 = Q.z + Math.sin(K + P0) * M0;
            if (_(A0, D0, a0)) return [A0, D0, K + P0];
          }
          return null;
        };
      {
        let K = null;
        for (const a0 of [0.55, -0.55, 0.95, -0.95, 1.4, -1.4, 2, -2, Math.PI])
          if ((K = L0(x0 + a0, 0.4, 0, !0))) break;
        if (K) {
          const [a0, f0] = K,
            h0 = 1.6 + Q.tier * 0.56,
            P0 = su[Q.tier - 1];
          if (w) S0(ah(p0, a0, f0, Q.tier, P0, m0), a0, f0);
          else {
            (w0.push({ g: nt(0.62, 0.3, 0.62), m: k0([a0, 0.15, f0], [0, 0.4, 0]), f: j(m0, 9077880) }),
              w0.push({ g: new st(0.075, 0.09, h0, 6), m: k0([a0, 0.2 + h0 / 2, f0]), c: wt.woodDark }),
              w0.push({ g: new Ht(0.2, 8, 6), m: k0([a0, h0 + 0.32, f0]), c: P0 }));
            for (let M0 = 0; M0 < Q.tier; M0++) {
              const A0 = h0 - 0.1 - M0 * 0.56;
              (w0.push({
                g: new vt(0.3, 1.05, 3),
                m: k0([a0 + 0.43, A0, f0 - 0.43], [0, Math.PI / 4, -Math.PI / 2], [1, 1, 0.3]),
                c: P0,
              }),
                w0.push({
                  g: new vt(0.4, 1.3, 3),
                  m: k0([a0 + 0.48, A0, f0 - 0.55], [0, Math.PI / 4, -Math.PI / 2], [1, 1, 0.16]),
                  c: 16774364,
                }));
            }
          }
          u(a0, f0, 0.4);
        }
      }
      if (Q.look === 'grove') {
        const K = lt[m0];
        for (let a0 = 0; a0 < 9; a0++) {
          const f0 = x0 + 1 + ((a0 + 0.5) / 9) * (W0 - 2) + (M() - 0.5) * 0.2,
            h0 = a0 % 3 === 1,
            P0 = h0 ? 3 : a0 % 3 === 0 ? 0 : 1 + (a0 % 2),
            M0 = K[P0],
            A0 = h0 ? 0.8 + M() * 0.3 : 0.62 + M() * 0.18,
            D0 = M0.r * A0,
            N0 = L0(f0, D0 + 0.3, M() * 0.8);
          N0 && (j0[m0][P0].push({ p: [N0[0], 0, N0[1]], s: A0, r: [0, M() * W0, 0] }), u(N0[0], N0[1], D0));
        }
        if (w)
          for (let a0 = 0; a0 < 14; a0++) {
            const f0 = x0 + 0.75 + ((a0 + ho(Q.x | 0, Q.z | 0, 30 + a0)) / 14) * (W0 - 1.5),
              h0 = Q.r + 0.25 + ho(Q.x | 0, Q.z | 0, 50 + a0) * 2.1,
              P0 = Q.x + Math.cos(f0) * h0,
              M0 = Q.z + Math.sin(f0) * h0;
            N(P0, M0) < 2.2 || S0(Zh(p0, P0, M0, m0, Z(Q, a0)), P0, M0);
          }
      } else if (Q.look === 'tents') {
        const K = Q.tier >= 3 ? 3 : 2;
        for (let h0 = 0; h0 < K; h0++) {
          const P0 = L0(C0 + (h0 - (K - 1) / 2) * 1, 1.35);
          if (!P0) continue;
          const [M0, A0, D0] = P0,
            N0 = Math.PI / 2 - D0,
            _0 = Math.cos(D0),
            pt = Math.sin(D0);
          if (w) {
            const Pt = wh(p0, M0, A0, D0, m0, h0 + Q.tier * 3);
            (S0(Pt, M0, A0),
              Pt.lamp &&
                (T(nt(0.13, 0.18, 0.13), k0(Pt.lamp)), v(Pt.lamp[0], Pt.lamp[1], Pt.lamp[2], 2.5, 0.6)));
          } else
            (w0.push({
              g: new st(1, 1, 2.3, 3),
              m: k0([M0, 0.62, A0], [-Math.PI / 2, N0, 0, 'YXZ'], [1, 1, 1.25]),
              f: j(m0, Y[m0], 15659766, 0.75),
            }),
              w0.push({
                g: nt(0.62, 0.95, 0.06),
                m: k0([M0 - _0 * 1.17, 0.47, A0 - pt * 1.17], [0, N0, 0]),
                c: 3811874,
              }),
              w0.push({
                g: Jt(0.05, 0.05, 4),
                m: Qt([M0 - _0 * 1.25, 0, A0 - pt * 1.25], [M0 - _0 * 1.3, 2.15, A0 - pt * 1.3]),
                c: wt.woodDark,
              }));
          u(M0, A0, 1.3);
        }
        const a0 = L0(x0 + 1.9, 0.9);
        if (a0) {
          const [h0, P0, M0] = a0,
            A0 = -M0,
            D0 = -Math.sin(M0),
            N0 = Math.cos(M0);
          if (w) S0(yh(p0, h0, P0, M0, m0), h0, P0);
          else {
            for (const _0 of [-0.9, 0.9])
              w0.push({
                g: new st(0.06, 0.07, 1.8, 5),
                m: k0([h0 + D0 * _0, 0.9, P0 + N0 * _0]),
                c: wt.woodDark,
              });
            w0.push({ g: nt(2.1, 0.1, 0.12), m: k0([h0, 1.65, P0], [0, A0 + Math.PI / 2, 0]), c: wt.wood });
            for (let _0 = 0; _0 < 4; _0++) {
              const pt = -0.6 + _0 * 0.4;
              _0 === 1
                ? w0.push({
                    g: nt(0.5, 0.7, 0.05),
                    m: k0([h0 + D0 * pt, 1.25, P0 + N0 * pt], [0, A0 + Math.PI / 2, 0]),
                    c: m0 === 3 ? 9075302 : 10119740,
                  })
                : w0.push({
                    g: Jt(0.025, 0.03, 4),
                    m: Qt([h0 + D0 * pt, 0.05, P0 + N0 * pt], [h0 + D0 * pt + 0.1, 2.1, P0 + N0 * pt]),
                    c: _0 % 2 ? 11844804 : 9071178,
                  });
            }
          }
          u(h0, P0, 0.9);
        }
        const f0 = L0(x0 - 1.9, 0.8);
        if (f0) {
          const [h0, P0] = f0;
          if (w) {
            const M0 = kh(p0, h0, P0, m0);
            (S0(M0, h0, P0),
              M0.fire &&
                (T(new Ht(0.11, 6, 4), k0([M0.fire[0], M0.fire[1] - 0.06, M0.fire[2]], 0, [1, 1.3, 1])),
                v(M0.fire[0], M0.fire[1] + 0.1, M0.fire[2], 3.3, 0.85),
                S == null || S.brazier(...M0.fire, 0.52)));
          } else {
            for (let M0 = 0; M0 < 7; M0++) {
              const A0 = (M0 / 7) * W0;
              w0.push({
                g: new Oe(0.22, 0),
                m: k0([h0 + Math.cos(A0) * 0.6, 0.1, P0 + Math.sin(A0) * 0.6]),
                f: l0(m0),
              });
            }
            (w0.push({
              g: Jt(0.08, 0.09, 5),
              m: Qt([h0 - 0.4, 0.1, P0 - 0.2], [h0 + 0.4, 0.25, P0 + 0.2]),
              c: wt.woodDark,
            }),
              w0.push({
                g: Jt(0.08, 0.09, 5),
                m: Qt([h0 + 0.3, 0.1, P0 - 0.35], [h0 - 0.3, 0.25, P0 + 0.35]),
                c: wt.woodDark,
              }),
              w0.push({ g: new vt(0.22, 0.4, 5), m: k0([h0, 0.3, P0]), c: 15759914 }),
              w0.push({ g: new vt(0.12, 0.3, 5), m: k0([h0 + 0.08, 0.3, P0 - 0.05]), c: 16760906 }));
          }
          u(h0, P0, 0.75);
        }
      } else if (Q.look === 'pond') {
        for (let K = 0; K < 3; K++) {
          const a0 = 0.45 + M() * 0.35,
            f0 = L0(x0 + 1.3 + K * 1.3 + (M() - 0.5) * 0.4, a0);
          f0 && (u0(w0, m0, f0[0], f0[1], a0), u(f0[0], f0[1], a0 * 0.9));
        }
        for (let K = 0; K < 7; K++) {
          const a0 = x0 + 0.8 + (K / 7) * (W0 - 1.6) + (M() - 0.5) * 0.3,
            f0 = Q.r + 0.4 + M() * 0.9,
            h0 = Q.x + Math.cos(a0) * f0,
            P0 = Q.z + Math.sin(a0) * f0;
          if (!(N(h0, P0) < 2.2)) {
            if (w) {
              for (let M0 = 0; M0 < 16; M0++) M();
              S0(gl(p0, h0, P0, m0, Z(Q, K)), h0, P0);
              continue;
            }
            for (let M0 = 0; M0 < 4; M0++) {
              const A0 = (M() - 0.5) * 0.5,
                D0 = (M() - 0.5) * 0.5,
                N0 = 1 + M() * 0.7,
                _0 = [h0 + A0 + (M() - 0.5) * 0.35, N0, P0 + D0];
              (w0.push({
                g: Jt(0.025, 0.045, 3),
                m: Qt([h0 + A0, 0, P0 + D0], _0),
                c: m0 === 3 ? 10132082 : 6982202,
              }),
                M0 === 0 &&
                  w0.push({ g: new st(0.06, 0.06, 0.3, 5), m: k0([_0[0], N0 - 0.1, _0[2]]), c: 6965802 }));
            }
          }
        }
        if (w) {
          const K = Q.r * 0.62;
          S0(Pl(p0, Q.x, Q.z, K, K * 0.78, ho(Q.x | 0, Q.z | 0, 8) * 3, m0, Z(Q, 0)), Q.x, Q.z);
        }
      } else if (Q.look === 'den') {
        const K = L0(C0, 1.25);
        if (K) {
          const [a0, f0, h0] = K,
            P0 = Math.cos(h0),
            M0 = Math.sin(h0),
            A0 = -Math.PI / 2 - h0;
          if (w) (M(), S0(Qh(p0, a0, f0, h0, m0, Z(Q, 0)), a0, f0));
          else {
            const D0 = (N0, _0, pt, Pt, Vt, _t) =>
              w0.push({
                g: t0[m0][N0],
                m: k0([a0 - P0 * pt + M0 * _0, Pt, f0 - M0 * pt - P0 * _0], [0, A0 + _t, 0], Vt),
              });
            D0(1, 0, -0.17, 0.24, [1.26, 0.93, 1], M() * 3);
            for (const N0 of [-1, 1]) D0(1 + N0, 0.64 * N0, 0.64, 0.18, [0.4, 0.72, 0.55], N0 * 0.32);
            (D0(2, 0, 0.61, 0.69, [0.94, 0.42, 0.57], 0.08),
              w0.push({
                g: new Ht(0.55, 9, 5),
                m: k0([a0 - P0 * 0.87, 0.16, f0 - M0 * 0.87], [0, A0, 0], [1, 0.99, 0.36]),
                c: 2365474,
              }));
          }
          u(a0, f0, 1.25);
        }
        for (let a0 = 0; a0 < 4; a0++) {
          const f0 = 0.6 + M() * 0.45,
            h0 = L0(x0 + 1.2 + a0 * 1.05 + (M() - 0.5) * 0.3, f0);
          h0 && (u0(w0, m0, h0[0], h0[1], f0), u(h0[0], h0[1], f0 * 0.9));
        }
        for (let a0 = 0; a0 < 3; a0++) {
          const f0 = x0 + 1.6 + a0 * 1.4 + M() * 0.4,
            h0 = Q.r + 0.5 + M() * 0.8,
            P0 = Q.x + Math.cos(f0) * h0,
            M0 = Q.z + Math.sin(f0) * h0,
            A0 = M() * W0;
          if (!(N(P0, M0) < 2.2)) {
            if (w) {
              (M(), S0(Jh(p0, P0, M0, m0, Z(Q, 20 + a0)), P0, M0));
              continue;
            }
            for (const [D0, N0] of [
              [A0, 0.55],
              [A0 + 1.2 + M() * 0.6, 0.4],
            ]) {
              const _0 = Math.cos(D0) * N0,
                pt = Math.sin(D0) * N0;
              w0.push({
                g: Jt(0.04, 0.04, 4),
                m: Qt([P0 - _0, 0.06, M0 - pt], [P0 + _0, 0.06, M0 + pt]),
                c: 15261900,
              });
              for (const Pt of [-1, 1])
                w0.push({ g: new Ht(0.075, 5, 3), m: k0([P0 + _0 * Pt, 0.07, M0 + pt * Pt]), c: 15261900 });
            }
          }
        }
      } else if (Q.look === 'shrine') {
        const K = L0(C0, 1);
        if (K) {
          const [a0, f0, h0] = K,
            P0 = Math.PI / 2 - h0,
            M0 = Math.cos(h0),
            A0 = Math.sin(h0);
          if (w) {
            const D0 = bl(p0, a0, f0, h0, m0, Z(Q, 0));
            (S0(D0, a0, f0),
              D0.glow &&
                (T(new Ht(0.03, 5, 3), k0(D0.glow)), v(D0.glow[0], D0.glow[1], D0.glow[2], 1.8, 0.45)));
          } else
            (w0.push({ g: nt(1.7, 0.35, 1.5), m: k0([a0, 0.17, f0], [0, P0, 0]), f: j(m0, 9077880) }),
              w0.push({ g: nt(1.05, 1.05, 0.85), m: k0([a0, 0.87, f0], [0, P0, 0]), c: 11775131 }),
              w0.push({
                g: nt(0.5, 0.62, 0.06),
                m: k0([a0 - M0 * 0.44, 0.85, f0 - A0 * 0.44], [0, P0, 0]),
                c: 11023915,
              }),
              w0.push({
                g: nt(0.6, 0.14, 0.3),
                m: k0([a0 - M0 * 0.95, 0.42, f0 - A0 * 0.95], [0, P0, 0]),
                c: 9077880,
              }),
              w0.push(...os(a0, f0, 1.5, 1.3, 1.42, m0 === 3 ? 14673646 : 4153192, P0, wt.goldDark)));
          u(a0, f0, 1);
          for (const D0 of [-1, 1]) {
            const N0 = L0(h0 + D0 * 0.62, 0.4);
            N0 &&
              (w ? S0(t1(p0, N0[0], N0[1], 0.72), N0[0], N0[1]) : w0.push(...Yl(N0[0], N0[1], 0.72)),
              C(N0[0], N0[1], 0.72),
              u(N0[0], N0[1], 0.4));
          }
        }
      } else if (Q.look === 'ruin') {
        const K = L0(C0, 1.7);
        if (K) {
          const [f0, h0, P0] = K,
            M0 = -Math.sin(P0),
            A0 = Math.cos(P0);
          (w
            ? S0(p5(p0, f0, h0, P0, m0, Z(Q, 0)), f0, h0)
            : w0.push({
                g: nt(3.4, 0.5, 0.55),
                m: k0([f0, 0.27, h0], [0.08, -Math.atan2(A0, M0) + 0.15, 0.05]),
                f: j(m0, m0 === 2 ? 9058858 : 10130310),
              }),
            u(f0 + M0 * 1, h0 + A0 * 1, 0.5),
            u(f0 - M0 * 1, h0 - A0 * 1, 0.5),
            u(f0, h0, 0.5));
        }
        for (let f0 = 0; f0 < 3; f0++) {
          const h0 = L0(x0 + 1.5 + f0 * 1.6, 0.6);
          if (!h0) continue;
          const [P0, M0] = h0,
            A0 = 1.1 + M() * 1.9;
          (w
            ? (M(), M(), S0(u5(p0, P0, M0, A0, m0, Z(Q, 1 + f0)), P0, M0))
            : (w0.push({ g: nt(1.1, 0.3, 1.1), m: k0([P0, 0.15, M0], [0, M(), 0]), f: j(m0, 9077880) }),
              w0.push({
                g: new st(0.42, 0.46, A0, 8),
                m: k0([P0, 0.3 + A0 / 2, M0]),
                c: f0 % 2 ? 10722447 : 11775131,
              }),
              w0.push({
                g: new st(0.43, 0.43, 0.3, 8),
                m: k0([P0, 0.3 + A0, M0], [0.35, M() * 3, 0.2]),
                f: j(m0, 10130310),
              })),
            u(P0, M0, 0.6));
        }
        const a0 = L0(x0 - 1.3, 0.95);
        if (a0) {
          const [f0, h0, P0] = a0,
            M0 = m0 === 2,
            A0 = M0 ? 10121272 : 10327947;
          if (w) S0(m5(p0, f0, h0, P0, m0, Z(Q, 9)), f0, h0);
          else {
            const D0 = Math.PI / 2 - P0 + 0.6;
            if (
              (w0.push({
                g: new st(0.85, 0.85, 0.24, M0 ? 10 : 12),
                m: k0([f0, 0.8, h0], [Math.PI / 2 - 0.25, D0, 0, 'YXZ']),
                c: A0,
              }),
              w0.push({
                g: new st(0.22, 0.22, 0.3, 6),
                m: k0([f0, 0.8, h0], [Math.PI / 2 - 0.25, D0, 0, 'YXZ']),
                c: 4867134,
              }),
              M0)
            )
              for (let N0 = 0; N0 < 10; N0++) {
                const _0 = (N0 / 10) * W0,
                  pt = k0([Math.cos(_0) * 0.95, 0, Math.sin(_0) * 0.95], [0, -_0, 0]);
                (pt.premultiply(k0([f0, 0.8, h0], [Math.PI / 2 - 0.25, D0, 0, 'YXZ'])),
                  w0.push({ g: nt(0.24, 0.22, 0.2), m: pt, c: A0 }));
              }
          }
          u(f0, h0, 0.95);
        }
      } else if (Q.look === 'cairn') {
        const K = L0(C0, 0.9);
        if (K) {
          if (w) {
            for (let a0 = 0; a0 < 12; a0++) M();
            S0(Kh(p0, K[0], K[1], m0, Z(Q, 0)), K[0], K[1]);
          } else {
            let a0 = 0;
            for (const [f0, h0] of [0.85, 0.66, 0.5, 0.36].entries())
              (w0.push({
                g: t0[m0][f0 % 3],
                m: k0([K[0], a0 + h0 * 0.34, K[1]], [M() * 0.14, M() * 3, M() * 0.12], [h0, h0 * 0.71, h0]),
              }),
                (a0 += h0 * 0.65));
          }
          u(K[0], K[1], 0.9);
        }
        for (let a0 = 0; a0 < 6; a0++) {
          const f0 = 0.5 + M() * 0.5,
            h0 = L0(x0 + 1.1 + a0 * 0.82 + (M() - 0.5) * 0.3, f0);
          h0 && (u0(w0, m0, h0[0], h0[1], f0), u(h0[0], h0[1], f0 * 0.9));
        }
      }
      r0(Q.x, Q.z, w0);
    }
  }
  for (let j = 0, l0 = Math.round(2.47 * eu); j < l0; j++) {
    const Y = (M() * 4) | 0,
      J = M(),
      t0 = M() * 7 - 1.5;
    let u0, Z;
    (Y === 0
      ? ((u0 = Q0.minX + J * (Q0.maxX - Q0.minX)), (Z = Q0.minZ + t0))
      : Y === 1
        ? ((u0 = Q0.minX + J * (Q0.maxX - Q0.minX)), (Z = Q0.maxZ - t0))
        : Y === 2
          ? ((u0 = Q0.minX + t0), (Z = Q0.minZ + J * (Q0.maxZ - Q0.minZ)))
          : ((u0 = Q0.maxX - t0), (Z = Q0.minZ + J * (Q0.maxZ - Q0.minZ))),
      St(u0, Z, !0));
  }
  for (let j = 0, l0 = Math.round(114.5 * q1); j < l0; j++) {
    const Y = Q0.minX + M() * (Q0.maxX - Q0.minX),
      J = Q0.minZ + M() * (Q0.maxZ - Q0.minZ);
    (Math.hypot(Y - Ct.x, J - Ct.z) < Ct.r + 1 && M() < 0.8) ||
      (ho(Math.floor(Y / 9), Math.floor(J / 9), 21) < 0.45 && M() < 0.7) ||
      St(Y, J, !1);
  }
  const Gt = [[], []];
  for (let j = 0, l0 = Math.round(13.7 * q1); j < l0; j++) {
    const Y = Q0.minX + M() * (Q0.maxX - Q0.minX),
      J = Q0.minZ + M() * (Q0.maxZ - Q0.minZ),
      t0 = 0.5 + M() * 0.9;
    if (!O(Y, J, t0 + 0.3)) continue;
    const u0 = Eo(Y, J) === 3 ? 1 : 0;
    (Gt[u0].push({ p: [Y, S ? 0 : t0 * 0.35, J], s: t0, r: [M() * 0.17, M() * 3, M() * 0.16] }),
      u(Y, J, t0 * 0.85));
  }
  const Rt = { small: new le() };
  a.add(Rt.small);
  const zn = [];
  if (!w)
    for (let j = 0; j < 4; j++)
      lt[j].forEach((l0, Y) => {
        if (!j0[j][Y].length) {
          l0.geo.dispose();
          return;
        }
        const J = e(l0.geo, c, j0[j][Y], { outline: We });
        (l0.small ? Rt.small : a).add(J);
      });
  Gt.forEach((j, l0) => {
    if (j.length) {
      if (S) {
        for (let Y = 0; Y < 3; Y++) {
          const J = j.filter((u0, Z) => Z % 3 === Y);
          if (!J.length) continue;
          const t0 = He(0, 0, 0.85, Y * 1.8, l0 ? 3 : Y, 11 * Y + 3, s === 'low' ? 'low' : 'mid');
          a.add(x2(zo(t0), S.rockMaterial, J, { receive: !0 }));
        }
        return;
      }
      if (!w) {
        a.add(e($n(3 + l0 * 4, 'summit', 'mid', l0 ? 'snow' : 'moss'), c, j, { outline: Fe, receive: !0 }));
        return;
      }
      yf(!!l0, s).forEach((Y, J, t0) => {
        const u0 = j.filter((Z, Q) => Q % t0.length === J);
        u0.length ? a.add(e(Y, c, u0, { outline: Fe, receive: !0 })) : Y.dispose();
      });
    }
  });
  {
    const j = [[], [], [], []],
      l0 = (J, t0) => Math.abs(J - Or.x) < 4.35 && t0 < Or.z + 4.2;
    for (let J = 0, t0 = Math.round(137.4 * q1); J < t0; J++) {
      const u0 = Q0.minX + M() * (Q0.maxX - Q0.minX),
        Z = Q0.minZ + M() * (Q0.maxZ - Q0.minZ);
      if (
        N(u0, Z) < 1.8 ||
        $.some((v0) => Math.hypot(u0 - v0.x, Z - v0.z) < (v0.grass || v0.r - 0.5)) ||
        (u0 > Lo.minX && u0 < Lo.maxX && Z < Lo.maxZ) ||
        p(u0, Z, 0)
      )
        continue;
      const Q = Eo(u0, Z),
        m0 = 0.6 + M() * 0.6,
        w0 = M() * W0;
      if (Q === 3 || (S && l0(u0, Z))) continue;
      const x0 = S ? m0 * (0.66 + 0.78 * ho(J, Q, 33)) : m0,
        g0 = S ? [x0, m0 * (0.44 + 0.74 * ho(J, Q, 85)), x0] : m0;
      j[Q].push({ p: [u0, 0, Z], s: g0, r: [0, w0, 0] });
    }
    if (S) {
      const J = tt(88911);
      for (const {
        p: [t0, , u0],
        s: Z,
      } of Gt[0]) {
        const Q = Eo(t0, u0),
          m0 = J() * W0;
        for (let w0 = 0; w0 < 3; w0++) {
          const x0 = m0 + w0 * 0.41 + 0.18 * J(),
            g0 = Z * (0.78 + 0.42 * J()),
            v0 = t0 + g0 * Math.sin(x0),
            I0 = u0 + g0 * Math.cos(x0);
          N(v0, I0) < 1.85 ||
            l0(v0, I0) ||
            j[Q].push({ p: [v0, 0, I0], s: 0.46 + J() * 0.43, r: [0, J() * W0, 0] });
        }
      }
    }
    const Y = [
      [8174680, 15906504],
      [5216834, 16177248],
      [12884560, 12607530],
      [15265524, 13688040],
    ];
    j.forEach((J, t0) => {
      if (!J.length) return;
      if (S) {
        zn.push({ kind: rr(t0), list: J, small: !0, grass: !0 });
        return;
      }
      const u0 = [];
      for (let Q = 0; Q < 5; Q++)
        u0.push({
          g: new vt(0.07, 0.6, 3),
          m: k0([(Q - 2) * 0.09, 0.28, (((Q * 7) % 5) - 2) * 0.06], [(Q - 2) * 0.25, Q, 0]),
          c: Y[t0][0],
        });
      u0.push({ g: new Ht(0.08, 5, 3), m: k0([0.05, 0.58, 0]), c: Y[t0][1] });
      const Z = e(zo(u0), c, J, { outline: Fe });
      (Z.traverse((Q) => {
        Q.castShadow = !1;
      }),
        Rt.small.add(Z));
    });
  }
  let Yt = null;
  if (w) {
    const j = lt.flatMap((l0, Y) =>
      l0.map((J, t0) => ({ kind: S && J.small ? rr(Y, !0) : J.geo, list: j0[Y][t0], small: !!J.small })),
    );
    ((Yt = qi([...j, ...q0, ...zn], {
      tier: s,
      chibiPhone: !!i,
      reuse: o.cinderPhone,
      sprays: S == null ? void 0 : S.sprays,
    })),
      a.add(Yt.group),
      (S ? a : Rt.small).add(Yt.small));
  }
  if (i0.length) {
    const j = new wo(zo(i0), S.rockMaterial);
    ((j.name = 'summitCrags'), (j.castShadow = j.receiveShadow = !0), a.add(j));
  }
  for (const j of G)
    if (j.length) {
      const l0 = zo(j);
      a.add(
        S
          ? qc(l0, c, { outline: !1, receive: !0 })
          : n(sa(l0, c, [{ p: [0, 0, 0] }], { outline: We, receive: !0 }, 0)),
      );
    }
  if (w)
    for (const j in y0)
      y0[j].length &&
        a.add(
          n(
            qc(zo(y0[j]), Tn(16777215, { map: Ve(ee[j]), vertexColors: !0 }), {
              outline: j === 'stone' || j === 'paving' || j === 'roof' ? We : Fe,
              receive: !0,
            }),
          ),
        );
  let Ze = null;
  if (I.length) {
    const j = new wo(zo(I), new cs({ color: new X0(3.1, 1.3, 0.34) }));
    ((j.castShadow = !1), (j.name = 'hoasonLampCores'), a.add(j));
  }
  D.length && (Ze = c2(a, D, S ? 0.44 : 1));
  const Xc = (() => {
    const l0 = new Float32Array(780),
      Y = new Float32Array(260 * 3),
      J = [],
      t0 = new Dt();
    (t0.setAttribute('position', new At(l0, 3)), t0.setAttribute('color', new At(Y, 3)));
    const u0 = new t2({
      size: S ? 0.11 : 0.16,
      vertexColors: !0,
      transparent: !0,
      opacity: 0.9,
      depthWrite: !1,
    });
    S &&
      (u0.onBeforeCompile = (v0) => {
        ((v0.vertexShader = v0.vertexShader.replace(
          '#include <fog_vertex>',
          `#include <fog_vertex>
 gl_PointSize = min(gl_PointSize, 5.);`,
        )),
          (v0.fragmentShader = v0.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
 diffuseColor.a *= 1.-smoothstep(.12,.5,length(gl_PointCoord-.5));`,
          )));
      });
    const Z = new o2(t0, u0);
    ((Z.frustumCulled = !1), a.add(Z));
    const Q = tt(5),
      m0 = new X0(),
      w0 = [
        [16172244, 16771312],
        [16184e3, 14217376],
        [14181422, 15512640],
        [16777215, 15397626],
      ],
      x0 = (v0, I0, C0, L0) => {
        const K = I0 + (Q() - 0.5) * 50,
          a0 = C0 + (Q() - 0.5) * 40;
        ((l0[v0 * 3] = K), (l0[v0 * 3 + 1] = L0 ? 9 + Q() * 3 : Q() * 12), (l0[v0 * 3 + 2] = a0));
        const f0 = Eo(K, a0),
          h0 = w0[f0];
        (m0.set(h0[(Q() * 2) | 0]),
          (Y[v0 * 3] = m0.r),
          (Y[v0 * 3 + 1] = m0.g),
          (Y[v0 * 3 + 2] = m0.b),
          (J[v0] = { vy: f0 === 1 ? 0.3 + Q() * 0.3 : 0.6 + Q() * 0.8, ph: Q() * W0, s: f0 }));
      };
    let g0 = !1;
    return {
      pts: Z,
      update(v0, I0, C0) {
        if (!Z.visible) return;
        const L0 = C0 ? C0.x : 0,
          K = C0 ? C0.z : 0;
        if (!g0) {
          for (let a0 = 0; a0 < 260; a0++) x0(a0, L0, K, !1);
          g0 = !0;
        }
        for (let a0 = 0; a0 < 260; a0++) {
          const f0 = J[a0];
          ((l0[a0 * 3] += Math.sin(I0 * 1.3 + f0.ph) * 0.6 * v0 + 0.25 * v0),
            (l0[a0 * 3 + 1] -= f0.vy * v0),
            (l0[a0 * 3 + 2] += Math.cos(I0 * 1.1 + f0.ph) * 0.4 * v0),
            (l0[a0 * 3 + 1] < 0 || Math.abs(l0[a0 * 3] - L0) > 30 || Math.abs(l0[a0 * 3 + 2] - K) > 24) &&
              x0(a0, L0, K, l0[a0 * 3 + 1] < 0));
        }
        ((t0.attributes.position.needsUpdate = !0), (t0.attributes.color.needsUpdate = !0));
      },
    };
  })();
  if (w && c0) {
    const { g: j, X: l0, Y, PX: J } = c0,
      t0 = Hn(64, 64),
      u0 = t0.getContext('2d'),
      Z = u0.createRadialGradient(32, 32, 0, 32, 32, 32);
    (Z.addColorStop(0, 'rgba(30,22,34,0.46)'),
      Z.addColorStop(0.5, 'rgba(30,22,34,0.22)'),
      Z.addColorStop(1, 'rgba(30,22,34,0)'),
      (u0.fillStyle = Z),
      u0.fillRect(0, 0, 64, 64));
    for (const Q of r) {
      if (Q.r > 2.4) continue;
      const m0 = (Q.r * 2 + 0.4) * J;
      j.drawImage(t0, l0(Q.x) - m0, Y(Q.z) - m0, 2 * m0, 2 * m0);
    }
    for (const Q of l)
      j.drawImage(
        t0,
        l0(Q.minX - 1.1),
        Y(Q.minZ - 1.1),
        (Q.maxX - Q.minX + 2 * 1.1) * J,
        (Q.maxZ - Q.minZ + 2 * 1.1) * J,
      );
    if (((e0.needsUpdate = !0), o0)) {
      const Q = o0,
        m0 = Q.side / 2;
      for (const w0 of r) {
        if (w0.r > 2.4 || Math.abs(w0.x - Ct.x) > m0 + 2 || Math.abs(w0.z - Ct.z) > m0 + 2) continue;
        const x0 = (w0.r * 2 + 0.4) * Q.PX;
        Q.g.drawImage(t0, Q.X(w0.x) - x0, Q.Y(w0.z) - x0, 2 * x0, 2 * x0);
      }
      B.needsUpdate = !0;
    }
  }
  S == null || S.dress({ circles: r, boxes: l, lamps: D, flames: x, span: H, trees: Yt });
  const na = f2(Q0, r, l);
  function Yr(j, l0, Y, J, t0) {
    for (let u0 = 0; u0 < x.length; u0++) {
      const Z = x[u0],
        Q = Math.sin(l0 * 9 + u0) * 0.08 + Math.sin(l0 * 14.3 + u0 * 2) * 0.05;
      Z.scale.set(1 - Q * 0.5, 1 + Q, 1 - Q * 0.5);
    }
    for (const u0 of g) u0(l0);
    (Ze == null || Ze(l0, !0, 0.28), z == null || z.update(l0));
    for (const u0 of y) u0.o.rotation.z = Math.sin(l0 * 1.6 + u0.ph) * 0.05;
    (Xc.update(j, l0, Y),
      Yt == null || Yt.update(j, l0, Y),
      S == null || S.update(j, l0, Y, J === 'preview' ? t0 : null));
  }
  function _r(j) {
    ['high', 'mid', 'low'].includes(j) &&
      ((s = j),
      (Rt.small.visible = j !== 'low'),
      (Xc.pts.visible = j !== 'low'),
      Yt == null || Yt.setDetail(j),
      S == null || S.setDetail(j));
  }
  (_r(s), Yr(0, 0, null));
  const Oi = Is.map((j) => j.map((l0) => l0.slice()));
  return {
    bounds: { ...Q0 },
    circles: r,
    boxes: l,
    resolve: na,
    roads: Oi,
    wallZ: null,
    safeZone: { x: Dn.x, z: Dn.z, r: 8 },
    spots: {},
    shopSpots: bc.map((j) => ({ ...j, f: Math.atan2(Dn.x - j.x, Dn.z - j.z) })),
    kingSpots: Cn.map((j) => ({ ...j })),
    campSpots: Se.map((j) => ({ ...j, mobs: j.mobs.map((l0) => l0.slice()) })),
    ambientEmitters: [],
    fires: b,
    update: Yr,
    gates: [],
    gateEmitters: [],
    setGateHealth() {},
    gateHit() {},
    spawns: [],
    setSpawnActive() {},
    prepareDetail: (j) => (Yt == null ? void 0 : Yt.prepareDetail(j)),
    setDetail: _r,
    cullTrees:
      Yt || i
        ? (j, l0, Y = !!l0) => {
            if (!a.visible) return;
            const J = i == null ? void 0 : i.cull(j, l0, Y, s === 'high');
            Yt == null || Yt.cull(j, l0, S == null ? void 0 : S.clearing, J);
          }
        : void 0,
    setHour(j) {
      w &&
        (z == null || z.setHour(j),
        S == null || S.setHour(j),
        (P = ws.dusk.shaft + (ws.night.shaft - ws.dusk.shaft) * j));
    },
    setDuel: S == null ? void 0 : S.setDuel,
    zoneMarker: S == null ? void 0 : S.zoneMarker,
    setDirect() {},
    getDetail: () => s,
    setStorm() {},
  };
}
function Cu(t, o) {
  const s = [],
    a = (n, e, c) =>
      t.some((r) => Math.hypot(n - r.x, e - r.z) < r.r + c) ||
      o.some((r) => n > r.minX - c && n < r.maxX + c && e > r.minZ - c && e < r.maxZ + c);
  for (const n of Se) a(n.x, n.z, n.r + lr) && s.push({ camp: n.id });
  for (const n of Cn) a(n.x, n.z, n.r + 2) && s.push({ king: n.type });
  let i = 0;
  Is.forEach((n, e) => {
    for (let c = 0; c < n.length - 1; c++) {
      const [r, l] = n[c],
        [f, h] = n[c + 1],
        d = Math.hypot(f - r, h - l);
      for (let u = 0; u <= d; u += 1) {
        i++;
        const p = r + ((f - r) * u) / d,
          m = l + ((h - l) * u) / d;
        if (a(p, m, 1)) {
          s.push({ path: e, at: [Math.round(p), Math.round(m)] });
          return;
        }
      }
    }
  });
  for (const n of bc) a(n.x, n.z, 0.6) && s.push({ shop: n.id });
  for (const [n, [e, c]] of Object.entries(Zi)) a(e, c, 0.5) && s.push({ npc: n });
  a(Dn.x, Dn.z, Dn.r) && s.push({ spawn: 1 });
  for (let n = 0; n < 4; n++) {
    const e = (n / 4) * W0 + Math.PI / 4,
      c = Ct.x + Math.cos(e) * Ct.r * 0.36,
      r = Ct.z + Math.sin(e) * Ct.r * 0.36;
    a(c, r, 0.5) && s.push({ ringSeat: n });
  }
  return {
    violations: s,
    checked: { lanes: 0, gateRoutes: 0, zones: Se.length + Cn.length, shops: bc.length, pathPoints: i },
  };
}
export {
  Iu as buildHoaSon,
  Iu as buildWorld,
  Cu as hoasonClearance,
  Cu as laneClearanceReport,
  Tu as prepareWorld,
  Eo as seasonAt,
  Ls as seasonWeights,
};
