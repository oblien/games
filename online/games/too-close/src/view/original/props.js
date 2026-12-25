// Barns, silos, houses, poles, fences: models, near and far, breaking apart.
// Original picture code. The number above each piece is its line in the captured game.js.
import { PROP, PROPS, TREE, propsNear } from '../../sim/props.js';
import { MeshBuilder, SURFACE, createPieceMaterial, gA, mA, stepFlight } from './pieces.js';
import { Ej, Tj, aM, cM, eM, electricFlash, lM, nM, oM, rM, sM, tM } from './prop-parts.js';
import { TREE_LOOK, aj, buildTree, cj, ij, sj, yA } from './debris.js';
import { BufferGeometry, Float32BufferAttribute, Frustum, Group, InstancedBufferAttribute, InstancedBufferGeometry, LineBasicNodeMaterial, LineSegments, Matrix4, Mesh } from 'three/webgpu';
import { ex, flatPuff, ix, puff, tx } from './cars.js';
import { heightAt } from '../../sim/fields.js';
import { shared, withAir } from './storm.js';
import { isWorthDrawing, lens } from './camera.js';
import { propBreaks, view } from '../model.js';
import { EVENT, emitEvent } from './hud.js';
import { MODE } from '../../sim/const.js';
import { byQuality } from './ring.js';

