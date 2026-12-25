// Workshop buildings of Crni kuk.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { BRASS, CLOTH, EMBER, GLOW, LEATHER, METAL, STONE, TAU, WOOD, place, shadeColor } from '../kit/matter.js';
import { seeded } from '../kit/original.js';
import { GOLD, IRON, PLANK, TIMBER, barrel, cart, cartWheel, crate, flagPole, lampPost, lantern } from '../kit/props.js';
import { BRIDGE_YAW, SMITHY, bridgeParts, fromBridge, pave, pebbles } from './bridge.js';
import { gateway, grassTuft, ruinWall, stoneWall } from './scenery.js';

export function ropeRing(t, e, n, i, r, a, s, o = 20) {
  for (let l = 0; l < o; l++) {
    let d = (TAU * l) / o,
      c = (TAU * (l + 1)) / o;
    t.rod(
      [e + Math.cos(d) * r, n + Math.sin(d) * r, i],
      [e + Math.cos(c) * r, n + Math.sin(c) * r, i],
      a,
      s,
      METAL,
      a,
      6,
    );
  }
}

export function chain(t, e, n, i, r, a = 1) {
  for (let s = 0; s < r; s++)
    t.at(place(e, n - s * 3.54 * a, i, s % 2 ? 0.97 : -0.25, 0, 0, a, 1.54 * a, a), () =>
      ropeRing(t, 0, 0, 0, 1.34, 0.34, 4997689, 7),
    );
}

export function winchFrame(t, e) {
  for (let n of [-1, 1]) {
    (t.block(0, 4, n * 11, 42, 8, 6, WORK_TIMBER, WOOD, 0.71),
      t.timber([-16, 6, n * 11], [0, 35, 0], 4, 4, TIMBER),
      t.timber([17, 6, n * 11], [0, 35, 0], 5, 4, WORK_PLANK));
    for (let i = -1; i <= 1; i++) t.rod([i * 16, 8, n * 11], [i * 16, 9, n * 11], 1.18, IRON, METAL);
  }
  t.block(0, 43, 0, 10, 92, 10, TIMBER, WOOD, 1.24);
  for (let n of [12, 15, 67, 83]) t.block(0, n, 0, 10.7, 2.16, 10.7, WORK_IRON, METAL, 0.37);
  (t.timber([-26, 66, 0], [59, 94, 0], 7.3, 8, WORK_TIMBER), t.timber([1, 43, 0], [38, 89, 0], 5, 6, WORK_PLANK));
  for (let n = 0; n < 4; n++)
    t.timber(
      [48 + n * 1.45, 86.4 + n * 0.49, 0],
      [45.4 + n * 1.45, 96.2 + n * 0.49, 0],
      1.13,
      9.11,
      IRON,
      METAL,
    );
  for (let n of [0, 1, 2, 3, 4, 5])
    t.round(n * 1.06 + 3, 74 + n * 0.47, 4.18, 0.82, 0.82, 0.82, IRON, METAL, 6, 3);
  (t.rod([-21, 71, 0], [47, 95, 0], 0.57, 3613976, CLOTH),
    t.rod([51, 93, 0], [51, 71, 0], 0.68, 4995364, CLOTH),
    t.rod([-21, 69, 0], [-5, 37, 0], 0.86, 4338208, CLOTH));
  for (let n of [-1, 1]) t.rod([-12, 35, 0], [-12, 35, 9 * n], 5.67, WORK_TIMBER, WOOD);
  for (let n = 0; n < 11; n++)
    t.rod([-12, 35, -6 + n], [-12, 35, -5 + n], 6.14 + e() * 0.31, 10188883, CLOTH);
  (t.atPoint(-12, 35, 10, 0, () => cartWheel(t)),
    t.rod([51, 72, -2.7], [51, 72, 2.7], 4.77, IRON, METAL),
    t.rod([51, 72, -3], [51, 72, 3], 1.57, GOLD, BRASS),
    chain(t, 51, 68, 0, 5, 0.95),
    ropeRing(t, 51, 49, 0, 3.4, 0.76, WORK_IRON, 12));
  for (let n of [-1, 1])
    for (let i of [-1, 1]) t.rod([51, 48, 0], [51 + n * 10, 34, i * 10], 0.71, 7689528, CLOTH);
  t.atPoint(51, 13, 0, 0, () => crate(t, 21));
  for (let n = 0; n < 3; n++) t.block(51, 13 + n * 9, 0, 22, 1.21, 22, IRON, METAL);
}

