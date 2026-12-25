// Gait, sword strokes and the articulated people (draw one with So), weapons, cannon.
// From the original 3D client of "Odbrana" (MIT, (c) 2026 Stevan Bogosavljevic). Names are minified, docs/PLAN.md section "View" has the dictionary.
import { Vector3 as $ } from 'three';
import { $e, $t, Br, Bt, De, E3, Gt, N, Ne, Nt, Oe, Oi, Pt, Qe, R3, Se, Ut, Vh, Yt, Z, co, dt, ee, et, fe, ie, me, pe, pi, rn, te, vi, wd, yt, zt } from './core.js';
import { fs, hs, jh, jt, na } from './props.js';
const En = () => {}; // set-up of removed modules
var kd, Fi, Fd, Xf, Xh, k3, vo, kr, ps, Ji, Vd, ra, J3, sa, aa, Mo, oa, zh, K3, e4, da, ms, Of, fT, gT, xo, bT, Wf;
function Zh(i, e, t) {
  let n = rn(i, 1),
    r = pe(0.57, 0.309, t),
    s = e * r * 0.5;
  if (n <= r) return { along: s - n * e, lift: 0, flex: 0, air: 0 };
  let a = (n - r) / (1 - r),
    o = Math.sin(Math.PI * a);
  return {
    along: e * (et(a) - (n - r)) - s,
    lift: o * o * (pe(5.6, 13.9, t) + Math.cos(Math.PI * a) * (3.6 + 5.7 * t)),
    flex:
      o * (0.45 + 0.53 * t + Math.cos(Math.PI * a) * 0.83) -
      0.38 * Math.sin(Math.PI * et((a - 0.63) / 0.37)),
    air: o,
  };
}
function Gh(i, e, t) {
  if (!i) return new Xh().advance(e, t);
  let n = k3.get(i);
  return (n || k3.set(i, (n = new Xh())), n.advance(e, t));
}
function F3(i, e, t, n = 0, r = 0, s = 0) {
  let a = N(i),
    o = N(e, 0.2, 0.82),
    d = a < o ? a / o : 1 + (a - o) / (1 - o),
    l = t === 2,
    c = t === 3,
    h = t === 4,
    u = l ? -1 : 1,
    f = et(d / (h ? 0.74 : l ? 0.795 : 0.69)),
    m = et((d - 1.202) / 0.798),
    b = pe(f, et((d - 0.28) / 0.72), r) * (1 - m),
    g = (a - o) / Math.min(0.319, o * 0.874, (1 - o) * 0.83),
    p = 1 - et(Math.abs(g) * 0.856),
    L = et(0.5 * (g + 1.228)),
    M = 2 * et(0.5 * (g + 1.084)) - 1,
    v = 2 * et(0.5 * (g + 1)) - 1,
    A = 1 - M * M,
    P = u * (L - 0.564) * (c ? 1.05 : h ? 0.65 : 0.94),
    E = h ? 1 - p : 0,
    _ = et((g - 0.08) / 0.92),
    S = et(-g / 0.96),
    x = {
      power: b,
      twist: P * b,
      tilt: b * ((c ? 0.235 : h ? 0.253 : 0.155) * p + (L - 0.48) * 0.111),
      roll: u * b * (0.071 - M * 0.078),
      shift: b * (p * (h ? 6.2 : c ? 5 : 3.7) + (L - 0.62) * 2.6),
      lower: b * (1.66 + (c ? 3.05 : 1.26) * p),
      x: h ? -2.83 - 6.3 * E : -6.4 + 1.94 * p + M * u * (c ? 6.2 : 7.87),
      y: h
        ? 16.8 - 7.72 * E
        : 18.22 - M * (l ? 4.8 : c ? 11.2 : 7.4) + 0.97 * A - 2.1 * _ - (l ? 6.4 : c ? 0 : 2.6) * S,
      z: h ? 22.3 - 9.42 * E : 14.95 + A * 6.77 + (l ? 0.81 : 0) * _,
      yaw: h ? -0.201 * E : u * v * (c ? 0.58 : l ? 0.914 : 1.072),
      pitch: h ? 1.683 - 0.51 * E : 1.605 + v * (c ? 1.085 - 0.435 * v : l ? 0.73 - 0.63 * _ : 0.58),
      edge: h ? 0.89 - 0.44 * E : u * (c ? 0.324 : 1.01 + 0.064 * p - 0.105 * _),
      elbow: h
        ? -1.57
        : l
          ? 2.05 - 1.04 * S + 0.24 * _
          : c
            ? -2.18 + 0.78 * S
            : -1.92 + 1.03 * S + 0.12 * _,
      trail: et((g + 1.03) / 0.77) * (1 - et((g - 0.27) / 0.62)),
    },
    I = s * p;
  if (((x.shift *= 1 - 0.78 * I), (x.z -= 9.8 * I), (x.x -= 0.87 * I), n > 0)) {
    let C = n * p;
    ((x.shift *= 1 - C),
      (x.tilt *= 1 - C),
      (x.twist = pe(x.twist, -u * 0.18, C)),
      (x.x = pe(x.x, l ? -0.48 : -9.34, C)),
      (x.y = pe(x.y, 16.22, C)),
      (x.z = pe(x.z, 11.64 - 5.4 * s, C)),
      (x.yaw = pe(x.yaw, u * 0.43, C)),
      (x.pitch = pe(x.pitch, 1.42, C)),
      (x.elbow = pe(x.elbow, u * -1.25, C)));
  }
  return x;
}
var Jd = ie(() => {
    'use strict';
    Ut();
    ((kd = (i, e) => Math.atan2(Math.sin(e - i), Math.cos(e - i))),
      (Fi = (i, e) => 1 - Math.exp(-i * e)),
      (Fd = class {
        last = new WeakMap();
        fraction = 1;
        capture(e) {
          let t = this.last.get(e);
          (t || this.last.set(e, (t = { x: e.x, y: e.y })),
            (t.x = e.x),
            (t.y = e.y),
            (t.vx = e.vx),
            (t.vy = e.vy));
        }
        at(e) {
          let t = this.last.get(e);
          return t && this.fraction < 1 && (t.x - e.x) ** 2 + (t.y - e.y) ** 2 < 48 ** 2
            ? { x: pe(t.x, e.x, this.fraction), y: pe(t.y, e.y, this.fraction) }
            : e;
        }
        velocity(e) {
          let t = this.last.get(e);
          return {
            vx: pe(t?.vx ?? e.vx, e.vx, this.fraction),
            vy: pe(t?.vy ?? e.vy, e.vy, this.fraction),
          };
        }
      }));
    ((Xf = F3(0, 0.37, 1)),
      (Xh = class {
        phase = 0;
        length = 43;
        activity = 0;
        run = 0;
        travel = 0;
        yaw = 0;
        stride = 0;
        bank = 0;
        brace = 0;
        inside = 0;
        hurt = 0;
        lunge = 0;
        drive = 0;
        across = 0;
        kick = 0;
        strike = Xf;
        cut = Xf;
        lastCut = -1 / 0;
        hold = 0;
        check = 0;
        pivot = 0;
        time = -1 / 0;
        x = 0;
        z = 0;
        advance(e, t) {
          let n = e.size ?? 1,
            r = e.x - this.x,
            s = e.z - this.z,
            a = Math.hypot(r, s) / n,
            o = this.time === this.lastCut,
            d = t - this.time,
            l = d > 0.24 || d < 0 || a > 133;
          ((this.time = t), (this.x = e.x), (this.z = e.z));
          let c = e.pace ?? 0,
            h = !!e.checked,
            u = e.range !== void 0 ? N((46 - e.range) / 20) : !l && e.attack && o ? this.inside : 0;
          if (
            ((this.inside = l ? u : pe(this.inside, u, Fi(28, d))),
            (l || e.gun) && ((this.lastCut = -1 / 0), (this.pivot = 0)),
            !e.gun && e.attack !== void 0 && e.attack > 0)
          )
            ((l || !o) && (this.pivot = l ? 0 : et((Math.abs(kd(this.yaw, e.yaw)) - 0.62) / 1.51)),
              (this.check = l ? Number(h) : pe(this.check, h ? 1 : 0, Fi(h ? 29 : 16, d))),
              (this.cut = F3(
                1 - e.attack,
                e.contact ?? 0.37,
                e.beat ?? 1,
                this.check,
                this.pivot,
                this.inside,
              )),
              (this.lastCut = t),
              (this.strike = this.cut));
          else if (t - this.lastCut < 0.105 && this.cut.power > 0.02) {
            let S = 1 - et((t - this.lastCut) / 0.105),
              x = this.cut;
            this.strike = {
              ...x,
              power: x.power * S,
              tilt: x.tilt * S,
              twist: x.twist * S,
              roll: x.roll * S,
              shift: x.shift * S,
              lower: x.lower * S,
              trail: 0,
            };
          } else ((this.check = 0), (this.strike = Xf));
          if (l)
            return (
              (this.yaw = e.yaw),
              (this.stride = e.stride ?? e.yaw),
              (this.activity = et(c * 2)),
              (this.run = et((c - 0.3) / 0.7)),
              (this.length = pe(43, 92, this.run)),
              (this.travel = (e.travel ?? 0) / n),
              (this.phase = rn(this.travel / this.length + (e.offset ?? 0), 1)),
              (this.bank = this.drive = 0),
              (this.across = e.across ? 1 : 0),
              (this.kick = e.gun && e.attack ? e.attack : 0),
              (this.hurt = e.stagger ?? 0),
              (this.hold = this.brace = e.guard ? 1 : 0),
              (this.lunge = e.dash || e.charging ? 1 : 0),
              this
            );
          if (d <= 0) return this;
          let f = a / d,
            m = a > 0.005 ? Math.atan2(r, s) : this.stride,
            b = e.dash || e.charging,
            g = kd(this.yaw, e.yaw),
            p = e.guard ? 33 : e.attack ? 35 + 20 * this.pivot : b ? 26 : e.player ? 19 : 14,
            L = (e.guard ? 21 : e.attack ? 25 + 8 * this.pivot : b ? 23 : e.player ? 17 : 12) * d,
            M = N(g * Fi(p, d), -L, L);
          ((this.yaw += M),
            (this.bank = pe(this.bank, N((M / d) * 0.064, -1, 1), Fi(12, d))),
            (this.stride += kd(this.stride, m) * Fi(30, d)));
          let v = et((f - 57) / 98),
            A = et(f / 30);
          ((this.run = pe(this.run, v, Fi(13, d))),
            (this.activity = pe(this.activity, A, Fi(A > this.activity ? 22 : 15, d))));
          let P = pe(37 + 9 * N(f / 63), 84 + 15 * N((f - 145) / 97), this.run);
          ((this.length = pe(this.length, P, Fi(18, d))),
            (this.phase = rn(this.phase + Math.min(a / this.length, d * (b ? 1.42 : 2.55)), 1)),
            (this.travel += a),
            (this.lunge = pe(this.lunge, b ? 1 : 0, Fi(b ? 29 : 18, d))),
            (this.hold = pe(this.hold, e.guard ? 1 : 0, Fi(e.guard ? 34 : 21, d))),
            (this.brace = pe(this.brace, this.hold, Fi(e.guard ? 37 : 24, d))),
            (this.across = pe(this.across, e.across ? 1 : 0, Fi(e.across ? 19 : 13, d))));
          let E = e.gun ? (e.attack ?? 0) : 0;
          this.kick = pe(this.kick, E, Fi(E > this.kick ? 46 : 24, d));
          let _ = e.stagger ?? 0;
          return (
            (this.hurt = pe(this.hurt, _, Fi(_ > this.hurt ? 35 : 21, d))),
            (this.drive = pe(this.drive, N((f - 87) / 116), Fi(11, d))),
            this
          );
        }
      }),
      (k3 = new WeakMap()));
  });
