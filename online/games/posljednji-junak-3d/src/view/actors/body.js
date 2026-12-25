// Body parts in full detail for heroes and close views: head, coat, cape, weapon, thigh, shin, shoe, sleeve, cuff, hand, shield, drum. Coat colours.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { handPoint, headPoint, reachPoint, sabre } from './sabre.js';
import { BRASS, CAPE, CLOTH, FACE, LEATHER, METAL, SKIN, TAU, WOOD, place, shadeColor } from '../kit/matter.js';
import { GOLD, IRON } from '../kit/props.js';

export function wrinkle(t, e, n) {
  let i = 1 + 0.042 * Math.sin(8 * e + n * 0.48) + 0.039 * Math.sin(5 * e - n * 0.41);
  ((t[0] *= i), (t[2] *= i));
}

export function fullHead(t, e, n) {
  let i = isWoman(e),
    r = !isHeroCoat(e),
    s = e === 'novak' || e === 'chief' ? 7430486 : i ? 4400412 : 2957341,
    o = i ? 13538154 : SKIN_TONE,
    l = n ? 24 : 10;
  (t.sculpt(
    [
      [-4.72, 1.06, 1.37, 0, 2.36, 0.74],
      [-4.28, 1.96, 2.53, 0, 1.5, 0.91],
      [-3.32, 2.85, 3.64, 0, 0.38, 0.95],
      [-1.7, 3.35, 4.06, 0, 0.03],
      [-0.93, 3.5, 4.18, 0, 0, 1.064],
      [-0.16, 3.44, 4, 0, -0.14, 0.84],
      [0.6, 3.54, 4.45, 0, -0.12, 1.063],
      [1.41, 3.65, 4.31],
      [2.76, 3.53, 4.07, 0, -0.14, 0.87],
      [4.14, 2.41, 3.15],
      [4.76, 1.38, 1.32],
    ],
    o,
    SKIN,
    l,
    (d, c, h) => {
      (h > 0 && h < 9 && d[2] > 0 && (d[2] += 0.57 * Math.sin(c) * Math.abs(Math.cos(c))),
        i && (d[0] *= 0.935));
    },
  ),
    t.sculpt(
      [
        [-1.99, 0.55, 0.4, 0, 4.25, 0.72],
        [-1.69, 0.69, 0.75, 0, 4.52],
        [-1.38, 0.59, 0.72, 0, 4.58, 1.12],
        [-0.32, 0.37, 0.48, 0, 4.22, 1.09],
        [0.71, 0.41, 0.38, 0, 4.11],
      ],
      o,
      SKIN,
      n ? 12 : 6,
    ),
    t.sculpt(
      [
        [-4.38, 1.76, 2.82, 0, -1.53],
        [-2.8, 3.47, 3.68, 0, -1.55],
        [-0.82, 3.89, 4.09, 0, -1.32],
        [2.87, 4.03, 4.16, 0, -0.89],
        [4.46, 3.27, 3.57, 0, -0.53],
      ],
      s,
      FACE,
      l,
      wrinkle,
    ));
  for (let d of SIDES)
    if (
      (t.round(d * 3.54, -0.81, 0.03, 0.64, 1.15, 0.65, o, SKIN, 7, 4),
      t.at(place(d * 1.614, -0.191, 3.94, d * 0.29, 0, d * 0.123), () => {
        (n &&
          (t.round(0, -0.013, 0, 0.977, 0.412, 0.345, 15916224, SKIN),
          t.round(-0.1 * d, 0, 0.29, 0.376, 0.364, 0.173, 4467492, FACE),
          t.round(-0.097 * d, -0.042, 0.424, 0.254, 0.281, 0.113, 1448225, FACE, 8, 4),
          t.round(0.024, 0.083, 0.52, 0.096, 0.103, 0.065, 16774120, SKIN, 6, 3),
          t.rod([-d * 0.85, 0.09, 0.26], [d * 0.07, 0.276, 0.32], 0.07, s, FACE, 0.108),
          t.rod([d * 0.07, 0.276, 0.32], [d * 0.99, 0.12, 0.14], 0.106, s, FACE, 0.036),
          t.rod([-0.72, 0.24, 0.23], [0.57, 0.32, 0.32], 0.057, 2628375, FACE)),
          t.rod([-d * 1.08, 0.47, 0.28], [d * 0.24, 0.77, 0.19], 0.226, s, FACE, 0.303),
          t.rod([d * 0.24, 0.73, 0.12], [d * 1.39, 0.49, -0.27], 0.226, s, FACE, 0.06));
      }),
      n &&
        (t.round(d * 0.49, -1.77, 4.19, 0.451, 0.28, 0.458, o, SKIN),
        t.round(d * 0.49, -1.941, 4.47, 0.149, 0.089, 0.145, 7092517, SKIN, 6, 3),
        t.round(d * 3.91, -0.83, 0.31, 0.17, 0.72, 0.407, 9522995, SKIN, 7, 4)),
      t.rod([d * 3.41, 2.47, 1.94], [d * 3.25, -1.74, 1.75], 0.78, s, FACE, 0.31, 8),
      i)
    )
      (t.rod([d * 3.42, 1.88, 2.51], [d * 3.22, -4.71, 2.02], 0.52, s, FACE, 0.29),
        t.round(d * 3.71, -2.29, 0.64, 0.238, 0.611, 0.294, GOLD, BRASS, 6, 4));
    else
      for (let c = 0; c < (n ? 4 : 1); c++) {
        let h = c * 0.085;
        (t.rod(
          [d * 0.12, -2.13 + h, 4.38],
          [d * 1.57, -2.45 + h, 4.45],
          0.35,
          shadeColor(s, 1 + c * 0.09),
          FACE,
          0.416,
        ),
          t.rod(
            [d * 1.51, -2.45 + h, 4.45],
            [d * (3.78 - c * 0.18), -3.98 + h * 3.3, 3.2],
            0.423,
            shadeColor(s, 1 + c * 0.09),
            FACE,
            0.064,
          ));
      }
  if (i)
    for (let d = 0; d < 9; d++)
      t.round(
        0.91 * Math.sin(d * 2.9),
        -1.29 - d * 1.82,
        -4.61 - d * 0.21,
        1.7 - d * 0.083,
        1.73,
        1.57,
        shadeColor(s, 0.89 + 0.22 * (d % 2)),
        FACE,
        8,
        4,
      );
  else if (
    (t.sculpt(
      [
        [-5.48, 1.15, 1.34, 0, 2.01, 0.69],
        [-4.88, 2.44, 2.92, 0, 1.43],
        [-4.09, 3, 3.97, 0, 0.42, 1.1],
        [-2.04, 3.53, 3.82, 0, -0.13, 1.21],
        [-0.82, 3.46, 2.93, 0, -0.12, 1.03],
      ],
      s,
      FACE,
      l,
      (d, c, h) => {
        ((d[1] -= Math.max(0, Math.sin(c)) * Math.min(h * 0.37, 1.34)), wrinkle(d, c, h));
      },
    ),
    n)
  )
    for (let d = 0; d < 19; d++) {
      let c = 0.22 + d * 0.146;
      t.rod(
        [Math.cos(c) * 3.13, -2.54 - 0.74 * Math.sin(c), Math.sin(c) * 3.88],
        [Math.cos(c) * 2.08, -4.54 - Math.abs(Math.sin(c)) * 1.04, Math.sin(c) * 2.72 + 1.28],
        0.39,
        shadeColor(s, 0.86 + (0.35 * ((d * 4) % 9)) / 8),
        FACE,
        0.07,
      );
    }
  (t.round(0, -2.97, 4.18, 1.09, 0.267, 0.219, i ? 9520429 : 9655097, SKIN),
    t.rod([-1.1, -2.84, 4.39], [1.1, -2.84, 4.39], 0.069, 5645589, SKIN),
    t.at(place(0, 2.07, -0.29, 0, -0.081, i ? 0.128 : -0.079), () => {
      if (r)
        (t.sculpt(
          [
            [0, 4.3, 4.87, 0, 0, 0.8],
            [0.39, 4.43, 5.07],
            [4.68, 3.49, 4.1, 0, 0, 1.12],
            [5.12, 3.24, 3.72],
          ],
          RED,
          CLOTH,
          l,
        ),
          t.rod([0, 5.3, 0], [2.83, 5.6, -2.89], 0.248, NAVY, CLOTH, 0.37),
          t.rod([2.83, 5.6, -2.9], [4.07, 0.37, -3.11], 0.427, NAVY, CLOTH, 0.83),
          e === 'chief' &&
            t.sculpt(
              [
                [0.21, 4.51, 5.15],
                [0.96, 4.42, 5.12],
              ],
              CREAM,
              BRASS,
              l,
            ));
      else if (
        (t.sculpt(
          [
            [-0.15, 4.04, 4.87, 0, 0, 0.63],
            [0.17, 4.42, 5.12],
            [2.56, 4.48, 5.04, 0, 0, 1.15],
            [3.11, 4.18, 4.75],
          ],
          2169883,
          CLOTH,
          l,
        ),
        t.sculpt(
          [
            [2.92, 4.27, 4.82],
            [3.25, 4.11, 4.67],
            [3.42, 2.93, 3.11],
          ],
          RED,
          CLOTH,
          l,
        ),
        n)
      ) {
        for (let d of [2.85, 3.29])
          for (let c = 0; c < 12; c++) {
            let h = 0.55 + c * 0.18,
              u = h + 0.18;
            t.rod(
              [Math.cos(h) * d, 3.423, Math.sin(h) * d],
              [Math.cos(u) * d, 3.423, Math.sin(u) * d],
              0.089,
              CREAM,
              BRASS,
            );
          }
        (t.block(0.53, 3.46, 0.37, 1.87, 0.11, 0.283, CREAM, BRASS),
          t.block(0.53, 3.46, 0.42, 0.29, 0.11, 2.1, CREAM, BRASS));
      }
    }));
}

