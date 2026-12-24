import {
  j as V,
  bb as we,
  bc as ye,
  ak as be,
  R as _e,
  aq as ke,
  s as Ne,
  o as Ae,
  ag as Fe,
  bd as Ce,
  g as Ie,
  b7 as pe,
  aM as Se,
  aZ as Y,
  M as ne,
  v as ie,
  V as ae,
  Y as oe,
  a as re,
  be as De,
  G as Pe,
  I as se,
  as as Le,
  b as Te,
} from './three.module-DmVVhVvg.js';
function ze(e) {
  let n;
  do n = e.next();
  while (!n.done);
  return n.value;
}
function lt(e) {
  return ze(Ee(e));
}
function* Ee(e) {
  var w;
  const n = Object.values(e.attributes),
    i = e.attributes.position,
    t = i.count;
  if (
    t < 96 ||
    i.itemSize !== 3 ||
    !(i.array instanceof Float32Array) ||
    Object.keys(e.morphAttributes).length ||
    n.some((g) => g.isInterleavedBufferAttribute || g.isInstancedBufferAttribute || g.count !== t)
  )
    return;
  const a = new Uint32Array(i.array.buffer, i.array.byteOffset, t * 3),
    o = new Uint32Array(2 ** Math.ceil(Math.log2(t * 1.5))),
    r = o.length - 1,
    s = new Uint32Array(t),
    c = new Uint32Array(t);
  let f = 0;
  for (let g = 0; g < t; g++) {
    g && g % 4096 === 0 && (yield);
    const p = 3 * g;
    let h = Math.imul(a[p], 73856093) ^ Math.imul(a[p + 1], 19349663) ^ Math.imul(a[p + 2], 83492791);
    for (h = (h ^ (h >>> 16)) & r; o[h] && !Be(n, o[h] - 1, g);) h = (h + 1) & r;
    o[h] ? (s[g] = s[o[h] - 1]) : ((o[h] = g + 1), (c[f] = g), (s[g] = f++));
  }
  const d = (w = e.index) == null ? void 0 : w.array,
    l = f < 65536 ? Uint16Array : Uint32Array,
    m = d ? d.length : t,
    v = n.reduce((g, p) => g + p.itemSize * p.array.BYTES_PER_ELEMENT, 0);
  if ((t - f) * v <= l.BYTES_PER_ELEMENT * m - ((d == null ? void 0 : d.byteLength) || 0)) return;
  const M = new l(m);
  for (let g = 0; g < m; g++) M[g] = s[d ? d[g] : g];
  for (const g of n) {
    f > 4096 && (yield);
    const p = g.itemSize,
      h = new g.array.constructor(f * p);
    for (let x = 0; x < f; x++) {
      const _ = c[x] * p;
      for (let y = 0; y < p; y++) h[x * p + y] = g.array[_ + y];
    }
    ((g.array = h), (g.count = f));
  }
  e.setIndex(new V(M, 1));
}
function Be(e, n, i) {
  for (let t = 0; t < e.length; t++) {
    const { array: a, itemSize: o } = e[t];
    for (let r = 0; r < o; r++) if (a[n * o + r] !== a[i * o + r]) return !1;
  }
  return !0;
}
const j = [
    'weave',
    'twill',
    'silk',
    'brocade',
    'coin',
    'lattice',
    'hair',
    'fur',
    'longfur',
    'wood',
    'felt',
    'leather',
    'lamellar',
    'border',
    'engrave',
    'stone',
  ],
  Ue = 256,
  u = Ue,
  b = Math.PI * 2;
function Oe(e) {
  let n = e >>> 0;
  return () => {
    n = (n + 1831565813) >>> 0;
    let i = n;
    return (
      (i = Math.imul(i ^ (i >>> 15), i | 1)),
      (i ^= i + Math.imul(i ^ (i >>> 7), i | 61)),
      ((i ^ (i >>> 14)) >>> 0) / 4294967296
    );
  };
}
const le = (e) => ((e % u) + u) % u,
  fe = (e) => ((e = ((e % u) + u) % u), e > u / 2 ? e - u : e),
  T = (e, n, i) => {
    const t = Math.min(1, Math.max(0, (i - e) / (n - e)));
    return t * t * (3 - 2 * t);
  };
