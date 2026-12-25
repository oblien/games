import { aU as H, k as J, l as F } from './three.module-DmVVhVvg.js';
import { K as w } from './chibi-yW9gdNv3.js';
import { i as L } from './surface-CT07vKRX.js';
import { g as Q } from './carve-CQ-KlVJI.js';
const { sin: S, cos: W, PI: X, abs: et, min: Y, max: z } = Math,
  T = (t, A, f) => t + (A - t) * f,
  Z = 2 * X,
  nt = 3422271,
  rt = 3612700,
  at = 8552051,
  ct = 11635278,
  I = (t, A, f, N) => (t.level === 2 ? N : t.level ? f : A);
function lt(t, A, f = 1) {
  let N = 0;
  function O(h, p, o, s, m, n, e = !1, j = !1) {
    const g = w.geo('loom/' + A + '/' + N++, () => {
        const c = z(1, Math.round(f * s * I(t, 0.33, 0.58, 1))),
          l = z(1, Math.round(f * m * I(t, 0.33, 0.58, 1))),
          d = [],
          D = [],
          G = [],
          B = [];
        for (let x = 0; x <= Number(j); x++)
          for (let i = 0; i <= l; i++)
            for (let b = 0; b <= c; b++) {
              const r = d.length / 3,
                k = b / c,
                K = i / l,
                [P, q, C, E = 1] = n(k, K);
              (d.push(P, q, C), D.push(k, 1 - K));
              const R = E * (x ? 0.63 : 1);
              if ((G.push(R, R, R), b && i)) {
                const M = r - c - 2;
                !!x === e ? B.push(M, M + 1, r, M, r, r - 1) : B.push(M, r, M + 1, M, r - 1, r);
              }
            }
        const u = new J();
        return (
          u.setAttribute('position', new F(d, 3)),
          u.setAttribute('uv', new F(D, 2)),
          u.setAttribute('vcol', new F(G, 3)),
          u.setIndex(B),
          u.computeVertexNormals(),
          u
        );
      }),
      a = w.part(g, t.p.M.t(p), { outline: !1 }),
      [v, y] = L[o];
    return (w.ptRaw(a, v, [1, 1], 0.3), (a.userData.gloss = y), h.add(a), a);
  }
  function U(h, p, o, s, m = 22, n) {
    const e = s.length - 1,
      j = (y, c) => {
        const l = Y(e - 1, Math.floor(c * e)),
          d = s[l],
          [D, G, B, u] = d.slice(0, 4).map((K, P) => T(K, s[l + 1][P], c * e - l)),
          x = T(d[4] ?? 1, s[l + 1][4] ?? 1, c * e - l),
          i = Z * (y - 0.5),
          b = B * S(i),
          r = W(i),
          k = [b, D, G + u * r, x];
        return n ? n(k, i, c) : k;
      },
      g = f * I(t, 0.33, 0.58, 1),
      a = z(m, 5 / g),
      v = z(e * I(t, 1.5, 1.33, 1), 2 / g);
    return O(h, p, o, a, v, j, s[0][0] > s[e][0]);
  }
  function V(h, p, o, s, m = 0.005, n = 'iron') {
    const e = I(t, z(2, Math.ceil(o * 0.34)), Math.ceil(o * 0.51), Math.ceil(o * 0.873));
    return t.shape(
      h,
      p,
      Array.from({ length: e + 1 }, (j, g) => {
        const [a, v, y] = s(g / e);
        return [a, v, y, m];
      }),
      n,
      4,
    );
  }
  function _(h, p, o = 0.009, s = Q) {
    const m = w.geo('loom/boss/stud', () => new H()),
      n = w.part(m, t.p.M.t(s), { pos: p, scale: [o, o, o], outline: !1 });
    (w.ptRaw(n, 'engrave', [1, 1], 0.25), (n.userData.gloss = 0.94), h.add(n));
  }
  return { grid: O, loft: U, seam: V, stud: _ };
}
export {
  X as P,
  rt as a,
  I as b,
  W as c,
  Y as d,
  et as e,
  ct as g,
  nt as i,
  lt as l,
  z as m,
  at as p,
  S as s,
  Z as t,
};
