// Car model data: corners, ink, leaves canvas, field map baking. Runs in a worker or on the page.
// Original picture code. The number above each piece is its line in the captured game.js.
import { DRIVER, FRONT_AXLE, REAR_AXLE } from './hud.js';
import { CROP, FIELD_REPEAT, VERGE, bendOf, roadDistance, squareAt } from '../../sim/fields.js';

// 2640
var e1 = [0, 1.803, 1.32];
// 2641
function driverHead(e, t = 0, n = 0, r = e1) {
  let i = Math.min(1, Math.max(0, (e - 0.2) / 0.8)),
    a = 0.52 + 0.48 * Math.min(1, Math.max(0, (e - 0.05) / 0.35)),
    o = 0.28 * a;
  return {
    x: r[0] - Math.sin(t) * Math.cos(n) * o,
    y: r[1] + DRIVER.pivot * a + DRIVER.lift[1] * i * i * (3 - 2 * i) + Math.sin(n) * o,
    z: r[2] - Math.cos(t) * Math.cos(n) * o,
  };
}
// 2651
var PART = { skin: 0, bolted: 1, pane: 2, wheel: 3 };
// 2652
var INK = { none: 0, number: 1, plate: 2, name: 3 };
// 2653
var i1 = (e, t, n) => {
    let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
    return r * r * (3 - 2 * r);
  };
// 2657
function a1(e, t, n) {
  let r = (e) => {
    let r = n - e;
    return (
      Math.exp(-((r / (r > 0 ? 0.85 : 0.34)) ** 2)) *
      Math.exp(-((Math.max(0, t - 0.42 - Math.max(0, r) * 0.22) / 0.36) ** 2))
    );
  };
  return Math.max(
    r(REAR_AXLE) * 0.95,
    r(FRONT_AXLE) * 0.95,
    i1(0.92, 0.36, t) * 0.8,
    i1(1.7, 2.1, n) * i1(1.35, 0.5, t) * 0.85,
  );
}
// 2672
var o1 = (e, t, n) =>
  1 -
  i1(0.54, 0.5, Math.min(Math.hypot(t - 0.45, n - REAR_AXLE), Math.hypot(t - 0.45, n - FRONT_AXLE))) *
    i1(0.9, 0.86, Math.abs(e)) *
    0.86;
