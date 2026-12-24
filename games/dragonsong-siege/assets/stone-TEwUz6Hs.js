import { r as K } from './toon-mYFpz2Z5.js';
import { k as W, l as E, b as X } from './three.module-DmVVhVvg.js';
const D = Math.PI * 2,
  T = (u, e, d) => [Math.sin(u) * e, d, Math.cos(u) * e],
  v = (u, e) => [u[0] + e[0], u[1] + e[1], u[2] + e[2]],
  F = (u, e, d) => u.map((a, f) => a + (e[f] - a) * d);
function L() {
  const u = [],
    e = [],
    d = new Map();
  function a(r, i) {
    u.push(...r);
    let x = d.get(i);
    (x || ((x = new X(i)), d.set(i, x)), e.push(x.r, x.g, x.b));
  }
  function f(r, i, x, b, w = b, m = b) {
    (a(r, b), a(i, w), a(x, m));
  }
  function o(r, i, x, b, w, m = w) {
    (f(r, i, x, w, w, m), f(r, x, b, w, m, m));
  }
  function M() {
    const r = new W();
    return (
      r.setAttribute('position', new E(u, 3)),
      r.setAttribute('color', new E(e, 3)),
      r.computeVertexNormals(),
      r
    );
  }
  return { tri: f, quad: o, geometry: M };
}
const Y = {
  dune: [5845811, 8734008, 11689794, 13469019, 15183734, 16767642],
  ochre: [5320759, 7486258, 10113340, 12153682, 14261092, 16106118],
  flint: [2827572, 4472402, 6905970, 8946314, 12038063, 15914941],
  shore: [3355204, 5327702, 7366249, 9734278, 11972253, 15783341],
  slate: [2631477, 4276314, 5593200, 8159637, 10594750, 13488343],
  summit: [3286839, 5259600, 6904677, 9469561, 12101784, 14405295],
};
function H(u, e, d, a, f) {
  const o = v(e, [d * 0.18, d * 0.83, 0]),
    M = (r) => {
      const [i, , x] = T(a + (D * r) / 5, d, 0);
      return v(e, [i, -0.16 * d, 0.74 * x]);
    };
  for (let r = 0; r < 5; r++) u.tri(o, M(r), M(r + 1), f[4], f[1], f[2]);
}
function J(u, e, d, a, f, o, M) {
  const r = (i) => v(i, [0, 0.006, 0]);
  u.tri(r(F(e, d, f)), r(F(e, d, f + o)), r(F(e, a, f * 0.91)), M);
}
function $(u, e, d = 'high', a = 'bare') {
  const f = L(),
    o = K(u),
    M = Y[e],
    r = d === 'low',
    i = d === 'high',
    x = e === 'shore',
    [b, w, m, k, y, p] = M,
    g = r ? 5 : i ? 9 : 7,
    P = D * o(),
    O = 0.11 + o() * 0.2,
    G = (0.72 + o() * 0.54) * (x ? 1.06 : 1),
    Q = 0.15 + 0.26 * o(),
    V = 0.36 - 0.72 * o(),
    C = [];
  for (let t = 0; t < g; t++) {
    const c = ((t + 0.31 * o()) * D) / g,
      l = 0.806 + 0.246 * o() - (t === 2 ? Q : 0),
      s = (n) => Math.sign(n) * Math.abs(n) ** (x ? 0.91 : 0.68);
    C.push({
      x: s(Math.sin(c)) * l,
      z: s(Math.cos(c)) * l,
      tilt: O * Math.sin(c + P),
      nick: 0.147 * (o() - 0.5),
      chip: o(),
      wash: o(),
    });
  }
  const A = (t, c, l, s) =>
    C.map((n) => {
      const h = c - n.chip * l + 0.17 * t * (n.wash - 0.5);
      return [n.x * h + t * V, G * (t + n.tilt * s + n.nick), n.z * h - t * 0.12];
    });
  let q = A(-0.8, 0.69, 0.1, 0.2);
  for (let t = 0; t < g; t++) f.tri([0, -0.89 * G, 0], q[(t + 1) % g], q[t], b);
  function j(t, c, l, s = !1) {
    for (let n = 0; n < g; ++n) {
      const h = (n + 1) % g,
        I = C[n].wash,
        S = s && I < 0.28 ? w : c,
        U = s && I < 0.34 ? c : l;
      (f.tri(q[n], q[h], t[h], S, S, U), f.tri(q[n], t[h], t[n], S, U, s && I > 0.64 ? y : U));
    }
    q = t;
  }
  if ((j(A(-0.19, 1.025, 0.04, 0.18), b, m), !r)) {
    const t = A(0.077, 0.98, 0.132, 0.9);
    j(t, m, k, !0);
    const c = t.map(([l, s, n], h) => {
      const I = 0.025 + 0.147 * Math.max(0, Math.cos((h * D) / g - P));
      return [l * (1 - I), s + 0.039, n * (1 - I)];
    });
    (j(c, m, w), i && j(A(0.183, 0.95, 0.18, 0.85), w, k, !0));
  }
  const R = A(0.362, 0.914, 0.34, 0.94);
  j(R, m, k, !0);
  const B = A(0.478, 0.714, 0.34, 1);
  j(B, k, y, !0);
  const N = [V * 0.75, G * 0.6, -0.1];
  for (let t = 0; t < g; t++) {
    const c = (t + 1) % g,
      l = C[t],
      s = a === 'moss' && (t < g * 0.33 || l.wash > 0.73),
      n = s ? 11119965 : l.chip < 0.29 ? m : y,
      h = s ? 7697220 : l.wash < 0.42 ? k : y;
    (f.tri(N, B[t], B[c], h, n, s ? 7503688 : k),
      i &&
        a !== 'snow' &&
        (t % 3 === 0 && J(f, N, B[t], B[c], 0.66, 0.05, p),
        (t === 1 || t === 2) && J(f, N, B[t], B[c], 0.83, 0.048, w)));
  }
  if (a === 'snow') {
    const t = A(0.5, 0.81, 0.13, 0.88);
    for (const [c, l] of t.entries()) l[1] -= C[c].wash * 0.12;
    ((q = A(0.39, 0.64, 0.14, 0.85)),
      j(t, 7569312, 11913442),
      r || j(A(0.59, 0.78, 0.13, 0.84), 13031659, 15792127),
      j(A(0.69, 0.5, 0.09, 0.61), 14806520, 16579839));
    for (let c = 0; c < g; c++)
      f.tri([0.02, 0.78 * G, -0.05], q[c], q[(c + 1) % g], 16777215, 15266815, 16448511);
  }
  if (i && x) {
    for (let t = 0; t < 7; t++) {
      const c = P + t * 2.4;
      H(f, T(c, 0.88 + o() * 0.3, -0.32), 0.14 + o() * 0.19, c, M);
    }
    if (a === 'moss')
      for (let t = 0; t < 24; t++) {
        const c = t % 3,
          l = t * 2.4,
          s = F(N, F(B[c], B[c + 1], o()), 0.45 + o() * 0.54),
          n = v(s, T(l, 0.065 + o() * 0.09, 0.037)),
          h = v(s, T(l - 0.74, 0.077, 0.032)),
          I = v(s, T(l + 0.74, 0.077, 0.035));
        (f.tri(s, h, I, 5660727, 8424525, 8688717),
          f.tri(h, n, I, 8491336, t % 5 ? 12961139 : 16764618, 8887372));
      }
  }
  if (i && a === 'sand') {
    const t = T(P, 0.76, -0.37),
      c = [];
    for (let s = 0; s < 5; s++) {
      const n = T(P + (s * D) / 5, 0.27 + 0.18 * o(), 0.25 + o() * 0.185);
      c.push(v(t, n));
    }
    const l = v(t, [0, 0.44, 0]);
    for (let s = 0; s < 5; s++) {
      const n = c[s],
        h = c[(s + 1) % 5];
      (f.tri(l, n, h, y, k, y), f.quad([n[0], -0.48, n[2]], [h[0], -0.48, h[2]], h, n, b, s % 2 ? k : m));
    }
    for (let s = 0; s < 5; s++) {
      const n = P + (s % 2) * Math.PI + (o() - 0.5) * 1.08;
      H(f, T(n, 0.92 + 0.36 * o(), -0.28), s < 2 ? 0.25 : 0.09 + 0.11 * o(), n, M);
    }
  }
  const z = f.geometry();
  return ((z.userData.fieldstone = !0), z);
}
function tt(u, e, d = !1) {
  const a = L(),
    f = K(u + 42),
    o = [
      [-0.37, 0.25],
      [0.28, 0.25],
      [0.425, 0.18],
      [0.425, -0.13],
      [0.32, -0.25],
      [-0.31, -0.25],
      [-0.425, -0.14],
      [-0.425, 0.17],
    ],
    M = o.map(() => f()),
    r = [
      [-0.5 * e, 1.05, 5327696],
      [0.32 - e * 0.5, 1, 7695460],
      [0.38 - e * 0.5, 0.94, 5459019],
      [0.43 - e * 0.5, 1, 11248273],
      [0.36 * e, 1, 9210499],
      [0.46 * e, 0.96, 11183767],
      [0.5 * e, 0.82, 13090214],
    ];
  let i, x;
  for (const b of d ? [0, 4, 6] : [0, 1, 2, 3, 4, 5, 6]) {
    const [w, m, k] = r[b],
      y = o.map(([p, g], P) => [p * m, w - (b > 4 ? M[P] * 0.096 : 0), g * m]);
    if (!i) for (let p = 0; p < o.length; ++p) a.tri([0, -0.5 * e, 0], y[(p + 1) % o.length], y[p], k);
    if (i)
      for (let p = 0; p < o.length; ++p) {
        const g = (p + 1) % o.length;
        a.quad(i[p], i[g], y[g], y[p], x, k);
      }
    ((x = k), (i = y));
  }
  for (let b = 0; b < o.length; ++b) a.tri([0, e * 0.5, 0], i[b], i[(b + 1) % o.length], 13683645);
  return a.geometry();
}
export { D as T, L as a, $ as f, v as o, T as r, tt as s };
