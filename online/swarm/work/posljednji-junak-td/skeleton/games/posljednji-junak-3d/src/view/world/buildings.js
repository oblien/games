// Cannon, bell, well, belfry, lookout, market, houses.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { BRASS, CLOTH, METAL, STONE, TAU, WATER, WOOD, place, shadeColor } from '../kit/matter.js';
import { seeded } from '../kit/original.js';
import { GOLD, IRON, PLANK, TIMBER, barrel, bonfire, crate, flagPole, lampPost, lantern } from '../kit/props.js';
import { pave, pebbles } from './bridge.js';
import { chain, loadedCart, logPile, ropeRing, sackPile } from './landmarks.js';
import { ROOF_SLATE, boulder, gateway, grassTuft, leafTree, litWindow, pineTree, rockGroup, stoneWall, tent, tiledRoof } from './scenery.js';

export function cannonFrame(t) {
  for (let e of [-1, 1]) {
    (t.block(8 * e, 6, 0, 3.99, 10, 27, 10769450, WOOD, 1),
      t.block(8 * e, 11, 3, 4.28, 4.6, 19, 9519133, WOOD, 0.6),
      t.block(8 * e, 8, -12, 5.3, 5, 3, IRON, METAL, 0.59));
    for (let n of [-9, 8])
      (t.rod([10 * e, 5.7, n], [14 * e, 5.7, n], 5.7, IRON, METAL, 5.7, 12),
        t.rod([14 * e, 5.7, n], [14.6 * e, 5.7, n], 4.7, TIMBER, WOOD, 4.82, 12),
        t.rod([14.6 * e, 5.7, n], [15.26 * e, 5.7, n], 1.94, GOLD, BRASS));
    t.block(11 * e, 13, 0, 3, 4.65, 6, CANNON_BRASS, BRASS, 0.82);
  }
  for (let e = 0; e < 4; e++) t.block(0, 4, e * 6 - 9, 19, 5, 5.9, 11559727, WOOD, 0.38);
  t.rod([-12, 13, 0], [12, 13, 0], 3.2, CANNON_IRON, METAL);
}

export function cannon(t, e, n) {
  let i = e === 3 ? 9592883 : 4802913,
    r = n ? 1.22 : 1;
  t.at(place(0, 0, 0, 0, TAU * 0.25, 0, r, 1, r), () => {
    (t.loft(
      0,
      0,
      [
        [-14, 3, 3],
        [-12, 6.23, 6.23],
        [-6, 6.11, 6.11],
        [12, 4.8, 4.8],
        [19, 4.69, 4.69],
        [24, 5.87, 5.87],
        [26, 5.65, 5.65],
        [26.4, 4.43, 4.43],
      ],
      i,
      METAL,
      14,
    ),
      t.cone(0, 26.47, 0, 3.92, 0.39, 3.68, 1117974, METAL, 14),
      t.oval(0, -15, 0, 2.6, 2.43, 2.6, CANNON_BRASS, BRASS));
    for (let [a, s] of [
      [-10, 6.6],
      [-3, 6.31],
      [12, 5.4],
      [24.14, 6.22],
    ])
      t.cone(0, a, 0, s, 1.43, s, e === 1 ? shadeColor(CANNON_BRASS, 0.87) : GOLD, BRASS, 14);
    e > 1 && t.block(0, 3, -5.55, 2.6, 6, 0.67, GOLD, BRASS, 0.3);
  });
}

export const CANNON_IRON = 2434613;
export const CANNON_BRASS = 11037494;