export function anvil(t) {
  (t.sculpt(
    [
      [-3, 12, 10],
      [3, 11, 11],
      [13, 9.6, 10.1],
      [19, 10.1, 10.3],
    ],
    4730142,
    WOOD,
    13,
    (n, i) => {
      ((n[0] *= 1 + 0.053 * Math.sin(5 * i)), (n[2] *= 1 + 0.06 * Math.cos(7 * i)));
    },
  ),
    t.cone(0, 18.66, 0, 9.66, 0.69, 9.66, 9924683, WOOD, 12));
  for (let n of [3.6, 14.6]) t.cone(0, n, 0, 10.91, 2.32, 10.86, IRON, METAL, 13);
  (t.block(0, 20, 0, 18, 2, 10, WORK_IRON, METAL, 0.64),
    t.sculpt(
      [
        [20, 8, 4.81],
        [22, 6.09, 3.52],
        [24, 5.44, 3.27],
        [26, 7.47, 4],
      ],
      IRON,
      METAL,
      10,
    ),
    t.block(0, 27, 0, 21, 3.78, 8.34, 7829107, METAL, 0.72),
    t.rod([10, 27, 0], [20.78, 28.27, 0], 3.17, 8025459, METAL, 0.32, 9),
    t.block(-6, 28.98, 0, 1.65, 0.04, 1.65, WORK_DARK, METAL),
    t.rod([-8, 29.39, 11], [4, 30.12, 2.08], 0.84, WORK_PLANK, WOOD),
    t.timber([1, 30.75, 0.03], [6.17, 30.75, 6.86], 3.08, 2.94, 5327172, METAL),
    t.rod([8, 19, 4], [16, 0, 14], 1.34, WORK_TIMBER, WOOD),
    t.timber([11, 2, 18.67], [19, 2, 9.27], 4.03, 4.01, IRON, METAL));
}

export function logPile(t, e, n = 33) {
  for (let i = 0; i < 4; i++)
    for (let r = 0; r < 5 - i; r++) {
      let a = (r - 2 + i * 0.5) * 6.31,
        s = 2.9 + 5.47 * i,
        o = e() * 3.15;
      (t.rod([a, s, o - n * 0.5], [a, s, o + n * 0.5], 3.22, shadeColor(WORK_TIMBER, 0.52 + 0.54 * e()), WOOD, 3.18, 8),
        t.rod(
          [a, s, o + n * 0.5],
          [a, s, o + n * 0.5 + 0.14],
          2.83,
          shadeColor(12421464, 0.74 + e() * 0.37),
          WOOD,
          2.81,
          8,
        ),
        t.rod([a, s, o + n * 0.5 + 0.13], [a, s, o + n * 0.5 + 0.19], 1.56, WORK_PLANK, WOOD, 1.61, 7));
    }
}

export function sackPile(t, e) {
  for (let n = 0; n < 4; n++) {
    let i = (n * TAU) / 3,
      r = n === 3 ? 0 : 7.87;
    t.at(place(Math.sin(i) * r, n === 3 ? 13.52 : -0.5, Math.cos(i) * r, i, 0.14 * e(), -0.12), () => {
      (t.sculpt(
        [
          [0, 4.9, 4.51],
          [2.87, 8.92, 6.78],
          [7.87, 9.29, 6.54],
          [12.46, 7.26, 5.87],
          [15, 1.67, 1.49],
          [18.27, 2.94, 2.12],
        ],
        shadeColor(12097132, 0.76 + e() * 0.34),
        CLOTH,
        11,
        (a, s, o) => (a[2] += 0.42 * Math.sin(s * 4 + o)),
      ),
        t.cone(0, 14.75, 0, 2.22, 1.13, 2.03, TIMBER, LEATHER, 8));
    });
  }
}

