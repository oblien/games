// The same body parts with few triangles for the rank and file (all soldiers on a normal zoom).
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { BROWN, COAT, CREAM, LINEN, RED, isHeroCoat, skinTone, wrinkle } from './body.js';
import { sabre } from './sabre.js';
import { BRASS, CLOTH, FACE, LEATHER, METAL, SKIN, WOOD } from '../kit/matter.js';
import { GOLD, IRON } from '../kit/props.js';

export function rankHead(t, e) {
  let n = isHeroCoat(e),
    i = e === 'chief' || e === 'novak' ? 6641225 : 2957341;
  (t.sculpt(
    [
      [-4.47, 1.86, 2.53, 0, 1.3, 0.8],
      [-1.54, 3.71, 4.16],
      [0.27, 3.64, 4.21, 0, 0.02, 0.89],
      [2.7, 3.44, 4.12],
    ],
    skinTone(e),
    SKIN,
    8,
  ),
    t.sculpt(
      [
        [-3.67, 2.89, 3.09, 0, -1.18],
        [-0.7, 3.83, 3.66, 0, -1.48],
        [3.29, 3.77, 3.73, 0, -1.18],
      ],
      i,
      FACE,
      7,
    ),
    t.sculpt(
      [
        [-5.91, 1.38, 2.13, 0, 2.15],
        [-4.14, 3.07, 3.98, 0, 0.39],
        [-1.84, 3.69, 3.31, 0, 0.28],
      ],
      i,
      FACE,
      7,
      wrinkle,
    ),
    t.cone(0, -2.13, 4.21, 0.79, 2.57, 0.29, skinTone(e), SKIN, 5));
  for (let r of [-1, 1])
    (t.rod([r * 0.28, 0.32, 4.12], [r * 3.09, 0.58, 2.59], 0.312, i, FACE, 0.42, 4),
      t.rod([0, -2.23, 4.61], [r * 3.66, -3.91, 3.2], 0.57, i, FACE, 0.22, 4));
  n
    ? (t.sculpt(
        [
          [1.84, 4.39, 5.02],
          [5.32, 4.44, 5.03],
        ],
        2365468,
        CLOTH,
        9,
      ),
      t.sculpt(
        [
          [5.21, 4.38, 4.96],
          [5.66, 4.05, 4.75],
        ],
        RED,
        CLOTH,
        9,
      ))
    : (t.sculpt(
        [
          [1.73, 4.42, 5.21],
          [2.96, 4.33, 5.01, 0, 0, 1.16],
          [6.78, 3.55, 4.2, 0, -0.49],
        ],
        RED,
        CLOTH,
        9,
      ),
      t.rod([1.36, 6.74, -1.83], [4.46, 2.27, -2.97], 0.38, 1581882, CLOTH, 0.82, 4),
      e === 'chief' && t.cone(0, 2.14, 0, 4.99, 0.96, 4.89, CREAM, BRASS, 9, 0));
}