// 12831
var buildProps = {
    [PROP.Barn]: function (e = !1) {
      let t = new MeshBuilder(11, e),
        n = 7.6,
        r = 4.5,
        i = 6.9,
        a = 3.15;
      t.piece(0, 0, 0, 9);
      for (let e of [-1, 1])
        (t.box(0.3, 0.5, 15.399999999999999, e * 5, 0.12, 0, rM, SURFACE.Plain),
          t.box(10, 0.5, 0.3, 0, 0.12, e * n, rM, SURFACE.Plain));
      t.box(9.6, 0.06, n * 2 - 0.4, 0, 0.1, 0, [0.17, 0.128, 0.078], SURFACE.Straw);
      for (let e = 0; e < 9; e++) {
        let n = -3.4 + (e % 3) * 1.25,
          r = -5.4 + Math.floor(e / 3) * 1.1,
          i = 0.56 + (e % 2) * 0.86;
        t.piece(n, 0.9, r, e < 4 ? 9 : 0.75 + t.random() * 0.25).box(
          1.2,
          0.85,
          1.05,
          n,
          i,
          r,
          [0.66, 0.385, 0.095],
          SURFACE.Straw,
        );
        for (let e of [-0.33, 0.31]) t.box(0.035, 0.862, 1.062, n + e, i, r, [0.1, 0.072, 0.04]);
      }
      for (let e = 0; e <= 4; e++) {
        let i = -7.6 + 0.2 + (e / 4) * (n * 2 - 0.4);
        for (let e of [-1, 1]) {
          let n = t.random() < 0.3;
          (t
            .piece(e * 4.8, 2, i, n ? 9 : 0.72 + t.random() * 0.28)
            .box(0.24, n ? 1.5 : r, 0.24, e * 4.8, n ? 0.75 : r / 2, i, tM, SURFACE.Timber),
            t.piece(e * 4, 5.8, i, 0.62 + t.random() * 0.2),
            t.rod([e * 4.8, r, i], [e * a, 6.78, i], 0.12, 0.12, 4, tM, SURFACE.Timber),
            t.rod([e * a, 6.78, i], [0, 8.58, i], 0.12, 0.12, 4, tM, SURFACE.Timber));
        }
        t.piece(0, r, i, 0.7 + t.random() * 0.2).box(9.6, 0.24, 0.22, 0, 4.4, i, tM, SURFACE.Timber);
      }
      for (let e of [-1, 1])
        t.piece(e * a, i, 0, 0.66).box(0.18, 0.2, n * 2, e * a, 6.760000000000001, 0, tM, SURFACE.Timber);
      for (let e of [-1, 1]) {
        ij(t, [e * 5, 0.2, e * n], [e * 5, 0.2, -e * n], 1.27, () => 4.3, Tj, SURFACE.Boards, 0.42, 0.88);
        for (let n of [-5, -1.7, 1.7, 5])
          sM(t, e * 5.02, 2.5, n, 0.8, 0.9, !1, e, n === 1.7 && e > 0, 0.42 + t.random() * 0.3);
      }
      let o = (e) => {
        let t = Math.abs(e * 2 - 1) * 5;
        return (
          (t > a ? r + ((5 - t) / 1.85) * 2.4000000000000004 : i + ((a - t) / a) * 1.799999999999999) - 0.2
        );
      };
      for (let e of [-1, 1]) {
        ij(t, [-e * 5, 0.2, e * n], [e * 5, 0.2, e * n], 1, o, Tj, SURFACE.Boards, 0.36, 0.82);
        for (let o of [-1, 1])
          (t.piece(o * 5, 2.3, e * n, 0.8).box(0.2, r, 0.2, o * 5, 2.35, e * 7.63, Ej, SURFACE.Plain),
            t
              .piece(o * 4, 5.7, e * n, 0.4)
              .rod([o * 5, r, e * 7.68], [o * a, i, e * 7.68], 0.12, 0.12, 4, Ej, SURFACE.Plain),
            t
              .piece(o * 1.6, 7.8, e * n, 0.36)
              .rod([o * a, i, e * 7.68], [0, 8.7, e * 7.68], 0.12, 0.12, 4, Ej, SURFACE.Plain));
        let s = e * 7.67;
        t.piece(0, 6.3, s, 0.4).box(1.5, 1.6, 0.08, 0, 6.3, s, e > 0 ? nM : Tj, e > 0 ? SURFACE.Plain : SURFACE.Boards);
        for (let n of [-1, 1]) t.box(0.14, 1.85, 0.12, n * 0.8, 6.3, s + e * 0.03, Ej, SURFACE.Plain);
        for (let n of [-1, 1]) t.box(1.75, 0.14, 0.12, 0, 6.3 + n * 0.86, s + e * 0.03, Ej, SURFACE.Plain);
        t.piece(0, 8.2, s, 0.38).box(0.16, 0.16, 1.3, 0, 8.05, e * 8.2, tM, SURFACE.Timber);
        for (let n of [-1, 1])
          sj(
            t,
            n * (e > 0 && n > 0 ? 2.35 : 1.18),
            1.85,
            s + e * 0.05,
            2.3,
            3.3,
            e,
            Tj,
            Ej,
            0.46 + (n > 0 ? 0.12 : 0),
          );
        (t.piece(0, 3.7, s, 0.6).box(5.6, 0.16, 0.18, 0, 3.62, s + e * 0.08, [0.05, 0.045, 0.04], SURFACE.Plain),
          e > 0 && t.piece(0, 1.8, s, 0.5).box(4.5, 3.2, 0.02, 0, 1.8, s - 0.02, nM, SURFACE.Plain));
      }
      for (let e of [-1, 1])
        (aj(
          t,
          [e * 5.42, 4.18, e * 8.1],
          [e * 5.42, 4.18, -e * 8.1],
          [e * a, 6.95, e * 8.1],
          [e * a, 6.95, -e * 8.1],
          1,
          1.1,
          eM,
          SURFACE.Tin,
          0,
          0.42,
        ),
          aj(
            t,
            [e * 3.25, i, e * 8.1],
            [e * 3.25, i, -e * 8.1],
            [0, 8.75, e * 8.1],
            [0, 8.75, -e * 8.1],
            1,
            1.1,
            eM,
            SURFACE.Tin,
            0,
            0.36,
          ));
      return (
        t.piece(0, 9.299999999999999, 0, 0.02).box(1.1, 1, 1.1, 0, 9.1, 0, Ej, SURFACE.Plain),
        t.box(0.8, 0.6, 1.14, 0, 9.12, 0, [0.05, 0.045, 0.04], SURFACE.Siding),
        t.lathe(
          [
            [0.95, 9.6],
            [0.05, 10.35],
          ],
          0,
          0,
          0,
          6.283,
          4,
          eM,
          SURFACE.Rust,
        ),
        t
          .rod([0, 10.299999999999999, 0], [0, 11.1, 0], 0.03, 0.03, 4, nM)
          .box(0.04, 0.05, 1, 0, 10.899999999999999, 0, nM)
          .box(0.03, 0.26, 0.3, 0, 10.95, 0.45, nM),
        cj(t, 5, n, 96, 11, Tj, eM),
        t.finish()
      );
    },
    [PROP.Silo]: function () {
      let e = new MeshBuilder(21),
        t = 2.35;
      e.piece(0, 0, 0, 9).lathe(
        [
          [2.6, -0.4],
          [2.6, 0.45],
          [2.15, 0.46],
        ],
        0,
        0,
        0,
        6.283,
        16,
        rM,
        SURFACE.Plain,
      );
      for (let n = 0; n < 5; n++)
        for (let r = 0; r < 8; r++) {
          let i = (r / 8) * 6.2832,
            a = ((r + 1) / 8) * 6.2832,
            o = 0.4 + (n / 5) * 12,
            s = 0.4 + ((n + 1) / 5) * 12;
          (e.piece(
            Math.cos((i + a) / 2) * t,
            (o + s) / 2,
            Math.sin((i + a) / 2) * t,
            0.24 + (1 - n / 5) * 0.6 + e.random() * 0.14,
          ),
            e.lathe(
              [
                [t, o],
                [t, s + 0.02],
              ],
              0,
              0,
              i,
              a,
              3,
              eM,
              SURFACE.Tin,
            ),
            e.lathe(
              [
                [2.4, s - 0.09],
                [2.4, s + 0.03],
              ],
              0,
              0,
              i,
              a,
              3,
              [0.13, 0.13, 0.13],
              SURFACE.Rust,
            ));
        }
      let n = [];
      for (let e = 0; e <= 4; e++)
        n.push([Math.cos((e / 4) * 1.5) * 2.43, 12.4 + Math.sin((e / 4) * 1.5) * 1.7]);
      for (let t = 0; t < 6; t++) {
        let r = (t / 6) * 6.2832;
        e.piece(Math.cos(r + 0.5) * 1.4, 13.4, Math.sin(r + 0.5) * 1.4, 0.02 + t * 0.03).lathe(
          n,
          0,
          0,
          r,
          r + 1.0472,
          3,
          eM,
          SURFACE.Tin,
        );
      }
      e.piece(0, 14.1, 0, 0).rod([0, 13.9, 0], [0, 14.600000000000001, 0], 0.28, 0.2, 7, eM, SURFACE.Tin, !0);
      for (let t = 0; t < 3; t++) {
        let n = 0.5 + t * 4;
        e.piece(0, n + 2, 2.75, 0.3 + (2 - t) * 0.12).box(0.9, 4, 0.7, 0, n + 2, 2.65, eM, SURFACE.Rust);
      }
      return (cj(e, 2.6, 2.6, 5, 12, tM, eM), e.finish());
    },
    [PROP.House]: function (e = !1) {
      let t = new MeshBuilder(31, e),
        n = 3.6,
        r = 4.7;
      (t.piece(0, 0, 0, 9), t.box(7.4, 0.9, 9.6, 0, 0, 0, rM, SURFACE.Brick));
      for (let e = 0; e < 5; e++)
        t.box(0.14, 0.9 + t.random() * 1.6, 0.14, t.any(3.2), 0.9, t.any(4.3), tM, SURFACE.Timber);
      (t.piece(0, 3.1, 0, 0.8).box(n * 2 - 0.2, 0.2, r * 2 - 0.2, 0, 3.1, 0, tM, SURFACE.Timber),
        t.piece(0, 1.8, 0.5, 0.86).box(n * 2 - 0.2, 2.5, 0.12, 0, 1.75, 0.5, [0.3, 0.27, 0.2], SURFACE.Plain),
        t
          .piece(0.4, 4.4, -0.6, 0.7)
          .box(0.12, 2.2, r * 2 - 0.3, 0.4, 4.35, 0, [0.24, 0.28, 0.27], SURFACE.Plain));
      let i = [0.4, 0.385, 0.345];
      for (let e of [-1, 1]) {
        (ij(t, [e * n, 0.4, e * r], [e * n, 0.4, -e * r], 1.57, () => 5.1, i, SURFACE.Siding, 0.42, 0.88),
          ij(
            t,
            [-e * n, 0.4, e * r],
            [e * n, 0.4, e * r],
            1.2,
            (e) => 5.1 + (1 - Math.abs(e * 2 - 1)) * 2.8000000000000007,
            i,
            SURFACE.Siding,
            0.36,
            0.84,
          ));
        for (let n of [-3, 0, 3])
          for (let r of [1.9, 4.4])
            (e > 0 && r < 3 && n === 0) ||
              sM(
                t,
                e * 3.62,
                r,
                n,
                0.85,
                1.3,
                !1,
                e,
                e > 0 ? n === 3 || (r > 3 && n === -3) : n === 0 && r < 3,
                0.28 + t.random() * 0.24,
              );
        for (let n of [-1.7, 1.7])
          sM(t, n, 1.9, e * 4.72, 0.85, 1.3, !0, e, e > 0 && n < 0, 0.28 + t.random() * 0.2);
        sM(t, 0, 4.7, e * 4.72, 0.9, 1.3, !0, e, e < 0, 0.24);
        for (let i of [-1, 1])
          t.piece(e * n, 2.9, i * r, 0.44).box(0.16, 5.2, 0.16, e * n, 2.95, i * r, Ej, SURFACE.Plain);
        (aj(
          t,
          [e * 4.05, 5.2, e * 5.15],
          [e * 4.05, 5.2, -e * 5.15],
          [0, 8.360000000000001, e * 5.15],
          [0, 8.360000000000001, -e * 5.15],
          3,
          1.25,
          aM,
          SURFACE.Shingles,
          0,
          0.4,
        ),
          t.piece(e * n, 5.5, 0, 0.4).box(0.1, 0.22, 10.3, e * 4.0200000000000005, 5.14, 0, Ej, SURFACE.Plain));
        for (let r = 0; r < 5; r++)
          t.piece(e * 1.8, 6.8, -4 + r * 2, 0.5 + t.random() * 0.2).rod(
            [e * n, 5.4, -4 + r * 2],
            [0, 8.180000000000001, -4 + r * 2],
            0.07,
            0.07,
            4,
            tM,
            SURFACE.Timber,
          );
      }
      let a = 4.7;
      t.piece(a, 0.4, 0, 9)
        .box(2.2, 0.35, 7.4, a, 0.42, 0, tM, SURFACE.Timber)
        .box(0.7, 0.25, 1.6, 6.1, 0.2, 0, tM, SURFACE.Timber);
      for (let e of [-3.5, -1.2, 1.2, 3.5])
        t.piece(5.65, 1.7, e, 0.24 + t.random() * 0.2).box(0.15, 2.4, 0.15, 5.65, 1.75, e, Ej, SURFACE.Plain);
      for (let e of [-1, 1]) {
        t.piece(5.65, 1.1, e * 2.35, 0.3).box(0.07, 0.08, 2.2, 5.65, 1.4, e * 2.35, Ej, SURFACE.Plain);
        for (let n = 0; n < 7; n++) t.box(0.05, 0.75, 0.05, 5.65, 1, e * (1.4 + n * 0.3), Ej, SURFACE.Plain);
      }
      (aj(
        t,
        [6.050000000000001, 2.85, 3.9],
        [6.050000000000001, 2.85, -3.9],
        [n, 3.55, 3.9],
        [n, 3.55, -3.9],
        1,
        1.3,
        eM,
        SURFACE.Rust,
        0.02,
        0.3,
      ),
        t
          .piece(n, 1.65, 0, 0.36)
          .box(0.1, 2.15, 1, 3.65, 1.68, 0, [0.05, 0.1, 0.1], SURFACE.Plain)
          .box(0.06, 0.7, 0.55, 3.7, 2.2, 0, oM, SURFACE.Lit));
      for (let e of [-1, 1]) t.box(0.14, 2.3, 0.14, 3.66, 1.7, e * 0.58, Ej, SURFACE.Plain);
      return (
        t.piece(-1.1, 3, -1.9, 9).box(0.85, 5.4, 0.7, -1.1, 2.9, -1.9, [0.16, 0.075, 0.052], SURFACE.Brick),
        t
          .piece(-1.1, 7.4, -1.9, 0.6)
          .box(0.85, 3.7, 0.7, -1.1, 7.45, -1.9, [0.16, 0.075, 0.052], SURFACE.Brick)
          .box(1.05, 0.2, 0.9, -1.1, 9.3, -1.9, rM, SURFACE.Plain),
        cj(t, n, r, 60, 2, i, eM),
        t.finish()
      );
    },
    [PROP.Tree]: () => buildTree(TREE_LOOK.Oak, !1),
    [PROP.Pole]: function () {
      let e = new MeshBuilder(81),
        t = [0.072, 0.054, 0.04];
      (e.piece(0, 0.6, 0, 9).rod([0, -0.4, 0], [0, 1.5, 0], 0.18, 0.17, 7, t, SURFACE.Bark),
        e.piece(0, 5, 0, 0.1).rod([0, 1.4, 0], [0, 9.6, 0], 0.17, 0.12, 7, t, SURFACE.Bark, !0),
        e.box(2.6, 0.14, 0.12, 0, 8.75, 0.1, t, SURFACE.Timber));
      for (let t of [-1, 1]) e.rod([t * 0.8, 8.72, 0.16], [0, 7.95, 0.13], 0.03, 0.03, 3, [0.1, 0.1, 0.1]);
      for (let t of [-1.15, 0.6, 1.15])
        e.rod([t, 8.8, 0.1], [t, 9, 0.1], 0.055, 0.04, 6, [0.2, 0.26, 0.26], SURFACE.Plain, !0);
      return (
        e
          .piece(0.35, 7.3, 0.2, 0)
          .rod([0.36, 6.9, 0.14], [0.36, 7.8, 0.14], 0.24, 0.24, 10, [0.16, 0.165, 0.17], SURFACE.Rust, !0),
        e.finish()
      );
    },
    [PROP.Fence]: function () {
      let e = new MeshBuilder(91);
      e.piece(0, 0.7, -1.8, 0.5).rod(
        [0, -0.3, -1.8],
        [0.04, 1.28, -1.77],
        0.082,
        0.07,
        5,
        [0.13, 0.11, 0.088],
        SURFACE.Bark,
        !0,
      );
      for (let t of [0.45, 0.8, 1.13]) {
        e.piece(0, t, 0, 0.1 + e.random() * 0.4);
        let n = 0.011,
          r = [0.13, 0.105, 0.085],
          i = (e) => t - 0.045 * (1 - (e / 1.8) ** 2);
        for (let [t, a] of [
          [-1.8, 0],
          [0, 1.8],
        ])
          (e.face(
            [
              [0.08, i(t) - n, t, 0, t],
              [0.08, i(a) - n, a, 0, a],
              [0.08, i(a) + n, a, 0.1, a],
              [0.08, i(t) + n, t, 0.1, t],
            ],
            r,
            SURFACE.Plain,
            !0,
          ),
            e.face(
              [
                [0.069, i(t), t, 0, t],
                [0.091, i(t), t, 0.1, t],
                [0.091, i(a), a, 0.1, a],
                [0.069, i(a), a, 0, a],
              ],
              r,
              SURFACE.Plain,
              !0,
            ));
      }
      return e.finish();
    },
    [PROP.Bale]: lM,
    [PROP.Tower]: function () {
      let e = new MeshBuilder(71),
        t = 17.2,
        n = [0.44, 0.44, 0.42],
        r = (e, n) => {
          let r = (e / 6) * 6.2832,
            i = 4.7 - (n / t) * 1.2;
          return [Math.cos(r) * i, n, Math.sin(r) * i];
        };
      for (let i = 0; i < 6; i++) {
        let a = r(i, 0);
        e.piece(a[0], 0, a[2], 9).box(1, 0.8, 1, a[0], 0.1, a[2], rM);
        for (let a = 0; a < 3; a++) {
          let o = (a / 3) * t,
            s = ((a + 1) / 3) * t,
            c = r(i, (o + s) / 2);
          (e.piece(c[0], c[1], c[2], 0.35 + a * 0.12 + e.random() * 0.2),
            e.rod(r(i, o), r(i, s), 0.19, 0.18, 6, n, SURFACE.Plain),
            e.rod(r(i, o), r(i + 1, s), 0.04, 0.04, 3, n),
            e.rod(r(i + 1, o), r(i, s), 0.04, 0.04, 3, n),
            e.rod(r(i, s), r(i + 1, s), 0.09, 0.09, 4, n));
        }
      }
      e.piece(0, 8, 0, 0.7).rod([0, 0, 0], [0, t, 0], 0.42, 0.42, 10, n);
      let i = [
        [0.4, 15.6],
        [2.2, 16.3],
        [3.6, 17.599999999999998],
        [4.05, 19.4],
        [4.05, 22.2],
      ];
      for (let r = 0; r < 8; r++) {
        let a = (r / 8) * 6.2832,
          o = a + 0.7854;
        (e.piece(Math.cos(a + 0.39) * 3.4, 19.2, Math.sin(a + 0.39) * 3.4, 0.14 + e.random() * 0.4),
          e.lathe(i, 0, 0, a, o, 4, n, SURFACE.Tin),
          e.lathe(
            [
              [4.08, 19.9],
              [4.08, 21.099999999999998],
            ],
            0,
            0,
            a,
            o,
            4,
            Tj,
            SURFACE.Plain,
          ),
          e.lathe(
            [
              [3.6, 17.9],
              [4.85, 17.919999999999998],
              [4.85, 17.82],
              [3.6, 17.8],
            ],
            0,
            0,
            a,
            o,
            3,
            [0.15, 0.15, 0.15],
            SURFACE.Rust,
          ));
        for (let r of [1.2, 1.7])
          e.lathe(
            [
              [4.8, t + r],
              [4.8, t + r + 0.05],
            ],
            0,
            0,
            a,
            o,
            3,
            n,
            SURFACE.Plain,
          );
        e.piece(Math.cos(a + 0.39) * 2, 23.2, Math.sin(a + 0.39) * 2, 0.02 * r).lathe(
          [
            [4.3, 22.15],
            [0.3, 24.1],
          ],
          0,
          0,
          a,
          o,
          4,
          n,
          SURFACE.Rust,
        );
      }
      return (
        e
          .piece(0, 24.2, 0, 0)
          .rod([0, 23.9, 0], [0, 25, 0], 0.18, 0.12, 6, n)
          .box(0.34, 0.34, 0.34, 0, 25.1, 0, [1, 0.12, 0.05], SURFACE.Lit),
        e.finish()
      );
    },
    [PROP.Pump]: function () {
      let e = new MeshBuilder(61),
        t = 10.2,
        n = (e, n, r) => {
          let i = 1.25 - (r / t) * 1.02;
          return [e * i, r, n * i];
        },
        r = [0.13, 0.13, 0.13],
        i = [
          [1, 1],
          [1, -1],
          [-1, -1],
          [-1, 1],
        ],
        a = [0, 2.8, 5.4, 7.8, t];
      for (let o = 0; o < 4; o++) {
        let s = a[o] ?? 0,
          c = a[o + 1] ?? t;
        (e.piece(0, (s + c) / 2, 0, o === 0 ? 9 : 0.75 - o * 0.12),
          i.forEach(([t, a], o) => {
            let l = i[(o + 1) % 4] ?? i[0];
            (e.rod(n(t, a, s), n(t, a, c), 0.05, 0.045, 4, r, SURFACE.Rust),
              e.rod(n(t, a, s), n(l[0], l[1], c), 0.022, 0.022, 3, r, SURFACE.Rust),
              e.rod(n(t, a, c), n(l[0], l[1], c), 0.03, 0.03, 3, r, SURFACE.Rust));
          }));
      }
      (e
        .piece(0, 0, 0, 9)
        .rod([1.9, -0.2, 0.6], [1.9, 0.7, 0.6], 1.05, 1.05, 14, eM, SURFACE.Rust)
        .rod([1.9, 0.5, 0.6], [1.9, 0.52, 0.6], 1.02, 1.02, 14, [0.02, 0.025, 0.028], SURFACE.Glass, !0),
        e.piece(0, 10.6, 0.5, 0.06));
      for (let t = 0; t < 16; t++) {
        let n = (t / 16) * 6.2832,
          r = (e, t, r) => [Math.cos(n + t) * e, 10.6 + Math.sin(n + t) * e, 0.55 + r, e, t];
        e.face(
          [r(0.42, -0.08, 0), r(1.5, -0.13, -0.1), r(1.5, 0.13, 0.12), r(0.42, 0.12, 0.06)],
          eM,
          SURFACE.Sail,
          !0,
        );
      }
      return (
        e.piece(0, 10.6, -0.6, 0.16).rod([0, 10.6, 0.5], [0, 10.6, -1.3], 0.05, 0.03, 4, r, SURFACE.Rust),
        e.face(
          [
            [0, 10.3, -1.1, 0, 0],
            [0, 10.1, -2.3, 1, 0],
            [0, 11.1, -2.3, 1, 1],
            [0, 10.85, -1.1, 0, 1],
          ],
          [0.3, 0.06, 0.04],
          SURFACE.Tin,
          !0,
        ),
        e.finish()
      );
    },
    [PROP.Shed]: function (e = !1) {
      let t = new MeshBuilder(41, e);
      for (let e = 0; e <= 4; e++) {
        let n = -5.85 + (e / 4) * 11.7;
        (t.piece(n, 1.8, 3, t.random() < 0.4 ? 9 : 0.7).box(0.2, 3.9, 0.2, n, 1.9, 2.9, tM, SURFACE.Timber),
          t.piece(n, 1.5, -3, t.random() < 0.6 ? 9 : 0.8).box(0.2, 3, 0.2, n, 1.4, -2.88, tM, SURFACE.Timber),
          t
            .piece(n, 3.5, 0, 0.5 + t.random() * 0.2)
            .rod([n, 3.75, 3], [n, 2.95, -3], 0.09, 0.09, 4, tM, SURFACE.Timber));
      }
      ij(t, [6, 0, -3], [-6, 0, -3], 1.2, () => 2.95, eM, SURFACE.Rust, 0.3, 0.7);
      for (let e of [-1, 1])
        ij(
          t,
          [e * 6, 0, e * 3],
          [e * 6, 0, -e * 3],
          1,
          (t) => (e > 0 ? 3.75 - t * 0.8 : 2.95 + t * 0.8),
          eM,
          SURFACE.Rust,
          0.25,
          0.65,
        );
      (t.piece(0, 3.75, 3, 0.45).box(12, 0.24, 0.12, 0, 3.7, 3, tM, SURFACE.Timber),
        aj(
          t,
          [6.3, 2.85, -3.4],
          [-6.3, 2.85, -3.4],
          [6.3, 3.98, 3.6],
          [-6.3, 3.98, 3.6],
          1,
          1.05,
          eM,
          SURFACE.Tin,
          0,
          0.4,
        ));
      let n = [0.045, 0.11, 0.13];
      (t.piece(-2.6, 1, 0.4, 0.95),
        t
          .box(0.75, 0.75, 1.9, -2.6, 1.25, 1.15, n)
          .box(0.95, 0.35, 1.5, -2.6, 0.95, -0.3, [0.05, 0.05, 0.05]),
        t.box(0.78, 0.5, 0.06, -2.6, 1.22, 2.12, nM).box(1.3, 0.1, 1.3, -2.6, 2.7, -0.4, n));
      for (let e of [-1, 1]) {
        (cM(t, -2.6 + e * 0.85, 0.82, -0.45, 0.82, 0.42), cM(t, -2.6 + e * 0.62, 0.45, 1.7, 0.45, 0.26));
        for (let n of [-0.95, 0.2])
          t.rod([-2.6 + e * 0.55, 1.3, n], [-2.6 + e * 0.58, 2.7, n], 0.035, 0.035, 4, nM);
      }
      t.rod([-2.35, 1.6, 1.4], [-2.35, 2.5, 1.4], 0.05, 0.05, 6, [0.06, 0.05, 0.045], SURFACE.Rust);
      for (let [e, n] of [
        [1.2, -1.8],
        [1.95, -2],
        [1.7, -1.2],
      ])
        t.piece(e, 0.5, n, 0.85).rod(
          [e, 0, n],
          [e, 0.95, n],
          0.32,
          0.32,
          10,
          e > 1.8 ? [0.05, 0.075, 0.14] : [0.17, 0.06, 0.03],
          SURFACE.Rust,
          !0,
        );
      for (let e = 0; e < 6; e++)
        t.piece(4, 0.3, -1.4 + e * 0.24, 0.9).rod(
          [2.9, 0.14 + (e % 2) * 0.2, -1.9 + e * 0.18],
          [5.2, 0.14 + (e % 2) * 0.2, -1.9 + e * 0.18],
          0.1,
          0.09,
          5,
          tM,
          SURFACE.Timber,
          !0,
        );
      return (cj(t, 6, 3, 16, 9, tM, eM), t.finish());
    },
    [PROP.Bin]: function () {
      let e = new MeshBuilder(22),
        t = 2.9;
      e.piece(0, 0, 0, 9).lathe(
        [
          [3.1999999999999997, -0.4],
          [3.1999999999999997, 0.3],
          [0, 0.31],
        ],
        0,
        0,
        0,
        6.283,
        16,
        rM,
        SURFACE.Plain,
      );
      for (let n = 0; n < 2; n++)
        for (let r = 0; r < 8; r++) {
          let i = (r / 8) * 6.2832,
            a = 0.3 + n * 2.3;
          (e.piece(
            Math.cos(i + 0.39) * t,
            a + 1.15,
            Math.sin(i + 0.39) * t,
            0.3 + (1 - n) * 0.4 + e.random() * 0.25,
          ),
            e.lathe(
              [
                [t, a],
                [t, a + 2.32],
              ],
              0,
              0,
              i,
              i + 0.7854,
              3,
              eM,
              SURFACE.Tin,
            ));
        }
      for (let t = 0; t < 8; t++) {
        let n = (t / 8) * 6.2832;
        e.piece(Math.cos(n + 0.39) * 1.6, 5.6000000000000005, Math.sin(n + 0.39) * 1.6, 0.03 * t).lathe(
          [
            [3.08, 4.78],
            [0.35, 6.45],
          ],
          0,
          0,
          n,
          n + 0.7854,
          2,
          eM,
          SURFACE.Tin,
        );
      }
      return (
        e
          .piece(0, 6.6000000000000005, 0, 0)
          .rod([0, 6.300000000000001, 0], [0, 6.75, 0], 0.4, 0.3, 8, eM, SURFACE.Tin, !0),
        e.piece(t, 1.3, 0, 0.42).box(0.1, 1.9, 0.95, 2.92, 1.35, 0, [0.12, 0.12, 0.12], SURFACE.Rust),
        cj(e, 2.4, 2.4, 3, 9, tM, eM),
        e.finish()
      );
    },
    [PROP.Tank]: function () {
      let e = new MeshBuilder(51),
        t = [0.46, 0.45, 0.42];
      e.piece(0, 0, 0, 9);
      for (let t of [-0.9, 0.9]) e.box(0.3, 0.7, 0.9, t, 0.2, 0, rM, SURFACE.Plain);
      e.piece(0, 1, 0, 0.5);
      for (let n of [-1, 1])
        (e.rod([0, 1.05, 0], [n * 1.45, 1.05, 0], 0.56, 0.56, 12, t),
          e.rod([n * 1.45, 1.05, 0], [n * 1.72, 1.05, 0], 0.56, 0.4, 12, t),
          e.rod([n * 1.72, 1.05, 0], [n * 1.86, 1.05, 0], 0.4, 0.05, 12, t));
      return (
        e.rod([0, 1.55, 0], [0, 1.82, 0], 0.17, 0.17, 8, [0.12, 0.12, 0.12], SURFACE.Plain, !0),
        e.finish()
      );
    },
    [PROP.Wash]: function () {
      let e = new MeshBuilder(52);
      for (let t of [-1, 1])
        (e
          .piece(t * 3.2, 1, 0, 0.9)
          .rod([t * 3.2, -0.2, 0], [t * 3.2, 2.15, 0], 0.06, 0.05, 6, tM, SURFACE.Timber),
          e.box(0.08, 0.08, 1, t * 3.2, 2.1, 0, tM, SURFACE.Timber),
          e
            .piece(0, 2.05, t * 0.4, 0.6)
            .rod([-3.2, 2.08, t * 0.4], [3.2, 2.08, t * 0.4], 0.009, 0.009, 3, [0.3, 0.3, 0.3]));
      for (let [t, n, r, i, a] of [
        [-2.3, 1.3, 1.25, 0.4, [0.62, 0.6, 0.55]],
        [-0.8, 1.2, 1.3, 0.4, [0.5, 0.56, 0.6]],
        [0.55, 0.62, 0.72, 0.4, [0.42, 0.09, 0.06]],
        [1.4, 0.55, 0.95, 0.4, [0.05, 0.075, 0.15]],
        [2.3, 0.7, 0.7, 0.4, [0.6, 0.57, 0.5]],
        [-1.9, 1.5, 1.1, -0.4, [0.55, 0.45, 0.24]],
        [0.1, 0.6, 0.75, -0.4, [0.16, 0.26, 0.2]],
        [1.6, 1.4, 1.2, -0.4, [0.62, 0.6, 0.56]],
      ]) {
        let o = 2.07;
        e.piece(t, o, i, e.random() * 0.3);
        for (let s = 0; s < 4; s++)
          for (let c = 0; c < 3; c++) {
            let l = (e, a) => [t + (e / 3 - 0.5) * n, o - (a / 4) * r, i, (e / 3) * n, (a / 4) * r];
            e.face([l(c, s + 1), l(c + 1, s + 1), l(c + 1, s), l(c, s)], a, SURFACE.Cloth, !0);
          }
      }
      return e.finish();
    },
    [PROP.Elevator]: function (e = !1) {
      let t = new MeshBuilder(97, e),
        n = [0.36, 0.35, 0.32],
        r = SURFACE.Siding;
      t.piece(0, 0, 0, 9).box(11, 1.4, 11, 0, 0.3, 0, rM);
      for (let e of [-1, 1])
        (ij(t, [e * 5, 1, e * 5], [e * 5, 1, -e * 5], 2.5, () => 21, n, r, 0.3, 0.8),
          ij(t, [-e * 5, 1, e * 5], [e * 5, 1, e * 5], 2.5, () => 21, n, r, 0.3, 0.8),
          aj(
            t,
            [e * 5.4, 21.6, e * 5.4],
            [e * 5.4, 21.6, -e * 5.4],
            [e * 2, 24.4, e * 5.4],
            [e * 2, 24.4, -e * 5.4],
            1,
            1.8,
            eM,
            SURFACE.Rust,
            0,
            0.3,
          ),
          ij(t, [e * 2.2, 23.5, e * 5], [e * 2.2, 23.5, -e * 5], 2.5, () => 5.4, n, r, 0.1, 0.4),
          ij(
            t,
            [-e * 2.2, 21, e * 5],
            [e * 2.2, 21, e * 5],
            2.2,
            (e) => 7.9 + (1 - Math.abs(e * 2 - 1)) * 1.5,
            n,
            r,
            0.1,
            0.4,
          ),
          aj(
            t,
            [e * 2.6, 28.7, e * 5.3],
            [e * 2.6, 28.7, -e * 5.3],
            [0, 30.5, e * 5.3],
            [0, 30.5, -e * 5.3],
            1,
            1.8,
            eM,
            SURFACE.Rust,
            0,
            0.2,
          ),
          sM(t, 0, 26.5, e * 5.02, 1.1, 1.4, !0, e, e > 0, 0.2));
      ij(t, [9, 0, 4], [9, 0, -4], 2, () => 5, eM, SURFACE.Rust, 0.2, 0.7);
      for (let e of [-1, 1]) ij(t, [5, 0, e * 4], [9, 0, e * 4], 2, () => 5, eM, SURFACE.Rust, 0.2, 0.7);
      return (
        aj(t, [9.4, 4.9, 4.3], [9.4, 4.9, -4.3], [5, 6.6, 4.3], [5, 6.6, -4.3], 1, 1.8, eM, SURFACE.Tin, 0, 0.2),
        cj(t, 6, 6, 90, 12, n, eM),
        t.finish()
      );
    },
    [PROP.Church]: function (e = !1) {
      let t = new MeshBuilder(98, e),
        n = [0.44, 0.425, 0.385];
      t.piece(0, 0, 0, 9).box(7.4, 0.9, 13.4, 0, 0.1, 0, rM, SURFACE.Brick);
      for (let e of [-1, 1]) {
        (ij(t, [e * 3.6, 0.4, e * 6.6], [e * 3.6, 0.4, -e * 6.6], 1.7, () => 4.4, n, SURFACE.Siding, 0.3, 0.7),
          ij(
            t,
            [-e * 3.6, 0.4, e * 6.6],
            [e * 3.6, 0.4, e * 6.6],
            1.2,
            (e) => 4.4 + (1 - Math.abs(e * 2 - 1)) * 3.6,
            n,
            SURFACE.Siding,
            0.25,
            0.7,
          ),
          aj(
            t,
            [e * 4, 4.5, e * 6.9],
            [e * 4, 4.5, -e * 6.9],
            [0, 8.5, e * 6.9],
            [0, 8.5, -e * 6.9],
            2,
            1.7,
            aM,
            SURFACE.Shingles,
            0,
            0.35,
          ));
        for (let n of [-4.4, -1.5, 1.5, 4.4]) sM(t, e * 3.62, 2.8, n, 0.8, 2.2, !1, e, !0, 0.35);
        ij(
          t,
          [e * 1.35, 0, 8.6 - (e > 0 ? 0 : 2.6)],
          [e * 1.35, 0, 8.6 - (e > 0 ? 2.6 : 0)],
          1.3,
          () => 11.5,
          n,
          SURFACE.Siding,
          0.2,
          0.6,
        );
      }
      return (
        ij(t, [-1.35, 0, 8.6], [1.35, 0, 8.6], 1.35, () => 11.5, n, SURFACE.Siding, 0.2, 0.6),
        ij(t, [1.35, 8, 6], [-1.35, 8, 6], 1.35, () => 3.5, n, SURFACE.Siding, 0.2, 0.6),
        sM(t, 0, 9.8, 8.62, 0.9, 1.5, !0, 1, !1, 0.15),
        t.piece(0, 1.4, 8.6, 0.4).box(1.5, 2.6, 0.1, 0, 1.5, 8.65, [0.16, 0.03, 0.022], SURFACE.Boards),
        t.piece(0, 14.5, 7.3, 0.08).lathe(
          [
            [2.05, 11.4],
            [0.04, 18.6],
          ],
          0,
          7.3,
          0.785,
          7.068,
          4,
          aM,
          SURFACE.Shingles,
        ),
        cj(t, 3.4, 6.4, 60, 0, n, eM),
        t.finish()
      );
    },
  };
