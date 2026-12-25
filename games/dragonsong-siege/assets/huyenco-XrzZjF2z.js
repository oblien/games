const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      'assets/foundry-BHUEpOLs.js',
      'assets/three.module-DmVVhVvg.js',
      'assets/field-PjvKIDgU.js',
      'assets/changbaiLook-BCefswYW.js',
      'assets/cinderAssets-BjOfoaHH.js',
      'assets/toon-mYFpz2Z5.js',
    ]),
) => i.map((i) => d[i]);
import { _ as gs } from './preload-helper-ckwbz45p.js';
import {
  e as r0,
  B as So,
  X as un,
  ad as ko,
  T as Lt,
  c as nt,
  aU as Zt,
  d as Ut,
  b as ut,
  i as ws,
  aG as bs,
  E as Ms,
  G as l0,
  aw as jn,
  I as Oe,
  a as qt,
  M as te,
  P as po,
  u as vs,
  V as Mt,
  g as _t,
  aZ as ys,
  a_ as xa,
  k as Ae,
  l as oe,
  j as Ot,
  Q as Ve,
  n as ga,
  S as hn,
  v as wa,
  A as $0,
  Y as ba,
  C as e0,
  D as Ss,
  ae as Xn,
  h as Zn,
  F as ks,
  R as zs,
  t as Z0,
  as as Cs,
  N as Ma,
  q as q0,
  U as va,
  r as ya,
  o as Ps,
  p as As,
  O as Ts,
  W as Ls,
  s as Rs,
  x as _s,
  y as Ds,
  z as Fs,
  H as Is,
  J as Os,
  K as Gs,
  Z as Es,
} from './three.module-DmVVhVvg.js';
import { m as Sa, a as $s, s as Ws } from './mergeScenery-DRBigSk7.js';
import { i as ze, g as ka, r as pe, f as pn, t as Go, o as at, a as le, d as Hs } from './toon-mYFpz2Z5.js';
import { m as za } from './resolve-C556_1NC.js';
import {
  al as Bs,
  am as Us,
  ai as Je,
  aa as Ye,
  ae as Xt,
  ag as Ca,
  Q as Qe,
  ah as o0,
  C as to,
  ad as Pa,
  af as Aa,
  aj as Ns,
  ak as js,
  M as Xs,
  ab as Zs,
  an as qs,
  ac as ee,
  g as Ks,
} from './map-BTntZ7Ml.js';
import { b as Vs } from './slidingPaths-D0BDbZor.js';
import { l as Ys } from './field-PjvKIDgU.js';
import { c as Js } from './changbaiLook-BCefswYW.js';
import './cinderAssets-BjOfoaHH.js';
function qn({ mergeGeos: t, mat4: r }, e) {
  const A = [],
    v = e ? 7 : 11,
    y = (O, H, st, N, xt) => A.push({ g: O, c: H, m: r(st, xt, N) }),
    m = new r0(1, e ? 6 : 9, e ? 4 : 6),
    R = new r0(1, 6, 4),
    f = (O, H, st, N) => y(Math.max(...H) < 0.17 ? R : m, st, O, H, N),
    b = new So();
  function P(O, H, st, N) {
    const xt = new un(
      O.map(([et, it]) => new ko(et, it)),
      v,
    );
    y(xt, H, st, 1, N);
  }
  function L(O, H, st, N) {
    y(new Lt(H, st, e ? 3 : 4, v), N, O);
  }
  (P(
    [
      [0.78, 0],
      [0.78, 0.075],
      [0.68, 0.14],
      [0.68, 0.21],
      [0, 0.21],
    ],
    5589058,
  ),
    P(
      [
        [0.74, 0.099],
        [0.76, 0.14],
        [0.76, 0.176],
        [0.71, 0.19],
      ],
      15247183,
    ),
    f([0, 0.54, -0.07], [0.576, 0.414, 0.603], 3887436),
    f([0, 0.81, 0.26], [0.54, 0.321, 0.457], 6912361, [-0.1, 0, 0]),
    f([0, 0.619, 0.429], [0.429, 0.187, 0.313], 12163440),
    f([0, 0.728, 0.532], [0.436, 0.056, 0.22], 2168865),
    f([0, 0.81, 0.506], [0.46, 0.105, 0.26], 6912361));
  for (const O of [-1, 1]) {
    if (
      (f([O * 0.48, 0.447, -0.237], [0.247, 0.279, 0.392], 6912361, [0.07, -O * 0.58, 0]),
      f([O * 0.41, 0.437, 0.274], [0.146, 0.301, 0.128], 3887436, [0.29, 0, -O * 0.18]),
      f([O * 0.424, 0.267, 0.43], [0.183, 0.068, 0.176], 6912361),
      !e)
    )
      for (let H = -1; H <= 1; H++)
        f([O * 0.427 + H * 0.081, 0.25, 0.568], [0.037, 0.031, 0.117], 12163440, [0, H * 0.3, 0]);
    if (
      (f([O * 0.303, 1.031, 0.375], [0.19, 0.177, 0.184], 3887436),
      f([O * 0.303, 1.044, 0.49], [0.146, 0.119, 0.104], 15247183),
      f([O * 0.303, 1.048, 0.568], [0.099, 0.049, 0.042], 2168865),
      y(b, 10311476, [O * 0.322, 1.179, 0.398], [0.357, 0.076, 0.28], [0.15, 0, O * 0.18]),
      !e)
    ) {
      f([O * 0.152, 0.889, 0.672], [0.04, 0.029, 0.047], 3287084);
      for (let H = 0; H < 4; H++)
        f([O * 0.22, 0.896 - H * 0.066, -0.151 - H * 0.105], [0.055, 0.053, 0.069], 10311476);
    }
  }
  (P(
    [
      [0.13, -0.021],
      [0.18, 0],
      [0.171, 0.036],
      [0, 0.036],
    ],
    15247183,
    [0, 0.674, 0.763],
    [Math.PI / 2, 0, 0],
  ),
    y(b, 3287084, [0, 0.671, 0.8], [0.114, 0.114, 0.022]),
    e || L([0, 0.674, 0.806], 0.139, 0.009, 10311476));
  const F = t(A);
  ((A.length = 0),
    P(
      [
        [0.62, 0.02],
        [0.69, 0.09],
        [0.69, 0.23],
        [0.558, 0.31],
        [0.445, 0.39],
        [0.42, 0.66],
        [0.3, 0.79],
        [0.29, 2.1],
        [0.47, 2.2],
        [0.47, 2.61],
        [0, 2.61],
      ],
      5589058,
    ));
  for (const O of [0.21, 0.62, 2.19]) {
    const H = O < 0.4 ? 0.693 : 0.495;
    P(
      [
        [H, O],
        [H, O + 0.069],
        [H - 0.052, O + 0.09],
      ],
      15247183,
    );
  }
  const D = [Math.PI / 2, 0, 0];
  (P(
    [
      [0, -0.46],
      [0.76, -0.41],
      [0.87, -0.27],
      [0.87, 0.23],
      [0.75, 0.33],
      [0, 0.34],
    ],
    10311476,
    [0, 3.06, 0],
    D,
  ),
    L([0, 3.06, 0.32], 0.706, 0.069, 15247183));
  for (let O = 0; O < 12; O++) {
    const H = (Math.PI * O) / 6,
      st = Math.sin(H),
      N = Math.cos(H);
    (y(b, 12163440, [st * 0.85, 3.06 + N * 0.85, 0], [0.24, 0.239, 0.427], [0, 0, -H]),
      e || f([st * 0.58, 3.06 + N * 0.58, 0.348], [0.064, 0.064, 0.068], 15247183));
  }
  return (
    P(
      [
        [0.485, 0],
        [0.401, 0.186],
        [0.301, 0.61],
        [0.393, 0.69],
        [0.39, 0.84],
        [0.28, 0.897],
      ],
      10311476,
      [0, 3.06, 0.29],
      D,
    ),
    L([0, 3.06, 1.136], 0.339, 0.06, 15247183),
    P(
      [
        [0.283, 0.896],
        [0.273, 0.48],
        [0, 0.478],
      ],
      2168865,
      [0, 3.06, 0.29],
      D,
    ),
    { toad: F, outlet: t(A) }
  );
}
const $t = 2 * Math.PI,
  me = '#bd8c52',
  Uo = '#774829',
  ao = '#f7ce87',
  mn = '#e59348',
  so = '#1d0d09';
function ie(t, r, e, n, o) {
  ((t.fillStyle = o), t.beginPath(), t.arc(r, e, n, 0, $t), t.fill());
}
function xe(t, r, e, n) {
  ((t.strokeStyle = n), (t.lineWidth = e), t.beginPath(), t.arc(0, 0, r, 0, $t), t.stroke());
}
function vo(t, r, e, n, o) {
  ((t.fillStyle = o), t.beginPath());
  for (let l = 0; l < 8; l++) {
    const i = l % 2 ? n * 0.26 : n;
    t.lineTo(r + i * Math.cos((l * $t) / 8), e + i * Math.sin((l * $t) / 8));
  }
  (t.closePath(), t.fill());
}
function Se(t, r, e, n = 1.4) {
  const o = new Path2D(r);
  ((t.fillStyle = e), t.fill(o), (t.strokeStyle = me), (t.lineWidth = n), t.stroke(o));
}
function Ta(t, r) {
  if ((t.save(), r === 0))
    for (const e of ['#be5634', '#d5a979'])
      (Se(
        t,
        'M-29 -17 Q-25 -38 1 -30 Q25 -23 20 3 Q19 14 32 19 L23 17 L16 27 Q12 19 16 6 Q20 -13 -1 -11 Q-16 -6 -29 -17Z',
        e,
      ),
        Se(t, 'M-4 -17 Q10 -9 3 0 Q1 -8 -12 -12Z', Uo),
        ie(t, -19, -19, 2.6, so),
        t.rotate(Math.PI));
  else if (r === 1)
    (Se(t, 'M9 -33 A33 33 0 1 0 30 14 C0 32 -21 -16 9 -33Z', me),
      vo(t, 11, -6, 14, ao),
      vo(t, 29, -19, 6, mn),
      Se(t, 'M-41 19 Q-35 14 -27 14 Q-21 5 -14 12 C-2 -6 15 14 3 15 Q16 19 31 17 Q10 27 -41 19Z', '#904725'));
  else if (r === 2)
    (Se(
      t,
      'M-5 7 Q-27 -3 -31 -35 Q-12 -28 -5 -17 L-4 -23 L5 1 M3 7 Q19 5 38 26 L26 25 L30 30 Q2 29 -9 14Z',
      '#c98e53',
    ),
      Se(
        t,
        'M-36 31 L-19 9 Q-12 -3 4 -5 C25 -7 3 -28 25 -29 L40 -26 L25 -23 C14 -23 30 -3 7 3 Q-2 14 -14 15Z',
        '#e3be86',
      ),
      ie(t, 22, -28, 3.6, '#e9623f'));
  else {
    for (let e = 0; e < 8; e++)
      (t.rotate($t / 8),
        Se(t, 'M0 -6 C-19 -22 -7 -25 0 -40 C7 -25 19 -22 0 -6Z', e % 2 ? '#873e24' : '#b77141'),
        vo(t, 0, -23, 5, ao));
    (ie(t, 0, 0, 9, Uo), ie(t, 0, 0, 6, me));
  }
  t.restore();
}
function xn(t, r, e, n, o) {
  (t.save(), t.translate(r, e), t.scale(n / 256, n / 256));
  for (let l = 0; l < 420; l++) {
    const i = 1 + 32 * o() ** 4,
      a = o() * 256,
      c = o() * 256;
    ((t.fillStyle = o() < 0.55 ? 'rgba(14,6,3,0.08)' : 'rgba(205,143,82,0.053)'),
      t.beginPath(),
      t.ellipse(a, c, i, i * 0.56, -0.6, 0, $t),
      t.fill());
  }
  for (let l = 0; l < 15; l++) {
    let i = o() * 300 - 40,
      a = o() * 280;
    ((t.strokeStyle = l % 2 ? '#1f0d0725' : '#ffc98921'),
      (t.lineWidth = 0.35 + o()),
      t.beginPath(),
      t.moveTo(i, a));
    for (let c = 0; c < 14; c++) t.lineTo((i += o() * 7), (a -= o() * 11 - 3));
    t.stroke();
  }
  for (let l = 0; l < 1400; l++)
    ((t.fillStyle = l % 3 ? '#19090530' : '#f1e0b82b'),
      t.fillRect(o() * 256, o() * 256, o() * 3.1, 0.4 + o()));
  t.restore();
}
function Qs(t, r, e) {
  const n = t.createRadialGradient(104, 92, 6, 128, 128, 159);
  (n.addColorStop(0, ['#61402a', '#573322', '#593225', '#543420'][r]),
    n.addColorStop(0.73, ['#3a2117', '#341d12', '#401f13', '#372115'][r]),
    n.addColorStop(1, '#1b0d09'),
    t.save(),
    (t.globalAlpha = 0.43),
    (t.fillStyle = n),
    t.fillRect(0, 0, 256, 256),
    xn(t, 0, 0, 256, e),
    t.restore(),
    t.save(),
    t.translate(128, 128),
    (t.globalAlpha = 0.61));
  const o = t.createLinearGradient(-105, -122, 94, 127);
  ['#805937', '#f2c27e', '#947148', '#aa6236', '#c79851', '#755334'].forEach((l, i) =>
    o.addColorStop(i / 5, l),
  );
  for (const [l, i, a] of [
    [126, 7, so],
    [122, 2, o],
    [115, 6, '#1d0d08'],
    [115, 2, o],
    [108, 1, '#c3965e91'],
  ])
    ((t.strokeStyle = a), (t.lineWidth = i), t.strokeRect(-l, -l, 2 * l, 2 * l));
  for (let l = 0; l < 4; l++) {
    (t.rotate($t / 4), Se(t, 'M-115 -115 H-54 L-78 -109 L-109 -78 L-115 -54Z', '#5a2c17'));
    for (let i = 0; i < 2; i++)
      (t.save(),
        i && t.transform(0, 1, 1, 0, 0, 0),
        (t.strokeStyle = o),
        (t.lineWidth = 2.2),
        t.stroke(
          new Path2D(
            'M-100 -96 L-82 -96 L-82 -104 L-89 -104 L-89 -100 M-84 -88 C-51 -90 -81 -113 -70 -104 Q-54 -91 -42 -104',
          ),
        ),
        t.restore());
    (ie(t, -104, -104, 6.2, so),
      ie(t, -104, -104, 4.3, o),
      ie(t, -105, -106, 1.8, ao),
      Se(t, 'M-20 -115 L0 -107 L20 -115 L0 -121Z', Uo),
      ie(t, 0, -115, 3.2, mn),
      t.save(),
      (t.globalAlpha = 0.16),
      (t.strokeStyle = me),
      (t.lineWidth = 1.1),
      t.stroke(new Path2D('M-73 -72 Q-23 -104 29 -71 Q43 -63 76 -76')));
    for (let i = 0; i < 7; i++) vo(t, -69 + 20 * i, -78 + 8 * Math.sin(i + r), i === r ? 7 : 3, ao);
    t.restore();
  }
  ((t.globalAlpha = 0.42),
    t.scale(0.82, 0.82),
    ie(t, 0, 0, 54, '#29130b'),
    xe(t, 59, 1, '#bd8c56'),
    xe(t, 54, 6, so),
    xe(t, 55, 2.8, o),
    xe(t, 48, 1.2, me));
  for (let l = 0; l < 32; l++)
    (t.rotate($t / 32), l % 8 ? ((t.fillStyle = me), t.fillRect(-1, 50, 2, 3)) : vo(t, 0, 58, 9, ao));
  (Ta(t, r), t.restore());
  for (let l = 0; l < 160; l++)
    ((t.fillStyle = '#2c0e054a'), t.fillRect(e() * 256, e() * 256, 1 + e() * 6, 1 + e()));
}
function tr(t, r) {
  (t.save(), t.scale(r, r), (t.globalAlpha = 0.74));
  for (const [e, n, o] of [
    [14.9, 1.2, so],
    [15.6, 0.16, me],
    [17.9, 3.6, '#25120e'],
    [18, 3.1, '#4a2819'],
    [20.85, 1.4, so],
    [20.14, 0.12, me],
    [21.66, 0.18, me],
  ])
    xe(t, e, n, o);
  for (let e = 0; e < 144; e++)
    (t.rotate($t / 144),
      (t.fillStyle = e % 3 === 0 ? ao : Uo),
      t.fillRect(-0.06, 20.4, 0.12, e % 3 === 0 ? 0.95 : 0.48));
  for (let e = 0; e < 4; e++) {
    t.rotate($t / 4);
    for (const n of [-1, 1]) {
      (t.save(), t.rotate($t / 8 + (n * $t) / 18));
      for (const o of [-1, 1])
        (t.save(), t.rotate(o * 0.134), vo(t, 0, 17.9, 0.59, mn), ie(t, 0, 17.9, 0.14, ao), t.restore());
      (t.translate(0, 17.9),
        t.scale(0.031, 0.031),
        ie(t, 0, 0, 51, so),
        xe(t, 49, 4, me),
        xe(t, 55, 1.5, Uo),
        Ta(t, (e + (n > 0 ? 1 : 0)) % 4),
        t.restore());
    }
  }
  t.restore();
}
function er(t, r) {
  const e = t.createLinearGradient(0, 0, 0, 256);
  (e.addColorStop(0, '#26140e'),
    e.addColorStop(0.64, '#996342'),
    e.addColorStop(1, '#402518'),
    (t.fillStyle = e),
    t.fillRect(0, 0, 1024, 256));
  for (let l = 0; l < 2; l++) {
    ((t.fillStyle = l ? '#513021' : '#794832'), t.beginPath(), t.moveTo(0, 256));
    for (let i = 0; i <= 128; i++) {
      const a =
        112 +
        l * 39 +
        30 * Math.cos((i * $t) / 32) +
        22 * Math.sin((i * $t) / 64) +
        8 * Math.cos((i * $t) / 8);
      t.lineTo(i * 8, a + (i && i < 128 ? r() * 11 : 0));
    }
    (t.lineTo(1024, 256), t.fill());
  }
  function n(l, i, a) {
    const c = t.createRadialGradient(l, i, 0, l, i, a);
    (c.addColorStop(0, '#ffc673bb'),
      c.addColorStop(0.17, '#e9884266'),
      c.addColorStop(1, '#e9773200'),
      (t.fillStyle = c),
      t.fillRect(l - a, i - a, 2 * a, 2 * a),
      (t.fillStyle = '#ffda91'),
      t.fillRect(l - a * 0.046, i - a * 0.09, a * 0.092, a * 0.18));
  }
  for (let l = 0; l < 8; l++) {
    const i = l * 128 + 64,
      a = 186 + r() * 24;
    ((t.fillStyle = '#331a10'),
      t.fillRect(i - 36, a, 72, 78),
      t.beginPath(),
      t.moveTo(i - 54, a - 5),
      t.quadraticCurveTo(i - 22, a + 4, i, a - 32),
      t.quadraticCurveTo(i + 22, a + 4, i + 54, a - 5),
      t.lineTo(i + 36, a + 7),
      t.lineTo(i - 36, a + 7),
      t.closePath(),
      t.fill());
    for (let c = -2; c <= 2; c++) r() > 0.28 && n(i + c * 12, a + 14, 18);
  }
  for (const [l, i, a] of [
    [141, 132, 81],
    [241, 75, 33],
    [585, 171, 58],
    [707, 103, 92],
    [874, 177, 78],
  ]) {
    (t.save(),
      t.translate(l, i),
      t.scale(a, a),
      xe(t, 0.92, 0.12, '#2d180f'),
      xe(t, 0.78, 0.03, '#54311c'),
      xe(t, 0.26, 0.12, '#2d180f'),
      (t.fillStyle = '#2d180f'));
    for (let c = 0; c < 32; c++)
      (t.rotate($t / 32),
        t.fillRect(-0.055, 0.95, 0.11, 0.12),
        c % 4 === 0 && t.fillRect(-0.035, 0.25, 0.07, 0.65));
    t.restore();
  }
  for (let l = 0; l < 4; l++) {
    const i = l * 256;
    ((t.lineWidth = 3),
      (t.strokeStyle = '#230e09'),
      t.beginPath(),
      t.moveTo(i, 52),
      t.quadraticCurveTo(i + 112, 222, i + 256, 32),
      t.stroke());
    for (const [a, c] of [
      [44, 168],
      [202, 127],
    ])
      ((t.fillStyle = '#2a120b'),
        t.fillRect(i + a - 1, 0, 2, c),
        t.fillRect(i + a - 6, c - 7, 12, 14),
        n(i + a, c, 39));
    ((t.fillStyle = '#27120c'),
      t.beginPath(),
      t.moveTo(i, 0),
      t.lineTo(i + 256, 0),
      t.lineTo(i + 256, 164),
      t.bezierCurveTo(i + 255, 6, i + 1, 6, i, 164),
      t.fill(),
      t.fillRect(i, 92, 18, 164),
      t.fillRect(i + 238, 92, 18, 164));
    for (const a of [90, 101, 201, 219])
      ((t.fillStyle = '#5b3624'), t.fillRect(i, a, 22, 5), t.fillRect(i + 234, a, 22, 5));
    n(i + 9, 147, 27);
  }
  const o = t.createLinearGradient(0, 0, 0, 256);
  (o.addColorStop(0, '#321d1600'),
    o.addColorStop(0.18, '#321d16ff'),
    o.addColorStop(0.66, '#321d16ef'),
    o.addColorStop(0.93, '#321d1650'),
    o.addColorStop(1, '#321d1600'),
    (t.globalCompositeOperation = 'destination-in'),
    (t.fillStyle = o),
    t.fillRect(0, 0, 1024, 256));
}
const ce = Math.PI * 2,
  Kn = '#dfb66f',
  K0 = '#0c1214';
function Wo(t, r, e, n) {
  ((t.strokeStyle = n), (t.lineWidth = e), t.beginPath(), t.arc(0, 0, r, 0, ce), t.stroke());
}
function La(t, r, e, n) {
  const o = r.width / 2,
    l = r.height / 2;
  (t.save(),
    t.beginPath(),
    t.arc(0, 0, n, 0, ce),
    t.clip(),
    t.drawImage(r, (e % 2) * o, (e >> 1) * l, o, l, -n, -n, 2 * n, 2 * n),
    t.restore(),
    Wo(t, n, 2.7, K0),
    Wo(t, n - 1.8, 1, '#ae834d'));
}
function or(t, r, e) {
  const { slate: n, bronze: o } = r;
  (t.save(),
    t.drawImage(o, 0, 0, 256, 256),
    (t.fillStyle = '#08191b78'),
    t.fillRect(0, 0, 256, 256),
    t.translate(128, 128),
    t.save());
  const l = new Path2D('M-110 -68 L-68 -110 H68 L110 -68 V68 L68 110 H-68 L-110 68 Z');
  (t.clip(l),
    t.drawImage(
      n,
      (e % 2) * n.width * 0.34,
      (e >> 1) * n.height * 0.34,
      n.width * 0.66,
      n.height * 0.66,
      -111,
      -111,
      222,
      222,
    ));
  const i = t.createRadialGradient(0, 0, 70, 0, 0, 128);
  (i.addColorStop(0, '#10242910'),
    i.addColorStop(1, '#071015be'),
    (t.fillStyle = i),
    t.fillRect(-128, -128, 256, 256),
    t.restore(),
    (t.strokeStyle = K0),
    (t.lineWidth = 4),
    t.stroke(l),
    (t.strokeStyle = '#b28a54'),
    (t.lineWidth = 0.9),
    t.stroke(l));
  for (const [a, c, x] of [
    [127, 5, '#0e1518'],
    [123, 1, '#836340'],
    [120, 1.8, '#071318'],
    [118, 0.7, Kn],
  ])
    ((t.strokeStyle = x), (t.lineWidth = c), t.strokeRect(-a, -a, 2 * a, 2 * a));
  for (const [a, c, x] of [
    [93, 0.6, '#8e744992'],
    [89, 1, '#121716'],
    [75, 1.4, '#0d1115'],
    [72, 0.8, '#857055'],
  ])
    Wo(t, a, c, x);
  for (let a = 0; a < 4; ++a) {
    (t.rotate(ce / 4),
      (t.fillStyle = '#362819cb'),
      t.fill(new Path2D('M-114 -114 H-76 L-114 -76 Z')),
      (t.lineWidth = 1.6),
      (t.strokeStyle = '#b6905a'),
      t.stroke(new Path2D('M-111 -79 V-111 H-79 L-111 -79 Z M-96 -110 H-89 L-110 -89 V-96')),
      t.save(),
      t.translate(-103, -103),
      Wo(t, 5.8, 4.2, K0),
      Wo(t, 4.4, 2.9, '#876844'),
      (t.fillStyle = Kn),
      t.fillRect(-4, -4, 2, 2),
      t.restore());
    for (let c = -8; c <= 8; ++c)
      ((t.fillStyle = c % 4 ? '#ae894c8a' : '#d8a955'),
        t.fillRect(c * 7.6 - 0.52, -117, 1.04, c % 4 ? 2.2 : 5.5));
    (t.save(), t.rotate(-ce / 8));
    for (let c = 0; c < 24; ++c)
      (t.rotate(ce / 96),
        (t.fillStyle = c % 6 ? '#bda26769' : '#bb965d'),
        t.fillRect(-0.5, 75, 1, c % 6 ? 3 : 8));
    t.restore();
  }
  (La(t, r.seals, e, 69), t.restore());
}
function nr(t, r, e) {
  (t.save(), t.scale(e, e));
  for (let n = 0; n < 4; n++) {
    t.rotate(ce / 4);
    for (const o of [-1, 1])
      (t.save(),
        t.rotate(ce / 8 + (o * ce) / 18),
        t.translate(0, 17.9),
        t.scale(0.032, 0.032),
        La(t, r.seals, (n + (o > 0 ? 1 : 0)) % 4, 53),
        t.restore());
  }
  t.restore();
}
function ar(t, r) {
  const e = [{ g: new Lt(1, 0.048, 6, 48) }];
  for (let n = 0; n < 32; n++) {
    const o = (ce * n) / 32,
      l = (i, a) => r([Math.sin(o) * i, Math.cos(o) * i, 0], [0, 0, -o], a);
    n % 8 === 0
      ? (e.push({ g: new nt(0.112, 0.112, 0.102, 8).rotateX(Math.PI / 2), m: l(1), c: 10977379 }),
        e.push({ g: new Zt(0.083), m: l(1, [1, 1, 1.24]) }))
      : e.push({ g: new So(0.026, n % 4 ? 0.11 : 0.185, 0.106), m: l(0.987), c: 12433835 });
  }
  return t(e);
}
function sr(t, r, e) {
  const n = { cast: !1, outline: !1, min: 'mid' };
  for (let o = 0; o < 8; o++) {
    const l = ((o + 0.5) * ce) / 8,
      i = (a, c, x) => [Math.sin(l) * x + Math.cos(l) * a, c, Math.cos(l) * x - Math.sin(l) * a];
    for (let a = 0; a < 2; a++) {
      const c = 4.57 - a * 0.07;
      t(new Lt(0.292 + a * 0.074, a ? 0.018 : 0.033, 4, 20), a ? e.gold : e.bronze, i(0, 3.21, c), {
        ...n,
        rot: [0, l, 0],
      });
    }
    for (const a of [-1, 1])
      (r(i(a * 0.29, 3.21, 4.57), i(a * 0.32, 2.45, 4.38), 0.033, e.brass, n),
        r(i(a * 0.3, 2.45, 4.38), i(a * 0.24, 3.08, 2.32), 0.043, e.bronze, n),
        t(new Zt(0.081), e.gold, i(a * 0.29, 3.21, 4.57), n));
    (t(new Ut(0.079, 0.23, 5), e.gold, i(0, 3.59, 4.57), n),
      t(new Lt(0.39, 0.057, 5, 20), e.brass, i(0, 3.12, 0.73), { ...n, rot: [0, l + Math.PI / 2, 0] }),
      r(i(0, 3.18, 0.72), i(0, 3.42, 1.42), 0.049, e.bronze, n));
  }
}
function rr(t, r, e, n, o, l, i) {
  const a = { parent: t, cast: !1, outline: !1, min: 'mid' };
  for (const c of [-1, 1]) {
    const x = c * n,
      M = [x, r - 0.66, e - 0.44];
    (o(new Lt(0.535, 0.072, 5, 18), i.bronze, M, a),
      o(new Lt(0.411, 0.038, 4, 16), i.brass, M, a),
      o(new nt(0.124, 0.124, 0.22, 8), i.gold, M, { ...a, rot: [Math.PI / 2, 0, 0] }));
    for (let A = 0; A < 12; A++) {
      const v = (A * ce) / 12,
        y = (m) => [x + m * Math.cos(v), r - 0.66 + m * Math.sin(v), e - 0.44];
      (A % 2 === 0 && l(M, y(0.44), 0.032, i.brass, a),
        o(new So(0.14, 0.106, 0.106), i.gold, y(0.55), { ...a, rot: [0, 0, v] }));
    }
    for (let A = 0; A < 16; A++) {
      const v = A / 15,
        y = [c * (n - (0.56 + (n - 1.4) * v)), r - 0.64 - 0.9 * v * (1 - v), e - 0.43];
      o(new Lt(0.073, 0.016, 3, 7), A % 3 ? i.bronze : i.gold, y, {
        ...a,
        rot: [A % 2 ? 1.32 : 0, 0, c * 0.37 * (1 - 2 * v)],
        scale: [1.28, 0.74, 1],
      });
    }
    for (let A = 0; A < 3; A++)
      o(new nt(0.462, 0.426, 0.126, 8), A % 2 ? i.iron : i.brass, [x, 0.53 + A * 0.17, e], a);
  }
}
const yt = Math.PI * 2,
  Nt = Math.PI / 2,
  n0 = Math.SQRT1_2,
  Ra = 0.5,
  Bt = to - 0.4,
  Kt = Ca.a,
  i0 = Ca.r,
  V0 = Math.sqrt(i0 * i0 - Kt * Kt),
  Y0 = V0 - Kt,
  J0 = Kt + o0 * n0 - 0.2,
  Q0 = to / 2,
  Ze = Pa.map(([t, r]) => [1, 2, 3, 4].map((e) => [Qe + t * e, Qe + r * e])),
  It = (t) => (t - Qe) * to,
  _a = (t, r, e) => (t < r ? r : t > e ? e : t),
  Yo = (t, r, e) => {
    const n = _a((e - t) / (r - t), 0, 1);
    return n * n * (3 - 2 * n);
  },
  W0 = (t, r, e) => t + (r - t) * e,
  he = { a: 4.72, r: 6.6, top: 0.12 },
  a0 = 64,
  Vn = a0 + 4 * Xt + 12,
  Yn = 12,
  Eo = new ut(1, 0.42, 0.11),
  Da = [1, 0.86, 1.1, 0.8, 0.94],
  lr = (t) => {
    let r = 0;
    for (let e = 0; e < t.length; e++) {
      const n = t[e],
        o = t[(e + 1) % t.length];
      r += n[0] * o[1] - o[0] * n[1];
    }
    return r / 2;
  };
function H0(t, r, e, n = Ra) {
  lr(t) < 0 && (t = t.slice().reverse());
  const o = [],
    l = [],
    i = [],
    a = [],
    c = (f, b, P, L, F, D) => {
      const O = b[0] - f[0],
        H = b[1] - f[1],
        st = b[2] - f[2],
        N = P[0] - f[0],
        xt = P[1] - f[1],
        et = P[2] - f[2],
        it = H * et - st * xt,
        ht = st * N - O * et,
        vt = O * xt - H * N,
        wt = it * L[0] + ht * L[1] + vt * L[2] < 0,
        bt = wt ? [f, P, b] : [f, b, P],
        pt = wt ? [F[0], F[2], F[1]] : F;
      for (let Dt = 0; Dt < 3; Dt++) (o.push(...bt[Dt]), l.push(...L), i.push(...pt[Dt]), a.push(D));
    },
    x = xa.triangulateShape(
      t.map(([f, b]) => new ko(f, b)),
      [],
    );
  for (const [f, b, P] of x) {
    const L = t[f],
      F = t[b],
      D = t[P];
    c([L[0], 0, L[1]], [F[0], 0, F[1]], [D[0], 0, D[1]], [0, 1, 0], [r(...L), r(...F), r(...D)], 1);
  }
  const [M, A, v, y] = e;
  let m = 0;
  for (let f = 0; f < t.length; f++) {
    const b = t[f],
      P = t[(f + 1) % t.length],
      L = P[0] - b[0],
      F = P[1] - b[1],
      D = Math.hypot(L, F);
    if (D < 1e-6) continue;
    const O = [F / D, 0, -L / D],
      H = M + ((m % 4) / 4) * (v - M),
      st = M + (((m % 4) + Math.min(1, D / 4)) / 4) * (v - M);
    m += D;
    const N = [b[0], 0, b[1]],
      xt = [P[0], 0, P[1]],
      et = [P[0], -n, P[1]],
      it = [b[0], -n, b[1]];
    (c(
      N,
      xt,
      et,
      O,
      [
        [H, A],
        [st, A],
        [st, y],
      ],
      0,
    ),
      c(
        N,
        et,
        it,
        O,
        [
          [H, A],
          [st, y],
          [H, y],
        ],
        0,
      ));
  }
  const R = new Ae();
  return (
    R.setAttribute('position', new oe(o, 3)),
    R.setAttribute('normal', new oe(l, 3)),
    R.setAttribute('uv', new oe(i, 2)),
    R.setAttribute('aTop', new oe(a, 1)),
    R.computeBoundingSphere(),
    R
  );
}
const yo = (t, r, e, n) =>
    Array.from({ length: n + 1 }, (o, l) => {
      const i = r + ((e - r) * l) / n;
      return [Math.cos(i) * t, Math.sin(i) * t];
    }),
  ir = (t) => [[Kt, Kt], ...yo(i0, Math.atan2(Kt, V0), Math.atan2(V0, Kt), t)];