export function loadedCart(t, e) {
  cart(t);
  for (let n = -1; n <= 1; n += 2)
    for (let i = -1; i <= 1; i += 2) t.atPoint(n * 15, 11, 19 * i, 0, () => cartWheel(t));
  for (let n = 0; n < 9; n++) {
    let i = 22 * e() - 11,
      r = e() * 19 - 9;
    t.rod([i, 29, r], [i + 4, 42 + e() * 7, r], 2.72, shadeColor(WORK_IRON, 0.8 + e() * 0.46), METAL);
  }
}

export function grindWheel(t, e, n, i, r) {
  t.cone(0, e, 0, n, i, n + 0.06, shadeColor(WORK_BRASS, 0.67), METAL, 28);
  for (let a = 0; a < r; a++) {
    let s = (a * TAU) / r;
    t.round(Math.cos(s) * n, e + i * 0.5, Math.sin(s) * n, 0.81, 0.82, 0.84, 9467229, METAL, 6, 3);
  }
}

export function forge(t, e, n) {
  (t.atPoint(0, -8, 0, 0, () => stoneWall(t, n, 61, 24, 3, 47, 8615015)),
    t.block(0, 16, 5, 64, 6.47, 59, 6444361, STONE, 0.99),
    t.block(0, 36, -5, 54, 39.8, 32, 4338219, STONE, 1.77));
  for (let i of [-1, 1]) {
    t.atPoint(i * 21, 19, 17, Math.PI * 0.5, () => stoneWall(t, n, 30, 31, 5, 11, 9589561, 0.47));
    for (let r = 0; r < 2; r++) t.block(i * 28, 29 + r * 18, 16, 1.47, 4, 27, IRON, METAL, 0.62);
  }
  (t.atPoint(0, 17, 20, 0, () => gateway(t, n, 31, 14, 16), 0.921),
    t.block(0, 29, 13.39, 29, 21, 2.1, 16745755, GLOW, 1.31),
    t.block(0, 42, 13.52, 22, 5, 2.2, 12730637, GLOW, 0.87));
  for (let i = 0; i < 64; i++) {
    let r = n() * 30 - 15,
      a = n() * 21 + 11;
    t.at(place(r, 19 + n() * 3.11, a, n() * 1.44, n() * 0.54, n() * 0.62), () => {
      t.block(
        0,
        0,
        0,
        2.8 + n() * 4,
        2.33 + n() * 3,
        4.1,
        a < 27 ? 12661777 : 2826263,
        a < 27 || n() > 0.74 ? EMBER : STONE,
        0.65,
      );
    });
  }
  for (let i of [-9, 1, 8]) e.at(t, i, 22, 26, 'torch', i === 1 ? 1.18 : 0.81);
  (t.sculpt(
    [
      [46, 32, 28],
      [53, 32, 28],
      [60, 31, 27],
      [80, 14.5, 14.5],
      [87, 14.4, 14.4],
      [127, 13.22, 13.22],
      [131, 13, 13],
    ],
    7492418,
    METAL,
    28,
  ),
    grindWheel(t, 48.3, 32, 4.7, 22),
    grindWheel(t, 57, 31.45, 2.15, 26));
  for (let i of [81, 103, 124]) grindWheel(t, i, i < 105 ? 14.93 : 14.51, 3.31, 14);
  (t.cone(0, 128, 0, 16.6, 4.94, 16.91, 5849656, METAL, 26),
    t.cone(0, 132.9, 0, 13.61, 0.23, 13.6, 2563610, STONE, 23),
    t.block(0, 73, 21, 14.87, 8.37, 1.48, WORK_BRASS, METAL, 0.69));
  for (let i of [-1, 1]) t.rod([i * 6, 73, 21], [i * 6, 73, 22.33], 0.89, GOLD, METAL);
  e.at(t, 0, 131.3, 0, 'smoke', 1.69);
  for (let i of [-1, 1]) {
    (t.rod([i * 11, 91, 0], [i * 32, 91, 0], 3.73, WORK_BRASS, METAL, 3.32, 12),
      t.rod([i * 32, 91, 0], [i * 39, 83, 0], 3.58, WORK_BRASS, METAL, 3.36, 12),
      t.rod([i * 39, 83, 0], [i * 39, 16, 0], 3.37, WORK_BRASS, METAL, 3.81, 12));
    for (let r of [22, 68, 76]) t.cone(i * 39, r, 0, 4.54, 2.39, 4.5, IRON, METAL, 12);
  }
  for (let i of [-1, 1]) t.atPoint(i * 18, 0, 35, 0, () => barrel(t, 15));
  (t.rod([-4, 22, 21], [22, 22, 38], 0.81, 9331781, METAL),
    t.rod([-9, 22, 21], [-4, 22, 42], 1, IRON, METAL),
    t.rod([-8, 22, 26], [10, 22.44, 31], 1.09, 16742169, GLOW));
}