function fn(i, e, t) {
  let n = 1 + 0.042 * Math.sin(8 * e + t * 0.48) + 0.039 * Math.sin(5 * e - t * 0.41);
  ((i[0] *= n), (i[2] *= n));
}
function V3(i, e, t) {
  let n = aa(e),
    r = !sa(e),
    a = e === 'novak' || e === 'chief' ? 7430486 : n ? 4400412 : 2957341,
    o = n ? 13538154 : J3,
    d = t ? 24 : 10;
  (i.sculpt(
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
    Pt,
    d,
    (l, c, h) => {
      (h > 0 && h < 9 && l[2] > 0 && (l[2] += 0.57 * Math.sin(c) * Math.abs(Math.cos(c))),
        n && (l[0] *= 0.935));
    },
  ),
    i.sculpt(
      [
        [-1.99, 0.55, 0.4, 0, 4.25, 0.72],
        [-1.69, 0.69, 0.75, 0, 4.52],
        [-1.38, 0.59, 0.72, 0, 4.58, 1.12],
        [-0.32, 0.37, 0.48, 0, 4.22, 1.09],
        [0.71, 0.41, 0.38, 0, 4.11],
      ],
      o,
      Pt,
      t ? 12 : 6,
    ),
    i.sculpt(
      [
        [-4.38, 1.76, 2.82, 0, -1.53],
        [-2.8, 3.47, 3.68, 0, -1.55],
        [-0.82, 3.89, 4.09, 0, -1.32],
        [2.87, 4.03, 4.16, 0, -0.89],
        [4.46, 3.27, 3.57, 0, -0.53],
      ],
      a,
      Nt,
      d,
      fn,
    ));
  for (let l of Mo)
    if (
      (i.round(l * 3.54, -0.81, 0.03, 0.64, 1.15, 0.65, o, Pt, 7, 4),
      i.at(De(l * 1.614, -0.191, 3.94, l * 0.29, 0, l * 0.123), () => {
        (t &&
          (i.round(0, -0.013, 0, 0.977, 0.412, 0.345, 15916224, Pt),
          i.round(-0.1 * l, 0, 0.29, 0.376, 0.364, 0.173, 4467492, Nt),
          i.round(-0.097 * l, -0.042, 0.424, 0.254, 0.281, 0.113, 1448225, Nt, 8, 4),
          i.round(0.024, 0.083, 0.52, 0.096, 0.103, 0.065, 16774120, Pt, 6, 3),
          i.rod([-l * 0.85, 0.09, 0.26], [l * 0.07, 0.276, 0.32], 0.07, a, Nt, 0.108),
          i.rod([l * 0.07, 0.276, 0.32], [l * 0.99, 0.12, 0.14], 0.106, a, Nt, 0.036),
          i.rod([-0.72, 0.24, 0.23], [0.57, 0.32, 0.32], 0.057, 2628375, Nt)),
          i.rod([-l * 1.08, 0.47, 0.28], [l * 0.24, 0.77, 0.19], 0.226, a, Nt, 0.303),
          i.rod([l * 0.24, 0.73, 0.12], [l * 1.39, 0.49, -0.27], 0.226, a, Nt, 0.06));
      }),
      t &&
        (i.round(l * 0.49, -1.77, 4.19, 0.451, 0.28, 0.458, o, Pt),
        i.round(l * 0.49, -1.941, 4.47, 0.149, 0.089, 0.145, 7092517, Pt, 6, 3),
        i.round(l * 3.91, -0.83, 0.31, 0.17, 0.72, 0.407, 9522995, Pt, 7, 4)),
      i.rod([l * 3.41, 2.47, 1.94], [l * 3.25, -1.74, 1.75], 0.78, a, Nt, 0.31, 8),
      n)
    )
      (i.rod([l * 3.42, 1.88, 2.51], [l * 3.22, -4.71, 2.02], 0.52, a, Nt, 0.29),
        i.round(l * 3.71, -2.29, 0.64, 0.238, 0.611, 0.294, Ne, Se, 6, 4));
    else
      for (let c = 0; c < (t ? 4 : 1); c++) {
        let h = c * 0.085;
        (i.rod(
          [l * 0.12, -2.13 + h, 4.38],
          [l * 1.57, -2.45 + h, 4.45],
          0.35,
          te(a, 1 + c * 0.09),
          Nt,
          0.416,
        ),
          i.rod(
            [l * 1.51, -2.45 + h, 4.45],
            [l * (3.78 - c * 0.18), -3.98 + h * 3.3, 3.2],
            0.423,
            te(a, 1 + c * 0.09),
            Nt,
            0.064,
          ));
      }
  if (n)
    for (let l = 0; l < 9; l++)
      i.round(
        0.91 * Math.sin(l * 2.9),
        -1.29 - l * 1.82,
        -4.61 - l * 0.21,
        1.7 - l * 0.083,
        1.73,
        1.57,
        te(a, 0.89 + 0.22 * (l % 2)),
        Nt,
        8,
        4,
      );
  else if (
    (i.sculpt(
      [
        [-5.48, 1.15, 1.34, 0, 2.01, 0.69],
        [-4.88, 2.44, 2.92, 0, 1.43],
        [-4.09, 3, 3.97, 0, 0.42, 1.1],
        [-2.04, 3.53, 3.82, 0, -0.13, 1.21],
        [-0.82, 3.46, 2.93, 0, -0.12, 1.03],
      ],
      a,
      Nt,
      d,
      (l, c, h) => {
        ((l[1] -= Math.max(0, Math.sin(c)) * Math.min(h * 0.37, 1.34)), fn(l, c, h));
      },
    ),
    t)
  )
    for (let l = 0; l < 19; l++) {
      let c = 0.22 + l * 0.146;
      i.rod(
        [Math.cos(c) * 3.13, -2.54 - 0.74 * Math.sin(c), Math.sin(c) * 3.88],
        [Math.cos(c) * 2.08, -4.54 - Math.abs(Math.sin(c)) * 1.04, Math.sin(c) * 2.72 + 1.28],
        0.39,
        te(a, 0.86 + (0.35 * ((l * 4) % 9)) / 8),
        Nt,
        0.07,
      );
    }
  (i.round(0, -2.97, 4.18, 1.09, 0.267, 0.219, n ? 9520429 : 9655097, Pt),
    i.rod([-1.1, -2.84, 4.39], [1.1, -2.84, 4.39], 0.069, 5645589, Pt),
    i.at(De(0, 2.07, -0.29, 0, -0.081, n ? 0.128 : -0.079), () => {
      if (r)
        (i.sculpt(
          [
            [0, 4.3, 4.87, 0, 0, 0.8],
            [0.39, 4.43, 5.07],
            [4.68, 3.49, 4.1, 0, 0, 1.12],
            [5.12, 3.24, 3.72],
          ],
          ps,
          $e,
          d,
        ),
          i.rod([0, 5.3, 0], [2.83, 5.6, -2.89], 0.248, Vd, $e, 0.37),
          i.rod([2.83, 5.6, -2.9], [4.07, 0.37, -3.11], 0.427, Vd, $e, 0.83),
          e === 'chief' &&
            i.sculpt(
              [
                [0.21, 4.51, 5.15],
                [0.96, 4.42, 5.12],
              ],
              kr,
              Se,
              d,
            ));
      else if (
        (i.sculpt(
          [
            [-0.15, 4.04, 4.87, 0, 0, 0.63],
            [0.17, 4.42, 5.12],
            [2.56, 4.48, 5.04, 0, 0, 1.15],
            [3.11, 4.18, 4.75],
          ],
          2169883,
          $e,
          d,
        ),
        i.sculpt(
          [
            [2.92, 4.27, 4.82],
            [3.25, 4.11, 4.67],
            [3.42, 2.93, 3.11],
          ],
          ps,
          $e,
          d,
        ),
        t)
      ) {
        for (let l of [2.85, 3.29])
          for (let c = 0; c < 12; c++) {
            let h = 0.55 + c * 0.18,
              u = h + 0.18;
            i.rod(
              [Math.cos(h) * l, 3.423, Math.sin(h) * l],
              [Math.cos(u) * l, 3.423, Math.sin(u) * l],
              0.089,
              kr,
              Se,
            );
          }
        (i.block(0.53, 3.46, 0.37, 1.87, 0.11, 0.283, kr, Se),
          i.block(0.53, 3.46, 0.42, 0.29, 0.11, 2.1, kr, Se));
      }
    }));
}
function Q3(i, e, t) {
  let n = vo[e],
    r = !sa(e),
    s = t ? 24 : 10;
  i.sculpt(
    [
      [-7.81, 4.53, 3.18, 0, 0.18, 0.86],
      [-5.03, 7.83, 4.99],
      [-3.19, 8.29, 5.96],
      [0.69, 8.15, 5.24],
    ],
    r ? 2699584 : Vd,
    $e,
    t ? 15 : 9,
    fn,
  );
  let a = r ? 9512483 : 6696482;
  (i.sculpt(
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
    n,
    $e,
    s,
    (l, c, h) => {
      let u = 1 + 0.024 * Math.sin(c * 8 + h * 0.66) + 0.015 * Math.sin(c * 12 - h);
      ((l[2] *= u), l[2] > 0 && (l[1] -= 0.33 * Math.sin(c)));
    },
  ),
    i.sculpt(
      [
        [19.8, 3.41, 3.08],
        [22.89, 2.76, 2.48, 0, 0.48],
        [26.87, 2.49, 2.53, 0, 1.03],
      ],
      oa(e),
      Pt,
      12,
    ),
    i.sculpt(
      [
        [20.77, 4.05, 4.16],
        [21.57, 4.13, 4.12, 0, 0.03],
        [23.42, 3.37, 3.35, 0, 0.39],
      ],
      r ? ps : ra,
      $e,
      s,
      fn,
    ));
  let o = r ? 1649988 : ra,
    d = [
      [3.87, 1.05, 4.97],
      [9, 1.56, 5.44],
      [14.82, 2.78, 6.08],
      [18.21, 3.21, 5.17],
      [20.21, 3.71, 4.31],
      [22.08, 2.91, 3.63],
    ];
  for (let l = 1; l < d.length; l++) {
    let [c, h, u] = d[l - 1],
      [f, m, b] = d[l];
    for (let g of Mo) {
      let p = [g * h, c, u],
        L = [g * m, f, b];
      (i.face([0, c, u + 0.42], p, L, [0, f, b + 0.42], te(o, g < 0 ? 1 : 0.91), $e, [
        g * 0.26,
        0.1,
        1,
      ]),
        i.rod(p, L, 0.279, r ? Ne : kr, Se),
        t &&
          (i.rod([g * (h + 0.64), c, u - 0.13], [g * (m + 0.64), f, b - 0.13], 0.108, Ne, Se),
          i.rod([g * h * 0.53, c, u + 0.29], [g * m * 0.53, f, b + 0.29], 0.116, te(o, 0.75), $e)));
    }
  }
  (i.sculpt(
    [
      [-2.47, 8.61, 6.02, 0, 0, 0.76],
      [-1.61, 8.91, 6.11],
      [1.1, 8.63, 6.05, 0, 0, 0.84],
      [2.03, 8.34, 5.97],
      [3.09, 8.01, 5.81, 0, 0, 0.76],
      [4.59, 7.54, 5.54],
      [4.86, 7.26, 5.22],
    ],
    a,
    $e,
    s,
    (l, c, h) => {
      l[1] += 0.5 * Math.sin(2 * c + h * 0.66);
    },
  ),
    i.sculpt(
      [
        [-0.59, 8.95, 6.3],
        [2.42, 8.46, 6.25],
      ],
      Ji,
      Oe,
      s,
    ),
    i.block(0, 0.92, 6.39, 3.18, 2.38, 0.42, Ne, Se, 0.28),
    i.block(0, 0.92, 6.64, 2.44, 1.68, 0.26, 5386266, Oe, 0.11),
    i.rod([-1, 0.91, 6.94], [1.52, 0.91, 6.94], 0.17, kr, Se));
  for (let l of Mo) {
    if (t) {
      for (let c = 0; c < 7; c++) {
        let h = 6.18 + c * 1.85,
          u = 1.73 + c * 0.39,
          f = 5.06 + 0.72 * Math.sin(c * 0.44),
          m = c / 7;
        (i.rod([l * u, h, f], [l * (5.61 + 1.9 * m), h + 0.72, 3.67], 0.154, kr, Se),
          i.round(l * u, h, f + 0.114, 0.307, 0.321, 0.237, Ne, Se, 7, 4),
          i.rod(
            [l * (u + 0.24), h - 0.32, f - 0.05],
            [l * (4.83 + 2.15 * m), h + 0.06, 3.81],
            0.092,
            10970918,
            Se,
          ));
      }
      for (let c = 0; c < 5; c++) {
        let h = 0.36 + c * 0.174;
        i.rod(
          [l * 8.7 * Math.sin(h), -0.38, 6.49 * Math.cos(h)],
          [l * 8.57 * Math.sin(h), 1.88, 6.58 * Math.cos(h)],
          0.312,
          Ne,
          Se,
          0.363,
        );
      }
      i.rod([l * 6.19, 20.59, -2.85], [l * 6.46, 20.59, 3.04], 0.37, r ? Ne : 7419166, r ? Se : Oe);
    }
    i.at(De(l * 8.08, -0.84, 2.11, l * 1.06, 0, -0.22 * l), () => {
      (i.block(0, 0, 0, 4.79, 4.84, 2.98, 4859929, Oe, 0.61),
        i.block(0, 0.81, 1.12, 4.98, 2.43, 1.32, 7749671, Oe, 0.44),
        i.round(0, 0.17, 1.89, 0.41, 0.43, 0.31, Ne, Se, 6, 4));
    });
  }
  if (r) {
    for (let l of Mo)
      i.timber([6.31, 20.26, l * 3.93], [-5.92, 0.64, l * 6.07], 2, 0.56, 12559748, $e);
    (i.block(1.41, 11.38, -6.27, 11.04, 11.48, 4.06, 5649438, Oe, 1.31),
      i.rod([-5.4, 16.4, -8.44], [7.54, 16.4, -8.44], 2.03, 9863273, $e));
    for (let l of Mo) i.block(1.56 + l * 3.72, 12, -8.58, 0.98, 12.44, 0.63, Ji, Oe);
  } else {
    for (let l of Mo) i.rod([l * 5.28, 20.27, -3.99], [l * 1.56, 4.41, -5.01], 0.29, Ne, Se);
    (i.rod([6.16, 1.44, 5.29], [10.37, -14.81, -5.32], 1.27, 5581598, Oe, 0.67),
      i.rod([5.38, 6.62, 7.43], [6.1, 1.41, 5.38], 0.83, 11900781, Oe, 0.72),
      i.rod([5.96, 2.07, 5.5], [6.41, 0.76, 4.93], 1.5, Ne, Se, 1.46));
  }
}
function N3(i, e) {
  let t = e === 'vuk' ? 7347224 : te(vo[e], 0.7),
    n = (r, s) => {
      let a = r / 10 - 1,
        o = s / 12;
      return [
        a * (7.96 + o * 4.87) + Math.sin(o * 4.2),
        -o * (26.71 + 3.52 * a) + 0.34 * Math.sin(17 * a) * o,
        -(1.27 + 3.7 * o) -
          1.48 * Math.cos(a * 11 + o) -
          0.68 * Math.sin(19 * a - o * 3) +
          a * a * 2.72,
      ];
    };
  for (let r = 0; r < 20; r++)
    for (let s = 0; s < 12; s++)
      if (
        (i.face(
          n(r, s),
          n(r, s + 1),
          n(r + 1, s + 1),
          n(r + 1, s),
          te(t, 0.81 + 0.18 * Math.sin(r * 1.08) + 0.12 * Math.cos(s * 0.3)),
          co,
        ),
        s === 11 || s === 10)
      ) {
        let a = s + (s === 10 ? 0.72 : 0.63);
        i.face(n(r, a), n(r, a + 0.131), n(r + 1, a + 0.131), n(r + 1, a), 10186047, co);
      }
}
function Zf(i, e) {
  if (!e) Vh(i);
  else {
    let t = e === 1 ? 15.76 : 41.02;
    (i.rod([0, -3.77, -2.76], [0, 1, 3.66], 1.02, Ji, Z, 0.93),
      i.rod([0, 1, 0], [0, 1, t * 0.68], 1.33, 7946531, Z, 0.92),
      e === 2 &&
        (i.rod([0, -0.84, -13.17], [0, 1, 0], 2.12, Ji, Z, 1.08),
        i.block(0, -0.81, -13.21, 2.85, 5.51, 0.92, dt, me, 0.28)),
      i.rod([0, 2.1, -1], [0, 2.1, t], 0.922, 6315356, me, 0.704, 9),
      i.rod([0, 2.1, t - 3], [0, 2.1, t - 2.36], 0.88, Ne, Se),
      i.block(0, 3.09, 0.45, 1.18, 1.68, 2.61, Ne, Se, 0.277));
    for (let n = 0; n < 4; n++)
      i.rod([0, 1.63, n * t * 0.192], [0, 1.63, n * t * 0.192 + 0.62], 1.49, Ne, Se);
  }
}
var Gf = ie(() => {
    'use strict';
    wd();
    $t();
    Oi();
    ((vo = {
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
    }),
      (kr = 16171882),
      (ps = 14163498),
      (Ji = 7485215),
      (Vd = 1980517),
      (ra = 14996914),
      (J3 = 13533266),
      (sa = (i) => !['line', 'guard', 'runner', 'chief', 'doctor'].includes(i)),
      (aa = (i) => i === 'jela' || i === 'soko'),
      (Mo = [-1, 1]));
    oa = (i) => (aa(i) ? 13274213 : J3);
  });
