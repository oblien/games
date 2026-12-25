// Grass blades along the trail, one buffer per stretch. Lifted from the original's world worker, unchanged.
import { noise, fbm, hash, clamp, smooth, mix } from '../../sim/noise.js';
import { woods } from '../../sim/decor.js';
const K = 32, u0 = 0.4;

const X0 = 9,
  y0 = 400,
  $0 = 6400,
  m0 = K * u0,
  O0 = 0.8,
  J = Math.round(m0 / O0) + 1,
  k = 13,
  p0 = (o) => o - Math.floor(o),
  b0 = (o, s) => {
    let a = p0(o * 0.1031),
      r = p0(s * 0.1031),
      t = a;
    const e = a * (r + 33.33) + r * (t + 33.33) + t * (a + 33.33);
    return ((a += e), (r += e), (t += e), p0((a + r) * t));
  },
  Q = (o, s) => {
    const a = Math.floor(o),
      r = Math.floor(s);
    let t = o - a,
      e = s - r;
    return (
      (t = t * t * (3 - 2 * t)),
      (e = e * e * (3 - 2 * e)),
      mix(mix(b0(a, r), b0(a + 1, r), t), mix(b0(a, r + 1), b0(a + 1, r + 1), t), e)
    );
  };

class Grass {
  constructor(s) {
    this.piste = s;
    const a = J * k * 2;
    this.g = {
      x: new Float32Array(a),
      y: new Float32Array(a),
      z: new Float32Array(a),
      bord: new Float32Array(a),
      bois: new Float32Array(a),
      nx: new Float32Array(a),
      nz: new Float32Array(a),
      bon: new Uint8Array(a),
    };
  }
  #e(s) {
    const a = this.piste,
      r = this.g,
      t = {};
    for (let e = 0; e < 2; e++)
      for (let i = 0; i < J; i++) {
        const n = s + i * O0,
          h = a.a(a.demi, n),
          f = a.a(a.h, n),
          u = a.a(a.x, n),
          p = a.a(a.z, n),
          g = e ? 1 : -1;
        for (let y = 0; y < k; y++) {
          const b = y / (k - 1),
            M = g * (h - 0.35 + (X0 + 0.35) * b * (0.35 + 0.65 * b)),
            l = u + Math.cos(f) * M,
            m = p - Math.sin(f) * M,
            x = (e * J + i) * k + y;
          ((r.x[x] = l),
            (r.z[x] = m),
            (r.y[x] = a.hauteur(l, m, t)),
            (r.bon[x] = t.sur && Math.abs(t.s - n) < 5 && Math.sign(t.lat) === g ? 1 : 0),
            (r.bord[x] = t.sur ?
              t.dist - a.a(a.demi, t.s) - 0.5 * Math.max(0, a.a(a.releve, t.s) * Math.sign(t.lat)) :
              40),
            (r.bois[x] = t.sur ? woods(a, l, m, t) * (smooth(Math.abs(t.lat), 2, 7) * 0.75 + 0.25) : 0));
        }
      }
    for (let e = 0; e < 2; e++)
      for (let i = 0; i < J; i++)
        for (let n = 0; n < k; n++) {
          const h = (d, v) => (e * J + clamp(d, 0, J - 1)) * k + clamp(v, 0, k - 1),
            f = h(i + 1, n),
            u = h(i - 1, n),
            p = h(i, n + 1),
            g = h(i, n - 1),
            y = r.x[f] - r.x[u],
            b = r.y[f] - r.y[u],
            M = r.z[f] - r.z[u],
            l = r.x[p] - r.x[g],
            m = r.y[p] - r.y[g],
            x = r.z[p] - r.z[g];
          let w = m * M - x * b,
            z = x * y - l * M,
            I = l * b - m * y;
          const T = Math.hypot(w, z, I) * Math.sign(z) || 1,
            c = h(i, n);
          ((r.nx[c] = w / T), (r.nz[c] = I / T));
        }
  }
  faire(s) {
    const a = this.piste,
      r = a.def.vegetal,
      t = a.def.sol,
      e = this.g,
      i = s * m0,
      n = {
        dense: 1,
        haut: 1,
        ...r.gazon
      },
      h = Math.round($0 * Math.min(1, n.dense));
    if (i + m0 > a.longueurTotale - 1) return null;
    this.#e(i);
    let f = ((s + 1) * 2654435761) >>> 0;
    const u = () => (
        (f ^= f << 13),
        (f >>>= 0),
        (f ^= f >>> 17),
        (f ^= f << 5),
        (f >>>= 0),
        f / 4294967296
      ),
      p = Math.floor(J / 2) * k + 2,
      g = e.x[p],
      y = e.y[p],
      b = e.z[p],
      M = new Int16Array(h * 4),
      l = new Uint8Array(h * 4),
      m = new Int8Array(h * 4);
    let x = 0;
    for (let z = 0; z < h; z++) {
      const I = u() < 0.5 ? 0 : 1,
        T = u() * (J - 1),
        c = u() ** 1.15 * (k - 1),
        d = Math.floor(T),
        v = Math.floor(c),
        A = T - d,
        N = c - v,
        O = (I * J + d) * k + v,
        R = u(),
        q = u(),
        P = u(),
        G = u(),
        B = u();
      if (!(e.bon[O] && e.bon[O + 1] && e.bon[O + k] && e.bon[O + k + 1])) continue;
      const S = (g0) => mix(mix(g0[O], g0[O + 1], N), mix(g0[O + k], g0[O + k + 1], N), A),
        C = S(e.x),
        H = S(e.z),
        M0 = S(e.bord) + (Q(C * 0.9, H * 0.9) - 0.5) * 0.45;
      if (M0 < 0.06) continue;
      const d0 = S(e.nx),
        x0 = S(e.nz);
      if (d0 * d0 + x0 * x0 > 0.62) continue;
      const T0 = S(e.bois),
        n0 = Q(C * 0.05, H * 0.05) * 0.6 + Q(C * 0.23, H * 0.23) * 0.4,
        Z0 = smooth(
          Q(C * 0.36 + 9, H * 0.36 + 9) * 0.55 + Q(C * 1.1, H * 1.1) * 0.25 + n0 * 0.28 - T0 * 0.1,
          0.92 - t.couvert,
          1.2 - t.couvert,
        ),
        S0 = smooth(T0 + (n0 - 0.5) * 0.6, 0.35, 0.9);
      if (R > (Z0 * (1 - 0.62 * S0) + 0.03 + 0.18 * smooth(M0, 1.2, 0.2) * n.dense) * smooth(M0, 0.02, 0.45))
        continue;
      const Y0 = t.bruyere ?
        smooth(Q(C * 0.27 + 31, H * 0.27 + 31) * 0.6 + Q(C * 0.9, H * 0.9) * 0.3 + n0 * 0.15, 0.4, 0.62) :
        0,
        N0 = q < Y0 * 0.85,
        J0 = S(e.y),
        K0 =
        n.haut *
        (0.115 + 0.16 * P * P + 0.13 * smooth(M0, 0.4, 3.5) * (0.4 + G)) *
        (0.65 + 0.7 * n0) *
        (1 - 0.35 * S0) *
        (N0 ? 1.25 : 1);
      ((M[x * 4] = (C - g) * y0),
        (M[x * 4 + 1] = (J0 - 0.015 - y) * y0),
        (M[x * 4 + 2] = (H - b) * y0),
        (M[x * 4 + 3] = clamp(K0, 0.03, 0.8) * 1e4),
        (l[x * 4] = B * 255),
        (l[x * 4 + 1] = clamp(0.5 + (Q(C * 0.7 + 50, H * 0.7) - 0.5) * 1.1 + (G - 0.5) * 0.5, 0, 1) * 255),
        (l[x * 4 + 2] = N0 ? 255 : 0),
        (l[x * 4 + 3] = (clamp(0.72 + 0.62 * n0, 0, 1.6) / 1.6) * 255),
        (m[x * 4] = d0 * 127),
        (m[x * 4 + 1] = x0 * 127),
        x++);
    }
    if (!x) return null;
    let w = 0;
    for (let z = 0; z < x; z++) w = Math.max(w, Math.hypot(M[z * 4], M[z * 4 + 1], M[z * 4 + 2]) / y0);
    return {
      genre: 'gazon',
      s: i,
      n: x,
      centre: [g, y, b],
      a: M.slice(0, x * 4),
      b: l.slice(0, x * 4),
      nor: m.slice(0, x * 4),
      sphere: [g, y, b, w + 0.8],
    };
  }
}

export { Grass };