export function fullCoat(t, e, n) {
  let i = COAT[e],
    r = !isHeroCoat(e),
    a = n ? 24 : 10;
  t.sculpt(
    [
      [-7.81, 4.53, 3.18, 0, 0.18, 0.86],
      [-5.03, 7.83, 4.99],
      [-3.19, 8.29, 5.96],
      [0.69, 8.15, 5.24],
    ],
    r ? 2699584 : NAVY,
    CLOTH,
    n ? 15 : 9,
    wrinkle,
  );
  let s = r ? 9512483 : 6696482;
  (t.sculpt(
    [
      [-2.11, 8.24, 5.52, 0, 0, 0.81],
      [-1.81, 8.21, 5.68],
      [-1.05, 7.6, 5.24],
      [3.8, 6.52, 4.65],
      [7.6, 7.06, 4.79],
      [12.4, 8.37, 5.21, 0, 0.35],
      [15.27, 9, 5.54, 0, 0.46, 1.08],
      [18.19, 9.26, 5.08],
      [20.06, 9, 4.64],
      [21.38, 6.35, 3.69],
      [22.13, 3.03, 3.22],
    ],
    i,
    CLOTH,
    a,
    (d, c, h) => {
      let u = 1 + 0.024 * Math.sin(c * 8 + h * 0.66) + 0.015 * Math.sin(c * 12 - h);
      ((d[2] *= u), d[2] > 0 && (d[1] -= 0.33 * Math.sin(c)));
    },
  ),
    t.sculpt(
      [
        [19.8, 3.41, 3.08],
        [22.89, 2.76, 2.48, 0, 0.48],
        [26.87, 2.49, 2.53, 0, 1.03],
      ],
      skinTone(e),
      SKIN,
      12,
    ),
    t.sculpt(
      [
        [20.77, 4.05, 4.16],
        [21.57, 4.13, 4.12, 0, 0.03],
        [23.42, 3.37, 3.35, 0, 0.39],
      ],
      r ? RED : LINEN,
      CLOTH,
      a,
      wrinkle,
    ));
  let o = r ? 1649988 : LINEN,
    l = [
      [3.87, 1.05, 4.97],
      [9, 1.56, 5.44],
      [14.82, 2.78, 6.08],
      [18.21, 3.21, 5.17],
      [20.21, 3.71, 4.31],
      [22.08, 2.91, 3.63],
    ];
  for (let d = 1; d < l.length; d++) {
    let [c, h, u] = l[d - 1],
      [f, g, b] = l[d];
    for (let p of SIDES) {
      let m = [p * h, c, u],
        M = [p * g, f, b];
      (t.face([0, c, u + 0.42], m, M, [0, f, b + 0.42], shadeColor(o, p < 0 ? 1 : 0.91), CLOTH, [
        p * 0.26,
        0.1,
        1,
      ]),
        t.rod(m, M, 0.279, r ? GOLD : CREAM, BRASS),
        n &&
          (t.rod([p * (h + 0.64), c, u - 0.13], [p * (g + 0.64), f, b - 0.13], 0.108, GOLD, BRASS),
          t.rod([p * h * 0.53, c, u + 0.29], [p * g * 0.53, f, b + 0.29], 0.116, shadeColor(o, 0.75), CLOTH)));
    }
  }
  (t.sculpt(
    [
      [-2.47, 8.61, 6.02, 0, 0, 0.76],
      [-1.61, 8.91, 6.11],
      [1.1, 8.63, 6.05, 0, 0, 0.84],
      [2.03, 8.34, 5.97],
      [3.09, 8.01, 5.81, 0, 0, 0.76],
      [4.59, 7.54, 5.54],
      [4.86, 7.26, 5.22],
    ],
    s,
    CLOTH,
    a,
    (d, c, h) => {
      d[1] += 0.5 * Math.sin(2 * c + h * 0.66);
    },
  ),
    t.sculpt(
      [
        [-0.59, 8.95, 6.3],
        [2.42, 8.46, 6.25],
      ],
      BROWN,
      LEATHER,
      a,
    ),
    t.block(0, 0.92, 6.39, 3.18, 2.38, 0.42, GOLD, BRASS, 0.28),
    t.block(0, 0.92, 6.64, 2.44, 1.68, 0.26, 5386266, LEATHER, 0.11),
    t.rod([-1, 0.91, 6.94], [1.52, 0.91, 6.94], 0.17, CREAM, BRASS));
  for (let d of SIDES) {
    if (n) {
      for (let c = 0; c < 7; c++) {
        let h = 6.18 + c * 1.85,
          u = 1.73 + c * 0.39,
          f = 5.06 + 0.72 * Math.sin(c * 0.44),
          g = c / 7;
        (t.rod([d * u, h, f], [d * (5.61 + 1.9 * g), h + 0.72, 3.67], 0.154, CREAM, BRASS),
          t.round(d * u, h, f + 0.114, 0.307, 0.321, 0.237, GOLD, BRASS, 7, 4),
          t.rod(
            [d * (u + 0.24), h - 0.32, f - 0.05],
            [d * (4.83 + 2.15 * g), h + 0.06, 3.81],
            0.092,
            10970918,
            BRASS,
          ));
      }
      for (let c = 0; c < 5; c++) {
        let h = 0.36 + c * 0.174;
        t.rod(
          [d * 8.7 * Math.sin(h), -0.38, 6.49 * Math.cos(h)],
          [d * 8.57 * Math.sin(h), 1.88, 6.58 * Math.cos(h)],
          0.312,
          GOLD,
          BRASS,
          0.363,
        );
      }
      t.rod([d * 6.19, 20.59, -2.85], [d * 6.46, 20.59, 3.04], 0.37, r ? GOLD : 7419166, r ? BRASS : LEATHER);
    }
    t.at(place(d * 8.08, -0.84, 2.11, d * 1.06, 0, -0.22 * d), () => {
      (t.block(0, 0, 0, 4.79, 4.84, 2.98, 4859929, LEATHER, 0.61),
        t.block(0, 0.81, 1.12, 4.98, 2.43, 1.32, 7749671, LEATHER, 0.44),
        t.round(0, 0.17, 1.89, 0.41, 0.43, 0.31, GOLD, BRASS, 6, 4));
    });
  }
  if (r) {
    for (let d of SIDES)
      t.timber([6.31, 20.26, d * 3.93], [-5.92, 0.64, d * 6.07], 2, 0.56, 12559748, CLOTH);
    (t.block(1.41, 11.38, -6.27, 11.04, 11.48, 4.06, 5649438, LEATHER, 1.31),
      t.rod([-5.4, 16.4, -8.44], [7.54, 16.4, -8.44], 2.03, 9863273, CLOTH));
    for (let d of SIDES) t.block(1.56 + d * 3.72, 12, -8.58, 0.98, 12.44, 0.63, BROWN, LEATHER);
  } else {
    for (let d of SIDES) t.rod([d * 5.28, 20.27, -3.99], [d * 1.56, 4.41, -5.01], 0.29, GOLD, BRASS);
    (t.rod([6.16, 1.44, 5.29], [10.37, -14.81, -5.32], 1.27, 5581598, LEATHER, 0.67),
      t.rod([5.38, 6.62, 7.43], [6.1, 1.41, 5.38], 0.83, 11900781, LEATHER, 0.72),
      t.rod([5.96, 2.07, 5.5], [6.41, 0.76, 4.93], 1.5, GOLD, BRASS, 1.46));
  }
}

