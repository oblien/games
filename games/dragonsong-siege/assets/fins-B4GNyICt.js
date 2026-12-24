import { s as M } from './carve-CQ-KlVJI.js';
const { sin: a, cos: f, PI: r, abs: P } = Math;
function A(c, q, p, x) {
  const { p: b, joint: k, anchor: y } = c,
    { lod: l, panel: w } = q,
    { koi: o, dye: z, trim: I } = x,
    m = k(p, [0, 0, o ? -0.49 : -0.357]);
  function g(t, i, s, n) {
    if ((w(t, z, o ? 'iron' : 'plum', s, l(1, 2, 4), n, { lined: !0, back: i < 0 }), c.level === 2))
      for (let e = 0; e <= s; e += 2)
        w(
          t,
          I,
          'bone',
          1,
          3,
          (h, L) => {
            const j = n((e + 0.14 * h) / s, L * 0.98);
            return ((j[1] += 0.008), j);
          },
          { lined: !0 },
        );
  }
  const d = l(6, 8, 14);
  (g(m, 1, d, (t, i) => {
    const s = t * 2 - 1,
      n = P(s) ** 1.35;
    return [
      -s * (0.026 + 0.117 * i) + 0.078 * i * a(s * r) + 0.058 * a(r * i),
      s * (0.067 + i * (o ? 0.296 : 0.201)),
      -i * ((o ? 0.334 : 0.31) + 0.128 * n + 0.026 * f(t * d * r)),
      0.48 + 0.52 * i + 0.51 * n + 0.21 * f(t * d * r),
    ];
  }),
    y('tail', m, [0, 0, o ? -0.334 : -0.31]),
    c.animate(() => {
      m.rotation.y = (o ? 0.676 : 0.423) * a(b.move.time * (o ? 5.64 : 7.3));
    }));
  for (const t of M) {
    const i = k(p, [t * (o ? 0.184 : 0.268), -0.006, o ? 0.074 : -0.011]),
      s = l(4, 6, 10);
    (g(i, t, s, (n, e) => {
      const h = 0.042 + 0.083 * e;
      return [
        t * e * (0.298 + 0.084 * a(r * n) + 0.022 * f(n * s * r) - 0.109 * n),
        -0.062 * e - 0.081 * n * e + 0.069 * a(r * e),
        (0.5 - n) * h * 2 - e * (0.074 + 0.194 * n),
        0.75 + 0.59 * e + 0.35 * f(n * s * r),
      ];
    }),
      y(t === 1 ? 'handL' : 'handR', i, [t * 0.31, -0.118, -0.207]),
      c.animate(() => {
        const n = b.move;
        i.rotation.z = t * ((o ? 0.376 : 0.76) * a(n.time * (o ? 6.13 : 9.53)) - (o ? 0.621 * n.swing : 0));
      }));
  }
}
export { A as f };
