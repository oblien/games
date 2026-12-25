// Models of the 8 buildings and the falcon.
// From the original 3D client of "Odbrana" (MIT, (c) 2026 Stevan Bogosavljevic). Names are minified, docs/PLAN.md section "View" has the dictionary.
import { $e, $r, $t, De, Gt, Id, N, Ne, Oe, Oi, Pt, Qe, Rn, Se, Yt, Z, cn, dt, ee, fe, ie, me, pi, te, vi, zt } from './core.js';
import { Kf, So, Wh, Yh } from './figures.js';
import { Lo, fs, ia, jt, na, us } from './props.js';
import { Zd, ap, c4, f4, g4, la, p4, rp, sp } from './land.js';
var Gd, DT, lp, zd, ou, cp, pp, mp, hp, up, $T, S4, du;
function IT(i, e) {
  let t = e ? 0.36 : 1.14;
  i.at(De(0, 0, 0, 0, t), () => {
    (i.sculpt(
      [
        [-9, 1, 1],
        [-5, 3.11, 3.61],
        [0.81, 4.17, 4.01],
        [4.86, 3.46, 3.52],
        [6.21, 2.63, 2.7],
      ],
      DT,
      $e,
      10,
    ),
      i.round(0, 1.2, 1.3, 3.24, 4.5, 3.18, 14272417, $e));
    for (let s of [-1, 1])
      (i.rod([s * 1.5, -14, -2], [s * 0.9, -3, -1], 1.7, Gd, $e, 1.52),
        i.rod([s * 1.5, -13.4, -2], [s * 0.9, -12, -1.86], 1.8, 15589327, $e, 1.81),
        e && i.round(s * 2.62, -1.88, -1.06, 2.06, 6.86, 2.36, Gd, $e));
  });
  let n = Math.cos(t) * 5.6,
    r = Math.sin(t) * 6.2;
  (i.round(0, n, r, 3.35, 3.32, 3.29, Gd, $e, 9, 6),
    i.rod([0, n - 0.3, r + 1.56], [0, n - 0.56, r + 5.03], 1.61, lp, Pt, 0.43),
    i.rod([0, n - 0.5, r + 4.65], [0, n - 1.83, r + 4.39], 0.69, 2170137, me, 0.09));
  for (let s of [-1, 1])
    (i.round(s * 1.99, n + 0.22, r + 2.33, 0.82, 0.81, 0.59, 1709846, me, 6, 4),
      e &&
        (i.rod([s * 1.7, -1, 1], [s * 2, -7, 0.3], 0.67, lp, Pt, 0.48),
        i.rod([s * 2, -7, 0], [s * 2, -7, 3.2], 0.64, lp, Pt, 0.31)));
}
function UT(i) {
  i.round(6, 0.23, 0.3, 8.41, 1.58, 4.24, Gd, Oe);
  for (let e = 0; e < 8; e++) {
    let t = e / 7,
      n = 3 - 9.34 * t;
    (i.rod([6, 0, 2 - 5 * t], [23 - 10 * t, 0, n - 2.5], 1.38, te(Gd, 0.8 + 0.32 * (e % 2)), $e, 0.53),
      i.rod([16 - 5 * t, 0, n - 0.5], [19 - 7 * t, 0, n - 1.38], 1, 11180936, $e, 0.91));
  }
}
function ca(i, e, t, n, r, s, a = !0) {
  let o = De(e, t, n, r, a ? 0 : 0.12, 0.07 * Math.sin(i.time * 4), s);
  if ((i.put('falcon' + a, o, (d) => IT(d, a)), !a))
    for (let d of [-1, 1]) {
      let l = 0.68 * Math.sin(i.time * 23);
      i.put('primary', Yt(o, d * 2, 0, 1, 0, 0.07, d * l, d, 1, 1), UT);
    }
}
var au = ie(() => {
    'use strict';
    $t();
    ((Gd = 4538698), (DT = 9201988), (lp = 14719025));
  });
