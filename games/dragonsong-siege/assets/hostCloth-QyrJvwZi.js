import { k as ft, l as T, V as q } from './three.module-DmVVhVvg.js';
import { K as W } from './chibi-yW9gdNv3.js';
const { PI: $, sin: S, cos: _ } = Math,
  ut = 2 * $;
function dt(h) {
  const G = (r, i, n) => (h.level === 2 ? n : h.level ? i : r);
  let X = 0;
  function K(
    r,
    i,
    n,
    e,
    t,
    s,
    { back: u = !1, lined: l = !1, closed: d = !1, blend: b, nap: V = 0, length: N = 0.06, furUV: Y } = {},
  ) {
    const E = X++,
      tt = W.geo(h.key + '/cloth/' + E, () => {
        const y = [],
          x = [],
          j = [],
          k = [];
        function H([c, o, f, a = 1, p, z], A, B, m = 1) {
          return (
            y.push(c, o, f),
            x.push(a * m, a * m, a * m),
            Y ? j.push(...Y(A, B)) : j.push(p ?? A, z ?? 1 - B),
            y.length / 3 - 1
          );
        }
        const ot = (c, o, f) => (u ? k.push(c, f, o) : k.push(c, o, f));
        for (let c = 0; c <= t; c++)
          for (let o = 0; o <= e; o++) {
            const f = o / e,
              a = c / t,
              p = H(s(f, a), f, a);
            o && c && (ot(p - e - 2, p - 1, p - e - 1), ot(p - e - 1, p - 1, p));
          }
        const w = new ft();
        (w.setAttribute('position', new T(y, 3)), w.setIndex(k), w.computeVertexNormals());
        const F = w.attributes.normal,
          g = new q(),
          M = new q();
        if (d)
          for (let c = 0; c <= t; c++) {
            const o = c * (e + 1);
            g.fromBufferAttribute(F, o)
              .add(M.fromBufferAttribute(F, o + e))
              .normalize();
            for (const f of [o, o + e]) F.setXYZ(f, g.x, g.y, g.z);
          }
        const J = Array.from(F.array);
        if (l) {
          const c = F.count;
          for (let o = 0; o < c * 3; o++) (y.push(y[o]), x.push(0.52 * x[o]), J.push(-J[o]));
          for (let o = 0; o < c * 2; o++) j.push(j[o]);
          for (let o = k.length - 1; o >= 0; o--) k.push(c + k[o]);
        }
        if (V) {
          let c = 1957;
          const o = () => (c = (Math.imul(1664525, c) + 1013904223) >>> 0) / 4294967296,
            f = new q(),
            a = new q(),
            p = new q(),
            z = new q(),
            A = (B, m) => B.fromArray(y, 3 * m);
          for (let B = 0; B < V; B++) {
            const m = o(),
              P = o() * 0.96,
              rt = Math.floor(m * e),
              st = Math.floor(P * t),
              ct = m * e - rt,
              L = P * t - st,
              O = rt + (e + 1) * st,
              R = O + e + 1,
              Q = N * (0.59 + 0.73 * o()),
              lt = Q * (0.053 + 0.094 * o());
            if (
              (A(p, O).lerp(A(f, R), L),
              A(z, O + 1).lerp(A(f, R + 1), L),
              M.subVectors(z, p).normalize(),
              a.copy(p).lerp(z, ct),
              A(f, R)
                .lerp(A(p, R + 1), ct)
                .sub(a)
                .normalize(),
              !M.lengthSq() || !f.lengthSq())
            )
              continue;
            (g
              .crossVectors(f, M)
              .normalize()
              .multiplyScalar(u ? -1 : 1),
              a.addScaledVector(g, -0.004));
            const et = x[3 * O] * (1 - L) + x[3 * R] * L,
              nt = H([...p.copy(a).addScaledVector(M, -lt), et], m, P, 0.59);
            (H([...z.copy(a).addScaledVector(M, lt), et], m + 0.009, P, 0.59),
              a
                .addScaledVector(f, Q)
                .addScaledVector(M, Q * (o() - 0.5) * 0.74)
                .addScaledVector(g, Q * (0.13 + 0.44 * o())),
              H([...a, et], m, P + 0.09, 1.04 + 0.68 * o()));
            for (let it = 0; it < 3; it++) J.push(g.x, g.y, g.z);
            ot(nt, nt + 2, nt + 1);
          }
        }
        return (
          (l || V) &&
            (w.setAttribute('position', new T(y, 3)), w.setAttribute('normal', new T(J, 3)), w.setIndex(k)),
          w.setAttribute('uv', new T(j, 2)),
          w.setAttribute('vcol', new T(x, 3)),
          w
        );
      }),
      D = h.part(r, tt, i, n);
    return (Y && W.ptRaw(D, 'hair', [1, 1], 0), b && (D.userData.blend = b), D);
  }
  function Z(r, i, n, e, t, s, u) {
    const l = t.length - 1;
    return K(
      r,
      i,
      n,
      e,
      l,
      (d, b) => {
        const V = Math.round(b * l),
          [N, Y, E, tt = E, D = 1, y = 0] = t[V],
          x = ut * (d - 0.5),
          j = [y + E * S(x), N, Y + tt * _(x), D];
        return (s == null || s(j, x, b, V), j);
      },
      { closed: !0, ...u },
    );
  }
  function U(r, i, n, e, t, s, u, l, d, b = 0) {
    return Z(
      r,
      i,
      n,
      e,
      [
        [t + d * 0.5, s, u, l],
        [t - d * 0.5, s, u, l, 1.5],
      ],
      (V, N) => {
        V[1] += b * S(N);
      },
    );
  }
  function C(r, i, n, e, t = 'hide', s) {
    return h.level < 2 ? h.oval(r, i, n, e, t, s) : h.part(r, W.sph(1, 6, 3), i, t, n, e, s);
  }
  function I(r, i, n, e, t, s, u) {
    return h.part(r, W.torusG(e, t, 3, 10), i, 'iron', n, u, s);
  }
  function v(r, i, n, e, t, s = 0) {
    return K(
      r,
      i,
      'damask',
      G(1, 2, 2),
      G(3, 5, 7),
      (u, l) => {
        const d = (u - 0.5) * t * (1 - 0.41 * l);
        return [
          n[0] + (e[0] - n[0]) * l + d + 0.034 * S(l * 5),
          n[1] + (e[1] - n[1]) * l + s * S($ * l) + d * 0.59 + 0.043 * S(l * 8),
          n[2] + (e[2] - n[2]) * l - 0.08 * l ** 4 * u,
          0.56 + 0.63 * u,
        ];
      },
      { lined: !0 },
    );
  }
  return { panel: K, wrap: Z, band: U, ribbon: v, lod: G, bead: C, loop: I };
}
function ht(h, G, X, K, Z, U, C, I = 1) {
  const { panel: v, lod: r } = G,
    i = I > 1.2,
    n = (e, t) => {
      const s = 0.66 + e * (ut - 1.32),
        u = _(s),
        l = S(s),
        d = 0.5 + 0.31 * _(22 * s + 0.18) + 0.19 * S(s * 13 + 2 * t),
        b = 0.51 + 0.83 * t - 0.087 * t * t + 0.072 * d + 0.046 * S($ * t);
      return [
        l * K * b,
        U + I * (0.091 * (1 - t * t) - 0.062 * t * t - 0.086 * u - 0.064 * d * t * t),
        Z * u * (b + 0.171) - 0.042,
        0.68 + d * 0.52 + 0.19 * S($ * t) - 0.33 * t * t,
      ];
    };
  if (
    (v(X, C, 'fur', i ? r(14, 24, 42) : r(10, 16, 32), r(2, 3, 4), n, {
      nap: i ? r(0, 73, 544) : r(0, 47, 257),
      length: I * 0.085,
    }),
    h.level === 2)
  )
    for (let e = 0; e < 23; e++) {
      const t = (e + 0.29) / 23;
      h.tip(
        X,
        e % 3 ? C : 10259319,
        n(t, 0.47).slice(0, 3),
        n(t + 0.009, 1.12 + 0.06 * _(9 * e)).slice(0, 3),
        I * 0.026,
        [0.005, 0.012, 0],
      );
    }
}
export { ut as a, ht as m, dt as t };