function cr(t) {
  const [r, e] = Aa,
    n = Q0,
    o = J0,
    l = Math.sqrt(r * r - n * n),
    i = Math.sqrt(e * e - n * n),
    a = Math.sqrt(e * e - o * o);
  return [
    ...yo(r, Math.atan2(l, n), Math.atan2(n, l), t),
    ...yo(e, Math.atan2(n, i), Math.atan2(o, a), Math.ceil(t / 3)),
    [o, o],
    ...yo(e, Math.atan2(a, o), Math.atan2(i, n), Math.ceil(t / 3)),
  ];
}
function Fa(t = 6) {
  const { a: r, r: e } = he,
    n = Math.sqrt(e * e - r * r),
    o = [];
  for (let l = 0; l < 4; l++) {
    const i = [[r, -n], ...yo(e, Math.atan2(-n, r) + 0, Math.atan2(-r, n), t).slice(1, -1), [n, -r]];
    for (const [a, c] of i) o.push(Je(a, c, l * Nt));
  }
  return o;
}
const Jn = Fa;
function c0(t = 22, r = 0.45) {
  const e = new ws(),
    n = 0.9,
    o = 1;
  for (let i = 0; i < t; i++) {
    const a = (i / t) * yt,
      c = yt / t;
    [
      [n, a],
      [n, a + c * 0.18],
      [o, a + c * 0.3],
      [o, a + c * 0.7],
      [n, a + c * 0.82],
    ].forEach(([M, A], v) =>
      i === 0 && v === 0
        ? e.moveTo(Math.cos(A) * M, Math.sin(A) * M)
        : e.lineTo(Math.cos(A) * M, Math.sin(A) * M),
    );
  }
  e.closePath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * yt + 0.16,
      c = ((i + 1) / 6) * yt - 0.16,
      x = new bs();
    (x.absarc(0, 0, 0.72, a, c, !1), x.absarc(0, 0, 0.3, c, a, !0), x.closePath(), e.holes.push(x));
  }
  const l = new Ms(e, { depth: r, bevelEnabled: !1, curveSegments: 3 });
  return (l.rotateX(-Math.PI / 2), l.translate(0, -r, 0), l);
}
const gn = (t, r) => {
  const e = document.createElement('canvas');
  return ((e.width = t), (e.height = r), e);
};
function wn(t) {
  const r = new ga(t);
  return ((r.colorSpace = hn), (r.anisotropy = 4), r);
}
const Qn = ['#452819', '#341d13', '#472418', '#392216'],
  Ge = 'rgba(209,146,74,0.75)',
  Ia = 'rgba(231,166,89,0.83)',
  mo = 'rgba(187,130,71,0.43)';
function ta(t, r, e, n, o, l) {
  ((t.fillStyle = o), t.fillRect(0, 0, r, e));
  for (let i = 0; i < n; i++)
    ((t.fillStyle = `rgba(${l() < 0.5 ? '0,0,0' : '96,58,30'},${0.04 + l() * 0.1})`),
      t.fillRect(0, (i * e) / n, r, e / n));
  for (let i = 0; i < n; i++)
    for (let a = 0; a < 3; a++) {
      const c = ((i + 0.2 + l() * 0.6) * e) / n;
      ((t.strokeStyle = `rgba(${l() < 0.5 ? '120,74,40' : '10,4,2'},${0.06 + l() * 0.06})`),
        (t.lineWidth = 2 + l() * 4),
        t.beginPath(),
        t.moveTo(-4, c),
        t.bezierCurveTo(
          r * 0.35,
          c + (l() - 0.5) * 10,
          r * 0.65,
          c + (l() - 0.5) * 10,
          r + 4,
          c + (l() - 0.5) * 6,
        ),
        t.stroke());
    }
  for (let i = 0; i < n * 9; i++) {
    const a = l() * e;
    ((t.strokeStyle = `rgba(214,160,100,${0.035 + l() * 0.06})`),
      (t.lineWidth = 0.5 + l() * 1),
      t.beginPath(),
      t.moveTo(-4, a),
      t.bezierCurveTo(r * 0.3, a + (l() - 0.5) * 6, r * 0.7, a + (l() - 0.5) * 6, r + 4, a + (l() - 0.5) * 4),
      t.stroke());
  }
  for (let i = 0; i < n * 2; i++) {
    const a = l() * r,
      c = l() * e;
    ((t.strokeStyle = 'rgba(20,10,4,0.16)'),
      (t.lineWidth = 1),
      t.beginPath(),
      t.ellipse(a, c, 4 + l() * 6, 1.5 + l() * 2, 0, 0, yt),
      t.stroke());
  }
  t.fillStyle = 'rgba(0,0,0,0.5)';
  for (let i = 1; i < n; i++) t.fillRect(0, (i * e) / n - 0.9, r, 1.8);
  t.fillStyle = 'rgba(150,100,60,0.08)';
  for (let i = 1; i < n; i++) t.fillRect(0, (i * e) / n + 0.9, r, 1);
}
function Oa(t, r, e, n, o) {
  const l = t.createLinearGradient(0, e, 0, e + o);
  (l.addColorStop(0, '#6e5230'),
    l.addColorStop(0.1, '#2c1a10'),
    l.addColorStop(0.5, '#1c100a'),
    l.addColorStop(1, '#0e0806'),
    (t.fillStyle = l),
    t.fillRect(r, e, n, o));
}
const fr = [7, 0, 1, 6, 2, 5, 4, 3],
  Ke = 1024,
  f0 = 256 / Ke,
  go = [0.02, 0.02 + 0, 0.23, 0.23];
function dr(t, r) {
  const e = t && r ? 2 : 1,
    n = gn(Ke * e, Ke * e),
    o = n.getContext('2d'),
    l = pe(9311);
  o.scale(e, e);
  const i = 256;
  for (let c = 0; c < 4; c++)
    (o.save(),
      o.translate(c * i, 0),
      o.beginPath(),
      o.rect(0, 0, i, i),
      o.clip(),
      t ? or(o, t, c) : (ta(o, i, i, 5, Qn[c], l), Qs(o, c, l)),
      o.restore());
  const a = i / Y0;
  for (let c = 0; c < 8; c++) {
    const x = (c % 4) * i,
      M = i + Math.floor(c / 4) * i,
      A = c === 0 ? '#5a1d14' : c === 6 ? '#173a33' : null;
    (o.save(),
      o.translate(x, M),
      o.beginPath(),
      o.rect(0, 0, i, i),
      o.clip(),
      o.save(),
      o.translate(i / 2, i / 2),
      o.rotate(Math.PI / 4),
      o.scale(1.5, 1.5),
      o.translate(-i / 2, -i / 2),
      t
        ? (o.drawImage(t.slate, 0, 0, i, i),
          (o.fillStyle = A ? A + 'bd' : '#07151f52'),
          o.fillRect(0, 0, i, i))
        : ta(o, i, i, 4, A || Qn[(c + 1) % 4], l),
      o.restore(),
      xn(o, 0, 0, i, l),
      o.translate(-Kt * a, -Kt * a));
    const v = Kt + 0.42,
      y = i0 - 0.42,
      m = Math.sqrt(y * y - v * v);
    ((o.strokeStyle = A ? Ia : Ge),
      (o.lineWidth = 0.09 * a),
      o.beginPath(),
      o.moveTo(v * a, v * a),
      o.lineTo(m * a, v * a),
      o.arc(0, 0, y * a, Math.atan2(v, m), Math.atan2(m, v)),
      o.closePath(),
      o.stroke(),
      (o.strokeStyle = mo),
      (o.lineWidth = 0.05 * a),
      o.beginPath(),
      o.arc(0, 0, (y - 0.3) * a, Math.atan2(v + 0.3, m), Math.atan2(m, v + 0.3)),
      o.stroke(),
      (o.fillStyle = Ge),
      o.beginPath(),
      o.moveTo(v * a, v * a),
      o.lineTo((v + 1.1) * a, v * a),
      o.lineTo(v * a, (v + 1.1) * a),
      o.closePath(),
      o.fill(),
      o.rotate(Math.PI / 4),
      o.save(),
      o.scale(a, a));
    for (let f = -6; f <= 6; f++) {
      const b = f * 0.059,
        P = Math.cos(b) * 12.23,
        L = Math.sin(b) * 12.23;
      (o.beginPath(),
        o.arc(P, L, f % 3 ? 0.07 : 0.15, 0, yt),
        (o.fillStyle = f % 3 ? Ge : '#ebaf63'),
        o.fill());
    }
    for (const f of [-1, 1])
      (o.save(),
        o.scale(1, f),
        (o.strokeStyle = Ge),
        (o.lineWidth = 0.055),
        o.stroke(new Path2D('M9.7 2.03 H11.36 V2.92 H10.68 V2.5 H10.98 M10.15 2.03 L11.58 3.46')),
        o.restore());
    o.restore();
    const R = o.createLinearGradient(9 * a, -1.6 * a, 11 * a, 1.6 * a);
    (['#894a27', '#d5a969', '#985d32', '#c88d46'].forEach((f, b) => R.addColorStop(b / 3, f)),
      (o.fillStyle = R));
    for (let f = 0; f < 3; f++) {
      const b = (9 + f * 1.05) * a,
        P = 0.52 * a,
        L = 3.4 * a;
      (fr[c] >> f) & 1
        ? o.fillRect(b - P / 2, -L / 2, P, L)
        : (o.fillRect(b - P / 2, -L / 2, P, L * 0.4), o.fillRect(b - P / 2, L * 0.1, P, L * 0.4));
    }
    (o.beginPath(), o.arc(7.6 * a, 0, 0.28 * a, 0, yt), o.fill(), o.restore());
  }
  return (
    Oa(o, 0, 3 * i, i, i),
    (go[0] = 8 / Ke),
    (go[2] = (i - 8) / Ke),
    (go[1] = 1 - (3 * i + 2) / Ke),
    (go[3] = 1 - (4 * i - 2) / Ke),
    wn(n)
  );
}
const tn = 22.4;
function ur(t, r) {
  const e = gn(t, t),
    n = e.getContext('2d'),
    o = pe(7717),
    l = t / (2 * tn),
    [i, a] = Aa;
  (n.save(), n.translate(t / 2, t / 2));
  const c = (v, y, m, R, f) => {
    (n.beginPath(),
      n.arc(0, 0, y * l, m, R),
      n.arc(0, 0, v * l, R, m, !0),
      n.closePath(),
      (n.fillStyle = f),
      n.fill());
  };
  c(i - 0.2, a + 0.2, 0, yt, '#391d13');
  const x = 32;
  for (let v = 0; v < x; v++) {
    c(
      i,
      a,
      (v * yt) / x,
      ((v + 1) * yt) / x,
      `rgba(${o() < 0.5 ? '0,0,0' : '96,62,36'},${0.03 + o() * 0.09})`,
    );
    for (let y = 0; y < 7; y++) {
      const m = i + 0.4 + o() * (a - i - 0.8),
        R = (v * yt) / x + o() * 0.05,
        f = ((v + 1) * yt) / x - o() * 0.05;
      ((n.strokeStyle = `rgba(214,160,100,${0.035 + o() * 0.06})`),
        (n.lineWidth = 0.7 + o()),
        n.beginPath(),
        n.arc(0, 0, m * l, R, f),
        n.stroke());
    }
  }
  ((n.strokeStyle = 'rgba(0,0,0,0.45)'), (n.lineWidth = 1.6));
  for (let v = 0; v < x; v++) {
    const y = (v * yt) / x;
    (n.beginPath(),
      n.moveTo(Math.cos(y) * i * l, Math.sin(y) * i * l),
      n.lineTo(Math.cos(y) * a * l, Math.sin(y) * a * l),
      n.stroke());
  }
  const M = (v, y, m) => {
    ((n.strokeStyle = m), (n.lineWidth = y * l), n.beginPath(), n.arc(0, 0, v * l, 0, yt), n.stroke());
  };
  (M(i + 0.42, 0.1, Ge),
    M(a - 0.42, 0.1, Ge),
    M(i + 0.62, 0.05, mo),
    M(a - 0.62, 0.05, mo),
    M(16.2, 0.06, mo),
    M(19.9, 0.06, mo),
    (n.strokeStyle = mo),
    (n.lineWidth = 0.05 * l));
  for (let v = 0; v < 144; v++) {
    const y = (v / 144) * yt,
      m = v % 6 === 0 ? 0.9 : 0.45;
    (n.beginPath(),
      n.moveTo(Math.cos(y) * (19.9 - m) * l, Math.sin(y) * (19.9 - m) * l),
      n.lineTo(Math.cos(y) * 19.9 * l, Math.sin(y) * 19.9 * l),
      n.stroke());
  }
  (tr(n, l),
    r &&
      (n.save(),
      (n.globalCompositeOperation = 'luminosity'),
      (n.globalAlpha = 0.45),
      n.beginPath(),
      n.arc(0, 0, a * l, 0, yt),
      n.arc(0, 0, i * l, 0, yt, !0),
      n.clip(),
      n.drawImage(r.bronze, -t / 2, -t / 2, t, t),
      n.restore(),
      nr(n, r, l)),
    n.save(),
    (n.globalAlpha = 0.55),
    xn(n, -t / 2, -t / 2, t, o),
    n.restore(),
    (n.fillStyle = Ge));
  for (let v = 0; v < 48; v++) {
    const y = (v / 48) * yt;
    (n.beginPath(), n.arc(Math.cos(y) * 15 * l, Math.sin(y) * 15 * l, 0.11 * l, 0, yt), n.fill());
  }
  ((n.strokeStyle = Ge), (n.lineWidth = 0.1 * l));
  for (let v = 0; v < 4; v++) {
    (n.save(), n.rotate(v * Nt), n.strokeRect((J0 + 0.32) * l, (J0 + 0.32) * l, 14 * l, 14 * l));
    for (const y of [-1, 1])
      (n.beginPath(),
        n.moveTo(y * (Q0 + 0.32) * l, (i + 0.2) * l),
        n.lineTo(y * (Q0 + 0.32) * l, (a - 0.1) * l),
        n.stroke());
    n.restore();
  }
  for (let v = 0; v < 4; v++)
    for (const y of [-0.42, 0.42])
      (n.save(),
        n.rotate(v * Nt + Math.PI / 4 + y),
        n.translate(21.2 * l, 0),
        n.rotate(Math.PI / 4),
        (n.fillStyle = Ia),
        n.fillRect(-0.36 * l, -0.36 * l, 0.72 * l, 0.72 * l),
        n.restore());
  n.restore();
  for (let v = 0; v < 90; v++) {
    const y = o() * yt,
      m = (i + o() * (a - i)) * l;
    ((n.fillStyle = `rgba(0,0,0,${0.03 + o() * 0.05})`),
      n.beginPath(),
      n.ellipse(t / 2 + Math.cos(y) * m, t / 2 + Math.sin(y) * m, 8 + o() * 20, 3 + o() * 8, y, 0, yt),
      n.fill());
  }
  const A = Math.round(t * 0.07);
  return (Oa(n, 0, 0, A, A), { tex: wn(e), side: [2 / t, 1 - 1 / t, (A - 2) / t, 1 - (A - 1) / t] });
}
function hr(t) {
  const r = gn(t, t),
    e = r.getContext('2d'),
    n = pe(4242),
    o = t / (2 * Ye + 2);
  ((e.fillStyle = '#000'), e.fillRect(0, 0, t, t), e.save(), e.translate(t / 2, t / 2));
  const l = (i, a, c) => {
    const x = e.createRadialGradient(0, 0, 0, 0, 0, i * o);
    (x.addColorStop(0, a), x.addColorStop(1, c), (e.fillStyle = x), e.fillRect(-t / 2, -t / 2, t, t));
  };
  (l(44, 'rgba(255,214,150,1)', 'rgba(60,20,6,1)'),
    (e.globalCompositeOperation = 'multiply'),
    l(30, 'rgba(255,255,255,1)', 'rgba(120,80,60,1)'),
    (e.globalCompositeOperation = 'source-over'));
  for (let i = 0; i < 700; i++) {
    const a = n() * yt,
      c = n() * 40;
    ((e.fillStyle = `rgba(255,${150 + n() * 90},${60 + n() * 60},${0.15 + n() * 0.4})`),
      e.beginPath(),
      e.arc(Math.cos(a) * c * o, Math.sin(a) * c * o, (0.08 + n() * 0.25) * o, 0, yt),
      e.fill());
  }
  e.strokeStyle = 'rgba(10,4,2,0.55)';
  for (const [i, a, c] of [
    [0, 0, 26],
    [0, 0, 9],
    [-30, -30, 8],
    [30, 30, 8],
    [31, -28, 6],
    [-29, 31, 6],
  ]) {
    ((e.lineWidth = 0.8 * o),
      e.beginPath(),
      e.arc(i * o, a * o, c * o, 0, yt),
      e.stroke(),
      (e.lineWidth = 0.5 * o));
    for (let x = 0; x < 8; x++) {
      const M = (x / 8) * yt;
      (e.beginPath(),
        e.moveTo(i * o, a * o),
        e.lineTo((i + Math.cos(M) * c) * o, (a + Math.sin(M) * c) * o),
        e.stroke());
    }
  }
  return (e.restore(), wn(r));
}
function ea(t, r, e) {
  const n = new ys({ color: 16777215, map: t, gradientMap: ka });
  return (
    (n.onBeforeCompile = (o) => {
      ((o.uniforms.uSeam = r.level),
        (o.uniforms.uSeamCol = r.color),
        (o.vertexShader = o.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
varying float vSeam;
attribute float aTop;${
              e
                ? `
attribute vec2 aCell;`
                : ''
            }`,
          )
          .replace(
            '#include <uv_vertex>',
            `#include <uv_vertex>${
              e
                ? `
	vMapUv = mix( vMapUv, aCell + vMapUv * ${f0.toFixed(5)}, aTop );`
                : ''
            }`,
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
	vSeam = ( 1.0 - aTop ) * mix( 0.3, 1.0, clamp( -position.y * 2.0, 0.0, 1.0 ) );`,
          )),
        (o.fragmentShader = o.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
uniform float uSeam;
uniform vec3 uSeamCol;
varying float vSeam;`,
          )
          .replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
	totalEmissiveRadiance += uSeamCol * ( uSeam * vSeam * vSeam );`,
          )),
        e ||
          ((o.uniforms.uBearing = r.bearing),
          (o.fragmentShader = o.fragmentShader
            .replace(
              '#include <common>',
              `#include <common>
uniform vec2 uBearing;`,
            )
            .replace(
              '#include <map_fragment>',
              `#include <map_fragment>
          vec2 dial = vMapUv - 0.5;
          float glint = max(0.0, 1.0 - abs(dot(dial, uBearing)) * 13.0);
          float brass = max(0.0, diffuseColor.r - diffuseColor.b);
          totalEmissiveRadiance += vec3(0.5, 0.31, 0.13) * glint * glint * brass * (1.0 - step(0.1, vSeam));`,
            ))));
    }),
    (n.customProgramCacheKey = () => (e ? 'hc-floor-inst' : 'hc-floor-ring')),
    n
  );
}
function pr(t = {}) {
  const r = new l0();
  r.name = 'huyenco-floor';
  let e = ['high', 'mid', 'low'].includes(t.tier) ? t.tier : 'high';
  const n = pe(6061),
    o = { bearing: { value: new ko() }, level: { value: 0.2 }, color: { value: Eo.clone() } },
    l = dr(t.art, e !== 'low'),
    i = Vs('gallery-slabs', [...Bs, ...Us], l, 4, 4, 4, Eo);
  r.add(i.mesh);
  const a = ur(t.art && e !== 'low' ? 2048 : 1024, t.art),
    c = ea(l, o, !0),
    x = ea(a.tex, o, !1),
    M = 0.5,
    A = H0(
      [
        [-Bt / 2, -Bt / 2],
        [Bt / 2, -Bt / 2],
        [Bt / 2, Bt / 2],
        [-Bt / 2, Bt / 2],
      ],
      (_, $) => [_ / Bt + 0.5, 0.5 - $ / Bt],
      go,
    ),
    v = new jn(new Float32Array(Vn * 2), 2);
  A.setAttribute('aCell', v);
  const y = new Oe(A, c, Vn);
  y.name = 'floor-slabs';
  const m = H0(ir(14), (_, $) => [(_ - Kt) / Y0, 1 - ($ - Kt) / Y0], go);
  ze(m);
  const R = new jn(new Float32Array(Yn * 2), 2);
  m.setAttribute('aCell', R);
  const f = new Oe(m, c, Yn);
  f.name = 'floor-corners';
  const b = [];
  {
    const _ = cr(16),
      $ = (V, j) => [V / (2 * tn) + 0.5, 0.5 - j / (2 * tn)];
    for (let V = 0; V < 4; V++)
      b.push(
        H0(
          _.map(([j, J]) => Je(j, J, V * Nt)),
          $,
          a.side,
        ),
      );
  }
  const P = mr(b);
  ze(P);
  const L = new qt(P, x);
  L.name = 'floor-ring';
  for (const _ of [y, f, L])
    ((_.receiveShadow = !0), (_.castShadow = !1), (_.frustumCulled = !1), (_.renderOrder = M), r.add(_));
  const F = hr(512),
    D = new te({ map: F, color: 0 }),
    O = new qt(new po(2 * Ye + 2, 2 * Ye + 2), D);
  ((O.rotation.x = -Math.PI / 2),
    (O.position.y = -4.4),
    (O.renderOrder = M + 0.2),
    (O.name = 'floor-pit'),
    r.add(O));
  const H = xr();
  ze(H);
  const st = new te({ vertexColors: !0 }),
    N = new qt(H, st);
  ((N.renderOrder = M + 0.1), (N.name = 'floor-pit-walls'), (N.matrixAutoUpdate = !1), r.add(N));
  const xt = [
      [0, 0, 21.2, 2.4, 0.012, 0],
      [0, 0, 12.6, 3, -0.02, 0],
      [0, 0, 5.2, 2, 0.05, 1],
      [-31.5, -31.5, 7.4, 2.2, 0.03, 1],
      [31.5, 31.5, 7.4, 2.2, -0.03, 1],
      [31.5, -31.5, 6.2, 2.9, 0.035, 1],
      [-31.5, 31.5, 6.2, 2.9, -0.035, 1],
      [-31.5, 4, 5.4, 2, -0.04, 1],
      [31.5, -4, 5.4, 2, 0.04, 1],
      [4, 31.5, 5.4, 2, 0.04, 1],
      [-4, -31.5, 5.4, 2, -0.04, 1],
    ],
    et = [c0(40, 0.5), c0(18, 0.5)],
    it = new te({ color: 0 }),
    ht = et.map((_, $) => {
      (_.deleteAttribute('normal'), _.deleteAttribute('uv'), ze(_));
      const V = xt.filter((J) => J[5] === $),
        j = new Oe(_, it, V.length);
      return (
        (j.userData.list = V),
        (j.renderOrder = M + 0.15),
        (j.frustumCulled = !1),
        (j.name = 'floor-wheels-' + $),
        r.add(j),
        j
      );
    }),
    vt = xt.map(() => n() * yt),
    wt = xt.map(
      ([_, $, V, j]) =>
        new vs(new Mt(_ - V - 0.01, -j - 0.51, $ - V - 0.01), new Mt(_ + V + 0.01, -j + 0.01, $ + V + 0.01)),
    );
  let bt = !1;
  function pt(_) {
    ((bt = !0), Dt(_));
  }
  function Dt(_) {
    for (let $ = 0; $ < ht.length; $++) {
      const V = ht[$];
      let j = 0;
      for (let J = 0; J < xt.length; J++) {
        const ot = xt[J];
        ot[5] !== $ ||
          (_ && !_.intersectsBox(wt[J])) ||
          (ct.setFromAxisAngle(Et, vt[J]),
          V.setMatrixAt(
            j++,
            Wt.compose(U.set(ot[0], -Ra - ot[3] + 0.5, ot[1]), ct, de.set(ot[2], 1, ot[2])),
          ));
      }
      ((V.count = j), (V.visible = j > 0), j && (V.instanceMatrix.needsUpdate = !0));
    }
    de.set(1, 1, 1);
  }
  const kt = Array.from({ length: Xt }, () => Array(Xt).fill(null)),
    ne = [];
  for (let _ = 0; _ < Xt; _++)
    for (let $ = 0; $ < Xt; $++) {
      if (Math.abs($ - Qe) <= 2 && Math.abs(_ - Qe) <= 2 && !(($ === Qe) != (_ === Qe))) continue;
      const J = {
        idx: ne.length,
        m: ($ * 3 + _ * 5 + (($ * _) % 3)) % 4,
        tint: Da[($ * 7 + _ * 3) % 5],
        rot: Math.floor(n() * 4) * Nt,
      };
      ((kt[_][$] = J), ne.push(J));
    }
  const Gt = Array.from({ length: 8 }, (_, $) => ({ idx: $, i: $, d: $ % 4, slot: $ < 4 ? 0 : 1 })),
    Te = (_) => [(_ % 4) * f0, 1 - (Math.floor(_ / 4) + 1) * f0],
    be = new ut(),
    Ht = (_, $) => {
      const [V, j] = Te($.m);
      (v.setXY(_, V, j), y.setColorAt(_, be.setScalar($.tint)));
    };
  for (const _ of ne) Ht(_.idx, _);
  const fe = (_, $) => {
    const [V, j] = Te(4 + $.i);
    (R.setXY(_, V, j), f.setColorAt(_, be.setScalar($.i === 0 || $.i === 6 ? 1 : 0.92 + ($.i % 3) * 0.05)));
  };
  for (const _ of Gt) fe(_.idx, _);
  const Wt = new _t(),
    U = new Mt(),
    ct = new Ve(),
    de = new Mt(1, 1, 1),
    Vt = new Mt(0, 0, 0),
    Et = new Mt(0, 1, 0);
  function ue(_, $, V, j, J) {
    const ot = Math.max(Math.abs($), Math.abs(j));
    (U.set($, V - 0.3 * Yo(Ye + Bt / 2, Ye + Bt / 2 + 1, ot), j),
      ct.setFromAxisAngle(Et, J),
      y.setMatrixAt(_, Wt.compose(U, ct, ot > Ye + Bt + 0.5 ? Vt : de)));
  }
  function Me(_, $, V, j, J) {
    (ct.setFromAxisAngle(Et, (1 - $) * Nt + V),
      U.set(j, J, j).applyQuaternion(ct),
      f.setMatrixAt(_, Wt.compose(U, ct, de)));
  }
  let $e = 0;
  function zo() {
    for (let _ = 0; _ < Xt; _++)
      for (let $ = 0; $ < Xt; $++) {
        const V = kt[_][$];
        V && ue(V.idx, It($), 0, It(_), V.rot);
      }
    for (const _ of Gt) Me(_.idx, _.d, 0, _.slot * o0 * n0, 0);
    ((y.count = a0), (f.count = 8), (L.rotation.y = $e), jo());
  }
  function jo() {
    ((y.instanceMatrix.needsUpdate = !0), (f.instanceMatrix.needsUpdate = !0));
  }
  function ro() {
    ((v.needsUpdate = !0),
      (R.needsUpdate = !0),
      y.instanceColor && (y.instanceColor.needsUpdate = !0),
      f.instanceColor && (f.instanceColor.needsUpdate = !0));
  }
  (ro(), zo());
  const tt = {
      beat: null,
      ghosts: [],
      risers: [],
      crisers: [],
      road: null,
      warnT: 0,
      warn0: 0,
      moving: !1,
      after: 0,
      spin: 0,
    },
    Yt = (_, $) => (_ === 'H' ? kt[$].map((V, j) => [V, j]) : kt.map((V, j) => [V[$], j]));
  function Co(_) {
    (tt.beat && tt.beat !== _ && He(tt.beat), (tt.beat = _), (tt.moving = !0), (tt.warnT = 0));
    let $ = a0;
    if (_.type === 'turn')
      for (const V of _.lines)
        for (const [j] of Yt(_.mode, V.i)) (Ht($, j), tt.ghosts.push({ idx: $++, t: j, L: V }));
    else {
      ((tt.road = Ze.map((j) => j.map(([J, ot]) => kt[ot][J]))),
        Ze.forEach((j, J) =>
          j.forEach((ot, mt) => {
            if (mt + _.out[J] > 3) {
              const Tt = tt.road[J][mt];
              (Ht($, Tt), tt.risers.push({ idx: $++, t: Tt, slot: j[mt + _.out[J] - 4] }));
            }
          }),
        ));
      let V = 8;
      for (const j of Gt) j.slot && (fe(V, j), tt.crisers.push({ idx: V++, t: j }));
      f.count = V;
    }
    ((y.count = $), ro());
  }
  function Po(_, $, V) {
    if ((_ !== tt.beat && Co(_), i.pose(_, $), (tt.moving = !0), _.type === 'turn')) {
      for (let J = 0; J < 2; J++) {
        const ot = _.k[J] * Nt * $;
        J === 1 && (L.rotation.y = $e + ot);
        for (const mt of Ze) {
          const [Tt, Ft] = mt[J],
            Be = kt[Ft][Tt],
            [Ao, To] = Je(It(Tt), It(Ft), ot);
          ue(Be.idx, Ao, 0, To, Be.rot + ot);
        }
      }
      for (const J of Gt) Me(J.idx, J.d, _.k[J.slot] * Nt * $, J.slot * o0 * n0, 0);
      const j = to * Xt;
      for (const J of _.lines) {
        const ot = J.k * to * $;
        for (const [mt, Tt] of Yt(_.mode, J.i))
          _.mode === 'H'
            ? ue(mt.idx, It(Tt) + ot, 0, It(J.i), mt.rot)
            : ue(mt.idx, It(J.i), 0, It(Tt) + ot, mt.rot);
      }
      for (const { idx: J, t: ot, L: mt } of tt.ghosts) {
        const Tt = We(_.mode, mt.i, ot),
          Ft = mt.k * to * $ - Math.sign(mt.k) * j;
        _.mode === 'H' ? ue(J, It(Tt) + Ft, 0, It(mt.i), ot.rot) : ue(J, It(mt.i), 0, It(Tt) + Ft, ot.rot);
      }
    } else {
      const j = -3.2 * (1 - Ns(_a((V - 0.5) / 0.5, 0, 1))),
        J = js(V);
      Ze.forEach((ot, mt) => {
        const Tt = _.out[mt] * to * $,
          [Ft, Be] = Pa[mt];
        ot.forEach(([Ao, To], Xo) => {
          const Lo = tt.road[mt][Xo];
          ue(Lo.idx, It(Ao) + Ft * Tt, 0, It(To) + Be * Tt, Lo.rot);
        });
      });
      for (const {
        idx: ot,
        t: mt,
        slot: [Tt, Ft],
      } of tt.risers)
        V > 0.5
          ? ue(ot, It(Tt), j, It(Ft), mt.rot)
          : y.setMatrixAt(ot, Wt.compose(U.set(0, -9, 0), ct.identity(), Vt));
      for (const ot of Gt) Me(ot.idx, ot.d, 0, (ot.slot + $) * o0 * n0, J[ot.slot]);
      for (const { idx: ot, t: mt } of tt.crisers)
        V > 0.5 ? Me(ot, mt.d, 0, 0, j) : f.setMatrixAt(ot, Wt.compose(U.set(0, -9, 0), ct.identity(), Vt));
    }
    jo();
  }
  function We(_, $, V) {
    for (let j = 0; j < Xt; j++) if ((_ === 'H' ? kt[$][j] : kt[j][$]) === V) return j;
    return 0;
  }
  function He(_) {
    if ((i.settle(_), _ !== tt.beat && (!tt.beat || tt.beat !== _) && Co(_), _.type === 'turn')) {
      $e += _.k[1] * Nt;
      for (let $ = 0; $ < 2; $++)
        Ze.map((j) => kt[j[$][1]][j[$][0]]).forEach((j, J) => {
          const [ot, mt] = Ze[(J - _.k[$] + 8) % 4][$];
          ((kt[mt][ot] = j), (j.rot += _.k[$] * Nt));
        });
      for (const $ of _.lines)
        Yt(_.mode, $.i)
          .map(([j]) => j)
          .forEach((j, J) => {
            const ot = (J + $.k + Xt * 2) % Xt;
            _.mode === 'H' ? (kt[$.i][ot] = j) : (kt[ot][$.i] = j);
          });
      for (const $ of Gt) $.d = ($.d - _.k[$.slot] + 8) % 4;
    } else {
      Ze.forEach(($, V) =>
        tt.road[V].forEach((j, J) => {
          const [ot, mt] = $[(J + _.out[V]) % 4];
          kt[mt][ot] = j;
        }),
      );
      for (const $ of Gt) $.slot = 1 - $.slot;
    }
    ((tt.ghosts.length = 0),
      (tt.risers.length = 0),
      (tt.crisers.length = 0),
      (tt.road = null),
      (tt.beat = null),
      zo());
  }
  const v0 = {
    warn(_) {
      ((_ = Math.max(0, +_ || 0)), (tt.warnT = tt.warn0 = _));
    },
    pose: Po,
    settle: He,
    rest() {
      (tt.beat && He(tt.beat), tt.moving && (tt.after = 1.6), (tt.moving = !1));
    },
    whole() {
      const _ = new Set(),
        $ = new _t(),
        V = new Mt();
      for (let j = 0; j < Xt; j++)
        for (let J = 0; J < Xt; J++) {
          const ot = kt[j][J];
          if (
            ot &&
            (_.has(ot) ||
              (_.add(ot),
              y.getMatrixAt(ot.idx, $),
              V.setFromMatrixPosition($),
              Math.abs(V.x - It(J)) > 1e-4 || Math.abs(V.z - It(j)) > 1e-4 || Math.abs(V.y) > 1e-4))
          )
            return !1;
        }
      return _.size !== ne.length ||
        tt.ghosts.length ||
        tt.risers.length ||
        tt.crisers.length ||
        y.count !== a0 ||
        f.count !== 8
        ? !1
        : [0, 1].every((j) => new Set(Gt.filter((J) => J.slot === j).map((J) => J.d)).size === 4);
    },
  };
  new ut();
  let rt = 0.2;
  function Le(_, $) {
    let V = 0.17 + 0.04 * Math.sin($ * 1.3) + 0.02 * Math.sin($ * 3.1 + 1);
    if (tt.warnT > 0) {
      tt.warnT = Math.max(0, tt.warnT - _);
      const j = 1 - tt.warnT / Math.max(0.01, tt.warn0);
      V = W0(V, 0.95, Yo(0, 1, j)) + 0.16 * Math.sin($ * 9) * Yo(0, 0.3, j);
    }
    (tt.moving
      ? (V = 1.15 + 0.08 * Math.sin($ * 13))
      : tt.after > 0 && ((tt.after = Math.max(0, tt.after - _)), (V = W0(V, 1.15, Yo(0, 1.6, tt.after)))),
      (rt = V),
      i.light(tt.moving || tt.warnT > 0 || tt.after > 0 ? V : 0),
      (o.level.value = V),
      o.bearing.value.set(Math.cos($ * 0.29), Math.sin($ * 0.29)),
      D.color.copy(Eo).multiplyScalar(0.55 + V * 1.1),
      st.color.setScalar(0.45 + V * 0.9),
      it.color.copy(Eo).multiplyScalar(0.012 + V * 0.018),
      (tt.spin = W0(tt.spin, tt.moving ? 1 : tt.warnT > 0 ? 0.35 : 0, Math.min(1, _ * 3))));
    for (let j = 0; j < xt.length; j++) vt[j] += _ * yt * xt[j][4] * (1 + tt.spin * 9);
    bt || Dt(null);
  }
  return (
    Le(0, 0),
    {
      group: r,
      floor: v0,
      update: Le,
      cullWheels: pt,
      setDetail(_) {
        ['high', 'mid', 'low'].includes(_) && (e = _);
      },
      activity: () => tt.spin,
      glowLevel: () => rt,
      stats: () => ({ slabs: y.count, corners: f.count, tier: e }),
      atlas: l,
    }
  );
}
function mr(t) {
  const r = new Ae();
  for (const e of Object.keys(t[0].attributes)) {
    const n = t[0].attributes[e].itemSize,
      o = new Float32Array(t.reduce((i, a) => i + a.attributes[e].array.length, 0));
    let l = 0;
    for (const i of t) (o.set(i.attributes[e].array, l), (l += i.attributes[e].array.length));
    r.setAttribute(e, new Ot(o, n));
  }
  return (r.computeBoundingSphere(), r);
}
function xr() {
  const t = [],
    r = [],
    n = [0.06, 0.035, 0.02],
    o = [1, 0.42, 0.11],
    l = (v, y, m) => {
      const R = [v[0], 0, v[1]],
        f = [y[0], 0, y[1]],
        b = [y[0], -4.6, y[1]],
        P = [v[0], -4.6, v[1]],
        L = f[0] - R[0],
        D = (f[2] - R[2]) * 4.6,
        O = -L * 4.6,
        st = D * m[0] + O * m[1] >= 0 ? [R, f, b, R, b, P] : [R, b, f, R, P, b];
      for (const N of st) (t.push(...N), r.push(...(N[1] < -1 ? o : n)));
    },
    i = Ye + 0.02;
  for (let v = 0; v < 4; v++) {
    const y = Je(-i, -i, -v * Nt),
      m = Je(i, -i, -v * Nt),
      R = Je(0, 1, -v * Nt);
    l(y, m, R);
  }
  const a = 22.9,
    c = 22.5,
    x = Math.sqrt(a * a - c * c);
  for (let v = 0; v < 4; v++) {
    const y = yo(a, Math.atan2(x, c), Math.atan2(c, x), 10).map(([m, R]) => Je(m, R, -v * Nt));
    for (let m = 0; m < y.length - 1; m++) {
      const R = [(y[m][0] + y[m + 1][0]) / 2, (y[m][1] + y[m + 1][1]) / 2],
        f = Math.hypot(...R);
      l(y[m], y[m + 1], [-R[0] / f, -R[1] / f]);
    }
  }
  const M = Fa(4);
  for (let v = 0; v < M.length; v++) {
    const y = M[v],
      m = M[(v + 1) % M.length],
      R = [(y[0] + m[0]) / 2, (y[1] + m[1]) / 2],
      f = Math.hypot(...R) || 1;
    l(y, m, [R[0] / f, R[1] / f]);
  }
  const A = new Ae();
  return (
    A.setAttribute('position', new oe(t, 3)),
    A.setAttribute('color', new oe(r, 3)),
    A.computeBoundingSphere(),
    A
  );
}
let eo;
async function al() {
  if (!(!Js('huyenco') || typeof Image > 'u' || eo))
    try {
      const [t, r] = await Promise.all([
        gs(() => import('./foundry-BHUEpOLs.js'), __vite__mapDeps([0, 1, 2, 3, 4, 5])),
        Ys('huyenco', ['slate', 'bronze', 'seals']),
      ]);
      r && (eo = { ...t, images: r });
    } catch (t) {
      console.warn('Foundry materials unavailable. Using the original hall.', t);
    }
}
const Ie = (t, r, e) => t + (r - t) * e,
  d0 = (t, r, e) => (t < r ? r : t > e ? e : t),
  s0 = (t, r, e) => {
    const n = d0((e - t) / (r - t), 0, 1);
    return n * n * (3 - 2 * n);
  };