export function bell(t, e) {
  t.at(place(0, 0, 0, 0, 0, 0, e), () => {
    t.sculpt(
      [
        [-0.96, 0.93, 0.93],
        [-0.89, 1, 1],
        [-0.82, 1, 1],
        [-0.71, 0.87, 0.87],
        [-0.32, 0.67, 0.67],
        [0.11, 0.61, 0.61],
        [0.36, 0.49, 0.49],
        [0.54, 0.33, 0.33],
        [0.56, 0.12, 0.12],
      ],
      10055751,
      BRASS,
      19,
      void 0,
      2,
    );
    for (let [n, i] of [
      [-0.76, 0.99],
      [-0.64, 0.856],
      [0.172, 0.63],
      [0.26, 0.583],
    ])
      t.cone(0, n, 0, i, 0.049, i, GOLD, BRASS, 19);
    (t.rod([0, -1.23, 0], [0, 1.31, 0], 0.102, IRON, METAL),
      t.round(0, -1.12, 0, 0.21, 0.23, 0.21, 5457208, METAL, 9),
      t.cone(0, -0.95, 0, 0.88, 0.022, 0.86, 3548185, METAL, 16));
  });
}

export function well(t, e, n, i = HOUSE_STONE) {
  (t.cone(0, -7, 0, 24 + 5.8, 10, 24 + 5.8, shadeColor(i, 0.67), STONE, 16),
    t.cone(0, 0, 0, 25, 20, 25, 3945514, STONE, 16));
  for (let a = 0; a < 4; a++)
    for (let s = 0; s < 12; s++) {
      let o = (TAU * (s + (a % 2) * 0.5)) / 12;
      t.at(place(0, 0, 0, o), () =>
        t.block(
          0,
          a * 6.47 + 3,
          24,
          12.18,
          6.22,
          a === 3 ? 11.51 : 8.69,
          shadeColor(i, 0.77 + n() * 0.38),
          STONE,
          0.71,
        ),
      );
    }
  t.cone(0, 20.2, 0, 20.4, 0.42, 20.4, 1851719, WATER, 20);
  for (let a of [-1, 1])
    (t.block(a * 24, 40, 0, 5.19, 58, 6.6, TIMBER, WOOD, 0.79),
      t.block(a * 24, 23, 0, 6.38, 5.63, 7.44, IRON, METAL, 0.42),
      t.timber([a * 23, 48, 0], [a * 29, 65, 0], 3.61, 2.28, PLANK));
  (t.rod([-33, 51, 0], [34, 51, 0], 3.75, STALL_TIMBER, WOOD, 4.37, 9),
    t.rod([0, 51, 4], [0, 20, 4], 0.672, 11571812, CLOTH));
  for (let a = 0; a < 8; a++) t.rod([a * 1.11 - 6, 51, 0], [a * 1.11 - 5, 51, 0], 4.57, 11966307, CLOTH);
  (t.block(34, 46, 0, 2.1, 14, 2.41, IRON, METAL, 0.32),
    t.rod([34, 40, 0], [42, 40, 0], 1.19, 9856069, WOOD),
    tiledRoof(t, n, 71, 53, 14, 63, ROOF_SLATE),
    lantern(t, -24, 43, 11, e, 0.73),
    t.atPoint(5, 25, 23, 0, () => barrel(t, 13)),
    t.atPoint(13, 0, -22, 0.22, () => barrel(t, 21)));
}

export function belfry(t, e, n) {
  t.block(0, 32, 0, 56, 87, 54, 7299150, STONE, 0.92);
  for (let i = 0; i < 4; i++)
    t.at(place(0, 0, 0, (i * TAU) / 4), () => {
      (t.atPoint(0, -9, 26, 0, () => stoneWall(t, n, 58, 87, 10, 7, 11773840, 0.91)),
        t.block(0, 78, 27, 63, 7, 9.32, 11314318, STONE, 0.76),
        t.block(0, 4, 27, 62, 16, 9, 8878182, STONE, 1.42),
        t.block(0, 38, 30, 6, 21, 1, 3549469));
      for (let r of [-1, 1]) t.block(0, 38 + r * 11.3, 30, 13, 3.2, 4.1, 9667690, STONE, 0.74);
    });
  (t.atPoint(0, 82, 1, 0, () => gateway(t, n, 32, 26, 23)),
    t.block(0, 109, 0, 36, 4.11, 4.79, TIMBER, WOOD),
    t.atPoint(0, 99, 0, 0, () => bell(t, 10.73)),
    t.atPoint(0, 129, 0, 0, () => tiledRoof(t, n, 63, 43, 16, 0, ROOF_SLATE)),
    t.block(0, 156, 0, 3.04, 18, 2.3, IRON, METAL),
    t.block(0, 159, 0, 12.01, 2.27, 1.92, IRON, METAL),
    lantern(t, 12, 34, 34, e, 0.82));
  for (let i of [-1, 1]) t.block(20 * i, 39, 31, 5.76, 86, 5, 8550245, STONE, 0.94);
  t.atPoint(-15, 0, 28, 0, () => barrel(t, 24));
}

