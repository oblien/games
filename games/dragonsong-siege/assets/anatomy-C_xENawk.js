import { i as O, a as Y, s as Q } from './carve-CQ-KlVJI.js';
import { a as Z } from './hostCloth-QyrJvwZi.js';
const { sin: F, cos: q, PI: T, abs: U, max: V, min: _ } = Math;
function on(s, a, f, e, l, d, r = {}) {
  const { start: o = 0, arc: w = 1, warp: x } = r;
  return s.panel(
    a,
    f,
    e,
    l,
    d.length - 1,
    (g, v) => {
      const h = Math.round(v * (d.length - 1)),
        [c, u, p, I, P = 1, M = 0] = d[h],
        t = Z * (o + w * g - 0.5),
        m = q(t),
        n = [M + p * F(t), u + I * m, c, P * (0.83 + 0.28 * m + 0.093 * q(4 * t + v * 5))];
      return (x == null || x(n, t, h), n);
    },
    { closed: w === 1, back: !0, ...r },
  );
}
function tn(s, a, f, e, l, d, r, o, w, x, g = 0.76) {
  const v = [-0.13, e * g, e * 0.22],
    h = F(g) * e,
    c = q(g),
    u = (p, I = 0) => [e * l + h * o * p, d + I * o, r + c * o * p];
  (a.bead(f, O, u(0), [o, o * 0.76, o * 0.56], 'hide', v),
    a.bead(f, x, u(0.45), [o * 0.59, o * 0.46, o * 0.23], 'hide', v),
    s.level &&
      (a.bead(f, O, u(0.63), [o * 0.33, o * 0.41, o * 0.14], 'hide', v),
      s.tip(
        f,
        w,
        [e * l - o * e * c, d + 0.42 * o, r + o * U(h)],
        [e * l + 1.55 * o * e * c, d + 1.1 * o, r - 1.55 * o * U(h)],
        o * 0.43,
        [o * 0.34 * h, o * 0.42, o * 0.34 * c],
        'hide',
        0.62,
        [0, 1, 0],
      ),
      s.level === 2 && a.bead(f, Y, u(0.755, 0.21), [o * 0.14, o * 0.13, o * 0.105], 'bone')));
}
function en(s) {
  const { p: a } = s;
  s.animate(() => {
    a.spine.position.y = 0.075 * F(a.move.time * 3) + a.move.run * 0.08;
  });
}
function an(s, a, f) {
  const { p: e, joint: l, anchor: d, animate: r } = s,
    { y: o, z: w, x, w: g, coat: v, ankle: h, foot: c, hoof: u, metal: p, web: I } = f,
    P = p ? 'iron' : 'fur',
    M = a.lod(4, 6, 10);
  ((e.forelegs = !0),
    (e.hipSpan = x + g),
    r(() => {
      const t = e.move;
      ((e.spine.rotation.x -= 0.236 * t.swing),
        (e.spine.rotation.y -= 0.29 * t.slash),
        (e.skull.rotation.x += 0.13 * t.swing));
    }));
  for (const t of [!0, !1])
    for (const m of Q) {
      const n = g * (t ? 0.92 : 1.08),
        N = t ? w : -w,
        A = l(s.body, [m * x, 0, N]),
        z = n * (u ? 0.63 : 0.42),
        B = o - z,
        j = B * (t ? 0.449 : 0.49),
        k = B * (t ? 0.408 : 0.456),
        R = B * (t ? 0.239 : 0.29),
        E = l(A, [0, -j, 0]),
        G = l(E, [0, -k, 0]),
        S = l(G, [0, -R, 0]),
        W = [
          [n * 1.47, 0, n * 0.53, n * 0.86],
          [n * 0.28, 0, n * 1.07, n * 1.4],
          [-j * 0.48, t ? -0.08 * n : 0.18 * n, n * 0.96, n * 1.21],
          [-j, 0, n * 0.57, n * 0.71, 0.68],
        ];
      if (
        (a.wrap(A, v, P, M, W, null, {
          blend: { joint: e.spine, fn: (i, y) => 0.36 + (0.44 * y) / n },
          nap: p ? 0 : a.lod(0, 14, 87),
          length: n * 0.42,
        }),
        a.wrap(E, h, P, M, [
          [0.42 * n, 0, 0.46 * n, 0.54 * n, 0.48],
          [-0.032 * k, 0, 0.65 * n, 0.72 * n],
          [-k, 0, 0.38 * n, 0.455 * n, 0.72],
        ]),
        a.wrap(G, p ? c : h, P, M, [
          [0.19 * n, 0, 0.43 * n],
          [-R * 0.67, 0, 0.31 * n],
          [-R, 0.06 * n, 0.46 * n],
        ]),
        u)
      )
        for (const i of Q)
          a.wrap(S, c, 'bone', M, [
            [0.21 * n, 0, 0.26 * n, 0.42 * n, 0.72, i * n * 0.18],
            [-0.23 * n, 0.18 * n, 0.373 * n, 0.69 * n, 1.27, i * n * 0.306],
            [-z, 0.335 * n, 0.358 * n, 0.791 * n, 0.78, i * n * 0.39],
            [-z, 0.31 * n, 0, 0, 0.4, i * n * 0.39],
          ]);
      else {
        const i = I && !t,
          y = i ? 1.96 : 1.46;
        if (
          (a.wrap(S, c, p ? 'iron' : 'hide', M, [
            [0.21 * n, 0, 0.399 * n, 0.5 * n],
            [-0.09 * n, 0.42 * n, (i ? 0.88 : 0.68) * n, y * 0.64 * n],
            [-z, 0.51 * n, 0.44 * n, 0.72 * n, 0.67],
          ]),
          s.level)
        )
          for (let b = -1; b <= 1; b++) {
            const L = b * n * (i ? 0.49 : 0.335);
            s.shape(
              S,
              c,
              [
                [L, -n * 0.13, n * 0.58, 0.264 * n],
                [L, -0.22 * n, n * (y - b * b * 0.233), n * 0.245, 0.191 * n],
                [L, -z, n * (y + 0.223 - b * b * 0.217), 0.004],
              ],
              p ? 'iron' : 'hide',
              6,
            );
          }
      }
      (t && d(m === 1 ? 'handL' : 'handR', S, [0, -z, n]),
        r(() => {
          const { run: i, phase: y, rise: b, settle: L, bank: X } = e.move,
            H = y + (e.gait.hop ? (t ? T : 0) : (m * (t ? -1 : 1) * T) / 2),
            C = (t ? -0.071 : 0.27) + 0.32 * i * q(H),
            J = m * 0.091 * o + 0.446 * o * i * F(H) - R * F(C),
            K = B + b - i * o * 0.231 * V(0, q(H)) - R * q(C) - L * o * (0.21 + 0.08 * m) - N * X,
            D = (t ? -1 : 1) * Math.acos(_(1, V(-1, (J * J + K * K - j * j - k * k) / (2 * j * k))));
          ((A.rotation.x = -Math.atan2(J, K) - Math.atan2(k * F(D), j + k * q(D))),
            (E.rotation.x = D),
            (G.rotation.x = -A.rotation.x - D - C),
            S.rotation.set(C + 0.36 * L, m * (0.083 + 0.114 * L), 0));
        }));
    }
}
export { en as a, tn as e, on as h, an as s };
