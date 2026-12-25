// Small things: flames, smoke, lanterns, lamp post, signal fire, bonfire, flag, barrel, crate, cart, wheel. FireSet keeps the burning ones.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { BRASS, CLOTH, EMBER, FLAME, GLOW, METAL, STONE, TAU, WOOD, place, shadeColor } from './matter.js';
import { seeded } from './original.js';

export function drawSmoke(t, e, n, i, r = 1) {
  for (let a = 0; a < 12; a++) {
    let o = (((t.time * 0.24 + a / 12 + e * 0.11) % 1) + 1) % 1,
      l = r * (6 + o * 31);
    t.dust.add(
      e + r * o * (44 + 10 * Math.sin(e + o * 9 - t.time * 0.6)),
      n + r * o * 95,
      i + o * 8,
      l,
      l * 0.82,
      12763066,
      0.19 * (1 - o),
      -2.3,
    );
  }
}

export function flameShape(t) {
  for (let e = 0; e < 7; e++) {
    let n = (TAU * e) / 7,
      i = e ? 4.8 * Math.cos(n) : 0,
      r = e ? 4.77 * Math.sin(n) : 0,
      a = e ? 10.4 + 2.6 * (e % 4) : 25;
    t.sculpt(
      [
        [-1, 1.72, 1.69, i, r],
        [2, 2.88, 2.88, i, r],
        [a * 0.29, 2.54, 2.22, i * 0.81, r * 1.04],
        [a * 0.57, 1.93, 1.81, 0.91 * i - 1.17, r * 0.67],
        [a * 0.88, 0.54, 0.61, 0.68 * i + 0.27, r * 0.63],
        [a, 0.078, 0.081, i * 0.86 + 1.18, 0.77 * r],
      ],
      16744763,
      FLAME,
      7,
    );
  }
}

export function drawFlame(t, e, n, i, r = 1, a = 129 * r) {
  let s = t.time + i * 33,
    o = 1 + 0.21 * Math.sin(s * 11) + 0.13 * Math.sin(s * 6.3);
  (t.lamp(e, n + 12 * r, i, a, !1, 1.5),
    t.put(
      'fire',
      place(e, n, i, s * 1.4, 0.09 * Math.sin(s * 5), -0.14 * Math.cos(s * 8), r, o * r, r),
      flameShape,
    ),
    t.sparks.add(e, n + 9 * r, i + 3 * r, 47 * r, 48 * r, 16734995, 0.367, -3.1),
    t.sparks.add(e, n + 6 * r, i + 7 * r, 12 * r, 17 * r * o, 16745764, 0.41, -1.5));
  for (let l = 0; l < 6; l++) {
    let d = (s * 0.76 + l * 0.17 + 1e6) % 1;
    t.sparks.add(
      e + r * d * (9 + 12 * Math.cos(l * 7 + d * 8)),
      n + r * (9 + 42 * d),
      i + r * (6 - l),
      r * 0.96,
      r * 2.3,
      16759374,
      0.95 * (1 - d * d),
      0,
      -0.41,
    );
  }
}

export function lantern(t, e, n, i, r, a = 1) {
  t.at(place(e, n, i, 0, 0, 0, a), () => {
    (t.cone(0, -7, 0, 5, 2.8, 5.6, IRON, METAL, 6),
      t.cone(0, -4.5, 0, 4.1, 9, 4.4, 16756030, GLOW, 6),
      t.cone(0, 4.5, 0, 6.1, 4, 2, 6175271, METAL, 6),
      t.cone(0, 8.5, 0, 1.1, 2, 1, GOLD, BRASS));
    for (let s = 0; s < 6; s++) {
      let o = (TAU * s) / 6;
      t.cone(Math.cos(o) * 4.6, -5, Math.sin(o) * 4.6, 0.48, 10, 0.51, IRON, METAL, 4);
    }
    r.at(t, 0, 0, 3, 'window', a * 1.22);
  });
}

export function lampPost(t, e, n = 55) {
  (t.block(0, n / 2 - 3, 0, 5, n + 8, 5, TIMBER, WOOD, 0.7),
    t.block(6, n - 4, 0, 24, 4, 4, PLANK, WOOD, 0.67),
    t.timber([1, n - 17, 0], [11, n - 4, 0], 2.2, 3, TIMBER),
    t.block(0, n - 8, 0, 5.8, 3, 5.8, IRON, METAL),
    t.block(0, 4, 0, 8.8, 10, 8.8, 8419180, STONE, 1.3),
    t.rod([16, n - 4, 0], [16, n - 12, 0], 0.52, IRON, METAL),
    lantern(t, 16, n - 20, 0, e));
}