function j3(i, e) {
  let t = sa(e),
    n = e === 'chief' || e === 'novak' ? 6641225 : 2957341;
  (i.sculpt(
    [
      [-4.47, 1.86, 2.53, 0, 1.3, 0.8],
      [-1.54, 3.71, 4.16],
      [0.27, 3.64, 4.21, 0, 0.02, 0.89],
      [2.7, 3.44, 4.12],
    ],
    oa(e),
    Pt,
    8,
  ),
    i.sculpt(
      [
        [-3.67, 2.89, 3.09, 0, -1.18],
        [-0.7, 3.83, 3.66, 0, -1.48],
        [3.29, 3.77, 3.73, 0, -1.18],
      ],
      n,
      Nt,
      7,
    ),
    i.sculpt(
      [
        [-5.91, 1.38, 2.13, 0, 2.15],
        [-4.14, 3.07, 3.98, 0, 0.39],
        [-1.84, 3.69, 3.31, 0, 0.28],
      ],
      n,
      Nt,
      7,
      fn,
    ),
    i.cone(0, -2.13, 4.21, 0.79, 2.57, 0.29, oa(e), Pt, 5));
  for (let r of [-1, 1])
    (i.rod([r * 0.28, 0.32, 4.12], [r * 3.09, 0.58, 2.59], 0.312, n, Nt, 0.42, 4),
      i.rod([0, -2.23, 4.61], [r * 3.66, -3.91, 3.2], 0.57, n, Nt, 0.22, 4));
  t
    ? (i.sculpt(
        [
          [1.84, 4.39, 5.02],
          [5.32, 4.44, 5.03],
        ],
        2365468,
        $e,
        9,
      ),
      i.sculpt(
        [
          [5.21, 4.38, 4.96],
          [5.66, 4.05, 4.75],
        ],
        ps,
        $e,
        9,
      ))
    : (i.sculpt(
        [
          [1.73, 4.42, 5.21],
          [2.96, 4.33, 5.01, 0, 0, 1.16],
          [6.78, 3.55, 4.2, 0, -0.49],
        ],
        ps,
        $e,
        9,
      ),
      i.rod([1.36, 6.74, -1.83], [4.46, 2.27, -2.97], 0.38, 1581882, $e, 0.82, 4),
      e === 'chief' && i.cone(0, 2.14, 0, 4.99, 0.96, 4.89, kr, Se, 9, 0));
}
function X3(i, e) {
  let t = sa(e),
    n = vo[e];
  (i.sculpt(
    [
      [-5.8, 8.39, 5.47, 0, 0, 0.78],
      [4, 6.91, 5.02],
      [14.9, 9.07, 5.71, 0, 0.29, 1.1],
      [19, 9.31, 5.08],
      [22, 4, 3.81],
    ],
    n,
    $e,
    9,
    fn,
  ),
    i.sculpt(
      [
        [20.2, 4.11, 4.13],
        [23.97, 3.39, 3.32],
        [26, 2.8, 2.74, 0, 1.07],
      ],
      t ? ra : ps,
      $e,
      7,
    ),
    i.sculpt(
      [
        [-2.52, 8.69, 6.37, 0, 0, 0.79],
        [1.2, 8.43, 6.18],
        [4.39, 7.52, 5.62],
      ],
      t ? 6435617 : ps,
      $e,
      9,
    ),
    i.block(0, 0.72, 6.17, 3.61, 2.41, 0.69, Ne, Se));
  for (let r of [-1, 1])
    (i.rod([r * 3.71, 20.81, 4], [r * 2.39, 13.16, 6.2], 0.41, Ne, Se, 0.34, 4),
      i.rod([r * 2.39, 13.16, 6.2], [r * 0.61, 4.11, 5.13], 0.31, Ne, Se, 0.24, 4),
      i.block(r * 8.02, 0.23, 1.42, 3.46, 4.72, 3.43, Ji, Oe),
      t || i.timber([6.31, 20.26, r * 3.93], [-5.92, 0.64, r * 6.07], 2.13, 0.59, 12559748, $e));
  if (!t) {
    (i.block(1.26, 11.11, -6.94, 11.11, 11.9, 4.72, 6437665, Oe, 0.93),
      i.rod([-5.29, 17, -8.41], [7.62, 17, -8.41], 2.06, 9862761, $e, 1.96, 6));
    for (let r of [-1, 1]) i.block(1.26 + r * 3.73, 12, -9.2, 1.23, 12.4, 0.86, Ji, Oe);
  }
}
function Z3(i, e) {
  i.sculpt(
    [
      [-0.53, 3.03, 3.06],
      [-0.453, 4.22, 4.21],
      [-0.391, 3.69, 3.61, 0, 0, 0.82],
      [-0.12, 4.74, 4.78],
      [0.57, 4.06, 4.14],
    ],
    e,
    $e,
    7,
    fn,
  );
}
function G3(i, e) {
  (i.sculpt(
    [
      [-0.49, 1.88, 2.15],
      [-0.32, 2.01, 2.03],
      [0.12, 2.89, 3.15, 0, -0.44],
      [0.537, 2.62, 2.91],
    ],
    e ? 11641745 : 4796709,
    e ? $e : Oe,
    7,
  ),
    i.cone(0, 0.32, -0.28, 3.22, 0.11, 3.26, Ji, Oe, 7, 0));
}
function z3(i) {
  i.sculpt(
    [
      [-2.74, 2.18, 4.66, 0, 2.06, 0.73],
      [-1.36, 2.31, 4.52, 0, 2.11],
      [0.81, 1.81, 2.22],
    ],
    Ji,
    Oe,
    7,
  );
}
function O3(i, e) {
  (i.sculpt(
    [
      [-0.58, 1.89, 2.18],
      [-0.29, 2.61, 2.49],
      [0.51, 3.4, 3.6],
      [0.731, 2.1, 2.19],
    ],
    e,
    $e,
    7,
  ),
    i.cone(0, 0.36, 0, 3.59, 0.063, 3.62, Ne, Se, 7, 0));
}
function Y3(i, e) {
  (i.sculpt(
    [
      [-0.27, 1.91, 1.92],
      [0.27, 2.68, 2.53],
      [0.56, 2.39, 2.47],
    ],
    e,
    $e,
    7,
  ),
    i.cone(0, -0.47, 0, 1.91, 0.36, 2.44, Ji, Oe, 7),
    i.cone(0, -0.21, 0, 2.48, 0.08, 2.5, Ne, Se, 7, 0));
}
function zf(i, e) {
  if (!e) Vh(i, !0);
  else {
    let t = e === 1 ? 15.7 : 41;
    (i.rod([0, -3.21, -3.2], [0, 1.3, 3.66], 1.14, Ji, Z, 1, 5),
      i.rod([0, 0.41, e === 2 ? -14 : 0], [0, 1, t * 0.67], 1.83, 9389603, Z, 1.02, 5),
      i.rod([0, 2.12, -1], [0, 2.12, t], 1.08, dt, me, 0.91, 6),
      i.block(0, 3.04, 1, 1.61, 1.92, 2.56, Ne, Se));
  }
}
var W3 = ie(() => {
  'use strict';
  wd();
  $t();
  Gf();
  Oi();
});
function rT(i) {
  (i.sculpt(
    [
      [-2.79, 1.97, 4.02, 0, 1.72],
      [-2.56, 2.24, 4.65, 0, 2.02],
      [-1.98, 2.21, 4.79, 0, 2.09],
    ],
    3745058,
    Oe,
    12,
  ),
    i.sculpt(
      [
        [-2.11, 2.21, 4.61, 0, 2.07],
        [-1.23, 2.24, 4.55, 0, 2.22, 1.13],
        [-0.77, 2.02, 4.31, 0, 2.08],
        [0.16, 1.89, 2.68, 0, 0.61],
        [1.21, 1.71, 2.16],
      ],
      Ji,
      Oe,
      12,
    ));
  for (let e = 0; e < 3; e++)
    i.rod(
      [-1.51, 0.14 - 0.24 * e, 2.01 + 0.71 * e],
      [1.49, 0.11 - 0.24 * e, 1.61 + 0.71 * e],
      0.161,
      9986877,
      Oe,
    );
}
function sT(i, e) {
  i.sculpt(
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
    $e,
    12,
    fn,
  );
}
function aT(i, e) {
  let t = e ? $e : Oe,
    n = e ? 12430223 : 4796709;
  i.sculpt(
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
    n,
    t,
    11,
    fn,
  );
  for (let [r, s] of [
    [-0.43, 2.29],
    [-0.338, 2.19],
    [0.341, 3.27],
  ])
    i.cone(0, r, r > 0 ? -0.23 : 0, s, 0.063, s + 0.09, Ji, Oe, 10, 0);
  i.block(-0.33, 0.363, 3.04, 0.94, 0.061, 0.42, Ne, Se);
}
function oT(i, e, t) {
  i.sculpt(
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
    $e,
    12,
    fn,
  );
  for (let n of [0.27, 0.43]) i.cone(0, n, 0, 3.54, 0.049, 3.54, t ? 9592107 : Ne, t ? $e : Se, 12, 0);
}
function dT(i, e) {
  (i.sculpt(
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
    $e,
    11,
    fn,
  ),
    i.sculpt(
      [
        [-0.438, 1.71, 1.84],
        [-0.382, 1.99, 1.96],
        [-0.261, 1.87, 2],
        [-0.109, 2.18, 2.19],
        [-0.072, 2.32, 2.38],
      ],
      Ji,
      Oe,
      11,
    ));
  for (let t of [-0.36, -0.117])
    i.cone(0, t, 0, t < -0.2 ? 2.04 : 2.26, 0.048, t < -0.2 ? 2.12 : 2.31, Ne, Se, 11, 0);
}
function lT(i, e, t, n) {
  if ((i.round(0, 0, 0, 1.56, 2.01, 1.81, t, Pt, 8, 5), !!n)) {
    for (let r = 0; r < 4; r++)
      i.round(
        e * 0.11,
        1.12 - r * 0.751,
        0.748,
        1.51 - r * 0.055,
        0.506,
        1.446,
        te(t, 1.034 - r * 0.027),
        Pt,
        8,
        4,
      );
    i.round(-e * 1.21, 0.632, 0.52, 0.71, 1.21, 1.17, t, Pt, 8, 4);
  }
}
function cT(i) {
  (i.cone(0, 0, 0, 12.91, 2, 13, dt, me, 12),
    i.cone(0, 2, 0, 12.31, 1.27, 11.8, Ne, Se, 12),
    i.cone(0, 3.21, 0, 10.39, 2.5, 6.61, 2966113, me, 12),
    i.cone(0, 5.68, 0, 4, 2.75, 2, Ne, Se));
}
function hT(i) {
  i.cone(0, -7, 0, 9, 14, 9, 10365976, Z, 12);
  for (let e = 0; e < 12; e++) {
    let t = (e * fe) / 12,
      n = ((e + 1) * fe) / 12,
      r = e % 2 === 0 ? 6.6 : -6.6;
    i.rod(
      [Math.cos(t) * 9.2, r, Math.sin(t) * 9.2],
      [Math.cos(n) * 9.2, -r, Math.sin(n) * 9.2],
      0.64,
      ra,
      $e,
    );
  }
  for (let e of [-7, 6]) i.cone(0, e, 0, 10, 1.68, 10, Ne, Se, 12);
  i.cone(0, 7.6, 0, 9, 0.3, 9, 15187089, $e, 12);
}
function q3(i, e, t, n, r) {
  let s = e[0] - i[0],
    a = e[1] - i[1],
    o = e[2] - i[2],
    d = Math.max(1e-4, s * s + a * a + o * o),
    l = Math.sqrt(d),
    c = (d + n * n - r * r) / (2 * l),
    h = Math.sqrt(Math.max(0.001, n * n - c * c)),
    u = (s * t[0] + a * t[1] + o * t[2]) / d,
    f = t[0] - u * s,
    m = t[1] - u * a,
    b = t[2] - u * o,
    g = h / Math.max(1e-4, Math.hypot(f, m, b)),
    p = c / l;
  return [i[0] + s * p + f * g, i[1] + a * p + m * g, i[2] + o * p + b * g];
}
function Oh(i, e, t, n) {
  let r = e[0] - t[0],
    s = e[1] - t[1],
    a = e[2] - t[2];
  zh.set(r, s, a);
  let o = r / Math.max(1e-4, zh.lengthSq());
  (da.set(1 - o * r, -o * s, -o * a),
    da.lengthSq() < 0.001 && da.set(-a, 0, r),
    da.normalize(),
    e4.crossVectors(da, zh).setLength(n));
  let d = i.clone().makeBasis(da.multiplyScalar(n), zh, e4);
  return (d.setPosition(t[0] + r * 0.5, t[1] + s * 0.5, t[2] + a * 0.5), d.premultiply(i));
}
function So(i, e) {
  i.drawingFigure = !0;
  try {
    uT(i, e);
  } finally {
    i.drawingFigure = !1;
  }
}
function Dn(i, e, t) {
  return [Bt(i[0], e[0], t), Bt(i[1], e[1], t), Bt(i[2], e[2], t)];
}
function uT(i, e) {
  let {
      x: t,
      y: n,
      z: r,
      coat: s,
      size: a = 1,
      pose: o,
      player: d = !1,
      gun: l = 0,
      offset: c = 0,
    } = e,
    h = (e.low ? 0 : i.time) + c,
    u = o === 'lookout',
    f = o === 'kneel',
    m = o === 'fallen',
    b = o === 'saddle',
    g = e.step ?? Gh(e.key, e, e.clock ?? i.time),
    p = sa(s),
    L = g.hurt * (1 - 0.46 * g.strike.power),
    M = u || d,
    v = !l && !e.drum,
    A = !M && !aa(s) && i.scale * a < 2.41,
    P = A ? 'rank:' : '',
    { phase: E, yaw: _, strike: S } = g,
    x = g.lunge,
    I = l ? 0 : g.brace * (1 - S.power),
    C = kd(_, g.stride),
    F = b || f || m || u ? 0 : g.activity,
    J = v && !u && !b && !f && !m ? 1 - F : 0,
    j = g.run * F,
    V = e.charging ? 0 : x,
    z = F * (1 - 0.93 * V),
    Q = Math.cos((E + 0.068) * fe) * z * (1 - 0.39 * S.power),
    be = 0.34 * Math.sin(C * 2) * z - 0.128 * Q * Math.cos(C),
    Le = Math.sin((E + 0.04) * fe) * z * (1.63 - 0.82 * j) - g.bank * 1.35 - J * S.shift * 0.23,
    Ie = Math.sin(h * 2.31) * (0.34 - 0.17 * F),
    st = e.fall ?? (m ? 1 : 0),
    bt = et((st - 0.07) / 0.66),
    _t = l ? et(g.kick) : 0,
    pt = l || u || m ? 0 : g.across * (1 - I) * (1 - V),
    K = f
      ? 17
      : m
        ? 5 + bt * 4
        : J * 1.83 + F * (1.67 + g.run * 2.13) + 4.8 * x + I * 2.62 + S.lower + L * 1.19,
    se = V * Math.sin(Math.PI * (e.dash ?? 0)),
    Ue = 36.75 - K + Math.cos((E - 0.406) * fe * 2) * (0.78 + 1.02 * g.run) * z + se * 2.48,
    Ge = aa(s) ? 0.945 : 1.035,
    Fe = De(t, n + (bt * 7.5 + se * 3.1) * a, r, _, -bt * 1.46, -bt * 0.37, a);
  b || i.contact(t, n, r, (15.75 + bt * 9) * a, 0.89 - 0.45 * se, 0.77);
  let mt = p ? Vd : 2635865,
    hi = S.shift + x * 3.22 - L * 2.42,
    U = Math.max(S.power, I);
  for (let Re of K3) {
    let R = Zh(E + (Re < 0 ? 0.5 : 0), g.length, g.run),
      T = R.air * z,
      w = Math.sin(C),
      Y = Math.cos(C),
      re = u ? 7.01 : 5.42 + 1.23 * Bt(U, 1, J) - z * (1.47 + 0.56 * g.run),
      O = R.along * z,
      _e = b
        ? [Re * 13.46, Ue - 21.61, 7.91]
        : f
          ? [Re * 6.24, 2.79, Re < 0 ? -17.43 : 17.87]
          : [
              Re * re + w * O * 0.82 + Re * Math.abs(w) * (2.95 * z + 2.7 * T),
              2.81 + R.lift * z + (Re < 0 ? 5.08 : 9.1) * V + (Re > 0 ? 4.7 : 0) * bt,
              Y * O +
                (u ? -Re * 5.8 : -Re * (3.2 + 4.6 * Bt(U, 1, J)) * (1 - F)) -
                Re * (Re < 0 ? 10.4 : 16.8) * V +
                Re * 7.8 * bt +
                0.81 * S.shift * (1 - J),
            ],
      de = R.flex * z + (Re === 1 ? 1.02 : -0.18) * V + (f && Re === -1 ? 1.32 : 0);
    !b &&
      !m &&
      !f &&
      (_e[1] = Math.max(_e[1], 2.76 * Math.cos(de) + (de > 0 ? 6.3 : -2.1) * Math.sin(de)));
    let Be = t + (Math.cos(_) * _e[0] + Math.sin(_) * _e[2]) * a,
      Ae = r + (Math.cos(_) * _e[2] - Math.sin(_) * _e[0]) * a;
    (!b && !m && (_e[1] += N((i.groundY(Be, Ae) - i.groundY(t, r)) / a, -2.63, 2.63)),
      i.brook &&
        z > 0.15 &&
        !e.low &&
        (E < 0.5 ? 1 : -1) === Re &&
        i.brook.plant(i, g, Re, Be, Ae, a, z * (0.71 + 0.29 * j)));
    let oe = [Re * 3.91 + Le, Ue + Re * 0.61 * Q, -Re * 4.4 * be + hi],
      Me = b
        ? [Re * 11.97, Ue - 9.92, 12.34]
        : f && Re < 0
          ? [Re * 5.16, 3.47, 1.91]
          : q3(oe, _e, [Re * (0.242 + U * 0.174) + be, 0.12, 1], 17.82, 17.53);
    (i.put(P + 'breeches' + mt, Oh(Fe, oe, Me, Ge), (je) => (A ? Z3 : sT)(je, mt)),
      i.put(P + 'spat' + p, Oh(Fe, Me, _e, Ge), (je) => (A ? G3 : aT)(je, p)),
      !b &&
        !m &&
        T < 0.76 &&
        V < 0.45 &&
        i.shadow.add(
          Be,
          n + _e[1] * a - 1.17 * a,
          Ae,
          5.19 * a,
          8.21 * a,
          1050887,
          0.91 - T,
          -1.55,
          -_,
          !0,
        ),
      i.put(
        P + 'shoe',
        Yt(Fe, ..._e, Bt(Re * (0.144 + U * 0.19), Re < 0 ? -0.1 : 0.58, J) + be + 0.24 * w * z, de),
        A ? z3 : rT,
      ));
  }
  let Ht =
      (0.28 * pt + 0.158 * J * (1 - g.brace) * (1 - pt)) * (1 - S.power) +
      (l === 2 ? -0.344 : l ? -0.135 : 0.26 * I + S.twist) +
      (l ? 0.068 : 0.176) * Q * Math.cos(C) -
      0.104 * g.bank -
      0.16 * L,
    Ke =
      (e.lean ?? 0) +
      (0.092 * F + j * 0.148) * Math.cos(C) * (1 - S.power) +
      x * 0.58 * (1 - 0.74 * S.power) -
      L * 0.36 +
      (f ? 0.38 : b ? 0.18 : 0) +
      0.112 * I +
      S.tilt -
      _t * 0.063,
    Ye = S.roll + L * 0.223 + Q * 0.041 - 0.17 * g.bank - Math.sin(C) * z * 0.13 - V * 0.14,
    Ee = Yt(Fe, Le, Ue + Ie, hi, Ht, Ke + 0.079, Ye, Ge, 1, 1);
  (i.put(P + 'coat' + s + M, Ee, (Re) => (A ? X3(Re, s) : Q3(Re, s, M))),
    i.put(
      P + 'head' + s + M,
      Yt(
        Ee,
        0,
        29.19,
        1.46,
        u
          ? -0.19 + 0.16 * Math.sin(h * 0.69)
          : -Ht * 0.8 + g.bank * 0.33 + 0.067 * Math.sin(h * 1.4) * (1 - F),
        u ? -0.086 + 0.062 * Math.cos(0.97 * h) : -0.122 - 0.72 * Ke - 0.32 * L + 0.034 * Ie,
        u ? 0.041 : -0.62 * Ye,
        M ? 1.1 : 1.08,
        1.067,
        1.075,
      ),
      (Re) => (A ? j3(Re, s) : V3(Re, s, M)),
    ),
    (d || u) &&
      i.put(
        'cape' + s,
        Yt(
          Ee,
          0,
          19.43,
          -4.28,
          -Ht * 0.29 - g.bank * 0.32,
          0.17 + g.drive * 0.64 + x * 0.3 + 0.068 * Math.sin(h * 3.3) + Q * 0.067 - Ke * 0.21,
          0.034 + 0.205 * g.bank - 0.047 * Q,
          1.076,
          1.12,
          1.04,
        ),
        (Re) => N3(Re, s),
      ));
  let Ct = [-7.23, 16.72 + 1.24 * _t + Q * 0.58, 10.97 - 2.97 * _t],
    we = -0.019 - _t * 0.21 - Ke + Q * 0.049,
    at = [
      Ct[0] + Math.sin(0.343) * 10.12 * Math.cos(we),
      Ct[1] - 0.44 - 10.12 * Math.sin(we),
      Ct[2] + Math.cos(0.343) * 10.12 * Math.cos(we),
    ],
    Ot = p ? ra : te(vo[s], 1.07);
  e.drum && i.put('drum', Yt(Ee, 0, 1.07, 13.42, 0, -0.21), hT);
  for (let Re of K3) {
    let R = Re < 0,
      T = [Re * 8.94, 18.44, 0.24],
      w = [
        Re * (11.74 + z * 1.72),
        -3.24 + z * 6.72 + j * 4.86 - Re * 4.14 * Q,
        2.1 + z * 3.21 - Re * 12.57 * Q * Math.cos(C),
      ];
    (b && !R
      ? (w = [4.52, 7.22 + Ie, 16.42])
      : e.drum
        ? (w = [Re * 7.8, 10.23 + Re * Math.sin(h * 16) * 4.67, 12.61])
        : R && u
          ? (w = [-12.16, -3.76, 7.81 + Ie])
          : u
            ? (w = [11.98, -2.94, 1.29 - 2 * Ie])
            : R && l === 2
              ? (w = Ct)
              : !R && l === 2
                ? (w = at)
                : R && l === 1
                  ? (w = [-7.44, 11.8 + _t * 5.81, 18.88 - 2.84 * _t])
                  : e.shield && !R
                    ? (w = [9.42, 10.71 + 1.49 * Q, 11.83])
                    : R
                      ? ((w = [
                          -11.98 - 0.84 * z,
                          7.68 + 0.48 * Ie + 1.41 * j + 1.91 * Q,
                          13.11 - 2.62 * z + Q * 3.06 * Math.cos(C),
                        ]),
                        b && (w = [-14.8, 10.4 + Ie, 13.64]),
                        (w = Dn(w, [1.23, 12.91, 15.32], pt)),
                        (w = Dn(w, [-15.67, 4.12, 7.06], V)),
                        (w = Dn(w, [-14.6, 9.04, 16.47 - 8.4 * g.inside], g.brace)),
                        (w = Dn(w, [S.x, S.y, S.z], S.power)))
                      : v &&
                        ((w = Dn(w, [10.88, 6.31 + Ie, 8.34], 1 - z)),
                        (w = Dn(w, [13.87, 12.41, 3.57], pt)),
                        (w = Dn(w, [9.65, 12.55, 15.16], V)),
                        (w = Dn(w, [7.62, 13.37, 10.91], g.brace)),
                        (w = Dn(w, [14.08, 8.34 + S.shift * 0.59, 4.62 - S.shift * 1.52], S.power))),
      l || (w = Dn(w, [Re * 16.7, 6.39, 1.8], 0.54 * L * (1 - S.power) + 0.42 * bt)));
    let Y = Math.hypot(w[0] - T[0], w[1] - T[1], w[2] - T[2]);
    Y > 23.81 && (w = Dn(T, w, 23.81 / Y));
    let re = R && v,
      O = Bt(-0.46 + 0.21 * pt, S.elbow, S.power),
      _e = re ? [Math.sin(O), -Math.cos(O), -0.43] : [Re * (l ? 0.37 : 0.61), -0.94, -0.78],
      de = q3(T, w, _e, 12.41, 11.53),
      Be = re ? Dn(w, de, 0.104) : w;
    if (
      (i.put(P + 'sleeve' + Ot + p, Oh(Ee, T, de, 1), (Ae) => (A ? O3(Ae, Ot) : oT(Ae, Ot, p))),
      i.put(P + 'cuff' + Ot, Oh(Ee, de, Be, 1), (Ae) => (A ? Y3 : dT)(Ae, Ot)),
      re)
    ) {
      let Ae = u ? -0.42 : b ? -0.51 : -0.37 - 0.062 * Q + 0.06 * g.bank,
        oe = u ? 2.35 + Ie * 0.031 : b ? 0.51 : 0.61 + 0.34 * j - 0.046 * Q + 0.04 * Ie,
        Me = (He, xe, nt, B, ce) => Bt(Bt(Bt(Bt(He, xe, pt), nt, V), B, g.brace), ce, S.power),
        je = R3(
          i,
          Fe,
          Ee,
          de,
          w,
          Me(Ae, 1.03, -0.63, 1.29, S.yaw),
          Me(oe, 1.19, 1.61, 1.18, S.pitch),
          Me(0.31, -0.55, 0.32, -0.43, S.edge),
          u ? 1 : d ? 1.23 : 1.075,
          b || m ? 0 : 4.2 * a,
        );
      (i.put('hand-1sabre' + M + aa(s), je, (He) => E3(He, oa(s), M)),
        i.put(P + 'weapon0', je, (He) => (A ? zf : Zf)(He, 0)),
        e.key &&
          !e.low &&
          i.trails.record(
            e.key,
            je,
            e.clock ?? i.time,
            e.charging || e.deflected ? 0 : S.trail,
            d,
            p,
          ));
      continue;
    }
    if (
      (i.put('hand' + Re + M + aa(s), Yt(Ee, ...w, 0, 0.036, -Re * 0.15), (Ae) =>
        lT(Ae, Re, oa(s), M),
      ),
      e.drum)
    )
      i.put('baton', Yt(Ee, ...w, 0, 1.63 + Re * Math.sin(h * 16) * 0.56), (Ae) =>
        Ae.cone(0, -1, 0, 0.42, 12, 0.76, 12620641, Z, 6),
      );
    else if (R) {
      let Ae = Ee.clone().scale(da.set(1 / Ge, 1, 1)),
        oe = Yt(Ae, w[0] * Ge, w[1], w[2], l === 2 ? 0.343 : 0.137, we);
      i.put(P + 'weapon' + l, oe, (Me) => (A ? zf : Zf)(Me, l));
    } else e.shield && i.put('shield', Yt(Ee, ...w, 0.07, 1.59), cT);
  }
}
var Yh = ie(() => {
    'use strict';
    Ut();
    Jd();
    W3();
    En();
    wd();
    $t();
    Oi();
    Gf();
    ((zh = new $()), (K3 = [-1, 1]));
    ((e4 = new $()), (da = new $()));
  });