export function lookout(t, e, n, i = !0) {
  for (let r = 0; r < 4; r++)
    t.at(place(0, 0, 0, r * TAU * 0.25), () => {
      (t.timber([22, -4, 22], [18, 88, 18], 6.61, 6.61, HOUSE_TIMBER),
        t.block(0, 28, 21, 44, 4.01, 4.06, STALL_TIMBER, WOOD, 0.63),
        t.timber([-22, 3, 22], [19, 71, 19], 4.02, 4.32, STALL_TIMBER),
        t.timber([-18, 75, 20], [20, 27, 21], 3.51, 3.24, STALL_TIMBER),
        t.block(0, 68, 22, 54, 5.24, 7.11, TIMBER, WOOD, 0.43));
      for (let a = 0; a < 3; a++)
        t.block(0, 73 + 5.31 * a, 24, 51, 4.93, 3.5, shadeColor(STALL_TIMBER, 0.78 + 0.31 * n()), WOOD, 0.48);
      (t.block(20, 89, 20, 5.11, 51.7, 6, STALL_TIMBER, WOOD, 0.41),
        t.block(0, 107, 20, 57, 6, 6, TIMBER, WOOD, 0.52),
        t.block(0, 3, 21, 54, 14, 9, 7562832, STONE, 1.1));
      for (let a of [68, 83, 105]) t.rod([20, a, 25], [20, a, 26.14], 0.877, IRON, METAL);
    });
  for (let r = -3; r <= 3; r++) t.block(r * 7.16, 71, 0, 6.93, 4.1, 57, STALL_TIMBER, WOOD);
  (tiledRoof(t, n, 66, 64, 17, 109, 5654072),
    i && t.atPoint(20, 111, 20, 0.091, () => flagPole(t, 69, 10754077, 37)));
  for (let r of [-7, 7]) t.timber([r, 0, 31], [r, 75, 24], 1.86, 2.22, 10845266);
  for (let r = 0; r < 10; r++) t.block(0, r * 7.42 + 4, 31 - r * 0.69, 17, 1.81, 2.04, 8410161, WOOD);
  (t.atPoint(-21, 85, 22, 0, () => lantern(t, 1, 9, 0, e)), t.atPoint(-31, 0, 4, 0, () => barrel(t, 22)));
}