export function fullCape(t, e) {
  let n = e === 'vuk' ? 7347224 : shadeColor(COAT[e], 0.7),
    i = (r, a) => {
      let s = r / 10 - 1,
        o = a / 12;
      return [
        s * (7.96 + o * 4.87) + Math.sin(o * 4.2),
        -o * (26.71 + 3.52 * s) + 0.34 * Math.sin(17 * s) * o,
        -(1.27 + 3.7 * o) -
          1.48 * Math.cos(s * 11 + o) -
          0.68 * Math.sin(19 * s - o * 3) +
          s * s * 2.72,
      ];
    };
  for (let r = 0; r < 20; r++)
    for (let a = 0; a < 12; a++)
      if (
        (t.face(
          i(r, a),
          i(r, a + 1),
          i(r + 1, a + 1),
          i(r + 1, a),
          shadeColor(n, 0.81 + 0.18 * Math.sin(r * 1.08) + 0.12 * Math.cos(a * 0.3)),
          CAPE,
        ),
        a === 11 || a === 10)
      ) {
        let s = a + (a === 10 ? 0.72 : 0.63);
        t.face(i(r, s), i(r, s + 0.131), i(r + 1, s + 0.131), i(r + 1, s), 10186047, CAPE);
      }
}

export function fullWeapon(t, e) {
  if (!e) sabre(t);
  else {
    let n = e === 1 ? 15.76 : 41.02;
    (t.rod([0, -3.77, -2.76], [0, 1, 3.66], 1.02, BROWN, WOOD, 0.93),
      t.rod([0, 1, 0], [0, 1, n * 0.68], 1.33, 7946531, WOOD, 0.92),
      e === 2 &&
        (t.rod([0, -0.84, -13.17], [0, 1, 0], 2.12, BROWN, WOOD, 1.08),
        t.block(0, -0.81, -13.21, 2.85, 5.51, 0.92, IRON, METAL, 0.28)),
      t.rod([0, 2.1, -1], [0, 2.1, n], 0.922, 6315356, METAL, 0.704, 9),
      t.rod([0, 2.1, n - 3], [0, 2.1, n - 2.36], 0.88, GOLD, BRASS),
      t.block(0, 3.09, 0.45, 1.18, 1.68, 2.61, GOLD, BRASS, 0.277));
    for (let i = 0; i < 4; i++)
      t.rod([0, 1.63, i * n * 0.192], [0, 1.63, i * n * 0.192 + 0.62], 1.49, GOLD, BRASS);
  }
}

