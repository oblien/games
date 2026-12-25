// Draws one fighter from a plain description.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { rankCoat, rankCuff, rankHead, rankShin, rankShoe, rankSleeve, rankThigh, rankWeapon } from './body-rank.js';
import { COAT, LINEN, NAVY, bendJoint, drumModel, fullCape, fullCoat, fullCuff, fullHead, fullShin, fullShoe, fullSleeve, fullThigh, fullWeapon, isHeroCoat, isWoman, limb, openHand, shieldModel, skinTone } from './body.js';
import { gaitOf, stepPose, turnTo } from './gait.js';
import { BOTH_SIDES, bladePath, gripHand, handPoint } from './sabre.js';
import { TAU, WOOD, mix, mixPoint, place, placeIn, shadeColor } from '../kit/matter.js';
import { clamp, smooth } from '../kit/original.js';

export function drawFighter(t, e) {
  t.drawingFigure = !0;
  try {
    drawFighterParts(t, e);
  } finally {
    t.drawingFigure = !1;
  }
}

export function drawFighterParts(t, e) {
  let {
      x: n,
      y: i,
      z: r,
      coat: a,
      size: s = 1,
      pose: o,
      player: l = !1,
      gun: d = 0,
      offset: c = 0,
    } = e,
    h = (e.low ? 0 : t.time) + c,
    u = o === 'lookout',
    f = o === 'kneel',
    g = o === 'fallen',
    b = o === 'saddle',
    p = e.step ?? gaitOf(e.key, e, e.clock ?? t.time),
    m = isHeroCoat(a),
    M = p.hurt * (1 - 0.46 * p.strike.power),
    x = u || l,
    v = !d && !e.drum,
    T = !x && !isWoman(a) && t.scale * s < 2.41,
    A = T ? 'rank:' : '',
    { phase: _, yaw: E, strike: L } = p,
    y = p.lunge,
    R = d ? 0 : p.brace * (1 - L.power),
    C = turnTo(E, p.stride),
    $ = b || f || g || u ? 0 : p.activity,
    j = v && !u && !b && !f && !g ? 1 - $ : 0,
    Q = p.run * $,
    N = e.charging ? 0 : y,
    z = $ * (1 - 0.93 * N),
    J = Math.cos((_ + 0.068) * TAU) * z * (1 - 0.39 * L.power),
    pe = 0.34 * Math.sin(C * 2) * z - 0.128 * J * Math.cos(C),
    me = Math.sin((_ + 0.04) * TAU) * z * (1.63 - 0.82 * Q) - p.bank * 1.35 - j * L.shift * 0.23,
    Re = Math.sin(h * 2.31) * (0.34 - 0.17 * $),
    rt = e.fall ?? (g ? 1 : 0),
    ht = smooth((rt - 0.07) / 0.66),
    Dt = d ? smooth(p.kick) : 0,
    vt = d || u || g ? 0 : p.across * (1 - R) * (1 - N),
    te = f
      ? 17
      : g
        ? 5 + ht * 4
        : j * 1.83 + $ * (1.67 + p.run * 2.13) + 4.8 * y + R * 2.62 + L.lower + M * 1.19,
    oe = N * Math.sin(Math.PI * (e.dash ?? 0)),
    $e = 36.75 - te + Math.cos((_ - 0.406) * TAU * 2) * (0.78 + 1.02 * p.run) * z + oe * 2.48,
    We = isWoman(a) ? 0.945 : 1.035,
    Je = place(n, i + (ht * 7.5 + oe * 3.1) * s, r, E, -ht * 1.46, -ht * 0.37, s);
  b || t.contact(n, i, r, (15.75 + ht * 9) * s, 0.89 - 0.45 * oe, 0.77);
  let Lt = m ? NAVY : 2635865,
    Ln = L.shift + y * 3.22 - M * 2.42,
    I = Math.max(L.power, R);
  for (let De of BOTH_SIDES) {
    let D = stepPose(_ + (De < 0 ? 0.5 : 0), p.length, p.run),
      S = D.air * z,
      k = Math.sin(C),
      q = Math.cos(C),
      ae = u ? 7.01 : 5.42 + 1.23 * mix(I, 1, j) - z * (1.47 + 0.56 * p.run),
      W = D.along * z,
      we = b
        ? [De * 13.46, $e - 21.61, 7.91]
        : f
          ? [De * 6.24, 2.79, De < 0 ? -17.43 : 17.87]
          : [
              De * ae + k * W * 0.82 + De * Math.abs(k) * (2.95 * z + 2.7 * S),
              2.81 + D.lift * z + (De < 0 ? 5.08 : 9.1) * N + (De > 0 ? 4.7 : 0) * ht,
              q * W +
                (u ? -De * 5.8 : -De * (3.2 + 4.6 * mix(I, 1, j)) * (1 - $)) -
                De * (De < 0 ? 10.4 : 16.8) * N +
                De * 7.8 * ht +
                0.81 * L.shift * (1 - j),
            ],
      ce = D.flex * z + (De === 1 ? 1.02 : -0.18) * N + (f && De === -1 ? 1.32 : 0);
    !b &&
      !g &&
      !f &&
      (we[1] = Math.max(we[1], 2.76 * Math.cos(ce) + (ce > 0 ? 6.3 : -2.1) * Math.sin(ce)));
    let Ve = n + (Math.cos(E) * we[0] + Math.sin(E) * we[2]) * s,
      Se = r + (Math.cos(E) * we[2] - Math.sin(E) * we[0]) * s;
    (!b && !g && (we[1] += clamp((t.groundY(Ve, Se) - t.groundY(n, r)) / s, -2.63, 2.63)),
      t.brook &&
        z > 0.15 &&
        !e.low &&
        (_ < 0.5 ? 1 : -1) === De &&
        t.brook.plant(t, p, De, Ve, Se, s, z * (0.71 + 0.29 * Q)));
    let de = [De * 3.91 + me, $e + De * 0.61 * J, -De * 4.4 * pe + Ln],
      xe = b
        ? [De * 11.97, $e - 9.92, 12.34]
        : f && De < 0
          ? [De * 5.16, 3.47, 1.91]
          : limb(de, we, [De * (0.242 + I * 0.174) + pe, 0.12, 1], 17.82, 17.53);
    (t.put(A + 'breeches' + Lt, bendJoint(Je, de, xe, We), (Ze) => (T ? rankThigh : fullThigh)(Ze, Lt)),
      t.put(A + 'spat' + m, bendJoint(Je, xe, we, We), (Ze) => (T ? rankShin : fullShin)(Ze, m)),
      !b &&
        !g &&
        S < 0.76 &&
        N < 0.45 &&
        t.shadow.add(
          Ve,
          i + we[1] * s - 1.17 * s,
          Se,
          5.19 * s,
          8.21 * s,
          1050887,
          0.91 - S,
          -1.55,
          -E,
          !0,
        ),
      t.put(
        A + 'shoe',
        placeIn(Je, ...we, mix(De * (0.144 + I * 0.19), De < 0 ? -0.1 : 0.58, j) + pe + 0.24 * k * z, ce),
        T ? rankShoe : fullShoe,
      ));
  }
  let jt =
      (0.28 * vt + 0.158 * j * (1 - p.brace) * (1 - vt)) * (1 - L.power) +
      (d === 2 ? -0.344 : d ? -0.135 : 0.26 * R + L.twist) +
      (d ? 0.068 : 0.176) * J * Math.cos(C) -
      0.104 * p.bank -
      0.16 * M,
    nt =
      (e.lean ?? 0) +
      (0.092 * $ + Q * 0.148) * Math.cos(C) * (1 - L.power) +
      y * 0.58 * (1 - 0.74 * L.power) -
      M * 0.36 +
      (f ? 0.38 : b ? 0.18 : 0) +
      0.112 * R +
      L.tilt -
      Dt * 0.063,
    qe = L.roll + M * 0.223 + J * 0.041 - 0.17 * p.bank - Math.sin(C) * z * 0.13 - N * 0.14,
    Ee = placeIn(Je, me, $e + Re, Ln, jt, nt + 0.079, qe, We, 1, 1);
  (t.put(A + 'coat' + a + x, Ee, (De) => (T ? rankCoat(De, a) : fullCoat(De, a, x))),
    t.put(
      A + 'head' + a + x,
      placeIn(
        Ee,
        0,
        29.19,
        1.46,
        u
          ? -0.19 + 0.16 * Math.sin(h * 0.69)
          : -jt * 0.8 + p.bank * 0.33 + 0.067 * Math.sin(h * 1.4) * (1 - $),
        u ? -0.086 + 0.062 * Math.cos(0.97 * h) : -0.122 - 0.72 * nt - 0.32 * M + 0.034 * Re,
        u ? 0.041 : -0.62 * qe,
        x ? 1.1 : 1.08,
        1.067,
        1.075,
      ),
      (De) => (T ? rankHead(De, a) : fullHead(De, a, x)),
    ),
    (l || u) &&
      t.put(
        'cape' + a,
        placeIn(
          Ee,
          0,
          19.43,
          -4.28,
          -jt * 0.29 - p.bank * 0.32,
          0.17 + p.drive * 0.64 + y * 0.3 + 0.068 * Math.sin(h * 3.3) + J * 0.067 - nt * 0.21,
          0.034 + 0.205 * p.bank - 0.047 * J,
          1.076,
          1.12,
          1.04,
        ),
        (De) => fullCape(De, a),
      ));
  let $t = [-7.23, 16.72 + 1.24 * Dt + J * 0.58, 10.97 - 2.97 * Dt],
    He = -0.019 - Dt * 0.21 - nt + J * 0.049,
    dt = [
      $t[0] + Math.sin(0.343) * 10.12 * Math.cos(He),
      $t[1] - 0.44 - 10.12 * Math.sin(He),
      $t[2] + Math.cos(0.343) * 10.12 * Math.cos(He),
    ],
    tn = m ? LINEN : shadeColor(COAT[a], 1.07);
  e.drum && t.put('drum', placeIn(Ee, 0, 1.07, 13.42, 0, -0.21), drumModel);
  for (let De of BOTH_SIDES) {
    let D = De < 0,
      S = [De * 8.94, 18.44, 0.24],
      k = [
        De * (11.74 + z * 1.72),
        -3.24 + z * 6.72 + Q * 4.86 - De * 4.14 * J,
        2.1 + z * 3.21 - De * 12.57 * J * Math.cos(C),
      ];
    (b && !D
      ? (k = [4.52, 7.22 + Re, 16.42])
      : e.drum
        ? (k = [De * 7.8, 10.23 + De * Math.sin(h * 16) * 4.67, 12.61])
        : D && u
          ? (k = [-12.16, -3.76, 7.81 + Re])
          : u
            ? (k = [11.98, -2.94, 1.29 - 2 * Re])
            : D && d === 2
              ? (k = $t)
              : !D && d === 2
                ? (k = dt)
                : D && d === 1
                  ? (k = [-7.44, 11.8 + Dt * 5.81, 18.88 - 2.84 * Dt])
                  : e.shield && !D
                    ? (k = [9.42, 10.71 + 1.49 * J, 11.83])
                    : D
                      ? ((k = [
                          -11.98 - 0.84 * z,
                          7.68 + 0.48 * Re + 1.41 * Q + 1.91 * J,
                          13.11 - 2.62 * z + J * 3.06 * Math.cos(C),
                        ]),
                        b && (k = [-14.8, 10.4 + Re, 13.64]),
                        (k = mixPoint(k, [1.23, 12.91, 15.32], vt)),
                        (k = mixPoint(k, [-15.67, 4.12, 7.06], N)),
                        (k = mixPoint(k, [-14.6, 9.04, 16.47 - 8.4 * p.inside], p.brace)),
                        (k = mixPoint(k, [L.x, L.y, L.z], L.power)))
                      : v &&
                        ((k = mixPoint(k, [10.88, 6.31 + Re, 8.34], 1 - z)),
                        (k = mixPoint(k, [13.87, 12.41, 3.57], vt)),
                        (k = mixPoint(k, [9.65, 12.55, 15.16], N)),
                        (k = mixPoint(k, [7.62, 13.37, 10.91], p.brace)),
                        (k = mixPoint(k, [14.08, 8.34 + L.shift * 0.59, 4.62 - L.shift * 1.52], L.power))),
      d || (k = mixPoint(k, [De * 16.7, 6.39, 1.8], 0.54 * M * (1 - L.power) + 0.42 * ht)));
    let q = Math.hypot(k[0] - S[0], k[1] - S[1], k[2] - S[2]);
    q > 23.81 && (k = mixPoint(S, k, 23.81 / q));
    let ae = D && v,
      W = mix(-0.46 + 0.21 * vt, L.elbow, L.power),
      we = ae ? [Math.sin(W), -Math.cos(W), -0.43] : [De * (d ? 0.37 : 0.61), -0.94, -0.78],
      ce = limb(S, k, we, 12.41, 11.53),
      Ve = ae ? mixPoint(k, ce, 0.104) : k;
    if (
      (t.put(A + 'sleeve' + tn + m, bendJoint(Ee, S, ce, 1), (Se) => (T ? rankSleeve(Se, tn) : fullSleeve(Se, tn, m))),
      t.put(A + 'cuff' + tn, bendJoint(Ee, ce, Ve, 1), (Se) => (T ? rankCuff : fullCuff)(Se, tn)),
      ae)
    ) {
      let Se = u ? -0.42 : b ? -0.51 : -0.37 - 0.062 * J + 0.06 * p.bank,
        de = u ? 2.35 + Re * 0.031 : b ? 0.51 : 0.61 + 0.34 * Q - 0.046 * J + 0.04 * Re,
        xe = (Fe, Le, st, U, ue) => mix(mix(mix(mix(Fe, Le, vt), st, N), U, p.brace), ue, L.power),
        Ze = bladePath(
          t,
          Je,
          Ee,
          ce,
          k,
          xe(Se, 1.03, -0.63, 1.29, L.yaw),
          xe(de, 1.19, 1.61, 1.18, L.pitch),
          xe(0.31, -0.55, 0.32, -0.43, L.edge),
          u ? 1 : l ? 1.23 : 1.075,
          b || g ? 0 : 4.2 * s,
        );
      (t.put('hand-1sabre' + x + isWoman(a), Ze, (Fe) => gripHand(Fe, skinTone(a), x)),
        t.put(A + 'weapon0', Ze, (Fe) => (T ? rankWeapon : fullWeapon)(Fe, 0)),
        e.key &&
          !e.low &&
          t.trails.record(
            e.key,
            Ze,
            e.clock ?? t.time,
            e.charging || e.deflected ? 0 : L.trail,
            l,
            m,
          ));
      continue;
    }
    if (
      (t.put('hand' + De + x + isWoman(a), placeIn(Ee, ...k, 0, 0.036, -De * 0.15), (Se) =>
        openHand(Se, De, skinTone(a), x),
      ),
      e.drum)
    )
      t.put('baton', placeIn(Ee, ...k, 0, 1.63 + De * Math.sin(h * 16) * 0.56), (Se) =>
        Se.cone(0, -1, 0, 0.42, 12, 0.76, 12620641, WOOD, 6),
      );
    else if (D) {
      let Se = Ee.clone().scale(handPoint.set(1 / We, 1, 1)),
        de = placeIn(Se, k[0] * We, k[1], k[2], d === 2 ? 0.343 : 0.137, He);
      t.put(A + 'weapon' + d, de, (xe) => (T ? rankWeapon : fullWeapon)(xe, d));
    } else e.shield && t.put('shield', placeIn(Ee, ...k, 0.07, 1.59), shieldModel);
  }
}

export const QUARTER = Math.PI * 0.5;

export const yawOf = (t) => QUARTER - t;

export const HERO_COAT = ['vuk', 'jela', 'novak', 'soko'];

export const foeSize = (t) =>
  t.type === 'chief' ? 1.39 : t.type === 'runner' ? 0.73 : t.type === 'guard' ? 1 : 0.84;