function pT(i) {
  let t = Qe(728);
  for (let n = 0; n < 18; n++)
    i.at(De(0, 0, 0, 0, 0, (n * fe) / 18), () => {
      i.block(0, 40, 0, 3.2, 12.4, 18, te(Of, 0.7 + t() * 0.5), Z, 0.6);
      for (let r of [-1, 1]) {
        let s = r * 10;
        (i.block(0, 38.5, s, 14.76, 8.8, 4.8, te(ms, 0.82 + t() * 0.61), Z, 0.77),
          i.block(0, 42.34, s, 15.15, 1.39, 5.43, dt, me, 0.34),
          i.block(0, 34.14, s, 12.65, 1.23, 5.36, 4793374, Z, 0.33),
          i.block(-4, 38, s * 1.275, 1.75, 1.75, 1.05, Ne, Se, 0.25),
          n % 2 ||
            (i.block(0, 20, s * 0.82, 4.43, 36, 4.34, te(Of, 0.78 + t() * 0.36), Z, 0.54),
            i.block(0, 33, s * 1.08, 5.92, 4.24, 3.4, dt, me, 0.41)));
      }
    });
  (i.rod([0, 0, -24], [0, 0, 15], 10.9, yt, Z, 10.63, 12),
    i.rod([0, 0, 11], [0, 0, 16], 9.82, dt, me, 9.82, 12),
    i.rod([0, 0, 16], [0, 0, 21], 6.42, Ne, Se, 5.83, 8),
    i.rod([0, 0, 21], [0, 0, 23], 3.82, dt, me, 3.4, 6));
}
function mT(i, e, t, n = 1) {
  i.block(0, 1, 0, 141, 52, 91, 6903879, ee, 2);
  for (let r of [-1, 1]) {
    (i.atPoint(0, -22, r * 43, 0, () => jt(i, t, 145, 76, 7, 9, 10654332, 1.26)),
      i.atPoint(r * 68, -22, 0, fe / 4, () => jt(i, t, 91, 76, 7, 9, 11510923, 1)),
      i.block(0, 54, r * 45, 149, 5, 7, yt, Z, 0.78),
      i.block(r * 72, 54, 0, 7, 5, 97, yt, Z, 0.78),
      i.block(r * 70, 74, 0, 7, 41, 93, fT, ee, 1),
      i.block(0, 74, r * 44, 145, 41, 7, 13286293, ee, 1));
    for (let s = -2; s <= 2; s++) i.block(s * 35.8, 75, r * 47, 4.24, 43, 4.71, ms, Z, 0.58);
    for (let s = -1; s <= 1; s++) i.block(r * 73, 75, s * 42, 4.8, 42, 5, ms, Z, 0.6);
    for (let s of [-1, 1]) {
      let a = s * 20.5;
      (i.atPoint(r * 74, 74, a, (r * fe) / 4, () => hs(i, e, s > 0, !0), 1.17),
        i.atPoint(r * 73, 22, a, (r * fe) / 4, () => hs(i, e, !1), 1));
    }
    i.tri([r * 72, 92, -47], [r * 72, 92, 47], [r * 72, 129, 0], 10453091, Z);
    for (let s = -4; s <= 4; s++) {
      let a = 35 - Math.abs(s) * 7;
      i.block(r * 74, 91 + a * 0.5, s * 10, 3, a, 9.4, te(ms, 0.87 + t() * 0.35), Z, 0.46);
    }
  }
  for (let r = 0; r < 4; r++) i.atPoint(r * 36 - 54, 75, 48, 0, () => hs(i, e, r !== 1, !0), 1.12);
  (i.atPoint(49, 0, 48, 0, () => jh(i, e, !0), 1.15), i.block(0, 92, 0, 158, 6, 100, ms, Z, 1.27));
  for (let r = -70; r <= 70; r += 14) i.block(r, 89, 49, 4.3, 4.3, 18, ms, Z, 0.58);
  fs(i, t, 167, 111, 42, 91, 11025186, n);
  for (let r = 0; r < 7; r++)
    i.block(43, 104 + r * 8, -12, 16, 8.2, 19, te(9007971, 0.84 + t() * 0.3), ee, 0.76);
  (i.block(43, 158, -12, 21, 6.54, 24, 6641489, ee, 1.3),
    i.block(43, 161, -12, 11, 2, 10, 3023408, ee),
    e.at(i, 43, 161, -12, 'smoke', 1.1),
    Gt(i, 31, 32, 54, e, 1.2));
  for (let r = 0; r < 7; r++)
    i.block(24 + r * 8, -2, 64, 7.75, 5.5, 40, te(vi, 0.71 + t() * 0.42), Z, 0.58);
  for (let r of [24, 49, 72]) i.rod([r, -28, 78], [r, 2, 78], 3.11, ms);
  (i.atPoint(72, 1, 62, -0.35, () => zt(i, 25)), i.atPoint(67, 1, 75, 0.16, () => pi(i, 17)));
  for (let r = 0; r < 7; r++)
    i.block(-73 - 16 * r, 64, 68, 16.21, 5, 22, te(ms, 0.88 + t() * 0.2), Z, 0.59);
  for (let r of [-1, 1]) {
    i.block(-120, 68, 68 + 10 * r, 111, 10, 3.2, Of, Z, 0.65);
    for (let s of [-78, -128, -166])
      (i.block(s, 23, 68 + r * 9, 6.2, 100, 6.3, yt, Z, 1.1),
        i.block(s, 61, 68 + r * 9, 7.8, 5.43, 7.8, dt, me, 0.83),
        i.timber([s, 39, 68 + 9 * r], [s - 14, 62, 68 + 9 * r], 5.2, 4.8, vi));
  }
  i.block(-119, 69, 68, 111, 1.4, 16.3, 2720403, Br);
  for (let r of [-1, 1]) i.timber([-19, 35, 48], [-19 + r * 33, -9, 49], 6, 6, yt);
  i.rod([-19, 32, 43], [-19, 32, 69], 6.8, yt);
}
var Yf = ie(() => {
    'use strict';
    En();
    $t();
    Oi();
    na();
    ((ms = 8931115), (Of = 12285760), (fT = 12234388));
    ((gT = new $()),
      (xo = class {
        frame;
        scale;
        constructor(e, t, n, r, s = 1) {
          ((this.frame = De(e, t, n, r, 0, 0, s)), (this.scale = s));
        }
        build(e, t, n, r = 1) {
          e.at(this.frame.clone(), () => mT(e, t, n, r));
        }
        at(e, t, n) {
          return gT.set(e, t, n).applyMatrix4(this.frame).toArray();
        }
        turn(e) {
          let t = e.time,
            n = this.scale;
          e.put('mill-wheel', Yt(this.frame, -19, 32, 68, 0, 0, t * 0.73), pT);
          for (let r = 0; r < 4; r++) {
            let s = 69 + 0.46 * Math.sin(t * 7 + r);
            e.put(
              'sluice',
              Yt(this.frame, -65, s, 63 + r * 3.49, 0, 0, 0, 1, 1 + Math.sin(t * 6 + r) * 0.06, 1),
              (a) => {
                for (let o = 0; o < 8; o++) {
                  let d = (l, c) => [l * 1.72, -0.48 * l * l, c];
                  a.face(
                    d(o, 0),
                    d(o, 3.55),
                    d(o + 1, 3.55),
                    d(o + 1, 0),
                    o < 3 ? 5680312 : 9756399,
                    Br,
                  );
                }
              },
            );
          }
          for (let r = 0; r < 47; r++) {
            let s = (r * 0.1877 + t * (0.87 + 0.19 * (r % 3))) % 1,
              a = r * 11.67,
              [o, d, l] = this.at(
                -37 + Math.cos(a) * 31 * s,
                -12 + s * (1 - s) * (42 + (r % 7) * 4),
                68 + Math.sin(a) * 18 + s * 21,
              );
            e.dust.add(
              o,
              d,
              l,
              n * (1.21 + s * 1.7),
              n * (1.8 + s * 1.3),
              11991807,
              0.92 - s * 0.68,
              -1.37,
            );
          }
          for (let r = 0; r < 12; r++) {
            let s = (r * 0.732 + t * 0.39) % 1,
              [a, o, d] = this.at(-57 + s * 82, -12.2, 65 + (r % 5) * 4 + s * 7);
            e.sparks.add(a, o, d, n * (4 + s * 9), n * 3.21, 10156794, (1 - s) * 0.72, -1.7, 0.2, !0);
          }
        }
      }));
  });