export function smithy(t, e, n) {
  (t.atPoint(0, 0, 0, 0, () => forge(t, e, n)),
    t.atPoint(1, -6, -26, 0, () => stoneWall(t, n, 164, 71, 9, 16, 7825745)));
  for (let i of [-1, 1]) {
    (t.atPoint(i * 57, -7, 1, Math.PI * 0.5, () => stoneWall(t, n, 71, 22, 3, 43, WORK_STONE)),
      t.block(i * 57, 15, 4, 43, 4, 64, WORK_TIMBER, WOOD, 0.78));
    for (let r of [-24, 21])
      (t.block(i * 76, 42, r, 6.63, 89, 6.41, TIMBER, WOOD, 0.99),
        t.block(i * 76, 20, r, 7.82, 3.06, 7.92, IRON, METAL, 0.621),
        t.timber([i * 76, 55, r], [i * 46, 83, r], 4.02, 4.32, WORK_PLANK));
    t.block(i * 58, 78, -5, 52, 7, 6, WORK_TIMBER, WOOD, 0.83);
    for (let r = 0; r < 6; r++)
      t.at(place(i * (39 + r * 8), 82, -5, 0, 0.23), () =>
        t.block(0, 0, 0, 7.82, 3.39, 77 + n() * 4, shadeColor(WORK_PLANK, 0.77 + n() * 0.33), WOOD, 0.62),
      );
    for (let r = 0; r < 3; r++)
      t.timber([i * (36 + r * 19), 72, 33], [i * (36 + r * 19), 86, -39], 3.22, 4.14, TIMBER);
    for (let r = 0; r < 6; r++)
      t.block(i * 57, 27 + r * 8, -17, 41, 7.41, 2.1, shadeColor(6771003, 0.78 + n() * 0.33), WOOD, 0.59);
    t.block(i * 57, 56, -14, 43, 4, 3, WORK_TIMBER, WOOD, 0.48);
    for (let r = 0; r < 5; r++) {
      let a = i * (42 + 7 * r);
      (t.rod([a, 58, -11], [a, 33 + n() * 12, -11], 0.83, WORK_PLANK, WOOD),
        t.block(a, 54, -11, 6, 3.39, 2.21, 4209461, METAL, 0.79));
    }
  }
  (t.atPoint(-60, 17, 10, 0.18, () => logPile(t, n, 24)),
    t.atPoint(57, 16, 14, -0.2, () => sackPile(t, n), 0.82),
    t.atPoint(65, 0, 33, -0.36, () => barrel(t, 32)),
    t.atPoint(-59, 1, 32, 0.26, () => crate(t, 19)),
    chain(t, 46, 71, 28, 8, 1.13),
    lantern(t, 74, 54, 26, e, 0.85),
    t.atPoint(-69, 3, 12, 0.25, () => anvil(t), 0.84));
}

