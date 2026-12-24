import { as as B, G as I, V, k as D, l as v } from './three.module-DmVVhVvg.js';
import { K as j } from './chibi-yW9gdNv3.js';
import { i as K } from './surface-CT07vKRX.js';
const O = [-1, 1],
  S = 1710370,
  T = 4739168,
  X = 11056572,
  Y = 12621138,
  Z = 8937787,
  q = 15128247,
  C = 9973275,
  E = 9603456,
  J = [3.35, 0.64, 0.068],
  L = [0.13, 1.74, 2.96],
  Q = [0.081, 2.29, 1.04],
  { sin: G, cos: k, PI: N } = Math;
function P(d, a, y) {
  const b = d.map(([t, s, o]) => new V(t, s, o)),
    f = new V(...y),
    u = new V(),
    m = new V(),
    w = [],
    z = [],
    g = [],
    A = [];
  for (let t = 0; t < b.length; ++t) {
    const s = b[t],
      [, , , o, r = o, c = 1] = d[t];
    (u.subVectors(b[Math.min(t + 1, b.length - 1)], b[Math.max(0, t - 1)]).normalize(),
      Math.abs(f.dot(u)) > 0.996 && (Math.abs(u.z) < 0.9 ? f.set(0, 0, 1) : f.set(1, 0, 0)),
      f.addScaledVector(u, -f.dot(u)).normalize(),
      m.crossVectors(u, f));
    for (let e = 0; e <= a; e++) {
      const i = w.length / 3,
        h = (2 * N * e) / a,
        l = Math.max(5e-4, o) * k(h),
        x = Math.max(5e-4, r) * G(h);
      w.push(s.x + f.x * l + m.x * x, s.y + f.y * l + m.y * x, s.z + f.z * l + m.z * x);
      const M = c * (0.96 + 0.09 * k(h * 3) + 0.08 * G(h * 2 + t * 1.7));
      (g.push(M, M, M),
        z.push(e / a, 1 - t / (b.length - 1)),
        e && t && A.push(i - a - 2, i - a - 1, i - 1, i - a - 1, i, i - 1));
    }
  }
  const p = new D();
  (p.setAttribute('position', new v(w, 3)),
    p.setAttribute('uv', new v(z, 2)),
    p.setAttribute('vcol', new v(g, 3)),
    p.setIndex(A),
    p.computeVertexNormals());
  const n = p.attributes.normal;
  for (let t = 0; t < n.count; t += a + 1) {
    u.fromBufferAttribute(n, t)
      .add(m.fromBufferAttribute(n, t + a))
      .normalize();
    for (const s of [t, t + a]) n.setXYZ(s, u.x, u.y, u.z);
  }
  return p;
}
function U(d, a, y) {
  let b = 0;
  const f = (n, t = [0, 0, 0]) => {
    const s = new I();
    return (s.position.set(...t), n.add(s), d.joints.push(s), s);
  };
  function u(n, t, s = [0, 0, 0]) {
    const o = new B();
    return (o.position.set(...s), t.add(o), (d.anchors[n] = o), o);
  }
  function m(n, t, s, o, r, c, e) {
    const i = Array.isArray(s),
      h = j.part(t, i ? j.basicHDR(...s) : d.M.t(s), { pos: r, scale: c, rot: e, outline: !1 });
    if (!i) {
      const [l, x] = K[o];
      (j.ptRaw(h, l, [2, 1], 0.21), (h.userData.gloss = x));
    }
    return (n.add(h), h);
  }
  function w(n, t, s, o, r = 'hide', c) {
    const e = Math.max(...o) < 0.14;
    return m(n, j.sph(1, e ? 8 : 14, e ? 5 : 10), t, r, s, o, c);
  }
  function z(n, t, s, o, r, c = [Math.PI / 2, 0, 0], e) {
    return m(n, j.torusG(o, r, a === 2 ? 5 : 3, a === 2 ? 18 : 11), t, 'iron', s, e, c);
  }
  function g(n, t, s, o = 'hide', r = 10, c = [1, 0, 0]) {
    const e = Math.max(4, Math.round(r * [0.48, 0.72, 1][a])),
      i = j.geo(y + '/' + b++, () => P(s, e, c));
    return m(n, i, t, o);
  }
  function A(n, t, s, o, r, c = [0, 0, 0], e = 'fur', i = 0.53, h) {
    const l = s.map((x, M) => 0.57 * x + 0.43 * o[M] + c[M]);
    return g(
      n,
      t,
      [
        [...s, r * 0.61, r * i * 0.6, 0.53],
        [...l, r, r * i, 1.16],
        [...o, 0, 0, 1.5],
      ],
      e,
      6,
      h,
    );
  }
  function p(n, t, s, o, r, c = r, e = 'iron') {
    return g(
      n,
      t,
      [
        [...s, r],
        [...o, c],
      ],
      e,
      8,
    );
  }
  return {
    body: d.rig,
    level: a,
    p: d,
    joint: f,
    anchor: u,
    oval: w,
    ring: z,
    shape: g,
    tip: A,
    tube: p,
    part: m,
    key: y,
    animate: (n) => d.sec.push(n),
    origin: d.spinG,
  };
}
export {
  q as a,
  X as b,
  Z as c,
  U as d,
  J as e,
  L as f,
  Y as g,
  T as h,
  S as i,
  Q as j,
  E as k,
  C as r,
  O as s,
};