function Jo(t, r, e) {
  let n = (Math.imul(t | 0, 668265261) ^ Math.imul(r | 0, 374761393) ^ Math.imul(e | 0, 2654435769)) | 0;
  return (
    (n = Math.imul(n ^ (n >>> 15), 2246822507)),
    (n = Math.imul(n ^ (n >>> 13), 3266489909)),
    ((n ^ (n >>> 16)) >>> 0) / 4294967296
  );
}
function gr(t, r, e) {
  const n = Math.floor(t),
    o = Math.floor(r);
  let l = t - n,
    i = r - o;
  ((l = l * l * (3 - 2 * l)), (i = i * i * (3 - 2 * i)));
  const a = Jo(n, o, e),
    c = Jo(n + 1, o, e),
    x = Jo(n, o + 1, e),
    M = Jo(n + 1, o + 1, e);
  return a + (c - a) * l + (x - a) * i + (a - c - x + M) * l * i;
}
function oa(t, r, e, n = 4) {
  let o = 0,
    l = 0.5,
    i = 1,
    a = 0;
  for (let c = 0; c < n; c++) ((o += l * gr(t * i, r * i, e + c * 17)), (a += l), (l *= 0.5), (i *= 2.03));
  return o / a;
}
function u0(t, r, e, n, o, l) {
  const i = o - e,
    a = l - n,
    c = i * i + a * a;
  let x = c > 0 ? ((t - e) * i + (r - n) * a) / c : 0;
  x = x < 0 ? 0 : x > 1 ? 1 : x;
  const M = e + i * x - t,
    A = n + a * x - r;
  return Math.sqrt(M * M + A * A);
}
const wo = new Mt(),
  na = new Mt(),
  h0 = new Ve(),
  aa = new Z0(),
  bo = new Mt(),
  Ga = new ut(),
  en = new Mt(0, 1, 0);
function zt(t, r, e) {
  return (
    aa.set(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0, (r && r[3]) || 'XYZ'),
    h0.setFromEuler(aa),
    e === void 0 ? bo.set(1, 1, 1) : typeof e == 'number' ? bo.setScalar(e) : bo.set(e[0], e[1], e[2]),
    wo.set(t ? t[0] : 0, t ? t[1] : 0, t ? t[2] : 0),
    new _t().compose(wo, h0, bo)
  );
}
function qe(t, r) {
  wo.set(r[0] - t[0], r[1] - t[1], r[2] - t[2]);
  const e = wo.length();
  return (
    wo.divideScalar(e),
    h0.setFromUnitVectors(en, wo),
    bo.set(1, e, 1),
    na.set((t[0] + r[0]) / 2, (t[1] + r[1]) / 2, (t[2] + r[2]) / 2),
    new _t().compose(na, h0, bo)
  );
}
function q(t, r, e, n = 0) {
  const o = new So(t, r, e);
  if (n) {
    const l = o.attributes.uv,
      i = [
        [e, r],
        [e, r],
        [t, e],
        [t, e],
        [t, r],
        [t, r],
      ];
    for (let a = 0; a < 6; a++)
      for (let c = 0; c < 4; c++) {
        const x = a * 4 + c;
        l.setXY(x, (l.getX(x) * i[a][0]) / n, (l.getY(x) * i[a][1]) / n);
      }
  }
  return o;
}
function Ea(t, r, e = r) {
  t.userData.uvScale = [r, e];
  const n = t.attributes.uv;
  for (let o = 0; o < n.count; o++) n.setXY(o, n.getX(o) * r, n.getY(o) * e);
  return t;
}
const _e = (t, r, e = 8) => new nt(t, r, 1, e);
function ke(t, r = null) {
  return pn(Sa(t, r, Ga));
}
const B0 = 24,
  wr = 24,
  br = 12,
  Mr = 12,
  U0 = (t, r, e = wr) => (e <= 0 ? '0' : `${Math.floor((t + br) / e)},${Math.floor((r + Mr) / e)}`),
  sa = (t) => {
    const r = /^(-?\d+),(-?\d+)$/.exec(t);
    return r ? `${Math.floor(+r[1] / 2)},${Math.floor(+r[2] / 2)}` : t;
  },
  ra = new WeakMap();
function vr(t) {
  let r = ra.get(t);
  if (r) return r;
  const e = t.parameters,
    n = (o, l) => (o <= l ? o : Math.max(l, Math.round(o * 0.6)));
  if (((r = t), e)) {
    switch (t.type) {
      case 'CylinderGeometry': {
        const o = Math.max(e.radiusTop, e.radiusBottom),
          l = o < 0.1 ? Math.min(e.radialSegments, 4) : n(e.radialSegments, 6);
        (l !== e.radialSegments || e.heightSegments !== 1) &&
          (r = new nt(e.radiusTop, e.radiusBottom, e.height, l, 1, e.openEnded, e.thetaStart, e.thetaLength));
        break;
      }
      case 'ConeGeometry': {
        const o = e.radius < 0.1 ? Math.min(e.radialSegments, 4) : n(e.radialSegments, 6);
        (o !== e.radialSegments || e.heightSegments !== 1) &&
          (r = new Ut(e.radius, e.height, o, 1, e.openEnded, e.thetaStart, e.thetaLength));
        break;
      }
      case 'SphereGeometry': {
        const o = e.radius < 0.1,
          l = o ? Math.min(e.widthSegments, 4) : n(e.widthSegments, 6),
          i = o ? Math.min(e.heightSegments, 3) : n(e.heightSegments, 4);
        (l !== e.widthSegments || i !== e.heightSegments) &&
          (r = new r0(e.radius, l, i, e.phiStart, e.phiLength, e.thetaStart, e.thetaLength));
        break;
      }
      case 'TorusGeometry': {
        const o = n(e.radialSegments, 3),
          l = n(e.tubularSegments, 6);
        (o !== e.radialSegments || l !== e.tubularSegments) && (r = new Lt(e.radius, e.tube, o, l, e.arc));
        break;
      }
      case 'LatheGeometry': {
        const o = n(e.segments, 5);
        o !== e.segments && (r = new un(e.points, o, e.phiStart, e.phiLength));
        break;
      }
      case 'CircleGeometry': {
        const o = n(e.segments, 6);
        o !== e.segments && (r = new e0(e.radius, o, e.thetaStart, e.thetaLength));
        break;
      }
    }
    r !== t && t.userData.uvScale && Ea(r, t.userData.uvScale[0], t.userData.uvScale[1]);
  }
  return (ra.set(t, r), r);
}
const la = new Map([
    [at, 0.02],
    [le, 0.045],
  ]),
  $a = new ut(2824980),
  $o = new te({ vertexColors: !0 }),
  yr = Es.prototype.onBeforeCompile,
  Sr = [
    'side',
    'shadowSide',
    'transparent',
    'opacity',
    'alphaTest',
    'alphaHash',
    'alphaToCoverage',
    'blending',
    'premultipliedAlpha',
    'depthTest',
    'depthWrite',
    'depthFunc',
    'colorWrite',
    'stencilWrite',
    'polygonOffset',
    'clippingPlanes',
    'clipShadows',
    'fog',
    'toneMapped',
    'wireframe',
    'flatShading',
    'dithering',
    'visible',
    'forceSinglePass',
  ];
