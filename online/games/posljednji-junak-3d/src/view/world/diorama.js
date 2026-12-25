// Title picture: camp scene.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { drawFighter } from '../actors/fighter.js';
import { theStage } from '../engine/stage.js';
import { STONE, WOOD, place, shadeColor } from '../kit/matter.js';
import { seeded } from '../kit/original.js';
import { FireSet, barrel, crate, drawFlame, flagPole, lampPost, signalFire } from '../kit/props.js';
import { ROOF_RED, ROOF_SLATE, boulder, cottage, grassTuft, leafTree, mountainRow, pineTree, stoneTower, stoneWall } from './scenery.js';

export class CampDiorama {
host;
fires = new FireSet();
t = 0;
constructor(e) {
  this.host = e;
}
resize(e, n) {
  if (this.host.hidden) return;
  (theStage().mount(
    this.host,
    e,
    n,
    this,
    { night: 0.83, mist: 1, portrait: !0, sun: [-0.62, 1, -0.28] },
    () => 0,
    (r) => this.backdrop(r),
  ),
    this.paint(this.t));
}
backdrop(e) {
  this.fires = new FireSet();
  let n = seeded(681),
    i = this.fires;
  (e.lightBox(40, 7, 45, 523),
    e.fixed((r) => {
      (mountainRow(r, n, -715, -365, 307), mountainRow(r, n, -474, -271, 214, !0));
      for (let a = 0; a < 38; a++)
        r.atPoint(n() * 860 - 370, -163, -242 + n() * 127, n(), () =>
          boulder(r, n, 74, 73 + n() * 67, 81, 6579571),
        );
      for (let a = 0; a < 75; a++)
        r.atPoint(n() * 804 - 370, -81, -287 + n() * 158, n(), () =>
          pineTree(r, 29 + n() * 89, n, !1, 0),
        );
    }),
    e.fixed((r) => {
      for (let a = 0; a < 36; a++)
        r.atPoint(n() * 781 - 310, -158, -80 + n() * 187, n(), () =>
          boulder(r, n, 70, 56 + n() * 67, 69, 5527130),
        );
      for (let a = 0; a < 13; a++)
        r.atPoint(83 + (a % 5) * 46 + n() * 23, -126, -148 + ((a / 5) | 0) * 31, n(), () =>
          boulder(r, n, 66, 137 + n() * 34, 53, 7828842, 5006127),
        );
      (r.atPoint(146, -5, -109, -0.38, () => stoneTower(r, i, n, !0), 0.69),
        r.atPoint(213, -21, -87, 0.39, () => stoneTower(r, i, n, !1), 0.67),
        r.atPoint(96, -11, -118, -0.4, () => stoneWall(r, n, 93, 49, 9, 24)),
        r.atPoint(181, -10, -72, 0.11, () => stoneWall(r, n, 79, 42, 8, 18)));
      for (let a = 0; a < 5; a++)
        r.block(153 + a * 14, 35, -74 - a * 1.48, 9, 10, 12, 9931383, STONE, 1);
      r.atPoint(97, 38, -116, -0.37, () => flagPole(r, 57, 12522779, 29));
      for (let a = 0; a < 3; a++)
        for (let s = 0; s < 5; s++) {
          let o = -209 + s * 59 + n() * 17,
            l = -144 + a * 56 + n() * 15;
          r.atPoint(
            o,
            -87 + n() * 22,
            l,
            n() - 0.45,
            () => cottage(r, i, n, n() > 0.45 ? ROOF_SLATE : ROOF_RED, 0),
            0.44 + n() * 0.26,
          );
        }
      for (let a = 0; a < 23; a++) {
        let s = n() * 446 - 71;
        r.atPoint(s, -78, n() * 156 - 117, n(), () => pineTree(r, 60 + n() * 83, n));
      }
    }),
    e.fixed((r) => {
      (r.at(place(105, 0, 138, -0.25), () => {
        r.block(0, -51, 80, 870, 93, 300, 7629409, STONE);
        for (let a = -4; a < 8; a++)
          for (let s = -8; s < 9; s++) {
            let o = s * 28 + (a % 2) * 14;
            r.block(
              o,
              -3.8 - n() * 0.82,
              a * 18,
              27.5,
              8,
              17.52,
              shadeColor(8681844, 0.7 + n() * 0.47),
              STONE,
              1.53,
            );
          }
        r.atPoint(0, -3, -59, 0, () => stoneWall(r, n, 470, 33, 3, 21, 9602417, 1.65));
        for (let a = -6; a <= 6; a++)
          (r.block(a * 39, 32, -59, 38.3, 7, 25, shadeColor(10654845, 0.81 + 0.25 * n()), STONE, 1.89),
            a % 2 === 0 &&
              (r.block(a * 39, 43, -59, 30, 18.66, 19, 9076589, STONE, 1.71),
              r.block(a * 39, 55, -59, 35, 7.13, 24, 10260600, STONE, 1.33)));
        for (let a = 0; a < 12; a++)
          r.atPoint(-148 + n() * 355, -2, -39 + n() * 11, n(), () => grassTuft(r, n, 5 + n() * 10));
        (r.atPoint(99, 1, 12, 0.14, () => barrel(r, 38)),
          r.atPoint(122, -1, 18, 0.14, () => crate(r, 27)),
          r.atPoint(77, -1, 25, 0.14, () => barrel(r, 21)),
          r.atPoint(127, 0, 6, -0.48, () => lampPost(r, i, 108), 1.29));
      }),
        r.atPoint(177, 0, 100, -0.04, () => flagPole(r, 151, 11932702, 65)),
        r.atPoint(21, 0, 150, 0, () => signalFire(r), 1.59),
        r.atPoint(306, -12, 108, 0, () => pineTree(r, 251, n)),
        r.atPoint(-115, -21, 274, 1, () => leafTree(r, 170, n)));
      for (let a = 0; a < 9; a++)
        r.atPoint(153 + n() * 181, 0, 185 + n() * 92, n(), () => grassTuft(r, n, 22, 4544807));
      r.rod([216, 13, 118], [233, 13, 204], 6.21, 7884847, WOOD);
    }));
}
paint(e) {
  if (this.host.hidden) return;
  let n = e - this.t;
  this.t = e;
  let i = theStage(),
    r = i.w < i.h,
    a = r ? Math.min(i.w / 268, i.h / 496) : Math.min(i.h / 311, i.w / 430),
    s = i.w / a;
  (i.start(
    e,
    (r ? 85 : 104 - s * 0.192) + Math.sin(e * 0.26) * 2,
    48,
    84,
    a,
    0.48 + Math.sin(e * 0.16) * 0.009,
  ),
    this.fires.light(i),
    drawFlame(i, 21, 39, 150, 1.72, 150),
    i.lamp(49, 104, 214, 195),
    drawFighter(i, { x: 103, y: 0, z: 161, yaw: -0.46, size: 2.03, pose: 'lookout', coat: 'vuk' }));
  for (let o = 0; o < 71; o++) {
    let l = (o * 0.718 + e * 0.138) % 1;
    i.sparks.add(
      21 + l * (109 * Math.sin(o * 384) + 59),
      43 + l * 195,
      151 + l * (45 + (o % 31)),
      0.62 + (o % 2),
      1.8,
      16750639,
      1 - l,
      -1.3,
      -0.33,
    );
  }
  i.end(n);
}
}
