// Small building parts and the light of electric sparks.
// Original picture code. The number above each piece is its line in the captured game.js.
import { PointLight } from 'three/webgpu';
import { view } from '../model.js';
import { shared } from './storm.js';
import { MeshBuilder, SURFACE } from './pieces.js';

// 12645
var vj = (e) => {
    let t = Math.sin(e * 127.1 + 11.7) * 43758.5453;
    return t - Math.floor(t);
  };
// 12649
var yj = 4.2;
// 12650
var bj = (e) =>
    e < 0 || e > 0.75
      ? 0
      : Math.max(
          Math.exp(-e * 22),
          e > 0.09 ? 0.75 * Math.exp(-(e - 0.09) * 15) : 0,
          e > 0.27 ? Math.exp(-(e - 0.27) * 8) : 0,
        );
// 12658
var electricLight = new PointLight(`#dbe9ff`, 0, 40, 1.8);
// 12659
var Sj = 9;
// 12660
function electricFlash(e, t, n) {
  (electricLight.position.set(e, t, n), (Sj = 0));
}
// 12663
function stepElectric(e, t) {
  let n = Math.max(0, view.stormClock),
    r = Math.floor(n / yj),
    i = view.seed + r * 17.3,
    a = vj(i) < 0.62,
    o = r * yj + vj(i + 3) * 3.4000000000000004,
    s = a ? bj(n - o) * (0.55 + vj(i + 5) * 0.6) : 0,
    c = vj(i + 7) * Math.PI * 2,
    l = 40 + vj(i + 9) * 260;
  (shared.flash.value.set(view.storm.x + Math.cos(c) * l, view.storm.z + Math.sin(c) * l, s * 2.6, 0),
    (e.intensity = t + s * 2.2),
    (Sj += view.delta),
    (electricLight.intensity = Sj < 0.7 ? 620 * bj(Sj) * (0.7 + 0.3 * Math.sin(Sj * 190)) : 0));
}
// 12677
var Tj = [0.215, 0.034, 0.024];
// 12678
var Ej = [0.42, 0.4, 0.355];
// 12679
var eM = [0.2, 0.208, 0.212];
// 12680
var tM = [0.12, 0.094, 0.07];
// 12681
var nM = [0.012, 0.011, 0.01];
// 12682
var rM = [0.16, 0.15, 0.135];
// 12683
var iM = [0.33, 0.236, 0.078];
// 12684
var aM = [0.075, 0.066, 0.06];
// 12685
var oM = [1, 0.55, 0.2];
// 12686
function sM(e, t, n, r, i, a, o, s, c, l, u = Ej) {
  e.piece(t, n, r, l);
  let d = (i, a, c, l, u, d, f) =>
    o
      ? e.box(c, l, u, t + i, n + a, r + s * u * 0.5, d, f)
      : e.box(u, l, c, t + s * u * 0.5, n + a, r + i, d, f);
  d(0, 0, i, a, 0.05, c ? oM : nM, c ? SURFACE.Lit : SURFACE.Glass);
  for (let e of [-1, 1]) d((e * (i + 0.12)) / 2, 0, 0.14, a + 0.28, 0.12, u, SURFACE.Plain);
  for (let e of [-1, 1]) d(0, (e * (a + 0.12)) / 2, i + 0.3, 0.14, 0.14, u, SURFACE.Plain);
  (d(0, 0, 0.05, a, 0.09, u, SURFACE.Plain), d(0, 0, i, 0.05, 0.09, u, SURFACE.Plain));
}
// 12697
function cM(e, t, n, r, i, a) {
  for (let o of [-1, 1])
    (e.rod([t, n, r], [t + (o * a) / 2, n, r], i, i * 0.94, 12, [0.02, 0.019, 0.018], SURFACE.Plain, !0),
      e.rod(
        [t, n, r],
        [t + o * (a / 2 + 0.02), n, r],
        i * 0.5,
        i * 0.46,
        8,
        [0.3, 0.21, 0.04],
        SURFACE.Plain,
        !0,
      ));
}
// 12711
function lM(e = !1, t = !1) {
  let n = new MeshBuilder(95),
    r = 0.68,
    i = t ? 9 : e ? 12 : 28,
    a = Array.from({ length: 5 }, () => [2 + n.random() * 6, n.random() * 6.283, n.random() * 5]),
    o = (e, t) => {
      let n = 0.8;
      for (let [r, i, o] of a) n += Math.sin(e * Math.round(r) + i + t * o) * 0.017;
      let r = Math.max(0, -Math.sin(e));
      return n * (1 - 0.13 * r ** 6) * (1 - 0.055 * Math.min(1, Math.abs(t) / 0.72) ** 8);
    },
    s = (e, t, n = 1, i = 0) => {
      let a = o(e, t) * n + i;
      return [t, r + Math.sin(e) * a, Math.cos(e) * a];
    },
    c = (e) => [iM[0] * e * 1.6, iM[1] * e * 1.4, iM[2] * e * 1.2],
    l = (e, t, r, i) => {
      let [a, o, s] = e,
        l = 0.004 + n.random() * 0.005,
        u = n.random() * 6.283,
        [d, f, p] = [Math.cos(u) * l, Math.sin(u) * l, Math.cos(u * 1.7) * l],
        [m, h, g] = [a + t[0] * r, o + t[1] * r - r * r * 0.35, s + t[2] * r];
      n.face(
        [
          [a - d, o - f, s - p, 0, 0],
          [a + d, o + f, s + p, 0.05, 0],
          [m, h, g, 0.02, r],
        ],
        c(i),
        SURFACE.Straw,
        !0,
      );
    };
  for (let a = 0; a < 3; a++) {
    let o = -0.72 + a * 0.48;
    n.piece(o + 0.24, 0.8, 0, 0.28 + a * 0.22);
    for (let t = 0; t < (e ? 1 : 2); t++)
      for (let r = 0; r < i; r++) {
        let [a, l] = [(r / i) * Math.PI * 2, ((r + 1) / i) * Math.PI * 2],
          u = e ? 0.48 : 0.24,
          [d, f] = [o + t * u, o + t * u + u],
          p = (e, t, r) => {
            let [i, a, o] = s(e, t);
            n.corner(
              i,
              a,
              o,
              0,
              Math.sin(e),
              Math.cos(e),
              r,
              e * 0.8,
              c(0.86 + 0.2 * Math.abs(Math.sin(e * 5 + t * 9))),
              SURFACE.Straw,
            );
          };
        for (let [e, t] of [
          [a, d],
          [a, f],
          [l, f],
          [a, d],
          [l, f],
          [l, d],
        ])
          p(e, t, t);
      }
    for (let l of [-1, 1]) {
      if (t && a !== l + 1) continue;
      let u = l < 0 ? o : o + 0.48,
        d = t ? [1, 1, 1, 1, 0] : e ? [1, 1, 1, 0.5, 0] : [1, 0.8, 0.56, 0.3, 0];
      for (let a = t ? 3 : e ? 2 : 0; a < 4; a++)
        for (let e = 0; e < i; e++) {
          let [o, f] = [(e / i) * Math.PI * 2, ((e + 1) / i) * Math.PI * 2],
            p = (e, n) => {
              let [, r, i] = s(e, u, d[n]),
                a = n === 0 || t ? 0 : Math.sin(n * 2.6 + e) * 0.014;
              return [u + l * a, r, i, (d[n] ?? 0) * 1.1, e * 0.8];
            },
            m = [u, r, 0, 0, o * 0.8],
            h = a === 3 ? [p(o, 3), m, p(f, 3)] : [p(o, a), p(o, a + 1), p(f, a + 1), p(f, a)];
          n.face(l < 0 ? h.reverse() : h, c(a % 2 ? 0.62 : 0.88), SURFACE.Straw);
        }
    }
  }
  if (e) return n.finish();
  for (let e = 0; e < 16; e++) {
    let t = n.random() * 6.283,
      r = n.any(0.62),
      [, i, a] = s(t, r);
    n.piece(r, i, a, e * 0.04);
    let [o, c] = [n.any(0.5), n.random() < 0.5 ? -1 : 1];
    for (let e = 0; e < 30; e++) {
      let e = t + n.any(0.24),
        [i, a] = [Math.sin(e), Math.cos(e)],
        u = 0.3 + n.random() * 0.6;
      l(
        s(e, r + n.any(0.15), 0.985),
        [o + n.any(0.45), i * u + a * c * 0.8, a * u - i * c * 0.8],
        0.16 + n.random() * 0.26,
        0.8 + n.random() * 0.6,
      );
    }
  }
  for (let e = 0; e < 3; e++) {
    let t = -0.72 + e * 0.48;
    n.piece(t + 0.24, 0.8, 0, 0.28 + e * 0.22);
    for (let r = 0; r < 80; r++) {
      let i = n.random() * 6.283,
        a = e === 1 ? 0 : e - 1,
        o = a !== 0 && r % 3 == 0;
      l(
        s(i, o ? a * 0.72 : t + n.random() * 0.48, o ? Math.sqrt(n.random()) : 0.98),
        [o ? a * 0.8 : n.any(0.6), Math.sin(i) * 0.6 + n.any(0.6), Math.cos(i) * 0.6 + n.any(0.6)],
        0.1 + n.random() * 0.2,
        0.8 + n.random() * 0.6,
      );
    }
  }
  return n.finish();
}

export { Ej, Tj, aM, cM, eM, electricFlash, electricLight, lM, nM, oM, rM, sM, stepElectric, tM };
