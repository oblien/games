// Ground meshes in tiles, near and far. Lifted from the original's world worker, unchanged.
import { noise, fbm, clamp, smooth, mix } from '../../sim/noise.js';
import { woods } from '../../sim/decor.js';
const TILE = 64,
  FAR_TILE = 256,
  o0 = 4,
  U = 128,
  h0 = 400,
  f0 = 6500,
  j0 = 3.3,
  c0 = 30,
  K = 32,
  u0 = 0.4;

class Terrain {
  constructor(s) {
    ((this.piste = s), (this.q = {}));
    const a = s.boite,
      r = (t, e) => e(t / FAR_TILE) * FAR_TILE;
    ((this.zone = {
        x0: r(a.x0 - h0, Math.floor),
        x1: r(a.x1 + h0, Math.ceil),
        z0: r(a.z0 - h0, Math.floor),
        z1: r(a.z1 + h0, Math.ceil),
      }),
      (this.pres = new Map()));
    for (let t = 0; t < s.n; t += 8)
      for (let e = -26; e <= 26; e += 13)
        for (let i = -26; i <= 26; i += 13) {
          const n = `${Math.floor((s.x[t] + i) / TILE)},${Math.floor((s.z[t] + e) / TILE)}`;
          this.pres.has(n) || this.pres.set(n, t * 0.5);
        }
  }
  liste() {
    const {
      piste: s,
      zone: a
    } = this,
    r = [{
        genre: 'loin',
        s: -1
      }],
      t = Math.floor(Math.floor(s.longueurTotale / u0) / K);
    for (let e = 0; e < t; e++) {
      const i = e * K * u0;
      r.push({
        genre: 'ruban',
        t: e,
        s: i
      }, {
        genre: 'gazon',
        t: e,
        s: Math.max(420 + i * 0.01, i + 1)
      });
    }
    for (const [e, i] of this.pres) {
      const [n, h] = e.split(',').map(Number);
      r.push({
        genre: 'fin',
        i: n,
        j: h,
        s: i
      });
    }
    for (let e = a.z0; e < a.z1; e += FAR_TILE)
      for (let i = a.x0; i < a.x1; i += FAR_TILE) {
        let n = 1 / 0,
          h = 0;
        for (let f = 0; f < s.n; f += 40) {
          const u = Math.hypot(s.x[f] - i - FAR_TILE / 2, s.z[f] - e - FAR_TILE / 2);
          u < n && ((n = u), (h = f * 0.5));
        }
        r.push({
          genre: 'moyen',
          x: i,
          z: e,
          s: Math.max(0, h - 420 + n * 0.3)
        });
      }
    return r.sort((e, i) => e.s - i.s);
  }
  faire(s) {
    const a =
      s.genre === 'ruban' ?
      this.#a(s.t * K) :
      s.genre === 'fin' ?
      this.#r(s.i * TILE, s.j * TILE, TILE, 1, o0, !0) :
      s.genre === 'moyen' ?
      this.#t(s.x, s.z) :
      this.#s();
    if (!a) return null;
    const r = a.pos;
    let t = 1e9,
      e = 1e9,
      i = 1e9,
      n = -1e9,
      h = -1e9,
      f = -1e9;
    for (let u = 0; u < r.length; u += 3)
      ((t = Math.min(t, r[u])),
        (n = Math.max(n, r[u])),
        (e = Math.min(e, r[u + 1])),
        (h = Math.max(h, r[u + 1])),
        (i = Math.min(i, r[u + 2])),
        (f = Math.max(f, r[u + 2])));
    return {
      genre: s.genre,
      s: s.s,
      ...a,
      sphere: [(t + n) / 2, (e + h) / 2, (i + f) / 2, Math.hypot(n - t, h - e, f - i) / 2],
    };
  }
  #e(s, a, r, t) {
    const e = this.piste,
      i = this.q,
      n = i.sur;
    return (
      (r[t] = n ? clamp(i.lat, -40, 40) : 40),
      (r[t + 1] = n ? Math.abs(i.lat) - e.a(e.demi, i.s) : 38),
      (r[t + 2] = woods(e, s, a, n ? i : null) * (n ? smooth(Math.abs(i.lat), 2, 7) * 0.75 + 0.25 : 1)),
      (r[t + 3] = n ? i.s : 0),
      n
    );
  }
  #a(s) {
    const a = this.piste,
      r = K + 3,
      t = c0 + 1,
      e = new Float32Array(r * t * 3),
      i = new Float32Array((K + 1) * t * 3),
      n = new Int8Array((K + 1) * t * 4),
      h = new Float32Array((K + 1) * t * 4);
    for (let f = 0; f < r; f++) {
      const u = Math.max(0, (s + f - 1) * u0),
        p = a.a(a.h, u),
        g = a.a(a.x, u),
        y = a.a(a.z, u),
        b = a.a(a.demi, u) + j0;
      for (let M = 0; M < t; M++) {
        const l = (M / c0) * 2 - 1,
          m = (l * 0.72 + l * Math.abs(l) * 0.28) * b,
          x = g + Math.cos(p) * m,
          w = y - Math.sin(p) * m,
          z = (f * t + M) * 3;
        ((e[z] = x),
          (e[z + 1] = a.hauteur(x, w, this.q)),
          (e[z + 2] = w),
          f > 0 && f < r - 1 && this.#e(x, w, h, ((f - 1) * t + M) * 4));
      }
    }
    for (let f = 1; f < r - 1; f++)
      for (let u = 0; u < t; u++) {
        const p = (f - 1) * t + u,
          g = ((f + 1) * t + u) * 3,
          y = ((f - 1) * t + u) * 3,
          b = (f * t + Math.min(c0, u + 1)) * 3,
          M = (f * t + Math.max(0, u - 1)) * 3,
          l = e[g] - e[y],
          m = e[g + 1] - e[y + 1],
          x = e[g + 2] - e[y + 2],
          w = e[b] - e[M],
          z = e[b + 1] - e[M + 1],
          I = e[b + 2] - e[M + 2],
          T = z * x - I * m,
          c = I * l - w * x,
          d = w * m - z * l,
          v = 127 / Math.hypot(T, c, d);
        ((n[p * 4] = T * v), (n[p * 4 + 1] = c * v), (n[p * 4 + 2] = d * v));
        const A = (f * t + u) * 3;
        ((i[p * 3] = e[A]),
          (i[p * 3 + 1] = e[A + 1] - (u === 0 || u === c0 ? 0.35 : 0)),
          (i[p * 3 + 2] = e[A + 2]));
      }
    return {
      pos: i,
      nor: n,
      info: h
    };
  }
  #r(s, a, r, t, e, i = !1) {
    const n = this.piste,
      h = this.q,
      f = r + 3,
      u = new Float32Array(f * f),
      p = (r + 1) ** 2,
      g = new Float32Array(p * 4),
      y = new Float32Array(p);
    for (let l = -1; l <= r + 1; l++)
      for (let m = -1; m <= r + 1; m++) {
        const x = s + m * t,
          w = a + l * t;
        if (((u[(l + 1) * f + m + 1] = n.hauteur(x, w, h)), m < 0 || l < 0 || m > r || l > r)) continue;
        const z = l * (r + 1) + m;
        this.#e(x, w, g, z * 4) &&
          i &&
          Math.abs(h.lat) < n.a(n.demi, h.s) + j0 - 1.55 &&
          h.s > 0.5 &&
          (y[z] = 0.8);
      }
    const b = new Float32Array(p * 3),
      M = new Int8Array(p * 4);
    for (let l = 0; l <= r; l++)
      for (let m = 0; m <= r; m++) {
        const x = l * (r + 1) + m,
          w = (l + 1) * f + m + 1;
        let z = u[w];
        const I = u[w - 1] - u[w + 1],
          T = u[w - f] - u[w + f];
        if (e > 1) {
          const d = (v, A) => {
            const N = A % e,
              O = A - N;
            return N ? v(O) + ((v(O + e) - v(O)) * N) / e : v(A);
          };
          m === 0 || m === r ?
            (z = d((v) => u[(v + 1) * f + m + 1], l)) :
            (l === 0 || l === r) && (z = d((v) => u[(l + 1) * f + v + 1], m));
        }
        ((b[x * 3] = s + m * t), (b[x * 3 + 1] = z - y[x]), (b[x * 3 + 2] = a + l * t));
        const c = 127 / Math.hypot(I, T, 2 * t);
        ((M[x * 4] = I * c), (M[x * 4 + 1] = 2 * t * c), (M[x * 4 + 2] = T * c));
      }
    return {
      pos: b,
      nor: M,
      info: g
    };
  }
  #t(s, a) {
    const r = FAR_TILE / o0,
      t = TILE / o0,
      e = this.zone,
      i = [],
      n = r + 1;
    for (let y = 0; y < r; y++)
      for (let b = 0; b < r; b++) {
        if (this.pres.has(`${(s + Math.floor(b / t) * TILE) / TILE},${(a + Math.floor(y / t) * TILE) / TILE}`))
          continue;
        const M = y * n + b;
        i.push(M, M + n, M + 1, M + 1, M + n, M + n + 1);
      }
    if (!i.length) return null;
    const h = this.#r(s, a, r, o0, 1),
      f = (y) => h.pos[y * 3 + 1],
      u = (y, b) => (h.pos[y * 3 + 1] = b),
      p = U / o0,
      g = (y, b, M) => {
        if (M) {
          for (let l = 0; l <= r; l++)
            if (l % p) {
              const m = l - (l % p);
              b(l, y(m) + ((y(m + p) - y(m)) * (l % p)) / p);
            }
        }
      };
    return (
      g(
        (y) => f(y),
        (y, b) => u(y, b),
        a === e.z0,
      ),
      g(
        (y) => f(r * n + y),
        (y, b) => u(r * n + y, b),
        a + FAR_TILE === e.z1,
      ),
      g(
        (y) => f(y * n),
        (y, b) => u(y * n, b),
        s === e.x0,
      ),
      g(
        (y) => f(y * n + r),
        (y, b) => u(y * n + r, b),
        s + FAR_TILE === e.x1,
      ), {
        ...h,
        idx: new Uint16Array(i)
      }
    );
  }
  #s() {
    const s = this.zone,
      a = s.x0 - Math.ceil(f0 / U) * U,
      r = s.z0 - Math.ceil(f0 / U) * U,
      t = ((s.x1 + f0 - a) / U) | 0,
      e = ((s.z1 + f0 - r) / U) | 0,
      i = t + 1,
      n = i * (e + 1),
      h = new Float32Array(n * 3),
      f = new Float32Array(n * 4),
      u = new Int8Array(n * 4),
      p = [],
      g = this.piste;
    for (let y = 0; y <= e; y++)
      for (let b = 0; b <= t; b++) {
        const M = y * i + b,
          l = a + b * U,
          m = r + y * U;
        h[M * 3] = l;
        let x = g.hauteur(l, m, this.q);
        ((l < s.x0 - 1 || l > s.x1 + 1 || m < s.z0 - 1 || m > s.z1 + 1) &&
          (x =
            0.24 * x +
            0.19 *
            (g.hauteur(l - 84, m, this.q) +
              g.hauteur(l + 84, m, this.q) +
              g.hauteur(l, m - 84, this.q) +
              g.hauteur(l, m + 84, this.q))),
          (h[M * 3 + 1] = x),
          (h[M * 3 + 2] = m),
          (f[M * 4] = 40),
          (f[M * 4 + 1] = 38),
          (f[M * 4 + 2] = woods(g, l, m, null)));
      }
    for (let y = 0; y <= e; y++)
      for (let b = 0; b <= t; b++) {
        const M = (z, I) => h[(clamp(I, 0, e) * i + clamp(z, 0, t)) * 3 + 1],
          l = M(b - 1, y) - M(b + 1, y),
          m = M(b, y - 1) - M(b, y + 1),
          x = 127 / Math.hypot(l, m, 2 * U),
          w = (y * i + b) * 4;
        ((u[w] = l * x), (u[w + 1] = 2 * U * x), (u[w + 2] = m * x));
      }
    for (let y = 0; y < e; y++)
      for (let b = 0; b < t; b++) {
        const M = a + b * U,
          l = r + y * U;
        if (M >= s.x0 && M < s.x1 && l >= s.z0 && l < s.z1) continue;
        const m = y * i + b;
        p.push(m, m + i, m + 1, m + 1, m + i, m + i + 1);
      }
    return {
      pos: h,
      nor: u,
      info: f,
      idx: new Uint32Array(p)
    };
  }
}

export { Terrain };