export function signalFire(t, e = !0) {
  for (let n = 0; n < 3; n++) {
    let i = (TAU * n) / 3,
      r = Math.cos(i),
      a = Math.sin(i);
    t.rod([r * 12, 0, a * 12], [r * 6, 23, a * 6], 1.9, IRON, METAL);
  }
  (t.loft(
    0,
    0,
    [
      [15, 7, 7],
      [20, 13, 13],
      [23, 13.4, 13.4],
    ],
    IRON,
    METAL,
    10,
  ),
    t.cone(0, 22, 0, 13.65, 1.85, 13.9, 9590575, METAL, 18),
    t.cone(0, 23.5, 0, 12, 1.4, 10, e ? 16737041 : 3482915, e ? EMBER : STONE));
  for (let n = 0; n < 13; n++) {
    let i = (n * TAU) / 13;
    (t.round(Math.cos(i) * 13.74, 22.86, Math.sin(i) * 13.74, 0.47, 0.45, 0.48, 13013337, METAL, 6, 3),
      t.rod(
        [Math.cos(i) * 8.16, 17, Math.sin(i) * 8.16],
        [Math.cos(i) * 13.29, 21.8, Math.sin(i) * 13.29],
        0.39,
        5779740,
        METAL,
      ),
      t.oval(
        Math.cos(i) * 8.32,
        24.49,
        Math.sin(i) * 8.32,
        2.96,
        1.59 + (n % 2),
        2.84,
        e ? 12727823 : 2564386,
        e ? EMBER : STONE,
        6,
      ));
  }
  for (let n = 0; n < 6; n++) {
    let i = (n * TAU) / 6;
    t.rod(
      [Math.cos(i) * 11, 23, Math.sin(i) * 11],
      [Math.cos(i + 0.3) * 5, 28 + (n % 3), Math.sin(i + 0.3) * 5],
      2.6,
      e ? 4334610 : 7819316,
      e ? EMBER : WOOD,
    );
  }
}

export function bonfire(t, e) {
  let n = seeded(513);
  t.cone(0, -2, 0, 20, 4, 17, 2893349);
  for (let i = 0; i < 11; i++) {
    let r = (i * TAU) / 11;
    t.atPoint(16 * Math.cos(r), 0, 16 * Math.sin(r), -r, () =>
      t.block(0, 1, 0, 6, 5 + n() * 3, 9, shadeColor(6905947, 0.72 + n() * 0.57), STONE, 1.8),
    );
  }
  for (let i = 0; i < 8; i++) {
    let r = (i * TAU) / 8;
    t.rod(
      [11 * Math.cos(r), 2, 11 * Math.sin(r)],
      [3 * Math.cos(r + 1), 14, 3 * Math.sin(r + 1)],
      2.5,
      7550492,
    );
  }
  (e.at(t, 0, 5, 0, 'torch', 1.29), e.at(t, 0, 19, 0, 'smoke', 0.49));
}

export function flagPole(t, e = 80, n = 12590369, i = 37) {
  (t.cone(0, -4, 0, 1.72, e + 5, 1.16, TIMBER, WOOD, 7),
    t.cone(0, e - 1, 0, 2.23, 7, 0, GOLD, BRASS),
    t.cone(0, e - 4, 0, 2.16, 2, 2.16, GOLD, BRASS));
  let r = (a, s) => [
    1.49 + a * i,
    e - 5 - (s * 0.665 + 0.062 * Math.sin(5 * a) * a) * i,
    Math.sin(a * 7 + s * 0.66) * i * 0.077 * a,
  ];
  for (let a = 0; a < 18; a++)
    for (let s = 0; s < 5; s++) {
      let o = a / 18,
        l = (a + 1) / 18,
        d = s / 5,
        c = (s + 1) / 5;
      t.fabric(r(o, d), r(o, c), r(l, c), r(l, d), o, l, d, c, n);
    }
}