// 2677
function s1(e, t, n) {
  let r = { position: [], normal: [], uv: [], tone: [], make: [], ink: [] },
    i = [],
    a = 0;
  for (let { mesh: o, order: s, part: c } of e) {
    let { position: e, normal: l, uv: u, tone: d, make: f } = o,
      p = new Map();
    for (let o = 0; o < s.length; o += 3) {
      let m = [s[o], s[o + 1], s[o + 2]],
        h = [0, 0, 0];
      for (let e of m) ((h[0] += l[e * 3]), (h[1] += l[e * 3 + 1]), (h[2] += l[e * 3 + 2]));
      let g = h.map(Math.abs),
        _ = g[0] >= Math.max(g[1], g[2]) ? 0 : g[1] >= g[2] ? 1 : 2;
      for (let o of m) {
        let s = o * 3 + _,
          m = p.get(s);
        if (m === void 0) {
          p.set(s, (m = a++));
          let i = e[o * 3],
            h = e[o * 3 + 1],
            g = e[o * 3 + 2],
            v = Math.round((f[o * 4] / 255) * 255),
            y = Math.round((f[o * 4 + 2] / 255) * 255),
            b = u[o * 2],
            x = u[o * 2 + 1];
          (r.position.push(i, h, g), r.normal.push(l[o * 3], l[o * 3 + 1], l[o * 3 + 2]));
          let S = _ === 0 ? [g + Math.sign(i) * 0.41, -h] : _ === 1 ? [g, i] : [i + 0.31, h + 0.17];
          r.uv.push(b, x, S[0] / 1.15, S[1] / 1.15);
          let C = d[o * 4 + 3] / 255,
            w = a1(i, h, g),
            T = 0.04,
            E = [0, 0, 0],
            D = INK.none,
            O = o1(i, h, g);
          if (c === PART.skin) {
            let e = x * 4.4,
              n = e >= 2.45;
            ((T = 1),
              (C = (C * 0.6 + 0.4) * (l[o * 3] * Math.sign(i) <= 0.3 && h <= 0.93 ? O : 1)),
              n && g > 0 && t.gate[1] > 0
                ? ((D = INK.number), (E = [i / t.gate[1] + 0.5, (h - t.gate[0]) / t.gate[1] + 0.5, 0]))
                : e < 1.45 &&
                  ((D = INK.number),
                  (E = [
                    ((g - t.number[0]) * -Math.sign(i)) / t.number[2] + 0.5,
                    (h - t.number[1]) / t.number[2] + 0.5,
                    0,
                  ])));
          } else if (c === PART.bolted) {
            let e =
                Math.max(Math.abs(i) - 0.8, h - t.out[0], Math.abs(g) - 1.95) > 0 ||
                (g >= t.out[1] && h >= 0.64),
              r = v < 1.5 ? 1 : v < 3.5 ? 0 : v < 5.5 ? 0.35 : v < 9.5 ? 0 : v > 12.5 ? 1 : 0.6;
            ((w *= Math.max(+!!e, i1(0.75, 0.5, h)) * r * i1(0.1, 0.5, C)),
              (C = (0.35 + 0.65 * i1(0.05, 0.5, C)) * O),
              (T =
                v === 9 ? 1 : v === 1 ? 0.45 : v === 4 || v === 5 ? 0.3 : (1 - f[o * 4 + 3] / 255) * 0.18),
              v === 10 && ((D = INK.plate), (E = [i / 0.2 + 0.5, (h - t.plate) / 0.125 + 0.5, 0])),
              y > 3.5 && y < 8.5 && (E = [i - n[0], h - n[1], g - n[2]]));
          } else
            c === PART.pane
              ? ((w *= 0.4),
                (C = 1),
                (T = 1),
                v === 2 &&
                  ((D = INK.name),
                  (E = [i / t.name[1] + 0.5, (h - t.name[0]) / (t.name[1] * 0.228) + 0.5, 0])))
              : ((w = 0.42 + i1(0.24, 0.42, Math.hypot(h, g)) * 0.38), (T = v === 1 ? 0.2 : 0.02));
          (r.tone.push(
            c === PART.skin ? 1 : d[o * 4] / 255,
            c === PART.skin ? 1 : d[o * 4 + 1] / 255,
            c === PART.skin ? 1 : d[o * 4 + 2] / 255,
            C,
          ),
            r.make.push(v / 255, Math.min(1, w), y / 255, T),
            r.ink.push(E[0], E[1], E[2], c + D * 8));
        }
        i.push(m);
      }
    }
  }
  let o = (e) => Uint8Array.from(e, (e) => Math.round(Math.min(1, Math.max(0, e)) * 255));
  return {
    position: new Float32Array(r.position),
    normal: new Float32Array(r.normal),
    uv: new Float32Array(r.uv),
    tone: o(r.tone),
    make: o(r.make),
    ink: new Float32Array(r.ink),
    order: a < 65536 ? new Uint16Array(i) : new Uint32Array(i),
  };
}
// 2769
var joinCarParts = (e, t, n) => e.map((e) => s1(e, t, n));
// 2770
var l1 = 4;
// 2771
var u1 = async (e) =>
    new Uint8Array(
      await new Response(
        new Blob([e]).stream().pipeThrough(new DecompressionStream(`deflate`)),
      ).arrayBuffer(),
    );
// 2777
var FIELD_MAP = 1024;
// 2778
var f1 = new DataView(new ArrayBuffer(4));
// 2779
function p1(e) {
  f1.setFloat32(0, e);
  let t = f1.getUint32(0),
    n = (t >>> 16) & 32768,
    r = ((t >>> 23) & 255) - 127;
  return r < -24
    ? n
    : r < -14
      ? (n | (1024 >> (-r - 14))) + ((t & 8388607) >> (-r - 1))
      : (n | ((r + 15) << 10)) + ((t & 8388607) >> 13);
}
// 2790
var m1 = {
    [CROP.Pasture]: [[0.068, 0.076, 0.03], [0.125, 0.108, 0.046], 0.34],
    [CROP.Wheat]: [[0.27, 0.185, 0.075], [0.34, 0.245, 0.108], 0.96],
    [CROP.Rows]: [[0.033, 0.055, 0.019], [0.049, 0.075, 0.025], 0.74],
    [CROP.Plowed]: [[0.078, 0.047, 0.03], [0.108, 0.069, 0.044], 0],
    [CROP.Hay]: [[0.088, 0.102, 0.034], [0.122, 0.126, 0.045], 0.1],
    [CROP.Stubble]: [[0.215, 0.162, 0.09], [0.275, 0.212, 0.122], 0.15],
  };