function fp(i, e = !1) {
  let t = Qe(735),
    n = 13,
    r = e ? 36 : 32;
  i.cone(0, -14, 0, r + 4, 17, r, 5325882, ee, 14);
  for (let s = 0; s < n; s++) {
    let a = (s * fe) / n;
    i.at(De(0, 0, 0, a), () => {
      (i.block(0, -2, r - 0.9, (fe * r) / n - 0.13, 11, 8, te(zd, 0.61 + t() * 0.51), ee, 0.87),
        i.block(0, 4, r - 1, (fe * r) / n, 5.1, 9.97, te(12626825, 0.83 + t() * 0.24), ee, 0.76));
    });
  }
  if (e) {
    i.cone(0, 1, 0, r - 1, 6, r - 1, 8681576, ee, 14);
    return;
  }
  i.cone(0, 0, 0, 27.8, 5, 27.8, 4403235, Z, 17);
  for (let s = -3; s <= 3; s++) {
    let a = 2 * Math.sqrt(729 - s * s * 52);
    i.block(0, 4, s * 7.16, a, 5, 7.14, te(7950642, 0.65 + t() * 0.39), Z, 0.42);
    for (let o of [-1, 1]) i.cone(o * (a * 0.5 - 2.67), 6.4, s * 7.16, 0.84, 0.73, 0.73, Ne, me, 6);
  }
  for (let s of [0, fe * 0.25])
    i.at(De(0, 7, 0, s), () => {
      (i.block(0, 0.2, 0, 29, 2.4, 7.83, 2890001, Z, 0.54),
        i.block(0, 1.3, 0, 27, 2.41, 6, 15910239, Se, 0.32));
    });
}
function v4(i, e, t, n, r) {
  let a = Math.ceil(n / 8.34);
  i.cone(0, -7, 0, t - 2, n + 7, t - 5.38, 6313291, ee, 12);
  for (let o = 0; o < a; o++)
    for (let d = 0; d < 12; d++) {
      let l = (fe * (d + 0.5 * (o % 2))) / 12,
        c = t - o * 0.64;
      i.at(De(0, 0, 0, l), () => {
        i.block(
          0,
          (n * (o + 0.5)) / a,
          c - 3.26,
          (c * fe) / 12 - 0.51,
          n / a - 0.27,
          7.52,
          te(o === 0 ? 8746598 : r > 1 ? 12168337 : 11049344, 0.81 + e() * 0.32),
          ee,
          0.661,
        );
      });
    }
  (i.cone(0, n - 3.61, 0, t + 1, 5.42, t + 2.2, r === 3 ? 10912848 : 6903878, ee, 12),
    i.cone(0, n + 1.37, 0, t + 2.47, 2.19, t + 2.36, zd, ee, 12));
  for (let o = 0; o < 6; o++)
    i.at(De(0, 0, 0, (fe * o) / 6), () => {
      (i.block(0, n * 0.51, t - 1.22, 4.35, n * 0.42, 3.91, 3352865, Z),
        i.block(0, n * 0.53, t + 1, 1.73, n * 0.34, 0.92, 16097854, cn),
        i.block(0, n * 0.75, t - 0.88, 9.11, 2.74, 4.87, 13351575, ee, 0.7));
    });
}
function CT(i, e, t, n) {
  i.block(0, t * 0.5, 0, 43, t, 42, 7034952, ee);
  for (let r = 0; r < 4; r++)
    i.at(De(0, 0, 0, r * fe * 0.25), () => {
      (i.atPoint(0, 0, 21, 0, () =>
        jt(i, e, 48, t, Math.max(2, Math.ceil(t / 8)), 8, n === 3 ? 12889221 : 11049608),
      ),
        i.block(0, t - 0.29, 21, 55, 5.21, 11.37, 7298119, ee, 0.73),
        i.block(0, t + 2.77, 21, 55, 3.56, 12.21, 13547420, ee, 0.61),
        t > 30 &&
          (i.block(0, t * 0.56, 25.1, 5.36, 14.07, 1.6, 3682086, Z),
          i.block(0, t * 0.56 - 6.68, 25.1, 10.1, 3.11, 4.11, zd, ee, 0.68)));
    });
}
function wT(i, e, t, n, r, s) {
  if (r === 1) return;
  let a = s === 1 ? 1 : -1;
  (i.atPoint(23, -1, 19, 0.27, () => zt(i, 12 + r * 2)),
    n !== 6 && i.atPoint(-25, 0, 18, -0.211, () => pi(i, 14)),
    Gt(i, 21, 23, 19, e, 0.71),
    r === 3 &&
      (i.atPoint(29 * a, 1, -7, 0.13, () => Rn(i, 79, s === 1 ? up : ou, 28)),
      s === 1
        ? i.atPoint(23, 1, -14, 0.248, () => la(i, t), 0.61)
        : i.atPoint(-21, 1, -7, 0.43, () => Zd(i, t, 15), 0.63)));
}
function BT(i, e, t, n) {
  let r = new $r(),
    s = Qe(e * 78 + 399);
  if (e === 0) {
    let a = pp(t, n);
    v4(i, s, 23, a, t);
    for (let o = 0; o < 10; o++)
      i.at(De(0, a + 7, 0, (o * fe) / 10), () => i.block(0, 0, 22, 9.47, 10, 7.7, zd, ee, 0.81));
    i.atPoint(0, 1, 24, 0.11, () => Gt(i, 3, 21, 0, r, 0.79));
  } else if (e === 1) {
    i.atPoint(
      0,
      0,
      -3,
      0,
      () => Lo(i, r, s, n === 1 ? 3101521 : 9844510, t > 1 ? 1 : 0),
      0.63 + 0.052 * t,
    );
    for (let a of [-1, 1]) {
      (i.rod([a * 24, 0, 19], [a * 22, 63, 19], 1.73, cp, Z),
        i.atPoint(a * 23, 37, 20, 0, () => Rn(i, 36, ou, 17)));
      for (let o = 0; o < t; o++)
        i.rod([a * (27 + o * 3), 2, 21], [a * (27 + o * 3), 36 + o * 4, 21], 0.83, dt, me);
    }
    if (n === 0)
      for (let a of [-1, 1])
        i.at(De(a * 19, 17, 24, 0.22 * a, fe * 0.248), () => {
          (i.cone(0, -1, 0, 9, 3, 8.64, Ne, Se, 10), i.cone(0, 1, 0, 7.84, 3.22, 6.99, ou, me, 12));
        });
  } else if (e === 2) {
    let a = mp(t);
    v4(i, s, 30, a, t);
    for (let o = 0; o < t + 3; o++) {
      let d = (o % 3) * 5 - 5;
      i.round(
        d,
        a + 6 + Math.floor(o / 3) * 4.77,
        -20 + (o % 3) * 2,
        2.91,
        2.96,
        2.96,
        3945524,
        me,
        8,
        4,
      );
    }
    i.atPoint(24, a, 0, 0, () => zt(i, 14));
  } else if (e === 3) {
    let a = hp(t);
    (CT(i, s, a, t),
      i.atPoint(0, a + 2, 0, 0, () => ia(i, s, 27.3, 22, 18)),
      i.block(0, a + 29, 0, 34, 4.96, 4.87, cp, Z, 0.59),
      fs(i, s, 54, 37, 13, a + 45, n === 1 ? 11946788 : us),
      i.block(0, a + 63, 0, 2, 13, 2, Ne, Se),
      i.block(0, a + 65, 0, 8.72, 2, 2, Ne, Se),
      n === 0 && i.atPoint(23, a - 14, 0, 0, () => sp(i, 6.11)));
  } else if (e === 4) {
    (i.atPoint(0, 0, 0, 0, () => p4(i, r, s, !1), 0.54 + t * 0.043),
      i.block(0, 63 + t * 6, 0, 4, 26, 4, cp, Z),
      i.block(0, 77 + t * 6, 0, 40, 4, 3.9, vi, Z, 0.61));
    for (let a = -2; a <= 2; a++) i.block(a * 7, 22, 20, 6.98, 14, 2, a % 2 ? up : 4351075, $e, 0.74);
  } else if (e === 5) {
    if ((i.atPoint(0, 0, 0, 0, () => f4(i, r, s, t === 3 ? 13548440 : zd), 0.79 + 0.053 * t), n === 1))
      for (let a = 0; a < 4; a++)
        i.round(-17 + 8 * a, 9.1 + (a % 2) * 3, 24, 6, 7, 6, 5403718, $e, 7, 4);
  } else
    e === 6
      ? (i.atPoint(0, 2, 0, 0.044, () => c4(i, r, s), 0.401 + 0.057 * t),
        n === 1 && i.atPoint(-24, 6, 23, 0, () => zt(i, 18)))
      : (i.atPoint(0, 0, -8, 0, () => g4(i, r, s, n === 1 ? up : ou), 0.781 + t * 0.064),
        n === 0 && i.atPoint(17, 0, 22, 0.24, () => la(i, s), 0.62));
  wT(i, r, s, e, t, n);
}
function gp(i, e, t) {
  let n = S4(i, e, t);
  if (e.variant === 0) return i.at(e, 7 + pp(e.level, e.fork) + 24);
  let [r, s, a] = i.at(e, 7 + mp(e.level) + 23);
  return [r + Math.sin(n) * 27, s, a + Math.cos(n) * 27];
}
var bp = ie(() => {
    'use strict';
    $t();
    Oi();
    na();
    rp();
    ap();
    Kf();
    Yh();
    au();
    ((zd = 11903620), (ou = 9971485), (cp = 7357740));
    ((pp = (i, e) => 33 + 10 * i + (e === 1 ? 8 : 0)),
      (mp = (i) => 11 + 6.71 * i),
      (hp = (i) => 21 + i * 8.7),
      (up = 2906462));
    (($T = (i) => -0.31 + 0.59 * (((i * 217) % 371) / 371)),
      (S4 = (i, e, t) => i.direction(t.x - e.x, t.y - e.y)));
    du = class {
      targets = new WeakMap();
      post(e, t, n, r) {
        let s = e.v,
          [a, o, d] = e.at(n),
          l = n.variant,
          c = n.level,
          h = n.fork;
        if (!s.visible(a, o, d, 157)) return;
        let u = $T(n.index),
          f = o + 7,
          m = N(n.kick / 0.26),
          b = De(a, f, d, u);
        if (
          (s.put('base+', De(a, o, d, u), (g) => fp(g, !0)),
          s.put('keep:' + l + '-' + c + '-' + h, b, (g) => BT(g, l, c, h)),
          l === 0 || l === 2)
        ) {
          let g = t.shots.find((M) => M.source === n),
            p = g?.enemy ?? g?.to;
          p && this.targets.set(n, { x: p.x, y: p.y });
          let L = S4(e, n, p ?? this.targets.get(n) ?? n.flag);
          if (l === 0) {
            let M = f + pp(c, h) + 4;
            for (let v = 0; v < (h === 0 ? 2 : 1); v++) {
              let A = h === 0 ? (v - 0.5) * 18 : 0;
              So(s, {
                x: a + Math.cos(L) * A,
                y: M,
                z: d - Math.sin(L) * A,
                yaw: L,
                size: 0.454,
                coat: 'gunner',
                gun: 2,
                attack: m,
                low: r,
              });
            }
          } else Wh(s, De(a, f + mp(c) + 4, d, L, 0, 0, 1.037 + c * 0.061), n.kick, c, h);
          if (m > 0.39) {
            let [M, v, A] = gp(e, n, p ?? this.targets.get(n) ?? n.flag),
              P = l === 0 ? 19 : 0,
              E = l === 0 ? 11 : 26,
              _ = M + Math.sin(L) * P,
              S = A + Math.cos(L) * P;
            (s.lamp(_, v, S, 1.64 * E),
              s.sparks.add(_, v, S, E, E * 0.84, 16757826, m * 1.14),
              r ||
                s.dust.add(
                  _ + 9 * (1 - m),
                  v + 28 * (1 - m),
                  S,
                  E * 1.31,
                  E * 0.92,
                  13945530,
                  m * 0.77,
                ));
          }
        } else if (l === 3) {
          let g = r ? 0 : Math.cos(0.29 + m * 7.18) * m * 0.79;
          (s.put('chime' + h, Yt(b, 0, hp(c) + 29, 0, 0, 0, g), (p) =>
            p.atPoint(0, -8.36, 0, 0, () => sp(p, h === 1 ? 12.9 : 10.88)),
          ),
            s.lamp(a, f + 44, d + 18, 113 + 17 * c),
            m && s.sparks.add(a, f + hp(c) + 22, d, 53, 51, 5826037, m * 0.84));
        } else if (l === 4)
          m < 0.12 &&
            (ca(s, a, f + 83 + c * 6, d, u, 0.75 + (h === 1 ? 0.39 : 0), !0),
            h === 0 && ca(s, a - 17, f + 82 + c * 6, d, u + 0.66, 0.57, !0));
        else if (l === 5)
          (s.sparks.add(a, f + 24, d + 7, 37, 19, 2153932, 0.37 + 0.21 * Math.cos(s.time * 3)),
            s.lamp(a, f + 34, d + 14, -75));
        else if (l === 6) {
          let g = 0.401 + 0.057 * c,
            p = 17;
          Id(s, a + Math.sin(u) * p, f + 21 * g, d + Math.cos(u) * p, 0.68 + c * 0.071, 99);
        }
        c > 1 && s.lamp(a + 22, f + 23, d + 17, 46);
      }
    };
  });
export { $T, BT, CT, DT, Gd, IT, S4, UT, au, bp, ca, cp, du, fp, gp, hp, lp, mp, ou, pp, up, v4, wT, zd };