class Ge {
  constructor() {
    ((this.v = new Float32Array(u * u)), (this.m = new Float32Array(u * u)));
  }
  put(n, i, t, a, o) {
    const r = le(i) * u + le(n);
    ((this.v[r] += (t - this.v[r]) * a),
      o && (this.m[r] = o > 0 ? Math.max(this.m[r], a * o) : this.m[r] * (1 - a)));
  }
  fill(n) {
    for (let i = 0; i < u; i++)
      for (let t = 0; t < u; t++) {
        const a = i * u + t;
        this.v[a] = n(t + 0.5, i + 0.5, this.v[a]);
      }
  }
  seg(n, i, t, a, o, r, s = 0, c = 1) {
    const f = o / 2 + 1,
      d = t - n,
      l = a - i,
      m = d * d + l * l || 1e-9,
      v = Math.floor(Math.min(n, t) - f),
      M = Math.ceil(Math.max(n, t) + f),
      w = Math.floor(Math.min(i, a) - f),
      g = Math.ceil(Math.max(i, a) + f);
    for (let p = w; p <= g; p++)
      for (let h = v; h <= M; h++) {
        const x = h + 0.5 - n,
          _ = p + 0.5 - i;
        let y = (x * d + _ * l) / m;
        y = y < 0 ? 0 : y > 1 ? 1 : y;
        const F = x - y * d,
          N = _ - y * l,
          C = o / 2 - Math.sqrt(F * F + N * N) + 0.5;
        C > 0 && this.put(h, p, r, (C > 1 ? 1 : C) * c, s);
      }
  }
  poly(n, i, t, a = 0, o = 1) {
    for (let r = 0; r + 1 < n.length; r++) this.seg(n[r][0], n[r][1], n[r + 1][0], n[r + 1][1], i, t, a, o);
  }
  disc(n, i, t, a, o = 0, r = 1) {
    for (let s = Math.floor(i - t - 1); s <= Math.ceil(i + t + 1); s++)
      for (let c = Math.floor(n - t - 1); c <= Math.ceil(n + t + 1); c++) {
        const f = c + 0.5 - n,
          d = s + 0.5 - i,
          l = t - Math.sqrt(f * f + d * d) + 0.5;
        l > 0 && this.put(c, s, a, (l > 1 ? 1 : l) * r, o);
      }
  }
  ring(n, i, t, a, o, r = 0, s = 1, c = 0, f = b) {
    const d = t + a / 2 + 1;
    for (let l = Math.floor(i - d); l <= Math.ceil(i + d); l++)
      for (let m = Math.floor(n - d); m <= Math.ceil(n + d); m++) {
        const v = m + 0.5 - n,
          M = l + 0.5 - i;
        if (c !== 0 || f !== b) {
          let g = Math.atan2(M, v);
          if ((g < 0 && (g += b), g < c || g > f)) continue;
        }
        const w = a / 2 - Math.abs(Math.sqrt(v * v + M * M) - t) + 0.5;
        w > 0 && this.put(m, l, o, (w > 1 ? 1 : w) * s, r);
      }
  }
  strand(n, i, t, a = 1, o = 0, r = u) {
    for (let s = 0; s < r; s++) {
      const c = o + s,
        f = n(c + 0.5),
        d = r < u ? Math.min(1, s / 4, (r - s) / 6) : 1,
        l = i * (0.35 + 0.65 * d);
      for (let m = Math.floor(f - l / 2 - 1); m <= Math.ceil(f + l / 2 + 1); m++) {
        const v = l / 2 - Math.abs(m + 0.5 - f) + 0.5;
        v > 0 && this.put(m, c, t, (v > 1 ? 1 : v) * a * d, 0);
      }
    }
  }
}
const E = (e) => {
    const n = e.map(([i, t, a, o]) => {
      const r = new Float32Array(u),
        s = new Float32Array(u),
        c = new Float32Array(u),
        f = new Float32Array(u);
      for (let d = 0; d < u; d++) {
        const l = (b * i * (d + 0.5)) / u + o,
          m = (b * t * (d + 0.5)) / u;
        ((r[d] = a * Math.sin(l)), (s[d] = a * Math.cos(l)), (c[d] = Math.sin(m)), (f[d] = Math.cos(m)));
      }
      return [r, s, c, f];
    });
    return (i, t) => {
      const a = i | 0,
        o = t | 0;
      let r = 0;
      for (const [s, c, f, d] of n) r += s[a] * d[o] + c[a] * f[o];
      return r;
    };
  },
  B = {
    weave(e, n) {
      const t = u / 8,
        a = Array.from({ length: t }, () => (n() - 0.5) * 0.09),
        o = Array.from({ length: t }, () => (n() - 0.5) * 0.09),
        r = E([
          [2, 3, 0.025, 1.1],
          [-3, 1, 0.02, 2.3],
        ]);
      e.fill((s, c) => {
        const f = Math.floor(s / 8),
          d = Math.floor(c / 8),
          l = (s % 8) / 8,
          m = (c % 8) / 8,
          v = ((f + d) & 1) === 0,
          M = v ? l : m,
          w = v ? m : l;
        let g = 0.15 * Math.sin(Math.PI * M) + 0.05 * Math.sin(Math.PI * w) + (v ? a[f] : o[d]) + r(s, c);
        return ((M < 0.13 || M > 0.87) && (g -= 0.13), g);
      });
    },
    twill(e, n) {
      const t = Math.ceil(u / 6),
        a = Array.from({ length: t + 1 }, () => (n() - 0.5) * 0.06),
        o = 8;
      e.fill((r, s) => {
        const c = Math.floor(r / o),
          f = Math.floor(s / o),
          d = (r % o) / o,
          l = (s % o) / o,
          m = (((c - f) % 4) + 4) % 4 < 2,
          v = m ? d : l,
          M = m ? l : d;
        let w = 0.12 * Math.sin(Math.PI * v) + 0.06 * Math.sin(Math.PI * M) + a[(m ? c : f) % t];
        return ((v < 0.12 || v > 0.88) && (w -= 0.12), w);
      });
    },
    silk(e, n) {
      const i = u / 4,
        t = Array.from({ length: i }, () => (n() < 0.12 ? 0.06 : 0) + (n() - 0.5) * 0.03),
        a = E([
          [1, 2, 0.04, 0.3],
          [3, -1, 0.025, 1.7],
        ]);
      e.fill((o, r) => 0.08 * Math.sin((b * r) / 4) + t[Math.floor(r / 4) % i] + a(o, r));
    },
    brocade(e, n) {
      B.silk(e, n);
      for (let r = 0; r < e.v.length; r++) e.v[r] *= 0.3;
      const i = -0.2,
        t = 0.14,
        a = 1.6,
        o = (r, s, c, f, d, l, m, v = 28) =>
          Array.from({ length: v + 1 }, (M, w) => {
            const g = w / v,
              p = d + m * g * l * b,
              h = c + (f - c) * g;
            return [r + Math.cos(p) * h, s + Math.sin(p) * h];
          });
      for (let r = 0; r < 4; r++)
        for (let s = 0; s < 4; s++) {
          const c = r & 1 ? -1 : 1,
            f = s * 64 + 26 + (r & 1) * 32 + (r & 1 ? 12 : 0),
            d = r * 64 + 30,
            l = (p, h) => [f + c * p, d + h],
            m = [
              [0, -6, 7.5],
              [-10, 0.5, 6],
              [10, 0.5, 6],
              [0, 4.5, 5.5],
            ],
            v = Array.from({ length: 19 }, (p, h) => {
              const x = h / 18;
              return [12 + 20 * x, 7 + 6 * Math.sin(Math.PI * x * 0.9) - 2 * x, 4.6 - 3.2 * x];
            });
          for (const [p, h, x] of v) {
            const [_, y] = l(p, h);
            e.disc(_, y, x / 2 + a, i, 1);
          }
          for (const [p, h, x] of m) {
            const [_, y] = l(p, h);
            e.disc(_, y, x + a, i, 1);
          }
          for (const [p, h, x] of v) {
            const [_, y] = l(p, h);
            e.disc(_, y, x / 2, t, 1);
          }
          for (const [p, h, x] of m) {
            const [_, y] = l(p, h);
            e.disc(_, y, x, t, 1);
          }
          const M = (p, h, x, _, y) =>
            e.poly(
              o(0, 0, x * 0.78, x * 0.18, _, 1.15, y).map(([F, N]) => l(p + F, h + N)),
              1.3,
              i,
              1,
            );
          (M(0, -6, 7.5, Math.PI * 0.5, 1), M(-10, 0.5, 6, 0, -1), M(10, 0.5, 6, Math.PI, 1));
          const [w, g] = [32, 5.6];
          (e.poly(
            o(w - 1, g - 3, 3.2, 0.6, Math.PI * 0.5, 0.95, -1, 18).map(([p, h]) => l(p, h)),
            1.3,
            i,
            1,
          ),
            e.poly(
              v.slice(1, 15).map(([p, h]) => l(p, h + 0.2)),
              1,
              i * 0.7,
              1,
            ));
        }
    },
    coin(e, n) {
      B.twill(e, n);
      for (let i = 0; i < e.v.length; i++) e.v[i] *= 0.35;
      for (let i = 0; i < 4; i++)
        for (let t = 0; t < 4; t++) {
          const a = t * 64 + 32 + (i & 1) * 32,
            o = i * 64 + 32;
          (e.disc(a, o, 15, -0.2, 1),
            e.disc(a, o, 13, 0.13, 1),
            e.ring(a, o, 10, 1, -0.1, 1),
            e.poly(
              [
                [a - 4.5, o - 4.5],
                [a + 4.5, o - 4.5],
                [a + 4.5, o + 4.5],
                [a - 4.5, o + 4.5],
                [a - 4.5, o - 4.5],
              ],
              1.8,
              -0.22,
              -1,
            ));
          const r = a + 32,
            s = o;
          for (const [c, f] of [
            [0, -3],
            [3, 0],
            [0, 3],
            [-3, 0],
          ])
            e.disc(r + c, s + f, 1.5, 0.08, 0.6);
        }
    },
    lattice(e, n) {
      B.weave(e, n);
      for (let t = 0; t < e.v.length; t++) e.v[t] *= 0.3;
      const i = 32;
      for (let t = 0; t < u; t++)
        for (let a = 0; a < u; a++) {
          const o = t * u + a,
            r = a + 0.5,
            s = t + 0.5,
            c = (((r + s) % i) + i) % i,
            f = (((r - s) % i) + i) % i,
            d = Math.min(c, i - c, f, i - f) * Math.SQRT1_2,
            l = Math.min(1, Math.max(0, 1.8 - d)),
            m = (c - i / 2) * Math.SQRT1_2,
            v = (f - i / 2) * Math.SQRT1_2,
            M = Math.max(0, Math.min(1, 3.1 - Math.sqrt(m * m + v * v))),
            w = e.v[o];
          ((e.v[o] = w + (-0.24 - w) * l + (0.13 - w) * M * (1 - l)), (e.m[o] = l));
        }
    },
    hair(e, n) {
      const i = E([
        [5, 0, 0.05, 0.4],
        [9, 1, 0.03, 2.1],
      ]);
      e.fill((t, a) => i(t, a));
      for (let t = 0; t < 90; t++) {
        const a = n() * u,
          o = 0.9 + n() * 2.2,
          r = n() < 0.55,
          s = r ? -(0.14 + n() * 0.2) : 0.1 + n() * 0.2,
          c = 1 + Math.floor(n() * 2),
          f = 0.6 + n() * 2.4,
          d = n() * b,
          l = n() * 1.2,
          m = n() * b;
        e.strand(
          (v) => a + f * Math.sin((b * c * v) / u + d) + l * Math.sin((b * 3 * v) / u + m),
          o,
          s,
          0.85,
        );
      }
    },
    fur(e, n) {
      const i = E([
        [3, 2, 0.04, 0.2],
        [-2, 5, 0.03, 1.9],
      ]);
      e.fill((a, o) => i(a, o));
      const t = 16;
      for (let a = 0; a < u / t; a++)
        for (let o = 0; o < u / t; o++) {
          const r = o * t + 8 + (a & 1) * 8 + (n() - 0.5) * 6,
            s = a * t + 8 + (n() - 0.5) * 6,
            c = (n() - 0.5) * 4;
          for (let f = -1; f <= 1; f++) {
            const d = r + f * 3,
              l = s - 6,
              m = 9 + n() * 5;
            (e.seg(d + 1, l + 1, d + c + f * 1.5 + 1, l + m + 1, 1.7, -0.2, 0, 0.9),
              e.seg(d, l, d + c + f * 1.5, l + m, 1.2, 0.13, 0, 0.9));
          }
        }
    },
    longfur(e, n) {
      const i = E([
        [4, 0, 0.06, 0.9],
        [7, 1, 0.03, 0.1],
      ]);
      e.fill((t, a) => i(t, a));
      for (let t = 0; t < 55; t++) {
        const a = n() * u,
          o = 1.4 + n() * 3.4,
          r = n() < 0.5,
          s = r ? -(0.1 + n() * 0.15) : 0.08 + n() * 0.15,
          c = 2 + n() * 5,
          f = n() * b,
          d = n() * 2,
          l = n() * b;
        e.strand((m) => a + c * Math.sin((b * m) / u + f) + d * Math.sin((b * 2 * m) / u + l), o, s, 0.85);
      }
      for (let t = 0; t < 9; t++) {
        const a = n() * u,
          o = 3 + n() * 4,
          r = n() * b;
        e.strand((s) => a + o * Math.sin((b * s) / u + r), 1.3, -0.28, 0.9);
      }
    },
    wood(e, n) {
      const i = 40 + n() * 170,
        t = n() * u,
        a = (r) => 3 * Math.sin((b * r) / u + 1.3) + 1.1 * Math.sin((b * 3 * r) / u + 0.4),
        o = Array.from({ length: 16 }, () => 0.75 + n() * 0.5);
      e.fill((r, s) => {
        const c = fe(r - i),
          f = fe(s - t),
          d = Math.exp(-(c * c + f * f * 0.2) / 260),
          l = r + a(s) + 13 * d * Math.sign(c),
          m = (((l / 16) % 1) + 1) % 1,
          v = Math.min(m, 1 - m),
          M = ((Math.floor(l / 16) % 16) + 16) % 16;
        let w =
          -0.2 * o[M] * (1 - T(0.03, 0.11, v)) +
          0.05 * Math.sin((b * l) / 64) +
          0.035 * Math.sin((b * l) / 8) * (0.5 + 0.5 * Math.sin((b * s) / 128 + M));
        const g = Math.sqrt(c * c + f * f * 0.3025);
        return (
          g < 15 &&
            (w +=
              -0.18 * (1 - T(0.6, 1.6, Math.abs(g - 6))) -
              0.16 * (1 - T(0.6, 1.6, Math.abs(g - 11))) -
              0.25 * (1 - T(2, 3.2, g))),
          w
        );
      });
    },
    stone(e, n) {
      for (let i = 0; i < 96; i++) {
        let t = n() * u,
          a = n() * u;
        const o = 1 + 13 * n() ** 3,
          r = n() < 0.52 ? -0.17 : 0.14;
        for (let s = 0; s < 4; s++) {
          const c = t + n() * 39,
            f = a + n() * 12 - 7;
          (e.seg(t, a, c, f, o, r, 0, 0.77), (t = c), (a = f));
        }
      }
      for (let i = 0; i < 15; i++) {
        let t = n() * u,
          a = n() * u;
        const o = (n() - 0.5) * 29;
        for (let r = 0; r < 5; r++) {
          const s = t + o + (n() - 0.5) * 19,
            c = a + n() * 14;
          (e.seg(t - 2, a, s - 2, c, 2, 0.37), e.seg(t, a, s, c, 3 - 0.36 * r, -0.45), (t = s), (a = c));
        }
      }
      for (let i = 0; i < 530; i++) e.disc(u * n(), u * n(), 0.6 + n() * 2, i % 2 ? 0.34 : -0.27);
    },
    felt(e, n) {
      const i = E([
        [3, 2, 0.018, 1],
        [-2, 5, 0.015, 2],
        [7, -3, 0.012, 0.5],
      ]);
      e.fill((t, a) => i(t, a));
      for (let t = 0; t < 1300; t++) {
        const a = n() * u,
          o = n() * u,
          r = n() * b,
          s = 2.5 + n() * 4.5,
          c = n() < 0.5 ? -0.11 : 0.08;
        e.seg(a, o, a + Math.cos(r) * s, o + Math.sin(r) * s, 0.9, c, 0, 0.75);
      }
    },
    leather(e, n) {
      const t = u / 16,
        a = Array.from({ length: t * t }, (o, r) => [
          ((r % t) + 0.15 + n() * 0.7) * 16,
          (Math.floor(r / t) + 0.15 + n() * 0.7) * 16,
        ]);
      e.fill((o, r) => {
        const s = Math.floor(o / 16),
          c = Math.floor(r / 16);
        let f = 1e9,
          d = 1e9;
        for (let l = -1; l <= 1; l++)
          for (let m = -1; m <= 1; m++) {
            const v = s + m,
              M = c + l,
              w = a[((M + t) % t) * t + ((v + t) % t)],
              g = w[0] + (v < 0 ? -u : v >= t ? u : 0) - o,
              p = w[1] + (M < 0 ? -u : M >= t ? u : 0) - r,
              h = g * g + p * p;
            h < f ? ((d = f), (f = h)) : h < d && (d = h);
          }
        return (
          (f = Math.sqrt(f)),
          (d = Math.sqrt(d)),
          -0.22 * (1 - T(0.4, 2.2, d - f)) + 0.08 * (1 - Math.min(1, f / 9))
        );
      });
      for (let o = 0; o < 260; o++) e.disc(n() * u, n() * u, 0.7, -0.1, 0, 0.8);
    },
    lamellar(e, n) {
      const t = Array.from({ length: 64 }, () => (n() - 0.5) * 0.06);
      e.fill((a, o) => {
        const r = Math.floor(o / 32),
          s = a + (r & 1) * 16,
          c = Math.floor(s / 32) % 8,
          f = (s % 32) / 32,
          d = (o % 32) / 32,
          l = 0.93 - 0.28 * Math.pow(2 * f - 1, 2);
        let m = 0.11 * (1 - d) - 0.03 + t[(r * 8 + c) % 64];
        return (
          d > l && (m = -0.2),
          (m += -0.22 * (1 - T(0, 0.035, Math.abs(d - l)))),
          (m += -0.2 * (1 - T(0.02, 0.05, Math.min(f, 1 - f)))),
          d < 0.05 && (m += 0.09),
          m
        );
      });
      for (let a = 0; a < u / 32; a++)
        for (let o = 0; o < 9; o++) {
          const r = o * 32 - (a & 1) * 16,
            s = a * 32 + 0.16 * 32;
          (e.seg(r + 0.28 * 32, s, r + 0.72 * 32, s, 2.2, 0.06, 1),
            e.disc(r + 0.28 * 32, s, 1.7, -0.3),
            e.disc(r + 0.72 * 32, s, 1.7, -0.3));
        }
    },
    border(e, n) {
      B.twill(e, n);
      for (let t = 0; t < e.v.length; t++) e.v[t] *= 0.3;
      for (const t of [20, 236]) (e.seg(-2, t, u + 2, t, 9, -0.16), e.seg(-2, t, u + 2, t, 4.5, 0.15, 1));
      e.fill((t, a, o) => (a > 34 && a < 222 ? o - 0.05 : o));
      const i = [
        [6, 200],
        [6, 56],
        [58, 56],
        [58, 176],
        [22, 176],
        [22, 88],
        [42, 88],
        [42, 144],
      ];
      for (let t = 0; t < 4; t++) {
        const a = i.map(([o, r]) => [o + t * 64, r]);
        (e.poly(a, 9, -0.15),
          e.poly(a, 5, 0.16, 1),
          e.seg(t * 64 + 6, 200, t * 64 + 70, 200, 9, -0.15),
          e.seg(t * 64 + 6, 200, t * 64 + 70, 200, 5, 0.16, 1));
      }
    },
    engrave(e, n) {
      for (let i = 0; i < 4; i++)
        for (let t = 0; t < 4; t++) {
          const a = t * 64 + 32 + (i & 1) * 32,
            o = i * 64 + 32;
          (e.ring(a + 0.8, o + 0.8, 22, 1.2, 0.12),
            e.ring(a, o, 22, 1.3, -0.26, 1),
            e.ring(a + 0.8, o + 0.8, 11, 1, 0.1, 0, 1, 0, 4.8),
            e.ring(a, o, 11, 1.1, -0.24, 1, 1, 0, 4.8),
            e.ring(a + 3, o - 2, 5, 1, -0.22, 1, 1, 2, 6.28));
          for (let r = 0; r < 4; r++) {
            const s = (r * b) / 4 + b / 8,
              c = a + Math.cos(s) * 24,
              f = o + Math.sin(s) * 24;
            e.seg(c, f, c + Math.cos(s) * 7, f + Math.sin(s) * 7, 1.2, -0.22, 1);
          }
        }
    },
  };