export const COAT = {
vuk: 12396853,
jela: 1210218,
novak: 2382211,
soko: 8858712,
scout: 10566693,
line: 1984109,
guard: 2967396,
runner: 2645620,
chief: 7480901,
doctor: 13747875,
gunner: 11743269,
builder: 2778968,
rider: 11418918,
};
export const CREAM = 16171882;
export const RED = 14163498;
export const BROWN = 7485215;
export const NAVY = 1980517;
export const LINEN = 14996914;
export const SKIN_TONE = 13533266;
export const isHeroCoat = (t) => !['line', 'guard', 'runner', 'chief', 'doctor'].includes(t);
export const isWoman = (t) => t === 'jela' || t === 'soko';
export const SIDES = [-1, 1];
export const skinTone = (t) => (isWoman(t) ? 13274213 : SKIN_TONE);

export function fullShoe(t) {
  (t.sculpt(
    [
      [-2.79, 1.97, 4.02, 0, 1.72],
      [-2.56, 2.24, 4.65, 0, 2.02],
      [-1.98, 2.21, 4.79, 0, 2.09],
    ],
    3745058,
    LEATHER,
    12,
  ),
    t.sculpt(
      [
        [-2.11, 2.21, 4.61, 0, 2.07],
        [-1.23, 2.24, 4.55, 0, 2.22, 1.13],
        [-0.77, 2.02, 4.31, 0, 2.08],
        [0.16, 1.89, 2.68, 0, 0.61],
        [1.21, 1.71, 2.16],
      ],
      BROWN,
      LEATHER,
      12,
    ));
  for (let e = 0; e < 3; e++)
    t.rod(
      [-1.51, 0.14 - 0.24 * e, 2.01 + 0.71 * e],
      [1.49, 0.11 - 0.24 * e, 1.61 + 0.71 * e],
      0.161,
      9986877,
      LEATHER,
    );
}