export function wallOrFence(t, e, n, i) {
  if (i) {
    stoneWall(t, n, 96, 37, 5, 18, HOUSE_STONE);
    for (let r = 0; r < 5; r++)
      t.block((r - 2) * 19, 38, 0, 18.74, 6, 21, shadeColor(12234905, 0.82 + n() * 0.27), STONE, 1.22);
    for (let r of [-39, 39]) t.block(r, 44, 0, 16, 16, 22, 9602679, STONE, 1.55);
    (t.atPoint(17, 0, 10, 0, () => barrel(t, 20)),
      t.atPoint(-21, 0, 17, 0, () => sackPile(t, n), 1.11),
      t.atPoint(-41, 40, 0, -0.27, () => flagPole(t, 76, 10688791, 35)));
  } else {
    for (let r of [-42, 0, 42])
      (t.block(r, 13, 0, 5.24, 36, 5.76, TIMBER, WOOD, 0.82), t.block(r, 27, 0, 5.74, 2.58, 6.28, IRON, METAL));
    for (let r of [11, 24]) t.block(0, r, 3, 94, 6.78, 2.75, STALL_TIMBER, WOOD, 0.37);
    (t.timber([-43, 24, 3], [0, 11, 3], 3.42, 4.55, HOUSE_TIMBER),
      t.atPoint(31, 0, 8, 0.81, () => logPile(t, n, 26)),
      t.atPoint(-16, 0, 4, -0.19, () => crate(t, 17)),
      t.atPoint(-29, 2, 9, 0.33, () => ropeRing(t, 0, 12, 0, 12, 0.88, IRON)));
  }
  (t.atPoint(44, i ? 59.64 : 37, 0, 0, () => lantern(t, 0, 0, 0, e, 0.77)),
    t.atPoint(0, 0, 13, 0, () => pebbles(t, n, 32, 107, 18)));
}

export function marketStall(t, e, n, i = 8268834) {
  for (let r of [-1, 1])
    (t.block(r * 29, 36, -16, 3.91, 81, 4.12, STALL_TIMBER, WOOD, 0.41),
      t.block(r * 29, 31, 17, 4.01, 64, 3.93, STALL_TIMBER, WOOD, 0.71),
      t.timber([r * 29, 73, -16], [r * 29, 60, 19], 2.93, 3.53, STALL_TIMBER),
      t.block(0, r === 1 ? 61 : 74, r * 17, 72, 4.61, 3.68, TIMBER, WOOD, 0.63));
  for (let r = 0; r < 9; r++) {
    let a = (o, l) => [-36 + o * 8, 68 - l * 0.351 - 2.12 * Math.cos(l * 0.06), l],
      s = r % 2 ? 12822142 : i;
    for (let o = -2; o < 2; o++)
      t.face(
        a(r, o * 11),
        a(r, (o + 1) * 11),
        a(r + 1, (o + 1) * 11),
        a(r + 1, o * 11),
        s,
        CLOTH,
        [0, 1, 0.27],
      );
    t.face(
      a(r, 22),
      [-36 + r * 8, 53, 22],
      [-28 + r * 8, 53, 22],
      a(r + 1, 22),
      shadeColor(s, 0.87),
      CLOTH,
      [0, 0, 1],
    );
  }
  t.block(0, 13, 11, 62, 23, 14, 5584676, WOOD, 1.11);
  for (let r = 0; r < 13; r++)
    t.block((r - 6) * 4.61, 12, 18, 4.41, 25, 2.37, shadeColor(STALL_TIMBER, 0.76 + n() * 0.36), WOOD, 0.41);
  t.block(0, 25, 12, 65, 3.43, 19, 9134145, WOOD, 0.61);
  for (let r = 0; r < 4; r++) {
    let a = (r - 1.5) * 14;
    t.block(a, 28, 11, 13, 4.64, 14, 10121545, WOOD, 0.44);
    for (let s = 0; s < 9; s++)
      t.round(
        a + ((s % 3) - 1) * 3.63,
        30 + n() * 2,
        11 + (Math.floor(s / 3) - 1) * 3.42,
        1.94,
        1.93,
        1.92,
        shadeColor([9778717, 8946496, 13144892, 7878429][r], 0.76 + n() * 0.37),
        CLOTH,
        6,
        3,
      );
  }
  (lantern(t, -28, 42, 21, e, 0.73),
    t.atPoint(-31, 0, 25, 0, () => sackPile(t, n)),
    t.atPoint(34, 0, 19, 0.22, () => barrel(t, 26)));
}