export function grindstoneBench(t, e, n) {
  for (let i of [-12, 12]) {
    t.block(0, 2.6, i, 54, 6, 5.41, WORK_TIMBER, WOOD, 0.64);
    for (let r of [-1, 1])
      (t.timber([r * 22, 3.11, i], [0.2 * r, 34.12, i], 5.4, 6.4, shadeColor(WORK_PLANK, 0.83 + 0.31 * e())),
        t.block(19 * r, 6.34, i, 4.87, 4.71, 6.81, IRON, METAL, 0.46));
    t.block(0, 34, i, 11.52, 11.16, 7.13, IRON, METAL, 1.2);
  }
  (t.rod([0, 34, -28], [0, 34, 26], 3.01, WORK_IRON, METAL, 2.79, 12),
    t.at(place(0, 34, -2, 0, Math.PI * 0.5), () => {
      (t.cone(0, -5, 0, 19, 11, 19, WORK_STONE, STONE, 24), t.cone(0, -6, 0, 9, 14, 9, WORK_DARK, WOOD, 16));
    }),
    t.atPoint(0, 34, 18, 0, () => {
      for (let i = 0; i < 28; i++) {
        let r = (TAU * i) / 28;
        t.at(place(0, 0, 0, 0, 0, r), () => {
          (t.block(0, 28.36, 0, 6.45, 4.43, 5.8, shadeColor(WORK_BRASS, 0.72 + 0.46 * e()), METAL, 0.31),
            i % 2 || t.rod([0, 28, 2.88], [0, 28, 4.04], 0.82, WORK_IRON, METAL, 0.62),
            i % 4 === 0 &&
              (t.block(0, 15.3, 0, 2.95, 25.21, 3.91, WORK_BRASS, METAL, 0.38),
              t.block(0, 16, 1.97, 0.62, 20.68, 0.7, GOLD, METAL)));
        });
      }
      (ropeRing(t, 0, 0, 2.76, 30.01, 0.83, WORK_IRON, 32),
        ropeRing(t, 0, 0, 2.76, 26.33, 0.79, WORK_IRON, 32),
        t.rod([0, 0, -2], [0, 0, 7], 6.63, WORK_BRASS, METAL, 5.68, 13),
        t.rod([0, 0, 6], [0, 0, 10], 3.39, IRON, METAL, 2.86, 11),
        t.rod([0, 0, 8], [-12, -8, 8], 1.49, IRON, METAL, 1.3),
        t.rod([-12, -8, 7], [-12, -8, 16], 1.46, WORK_TIMBER, WOOD, 1.6));
    }),
    t.atPoint(-19, 0, -13, 0, () => barrel(t, 31)),
    lantern(t, -20, 38, -13, n, 1.21),
    t.atPoint(21, 1.1, 10, 0.21, () => logPile(t, e, 16), 0.62));
}

export const WORK_STONE = 9865334;
export const WORK_TIMBER = 6898475;
export const WORK_PLANK = 8871229;
export const WORK_DARK = 3679516;
export const WORK_IRON = 5855318;
export const WORK_BRASS = 10115902;

export function parapet(t, e, n) {
  let i = Math.ceil(n / 42);
  for (let r = 0; r <= i; r++) {
    let a = n * (r / i - 0.5);
    t.block(a, 11, 0, 4.14, 26.1 + e() * 2, 4.13, TIMBER, WOOD, 0.44);
    for (let s of [1, 21]) t.block(a, s, 0, 4.47, 1.88, 4.56, IRON, METAL, 0.29);
    for (let s of [9, 19]) t.round(a, s, 4, 0.53, 0.54, 0.42, IRON, METAL, 6, 3);
  }
  for (let r of [9, 19])
    t.block(0, r, 2.41, n + 5.84, 4.1, 2.43, shadeColor(9595207, e() * 0.31 + 0.79), WOOD, 0.62);
}