export function fullThigh(t, e) {
  t.sculpt(
    [
      [-0.578, 2.58, 2.48, 0, 0, 0.61],
      [-0.516, 3.04, 3.03],
      [-0.498, 3.49, 3.61, 0, 0, 0.71],
      [-0.431, 4.16, 3.95],
      [-0.39, 4.29, 4.27, 0, 0, 1.08],
      [-0.341, 3.82, 3.74, 0, 0, 0.91],
      [-0.23, 4.58, 4.36],
      [-0.041, 4.79, 4.84, 0, 0.11],
      [0.29, 4.39, 4.61],
      [0.521, 4, 4.38, 0, 0.12, 0.79],
      [0.636, 3.43, 3.94],
    ],
    e,
    CLOTH,
    12,
    wrinkle,
  );
}

export function fullShin(t, e) {
  let n = e ? CLOTH : LEATHER,
    i = e ? 12430223 : 4796709;
  t.sculpt(
    [
      [-0.53, 1.67, 1.88, 0, 0, 0.67],
      [-0.43, 2.02, 2.2],
      [-0.31, 1.94, 2.19],
      [-0.04, 2.41, 2.61, 0, -0.39],
      [0.13, 2.81, 3.19, 0, -0.52],
      [0.31, 2.84, 3.21, 0, -0.29],
      [0.438, 2.51, 2.73],
      [0.521, 2.73, 2.81],
    ],
    i,
    n,
    11,
    wrinkle,
  );
  for (let [r, a] of [
    [-0.43, 2.29],
    [-0.338, 2.19],
    [0.341, 3.27],
  ])
    t.cone(0, r, r > 0 ? -0.23 : 0, a, 0.063, a + 0.09, BROWN, LEATHER, 10, 0);
  t.block(-0.33, 0.363, 3.04, 0.94, 0.061, 0.42, GOLD, BRASS);
}