export function stoneHouse(t, e, n) {
  t.atPoint(0, -9, 0, 0, () => stoneWall(t, n, 87, 52, 7, 62));
  for (let i = 0; i < 10; i++)
    t.block(-44.1 + i * 9.8, 43, 0, 9.56, 5, 94, shadeColor(8409913, 0.87 + n() * 0.29), WOOD, 0.48);
  t.atPoint(0, 45, -5, 0, () => stoneWall(t, n, 85, 51, 7, 55, 11377794));
  for (let i of [-1, 1])
    (t.block(i * 37, 64, 36, 4.1, 86, 5, STALL_TIMBER, WOOD, 0.66),
      t.timber([i * 37, 49, 35], [i * 37, 22, 19], 3.89, 5.71, TIMBER),
      t.atPoint(i * 21, 75, 24, 0, () => litWindow(t, e, !0, !0)),
      t.atPoint(i * 21, 24, 32, 0, () => litWindow(t, e, !1)));
  (t.block(0, 64, 36, 86, 3.11, 5, STALL_TIMBER, WOOD, 0.39), t.block(0, 54, 36, 86, 2.71, 4, TIMBER, WOOD, 0.48));
  for (let i = -6; i <= 6; i++) t.block(6.47 * i, 54, 36, 2.55, 22.51, 2.52, STALL_TIMBER, WOOD, 0.34);
  (tiledRoof(t, n, 102, 99, 39, 97, 10240804),
    t.atPoint(31, 12, 12, 0, () => chain(t, 6, 83, 29, 12)),
    t.atPoint(22, 0, 42, 0, () => barrel(t, 36)));
}

export const HOUSE_STONE = 10457467;
export const HOUSE_TIMBER = 5850418;
export const STALL_TIMBER = 8477756;