export function barrel(t, e = 22) {
  let n = e * 0.363;
  for (let i = 0; i < 10; i++) {
    let r = (TAU * i) / 10,
      a = r + TAU * 0.096,
      s = (l, d, c) => [Math.cos(l) * n * c, d * e, Math.sin(l) * n * c],
      o = shadeColor(10313008, 0.81 + ((i * 13) % 5) * 0.069);
    for (let l = 0; l < 2; l++) {
      let d = l * 0.5,
        c = l ? 0.99 : 0.87,
        h = l ? 0.87 : 0.99;
      t.face(s(r, d, c), s(r, d + 0.5, h), s(a, d + 0.5, h), s(a, d, c), o, WOOD);
    }
  }
  for (let i of [0.09, 0.47, 0.83])
    t.cone(
      0,
      e * i,
      0,
      n * (i === 0.47 ? 1.02 : 0.93),
      e * 0.084,
      n * (i === 0.47 ? 1.02 : 0.93),
      5392454,
      METAL,
      10,
    );
  t.cone(0, e * 0.93, 0, n * 0.85, e * 0.06, n * 0.836, 8934193, WOOD, 10);
}

export function crate(t, e = 17) {
  t.block(0, e * 0.5, 0, e, e, e, 9195820, WOOD, 1.17);
  for (let n = 0; n < 4; n++)
    t.at(place(0, 0, 0, (n * TAU) / 4), () => {
      (t.block(-e * 0.44, e * 0.5, e * 0.51, e * 0.13, e, e * 0.108, 11565379, WOOD),
        t.timber(
          [-e * 0.39, e * 0.1, e * 0.52],
          [e * 0.39, e * 0.9, e * 0.52],
          e * 0.12,
          e * 0.079,
          10511672,
        ),
        t.block(0, e * 0.92, e * 0.52, e, e * 0.15, e * 0.114, 13012308, WOOD));
    });
}

export function cart(t) {
  for (let e = -2; e <= 2; e++) t.block(0, 14, e * 6.16, 52, 5, 6, PLANK, WOOD, 0.78);
  for (let e of [-1, 1]) {
    t.rod([e * 15, 11, -22], [e * 15, 11, 22], 2.5, TIMBER, WOOD);
    for (let n = 0; n < 3; n++)
      t.block(0, 18 + n * 4.3, e * 15, 54, 4, 2.1, e < 0 ? PLANK : 11693363, WOOD, 0.53);
    (t.timber([-21, 15, e * 13], [-42, 23, e * 13], 2.45, 2.45, PLANK),
      t.rod([-35, 20, e * 13], [-43, 23.4, e * 13], 1.74, TIMBER));
  }
  (t.atPoint(-14, 16, 0, 0, () => barrel(t)),
    t.atPoint(7, 16, 0, 0.07, () => crate(t, 21)),
    t.oval(8, 39, 0, 17, 5, 9, 14796186, CLOTH));
}

export function cartWheel(t) {
  t.at(place(0, 0, 0, 0, TAU * 0.25), () => {
    for (let e = 0; e < 10; e++) {
      let n = (TAU * e) / 10,
        i = n + TAU / 10,
        r = (a) => [Math.sin(a) * 11, 0, Math.cos(a) * 11];
      (t.rod([0, 0, 0], r(n), 0.85, PLANK), t.rod(r(n), r(i), 2.02, IRON, METAL));
    }
    t.cone(0, -3, 0, 3.4, 6, 3.4, GOLD, BRASS);
  });
}

export const IRON = 4539731;
export const GOLD = 14194742;
export const PLANK = 9917227;
export const TIMBER = 5977122;
export class FireSet {
  vents = [];
  at(e, n, i, r, a, s = 1) {
    this.vents.push({ p: e.point(n, i, r), kind: a, scale: s });
  }
  light(e) {
    for (let {
      p: [n, i, r],
      kind: a,
      scale: s,
    } of this.vents)
      e.visible(n, i, r, 125 * s) &&
        (a === 'torch' || a === 'embers'
          ? drawFlame(e, n, i, r, a === 'torch' ? s : 0.5 * s)
          : a === 'smoke'
            ? drawSmoke(e, n, i, r, s)
            : (e.lamp(n, i, r, 80 * s, !1, 0.71),
              e.sparks.add(n, i, r, 39 * s, 34 * s, 16745759, 0.41, -3.1),
              e.sparks.add(n, i, r, 14 * s, 13 * s, 16755774, 0.23, -2.6)));
  }
}
