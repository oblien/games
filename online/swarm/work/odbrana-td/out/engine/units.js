// Horse, flag and the drawing of one enemy or friend (Wd).
// From the original 3D client of "Odbrana" (MIT, (c) 2026 Stevan Bogosavljevic). Names are minified, docs/PLAN.md section "View" has the dictionary.
import { $e, $t, De, N, Nt, Oe, Se, Yt, Z, co, fe, ie, me, ta, te } from './core.js';
import { Fr, Jr, Qn, Yi, eu, gs } from './camera.js';
import { Gh, Jd, So, Yh, Zh } from './figures.js';
import { au, ca } from './towers.js';
import { oi } from './tables.js';
const Gr = () => {}; // set-up of removed modules
var lr, Od, x4, T4, Yd, NT, jT;
function HT(i, e, t) {
  (i.at(De(0, 44, 0, 0, Math.PI / 2), () =>
    i.sculpt(
      [
        [-28, 1.7, 3, 0, -3],
        [-25, 7.4, 8.1, 0, -2],
        [-20, 10.6, 11.8, 0, -1],
        [-13, 11.3, 12.2],
        [-2, 11.1, 12.1, 0, 1.34],
        [7, 10.6, 12.39, 0, 1.33],
        [14, 10.6, 13.21, 0, -0.47],
        [20, 9.8, 12, 0, -1],
        [24, 7.31, 9.44],
        [26.7, 2, 4],
      ],
      e,
      Oe,
      12,
    ),
  ),
    i.sculpt(
      [
        [43, 8.8, 10, 0, 15],
        [54, 8.1, 11.6, 0, 18],
        [62, 6.22, 9.44, 0, 21.72],
        [68, 4.62, 7.76, 0, 25],
        [72, 4.43, 5.82, 0, 28],
        [73, 1.2, 3.43, 0, 29],
      ],
      e,
      Oe,
      11,
    ));
  for (let n = 0; n < 9; n++) {
    let r = 54 + n * 2.1,
      s = 6.76 + n * 1.98;
    i.rod([0, r + 2.41, s + 1.5], [-4, r - 4.6, s - 1.64], 3.6, x4, Nt, 0.74, 7);
  }
  i.round(0, 52, -2, 12.42, 4.01, 14.38, t, $e);
  for (let n of Yd)
    (i.at(De(10 * n, 46, -2, 0, 0, n * 0.2), () => {
      (i.block(0, 0, 0, 1.93, 16.6, 27, t, $e, 0.75),
        i.block(n * 0.89, -6, 0, 0.58, 1.4, 26, Od, Se),
        i.block(n * 1.32, 0, 4, 0.95, 19, 2.52, lr, Oe),
        i.rod([0.67 * n, 7, 0], [n * 3.37, -12, 8], 0.72, lr, Oe),
        i.block(n * 3.37, -12.3, 8, 6.72, 1.1, 3, Od, me, 0.32));
    }),
      i.round(10.5 * n, 51.7, -12.21, 3.2, 5.29, 5.81, 5122074, Oe),
      i.block(13.42 * n, 52, -11.5, 1, 7.1, 1.72, Od, Se),
      i.rod([n * 10.63, 49, 8], [n * 5, 43.3, 25], 1.44, lr, Oe),
      i.rod([n * 5, 43.3, 25], [0, 42, 26], 1.44, lr, Oe));
  (i.round(0, 42, 26, 2.4, 2.4, 0.9, Od, Se, 9, 5), i.round(0, 54.6, -1.36, 10.41, 2.71, 12, lr, Oe));
  for (let n of Yd) i.round(0, 56, n * 10, 7.8, 4.72, 2.5, lr, Oe);
}
function kT(i, e) {
  (i.sculpt(
    [
      [-13, 3.21, 4.02, 0, 10.1],
      [-10.93, 3.97, 4.34, 0, 10.44],
      [-6, 3.7, 4.62, 0, 7.43],
      [-3, 5.36, 6.51, 0, 3.11],
      [2, 5.66, 7.01, 0, 1.66],
      [5.62, 4.01, 5.88, 0, 0.28],
      [7.01, 2.27, 3.78, 0, -0.42],
    ],
    e,
    Oe,
    11,
  ),
    i.round(0, -11, 10, 4.01, 3.31, 4.76, 3744798, Oe),
    i.rod([0, 4, 5.6], [0, -9, 14], 1.58, T4, Nt, 0.66));
  for (let t of Yd)
    (i.rod([t * 2.92, 4.78, -1.84], [t * 4.42, 11.48, -0.14], 1.93, e, Oe, 0.411),
      i.round(4.31 * t, 1.6, 6.01, 1.26, 1.28, 1.39, 1315346, me, 7, 4),
      i.round(3.11 * t, -10, 12.46, 0.88, 0.79, 1.55, 1315346, Oe, 7, 4),
      i.rod([5.1 * t, 3, -0.6], [t * 4, -9.63, 11], 0.81, lr, Oe),
      i.rod([4.12 * t, -9.6, 11], [0, -9, 14.59], 0.86, lr, Oe),
      i.round(4.41 * t, -9.66, 10, 1.42, 1.44, 1.23, Od, Se, 7, 4),
      i.rod([4.76 * t, -9.53, 10], [8.13 * t, -14, -4.62], 0.43, lr, Oe),
      i.rod([8.13 * t, -14, -4.62], [5.2 * t, -6, -17.21], 0.43, lr, Oe));
}
function FT(i, e) {
  i.sculpt(
    [
      [-0.621, 1.95, 2.32],
      [-0.5, 2.47, 2.55],
      [-0.22, 3.35, 4.16],
      [0.11, 4.1, 5.71],
      [0.38, 4.6, 6.81],
      [0.62, 3.67, 5.17],
      [0.83, 0.94, 1.38],
    ],
    e,
    Oe,
    8,
  );
}
function JT(i, e) {
  i.sculpt(
    [
      [-0.56, 1.77, 1.79],
      [-0.432, 1.93, 2],
      [-0.22, 1.41, 1.51],
      [0.32, 1.54, 1.72],
      [0.5, 2.43, 2.43],
      [0.61, 2.17, 2.14],
    ],
    te(e, 0.68),
    Oe,
    8,
  );
}
function VT(i) {
  (i.sculpt(
    [
      [0.2, 2.68, 3.25, 0, 1],
      [2.44, 2.22, 2.76],
      [3.82, 2, 1.81, 0, -0.74],
    ],
    2170395,
    Z,
    8,
  ),
    i.rod([0, 3, -0.4], [0, 7, -1], 1.81, T4, Nt, 1.57));
}
function QT(i) {
  i.sculpt(
    [
      [-31, 1.2, 0.9, 0, -12],
      [-24, 3.34, 3.48, 0, -8.72],
      [-13, 3.12, 3.11, 0, -5.1],
      [-4, 2.6, 3.52, 0, -4.24],
      [0.94, 2.32, 4.21, 0, -1],
    ],
    x4,
    Nt,
    8,
  );
}
function A4(i, e, t, n) {
  let r = e.size ?? 1,
    s = e.pace ?? 0,
    a = e.low ? 0 : i.time,
    o = e.travel ?? 0,
    d = n ? 12692621 : [8668457, 6701358, 5452838][t % 3],
    l = o / (r * 106) + t * 0.317,
    c = s * Math.cos((l - 0.409) * fe * 2),
    h = s * Math.sin(l * fe * 2 - 0.72),
    u = e.step?.bank ?? 0,
    f = 1.71 * c + (1 - s) * 0.39 * Math.sin(a * 2.2 + t),
    m = De(e.x, e.y, e.z, e.yaw, 0, 0, r);
  (i.contact(e.x, e.y, e.z, 22 * r, 1, 0.75),
    i.put('horse' + d, Yt(m, 0, f, 0, 0, h * 0.021, -0.072 * u), (b) =>
      HT(b, d, n ? 9578531 : 1587529),
    ),
    i.put(
      'mane' + d,
      Yt(
        m,
        1.3 * u,
        68 + f - h * 0.47,
        29 + h * 1.12,
        u * 0.28 + 0.061 * Math.sin(a * 1.83 + t),
        0.084 * h + 0.043 * Math.sin(a * 2.6),
      ),
      (b) => kT(b, d),
    ),
    i.put(
      'tail',
      Yt(
        m,
        0,
        51 + f,
        -24,
        -u * 0.24,
        s * 0.63 + c * 0.079,
        0.176 * Math.sin(a * 3.88 + t) + u * 0.34,
      ),
      QT,
    ));
  for (let b of Yd)
    for (let g of Yd) {
      let p = Zh(l + (b === g ? 0.5 : 0) + (g < 0 ? 0.035 : 0), 106, 1),
        L = s * p.along,
        M = s * p.lift * (g > 0 ? 0.93 : 0.72),
        v = g * 17 + L + b * 1.53,
        A = b * 6.46,
        P = e.x + r * (Math.cos(e.yaw) * A + Math.sin(e.yaw) * v),
        E = e.z + r * (Math.cos(e.yaw) * v - Math.sin(e.yaw) * A),
        _ = N((i.groundY(P, E) - e.y) / r, -3, 3),
        S = [A, _ + 6 + M, v - 1],
        x = [A, 44 + f - h * 0.36 * g, g * 16],
        I = S[2] - x[2],
        C = S[1] - x[1],
        F = Math.hypot(I, C),
        J = Math.sqrt(Math.max(0.03, 21.1 ** 2 - (F * F) / 4)) * g,
        j = [A, x[1] + C * 0.5 + (J * I) / F, x[2] + I * 0.5 - (J * C) / F];
      (i.put('thigh' + d, ta(j, x).premultiply(m), (V) => FT(V, d)),
        i.put('shank' + d, ta(S, j).premultiply(m), (V) => JT(V, d)),
        i.put('hoof', Yt(m, A, _ + M, v, 0, p.flex * s * 0.47), VT));
    }
  ((e.y += (20.3 + f * 0.92 - h * 0.81) * r), (e.lean = 0.034 - h * 0.073), (e.pose = 'saddle'));
}
var P4 = ie(() => {
    'use strict';
    Jd();
    $t();
    ((lr = 4400153), (Od = 13143869), (x4 = 2300697), (T4 = 15324588), (Yd = [-1, 1]));
  });