export function specialPlace(t, e, n, i, r) {
  let { rock: a, object: s, angle: o } = n,
    { x: l, y: d, r: c } = a,
    { world: h, y: u } = t,
    f = seeded(5443 + Math.round(l * 174 + d * 971)),
    g = u(l, d),
    b = ['orchard', 'pines', 'boulders'].includes(s),
    p = r?.near(l, d, 17),
    m = Math.cos(o),
    M = Math.sin(o);
  if (
    (t.shade(l, d, c * 2.7, c * 2.43, 0.66), t.shade(l + 4, d - 6, c * 1.47, c * 1.67, 0.84), !b && !p)
  ) {
    let x = c * (s === 'gate' ? 4.43 : 3.51),
      v = c * 2.62,
      T = (A, _) => u(l + A * m + _ * M, d - A * M + _ * m);
    h.fixed((A) =>
      A.atPoint(l, 0.76, d, o, () =>
        pave(A, f, x, v, i ? 10328982 : 9273193, T, 17, !0, (_, E) => {
          let L = Math.max((Math.abs(_) * 2) / x, (Math.abs(E) * 2) / v);
          return L > 0.71 && f() < 0.2 + (L - 0.71);
        }),
      ),
    );
  }
  h.fixed((x) => {
    x.atPoint(l, g + (p ? 3.7 : 0), d, o, () => {
      switch (
        (!b &&
          s !== 'gate' &&
          s !== 'fence' &&
          s !== 'wall' &&
          (x.cone(0, -13, 0, c * 1.07, 14, c * 0.936, 6444869, STONE, 12),
          x.atPoint(0, 1.14, c * 0.79, 0.14, () => pebbles(x, f, 19, c * 2, 17))),
        s)
      ) {
        case 'pines':
          (pineTree(x, 168 + f() * 53, f, i),
            x.atPoint(-11, -5, -14, 1, () => pineTree(x, 106 + f() * 57, f, i)),
            x.atPoint(16, -2, 2, 0.82, () => pineTree(x, 77 + f() * 71, f, i)),
            x.atPoint(-19, -2, 12, 1.15, () => rockGroup(x, f, 14, 10, 0, i)));
          break;
        case 'boulders':
          (rockGroup(x, f, c, 72 + f() * 42, t.dy.grass, i),
            x.atPoint(18, 25, -3, 1.72, () => boulder(x, f, 26, 46, 31, 7695977, t.dy.grass, i)),
            x.atPoint(19, -8, 3, 0, () => pineTree(x, 117, f, i)));
          break;
        case 'orchard':
          (leafTree(x, 99 + f() * 57, f, 7238710),
            x.atPoint(15, -4, -11, 2.33, () => leafTree(x, 83 + f() * 29, f)),
            x.atPoint(7, 0, 9, 0.12, () => crate(x, 19)));
          break;
        case 'market':
          x.atPoint(0, 1, 0, 0, () => marketStall(x, e, f, f() < 0.4 ? 3359810 : 8398107), 1.11);
          break;
        case 'house':
          stoneHouse(x, e, f);
          break;
        case 'belfry':
          x.atPoint(0, 0, 0, 0, () => belfry(x, e, f), 1.16);
          break;
        case 'lookout':
          lookout(x, e, f);
          break;
        case 'well':
          well(x, e, f);
          break;
        case 'gate':
          (gateway(x, f, 60, 67, 23), x.block(0, 23, 0, 61, 61, 6, 3745817, WOOD, 0.73));
          for (let v = -5; v <= 5; v++) {
            let T = 5.34 * v,
              A = 66 + Math.sqrt(Math.max(0, 841 - T * T));
            x.block(T, A * 0.5 - 3, 3.74, 5.04, A + 6, 6, shadeColor(6306850, 0.73 + 0.43 * f()), WOOD, 0.86);
          }
          for (let v of [9, 34, 60]) x.block(0, v, 7, 58, 4.1, 2.5, 5786171, METAL, 0.41);
          for (let v of [-1, 1]) lantern(x, 35 * v, 44, 15, e);
          (x.atPoint(-37, 0, 17, 0, () => sackPile(x, f)),
            x.atPoint(29, 0, 17, 0.37, () => logPile(x, f, 24)),
            x.atPoint(-35, 68, 0, 0, () => flagPole(x, 68)));
          break;
        case 'wall':
        case 'fence':
          wallOrFence(x, e, f, s === 'wall');
          break;
        case 'convoy':
          (x.atPoint(0, 0, 0, 0, () => loadedCart(x, f), 1.18),
            x.atPoint(31, 0, 1, 0.21, () => barrel(x, 27)),
            x.atPoint(-29, 1, 18, 0.41, () => crate(x, 16)));
          break;
        case 'bonfire':
          (x.atPoint(0, 0.72, 0, 0, () => bonfire(x, e), 1.38),
            x.atPoint(-19, 0, 8, -0.54, () => logPile(x, f, 19), 0.69));
          break;
        case 'stall':
          (x.atPoint(0, 1, 0, 0, () => tent(x, e), 1.18),
            x.atPoint(19, 1, 19, 0, () => crate(x, 21)),
            x.atPoint(-23, 1, 16, 0, () => lampPost(x, e, 77)));
          break;
        case 'battery':
          x.at(place(0, 1.39, 0, 0.86, 0, 0, 1.62), () => {
            (cannonFrame(x), x.at(place(0, 14, 0, 0, -0.249), () => cannon(x, 2, !1)));
          });
          for (let v = 0; v < 7; v++)
            x.round(
              -21 + (v % 3) * 6,
              3 + (v === 6 ? 6 : 0),
              23 + Math.floor((v % 6) / 3) * 6,
              3.44,
              3.41,
              3.44,
              3617843,
              METAL,
              8,
            );
          x.atPoint(-18, 2, -22, 0.26, () => barrel(x, 29));
          break;
      }
    });
    for (let v = 0; v < (b ? 9 : 5); v++) {
      let T = f() * TAU,
        A = a.r * (0.88 + f() * 0.45),
        _ = l + A * Math.cos(T),
        E = d + A * Math.sin(T);
      if (T > 0.94 && T < 1.87 && !b) continue;
      let L = u(_, E);
      x.atPoint(_, L, E, f() * TAU, () => grassTuft(x, f, 6.43 + f() * 12.23, i ? 6908009 : t.dy.grass));
    }
  });
}