function Ve() {
  const e = performance.now(),
    n = j.length,
    i = new Uint8Array(u * u * 2 * n);
  return (
    j.forEach((t, a) => {
      const o = new Ge(),
        r = Oe(40503 + a * 7919);
      B[t](o, r);
      let s = 0;
      for (let f = 0; f < o.v.length; f++) s += o.v[f];
      s /= o.v.length;
      const c = a * u * u * 2;
      for (let f = 0; f < o.v.length; f++) {
        const d = Math.min(1, Math.max(0, 0.5 + (o.v[f] - s)));
        ((i[c + f * 2] = Math.round(d * 255)),
          (i[c + f * 2 + 1] = Math.round(Math.min(1, Math.max(0, o.m[f])) * 255)));
      }
    }),
    { data: i, ms: performance.now() - e }
  );
}
function je() {
  const e = (globalThis.__v15 ??= {});
  if (e.patTex) return e.patTex;
  const { data: n, ms: i } = Ve(),
    t = new we(n, u, u, j.length);
  return (
    (t.format = ye),
    (t.type = be),
    (t.wrapS = t.wrapT = _e),
    (t.magFilter = ke),
    (t.minFilter = Ne),
    (t.generateMipmaps = !0),
    (t.anisotropy = 4),
    (t.unpackAlignment = 2),
    (t.needsUpdate = !0),
    (e.patTex = t),
    (e.patMs = i),
    t
  );
}
const ce = [-1, -1];
function He(e) {
  if (!e) return ce;
  const n = j.indexOf(e.name);
  if (n < 0) return ce;
  const i = Math.min(1, Math.max(0, e.k ?? 1));
  return [n + Math.min(0.4999, i * 0.5), e.accent == null ? -1 : (e.accent >>> 0) & 16777215];
}
const Ke = (e) => (Array.isArray(e.scale) ? e.scale : [e.scale ?? 1, e.scale ?? 1]),
  ft = (e) =>
    (e && (e.userData.pat ?? (e.material && !Array.isArray(e.material) && e.material.userData.pat))) || null;
