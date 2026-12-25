(function () {
  'use strict';
  const F = ['kim', 'moc', 'thuy', 'hoa', 'tho'],
    H = ['blade', 'blunt', 'fist', 'spear', 'bow', ...F],
    T = ['flesh', 'armour', 'beast', 'bronze', 'stone'],
    B = ['snow', 'stone', 'sand', 'wood', 'bronze'],
    J = {
      lamdu: { root: 50, scale: [0, 3, 5, 7, 10], room: 0.65 },
      truongbach: { root: 52, scale: [0, 1, 5, 7, 8], room: 0.94 },
      daimac: { root: 47, scale: [0, 2, 4, 7, 10], room: 0.48 },
      huyenco: { root: 48, scale: [0, 1, 3, 7, 8], room: 1.17 },
      daohoa: { root: 53, scale: [0, 2, 4, 7, 9], room: 0.76 },
    },
    O = 2 * Math.PI,
    v = Math.sin;
  function D(t) {
    return () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  function C(t, f, g) {
    const m = new Float32Array(Math.ceil(t * f));
    function a(h, n, r, c, d = 0, l = 0.001, u = 0) {
      const M = Math.round(h * f),
        w = Math.min(m.length - M, Math.ceil((l + c * 7) * f));
      let o = 0,
        i = d,
        b = r;
      const j = Math.exp(-1 / (f * (0.008 + l * 0.52))),
        z = Math.exp(-1 / (f * c));
      for (let p = 0; p < w; p++) {
        const x = p / f;
        ((o += (O * (n + i + (u ? u * v(29 * x) : 0))) / f),
          (i *= j),
          (m[p + M] += b * v(o) * Math.min(1, x / l)),
          x >= l && (b *= z));
      }
    }
    function s(h, n, r, c, d, l = 0.001, u = 0) {
      const M = Math.round(h * f),
        w = Math.min(m.length - M, Math.ceil((l + d * 6) * f)),
        o = 1 - Math.exp((-O * n) / f),
        i = 1 - Math.exp((-O * r) / f);
      let b = 0,
        j = 0,
        z = 0;
      for (let p = 0; p < w; p++) {
        const x = g() * 2 - 1,
          k = p / f;
        ((b += o * (x - b)), (j += i * (x - j)), (z += i * (j - b - z)));
        const q = k < l ? k / l : Math.exp((l - k) / d);
        m[p + M] += c * q * z * (u ? 0.66 + 0.34 * v(O * k * u) : 1);
      }
    }
    function e(h = 0.009) {
      const n = Math.floor(h * f);
      for (let r = 0; r < n; r++) m[m.length - r - 1] *= 0.5 - 0.5 * Math.cos((Math.PI * r) / n);
      return m;
    }
    return { d: m, tone: a, grain: s, finish: e };
  }
  function K(t, f, g) {
    const a = T.includes(t),
      s = t === 'tail',
      e = B.includes(t.slice(5)),
      h = C(s ? 0.38 : e ? 0.2 : a ? 0.28 : 0.19, 18e3, g),
      { tone: n, grain: r } = h,
      c = [0.934, 1.04, 0.997, 1.092][f],
      d = 0.005 + 0.0016 * f,
      l = (u, M, w, o) => {
        (n(u, M * c, w, o),
          n(u + 0.001, M * 1.48 * c, 0.51 * w, o * 0.62, 26),
          n(u, M * 2.37 * c, 0.26 * w, o * 0.55, -31));
      };
    if (e) {
      const u = t.slice(5),
        [M, w, o, i] = {
          snow: [105, 2400, 0.041, 0.052],
          sand: [162, 1600, 0.036, 0.039],
          wood: [226, 760, 0.017, 0.126],
          bronze: [590, 2300, 0.019, 0.071],
          stone: [330, 1300, 0.021, 0.098],
        }[u];
      (r(0, 250, w * c, 0.48, o, 0.012, 44 + f),
        r(0.048 + d, 490, w * 1.4, 0.31, o * 0.6, 0.006),
        n(0.011, M * c, i, 0.026, 75),
        u === 'bronze' && l(0.018, 1160, 0.024, 0.044));
    } else if (s)
      (r(0.019, 108, 710 * c, 0.14, 0.084, 0.027),
        l(d * 6, 384, 0.037, 0.081),
        r(0.094 + d, 490, 2480, 0.042, 0.055, 0.017));
    else if (t === 'weight')
      (n(0, 56 * c, 0.55, 0.058, 110), n(0.002, 112 * c, 0.19, 0.041, 132), r(0.004, 90, 425, 0.36, 0.046));
    else if (a) {
      const [u, M, w] = {
        flesh: [145, 0.49, 760],
        armour: [185, 0.38, 1340],
        beast: [103, 0.54, 570],
        stone: [126, 0.44, 1060],
        bronze: [158, 0.38, 1710],
      }[t];
      if (
        (n(0.002, u * c, M, 0.033, 115),
        n(d, u * c * 1.84, M * 0.38, 0.023, 86),
        r(0.002, 100, w * c, 0.86, 0.042, 0.003),
        t === 'flesh' && r(d + 0.014, 410, 1950, 0.41, 0.015),
        t === 'armour' && (l(d, 875, 0.24, 0.043), l(d * 3, 1540, 0.1, 0.024)),
        t === 'bronze' && (l(d, 496, 0.26, 0.076), l(d + 0.008, 1205, 0.13, 0.062)),
        t === 'stone')
      )
        for (let o = 0; o < 8; o++) r(0.013 + o * 0.011 * g(), 620, 2790, 0.36, 0.01);
      t === 'beast' && (n(0.011, 77 * c, 0.19, 0.059, 102), r(d, 220, 920, 0.64, 0.059, 0.004, 71));
    } else
      switch ((r(0, 1100, 4700 * c, 0.66, 0.008, 6e-4), t)) {
        case 'blade':
          (l(0, 1566, 0.17, 0.041), r(0.001, 640, 3610, 0.62, 0.022));
          break;
        case 'blunt':
          (n(0, 287 * c, 0.41, 0.024, 328), l(d, 684, 0.12, 0.021), r(0.002, 140, 1320, 0.9, 0.02));
          break;
        case 'fist':
          (r(0, 340, 2130, 1.2, 0.017), n(0, 221 * c, 0.38, 0.018, 277), r(0.012, 720, 3100, 0.22, 0.015));
          break;
        case 'spear':
          (l(0.002, 1013, 0.13, 0.033),
            n(0.001, 346 * c, 0.31, 0.03, 580),
            r(0.009, 1100, 3300, 0.49, 0.028));
          break;
        case 'bow':
          (n(0.003, 474 * c, 0.22, 0.034, 870),
            l(d, 765, 0.11, 0.033),
            r(0.002, 350, 1100, 1, 0.031, 0.002, 72));
          break;
        default: {
          const [u, M, w] = [
            [1295, 491, 2950],
            [505, -300, 2150],
            [963, -510, 1840],
            [328, 703, 3280],
            [170, 230, 1100],
          ][F.indexOf(t)];
          if (
            (n(0.002, u * c, 0.24, 0.04, M, 0.005),
            r(0.007, 340, w, 0.67, 0.038, 0.003, 31 + f),
            (t === 'kim' || t === 'thuy') && l(d, 1840, 0.072, 0.037),
            t === 'hoa')
          )
            for (let o = 0; o < 6; o++) r(0.012 + g() * 0.092, 630, 3800, 0.3, 0.005);
        }
      }
    return h.finish();
  }
  function L(t, f) {
    const m = C(
        {
          pad: 4.05,
          horn: 2.25,
          reed: 1.66,
          wire: 1.04,
          drum: 0.66,
          rim: 0.16,
          bass: 0.59,
          chain: 1.9,
          gather: 0.28,
          release: 0.38,
          trail: 0.81,
        }[t],
        16e3,
        f,
      ),
      { grain: a, tone: s } = m;
    switch (t) {
      case 'pad':
        for (const [e, h] of [
          [109.7, 0.29],
          [110.35, 0.29],
          [55, 0.18],
          [220.6, 0.11],
          [330, 0.076],
          [442, 0.037],
        ])
          s(0, e, h, 1.72, -1.3, 0.83, 0.21);
        a(0.04, 100, 510, 0.16, 1.18, 0.82);
        break;
      case 'horn':
        for (let e = 1; e <= 9; e++) s(0, 110 * e, 0.48 / e, 0.48, -9 * e, 0.127, 0.39 * e);
        a(0.06, 125, 710, 0.36, 0.29, 0.11);
        break;
      case 'reed':
        for (let e = 1; e < 6; e++) s(0, 440 * e, 0.47 / (e * e), 0.45, -21 * e, 0.082, e * 2.1);
        a(0, 780, 2600, 0.18, 0.29, 0.069);
        break;
      case 'wire':
        for (let e = 1; e <= 9; e++)
          s(
            0,
            440 * e * (1 + 13e-5 * e * e),
            (0.48 * Math.sin(e * 0.91)) / e,
            0.34 / Math.sqrt(e),
            4 * e,
            0.003,
          );
        a(0, 610, 1400, 0.43, 0.053);
        break;
      case 'drum':
        (s(0, 60, 0.79, 0.139, 93, 0.003),
          s(0.001, 94, 0.32, 0.105, 60),
          s(0, 167, 0.14, 0.069, 117),
          a(0.002, 111, 1470, 1.34, 0.031),
          a(0.006, 60, 210, 0.79, 0.136));
        break;
      case 'bass':
        (s(0, 110, 0.55, 0.19, 8, 0.008), s(0, 220, 0.22, 0.108, 15, 0.006), s(0.004, 330, 0.12, 0.07));
        break;
      case 'rim':
        (s(0, 465, 0.21, 0.022, 66), a(0, 880, 3250, 0.62, 0.018));
        break;
      case 'chain':
        a(0, 75, 432, 0.78, 0.45, 0.16, 27);
        for (let e = 0; e < 18; e++) {
          const h = 0.031 + e * 0.065 + f() * 0.027,
            n = 890 + f() * 500;
          (a(h, 530, 3300, 0.6, 0.02), s(h, n, 0.089, 0.052), s(h, n * 1.64, 0.049, 0.036));
        }
        (s(1.28, 86, 0.51, 0.11, 174), a(1.28, 111, 860, 0.92, 0.098));
        break;
      case 'gather':
        (a(0, 241, 1590, 0.77, 0.061, 0.19), s(0.03, 220, 0.15, 0.04, -119, 0.153));
        break;
      case 'release':
        (a(0, 570, 3020, 0.57, 0.047), s(0.001, 225, 0.28, 0.068, 545), s(0.008, 106, 0.34, 0.08, 126));
        break;
      case 'trail':
        (a(0.016, 425, 1310, 0.28, 0.152, 0.041),
          s(0, 440, 0.094, 0.18, 15, 0.027),
          s(0.044, 659, 0.064, 0.144));
        break;
    }
    return m.finish(t === 'pad' ? 0.48 : t === 'reed' || t === 'horn' ? 0.15 : 0.043);
  }
  function I(t, f, g) {
    const a = D((Object.keys(J).indexOf(t) + 2) * 1987 + g * 711 + f.charCodeAt(0) * 53),
      s = { bed: 19.7, air: 15.1, fire: 6.7, water: 8.3 }[f],
      e = C(s + 0.8, 12e3, a),
      { d: h, tone: n, grain: r } = e,
      c = (o, i, b, j = 0) => {
        let z = 0,
          p = 0,
          x = 0,
          k = 0;
        const q = 1 - Math.exp((-O * o) / 12e3),
          Q = a() * O;
        for (let P = 0; P < h.length; P++) {
          const E = P / 12e3,
            G = a() * 2 - 1;
          ((z += q * (G - z)), (p += q * (z - p)), (x += q * 0.29 * (p - x)), (k += 0.001 * (G - k)));
          const A = (O * E) / b + Q,
            R = 0.58 + 0.25 * v(A + 0.62 * v(A * 0.31)) + 0.17 * v(1.67 * A + 0.29) + k * 1.8;
          h[P] += i * (p - x) * R * (j ? 1 + 0.3 * v(E * j + 3 * v(A)) : 1);
        }
      },
      d = (o, i) => {
        for (let b = 0; b < 6; b++) {
          const j = o + b * 0.114 + a() * 0.043;
          (r(j, 72, 496 * i, 1.7, 0.064, 0.031), r(j + 0.022, 438, 2060 * i, 0.34, 0.044, 0.004));
        }
      };
    if (f === 'fire') {
      c(480, 0.59, 3.4);
      for (let o = 0; o < 100; o++) {
        const i = a() * s,
          b = a() ** 3;
        (r(i, 800, 3420, 1.45 * b, 0.003 + a() * 0.009),
          n(i, 470 + a() * 520, 0.29 * b, 0.007, 348),
          r(i + 0.013, 241, 1040, 0.5 * b, 0.019));
      }
    } else if (f === 'water') {
      (c(740, 0.6, 3.3), c(2130, 0.38, 1.9));
      for (let o = 0; o < 175; o++) {
        const i = a() * s,
          b = 444 + a() * 1430;
        (n(i, b, 0.071 * a(), 0.026, -b * 0.41, 0.004), r(i, 450, b, 0.26, 0.031, 0.007));
      }
    } else if (f === 'bed') {
      if (t === 'huyenco') {
        c(168, 0.92, 4.9, 24);
        for (const o of [65.4, 98, 131, 195.8]) n(0, o, 0.036, 80, 0, 0.01, 0.17);
      } else if (t === 'daohoa') {
        (c(246, 0.7, 6.7), c(740, 0.46, 7.1));
        for (const o of [1, 6.9, 14.1, 18.9]) r(o + g * 0.14, 460, 1750, 0.32, 1.83, 0.94);
      } else if (
        (c(t === 'daimac' ? 370 : 204, 1.08, 8.4),
        c(t === 'daimac' ? 2370 : 560, 0.29, 5.8),
        t === 'truongbach')
      )
        for (const o of [2.7, 13.2])
          (r(o, 290, 1400, 0.48, 0.09),
            n(o, 159, 0.108, 1.09, 420, 0.02),
            n(o + 0.05, 528, 0.021, 0.9, 270, 0.047),
            n(o + 0.08, 82, 0.077, 1.21, -27, 0.076));
      else if (t === 'daimac') for (const o of [2, 9.2, 17.3]) d(o, 0.72);
    } else if (t === 'lamdu') {
      c(660, 0.53, 5.3);
      for (const o of [1.3, 6.1, 11.4]) d(o, 1.17);
      n(5.8, 345, 0.026, 2, 42, 1.6, 0.91);
    } else if (t === 'truongbach') {
      (c(510, 0.74, 4.7), c(1740, 0.24, 6.8));
      for (const o of [0.9, 7.3, 11.6])
        (r(o, 261, 1540, 0.32, 1.56, 1.78), n(o, 607, 0.028, 1.15, -71, 1.72, 1.36));
    } else if (t === 'daimac') {
      c(196, 0.72, 5.2);
      for (const o of [2, 7.6, 12])
        for (let i = 0; i < 5; i++) {
          const b = o + i * 0.135;
          (n(b, 2430, 0.014, 0.039, -161, 0.015), r(b, 1740, 3190, 0.087, 0.038, 0.008, 51));
        }
      n(4.5, 186, 0.052, 1.52, -24, 0.97);
    } else if (t === 'huyenco') {
      c(439, 0.32, 3.6);
      for (let o = 0; o < 30; o++) {
        const i = 0.25 + o * 0.503;
        (n(i, o % 2 ? 643 : 437, 0.108, 0.041, 122),
          r(i, 500, 1710, 0.58, 0.024),
          n(i + 0.074, 1310, 0.029, 0.058));
      }
    } else {
      c(1290, 0.27, 4.6, 19);
      for (const [o, i] of [
        [1.4, 523],
        [1.78, 698],
        [9.6, 392],
        [10.42, 523],
        [10.59, 784],
      ])
        (n(o, i, 0.072, 0.22, 13, 0.004),
          n(o, i * 2.73, 0.022, 0.12),
          r(o, 360, 1210, 0.24, 0.021),
          n(o + 0.141, i, 0.016, 0.27));
    }
    const l = Math.round(s * 12e3);
    for (let o = 0; o < h.length - l; o++) {
      const i = ((o / (h.length - l)) * Math.PI) / 2;
      h[o] = h[o] * v(i) + h[l + o] * Math.cos(i);
    }
    const u = h.slice(0, l);
    let M = 0;
    for (const o of u) M += o * o;
    const w = { bed: 0.006, air: 0.005, water: 0.005, fire: 0.005 }[f] / Math.sqrt(M / l);
    for (let o = 0; o < l; o++) u[o] *= w;
    return u;
  }
  function N(t, f = !1) {
    const g = {},
      m = D(32717),
      a = (s, e, ...h) => {
        g[s] = { rate: e, channels: h };
      };
    if ((a('bed', 12e3, I(t, 'bed', 0), I(t, 'bed', 1)), a('air', 12e3, I(t, 'air', 0)), !f)) {
      for (const s of ['fire', 'water']) a(s, 12e3, I(t, s, 0));
      for (const s of [...H, ...T, 'tail', 'weight', ...B.map((e) => 'step/' + e)])
        for (let e = 0; e < 4; e++) a(s + e, 18e3, K(s, e, m));
      for (const s of [
        'pad',
        'horn',
        'reed',
        'wire',
        'drum',
        'bass',
        'rim',
        'chain',
        'gather',
        'release',
        'trail',
      ])
        a(s, 16e3, L(s, m));
    }
    return g;
  }
  self.onmessage = ({ data: { map: t, onlyWeather: f } }) => {
    const g = N(t, f);
    self.postMessage(
      g,
      Object.values(g).flatMap((m) => m.channels.map((a) => a.buffer)),
    );
  };
})();