export function quayWall(t, e, n, i) {
  t.atPoint(0, -43, 0, 0, () => stoneWall(t, e, i, 78, 8, 33.6, YARD_WALL, 1.21));
  let r = Math.floor(i / 27);
  for (let a = 0; a < r; a++)
    t.block(
      i * ((a + 0.5) / r - 0.5),
      37,
      0,
      i / r - 0.36,
      7.47,
      36.7,
      shadeColor(11840664, 0.81 + e() * 0.24),
      STONE,
      1.21,
    );
  t.atPoint(0, 40, -11, 0, () => parapet(t, e, i - 2.2));
  for (let a of [-1, 1])
    t.atPoint(a * (i * 0.5 - 1), 1.17, 0, 0, () => {
      (t.block(0, 3, 0, 11, 57.05, 38.1, shadeColor(YARD_WALL, 0.76), STONE, 1.2),
        t.block(0, 33.24, 0, 13, 6.61, 38.31, 10459008, STONE, 1.2),
        t.block(0, 42, 0, 9.11, 9.23, 21.22, YARD_WALL, STONE, 1.3),
        (i < 117 || a > 0) && lantern(t, 0, 42.7, 14, n, 0.87));
    });
  t.atPoint(0, 2.91, 19.04, 0, () => pebbles(t, e, 21, i, 9));
}

export function bridgeRamp(t, e, n) {
  t.at(place(0, 19.81, 12, 0, Math.atan(40.04 / 112)), () =>
    t.block(0, 0, 0, n + 14, 6, 137, 6640450, STONE, 0.48),
  );
  for (let a = 0; a < 14; a++) {
    let s = 44.84 - (40.04 * (a + 0.34)) / 14,
      o = -44 + 8 * (a + 0.5),
      l = (a % 2 ? 0.35 : 0.6) * n;
    if (
      (t.block(
        -n * 0.5 + l * 0.5,
        s - 4.87,
        o,
        l - 0.31,
        10.46,
        8 + 0.23,
        shadeColor(10852480, 0.87 + e() * 0.22),
        STONE,
        0.63,
      ),
      t.block(
        l * 0.5,
        s - 4.87,
        o,
        n - l - 0.31,
        10.46,
        8 + 0.23,
        shadeColor(10391674, 0.87 + e() * 0.22),
        STONE,
        0.69,
      ),
      a % 2 === 0)
    )
      for (let d of [-1, 1])
        t.block(
          d * (n * 0.5 + 4.02),
          s - 0.46,
          o + 8 * 0.5,
          8.42,
          13.91,
          16 - 0.19,
          shadeColor(YARD_WALL, 0.83 + e() * 0.22),
          STONE,
          1.28,
        );
  }
  for (let a of [-1, 1]) t.atPoint(a * (n * 0.5 + 4.11), 5.27, 67, 0, () => pebbles(t, e, 17, 21, 22));
}

export function plateBolts(t, e, n, i) {
  for (let r of [-1, 1])
    for (let a of [-1, 1])
      t.round(r * (n * 0.5 - 2), 0.57, a * (i * 0.5 - 2), 0.64, 0.54, 0.61, 8807250, METAL, 6, 4);
  t.block(0, 0.22, 0, n, 0.65, i, shadeColor(7423541, 0.8 + e() * 0.26), METAL, 0.28);
}