function ia(t, r) {
  if (t === r) return 'vc';
  if (t.vertexColors || t.map || t.alphaMap || t.aoMap || t.lightMap || t.envMap || t.onBeforeCompile !== yr)
    return null;
  let e, n;
  if (t.type === 'MeshToonMaterial') {
    if (
      t.gradientMap !== r.gradientMap ||
      t.emissive.getHex() !== 0 ||
      t.emissiveIntensity !== 1 ||
      t.emissiveMap ||
      t.bumpMap ||
      t.normalMap ||
      t.displacementMap
    )
      return null;
    ((e = r), (n = 'toon'));
  } else if (t.type === 'MeshBasicMaterial') {
    if (t.specularMap) return null;
    ((e = $o), (n = 'basic'));
  } else return null;
  for (const o of Sr) if (t[o] !== e[o]) return null;
  return n;
}
const ca = new WeakMap();
function Wa(t) {
  let r = ca.get(t);
  return (
    r ||
    ((r = t.clone()),
    (r.onBeforeCompile = (e) => {
      ((e.uniforms.hullColor = { value: $a }),
        (e.vertexShader = e.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
attribute float flag;
varying float vFlag;`,
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
	vFlag = flag;`,
          )),
        (e.fragmentShader = e.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
uniform vec3 hullColor;
varying float vFlag;`,
          )
          .replace(
            '#include <lights_fragment_begin>',
            ba.lights_fragment_begin.replaceAll(
              'receiveShadow',
              '( receiveShadow && vFlag > 0.5 && vFlag < 1.5 )',
            ),
          )
          .replace(
            '#include <opaque_fragment>',
            `if ( vFlag > 1.5 ) outgoingLight = hullColor;
	#include <opaque_fragment>`,
          )));
    }),
    (r.customProgramCacheKey = () => 'toon-vc-hull'),
    ca.set(t, r),
    r)
  );
}
function kr(t, r, e, n, o) {
  ((o.drawRange.start = 0), (o.drawRange.count = r.userData.castCount));
}
function zr(t, r, e, n, o) {
  ((o.drawRange.start = r.userData.mainStart), (o.drawRange.count = 1 / 0));
}
function on(t, r, e, n = 0) {
  ((t.castShadow = r > 0),
    t.geometry.setDrawRange(n, 1 / 0),
    r > 0 &&
      (r < e || n > 0) &&
      ((t.userData.castCount = r),
      (t.userData.mainStart = n),
      (t.onBeforeShadow = kr),
      (t.onAfterShadow = zr)));
}
function bn(t, r, e, n, o, l, i, a, c) {
  for (let x = 0; x < i; x += 3)
    for (let M = 0; M < 3; M++) {
      const A = (l + x + (M === 0 ? 0 : 3 - M)) * 3,
        v = (e + x + M) * 3,
        y = o[A],
        m = o[A + 1],
        R = o[A + 2],
        f = Math.hypot(y, m, R) || 1,
        b = n[A] + (y / f) * a,
        P = n[A + 1] + (m / f) * a,
        L = n[A + 2] + (R / f) * a;
      (c
        ? ((t[v] = c[0] * b + c[4] * P + c[8] * L + c[12]),
          (t[v + 1] = c[1] * b + c[5] * P + c[9] * L + c[13]),
          (t[v + 2] = c[2] * b + c[6] * P + c[10] * L + c[14]))
        : ((t[v] = b), (t[v + 1] = P), (t[v + 2] = L)),
        (r[v] = y / f),
        (r[v + 1] = m / f),
        (r[v + 2] = R / f));
    }
  return e + i;
}
function Cr(t, r, e = !1) {
  const n = t.index ? t.toNonIndexed() : t,
    o = n.attributes.position.count,
    l = n.attributes.position.array,
    i = n.attributes.normal.array,
    a = new Float32Array(o * 6),
    c = new Float32Array(o * 6),
    x = new Float32Array(o * 6),
    M = new Float32Array(o * 2);
  (a.set(l),
    c.set(i),
    n.attributes.color ? x.set(n.attributes.color.array) : x.fill(1, 0, o * 3),
    bn(a, c, o, l, i, 0, o, r, null),
    e && M.fill(1, 0, o),
    M.fill(2, o),
    n !== t && n.dispose());
  const A = new Ae();
  return (
    A.setAttribute('position', new Ot(a, 3)),
    A.setAttribute('normal', new Ot(c, 3)),
    A.setAttribute('color', new Ot(x, 3)),
    A.setAttribute('flag', new Ot(M, 1)),
    (A.userData.bodyCount = o),
    A
  );
}
function Pr(t, r, e, n = {}) {
  const o = new l0(),
    l = e.length,
    i = new Oe(t, Wa(r), l),
    a = new Cs(),
    c = new ut();
  for (let x = 0; x < l; x++) {
    const M = e[x];
    (a.position.set(M.p[0], M.p[1], M.p[2]),
      a.rotation.set(M.r ? M.r[0] : 0, M.r ? M.r[1] : 0, M.r ? M.r[2] : 0),
      M.s === void 0
        ? a.scale.setScalar(1)
        : typeof M.s == 'number'
          ? a.scale.setScalar(M.s)
          : a.scale.set(M.s[0], M.s[1], M.s[2]),
      a.updateMatrix(),
      i.setMatrixAt(x, a.matrix),
      M.c !== void 0 && i.setColorAt(x, c.set(M.c)));
  }
  return (
    on(i, n.cast !== !1 ? t.userData.bodyCount : 0, t.attributes.position.count),
    (i.receiveShadow = !!n.receive),
    (i.instanceMatrix.needsUpdate = !0),
    i.instanceColor && (i.instanceColor.needsUpdate = !0),
    o.add(i),
    o
  );
}
class p0 {
  constructor() {
    ((this.groups = new Map()), (this.lowExtra = []), (this.inst = []));
  }
  addInst(r, e, n, o = {}) {
    this.inst.push({
      g: r,
      mat: e,
      tr: n,
      outline: o.outline || null,
      cast: o.cast !== !1,
      receive: !!o.receive,
    });
  }
  addLow(r, e, n = null) {
    const o = !!r.attributes.color;
    for (const l of e)
      this.lowExtra.push({
        g: r,
        m: zt(l.p, l.r, l.s),
        t: o ? l.c : void 0,
        c: o ? void 0 : l.c === void 0 ? 16777215 : l.c,
        ol: n,
      });
  }
  add(r, e, n = {}) {
    const o = n.outline === void 0 ? at : n.outline,
      l = n.cast !== !1,
      i = n.receive !== !1,
      a = n.matrix ? n.matrix.clone() : zt(n.pos, n.rot, n.scale);
    n.parent && a.premultiply(n.parent);
    const c = n.chunk !== void 0 ? n.chunk : U0(a.elements[12], a.elements[14], B0),
      x = `${e.uuid}|${o ? o.uuid : '-'}|${l}|${i}|${c}`;
    let M = this.groups.get(x);
    (M || this.groups.set(x, (M = { mat: e, outline: o, cast: l, receive: i, items: [] })),
      M.items.push({
        g: r,
        m: a,
        c: n.color,
        f: n.faceColor,
        flat: n.flat,
        min: n.min,
        lo: n.lo,
        olLo: n.olLo,
        ck: c,
      }));
  }
  buildLow(r, e = new Map(), n = null) {
    const o = new Map(),
      l = new Map();
    for (const i of this.groups.values())
      for (const a of i.items) {
        if (a.min === 'mid' || a.min === 'high') continue;
        const c = a.lo !== void 0 ? (typeof a.lo == 'function' ? a.lo() : a.lo) : vr(a.g);
        if (!c) continue;
        const x = a.olLo !== void 0 ? a.olLo : i.outline === le ? le : null,
          M = sa(a.ck),
          A = e.get(i.mat),
          v = A !== void 0 ? n : i.mat,
          y = `${v.uuid}|${M}`;
        let m = o.get(y);
        if (
          (m || o.set(y, (m = { mat: v, outline: null, cast: !1, receive: !0, items: [] })),
          m.items.push({
            g: c,
            m: a.m,
            c: A !== void 0 ? A : a.c,
            f: A !== void 0 ? void 0 : a.f,
            flat: a.flat,
          }),
          x)
        ) {
          const R = `${x.uuid}|${M}`;
          let f = l.get(R);
          (f || l.set(R, (f = { mat: x, outline: null, cast: !1, receive: !1, items: [] })),
            f.items.push({ g: c, m: a.m, c: 16777215, flat: a.flat }));
        }
      }
    for (const i of this.lowExtra) {
      const a = sa(U0(i.m.elements[12], i.m.elements[14], B0)),
        c = `${n.uuid}|${a}`;
      let x = o.get(c);
      if (
        (x || o.set(c, (x = { mat: n, outline: null, cast: !1, receive: !0, items: [] })),
        x.items.push({ g: i.g, m: i.m, c: i.c, t: i.t }),
        i.ol)
      ) {
        const M = `${i.ol.uuid}|${a}`;
        let A = l.get(M);
        (A || l.set(M, (A = { mat: i.ol, outline: null, cast: !1, receive: !1, items: [] })),
          A.items.push({ g: i.g, m: i.m, c: 16777215 }));
      }
    }
    (p0.buildGroups(o, r), p0.buildGroups(l, r));
    for (const i of r.children) i.material.side === wa && (i.userData.isOutline = !0);
  }
  static buildGroups(r, e) {
    for (const n of r.values()) {
      const o = ke(n.items),
        l = new qt(o, n.mat);
      if (((l.castShadow = n.cast), (l.receiveShadow = n.receive), (l.matrixAutoUpdate = !1), n.outline)) {
        const i = new qt(o, n.outline);
        ((i.userData.isOutline = !0), (i.matrixAutoUpdate = !1), l.add(i));
      }
      e.add(l);
    }
  }
  *build(r, e) {
    const o = new Map(),
      l = (f, b, P, L) => {
        const F = `${f.uuid}|${b}|${f === e || f === $o ? '' : P}`;
        let D = o.get(F);
        (D || o.set(F, (D = { mat: f, ck: b, items: [] })), (L.receive = P), (L.ck = b), D.items.push(L));
      };
    for (const f of this.groups.values()) {
      const b = ia(f.mat, e),
        P = f.outline ? la.get(f.outline) : 0;
      if (P === void 0) throw new Error('Batch.build: unknown outline material');
      const L = b === 'basic' ? $o : b ? e : f.mat,
        F = b === 'toon' || b === 'basic';
      for (const D of f.items)
        l(L, D.ck, f.receive, {
          g: D.g,
          m: D.m,
          c: F ? f.mat.color : D.c,
          f: F ? void 0 : D.f,
          flat: D.flat,
          cast: f.cast,
          ol: P,
          inst: !1,
        });
    }
    for (const f of this.inst) {
      const b = ia(f.mat, e),
        P = f.outline ? la.get(f.outline) : 0;
      if (!b || P === void 0 || (b === 'vc' && !f.g.attributes.color))
        throw new Error('Batch.addInst: unsupported material / outline');
      const L = b === 'basic' ? $o : e;
      for (const F of f.tr) {
        const D = { g: f.g, m: zt(F.p, F.r, F.s), cast: f.cast, ol: P, inst: !0, noFlip: !0 };
        (b === 'vc' ? (D.t = F.c) : (D.c = F.c === void 0 ? f.mat.color : new ut(F.c).multiply(f.mat.color)),
          l(L, U0(F.p[0], F.p[2], B0), f.receive, D));
      }
    }
    const i = (f) => (f.index ? f.index.count : f.attributes.position.count),
      a = new Map();
    for (const [f, b] of o)
      if (b.mat !== e) {
        const P = a.get(b.mat) || [];
        (P.push(f), a.set(b.mat, P));
      }
    for (const f of a.values()) {
      if (f.length < 2) continue;
      const b = new Set(f.map((F) => F.slice(F.lastIndexOf('|'))));
      let P = 0;
      for (const F of f) for (const D of o.get(F).items) P += i(D.g);
      if (P >= 3e3 || b.size > 1) continue;
      const L = o.get(f[0]);
      for (const F of f.slice(1)) (L.items.push(...o.get(F).items), o.delete(F));
      L.ck = '*';
    }
    const c = new Map(),
      x = new Map(),
      M = (f, b, P, L) =>
        f.forEach((F, D) => {
          if (!F.ol) return;
          let O = c.get(F.ck);
          if ((O || c.set(F.ck, (O = [])), F.inst)) {
            let H = x.get(F.g);
            (H || x.set(F.g, (H = F.g.index ? F.g.toNonIndexed() : F.g)),
              O.push({
                P: H.attributes.position.array,
                N: H.attributes.normal.array,
                o: 0,
                n: H.attributes.position.count,
                w: F.ol,
                e: F.m.elements,
              }));
          } else {
            const H = b[D],
              st = (D + 1 < f.length ? b[D + 1] : P) - H;
            O.push({ P: L.attributes.position.array, N: L.attributes.normal.array, o: H, n: st, w: F.ol });
          }
        }),
      A = [];
    for (const f of o.values()) {
      const b = [...f.items.filter((O) => O.cast), ...f.items.filter((O) => !O.cast)],
        P = b.filter((O) => O.cast).length,
        L = [],
        F = yield* Sa(b, L, Ga),
        D = F.attributes.position.count;
      (L.push(D), M(b, L, D, F), A.push({ grp: f, items: b, starts: L, geo: F, nCastItems: P, nCast: L[P] }));
    }
    const v = new Set([...c.keys(), ...A.filter((f) => f.grp.mat === e).map((f) => f.grp.ck)]),
      y = (f) =>
        f.side === e.side &&
        f.shadowSide === e.shadowSide &&
        !(f.alphaTest > 0) &&
        !f.displacementMap &&
        !(f.clippingPlanes && f.clippingPlanes.length) &&
        f.visible &&
        !f.wireframe,
      m = new Map();
    for (const f of A) {
      const { grp: b, items: P, starts: L, geo: F } = f;
      if (b.mat === e) continue;
      let D = f.nCast;
      if (D > 0 && y(b.mat) && P.every((H) => !H.cast || v.has(H.ck))) {
        for (let H = 0; H < f.nCastItems; H++) {
          let st = m.get(P[H].ck);
          (st || m.set(P[H].ck, (st = [])),
            st.push({ P: F.attributes.position.array, o: L[H], n: L[H + 1] - L[H] }));
        }
        D = 0;
      }
      b.mat === $o && F.deleteAttribute('uv');
      const O = new qt(F, b.mat);
      (on(O, D, F.attributes.position.count),
        (O.receiveShadow = P[0].receive),
        (O.matrixAutoUpdate = !1),
        r.add(O));
    }
    const R = new Map(A.filter((f) => f.grp.mat === e).map((f) => [f.grp.ck, f]));
    for (const f of v) {
      yield;
      const b = R.get(f),
        P = c.get(f) || [],
        L = m.get(f) || [],
        F = b ? b.geo.attributes.position.count : 0;
      let D = 0,
        O = F;
      for (const it of L) D += it.n;
      for (const it of P) O += it.n;
      O += D;
      const H = b ? b.items.every((it) => it.receive) : !1,
        st = b ? b.items.some((it) => it.receive) : !1,
        N = !P.length && (H || !st);
      let xt = b && b.geo;
      if (!N || D) {
        const it = new Float32Array(O * 3),
          ht = new Float32Array(O * 3),
          vt = new Float32Array(O * 3),
          wt = N ? null : new Float32Array(O);
        let bt = 0;
        for (const pt of L) (it.set(pt.P.subarray(pt.o * 3, (pt.o + pt.n) * 3), bt * 3), (bt += pt.n));
        (b &&
          (it.set(b.geo.attributes.position.array, bt * 3),
          ht.set(b.geo.attributes.normal.array, bt * 3),
          vt.set(b.geo.attributes.color.array, bt * 3),
          wt &&
            b.items.forEach((pt, Dt) => {
              pt.receive && wt.fill(1, bt + b.starts[Dt], bt + b.starts[Dt + 1]);
            }),
          (bt += F)),
          wt && wt.fill(2, bt));
        for (const pt of P) bt = bn(it, ht, bt, pt.P, pt.N, pt.o, pt.n, pt.w, pt.e);
        (b && b.geo.dispose(),
          (xt = new Ae()),
          xt.setAttribute('position', new Ot(it, 3)),
          xt.setAttribute('normal', new Ot(ht, 3)),
          xt.setAttribute('color', new Ot(vt, 3)),
          wt && xt.setAttribute('flag', new Ot(wt, 1)),
          yield* $s(xt, !1));
      } else xt.deleteAttribute('uv');
      const et = new qt(xt, N ? e : Wa(e));
      (on(et, D + (b ? b.nCast : 0), O, D), (et.receiveShadow = st), (et.matrixAutoUpdate = !1), r.add(et));
    }
  }
}
function ge(t, r) {
  const e = document.createElement('canvas');
  return ((e.width = t), (e.height = r), e);
}
function Ce(t, r = !0) {
  const e = new ga(t);
  return ((e.colorSpace = hn), r && (e.wrapS = e.wrapT = zs), (e.anisotropy = 4), e);
}
const Ar = {
    [Gs]: 'LinearToneMapping',
    [Os]: 'ReinhardToneMapping',
    [Is]: 'CineonToneMapping',
    [Fs]: 'ACESFilmicToneMapping',
    [Ds]: 'AgXToneMapping',
    [_s]: 'NeutralToneMapping',
  },
  Tr = `
#include <common>
#include <fog_pars_vertex>
varying vec2 vUv;
void main() {
	vUv = uv;
	vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}`,
  Lr = `
uniform sampler2D map;
varying vec2 vUv;
#include <common>
#include <fog_pars_fragment>
void main() {
	gl_FragColor = vec4( texture2D( map, vUv ).rgb, 1.0 );
	#include <fog_fragment>
}`;
class Rr {
  constructor(r, e) {
    ((this.renderer = r), (this.world = e), (this.surfaces = []), (this.was = [0, 0, 0, -1, 0]));
    const n = new Ae();
    (n.setAttribute('position', new Ot(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)),
      n.setAttribute('uv', new Ot(new Float32Array([0, 0, 2, 0, 0, 2]), 2)),
      (this.white = new Ps(new Uint8Array([255, 255, 255, 255]), 1, 1)),
      (this.white.needsUpdate = !0),
      (this.bakeMat = null),
      (this.tone = -1),
      (this.quad = new qt(n, null)),
      (this.quad.frustumCulled = !1),
      (this.scene = new As()),
      this.scene.add(this.quad),
      (this.cam = new Ts(-1, 1, 1, -1, 0, 1)),
      (this.k = new Mt()));
  }
  material() {
    const r = this.renderer.toneMapping;
    if (this.bakeMat && this.tone === r) return this.bakeMat;
    this.bakeMat && this.bakeMat.dispose();
    const e = Ar[r];
    return (
      (this.tone = r),
      (this.bakeMat = new q0({
        uniforms: { tSrc: { value: null }, uK: { value: new Mt() } },
        vertexShader: `varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`,
        fragmentShader: `
uniform sampler2D tSrc;
uniform vec3 uK;
varying vec2 vUv;
#include <common>
#include <tonemapping_pars_fragment>
void main() {
	// (three.js puts its colour-space functions, sRGBTransferOETF among them, at the head of every shader)
	vec3 c = texture2D( tSrc, vUv ).rgb * uK;
	${e ? `c = ${e}( c );` : ''}
	gl_FragColor = sRGBTransferOETF( vec4( c, 1.0 ) );
}`,
        depthTest: !1,
        depthWrite: !1,
        toneMapped: !1,
      })),
      this.bakeMat
    );
  }
  surface(r, e = 16777215) {
    const n = new q0({
        uniforms: va.merge([ya.fog, { map: { value: null } }]),
        vertexShader: Tr,
        fragmentShader: Lr,
        fog: !0,
        toneMapped: !1,
      }),
      o = {
        src: null,
        version: -1,
        color: new ut(e),
        rt: null,
        material: n,
        setSource: (l) => {
          l !== o.src && ((o.src = l), (o.version = -1));
        },
      };
    return (o.setSource(r), this.surfaces.push(o), o);
  }
  light() {
    let r = null,
      e = null,
      n = !1;
    for (const l of this.world.children)
      !l.isLight ||
        !l.visible ||
        (l.isDirectionalLight && !r ? (r = l) : l.isHemisphereLight && !e ? (e = l) : (n = !0));
    if (n) return !1;
    const o = this.k.set(0, 0, 0);
    if (r) {
      const l = r.position.x - r.target.position.x,
        i = r.position.y - r.target.position.y,
        a = r.position.z - r.target.position.z,
        c = i / (Math.hypot(l, i, a) || 1),
        x = ka.image,
        M = x.data[Math.min(x.width - 1, Math.max(0, Math.floor((c * 0.5 + 0.5) * x.width)))] / 255;
      o.set(r.color.r, r.color.g, r.color.b).multiplyScalar(r.intensity * M);
    }
    return (
      e &&
        ((o.x += e.color.r * e.intensity),
        (o.y += e.color.g * e.intensity),
        (o.z += e.color.b * e.intensity)),
      o.multiplyScalar(1 / Math.PI),
      !0
    );
  }
  bake() {
    const r = this.renderer,
      e = this.k,
      n = this.was,
      o =
        Math.abs(e.x - n[0]) > 5e-5 ||
        Math.abs(e.y - n[1]) > 5e-5 ||
        Math.abs(e.z - n[2]) > 5e-5 ||
        r.toneMapping !== n[3] ||
        r.toneMappingExposure !== n[4];
    o && ((n[0] = e.x), (n[1] = e.y), (n[2] = e.z), (n[3] = r.toneMapping), (n[4] = r.toneMappingExposure));
    let l = null,
      i = null,
      a = !1;
    for (const c of this.surfaces) {
      const x = c.src ? c.src.version : 0;
      if (!o && c.rt && x === c.version) continue;
      const M = c.src && c.src.image,
        A = M ? M.width : 1,
        v = M ? M.height : 1;
      if (!c.rt || c.rt.width !== A || c.rt.height !== v) {
        (c.rt && c.rt.dispose(), (c.rt = new Ls(A, v, { depthBuffer: !1, colorSpace: Ma })));
        const y = c.rt.texture;
        ((y.name = 'world.flatLit'),
          M && ((y.generateMipmaps = !0), (y.minFilter = Rs), (y.anisotropy = c.src.anisotropy)),
          (c.material.uniforms.map.value = y));
      }
      (l ||
        ((l = this.material()),
        (i = r.getRenderTarget()),
        (a = r.autoClear),
        (r.autoClear = !0),
        (this.quad.material = l)),
        (l.uniforms.tSrc.value = c.src || this.white),
        l.uniforms.uK.value.set(e.x * c.color.r, e.y * c.color.g, e.z * c.color.b),
        r.setRenderTarget(c.rt),
        r.render(this.scene, this.cam),
        (c.version = x),
        c.src && c.src.dispose());
    }
    l && (r.setRenderTarget(i), (r.autoClear = a));
  }
  dispose() {
    for (const r of this.surfaces) (r.rt && r.rt.dispose(), r.material.dispose());
    (this.bakeMat && this.bakeMat.dispose(), this.white.dispose(), this.quad.geometry.dispose());
  }
}
const _r = (t, r) => `
${r ? 'uniform sampler2D tBasalt;' : ''}
uniform sampler2D tAtlas;
uniform sampler2D uOver;
uniform sampler2D uLight;
uniform vec3 uSeamGlow;
uniform vec3 uLamp;
uniform vec3 uRoadCol[ 4 ];
uniform vec4 uPool; // x: the light × the colour, y: the light + , z: a far lantern's pool, w: its radius
uniform vec4 uFade; // the focus (x, z); where the far lanterns fade along the view (from, to)
varying vec2 vW;
const float HC_SLAB = ${Bt.toFixed(5)}, HC_CS = ${f0.toFixed(6)}, HC_OV = ${t.toFixed(2)};
const float HC_TINT[ 5 ] = float[ 5 ]( ${Da.map((e) => e.toFixed(3)).join(', ')} );
uint hcHash( ivec2 c ) {
	uint h = ( uint( c.x + 8192 ) * 73856093u ) ^ ( uint( c.y + 8192 ) * 19349663u );
	h ^= h >> 13u; h *= 0x5bd1e995u; h ^= h >> 15u;
	return h;
}
vec2 hcRot( vec2 p, uint k ) { return k == 0u ? p : k == 1u ? vec2( p.y, - p.x ) : k == 2u ? - p : vec2( - p.y, p.x ); }
float hcPool( float d ) { float t = clamp( 1.0 - d / uPool.w, 0.0, 1.0 ); return t * t; }
float hcSnap( float v, float o, float s ) { return o + s * floor( ( v - o ) / s + 0.5 ); }
vec3 hcField( vec2 w, out float seam, out float ovA ) {
	vec2 cf = floor( ( w + 4.5 ) / 9.0 ), loc = w - cf * 9.0;
	uint h = hcHash( ivec2( cf ) ), rk = ( h >> 2u ) & 3u;
	vec2 r = hcRot( loc, rk ), k2 = vec2( HC_CS / HC_SLAB, - HC_CS / HC_SLAB );
	vec2 gx = hcRot( dFdx( w ), rk ) * k2, gy = hcRot( dFdy( w ), rk ) * k2;
	vec2 uv = vec2( float( h & 3u ) * HC_CS, 1.0 - HC_CS ) + clamp( vec2( r.x / HC_SLAB + 0.5, 0.5 - r.y / HC_SLAB ), 0.004, 0.996 ) * HC_CS;
	vec3 col = textureGrad( tAtlas, uv, gx, gy ).rgb * HC_TINT[ ( h >> 4u ) % 5u ];
	float e = max( abs( loc.x ), abs( loc.y ) ), aa = fwidth( e ) * 0.75 + 1e-4;
	${r ? eo.galleryStone : ''}
	seam = smoothstep( HC_SLAB * 0.5 - aa, HC_SLAB * 0.5 + aa, e );
	// In a seam the camera (from the south-east) sees down the wall of the tile beyond, as between the moving slabs: its
	// bronze lip, the lacquer darkening down it, the furnace's glow at its foot (v: 0 at the lip … 1 at the near tile)
	float sl = abs( loc.x ) > abs( loc.y ) ? loc.x : loc.y, gap = 9.0 - HC_SLAB;
	float v = clamp( ( sl > 0.0 ? sl - HC_SLAB * 0.5 : sl + 9.0 - HC_SLAB * 0.5 ) / gap, 0.0, 1.0 );
	vec3 wall = v < 0.1 ? mix( vec3( 0.155, 0.085, 0.030 ), vec3( 0.025, 0.010, 0.005 ), v / 0.1 )
		: v < 0.5 ? mix( vec3( 0.025, 0.010, 0.005 ), vec3( 0.011, 0.005, 0.003 ), ( v - 0.1 ) / 0.4 )
		: mix( vec3( 0.011, 0.005, 0.003 ), vec3( 0.004, 0.0025, 0.0018 ), ( v - 0.5 ) / 0.5 );
	col = mix( col, wall, seam );
	float vs = mix( 0.3, 1.0, v );
	seam *= vs * vs; // (what the seam glows: the foot of the wall)
	float o = max( abs( w.x ), abs( w.y ) );
	vec2 ouv = vec2( w.x, - w.y ) / ( 2.0 * HC_OV ) + 0.5;
	vec2 ogx = vec2( dFdx( w.x ), - dFdx( w.y ) ) / ( 2.0 * HC_OV ), ogy = vec2( dFdy( w.x ), - dFdy( w.y ) ) / ( 2.0 * HC_OV );
	vec3 light = vec3( 0.0 );
	ovA = 0.0;
	if ( o < HC_OV ) {
		vec4 ov = textureGrad( uOver, ouv, ogx, ogy );
		col = mix( col, ov.rgb, ov.a );
		ovA = ov.a;
		light = textureGrad( uLight, ouv, ogx, ogy ).rgb;
	}
	if ( o > HC_OV - 1.0 ) {
		vec2 q = w - uFade.xy;
		float fade = uPool.z * ( 1.0 - smoothstep( uFade.z, uFade.w, - ( q.x + q.y ) * 0.70711 ) );
		// the rows: lines every 27 through the tile corners at 13.5 + 27k, a lantern at every tile corner along them
		// (where a row crosses a road, the road's lantern stands instead)
		vec2 a = vec2( hcSnap( w.x, 13.5, 27.0 ), hcSnap( w.y, 4.5, 9.0 ) ), b = vec2( hcSnap( w.x, 4.5, 9.0 ), hcSnap( w.y, 13.5, 27.0 ) );
		float da = abs( a.y ) < 9.0 ? 99.0 : distance( w, a ), db = abs( b.x ) < 9.0 ? 99.0 : distance( w, b );
		light += uLamp * ( fade * hcPool( min( da, db ) ) );
		// the roads: a lantern in the road's colour at every tile corner either side of it
		if ( abs( w.x ) < 9.0 ) light += uRoadCol[ w.y < 0.0 ? 0 : 2 ] * ( fade * hcPool( distance( w, vec2( sign( w.x ) * 4.5, hcSnap( w.y, 4.5, 9.0 ) ) ) ) );
		if ( abs( w.y ) < 9.0 ) light += uRoadCol[ w.x > 0.0 ? 1 : 3 ] * ( fade * hcPool( distance( w, vec2( hcSnap( w.x, 4.5, 9.0 ), sign( w.y ) * 4.5 ) ) ) );
	}
	return col * ( 1.0 + light * uPool.x ) + light * uPool.y;
}
`;
function Dr(t, r) {
  const e = _r(r, t.tBasalt),
    n = t.tBasalt ? 'position.xz' : '( modelMatrix * vec4( position, 1.0 ) ).xz',
    o = Go(16777215, { polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
  ((o.onBeforeCompile = (i) => {
    (Object.assign(i.uniforms, t),
      (i.vertexShader = i.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec2 vW;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
	vW = ` +
            n +
            ';',
        )),
      (i.fragmentShader = i.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
` + e,
        )
        .replace(
          '#include <map_fragment>',
          `float hcS, hcO;
	diffuseColor.rgb *= hcField( vW, hcS, hcO );`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
	totalEmissiveRadiance += uSeamGlow * ( hcS * ( 1.0 - hcO ) );`,
        )));
  }),
    (o.customProgramCacheKey = () => 'hc-field'));
  const l = new q0({
    uniforms: { ...va.merge([ya.fog]), ...t },
    vertexShader: `
#include <common>
#include <fog_pars_vertex>
varying vec2 vW;
void main() {
	vW = ${n};
	vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}`,
    fragmentShader: `
uniform vec3 uK;
#include <common>
#include <fog_pars_fragment>
${e}
void main() {
	float s, o;
	vec3 c = hcField( vW, s, o ) * uK + uSeamGlow * ( s * ( 1.0 - o ) );
	gl_FragColor = vec4( c, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,
    fog: !0,
    polygonOffset: !0,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -4,
  });
  return { toon: o, flat: l };
}
const Fr = Xs.huyenco,
  {
    BOUNDS: Ct,
    GATES: m0,
    LANES: we,
    ROUTES: nn,
    LINKS: Ir,
    KING_SPOTS: Ee,
    SHOPS: Mo,
    CAMPS: x0,
    HERO_SPAWN: Pt,
    NPC_SPOTS: oo,
  } = Fr,
  N0 = ['low', 'mid', 'high'],
  At = qs,
  De = 192,
  g0 = 47.25,
  Fe = At + 225,
  gt = { r: 22.9, a: 22.5 },
  Qo = Math.SQRT1_2,
  dt = Math.PI * 2,
  Rt = Math.PI / 2,
  Oo = m0.slice(0, 4).map((t) => [t.nx, t.nz]),
  w0 = [-20, 35, 12],
  j0 = -w0[0] / w0[1],
  X0 = -w0[2] / w0[1],
  xo = [13780271, 3900118, 4173391, 14725690, 15251552],
  fa = { kingSpider: 'moc', kingPainter: 'kim', kingDrum: 'hoa', kingIncense: 'thuy' },
  no = { x: 7.5, z: 10.5, r: 3 },
  Mn = (t) => {
    const r = Math.hypot(t.x, t.z) || 1;
    return [-t.x / r, -t.z / r];
  },
  an = we.flatMap((t, r) => [
    { id: `road ${t.id}`, pts: nn[r][r], ends: [r] },
    { id: `road ${t.id} to the heart`, pts: nn[r][ee], ends: [ee] },
    { id: `link ${t.id} to the heart`, pts: Ir[r][ee], ends: [r, ee] },
  ]),
  b0 = Ee.map((t) => ({ id: `march ${t.type}`, pts: [[t.x, t.z], we[t.lane].pts[1]] })),
  ye = 2.8,
  vn = 6,
  Ha = 2.2,
  sn = 3,
  M0 = we.map((t) => t.pts[0]),
  Pe = { at: Math.hypot(...M0[0]) + 2, x: 3.6, r: 0.45, spawnClear: 3 },
  Ba = M0.flatMap(([t, r]) => {
    const e = Math.hypot(t, r),
      n = t / e,
      o = r / e;
    return [-1, 1].map((l) => [n * Pe.at - o * l * Pe.x, o * Pe.at + n * l * Pe.x]);
  }),
  da = (t) =>
    !!t &&
    Ba.some(
      ([r, e]) => Math.abs(t.x - r) < 0.001 && Math.abs(t.z - e) < 0.001 && Math.abs(t.r - Pe.r) < 0.001,
    ),
  Ho = [
    ...Ee.map((t) => ({ what: `king ground ${t.type}`, x: t.x, z: t.z, r: t.r })),
    ...x0.map((t) => ({ what: `lair ${t.id}`, x: t.x, z: t.z, r: t.r })),
  ];
function Bo(t, r, e = an) {
  let n = 1 / 0;
  for (const o of e)
    for (let l = 0; l < o.pts.length - 1; l++) {
      const i = u0(t, r, o.pts[l][0], o.pts[l][1], o.pts[l + 1][0], o.pts[l + 1][1]);
      i < n && (n = i);
    }
  return n;
}
function Or(t, r, e) {
  const [n, o] = Mn(e),
    l = t - e.x,
    i = r - e.z,
    a = Math.hypot(l, i);
  return a < 0.3 ? 0 : (l * n + i * o) / a >= Math.cos((80 * Math.PI) / 180) ? Math.max(0, a - Ha) : a - 0.3;
}
const Gr = { minX: -At, maxX: At, minZ: -At, maxZ: At },
  Ua = (t, r, e) => No(t, r, Gr) < e,
  rn = (t, r, e, n = 0) =>
    Math.abs(t) + e <= gt.a - n && Math.abs(r) + e <= gt.a - n && Math.hypot(t, r) - e >= gt.r + n,
  Er = (t) =>
    [
      [t.minX, t.minZ],
      [t.maxX, t.minZ],
      [t.minX, t.maxZ],
      [t.maxX, t.maxZ],
    ].every(([r, e]) => Math.abs(r) <= gt.a && Math.abs(e) <= gt.a) &&
    No(0, 0, t) >= gt.r &&
    Math.sign(t.minX) === Math.sign(t.maxX) &&
    Math.sign(t.minZ) === Math.sign(t.maxZ);
function $r(t, r, e, n = 0.05) {
  if (Bo(t, r) < ye + e + n || Bo(t, r, b0) < sn + e + n) return !1;
  for (const [o, l] of M0) if (Math.hypot(t - o, r - l) < vn + e + n) return !1;
  if (Math.hypot(t - Pt.x, r - Pt.z) < Pt.r + e + n || Math.hypot(t - no.x, r - no.z) < no.r + e + n)
    return !1;
  for (const o of Mo) if (Or(t, r, o) < e + n) return !1;
  for (const o of Ho) if (Math.hypot(t - o.x, r - o.z) < o.r + e + n) return !1;
  for (const [o, l] of Object.values(oo)) if (Math.hypot(t - o, r - l) < 0.6 + e + n) return !1;
  return !(Ua(t, r, e) && !rn(t, r, e, n));
}
function Wr(t, r, e = {}) {
  const n = e.objective || null,
    o = [],
    l = Object.values(oo),
    i = [
      ...t.map((a, c) => ({ kind: 'circle', i: c, c: a })),
      ...r.map((a, c) => ({ kind: 'box', i: c, b: a })),
    ];
  for (const a of i) {
    const c = (y, m) => (a.c ? Math.hypot(y - a.c.x, m - a.c.z) - a.c.r : No(y, m, a.b)),
      x = a.c ? [a.c.x, a.c.z, a.c.r] : [a.b.minX, a.b.maxX, a.b.minZ, a.b.maxZ],
      M = n ? n.get(a.c || a.b) === 'keep' : a.c ? Math.hypot(a.c.x, a.c.z) + a.c.r <= he.r + 0.01 : !1;
    if (!M)
      for (const y of an)
        for (let m = 0; m < y.pts.length - 1; m++) {
          const [R, f] = y.pts[m],
            [b, P] = y.pts[m + 1],
            L = a.c ? u0(a.c.x, a.c.z, R, f, b, P) - a.c.r : ua(R, f, b, P, a.b);
          L < ye - 1e-6 &&
            o.push({
              what: `${y.id} seg ${m}`,
              kind: a.kind,
              index: a.i,
              shape: x,
              dist: +L.toFixed(3),
              need: ye,
            });
        }
    for (const y of b0)
      for (let m = 0; m < y.pts.length - 1; m++) {
        const [R, f] = y.pts[m],
          [b, P] = y.pts[m + 1],
          L = a.c ? u0(a.c.x, a.c.z, R, f, b, P) - a.c.r : ua(R, f, b, P, a.b);
        L < sn - 1e-6 &&
          o.push({
            what: `${y.id} seg ${m}`,
            kind: a.kind,
            index: a.i,
            shape: x,
            dist: +L.toFixed(3),
            need: sn,
          });
      }
    M ||
      ((a.c
        ? Ua(a.c.x, a.c.z, a.c.r)
        : No(0, 0, a.b) < 1 / 0 &&
          !(a.b.minX >= At || a.b.maxX <= -At || a.b.minZ >= At || a.b.maxZ <= -At)) &&
        !(a.c ? rn(a.c.x, a.c.z, a.c.r) : Er(a.b)) &&
        o.push({ what: 'on the moving floor', kind: a.kind, index: a.i, shape: x, dist: 0, need: 0 }));
    for (const y of we) {
      const m = c(y.pts[0][0], y.pts[0][1]),
        R = da(a.c) ? Pe.spawnClear : vn;
      m < R - 1e-6 &&
        o.push({ what: `spawn ${y.id}`, kind: a.kind, index: a.i, shape: x, dist: +m.toFixed(3), need: R });
    }
    {
      const [y, m, R, f] = a.c
        ? [a.c.x - a.c.r, a.c.x + a.c.r, a.c.z - a.c.r, a.c.z + a.c.r]
        : [a.b.minX, a.b.maxX, a.b.minZ, a.b.maxZ];
      (m <= Ct.minX || y >= Ct.maxX || f <= Ct.minZ || R >= Ct.maxZ) &&
        o.push({ what: 'beyond the edge', kind: a.kind, index: a.i, shape: x, dist: 0, need: 0 });
    }
    const A = c(Pt.x, Pt.z);
    A < Pt.r - 1e-6 &&
      o.push({ what: 'hero spawn', kind: a.kind, index: a.i, shape: x, dist: +A.toFixed(3), need: Pt.r });
    const v = c(no.x, no.z);
    v < no.r - 1e-6 &&
      o.push({ what: 'lobby spot', kind: a.kind, index: a.i, shape: x, dist: +v.toFixed(3), need: no.r });
    for (const y of Ho) {
      const m = c(y.x, y.z);
      m < y.r - 1e-6 &&
        o.push({ what: y.what, kind: a.kind, index: a.i, shape: x, dist: +m.toFixed(3), need: y.r });
    }
    for (const y of Mo) {
      const m = c(y.x, y.z);
      m < 0.3 - 1e-6 &&
        o.push({
          what: `shop ${y.id} keeper`,
          kind: a.kind,
          index: a.i,
          shape: x,
          dist: +m.toFixed(3),
          need: 0.3,
        });
      const [R, f] = Mn(y),
        b = Math.atan2(f, R);
      for (const P of [0.6, 1.2, 1.8, Ha])
        for (let L = -80; L <= 80; L += 10) {
          const F = b + (L * Math.PI) / 180,
            D = y.x + Math.cos(F) * P,
            O = y.z + Math.sin(F) * P,
            H = c(D, O);
          if (H < -1e-6) {
            o.push({
              what: `shop ${y.id} front`,
              kind: a.kind,
              index: a.i,
              shape: x,
              dist: +H.toFixed(3),
              need: 0,
              at: [+D.toFixed(2), +O.toFixed(2)],
            });
            break;
          }
        }
    }
    for (const [y, m] of l) {
      const R = c(y, m);
      R < 0.6 - 1e-6 &&
        o.push({
          what: `npc spot ${y},${m}`,
          kind: a.kind,
          index: a.i,
          shape: x,
          dist: +R.toFixed(3),
          need: 0.6,
        });
    }
  }
  for (const a of Mo) {
    const c = Bo(a.x, a.z);
    (c < ye + 0.3 - 1e-6 &&
      o.push({
        what: `shop ${a.id} keeper in a corridor`,
        kind: 'corridor',
        index: -1,
        shape: [a.x, a.z],
        dist: +c.toFixed(3),
        need: ye + 0.3,
      }),
      rn(a.x, a.z, 0.3) ||
        o.push({
          what: `shop ${a.id} keeper off the frame`,
          kind: 'floor',
          index: -1,
          shape: [a.x, a.z],
          dist: 0,
          need: 0,
        }));
  }
  for (const [a, [c, x]] of Object.entries(oo)) {
    const M = Bo(c, x);
    M < ye - 1e-6 &&
      o.push({
        what: `npc ${a} in a corridor`,
        kind: 'corridor',
        index: -1,
        shape: [c, x],
        dist: +M.toFixed(3),
        need: ye,
      });
  }
  {
    const a = Bo(Pt.x, Pt.z) - Pt.r;
    a < ye - 1e-6 &&
      o.push({
        what: 'hero spawn in a corridor',
        kind: 'corridor',
        index: -1,
        shape: [Pt.x, Pt.z, Pt.r],
        dist: +a.toFixed(3),
        need: ye,
      });
  }
  for (const a of Ee) {
    const c = we[a.lane];
    ((a.x - a.r < Ct.minX || a.x + a.r > Ct.maxX || a.z - a.r < Ct.minZ || a.z + a.r > Ct.maxZ) &&
      o.push({
        what: `king ground ${a.type} outside the bounds`,
        kind: 'zone',
        index: -1,
        shape: [a.x, a.z, a.r],
        dist: 0,
        need: a.r,
      }),
      c &&
        Math.hypot(c.pts[0][0] - a.x, c.pts[0][1] - a.z) < a.r - 1 &&
        o.push({
          what: `king ground ${a.type} over spawn ${c.id}`,
          kind: 'zone',
          index: -1,
          shape: [a.x, a.z, a.r],
          dist: 0,
          need: a.r - 1,
        }));
  }
  {
    const a = Hr(t, r, Pt, Ct);
    for (const c of Mo)
      a.near(c.x, c.z, 1.5) ||
        o.push({
          what: `shop ${c.id} unreachable`,
          kind: 'nav',
          index: -1,
          shape: [c.x, c.z],
          dist: +a.dist(c.x, c.z).toFixed(3),
          need: 1.5,
        });
    for (const c of Ho)
      a.near(c.x, c.z, 1) ||
        o.push({
          what: `${c.what} unreachable`,
          kind: 'nav',
          index: -1,
          shape: [c.x, c.z],
          dist: +a.dist(c.x, c.z).toFixed(3),
          need: 1,
        });
    for (const c of we) {
      const [x, M] = c.pts[0];
      a.near(x, M, 1) ||
        o.push({
          what: `spawn ${c.id} unreachable`,
          kind: 'nav',
          index: -1,
          shape: [x, M],
          dist: +a.dist(x, M).toFixed(3),
          need: 1,
        });
    }
    m0.forEach((c, x) => {
      const M = c.heart ? c.faces.map((A) => [A.nx * A.front, A.nz * A.front]) : [Ks(c)];
      for (const [A, v] of M)
        a.near(A, v, 1) ||
          o.push({
            what: `gate ${c.id} front unreachable`,
            kind: 'nav',
            index: x,
            shape: [A, v],
            dist: +a.dist(A, v).toFixed(3),
            need: 1,
          });
    });
  }
  return {
    violations: o,
    checked: {
      circles: t.length,
      boxes: r.length,
      lanes: we.length,
      gateRoutes: an.length,
      walks: b0.length,
      zones: Ho.length,
      shops: Mo.length,
      gatePosts: t.filter(da).length,
      bounds: [Ct.minX, Ct.maxX, Ct.minZ, Ct.maxZ],
    },
  };
}
const sl = Wr,
  No = (t, r, e) => Math.hypot(t - d0(t, e.minX, e.maxX), r - d0(r, e.minZ, e.maxZ));
function ua(t, r, e, n, o) {
  let l = 1 / 0;
  const i = Math.hypot(e - t, n - r),
    a = Math.max(1, Math.ceil(i / 0.02));
  for (let c = 0; c <= a; c++) {
    const x = c / a;
    l = Math.min(l, No(t + (e - t) * x, r + (n - r) * x, o));
  }
  for (const [c, x] of [
    [o.minX, o.minZ],
    [o.maxX, o.minZ],
    [o.minX, o.maxZ],
    [o.maxX, o.maxZ],
  ])
    l = Math.min(l, u0(c, x, t, r, e, n));
  return l;
}
function Hr(t, r, e, n, o = 1, l = 0.55) {
  const i = za(n, t, r),
    a = n.minX,
    c = n.minZ,
    x = Math.floor((n.maxX - n.minX) / o) + 1,
    M = Math.floor((n.maxZ - n.minZ) / o) + 1,
    A = new Uint8Array(x * M),
    v = new Uint8Array(x * M),
    y = { x: 0, z: 0 };
  for (let b = 0; b < M; b++)
    for (let P = 0; P < x; P++)
      ((y.x = a + P * o),
        (y.z = c + b * o),
        i(y, l),
        (A[b * x + P] = Math.abs(y.x - (a + P * o)) + Math.abs(y.z - (c + b * o)) < 0.02 ? 1 : 0));
  let m = -1,
    R = 1 / 0;
  for (let b = 0; b < x * M; b++)
    if (A[b]) {
      const P = Math.hypot(a + (b % x) * o - e.x, c + ((b / x) | 0) * o - e.z);
      P < R && ((R = P), (m = b));
    }
  if (m >= 0) {
    const b = [m];
    for (v[m] = 1; b.length;) {
      const P = b.pop(),
        L = P % x,
        F = (P / x) | 0;
      for (const [D, O] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const H = L + D,
          st = F + O,
          N = st * x + H;
        H < 0 || st < 0 || H >= x || st >= M || v[N] || !A[N] || ((v[N] = 1), b.push(N));
      }
    }
  }
  const f = (b, P) => {
    let L = 1 / 0;
    const F = Math.round((b - a) / o),
      D = Math.round((P - c) / o);
    for (let O = D - 3; O <= D + 3; O++)
      for (let H = F - 3; H <= F + 3; H++)
        H < 0 ||
          O < 0 ||
          H >= x ||
          O >= M ||
          !v[O * x + H] ||
          (L = Math.min(L, Math.hypot(a + H * o - b, c + O * o - P)));
    return L;
  };
  return { dist: f, near: (b, P, L) => f(b, P) <= L };
}
function Na(t, r = 0, e = (n, o) => [n, o]) {
  const n = [],
    o = [];
  for (const i of t) {
    const a = i.holes || [],
      c = [i.outer, ...a].flat(),
      x = xa.triangulateShape(
        i.outer.map(([M, A]) => new ko(M, A)),
        a.map((M) => M.map(([A, v]) => new ko(A, v))),
      );
    for (let [M, A, v] of x) {
      const y = c[M],
        m = c[A],
        R = c[v];
      (m[1] - y[1]) * (R[0] - y[0]) - (m[0] - y[0]) * (R[1] - y[1]) < 0 && ([A, v] = [v, A]);
      for (const f of [M, A, v]) (n.push(c[f][0], r, c[f][1]), o.push(...e(c[f][0], c[f][1])));
    }
  }
  const l = new Ae();
  return (
    l.setAttribute('position', new oe(n, 3)),
    l.setAttribute(
      'normal',
      new oe(
        new Float32Array(n.length).map((i, a) => (a % 3 === 1 ? 1 : 0)),
        3,
      ),
    ),
    l.setAttribute('uv', new oe(o, 2)),
    l
  );
}
function ln(t, r, e, n = 4.5) {
  let o = 0;
  for (let A = 0; A < t.length; A++) {
    const v = t[A],
      y = t[(A + 1) % t.length];
    o += v[0] * y[1] - y[0] * v[1];
  }
  o < 0 && (t = t.slice().reverse());
  const l = Na([{ outer: t }], e, (A, v) => [A / n, v / n]),
    i = Array.from(l.attributes.position.array),
    a = Array.from(l.attributes.normal.array),
    c = Array.from(l.attributes.uv.array);
  let x = 0;
  for (let A = 0; A < t.length; A++) {
    const v = t[A],
      y = t[(A + 1) % t.length],
      m = y[0] - v[0],
      R = y[1] - v[1],
      f = Math.hypot(m, R);
    if (f < 1e-6) continue;
    const b = [R / f, 0, -m / f],
      P = x / n,
      L = (x + f) / n,
      F = r / n,
      D = e / n;
    x += f;
    for (const O of [
      [v[0], e, v[1]],
      [y[0], r, y[1]],
      [v[0], r, v[1]],
      [v[0], e, v[1]],
      [y[0], e, y[1]],
      [y[0], r, y[1]],
    ])
      (i.push(...O), a.push(...b));
    c.push(P, D, L, F, P, F, P, D, L, D, L, F);
  }
  const M = new Ae();
  return (
    M.setAttribute('position', new oe(i, 3)),
    M.setAttribute('normal', new oe(a, 3)),
    M.setAttribute('uv', new oe(c, 2)),
    M
  );
}
const cn = (t, r, e, n, o = 0, l = 0) =>
  Array.from({ length: n + 1 }, (i, a) => {
    const c = r + ((e - r) * a) / n;
    return [o + Math.cos(c) * t, l + Math.sin(c) * t];
  });
function re(t, r, e, n, o, l, i = 24, a = 0, c = 0) {
  const x = cn(r, e, n, i, a, c),
    M = cn(t, n, e, i, a, c);
  return Math.abs(n - e) >= dt - 1e-6
    ? ke([
        { g: re(t, r, e, e + Math.PI, o, l, Math.ceil(i / 2), a, c) },
        { g: re(t, r, e + Math.PI, n, o, l, Math.ceil(i / 2), a, c) },
      ])
    : ln([...x, ...M], o, l);
}
const fn = (t) => {
    const r = Math.sqrt(gt.r * gt.r - gt.a * gt.a);
    return [
      [gt.a, gt.a],
      [gt.a, r],
      ...cn(gt.r, Math.atan2(r, gt.a), Math.atan2(gt.a, r), 18).slice(1, -1),
      [r, gt.a],
    ].map(([e, n]) => ja(e, n, t * Rt));
  },
  ja = (t, r, e) => {
    const n = Math.cos(e),
      o = Math.sin(e);
    return [t * n + r * o, -t * o + r * n];
  },
  dn = { pools: [] };
function ha(t, r = 2048) {
  const e = r / t,
    n = ge(r, r),
    o = n.getContext('2d'),
    l = (m) => (m / t + 0.5) * r,
    i = (m) => (m / t + 0.5) * r,
    a = pe(2718),
    c = (m, R, f, b, P, L) => {
      (m.moveTo(l(R) + b * e * Math.cos(L), i(f) + b * e * Math.sin(L)),
        m.ellipse(l(R), i(f), Math.max(0.01, b * e), Math.max(0.01, P * e), L, 0, dt));
    },
    x = (m, R, f, b, P, L = 0.6) => {
      const F = o.createRadialGradient(l(m), i(R), 0, l(m), i(R), f * e);
      (F.addColorStop(0, b),
        F.addColorStop(L, b),
        F.addColorStop(1, P),
        (o.fillStyle = F),
        o.beginPath(),
        o.arc(l(m), i(R), f * e, 0, dt),
        o.fill());
    },
    M = (m, R, f) => {
      ((o.strokeStyle = R),
        (o.lineWidth = f * e),
        (o.lineCap = 'round'),
        (o.lineJoin = 'round'),
        o.stroke(m));
    },
    A = (m, R) => {
      ((o.fillStyle = R), o.fill(m));
    };
  {
    o.save();
    const m = new Path2D();
    for (let et = 0; et < 4; et++)
      (fn(et).forEach(([it, ht], vt) => (vt ? m.lineTo(l(it), i(ht)) : m.moveTo(l(it), i(ht)))),
        m.closePath());
    o.clip(m);
    const R = gt.a + 0.5,
      f = Math.max(64, Math.min(512, Math.round((r * 2 * R) / t / 4))),
      b = ge(f, f),
      P = b.getContext('2d'),
      L = P.createImageData(f, f),
      F = L.data,
      D = [
        [60, 32, 19],
        [111, 76, 41],
      ];
    for (let et = 0; et < f; et++)
      for (let it = 0; it < f; it++) {
        const ht = ((it + 0.5) / f - 0.5) * 2 * R,
          vt = ((et + 0.5) / f - 0.5) * 2 * R,
          wt = 0.35 + 0.5 * oa(ht * 0.05, vt * 0.05, 3),
          bt = s0(0.6, 0.72, oa(ht * 0.11 + 9, vt * 0.11, 7, 3)),
          pt = (et * f + it) * 4;
        ((F[pt] = Ie(Ie(D[0][0], D[1][0], wt), 58, bt * 0.6)),
          (F[pt + 1] = Ie(Ie(D[0][1], D[1][1], wt), 80, bt * 0.6)),
          (F[pt + 2] = Ie(Ie(D[0][2], D[1][2], wt), 64, bt * 0.6)),
          (F[pt + 3] = 255));
      }
    (P.putImageData(L, 0, 0),
      (o.imageSmoothingEnabled = !0),
      o.drawImage(b, l(-R), i(-R), 2 * R * e, 2 * R * e));
    for (let et = 0; et < 64; et++) {
      const it = ((et + 0.5) * dt) / 64;
      for (const [ht, vt] of [
        [23.1, 1.1],
        [25, 2.6],
        [27.6, 2.8],
      ]) {
        const wt = it + (ht === 25 ? 0.05 : 0),
          bt = Math.cos(wt),
          pt = Math.sin(wt);
        ((o.strokeStyle = 'rgba(10,22,30,0.63)'),
          (o.lineWidth = 0.056 * e),
          o.beginPath(),
          o.moveTo(l(bt * ht), i(pt * ht)),
          o.lineTo(l(bt * (ht + vt)), i(pt * (ht + vt))),
          o.stroke());
      }
    }
    const O = new Path2D(),
      H = new Path2D();
    for (const et of [24.2, 25, 27.6, 30.4]) (O.moveTo(l(et), i(0)), O.arc(l(0), i(0), et * e, 0, dt));
    for (let et = 0; et < 96; et++) {
      const it = (et / 96) * dt;
      (H.moveTo(l(Math.cos(it) * 25), i(Math.sin(it) * 25)),
        H.lineTo(l(Math.cos(it) * (et % 4 ? 25.8 : 26.6)), i(Math.sin(it) * (et % 4 ? 25.8 : 26.6))));
    }
    (M(O, 'rgba(26,16,8,0.55)', 0.09), M(H, 'rgba(26,16,8,0.45)', 0.06));
    const st = new Path2D();
    for (const et of [24.25, 27.65]) (st.moveTo(l(et), i(0)), st.arc(l(0), i(0), et * e, 0, dt));
    M(st, 'rgba(230,190,120,0.18)', 0.04);
    const N = new Path2D(),
      xt = new Path2D();
    for (let et = 0; et < 4; et++) {
      const it = fn(et);
      for (let ht = 0; ht < it.length; ht++) {
        const [vt, wt] = it[ht],
          [bt, pt] = it[(ht + 1) % it.length],
          Dt = Math.hypot(bt - vt, pt - wt);
        for (let kt = 0.6; kt < Dt - 0.3; kt += 1.2) {
          const ne = vt + ((bt - vt) * kt) / Dt,
            Gt = wt + ((pt - wt) * kt) / Dt,
            Te = ne - Math.sign(ne) * 0.55 * (Math.abs(ne) > 22 ? 1 : 0),
            be = Gt - Math.sign(Gt) * 0.55 * (Math.abs(Gt) > 22 ? 1 : 0),
            Ht = Math.hypot(Te, be),
            fe = Ht < 23.5 ? 23.5 / Ht : 1;
          (c(N, Te * fe, be * fe, 0.13, 0.13, 0), c(xt, Te * fe - 0.04, be * fe - 0.04, 0.06, 0.06, 0));
        }
      }
    }
    (A(N, 'rgba(30,20,10,0.6)'),
      A(xt, 'rgba(230,190,120,0.35)'),
      o.save(),
      o.translate(l(20.4), i(20.4)),
      o.rotate(Math.PI / 4),
      (o.fillStyle = 'rgba(96,30,22,0.85)'),
      o.fillRect(-2.6 * e, -1.5 * e, 5.2 * e, 3 * e),
      (o.strokeStyle = 'rgba(200,150,70,0.6)'),
      (o.lineWidth = 0.12 * e),
      o.strokeRect(-2.4 * e, -1.3 * e, 4.8 * e, 2.6 * e),
      (o.strokeStyle = 'rgba(30,60,50,0.6)'),
      (o.lineWidth = 0.08 * e),
      o.strokeRect(-2.1 * e, -1 * e, 4.2 * e, 2 * e));
    for (let et = -7; et <= 7; et++)
      for (const it of [-1, 1])
        ((o.fillStyle = et % 2 ? '#af7142' : '#d2a56b'),
          o.fillRect(et * 0.15 * e, it * 1.49 * e, 0.055 * e, it * 0.22 * e));
    for (let et = -3; et <= 3; et++)
      (o.save(),
        o.translate(et * 0.54 * e, 0),
        o.rotate(Math.PI / 4),
        (o.fillStyle = et % 2 ? '#8d322a' : '#5a2b17'),
        o.fillRect(-0.19 * e, -0.19 * e, 0.38 * e, 0.38 * e),
        (o.strokeStyle = '#d09255'),
        (o.lineWidth = 0.045 * e),
        o.strokeRect(-0.19 * e, -0.19 * e, 0.38 * e, 0.38 * e),
        o.restore());
    (o.restore(),
      x(Pt.x, Pt.z, Pt.r + 1.5, 'rgba(255,220,160,0.07)', 'rgba(255,220,160,0)', 0.5),
      o.restore());
  }
  (o.save(), o.translate(l(0), i(0)), o.scale(e, e));
  const v = (m, R, f) => {
    ((o.strokeStyle = f), (o.lineWidth = R), o.stroke(m));
  };
  for (const [m, R] of we.entries()) {
    const [f, b] = R.pts[0],
      P = Math.hypot(f, b),
      L = new ut(xo[m]).getStyle();
    (o.save(), o.rotate(m * Rt), (o.fillStyle = 'rgba(29,12,7,0.46)'), o.fillRect(-3, -P, 6, P - At));
    for (const F of [-1, 1]) {
      const D = new Path2D();
      (D.moveTo(3 * F, -At),
        D.lineTo(3 * F, -P),
        v(D, 0.66, '#210f09'),
        v(D, 0.39, '#a0723e'),
        v(D, 0.22, L));
      for (let O = At + 0.65; O < P - 1; O += 2.25)
        ((o.fillStyle = '#c79755'), o.fillRect(3 * F - 0.3, -O, 0.6, 0.1));
    }
    for (let F = At + 4.5; F < P - 2; F += 9) {
      const D = new Path2D();
      (D.moveTo(-1.4, -F - 0.45),
        D.lineTo(0, -F + 0.42),
        D.lineTo(1.4, -F - 0.45),
        v(D, 0.38, '#231109bb'),
        v(D, 0.16, '#d8a75a9c'));
    }
    o.restore();
  }
  for (const {
    pts: [[m, R], [f, b]],
  } of b0) {
    const P = Math.hypot(m - f, R - b);
    (o.save(), o.translate(f, b), o.rotate(Math.atan2(R - b, m - f)));
    for (const L of [-1, 1]) {
      const F = new Path2D();
      (F.moveTo(3.6, L * 2.64), F.lineTo(P - 4.2, L * 2.64), v(F, 0.32, '#1b0f08b0'), v(F, 0.1, '#d4954d91'));
      for (let D = 6; D < P - 5; D += 4.5)
        ((o.fillStyle = '#cd9e5baf'), o.fillRect(D, L * 2.64 - 0.24, 0.16, 0.48));
    }
    o.restore();
  }
  for (const m of Ee) {
    const R = Math.atan2(m.x, m.z);
    (o.save(), o.translate(Math.sign(m.x) * g0, Math.sign(m.z) * g0), o.rotate(-R));
    const f = new Path2D();
    (f.arc(0, 0, 4.05, 0, dt),
      (o.fillStyle = '#29170cec'),
      o.fill(f),
      v(f, 0.31, '#824a25'),
      v(f, 0.09, '#f0bb6b'));
    for (let P = 0; P < 16; P++)
      (o.rotate(dt / 16), (o.fillStyle = P % 2 ? '#c89953' : '#67482c'), o.fillRect(-0.17, 3.22, 0.34, 0.55));
    const b = new Path2D();
    (b.moveTo(0, 3.2),
      b.lineTo(-0.85, -0.48),
      b.lineTo(0, -2.1),
      b.lineTo(0.85, -0.48),
      b.closePath(),
      (o.fillStyle = '#983c21'),
      o.fill(b),
      v(b, 0.14, '#e5b664'),
      o.restore());
  }
  o.restore();
  for (const m of Ee) {
    x(m.x, m.z, m.r + 0.6, 'rgba(14,10,8,0.72)', 'rgba(14,10,8,0)', 0.86);
    const R = new Path2D();
    for (const P of [m.r - 0.35, m.r - 1.1, 1.4])
      (R.moveTo(l(m.x + P), i(m.z)), R.arc(l(m.x), i(m.z), P * e, 0, dt));
    M(R, 'rgba(160,120,64,0.6)', 0.1);
    const f = new Path2D();
    for (let P = 0; P < 8; P++) {
      const L = (P / 8) * dt,
        F = 1.6,
        D = P % 2 ? m.r - 1.5 : m.r - 1.25,
        O = 0.32;
      (f.moveTo(l(m.x + Math.cos(L) * D), i(m.z + Math.sin(L) * D)),
        f.lineTo(l(m.x + Math.cos(L + O) * F), i(m.z + Math.sin(L + O) * F)),
        f.lineTo(l(m.x + Math.cos(L - O) * F), i(m.z + Math.sin(L - O) * F)),
        f.closePath());
    }
    M(f, 'rgba(160,120,64,0.5)', 0.07);
    const b = new Path2D();
    for (let P = 0; P < 64; P++) {
      const L = (P / 64) * dt,
        F = m.r - 0.55,
        D = m.r - (P % 4 ? 0.85 : 1);
      (b.moveTo(l(m.x + Math.cos(L) * F), i(m.z + Math.sin(L) * F)),
        b.lineTo(l(m.x + Math.cos(L) * D), i(m.z + Math.sin(L) * D)));
    }
    M(b, 'rgba(160,120,64,0.45)', 0.05);
  }
  for (const m of x0) {
    const R = m.r + 0.18,
      f = new Path2D();
    if (
      (f.arc(l(m.x), i(m.z), R * e, 0, dt),
      M(f, 'rgba(22,9,5,0.75)', 0.32),
      M(f, 'rgba(215,150,75,0.7)', 0.09),
      m.id === 'cistern')
    ) {
      x(m.x, m.z, m.r + 3, 'rgba(18,22,22,0.6)', 'rgba(18,22,22,0)', 0.5);
      for (let b = 0; b < 16; b++) {
        const P = a() * dt,
          L = m.r + a() * 3;
        x(
          m.x + Math.cos(P) * L,
          m.z + Math.sin(P) * L * 0.7,
          0.6 + a() * 1.2,
          'rgba(30,40,42,0.25)',
          'rgba(30,40,42,0)',
          0.5,
        );
      }
    } else if (m.id === 'forge') x(m.x + 3, m.z, m.r + 3.5, 'rgba(12,10,9,0.55)', 'rgba(12,10,9,0)', 0.4);
    else if (m.id === 'store') {
      x(m.x, m.z + 2, m.r + 3, 'rgba(92,72,48,0.18)', 'rgba(92,72,48,0)', 0.5);
      const b = new Path2D();
      for (let P = 0; P < 260; P++) {
        const L = a() * dt,
          F = a() * (m.r + 3),
          D = m.x + Math.cos(L) * F,
          O = m.z + 2 + Math.sin(L) * F * 0.6;
        (b.moveTo(l(D), i(O)), b.lineTo(l(D + (a() - 0.5) * 0.7), i(O + (a() - 0.5) * 0.3)));
      }
      M(b, 'rgba(160,130,70,0.35)', 0.04);
    } else if (m.id === 'scrap') {
      x(m.x - 2, m.z, m.r + 3.5, 'rgba(70,34,18,0.28)', 'rgba(70,34,18,0)', 0.45);
      for (let b = 0; b < 14; b++) {
        const P = a() * dt,
          L = a() * (m.r + 2);
        x(m.x + Math.cos(P) * L, m.z + Math.sin(P) * L, 0.5 + a(), 'rgba(8,6,5,0.45)', 'rgba(8,6,5,0)', 0.4);
      }
    } else {
      const b = { orrery: '#593717', bells: '#56251d', kiln: '#270d07', waterclock: '#1e3034' }[m.id];
      x(m.x, m.z, m.r + 1.5, b + 'ae', b + '00', 0.6);
      const P = new Path2D();
      for (let L = 0; L < 48; L++) {
        const F = (L * dt) / 48,
          D = Math.cos(F),
          O = Math.sin(F),
          H = m.r - (L % 4 ? 0.18 : 0.61);
        (P.moveTo(l(m.x + D * H), i(m.z + O * H)), P.lineTo(l(m.x + D * m.r), i(m.z + O * m.r)));
      }
      M(P, 'rgba(225,164,84,0.7)', 0.12);
    }
  }
  const y = Ce(n, !1);
  return ((y.premultiplyAlpha = !1), y);
}
function pa(t, r = 512, e) {
  const n = r / t,
    o = ge(r, r),
    l = o.getContext('2d'),
    i = (x) => (x / t + 0.5) * r,
    a = (x) => (x / t + 0.5) * r;
  ((l.fillStyle = '#000'), l.fillRect(0, 0, r, r), (l.globalCompositeOperation = 'lighter'));
  for (const [x, M, A, v, y] of dn.pools) {
    const [m, R, f] = y || [120, 64, 22],
      b = l.createRadialGradient(i(x), a(M), 0, i(x), a(M), A * n);
    (b.addColorStop(0, `rgba(${m},${R},${f},${0.32 * v})`),
      b.addColorStop(0.15, `rgba(${m},${R},${f},${0.32 * v})`),
      b.addColorStop(1, `rgba(${m},${R},${f},0)`),
      (l.fillStyle = b),
      l.beginPath(),
      l.arc(i(x), a(M), A * n, 0, dt),
      l.fill());
  }
  if (e) {
    l.globalCompositeOperation = 'destination-out';
    for (const [x, M, A] of e) {
      const v = Math.max(0.72, 1.63 * A) * n,
        y = l.createRadialGradient(i(x), a(M), 0, i(x), a(M), v);
      (y.addColorStop(0, 'rgba(0,0,0,.94)'),
        y.addColorStop(0.44, 'rgba(0,0,0,.6)'),
        y.addColorStop(1, 'rgba(0,0,0,0)'),
        (l.fillStyle = y),
        l.fillRect(i(x) - v, a(M) - v, 2 * v, 2 * v));
    }
  }
  l.globalCompositeOperation = 'source-over';
  const c = Ce(o, !1);
  return ((c.colorSpace = Ma), (c.anisotropy = 1), c);
}
function Br(t, r, e) {
  const n = t.width,
    o = n / e,
    l = t.getContext('2d'),
    i = Math.atan2(X0, j0),
    a = Math.hypot(j0, X0);
  for (const [c, x, M, A] of r) {
    const v = A * a * 0.9,
      y = (M * 1.1 + v * 0.5) * o,
      m = M * 1.05 * o,
      R = (c + j0 * A * 0.45) / e + 0.5,
      f = (x + X0 * A * 0.45) / e + 0.5;
    (l.save(), l.translate(R * n, f * n), l.rotate(i), l.scale(y, m));
    const b = l.createRadialGradient(0, 0, 0, 0, 0, 1),
      P = Math.min(0.6, 0.4 + A * 0.04);
    (b.addColorStop(0, `rgba(8,5,4,${P})`),
      b.addColorStop(0.7, `rgba(8,5,4,${P * 0.85})`),
      b.addColorStop(1, 'rgba(8,5,4,0)'),
      (l.fillStyle = b),
      l.beginPath(),
      l.arc(0, 0, 1, 0, dt),
      l.fill(),
      l.restore());
  }
}
const p = {
    black: 1642508,
    red: 8004120,
    redDark: 5117456,
    bronze: 11169849,
    bronzeDark: 6502435,
    brass: 12946503,
    gold: 15776616,
    iron: 3420206,
    ironLight: 6972512,
    wood: 5913124,
    woodDark: 3810840,
    woodLight: 9069632,
    stone: 5587766,
    stoneDark: 3680033,
    tile: 3744539,
    jade: 12348726,
    jadeDark: 8337693,
    paper: 14207136,
    water: 1980992,
    puppet: 11569754,
    puppetDark: 8018490,
  },
  Ur = {
    moc: [
      [0.35, 2.6, 1.6],
      [0.3, 2, 1.2],
      [0.42, 1.5, 0.75],
    ],
    kim: [
      [1.1, 3.2, 10],
      [0.95, 2, 6],
      [0.9, 1.25, 2.4],
    ],
    hoa: [
      [1.25, 0.85, 1],
      [1.1, 0.8, 1],
      [1.05, 0.78, 0.7],
    ],
    thuy: [
      [0.25, 1.4, 6.5],
      [0.25, 1.2, 4.5],
      [0.55, 1, 2.2],
    ],
  };
function Nr() {
  const r = ge(256, 256),
    e = r.getContext('2d');
  (e.translate(256 / 2, 256 / 2),
    (e.strokeStyle = '#fff'),
    (e.fillStyle = '#fff'),
    (e.lineWidth = 5),
    e.beginPath(),
    e.arc(0, 0, 118, 0, dt),
    e.stroke(),
    (e.lineWidth = 3),
    e.beginPath(),
    e.arc(0, 0, 92, 0, dt),
    e.stroke());
  for (let n = 0; n < 24; n++) {
    const o = (n / 24) * dt;
    (e.save(), e.rotate(o), e.fillRect(-4, -118, 8, 12), e.restore());
  }
  for (let n = 0; n < 8; n++) {
    (e.save(), e.rotate((n / 8) * dt));
    for (let o = 0; o < 3; o++) {
      const l = -84 + o * 9;
      (n >> o) & 1 ? e.fillRect(-14, l, 28, 5) : (e.fillRect(-14, l, 11, 5), e.fillRect(3, l, 11, 5));
    }
    e.restore();
  }
  ((e.lineWidth = 4), e.beginPath(), e.arc(0, 0, 40, 0, dt), e.stroke());
  for (let n = 0; n < 8; n++) {
    const o = (n / 8) * dt;
    (e.beginPath(),
      e.moveTo(Math.cos(o) * 14, Math.sin(o) * 14),
      e.lineTo(Math.cos(o) * 52, Math.sin(o) * 52),
      e.stroke());
  }
  return Ce(r, !1);
}
function ma(t, r, e, n, o, l, i, a = 60) {
  (t.save(), o && (t.translate(r, 0), t.rotate(Rt), ([r, e] = [e, r])));
  for (let c = 0; c < a / 4; c++) {
    const x = n() * e;
    ((t.strokeStyle = n() < 0.5 ? l(0.05 + n() * 0.06) : i(0.08 + n() * 0.1)),
      (t.lineWidth = 3 + n() * 6),
      t.beginPath(),
      t.moveTo(-4, x),
      t.bezierCurveTo(
        r * 0.3,
        x + (n() - 0.5) * 14,
        r * 0.7,
        x + (n() - 0.5) * 14,
        r + 4,
        x + (n() - 0.5) * 8,
      ),
      t.stroke());
  }
  for (let c = 0; c < a; c++) {
    const x = n() * e;
    ((t.strokeStyle = l(0.04 + n() * 0.07)),
      (t.lineWidth = 0.6 + n() * 1.2),
      t.beginPath(),
      t.moveTo(-4, x),
      t.bezierCurveTo(r * 0.3, x + (n() - 0.5) * 6, r * 0.7, x + (n() - 0.5) * 6, r + 4, x + (n() - 0.5) * 4),
      t.stroke());
  }
  for (let c = 0; c < a / 20; c++) {
    const x = n() * r,
      M = n() * e;
    ((t.strokeStyle = i(0.25)),
      (t.lineWidth = 1.2),
      t.beginPath(),
      t.ellipse(x, M, 6 + n() * 8, 2 + n() * 2, 0, 0, dt),
      t.stroke());
  }
  t.restore();
}
const t0 = (t, r, e) => (n) => `rgba(${t},${r},${e},${n})`;
function jr() {
  const r = ge(512, 512),
    e = r.getContext('2d'),
    n = pe(5511),
    o = 512 / 4.5;
  ((e.fillStyle = '#3a1a10'), e.fillRect(0, 0, 512, 512));
  const l = 6,
    i = 512 / l;
  for (let M = 0; M < l; M++)
    (e.save(),
      e.translate(M * i, 0),
      e.beginPath(),
      e.rect(0, 0, i, 512),
      e.clip(),
      (e.fillStyle = ['#3e1c11', '#36180f', '#421f13', '#331710', '#3b1b10', '#38190f'][M]),
      e.fillRect(0, 0, i, 512),
      ma(e, i, 512, n, !0, t0(150, 82, 52), t0(10, 3, 2), 34),
      e.restore(),
      (e.fillStyle = 'rgba(6,2,1,0.7)'),
      e.fillRect(M * i - 1.5, 0, 3, 512),
      (e.fillStyle = 'rgba(170,96,60,0.12)'),
      e.fillRect(M * i + 1.5, 0, 1.5, 512));
  const a = 0,
    c = 0.42 * o;
  ((e.fillStyle = '#1e0d08'),
    e.fillRect(0, a, 512, c),
    e.save(),
    e.beginPath(),
    e.rect(0, a, 512, c),
    e.clip(),
    ma(e, 512, c, n, !1, t0(120, 70, 44), t0(0, 0, 0), 20),
    e.restore(),
    (e.fillStyle = 'rgba(190,120,70,0.18)'),
    e.fillRect(0, a + c - 3, 512, 2),
    (e.fillStyle = 'rgba(0,0,0,0.6)'),
    e.fillRect(0, a + c, 512, 4));
  for (let M = 0; M <= l; M += 2) {
    const A = M * i;
    ((e.fillStyle = '#7a5a2c'),
      e.fillRect(A - 0.16 * o, a + c * 0.1, 0.32 * o, c * 0.8 + 0.35 * o),
      (e.fillStyle = 'rgba(230,190,120,0.35)'),
      e.fillRect(A - 0.16 * o, a + c * 0.1, 0.32 * o, 2),
      (e.fillStyle = 'rgba(0,0,0,0.45)'),
      e.fillRect(A - 0.16 * o, a + c * 0.9 + 0.35 * o - 3, 0.32 * o, 3));
    for (const v of [0.25, 0.6, 0.95])
      ((e.fillStyle = '#c9a050'),
        e.beginPath(),
        e.arc(A, a + v * c + (v > 0.9 ? 0.2 * o : 0), 3.2, 0, dt),
        e.fill(),
        (e.fillStyle = 'rgba(0,0,0,0.5)'),
        e.beginPath(),
        e.arc(A + 1, a + v * c + (v > 0.9 ? 0.2 * o : 0) + 1, 1.4, 0, dt),
        e.fill());
  }
  for (let M = 0; M < l; M++) {
    const A = M * i + 8;
    ((e.strokeStyle = '#9c6644'),
      (e.lineWidth = 2.5),
      e.strokeRect(A, 342, i - 16, 105),
      (e.strokeStyle = '#c99455'),
      (e.lineWidth = 2),
      e.strokeRect(A + 5, 347, i - 26, 95));
    for (const v of [354, 420]) {
      ((e.fillStyle = '#814126'), e.fillRect(A + 12, v, i - 40, 12), (e.fillStyle = '#d3ad6c'));
      for (let y = 0; y < 5; y++) e.fillRect(A + 14 + y * 9, v, 2, 12);
    }
  }
  ((e.strokeStyle = 'rgba(8,3,2,0.35)'), (e.lineWidth = 2));
  const x = 512 * 0.62;
  e.beginPath();
  for (let M = 6; M < 494; M += 24)
    (e.moveTo(M, x + 10),
      e.lineTo(M, x),
      e.lineTo(M + 18, x),
      e.lineTo(M + 18, x + 10),
      e.lineTo(M + 7, x + 10),
      e.lineTo(M + 7, x + 5));
  (e.stroke(), (e.strokeStyle = 'rgba(160,96,60,0.12)'), (e.lineWidth = 1), e.beginPath());
  for (let M = 7; M < 494; M += 24) (e.moveTo(M, x + 11), e.lineTo(M + 19, x + 11));
  return (e.stroke(), Ce(r, !0));
}
function Xr() {
  const r = ge(256, 256),
    e = r.getContext('2d'),
    n = 4,
    o = 256 / n;
  ((e.fillStyle = '#201009'), e.fillRect(0, 0, 256, 256));
  for (let l = 0; l < n; l++) {
    const i = e.createLinearGradient(l * o, 0, (l + 1) * o, 0);
    (i.addColorStop(0, '#352017'),
      i.addColorStop(0.3, '#875437'),
      i.addColorStop(0.55, '#583421'),
      i.addColorStop(1, '#1a0c09'),
      (e.fillStyle = i),
      e.fillRect(l * o + o * 0.18, 0, o * 0.64, 256));
    for (let a = 0; a < 3; a++)
      ((e.fillStyle = 'rgba(0,0,0,0.4)'), e.fillRect(l * o + o * 0.18, (a * 256) / 3, o * 0.64, 3));
  }
  return Ce(r, !0);
}
function rl(t, r = {}) {
  return pn(Zr(t, r));
}
function* Zr(t, r = {}) {
  const e = eo == null ? void 0 : eo.images,
    n = new l0();
  ((n.name = 'world'), t.add(n));
  const o = ge(1024, 256);
  er(o.getContext('2d'), pe(7623));
  const l = Ce(o);
  l.repeat.x = 10;
  const i = new qt(
    new nt(160, 160, 25, 80, 1, !0),
    new te({ map: l, side: wa, fog: !1, transparent: !0, depthWrite: !1 }),
  );
  ((i.name = 'clockwork-gallery'), (i.position.y = 12.5), (i.renderOrder = -1), n.add(i));
  const a = pe(4040);
  let c = !1,
    x = N0.includes(r.tier) ? r.tier : 'high';
  const M = [],
    A = (s, d) => {
      let h = d;
      for (; typeof s.make[h] == 'string';) h = s.make[h];
      return h;
    };
  function* v(s, d, h = !1) {
    const g = A(s, d);
    if (s.make[g] && !(g in s.built)) {
      const u = s.make[g](),
        w = u != null && u.next ? yield* u : u;
      ((s.built[g] = w), w && ((w.visible = !1), s.parent.add(w)));
    }
    if (!h) for (const u in s.built) s.built[u] && (s.built[u].visible = u === g);
  }
  const y = [],
    m = [],
    R = (s, d, h, g) => m.push([s, d, h, g]),
    f = new p0(),
    b = [],
    P = [],
    L = [],
    F = new Map(),
    D = (s, d, h) => {
      (s > Ct.minX - h &&
        s < Ct.maxX + h &&
        d > Ct.minZ - h &&
        d < Ct.maxZ + h &&
        b.push({ x: s, z: d, r: h }),
        L.push({ x: s, z: d, r: h }));
    },
    O = (s, d, h) => L.push({ x: s, z: d, r: h }),
    H = (s, d, h, g) =>
      $r(s, d, h)
        ? !0
        : (typeof process > 'u' &&
            g &&
            console.warn(`huyenco: ${g} at ${s.toFixed(1)},${d.toFixed(1)} left out (clearance)`),
          !1);
  dn.pools.length = 0;
  const st = (s, d, h, g = 1, u = null) => dn.pools.push([s, d, h, g, u]);
  for (const s of Ho) O(s.x, s.z, s.r + 1);
  O(Pt.x, Pt.z, Pt.r + 1);
  for (const [s, d] of Object.values(oo)) O(s, d, 1.2);
  for (const [s, d] of M0) O(s, d, vn + 0.5);
  const N = { vc: Go(16777215, { vertexColors: !0 }), plain: Go(16777215), dark: new te({ color: 656901 }) },
    xt = Go(16777215, { map: jr() }),
    et = Go(16777215, { map: Xr() }),
    it = new te({ vertexColors: !0, color: new ut(1.7, 1.7, 1.7) }),
    ht = [],
    vt = [1, 0.6, 0.28],
    wt = (s, d = 1) => {
      const h = new ut(xo[s]);
      return [Math.min(1, h.r * d), Math.min(1, h.g * d), Math.min(1, h.b * d)];
    },
    bt = new un(
      [
        [0, 0],
        [0.5, 0.12],
        [0.6, 0.38],
        [0.48, 0.75],
        [0.24, 1.15],
        [0, 1.5],
      ].map(([s, d]) => new ko(s, d)),
      7,
    ),
    pt = (s) => new te({ color: s, transparent: !0, blending: $0, depthWrite: !1 }),
    Dt = {
      outer: pt(new ut(0.75, 0.2, 0.03)),
      mid: pt(new ut(1, 0.42, 0.06)),
      core: new te({ color: new ut(2.4, 1.45, 0.45) }),
    },
    kt = [[], [], []],
    ne = (s, d, h, g, u, w, k, W = null, S = null) =>
      kt[s].push({ x: d, y: h, z: g, sx: u, ph: w, spin: k, flare: W, tint: S }),
    Gt = (s, d, h, g, u = null, w = null) =>
      [
        [1, 0],
        [0.72, 1],
        [0.42, 2],
      ].forEach(([k, W]) => ne(W, s, d, h, k * g, a() * 10, 0.6 + a(), w, u ? u[W] : null)),
    Te = (() => {
      const s = ge(128, 128),
        d = s.getContext('2d'),
        h = d.createRadialGradient(64, 64, 0, 64, 64, 64);
      return (
        h.addColorStop(0, 'rgba(255,255,255,1)'),
        h.addColorStop(0.35, 'rgba(255,255,255,0.45)'),
        h.addColorStop(1, 'rgba(255,255,255,0)'),
        (d.fillStyle = h),
        d.fillRect(0, 0, 128, 128),
        Ce(s, !1)
      );
    })(),
    be = [],
    Ht = (s, d, h, g = [1, 0.5, 0.16]) =>
      be.push({ g: new po(h * 2, h * 2), m: zt([s, 0.05, d], [-Math.PI / 2, 0, 0]), c: new ut(...g) }),
    fe = new te({
      map: Te,
      vertexColors: !0,
      transparent: !0,
      blending: $0,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
  fe.color.setScalar(0.7);
  function Wt(s, d, h = {}) {
    ht.push({
      g: s,
      m: h.matrix
        ? h.matrix.clone().premultiply(h.parent || new _t())
        : zt(h.pos, h.rot, h.scale).premultiply(h.parent || new _t()),
      c: new ut(...d),
    });
  }
  const U = (s, d, h, g = {}) => f.add(s, N.vc, { pos: h, color: d, ...g }),
    ct = (s, d, h, g, u = {}) =>
      f.add(_e(h, u.r1 ?? h, u.seg ?? 6), N.vc, {
        matrix: qe(s, d),
        color: g,
        outline: u.outline ?? (h > 0.06 ? at : !1),
        cast: u.cast,
        min: u.min,
        parent: u.parent,
      }),
    de = (s, d, h = 0, g = 0) => zt([s, g, d], [0, h, 0]),
    Vt = (s, d) => Math.atan2(s, d),
    Et = (s, d = 8, h = 6) => new r0(s, d, h),
    ue = new nt(0.26, 0.26, 0.52, 8);
  function Me(s, d, h, g = vt, u = 1, w = {}) {
    (Wt(ue, g, { pos: [s, d, h], scale: [u, u, u], parent: w.parent }),
      U(new nt(0.17 * u, 0.22 * u, 0.1 * u, 8), p.bronzeDark, [s, d + 0.31 * u, h], {
        outline: !1,
        cast: !1,
        parent: w.parent,
      }),
      U(new nt(0.22 * u, 0.17 * u, 0.1 * u, 8), p.bronzeDark, [s, d - 0.31 * u, h], {
        outline: !1,
        cast: !1,
        parent: w.parent,
      }),
      w.cord &&
        ct([s, d + 0.36 * u, h], [s, d + 0.36 * u + w.cord, h], 0.02, p.black, {
          outline: !1,
          cast: !1,
          parent: w.parent,
        }));
  }
  yield;
  const $e = Zs.r;
  {
    (f.add(ln(Jn(8), -0.5, he.top), N.vc, { color: p.stoneDark, outline: at, cast: !1 }),
      f.add(
        ln(
          Jn(8).map(([g, u]) => [g * 0.95, u * 0.95]),
          he.top,
          he.top + 0.03,
        ),
        N.vc,
        { color: p.bronzeDark, outline: !1, cast: !1 },
      ));
    const s = 0.34;
    for (let g = 0; g < 4; g++) {
      const u = -Math.PI / 2 + g * Rt,
        w = u + s,
        k = u + Rt - s;
      (f.add(re(4.1, 4.5, w, k, he.top, 2.1, 10), xt, { outline: le }),
        f.add(re(4.5, 4.6, w, k, he.top, 0.45, 10), N.vc, { color: p.bronze, outline: !1, cast: !1 }),
        f.add(re(4.5, 4.58, w, k, 1.7, 1.86, 10), N.vc, { color: p.bronze, outline: !1, cast: !1 }));
      for (let S = 1; S <= 3; S++) {
        const z = w + ((k - w) * S) / 4,
          I = Math.cos(z) * 4.53,
          E = Math.sin(z) * 4.53;
        U(new nt(0.2, 0.24, 0.08, 8), p.brass, [I, 1.08, E], {
          rot: [Math.PI / 2, -z - Math.PI / 2, 0, 'YXZ'],
          outline: !1,
          cast: !1,
          min: 'mid',
        });
        const T = { parent: de(0, 0, Math.PI / 2 - z), outline: !1, cast: !1, min: 'mid' };
        (U(new Lt(0.29, 0.04, 4, 8), p.gold, [0, 1.08, 4.53], T),
          U(new Zt(0.145), p.jade, [0, 1.08, 4.58], { ...T, scale: [1, 1.3, 0.55] }),
          U(q(0.16, 0.16, 0.08), p.brass, [0, 0.62, 4.51], { ...T, rot: [0, 0, Rt / 2] }));
      }
      const W = de(0, 0, Vt(Oo[g][0], Oo[g][1]));
      for (const S of [-1, 1])
        (f.add(q(0.4, 2, 0.62), N.vc, { parent: W, pos: [S * 1.62, 1.1, 4.3], color: p.black, outline: at }),
          f.add(q(0.48, 0.18, 0.7), N.vc, {
            parent: W,
            pos: [S * 1.62, 2.02, 4.3],
            color: p.brass,
            outline: !1,
            cast: !1,
          }));
      (f.add(q(3, 0.07, 0.8), N.vc, {
        parent: W,
        pos: [0, he.top + 0.035, 4.35],
        color: p.stone,
        outline: !1,
        cast: !1,
      }),
        f.add(new po(3, 1.95), N.dark, {
          parent: W,
          pos: [0, 1.1, 3.75],
          outline: !1,
          cast: !1,
          receive: !1,
        }));
    }
    (f.add(re(3.6, 4.95, 0, dt, 2.08, 2.34, 32), N.vc, { color: p.bronzeDark, outline: le }),
      f.add(Ea(new nt(2.1, 4.85, 0.6, 24, 1, !0), 16, 1.2), et, { pos: [0, 2.64, 0], outline: at }));
    for (let g = 0; g < 16; g++) {
      const u = (g / 16) * dt + dt / 32;
      ct(
        [Math.cos(u) * 4.8, 2.36, Math.sin(u) * 4.8],
        [Math.cos(u) * 2.15, 2.95, Math.sin(u) * 2.15],
        0.06,
        p.bronzeDark,
        { outline: !1, cast: !1, min: 'mid' },
      );
    }
    (U(new nt(2.15, 2.15, 0.12, 24), p.bronze, [0, 2.98, 0], { outline: at }),
      U(new nt(0.5, 0.75, 0.9, 10), p.bronzeDark, [0, 3.45, 0], { outline: at }),
      U(new nt(0.75, 0.42, 0.28, 10), p.brass, [0, 4.02, 0], { outline: at }));
    const d = { cast: !1, outline: !1 };
    for (const [g, u, w, k] of [
      [4.98, 2.32, 0.075, p.gold],
      [4.9, 2.08, 0.06, p.brass],
      [2.16, 3.06, 0.08, p.gold],
      [1.96, 3.11, 0.07, p.jadeDark],
      [1, 3.17, 0.09, p.brass],
    ])
      U(new nt(g, g, w, 32), k, [0, u, 0], d);
    for (let g = 0; g < 32; g++) {
      const u = (dt * g) / 32,
        w = Math.sin(u),
        k = Math.cos(u);
      (U(q(0.18, 0.09, g % 4 ? 0.36 : 0.75), p.brass, [w * 1.68, 3.17, k * 1.68], { ...d, rot: [0, u, 0] }),
        U(q(0.28, 0.26, 0.42), g % 4 ? p.bronze : p.gold, [w * 4.86, 2.22, k * 4.86], {
          ...d,
          rot: [0, u, 0],
        }),
        g % 4 === 2 &&
          (U(new nt(0.12, 0.31, 0.6, 6), p.brass, [w * 4.57, 2.8, k * 4.57], d),
          Wt(new Zt(0.22), [0.97, 0.45, 0.14], { pos: [w * 4.57, 3.21, k * 4.57] })));
    }
    if ((R(0, 0, 4.9, 3), e)) {
      sr(U, ct, p);
      for (let g = 0; g < 8; g++) {
        const u = ((g + 0.5) * dt) / 8;
        st(Math.cos(u) * 4.57, Math.sin(u) * 4.57, 3.9, 0.96);
      }
    }
    const h = { x: 0, z: 0, r: $e };
    (b.push(h), F.set(h, 'keep'), O(0, 0, he.r + 0.4));
  }
  const zo = [],
    jo = 31,
    ro = 3,
    tt = 7,
    Yt = 15,
    Co = 14,
    Po = 8,
    We = 16,
    He = 24,
    v0 = 28;
  function rt(s, d, h, g, u = {}) {
    const w = u.matrix ? u.matrix.clone() : zt(u.pos, u.rot, u.scale);
    (u.parent && w.premultiply(u.parent),
      zo.push({
        g: s,
        m: w,
        c: d,
        gate: h,
        mask: g,
        w: u.glow || u.outline === !1 ? 0 : u.outline === le ? 0.045 : 0.02,
        glow: !!u.glow,
      }));
  }
  const Le = { uShake: { value: [0, 1, 2, 3, 4].map(() => new Mt()) }, uLamp: { value: [1, 1, 1, 1, 1] } },
    _ = N.vc.clone();
  ((_.onBeforeCompile = (s) => {
    (Object.assign(s.uniforms, Le, { hullColor: { value: $a } }),
      (s.vertexShader = s.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
attribute float flag;
attribute float aGate;
uniform vec3 uShake[5];
uniform float uLamp[5];
varying float vFlag;
varying float vLamp;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
	int gi = int( aGate + 0.5 );
	vFlag = flag; vLamp = uLamp[gi];
	transformed.xz += uShake[gi].xz * max( transformed.y, 0.0 );`,
        )),
      (s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform vec3 hullColor;
varying float vFlag;
varying float vLamp;`,
        )
        .replace(
          '#include <lights_fragment_begin>',
          ba.lights_fragment_begin.replaceAll(
            'receiveShadow',
            '( receiveShadow && vFlag > 0.5 && vFlag < 1.5 )',
          ),
        )
        .replace(
          '#include <opaque_fragment>',
          `if ( vFlag > 2.5 ) outgoingLight = diffuseColor.rgb * vLamp;
	else if ( vFlag > 1.5 ) outgoingLight = hullColor;
	#include <opaque_fragment>`,
        )));
  }),
    (_.customProgramCacheKey = () => 'hc-keep-dyn'));
  for (let s = 0; s < 4; s++) {
    const d = de(0, 0, Vt(Oo[s][0], Oo[s][1])),
      h = xo[s],
      g = new ut(h).multiplyScalar(0.72).getHex(),
      u = (X) => ({ parent: d, ...X }),
      w = new ut(h).getHSL({}),
      k = (X, lt) => new ut().setHSL(w.h, Math.min(1, w.s * X), Math.min(0.94, w.l * lt)).getHex(),
      W = k(1.4, 0.8),
      S = k(1.25, 0.34),
      z = k(1.25, 1.05),
      I = k(0.95, 1.5),
      E = k(0.55, 1.85),
      C = (X) => X.rotateX(Math.PI / 2),
      T = (X, lt, K, G = !0) => {
        const Z = new _t().compose(
            new Mt(X * 1.42, he.top + (K.y || 0), 4.36 + (K.z || 0)),
            new Ve().setFromEuler(new Z0(K.rx || 0, K.ry || 0, K.rz || 0)),
            new Mt(1, 1, 1),
          ),
          Q = (ft, St, Qt) => new _t().makeTranslation(-X * ft, St, Qt).premultiply(Z);
        rt(q(1.38, 1.9, 0.12), S, s, lt, u({ matrix: Q(0.71, 0.97, 0) }));
        for (const ft of [0.5, 1.44])
          rt(q(1.08, 0.76, 0.05), W, s, lt, u({ matrix: Q(0.69, ft, 0.06), outline: !1 }));
        rt(q(1.34, 0.11, 0.17), p.brass, s, lt, u({ matrix: Q(0.71, 0.97, 0), outline: !1 }));
        for (const ft of [0.07, 1.87])
          rt(q(1.34, 0.07, 0.15), p.bronze, s, lt, u({ matrix: Q(0.71, ft, 0), outline: !1 }));
        rt(q(0.09, 1.9, 0.17), p.bronze, s, lt, u({ matrix: Q(1.345, 0.97, 0), outline: !1 }));
        for (const ft of [0.5, 1.44])
          for (let St = 0; St < 2; St++)
            for (let Qt = 0; Qt < 3; Qt++)
              (!G && (St + Qt + (ft > 1 ? 1 : 0)) % 2) ||
                rt(
                  C(new Ut(0.066, 0.06, 4)),
                  p.gold,
                  s,
                  lt,
                  u({ matrix: Q(0.33 + Qt * 0.36, ft - 0.19 + St * 0.38, 0.115), outline: !1 }),
                );
        (rt(C(new nt(0.16, 0.16, 0.05, 8)), p.gold, s, lt, u({ matrix: Q(1.06, 0.97, 0.105), outline: !1 })),
          rt(new Lt(0.135, 0.034, 4, 8), p.brass, s, lt, u({ matrix: Q(1.06, 0.84, 0.16), outline: !1 })),
          G &&
            rt(
              q(0.21, 0.21, 0.03),
              I,
              s,
              lt,
              u({ matrix: Q(0.69, 1.44, 0.1).multiply(new _t().makeRotationZ(Math.PI / 4)), glow: !0 }),
            ));
      };
    (T(-1, ro, {}),
      T(1, ro, {}),
      T(-1, 4, { ry: 0.28 }, !1),
      T(1, 4, { rz: 0.05 }, !1),
      T(-1, Po, { ry: 0.6, rz: -0.45 }, !1),
      T(1, Po, { rx: Math.PI / 2 - 0.06, z: 0.05, y: -0.07 }, !1));
    for (const X of [-1, 1]) {
      f.add(q(0.22, 1.36, 0.03), N.vc, u({ pos: [X * 1.62, 1.12, 4.625], color: W, outline: !1, cast: !1 }));
      for (const lt of [0.4, 1.84])
        f.add(
          q(0.3, 0.07, 0.05),
          N.vc,
          u({ pos: [X * 1.62, lt, 4.63], color: p.gold, outline: !1, cast: !1 }),
        );
    }
    rt(q(0.5, 1.2, 0.14), p.black, s, 4, u({ pos: [0.65, 1, 4.45], rot: [0, 0, 0.3], outline: !1 }));
    for (const [X, lt, K] of [
      [-0.6, 1.3, 0.3],
      [0.4, 0.8, -0.2],
      [0.9, 1.6, 0.1],
    ])
      (rt(
        _e(0.025, 0.025, 4),
        p.wood,
        s,
        Co,
        u({ matrix: qe([X, lt, 4.45], [X + Math.sin(K) * 0.5, lt + 0.12, 4.95]), outline: !1 }),
      ),
        rt(
          q(0.12, 0.1, 0.01),
          p.paper,
          s,
          Co,
          u({ pos: [X + Math.sin(K) * 0.48, lt + 0.12, 4.93], rot: [0, K, 0], outline: !1 }),
        ));
    rt(q(3.6, 0.3, 0.66), W, s, Yt, u({ pos: [0, 1.98, 4.32], outline: at }));
    for (let X = -3; X <= 3; X++)
      X && rt(q(0.2, 0.1, 0.03), p.gold, s, Yt, u({ pos: [X * 0.5, 2, 4.66], outline: !1 }));
    (rt(q(0.74, 0.4, 0.06), p.gold, s, Yt, u({ pos: [0, 1.9, 4.67], outline: at })),
      rt(q(0.6, 0.27, 0.03), S, s, Yt, u({ pos: [0, 1.9, 4.705], outline: !1 })),
      rt(q(0.15, 0.15, 0.02), I, s, Yt, u({ pos: [0, 1.9, 4.725], rot: [0, 0, Math.PI / 4], glow: !0 })),
      rt(q(3.6, 0.3, 0.66), g, s, We, u({ pos: [0.3, 0.3, 4.9], rot: [0.2, 0.25, 0.12], outline: at })));
    for (let X = 0; X < 6; X++) {
      const lt = -1.3 + X * 0.5 + (a() - 0.5) * 0.2,
        K = 4.7 + a() * 1;
      rt(
        q(0.22, 0.06, 0.9 + a() * 0.5),
        X % 2 ? g : p.woodDark,
        s,
        We,
        u({ pos: [lt, 0.05, K], rot: [0, (a() - 0.5) * 1.6, (a() - 0.5) * 0.3] }),
      );
    }
    rt(q(1.2, 0.06, 0.14), g, s, He, u({ pos: [-0.9, 0.04, 5.4], rot: [0, 0.7, 0] }));
    const Y = new _t().compose(new Mt(0, 0, 4.95), new Ve(), new Mt(1, 1, 1)),
      B = (X, lt) => {
        const K = new _t().makeRotationX(lt).premultiply(Y),
          G = (Z, Q, ft) => new _t().makeTranslation(Z, Q, ft).premultiply(K);
        (rt(
          _e(0.07, 0.07, 6),
          p.black,
          s,
          X,
          u({
            matrix: new _t()
              .makeTranslation(0, 3, 0)
              .multiply(new _t().makeScale(1, 1.5, 1))
              .premultiply(K),
          }),
        ),
          rt(q(0.9, 0.08, 0.08), p.brass, s, X, u({ matrix: G(0, 3.66, 0), outline: !1 })));
        for (const Z of [-1, 1])
          (rt(new Zt(0.07), p.gold, s, X, u({ matrix: G(Z * 0.45, 3.66, 0), outline: !1 })),
            rt(
              new nt(0.012, 0.012, 0.14, 4),
              p.black,
              s,
              X,
              u({ matrix: G(Z * 0.45, 3.56, 0), outline: !1 }),
            ),
            rt(new Zt(0.05), p.gold, s, X, u({ matrix: G(Z * 0.45, 3.48, 0), outline: !1 })),
            rt(new Ut(0.07, 0.26, 5), W, s, X, u({ matrix: G(Z * 0.45, 3.33, 0), outline: !1 })));
        (rt(new nt(0.36, 0.27, 0.66, 6), z, s, X, u({ matrix: G(0, 4.1, 0), glow: !0 })),
          rt(new nt(0.342, 0.3, 0.3, 6), I, s, X, u({ matrix: G(0, 4.1, 0), glow: !0 })),
          rt(new nt(0.334, 0.318, 0.11, 6), E, s, X, u({ matrix: G(0, 4.1, 0), glow: !0 })));
        for (let Z = 0; Z < 6; Z++) {
          const Q = (Z / 6) * dt,
            ft = Math.sin(Q),
            St = Math.cos(Q);
          (rt(
            _e(0.026, 0.026, 3),
            p.bronzeDark,
            s,
            X,
            u({
              matrix: qe([ft * 0.278, 3.77, St * 0.278], [ft * 0.368, 4.43, St * 0.368]).premultiply(K),
              outline: !1,
            }),
          ),
            rt(new Zt(0.06), p.gold, s, X, u({ matrix: G(ft * 0.58, 4.5, St * 0.58), outline: !1 })));
        }
        (rt(new nt(0.39, 0.39, 0.06, 6), p.gold, s, X, u({ matrix: G(0, 4.45, 0), outline: !1 })),
          rt(new nt(0.29, 0.24, 0.08, 6), p.gold, s, X, u({ matrix: G(0, 3.75, 0), outline: !1 })),
          rt(new Ut(0.62, 0.22, 6), p.bronzeDark, s, X, u({ matrix: G(0, 4.59, 0) })),
          rt(new nt(0.11, 0.3, 0.18, 6), p.brass, s, X, u({ matrix: G(0, 4.77, 0), outline: !1 })),
          rt(new Zt(0.1), p.gold, s, X, u({ matrix: G(0, 4.92, 0), outline: !1 })),
          rt(new Ut(0.035, 0.14, 4), p.gold, s, X, u({ matrix: G(0, 5.05, 0), outline: !1 })));
      };
    (B(tt, 0),
      B(Po, 0.32),
      rt(_e(0.07, 0.07, 6), p.black, s, We, u({ matrix: qe([-0.6, 2.45, 4.7], [0.9, 2.62, 3.6]) })),
      rt(
        new nt(0.3, 0.3, 0.6, 8),
        new ut(h).multiplyScalar(0.35).getHex(),
        s,
        We,
        u({ pos: [1.3, 0.3, 5.7], rot: [Math.PI / 2, 0.4, 0] }),
      ),
      rt(new po(2.6, 1), 1313800, s, He, u({ pos: [0, 2.4, 4.99], outline: !1 })));
  }
  {
    (rt(Et(0.5, 14, 10), 16765056, ee, Yt, { pos: [0, 4.75, 0], glow: !0 }),
      rt(Et(0.5, 10, 8), 3810324, ee, We, { pos: [0.35, 4.3, 0.2], scale: [1, 0.7, 1] }));
    for (let s = 0; s < 8; s++) {
      const d = (s / 8) * dt,
        h = Math.cos(d) * 0.62,
        g = Math.sin(d) * 0.62,
        u = s % 4 === 1 ? 1 : s % 4 === 3 ? ro : s % 2 ? tt : Yt;
      (rt(new Ut(0.18, 0.5, 4), p.brass, ee, u, {
        pos: [h, 4.3, g],
        rot: [Math.sin(d) * 0.5, 0, -Math.cos(d) * 0.5],
        outline: !1,
      }),
        u !== Yt &&
          rt(new Ut(0.18, 0.5, 4), p.bronzeDark, ee, jo & ~u, {
            pos: [Math.cos(d) * 1.4, 3.08, Math.sin(d) * 1.4],
            rot: [Math.PI / 2, d, 0],
          }));
    }
    rt(q(0.12, 0.6, 0.02), 1182214, ee, v0, { pos: [0.3, 3.45, 0.68], rot: [0, 0.4, 0.3], outline: !1 });
    for (let s = 0; s < 5; s++)
      rt(q(0.3, 0.12, 0.22), p.bronzeDark, ee, He, {
        pos: [Math.cos(s * 1.3) * (1.2 + s * 0.25), 3.04, Math.sin(s * 1.3) * (1.2 + s * 0.25)],
        rot: [0, s, 0],
      });
  }
  const $ = Cr(e ? ar(ke, zt) : new Lt(1, 0.05, 5, 36), e ? 0.009 : 0.02),
    V = [
      [1.45, p.brass],
      [1.25, p.jade],
      [1.06, p.gold],
    ],
    j = Pr(
      $,
      N.vc,
      V.map(([s, d]) => ({ p: [0, 4.75, 0], s, c: d })),
      { cast: !0, receive: !1 },
    ).children[0];
  (ze($), (j.name = 'heart-rings'), (j.frustumCulled = !1), n.add(j), yield);
  const J = [],
    ot = [];
  for (let s = 0; s < 4; s++) {
    const [d, h] = Oo[s],
      g = Vt(d, h),
      u = de(0, 0, g),
      w = (G) => ({ parent: u, ...G }),
      k = (G, Z) => ja(G, Z, g),
      W = s === 0 || s === 3,
      S = W ? 5 : 3.6,
      z = Pe.at,
      I = Pe.x;
    e && rr(u, S, z, I, U, ct, p);
    const E = new ut(xo[s]).getHSL({}),
      C = (G, Z) => new ut().setHSL(E.h, Math.min(1, E.s * G), Math.min(0.94, E.l * Z)).getHex(),
      T = C(1.3, 0.62),
      Y = C(1.2, 0.34);
    for (const G of [-1, 1]) {
      const Z = G * I;
      (f.add(q(0.95, 0.42, 0.95), N.vc, w({ pos: [Z, 0.21, z], color: p.stone, outline: at, cast: !1 })),
        f.add(
          q(1.04, 0.08, 1.04),
          N.vc,
          w({ pos: [Z, 0.45, z], color: p.bronzeDark, outline: !1, cast: !1 }),
        ),
        f.add(
          q(0.56, S - 0.45, 0.56),
          N.vc,
          w({ pos: [Z, 0.45 + (S - 0.45) / 2, z], color: T, outline: at }),
        ));
      for (const Qt of [0.78, S - 1])
        f.add(q(0.62, 0.12, 0.62), N.vc, w({ pos: [Z, Qt, z], color: p.brass, outline: !1, cast: !1 }));
      (ct([Z + G * 0.24, S * 0.48, z], [Z + G * 1.4, 0.06, z], 0.09, Y, { parent: u }),
        f.add(
          q(0.42, 0.14, 0.42),
          N.vc,
          w({ pos: [Z + G * 1.45, 0.07, z], color: p.stoneDark, outline: !1, cast: !1 }),
        ));
      const Q = W ? 3 : 2.3,
        [ft, St] = k(Z - G * 0.2, z - 0.48);
      (ot.push([ft, Q + 0.12, St, s]),
        U(new nt(0.2, 0.11, 0.3, 8, 1, !0), p.iron, [Z - G * 0.2, Q, z - 0.48], {
          parent: u,
          outline: at,
          cast: !1,
        }),
        ct([Z - G * 0.2, Q - 0.15, z - 0.45], [Z - G * 0.08, Q - 0.32, z - 0.28], 0.035, p.iron, {
          parent: u,
          outline: !1,
          cast: !1,
        }),
        st(...k(Z - G * 0.5, z - 1.9), 4.2, 0.75),
        R(...k(Z, z), 0.5, S));
    }
    for (const [G, Z] of Ba.slice(2 * s, 2 * s + 2)) D(G, Z, Pe.r);
    (f.add(q(2 * I + 1.5, 0.42, 0.66), N.vc, w({ pos: [0, S + 0.21, z], color: p.black, outline: at })),
      f.add(
        q(2 * I - 0.56, 0.24, 0.42),
        N.vc,
        w({ pos: [0, S - 0.62, z], color: T, outline: at, cast: !1 }),
      ));
    for (const G of [-1, 1])
      (f.add(
        q(2.2, 0.86, 0.06),
        N.vc,
        w({ pos: [0, S - 0.3, z + G * 0.36], color: p.brass, outline: at, cast: !1 }),
      ),
        f.add(
          q(1.9, 0.62, 0.06),
          N.vc,
          w({ pos: [0, S - 0.3, z + G * 0.38], color: T, outline: !1, cast: !1 }),
        ),
        f.add(
          q(0.2, 0.2, 0.04),
          N.vc,
          w({
            pos: [0, S - 0.3, z + G * 0.42],
            rot: [0, 0, Math.PI / 4],
            color: p.gold,
            outline: !1,
            cast: !1,
          }),
        ));
    (f.add(q(2 * I + 2.6, 0.18, 1.7, 1.5), et, w({ pos: [0, S + 0.52, z], outline: le, cast: !1 })),
      f.add(
        q(2 * I + 1.8, 0.22, 0.3),
        N.vc,
        w({ pos: [0, S + 0.72, z], color: p.black, outline: at, cast: !1 }),
      ));
    for (const G of [-1, 1])
      U(new Ut(0.12, 0.42, 5), p.brass, [0, 0, 0], {
        parent: u,
        matrix: zt([G * (I + 1.3), S + 0.78, z], [0, 0, -G * 0.5]),
        outline: !1,
        cast: !1,
        min: 'mid',
      });
    for (const G of [-1, 1]) {
      const [Z, Q] = k(G * 1.75, z);
      Me(Z, S - 1.32, Q, wt(s), 0.8, { cord: 0.24 });
    }
    const B = { parent: u, cast: !1, outline: !1 };
    for (const G of [-1, 1]) {
      U(q(9.8, 0.085, 0.11), p.brass, [0, S + 0.51, z + G * 0.85], B);
      for (const Z of [-1, 1]) {
        const Q = z + G * 0.78;
        (ct([3.45 * Z, S + 0.62, Q], [5.2 * Z, S + 1.13, Q], 0.13, p.jadeDark, B),
          ct([5.2 * Z, S + 1.13, Q], [5.55 * Z, S + 1.68, Q], 0.14, p.gold, { ...B, r1: 0.025 }),
          U(q(0.97, 0.13, 0.18), p.brass, [Z * I, S - 0.12, z + G * 0.32], B),
          U(q(0.85, 0.16, 0.17), p.jade, [Z * I, S - 0.31, z + G * 0.32], B));
      }
    }
    (U(q(9.1, 0.1, 0.33), p.gold, [0, S + 0.84, z], B),
      U(new Lt(0.48, 0.085, 5, 16), p.brass, [0, S + 1.28, z], B),
      Wt(new Zt(0.29), wt(s, 1.4), { pos: [0, S + 1.28, z], parent: u }));
    const [X, lt] = k(0, z + 0.05),
      K = S - 0.74;
    J.push({ m: zt([X, K / 2, lt], [0, g, 0], [2 * I - 0.56, K, 1]), k: s });
  }
  function mt(s, d, h, g, u) {
    const w = [],
      k = [[s, 0, d]];
    let W = s,
      S = d;
    for (let z = 1; z <= 4; z++)
      ((W += (u() - 0.5) * 0.45), (S += (u() - 0.5) * 0.45), k.push([W, (h * 0.6 * z) / 4, S]));
    for (let z = 0; z < 4; z++)
      ct(k[z], k[z + 1], 0.34 - z * 0.06, z % 2 ? p.bronzeDark : 5126688, {
        r1: 0.28 - z * 0.06,
        seg: 6,
        outline: at,
      });
    for (let z = 0; z < 4; z++) {
      const I = g + 0.6 + (z / 4) * dt;
      ct([s, 0.45, d], [s + Math.sin(I) * 1.1, 0.02, d + Math.cos(I) * 1.1], 0.13, p.bronzeDark, {
        r1: 0.05,
        seg: 5,
        cast: !1,
      });
    }
    for (let z = 0; z < 5; z++) {
      const I = k[2 + (z % 3)],
        E = g + (z - 2) * 0.62 + (u() - 0.5) * 0.3,
        C = 1.8 + u() * 1.4,
        T = [I[0] + Math.sin(E) * C, I[1] + h * (0.16 + u() * 0.14), I[2] + Math.cos(E) * C];
      ct(I, T, 0.12, p.bronzeDark, { r1: 0.06, seg: 5 });
      const Y = E + (u() - 0.5) * 1.4,
        B = [T[0] + Math.sin(Y) * 1.1, T[1] + 0.5 + u() * 0.6, T[2] + Math.cos(Y) * 1.1];
      (ct(T, B, 0.06, p.bronzeDark, { r1: 0.025, seg: 4, outline: !1, cast: !1 }), w.push(T, B));
    }
    return (
      ct(k[4], [W + Math.sin(g + Math.PI) * 0.6, h, S + Math.cos(g + Math.PI) * 0.6], 0.1, p.bronzeDark, {
        r1: 0.03,
        seg: 4,
      }),
      H(s, d, 0.45) && D(s, d, 0.45),
      R(s, d, 0.6, h),
      w
    );
  }
  const Tt = [],
    Ft = [];
  function Be(s, d, h, g) {
    U(new nt(0.42, 0.5, 0.16, 8), p.stoneDark, [s, 0.08, d], { outline: !1, cast: !1 });
    for (let w = 0; w < 3; w++) {
      const k = (w / 3) * dt + 0.3;
      ct(
        [s + Math.cos(k) * 0.42, 0.1, d + Math.sin(k) * 0.42],
        [s + Math.cos(k) * 0.15, 0.95, d + Math.sin(k) * 0.15],
        0.05,
        p.bronzeDark,
      );
    }
    (U(new nt(0.55, 0.3, 0.42, 10, 1, !0), p.bronze, [s, 1.15, d], { outline: le }),
      U(new Lt(0.55, 0.05, 4, 12), p.brass, [s, 1.36, d], {
        rot: [Math.PI / 2, 0, 0],
        outline: !1,
        cast: !1,
      }),
      ht.push({ g: new e0(0.48, 10), m: zt([s, 1.3, d], [-Math.PI / 2, 0, 0]), c: new ut(...vt) }),
      Gt(s, 1.25, d, 0.5, Ur[h] || null));
    const u = { kim: [0.9, 0.85, 0.5], hoa: [1, 0.35, 0.12], thuy: [0.25, 0.5, 1], moc: [0.35, 0.9, 0.4] }[
      h
    ] || [1, 0.5, 0.16];
    (Ht(s, d, 2.6, u),
      st(s, d, 3.4, 0.7),
      Ft.push({ x: s, y: 1.75, z: d, kind: 'fire', size: 0.6, element: h, place: `king:${g.type}` }),
      H(s, d, 0.5) && D(s, d, 0.5),
      R(s, d, 0.5, 1.4));
  }
  yield;
  for (const s of Ee) {
    const d = Math.sign(s.x),
      h = Math.sign(s.z),
      g = fa[s.type];
    if (
      (f.add(re(s.r - 0.25, s.r + 0.15, 0, dt, 0, 0.1, 40, s.x, s.z), N.vc, {
        color: p.bronze,
        outline: !1,
        cast: !1,
      }),
      Be(s.x + d * 4.05, s.z + h * 5.95, g, s),
      Be(s.x + d * 5.95, s.z + h * 4.05, g, s),
      s.type === 'kingSpider')
    ) {
      const w = d * Qo,
        k = h * Qo,
        W = [
          mt(s.x + d * 8.75, s.z + h * 2.95, 6.6, Vt(-d, 0), pe(31)),
          mt(s.x + d * 2.95, s.z + h * 8.75, 7.2, Vt(0, -h), pe(57)),
        ],
        S = (B, X, lt, K, G = 4, Z = {}) => {
          const Q = (ft) => [
            B[0] + (X[0] - B[0]) * ft,
            B[1] + (X[1] - B[1]) * ft - Math.sin(ft * Math.PI) * K,
            B[2] + (X[2] - B[2]) * ft,
          ];
          for (let ft = 0; ft < G; ft++)
            ct(Q(ft / G), Q((ft + 1) / G), lt, 15328470, { outline: !1, cast: !1, seg: 3, ...Z });
          return Q;
        },
        z = [-1.15, -0.6, 0, 0.6, 1.15].map((B) => {
          const X = Math.cos(B),
            lt = Math.sin(B),
            K = s.r + 1.1;
          return [s.x + (w * X - k * lt) * K, 0.02, s.z + (k * X + w * lt) * K];
        }),
        I = [...W[0], ...W[1]],
        E = (B) =>
          I.reduce(
            (X, lt) =>
              Math.hypot(lt[0] - B[0], lt[2] - B[2]) < Math.hypot(X[0] - B[0], X[2] - B[2]) ? lt : X,
            I[0],
          );
      for (const B of z) S(E(B), B, 0.03, 0.3);
      const C = [s.x + w * 7.4, 4.3, s.z + k * 7.4],
        Y = I.filter((B) => B[1] > 3.2)
          .slice(0, 7)
          .map((B) => S(C, B, 0.022, 0.08, 3));
      for (const B of [0.3, 0.55, 0.8])
        for (let X = 0; X < Y.length - 1; X++)
          ct(Y[X](B), Y[X + 1](B + 0.02), 0.014, 15328470, { outline: !1, cast: !1, seg: 3, min: 'mid' });
      for (const [B, X] of [
        [0, 1],
        [2, 1.25],
        [4, 0.9],
      ]) {
        const lt = I[(B * 3 + 1) % I.length],
          [K, G, Z] = lt;
        (ct([K, G, Z], [K, G - 0.6, Z], 0.018, 15328470, { outline: !1, cast: !1, seg: 3 }),
          U(Et(0.34 * X, 7, 6), 14209728, [K, G - 0.6 - 0.55 * X, Z], {
            scale: [1, 1.7, 1],
            outline: at,
            cast: !1,
          }),
          U(new Lt(0.3 * X, 0.03, 3, 8), 15328470, [K, G - 0.6 - 0.55 * X, Z], {
            rot: [Math.PI / 2, 0, 0],
            outline: !1,
            cast: !1,
            min: 'mid',
          }));
      }
    } else if (s.type === 'kingPainter') {
      for (const [k, W, S] of [
        [1, 0, [0, 1]],
        [0, 1, [1, 0]],
      ]) {
        const z = s.x + d * (k ? 5.75 : 0.55),
          I = s.z + h * (W ? 5.75 : 0.55),
          E = k ? z : z - d * 2.5,
          C = W ? I : I - h * 2.5,
          T = -S[0] * d,
          Y = -S[1] * h;
        for (let B = 0; B < 4; B++) {
          const X = 0.55 + B * 1.08,
            lt = E + T * X,
            K = C + Y * X,
            G = (B % 2 ? 1 : -1) * 0.38,
            Z = zt([lt, 0, K], [0, Vt(T, Y) + G, 0]);
          (f.add(q(1.12, 1.55, 0.07), N.vc, { parent: Z, pos: [0, 0.82, 0], color: p.black, outline: at }),
            f.add(q(0.96, 1.3, 0.02), N.vc, {
              parent: Z,
              pos: [0, 0.86, 0.045],
              color: p.paper,
              outline: !1,
              cast: !1,
            }),
            f.add(q(0.96, 1.3, 0.02), N.vc, {
              parent: Z,
              pos: [0, 0.86, -0.045],
              color: p.paper,
              outline: !1,
              cast: !1,
            }));
          for (const Q of [1, -1])
            for (const [ft, St, Qt, E0, xs] of [
              [-0.18, 1.12, 0.5, 0.07, 0.5],
              [0.12, 0.84, 0.62, 0.09, -0.35],
              [-0.05, 0.52, 0.34, 0.06, 0.9],
              [0.26, 1.26, 0.09, 0.09, 0],
            ])
              f.add(q(Qt, E0, 0.012), N.vc, {
                parent: Z,
                pos: [ft * Q, St, 0.058 * Q],
                rot: [0, 0, xs * Q],
                color: St > 1.2 ? p.red : 1314830,
                outline: !1,
                cast: !1,
                min: 'mid',
              });
        }
      }
      const u = s.x + d * 3.95,
        w = s.z + h * 3.95;
      (U(q(1.7, 0.5, 1), p.woodDark, [u, 0.25, w], { rot: [0, (Math.PI / 4) * d * h, 0], outline: at }),
        U(q(0.42, 0.08, 0.3), 1314830, [u + d * 0.25, 0.54, w - h * 0.25], { outline: !1, cast: !1 }),
        U(new nt(0.12, 0.1, 0.3, 8), p.jade, [u - d * 0.3, 0.65, w + h * 0.3], { outline: at, cast: !1 }));
      for (let k = 0; k < 3; k++)
        ct(
          [u - d * 0.3 + (k - 1) * 0.05, 0.75, w + h * 0.3],
          [u - d * 0.3 + (k - 1) * 0.14, 1.25, w + h * 0.3 + (k - 1) * 0.06],
          0.02,
          p.woodLight,
          { outline: !1, cast: !1, min: 'mid' },
        );
      for (let k = 0; k < 3; k++)
        U(
          new nt(0.08, 0.08, 0.9, 6),
          p.paper,
          [u + (k - 1) * 0.2 * d, 0.09 + k * 0, w + h * (0.95 + k * 0.18)],
          { rot: [0, 0, Rt], outline: !1, cast: !1, min: 'mid' },
        );
    } else if (s.type === 'kingDrum') {
      const u = s.x + d * 5.15,
        w = s.z + h * 4.95;
      for (const k of [-1, 1])
        (ct([u + k * 1.7, 0, w], [u + k * 1.7, 4.6, w], 0.16, p.red),
          U(q(0.5, 0.3, 0.5), p.stone, [u + k * 1.7, 0.15, w], { outline: at, cast: !1 }));
      (U(q(4.2, 0.34, 0.4), p.black, [u, 4.55, w], { outline: at }),
        U(q(4.8, 0.18, 0.9), p.tile, [u, 4.85, w], { outline: at, cast: !1 }),
        U(new nt(1.3, 1.3, 1, 16), p.red, [u, 2.55, w], { rot: [Math.PI / 2, 0, 0], outline: le }));
      for (const k of [-1, 1])
        (U(new nt(1.2, 1.2, 0.04, 16), p.paper, [u, 2.55, w + k * 0.52], {
          rot: [Math.PI / 2, 0, 0],
          outline: !1,
          cast: !1,
        }),
          U(new Lt(1.26, 0.07, 4, 18), p.brass, [u, 2.55, w + k * 0.44], { outline: !1, cast: !1 }),
          U(new Lt(0.42, 0.05, 3, 12), p.red, [u, 2.55, w + k * 0.545], {
            outline: !1,
            cast: !1,
            min: 'mid',
          }));
      for (const k of [-1, 1])
        ct([u + k * 0.9, 3.75, w], [u + k * 1.1, 4.4, w], 0.04, p.iron, { outline: !1 });
      for (const k of [-1, 1])
        (ct([u + k * 2.6, 0, w - h * 0.4], [u + k * 2.6, 1.2, w - h * 0.4], 0.06, p.woodDark, { cast: !1 }),
          ct([u + k * 2.6, 1.15, w - h * 0.4], [u + k * 2.6 + 0.9 * k, 1.5, w - h * 0.4], 0.07, p.woodLight, {
            r1: 0.05,
          }),
          U(Et(0.15, 7, 5), p.red, [u + k * 2.6 + 0.95 * k, 1.52, w - h * 0.4], { outline: !1, cast: !1 }));
      for (const k of [-1, 1]) H(u + k * 1.7, w, 0.25) && D(u + k * 1.7, w, 0.25);
      R(u, w, 1.6, 4);
    } else if (s.type === 'kingIncense') {
      const u = (w, k, W, S) => {
        const z = w - s.x,
          I = k - s.z,
          E = Math.hypot(z, I),
          C = w + (z / E) * 1.3,
          T = k + (I / E) * 1.3,
          Y = W + 0.5 * S + 1.5;
        (U(new nt(0.3, 0.38, 0.22, 8), p.stoneDark, [C, 0.11, T], { outline: at, cast: !1 }),
          ct([C, 0.2, T], [C, Y + 0.3, T], 0.1, p.bronzeDark, { r1: 0.07 }),
          ct([C, Y, T], [w, Y, k], 0.06, p.bronzeDark),
          ct([C, Y - 0.6, T], [C + (w - C) * 0.45, Y, T + (k - T) * 0.45], 0.04, p.bronzeDark, {
            outline: !1,
            cast: !1,
          }),
          U(Et(0.12, 6, 4), p.brass, [C, Y + 0.36, T], { outline: !1, cast: !1 }),
          U(new Lt(0.09, 0.025, 3, 8), p.brass, [w, Y - 0.07, k], { outline: !1, cast: !1, min: 'mid' }),
          ct([w, W + 0.5 * S, k], [w, Y - 0.1, k], 0.03, p.iron, { outline: !1, cast: !1, seg: 4 }),
          U(Et(0.5 * S, 9, 7), p.bronze, [w, W, k], { scale: [1, 0.82, 1], outline: at }),
          U(new Ut(0.42 * S, 0.4 * S, 8), p.bronzeDark, [w, W + 0.5 * S, k], { outline: at, cast: !1 }),
          U(new Lt(0.5 * S, 0.045 * S, 4, 12), p.brass, [w, W, k], {
            rot: [Math.PI / 2, 0, 0],
            outline: !1,
            cast: !1,
          }),
          ht.push({
            g: new nt(0.4 * S, 0.4 * S, 0.08 * S, 8),
            m: zt([w, W + 0.2 * S, k]),
            c: new ut(0.55, 0.85, 1),
          }),
          U(Et(0.07 * S, 5, 4), p.brass, [w, W - 0.48 * S, k], { outline: !1, cast: !1, min: 'mid' }),
          Ft.push({
            x: w,
            y: W + 0.6 * S,
            z: k,
            kind: 'mist',
            size: 1.1 * S,
            element: 'thuy',
            place: `king:${s.type}`,
          }),
          H(C, T, 0.38) && D(C, T, 0.38),
          R(C, T, 0.3, Y));
      };
      (u(s.x + d * 3.35, s.z + h * 5.45, 3.3, 1.25),
        u(s.x + d * 5.45, s.z + h * 3.35, 3.3, 1.25),
        u(s.x + d * 0.15, s.z + h * 5.65, 4.3, 0.9),
        u(s.x + d * 5.65, s.z + h * 0.15, 4.3, 0.9),
        Ft.push({
          x: s.x,
          y: 0.3,
          z: s.z,
          kind: 'mist',
          size: s.r,
          element: 'thuy',
          place: `king:${s.type}`,
        }));
    }
  }
  function Ao(s, d) {
    const h = de(s.x, s.z, d),
      g = Math.cos(d),
      u = Math.sin(d),
      w = (K, G) => [s.x + K * g + G * u, s.z - K * u + G * g],
      k = (K, G, Z, Q, ft = !1, St) => U(K, G, Z, { parent: h, rot: Q, cast: ft, min: St, outline: !1 }),
      W = (K, G, Z, Q, ft) => k(q(...G), Z, K, Q, ft),
      S = (K, G, Z, Q, ft, St, Qt, E0) => k(new nt(Q, ft, St, 10), Qt, [K, G, Z], null, E0),
      z = [1, 0.5, 0.14],
      I = [0.34, 0.56, 0.88],
      E = s.id === 'waterclock' ? I : z,
      C = s.id === 'bells' ? 3.7 : 5.4,
      T = 4.9,
      Y = (K, G, Z, Q) => {
        const [ft, St] = w(K, G);
        (D(ft, St, Z),
          R(ft, St, Z, Q),
          S(K, 0.17, G, Z * 0.9, Z, 0.34, p.stoneDark),
          S(K, 0.38, G, Z * 0.79, Z * 0.9, 0.09, p.brass));
      };
    for (const K of [-1, 1]) {
      const G = C * K,
        Z = s.id === 'bells' ? 6.8 : 4.45,
        Q = s.id === 'bells' ? T : 2.9;
      (Y(G, Z, 0.61, Q), W([G, Q / 2, Z], [0.35, Q, 0.35], p.redDark, null, !0));
      for (const ft of [0.7, Q - 0.47, Q]) W([G, ft, Z], [0.48, 0.13, 0.48], p.brass);
      (W([G, Q - 0.23, Z - 0.38], [0.16, 0.17, 1.48], p.woodLight),
        Me(G, Q - 0.97, Z - 0.96, E, 1.1, { parent: h, cord: 0.35 }),
        st(...w(G, Z - 1.05), 4, 0.95),
        k(new Zt(0.32), p.gold, [G, Q + 0.27, Z], null, !1, 'mid'));
    }
    const B = 6.8,
      [X, lt] = w(0, B);
    if (s.id === 'bells') {
      (W([0, T - 0.07, B], [9.1, 0.36, 0.54], p.woodDark, null, !0),
        W([0, T + 0.14, B], [9.5, 0.11, 0.72], p.brass));
      for (const K of [-1, 1]) W([4.55 * K, T + 0.27, B], [1.14, 0.16, 0.73], p.bronze, [0, 0, K * 0.36]);
      for (let K = -2; K <= 2; K++) {
        const G = K * 1.27,
          Z = T - 1.03,
          Q = 1.72 - Math.abs(K) * 0.33;
        (S(G, T - 0.64, B, 0.045, 0.045, 0.98, p.iron), S(G, Z - Q / 2, B, 0.28, 0.53, Q, p.bronze, !0));
        for (const [ft, St] of [
          [0, 0.57],
          [Q * 0.22, 0.51],
          [Q * 0.78, 0.38],
        ])
          S(G, Z - Q + ft, B, St, St, 0.1, p.gold);
        (k(Et(0.18, 6, 4), p.black, [G, Z - Q - 0.08, B]),
          Wt(new Zt(0.14), z, { parent: h, pos: [G, Z - Q / 2, B - 0.41] }));
      }
    } else if (s.id === 'orrery') {
      (Y(0, B, 1.46, 5.6),
        S(0, 0.87, B, 0.49, 1.08, 0.98, p.bronzeDark, !0),
        S(0, 1.36, B, 0.75, 0.73, 0.18, p.gold));
      for (let K = 0; K < 3; K++) {
        const G = 2.1 - K * 0.31;
        k(new Lt(G, 0.095, 4, 24), K === 1 ? p.bronze : p.brass, [0, 3.45, B], [K * 0.74, K * 0.58, 0]);
      }
      for (let K = 0; K < 12; K++) {
        const G = (dt * K) / 12;
        k(new Zt(K % 3 ? 0.14 : 0.31), p.gold, [2.1 * Math.cos(G), 3.45 + 2.1 * Math.sin(G), B]);
      }
      (Wt(Et(0.56, 10, 6), z, { parent: h, pos: [0, 3.45, B] }), Ht(X, lt, 4.8, z));
    } else if (s.id === 'kiln') {
      (Y(0, B, 1.6, 2.4),
        S(0, 0.98, B, 1.17, 1.39, 1.25, p.redDark, !0),
        S(0, 1.98, B, 0.77, 1.21, 0.81, p.bronzeDark, !0));
      for (const [K, G] of [
        [0.59, 1.39],
        [1.61, 1.26],
        [2.38, 0.84],
      ])
        S(0, K, B, G, G, 0.14, p.brass);
      for (let K = 0; K < 8; K++) {
        const G = (dt * K) / 8;
        Wt(q(0.21, 0.53, 0.12), [1, 0.23, 0.04], {
          parent: h,
          pos: [1.32 * Math.sin(G), 1, B + 1.32 * Math.cos(G)],
          rot: [0, G, 0],
        });
      }
      (Wt(new nt(0.74, 0.74, 0.09, 10), z, { parent: h, pos: [0, 2.43, B] }),
        Gt(X, 2.45, lt, 0.93),
        Ht(X, lt, 4.5),
        st(X, lt, 5, 1.1),
        Ft.push({ x: X, y: 3, z: lt, kind: 'fire', size: 0.9, element: 'hoa', place: 'camp:kiln' }));
    } else if (s.id === 'waterclock') {
      (Y(0, B, 1.47, 4), S(0, 2.02, B, 0.21, 0.39, 3.64, p.iron, !0));
      for (let K = 0; K < 3; K++) {
        const G = 0.77 + 1.32 * K,
          Z = 1.67 - K * 0.34;
        if (
          (S(0, G, B, Z, Z * 0.59, 0.53, p.bronze, !0),
          S(0, G + 0.26, B, Z, Z, 0.14, p.brass),
          S(0, G + 0.34, B, Z * 0.92, Z * 0.92, 0.03, p.water),
          K)
        ) {
          const Q = (Z + 0.14) * (K === 1 ? -1 : 1);
          (W([Q, G + 0.28, B], [0.48, 0.1, 0.18], p.brass),
            Wt(new nt(0.055, 0.08, 1.32, 5), I, { parent: h, pos: [Q, G - 0.32, B] }));
        }
      }
      (Ht(X, lt, 3.8, I),
        Ft.push({ x: X, y: 1.1, z: lt, kind: 'mist', size: 2.4, element: 'thuy', place: 'camp:waterclock' }));
    }
  }
  yield;
  for (const s of x0) {
    const d = Math.abs(s.x) > Math.abs(s.z) ? [Math.sign(s.x), 0] : [0, Math.sign(s.z)],
      h = [Math.abs(d[1]), Math.abs(d[0])],
      g = (w, k) => [s.x + h[0] * w + d[0] * k, s.z + h[1] * w + d[1] * k],
      u = Vt(d[0], d[1]);
    if (s.id === 'cistern') {
      const w = Math.atan2(d[1], d[0]),
        k = qn({ mergeGeos: ke, mat4: zt }, !1),
        W = qn({ mergeGeos: ke, mat4: zt }, !0),
        S = { outline: !1, cast: !1 };
      for (let C = 0; C < 11; C++) {
        const T = w - 0.75 + (C * 1.5) / 11,
          Y = T + 1.5 / 11 - 0.006;
        (U(re(s.r + 0.6, s.r + 1.3, T, Y, 0, 0.29, 2, s.x, s.z), C % 2 ? 7559241 : 8676688, null, S),
          U(re(s.r + 0.64, s.r + 1.26, T, Y, 0.29, 0.327, 2, s.x, s.z), 10978661, null, S),
          U(re(s.r + 0.76, s.r + 0.84, T, Y, 0.327, 0.34, 2, s.x, s.z), p.gold, null, S));
      }
      for (const C of [-1, 1]) {
        const [T, Y] = g(C * 5.6, 5.3);
        (U(k.toad, void 0, [T, 0, Y], { rot: [0, u + Math.PI - C * 0.36, 0], outline: !1, lo: W.toad }),
          H(T, Y, 0.7) && D(T, Y, 0.7));
      }
      const [z, I] = g(0, 6.9),
        E = (C, T, Y) => {
          const [B, X] = g(C, T);
          return [B, Y, X];
        };
      (U(k.outlet, void 0, [z, 0, I], { rot: [0, u + Math.PI, 0], outline: !1, lo: W.outlet }),
        H(z, I, 0.62) && D(z, I, 0.62),
        ct(E(-8, 6.8, 0.42), E(8, 6.8, 0.42), 0.22, p.bronzeDark, { cast: !1 }),
        ct(E(0, 6.8, 0.42), E(0, 6.85, 0.6), 0.24, p.bronzeDark, { cast: !1 }));
      for (const C of [-1, 1])
        (ct(E(C * 8, 6.8, 0.42), E(C * 8.6, 6.8, 0.42), 0.22, p.bronzeDark, { cast: !1 }),
          ct(E(C * 8.6, 6.8, 0.52), E(C * 8.6, 6.8, -0.1), 0.24, p.bronzeDark, { cast: !1 }));
      for (const C of [-8, -3, 3, 8]) {
        const [T, Y] = g(C, 6.8);
        (U(new nt(0.3, 0.3, 0.2, 8), p.bronze, [T, 0.42, Y], {
          rot: [Rt * h[1], 0, Rt * h[0]],
          outline: !1,
          cast: !1,
        }),
          U(q(0.5, 0.2, 0.5), p.stone, [T, 0.1, Y], { outline: !1, cast: !1 }));
      }
      Ft.push({ x: s.x, y: 0.3, z: s.z, kind: 'mist', size: s.r, element: 'thuy', place: 'camp:cistern' });
    } else if (s.id === 'forge') {
      const [w, k] = g(-6.6, 5);
      (U(q(2.2, 0.9, 1.6), p.stoneDark, [w, 0.45, k], { rot: [0, u, 0], outline: le }),
        U(q(1.6, 0.12, 1.1), 1708560, [w, 0.92, k], { rot: [0, u, 0], outline: !1, cast: !1 }));
      for (let E = 0; E < 5; E++)
        U(Et(0.12, 5, 4), 2761760, [w + (a() - 0.5) * 1, 0.98, k + (a() - 0.5) * 0.7], {
          outline: !1,
          cast: !1,
          min: 'mid',
        });
      H(w, k, 1.2) && D(w, k, 1.2);
      const [W, S] = g(6.4, 5);
      (U(q(0.5, 0.55, 0.5), p.stoneDark, [W, 0.28, S], { outline: at }),
        U(q(1, 0.25, 0.42), p.iron, [W, 0.66, S], { rot: [0, u + Rt, 0], outline: at }),
        U(new Ut(0.2, 0.5, 4), p.iron, [W + h[0] * 0.65, 0.68, S + h[1] * 0.65], {
          rot: [0, 0, h[0] ? -Rt : 0],
          outline: !1,
        }),
        H(W, S, 0.6) && D(W, S, 0.6));
      const [z, I] = g(0, 6);
      (U(q(3, 0.6, 0.9), p.woodDark, [z, 0.3, I], { rot: [0, u + Rt, 0], outline: at }),
        U(q(2.7, 0.06, 0.7), p.water, [z, 0.58, I], { rot: [0, u + Rt, 0], outline: !1, cast: !1 }));
      for (let E = 0; E < 6; E++) {
        const [C, T] = g(-3 + E * 1.2 + (a() - 0.5) * 0.4, 6.4 + (a() - 0.5) * 0.3);
        U(q(0.5, 0.14, 0.24), E % 2 ? p.ironLight : p.iron, [C, 0.07 + (E % 3) * 0.14, T], {
          rot: [0, a() * 3, 0],
          outline: !1,
          cast: !1,
          min: 'mid',
        });
      }
    } else if (s.id === 'store') {
      for (const [E, C, T, Y] of [
        [-7, 5.2, 0.9, 0.1],
        [-7.6, 6.3, 0.75, -0.2],
        [-6, 6.4, 1.2, 0.3],
        [7, 5.4, 0.9, -0.15],
        [7.4, 6.5, 1.1, 0.25],
        [6.2, 6.6, 0.7, 0],
      ]) {
        const [B, X] = g(E, C);
        (U(q(1, T, 1), a() < 0.5 ? p.wood : p.woodLight, [B, T / 2, X], { rot: [0, Y, 0], outline: at }),
          U(q(1.04, 0.08, 1.04), p.woodDark, [B, T * 0.5, X], {
            rot: [0, Y, 0],
            outline: !1,
            cast: !1,
            min: 'mid',
          }));
      }
      for (const E of [-6.8, 6.8]) {
        const [C, T] = g(E, 5.8);
        H(C, T, 1) && D(C, T, 1);
      }
      const [w, k] = g(0, 6.7);
      U(q(4.4, 0.1, 0.5), p.woodDark, [w, 1, k], { rot: [0, u + Rt, 0], outline: at, cast: !1 });
      for (const E of [-1, 1]) {
        const [C, T] = g(E * 2.1, 6.7);
        ct([C, 0, T], [C, 1.1, T], 0.06, p.woodDark, { cast: !1 });
      }
      for (let E = 0; E < 5; E++) {
        const [C, T] = g(-1.6 + E * 0.8, 6.7);
        (U(Et(0.24, 7, 5), p.puppet, [C, 1.3, T], { outline: at, cast: !1 }),
          U(q(0.3, 0.06, 0.04), p.black, [C - d[0] * 0.22, 1.32, T - d[1] * 0.22], {
            rot: [0, u + Rt, 0],
            outline: !1,
            cast: !1,
            min: 'mid',
          }));
      }
      const [W, S] = g(-3.6, 5.6),
        z = u + 0.6,
        I = zt([W, 0.25, S], [0, z, 0]);
      (f.add(q(0.6, 0.4, 1), N.vc, { parent: I, pos: [0, 0, 0], color: p.puppet, outline: at }),
        f.add(Et(0.3, 7, 5), N.vc, { parent: I, pos: [0, 0.05, 0.8], color: p.puppet, outline: at }));
      for (const E of [-1, 1])
        (f.add(_e(0.08, 0.08, 5), N.vc, {
          parent: I,
          matrix: qe([E * 0.38, 0, 0.3], [E * 0.7, -0.15, -0.4]),
          color: p.puppetDark,
          outline: !1,
        }),
          f.add(_e(0.09, 0.09, 5), N.vc, {
            parent: I,
            matrix: qe([E * 0.18, 0, -0.5], [E * 0.3, -0.15, -1.3]),
            color: p.puppetDark,
            outline: !1,
          }));
    } else if (s.id === 'scrap') {
      const w = c0(16, 0.3);
      for (const [S, z, I, E, C] of [
        [-7, 5.2, 1.3, 0.3, 0.5],
        [-6.2, 6.4, 0.9, 1.1, 1.2],
        [-7.6, 6.6, 0.7, 2, 0.2],
        [6.8, 5.4, 1.1, 0.8, 0.7],
        [7.6, 6.4, 1.4, 2.4, 1.3],
        [6, 6.7, 0.8, 0.2, 0.3],
      ]) {
        const [T, Y] = g(S, z);
        U(w, a() < 0.5 ? p.bronzeDark : p.iron, [T, 0.25 + I * Math.sin(C) * 0.6, Y], {
          rot: [C, E, 0, 'YXZ'],
          scale: I,
          outline: at,
          cast: !1,
        });
      }
      for (const S of [-7, 7]) {
        const [z, I] = g(S, 5.8);
        U(Et(1.3, 7, 5), 2760728, [z, 0, I], { scale: [1.4, 0.5, 1.1], outline: at, cast: !1 });
        for (let E = 0; E < 3; E++)
          ct(
            [z + (a() - 0.5) * 2, 0.2, I + (a() - 0.5) * 1.5],
            [z + (a() - 0.5) * 2.4, 0.9 + a() * 0.8, I + (a() - 0.5) * 1.5],
            0.12,
            p.woodDark,
            { cast: !1 },
          );
        H(z, I, 1.4) && D(z, I, 1.4);
      }
      const [k, W] = g(0, 6.55);
      U(c0(20, 0.4), p.bronzeDark, [k, 2.75, W], {
        rot: [Rt - 0.15, u + Math.PI, 0, 'YXZ'],
        scale: 2.6,
        outline: le,
        cast: !1,
      });
      for (const S of [-1, 1]) {
        const [z, I] = g(S * 1.3, 9.2),
          [E, C] = g(S * 0.9, 7.55);
        (ct([z, 0.05, I], [E, 4.3, C], 0.13, p.woodDark, { r1: 0.11 }),
          U(q(0.4, 0.16, 0.4), p.stoneDark, [z, 0.08, I], { outline: !1, cast: !1 }));
      }
      for (const S of [-1.8, 0, 1.8]) {
        const [z, I] = g(S, 6.75);
        H(z, I, 0.75) && D(z, I, 0.75);
      }
      R(k, W, 1.5, 4);
    } else Ao(s, u);
  }
  for (const s of Ee) {
    const d = Math.sign(s.x),
      h = Math.sign(s.z);
    for (const g of [-1, 1]) {
      const u = d * (g0 + g * 3.55),
        w = h * (g0 - g * 3.55),
        k = d + h > 0 ? 1.6 : 2.4;
      (D(u, w, 0.72), R(u, w, 0.72, k));
      const W = { cast: !1, outline: !1 };
      (U(new nt(0.53, 0.72, 0.44, 8), p.stone, [u, 0.22, w], W),
        U(new nt(0.25, 0.43, k - 0.4, 8), p.bronzeDark, [u, k / 2 + 0.2, w]));
      for (const S of [0.48, k]) U(new nt(0.51, 0.52, 0.1, 8), p.brass, [u, S, w], W);
      (Wt(new Zt(0.48), wt(s.lane, 1.6), { pos: [u, k + 0.55, w] }),
        U(new Lt(0.68, 0.072, 4, 14), p.gold, [u, k + 0.55, w], { ...W, rot: [0, Math.atan2(d, h), 0] }),
        st(u, w, 4, 0.74));
    }
  }
  yield;
  const To = 205,
    Xo = 0.3,
    Lo = (s) => new ut(xo[s]).getRGB({}, hn),
    y0 = [];
  {
    const s = Math.floor((To - 4.5) / 9),
      d = (h) => (((h - 1) % 3) + 3) % 3 === 0;
    for (let h = -s - 1; h <= s; h++)
      for (let g = -s - 1; g <= s; g++) {
        const u = 4.5 + 9 * g,
          w = 4.5 + 9 * h,
          k = Math.abs(u),
          W = Math.abs(w);
        let S = -1;
        if (
          (k === 4.5 && W >= 58.5
            ? (S = w < 0 ? 1 : 3)
            : W === 4.5 && k >= 58.5
              ? (S = u > 0 ? 2 : 4)
              : ((d(g) && W > 9) || (d(h) && k > 9)) && (S = 0),
          !(S < 0))
        ) {
          if (u > Ct.minX && u < Ct.maxX && w > Ct.minZ && w < Ct.maxZ) {
            if (!H(u, w, Xo) || L.some((z) => Math.hypot(z.x - u, z.z - w) < z.r + 0.65)) continue;
            D(u, w, Xo);
          }
          if (Math.max(k, W) < De / 2) {
            const z = S ? Lo(S - 1) : null;
            (st(u, w, 3.2, 0.55, z && [z.r * 255 * 0.6, z.g * 255 * 0.6, z.b * 255 * 0.6]),
              R(u, w, 0.24, 1.4));
          }
          y0.push([u, w, S]);
        }
      }
  }
  yield;
  {
    const s = Math.sqrt(gt.r * gt.r - gt.a * gt.a),
      d = Math.atan2(s, gt.a),
      h = Math.atan2(gt.a, s);
    for (let g = 0; g < 4; g++) {
      f.add(re(gt.r, gt.r + 0.32, d + g * Rt, h + g * Rt, 0, 0.07, 18), N.vc, {
        color: p.brass,
        outline: !1,
        cast: !1,
      });
      const u = g === 0 || g === 3 ? 1 : -1,
        w = g < 2 ? 1 : -1,
        k = gt.a - s;
      (U(q(0.3, 0.07, k), p.brass, [u * (gt.a - 0.15), 0.035, w * (s + k / 2)], { outline: !1, cast: !1 }),
        U(q(k, 0.07, 0.3), p.brass, [u * (s + k / 2), 0.035, w * (gt.a - 0.15)], { outline: !1, cast: !1 }));
    }
  }
  const yn = [];
  for (const s of Mo) {
    const [d, h] = Mn(s),
      g = Vt(d, h);
    yn.push({ ...s, f: +g.toFixed(4) });
    const u = zt([s.x, 0, s.z], [0, g, 0]),
      w = (C) => ({ parent: u, ...C }),
      k = (C, T) => {
        const Y = Math.cos(g),
          B = Math.sin(g);
        return [s.x + C * Y + T * B, s.z - C * B + T * Y];
      },
      W = { herb: 4151866, book: 2767442, arms: 6956056 }[s.id];
    (f.add(q(2.6, 0.92, 0.7), N.vc, w({ pos: [0, 0.46, -1.25], color: p.wood, outline: at })),
      f.add(
        q(2.75, 0.08, 0.82),
        N.vc,
        w({ pos: [0, 0.95, -1.25], color: p.woodDark, outline: !1, cast: !1 }),
      ),
      f.add(
        q(2.6, 0.1, 0.06),
        N.vc,
        w({ pos: [0, 0.7, -0.88], color: p.brass, outline: !1, cast: !1, min: 'mid' }),
      ));
    for (const [C, T, Y] of [
      [-1.35, -0.95, 2.3],
      [1.35, -0.95, 2.3],
      [-1, -2.75, 2.7],
      [1, -2.75, 2.7],
    ])
      ct([C, 0, T], [C, Y, T], 0.07, p.woodDark, { parent: u });
    f.add(
      q(3.1, 0.1, 2.3),
      N.vc,
      w({ pos: [0, 2.55, -1.85], rot: [-0.2, 0, 0], color: W, outline: at, cast: !1 }),
    );
    for (let C = 0; C < 5; C++)
      f.add(
        q(0.56, 0.32, 0.03),
        N.vc,
        w({
          pos: [-1.24 + C * 0.62, 2.2, -0.72],
          rot: [-0.05, 0, 0],
          color: C % 2 ? W : p.paper,
          outline: !1,
          cast: !1,
          min: 'mid',
        }),
      );
    f.add(q(1.9, 1.7, 0.45), N.vc, w({ pos: [0, 0.85, -2.95], color: p.woodDark, outline: at }));
    for (const C of [0.5, 1.05, 1.6])
      f.add(q(1.85, 0.06, 0.4), N.vc, w({ pos: [0, C, -2.9], color: p.wood, outline: !1, cast: !1 }));
    for (const C of [-1.42, -0.89, -0.3, 0.3, 0.89, 1.42])
      U(q(0.09, 0.04, 2.28), p.gold, [C, 2.61, -1.86], {
        parent: u,
        rot: [-0.2, 0, 0],
        cast: !1,
        outline: !1,
      });
    const [S, z] = k(1.5, -1);
    if ((Me(S, 1.9, z, vt, 0.85, { cord: 0.3 }), st(...k(0, -0.6), 3.6, 0.6), s.id === 'herb')) {
      for (let C = 0; C < 6; C++) {
        const T = -1.1 + C * 0.44;
        f.add(
          new Ut(0.12, 0.42, 5),
          N.vc,
          w({
            pos: [T, 1.85, -0.98],
            rot: [Math.PI, 0, 0],
            color: [5929530, 8030794, 9071162][C % 3],
            outline: !1,
            cast: !1,
          }),
        );
      }
      for (let C = 0; C < 4; C++)
        f.add(
          new nt(0.12, 0.14, 0.3, 7),
          N.vc,
          w({
            pos: [-0.9 + C * 0.55, 1.14, -1.25],
            color: [9067066, 13154448, 4155994, 9067066][C],
            outline: at,
            cast: !1,
          }),
        );
      for (let C = 0; C < 3; C++)
        for (let T = 0; T < 4; T++)
          f.add(
            q(0.36, 0.3, 0.02),
            N.vc,
            w({
              pos: [-0.66 + T * 0.44, 0.35 + C * 0.55, -2.71],
              color: (C + T) % 2 ? p.woodLight : 8016948,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
          );
    } else if (s.id === 'book') {
      for (let C = 0; C < 3; C++)
        for (let T = 0; T < 9; T++)
          f.add(
            q(0.14, 0.38 + ((T * 7 + C) % 3) * 0.04, 0.3),
            N.vc,
            w({
              pos: [-0.78 + T * 0.195, 0.72 + C * 0.55, -2.88],
              color: [6957600, 2767442, 13154448, 4151866, 9071162][(T + C * 2) % 5],
              outline: !1,
              cast: !1,
              min: C ? 'mid' : void 0,
            }),
          );
      for (let C = 0; C < 3; C++)
        f.add(
          q(0.5, 0.1, 0.36),
          N.vc,
          w({
            pos: [-0.7, 1.04 + C * 0.1, -1.25],
            rot: [0, C * 0.2, 0],
            color: [6957600, 13154448, 2767442][C],
            outline: !1,
            cast: !1,
          }),
        );
      for (let C = 0; C < 4; C++)
        f.add(
          _e(0.07, 0.07, 6),
          N.vc,
          w({
            matrix: qe([0.2 + C * 0.22, 1.06, -1.5], [0.2 + C * 0.22, 1.06, -1]),
            color: p.paper,
            outline: !1,
            cast: !1,
          }),
        );
    } else if (s.id === 'arms') {
      for (let Y = 0; Y < 5; Y++) {
        const B = -0.8 + Y * 0.4;
        (ct([B, 0, -2.6], [B + 0.05, 2.3, -2.62], 0.035, p.wood, { parent: u, outline: !1 }),
          f.add(
            new Ut(0.06, 0.32, 4),
            N.vc,
            w({ pos: [B + 0.05, 2.45, -2.62], color: p.ironLight, outline: !1 }),
          ));
      }
      (f.add(q(0.9, 0.3, 0.3), N.vc, w({ pos: [-0.6, 1.05, -1.25], color: p.iron, outline: at, cast: !1 })),
        f.add(
          q(0.12, 0.08, 0.9),
          N.vc,
          w({ pos: [0.5, 1.03, -1.25], rot: [0, 0.3, 0], color: p.ironLight, outline: !1, cast: !1 }),
        ));
      const [C, T] = k(-1.75, -2);
      (U(new nt(0.4, 0.3, 0.6, 8), p.iron, [C, 0.3, T], { outline: at }),
        ht.push({ g: new e0(0.34, 8), m: zt([C, 0.62, T], [-Math.PI / 2, 0, 0]), c: new ut(...vt) }),
        Gt(C, 0.6, T, 0.4),
        Ht(C, T, 2),
        Tt.push({ x: C, y: 0.65, z: T, size: 0.4 }),
        Ft.push({ x: C, y: 0.9, z: T, kind: 'fire', size: 0.4, place: 'shop:arms' }));
    }
    const [I, E] = k(0, -1.8);
    (H(I, E, 1.35, `shop ${s.id}`) && D(I, E, 1.35), R(I, E, 1.4, 2.4));
  }
  {
    const [s, d] = [19.7, 21.75];
    (U(new nt(0.42, 0.5, 0.7, 8), p.stoneDark, [s, 0.35, d], { outline: at }),
      U(new nt(0.3, 0.3, 0.3, 8), p.iron, [s, 0.85, d], { outline: at }),
      U(new nt(0.05, 0.05, 0.25, 5), p.iron, [s + 0.32, 0.95, d], { rot: [0, 0, -1], outline: !1, cast: !1 }),
      ht.push({ g: new e0(0.22, 8), m: zt([s, 0.45, d + 0.51]), c: new ut(...vt) }),
      Gt(s, 1, d, 0.2),
      Ht(s, d + 0.4, 1.6),
      Tt.push({ x: s, y: 1, z: d, size: 0.2 }),
      H(s, d, 0.5, 'tea stove') && D(s, d, 0.5));
    const [h, g] = [21.55, 19];
    (U(new nt(0.62, 0.62, 0.08, 12), p.woodDark, [h, 0.5, g], { outline: at }),
      U(new nt(0.12, 0.2, 0.46, 6), p.wood, [h, 0.23, g], { outline: !1 }));
    for (const [u, w, k] of [
      [0.2, 0.1, p.paper],
      [-0.2, 0.15, p.paper],
      [0, -0.2, 6961698],
    ])
      U(new nt(0.07, 0.06, 0.1, 6), k, [h + u, 0.59, g + w], { outline: !1, cast: !1 });
    H(h, g, 0.62, 'tea table') && D(h, g, 0.62);
    for (const [u, w] of [
      [20.75, 18.3],
      [21.9, 18.1],
    ])
      U(new nt(0.22, 0.24, 0.32, 8), p.wood, [u, 0.16, w], { outline: at, cast: !1 });
    for (const [u, w] of [
      [22, 22],
      [22, 16.4],
      [16.4, 22],
    ])
      (ct([u, 0, w], [u, 1.9, w], 0.06, p.black, { cast: !1 }), Me(u, 2.1, w, vt, 0.75), st(u, w, 3.2, 0.55));
    (R(s, d, 0.5, 0.9), R(h, g, 0.62, 0.5));
  }
  yield;
  const Xa = new te({
      map: Nr(),
      transparent: !0,
      blending: $0,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    Jt = new Oe(new po(6.4, 6.4).rotateX(-Math.PI / 2), Xa, 4);
  ((Jt.name = 'spawn-signs'),
    (Jt.renderOrder = 2),
    (Jt.frustumCulled = !1),
    (Jt.visible = !1),
    Jt.setColorAt(0, new ut(0, 0, 0)),
    n.add(Jt));
  const Za = (() => {
      const h = ge(64, 64),
        g = h.getContext('2d'),
        u = g.createImageData(64, 64),
        w = u.data;
      for (let W = 0; W < 64; W++)
        for (let S = 0; S < 64; S++) {
          const z = (S + 0.5) / 64,
            I = 1 - (W + 0.5) / 64,
            E = s0(0, 0.16, z) * s0(0, 0.16, 1 - z) * s0(0, 0.3, 1 - I),
            C = (1 - I) ** 1.6 * (0.55 + 0.45 * Math.sin(Math.PI * z)),
            T = (W * 64 + S) * 4;
          ((w[T] = w[T + 1] = w[T + 2] = Math.round(255 * C)), (w[T + 3] = Math.round(255 * 0.94 * E)));
        }
      g.putImageData(u, 0, 0);
      const k = Ce(h, !1);
      return ((k.premultiplyAlpha = !1), k);
    })(),
    Ue = new Oe(
      new po(1, 1),
      new te({ color: 16777215, map: Za, transparent: !0, depthWrite: !1, side: Ss }),
      4,
    );
  ((Ue.renderOrder = 1.5),
    (Ue.name = 'door-mouths'),
    J.forEach((s, d) => {
      (Ue.setMatrixAt(d, s.m), Ue.setColorAt(d, new ut(0.004, 0.0025, 0.0015)));
    }),
    n.add(Ue));
  const Ne = we.map((s, d) => {
      const [h, g] = s.pts[0],
        [u, w, k] = wt(d),
        W = J.findIndex((z) => z.k === d),
        S = {
          x: h,
          z: g,
          lane: s.id,
          on: !1,
          a: 0,
          dirty: !0,
          flare: 0,
          update(z, I) {
            S.flare = S.a;
            const E = S.on ? 1 : 0;
            S.a !== E && ((S.a += Math.sign(E - S.a) * Math.min(Math.abs(E - S.a), z * 2.5)), (S.dirty = !0));
            const C = S.a;
            if (!S.dirty && !(C > 0)) return;
            const T = 0.78 + 0.22 * Math.sin(I * 5.2 + d);
            (S0.compose(qa.set(h, 0.05, g), Ka.setFromAxisAngle(en, I * 0.25 + d), Va.set(1, 1, 1)),
              Jt.setMatrixAt(d, S0),
              Jt.setColorAt(
                d,
                Sn.setRGB((0.6 + u) * 1.6 * C * T, (0.25 + w) * 1 * C * T, (0.1 + k) * 0.8 * C * T),
              ),
              W >= 0 &&
                Ue.setColorAt(
                  W,
                  Sn.setRGB(
                    0.004 + (0.15 + u * 1.4) * C * T,
                    0.0025 + (0.08 + w * 1.4) * C * T,
                    0.0015 + (0.03 + k * 1.4) * C * T,
                  ),
                ),
              (Jt.instanceMatrix.needsUpdate = !0),
              (Jt.instanceColor.needsUpdate = !0),
              (Ue.instanceColor.needsUpdate = !0),
              (S.dirty = !1));
          },
        };
      return S;
    }),
    S0 = new _t(),
    qa = new Mt(),
    Ka = new Ve(),
    Va = new Mt(),
    Sn = new ut();
  for (let s = 0; s < 4; s++) Jt.setMatrixAt(s, S0.makeScale(0, 0, 0));
  for (const [s, d, h, g] of ot) {
    const u = () => Ne[g].flare;
    ([
      [1, 0],
      [0.72, 1],
      [0.42, 2],
    ].forEach(([w, k]) => ne(k, s, d, h, 0.42 * w, a() * 10, 0.9, u)),
      Ht(s, h, 1.8));
  }
  yield;
  const ae = pr({ tier: x, art: e });
  (n.add(ae.group), y.push((s) => ae.setDetail(s)), yield);
  const Ro = typeof navigator < 'u' && navigator.deviceMemory && navigator.deviceMemory <= 2 ? 1024 : 2048,
    kn = Math.max(2048, Math.min(4096, +r.groundPx || 2048)),
    zn = { low: Ro, full: 2048, fine: kn },
    ve = {},
    Zo = (s) => (s === 'low' ? 'low' : s === 'high' && kn > 2048 ? 'fine' : 'full');
  ve[Zo(x)] = ha(De, zn[Zo(x)]);
  let Cn = !1,
    Pn = !1;
  function Ya(s) {
    const d = Zo(s);
    let h = ve[d];
    if (!h) {
      const g = ve.fine || ve.full;
      if (d === 'low' && g && g.image && g.image.width) {
        const u = ge(Ro, Ro);
        (u.getContext('2d').drawImage(g.image, 0, 0, Ro, Ro), (h = Ce(u, !1)), (h.premultiplyAlpha = !1));
      } else h = ha(De, zn[d]);
      ve[d] = h;
    }
    return (d === 'low' && !Cn && Pn && (Br(h.image, m, De), (h.needsUpdate = !0), (Cn = !0)), h);
  }
  const An = e ? pa(De, 768, m) : pa(De),
    se =
      e &&
      eo.foundry(n, e, {
        lightTex: An,
        span: De,
        colors: xo,
        spawnFx: Ne,
        floor: ae,
        lamps: Le.uLamp,
        torches: ot,
      }),
    _o = ae.atlas,
    Ja = r.renderer && r.renderer.capabilities ? r.renderer.capabilities.getMaxAnisotropy() : 4,
    Tn = (s) => Math.max(1, Math.min(Ja, s === 'low' ? 4 : 8));
  _o.anisotropy = Tn(x);
  const Re = {
    tAtlas: { value: _o },
    uOver: { value: ve[Zo(x)] },
    uLight: { value: An },
    uSeamGlow: { value: Eo.clone().multiplyScalar(0.12) },
    uLamp: { value: new Mt(120 / 255, 64 / 255, 22 / 255) },
    uRoadCol: {
      value: [0, 1, 2, 3].map((s) => {
        const d = Lo(s);
        return new Mt(d.r * 0.6, d.g * 0.6, d.b * 0.6);
      }),
    },
    uPool: { value: new Xn(6, 0.1, 0.32 * 0.55, 3.2) },
    uFade: { value: new Xn(0, 0, 95, 125) },
    uK: { value: new Mt(1, 1, 1) },
  };
  se && (Re.tBasalt = { value: se.basalt });
  const Ln = Na(
    [
      {
        outer: [
          [-Fe, -Fe],
          [Fe, -Fe],
          [Fe, Fe],
          [-Fe, Fe],
        ],
        holes: [
          [
            [-At, -At],
            [At, -At],
            [At, At],
            [-At, At],
          ],
        ],
      },
      ...[0, 1, 2, 3].map((s) => ({ outer: fn(s) })),
    ],
    0,
  );
  Ln.deleteAttribute('uv');
  const qo = Dr(Re, De / 2),
    lo = new qt(Ln, qo.toon);
  (r.chibiPhone && (qo.toon.defines.FIN_PAVING = 1),
    (lo.receiveShadow = !0),
    (lo.name = 'ground'),
    (lo.renderOrder = 0.5),
    (lo.matrixAutoUpdate = !1),
    n.add(lo));
  const io = r.renderer ? new Rr(r.renderer, t) : null;
  let Ko = !!r.direct,
    Do = !1;
  function k0() {
    ((Do = !!io && Ko && x === 'low' && io.light()),
      (lo.material = Do ? qo.flat : qo.toon),
      Do && Re.uK.value.copy(io.k),
      (Re.uOver.value = Ya(x)));
    const s = Tn(x);
    _o.anisotropy !== s && ((_o.anisotropy = s), (_o.needsUpdate = !0));
  }
  yield;
  const Rn = (() => {
      const s = [
          { g: new So(0.4, 0.16, 0.4), m: zt([0, 0.08, 0]), c: p.stoneDark },
          { g: new nt(0.055, 0.075, 0.82, 4, 1, !0), m: zt([0, 0.57, 0], [0, Math.PI / 4, 0]), c: p.black },
          { g: new So(0.26, 0.3, 0.26), m: zt([0, 1.13, 0]), c: new ut(1.7, 1.7, 1.7) },
          { g: new Ut(0.27, 0.2, 4, 1), m: zt([0, 1.38, 0], [0, Math.PI / 4, 0]), c: p.bronzeDark },
        ],
        d = [],
        h = ke(s, d),
        g = new Float32Array(h.attributes.position.count);
      return (g.fill(1, d[2], d[3]), h.setAttribute('aGlow', new Ot(g, 1)), h.deleteAttribute('uv'), h);
    })(),
    z0 = N.vc.clone();
  ((z0.onBeforeCompile = (s) => {
    ((s.uniforms.uFade = Re.uFade),
      (s.vertexShader = s.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
attribute float aGlow;
uniform vec4 uFade;
varying float vGlow;`,
        )
        .replace(
          '#include <color_vertex>',
          `vColor = color;
#ifdef USE_INSTANCING_COLOR
	vColor *= mix( vec3( 1.0 ), instanceColor, aGlow );
#endif`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
	vec2 hcQ = vec2( instanceMatrix[ 3 ].x, instanceMatrix[ 3 ].z ) - uFade.xy;
	transformed *= 1.0 - smoothstep( uFade.z, uFade.w, - ( hcQ.x + hcQ.y ) * 0.70711 ); // the farthest sink away
	vGlow = aGlow;`,
        )),
      (s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying float vGlow;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `if ( vGlow > 0.5 ) outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>`,
        )));
  }),
    (z0.customProgramCacheKey = () => 'hc-lantern-rows'));
  const jt = new Oe(Rn, z0, Math.max(1, y0.length));
  ((jt.name = 'lantern-rows'),
    (jt.count = 0),
    (jt.frustumCulled = !1),
    (jt.castShadow = !1),
    (jt.receiveShadow = !1),
    ze(Rn));
  const _n = [new ut(...vt), ...[0, 1, 2, 3].map((s) => new ut(...wt(s, 1.3)))];
  (jt.setColorAt(0, _n[0]), n.add(jt));
  const Qa = { high: 125, mid: 115, low: 100 },
    ts = new _t();
  let Dn = NaN,
    Fn = NaN,
    In = '';
  const C0 = [],
    P0 = [],
    On = new Zn(new Mt(), 0.9);
  function es(s, d) {
    if (Math.abs(s - Dn) < 3 && Math.abs(d - Fn) < 3 && In === x) return;
    ((Dn = s), (Fn = d), (In = x));
    const h = Qa[x];
    (Re.uFade.value.set(s, d, h - 30, h), (C0.length = 0));
    for (const g of y0) {
      const [u, w] = g,
        k = u - s,
        W = w - d,
        S = -(k + W) * Qo,
        z = (k - W) * Qo;
      S < -48 || S > h || Math.abs(z) > 72 + Math.max(0, S) * 0.55 || C0.push(g);
    }
    c || Gn(null);
  }
  function Gn(s) {
    let d = 0,
      h = !1;
    for (const g of C0) {
      const u = g[0],
        w = g[1],
        k = g[2];
      if ((On.center.set(u, 0.75, w), !(s && !s.intersectsSphere(On)))) {
        if (P0[d] === g) {
          d++;
          continue;
        }
        ((P0[d] = g), (h = !0), jt.setMatrixAt(d, ts.makeTranslation(u, 0, w)), jt.setColorAt(d, _n[k]), d++);
      }
    }
    ((P0.length = d),
      (jt.count = d),
      (jt.visible = d > 0),
      h && (Fo(jt.instanceMatrix, d), Fo(jt.instanceColor, d)));
  }
  yield;
  const A0 = m0.map(() => 0),
    En = (() => {
      const s = zo.map((C) => ({ it: C, g: ke([{ g: C.g, m: C.m, c: C.c }]) }));
      let d = 0;
      for (const C of s) d += C.g.attributes.position.count * (C.it.w ? 2 : 1);
      const h = new Float32Array(d * 3),
        g = new Float32Array(d * 3),
        u = new Float32Array(d * 3),
        w = new Float32Array(d),
        k = new Float32Array(d),
        W = [];
      let S = 0;
      for (const { it: C, g: T } of s) {
        const Y = S,
          B = T.attributes.position.count,
          X = T.attributes.position.array,
          lt = T.attributes.normal.array;
        if (
          (h.set(X, S * 3),
          g.set(lt, S * 3),
          u.set(T.attributes.color.array, S * 3),
          w.fill(C.glow ? 3 : 1, S, S + B),
          k.fill(C.gate, S, S + B),
          (S += B),
          C.w)
        ) {
          const K = S;
          ((S = bn(h, g, S, X, lt, 0, B, C.w, null)), w.fill(2, K, S), k.fill(C.gate, K, S));
        }
        (W.push({ start: Y, end: S, gate: C.gate, mask: C.mask }), T.dispose());
      }
      const z = new Ae();
      (z.setAttribute('position', new Ot(h, 3)),
        z.setAttribute('normal', new Ot(g, 3)),
        z.setAttribute('color', new Ot(u, 3)),
        z.setAttribute('flag', new Ot(w, 1)),
        z.setAttribute('aGate', new Ot(k, 1)),
        ze(z),
        z.computeBoundingSphere());
      const I = new qt(z, _);
      ((I.name = 'keep-gates'),
        (I.castShadow = !1),
        (I.receiveShadow = !0),
        (I.matrixAutoUpdate = !1),
        n.add(I),
        z.index ||
          z.setIndex(
            new Ot(
              Uint32Array.from({ length: d }, (C, T) => T),
              1,
            ),
          ));
      const E = z.index.array.slice();
      for (const C of W) C.indices = E.subarray(C.start, C.end);
      return () => {
        let C = 0;
        for (const T of W)
          T.mask & (1 << A0[T.gate]) && (z.index.array.set(T.indices, C), (C += T.indices.length));
        (z.setDrawRange(0, C), Fo(z.index, C));
      };
    })();
  En();
  const os = new _t(),
    T0 = new Mt(),
    ns = new Ve(),
    as = new Mt(),
    L0 = new Z0(),
    ss = [
      [0.9, 3.1, 0.4, 1.35, 0.2],
      [-0.8, 3.08, 0.6, 1.5, -0.3],
      [0.2, 3.06, -1, 1.42, 0.5],
    ];
  let co = -1;
  const je = m0.map((s, d) => {
    const h = !!s.heart,
      g = { stage: -1, shake: 0, flash: 0 },
      u = (S, z, I = 0) => ({ x: s.nx * S - s.nz * I, y: z, z: s.nz * S + s.nx * I }),
      w = h
        ? [
            ['smoke', { x: 0, y: 5.6, z: 0 }, 1.2, 2],
            ['fire', { x: 0.7, y: 3.2, z: 0.5 }, 0.8, 3],
            ['fire', { x: -0.9, y: 3.1, z: -0.3 }, 0.7, 4],
          ]
        : [
            ['smoke', u(5, 2.6), 0.9, 2],
            ['fire', u(5.25, 0.35, 0.8), 0.7, 3],
            ['fire', u(5.4, 0.3, -0.7), 0.6, 4],
          ],
      k = w.map(([S, z, I]) => ({
        x: +z.x.toFixed(3),
        y: z.y,
        z: +z.z.toFixed(3),
        kind: S,
        size: I,
        active: !1,
        gate: d,
      }));
    return {
      point: h ? { x: 0, y: 4.75, z: 0 } : { x: s.nx * ($e + 0.5), y: 1.2, z: s.nz * ($e + 0.5) },
      emitters: k,
      S: g,
      heart: h,
      setHealth(S) {
        const z = +S,
          I = z > 0 ? (z < 0.25 ? 3 : z < 0.5 ? 2 : z < 0.75 ? 1 : 0) : 4;
        I !== g.stage &&
          (h && I === 4 && g.stage >= 0 && g.stage < 4 && (co = 0),
          h && I < 4 && (co = -1),
          (g.stage = I),
          A0[d] !== I && ((A0[d] = I), En()),
          w.forEach((E, C) => {
            k[C].active = I >= E[3];
          }),
          I >= 4 && (g.shake = 0));
      },
      hit(S) {
        if (g.stage >= 4) return;
        const z = d0(+S || 0, 0, 1);
        ((g.shake = Math.min(1.2, Math.max(g.shake, z))), (g.flash = Math.max(g.flash, z)));
      },
      update(S, z) {
        (g.shake > 0.002 ? (g.shake *= Math.exp(-S * 5.5)) : (g.shake = 0),
          (g.flash = Math.max(0, g.flash - S * 3)));
        const I = Math.sin(z * 37 + d) * g.shake * 0.02;
        h
          ? Le.uShake.value[d].set(I * 0.7, 0, Math.sin(z * 29) * g.shake * 0.014)
          : Le.uShake.value[d].set(s.nx * I - s.nz * I * 0.4, 0, s.nz * I + s.nx * I * 0.4);
        const E = g.stage,
          C = 0.5 + 0.5 * Math.sin(z * 13 + d * 2) * Math.sin(z * 7.3 + d);
        let T;
        (h
          ? (T =
              E >= 4
                ? 0.12
                : [1.7, 1.5, 1.25, 0.9][E] * (E >= 2 ? 0.75 + 0.35 * C : 0.92 + 0.08 * Math.sin(z * 2.2)) +
                  g.flash * 1.2)
          : (T =
              E >= 4 ? 0.1 : (E === 3 ? 0.5 + 0.8 * C : 1.75 + 0.12 * Math.sin(z * 3 + d)) + g.flash * 0.8),
          (Le.uLamp.value[d] = T));
      },
    };
  });
  for (const s of je) s.setHealth(1);
  const Vo = [
    [0.35, 0.5, 0],
    [-0.42, 0, 0.33],
    [0, -0.6, 0.45],
  ];
  function rs(s, d) {
    const h = je[ee],
      g = h.S.stage,
      u = h.S.shake,
      w = g >= 3 ? 0.5 : 1 + ae.activity() * 1.5;
    (co >= 0 && (co += s),
      V.forEach(([k], W) => {
        if (g >= 4) {
          const S = ss[W],
            z = co >= 0 ? Math.min(1, co / 0.6) : 1,
            I = z * z;
          (L0.set(Ie(Vo[W][0] * d, S[3], z), S[4], 0), T0.set(S[0] * z, Ie(4.75, S[1], I), S[2] * z));
        } else {
          const S = d * w;
          (L0.set(
            Rt * 0.6 + S * Vo[W][0] + W,
            S * Vo[W][1] + W * 1.7,
            S * Vo[W][2] + Math.sin(d * 37) * u * 0.06,
          ),
            T0.set(0, 4.75 + 0.06 * Math.sin(d * 1.3) * (g < 3 ? 1 : 0.3), 0));
        }
        j.setMatrixAt(W, os.compose(T0, ns.setFromEuler(L0), as.set(k, k, k)));
      }),
      (j.instanceMatrix.needsUpdate = !0));
  }
  const $n = [Dt.outer, Dt.mid, Dt.core].map((s, d) => {
      const h = new Oe(bt, s, Math.max(1, kt[d].length));
      return (
        (h.count = 0),
        (h.castShadow = !1),
        (h.frustumCulled = !1),
        h.setColorAt(0, new ut(1, 1, 1)),
        (h.name = 'flames-' + d),
        (h.renderOrder = 2),
        n.add(h),
        h
      );
    }),
    ls = new _t(),
    Wn = new Mt(),
    Hn = new Mt(),
    Bn = new Ve(),
    Xe = new ut(),
    is = { high: 80, mid: 70, low: 58 };
  function Fo(s, d) {
    (s.clearUpdateRanges(), s.addUpdateRange(0, d * s.itemSize), (s.needsUpdate = !0));
  }
  const R0 = new Zn();
  function Un(s, d, h) {
    const g = is[x] ** 2,
      u = d ? d.x : 0,
      w = d ? d.z : 0;
    for (let k = 0; k < 3; k++) {
      const W = $n[k],
        S = kt[k];
      if (x === 'low' && k === 1) {
        W.count = 0;
        continue;
      }
      let z = 0;
      for (let I = 0; I < S.length; I++) {
        const E = S[I],
          C = E.x - u,
          T = E.z - w;
        if (C * C + T * T > g) continue;
        const Y = E.flare ? E.flare() : 0,
          B = 1 + 0.7 * Y;
        if (h && (R0.center.set(E.x, E.y, E.z), (R0.radius = 2.2 * E.sx * B), !h.intersectsSphere(R0)))
          continue;
        const X =
          Math.sin(s * 11 + E.ph) * 0.5 +
          Math.sin(s * 17.3 + E.ph * 2) * 0.3 +
          Math.sin(s * 5.1 + E.ph) * 0.2;
        (Wn.set(E.x, E.y, E.z),
          Bn.setFromAxisAngle(en, s * E.spin + E.ph),
          Hn.set(E.sx * B * (1 - X * 0.06), E.sx * B * (1 + X * 0.16 + 0.2 * Y), E.sx * B * (1 - X * 0.06)),
          W.setMatrixAt(z, ls.compose(Wn, Bn, Hn)),
          k === 2 ? Xe.setRGB(1 + 0.667 * Y, 1 - 0.41 * Y, 1 - 0.56 * Y) : Xe.setRGB(1, 1, 1),
          E.tint && Xe.setRGB(Xe.r * E.tint[0], Xe.g * E.tint[1], Xe.b * E.tint[2]),
          W.setColorAt(z, Xe),
          z++);
      }
      ((W.count = z), z && (Fo(W.instanceMatrix, z), Fo(W.instanceColor, z)));
    }
  }
  const fo = new qt(ke(be), fe);
  (fo.geometry.deleteAttribute('normal'),
    (fo.name = 'fire-glow'),
    (fo.renderOrder = 2),
    (fo.matrixAutoUpdate = !1),
    n.add(fo));
  const uo = new qt(ke(ht), it);
  (uo.geometry.deleteAttribute('normal'),
    uo.geometry.deleteAttribute('uv'),
    (uo.name = 'lamps'),
    (uo.matrixAutoUpdate = !1),
    ze(uo.geometry),
    ze(fo.geometry),
    n.add(uo),
    yield);
  function* _0(s) {
    const d = new l0();
    ((d.name = s ? 'scenery-low' : 'scenery'),
      s ? f.buildLow(d, new Map([[N.plain, 16777215]]), N.vc) : yield* f.build(d, N.vc));
    for (const h of d.children) yield* Hs(h.geometry);
    return d;
  }
  const ho = { parent: n, make: { high: () => _0(!1), mid: 'high', low: () => _0(!0) }, built: {} },
    D0 = A(ho, x);
  ((ho.built[D0] = yield* _0(D0 === 'low')), n.add(ho.built[D0]), M.push(ho));
  const F0 = new WeakMap(),
    Io = new ks(),
    cs = new _t();
  function fs(s, d, h = !!d) {
    if (!n.visible) return;
    if (!c) for (const u of $n) u.boundingSphere || u.computeBoundingSphere();
    ((c = !0), Io.setFromProjectionMatrix(cs.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse)));
    const g = ho.built[A(ho, x)];
    (F0.has(g) || F0.set(g, Ws(g, !1, r.chibiPhone)),
      F0.get(g)(Io, h, r.chibiPhone ? d : null),
      Gn(Io),
      Un(I0, O0, Io),
      ae.cullWheels(Io));
  }
  yield;
  const ds = za(Ct, b, P);
  let I0 = 0,
    O0 = null;
  function G0(s, d, h) {
    ((I0 = d),
      (O0 = h),
      io && ((Ko && x === 'low' && io.light()) !== Do ? k0() : Do && Re.uK.value.copy(io.k)),
      es(h ? h.x : 0, h ? h.z : 0),
      ae.update(s, d));
    for (const g of je) g.update(s, d);
    rs(s, d);
    for (let g = 0; g < Ne.length; g++) Ne[g].update(s, d);
    (se == null || se.update(d), c || Un(d, h, null), (Jt.visible = Ne.some((g) => g.a > 0.01)));
  }
  Pn = !0;
  function us(s, d, h) {
    const g = s.built[d];
    g &&
      g.traverse((u) => {
        u.geometry && h.set(u.geometry, !0);
      });
  }
  function hs() {
    const s = new Map(),
      d = new Map();
    for (const h of M) {
      const g = A(h, x);
      for (const u in h.built) us(h, u, u === g ? s : d);
    }
    for (const h of d.keys()) s.has(h) || h.dispose();
    for (const h in ve) ve[h] !== Re.uOver.value && ve[h].dispose();
  }
  function Nn(s) {
    x = s;
    for (const d of M) pn(v(d, s));
    for (const d of y) d(s);
    (k0(), se == null || se.setDetail(s));
  }
  function ps(s) {
    s === x || !N0.includes(s) || (Nn(s), hs(), G0(0, I0, O0));
  }
  (Nn(x), G0(0, 0, null));
  const ms = {
    spawn: [Pt.x, Pt.z],
    elder: oo.elder.slice(),
    captain: oo.captain.slice(),
    teaLady: oo.teaLady.slice(),
    guards: [],
    wallGuards: [],
  };
  return {
    bounds: { ...Ct },
    circles: b,
    boxes: P,
    resolve: ds,
    roads: we.map((s, d) => {
      const [h, g] = s.pts[0],
        u = Math.hypot(h, g);
      return [[(h / u) * 240, (g / u) * 240], ...nn[d][ee].map((w) => w.slice())];
    }),
    wallZ: null,
    safeZone: { x: 0, z: 0, r: 22 },
    spots: JSON.parse(JSON.stringify(ms)),
    shopSpots: yn.map((s) => ({ ...s })),
    kingSpots: Ee.map((s) => ({ ...s, element: fa[s.type] })),
    campSpots: x0.map((s) => ({ ...s, mobs: s.mobs.map((d) => d.slice()) })),
    ambientEmitters: Ft.map((s) => ({ ...s })),
    fires: Tt,
    update: G0,
    cullTrees: fs,
    gates: je.map((s) => ({ ...s.point })),
    gateEmitters: je.flatMap((s) => s.emitters),
    setGateHealth(s, d) {
      const h = je[s];
      h && h.setHealth(d);
    },
    gateHit(s, d) {
      const h = je[s];
      h && h.hit(d);
    },
    spawns: Ne.map((s, d) => ({ x: s.x, z: s.z, lane: s.lane, index: d })),
    setSpawnActive(s, d) {
      const h = Ne[s];
      h && (h.on = !!d);
    },
    *prepareDetail(s) {
      if (!(s === x || !N0.includes(s))) for (const d of M) (yield* v(d, s, !0), yield);
    },
    setDetail: ps,
    setDirect(s) {
      ((s = !!s), s !== Ko && ((Ko = s), k0(), se == null || se.setDetail(x)));
    },
    getDetail: () => x,
    objective: F,
    floor: ae.floor,
    floorStats: () => ({
      ...ae.stats(),
      glow: +ae.glowLevel().toFixed(3),
      activity: +ae.activity().toFixed(3),
    }),
  };
}
export {
  xo as GATE_COLORS,
  w0 as HC_SUN_OFFSET,
  ye as LANE_CLEAR,
  Ha as SHOP_FRONT,
  vn as SPAWN_CLEAR,
  sn as WALK_CLEAR,
  rl as buildWorld,
  Zr as buildWorldSteps,
  Wr as huyencoClearanceReport,
  sl as laneClearanceReport,
  al as prepareWorld,
};
