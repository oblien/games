import { V as G, au as N, k as T, l as U } from './three.module-DmVVhVvg.js';
import { r as C } from './toon-mYFpz2Z5.js';
function H(A, P) {
  const j = P === 'birch',
    S = P === 'bare',
    y = A === 'high',
    V = A === 'low',
    r = C(j ? 124 : 3118),
    b = B(),
    w = B();
  function B() {
    return { xyz: [], rgb: [], uv: [], indices: [] };
  }
  function I(o, n) {
    const t = new T();
    t.name = n;
    for (const [c, e, d] of [
      ['position', o.xyz, 3],
      ['color', o.rgb, 3],
      ['uv', o.uv, 2],
    ])
      e.length && t.setAttribute(c, new U(e, d));
    return (t.setIndex(o.indices), t.computeVertexNormals(), t);
  }
  function q(o, n, t, c) {
    o.indices.push(n, t, n + c, t, t + c, n + c);
  }
  const l = (o, n, t) => new G(o, n, t),
    g = (o, n, t, c) => o.clone().add(l(Math.sin(n) * t, c, Math.cos(n) * t));
  function M(o, n, t) {
    const c = l(1, 0, 0);
    for (const [e, d] of o.entries()) {
      const u = o[Math.min(e + 1, o.length - 1)]
        .clone()
        .sub(o[Math.max(0, e - 1)])
        .normalize();
      c.addScaledVector(u, -u.dot(c)).normalize();
      const h = u.clone().cross(c),
        i = b.xyz.length / 3;
      for (let f = 0; f < t; f++) {
        const s = (f * 2 * Math.PI) / t,
          a = n[e] * (1 + 0.12 * Math.sin(4 * s + e)),
          m = c.clone().multiplyScalar(Math.cos(s)).addScaledVector(h, Math.sin(s));
        b.xyz.push(...d.clone().addScaledVector(m, a).toArray());
        const p = N.smoothstep(m.y, 0.48, 0.93),
          z = 0.1 + 0.05 * Math.cos(s * 3 + e * 0.75),
          k = j ? 0.43 + 0.14 * Math.sin(e * 2.2 + s * 3) : 0;
        (b.rgb.push(z + p * 0.55 + k, z * 0.65 + p * 0.68 + k, z * 0.58 + p * 0.77 + k),
          e && q(b, i + f - t, i + ((f + 1) % t) - t, t));
      }
    }
  }
  function F(o, n, t, c, e, d) {
    const u = Math.sin(n),
      h = Math.cos(n),
      i = y ? 3 : 2;
    for (let f = 0; f <= i; f++)
      for (let s = -1; s <= 1; s++) {
        const a = w.xyz.length / 3,
          m = f / i,
          p = s * t * (j ? 0.35 : 0.47),
          z = t * m,
          k = c * m + 0.21 * t * Math.sin(m * Math.PI) + p * e - 0.23 * Math.abs(p);
        (w.xyz.push(o.x + z * u - p * h, o.y + k, o.z + z * h + p * u), w.uv.push(0.5 + 0.5 * s, m));
        const x = d * (0.63 + 0.54 * m);
        (j ? w.rgb.push(x * 1.1, x * 0.95, x * 0.81) : w.rgb.push(x * 1.03, x * 1.42, x * 1.29),
          f && s > -1 && q(w, a - 4, a - 3, 3));
      }
  }
  if (j) {
    const o = [
        l(0, -0.1, 0),
        l(-0.02, 0.47, 0),
        l(0.015, 1.45, 0.008),
        l(-0.045, 2.48, 0.09),
        l(0.02, 3.22, 0.05),
        l(0.13, 3.98, 0.045),
        l(0.1, 4.66, 0.14),
        l(0.26, 5.21, 0.08),
        l(0.18, 5.77, 0.07),
      ],
      n = [0.278, 0.204, 0.179, 0.15, 0.139, 0.112, 0.082, 0.05, 0.005];
    M(o, n, y ? 9 : 6);
    for (let t = 0; t < 49; t++) {
      const c = 0.5 + r() * 6,
        e = Math.floor(c),
        d = r() * Math.PI * 2,
        u = o[e].clone().lerp(o[e + 1], c - e),
        h = n[e] + (n[e + 1] - n[e]) * (c - e),
        i = b.xyz.length / 3,
        f = 0.05 + r() * 0.43;
      for (const s of [-1, 0, 1]) {
        const a = g(u, d + f * s, h * 1.017, 0.012 * s);
        for (const m of [-1, 1])
          (b.xyz.push(a.x, a.y + m * (s ? 0.006 : 0.023), a.z), b.rgb.push(0.052, 0.049, 0.054));
      }
      for (const s of [i, i + 2]) b.indices.push(s, s + 2, s + 1, s + 1, s + 2, s + 3);
    }
    for (let t = 0; t < 14; t++) {
      const c = 2.39 * t,
        e = o[3 + Math.floor(t / 3)],
        d = 1.03 - t * 0.047,
        u = g(e, c, d * 0.62, 0.53),
        h = g(u, c + 0.41, d * 0.4, 0.22 + r() * 0.33);
      M([e, u, h], [0.055, 0.035, 0.006], V ? 3 : 5);
      for (let i = 0; i < 6; i++) {
        const f = c + (i - 2.55) * 0.63 + r() * 0.29,
          s = 0.93 + 0.55 * r(),
          a = r() - 0.5,
          m = i === 2 ? 0.51 : -0.94 + 0.61 * r();
        i >= (V ? 2 : y ? 6 : 4) || F(i % 2 ? h : u, f, s, m, a, 1.2 + t * 0.018);
      }
    }
    return { wood: I(b, 'silver-bark'), crown: I(w, 'gold-birch') };
  }
  const v = [
    l(0, -0.13, 0),
    l(-0.12, 0.55, 0.05),
    l(0.05, 1.33, 0.13),
    l(-0.14, 1.82, 0.1),
    l(-0.08, 2.37, -0.06),
    l(0.24, 2.88, 0.11),
    l(0.19, 3.45, 0.23),
    l(-0.08, 3.95, 0.06),
  ];
  M(v, [0.37, 0.235, 0.195, 0.16, 0.12, 0.095, 0.057, 0.014], y ? 10 : 6);
  for (let o = 0; o < 6; o++) {
    const n = o * 2.4;
    M([v[1], g(v[0], n, 0.42, 0.24), g(v[0], n, 0.96, 0.07)], [0.15, 0.12, 0.022], 4);
  }
  for (let o = 0; o < 11; o++) {
    const n = o * 2.399 + r() * 0.49,
      t = (1.64 - o * 0.084) * (0.84 + 0.28 * r()),
      c = v[2 + Math.floor(o / 2)],
      e = g(c, n, t * 0.45, 0.31 + r() * 0.22),
      d = g(e, n - 0.64, t * 0.42, 0.14 + r() * 0.29),
      u = g(d, n + 0.17, t * 0.29, 0.12 + r() * 0.45);
    M([c, e, d, u], [0.109 - 0.006 * o, 0.063, 0.041, 0.008], y ? 6 : 4);
    for (let h = 0; h < 3; h++) {
      const i = n + [1.21, -1.32, 0.46][h] + r() * 0.4,
        f = [e, d, u][h],
        s = g(f, i, 0.23 + r() * 0.23, 0.11 + r() * 0.2);
      if (S) {
        const a = g(s, i + 0.7, 0.19, 0.22 + 0.07 * h);
        ((h === 2 || !V) && M([f, s, a], [0.042, 0.022, 0.002], y ? 5 : 3),
          y &&
            (M([s, g(s, i - 0.84, 0.24, 0.21)], [0.014, 0.001], 3),
            M([a, g(a, i + 1.23, 0.131, 0.085)], [0.008, 0.001], 3)));
      } else (h === 2 || !V) && M([f, s], [0.042, 0.009], 3);
      for (let a = 0; a < 3; a++) {
        const m = i + [0, -1.15, 1.4][a] + r() * 0.48,
          p = 0.67 + r() * 0.52,
          z = 0.58 * r() - 0.32,
          k = r() - 0.5,
          x = 0.9 + r() * 0.58;
        S || (V ? a || h === 1 : !y && a === 2) || F(a ? f : s, m, p * (V ? 1.24 : 1), z, k, x);
      }
    }
  }
  return { wood: I(b, 'maple-limbs'), crown: S ? null : I(w, 'snow-maple') };
}
export { H as w };
