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
  var Ma = './audio/track.mp3';
  var Oe = localSoundEffects[0];
  var Pe = localSoundEffects[1];
  var He = localSoundEffects[2];
  var Be = localSoundEffects[3];
  var _e = localSoundEffects[4];
  var da = localSoundEffects[5];
  var ea = localSoundEffects[6];
  var aa = localSoundEffects[7];
  var Wd = localSoundEffects[8];
  var ta = localSoundEffects[9];
  var ia = localSoundEffects[10];
  var ra = localSoundEffects[11];
  var na = localSoundEffects[12];
  var qd = localSoundEffects[13];
  var La = localSoundEffects[14];
  var sa = localSoundEffects[15];
  var la = localSoundEffects[16];
  var W = Math.PI * 2,
    X = (d, e = 0, a = 1) => Math.min(a, Math.max(e, d)),
    Q = (d, e, a) => d + (e - d) * a,
    q = (d) => ((d = X(d)), d * d * (3 - 2 * d)),
    w = (d, e) => ((d % e) + e) % e;
  function Z(d) {
    let e = () => {
      d = (d + 1831565813) | 0;
      let a = Math.imul(d ^ (d >>> 15), d | 1);
      return ((a ^= a + Math.imul(a ^ (a >>> 7), a | 61)), ((a ^ (a >>> 14)) >>> 0) / 4294967296);
    };
    return ((e.state = () => d), e);
  }
  function cd(d, e, a = 1) {
    let t = document.createElement('canvas');
    ((t.width = Math.ceil(d * a)), (t.height = Math.ceil(e * a)));
    let i = t.getContext('2d');
    return (i.scale(a, a), i);
  }
  function D(d, e, a, t = !0) {
    (d.beginPath(), d.moveTo(a[0], a[1]));
    for (let i = 2; i < a.length; i += 2) d.lineTo(a[i], a[i + 1]);
    t ? ((d.fillStyle = e), d.fill()) : ((d.strokeStyle = e), d.stroke());
  }
  function u(d, e, a, t, i, r, n = 0) {
    ((d.fillStyle = e),
      d.beginPath(),
      d.ellipse(a, t, Math.max(0, i), Math.max(0, r), n, 0, W),
      d.fill());
  }
  function Zd(d, e, a, t) {
    let i = d.createLinearGradient(0, e, 0, a);
    return (t.forEach((r, n) => i.addColorStop(n / (t.length - 1), r)), i);
  }
  function yd(d, e, a, t, i, r = 0.3) {
    let n = Z(i);
    ((d.fillStyle = Zd(d, 0, a, t)), d.fillRect(0, 0, e, a), d.save());
    for (let L = 0; L < 25; L++) {
      let s = (n() * 1.2 - 0.1) * e,
        l = (n() * 0.64 - 0.04) * a,
        o = (0.08 + n() * 0.24) * e,
        $ = o * (0.025 + 0.13 * n()),
        h = n() < 0.35 ? '#9c6951' : '#fff6d0';
      for (let H = 0; H < 22; H++) {
        let c = n() * 2 - 1,
          f = s + c * o,
          P = l - $ * (1 - c * c) * n() - 6 * c,
          J = (0.15 + n() * 0.8) * o;
        ((d.globalAlpha = r * (0.02 + 0.21 * n())),
          D(d, h, [
            f - J,
            P + 6,
            f - J * 0.45,
            P,
            f,
            P - n() * $ * 0.7,
            f + J,
            P - 4,
            f + J * 0.1,
            P + n() * 5,
          ]));
      }
    }
    d.restore();
  }
  function zd(d, e, a, t, i, r) {
    let n = d.createRadialGradient(e, a, 0, e, a, 2.25 * t);
    (n.addColorStop(0, r),
      n.addColorStop(1, r.slice(0, 7) + '00'),
      (d.fillStyle = n),
      d.fillRect(e - 2.25 * t, a - 2.25 * t, t * 4.5, t * 4.5),
      u(d, i, e, a, t, t));
  }
  function Dd(d, e, a, t, i, r, n) {
    let L = t * (r() - 0.5) * 0.17;
    D(d, i, [e - 0.024 * t, a, e + L, a - t, e + 0.03 * t, a]);
    for (let s = 0; s < 8; s++) {
      let l = s / 10,
        o = e + L * (1 - l),
        $ = a - t + t * l,
        h = (0.07 + 0.23 * l) * t * (0.66 + r() * 0.45),
        H = h * (0.69 + 0.52 * r());
      (D(d, i, [
        o,
        $,
        o - h * 0.65,
        $ + t * 0.14,
        o - h * 0.46,
        $ + t * 0.13,
        o - h,
        $ + t * 0.2,
        o - h * 0.45,
        $ + t * 0.18,
        o - h * 0.64,
        $ + t * 0.23,
        o,
        $ + t * 0.19,
        o + H,
        $ + t * 0.215,
        o + H * 0.75,
        $ + t * 0.156,
        o + H * 0.88,
        $ + t * 0.174,
      ]),
        n &&
          D(d, n, [
            o,
            $ + 0.025 * t,
            o - h,
            $ + 0.2 * t,
            o - h * 0.4,
            $ + 0.14 * t,
            o - h * 0.5,
            $ + 0.174 * t,
            o - h * 0.02,
            $ + 0.136 * t,
          ]));
    }
  }
  function Id(d, e, a, t, i, r, n) {
    let L = e + t * (0.12 + n() * 0.3),
      s = e + t * (0.46 + n() * 0.35);
    (D(d, r[0], [
      e,
      a,
      L,
      a - i * 0.86,
      s,
      a - i,
      e + t * 0.93,
      a - i * 0.61,
      e + t,
      a,
      e + t * 0.52,
      a + i * 0.1,
    ]),
      D(d, r[1], [
        e,
        a,
        L,
        a - i * 0.87,
        s,
        a - i,
        e + t * 0.35,
        a - i * 0.4,
        e + t * 0.4,
        a - i * 0.42,
        e + t * 0.24,
        a - i * 0.15,
        e + t * 0.13,
        a - i * 0.19,
      ]),
      D(d, r[2], [
        L,
        a - i * 0.86,
        s,
        a - i,
        e + t * 0.93,
        a - i * 0.61,
        s - t * 0.07,
        a - i * 0.76,
        e + t * 0.27,
        a - i * 0.65,
      ]),
      D(d, r[2], [e + t * 0.39, a - i * 0.19, s, a - i * 0.72, e + t * 0.51, a - i * 0.38]));
  }
  function fd(d, e, a) {
    let t = Z(a),
      i = [d[0]],
      r = ([n, L], [s, l], o) => {
        if (s - n < 4) {
          i.push([s, l]);
          return;
        }
        let $ = 0.4 + t() * 0.2,
          h = [Q(n, s, $), Q(L, l, $) + (t() - 0.5) * o];
        (r([n, L], h, o * 0.61), r(h, [s, l], o * 0.61));
      };
    for (let n = 1; n < d.length; n++) r(d[n - 1], d[n], e);
    return i;
  }
  function Qd(d, e) {
    let a = 0,
      t = d.length - 1;
    for (; t - a > 1;) {
      let s = (a + t) >> 1;
      d[s][0] <= e ? (a = s) : (t = s);
    }
    let [i, r] = d[a],
      [n, L] = d[t];
    return Q(r, L, X((e - i) / (n - i)));
  }
  function xd(d, e, a, t, i, r = 1) {
    let [n, L, s, l] = t,
      o = Z(i),
      $ = e.at(-1)[0];
    (d.save(), d.beginPath(), d.moveTo(e[0][0], a));
    for (let [h, H] of e) d.lineTo(h, H);
    (d.lineTo($, a), d.closePath(), (d.fillStyle = n), d.fill(), d.clip());
    for (let h = 0; h < e.length - 2; h += 3) {
      let [H, c] = e[h],
        f = Math.min(e.length - 1, h + 3 + ((o() * 22) | 0)),
        P = (e[f][0] - H) * (0.68 + o() * 2) * r,
        J = e[f][1] > c ? 1 : -1,
        m = H + P * J,
        R = e.slice(h, f + 1).flat(),
        U = [
          m + 6,
          c + P * 0.51,
          m + P * 0.25,
          c + P * 0.81,
          m,
          c + P,
          H + P * J * 0.48,
          c + P * 0.5,
          H + P * J * 0.32,
          c + P * 0.45,
        ];
      ((d.globalAlpha = 0.17 + o() * 0.58), D(d, J > 0 ? s : L, [...R, ...U]));
      let j = J > 0 && o() < 0.78 ? n : l;
      for (let S = 0; S < 5; S++) {
        let G = Q(H, e[f][0], o()),
          A = Qd(e, G) + o() * P * 0.33,
          k = P * (0.15 + o() * 0.49),
          y = k * (J * 0.68 + (o() - 0.5) * 0.82);
        D(d, j, [
          G,
          A,
          G + 1.6 + o() * k * 0.18,
          A + k * 0.1,
          G + y * 0.48,
          A + k * 0.54,
          G + y * 0.6,
          A + k * 0.56,
          G + y,
          A + k,
          G + y * 0.22,
          A + k * 0.42,
          G + y * 0.27,
          A + k * 0.39,
        ]);
      }
    }
    d.globalAlpha = 0.7;
    for (let h = 1; h < e.length; h += 2) {
      let [H, c] = e[h],
        [f, P] = e[h - 1];
      P > c && D(d, l, [f, P, H, c, H - 2, c + 2, H - 2 - o() * 8, c + o() * 9]);
    }
    d.restore();
  }
  function Je(d, e, a, t, i) {
    let r = i ? '#75645b' : '#ffe1aa',
      n = i ? '#323941' : '#ac7962',
      L = i ? '#4a363c' : '#a14228',
      s = i ? '#15202c' : '#343944';
    (d.save(), d.translate(e, a), d.scale(t, t));
    let l = 27;
    (D(d, n, [0, 0, 0, -l, 22, -l + 1, 22, 0]),
      D(d, r, [-20, -1, -20, -l, -10, -l - 14, 1, -l, 1, 0]),
      D(d, L, [-11, -l - 15, 12, -l - 14, 26, -l + 2, 2, -l + 2]),
      D(d, s, [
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
      (d.fillStyle = s),
      d.fillRect(-14, -14, 7, 14),
      d.fillRect(-13, -l + 3, 5, 6),
      d.fillRect(5, -l + 6, 4, 7),
      d.fillRect(14, -l + 6, 4, 7),
      i && ((d.fillStyle = '#ffae4d'), d.fillRect(5, -l + 6, 3, 5), d.fillRect(-12, -l + 4, 3, 4)),
      d.restore());
  }
  function Sa(d, e, a) {
    let t = '#ffdfa3',
      i = '#be885a',
      r = '#493a38',
      n = '#e7b778';
    (d.save(),
      d.translate(e, a),
      u(d, i, 49, -12, 11, 15),
      D(d, r, [40, -20, 51, -29, 61, -20]),
      D(d, i, [0, 0, 0, -33, 48, -36, 49, -6]),
      D(d, t, [-33, 0, -33, -34, -16, -51, 2, -34, 2, 0]),
      D(d, r, [-36, -31, -16, -55, 35, -54, 52, -34, 1, -32, -16, -49]),
      D(d, '#9c4931', [-13, -52, 34, -53, 50, -35, 3, -35]),
      D(d, t, [-25, -46, -25, -66, -16, -75, -7, -66, -7, -46]),
      D(d, r, [-28, -65, -16, -78, -4, -65, -9, -65, -16, -73, -24, -65]),
      (d.fillStyle = r),
      d.fillRect(-17, -85, 2, 10),
      d.fillRect(-20, -82, 8, 1.7),
      d.fillRect(-21, -61, 10, 11),
      u(d, r, -16, -61, 5, 6),
      D(d, n, [-20, -52, -18, -60, -14, -60, -12, -52]),
      (d.fillStyle = i),
      d.fillRect(-27, -48, 22, 2),
      (d.fillStyle = r),
      d.fillRect(-21, -14, 10, 14),
      d.fillRect(20, -28, 3.5, 13),
      d.fillRect(53, -17, 2, 6),
      u(d, i, -16, -32, 5.8, 5.8),
      u(d, t, -16, -32, 3.9, 3.9),
      u(d, i, -16, -32, 2.5, 2.5),
      (d.fillStyle = n));
    for (let L = 0; L < 6; L++) d.fillRect(L % 2 === 0 ? -33 : -5, -8 - L * 4, 6, 1.6);
    d.restore();
  }
  function Za(d, e, a, t, i) {
    let r = Z(424);
    (d.save(), d.translate(e, a), d.scale(t, t));
    let n = i ? '#1a2a33' : '#364541',
      L = i ? '#2a3b43' : '#757047';
    for (let s = 0; s < 16; s++) {
      let l = r() * 262 - 131;
      Dd(d, l, 0.28 * Math.abs(l), 28 + r() * 38, n, r, L);
    }
    i ? Je(d, 20, -17, 1.12, !0) : Sa(d, 23, -11);
    for (let s = 0; s < 8; s++) {
      let l = s * 29 - 93;
      Je(d, l, Math.abs(l) * 0.27 + 3, 0.57 + r() * 0.35, i);
    }
    for (let s = 0; s < 44; s++) {
      let l = r() * 255 - 122;
      u(d, n, l, Math.abs(l) * 0.22 + 10, 8 + r() * 17, 4 + r() * 13);
    }
    for (let s = 0; s < 6; s++) {
      let l = s * 39 - 134;
      Je(d, l, Math.abs(l) * 0.16 + 31, 0.66 + r() * 0.38, i);
    }
    for (let s = 0; s < 38; s++) {
      let l = r() * 288 - 133;
      u(d, n, l, Math.abs(l) * 0.14 + 29, 9 + r() * 17, 5 + r() * 12);
    }
    d.restore();
  }
  function Ca(d, e, a, t, i, r) {
    let n = Z(55);
    for (let L = 0; L < 7; L++) {
      let s = L * 0.14,
        l = i * (1.5 + n() * 0.85) + L * 3.1,
        o = Math.sin(l) * 0.48 - 0.22;
      (d.save(),
        d.translate(e - s * t * 145, a + t * (s * 40 + n() * 18 + 3 * Math.sin(l * 0.61))),
        d.scale(t * (1 - s * 0.42), t * (1 - s * 0.42)),
        (d.fillStyle = r),
        d.beginPath(),
        d.moveTo(-12, 6 * o),
        d.quadraticCurveTo(-4, 8 * o - 3, 0, 0),
        d.quadraticCurveTo(4, 8 * o - 4, 13, 8 * o - 1),
        d.quadraticCurveTo(5, 7 * o - 1, 0, 3),
        d.quadraticCurveTo(-5, 7 * o, -12, 6 * o),
        d.fill(),
        d.restore());
    }
  }
  function ja(d) {
    let e = Z(1876),
      a = 272,
      t = cd(a, a),
      i = t.createImageData(a, a);
    for (let r = 0; r < i.data.length; r += 4) {
      let n = (e() + e() + e()) / 3 - 0.5,
        L = n > 0;
      ((i.data[r] = L ? 255 : 31),
        (i.data[r + 1] = L ? 249 : 19),
        (i.data[r + 2] = L ? 220 : 17),
        (i.data[r + 3] = Math.round(Math.abs(n) * 79)));
    }
    t.putImageData(i, 0, 0);
    for (let r = 0; r < 390; r++) {
      t.strokeStyle = e() < 0.5 ? '#ffebcc27' : '#3c29191a';
      let n = e() * a,
        L = e() * a;
      (t.beginPath(),
        t.moveTo(n, L),
        t.lineTo(n + 1 + e() ** 6 * 13, L - 2 * e()),
        (t.lineWidth = 0.75),
        t.stroke());
    }
    d.style.setProperty('--field-paper', 'url(' + t.canvas.toDataURL() + ')');
  }
  var ka = (d) => Math.floor(d + 1e-7);
  function $d(d) {
    let e = ka(d);
    return Math.floor(e / 60) + ':' + String(e % 60).padStart(2, '0');
  }
  var pe = (d, e) => ka(d) <= e;
  function ue(d, e, a, t, i, r, n = !1) {
    let L = w(r * 2.2, Math.PI * 2),
      s = Math.abs(t);
    (d.save(), d.translate(e, a), t < 0 && d.scale(-1, 1));
    let l = (f, P) => {
      let J = f * 7.6 - L + P * 1.5,
        m = Math.sin(J) * 0.095 + Math.cos(J * 2 - 0.65) * 0.037;
      return [
        s * (f + f * (0.065 * Math.sin(J - 0.9) + 0.077 * (1 - P))),
        i * (P + f * (m + (n ? -0.67 : -0.14)) + (0.48 - P) * Math.sin(J + 1) * f * 0.13),
      ];
    };
    function o(f, P, J = 5) {
      ((d.fillStyle = f), d.beginPath());
      for (let m = 0; m < P.length; m++) {
        let R = P[m],
          U = P[(m + 1) % P.length];
        for (let j = 0; j < J; j++) {
          let S = j / J,
            G = 1 - S,
            [A, k] = l(R[0] * G + U[0] * S, R[1] * G + U[1] * S);
          !j && !m ? d.moveTo(A, k) : d.lineTo(A, k);
        }
      }
      (d.closePath(), d.fill());
    }
    let $ = (f, P, J, m, R, U = 12) =>
        o(
          R,
          [
            [f, P],
            [J, P],
            [J, m],
            [f, m],
          ],
          U,
        ),
      h = '#c22418',
      H = '#ffebbf';
    ($(0, 0, 1, 1, h, 26),
      $(0.014, 0.018, 0.98, 0.98, H, 26),
      $(0.072, 0.085, 0.921, 0.913, h, 26),
      o('#ed4220', [
        [0.074, 0.092],
        [0.91, 0.092],
        [0.66, 0.12],
        [0.43, 0.13],
        [0.56, 0.14],
        [0.074, 0.19],
      ]),
      o('#a61b18', [
        [0.065, 0.86],
        [0.41, 0.82],
        [0.21, 0.81],
        [0.86, 0.76],
        [0.93, 0.83],
        [0.93, 0.91],
        [0.08, 0.92],
      ]),
      o(H, [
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
    for (let f of [0.459, 0.486, 0.53]) $(f, 0.46, f + 0.012, 0.54, '#a02a1f', 2);
    ($(0.459, 0.49, 0.487, 0.505, '#a02a1f', 2),
      $(0.513, 0.526, 0.524, 0.54, '#a02a1f', 1),
      $(0.523, 0.46, 0.55, 0.47, '#a02a1f', 2),
      $(0.523, 0.53, 0.55, 0.54, '#a02a1f', 2));
    let c = n ? 64 : 14;
    for (let f = 0; f < c; f++) {
      let P = f / c,
        J = Math.sin(P * 7.6 - L + 0.3);
      d.globalAlpha = 0.02 + 0.44 * J * J;
      let m = P + 0.052 * Math.cos(L);
      o(
        J > 0 ? '#541423' : '#ff7930',
        [
          [Math.min(1, Math.max(0, m)), 0],
          [Math.min(1, Math.max(0, m + 1.06 / c)), 0],
          [Math.min(1, P + 1.06 / c), 1],
          [P, 1],
        ],
        3,
      );
    }
    ((d.globalAlpha = 0.42),
      o('#6d1320', [
        [0, 0],
        [0.27, 0.33],
        [0.08, 0.08],
        [0.29, 0.2],
        [0.02, 0.04],
      ]),
      o('#68121c', [
        [0, 1],
        [0.44, 0.59],
        [0.15, 0.761],
        [0.59, 0.38],
        [0.09, 0.65],
        [0, 0.73],
      ]),
      o('#741920', [
        [0.15, 0.99],
        [0.43, 0.79],
        [0.6, 0.77],
        [0.37, 0.84],
      ]),
      d.restore());
  }
  var Te = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 820 920" fill="#12212a" aria-hidden="true">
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
  var Ya = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 0 160 120" xmlns:xlink="http://www.w3.org/1999/xlink" fill="#18272c" aria-hidden="true">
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
  var a0 = {
    sound:
      '<path d="M4 12h5l7-6v20l-7-6H4z" fill="currentColor"/><path d="M21 11q5 5 0 10M25 7q9 9 0 18"/>',
    music:
      '<path d="M11 24V8l15-4v16M11 12l15-4"/><g fill="currentColor"><ellipse cx="7.5" cy="24.2" rx="3.8" ry="3.1"/><ellipse cx="22.5" cy="20.2" rx="3.8" ry="3.1"/></g>',
    mute: '<path d="M4 12h5l7-6v20l-7-6H4z" fill="currentColor"/><path d="m22 12 7 8m0-8-7 8"/>',
    fullscreen: '<path d="M5 12V5h7m8 0h7v7m0 8v7h-7m-8 0H5v-7"/>',
    collapse: '<path d="M12 5v7H5m22 0h-7V5m0 22v-7h7M5 20h7v7"/>',
    map: '<path d="m3 8 9-4 9 4 8-4v20l-8 4-9-4-9 4ZM12 4v20m9-16v20"/><path stroke-dasharray="1 3" d="M6 20q9-10 11-5t8-2"/><path d="m23 10 3 3m0-3-3 3"/>',
    book: '<path d="M16 9Q11 5 3 6v19q8-1 13 2 5-3 13-2V6q-8-1-13 3v18Z"/><path d="M7 11q3-.2 5 1m-5 3q3-.2 5 1m-5 3q3-.2 5 1m8-8q2-1 5-1m-5 5q2-1 5-1m-5 5q2-1 5-1" stroke-width="1.4"/>',
    gamepad:
      '<path d="M9 7h14q4 0 5 7l2 9q0 5-4 4l-6-6h-8l-6 6q-4 1-4-4l2-9q1-7 5-7Z"/><path d="M7 14h6m-3-3v6"/><circle cx="21" cy="16" r="1.2" fill="currentColor"/><circle cx="24" cy="12" r="1.2" fill="currentColor"/>',
    play: '<path fill="currentColor" stroke-width="1" d="M7 4Q7 2 10 3l19 12q2 1 0 2L10 29q-3 2-3-1Z"/>',
    check: '<path d="m5 16 7 7L27 8" stroke-width="3.5"/>',
    lock: '<rect x="7" y="14" width="18" height="14" rx="2"/><path d="M10 14V9a6 6 0 0 1 12 0v5m-6 5v3"/>',
    close: '<path d="m7 7 18 18M25 7 7 25" stroke-width="2.6"/>',
    restart: '<path d="M6 9a11.8 11.8 0 1 1-1.5 11M5 3v8h8" stroke-width="2.8"/>',
    home: '<path d="M3 15 16 4l13 11m-23-2v15h7v-9h6v9h7V13"/>',
    pause: '<path fill="currentColor" stroke="none" d="M7 5h6v22H7zM19 5h6v22h-6z"/>',
    next: '<path d="M4 16h23m-9-9 9 9-9 9" stroke-width="2.8"/>',
    prev: '<path d="M28 16H5m9-9-9 9 9 9" stroke-width="2.8"/>',
    heart:
      '<path stroke-width="1.5" d="M16 28 4 16C-4 5 10 0 16 10 22 0 36 5 28 16Z" fill="currentColor"/>',
    star: '<path fill="currentColor" stroke-width="1" d="m16 1 4 10 11 1-8.5 7.3L25.2 30 16 24l-9.2 6 2.7-10.7L1 12l11-1z"/>',
    seal: '<circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="10" stroke-width="1.2"/><path fill="currentColor" stroke="none" d="M12 9h8l-2 5 5-2v8l-5-2 2 5h-8l2-5-5 2v-8l5 2z"/>',
    flag: '<path d="M6 29V4m0 2c7-6 12 5 21-1v15c-9 6-14-5-21 1"/><path d="M16 10v7m-3-4 6 1"/>',
    attack:
      '<path d="M10 20 24 5l6-2-2 6-15 14z" fill="currentColor" stroke-width="1.4"/><path d="M6 17l10 10M5 28l6-6m-8 4 4 4" stroke-width="2.7"/><path d="M16 4C10 4 4 9 3 15" stroke-width="1.4"/>',
    jump: '<path fill="currentColor" stroke-width="1" d="M2 18 16 3l14 15-11-5v11h-6V13Z"/><path d="M10 28h12" stroke-width="2.8"/>',
    dash: '<path fill="currentColor" stroke-width="1" d="m3 5 14 11L3 27l6-11zm13 0 14 11-14 11 6-11z"/>',
    target:
      '<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="7"/><circle cx="16" cy="16" r="2" fill="currentColor"/>',
    clock: '<circle cx="16" cy="16" r="12"/><path d="M16 9v8l5 3"/>',
    leaf: '<path fill="currentColor" d="M5 25Q-1 8 27 3q2 24-19 24l13-17Z" stroke="none"/>',
    exit: '<path d="M14 5H5v22h9m-3-11h17m-7-7 7 7-7 7"/>',
  };
  function K(d) {
    return `<svg class="icon" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">${a0[d]}</svg>`;
  }
  function t0() {
    let d = Z(1876),
      e = (t, i) => Math.round(t + d() * i),
      a = '';
    for (let t = 0; t < 37; t++) {
      let i = e(8, 78),
        r = e(1, 9),
        n = e(4, 46),
        L = e(321, 47);
      a += `M${n} ${i}l${e(3, 25)} ${-r / 2}L${L} ${i - 3}l-${e(6, 35)} ${r}L${n + 8} ${i + r / 2}Z`;
    }
    return `<svg viewBox="0 0 370 100" preserveAspectRatio="none" class="ink" aria-hidden="true">
    <path d="M21 8L307 4L350 12L330 38L352 48L319 85L35 90L14 82L34 53L20 44L39 22Z${a}" fill="currentColor" fill-rule="nonzero"/>
    <path d="M13 10L132 5L263 6L315 2L337 6L144 7ZM8 89L122 91L327 86L293 91L77 95ZM48 97L202 94L159 97Z" fill="currentColor"/>
    <path d="M48 14L327 11M31 83L296 79L327 80" fill="none" stroke="#ffcc79" opacity=".5" stroke-width="1.1"/>
    <path d="M38 47l6-4 5 4-5 4ZM316 46l6-4 5 4-5 4Z" fill="#fada97"/>
  </svg>`;
  }
  function nd(d, e, a = 'play') {
    return `<button class="primary" data-action="${d}">${t0()}<span>${K(a)}${e}</span></button>`;
  }
  function bd(d, e, a) {
    return `<button class="tool" data-action="${d}" aria-label="${e}" title="${e}">${K(a)}</button>`;
  }
  function Va() {
    let d = Z(980);
    for (let e of [!1, !0]) {
      let a = e ? 364 : 400,
        t = document.createElement('canvas');
      t.width = t.height = a;
      let i = t.getContext('2d', { willReadFrequently: !0 });
      if (!i) continue;
      let r = i.createImageData(a, a);
      for (let L = 0; L < r.data.length; L += 4) {
        let s = (d() + d() + d()) / 3;
        ((r.data[L] = r.data[L + 1] = r.data[L + 2] = e ? 0 : 255 * s),
          (r.data[L + 3] = e ? 255 - 60 * s ** 4 : 255));
      }
      (i.putImageData(r, 0, 0), e && (i.globalCompositeOperation = 'destination-out'));
      for (let L = 0; L < 4400; L++) {
        i.globalAlpha = d() * 0.74;
        let s = d() ** 7,
          l = d() * a,
          o = d() * a,
          $ = d() < 0.5 ? '#3c2919' : '#fcf5db';
        L % 9
          ? u(i, $, l, o, 0.4 + 1.2 * s, 0.3 + 0.9 * d(), d() * 6)
          : D(i, $, [l, o, l + s * 17, o - s * 7, l + s * 8, o + 1 - s * 3]);
      }
      let n = t.toDataURL();
      n === 'data:,' ||
        i.isContextLost?.() ||
        !i.getImageData(0, 0, 1, 1).data[3] ||
        document.documentElement.style.setProperty(e ? '--worn' : '--paper', `url(${n})`);
    }
  }
  function me(d, e, a, t = 2) {
    let i = Math.min(t, window.devicePixelRatio || 1, Math.sqrt(36e5 / (e * a))),
      r = d.getContext('2d');
    return (
      (d.width = Math.max(1, Math.ceil(e * i))),
      (d.height = Math.max(1, Math.ceil(a * i))),
      r.scale(i, i),
      r
    );
  }
  function i0(d, e, a, t, i, r, n) {
    let L = Z(1876);
    (yd(d, e, a, ['#e7b979', '#f7dfae', '#ffe7b4', '#ec9951'], 35, 0.4),
      zd(d, i + n * 0.39, r + n * 0.273, n * 0.226, '#ffedbc', '#ffdb86a0'),
      d.save());
    let s = Math.max(e / 1600, a / 1100),
      l = t ? 220 - (e / s) * 0.097 : 0;
    (d.scale(s, a / 900), d.translate(-l, 0));
    let o = t ? -78 : 0,
      $ = (c) => c.map((f, P) => [(1600 * P) / (c.length - 1), f + o]),
      h = [
        fd(
          $([490, 545, 574, 607, 593, 547, 565, 517, 536, 491, 455, 530, 608, 599, 553, 453, 436]),
          52,
          98,
        ),
        fd(
          $([538, 561, 620, 619, 659, 597, 614, 586, 507, 535, 610, 665, 660, 591, 549, 594, 518]),
          49,
          181,
        ),
        fd(
          $([573, 626, 661, 659, 690, 689, 637, 651, 601, 623, 704, 680, 632, 589, 598, 577, 582]),
          38,
          287,
        ),
        fd(
          $([726, 681, 680, 706, 725, 742, 743, 687, 672, 687, 692, 686, 679, 632, 653, 626, 632]),
          31,
          32,
        ),
        fd(
          $([720, 744, 770, 754, 778, 764, 740, 733, 667, 680, 678, 660, 692, 693, 725, 715, 642]),
          18,
          42,
        ),
      ],
      H = [
        ['#bdaca0', '#efcea0', '#988d81', '#ffe1af'],
        ['#879492', '#d8bc90', '#667583', '#f7deb0'],
        ['#536e73', '#a9a283', '#395767', '#eed39e'],
        ['#435756', '#727454', '#304752', '#e6b06b'],
        ['#213740', '#324540', '#192c34', '#6b704d'],
      ];
    for (let c = 0; c < h.length; c++) {
      if ((xd(d, h[c], 902, H[c], 333 + c, c === 3 ? 0.62 : 1), c >= 2))
        for (let f = 0; f < 155; f++) {
          let P = L() * 1600,
            J = Qd(h[c], P) + 9 * L() + 3;
          Dd(d, P, J, 5 + L() * c ** 2, H[c][2], L);
        }
      c === 3 && Za(d, 220, Qd(h[3], 220) + 4, t ? 0.66 : 0.88, !1);
    }
    for (let c of [-1, 1]) {
      (d.save(), c === 1 && (d.translate(1600, 0), d.scale(-1, 1)));
      for (let f = 0; f < 23; f++) {
        let P = L() * 170;
        Dd(d, P, 807, 40 + L() * (168 - P * 0.83), '#142931', L, '#354238');
      }
      d.restore();
    }
    ((d.fillStyle = Zd(d, 680, 900, ['#10222c00', '#101c26e1', '#101821'])),
      d.fillRect(0, 678, 1600, 222));
    for (let c = 0; c < 85; c++) {
      let f = L() * 1710 - 55;
      Id(
        d,
        f,
        897 + L() * 15,
        25 + L() * 135,
        10 + ((95 * Math.abs(800 - f)) / 800) * L(),
        ['#091824', '#192932', '#544b37'],
        L,
      );
    }
    d.restore();
  }
  var Cd = class {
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
      let a = document.createElement('div');
      a.className = 'motes';
      let t = Z(113);
      ((a.innerHTML = Array.from(
        { length: 35 },
        () =>
          `<i style="left:${(t() * 105).toFixed(2)}%;--n:${(2 + 5 * t()).toFixed(1)}px;animation-delay:-${t() * 10}s;animation-duration:${5 + 5 * t()}s"></i>`,
      ).join('')),
        this.el.appendChild(a));
    }
    resize(e, a) {
      ((this.width = e), (this.height = a));
      let t = (this.small = e / a <= 1.03),
        i = (this.hh = t ? a * 0.724 : X(e * 0.61, a * 1.02, a * 1.24)),
        r = (this.hx = (t ? 0.611 : 0.755) * e - i * 0.424),
        n = (this.hy = t ? a * 0.276 : -0.013 * a),
        L = this.el.querySelector('.portrait');
      L.style.cssText = `left:${r}px;top:${n}px;height:${i}px;width:${(i * 820) / 920}px`;
      let s = me(this.el.querySelector('.panorama'), e, a);
      ((this.wind = me(this.el.querySelector('.wind'), e, a, 1.4)),
        i0(s, e, a, t, r, n, i),
        this.paint(0));
    }
    paint(e) {
      let { wind: a, width: t, height: i, hx: r, hy: n, hh: L, small: s } = this;
      a.clearRect(0, 0, t, i);
      let l = Math.max(0.52 * L, t - r - 0.32 * L),
        o = r + 0.517 * L,
        $ = n + 0.202 * L;
      (D(a, '#573528', [
        o,
        $,
        o - 2,
        $ - 38,
        o + 4,
        $ - 32,
        o + L * 0.126,
        $ + L * 0.48,
        o + L * 0.11,
        $ + L * 0.5,
      ]),
        ue(a, o, $, l, L * 0.377, e, !0));
      let h = s ? 0.9 * t : 0.65 * t,
        H = ((e * 16 + 0.146 * t) % (h + 180)) - 30,
        c = (s ? 0.53 : 0.556) * i - Math.sin(e * 0.32) * 6;
      Ca(a, H, c, X(i / 1060, 0.4, 0.93), e, '#273239');
    }
  };
  var r0 = 12;
  function n0(d, e) {
    let a = atob(e.slice(e.indexOf(',') + 1)),
      t = d.createBuffer(1, (a.length - 44) / 2, 24e3),
      i = t.getChannelData(0);
    for (let r = 0, n = 44; r < i.length; r++, n += 2) {
      let L = a.charCodeAt(n) | (a.charCodeAt(n + 1) << 8);
      i[r] = ((L << 16) >> 16) / 32768;
    }
    return t;
  }
  var De = class {
    ctx;
    bus;
    buffers = new Map();
    voices = new Set();
    next = new Map();
    previous = new Map();
    vary = Z(2304);
    constructor(e, a) {
      ((this.ctx = e), (this.bus = a));
    }
    release(e, a) {
      (e.gain.gain.setTargetAtTime(0, a, 0.003), e.source.stop(a + 0.016), this.voices.delete(e));
    }
    stop() {
      for (let e of this.voices) this.release(e, this.ctx.currentTime);
      this.next.clear();
    }
    play(e, a, { rate: t = 1, jitter: i = 0, wait: r = 0, pan: n = 0, gap: L = 0 } = {}) {
      let s = this.ctx,
        l = s.currentTime,
        o = typeof e == 'string' ? e : e[0];
      if (!o || a <= 0 || (L && l < (this.next.get(o) ?? 0))) return;
      if (this.voices.size >= r0) {
        let m,
          R = a;
        for (let U of this.voices) {
          let j = U.level * X((U.until - l) / 0.12);
          j <= R && ((m = U), (R = j));
        }
        if (!m) return;
        this.release(m, l);
      }
      let $ = o;
      if (typeof e != 'string' && e.length > 1) {
        let m = ((this.previous.get(o) ?? -1) + 1 + Math.floor(this.vary() * (e.length - 1))) % e.length;
        (this.previous.set(o, m), ($ = e[m]));
      }
      let h = this.buffers.get($);
      (h || ((h = n0(s, $)), this.buffers.set($, h)), L && this.next.set(o, l + L));
      let H = s.createBufferSource(),
        c = s.createGain();
      H.buffer = h;
      let f = X(t * (1 + i * (2 * this.vary() - 1)), 0.42, 2.7);
      if (((H.playbackRate.value = f), (c.gain.value = a), H.connect(c), n && s.createStereoPanner)) {
        let m = s.createStereoPanner();
        ((m.pan.value = X(n, -1, 1)), c.connect(m).connect(this.bus));
      } else c.connect(this.bus);
      let P = l + Math.max(0, r),
        J = { source: H, gain: c, level: a, until: P + h.duration / f };
      return (
        this.voices.add(J),
        (H.onended = () => {
          (this.voices.delete(J), H.disconnect(), c.disconnect());
        }),
        H.start(P),
        !0
      );
    }
  };
  var Ie = class {
    ctx;
    url;
    gain;
    bus;
    track;
    pauseTimer;
    volume = 0;
    constructor(e, a, t) {
      ((this.ctx = e),
        (this.url = t),
        (this.bus = e.createGain()),
        (this.gain = this.bus.gain),
        (this.gain.value = 0),
        this.bus.connect(a));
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
    level(e, a) {
      this.volume = e;
      let t = this.ctx.currentTime;
      (this.gain.cancelScheduledValues(t),
        this.gain.setTargetAtTime(e, t, e ? 0.08 : 0.018),
        window.clearTimeout(this.pauseTimer),
        e
          ? this.play()
          : this.track &&
            !this.track.paused &&
            (a
              ? this.track.pause()
              : (this.pauseTimer = window.setTimeout(() => this.track?.pause(), 115))));
    }
    accent() {
      if (!this.volume) return;
      let e = this.ctx.currentTime;
      (this.gain.cancelScheduledValues(e),
        this.gain.setTargetAtTime(this.volume * 0.38, e, 0.012),
        this.gain.setTargetAtTime(this.volume, e + 0.16, 0.14));
    }
  };
  var Fa = '1876-melody';
  function L0() {
    try {
      return localStorage.getItem(Fa) !== 'false';
    } catch {
      return !0;
    }
  }
  var be = class {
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
    score = L0();
    suspended = !1;
    constructor(e, a) {
      ((this.song = a), (this.enabled = e));
    }
    unlock() {
      if (!(!this.enabled || this.suspended)) {
        if (this.ctx?.state === 'running') {
          this.soundtrack?.play();
          return;
        }
        try {
          if (!this.ctx) {
            let e = new AudioContext({ latencyHint: 'interactive' });
            ((this.ctx = e), (this.master = e.createGain()), (this.master.gain.value = 0.78));
            let a = e.createDynamicsCompressor();
            ((a.threshold.value = -12),
              (a.knee.value = 9),
              (a.attack.value = 0.003),
              (a.release.value = 0.125),
              (a.ratio.value = 6),
              this.master.connect(a).connect(e.destination),
              (this.foley = new De(e, this.master)),
              (this.soundtrack = new Ie(e, this.master, this.song)));
          }
          (this.ctx.state !== 'running' && this.ctx.resume().catch(() => {}), this.level());
        } catch {}
      }
    }
    bed() {
      return !this.score || this.scene === 'quiet' || this.scene === 'end'
        ? 0
        : this.musicVolume * (this.scene === 'menu' ? 0.39 : 0.275);
    }
    level() {
      if (!this.ctx || !this.master) return;
      let e = this.ctx.currentTime,
        a = this.enabled && !this.suspended;
      (a || this.foley?.stop(),
        this.master.gain.setTargetAtTime(a ? 0.78 : 0, e, 0.007),
        this.soundtrack?.level(a ? this.bed() : 0, this.suspended));
    }
    toggleScore() {
      this.score = !this.score;
      try {
        localStorage.setItem(Fa, JSON.stringify(this.score));
      } catch {}
      this.level();
    }
    set(e) {
      ((e === 'quiet' || e === 'menu' || (this.scene === 'end' && e !== 'end')) &&
        (this.foley?.stop(), (this.lastCue = -1)),
        (this.scene = e),
        this.level());
    }
    sample(e, a, t) {
      this.enabled &&
        !this.suspended &&
        this.ctx &&
        this.effectsVolume > 0 &&
        this.foley?.play(e, a * this.effectsVolume, t) &&
        (this.lastCue = this.ctx.currentTime);
    }
    accent() {
      this.soundtrack?.accent();
    }
    tap() {
      this.ctx &&
        this.ctx.currentTime - this.lastCue > 0.035 &&
        this.sample(la, 0.138, { jitter: 0.063 });
    }
    chime(e = 1, a = 0.21, t = 0) {
      this.sample(La, a, { rate: e, wait: t });
    }
    flourish(e = !0) {
      (this.accent(),
        this.sample(Wd, 0.35, { rate: e ? 0.89 : 1 }),
        (e ? [1, 1.5, 2] : [1.19, 1, 0.75]).forEach((t, i) =>
          this.chime(t, 0.33 - i * 0.035, 0.04 + i * (e ? 0.103 : 0.153)),
        ));
    }
    finish(e) {
      (this.foley?.stop(),
        this.set('end'),
        this.sample(qd, 0.41, { rate: e ? 1.02 : 0.79 }),
        this.sample(Wd, 0.4, { rate: e ? 0.89 : 1, wait: 0.015 }),
        (e ? [1, 1.5, 2, 2.24, 2.52, 2] : [1.19, 1, 0.89, 0.75]).forEach((t, i) =>
          this.chime(t, 0.38 - 0.022 * i, 0.05 + i * (e ? 0.126 : 0.212)),
        ),
        this.sample(Wd, 0.28, { rate: e ? 1.333 : 0.667, wait: e ? 0.685 : 0.72 }));
    }
  };
  var Y = (d, e = document) => e.querySelector(d),
    od = (d, e) => {
      d.textContent !== String(e) && (d.textContent = String(e));
    },
    oa = new Map();
  function Qe(d, e) {
    try {
      return JSON.parse(oa.get(d) ?? localStorage.getItem(d) ?? 'null') ?? e;
    } catch {
      return e;
    }
  }
  function wd(d, e) {
    try {
      let a = JSON.stringify(e);
      try {
        return (e === null ? localStorage.removeItem(d) : localStorage.setItem(d, a), oa.delete(d), !0);
      } catch {
        return (oa.set(d, a), !1);
      }
    } catch {
      return !1;
    }
  }
  function Ld(d, e, a) {
    return '<button class="link" data-action="' + d + '">' + K(a) + e + '</button>';
  }
  function ga(d, e, a, t) {
    return (
      '<canvas class="panorama" aria-hidden="true"></canvas><canvas class="wind" aria-hidden="true"></canvas><div class="portrait" aria-hidden="true">' +
      a +
      '</div><div class="footshade"></div><div class="mast"><div class="crest">' +
      Ya +
      '</div><h1 aria-label="' +
      d +
      ' \xB7 Crna Gora 1876">' +
      e +
      '<span class="date">CRNA GORA <b>\u2726</b> 1876</span></h1></div><div class="start">' +
      nd('play', 'Igraj') +
      '</div><nav aria-label="Glavni meni">' +
      t
        .map(
          ([i, r, n]) => '<button data-action="' + i + '">' + K(n) + '<span>' + r + '</span></button>',
        )
        .join('<i></i>') +
      '</nav><div class="tools">' +
      bd('sound', 'Zvuk', 'sound') +
      bd('screen', 'Cijeli ekran', 'fullscreen') +
      '</div>'
    );
  }
  var Ae = class {
    app = Y('#app');
    game;
    cover;
    dialog;
    sound;
    low = matchMedia('(prefers-reduced-motion: reduce)').matches;
    running = !1;
    speed = 1;
    w = 0;
    h = 0;
    clock = 0;
    lag = 0;
    snap = 0;
    last = 0;
    back = () => {};
    free = !1;
    constructor(e, a, t, i, r = Cd) {
      ((this.app.className = 'edition e' + e),
        (this.app.innerHTML =
          '<section id="cover">' +
          a +
          '</section><section id="game" hidden>' +
          t +
          '</section><div class="grain"></div><dialog aria-labelledby="sheet-title"></dialog>'),
        (this.cover = new r(Y('#cover'))),
        (this.game = Y('#game')),
        (this.dialog = Y('dialog')),
        (this.sound = new be(Qe('1876-effects', !0), i)),
        this.sync(),
        (this.dialog.oncancel = (L) => {
          (L.preventDefault(), this.back());
        }),
        this.dialog.addEventListener('pointerdown', (L) => {
          this.free = L.target === this.dialog;
        }),
        this.app.addEventListener('pointerdown', () => this.sound.unlock(), { passive: !0 }),
        this.app.addEventListener('click', (L) => {
          if (L.target === this.dialog && this.free) {
            this.back();
            return;
          }
          let s = L.target.closest('button[data-action]');
          if (!s || s.disabled || s.closest('[hidden]')) return;
          let l = s.dataset.action;
          (this.sound.unlock(),
            l === 'sound'
              ? ((this.sound.enabled = !this.sound.enabled),
                wd('1876-effects', this.sound.enabled),
                this.sound.unlock(),
                this.sound.level(),
                this.sync())
              : l === 'score'
                ? (this.sound.toggleScore(), this.sync())
                : l === 'screen'
                  ? this.fullscreen()
                  : l === 'close'
                    ? this.back()
                    : this.action(l),
            this.sound.tap());
        }),
        window.addEventListener('keydown', (L) => {
          if (!(L.ctrlKey || L.metaKey || L.altKey || this.dialog.open)) {
            if ((L.repeat || this.sound.unlock(), L.key === 'Escape' && this.running)) {
              (L.preventDefault(), this.pause());
              return;
            }
            (L.target instanceof HTMLButtonElement &&
              (L.key === 'Enter' || L.key === ' ') &&
              L.target.matches(':focus-visible')) ||
              (this.running && this.key(L));
          }
        }));
      let n = () => {
        (this.app.clientWidth !== this.w || this.app.clientHeight !== this.h) && this.resize();
      };
      (new ResizeObserver(n).observe(this.app),
        window.addEventListener('resize', n),
        document.addEventListener('fullscreenchange', () => {
          (this.resize(), this.sync());
        }),
        document.addEventListener('visibilitychange', () => {
          ((this.sound.suspended = document.hidden),
            this.sound.level(),
            document.hidden && this.suspend(),
            (this.last = 0));
        }),
        window.addEventListener('pagehide', () => this.suspend()),
        window.addEventListener('blur', () => {
          document.fullscreenElement || this.suspend();
        }));
    }
    async fullscreen() {
      try {
        document.fullscreenElement
          ? await document.exitFullscreen()
          : await document.documentElement.requestFullscreen();
      } catch {
        this.notice('Cijeli ekran nije dostupan u ovom pregleda\u010Du.');
      }
    }
    sync() {
      let e = (a) => this.app.querySelectorAll('button[data-action="' + a + '"]');
      for (let a of e('sound'))
        ((a.innerHTML = K(this.sound.enabled ? 'sound' : 'mute')),
          a.setAttribute('aria-pressed', String(this.sound.enabled)));
      for (let a of e('score'))
        ((a.textContent = 'Muzika \xB7 ' + (this.sound.score ? 'da' : 'ne')),
          a.setAttribute('aria-pressed', String(this.sound.score)));
      for (let a of e('screen'))
        ((a.hidden = !document.fullscreenEnabled),
          (a.innerHTML = K(document.fullscreenElement ? 'collapse' : 'fullscreen')));
    }
    start() {
      (Va(), this.resize(), requestAnimationFrame(this.frame));
    }
    resize() {
      ((this.w = this.app.clientWidth),
        (this.h = this.app.clientHeight),
        !(!this.w || !this.h) &&
          (this.running ? (this.layout(), this.paint(0)) : this.cover.resize(this.w, this.h)));
    }
    enter() {
      (this.close(),
        (this.running = !0),
        this.sound.set('run'),
        (this.game.hidden = !1),
        (this.cover.el.hidden = !0),
        (this.speed = 1),
        (this.snap = 0),
        (this.lag = 0),
        (this.last = 0),
        this.resize());
    }
    home(e = !1) {
      (this.close(),
        (this.running = !1),
        this.sound.set('menu'),
        (this.game.hidden = !0),
        (this.cover.el.hidden = !1),
        (Y('.start', this.cover.el).innerHTML = nd('play', e ? 'Nastavi' : 'Igraj')),
        this.resize());
    }
    close() {
      (this.dialog.close(),
        this.running && this.sound.set('run'),
        (this.last = 0),
        document.activeElement instanceof HTMLElement && document.activeElement.blur());
    }
    sheet(e, a, t, i = () => this.close(), r = '') {
      (this.sound.scene !== 'end' && this.sound.set('quiet'),
        (this.back = i ?? (() => {})),
        (this.dialog.className = r),
        (this.dialog.innerHTML =
          '<div class="sheet">' +
          (i ? bd('close', 'Zatvori', 'close') : '') +
          '<header><small>' +
          e +
          '</small><h2 id="sheet-title">' +
          a +
          '</h2></header>' +
          t +
          '</div>'),
        this.sync(),
        this.dialog.open || this.dialog.showModal(),
        (Y('.sheet', this.dialog).scrollTop = 0));
    }
    settings() {
      return (
        '<div class="mix">' +
        bd('sound', 'Zvuk', 'sound') +
        '<button data-action="score">Muzika</button>' +
        bd('screen', 'Cijeli ekran', 'fullscreen') +
        '</div>'
      );
    }
    notice(e) {
      let a = document.createElement('div');
      ((a.className = 'notice'), a.setAttribute('role', 'status'), (a.textContent = e));
      let t = this.dialog.open ? this.dialog : this.app;
      (t.querySelector('.notice')?.remove(), t.append(a), window.setTimeout(() => a.remove(), 2500));
    }
    suspend() {
      this.running && !this.dialog.open && this.pause();
    }
    action = () => {};
    pause = () => {};
    key = () => {};
    layout = () => {};
    step = () => {};
    paint = () => {};
    save = () => {};
    frame = (e) => {
      let a = this.last ? Math.min(0.105, Math.max(0, (e - this.last) / 1e3)) : 0;
      if (((this.last = e), !this.dialog.open && !document.hidden))
        if (((this.clock += a), this.running)) {
          for (this.lag += a * this.speed; this.lag >= 1 / 60 && this.running && !this.dialog.open;)
            ((this.lag -= 1 / 60), this.step(1 / 60));
          (this.paint(a), (this.snap += a), this.snap > 4 && ((this.snap = 0), this.save()));
        } else this.low || this.cover.paint(this.clock);
      requestAnimationFrame(this.frame);
    };
  };
  var s0 = {
    sheep:
      '<path fill="#e3ba7b" d="M12 25v8h4l2-8m7 0v8h4l2-11"/><path fill="#fff4cf" d="M7 20q-2-10 6-10Q16 2 23 7q9-3 10 5 8 5 2 11 0 6-9 5-7 5-12-1-10 1-7-7Z"/><path stroke="none" fill="#c59360" d="M30 12q2 12-15 12l2 2 6 3 5-3 5-1 3-10-3-1Z"/><path fill="#43403a" d="M5 17l-4-4 9 1q5-6 9 0l5-1-4 5-4 1-3 8q-9 3-10-4Z"/><path d="M8 19h2" stroke="white"/>',
    wood: '<path fill="#954322" d="M3 24l21-13 11 9-1 7-15 7Z"/><path fill="#bc662e" d="M3 17L22 5q6-1 8 6L12 26Z"/><path stroke="#ffb34f" d="M13 15l13-8M20 25l12-8"/><g fill="#ffda82"><ellipse cx="9" cy="23" rx="6" ry="8" transform="rotate(-26 9 23)"/><ellipse cx="20" cy="28" rx="5.8" ry="6.7" transform="rotate(-26 20 28)"/></g><path stroke="#b35b26" d="M8 21l2 4m9 1 2 4"/>',
    stone:
      '<path fill="#a19784" d="M2 26l9-17 12-4 12 10 3 14-21 5Z"/><path fill="#fff1c8" stroke="none" d="M4 25l8-15 10-3-7 13 3 12Z"/><path fill="#51585c" stroke="none" d="M15 20l18-5 4 13-19 4Z"/><path stroke="#938878" d="M11 28l4-9 8-13M15 20l19-5"/>',
    gold: '<path fill="#dc8721" d="M4 20a12 9 0 0 1 24 0v8a12 7 0 0 1-24 0Z"/><ellipse cx="16" cy="19" rx="12" ry="7" fill="#ffca3c"/><circle cx="25" cy="15" r="12" fill="#ffdf57"/><circle cx="25" cy="15" r="8" stroke="#cd7616" fill="#efad16"/><path fill="#fff2a9" stroke="none" d="M24 8l2 5 5 2-5 2-2 5-2-5-4-2 4-2Z"/>',
    house:
      '<path fill="#e1ab63" d="M5 18l13-12 16 9v14L21 35 5 29Z"/><path fill="#ffdf99" d="M6 15l14 3v16L6 29Z"/><path fill="#af381b" d="M2 16l9-12 17 3 10 11-17 4-10-14-8 10Z"/><path fill="#283139" d="M10 31v-9l6 2v8Zm16-8 4-2v5l-4 2Z"/>',
    tent: '<path fill="#b6371d" d="M3 31L15 8h11l11 19-13 6Z"/><path fill="#ffe4a8" d="M3 31L15 8l9 25Z"/><path fill="#17232b" d="M8 31l7-12 3 13Z"/><path stroke="#ffcc73" d="M23 14l6 13m-6-6 7-1"/>',
    wall: '<path fill="#ffe0a2" d="M4 9h7v5h5V9h8v5h5V9h7v9l-3 2v13H7V20l-3-2Z"/><path fill="#c47b47" d="M7 20h26v13H7Z"/><path d="M7 26h26M15 20v6m10-6v6m-5 0v7"/>',
    call: '<path fill="#e9a643" d="M5 29l2-7q13 0 22-16l6 7Q21 30 5 29Z"/><path fill="#ffda76" d="M24 6l5-4 9 13-5 5Z"/><path stroke="#ffe9b0" d="M9 25l12-6"/>',
    flag: '<path fill="#c63619" d="M9 6q8-4 15 0 5 3 13-1v18q-8 3-14 0-7-3-14 0Z"/><path stroke-width="3" stroke="#ffdf9f" d="M19 7v13m-8-7 17 1"/><path stroke="#ffd782" stroke-width="3" d="M7 3v33"/>',
  };
  function $a(d) {
    return (
      '<svg class="good" aria-hidden="true" viewBox="0 0 40 40" stroke="#242027" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">' +
      s0[d] +
      '</svg>'
    );
  }
  var Ga = [
    [14, 67],
    [47, 58],
    [82, 71],
    [86, 23],
    [57, 18],
    [20, 25],
  ];
  function Re(d) {
    return (
      '<span class="route-stars" aria-label="' +
      d +
      ' od 3">' +
      [1, 2, 3].map((e) => '<i class="' + (d >= e ? 'lit' : '') + '">' + K('star') + '</i>').join('') +
      '</span>'
    );
  }
  function l0(d) {
    let e = Z(1876),
      a = '';
    for (let i = 0; i < 150; i++) {
      let r = e() * 720,
        n = e() * 400,
        L = 0.45 + e() * 0.92,
        s = i % 3 === 0;
      a +=
        '<g transform="translate(' +
        r.toFixed(1) +
        ' ' +
        n.toFixed(1) +
        ') scale(' +
        L.toFixed(2) +
        ')" opacity="' +
        (0.26 + e() * 0.52).toFixed(2) +
        '">' +
        (s
          ? '<path d="M0-29L-9-9L-4-11L-13 1L12-1L5-10L8-9Z" fill="#5a632d"/><path d="M0-25V4M0-10L8-2M-5-7L0-13" fill="none" stroke="#363c23" stroke-width="2"/>'
          : '<path d="M-30 10L-12-10L-5-15L0-28L12-13L18-8L31 8Z" fill="#c6904a"/><path d="M-27 8L-12-9L-5-14L0-28L11-12L5-16L-9 8Z" fill="#fff2ba"/><path d="M-30 9L-12-10L-5-15L0-28L12-13L18-8L31 8M1-23L-1-6M6-12L14 2M6-5L9 1M-13-7L-19 6" stroke-width="1.7" stroke="#73471d" fill="none"/>') +
        '</g>';
    }
    let t = Ga.slice(0, d)
      .map(([i, r]) => (i * 7.2).toFixed(1) + ' ' + r * 4)
      .join(' L');
    return (
      '<svg viewBox="0 0 720 400" preserveAspectRatio="none" class="relief" aria-hidden="true"><defs><linearGradient id="river" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#36747c"/><stop offset="1" stop-color="#82aca1"/></linearGradient></defs><path d="M484-23Q374 65 471 136T428 246Q312 250 256 296T164 431" stroke="#55351f" fill="none" stroke-width="19"/><path d="M484-23Q374 65 471 136T428 246Q312 250 256 296T164 431" stroke="url(#river)" fill="none" stroke-width="15"/>' +
      a +
      '<path d="M' +
      t +
      '" fill="none" stroke="#f8d196" stroke-linejoin="round" stroke-width="15"/><path d="M' +
      t +
      '" fill="none" stroke="#852614" stroke-dasharray="9 6" stroke-width="4.8" stroke-linejoin="round"/><g transform="translate(46,54)" stroke="#8e491c" fill="none"><circle r="25" stroke-width="2"/><circle r="30" stroke-dasharray="1 3"/><path d="M0-39L6-6L31 0L6 5L0 34L-6 5L-31 0L-5-6Z" fill="#7d3b24"/><path d="M0 0V-35L-5-6ZM0 0L28 0L5-5ZM0 0V31L5 4ZM0 0H-28L-5 4Z" fill="#fff3c2"/></g></svg>'
    );
  }
  function Ka(d, e, a, t) {
    let i = d
      .map((r, n) => {
        let [L, s] = Ga[n];
        return (
          '<button data-action="chapter-' +
          n +
          '" style="left:' +
          L +
          '%;top:' +
          s +
          '%" ' +
          (n > a ? 'disabled' : '') +
          ' class="' +
          (n === t ? 'pending' : '') +
          '" aria-label="' +
          (n + 1) +
          '. ' +
          r +
          ' \xB7 ' +
          (n > a ? 'Zaklju\u010Dano' : e[n] + ' od 3') +
          '"><b>' +
          (n > a ? K('lock') : n + 1) +
          '</b><span>' +
          r +
          '</span>' +
          Re(e[n]) +
          '</button>'
        );
      })
      .join('');
    return '<div class="trail-map">' + l0(d.length) + i + '</div>';
  }
  var Na = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 792 151" fill="currentColor" fill-rule="evenodd" aria-hidden="true">
  <path transform="translate(-1 -31)" d="M1 35H68V43L54 47L75 141L93 48L80 43V35H109V43L105 47L77 179H49L12 47L1 43Z"/>
  <path transform="translate(115 0)" d="M55 1C94 1 108 27 108 76C108 123 93 149 55 149C15 149 1 120 1 76C1 25 19 1 55 1ZM55 14C43 14 41 29 41 75C41 124 44 136 55 136C66 136 68 122 68 75C68 28 67 14 55 14Z"/>
  <path transform="translate(-102 -31)" d="M352 35H421V43L408 47V128Q408 181 365 181Q345 181 332 173L335 137H346L354 162Q357 168 363 168Q372 168 372 145V47L352 43Z"/>
  <path transform="translate(324 -31)" d="M1 35H68V43L54 47L75 141L93 48L80 43V35H109V43L105 47L77 179H49L12 47L1 43Z"/>
  <path transform="translate(440 0)" d="M55 1C94 1 108 27 108 76C108 123 93 149 55 149C15 149 1 120 1 76C1 25 19 1 55 1ZM55 14C43 14 41 29 41 75C41 124 44 136 55 136C66 136 68 122 68 75C68 28 67 14 55 14Z"/>
  <path transform="translate(555 0)" d="M0 4H51C91 4 110 24 110 74C110 123 90 146 50 146H0V138L14 134V16L0 12ZM51 16V134C69 134 71 111 71 77C71 33 68 16 51 16Z"/>
  <path transform="translate(671 0)" d="M0 146V138L10 134L44 4H77L111 134L121 138V146H55V138L69 134L63 110H31L25 134L38 138V146ZM34 97H60L47 43Z"/>
</svg>
`;
  function $0() {
    let d = Z(1876),
      e = '';
    for (let a = 0; a < 100; a++) {
      let t = Math.floor(d() * 860),
        i = Math.floor(d() * 251),
        r = 18 + d() * 30;
      Math.abs(t * 0.2 + i - 200) < 37 ||
        (e +=
          '<g transform="translate(' +
          t +
          ' ' +
          i +
          ') scale(' +
          (r / 37).toFixed(2) +
          ')"><path fill="#ad7243" d="M-28 11L-6-7L1-21L13-5L34 8L13 4L0 9L-9 4Z"/><path fill="#fce4a8" d="M-27 10L-4-8L1-20L6-6L-2-11L-10 3L-9-4Z"/><path fill="none" stroke="#75452f" stroke-width="1.8" d="M-26 6L-4-9L1-21L11-8L27 2M6-9L20 3M3-4L14 5M1 0L6 6"/></g>');
    }
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" aria-hidden="true"><defs><linearGradient id="skin" x2=".17" y2="1"><stop stop-color="#ffe2a0"/><stop offset=".64" stop-color="#e6a758"/><stop offset="1" stop-color="#8e512e"/></linearGradient><linearGradient id="roll" x2="0" y2="1"><stop stop-color="#a56032"/><stop offset=".22" stop-color="#ffe3a6"/><stop offset=".38" stop-color="#eeab5c"/><stop offset=".8" stop-color="#ab5431"/><stop offset="1" stop-color="#512b23"/></linearGradient><clipPath id="land"><path d="M140 262L804 173L1044 397L235 534Z"/></clipPath><g id="pin" stroke="#2b2423" stroke-linejoin="round"><path stroke="none" fill="#70331f" d="M0 0L84 9L81 12L-7 8L-12 2Z"/><ellipse cy="-2" rx="22" ry="7" fill="#8b3523" stroke-width="4"/><ellipse cy="-7" rx="20" ry="6.6" fill="#efb34d" stroke-width="3"/><path fill="#e4a13e" stroke-width="4" d="M-11-10L-6-21L-5-127L5-127L5-21L12-10Q0-5-11-10Z"/><path stroke-width="4" fill="#ffc25c" d="M-6-131L0-150L6-132L0-126Z"/><path fill="#c72415" stroke-width="5" d="M0-122Q62-108 89-135L94-77Q42-62 0-72Z"/><path d="M7-114L32-112L34-79L8-78Z" fill="#e54a19" stroke="none"/><path fill="#ffe9ae" stroke="none" d="M37-116H49V-102L92-108V-98L49-92V-76H37V-92L4-94V-104L37-102Z"/><path fill="#631e1e" opacity=".47" stroke="none" d="M56-120L79-129L77-76L57-72Z"/></g></defs><path fill="#12202a" d="M-95 390L72 287L921 153L1120 310V585H0Z"/><path d="M97 251L814 139L1095 423L204 589Z" fill="url(#skin)" stroke="#291f22" stroke-width="9"/><path d="M167 267L788 173L1014 402L254 527Z" fill="none" stroke="#693720" stroke-width="3"/><g clip-path="url(#land)"><g transform="matrix(.94 -.14 .37 .86 148 277)">' +
      e +
      '<path d="M27 271Q90 150 165 182T293 179T462 131T630 88T813 14" fill="none" stroke="#ac3121" stroke-width="7" stroke-dasharray="16 7"/><path d="M480 293Q524 210 466 205T431 137Q470 110 428 70T438-19" fill="none" stroke="#508277" stroke-width="9"/><path d="M480 293Q524 210 466 205T431 137Q470 110 428 70T438-19" fill="none" stroke="#fff5bb" stroke-width="2"/><g transform="translate(694 170) scale(1.1 .74)" stroke="#6e3320" fill="none"><circle r="58" stroke-width="4"/><circle r="48" stroke-width="2"/><circle r="53" stroke-width="5" stroke-dasharray="2 5"/><path fill="#883a20" stroke-width="2" d="M0-78L11-12L78 0L12 12L0 70L-13 10L-70 0L-10-10Z"/><path fill="#f9cb74" d="M0 0V-70L-9-8ZM0 0H74L10-10ZM0 0V68L10 9ZM0 0H-68L-10 8Z"/></g></g><path fill="#813b1e" opacity=".27" d="M370 207L565 528L615 501ZM629 161L831 480L892 457Z"/><path fill="#ffedb0" opacity=".47" d="M574 522L365 202L519 552ZM627 160L851 490L815 508Z"/></g><g transform="translate(30 281) rotate(-9)" stroke="#35231f" stroke-width="6"><path fill="url(#roll)" d="M25 0Q-4-26 30-55L655-57L706 0Z"/><path fill="#ffe5a5" d="M0 1Q-8-49 23-56Q48-56 46-11L90 4Z"/><path fill="url(#roll)" d="M67-8L150 291L85 296L3-7Q26-36 67-8Z"/><ellipse cx="117" cy="293" rx="34" ry="22" fill="#ecae5d"/><ellipse cx="119" cy="293" rx="17" ry="11" fill="#592720"/><path fill="#fbe1a2" stroke="none" d="M16-8L29-16L107 251Z"/></g><use href="#pin" transform="translate(601 310) scale(.75)"/><use href="#pin" transform="translate(358 418) scale(1.26)"/><path fill="#fff4b1" d="M351 388H356V266H351Z"/></svg>'
    );
  }
  var va = ga(
      'Vojvoda',
      Na,
      '<div class="commander">' + Te + '</div><div class="map-scroll">' + $0() + '</div>',
      [
        ['campaign', 'Pohod', 'map'],
        ['free', 'Slobodna igra', 'flag'],
        ['help', 'Kako igrati', 'gamepad'],
      ],
    ),
    Ue = class extends Cd {
      resize(e, a) {
        super.resize(e, a);
        let t = this.small ? Math.min(e * 1.19, a * 0.725) : Math.min(e * 0.61, a * 1.08),
          i = this.small ? e * 0.51 - t * 0.5 : e * 0.749 - t * 0.5,
          r = this.small ? a * 0.278 : Math.max(a * 0.017, a - t * 1.09);
        this.el.querySelector('.portrait').style.cssText =
          'width:' + t + 'px;height:' + t * 1.1 + 'px;left:' + i + 'px;top:' + r + 'px';
      }
    };
  var Rd = ['band', 'guard', 'horse', 'vuk'],
    N = [0, 1],
    ed = {
      band: {
        name: '\u010Ceta',
        cost: 3,
        life: 73,
        speed: 6.7,
        hit: 15,
        period: 0.96,
        desc: 'Tri borca. Zaustavljaju nalet konjice.',
      },
      guard: {
        name: 'Stra\u017Ea',
        cost: 4,
        life: 144,
        speed: 4.8,
        hit: 12,
        period: 1.06,
        desc: 'Dr\u017Ei polo\u017Eaj. \u010Ceta joj nanosi manju \u0161tetu.',
      },
      horse: {
        name: 'Konjica',
        cost: 5,
        life: 88,
        speed: 11,
        hit: 16,
        period: 0.92,
        desc: 'Brzo sti\u017Ee do mosta. Prvi nalet razbija stra\u017Eu.',
      },
      vuk: {
        name: 'Vuk',
        cost: 0,
        life: 155,
        speed: 9.2,
        hit: 18,
        period: 0.98,
        desc: 'Vodi napad i ja\u010Da saborce u blizini. Mo\u017Ee pre\u0107i na drugi put.',
      },
      chief: {
        name: 'Pa\u0161a',
        cost: 0,
        life: 240,
        speed: 5.6,
        hit: 22,
        period: 1.14,
        desc: 'Predvodi osmansku vojsku.',
      },
    },
    id = [
      {
        name: 'Grahovo',
        title: 'Prva zapovijest',
        goal: 'camp',
        brief: 'Osvoji plavi tabor',
        hint: 'Dodirni put da po\u0161alje\u0161 \u010Detu. Odaberi Vuka, pa drugi put. Neprijateljski tabor pada kad se plava traka isprazni.',
        tone: 0,
        home: 300,
        enemy: 320,
        towers: [0, 0],
        par: 38,
        repeat: 5.8,
        orders: [
          [1, 0, 'band'],
          [7, 1, 'band'],
          [13, 1, 'guard'],
          [19, 0, 'band'],
          [25, 1, 'horse'],
          [31, 0, 'band'],
        ],
      },
      {
        name: 'Crni kuk',
        title: 'Dva mosta',
        goal: 'bridges',
        brief: 'Dr\u017Ei oba mosta 14 s',
        hint: 'Pre\u0111i sredinu puta da podigne\u0161 crveni barjak. Vrijeme se ra\u010Duna dok su oba mosta tvoja. Ako izgubi\u0161 jedan, osvoji ga opet.',
        tone: 1,
        home: 280,
        enemy: 0,
        towers: [0, 0],
        par: 42,
        repeat: 4.25,
        orders: [
          [0.8, 1, 'horse'],
          [2, 0, 'band'],
          [7, 0, 'guard'],
          [11, 1, 'guard'],
          [15, 0, 'horse'],
          [18, 1, 'horse'],
          [21, 1, 'band'],
          [24, 0, 'band'],
          [29, 0, 'guard'],
          [33, 1, 'chief'],
        ],
      },
      {
        name: 'Bi\u0161ina',
        title: 'Posljednja kola',
        goal: 'escort',
        brief: 'Isprati oba karavana',
        hint: 'Za svaka kola po\u0161alji pratnju istim putem. Kola \u010Dekaju ako nema nikoga ispred njih ili je put zakr\u010Den. Oslobodi prolaz do drugog kraja.',
        tone: 3,
        home: 280,
        enemy: 0,
        towers: [0, 0],
        par: 56,
        repeat: 4,
        orders: [
          [1, 0, 'guard'],
          [3, 1, 'horse'],
          [8, 0, 'band'],
          [10, 0, 'guard'],
          [14, 1, 'band'],
          [18, 1, 'guard'],
          [22, 0, 'horse'],
          [26, 1, 'chief'],
          [31, 0, 'guard'],
          [34, 1, 'band'],
          [37, 0, 'horse'],
        ],
      },
      {
        name: 'Klanac',
        title: 'Stra\u017Earnice',
        goal: 'towers',
        brief: 'Zauzmi obje kule',
        hint: 'Svaki put vodi do jedne kule. Udar na jednu ne slabi drugu. Iskoristi pokli\u010D kad \u010Dete stignu do kula.',
        tone: 4,
        home: 275,
        enemy: 0,
        towers: [240, 300],
        par: 52,
        repeat: 3.9,
        orders: [
          [0.6, 0, 'horse'],
          [1.7, 1, 'guard'],
          [5, 0, 'band'],
          [9, 1, 'band'],
          [12, 0, 'guard'],
          [16, 0, 'horse'],
          [18, 1, 'horse'],
          [22, 1, 'band'],
          [26, 0, 'chief'],
          [30, 1, 'guard'],
          [33, 0, 'horse'],
          [35, 1, 'band'],
        ],
      },
      {
        name: 'Vrbica',
        title: 'Do svitanja',
        goal: 'stand',
        brief: 'Odbij pet talasa',
        hint: 'Sa\u010Duvaj crveni tabor. Tvoje \u010Dete \u010Dekaju kod mostova. Pokli\u010D vra\u0107a dio snage saborcima na oba puta.',
        tone: 2,
        home: 295,
        enemy: 0,
        towers: [0, 0],
        par: 80,
        repeat: 0,
        orders: [
          [1, 0, 'band'],
          [1, 1, 'horse'],
          [3, 1, 'band'],
          [11, 0, 'guard'],
          [11, 1, 'band'],
          [13, 0, 'horse'],
          [15, 1, 'horse'],
          [23, 1, 'guard'],
          [23, 0, 'chief'],
          [25, 1, 'guard'],
          [28, 1, 'horse'],
          [35, 0, 'guard'],
          [35, 1, 'guard'],
          [37, 0, 'horse'],
          [39, 1, 'horse'],
          [40, 0, 'band'],
          [47, 1, 'chief'],
          [47, 0, 'chief'],
          [49, 0, 'guard'],
          [49, 1, 'band'],
          [51, 1, 'horse'],
          [52, 0, 'horse'],
        ],
      },
      {
        name: 'Vu\u010Dji do',
        title: 'Barjak na vrhu',
        goal: 'siege',
        brief: 'Zauzmi kule i plavi tabor',
        hint: 'Oslobodi oba puta da otvori\u0161 prilaz plavom taboru. Kad ostane na pola snage, pa\u0161a \u0107e povesti protivnapad.',
        tone: 0,
        home: 265,
        enemy: 520,
        towers: [212, 240],
        par: 91,
        repeat: 4.1,
        orders: [
          [0.6, 0, 'guard'],
          [2, 1, 'horse'],
          [4, 0, 'band'],
          [8, 1, 'guard'],
          [10, 1, 'band'],
          [13, 0, 'horse'],
          [16, 0, 'chief'],
          [19, 1, 'horse'],
          [22, 1, 'guard'],
          [26, 0, 'guard'],
          [27.5, 1, 'horse'],
          [30, 0, 'band'],
          [34, 1, 'guard'],
          [36, 0, 'horse'],
          [39, 1, 'band'],
          [42, 0, 'guard'],
          [44, 1, 'horse'],
        ],
      },
    ],
    Wa = [1, 11, 23, 35, 47],
    qa = ['I', 'II', 'III', 'IV', 'V', 'VI'],
    h0 = {
      ...id[0],
      title: 'Vje\u017Eba',
      name: 'Vje\u017Eba',
      hint: 'Isprobaj \u010Dete i promijeni Vukov put. Zalihe se br\u017Ee vra\u0107aju.',
      enemy: 460,
      orders: [
        [4, 0, 'band'],
        [12, 1, 'guard'],
      ],
      repeat: 9,
    },
    c0 = {
      ...id[4],
      title: 'Bez predaha',
      name: 'Odbrana',
      brief: 'Izdr\u017Ei \u0161to du\u017Ee',
      hint: 'Sa\u010Duvaj crveni tabor kroz sve ja\u010De talase. Poja\u010Danja sti\u017Eu sve \u010De\u0161\u0107e.',
      repeat: 3.2,
    };
  function Od(d, e) {
    return e === 'campaign' ? id[d] : e === 'practice' ? h0 : c0;
  }
  function ya() {
    return { stars: id.map(() => 0), times: id.map(() => 0), record: 0 };
  }
  function _d(d) {
    let e = d.stars.findIndex((a) => a === 0);
    return e < 0 ? id.length - 1 : e;
  }
  var Ee = 10,
    Jd = 6.8,
    ha = 14,
    Me = 1.45,
    de = 81;
  function xa(d = 0, e = 'campaign') {
    let a = Od(d, e);
    return {
      mode: e,
      level: d,
      started: !1,
      now: 0,
      supply: 7,
      morale: 20,
      boost: 0,
      home: a.home,
      enemy: a.enemy,
      serial: 0,
      deployed: 0,
      fallen: 0,
      units: [],
      posts: N.map((t) => ({ meter: 0, owner: 0, tower: a.towers[t], cart: 0, support: 0 })),
      orders: a.orders.slice(),
      cycle: 0,
      due: a.orders.at(-1)[0] + a.repeat,
      crossing: 0,
      recall: 0,
      control: 0,
      wave: 0,
      lastStand: !1,
      end: '',
      note: '',
      until: 0,
      fx: [],
    };
  }
  var ad = (d) => Od(d.level, d.mode),
    Ed = (d) => d.units.find((e) => e.role === 'vuk'),
    wa = (d, e) => d.orders.find((a) => a[1] === e);
  function jd(d, e, a = 1.75) {
    ((d.note = e), (d.until = d.now + a));
  }
  function rd(d, e, a, t, i, r = 0.48, n = 1) {
    d.fx.push({ type: e, lane: a, side: t, at: i, age: 0, life: r, size: n });
  }
  function ca(d, e, a, t) {
    let i = ad(d),
      r = i.goal === 'stand',
      n =
        t === 1
          ? 1
          : (d.mode === 'practice' ? 0.72 : d.level === 0 ? 0.83 : 1) *
            (1 + (d.mode === 'frontier' ? Math.floor(d.now / 40) * 0.24 : 0)),
      L = Math.round(ed[a].life * n),
      s = t === 1 ? 1 : 99,
      l = d.units
        .filter(($) => $.side === t && $.lane === e && !$.cross)
        .reduce(($, h) => (t === 1 ? Math.min($, h.at - Jd) : Math.max($, h.at + Jd)), s),
      o = {
        id: ++d.serial,
        role: a,
        side: t,
        lane: e,
        at: l,
        life: L,
        max: L,
        pace: 0,
        travel: 0,
        swing: 0,
        cool: 0.06,
        stun: 0,
        recoil: 0,
        push: 0,
        runup: 0,
        cross: 0,
        from: 0,
        to: 0,
      };
    return (d.units.push(o), rd(d, 'order', e, t, s, 0.59, r ? 1.1 : 1), o);
  }
  var ee = (d, e) => Math.max(0, Math.ceil(ed[e].cost - d.supply - 1e-7));
  function kd(d, e) {
    let a = 0;
    for (let t of d.units) t.side === 1 && t.lane === e && t.role !== 'vuk' && a++;
    return a >= 4;
  }
  function te(d, e, a) {
    if (d.end) return 'Bitka je zavr\u0161ena';
    if (e === 'vuk') {
      if (d.recall > 0) return 'Vuk se oporavlja \xB7 ' + Math.ceil(d.recall) + ' s';
      if (d.crossing > 0) return 'Vuk mo\u017Ee pre\u0107i za ' + Math.ceil(d.crossing) + ' s';
      if (Ed(d)?.lane === a) return 'Vuk je ve\u0107 na ovom putu';
    } else {
      if (ee(d, e)) return 'Sa\u010Dekaj zalihe \xB7 nedostaje ' + ee(d, e);
      if (kd(d, a) && d.posts[a].support > 0)
        return 'Poja\u010Danje traje jo\u0161 ' + Math.ceil(d.posts[a].support) + ' s';
    }
    return '';
  }
  function Oa(d, e, a) {
    if (te(d, e, a)) return !1;
    d.started = !0;
    let t = Ed(d);
    if (e !== 'vuk' && kd(d, a)) {
      let i = ed[e].cost;
      ((d.posts[a].support = i + 1), (d.supply = Math.max(0, d.supply - i)));
      let r = d.units
        .filter((n) => n.side === 1 && n.lane === a && !n.cross)
        .sort((n, L) => L.at - n.at);
      for (let n of r.slice(0, 2))
        ((n.life = Math.min(n.max, n.life + i * 6)), rd(d, 'heal', a, 1, n.at, 0.75));
      return (rd(d, 'cry', a, 1, 0, 0.65), !0);
    }
    if (e === 'vuk' && t) {
      ((t.cross = Me), (t.from = t.at), (t.lane = a));
      let i = ae(d, a, 1),
        r = ae(d, a, -1);
      ((t.to = X((i?.at ?? 26) + 3, 1, Math.max(1, (r?.at ?? 100) - Jd))),
        (t.swing = t.stun = t.push = t.recoil = t.pace = 0),
        (d.crossing = 5));
    } else
      (ca(d, a, e, 1),
        (d.supply = Math.max(0, d.supply - ed[e].cost)),
        e === 'vuk' && (d.crossing = 4),
        d.deployed++);
    return !0;
  }
  function _a(d) {
    if (!d.started || d.end || d.morale < 100 || d.boost > 0) return !1;
    ((d.boost = 4.5), (d.morale = 0));
    for (let e of d.units)
      e.side === 1
        ? ((e.life = Math.min(e.max, e.life + 23)),
          (e.cool = 0),
          (e.stun = 0),
          rd(d, 'heal', e.lane, 1, e.at, 0.82))
        : e.role !== 'chief' && (e.stun = 0.81);
    for (let e of N) rd(d, 'cry', e, 1, 0, 0.72);
    return (jd(d, 'Pokli\u010D \xB7 naprijed!', 1.3), !0);
  }
  function ae(d, e, a) {
    let t;
    for (let i of d.units)
      i.lane === e && i.side === a && !i.cross && (!t || (i.at - t.at) * a > 0) && (t = i);
    return t;
  }
  function Ud(d, e) {
    d.boost <= 0 && (d.morale = Math.min(100, d.morale + e));
  }
  var ie = (d) => Math.floor((d.home * 100) / ad(d).home);
  function fa(d) {
    return d.end === 'won' ? 1 + Number(pe(d.now, ad(d).par)) + +(ie(d) >= 70) : 0;
  }
  function dt(d, e) {
    e.mode === 'frontier'
      ? (d.record = Math.max(d.record, e.now))
      : e.mode === 'campaign' &&
        e.end === 'won' &&
        ((d.stars[e.level] = Math.max(d.stars[e.level], fa(e))),
        (d.times[e.level] = Math.min(d.times[e.level] || 1 / 0, e.now)));
  }
  function f0(d) {
    let e = ad(d);
    if (e.repeat && d.due <= d.now + 8) {
      let a = ['band', 'horse', 'guard', 'band', 'guard', 'horse', 'band', 'chief'],
        t = [0, 1, 1, 0, 1, 0, 0, 1][d.cycle % 8],
        i = a[d.cycle % a.length];
      (d.orders.push([d.due, t, i]),
        (d.due += d.mode === 'frontier' ? Math.max(1.65, e.repeat - d.now / 115) : e.repeat),
        d.cycle++);
    }
    if (e.goal === 'stand') {
      let a =
        d.mode === 'frontier' && d.now >= 57
          ? 6 + Math.floor((d.now - 57) / 10)
          : Wa.filter((t) => d.now >= t).length;
      a > d.wave && ((d.wave = a), jd(d, 'Talas ' + a + (d.mode === 'frontier' ? '' : ' od 5')));
    }
    for (; d.orders.length && d.orders[0][0] <= d.now;) {
      let [, a, t] = d.orders.shift();
      ca(d, a, t, -1);
    }
  }
  function za(d, e, a, t, i) {
    let r = ad(d),
      n = d.posts[e.lane],
      L = e.side === 1;
    if (e.stun > 0) {
      e.pace = 0;
      return;
    }
    let s = L && n.tower > 0,
      l = L && (r.goal === 'towers' || (r.goal === 'siege' && d.posts.some((V) => V.tower > 0))),
      o = L ? (s ? de : l ? 93 : 100) : 0,
      $ = L && r.goal === 'stand' ? 60 : L && r.goal === 'bridges' ? 62 : o,
      h = (t ? t.at : e.side * 300) - e.at,
      H = a.indexOf(e),
      c = a[H - 1],
      f = c ? (c.at - e.at) * e.side - Jd : 1 / 0,
      P = Math.min(($ - e.at) * e.side - ($ === o ? 3.8 : 0), h * e.side - Jd, f),
      J = ed[e.role].speed * (L && d.boost ? 1.38 : 1),
      m = f < -0.01 ? Math.max(f, -i * 17) : Math.min(Math.max(0, P), J * i);
    if (
      ((e.pace += (m / i - e.pace) * (1 - Math.exp(-22 * i))),
      (e.at += e.side * m),
      (e.travel += Math.abs(m)),
      (e.runup += Math.max(m, 0)),
      e.cool > 0 || H > 1 || e.at < -0.01 || e.at > 100.01)
    )
      return;
    let R = H ? Jd * 2 + 0.6 : Jd + 0.65,
      U = t && h * e.side <= R,
      j = (o - e.at) * e.side <= (H ? Jd : 0) + 4.05 && (s || !L || (r.enemy > 0 && !l));
    if (!U && !j) return;
    let S = ed[e.role],
      G = L && a.some((V) => V.role === 'vuk' && V !== e && Math.abs(V.at - e.at) < 14),
      A = L && d.boost > 0,
      k = e.role === 'horse' && e.runup >= 10;
    ((e.cool = S.period * (A ? 0.7 : 1)), (e.swing = 0.42), (e.runup = 0));
    let y = S.hit;
    U
      ? (t.role === 'guard' && e.role === 'band' && (y *= 0.49),
        t.role === 'band' && e.role === 'horse'
          ? (y *= 0.65)
          : k &&
            ((y += t.role === 'guard' ? 62 : 28),
            (t.stun = 0.48),
            rd(d, 'rush', e.lane, e.side, t.at, 0.48)))
      : k && (y += 21);
    let ld = Math.round(
      y * (H ? 0.63 : 1) * (G ? 1.28 : 1) * (A ? 1.18 : 1) * (L && n.support > 0 ? 1.32 : 1),
    );
    (U
      ? ((t.life -= ld),
        (t.recoil = 0.2),
        rd(d, 'clash', e.lane, e.side, (t.at + e.at) / 2, 0.29, k ? 1.35 : 1))
      : (s
          ? ((n.tower = Math.max(0, n.tower - ld)),
            n.tower ||
              (Ud(d, 22),
              rd(d, 'breach', e.lane, 1, de, 0.72),
              jd(
                d,
                d.posts.every((V) => !V.tower) && r.goal === 'siege'
                  ? 'Put je otvoren!'
                  : 'Kula je zauzeta!',
              )))
          : L
            ? (d.enemy = Math.max(0, d.enemy - ld))
            : (d.home = Math.max(0, d.home - ld)),
        rd(d, 'burst', e.lane, e.side, o, 0.42)),
      L && Ud(d, 1.4));
  }
  function P0(d, e, a) {
    let t = d.posts[e],
      i = ad(d),
      r = ae(d, e, 1),
      n = ae(d, e, -1),
      L = (r?.at ?? 0) >= 49 ? 1 : (n?.at ?? 100) <= 51 ? -1 : 0;
    if (
      (L &&
        ((t.meter = X(t.meter + L * a * 1.23, -1, 1)),
        L * t.meter === 1 && t.owner !== L
          ? ((t.owner = L),
            rd(d, 'flag', e, L, 50, 0.85),
            L === 1 && ((d.supply = Math.min(Ee, d.supply + 1)), Ud(d, 10)))
          : t.owner === -L && t.meter * L >= 0 && (t.owner = 0)),
      i.goal === 'escort' && t.cart < 90)
    ) {
      let s = t.cart;
      ((r?.at ?? 0) > t.cart + 4 &&
        (n?.at ?? 100) > t.cart + 9 &&
        (t.cart = Math.min(90, t.cart + a * 3.6)),
        t.cart >= 90 &&
          s < 90 &&
          (jd(d, 'Karavan je stigao!'), rd(d, 'flag', e, 1, 90, 0.8), Ud(d, 18)));
    }
  }
  function H0(d, e) {
    let a = ad(d);
    if (d.home <= 0) {
      d.end = 'lost';
      return;
    }
    if (a.goal === 'siege' && !d.lastStand && d.enemy <= a.enemy / 2) {
      ((d.lastStand = !0), jd(d, 'Pa\u0161a predvodi protivnapad!', 2.4));
      for (let t of N) {
        for (let i of d.units)
          i.lane === t &&
            i.side === 1 &&
            !i.cross &&
            i.at > 55 &&
            ((i.push = Math.min(12, (i.at - 55) * 0.45)), (i.stun = 0.57), (i.recoil = 0.3));
        (ca(d, t, 'chief', -1), rd(d, 'rush', t, -1, 94, 0.65));
      }
    }
    switch (a.goal) {
      case 'camp':
      case 'siege':
        d.enemy <= 0 && (d.end = 'won');
        break;
      case 'bridges':
        (d.posts.every((t) => t.owner === 1) && (d.control += e), d.control >= ha && (d.end = 'won'));
        break;
      case 'escort':
        d.posts.every((t) => t.cart >= 90) && (d.end = 'won');
        break;
      case 'towers':
        d.posts.every((t) => !t.tower) && (d.end = 'won');
        break;
      case 'stand':
        d.mode === 'campaign' &&
          !d.orders.length &&
          !d.units.some((t) => t.side === -1) &&
          (d.end = 'won');
    }
  }
  function Xe(d) {
    switch (ad(d).goal) {
      case 'bridges':
        return 'Dr\u017Ei oba mosta \xB7 ' + Math.min(ha, Math.floor(d.control)) + ' / ' + ha + ' s';
      case 'escort':
        return 'Isprati karavane \xB7 ' + d.posts.filter((a) => a.cart >= 90).length + '/2';
      case 'towers':
        return 'Zauzmi kule \xB7 ' + d.posts.filter((a) => !a.tower).length + '/2';
      case 'stand':
        return (
          'Odbij napad \xB7 ' +
          (d.mode === 'frontier' ? 'talas ' + Math.max(d.wave, 1) : Math.max(d.wave, 1) + '/5')
        );
      case 'siege':
        if (d.posts.some((a) => a.tower))
          return 'Zauzmi kule \xB7 ' + d.posts.filter((a) => !a.tower).length + '/2';
    }
    return 'Osvoji plavi tabor';
  }
  function et(d, e) {
    if (!d.started || d.end) return;
    ((d.now += e),
      (d.boost = Math.max(0, d.boost - e)),
      (d.crossing = Math.max(0, d.crossing - e)),
      (d.recall = Math.max(0, d.recall - e)));
    for (let t of d.fx) t.age += e;
    d.fx.length && (d.fx = d.fx.filter((t) => t.age < t.life));
    let a = d.mode === 'practice' ? 1.85 : 1 + d.posts.filter((t) => t.owner === 1).length * 0.1;
    ((d.supply = Math.min(Ee, d.supply + e * a)), Ud(d, e * 2.5));
    for (let t of d.posts) t.support = Math.max(0, t.support - e);
    f0(d);
    for (let t of d.units) {
      for (let i of ['swing', 'recoil', 'cool', 'stun']) t[i] = Math.max(0, t[i] - e);
      if (t.push > 0) {
        let i = Math.min(t.push, e * (7 + 8 * t.push));
        ((t.at -= i), (t.push -= i));
      }
      if (t.cross) {
        let i = (ae(d, t.lane, -1)?.at ?? 100) - Jd;
        if (
          ((t.to = Math.min(t.to, Math.max(1, i))),
          (t.cross = Math.max(0, t.cross - e)),
          (t.at = t.from + (t.to - t.from) * (1 - t.cross / Me)),
          !t.cross)
        ) {
          ((t.cool = 0), rd(d, 'heal', t.lane, 1, t.at));
          for (let r of d.units)
            r.lane === t.lane &&
              r.side === 1 &&
              Math.abs(t.at - r.at) < 12 &&
              (r.life = Math.min(r.max, r.life + 14));
        }
      }
    }
    for (let t of N) {
      let i = d.units.filter((L) => L.lane === t && !L.cross),
        r = i.filter((L) => L.side === 1).sort((L, s) => s.at - L.at),
        n = i.filter((L) => L.side === -1).sort((L, s) => L.at - s.at);
      for (let L of r) za(d, L, r, n[0], e);
      for (let L of n) za(d, L, n, r[0], e);
    }
    for (let t of d.units)
      t.life <= 0 &&
        (rd(d, 'fall', t.lane, t.side, t.at, 0.6),
        t.role === 'vuk' && ((d.recall = 10), jd(d, 'Vuk se vra\u0107a za 10 s')),
        t.side === -1 ? (d.fallen++, Ud(d, 8)) : Ud(d, 5));
    d.units = d.units.filter((t) => t.life > 0);
    for (let t of N) P0(d, t, e);
    H0(d, e);
  }
  var p = '#15242d',
    Pd = '#ffdfa1';
  function T(d, e, a, t) {
    ((d.lineWidth = a), D(d, e, t, !1));
  }
  function C(d, e, a, t = '', i = 1.2) {
    let r = new Path2D(e);
    ((d.fillStyle = a), d.fill(r), t && ((d.strokeStyle = t), (d.lineWidth = i), d.stroke(r)));
  }
  function E(d, e, a, t, i, r) {
    ((d.fillStyle = e), d.fillRect(a, t, i, r));
  }
  function pd(d, e, a, t, i) {
    let r = d.createRadialGradient(e, a, 0, e, a, t);
    (r.addColorStop(0, i),
      r.addColorStop(1, i.slice(0, 7) + '00'),
      (d.fillStyle = r),
      d.fillRect(e - t, a - t, t * 2, t * 2));
  }
  function Ze(d, e, a, t, i, r = !1, n = !1) {
    let L = r
      ? ['#63584d', '#70624e', '#524e48', '#444647', '#373e41', '#474948', '#9b784d']
      : ['#fed68e', '#f5ca80', '#eeb673', '#de9e5b', '#ffdfa0', '#ffdfa0', '#e3a666'];
    (E(d, r ? '#222d32' : '#a36440', 0, -a, e, a),
      d.save(),
      d.beginPath(),
      d.rect(0, -a, e, a),
      d.clip());
    let l = 0;
    for (let o = -a; o < 0;) {
      let $ = t * (0.8 + i() * 0.48);
      for (let h = -t * i(); h < e;) {
        let H = t * (1.1 + i() * 2.2),
          c = 0.16 * t * i(),
          f = t * (n ? 0.047 : 0.095),
          P = h + H - f,
          J = o + $ - f,
          m = L[Math.floor(i() * (L.length - 0.6))];
        if (
          (D(d, m, [
            h + c,
            o + c * 0.3,
            P - c,
            o,
            P,
            o + c,
            P - 0.2 * c,
            J - c,
            P - c * 1.2,
            J,
            h + c * 0.4,
            J - c * 0.35,
            h,
            J - c,
            h,
            o + c,
          ]),
          i() < 0.62 &&
            D(d, r ? '#c7996250' : '#ffeabaaf', [
              h + c,
              o + c * 0.3,
              P - c,
              o,
              h + c * 0.6,
              o + 0.06 * t,
              h + 0.06 * t,
              o + $ * 0.6,
            ]),
          n)
        ) {
          for (let R = 0; R < 3; R++) {
            let U = h + i() * H,
              j = o + $ * i(),
              S = 0.7 + i() * 2.5;
            D(d, i() < 0.5 ? '#15242d48' : '#ffe8aa66', [
              U,
              j,
              U + S,
              j - 0.8,
              U + S * 0.56,
              j + 0.19,
              U - 0.7,
              j + 0.62,
            ]);
          }
          if (i() < 0.26)
            for (let R = 0; R < 6; R++) {
              let U = h + 2 + R * 1.9;
              D(d, r ? '#18232a8d' : '#77473277', [U, J, U + $ * 0.46, J - i() * $ * 0.75, U + 1, J]);
            }
        }
        h += H;
      }
      (n && E(d, r ? '#d69a6066' : '#fff3b58c', l++ % 2 ? 0 : e - t * 1.2, o, t * 1.2, $ * 0.94),
        (o += $));
    }
    d.restore();
  }
  function Se(d, e, a, t, i, r = !1) {
    (d.save(), d.translate(e, a), d.scale(t / 24, i / 48));
    let n = r ? '#9b734d' : '#ffecaf';
    C(d, 'M-16 2V-35C-15-59 15-58 16-35V2Z', r ? '#242e32' : '#8b5536', p, 1.1);
    for (let L = 0; L < 7; L++) {
      let s = (L - 3) * 0.45;
      (d.save(),
        d.translate(0, -35),
        d.rotate(s),
        D(d, L === 3 ? n : r ? '#765d45' : '#dfa258', [-2.7, -12, -3.4, -18, 2.8, -18, 2.4, -11]),
        d.restore());
    }
    (C(d, 'M-12 0V-35C-11-52 11-52 12-35V0Z', p),
      C(d, 'M-12 0V-33Q-10-43-5-43L-6-5H11L12 0Z', r ? '#a65a29' : '#5d4030'),
      D(d, r ? '#4d4640' : '#af713e', [-14, 1, 15, 1, 17, 6, -14, 8]),
      E(d, n, -17, -2, 34, 4),
      T(d, p, 2.25, [-17, 2, 17, 2, 16, 5]),
      d.restore());
  }
  function B0(d) {
    D(d, p, [-120, -251, -20, -332, 19, -333, 117, -260, 102, -249, 25, -266, -98, -242]);
    let e = [
      [-118, -256, 24, -273, -10, -331, 18, -332],
      [24, -273, 118, -257, 18, -332, 20, -332],
    ];
    for (let [a, [t, i, r, n, L, s, l, o]] of e.entries()) {
      let $ = (h, H) => [Q(Q(t, r, h), Q(L, l, h), H), Q(Q(i, n, h), Q(s, o, h), H)];
      D(d, a ? '#6e281f' : '#c63b1b', [t, i, r, n, l, o, L, s]);
      for (let h = 0; h < 8; h++) {
        let H = h / 8,
          c = H + 0.125,
          f = 18 - h * 2;
        for (let P = 0; P < f; P++) {
          let J = P / f,
            m = (P + 1) / f;
          (D(d, a ? (P % 3 ? '#291f24' : '#472126') : P % 2 ? '#8a2d19' : '#a82e17', [
            ...$(J, H),
            ...$(m, H),
            ...$(J + 0.36 / f, c),
          ]),
            D(d, a ? '#b13c1c' : '#f4792a', [...$(J, H), ...$(J + 0.08 / f, H), ...$(J + 0.8 / f, c)]));
        }
        T(d, a ? '#231f26' : '#6d2c22', 1, [...$(0, H), ...$(1, H)]);
      }
    }
    (T(d, p, 4, [-120, -252, -12, -334, 19, -334, 119, -257]),
      T(d, '#ffc66f', 3, [-118, -254, -10, -331, 16, -331, 24, -274]),
      T(d, '#ff802f', 2, [-117, -255, 26, -272]));
  }
  function at(d) {
    let e = Z(553);
    (d.save(), (d.lineJoin = 'round'), D(d, p, [-109, 22, -103, -254, 27, -273, 105, -254, 111, 20]));
    for (let a of [!1, !0]) {
      let t = a ? 76 : 125;
      (d.save(),
        a ? d.transform(1, 0.2, 0.012, 1, 26, -9) : d.transform(1, -0.14, -0.011, 1, -101, 9),
        Ze(d, t, 256, 10.4, e, a, !0),
        a
          ? D(d, '#101f2be5', [17, 0, 51, -120, 43, -117, 74, -238, 80, -230, 80, 0])
          : D(d, '#862e1740', [0, -35, 117, -151, 94, -99, 125, -136, 126, 0, 0, 0]));
      for (let i = 0; i < 2; i++) {
        let r = -154 - i * 70;
        (D(d, p, [0, r - 4, t, r - 3, t, r + 3, 5, r + 4]),
          E(d, a ? '#86684b' : Pd, -2, r - 5, t + 4, 4),
          D(d, a ? '#12212c70' : '#62342188', [0, r + 2, t, r + 1, t, r + 5, 0, r + 9]));
      }
      E(d, p, 0, -252, t, 16);
      for (let i = 2; i < t; i += 15)
        (D(d, p, [i, -244, i + 12, -243, i + 11, -228, i + 5, -226]),
          D(d, a ? '#795134' : '#c5662b', [i, -242, i + 9, -243, i + 3, -229]),
          E(d, a ? '#deb064' : '#fbd578', i, -242, 3, 8));
      if (a) {
        Se(d, 37, -172, 21, 41, !0);
        for (let i of [14, 49]) E(d, p, i, -119, 7, 24);
        for (let i = 0; i < 68; i++) {
          let r = 8 + e() * 55,
            n = -201 + e() * 187;
          D(d, '#15242d96', [r, n, r + 14, n - 22, r + 1.55, n]);
        }
      } else {
        (Se(d, 34, -170, 24, 43), Se(d, 90, -170, 24, 43));
        for (let i of [19, 98]) (E(d, '#fff2b6', i, -109, 9, 25), E(d, p, i, -110, 7, 24));
        Se(d, 62, 1, 33, 69);
        for (let i = 0; i < 7; i++)
          E(
            d,
            i % 2 ? '#50352a' : '#71452a',
            51 + i * 3,
            -44 + Math.abs(i - 3) * 2,
            2,
            44 - Math.abs(i - 3) * 2,
          );
        (E(d, p, 47, -14, 30, 3), E(d, p, 47, -32, 30, 3));
        for (let i = 0; i < 21; i++) E(d, i % 2 ? Pd : '#ffe5a1', 0, -233 + i * 10.2, 2 + e() * 6, 8.7);
        T(
          d,
          '#6f4832',
          1.5,
          [4, -136, 14, -128, 13, -122, 32, -115, 30, -95, 39, -88, 31, -83, 39, -69],
        );
      }
      d.restore();
    }
    (B0(d), d.restore());
  }
  var Pa = [
    {
      sky: ['#e5a95b', '#ffde92', '#ffe7b0'],
      peak: ['#546973', '#c8ab7b', '#334d58', '#ffecbf'],
      field: ['#687b4a', '#bec162', '#d7b259', '#b29643', '#6b743a'],
      tree: ['#112e30', '#264633', '#597039', '#a59e41'],
      rock: ['#353e38', '#86745a', '#f4c377'],
      grass: ['#fdec85', '#fff2aa', '#84532b', '#5e6d31', '#393f2a'],
    },
    {
      sky: ['#508ba1', '#b8dbcc', '#f6d189'],
      peak: ['#37636c', '#92a48c', '#284956', '#d5dbb9'],
      field: ['#3d634f', '#829954', '#91a660', '#7a9050', '#34624a'],
      tree: ['#102a2d', '#104335', '#246c44', '#809d50'],
      rock: ['#263f41', '#737960', '#c1d092'],
      grass: ['#bbd576', '#f7e689', '#716134', '#286343', '#203c31'],
    },
    {
      sky: ['#475276', '#d68958', '#ffc174'],
      peak: ['#454966', '#a97360', '#2a384d', '#edaf83'],
      field: ['#394c4c', '#718450', '#a49c52', '#957037', '#474f38'],
      tree: ['#162431', '#213832', '#4e573a', '#a3753a'],
      rock: ['#303344', '#756050', '#ee9a61'],
      grass: ['#eca54f', '#ffc777', '#7f442a', '#535533', '#242f2e'],
    },
    {
      sky: ['#ad5c41', '#f5ad50', '#ffdf91'],
      peak: ['#50444d', '#b66d44', '#332f3e', '#ffbe61'],
      field: ['#674937', '#b58039', '#cb9944', '#a47232', '#504432'],
      tree: ['#192329', '#463429', '#804321', '#da7631'],
      rock: ['#393139', '#86563b', '#ffad5a'],
      grass: ['#f6b33a', '#ffd47a', '#8e4b2c', '#686037', '#362b27'],
    },
    {
      sky: ['#86adbd', '#d8e6dc', '#fff4c6'],
      peak: ['#78939f', '#deeaeb', '#48687b', '#fff7de'],
      field: ['#87a6b1', '#d0dddb', '#ffefd2', '#dde9eb', '#90b1bf'],
      tree: ['#162e39', '#24444d', '#638484', '#ecf6ed'],
      rock: ['#44515e', '#90b0bc', '#fffcec'],
      grass: ['#ffffff', '#ffeddb', '#92a9b6', '#838f90', '#5a7583'],
    },
  ];
  function tt(d, e, a, t, i, r = !0) {
    let n = Z(i);
    (yd(d, e, a + 1, t.sky, i, 0.4),
      r && zd(d, e * 0.716, a * 0.47, Math.min(e * 0.075, a * 0.27), '#fff6be', '#ffcc7b94'));
    let L = Math.max(6, Math.ceil((e / a) * 1.6));
    for (let s = 0; s < 3; s++) {
      let l = Array.from({ length: L + 1 }, ($, h) => [
          (e * h) / L,
          (0.36 + s * 0.158 + n() * 0.34) * a,
        ]),
        o = fd(l, a * 0.27, i + s);
      xd(
        d,
        o,
        a + 4,
        s === 0
          ? [t.peak[1], t.peak[3], t.peak[0], t.peak[3]]
          : s === 1
            ? t.peak
            : [t.peak[2], t.peak[0], t.tree[0], t.peak[1]],
        i + 230 + s,
        a / 146,
      );
    }
    for (let s = 0; s < 3; s++) {
      let l = Array.from({ length: L + 1 }, ($, h) => [(e * h) / L, (0.74 + s * 0.08 + n() * 0.16) * a]),
        o = fd(l, a * 0.087, i + s);
      D(d, t.tree[s], [-1, a + 3, ...o.flat(), e + 1, a + 3]);
      for (let $ = 0; $ < e; $ += 1 + n() * 3)
        Dd(d, $, Qd(o, $) + 2, a * (0.02 + n() * 0.117), t.tree[s], n);
    }
  }
  function it(d, e, a, t, i, r, n = 1) {
    (d.save(),
      (d.fillStyle = Zd(d, a, t, i.field)),
      d.fillRect(0, a, e, t - a),
      d.beginPath(),
      d.rect(0, a, e, t - a),
      d.clip());
    let L = (e * (t - a)) / n ** 2;
    for (let s = 0; s < X(L / 1600, 220, 1350); s++) {
      let l = r() * e,
        o = a + r() * (t - a),
        $ = (15 + 100 * r() ** 2) * n,
        h = (r() - 0.54) * $ * 0.61,
        H = $ * (0.08 + r() * 0.35);
      ((d.globalAlpha = 0.02 + r() * 0.125),
        D(d, i.grass[Math.floor(r() * 5)], [
          l - $,
          o + h,
          l - 0.3 * $,
          o - H,
          l + 0.6 * $,
          o - H * 0.42,
          l + $,
          o - h,
          l + 0.34 * $,
          o + H * 0.45,
          l - $ * 0.5,
          o + H,
        ]));
    }
    for (let s = 0; s < X(L / 185, 950, 14e3); s++) {
      let l = r() * e,
        o = a + r() * (t - a),
        $ = n * (0.3 + r() * 0.83),
        h = r(),
        H = i.grass[Math.floor(r() * 5)];
      ((d.globalAlpha = 0.18 + r() * 0.55),
        h < 0.25
          ? D(d, H, [
              l - 3 * $,
              o,
              l - 7 * $,
              o - 6 * $,
              l - 2 * $,
              o - 2 * $,
              l,
              o - 8 * $,
              l + 1 * $,
              o - 3 * $,
              l + 5 * $,
              o - 5 * $,
              l + 2 * $,
              o,
            ])
          : h < 0.94
            ? D(d, H, [l - 5 * $, o, l + 8 * $, o - 1.8 * $, l + 2 * $, o + 0.4 * $])
            : (u(d, i.grass[4], l, o, 2.6 * $, 0.95 * $),
              u(d, i.grass[1], l - $, o - 0.95 * $, 1.8 * $, 1.1 * $)));
    }
    d.restore();
  }
  function rt(d, e, a, t, i, r, n = !1) {
    if ((u(d, '#14282536', e + t * 0.19, a, t * 0.45, t * 0.104, -0.16), n)) {
      Dd(d, e, a, t, i.tree[r() > 0.6 ? 1 : 0], r, i === Pa[4] ? i.tree[3] : i.tree[2]);
      return;
    }
    (T(d, i.tree[0], 0.082 * t, [e - 1, a, e + 1, a - t * 0.74]),
      T(d, '#be7837', 0.028 * t, [e - 1 - t * 0.016, a, e - t * 0.03, a - t * 0.54]));
    let L = 0.35 * t;
    for (let s = 0; s < 8; s++) {
      let l = s * 2.4,
        o = Math.sin(l) * L * 0.69,
        $ = Math.cos(l) * L * 0.71,
        h = e + o,
        H = a - 0.65 * t + $,
        c = (0.43 + r() * 0.26) * L;
      (u(d, i.tree[0], h, H, c, c * 0.96),
        u(d, i.tree[1], h - c * 0.22, H - c * 0.26, c * 0.86, c * 0.83));
    }
    for (let s = 0; s < 22; s++) {
      let l = r() * 6,
        o = r() * 0.97,
        $ = (Math.sin(l) * o - 0.19) * L,
        h = (Math.cos(l) * o - 0.31) * L,
        H = e + $,
        c = a - 0.65 * t + h,
        f = (0.12 + r() * 0.29) * L;
      (u(d, i.tree[s < 17 ? 2 : 3], H, c, f, f * 0.75),
        D(d, i.tree[3], [
          H - f,
          c,
          H - f * 0.2,
          c - f * 0.86,
          H + f * 0.32,
          c - f * 0.69,
          H - f * 0.25,
          c - f * 0.33,
        ]));
    }
  }
  function Ha(d, e, a, t, i, r) {
    (u(d, '#22282643', e + t * 0.21, a, t * 0.58, t * 0.13),
      Id(d, e - t * 0.5, a, t, t * (0.42 + 0.53 * r()), i.rock, r));
    for (let n = 0; n < 5; n++)
      Id(
        d,
        e + t * (r() - 0.63),
        a + t * r() * 0.15,
        t * (0.15 + r() * 0.3),
        t * (0.08 + r() * 0.23),
        i.rock,
        r,
      );
  }
  function nt(d, e, a, t, i) {
    (d.save(), (d.lineCap = 'round'), (d.strokeStyle = i ? '#ffffffcc' : '#def7ff73'));
    let r = X(Math.floor((e * a) / 3700), 84, 430),
      n = Z(879);
    for (let L = 0; L < r; L++) {
      let s = n() + 0.7,
        l = ((((n() * e + e * 2 - t * (i ? 29 : 155) * s) % (e + 30)) + (e + 30)) % (e + 30)) - 15,
        o = ((n() * a + t * (i ? 63 : 525) * s) % (a + 30)) - 15;
      i
        ? u(d, '#ffffffcd', l + Math.sin(t * 2 + L) * 7, o, 1.25 * s, 1.4 * s)
        : T(d, '#bce6ee6b', 0.8 * s, [l, o, l - 3 * s, o + 10 * s]);
    }
    d.restore();
  }
  var Fd = (d, e) => ({ x: d, y: e }),
    Yd = (d, e) => Math.hypot(d.x - e.x, d.y - e.y),
    Vd = (d, e, a) => Fd(Q(d.x, e.x, a), Q(d.y, e.y, a));
  var Ja = class {
    dots = [];
    length = 0;
    constructor(e) {
      let a = e.map(([i, r]) => Fd(i, r)),
        t = (i) => {
          let r = this.dots.at(-1);
          if (r) {
            let n = Yd(i, r);
            if (n < 0.001) return;
            this.length += n;
          }
          this.dots.push({ ...i, d: this.length });
        };
      t(a[0]);
      for (let i = 1; i < a.length - 1; i++) {
        let r = a[i],
          n = a[i - 1],
          L = a[i + 1],
          s = Math.min(94, 0.48 * Yd(r, n), 0.48 * Yd(r, L)),
          l = Vd(r, n, s / Yd(r, n)),
          o = Vd(r, L, s / Yd(r, L));
        for (let $ = 0; $ <= 12; $++) {
          let h = $ / 12;
          t(Vd(Vd(l, r, h), Vd(r, o, h), h));
        }
      }
      t(a.at(-1));
    }
    at(e, a = 0) {
      let t = 0,
        i = this.dots.length - 1;
      for (; i - t > 1;) {
        let o = (i + t) >> 1;
        this.dots[o].d <= e ? (t = o) : (i = o);
      }
      let r = this.dots[t],
        n = this.dots[i],
        L = n.d - r.d,
        s = X((e - r.d) / L),
        l = a / L;
      return Fd(Q(r.x, n.x, s) - (n.y - r.y) * l, Q(r.y, n.y, s) + (n.x - r.x) * l);
    }
    closest(e) {
      let a = 1 / 0,
        t = 0;
      for (let i = 1; i < this.dots.length; i++) {
        let r = this.dots[i - 1],
          n = this.dots[i],
          L = n.x - r.x,
          s = n.y - r.y,
          l = X(((e.x - r.x) * L + (e.y - r.y) * s) / (L * L + s * s)),
          o = (e.x - r.x - l * L) ** 2 + (e.y - r.y - l * s) ** 2;
        o < a && ((a = o), (t = Q(r.d, n.d, l)));
      }
      return { ...this.at(t), d: t };
    }
  };
  var F = (d, ...e) => ({ title: d, groups: e });
  function Ce(d, e, a, t, i, r, n, L, s, l) {
    return {
      name: d,
      roman: e,
      when: a,
      aim: t,
      after: i,
      money: r,
      roads: n.map((o) => new Ja(o)),
      sites: L.map(([o, $]) => Fd(o, $)),
      start: Fd(...s),
      waves: l,
    };
  }
  var J0 = [
      [0, 306],
      [140, 302],
      [227, 142],
      [422, 115],
      [467, 262],
      [323, 435],
      [439, 510],
      [639, 478],
      [647, 229],
      [772, 166],
      [846, 304],
      [974, 306],
    ],
    Lt = [
      [480, 318],
      [620, 318],
      [698, 470],
      [836, 425],
      [832, 280],
      [973, 248],
    ],
    st = [
      [676, 300],
      [782, 320],
      [854, 169],
      [969, 171],
    ],
    Ba = [
      [710, 325],
      [778, 198],
      [861, 312],
      [976, 313],
    ],
    p0 = [
      Ce(
        'Grahovo',
        'I',
        'Po\u010Detak jula 1876.',
        'Sa\u010Duvaj prilaz selu.',
        'S Grahova su crnogorski bataljoni krenuli prema Hercegovini. Na putu su im se pridru\u017Eili hercegova\u010Dki ustanici.',
        225,
        [J0],
        [
          [248, 286],
          [365, 209],
          [133, 413],
          [484, 385],
          [292, 529],
          [557, 152],
          [733, 335],
          [752, 498],
        ],
        [808, 248],
        [
          F('Izvidnica', [0, 'line', 7, 1.18]),
          F('U trku', [0, 'line', 4], [0, 'scout', 6, 0.68]),
          F('Zbijeni redovi', [0, 'line', 9, 0.57], [0, 'guard', 2, 1.1], [0, 'scout', 4]),
          F('Garda', [0, 'guard', 3], [0, 'line', 6, 0.63], [0, 'guard', 2], [0, 'scout', 5, 0.51]),
          F(
            'Pod barjakom',
            [0, 'standard', 1],
            [0, 'guard', 4, 0.84],
            [0, 'line', 10, 0.48],
            [0, 'scout', 7, 0.58],
            [0, 'guard', 2],
          ),
        ],
      ),
      Ce(
        'Bi\u0161ina',
        'II',
        'Jul 1876.',
        'Zadr\u017Ei oba prilaza mostu.',
        'Poslije neuspjeha kod Bi\u0161ine, nedaleko od Nevesinja, Sjeverni odred povukao se prema crnogorskoj granici.',
        285,
        [
          [[0, 146], [167, 134], [293, 269], [322, 107], [441, 125], ...Lt],
          [[0, 469], [148, 467], [230, 330], [324, 505], [455, 465], ...Lt],
        ],
        [
          [148, 249],
          [331, 356],
          [379, 226],
          [272, 537],
          [594, 197],
          [595, 438],
          [741, 325],
          [839, 539],
          [846, 125],
        ],
        [562, 318],
        [
          F('Dvije staze', [0, 'line', 7, 1.08], [1, 'line', 7, 1, 1.5]),
          F('Brza smjena', [1, 'scout', 8, 0.75], [0, 'guard', 3, 1.6, 0.8], [0, 'line', 5]),
          F('Prvi konjanici', [0, 'horse', 3, 1.9], [1, 'line', 10, 0.76, 0.8], [0, 'scout', 6, 0.68]),
          F(
            'Prolaz kroz \u0161umu',
            [1, 'standard', 1],
            [0, 'guard', 5, 1.25],
            [1, 'line', 11, 0.64],
            [0, 'horse', 3, 1.15],
          ),
          F(
            'S obje strane',
            [0, 'horse', 5, 1.05],
            [1, 'guard', 5, 1.15],
            [1, 'scout', 9, 0.48],
            [0, 'line', 8, 0.6],
          ),
          F(
            'Preko mosta',
            [1, 'guard', 5, 0.95],
            [0, 'standard', 1],
            [0, 'line', 12, 0.6],
            [1, 'horse', 5, 1],
            [0, 'guard', 4],
            [1, 'scout', 5],
          ),
        ],
      ),
      Ce(
        'Vrbica',
        'III',
        '27. jul 1876. \xB7 Predve\u010De',
        'Odbrani logor prije svitanja.',
        'Uo\u010Di bitke crnogorski borci i hercegova\u010Dki ustanici okupili su se kod sela Vrbice. Osmanska vojska stigla je u Bile\u0107u.',
        315,
        [
          [[0, 184], [178, 162], [267, 366], [466, 382], [421, 129], [595, 126], ...st],
          [[0, 460], [201, 481], [295, 272], [394, 205], [521, 493], [702, 482], ...st],
        ],
        [
          [113, 303],
          [271, 158],
          [365, 304],
          [378, 491],
          [535, 256],
          [592, 372],
          [692, 134],
          [801, 444],
          [911, 308],
        ],
        [696, 301],
        [
          F('U sumrak', [0, 'line', 7, 0.76], [1, 'scout', 7, 0.84, 0.85], [0, 'guard', 2]),
          F(
            'No\u0107na stra\u017Ea',
            [1, 'guard', 5, 1.2],
            [0, 'horse', 4, 1.55],
            [1, 'line', 6, 0.75],
            [0, 'scout', 5, 0.6],
          ),
          F(
            'Osmanski barjaci',
            [0, 'standard', 1],
            [1, 'standard', 1, 1, 2],
            [0, 'line', 10, 0.62],
            [1, 'line', 11, 0.58],
            [0, 'horse', 3],
          ),
          F(
            'Konjica',
            [1, 'horse', 6, 1.18],
            [0, 'guard', 6, 1.12],
            [0, 'scout', 8, 0.48],
            [1, 'horse', 3, 0.92],
          ),
          F(
            'Me\u0111u borovima',
            [0, 'line', 14, 0.53],
            [1, 'guard', 6, 1.07, 1],
            [0, 'standard', 2, 1.3],
            [1, 'horse', 5, 1.08],
            [0, 'guard', 4],
          ),
          F(
            'Pred zoru',
            [0, 'guard', 6, 0.84],
            [1, 'horse', 6, 1.4],
            [1, 'scout', 10, 0.48],
            [0, 'horse', 4, 0.87],
            [0, 'guard', 4],
          ),
          F(
            'Napad na logor',
            [1, 'guard', 5, 0.9],
            [0, 'standard', 2, 1.6],
            [0, 'guard', 7, 0.84],
            [1, 'standard', 1],
            [1, 'line', 12, 0.48],
            [0, 'horse', 6, 0.99],
            [1, 'horse', 5, 0.96],
          ),
        ],
      ),
      Ce(
        'Vu\u010Dji do',
        'IV',
        '28. jul 1876. \xB7 Jutro',
        'Izdr\u017Ei osam talasa i sa\u010Duvaj barjak.',
        'Na Vu\u010Djem dolu crnogorska vojska i hercegova\u010Dki ustanici pod vo\u0111stvom knjaza Nikole odnijeli su pobjedu. Velji rat trajao je do 1878. godine.',
        365,
        [
          [[0, 112], [170, 105], [310, 247], [363, 99], [609, 122], ...Ba],
          [[0, 306], [168, 309], [327, 432], [479, 238], [569, 308], ...Ba],
          [[0, 499], [179, 503], [284, 392], [452, 496], [621, 482], ...Ba],
        ],
        [
          [126, 209],
          [129, 406],
          [280, 96],
          [314, 305],
          [428, 188],
          [509, 383],
          [578, 223],
          [705, 502],
          [820, 410],
          [878, 142],
        ],
        [730, 282],
        [
          F(
            'Tri pravca',
            [0, 'line', 7, 1.09],
            [1, 'line', 6, 0.97, 2.1],
            [2, 'scout', 7, 0.83, 1],
            [1, 'guard', 2],
          ),
          F(
            'Prvi pritisak',
            [0, 'scout', 6, 0.8],
            [1, 'guard', 5, 1.3],
            [2, 'horse', 5, 1.28, 0.92],
            [0, 'line', 6, 0.7],
            [1, 'scout', 5, 0.68],
          ),
          F(
            'Na visoravni',
            [0, 'guard', 6, 1.23],
            [1, 'standard', 2, 1.8],
            [1, 'line', 9, 0.69],
            [2, 'line', 10, 0.83],
            [0, 'horse', 3],
          ),
          F(
            'Konjanici iz doline',
            [0, 'horse', 6, 1.27],
            [1, 'horse', 5, 1.06, 1.65],
            [2, 'horse', 6, 1.06, 3.2],
            [1, 'guard', 5],
          ),
          F(
            'Zastave u dimu',
            [2, 'standard', 2, 1.25],
            [2, 'line', 12, 0.58],
            [1, 'guard', 7, 1.05],
            [0, 'line', 10, 0.67],
            [1, 'horse', 4],
            [0, 'guard', 4],
          ),
          F(
            'Juri\u0161 garde',
            [0, 'guard', 7, 1.03],
            [1, 'guard', 6, 1.12, 0.7],
            [2, 'guard', 6, 1.08, 1],
            [0, 'scout', 8, 0.51],
            [1, 'horse', 6, 0.8],
            [2, 'line', 6, 0.59],
          ),
          F(
            'Obru\u010D',
            [0, 'standard', 2],
            [1, 'horse', 7, 1.19],
            [2, 'standard', 2, 1.3],
            [0, 'guard', 7, 0.91],
            [2, 'guard', 7, 0.91],
            [1, 'line', 10, 0.48],
            [0, 'horse', 5, 1.3],
            [2, 'horse', 5, 1.1],
          ),
          F(
            'Zapovjednik',
            [0, 'guard', 5, 1.17],
            [1, 'line', 7, 0.67],
            [2, 'guard', 5, 1.2],
            [1, 'chief', 1, 1, 1.2],
            [0, 'horse', 6, 1.1],
            [2, 'standard', 1],
            [2, 'horse', 5, 1.15],
            [1, 'guard', 7, 0.85],
            [2, 'scout', 7, 0.57],
            [0, 'line', 10, 0.49],
          ),
        ],
      ),
    ];
  function u0(d, e, a, t, i) {
    (u(d, '#0a1a2388', e, a, t, i), u(d, '#111d2345', e + t * 0.14, a, t * 1.2, i * 1.2));
  }
  function je(d, e, a, t, i = !1) {
    (d.save(),
      d.translate(e, a),
      d.scale(t, t),
      (d.lineJoin = 'round'),
      u0(d, 0, -1, 29, 7),
      C(d, 'M-29 0L-10-36L13-37L30-6L6 2Z', i ? '#ad311c' : '#c7a475', p, 2),
      D(d, i ? '#e85a22' : '#ffe1a0', [-27, -1, -10, -34, 6, 0]),
      D(d, '#563429', [-7, -34, 12, -35, 28, -6, 19, -5]),
      D(d, p, [-20, -1, -10, -23, -4, 1]),
      T(d, p, 1.4, [-35, 2, -8, -37, 14, -37, 36, -2]),
      D(d, '#fff9d1', [-26, -1, -12, -32, -20, -2, -10, -22, -19, 0]),
      i && (T(d, '#fee390', 2, [-3, -27, 17, -29]), T(d, '#fee390', 2, [3, -31, 14, -7])),
      d.restore());
  }
  var lt = new Map();
  function ot(d, e, a, t, i) {
    let r = Z(125),
      n = a ? 55 : 33;
    if (
      (d.save(),
      (d.lineJoin = 'round'),
      C(d, 'M-39-20L-18-28L81-17L48 1L7 6Z', '#261f2252'),
      d.save(),
      d.translate(-35, -8),
      d.transform(1, 0.29, 0, 1, 0, 0),
      E(d, p, -2, -n - 2, 44, n + 4),
      t)
    )
      for (let s = 0; s < n; s += 5) E(d, s % 2 ? '#bb7034' : '#9f5426', 0, -n + s, 40, 4.2);
    else Ze(d, 40, n, 5.4, r);
    (E(d, p, 11, -25, 17, 25), E(d, '#733d21', 13, -22, 10, 22), E(d, '#f5c27d', 9, -27, 21, 3));
    for (let s = 0; s < 3; s++) E(d, '#412723', 15 + s * 3, -22, 1, 22);
    if (
      (T(d, '#cc843e', 1.8, [13, -20, 23, -20, 23, -19, 13, -5, 23, -5]),
      a && (E(d, p, 13, -48, 14, 13), E(d, '#ffd57a', 14, -47, 5, 7), E(d, Pd, 10, -35, 20, 2)),
      d.restore(),
      d.save(),
      d.translate(5, 3),
      d.transform(1, -0.39, 0, 1, 0, 0),
      E(d, p, -1, -n - 1, 37, n + 3),
      t)
    )
      for (let s = 0; s < n; s += 5) E(d, '#553320', 0, -n + s, 34, 4);
    else Ze(d, 34, n, 5, r, !0);
    for (let s of a ? [0, 1] : [0])
      for (let l of [4, 21])
        (E(d, p, l, -23 - 22 * s, 9, 12),
          E(d, '#cc8752', l + 1, -22 - 22 * s, 3, 8),
          E(d, '#cca067', l - 2, -12 - 22 * s, 13, 1.8));
    (E(d, '#10191f80', 0, -n, 35, 8),
      d.restore(),
      d.translate(0, -n),
      C(d, 'M-38-8L-17-36L7 5Z', t ? '#c6793d' : '#ffe1a0', p, 2.8),
      C(d, 'M-10-12L-21-15L-21-23L-11-19Z', p),
      C(
        d,
        'M-44-7L-18-42L18-54L46-11L5 7L-18-33L-39-4Z',
        i ? '#fff2d6' : e ? '#bd3a1a' : '#384548',
        p,
        3,
      ));
    let L = i ? '#b6ced4' : e ? '#75241c' : '#12202a';
    for (let s = 0; s < 8; s++) T(d, L, 1.05, [-16 + s * 4.9, -39 - s * 1.63, 6 + s * 5, 3 - s * 2.04]);
    for (let s = 0; s < 6; s++) T(d, L, 1.3, [-11 + 4 * s, -30 + 6.6 * s, 26 + 3.9 * s, -43 + 6.4 * s]);
    (D(d, i ? '#fff9ea' : e ? '#f78332' : '#748581', [-40, -9, -18, -42, 18, -54, 20, -50, -17, -36]),
      T(d, Pd, 2, [-42, -7, -18, -40, 5, 5]),
      t ||
        (C(d, 'M7-39V-59L14-62L19-59V-43Z', '#bc7244', p, 2.2),
        E(d, Pd, 8, -59, 5, 17),
        E(d, p, 5, -63, 16, 5)),
      d.restore());
  }
  function Md(d, e, a, t, i, r, n = !1) {
    (d.save(), (d.lineCap = 'round'));
    for (let L = 0; L < r; L++) {
      let s = e + (L * t) / r,
        l = a + (L * i) / r,
        o = e + ((L + 1) * t) / r,
        $ = a + ((L + 1) * i) / r;
      n
        ? (T(d, p, 10, [s, l - 4, o, $ - 4]),
          T(d, L % 2 ? '#bf9263' : '#a28665', 7, [s, l - 5, o, $ - 5]),
          T(d, '#ffe4a6', 3, [s, l - 8, o - 1, $ - 8]))
        : (T(d, p, 4, [s, l - 7, o, $ - 7]), T(d, '#e7a65b', 1.8, [s, l - 8, o, $ - 8]));
    }
    if (!n)
      for (let L = 0; L <= r; L++) {
        let s = e + (L * t) / r,
          l = a + (L * i) / r;
        (T(d, p, 4, [s, l, s - 1, l - 11]), T(d, '#e7a65b', 1.7, [s - 1, l - 2, s - 2, l - 12]));
      }
    d.restore();
  }
  function T0(d, e, a) {
    (d.save(), (d.lineJoin = 'round'), (d.lineCap = 'round'));
    let t = Z(918);
    switch ((u(d, '#30211e68', 2, -2, 48, 12), e)) {
      case 'tower':
      case 'keep':
        (d.save(),
          d.scale(0.3, 0.3),
          at(d),
          d.restore(),
          e === 'keep' && (d.translate(-26, 4), d.scale(0.71, 0.71), ot(d, !0, !1, !1, a)));
        break;
      case 'pit':
        for (let i = 0; i < 7; i++)
          Id(
            d,
            -47 + t() * 54,
            -17 + i * 3,
            21 + t() * 34,
            (7 - i) * 8,
            ['#323c3c', '#838173', '#f8d399'],
            t,
          );
        for (let i = 0; i < 8; i++) {
          let r = -22 + (i % 4) * 15,
            n = -Math.floor(i / 4) * 9;
          (E(d, p, r, n - 9, 15, 10),
            E(d, '#d2a46b', r + 1, n - 8, 12, 7),
            E(d, Pd, r + 1, n - 8, 12, 2));
        }
        break;
      case 'camp':
      case 'den':
        (je(d, -14, -13, 1.15, e === 'camp'), je(d, 19, -1, 0.92), je(d, -30, 3, 0.66));
        break;
      case 'fair':
        for (let i = 0; i < 2; i++) {
          (d.save(),
            d.translate(i ? 18 : -19, i ? 3 : -8),
            E(d, p, -23, -35, 46, 33),
            E(d, '#824623', -20, -14, 40, 10));
          for (let r = 0; r < 7; r++) u(d, r % 2 ? '#ee9a28' : '#de3c1d', r * 5 - 15, -15, 3, 3);
          for (let r = 0; r < 6; r++) {
            let n = -20 + r * 7;
            (D(d, r % 2 ? '#bd2618' : Pd, [n - 2, -24, n + 5, -22, n + 11, -41, n + 4, -42]),
              u(d, r % 2 ? '#922213' : '#eed797', n + 1.5, -23, 3.8, 3));
          }
          (T(d, p, 2.3, [-22, -24, -16, -42, 26, -41, 19, -23]), d.restore());
        }
        break;
      case 'well':
        (u(d, p, 0, -4, 26, 11),
          E(d, '#b58555', -24, -19, 48, 14),
          u(d, Pd, 0, -19, 26, 10),
          u(d, p, 0, -19, 19, 6),
          T(d, p, 4, [-20, -21, -20, -50, 20, -50, 20, -18]),
          C(d, 'M-29-45L-19-64L21-64L31-45Z', '#ac311c', p, 3));
        break;
      default: {
        let i = e === 'pen',
          r = e === 'saw';
        if (
          (d.save(),
          (i || r) && (d.translate(-16, -13), d.scale(0.78, 0.78)),
          ot(d, e !== 'hut' && e !== 'saw', e === 'barn' || e === 'mill', r || i || e === 'barn', a),
          d.restore(),
          i && (Md(d, -49, -8, 47, 17, 4), Md(d, 0, 9, 44, -14, 4)),
          r)
        )
          for (let n = 0; n < 6; n++) {
            let L = 2 + 11 * (n % 3) + Math.floor(n / 3) * 5,
              s = -3 - Math.floor(n / 3) * 9;
            (T(d, p, 11, [L, s, L + 25, s - 9]),
              T(d, '#8a3f1d', 8, [L, s, L + 25, s - 9]),
              u(d, p, L, s, 6, 6),
              u(d, Pd, L, s, 4.8, 4.8),
              u(d, '#ae5225', L, s, 2, 2));
          }
        if (e === 'mill') {
          (d.translate(28, -20),
            d.scale(0.75, 1),
            u(d, p, 0, 0, 25, 25),
            u(d, '#bc672c', 0, 0, 23, 23),
            u(d, p, 0, 0, 19, 19));
          for (let n = 0; n < 12; n++) (d.rotate(W / 12), T(d, '#e49547', 3, [0, 0, 24, 0]));
          u(d, p, 0, 0, 6, 6);
        }
      }
    }
    d.restore();
  }
  function Xd(d, e, a, t, i, r = !1) {
    let n = e + Number(r),
      L = lt.get(n);
    if (!L) {
      let s = cd(172, 151, 2);
      (s.translate(79, 132), T0(s, e, r), (L = s.canvas), lt.set(n, L));
    }
    d.drawImage(L, a - 79 * i, t - 132 * i, 172 * i, 151 * i);
  }
  function pa(d, e, a, t, i, r = 1) {
    d.save();
    let n = d.globalAlpha;
    for (let L = 0; L < 8; L++) {
      let s = w(L / 8 + i * 0.34, 1),
        l = Math.sin(L * 7 + s * 5);
      ((d.globalAlpha = n * 0.45 * (1 - s) ** 1.6),
        u(
          d,
          '#fff5e5',
          e + (s * s * r * 34 + s * l * 9) * t,
          a - s * 59 * t,
          (3 + 9 * s) * t,
          (5 + 6 * s) * t,
        ));
    }
    d.restore();
  }
  function $t(d, e, a, t, i) {
    (pd(d, e, a, t * (1 + 0.09 * Math.sin(13 * i)), '#ff9a2fc9'),
      u(d, '#fff4a4', e, a, t * 0.09, t * 0.12));
  }
  function ht(d, e, a, t, i, r) {
    let n = t - r.left - r.right,
      L = r.top,
      s = i - r.bottom,
      l = s - L,
      o = t / i < 1.05,
      $ = X(Math.min(n / (o ? 408 : 1090), l / (o ? 565 : 445)), 0.44, 1.65),
      h = L + l * (o ? 0.125 : 0.12),
      H = o ? s - l * 0.11 : r.left + n * 0.098,
      c = o ? l * 0.716 : n * 0.804,
      f = o ? r.left + n * 0.5 : L + l * 0.563,
      P = o ? n : l * 0.89,
      J = me(d, t, i, 1.65),
      m = cd(t, i, J.getTransform().a),
      R = {
        c: J,
        ground: m.canvas,
        w: t,
        h: i,
        top: L,
        end: s,
        sky: h,
        z: $,
        small: o,
        left: r.left,
        width: n,
        centre: f,
        span: c,
        start: H,
        breadth: P,
        v: e,
        seed: a,
      };
    return (I0(m, R), R);
  }
  function Le(d, e, a) {
    let t = d.start + ((d.span * e) / 100) * (d.small ? -1 : 1);
    return d.small ? { x: d.centre + a, y: t } : { x: t, y: d.centre + a };
  }
  function z(d, e, a) {
    let t = X(a / 100),
      i = e ? 1 : -1,
      r = q(Math.min(t, 1 - t) / 0.24),
      n = 0.032 * Math.sin(t * W * 2) * (e ? -1 : 1) + 0.021 * Math.sin(t * W * 3 + d.seed),
      L = (d.small ? 0.145 : 0.105) + r * (d.small ? 0.126 : 0.146);
    return Le(d, a, i * d.breadth * (L + r * n));
  }
  function gd(d, e, a, t) {
    let i = z(d, e, a),
      r = t * (e === 0 ? -1 : 1);
    return { x: i.x + (d.small ? r : 0), y: i.y + (d.small ? 0 : r) };
  }
  function ke(d, e, a = 0, t = 100) {
    let i = [];
    for (let r = 0; r <= 72; r++) {
      let n = z(d, e, Q(a, t, r / 72));
      i.push(n.x, n.y);
    }
    return i;
  }
  function Ye(d, e) {
    return Le(d, e === 1 ? -1 : 101, 0);
  }
  function ct(d, e, a = !1) {
    return Le(d, a ? 97 : 3, (e ? 1 : -1) * d.breadth * (d.small ? 0.343 : 0.323));
  }
  function se(d, e, a) {
    return (d.small ? e : a) < d.centre ? 0 : 1;
  }
  var re = (d) => d.v.goal !== 'towers' && d.v.goal !== 'siege';
  function ne(d, e) {
    let a = z(d, 0, 50),
      t = z(d, 1, 50),
      i = d.small ? 'x' : 'y',
      r = (e - a[i]) / (t[i] - a[i]);
    return Le(d, 50 + Math.sin(r * W) * 2.2 + Math.sin(r * W * 2) * 1.16, e - d.centre);
  }
  function m0(d, e) {
    let { w: a, h: t, z: i, sky: r } = e,
      n = [],
      L = e.small ? a : t;
    (d.save(), d.beginPath(), d.rect(0, r, a, t - r), d.clip());
    for (let l = 0; l <= 125; l++) {
      let { x: o, y: $ } = ne(e, (L * l) / 125);
      n.push(o, $);
    }
    for (let [l, o] of [
      [69, '#46463580'],
      [63, '#d2b66b'],
      [56, '#3f4835'],
      [52, '#214757'],
      [47, '#327580'],
      [37, '#489498'],
      [24, '#68b0a3'],
    ])
      T(d, o, l * i, n);
    let s = Z(93);
    for (let l = 0; l < 290; l++) {
      let o = L * s(),
        { x: $, y: h } = ne(e, o),
        H = i * (s() - 0.5) * 46,
        c = e.small ? 0 : H,
        f = e.small ? H : 0;
      if (
        (u(
          d,
          s() > 0.35 ? '#e6ffd072' : '#153f4642',
          $ + c,
          h + f,
          i * (1 + 3 * s()),
          i * (0.3 + 1.2 * s()),
        ),
        l % 8 === 0)
      ) {
        let P = s() > 0.5 ? 1 : -1;
        (u(d, '#343d3459', $ + (e.small ? 0 : 25 * i * P), h + (e.small ? 25 * i * P : 0), 6 * i, 3 * i),
          u(
            d,
            '#d6b371',
            $ + (e.small ? 0 : 25 * i * P),
            h + (e.small ? 25 * i * P : 0) - 1.6 * i,
            4.9 * i,
            2.5 * i,
          ));
      }
    }
    d.restore();
  }
  function D0(d, e, a) {
    let { x: t, y: i } = z(e, a, 50),
      r = z(e, a, 43),
      n = z(e, a, 57);
    (d.save(),
      d.translate(t, i),
      d.rotate(Math.atan2(n.y - r.y, n.x - r.x)),
      d.scale(e.z, e.z),
      (d.lineCap = 'butt'),
      T(d, '#1c283a70', 54, [-45, 4, 48, 4]),
      T(d, p, 54, [-47, 0, 47, 0]));
    for (let L = -44; L <= 44; L += 8)
      (T(d, p, 9, [L, -25, L, 25]),
        T(d, L % 3 === 0 ? '#c57c39' : '#e5a452', 7, [L, -25, L, 25]),
        T(d, '#ffdf8a', 1.5, [L + 2, -25, L + 2, 25]));
    d.lineCap = 'round';
    for (let L of [-1, 1]) {
      (T(d, p, 5, [-48, L * 22, 48, L * 22]), T(d, '#fed078', 2, [-48, L * 22, 48, L * 22]));
      for (let s of [-44, 0, 44])
        (u(d, p, s, L * 22, 4.5, 4.5),
          u(d, '#bd6b32', s - 0.6, L * 22 - 0.6, 3.2, 3.2),
          u(d, '#ffda88', s - 0.9, L * 22 - 1.1, 2.7, 1.9));
    }
    d.restore();
  }
  function I0(d, e) {
    let { w: a, h: t, z: i, sky: r, v: n, small: L } = e,
      s = Pa[n.tone],
      l = Z(164 + 73 * e.seed),
      o = n.tone === 4;
    ((d.lineCap = 'round'),
      (d.lineJoin = 'round'),
      tt(d, a, r, s, 579 + 47 * e.seed, n.tone !== 1),
      it(d, a, r, t, s, l, i));
    let $ = [];
    for (let f of N) for (let P = 0; P <= 100; P += 2) $.push(z(e, f, P));
    let h = (f, P, J) => {
      if (P < r - 26 * i || $.some((m) => (f - m.x) ** 2 + (P - m.y) ** 2 < (J + 31 * i) ** 2))
        return !1;
      if (re(e)) {
        let m = ne(e, L ? f : P);
        if (Math.hypot(f - m.x, P - m.y) < J + 30 * i) return !1;
      }
      for (let m of [1, -1]) {
        let R = Ye(e, m);
        if (Math.hypot(f - R.x, P - R.y) < J + 73 * i) return !1;
      }
      return !0;
    };
    for (let f = 0; f < 52; f++) {
      let P = l() * a,
        J = r + l() * (t - r);
      if (h(P, J, 37 * i)) {
        (d.save(),
          d.translate(P, J),
          d.rotate(l() * 0.8 - 0.42),
          d.scale(i, i),
          D(d, o ? '#ffffff34' : '#86653542', [-46, 0, 10, -24, 65, -8, 4, 17]));
        for (let m = 0; m < 8; m++)
          (T(d, o ? '#37504940' : '#71522d67', 3, [-41 + m * 6, 1 - m * 2.9, 5 + m * 7, 13 - m * 2.88]),
            T(d, '#fce98e80', 1.8, [-40 + m * 6, 1 - m * 2.9, 6 + m * 7, 13 - m * 2.88]));
        (f % 3 === 0 && Md(d, -39, 12, 73, 10, 6, !0), d.restore());
      }
    }
    if (re(e)) m0(d, e);
    else {
      let f = L ? a : t;
      for (let P = 0; P < f; P += i * 14) {
        let J = Le(e, 49 + Math.sin(P / i / 69) * 2, P - e.centre);
        h(J.x, J.y, 8 * i) && Ha(d, J.x, J.y, 18 * i, s, l);
      }
    }
    for (let f of N) {
      let P = ke(e, f);
      for (let [J, m] of [
        ['#45352045', 63],
        ['#dbb36877', 59],
        ['#c39252', 52],
        [o ? '#d4b681' : '#d6a95f', 49],
        [o ? '#edd096' : '#e7bd79', 41],
      ])
        T(d, J, m * i, P);
      for (let J = 0; J < 385; J++) {
        let m = l() * 100,
          R = (l() - 0.5) * 52 * i,
          { x: U, y: j } = gd(e, f, m, R);
        u(
          d,
          l() > 0.43 ? '#fff2b28a' : '#8a542554',
          U,
          j,
          (0.65 + l() * 2.8) * i,
          (0.32 + l() * 0.86) * i,
        );
      }
      re(e) && D0(d, e, f);
    }
    let H = [];
    for (let f = 0; f < 470; f++) {
      let P = a * l(),
        J = r + (t - r) * l(),
        m = (0.5 + l() * 0.64) * i,
        R = f < 8 ? 2 : l() < (n.tone === 1 ? 0.78 : 0.49) ? 1 : 0,
        U = m * (R === 2 ? 52 : R ? 25 : 20);
      !h(P, J - m * (R ? 25 : 7), U) ||
        H.some((j) => (j.x - P) ** 2 + (j.y - J) ** 2 < (U * 0.85 + j.size * 14) ** 2) ||
        H.push({ x: P, y: J, size: m, kind: R });
    }
    for (let { x: f, y: P, size: J, kind: m } of H.sort((R, U) => R.y - U.y))
      m === 2
        ? Xd(d, n.tone === 3 ? 'barn' : 'home', f, P, J * 0.84, o)
        : m
          ? rt(d, f, P, (48 + 40 * l()) * J, s, l, o || l() > 0.48)
          : Ha(d, f, P, (20 + 34 * l()) * J, s, l);
    let c = d.createLinearGradient(0, 0, 0, t);
    (c.addColorStop(0, '#101c26a8'),
      c.addColorStop(0.128, '#101c2600'),
      c.addColorStop(0.73, '#13141800'),
      c.addColorStop(1, '#08131cbe'),
      (d.fillStyle = c),
      d.fillRect(0, 0, a, t));
  }
  function ft(d, e, a, t) {
    let i = e / 8;
    u(d, '#341f205c', 10, 0, 79, 14);
    for (let r = 0; r < 4; r++) {
      let n = 31 + (r % 2) * 7 + Math.floor(r / 2) * 26,
        L = i + (r * Math.PI) / 2,
        s = (t ? 8 : 2) * Math.sin(L),
        l = t ? Math.max(0, Math.cos(L)) * 6 : 0;
      (T(d, p, 6, [n, -34, n + s * 0.68 + 3, -17, n + s, -2 - l, n + s + 3, -1 - l]),
        T(d, r % 2 ? '#cf9757' : '#714533', 3.1, [n, -34, n + s * 0.68 + 3, -17, n + s, -5 - l]));
    }
    (d.save(),
      d.translate(0, t ? 1.6 * Math.cos(i * 2) : Math.sin(2 * a)),
      C(d, 'M26-31Q10-25 15-9L9-16L15-36L25-49Z', '#302327', p, 2),
      C(d, 'M25-24Q15-37 27-49L58-47L72-64L85-61L94-46L88-41L76-45L68-27L56-23L31-26Z', '#956142', p, 3),
      C(d, 'M61-49L70-65L67-78L77-66L83-76L82-60L76-60Z', '#342321', p, 2),
      u(d, p, 80, -56, 2.1, 2.4),
      T(d, p, 2, [89, -50, 84, -43, 56, -33, 34, -46, 19, -36]),
      T(d, '#f4c86a', 3, [45, -46, 44, -30, 60, -28, 67, -48]),
      T(d, p, 6, [-40, -20, 52, -27]),
      T(d, '#a87333', 3, [-40, -20, 52, -27]));
    for (let r = 0; r < 3; r++) {
      let n = -55 + r * 20;
      (u(d, p, n, -35, 15, 17),
        u(d, r === 1 ? '#b9572a' : '#e5b16b', n, -35, 13, 15),
        T(d, '#593a1e', 2, [n - 8, -46, n + 6, -26]));
    }
    (E(d, p, -73, -35, 76, 22),
      E(d, '#a76532', -70, -32, 70, 15),
      T(d, '#dda253', 2, [-69, -27, -3, -27]),
      d.restore());
    for (let r of [-59, -12]) {
      (d.save(),
        d.translate(r, -12),
        d.rotate(e / 12),
        u(d, p, 0, 0, 14, 14),
        u(d, '#b47339', 0, 0, 11, 11),
        u(d, '#473226', 0, 0, 9, 9));
      for (let n = 0; n < 4; n++) (d.rotate(Math.PI * 0.25), T(d, '#eebe78', 1.8, [-9, 0, 9, 0]));
      (u(d, p, 0, 0, 3, 3), d.restore());
    }
  }
  function Ve(d, e) {
    let a = e.map(([t, i, r]) => ({
      x: t * d.speed,
      kind: i,
      seal: Array.isArray(r) ? void 0 : r,
      sequence: Array.isArray(r) ? r : void 0,
    }));
    return { ...d, length: d.speed * d.duration, marks: a };
  }
  var b0 = [
    Ve(
      {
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
    Ve(
      {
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
    Ve(
      {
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
    Ve(
      {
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
  var J2 = 1 / 120;
  var Fe = 0.405,
    Pt = 0.52;
  var A0 = 34,
    p2 = A0 + 10;
  var le = 185;
  var Ht = 32,
    Bt = 72,
    u2 = Bt * 9.81,
    T2 = Bt * 4.3;
  var ud = (d, e) => ({ x: d, y: e });
  function Hd(d, e, a) {
    return ud(Q(d.x, e.x, a), Q(d.y, e.y, a));
  }
  function v(d, e, a) {
    return ud(d.x + e, d.y + a);
  }
  function Jt(d, e, a, t, i) {
    let r = e.x - d.x,
      n = e.y - d.y,
      L = Math.hypot(r, n),
      s = X(L, Math.abs(a - t) + 0.001, a + t - 0.001),
      l = L ? r / L : 0,
      o = L ? n / L : 1,
      $ = (a * a - t * t + s * s) / (2 * s),
      h = i * Math.sqrt(Math.max(0, a * a - $ * $));
    return { bend: v(d, l * $ + o * h, o * $ - l * h), end: v(d, l * s, o * s) };
  }
  var oe = [
    [0.35, -32.75, -6, 0.18],
    [0.48, -42, -29, 1.02],
    [0.61, -29, -43, 1.27],
    [0.74, -2, -32, 0.83],
    [0.85, 22, -25, 0.28],
    [0.95, 36, -13, -0.18],
    [1, 32, -6, -0.06],
  ];
  function Q0(d) {
    if (d <= 0.35) return { x: 32 - d * le, y: -6, roll: Q(-0.06, 0.18, q((d - 0.21) / 0.14)) };
    let e = 1;
    for (; d > oe[e][0];) e++;
    let a = oe[e - 1],
      t = oe[e],
      i = (d - a[0]) / (t[0] - a[0]),
      r = oe[e - 2] ?? [0.29, a[1] + 0.06 * le, -6, 0],
      n = oe[e + 1] ?? [1.06, 32 - 0.06 * le, -6, 0],
      L = (s) => {
        let l = ((t[s] - r[s]) / (t[0] - r[0])) * (t[0] - a[0]),
          o = ((n[s] - a[s]) / (n[0] - a[0])) * (t[0] - a[0]);
        return Q(a[s], t[s], q(i)) + i * (1 - i) * ((1 - i) * l - i * o);
      };
    return { x: L(1), y: L(2), roll: L(3) };
  }
  function ua(d) {
    let e = w(d.distance / le, 1),
      a = q((d.speed - 15) / 200),
      t = q(d.lift / 34),
      i = 1 - d.dodge / Pt,
      r = q(i / 0.18) * q((1 - i) / 0.32),
      n = 1 - d.attack / Fe,
      L = q(n / 0.16) * q((1 - n) / 0.32),
      s = q((n - 0.14) / 0.49),
      l = Math.sin(s * Math.PI) * L,
      o = d.duelMove === 'jump' ? L : 0,
      $ = q(d.victory ?? 0),
      h = Math.sin((e + 0.08) * W),
      H = Math.cos((e - 0.16) * W * 2),
      c = a * (1 - t) * (1 - r),
      f =
        Q(0.035 + a * 0.145 + 0.027 * h * c, 0.97, r) +
        L * (s * 0.23 - 0.085) -
        d.hurt * 0.38 +
        t * 0.105 -
        d.slope * 0.18 -
        0.065 * $ +
        o * 0.27,
      P = ud(
        3 * l - 6 * d.hurt,
        -56 + 3.3 * H * c + d.landing * 7 + r * 24 + t * 4 + d.guard * 3 + l * 2 + o * 13,
      ),
      J = v(P, Math.sin(f) * 36, -Math.cos(f) * 36 + Math.sin(d.time * 4) * 0.56),
      m = v(J, 4 + 5 * r - d.hurt * 3, -17 + 9 * r),
      R = (h * c + (s - 0.45) * L * 2) * 4.2;
    function U(S) {
      let A = v(P, (S ? 1 : -1) * 2 - R * 0.36, 0),
        k = Q0(w(e + (S ? 0 : 0.5), 1)),
        y = ud(S ? -18 - d.guard * 7 - 5 * $ : 19 + d.guard * 5 + 4 * $, -6),
        ld = Hd(y, k, a);
      ld.y -= d.slope * ld.x;
      let V = Q(-d.slope * 0.8, k.roll - d.slope, a),
        hd = q((110 - d.vy) / 395),
        we = S ? ud(Q(18, 32, hd), Q(-38, -12, hd)) : ud(Q(-37, -19, hd), Q(-32, -24, hd));
      V = Q(V, S ? 0.15 : 1.08, t);
      let vd = Hd(ld, we, t);
      return (
        (vd = Hd(vd, S ? ud(-49, -8) : ud(31, -7), r)),
        (V = Q(V, S ? 0.43 : -0.11, r)),
        { root: A, ...Jt(A, vd, 32.6, 31.8, 1), roll: V }
      );
    }
    function j(S) {
      let G = S ? 1 : -1,
        A = v(J, G * (R - 3), 4 + G * 1.1),
        k = Math.cos(W * (e - 0.008)) * G,
        y = v(A, S ? 18 - 24 * k : 9 - 30 * k, 17 + 13 * k),
        ld = S ? v(A, 29, 19) : v(A, 34, -1),
        V = Hd(ld, y, a);
      ((V = Hd(V, S ? v(A, -25, 19) : v(A, 34, -14), t)),
        (V = Hd(V, S ? v(A, -37, 16) : v(A, 24, 26), r)));
      let hd = d.side > 0,
        we = hd ? v(A, 15, -36) : v(A, 17, 32),
        vd = hd ? v(A, 32, 24) : v(A, 31, -23),
        md = Hd(we, vd, s);
      ((md.x += Math.sin(Math.PI * s) * 26),
        d.duelMove === 'jump'
          ? ((md.x = A.x + 18 + s * 19), (md.y = A.y + 28 - 12 * s))
          : d.duelMove === 'dash'
            ? ((md.x = A.x + 8 + s * 31), (md.y = A.y - 35 + 29 * s))
            : d.duelMove === 'attack' && ((md.x = A.x + 32), (md.y = A.y - 6)),
        (V = Hd(V, S ? md : v(A, -28, 15), L)),
        (V = Hd(V, S ? v(A, 21, 13) : v(A, -21, 27), d.hurt)),
        (V = Hd(V, S ? v(A, -18, -42) : ud(Ht, -110), $)));
      let dd = Q(-1.13, -0.72 + 0.57 * k, a);
      return (
        (dd = Q(dd, 0.56, t)),
        (dd = Q(dd, 2.95, r)),
        (dd = Q(dd, hd ? Q(-2.35, 0.69, s) : Q(1.21, -1.09, s), L)),
        d.duelMove === 'jump' && (dd = Q(dd, Q(0.97, 0.28, s), L)),
        d.duelMove === 'dash' && (dd = Q(dd, Q(-1.9, 0.08, s), L)),
        d.duelMove === 'attack' && (dd = Q(dd, -1.38, L)),
        (dd = Q(dd, -2.2, $)),
        { root: A, ...Jt(A, V, 23.5, 23.8, -1), blade: dd }
      );
    }
    return {
      hips: P,
      chest: J,
      head: m,
      lean: f,
      dip: r,
      legFar: U(!1),
      legNear: U(!0),
      armFar: j(!1),
      armNear: j(!0),
      punch: l,
      cut: s,
      attack: L,
      running: c,
      phase: e,
      victory: $,
    };
  }
  var M = '#101c25',
    O = '#ffcd67',
    ma = '#fff2c2',
    Tt = '#e43019',
    Ta = new Map(),
    R0 = (d) => (Ta.has(d) || Ta.set(d, new Path2D(d)), Ta.get(d));
  function b(d, e, a, t, i = 1.65) {
    let r = R0(e);
    ((d.fillStyle = a), d.fill(r), t && ((d.strokeStyle = t), (d.lineWidth = i), d.stroke(r)));
  }
  function ge(d, e, a, t) {
    (d.translate(e.x, e.y),
      d.rotate(Math.atan2(e.x - a.x, a.y - e.y)),
      d.scale(1, Math.hypot(e.x - a.x, e.y - a.y) / t));
  }
  function U0(d, e, a, t, i) {
    (d.save(),
      d.translate(e.x, e.y),
      d.rotate(a),
      b(
        d,
        'M-5-6L4-5L6-2L13 1Q16 1 15 4L13 6L-5 6L-6 3Z',
        t ? (i ? '#b75d2e' : '#78422f') : '#392d2b',
        M,
      ),
      b(d, 'M-5 2L2 4L15 2L13 6L-5 6Z', M),
      t
        ? b(d, 'M-3-3L0-3L4 3H1ZM2-4L5-3L8 2L6 2ZM11 0L14 0L12 2L9 2Z', i ? '#ffd086' : '#b87f47')
        : b(d, 'M-2-3L5-2L9 1L1 1Z', '#866048'),
      d.restore());
  }
  function pt(d, e, a, t) {
    (d.save(),
      ge(d, e.bend, e.end, 32),
      a
        ? (b(d, 'M-6-3L6-2L7 8L4 31L-4 31L-7 13Z', t ? ma : '#bb956c', M),
          b(d, 'M-6 2L5 3L4 7L-2 8L-1 15L-3 17L1 16L-2 24L3 22L-4 28L-6 14Z', t ? '#b67a4d' : '#644533'),
          b(d, 'M-6 7L6 6L6 9L-6 10ZM-5 25L5 24L5 27L-5 28Z', '#81281c'),
          b(d, 'M3 10L6 8L3 22L1 25Z', '#ffcf82'))
        : (b(d, 'M-6-4L7-3L6 9L4 30L-5 30L-7 11Z', t ? '#31435b' : '#212f45', M),
          b(d, 'M-7 10L6 10L5 31L-6 32Z', '#312729', M),
          b(d, 'M-6 11L6 10L6 13L-6 14ZM2 15L4 14L3 26L0 29Z', '#76503a')),
      d.restore(),
      U0(d, e.end, e.roll, a, t),
      d.save(),
      ge(d, e.root, e.bend, 33),
      a
        ? (b(
            d,
            'M-11-4Q-2-12 10-5L13 8L12 20L8 30Q10 38 0 38L-9 35L-8 31L-13 22L-14 8Z',
            t ? '#344a62' : '#1d3043',
            M,
            2,
          ),
          b(d, 'M-12 0L1 1L-4 9L9 5L-3 16L-1 25L5 28L-4 31L4 37L-8 34L-7 30L-12 21Z', '#162536'),
          b(d, 'M0 0L9-3L11 9L7 14L10 13L5 26L4 30L0 18L5 12L0 14L6 6L-2 8Z', t ? '#557188' : '#364b5e'),
          b(d, 'M7-1L10 1L11 8L8 17L9 7L7 9L10 4Z', t ? '#b7b39b' : '#6b7b80'))
        : (b(
            d,
            'M-10-4Q-1-10 9-6L10 12L8 23L8 32L5 37L-6 37L-8 31L-10 16Z',
            t ? '#2b4967' : '#1a3048',
            M,
          ),
          b(d, 'M-9 0L4 4L-4 9L7 7L-4 19L2 27L-2 30L6 35L-6 36L-8 25Z', '#162438'),
          b(d, 'M7 4L8 3L6 28L4 32L4 20Z', t ? '#ce4e30' : '#70332e')),
      d.restore());
  }
  function E0(d, e, a, t) {
    (d.save(),
      d.translate(e.head.x, e.head.y),
      d.rotate(
        0.13 * e.lean - 0.18 * t.hurt + e.running * 0.04 * Math.sin(e.phase * 12.56) - e.victory * 0.16,
      ),
      b(d, 'M-7-3L1-6L6 13L-7 17L-9 9Z', '#b76538', M),
      b(d, 'M-8-8L1-13L8-9L9-5L8-2L12 2L9 3L9 8L7 11L0 10L-5 6L-8 3Z', '#efa358', M),
      b(d, 'M-1-8L5-8L7-4L4-4L8 1L6 3L3 1L-2 4L0 8L6 10L-1 10L-5 6L-6-5Z', '#b95b32'),
      b(d, 'M7-7L8-3L6-2L10 1L7 1L4-1L0 2L2-4ZM8 6L8 9L4 9Z', '#ffda81'),
      b(d, 'M-9-8L7-10L8-7L0-7L-2-4L-3 3L-6-1L-7 6L-12 8L-10 4L-14 4L-10-1L-12-4Z', M),
      b(d, 'M-5-1L-3-2L-3 2L-5 2Z', '#efa051'),
      b(d, 'M9-4L8-2L4-3L1-5L4-5ZM9 2Q5 1 1 4L-2 4L1 6L6 4L11 6L13 4L10 4Z', M),
      u(d, M, 6.6, -1.8, 1.2, 1.2),
      a === 'hero'
        ? (b(d, 'M-12 0L-8 4L-10 8L-17 11L-13 6L-20 6L-14 4L-19 1L-12 2Z', M),
          b(d, 'M-13 3L-8 3L-11 5L-16 5Z', '#534035'),
          b(d, 'M-12-6L-11-14Q-3-18 8-14L10-8Q1-10-12-6Z', Tt, M, 1.7),
          b(d, 'M-12-6L-12-11L8-13L10-7L4-7Z', M),
          b(d, 'M-10-13L-2-15L7-14L-4-13Z', O),
          b(d, 'M1-12L4-12L4-10L2-9Z', O))
        : (b(d, 'M-12-7L-8-19L6-18L9-6Z', a === 'officer' ? '#a21618' : '#cb261e', M),
          b(d, 'M-9-15L-7-18L6-17L7-15L-4-15L-5-8L-11-7Z', '#ff5d31'),
          b(d, 'M-11-7L-8-17L-2-18L-5-11L-4-7Z', '#872126'),
          a === 'officer' && b(d, 'M-11-10L8-9L8-7L-12-7Z', O),
          (d.lineWidth = 2.5),
          D(d, M, [-1, -19, -11, -18, -16, -9 + Math.sin(t.time * 10) * 2], !1),
          b(d, 'M-2 5L1 9L8 10L6 14L0 12L-3 9Z', M)),
      d.restore());
  }
  function M0(d, e, a) {
    if ((d.save(), d.translate(e.hips.x, e.hips.y), d.rotate(e.lean), a === 'hero')) {
      (b(d, 'M-14-3L-15-24Q-17-39-7-43L6-44L14-34L15-26L11-17L13-4L8 5L-13 4Z', Tt, M, 2.2),
        b(d, 'M-13-2L-14-30L-8-41L-4-34L-1-16L11-20L2-11L12-8L10 1Z', '#8b1e1a'),
        b(d, 'M-6-42L6-45L12-39L11-26L8-31L4-30Z', ma, M, 1),
        b(d, 'M-5-42L6-31L8-14L6-11L4-29Z', O),
        b(d, 'M12-35L16-28L13-17L11-16Z', '#ff9a46'),
        b(d, 'M-15-36L-11-39L-8-30L-8-13L-11-14Z', O),
        (d.lineWidth = 1.5));
      for (let t = 0; t < 4; t++) {
        let i = -31 + t * 4.4;
        (D(d, O, [-2, i + 2, 5, i, 11, i - 0.6], !1), u(d, O, -2, i + 1, 1.5, 1.4));
      }
      (b(d, 'M-15-11Q-2-9 13-13L15-4L-16-1Z', '#b46531', M),
        b(d, 'M-13-8L13-11L14-9L-14-6Z', '#ffc565'),
        b(d, 'M3-10L10-11L11-5L4-4Z', O, M, 1),
        b(d, 'M-14-2L14-5L12 1L-12 4Z', '#bc231a', M, 1));
    } else {
      let t = a === 'officer';
      (b(d, 'M-15-37L-6-44L10-42L16-29L12-6L17 10L-20 8L-14-12Z', t ? '#18354f' : '#2e5072', M, 2.2),
        b(d, 'M-14-36L-8-38L-3-24L-4-19L9-17L-5-9L0 6L-18 7L-12-14Z', '#172b42'),
        b(d, 'M-8-44H9L11-39L-6-37Z', '#c83122', M, 1),
        b(d, 'M9-39L12-37L8 5L6 4Z', t ? O : '#bf4531'),
        b(d, 'M-10-42L-4-43L14-17L12-10Z', t ? '#c83a1e' : '#ffe1a8', M, 1.2),
        b(d, 'M-15-12L14-14L14-8L-15-6Z', t ? '#d04320' : '#714632', M),
        b(d, 'M4-13L11-14L11-8L5-8Z', O, M, 0.8));
      for (let i = 0; i < 4; i++) u(d, O, 7, -34 + i * 5.3, 1.15, 1.15);
      t &&
        (b(d, 'M-17-37L-13-42L1-40L3-34L-12-32L-15-27Z', O, M, 1.1),
        b(d, 'M-20 6L14 8L16 10L-19 9Z', O));
    }
    d.restore();
  }
  function ut(d, e, a, t) {
    let i = a === 'hero',
      r = i ? (t ? ma : '#d6975b') : t ? '#375b77' : '#253e55',
      n = i ? (t ? '#bd7744' : '#884832') : '#192e46';
    (d.save(),
      ge(d, e.root, e.bend, 24),
      b(d, 'M-8-2Q-4-11 5-6L9-1L8 10L9 14L6 18L7 23Q3 31-6 26L-8 19L-7 16L-10 9Z', r, M, 1.9),
      b(d, 'M-8-1L-4-5L-4 5L-2 10L5 4L0 13L4 11L-4 19L5 16L1 24L-6 25L-7 20L-4 16L-8 10Z', n),
      i
        ? (b(d, 'M-7-2L-2-6L5-5L1 0L-2 1L0 6L-4 7Z', '#fff8d2'),
          b(d, 'M-7 18L6 14L8 20L-6 24Z', r, M, 1.1))
        : (b(d, 'M-7-4L4-7L7-4L-5 0L-8 3Z', a === 'officer' ? O : '#d0a263', M, 1),
          a === 'officer' && b(d, 'M-7 3L7-1L8 5L-7 8Z', '#ecb751')),
      d.restore(),
      d.save(),
      ge(d, e.bend, e.end, 24),
      b(d, 'M-6-1L-1-5L6-3L6 5L4 21L-4 22L-7 7Z', i ? '#d9813d' : r, M),
      b(d, 'M-6 1L-1 1L1 9L5 8L1 11L0 21L-4 20Z', i ? '#9d4628' : n),
      i
        ? b(d, 'M3-2L6 1L3 18L2 7Z', '#ffce78')
        : (b(d, 'M-6 13L5 11L5 19L-5 20Z', '#c83c26', M, 1),
          a === 'officer' && b(d, 'M-6 11L6 10L5 13L-6 15Z', O)),
      d.restore(),
      d.save(),
      d.translate(e.end.x, e.end.y),
      t && a !== 'sentinel'
        ? (d.rotate(e.blade),
          b(d, 'M-10-2L0-2L3-6L9-6L8-2Q34 3 55-4Q42 6 8 5L9 8L4 8L2 2L-10 2Z', M, M),
          b(d, 'M9-1Q35 3 53-3Q39 5 9 4Z', '#fff4cf'),
          b(d, 'M9-1L32 1L11 2Z', '#9ba8a2'),
          b(d, 'M4-6H7V7H4ZM-10-2H-6V2H-10Z', O))
        : t &&
          (b(d, 'M-26 1L-19-4L52-5L53-1L-9 2L-23 9Z', '#835032', M, 2),
          b(d, 'M0-5L57-6V-3L3-2Z', '#525864', M, 1)),
      b(d, 'M-5-3L0-6L5-3L6 2L1 6L-4 4Z', '#d67c3c', M, 1.55),
      b(d, 'M-4-3L0-5L4-2L0-2L-1 2Z', '#ffc46f'),
      d.restore());
  }
  function X0(d, e, a) {
    let t = e.hips.x - 10,
      i = e.hips.y - 4,
      r = a.time * 16,
      n = 24 + 33 * X(a.speed / 345),
      L = 12 - 12 * e.running + 7 * Math.sin(r) + a.vy * 0.034,
      s = i + L - 2;
    (d.beginPath(),
      d.moveTo(t + 7, i - 5),
      d.bezierCurveTo(t - 18, i + 12 * Math.cos(r - 0.8), t - n * 0.61, s - 18, t - n, s),
      d.lineTo(t - n + 12, s + 1),
      d.lineTo(t - n + 6, s + 8),
      d.bezierCurveTo(t - n * 0.7, s - 7, t - 15, i + 7 + 10 * Math.cos(r - 0.8), t + 6, i + 3),
      (d.fillStyle = '#d52615'),
      d.fill(),
      (d.lineWidth = 1.7),
      (d.strokeStyle = '#4e1c19'),
      d.stroke(),
      D(d, '#ff8c33', [
        t,
        i - 3,
        t - 19,
        i + 7 * Math.cos(r - 0.8),
        t - n + 14,
        s - 3,
        t - n * 0.58,
        s - 2,
      ]));
  }
  function S0(d, e, a, t) {
    let i = Fe - a.attack;
    if (i < 0.075 || i > 0.319) return;
    let r = [],
      n = [],
      L = Math.min(0.11, i - 0.051);
    for (let s = 0; s <= 7; s++) {
      let l = (L * s) / 7,
        o =
          s === 0
            ? e.armNear
            : ua({ ...a, attack: a.attack + l, distance: a.distance - a.speed * l, time: a.time - l })
                .armNear,
        $ = Math.cos(o.blade),
        h = Math.sin(o.blade),
        H = o.end.x - l * a.speed + 3 * h,
        c = o.end.y + l * a.vy - 3 * $,
        f = 55 - 14 * Math.sin((Math.PI * s) / 7);
      (r.push(H + 55 * $, c + 55 * h), n.unshift(H + f * $, c + f * h));
    }
    (d.save(),
      (d.globalAlpha *= q((0.32 - i) / 0.067) * q((i - 0.075) / 0.06)),
      D(d, t ? '#ffca5e8a' : '#ff6e4357', [...r, ...n]),
      (d.lineWidth = 3.3),
      D(d, t ? '#fff8cb' : '#ff995e', r, !1),
      (d.lineWidth = 1.1),
      D(d, t ? '#ffefaa' : '#ff9153', n, !1),
      d.restore());
  }
  function mt(d, e, a) {
    let t = ua(e),
      i = a === 'hero';
    ((d.lineJoin = 'round'),
      (d.lineCap = 'round'),
      i && X0(d, t, e),
      ut(d, t.armFar, a, !1),
      pt(d, t.legFar, i, !1),
      pt(d, t.legNear, i, !0),
      M0(d, t, a),
      E0(d, t, a, e),
      t.attack && e.duelMove !== 'attack' && S0(d, t, e, i),
      ut(d, t.armNear, a, !0));
  }
  var Dt = new Map();
  function Z0(d, e, a) {
    let t = e === 'run' ? 24 : e === 'attack' ? 21 : e === 'stun' ? 1 : 9,
      i = Math.floor(w(a, 1) * t),
      r = d + e + i,
      n = Dt.get(r);
    if (!n) {
      let L = cd(199, 162, 0.84);
      (L.translate(79, 149), (L.lineJoin = 'round'), (L.lineCap = 'round'));
      let s = i / t;
      (mt(
        L,
        {
          time: s * 1.56,
          distance: e === 'run' ? s * 185 : 0,
          speed: e === 'run' ? 226 : 0,
          lift: 0,
          vy: 0,
          slope: 0,
          landing: 0,
          dodge: 0,
          attack: e === 'attack' ? 0.405 * (1 - s) : 0,
          side: 1,
          hurt: e === 'stun' ? 0.81 : 0,
          guard: e === 'rest' ? 0.22 : 0,
        },
        d,
      ),
        (n = L.canvas),
        Dt.set(r, n));
    }
    return n;
  }
  function It(d, e, a, t, i, r, n, L, s = !0) {
    (s && u(d, '#28231f5c', a, t, i * 0.32, i * 0.086),
      d.save(),
      d.translate(a, t),
      d.scale(r < 0 ? -1 : 1, 1));
    let l = i / 136;
    (d.drawImage(Z0(e, n, L), -79 * l, -149 * l, 199 * l, 162 * l), d.restore());
  }
  var Ge = '#cd2b17',
    Ke = '#184a75',
    Bd = '#fed568',
    Gd = '#8be4fc',
    Ne = (d) => (d === 1 ? Ge : d === -1 ? Ke : '#7a512d');
  function $e(d, e, a, t, i, r, n) {
    let L = e - t * 0.5;
    if (((d.lineCap = 'round'), T(d, '#14212b', i * 1.65, [L, a, L + t, a]), r > 0)) {
      let s = L + t * X(r);
      (T(d, n, i, [L, a, s, a]), T(d, '#fff5c180', i * 0.25, [L, a - i * 0.22, s, a - i * 0.22]));
    }
  }
  var bt = new Map();
  function C0(d, e, a) {
    let t = Math.floor(w(e, 1) * 24),
      i = (d ? 'r' : 'b') + (a ? t : 'idle'),
      r = bt.get(i);
    if (r) return r;
    let n = cd(132, 112, 1.65);
    (n.translate(66, 104), (n.lineJoin = n.lineCap = 'round'));
    let L = (t / 24) * W,
      s = Number(a),
      l = s * (2 * Math.sin(L) - 1.7),
      o = d ? '#ac4c22' : '#465366',
      $ = d ? '#5f2822' : '#1a293b',
      h = d ? '#f6a44d' : '#a3b2b5';
    function H(f, P) {
      let J = (f ? 18 : -19) + (P ? 2 : -1),
        m = L + (f ? 0 : 3.72) + (P ? 0.86 : 0),
        R = Math.max(0, Math.sin(m)) * s,
        U = J + Math.cos(m) * 18 * s + (P ? -3 : 3),
        j = Q(J, U, 0.53) + (f ? 1 : -1) * (3 + R * 7),
        S = [J, l - 32, j, -16 - R * 6, U - 2, -5 - R * 11, U, -2 - R * 11];
      (T(n, p, 7, S),
        T(n, P ? o : $, 4, S),
        T(n, h, 1.5, [J + 2, l - 32, j + 1, -16 - R * 6]),
        u(n, p, U + 2, -2 - R * 11, 3.9, 2));
    }
    (H(!1, !1),
      H(!0, !1),
      n.save(),
      n.translate(0, l),
      n.save(),
      n.translate(-24, -43),
      n.rotate(s * (0.38 + Math.cos(L) * 0.18)),
      C(n, 'M1 1Q-19-2-23 20L-30 25L-20 24L-22 30Q-9 24-10 11L6 6Z', p),
      T(n, $, 2, [-3, 3, -11, 7, -16, 19, -21, 22]),
      n.restore(),
      C(
        n,
        'M-28-29C-40-47-18-54-8-49L12-48L25-63L28-73L32-67L41-72L39-64L52-48Q51-40 44-41L32-48L25-29Q15-23 5-26L-10-27Q-16-21-28-29Z',
        o,
        p,
        2.8,
      ),
      C(n, 'M-29-39Q-24-51-15-46L7-44L27-61L36-63L44-52L32-56L22-42L3-35L-17-41Z', h),
      C(n, 'M6-49L16-61L25-64L25-68L31-65L23-57L22-52L17-54L12-46Z', p),
      C(n, 'M34-64L38-60L47-49L44-48L38-54Z', '#ffdfaa'),
      u(n, p, 36, -56, 2, 1.9),
      u(n, p, 48, -47, 1.2, 1.3),
      T(n, Bd, 1.6, [28, -62, 26, -52, 43, -45, 48, -51]),
      C(n, 'M-19-49L9-49L6-33L-15-32Z', d ? Ge : Ke, p, 2),
      T(n, Bd, 2, [-15, -44, -13, -35, 3, -36]));
    let c = d ? '#f8d9a4' : '#275885';
    return (
      n.save(),
      n.translate(-4, -49),
      n.rotate(0.12 + s * (0.2 + 0.14 * Math.sin(L + 0.4))),
      C(n, 'M-10 0L-12-19L-2-26L9-22L9-2Z', c, p, 2),
      C(n, 'M-8-21L-5-24L3-6L-8-7Z', d ? Ge : Gd),
      C(n, 'M-6-26L-9-38L5-37L10-28L6-23L-1-23Z', '#ec9940', p, 2),
      C(n, d ? 'M-10-34L-10-39Q-4-43 5-40L7-34Z' : 'M-8-34L-8-44L3-42L6-34Z', Ge, p, 2),
      T(n, p, 2, [4, -30, 8, -29]),
      T(n, p, 7, [-6, -18, 0, -11, 18, -14]),
      T(n, c, 4, [-6, -18, 0, -11, 18, -14]),
      n.restore(),
      T(n, p, 2, [11, -59, 25, -52, 43, -44]),
      T(n, p, 8, [-8, -49, 5, -41, 2, -27, 6, -26]),
      T(n, d ? '#313758' : '#4188ad', 4, [-8, -49, 5, -41, 2, -32]),
      n.restore(),
      H(!1, !0),
      H(!0, !0),
      (r = n.canvas),
      bt.set(i, r),
      r
    );
  }
  function ve(d, e) {
    let a = z(d, e.lane, e.at);
    if (e.cross) {
      let t = z(d, e.lane === 0 ? 1 : 0, e.from),
        i = z(d, e.lane, e.to),
        r = q(1 - e.cross / Me);
      ((a.x = Q(t.x, i.x, r)), (a.y = Q(t.y, i.y, r) - d.z * 24 * Math.sin(r * Math.PI)));
    }
    return a;
  }
  function At(d, e, a, t, i) {
    let { c: r, z: n, small: L } = d;
    if (e.at < -0.01 || e.at > 100.01) return;
    let s = ve(d, e),
      l = e.side === 1,
      o = e.role === 'vuk',
      $ = o || e.role === 'chief',
      h = !!e.cross || e.pace > 0.36,
      H = e.recoil > 0.035 || e.stun > 0.1,
      c = (L ? (e.lane === 0 ? 1 : -1) : 1) * e.side,
      f =
        e.role === 'band'
          ? Math.ceil((3 * e.life) / e.max)
          : e.role === 'guard'
            ? Math.ceil((2 * e.life) / e.max)
            : 1,
      P = $ ? 53 : e.role === 'horse' ? 45 : e.role === 'guard' ? 38 : 31,
      J = l ? Bd : Gd,
      m = $ ? 23 : 22,
      R = 1 + Math.sin(a * 5) * 0.06,
      U = Math.sin(Math.PI * X(e.swing / 0.42)),
      j = X(e.recoil / 0.2),
      S = e.side * (U * 5 - j * 4);
    if (
      (r.save(),
      r.translate(s.x + (L ? -c * i * 16 : S) * n, s.y + (L ? -S : 0) * n),
      r.scale(n, n),
      (e.at < 2 || e.at > 98) && (r.globalAlpha = X(Math.min(e.at + 1, 101 - e.at) * 0.5)),
      ($ || t) &&
        (pd(r, 0, -7, 31 * R, t ? '#ffef77b8' : o ? '#ffc42da0' : '#73ddfc98'),
        u(r, J, 0, 0, (m + 2) * R, 9.4 * R)),
      u(r, p, 0, 0, m, 8),
      u(r, Ne(e.side), 0, 0, m - 1.9, 6.1),
      u(r, l ? '#64121b' : '#102f53', 0, 0, m - 6, 4.7),
      h)
    )
      for (let A = 1; A < 4; A++) {
        let k = w(a * 2.1 + 0.32 * A, 1);
        u(r, '#fff2b67d', -c * (13 + k * 12) + Math.sin(5 * A) * 8, -7 * k, k * 4.2, k * 2.8);
      }
    let G = e.cross ? a * 3.2 : (e.travel * d.span) / (100 * n * P * 1.13);
    if (e.role === 'horse')
      (r.save(),
        r.scale(c, 1),
        r.rotate(-0.1 * j + 0.065 * U),
        r.drawImage(C0(l, G, h), -33, -52, 66, 56),
        r.restore());
    else
      for (let A = 0; A < f; A++) {
        let k = f === 1 ? 0 : f === 2 ? A * 18 - 9 : A === 2 ? 0 : A * 29 - 14.5,
          y = f === 3 && A < 2 ? -6.5 : f === 2 && !A ? -3 : 1.8,
          ld = e.swing > 0 ? 'attack' : H ? 'stun' : h ? 'run' : 'rest',
          V = e.swing > 0 ? 1 - e.swing / 0.42 : h ? G + A * 0.27 : a * 0.71 + A * 0.3 + e.id * 0.5,
          hd = l ? 'hero' : $ ? 'officer' : e.role === 'guard' ? 'sentinel' : 'guard';
        (It(r, hd, k, y, P, c, ld, V, !1),
          e.role === 'guard' &&
            (r.save(),
            r.translate(k + 7 * c, y - 16 + U * 3),
            r.scale(c, 1),
            C(r, 'M-7-8L1-11L9-8L8 2L0 11L-7 5Z', l ? '#9e2719' : '#204365', p, 1.9),
            T(r, J, 1.6, [-5, -6, 1, -8, 6, -6, 5, 1, 0, 8, -5, 4, -5, -6]),
            u(r, J, 0, -1, 2.5, 2.5),
            r.restore()));
      }
    if (
      ($ &&
        (r.save(),
        r.translate(0, -P - 9 + Math.sin(a * 4) * 1.5),
        D(r, p, [-11, -7, 0, -4, 11, -7, 10, 0, 0, 7, -10, 0]),
        D(r, J, [-8, -4, 0, -1, 8, -4, 8, -0.5, 0, 4.5, -8, -0.5]),
        r.restore()),
      H && e.stun > 0.18)
    )
      for (let A = 0; A < 3; A++)
        u(r, Bd, 11 * Math.cos(a * 7 + A * 2), -P + Math.sin(a * 7 + A * 2) * 4, 2, 1.8);
    ($e(r, 0, 8, $ ? 38 : 30, 3.6, e.life / e.max, l ? '#ff7754' : '#62c9ff'), r.restore());
  }
  function Da(d, e, a, t = 1) {
    if (
      (d.save(),
      d.scale(t, t),
      T(d, p, 5, [0, 0, 0, -54]),
      T(d, '#ffd691', 1.9, [0, -53, 0, -3]),
      u(d, p, 0, -54, 3.75, 3.75),
      u(d, Bd, 0, -54, 2.5, 2.5),
      e === 1)
    )
      ue(d, 0, -51, 32, 21, a);
    else {
      let i = Math.sin(a * 4) * 2.8,
        r = e === 0 ? 22 : 35,
        n = e === 0 ? '#fff2ba' : Ke;
      (D(d, p, [0, -52, -r, -52 + i, -r, -29 + i, 0, -29]),
        D(d, n, [-1, -50, -r + 2, -50 + i, -r + 2, -31 + i, -1, -31]),
        e < 0 &&
          (d.translate(-15, -40 + i * 0.5),
          u(d, '#ffedac', 0, 0, 8, 8),
          u(d, n, -2, -1, 6.6, 6.6),
          D(d, '#ffedac', [-8, -5, -7, -1, -3, 0, -7, 1, -8, 5, -9, 1, -13, 0, -9, -1])));
    }
    d.restore();
  }
  function j0(d, e, a, t) {
    let { c: i, z: r, v: n } = d,
      L = Ye(d, a),
      s = a === 1,
      l = s ? e.home / n.home : n.enemy ? e.enemy / n.enemy : 1,
      o = e.fx.find((h) => h.type === 'burst' && h.side !== a && h.at !== de),
      $ = o ? Math.cos(o.age * 43) * (1 - o.age / o.life) * 3 : 0;
    (i.save(),
      i.translate(L.x + $ * r, L.y),
      i.scale(r, r),
      u(i, '#181e2b55', 1, 4, 62, 16),
      u(i, Ne(a), 0, 2, 57, 13),
      u(i, '#231924', 0, 2, 54, 10),
      Xd(i, s ? 'home' : 'camp', -24, 1, 0.61, n.tone === 4),
      Xd(i, s ? 'keep' : 'tower', 10, 3, 0.87, n.tone === 4),
      Xd(i, s ? 'hut' : 'den', 36, 4, 0.46),
      Md(i, -45, 8, 34, 12, 4, !0),
      Md(i, 19, 9, 31, 11, 4, !0),
      (l < 0.68 || n.tone === 2) && pa(i, 11, -48, l < 0.3 ? 1.2 : 0.61, t),
      (n.tone === 2 || l < 0.34) && $t(i, 5, -14, 24, t),
      i.save(),
      i.translate(s ? -22 : 23, -24),
      Da(i, a, t, 1.08),
      i.restore(),
      (s || n.enemy > 0) && $e(i, 0, 14, 74, 6, l, s ? '#fa5a36' : '#4eb9fc'),
      n.goal === 'siege' &&
        !s &&
        e.posts.some((h) => h.tower) &&
        (i.translate(0, 12),
        u(i, p, 0, 0, 13, 13),
        C(i, 'M-6-1L-6-5Q-4-13 2-10Q7-9 6-1H3V-5Q0-10-3-5V-1ZM-8-2H8V9H-8Z', Bd),
        u(i, p, 0, 3, 2, 2)),
      i.restore());
  }
  function k0(d, e, a, t) {
    let { c: i, z: r } = d,
      { owner: n, meter: L } = e.posts[a],
      s = gd(d, a, 50, -49 * r);
    (i.save(),
      i.translate(s.x, s.y + 10 * r),
      i.scale(r, r),
      C(i, 'M-16 0L-13-7L14-6L19 0L15 7L-12 9Z', '#855838', p, 1.5),
      u(i, '#151d2a77', 0, 3, 20, 7),
      u(i, p, 0, 0, 17, 6.6),
      u(i, Ne(n), 0, 0, 15, 4.9),
      i.beginPath(),
      i.ellipse(0, 0, 16, 6, 0, -Math.PI / 2, W * Math.abs(L) - Math.PI / 2),
      (i.lineWidth = 3),
      (i.strokeStyle = L > 0 ? Bd : Gd),
      i.stroke(),
      i.scale(a && d.small ? 1 : -1, 1),
      Da(i, n, t, d.v.goal === 'bridges' ? 1.05 : 0.79),
      i.restore());
  }
  function Y0(d, e, a, t) {
    let { c: i, z: r, v: n } = d;
    if (!n.towers[a]) return;
    let L = gd(d, a, de, 35 * r),
      s = e.posts[a].tower;
    (i.save(),
      i.translate(L.x, L.y + 8 * r),
      i.scale(r, r),
      Xd(i, 'tower', 0, 0, 0.66, n.tone === 4),
      s > 0 && $e(i, 0, 7, 43, 5, s / n.towers[a], Gd),
      s < n.towers[a] * 0.4 && s > 0 && pa(i, 4, -44, 0.57, t),
      i.translate(-4, -35),
      Da(i, s > 0 ? -1 : 1, t, 0.59),
      i.restore());
  }
  function V0(d, e, a, t) {
    if (d.v.goal !== 'escort') return;
    let { c: i, z: r } = d,
      n = e.posts[a].cart,
      L = gd(d, a, n, -28 * r),
      s =
        n < 90 &&
        e.units.some((l) => !l.cross && l.lane === a && l.side === 1 && l.at > n + 4) &&
        !e.units.some((l) => l.lane === a && l.side === -1 && l.at <= n + 9);
    (i.save(),
      i.translate(L.x, L.y),
      i.scale(r, r),
      i.save(),
      i.scale(d.small && a === 0 ? -0.37 : 0.37, 0.37),
      ft(i, n * 8, t, s),
      i.restore(),
      n >= 90
        ? (u(i, p, 0, -33, 12, 12),
          u(i, '#154331', 0, -33, 10, 10),
          T(i, '#ffecab', 3, [-5, -34, -1, -30, 5, -37]))
        : $e(i, 0, 8, 40, 4, n / 90, Bd),
      i.restore());
  }
  function F0(d, e) {
    let { c: a, z: t } = d,
      i = e.age / e.life,
      r = e.type === 'cry' ? i * 100 : e.at,
      n =
        e.type === 'burst' && (r === 0 || r === 100)
          ? Ye(d, r === 0 ? 1 : -1)
          : e.type === 'flag' && r === 50
            ? gd(d, e.lane, 50, -49 * t)
            : z(d, e.lane, r),
      L = e.side === 1 ? Bd : Gd;
    if (
      (a.save(),
      a.translate(n.x, n.y),
      a.scale(t * e.size, t * e.size),
      (a.globalAlpha = 1 - i),
      e.type === 'heal')
    )
      (a.translate(0, -36 - 14 * i),
        T(a, p, 7, [-6, 0, 6, 0]),
        T(a, p, 7, [0, -6, 0, 6]),
        T(a, '#b6ff83', 3.5, [-6, 0, 6, 0]),
        T(a, '#b6ff83', 3.5, [0, -6, 0, 6]));
    else if (e.type === 'clash' || e.type === 'rush' || e.type === 'burst') {
      (a.translate(0, -18), pd(a, 0, 0, 32 - i * 10, '#ffdf89cc'));
      for (let s = 0; s < 7; s++) {
        a.rotate(W / 7);
        let l = 6 + 23 * i + Math.sin(s) * 4;
        D(a, s % 2 ? '#fff5c2' : '#ffc75c', [0, 0, l, -2, l + 3, 0, l, 2]);
      }
    } else {
      let s = 14 + i * (e.type === 'cry' ? 74 : e.type === 'breach' ? 54 : 31);
      ((a.lineWidth = (1 - i) * 4),
        (a.strokeStyle = L),
        a.beginPath(),
        a.ellipse(0, 0, s, s * 0.45, 0, 0, W),
        a.stroke());
      for (let l = 0; l < 8; l++) {
        let o = l * 2.4,
          $ = Math.cos(o) * s,
          h = Math.sin(o) * s * 0.45 - 24 * i;
        u(a, e.type === 'fall' ? '#ffedb877' : L, $, h, 4, 2.9);
      }
    }
    a.restore();
  }
  function g0(d, e) {
    if (!re(d)) return;
    let { c: a, z: t, sky: i } = d,
      r = d.small ? d.w : d.h;
    for (let n = 0; n < 66; n++) {
      let L = w(n * 59 + e * 24 * t, r),
        s = ne(d, L);
      if (
        s.y < i + 4 * t ||
        N.some((o) => {
          let $ = z(d, o, 50);
          return Math.hypot(s.x - $.x, s.y - $.y) < 47 * t;
        })
      )
        continue;
      let l = Math.sin(n * 5.2) * 18 * t;
      u(
        a,
        '#e1ffd7a4',
        s.x + (d.small ? 0 : l),
        s.y + (d.small ? l : 0),
        (3 + Math.sin(e * 2 + n) * 2) * t,
        0.88 * t,
      );
    }
  }
  function Qt(d, e, a, t, i) {
    let { c: r, v: n, z: L, w: s, h: l } = d,
      o = i ? e.now * 0.5 : a;
    if (
      (r.save(),
      r.resetTransform(),
      r.drawImage(d.ground, 0, 0),
      r.restore(),
      (r.lineJoin = r.lineCap = 'round'),
      i || g0(d, o),
      n.tone === 2)
    ) {
      ((r.fillStyle = '#0e173a59'), r.fillRect(0, 0, s, l));
      for (let h = 0; h < 34; h++) {
        let H = Math.sin(h * 324) * s * 0.47 + s * 0.5 + Math.sin(h + o) * 8,
          c = l * 0.5 + Math.cos(h * 7.6) * l * 0.35 + Math.sin(o + h * 2) * 8;
        pd(r, H, c, 6 * L, '#ffe66492');
      }
    }
    for (let h of N) {
      let H = e.posts[h];
      if (t === h)
        (T(r, '#fff3a395', 51 * L, ke(d, h)),
          r.setLineDash([5 * L, 11 * L]),
          (r.lineDashOffset = -o * L * 39),
          T(r, '#b14c21dd', 4 * L, ke(d, h)),
          r.setLineDash([]),
          (r.lineDashOffset = 0));
      else if (!e.started)
        for (let c = 0; c < 6; c++) {
          let f = 8 + w(o * 6 + c * 6, 36),
            P = z(d, h, f),
            J = z(d, h, f + 2);
          (r.save(),
            (r.globalAlpha = X(Math.sin((Math.PI * (f - 8)) / 36)) * 0.93),
            r.translate(P.x, P.y),
            r.rotate(Math.atan2(J.y - P.y, J.x - P.x)),
            r.scale(L, L),
            C(r, 'M-6-10L6 0L-6 10L-2 0Z', '#fff4a6', '#833917', 1.6),
            r.restore());
        }
      if (H.owner !== 0 && n.goal === 'bridges') {
        let c = z(d, h, 50);
        pd(r, c.x, c.y, 56 * L, H.owner === 1 ? '#ff782391' : '#239eff98');
      }
      (k0(d, e, h, o), Y0(d, e, h, o), V0(d, e, h, o));
    }
    for (let h of [-1, 1]) j0(d, e, h, o);
    let $ = e.units.slice().sort((h, H) => ve(d, h).y - ve(d, H).y);
    for (let h of $) {
      let H = 0;
      if (d.small && !h.cross)
        for (let c of $)
          c.lane === h.lane &&
            !c.cross &&
            c.side !== h.side &&
            (H = Math.max(H, X((15 - Math.abs(h.at - c.at)) / 9)));
      At(d, h, o, h.side === 1 && (e.boost > 0 || e.posts[h.lane].support > 0), H);
    }
    for (let h of e.fx) (!i || h.type !== 'fall') && F0(d, h);
    n.tone === 4 && !i && nt(r, s, l, o, !0);
  }
  var G0 = Te.replace('0 0 820 920', '103 -4 512 530')
      .replaceAll('id="', 'id="vuk-')
      .replaceAll('url(#', 'url(#vuk-')
      .replaceAll('href="#', 'href="#vuk-'),
    We = (d, e, a, t = !1) =>
      '<g transform="translate(' +
      d +
      ' ' +
      e +
      ') scale(' +
      a +
      ')"><path fill="' +
      (t ? '#f7da9f' : '#ac2c1c') +
      '" d="M-37 58L-33 32L-14 18L12 16L31 29L40 58Z"/><path fill="#17262e" d="M-18 21L-8 58H17L20 26L6 19Z" stroke="none"/><path fill="#fff0c2" d="M-10 22L2 37L13 18ZM-29 29L-23 27L-17 50Z" stroke="none"/><path fill="none" stroke="#ffb746" stroke-width="3" d="M-15 24L-7 53M19 24L14 53"/><path fill="#f9b760" d="M-15-10L13-12L16 1L22 8L16 10L14 21L3 26L-12 18L-18 8Z"/><path fill="#ae5025" stroke="none" d="M-13-6L-5-5L-1 5L-7 6L-4 13L7 22L-12 16Z"/><path fill="#131e27" d="M-18-9H-7L-11 9L-16 13L-18 4ZM2 3L13-1L11 4ZM-7 14Q-2 7 8 9L21 14L10 15L6 13Q-2 18-9 19Z" stroke="none"/>' +
      (t ? '<path fill="#242932" d="M-12 10Q-8 22 15 15L11 27L3 34L-10 26Z"/>' : '') +
      '<path fill="#16232b" d="M-20-8L-16-24Q-4-30 14-23L16-8L-16-5Z"/><path fill="#c92918" d="M-17-21Q-2-32 14-23L11-18Q-9-23-17-17Z"/><path stroke="#f7b448" fill="none" stroke-width="1.5" d="M-13-14L11-16M0-12L5-18M2-18L7-12"/></g>',
    K0 =
      '<path fill="#151f2b" d="M7 98L15 65L6 74L14 44L11 46Q21 26 45 22L57 1L60 17L75 6L71 28L94 61Q96 78 79 79L69 70L54 66L46 99Z"/><path fill="#ae4a20" d="M17 95Q27 41 55 27L60 6L63 24L73 16L70 31L91 60L82 74L67 66L54 64L41 95Z"/><path fill="#ffbd59" stroke="none" d="M21 86L32 49L53 30L46 47ZM53 28L62 26L78 48L59 40L55 48L40 58Z"/><path fill="#ffe7ae" stroke="none" d="M67 29L73 45L89 58L84 62L73 55L63 38Z"/><path fill="#15212b" d="M55 40L66 44L63 48L58 46ZM74 68L81 59L93 65L88 75L80 75Z"/><path fill="none" stroke-width="4.8" d="M53 24L50 55L76 68L22 76M71 56L81 49"/><path fill="none" stroke="#ffcf66" stroke-width="2" d="M53 24L50 55L76 68L22 76M71 56L81 49"/><path fill="#f5ac39" d="M46 55L53 47L60 56L54 63Z"/>';
  function qe(d) {
    return d === 'vuk'
      ? G0
      : '<svg viewBox="0 0 100 96" aria-hidden="true" stroke="#12212a" stroke-width="3" stroke-linejoin="round">' +
          (d === 'band'
            ? We(23, 47, 0.72) + We(78, 47, 0.72) + We(50, 41, 1.19)
            : d === 'guard'
              ? We(49, 39, 1.33, !0) +
                '<path fill="#604529" d="M74 54L97 61L93 82L76 99L59 87L56 62Z"/><path fill="#c3391d" stroke="#ffe085" d="M75 60L91 65L88 80L76 92L64 82L61 65Z"/><path fill="#ffdc82" stroke="none" d="M73 64H79V72H86V77H79V86H73V77H66V72H73Z"/>'
              : K0) +
          '</svg>';
  }
  function Rt(d, e) {
    let a = ed[d];
    return (
      '<button data-action="card-' +
      d +
      '" aria-label="' +
      a.name +
      ' \xB7 ' +
      (a.cost ? a.cost + ' zaliha' : 'bez tro\u0161ka') +
      '" class="card ' +
      d +
      '"><span class="print">' +
      qe(d) +
      '</span><b>' +
      a.name +
      '</b><em>' +
      (a.cost || K('star')) +
      '</em><kbd>' +
      (e + 1) +
      '</kbd><small></small></button>'
    );
  }
  var ce = 'vojvoda-1876:fronts',
    td = Qe(ce, ya()),
    g = Qe(ce + ':battle', null);
  g && (g.end || !id[g.level] || !Array.isArray(g.units) || g.posts?.length !== 2) && (g = null);
  if (g) for (let d of g.posts) d.support ??= 0;
  var Ut = !1,
    N0 =
      '<canvas class="world" aria-hidden="true"></canvas><div class="field"></div><div class="held" aria-hidden="true"></div><header class="command"><button data-action="speed" aria-label="Promijeni brzinu">1\xD7</button><button data-action="goal"><b></b><span></span></button>' +
      bd('pause', 'Pauza', 'pause') +
      '</header>' +
      N.map(
        (d) =>
          '<button class="deploy lane-' +
          d +
          '" data-action="send-' +
          d +
          '"><span>' +
          K('dash') +
          '<strong></strong></span><kbd></kbd></button><div class="forecast next-' +
          d +
          '"><span></span><b></b></div>',
      ).join('') +
      '<div class="deck"><div class="line"><div class="stock" aria-label="Zalihe">' +
      $a('gold') +
      '<b></b><i><span></span></i></div><span class="order" role="status"></span></div><div class="cards">' +
      Rd.map(Rt).join('') +
      '<button data-action="rally" class="rally" aria-label="Pokli\u010D"><span>' +
      $a('flag') +
      '<em></em></span><b>Pokli\u010D</b><kbd>\u2423</kbd></button></div></div>',
    I = new Ae(4, va, N0, Ma, Ue),
    Ia = Y('.held'),
    v0 = Y('.deck'),
    W0 = Y('.command'),
    Ra = Y('.field'),
    q0 = Y('.world'),
    y0 = Y('[data-action="speed"]'),
    z0 = Y('[data-action="goal"] b'),
    x0 = Y('[data-action="goal"] span'),
    w0 = Y('.stock b'),
    O0 = Y('.stock i span'),
    Et = Y('.order'),
    ye = Y('.rally'),
    _0 = Y('.rally em'),
    Xt = Rd.map((d) => Y('.card.' + d)),
    Aa = N.map((d) => Y('.lane-' + d)),
    ze = N.map((d) => Y('.next-' + d)),
    d1 = N.map((d) => Y('b', ze[d])),
    e1 = N.map((d) => Y('span', ze[d])),
    B,
    _,
    sd = 'band',
    Td = null,
    x = null,
    Ua = '',
    xe = 0,
    he = !1;
  function St(d) {
    ((B = d), (sd = 'band'), Ad(), (xe = 0), (Ua = ''), I.enter(), I.save());
  }
  function Kd(d, e = 'campaign') {
    !id[d] || (e === 'campaign' && d > _d(td)) || St(xa(d, e));
  }
  function Sd(d, e = 1.8) {
    ((Ua = d), (xe = I.clock + e));
  }
  function Ea(d) {
    sd = d;
    let e = ee(B, d);
    (Sd(
      e
        ? 'Nedostaje zaliha \xB7 ' + e
        : d === 'vuk'
          ? B.recall
            ? 'Oporavak \xB7 ' + Math.ceil(B.recall) + ' s'
            : Ed(B)
              ? 'Izaberi drugi put za Vuka'
              : 'Dodirni put za Vuka'
          : ed[d].name + ' \xB7 dodirni put',
    ),
      Nd());
  }
  function fe(d) {
    Td = null;
    let e = te(B, sd, d);
    if (e) {
      (Sd(e), I.sound.sample(ta, 0.19, { rate: 0.61 }), Nd());
      return;
    }
    let a = sd === 'vuk',
      t = !a && kd(B, d),
      i = a && !!Ed(B);
    Oa(B, sd, d);
    let r = _.small ? (d ? 0.38 : -0.38) : -0.22;
    (I.sound.sample(i ? Pe : aa, 0.28, { pan: r, jitter: 0.06 }),
      sd === 'horse' &&
        (I.sound.sample(He, 0.263, { wait: 0.074, pan: r }),
        I.sound.sample(Be, 0.245, { wait: 0.148, pan: r })),
      a && (I.sound.chime(1.5, 0.21, 0.07), (sd = 'band')),
      t
        ? (Sd('Poja\u010Danje \xB7 ' + Math.ceil(B.posts[d].support) + ' s', 1.5),
          I.sound.sample(na, 0.232, { wait: 0.045 }))
        : i
          ? Sd('Vuk prelazi na drugi put', 1.3)
          : B.deployed === 1
            ? Sd(a ? 'Sada po\u0161alji \u010Detu' : 'Po\u0161alji i Vuka na put', 2.6)
            : Sd('Naprijed!', 0.68),
      I.save(),
      Nd());
  }
  function Zt() {
    if (!_a(B)) {
      Sd(
        B.boost
          ? 'Pokli\u010D traje jo\u0161 ' + Math.ceil(B.boost) + ' s'
          : 'Pokli\u010D se puni \xB7 ' + Math.floor(B.morale) + '%',
      );
      return;
    }
    ((xe = 0),
      I.sound.accent(),
      I.sound.sample(ia, 0.396, { rate: 1.29 }),
      I.sound.chime(1.5, 0.25, 0.33),
      I.save(),
      Nd());
  }
  function ba(d, e, a) {
    d.getAttribute(e) !== a && d.setAttribute(e, a);
  }
  function Nd() {
    let d = ad(B);
    (od(z0, d.name + ' \xB7 ' + $d(B.now)), od(x0, Xe(B)), od(y0, I.speed + '\xD7'));
    let e = B.supply;
    (od(w0, Math.floor(e + 1e-6)),
      (O0.style.transform = 'scaleX(' + e / Ee + ')'),
      I.game.classList.toggle('waiting', !B.started));
    let a = I.clock < xe,
      t = a
        ? Ua
        : B.note && B.now < B.until
          ? B.note
          : B.started
            ? B.morale >= 100
              ? 'Pokli\u010D je spreman!'
              : B.boost
                ? 'Pokli\u010D \xB7 ' + Math.ceil(B.boost) + ' s'
                : sd !== 'vuk' && N.some((i) => kd(B, i) && !B.posts[i].support)
                  ? '+ Poja\u010Daj prvi red'
                  : !Ed(B) && !B.recall && B.deployed > 1
                    ? 'Vuk je spreman'
                    : ed[sd].name + ' \xB7 izaberi put'
            : 'Dodirni jednu od strelica';
    (od(Et, t), Et.classList.toggle('flash', a || !B.started || B.morale === 100));
    for (let [i, r] of Rd.entries()) {
      let n = Xt[i],
        L = r === 'vuk' ? Math.ceil(B.recall || B.crossing) : 0;
      (ba(n, 'aria-pressed', String(r === sd)),
        n.classList.toggle('empty', !!ee(B, r) || !!L),
        n.classList.toggle('around', r === 'vuk' && !L && !Ed(B) && B.started),
        od(Y('small', n), L ? L + ' s' : ''));
    }
    (ye.style.setProperty(
      '--charged',
      Math.round((B.boost ? B.boost / 4.5 : B.morale / 100) * 360) + 'deg',
    ),
      ye.classList.toggle('ready', B.morale >= 100),
      ye.classList.toggle('calling', B.boost > 0),
      ba(ye, 'aria-disabled', String(B.morale < 100)),
      od(_0, B.boost ? Math.ceil(B.boost) : B.morale >= 100 ? '' : Math.floor(B.morale) + '%'));
    for (let i of N) {
      let r = Aa[i];
      (r.classList.toggle('hot', Td === i), r.classList.toggle('locked', !!te(B, sd, i)));
      let n = sd !== 'vuk' && kd(B, i),
        L = Math.ceil(B.posts[i].support);
      (r.classList.toggle('support', n), od(Y('strong', r), n ? (L ? L + ' s' : '+') : ''));
      let s = _.small ? (i ? 'desni put' : 'lijevi put') : i ? 'donji put' : 'gornji put';
      ba(r, 'aria-label', (n ? 'Poja\u010Daj' : 'Po\u0161alji') + ' \xB7 ' + s);
      let l = wa(B, i),
        o = ze[i],
        $ = !l || l[0] - B.now > 8;
      if ((o.hidden !== $ && (o.hidden = $), l && !o.hidden)) {
        let h = Math.ceil(l[0] - B.now),
          H = ed[l[2]].name;
        (od(e1[i], H), od(d1[i], h + ' s'), o.classList.toggle('soon', h <= 2));
      }
    }
  }
  I.layout = () => {
    Ad();
    let d = W0.getBoundingClientRect(),
      e = v0.getBoundingClientRect(),
      a = Math.max(1, d.left - 8);
    ((_ = ht(q0, ad(B), B.level, I.w, I.h, {
      top: d.bottom,
      bottom: I.h - e.top,
      left: a,
      right: Math.max(1, I.w - d.right - 8),
    })),
      I.game.classList.toggle('upright', _.small));
    for (let t of N) {
      for (let r of [!1, !0]) {
        let n = r ? ze[t] : Aa[t],
          L = ct(_, t, r);
        ((n.style.left = L.x + 'px'), (n.style.top = L.y + 'px'));
      }
      let i = _.small ? (t ? '\u2192' : '\u2190') : t ? '\u2193' : '\u2191';
      od(Y('kbd', Aa[t]), i);
    }
  };
  I.paint = () => {
    (Qt(_, B, I.clock, Td, I.low), Nd());
  };
  var a1 = [ea, da, _e];
  I.step = (d) => {
    if ((et(B, d), B.end)) {
      n1();
      return;
    }
    for (let e of B.fx) {
      if (e.age !== 0) continue;
      let a = _.small ? (e.lane ? 0.39 : -0.39) : (e.at - 50) * 0.008;
      switch (e.type) {
        case 'order':
          e.side === -1 && I.sound.sample(qd, 0.161, { pan: a, rate: 0.84, gap: 1.1, jitter: 0.08 });
          break;
        case 'heal':
          I.sound.chime(1.5, 0.165);
          break;
        case 'flag':
          (I.sound.accent(),
            I.sound.sample(Oe, 0.32, { pan: a, rate: e.side === 1 ? 1.33 : 0.79, gap: 0.24 }));
          break;
        case 'breach':
          (I.sound.accent(), I.sound.sample(ra, 0.42, { pan: a, gap: 0.36 }));
          break;
        case 'rush':
          (I.sound.sample(Be, 0.26, { pan: a, gap: 0.195, jitter: 0.08 }),
            I.sound.sample(He, 0.25, { pan: a, wait: 0.077, gap: 0.195, jitter: 0.08 }));
          break;
        case 'clash':
          I.sound.sample(a1, 0.158 * e.size, { pan: a, gap: 0.118, jitter: 0.15 });
          break;
        case 'burst':
          I.sound.sample(sa, 0.239, { pan: a, gap: 0.18, rate: 0.92, jitter: 0.17 });
          break;
        case 'fall':
          I.sound.sample(Pe, 0.125, { pan: a, gap: 0.199, rate: 0.88, jitter: 0.13 });
          break;
      }
    }
  };
  I.save = () => {
    !B ||
      B.end ||
      ((g = B),
      !wd(ce + ':battle', B) &&
        !Ut &&
        (I.notice('Pregleda\u010D ne dozvoljava trajno \u010Duvanje.'), (Ut = !0)));
  };
  function Ad() {
    ((x = null), (Td = null), I.game.classList.remove('dragging'));
  }
  Ra.addEventListener('pointermove', (d) => {
    !x && d.pointerType === 'mouse' && (Td = se(_, d.clientX, d.clientY));
  });
  Ra.addEventListener('pointerleave', () => {
    x || (Td = null);
  });
  Ra.addEventListener('click', (d) => {
    !x && !I.dialog.open && I.running && fe(se(_, d.clientX, d.clientY));
  });
  for (let [d, e] of Xt.entries())
    (e.addEventListener('pointerdown', (a) => {
      !a.isPrimary ||
        a.button !== 0 ||
        x ||
        ((he = !1),
        e.setPointerCapture(a.pointerId),
        (x = { x: a.clientX, y: a.clientY, id: a.pointerId, kind: Rd[d], active: !1 }));
    }),
      e.addEventListener('pointermove', (a) => {
        !x ||
          x.id !== a.pointerId ||
          (!x.active &&
            Math.hypot(x.x - a.clientX, x.y - a.clientY) > 10 &&
            ((x.active = !0), Ea(x.kind), I.game.classList.add('dragging'), (Ia.innerHTML = qe(x.kind))),
          x.active &&
            ((Td = a.clientY < _.end && a.clientY > _.top ? se(_, a.clientX, a.clientY) : null),
            (Ia.style.transform =
              'translate3d(' +
              Math.max(1, Math.min(I.w - 56, a.clientX - 28)) +
              'px,' +
              Math.max(1, a.clientY - 76) +
              'px,0)'),
            Ia.classList.toggle('cancel', Td === null || !!te(B, sd, Td))));
      }),
      e.addEventListener('pointerup', (a) => {
        !x ||
          x.id !== a.pointerId ||
          (x.active &&
            ((he = !0),
            a.clientY < _.end && a.clientY > _.top && fe(se(_, a.clientX, a.clientY)),
            window.setTimeout(() => {
              he = !1;
            }, 350)),
          Ad());
      }),
      e.addEventListener('pointercancel', Ad),
      e.addEventListener('lostpointercapture', Ad),
      e.addEventListener(
        'click',
        (a) => {
          he && ((he = !1), a.stopPropagation());
        },
        !0,
      ));
  I.key = (d) => {
    if (d.repeat) return;
    let e = d.key.toLowerCase();
    if (['1', '2', '3', '4'].includes(e)) Ea(Rd[Number(e) - 1]);
    else if (['q', 'arrowleft', 'arrowup', 'a'].includes(e)) fe(0);
    else if (['w', 'arrowright', 'arrowdown', 'd'].includes(e)) fe(1);
    else if (e === ' ') Zt();
    else if (e === 'p') I.pause();
    else if (e === 'f') I.action('speed');
    else return;
    d.preventDefault();
  };
  function Qa() {
    I.running && I.home(!!g);
    let d = _d(td),
      e = g?.mode === 'campaign' ? g.level : d;
    I.sheet(
      'Crna Gora \xB7 1876',
      'Pohod',
      Ka(
        id.map((a) => a.name),
        td.stars,
        d,
        e,
      ) +
        '<p class="minor">Izaberi bitku. ' +
        td.stars.reduce((a, t) => a + t, 0) +
        ' od 18 zvjezdica</p>',
      () => I.close(),
      'atlas',
    );
  }
  var Ct = (d) => '<p class="marks">' + K('clock') + ' ' + $d(id[d].par) + K('home') + ' 70% tabora</p>';
  function t1(d) {
    if (!id[d] || d > _d(td)) return;
    let e = id[d],
      a = g?.mode === 'campaign' && g.level === d;
    I.sheet(
      qa[d] + ' \xB7 ' + e.name,
      e.title,
      Re(td.stars[d]) +
        '<p class="lead">' +
        e.brief +
        '</p><p class="minor">' +
        e.hint +
        '</p>' +
        (td.times[d] ? '<p class="minor">Najbr\u017Ee vrijeme \xB7 ' + $d(td.times[d]) + '</p>' : '') +
        Ct(d) +
        (g ? '<p class="minor">Nova bitka zamijeni\u0107e nezavr\u0161enu.</p>' : '') +
        nd(a ? 'play' : 'start-' + d, a ? 'Nastavi' : 'Kreni') +
        '<div class="links">' +
        Ld('campaign', 'Karta', 'map') +
        (a
          ? Ld('start-' + d, 'Ispo\u010Detka', 'restart')
          : g
            ? Ld('play', 'Nastavi bitku', 'prev')
            : '') +
        '</div>',
      Qa,
    );
  }
  function Mt() {
    I.sheet(
      'Izvan pohoda',
      'Slobodna igra',
      '<div class="rows"><button data-action="try-practice">' +
        K('flag') +
        '<span><b>Vje\u017Eba</b><small>Brze zalihe i slabiji protivnik.</small></span>' +
        K('next') +
        '</button><button data-action="try-frontier">' +
        K('clock') +
        '<span><b>Bez predaha</b><small>Izdr\u017Ei \u0161to du\u017Ee. Rekord \xB7 ' +
        $d(td.record) +
        '</small></span>' +
        K('next') +
        '</button></div>',
    );
  }
  function i1() {
    I.sheet(
      'Vojvoda \xB7 1876',
      'Kako igrati',
      '<div class="tips"><p><b>Brani crveni tabor.</b> Izaberi kartu pa dodirni jedan od dva puta. Mo\u017Ee\u0161 i povu\u0107i kartu na put. Igra \u010Deka prvu naredbu.</p><p>Zalihe se obnavljaju. Pre\u0111i sredinu puta da istakne\u0161 barjak i ubrza\u0161 priliv zaliha. Plave oznake najavljuju protivnika.</p></div><div class="list">' +
        Rd.map(
          (d) =>
            '<div><span>' + qe(d) + '</span><p><b>' + ed[d].name + '</b> ' + ed[d].desc + '</p></div>',
        ).join('') +
        '</div><p class="minor">Pokli\u010D lije\u010Di i ubrzava saborce na oba puta. Kad je put pun, znak + \u0161alje poja\u010Danje prvim redovima. Skuplja karta du\u017Ee poma\u017Ee.</p><p class="minor shortcuts">1\u20134 biraju kartu. Strelice \u0161alju \u010Detu, razmak pokre\u0107e pokli\u010D, F mijenja brzinu, a Esc otvara pauzu.</p>' +
        nd('close', 'U redu', 'check'),
      I.running ? () => I.pause() : () => I.close(),
      'manual',
    );
  }
  function r1() {
    let d = ad(B);
    (Ad(),
      I.sheet(
        d.name + ' \xB7 ' + $d(B.now),
        Xe(B),
        '<p class="lead">' +
          d.hint +
          '</p><div class="stats"><div><b>' +
          ie(B) +
          '%</b>Tabor</div><div><b>' +
          B.posts.filter((e) => e.owner === 1).length +
          '/2</b>Barjaci</div><div><b>' +
          B.fallen +
          '</b>Pobjede</div></div>' +
          (B.mode === 'campaign'
            ? Ct(B.level) + '<p class="minor">Dodatne zvjezdice donose brzina i o\u010Duvan tabor.</p>'
            : '') +
          nd('close', 'Nastavi') +
          '<div class="links">' +
          Ld('help', 'Kako igrati', 'gamepad') +
          '</div>',
      ));
  }
  I.pause = () => {
    (Ad(),
      I.save(),
      I.sheet(
        ad(B).name + ' \xB7 ' + $d(B.now),
        'Pauza',
        '<p class="lead">' +
          Xe(B) +
          '</p>' +
          I.settings() +
          nd('close', 'Nastavi') +
          '<div class="links">' +
          Ld('help', 'Uputstvo', 'gamepad') +
          Ld('restart', 'Ispo\u010Detka', 'restart') +
          Ld('home', 'Meni', 'home') +
          '</div>',
      ));
  };
  function n1() {
    Ad();
    let d = B.end === 'won',
      e = ad(B),
      a = fa(B),
      t = B.mode === 'campaign',
      i = B.level === id.length - 1,
      r = B.mode === 'frontier' && B.now > td.record;
    (dt(td, B), wd(ce, td), wd(ce + ':battle', null), (g = null), I.sound.finish(d));
    let n = d ? (t && i ? 'Pohod je zavr\u0161en!' : 'Pobjeda!') : r ? 'Novi rekord!' : 'Tabor je pao',
      L = d && t ? Re(a) : '',
      s =
        t && d
          ? a === 3
            ? 'Sve tri zvjezdice!'
            : (ie(B) < 70 ? 'Sa\u010Duvaj 70% tabora. ' : '') +
              (pe(B.now, e.par) ? '' : 'Zavr\u0161i za ' + $d(e.par) + '.')
          : d
            ? 'Spreman si za pohod.'
            : B.mode === 'frontier'
              ? 'Najbolje vrijeme \xB7 ' + $d(td.record)
              : e.hint;
    I.sheet(
      e.name + ' \xB7 ' + e.title,
      n,
      L +
        '<div class="stats"><div><b>' +
        $d(B.now) +
        '</b>Vrijeme</div><div><b>' +
        ie(B) +
        '%</b>Tabor</div><div><b>' +
        B.fallen +
        '</b>Pobjede</div></div><p class="minor">' +
        s +
        '</p>' +
        nd(
          d ? (i || !t ? 'campaign' : 'next') : 'again',
          d ? (i || !t ? 'Pohod' : 'Dalje') : 'Ponovi',
          d ? (i || !t ? 'map' : 'next') : 'restart',
        ) +
        '<div class="links">' +
        (d ? Ld('again', 'Ponovi', 'restart') : '') +
        (!d || (t && !i) ? Ld('campaign', 'Karta', 'map') : '') +
        Ld('home', 'Meni', 'home') +
        '</div>',
      null,
    );
  }
  I.action = (d) => {
    if (d === 'play') g ? St(g) : td.stars.every(Boolean) ? Qa() : Kd(_d(td));
    else if (d === 'campaign') Qa();
    else if (d.startsWith('chapter-')) t1(+d.slice(8));
    else if (d.startsWith('start-')) Kd(+d.slice(6));
    else if (d === 'next') Kd(B.level + 1);
    else if (d === 'free') Mt();
    else if (d.startsWith('try-')) {
      let e = d.slice(4);
      g
        ? I.sheet(
            Od(0, e).title,
            'Nova bitka?',
            '<p class="lead">Nova bitka zamijeni\u0107e nezavr\u0161enu.</p>' +
              nd('new-' + e, 'Kreni') +
              Ld('play', 'Nastavi staru', 'prev'),
            Mt,
          )
        : Kd(0, e);
    } else
      d.startsWith('new-')
        ? Kd(0, d.slice(4))
        : d === 'help'
          ? i1()
          : d === 'home'
            ? I.home(!!g)
            : d === 'pause'
              ? I.pause()
              : d === 'speed'
                ? ((I.speed = I.speed === 1 ? 2 : 1), Nd())
                : d === 'goal'
                  ? r1()
                  : d === 'restart'
                    ? I.sheet(
                        ad(B).name,
                        'Kreni ispo\u010Detka?',
                        '<p class="lead">Izgubi\u0107e\u0161 napredak u ovoj bici.</p>' +
                          nd('again', 'Ponovi', 'restart') +
                          Ld('close', 'Nazad', 'prev'),
                        I.pause,
                      )
                    : d === 'again'
                      ? Kd(B.level, B.mode)
                      : d.startsWith('card-')
                        ? Ea(d.slice(5))
                        : d === 'send-0' || d === 'send-1'
                          ? fe(d === 'send-0' ? 0 : 1)
                          : d === 'rally' && Zt();
  };
  g && (Y('.start').innerHTML = nd('play', 'Nastavi'));
  ja(I.app);
  I.start();
})();