function Re(e, n, i, t, a) {
  const o = t.attributes.position.count,
    r = t.attributes.uv,
    s = He(a),
    [c, f] = a ? Ke(a) : [1, 1];
  for (let d = 0; d < o; d++) {
    const l = (i + d) * 2;
    ((e[l] = r && s[0] >= 0 ? r.getX(d) * c : 0),
      (e[l + 1] = r && s[0] >= 0 ? r.getY(d) * f : 0),
      (n[l] = s[0]),
      (n[l + 1] = s[1]));
  }
}
function ct(e, n) {
  const i = e.attributes.position.count,
    t = new Float32Array(i * 2),
    a = new Float32Array(i * 2);
  return (Re(t, a, 0, e, n), e.setAttribute('patUv', new V(t, 2)), e.setAttribute('pat', new V(a, 2)), e);
}
const A = (globalThis.__v15 ??= {}),
  de = {
    soft: {
      soft: 0.07,
      wrap: 0.12,
      shade: 0.3,
      sat: 1.25,
      cool: 0.07,
      rim: 1.25,
      rimw: 0.6,
      rimpx: 7,
      rimn: 0.45,
      grad: 0.34,
      occ: 0.65,
      gloss: 1,
      pat: 1,
      patlo: 3.5,
      pathi: 10,
      patsh: 1,
      line: 1,
      lmax: 0.0021,
      ink: 0.34,
      tint: 0.8,
      cink: 0.2,
      clmax: 0.0027,
      ctint: 0.7,
    },
    bold: {
      soft: 0.07,
      wrap: 0.12,
      shade: 0.3,
      sat: 1.25,
      cool: 0.07,
      rim: 0.6,
      rimw: 0.6,
      rimpx: 4,
      rimn: 1.4,
      grad: 0.26,
      occ: 0.45,
      gloss: 1,
      pat: 1,
      patlo: 3.5,
      pathi: 10,
      patsh: 1,
      line: 1,
      lmax: 1,
      ink: 0.08,
      tint: 0.25,
      cink: 0.08,
      clmax: 1,
      ctint: 0.25,
    },
  };
function qe() {
  let e;
  try {
    e = new URLSearchParams(globalThis.location ? location.search : '');
  } catch {
    e = new URLSearchParams('');
  }
  const n = ['soft', 'off'].includes(e.get('fin')) ? e.get('fin') : 'bold',
    i = { preset: n, off: n === 'off', ...de[n === 'off' ? 'bold' : n] };
  e.has('dbg') && (i.dbg = +e.get('dbg') || 0);
  for (const t of Object.keys(de.soft)) e.has(t) && Number.isFinite(+e.get(t)) && (i[t] = +e.get(t));
  return i;
}
const S = (A.LOOK ??= qe());
if (!A.gradientMap) {
  const e = new Uint8Array(S.off ? [105, 160, 218, 255] : [92, 92, 255, 255]),
    n = new Ae(e, e.length, 1, Fe);
  ((n.minFilter = n.magFilter = Ce), (n.generateMipmaps = !1), (n.needsUpdate = !0), (A.gradientMap = n));
}
const ve = A.gradientMap,
  k = (A.U ??= {
    finA: { value: new Float32Array(4) },
    finB: { value: new Float32Array(4) },
    finC: { value: new Float32Array(4) },
    finL: { value: new Float32Array(4) },
    finM: { value: new Float32Array(4) },
    finD: { value: new Float32Array(4) },
  });
k.finP ??= { value: new Float32Array(4) };
function We() {
  const e = S;
  (k.finA.value.set([e.soft, e.wrap, e.shade, e.sat]),
    k.finB.value.set([e.cool, e.rim, e.rimw, e.grad]),
    k.finC.value.set([e.occ, e.gloss, 0, 1]),
    k.finL.value.set([e.line, e.lmax, e.ink, e.tint]),
    k.finM.value.set([e.cink, e.clmax, e.ctint, 0]),
    k.finD.value.set([e.rimpx, e.patsh, e.rimn, 0]),
    k.finP.value.set([e.pat, e.patlo, e.pathi, 1]));
}
A.uniformsWritten || (We(), (A.uniformsWritten = !0));
const W = (e) => 0.2126 * e.r + 0.7152 * e.g + 0.0722 * e.b,
  Ye = 2.4 * 0.62 + 0.95 * 0.45,
  he = new WeakMap();