// 13685
var dM = new Frustum();
// 13686
var fM = new Matrix4();
// 13687
var pM = new Matrix4();
// 13688
function mM(e) {
  (pM.copy(e.matrixWorld).invert(),
    dM.setFromProjectionMatrix(
      fM.multiplyMatrices(e.projectionMatrix, pM),
      e.coordinateSystem,
      e.reversedDepth,
    ));
}
// 13696
function hM(e, t, n, r) {
  for (let { normal: i, constant: a } of dM.planes) if (i.x * e + i.y * t + i.z * n + a < -r) return !1;
  return !0;
}
// 13700
var gM = {
    [PROP.Barn]: 1.9,
    [PROP.Silo]: 1.5,
    [PROP.House]: 1.8,
    [PROP.Tower]: 1.4,
    [PROP.Shed]: 1.3,
    [PROP.Elevator]: 2.4,
    [PROP.Church]: 1.8,
    [PROP.Tree]: 1.1,
    [PROP.Fence]: 0.2,
    [PROP.Bale]: 0.9,
    [PROP.Pole]: 0.1,
  };
// 13713
var _M = (e) =>
    e !== PROP.Tree && e !== PROP.Pole && e !== PROP.Fence && e !== PROP.Bale && e !== PROP.Tank && e !== PROP.Wash;