// 2798
var h1 = [0.15, 0.12, 0.055];
// 2799
var g1 = (...e) => new Uint32Array(new Uint8Array(e).buffer)[0] ?? 0;
// 2800
var _1 = (e, t) => g1(Math.sqrt(e[0]) * 255, Math.sqrt(e[1]) * 255, Math.sqrt(e[2]) * 255, t);
// 2801
var v1 = _1(h1, 130);
// 2802
function y1(e) {
  let [t, n, r] = m1[e.crop],
    i = (r) => t[r] * (1 - e.seed) + n[r] * e.seed;
  return {
    tint: _1([i(0), i(1), i(2)], r * (0.86 + e.seed * 0.28) * 200),
    way: g1(e.crop * 40, e.isAlongZ ? 255 : 0, e.seed * 255, e.round ? 255 : e.bend * 8),
  };
}
// 2810
function b1(e) {
  let t = new Float64Array(FIELD_MAP),
    n = new Float64Array(FIELD_MAP),
    r = new Uint8Array(FIELD_MAP),
    i = new Uint8Array(FIELD_MAP),
    a = new Float64Array(FIELD_MAP),
    o = new Float64Array(FIELD_MAP);
  for (let s = 0; s < FIELD_MAP; s++) {
    let c = ((s + 0.5) / FIELD_MAP) * FIELD_REPEAT,
      l = (e(c + 1) - e(c - 1)) / 2;
    ((t[s] = c),
      (r[s] = Math.floor(c / 220)),
      (n[s] = c - (r[s] ?? 0) * 220),
      (i[s] = roadDistance(c) > 10 ? 0 : 1),
      (a[s] = e(c)),
      (o[s] = Math.sqrt(1 + l * l)));
  }
  return { at: t, inside: n, square: r, isRoad: i, bank: a, stretch: o };
}
// 2829
var x1 = (e) => {
    let t = e + FIELD_REPEAT / 2,
      n = (t >= FIELD_REPEAT ? t - FIELD_REPEAT : t) + FIELD_REPEAT;
    return (n >= FIELD_REPEAT ? n - FIELD_REPEAT : n) - FIELD_REPEAT / 2;
  };