export function fullSleeve(t, e, n) {
  t.sculpt(
    [
      [-0.633, 1.68, 1.74, 0, 0, 0.68],
      [-0.53, 2.41, 2.52],
      [-0.427, 2.37, 2.41, 0, 0, 0.81],
      [-0.39, 2.68, 2.47],
      [-0.294, 2.33, 2.51],
      [-0.13, 2.68, 2.74],
      [0.16, 3.02, 3.02],
      [0.34, 3.31, 3.27],
      [0.51, 3.37, 3.54],
      [0.666, 2.91, 3.02],
      [0.746, 1.44, 1.75],
    ],
    e,
    CLOTH,
    12,
    wrinkle,
  );
  for (let i of [0.27, 0.43]) t.cone(0, i, 0, 3.54, 0.049, 3.54, n ? 9592107 : GOLD, n ? CLOTH : BRASS, 12, 0);
}

export function fullCuff(t, e) {
  (t.sculpt(
    [
      [-0.431, 1.44, 1.39],
      [-0.27, 1.79, 1.72],
      [0.021, 2.18, 2.06],
      [0.187, 2.51, 2.46],
      [0.32, 2.29, 2.32, 0, 0, 0.82],
      [0.382, 2.55, 2.57],
      [0.493, 2.42, 2.46],
      [0.603, 1.81, 1.74, 0, 0, 0.84],
    ],
    e,
    CLOTH,
    11,
    wrinkle,
  ),
    t.sculpt(
      [
        [-0.438, 1.71, 1.84],
        [-0.382, 1.99, 1.96],
        [-0.261, 1.87, 2],
        [-0.109, 2.18, 2.19],
        [-0.072, 2.32, 2.38],
      ],
      BROWN,
      LEATHER,
      11,
    ));
  for (let n of [-0.36, -0.117])
    t.cone(0, n, 0, n < -0.2 ? 2.04 : 2.26, 0.048, n < -0.2 ? 2.12 : 2.31, GOLD, BRASS, 11, 0);
}

