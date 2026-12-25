// The sound engine reads WAV data URLs. Keep the original audio in editable files.
const localSoundEffects = await Promise.all(
  [
    './audio/wav-01.wav',
    './audio/wav-02.wav',
    './audio/wav-03.wav',
    './audio/wav-04.wav',
    './audio/wav-05.wav',
    './audio/wav-06.wav',
    './audio/wav-07.wav',
    './audio/wav-08.wav',
    './audio/wav-09.wav',
    './audio/wav-10.wav',
    './audio/wav-11.wav',
    './audio/wav-12.wav',
    './audio/wav-13.wav',
    './audio/wav-14.wav',
    './audio/wav-15.wav',
    './audio/wav-16.wav',
    './audio/wav-17.wav',
  ].map(async (path) => {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Could not load ' + path);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }),
);
('use strict');
(() => {
  var dd = './audio/track.mp3';
  var _ = Math.PI * 2,
    P = (t, e = 0, d = 1) => Math.min(d, Math.max(e, t)),
    Y = (t, e, d) => t + (e - t) * d,
    K = (t) => ((t = P(t)), t * t * (3 - 2 * t)),
    E = (t, e) => ((t % e) + e) % e;

  function Q(t) {
    let e = () => {
      t = (t + 1831565813) | 0;
      let d = Math.imul(t ^ (t >>> 15), t | 1);
      return ((d ^= d + Math.imul(d ^ (d >>> 7), d | 61)), ((d ^ (d >>> 14)) >>> 0) / 4294967296);
    };
    return ((e.state = () => t), e);
  }

  function re(t, e, d, a, s, i, n = !1) {
    let o = E(i * 2.2, Math.PI * 2),
      r = Math.abs(a);
    (t.save(), t.translate(e, d), a < 0 && t.scale(-1, 1));
    let l = ($, U) => {
      let m = $ * 7.6 - o + U * 1.5,
        b = Math.sin(m) * 0.095 + Math.cos(m * 2 - 0.65) * 0.037;
      return [
        r * ($ + $ * (0.065 * Math.sin(m - 0.9) + 0.077 * (1 - U))),
        s * (U + $ * (b + (n ? -0.67 : -0.14)) + (0.48 - U) * Math.sin(m + 1) * $ * 0.13),
      ];
    };

    function c($, U, m = 5) {
      ((t.fillStyle = $), t.beginPath());
      for (let b = 0; b < U.length; b++) {
        let H = U[b],
          S = U[(b + 1) % U.length];
        for (let y = 0; y < m; y++) {
          let O = y / m,
            W = 1 - O,
            [z, A] = l(H[0] * W + S[0] * O, H[1] * W + S[1] * O);
          !y && !b ? t.moveTo(z, A) : t.lineTo(z, A);
        }
      }
      (t.closePath(), t.fill());
    }
    let h = ($, U, m, b, H, S = 12) =>
      c(
        H,
        [
          [$, U],
          [m, U],
          [m, b],
          [$, b],
        ],
        S,
      ),
      f = '#c22418',
      L = '#ffebbf';
    (h(0, 0, 1, 1, f, 26),
      h(0.014, 0.018, 0.98, 0.98, L, 26),
      h(0.072, 0.085, 0.921, 0.913, f, 26),
      c('#ed4220', [
        [0.074, 0.092],
        [0.91, 0.092],
        [0.66, 0.12],
        [0.43, 0.13],
        [0.56, 0.14],
        [0.074, 0.19],
      ]),
      c('#a61b18', [
        [0.065, 0.86],
        [0.41, 0.82],
        [0.21, 0.81],
        [0.86, 0.76],
        [0.93, 0.83],
        [0.93, 0.91],
        [0.08, 0.92],
      ]),
      c(L, [
        [0.418, 0.18],
        [0.582, 0.18],
        [0.548, 0.33],
        [0.54, 0.437],
        [0.611, 0.422],
        [0.722, 0.375],
        [0.722, 0.625],
        [0.611, 0.578],
        [0.54, 0.563],
        [0.548, 0.67],
        [0.582, 0.82],
        [0.418, 0.82],
        [0.452, 0.67],
        [0.46, 0.563],
        [0.39, 0.578],
        [0.278, 0.625],
        [0.278, 0.375],
        [0.39, 0.422],
        [0.46, 0.437],
        [0.452, 0.33],
      ]));
    for (let $ of [0.459, 0.486, 0.53]) h($, 0.46, $ + 0.012, 0.54, '#a02a1f', 2);
    (h(0.459, 0.49, 0.487, 0.505, '#a02a1f', 2),
      h(0.513, 0.526, 0.524, 0.54, '#a02a1f', 1),
      h(0.523, 0.46, 0.55, 0.47, '#a02a1f', 2),
      h(0.523, 0.53, 0.55, 0.54, '#a02a1f', 2));
    let u = n ? 64 : 14;
    for (let $ = 0; $ < u; $++) {
      let U = $ / u,
        m = Math.sin(U * 7.6 - o + 0.3);
      t.globalAlpha = 0.02 + 0.44 * m * m;
      let b = U + 0.052 * Math.cos(o);
      c(
        m > 0 ? '#541423' : '#ff7930',
        [
          [Math.min(1, Math.max(0, b)), 0],
          [Math.min(1, Math.max(0, b + 1.06 / u)), 0],
          [Math.min(1, U + 1.06 / u), 1],
          [U, 1],
        ],
        3,
      );
    }
    ((t.globalAlpha = 0.42),
      c('#6d1320', [
        [0, 0],
        [0.27, 0.33],
        [0.08, 0.08],
        [0.29, 0.2],
        [0.02, 0.04],
      ]),
      c('#68121c', [
        [0, 1],
        [0.44, 0.59],
        [0.15, 0.761],
        [0.59, 0.38],
        [0.09, 0.65],
        [0, 0.73],
      ]),
      c('#741920', [
        [0.15, 0.99],
        [0.43, 0.79],
        [0.6, 0.77],
        [0.37, 0.84],
      ]),
      t.restore());
  }

  function ne(t, e, d = 1) {
    let a = document.createElement('canvas');
    ((a.width = Math.ceil(t * d)), (a.height = Math.ceil(e * d)));
    let s = a.getContext('2d');
    return (s.scale(d, d), s);
  }

  function p(t, e, d, a = !0) {
    (t.beginPath(), t.moveTo(d[0], d[1]));
    for (let s = 2; s < d.length; s += 2) t.lineTo(d[s], d[s + 1]);
    a ? ((t.fillStyle = e), t.fill()) : ((t.strokeStyle = e), t.stroke());
  }

  function D(t, e, d, a, s, i, n = 0) {
    ((t.fillStyle = e),
      t.beginPath(),
      t.ellipse(d, a, Math.max(0, s), Math.max(0, i), n, 0, _),
      t.fill());
  }

  function pe(t, e, d, a) {
    let s = t.createLinearGradient(0, e, 0, d);
    return (a.forEach((i, n) => s.addColorStop(n / (a.length - 1), i)), s);
  }

  function me(t, e, d, a, s, i = 0.3) {
    let n = Q(s);
    ((t.fillStyle = pe(t, 0, d, a)), t.fillRect(0, 0, e, d), t.save());
    for (let o = 0; o < 25; o++) {
      let r = (n() * 1.2 - 0.1) * e,
        l = (n() * 0.64 - 0.04) * d,
        c = (0.08 + n() * 0.24) * e,
        h = c * (0.025 + 0.13 * n()),
        f = n() < 0.35 ? '#9c6951' : '#fff6d0';
      for (let L = 0; L < 22; L++) {
        let u = n() * 2 - 1,
          $ = r + u * c,
          U = l - h * (1 - u * u) * n() - 6 * u,
          m = (0.15 + n() * 0.8) * c;
        ((t.globalAlpha = i * (0.02 + 0.21 * n())),
          p(t, f, [
            $ - m,
            U + 6,
            $ - m * 0.45,
            U,
            $,
            U - n() * h * 0.7,
            $ + m,
            U - 4,
            $ + m * 0.1,
            U + n() * 5,
          ]));
      }
    }
    t.restore();
  }

  function be(t, e, d, a, s, i) {
    let n = t.createRadialGradient(e, d, 0, e, d, 2.25 * a);
    (n.addColorStop(0, i),
      n.addColorStop(1, i.slice(0, 7) + '00'),
      (t.fillStyle = n),
      t.fillRect(e - 2.25 * a, d - 2.25 * a, a * 4.5, a * 4.5),
      D(t, s, e, d, a, a));
  }

  function C(t, e, d, a, s, i, n) {
    let o = a * (i() - 0.5) * 0.17;
    p(t, s, [e - 0.024 * a, d, e + o, d - a, e + 0.03 * a, d]);
    for (let r = 0; r < 8; r++) {
      let l = r / 10,
        c = e + o * (1 - l),
        h = d - a + a * l,
        f = (0.07 + 0.23 * l) * a * (0.66 + i() * 0.45),
        L = f * (0.69 + 0.52 * i());
      (p(t, s, [
          c,
          h,
          c - f * 0.65,
          h + a * 0.14,
          c - f * 0.46,
          h + a * 0.13,
          c - f,
          h + a * 0.2,
          c - f * 0.45,
          h + a * 0.18,
          c - f * 0.64,
          h + a * 0.23,
          c,
          h + a * 0.19,
          c + L,
          h + a * 0.215,
          c + L * 0.75,
          h + a * 0.156,
          c + L * 0.88,
          h + a * 0.174,
        ]),
        n &&
        p(t, n, [
          c,
          h + 0.025 * a,
          c - f,
          h + 0.2 * a,
          c - f * 0.4,
          h + 0.14 * a,
          c - f * 0.5,
          h + 0.174 * a,
          c - f * 0.02,
          h + 0.136 * a,
        ]));
    }
  }

  function ce(t, e, d, a, s, i, n) {
    let o = e + a * (0.12 + n() * 0.3),
      r = e + a * (0.46 + n() * 0.35);
    (p(t, i[0], [
        e,
        d,
        o,
        d - s * 0.86,
        r,
        d - s,
        e + a * 0.93,
        d - s * 0.61,
        e + a,
        d,
        e + a * 0.52,
        d + s * 0.1,
      ]),
      p(t, i[1], [
        e,
        d,
        o,
        d - s * 0.87,
        r,
        d - s,
        e + a * 0.35,
        d - s * 0.4,
        e + a * 0.4,
        d - s * 0.42,
        e + a * 0.24,
        d - s * 0.15,
        e + a * 0.13,
        d - s * 0.19,
      ]),
      p(t, i[2], [
        o,
        d - s * 0.86,
        r,
        d - s,
        e + a * 0.93,
        d - s * 0.61,
        r - a * 0.07,
        d - s * 0.76,
        e + a * 0.27,
        d - s * 0.65,
      ]),
      p(t, i[2], [e + a * 0.39, d - s * 0.19, r, d - s * 0.72, e + a * 0.51, d - s * 0.38]));
  }

  function ee(t, e, d) {
    let a = Q(d),
      s = [t[0]],
      i = ([n, o], [r, l], c) => {
        if (r - n < 4) {
          s.push([r, l]);
          return;
        }
        let h = 0.4 + a() * 0.2,
          f = [Y(n, r, h), Y(o, l, h) + (a() - 0.5) * c];
        (i([n, o], f, c * 0.61), i(f, [r, l], c * 0.61));
      };
    for (let n = 1; n < t.length; n++) i(t[n - 1], t[n], e);
    return s;
  }

  function q(t, e) {
    let d = 0,
      a = t.length - 1;
    for (; a - d > 1;) {
      let r = (d + a) >> 1;
      t[r][0] <= e ? (d = r) : (a = r);
    }
    let [s, i] = t[d],
      [n, o] = t[a];
    return Y(i, o, P((e - s) / (n - s)));
  }

  function Le(t, e, d, a, s, i = 1) {
    let [n, o, r, l] = a,
    c = Q(s),
      h = e.at(-1)[0];
    (t.save(), t.beginPath(), t.moveTo(e[0][0], d));
    for (let [f, L] of e) t.lineTo(f, L);
    (t.lineTo(h, d), t.closePath(), (t.fillStyle = n), t.fill(), t.clip());
    for (let f = 0; f < e.length - 2; f += 3) {
      let [L, u] = e[f],
        $ = Math.min(e.length - 1, f + 3 + ((c() * 22) | 0)),
        U = (e[$][0] - L) * (0.68 + c() * 2) * i,
        m = e[$][1] > u ? 1 : -1,
        b = L + U * m,
        H = e.slice(f, $ + 1).flat(),
        S = [
          b + 6,
          u + U * 0.51,
          b + U * 0.25,
          u + U * 0.81,
          b,
          u + U,
          L + U * m * 0.48,
          u + U * 0.5,
          L + U * m * 0.32,
          u + U * 0.45,
        ];
      ((t.globalAlpha = 0.17 + c() * 0.58), p(t, m > 0 ? r : o, [...H, ...S]));
      let y = m > 0 && c() < 0.78 ? n : l;
      for (let O = 0; O < 5; O++) {
        let W = Y(L, e[$][0], c()),
          z = q(e, W) + c() * U * 0.33,
          A = U * (0.15 + c() * 0.49),
          ae = A * (m * 0.68 + (c() - 0.5) * 0.82);
        p(t, y, [
          W,
          z,
          W + 1.6 + c() * A * 0.18,
          z + A * 0.1,
          W + ae * 0.48,
          z + A * 0.54,
          W + ae * 0.6,
          z + A * 0.56,
          W + ae,
          z + A,
          W + ae * 0.22,
          z + A * 0.42,
          W + ae * 0.27,
          z + A * 0.39,
        ]);
      }
    }
    t.globalAlpha = 0.7;
    for (let f = 1; f < e.length; f += 2) {
      let [L, u] = e[f],
        [$, U] = e[f - 1];
      U > u && p(t, l, [$, U, L, u, L - 2, u + 2, L - 2 - c() * 8, u + c() * 9]);
    }
    t.restore();
  }

  function ue(t, e, d, a, s) {
    let i = s ? '#75645b' : '#ffe1aa',
      n = s ? '#323941' : '#ac7962',
      o = s ? '#4a363c' : '#a14228',
      r = s ? '#15202c' : '#343944';
    (t.save(), t.translate(e, d), t.scale(a, a));
    let l = 27;
    (p(t, n, [0, 0, 0, -l, 22, -l + 1, 22, 0]),
      p(t, i, [-20, -1, -20, -l, -10, -l - 14, 1, -l, 1, 0]),
      p(t, o, [-11, -l - 15, 12, -l - 14, 26, -l + 2, 2, -l + 2]),
      p(t, r, [
        -23,
        -l + 3,
        -11,
        -l - 16,
        3,
        -l + 2,
        25,
        -l + 2,
        22,
        -l + 4,
        1,
        -l + 3,
        -11,
        -l - 11,
        -20,
        -l + 3,
      ]),
      (t.fillStyle = r),
      t.fillRect(-14, -14, 7, 14),
      t.fillRect(-13, -l + 3, 5, 6),
      t.fillRect(5, -l + 6, 4, 7),
      t.fillRect(14, -l + 6, 4, 7),
      s && ((t.fillStyle = '#ffae4d'), t.fillRect(5, -l + 6, 3, 5), t.fillRect(-12, -l + 4, 3, 4)),
      t.restore());
  }

  function Rt(t, e, d) {
    let a = '#ffdfa3',
      s = '#be885a',
      i = '#493a38',
      n = '#e7b778';
    (t.save(),
      t.translate(e, d),
      D(t, s, 49, -12, 11, 15),
      p(t, i, [40, -20, 51, -29, 61, -20]),
      p(t, s, [0, 0, 0, -33, 48, -36, 49, -6]),
      p(t, a, [-33, 0, -33, -34, -16, -51, 2, -34, 2, 0]),
      p(t, i, [-36, -31, -16, -55, 35, -54, 52, -34, 1, -32, -16, -49]),
      p(t, '#9c4931', [-13, -52, 34, -53, 50, -35, 3, -35]),
      p(t, a, [-25, -46, -25, -66, -16, -75, -7, -66, -7, -46]),
      p(t, i, [-28, -65, -16, -78, -4, -65, -9, -65, -16, -73, -24, -65]),
      (t.fillStyle = i),
      t.fillRect(-17, -85, 2, 10),
      t.fillRect(-20, -82, 8, 1.7),
      t.fillRect(-21, -61, 10, 11),
      D(t, i, -16, -61, 5, 6),
      p(t, n, [-20, -52, -18, -60, -14, -60, -12, -52]),
      (t.fillStyle = s),
      t.fillRect(-27, -48, 22, 2),
      (t.fillStyle = i),
      t.fillRect(-21, -14, 10, 14),
      t.fillRect(20, -28, 3.5, 13),
      t.fillRect(53, -17, 2, 6),
      D(t, s, -16, -32, 5.8, 5.8),
      D(t, a, -16, -32, 3.9, 3.9),
      D(t, s, -16, -32, 2.5, 2.5),
      (t.fillStyle = n));
    for (let o = 0; o < 6; o++) t.fillRect(o % 2 === 0 ? -33 : -5, -8 - o * 4, 6, 1.6);
    t.restore();
  }

  function De(t, e, d, a, s) {
    let i = Q(424);
    (t.save(), t.translate(e, d), t.scale(a, a));
    let n = s ? '#1a2a33' : '#364541',
      o = s ? '#2a3b43' : '#757047';
    for (let r = 0; r < 16; r++) {
      let l = i() * 262 - 131;
      C(t, l, 0.28 * Math.abs(l), 28 + i() * 38, n, i, o);
    }
    s ? ue(t, 20, -17, 1.12, !0) : Rt(t, 23, -11);
    for (let r = 0; r < 8; r++) {
      let l = r * 29 - 93;
      ue(t, l, Math.abs(l) * 0.27 + 3, 0.57 + i() * 0.35, s);
    }
    for (let r = 0; r < 44; r++) {
      let l = i() * 255 - 122;
      D(t, n, l, Math.abs(l) * 0.22 + 10, 8 + i() * 17, 4 + i() * 13);
    }
    for (let r = 0; r < 6; r++) {
      let l = r * 39 - 134;
      ue(t, l, Math.abs(l) * 0.16 + 31, 0.66 + i() * 0.38, s);
    }
    for (let r = 0; r < 38; r++) {
      let l = i() * 288 - 133;
      D(t, n, l, Math.abs(l) * 0.14 + 29, 9 + i() * 17, 5 + i() * 12);
    }
    t.restore();
  }

  function Pe(t, e, d, a, s, i) {
    let n = Q(55);
    for (let o = 0; o < 7; o++) {
      let r = o * 0.14,
        l = s * (1.5 + n() * 0.85) + o * 3.1,
        c = Math.sin(l) * 0.48 - 0.22;
      (t.save(),
        t.translate(e - r * a * 145, d + a * (r * 40 + n() * 18 + 3 * Math.sin(l * 0.61))),
        t.scale(a * (1 - r * 0.42), a * (1 - r * 0.42)),
        (t.fillStyle = i),
        t.beginPath(),
        t.moveTo(-12, 6 * c),
        t.quadraticCurveTo(-4, 8 * c - 3, 0, 0),
        t.quadraticCurveTo(4, 8 * c - 4, 13, 8 * c - 1),
        t.quadraticCurveTo(5, 7 * c - 1, 0, 3),
        t.quadraticCurveTo(-5, 7 * c, -12, 6 * c),
        t.fill(),
        t.restore());
    }
  }
  var ad = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 820 920" fill="#12212a" aria-hidden="true">
  <!-- The profile is built in separate ink, midtone and cut-light plates. -->
  <defs>
    <pattern id="etch" width="5.5" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
      <path fill="#141e25" d="M0 0H1.4L.8 6H0Z"/>
    </pattern>
    <pattern id="cross-etch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(55)">
      <path fill="#111d24" d="M0 0H2L1 9H0ZM9 5V6L0 7V5Z"/>
    </pattern>
    <pattern id="gold-stitch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <path fill="#ffda87" d="M0 0H3V8H0Z"/>
    </pattern>
    <linearGradient id="vest" x1="0" x2="0.8" y2="1">
      <stop stop-color="#fa5a26"/><stop offset=".37" stop-color="#bc271c"/><stop offset="1" stop-color="#541c22"/>
    </linearGradient>
    <linearGradient id="linen" x1=".2" x2=".72" y2=".84">
      <stop stop-color="#fff0bb"/><stop offset=".56" stop-color="#e9b679"/><stop offset="1" stop-color="#9c6950"/>
    </linearGradient>
    <linearGradient id="face" x1="0" x2=".95" y2=".4">
      <stop stop-color="#ffd180"/><stop offset=".5" stop-color="#e99150"/><stop offset="1" stop-color="#9d4833"/>
    </linearGradient>
    <linearGradient id="sash" x1=".3" x2=".52" y2="1">
      <stop stop-color="#422127"/><stop offset=".55" stop-color="#b64321"/><stop offset="1" stop-color="#391e22"/>
    </linearGradient>
    <g id="lace" fill="none" stroke="#e69d45" stroke-width="3.3">
      <path d="M0 1Q26 4 43 1C69-6 54-16 49-9C43 1 67 9 74 1C79-7 70-9 66-3C56 12 85 13 86 1C86-14 66-5 68 1C70 5 80 8 91 1M0 7Q27 10 43 6C57 3 57 15 52 15C42 15 50 4 63 7"/>
      <path stroke="#ffdb80" stroke-width="1.7" d="M0 4L43 4M75 1H94"/>
      <circle cx="95" cy="1" r="4" fill="#ffce71"/>
    </g>
    <g id="buckle">
      <path d="M-16-3L-11-9H8L15 0L7 10H-12Z" fill="#422527" stroke="#be7640" stroke-width="2"/>
      <circle r="7" fill="#efae56"/><circle r="4" fill="#70412d"/><circle cx="-2" cy="-3" r="2.7" fill="#ffe8ad"/>
    </g>
  </defs>

  <!-- Thick struka folded over the far shoulder -->
  <path d="M227 388Q186 380 142 420L103 466L67 561L63 671L16 771L-9 921H404L426 379Z"/>
  <path fill="#6e2c29" d="M147 422L100 489L65 629L136 516L198 396Z"/>
  <path fill="#b45029" d="M175 405Q122 422 82 536L112 480L109 504Z"/>
  <path fill="#f9b85d" d="M144 417Q110 439 78 532L95 496L80 554L111 469Z"/>

  <!-- Far arm and linen sleeve -->
  <path d="M217 394Q169 393 111 503L82 591L65 611L69 634L49 664L50 685L36 695L31 731L17 751L23 778L-.5 837L14 921H222L257 413Z"/>
  <path fill="url(#linen)" d="M208 405L174 414Q101 478 89 591L72 614L77 628L61 657L57 692L43 699L37 731L26 751L30 773L101 791L190 713Z"/>
  <path fill="#ffedb1" d="M174 420L141 452L99 569L92 566Q115 465 174 420M94 586L76 617L114 581L89 622L135 574L87 658L60 681L66 653L79 634L76 620ZM88 665L47 713L45 730L66 711L32 759L82 727L60 740L104 684Z"/>
  <path fill="#704738" d="M156 451L113 559L125 509L98 573L97 555L90 590L121 561L99 609L127 579L76 669L93 647L65 704L97 670L53 753L105 712L112 723L78 768L170 741L203 434Z"/>
  <path d="M145 468L130 555L106 606L136 579L83 685L87 691L63 725L120 669L73 762L117 743L91 799L173 821L217 405Z"/>
  <path fill="url(#etch)" d="M148 443L111 533L96 590L120 581L64 673L109 640L52 720L23 767L72 774L154 709L184 487Z"/>
  <path fill="none" stroke="#462e29" stroke-width="2" d="M163 427Q134 452 111 527M89 598L125 545M97 615L66 655M40 709L102 633M29 753L67 723M56 762L115 681"/>
  <path fill="#b36339" d="M30 779L89 808L49 920H-2L8 851Z"/>
  <path fill="#feae5d" d="M31 787L43 795L25 827L11 894L7 871Z"/>

  <!-- Neck and the head's cast shadow -->
  <path d="M341 291L350 356L304 387L331 525L545 460L523 335L492 238Z"/>
  <path fill="#8c392b" d="M348 327L355 367L328 401L348 472L409 460L513 367L476 256Z"/>
  <path fill="#e38145" d="M359 348L358 383L338 404L360 448L388 445L422 391L389 419L369 409L367 387L453 313Z"/>
  <path d="M341 312L354 379L367 403L368 375L406 354L391 372L448 335L415 382L480 322L493 355L486 263Z"/>
  <path fill="url(#etch)" d="M385 363L443 318L477 310L489 371L429 413L386 429Z"/>

  <!-- Red d\u017Eamadan. The opening and hem follow the turned rib cage. -->
  <path d="M343 357L324 335L287 344L253 365L191 400L156 448L128 515L116 586L119 694L99 766L75 920H743L701 670L687 493L640 419L569 377L531 335L507 322L474 368L363 467Z"/>
  <path fill="url(#vest)" d="M320 342L281 356L202 406L168 449L138 530L128 611L128 694L104 775L448 774L629 764L658 494L617 418L552 385L512 334L472 383L354 475Z"/>
  <path fill="#6e2325" d="M292 353L214 421L170 531L138 672L163 599L137 754L115 701L104 774L324 741L358 515L315 344ZM526 400Q421 468 382 604L531 461L408 597L555 511L415 672L574 610L353 758L639 737L634 442Z"/>
  <path fill="#ed4821" d="M270 374L219 416L179 508L195 440L164 492L143 557L167 441L211 397ZM304 377L272 413L225 530L255 406L222 466L234 419ZM378 490L485 392L451 432L523 389L495 420L528 411L399 506Z"/>
  <path d="M308 354L260 466L210 676L197 648L169 788L323 741L378 464L332 419ZM151 509L129 596L135 697L157 573L158 660L175 527L167 543L181 460ZM533 710L488 674L522 660L534 611L578 495L610 431L664 477L677 737L368 773Z"/>
  <path fill="url(#cross-etch)" opacity=".68" d="M183 460L139 569L150 722L189 737L244 418ZM554 456L481 551L438 686L293 738L607 708L613 472Z"/>
  <path fill="none" stroke="#e49941" stroke-width="5" d="M200 412C155 485 137 586 127 720M212 405Q151 501 138 665M284 362Q205 446 183 673L162 754"/>
  <path fill="none" stroke="#ffd477" stroke-width="2" stroke-dasharray="3 5" d="M207 411Q148 504 135 684M291 362Q215 446 189 673L167 754"/>
  <path fill="#ffc462" d="M185 414L168 443L134 542L139 505L167 432L207 391L272 359L214 400Z"/>

  <!-- Cream standing collar and soft shirt folds -->
  <path d="M323 344L345 355L371 428L461 373L485 326L506 295L543 341L442 499L291 699L282 507Z"/>
  <path fill="url(#linen)" d="M326 349L343 360L366 435L396 420L470 365L505 304L529 350L421 482L300 666L294 521Z"/>
  <path fill="#fff2c4" d="M325 354L340 364L357 420L333 398L303 477L312 415ZM364 447L396 425L427 412L375 471L355 482L345 518L329 511ZM484 346L504 314L514 341L418 439L468 384L404 422Z"/>
  <path fill="#935539" d="M336 408L354 430L321 440L315 478L345 451L318 509L367 441L363 435L338 384ZM365 474L453 399L410 419L459 372L388 426L364 436L380 437ZM323 529L359 489L316 593L346 548L309 632Z"/>
  <path d="M336 415L348 428L333 433L313 484ZM356 422L364 437L392 420L366 448L345 472L355 439L331 459ZM352 494L368 467L324 590L306 609L342 523L312 557Z"/>
  <path fill="none" stroke="#5f3329" stroke-width="3" d="M339 360L319 376L305 429M321 452L303 530M403 428L486 363L504 327M364 493L302 631"/>
  <path fill="url(#etch)" d="M338 381L353 434L314 529L307 470ZM427 409L368 451L313 617L337 601L503 344Z"/>

  <!-- Interlacing soutache on the two lapels -->
  <path d="M318 347L289 352Q244 417 212 707L249 766L277 710L296 513L343 380Z"/>
  <path fill="#ad2c1a" d="M315 349Q268 394 249 570L232 681L250 713L269 689L292 506L337 376Z"/>
  <g fill="none" stroke="#ecaa52">
    <path stroke-width="6" d="M318 350Q270 379 245 567L232 688M331 373Q296 426 286 509L261 709"/>
    <path stroke-width="2" d="M309 349Q264 384 240 567L222 681M319 370Q288 399 276 513L251 686"/>
    <path stroke-width="6" stroke-dasharray="2 6" d="M320 369Q279 390 260 564L246 683"/>
  </g>
  <g transform="matrix(-.69 -.2 -.13 .95 268 462)">
    <use xlink:href="#lace"/><use xlink:href="#lace" y="37"/><use xlink:href="#lace" y="74"/><use xlink:href="#lace" y="111"/><use xlink:href="#lace" y="148"/><use xlink:href="#lace" y="185"/><use xlink:href="#lace" y="222"/>
  </g>
  <path d="M511 315Q497 368 414 428C327 491 328 578 244 724L294 761Q347 583 438 488L565 368Z"/>
  <path fill="#b8311c" d="M516 330Q493 388 418 436C340 489 323 593 258 721L288 754Q345 592 430 486L555 368Z"/>
  <g fill="none" stroke="#e7a04b">
    <path stroke-width="6" d="M515 323Q494 384 418 432C340 488 327 581 257 721M550 364L430 484Q341 590 287 754"/>
    <path stroke-width="2.5" d="M520 329Q500 384 423 438C344 493 332 586 264 724M541 359L420 480Q332 592 280 746"/>
    <path stroke-width="9" stroke-dasharray="3 5" d="M529 345Q513 395 430 443C351 504 336 589 270 739"/>
    <path stroke="#ffdb7b" stroke-width="1.5" d="M525 338Q509 388 424 443C349 498 336 587 267 732M534 350Q515 399 434 446C350 509 334 600 275 735"/>
  </g>
  <g transform="rotate(-11 445 519)">
    <use xlink:href="#lace" x="443" y="459"/><use xlink:href="#lace" transform="translate(405 490) scale(1.33 1)"/>
    <use xlink:href="#lace" transform="translate(368 523) scale(1.56 1)"/><use xlink:href="#lace" transform="translate(339 556) scale(1.75 1)"/>
    <use xlink:href="#lace" transform="translate(311 589) scale(1.87 1)"/><use xlink:href="#lace" transform="translate(286 622) scale(2.05 1)"/>
    <use xlink:href="#lace" transform="translate(271 655) scale(2.11 1)"/><use xlink:href="#lace" transform="translate(248 688) scale(2.19 1)"/>
    <use xlink:href="#lace" transform="translate(229 721) scale(2.38 1)"/>
  </g>
  <g transform="rotate(22 370 512)">
    <use xlink:href="#buckle" x="414" y="418"/><use xlink:href="#buckle" x="399" y="449"/><use xlink:href="#buckle" x="387" y="480"/><use xlink:href="#buckle" x="381" y="511"/><use xlink:href="#buckle" x="377" y="542"/><use xlink:href="#buckle" x="373" y="573"/><use xlink:href="#buckle" x="370" y="604"/><use xlink:href="#buckle" x="366" y="635"/><use xlink:href="#buckle" x="361" y="666"/>
  </g>

  <!-- Broad woven sash and embossed leather belt -->
  <path d="M114 671L242 695L409 677L572 606L617 860L512 920H72L72 859L87 765L85 733L101 722Z"/>
  <path fill="url(#sash)" d="M118 684Q283 725 567 620L587 768L347 853L165 829L90 817L104 760L97 739L115 718Z"/>
  <path fill="#e06a27" d="M123 692Q277 733 519 647Q327 735 132 714L211 731L105 724ZM131 743Q289 759 499 694Q364 754 188 756Z"/>
  <path fill="#471f24" d="M103 729L231 744L324 727L294 740L555 668L559 686L364 738L460 730L176 799L109 773Z"/>
  <path d="M90 751Q278 822 569 682L577 789L367 886L84 866Z"/>
  <path fill="#79402a" d="M100 767Q289 827 567 698L559 789Q348 881 89 837Z"/>
  <path fill="#ac592c" d="M100 772Q288 834 563 705L560 736Q354 827 228 813L254 817L97 795Z"/>
  <path fill="none" stroke="#e09047" stroke-width="3" d="M97 773Q289 834 564 706M88 829Q327 875 560 776"/>
  <path fill="none" stroke="#ffd486" stroke-width="2" stroke-dasharray="6 5" d="M95 780Q289 841 562 713M88 819Q327 867 557 770"/>
  <path fill="url(#cross-etch)" d="M108 798Q331 862 551 731L560 778Q345 879 91 828Z"/>
  <g transform="translate(238 817) rotate(-3)">
    <path stroke="#172027" stroke-width="8" fill="#d58b47" d="M-68-9L-50-38L-12-34L0-44L15-34L54-34L73-3L56 29L20 30L1 43L-14 30L-52 31Z"/>
    <path stroke="#ffcd78" stroke-width="4" fill="#692e23" d="M-55-5L-44-25L-11-24L1-34L16-23L48-23L62-3L48 19L15 20L0 31L-14 19L-44 20Z"/>
    <circle r="21" fill="#e59144"/><circle r="16" fill="#482025"/>
    <path fill="#ffcf76" d="M-8-13H8L4-4L13-8V8L4 4L8 13H-8L-4 4L-13 8V-8L-4-4Z"/>
    <use xlink:href="#buckle" x="-37" y="-2"/><use xlink:href="#buckle" x="38" y="-2"/>
  </g>
  <path fill="#8e271e" d="M91 847L129 885L260 918L188 921L75 890ZM293 851L560 792L405 868L348 920L329 883L239 857Z"/>
  <path fill="#b15c2f" d="M302 851L526 807L405 844L355 897L333 861Z"/>

  <!-- Near shoulder, lit ridges of folds and rolled cuff -->
  <path d="M530 366L611 386L653 404Q706 429 728 496L750 563L746 586L756 613L771 631L775 677L796 717L788 745L806 779L791 799L811 864L800 920H467L497 824L478 800L487 752L468 719L503 656L511 607L524 503L523 453Z"/>
  <path fill="url(#linen)" d="M568 388L623 402L671 426L700 454L722 511L741 564L738 590L750 621L763 634L769 675L782 717L777 742L797 782L764 807L663 843L515 818L491 786L498 755L480 716L507 661L530 570L527 469Z"/>
  <path fill="#fff0bc" d="M576 398Q663 401 700 471L669 451L635 446L591 490L624 437L595 450L547 542L564 464ZM597 503L662 454L632 490L675 463L602 565L623 514L564 598ZM608 571L624 546L604 625L646 578L598 666L582 681L606 594L592 617L543 650ZM677 478L709 490L718 546L697 519L691 594L676 511L648 577ZM532 653L512 701L568 661L533 714L621 662L519 753L492 713ZM502 774L575 739L562 756L680 730L580 780L518 806Z"/>
  <path fill="#89563e" d="M599 405L569 479L556 562L590 505L554 635L569 620L528 693L524 668L483 720L516 643L518 509ZM652 442L585 534L596 496ZM683 461L640 529L616 578L625 544L595 628L647 549L636 604L683 486L690 550L689 482ZM715 493L720 570L704 518L706 605L695 577L677 644L692 626L658 685L733 625L702 692L768 635L741 615L737 557ZM531 749L629 650L601 699L664 670L602 726L667 701L574 751L585 732L546 762ZM497 751L515 766L502 781L546 812L534 792L667 750L635 774L777 696L764 749L716 804L572 829L508 821L488 800Z"/>
  <path d="M617 411Q566 490 570 549L552 561L571 501L561 524L551 581L531 623L544 608L527 661L499 710L489 710L513 648L518 580L531 483ZM623 465L581 545L588 509ZM702 466L658 462L714 483L731 560L707 515L738 615L746 635L685 706L752 656L748 671L770 640L746 596L745 560ZM660 508L628 579L652 554L629 627L678 523L652 552ZM620 653L585 690L654 623L586 715L557 727ZM675 695L567 756L648 728L629 742L738 687L688 706L725 671ZM486 777L521 811L630 778L582 802L709 779L770 710L775 747L792 753L712 838L524 843L488 814Z"/>
  <path fill="url(#etch)" d="M597 411L554 510L570 510L542 607L563 590L490 731L538 544ZM678 455L621 560L653 536L616 613L673 539L686 590L710 556L699 645L749 608L729 534L698 484ZM486 716L572 666L529 727L604 693L487 775ZM598 777L714 692L665 740L770 671L750 733L667 791L594 819Z"/>
  <path fill="url(#cross-etch)" d="M531 490L615 402L552 516L498 711L485 723L545 739L509 757L536 816L493 812L487 771L468 727L505 643ZM681 614L754 582L774 673L657 763L736 680L691 689L756 633Z"/>
  <path fill="none" stroke="#522f28" stroke-width="2" d="M686 446L637 425L616 429M695 455L647 439L592 480M599 622L653 499M649 525L603 604M582 579L618 502M717 530L727 602M694 570L673 648M677 577L623 669M585 664L518 723M567 646L503 713M493 762L540 787L615 755M605 765L664 744M744 720L696 766"/>
  <path d="M545 819L633 807L773 757L798 791L810 865L804 920H469L493 870Z"/>
  <path fill="#a45332" d="M563 834L760 788L782 823L789 920H497L514 864Z"/>
  <path fill="#e88a47" d="M588 834L751 801L694 836L596 859L527 903L546 860Z"/>
  <path fill="#622f2b" d="M730 822L607 921L768 919L787 883L769 832L759 869L709 885Z"/>
  <path fill="url(#etch)" d="M506 872L712 813L663 840L771 788L801 884L671 920L546 915L662 842L547 890L500 920Z"/>
  <path fill="#e1a76a" d="M497 790L535 810L686 781L755 750L781 737L802 776L786 788L711 794L631 829L512 839L488 814Z"/>
  <path fill="#fff0b7" d="M500 806L547 823L602 809L593 819L703 784L691 778L780 750L762 767L715 778L750 774L637 812L581 830L510 826Z"/>
  <path fill="none" stroke="#4d302b" stroke-width="3" d="M509 815L547 818L681 785M577 831L656 809L779 777M668 795L768 753"/>

  <!-- Embroidered shoulder seam -->
  <path d="M494 344L528 325L603 371L655 405L605 415L577 450L548 561L522 641L478 709L448 676L497 565L510 464L572 395Z"/>
  <path fill="url(#vest)" d="M522 333L563 359L613 386L636 404L599 411Q568 432 544 547L519 630L476 699L444 670L490 548L508 453L560 394Z"/>
  <path fill="#e34321" d="M553 364L612 389L576 391L534 444L517 542L516 471L489 572L509 460L558 394Z"/>
  <path fill="none" stroke="#eda94f" stroke-width="4" d="M535 342L600 393Q554 412 534 531L509 624L471 685M627 404Q571 402 549 493L538 549L516 624L476 692M570 381Q521 428 508 526L485 610L453 667"/>
  <path fill="none" stroke="#ffcf70" stroke-width="9" stroke-dasharray="3 6" d="M584 387Q544 399 522 525L496 618L463 678"/>
  <path fill="none" stroke="#ffde83" stroke-width="2" d="M589 391Q545 410 527 527L502 622L467 682M559 373L622 400Q568 400 545 498L524 588"/>
  <path fill="#161e25" d="M505 338L562 369L592 385L557 383L514 411L498 391Z"/>


  <!-- Hair, windblown to the lee of the neck -->
  <path d="M303 111L327 75L506 95L556 153L566 210Q578 236 611 226Q600 241 566 241Q581 256 596 246Q587 269 558 259Q583 296 615 268Q595 308 550 281Q560 306 598 304Q578 319 554 313Q562 332 607 328Q577 353 532 322Q536 347 558 350L532 350Q546 368 563 369Q533 378 501 351L508 371L475 336L458 354L456 306L411 270L369 169L310 169L292 160L264 175L282 150Q247 165 245 187Q236 159 274 141Q241 155 213 142Q249 151 280 119Q249 132 234 117Q254 126 284 103Z"/>
  <path fill="#30404a" d="M506 146L549 184L543 168Q583 230 550 224L579 234Q541 239 522 202L538 221L521 193L520 229L528 277L508 244L511 286L492 247ZM537 235Q553 266 582 258Q565 269 547 260Q545 287 578 294Q554 295 536 276Q531 298 567 317Q542 316 526 299Q524 322 552 341Q518 337 509 305L508 334L480 304L500 311L500 253L514 279L521 232ZM260 146L297 122L320 133L289 140L306 136L282 150L285 142Z"/>
  <g fill="none" stroke="#0d1b24" stroke-linecap="round">
    <path stroke-width="3" d="M296 111C258 116 260 161 206 124M306 109C278 126 205 103 246 163M322 139C266 143 262 182 241 178M529 166Q571 197 582 167Q587 186 573 187M536 207C550 218 613 204 596 250M538 269Q567 333 620 277M545 287C561 308 620 302 605 336M527 329C548 355 563 345 581 367"/>
    <path stroke-width="1.7" d="M278 122Q261 102 234 107M278 147C251 132 214 202 220 160M549 209Q575 196 585 206M549 239Q581 286 615 247M572 321Q624 319 634 293M522 332Q546 392 587 344"/>
  </g>
  <path fill="none" stroke="#98603c" stroke-width="2.3" d="M535 179Q574 224 600 219M537 209L549 231L542 227L560 243M532 256Q552 297 582 292M544 282Q560 314 591 309M509 291Q515 321 534 328M528 312Q543 337 567 339M572 332L590 333M292 121L249 145M307 141L275 159"/>
  <path fill="none" stroke="#f0ab56" stroke-width="2" d="M306 113Q265 119 241 131M295 118Q241 165 221 140M296 141Q280 135 258 166M300 150L272 170M486 308L507 342"/>

  <!-- Face contours and planes -->
  <path d="M305 117L407 106L482 157L494 224L461 280Q455 304 401 339L368 353L332 361L312 353L302 336L306 316L300 305L288 299L287 283L281 269L260 264L255 253L281 222L291 206L286 192L294 160Z"/>
  <path fill="url(#face)" d="M310 120L419 132L477 186L483 225L452 287L421 317L365 345L335 355L314 346L307 335L310 313L300 301L292 297L296 279L291 264L264 258L261 253L287 220L297 204L292 191L301 161Z"/>
  <path fill="#803d2e" d="M307 129L429 145L448 216L475 202L452 280L408 326L360 346L328 351L316 343L341 344L373 332L398 314L374 319L405 282L393 288L412 250L435 222L422 186L394 177L367 180L353 167L336 168L313 162L296 175Z"/>
  <path fill="#e08044" d="M335 169L388 174L412 182L423 221L406 239L377 262L375 276L338 254L358 235L333 238L348 219L381 209L354 195L316 199L303 180Z"/>
  <path fill="#ffce7a" d="M308 151L361 162L326 167L319 177L305 175L311 182L294 190L303 164ZM303 201L311 209L303 217L280 251L261 254L285 223ZM289 252L308 244L320 251L297 257ZM344 224L372 219L400 204L373 232L352 234L364 228L330 237ZM355 239L382 234L366 250L347 248ZM304 285L328 284L343 290L325 295L294 295ZM316 313L342 312L360 328L336 338L314 337L310 327Z"/>
  <path fill="#ffe9ad" d="M303 156L311 154L300 178L294 182ZM293 210L304 209L264 254L279 256L263 257L260 254ZM314 244L324 249L310 248ZM350 224L377 218L360 225ZM294 294L320 296L299 300ZM313 315L328 318L310 332Z"/>
  <path fill="#aa512d" d="M293 170L327 176L311 175L328 185L317 195L299 199L292 193ZM301 212L328 201L358 208L348 215L325 225L315 221L308 216L311 238L326 240L314 241L304 248L296 253L283 250L298 230L300 233ZM332 242L354 244L371 261L350 252L380 290L375 304L338 264L313 259ZM367 280L371 311L352 335L357 319L333 304L339 296L349 304L333 281Z"/>
  <path d="M306 116L421 126L462 162L456 198L446 228L449 244L435 261L429 241L433 218L413 200L409 180L380 162L335 155L353 159L305 148L294 166Z"/>
  <path d="M413 161L412 199L446 234L454 270L448 275L456 277Q445 308 411 322L433 303L406 315L422 301L396 315L370 339L356 343L334 350L356 350L410 332L450 306L473 269L476 183Z"/>
  <path d="M397 158L404 184L389 174L410 207L415 191L423 214L430 215L417 176L452 226L444 185L426 162Z"/>
  <path fill="#35414a" d="M431 164L462 191L446 187L451 215L425 178L432 208L413 175L414 163Z"/>
  <path fill="url(#etch)" d="M343 156L393 155L411 183L379 167L353 170ZM368 218L412 195L427 225L399 249L378 264L387 290L369 276L373 257L402 221ZM407 241L444 225L441 278L393 319L356 337L380 304L395 275ZM282 225L303 213L302 231L277 247ZM297 262L330 240L348 263L327 278L295 275Z"/>
  <path fill="url(#cross-etch)" opacity=".72" d="M420 212L448 247L426 298L365 347L324 351L313 335L364 328L370 307L401 291L401 277Z"/>
  <!-- Ear -->
  <path d="M447 211Q463 176 490 194Q507 204 498 226L484 257Q481 276 459 275L445 264L443 251Z"/>
  <path fill="#cb6f3d" d="M450 215Q465 189 486 198Q500 204 493 224L479 254L477 265L463 271L450 262L452 247Z"/>
  <path fill="#733426" d="M451 229Q459 203 480 204Q489 207 484 220L474 238L472 253L458 261L454 250L462 238L456 232Z"/>
  <path fill="#ffbf66" d="M450 220Q460 195 482 198L491 205L474 201L460 209ZM457 225L478 211L465 232L472 231L460 241L466 227L454 234ZM463 267L480 248L476 263Z"/>
  <path d="M457 218Q466 201 482 205L487 211L482 222L483 210L471 211ZM454 237L465 226L459 241L469 237L460 251L453 251Z"/>

  <!-- Far brow, nose, expression and the nearer eye -->
  <path d="M285 191L293 182L310 189L302 202L291 208L288 198L278 196Z"/>
  <path fill="#fff0c0" d="M287 199L298 198L292 204Z"/>
  <path d="M278 193L290 195L293 206L285 203Z"/>
  <path d="M286 221L294 203L296 210L273 241ZM262 258L290 258L307 250L317 252L302 261L315 259L302 266L282 265L262 262ZM308 245L315 240L324 245L325 252L318 259L320 249Z"/>
  <path fill="#6c3026" d="M315 186L371 177L398 184L371 191L356 209L326 220L313 214L310 201Z"/>
  <path d="M309 190L319 194L348 176L340 183L366 173L397 177L381 179L403 184L377 184L389 188L365 188L343 196L316 203L307 196L325 186Z"/>
  <path fill="#ffdda0" d="M318 207L341 197L360 198L346 207L323 211Z"/>
  <path d="M315 209L326 198L346 193L369 195L350 199L334 201L321 208L342 207L363 199L350 208L331 212L324 211L314 215Z"/>
  <path d="M325 203L331 198L341 198Q347 211 330 210Z"/>
  <circle cx="333" cy="202" r="2.3" fill="#fff3cd"/>
  <path d="M324 217L348 211L368 201L351 214ZM352 216L375 204L388 206L373 207ZM365 200L390 195L376 200ZM309 177L304 164L323 185ZM321 179L334 170L323 184ZM372 173L356 166L391 176ZM312 153L352 164L328 162ZM370 325L386 294L391 291L386 306Z"/>
  <g fill="none" stroke="#743426" stroke-width="2" stroke-linecap="round">
    <path d="M307 164L333 168L360 164L393 175M333 174L354 170L368 172M322 218L316 228L316 234M361 218L385 218M366 212L383 211M375 208L401 202M376 221L398 217M330 243L347 235L373 233M336 245L352 251L371 272M330 247L338 252M385 275L403 257M400 272L420 237M395 257L414 231M392 248L407 230M425 267L433 248M336 331L346 324"/>
  </g>
  <!-- Upper lip, strong moustache and short stubble -->
  <path d="M289 281L306 284L352 279L333 291L306 292L291 296L305 285ZM298 300L324 299L343 294L333 308L316 310L307 306Z"/>
  <path fill="#a3492f" d="M294 292L313 288L341 287L329 295L311 294Z"/>
  <path fill="#552e28" d="M306 317L316 306L334 309L353 294L336 315L314 314Z"/>
  <path d="M301 262C277 255 261 289 245 281Q232 275 240 265Q225 278 241 289Q260 305 298 280L288 289L313 281C341 278 345 307 379 300Q398 295 404 272Q387 296 361 272Q332 247 301 262Z"/>
  <path d="M246 287L264 295L289 287L281 291L300 281L296 291L313 281L330 288L326 281L350 296L350 292L368 302L365 299L394 297L386 294L370 294L311 266L266 285Z"/>
  <path fill="#38404a" d="M264 286L289 266L303 265L287 270L277 282L282 273ZM314 265Q337 252 367 285L348 274L369 292L337 275L344 282Z"/>
  <path fill="none" stroke="#aa643d" stroke-width="1.8" d="M254 286Q263 288 278 271L292 264M300 267L280 284M313 263Q330 250 363 276M323 265L357 283M354 288Q372 302 393 286"/>
  <path fill="none" stroke="#141f27" stroke-width="2.5" d="M351 283Q390 315 405 280M268 281Q241 295 238 276M310 336L317 346M316 333L322 345M323 337L326 344M330 336L333 344M337 335L339 340M346 332L347 339M354 325L355 333M360 322L361 332M365 317L366 326M386 313L380 325M394 310L390 316M406 296L400 309M410 294L408 301M420 275L413 292M424 265L420 284M426 285L423 292"/>
  <path fill="#ffda85" d="M282 263L259 259L263 264L277 266ZM308 313L305 335L315 349L336 357L359 350L333 352L318 344L311 332Z"/>


  <!-- Kapa, a low, flat red crown with a black band -->
  <path d="M286 133L292 78Q300 49 384 48Q479 43 550 88L564 104L555 183L548 190Q471 149 379 142L319 141L288 143Z"/>
  <path fill="#b62319" d="M298 98L298 78Q308 52 392 54Q480 51 546 93L556 106L549 128L343 103Z"/>
  <path fill="#ee4c1f" d="M307 88L303 77Q322 54 401 57L460 63L410 66L448 72L353 71L386 76L319 84Z"/>
  <path fill="#721e20" d="M353 83L429 76L494 86L463 75L525 91L552 105L551 123L428 95L306 95Z"/>
  <path fill="url(#etch)" d="M421 58Q520 65 560 105L551 121L495 101L461 87L493 87Z"/>
  <path fill="#f5a449" d="M304 80Q315 60 385 57L437 62L378 61L326 70ZM311 85L345 80L360 81Z"/>
  <path d="M289 85Q416 66 559 121L556 184Q405 131 285 141Z"/>
  <path fill="#2e3c44" d="M296 91L360 84Q449 83 553 125L550 152Q512 125 476 126L524 142L428 117L375 108L388 112L345 107L300 112L330 103L303 105Z"/>
  <path fill="#1c2a33" d="M324 92Q405 80 535 121L502 118L464 112L504 125L419 111L431 108L395 104L408 101L360 97L380 91Z"/>
  <path fill="url(#cross-etch)" d="M319 91Q453 88 553 128L546 178L435 142L342 126L311 134Z"/>
  <path fill="#e49a49" d="M297 80L330 83L303 93L293 134L287 138Z"/>
  <path fill="#ffcf77" d="M300 74L294 84L289 134L295 124L307 81L341 71Z"/>
  <path fill="none" stroke="#a35b32" stroke-width="2" d="M296 95Q393 73 532 121M294 134Q391 122 491 154M540 127L538 164M544 131L544 143"/>
  <path fill="none" stroke="#e9ab5a" stroke-width="2" stroke-dasharray="3 5" d="M299 90Q395 72 551 120M295 137Q391 124 545 179"/>
  <path d="M298 130Q373 114 534 163L544 177Q380 130 296 145L267 158Z"/>
  <path fill="#dc8a43" d="M292 135L310 131L343 131L300 139L266 156Z"/>
  <path fill="none" stroke="#d08244" stroke-width="2.3" d="M310 140Q265 138 248 189M304 135Q258 148 238 137"/>
  <path fill="#ffde89" d="M156 446L189 404L239 381L199 406L162 446L118 504ZM651 406L688 430L706 454L678 430ZM117 690L117 709L104 726L110 710ZM489 714L488 729L499 747L493 751L482 723Z"/>
</svg>
`;
  var id = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 0 160 120" xmlns:xlink="http://www.w3.org/1999/xlink" fill="#18272c" aria-hidden="true">
  <defs>
    <g id="eagle-half">
      <path d="M-1 52Q-1 41 10 35L16 32L11 30L6 31L10 26L4 27L15 21L25 24Q32 20 34 30L27 28L24 27L20 29L25 32L36 34L29 36L19 34L21 37L13 38L21 41L12 42L16 48L25 43L30 35L38 30L35 25L44 28Q58 27 73 12L72 19Q70 25 50 35L64 30L78 22L75 30Q69 36 54 40L66 39L80 33L77 40L55 48L77 45L73 52L53 55L73 57L69 63L49 61L66 67L60 72L42 65L55 76L48 79L33 68L38 77L29 72L21 78L12 74L0 94Z"/>
      <path d="M8 79L14 75L21 84L31 87L36 84L44 87L38 89L43 94L38 93L36 98L33 91L26 94L27 90L14 89Z"/>
      <path d="M7 75Q10 93 25 98L36 103L25 105L15 101L22 112L10 109L0 120L-2 77Z"/>
      <path d="M9 20L7 15L12 13L16 17L20 14L24 17L28 14L26 21L17 20Z"/>
      <path fill="#f7deaf" d="M17 24L22 25L19 27ZM34 42L45 36L35 45L32 52L38 49L32 57L27 55L22 60L24 54L30 50ZM44 44L40 51L52 44L42 54L47 56L39 57L35 61L34 56ZM17 55L22 52L16 63L19 70L14 68ZM8 92L17 101L10 98ZM5 100L8 106L4 110Z"/>
    </g>
  </defs>
  <use xlink:href="#eagle-half"/><use xlink:href="#eagle-half" transform="scale(-1 1)"/>
  <path d="M-5 16L-8 8L-4 11L0 7L4 11L8 8L5 16ZM-1 0H1V3H4V5H1V10H-1V5H-4V3H-1Z"/>
  <path fill="#f7deaf" d="M-11 51H11V67L0 76L-11 67Z"/>
  <path d="M-4 54H4L2 60L8 57V65L2 62L4 69H-4L-2 62L-8 65V57L-2 60Z"/>
</svg>
`;
  var sa = {
    sound: '<path d="M4 12h5l7-6v20l-7-6H4z" fill="currentColor"/><path d="M21 11q5 5 0 10M25 7q9 9 0 18"/>',
    music: '<path d="M11 24V8l15-4v16M11 12l15-4"/><g fill="currentColor"><ellipse cx="7.5" cy="24.2" rx="3.8" ry="3.1"/><ellipse cx="22.5" cy="20.2" rx="3.8" ry="3.1"/></g>',
    mute: '<path d="M4 12h5l7-6v20l-7-6H4z" fill="currentColor"/><path d="m22 12 7 8m0-8-7 8"/>',
    fullscreen: '<path d="M5 12V5h7m8 0h7v7m0 8v7h-7m-8 0H5v-7"/>',
    collapse: '<path d="M12 5v7H5m22 0h-7V5m0 22v-7h7M5 20h7v7"/>',
    map: '<path d="m3 8 9-4 9 4 8-4v20l-8 4-9-4-9 4ZM12 4v20m9-16v20"/><path stroke-dasharray="1 3" d="M6 20q9-10 11-5t8-2"/><path d="m23 10 3 3m0-3-3 3"/>',
    book: '<path d="M16 9Q11 5 3 6v19q8-1 13 2 5-3 13-2V6q-8-1-13 3v18Z"/><path d="M7 11q3-.2 5 1m-5 3q3-.2 5 1m-5 3q3-.2 5 1m8-8q2-1 5-1m-5 5q2-1 5-1m-5 5q2-1 5-1" stroke-width="1.4"/>',
    gamepad: '<path d="M9 7h14q4 0 5 7l2 9q0 5-4 4l-6-6h-8l-6 6q-4 1-4-4l2-9q1-7 5-7Z"/><path d="M7 14h6m-3-3v6"/><circle cx="21" cy="16" r="1.2" fill="currentColor"/><circle cx="24" cy="12" r="1.2" fill="currentColor"/>',
    play: '<path fill="currentColor" stroke-width="1" d="M7 4Q7 2 10 3l19 12q2 1 0 2L10 29q-3 2-3-1Z"/>',
    check: '<path d="m5 16 7 7L27 8" stroke-width="3.5"/>',
    lock: '<rect x="7" y="14" width="18" height="14" rx="2"/><path d="M10 14V9a6 6 0 0 1 12 0v5m-6 5v3"/>',
    close: '<path d="m7 7 18 18M25 7 7 25" stroke-width="2.6"/>',
    restart: '<path d="M6 9a11.8 11.8 0 1 1-1.5 11M5 3v8h8" stroke-width="2.8"/>',
    home: '<path d="M3 15 16 4l13 11m-23-2v15h7v-9h6v9h7V13"/>',
    pause: '<path fill="currentColor" stroke="none" d="M7 5h6v22H7zM19 5h6v22h-6z"/>',
    next: '<path d="M4 16h23m-9-9 9 9-9 9" stroke-width="2.8"/>',
    prev: '<path d="M28 16H5m9-9-9 9 9 9" stroke-width="2.8"/>',
    heart: '<path stroke-width="1.5" d="M16 28 4 16C-4 5 10 0 16 10 22 0 36 5 28 16Z" fill="currentColor"/>',
    star: '<path fill="currentColor" stroke-width="1" d="m16 1 4 10 11 1-8.5 7.3L25.2 30 16 24l-9.2 6 2.7-10.7L1 12l11-1z"/>',
    seal: '<circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="10" stroke-width="1.2"/><path fill="currentColor" stroke="none" d="M12 9h8l-2 5 5-2v8l-5-2 2 5h-8l2-5-5 2v-8l5 2z"/>',
    flag: '<path d="M6 29V4m0 2c7-6 12 5 21-1v15c-9 6-14-5-21 1"/><path d="M16 10v7m-3-4 6 1"/>',
    attack: '<path d="M10 20 24 5l6-2-2 6-15 14z" fill="currentColor" stroke-width="1.4"/><path d="M6 17l10 10M5 28l6-6m-8 4 4 4" stroke-width="2.7"/><path d="M16 4C10 4 4 9 3 15" stroke-width="1.4"/>',
    jump: '<path fill="currentColor" stroke-width="1" d="M2 18 16 3l14 15-11-5v11h-6V13Z"/><path d="M10 28h12" stroke-width="2.8"/>',
    dash: '<path fill="currentColor" stroke-width="1" d="m3 5 14 11L3 27l6-11zm13 0 14 11-14 11 6-11z"/>',
    target: '<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="7"/><circle cx="16" cy="16" r="2" fill="currentColor"/>',
    clock: '<circle cx="16" cy="16" r="12"/><path d="M16 9v8l5 3"/>',
    leaf: '<path fill="currentColor" d="M5 25Q-1 8 27 3q2 24-19 24l13-17Z" stroke="none"/>',
    exit: '<path d="M14 5H5v22h9m-3-11h17m-7-7 7 7-7 7"/>',
  };

  function k(t) {
    return `<svg class="icon" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">${sa[t]}</svg>`;
  }

  function ra() {
    let t = Q(1876),
      e = (a, s) => Math.round(a + t() * s),
      d = '';
    for (let a = 0; a < 37; a++) {
      let s = e(8, 78),
        i = e(1, 9),
        n = e(4, 46),
        o = e(321, 47);
      d += `M${n} ${s}l${e(3, 25)} ${-i / 2}L${o} ${s - 3}l-${e(6, 35)} ${i}L${n + 8} ${s + i / 2}Z`;
    }
    return `<svg viewBox="0 0 370 100" preserveAspectRatio="none" class="ink" aria-hidden="true">
    <path d="M21 8L307 4L350 12L330 38L352 48L319 85L35 90L14 82L34 53L20 44L39 22Z${d}" fill="currentColor" fill-rule="nonzero"/>
    <path d="M13 10L132 5L263 6L315 2L337 6L144 7ZM8 89L122 91L327 86L293 91L77 95ZM48 97L202 94L159 97Z" fill="currentColor"/>
    <path d="M48 14L327 11M31 83L296 79L327 80" fill="none" stroke="#ffcc79" opacity=".5" stroke-width="1.1"/>
    <path d="M38 47l6-4 5 4-5 4ZM316 46l6-4 5 4-5 4Z" fill="#fada97"/>
  </svg>`;
  }

  function oe(t, e, d = 'play') {
    return `<button class="primary" data-action="${t}">${ra()}<span>${k(d)}${e}</span></button>`;
  }

  function w(t, e, d) {
    return `<button class="tool" data-action="${t}" aria-label="${e}" title="${e}">${k(d)}</button>`;
  }

  function sd() {
    let t = Q(980);
    for (let e of [!1, !0]) {
      let d = e ? 364 : 400,
        a = document.createElement('canvas');
      a.width = a.height = d;
      let s = a.getContext('2d', {
        willReadFrequently: !0
      });
      if (!s) continue;
      let i = s.createImageData(d, d);
      for (let o = 0; o < i.data.length; o += 4) {
        let r = (t() + t() + t()) / 3;
        ((i.data[o] = i.data[o + 1] = i.data[o + 2] = e ? 0 : 255 * r),
          (i.data[o + 3] = e ? 255 - 60 * r ** 4 : 255));
      }
      (s.putImageData(i, 0, 0), e && (s.globalCompositeOperation = 'destination-out'));
      for (let o = 0; o < 4400; o++) {
        s.globalAlpha = t() * 0.74;
        let r = t() ** 7,
          l = t() * d,
          c = t() * d,
          h = t() < 0.5 ? '#3c2919' : '#fcf5db';
        o % 9 ?
          D(s, h, l, c, 0.4 + 1.2 * r, 0.3 + 0.9 * t(), t() * 6) :
          p(s, h, [l, c, l + r * 17, c - r * 7, l + r * 8, c + 1 - r * 3]);
      }
      let n = a.toDataURL();
      n === 'data:,' ||
        s.isContextLost?.() ||
        !s.getImageData(0, 0, 1, 1).data[3] ||
        document.documentElement.style.setProperty(e ? '--worn' : '--paper', `url(${n})`);
    }
  }

  function we(t, e, d, a = 2) {
    let s = Math.min(a, window.devicePixelRatio || 1, Math.sqrt(36e5 / (e * d))),
      i = t.getContext('2d');
    return (
      (t.width = Math.max(1, Math.ceil(e * s))),
      (t.height = Math.max(1, Math.ceil(d * s))),
      i.scale(s, s),
      i
    );
  }

  function na(t, e, d, a, s, i, n) {
    let o = Q(1876);
    (me(t, e, d, ['#e7b979', '#f7dfae', '#ffe7b4', '#ec9951'], 35, 0.4),
      be(t, s + n * 0.39, i + n * 0.273, n * 0.226, '#ffedbc', '#ffdb86a0'),
      t.save());
    let r = Math.max(e / 1600, d / 1100),
      l = a ? 220 - (e / r) * 0.097 : 0;
    (t.scale(r, d / 900), t.translate(-l, 0));
    let c = a ? -78 : 0,
      h = (u) => u.map(($, U) => [(1600 * U) / (u.length - 1), $ + c]),
      f = [
        ee(
          h([490, 545, 574, 607, 593, 547, 565, 517, 536, 491, 455, 530, 608, 599, 553, 453, 436]),
          52,
          98,
        ),
        ee(
          h([538, 561, 620, 619, 659, 597, 614, 586, 507, 535, 610, 665, 660, 591, 549, 594, 518]),
          49,
          181,
        ),
        ee(
          h([573, 626, 661, 659, 690, 689, 637, 651, 601, 623, 704, 680, 632, 589, 598, 577, 582]),
          38,
          287,
        ),
        ee(
          h([726, 681, 680, 706, 725, 742, 743, 687, 672, 687, 692, 686, 679, 632, 653, 626, 632]),
          31,
          32,
        ),
        ee(
          h([720, 744, 770, 754, 778, 764, 740, 733, 667, 680, 678, 660, 692, 693, 725, 715, 642]),
          18,
          42,
        ),
      ],
      L = [
        ['#bdaca0', '#efcea0', '#988d81', '#ffe1af'],
        ['#879492', '#d8bc90', '#667583', '#f7deb0'],
        ['#536e73', '#a9a283', '#395767', '#eed39e'],
        ['#435756', '#727454', '#304752', '#e6b06b'],
        ['#213740', '#324540', '#192c34', '#6b704d'],
      ];
    for (let u = 0; u < f.length; u++) {
      if ((Le(t, f[u], 902, L[u], 333 + u, u === 3 ? 0.62 : 1), u >= 2))
        for (let $ = 0; $ < 155; $++) {
          let U = o() * 1600,
            m = q(f[u], U) + 9 * o() + 3;
          C(t, U, m, 5 + o() * u ** 2, L[u][2], o);
        }
      u === 3 && De(t, 220, q(f[3], 220) + 4, a ? 0.66 : 0.88, !1);
    }
    for (let u of [-1, 1]) {
      (t.save(), u === 1 && (t.translate(1600, 0), t.scale(-1, 1)));
      for (let $ = 0; $ < 23; $++) {
        let U = o() * 170;
        C(t, U, 807, 40 + o() * (168 - U * 0.83), '#142931', o, '#354238');
      }
      t.restore();
    }
    ((t.fillStyle = pe(t, 680, 900, ['#10222c00', '#101c26e1', '#101821'])),
      t.fillRect(0, 678, 1600, 222));
    for (let u = 0; u < 85; u++) {
      let $ = o() * 1710 - 55;
      ce(
        t,
        $,
        897 + o() * 15,
        25 + o() * 135,
        10 + ((95 * Math.abs(800 - $)) / 800) * o(),
        ['#091824', '#192932', '#544b37'],
        o,
      );
    }
    t.restore();
  }
  var Oe = class {
    el;
    wind;
    width = 0;
    height = 0;
    hh = 0;
    hx = 0;
    hy = 0;
    small = !1;
    constructor(e) {
      this.el = e;
      let d = document.createElement('div');
      d.className = 'motes';
      let a = Q(113);
      ((d.innerHTML = Array.from({
            length: 35
          },
          () =>
          `<i style="left:${(a() * 105).toFixed(2)}%;--n:${(2 + 5 * a()).toFixed(1)}px;animation-delay:-${a() * 10}s;animation-duration:${5 + 5 * a()}s"></i>`,
        ).join('')),
        this.el.appendChild(d));
    }
    resize(e, d) {
      ((this.width = e), (this.height = d));
      let a = (this.small = e / d <= 1.03),
        s = (this.hh = a ? d * 0.724 : P(e * 0.61, d * 1.02, d * 1.24)),
        i = (this.hx = (a ? 0.611 : 0.755) * e - s * 0.424),
        n = (this.hy = a ? d * 0.276 : -0.013 * d),
        o = this.el.querySelector('.portrait');
      o.style.cssText = `left:${i}px;top:${n}px;height:${s}px;width:${(s * 820) / 920}px`;
      let r = we(this.el.querySelector('.panorama'), e, d);
      ((this.wind = we(this.el.querySelector('.wind'), e, d, 1.4)),
        na(r, e, d, a, i, n, s),
        this.paint(0));
    }
    paint(e) {
      let {
        wind: d,
        width: a,
        height: s,
        hx: i,
        hy: n,
        hh: o,
        small: r
      } = this;
      d.clearRect(0, 0, a, s);
      let l = Math.max(0.52 * o, a - i - 0.32 * o),
        c = i + 0.517 * o,
        h = n + 0.202 * o;
      (p(d, '#573528', [
          c,
          h,
          c - 2,
          h - 38,
          c + 4,
          h - 32,
          c + o * 0.126,
          h + o * 0.48,
          c + o * 0.11,
          h + o * 0.5,
        ]),
        re(d, c, h, l, o * 0.377, e, !0));
      let f = r ? 0.9 * a : 0.65 * a,
        L = ((e * 16 + 0.146 * a) % (f + 180)) - 30,
        u = (r ? 0.53 : 0.556) * s - Math.sin(e * 0.32) * 6;
      Pe(d, L, u, P(s / 1060, 0.4, 0.93), e, '#273239');
    }
  };
  var Qt = {
    jump: 'Skok',
    attack: 'Napad',
    dash: 'Izmak'
  };

  function _e(t, e) {
    let d = e.map(([a, s, i]) => ({
      x: a * t.speed,
      kind: s,
      seal: Array.isArray(i) ? void 0 : i,
      sequence: Array.isArray(i) ? i : void 0,
    }));
    return {
      ...t,
      length: t.speed * t.duration,
      marks: d
    };
  }
  var rd = [
    _e({
        name: 'Grahovo',
        numeral: 'I',
        when: 'Po\u010Detak jula 1876.',
        mission: 'Prenesi poruku \u010Deti na granici.',
        note: 'Na po\u010Detku Veljeg rata crnogorska vojska kre\u0107e prema Hercegovini. Na tom putu pridru\u017Euju joj se hercegova\u010Dki ustanici.',
        speed: 330,
        duration: 30,
      },
      [
        [3.9, 'wall', 'high'],
        [6.7, 'guard'],
        [9.1, 'guard'],
        [10.95, 'wall'],
        [13.05, 'guard', 'low'],
        [14.7, 'guard'],
        [16.3, 'wall'],
        [18.4, 'volley'],
        [21.1, 'guard'],
        [22.55, 'wall', 'high'],
        [24.35, 'volley'],
        [26.4, 'guard'],
        [27.55, 'guard'],
      ],
    ),
    _e({
        name: 'Bi\u0161ina',
        numeral: 'II',
        when: 'Jul 1876.',
        mission: 'Za\u0161titi odstupnicu Sjevernog odreda.',
        note: 'Poslije neuspjeha na Bi\u0161ini, nedaleko od Nevesinja, Sjeverni odred se povla\u010Di. Put ga vodi nazad prema Vrbici.',
        speed: 354,
        duration: 34,
      },
      [
        [3, 'guard'],
        [4.3, 'guard'],
        [5.66, 'wall', 'high'],
        [7.25, 'volley'],
        [9, 'wall'],
        [10.65, 'guard'],
        [11.83, 'guard'],
        [13.15, 'volley', 'low'],
        [15.2, 'wall'],
        [16.54, 'guard'],
        [17.75, 'volley'],
        [19.55, 'guard'],
        [20.65, 'guard'],
        [22, 'wall', 'high'],
        [23.58, 'guard'],
        [25.1, 'duel', ['dash', 'attack']],
        [27.5, 'volley'],
        [29.27, 'wall'],
        [30.58, 'guard'],
        [31.65, 'guard'],
      ],
    ),
    _e({
        name: 'Vrbica',
        numeral: 'III',
        when: '27. jul 1876. \xB7 Predve\u010De',
        mission: 'Probij se do logora prije svitanja.',
        note: 'Uo\u010Di bitke crnogorski i hercegova\u010Dki borci okupljaju se kod Vrbice. Osmanske snage pod Muktar-pa\u0161om sti\u017Eu u Bile\u0107u.',
        speed: 370,
        duration: 38,
      },
      [
        [2.7, 'volley'],
        [4.45, 'wall'],
        [5.8, 'guard'],
        [6.76, 'guard'],
        [8.25, 'wall', 'high'],
        [9.58, 'guard'],
        [10.7, 'volley'],
        [12.46, 'wall'],
        [13.82, 'guard'],
        [14.9, 'guard'],
        [16.32, 'duel', ['jump', 'attack', 'attack']],
        [18.75, 'wall'],
        [20.32, 'volley', 'low'],
        [21.84, 'guard'],
        [22.95, 'guard'],
        [24.25, 'wall'],
        [25.6, 'volley'],
        [27.3, 'wall', 'high'],
        [28.78, 'guard'],
        [29.8, 'guard'],
        [30.77, 'guard'],
        [32.11, 'volley'],
        [33.84, 'wall'],
        [35.04, 'guard'],
        [36, 'guard'],
      ],
    ),
    _e({
        name: 'Vu\u010Dji do',
        numeral: 'IV',
        when: '28. jul 1876. \xB7 Jutro',
        mission: 'Odbij osmanski napad i stigni do barjaka.',
        note: 'Na Vu\u010Djem dolu, isto\u010Dno od Bile\u0107e, crnogorske snage i hercegova\u010Dki ustanici pod vo\u0111stvom knjaza Nikole odnijeli su pobjedu. Velji rat trajao je do 1878. godine.',
        speed: 388,
        duration: 45,
      },
      [
        [2.8, 'guard'],
        [3.79, 'guard'],
        [4.95, 'wall'],
        [6.16, 'volley'],
        [7.65, 'guard'],
        [8.59, 'guard'],
        [9.9, 'wall', 'high'],
        [11.24, 'volley'],
        [12.98, 'wall'],
        [14.34, 'duel', ['dash', 'jump', 'attack']],
        [16.71, 'guard'],
        [17.79, 'volley'],
        [19.38, 'wall'],
        [20.64, 'guard'],
        [21.59, 'guard'],
        [22.88, 'volley', 'low'],
        [24.45, 'guard'],
        [25.54, 'wall'],
        [26.76, 'wall'],
        [28.1, 'volley'],
        [29.56, 'guard'],
        [30.54, 'guard'],
        [31.49, 'guard'],
        [32.71, 'wall', 'high'],
        [34.05, 'volley'],
        [35.54, 'guard'],
        [36.55, 'wall'],
        [37.73, 'guard'],
        [38.68, 'guard'],
        [40, 'volley'],
        [42.25, 'duel', ['jump', 'attack', 'dash', 'attack', 'jump', 'attack']],
      ],
    ),
  ];
  var Bi = 1 / 120,
    nd = 4;
  var ha = 34,
    Zi = ha + 10;
  var od = 72,
    Ji = od * 9.81,
    Xi = od * 4.3;
  var ca = ['jump', 'dash', 'attack'],
    ld = {
      jump: 'Space',
      dash: 'Shift',
      attack: 'J'
    };
  var Ei = `
  <div class="topline">
    <div class="vitals"><div class="hearts">${k('heart').repeat(nd)}</div>
      <div class="tokens">${k('seal')}<b id="count">0 / 3</b><span id="chain" hidden></span></div>
    </div>
    <div class="route"><strong id="location"></strong><div class="route-line"><i></i><b></b>${k('flag')}</div></div>
    <div class="top-end"><div class="points"><small>Bodovi</small><b id="score">0</b></div>${w('pause', 'Pauza', 'pause')}</div>
  </div>
  <div id="mission" class="announcement"></div>
  <div id="prompt" role="status" hidden></div>
  <div id="duel" hidden><span id="duel-title"></span><div class="stages"></div><div id="command"></div></div>
  <div class="controls">
    ${ca.map((t) => `<button class="move ${t}" data-move="${t}" aria-label="${Qt[t]}"><span class="pad">${k(t)}</span><span class="label">${Qt[t]} <kbd>${ld[t]}</kbd></span></button>`).join('')}
  </div>
`;
  var La = 'https://narodnimuzej.me/2026/07/28/bitka-na-vucjem-dolu/',
    fa = 'https://narodnimuzej.me/2020/10/23/krstas-barjak-sa-vucjeg-dola/',
    Mt =
    'https://www.vojnodelo.mod.gov.rs/multimedia/file/vojna_biblioteka/irpnn-45-1963-Gopcevic-1_deo.pdf',
    Bt = 'https://srpskaenciklopedija.rs/books/slovo-v/page/vucji-do',
    ua =
    'https://media.cgo-cce.org/2024/04/Mostovi-multikulturalizma-kroz-muzejsko-obrazovanje-publikacija-web.pdf#page=12',
    $a = 'https://leks.canu.ac.me/web/lcd.php?OID=5450',
    Ua = 'https://www.dlib.me/fajlovi/p1e9qdtcaf16gqiva1un61sqlr14.pdf#page=2',
    Zt = [{
        title: 'Put preko Grahova',
        when: '3. jul 1876.',
        body: 'Knjaz Nikola je po\u010Detkom jula s vojskom stigao u Grahovo. Tu su ve\u0107 bile spremne mazge za prenos hrane.',
        extra: 'Kod Crnog kuka crnogorski bataljoni susreli su se s hercegova\u010Dkim ustanicima. Zajedno su krenuli prema Nevesinju.',
        sources: [
          [Mt + '#page=43', 'S. Gop\u010Devi\u0107, Crnogorsko-turski rat'],
          [Bt, 'Srpska enciklopedija'],
        ],
      },
      {
        title: 'Bi\u0161ina',
        when: 'Jul 1876.',
        body: 'Sjeverni odred stigao je do Nevesinjskog polja. Poslije neuspjeha na Bi\u0161ini po\u010Delo je povla\u010Denje prema granici Crne Gore.',
        extra: 'Borci su u povratku prelazili kr\u0161 po ljetnjoj vru\u0107ini. Odluka o povla\u010Denju omogu\u0107ila je da se snage ponovo okupe kod Vrbice.',
        sources: [
          [Mt + '#page=73', 'S. Gop\u010Devi\u0107, Crnogorsko-turski rat'],
          [Bt, 'Srpska enciklopedija'],
        ],
      },
      {
        title: 'Uo\u010Di bitke',
        when: '27. jul 1876.',
        body: 'Crnogorski borci i hercegova\u010Dki ustanici no\u0107 su do\u010Dekali kod sela Vrbice. Pred njima je bila visoravan Vu\u010Dji do, isto\u010Dno od Bile\u0107e.',
        extra: 'Osmanska vojska pod Muktar-pa\u0161om stigla je u Bile\u0107u. Poslije bitke cetinjski \u201EGlas Crnogorca\u201C objavio je brzojave koji su s Vrbice stigli preko Grahova.',
        sources: [
          [Mt + '#page=76', 'S. Gop\u010Devi\u0107, Crnogorsko-turski rat'],
          [Ua, 'Glas Crnogorca, br. 36'],
        ],
      },
      {
        title: 'Vu\u010Dji do',
        when: '28. jul 1876.',
        body: 'Pod vo\u0111stvom knjaza Nikole I Petrovi\u0107a Njego\u0161a, crnogorska vojska i hercegova\u010Dki ustanici pobijedili su osmanske snage. Me\u0111u zarobljenicima je bio i Osman-pa\u0161a.',
        extra: 'Bitka je ostala upam\u0107ena kao jedna od najve\u0107ih pobjeda u Veljem ratu, koji je trajao od 1876. do 1878. godine.',
        sources: [
          [La, 'Narodni muzej Crne Gore'],
          [Bt, 'Srpska enciklopedija'],
        ],
      },
      {
        title: 'No\u0161nja i barjak',
        when: 'Iz muzejskih zbirki',
        body: 'Na Vuku se prepoznaju crnogorska kapa, crveni d\u017Eamadan, \u0161iroke ga\u0107e, bijele dokoljenice i opanci. Odje\u0107a se razlikovala od kraja do kraja i prema imovnom stanju.',
        extra: 'Na Cetinju se \u010Duva krsta\u0161-barjak sa Vu\u010Djeg dola. Na crvenom platnu s bijelim rubom nalazi se krst s inicijalima knjaza Nikole.',
        sources: [
          [fa, 'Narodni muzej Crne Gore'],
          [ua, 'Muzejska gra\u0111a o no\u0161nji'],
        ],
      },
      {
        title: 'Kamen Grahovca',
        when: 'Crkva Svetog Spasa',
        body: 'Na uzvi\u0161enju na Grahovcu, u blizini Grahova, knjaz Nikola je 1864. podigao crkvu u spomen na pobjedu iz 1858. godine.',
        extra: 'U crte\u017Eu prvog poglavlja potra\u017Ei njene prepoznatljive oblike. Kamena crkva ima polukru\u017Enu apsidu, zvonik s jednim otvorom i rozetu iznad vrata.',
        sources: [
          [$a, 'Crnogorska akademija nauka i umjetnosti']
        ],
      },
    ];

  function pa(t, e, d = !0) {
    return `${d ? w('close', 'Zatvori', 'close') : ''}
    <header><small>${t}</small><h2 id="panel-title">${e}</h2></header>`;
  }

  function hd(t) {
    let e = Zt[t];
    return `${pa('Istorijski zapisi', e.title)}
    <article class="story">
      <canvas class="plate" width="1000" height="256" aria-hidden="true"></canvas>
      <strong>${e.when}</strong><p>${e.body}</p><p>${e.extra}</p>
      <aside>Vuk, njegovi zadaci i pojedina\u010Dni okr\u0161aji su izmi\u0161ljeni.</aside>
      <footer>${e.sources.map(([d, a]) => `<a href="${d}" target="_blank" rel="noopener noreferrer">${a}</a>`).join('')}</footer>
    </article>
    <div class="pager">
      ${w('page-prev', 'Prethodna strana', 'prev')}
      <span>${t + 1} / ${Zt.length}</span>
      ${w('page-next', 'Sljede\u0107a strana', 'next')}
    </div>`;
  }
  var Jt = Zt.length;

  function cd(t, e) {
    return `<button class="link" data-action="sound" aria-pressed="${t}">${k(t ? 'sound' : 'mute')}Zvuk \xB7 ${t ? 'da' : 'ne'}</button>
    <button class="link" data-action="score" aria-pressed="${e}">${k('music')}Muzika \xB7 ${e ? 'da' : 'ne'}</button>`;
  }
  var Ld = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 820" fill="#101e28" aria-hidden="true">
  <defs>
    <pattern id="burr" width="6" height="12" patternTransform="rotate(32)" patternUnits="userSpaceOnUse">
      <path d="M0 0H1.5L1 10 0 12ZM3 3H3.7L3 8Z" fill="#131f25"/>
    </pattern>
    <pattern id="fret" width="11" height="11" patternTransform="rotate(53)" patternUnits="userSpaceOnUse">
      <path d="M0 0H2L1 11H0ZM5 0H6L5 10ZM0 5H11V6H0Z" fill="#0a1924"/>
    </pattern>
    <linearGradient id="bay" x1=".1" y1=".1" x2=".78" y2=".8">
      <stop stop-color="#e38e42"/><stop offset=".34" stop-color="#ad4f29"/><stop offset=".72" stop-color="#76301f"/><stop offset="1" stop-color="#391f25"/>
    </linearGradient>
    <g id="boss">
      <circle r="21" fill="#192332"/>
      <circle r="18" fill="#a45423" stroke="#ffcf64" stroke-width="2.5"/>
      <path fill="#ffd16d" d="M0-17 4-6 12-11 7-3 17 0 6 3 12 11 3 6 0 17-4 6-12 11-6 3-17 0-6-4-12-11-3-6Z"/>
      <circle r="5.6" fill="#972316" stroke="#59241c" stroke-width="2"/>
      <circle cx="-1.5" cy="-1.7" r="2.1" fill="#ffe390"/>
    </g>
  </defs>
  <!-- Arch of the neck, the deep shadow of the jaw and the lit shoulder -->
  <path d="M237 232Q382 173 551 370L744 597Q836 677 913 689L923 854H222Q304 645 317 486Z"/>
  <path fill="url(#bay)" d="M329 301Q446 265 552 399Q636 486 696 625L742 712L888 829H242C283 690 357 557 329 301Z"/>
  <path d="M308 435 405 355Q472 460 463 546L429 483Q449 567 389 670L418 569Q365 655 339 822L244 840Z"/>
  <path fill="#793321" d="M393 471Q403 558 325 681L306 784 274 808 301 639 332 522Z"/>
  <path fill="#c9612a" d="M382 471Q354 610 293 714L256 819H237L275 681 327 484Z"/>
  <path fill="#ffa84f" d="M346 527Q329 620 288 693L236 828H229L294 626Z"/>
  <path fill="#f48c3b" d="M401 378Q541 420 600 632L537 526 555 597 503 498 535 615 483 506Z"/>
  <path fill="#ae4e2b" d="M455 495Q520 568 524 750L500 681 490 784 457 854H389Q471 658 455 495Z"/>
  <path fill="#ee823a" d="M477 581 501 688 486 664 480 731 471 700 448 763 402 830H386Q463 715 477 581Z"/>
  <path fill="#421f21" d="M610 584Q714 630 700 810L620 718Q590 640 550 609L627 646Z"/>
  <path fill="#9e4324" d="M569 694Q646 720 712 842H486Q568 766 531 687L579 734Z"/>
  <path fill="#d7692f" d="M564 746Q634 786 649 836H533Q588 800 564 746Z"/>
  <path fill="url(#burr)" d="M315 557 396 479Q363 587 300 685ZM430 425 470 440 546 604 494 551 473 636ZM439 803Q509 740 494 689L557 763 492 842H421ZM586 574Q663 617 700 691L620 645Z"/>
  <!-- A wind-swept mane, cut into separate dark and light locks -->
  <path d="M239 228C284 189 375 228 408 221Q459 215 493 243Q460 227 431 234C498 237 522 284 590 269Q561 297 519 281C571 322 617 295 657 345Q610 320 585 342C645 335 660 401 724 381Q681 420 639 393C693 444 747 404 795 451Q768 437 738 446Q798 450 830 434C823 454 795 473 763 467Q833 501 862 478C855 503 822 528 787 516L877 558Q848 565 812 547Q849 582 924 577L931 713Q770 713 697 628L730 685C664 640 623 570 596 527L614 595Q576 564 541 490Q536 522 550 536Q512 507 500 436Q479 453 477 472Q466 428 413 407L358 335Z"/>
  <path fill="#364049" d="M355 243Q415 225 481 277L436 262 479 296Q422 263 355 243ZM478 308Q528 307 575 358L541 342Q591 383 633 389L587 392 632 430Q582 433 522 352L540 389Z"/>
  <path fill="#283b43" d="M629 377Q707 453 763 427Q712 455 674 440L722 463Q646 447 629 377ZM587 424Q648 463 682 531L638 503Q716 610 791 610C739 627 679 589 647 545L661 577Q608 533 587 424ZM730 482Q828 526 852 496Q813 549 730 482ZM745 649Q809 682 907 675L910 705Q809 699 745 649Z"/>
  <path fill="#ae562d" d="M337 230Q401 218 436 252Q375 228 337 230ZM443 245Q501 265 548 272Q506 280 443 245ZM535 310Q578 324 621 317L579 330ZM647 408 717 432Q675 433 647 408ZM725 513Q772 570 831 571Q777 581 725 513Z"/>
  <g fill="none" stroke="#111e27" stroke-width="3" stroke-linecap="round">
    <path d="M365 229Q449 193 534 259Q589 298 619 245M476 272C549 338 615 266 680 348M623 365C693 379 685 427 793 374M656 407C713 439 745 378 822 422M710 452C772 474 819 418 854 450M840 534Q895 539 904 509"/>
    <path d="M370 254Q403 202 455 217M605 351Q674 349 701 375M739 464Q832 509 879 448" stroke-width="1.5"/>
  </g>
  <!-- Far ear and poll -->
  <path d="M254 254C204 241 181 190 174 166Q163 127 143 109Q175 101 215 141Q245 168 261 222Z"/>
  <path fill="#c16132" d="M240 211 209 195Q188 154 155 114Q210 131 240 211Z"/>
  <path fill="#ffcd75" d="M238 203Q211 150 153 112Q212 133 238 203Z"/>
  <path d="M207 239Q219 194 301 225C411 235 456 394 388 478Q361 513 307 514L266 513 161 599Q155 637 116 649L84 642 49 625 35 607Q8 598 11 566L20 535 56 492 110 396 142 332 157 289Z"/>
  <path fill="url(#bay)" d="M199 250Q296 161 386 303Q441 410 376 482L337 504 274 497 243 521 167 586 122 608 56 599 19 577 25 547 65 489 109 412 150 327 170 286Z"/>
  <!-- Cheek musculature -->
  <path fill="#562626" d="M284 268Q412 267 400 418L391 455 378 405Q376 475 318 488L351 471Q300 491 270 447L291 461 248 406 233 431 243 375Z"/>
  <path fill="#8e3e24" d="M293 292Q370 266 382 375Q344 315 306 366L262 412 252 391Z"/>
  <path fill="#c8642d" d="M365 320Q313 270 281 323L249 404 286 372 284 391Q316 305 365 320Z"/>
  <path fill="#e88942" d="M262 396 311 321 299 352 326 324 307 349 283 387 282 371Z"/>
  <path fill="#321f23" d="M267 453Q306 504 365 479Q342 516 285 501L263 504 176 577 214 531 226 491Z"/>
  <path d="M157 461 211 416 181 471 246 414 206 468 183 476 129 516 143 481Z" fill="#652b23"/>
  <path fill="#e47b35" d="M190 266Q226 242 257 252L227 288 190 325 166 370 179 365 109 452 78 491 51 515 111 402Z"/>
  <path fill="#ffca6c" d="M175 287 199 273 173 319 176 337 141 372 89 463 49 503 102 422 139 350Z"/>
  <path fill="#ffc363" d="M193 379 166 417 148 455 176 431 148 474 107 496 128 456Z"/>
  <path fill="#f7a04f" d="M254 319 244 348 209 364 185 390 207 382 180 412 243 362Z"/>
  <path fill="#ffdd8d" d="M181 286 216 267 192 299 168 311ZM125 394 115 425 91 452Z"/>
  <path fill="url(#burr)" d="M312 281Q413 315 405 417L361 475Q402 338 312 281ZM320 487 284 481 240 435 178 515 233 407 259 397ZM70 481 114 445 85 494 45 510ZM201 386 252 336 241 367Z"/>
  <!-- Orbital rim, lid, catch light -->
  <path fill="#4c2423" d="M155 332Q194 289 256 313L274 303 247 337 204 349 175 376 197 346Z"/>
  <path d="M167 329Q192 308 233 316L250 309 235 324 208 330Q190 354 171 343L165 336 154 343 159 333 151 333Z"/>
  <path fill="#fff1b8" d="M172 331Q190 318 214 323Q199 343 177 340Z"/>
  <ellipse cx="188" cy="331" rx="13" ry="11" fill="#121921"/>
  <path fill="#cf702b" d="M179 333Q190 343 201 330Q192 349 179 333Z"/>
  <path fill="#fff1c5" d="M180 326 189 325 187 330 181 331Z"/>
  <path d="M162 349 184 352 218 339 206 349 178 358ZM174 309Q214 283 253 300L226 298Z"/>
  <path fill="#ffd778" d="M170 318Q208 294 233 306L210 305 190 312 203 304ZM182 360 204 352 188 368 174 369Z"/>
  <!-- Muzzle, nostril, mouth -->
  <path fill="#35252a" d="M92 482Q121 472 173 546L159 585 128 624 111 642 66 629 44 614 37 598 18 585 20 555 29 533 49 503Z"/>
  <path fill="#71504a" d="M36 587Q13 568 38 526L71 494 103 502 125 541 104 556 65 560 81 572Z"/>
  <path d="M36 570Q35 532 63 521Q87 510 103 525Q83 527 68 556L44 576Z"/>
  <path fill="#ae623c" d="M30 555Q36 511 74 508L106 520Q58 514 30 555Z"/>
  <path fill="#f8ad5c" d="M21 555 33 525 80 489 65 508 47 517 57 506 35 527ZM51 565Q71 575 95 546L78 566Z"/>
  <path d="M18 577Q39 621 123 563L138 547Q119 573 116 579Q88 605 49 610L62 618 87 637 50 622Q41 615 33 598Z"/>
  <path fill="#b96b47" d="M48 608 79 603 112 582 90 607 67 612 89 627 62 618Z"/>
  <path fill="#ffbf67" d="M24 576Q41 599 69 583Q38 606 24 576ZM46 607 68 606 56 610 66 618Z"/>
  <path fill="url(#fret)" d="M76 631 110 591 166 569Q147 662 76 631ZM95 544 106 512 126 528 112 556Z"/>
  <g stroke="#12212a" stroke-width="1.8" fill="none">
    <path d="M43 615 26 626M51 620 42 642M55 623 51 635M66 627 62 640M77 635 71 646M18 574 5 581M20 579 11 589M34 597 14 607M33 601 22 616"/>
  </g>
  <!-- Browband, headstall and noseband, cut leather with brass conchos -->
  <path d="M172 252 302 252 319 268 248 466 173 567 140 565 102 513 71 490 89 461 132 494 157 526 223 448 285 277 176 278Z"/>
  <path fill="#a72a1b" d="M184 258 306 257 310 267 239 464 160 562 144 558 111 515 78 489 89 469 134 506 156 541 229 452 292 271 182 273Z"/>
  <path stroke="#ffca68" stroke-width="3.2" d="M83 482 116 511 158 564 242 461 308 269M88 472 126 501 154 540 230 453 294 270" fill="none"/>
  <path stroke="#ffd86c" stroke-width="5.8" stroke-dasharray="1.8 10.4" stroke-linecap="round" d="M89 479 119 506 157 552 234 456 300 272" fill="none"/>
  <path d="M299 281 328 235 360 254 316 305Z"/>
  <path fill="#b92316" d="M303 275 330 243 349 252 315 292Z"/>
  <path fill="#ffbe60" d="M337 244 306 281 310 286 343 248Z"/>
  <path fill="#f6c256" d="M72 481 87 462 100 472 85 493ZM205 466 221 448 250 467 233 485Z"/>
  <path fill="#73361e" d="M78 481 87 468 92 473 85 486ZM214 465 221 456 240 468 232 477Z"/>
  <use href="#boss" transform="translate(301 268) scale(1.29)"/>
  <use href="#boss" transform="translate(228 461) scale(.8)"/>
  <use href="#boss" transform="translate(124 512) scale(.68)"/>
  <!-- Reins loop below the jaw and rise towards the rider -->
  <g fill="none">
    <path stroke="#101e28" stroke-width="17" d="M165 562Q334 770 918 589M164 553Q355 641 918 565"/>
    <path stroke="#743626" stroke-width="9" d="M165 562Q334 770 918 589M164 553Q355 641 918 565"/>
    <path stroke="#ffbf62" stroke-width="2.5" d="M164 558Q334 766 918 585M166 549Q355 637 918 561"/>
    <path stroke="#cf8b45" stroke-width="2" stroke-dasharray="6 6" d="M164 566Q334 774 918 593M166 557Q355 645 918 569"/>
    <circle cx="155" cy="557" r="27" stroke="#0e1c27" stroke-width="16"/>
    <circle cx="155" cy="557" r="27" stroke="#b96c2c" stroke-width="9"/>
    <path d="M132 572A27 27 0 0 1 169 533M145 582Q167 592 181 565" stroke="#ffdd85" stroke-width="5.6"/>
  </g>
  <use href="#boss" transform="translate(152 552) scale(.69)"/>
  <!-- Near ear, forelock and its flyaways -->
  <path d="M265 237Q252 211 264 163Q277 96 264 66Q312 92 320 146Q325 192 299 231L294 251Z"/>
  <path fill="#bd5728" d="M272 217Q261 194 274 147Q280 111 274 84Q306 116 313 157L306 193 297 209 304 169 282 227Z"/>
  <path d="M285 111Q310 148 296 183L286 206 290 172 280 192Q291 142 285 111Z"/>
  <path fill="#f7af55" d="M268 201 271 177 284 151 278 147Q287 109 274 83Q285 91 290 108L287 107 289 132 281 171Z"/>
  <path d="M286 239Q251 185 193 206L210 195Q165 192 126 229Q78 265 53 228Q60 266 114 251Q98 278 56 279C98 303 140 262 152 274Q112 298 112 334Q127 304 167 304L154 321Q189 305 202 281L201 308Q229 288 245 263L245 290Q254 279 264 253L278 270Z"/>
  <path fill="#394249" d="M252 233Q212 203 170 220L189 219 141 239 176 235Q142 262 109 268L169 252 194 239 174 256 202 244 190 255 210 242 197 266Q218 244 252 233Z"/>
  <path fill="#ac552a" d="M225 210Q167 207 125 251L169 227 157 238 186 221ZM241 232 212 275 224 247ZM154 274 185 259 163 282 174 265Z"/>
  <path fill="#f1a248" d="M195 214Q125 238 123 241L159 218Z"/>
  <g stroke="#101e28" fill="none" stroke-linecap="round">
    <path stroke-width="3.3" d="M247 224Q197 155 127 208C97 231 62 226 55 205M232 225C164 205 121 307 52 288M199 264C165 268 158 334 110 324M181 240Q113 313 81 300M314 234 344 166"/>
    <path stroke-width="1.8" d="M206 220C160 134 109 246 88 198M105 248Q63 261 38 236M134 275Q91 307 64 300M254 209Q242 175 262 129M312 206Q335 175 319 135"/>
  </g>
</svg>
`;
  var fd = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 568 151" fill="#14242b" fill-rule="evenodd" aria-hidden="true">
  <!-- Five new letterpress blocks for the racing edition. -->
  <path d="M105 10V54H93L85 28Q80 14 66 14C47 14 43 31 43 77C43 121 48 136 62 136Q71 136 74 127V87L58 83V74H115V83L108 87V141L83 146Q74 149 58 149C21 149 1 125 1 76C1 26 23 1 63 1Q86 1 105 10Z"/>
  <path transform="translate(112)" d="M0 146V138L10 134L44 4H77L111 134L121 138V146H55V138L69 134L63 110H31L25 134L38 138V146ZM34 97H60L47 43Z"/>
  <path transform="translate(236)" d="M0 4H70V12L52 16V134H65Q77 134 82 120L91 92H101V146H0V138L14 134V16L0 12Z"/>
  <path transform="translate(342)" d="M55 1C94 1 108 27 108 76C108 123 93 149 55 149C15 149 1 120 1 76C1 25 19 1 55 1ZM55 14C43 14 41 29 41 75C41 124 44 136 55 136C66 136 68 122 68 75C68 28 67 14 55 14Z"/>
  <path transform="translate(458)" d="M0 4H59C94 4 109 18 109 46C109 74 92 91 61 91H51V134L69 138V146H0V138L13 134V16L0 12ZM51 16V79H56C68 79 70 68 70 46C70 24 67 16 56 16Z"/>
</svg>
`;
  var je =
    '<svg class="icon" aria-hidden="true" viewBox="0 0 32 32" fill="currentColor" fill-rule="evenodd"><path style="fill-rule:evenodd" d="M3 4H12V8H10C4 27 28 27 22 8H20V4H29L28 8C37 38-5 38 4 8ZM6 9v3H8V9ZM5 15v3H7V15ZM8 21l2 2 1-1-2-2ZM15 24v2H17V24ZM21 22l1 1 2-2-1-1ZM25 15v3H27V15ZM24 9v3H26V9Z"/></svg>',
    Da = [
      ['#e38e42', '#667985', '#eee2cc'],
      ['#ad4f29', '#3c515d', '#cac3b0'],
      ['#76301f', '#22343e', '#9b9e99'],
      ['#391f25', '#17232c', '#586575'],
      ['#562626', '#263543', '#717879'],
      ['#8e3e24', '#344953', '#a7a89f'],
      ['#c8642d', '#415664', '#e5d7b7'],
      ['#e88942', '#6c8392', '#eddbb6'],
      ['#321f23', '#0e1d29', '#6b6668'],
      ['#652b23', '#1a2d38', '#757779'],
      ['#e47b35', '#536b7a', '#ffebc1'],
      ['#ffc363', '#a2a7a0', '#fff4d4'],
      ['#f7a04f', '#7e939e', '#faf1dd'],
      ['#793321', '#263947', '#979e9e'],
      ['#c9612a', '#475a60', '#c6c7bd'],
      ['#f48c3b', '#475f6e', '#dfd5c2'],
      ['#ae4e2b', '#283f4a', '#a9aeaa'],
      ['#ee823a', '#51646e', '#e4d8c1'],
      ['#421f21', '#14232f', '#6c7071'],
      ['#9e4324', '#2b404f', '#aaa89f'],
      ['#d7692f', '#45535a', '#cec6b7'],
      ['#c16132', '#495e6a', '#dedbc8'],
      ['#bd5728', '#4d5d6a', '#d1cdbd'],
    ];

  function Fe(t, e = !1) {
    let d = Ld;
    if (t)
      for (let a of Da) d = d.replaceAll(a[0], a[t]);
    return (
      e &&
      (d = d
        .replace('0 0 900 820', '0 60 550 620')
        .replace(/(id="|href="#|url\(#)(boss|burr|fret|bay)/g, '$1horse' + t + '-$2')),
      d
    );
  }

  function ud(t) {
    return `<canvas class="panorama" aria-hidden="true"></canvas><canvas class="wind" aria-hidden="true"></canvas>
    <div class="portrait" aria-hidden="true"><div class="vuk">${ad}</div><div class="mount">${Fe(t)}</div></div>
    <div class="footshade"></div>
    <div class="mast"><div class="crest">${id}</div>
        <h1 aria-label="Galop \xB7 Crna Gora 1876">${fd}<span class="date">CRNA GORA <b>\u2726</b> 1876</span></h1>
    </div>
    <div class="start">${oe('play', 'Igraj')}</div>
    <nav aria-label="Glavni meni">
      <button data-action="tracks">${k('flag')}<span>Trke</span></button><i></i>
      <button data-action="stable">${je}<span>Konji</span></button><i></i>
      <button data-action="help">${k('gamepad')}<span>Kako igrati</span></button>
    </nav>
    <div class="tools">${w('sound', 'Zvuk', 'sound')}${w('screen', 'Cijeli ekran', 'fullscreen')}</div>`;
  }
  var et = class extends Oe {
    resize(e, d) {
      super.resize(e, d);
      let a = this.small ? Math.min(e * 1.17, d * 0.815) : Math.min(e * 0.67, d * 1.2),
        s = this.small ? d * 0.275 : Math.max(0, d - a * 0.96),
        i = this.small ? e * 0.57 - a * 0.48 : Math.max(e * 0.45, e - a * 0.984);
      this.el.querySelector('.portrait').style.cssText =
        'width:' + a + 'px;height:' + (a * 820) / 900 + 'px;left:' + i + 'px;top:' + s + 'px';
    }
  };
  var F = 2.04,
    X = 5.52,
    J = 1 / 120,
    tt = 3,
    te = [{
        name: 'Grahovo',
        length: 660,
        time: 'Podne',
        quote: 'Si\u0111i u polje i uhvati ritam galopa.'
      },
      {
        name: 'Bi\u0161ina',
        length: 820,
        time: 'Predve\u010De',
        quote: 'Prati stazu kroz borove i preko drvenog mosta.',
      },
      {
        name: 'Vrbica',
        length: 960,
        time: 'No\u0107',
        quote: 'Plamen kraj puta osvjetljava o\u0161tre zavoje.',
      },
      {
        name: 'Vu\u010Dji do',
        length: 1120,
        time: 'Zora',
        quote: 'Jo\u0161 jedan uspon do posljednjeg barjaka.',
      },
    ],
    de = [{
        name: 'Dorat',
        coat: 0,
        trait: 'Izdr\u017Eljivost',
        note: 'Dugo dr\u017Ei galop i brzo vra\u0107a snagu.',
        sprint: 18.4,
        cruise: 12.7,
        drain: 11.5,
        recharge: 11.6,
        handling: 1,
        leap: 4.78,
      },
      {
        name: 'Vranac',
        coat: 1,
        trait: 'Brzina',
        note: 'Najbr\u017Ei u zavr\u0161nici. \u010Cuvaj snagu za cilj.',
        sprint: 19.7,
        cruise: 12.4,
        drain: 14.1,
        recharge: 9.9,
        handling: 0.91,
        leap: 4.66,
      },
      {
        name: 'Zelenko',
        coat: 2,
        trait: 'Okretnost',
        note: 'Lako mijenja pravac i najvi\u0161e ska\u010De.',
        sprint: 18.1,
        cruise: 13.1,
        drain: 12.2,
        recharge: 10.8,
        handling: 1.28,
        leap: 5.08,
      },
    ],
    Pa = [
      [
        [104, 'rail'],
        [186, 'hay', -2, 0],
        [266, 'water', 0, 2],
        [351, 'rail'],
        [428, 'hay', -1, 1],
        [512, 'rail'],
        [593, 'hay', 0, 2],
      ],
      [
        [79, 'hay', -2, 0],
        [143, 'rail'],
        [218, 'water', 0, 2],
        [283, 'hay', -1, 2],
        [371, 'rail'],
        [438, 'hay', -2, 1],
        [501, 'rail'],
        [565, 'water', -2, 2],
        [634, 'hay', -1, 1],
        [705, 'rail'],
        [763, 'hay', -2, 0],
      ],
      [
        [77, 'rail'],
        [143, 'hay', -2, 1],
        [197, 'hay', 0, 2],
        [267, 'rail'],
        [320, 'water', -1, 2],
        [391, 'rail'],
        [457, 'hay', -1, 1],
        [516, 'hay', -2, 0],
        [575, 'rail'],
        [640, 'hay', -1, 2],
        [692, 'water'],
        [746, 'rail'],
        [796, 'hay', -2, 0],
        [850, 'hay', 0, 2],
        [907, 'rail'],
      ],
      [
        [76, 'hay', -1, 1],
        [136, 'rail'],
        [202, 'water', -2, 1],
        [254, 'rail'],
        [307, 'hay', -1, 2],
        [359, 'rail'],
        [416, 'hay', -2, 0],
        [462, 'hay', 0, 2],
        [524, 'rail'],
        [570, 'water'],
        [638, 'hay', -2, 1],
        [682, 'rail'],
        [741, 'hay', -1, 2],
        [791, 'rail'],
        [850, 'water', -2, 0],
        [895, 'hay', 0, 2],
        [957, 'rail'],
        [1008, 'hay', -1, 1],
        [1069, 'rail'],
      ],
    ],
    $d = [
      [0, 1, 2, -1, -2, 0, 2, 1, -1, -2, 0, -1, -2],
      [0, -1, 1, 2, 1, -1, -2, -1, 1, 2, 0, -1, -2, 0, 2, 1],
      [0, -1, 1, 2, 0, -2, -1, 1, 2, 0, -2, 0, 2, 0, -2, -1, 1, 2, 0],
      [0, 1, 2, 0, -2, 0, 2, 1, -1, -2, 0, 2, 1, -1, -2, 0, 2, 0, -2, -1, 1, 2, 0],
    ],
    ja = [
      [1, 4, 6, 7, 9, 10, 11, 12],
      [1, 3, 5, 10, 13, 14],
      [0, 6, 9, 10, 13, 15, 16],
      [0, 2, 4, 6, 9, 10, 11, 12, 15, 19, 20, 22],
    ],
    ka = [
      [],
      [
        [300, 350],
        [583, 617],
      ],
      [
        [213, 247]
      ],
      [
        [477, 510],
        [807, 831],
      ],
    ];

  function Ud(t) {
    let {
      length: e,
      name: d
    } = te[t],
      a = Pa[t].map(([c, h, f = -2, L = 2]) => ({
        at: c,
        kind: h,
        left: f,
        right: L,
        height: h === 'water' ? 0.18 : h === 'hay' ? 0.61 : 0.53,
      })),
      s = [];
    $d[t].forEach((c, h) => {
      let f = 31 + Math.round((h * (e - 78)) / ($d[t].length - 1)),
        L = ja[t].includes(h) ? 3 : 2;
      for (let u = 0; u < L; u++) {
        let $ = f + u * 10;
        a.some((U) => Math.abs(U.at - $) < 9) || s.push({
          at: $,
          lane: c
        });
      }
    });
    let i = 0.022 + 0.0024 * t,
      n = t * 1.41,
      o = (c) => K((c + 10) / 94) * K((e + 6 - c) / 87);
    return {
      index: t,
      name: d,
      length: e,
      obstacles: a,
      shoes: s,
      bend: (c) => o(c) * ((9.2 + t * 0.7) * Math.sin(c * i + n) + 2.6 * Math.sin(c * 0.049 + n)),
      rise: (c) => o(c) * (1.05 * Math.sin(c * 0.035 + n) + 2.15 * Math.sin(c * 0.019 - n)),
      bridges: ka[t],
    };
  }

  function Ze(t, e) {
    return e < (t.left - 0.57) * F || e > (t.right + 0.57) * F;
  }
  var pd = (t) => P(Math.round(t / F), -2, 2),
    $e = (t) => {
      let e = Math.round(t * 100),
        d = (a) => String(a).padStart(2, '0');
      return Math.floor(e / 6e3) + ':' + d(Math.floor(e / 100) % 60) + ',' + d(e % 100);
    };
  var Xt = 'galop-1876:3',
    Je = 12,
    Ue = 4;

  function Ta(t, e) {
    if (!t || typeof t != 'object') return !1;
    let d = t,
      a = te[e].length;
    if (
      !Number.isInteger(d.mount) ||
      !de[d.mount] ||
      !Number.isFinite(d.time) ||
      d.time < a / 24 ||
      d.time > 300 ||
      !Array.isArray(d.frames) ||
      d.frames.length !== Ue * (Math.ceil(d.time / (Je * J)) + 1)
    )
      return !1;
    for (let s = 0; s < d.frames.length; s += Ue) {
      let [i, n, o, r] = d.frames.slice(s, s + Ue);
      if (
        ![i, n, o, r].every(Number.isInteger) ||
        i < 0 ||
        i > a * 10 + 3 ||
        Math.abs(n) > 410 ||
        o < 0 ||
        o > 140 ||
        r < 0 ||
        r > 6e4 ||
        (s && (i < d.frames[s - Ue] || i - d.frames[s - Ue] > 25))
      )
        return !1;
    }
    return d.frames[0] === 0 && Math.abs(d.frames.at(-4) - a * 10) <= 2;
  }

  function md(t) {
    let e = JSON.parse(t || 'null');
    return {
      mount: Number.isInteger(e?.mount) && de[e.mount] ? e.mount : 0,
      sound: e?.sound !== !1,
      scores: te.map((d, a) => {
        let s = e?.scores?.[a];
        return {
          place: Number.isInteger(s?.place) && s.place >= 1 && s.place <= 6 ? s.place : 0,
          best: Ta(s?.best, a) ? s.best : void 0,
        };
      }),
    };
  }
  var dt = class {
      data = md(null);
      persistent = !0;
      constructor() {
        try {
          this.data = md(localStorage.getItem(Xt));
        } catch {
          try {
            localStorage.getItem(Xt);
          } catch {
            this.persistent = !1;
          }
        }
      }
      save() {
        try {
          (localStorage.setItem(Xt, JSON.stringify(this.data)), (this.persistent = !0));
        } catch {
          this.persistent = !1;
        }
      }
      get stage() {
        let e = this.data.scores.findIndex((d) => d.place === 0 || d.place > 3);
        return e < 0 ? te.length : e;
      }
      get complete() {
        return this.stage === te.length;
      }
      get golds() {
        return this.data.scores.filter((e) => e.place === 1).length;
      }
      get next() {
        return this.complete ? 0 : this.stage;
      }
      result(e) {
        let d = this.data.scores[e.index],
          a = e.player,
          s = d.best?.time || 0,
          i = !d.best || a.finish < d.best.time,
          n = this.stage,
          o = !e.trial && e.rank === 1 && d.place !== 1;
        return (
          i &&
          (d.best = {
            time: a.finish,
            mount: de.findIndex((r) => r === a.horse),
            frames: e.trace.frames,
          }),
          e.trial || (d.place = d.place ? Math.min(d.place, e.rank) : e.rank),
          this.save(), {
            personal: i,
            unlocked: n < this.stage,
            previous: s,
            newGold: o
          }
        );
      }
    },
    ve = class {
      frames = [];
      write(e, d) {
        d < 0 ||
          (d % Je && !e.finish) ||
          this.frames.push(
            Math.round(e.d * 10),
            Math.round(e.x * 100),
            Math.round(e.height * 100),
            Math.round(e.stride * 100),
          );
      }
      static read(e, d, a) {
        let s = e.frames.length / Ue - 1,
          i = P(d / (Je * J), 0, s),
          n = P(Math.floor(i), 0, s - 1),
          o = n === s - 1 ? e.time - n * Je * J : Je * J,
          r = P((d - n * Je * J) / Math.max(1e-5, o)),
          l = (h) => Y(e.frames[n * Ue + h], e.frames[(n + 1) * Ue + h], r),
          c = l(1) / 100;
        (d < e.time && (a.speed = (l(0) / 10 - a.d) / J),
          (a.vx = (c - a.x) / J),
          (a.d = l(0) / 10),
          (a.x = c),
          (a.height = l(2) / 100),
          (a.stride = l(3) / 100),
          d >= e.time && (a.finish = e.time));
      }
    };
  var at = [0, 0.165, 0.407, 0.585];

  function Dd(t, e, d, a) {
    let s = -1;
    for (let i = Math.floor(t); i <= Math.floor(e); i++)
      for (let n = 0; n < at.length; n++) {
        let o = i + at[n];
        o <= t || o > e || (s < 0 && (s = o), a(n, Math.min(0.07, ((o - s) / (e - t)) * d)));
      }
  }
  var Pd = ['Vuk', 'Marko', '\u0110uro', 'Ilija', 'Novak', 'Pero'],
    Ha = [
      [0, 0],
      [-1, 6.4],
      [1, 5.1],
      [-2, 1.8],
      [2, 1],
      [2, 9.4],
    ],
    Ra = [0, 1, 2, 3, 4, 5];

  function bd(t, e) {
    let [d, a] = Ha[t],
      s = de[t ? (t + 1) % de.length : e];
    return {
      id: t,
      name: Pd[t],
      horse: s,
      coat: t ? Ra[t] : s.coat,
      lane: d,
      x: d * F,
      vx: 0,
      d: a,
      speed: 0,
      height: 0,
      vy: 0,
      stride: t * 0.19,
      energy: 100,
      pushing: !1,
      spent: !1,
      recovery: 0,
      kick: 0,
      rattle: 0,
      landed: 0,
      leapCooldown: 0,
      gate: 0,
      shoe: 0,
      collected: 0,
      clean: 0,
      chain: 0,
      misses: 0,
      finish: 0,
      blocked: !1,
      draft: !1,
      wet: 0,
    };
  }
  var ke = (t) => Math.max(0, t - J),
    it = 9.81,
    Ke = 2.76,
    It = 1.12,
    jd = (t) => (2 * t.horse.leap) / it,
    kd = (t, e) => {
      let d = jd(t) / 2,
        a = Math.sqrt(Math.max(0, d * d - (2 * e.height) / it));
      return [d - a, d + a];
    },
    st = class {
      track;
      pack;
      player;
      brains;
      phase = 'countdown';
      elapsed = -tt;
      index;
      rank = 6;
      boost = !1;
      jumpBuffer = 0;
      events = [];
      passes = 0;
      wasFinal = !1;
      ticks = 0;
      trial;
      trace = new ve();
      constructor(e = 0, d = 0, a) {
        if (
          ((this.index = e),
            (this.track = Ud(e)),
            (this.pack = Pd.map((s, i) => bd(i, d))),
            (this.player = this.pack[0]),
            a)
        ) {
          this.trial = a;
          let s = {
            ...bd(0, a.mount),
            id: 1,
            name: 'Tvoj rekord'
          };
          ((this.pack = [this.player, s]), (this.rank = 1));
        }
        this.brains = this.pack.map((s) => {
          let i = Q(1876 + e * 549 + s.id * 967);
          return {
            rng: i,
            aim: s.lane,
            leapAt: 0,
            checked: -1,
            willing: !1,
            nextThink: 0,
            offset: i() * 8,
            turn: i() < 0.5 ? -1 : 1,
            skill: P(1 - (s.id - 1) * 0.135 + e * 0.035),
          };
        });
      }
      steer(e) {
        this.phase === 'finish' || !e || (this.player.lane = P(this.player.lane + Math.sign(e), -2, 2));
      }
      jump() {
        this.phase === 'race' && this.player.height <= 0.12 && (this.jumpBuffer = 0.17);
      }
      get next() {
        return this.track.obstacles[this.player.gate];
      }
      get remaining() {
        return Math.max(0, this.track.length - this.player.d);
      }
      get standings() {
        return this.pack
          .slice()
          .sort((e, d) =>
            e.finish && d.finish ?
            e.finish - d.finish :
            e.finish ?
            -1 :
            d.finish ?
            1 :
            d.d - e.d || e.id - d.id,
          );
      }
      leap(e) {
        return e.leapCooldown > 0 || e.rattle > 0.31 || e.height > 0 ?
          !1 :
          ((e.vy = e.horse.leap),
            (e.leapCooldown = jd(e) + 0.19),
            e.id || ((this.jumpBuffer = 0), this.events.push('jump')),
            !0);
      }
      plan(e, d) {
        let a = this.track.obstacles[e.gate],
          s = a ? a.at - e.d : 1 / 0;
        if (a && s < 40 && d.checked !== e.gate) {
          d.checked = e.gate;
          let o = P(0.56 + 0.24 * d.skill + 0.06 * this.index, 0, 0.992);
          d.leapAt = d.rng() < o ? 0.38 + 0.26 * d.rng() : -1;
        }
        if (this.elapsed >= d.nextThink) {
          d.nextThink = this.elapsed + 0.23 + d.rng() * 0.28;
          let o = -1 / 0,
            r = this.track.shoes[e.shoe];
          for (let l = -2; l <= 2; l++) {
            let c = -0.7 * Math.abs(l - e.lane) -
              0.4 * Math.abs(l - pd(e.x)) +
              0.18 * l * d.turn +
              d.rng() * 0.48;
            (r &&
              r.at - e.d < 43 &&
              r.at - e.d > 5 &&
              l === r.lane &&
              (c += (e.id === 1 ? 4.4 : e.id === 2 ? 2.1 : 1.6) * d.skill),
              a && s < 31 && s > 4 && !Ze(a, l * F) && (c -= d.leapAt < 0 ? 2.3 : 0.5));
            for (let h of this.pack) {
              if (h === e || h.finish) continue;
              let f = h.d - e.d;
              f < -4 ||
                f > 18 ||
                ((Math.abs(h.x - l * F) < 1.45 || h.lane === l) &&
                  (Math.abs(f) < Ke + 0.9 ?
                    (c -= 12) :
                    f > 0 && (c -= P(1 + (e.speed - h.speed) * 0.55, 0.5, 4) * (1 - f / 21))));
            }
            c > o && ((o = c), (d.aim = l));
          }
          (e.height < 0.07 && s > 5 && (e.lane = d.aim),
            !d.willing && e.energy > 64 + d.rng() * 16 && (d.willing = !0),
            e.energy < 12 + d.rng() * 13 && (d.willing = !1));
        }
        a && s < e.speed * d.leapAt && !Ze(a, e.x) && e.height === 0 && this.leap(e);
        let i = this.track.length - e.d,
          n = (this.elapsed + d.offset) % (11.2 - d.skill);
        return (
          i < e.energy * 1.34 || (d.willing && (e.id === 1 || n < 5.8 + d.skill + this.index * 0.5))
        );
      }
      move(e, d) {
        let a = e.horse,
          s = e.d,
          i = this.brains[e.id];
        ((e.recovery = ke(e.recovery)),
          (e.kick = ke(e.kick)),
          (e.rattle = ke(e.rattle)),
          (e.landed = ke(e.landed)),
          (e.leapCooldown = ke(e.leapCooldown)),
          (e.wet = ke(e.wet)));
        let n = e.height <= 0,
          o = e.lane * F - e.x,
          r = (n ? 10.7 : 4.6) * a.handling,
          l = P(o * r * r - 2 * r * e.vx, -39, 39);
        e.vx = P(e.vx + l * J, -6.95, 6.95);
        let c = -2 * F,
          h = 2 * F,
          f = 1e-7;
        if (!this.trial)
          for (let V of this.pack)
            V === e ||
            V.finish ||
            Math.abs(V.d - s) >= Ke - f ||
            (V.x > e.x ? (h = Math.min(h, V.x - It)) : (c = Math.max(c, V.x + It)));
        let L = e.x + e.vx * J;
        ((e.x = P(L, c, h)), Math.abs(e.x - L) > f && (e.vx = 0), (e.blocked = !1), (e.draft = !1));
        let u = 1 / 0,
          $ = 1 / 0;
        if (!this.trial)
          for (let V of this.pack) {
            if (V === e || V.finish || Math.abs(V.x - e.x) >= It - f) continue;
            let Ce = V.d - s;
            if (Ce <= 0 || Ce >= 13) continue;
            ((e.draft = !0), ($ = Math.min($, Math.max(0, Ce - Ke))));
            let td = V.speed + Math.max(0, Ce - Ke - 0.19) * 2.6;
            (td < e.speed + 1.2 && Ce < Ke + 1.3 && (e.blocked = !0), (u = Math.min(u, td)));
          }
          (e.spent && e.energy >= 30 && (e.spent = !1),
            (e.pushing = d && !e.spent && e.rattle < 0.15),
            e.pushing ?
            ((e.energy = Math.max(0, e.energy - J * a.drain * (e.draft ? 0.64 : 1))),
              (e.recovery = 0.27),
              e.energy <= 0 && ((e.spent = !0), e.id || this.events.push('tired'))) :
            e.recovery ||
            (e.energy = Math.min(100, e.energy + J * a.recharge * (e.draft ? 1.36 : 1))));
        let U = (this.track.rise(s + 1) - this.track.rise(s - 1)) * 0.5,
          m = (this.track.bend(s + 4) - 2 * this.track.bend(s) + this.track.bend(s - 4)) / 16,
          b = e.pushing ? a.sprint : a.cruise - (e.spent ? 1.65 : 0),
          H =
          e.id === 1 ?
          0.956 + this.index * 0.016 :
          e.id ?
          0.925 + this.index * 0.032 - (1 - i.skill) * 0.103 :
          1,
          S = (b + K(e.kick / 0.9) * 2.35) * H - 6 * U - Math.abs(e.vx) * 0.144,
          y = Math.min(u, S * (1 - K(e.rattle / 0.65) * 0.62)),
          O = e.speed < 9 ? 6.6 : e.pushing ? 4.95 : 3.6,
          W = P((y - e.speed) * 2.4, -(e.blocked ? 14 : 7.2), O);
        e.speed = Math.max(0, Math.min(u, e.speed + J * W));
        let z = J * e.speed * P(1 + e.x * m, 0.95, 1.05);
        ((e.d += Math.min(z, $)),
          (e.stride += J * (n ? e.speed / (3.9 + 0.18 * e.speed) : 0.52)),
          (!n || e.vy > 0) &&
          ((e.height += J * (e.vy - 0.5 * it * J)),
            (e.vy -= it * J),
            e.height <= 0 &&
            ((e.height = 0), (e.vy = 0), (e.landed = 0.26), e.id || this.events.push('land'))));
        let A = this.track.obstacles[e.gate];
        if (A && e.d >= A.at && (e.gate++, !Ze(A, e.x)))
          if (e.height >= A.height)
            (e.clean++, (e.kick = Math.max(e.kick, 0.67)), e.id || this.events.push('clean'));
          else {
            (e.misses++, (e.chain = 0));
            let V = A.kind === 'water';
            ((e.speed *= V ? 0.66 : 0.5),
              (e.rattle = V ? 0.4 : 0.72),
              V && (e.wet = 1.11),
              (e.kick = 0),
              e.id || this.events.push(V ? 'splash' : 'hit'));
          }
        let ae = this.track.shoes[e.shoe];
        if (ae && e.d >= ae.at)
          if ((e.shoe++, Math.abs(e.x - ae.lane * F) <= 0.97)) {
            (e.collected++, e.chain++);
            let V = e.chain % 3 === 0;
            ((e.energy = Math.min(100, e.energy + (V ? 22 : 13))),
              (e.kick = Math.max(e.kick, V ? 1.87 : 0.7)),
              e.id || this.events.push(V ? 'streak' : 'shoe'));
          } else e.chain = 0;
        e.d >= this.track.length &&
          ((e.finish = this.elapsed - (J * (e.d - this.track.length)) / (e.d - s)),
            e.id || ((this.phase = 'finish'), this.events.push('finish')));
      }
      step() {
        if (this.phase === 'finish') return;
        if (((this.elapsed = ++this.ticks * J - tt), this.elapsed <= 0)) {
          this.elapsed === 0 &&
            ((this.phase = 'race'), this.events.push('start'), this.trace.write(this.player, 0));
          return;
        }
        let e = this.player;
        this.jumpBuffer > 0 && (this.leap(e), (this.jumpBuffer = ke(this.jumpBuffer)));
        for (let a of this.pack)
          a.finish ||
          (a.id && this.trial ?
            ve.read(this.trial, this.elapsed, a) :
            this.move(a, a.id ? this.plan(a, this.brains[a.id]) : this.boost));
        this.trace.write(e, this.ticks - Math.round(tt / J));
        let d =
          1 +
          this.pack.reduce(
            (a, s) =>
            a + +(s !== e && (s.finish ? !e.finish || s.finish < e.finish : !e.finish && s.d > e.d)),
            0,
          );
        (d < this.rank &&
          this.elapsed > 2 &&
          this.elapsed > this.passes &&
          !e.finish &&
          (this.events.push('pass'), (this.passes = this.elapsed + 1)),
          (this.rank = d),
          !this.wasFinal && this.remaining < 100 && ((this.wasFinal = !0), this.events.push('last')));
      }
    };
  var B = '#15242d';

  function T(t, e, d, a) {
    ((t.lineWidth = d), p(t, e, a, !1));
  }

  function I(t, e, d, a = '', s = 1.2) {
    let i = new Path2D(e);
    ((t.fillStyle = d), t.fill(i), a && ((t.strokeStyle = a), (t.lineWidth = s), t.stroke(i)));
  }

  function R(t, e, d, a, s, i) {
    ((t.fillStyle = e), t.fillRect(d, a, s, i));
  }

  function fe(t, e, d, a, s) {
    let i = t.createRadialGradient(e, d, 0, e, d, a);
    (i.addColorStop(0, s),
      i.addColorStop(1, s.slice(0, 7) + '00'),
      (t.fillStyle = i),
      t.fillRect(e - a, d - a, a * 2, a * 2));
  }
  var Z = '#101c28',
    Xe = '#ffce69',
    gt = '#ffedbc',
    Qa = [
      ['#402227', '#77311f', '#b95224', '#f9a84e', '#16232c', '#40505a'],
      ['#131c29', '#23333e', '#435964', '#a8bdba', '#101827', '#435364'],
      ['#615c60', '#9c9e9a', '#dedac3', '#ffedbf', '#293542', '#778188'],
      ['#542829', '#a34727', '#d57437', '#ffcd6d', '#572823', '#c26536'],
      ['#413432', '#825a3c', '#cd9c61', '#ffe395', '#242330', '#554948'],
      ['#433846', '#6a5660', '#927675', '#ecbc83', '#2d2733', '#66555f'],
    ],
    St = [
      ['#76191d', '#c32b18', '#ff5926', '#ffcf5e'],
      ['#15273b', '#23527e', '#4d88a2', '#cee4de'],
      ['#23403b', '#196553', '#4b9970', '#ffce72'],
      ['#623623', '#bd7420', '#ebad40', '#fff0bf'],
      ['#45283b', '#74354c', '#bc5762', '#fbd09a'],
      ['#233846', '#a99579', '#ecd4a3', '#523e30'],
    ],
    Td = new Map();

  function j(t, e, d, a = '', s = 1.6) {
    let i = Td.get(e);
    (i || ((i = new Path2D(e)), Td.set(e, i)),
      (t.fillStyle = d),
      t.fill(i),
      a && ((t.strokeStyle = a), (t.lineWidth = s), t.stroke(i)));
  }

  function Hd(t, e, d, a, s, i, n, o, r) {
    let l = a - e,
      c = s - d,
      h = Math.max(0.01, Math.hypot(l, c)),
      f = c / h,
      L = -l / h,
      u = e - f * i,
      $ = d - L * i,
      U = a - f * n,
      m = s - L * n;
    (p(t, Z, [u, $, e + f * i, d + L * i, a + f * n, s + L * n, U, m]),
      p(t, o, [
        u + 1,
        $ + 1,
        e + f * (i - 1.8),
        d + L * (i - 1.8),
        a + f * (n - 1),
        s + L * (n - 1),
        U + 1,
        m,
      ]),
      p(t, r, [u + 1, $, e - f * i * 0.39, d - L * i * 0.39, U + 1, m, U, m]));
  }

  function Rd(t, e, d, a, s, i, n, o, r, l) {
    let c = (a ? 0 : 2) + (d < 0 ? 0 : 1),
      h = E(s - at[c], 1),
      f = 0.255,
      L = P((h - f) / (1 - f)),
      u = Math.sin(L * Math.PI),
      $ = i * (h < f ? Y(-1, 1, h / f) : Math.cos(Math.PI * L)),
      U = P(u * i + o * 1.25),
      m = d * (a ? 19 : 13) + r * (a ? 0 : 12),
      b = (a ? -84 : -98) + n,
      H = m + d * (i * (3 + 5 * $) - 2.5 * U) + r * (a ? -8 : 15),
      S = (a ? -6 : -29) + $ * (a ? 12 : 10) - U * (a ? 22 : 29) + o * (a ? 3 : -5),
      y = Y(m, H, 0.57) + d * (a ? 3 : 5) + d * U * 2,
      O = Y(b, S, 0.53) + U * (a ? 8 : -8) + $ * 3,
      W = a ? e[1] : e[0],
      z = a ? e[2] : e[1];
    (Hd(t, m, b, y, O, a ? 13 : 10, 6.2, W, z), D(t, Z, y, O, 6.4, 6.2), D(t, W, y - 0.3, O, 5, 5));
    let A = H + d * 1.2,
      ae = S - 5 + U * 3;
    (Hd(t, y, O, A, ae, 5.3, 4.6, l ? '#ceb991' : e[0], l ? gt : e[2]),
      t.save(),
      t.translate(H, S),
      t.rotate(d * U * 0.16),
      j(t, 'M-4-6L4-6 6 2 4 6-5 6-6 1Z', Z),
      j(t, 'M-4-3L4-4-2-1-3 4Z', a ? '#91785c' : '#493a35'),
      U > 0.38 && j(t, 'M-4 1L0 3 4 1 3 5-4 5Z', '#756351'),
      t.restore());
  }

  function Ma(t, e, d, a, s, i) {
    (t.save(), t.transform(i, 0, 0, 1, 0, 0));
    let n = a * Math.sin(d + 1) * 5;
    (j(t, 'M-23-86Q-26-121 -4-147Q11-173 42-155L58-136Q33-110 30-72Z', e[1], Z, 3),
      j(t, 'M10-144Q25-166 42-152L49-139Q30-127 26-85L20-111 18-98Z', e[2]),
      j(t, 'M25-146Q40-152 47-142L30-129 28-116 27-135Z', e[3]),
      j(t, 'M13-157Q-18-160-26-117L-15-124-26-102-2-119 9-140 5-126 26-144 36-154Z', e[4], Z),
      t.translate(41, -147 + n - s * 8),
      t.rotate(0.02 + a * 0.082 * Math.sin(d) - s * 0.115),
      j(t, 'M-7-4Q-18-12-13-31Q0-23 1-11Z', e[2], Z, 2.6),
      j(t, 'M-6-10-12-27-4-17Z', e[3]),
      j(
        t,
        'M-12-4Q-7-19 10-14L17-28Q22-16 16-9L20 0 31 15 31 22 27 26 17 26 7 17Q-9 19-12-4Z',
        e[2],
        Z,
        2.7,
      ),
      j(t, 'M-8-8L1-13 10-10 15-20 13-7 19 8 27 18 16 20 3 12-4 18-6 1Z', e[1]),
      j(t, 'M10-10 17-22 13-6 21 5 16 4Z', e[3]),
      j(t, 'M-15 2Q-18-17-8-17L6-14-4-7 -2-1-8-5-9 9Z', e[4]),
      j(t, 'M14-2 18-1 16 2 12 1ZM22 17 30 16 31 22 28 25 19 24 13 21Z', Z),
      T(t, Z, 4, [-7, -10, 10, -5, 18, 19, 28, 13]),
      T(t, '#da5e21', 1.8, [-7, -10, 10, -5, 18, 19, 28, 13]),
      D(t, Xe, 9, -6, 2.35, 2.35),
      D(t, Xe, 17, 17, 2.7, 2.7),
      T(t, Z, 2, [17, 18, 9, 26, -7, 35, -22, 29]),
      T(t, '#f6b151', 0.95, [17, 19, 8, 27, -6, 36, -23, 29]),
      t.restore());
  }

  function Ba(t, e, d, a, s, i, n, o) {
    let r = s * Math.sin(a - 0.8),
      l = s * 0.06 + i * 0.11;
    (t.save(),
      t.translate(d * 4, -108 + r * 2.8 - i * 3),
      t.rotate(0.072 * d + Math.sin(a) * 0.018 * s),
      t.scale(1, 1 - l));
    for (let h of [-1, 1])
      (t.save(),
        t.scale(h, 1),
        t.translate(0, -r * 1.45),
        j(t, 'M9-8Q30-14 42 9L41 31 32 37 18 28Z', '#263846', Z, 2),
        j(t, 'M25-4L36 4 39 18 34 13 36 22 27 12 36 28 30 26 21 7Z', '#52616a'),
        j(t, 'M33 28 42 23 40 47 46 53 41 58 31 56 32 42Z', '#49272a', Z, 2),
        j(t, 'M36 30 42 28 37 43 36 52 33 52Z', '#ba6434'),
        T(t, Xe, 1.55, [37, 16, 44, 31, 46, 55, 39, 59, 32, 57]),
        t.restore());
    for (let h of [-1, 1])
      (t.save(),
        t.scale(h, 1),
        t.translate(0, d * h * 2.5),
        j(t, 'M15-55Q30-56 36-41L44-23 37-13 27-12 17-29Z', '#bc7c4e', Z, 2.5),
        j(t, 'M21-49 29-49 35-38 30-40 38-31 37-26 42-23 36-16 27-18Z', gt),
        j(t, 'M31-39L36-31 31-33 34-27 28-30 28-18 23-30Z', '#e2a660'),
        j(t, 'M41-24 35-24 41-22 35-17 31-18 38-14 45-23Z', Z),
        t.restore());
    if (
      (j(t, 'M-25-48-12-56 14-55 25-48 22-24 18-9 22 0-23 0-18-13Z', e[1], Z, 2.7),
        j(t, 'M-24-48-14-53-19-39-14-15-20-9Z', e[2]),
        j(t, 'M13-54 24-48 19-28 18-15 13-7-12-6 15-17 13-31 18-40Z', e[0]),
        T(t, e[3], 1.6, [-17, -52, -20, -43, -14, -15, 14, -15, 20, -43, 17, -52]),
        T(t, e[3], 1, [-13, -53, -17, -43, -12, -18, 12, -18, 17, -43, 13, -53]),
        n)
    )
      (j(t, 'M0-44 11-34 0-23-11-34ZM0-40-6-34 0-28 6-34Z', e[3]), j(t, 'M0-39 6-34 0-29-6-34Z', e[1]));
    else {
      for (let h of [-1, 1])
        (t.save(),
          t.scale(h, 1),
          j(
            t,
            'M0-39 3-44 7-43 5-42 6-40 3-41 2-37Q7-40 13-42L11-38 8-36 13-37 10-34 6-33 10-31 5-31 4-33 2-29 6-26 3-26 4-23 0-26Z',
            e[3],
          ),
          t.restore());
      j(t, 'M-3-36H3V-31L0-29-3-31Z', e[0]);
    }
    (j(t, 'M-21-11Q0-7 21-11L23 1-23 2Z', '#9a301e', Z, 2),
      j(t, 'M-22-10Q-4-5 22-9L21-5-15-5Z', '#f47433'),
      T(t, Xe, 1.3, [-21, -3, -10, -2, 19, -4]));
    let c = 4 * Math.sin(a + 1) * s + Math.sin(o * 3) * 3;
    (p(t, Z, [-13, -9, -34, -7 + c, -53 - s * 13, 4 + c, -42, 6 + c, -50, 12 + c, -26, 9, -12, 2]),
      p(t, e[1], [-14, -7, -33, -5 + c, -47 - s * 13, 3 + c, -37, 4 + c, -45, 10 + c, -27, 7, -13, 0]),
      p(t, e[2], [-16, -7, -35, -5 + c, -47 - s * 12, 3 + c, -34, -1 + c]),
      t.translate(d * 3, -60 + r * 0.67),
      t.rotate(-d * 0.07),
      j(t, 'M-15 3L-10-1 11-1 15 4 11 11-12 10Z', gt, Z, 1.6),
      j(t, 'M-13-11L12-11 10 3 0 7-11 2Z', '#a75230', Z),
      D(t, '#eea359', -12, -6, 3.4, 5.6),
      D(t, '#c46b40', 12, -6, 3.4, 5.6),
      j(t, 'M-13-16 13-15 11-5 14 1 8-1 11 5 6 3 5 7 1 4-5 7-4 3-12 6-9 0-15 2-11-5Z', Z),
      j(t, 'M-11-10L-3-8-8-1-7-6-11-3ZM3-9L9-8 7-2Z', '#40505c'),
      j(t, 'M-15-12-14-23Q0-29 14-23L15-12Q3-7-15-12Z', Z, Z, 1.5),
      j(t, 'M-14-22Q0-27 14-22L12-18Q0-15-14-19Z', n ? e[1] : '#ed3920'),
      j(t, 'M-13-22Q-5-25 8-23L-6-22-13-20Z', Xe),
      T(t, '#615142', 1.2, [-12, -16, -2, -14, 12, -16]),
      t.restore());
  }

  function Vt(t, e, d, a, s, i, n, o) {
    let r = Qa[e.coat],
      l = E(e.stride, 1),
      c = l * _,
      h = P(e.speed / 10),
      f = Math.sin(i * 2.2 + e.id),
      L = K(e.height / 0.93),
      u = e.landed * Math.sin(e.landed * 12),
      $ =
      (Math.sin(c - 1.3) * 4.2 + 1.2 * Math.sin(c * 2)) * h +
      f * (1 - h) * 1.4 +
      u * 32 +
      e.rattle * Math.sin(i * 42) * 5,
      U = h * Math.sin(c + 0.5) * 0.032 + o * 0.057;
    (t.save(), t.translate(d, a), t.scale(s, s), (t.lineJoin = 'round'));
    for (let S of [-1, 1]) Rd(t, r, S, !1, l, h, $, L, o, !1);
    (t.save(),
      t.translate(o * 4, $),
      Ma(t, r, c, h, L, n),
      j(t, 'M-29-72Q-38-125 0-126Q39-126 29-72Z', r[0], Z, 2.3),
      j(t, 'M-35-113Q-4-123 34-112L37-68 23-57-28-59-38-67Z', '#8b2d21', Z, 2.7),
      T(t, Xe, 2, [-33, -105, -34, -69, -24, -62, 23, -62, 34, -69, 33, -104]),
      Ba(t, St[e.id], o, c, h, L, e.id, i),
      t.restore());
    for (let S of [-1, 1]) Rd(t, r, S, !0, l, h, $, L, o, S === -1 || e.coat === 2);
    (t.translate(o * 2, $ - 81),
      t.rotate(U),
      j(
        t,
        'M-33 1Q-36-17-24-28Q-16-35 0-31Q19-35 27-25Q37-15 33 7L28 21 25 31 17 34 9 22 0 17-11 23-17 33-26 30-29 18Z',
        r[1],
        Z,
        3,
      ),
      j(t, 'M-32 7Q-34-27-10-28L-2-23-7-9-11-6-15 12-16 1-21 18-25 9-27 17Z', r[2]),
      j(t, 'M-31 3Q-29-20-17-24L-10-22-22-16-19-15-27-10-29 6Z', r[3]),
      j(t, 'M4-27Q24-32 30-12L25-17 28-7 17-14 11 0 6-7Z', r[2]),
      j(
        t,
        'M7-17L16-13 10-3 17 7 26 2 31-10 31 3 24 24 18 31 14 22 0 12-13 20-11 6-20-3-11 1-6-14Z',
        r[0],
      ),
      j(t, 'M-26-26Q-21-32-1-30Q19-34 27-26L22-22Q-3-28-21-21Z', '#693023', Z, 1.9),
      T(t, '#e69541', 1.7, [-22, -26, -3, -29, 20, -26]));
    let b =
      Y(Math.sin(i * 3.3 + e.id) * 5, Math.sin(c - 0.7) * 8, h) -
      o * 21 +
      9 * Math.sin(i * 2.25 + e.id) +
      L * 12,
      H = 62 - 14 * h - L * 23 + 4 * Math.cos(c) * h;
    (t.beginPath(),
      t.moveTo(-9, -12),
      t.bezierCurveTo(-11, 12, b - 4, H - 18, b - 18, H + 3),
      t.lineTo(b - 7, H - 4),
      t.lineTo(b - 11, H + 9),
      t.quadraticCurveTo(b + 7, H + 3, b + 9, H - 13),
      t.lineTo(b + 8, H),
      t.bezierCurveTo(b + 21, H - 23, 10, 10, 9, -11),
      t.quadraticCurveTo(2, -21, -9, -12),
      (t.fillStyle = r[4]),
      t.fill(),
      (t.strokeStyle = Z),
      (t.lineWidth = 2.3),
      t.stroke(),
      t.beginPath(),
      t.moveTo(-7, -8),
      t.bezierCurveTo(-5, 10, b + 5, H - 23, b - 8, H - 4),
      t.bezierCurveTo(b + 12, H - 24, 3, 13, -2, -9),
      (t.fillStyle = r[5]),
      t.fill(),
      t.beginPath(),
      t.moveTo(5, -9),
      t.bezierCurveTo(4, 16, b + 17, H - 23, b + 3, H - 1),
      (t.strokeStyle = r[5]),
      (t.lineWidth = 1.3),
      t.stroke(),
      t.restore());
  }
  var le = [{
        sky: ['#89b9bb', '#ecd29d', '#ffe3a3', '#ffb673'],
        sun: ['#fff2be', '#ffdb7799'],
        pine: ['#193034', '#435640', '#9a8740'],
        ridges: [
          ['#aa9283', '#ddc997', '#998675', '#ffdfa0'],
          ['#70858a', '#bdb792', '#4c6b76', '#ead9ac'],
          ['#415e65', '#90926a', '#344956', '#ebc784'],
          ['#384e41', '#6e773f', '#283f3b', '#b29848'],
        ],
        field: '#948341',
        light: '#d9ad50',
        shade: '#656631',
        road: '#c6894d',
        sand: '#e6b46f',
        rut: '#9c603b',
        hot: '#ffd988',
        cold: '#754931',
        rock: ['#42393a', '#847566', '#ffd78a'],
      },
      {
        sky: ['#4a797f', '#ecb07d', '#ffcd87', '#ec6b48'],
        sun: ['#ffedac', '#ffab4eb4'],
        pine: ['#142931', '#2e4842', '#a37d46'],
        ridges: [
          ['#be7c68', '#f8b56c', '#97585b', '#f9c58e'],
          ['#815966', '#d18a5a', '#704656', '#f29e61'],
          ['#3e515b', '#907761', '#304451', '#dc9158'],
          ['#293c3f', '#566344', '#1b3336', '#b08846'],
        ],
        field: '#57613a',
        light: '#b58d42',
        shade: '#344b3e',
        road: '#a96045',
        sand: '#d88c55',
        rut: '#874732',
        hot: '#ffce76',
        cold: '#643b32',
        rock: ['#29283a', '#6e5d58', '#ffbd72'],
      },
      {
        sky: ['#08152b', '#1a3754', '#598197', '#d39375'],
        sun: ['#fff3cc', '#a5f1ff68'],
        pine: ['#0c1c2a', '#203d4b', '#628795'],
        ridges: [
          ['#4b6880', '#7799aa', '#354e6e', '#b1c7ca'],
          ['#314666', '#54728b', '#273f59', '#9cbdce'],
          ['#23364f', '#40536c', '#1d2c42', '#88abc3'],
          ['#182c3d', '#2b4950', '#152334', '#5d7e82'],
        ],
        field: '#284145',
        light: '#526765',
        shade: '#182d34',
        road: '#47505e',
        sand: '#697380',
        rut: '#363d50',
        hot: '#b9bdba',
        cold: '#232c41',
        rock: ['#162130', '#3b4a59', '#809ba5'],
      },
      {
        sky: ['#685e80', '#ed8973', '#ffcd88', '#fff0b2'],
        sun: ['#fff6ce', '#ffa859bd'],
        pine: ['#231e31', '#473644', '#c47a48'],
        ridges: [
          ['#d4775b', '#edac74', '#a65c58', '#ffe7a6'],
          ['#955060', '#d77d61', '#784455', '#ffd893'],
          ['#564356', '#ac6052', '#463149', '#ed8e55'],
          ['#45333c', '#774b43', '#321e30', '#ce7c44'],
        ],
        field: '#996137',
        light: '#e68e3e',
        shade: '#613f35',
        road: '#b66643',
        sand: '#e79957',
        rut: '#924632',
        hot: '#ffca77',
        cold: '#682f2a',
        rock: ['#432333', '#88504b', '#ffae5d'],
      },
    ],
    rt = class {
      layers = [];
      width;
      index;
      constructor(e, d) {
        this.index = e;
        let a = le[e],
          s = Q(678 + e),
          i = (this.width = Math.ceil(Math.max(1340, d * 1e3 + 710))),
          n = Math.min(1.25, 3840 / i),
          o = ne(i, 480, n);
        if ((me(o, i, 480, a.sky, 14 + e, e === 2 ? 0.12 : 0.33), e === 2))
          for (let l = 0; l < 410; l++) {
            let c = s() * i,
              h = s() * 303;
            ((o.globalAlpha = 0.25 + 0.68 * s()),
              D(o, '#fff5d5', c, h, s() * 1.9 + 0.41, 1.16),
              l % 26 === 0 && (R(o, '#ffebc8', c - 4, h, 8, 0.86), R(o, '#ffebc8', c, h - 4, 0.9, 8)));
          }
        o.globalAlpha = 1;
        let r = i / 2 + P(d * 164, 66, 335) * (e === 1 ? -1 : 1);
        (be(o, r, [168, 203, 147, 219][e], e === 2 ? 36 : e === 3 ? 82 : 59, a.sun[0], a.sun[1]),
          this.layers.push(o.canvas));
        for (let l = 0; l < 4; l++) {
          let c = ne(i, 480, n),
            h = [225, 259, 300, 353][l],
            f = [],
            L = Math.ceil(i / 92);
          for (let $ = 0; $ <= L; $++) {
            let U = ($ * i) / L,
              m = (s() - 0.55) * [91, 94, 56, 22][l],
              b = Math.cos((U - i * 0.5) * 0.013) * [13, 26, 15, 7][l];
            f.push([U, h + m + b]);
          }
          let u = ee(f, l < 2 ? 57 : 28, 1881 + l + e);
          if ((Le(c, u, 483, a.ridges[l], 491 + l + e), l === 2)) {
            for (let $ = 0; $ < i / 6; $++) {
              let U = s() * i;
              C(c, U, q(u, U) + 4, s() * 14 + 4, a.ridges[l][2], s, a.ridges[l][1]);
            }
            for (let $ of [-1, 1]) {
              let U = i * 0.5 + $ * P(d * 274, 171, 840);
              De(c, U, q(u, U) + 19, 0.48 + e * 0.017, e === 2);
            }
          }
          if (l === 3)
            for (let $ = 0; $ < i / 3; $++) {
              let U = s() * i;
              C(c, U, q(u, U) + 11, 12 + s() * 29, a.pine[0], s, a.pine[1]);
            }
          this.layers.push(c.canvas);
        }
      }
      paint(e, d, a, s, i) {
        let n = a / 1e3;
        for (let o = 0; o < this.layers.length; o++) {
          let r = P(s, -0.81, 0.81) * (166 + o * 57);
          e.drawImage(
            this.layers[o],
            d * 0.5 - (this.width * 0.5 + r) * n,
            Math.min(-1, i - 4) + o * i * 0.14,
            this.width * n,
            a * 0.481,
          );
        }
      }
    },
    Za = '#423136';

  function Ja(t, e, d, a) {
    let s = St[e % 6],
      i = a ? '#be9f7b' : '#ffe2a7';
    (D(t, '#0c14296b', 0, 0, 27, 4),
      p(t, B, [-12, -42, 12, -42, 12, 0, 2, 0, 0, -24, -5, 0, -16, 0, -11, -4]),
      p(t, '#33404a', [-10, -35, 9, -36, -2, -23, 0, -30, -9, -18]));
    for (let n of [-1, 1]) {
      let o = (e + d + (n < 0 ? 1 : 0)) % 3 === 0,
        r = n * (o ? 18 : 14),
        l = o ? -79 : -42,
        c = [9 * n, -57, 17 * n, -49 - (o ? 11 : 0), r, l];
      (T(t, B, 9, c), T(t, i, 5, c), D(t, '#d68a4e', r, l, 3.7, 5));
    }
    (p(t, B, [-14, -60, 0, -64, 15, -61, 10, -34, -12, -34]),
      p(t, s[1], [-12, -58, 0, -61, 12, -59, 8, -37, -9, -37]),
      T(t, s[3], 1.6, [-9, -58, -6, -39, 4, -39, 7, -58]),
      R(t, '#a62c18', -11, -40, 22, 5),
      R(t, B, -9, -75, 18, 14),
      R(t, '#ba6133', -7, -72, 13, 10),
      p(t, '#eea25c', [-8, -71, -2, -69, -3, -63, -7, -65]),
      R(t, B, -10, -78, 20, 7),
      R(t, '#d9401f', -9, -78, 17, 3));
  }
  var nt = class {
      ink = new Map();
      index;
      constructor(e) {
        this.index = e;
      }
      get(e, d) {
        let a = e + d,
          s = this.ink.get(a);
        if (s) return s;
        let i = Q(d * 14 + 155),
          n = le[this.index],
          o = this.index === 2,
          r = ne(260, 260, e === 'pine' || e === 'cottage' ? 1.4 : 1);
        if ((r.translate(130, 233), e === 'pine')) {
          D(r, '#08142250', 9, 0, 91, 12);
          for (let l = 0; l < 4; l++) C(r, (i() - 0.5) * 161, 6, 67 + i() * 92, n.pine[0], i, n.pine[1]);
          C(r, 0, 5, 216, n.pine[0], i, n.pine[1]);
          for (let l = 0; l < 17; l++) {
            let c = -176 + i() * 128;
            p(r, n.pine[2], [-31 - c * 0.13, c, -42 - c * 0.14, c + 21, -12, c + 9, -22, c + 10]);
          }
        } else if (e === 'tree') {
          (D(r, '#0b192457', 0, -1, 92, 13),
            T(r, B, 19, [-3, 1, 3, -112, -24, -164]),
            T(r, Za, 13, [-6, 1, 1, -91, 40, -143]),
            T(r, n.rock[2], 4, [-10, 1, -7, -86, -31, -143]),
            T(r, B, 9, [-2, -46, -41, -96, -56, -112]));
          for (let l = 0; l < 92; l++) {
            let c = _ * i(),
              h = Math.sqrt(i()),
              f = Math.cos(c) * h * 84,
              L = -141 + Math.sin(c) * h * 55,
              u = (f + L + 139) / 121,
              $ = u > 0.36 ? n.pine[0] : u > -0.09 ? n.pine[1] : n.shade;
            (D(r, $, f, L, 12 + 18 * i(), 9 + 17 * i(), i() - 0.5),
              u < -0.13 &&
              p(r, u < -0.58 ? n.light : n.field, [
                f - 16,
                L,
                f - 12,
                L - 11,
                f + 1,
                L - 18,
                f + 11,
                L - 14,
                f - 2,
                L - 9,
                f + 3,
                L - 6,
              ]));
          }
        } else if (e === 'rock' || e === 'bigrock') {
          D(r, '#0a162451', 12, 0, 105, 12);
          for (let l = 0; l < 10; l++) {
            let c = (i() - 0.5) * 137 - 23;
            ce(r, c, 4, 31 + i() * 55, (1 - Math.abs(c) * 0.005) * i() * 90 + 24, n.rock, i);
          }
          if (e === 'bigrock') {
            let [l, c, h] = n.rock;
            (I(r, 'M-112 2L-89-74-61-87-49-142-8-174 21-166 43-157 50-133 68-114 77-73 110-16 93 1Z', l),
              I(r, 'M-111-6L-88-74-61-87-49-142-8-174 18-162 4-153-22-98-11-110-46-45-83-12-69-64Z', c),
              I(r, 'M-49-142L-8-174 21-166 43-157 22-156 1-158-35-134-50-110-42-133Z', h),
              I(r, 'M17-157L36-155 6-121 0-88-17-71 1-127-17-118Z', c),
              I(r, 'M-89-75L-56-89-41-84-62-78-78-55Z', h),
              I(r, 'M42-141L68-114 75-80 64-89 54-120 44-119 29-108Z', c));
            for (let f = 0; f < 20; f++) {
              let L = i() * 59 - 41,
                u = -130 + i() * 78;
              p(r, f % 3 ? l : c, [L, u, L + 5, u - 3, L - i() * 19, u + 32]);
            }
            for (let f = 0; f < 11; f++) {
              let L = -115 + i() * 183;
              ce(r, L, 6, 21 + i() * 39, 11 + i() * 47, n.rock, i);
            }
            C(r, 64, 7, 74 + i() * 77, n.pine[0], i, n.pine[1]);
          }
        } else if (e === 'thicket') {
          D(r, '#1e1a2144', 2, 1, 110, 10);
          for (let l = 0; l < 75; l++) {
            let c = (i() - 0.5) * 212,
              h = -(i() * 58 + 25) * (1 - Math.abs(c) * 0.0052);
            (p(r, l % 2 ? n.shade : n.field, [c - 12, 4, c - 17 + i() * 28, h, c + 6, 4]),
              l % 3 === 0 && p(r, n.light, [c - 14, 2, c + 5, h - 9, c - 5, -7]),
              l % 4 === 0 && D(r, l % 12 ? '#c92e1a' : n.hot, c, h, 5, 3.6));
          }
        } else if (e === 'cottage') {
          (D(r, '#111d284f', 4, 3, 113, 16),
            C(r, -71, 9, 184, n.pine[0], i, n.pine[1]),
            ue(r, 6, 4, 4, o));
          for (let l = 0; l < 5; l++) ce(r, -78 + i() * 159, 6, 20 + i() * 25, 12 + i() * 13, n.rock, i);
          o && fe(r, -30, -49, 68, '#ff9c4166');
        } else if (e === 'crowd')
          for (let l = 0; l < 4; l++)
            (r.save(),
              r.translate((l - 1.5) * 57, 4 - i() * 9),
              r.scale(1.26, 1.17 + i() * 0.3),
              Ja(r, l + d, d, o),
              r.restore());
        else
          e === 'lamp' ?
          (R(r, B, -6, -104, 12, 108),
            R(r, '#976038', -5, -103, 3, 106),
            I(r, 'M-7-98L-17-132H17L7-98Z', B),
            I(r, 'M-10-126Q-28-149-7-169L-4-153Q6-167 1-187Q32-157 14-126Z', '#ee581c'),
            I(r, 'M-6-125Q-16-142-4-155L-1-144 7-166Q17-145 7-125Z', '#fff09c'),
            fe(r, 0, -142, 114, '#ff9e3990')) :
          e === 'post' ?
          (I(r, 'M-9 2L-12-141 0-150 9-140 11 3Z', B),
            R(r, '#9d5932', -8, -138, 9, 139),
            R(r, n.hot, -9, -141, 3, 141),
            R(r, '#b72517', -11, -138, 18, 33),
            R(r, Qd, -11, -116, 18, 7)) :
          (R(r, B, -5, -219, 10, 224),
            R(r, '#f1b665', -4, -216, 3.4, 216),
            D(r, B, 0, -220, 7, 7),
            D(r, '#efb650', -1, -222, 4, 4),
            I(
              r,
              'M5-212Q47-221 78-200L110-194 81-175 111-152Q69-163 42-155L6-152Z',
              '#aa231a',
              B,
              2.4,
            ),
            I(r, 'M6-212L43-213 16-209 13-156 6-153Z', '#f2782c'),
            I(
              r,
              'M8-208L38-211 12-205 12-157 8-156ZM16-189L37-190 37-204 45-204 45-190 65-188 65-180 45-181 45-161 37-161 37-181 16-180Z',
              Qd,
            ),
            I(r, 'M66-202L92-193 69-194 77-164 66-166Z', '#db3f1b'));
        return (this.ink.set(a, r.canvas), r.canvas);
      }
    },
    Qd = '#ffdf99';

  function Md(t) {
    let e = Q(828 + t.index),
      d = [];

    function a(s, i, n, o, r = Math.floor(e() * 3)) {
      d.push({
        at: s,
        x: i,
        kind: n,
        scale: o,
        variant: r
      });
    }
    for (let s of [-1, 1]) {
      for (let i = -12; i < t.length + 133; i += 3.4) {
        if (t.bridges.some(([o, r]) => o <= i && i <= r)) continue;
        let n = e();
        (e() < 0.78 && a(i, s * (6.25 + e() * 1.55), n < 0.37 ? 'rock' : 'thicket', 0.72 + e() * 1.53),
          e() < 0.64 &&
          a(i - 1.7, s * (8.2 + e() * 3.8), n < 0.32 ? 'bigrock' : 'thicket', 1.9 + e() * 3.1),
          e() < (t.index === 1 ? 0.66 : 0.31) &&
          a(i, s * (12 + e() * 9), e() < 0.68 ? 'pine' : 'tree', 5.1 + e() * 5.25),
          e() < 0.37 && a(i, s * (21 + e() * 22), e() < 0.55 ? 'pine' : 'bigrock', 6 + e() * 9),
          e() < 0.23 &&
          i >= 27 &&
          i < t.length - 30 &&
          a(
            i - 2,
            s * (8.2 + e() * 2.6),
            t.index === 1 ? 'pine' : e() < 0.25 ? 'cottage' : 'tree',
            3.7 + e() * 3.7,
          ));
      }
      for (let i = -4; i < t.length + 4; i += 4) {
        if (t.bridges.some(([r, l]) => r <= i && i <= l)) continue;
        let o = i < 13 || Math.abs(i - t.length) < 31 || Math.abs(i - 340) < 8;
        (o && a(i + 1, s * 8.1, 'crowd', 3.42 + e() * 0.28),
          i % 32 === 0 || (o && i % 12 === 0) ?
          a(i, s * 6.24, 'flag', 3.44, 0) :
          t.index === 2 && i % 12 === 0 ?
          a(i, s * 6.14, 'lamp', 2.9, 0) :
          (i % 8 === 0 || o) && a(i, s * 5.8, 'post', 1.39, 0));
      }
      a(t.length + 45, s * 9.8, 'cottage', 8.82, 0);
    }
    return d.sort((s, i) => i.at - s.at);
  }
  var ye = 152,
    ot = class {
      track;
      w;
      h;
      foot;
      horizon;
      q;
      unit;
      follow;
      pos = 0;
      side = 0;
      heading = 0;
      elev = 0;
      offset = 0;
      shift = 0;
      camera = 0;
      delta = 0;
      constructor(e, d, a, s) {
        ((this.track = e), (this.w = d), (this.h = a));
        let i = K((d / a - 0.67) / 0.7);
        ((this.foot = Math.min(a * (0.759 + 0.061 * i), Math.max(0.64 * a, s - 0.042 * a))),
          (this.horizon = a * (0.306 + 0.012 * i)),
          (this.q = Math.max(Math.min(d * 0.123, a * 0.143), Math.min(a * 0.12, d * 0.07))),
          (this.unit = P(Math.min(a * 0.00155, d * 0.00186), 0.41, 3.5)),
          (this.follow = 9.9 - 1.75 * i));
      }
      move(e, d, a, s) {
        let i = (this.pos = e.d);
        ((this.heading = (this.track.bend(i + 9) - this.track.bend(i - 4)) / 13),
          (this.elev = this.track.rise(i)),
          (this.offset = this.track.bend(i)));
        let n = P((1.38 - this.w / this.h) / 0.94);
        ((this.side = d * (0.5 + n * 0.21)),
          (this.camera = this.w * 0.5),
          (this.shift = a ?
            Math.sin(e.stride * _ - 0.8) * 0.00265 * this.h * P(e.speed / 12) +
            e.landed * Math.sin(e.landed * 12) * 0.027 * this.h +
            e.rattle * this.h * 0.008 * Math.sin(s * 37) :
            0),
          (this.delta = (this.track.rise(i + 12) - this.elev) * this.h * 0.021));
      }
      project(e) {
        let d = e - this.pos,
          a = this.follow / Math.max(this.follow * 0.35, this.follow + d),
          s = this.track.rise(e) - this.elev,
          i = this.track.bend(e) - this.offset - this.heading * d,
          n = this.w * 0.44 * Math.tanh((i * this.q * a) / (this.w * 0.44)),
          o = this.camera + n - this.side * this.q * a,
          r =
          this.horizon +
          (this.foot - this.horizon - s * this.h * 0.036 + this.shift) * a -
          this.delta * (1 - a);
        return {
          x: o,
          y: r,
          q: this.q * a,
          unit: this.unit * a,
          at: e
        };
      }
    };

  function N(t, e, d, a, s, i, n = a, o = s) {
    p(t, i, [e.x + e.q * a, e.y, e.x + e.q * s, e.y, d.x + d.q * o, d.y, d.x + d.q * n, d.y]);
  }
  var Ie = Array.from({
    length: 137
  }, (t, e) => {
    let d = Q(e * 578 + 1);
    return Array.from({
      length: 22
    }, () => d());
  });

  function Xa(t, e, d, a, s, i) {
    let n = a === le[2];
    R(t, n ? '#153042' : '#2c676e', 0, e.y - 0.7, s, d.y - e.y + 1.5);
    for (let r = 0; r < 6; r++) {
      let l = i[r + 8] * s;
      p(t, r % 3 ? '#78b5b587' : '#fff0bb9c', [
        l,
        e.y,
        l + e.q * 1.6,
        e.y + 0.02 * e.q,
        l + 3 * e.q,
        d.y,
        l + e.q * 1.08,
        e.y + 0.07 * e.q,
      ]);
    }
    (N(t, e, d, -X, X, n ? '#584446' : i[0] > 0.36 ? '#935132' : '#a36239'),
      N(t, e, d, -X, X, '#332430', -X, X));
    let o = {
      ...d,
      x: (e.x + d.x) * 0.5,
      y: (e.y + d.y) * 0.5,
      q: (e.q + d.q) * 0.5
    };
    for (let [r, l] of [
        [e, o],
        [o, d],
      ]) {
      (N(
          t,
          r, {
            ...l,
            y: l.y - 0.052 * d.q
          },
          -X,
          X,
          n ? '#584446' : i[2] > 0.36 ? '#955538' : '#a36239',
        ),
        T(t, n ? '#b98c67' : '#efa65c', d.q * 0.026, [
          l.x - l.q * X,
          l.y - d.q * 0.06,
          l.x + l.q * X,
          l.y - d.q * 0.06,
        ]));
      for (let c of [-1, 1]) {
        let h = c * 5.15;
        (N(t, r, l, h - 0.32, h + 0.32, '#482c25'),
          N(t, r, l, h - 0.2, h + 0.2, n ? '#775147' : '#b06b3c'),
          N(t, r, l, h - 0.18, h - 0.11, a.hot));
      }
    }
  }

  function Ia(t, e, d, a, s, i) {
    let n = le[a],
      o = Ie[E(s, Ie.length)],
      r = Ie[E(s + 1, Ie.length)],
      l = d.q > 8;
    R(t, n.field, 0, e.y, i, d.y - e.y);
    let c = X + 0.29;
    if (l)
      for (let h of [-1, 1]) {
        let f = c * h;
        (N(t, e, d, f, f + h * (2.3 + r[3]), n.shade, f, f + h * (2.3 + o[3])),
          N(t, e, d, f, f + h * (0.3 + r[1]), n.light, f, f + h * (0.3 + o[1])));
        let L = f + h * (r[5] * 4 + 3);
        N(t, e, d, L, L + 2.24, n.shade, f + 5 * h, f + 7 * h);
      }
    if (
      (N(t, e, d, -c - r[0] * 0.39, c + r[4] * 0.39, n.cold, -c - o[0] * 0.39, c + o[4] * 0.39),
        N(t, e, d, -X - 0.3 * r[6], X + 0.3 * r[2], n.road, -X - 0.3 * o[6], X + 0.3 * o[2]),
        N(t, e, d, -X + r[1] * 0.35, X - r[5] * 0.35, n.sand, -X + o[1] * 0.35, X - o[5] * 0.35),
        !!l)
    ) {
      t.globalAlpha = 0.36;
      for (let h = 0; h < 5; h++) {
        let L = (h - 2) * F - 0.64 + 0.075 * Math.sin(s * 0.135),
          u = r[h + 3] * 0.17,
          $ = o[h + 3] * 0.17;
        (N(t, e, d, L + u, L + u + 0.29, n.road, L + $, L + $ + 0.29),
          N(t, e, d, L + 0.86 - u, L + 1.12 - u, n.hot, L + 0.86 - $, L + 1.12 - $),
          o[h] > 0.47 && N(t, e, d, L + $, L + $ + 0.066, n.rut, L + u, L + u + 0.051));
      }
      t.globalAlpha = 0.65;
      for (let h = 0; h < 7; h++) {
        let f = (o[h + 2] - 0.5) * 11,
          L = e.x + f * e.q,
          u = o[h + 11],
          $ = e.y + u * (d.y - e.y),
          U = o[h + 14] * 0.26;
        if (
          (p(t, h % 3 ? n.road : n.hot, [
              L,
              $,
              L + U * e.q,
              $ - U * e.q * 0.16,
              d.x + (f + U * 0.6) * d.q,
              d.y,
              d.x + f * d.q,
              d.y,
            ]),
            o[h] < 0.56)
        ) {
          let m = (o[h + 7] - 0.5) * 9.63,
            b = d.x + d.q * m,
            H = d.y - d.q * 0.044;
          p(t, n.rut, [
            b,
            H,
            b + 0.071 * d.q,
            H - 0.04 * d.q,
            b + 0.14 * d.q,
            H + 0.02 * d.q,
            b + 0.075 * d.q,
            H + 0.04 * d.q,
          ]);
        }
      }
      t.globalAlpha = 1;
    }
  }

  function Bd(t, e) {
    let {
      track: d,
      w: a,
      h: s,
      pos: i
    } = e,
    n = le[d.index],
      o = Math.floor(i + ye),
      r = t.getTransform().a,
      l = e.project(o);
    ((l.y = Math.round(l.y * r) / r), R(t, n.field, 0, l.y - 1, a, s - l.y + 1));
    for (let L = o - 1; L >= Math.floor(i) - 6; L--) {
      if ((L - i > 53 && L % 4 !== 0) || (L - i > 26 && L % 2 !== 0)) continue;
      let u = e.project(L);
      if (((u.y = Math.round(u.y * r) / r), u.y !== l.y)) {
        if (u.y < l.y - 1) {
          l = u;
          continue;
        }
        if (
          (d.bridges.some(([$, U]) => L >= $ && L < U) ?
            Xa(t, l, u, n, a, Ie[E(L, Ie.length)]) :
            Ia(t, l, u, d.index, L, a),
            (l = u),
            u.y > s + 26)
        )
          break;
      }
    }
    let c = t.createLinearGradient(0, s * 0.355, 0, s * 0.6),
      h = d.index === 2 ? '#6f8ead' : '#ffdc93';
    (c.addColorStop(0, h + '59'),
      c.addColorStop(1, h + '00'),
      (t.fillStyle = c),
      t.fillRect(0, s * 0.355, a, s * 0.25));
    let f = d.length;
    for (let L of [0, f])
      if (!(L < i - 5 || L > i + ye))
        for (let u = 0; u < 2; u++) {
          let $ = e.project(L + 0.5 - u * 0.5),
            U = e.project(L - u * 0.5);
          for (let m = 0; m < 20; m++) {
            let b = -X + (2 * X * m) / 20;
            N(t, $, U, b, b + (2 * X) / 20, (u + m) % 2 ? '#272634' : '#ffedc2');
          }
        }
  }

  function Zd(t, e, d) {
    let a = e.project(d),
      s = e.project(d + 1);
    for (let i of [-1, 1]) {
      let n = a.x + 5.33 * i * a.q,
        o = s.x + 5.33 * i * s.q;
      for (let r of [0.36, 0.82])
        (T(t, '#281d24', a.q * 0.182, [n, a.y - r * a.q, o, s.y - r * s.q]),
          T(t, '#ad6037', a.q * 0.122, [n, a.y - r * a.q, o, s.y - r * s.q]),
          T(t, '#ffb463', a.q * 0.036, [n, a.y - (r + 0.058) * a.q, o, s.y - (r + 0.058) * s.q]));
      d % 2 === 0 &&
        (R(t, '#362731', n - 0.1 * a.q, a.y - 1.05 * a.q, 0.2 * a.q, 1.14 * a.q),
          R(t, '#d99552', n - 0.098 * a.q, a.y - 1.05 * a.q, 0.06 * a.q, 1.02 * a.q));
    }
  }
  var Te = '#ffecb2';

  function Jd() {
    let t = ne(200, 200);
    (fe(t, 100, 100, 100, '#ffea5ce6'), fe(t, 100, 100, 76, '#ffb322e6'), t.translate(100, 100));
    let e = 'M-49-48H-18V-30H-24C-50 47 50 47 24-30H18V-48H49V-30H45C76 81-76 81-45-30H-49Z';
    ((t.lineJoin = 'round'),
      t.translate(1, 5),
      I(t, e, '#af4317', B, 10),
      t.translate(-1, -5),
      I(t, e, '#f7a514', '#73330f', 4),
      T(t, '#ffe374', 5, [-46, -29, -46, -45, -22, -45]),
      T(t, '#fff5b0', 5, [23, -45, 47, -45, 47, -31]),
      t.beginPath(),
      t.arc(0, 0, 45, 0, Math.PI),
      (t.lineWidth = 5),
      (t.strokeStyle = '#ffef94'),
      t.stroke(),
      t.beginPath(),
      t.arc(0, 0, 31, 0, Math.PI),
      (t.lineWidth = 4),
      (t.strokeStyle = '#de6913'),
      t.stroke());
    for (let d = -1; d <= 5; d++) {
      let a = (d * Math.PI) / 6,
        s = 37 * Math.cos(a),
        i = 37 * Math.sin(a);
      D(t, '#8a3b16', s, i, 3.7, 3.8);
    }
    return (D(t, '#8a3b16', -37, -18, 3.7, 3.8), D(t, '#8a3b16', -37, 0, 3.7, 3.8), t.canvas);
  }

  function Xd(t, e, d, a, s) {
    let {
      q: i,
      y: n
    } = d,
    o = d.x + i * F * a,
      r = s * 4 + d.at * 2.71,
      l = n - i * (1.05 + Math.sin(r) * 0.1),
      c = i * (1.81 + 0.48 * Math.cos(s * 3 + d.at)),
      h = 2.26 * i;
    (D(t, '#733a266e', o, n, 0.42 * i, 0.096 * i),
      D(t, '#ffdc529c', o, n - 0.035 * i, 0.3 * i, 0.06 * i),
      t.drawImage(e, o - c * 0.5, l - h * 0.5, c, h));
    let f = r * 0.75,
      L = 0.14 + 0.1 * Math.sin(r),
      u = o + Math.cos(f) * i * 0.65,
      $ = l + Math.sin(f) * i * 0.6;
    p(t, '#fffae1', [
      u - i * L,
      $,
      u - 0.04 * i,
      $ - 0.04 * i,
      u,
      $ - i * L * 1.48,
      u + 0.04 * i,
      $ - 0.04 * i,
      u + i * L,
      $,
      u + 0.04 * i,
      $ + 0.04 * i,
      u,
      $ + i * L * 1.48,
      u - 0.04 * i,
      $ + 0.04 * i,
    ]);
  }

  function Id(t, e, d) {
    let {
      q: a
    } = d;
    (t.save(), t.translate(d.x, d.y), t.scale(a / 100, a / 100));
    let s = (e.left - 0.49) * F * 100,
      i = (e.right + 0.49) * F * 100,
      n = i - s;
    if ((p(t, '#341e2969', [s, -3, i, -4, i + 29, 11, s + 23, 12]), e.kind === 'water')) {
      (p(t, '#6b4a3b', [s, -26, s + 38, -58, i - 43, -59, i, -33, i - 17, 49, i - 56, 57, s + 14, 40]),
        p(t, '#307388', [
          s,
          -28,
          s + 57,
          -51,
          i - 46,
          -53,
          i - 5,
          -34,
          i - 30,
          35,
          i - 79,
          47,
          s + 16,
          36,
        ]),
        p(t, '#6fbdbe', [
          s,
          -28,
          s + 97,
          -46,
          i - 56,
          -48,
          i - 18,
          -21,
          i - 176,
          -25,
          i - 109,
          4,
          s + 61,
          22,
          s + 115,
          -4,
        ]));
      for (let o = s + 26; o < i - 48; o += 94) {
        let r = Math.sin(o) * 33;
        p(t, '#ffe8af', [o, r, o + 41, r - 4, o + 66, r, o + 6, r + 2]);
      }
    } else if (e.kind === 'rail') {
      for (let r of [s, i, s + n * 0.5]) Yt(t, r, 107);
      (R(t, B, s - 5, -53, n + 10, 17),
        R(t, '#915336', s, -50, n, 9),
        R(t, '#e8aa52', s, -50, n, 3),
        R(t, B, s - 6, -94, n + 12, 35));
      let o = e.right - e.left + 1;
      for (let r = 0; r < o; r++) {
        let l = s + (n / o) * r,
          c = n / o;
        (R(t, '#921d17', l, -90, c, 27), R(t, '#e9381f', l, -90, c, 18));
        for (let h of [l, l + 0.5 * c])
          (p(t, Te, [h + 2, -90, h + c * 0.25, -90, h + c * 0.25 + 15, -63, h + 17, -63]),
            p(t, '#d1a067', [h + 12, -72, h + c * 0.25 + 10, -72, h + c * 0.25 + 15, -63, h + 17, -63]));
        (R(t, '#ffd563', l, -90, c, 3), D(t, '#5b2d28', l + 7, -75, 3, 3));
      }
    } else
      for (let o = e.left; o <= e.right; o++) {
        (t.save(),
          t.translate(o * F * 100, 0),
          I(t, 'M-98 0L-102-85-79-108 77-108 99-87 100 0Z', '#bd6e23', B, 5),
          I(t, 'M-99-85L-76-106 77-105 95-86 85-78-84-78Z', '#ffdd72'),
          I(t, 'M-97-82H94L93-49 69-31 65-44 24-26 30-38-65-30-48-37-94-23Z', '#e6a539'));
        for (let r = 0; r < 29; r++) {
          let l = -90 + r * 6.4,
            c = -88 + (r % 8) * 9;
          T(t, r % 4 ? '#f7ca54' : '#834525', 3.2, [l, c + 8, l + Math.cos(r) * 16, c - 8]);
        }
        for (let r of [-55, 55])
          (T(t, B, 11, [r * 0.85, -106, r, -81, r, 0]),
            T(t, '#a33315', 7.5, [r * 0.85, -106, r, -81, r, 0]),
            T(t, '#ffd57a', 2, [r * 0.85 - 2, -106, r - 2, -81, r - 2, 0]));
        t.restore();
      }
    for (let o of [s, i]) {
      Yt(t, o, 137);
      let r = o < 0 ? -1 : 1;
      (p(t, B, [o, -142, o + r * 55, -120, o, -101]),
        p(t, '#f0381d', [o, -137, o + r * 42, -120, o, -108]));
    }
    t.restore();
  }

  function Yt(t, e, d) {
    (R(t, B, e - 9, -d, 18, d + 2),
      R(t, '#874429', e - 5, -d + 3, 11, d - 4),
      R(t, '#ffca67', e - 6, -d + 3, 4, d - 3),
      R(t, Te, e - 8, -d + 8, 15, 9));
  }

  function gd(t, e, d) {
    let {
      x: a,
      y: s,
      q: i
    } = e;
    (t.save(), t.translate(a, s), t.scale(i / 100, i / 100));
    for (let n of [-1, 1])
      (Yt(t, 547 * n, 610),
        re(t, 555 * n, -601, 158 * n, 97, d),
        D(t, B, 547 * n, -607, 12, 12),
        D(t, '#fcbe52', 547 * n, -609, 8, 8),
        T(t, B, 12, [547 * n, -498, 424 * n, -385]));
    (I(t, 'M-555-497Q0-461 555-497L555-383Q0-336-555-383Z', '#9a211b', B, 7),
      T(t, Te, 4, [-550, -486, -233, -474, 0, -470, 233, -474, 550, -486]),
      T(t, Te, 4, [-550, -393, -233, -377, 0, -373, 233, -377, 550, -393]),
      (t.fillStyle = Te),
      (t.textAlign = 'center'),
      (t.font = '900 86px Vollkorn,serif'),
      t.fillText('CILJ', 0, -394));
    for (let n of [-1, 1])
      for (let o = 0; o < 9; o++) {
        let r = n * (175 + o * 38),
          l = -423 - o * 1.84;
        (R(t, o % 2 ? Te : B, r - 19, l - 19, 38, 20), R(t, o % 2 ? B : Te, r - 19, l, 38, 19));
      }
    t.restore();
  }
  var lt = class {
    canvas;
    c;
    lens;
    race;
    stamps;
    places;
    mountains;
    shoe = Jd();
    silhouette = ne(342, 450);
    props = [];
    particles = [];
    rng = Q(667);
    camera = 0;
    time = 0;
    coast = 0;
    racers = [];
    reduced = !1;
    yaw = [];
    lastBeat = [];
    airborne = [];
    constructor(e, d, a) {
      ((this.canvas = e), (this.race = d), (this.reduced = a));
      let s = d.track;
      ((this.stamps = new nt(d.index)), (this.places = Md(s)));
      let i = (n, o, r = 0) => this.props.push({
        at: n,
        kind: o,
        id: r
      });
      (this.places.forEach((n, o) => i(n.at, 'place', o)),
        s.obstacles.forEach((n, o) => i(n.at, 'gate', o)),
        s.shoes.forEach((n, o) => i(n.at, 'shoe', o)));
      for (let [n, o] of s.bridges)
        for (let r = n; r <= o; r++) i(r, 'bridge');
      (i(s.length, 'finish'),
        this.props.sort((n, o) => o.at - n.at),
        (this.yaw = d.pack.map((n) => (n.x > 0 ? -0.86 : 0.89))),
        (this.airborne = d.pack.map(() => 0)),
        (this.lastBeat = d.pack.map(() => 0)),
        this.resize());
    }
    resize() {
      let {
        clientWidth: e,
        clientHeight: d
      } = this.canvas;
      if (!(e && d)) return;
      this.c = we(this.canvas, e, d, Math.min(2, Math.sqrt(21e5 / (e * d))));
      let a = this.canvas.parentElement?.querySelector('.vitals');
      ((this.lens = new ot(this.race.track, e, d, a?.offsetTop ?? d)),
        (this.mountains = new rt(this.race.index, e / d)));
    }
    scatter(e, d, a, s = !1) {
      let i = this.rng,
        n = le[this.race.index];
      for (let o = 0; o < a; o++) {
        let r = (d ? 0.37 : 0.22) + i() * 0.3,
          l = (i() - 0.5) * 0.87;
        this.particles.push({
          at: e.d - 0.4 + i() * 0.7,
          x: e.x + l,
          lift: d ? 1 : 0,
          vx: (d ? 4.2 : 1.8) * l,
          vy: (d ? 3 : s ? 2.2 : 1) + i() * (s ? 3 : 1.8),
          life: r,
          ttl: r,
          fill: d ?
            o % 2 ?
            '#ffef88' :
            '#fffad2' :
            s ?
            o % 2 ?
            '#93dddb' :
            '#fff8bd' :
            o % 3 ?
            n.hot :
            n.cold,
          size: d ? 0.05 + i() * 0.06 : s ? 0.03 + i() * 0.034 : 0.031 + i() * 0.086,
          twinkle: d,
        });
      }
    }
    effect(e) {
      if (this.reduced) return;
      let d = this.race.player;
      ((e === 'streak' || e === 'shoe') && this.scatter(d, !0, e === 'streak' ? 23 : 12),
        (e === 'hit' || e === 'land' || e === 'splash') && this.scatter(d, !1, 18, e === 'splash'));
    }
    advance(e) {
      let d = this.race.phase === 'finish';
      d && !this.reduced && (this.coast += e);
      let a = this.coast * (0.44 - 0.13 * this.coast),
        s = (this.racers = this.race.pack.map((n) => {
          if (!d && !n.finish) return n;
          let o = a + (n.finish ? Math.max(0, this.race.elapsed - n.finish) : 0),
            r = n.speed * o;
          return {
            ...n,
            d: n.d + r,
            stride: n.stride + r / (3.9 + 0.18 * n.speed)
          };
        })),
        i = s[0];
      ((this.time += e),
        (this.camera = Y(this.camera, i.x, 1 - Math.exp(-e * 9))),
        this.lens.move(i, this.camera, !this.reduced, this.time));
      for (let n of s) {
        let o = n.id,
          r = Math.abs(n.vx) > 1.7,
          l = r ? Math.sign(n.vx) : Math.sign(this.yaw[o]) || 1;
        ((this.yaw[o] = Y(this.yaw[o], l * (r ? 1.055 : 0.9), 1 - Math.exp(-e * 6.55))),
          (this.airborne[o] = Y(this.airborne[o], n.height, 1 - Math.exp(-e * 23))));
        let c = Math.floor(n.stride * 2);
        (c !== this.lastBeat[o] &&
          !n.finish &&
          n.height === 0 &&
          n.speed > 3 &&
          !this.reduced &&
          Math.abs(n.d - i.d) < 22 &&
          this.scatter(n, !1, n.wet ? 8 : n.id ? 2 : 4, !!n.wet),
          (this.lastBeat[o] = c));
      }
      for (let n = this.particles.length - 1; n >= 0; n--) {
        let o = this.particles[n];
        ((o.life -= e),
          (o.x += o.vx * e),
          (o.lift += o.vy * e),
          (o.vy -= 7.5 * e),
          (o.life <= 0 || o.lift < 0 || o.at < i.d - 5) && this.particles.splice(n, 1));
      }
    }
    scenery(e) {
      let {
        c: d,
        lens: a,
        stamps: s
      } = this,
      i = a.project(e.at),
        n = i.x + i.q * e.x,
        o = i.q * e.scale;
      if (n < -o * 0.51 || n > a.w + o * 0.51) return;
      let r = i.at - a.pos,
        l = e.x < 0 ? -1 : 1,
        c = s.get(e.kind, e.variant);
      if (
        (r > 101 && (d.globalAlpha = P((ye - r) / 51)),
          e.kind === 'lamp' &&
          r < 55 &&
          (fe(d, n, i.y - 0.42 * o, o * (0.53 + Math.sin(this.time * 10 + i.at) * 0.03), '#ff7e2d91'),
            D(d, '#ffad4780', n, i.y, o * 0.41, o * 0.098)),
          e.kind === 'flag' || e.kind === 'lamp')
      ) {
        let h = this.reduced ? 0 : Math.sin(this.time * 5 + i.at);
        (d.save(),
          d.translate(n, i.y),
          d.transform(l * (1 + h * 0.042), h * 0.036, 0.032 * h, 1, 0, 0),
          d.drawImage(c, -o * 0.5, -o * 0.896, o, o),
          d.restore());
      } else d.drawImage(c, n - o * 0.5, i.y - o * 0.896, o, o);
      r > 101 && (d.globalAlpha = 1);
    }
    horse(e) {
      let {
        lens: d,
        c: a
      } = this,
      s = d.project(e.d),
        i = s.x + s.q * e.x,
        n = s.unit;
      if (i < -100 * n || i > d.w + 100 * n) return;
      let o = this.airborne[e.id],
        r = s.y - o * n * 67,
        l = e.d - d.pos;
      if (e.id) {
        let u = K((l + 4) / 2.85) * K((127 - l) / 48);
        if (u <= 0.01) return;
        let $ = Math.hypot(l, e.x - this.racers[0].x);
        if (((a.globalAlpha = u * (this.race.trial ? 0.48 * K($ / 1.7) : 1)), a.globalAlpha === 0)) {
          a.globalAlpha = 1;
          return;
        }
      }
      (D(a, '#291c2469', i + n * 7, s.y - 9 * n, n * (45 - o * 6), n * (17 - o * 4), 0.022),
        D(a, '#25192370', i, s.y - 10 * n, n * (29 - o * 10), n * (10 - o * 3)),
        !e.id && e.kick > 0.7 && !this.reduced && fe(a, i, r - 54 * n, 91 * n, '#ffb43270'));
      let c = e.d,
        h = this.race.track.bend,
        f = P((h(c + 9) - 2 * h(c) + h(c - 9)) * 1.4, -1, 1),
        L = P(e.vx * 0.128 + f * 0.48, -1, 1);
      if (a.globalAlpha < 0.999) {
        let u = this.silhouette;
        (u.clearRect(0, 0, 342, 450),
          Vt(u, e, 171, 414, 2, this.time, this.yaw[e.id], L),
          a.drawImage(u.canvas, i - 85.5 * n, r - 207 * n, 171 * n, 225 * n));
      } else Vt(a, e, i, r, n, this.time, this.yaw[e.id], L);
      e.id && (a.globalAlpha = 1);
    }
    dust() {
      let {
        c: e,
        lens: d
      } = this;
      for (let a of this.particles) {
        let s = d.project(a.at),
          i = s.x + s.q * a.x,
          n = s.y - s.q * a.lift,
          o = a.life / a.ttl,
          r = a.size * s.q * (a.twinkle ? 1 : 1.6 - o);
        ((e.globalAlpha = P(o * 1.4) * (a.twinkle ? 1 : 0.63)),
          a.twinkle ?
          p(e, a.fill, [
            i,
            n - r * 2,
            i + r * 0.44,
            n - r * 0.35,
            i + 1.4 * r,
            n,
            i + r * 0.3,
            n + r * 0.23,
            i,
            n + 1.74 * r,
            i - r * 0.26,
            n + r * 0.28,
            i - 1.6 * r,
            n,
            i - r * 0.28,
            n - r * 0.2,
          ]) :
          D(e, a.fill, i, n, r, r * 0.58, 0.1));
      }
      e.globalAlpha = 1;
    }
    draw(e) {
      if (!this.lens) return;
      this.advance(e);
      let {
        c: d,
        lens: a,
        time: s,
        race: i
      } = this, {
        w: n,
        h: o,
        pos: r
      } = a;
      (this.mountains.paint(d, n, o, a.heading, a.shift * 0.4 - a.delta),
        i.index !== 2 &&
        Pe(
          d,
          E(s * 15 + n * 0.18 - a.heading * 107, n + 160) - 68,
          o * 0.204,
          P(o / 1180, 0.28, 1.1),
          this.reduced ? 0 : s,
          '#3d373d',
        ),
        Bd(d, a));
      let l = [];
      for (let h of this.props)
        if (!(h.at > r + ye)) {
          if (h.at < r - 6) break;
          l.push(h);
        }
      for (let h of this.racers)
        h.d >= r - 4 && h.d <= r + 126 && l.push({
          at: h.d,
          kind: 'horse',
          id: h.id
        });
      l.sort((h, f) => f.at - h.at);
      for (let h of l)
        switch (h.kind) {
          case 'place':
            this.scenery(this.places[h.id]);
            break;
          case 'bridge':
            Zd(d, a, h.at);
            break;
          case 'horse':
            this.horse(this.racers[h.id]);
            break;
          case 'finish':
            gd(d, a.project(h.at), this.reduced ? 0 : s);
            break;
          case 'gate': {
            (h.at < r - 0.3 &&
              i.player.height > 0.2 &&
              i.track.obstacles[h.id].kind !== 'water' &&
              (d.globalAlpha = 0.55),
              Id(d, i.track.obstacles[h.id], a.project(h.at)),
              (d.globalAlpha = 1));
            break;
          }
          case 'shoe': {
            let f = i.track.shoes[h.id];
            h.at >= r && Xd(d, this.shoe, a.project(h.at), f.lane, this.reduced ? 0 : s);
            break;
          }
        }
      if ((this.dust(), this.reduced)) return;
      let c = K((i.player.speed - 16.8) / 3.9);
      if (c > 0.006) {
        for (let h = 0; h < 18; h++) {
          let f = E(s * 2.9 + h * 0.137, 1);
          d.globalAlpha = c * 0.57 * Math.sin(f * Math.PI);
          let L = h % 2 === 0,
            u = n * 0.5 + (L ? -n : n) * (0.381 + f * 0.19),
            $ = o * (0.16 + E(h * 0.386, 0.83));
          T(d, '#ffedcf', 1.1 + f * 1.45, [
            u,
            $,
            u + (L ? -1 : 1) * f * 0.12 * n,
            $ + ($ - o * 0.36) * f * 0.21,
          ]);
        }
        d.globalAlpha = 1;
      }
      if (i.index === 2)
        for (let h = 0; h < 32; h++) {
          let f = E(h * 89.6 - s * 11, n),
            L = o * (0.52 + Math.sin(h + s * 0.8) * 0.217);
          ((d.globalAlpha = 0.58 + 0.34 * Math.sin(s * 3 + h * _ * 0.12)),
            D(d, '#ffe585', f, L, 1.15, 1.28));
        }
      if (((d.globalAlpha = 1), this.coast > 0 && i.rank <= (i.trial ? 1 : 3))) {
        let h = this.coast,
          f = ['#c42b17', '#ffcb60', '#ffedba', '#8b2416'];
        for (let L = 0; L < 88; L++) {
          let u = L % 2 ? 1 : -1,
            $ = E(L * 0.61804, 1),
            U = n * 0.5 + u * (0.51 - h * (0.13 + $ * 0.44)) * n,
            m = o * (0.67 + E(L * 0.373, 1) * 0.31 - h * (0.76 + 0.98 * E(L * 0.717, 1)) + h * h * 1.14),
            b = P(o * 0.005, 1.7, 8),
            H = L * 1.276 + h * (7 + 12 * $);
          T(d, f[L % 4], b, [U, m, U + b * 2.96 * Math.sin(H), m + b * 2 * Math.cos(H)]);
        }
      }
      if (i.player.rattle > 0.12) {
        let h = d.createRadialGradient(n / 2, o / 2, o * 0.12, n / 2, o / 2, Math.max(n, o) * 0.66);
        (h.addColorStop(0, '#b62c1900'),
          h.addColorStop(1, '#b62b19ab'),
          (d.globalAlpha = i.player.rattle),
          (d.fillStyle = h),
          d.fillRect(0, 0, n, o),
          (d.globalAlpha = 1));
      }
    }
  };
  var ht = localSoundEffects[0];
  var Et = localSoundEffects[1];
  var ct = localSoundEffects[2];
  var Lt = localSoundEffects[3];
  var At = localSoundEffects[4];
  var Ct = localSoundEffects[5];
  var ft = localSoundEffects[6];
  var Ft = localSoundEffects[7];
  var He = localSoundEffects[8];
  var vt = localSoundEffects[9];
  var Kt = localSoundEffects[10];
  var We = localSoundEffects[11];
  var yt = localSoundEffects[12];
  var ut = localSoundEffects[13];
  var Wt = localSoundEffects[14];
  var Ne = localSoundEffects[15];
  var Nt = localSoundEffects[16];
  var wa = 12;

  function Oa(t, e) {
    let d = atob(e.slice(e.indexOf(',') + 1)),
      a = t.createBuffer(1, (d.length - 44) / 2, 24e3),
      s = a.getChannelData(0);
    for (let i = 0, n = 44; i < s.length; i++, n += 2) {
      let o = d.charCodeAt(n) | (d.charCodeAt(n + 1) << 8);
      s[i] = ((o << 16) >> 16) / 32768;
    }
    return a;
  }
  var $t = class {
    ctx;
    bus;
    buffers = new Map();
    voices = new Set();
    next = new Map();
    previous = new Map();
    vary = Q(2304);
    constructor(e, d) {
      ((this.ctx = e), (this.bus = d));
    }
    release(e, d) {
      (e.gain.gain.setTargetAtTime(0, d, 0.003), e.source.stop(d + 0.016), this.voices.delete(e));
    }
    stop() {
      for (let e of this.voices) this.release(e, this.ctx.currentTime);
      this.next.clear();
    }
    play(e, d, {
      rate: a = 1,
      jitter: s = 0,
      wait: i = 0,
      pan: n = 0,
      gap: o = 0
    } = {}) {
      let r = this.ctx,
        l = r.currentTime,
        c = typeof e == 'string' ? e : e[0];
      if (!c || d <= 0 || (o && l < (this.next.get(c) ?? 0))) return;
      if (this.voices.size >= wa) {
        let b,
          H = d;
        for (let S of this.voices) {
          let y = S.level * P((S.until - l) / 0.12);
          y <= H && ((b = S), (H = y));
        }
        if (!b) return;
        this.release(b, l);
      }
      let h = c;
      if (typeof e != 'string' && e.length > 1) {
        let b = ((this.previous.get(c) ?? -1) + 1 + Math.floor(this.vary() * (e.length - 1))) % e.length;
        (this.previous.set(c, b), (h = e[b]));
      }
      let f = this.buffers.get(h);
      (f || ((f = Oa(r, h)), this.buffers.set(h, f)), o && this.next.set(c, l + o));
      let L = r.createBufferSource(),
        u = r.createGain();
      L.buffer = f;
      let $ = P(a * (1 + s * (2 * this.vary() - 1)), 0.42, 2.7);
      if (((L.playbackRate.value = $), (u.gain.value = d), L.connect(u), n && r.createStereoPanner)) {
        let b = r.createStereoPanner();
        ((b.pan.value = P(n, -1, 1)), u.connect(b).connect(this.bus));
      } else u.connect(this.bus);
      let U = l + Math.max(0, i),
        m = {
          source: L,
          gain: u,
          level: d,
          until: U + f.duration / $
        };
      return (
        this.voices.add(m),
        (L.onended = () => {
          (this.voices.delete(m), L.disconnect(), u.disconnect());
        }),
        L.start(U),
        !0
      );
    }
  };
  var Ut = class {
    ctx;
    url;
    gain;
    bus;
    track;
    pauseTimer;
    volume = 0;
    constructor(e, d, a) {
      ((this.ctx = e),
        (this.url = a),
        (this.bus = e.createGain()),
        (this.gain = this.bus.gain),
        (this.gain.value = 0),
        this.bus.connect(d));
    }
    play() {
      if (!(!this.volume || (this.track && !this.track.paused)))
        try {
          if (!this.track) {
            let e = new Audio();
            ((e.loop = !0),
              this.ctx.createMediaElementSource(e).connect(this.bus),
              (e.src = this.url),
              (this.track = e));
          }
          this.track.play().catch(() => {});
        } catch {}
    }
    level(e, d) {
      this.volume = e;
      let a = this.ctx.currentTime;
      (this.gain.cancelScheduledValues(a),
        this.gain.setTargetAtTime(e, a, e ? 0.08 : 0.018),
        window.clearTimeout(this.pauseTimer),
        e ?
        this.play() :
        this.track &&
        !this.track.paused &&
        (d ?
          this.track.pause() :
          (this.pauseTimer = window.setTimeout(() => this.track?.pause(), 115))));
    }
    accent() {
      if (!this.volume) return;
      let e = this.ctx.currentTime;
      (this.gain.cancelScheduledValues(e),
        this.gain.setTargetAtTime(this.volume * 0.38, e, 0.012),
        this.gain.setTargetAtTime(this.volume, e + 0.16, 0.14));
    }
  };
  var Vd = '1876-melody';

  function _a() {
    try {
      return localStorage.getItem(Vd) !== 'false';
    } catch {
      return !0;
    }
  }
  var pt = class {
    enabled;
    effectsVolume = 1;
    musicVolume = 1;
    scene = 'quiet';
    ctx;
    song;
    soundtrack;
    master;
    foley;
    lastCue = -1;
    score = _a();
    suspended = !1;
    constructor(e, d) {
      ((this.song = d), (this.enabled = e));
    }
    unlock() {
      if (!(!this.enabled || this.suspended)) {
        if (this.ctx?.state === 'running') {
          this.soundtrack?.play();
          return;
        }
        try {
          if (!this.ctx) {
            let e = new AudioContext({
              latencyHint: 'interactive'
            });
            ((this.ctx = e), (this.master = e.createGain()), (this.master.gain.value = 0.78));
            let d = e.createDynamicsCompressor();
            ((d.threshold.value = -12),
              (d.knee.value = 9),
              (d.attack.value = 0.003),
              (d.release.value = 0.125),
              (d.ratio.value = 6),
              this.master.connect(d).connect(e.destination),
              (this.foley = new $t(e, this.master)),
              (this.soundtrack = new Ut(e, this.master, this.song)));
          }
          (this.ctx.state !== 'running' && this.ctx.resume().catch(() => {}), this.level());
        } catch {}
      }
    }
    bed() {
      return !this.score || this.scene === 'quiet' || this.scene === 'end' ?
        0 :
        this.musicVolume * (this.scene === 'menu' ? 0.39 : 0.275);
    }
    level() {
      if (!this.ctx || !this.master) return;
      let e = this.ctx.currentTime,
        d = this.enabled && !this.suspended;
      (d || this.foley?.stop(),
        this.master.gain.setTargetAtTime(d ? 0.78 : 0, e, 0.007),
        this.soundtrack?.level(d ? this.bed() : 0, this.suspended));
    }
    toggleScore() {
      this.score = !this.score;
      try {
        localStorage.setItem(Vd, JSON.stringify(this.score));
      } catch {}
      this.level();
    }
    set(e) {
      ((e === 'quiet' || e === 'menu' || (this.scene === 'end' && e !== 'end')) &&
        (this.foley?.stop(), (this.lastCue = -1)),
        (this.scene = e),
        this.level());
    }
    sample(e, d, a) {
      this.enabled &&
        !this.suspended &&
        this.ctx &&
        this.effectsVolume > 0 &&
        this.foley?.play(e, d * this.effectsVolume, a) &&
        (this.lastCue = this.ctx.currentTime);
    }
    accent() {
      this.soundtrack?.accent();
    }
    tap() {
      this.ctx &&
        this.ctx.currentTime - this.lastCue > 0.035 &&
        this.sample(Wt, 0.138, {
          jitter: 0.063
        });
    }
    chime(e = 1, d = 0.21, a = 0) {
      this.sample(yt, d, {
        rate: e,
        wait: a
      });
    }
    flourish(e = !0) {
      (this.accent(),
        this.sample(He, 0.35, {
          rate: e ? 0.89 : 1
        }),
        (e ? [1, 1.5, 2] : [1.19, 1, 0.75]).forEach((a, s) =>
          this.chime(a, 0.33 - s * 0.035, 0.04 + s * (e ? 0.103 : 0.153)),
        ));
    }
    finish(e) {
      (this.foley?.stop(),
        this.set('end'),
        this.sample(We, 0.41, {
          rate: e ? 1.02 : 0.79
        }),
        this.sample(He, 0.4, {
          rate: e ? 0.89 : 1,
          wait: 0.015
        }),
        (e ? [1, 1.5, 2, 2.24, 2.52, 2] : [1.19, 1, 0.89, 0.75]).forEach((a, s) =>
          this.chime(a, 0.38 - 0.022 * s, 0.05 + s * (e ? 0.126 : 0.212)),
        ),
        this.sample(He, 0.28, {
          rate: e ? 1.333 : 0.667,
          wait: e ? 0.685 : 0.72
        }));
    }
  };
  var ei = [Lt, At, Ct, ft],
    ti = [0.965, 1.11, 1.045, 0.927],
    di = [0.281, 0.173, 0.219, 0.263],
    mt = class extends pt {
      previous = 0;
      count = 4;
      warned = !1;
      start() {
        ((this.previous = 0), (this.count = 4), (this.warned = !1), this.set('run'));
      }
      gallop(e, d, a) {
        let s = e.player,
          i = Math.ceil(-e.elapsed);
        if (
          (i > 0 && i < this.count && (this.sample(vt, 0.325, {
              rate: 1.26
            }), (this.count = i)),
            e.phase !== 'finish')
        ) {
          if (
            (d && !this.warned && (this.accent(), this.chime(2.245, 0.26)),
              (this.warned = d),
              s.speed > 8)
          ) {
            let n = P((s.speed - 8) / 9);
            this.sample(Nt, 0.049 * n, {
              rate: 0.87 + 0.09 * n,
              jitter: 0.12,
              gap: 0.614
            });
          }
          if (!s.height && s.landed < 0.18 && s.speed > 1.2) {
            let n = e.track.bridges.some(([r, l]) => r < s.d && s.d < l),
              o = P(s.speed / 15, 0.35, 1.18);
            Dd(this.previous, s.stride, a, (r, l) => {
              let c = r % 2 ? 0.105 : -0.105,
                h = di[r] * o,
                f = ti[r] * (0.91 + o * 0.085);
              (this.sample(n ? Et : ei[r], h, {
                  rate: f,
                  jitter: 0.072,
                  pan: c,
                  wait: l
                }),
                s.wet &&
                !n &&
                (r === 0 || r === 2) &&
                this.sample(Ne, 0.12 * o, {
                  rate: 1.52,
                  jitter: 0.13,
                  pan: c,
                  wait: l
                }));
            });
          }
          this.previous = s.stride;
        }
      }
      event(e, d) {
        switch (e) {
          case 'start':
            (this.accent(), this.sample(ht, 0.334, {
              rate: 1.42
            }), this.sample(We, 0.28));
            break;
          case 'hit':
            (this.sample(Ft, 0.46, {
                rate: 0.74,
                jitter: 0.08
              }),
              this.sample(ut, 0.31, {
                wait: 0.053
              }));
            break;
          case 'clean':
            this.chime(2, 0.21);
            break;
          case 'jump':
            (this.sample(ft, 0.29, {
              rate: 0.85
            }), this.sample(ct, 0.254, {
              rate: 0.91
            }));
            break;
          case 'land':
            (this.sample(ut, 0.29, {
              rate: 0.85
            }), this.sample(Lt, 0.268, {
              wait: 0.042,
              rate: 0.88
            }));
            break;
          case 'shoe':
            this.sample(Kt, 0.206, {
              rate: d.player.chain % 3 === 1 ? 1 : 1.26
            });
            break;
          case 'streak':
            this.flourish();
            break;
          case 'splash':
            (this.sample(Ne, 0.37, {
              rate: 0.82
            }), this.sample(Ne, 0.217, {
              wait: 0.127,
              rate: 1.27
            }));
            break;
          case 'pass':
            this.sample(ct, 0.157, {
              pan: d.player.x > 0 ? -0.5 : 0.5,
              rate: 1.24,
              gap: 0.24
            });
            break;
          case 'tired':
            this.sample(He, 0.23, {
              rate: 0.72
            });
            break;
          case 'last':
            (this.sample(ht, 0.315), this.chime(1.5, 0.21, 0.15));
            break;
          case 'finish':
            this.finish(d.rank <= (d.trial ? 1 : 3));
            break;
        }
      }
    };
  var Yd = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowUp: 'sprint',
    KeyW: 'sprint',
    ShiftLeft: 'sprint',
    ShiftRight: 'sprint',
    Space: 'jump',
  };

  function ai() {
    return `<div class="handles">
    <div class="reins">
      <button data-control="left" aria-label="Ulijevo" aria-keyshortcuts="ArrowLeft A">${k('prev')}<kbd>A</kbd></button>
      <button data-control="right" aria-label="Udesno" aria-keyshortcuts="ArrowRight D">${k('next')}<kbd>D</kbd></button>
    </div>
    <div class="spurs">
      <button data-control="jump" aria-label="Skok" aria-keyshortcuts="Space">${k('jump')}<b>Skok</b><kbd>Space</kbd></button>
      <button data-control="sprint" aria-label="Dr\u017Ei za galop" aria-keyshortcuts="ArrowUp Shift W">${k('dash')}<b>Galop</b><kbd>Shift</kbd></button>
    </div>
  </div>`;
  }
  var Re = (t, e) => {
      t.textContent !== e && (t.textContent = e);
    },
    bt = class {
      root;
      race;
      node = {};
      buttons = {};
      notice = '';
      until = 0;
      nextRepeat = 0;
      held = new Map();
      swipe = new Map();
      lastMessage = '';
      constructor(e, d) {
        ((this.root = e),
          (this.race = d),
          e.classList.remove('finished'),
          (e.innerHTML = `<canvas class="course" aria-label="Konji\u010Dka trka \xB7 ${d.track.name}"></canvas>
      <header class="ribbon">
        <div class="place"><div>${d.trial ? k('clock') : '<b data-ui="rank"></b><i>/ 6</i>'}</div><small>${d.trial ? 'Rekord' : 'Mjesto'}</small></div>
        <div class="distance"><div><b>${d.track.name}</b><span data-ui="remaining"></span></div>
          <div class="route-bar" role="progressbar" aria-label="Pre\u0111eni put" data-ui="road" aria-valuemin="0" aria-valuemax="${d.track.length}"><div data-ui="path"></div>
            ${d.pack
              .slice(1)
              .map((a) => '<i data-ui="opp' + a.id + '"></i>')
              .join('')}
            <b data-ui="me"></b>${k('flag')}</div>
        </div>
        <div class="settings">${w('sound', 'Zvuk', 'sound')}${w('pause', 'Pauza', 'pause')}</div>
      </header>
      <div class="moment" data-ui="moment" role="status" aria-live="polite"></div>
      <div class="caption" data-ui="caption" hidden></div>
      <div class="vitals">
        <div class="clockline"><span>${je}<b data-ui="shoes">0</b></span>
          <span class="speed"><b data-ui="speed">0</b> km/h</span><time data-ui="time"></time></div>
        <div class="energy" data-ui="energy" role="meter" aria-label="Snaga" aria-valuemin="0" aria-valuemax="100">
          <i data-ui="level"></i></div>
        <div class="strength" data-ui="strength">Snaga</div>
      </div>
      ${ai()}`));
        for (let a of e.querySelectorAll('[data-ui]')) this.node[a.dataset.ui] = a;
        for (let a of e.querySelectorAll('[data-control]')) this.buttons[a.dataset.control] = a;
        this.paint();
      }
      direction() {
        let e = 0;
        for (let d of this.held.values())(d === 'left' && (e = -1), d === 'right' && (e = 1));
        return e;
      }
      refresh() {
        let e = new Set(this.held.values());
        this.race.boost = e.has('sprint');
        for (let [d, a] of Object.entries(this.buttons)) a.classList.toggle('down', e.has(d));
      }
      press(e, d) {
        this.held.has(e) ||
          this.race.phase === 'finish' ||
          (this.held.set(e, d),
            this.refresh(),
            d === 'jump' && this.race.jump(),
            (d === 'left' || d === 'right') &&
            (this.race.steer(this.direction()), (this.nextRepeat = this.race.elapsed + 0.38)));
      }
      release(e) {
        (this.held.delete(e) && this.refresh(), this.swipe.delete(Number(e)));
      }
      clear() {
        (this.held.clear(), this.swipe.clear(), this.refresh());
      }
      down(e) {
        let d = e.target.closest('[data-control]');
        if (!d && e.target !== this.root.querySelector('canvas')) return;
        let a = d || this.root;
        (e.preventDefault(),
          a.setPointerCapture(e.pointerId),
          d ?
          this.press(e.pointerId, d.dataset.control) :
          this.swipe.set(e.pointerId, {
            x: e.clientX,
            y: e.clientY,
            at: e.timeStamp,
            done: !1
          }));
      }
      move(e) {
        let d = this.swipe.get(e.pointerId);
        if (!d) return;
        let a = e.clientX - d.x,
          s = e.clientY - d.y;
        Math.abs(a) > Math.max(24, Math.min(68, this.root.clientWidth * 0.086)) ?
          (this.race.steer(a), (d.done = !0), (d.x = e.clientX)) :
          !d.done && s < -32 && (this.race.jump(), (d.done = !0));
      }
      up(e) {
        let d = this.swipe.get(e.pointerId);
        (d &&
          !d.done &&
          e.timeStamp - d.at < 360 &&
          Math.hypot(e.clientX - d.x, e.clientY - d.y) < 26 &&
          this.race.jump(),
          this.release(e.pointerId));
      }
      step() {
        this.race.elapsed >= this.nextRepeat &&
          this.direction() &&
          (this.race.steer(this.direction()), (this.nextRepeat = this.race.elapsed + 0.3));
      }
      react(e) {
        let d = this.race;
        e === 'finish' && this.root.classList.add('finished');
        let a = {
          hit: 'Usporio si',
          splash: 'Kroz vodu',
          clean: '\u010Cist skok!',
          streak: 'Tri u nizu!  \u2726  Ubrzanje',
          pass: d.rank === 1 ? 'Vodi\u0161!' : 'Obilazak!',
          last: 'Jo\u0161 100 m!',
          tired: 'Odmori konja',
        };
        (e === 'shoe' &&
          d.player.collected === 1 &&
          ((this.notice = 'Potkovica  \xB7  +13 snage'), (this.until = d.elapsed + 1.25)),
          a[e] &&
          (e !== 'pass' || d.elapsed > this.until) &&
          ((this.notice = a[e]), (this.until = d.elapsed + (e === 'last' ? 1.45 : 0.93))));
      }
      paint() {
        let {
          node: e,
          race: d
        } = this,
        a = d.player,
          s = Math.round(a.energy),
          i = d.elapsed;
        (e.rank && Re(e.rank, String(d.rank)), Re(e.remaining, Math.ceil(d.remaining) + ' m'));
        let n = P(a.d / d.track.length);
        ((e.path.style.transform = 'scaleX(' + n + ')'),
          (e.me.style.left = n * 100 + '%'),
          e.road.setAttribute('aria-valuenow', String(Math.min(d.track.length, Math.round(a.d)))));
        for (let L of d.pack) L.id && (e['opp' + L.id].style.left = P(L.d / d.track.length) * 100 + '%');
        (Re(e.time, $e(Math.max(0, a.finish || i)).slice(0, -1)),
          Re(e.shoes, String(a.collected)),
          Re(e.speed, String(Math.round(a.speed * 3.6))),
          (e.level.style.transform = 'scaleX(' + a.energy * 0.01 + ')'),
          e.energy.setAttribute('aria-valuenow', String(s)),
          e.energy.classList.toggle('low', s < 23 || a.spent),
          Re(
            e.strength,
            a.spent ?
            'Odmor' :
            a.blocked ?
            'Obi\u0111i jaha\u010Da' :
            a.draft ?
            'U zavjetrini' :
            a.kick > 1 ?
            'Ubrzanje' :
            'Snaga',
          ));
        let o = this.buttons.jump,
          r = d.next,
          l = !1,
          c = !1;
        if (r && a.speed > 2 && !Ze(r, a.x) && a.height < 0.1 && a.leapCooldown < 0.15) {
          let L = (r.at - a.d) / a.speed,
            [u, $] = kd(a, r);
          ((l = L < 1.57 && L >= u), (c = l && L <= $ - 0.026));
        }
        (o.classList.toggle('ready', c),
          o.classList.toggle('soon', l && !c),
          o.classList.toggle('waiting', a.leapCooldown > 0.15),
          this.buttons.sprint.classList.toggle('waiting', a.spent));
        let h =
          d.phase === 'finish' ?
          d.trial ?
          'Cilj!' :
          d.rank + '. mjesto' :
          i < 0 ?
          String(Math.ceil(-i)) :
          i < 0.7 ?
          'Kreni!' :
          '';
        this.lastMessage !== h &&
          ((this.lastMessage = h),
            (e.moment.hidden = !h),
            (e.moment.innerHTML = h ? '<b>' + h + '</b>' : ''));
        let f = '';
        if (d.phase === 'countdown')
          f = d.trial ? 'Obori rekord  \xB7  ' + $e(d.trial.time) : 'U\u0111i me\u0111u prva tri';
        else if (d.phase === 'race') {
          if (l) f = c ? 'Sko\u010Di!' : 'Pripremi skok';
          else if (a.blocked) f = 'Obi\u0111i jaha\u010Da';
          else if (i > 0.85 && i < 3.2 && !d.boost && d.index === 0) f = 'Dr\u017Ei GALOP za ubrzanje';
          else if (i < this.until) f = this.notice;
          else if (a.spent) f = 'Odmori konja';
          else if (d.trial) {
            let L = a.d - d.pack[1].d;
            f =
              L < 0 ? 'Zaostatak \xB7 ' + Math.ceil(-L) + ' m' : 'Prednost \xB7 ' + Math.floor(L) + ' m';
          }
        }
        ((e.caption.hidden = !f), e.caption.classList.toggle('call', c), Re(e.caption, f));
      }
    };

  function xt(t, e, d) {
    let a = ['#784541', '#643941', '#452e39'];
    for (let s = 0; s < 8; s++) {
      let i = s * 225 + 18,
        n = 9 + Math.floor(11 * d()),
        o = s % 2 ? -1 : 1;
      for (let c = 0; c < 3; c++) {
        let h = a[c];
        for (let f = 0; f < n; f++) {
          let L = i + f * 8.6 + d() * 4,
            u = q(e, L) + 8,
            $ = 22 + 7 * d() + (2 - c) * 6,
            U = o * (1 + 4 * d()),
            m = u - $;
          (D(t, h, L + U, m, 2.6, 3.6),
            p(t, h, [L - 4, u, L + U - 3.8, m + 2, L + U + 3, m + 2, L + 6, u]),
            p(t, h, [L, m + 14, L + U - 6 * o, m + 1, L + U + 7 * o, m + 9]));
          let b = L + o * (d() * 18 - 5);
          (p(t, h, [L + 2, m + 13, b, m - 6 - d() * 12, L + 4, m + 14]),
            f % 6 === 1 &&
            p(t, '#bd6440', [L - 2 + U, m - 3, L + 2 + U, m - 4, L + 3 + U, m - 2, L - 3 + U, m - 1]));
        }
      }
      let r = i + 27 + d() * 46,
        l = q(e, r);
      ii(t, r, l + 9, 64 + d() * 22, d() * 6, s % 2 === 0);
    }
  }

  function ii(t, e, d, a, s, i) {
    (t.save(), t.translate(e, d));
    let n = a / 74;
    (t.scale(n, n),
      t.rotate(-0.085),
      (t.fillStyle = '#3c2730'),
      t.fillRect(-1, -77, 2, 83),
      t.translate(0, -74));
    let o = 4 * Math.cos(s),
      r = 3 * Math.sin(s),
      l = i ? '#c1381b' : '#99242a',
      c = '#ffca7e';
    (p(t, l, [
        0,
        0,
        -16,
        r,
        -29,
        o + 1,
        -43,
        o - 7,
        -40,
        o + 6,
        -45,
        o + 18,
        -28,
        o + 25,
        -15,
        22 + r,
        0,
        24,
      ]),
      i ?
      ((t.lineWidth = 1.3),
        p(
          t,
          c,
          [
            -1,
            1,
            -16,
            r + 1,
            -29,
            o + 2,
            -42,
            o - 5,
            -39,
            o + 6,
            -43,
            o + 17,
            -28,
            o + 24,
            -15,
            21 + r,
            -1,
            23,
            -1,
            1,
          ],
          !1,
        ),
        t.translate(-20, 12 + 0.45 * r),
        p(t, c, [-3, -8, 3, -8, 2, -2, 8, -3, 8, 3, 2, 2, 3, 8, -3, 8, -1, 1, -8, 3, -8, -3, -2, -2])) :
      (t.translate(-19, 12 + 0.5 * r),
        D(t, c, 0, 0, 6.5, 6.5),
        D(t, l, -2, -1, 5, 5),
        p(t, c, [-7, -4, -5, 2, -10, -1, -4, -2, -8, 2])),
      t.restore());
  }

  function Ed(t, e, d, a, s) {
    (t.save(), t.translate(e, d));
    let i = s ? '#263240' : '#595041',
      n = s ? '#b57040' : '#f3d195',
      o = s ? '#4d403d' : '#ac7850';
    for (let l = 0; l < 2; l++)
      (t.save(),
        t.translate(l * 115, l ? -9 : 0),
        t.scale(l ? 0.84 : 1, l ? 0.84 : 1),
        p(t, i, [-40, 0, 4, -73, 9, -74, 45, -2, 37, -2, 6, -70]),
        p(t, o, [-65, 2, -39, -66, 5, -70, 42, 0]),
        p(t, n, [-27, 2, 6, -70, 44, 1]),
        p(t, i, [-8, 3, 6, -66, 24, 1]),
        p(t, o, [-6, 2, 6, -61, 1, -4]),
        t.restore());
    t.translate(73, 0);
    let r = t.createRadialGradient(0, -10, 1, 0, -10, 80);
    (r.addColorStop(0, '#ffb03cc2'),
      r.addColorStop(1, '#ff8a1000'),
      (t.fillStyle = r),
      t.fillRect(-80, -90, 160, 160));
    for (let l = 0; l < 5; l++) {
      let c = l * 5 - 10,
        h = 18 + 10 * Math.sin(a * 11 + l * 51);
      (p(t, '#e95224', [c - 6, 0, c - 1, -h, c + 8, 0]),
        p(t, '#ffd468', [c - 4, 0, c + 1, -h * 0.63, c + 4, 0]));
    }
    t.restore();
  }
  var xe = '#603e34',
    Dt = '#c58745',
    ie = '#273744',
    Ad = '#b82818',
    Gt = '#ffebbb';

  function si(t) {
    (t.save(),
      t.translate(93, 74),
      t.rotate(-0.18),
      D(t, '#ae815572', 0, 25, 64, 9),
      D(t, ie, 0, 13, 55, 17),
      (t.fillStyle = ie),
      t.fillRect(-55, -18, 110, 32),
      D(t, ie, 0, -18, 55, 17),
      D(t, Ad, 0, -19, 51, 14),
      (t.lineWidth = 1.35));
    for (let e = 0; e < 5; e++)
      ((t.strokeStyle = '#ffd07c'),
        t.beginPath(),
        t.ellipse(-8, -18, 37 - 3 * e, 10 - 1.04 * e, 0, 0.37, Math.PI * 1.55),
        t.stroke());
    for (let e = 0; e < 9; e++) {
      let d = e * 11 - 44,
        a = 6 - 8 * (d / 44) ** 2;
      p(t, xe, [d, a - 5, d + 6, a, d + 1, a + 20]);
    }
    (t.restore(), t.save(), t.translate(241, 10));
    for (let e of [-1, 1]) {
      (t.save(),
        t.scale(e, 1),
        p(t, ie, [0, 100, -42, 97, -41, 50, -50, 14, -15, 0, 0, 41]),
        p(t, Ad, [-2, 97, -39, 95, -38, 48, -46, 15, -17, 3, -2, 44]),
        (t.lineWidth = 2));
      for (let d = 0; d < 3; d++) p(t, Gt, [-17 - 3 * d, 5 + 2 * d, -4 - 3 * d, 43, -4 - 3 * d, 95], !1);
      for (let d = 0; d < 7; d++) {
        let a = 41 + 7 * d;
        (p(t, '#ffc55c', [-13, a, -35, a - 6, -30, a - 1, -19, a - 1], !1), D(t, Gt, -31, a - 5, 2, 2));
      }
      (p(t, Dt, [-42, 16, -37, 48, -37, 90, -33, 88, -33, 48]), t.restore());
    }
    (t.restore(),
      (t.fillStyle = xe),
      t.fillRect(340, 12, 4, 107),
      p(t, Dt, [336, 13, 342, 0, 348, 13, 342, 20]),
      re(t, 342, 28, 113, 81, 1.43));
  }

  function Cd(t, e) {
    let d = t.getContext('2d');
    if ((d.scale(2, 2), e === 4)) return si(d);
    let a = Q(1876 + e),
      s = e === 2,
      i = e === 3;
    if (
      ((d.fillStyle = pe(
          d,
          0,
          128,
          s ?
          ['#414760', '#a1a6a1', '#e89365'] :
          i ?
          ['#f9bc81', '#ffd889', '#c58251'] :
          ['#fffefa', '#ffefcb', '#fff4cf'],
        )),
        d.fillRect(0, 0, 500, 128),
        s)
    )
      for (let r = 0; r < 74; r++) D(d, Gt, a() * 500, 4 + 64 * a(), 0.7, 0.7);
    D(d, s ? '#fffffb' : i ? '#fff8db' : '#f3c582', s ? 355 : 122, 35, s ? 14 : 23, s ? 14 : 23);
    let n = [
      ['#bb9782', '#fbdda0', '#7a6863', '#fff7da'],
      [s ? '#434463' : '#796255', '#ba9b73', '#484248', '#f4cd84'],
      [s ? '#292a42' : '#3f4844', '#997456', ie, Dt],
    ];
    for (let r = 0; r < 3; r++) {
      let l = [];
      for (let h = 0; h <= 10; h++) {
        let f = r === 2 ? 5 : i ? 13 : 31;
        l.push([h * 50, (r === 2 ? 109 : 44 + r * 32) + f * (a() - 0.5) + 8 * Math.cos(h * 1.01 + r)]);
      }
      let c = ee(l, i ? 9 : 29 - r * 8, e * 177 + r);
      if (r === 2 && i) {
        d.save();
        let h = 0.298;
        (d.scale(h, h),
          xt(
            d,
            c.map(([f, L]) => [f / h, L / h]),
            a,
          ),
          d.restore());
      }
      if ((Le(d, c, 130, n[r], 342 + r, 0.87), r === 1 && !i))
        for (let h = 0; h < 130; h++) {
          let f = a() * 500;
          C(d, f, q(c, f) + 8, a() * (e === 1 ? 49 : 18) + 8, n[r][2], a);
        }
    }
    if (e === 0)(De(d, 206, 93, 0.81, !1), ue(d, 328, 92, 0.66, !1), Pe(d, 432, 28, 0.5, 2.1, ie));
    else if (e === 1)
      for (let r = 0; r < 16; r++) {
        let l = 42 + a() * 417;
        C(d, l, 121, 31 + Math.abs(l - 250) * a() * 0.44, ie, a, '#665448');
      }
    else
      s ?
      Ed(d, 187, 112, 2.4, !0) :
      i ?
      (d.save(),
        d.translate(316, 125),
        d.rotate(-0.11),
        (d.fillStyle = ie),
        d.fillRect(-2, -110, 4, 115),
        re(d, 0, -95, -81, 59, 1.3),
        d.restore()) :
      (Rt(d, 231, 109), C(d, 140, 122, 77, ie, a, xe), C(d, 331, 115, 54, ie, a, xe));
    for (let r = 0; r < 42; r++)
      ce(d, a() * 500, 126 + a() * 6, 14 + a() * 28, 6 + a() * 14, [ie, xe, Dt], a);
    d.globalCompositeOperation = 'destination-in';
    let o = d.createLinearGradient(0, 0, 500, 0);
    for (let r of [0, 0.115, 0.885, 1]) o.addColorStop(r, r === 0 || r === 1 ? '#0000' : '#000');
    ((d.fillStyle = o),
      d.fillRect(0, 0, 500, 128),
      (d.fillStyle = pe(d, 0, 128, ['#0000', '#000', '#000', '#000', '#000', '#000', '#000', '#0000'])),
      d.fillRect(0, 0, 500, 128),
      (d.globalCompositeOperation = 'destination-out'));
    for (let r = 0; r < 140; r++) {
      let l = 250 + Math.cos(a() * _) * 245,
        c = r % 2 ? a() * 8 : 128 - a() * 8;
      D(d, '#0009', l, c, 7 + a() * 35, 1.2 * a(), -0.03);
    }
  }
  var ge = (t, e, d = !0) =>
    `${d ? w('close', 'Zatvori', 'close') : ''}<header><small>${t}</small><h2 id="panel-title">${e}</h2></header>`,
    he = (t, e, d) => `<button class="link" data-action="${t}">${k(e)}${d}</button>`,
    zt = (t) =>
    t.persistent ? '' : '<p class="warning">Napredak se \u010Duva samo dok je igra otvorena.</p>',
    Fd = (t) => {
      if (!t || t > 3) return '';
      let e = ['', 'Zlato', 'Srebro', 'Bronza'];
      return `<span class="medal place-${t}" aria-label="${e[t]}" title="${e[t]}"><i></i><b>${t}</b></span>`;
    };

  function vd(t, e) {
    let d = t.data.scores.some((s) => s.best),
      a = e ?
      'Prati sjenku svog najboljeg nastupa i obori rekord.' :
      'U\u0111i me\u0111u prva tri da otvori\u0161 sljede\u0107u trku.';
    return `${ge('Crna Gora \xB7 1876', 'Izaberi trku')}
    ${
      d
        ? `<div class="race-modes">
      <button data-action="pack" aria-pressed="${!e}">${k('flag')}Trke</button>
      <button data-action="trial" aria-pressed="${e}">${k('clock')}Protiv sebe</button></div>`
        : ''
    }
    <p class="lead">${t.complete && !e ? 'Zlatne medalje \xB7 ' + t.golds + ' / 4' : a}</p>
    <div class="itinerary">${te
      .map((s, i) => {
        let n = t.data.scores[i],
          o = i > t.stage || (e && !n.best);
        return `<button data-action="course" data-track="${i}" ${o ? 'disabled' : ''}>
        <canvas data-place="${i}" width="262" height="163" role="img" aria-label="${s.quote}"></canvas>
        <span class="route-text"><strong>${s.name}</strong><small>${s.length} m \xB7 ${s.time}</small>
        ${n.best ? '<small class="pb">' + k('clock') + $e(n.best.time) + '</small>' : ''}</span>
        <span class="seal">${o ? k('lock') : Fd(n.place) || k('play')}</span>
      </button>`;
      })
      .join('')}</div>
    <div class="result-links"><button class="link" data-action="stable">${je}${de[t.data.mount].name}</button>
    ${he('history', 'book', 'Zapisi iz 1876.')}</div>${zt(t)}`;
  }

  function Kd(t) {
    return `${ge('Konju\u0161nica', 'Izaberi konja')}
    <div class="herd">${de
      .map(
        (e, d) => `
      <button data-action="pick" data-horse="${d}" aria-pressed="${d === t.data.mount}">
        <span class="cameo">${Fe(d, !0)}</span>
        <span><strong>${e.name}</strong><small>${e.trait}</small><span>${e.note}</span></span>
        <i>${d === t.data.mount ? k('check') : ''}</i>
      </button>`,
      )
      .join('')}</div>
    ${oe('close', 'Spreman', 'check')}${zt(t)}`;
  }

  function yd() {
    let t = [
      [
        k('prev'),
        'Skretanje',
        'A \xB7 D',
        'Dodirni strelicu ili prevuci prst lijevo ili desno. Obi\u0111i sporije jaha\u010De.',
      ],
      [
        k('dash'),
        'Galop',
        'Shift',
        'Dr\u017Ei za ubrzanje. Pusti prije nego \u0161to se iscrpi\u0161 da konj povrati snagu.',
      ],
      [
        k('jump'),
        'Skok',
        'Space',
        'Kad zasija dugme za skok, dodirni ga ili kucni po stazi. Prepreku mo\u017Ee\u0161 i zaobi\u0107i.',
      ],
      [je, 'Potkovice', '', 'Svaka vra\u0107a snagu. Pokupi tri zaredom za nalet brzine.'],
    ];
    return `${ge('Galop \xB7 1876', 'Kako igrati')}
    <p class="lead">Konj kre\u0107e sam. Zavr\u0161i me\u0111u prva tri da otvori\u0161 sljede\u0107u trku.</p>
    <div class="help-list">${t.map(([e, d, a, s], i) => `<div><span class="sigil s${i}">${e}</span><div><strong>${d}</strong>${a ? '<kbd>' + a + '</kbd>' : ''}<p>${s}</p></div></div>`).join('')}</div>
    <p class="help-note">U zavjetrini drugog jaha\u010Da sporije tro\u0161i\u0161 snagu. Iza\u0111i iz zavjetrine kad si spreman da ga obi\u0111e\u0161.</p>
    ${oe('close', 'Jasno', 'check')}`;
  }

  function Wd(t) {
    return hd(t).replace(
      /<aside>.*?<\/aside>/,
      '<aside>Vuk, ostali jaha\u010Di i konji\u010Dke trke su izmi\u0161ljeni. Staze su nadahnute krajevima iz pohoda 1876. godine.</aside>',
    );
  }

  function Nd(t, e, d) {
    return `${ge(t.track.name + ' \xB7 ' + t.player.horse.name, 'Pauza')}
    <p class="lead">${t.trial ? 'Protiv sebe' : t.rank + '. mjesto'} \xB7 Jo\u0161 ${Math.ceil(t.remaining)} m</p>
    ${oe('close', 'Nastavi')}
    <div class="pause-options">${he('again', 'restart', 'Ponovo')}${he('help', 'gamepad', 'Kako igrati')}
    ${cd(e, d)}${he('leave', 'home', 'Glavni meni')}</div>`;
  }

  function xd(t) {
    return `${ge('Trka je u toku', t ? 'Ponovo od starta?' : 'Napusti trku?')}
    <p class="lead">Ova trka se ne\u0107e sa\u010Duvati.</p>
    ${oe(t ? 'restart' : 'home', t ? 'Ponovo' : 'Napusti', t ? 'restart' : 'exit')}
    <div>${he('close', 'prev', 'Nazad')}</div>`;
  }

  function Gd(t, e, d) {
    let a = t.player,
      s = t.trial,
      i = t.index === te.length - 1,
      n = t.rank <= 3,
      o = !s && n && !i,
      r = d.newGold && e.golds === te.length,
      l = s ?
      d.personal ?
      'Novi rekord!' :
      'Na cilju' :
      r ?
      '\u010Cetiri zlata!' :
      t.rank === 1 ?
      'Pobjeda!' :
      t.rank + '. mjesto',
      c = d.previous ?
      Math.abs(d.previous - a.finish)
      .toFixed(2)
      .replace('.', ',') + ' s' :
      '',
      h = '';
    s
      ?
      (h = c + (d.personal ? ' br\u017Ee od svog rekorda.' : ' do rekorda.')) :
      r ?
      (h = 'Pobijedio si u sve \u010Detiri trke od Grahova do Vu\u010Djeg dola.') :
      n && i ?
      (h = 'Pro\u0161ao si sve \u010Detiri staze! Zlato \xB7 ' + e.golds + ' / 4') :
      o ?
      (h =
        (d.unlocked ? 'Otklju\u010Dana staza \xB7 ' : 'Sljede\u0107a trka \xB7 ') +
        te[t.index + 1].name) :
      (h =
        a.misses >= 2 ?
        'Sko\u010Di kad dugme zasija ili zaobi\u0111i prepreku.' :
        'Uzmi tri potkovice zaredom za dodatnu brzinu.');
    let f = t.standings
      .map(
        (L, u) =>
        `<li class="${L === a ? 'you' : ''}"><b>${u + 1}.</b><span>${L.name}</span><em>${L.finish ? $e(L.finish) : '\u2212' + Math.ceil(t.track.length - L.d) + ' m'}</em></li>`,
      )
      .join('');
    return `${ge(t.track.name + ' \xB7 ' + a.horse.name, l, !1)}
    <div class="podium">
      <div class="trophy">
        ${s ? k('clock') : Fd(t.rank) || k('flag')}
        <div class="total-time"><strong>${$e(a.finish)}</strong><small>${d.personal ? (d.previous ? 'Novi rekord' : 'Li\u010Dni rekord') : 'Rekord \xB7 ' + $e(d.previous)}</small></div>
        <div class="race-stats"><span title="Potkovice" aria-label="Potkovice \xB7 ${a.collected}">${je}${a.collected}</span><span title="\u010Cisti skokovi" aria-label="\u010Cisti skokovi \xB7 ${a.clean}">${k('jump')}${a.clean}</span></div>
      </div>
      <ol class="finishers">${f}</ol>
    </div>
    <p class="verdict">${h}</p>
    ${oe(o ? 'next' : i && n && !s ? 'tracks' : 'restart', o ? 'Dalje' : i && n && !s ? 'Trke' : 'Ponovo', o ? 'next' : i && n && !s ? 'flag' : 'restart')}
    <div class="result-links">${he('home', 'home', 'Meni')}${o || (!s && n) ? he('restart', 'restart', 'Ponovo') : he('tracks', 'flag', 'Trke')}
    ${s ? he('full', 'play', 'Trka') : he('beat', 'clock', 'Protiv sebe')}</div>${zt(e)}`;
  }

  function zd(t, e) {
    let d = t.querySelector('.plate');
    d && Cd(d, e);
    for (let a of t.querySelectorAll('[data-place]')) {
      let s = Number(a.dataset.place),
        i = le[s],
        n = Q(26 + s),
        o = a.getContext('2d');
      (me(o, 262, 163, i.sky, 228 + s, 0.24), be(o, s % 2 ? 77 : 191, 49, 23, i.sun[0], i.sun[1]));
      for (let r = 0; r < 3; r++) {
        let l = ee(
          Array.from({
            length: 8
          }, (c, h) => [h * 38, 61 + r * 25 + (n() - 0.5) * 54]),
          31,
          r + s,
        );
        Le(o, l, 165, i.ridges[r], 21 + s);
      }
      (p(o, i.field, [0, 124, 98, 116, 262, 123, 262, 165, 0, 165]),
        p(o, i.sand, [141, 119, 90, 145, 142, 164, 201, 164, 121, 143, 148, 119]));
      for (let r = 0; r < 15; r++)
        C(o, r % 2 ? n() * 79 : 226 + n() * 32, 126 + n() * 42, 26 + n() * 80, i.pine[0], n, i.pine[1]);
      ((o.fillStyle = '#241a2d'), o.fillRect(72, 43, 4, 104), re(o, 76, 45, 71, 39, 0.55 + s));
    }
  }
  var v = document.querySelector('#app'),
    x = new dt(),
    g = new mt(x.data.sound, dd),
    ze = window.matchMedia('(prefers-reduced-motion: reduce)');
  sd();
  v.innerHTML = `<section id="cover">${ud(x.data.mount)}</section>
<section class="racing" aria-label="Konji\u010Dka trka" hidden></section>
<div class="grain" aria-hidden="true"></div>
<dialog aria-labelledby="panel-title"><div class="sheet"></div></dialog>`;
  var Ee = v.querySelector('#cover'),
    _d = new et(Ee),
    se = v.querySelector('.racing'),
    Be = v.querySelector('dialog'),
    Se = v.querySelector('.sheet'),
    kt = [],
    G = () => kt.at(-1),
    M,
    Pt = !1,
    Ge = 0,
    Ae = performance.now(),
    qd = 0,
    qt = 0,
    jt = 0,
    wt = 0;

  function qe() {
    for (let e of v.querySelectorAll('.tool[data-action="sound"]'))
      (e.setAttribute('aria-label', (e.title = g.enabled ? 'Isklju\u010Di zvuk' : 'Uklju\u010Di zvuk')),
        (e.innerHTML = k(g.enabled ? 'sound' : 'mute')));
    let t = Ee.querySelector('[data-action="screen"]');
    ((t.hidden = !document.fullscreenEnabled),
      t.setAttribute(
        'aria-label',
        (t.title = document.fullscreenElement ? 'Iza\u0111i iz cijelog ekrana' : 'Cijeli ekran'),
      ),
      (t.innerHTML = k(document.fullscreenElement ? 'collapse' : 'fullscreen')),
      (Ee.querySelector('.start span').innerHTML = k('play') + (x.next ? 'Nastavi' : 'Igraj')));
  }

  function Tt() {
    !v.clientWidth ||
      !v.clientHeight ||
      (M ? (M.scene.resize(), M.scene.draw(0)) : _d.resize(v.clientWidth, v.clientHeight),
        (Ae = performance.now()));
  }

  function Ot() {
    G() ?
      g.set(G() === 'results' ? 'end' : 'quiet') :
      M ?
      g.set(M.game.phase === 'finish' ? 'end' : 'run') :
      g.set('menu');
  }

  function _t() {
    ((kt.length = 0), Be.open && Be.close(), Ot(), (Ae = performance.now()));
  }

  function Qe(t = !1) {
    let e = G();
    if (!e) return _t();
    let d = t ? document.activeElement?.dataset : null,
      a;
    switch (e) {
      case 'tracks':
        a = vd(x, Pt);
        break;
      case 'stable':
        a = Kd(x);
        break;
      case 'help':
        a = yd();
        break;
      case 'history':
        a = Wd(Ge);
        break;
      case 'pause':
        a = Nd(M.game, g.enabled, g.score);
        break;
      case 'again':
      case 'leave':
        a = xd(e === 'again');
        break;
      case 'results':
        a = Gd(M.game, x, M.reward);
        break;
    }
    let s = t ? Se.scrollTop : 0;
    ((Be.dataset.panel = e), (Se.innerHTML = a), zd(Se, Ge), Be.open || Be.showModal());
    let i = [...Se.querySelectorAll('button:not(:disabled)')];
    ((
        (d && i.find((o) => o.dataset.action === d.action && o.dataset.horse === d.horse)) ||
        Se.querySelector('.primary') ||
        i[0]
      )?.focus({
        preventScroll: !0
      }),
      (Se.scrollTop = s),
      Ot());
  }

  function Me(t) {
    (M?.hud.clear(), G() !== t && kt.push(t), Qe());
  }

  function Ht() {
    if (G() === 'results') return ea();
    (kt.pop(), Qe());
  }

  function ea() {
    (M?.hud.clear(),
      (M = void 0),
      (se.hidden = !0),
      se.replaceChildren(),
      (Ee.hidden = !1),
      _t(),
      qe(),
      Tt());
  }

  function Ve(t, e = !1) {
    if (!te[t] || t > x.stage) return;
    let d = x.data.scores[t].best;
    if (e && !d) return;
    (_t(), (Ee.hidden = !0), (se.hidden = !1));
    let a = new st(t, x.data.mount, e ? d : void 0),
      s = new bt(se, a),
      i = new lt(se.querySelector('canvas'), a, ze.matches);
    ((M = {
        game: a,
        hud: s,
        scene: i
      }),
      (wt = 0),
      (jt = 0),
      g.start(),
      qe(),
      i.draw(0),
      (Ae = performance.now()));
  }

  function Ye(t, e) {
    let d = M?.game;
    switch ((g.unlock(), t)) {
      case 'screen': {
        (document.fullscreenElement ?
          document.exitFullscreen() :
          document.documentElement.requestFullscreen()
        ).catch(() => {});
        break;
      }
      case 'score':
        (g.toggleScore(), G() === 'pause' && Qe(!0));
        break;
      case 'sound':
        ((g.enabled = !g.enabled),
          (x.data.sound = g.enabled),
          x.save(),
          g.unlock(),
          g.level(),
          qe(),
          G() === 'pause' && Qe(!0));
        break;
      case 'play':
        Ve(x.next);
        break;
      case 'tracks':
        ((Pt = !1), Me('tracks'));
        break;
      case 'pack':
      case 'trial':
        ((Pt = t === 'trial'), Qe(!0));
        break;
      case 'course':
        Ve(Number(e?.dataset.track), Pt);
        break;
      case 'stable':
      case 'help':
      case 'leave':
      case 'again':
        Me(t);
        break;
      case 'pick': {
        let a = Number(e?.dataset.horse);
        de[a] && ((x.data.mount = a), x.save(), (Ee.querySelector('.mount').innerHTML = Fe(a)), Qe(!0));
        break;
      }
      case 'history':
        ((Ge = 0), Me('history'));
        break;
      case 'page-prev':
      case 'page-next':
        ((Ge = (Ge + (t === 'page-prev' ? -1 : 1) + Jt) % Jt), Qe());
        break;
      case 'home':
        ea();
        break;
      case 'close':
        Ht();
        break;
      case 'pause':
        d && d.phase !== 'finish' && !G() && Me('pause');
        break;
      case 'restart':
        d && Ve(d.index, !!d.trial);
        break;
      case 'next':
        d && Ve(d.index + 1);
        break;
      case 'beat':
        d && Ve(d.index, !0);
        break;
      case 'full':
        d && Ve(d.index);
        break;
    }
    g.tap();
  }
  v.addEventListener('click', (t) => {
    let e = t.target.closest('[data-action]');
    e && !e.disabled ? Ye(e.dataset.action, e) : t.target === Be && Ht();
  });
  Be.addEventListener('cancel', (t) => {
    (t.preventDefault(), Ht());
  });
  se.addEventListener('pointerdown', (t) => {
    M && !G() && t.button === 0 && (g.unlock(), M.hud.down(t));
  });
  se.addEventListener('pointermove', (t) => M?.hud.move(t));
  se.addEventListener('pointerup', (t) => M?.hud.up(t));
  se.addEventListener('pointercancel', (t) => M?.hud.release(t.pointerId));
  se.addEventListener('lostpointercapture', (t) => M?.hud.release(t.pointerId));
  se.addEventListener('contextmenu', (t) => t.preventDefault());
  window.addEventListener('keydown', (t) => {
    if (t.altKey || t.ctrlKey || t.metaKey) return;
    if (G()) {
      if (t.repeat) return;
      (G() === 'pause' && t.code === 'KeyP' && Ht(),
        G() === 'history' && ['ArrowLeft', 'ArrowRight'].includes(t.code) &&
        (t.preventDefault(), Ye(t.code === 'ArrowLeft' ? 'page-prev' : 'page-next')));
      return;
    }
    if (t.code === 'KeyM' && !t.repeat) {
      Ye('sound');
      return;
    }
    if (t.code === 'KeyF' && !t.repeat && document.fullscreenEnabled) {
      Ye('screen');
      return;
    }
    if (!M) {
      t.code === 'Enter' && !t.target.closest('button') && !t.repeat && (t.preventDefault(), Ye('play'));
      return;
    }
    if (t.code === 'Escape' || t.code === 'KeyP') {
      (t.preventDefault(), t.repeat || Ye('pause'));
      return;
    }
    let e = Yd[t.code];
    e && (t.preventDefault(), t.repeat || (g.unlock(), M.hud.press(t.code, e)));
  });
  window.addEventListener('keyup', (t) => M?.hud.release(t.code));

  function ed() {
    let t = document.hidden || !document.hasFocus();
    ((g.suspended = t),
      g.level(),
      t && M && !G() && M.game.phase !== 'finish' && Me('pause'),
      (Ae = performance.now()));
  }
  document.addEventListener('visibilitychange', ed);
  window.addEventListener('blur', ed);
  window.addEventListener('focus', ed);
  window.addEventListener('pagehide', () => {
    M && !G() && M.game.phase !== 'finish' && Me('pause');
  });
  document.addEventListener('fullscreenchange', qe);
  ze.addEventListener('change', () => {
    (M && (M.scene.reduced = ze.matches), Tt());
  });
  var wd = v.clientWidth,
    Od = v.clientHeight;
  new ResizeObserver(() => {
    (wd === v.clientWidth && Od === v.clientHeight) ||
    ((wd = v.clientWidth), (Od = v.clientHeight), Tt());
  }).observe(v);

  function ta(t) {
    requestAnimationFrame(ta);
    let e = ni((t - Ae) / 1e3);
    if (((Ae = t), document.hidden || G())) return;
    if (!M) {
      !ze.matches && t - qt > 26 && ((qd += Math.min(0.1, (t - qt) / 1e3)), _d.paint(qd), (qt = t));
      return;
    }
    let {
      game: d,
      hud: a,
      scene: s
    } = M;
    if (d.phase === 'finish') {
      ((wt += e), ze.matches || s.draw(e), wt > 1 && Me('results'));
      return;
    }
    for (jt += e; jt >= J && (a.step(), d.step(), (jt -= J), !d.player.finish););
    for (let i of d.events)
      (s.effect(i), a.react(i), g.event(i, d), i === 'finish' && (a.clear(), (M.reward = x.result(d))));
    ((d.events.length = 0),
      s.draw(e),
      a.paint(),
      g.gallop(d, a.buttons.jump.classList.contains('ready'), e));
  }
  var ni = (t) => Math.max(0, Math.min(0.14, t));
  qe();
  Tt();
  Ot();
  requestAnimationFrame(ta);
})();