// 2834
var S1 = (e, t) => (e > 0 && t > 0 ? -Math.hypot(e, t) : -Math.max(e, t));
// 2835
function C1(e, t, n, r, i, a, o, s, c) {
  let l = p1(60),
    u = p1(200),
    d = p1(-60),
    { fields: f, lanes: p, yard: m } = squareAt(s.square[r] ?? 0, c.square[a] ?? 0),
    h = VERGE,
    g = 220 - VERGE,
    _ = i - r,
    v = s.inside.slice(r, i),
    y = s.at.slice(r, i),
    b = s.bank.slice(r, i),
    x = s.stretch.slice(r, i),
    S = f.map(y1),
    C = f.map((e) => v.map((t) => (e.bend && !e.isAlongZ ? bendOf(e.bend, t) : 0))),
    w = new Float64Array(_),
    T = new Int8Array(_),
    E = new Float64Array(_);
  for (let i = a; i < o; i++) {
    let a = c.at[i] ?? 0,
      o = c.inside[i] ?? 0;
    (w.fill(-99),
      T.fill(-1),
      E.fill(99),
      f.forEach((e, t) => {
        let { x0: n, x1: r, z0: i, z1: a, round: s, bend: c } = e;
        if (s) {
          let e = o - (i + a) / 2;
          for (let i = 0; i < _; i++) {
            let a = s - Math.hypot((v[i] ?? 0) - (n + r) / 2, e);
            a < 0 ? (w[i] = Math.min(w[i] ?? 0, -a)) : ((w[i] = a), (T[i] = t));
          }
          return;
        }
        let l = c && e.isAlongZ ? bendOf(c, o) : 0,
          u = C[t] ?? v;
        for (let e = 0; e < _; e++) {
          let s = v[e] ?? 0,
            d = s - l,
            f = o - (u[e] ?? 0),
            p = Math.max(n - d, d - r),
            m = Math.max(i - f, f - a),
            _ = w[e] ?? 0;
          if (-Math.max(p, m) <= _) continue;
          let y = S1(p, m);
          (c && (y = Math.min(y, s - h, g - s, o - h, g - o)), y > _ && ((w[e] = y), (T[e] = t)));
        }
      }));
    for (let e of p) {
      let t = e.x1 - e.x0,
        n = e.z1 - e.z0;
      for (let r = 0; r < _; r++) {
        let i = v[r] ?? 0,
          a = Math.min(1, Math.max(0, ((i - e.x0) * t + (o - e.z0) * n) / (t * t + n * n))),
          s = Math.abs(i - e.x0 - t * a),
          c = Math.abs(o - e.z0 - n * a);
        E[r] = Math.min(E[r] ?? 0, s < 1e-9 || c < 1e-9 ? Math.max(s, c) : Math.hypot(s, c));
      }
    }
    let D = c.bank[i] ?? 0,
      O = c.stretch[i] ?? 1,
      k = c.isRoad[i];
    for (let c = 0; c < _; c++) {
      let f = v[c] ?? 0,
        p = E[c] ?? 0,
        h = Math.min(Math.abs(x1(a - (b[c] ?? 0))) / (x[c] ?? 1), Math.abs(x1((y[c] ?? 0) - D)) / O),
        g = m ? S1(Math.max(m.x0 - f, f - m.x1), Math.max(m.z0 - o, o - m.z1)) : -99,
        _ = Math.min(w[c] ?? 0, h - 9, p - 2.6, -g - 1.5),
        C = S[T[c] ?? -1],
        A = i * FIELD_MAP + r + c;
      ((e[A * 4] = p1(Math.max(-60, Math.min(120, _)))),
        (e[A * 4 + 1] = p < 60 ? p1(p) : l),
        (e[A * 4 + 2] = h < 200 ? p1(h) : u),
        (e[A * 4 + 3] = g > -60 ? p1(g) : d),
        (t[A] = C && !s.isRoad[r + c] && !k ? C.tint : v1),
        (n[A] = C ? C.way : 0));
    }
  }
}
// 2913
var LEAF = (function (e) {
    return (
      (e[(e.Broad = 0)] = `Broad`),
      (e[(e.Dense = 1)] = `Dense`),
      (e[(e.Plume = 2)] = `Plume`),
      (e[(e.Bough = 3)] = `Bough`),
      (e[(e.Willow = 4)] = `Willow`),
      (e[(e.Clump = 5)] = `Clump`),
      (e[(e.Weeds = 6)] = `Weeds`),
      (e[(e.Crown = 7)] = `Crown`),
      e
    );
  })({});