function XT(i) {
  let e = (t, n) => [t * 39, 90 - n * 24 + Math.cos(t * 4.4) * t * 4, Math.sin(t * 7) * 3];
  (i.rod([0, 3, 0], [0, 98, 0], 1.3, 4795933, Z, 0.95),
    i.rod([0, 93, 0], [0, 101, 0], 2.72, 14129986, Se, 0.24));
  for (let t = 0; t < 10; t++) {
    let n = t / 10,
      r = n + 0.1;
    for (let [s, a] of [
      [0, 0.052],
      [0.052, 0.948],
      [0.948, 1],
    ])
      i.face(e(n, s), e(n, a), e(r, a), e(r, s), a === 0.948 ? 8922400 : 14396498, co);
  }
  for (let t of [-1, 1]) {
    let n = (s, a) => {
      let o = e(
        (15 + Math.cos(s) * (a ? 7.38 : 8.37) + (a ? 4 : 0)) / 39,
        0.5 + (Math.sin(s) * (a ? 7.38 : 8.37)) / 24,
      );
      return ((o[2] += t * 0.66), o);
    };
    for (let s = 0; s < 20; s++) {
      let a = 0.91 + (fe - 1.82) * (s / 20),
        o = 0.91 + (fe - 2 * 0.91) * ((s + 1) / 20);
      i.face(n(a, !1), n(o, !1), n(o, !0), n(a, !0), 16777179, co);
    }
  }
}
function Wd(i, e, t, n, r, s = 0, a = n, o = t.time) {
  let d = 'kind' in n,
    l = n === t.hero,
    c = d && n.kind === 'chief';
  if (n.hp <= 0 && !s) return;
  let h = i.v,
    [u, f, m] = i.at(a);
  if (!h.visible(u, f, m, 125)) return;
  let b = c ? (t.field.boss ?? 'ram') : null,
    g = d && (n.kind === 'horse' || b === 'rider' || b === 'marshal') && !s,
    p = d && (n.kind === 'standard' || b === 'banner' || b === 'marshal'),
    L = d ? jT[n.kind] : l ? NT[t.config.hero] : n.role === 'reserve' ? 'builder' : 'rider',
    M = l
      ? 0.757
      : c
        ? 0.789
        : g
          ? 0.554
          : d
            ? n.kind === 'guard'
              ? 0.619
              : n.kind === 'scout'
                ? 0.457
                : 0.543
            : 0.545,
    v = (g ? 99 : 76) * M,
    A = i.direction(n.faceX, n.faceY),
    P = n.swing > 0 ? N((n.swing + t.time - o) / 0.405) : 0,
    E = s ? 0 : N(n.run),
    _ = {
      x: u,
      y: f - (s > 0.69 ? 28 * ((s - 0.69) / 0.31) ** 2 : 0) * M,
      z: m,
      yaw: A,
      coat: L,
      size: M,
      player: l || c,
      key: n,
      clock: o,
      travel: n.stride,
      contact: 0.15 / 0.405,
      beat: c ? 3 : (n.id + Math.round((t.time + n.swing) * 60)) % 2 ? 1 : 2,
      fall: s,
      pace: E,
      attack: P,
      stagger: N(n.hurt / 0.197),
      low: r,
      offset: n.id * 0.844,
      shield: d && (n.kind === 'guard' || b === 'ram'),
      drum: b === 'drummer',
      pose: s ? 'fallen' : void 0,
    },
    S = Gh(n, _, o);
  if (
    ((_.step = S),
    (_.yaw = S.yaw),
    g && ((_.travel = S.travel * M), (_.pace = S.activity), A4(h, _, n.id, c)),
    !s)
  ) {
    let x = Math.sin(h.time * 3.2);
    if (l) {
      if ((h.guard(u, f, m), h.lamp(u, f + 39, m + 9, 75), t.config.hero === 3)) {
        let J = h.time * 1.99;
        ca(h, u + Math.cos(J) * 29, f + 54 + x * 4, m + Math.sin(J) * 29, -J, 0.58, !1);
      }
      (t.rush > 0 && h.sparks.add(u, f + 21, m, 45, 43, 16759101, 0.53 + 0.19 * x),
        h.shadow.add(u, f + 2.5, m, 20.89, 20 * i.stretch + 0.89, 2694169, 0.88, 0.77, 0, !0),
        h.sparks.add(u, f + 2.75, m, 20, 20 * i.stretch, 16759354, 0.96, 0.87, 0, !0));
    } else if (c) {
      h.guard(u, f, m, 1);
      let J = t.bossVeil;
      (J &&
        (h.dust.add(u, f + 30, m + 13, 47, 54, 12378867, 0.76),
        h.dust.add(u, f + 39, m + 19, 31, 45, 4216429, 0.77)),
        i.circle(e, a, 24, J ? Fr : gs, 2.4),
        h.sparks.add(u, f + 29, m, 40, 49, J ? 6146799 : 16736539, 0.23));
    }
    if ((n.hurt > 0 && h.sparks.add(u, f + v * 0.51, m + 6, 19, 21, 16756820, N(n.hurt * 4.41)), d)) {
      if (
        (n.inspired && h.sparks.add(u, f + 9, m, 20, 14, 16755257, 0.47),
        (n.slow > 0 || n.stun > 0) && i.circle(e, a, M * 21, Fr, 1.49, '#91dfea30'),
        n.stun > 0)
      )
        for (let J = 0; J < 3; J++) {
          let j = h.time * 4 + (J * fe) / 3;
          h.sparks.add(u + Math.cos(j) * 9, f + v + 3, m + Math.sin(j) * 9, 4, 4, 5891327, 1.4);
        }
      p &&
        h.put('ensign', De(u - 4, _.y, m, -0.12, 0, 0.071 + 0.04 * Math.cos(n.stride * 0.19), M), XT);
    }
    let I = i.screen(a, v + 7),
      C = e.c,
      F = n.hp < n.max - 0.02;
    if (
      (F &&
        e.meter(
          I.x,
          I.y - 3,
          N((l || c ? 49 : 26) * i.u, 13, 83),
          n.hp / n.max,
          d ? '#e96140' : '#7af6b7',
          i.u < 1 ? 2.28 : 3.2,
        ),
      l || c)
    ) {
      (C.save(), C.translate(I.x, I.y - (F ? 14 : 8)));
      let J = N(i.u, 0.62, 1.43);
      (C.scale(J, J),
        Yi(C, 'M-8 -5L0 -2L8 -5L0 4Z', c ? gs : oi[t.config.hero].color, Jr, 4),
        Yi(C, 'M-8 -5L0 -2L8 -5L0 4Z', c ? gs : oi[t.config.hero].color, c ? '#ffb989' : Qn, 1.37),
        C.restore());
    }
  }
  So(h, _);
}
var Lp = ie(() => {
    'use strict';
    Gr();
    Jd();
    Yh();
    $t();
    eu();
    au();
    P4();
    ((NT = ['vuk', 'jela', 'novak', 'soko']),
      (jT = {
        horse: 'guard',
        standard: 'guard',
        chief: 'chief',
        guard: 'guard',
        scout: 'runner',
        line: 'line',
      }));
  });
export { A4, FT, HT, JT, Lp, NT, Od, P4, QT, T4, VT, Wd, XT, Yd, jT, kT, lr, x4 };