export function openHand(t, e, n, i) {
  if ((t.round(0, 0, 0, 1.56, 2.01, 1.81, n, SKIN, 8, 5), !!i)) {
    for (let r = 0; r < 4; r++)
      t.round(
        e * 0.11,
        1.12 - r * 0.751,
        0.748,
        1.51 - r * 0.055,
        0.506,
        1.446,
        shadeColor(n, 1.034 - r * 0.027),
        SKIN,
        8,
        4,
      );
    t.round(-e * 1.21, 0.632, 0.52, 0.71, 1.21, 1.17, n, SKIN, 8, 4);
  }
}

export function shieldModel(t) {
  (t.cone(0, 0, 0, 12.91, 2, 13, IRON, METAL, 12),
    t.cone(0, 2, 0, 12.31, 1.27, 11.8, GOLD, BRASS, 12),
    t.cone(0, 3.21, 0, 10.39, 2.5, 6.61, 2966113, METAL, 12),
    t.cone(0, 5.68, 0, 4, 2.75, 2, GOLD, BRASS));
}

export function drumModel(t) {
  t.cone(0, -7, 0, 9, 14, 9, 10365976, WOOD, 12);
  for (let e = 0; e < 12; e++) {
    let n = (e * TAU) / 12,
      i = ((e + 1) * TAU) / 12,
      r = e % 2 === 0 ? 6.6 : -6.6;
    t.rod(
      [Math.cos(n) * 9.2, r, Math.sin(n) * 9.2],
      [Math.cos(i) * 9.2, -r, Math.sin(i) * 9.2],
      0.64,
      LINEN,
      CLOTH,
    );
  }
  for (let e of [-7, 6]) t.cone(0, e, 0, 10, 1.68, 10, GOLD, BRASS, 12);
  t.cone(0, 7.6, 0, 9, 0.3, 9, 15187089, CLOTH, 12);
}

export function limb(t, e, n, i, r) {
  let a = e[0] - t[0],
    s = e[1] - t[1],
    o = e[2] - t[2],
    l = Math.max(1e-4, a * a + s * s + o * o),
    d = Math.sqrt(l),
    c = (l + i * i - r * r) / (2 * d),
    h = Math.sqrt(Math.max(0.001, i * i - c * c)),
    u = (a * n[0] + s * n[1] + o * n[2]) / l,
    f = n[0] - u * a,
    g = n[1] - u * s,
    b = n[2] - u * o,
    p = h / Math.max(1e-4, Math.hypot(f, g, b)),
    m = c / d;
  return [t[0] + a * m + f * p, t[1] + s * m + g * p, t[2] + o * m + b * p];
}

export function bendJoint(t, e, n, i) {
  let r = e[0] - n[0],
    a = e[1] - n[1],
    s = e[2] - n[2];
  reachPoint.set(r, a, s);
  let o = r / Math.max(1e-4, reachPoint.lengthSq());
  (handPoint.set(1 - o * r, -o * a, -o * s),
    handPoint.lengthSq() < 0.001 && handPoint.set(-s, 0, r),
    handPoint.normalize(),
    headPoint.crossVectors(handPoint, reachPoint).setLength(i));
  let l = t.clone().makeBasis(handPoint.multiplyScalar(i), reachPoint, headPoint);
  return (l.setPosition(n[0] + r * 0.5, n[1] + a * 0.5, n[2] + s * 0.5), l.premultiply(t));
}