// 2926
var T1 = 512;
// 2927
var E1 = T1 * 4;
// 2928
var e0 = T1 * 2;
// 2929
function drawLeaves() {
  let e;
  typeof document > `u`
    ? (e = new OffscreenCanvas(E1, e0))
    : ((e = document.createElement(`canvas`)), (e.width = E1), (e.height = e0));
  let t = e.getContext(`2d`, { willReadFrequently: !0 });
  if (!t) throw Error(`No canvas to draw the leaves on.`);
  let n = 4242,
    r = () => (n = (n * 16807) % 0x7fffffff) / 0x7fffffff,
    i = (e) => (r() - 0.5) * 2 * e,
    a = (e, t = r(), n = r()) => `rgb(${Math.max(2, Math.min(255, e * 255))},${t * 255},${n * 255})`,
    o = (e, n, i, o, s, c, l = 0.4) => {
      let u = Math.cos(i),
        d = Math.sin(i),
        f = r(),
        p = r(),
        m = (t, r) => [e + t * u - r * d, n + t * d + r * u],
        h = m(o, 0);
      for (let r of [1, -1]) {
        let i = m(o * l, s * r);
        ((t.fillStyle = a(c * (r > 0 ? 1.14 : 0.9), f, p)),
          t.beginPath(),
          t.moveTo(e, n),
          t.quadraticCurveTo(i[0], i[1], h[0], h[1]),
          t.closePath(),
          t.fill());
      }
    },
    s = (e, n, r, i, o, s, c, l) => {
      ((t.strokeStyle = a(s, c, l)),
        (t.lineWidth = o),
        t.beginPath(),
        t.moveTo(e, n),
        t.lineTo(r, i),
        t.stroke());
    },
    c = (e, t, n, r, a, o, c, l) => {
      let u = n;
      for (let n = 0; n < c; n++) {
        let d = e + (Math.cos(u) * r) / c,
          f = t + (Math.sin(u) * r) / c;
        (s(e, t, d, f, Math.max(1.2, a * (1 - n / c)), 0.2, 0.3, 0.5),
          (e = d),
          (t = f),
          (u += i(o)),
          l(e, t, u, (n + 1) / c));
      }
    },
    l = T1 / 2,
    u = -Math.PI / 2,
    d = (e, t) => e > 10 && t > 10 && e < 502 && t < 506,
    f = (e, t, n, a, s, u) => {
      let f = Array.from({ length: 5 }, () => [1 + Math.floor(r() * 5), r() * 6.28, 0.05 + r() * 0.07]),
        p = (e) => f.reduce((t, [n, r, i]) => t + Math.sin(e * n + r) * i, 0.78) * T1 * 0.5;
      for (let f = 0; f < e; f++)
        for (let m = 0; m < t; m++) {
          let h = (m / t) * Math.PI * 2 + f * 0.7 + i(0.3),
            g = f / Math.max(1, e - 1);
          c(l + i(26), l + i(26), h, p(h) * (0.62 + r() * 0.44), 3.4, 0.2, n, (e, t, n, c) => {
            if (!(c < 0.14))
              for (let l = 0; l < a; l++) {
                let a = e + i(s * 1.05),
                  l = t + i(s * 1.05),
                  f = s * (0.72 + r() * 0.5);
                d(a, l) &&
                  o(a, l, n + i(1.7), f, f * u * (0.7 + r() * 0.5), 0.2 + g * 0.2 + c * 0.1 + r() * 0.2);
              }
          });
        }
    },
    p = {
      0: () => f(4, 13, 11, 3, 19, 0.62),
      1: () => f(4, 15, 12, 4, 14.5, 0.46),
      5: () => f(5, 20, 13, 5, 13, 0.55),
      2: () => {
        let e = (t, n, a, o, c, l) => {
          let f = Math.max(3, Math.round(o / 13)),
            p = a;
          for (let a = 0; a < f; a++) {
            let m = a / f,
              h = t + (Math.cos(p) * o) / f,
              g = n + (Math.sin(p) * o) / f;
            if (!d(h, g)) return;
            if (
              (s(
                t,
                n,
                h,
                g,
                c === 0 ? 5 : 5.4 - m * 2.4,
                0.1 + l * 0.12 + (c / 3) * 0.12 + m * 0.24 + r() * 0.14,
              ),
              (t = h),
              (n = g),
              (p += i(0.16) + (u - p) * 0.03),
              !(c >= 3))
            )
              for (let i of [-1, 1])
                r() < (c === 0 ? 0.36 : 0.62) &&
                  e(
                    t,
                    n,
                    p + i * (0.45 + r() * 0.45),
                    (c === 0
                      ? T1 * 0.42 * (1.04 - m) ** 0.9 * Math.min(1, 0.4 + m * 3)
                      : o * 0.4 * (1.1 - m)) *
                      (0.45 + r() * 0.75) +
                      7,
                    c + 1,
                    l,
                  );
          }
        };
        for (let t = 0; t < 2; t++) e(l + i(8), 508, u + i(0.1), T1 * (0.84 + r() * 0.09), 0, t);
      },
      3: () => {
        let e = (e, t, n, i, a) => {
          for (let o of [-1, 1])
            for (let c = 0; c < 2; c++) {
              let c = n + o * (0.4 + r() * 0.55),
                l = i * (0.7 + r() * 0.6);
              s(e, t, e + Math.cos(c) * l, t + Math.sin(c) * l, 1.9, a + r() * 0.16);
            }
        };
        c(l, 508, u + i(0.05), T1 * 0.93, 6, 0.06, 21, (t, n, i, a) => {
          e(t, n, i, 12, 0.1 + a * 0.3);
          for (let o of [-1, 1]) {
            if (r() < 0.24) continue;
            let s = T1 * 0.5 * Math.min(1, 0.3 + a * 2.6) * (1.02 - a) ** 0.8 * (0.4 + r() * 0.75);
            c(
              t,
              n,
              i + o * (0.52 + r() * 0.26),
              s,
              2.2,
              0.035,
              Math.max(3, Math.round(s / 5)),
              (t, n, r, i) => {
                d(t, n) && e(t, n, r, 9 * (1.2 - i * 0.75), 0.07 + i * 0.36);
              },
            );
          }
        });
      },
      4: () => {
        for (let e = 0; e < 34; e++)
          c(
            T1 * (0.08 + r() * 0.84),
            T1 * (0.03 + r() * 0.26),
            Math.PI / 2 + i(0.3),
            T1 * (0.4 + r() * 0.38),
            2,
            0.09,
            20,
            (t, n, a) => {
              for (let s of [-1, 1])
                for (let c = 0; c < 2; c++)
                  d(t, n) &&
                    o(
                      t + i(3),
                      n + i(3),
                      a + s * (0.3 + r() * 0.45),
                      23 + r() * 13,
                      4.4,
                      0.2 + (e / 34) * 0.22 + r() * 0.24,
                    );
            },
          );
      },
      6: () => {
        for (let e = 0; e < 150; e++) {
          let t = e / 150,
            n = l + i(T1 * 0.32),
            a = T1 * (0.35 + r() * 0.58) * (1.06 - t * 0.35),
            c = (n - l) * 0.6 + i(T1 * 0.2),
            f = r(),
            p = (e) => [n + c * e * e, 515 - a * e];
          for (let e = 0; e < 9; e++) {
            let [n, r] = p(e / 9),
              [i, a] = p((e + 1) / 9);
            d(i, a) && s(n, r, i, a, 2.4 * (1 - (e / 9) * 0.7), 0.16 + (e / 9) * 0.2 + t * 0.12, f);
          }
          if (e % 3 == 0)
            for (let e = 0; e < 22; e++) {
              let [t, n] = p(0.76 + (e / 22) * 0.24);
              d(t, n) &&
                o(t, n, u + (e % 2 ? 1 : -1) * (0.4 + r() * 0.5), 7 + r() * 5, 2, 0.32 + r() * 0.22);
            }
          else if (e % 6 == 1)
            for (let e = 0; e < 13; e++) {
              let [t, n] = p(0.1 + (e / 13) * 0.62);
              d(t, n) &&
                o(
                  t,
                  n,
                  u + (e % 2 ? 1 : -1) * (0.7 + r() * 0.6),
                  38 * (1.1 - e / 15),
                  8,
                  0.16 + r() * 0.22,
                );
            }
        }
      },
      7: () => {
        for (let e = 0; e < 15; e++) {
          let t = e * 2.39996,
            n = T1 * 0.36 * Math.sqrt((14.5 - e) / 15),
            a = l + Math.cos(t) * n + i(16),
            s = l + Math.sin(t) * n * 0.92 + i(16),
            c = T1 * (0.075 + r() * 0.06);
          for (let e = 0; e < 210; e++) {
            let t = r() * 6.283,
              n = c * (r() ** 0.6 + (e % 7 == 0 ? 0.35 : 0)),
              l = a + Math.cos(t) * n * 1.25,
              u = s + Math.sin(t) * n,
              f = 0.26 - ((u - s) / c) * 0.09 + (e / 210) * 0.12;
            d(l, u) && o(l, u, t + i(1), 9 + r() * 6, 5, f + r() * 0.16);
          }
        }
      },
    };
  for (let e = 0; e < 8; e++)
    (t.save(),
      t.beginPath(),
      t.rect((e % 4) * T1, Math.floor(e / 4) * T1, T1, T1),
      t.clip(),
      t.translate((e % 4) * T1, Math.floor(e / 4) * T1),
      (t.lineCap = `round`),
      p[e](),
      t.restore());
  return t.getImageData(0, 0, E1, e0).data;
}

export { C1, E1, FIELD_MAP, INK, LEAF, PART, T1, b1, drawLeaves, driverHead, e0, e1, joinCarParts, l1, u1 };