export function rankCoat(t, e) {
  let n = isHeroCoat(e),
    i = COAT[e];
  (t.sculpt(
    [
      [-5.8, 8.39, 5.47, 0, 0, 0.78],
      [4, 6.91, 5.02],
      [14.9, 9.07, 5.71, 0, 0.29, 1.1],
      [19, 9.31, 5.08],
      [22, 4, 3.81],
    ],
    i,
    CLOTH,
    9,
    wrinkle,
  ),
    t.sculpt(
      [
        [20.2, 4.11, 4.13],
        [23.97, 3.39, 3.32],
        [26, 2.8, 2.74, 0, 1.07],
      ],
      n ? LINEN : RED,
      CLOTH,
      7,
    ),
    t.sculpt(
      [
        [-2.52, 8.69, 6.37, 0, 0, 0.79],
        [1.2, 8.43, 6.18],
        [4.39, 7.52, 5.62],
      ],
      n ? 6435617 : RED,
      CLOTH,
      9,
    ),
    t.block(0, 0.72, 6.17, 3.61, 2.41, 0.69, GOLD, BRASS));
  for (let r of [-1, 1])
    (t.rod([r * 3.71, 20.81, 4], [r * 2.39, 13.16, 6.2], 0.41, GOLD, BRASS, 0.34, 4),
      t.rod([r * 2.39, 13.16, 6.2], [r * 0.61, 4.11, 5.13], 0.31, GOLD, BRASS, 0.24, 4),
      t.block(r * 8.02, 0.23, 1.42, 3.46, 4.72, 3.43, BROWN, LEATHER),
      n || t.timber([6.31, 20.26, r * 3.93], [-5.92, 0.64, r * 6.07], 2.13, 0.59, 12559748, CLOTH));
  if (!n) {
    (t.block(1.26, 11.11, -6.94, 11.11, 11.9, 4.72, 6437665, LEATHER, 0.93),
      t.rod([-5.29, 17, -8.41], [7.62, 17, -8.41], 2.06, 9862761, CLOTH, 1.96, 6));
    for (let r of [-1, 1]) t.block(1.26 + r * 3.73, 12, -9.2, 1.23, 12.4, 0.86, BROWN, LEATHER);
  }
}

export function rankThigh(t, e) {
  t.sculpt(
    [
      [-0.53, 3.03, 3.06],
      [-0.453, 4.22, 4.21],
      [-0.391, 3.69, 3.61, 0, 0, 0.82],
      [-0.12, 4.74, 4.78],
      [0.57, 4.06, 4.14],
    ],
    e,
    CLOTH,
    7,
    wrinkle,
  );
}

export function rankShin(t, e) {
  (t.sculpt(
    [
      [-0.49, 1.88, 2.15],
      [-0.32, 2.01, 2.03],
      [0.12, 2.89, 3.15, 0, -0.44],
      [0.537, 2.62, 2.91],
    ],
    e ? 11641745 : 4796709,
    e ? CLOTH : LEATHER,
    7,
  ),
    t.cone(0, 0.32, -0.28, 3.22, 0.11, 3.26, BROWN, LEATHER, 7, 0));
}

export function rankShoe(t) {
  t.sculpt(
    [
      [-2.74, 2.18, 4.66, 0, 2.06, 0.73],
      [-1.36, 2.31, 4.52, 0, 2.11],
      [0.81, 1.81, 2.22],
    ],
    BROWN,
    LEATHER,
    7,
  );
}

export function rankSleeve(t, e) {
  (t.sculpt(
    [
      [-0.58, 1.89, 2.18],
      [-0.29, 2.61, 2.49],
      [0.51, 3.4, 3.6],
      [0.731, 2.1, 2.19],
    ],
    e,
    CLOTH,
    7,
  ),
    t.cone(0, 0.36, 0, 3.59, 0.063, 3.62, GOLD, BRASS, 7, 0));
}

export function rankCuff(t, e) {
  (t.sculpt(
    [
      [-0.27, 1.91, 1.92],
      [0.27, 2.68, 2.53],
      [0.56, 2.39, 2.47],
    ],
    e,
    CLOTH,
    7,
  ),
    t.cone(0, -0.47, 0, 1.91, 0.36, 2.44, BROWN, LEATHER, 7),
    t.cone(0, -0.21, 0, 2.48, 0.08, 2.5, GOLD, BRASS, 7, 0));
}

export function rankWeapon(t, e) {
  if (!e) sabre(t, !0);
  else {
    let n = e === 1 ? 15.7 : 41;
    (t.rod([0, -3.21, -3.2], [0, 1.3, 3.66], 1.14, BROWN, WOOD, 1, 5),
      t.rod([0, 0.41, e === 2 ? -14 : 0], [0, 1, n * 0.67], 1.83, 9389603, WOOD, 1.02, 5),
      t.rod([0, 2.12, -1], [0, 2.12, n], 1.08, IRON, METAL, 0.91, 6),
      t.block(0, 3.04, 1, 1.61, 1.92, 2.56, GOLD, BRASS));
  }
}