function LT(i) {
  for (let e of [-1, 1]) {
    (i.block(8 * e, 6, 0, 3.99, 10, 27, 10769450, Z, 1),
      i.block(8 * e, 11, 3, 4.28, 4.6, 19, 9519133, Z, 0.6),
      i.block(8 * e, 8, -12, 5.3, 5, 3, dt, me, 0.59));
    for (let t of [-9, 8])
      (i.rod([10 * e, 5.7, t], [14 * e, 5.7, t], 5.7, dt, me, 5.7, 12),
        i.rod([14 * e, 5.7, t], [14.6 * e, 5.7, t], 4.7, yt, Z, 4.82, 12),
        i.rod([14.6 * e, 5.7, t], [15.26 * e, 5.7, t], 1.94, Ne, Se));
    i.block(11 * e, 13, 0, 3, 4.65, 6, Wf, Se, 0.82);
  }
  for (let e = 0; e < 4; e++) i.block(0, 4, e * 6 - 9, 19, 5, 5.9, 11559727, Z, 0.38);
  i.rod([-12, 13, 0], [12, 13, 0], 3.2, bT, me);
}
function MT(i, e, t) {
  let n = e === 3 ? 9592883 : 4802913,
    r = t ? 1.22 : 1;
  i.at(De(0, 0, 0, 0, fe * 0.25, 0, r, 1, r), () => {
    (i.loft(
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
      n,
      me,
      14,
    ),
      i.cone(0, 26.47, 0, 3.92, 0.39, 3.68, 1117974, me, 14),
      i.oval(0, -15, 0, 2.6, 2.43, 2.6, Wf, Se));
    for (let [s, a] of [
      [-10, 6.6],
      [-3, 6.31],
      [12, 5.4],
      [24.14, 6.22],
    ])
      i.cone(0, s, 0, a, 1.43, a, e === 1 ? te(Wf, 0.87) : Ne, Se, 14);
    e > 1 && i.block(0, 3, -5.55, 2.6, 6, 0.67, Ne, Se, 0.3);
  });
}
function Wh(i, e, t, n = 1, r = -1, s = 0.28) {
  i.put('gunbed', e, LT);
  let a = N(t / 0.26),
    o = a * a;
  i.put('bronze' + n + ':' + r, Yt(e, 0, 14, -6 * o, 0, -s - 0.064 * o), (d) => MT(d, n, r === 1));
}
var Kf = ie(() => {
    'use strict';
    $t();
    Oi();
    ((bT = 2434613), (Wf = 11037494));
  });
export { Dn, F3, Fd, Fi, G3, Gf, Gh, J3, Jd, Ji, K3, Kf, LT, MT, Mo, N3, O3, Of, Oh, Q3, So, V3, Vd, W3, Wf, Wh, X3, Xf, Xh, Y3, Yf, Yh, Z3, Zf, Zh, aT, aa, bT, cT, dT, da, e4, fT, fn, gT, hT, j3, k3, kd, kr, lT, mT, ms, oT, oa, pT, ps, q3, rT, ra, sT, sa, uT, vo, xo, z3, zf, zh };