export function workbench(t, e, n) {
  t.block(0, 19.32, 0, 43, 5.02, 28.86, TIMBER, WOOD, 0.87);
  for (let i = -2; i <= 2; i++)
    t.block(0, 22.11, i * 5.81, 48, 2.74, 5.61, shadeColor(9004101, 0.83 + e() * 0.31), WOOD, 0.28);
  for (let i of [-1, 1])
    for (let r of [-1, 1]) t.block(i * 19, 9, r * 11, 5.1, 23.61, 5.1, TIMBER, WOOD, 0.72);
  for (let i = 0; i < 4; i++) {
    let r = -13 + i * 5.31;
    (t.rod([-18, 24, r], [16 + e() * 3, 24, r + 1], 0.79, i % 2 ? IRON : PLANK, i % 2 ? METAL : WOOD),
      t.block(16.4, 24, r + 1, 5.9, 3.24, 2.87, 5459270, METAL, 0.46));
  }
  (lantern(t, -16, 31, 6, n, 0.75), t.atPoint(0, 0, 10, 0, () => logPile(t, e, 21), 0.64));
}

export function buildBridgeYard(t, e) {
  let n = seeded(18771),
    i = t.world,
    r = t.y,
    a = (l, d) => {
      let [c, , h] = fromBridge(l, d);
      return r(c, h);
    },
    s = t.c;
  (s.save(),
    s.translate(40, 252),
    s.rotate(-BRIDGE_YAW),
    (s.fillStyle = '#473e33'),
    s.fillRect(-312, -111, 617, 364),
    s.restore());
  let o = (l, d, c, h) => {
    let [u, , f] = fromBridge(l, d);
    t.shade(u, f, c, h, 0.93);
  };
  (o(-208, 18, 166, 113),
    o(131, 4, 154, 57),
    o(-101, 4, 95, 44),
    i.fixed((l) => {
      l.at(place(40, 0, 252, BRIDGE_YAW), () => {
        l.atPoint(0, 0.86, 79, 0, () =>
          pave(
            l,
            n,
            691,
            432,
            YARD_STONE,
            (c, h) => a(c, h + 79),
            21.6,
            !0,
            (c, h) => {
              let u = h + 79,
                f = Math.max(Math.abs(h) / 216, Math.abs(c) / 346);
              return f > 0.81 && n() < (f - 0.79) ** 1.7 * 7.34
                ? !0
                : (Math.abs(c) < 54 || Math.abs(c - 256) < 39) && u > -46 && u < 66;
            },
          ),
        );
        for (let c = 0; c < 74; c++) {
          let h = n() > 0.5 ? 1 : -1,
            [u, f] =
              c % 2
                ? [n() * 671 - 334, 79 + h * (192 + n() * 42)]
                : [h * (327 + n() * 43), n() * 405 - 115];
          l.atPoint(u, a(u, f) + 0.51, f, n(), () => {
            (n() < 0.7 && pebbles(l, n, 13, 42, 21), n() < 0.54 && grassTuft(l, n, 7 + n() * 7, 6381362));
          });
        }
        for (let [c, h] of [
          [0, 89],
          [256, 54],
        ])
          l.atPoint(c, 0.29, 0, 0, () => bridgeRamp(l, n, h));
        for (let [c, h] of [
          [-101, 96],
          [141, 178],
          [314, 39],
        ])
          l.atPoint(c, 25, 3, 0, () => quayWall(l, n, e, h));
        for (let [c, h] of [
          [-316, -81],
          [-43, 279],
          [319, 91],
          [133, -95],
        ])
          l.atPoint(c, a(c, h), h, -BRIDGE_YAW, () => pebbles(l, n, 33, 49, 29));
        (l.atPoint(127, 66, 5, Math.PI, () => flagPole(l, 92, 10820630, 46)),
          l.atPoint(-103, 66, 6, 0, () => barrel(l, 18)),
          l.atPoint(91, 66, 3, 0, () => crate(l, 16)),
          l.atPoint(116, 66, 4, 0, () => barrel(l, 24)),
          l.atPoint(179, 66, 6, 0, () => sackPile(l, n), 0.88));
        for (let c = -1; c <= 1; c++) l.atPoint(c * 26.28, 5.63, 79, 0, () => plateBolts(l, n, 25.93, 22));
        for (let c = 0; c < 4; c++) l.atPoint(-176 + 33 * c, 5.62, 107, 0, () => plateBolts(l, n, 32.57, 28));
        l.atPoint(-108, 5.41, 118, 0.18, () => pebbles(l, n, 51, 79, 24));
        for (let c = 0; c < 76; c++) {
          let h = n() * 672 - 336,
            u = n() * 417 - 127;
          (Math.abs(h) < 77 && u < 89) ||
            l.atPoint(
              h,
              a(h, u) + 0.67,
              u,
              n() * 2.4,
              () => pebbles(l, n, 5, 12 + n() * 26, 10),
              n() * 0.63 + 0.34,
            );
        }
        for (let c of [0, 18, 36, 54])
          l.atPoint(79 + c, 23 - c * 0.162, 23, 0, () => pebbles(l, n, 22, 36, 13));
      });
    }),
    i.fixed((l) => {
      let { x: d, y: c, yaw: h } = SMITHY;
      l.atPoint(d, 34, c, h, () => {
        (l.atPoint(0, -47, -2, 0, () => stoneWall(l, n, 154, 49, 5, 54, 7759953)),
          l.atPoint(0, -16, 29, 0, () => stoneWall(l, n, 137, 21, 3, 16, 8811357)),
          smithy(l, e, n),
          l.atPoint(-27, -4, 38, 0, () => logPile(l, n, 18), 0.81),
          l.atPoint(-17, -1, 38, 0, () => pebbles(l, n, 25, 34, 12)),
          l.atPoint(-31, 4, 22, 0, () => chain(l, 4, 37, 8, 9)));
      });
    }));
  for (let [l, d] of bridgeParts) {
    if (d === 'smithy' || d === 'parapet') continue;
    let { x: c, y: h } = l;
    i.fixed((u) => {
      u.atPoint(c, r(c, h) + 0.56, h, d === 'grindstone' ? 0.409 : BRIDGE_YAW + (n() - 0.5) * 0.876, () => {
        if (d === 'grindstone') grindstoneBench(u, n, e);
        else if (d === 'cart') loadedCart(u, n);
        else if (d === 'anvil') anvil(u);
        else if (d === 'sacks') sackPile(u, n);
        else if (d === 'workbench') workbench(u, n, e);
        else if (d === 'winch') winchFrame(u, n);
        else if (d === 'mortar') {
          let f = n();
          (u.atPoint(0, 0, 0, 0, () => barrel(u, 23 + f * 19)),
            u.atPoint(13, 0, 8, 0.34, () => barrel(u, 22)),
            u.atPoint(-16, 0, 3, 0.44, () => logPile(u, n, 21), 0.73),
            f < 0.58
              ? u.atPoint(4, 0, -9, -0.23, () => lampPost(u, e, 72))
              : u.atPoint(-9, 9, 11, 0.22, () => ropeRing(u, 0, 0, 0, 10, 0.85, IRON)));
        } else
          d === 'stores'
            ? (u.atPoint(11, 0, 0, 0, () => barrel(u, 36)),
              u.atPoint(-4, 0.61, 9, 0, () => barrel(u, 31)),
              u.atPoint(-16, 0, -4, 0, () => crate(u, 24)),
              u.atPoint(-16, 24, -4, 0.29, () => crate(u, 17)),
              u.atPoint(12, 0, 17, 0.68, () => sackPile(u, n)),
              lantern(u, 11, 43, 1, e, 0.79))
            : (ruinWall(u, n),
              u.atPoint(-12, 0, 13, 0, () => grassTuft(u, n, 14)),
              u.atPoint(18, 0, -8, 0, () => lampPost(u, e, 68)));
        pebbles(u, n, 21, l.r * 2.44, l.r * 2.42);
      });
    });
  }
}

export const YARD_STONE = 9932411;
export const YARD_WALL = 9470574;