// 13715
var vM = 125;
// 13716
var yM = 330;
// 13717
var bM = 170;
// 13718
var xM = 75;
// 13719
var SM = new Set([PROP.Bale, PROP.Barn, PROP.House, PROP.Shed, PROP.Elevator, PROP.Church]);
// 13720
var CM = 44;
// 13721
function wM(e) {
  let t = e.getAttribute(`pivot`),
    n = new Map(),
    { array: r } = t;
  for (let e = 0; e < t.count; e++) {
    let i = e * 4;
    if (e && r[i] === r[i - 4] && r[i + 1] === r[i - 3] && r[i + 2] === r[i - 2] && r[i + 3] === r[i - 1])
      continue;
    let a = Float32Array.of(t.getX(e), t.getY(e), t.getZ(e), t.getW(e));
    (a[3] ?? 9) <= 1 && n.set(a.join(), a);
  }
  let i = [...n.values()].sort((e, t) => (e[3] ?? 0) - (t[3] ?? 0)),
    a = Math.max(1, i.length / CM);
  return Array.from(
    { length: Math.min(i.length, CM) },
    (e, t) => i[Math.floor(t * a)] ?? new Float32Array(4),
  );
}
// 13739
var TM = (e) => (Math.random() - 0.5) * 2 * e;
// 13740
var EM = 1e9;
// 13741
var eN = 380;
// 13742
function tN(e, t, n) {
  let r = new InstancedBufferGeometry();
  r.setIndex(e.index);
  for (let t of Object.keys(e.attributes)) r.setAttribute(t, e.getAttribute(t));
  let [i, a, o] = [`stand`, `broke`, `own`].map((e) => {
    let t = new InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 4), 4);
    return (t.setUsage(ex), r.setAttribute(e, t), t);
  });
  r.instanceCount = n;
  let s = new Mesh(r, t);
  return (
    (s.frustumCulled = !1),
    (s.castShadow = !0),
    (s.receiveShadow = !0),
    { mesh: s, geometry: r, stand: i, broke: a, own: o }
  );
}
// 13759
function createProps(e, t) {
  let n = new Group(),
    r = createPieceMaterial(gA.Plain, t),
    i = createPieceMaterial(gA.Thin, t),
    a = createPieceMaterial(gA.Leafy, t),
    o = new Map(),
    s = [],
    c = [],
    l = (e, t, r, i, a) => {
      let o = { members: e, near: tN(r, t, e.length), far: i && tN(i, t, e.length), reach: a };
      return (n.add(o.near.mesh), o.far && ((o.far.mesh.castShadow = !1), n.add(o.far.mesh)), c.push(o), o);
    },
    u = (e) => PROPS.flatMap((t, n) => (t.kind === e ? [n] : []));
  for (let e of Object.keys(buildProps).map(Number)) {
    if (e === PROP.Tree) continue;
    let n = buildProps[e]();
    o.set(e, wM(n));
    let a = e === PROP.Fence,
      s = t && !a && !SM.has(e),
      c = a || s ? void 0 : t && e === PROP.Bale ? lM(!0, !0) : SM.has(e) ? buildProps[e](!0) : n,
      d = l(u(e), e === PROP.Pole ? i : r, n, c, s ? 1 / 0 : a ? yM : e === PROP.Bale ? xM : bM);
    a && (d.near.mesh.castShadow = !1);
  }
  let d = u(PROP.Tree).map((e) => ({ index: e, prop: PROPS[e] })),
    f = t ? { [TREE_LOOK.Elm]: TREE_LOOK.Oak, [TREE_LOOK.Willow]: TREE_LOOK.Cottonwood, [TREE_LOOK.Spruce]: TREE_LOOK.Cedar } : {},
    p = (e) => {
      let t = yA(e.look, e.x, e.z, e.seed);
      return f[t] ?? t;
    };
  for (let e of [TREE_LOOK.Cottonwood, TREE_LOOK.Oak, TREE_LOOK.Elm, TREE_LOOK.Cedar, TREE_LOOK.Spruce, TREE_LOOK.Willow, TREE_LOOK.Dead].filter(
    (e) => f[e] === void 0,
  ))
    l(
      d.flatMap(({ index: t, prop: n }) => (n && p(n) === e ? [t] : [])),
      a,
      buildTree(e, !1),
      buildTree(e, !0),
      vM,
    );
  let m;
  {
    let e = tN(buildTree(TREE_LOOK.Oak, !0), a, eN),
      t = 77,
      r = () => (t = (t * 16807) % 0x7fffffff) / 0x7fffffff;
    for (let t = 0; t < eN;) {
      let n = r() < 0.5,
        i = 890 + r() ** 1.4 * 1100,
        a = r() * Math.PI * 2,
        o = Math.cos(a) * i,
        s = Math.sin(a) * i,
        c = (Math.floor((n ? o : s) / 220) + (r() < 0.5 ? 0.07 : 0.5)) * 220,
        l = 6 + Math.floor(r() * 20);
      for (let i = 0; i < l && t < eN; i++, t++) {
        let a = (n ? s : o) + i * 11 + TM(3),
          l = n ? c + TM(3) : a,
          u = n ? a : c + TM(3);
        (e.stand.setXYZW(t, l, heightAt(l, u), u, r() * 6),
          e.own.setXYZW(t, 0.7 + r() * 0.35, r(), 0, 1),
          e.broke.setXYZW(t, EM, 0, 0, 0));
      }
    }
    ((e.mesh.castShadow = !1), (m = e.mesh), n.add(e.mesh));
  }
  let h = new Float32Array(PROPS.length * 4),
    g = new Uint8Array(PROPS.length),
    _ = new Float64Array(PROPS.length).fill(1 / 0),
    v = [],
    y = 0,
    b = -1,
    x = -1,
    S = PROPS.map((e, t) => ({ prop: e, index: t })).filter(({ prop: e }) => e.kind === PROP.Pole),
    C = [];
  for (let e = 1; e < S.length; e++) {
    let t = S[e - 1],
      n = S[e];
    t &&
      n &&
      t.prop.x === n.prop.x &&
      n.prop.z - t.prop.z < 100 &&
      n.prop.z > t.prop.z &&
      C.push({ a: t.index, b: n.index });
  }
  let w = new Float32BufferAttribute(new Float32Array(C.length * 3 * 8 * 2 * 3), 3),
    T = new LineSegments(new BufferGeometry(), withAir(new LineBasicNodeMaterial({ color: 328965 })));
  (T.geometry.setAttribute(`position`, w), (T.frustumCulled = !1), n.add(T));
  function E() {
    let e = 0;
    for (let { a: t, b: n } of C) {
      let r = PROPS[t],
        i = PROPS[n];
      if (!r || !i) continue;
      let a = g[t] || g[n];
      for (let t of [-1.15, 0.6, 1.15])
        for (let n = 0; n < 8; n++)
          for (let o of [n, n + 1]) {
            let n = o / 8,
              s = 4 * n * (1 - n) * 1.5;
            w.setXYZ(e++, r.x + t, a ? -50 : r.y + (i.y - r.y) * n + 9 - s, r.z + (i.z - r.z) * n);
          }
    }
    w.needsUpdate = !0;
  }
  let D = new Float32Array(PROPS.length * 4),
    O = new Float32Array(PROPS.length * 4);
  PROPS.forEach((e, t) => {
    (D.set([e.x, e.y - 0.05, e.z, e.yaw], t * 4),
      O.set([e.size, e.seed, e.look * 0.45, gM[e.kind] ?? 0.6], t * 4));
  });
  let k = new Int32Array(PROPS.length).fill(-1),
    A = new Uint8Array(PROPS.length),
    j = new Uint8Array(PROPS.length);
  c.forEach(({ members: e }, t) => e.forEach((e) => (j[e] = t)));
  function ee(e, t, n) {
    let r = e.stand.array,
      i = e.own.array,
      a = e.broke.array;
    for (let e = 0, o = t * 4, s = n * 4; e < 4; e++, o++, s++)
      ((r[o] = D[s] ?? 0), (i[o] = O[s] ?? 0), (a[o] = h[s] ?? 0));
    k[n] = t;
  }
  let te = (e, t) => {
      ((e.geometry.instanceCount = t), (e.mesh.visible = t > 0));
      for (let n of [e.stand, e.broke, e.own])
        (n.clearUpdateRanges(), n.addUpdateRange(0, t * 4), (n.needsUpdate = t > 0));
    },
    ne = 1,
    M = 1,
    re = 1 / 0,
    N = ({ far: e, reach: t }) => (e || t === 1 / 0 ? t * ne : Math.min(t, re * 0.3)),
    ie = { x: 1 / 0, y: 0, z: 0, ax: 0, ay: 0, az: 0, fov: 0 },
    ae = c.length;
  function oe(e) {
    let { x: t, y: n, z: r } = e.position,
      i = e.matrixWorld.elements,
      a = (i[8] ?? 0) * ie.ax + (i[9] ?? 0) * ie.ay + (i[10] ?? 0) * ie.az,
      o = Math.hypot(t - ie.x, n - ie.y, r - ie.z),
      s = Math.abs(e.fov - ie.fov);
    return o > 12 || a < 0.996 || s > 6 ? 2 : +(o > 5 || a < 0.9988 || s > 2);
  }
  function se(e, t) {
    let { x: n, y: r, z: i } = e.position;
    if (ae >= c.length || t) {
      let t = e.matrixWorld.elements;
      (Object.assign(ie, { x: n, y: r, z: i, ax: t[8] ?? 0, ay: t[9] ?? 0, az: t[10] ?? 0, fov: e.fov }),
        (ae = 0));
    }
    mM(e);
    for (let e = t ? 1 / 0 : PROPS.length / 4; ae < c.length && e > 0; ae++) {
      let t = c[ae];
      if (!t) continue;
      let { members: r, near: a, far: o } = t,
        s = N(t);
      e -= r.length;
      let l = a.mesh.castShadow ? 55 : 0,
        u = 0,
        d = 0;
      for (let e of r) {
        let t = D[e * 4] ?? 0,
          r = D[e * 4 + 1] ?? 0,
          c = D[e * 4 + 2] ?? 0,
          f = Math.abs(t - n),
          p = Math.abs(c - i),
          m = f < s && p < s;
        if (((k[e] = -1), (!m && !o) || f > re || p > re)) continue;
        let g = ix.value - (h[e * 4] ?? EM),
          _ = g > -1 && g < 16,
          v = 18 + (f + p) * 0.09 + (m ? l : 0);
        (_ || hM(t, r + 8, c, v)) && ((A[e] = +!!m), m ? ee(a, u++, e) : o && ee(o, d++, e));
      }
      (te(a, u), o && te(o, d));
    }
  }
  function ce(e) {
    let t = c[j[e] ?? 0],
      n = lens.camera?.position;
    if (!t || !n) return;
    let r = k[e] ?? -1;
    if (r >= 0) {
      let { broke: n } = A[e] || !t.far ? t.near : t.far;
      for (let t = 0; t < 4; t++) n.array[r * 4 + t] = h[e * 4 + t] ?? 0;
      tx(n, r * 4, 4);
      return;
    }
    let i = N(t),
      a = Math.abs((D[e * 4] ?? 0) - n.x) < i && Math.abs((D[e * 4 + 2] ?? 0) - n.z) < i,
      o = a ? t.near : t.far;
    if (!o) return;
    let s = o.mesh.visible ? o.geometry.instanceCount : 0;
    ((A[e] = +!!a), ee(o, s, e), te(o, s + 1));
  }
  function le(e) {
    let t = PROPS[e],
      n = lens.camera?.position;
    if (!t || !n) return [0, 0];
    let r = shared.foot.value.x - n.x,
      i = shared.foot.value.y - n.z,
      a = Math.hypot(r, i) || 1,
      o = ((t.x - n.x) * r + (t.z - n.z) * i) / a,
      s = ((t.x - n.x) * -i + (t.z - n.z) * r) / a;
    if (a > 130 || o < 0 || o > a || Math.abs(s) > 16) return [0, 0];
    let c = (s < 0 ? -30 : 30) * (1 - Math.abs(s) / 20);
    return [(-i / a) * c, (r / a) * c];
  }
  function ue(t) {
    ((b = t), g.fill(0));
    for (let e = 0; e < PROPS.length; e++) h.set([EM, 0, 0, 0], e * 4);
    ((ie.x = 1 / 0),
      (_ = propBreaks(b, 180)),
      (v = [..._.keys()].filter((e) => _[e] !== 1 / 0).sort((e, t) => (_[e] ?? 0) - (_[t] ?? 0))),
      (y = 0),
      e.clear(),
      (s.length = 0),
      E());
  }
  function de(t, n, r, i, a) {
    let c = PROPS[t];
    if (
      !c ||
      g[t] ||
      ((g[t] = 1),
      (function (e, t, n, r, i) {
        let [a, o] = i ? le(e) : [0, 0];
        (h.set([t, n + a, r + o, +!!i], e * 4), ce(e));
      })(t, a ? ix.value - 60 : ix.value, r * 0.55, i * 0.55, n),
      c.kind === PROP.Pole && E(),
      a)
    )
      return;
    let { x: l, y: u, z: d, size: f } = c,
      p = Math.cos(c.yaw),
      m = Math.sin(c.yaw),
      _ = n ? 7 : 0.55,
      v = (t, a, o, s, c, h, g, v = 0) => {
        let y = (t * p + o * m) * f,
          b = (-t * m + o * p) * f,
          x = Math.hypot(y, b) || 1,
          S = 0.75 + Math.random() * 0.5;
        e.tear(
          l + y,
          u + a * f,
          d + b,
          n ? (y / x) * _ + TM(4) : r * _ * (0.5 + Math.random() * 0.7) + TM(4),
          n ? 5 + Math.random() * 9 : 4 + Math.random() * 5,
          n ? (b / x) * _ + TM(4) : i * _ * (0.5 + Math.random() * 0.7) + TM(4),
          s,
          c,
          h,
          g[0] * S,
          g[1] * S,
          g[2] * S,
          n,
          v,
          a * f,
        );
      },
      y = [0.17, 0.176, 0.18],
      b = [0.12, 0.09, 0.065],
      x = [0.36, 0.25, 0.1],
      S = (e = !1) => emitEvent({ kind: EVENT.Broke, isSeen: isWorthDrawing(l, u + 4, d), seat: -1, by: -1, prop: c, isWall: e });
    (c.kind === PROP.Tree || c.kind === PROP.Pole) && S();
    let C = (e, t, n, r) => {
        for (let i = 0; i < e * M; i++) {
          let e = Math.random() * Math.PI * 2;
          puff(
            l + TM(t),
            u + Math.random() * n,
            d + TM(r),
            Math.cos(e) * 8,
            2 + Math.random() * 4,
            Math.sin(e) * 8,
            1.8 + Math.random() * 1.4,
            4.2,
            0.4,
            0.25,
            1.1,
          );
        }
      },
      w = (t, a, h, g = 1) => {
        let _ = gM[c.kind] ?? 1,
          v = shared.foot.value.x - l,
          y = shared.foot.value.y - d,
          x = Math.hypot(v, y) || 1,
          [S, C] = n ? [(y / x) * 11 + (v / x) * 3, (-v / x) * 11 + (y / x) * 3] : [r * 0.35, i * 0.35];
        for (let [r = 0, i = 0, a = 0, h = 0] of o.get(c.kind) ?? []) {
          let o = l + (r * p + a * m) * f,
            c = u + i * f,
            v = d + (-r * m + a * p) * f,
            y = h * _;
          for (let r = 0; r < 9 * M; r++) {
            let r = t[Math.floor(Math.random() * t.length)] ?? b,
              i = 0.7 + Math.random() * 0.6,
              a = n && Math.random() < 0.4;
            e.tear(
              o + TM(0.7),
              c + TM(0.6),
              v + TM(0.7),
              S * (0.4 + Math.random() * 0.8) + TM(5),
              1 + Math.random() * 7,
              C * (0.4 + Math.random() * 0.8) + TM(5),
              0.03 + Math.random() ** 2 * 0.09,
              0.016 + Math.random() * 0.02,
              0.28 + Math.random() ** 2 * 1.2,
              r[0] * i,
              r[1] * i,
              r[2] * i,
              a,
              y + Math.random() * 0.12,
              Math.max(0, c - u),
            );
          }
          s.push({
            at: ix.value + y,
            blow: () => {
              for (let e = 0; e < 3 * M; e++)
                puff(
                  o + TM(1.2),
                  c + TM(0.8),
                  v + TM(1.2),
                  S * 0.7 + TM(5),
                  0.5 + Math.random() * 3.5,
                  C * 0.7 + TM(5),
                  1.3 + Math.random() * 1.5,
                  2.2 + Math.random() * 2.2,
                  0.36 * g,
                  0.36,
                  1.45,
                );
            },
          });
        }
        for (let e = 0; e < 3; e++)
          s.push({
            at: ix.value + _ * (0.55 + e * 0.24),
            blow: () => {
              for (let e = 0; e < 12 * M; e++) {
                let e = Math.random() * Math.PI * 2,
                  [t, n] = [Math.cos(e), Math.sin(e)];
                puff(
                  l + t * a * 0.8,
                  u + 0.5 + Math.random() * 1.4,
                  d + n * h * 0.8,
                  t * 9 + S * 0.3,
                  0.4 + Math.random() * 1.6,
                  n * 9 + C * 0.3,
                  2.4 + Math.random() * 2,
                  4.4 + Math.random() * 2.4,
                  0.34 * g,
                  0.26,
                  1.25,
                );
              }
            },
          });
        s.sort((e, t) => e.at - t.at);
      },
      T = [0.56, 0.4, 0.23],
      D = [0.2, 0.034, 0.024],
      O = [0.4, 0.385, 0.345],
      k = c.look > 0;
    switch (c.kind) {
      case PROP.Barn:
        w(k ? [T, b, b] : [T, D, D, b], 5, 7);
        for (let e = 0; e < 18; e++)
          v(TM(4), Math.random() * 4, TM(6), 0.07, 0.03, 0.4 + Math.random() * 0.4, x, Math.random() * 1.4);
        (C(24, 5, 6, 7), S(!0));
        break;
      case PROP.Silo:
      case PROP.Bin:
        (w([y, x, x], 2.4, 2.4, 0.8), C(9, 2, 8, 2), S());
        break;
      case PROP.House:
      case PROP.Church:
        w([T, O, O, b], 4, 5);
        for (let e = 0; e < 16; e++)
          v(
            TM(3.4),
            5.5 + Math.random() * 2,
            TM(4.6),
            0.3,
            0.025,
            0.42,
            [0.06, 0.054, 0.05],
            Math.random() * 0.9,
          );
        (C(16, 4, 5, 4), S(!0));
        break;
      case PROP.Elevator:
        (w([T, O, b], 6, 6, 1.3), C(30, 6, 24, 6), S(!0));
        break;
      case PROP.Shed:
        (w([b, y], 5, 3, 0.7), C(9, 5, 3, 3), S());
        break;
      case PROP.Tower:
        for (let e = 0; e < 90; e++) {
          let e = Math.random() * 6.3,
            t = 3 + Math.random() * 11;
          puff(
            l + TM(3),
            u + 14 + Math.random() * 9,
            d + TM(3),
            Math.cos(e) * t,
            -2 - Math.random() * 9,
            Math.sin(e) * t,
            1.5 + Math.random() * 1.2,
            3.2,
            0.5,
            1,
            1.9,
          );
        }
        S();
        break;
      case PROP.Pump:
      case PROP.Tank:
      case PROP.Wash:
        break;
      case PROP.Tree:
        for (let e = 0; e < 4; e++)
          v(
            TM(1.6),
            2 + Math.random() * 5,
            TM(1.6),
            0.05,
            0.04,
            0.4 + Math.random() * 0.8,
            b,
            Math.random() * 0.4,
          );
        if (c.look !== TREE.Dead)
          for (let e = 0; e < 18; e++)
            v(
              TM(3.6),
              3 + Math.random() * 6,
              TM(3.6),
              0.13,
              0.012,
              0.16 + Math.random() * 0.08,
              e % 3 ? [0.07, 0.078, 0.03] : [0.16, 0.12, 0.045],
              Math.random() * 0.6,
            );
        break;
      case PROP.Pole:
        (electricFlash(l, u + 8.2, d),
          flatPuff(l, u + 8.4, d, 0, 0, 0, 0.22, 9, 1.6, 6.5, 8),
          flatPuff(l + TM(0.6), u + 8.2, d, 0, 0, 0, 0.5, 4, 1.2, 5, 6));
        for (let e = 0; e < 60; e++)
          flatPuff(l + TM(1), u + 8.7, d, TM(6), Math.random() * 5, TM(6), 0.5 + Math.random() * 0.5, 1, 3, 5, 8);
        break;
      case PROP.Fence:
        puff(l, u + 0.5, d, r * 0.3, 1, i * 0.3, 0.9, 1.6, 0.35);
        break;
      case PROP.Bale:
        for (let e = 0; e < 26; e++)
          v(
            TM(0.7),
            0.2 + Math.random() * 1.3,
            TM(0.7),
            0.03 + Math.random() ** 3 * 0.2,
            0.03,
            0.3 + Math.random() * 0.6,
            x,
          );
        for (let e = 0; e < 7; e++)
          puff(
            l + TM(0.6),
            u + 0.8,
            d + TM(0.6),
            r * 0.4 + TM(3),
            1.6 + Math.random() * 2,
            i * 0.4 + TM(3),
            1.3,
            2.2,
            0.42,
            0,
            1.9,
          );
    }
  }
  return {
    object: n,
    setLevel(e, t, n) {
      ((e !== ne || n !== re) && (ie.x = 1 / 0), ([ne, M, re] = [e, t, n]), m && (m.visible = re > 890));
    },
    update() {
      (view.mine && mA.value.copy(view.mine.position).setY(view.mine.position.y + 1),
        (function () {
          let { camera: e } = lens;
        })(),
        stepFlight(view.delta));
      let t = view.stormClock;
      (view.seed !== b || (t < x - 5 && t >= 0)) && ue(view.seed);
      let n = t > x + 1.5;
      for (x = t; y < v.length && (_[v[y] ?? 0] ?? 1 / 0) <= t;) {
        let e = v[y++];
        e !== void 0 && de(e, !0, 0, 0, n);
      }
      for (; s[0] && s[0].at <= ix.value;) s.shift()?.blow();
      for (let e of view.cars)
        e.mode !== MODE.Lifted &&
          propsNear(e.position.x, e.position.z, (t) => {
            let n = PROPS[t];
            n &&
              !g[t] &&
              (Math.hypot(n.x - e.position.x, n.z - e.position.z) > n.reach * n.size + 1.2 ||
                e.position.y - n.y > (_M(n.kind) ? 6 : 1.4) ||
                de(t, !1, e.velocity.x, e.velocity.z, !1));
          });
      let { camera: r } = lens,
        i = r ? oe(r) : 0;
      (r && (i > 0 || ae < c.length) && se(r, i > 1), e.flush());
    },
  };
}
// 14273
var rN = byQuality(27e3, 9600);

export { createProps, hM, mM, rN };