function $e(e, n) {
  const i = e.info.render.frame;
  if (A.tickFrame === i || !n || !n.isScene) return;
  A.tickFrame = i;
  let t = he.get(n);
  if (!t || (t.sun && t.sun.parent !== n) || (t.hemi && t.hemi.parent !== n) || i - t.seen > 600) {
    t = { sun: null, hemi: null, seen: i };
    for (const c of n.children)
      c.isDirectionalLight && !t.sun ? (t.sun = c) : c.isHemisphereLight && !t.hemi && (t.hemi = c);
    he.set(n, t);
  }
  const a = t.sun ? W(t.sun.color) * t.sun.intensity : 0,
    o = t.hemi ? (W(t.hemi.color) + W(t.hemi.groundColor)) * 0.5 * t.hemi.intensity : 0.6,
    r = k.finC.value;
  ((k.finD.value[3] = n.userData.charFill || 0),
    (r[2] = 1 - Math.min(1, Math.max(0, (a - 0.5) / 1))),
    (r[3] = Math.min(1.15, Math.max(0.3, (a + o) / Ye))));
  const s = globalThis.__qaln && globalThis.__qaln.quality;
  ((k.finP.value[0] = s && s.tier === 'low' ? 0 : S.pat),
    (k.finP.value[3] = e.getPixelRatio ? Math.max(0.5, e.getPixelRatio()) : 1));
}
A.tick = $e;
const Xe = `
#ifdef FIN
attribute float occ;
attribute float gloss;
varying vec3 vFin;
#ifdef FIN_PAT
attribute vec2 patUv;
attribute vec2 pat;
varying vec2 vPatUv;
varying vec2 vPatLK; // layer, strength (0: no pattern)
varying vec4 vPatA;  // accent colour (linear), has accent
#endif
#endif`,
  Qe = `
#ifdef FIN
	vFin = vec3( occ, gloss, 0.0 );
	#ifdef FIN_PAT
		vPatUv = patUv;
		vPatLK = vec2( max( floor( pat.x ), 0.0 ), pat.x < 0.0 ? 0.0 : fract( pat.x ) * 2.0 );
		vPatA = pat.y < 0.0 ? vec4( 0.0 ) : vec4( pow( vec3( floor( pat.y / 65536.0 ), mod( floor( pat.y / 256.0 ), 256.0 ), mod( pat.y, 256.0 ) ) / 255.0, vec3( 2.2 ) ), 1.0 );
	#endif
	#ifdef FIN_CHAR
		vFin.z = transformed.y;
	#else
		vec4 finW = vec4( transformed, 1.0 );
		#ifdef USE_INSTANCING
			finW = instanceMatrix * finW;
		#endif
		vFin.z = ( modelMatrix * finW ).y;
	#endif
#endif`,
  Ze = `
varying vec3 vViewPosition;
varying vec3 vFin;
uniform vec4 finA;
uniform vec4 finB;
uniform vec4 finC;
uniform vec4 finD;
#ifdef FIN_PAT
	uniform vec4 finP;
	uniform highp sampler2DArray finPat;
	varying vec2 vPatUv;
	varying vec2 vPatLK;
	varying vec4 vPatA;
#endif

struct ToonMaterial {
	vec3 diffuseColor;
	vec3 shadeColor;
	float gloss;
	float pat; // the pattern's value here (0.5 = plain): hair strands break the highlight band into streaks
	float nvw; // how fast N·V changes per pixel (narrows the rim with on-screen size; a small part changes fast)
	float px;  // the size of a pixel on the surface, in world units (far away / battle size: large)
};

#ifdef FIN_CHAR
	#define FIN_EDGE ( - finA.y )
	#define FIN_RIM 1.0
#elif defined( FIN_GROUND )
	#define FIN_EDGE 0.0
	#define FIN_RIM 0.0
#else
	#define FIN_EDGE ( - finA.y * 0.35 )
	#define FIN_RIM 0.22
#endif

float finLum( vec3 c ) { return dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); }

void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 N = geometryNormal, L = directLight.direction;
	float dNL = dot( N, L );
	float g = material.gloss;
	float wSkin = smoothstep( 0.2, 0.3, g ) * ( 1.0 - smoothstep( 0.4, 0.47, g ) );
	#ifdef FIN_CHAR
		// light the forms a little rounder than they are: toward the sky (heads and shoulders read from above) and toward the
		// eye (faces and hands almost flat: no terminator across a cheek)
		vec3 Nl = normalize( N + viewMatrix[ 1 ].xyz * 0.15 + geometryViewDir * ( 0.08 + 1.7 * wSkin ) );
		float dNLl = dot( Nl, L );
	#else
		float dNLl = dNL;
	#endif
	bool isSun = false;
	vec3 sunC = directLight.color;
	#if NUM_DIR_LIGHTS > 0
		isSun = dot( L, directionalLights[ 0 ].direction ) > 0.9999;
		sunC = directionalLights[ 0 ].color;
	#endif
	if ( ! isSun ) {
		// lamps and skill flashes: a soft wrap round the form (fill and rim), no hard band
		// (fx.js's flash lights: characters catch the light of the skills on their forms and along their silhouettes)
		float w = 0.38 + 0.62 * smoothstep( - 0.5, 0.5, dNL ); // (as generous as today's ramp, which never went below .41)
		#ifdef FIN_CHAR
			w += 0.9 * smoothstep( 0.55, 0.7, 1.0 - saturate( dot( N, geometryViewDir ) ) ) * smoothstep( - 0.2, 0.3, dNL );
		#endif
		if ( finD.w > 0.0 ) {
			// A reflected glint on the turning planes, including dark lacquer.
			float spec = pow( saturate( dot( N, normalize( L + geometryViewDir ) ) ), 20.0 );
			reflectedLight.directDiffuse += min( directLight.color, vec3( 3.5 ) )
				* spec * ( 0.046 + 0.15 * g ) * saturate( dNL * 4. );
		}
		// (the small lift lets mid tones catch a flash; near-black hair and lacquer keep their dark under a strong one instead of
			// turning grey: round 5, the hero's hair went light grey inside a sword-formation flash at night)
			reflectedLight.directDiffuse += directLight.color * w * BRDF_Lambert( mix( material.diffuseColor, vec3( finLum( material.diffuseColor ) ), - 0.15 ) + 0.04 * smoothstep( 0.02, 0.15, finLum( material.diffuseColor ) ) );
		return;
	}
	float sh = clamp( dot( directLight.color, vec3( 1.0 ) ) / max( dot( sunC, vec3( 1.0 ) ), 1e-4 ), 0.0, 1.0 ); // cast shadow
	float lit = smoothstep( FIN_EDGE - finA.x, FIN_EDGE + finA.x, dNLl ) * sh;
	#ifdef FIN_GROUND
		// the ground keeps today's balance (its painted shadows and the low tier's baked light assume it)
		reflectedLight.directDiffuse += sunC * lit * BRDF_Lambert( material.diffuseColor );
	#else
		if ( finD.w > 0.0 ) lit = smoothstep( -0.48, 0.92, dNLl ) * sh;
		float wMetal = smoothstep( 0.72, 0.86, g );
		float wBand = smoothstep( 0.4, 0.47, g ) * ( 1.0 - wMetal );
		vec3 body = mix( material.shadeColor * finA.z, material.diffuseColor, lit ) * ( 1.0 - 0.3 * wMetal );
		// skin keeps some warmth under the moon (no chalk-grey faces at night)
		vec3 sunS = mix( sunC, vec3( finLum( sunC ) ) * vec3( 1.14, 1.0, 0.84 ), wSkin * finC.z * 0.8 );
		// dark hair (and dark leather) under the moon: near-black with a cool lean, not a lit navy blue
		float dk = wBand * finC.z * ( 1.0 - smoothstep( 0.04, 0.16, finLum( material.diffuseColor ) ) );
		sunS = mix( sunS, vec3( finLum( sunS ) ) * vec3( 0.9, 0.96, 1.08 ), dk * 0.7 ) * ( 1.0 - 0.5 * dk );
		reflectedLight.directDiffuse += sunS * BRDF_Lambert( body );
		#ifdef FIN_PAT
			// strands on dark surfaces (black hair, dark fur): a multiplied pattern hardly shows on a near-black colour, so the
			// light strands also catch a faint sheen of the light, in the lit half only (the shade stays near-black)
			float dkS = 1.0 - smoothstep( 0.03, 0.2, finLum( material.diffuseColor ) );
			float stS = saturate( ( material.pat - 0.52 ) * 5.0 );
			reflectedLight.directDiffuse += sunC * ( stS * lit * dkS * finD.y * 0.018 * ( 1.0 - 0.4 * finC.z ) );
		#endif
		vec3 V = geometryViewDir;
		// rim on the sun side of the silhouette
		float fres = 1.0 - saturate( dot( N, V ) );
		#ifdef FIN_CHAR
			// (never wider on screen than a few pixels: thin in the close-up, unchanged at battle size)
			float rim = smoothstep( finB.z, finB.z + 0.08, fres ) * ( 1.0 - smoothstep( finD.x * 0.5 * material.nvw, finD.x * material.nvw, 1.0 - fres ) )
		#else
			float rim = smoothstep( finB.z + 0.2, finB.z + 0.26, fres )
		#endif
			 * smoothstep( 0.0, 0.3, dNL ) * sh;
		#ifdef FIN_CHAR
			// At the pass, light opposite edges with the torches and the
			// sky. Keep the grazing highlights even inside the gate shadow.
			if ( finD.w > 0.0 ) {
				vec3 back = normalize( mat3( viewMatrix ) * vec3( -1., .62, -.23 ) );
				vec3 sky = normalize( mat3( viewMatrix ) * vec3( .38, .56, -1. ) );
				vec3 fringe = vec3( 1.45, .78, .39 ) * smoothstep( -.3, .85, dot( N, back ) )
					+ vec3( .46, .60, .94 ) * smoothstep( .12, .96, dot( N, sky ) );
				reflectedLight.directDiffuse += fringe * ( .032 + .8 * fres * fres );
				reflectedLight.directDiffuse += vec3( .24, .13, .058 ) * pow( saturate( dot( N, normalize( back + V ) ) ), 15. )
					* ( .32 + wMetal + .45 * wBand );
			}
			float nightK = 1.0 + finD.z * finC.z; // (stronger at night: the rim picks out head and shoulders under the moon)
		#else
			float nightK = 1.0;
		#endif
		reflectedLight.directDiffuse += sunC * ( rim * finB.y * FIN_RIM * nightK * RECIPROCAL_PI ) * ( material.diffuseColor * 0.6 + mix( 0.36, 0.07, finC.z ) );
		// gloss: skin sheen, highlight band (hair ring), metal glint
		if ( g > 0.2 ) {
			vec3 H = normalize( L + V );
			float dNH = dot( N, H );
			vec3 sheen = vec3( 0.0 );
			// skin: a broad soft sheen
			sheen += wSkin * 0.18 * smoothstep( 0.82, 0.98, dNH ) * ( material.diffuseColor + 0.15 );
			// band: Kajiya-Kay along strands that run down from the crown -> a ring round the head
			vec3 upV = viewMatrix[ 1 ].xyz;
			vec3 T = upV - N * dot( N, upV );
			float tl = length( T );
			T = tl > 1e-3 ? T / tl : vec3( 0.0 );
			float tH = dot( T, H );
			// one narrow, crisp ring (anime hair): |T·H| small, on the lit half
			float band = ( 1.0 - smoothstep( 0.055, 0.075, abs( tH ) ) ) * smoothstep( - 0.1, 0.25, dNL ) * smoothstep( 0.3, 0.6, tl )
				* smoothstep( 0.42, 0.6, dot( N, upV ) ) * ( 1.0 - 0.75 * finC.z ); // (the crown only: one ring, not one per ridge)
			vec3 hairHue = saturate( material.diffuseColor ) / max( max( material.diffuseColor.r, material.diffuseColor.g ), max( material.diffuseColor.b, 0.02 ) );
			band *= clamp( 1.0 + ( material.pat - 0.5 ) * 7.0, 0.0, 1.35 ); // (strands: streaks, not a smooth ring; never lifted into a hot spot)
			sheen += wBand * band * min( 1.5 * material.diffuseColor + 0.06 * hairHue * hairHue + 0.012, vec3( 0.09 ) ) * mix( 0.4, 1.0, sh );
			// metal: stepped sky reflection + a two-step glint. A glint is a small lit highlight, never a light: it fades as the
			// part gets small on screen (fast-changing N·V, or a far view), and the pixel is capped under the glow threshold
			// below (fin_post_fragment), so it can never grow a halo.
			float small = ( 1.0 - smoothstep( 0.05, 0.16, material.nvw ) ) * mix( 0.3, 1.0, 1.0 - smoothstep( 0.008, 0.025, material.px ) );
			vec3 R = reflect( - V, N );
			float sky = smoothstep( 0.05, 0.12, dot( R, upV ) );
			float glint = ( smoothstep( 0.88, 0.895, dNH ) * 0.25 + smoothstep( 0.968, 0.975, dNH ) * 0.75 ) * small;
			glint *= clamp( 1.0 + ( material.pat - 0.5 ) * 4.0, 0.0, 1.4 ); // (an engraving or scales break the glint up)
			sheen += wMetal * ( sky * 0.22 * material.diffuseColor * mix( 0.5, 1.0, small ) + glint * sh * ( material.diffuseColor + 0.12 ) );
			reflectedLight.directDiffuse += sunC * sheen * finC.y;
		}
	#endif
}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	#ifdef FIN_GROUND
		reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	#else
		float wSkin = smoothstep( 0.2, 0.3, material.gloss ) * ( 1.0 - smoothstep( 0.4, 0.47, material.gloss ) );
		vec3 irr = mix( irradiance, vec3( finLum( irradiance ) ) * vec3( 1.14, 1.0, 0.84 ), wSkin * finC.z * 0.8 );
		float dk = smoothstep( 0.4, 0.47, material.gloss ) * ( 1.0 - smoothstep( 0.72, 0.86, material.gloss ) ) * finC.z
			* ( 1.0 - smoothstep( 0.04, 0.16, finLum( material.diffuseColor ) ) );
		irr = mix( irr, vec3( finLum( irr ) ) * vec3( 0.9, 0.96, 1.08 ), dk * 0.7 ) * ( 1.0 - 0.4 * dk );
		reflectedLight.indirectDiffuse += irr * BRDF_Lambert( mix( material.diffuseColor, material.shadeColor, 0.5 ) );
	#endif
}

#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon

// line colour from the colour of a surface (also used by the scenery's baked hulls)
uniform vec4 finL;
vec3 finInk( vec3 c ) {
	c = clamp( c, 0.0, 1.0 );
	float m = max( max( c.r, c.g ), max( c.b, 0.02 ) );
	vec3 hue = c / m;
	vec3 deep = hue * hue * vec3( 1.0, 0.86, 0.74 );
	vec3 ink = deep * finL.z * ( 0.25 + 0.75 * m );
	return min( mix( vec3( 0.024, 0.011, 0.007 ), ink, finL.w ) * finC.w, vec3( 0.6 ) );
}
`,
  Je = `
ToonMaterial material;
material.pat = 0.5;
#if defined( FIN_PAT ) && !defined( FIN_PAVING )
{
	// surface pattern (patterns.js): modulates the surface colour before the light, so it sits in light and shade alike.
	// Crisp up close; as a tile gets small on screen its contrast is faded (and the mips average it to the plain colour),
	// so at battle size it is at most a gentle variation of value and nothing crawls.
	vec2 pdx = dFdx( vPatUv ), pdy = dFdy( vPatUv );
	float tilePx = inversesqrt( max( max( dot( pdx, pdx ), dot( pdy, pdy ) ), 1e-12 ) ) / finP.w; // a tile's size on screen, CSS pixels
	if ( finP.x > 0.0 && vPatLK.y > 0.0 ) {
		vec2 t = textureGrad( finPat, vec3( vPatUv, vPatLK.x ), pdx, pdy ).rg;
		float kk = vPatLK.y * finP.x * mix( 0.2, 1.0, smoothstep( finP.y, finP.z, tilePx ) );
		float v = mix( 0.5, t.r, kk );
		material.pat = v;
		diffuseColor.rgb = min( diffuseColor.rgb * ( 2.0 * v ), max( diffuseColor.rgb, vec3( 0.92 ) ) ); // (patterned albedo stays under 1: no clipped motifs)
		diffuseColor.rgb = mix( diffuseColor.rgb, vPatA.rgb * ( 0.55 + 0.9 * v ), t.g * vPatA.a * kk );
	}
}
#endif
material.diffuseColor = diffuseColor.rgb;
{
	vec3 c = diffuseColor.rgb;
	float l = finLum( c );
	vec3 s = max( mix( vec3( l ), c, finA.w ), 0.0 );
	material.shadeColor = s * ( vec3( 1.0 - finB.x, 1.0 - finB.x * 0.4, 1.0 + finB.x * 1.2 ) );
}
#ifdef FIN_FOLIAGE
	material.gloss = 0.0;
	material.nvw = 0.0;
	material.px = 0.0;
#else
#ifdef FIN_PAVING
	material.gloss = 0.0;
	material.nvw = 0.0;
	material.px = 0.0;
#else
#ifdef FIN_GLOSS
	material.gloss = max( vFin.y, FIN_GLOSS );
#else
	material.gloss = vFin.y;
#endif
material.nvw = fwidth( dot( normal, normalize( vViewPosition ) ) );
material.px = length( fwidth( vViewPosition ) );
#endif
#endif
`,
  et = `
#if !defined( FIN_GROUND ) && ( !defined( FIN_PAVING ) || defined( FIN_DEBUG ) )
{
	#ifndef FIN_FOLIAGE
	float o = saturate( vFin.x ) * finC.x;
	vec3 c = diffuseColor.rgb;
	vec3 deep = saturate( c ) / max( max( c.r, c.g ), max( c.b, 0.02 ) );
	vec3 crease = ( 1.0 - o ) * mix( vec3( 1.0 ), deep, o * 0.6 );
	#endif
	#ifdef FIN_CHAR
		float gr = mix( 1.0 - finB.w, 1.0 + finB.w * 0.18, smoothstep( 0.05, 1.35, vFin.z ) );
		// Warm bounce against the blue snow. Preserve dark hair and pick out
		// shoulders and silhouettes even when the tier has no local lights.
		float edgeFill = 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) );
		if ( finD.w > 0.0 ) {
			// A warm hit along the contour. Keep the face and the costume
			// visible through the frame where the strike connects.
			totalEmissiveRadiance *= vec3( .58, .235, .065 ) * ( .53 + edgeFill );
		}
		reflectedLight.indirectDiffuse += finD.w * vec3( 1.0, 0.63, 0.35 )
			* ( c * 0.67 + ( c + 0.34 ) * edgeFill * edgeFill );
	#else
		// props: darker toward the foot of their sides (tops and the ground itself are left alone)
		float gr = mix( mix( 1.0 - finB.w * 0.7, 1.0, smoothstep( 0.0, 2.4, vFin.z ) ), 1.0, smoothstep( 0.75, 0.95, dot( normal, viewMatrix[ 1 ].xyz ) ) );
	#endif
	#ifdef FIN_FOLIAGE
	// Regional foliage has no crease or gloss. Retain the prop gradient.
	reflectedLight.directDiffuse *= gr;
	reflectedLight.indirectDiffuse *= gr;
	#else
	reflectedLight.directDiffuse *= crease * gr;
	reflectedLight.indirectDiffuse *= crease * gr;
	// glossy parts are lit, never lights: their pixel stays under the last pass's glow threshold (luminance 1.0 in the
	// HDR buffer, src/post.js), so a sun-facing brass ring cannot bloom into a stray lamp
	{
		float gm = smoothstep( 0.2, 0.47, material.gloss );
		float l = dot( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3( 0.299, 0.587, 0.114 ) );
		float k = l > 0.8 ? mix( 1.0, ( 0.8 + 0.1 * ( 1.0 - exp( 1.0 - l / 0.8 ) ) ) / l, gm ) : 1.0;
		reflectedLight.directDiffuse *= k;
		reflectedLight.indirectDiffuse *= k;
	}
	#endif
	#if defined( FIN_DEBUG ) && FIN_DEBUG == 4
	{
		// ?dbg=4: magenta where the light is not a number / infinite, cyan where it would glow (luminance over 1)
		vec3 t = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
		float lt = dot( t, vec3( 0.299, 0.587, 0.114 ) );
		bool bad = ! ( lt >= 0.0 && lt < 1e4 );
		reflectedLight.directDiffuse = bad ? vec3( 0.6, 0.0, 0.6 ) : lt > 1.0 ? vec3( 0.0, 0.5, 0.6 ) : t * 0.5;
		reflectedLight.indirectDiffuse = vec3( 0.0 );
	}
	#elif defined( FIN_DEBUG )
		reflectedLight.directDiffuse = FIN_DEBUG == 1 ? vec3( 1.0 - vFin.x ) : FIN_DEBUG == 2 ? vec3( vFin.y ) : vec3( fract( vFin.z ) );
		reflectedLight.indirectDiffuse = vec3( 0.0 );
	#endif
}
#endif
`;
function tt() {
  if (A.toonPatched) return;
  if (((A.toonPatched = !0), S.off)) {
    oe.lights_toon_pars_fragment += `
vec3 finInk( vec3 c ) { return vec3( 0.024, 0.011, 0.007 ); }
`;
    return;
  }
  const e = Se.toon,
    n = oe;
  ((n.fin_pars_vertex = Xe),
    (n.fin_vertex = Qe),
    (n.fin_post_fragment = et),
    (n.lights_toon_pars_fragment = Ze),
    (n.lights_toon_fragment = Je));
  const i = (t, a) => {
    if (!t.includes(a)) throw new Error('finish: three.js toon shader changed (' + a + ')');
  };
  (i(e.vertexShader, '#include <common>'),
    i(e.vertexShader, '#include <displacementmap_vertex>'),
    i(e.fragmentShader, '#include <lights_fragment_end>'),
    (e.vertexShader = e.vertexShader
      .replace(
        '#define TOON',
        `#define TOON
#define FIN`,
      )
      .replace(
        '#include <common>',
        `#include <common>
#include <fin_pars_vertex>`,
      )
      .replace(
        '#include <displacementmap_vertex>',
        `#include <displacementmap_vertex>
	#include <fin_vertex>`,
      )),
    S.pat > 0 &&
      ((e.vertexShader =
        `#define FIN_PAT
` + e.vertexShader),
      (e.fragmentShader =
        `#define FIN_PAT
` + e.fragmentShader)),
    S.dbg &&
      (e.fragmentShader =
        `#define FIN_DEBUG ${S.dbg | 0}
` + e.fragmentShader),
    (e.fragmentShader = e.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `#include <lights_fragment_end>
	#include <fin_post_fragment>`,
    )),
    Object.assign(e.uniforms, { finA: k.finA, finB: k.finB, finC: k.finC, finD: k.finD, finL: k.finL }),
    S.pat > 0 && Object.assign(e.uniforms, { finP: k.finP, finPat: { value: je() } }),
    (Y.prototype.defaultAttributeValues = { occ: [0], gloss: [0], patUv: [0, 0], pat: [-1, -1] }),
    (Y.prototype.onBeforeRender = function (t, a) {
      A.tick(t, a);
    }));
}
tt();
const nt = [0, 0.35, 0.5, 1];
function ue(e = {}, n = {}) {
  const i = new Y({ gradientMap: ve, ...e });
  if (S.off) return i;
  const t = n.role === 'char' || n.role === 'ground' ? n.role : 'prop',
    a = n.gloss > 0 ? nt.reduce((s, c) => (Math.abs(c - n.gloss) < Math.abs(s - n.gloss) ? c : s)) : 0;
  if (t === 'prop' && !a) return i;
  const o =
      (t === 'char'
        ? `#define FIN_CHAR
`
        : t === 'ground'
          ? `#define FIN_GROUND
`
          : '') +
      (a
        ? `#define FIN_GLOSS ${a.toFixed(2)}
`
        : ''),
    r = 'fin-' + t + (a ? '-g' + a : '');
  return (
    (i.onBeforeCompile = (s) => {
      ((s.vertexShader = o + s.vertexShader), (s.fragmentShader = o + s.fragmentShader));
    }),
    (i.customProgramCacheKey = () => r),
    (i.userData.finRole = t),
    a && (i.userData.gloss = a),
    i
  );
}
const it = 2824980;
function H(e = {}) {
  const n = e.attr || null,
    i = e.width ?? 0.02;
  if (S.off) {
    const o = new ne({ color: it, side: ie });
    return (
      (o.onBeforeCompile = (r) => {
        r.vertexShader =
          (n
            ? `attribute vec3 ${n};
`
            : '') +
          r.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
  transformed += ${n || `normalize( normal ) * ${i.toFixed(4)}`};`,
          );
      }),
      (o.customProgramCacheKey = () => (n ? 'chibi-outline-attr' : 'outline-' + i)),
      (o.userData.olTh = i),
      o
    );
  }
  const t = new ne({
      color: e.color ?? (e.vertexColors ? 16777215 : 9069640),
      side: ie,
      vertexColors: !!e.vertexColors,
    }),
    a = n || `normal * ${(i * S.line).toFixed(5)}`;
  return (
    (t.onBeforeCompile = (o) => {
      Object.assign(o.uniforms, { finL: k.finL, finC: k.finC, finM: k.finM });
      const r =
        (n
          ? `#define FIN_LINE_CHAR
`
          : '') +
        `uniform vec4 finL;
uniform vec4 finM;
`;
      ((o.vertexShader =
        (n
          ? `attribute vec3 ${n};
`
          : '') +
        r +
        o.vertexShader
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
	vec3 finOff = ${a};${
    n
      ? `
	finOff *= finL.x;`
      : ''
  }
	transformed += finOff;`,
          )
          .replace(
            '#include <project_vertex>',
            `#include <project_vertex>
	{
		// never wider on screen than finL.y of the screen height
		vec4 o4 = vec4( finOff, 0.0 );
		#ifdef USE_SKINNING
			o4 = bindMatrixInverse * ( ( boneMatX * skinWeight.x + boneMatY * skinWeight.y + boneMatZ * skinWeight.z + boneMatW * skinWeight.w ) * ( bindMatrix * o4 ) );
		#endif
		#ifdef USE_INSTANCING
			o4 = instanceMatrix * o4;
		#endif
		vec3 offV = ( modelViewMatrix * o4 ).xyz;
		float frac = isOrthographic ? length( offV ) * projectionMatrix[ 1 ][ 1 ] * 0.5 : length( offV ) * projectionMatrix[ 1 ][ 1 ] * 0.5 / max( - mvPosition.z, 1e-3 );
		#ifdef FIN_LINE_CHAR
			float keep = min( frac, finM.y ) / max( frac, 1e-6 );
		#else
			float keep = min( frac, finL.y ) / max( frac, 1e-6 );
		#endif
		mvPosition.xyz -= offV * ( 1.0 - keep );
		gl_Position = projectionMatrix * mvPosition;
	}`,
          )),
        (o.fragmentShader =
          r +
          `uniform vec4 finC;
` +
          o.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
	{
		#ifdef FIN_LINE_CHAR
			vec2 it = finM.xz;
		#else
			vec2 it = finL.zw;
		#endif
		vec3 c = diffuseColor.rgb;
		c = clamp( c, 0.0, 1.0 ); // (a stray negative channel would square into a blinding pixel)
		float m = max( max( c.r, c.g ), max( c.b, 0.02 ) );
		vec3 hue = c / m;
		vec3 ink = hue * hue * vec3( 1.0, 0.86, 0.74 ) * it.x * ( 0.25 + 0.75 * m );
		diffuseColor.rgb = mix( vec3( 0.024, 0.011, 0.007 ), ink, it.y ) * finC.w;
	}`,
          )));
    }),
    (t.customProgramCacheKey = () => 'fin-line' + (n ? '-' + n : '-n' + i.toFixed(4))),
    (t.onBeforeRender = function (o, r) {
      A.tick(o, r);
    }),
    (t.userData.olTh = i),
    t
  );
}
new Ie();
new pe();
function me(e, n) {
  const i = e.attributes.position,
    t = e.attributes.normal,
    a = i.count,
    o = new Float32Array(a * 3),
    r = new Float32Array(a * 3),
    s = n && e.attributes.skinIndex,
    c = new ae(),
    f = new ae(),
    d = n ? n.map((l) => new pe().getNormalMatrix(l)) : null;
  for (let l = 0; l < a; l++) {
    if ((c.fromBufferAttribute(i, l), t ? f.fromBufferAttribute(t, l) : f.set(0, 1, 0), s)) {
      const m = s.getX(l);
      n[m] && (c.applyMatrix4(n[m]), f.applyMatrix3(d[m]));
    }
    (f.normalize(),
      (o[l * 3] = c.x),
      (o[l * 3 + 1] = c.y),
      (o[l * 3 + 2] = c.z),
      (r[l * 3] = f.x),
      (r[l * 3 + 1] = f.y),
      (r[l * 3 + 2] = f.z));
  }
  return { pos: o, nor: r, n: a };
}
function* dt(e, n = {}) {
  const i = n.radius ?? 0.16,
    t = n.bones || null,
    a = n.strength ?? 1,
    o = me(e, t),
    r = [o, ...(n.others || []).map((h) => me(h, t))],
    s = i / 2,
    c = 1 / s,
    f = new Map();
  for (const h of r)
    for (let x = 0; x < h.n; x++) {
      x && x % 8192 === 0 && (yield);
      const _ = h.pos[x * 3],
        y = h.pos[x * 3 + 1],
        F = h.pos[x * 3 + 2],
        N = (Math.floor(_ * c) * 73856093) ^ (Math.floor(y * c) * 19349663) ^ (Math.floor(F * c) * 83492791);
      let C = f.get(N);
      (C || f.set(N, (C = [0, 0, 0, 0])), (C[0] += _), (C[1] += y), (C[2] += F), C[3]++);
    }
  const d = 1 / i,
    l = new Map(),
    m = (h, x, _) => (h * 73856093) ^ (x * 19349663) ^ (_ * 83492791);
  for (const h of f.values()) {
    const x = h[0] / h[3],
      _ = h[1] / h[3],
      y = h[2] / h[3],
      F = m(Math.floor(x * d), Math.floor(_ * d), Math.floor(y * d));
    let N = l.get(F);
    (N || l.set(F, (N = [])), N.push(x, _, y));
  }
  const v = new Float32Array(o.n),
    M = o.pos,
    w = o.nor,
    g = i * i,
    p = new Array(256);
  for (let h = 0; h < o.n; h++) {
    h && h % 1024 === 0 && (yield);
    const x = M[h * 3],
      _ = M[h * 3 + 1],
      y = M[h * 3 + 2],
      F = w[h * 3],
      N = w[h * 3 + 1],
      C = w[h * 3 + 2],
      $ = x + F * i * 0.08,
      X = _ + N * i * 0.08,
      Q = y + C * i * 0.08,
      U = Math.floor($ * d),
      O = Math.floor(X * d),
      G = Math.floor(Q * d),
      Z = m(U, O, G) & 255;
    let I = p[Z];
    if (!I || I.x !== U || I.y !== O || I.z !== G) {
      (I || (p[Z] = I = { lists: [] }), (I.x = U), (I.y = O), (I.z = G), (I.lists.length = 0));
      for (let P = -1; P <= 1; P++)
        for (let D = -1; D <= 1; D++)
          for (let L = -1; L <= 1; L++) {
            const z = l.get(m(U + P, O + D, G + L));
            z && I.lists.push(z);
          }
    }
    let J = 0;
    for (const P of I.lists)
      for (let D = 0; D < P.length; D += 3) {
        const L = P[D] - $,
          z = P[D + 1] - X,
          R = P[D + 2] - Q,
          q = L * L + z * z + R * R;
        if (q >= g || q < 1e-10) continue;
        const ee = Math.sqrt(q),
          te = (L * F + z * N + R * C) / ee;
        te <= 0.15 || (J += (te - 0.15) * (1 - ee / i));
      }
    v[h] = Math.min(1, 1 - Math.exp(-J * 1.4 * a));
  }
  return (e.setAttribute('occ', new V(v, 1)), e);
}
const ht = ve;
function ut(e, n = {}) {
  if (n && (n.role !== void 0 || n.gloss !== void 0)) {
    const { role: i, gloss: t, ...a } = n;
    return ue({ color: e, ...a }, { role: i, gloss: t });
  }
  return ue({ color: e, ...n });
}
const K = (globalThis.__v15 ??= {}),
  xe = (K.outlineThin ??= H({ width: 0.02 })),
  at = (K.outlineMed ??= H({ width: 0.045 })),
  ot = (K.outlineThick ??= H({ width: 0.1 })),
  rt = new Map([
    [xe, 0.02],
    [at, 0.045],
    [ot, 0.1],
  ]),
  ge = (K.tintedLines ??= new Map());
function Me(e, n) {
  const i = rt.get(e);
  if (i === void 0 || !n || Array.isArray(n) || !n.color || n.map || n.vertexColors) return e;
  const t = i + '|' + n.color.getHex(De);
  let a = ge.get(t);
  return (a || ((a = H({ width: i, color: n.color.clone() })), (a.userData.lineBase = e), ge.set(t, a)), a);
}
function mt(e, n, i = {}) {
  const t = new re(e, n);
  if (((t.castShadow = i.cast !== !1), (t.receiveShadow = !!i.receive), i.outline !== !1)) {
    const a = new re(e, Me(i.outline || xe, n));
    ((a.userData.isOutline = !0), t.add(a));
  }
  return (
    i.pos && t.position.set(i.pos[0], i.pos[1], i.pos[2]),
    i.rot && t.rotation.set(i.rot[0], i.rot[1], i.rot[2]),
    i.scale !== void 0 &&
      (typeof i.scale == 'number'
        ? t.scale.setScalar(i.scale)
        : t.scale.set(i.scale[0], i.scale[1], i.scale[2])),
    t
  );
}
function gt(e, n, i, t = {}) {
  const a = new Pe(),
    o = i.length,
    r = new se(e, n, o),
    s = t.outline ? new se(e, Me(t.outline, n), o) : null,
    c = new Le(),
    f = new Te();
  for (let d = 0; d < o; d++) {
    const l = i[d];
    (c.position.set(l.p[0], l.p[1], l.p[2]),
      c.rotation.set(l.r ? l.r[0] : 0, l.r ? l.r[1] : 0, l.r ? l.r[2] : 0),
      l.s === void 0
        ? c.scale.setScalar(1)
        : typeof l.s == 'number'
          ? c.scale.setScalar(l.s)
          : c.scale.set(l.s[0], l.s[1], l.s[2]),
      c.updateMatrix(),
      r.setMatrixAt(d, c.matrix),
      s && s.setMatrixAt(d, c.matrix),
      l.c !== void 0 && r.setColorAt(d, f.set(l.c)));
  }
  return (
    (r.castShadow = t.cast !== !1),
    (r.receiveShadow = !!t.receive),
    (r.instanceMatrix.needsUpdate = !0),
    r.instanceColor && (r.instanceColor.needsUpdate = !0),
    a.add(r),
    s && ((s.instanceMatrix.needsUpdate = !0), a.add(s)),
    a
  );
}
function pt(e) {
  let n = e >>> 0;
  return () => {
    n = (n + 1831565813) >>> 0;
    let i = n;
    return (
      (i = Math.imul(i ^ (i >>> 15), i | 1)),
      (i ^= i + Math.imul(i ^ (i >>> 7), i | 61)),
      ((i ^ (i >>> 14)) >>> 0) / 4294967296
    );
  };
}
export {
  S as L,
  j as P,
  at as a,
  ct as b,
  dt as c,
  Ee as d,
  gt as e,
  ze as f,
  ht as g,
  He as h,
  lt as i,
  ue as j,
  ot as k,
  H as l,
  ft as m,
  xe as o,
  mt as p,
  pt as r,
  ut as t,
  Re as w,
};
