import { a as eo } from './passScale-sIapnyD2.js';
import {
  G as D,
  as as R0,
  V as w0,
  h as xn,
  i as Qt,
  E as Jt,
  c as Q0,
  T as Ae,
  e as x1,
  Q as Ze,
  D as oe,
  C as no,
  B as ao,
  g as u1,
  X as Aa,
  ad as ya,
  az as qn,
  b as jn,
  m as Qn,
  at as oo,
} from './three.module-DmVVhVvg.js';
import { K as Y0 } from './chibi-yW9gdNv3.js';
const {
    begin: so,
    buildBiped: io,
    finish: re,
    geo: lo,
    merged: t0,
    xf: h0,
    part: M0,
    sph: V0,
    cyl: wt,
    capsule: An,
    boxG: le,
    coneAt: H0,
    rodBetween: Lt,
    torusRaw: it,
    ringG: ro,
    gem: O1,
    sg: We,
    K: g0,
    mirror: Jn,
    basic: h1,
    basicHDR: f1,
    J: qt,
    outlineThin: r0,
    outlineMed: w1,
    onSurf: co,
    onTorso: mn,
    torsoR: Ha,
    hornGeo: m1,
    featherGeo: _1,
    tailSeg: se,
    crossCollar: uo,
    beastHeadGeo: ho,
    beastBase: fo,
    beastEyes: po,
    poseHawk: Lo,
    applyHawk: Ro,
    hairCapGeo: So,
    spikeFrom: _t,
    gourdGeo: Xo,
    pauldronGeo: wo,
    smooth: Za,
    HEAD_R: Te,
    TORSO_SZ: Ie,
    CAST: F2,
    SPIN: yn,
    SAB_W: $2,
    SAB_S: P2,
    SAB2_W: N2,
    SAB2_S: v2,
    ST_W: mo,
    ST_S: bo,
    SP_W: Eo,
    SP_S: Mo,
    CU_RAISE: Bo,
    CU_SLAM: ko,
    KEG_UP: ta,
    KEG_SLAM: ea,
    MK_THROW_W: I2,
    MK_THROW_S: go,
    SH_CAST: U2,
    SH_UP: z2,
    SH_SLAM: V2,
    STYLES: To,
  } = Y0,
  T0 = Math.PI,
  na = T0 * 2,
  Tt = () => Y0.LV,
  ee = 'tbA|',
  O0 = 14857283,
  xo = 12092974,
  te = 1841696,
  Ao = 1972766,
  yo = 1183764,
  A1 = 15656660,
  J1 = 14870766,
  Rt = (e, t) => lo(ee + e, t),
  u0 = (e, t, n = 14, r = 10) => h0(V0(1, n, r), e, null, t);
function N(e, t, n, r, h, u) {
  const d = M0(Rt(n, r), typeof h == 'number' ? t.t(h) : h, u);
  return (e.add(d), d);
}
const Ho = () => (Tt() === 0 ? Rt('headLo', () => h0(new x1(Te, 10, 7), null, null, [1, 0.92, 0.96])) : ho());
function Re(e) {
  return io({
    scale: e.scale,
    tw: e.tw,
    top: e.jacket,
    skirt: e.robe
      ? { color: e.hem, bot: e.robe[0], len: e.robe[1], jag: 0 }
      : { color: e.hem, bot: e.hemBot ?? 0.34, len: e.hemLen ?? 0.19, jag: 0 },
    legs: e.robe ? null : { thigh: e.pants, shin: e.wrap ?? A1, foot: Ao, sole: yo, thick: e.legThick ?? 1 },
    arms: {
      upper: e.upper ?? e.jacket,
      shoulder: e.shoulder ?? e.upper ?? e.jacket,
      forearm: e.forearm,
      hand: e.hand,
      cuff: e.cuff,
      thick: e.armThick ?? 1,
      wide: !!e.wide,
    },
    face: e.face.none ? e.face : { skin: e.fur, mouth: 'none', ...e.face },
    headGeo: e.headGeo || Ho,
  });
}
function Se(e, t) {
  const { M: n, torso: r, tw: h } = e,
    u = Tt();
  (t.collar !== null && uo(e, t.collar ?? O0, t.collarW ?? 0.045),
    N(
      r,
      n,
      'sash|' + h,
      () => h0(it(0.29 * h, 0.044, 6, 24), [0, 0.03, 0], [T0 / 2, 0, 0], [1, Ie, 1]),
      t.sash,
      { outline: r0 },
    ));
  const d = t.knotAng ?? 0.95,
    l = 0.29 * h + 0.04,
    a = Math.sin(d) * l,
    s = Math.cos(d) * l * Ie;
  u > 0 && r.add(M0(V0(0.05, 8, 6), n.t(t.sash), { pos: [a, 0.03, s], scale: [0.85, 1, 0.75] }));
  const o = n.t(t.sash),
    i = se(r, o, [a, 0, s], 0.075, t.tail ?? 0.2, 0.02),
    c = u > 0 ? se(r, o, [a + 0.025, 0, s - 0.02], 0.065, (t.tail ?? 0.2) * 0.8, 0.02) : null;
  (u > 0 &&
    t.frog !== null &&
    N(
      r,
      n,
      'frogs|' + h,
      () => {
        const R = new R0();
        return t0(
          [
            [-0.3, 0.315],
            [-0.58, 0.225],
          ].map(
            ([B, Z]) => (
              mn(R, B, Z, h, 0.014),
              R.rotateZ(-0.5),
              R.updateMatrix(),
              le(0.07, 0.022, 0.02).clone().applyMatrix4(R.matrix)
            ),
          ),
        );
      },
      t.frog ?? O0,
      { outline: !1 },
    ),
    e.sec.push((R) => {
      const B = R.time + R.seed,
        Z = R.run;
      (i.rotation.set(0.12 + Z * 0.7 + Math.sin(B * 2.1) * 0.06 + Math.sin(B * 13) * 0.12 * Z, d, 0.12),
        c &&
          c.rotation.set(
            0.08 + Z * 0.55 + Math.sin(B * 2.4 + 1) * 0.07 + Math.sin(B * 14 + 1) * 0.12 * Z,
            d,
            -0.05,
          ));
    }));
}
function tn(e, t, n, r) {
  const h = [];
  let u = t;
  return (
    r.forEach(([d, l, a, s], o) => {
      const i = qt(new D());
      (o === 0 ? i.position.set(n[0], n[1], n[2]) : i.position.set(0, 0, -r[o - 1][3]),
        u.add(i),
        h.push(i),
        (u = i),
        N(i, e.M, d, l, a, { outline: r0 }));
    }),
    h
  );
}
function Zo() {
  return Rt('dao', () => {
    const e = new Qt();
    (e.moveTo(-0.034, 0),
      e.lineTo(-0.038, 0.5),
      e.quadraticCurveTo(-0.034, 0.66, 0.035, 0.78),
      e.quadraticCurveTo(0.1, 0.6, 0.092, 0.36),
      e.lineTo(0.04, 0));
    const t = new Jt(e, { depth: 0.018, bevelEnabled: !1, curveSegments: We(6, 2, 3) });
    return (t.deleteAttribute('uv'), t.translate(0, 0.1, -0.009), t.rotateY(-T0 / 2), t);
  });
}
function Ko() {
  return Tt() === 0
    ? Rt('daoHilt', () => t0([h0(le(0.13, 0.02, 0.09), [0, 0.1, 0]), new Q0(0.026, 0.026, 0.2, 4)]))
    : Rt('daoHilt', () =>
        t0([
          new Q0(0.026, 0.026, 0.18, We(7, 4, 5)),
          h0(new Q0(0.07, 0.07, 0.024, We(10, 6, 8)), [0, 0.1, 0], null, [1, 1, 0.75]),
          h0(new Ae(0.028, 0.01, We(4, 3, 3), We(10, 5, 6)), [0, -0.11, 0], [0, T0 / 2, 0]),
        ]),
      );
}
function _o(e) {
  const t = Tt(),
    n = 6713727,
    r = 3883600,
    h = 15327698,
    u = 13117498,
    a = Re({
      scale: 1,
      tw: 1,
      jacket: u,
      hem: 9574698,
      pants: 2499376,
      forearm: u,
      hand: n,
      cuff: A1,
      fur: n,
      face: {
        eyeColor: 1708560,
        iris: 15970846,
        eyeW: 0.064,
        eyeH: 0.078,
        eyeX: 0.152,
        eyeY: 0.05,
        brow: { color: 1908776, angle: 0.48, r: 0.022, len: 0.095, dy: 0.028 },
      },
    }),
    { M: s, torso: o, head: i, rig: c } = a;
  (Se(a, { sash: te }),
    N(i, s, 'wolfSnout', () => u0([0, -0.08, 0.35], [0.145, 0.11, 0.23], 16, 12), n, { outline: r0 }),
    N(
      i,
      s,
      'wolfJaw',
      () =>
        t0([
          u0([0, -0.165, 0.34], [0.12, 0.07, 0.2], 14, 10),
          u0([-0.19, -0.13, 0.24], [0.13, 0.1, 0.11], 12, 8),
          u0([0.19, -0.13, 0.24], [0.13, 0.1, 0.11], 12, 8),
          ...(t
            ? [
                H0([-0.3, -0.15, 0.13], [-1, -0.45, 0.15], 0.17, 0.09, 5),
                H0([0.3, -0.15, 0.13], [1, -0.45, 0.15], 0.17, 0.09, 5),
              ]
            : []),
        ]),
      h,
      { outline: r0 },
    ),
    N(i, s, 'wolfNose', () => u0([0, -0.04, 0.575], [0.058, 0.04, 0.045], 10, 8), te, { outline: !1 }),
    t > 0 &&
      (N(
        i,
        s,
        'wolfFangs',
        () =>
          t0([
            H0([-0.055, -0.145, 0.5], [0, -1, 0.15], 0.07, 0.02, 4),
            H0([0.055, -0.145, 0.5], [0, -1, 0.15], 0.07, 0.02, 4),
          ]),
        16777215,
        { outline: !1 },
      ),
      N(i, s, 'wolfMouth', () => u0([0, -0.15, 0.47], [0.08, 0.018, 0.07], 8, 4), 3806232, { outline: !1 })),
    N(
      i,
      s,
      'wolfEars',
      () =>
        t0([
          H0([-0.23, 0.25, -0.05], [-0.42, 1, -0.12], 0.34, 0.13, 6),
          H0([0.23, 0.25, -0.05], [0.42, 1, -0.12], 0.34, 0.13, 6),
          _t([0, 1, -0.35], 0.15, 0.09),
          _t([0.3, 0.85, -0.55], 0.13, 0.08),
          _t([-0.3, 0.85, -0.55], 0.13, 0.08),
        ]),
      r,
      { outline: r0 },
    ),
    t > 0 &&
      N(
        i,
        s,
        'wolfEarIn',
        () =>
          t0([
            H0([-0.24, 0.26, 0.02], [-0.42, 1, -0.02], 0.24, 0.075, 5),
            H0([0.24, 0.26, 0.02], [0.42, 1, -0.02], 0.24, 0.075, 5),
          ]),
        h,
        { outline: !1 },
      ));
  const R = tn(
      a,
      c,
      [0, 0.02, -0.24],
      [
        ['wolfTail0', () => u0([0, 0, -0.14], [0.1, 0.1, 0.19], 12, 8), n, 0.26],
        ['wolfTail1', () => t0([u0([0, 0, -0.1], [0.095, 0.095, 0.15], 12, 8)]), h, 0.2],
      ],
    ),
    B = new D();
  (a.handR.add(B),
    (a.weaponR = B),
    B.add(M0(Ko(), s.t(O0), { outline: r0 })),
    B.add(M0(wt(0.029, 0.029, 0.15, 7), s.t(3806228), { pos: [0, -0.005, 0], outline: !1 })),
    B.add(M0(Zo(), s.t(J1), { outline: r0 })),
    t > 0 &&
      N(B, s, 'daoTassel', () => t0([H0([0, -0.16, 0], [0, -1, 0.1], 0.12, 0.035, 5)]), u, { outline: !1 }));
  const Z = new R0();
  return (
    Z.position.set(0, 0.87, 0.035),
    B.add(Z),
    (a.anchors.weaponTip = Z),
    a.sec.push((K) => {
      const y = K.time + K.seed,
        S = K.run;
      (R[0].rotation.set(
        -0.55 + S * 0.45 + Math.sin(y * 1.7) * 0.05,
        Math.sin(y * (2.2 + S * 6)) * (0.25 + S * 0.1),
        0,
      ),
        R[1].rotation.set(0.25 + Math.sin(y * 1.7 - 0.6) * 0.08, Math.sin(y * (2.2 + S * 6) - 0.9) * 0.3, 0));
    }),
    re(a, {
      style: 'sabre',
      radius: 0.45,
      holdR: !0,
      rest: g0({
        WR: 1.5,
        ERX: -0.5,
        SRX: -0.15,
        SLX: -0.55,
        SLZ: 0.25,
        ELX: -1.2,
        BX: 0.06,
        BY: -0.02,
        KR: 0.15,
        KL: 0.15,
        LRX: -0.1,
      }),
      opts: e,
      key: ee + 'wolfBlade',
    })
  );
}
function ln(e, t) {
  const n = Rt(e + 'R', () =>
      t0(
        t.map(([h, u, d, l]) => {
          const a = Math.hypot(u[0], u[1], u[2]),
            s = [h[0] + (u[0] / a) * d * 0.64, h[1] + (u[1] / a) * d * 0.64, h[2] + (u[2] / a) * d * 0.64];
          return Lt(h, s, l, 5, l * 0.72);
        }),
      ),
    ),
    r = Rt(e + 'T', () =>
      t0(
        t.map(([h, u, d, l]) => {
          const a = Math.hypot(u[0], u[1], u[2]),
            s = [h[0] + (u[0] / a) * d * 0.64, h[1] + (u[1] / a) * d * 0.64, h[2] + (u[2] / a) * d * 0.64];
          return H0(s, u, d * 0.37, l * 0.74, 5);
        }),
      ),
    );
  return [n, r];
}
const Go = g0({
    SRX: -2.75,
    SRZ: 0.35,
    ERX: -1.55,
    TY: -0.65,
    HY: 0.45,
    BX: -0.16,
    TX: -0.08,
    SLX: -1.1,
    SLZ: 0.35,
    ELX: -0.4,
    LRX: 0.35,
    LLX: -0.35,
    KR: 0.35,
    KL: 0.15,
    BY: -0.03,
  }),
  Do = {
    atk: [Go, go],
    atk2: [
      g0({
        SRX: 0.4,
        SRZ: 0.7,
        ERX: -1.2,
        TY: -0.7,
        HY: 0.5,
        BX: -0.05,
        SLX: -0.6,
        SLZ: 0.3,
        ELX: -1.1,
        LRX: 0.2,
        LLX: -0.25,
        BY: -0.04,
      }),
      g0({
        SRX: -1.4,
        SRZ: -0.55,
        ERX: -0.1,
        TY: 0.75,
        HY: -0.45,
        BX: 0.2,
        BF: 0.1,
        SLX: 0.3,
        SLZ: 0.4,
        ELX: -0.7,
        LRX: 0.45,
        LLX: -0.45,
        BY: -0.06,
      }),
    ],
    cast: g0({
      BX: 0.45,
      BY: -0.1,
      BF: -0.08,
      HX: -0.35,
      TX: 0.2,
      SRX: -0.6,
      SLX: -0.6,
      SRZ: -0.1,
      SLZ: -0.1,
      ERX: -1.6,
      ELX: -1.6,
      KR: 0.6,
      KL: 0.6,
      LRX: -0.45,
      LLX: -0.45,
    }),
    castUp: [
      g0({
        SRX: -2.8,
        SLX: -2.8,
        SRZ: 0.55,
        SLZ: 0.55,
        ERX: -1.3,
        ELX: -1.3,
        BX: -0.18,
        TX: -0.1,
        HX: -0.25,
        BY: 0.02,
        KR: 0.25,
        KL: 0.25,
      }),
      g0({
        SRX: -1.1,
        SLX: -1.1,
        SRZ: -0.15,
        SLZ: -0.15,
        ERX: -0.05,
        ELX: -0.05,
        BX: 0.3,
        TX: 0.12,
        BF: 0.1,
        BY: -0.08,
        LRX: -0.3,
        LLX: -0.3,
        KR: 0.4,
        KL: 0.4,
      }),
    ],
    spin: g0({ BY: 0.06, KR: 0.6, KL: 0.6, LRX: -0.4, LLX: -0.4, BX: 0.15 }, yn),
    dash3: To.monkey.dash3,
  };
function Yo(e) {
  const t = Tt(),
    n = 4863016,
    r = 3022873,
    h = 11569768,
    u = 1353110,
    d = 817774,
    l = 15919312,
    o = Re({
      scale: 0.8,
      tw: 1.08,
      jacket: u,
      hem: d,
      pants: 2828846,
      forearm: n,
      hand: h,
      cuff: A1,
      fur: n,
      face: {
        eyeColor: 1313800,
        iris: 6961692,
        eyeW: 0.078,
        eyeH: 0.094,
        eyeX: 0.15,
        eyeY: 0.02,
        eyeLift: 0.012,
        brow: { color: r, angle: 0.3, r: 0.02, len: 0.08, dy: 0.035, lift: 0.02 },
      },
    }),
    { M: i, torso: c, head: R, rig: B } = o;
  (Se(o, { sash: O0, collar: l, frog: O0, tail: 0.17 }),
    N(
      R,
      i,
      'quillFace',
      () =>
        t0([
          u0([0, -0.06, 0.18], [0.31, 0.27, 0.24], 16, 12),
          u0([0, -0.13, 0.36], [0.15, 0.115, 0.13], 14, 10),
        ]),
      h,
      { outline: r0 },
    ),
    N(R, i, 'quillNose', () => u0([0, -0.1, 0.49], [0.06, 0.045, 0.04], 10, 8), te, { outline: !1 }),
    t > 0 &&
      N(R, i, 'quillMouth', () => u0([0, -0.205, 0.43], [0.045, 0.016, 0.03], 8, 4), 3806232, {
        outline: !1,
      }),
    N(
      R,
      i,
      'quillEars',
      () =>
        t0([
          u0([-0.37, 0.12, 0.02], [0.05, 0.09, 0.085], 10, 6),
          u0([0.37, 0.12, 0.02], [0.05, 0.09, 0.085], 10, 6),
        ]),
      h,
      { outline: r0 },
    ));
  const Z = [
      [0, 1, -0.3],
      [0.45, 0.85, -0.35],
      [-0.45, 0.85, -0.35],
      [0.2, 0.55, -0.9],
      [-0.2, 0.55, -0.9],
      [0, 0.85, -0.75],
    ]
      .slice(0, t ? 6 : 3)
      .map((m) => {
        const P = Math.hypot(m[0], m[1], m[2]);
        return [[(m[0] / P) * Te * 0.8, (m[1] / P) * Te * 0.8, (m[2] / P) * Te * 0.8], m, 0.32, 0.055];
      }),
    [K, y] = ln('quillHead', Z);
  (R.add(M0(K, i.t(r), { outline: r0 })), R.add(M0(y, i.t(l), { outline: !1 })));
  const S = qt(new D());
  (S.position.set(0, 0.36, -0.12), c.add(S));
  const f = [],
    X = t === 2 ? 13 : t ? 10 : 7,
    L = t === 2 ? 9 : t ? 6 : 3,
    p = t === 2 ? 5 : t ? 4 : 0;
  for (let m = 0; m < X; m++) {
    const P = 0.03 * T0 + (0.94 * T0 * m) / (X - 1),
      v = [Math.cos(P) * 1.1, Math.sin(P) * 1.05 + 0.06, -0.38],
      U = Math.hypot(...v);
    f.push([[(v[0] / U) * 0.12, (v[1] / U) * 0.12, (v[2] / U) * 0.12], v, 0.78 + 0.22 * Math.sin(P), 0.05]);
  }
  for (let m = 0; m < L; m++) {
    const P = 0.12 * T0 + (0.76 * T0 * m) / (L - 1),
      v = [Math.cos(P) * 0.85, Math.sin(P) * 0.9 + 0.25, -0.85],
      U = Math.hypot(...v);
    f.push([[(v[0] / U) * 0.1, (v[1] / U) * 0.1 - 0.02, (v[2] / U) * 0.1], v, 0.62, 0.045]);
  }
  for (let m = 0; m < p; m++) {
    const P = -0.12 * T0 - (0.76 * T0 * m) / Math.max(1, p - 1),
      v = [Math.cos(P) * 0.9, Math.sin(P) * 0.45 + 0.05, -1],
      U = Math.hypot(...v);
    f.push([[(v[0] / U) * 0.1, -0.2 + (v[1] / U) * 0.1, (v[2] / U) * 0.1], v, 0.42, 0.04]);
  }
  const [E, k] = ln('quillFan', f);
  (S.add(M0(E, i.t(r), { outline: r0 })),
    S.add(M0(k, i.t(l), { outline: !1 })),
    N(c, i, 'quillBackFur', () => u0([0, 0.28, -0.16], [0.24, 0.22, 0.14], 12, 8), n, { outline: r0 }),
    N(B, i, 'quillTail', () => t0([H0([0, 0, -0.24], [0, -0.3, -1], 0.2, 0.09, 6)]), r, { outline: r0 }));
  const A = qt(new D());
  (A.position.set(0, -0.02, 0.02), o.handR.add(A));
  const [$, i0] = ln('quillDart', [[[0, -0.16, 0], [0, 1, 0.15], 0.5, 0.028]]);
  (A.add(M0($, i.t(r), { outline: r0 })), A.add(M0(i0, i.t(l), { outline: !1 })));
  const W = new R0();
  (o.handR.add(W),
    (o.anchors.weaponTip = W),
    (o.preBake = () => {
      (A.scale.setScalar(1), S.scale.setScalar(1));
    }));
  let O = 0;
  return (
    o.sec.push((m, P) => {
      let v = 0,
        U = 1;
      (m.act &&
        ((U = m.actT / m.actDur),
        m.act === 'cast' || m.act === 'spin'
          ? (v = 1)
          : m.act === 'hit'
            ? (v = 0.8)
            : m.act === 'castUp' && (v = 0.6)),
        m.dead && (v = 0),
        (O += (v - O) * (1 - Math.exp(-14 * P))));
      const M = m.time + m.seed;
      (S.scale.set(1 + O * 0.3, 1 + O * 0.32, 1 + O * 0.2),
        (S.rotation.x = -O * 0.25 + Math.sin(M * 2.2) * 0.02));
      const H = m.act === 'attack' || m.act === 'attack2' ? U < 0.42 : !(m.act === 'castUp' && U > 0.8);
      A.scale.setScalar(H ? 1 : 0);
    }),
    re(o, {
      styleObj: Do,
      radius: 0.48,
      runHz: 2.3,
      stride: 0.7,
      lean: 1.2,
      waddle: 0.06,
      rest: g0({
        BX: 0.1,
        BY: -0.02,
        TX: 0.05,
        HX: -0.1,
        SRX: -0.4,
        SRZ: 0.3,
        ERX: -1.1,
        SLX: -0.2,
        SLZ: 0.3,
        ELX: -0.5,
        KR: 0.2,
        KL: 0.2,
        LRX: -0.12,
        LLX: -0.08,
      }),
      opts: e,
      key: ee + 'quill',
    })
  );
}
const rn = -0.42,
  G1 = 0.66,
  Wo = {
    atk: [g0({ WR: -0.3 }, mo), g0({ WR: 1.9 }, bo)],
    atk2: [g0({ WR: 1.57 }, Eo), g0({ WR: 1.57 }, Mo)],
    cast: g0({
      SRX: -2.7,
      SRZ: 0.3,
      ERX: -0.3,
      WR: 0,
      SLX: -0.5,
      SLZ: 0.5,
      ELX: -1.4,
      HX: -0.3,
      BX: -0.1,
      LRX: -0.6,
      KR: 1.2,
      LLX: 0.1,
      KL: 0.1,
    }),
    castUp: [g0({ WR: 0.2 }, Bo), g0({ WR: 1.8 }, ko)],
    spin: g0({ WR: 1.57, BY: 0.1, KR: 1, KL: 1, LRX: -0.6, LLX: -0.6 }, yn),
    dash3: [
      g0({
        BY: -0.12,
        BX: 0.35,
        LRX: -0.7,
        LLX: -0.7,
        KR: 1.2,
        KL: 1.2,
        SRX: 0.6,
        SLX: 0.6,
        SRZ: 0.3,
        SLZ: 0.3,
        ERX: -0.3,
        ELX: -0.3,
        WR: 1.6,
        HX: -0.2,
      }),
      g0({
        BY: 0.32,
        BX: 0.9,
        BF: 0.35,
        LRX: -1.4,
        LLX: -1.3,
        KR: 1.8,
        KL: 1.7,
        SRX: -0.8,
        SLX: -0.8,
        SRZ: 0.2,
        SLZ: 0.2,
        ERX: -1.4,
        ELX: -1.4,
        WR: 1.6,
        HX: 0.3,
      }),
      g0({
        BY: -0.08,
        BX: 0.3,
        BF: 0.4,
        LRX: -0.6,
        LLX: 0.2,
        KR: 1,
        KL: 0.6,
        SRX: -1.4,
        SLX: -0.3,
        SRZ: 0.6,
        SLZ: 0.6,
        ERX: -0.2,
        ELX: -0.6,
        WR: 1.6,
        HX: -0.25,
      }),
    ],
  };
function Oo(e) {
  const t = Tt(),
    n = 8014378,
    r = 4860438,
    h = 15911070,
    u = 16022036,
    d = 13130252,
    l = 2761264,
    a = 1775648,
    s = 11040842,
    o = 8148274,
    i = 11019804,
    c = Re({
      scale: 0.86,
      tw: 0.88,
      jacket: u,
      hem: d,
      pants: l,
      forearm: n,
      hand: h,
      cuff: A1,
      fur: n,
      face: {
        eyeColor: 1707786,
        iris: 16761658,
        eyeW: 0.072,
        eyeH: 0.086,
        eyeX: 0.148,
        eyeY: 0,
        eyeLift: 0.05,
        brow: { color: r, angle: -0.25, r: 0.02, len: 0.075, dy: 0.04, lift: 0.045 },
      },
    }),
    { M: R, torso: B, head: Z, rig: K } = c;
  if (
    (Se(c, { sash: te, collar: O0, tail: 0.17 }),
    N(
      Z,
      R,
      'mkFace',
      () =>
        t0([
          u0([0, -0.07, 0.29], [0.3, 0.25, 0.13], 18, 12),
          u0([0, -0.175, 0.35], [0.15, 0.095, 0.1], 14, 10),
        ]),
      h,
      { outline: r0 },
    ),
    N(
      Z,
      R,
      'mkMask',
      () =>
        t0([u0([0, 0, 0.29], [0.34, 0.085, 0.135], 16, 8), u0([0, 0, -0.02], [0.43, 0.075, 0.405], 18, 6)]),
      a,
      { outline: !1 },
    ),
    t > 0 &&
      N(
        Z,
        R,
        'mkNostrils',
        () =>
          t0([
            u0([-0.022, -0.145, 0.445], [0.013, 0.01, 0.01], 6, 4),
            u0([0.022, -0.145, 0.445], [0.013, 0.01, 0.01], 6, 4),
          ]),
        te,
        { outline: !1 },
      ),
    t > 0)
  ) {
    const E = new D();
    (co(E, 0.02, -0.205, 0.09, -0.25),
      Z.add(E),
      E.add(
        M0(t === 2 ? An(0.009, 0.06, 4) : le(0.08, 0.018, 0.01), h1(4856340), {
          outline: !1,
          rot: [0, 0, t === 2 ? T0 / 2 : 0],
        }),
      ));
  }
  (N(
    Z,
    R,
    'mkEars',
    () =>
      t0([
        u0([-0.43, 0.02, -0.02], [0.05, 0.12, 0.11], 12, 8),
        u0([0.43, 0.02, -0.02], [0.05, 0.12, 0.11], 12, 8),
      ]),
    h,
    { outline: r0 },
  ),
    N(
      Z,
      R,
      'mkTuft',
      () =>
        t0([
          _t([0, 1, 0.15], 0.16, 0.09),
          _t([0.3, 0.9, -0.1], 0.13, 0.08),
          _t([-0.3, 0.9, -0.1], 0.13, 0.08),
          ...(t ? [_t([0, 0.8, -0.6], 0.13, 0.08)] : []),
        ]),
      r,
      { outline: r0 },
    ),
    t > 0 && Z.add(M0(V0(0.055, 8, 6), R.t(a), { pos: [0, 0, -0.43] })));
  const y = R.t(a),
    S = se(Z, y, [-0.03, 0, -0.44], 0.06, t ? 0.26 : 0.36, 0.018),
    f = t ? se(Z, y, [0.04, 0, -0.43], 0.055, 0.22, 0.018) : null;
  (N(
    B,
    R,
    'mkSack',
    () =>
      t0([
        u0([0.04, 0.3, -0.36], [0.22, 0.25, 0.17], 14, 10),
        H0([0.04, 0.5, -0.36], [0.1, 1, 0.05], 0.12, 0.07, 6),
      ]),
    s,
    { outline: w1 },
  ),
    N(
      B,
      R,
      'mkRope',
      () => h0(it(0.25, 0.022, 5, 24, 10), [0, 0.27, -0.02], [T0 / 2, -0.6, 0], [1, Ie, 1]),
      o,
      { outline: !1 },
    ),
    t > 0 &&
      (N(B, R, 'mkPatch', () => h0(le(0.09, 0.08, 0.02), [-0.08, 0.24, -0.51], [0.2, 0.25, 0.3]), 3108800, {
        outline: !1,
      }),
      N(
        B,
        R,
        'mkIngot',
        () =>
          t0([
            u0([0.06, 0.57, -0.33], [0.075, 0.035, 0.045], 10, 6),
            u0([0.06, 0.6, -0.33], [0.035, 0.03, 0.03], 8, 5),
          ]),
        O0,
        { outline: r0 },
      )));
  const X = tn(
      c,
      K,
      [0, 0, -0.2],
      [
        ['mkTail0', () => u0([0, 0, -0.1], [0.045, 0.045, 0.13], 10, 6), n, 0.2],
        ['mkTail1', () => u0([0, 0, -0.09], [0.04, 0.04, 0.12], 10, 6), n, 0.18],
        ['mkTail2', () => u0([0, 0, -0.07], [0.04, 0.04, 0.09], 10, 6), r, 0.14],
      ],
    ),
    L = new D();
  (c.handR.add(L),
    (c.weaponR = L),
    N(L, R, 'mkStaff', () => Lt([0, rn, 0], [0, G1, 0], 0.03, 7), i, { outline: r0 }),
    N(
      L,
      R,
      'mkStaffCaps',
      () =>
        t0([
          h0(wt(0.04, 0.04, 0.1, 8), [0, rn + 0.04, 0]),
          h0(wt(0.04, 0.04, 0.1, 8), [0, G1 - 0.04, 0]),
          ...(Tt()
            ? [
                h0(it(0.034, 0.01, 3, 10), [0, rn + 0.12, 0], [T0 / 2, 0, 0]),
                h0(it(0.034, 0.01, 3, 10), [0, G1 - 0.12, 0], [T0 / 2, 0, 0]),
              ]
            : []),
        ]),
      O0,
      { outline: r0 },
    ));
  const p = new R0();
  return (
    p.position.set(0, G1, 0),
    L.add(p),
    (c.anchors.weaponTip = p),
    c.sec.push((E) => {
      const k = E.time + E.seed,
        A = E.run;
      (S.rotation.set(0.5 + A * 1 + Math.sin(k * 2.3) * 0.08 + Math.sin(k * 15) * 0.14 * A, 0, -0.2),
        f &&
          f.rotation.set(
            0.42 + A * 0.95 + Math.sin(k * 2.6 + 1) * 0.08 + Math.sin(k * 16 + 2) * 0.14 * A,
            0,
            0.25,
          ));
      for (let $ = 0; $ < 3; $++)
        ((X[$].rotation.x = ($ ? 0.75 : 0.15) * (1 - A * 0.6) + Math.sin(k * 2 - $ * 0.7) * 0.12),
          (X[$].rotation.y = Math.sin(k * 1.5 - $ * 0.8) * 0.3));
    }),
    re(c, {
      styleObj: Wo,
      radius: 0.4,
      holdR: !0,
      runHz: 2.8,
      stride: 1,
      lean: 2,
      rest: g0({
        SRX: -0.5,
        SRZ: 0.3,
        ERX: -1.15,
        WR: 1.2,
        SLX: -0.2,
        SLZ: 0.35,
        ELX: -0.9,
        BX: 0.16,
        BY: -0.05,
        TX: 0.08,
        HX: -0.12,
        LRX: -0.3,
        LLX: -0.15,
        KR: 0.45,
        KL: 0.35,
      }),
      runPose: g0({ SRX: 0.9, SRZ: 0.3, ERX: -0.35, WR: 1.65, HX: -0.15 }),
      opts: e,
      key: ee + 'monkeyRogue',
    })
  );
}
function Co(e) {
  const t = Tt(),
    n = 15987178,
    r = 1908005,
    h = 14164524,
    u = 2789602,
    d = 1729714,
    l = 13349212,
    a = 3816004,
    s = fo(1, 0),
    { M: o, rig: i } = s;
  (i.add(M0(V0(0.21, 18, 12), o.t(u), { outline: w1, pos: [0, 0.01, -0.05], scale: [0.9, 0.82, 1.48] })),
    i.add(M0(V0(0.18, 14, 10), o.t(n), { outline: r0, pos: [0, -0.04, 0.1], scale: [0.86, 0.88, 1.06] })),
    t > 0 &&
      N(i, o, 'crBelt', () => h0(it(0.2, 0.016, 4, 18, 10), [0, 0.005, -0.08], null, [0.94, 0.86, 1]), O0, {
        outline: !1,
      }));
  const c = Rt('crWingIn', () => u0([0.19, 0, -0.01], [0.21, 0.042, 0.12], 14, 8)),
    R = Rt('crWingSec', () =>
      t0(
        [0, 1, 2, 3]
          .slice(0, t ? 4 : 3)
          .map((M) =>
            h0(_1(0.3, 0.13), [0.07 + M * (t ? 0.085 : 0.11), -0.012, -0.06], [0, 1.4 - M * 0.1, 0]),
          ),
      ),
    ),
    B = Rt('crWingOut', () => u0([0.08, 0, -0.02], [0.13, 0.035, 0.09], 12, 6)),
    Z = Rt('crPrim', () =>
      t0(
        [
          [0.52, -0.05],
          [0.52, 0.14],
          [0.48, 0.33],
          [0.42, 0.52],
          [0.36, 0.7],
        ]
          .slice(0, t ? 5 : 4)
          .map(([M, H], e0) =>
            h0(
              _1(M, 0.12, 0.016),
              [0.05 + e0 * 0.012, 0.004 * e0, -0.015 - e0 * 0.012],
              [0, t ? H : H * 1.2, -0.04],
            ),
          ),
      ),
    ),
    K = (M) => {
      const H = new D();
      (H.position.set(M * 0.15, 0.06, 0.03), (H.rotation.order = 'YZX'), i.add(H));
      const e0 = [M, 1, 1];
      (H.add(M0(c, o.t(n), { outline: r0, scale: e0 })), H.add(M0(R, o.t(r), { outline: r0, scale: e0 })));
      const D0 = new D();
      return (
        D0.position.set(M * 0.38, 0, 0),
        H.add(D0),
        D0.add(M0(B, o.t(n), { outline: r0, scale: e0 })),
        D0.add(M0(Z, o.t(r), { outline: r0, scale: e0 })),
        [H, D0]
      );
    };
  (([s.wingR, s.wristR] = K(-1)), ([s.wingL, s.wristL] = K(1)));
  const y = new D();
  (y.position.set(0, 0, -0.3),
    i.add(y),
    (s.tailP = y),
    N(
      y,
      o,
      'crTail',
      () => t0([-0.3, 0, 0.3].map((M) => h0(_1(0.22, 0.1), [0, 0, 0.02], [0, T0 / 2 + M, 0]))),
      n,
      { outline: r0 },
    ),
    N(
      y,
      o,
      'crBustle',
      () =>
        t0(
          [-0.35, 0, 0.35]
            .slice(t ? 0 : 1, t ? 3 : 2)
            .map((M) => h0(_1(0.24, 0.09), [M * 0.12, 0.03, 0.04], [0, T0 / 2 + M * 0.6, -0.35])),
        ),
      r,
      { outline: r0 },
    ));
  const S = (M) => {
    const H = new D();
    (H.position.set(M * 0.07, -0.12, 0),
      i.add(H),
      H.add(M0(V0(0.05, 8, 6), o.t(n), { pos: [0, -0.01, 0], scale: [1, 1.3, 1] })),
      H.add(M0(An(0.018, 0.2, 5), o.t(a), { pos: [0, -0.15, 0] })));
    const e0 = new D();
    return (
      e0.position.set(0, -0.27, 0),
      H.add(e0),
      N(
        e0,
        o,
        'crTalons',
        () =>
          t0([
            H0([-0.015, 0, 0], [-0.4, -0.5, 1], 0.08, 0.014, 4),
            H0([0.015, 0, 0], [0.4, -0.5, 1], 0.08, 0.014, 4),
            H0([0, 0, 0], [0, -0.45, 1], 0.09, 0.015, 4),
            H0([0, 0, -0.01], [0, -0.5, -1], 0.06, 0.013, 4),
          ]),
        a,
        { outline: !1 },
      ),
      [H, e0]
    );
  };
  (([s.legR, s.footR] = S(-1)), ([s.legL, s.footL] = S(1)));
  const f = qt(new D());
  (f.position.set(0, -0.02, 0),
    s.footR.add(f),
    N(
      f,
      o,
      'crBlade',
      () => t0([h0(le(0.03, 0.009, 0.46), [0, 0, 0.27]), H0([0, 0, 0.5], [0, 0, 1], 0.07, 0.016, 4)]),
      J1,
      { outline: r0 },
    ),
    N(
      f,
      o,
      'crHilt',
      () => t0([h0(le(0.1, 0.022, 0.026), [0, 0, 0.03]), h0(V0(0.02, 6, 4), [0, 0, -0.12])]),
      O0,
      { outline: !1 },
    ),
    N(f, o, 'crGrip', () => Lt([0, 0, -0.11], [0, 0, 0.02], 0.016, 5), te, { outline: !1 }),
    t > 0 &&
      N(f, o, 'crTassel', () => H0([0, -0.01, -0.13], [0, -0.6, -1], 0.12, 0.03, 5), u, { outline: !1 }));
  const X = new R0();
  (X.position.set(0, 0, 0.57), f.add(X));
  const L = new D();
  (L.position.set(0, 0.08, 0.19),
    i.add(L),
    (s.neck = L),
    N(L, o, 'crNeck', () => Lt([0, -0.03, -0.05], [0, 0.13, 0.26], 0.06, 8, 0.042), r, { outline: r0 }),
    N(L, o, 'crScarf', () => h0(it(0.066, 0.02, 4, 14, 8), [0, 0, 0], [-0.55, 0, 0]), u, { outline: !1 }));
  const p = se(L, o.t(d), [0, 0.04, -0.05], 0.05, t ? 0.2 : 0.24, 0.016),
    E = new D();
  (E.position.set(0, 0.15, 0.29), L.add(E), (s.head = E), (s.headTop = E), E.scale.setScalar(1.12));
  const k = 0.13 * 0.9,
    A = 0.13 * 0.92,
    $ = 0.13 * 1.05;
  (E.add(M0(V0(0.13, 18, 12), o.t(n), { outline: w1, scale: [0.9, 0.92, 1.05] })),
    N(E, o, 'crCheek', () => u0([0, -0.07, 0.03], [0.105, 0.072, 0.12], 12, 8), r, { outline: !1 }),
    N(E, o, 'crCrown', () => u0([0, 0.085, 0.035], [0.075, 0.05, 0.085], 10, 6), h, { outline: !1 }),
    N(E, o, 'crBeak', () => H0([0, -0.025, 0.1], [0, -0.14, 1], 0.32, 0.032, 7), l, { outline: r0 }));
  const i0 = new D();
  (i0.position.set(0, -0.045, 0.1),
    E.add(i0),
    (s.jaw = i0),
    N(i0, o, 'crJaw', () => H0([0, 0, 0], [0, -0.1, 1], 0.27, 0.02, 5), l, { outline: !1 }),
    N(
      E,
      o,
      'crBand',
      () => h0(it(0.122, 0.015, 4, 16, 10), [0, 0.035, -0.015], [T0 / 2 + 0.45, 0, 0], [0.96, 1, 1]),
      u,
      { outline: !1 },
    ));
  const W = se(E, o.t(u), [-0.015, 0, -0.13], 0.04, 0.17, 0.014),
    O = t ? se(E, o.t(u), [0.02, 0, -0.125], 0.035, 0.14, 0.014) : null;
  s.eyes = po(E, {
    abc: [k, A, $],
    x: 0.062,
    y: 0.028,
    w: 0.03,
    h: 0.034,
    pupil: 1313800,
    iris: 14721056,
    roll: 0.1,
    brow: { y: 0.072, x: 0.058, r: 0.011, len: 0.05, angle: 0.5, color: r, lift: 0.01 },
  });
  const m = new R0();
  (m.position.set(0, -0.06, 0.42), E.add(m));
  const P = new R0();
  (P.position.set(0, -0.06, 0.06), s.footR.add(P));
  const v = new R0();
  (v.position.set(0, -0.06, 0.06), s.footL.add(v));
  const U = new R0();
  return (
    U.position.set(0, -0.05, 0.15),
    i.add(U),
    (s.anchors = { handR: P, handL: v, mouth: m, head: E, chest: U, weaponTip: X }),
    s.joints.push(s.wingR, s.wristR, s.wingL, s.wristL, s.legR, s.legL, s.footR, s.footL, s.tailP, i0, f),
    s.sec.push((M) => {
      const H = M.time + M.seed,
        e0 = M.run;
      ((f.rotation.x = -(s.legR.rotation.x + s.footR.rotation.x) + 0.18),
        p.rotation.set(1.2 + e0 * 0.25 + Math.sin(H * 9) * 0.12, 0, 0.1),
        W.rotation.set(1.3 + e0 * 0.2 + Math.sin(H * 10) * 0.15, 0, -0.15),
        O && O.rotation.set(1.2 + e0 * 0.2 + Math.sin(H * 11 + 1) * 0.15, 0, 0.2));
    }),
    re(s, {
      pose: Lo,
      apply: Ro,
      deadAxis: 'z',
      deadLift: -2.45,
      radius: 0.45,
      pelvisY: 0,
      opts: e,
      key: ee + 'craneFencer',
      sphere: new xn(new w0(0, -1.1, 0), 2.9),
    })
  );
}
function Fo() {
  return Rt('mtScythe', () => {
    const e = new Qt();
    (e.moveTo(0.01, -0.02),
      e.quadraticCurveTo(-0.07, -0.36, 0.25, -0.5),
      e.quadraticCurveTo(0.11, -0.35, 0.11, -0.02));
    const t = new Jt(e, { depth: 0.018, bevelEnabled: !1, curveSegments: We(6, 2, 3) });
    return (t.deleteAttribute('uv'), t.translate(0, 0, -0.009), t.rotateY(-T0 / 2), t);
  });
}
const aa = g0({
    SRX: -2.6,
    SRZ: 0.35,
    ERX: -1.1,
    TY: -0.45,
    HY: 0.3,
    BX: -0.08,
    SLX: -0.7,
    SLZ: 0.2,
    ELX: -1.9,
    LRX: 0.3,
    LLX: -0.3,
    KR: 0.2,
  }),
  oa = g0({
    SRX: -0.95,
    SRZ: -0.15,
    ERX: -0.25,
    TY: 0.55,
    HY: -0.4,
    BX: 0.32,
    BF: 0.28,
    BY: -0.1,
    SLX: -0.7,
    SLZ: 0.2,
    ELX: -1.9,
    LRX: 0.6,
    LLX: -0.55,
    KL: 0.45,
    KR: 0.15,
  }),
  $o = {
    atk: [aa, oa],
    atk2: [Jn(aa), Jn(oa)],
    cast: g0({
      SRX: -2.5,
      SLX: -2.5,
      SRZ: 0.5,
      SLZ: 0.5,
      ERX: -1.2,
      ELX: -1.2,
      HX: -0.25,
      BX: -0.12,
      BY: 0.02,
      TX: -0.06,
      KR: 0.15,
      KL: 0.15,
    }),
    castUp: [
      g0({
        SRX: -2.9,
        SLX: -2.9,
        SRZ: 0.45,
        SLZ: 0.45,
        ERX: -0.7,
        ELX: -0.7,
        HX: -0.3,
        BX: -0.15,
        BY: 0.04,
        TX: -0.06,
      }),
      g0({
        SRX: -0.85,
        SLX: -0.85,
        SRZ: -0.25,
        SLZ: -0.25,
        ERX: -0.15,
        ELX: -0.15,
        BX: 0.5,
        BY: -0.16,
        TX: 0.12,
        LRX: -0.5,
        LLX: -0.5,
        KR: 0.85,
        KL: 0.85,
      }),
    ],
    spin: g0({ ERX: -0.5, ELX: -0.5 }, yn),
    dash: g0({
      BX: 0.65,
      BY: -0.16,
      BF: 0.2,
      HX: -0.5,
      SRX: 0.9,
      SLX: 0.9,
      SRZ: 0.3,
      SLZ: 0.3,
      ERX: -1.6,
      ELX: -1.6,
      LRX: -0.9,
      KR: 0.9,
      LLX: 0.9,
      KL: 0.4,
    }),
  };
function Po(e) {
  const t = Tt(),
    n = 9228090,
    r = 5937704,
    h = 1546834,
    u = 1011258,
    d = 1919536,
    l = 14216780,
    a = 10935398,
    o = Re({
      scale: 0.86,
      tw: 0.78,
      jacket: h,
      hem: u,
      pants: d,
      forearm: n,
      hand: n,
      cuff: O0,
      fur: n,
      headGeo: () =>
        Rt('mtHead', () =>
          t0([
            u0([0, 0.07, -0.02], [Te * 1, Te * 0.6, Te * 0.76], t ? 22 : 12, t ? 14 : 8),
            H0([0, 0.06, 0.03], [0, -1, 0.42], 0.42, 0.3, t ? 12 : 7),
          ]),
        ),
      face: { none: !0, skin: n },
    }),
    { M: i, torso: c, head: R, rig: B } = o;
  (Se(o, { sash: te, collar: O0, tail: 0.18 }),
    N(
      R,
      i,
      'mtEyes',
      () =>
        t0([
          u0([-0.35, 0.15, 0.08], [0.16, 0.19, 0.17], 14, 10),
          u0([0.35, 0.15, 0.08], [0.16, 0.19, 0.17], 14, 10),
        ]),
      l,
      { outline: r0 },
    ),
    (o.eyes = []));
  for (const y of [-1, 1]) {
    const S = new D();
    (S.position.set(y * 0.405, 0.15, 0.235),
      (S.rotation.y = y * 0.4),
      R.add(S),
      o.eyes.push(S),
      S.add(M0(V0(1, 10, 8), h1(1054216), { outline: !1, scale: [0.045, 0.07, 0.02] })),
      t > 0 &&
        S.add(
          M0(V0(1, 6, 4), h1(16777215), {
            outline: !1,
            pos: [-y * 0.01, 0.03, 0.016],
            scale: [0.016, 0.018, 0.008],
          }),
        ));
    const f = new D();
    (f.position.set(y * 0.26, 0.35, 0.18),
      f.rotation.set(-0.3, 0, y * 0.45),
      R.add(f),
      f.add(
        M0(t === 2 ? An(0.02, 0.1, 5) : le(0.14, 0.04, 0.03), h1(1451020), {
          outline: !1,
          rot: [0, 0, t === 2 ? T0 / 2 : 0],
        }),
      ));
  }
  (N(
    R,
    i,
    'mtMandibles',
    () =>
      t0([
        H0([-0.05, -0.28, 0.2], [0.35, -1, 0.35], 0.1, 0.03, 4),
        H0([0.05, -0.28, 0.2], [-0.35, -1, 0.35], 0.1, 0.03, 4),
      ]),
    4155932,
    { outline: !1 },
  ),
    N(
      R,
      i,
      'mtAntennae',
      () =>
        t0(
          t
            ? [
                Lt([-0.07, 0.28, 0.14], [-0.17, 0.62, 0.02], 0.014, 4, 0.011),
                Lt([-0.17, 0.62, 0.02], [-0.36, 0.8, -0.2], 0.011, 4, 0.007),
                Lt([0.07, 0.28, 0.14], [0.17, 0.62, 0.02], 0.014, 4, 0.011),
                Lt([0.17, 0.62, 0.02], [0.36, 0.8, -0.2], 0.011, 4, 0.007),
              ]
            : [
                Lt([-0.07, 0.28, 0.14], [-0.3, 0.75, -0.12], 0.016, 4, 0.009),
                Lt([0.07, 0.28, 0.14], [0.3, 0.75, -0.12], 0.016, 4, 0.009),
              ],
        ),
      r,
      { outline: !1 },
    ),
    N(
      c,
      i,
      'mtWings',
      () =>
        t0([
          h0(V0(1, 12, 8), [-0.07, 0.16, -0.22], [0.22, 0.1, 0.12], [0.13, 0.44, 0.03]),
          h0(V0(1, 12, 8), [0.07, 0.16, -0.23], [0.22, -0.1, -0.12], [0.13, 0.44, 0.03]),
        ]),
      a,
      { outline: r0 },
    ));
  const Z = tn(
    o,
    B,
    [0, -0.02, -0.16],
    [['mtAbd', () => t0([u0([0, 0, -0.17], [0.13, 0.12, 0.25], 12, 8)]), n, 0.3]],
  );
  t > 0 &&
    N(
      Z[0],
      i,
      'mtAbdBands',
      () =>
        t0(
          [0, 1].map((y) =>
            h0(it(0.11 - y * 0.02, 0.012, 3, 12, 8), [0, 0, -0.12 - y * 0.12], null, [1.05, 1, 1]),
          ),
        ),
      r,
      { outline: !1 },
    );
  for (const y of [o.elR, o.elL])
    (y.add(M0(Fo(), i.t(J1), { outline: r0 })),
      t > 0 &&
        N(
          y,
          i,
          'mtSpikes',
          () => t0([0, 1, 2].map((S) => H0([0, -0.05 - S * 0.045, 0.045], [0, -0.3, 1], 0.05, 0.014, 4))),
          r,
          { outline: !1 },
        ));
  const K = new R0();
  return (
    K.position.set(0, -0.5, 0.25),
    o.elR.add(K),
    (o.anchors.weaponTip = K),
    o.sec.push((y) => {
      const S = y.time + y.seed,
        f = y.run;
      Z[0].rotation.set(-0.35 + f * 0.25 + Math.sin(S * 1.6) * 0.06, Math.sin(S * 1.1) * 0.1, 0);
    }),
    re(o, {
      styleObj: $o,
      radius: 0.4,
      holdR: !0,
      holdL: !0,
      runHz: 2.5,
      stride: 0.95,
      lean: 2,
      rest: g0({
        SRX: -1.55,
        SLX: -1.45,
        SRZ: 0.08,
        SLZ: 0.08,
        ERX: 1.2,
        ELX: 1.15,
        BX: 0.12,
        BY: -0.04,
        KR: 0.3,
        KL: 0.25,
        LRX: -0.15,
        LLX: -0.05,
        HX: -0.12,
        TY: -0.12,
        HY: 0.1,
      }),
      runPose: g0({ SRX: -1.5, SLX: -1.5, SRZ: 0.08, SLZ: 0.08, ERX: 1.25, ELX: 1.25, HX: -0.25, BY: -0.04 }),
      opts: e,
      key: ee + 'mantis',
    })
  );
}
function No(e) {
  const t = Tt(),
    n = 5665850,
    r = 3822374,
    h = 14865818,
    u = 8142022,
    d = 5777562,
    l = 2761272,
    a = 4860444,
    s = Re({
      scale: 1.14,
      tw: 1.18,
      jacket: u,
      hem: d,
      pants: l,
      upper: n,
      shoulder: u,
      forearm: n,
      hand: n,
      cuff: O0,
      fur: n,
      armThick: 1.25,
      legThick: 1.15,
      face: {
        eyeColor: 1446408,
        iris: 15781920,
        eyeW: 0.06,
        eyeH: 0.064,
        eyeX: 0.15,
        eyeY: 0.14,
        eyeLift: 0.045,
        brow: { color: 1844240, angle: 0.55, r: 0.024, len: 0.09, dy: 0, lift: 0.07 },
      },
    }),
    { M: o, torso: i, head: c, rig: R, tw: B } = s;
  (Se(s, { sash: O0, collar: O0, frog: null, tail: 0.2 }),
    c.scale.set(0.95, 0.84, 0.95),
    N(
      c,
      o,
      'crocSnout',
      () =>
        t0([
          u0([0, -0.08, 0.42], [0.21, 0.1, 0.38], 16, 10),
          u0([-0.15, 0.13, 0.27], [0.1, 0.085, 0.09], 10, 8),
          u0([0.15, 0.13, 0.27], [0.1, 0.085, 0.09], 10, 8),
        ]),
      n,
      { outline: r0 },
    ),
    N(c, o, 'crocJaw', () => u0([0, -0.18, 0.38], [0.185, 0.07, 0.33], 14, 8), h, { outline: r0 }),
    t > 0 &&
      N(
        c,
        o,
        'crocNostrils',
        () =>
          t0([
            u0([-0.055, 0.015, 0.74], [0.035, 0.025, 0.03], 8, 5),
            u0([0.055, 0.015, 0.74], [0.035, 0.025, 0.03], 8, 5),
          ]),
        r,
        { outline: !1 },
      ),
    N(
      c,
      o,
      'crocTeeth',
      () => {
        const X = [],
          L = t === 2 ? 5 : t ? 4 : 2;
        for (const p of [-1, 1])
          for (let E = 0; E < L; E++) {
            const k = 0.28 + (0.4 * E) / (L - 1),
              A = p * (0.19 * Math.sqrt(Math.max(0.15, 1 - ((k - 0.42) / 0.38) ** 2)) - 0.012);
            X.push(H0([A, -0.12, k], [p * 0.15, -1, 0], 0.075, 0.022, 4));
          }
        return t0(X);
      },
      16775920,
      { outline: !1 },
    ),
    t > 0 &&
      N(
        c,
        o,
        'crocHeadScutes',
        () => t0([_t([0, 1, -0.25], 0.09, 0.05), _t([0, 0.8, -0.6], 0.09, 0.05)]),
        r,
        { outline: !1 },
      ));
  const Z = Ha(0.2, B) * Ie;
  (i.add(M0(V0(1, 14, 10), o.t(h), { outline: !1, pos: [0, 0.19, Z - 0.1], scale: [0.2, 0.26, 0.13] })),
    t === 2 &&
      N(
        i,
        o,
        'crocBellyLines|' + B,
        () =>
          t0(
            [0.1, 0.18, 0.26, 0.34].map((X) =>
              h0(
                le(0.22 - Math.abs(X - 0.2) * 0.4, 0.012, 0.01),
                [0, X, Z + 0.025 - Math.abs(X - 0.2) * 0.1],
                [-0.15 + (X - 0.2) * 0.8, 0, 0],
              ),
            ),
          ),
        r,
        { outline: !1 },
      ));
  const K = tn(
    s,
    R,
    [0, 0.02, -0.26],
    [
      ['crocTail0', () => u0([0, 0, -0.2], [0.15, 0.12, 0.28], 12, 8), n, 0.36],
      ['crocTail1', () => u0([0, 0, -0.16], [0.105, 0.085, 0.24], 12, 8), n, 0.3],
      ['crocTail2', () => t0([H0([0, 0, -0.02], [0, 0, -1], 0.3, 0.075, 7)]), n, 0.3],
    ],
  );
  t > 0 &&
    (N(
      K[0],
      o,
      'crocScutes0',
      () => t0([0, 1, 2].map((X) => H0([0, 0.1, -0.08 - X * 0.12], [0, 1, -0.3], 0.08, 0.035, 4))),
      r,
      { outline: !1 },
    ),
    N(
      K[1],
      o,
      'crocScutes1',
      () => t0([0, 1].map((X) => H0([0, 0.07, -0.06 - X * 0.12], [0, 1, -0.3], 0.065, 0.03, 4))),
      r,
      { outline: !1 },
    ));
  const y = 0.62,
    S = new D();
  (s.handR.add(S),
    (s.weaponR = S),
    N(S, o, 'crocHaft', () => Lt([0, -0.16, 0], [0, y, 0], 0.03, 7, 0.036), a, { outline: r0 }),
    N(
      S,
      o,
      'crocBands',
      () =>
        t0([
          h0(wt(0.045, 0.045, 0.05, 8), [0, y - 0.13, 0]),
          h0(V0(0.04, 8, 6), [0, -0.17, 0]),
          ...(t ? [h0(it(0.036, 0.01, 3, 10), [0, 0.12, 0], [T0 / 2, 0, 0])] : []),
        ]),
      O0,
      { outline: !1 },
    ),
    N(
      S,
      o,
      'crocBall',
      () => {
        const X = [h0(V0(0.12, 12, 8), [0, y, 0])],
          L = t
            ? [
                [1, 0, 0],
                [-1, 0, 0],
                [0, 1, 0],
                [0, 0, 1],
                [0, 0, -1],
                [0.7, 0.7, 0],
                [-0.7, 0.7, 0],
                [0, 0.7, 0.7],
                [0, 0.7, -0.7],
                [0.7, -0.4, 0.6],
                [-0.7, -0.4, 0.6],
                [0.7, -0.4, -0.6],
                [-0.7, -0.4, -0.6],
              ]
            : [
                [1, 0, 0],
                [-1, 0, 0],
                [0, 1, 0],
                [0, 0, 1],
                [0, 0, -1],
              ];
        for (const p of L) {
          const E = Math.hypot(...p);
          X.push(H0([(p[0] / E) * 0.1, y + (p[1] / E) * 0.1, (p[2] / E) * 0.1], p, 0.1, 0.035, 4));
        }
        return t0(X);
      },
      J1,
      { outline: r0 },
    ));
  const f = new R0();
  return (
    f.position.set(0, y + 0.12, 0),
    S.add(f),
    (s.anchors.weaponTip = f),
    s.sec.push((X) => {
      const L = X.time + X.seed,
        p = X.run,
        E = Math.sin(L * (1.6 + p * 4.5));
      (K[0].rotation.set(-0.5 + p * 0.15, E * 0.18, 0),
        K[1].rotation.set(0.15, Math.sin(L * (1.6 + p * 4.5) - 0.8) * 0.25, 0),
        K[2].rotation.set(0.15, Math.sin(L * (1.6 + p * 4.5) - 1.6) * 0.3, 0));
    }),
    re(s, {
      style: 'sabre',
      radius: 0.55,
      holdR: !0,
      runHz: 1.6,
      stride: 0.75,
      lean: 1.4,
      deadLift: 0.3,
      rest: g0({
        SRX: -0.4,
        SRZ: 0.3,
        ERX: -1.25,
        WR: 0.45,
        SLX: -0.1,
        SLZ: 0.3,
        ELX: -0.6,
        BX: 0.08,
        BY: -0.03,
        KR: 0.25,
        KL: 0.2,
        LRX: -0.15,
        LLX: -0.05,
      }),
      opts: e,
      key: ee + 'croc',
    })
  );
}
const e1 = 0.56,
  D1 = -0.46,
  Yt = 0.14,
  vo = {
    atk: [
      g0({
        SRX: -0.35,
        SLX: -0.35,
        SRZ: -0.15,
        SLZ: -0.15,
        ERX: -1.5,
        ELX: -1.5,
        BX: -0.12,
        BF: -0.1,
        TX: -0.06,
        LRX: 0.25,
        LLX: -0.3,
        KR: 0.2,
      }),
      g0({
        SRX: -1.45,
        SLX: -1.45,
        SRZ: -0.2,
        SLZ: -0.2,
        ERX: -0.1,
        ELX: -0.1,
        BX: 0.38,
        BF: 0.32,
        BY: -0.08,
        HX: -0.25,
        LRX: 0.6,
        LLX: -0.6,
        KL: 0.4,
      }),
    ],
    atk2: [ta, ea],
    cast: g0({
      SRX: -0.9,
      SLX: -0.9,
      SRZ: -0.15,
      SLZ: -0.15,
      ERX: -0.5,
      ELX: -0.5,
      BX: 0.3,
      BY: -0.12,
      HX: -0.2,
      LRX: -0.5,
      LLX: -0.5,
      KR: 0.7,
      KL: 0.7,
      LRZ: 0.25,
      LLZ: 0.25,
    }),
    castUp: [ta, ea],
    spin: g0({
      SRX: -1.2,
      SLX: -1.2,
      SRZ: -0.1,
      SLZ: -0.1,
      ERX: -0.3,
      ELX: -0.3,
      BX: 0.1,
      LRZ: 0.2,
      LLZ: 0.2,
    }),
    dash: g0({
      BX: 0.45,
      BY: -0.1,
      BF: 0.2,
      HX: 0.35,
      TX: 0.12,
      SRX: -1.25,
      SLX: -1.25,
      SRZ: -0.2,
      SLZ: -0.2,
      ERX: -0.35,
      ELX: -0.35,
      LRX: -0.85,
      KR: 0.75,
      LLX: 0.85,
      KL: 0.35,
    }),
  };
function Io(e) {
  const t = Tt(),
    n = 9146522,
    r = 6054252,
    h = 2971844,
    u = 1916044,
    d = 1975360,
    l = 14733482,
    a = 10104350,
    s = 7216660,
    o = Re({
      scale: 1.45,
      tw: 1.32,
      jacket: h,
      hem: u,
      pants: d,
      forearm: n,
      hand: r,
      cuff: O0,
      fur: n,
      armThick: 1.55,
      legThick: 1.35,
      face: {
        eyeColor: 1708044,
        iris: 9054740,
        eyeW: 0.05,
        eyeH: 0.054,
        eyeX: 0.19,
        eyeY: 0.06,
        brow: { color: 2763316, angle: 0.62, r: 0.03, len: 0.11, dy: 0.012 },
      },
    }),
    { M: i, torso: c, head: R, rig: B, tw: Z } = o;
  (R.scale.setScalar(0.88),
    (R.position.y = 0.33),
    Se(o, { sash: te, collar: O0, tail: 0.22 }),
    N(
      R,
      i,
      'rhMuzzle',
      () =>
        t0([
          u0([0, -0.14, 0.3], [0.27, 0.21, 0.24], 16, 12),
          u0([0, -0.27, 0.27], [0.18, 0.08, 0.16], 12, 8),
        ]),
      n,
      { outline: r0 },
    ),
    N(
      R,
      i,
      'rhHorns',
      () =>
        t0([
          ...m1(
            [
              [0, -0.04, 0.45],
              [0, 0.14, 0.59],
              [0, 0.35, 0.65],
              [0, 0.55, 0.57],
            ],
            0.135,
            0.03,
            t ? 8 : 6,
          ),
          ...m1(
            [
              [0, 0.13, 0.33],
              [0, 0.23, 0.37],
              [0, 0.31, 0.34],
            ],
            0.065,
            0.02,
            t ? 6 : 4,
          ),
        ]),
      l,
      { outline: r0 },
    ),
    t > 0 &&
      N(R, i, 'rhHornRing', () => h0(it(0.11, 0.022, 4, 14), [0, 0.02, 0.5], [T0 / 2 - 0.6, 0, 0]), O0, {
        outline: !1,
      }),
    t > 0 &&
      N(
        R,
        i,
        'rhNostrils',
        () =>
          t0([
            u0([-0.09, -0.16, 0.53], [0.03, 0.022, 0.02], 6, 4),
            u0([0.09, -0.16, 0.53], [0.03, 0.022, 0.02], 6, 4),
          ]),
        te,
        { outline: !1 },
      ),
    N(
      R,
      i,
      'rhEars',
      () =>
        t0([
          H0([-0.27, 0.24, -0.08], [-0.6, 1, -0.2], 0.2, 0.09, 6),
          H0([0.27, 0.24, -0.08], [0.6, 1, -0.2], 0.2, 0.09, 6),
        ]),
      r,
      { outline: r0 },
    ),
    t > 0 &&
      N(
        c,
        i,
        'rhQuilt|' + Z,
        () =>
          t0(
            [0.15, 0.3].map((L) =>
              h0(it(Ha(L, Z) + 0.004, 0.012, 3, 26), [0, L, 0], [T0 / 2, 0, 0], [1, Ie, 1]),
            ),
          ),
        u,
        { outline: !1 },
      ),
    N(
      c,
      i,
      'rhPlate|' + Z,
      () => {
        const L = new R0();
        return (
          mn(L, 0, 0.27, Z, 0.02),
          L.updateMatrix(),
          t0([h0(wt(0.2, 0.2, 0.05, 16, !1), [0, 0, 0], [T0 / 2, 0, 0], [1, 0.85, 1]).applyMatrix4(L.matrix)])
        );
      },
      O0,
      { outline: r0 },
    ),
    t > 0 &&
      N(
        c,
        i,
        'rhPlateBoss|' + Z,
        () => {
          const L = new R0();
          return (
            mn(L, 0, 0.27, Z, 0.05),
            L.updateMatrix(),
            h0(V0(0.06, 10, 6), null, null, [1, 1, 0.5]).applyMatrix4(L.matrix)
          );
        },
        u,
        { outline: !1 },
      ));
  for (const [L, p] of [
    [o.shR, -1],
    [o.shL, 1],
  ])
    L.add(M0(wo(), i.t(O0), { pos: [p * 0.03, 0.01, 0], rot: [0, 0, -p * 0.35], scale: 1.1, outline: r0 }));
  for (const L of [o.elR, o.elL])
    L.add(M0(wt(0.1, 0.11, 0.1, 10), i.t(xo), { pos: [0, -0.08, 0], outline: !1 }));
  const K = qt(new D());
  (c.add(K),
    N(K, i, 'rhLog', () => h0(wt(Yt, Yt * 1.06, e1 - D1, 12), [0, 0, (e1 + D1) / 2], [T0 / 2, 0, 0]), a, {
      outline: w1,
    }),
    N(
      K,
      i,
      'rhLogBrass',
      () =>
        t0([
          h0(wt(Yt + 0.03, Yt + 0.03, 0.12, 12), [0, 0, e1], [T0 / 2, 0, 0]),
          h0(V0(Yt * 0.75, 12, 8), [0, 0, e1 + 0.06], null, [1, 1, 0.45]),
          h0(wt(Yt + 0.025, Yt + 0.025, 0.06, 12), [0, 0, D1 + 0.02], [T0 / 2, 0, 0]),
          ...[-0.24, 0.3].map((L) =>
            h0(
              t === 0 ? wt(Yt + 0.018, Yt + 0.018, 0.045, 12) : it(Yt + 0.008, 0.02, 4, 14),
              [0, 0, L],
              t === 0 ? [T0 / 2, 0, 0] : null,
            ),
          ),
        ]),
      O0,
      { outline: r0 },
    ),
    t > 0 &&
      N(
        K,
        i,
        'rhLogEnd',
        () => h0(wt(Yt * 0.75, Yt * 0.75, 0.02, 10), [0, 0, D1 - 0.012], [T0 / 2, 0, 0]),
        s,
        { outline: !1 },
      ));
  const y = new R0();
  (y.position.set(0, 0, e1 + 0.12), K.add(y), (o.anchors.weaponTip = y));
  const S = new w0(),
    f = new w0(),
    X = new w0(0.62, 0.3, -0.12);
  return (
    o.sec.push((L) => {
      if (
        (o.handR.getWorldPosition(S),
        o.handL.getWorldPosition(f),
        c.worldToLocal(S),
        c.worldToLocal(f),
        S.add(f).multiplyScalar(0.5),
        K.position.set(0, S.y + 0.02, S.z - 0.05),
        K.rotation.set(-0.08 - Math.max(0, S.y - 0.5) * 0.25, 0, 0),
        L.deadAmt > 0)
      ) {
        const p = Za(0, 1, L.deadAmt);
        (K.position.lerp(X, p), (K.rotation.x += (T0 / 2 - K.rotation.x) * p));
      }
    }),
    re(o, {
      styleObj: vo,
      radius: 0.72,
      holdR: !0,
      holdL: !0,
      runHz: 1.1,
      stride: 0.7,
      lean: 1.4,
      deadLift: 0.36,
      rest: g0({
        SRX: -0.7,
        SLX: -0.7,
        SRZ: -0.12,
        SLZ: -0.12,
        ERX: -0.95,
        ELX: -0.95,
        BX: 0.06,
        BY: -0.02,
        HX: 0.05,
        KR: 0.15,
        KL: 0.15,
        LRX: -0.1,
      }),
      opts: e,
      key: ee + 'rhinoRam',
    })
  );
}
function sa(e, t, n, r) {
  const h =
      t === 3
        ? [
            [-0.055, 0],
            [0.055, 0],
            [0, 0.06],
          ]
        : [
            [0, 0.02],
            ...[0, 1, 2, 3, 4, 5]
              .slice(0, t - 1)
              .map((l) => [
                Math.cos((l * na) / (t - 1) + 0.4) * r * 2.05,
                Math.sin((l * na) / (t - 1) + 0.4) * r * 2.05,
              ]),
          ],
    u = Rt(e + 'T', () => t0(h.map(([l, a], s) => h0(wt(r, r, n, 8), [l, s ? 0 : 0.05, a])))),
    d = Rt(e + 'C', () =>
      t0(
        h.flatMap(([l, a], s) => [
          H0([l, (s ? 0 : 0.05) + n / 2, a], [0, 1, 0], r * 2.1, r * 1.12, 7),
          ...(Tt() ? [Lt([l, -n / 2, a], [l * 1.3, -n / 2 - 0.2, a * 1.3], 0.01, 4)] : []),
        ]),
      ),
    );
  return [u, d];
}
function Uo(e) {
  const t = Tt(),
    n = 7227954,
    r = 3810840,
    h = 14917010,
    u = 16183003,
    d = 16037916,
    l = 13273614,
    a = 3811878,
    s = 14034460,
    o = 16179880,
    i = Re({
      scale: 0.97,
      tw: 1.3,
      jacket: d,
      hem: l,
      pants: a,
      forearm: n,
      hand: r,
      cuff: A1,
      fur: n,
      legThick: 1.15,
      armThick: 1.1,
      face: {
        eyeColor: 1905423,
        iris: 6960152,
        eyeW: 0.07,
        eyeH: 0.084,
        eyeX: 0.16,
        eyeY: 0.06,
        brow: { color: r, angle: 0.4, r: 0.024, len: 0.085, dy: 0.03 },
      },
    }),
    { M: c, torso: R, head: B } = i;
  (Se(i, { sash: s, collar: s, frog: s, tail: 0.18 }),
    N(B, c, 'bpSnout', () => h0(wt(0.13, 0.155, 0.2, 12), [0, -0.12, 0.43], [T0 / 2, 0, 0]), n, {
      outline: r0,
    }),
    N(
      B,
      c,
      'bpDisc',
      () => h0(wt(0.125, 0.125, 0.03, 12), [0, -0.12, 0.535], [T0 / 2, 0, 0], [1, 0.85, 1]),
      h,
      { outline: !1 },
    ),
    t > 0 &&
      N(
        B,
        c,
        'bpNostrils',
        () =>
          t0([
            u0([-0.045, -0.12, 0.552], [0.022, 0.03, 0.01], 6, 4),
            u0([0.045, -0.12, 0.552], [0.022, 0.03, 0.01], 6, 4),
          ]),
        5909028,
        { outline: !1 },
      ),
    N(
      B,
      c,
      'bpTusks',
      () =>
        t0(
          [-1, 1].flatMap((O) =>
            m1(
              [
                [O * 0.1, -0.22, 0.47],
                [O * 0.17, -0.16, 0.54],
                [O * 0.2, -0.02, 0.53],
              ],
              0.042,
              0.014,
              t ? 6 : 4,
            ),
          ),
        ),
      u,
      { outline: r0 },
    ),
    N(
      B,
      c,
      'bpEars',
      () =>
        t0([
          H0([-0.26, 0.24, -0.05], [-0.95, 0.55, 0.3], 0.22, 0.1, 5),
          H0([0.26, 0.24, -0.05], [0.95, 0.55, 0.3], 0.22, 0.1, 5),
        ]),
      r,
      { outline: r0 },
    ),
    N(
      B,
      c,
      'bpCrest',
      () =>
        t0([
          _t([0, 1, 0.25], 0.16, 0.07),
          _t([0, 1, -0.15], 0.18, 0.075),
          _t([0, 0.75, -0.65], 0.17, 0.07),
          ...(t ? [_t([0, 0.35, -0.95], 0.15, 0.065)] : []),
        ]),
      r,
      { outline: r0 },
    ),
    N(
      B,
      c,
      'bpBand',
      () => h0(ro(0.405, 0.04, 6, 30, 12), [0, 0.15, -0.03], [T0 / 2 + 0.42, 0, 0], [1, 0.96, 1]),
      s,
      { outline: !1 },
    ));
  const Z = c.t(s),
    K = se(B, Z, [0.05, 0.02, -0.42], 0.07, 0.24, 0.02),
    y = t ? se(B, Z, [0.13, 0.02, -0.39], 0.06, 0.2, 0.02) : null;
  N(i.rig, c, 'bpTail', () => h0(it(0.05, 0.016, 4, 10, 8), [0, 0.04, -0.37], [0, T0 / 2, 0]), n, {
    outline: !1,
  });
  const S = new D();
  (S.position.set(0.02, 0.28, -0.36), S.rotation.set(-0.15, 0, 0.35), R.add(S));
  const [f, X] = sa('bpBack', 3, 0.36, 0.05);
  (S.add(M0(f, c.t(s), { outline: r0 })),
    S.add(M0(X, c.t(o), { outline: !1 })),
    N(
      S,
      c,
      'bpBackTie',
      () => h0(it(0.13, 0.016, 4, 14, 8), [0, 0, 0.02], [T0 / 2, 0, 0], [1, 0.75, 1]),
      O0,
      { outline: !1 },
    ));
  const L = qt(new D());
  R.add(L);
  const [p, E] = sa('bpFront', t ? 5 : 4, 0.38, 0.06);
  (L.add(M0(p, c.t(s), { outline: w1 })),
    L.add(M0(E, c.t(o), { outline: r0 })),
    N(
      L,
      c,
      'bpTie',
      () =>
        t0([
          h0(it(0.155, 0.02, 4, 16, 8), [0, 0.08, 0.01], [T0 / 2, 0, 0]),
          h0(it(0.155, 0.02, 4, 16, 8), [0, -0.1, 0.01], [T0 / 2, 0, 0]),
        ]),
      O0,
      { outline: !1 },
    ),
    N(
      L,
      c,
      'bpFuse',
      () =>
        t0(
          t
            ? [
                Lt([0, 0.3, 0.02], [0.02, 0.37, 0], 0.012, 5),
                Lt([0.02, 0.37, 0], [0.06, 0.42, 0.03], 0.011, 5),
              ]
            : [Lt([0, 0.3, 0.02], [0.06, 0.42, 0.03], 0.014, 4)],
        ),
      9071162,
      { outline: !1 },
    ));
  const k = qt(new D());
  (k.position.set(0.062, 0.43, 0.032),
    L.add(k),
    t === 2
      ? (k.add(M0(V0(0.024, 8, 6), f1(4.5, 2.4, 0.6), { outline: !1, cast: !1 })),
        k.add(M0(V0(0.05, 10, 8), f1(3.2, 1.2, 0.2, 0.45), { outline: !1, cast: !1 })))
      : k.add(M0(O1(0.036, t ? 6 : 5, t ? 2 : 1), f1(4.5, 2.4, 0.6), { outline: !1, cast: !1 })),
    (i.anchors.fuse = k),
    (i.anchors.weaponTip = k));
  const A = new w0(),
    $ = new w0(),
    i0 = new w0(0, 0.4, 0),
    W = new w0(0.55, 0.1, 0.1);
  return (
    i.sec.push((O) => {
      const m = O.time + O.seed,
        P = O.run;
      if (
        (i.handR.getWorldPosition(A),
        i.handL.getWorldPosition($),
        R.worldToLocal(A),
        R.worldToLocal($),
        A.add($).multiplyScalar(0.5),
        $.copy(A).sub(i0).normalize(),
        L.position.copy(A).addScaledVector($, 0.12 + Math.max(0, $.y) * 0.25),
        (L.position.y -= 0.04),
        L.rotation.set($.z * 0.25 - 0.05, 0, 0),
        O.deadAmt > 0)
      ) {
        const v = Za(0, 1, O.deadAmt);
        (L.position.lerp(W, v), L.rotation.set(0, 0, v * T0 * 0.5));
      }
      (k.scale.setScalar(0.8 + 0.35 * Math.abs(Math.sin(m * 23) * Math.sin(m * 7.3 + 1))),
        K.rotation.set(0.5 + P * 0.85 + Math.sin(m * 2.3) * 0.1 + Math.sin(m * 13) * 0.12 * P, 0, 0.1),
        y &&
          y.rotation.set(
            0.4 + P * 0.75 + Math.sin(m * 2.7 + 1) * 0.1 + Math.sin(m * 14 + 1) * 0.12 * P,
            0,
            0.3,
          ));
    }),
    re(i, {
      style: 'keg',
      radius: 0.48,
      holdR: !0,
      holdL: !0,
      runHz: 2.35,
      stride: 0.5,
      lean: 0.8,
      waddle: 0.13,
      rest: g0({ SRX: -0.85, SLX: -0.85, SRZ: -0.05, SLZ: -0.05, ERX: -0.85, ELX: -0.85, BX: -0.04 }),
      opts: e,
      key: ee + 'boarPowder',
    })
  );
}
const be = 0.84;
function dn(e, t) {
  const n = [[e * 0.2, 0.31, 0.06]],
    r = [e * 0.38, -0.03, -0.05],
    h = 0.6,
    u = [e * Math.sin(h), 0, Math.cos(h)],
    d = [e * Math.cos(h), 0, -Math.sin(h)];
  for (let l = 0; l < t; l++) {
    const a = l / (t - 1),
      s = T0 / 2 + 0.15 + a * T0 * 1.7,
      o = 0.3 * (1 - 0.5 * a),
      i = Math.cos(s) * o,
      c = Math.sin(s) * o,
      R = 0.03 + 0.12 * a;
    n.push([r[0] + u[0] * i + d[0] * R, r[1] + c, r[2] + u[2] * i + d[2] * R]);
  }
  return n;
}
function zo(e) {
  const t = Tt(),
    n = 15854038,
    r = 10253910,
    h = 13608554,
    u = 9071168,
    d = 11807356,
    l = 15920352,
    a = 4074014,
    s = 6964264,
    o = Re({
      scale: 0.98,
      tw: 1,
      jacket: d,
      hem: d,
      robe: [0.46, 0.44],
      forearm: d,
      hand: a,
      cuff: O0,
      fur: r,
      wide: !0,
      face: {
        eyeColor: 1905420,
        iris: 15249440,
        eyeW: 0.074,
        eyeH: 0.064,
        eyeX: 0.155,
        eyeY: 0.04,
        brow: { color: l, angle: -0.15, r: 0.026, len: 0.1, dy: 0.03 },
      },
    }),
    { M: i, torso: c, head: R, rig: B } = o;
  (Se(o, { sash: O0, collar: O0, frog: O0, tail: 0.28, knotAng: 0.3 }),
    t > 0 &&
      N(B, i, 'ramHem', () => h0(it(0.455, 0.022, 4, 24), [0, -0.37, 0], [T0 / 2, 0, 0], [1, Ie, 1]), O0, {
        outline: !1,
      }),
    N(R, i, 'ramMuzzle', () => u0([0, -0.15, 0.28], [0.2, 0.17, 0.2], 16, 12), r, { outline: r0 }),
    N(
      R,
      i,
      'ramNose',
      () =>
        t0([
          u0([-0.05, -0.08, 0.46], [0.03, 0.02, 0.02], 6, 4),
          u0([0.05, -0.08, 0.46], [0.03, 0.02, 0.02], 6, 4),
        ]),
      te,
      { outline: !1 },
    ),
    N(
      R,
      i,
      'ramFleece',
      () =>
        t0([
          So(0.25, 0.448, 0.5),
          ...(t
            ? [
                [0, 0.38, 0.14],
                [-0.13, 0.36, 0.2],
                [0.13, 0.36, 0.2],
                [0, 0.36, -0.12],
              ].map((X) => h0(V0(0.08, 10, 6), X))
            : []),
        ]),
      n,
      { outline: r0 },
    ));
  const Z = t === 2 ? 8 : t ? 6 : 4;
  (N(
    R,
    i,
    'ramHorns',
    () => t0([...m1(dn(-1, Z), 0.135, 0.04, t ? 7 : 5), ...m1(dn(1, Z), 0.135, 0.04, t ? 7 : 5)]),
    h,
    { outline: r0 },
  ),
    t === 2 &&
      N(
        R,
        i,
        'ramHornRidges',
        () =>
          t0(
            [-1, 1].flatMap((X) =>
              dn(X, Z)
                .slice(1, -2)
                .map((L, p, E) => {
                  const k = E[p + 1] || L,
                    A = new w0(k[0] - L[0], k[1] - L[1], k[2] - L[2]).normalize(),
                    $ = new Ae(0.128 - p * 0.012, 0.014, 3, 10);
                  return (
                    $.applyQuaternion(new Ze().setFromUnitVectors(new w0(0, 0, 1), A)),
                    $.translate(L[0], L[1], L[2])
                  );
                }),
            ),
          ),
        u,
        { outline: !1 },
      ),
    N(
      R,
      i,
      'ramBeard',
      () =>
        t0([
          H0([0, -0.26, 0.3], [0, -1, 0.22], 0.46, 0.12, 7),
          ...(t
            ? [
                H0([-0.05, -0.2, 0.42], [-1, -0.5, 0.2], 0.14, 0.035, 5),
                H0([0.05, -0.2, 0.42], [1, -0.5, 0.2], 0.14, 0.035, 5),
              ]
            : []),
        ]),
      l,
      { outline: r0 },
    ));
  const K = new D();
  (o.handR.add(K),
    (o.weaponR = K),
    N(
      K,
      i,
      'ramStaff',
      () => t0([Lt([0, -0.64, 0], [0, be - 0.1, 0], 0.03, 7, 0.036), h0(V0(0.045, 8, 6), [0, be - 0.1, 0])]),
      s,
      { outline: r0 },
    ),
    N(K, i, 'ramJade', () => h0(it(0.1, 0.028, 5, 16), [0, be, 0]), 3123306, { outline: r0 }));
  const y = qt(new D());
  (y.position.set(0, be, 0),
    K.add(y),
    y.add(M0(t ? V0(0.06, 10, 8) : O1(0.065, 6, 2), f1(0.5, 2.4, 1), { outline: !1, cast: !1 })),
    t === 2 && y.add(M0(V0(0.1, 12, 8), f1(0.4, 1.6, 0.7, 0.3), { outline: !1, cast: !1 })));
  const S = new R0();
  (S.position.set(0, be, 0), K.add(S), (o.anchors.staffTip = S), (o.anchors.weaponTip = S));
  const f = qt(new D());
  if (
    (f.position.set(0.04, be - 0.16, 0),
    K.add(f),
    f.add(
      M0(
        t
          ? Xo()
          : Rt('gourdLo', () => t0([h0(O1(0.07, 5, 2), [0, -0.07, 0]), h0(O1(0.048, 5, 1), [0, 0.02, 0])])),
        i.t(14718506),
        { pos: [0.02, -0.06, 0], scale: 1.1, outline: r0 },
      ),
    ),
    f.add(M0(wt(0.006, 0.006, 0.08, 4), h1(13116203), { outline: !1, pos: [0.01, -0.02, 0] })),
    t > 0)
  ) {
    const X = qt(new D());
    (X.position.set(-0.04, be - 0.12, 0),
      K.add(X),
      X.add(M0(H0([0, -0.02, 0], [0, -1, 0], 0.12, 0.025, 5), i.t(13116203), { outline: !1 })),
      X.add(M0(le(0.05, 0.13, 0.008), i.t(15914586), { outline: !1, pos: [-0.03, -0.12, 0.01] })),
      o.sec.push((L) => {
        const p = L.time + L.seed;
        X.rotation.set(Math.sin(p * 2.2) * 0.15 + L.run * 0.4, 0, Math.sin(p * 1.7) * 0.15);
      }));
  }
  return (
    o.sec.push((X) => {
      const L = X.time + X.seed;
      (f.rotation.set(Math.sin(L * 2.4 + 1) * 0.12 + X.run * 0.35, 0, Math.sin(L * 1.9) * 0.1),
        y.scale.setScalar(
          1 + 0.12 * Math.sin(L * 3.1) + (X.act === 'cast' || X.act === 'castUp' ? 0.25 : 0),
        ));
    }),
    re(o, {
      style: 'hex',
      radius: 0.45,
      holdR: !0,
      holdL: !0,
      runHz: 1.3,
      stride: 0.22,
      lean: 0.45,
      bob: 0.25,
      rest: g0({
        SRX: -0.35,
        ERX: -0.85,
        SRZ: 0.3,
        WR: 0,
        SLX: -0.35,
        ELX: -1.15,
        SLZ: 0.22,
        TX: 0.08,
        HX: -0.05,
      }),
      opts: e,
      key: ee + 'ramSage',
    })
  );
}
const Vo = {
  wolfBlade: _o,
  quill: Yo,
  monkeyRogue: Oo,
  craneFencer: Co,
  mantis: Po,
  croc: No,
  rhinoRam: Io,
  boarPowder: Uo,
  ramSage: zo,
};
function qo(e, t = {}) {
  const n = Vo[e];
  if (!n) throw new Error('academyRaiders: unknown raider ' + e);
  return (so(t), n(t));
}
const {
    begin: jo,
    buildBiped: Xe,
    beastBase: Qo,
    beastEyes: Jo,
    finish: de,
    geo: Y,
    merged: q,
    xf: _,
    part: b,
    sph: o0,
    cyl: st,
    capsule: Hn,
    boxG: St,
    coneG: bn,
    coneAt: c0,
    rodBetween: nt,
    ringG: je,
    torusRaw: dt,
    gem: Oe,
    sg: fe,
    sphPart: pe,
    bandG: En,
    K: W0,
    mirror: ia,
    basic: Ue,
    basicHDR: Fe,
    J: mt,
    outlineThin: p0,
    outlineMed: b1,
    headStroke: P1,
    onTorso: ts,
    torsoR: Ut,
    skirtGeo: Ka,
    hornGeo: E1,
    featherGeo: cn,
    tailSeg: ye,
    pauldronGeo: Zn,
    quadG: es,
    smooth: He,
    poseHawk: ns,
    applyHawk: as,
    HEAD_R: N1,
    TORSO_SZ: $t,
    STYLES: en,
    SPIN: os,
    DASH: ss,
    MK_THROW_W: is,
    MK_THROW_S: ls,
    MK_CLAW_W: rs,
    MK_CLAW_S: ds,
    BL2_W: cs,
    BL2_S: us,
  } = Y0,
  d0 = Math.PI,
  jt = d0 * 2,
  Qe = 0.92,
  Je = 0.96,
  v1 = 6045482,
  Gt = 3942942,
  Ct = 4409423,
  Ce = 7963019,
  $e = 11045210,
  I1 = 14997688,
  lt = 11020316,
  Mn = 7610394,
  M1 = 1906710,
  _a = 13226456,
  hs = 5913638,
  Ga = 4074012,
  Ke = () => Y('wb|head', () => _(z() === 0 ? new x1(N1, 10, 6) : o0(N1, 24, 18), null, null, [1, Qe, Je]));
function z() {
  return Y0.LV;
}
function Kn(e, t, n, r, h) {
  return Y('wb|fur|' + e, () => {
    const u = [_(dt(t, n, 5, 18, 10), null, [d0 / 2, 0, 0], [1, 1, 0.62])],
      d = z() === 0 ? Math.ceil(r / 2) : r;
    for (let l = 0; l < d; l++) {
      const a = (l / d) * jt + 0.2;
      u.push(
        c0(
          [Math.sin(a) * t, 0, Math.cos(a) * t],
          [Math.sin(a), -0.55 + (l % 2) * 0.3, Math.cos(a)],
          h * (l % 2 ? 0.8 : 1),
          n * 0.85,
          5,
        ),
      );
    }
    return q(u);
  });
}
function Da(e, t, n, r, h = 0.032, u = 0.12) {
  const d = N1 * Math.sqrt(Math.max(0.05, 1 - (r / (N1 * Qe)) ** 2)) + h * 0.45;
  t.add(b(je(d, h, 5, 26, 10), e.M.t(n), { pos: [0, r, -0.01], rot: [d0 / 2 + u, 0, 0], scale: [1, Je, 1] }));
}
function _e(e, t, n, r = 0.034, h = 0, u = 0, d = 0) {
  e.torso.add(
    b(je(Ut(n, e.tw) + d, r, 5, 26, 10), e.M.t(t), {
      pos: [0, n, 0],
      rot: [d0 / 2 + h, u, 0],
      scale: [1, $t, 1],
    }),
  );
}
function B1(e, t, n = 0.6, r = 0.024, h = 0.24) {
  e.torso.add(
    b(je(Ut(h, e.tw) - 0.01, r, 5, 26, 10), e.M.t(t), {
      pos: [0, h, 0],
      rot: [d0 / 2, n, 0],
      scale: [1, $t, 1],
    }),
  );
}
function _n(e, t, n, r = 0.006, h = 0.014) {
  return Y('wb|tb|' + e + '|' + t, () => {
    const u = new R0();
    return q(
      n.map(
        ([d, l, a, s, o = 0]) => (
          ts(u, d, l, t, r),
          u.rotateZ(o),
          u.updateMatrix(),
          (z() === 0
            ? es(a, s)
                .clone()
                .translate(0, 0, h / 2)
            : St(a, s, h).clone()
          ).applyMatrix4(u.matrix)
        ),
      ),
    );
  });
}
function Ya(e, t, n, r = 0.02) {
  const h = z() < 2 ? n.filter((u, d) => d % 2 === 0) : n;
  return Y('wb|lam|' + e + '|' + t, () =>
    q(h.map((u) => _(dt(Ut(u, t) + 0.008, r, 4, 24, 8), [0, u, 0], [d0 / 2, 0, 0], [1, $t, 1]))),
  );
}
function Wa(e, t, n, r) {
  return Y('wb|teeth|' + e, () => {
    const h = [_(z() === 2 ? new Ae(t, 0.013, 4, 20) : new Ae(t, 0.014, 3, 10), null, [d0 / 2 + 0.25, 0, 0])];
    for (let u = -n; u <= n; u++) {
      if (z() === 0 && u % 2) continue;
      const d = u * 0.34,
        l = Math.sin(d) * t,
        a = Math.cos(d) * t * Math.cos(0.25),
        s = -Math.cos(d) * t * Math.sin(0.25);
      h.push(c0([l, s, a], [l * 0.3, -1, a * 0.3], r * (u === 0 ? 1.3 : 1), 0.022, 5));
    }
    return q(h);
  });
}
function y1(e, t, n, r) {
  const h = [];
  let u = t;
  return (
    r.forEach(([d, l, a, s], o) => {
      const i = mt(new D());
      (o === 0 ? i.position.set(n[0], n[1], n[2]) : i.position.set(0, 0, -r[o - 1][0]),
        u.add(i),
        h.push(i),
        (u = i),
        s === 'bush'
          ? i.add(b(o0(1, 14, 10), e.M.t(a), { pos: [0, 0, -d * 0.5], scale: [l, l, d * 0.62] }))
          : s === 'cone'
            ? i.add(
                b(
                  Y(`wb|tcone|${d}|${l}`, () => c0([0, 0, 0], [0, 0, -1], d, l, 8)),
                  e.M.t(a),
                ),
              )
            : i.add(
                b(Hn(l, Math.max(0.01, d - l)), e.M.t(a), { pos: [0, 0, -d * 0.5], rot: [d0 / 2, 0, 0] }),
              ));
    }),
    h
  );
}
function nn(e, t, n, r = [0.24, 0.2]) {
  const h = e.M.t(lt),
    u = ye(t, h, [n[0] - 0.035, n[1], n[2]], 0.075, r[0], 0.02),
    d = ye(t, h, [n[0] + 0.045, n[1], n[2] + 0.005], 0.065, r[1], 0.02);
  return [u, d];
}
function an(e, t, n, r = 0.4, h = 0.15) {
  const u = n.time + n.seed,
    d = n.run;
  ((e.rotation.x = r + d * 0.9 + Math.sin(u * 2.3) * 0.1 + Math.sin(u * 13) * 0.12 * d),
    (t.rotation.x = r - 0.08 + d * 0.8 + Math.sin(u * 2.7 + 1) * 0.1 + Math.sin(u * 14 + 1) * 0.12 * d),
    (e.rotation.z = -h),
    (t.rotation.z = h + 0.05));
}
function Oa(e, t, n = 0.12, r = 0.85) {
  if (!e.act || !t.includes(e.act)) return 0;
  const h = e.actT / e.actDur;
  return He(0, n, h) * (1 - He(r, 1, h));
}
function fs() {
  return Y('wb|wolfDao', () => {
    const e = new Qt();
    (e.moveTo(-0.034, 0),
      e.lineTo(-0.04, 0.17),
      e.lineTo(-0.02, 0.2),
      e.lineTo(-0.043, 0.24),
      e.lineTo(-0.046, 0.36),
      e.lineTo(-0.028, 0.39),
      e.lineTo(-0.048, 0.43),
      e.quadraticCurveTo(-0.04, 0.62, 0.09, 0.72),
      e.quadraticCurveTo(0.15, 0.52, 0.125, 0.28),
      e.quadraticCurveTo(0.105, 0.09, 0.04, 0));
    const t = new Jt(e, { depth: 0.02, bevelEnabled: !1, curveSegments: fe(5, 2, 3) });
    return (t.deleteAttribute('uv'), t.translate(0, 0.1, -0.01), t.rotateY(-d0 / 2), t);
  });
}
function ps() {
  return Y('wb|wolfHilt', () =>
    q([
      new Q0(0.027, 0.027, 0.2, fe(7, 4, 5)),
      _(new Q0(0.07, 0.07, 0.024, fe(10, 5, 7)), [0, 0.1, 0], null, [1, 1, 0.7]),
      _(
        z() ? new Ae(0.035, 0.011, 4, fe(10, 6, 6)) : new ao(0.07, 0.07, 0.02),
        [0, -0.12, 0],
        [0, d0 / 2, 0],
      ),
    ]),
  );
}
function Ls(e) {
  const u = Xe({
      scale: 1,
      tw: 1.02,
      top: v1,
      skirt: { color: Gt, bot: 0.34, len: 0.2, jag: 0.05 },
      legs: { thigh: 3880757, shin: 9075298, foot: 3420463 },
      arms: { upper: 7170664, shoulder: 7170664, forearm: 7170664, hand: 3420463, cuff: Ct },
      face: {
        skin: 7170664,
        eyeColor: 1511179,
        iris: 15774752,
        eyeW: 0.064,
        eyeH: 0.072,
        eyeX: 0.155,
        eyeY: 0.06,
        brow: { color: 3420463, angle: 0.55, r: 0.024, len: 0.095, dy: 0.012 },
        mouth: 'none',
      },
      headGeo: Ke,
    }),
    { M: d, torso: l, head: a, rig: s, tw: o } = u;
  (a.add(
    b(
      Y('wb|wolfSnout', () => _(o0(1, 16, 12), [0, -0.075, 0.4], [0.14, 0, 0], [0.15, 0.115, 0.27])),
      d.t(7170664),
      { outline: p0 },
    ),
  ),
    a.add(
      b(
        Y('wb|wolfMuzzle', () =>
          q([
            _(o0(1, 14, 10), [0, -0.17, 0.4], [0.1, 0, 0], [0.125, 0.075, 0.23]),
            c0([-0.3, -0.1, 0.12], [-1, -0.45, 0.2], 0.2, 0.1, 5),
            c0([0.3, -0.1, 0.12], [1, -0.45, 0.2], 0.2, 0.1, 5),
            ...(z()
              ? [
                  c0([-0.26, -0.2, 0.14], [-0.7, -0.9, 0.2], 0.16, 0.08, 5),
                  c0([0.26, -0.2, 0.14], [0.7, -0.9, 0.2], 0.16, 0.08, 5),
                ]
              : []),
          ]),
        ),
        d.t(13089186),
        { outline: p0 },
      ),
    ),
    a.add(
      b(
        Y('wb|wolfEars', () =>
          q([
            c0([-0.21, 0.24, -0.04], [-0.42, 1, -0.12], 0.3, 0.12, 6),
            c0([0.21, 0.24, -0.04], [0.42, 1, -0.12], 0.3, 0.12, 6),
          ]),
        ),
        d.t(3420463),
        { outline: p0 },
      ),
    ),
    a.add(
      b(
        Y('wb|wolfNose', () =>
          q([
            _(o0(0.055, 10, 8), [0, -0.05, 0.66], null, [1.15, 0.8, 0.9]),
            _(St(0.15, 0.02, 0.1), [0, -0.135, 0.52], [0.12, 0, 0]),
          ]),
        ),
        d.t(1446418),
        { outline: !1 },
      ),
    ),
    a.add(
      b(
        Y('wb|wolfFangs', () =>
          q([
            c0([-0.06, -0.12, 0.54], [0, -1, 0.1], 0.08, 0.02, 4),
            c0([0.06, -0.12, 0.54], [0, -1, 0.1], 0.08, 0.02, 4),
          ]),
        ),
        d.t(16183264),
        { outline: !1 },
      ),
    ));
  const i = d.t(lt);
  for (const y of [-1, 1])
    (P1(a, i, y * 0.25, -0.03, 0.15, 0.032, -y * 0.5),
      z() > 0 && P1(a, i, y * 0.27, -0.1, 0.12, 0.028, -y * 0.5));
  (l.add(b(Ya('wolf', o, z() ? [0.16, 0.24, 0.32] : [0.24]), d.t(Ct), { outline: !1 })),
    z() > 0 &&
      l.add(
        b(
          _n('wolfPatch', o, [
            [0.7, 0.36, 0.08, 0.07, 0.3],
            [-2.5, 0.2, 0.1, 0.08, -0.2],
            [2.8, 0.34, 0.09, 0.08, 0.4],
          ]),
          d.t(8018492),
          { outline: !1 },
        ),
      ),
    _e(u, $e, 0.02, 0.034),
    l.add(
      b(Kn('wolf', 0.2, 0.075, 10, 0.12), d.t(9141353), { pos: [0, 0.43, 0], scale: [1.05, 1, $t * 1.05] }),
    ),
    u.shL.add(b(Zn(), d.t(Ct), { pos: [0.03, 0.01, 0], rot: [0, 0, -0.35], scale: 0.95, outline: p0 })));
  const [c, R] = nn(u, l, [0.04, 0.42, -0.2]),
    B = y1(
      u,
      s,
      [0, 0, -0.22],
      [
        [0.2, 0.085, 7170664, 'bush'],
        [0.18, 0.075, 3420463, 'bush'],
      ],
    ),
    Z = new D();
  (u.handR.add(Z), (u.weaponR = Z), Z.add(b(ps(), d.t(M1))), Z.add(b(fs(), d.t(_a), { outline: p0 })));
  const K = new R0();
  return (
    K.position.set(0, 0.8, 0.07),
    Z.add(K),
    (u.anchors.weaponTip = K),
    u.sec.push((y) => {
      const S = y.time + y.seed,
        f = y.run;
      (an(c, R, y),
        (B[0].rotation.x = -0.25 + f * 0.35 + Math.sin(S * 1.4) * 0.05),
        (B[1].rotation.x = -0.2 + f * 0.1),
        (B[0].rotation.y = Math.sin(S * (2 + f * 7)) * (0.22 + f * 0.15)),
        (B[1].rotation.y = Math.sin(S * (2 + f * 7) - 0.8) * 0.25));
    }),
    de(u, {
      style: 'sabre',
      radius: 0.45,
      rest: W0({ WR: 1.55, ERX: -0.45, BX: 0.05, HX: 0.04 }),
      opts: e,
      key: 'wb_wolfBlade',
    })
  );
}
function la(e, t, n, r) {
  return Y('wb|qdome|' + e + (r ? 't' : 's'), () => {
    const h = [];
    for (const [u, d, l] of t)
      for (let a = 0; a < d; a++) {
        const s = d === 1 ? d0 / 2 : -0.75 + (a / (d - 1)) * (d0 + 1.5),
          o = [Math.sin(u) * Math.cos(s), Math.sin(u) * Math.sin(s) + 0.3, -Math.cos(u)],
          i = Math.hypot(o[0], o[1], o[2]),
          c = [o[0] / i, o[1] / i, o[2] / i],
          R = l * (a % 2 ? 0.86 : 1) * (0.85 + 0.15 * Math.sin(s));
        r
          ? h.push(c0([c[0] * R * 0.6, c[1] * R * 0.6, c[2] * R * 0.6], c, R * 0.42, n * 0.52, 5))
          : h.push(c0([0, 0, 0], c, R, n, 5));
      }
    return q(h);
  });
}
function ra(e, t, n, r, h, u, d) {
  return Y('wb|qfan|' + e + (d ? 't' : 's'), () => {
    const l = [];
    for (let a = 0; a < t; a++) {
      const s = t === 1 ? 0.5 : a / (t - 1),
        o = -h / 2 + s * h,
        i = n * (0.82 + 0.18 * Math.cos((s - 0.5) * d0)) * (a % 2 ? 0.9 : 1),
        c = [Math.sin(o), Math.cos(o), -1.1],
        R = Math.hypot(c[0], c[1], c[2]),
        B = [c[0] / R, c[1] / R, c[2] / R];
      d
        ? l.push(c0([B[0] * i * 0.62, B[1] * i * 0.62, B[2] * i * 0.62], B, i * 0.4, r * 0.5, 5))
        : l.push(c0([0, 0, 0], B, i, r, 5));
    }
    return q(l);
  });
}
const Rs = W0({
    BX: 0.55,
    BY: -0.12,
    TX: 0.25,
    HX: 0.35,
    SRX: -0.6,
    SLX: -0.6,
    SRZ: -0.35,
    SLZ: -0.35,
    ERX: -1.6,
    ELX: -1.6,
    LRX: -0.6,
    LLX: -0.6,
    KR: 1,
    KL: 1,
  }),
  Ss = {
    atk: [is, ls],
    atk2: [rs, ds],
    cast: W0({
      BX: 0.3,
      BY: -0.06,
      TX: 0.15,
      HX: 0.1,
      SRX: -0.8,
      SLX: -0.8,
      SRZ: 0.6,
      SLZ: 0.6,
      ERX: -0.8,
      ELX: -0.8,
      KR: 0.6,
      KL: 0.6,
      LRX: -0.4,
      LLX: -0.4,
    }),
    castUp: [
      W0({ BX: -0.15, BY: 0.02, HX: -0.3, SRX: -2.4, SLX: -2.4, SRZ: 0.7, SLZ: 0.7, ERX: -0.4, ELX: -0.4 }),
      Rs,
    ],
    spin: W0({ BY: 0.1, KR: 1.1, KL: 1.1, LRX: -0.8, LLX: -0.8, BX: 0.4, TX: 0.2, HX: 0.3 }, os),
    dash3: en.monkey.dash3,
  };
function Xs(e) {
  const a = Xe({
      scale: 0.82,
      tw: 1.06,
      top: 3812388,
      skirt: { color: v1, bot: 0.34, len: 0.14, jag: 0.05 },
      legs: { thigh: 3812388, shin: 2366230, foot: 5914156, thick: 1.1 },
      arms: { upper: 3812388, shoulder: 3812388, forearm: 3812388, hand: 5914156, cuff: lt },
      face: {
        skin: 9070154,
        eyeColor: 1182728,
        iris: 14714398,
        eyeW: 0.07,
        eyeH: 0.08,
        eyeX: 0.15,
        eyeY: 0.02,
        brow: { color: 2366230, angle: 0.5, r: 0.022, len: 0.085, dy: 0.02 },
        mouth: 'none',
      },
      headGeo: Ke,
    }),
    { M: s, torso: o, head: i, rig: c, tw: R } = a;
  (i.add(
    b(
      Y('wb|quillSnout', () => q([_(o0(1, 14, 10), [0, -0.13, 0.34], null, [0.15, 0.12, 0.13])])),
      s.t(10779740),
      { outline: p0 },
    ),
  ),
    i.add(
      b(
        Y('wb|quillNose', () =>
          q([
            _(o0(0.06, 10, 8), [0, -0.095, 0.47], null, [1.25, 0.9, 0.8]),
            _(St(0.1, 0.018, 0.05), [0, -0.215, 0.4], [0.35, 0, 0]),
          ]),
        ),
        s.t(1708560),
        { outline: !1 },
      ),
    ),
    i.add(
      b(
        Y('wb|quillHood', () =>
          q([
            _(
              pe(0.445, 22, 10, 0, jt, 0, d0 * 0.55, 8, 3, 12, 5),
              [0, 0.02, -0.03],
              [-0.75, 0, 0],
              [1, Qe, Je],
            ),
            _(o0(0.085, 10, 8), [-0.33, 0.16, 0.02], null, [0.6, 1, 0.8]),
            _(o0(0.085, 10, 8), [0.33, 0.16, 0.02], null, [0.6, 1, 0.8]),
          ]),
        ),
        s.t(3812388),
        { outline: p0 },
      ),
    ));
  const B = s.t(lt);
  for (const p of [-1, 1]) P1(i, B, p * 0.26, -0.1, 0.13, 0.03, p * 0.25);
  const Z = new D();
  (Z.position.set(0, 0.22, -0.1),
    (Z.rotation.x = -0.35),
    i.add(Z),
    Z.add(b(ra('crest', z() ? 7 : 5, 0.42, 0.05, 2.2, 1.1, !1), s.t(2760987), { outline: p0 })),
    Z.add(b(ra('crest', z() ? 7 : 5, 0.42, 0.05, 2.2, 1.1, !0), s.t(15116344), { outline: !1 })));
  const K = mt(new D());
  (K.position.set(0, 0.36, -0.2), o.add(K));
  const y =
    z() === 2
      ? [
          [1.45, 13, 1.3],
          [0.95, 9, 1.35],
          [0.45, 5, 1.05],
        ]
      : z()
        ? [
            [1.45, 11, 1.3],
            [0.95, 7, 1.35],
            [0.45, 3, 1.05],
          ]
        : [
            [1.45, 9, 1.3],
            [0.85, 5, 1.3],
          ];
  (K.add(b(la('main', y, 0.085, !1), s.t(2760987), { outline: p0 })),
    K.add(b(la('main', y, 0.085, !0), s.t(15116344), { outline: !1 })),
    K.add(b(o0(0.24, 12, 8), s.t(3812388), { pos: [0, -0.04, 0], scale: [1.15, 1, 0.75] })),
    B1(a, Gt, -0.62, 0.026),
    _e(a, Gt, 0.02, 0.034));
  const S = new D();
  (S.position.set(0.27, 0.08, 0.06),
    S.rotation.set(0.25, 0, -0.35),
    o.add(S),
    S.add(b(st(0.06, 0.05, 0.2, 8), s.t(v1), { pos: [0, 0, 0] })),
    S.add(
      b(
        Y('wb|quiverQ', () =>
          q([
            c0([-0.02, 0.08, 0], [-0.1, 1, 0], 0.2, 0.018, 4),
            c0([0.02, 0.08, 0.01], [0.15, 1, 0.05], 0.18, 0.018, 4),
            c0([0, 0.08, -0.02], [0, 1, -0.1], 0.22, 0.018, 4),
          ]),
        ),
        s.t(15116344),
        { outline: !1 },
      ),
    ));
  const f = mt(new D());
  (f.position.set(0, -0.02, 0.02),
    a.handR.add(f),
    f.add(
      b(
        Y('wb|heldQuill', () => q([c0([0, -0.1, 0], [0, 1, 0.12], 0.42, 0.024, 5)])),
        s.t(2760987),
        { outline: p0 },
      ),
    ),
    f.add(
      b(
        Y('wb|heldTip', () => c0([0, 0.16, 0.035], [0, 1, 0.12], 0.17, 0.014, 5)),
        s.t(15116344),
        { outline: !1 },
      ),
    ));
  const X = new R0();
  (a.handR.add(X), (a.anchors.weaponTip = X));
  const L = y1(a, c, [0, 0, -0.22], [[0.16, 0.06, 2366230, 'cone']]);
  return (
    a.sec.push((p) => {
      const E = p.time + p.seed,
        k = p.run,
        A = Math.max(
          Oa(p, ['cast', 'castUp', 'spin'], 0.15, 0.9),
          p.act === 'hit' ? 1 - He(0.3, 1, p.actT / p.actDur) : 0,
        ),
        $ = 1 + 0.22 * A + 0.025 * Math.sin(E * 2.1);
      (K.scale.set($, $, $),
        (K.rotation.x = -0.05 + 0.3 * A + k * 0.15 + Math.sin(E * 9) * 0.03 * k),
        (K.rotation.z = Math.sin(p.runPh) * 0.08 * k));
      const i0 = p.act === 'attack' ? p.actT / p.actDur : 0;
      (f.scale.setScalar(p.act === 'attack' && i0 >= 0.42 && i0 < 0.85 ? 0 : 1),
        (L[0].rotation.x = 0.6 + Math.sin(E * 2) * 0.1));
    }),
    de(a, {
      styleObj: Ss,
      radius: 0.48,
      stride: 0.9,
      runHz: 2.4,
      lean: 1.6,
      holdR: !0,
      rest: W0({
        BX: 0.22,
        BY: -0.04,
        TX: 0.12,
        HX: -0.25,
        LRX: -0.35,
        LLX: -0.35,
        KR: 0.6,
        KL: 0.6,
        LRZ: 0.12,
        LLZ: 0.12,
        SRX: -0.55,
        SRZ: 0.25,
        ERX: -1.2,
        WR: 0,
        SLX: -0.25,
        SLZ: 0.3,
        ELX: -0.5,
      }),
      opts: e,
      key: 'wb_quill',
    })
  );
}
const ws = W0({ SRX: 0.95, SRZ: 0.3, ERX: -0.35, WR: 1.9, SLX: 0.9, SLZ: 0.3, ELX: -0.4, HX: -0.1 });
function ms(e) {
  const a = Xe({
      scale: 0.8,
      tw: 0.9,
      top: 14715428,
      skirt: { color: Gt, bot: 0.3, len: 0.13, jag: 0.05 },
      legs: { thigh: 14715428, shin: 10243096, foot: 3811876 },
      arms: { upper: 14715428, shoulder: 14715428, forearm: 14715428, hand: 3811876, cuff: lt },
      face: {
        skin: 14715428,
        eyeColor: 1313800,
        iris: 14191128,
        eyeW: 0.07,
        eyeH: 0.08,
        eyeX: 0.14,
        eyeY: 0.02,
        eyeLift: 0.05,
        brow: { color: 2758672, angle: 0.48, r: 0.02, len: 0.08, dy: 0.02, lift: 0.045 },
        mouth: 'none',
      },
      headGeo: Ke,
    }),
    { M: s, torso: o, head: i, rig: c, tw: R } = a;
  (i.add(
    b(
      Y('wb|mrFace', () =>
        q([
          _(o0(1, 20, 14), [0, -0.05, 0.3], null, [0.27, 0.26, 0.125]),
          _(o0(1, 10, 8), [0, -0.07, 0.42], [-0.5, 0, 0], [0.055, 0.04, 0.04]),
        ]),
      ),
      s.t(8365788),
      { outline: p0 },
    ),
  ),
    i.add(
      b(
        Y('wb|mrLips', () => _(o0(1, 12, 8), [0, -0.19, 0.37], null, [0.1, 0.045, 0.06])),
        s.t(14264480),
        { outline: !1 },
      ),
    ),
    z() > 0 &&
      i.add(
        b(
          Y('wb|mrNostril', () =>
            q([_(o0(0.013, 6, 5), [-0.022, -0.09, 0.455]), _(o0(0.013, 6, 5), [0.022, -0.09, 0.455])]),
          ),
          Ue(1712176),
          { outline: !1 },
        ),
      ),
    i.add(
      b(
        Y('wb|mrRuff', () => {
          const L = [],
            p = z() === 2 ? 11 : z() ? 9 : 7;
          for (let E = 0; E < p; E++) {
            const k = -1.5 + (E / (p - 1)) * 3 + d0,
              A = Math.sin(k) * 0.3,
              $ = Math.cos(k) * 0.29 - 0.06;
            L.push(
              c0([A * 0.95, $ * 0.95, 0.18], [Math.sin(k), Math.cos(k), -0.15], 0.2 + (E % 2) * 0.05, 0.1, 6),
            );
          }
          return q(L);
        }),
        s.t(15906394),
        { outline: p0 },
      ),
    ),
    i.add(
      b(
        Y('wb|mrCrown', () =>
          q([
            _(
              pe(0.446, 20, 8, 0, jt, 0, d0 * 0.32, 8, 2, 12, 3),
              [0, 0.02, -0.02],
              [-0.35, 0, 0],
              [1, Qe, Je],
            ),
            c0([0, 0.36, 0.06], [0, 1, 0.35], 0.2, 0.08, 6),
            c0([-0.08, 0.34, -0.02], [-0.3, 1, -0.1], 0.16, 0.07, 5),
            c0([0.08, 0.34, -0.02], [0.3, 1, -0.1], 0.16, 0.07, 5),
          ]),
        ),
        s.t(10243096),
        { outline: p0 },
      ),
    ),
    Da(a, i, lt, 0.15, 0.03, 0.22));
  const [B, Z] = nn(a, i, [0, 0.1, -0.38], [0.22, 0.18]);
  (B1(a, $e, 0.62, 0.024), _e(a, Gt, 0.02, 0.03));
  const K = mt(new D());
  (K.position.set(0.2, 0.3, -0.28),
    (K.rotation.z = -0.3),
    o.add(K),
    K.add(
      b(
        Y('wb|mrSack', () =>
          q([
            _(o0(1, 16, 12), [0, 0, -0.04], null, [0.28, 0.3, 0.22]),
            c0([0, 0.22, -0.04], [0.1, 1, -0.15], 0.16, 0.09, 7),
          ]),
        ),
        s.t(9071170),
        { outline: b1 },
      ),
    ),
    K.add(
      b(
        Y('wb|mrSackTie', () =>
          q([_(dt(0.07, 0.022, 4, 10, 7), [0.005, 0.24, -0.045], [d0 / 2, 0, 0]), ...(z() ? bs() : [])]),
        ),
        s.t(6966832),
        { outline: !1 },
      ),
    ),
    z() > 0 &&
      K.add(
        b(
          Y('wb|mrCoin', () => _(new Q0(0.06, 0.06, 0.014, 10), [0.08, 0.3, -0.02], [0.4, 0, 0.6])),
          s.t(15185994),
        ),
      ));
  const y = y1(
      a,
      c,
      [0, 0.02, -0.2],
      [
        [0.2, 0.05, 14715428, 'cap'],
        [0.2, 0.045, 14715428, 'cap'],
        [0.18, 0.042, 10243096, 'cap'],
      ],
    ),
    S = new D();
  (a.handR.add(S),
    (a.weaponR = S),
    S.add(
      b(
        Y('wb|mrStaff', () => q([nt([0, -0.42, 0], [0, 0.6, 0], 0.03, 7)])),
        s.t(Ga),
      ),
    ),
    S.add(
      b(
        Y('wb|mrStaffIron', () =>
          q([
            _(st(0.04, 0.04, 0.11, 7), [0, 0.55, 0]),
            _(st(0.04, 0.04, 0.1, 7), [0, -0.38, 0]),
            ...(z()
              ? [
                  _(dt(0.036, 0.012, 4, 8), [0, 0.47, 0], [d0 / 2, 0, 0]),
                  _(dt(0.036, 0.012, 4, 8), [0, -0.3, 0], [d0 / 2, 0, 0]),
                ]
              : []),
          ]),
        ),
        s.t(Ce),
      ),
    ));
  const f = ye(S, s.t(lt), [0, 0.45, 0.03], 0.05, 0.14, 0.018),
    X = new R0();
  return (
    X.position.set(0, 0.6, 0),
    S.add(X),
    (a.anchors.weaponTip = X),
    a.sec.push((L) => {
      const p = L.time + L.seed,
        E = L.run;
      an(B, Z, L, 0.35);
      for (let k = 0; k < 3; k++)
        ((y[k].rotation.x = (-0.6 - k * 0.35) * (1 - E * 0.6) + Math.sin(p * 2.2 - k * 0.7) * 0.12 + E * 0.5),
          (y[k].rotation.y = Math.sin(p * 1.6 - k * 0.8) * 0.25));
      ((K.rotation.x = Math.sin(L.runPh * 2) * 0.1 * E),
        (K.rotation.z = Math.sin(L.runPh) * 0.12 * E),
        (f.rotation.x = 0.3 + E * 0.9 + Math.sin(p * 11) * 0.15 * E));
    }),
    de(a, {
      styleObj: { ...en.staff, dash: W0({ WR: 1.9 }, ss) },
      radius: 0.4,
      holdR: !0,
      runHz: 2.8,
      stride: 1.05,
      lean: 2,
      rest: W0({
        SRX: -0.35,
        ERX: -0.9,
        SRZ: 0.25,
        WR: 0.25,
        BX: 0.16,
        BY: -0.04,
        TX: 0.08,
        HX: -0.12,
        LRX: -0.2,
        LLX: -0.15,
        KR: 0.35,
        KL: 0.3,
        SLX: -0.2,
        SLZ: 0.35,
        ELX: -0.6,
      }),
      runPose: ws,
      opts: e,
      key: 'wb_monkeyRogue',
    })
  );
}
function bs() {
  return [
    _(St(0.1, 0.09, 0.012), [0.1, 0, -0.22], [0, -0.4, 0.3]),
    _(St(0.08, 0.08, 0.012), [-0.17, -0.08, -0.13], [0, -1, -0.2]),
  ];
}
function Es(e) {
  const l = Qo(1, 0),
    { M: a, rig: s } = l;
  (s.add(b(o0(0.2, 20, 14), a.t(12173512), { outline: b1, pos: [0, 0, -0.06], scale: [0.88, 0.84, 1.5] })),
    s.add(
      b(pe(0.206, 18, 8, 0, jt, 0, d0 * 0.42, 8, 2, 12, 4), a.t(8226706), {
        outline: !1,
        pos: [0, 0, -0.06],
        rot: [-0.15, 0, 0],
        scale: [0.88, 0.84, 1.5],
      }),
    ),
    s.add(
      b(je(0.19, 0.022, 4, 18, 9), a.t(Gt), {
        pos: [0, 0, 0.03],
        rot: [d0 / 2 - 0.35, 0, 0],
        scale: [0.92, 1.25, 1],
      }),
    ));
  const o = mt(new D());
  (o.position.set(0, 0.1, 0.17),
    s.add(o),
    o.add(
      b(
        z()
          ? dt(0.07, 0.03, 4, 10)
          : En(0.07, 0.03, 6)
              .clone()
              .rotateX(d0 / 2),
        a.t(lt),
        { rot: [d0 / 2 - 0.3, 0, 0] },
      ),
    ));
  const i = ye(o, a.t(lt), [0.02, 0.02, -0.06], 0.07, 0.3, 0.02),
    c = Y('wb|crWingIn', () => _(o0(0.1, 14, 8), [0.18, 0, -0.01], null, [1.95, 0.4, 1.1])),
    R = Y('wb|crWingSec', () =>
      q(
        [0, 1, 2, 3]
          .slice(0, z() ? 4 : 3)
          .map((U) =>
            _(cn(0.34, 0.12), [0.06 + U * (z() ? 0.085 : 0.11), -0.012, -0.05], [0, 1.32 - U * 0.12, 0]),
          ),
      ),
    ),
    B = Y('wb|crWingOut', () => _(o0(0.08, 12, 8), [0.07, 0, -0.02], null, [1.5, 0.4, 1.05])),
    Z = Y('wb|crPrim', () =>
      q(
        [
          [0.58, -0.02],
          [0.56, 0.17],
          [0.52, 0.36],
          [0.46, 0.55],
          [0.4, 0.74],
        ]
          .slice(0, z() ? 5 : 4)
          .map(([U, M], H) =>
            _(
              cn(U, 0.12, 0.016),
              [0.05 + H * 0.012, 0.004 * H, -0.015 - H * 0.012],
              [0, z() ? M : M * 1.2, -0.04],
            ),
          ),
      ),
    ),
    K = (U) => {
      const M = new D();
      (M.position.set(U * 0.14, 0.06, 0.02), (M.rotation.order = 'YZX'), s.add(M));
      const H = [U, 1, 1];
      (M.add(b(c, a.t(12173512), { outline: p0, scale: H })),
        M.add(b(R, a.t(2040101), { outline: p0, scale: H })));
      const e0 = new D();
      return (
        e0.position.set(U * 0.36, 0, 0),
        M.add(e0),
        e0.add(b(B, a.t(12173512), { outline: p0, scale: H })),
        e0.add(b(Z, a.t(2040101), { outline: p0, scale: H })),
        [M, e0]
      );
    };
  (([l.wingR, l.wristR] = K(-1)), ([l.wingL, l.wristL] = K(1)));
  const y = new D();
  (y.position.set(0, 0.02, -0.32),
    s.add(y),
    (l.tailP = y),
    y.add(
      b(
        Y('wb|crTail', () =>
          q(
            [-0.36, -0.12, 0.12, 0.36]
              .slice(z() ? 0 : 1, z() ? 4 : 3)
              .map((U) => _(cn(0.3, 0.11), [0, 0, 0.02], [0.35, d0 / 2 + U, 0])),
          ),
        ),
        a.t(2040101),
        { outline: p0 },
      ),
    ));
  const S = (U) => {
    const M = new D();
    (M.position.set(U * 0.07, -0.12, 0),
      s.add(M),
      M.add(b(o0(0.055, 10, 8), a.t(12173512), { pos: [0, -0.02, 0], scale: [1, 1.3, 1] })),
      M.add(b(Hn(0.018, 0.17, 5), a.t(3026741), { pos: [0, -0.15, 0] })));
    const H = new D();
    return (
      H.position.set(0, -0.25, 0),
      M.add(H),
      H.add(
        b(
          Y('wb|crToes', () =>
            q([
              c0([-0.015, 0, 0], [-0.4, -0.4, 1], 0.1, 0.014, 4),
              c0([0.015, 0, 0], [0.4, -0.4, 1], 0.1, 0.014, 4),
              c0([0, 0, 0], [0, -0.4, 1], 0.11, 0.015, 4),
              c0([0, 0, -0.01], [0, -0.5, -1], 0.06, 0.012, 4),
            ]),
          ),
          a.t(3026741),
          { outline: p0 },
        ),
      ),
      [M, H]
    );
  };
  (([l.legR, l.footR] = S(-1)), ([l.legL, l.footL] = S(1)));
  const f = mt(new D());
  (f.position.set(0, -0.26, 0.02),
    (f.rotation.x = 2.2),
    l.legR.add(f),
    f.add(
      b(
        Y('wb|crBlade', () =>
          q([_(St(0.034, 0.56, 0.008), [0, 0.36, 0]), c0([0, 0.64, 0], [0, 1, 0], 0.08, 0.024, 4)]),
        ),
        a.t(_a),
        { outline: p0 },
      ),
    ),
    f.add(
      b(
        Y('wb|crHilt', () =>
          q([
            _(st(0.017, 0.017, 0.14, 6), [0, 0, 0]),
            _(St(0.1, 0.022, 0.03), [0, 0.075, 0]),
            _(o0(0.022, 6, 5), [0, -0.075, 0]),
          ]),
        ),
        a.t(M1),
      ),
    ));
  const X = mt(new D());
  (X.position.set(0, -0.08, 0),
    f.add(X),
    X.add(b(bn(0.03, 0.12, 5), a.t(lt), { pos: [0, -0.06, 0], rot: [d0, 0, 0] })));
  const L = new R0();
  (L.position.set(0, 0.72, 0), f.add(L));
  const p = new D();
  (p.position.set(0, 0.06, 0.2),
    s.add(p),
    (l.neck = p),
    p.add(
      b(
        Y('wb|crNeck', () =>
          q([
            nt([0, -0.03, -0.06], [0, 0.12, 0.1], 0.06, 8, 0.05),
            nt([0, 0.12, 0.1], [0, 0.2, 0.26], 0.05, 8, 0.045),
            ...(z() ? [_(o0(0.05, 8, 6), [0, 0.12, 0.1])] : []),
          ]),
        ),
        a.t(2040101),
        { outline: p0 },
      ),
    ));
  const E = new D();
  (E.position.set(0, 0.25, 0.3), p.add(E), (l.head = E), (l.headTop = E), E.scale.setScalar(1.12));
  const k = 0.13,
    A = k * 0.95,
    $ = k * 0.95,
    i0 = k * 1.1;
  (E.add(b(o0(k, 18, 12), a.t(14869992), { outline: b1, scale: [0.95, 0.95, 1.1] })),
    E.add(
      b(pe(k + 0.004, 16, 8, 0, jt, d0 * 0.5, d0 * 0.5, 8, 2, 10, 4), a.t(2040101), {
        outline: !1,
        rot: [-0.9, 0, 0],
        scale: [0.95, 0.95, 1.1],
      }),
    ),
    E.add(
      b(pe(k + 0.006, 14, 6, 0, jt, 0, d0 * 0.2, 7, 2, 9, 3), a.t(14164778), {
        outline: !1,
        rot: [0.55, 0, 0],
        scale: [0.95, 0.95, 1.1],
      }),
    ),
    E.add(
      b(
        Y('wb|crBeak', () => c0([0, -0.005, 0.1], [0, -0.16, 1], 0.4, 0.034, 6)),
        a.t(12758366),
        { outline: p0 },
      ),
    ));
  const W = new D();
  (W.position.set(0, -0.03, 0.1),
    E.add(W),
    (l.jaw = W),
    W.add(
      b(
        Y('wb|crJaw', () => c0([0, 0, 0], [0, -0.22, 1], 0.34, 0.02, 5)),
        a.t(10127944),
        { outline: !1 },
      ),
    ),
    (l.eyes = Jo(E, {
      abc: [A, $, i0],
      x: 0.07,
      y: 0.02,
      w: 0.034,
      h: 0.034,
      pupil: 1050632,
      iris: 14196768,
      roll: 0.15,
      brow: { y: 0.062, x: 0.065, r: 0.014, len: 0.06, angle: 0.55, color: 2040101, lift: 0.01 },
    })));
  const O = new R0();
  (O.position.set(0, -0.06, 0.48), E.add(O));
  const m = new R0();
  (m.position.set(0, -0.27, 0.05), l.legR.add(m));
  const P = new R0();
  (P.position.set(0, -0.27, 0.05), l.legL.add(P));
  const v = new R0();
  return (
    v.position.set(0, -0.05, 0.15),
    s.add(v),
    (l.anchors = { handR: m, handL: P, mouth: O, head: E, chest: v, weaponTip: L }),
    l.joints.push(l.wingR, l.wristR, l.wingL, l.wristL, l.legR, l.legL, l.footR, l.footL, l.tailP, W),
    l.sec.push((U) => {
      const M = U.time + U.seed,
        H = U.run;
      ((i.rotation.x = 1 + H * 0.45 + Math.sin(M * 7) * 0.12 + Math.sin(M * 15) * 0.08 * H),
        (i.rotation.z = Math.sin(M * 3.1) * 0.15),
        (X.rotation.x = Math.sin(M * 6) * 0.3));
      const e0 =
          U.act === 'attack' || U.act === 'castUp'
            ? He(0.25, 0.42, U.actT / U.actDur) * (1 - He(0.7, 1, U.actT / U.actDur))
            : 0,
        D0 = 0.95 + 0.25 * H + 0.65 * e0;
      f.rotation.x = d0 - (D0 + l.legR.rotation.x + s.rotation.x);
    }),
    de(l, {
      pose: ns,
      apply: as,
      deadAxis: 'z',
      deadLift: -2.45,
      radius: 0.45,
      pelvisY: 0,
      opts: e,
      key: 'wb_craneFencer',
      sphere: new xn(new w0(0, -1.1, 0), 2.9),
    })
  );
}
const da = W0({
    SRX: -2.6,
    SRZ: 0.3,
    ERX: -1.9,
    TY: -0.45,
    HY: 0.3,
    BX: -0.08,
    SLX: -1.45,
    SLZ: 0.3,
    ELX: -1.6,
    LRX: 0.3,
    LLX: -0.3,
    KR: 0.2,
  }),
  ca = W0({
    SRX: -1.25,
    SRZ: -0.15,
    ERX: -0.15,
    TY: 0.55,
    HY: -0.4,
    BX: 0.38,
    BF: 0.3,
    BY: -0.12,
    SLX: -1.3,
    SLZ: 0.3,
    ELX: -1.7,
    LRX: 0.65,
    LLX: -0.6,
    KL: 0.5,
    KR: 0.15,
  }),
  Ms = {
    atk: [da, ca],
    atk2: [ia(da), ia(ca)],
    cast: W0({
      SRX: -2.2,
      SLX: -2.2,
      SRZ: 0.75,
      SLZ: 0.75,
      ERX: -1.4,
      ELX: -1.4,
      HX: -0.25,
      BX: -0.12,
      BY: 0.03,
      TX: -0.06,
    }),
    castUp: [
      W0({
        SRX: -2.9,
        SLX: -2.9,
        SRZ: 0.25,
        SLZ: 0.25,
        ERX: -1.5,
        ELX: -1.5,
        HX: -0.35,
        BX: -0.15,
        BY: 0.06,
      }),
      W0({
        SRX: -1.2,
        SLX: -1.2,
        SRZ: -0.05,
        SLZ: -0.05,
        ERX: -0.1,
        ELX: -0.1,
        BX: 0.55,
        BY: -0.18,
        TX: 0.12,
        LRX: -0.5,
        LLX: -0.5,
        KR: 0.9,
        KL: 0.9,
      }),
    ],
    spin: W0({
      SRZ: 1.45,
      SLZ: 1.45,
      SRX: 0,
      SLX: 0,
      ERX: -0.15,
      ELX: -0.15,
      BX: 0.06,
      LRZ: 0.14,
      LLZ: 0.14,
    }),
    dash: W0({
      BX: 0.65,
      BY: -0.16,
      BF: 0.2,
      HX: -0.5,
      SRX: -1.2,
      SLX: -1.2,
      SRZ: 0.25,
      SLZ: 0.25,
      ERX: -1.4,
      ELX: -1.4,
      LRX: -0.9,
      KR: 0.9,
      LLX: 0.9,
      KL: 0.4,
    }),
  };
function Bs() {
  return Y('wb|mtHead', () =>
    q([
      _(o0(1, 20, 12), [0, 0.1, -0.02], null, [0.44, 0.24, 0.28]),
      c0([0, 0.06, 0.04], [0, -1, 0.45], 0.42, 0.24, fe(10, 6, 7)),
    ]),
  );
}
function ks() {
  return Y('wb|mtScythe', () => {
    const e = new Qt();
    (e.moveTo(-0.055, 0.03),
      e.lineTo(-0.065, -0.3),
      e.quadraticCurveTo(-0.06, -0.52, 0.09, -0.64),
      e.lineTo(0.05, -0.52),
      e.lineTo(0.08, -0.47),
      e.lineTo(0.04, -0.4),
      e.lineTo(0.075, -0.34),
      e.lineTo(0.035, -0.27),
      e.lineTo(0.07, -0.2),
      e.lineTo(0.035, -0.13),
      e.lineTo(0.06, -0.05),
      e.lineTo(0.04, 0.03),
      e.lineTo(-0.055, 0.03));
    const t = new Jt(e, { depth: 0.03, bevelEnabled: !1, curveSegments: fe(4, 2, 2) });
    return (t.deleteAttribute('uv'), t.translate(0, 0, -0.015), t.rotateY(-d0 / 2), t);
  });
}
function gs(e) {
  const l = Xe({
      scale: 0.88,
      tw: 0.78,
      top: 7911482,
      skirt: { color: 4865072, bot: 0.29, len: 0.17, jag: 0.06 },
      legs: { thigh: 7911482, shin: 4683818, foot: 4683818, thick: 0.72 },
      arms: { upper: 7911482, shoulder: 7911482, forearm: 7911482, hand: 4683818, thick: 0.85 },
      face: { none: !0, skin: 7911482 },
      headGeo: Bs,
    }),
    { M: a, torso: s, head: o, rig: i, tw: c } = l;
  o.add(
    b(
      Y('wb|mtEyes', () =>
        q([
          _(o0(0.15, 14, 10), [-0.4, 0.17, 0.06], null, [1, 1.1, 0.95]),
          _(o0(0.15, 14, 10), [0.4, 0.17, 0.06], null, [1, 1.1, 0.95]),
        ]),
      ),
      a.t(15253564),
      { outline: p0 },
    ),
  );
  const R = [];
  for (const S of [-1, 1]) {
    const f = new D();
    (f.position.set(S * 0.45, 0.16, 0.19),
      (f.rotation.y = S * 0.6),
      o.add(f),
      R.push(f),
      f.add(
        b(z() === 2 ? o0(0.05, 10, 8) : Ts(), Ue(1053704), {
          outline: !1,
          scale: z() === 2 ? [1, 1.2, 0.5] : [1, 1.2, 1],
        }),
      ),
      z() === 2 && f.add(b(o0(0.016, 6, 5), Ue(16777215), { outline: !1, pos: [-0.016, 0.025, 0.026] })));
  }
  ((l.eyes = R),
    o.add(
      b(
        Y('wb|mtBrows', () =>
          q([
            _(St(0.2, 0.045, 0.05), [-0.24, 0.27, 0.19], [0.2, -0.35, -0.45]),
            _(St(0.2, 0.045, 0.05), [0.24, 0.27, 0.19], [0.2, 0.35, 0.45]),
          ]),
        ),
        a.t(4683818),
        { outline: !1 },
      ),
    ),
    o.add(
      b(
        Y('wb|mtMandible', () =>
          q([
            c0([-0.035, -0.25, 0.2], [0.3, -1, 0.5], 0.08, 0.025, 4),
            c0([0.035, -0.25, 0.2], [-0.3, -1, 0.5], 0.08, 0.025, 4),
          ]),
        ),
        a.t(6965794),
        { outline: !1 },
      ),
    ),
    o.add(
      b(
        Y('wb|mtAntennae', () =>
          q([
            nt([-0.07, 0.3, 0.12], [-0.16, 0.6, 0], 0.012, 4, 0.01),
            nt([-0.16, 0.6, 0], [-0.32, 0.72, -0.14], 0.01, 4, 0.008),
            nt([0.07, 0.3, 0.12], [0.16, 0.6, 0], 0.012, 4, 0.01),
            nt([0.16, 0.6, 0], [0.32, 0.72, -0.14], 0.01, 4, 0.008),
          ]),
        ),
        a.t(4683818),
        { outline: !1 },
      ),
    ));
  const B = mt(new D());
  (B.position.set(0, 0.08, -0.12),
    (B.rotation.x = -0.2),
    i.add(B),
    B.add(b(o0(1, 16, 10), a.t(7911482), { pos: [0, 0, -0.28], scale: [0.17, 0.15, 0.36] })),
    z() > 0 &&
      B.add(
        b(
          Y('wb|mtBands', () =>
            q(
              [0, 1, 2].map((S) =>
                _(dt(0.155 - S * 0.02, 0.014, 3, 14, 8), [0, 0, -0.14 - S * 0.14], [0, 0, 0], [1, 0.9, 1]),
              ),
            ),
          ),
          a.t(4683818),
          { outline: !1 },
        ),
      ),
    B.add(
      b(
        Y('wb|mtWings', () =>
          q([
            _(o0(1, 12, 6), [-0.07, 0.13, -0.24], [-0.12, 0.12, 0.25], [0.11, 0.025, 0.34]),
            _(o0(1, 12, 6), [0.07, 0.13, -0.24], [-0.12, -0.12, -0.25], [0.11, 0.025, 0.34]),
          ]),
        ),
        a.t(4683818),
        { outline: p0 },
      ),
    ),
    s.add(
      b(o0(1, 12, 8), a.t(14674316), {
        outline: !1,
        pos: [0, 0.22, Ut(0.22, c) * $t - 0.06],
        scale: [0.13, 0.17, 0.08],
      }),
    ),
    s.add(
      b(Ka(0.13, 0.27, 0.18, 0.05, 12), a.t(4865072, { side: oe }), {
        pos: [0, 0.5, -0.02],
        scale: [1.05, 1, 0.95],
      }),
    ),
    s.add(b(je(0.12, 0.035, 5, 16, 8), a.t(lt), { pos: [0, 0.46, 0], rot: [d0 / 2 + 0.2, 0, 0] })));
  const [Z, K] = nn(l, s, [-0.06, 0.44, -0.14], [0.22, 0.18]);
  for (const S of [l.kneeR, l.kneeL])
    S.add(
      b(
        z()
          ? dt(0.06, 0.018, 4, 10)
          : En(0.058, 0.02, 5)
              .clone()
              .rotateX(d0 / 2),
        a.t(3352863),
        { pos: [0, -0.06, 0], rot: [d0 / 2, 0, 0] },
      ),
    );
  for (const [S, f, X] of [
    [l.shR, l.elR, -1],
    [l.shL, l.elL, 1],
  ])
    (f.add(
      b(ks(), a.t(14674316), {
        outline: p0,
        pos: [0, -0.02, 0],
        rot: [0, d0 + X * 1.1, 0],
        scale: [1, 1.08, 1.6],
      }),
    ),
      z() > 0 &&
        f.add(
          b(
            Y('wb|mtSpines', () =>
              q([0, 1, 2].map((L) => c0([0, -0.1 - L * 0.13, -0.04], [0, -0.3, -1], 0.07, 0.014, 4))),
            ),
            a.t(4683818),
            { outline: !1, rot: [0, X * 1.1, 0] },
          ),
        ),
      S.add(
        b(
          z()
            ? dt(0.07, 0.022, 4, 10)
            : En(0.068, 0.022, 5)
                .clone()
                .rotateX(d0 / 2),
          a.t(lt),
          { pos: [0, -0.08, 0], rot: [d0 / 2, 0, 0] },
        ),
      ));
  const y = new R0();
  return (
    y.position.set(-0.07, -0.64, -0.08),
    l.elR.add(y),
    (l.anchors.weaponTip = y),
    l.sec.push((S) => {
      const f = S.time + S.seed,
        X = S.run;
      (an(Z, K, S, 0.3),
        (B.rotation.x = -0.2 + Math.sin(f * 1.7) * 0.05 + X * 0.15),
        (B.rotation.y = Math.sin(f * 1.1) * 0.08));
    }),
    de(l, {
      styleObj: Ms,
      radius: 0.4,
      holdR: !0,
      holdL: !0,
      runHz: 2.6,
      stride: 0.95,
      lean: 2,
      rest: W0({
        SRX: -1.45,
        ERX: -1.55,
        SRZ: 0.5,
        SLX: -1.35,
        ELX: -1.65,
        SLZ: 0.5,
        BX: 0.1,
        BY: -0.04,
        LRX: -0.18,
        LLX: -0.05,
        KR: 0.35,
        KL: 0.25,
        TY: -0.15,
        HY: 0.12,
        HX: 0.05,
      }),
      runPose: W0({ SRX: -1.1, SLX: -1.1, ERX: -1.8, ELX: -1.8, SRZ: 0.3, SLZ: 0.3, HX: -0.2 }),
      opts: e,
      key: 'wb_mantis',
    })
  );
}
function Ts() {
  return Y('wb|pupilDisc', () => new no(1, z() ? 10 : 6).scale(0.05, 0.05, 1).translate(0, 0, 0.012));
}
function xs() {
  return Y('wb|clubWood', () => q([nt([0, -0.3, 0], [0, 0.6, 0], 0.036, 7, 0.042)]));
}
function As() {
  return Y('wb|clubHead', () => {
    const e = [
      _(z() ? o0(1, 14, 10) : new x1(1, 7, 5), [0, 0.8, 0], null, [0.15, 0.3, 0.15]),
      _(st(0.05, 0.05, 0.09, 7), [0, -0.33, 0]),
    ];
    return (
      z() > 0 &&
        e.push(
          _(dt(0.138, 0.02, 4, 12), [0, 0.72, 0], [d0 / 2, 0, 0]),
          _(dt(0.115, 0.018, 4, 12), [0, 0.96, 0], [d0 / 2, 0, 0]),
        ),
      q(e)
    );
  });
}
function ys() {
  return Y('wb|clubSpikes', () => {
    const e = [],
      t =
        z() === 2
          ? [
              [0.63, 5, 0],
              [0.8, 6, 0.5],
              [0.97, 5, 0.2],
            ]
          : z()
            ? [
                [0.68, 5, 0],
                [0.92, 5, 0.6],
              ]
            : [
                [0.72, 4, 0],
                [0.92, 3, 0.8],
              ];
    for (const [n, r, h] of t) {
      const u = 0.15 * Math.sqrt(Math.max(0.1, 1 - ((n - 0.8) / 0.3) ** 2));
      for (let d = 0; d < r; d++) {
        const l = h + (d / r) * jt;
        e.push(
          c0(
            [Math.sin(l) * u * 0.8, n, Math.cos(l) * u * 0.8],
            [Math.sin(l), 0.1, Math.cos(l)],
            0.12,
            0.034,
            4,
          ),
        );
      }
    }
    return (e.push(c0([0, 1.06, 0], [0, 1, 0], 0.14, 0.04, 5)), q(e));
  });
}
function Hs(e) {
  const l = Xe({
      scale: 1.14,
      tw: 1.3,
      top: 4940864,
      skirt: { color: 5916214, bot: 0.4, len: 0.23, jag: 0.06 },
      legs: { thigh: 4940864, shin: 4940864, foot: 3030827, thick: 1.3 },
      arms: { upper: 4940864, shoulder: 4940864, forearm: 4940864, hand: 3030827, cuff: Ct, thick: 1.4 },
      face: {
        skin: 4940864,
        eyeColor: 1183238,
        iris: 14208040,
        eyeW: 0.058,
        eyeH: 0.06,
        eyeX: 0.17,
        eyeY: 0.13,
        brow: { color: 3030827, angle: 0.6, r: 0.026, len: 0.1, dy: 0 },
        mouth: 'none',
      },
      headGeo: Ke,
    }),
    { M: a, torso: s, head: o, rig: i, tw: c } = l;
  (o.scale.setScalar(0.92),
    (o.position.y = 0.34),
    o.add(
      b(
        Y('wb|crocJaws', () =>
          q([
            _(o0(1, 18, 10), [0, -0.06, 0.4], null, [0.25, 0.1, 0.4]),
            _(o0(1, 14, 8), [0, -0.21, 0.36], null, [0.22, 0.065, 0.34]),
            _(o0(0.05, 8, 6), [-0.06, 0.03, 0.74]),
            _(o0(0.05, 8, 6), [0.06, 0.03, 0.74]),
          ]),
        ),
        a.t(4940864),
        { outline: p0 },
      ),
    ),
    o.add(
      b(
        Y('wb|crocKnobs', () =>
          q([
            _(o0(0.09, 10, 8), [-0.17, 0.22, 0.2], null, [1, 0.7, 1]),
            _(o0(0.09, 10, 8), [0.17, 0.22, 0.2], null, [1, 0.7, 1]),
            ...(z()
              ? [0, 1, 2].map((S) =>
                  _(Oe(0.05, 5, 1), [0, 0.33 - S * 0.07, -0.18 - S * 0.12], [0, 0, 0], [0.8, 1.4, 1]),
                )
              : []),
          ]),
        ),
        a.t(3030827),
        { outline: p0 },
      ),
    ),
    o.add(
      b(
        Y('wb|crocMouth', () => _(o0(1, 12, 6), [0, -0.15, 0.36], null, [0.21, 0.045, 0.33])),
        a.t(5907488),
        { outline: !1 },
      ),
    ),
    o.add(
      b(
        Y('wb|crocTeeth', () => {
          const S = [],
            f = z() === 2 ? 6 : z() ? 4 : 3;
          for (const X of [-1, 1])
            for (let L = 0; L < f; L++) {
              const p = 0.2 + (L / (f - 1)) * 0.5,
                E = (p - 0.4) / 0.4,
                k = 0.25 * Math.sqrt(Math.max(0.05, 1 - E * E)) * 0.92;
              (S.push(c0([X * k, -0.12, p], [X * 0.15, -1, 0.05], 0.085, 0.022, 4)),
                L % 2 &&
                  z() > 0 &&
                  S.push(c0([X * k * 0.9, -0.18, p - 0.03], [X * 0.15, 1, 0.05], 0.065, 0.018, 4)));
            }
          return q(S);
        }),
        a.t(16051416),
        { outline: !1 },
      ),
    ));
  const R = a.t(lt);
  for (const S of [-1, 1]) P1(o, R, S * 0.3, 0.02, 0.14, 0.032, S * 0.9);
  const B = Ut(0.22, c) * $t;
  (s.add(b(o0(1, 14, 10), a.t(13812870), { outline: !1, pos: [0, 0.2, B - 0.1], scale: [0.25, 0.27, 0.13] })),
    z() > 0 &&
      s.add(
        b(
          _n(
            'crocBelly',
            c,
            [
              [0, 0.12, 0.2, 0.02],
              [0, 0.22, 0.24, 0.02],
              [0, 0.32, 0.2, 0.02],
            ],
            0.012,
          ),
          a.t(11707498),
          { outline: !1 },
        ),
      ),
    s.add(
      b(
        Y('wb|crocScutes|' + c, () => {
          const S = [];
          for (const [f, X] of [
            [0.1, 3],
            [0.22, 3],
            [0.34, 2],
          ])
            for (let L = 0; L < X; L++) {
              const p = d0 + (L - (X - 1) / 2) * 0.35,
                E = Ut(f, c);
              (z() === 0 && L % 2) ||
                S.push(
                  c0(
                    [Math.sin(p) * E * 0.9, f, Math.cos(p) * E * $t * 0.9],
                    [Math.sin(p) * 0.5, 0.4, -1],
                    0.1,
                    0.045,
                    4,
                  ),
                );
            }
          return q(S);
        }),
        a.t(3030827),
        { outline: !1 },
      ),
    ),
    B1(l, Gt, 0.62, 0.028),
    B1(l, Gt, -0.62, 0.028),
    _e(l, Gt, 0.02, 0.045),
    s.add(
      b(
        Y('wb|crocIron|' + c, () =>
          q([
            _(St(0.17, 0.11, 0.035), [0, 0.03, Ut(0.03, c) * $t + 0.03]),
            ...(z() ? [_(dt(0.045, 0.014, 4, 10), [0, 0.25, Ut(0.25, c) * $t + 0.01])] : []),
          ]),
        ),
        a.t(Ce),
        { outline: p0 },
      ),
    ),
    s.add(b(Wa('croc', 0.22, 3, 0.09), a.t(I1), { pos: [0, 0.42, 0.02] })),
    l.shR.add(
      b(Zn(), a.t(Ct), { pos: [-0.03, 0.01, 0], rot: [0, 0, 0.35], scale: [1.15, 1.15, 1.15], outline: p0 }),
    ),
    l.shR.add(
      b(Kn('crocPad', 0.11, 0.05, 6, 0.08), a.t(5916214), { pos: [-0.02, -0.04, 0], rot: [0, 0, 0.35] }),
    ));
  const Z = y1(
    l,
    i,
    [0, -0.02, -0.26],
    [
      [0.28, 0.13, 4940864, 'cap'],
      [0.26, 0.1, 4940864, 'cap'],
      [0.26, 0.075, 3030827, 'cone'],
    ],
  );
  for (let S = 0; S < 2; S++)
    Z[S].add(
      b(
        Y('wb|crocTailRidge' + S, () =>
          q([
            c0([0, 0.09 - S * 0.025, -0.08], [0, 1, -0.6], 0.09, 0.035, 4),
            c0([0, 0.08 - S * 0.025, -0.2], [0, 1, -0.6], 0.08, 0.03, 4),
          ]),
        ),
        a.t(3030827),
        { outline: !1 },
      ),
    );
  const K = new D();
  (l.handR.add(K),
    (l.weaponR = K),
    K.add(b(xs(), a.t(hs))),
    K.add(b(As(), a.t(Ct), { outline: p0 })),
    K.add(b(ys(), a.t(I1), { outline: p0 })));
  const y = new R0();
  return (
    y.position.set(0, 1, 0),
    K.add(y),
    (l.anchors.weaponTip = y),
    l.sec.push((S) => {
      const f = S.time + S.seed,
        X = S.run;
      ((Z[0].rotation.x = -0.4 + Math.sin(f * 1.3) * 0.03 + X * 0.15),
        (Z[1].rotation.x = -0.17),
        (Z[2].rotation.x = -0.06 + X * 0.1));
      const L = Math.sin(f * (1.6 + X * 3)) * (0.18 + X * 0.12);
      ((Z[0].rotation.y = L),
        (Z[1].rotation.y = Math.sin(f * (1.6 + X * 3) - 0.8) * 0.22),
        (Z[2].rotation.y = Math.sin(f * (1.6 + X * 3) - 1.6) * 0.26));
    }),
    de(l, {
      styleObj: { ...en.mallet, atk2: [cs, us] },
      radius: 0.55,
      holdR: !0,
      runHz: 1.5,
      stride: 0.75,
      lean: 1.4,
      waddle: 0.08,
      rest: W0({ SRX: -0.55, ERX: -1.55, SRZ: 0.25, WR: -0.85, SLZ: 0.35, ELX: -0.35, BX: 0.06, HX: 0.04 }),
      deadLift: 0.32,
      opts: e,
      key: 'wb_croc',
    })
  );
}
const ua = W0({
    SRX: -0.25,
    SLX: -0.25,
    SRZ: 0.25,
    SLZ: 0.25,
    ERX: -1.5,
    ELX: -1.5,
    TX: -0.06,
    BX: -0.12,
    BY: -0.04,
    BF: -0.1,
    HX: 0.1,
    LRX: 0.3,
    LLX: -0.4,
    KR: 0.3,
    KL: 0.1,
  }),
  ha = W0({
    SRX: -1.4,
    SLX: -1.4,
    SRZ: 0.12,
    SLZ: 0.12,
    ERX: -0.1,
    ELX: -0.1,
    TX: 0.12,
    BX: 0.35,
    BY: -0.12,
    BF: 0.3,
    HX: 0.2,
    LRX: 0.6,
    LLX: -0.7,
    KL: 0.45,
    KR: 0.1,
  }),
  Zs = W0({
    SRX: -2.9,
    SLX: -2.9,
    SRZ: 0.12,
    SLZ: 0.12,
    ERX: -0.3,
    ELX: -0.3,
    HX: -0.35,
    BX: -0.2,
    TX: -0.08,
    BY: 0.03,
    LRZ: 0.18,
    LLZ: 0.18,
  }),
  Ks = W0({
    SRX: -1.1,
    SLX: -1.1,
    SRZ: 0.1,
    SLZ: 0.1,
    ERX: -0.15,
    ELX: -0.15,
    HX: 0.05,
    BX: 0.5,
    TX: 0.14,
    BY: -0.16,
    LRX: -0.5,
    LLX: -0.5,
    KR: 0.7,
    KL: 0.7,
    LRZ: 0.32,
    LLZ: 0.32,
  }),
  _s = {
    atk: [ua, ha],
    atk2: [ua, ha],
    cast: W0({
      SRX: -0.9,
      SLX: -0.9,
      SRZ: 0.2,
      SLZ: 0.2,
      ERX: -1,
      ELX: -1,
      BX: 0.3,
      BY: -0.1,
      HX: 0.3,
      KR: 0.5,
      KL: 0.5,
      LRX: -0.4,
      LLX: -0.4,
    }),
    castUp: [Zs, Ks],
    spin: W0({ SRZ: 1.2, SLZ: 1.2, SRX: -0.4, SLX: -0.4, ERX: -0.2, ELX: -0.2, BX: 0.06 }),
    dash: W0({
      BX: 0.5,
      BY: -0.12,
      BF: 0.2,
      HX: 0.35,
      TX: 0.12,
      SRX: -1.2,
      SLX: -1.2,
      SRZ: 0.15,
      SLZ: 0.15,
      ERX: -0.3,
      ELX: -0.3,
      LRX: -0.85,
      KR: 0.75,
      LLX: 0.85,
      KL: 0.35,
    }),
  };
function Gs(e) {
  const a = Xe({
      scale: 1.45,
      tw: 1.36,
      top: 5462630,
      skirt: { color: Mn, bot: 0.38, len: 0.24, jag: 0.04 },
      legs: { thigh: 5989232, shin: Ct, foot: 5989232, thick: 1.35 },
      arms: { upper: 9082018, shoulder: Ct, forearm: 9082018, hand: 5989232, cuff: Ce, thick: 1.5 },
      face: {
        skin: 9082018,
        eyeColor: 1313544,
        iris: 13777438,
        eyeW: 0.05,
        eyeH: 0.054,
        eyeX: 0.2,
        eyeY: 0.05,
        brow: { color: M1, angle: 0.62, r: 0.028, len: 0.1, dy: 0 },
        mouth: 'none',
      },
      headGeo: Ke,
    }),
    { M: s, torso: o, head: i, rig: c, tw: R } = a;
  (i.scale.setScalar(0.88),
    (i.position.y = 0.32),
    i.add(
      b(
        Y('wb|rhMuzzle', () =>
          q([
            _(o0(1, 18, 12), [0, -0.14, 0.3], null, [0.3, 0.22, 0.25]),
            c0([-0.27, 0.22, -0.02], [-0.6, 1, -0.3], 0.16, 0.07, 5),
            c0([0.27, 0.22, -0.02], [0.6, 1, -0.3], 0.16, 0.07, 5),
          ]),
        ),
        s.t(9082018),
        { outline: p0 },
      ),
    ),
    i.add(
      b(
        Y('wb|rhHorn', () =>
          q([
            ...E1(
              [
                [0, -0.04, 0.45],
                [0, 0.08, 0.57],
                [0, 0.22, 0.62],
                [0, 0.38, 0.6],
              ],
              0.11,
              0.02,
              8,
            ),
            c0([0, 0.08, 0.35], [0, 1, 0.4], 0.16, 0.06, 6),
          ]),
        ),
        s.t(14866104),
        { outline: p0 },
      ),
    ),
    i.add(
      b(
        Y('wb|rhHelm', () =>
          q([
            _(pe(0.44, 22, 8, 0, jt, 0, d0 * 0.3, 8, 2, 12, 4), [0, 0.02, -0.04], [-0.45, 0, 0], [1, Qe, Je]),
            c0([0, 0.36, -0.14], [0, 1, -0.5], 0.22, 0.065, 6),
          ]),
        ),
        s.t(Ct),
        { outline: p0 },
      ),
    ),
    i.add(
      b(
        Y('wb|rhMouth', () => _(St(0.3, 0.025, 0.06), [0, -0.27, 0.42], [0.45, 0, 0])),
        s.t(M1),
        { outline: !1 },
      ),
    ),
    z() > 0 &&
      i.add(
        b(
          Y('wb|rhNostril', () =>
            q([_(o0(0.022, 6, 5), [-0.08, -0.12, 0.54]), _(o0(0.022, 6, 5), [0.08, -0.12, 0.54])]),
          ),
          Ue(1709076),
          { outline: !1 },
        ),
      ),
    o.add(b(Ya('rhino', R, [0.08, 0.16, 0.24, 0.32, 0.4], 0.018), s.t(9279138), { outline: !1 })));
  const B = ye(c, s.t(lt), [0, 0.04, Ut(0.04, R) * $t + 0.03], 0.18, 0.3, 0.02);
  (_e(a, Gt, 0.02, 0.05),
    o.add(
      b(
        Y('wb|rhBelt|' + R, () => _(St(0.16, 0.12, 0.04), [0, 0.03, Ut(0.03, R) * $t + 0.04])),
        s.t(Ce),
        { outline: p0 },
      ),
    ));
  for (const [L, p] of [
    [a.shR, -1],
    [a.shL, 1],
  ])
    (L.add(
      b(Zn(), s.t(Ct), {
        pos: [p * 0.03, 0.01, 0],
        rot: [0, 0, -p * 0.35],
        scale: [p * 1.15, 1.15, 1.15],
        outline: p0,
      }),
    ),
      L.add(
        b(
          Y('wb|rhSpike', () => c0([0.05, 0.12, 0], [0.4, 1, 0], 0.13, 0.04, 5)),
          s.t(Ce),
          { scale: [p, 1, 1] },
        ),
      ));
  for (const L of [a.elR, a.elL]) L.add(b(st(0.1, 0.11, 0.12, 9), s.t(Ce), { pos: [0, -0.075, 0] }));
  y1(a, c, [0, 0.02, -0.3], [[0.14, 0.035, 5989232, 'cone']]);
  const Z = mt(new D());
  (o.add(Z),
    Z.add(
      b(
        Y('wb|rhLog', () =>
          q([
            _(st(0.12, 0.13, 1.25, 10), [0, 0, 0.18], [d0 / 2, 0, 0]),
            ...(z() ? [_(o0(0.05, 8, 6), [0.11, 0.04, -0.15]), _(o0(0.045, 8, 6), [-0.1, 0.07, 0.4])] : []),
          ]),
        ),
        s.t(8016434),
        { outline: b1 },
      ),
    ),
    Z.add(
      b(
        Y('wb|rhLogEnd', () => _(new Q0(0.11, 0.11, 0.02, fe(10, 5, 7)), [0, 0, -0.44], [d0 / 2, 0, 0])),
        s.t(4862496),
        { outline: !1 },
      ),
    ),
    Z.add(
      b(
        Y('wb|rhRamHead', () => {
          const L = [
            _(st(0.155, 0.14, 0.2, 10), [0, 0, 0.82], [d0 / 2, 0, 0]),
            _(st(0.13, 0.155, 0.06, 10), [0, 0, 0.95], [d0 / 2, 0, 0]),
          ];
          for (const E of z() ? [0, 0.4] : [0.2])
            L.push(_(st(0.14, 0.14, 0.05, 10), [0, 0, E], [d0 / 2, 0, 0]));
          const p = z() === 2 ? 5 : z() ? 4 : 3;
          for (let E = 0; E < p; E++) {
            const k = (E / p) * jt + 0.3;
            L.push(
              c0(
                [Math.sin(k) * 0.08, Math.cos(k) * 0.08, 0.97],
                [Math.sin(k) * 0.2, Math.cos(k) * 0.2, 1],
                0.12,
                0.04,
                4,
              ),
            );
          }
          return (L.push(c0([0, 0, 0.97], [0, 0, 1], 0.16, 0.05, 5)), q(L));
        }),
        s.t(Ct),
        { outline: p0 },
      ),
    ),
    z() > 0 &&
      Z.add(
        b(
          Y('wb|rhGrips', () =>
            q([
              _(dt(0.135, 0.022, 4, 12), [0, 0, -0.18], [0, 0, 0]),
              _(dt(0.135, 0.022, 4, 12), [0, 0, 0.12], [0, 0, 0]),
            ]),
          ),
          s.t($e),
          { outline: !1 },
        ),
      ));
  const K = new R0();
  (K.position.set(0, 0, 1.1),
    Z.add(K),
    (a.anchors.weaponTip = K),
    (a.anchors.horn = new R0()),
    a.anchors.horn.position.set(0, 0.38, 0.6),
    i.add(a.anchors.horn));
  const y = new w0(),
    S = new w0(),
    f = new w0(0, 0.4, 0),
    X = new w0(0.62, 0.45, 0.12);
  return (
    a.sec.push((L) => {
      const p = L.time + L.seed,
        E = L.run;
      (a.handR.getWorldPosition(y),
        a.handL.getWorldPosition(S),
        o.worldToLocal(y),
        o.worldToLocal(S),
        y.add(S).multiplyScalar(0.5),
        S.copy(y).sub(f));
      const k = Math.atan2(S.y, Math.max(0.05, S.z));
      if (
        (Z.position.copy(y).add(f.set(0, -0.02, 0)),
        f.set(0, 0.4, 0),
        Z.rotation.set(-Math.max(-0.5, Math.min(0.6, k * 0.25)) - 0.04, 0, 0),
        L.deadAmt > 0)
      ) {
        const A = He(0, 1, L.deadAmt);
        (Z.position.lerp(X, A), Z.rotation.set(Z.rotation.x + (1.45 - Z.rotation.x) * A, 0, 0));
      }
      B.rotation.x = -0.15 - E * 0.4 + Math.sin(p * 1.9) * 0.05 + Math.sin(p * 9) * 0.06 * E;
    }),
    de(a, {
      styleObj: _s,
      radius: 0.7,
      holdR: !0,
      holdL: !0,
      runHz: 1.15,
      stride: 0.7,
      lean: 1.4,
      rest: W0({
        SRX: -0.55,
        SLX: -0.55,
        SRZ: 0.25,
        SLZ: 0.25,
        ERX: -1.15,
        ELX: -1.15,
        BX: 0.08,
        HX: 0.06,
        KR: 0.15,
        KL: 0.15,
      }),
      runPose: W0({ SRX: -0.75, SLX: -0.75, ERX: -0.9, ELX: -0.9, SRZ: 0.22, SLZ: 0.22, HX: 0.15 }),
      deadLift: 0.36,
      opts: e,
      key: 'wb_rhinoRam',
    })
  );
}
const fa = [
  [0, 0],
  [0.09, 0],
  [-0.09, 0],
  [0.045, 0.078],
  [-0.045, 0.078],
  [0.045, -0.078],
  [-0.045, -0.078],
];
function un(e) {
  return Y('wb|rockets|' + e, () => {
    const t = [];
    return (
      (z() === 0 ? fa.slice(0, 5) : fa).forEach(([r, h], u) => {
        const d = 0.36 + (u % 3) * 0.04,
          l = -0.2;
        e === 'tube'
          ? t.push(_(st(0.045, 0.045, d, 8), [r, l + d / 2, h]))
          : e === 'cap'
            ? t.push(c0([r, l + d, h], [0, 1, 0], 0.1, 0.05, 7))
            : e === 'band' &&
              z() > 0 &&
              t.push(_(dt(0.047, 0.01, 3, 8), [r, l + d - 0.05, h], [d0 / 2, 0, 0]));
      }),
      e === 'band' && z() === 0 && t.push(_(st(0.16, 0.16, 0.03, 8, !0), [0, 0.08, 0])),
      q(t)
    );
  });
}
function Ds(e) {
  const s = Xe({
      scale: 0.98,
      tw: 1.24,
      top: 6964016,
      skirt: { color: Gt, bot: 0.38, len: 0.17, jag: 0.04 },
      legs: { thigh: 4532508, shin: 9075298, foot: 2365458, thick: 1.15 },
      arms: { upper: 6964016, shoulder: 6964016, forearm: 6964016, hand: 4532508, cuff: $e, thick: 1.1 },
      face: {
        skin: 6964016,
        eyeColor: 1444872,
        iris: 14708762,
        eyeW: 0.058,
        eyeH: 0.07,
        eyeX: 0.16,
        eyeY: 0.06,
        brow: { color: 2299408, angle: 0.5, r: 0.024, len: 0.09, dy: 0.015 },
        mouth: 'none',
      },
      headGeo: Ke,
    }),
    { M: o, torso: i, head: c } = s;
  (c.add(
    b(
      Y('wb|bpSnoutBase', () => q([nt([0, -0.1, 0.25], [0, -0.13, 0.5], 0.16, 12, 0.125)])),
      o.t(6964016),
      { outline: p0 },
    ),
  ),
    c.add(
      b(
        Y('wb|bpSnout', () =>
          _(new Q0(0.13, 0.13, 0.05, fe(14, 6, 9)), [0, -0.13, 0.52], [d0 / 2 - 0.12, 0, 0]),
        ),
        o.t(13999238),
        { outline: p0 },
      ),
    ),
    c.add(
      b(
        Y('wb|bpNostrils', () =>
          q([
            _(o0(0.026, 8, 6), [-0.045, -0.12, 0.545], null, [1, 1.3, 0.6]),
            _(o0(0.026, 8, 6), [0.045, -0.12, 0.545], null, [1, 1.3, 0.6]),
            _(St(0.18, 0.025, 0.05), [0, -0.27, 0.4], [0.4, 0, 0]),
          ]),
        ),
        o.t(3807768),
        { outline: !1 },
      ),
    ));
  const R = ($) => [
    [$ * 0.1, -0.25, 0.4],
    [$ * 0.19, -0.23, 0.48],
    [$ * 0.25, -0.08, 0.5],
    [$ * 0.24, 0.06, 0.43],
  ];
  (c.add(
    b(
      Y('wb|bpTusks', () => q([...E1(R(-1), 0.045, 0.012, 6), ...E1(R(1), 0.045, 0.012, 6)])),
      o.t(15919312),
      { outline: p0 },
    ),
  ),
    c.add(
      b(
        Y('wb|bpEars', () =>
          q([
            _(bn(0.1, 0.24, 6), [-0.32, 0.2, -0.02], [0.3, 0, 1.15], [1, 1, 0.45]),
            _(bn(0.1, 0.24, 6), [0.32, 0.2, -0.02], [0.3, 0, -1.15], [1, 1, 0.45]),
          ]),
        ),
        o.t(4532508),
        { outline: p0 },
      ),
    ),
    c.add(
      b(
        Y('wb|bpMohawk', () => {
          const $ = [];
          return (
            [
              [0.38, 0.12],
              [0.42, -0.02],
              [0.4, -0.16],
              [0.32, -0.3],
              [0.2, -0.4],
            ].forEach(([W, O], m) => {
              (z() === 0 && m % 2) ||
                $.push(c0([0, W - 0.06, O], [0, 1, -0.4 - m * 0.2], 0.22 - m * 0.02, 0.07, 5));
            }),
            q($)
          );
        }),
        o.t(2299408),
        { outline: p0 },
      ),
    ),
    Da(s, c, lt, 0.14, 0.036, 0.12));
  const [B, Z] = nn(s, c, [0.12, 0.1, -0.38], [0.24, 0.2]);
  (i.add(
    b(
      Y('wb|bpBackBristle', () =>
        q(
          [0, 1, 2]
            .filter(($) => z() || $ !== 1)
            .map(($) => c0([0, 0.42 - $ * 0.12, -0.24 + $ * 0.01], [0, 0.6, -1], 0.16, 0.06, 5)),
        ),
      ),
      o.t(2299408),
      { outline: p0 },
    ),
  ),
    i.add(
      b(
        Y('wb|bpApron', () =>
          _(
            pe(1, 14, 6, -0.9, 1.8, d0 * 0.25, d0 * 0.45, 7, 2, 9, 3),
            [0, 0.22, 0],
            null,
            [0.36, 0.42, 0.33],
          ),
        ),
        o.t(v1),
        { outline: !1 },
      ),
    ),
    z() > 0 &&
      i.add(
        b(
          _n(
            'bpScorch',
            1.24,
            [
              [0.25, 0.2, 0.08, 0.07, 0.4],
              [-0.3, 0.3, 0.06, 0.05, -0.3],
            ],
            0.045,
          ),
          o.t(M1),
          { outline: !1 },
        ),
      ),
    _e(s, $e, 0.02, 0.04),
    i.add(
      b(
        Y('wb|bpPouch', () =>
          q([
            _(St(0.1, 0.1, 0.06), [0.28, -0.02, 0.2], [0, 0.7, 0]),
            _(St(0.1, 0.1, 0.06), [-0.3, -0.02, 0.15], [0, -0.9, 0]),
          ]),
        ),
        o.t(Gt),
      ),
    ),
    B1(s, Gt, -0.6, 0.026));
  const K = new D();
  (K.position.set(0.03, 0.24, -0.35), K.rotation.set(-0.15, 0, 0.35), K.scale.setScalar(0.72), i.add(K));
  const y =
    z() === 2
      ? [
          [0, 0],
          [0.09, 0],
          [-0.09, 0],
        ]
      : [
          [0.045, 0],
          [-0.045, 0],
        ];
  (K.add(
    b(
      Y('wb|bpSling', () => q(y.map(([$, i0]) => _(st(0.045, 0.045, 0.4, 8), [$, 0, i0])))),
      o.t(13576734),
    ),
  ),
    K.add(
      b(
        Y('wb|bpSlingCap', () => q(y.map(([$, i0]) => c0([$, 0.2, i0], [0, 1, 0], 0.1, 0.05, 7)))),
        o.t(15250496),
      ),
    ));
  const S = mt(new D());
  i.add(S);
  const f = new D();
  (f.scale.setScalar(1.25),
    S.add(f),
    f.add(b(un('tube'), o.t(13576734), { outline: b1 })),
    f.add(b(un('cap'), o.t(15250496), { outline: p0 })),
    f.add(b(un('band'), o.t(15250496), { outline: !1 })),
    f.add(
      b(
        Y('wb|bpRope', () =>
          q([
            _(dt(0.155, 0.02, 4, 14), [0, -0.05, 0], [d0 / 2, 0, 0]),
            ...(z() ? [_(dt(0.155, 0.02, 4, 14), [0, 0.09, 0], [d0 / 2, 0, 0])] : []),
          ]),
        ),
        o.t($e),
        { outline: !1 },
      ),
    ),
    f.add(
      b(
        Y('wb|bpFuse', () =>
          q(
            z()
              ? [
                  nt([0, 0.16, 0], [0.04, 0.27, 0.03], 0.012, 5),
                  nt([0.04, 0.27, 0.03], [0.1, 0.33, 0.05], 0.012, 5),
                  nt([0.1, 0.33, 0.05], [0.13, 0.37, 0.07], 0.011, 5),
                ]
              : [nt([0, 0.16, 0], [0.13, 0.37, 0.07], 0.014, 4)],
          ),
        ),
        o.t(12884570),
        { outline: p0 },
      ),
    ));
  const X = mt(new D());
  (X.position.set(0.135, 0.375, 0.072),
    f.add(X),
    z() === 2
      ? (X.add(b(o0(0.026, 8, 6), Fe(4.5, 2.4, 0.6), { outline: !1, cast: !1 })),
        X.add(b(o0(0.05, 10, 8), Fe(3.2, 1.2, 0.2, 0.45), { outline: !1, cast: !1 })))
      : X.add(b(Oe(0.038, z() ? 6 : 5, z() ? 2 : 1), Fe(4.5, 2.4, 0.6), { outline: !1, cast: !1 })),
    (s.anchors.fuse = X));
  const L = new R0();
  (L.position.set(0, 0.25, 0), f.add(L), (s.anchors.weaponTip = L));
  const p = new w0(),
    E = new w0(),
    k = new w0(0, 0.4, 0),
    A = new w0(0.55, 0.1, 0.1);
  return (
    s.sec.push(($) => {
      const i0 = $.time + $.seed;
      if (
        ($.run,
        s.handR.getWorldPosition(p),
        s.handL.getWorldPosition(E),
        i.worldToLocal(p),
        i.worldToLocal(E),
        p.add(E).multiplyScalar(0.5),
        E.copy(p).sub(k).normalize(),
        S.position.copy(p).addScaledVector(E, 0.14 + Math.max(0, E.y) * 0.3),
        (S.position.y -= 0.03),
        S.rotation.set(E.z * 0.2 - 0.1, 0, 0),
        $.deadAmt > 0)
      ) {
        const W = He(0, 1, $.deadAmt);
        (S.position.lerp(A, W), S.rotation.set(0, 0, W * d0 * 0.5));
      }
      (X.scale.setScalar(0.8 + 0.35 * Math.abs(Math.sin(i0 * 23) * Math.sin(i0 * 7.3 + 1))),
        an(B, Z, $, 0.45, 0.1));
    }),
    de(s, {
      styleObj: en.keg,
      radius: 0.48,
      holdR: !0,
      holdL: !0,
      runHz: 2.35,
      stride: 0.5,
      lean: 0.75,
      waddle: 0.13,
      rest: W0({ SRX: -0.85, SLX: -0.85, SRZ: -0.05, SLZ: -0.05, ERX: -0.85, ELX: -0.85, BX: -0.04 }),
      opts: e,
      key: 'wb_boarPowder',
    })
  );
}
const Y1 = 0.86;
function hn(e) {
  const t = [],
    n = z() === 2 ? 9 : z() ? 6 : 4;
  for (let r = 0; r <= n; r++) {
    const h = r / n,
      u = 0.2 + h * d0 * 1.55,
      d = 0.24 - h * 0.11;
    t.push([e * (0.2 + h * 0.24), 0.16 + Math.sin(u) * d, -0.02 - Math.cos(u) * d * 0.95 + h * 0.12]);
  }
  return t;
}
function Ys() {
  return Y('wb|rsStaff', () =>
    q([
      ...(z()
        ? [
            nt([0, -0.62, 0], [0.015, -0.15, 0], 0.03, 6, 0.034),
            nt([0.015, -0.15, 0], [-0.01, 0.35, 0], 0.034, 6, 0.036),
            nt([-0.01, 0.35, 0], [0, 0.66, 0], 0.036, 6, 0.04),
          ]
        : [nt([0, -0.62, 0], [0, 0.66, 0], 0.034, 5, 0.04)]),
      nt([0, 0.64, 0], [-0.11, 0.95, 0.01], 0.034, 5, 0.02),
      nt([0, 0.64, 0], [0.12, 0.92, -0.01], 0.034, 5, 0.02),
      ...(z()
        ? [
            _(o0(0.05, 8, 6), [0.015, -0.15, 0], null, [1, 0.8, 1]),
            _(o0(0.052, 8, 6), [-0.01, 0.35, 0], null, [1, 0.8, 1]),
          ]
        : []),
    ]),
  );
}
function Ws(e) {
  const o = Xe({
      scale: 0.94,
      top: 4861798,
      skirt: { color: 4861798, bot: 0.46, len: 0.44, jag: 0.05 },
      legs: null,
      arms: { upper: 4861798, shoulder: 4861798, forearm: 3284808, hand: 9400408, wide: !0 },
      face: {
        skin: 9400408,
        eyeColor: 1313798,
        iris: 15247392,
        eyeW: 0.066,
        eyeH: 0.064,
        eyeX: 0.165,
        eyeY: 0.04,
        brow: { color: 13945004, angle: 0.5, r: 0.026, len: 0.1, dy: 0.012 },
        mouth: 'none',
      },
      headGeo: Ke,
    }),
    { M: i, torso: c, head: R, rig: B } = o;
  (R.add(
    b(
      Y('wb|rsMuzzle', () => q([_(o0(1, 16, 12), [0, -0.15, 0.32], [0.25, 0, 0], [0.17, 0.15, 0.2])])),
      i.t(12098172),
      { outline: p0 },
    ),
  ),
    R.add(
      b(
        Y('wb|rsNose', () =>
          q([
            _(o0(0.05, 8, 6), [0, -0.1, 0.5], null, [1.3, 0.7, 0.8]),
            _(St(0.12, 0.02, 0.05), [0, -0.24, 0.45], [0.45, 0, 0]),
          ]),
        ),
        i.t(2759188),
        { outline: !1 },
      ),
    ),
    R.add(
      b(
        Y('wb|rsWool', () =>
          q([
            _(
              pe(0.448, 20, 8, 0, jt, 0, d0 * 0.36, 8, 2, 12, 4),
              [0, 0.02, -0.02],
              [-0.25, 0, 0],
              [1, Qe, Je],
            ),
            ...(z() === 2
              ? [
                  [0, 0.36, 0.14],
                  [-0.14, 0.33, 0.12],
                  [0.14, 0.33, 0.12],
                  [0, 0.3, 0.25],
                ].map((p) => _(o0(0.08, 8, 6), p))
              : []),
            _(o0(1, 10, 8), [-0.36, -0.02, 0.02], [0, 0, -0.5], [0.16, 0.06, 0.08]),
            _(o0(1, 10, 8), [0.36, -0.02, 0.02], [0, 0, 0.5], [0.16, 0.06, 0.08]),
          ]),
        ),
        i.t(6968900),
        { outline: p0 },
      ),
    ),
    R.add(
      b(
        Y('wb|rsHorns', () =>
          q([...E1(hn(-1), 0.1, 0.035, z() === 2 ? 8 : 6), ...E1(hn(1), 0.1, 0.035, z() === 2 ? 8 : 6)]),
        ),
        i.t(13148774),
        { outline: p0 },
      ),
    ),
    z() === 2 &&
      R.add(
        b(
          Y('wb|rsHornRidges', () => {
            const p = [];
            for (const E of [-1, 1]) {
              const k = hn(E);
              for (let A = 1; A < k.length - 1; A += z() === 2 ? 1 : 2) {
                const $ = k[A - 1],
                  i0 = k[A + 1],
                  W = [i0[0] - $[0], i0[1] - $[1], i0[2] - $[2]],
                  O = 0.1 + (0.035 - 0.1) * (A / (k.length - 1)) + 0.006,
                  m = z() === 2 ? new Ae(O, 0.012, 3, 10) : new Ae(O, 0.012, 3, 7);
                (m.applyQuaternion(
                  new Ze().setFromUnitVectors(new w0(0, 0, 1), new w0(W[0], W[1], W[2]).normalize()),
                ),
                  m.translate(k[A][0], k[A][1], k[A][2]),
                  p.push(m));
              }
            }
            return q(p);
          }),
          i.t(9071166),
          { outline: !1 },
        ),
      ),
    R.add(
      b(
        Y('wb|rsBeard', () =>
          q([
            _(o0(1, 12, 8), [0, -0.3, 0.3], [0.2, 0, 0], [0.15, 0.17, 0.1]),
            c0([0, -0.36, 0.31], [0, -1, 0.18], 0.3, 0.13, 7),
          ]),
        ),
        i.t(13945004),
        { outline: p0 },
      ),
    ),
    c.add(
      b(Ka(0.17, 0.35, 0.22, 0.05, 16), i.t(5654074, { side: oe }), { pos: [0, 0.5, 0], scale: [1, 1, 0.9] }),
    ),
    z() > 0 &&
      c.add(b(Kn('ram', 0.17, 0.07, 10, 0.1), i.t(5654074), { pos: [0, 0.47, 0], scale: [1, 1, 0.92] })),
    z() > 0 && c.add(b(Wa('ram', 0.21, 3, 0.075), i.t(I1), { pos: [0, 0.4, 0.03] })),
    _e(o, lt, 0.03, 0.04));
  const Z = ye(B, i.t(Mn), [0, 0, 0.28], 0.12, z() ? 0.22 : 0.36, 0.02),
    K = z() ? ye(Z, i.t(Mn), [0, -0.22, 0], 0.11, 0.17, 0.02) : new R0();
  for (const p of [o.elR, o.elL])
    p.add(b(je(0.105, 0.02, 5, 16, 6), i.t(5654074), { pos: [0, -0.135, 0], rot: [d0 / 2, 0, 0] }));
  const y = new D();
  (o.handR.add(y),
    (o.weaponR = y),
    y.add(b(Ys(), i.t(Ga))),
    z() > 0 &&
      y.add(
        b(
          Y('wb|rsWrap', () =>
            q([_(st(0.045, 0.045, 0.06, 7), [0, 0.6, 0]), _(st(0.045, 0.045, 0.05, 7), [0, 0.52, 0])]),
          ),
          i.t(lt),
          { outline: !1 },
        ),
      ));
  let S;
  z() === 2
    ? (y.add(b(o0(0.07, 12, 10), Fe(0.5, 2.5, 1.1), { outline: !1, cast: !1, pos: [0, Y1, 0] })),
      (S = mt(new D())),
      S.position.set(0, Y1, 0),
      y.add(S),
      S.add(b(o0(0.12, 12, 10), Fe(0.35, 1.7, 0.8, 0.32), { outline: !1, cast: !1 })))
    : ((S = mt(new D())),
      S.position.set(0, Y1, 0),
      y.add(S),
      S.add(b(Oe(0.085, z() ? 8 : 6, 2), Fe(0.5, 2.5, 1.1), { outline: !1, cast: !1 })));
  const f = new R0();
  (f.position.set(0, Y1, 0), y.add(f), (o.anchors.staffTip = f), (o.anchors.weaponTip = f));
  const X = mt(new D());
  (X.position.set(0.1, 0.84, 0),
    y.add(X),
    X.add(
      b(
        Y('wb|rsGourd', () =>
          q(
            z()
              ? [
                  _(o0(0.065, 12, 8), [0, -0.16, 0]),
                  _(o0(0.045, 10, 8), [0, -0.08, 0]),
                  _(st(0.012, 0.014, 0.05, 5), [0, -0.03, 0]),
                ]
              : [_(Oe(0.068, 6, 2), [0, -0.16, 0]), _(Oe(0.046, 5, 1), [0, -0.08, 0])],
          ),
        ),
        i.t(13145146),
      ),
    ),
    X.add(b(st(0.005, 0.005, 0.04, 4), Ue(2763298), { outline: !1, cast: !1, pos: [0, -0.01, 0] })));
  const L = [];
  for (const [p, E, k] of z()
    ? [
        [-0.1, 0.02, 0],
        [-0.03, -0.03, 1],
      ]
    : [[-0.1, 0.02, 0]]) {
    const A = mt(new D());
    (A.position.set(p, 0.86, E),
      y.add(A),
      L.push(A),
      A.add(b(st(0.005, 0.005, 0.12, 4), Ue(2763298), { outline: !1, cast: !1, pos: [0, -0.06, 0] })),
      k === 0
        ? A.add(b(Hn(0.016, 0.06, 6), i.t(I1), { pos: [0, -0.15, 0] }))
        : A.add(b(Oe(0.03, 6, 2), i.t(lt), { pos: [0, -0.14, 0], scale: [1, 1.3, 0.5] })));
  }
  return (
    o.sec.push((p) => {
      const E = p.time + p.seed,
        k = p.run;
      S.scale.setScalar(
        1 + 0.12 * Math.sin(E * 3.1) + 0.05 * Math.sin(E * 7.7) + 0.25 * Oa(p, ['cast', 'castUp'], 0.15, 0.9),
      );
      for (let A = 0; A < L.length; A++)
        ((L[A].rotation.x = Math.sin(E * 2.4 + A * 1.7) * 0.18 + k * 0.4),
          (L[A].rotation.z = Math.sin(E * 1.9 + A) * 0.15));
      ((X.rotation.x = Math.sin(E * 2.1 + 0.5) * 0.12 + k * 0.3),
        (X.rotation.z = Math.sin(E * 1.7) * 0.1),
        (Z.rotation.x = -0.05 - k * 0.35 + Math.sin(E * 1.7) * 0.05),
        (K.rotation.x = -0.02 - k * 0.25 + Math.sin(E * 1.7 - 0.8) * 0.08));
    }),
    de(o, {
      style: 'hex',
      radius: 0.48,
      holdR: !0,
      holdL: !0,
      runHz: 1.3,
      stride: 0.22,
      lean: 0.5,
      bob: 0.3,
      rest: W0({
        SRX: -0.35,
        ERX: -0.85,
        SRZ: 0.3,
        WR: 0,
        SLX: -0.35,
        ELX: -1.15,
        SLZ: 0.22,
        TX: 0.1,
        HX: -0.02,
      }),
      opts: e,
      key: 'wb_ramSage',
    })
  );
}
const Os = {
  wolfBlade: Ls,
  quill: Xs,
  monkeyRogue: ms,
  craneFencer: Es,
  mantis: gs,
  croc: Hs,
  rhinoRam: Gs,
  boarPowder: Ds,
  ramSage: Ws,
};
function Cs(e, t = {}) {
  const n = Os[e];
  if (!n) throw new Error('warbandRaiders: unknown raider ' + e);
  return (jo(t), n(t));
}
const {
    begin: Fs,
    buildBiped: on,
    finish: sn,
    geo: T,
    merged: J,
    xf: x,
    part: w,
    sph: G0,
    cyl: U1,
    capsule: Ca,
    boxG: et,
    coneAt: Z0,
    rodBetween: n1,
    ringG: q2,
    torusRaw: C0,
    gem: It,
    sg: J0,
    sphPart: Fa,
    bandG: pa,
    K: E0,
    mirror: La,
    basic: fn,
    basicHDR: W1,
    J: gt,
    outlineThin: a0,
    outlineMed: p1,
    onSurf: Ra,
    onTorso: $s,
    torsoR: yt,
    hornGeo: Ee,
    featherGeo: C1,
    beastHeadGeo: $a,
    beastEyes: Pa,
    headStroke: j2,
    pauldronGeo: z1,
    lamellarGeo: V1,
    crossCollar: Ps,
    quadG: Ns,
    skirtGeo: vs,
    TORSO_SZ: F0,
    SPIN: Q2,
    HIT: J2,
    BL2_W: Na,
    BL2_S: va,
    BL_SLAM: Is,
    MAL_UP: Us,
    MAL_SLAM: zs,
    JN_W: Vs,
    JN_S: qs,
    SAB_W: js,
    SAB_S: Qs,
  } = Y0,
  X0 = Math.PI,
  Gn = X0 * 2,
  Zt = 3487808,
  l1 = 2303275,
  Bt = 8028299,
  Dn = 14410730,
  Bn = 6175781,
  Ia = 3876119,
  Le = 12295270,
  Be = 15392706,
  q1 = 16249054,
  ce = 4076332,
  Yn = 7694426,
  xe = 11412252,
  ke = 1511951,
  Wn = 15784388,
  F1 = 5124898;
function On(e, t, n, r = 0, h = 0, u = null, d = null) {
  const l = new R0();
  return (
    d ? Ra(l, t, n, r, h, d[0], d[1], d[2]) : Ra(l, t, n, r, h),
    u && l.scale.set(u[0], u[1], u[2]),
    l.updateMatrix(),
    e.clone().applyMatrix4(l.matrix)
  );
}
function Js(e, t, n, r, h = 0.006, u = 0, d = null) {
  const l = new R0();
  return (
    $s(l, n, r, t, h),
    u && l.rotateX(u),
    d && l.scale.set(d[0], d[1], d[2]),
    l.updateMatrix(),
    e.clone().applyMatrix4(l.matrix)
  );
}
function ie(e, t, n, r = 0.008) {
  return T('wB|strokes|' + e, () =>
    J(
      t.map(([h, u, d, l, a]) =>
        On(Y0.LV === 0 ? Ns(d, l) : et(d, l, 0.012), h, u, r + (Y0.LV === 0 ? 0.006 : 0), a, null, n),
      ),
    ),
  );
}
function t2(e, t, n, r = 0) {
  return T('wB|spots|' + e, () =>
    J(
      t.map(([h, u, d]) =>
        On(It(1, J0(6, 5, 5), Y0.LV === 2 ? 2 : 1), h, u, r, 0, [d, d * 0.85, d * 0.3], n),
      ),
    ),
  );
}
function ze(e, t, n, r, h, u, d, l, a = 0) {
  return T('wB|fur|' + e, () => {
    const s = [];
    for (let o = 0; o < h; o++) {
      const i = a + (o / h) * Gn,
        c = Math.sin(i),
        R = Math.cos(i),
        B = u * (0.8 + 0.4 * (((o * 7) % 5) / 4));
      s.push(Z0([c * t, r, R * t * n], [c, -l, R * n], B, d, 5));
    }
    return J(s);
  });
}
function e2(e, t, n) {
  return T(`wB|claw|${e}|${t}|${n}`, () => {
    const r = new Qt();
    (r.moveTo(0, -t * 0.5),
      r.quadraticCurveTo(e * 0.55, -t * 0.55, e, t * 1.5),
      r.quadraticCurveTo(e * 0.5, t * 0.4, 0, t * 0.5),
      r.lineTo(0, -t * 0.5));
    const h = new Jt(r, { depth: n, bevelEnabled: !1, curveSegments: J0(5, 2, 3) });
    return (
      h.deleteAttribute('uv'),
      h.applyMatrix4(new u1().set(0, 0, -1, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)),
      h.translate(n / 2, 0, 0),
      h
    );
  });
}
function ne(e, t, n, r, h, u = !1) {
  return T('wB|flag|' + e, () => {
    const d = new Qt();
    (d.moveTo(0, 0),
      d.lineTo(t, 0),
      u && (d.lineTo(t - h * 0.4, -n * 0.3), d.lineTo(t, -n * 0.45), d.lineTo(t - h * 0.5, -n * 0.7)));
    const l = r * 2;
    for (let s = l; s >= 0; s--) {
      const o = (t * s) / l,
        i = ((s * 7) % 5) / 4;
      d.lineTo(o, s % 2 ? -n + h * (0.6 + 0.4 * i) : -n - h * 0.25 * i);
    }
    d.lineTo(0, 0);
    const a = new Jt(d, { depth: 0.018, bevelEnabled: !1, curveSegments: 1 });
    return (a.deleteAttribute('uv'), a.translate(0, 0, -0.009), a);
  });
}
function Ua(e, t) {
  const { M: n, torso: r } = e,
    h = Y0.LV,
    u = gt(new D());
  (u.position.set(t.x, t.y, t.z),
    u.rotation.set(t.tilt ?? -0.1, 0, t.roll ?? 0),
    r.add(u),
    u.add(
      w(
        T('wB|pole|' + t.key, () =>
          J([
            x(new Q0(t.pr, t.pr * 1.15, t.pole + 0.2, J0(7, 4, 5)), [0, t.pole / 2 - 0.1, 0]),
            ...(h ? [x(new Q0(t.pr * 1.6, t.pr * 1.6, 0.05, J0(7, 4, 5)), [0, 0.02, 0])] : []),
          ]),
        ),
        n.t(t.poleColor ?? F1),
        { outline: a0 },
      ),
    ),
    u.add(
      w(
        T('wB|finial|' + t.key, () =>
          J([
            Z0([0, t.pole + 0.04, 0], [0, 1, 0], 0.17, t.pr * 2.3, 6),
            x(G0(t.pr * 2, 8, 6), [0, t.pole + 0.03, 0]),
          ]),
        ),
        n.t(Bt),
        { outline: a0 },
      ),
    ),
    t.tassel &&
      u.add(
        w(
          T('wB|tassel|' + t.key, () =>
            J(
              [0, 1, 2, 3, 4].slice(0, h ? 5 : 3).map((o) => {
                const i = o * 1.26;
                return Z0(
                  [Math.sin(i) * 0.02, t.pole - 0.02, Math.cos(i) * 0.02],
                  [Math.sin(i) * 0.35, -1, Math.cos(i) * 0.35],
                  0.2 + (o % 2) * 0.05,
                  0.035,
                  5,
                );
              }),
            ),
          ),
          n.t(t.tassel),
          { outline: !1 },
        ),
      ));
  const d = t.W * 0.5,
    l = gt(new D());
  (l.position.set(0, t.pole - 0.06, 0), u.add(l));
  const a = gt(new D());
  (a.position.set(d, 0, 0), l.add(a));
  const s = T('wB|bar|' + t.key, () =>
    x(new Q0(t.pr * 0.6, t.pr * 0.6, d + 0.02, J0(6, 4, 4)), [d / 2, 0.01, 0], [0, 0, X0 / 2]),
  );
  return (
    l.add(w(s, n.t(t.poleColor ?? F1), { outline: !1 })),
    a.add(w(s, n.t(t.poleColor ?? F1), { outline: !1 })),
    l.add(w(ne(t.key + 'a', d + 0.005, t.H, t.teeth, t.cut), n.t(t.color), { outline: a0 })),
    a.add(w(ne(t.key + 'b', d, t.H * 0.96, t.teeth, t.cut, !0), n.t(t.color), { outline: a0 })),
    t.trim !== void 0 &&
      h &&
      (l.add(w(et(d, 0.035, 0.026), n.t(t.trim), { outline: !1, pos: [d / 2, -0.03, 0] })),
      a.add(w(et(d * 0.95, 0.035, 0.026), n.t(t.trim), { outline: !1, pos: [d * 0.47, -0.03, 0] }))),
    t.emblem && t.emblem(l, a, n),
    e.sec.push((o) => {
      const i = o.time + o.seed,
        c = o.run,
        R = o.act === 'spin' ? 1 : 0;
      ((l.rotation.y =
        (t.rest ?? 0.15) + Math.sin(i * 1.7) * 0.12 + c * 0.75 + Math.sin(i * 8.5) * 0.1 * c + R * 0.9),
        (a.rotation.y =
          0.1 + Math.sin(i * 1.7 - 0.9) * 0.2 + c * 0.35 + Math.sin(i * 10 - 1.2) * 0.22 * c + R * 0.5),
        (l.rotation.x = Math.sin(i * 1.3) * 0.03),
        (u.rotation.x = (t.tilt ?? -0.1) + o.deadAmt * (t.deadTilt ?? 0)));
    }),
    { b: u, f1: l, f2: a }
  );
}
function za(e, t, n, r, h, u) {
  return T('wB|fangs|' + e, () => {
    const d = Y0.LV,
      l = [x(C0(t, 0.013, 4, 18, 8), [0, 0, 0], [X0 / 2 + n, 0, 0])];
    for (let a = -r; a <= r; a++) {
      if (d < 2 && a % 2) continue;
      const s = a * u,
        o = Math.sin(s) * t,
        i = Math.cos(s) * t * Math.cos(n),
        c = -Math.cos(s) * t * Math.sin(n);
      l.push(Z0([o, c, i], [o * 0.3, -1, i * 0.4], h * (a % 2 ? 0.75 : 1), 0.026, 5));
    }
    return J(l);
  });
}
function Ve(e, t, n, r = 0.016) {
  return T('wB|rope|' + e, () =>
    J(n.map((h, u) => x(C0(t, r, 3, 10, 7), [0, h, 0], [X0 / 2 + (u % 2 ? 0.12 : -0.12), 0, 0]))),
  );
}
function Sa(e, t, n, r, h) {
  const u = new oo(e, t, n, r, !1),
    d = u.attributes.position,
    l = new w0(),
    a = new w0();
  for (let s = 0; s <= t; s++) {
    const o = h(s / t);
    e.getPointAt(s / t, l);
    for (let i = 0; i <= r; i++) {
      const c = s * (r + 1) + i;
      (a.fromBufferAttribute(d, c).sub(l).multiplyScalar(o).add(l), d.setXYZ(c, a.x, a.y, a.z));
    }
  }
  return (u.deleteAttribute('uv'), u.computeVertexNormals(), u);
}
const Xa = new w0(),
  a1 = new w0(),
  o1 = new w0(),
  n2 = new u1();
function wa(e, t, n = new Ze()) {
  return (
    a1.set(e[0], e[1], e[2]).normalize(),
    o1.set(t[0], t[1], t[2]),
    o1.addScaledVector(a1, -o1.dot(a1)).normalize(),
    Xa.crossVectors(a1, o1),
    n.setFromRotationMatrix(n2.makeBasis(Xa, a1, o1))
  );
}
const vt = (e, t, n) => e + (t - e) * n,
  De = (e, t, n = 0.12, r = 0.85) =>
    e.act === t ? j1(0, n, e.actT / e.actDur) * (1 - j1(r, 1, e.actT / e.actDur)) : 0,
  j1 = (e, t, n) => {
    const r = n <= e ? 0 : n >= t ? 1 : (n - e) / (t - e);
    return r * r * (3 - 2 * r);
  },
  ma = E0({
    SRX: -2.6,
    SRZ: 0.95,
    ERX: -0.85,
    TY: -0.55,
    HY: 0.3,
    BX: 0.08,
    BY: -0.07,
    SLX: -0.6,
    SLZ: 0.45,
    ELX: -1.3,
    LRX: -0.35,
    LLX: 0.1,
    KR: 0.7,
    KL: 0.55,
  }),
  ba = E0({
    SRX: -0.75,
    SRZ: -0.55,
    ERX: -0.1,
    TY: 0.75,
    HY: -0.45,
    BX: 0.42,
    BF: 0.24,
    BY: -0.13,
    SLX: -0.2,
    SLZ: 0.65,
    ELX: -1.2,
    LRX: -0.75,
    LLX: 0.4,
    KR: 0.95,
    KL: 0.35,
  }),
  a2 = {
    atk: [ma, ba],
    atk2: [La(ma), La(ba)],
    cast: E0({
      BX: 0.42,
      BY: -0.15,
      HX: -0.5,
      TX: 0.05,
      SRX: -0.35,
      SLX: -0.35,
      SRZ: 1.05,
      SLZ: 1.05,
      ERX: -0.55,
      ELX: -0.55,
      LRX: -0.6,
      LLX: -0.45,
      KR: 1.05,
      KL: 0.95,
      LRZ: 0.25,
      LLZ: 0.25,
    }),
    castUp: [
      E0({
        SRX: -2.85,
        SLX: -2.85,
        SRZ: 0.35,
        SLZ: 0.35,
        ERX: -0.55,
        ELX: -0.55,
        HX: -0.5,
        TX: -0.12,
        BX: -0.12,
        BY: 0.12,
        LRX: -0.9,
        LLX: -0.3,
        KR: 1.5,
        KL: 1.1,
      }),
      E0({
        SRX: -0.9,
        SLX: -0.9,
        SRZ: 0.1,
        SLZ: 0.1,
        ERX: -0.05,
        ELX: -0.05,
        HX: -0.25,
        TX: 0.1,
        BX: 0.6,
        BY: -0.17,
        BF: 0.18,
        LRX: -0.75,
        LLX: 0.1,
        KR: 1.2,
        KL: 0.75,
        LRZ: 0.25,
        LLZ: 0.25,
      }),
    ],
    spin: E0({
      SRZ: 1.55,
      SLZ: 1.15,
      SRX: -0.35,
      SLX: 0.35,
      ERX: -0.15,
      ELX: -0.35,
      BX: 0.3,
      BY: -0.12,
      BZ: 0.18,
      HX: -0.25,
      TX: 0.05,
      KR: 0.7,
      KL: 0.7,
      LRX: -0.45,
      LLX: -0.3,
      LRZ: 0.2,
      LLZ: 0.2,
    }),
    dash3: [
      E0({
        BY: -0.17,
        BX: 0.5,
        LRX: -0.85,
        LLX: -0.7,
        KR: 1.3,
        KL: 1.25,
        SRX: 0.75,
        SLX: 0.75,
        SRZ: 0.35,
        SLZ: 0.35,
        ERX: -0.4,
        ELX: -0.4,
        HX: -0.45,
      }),
      E0({
        BY: 0.2,
        BX: 0.95,
        BF: 0.5,
        LRX: 0.85,
        LLX: 0.55,
        KR: 0.25,
        KL: 0.55,
        SRX: -2.25,
        SLX: -2.05,
        SRZ: 0.25,
        SLZ: 0.3,
        ERX: -0.1,
        ELX: -0.15,
        HX: -0.8,
        TX: 0.05,
      }),
      E0({
        BY: -0.15,
        BX: 0.55,
        BF: 0.55,
        LRX: -0.8,
        LLX: 0.4,
        KR: 1.1,
        KL: 0.45,
        SRX: -0.7,
        SLX: -1.3,
        SRZ: -0.3,
        SLZ: 0.2,
        ERX: -0.1,
        ELX: -0.3,
        HX: -0.35,
        TY: 0.4,
      }),
    ],
    hit: E0({
      BX: -0.15,
      BY: -0.08,
      HX: -0.3,
      TX: -0.14,
      SRZ: 0.75,
      SLZ: 0.75,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -1.1,
      ELX: -1.1,
      LRX: -0.2,
      LLX: 0.3,
      KR: 0.6,
      KL: 0.5,
    }),
  },
  o2 = E0({
    BX: 0.2,
    BY: -0.045,
    HX: -0.16,
    TX: 0.04,
    SRX: -0.85,
    SRZ: 0.4,
    ERX: -0.95,
    SLX: -0.5,
    SLZ: 0.42,
    ELX: -1.5,
    LRX: -0.5,
    LLX: 0.02,
    KR: 0.75,
    KL: 0.55,
    LRZ: 0.1,
    LLZ: 0.12,
  });
function s2(e) {
  const t = Y0.LV,
    n = t === 2,
    r = 14917431,
    h = 16247241,
    u = 2233870,
    d = 9061942,
    l = 4854292,
    a = 3812131,
    s = 1.86,
    o = 1.12,
    i = on({
      scale: s,
      tw: o,
      top: r,
      skirt: { color: Ia, bot: 0.36, len: 0.21, jag: 0.09 },
      legs: { thigh: a, shin: r, foot: r, thick: 1.15 },
      arms: { upper: r, shoulder: r, forearm: Zt, hand: l1, thick: 1.3, wide: !0 },
      face: {
        skin: r,
        eyeColor: 1182212,
        iris: 14279514,
        eyeW: 0.064,
        eyeH: 0.054,
        eyeX: 0.155,
        eyeY: 0.035,
        brow: { color: u, angle: 0.62, r: 0.026, len: 0.1, dy: 0.016 },
        mouth: 'none',
      },
      headGeo: $a,
    }),
    { M: c, torso: R, head: B, rig: Z } = i;
  B.scale.setScalar(1.05);
  const K = c.t(u);
  (B.add(
    w(
      T('wB|lpMuzzle', () =>
        J([
          x(G0(0.115, 12, 8), [-0.078, -0.15, 0.345], null, [1, 0.78, 0.85]),
          x(G0(0.115, 12, 8), [0.078, -0.15, 0.345], null, [1, 0.78, 0.85]),
          x(G0(0.09, 10, 6), [0, -0.265, 0.3], null, [1.1, 0.62, 0.9]),
        ]),
      ),
      c.t(h),
      { outline: a0 },
    ),
  ),
    B.add(
      w(
        T('wB|lpNose', () => x(G0(0.048, 10, 8), [0, -0.07, 0.448], null, [1.3, 0.72, 0.75])),
        c.t(d),
      ),
    ),
    B.add(
      w(
        T('wB|lpMouth', () => x(G0(0.085, 12, 8), [0, -0.215, 0.375], null, [1.05, 0.45, 0.6])),
        c.t(l),
        { outline: !1 },
      ),
    ),
    B.add(
      w(
        T('wB|lpFangs', () =>
          J([
            Z0([-0.055, -0.175, 0.425], [0, -1, 0.15], 0.1, 0.022, 5),
            Z0([0.055, -0.175, 0.425], [0, -1, 0.15], 0.1, 0.022, 5),
            Z0([-0.04, -0.265, 0.4], [0, 1, 0.2], 0.055, 0.015, 4),
            Z0([0.04, -0.265, 0.4], [0, 1, 0.2], 0.055, 0.015, 4),
          ]),
        ),
        c.t(q1),
        { outline: !1 },
      ),
    ),
    B.add(
      w(
        T('wB|lpEarBack', () =>
          J(
            [-1, 1].map((m) =>
              x(G0(0.112, 10, 7), [m * 0.315, 0.265, -0.085], [0, 0, -m * 0.25], [1, 0.95, 0.42]),
            ),
          ),
        ),
        K,
        { outline: a0 },
      ),
    ),
    B.add(
      w(
        T('wB|lpEar', () =>
          J(
            [-1, 1].map((m) =>
              x(G0(0.095, 10, 7), [m * 0.31, 0.26, -0.055], [0, 0, -m * 0.25], [1, 0.95, 0.5]),
            ),
          ),
        ),
        c.t(r),
        { outline: !1 },
      ),
    ),
    n &&
      B.add(
        w(
          T('wB|lpEarIn', () =>
            J(
              [-1, 1].map((m) =>
                x(G0(0.058, 10, 6), [m * 0.305, 0.25, -0.02], [0, 0, -m * 0.25], [1, 1, 0.4]),
              ),
            ),
          ),
          c.t(h),
          { outline: !1 },
        ),
      ),
    B.add(
      w(
        T('wB|lpRuff', () =>
          J([
            Z0([-0.32, -0.12, 0.12], [-1, -0.35, 0.1], 0.16, 0.09, 6),
            Z0([0.32, -0.12, 0.12], [1, -0.35, 0.1], 0.16, 0.09, 6),
            Z0([-0.28, -0.24, 0.1], [-0.7, -0.8, 0.15], 0.14, 0.08, 6),
            Z0([0.28, -0.24, 0.1], [0.7, -0.8, 0.15], 0.14, 0.08, 6),
          ]),
        ),
        c.t(h),
        { outline: a0 },
      ),
    ),
    B.add(
      w(
        t2('lpHead', [
          [0, 0.21, 0.032],
          [-0.085, 0.27, 0.028],
          [0.09, 0.255, 0.03],
          [-0.16, 0.18, 0.026],
          [0.165, 0.185, 0.026],
          [0.035, 0.335, 0.026],
          [-0.27, 0.06, 0.026],
          [0.28, 0.07, 0.026],
          [-0.3, -0.04, 0.022],
          ...(t
            ? [
                [-0.21, 0.29, 0.024],
                [0.22, 0.3, 0.024],
                [-0.05, 0.13, 0.02],
                [0.055, 0.135, 0.02],
              ]
            : []),
          ...(n
            ? [
                [-0.24, -0.1, 0.02],
                [0.12, 0.36, 0.02],
                [-0.12, 0.36, 0.02],
              ]
            : []),
        ]),
        K,
        { outline: !1 },
      ),
    ),
    B.add(
      w(
        ie('lpTears', [
          [-0.125, -0.085, 0.13, 0.024, 1.15],
          [0.125, -0.085, 0.13, 0.024, -1.15],
        ]),
        K,
        { outline: !1 },
      ),
    ),
    B.add(
      w(
        ie('lpPaint', [
          [0.235, -0.13, 0.12, 0.03, -1],
          [0.28, -0.1, 0.12, 0.03, -1],
          [0.325, -0.07, 0.11, 0.028, -1],
        ]),
        c.t(xe),
        { outline: !1 },
      ),
    ),
    B.add(
      w(
        ie(
          'lpScar',
          [
            [-0.172, 0.145, 0.022, 0.085, 0.22],
            [-0.142, -0.085, 0.022, 0.08, 0.22],
          ],
          null,
          0.012,
        ),
        c.t(Wn),
        { outline: !1 },
      ),
    ));
  const y = yt(0.3, o) * F0;
  R.add(w(G0(1, 12, 9), c.t(h), { outline: !1, pos: [0, 0.27, y - 0.07], scale: [0.2, 0.22, 0.1] }));
  const S = (m) =>
    n
      ? C0(m, m * 0.3, 3, 7)
      : pa(m, m * 0.3, t ? 7 : 5)
          .clone()
          .rotateX(X0 / 2);
  if (
    (R.add(
      w(
        T('wB|lpRosettes', () =>
          J(
            [
              [1.35, 0.33],
              [-1.35, 0.33],
              [1.55, 0.14],
              [-1.55, 0.14],
              [2.2, 0.38],
              [-2.2, 0.38],
              [2.5, 0.18],
              [-2.5, 0.18],
              [X0, 0.3],
              [2.85, 0.06],
              [-2.85, 0.06],
              [0.95, 0.07],
              [-0.95, 0.07],
              [1, 0.4],
              [-1, 0.4],
            ]
              .slice(0, n ? 11 : t ? 9 : 6)
              .map(([m, P], v) => Js(S(0.042 + (v % 3) * 0.008), o, m, P, 0.004)),
          ),
        ),
        K,
        { outline: !1 },
      ),
    ),
    R.add(
      w(
        T('wB|lpHarness', () =>
          J([
            x(C0(0.28 * o, 0.028, 4, 20), [0, 0.25, 0], [X0 / 2, 0.66, 0], [1, F0, 1]),
            x(C0(0.28 * o, 0.028, 4, 20), [0, 0.25, 0], [X0 / 2, -0.66, 0], [1, F0, 1]),
            x(C0(0.3 * o, 0.05, 5, n ? 22 : 18), [0, 0.02, 0], [X0 / 2, 0, 0], [1, F0, 1]),
          ]),
        ),
        c.t(Bn),
      ),
    ),
    R.add(
      w(
        T('wB|lpIron', () =>
          J([
            x(C0(0.06, 0.02, 5, 14, 8), [0, 0.25, y + 0.03]),
            x(et(0.17, 0.1, 0.04), [0, 0.02, yt(0.02, o) * F0 + 0.05]),
          ]),
        ),
        c.t(Bt),
        { outline: a0 },
      ),
    ),
    R.add(
      w(
        T('wB|lpBuckle', () =>
          J([
            x(G0(0.05, 10, 8), [0, 0.03, yt(0.02, o) * F0 + 0.085], null, [1, 0.9, 0.6]),
            Z0([-0.03, -0, yt(0.02, o) * F0 + 0.09], [0, -1, 0.2], 0.05, 0.012, 4),
            Z0([0.03, -0, yt(0.02, o) * F0 + 0.09], [0, -1, 0.2], 0.05, 0.012, 4),
          ]),
        ),
        c.t(Be),
        { outline: a0 },
      ),
    ),
    R.add(w(za('lp', 0.21, 0.28, 3, 0.1, 0.3), c.t(q1), { pos: [0, 0.43, 0.025] })),
    i.shL.add(w(z1(), c.t(Zt), { pos: [0.03, -0.02, 0], rot: [0, 0, -0.4], scale: 1.25, outline: a0 })),
    i.shL.add(
      w(
        T('wB|lpPelt', () =>
          J([
            x(G0(0.15, 12, 8), [0, 0.06, 0], [0, 0, -0.3], [1.2, 0.62, 1.15]),
            Z0([0.1, 0.05, 0.08], [0.9, -0.5, 0.4], 0.14, 0.06, 5),
            Z0([0.13, 0.03, -0.06], [0.9, -0.6, -0.4], 0.15, 0.06, 5),
            Z0([0.03, 0.08, 0.13], [0.2, -0.3, 1], 0.12, 0.055, 5),
            Z0([0, 0.07, -0.13], [0.1, -0.4, -1], 0.14, 0.06, 5),
            ...(n ? [Z0([0.12, -0.02, 0], [1, -1, 0], 0.13, 0.05, 5)] : []),
          ]),
        ),
        c.t(ce),
        { outline: a0 },
      ),
    ),
    n &&
      i.shL.add(
        w(
          T('wB|lpPeltTips', () => J([x(G0(0.07, 10, 6), [0.03, 0.12, 0], null, [1.3, 0.5, 1.2])])),
          c.t(Yn),
          { outline: !1 },
        ),
      ),
    t)
  )
    for (const [m, P] of [
      [i.shR, -1],
      [i.shL, 1],
    ])
      m.add(
        w(
          T('wB|lpArmRos' + P, () =>
            J(
              [
                [P * 1.4, -0.05],
                [P * 0.4, -0.11],
                [X0, -0.08],
                [P * 2.3, -0.13],
              ]
                .slice(0, n ? 4 : 2)
                .map(([v, U]) => {
                  const M = 0.08360000000000001;
                  return x(S(0.03), [Math.sin(v) * M, U, Math.cos(v) * M], [0, v, 0]);
                }),
            ),
          ),
          K,
          { outline: !1 },
        ),
      );
  for (const m of [i.elR, i.elL])
    m.add(
      w(Ve('lpBracer', 0.085, n ? [-0.02, -0.065, -0.11] : [-0.03, -0.1], 0.014), c.t(Le), { outline: !1 }),
    );
  for (const m of [i.kneeR, i.kneeL])
    (t &&
      m.add(
        w(
          T('wB|lpShinSpots', () =>
            J(
              [
                [0.5, -0.02],
                [-1.2, -0.05],
                [2.4, -0.01],
                [-2.6, -0.07],
              ].map(([P, v]) =>
                x(
                  It(1, 5, 1),
                  [Math.sin(P) * 0.08625, v, Math.cos(P) * 0.08625],
                  [0, P, 0],
                  [0.024, 0.02, 0.008],
                ),
              ),
            ),
          ),
          K,
          { outline: !1 },
        ),
      ),
      n && m.add(w(Ve('lpShin', 0.083, [-0.075, -0.1], 0.013), c.t(Le), { outline: !1 })));
  const f = gt(new D());
  (f.position.set(0, 0.02, yt(0.02, o) * F0 + 0.03),
    Z.add(f),
    f.add(
      w(
        T('wB|lpFlap', () => x(ne('lpFlapCloth', 0.2, 0.3, 2, 0.06), [-0.1, 0, 0])),
        c.t(xe),
        { outline: a0 },
      ),
    ));
  const X = T('wB|lpClaws', () =>
    J(
      [-1, 0, 1].map((m) =>
        x(e2(0.4 - Math.abs(m) * 0.04, 0.034, 0.018), [m * 0.045, -0.04, 0.02], [0, 0, m * 0.1]),
      ),
    ),
  );
  for (const m of [i.handR, i.handL])
    (m.add(w(X, c.t(Dn), { outline: a0 })),
      m.add(
        w(
          T('wB|lpKnuckle', () =>
            J([
              x(et(0.16, 0.06, 0.1), [0, -0.06, 0.025]),
              ...(n ? [-1, 0, 1].map((P) => x(G0(0.022, 6, 5), [P * 0.045, -0.06, 0.08])) : []),
            ]),
          ),
          c.t(Bt),
          { outline: a0 },
        ),
      ));
  const L = new R0();
  (L.position.set(0, -0.4, 0.08),
    i.handR.add(L),
    (i.anchors.weaponTip = L),
    Ua(i, {
      key: 'lp',
      x: -0.1,
      y: 0.22,
      z: -yt(0.22, o) * F0 - 0.03,
      tilt: -0.14,
      roll: 0.06,
      pole: 1.45,
      pr: 0.022,
      W: 0.26,
      H: 0.5,
      teeth: 1,
      cut: 0.2,
      color: xe,
      trim: ke,
      deadTilt: 0.5,
      emblem: (m, P, v) =>
        m.add(
          w(
            T('wB|lpEmblem', () =>
              J(
                [0, 1, 2].map((U) =>
                  x(et(0.02, 0.17, 0.024), [0.07 + U * 0.035, -0.22 - U * 0.01, 0], [0, 0, -0.35]),
                ),
              ),
            ),
            v.t(ke),
            { outline: !1 },
          ),
        ),
    }));
  const p = n ? 5 : 4,
    E = 0.2,
    k = [];
  let A = Z;
  for (let m = 0; m < p; m++) {
    const P = gt(new D());
    (P.position.set(0, m ? 0 : -0.07, m ? -E : -0.29), A.add(P), k.push(P), (A = P));
    const v = 0.07 - m * 0.007,
      U = m === p - 1;
    (P.add(w(Ca(v, E * 0.85, 7), c.t(U ? u : r), { pos: [0, 0, -E / 2], rot: [X0 / 2, 0, 0] })),
      !U && m >= p - 3
        ? P.add(
            w(
              T('wB|lpTailRing' + m, () => x(pa(v, 0.022, 7), [0, 0, -E * 0.6], [X0 / 2, 0, 0])),
              K,
              { outline: !1 },
            ),
          )
        : !U &&
          n &&
          P.add(
            w(
              T('wB|lpTailSpot' + m, () =>
                J(
                  [
                    [0.4, 0.6],
                    [-0.9, 0.4],
                    [2.2, 0.5],
                  ].map(([M, H]) =>
                    x(
                      It(1, 5, 1),
                      [Math.sin(M) * v, Math.cos(M) * v, -E * H],
                      [0, 0, 0],
                      [0.026, 0.026, 0.022],
                    ),
                  ),
                ),
              ),
              K,
              { outline: !1 },
            ),
          ));
  }
  const $ = [-0.45, 0.05, 0.25, 0.38, 0.5],
    i0 = [-0.25, 0.06, 0.08, 0.1, 0.16],
    W = [-1.35, 0.1, 0.15, 0.2, 0.25];
  return (
    i.sec.push((m) => {
      const P = m.time + m.seed,
        v = m.run,
        U = De(m, 'dash', 0.08, 0.8),
        M = De(m, 'spin', 0.08, 0.9),
        H = De(m, 'attack', 0.1, 0.7) - De(m, 'attack2', 0.1, 0.7),
        e0 = De(m, 'cast') + De(m, 'castUp', 0.1, 0.95),
        D0 = m.deadAmt;
      for (let L0 = 0; L0 < p; L0++) {
        let x0 = $[L0] + Math.sin(P * 1.4 - L0 * 0.5) * 0.07,
          k0 = Math.sin(P * 1.15 - L0 * 0.7) * 0.2 * (0.5 + L0 * 0.25);
        ((x0 = vt(x0, i0[L0] + Math.sin(P * 9 - L0 * 0.9) * 0.09, v)),
          (k0 = vt(k0, Math.sin(P * 5.5 - L0 * 0.8) * 0.22, v)),
          (x0 = vt(x0, (L0 ? 0.04 : 0.1) + Math.sin(P * 16 - L0) * 0.05, U)),
          (k0 = vt(k0, Math.sin(P * 13 - L0 * 1.1) * 0.12, U)),
          (x0 = vt(x0, L0 ? 0.02 : 0.15, M)),
          (k0 = vt(k0, 0.32, M)),
          (x0 = vt(x0, $[L0] * 0.6 + 0.15 + Math.sin(P * 7 - L0) * 0.12, e0)),
          (k0 += H * (0.5 - L0 * 0.05) + Math.sin(P * 6 - L0) * 0.1 * Math.abs(H)),
          (x0 = vt(x0, W[L0], D0)),
          (k0 = vt(k0, 0.35, D0)),
          k[L0].rotation.set(x0, k0, 0));
      }
      f.rotation.x = -0.1 - v * 0.6 + Math.sin(P * 2.2) * 0.06 + Math.sin(P * 9) * 0.1 * v - U * 0.5;
    }),
    sn(i, {
      styleObj: a2,
      radius: 0.85,
      runHz: 1.75,
      stride: 0.95,
      lean: 1.4,
      bob: 1.2,
      deadLift: 0.3,
      kMul: 1.35,
      rest: o2,
      opts: e,
      key: 'warbandB_leopard',
    })
  );
}
const pn = 0.27,
  Ln = 0.265,
  Rn = 0.31,
  i2 = {
    atk: [
      E0({
        SRX: 0.3,
        SRZ: 0.3,
        ERX: -1.75,
        WR: 1.57,
        TY: -0.5,
        HY: 0.4,
        SLX: 0.35,
        SLZ: 0.95,
        ELX: -0.25,
        LRX: 0.3,
        LLX: -0.3,
        BY: -0.04,
      }),
      E0({
        SRX: -1.55,
        SRZ: 0,
        ERX: -0.04,
        WR: 1.57,
        TY: 0.5,
        HY: -0.4,
        HX: -0.1,
        SLX: 0.6,
        SLZ: 1.15,
        ELX: -0.1,
        BX: 0.25,
        BF: 0.22,
        BY: -0.1,
        LRX: -0.65,
        LLX: 0.5,
        KR: 0.65,
        KL: 0.1,
      }),
    ],
    atk2: [E0({ SLX: 0.25, SLZ: 1, ELX: -0.2 }, Vs), E0({ SLX: 0.45, SLZ: 1.2, ELX: -0.1 }, qs)],
    cast: E0({
      SRX: -0.3,
      SRZ: 1.4,
      ERX: -0.1,
      WR: 0.35,
      SLX: -0.3,
      SLZ: 1.4,
      ELX: -0.1,
      HX: -0.25,
      BX: -0.06,
      BY: -0.04,
      KR: 0.25,
      KL: 0.25,
      LRZ: 0.12,
      LLZ: 0.12,
    }),
    castUp: [
      E0({
        SRX: -0.15,
        SRZ: 2.45,
        ERX: -0.1,
        WR: -0.2,
        SLX: -0.15,
        SLZ: 2.45,
        ELX: -0.1,
        HX: -0.45,
        BX: -0.1,
        TX: -0.06,
        BY: 0.12,
        LRX: -0.5,
        KR: 1,
        LLX: 0.2,
        KL: 0.9,
      }),
      E0({
        SRX: -1.35,
        SRZ: 0.2,
        ERX: -0.05,
        WR: 2.05,
        SLX: 0.4,
        SLZ: 1.7,
        ELX: -0.1,
        BX: 0.45,
        TX: 0.1,
        BY: -0.14,
        HX: -0.1,
        LRX: -0.5,
        LLX: -0.45,
        KR: 0.75,
        KL: 0.7,
        LRZ: 0.22,
        LLZ: 0.22,
      }),
    ],
    spin: E0({
      SRZ: 1.5,
      SLZ: 1.5,
      SRX: -0.1,
      SLX: 0.1,
      ERX: -0.05,
      ELX: -0.05,
      WR: 1.57,
      BX: 0.06,
      LRZ: 0.14,
      LLZ: 0.14,
      KR: 0.15,
      KL: 0.15,
      HX: 0,
    }),
    dash: E0({
      BX: 0.5,
      BY: -0.08,
      BF: 0.15,
      HX: -0.4,
      TX: 0.05,
      SRX: -1.5,
      SRZ: 0.35,
      ERX: -0.05,
      WR: 1.57,
      SLX: 0.55,
      SLZ: 1.3,
      ELX: -0.1,
      LRX: -0.85,
      KR: 0.6,
      LLX: 0.9,
      KL: 0.35,
    }),
  },
  l2 = E0({
    SRX: 0.08,
    SRZ: 0.2,
    ERX: -0.35,
    WR: 2.3,
    SLX: 0.1,
    SLZ: 0.2,
    ELX: -0.2,
    HX: -0.04,
    BX: 0.02,
    KR: 0.12,
    KL: 0.12,
    LRX: -0.06,
    LLX: -0.04,
  }),
  Ea = [
    ['sh', -0.02, 1.6, 1.3, 0.38, 0.17, 0.9],
    ['sh', -0.09, 1.4, 1.18, 0.44, 0.17, 0.75],
    ['el', 0, 1.18, 1.06, 0.48, 0.17, 0.55],
    ['el', -0.06, 0.98, 0.95, 0.51, 0.17, 0.5],
    ['el', -0.12, 0.8, 0.85, 0.54, 0.17, 0.46],
    ['hand', 0, 0.6, 0.78, 0.6, 0.16, 0.44],
    ['hand', -0.01, 0.42, 0.7, 0.65, 0.15, 0.42],
    ['hand', -0.02, 0.24, 0.62, 0.7, 0.14, 0.42],
    ['hand', -0.03, 0.06, 0.55, 0.74, 0.13, 0.42],
  ];
function r2(e) {
  const t = Y0.LV,
    n = 15921642,
    r = 1579037,
    h = 14098474,
    u = 12892810,
    d = 7236174,
    l = 2829105,
    a = 16757276,
    s = 2,
    o = 1.05,
    i = [pn, Ln, Rn],
    c = on({
      scale: s,
      tw: o,
      top: n,
      skirt: { color: n, bot: 0.34, len: 0.17, jag: 0.06 },
      arms: { upper: n, shoulder: n, forearm: n, hand: n, thick: 1.1 },
      face: { none: !0, skin: r },
      headGeo: () => T('wB|crHead', () => x(t === 0 ? new x1(1, 10, 7) : G0(1, 26, 18), null, null, i)),
    }),
    { M: R, torso: B, head: Z, rig: K, neck: y } = c;
  for (const [M, H] of [
    [c.hipR, c.kneeR],
    [c.hipL, c.kneeL],
  ])
    (M.add(w(Ca(0.07, 0.08), R.t(n), { pos: [0, -0.07, 0] })),
      (H.position.y = -0.19),
      H.add(
        w(
          T('wB|crShin', () =>
            J([x(new Q0(0.034, 0.027, 0.35, J0(8, 5, 6)), [0, -0.165, 0]), x(G0(0.044, 8, 6), [0, 0, 0])]),
          ),
          R.t(l),
          { outline: a0 },
        ),
      ),
      H.add(
        w(
          T('wB|crFoot', () =>
            J([
              Z0([0, -0.34, 0], [0, -0.12, 1], 0.17, 0.032, 5),
              Z0([0, -0.34, 0], [-0.55, -0.12, 1], 0.14, 0.027, 5),
              Z0([0, -0.34, 0], [0.55, -0.12, 1], 0.14, 0.027, 5),
              Z0([0, -0.34, 0], [0, -0.1, -1], 0.08, 0.022, 4),
              x(G0(0.037, 8, 6), [0, -0.34, 0]),
            ]),
          ),
          R.t(l),
          { outline: a0 },
        ),
      ),
      H.add(w(Ve('crShin', 0.035, t ? [-0.06, -0.09, -0.12] : [-0.075], 0.012), R.t(Le), { outline: !1 })));
  (Z.position.set(0, 0.5, 0.1), Z.scale.setScalar(0.93));
  const S = new Qn(
    [
      [0, -0.08, -0.02],
      [0, 0.13, 0.05],
      [0, 0.31, 0.02],
      [0, 0.46, 0.08],
    ].map((M) => new w0(...M)),
  );
  y.add(
    w(
      T('wB|crNeck', () => Sa(S, J0(12, 5, 7), 0.14, J0(12, 6, 8), (M) => 1 - M * 0.45)),
      R.t(r),
      { outline: p1 },
    ),
  );
  const f = new Qn(
    [
      [0, 0, -0.085],
      [0, 0.17, -0.025],
      [0, 0.33, -0.045],
      [0, 0.44, 0.01],
    ].map((M) => new w0(...M)),
  );
  (y.add(
    w(
      T('wB|crNape', () => Sa(f, J0(10, 4, 6), 0.065, J0(8, 5, 6), (M) => 1 - M * 0.3)),
      R.t(n),
      { outline: !1 },
    ),
  ),
    Z.add(
      w(
        T('wB|crCheek', () =>
          x(G0(1, 20, 14), [0, -0.025, -0.075], [0.15, 0, 0], [pn * 0.98, Ln * 0.9, Rn * 0.86]),
        ),
        R.t(n),
        { outline: !1 },
      ),
    ),
    Z.add(
      w(
        T('wB|crCrown', () =>
          x(
            Fa(1, 16, 6, 0, Gn, 0, X0 * 0.2, 8, 2, 12, 3),
            [0, 0.006, -0.012],
            [-0.12, 0, 0],
            [pn * 1.04, Ln * 1.06, Rn * 1.03],
          ),
        ),
        R.t(h),
        { outline: !1 },
      ),
    ),
    Z.add(
      w(
        T('wB|crBeak', () =>
          J([
            Z0([0, -0.03, 0.22], [0, -0.14, 1], 0.62, 0.075, 8),
            x(G0(0.075, 10, 8), [0, -0.03, 0.22], null, [1, 0.9, 0.7]),
          ]),
        ),
        R.t(u),
        { outline: a0 },
      ),
    ),
    Z.add(
      w(
        T('wB|crBeakLow', () => Z0([0, -0.08, 0.22], [0, -0.3, 1], 0.46, 0.05, 6)),
        R.t(d),
        { outline: !1 },
      ),
    ),
    (c.eyes = Pa(Z, {
      abc: i,
      x: 0.14,
      y: 0.03,
      w: 0.05,
      h: 0.044,
      pupil: 1050632,
      iris: a,
      roll: 0.15,
      lift: -0.002,
      brow: { y: 0.095, x: 0.13, r: 0.02, len: 0.095, angle: 0.6, color: 15658730, lift: 0.01 },
    })),
    Z.add(
      w(
        ie(
          'crScar',
          [
            [-0.17, -0.07, 0.022, 0.1, -0.5],
            [-0.13, -0.09, 0.018, 0.06, 0.9],
          ],
          i,
          0.01,
        ),
        R.t(Wn),
        { outline: !1 },
      ),
    ),
    Z.add(
      w(
        ie(
          'crPaint',
          [
            [0.19, -0.05, 0.11, 0.024, -0.35],
            [-0.19, -0.05, 0.11, 0.024, 0.35],
          ],
          i,
          0.008,
        ),
        R.t(h),
        { outline: !1 },
      ),
    ),
    B.add(
      w(
        T('wB|crCuirass', () => {
          const M = new Aa(
            [
              [0.29, 0.02],
              [0.295, 0.12],
              [0.285, 0.24],
              [0.262, 0.33],
            ].map(([H, e0]) => new ya(H * o + 0.012, e0)),
            J0(20, 8, 12),
          );
          return (M.deleteAttribute('uv'), x(M, null, null, [1, 1, F0]));
        }),
        R.t(Zt),
        { outline: a0 },
      ),
    ),
    B.add(w(V1(o + 0.06, [0.06, 0.14, 0.22, 0.3]), R.t(Bt), { outline: !1 })),
    B.add(
      w(
        T('wB|crCollar', () =>
          x(C0(0.2, 0.065, 5, 20, 10), [0, 0.43, 0], [X0 / 2 + 0.1, 0, 0], [1, 0.95, 1]),
        ),
        R.t(ce),
      ),
    ),
    B.add(w(ze('crCollar', 0.22, 0.95, 0.42, t ? 14 : 9, 0.14, 0.065, 0.55, 0.2), R.t(ce), { outline: a0 })),
    t && B.add(w(ze('crCollarL', 0.2, 0.95, 0.46, 9, 0.09, 0.045, 0.3, 0.55), R.t(Yn), { outline: !1 })),
    B.add(
      w(
        T('wB|crBelt', () =>
          J([
            x(C0(0.3 * o + 0.02, 0.035, 4, 22, 10), [0, 0, 0], [X0 / 2, 0, 0], [1, F0, 1]),
            x(C0(0.3 * o + 0.025, 0.02, 4, 22, 10), [0, 0.045, 0], [X0 / 2 + 0.06, 0, 0], [1, F0, 1]),
          ]),
        ),
        R.t(Le),
      ),
    ),
    B.add(
      w(
        T('wB|crSash', () =>
          x(C0(0.3 * o + 0.03, 0.03, 4, 22, 10), [0, 0.03, 0], [X0 / 2 + 0.2, 0, 0.1], [1, F0, 1]),
        ),
        R.t(xe),
      ),
    ));
  const X = gt(new D());
  (X.position.set(0.18, 0, 0.2),
    (X.rotation.y = 0.6),
    K.add(X),
    X.add(
      w(
        T('wB|crSashTails', () =>
          J([
            x(ne('crSashA', 0.07, 0.3, 1, 0.05), [-0.04, 0, 0], [0, 0, 0.08]),
            x(ne('crSashB', 0.06, 0.24, 1, 0.04), [0.01, 0, 0.01], [0, 0, -0.1]),
            x(G0(0.04, 8, 6), [0, 0, 0], null, [1.2, 0.9, 0.8]),
          ]),
        ),
        R.t(xe),
        { outline: a0 },
      ),
    ),
    t &&
      B.add(
        w(
          T('wB|crTrophy', () =>
            J(
              [-0.55, -0.35, -0.15].map((M, H) =>
                Z0(
                  [Math.sin(M) * 0.33 * o, -0.01, Math.cos(M) * 0.33 * o * F0],
                  [0, -1, 0.15],
                  0.08 + (H % 2) * 0.02,
                  0.024,
                  5,
                ),
              ),
            ),
          ),
          R.t(q1),
          { outline: !1 },
        ),
      ));
  const L = T('wB|crPlume', () =>
      J(
        [
          [-0.75, 1, 0.4],
          [-0.38, 1.1, 0.46],
          [0, 1.15, 0.5],
          [0.38, 1.1, 0.46],
          [0.75, 1, 0.4],
        ]
          .slice(t ? 0 : 1, t ? 5 : 4)
          .map(([M, H, e0]) =>
            C1(e0, 0.15, 0.018)
              .clone()
              .applyQuaternion(
                new Ze().setFromUnitVectors(
                  new w0(1, 0, 0),
                  new w0(Math.sin(M) * 0.55, -H, -Math.cos(M)).normalize(),
                ),
              )
              .translate(Math.sin(M) * 0.1, 0, Math.cos(M) * 0.02),
          ),
      ),
    ),
    p = gt(new D());
  (p.position.set(0, 0.03, -0.27), K.add(p), p.add(w(L, R.t(r), { outline: a0 })));
  const E = T('wB|crCovUp', () => x(G0(1, 14, 10), [0, -0.09, -0.05], [0.25, 0, 0], [0.075, 0.18, 0.14])),
    k = T('wB|crCovLow', () => x(G0(1, 14, 10), [0, -0.09, -0.05], [0.2, 0, 0], [0.065, 0.16, 0.13])),
    A = t ? Ea : Ea.filter((M, H) => H % 2 === 0).map((M) => M.map((H, e0) => (e0 === 5 ? H * 1.8 : H))),
    $ = (M, H) => T(`wB|crFW|${M}|${H}`, () => x(C1(M, H, 0.014), null, [0, 0, -X0 / 2])),
    i0 = (M, H, e0) =>
      T(`wB|crFB|${M}|${H}|${e0}`, () =>
        x(C1(M * e0, H * 1.05, 0.022), [0, -M * (1 - e0), 0], [0, 0, -X0 / 2]),
      ),
    W = [],
    O = {};
  for (const [M, H] of [
    [-1, 'R'],
    [1, 'L'],
  ]) {
    (c['sh' + H].add(w(E, R.t(n), { outline: a0 })), c['el' + H].add(w(k, R.t(n), { outline: a0 })));
    const e0 = {};
    for (const [D0, L0, x0, k0, C, V, f0] of A) {
      let s0 = e0[D0];
      if (!s0) {
        const tt = D0 === 'sh' ? c['sh' + H] : D0 === 'el' ? c['el' + H] : c['hand' + H];
        ((s0 = new D()), s0.position.set(0, 0, -0.04), (s0.rotation.y = M * 0.62), tt.add(s0), (e0[D0] = s0));
      }
      const K0 = gt(new D());
      if (
        ((K0.position.y = L0),
        (K0.rotation.order = 'YXZ'),
        s0.add(K0),
        K0.add(w($(C, V), R.t(n), { outline: a0 })),
        K0.add(w(i0(C, V, f0), R.t(r), { outline: !1 })),
        W.push([K0, k0, x0, M]),
        (D0 === 'hand' && !O[H + 'len']) || (D0 === 'hand' && C > O[H + 'len']))
      ) {
        const tt = O[H] || new R0();
        (tt.position.set(0, -C, 0), K0.add(tt), (O[H] = tt), (O[H + 'len'] = C));
      }
    }
  }
  ((c.anchors.wingR = O.R), (c.anchors.wingL = O.L));
  const m = new D();
  (c.handR.add(m),
    (c.weaponR = m),
    m.add(
      w(
        T('wB|crBlade', () => {
          const M = new Qt();
          (M.moveTo(-0.044, 0.1),
            M.lineTo(-0.046, 0.52),
            M.lineTo(-0.03, 0.55),
            M.lineTo(-0.046, 0.58),
            M.lineTo(-0.044, 1),
            M.lineTo(0, 1.17),
            M.lineTo(0.044, 1),
            M.lineTo(0.045, 0.78),
            M.lineTo(0.03, 0.75),
            M.lineTo(0.032, 0.72),
            M.lineTo(0.046, 0.7),
            M.lineTo(0.044, 0.1));
          const H = new Jt(M, { depth: 0.022, bevelEnabled: !1, curveSegments: 1 });
          return (H.deleteAttribute('uv'), H.translate(0, 0, -0.011), H);
        }),
        R.t(Dn),
        { outline: a0 },
      ),
    ),
    t &&
      m.add(
        w(
          T('wB|crFuller', () => x(et(0.014, 0.75, 0.026), [0, 0.5, 0])),
          R.t(Bt),
          { outline: !1 },
        ),
      ),
    m.add(
      w(
        T('wB|crHilt', () =>
          J([
            x(et(0.22, 0.04, 0.07), [0, 0.085, 0]),
            Z0([0.1, 0.085, 0], [0.4, -1, 0], 0.07, 0.022, 4),
            Z0([-0.1, 0.085, 0], [-0.4, -1, 0], 0.07, 0.022, 4),
            x(new Q0(0.024, 0.028, 0.22, J0(7, 4, 5)), [0, -0.03, 0]),
          ]),
        ),
        R.t(Zt),
        { outline: a0 },
      ),
    ),
    m.add(
      w(Ve('crGrip', 0.028, t ? [0.03, -0.01, -0.05, -0.09] : [0, -0.07], 0.012), R.t(Le), { outline: !1 }),
    ),
    m.add(
      w(
        T('wB|crPommel', () => x(G0(0.042, 8, 6), [0, -0.16, 0], null, [1, 1.25, 1])),
        R.t(Be),
        { outline: a0 },
      ),
    ));
  const P = gt(new D());
  (P.position.set(0.04, 0.085, 0),
    m.add(P),
    P.add(
      w(
        T('wB|crRag', () =>
          J([
            x(ne('crRagA', 0.045, 0.2, 1, 0.05), [-0.02, 0, 0.01], [0, 0, 0.1]),
            x(ne('crRagB', 0.04, 0.15, 1, 0.04), [0, 0, -0.01], [0, 0, -0.2]),
          ]),
        ),
        R.t(xe),
        { outline: !1 },
      ),
    ));
  const v = new R0();
  (v.position.set(0, 1.17, 0), m.add(v), (c.anchors.weaponTip = v));
  let U = 0;
  return (
    c.sec.push((M, H) => {
      const e0 = M.time + M.seed,
        D0 = M.run;
      let L0 = D0 * 0.15;
      (M.act === 'cast' || M.act === 'castUp' || M.act === 'spin' || M.act === 'dash'
        ? (L0 = 1)
        : (M.act === 'attack' || M.act === 'attack2') && (L0 = 0.3),
        M.dead && (L0 = 0.8),
        (U = H === 0 ? L0 : U + (L0 - U) * (1 - Math.exp(-11 * H))));
      const x0 = Math.sin(e0 * 2.3) * 0.03 * (1 - U);
      for (const [k0, C, V, f0] of W)
        ((k0.rotation.x = C + (V - C) * U + x0), (k0.rotation.y = -f0 * 0.45 * U));
      (X.rotation.set(-0.35 - D0 * 0.5 + Math.sin(e0 * 1.9) * 0.08, 0.6, 0.05 + Math.sin(e0 * 1.4) * 0.08),
        (p.rotation.x = Math.sin(e0 * 1.6) * 0.05 + D0 * 0.3 + Math.sin(e0 * 9) * 0.05 * D0),
        P.rotation.set(Math.sin(e0 * 2.1) * 0.15, 0, Math.sin(e0 * 1.7) * 0.2));
    }),
    sn(c, {
      styleObj: i2,
      radius: 0.9,
      holdR: !0,
      runHz: 1.35,
      stride: 0.75,
      lean: 0.9,
      bob: 1.1,
      deadLift: 0.3,
      kMul: 1.1,
      pelvisY: 0.6,
      rest: l2,
      opts: e,
      key: 'warbandB_crane',
    })
  );
}
const d2 = {
    atk: [E0({ WR: -1 }, Us), E0({ WR: 1.9 }, zs)],
    atk2: [E0({ WR: 1.45 }, Na), E0({ WR: 1.5 }, va)],
    cast: E0({
      SRX: -0.45,
      SRZ: 0.95,
      SLX: -0.45,
      SLZ: 1.05,
      ERX: -0.6,
      ELX: -0.6,
      WR: 0.25,
      HX: -0.5,
      TX: -0.15,
      BX: -0.12,
      BY: -0.06,
      LRZ: 0.28,
      LLZ: 0.28,
      KR: 0.35,
      KL: 0.35,
    }),
    castUp: [
      E0({
        SRX: -2.95,
        SRZ: 0.12,
        ERX: -0.55,
        WR: -0.4,
        SLX: -2.85,
        SLZ: -0.08,
        ELX: -0.75,
        HX: -0.4,
        BX: -0.25,
        TX: -0.08,
        BY: 0.04,
        LRZ: 0.2,
        LLZ: 0.2,
      }),
      E0({ WR: 2 }, Is),
    ],
    spin: E0({
      WR: 1.57,
      SRZ: 1.45,
      SLZ: 1.25,
      SRX: 0,
      SLX: 0,
      ERX: -0.05,
      ELX: -0.4,
      BX: 0.06,
      LRZ: 0.18,
      LLZ: 0.18,
      HX: 0.1,
    }),
    dash: E0({
      BX: 0.5,
      BY: -0.12,
      BF: 0.2,
      HX: 0.55,
      TX: 0.12,
      SRX: 0.7,
      SRZ: 0.35,
      ERX: -0.5,
      WR: -1,
      SLX: -0.4,
      SLZ: 0.45,
      ELX: -1.2,
      LRX: -0.85,
      KR: 0.75,
      LLX: 0.85,
      KL: 0.35,
    }),
    hit: E0({
      BX: -0.2,
      HX: -0.25,
      TX: -0.1,
      SRZ: 0.5,
      SLZ: 0.6,
      SLX: -0.3,
      ELX: -0.8,
      LRX: -0.2,
      LLX: 0.2,
      KR: 0.25,
      KL: 0.25,
    }),
  },
  c2 = E0({
    SRX: -0.55,
    SRZ: 0.3,
    ERX: -1.55,
    WR: -0.72,
    SLX: -0.12,
    SLZ: 0.45,
    ELX: -0.55,
    LRZ: 0.12,
    LLZ: 0.12,
    BX: -0.02,
    HX: 0.12,
    TX: -0.04,
  });
function u2(e) {
  const t = Y0.LV,
    n = t === 2,
    r = 7106935,
    h = 4935509,
    u = 14339504,
    d = 13198877,
    l = 9323284,
    a = 9077885,
    s = 2.15,
    o = 1.62,
    i = on({
      scale: s,
      tw: o,
      top: Zt,
      skirt: { color: l1, bot: 0.43, len: 0.27, jag: 0 },
      legs: { thigh: Ia, shin: r, foot: h, sole: ke, thick: 1.65 },
      arms: { upper: r, shoulder: r, forearm: Zt, hand: r, thick: 1.8, wide: !0 },
      face: {
        skin: r,
        eyeColor: 918532,
        iris: 16734746,
        eyeW: 0.042,
        eyeH: 0.036,
        eyeX: 0.215,
        eyeY: 0.045,
        brow: { color: l1, angle: 0.55, r: 0.032, len: 0.12, dy: 0.016 },
        mouth: 'none',
      },
      headGeo: $a,
    }),
    { M: c, torso: R, head: B, rig: Z } = i;
  (B.scale.setScalar(1.06),
    B.add(
      w(
        T('wB|rhSnout', () =>
          J([
            x(G0(0.24, 14, 10), [0, -0.14, 0.27], null, [1, 0.82, 1.2]),
            x(G0(0.11, 10, 7), [0, -0.25, 0.47], null, [1.05, 0.7, 0.9]),
          ]),
        ),
        c.t(r),
        { outline: p1 },
      ),
    ),
    B.add(
      w(
        T('wB|rhNostrils', () =>
          J([-1, 1].map((W) => x(G0(0.03, 8, 6), [W * 0.085, -0.18, 0.54], [0, 0, W * 0.3], [1, 1.4, 0.6]))),
        ),
        fn(1445902),
        { outline: !1 },
      ),
    ),
    B.add(
      w(
        T('wB|rhMouth', () => x(et(0.22, 0.016, 0.03), [0, -0.3, 0.44], [0.3, 0, 0])),
        fn(1839632),
        { outline: !1 },
      ),
    ));
  const K = [
    [0, -0.02, 0.44],
    [0, 0.13, 0.53],
    [0, 0.31, 0.56],
    [0, 0.47, 0.5],
    [0, 0.6, 0.41],
  ];
  B.add(
    w(
      T('wB|rhHorn', () =>
        J([
          ...Ee(K, 0.135, 0.03, n ? 8 : t ? 6 : 5),
          ...Ee(
            [
              [0, 0.14, 0.33],
              [0, 0.25, 0.36],
              [0, 0.34, 0.31],
            ],
            0.07,
            0.02,
            n ? 6 : 4,
          ),
        ]),
      ),
      c.t(u),
      { outline: a0 },
    ),
  );
  const y = (W, O, m) => {
    const P = K.length - 1,
      v = K[W],
      U = K[W + 1],
      M = 0.135 + (0.03 - 0.135) * ((W + O) / P),
      H = new w0(U[0] - v[0], U[1] - v[1], U[2] - v[2]).normalize(),
      e0 = C0(M + m * 0.4, m, 3, 14, 9).clone();
    return (
      e0.applyQuaternion(new Ze().setFromUnitVectors(new w0(0, 0, 1), H)),
      e0.translate(v[0] + (U[0] - v[0]) * O, v[1] + (U[1] - v[1]) * O, v[2] + (U[2] - v[2]) * O)
    );
  };
  (B.add(
    w(
      T('wB|rhHornIron', () => y(0, 0.35, 0.03)),
      c.t(Bt),
      { outline: a0 },
    ),
  ),
    B.add(
      w(
        T('wB|rhHornPaint', () => J([y(1, 0.35, 0.02), ...(n ? [y(2, 0.1, 0.018)] : [])])),
        c.t(d),
        { outline: !1 },
      ),
    ),
    B.add(
      w(
        T('wB|rhEars', () =>
          J(
            [-1, 1].map((W) =>
              x(G0(0.08, 10, 8), [W * 0.27, 0.33, -0.08], [0.2, 0, -W * 0.4], [0.62, 1.6, 0.55]),
            ),
          ),
        ),
        c.t(r),
        { outline: a0 },
      ),
    ),
    n &&
      B.add(
        w(
          T('wB|rhEarRings', () =>
            J([-1, 1].map((W) => x(C0(0.04, 0.012, 4, 10, 6), [W * 0.37, 0.25, -0.05], [0, X0 / 2, 0]))),
          ),
          c.t(Bt),
          { outline: !1 },
        ),
      ),
    B.add(
      w(
        T('wB|rhCap', () =>
          x(
            Fa(0.43, 18, 8, 0, Gn, 0, X0 * 0.33, 9, 3, 12, 4),
            [0, 0.045, -0.06],
            [-0.35, 0, 0],
            [1, 0.94, 0.98],
          ),
        ),
        c.t(Zt),
        { outline: a0 },
      ),
    ),
    B.add(
      w(
        T('wB|rhCapRidge', () =>
          J([
            x(et(0.06, 0.07, 0.42), [0, 0.39, -0.1], [-0.2, 0, 0]),
            ...(n
              ? [-0.24, -0.12, 0.12, 0.24].map((W) => x(G0(0.022, 6, 5), [W, 0.27, 0.22 - Math.abs(W) * 0.4]))
              : []),
          ]),
        ),
        c.t(Bt),
        { outline: !1 },
      ),
    ),
    B.add(
      w(
        T('wB|rhBrow', () => J([-1, 1].map((W) => On(et(0.17, 0.05, 0.07), W * 0.2, 0.125, 0.02, W * 0.42)))),
        c.t(l1),
        { outline: a0 },
      ),
    ),
    B.add(
      w(
        ie('rhPaint', [
          [-0.075, 0.22, 0.04, 0.14, -0.25],
          [0.075, 0.22, 0.04, 0.14, 0.25],
          [-0.3, -0.02, 0.12, 0.035, 0.4],
          [-0.31, -0.08, 0.1, 0.03, 0.4],
        ]),
        c.t(d),
        { outline: !1 },
      ),
    ),
    B.add(
      w(
        ie(
          'rhScar',
          [
            [0.22, 0.09, 0.022, 0.12, 0.35],
            [0.24, -0.04, 0.02, 0.07, 0.35],
          ],
          null,
          0.012,
        ),
        c.t(Wn),
        { outline: !1 },
      ),
    ),
    t &&
      i.neck.add(
        w(
          T('wB|rhNeckFolds', () =>
            J([
              x(C0(0.2, 0.05, 4, 14, 9), [0, 0.05, 0.02], [X0 / 2 + 0.2, 0, 0]),
              ...(n ? [x(C0(0.22, 0.05, 4, 14, 9), [0, -0.03, 0], [X0 / 2 + 0.1, 0, 0])] : []),
            ]),
          ),
          c.t(h),
          { outline: !1 },
        ),
      ));
  const S = yt(0.26, o) * F0;
  (R.add(w(V1(o, n ? [0.08, 0.16, 0.24, 0.32] : [0.09, 0.2, 0.31]), c.t(Bt), { outline: !1 })),
    R.add(
      w(
        T('wB|rhMirror', () =>
          J([
            x(U1(0.15, 0.15, 0.04, 12), [0, 0.25, S + 0.035], [X0 / 2, 0, 0]),
            x(C0(0.15, 0.022, 3, 14, 10), [0, 0.25, S + 0.05]),
          ]),
        ),
        c.t(l1),
        { outline: a0 },
      ),
    ),
    R.add(
      w(
        T('wB|rhMirrorPaint', () => x(C0(0.105, 0.022, 3, 16, 9), [0, 0.25, S + 0.058])),
        c.t(d),
        { outline: !1 },
      ),
    ),
    t &&
      R.add(
        w(
          T('wB|rhMirrorHorn', () =>
            J(
              Ee(
                [
                  [-0.02, 0.18, S + 0.06],
                  [0, 0.25, S + 0.065],
                  [-0.02, 0.32, S + 0.06],
                ],
                0.032,
                0.012,
                5,
              ),
            ),
          ),
          c.t(Be),
          { outline: !1 },
        ),
      ),
    R.add(
      w(
        T('wB|rhBelt', () =>
          x(C0(0.3 * o + 0.01, 0.065, 5, 22, 12), [0, 0.02, 0], [X0 / 2, 0, 0], [1, F0, 1]),
        ),
        c.t(Bn),
      ),
    ));
  const f = yt(0.02, o) * F0 + 0.08;
  (R.add(
    w(
      T('wB|rhSkull', () =>
        J([
          x(G0(0.085, 8, 6), [0, 0.04, f], null, [1, 0.95, 0.7]),
          x(et(0.09, 0.05, 0.06), [0, -0.035, f - 0.01]),
          ...(t
            ? [
                ...Ee(
                  [
                    [-0.06, 0.08, f - 0.02],
                    [-0.13, 0.12, f - 0.02],
                    [-0.15, 0.2, f - 0.03],
                  ],
                  0.026,
                  0.01,
                  5,
                ),
                ...Ee(
                  [
                    [0.06, 0.08, f - 0.02],
                    [0.13, 0.12, f - 0.02],
                    [0.15, 0.2, f - 0.03],
                  ],
                  0.026,
                  0.01,
                  5,
                ),
              ]
            : []),
        ]),
      ),
      c.t(Be),
      { outline: a0 },
    ),
  ),
    n &&
      R.add(
        w(
          T('wB|rhSkullEyes', () => J([-1, 1].map((W) => x(G0(0.02, 6, 5), [W * 0.032, 0.05, f + 0.05])))),
          fn(1314316),
          { outline: !1 },
        ),
      ),
    n &&
      R.add(
        w(
          T('wB|rhRope', () =>
            x(C0(0.29 * o, 0.022, 3, 20, 10), [0, 0.27, 0], [X0 / 2, -0.55, 0], [1, F0, 1]),
          ),
          c.t(Le),
          { outline: !1 },
        ),
      ),
    R.add(
      w(
        T('wB|rhMantle', () =>
          x(C0(0.17 * o, 0.08, 5, 18, 11), [0, 0.45, -0.01], [X0 / 2 + 0.08, 0, 0], [1, 0.92, 1]),
        ),
        c.t(ce),
      ),
    ),
    R.add(
      w(ze('rhMantle', 0.18 * o, 0.92, 0.44, n ? 16 : 10, 0.17, 0.075, 0.55, 0.1), c.t(ce), { outline: a0 }),
    ),
    n && R.add(w(ze('rhMantleL', 0.16 * o, 0.92, 0.49, 10, 0.1, 0.05, 0.25, 0.4), c.t(Yn), { outline: !1 })));
  const X = T('wB|rhCape', () => {
      const W = new Q0(0.42, 0.5, 0.36, J0(10, 5, 7), 1, !0, X0 * 0.66, X0 * 0.68);
      return (W.deleteAttribute('uv'), W.translate(0, -0.18, 0), W);
    }),
    L = T('wB|rhCapeTufts', () =>
      J(
        Array.from({ length: n ? 7 : 4 }, (W, O) => {
          const m = X0 * 0.7 + (O / (n ? 6 : 3)) * X0 * 0.6;
          return Z0(
            [Math.sin(m) * 0.5, -0.34, Math.cos(m) * 0.5],
            [Math.sin(m) * 0.3, -1, Math.cos(m) * 0.3],
            0.12,
            0.05,
            5,
          );
        }),
      ),
    ),
    p = gt(new D());
  (p.position.set(0, 0.42, 0), R.add(p), p.add(w(X, c.t(ce, { side: oe }), { outline: a0 })));
  const E = gt(new D());
  (E.position.set(0, -0.34, -0.01),
    p.add(E),
    E.add(w(X, c.t(ce, { side: oe }), { outline: a0, scale: [1.1, 1, 1.1] })),
    E.add(w(L, c.t(ce), { outline: !1, scale: [1.1, 1, 1.1] })));
  for (const [W, O] of [
    [i.shR, -1],
    [i.shL, 1],
  ])
    (W.add(w(z1(), c.t(Zt), { pos: [O * 0.04, 0.03, 0], rot: [0, 0, -O * 0.32], scale: 1.75, outline: p1 })),
      n &&
        W.add(
          w(z1(), c.t(Bt), { pos: [O * 0.09, -0.05, 0], rot: [0, 0, -O * 0.6], scale: 1.45, outline: a0 }),
        ),
      t &&
        W.add(
          w(
            T('wB|rhPRim' + O, () => x(C0(0.15, 0.022, 3, 14, 8), [0, 0, 0], [X0 / 2, 0, 0])),
            c.t(d),
            { pos: [O * 0.04, 0.03, 0], rot: [0, 0, -O * 0.32], scale: 1.75, outline: !1 },
          ),
        ),
      W.add(
        w(
          T('wB|rhPSpike' + O, () =>
            J(
              Ee(
                [
                  [O * 0.05, 0.14, 0],
                  [O * 0.13, 0.27, -0.02],
                  [O * 0.15, 0.39, -0.08],
                ],
                0.045,
                0.012,
                6,
              ),
            ),
          ),
          c.t(Be),
          { outline: a0 },
        ),
      ));
  if (t)
    for (const W of [i.elR, i.elL])
      W.add(w(Ve('rhBracer', 0.15, n ? [-0.02, -0.1] : [-0.06], 0.02), c.t(Le), { outline: !1 }));
  Z.add(
    w(vs(0.3 * o, 0.4 * o, 0.2, 0.05, 14), c.t(Bn, { side: oe }), {
      outline: a0,
      pos: [0, 0.07, 0],
      scale: [1.02, 1, F0 * 1.02],
    }),
  );
  const k = gt(new D());
  (k.position.set(0, 0, yt(0, o) * F0 + 0.04),
    Z.add(k),
    k.add(
      w(
        T('wB|rhApron', () => x(ne('rhApronCloth', 0.3, 0.36, 2, 0.08), [-0.15, 0, 0])),
        c.t(d),
        { outline: a0 },
      ),
    ),
    n &&
      k.add(
        w(
          T('wB|rhApronMark', () => x(C0(0.06, 0.018, 3, 12, 8), [0, -0.15, 0.012])),
          c.t(ke),
          { outline: !1 },
        ),
      ));
  for (const W of [i.kneeR, i.kneeL])
    (W.add(w(It(0.09, n ? 7 : 5, 2), c.t(Bt), { pos: [0, 0.01, 0.11], scale: [1.2, 1, 0.6] })),
      n &&
        W.add(
          w(
            T('wB|rhToes', () =>
              J([-1, 0, 1].map((O) => x(G0(0.03, 5, 4), [O * 0.055, -0.15, 0.16], null, [1, 0.7, 1]))),
            ),
            c.t(u),
            { outline: !1 },
          ),
        ));
  const A = new R0();
  (A.position.set(...K[K.length - 1]), B.add(A), (i.anchors.horn = A));
  const $ = new D();
  (i.handR.add($),
    (i.weaponR = $),
    $.add(
      w(
        T('wB|rhHaft', () =>
          J([
            x(new Q0(0.045, 0.052, 1.55, J0(8, 5, 6)), [0, 0.3, 0]),
            Z0([0, -0.47, 0], [0, -1, 0], 0.1, 0.05, 6),
          ]),
        ),
        c.t(F1),
        { outline: a0 },
      ),
    ),
    $.add(
      w(
        T('wB|rhHaftIron', () =>
          J([0.85, 0.6, -0.42].map((W) => x(new Q0(0.06, 0.06, 0.05, J0(8, 5, 6)), [0, W, 0]))),
        ),
        c.t(Bt),
      ),
    ),
    t && $.add(w(Ve('rhGrip', 0.054, n ? [0.06, 0, -0.06] : [0], 0.014), c.t(Le), { outline: !1 })),
    $.add(
      w(
        T('wB|rhHead', () =>
          J([
            x(et(0.3, 0.28, 0.48), [0, 1.12, 0]),
            x(et(0.24, 0.22, 0.04), [0, 1.12, 0.255]),
            x(et(0.24, 0.22, 0.04), [0, 1.12, -0.255]),
          ]),
        ),
        c.t(a),
        { outline: p1 },
      ),
    ),
    $.add(
      w(
        T('wB|rhHeadIron', () =>
          J([
            x(et(0.33, 0.31, 0.06), [0, 1.12, 0.16]),
            x(et(0.33, 0.31, 0.06), [0, 1.12, -0.16]),
            Z0([0, 1.26, 0], [0, 1, 0], 0.16, 0.06, 6),
            ...(n
              ? [-1, 1].flatMap((W) =>
                  [-1, 1].map((O) => x(G0(0.02, 6, 5), [O * 0.165, 1.12 + O * 0, W * 0.16])),
                )
              : []),
          ]),
        ),
        c.t(Zt),
        { outline: a0 },
      ),
    ),
    $.add(
      w(
        T('wB|rhHeadPaint', () => x(et(0.305, 0.06, 0.2), [0, 1.12, 0])),
        c.t(d),
        { outline: !1 },
      ),
    ));
  const i0 = new R0();
  return (
    i0.position.set(0, 1.12, 0),
    $.add(i0),
    (i.anchors.weaponTip = i0),
    Ua(i, {
      key: 'rh',
      x: -0.2,
      y: 0.18,
      z: -yt(0.18, o) * F0 - 0.07,
      tilt: -0.12,
      roll: 0.05,
      pole: 1.45,
      pr: 0.032,
      W: 0.62,
      H: 0.62,
      teeth: 2,
      cut: 0.14,
      color: d,
      trim: l,
      tassel: ke,
      rest: 0.1,
      deadTilt: 0.9,
      emblem: (W, O, m) => {
        (W.add(
          w(
            T('wB|rhEmblem', () => J([x(U1(0.13, 0.13, 0.03, 16), [0.31, -0.27, 0], [X0 / 2, 0, 0])])),
            m.t(ke),
            { outline: !1 },
          ),
        ),
          n &&
            W.add(
              w(
                T('wB|rhEmblemHorn', () =>
                  J(
                    Ee(
                      [
                        [0.26, -0.37, 0],
                        [0.3, -0.27, 0],
                        [0.37, -0.2, 0],
                        [0.33, -0.14, 0],
                      ],
                      0.04,
                      0.012,
                      5,
                    ).map((P) => P.scale(1, 1, 0.5)),
                  ),
                ),
                m.t(Be),
                { outline: !1 },
              ),
            ));
      },
    }),
    i.sec.push((W) => {
      const O = W.time + W.seed,
        m = W.run;
      ((p.rotation.x = 0.1 + m * 0.45 + Math.sin(O * 1.4) * 0.03 + Math.sin(O * 7) * 0.04 * m),
        (E.rotation.x = 0.05 + m * 0.3 + Math.sin(O * 1.4 - 0.8) * 0.05 + Math.sin(O * 8 - 1) * 0.06 * m),
        (k.rotation.x = -0.05 - m * 0.45 + Math.sin(O * 1.8) * 0.05));
    }),
    sn(i, {
      styleObj: d2,
      radius: 1.2,
      holdR: !0,
      runHz: 1.1,
      stride: 0.65,
      lean: 1,
      bob: 1.5,
      deadLift: 0.42,
      kMul: 0.8,
      rest: c2,
      opts: e,
      key: 'warbandB_rhino',
    })
  );
}
const h2 = 0.33,
  f2 = 0.31,
  p2 = 0.34,
  L2 = {
    atk: [E0({ WR: 1.45 }, Na), E0({ WR: 1.45 }, va)],
    atk2: [E0({ WR: -0.3 }, js), E0({ WR: 1.7 }, Qs)],
    cast: E0({
      SRX: -1.4,
      SRZ: 0.15,
      ERX: -1.15,
      WR: 0.1,
      SLX: -1.45,
      SLZ: -0.1,
      ELX: -0.15,
      HX: -0.12,
      BX: -0.06,
      TY: 0.15,
    }),
    castUp: [
      E0({
        SRX: -2.9,
        SRZ: 0.35,
        ERX: -0.2,
        WR: 0,
        SLX: -2.9,
        SLZ: 0.35,
        ELX: -0.2,
        HX: -0.45,
        BX: -0.15,
        TX: -0.06,
        BY: 0.04,
      }),
      E0({
        SRX: -1,
        SRZ: 0,
        ERX: -0.1,
        WR: 1.6,
        SLX: -0.45,
        SLZ: 0.95,
        ELX: -0.3,
        BX: 0.35,
        BY: -0.1,
        HX: -0.05,
        LRX: -0.4,
        LLX: -0.4,
        KR: 0.5,
        KL: 0.5,
      }),
    ],
    spin: E0({
      WR: 1.57,
      SRZ: 1.45,
      SLZ: 1.45,
      SRX: 0,
      SLX: 0,
      ERX: -0.05,
      ELX: -0.05,
      BX: 0.04,
      LRZ: 0.12,
      LLZ: 0.12,
    }),
    dash: E0({
      BX: 0.45,
      BY: -0.06,
      BF: 0.15,
      HX: -0.4,
      SRX: 0.65,
      SRZ: 0.45,
      ERX: -0.25,
      WR: 1.4,
      SLX: 0.65,
      SLZ: 0.45,
      ELX: -0.25,
      LRX: -0.7,
      KR: 0.6,
      LLX: 0.7,
      KL: 0.3,
    }),
  },
  R2 = E0({
    SRX: -0.4,
    SRZ: 0.48,
    ERX: -1,
    WR: 0.4,
    SLX: 0.3,
    SLZ: 0.28,
    ELX: -1,
    HX: -0.08,
    BX: -0.05,
    TX: -0.05,
  }),
  S2 = [1.9137, 1.5137, 0.6137],
  Ma = [0.9137, 0.7137, 0.3137];
function X2(e) {
  const t = Y0.LV,
    n = t === 2,
    r = 1212507,
    h = 741177,
    u = 2767506,
    d = 1712736,
    l = 1924818,
    a = 1458330,
    s = 14462524,
    o = 8024940,
    i = 10656396,
    c = 16053230,
    R = 2367262,
    B = 4932673,
    Z = 1998661,
    K = 9407020,
    y = 1549210,
    S = 2.3,
    f = 1.26,
    X = [h2, f2, p2],
    L = on({
      scale: S,
      tw: f,
      top: r,
      skirt: { color: h, bot: 0.47, len: 0.34, jag: 0 },
      legs: { thigh: d, shin: o, foot: o, thick: 1.15 },
      arms: { upper: r, shoulder: r, forearm: r, hand: o, thick: 1.3 },
      face: { none: !0, skin: l },
      headGeo: () => T('wB|pkHead', () => x(t === 0 ? new x1(1, 9, 6) : G0(1, 24, 16), null, null, X)),
    }),
    { M: p, torso: E, head: k, rig: A, neck: $ } = L,
    i0 = () => It(1, n ? 10 : t ? 6 : 5, n ? 2 : 1);
  (k.position.set(0, 0.5, 0.05),
    $.add(
      w(
        T('wB|pkNeck', () =>
          J([
            n1([0, -0.06, 0], [0, 0.32, 0.03], 0.09, 10, 0.078),
            n1([0, 0.32, 0.03], [0, 0.5, 0.05], 0.078, 10, 0.078),
            x(G0(0.078, 10, 8), [0, 0.32, 0.03]),
          ]),
        ),
        p.t(l),
        { outline: p1 },
      ),
    ),
    k.add(
      w(
        T('wB|pkBeak', () =>
          J([
            Z0([0, -0.05, 0.26], [0, -0.35, 1], 0.27, 0.075, 7),
            x(G0(0.075, 8, 6), [0, -0.05, 0.26], null, [1, 0.8, 0.6]),
          ]),
        ),
        p.t(i),
        { outline: a0 },
      ),
    ),
    k.add(
      w(
        ie(
          'pkFace',
          [
            [-0.145, 0.11, 0.17, 0.035, 0.42],
            [0.145, 0.11, 0.17, 0.035, -0.42],
            [-0.16, -0.045, 0.15, 0.03, -0.12],
            [0.16, -0.045, 0.15, 0.03, 0.12],
          ],
          X,
          0.009,
        ),
        p.t(c),
        { outline: !1 },
      ),
    ),
    k.add(
      w(
        ie(
          'pkPaint',
          [
            [-0.2, -0.13, 0.1, 0.03, 0.75],
            [0.2, -0.13, 0.1, 0.03, -0.75],
            [0, 0.17, 0.035, 0.09, 0],
          ],
          X,
          0.009,
        ),
        p.t(xe),
        { outline: !1 },
      ),
    ),
    (L.eyes = Pa(k, {
      abc: X,
      x: 0.15,
      y: 0.035,
      w: 0.05,
      h: 0.045,
      pupil: 788486,
      iris: 16761402,
      roll: 0.12,
      lift: -0.002,
    })),
    k.add(
      w(
        T('wB|pkCirclet', () =>
          x(C0(0.31, 0.03, 5, 24, 11), [0, 0.12, -0.01], [X0 / 2 + 0.22, 0, 0], [1.02, 1.04, 1]),
        ),
        p.t(Zt),
        { outline: a0 },
      ),
    ),
    k.add(
      w(
        T('wB|pkCircletFangs', () =>
          J(
            [-0.9, -0.45, 0, 0.45, 0.9].slice(n ? 0 : 1, n ? 5 : 4).map((I) => {
              const n0 = Math.sin(I) * 0.31,
                y0 = Math.cos(I) * 0.31 * 1 - 0.01,
                we = 0.12 + (1 - Math.cos(I)) * 0.065;
              return Z0([n0 * 1.02, we + 0.01, y0], [n0 * 0.4, 1, y0 * 0.3], I ? 0.11 : 0.14, 0.03, 5);
            }),
          ),
        ),
        p.t(Be),
        { outline: a0 },
      ),
    ),
    k.add(
      w(
        T('wB|pkCircletGold', () => x(It(0.035, 6, 2), [0, 0.07, 0.31], null, [1, 1.2, 0.6])),
        p.t(s),
        { outline: !1 },
      ),
    ));
  const W = n ? 7 : t ? 5 : 3,
    O = [];
  for (let I = 0; I < W; I++) {
    const n0 = (I / (W - 1) - 0.5) * 1.15;
    O.push([Math.sin(n0) * 0.75, 1, -0.2 - Math.abs(n0) * 0.1]);
  }
  const m = [0, 0.25, 0.02],
    P = 0.3,
    v = (I) => {
      const n0 = Math.hypot(...I);
      return [m[0] + (I[0] / n0) * P, m[1] + (I[1] / n0) * P, m[2] + (I[2] / n0) * P];
    };
  (k.add(
    w(
      T('wB|pkCrest', () => J(O.map((I) => n1(m, v(I), 0.011, 4)))),
      p.t(a),
      { outline: !1 },
    ),
  ),
    k.add(
      w(
        T('wB|pkCrestTips', () =>
          J(O.map((I) => x(i0(), v(I), [0, 0, -Math.atan2(I[0], I[1])], [0.045, 0.06, 0.02]))),
        ),
        p.t(y),
        { outline: a0 },
      ),
    ),
    k.add(
      w(
        T('wB|pkCrestGlow', () =>
          J(O.map((I) => x(It(1, 5, 1), v(I), [0, 0, -Math.atan2(I[0], I[1])], [0.022, 0.03, 0.03]))),
        ),
        W1(...Ma),
        { outline: !1, cast: !1 },
      ),
    ));
  const U = new R0();
  (U.position.set(0, m[1] + P + 0.05, 0),
    k.add(U),
    (L.anchors.crown = U),
    Ps(L, s, 0.05),
    E.add(w(V1(f, n ? [0.08, 0.15, 0.22] : [0.1, 0.2]), p.t(Bt), { outline: !1 })),
    E.add(
      w(
        T('wB|pkCorset', () => {
          const I = new Aa(
            [
              [0.286, 0.04],
              [0.29, 0.13],
              [0.275, 0.24],
            ].map(([n0, y0]) => new ya(n0 * f + 0.012, y0)),
            J0(20, 8, 12),
          );
          return (I.deleteAttribute('uv'), x(I, null, null, [1, 1, F0]));
        }),
        p.t(Zt),
        { outline: a0 },
      ),
    ),
    n && E.add(w(V1(f + 0.05, [0.07, 0.15, 0.23]), p.t(Bt), { outline: !1 })),
    E.add(
      w(
        T('wB|pkSash', () => x(C0(0.3 * f + 0.02, 0.045, 5, 26, 11), [0, 0, 0], [X0 / 2, 0, 0], [1, F0, 1])),
        p.t(u),
      ),
    ));
  const M = yt(0, f) * F0 + 0.06;
  (E.add(
    w(
      T('wB|pkBuckle', () => J([x(U1(0.075, 0.075, 0.03, 14), [0, 0, M], [X0 / 2, 0, 0])])),
      p.t(s),
      { outline: a0 },
    ),
  ),
    E.add(
      w(It(0.03, 6, 2), W1(1.6, 0.25, 0.08), {
        pos: [0, 0, M + 0.025],
        scale: [1, 1.2, 0.6],
        outline: !1,
        cast: !1,
      }),
    ),
    E.add(
      w(
        T('wB|pkMantle', () =>
          x(C0(0.16 * f, 0.07, 6, 22, 11), [0, 0.45, 0], [X0 / 2 + 0.1, 0, 0], [1, 0.92, 1]),
        ),
        p.t(R),
      ),
    ),
    E.add(
      w(ze('pkMantle', 0.17 * f, 0.92, 0.44, n ? 16 : 10, 0.15, 0.065, 0.55, 0.1), p.t(R), { outline: a0 }),
    ),
    n && E.add(w(ze('pkMantleL', 0.15 * f, 0.92, 0.49, 10, 0.09, 0.045, 0.25, 0.4), p.t(B), { outline: !1 })),
    t && E.add(w(za('pk', 0.23, 0.32, 3, 0.11, 0.28), p.t(q1), { pos: [0, 0.4, 0.03] })),
    E.add(
      w(
        T('wB|pkClasp', () => x(It(0.05, 6, 2), [0, 0.43, 0.22], null, [1.2, 1, 0.6])),
        p.t(s),
        { outline: a0 },
      ),
    ));
  const H = gt(new D());
  (H.position.set(0, -0.02, yt(0, f) * F0 + 0.04),
    A.add(H),
    H.add(
      w(
        T('wB|pkApron', () => x(ne('pkApronCloth', 0.24, 0.36, 2, 0.04), [-0.12, 0, 0])),
        p.t(u),
        { outline: a0 },
      ),
    ),
    t &&
      H.add(
        w(
          T('wB|pkApronTrim', () =>
            J([x(et(0.025, 0.32, 0.024), [-0.11, -0.16, 0]), x(et(0.025, 0.32, 0.024), [0.11, -0.16, 0])]),
          ),
          p.t(s),
          { outline: !1 },
        ),
      ),
    A.add(
      w(
        T('wB|pkHem', () => x(C0(0.47 * f, 0.025, 4, 26, 12), [0, -0.29, 0], [X0 / 2, 0, 0], [1, F0, 1])),
        p.t(s),
        { outline: !1 },
      ),
    ));
  const e0 = T('wB|pkPlates', () =>
    J(
      [
        [0, 0.14, 0.2],
        [0.35, 0.12, 0.17],
        [-0.35, 0.12, 0.17],
      ]
        .slice(0, t ? 3 : 1)
        .map(([I, n0, y0]) => x(C1(n0, y0, 0.03), [0, 0.04, 0], [0, -X0 / 2 + I, -1.15])),
    ),
  );
  for (const [I, n0] of [
    [L.shR, -1],
    [L.shL, 1],
  ])
    (I.add(w(z1(), p.t(Zt), { pos: [n0 * 0.03, 0, 0], rot: [0, 0, -n0 * 0.35], scale: 1.1, outline: a0 })),
      I.add(w(e0, p.t(h), { pos: [n0 * 0.08, 0, 0], scale: [n0, 1, 1], outline: a0 })),
      n &&
        I.add(
          w(
            T('wB|pkPRim', () => x(C0(0.15, 0.018, 4, 16, 8), [0, 0, 0], [X0 / 2, 0, 0])),
            p.t(s),
            { pos: [n0 * 0.03, 0, 0], rot: [0, 0, -n0 * 0.35], scale: 1.1, outline: !1 },
          ),
        ));
  const D0 = T('wB|pkSleeve', () => {
    const I = new Q0(0.09, 0.165, 0.26, J0(12, 6, 8), 1, !0);
    return (I.deleteAttribute('uv'), I.translate(0, -0.1, 0), I);
  });
  for (const I of [L.elR, L.elL])
    (I.add(w(D0, p.t(r, { side: oe }), { outline: a0 })),
      t &&
        I.add(
          w(
            T('wB|pkSleeveHem', () =>
              x(C0(0.163, 0.02, n ? 4 : 3, n ? 18 : 12, 9), [0, -0.23, 0], [X0 / 2, 0, 0]),
            ),
            p.t(s),
            { outline: !1 },
          ),
        ));
  if (t)
    for (const I of [L.kneeR, L.kneeL])
      I.add(
        w(
          T('wB|pkToes', () =>
            J([
              Z0([0, -0.13, 0.05], [0, -0.2, 1], 0.12, 0.028, 5),
              Z0([0, -0.13, 0.05], [-0.6, -0.2, 1], 0.1, 0.024, 5),
              Z0([0, -0.13, 0.05], [0.6, -0.2, 1], 0.1, 0.024, 5),
            ]),
          ),
          p.t(ke),
          { outline: !1 },
        ),
      );
  const L0 = new D();
  (L.handR.add(L0), (L.weaponR = L0));
  const x0 = 0.46,
    k0 = 1.15,
    C = n ? 9 : t ? 7 : 5;
  (L0.add(
    w(
      T('wB|pkFanLeaf', () => {
        const I = new qn(0.16, x0, J0(14, 6, 8), 1, X0 / 2 - k0, k0 * 2);
        return (I.deleteAttribute('uv'), I.translate(0, 0.02, 0), I);
      }),
      p.t(h, { side: oe }),
      { outline: a0 },
    ),
  ),
    L0.add(
      w(
        T('wB|pkFanEdge', () => {
          const I = new qn(x0 - 0.05, x0 + 0.005, J0(14, 6, 8), 1, X0 / 2 - k0, k0 * 2);
          return (I.deleteAttribute('uv'), I.translate(0, 0.02, 0.004), I);
        }),
        p.t(s, { side: oe }),
        { outline: !1 },
      ),
    ),
    L0.add(
      w(
        T('wB|pkFanRibs', () =>
          J([
            ...Array.from({ length: C }, (I, n0) => {
              const y0 = -k0 + (n0 / (C - 1)) * k0 * 2;
              return n1(
                [0, 0.02, 0.006],
                [-Math.sin(y0) * (x0 - 0.02), 0.02 + Math.cos(y0) * (x0 - 0.02), 0.006],
                0.012,
                4,
              );
            }),
            x(U1(0.035, 0.035, 0.05, 8), [0, 0.02, 0], [X0 / 2, 0, 0]),
            x(new Q0(0.025, 0.028, 0.16, J0(7, 4, 5)), [0, -0.06, 0]),
          ]),
        ),
        p.t(Zt),
        { outline: a0 },
      ),
    ),
    L0.add(
      w(
        T('wB|pkFanBlades', () =>
          J(
            Array.from({ length: C }, (I, n0) => {
              const y0 = -k0 + (n0 / (C - 1)) * k0 * 2;
              return Z0(
                [-Math.sin(y0) * (x0 - 0.01), 0.02 + Math.cos(y0) * (x0 - 0.01), 0],
                [-Math.sin(y0), Math.cos(y0), 0],
                0.09,
                0.025,
                4,
              );
            }),
          ),
        ),
        p.t(Dn),
        { outline: a0 },
      ),
    ));
  const V = new R0();
  (V.position.set(0, x0 + 0.1, 0), L0.add(V), (L.anchors.weaponTip = V));
  const f0 = 10,
    s0 = 1.5,
    K0 = new D();
  (K0.position.set(0, 0.1, -0.26),
    A.add(K0),
    t &&
      K0.add(
        w(
          T('wB|pkBustle', () =>
            J(
              [-0.6, -0.3, 0, 0.3, 0.6].slice(n ? 0 : 1, n ? 5 : 4).map((I) => {
                const n0 = x(i0(), [0, 0.18, 0], null, [0.1, 0.22, 0.03]);
                return (
                  n0.applyMatrix4(new u1().makeRotationX(-1.2)),
                  n0.applyMatrix4(new u1().makeRotationY(I)),
                  n0
                );
              }),
            ),
          ),
          p.t(Z),
          { outline: a0 },
        ),
      ));
  const tt = T('wB|pkStalk', () =>
      J([
        ...(t ? [n1([0, 0, 0], [0, s0 * 0.84, 0], 0.014, n ? 4 : 3)] : []),
        x(i0(), [0, s0 * 0.5, 0], null, [0.095, s0 * 0.38, 0.012]),
      ]),
    ),
    bt = (2 * 1.38) / (f0 - 1),
    Xt = T('wB|pkFill', () =>
      x(i0(), [0, s0 * 0.56, 0], null, [0.12, s0 * 0.4, 0.01]).applyMatrix4(new u1().makeRotationZ(-bt / 2)),
    ),
    ct = T('wB|pkEyeO', () => x(i0(), [0, s0 * 0.89, 0], null, [0.17, 0.215, 0.016])),
    Q = T('wB|pkEyeR', () => x(i0(), [0, s0 * 0.9, 0], null, [0.125, 0.155, 0.024])),
    I0 = T('wB|pkEyeG', () => x(i0(), [0, s0 * 0.905, 0], null, [0.088, 0.108, 0.03])),
    P0 = T('wB|pkEyeC', () => x(It(1, J0(8, 5, 5), 1), [0, s0 * 0.91, 0], null, [0.048, 0.058, 0.036])),
    rt = W1(...S2),
    ut = W1(...Ma),
    Pt = [],
    Et = [],
    j = [];
  for (let I = 0; I < f0; I++) {
    const n0 = gt(new D());
    (K0.add(n0), Pt.push(n0));
    const y0 = -1.38 + I * bt;
    (Et.push(y0),
      j.push(wa([Math.sin(y0) * 1.1, Math.cos(y0), 0.05], [0, 0, 1])),
      n0.add(w(tt, p.t(Z), { outline: a0 })),
      I < f0 - 1 && t && n0.add(w(Xt, p.t(h), { outline: a0 })),
      n0.add(w(ct, p.t(K), { outline: a0 })),
      n && n0.add(w(Q, p.t(y), { outline: !1 })),
      t && n0.add(w(I0, ut, { outline: !1, cast: !1 })),
      n0.add(w(P0, rt, { outline: !1, cast: !1 })));
  }
  const m0 = new R0();
  (m0.position.set(0, 0.85, -0.3), K0.add(m0), (L.anchors.fan = m0));
  let A0 = 0.35,
    _0 = 0.35;
  const q0 = new Ze();
  L.sec.push((I, n0) => {
    const y0 = I.time + I.seed,
      we = I.run;
    let Nt = _0 * (1 - 0.6 * we);
    (I.act === 'cast' || I.act === 'castUp'
      ? (Nt = 1)
      : I.act === 'spin'
        ? (Nt = Math.max(Nt, 0.75))
        : I.act === 'dash' && (Nt = Math.min(Nt, 0.1)),
      n0 === 0 ? (A0 = Nt) : (A0 += (Nt - A0) * (1 - Math.exp(-(Nt > A0 ? 7 : 4) * n0))));
    const Ge = I.deadAmt,
      K1 = vt(-0.28, 1.32, j1(0, 0.62, A0)) + Math.sin(y0 * 1.1) * 0.025 * (1 - Ge),
      to = j1(-0.4, 1, A0),
      In = Math.cos(K1),
      Un = Math.sin(K1);
    for (let me = 0; me < f0; me++) {
      const zn =
          Et[me] * to +
          (Math.sin(y0 * 1.3 + me * 0.6) * 0.015 + Math.sin(y0 * 9 + me) * 0.02 * we) * (1 - Ge),
        Vn = Math.cos(zn);
      (wa([Math.sin(zn), Vn * Un, -Vn * In], [0, In, Un], q0),
        Ge > 0 && q0.slerp(j[me], Ge),
        Pt[me].quaternion.copy(q0));
    }
    H.rotation.x = -0.05 - we * 0.5 + Math.sin(y0 * 1.8) * 0.05;
  });
  const N0 = sn(L, {
      styleObj: L2,
      radius: 1,
      holdR: !0,
      runHz: 1.3,
      stride: 0.6,
      lean: 0.9,
      bob: 1,
      deadLift: 0.36,
      kMul: 1,
      rest: R2,
      opts: e,
      key: 'warbandB_peacock',
    }),
    at = N0.group.children.find((I) => I.userData && I.userData.chibiKind === 'unlit');
  let U0 = null;
  const Mt = [],
    ht = [];
  if (at) {
    ((at.geometry = at.geometry.clone()), (U0 = at.geometry.attributes.color));
    const I = (n0, y0) =>
      Math.abs(U0.getX(n0) - y0.r) < 0.002 &&
      Math.abs(U0.getY(n0) - y0.g) < 0.002 &&
      Math.abs(U0.getZ(n0) - y0.b) < 0.002;
    for (let n0 = 0; n0 < U0.count; n0++) I(n0, rt.color) ? Mt.push(n0) : I(n0, ut.color) && ht.push(n0);
  }
  const Dt = new jn(),
    ft = new jn();
  let t1 = -1;
  const H1 = (I) => {
    if (U0) {
      ((t1 = I),
        ft
          .copy(Dt)
          .multiplyScalar(2.4 * I)
          .addScalar(0.35 * I));
      for (const n0 of Mt) U0.setXYZ(n0, ft.r, ft.g, ft.b);
      ft.copy(Dt).multiplyScalar(1.25 * I);
      for (const n0 of ht) U0.setXYZ(n0, ft.r, ft.g, ft.b);
      U0.needsUpdate = !0;
    }
  };
  ((N0.setAura = (I) => {
    (Dt.set(I), H1(t1 < 0 ? 1 : t1));
  }),
    (N0.setFan = (I) => {
      _0 = Math.min(1, Math.max(0, +I || 0));
    }),
    N0.setAura(16761418));
  const Z1 = N0.setDead;
  N0.setDead = (I) => {
    (Z1(I), H1(I ? 0.35 : 1));
  };
  const v0 = N0.dispose;
  return (
    (N0.dispose = () => {
      (v0(), at && at.geometry.dispose());
    }),
    N0
  );
}
const Ba = { leopard: s2, crane: r2, rhino: u2, peacock: X2 };
function w2(e, t = {}) {
  return (Ba[e] || (e = 'leopard'), Fs(t), Ba[e](t));
}
const {
    begin: m2,
    buildBiped: Cn,
    finish: Fn,
    geo: G,
    merged: l0,
    xf: F,
    part: g,
    sph: b0,
    cyl: Ft,
    capsule: L1,
    boxG: kt,
    coneAt: z0,
    rodBetween: Ot,
    ringG: Va,
    torusRaw: ot,
    torusG: ti,
    gem: At,
    sg: Pe,
    K: $0,
    basic: Kt,
    onSurf: b2,
    torsoR: R1,
    onTorso: E2,
    crossCollar: $n,
    J: pt,
    outlineThin: B0,
    outlineMed: zt,
    PI: S0,
    TORSO_SZ: k1,
    HEAD_R: Vt,
    smooth: Wt,
    mirror: Q1,
    CI: kn,
    DEAD: M2,
    BR_SWEEP_W: B2,
    BR_SWEEP_S: k2,
  } = Y0,
  Ne = S0 * 2,
  $1 = { side: oe },
  qa = new w0(0, 1, 0),
  ja = new w0(0, 0, 1),
  Ht = new R0(),
  r1 = new w0(),
  Sn = new w0();
new w0();
const ve = new w0();
function s1(e, t, n, r = 0, h = null) {
  return (
    Ht.position.set(t[0], t[1], t[2]),
    Ht.quaternion.setFromUnitVectors(ja, r1.set(n[0], n[1], n[2]).normalize()),
    r && Ht.rotateZ(r),
    h ? Ht.scale.set(h[0], h[1], h[2]) : Ht.scale.set(1, 1, 1),
    Ht.updateMatrix(),
    e.clone().applyMatrix4(Ht.matrix)
  );
}
function gn(e, t, n, r = [0, 0, 0], h = 0) {
  const u = Math.sin(e) * Math.cos(t) * n[0],
    d = Math.sin(t) * n[1],
    l = Math.cos(e) * Math.cos(t) * n[2],
    a = new w0(u / (n[0] * n[0]), d / (n[1] * n[1]), l / (n[2] * n[2])).normalize();
  return [
    [r[0] + u + a.x * h, r[1] + d + a.y * h, r[2] + l + a.z * h],
    [a.x, a.y, a.z],
  ];
}
function ge(e, t, n, r, h = 0) {
  const u = (e - r[0]) / n[0],
    d = (t - r[1]) / n[1],
    l = n[2] * Math.sqrt(Math.max(0, 1 - u * u - d * d));
  return (
    r1.set((e - r[0]) / (n[0] * n[0]), (t - r[1]) / (n[1] * n[1]), l / (n[2] * n[2])).normalize(),
    [e + r1.x * h, t + r1.y * h, r[2] + l + r1.z * h]
  );
}
function Me(e, t, n, r, h = 0.004) {
  const u = Y0.LV,
    l = (u === 2 || e.length < 4 ? e : e.filter((s, o) => o === 0 || o === e.length - 1 || o % 2 === 0)).map(
      ([s, o]) => ge(s, o, t, n, h),
    ),
    a = [];
  for (let s = 0; s < l.length - 1; s++)
    a.push(u === 2 ? Ot(l[s], l[s + 1], r, 5) : Qa(l[s], l[s + 1], r, u ? 5 : 4));
  if (u === 2) for (let s = 1; s < l.length - 1; s++) a.push(F(b0(r, 6, 4), l[s]));
  return l0(a);
}
function Qa(e, t, n, r) {
  ve.set(t[0] - e[0], t[1] - e[1], t[2] - e[2]);
  const h = ve.length(),
    u = new Q0(n, n, h, r, 1, !0);
  return (
    u.translate(0, h / 2, 0),
    u.applyQuaternion(new Ze().setFromUnitVectors(qa, ve.normalize())),
    u.translate(e[0], e[1], e[2]),
    u
  );
}
function qe(e, t, n, r, h = 0.006, u = 0, d = null) {
  return (
    E2(Ht, t, n, r, h),
    u && Ht.rotateZ(u),
    d ? Ht.scale.set(d[0], d[1], d[2]) : Ht.scale.set(1, 1, 1),
    Ht.updateMatrix(),
    e.clone().applyMatrix4(Ht.matrix)
  );
}
const he = (e, t) => R1(e, t) * k1,
  Pn = (e, t, n, r) =>
    G(`tbAM|sash|${e}|${t}|${n}|${r}`, () =>
      F(ot(R1(t, e) + 0.012, n, 4, 26, 12), [0, t, 0], [S0 / 2, 0, 0], [1, k1, r]),
    ),
  g1 = (e, t, n) =>
    G(`tbAM|hem|${e}|${t}|${n}`, () => F(ot(e, n, 4, 26, 12), [0, t, 0], [S0 / 2, 0, 0], [1, k1, 1]));
function Nn(e, t, n = -0.42) {
  return G(`tbAM|frog|${e}|${t}|${n}`, () =>
    l0(
      t.flatMap((r) => [
        qe(Y0.LV ? Y0.pill(0.012, 0.075, 5, 1) : Y0.pill(0.014, 0.075, 4, 0), n, r, e, 0.012, S0 / 2),
        qe(At(0.022, Y0.LV ? 6 : 4, 1), n - 0.02, r, e, 0.022),
      ]),
    ),
  );
}
const Tn = (e, t, n = 0.02) =>
    G(`tbAM|wrap|${e}|${t}|${n}`, () =>
      l0([
        F(
          ot(e, Y0.LV === 2 ? n : n * 1.5, 3, 12, 8),
          [0, t - (Y0.LV === 2 ? 0 : n * 0.85), 0],
          [S0 / 2 + (Y0.LV === 2 ? 0.12 : 0), 0, 0],
        ),
        ...(Y0.LV === 2 ? [F(ot(e * 1.02, n, 3, 12, 8), [0, t - n * 1.7, 0], [S0 / 2 - 0.1, 0, 0])] : []),
      ]),
    ),
  vn = (e, t) =>
    G(`tbAM|stails|${e}|${t}`, () =>
      l0([
        F(kt(t, e, 0.016), [-t * 0.35, -e / 2, 0], [0, 0, 0.08]),
        F(kt(t * 0.9, e * 0.82, 0.016), [t * 0.45, -e * 0.41, 0.012], [0, 0, -0.12]),
        F(b0(t * 0.75, 8, 6), [0, 0, 0], null, [1.2, 0.9, 0.8]),
      ]),
    ),
  T1 = (e, t, n = 18) => G(`tbAM|disc|${e}|${t}|${n}`, () => F(Ft(e, e, t, n), null, [S0 / 2, 0, 0]));
function S1(e) {
  for (const t of e.children.slice()) t.isMesh && e.remove(t);
}
function ue(e, t) {
  if (!e.act || !t.includes(e.act)) return 0;
  const n = e.actT / e.actDur;
  switch (e.act) {
    case 'cast':
      return Wt(0, 0.12, n) * (1 - Wt(0.9, 1, n));
    case 'castUp':
      return Wt(0, 0.15, n) * (1 - Wt(0.95, 1, n));
    case 'spin':
      return Wt(0, 0.08, n) * (1 - Wt(0.92, 1, n));
    case 'dash':
      return Wt(0, 0.12, n) * (1 - Wt(0.85, 1, n));
    case 'attack':
    case 'attack2':
      return Wt(0, 0.1, n) * (1 - Wt(0.62, 1, n));
    default:
      return Wt(0, 0.2, n) * (1 - Wt(0.6, 1, n));
  }
}
const g2 = new w0();
function Ja(e, t, n, r, h, u, d) {
  const l = new D();
  (b2(l, r - n[0], h - n[1], d.lift ?? -0.004, u, t[0], t[1], t[2]),
    l.position.add(g2.set(n[0], n[1], n[2])));
  const a = d.w,
    s = d.h,
    o = Y0.LV;
  return (
    l.add(g(o === 2 ? b0(1, 16, 12) : b0(1, 12, 9), Kt(d.col), { outline: !1, scale: [a, s, 0.03] })),
    d.iris !== void 0 &&
      l.add(
        g(b0(1, 14, 10), Kt(d.iris), {
          outline: !1,
          pos: [0, d.irisY ?? -s * 0.3, 0.012],
          scale: [a * (d.irisW ?? 0.72), s * (d.irisH ?? 0.5), 0.022],
        }),
      ),
    d.slit !== void 0 &&
      l.add(
        g(b0(1, 10, 8), Kt(d.slit), {
          outline: !1,
          pos: [0, -s * 0.05, 0.02],
          scale: [a * 0.2, s * 0.82, 0.02],
        }),
      ),
    l.add(
      g(
        G(`tbAM|eyeHi|${a}|${s}`, () =>
          l0([
            F(b0(1, 10, 8), [-a * 0.32, s * 0.38, 0.03], null, [
              Math.min(0.03, a * 0.36),
              Math.min(0.032, s * 0.38),
              0.012,
            ]),
            ...(o ? [F(b0(1, 8, 6), [a * 0.36, -s * 0.4, 0.028], null, [0.014, 0.014, 0.01])] : []),
          ]),
        ),
        Kt(16777215),
        { outline: !1 },
      ),
    ),
    d.lid !== void 0 &&
      l.add(
        g(
          G(`tbAM|lid|${a}|${s}|${!!d.lash}`, () => {
            const i = [],
              c = o === 2 ? 6 : 3;
            for (let B = 0; B <= c; B++) {
              const Z = S0 * 0.08 + (B / c) * S0 * 0.84;
              i.push([Math.cos(Z) * a * 1.04, Math.sin(Z) * s * 0.98 - s * 0.04, 0.03]);
            }
            const R = [];
            for (let B = 0; B < i.length - 1; B++)
              R.push(o === 2 ? Ot(i[B], i[B + 1], 0.011, 5) : Qa(i[B], i[B + 1], 0.012, o ? 5 : 4));
            return (
              d.lash &&
                R.push(
                  z0(i[0], [1, 0.75, 0], 0.07, 0.014, 4),
                  ...(o ? [z0(i[1], [0.8, 1, 0], 0.05, 0.011, 4)] : []),
                ),
              l0(R)
            );
          }),
          Kt(d.lid),
          { outline: !1, scale: [d.flip ? -1 : 1, 1, 1] },
        ),
      ),
    e.add(l),
    l
  );
}
const ae = {
  rest: $0({
    SRX: -0.42,
    SRZ: 0.42,
    ERX: -1.25,
    SLX: -0.25,
    SLZ: 0.5,
    ELX: -1.45,
    BX: 0.02,
    HX: -0.06,
    TY: 0.12,
    HY: -0.1,
    TZ: 0.04,
  }),
  atk: [
    $0({
      SRX: -1,
      SRZ: 1.45,
      ERX: -0.75,
      TY: -0.65,
      HY: 0.4,
      BX: -0.08,
      BY: 0.06,
      SLX: -0.7,
      SLZ: 0.35,
      ELX: -1.2,
      TZ: -0.08,
    }),
    $0({
      SRX: -1.55,
      SRZ: -0.6,
      ERX: -0.08,
      TY: 0.7,
      HY: -0.5,
      BX: 0.3,
      BF: 0.24,
      BY: -0.06,
      SLX: 0.2,
      SLZ: 1,
      ELX: -0.7,
      TZ: 0.1,
    }),
  ],
  cast: $0({
    BX: 0.4,
    BF: 0.16,
    BY: -0.05,
    HX: -0.7,
    TX: 0.12,
    TY: 0,
    HY: 0,
    TZ: 0,
    SRX: 0.55,
    SLX: 0.55,
    SRZ: 0.95,
    SLZ: 0.95,
    ERX: -0.45,
    ELX: -0.45,
  }),
  castUp: [
    $0({
      BY: 0.3,
      BX: -0.22,
      BF: -0.06,
      HX: -0.32,
      TX: -0.06,
      TY: 0,
      HY: 0,
      TZ: 0,
      SRX: -2.85,
      SLX: -2.85,
      SRZ: 0.55,
      SLZ: 0.55,
      ERX: -0.35,
      ELX: -0.35,
    }),
    $0({
      BY: -0.14,
      BX: 0.62,
      BF: 0.38,
      HX: -0.1,
      TX: 0.14,
      TY: 0,
      HY: 0,
      TZ: 0,
      SRX: -1.25,
      SLX: -1.25,
      SRZ: 0.12,
      SLZ: 0.12,
      ERX: -0.08,
      ELX: -0.08,
    }),
  ],
  spin: $0({
    SRZ: 1.4,
    SLZ: 1.4,
    SRX: -0.25,
    SLX: -0.25,
    ERX: -0.1,
    ELX: -0.1,
    BY: 0.06,
    BX: 0.04,
    HX: 0,
    HY: 0,
    TY: 0,
    TZ: 0,
  }),
  dash: $0({
    BX: 0.62,
    BY: -0.17,
    BF: 0.6,
    HX: -0.75,
    TX: 0.12,
    TY: 0,
    HY: 0,
    TZ: 0,
    SRX: -1.35,
    SLX: -1.3,
    SRZ: 0.3,
    SLZ: 0.32,
    ERX: -0.12,
    ELX: -0.15,
  }),
  hit: $0({
    BX: -0.3,
    BF: -0.12,
    BY: -0.04,
    HX: -0.32,
    TX: -0.14,
    SRZ: 0.75,
    SLZ: 0.75,
    SRX: -0.5,
    SLX: -0.5,
    ERX: -1,
    ELX: -1,
  }),
};
ae.atk2 = [Q1(ae.atk[0]), Q1(ae.atk[1])];
ae.dead = $0(
  {
    BY: -0.36,
    BX: 1.18,
    BF: 0.18,
    BYAW: 0.1,
    BZ: 0.18,
    TX: 0.2,
    TY: 0.15,
    TZ: 0.08,
    HX: -0.45,
    HY: 0.5,
    HZ: 0.25,
    SRX: -2,
    SLX: -1.5,
    SRZ: 0.75,
    SLZ: 0.95,
    ERX: -0.25,
    ELX: -0.4,
  },
  M2,
);
ae.runPose = $0({
  SRX: 0.35,
  SLX: 0.35,
  SRZ: 0.55,
  SLZ: 0.55,
  ERX: -0.75,
  ELX: -0.75,
  TY: 0,
  HY: 0,
  HX: -0.2,
});
const j0 = 15,
  d1 = (e) => (e === 0 ? 0.36 : 0.17),
  c1 = (e) => 0.16 * (1 - 0.72 * Math.pow(e / (j0 - 1), 1.3)),
  xt = c1(0),
  ka = (() => {
    const e = [[0, 0]],
      t = [],
      n = (d) => {
        const l = d * Ne * 0.96,
          a = 0.36 + 0.17 * d;
        return [Math.sin(l) * a, -Math.cos(l) * a];
      };
    let r = n(0),
      h = 0;
    e.push(r);
    for (let d = 1; d < j0; d++) {
      let l = 0,
        a = r;
      for (; l < d1(d) && h < 1.2;) ((h += 5e-4), (a = n(h)), (l = Math.hypot(a[0] - r[0], a[1] - r[1])));
      (e.push(a), (r = a));
    }
    for (let d = 0; d < j0; d++) {
      const l = e[d + 1][0] - e[d][0],
        a = e[d + 1][1] - e[d][1];
      t.push(Math.atan2(-l, -a));
    }
    const u = t.map((d, l) => {
      if (!l) return d;
      let a = d - t[l - 1];
      for (; a > S0;) a -= Ne;
      for (; a < -S0;) a += Ne;
      return a;
    });
    return ((u[j0 - 2] -= 0.25), (u[j0 - 1] -= 0.4), u);
  })(),
  T2 = Array.from({ length: j0 }, (e, t) => (t === j0 - 2 ? 0.3 : t === j0 - 1 ? 0.55 : 0));
function x2(e) {
  const S = Cn({
      scale: 1.78,
      tw: 1,
      top: 13049966,
      skirt: { color: 13049966, bot: 0.37, len: 0.2 },
      arms: { upper: 13049966, shoulder: 13049966, forearm: 1548410, hand: 1548410, thick: 0.92 },
      face: { none: !0, skin: 1548410 },
      headGeo: () => G('tbAM|vpHead', () => F(b0(Vt, 24, 16), null, null, [1.08, 0.9, 0.98])),
    }),
    { M: f, torso: X, head: L, neck: p, rig: E, spinG: k } = S,
    A = Y0.LV,
    $ = f.t(1548410),
    i0 = f.t(745032),
    W = f.t(15981964),
    O = f.t(15974986);
  f.t(13049966);
  const m = [Vt * 1.08, Vt * 0.9, Vt * 0.98];
  (L.position.set(0, 0.42, 0.02),
    p.add(
      g(
        G('tbAM|vpNeck', () => F(Ft(0.1, 0.13, 0.3, 12), [0, 0.13, 0])),
        $,
        { outline: B0 },
      ),
    ),
    A &&
      p.add(
        g(
          G('tbAM|vpThroat', () => F(Ft(0.07, 0.09, 0.26, 10, !0), [0, 0.13, 0.05], null, [1, 1, 0.75])),
          W,
          { outline: !1 },
        ),
      ));
  const P = [0.3, 0.17, 0.235],
    v = [0, -0.11, 0.2];
  (L.add(
    g(
      G('tbAM|vpSnout', () => F(A ? b0(1, 18, 12) : b0(1, 14, 10), v, null, P)),
      $,
      { outline: B0 },
    ),
  ),
    L.add(
      g(
        G('tbAM|vpNostrils', () =>
          l0(
            [-1, 1].map((j) =>
              F(b0(0.022, 6, 4), ge(j * 0.07, -0.06, P, v, 0), [0, 0, j * 0.5], [1.3, 0.8, 0.6]),
            ),
          ),
        ),
        Kt(731680),
        { outline: !1 },
      ),
    ),
    L.add(
      g(
        G('tbAM|vpMouthIn', () => F(b0(1, 12, 8), [0, -0.2, 0.25], null, [0.2, 0.075, 0.16])),
        f.t(5903400),
        { outline: !1 },
      ),
    ));
  const U = pt(new D());
  (U.position.set(0, -0.17, 0.12),
    L.add(U),
    U.add(
      g(
        G('tbAM|vpChin', () => F(b0(1, 14, 9), [0, -0.075, 0.13], null, [0.235, 0.085, 0.17])),
        W,
        { outline: B0 },
      ),
    ),
    L.add(
      g(
        G('tbAM|vpSmile', () =>
          Me(
            [
              [-0.215, -0.13],
              [-0.16, -0.165],
              [-0.08, -0.183],
              [0, -0.187],
              [0.08, -0.183],
              [0.16, -0.165],
              [0.215, -0.13],
            ],
            P,
            v,
            0.011,
          ),
        ),
        Kt(731680),
        { outline: !1 },
      ),
    ),
    L.add(
      g(
        G('tbAM|vpFangs', () =>
          l0(
            [-1, 1].map((j) =>
              z0(ge(j * 0.085, -0.178, P, v, -0.004), [j * 0.08, -1, 0.25], 0.065, 0.017, 5),
            ),
          ),
        ),
        f.t(16776434),
        { outline: !1 },
      ),
    ));
  const M = pt(new D());
  (M.position.set(0, -0.2, 0.33),
    L.add(M),
    M.add(
      g(
        G('tbAM|vpTongue', () =>
          l0(
            A === 0
              ? [z0([0, 0, 0], [0, -0.13, 1], 0.2, 0.02, 4)]
              : [
                  Ot([0, 0, 0], [0, -0.02, 0.15], 0.014, 5),
                  z0([0, -0.02, 0.14], [-0.35, -0.1, 1], 0.08, 0.012, 4),
                  z0([0, -0.02, 0.14], [0.35, -0.1, 1], 0.08, 0.012, 4),
                ],
          ),
        ),
        f.t(14826074),
        { outline: !1 },
      ),
    ),
    (S.eyes = [-1, 1].map((j) =>
      Ja(L, m, [0, 0, 0], j * 0.185, 0.035, j * 0.24, {
        w: 0.088,
        h: 0.074,
        col: 16174890,
        slit: 1182214,
        lid: 731680,
        lash: !0,
        flip: j < 0,
      }),
    )),
    L.add(
      g(
        G('tbAM|vpBrows', () =>
          l0(
            [-1, 1].map((j) =>
              Me(
                [
                  [j * 0.1, 0.15],
                  [j * 0.19, 0.175],
                  [j * 0.28, 0.155],
                ],
                m,
                [0, 0, 0],
                0.012,
                0.006,
              ),
            ),
          ),
        ),
        Kt(731680),
        { outline: !1 },
      ),
    ),
    A &&
      L.add(
        g(
          G('tbAM|vpCrown', () =>
            l0(
              [
                [0, 0.62, 1.1],
                [-0.3, 0.75, 0.9],
                [0.3, 0.75, 0.9],
                [0, 0.95, 0.9],
                [-0.55, 0.5, 0.75],
                [0.55, 0.5, 0.75],
              ]
                .slice(0, A === 2 ? 6 : 4)
                .map(([j, m0, A0]) => {
                  const [_0, q0] = gn(j, m0, m, [0, 0, 0], 0.004);
                  return s1(At(1, 4, 1), _0, q0, S0 / 4, [0.05 * A0, 0.05 * A0, 0.012]);
                }),
            ),
          ),
          i0,
          { outline: !1 },
        ),
      ));
  {
    const [j, m0] = gn(0, 0.62, m, [0, 0, 0], 0.012);
    (A &&
      L.add(
        g(
          G('tbAM|vpJewelSet', () => s1(At(1, 6, 1), j, m0, 0, [0.062, 0.075, 0.02])),
          O,
          { outline: B0 },
        ),
      ),
      L.add(
        g(
          G('tbAM|vpJewel', () => s1(At(1, 6, 1), j, m0, 0, [0.034, 0.045, 0.026])),
          f.t(14826074),
          { outline: !1 },
        ),
      ));
  }
  const H = pt(new D());
  (H.position.set(0, 0.02, -0.02), L.add(H));
  const e0 = [0.58, 0.5, 0.17],
    D0 = [0, 0.03, -0.14];
  (H.add(
    g(
      G('tbAM|vpHood', () => F(b0(1, 22, 14), D0, null, e0)),
      $,
      { outline: zt },
    ),
  ),
    H.add(
      g(
        G('tbAM|vpHoodIn', () =>
          F(b0(1, 20, 10), [0, 0.03, -0.06], null, [e0[0] * 0.93, e0[1] * 0.93, 0.05]),
        ),
        W,
        { outline: !1 },
      ),
    ),
    H.add(
      g(
        G('tbAM|vpHoodRim', () =>
          F(ot(1, 0.035, 4, 30, 11), [0, 0.03, -0.1], null, [e0[0] * 0.985, e0[1] * 0.985, 1]),
        ),
        O,
        { outline: !1 },
      ),
    ),
    A &&
      H.add(
        g(
          G('tbAM|vpHoodBands', () =>
            l0(
              [-1, 1].flatMap((j) =>
                [0.62, 0.8]
                  .slice(0, A === 2 ? 2 : 1)
                  .map((m0) => F(kt(0.03, 0.34, 0.03), [j * e0[0] * m0, 0.02, -0.035], [0, 0, j * 0.2])),
              ),
            ),
          ),
          i0,
          { outline: !1 },
        ),
      ));
  const L0 = D0[2] - e0[2];
  (H.add(
    g(
      G('tbAM|vpHoodSeal', () =>
        l0([
          F(ot(0.13, 0.026, 4, 20, 10), [0, 0.1, L0 - 0.004]),
          F(At(1, 4, 1), [0, -0.13, L0 + 0.01], [S0 / 2, 0, 0], [0.07, 0.02, 0.09]),
        ]),
      ),
      O,
      { outline: !1 },
    ),
  ),
    A &&
      H.add(
        g(
          G('tbAM|vpHoodSealIn', () =>
            F(At(1, 4, 1), [0, 0.1, L0 - 0.004], [S0 / 2, 0, 0], [0.075, 0.02, 0.075]),
          ),
          f.t(1907236),
          { outline: !1 },
        ),
      ),
    A === 2 &&
      H.add(
        g(
          G('tbAM|vpHoodScales', () =>
            l0(
              [
                [-0.3, 0.25],
                [0.3, 0.25],
                [-0.36, -0.08],
                [0.36, -0.08],
                [-0.2, -0.3],
                [0.2, -0.3],
                [0, 0.36],
              ].map(([j, m0]) =>
                F(
                  At(1, 4, 1),
                  [j, m0 + 0.03, L0 + 0.03 * (1 - (j * j) / 0.2)],
                  [S0 / 2, 0, S0 / 4],
                  [0.045, 0.02, 0.045],
                ),
              ),
            ),
          ),
          i0,
          { outline: !1 },
        ),
      ),
    $n(S, 15974986, 0.05),
    X.add(g(Nn(1, A ? [0.3, 0.22, 0.14] : [0.26, 0.16], -0.45), O, { outline: !1 })),
    X.add(g(Pn(1, 0.04, 0.05, 1.45), f.t(1907236), { outline: B0 })));
  const x0 = he(0.04, 1) + 0.055;
  X.add(g(T1(0.075, 0.03), O, { pos: [0, 0.045, x0], outline: B0 }));
  const k0 = (j) =>
    G(`tbAM|snakeSign|${j}`, () =>
      l0([
        F(ot(j * 0.55, j * 0.16, 3, 12, 8), [0, 0, 0], null, [1, 1, 0.5]),
        F(b0(j * 0.24, 8, 6), [j * 0.55, j * 0.35, 0], null, [1.2, 0.9, 0.6]),
      ]),
    );
  (X.add(g(k0(0.07), $, { pos: [0, 0.045, x0 + 0.018], outline: !1 })),
    X.add(
      g(
        G('tbAM|vpBackSeal', () => qe(T1(0.12, 0.022), S0, 0.27, 1, 0.012)),
        O,
        { outline: B0 },
      ),
    ),
    X.add(
      g(
        G('tbAM|vpBackSealIn', () => qe(k0(0.11), S0, 0.27, 1, 0.03)),
        $,
        { outline: !1 },
      ),
    ),
    E.add(g(g1(0.37 * 1, -0.145, 0.022), O, { outline: !1 })),
    A === 2 && E.add(g(g1(0.345 * 1, -0.1, 0.012), f.t(9179984), { outline: !1 })));
  const C = pt(new D());
  (C.position.set(0, 0.03, -he(0.03, 1) - 0.03),
    E.add(C),
    A && C.add(g(vn(0.34, 0.07), f.t(1907236), { outline: B0 })));
  for (const [j, m0, A0] of [
    [S.shR, S.elR, -1],
    [S.shL, S.elL, 1],
  ])
    (A && j.add(g(Va(0.08, 0.014, 4, 16, 8), O, { pos: [0, -0.02, 0], rot: [S0 / 2, 0, 0] })),
      m0.add(
        g(
          G('tbAM|vpSleeve', () => F(new Q0(0.068, 0.11, 0.14, Pe(14, 5, 9), 1, !0), [0, -0.035, 0])),
          f.t(13049966, $1),
          { outline: B0 },
        ),
      ),
      m0.add(
        g(
          G('tbAM|vpCuff', () => F(ot(0.11, 0.016, 3, 16, 9), [0, -0.105, 0], [S0 / 2, 0, 0])),
          O,
          { outline: !1 },
        ),
      ),
      A &&
        m0.add(
          g(
            G('tbAM|vpBangle', () => F(ot(0.058, 0.014, 3, 12, 8), [0, -0.15, 0], [S0 / 2, 0, 0])),
            O,
            { outline: !1 },
          ),
        ),
      A === 2 &&
        m0.add(
          g(
            G('tbAM|vpArmScales', () =>
              l0(
                [0.6, 2.2, -1.6].map((_0) =>
                  s1(
                    At(1, 4, 1),
                    [Math.sin(_0) * 0.056, -0.125, Math.cos(_0) * 0.056],
                    [Math.sin(_0), 0, Math.cos(_0)],
                    S0 / 4,
                    [0.022, 0.022, 0.008],
                  ),
                ),
              ),
            ),
            i0,
            { outline: !1, scale: [A0, 1, 1] },
          ),
        ));
  const V = 0.25,
    f0 = G('tbAM|vpCrescent', () => {
      const j = new Qt(),
        m0 = Pe(14, 4, 7),
        A0 = 0.36,
        _0 = 0.8,
        q0 = (1 + A0 * A0 - _0 * _0) / (2 * A0),
        N0 = Math.sqrt(1 - q0 * q0),
        at = Math.atan2(N0, q0),
        U0 = Math.atan2(N0, q0 - A0);
      for (let ht = 0; ht <= m0; ht++) {
        const Dt = at + (ht / m0) * (Ne - 2 * at),
          ft = [Math.cos(Dt), Math.sin(Dt)];
        ht ? j.lineTo(ft[0] * V, ft[1] * V) : j.moveTo(ft[0] * V, ft[1] * V);
      }
      for (let ht = m0; ht >= 0; ht--) {
        const Dt = U0 + (ht / m0) * (Ne - 2 * U0);
        j.lineTo((A0 + Math.cos(Dt) * _0) * V, Math.sin(Dt) * _0 * V);
      }
      const Mt = new Jt(j, { depth: 0.016, bevelEnabled: !1, curveSegments: 1 });
      return (Mt.deleteAttribute('uv'), Mt.translate(V * 0.72, 0, -0.008), Mt);
    }),
    s0 = [],
    K0 = (1 + 0.36 * 0.36 - 0.64) / 0.72,
    tt = Math.sqrt(1 - K0 * K0);
  for (const [j, m0] of [
    [S.handR, -1],
    [S.handL, 1],
  ]) {
    const A0 = new D();
    (A0.position.set(0, -0.03, 0.02), A0.rotation.set(0, m0 * 0.35, 0), j.add(A0));
    const _0 = [m0, 1, 1];
    (A0.add(g(f0, f.t(15265525), { outline: B0, scale: _0 })),
      A &&
        A0.add(
          g(
            G('tbAM|vpEdge', () => {
              const N0 = [],
                at = A === 2 ? 7 : 4;
              for (let U0 = 0; U0 <= at; U0++) {
                const Mt = S0 * 0.62 + (U0 / at) * S0 * 0.76;
                N0.push(
                  F(
                    kt(0.03, 0.03, 0.026),
                    [(Math.cos(Mt) + 0.72) * V * 0.96, Math.sin(Mt) * V * 0.96, 0],
                    [0, 0, Mt + S0 / 4],
                  ),
                );
              }
              return l0(N0);
            }),
            f.t(9148326),
            { outline: !1, scale: _0 },
          ),
        ),
      A0.add(
        g(
          G('tbAM|vpGrip', () => F(Ft(0.03, 0.03, 0.17, 7), [0.015, 0, 0])),
          f.t(5902904),
          { outline: B0, scale: _0 },
        ),
      ),
      A0.add(
        g(
          G('tbAM|vpGuard', () =>
            l0([F(kt(0.06, 0.03, 0.05), [0.02, 0.1, 0]), F(kt(0.06, 0.03, 0.05), [0.02, -0.1, 0])]),
          ),
          O,
          { outline: !1, scale: _0 },
        ),
      ));
    const q0 = new R0();
    (q0.position.set(m0 * (K0 + 0.72) * V, -tt * V, 0), A0.add(q0), s0.push(q0));
  }
  const bt = 0.02,
    Xt = 0.6 + bt - xt,
    ct = pt(new D());
  (k.add(ct),
    ct.add(
      g(
        G('tbAM|vpCol', () => l0([F(Ft(0.2, xt, Xt, 14), [0, Xt / 2, 0]), F(b0(xt, 14, 8), [0, 0, 0])])),
        $,
        { outline: zt },
      ),
    ),
    ct.add(
      g(
        G('tbAM|vpColBelly', () =>
          F(new Q0(0.207, xt + 0.007, Xt, Pe(8, 4, 5), 1, !0, -0.95, 1.9), [0, Xt / 2, 0]),
        ),
        W,
        { outline: !1 },
      ),
    ),
    A &&
      ct.add(
        g(
          G('tbAM|vpScutes', () =>
            l0(
              [0.16, 0.36, 0.56, 0.76].slice(0, A === 2 ? 4 : 2).map((j) => {
                const m0 = xt + (0.2 - xt) * j;
                return F(kt(m0 * 1.05, 0.014, 0.02), [0, Xt * j, m0 + 0.004], null);
              }),
            ),
          ),
          f.t(13216078),
          { outline: !1 },
        ),
      ),
    A &&
      ct.add(
        g(
          G('tbAM|vpColBack', () =>
            l0(
              [0.25, 0.55, 0.82].slice(0, A === 2 ? 3 : 2).map((j) => {
                const m0 = xt + (0.2 - xt) * j;
                return s1(At(1, 4, 1), [0, Xt * j, -m0 - 0.004], [0, 0, -1], S0 / 4, [0.06, 0.06, 0.014]);
              }),
            ),
          ),
          i0,
          { outline: !1 },
        ),
      ));
  const Q = pt(new D());
  (Q.position.set(0, xt, 0), k.add(Q));
  const I0 = [];
  let P0 = Q;
  for (let j = 0; j < j0; j++) {
    const m0 = pt(new D());
    (j && m0.position.set(0, 0, -d1(j - 1)), P0.add(m0), I0.push(m0), (P0 = m0));
    const A0 = c1(j),
      _0 = d1(j),
      q0 = A0 - xt;
    m0.add(
      g(
        G(`tbAM|vpSeg|${j}`, () =>
          F(
            A === 2 ? Y0.pill(A0, _0, 12, 1) : Y0.pill(A0, _0, A ? 7 : 5, 0),
            [0, q0, -_0 / 2],
            [S0 / 2, 0, 0],
          ),
        ),
        $,
        { outline: j < 6 ? zt : B0 },
      ),
    );
    const N0 = A === 2 ? 2 : A && j % 2 ? 1 : 0;
    (N0 &&
      m0.add(
        g(
          G(`tbAM|vpDia|${j}`, () =>
            l0(
              Array.from({ length: N0 }, (at, U0) =>
                F(
                  At(1, 4, 1),
                  [0, q0 + A0 * 0.97, -_0 * (N0 === 2 ? 0.25 + U0 * 0.5 : 0.5)],
                  [0, S0 / 4, 0],
                  [A0 * 0.62, 0.02, A0 * 0.62],
                ),
              ),
            ),
          ),
          i0,
          { outline: !1 },
        ),
      ),
      A === 2 &&
        m0.add(
          g(
            G(`tbAM|vpDiaC|${j}`, () =>
              l0(
                [0.25, 0.75].map((at) =>
                  F(At(1, 4, 1), [0, q0 + A0 * 1, -_0 * at], [0, S0 / 4, 0], [A0 * 0.22, 0.02, A0 * 0.22]),
                ),
              ),
            ),
            O,
            { outline: !1 },
          ),
        ));
  }
  I0[j0 - 1].add(
    g(
      G('tbAM|vpTailTip', () =>
        z0([0, c1(j0 - 1) - xt, -d1(j0 - 1) + 0.01], [0, 0.15, -1], 0.13, c1(j0 - 1) * 0.95, 6),
      ),
      $,
      { outline: B0 },
    ),
  );
  const rt = new R0();
  (rt.position.set(0, c1(j0 - 1) - xt, -d1(j0 - 1) - 0.11), I0[j0 - 1].add(rt));
  const ut = new R0();
  (ut.position.set(0, -0.19, 0.42),
    L.add(ut),
    (S.anchors.weaponTip = s0[0]),
    (S.anchors.mouth = ut),
    (S.anchors.tail = rt));
  const Pt = new w0();
  let Et = 0;
  return (
    S.sec.push((j, m0) => {
      const A0 = j.P,
        _0 = j.time + j.seed,
        q0 = j.run,
        N0 = j.deadAmt,
        at = ue(j, ['spin']),
        U0 = ue(j, ['dash']),
        Mt = ue(j, ['cast']),
        ht = ue(j, ['castUp']),
        Dt = ue(j, ['attack', 'attack2']);
      Q.position.set(0, xt, A0[kn.BF] * 0.55);
      for (let v0 = 0; v0 < j0; v0++) {
        const I = v0 / (j0 - 1);
        let n0 =
            ka[v0] +
            Math.sin(_0 * 0.9 - v0 * 0.55) * 0.035 +
            (v0 >= j0 - 3 ? Math.sin(_0 * 2.6 - v0) * 0.22 : 0),
          y0 = T2[v0] + (v0 >= j0 - 2 ? Math.sin(_0 * 1.7) * 0.12 : 0);
        const we = v0 ? Math.sin(j.runPh - v0 * 0.75) * (0.3 + 0.32 * I) : Math.sin(j.runPh) * 0.25;
        ((n0 += (we - n0) * q0), (y0 += (0.02 * I - y0) * q0));
        const Nt = v0 ? Math.sin(_0 * 15 - v0 * 0.8) * 0.18 * I : 0;
        ((n0 += (Nt - n0) * U0), (y0 += (0 - y0) * U0));
        const Ge = v0 ? -0.14 + Math.sin(_0 * 11 - v0 * 0.6) * 0.1 : -0.3;
        ((n0 += (Ge - n0) * at),
          (y0 += ((v0 > 3 ? 0.04 : 0) - y0) * at),
          (n0 -= (v0 >= j0 - 3 ? 0.25 : 0.04) * ht),
          (y0 += (v0 >= j0 - 3 ? 0.25 : 0) * ht));
        const K1 = ka[v0] * (v0 === 1 ? 0.8 : 0.4) + Math.sin(v0 * 1.7) * 0.12;
        ((n0 += (K1 - n0) * N0), (y0 += (0 - y0) * N0), I0[v0].rotation.set(y0, n0, 0));
      }
      (E.updateMatrix(), Pt.set(0, bt, 0).applyMatrix4(E.matrix), Sn.copy(Q.position), ve.subVectors(Pt, Sn));
      const ft = ve.length();
      (ct.position.copy(Sn),
        ct.quaternion.setFromUnitVectors(qa, ve.multiplyScalar(1 / ft)),
        ct.scale.set(1, ft / Xt, 1));
      const t1 = Math.max(Mt, ht, Dt * 0.45, U0 * 0.7) * (1 - N0);
      ((Et += (t1 - Et) * (m0 > 0 ? 1 - Math.exp(-12 * m0) : 1)),
        H.scale.set(1 + Et * 0.28, 1 + Et * 0.12, 1),
        (U.rotation.x = Math.max(Mt * 0.75, ht * 0.5, U0 * 0.45, Dt * 0.25, N0 * 0.3)));
      const H1 = Math.max(0, Math.sin(_0 * 1.3)) ** 24,
        Z1 = Math.max(H1, Mt * 0.6) * (1 - N0);
      (M.scale.set(1, 1, 0.05 + Z1 * 0.95),
        (M.rotation.x = Math.sin(_0 * 30) * 0.12 * Z1),
        C.rotation.set(0.3 + q0 * 0.6 + Math.sin(_0 * 2.1) * 0.08, 0, Math.sin(_0 * 1.5) * 0.1));
    }),
    Fn(S, {
      styleObj: ae,
      radius: 1.05,
      holdR: !0,
      holdL: !0,
      runHz: 1.25,
      stride: 0,
      lean: 0.55,
      bob: 0.5,
      deadLift: 0,
      deadRot: 0,
      deadKeys: ae.dead,
      runPose: ae.runPose,
      pelvisY: 0.6,
      rest: ae.rest,
      opts: e,
      key: 'tbAM_viper',
      sphere: new xn(new w0(0, 1.3, -0.6), 5.4),
    })
  );
}
const X1 = {
  rest: $0({
    SRX: -0.7,
    SRZ: 0.62,
    ERX: -2.3,
    WR: 2.6,
    SLX: -0.7,
    SLZ: 0.62,
    ELX: -2.3,
    WL: 2.6,
    BX: 0.1,
    BY: -0.03,
    HX: -0.12,
    TX: 0.04,
    LRX: -0.22,
    LLX: 0.12,
    KR: 0.42,
    KL: 0.2,
    LRZ: 0.14,
    LLZ: 0.14,
  }),
  atk: [
    $0({
      SRX: -2.7,
      SRZ: 0.55,
      ERX: -1,
      WR: 1.7,
      TY: -0.5,
      HY: 0.35,
      BX: -0.08,
      SLX: -0.75,
      SLZ: 0.3,
      ELX: -1.9,
      WL: 2.5,
      LRX: 0.25,
      LLX: -0.3,
      KR: 0.2,
    }),
    $0({
      SRX: -0.8,
      SRZ: -0.35,
      ERX: -0.15,
      WR: 0.25,
      TY: 0.6,
      HY: -0.4,
      BX: 0.32,
      BF: 0.2,
      BY: -0.08,
      SLX: -0.4,
      SLZ: 0.45,
      ELX: -1.9,
      WL: 2.4,
      LRX: -0.75,
      KR: 0.75,
      LLX: 0.5,
      KL: 0.25,
    }),
  ],
  cast: $0({
    SRX: -1.55,
    SLX: -1.55,
    SRZ: -0.28,
    SLZ: -0.28,
    ERX: -0.12,
    ELX: -0.12,
    WR: 0.35,
    WL: 0.35,
    BX: 0.26,
    BY: -0.08,
    BF: 0.08,
    HX: -0.3,
    TX: 0.06,
    TY: 0,
    HY: 0,
    LRX: -0.6,
    KR: 0.75,
    LLX: 0.4,
    KL: 0.3,
    LRZ: 0.2,
    LLZ: 0.2,
  }),
  castUp: [
    $0({
      SRX: -2.95,
      SLX: -2.95,
      SRZ: 0.55,
      SLZ: 0.55,
      ERX: -0.3,
      ELX: -0.3,
      WR: 0.6,
      WL: 0.6,
      BX: 0.15,
      BY: -0.16,
      HX: -0.4,
      TY: 0,
      HY: 0,
      LRX: -0.75,
      LLX: -0.75,
      KR: 1.35,
      KL: 1.35,
      LRZ: 0.22,
      LLZ: 0.22,
    }),
    $0({
      SRX: -0.85,
      SLX: -0.85,
      SRZ: -0.15,
      SLZ: -0.15,
      ERX: -0.05,
      ELX: -0.05,
      WR: 0.15,
      WL: 0.15,
      BX: 0.55,
      BY: -0.12,
      BF: 0.3,
      HX: -0.25,
      TY: 0,
      HY: 0,
      LRX: -0.7,
      LLX: 0.45,
      KR: 0.9,
      KL: 0.35,
      LRZ: 0.2,
      LLZ: 0.2,
    }),
  ],
  spin: $0({
    SRZ: 1.45,
    SLZ: 1.45,
    SRX: -0.15,
    SLX: -0.15,
    ERX: -0.12,
    ELX: -0.12,
    WR: 0.2,
    WL: 0.2,
    BX: 0.06,
    HX: 0,
    HY: 0,
    TY: 0,
    LRZ: 0.24,
    LLZ: 0.24,
    KR: 0.45,
    KL: 0.45,
    LRX: -0.3,
    LLX: -0.3,
  }),
  dash: $0({
    BX: 0.6,
    BY: -0.12,
    BF: 0.25,
    HX: -0.55,
    TX: 0.1,
    TY: 0,
    HY: 0,
    SRX: -1.2,
    SLX: -1.2,
    SRZ: 0.45,
    SLZ: 0.45,
    ERX: -0.6,
    ELX: -0.6,
    WR: 1.2,
    WL: 1.2,
    LRX: -0.95,
    KR: 0.9,
    LLX: 0.85,
    KL: 0.35,
  }),
};
X1.atk2 = [Q1(X1.atk[0]), Q1(X1.atk[1])];
function A2(e) {
  const f = Cn({
      scale: 1.62,
      tw: 0.92,
      top: 5909148,
      skirt: { color: 5909148, bot: 0.36, len: 0.38 },
      arms: { upper: 5909148, shoulder: 5909148, forearm: 3948876, hand: 5223226, thick: 0.95 },
      face: { none: !0, skin: 5223226 },
      headGeo: () => G('tbAM|mtHead', () => H2(b0(Vt, 24, 16), 1)),
    }),
    { M: X, torso: L, head: p, neck: E, rig: k } = f,
    A = Y0.LV,
    $ = X.t(5223226),
    i0 = X.t(2914858);
  X.t(10475606);
  const W = X.t(15909450),
    O = X.t(3948876);
  (p.position.set(0, 0.5, 0.06),
    E.add(
      g(
        G('tbAM|mtNeck', () => l0([F(L1(0.075, 0.26, 10), [0, 0.2, 0.03], [0.12, 0, 0])])),
        $,
        { outline: B0 },
      ),
    ),
    A &&
      E.add(
        g(
          G('tbAM|mtNeckRings', () =>
            l0(
              [0.12, 0.25].map((C) =>
                F(ot(0.078, 0.013, 3, 12, 8), [0, C, 0.03 + C * 0.12], [S0 / 2 + 0.12, 0, 0]),
              ),
            ),
          ),
          i0,
          { outline: !1 },
        ),
      ));
  const m = [0.17, 0.21, 0.17],
    P = (C) => [C * 0.31, 0.12, 0.03];
  (p.add(
    g(
      G('tbAM|mtEyes', () => l0([-1, 1].map((C) => F(b0(1, 18, 12), P(C), [0, 0, C * 0.25], m)))),
      X.t(14282322),
      { outline: zt },
    ),
  ),
    (f.eyes = [-1, 1].map((C) => {
      const V = new D(),
        f0 = P(C),
        s0 = new w0(-C * 0.3, 0, 1).normalize();
      return (
        V.position.set(f0[0] + s0.x * m[0] * 0.98, f0[1] + s0.y * m[1] * 0.98, f0[2] + s0.z * m[2] * 0.98),
        V.quaternion.setFromUnitVectors(ja, s0),
        V.add(g(b0(1, 12, 9), Kt(1053706), { outline: !1, scale: [0.058, 0.078, 0.02] })),
        V.add(
          g(b0(1, 8, 6), Kt(16777215), {
            outline: !1,
            pos: [-0.02, 0.03, 0.016],
            scale: [0.018, 0.02, 0.008],
          }),
        ),
        p.add(V),
        V
      );
    })),
    p.add(
      g(
        G('tbAM|mtBrows', () =>
          l0([-1, 1].map((C) => Ot([C * 0.11, 0.2, 0.22], [C * 0.34, 0.36, 0.14], 0.028, 6))),
        ),
        Kt(1915410),
        { outline: !1 },
      ),
    ),
    p.add(
      g(
        G('tbAM|mtPlate', () => F(At(1, 6, 1), [0, 0.09, 0.305], [-0.3, 0, 0], [0.055, 0.07, 0.02])),
        W,
        { outline: B0 },
      ),
    ),
    A &&
      p.add(
        g(
          G('tbAM|mtOcelli', () =>
            l0(
              [
                [-0.05, 0.19],
                [0.05, 0.19],
                [0, 0.22],
              ].map(([C, V]) => F(b0(0.022, 6, 4), [C, V, 0.245])),
            ),
          ),
          X.t(15770156),
          { outline: !1 },
        ),
      ),
    p.add(
      g(
        G('tbAM|mtJaw', () =>
          l0(
            [-1, 1].flatMap((C) => [
              z0([C * 0.035, -0.33, 0.13], [-C * 0.6, -1, 0.4], 0.1, 0.026, 5),
              ...(A ? [Ot([C * 0.06, -0.29, 0.15], [C * 0.1, -0.41, 0.17], 0.012, 4)] : []),
            ]),
          ),
        ),
        X.t(7031332),
        { outline: B0 },
      ),
    ),
    p.add(
      g(
        G('tbAM|mtMouth', () => l0([Ot([-0.04, -0.27, 0.195], [0.04, -0.27, 0.195], 0.01, 4)])),
        Kt(1915410),
        { outline: !1 },
      ),
    ));
  const v = pt(new D());
  (v.position.set(0, 0.2, 0.15),
    p.add(v),
    v.add(
      g(
        G('tbAM|mtAntennae', () =>
          l0(
            [-1, 1].flatMap((C) => {
              const V = [
                  [C * 0.05, 0, 0],
                  [C * 0.12, 0.16, -0.06],
                  [C * 0.24, 0.27, -0.26],
                  [C * 0.36, 0.3, -0.52],
                  [C * 0.46, 0.25, -0.8],
                ],
                f0 = [];
              for (let s0 = 0; s0 < V.length - 1; s0++)
                f0.push(Ot(V[s0], V[s0 + 1], 0.016 - s0 * 0.002, 4, 0.014 - s0 * 0.002));
              return f0;
            }),
          ),
        ),
        i0,
        { outline: !1 },
      ),
    ),
    $n(f, 15909450, 0.05),
    L.add(g(Nn(0.92, A ? [0.31, 0.23, 0.15] : [0.27, 0.17], -0.45), W, { outline: !1 })),
    L.add(g(Pn(0.92, 0.04, 0.05, 1.45), X.t(1907236), { outline: B0 })));
  const U = he(0.04, 0.92) + 0.055;
  (L.add(g(T1(0.07, 0.03), W, { pos: [0, 0.045, U], outline: B0 })),
    L.add(
      g(
        G('tbAM|mtBuckleSign', () => F(ot(0.04, 0.012, 3, 10, 6), [0, 0, 0], null, [1, 1, 0.5])),
        X.t(2914858),
        { pos: [0, 0.045, U + 0.018], outline: !1 },
      ),
    ),
    k.add(g(g1(0.36 * 0.92, -0.325, 0.022), W, { outline: !1 })),
    A && k.add(g(g1(0.345 * 0.92, -0.28, 0.012), X.t(3873388), { outline: !1 })),
    k.add(
      g(
        G('tbAM|mtPlacket', () =>
          F(kt(0.035, 0.36, 0.014), [0, -0.15, he(0, 0.92) * 1.13 + 0.025], [-0.2, 0, 0]),
        ),
        W,
        { outline: !1 },
      ),
    ));
  const M = pt(new D());
  (M.position.set(0.17, 0.02, he(0.03, 0.92) - 0.02),
    (M.rotation.y = 0.55),
    L.add(M),
    M.add(g(vn(0.26, 0.06), X.t(1907236), { outline: B0 })));
  const H = (C, V, f0) =>
      G(`tbAM|mtLeaf|${f0}`, () => {
        const s0 = new Qt();
        (s0.moveTo(0, 0),
          s0.quadraticCurveTo(V * 1.15, -C * 0.18, V * 0.9, -C * 0.62),
          s0.quadraticCurveTo(V * 0.55, -C * 0.92, 0, -C),
          s0.quadraticCurveTo(-V * 0.35, -C * 0.7, -V * 0.25, -C * 0.3),
          s0.quadraticCurveTo(-V * 0.2, -C * 0.08, 0, 0));
        const K0 = new Jt(s0, { depth: 0.014, bevelEnabled: !1, curveSegments: Pe(5, 2, 3) });
        return (K0.deleteAttribute('uv'), K0.translate(0, 0, -0.007), K0);
      }),
    e0 = [],
    D0 = -he(0.42, 0.92);
  for (const C of [-1, 1]) {
    const V = pt(new D());
    (V.position.set(C * 0.04, 0.42, D0 - 0.01),
      L.add(V),
      A &&
        (V.add(g(H(0.7, 0.28, 'hind'), X.t(15770156, $1), { outline: B0, scale: [-C, 1, 1] })),
        V.add(
          g(
            G('tbAM|mtHindBands', () =>
              l0([0.3, 0.45].map((s0) => F(kt(0.2, 0.02, 0.018), [0.1, -s0 * 0.62 * 1.4, 0], [0, 0, -0.25]))),
            ),
            X.t(8010258),
            { outline: !1, scale: [-C, 1, 1] },
          ),
        )));
    const f0 = pt(new D());
    (f0.position.set(C * 0.05, 0.43, D0 - 0.035),
      L.add(f0),
      f0.add(g(H(0.88, 0.3, 'fore'), $, { outline: zt, scale: [-C, 1, 1] })),
      f0.add(
        g(
          G('tbAM|mtVein', () =>
            l0([
              Ot([0.02, -0.04, -0.008], [0.12, -0.52, -0.008], 0.012, 4),
              Ot([0.12, -0.52, -0.008], [0.05, -0.8, -0.008], 0.01, 4),
            ]),
          ),
          i0,
          { outline: !1, scale: [-C, 1, 1] },
        ),
      ),
      f0.add(
        g(
          G('tbAM|mtSpot', () => F(ot(0.05, 0.014, 3, 12, 8), [0.13, -0.32, -0.012])),
          W,
          { outline: !1, scale: [-C, 1, 1] },
        ),
      ),
      A === 2 &&
        f0.add(
          g(
            G('tbAM|mtSpotIn', () => F(y2(0.036), [0.13, -0.32, -0.012])),
            X.t(1907236, $1),
            { outline: !1, scale: [-C, 1, 1] },
          ),
        ),
      e0.push([f0, V, C]));
  }
  const L0 = G('tbAM|mtBlade', () => {
      const C = new Qt(),
        V = Y0.LV === 2;
      (C.moveTo(-0.035, 0.03),
        C.quadraticCurveTo(-0.06, -0.22, -0.035, -0.4),
        C.quadraticCurveTo(0, -0.53, 0.14, -0.58),
        C.quadraticCurveTo(0.09, -0.52, 0.065, -0.45),
        V &&
          (C.lineTo(0.05, -0.4),
          C.lineTo(0.075, -0.36),
          C.lineTo(0.045, -0.31),
          C.lineTo(0.07, -0.26),
          C.lineTo(0.04, -0.21),
          C.lineTo(0.06, -0.16)),
        C.quadraticCurveTo(0.03, -0.08, 0.035, 0.03));
      const f0 = new Jt(C, { depth: 0.024, bevelEnabled: !1, curveSegments: Pe(5, 2, 3) });
      return (f0.deleteAttribute('uv'), f0.translate(0, 0, -0.012), f0.rotateY(-S0 / 2), f0);
    }),
    x0 = [];
  for (const [C, V, f0, s0] of [
    [f.shR, f.elR, f.handR, -1],
    [f.shL, f.elL, f.handL, 1],
  ]) {
    (S1(V),
      S1(f0),
      A && C.add(g(Va(0.085, 0.015, 4, 16, 8), W, { pos: [0, -0.03, 0], rot: [S0 / 2, 0, 0] })),
      V.add(
        g(
          G('tbAM|mtSleeve', () => F(new Q0(0.075, 0.11, 0.1, Pe(14, 6, 9), 1, !0), [0, -0.01, 0])),
          X.t(5909148, $1),
          { outline: B0 },
        ),
      ),
      V.add(
        g(
          G('tbAM|mtCuff', () => F(ot(0.11, 0.016, 3, 16, 9), [0, -0.06, 0], [S0 / 2, 0, 0])),
          W,
          { outline: !1 },
        ),
      ),
      V.add(
        g(
          G('tbAM|mtSheath', () =>
            l0([
              F(Ft(0.092, 0.07, 0.26, 10), [0, -0.12, 0]),
              F(b0(0.072, 10, 6), [0, -0.25, 0], null, [1, 0.7, 1]),
            ]),
          ),
          O,
          { outline: zt },
        ),
      ),
      V.add(
        g(
          G('tbAM|mtSheathRims', () =>
            l0([
              F(ot(0.087, 0.014, 3, 12, 8), [0, -0.035, 0], [S0 / 2, 0, 0]),
              F(ot(0.076, 0.014, 3, 12, 8), [0, -0.225, 0], [S0 / 2, 0, 0]),
            ]),
          ),
          W,
          { outline: !1 },
        ),
      ),
      V.add(
        g(
          G('tbAM|mtSpines', () =>
            l0(
              [-0.08, -0.13, -0.18]
                .slice(0, A ? 3 : 2)
                .map((bt) => z0([0, bt, -0.072], [0, 0.35, -1], 0.08, 0.02, 4)),
            ),
          ),
          X.t(6976130),
          { outline: B0 },
        ),
      ),
      A &&
        V.add(
          g(
            G('tbAM|mtWrap', () => F(ot(0.074, 0.018, 3, 12, 8), [0, -0.255, 0], [S0 / 2, 0, 0])),
            X.t(15919314),
            { outline: !1 },
          ),
        ),
      (f0.position.y = -0.26));
    const K0 = pt(new D());
    (f0.add(K0),
      K0.add(g(L0, X.t(15265525), { outline: B0, scale: [1.3, 1.3, -1.3] })),
      K0.add(
        g(
          G('tbAM|mtBladeBack', () =>
            l0([
              Ot([-0.05, 0.04, 0], [-0.065, -0.29, 0], 0.03, 5),
              Ot([-0.065, -0.29, 0], [-0.045, -0.5, 0], 0.025, 5),
            ]).rotateY(-S0 / 2),
          ),
          X.t(6976130),
          { outline: !1, scale: [1.3, 1.3, -1.3] },
        ),
      ),
      K0.add(g(b0(0.05, 10, 6), W, { outline: B0 })));
    const tt = new R0();
    (tt.position.set(0, -0.58 * 1.3, -0.14 * 1.3), K0.add(tt), x0.push([K0, tt]));
  }
  for (const [C, V] of [
    [f.hipR, f.kneeR],
    [f.hipL, f.kneeL],
  ])
    (C.add(
      g(
        G('tbAM|mtThigh', () => F(L1(0.075, 0.12, 10), [0, -0.1, 0])),
        X.t(2761270),
        { outline: B0 },
      ),
    ),
      (V.position.y = -0.21),
      V.add(
        g(
          G('tbAM|mtShin', () =>
            l0([F(L1(0.045, 0.13, 8), [0, -0.09, 0]), z0([0, -0.06, -0.035], [0, 0.6, -1], 0.08, 0.02, 4)]),
          ),
          $,
          { outline: B0 },
        ),
      ),
      V.add(g(Tn(0.05, -0.165, 0.016), X.t(15919314), { outline: !1 })),
      V.add(
        g(
          G('tbAM|mtFoot', () => F(b0(0.07, 12, 8), [0, -0.225, 0.04], null, [0.9, 0.55, 1.45])),
          X.t(1907236),
          { outline: B0 },
        ),
      ),
      A &&
        V.add(
          g(
            G('tbAM|mtSole', () => F(kt(0.11, 0.022, 0.2), [0, -0.255, 0.045])),
            X.t(15721933),
            { outline: !1 },
          ),
        ));
  ((f.anchors.weaponTip = x0[0][1]), (f.anchors.scytheL = x0[1][1]));
  let k0 = 0;
  return (
    f.sec.push((C, V) => {
      const f0 = C.P,
        s0 = C.time + C.seed,
        K0 = C.run;
      ((x0[0][0].rotation.x = f0[kn.WR]), (x0[1][0].rotation.x = f0[kn.WL]));
      const tt =
        Math.max(ue(C, ['cast', 'castUp', 'spin']), ue(C, ['dash']) * 0.6, K0 * 0.18) * (1 - C.deadAmt);
      k0 += (tt - k0) * (V > 0 ? 1 - Math.exp(-12 * V) : 1);
      const bt = Math.sin(s0 * 26) * 0.05 * k0;
      for (const [Xt, ct, Q] of e0)
        (Xt.rotation.set(
          0.24 + k0 * 1.05 + K0 * 0.15 + Math.sin(s0 * 1.4) * 0.02,
          0,
          Q * (0.14 + k0 * 0.75 + bt),
        ),
          ct.rotation.set(0.2 + k0 * 0.95, 0, Q * (0.1 + k0 * 1.3 + bt * 1.5)));
      (v.rotation.set(Math.sin(s0 * 1.1) * 0.08 + K0 * 0.3, 0, Math.sin(s0 * 0.7) * 0.06),
        M.rotation.set(-0.1 - K0 * 0.6 + Math.sin(s0 * 2.1) * 0.08, 0.55, 0.1 + Math.sin(s0 * 1.5) * 0.08));
    }),
    Fn(f, {
      styleObj: X1,
      radius: 0.85,
      holdR: !0,
      holdL: !0,
      runHz: 1.45,
      stride: 0.8,
      lean: 1.4,
      bob: 1,
      deadLift: 0.28,
      pelvisY: 0.5,
      rest: X1.rest,
      opts: e,
      key: 'tbAM_mantis',
    })
  );
}
const y2 = (e) => Y0.circleG(e, 12);
function H2(e, t) {
  const n = e.clone(),
    r = n.attributes.position;
  for (let h = 0; h < r.count; h++) {
    const u = r.getX(h),
      d = r.getY(h),
      l = r.getZ(h),
      a = d / Vt,
      s = (a + 1) / 2;
    r.setXYZ(h, u * (0.42 + 0.66 * s) * t, d * (a < 0 ? 0.95 : 0.66) * t, l * (0.62 + 0.22 * s) * t);
  }
  return (n.computeVertexNormals(), n);
}
const Z2 = $0({
    SRX: -3,
    SRZ: 0.2,
    ERX: -0.35,
    WR: -0.35,
    SLX: -2.9,
    SLZ: 0,
    ELX: -0.55,
    HX: -0.45,
    BX: -0.22,
    TX: -0.1,
    BY: 0.06,
    LRZ: 0.22,
    LLZ: 0.22,
    LRX: 0.05,
    LLX: -0.25,
    KL: 0.3,
  }),
  K2 = $0({
    SRX: -1,
    SRZ: -0.05,
    ERX: -0.02,
    WR: 2.05,
    SLX: -0.95,
    SLZ: -0.3,
    ELX: -0.2,
    HX: 0.1,
    BX: 0.6,
    TX: 0.16,
    BY: -0.17,
    LRX: -0.55,
    LLX: -0.55,
    KR: 0.85,
    KL: 0.85,
    LRZ: 0.36,
    LLZ: 0.36,
  }),
  ga = {
    rest: $0({
      SRX: -0.55,
      SRZ: 0.28,
      ERX: -0.75,
      WR: -0.12,
      SLX: 0.05,
      SLZ: 0.32,
      ELX: -0.35,
      BX: 0.16,
      TX: 0.08,
      HX: -0.32,
      BY: -0.03,
      LRZ: 0.2,
      LLZ: 0.2,
      KR: 0.3,
      KL: 0.3,
      LRX: -0.2,
      LLX: -0.15,
    }),
    atk: [
      $0({
        SRX: -2.75,
        SRZ: 0.35,
        ERX: -0.45,
        WR: -0.55,
        TY: -0.45,
        HY: 0.3,
        BX: -0.1,
        SLX: -0.4,
        SLZ: 0.6,
        ELX: -0.6,
        LRX: 0.25,
        LLX: -0.3,
      }),
      $0({
        SRX: -0.95,
        SRZ: -0.1,
        ERX: -0.08,
        WR: 1.95,
        TY: 0.45,
        HY: -0.3,
        BX: 0.4,
        BF: 0.18,
        BY: -0.1,
        SLX: 0.3,
        SLZ: 0.55,
        ELX: -0.3,
        LRX: -0.6,
        KR: 0.7,
        LLX: 0.45,
        KL: 0.3,
      }),
    ],
    atk2: [B2, k2],
    cast: $0({
      SRX: -0.85,
      SLX: -0.95,
      SRZ: 0.02,
      SLZ: -0.2,
      ERX: -0.3,
      ELX: -0.45,
      WR: -0.4,
      BX: 0.28,
      BY: -0.15,
      TX: 0.12,
      HX: -0.45,
      TY: 0,
      HY: 0,
      LRX: -0.4,
      LLX: -0.4,
      KR: 0.8,
      KL: 0.8,
      LRZ: 0.38,
      LLZ: 0.38,
    }),
    castUp: [Z2, K2],
    spin: $0({
      SRZ: 1.35,
      SLZ: 1.45,
      SRX: -0.3,
      SLX: 0,
      ERX: -0.1,
      ELX: -0.1,
      WR: 1.57,
      BX: 0.08,
      BY: -0.04,
      HX: -0.1,
      HY: 0,
      TY: 0,
      LRZ: 0.3,
      LLZ: 0.3,
      KR: 0.4,
      KL: 0.4,
    }),
    dash: $0({
      BX: 0.5,
      BY: -0.1,
      BF: 0.25,
      HX: -0.45,
      TX: 0.12,
      SRX: -1.55,
      SLX: 0.7,
      SRZ: 0.12,
      SLZ: 0.45,
      ERX: -0.25,
      ELX: -0.5,
      WR: 0.95,
      LRX: -0.9,
      KR: 0.8,
      LLX: 0.85,
      KL: 0.35,
      TY: 0,
      HY: 0,
    }),
  };
function _2(e) {
  const f = Cn({
      scale: 2.2,
      tw: 1.62,
      top: 14828572,
      skirt: { color: 10825230, bot: 0.34, len: 0.15 },
      legs: { thigh: 2762032, shin: 2762032, foot: 4076080, thick: 1.55 },
      arms: { upper: 7041404, shoulder: 7041404, forearm: 7041404, hand: 4076080, thick: 1.7 },
      face: { none: !0, skin: 7041404 },
      headGeo: () => G('tbAM|apHead', () => F(b0(Vt, 26, 18), [0, 0, -0.05], null, [0.92, 0.82, 0.84])),
    }),
    { M: X, torso: L, head: p, rig: E } = f,
    k = Y0.LV,
    A = X.t(7041404),
    $ = X.t(4869977),
    i0 = X.t(15001320),
    W = X.t(13589060),
    O = X.t(15909450),
    m = X.t(4076080);
  (p.position.set(0, 0.33, 0.07), p.scale.setScalar(1.06));
  const P = [0.33, 0.31, 0.21],
    v = [0, -0.04, 0.25];
  p.add(
    g(
      G('tbAM|apFace', () => F(b0(1, 20, 14), v, null, P)),
      W,
      { outline: B0 },
    ),
  );
  const U = [0.22, 0.135, 0.15],
    M = [0, -0.18, 0.37];
  (p.add(
    g(
      G('tbAM|apMuzzle', () => F(b0(1, 16, 10), M, null, U)),
      W,
      { outline: B0 },
    ),
  ),
    (f.eyes = [-1, 1].map((Q) =>
      Ja(p, P, v, Q * 0.12, 0.02, Q * 0.08, {
        w: 0.068,
        h: 0.074,
        col: 1707016,
        iris: 15770656,
        irisW: 0.72,
        irisH: 0.52,
        lift: -0.006,
      }),
    )),
    p.add(
      g(
        G('tbAM|apNose', () =>
          l0([
            F(b0(1, 10, 8), ge(0, -0.1, U, M, -0.01), null, [0.085, 0.045, 0.05]),
            ...[-1, 1].map((Q) => F(b0(0.018, 6, 4), ge(Q * 0.03, -0.12, U, M, 0), null, [1.2, 0.8, 0.6])),
          ]),
        ),
        X.t(9319206),
        { outline: !1 },
      ),
    ),
    p.add(
      g(
        G('tbAM|apGrin', () =>
          Me(
            [
              [-0.15, -0.17],
              [-0.11, -0.205],
              [-0.05, -0.222],
              [0, -0.225],
              [0.05, -0.222],
              [0.11, -0.205],
              [0.15, -0.17],
            ],
            U,
            M,
            0.013,
            0.002,
          ),
        ),
        Kt(2756106),
        { outline: !1 },
      ),
    ),
    p.add(
      g(
        G('tbAM|apTeeth', () =>
          Me(
            [
              [-0.09, -0.212],
              [-0.04, -0.226],
              [0, -0.228],
              [0.04, -0.226],
              [0.09, -0.212],
            ],
            U,
            M,
            0.017,
            -0.004,
          ),
        ),
        X.t(16775920),
        { outline: !1 },
      ),
    ),
    k &&
      p.add(
        g(
          G('tbAM|apWrinkles', () =>
            l0([
              ...[0.13, 0.17].slice(0, k === 2 ? 2 : 1).map((Q) =>
                Me(
                  [
                    [-0.09, Q],
                    [0, Q + 0.012],
                    [0.09, Q],
                  ],
                  P,
                  v,
                  0.007,
                  0.002,
                ),
              ),
              ...[-1, 1].map((Q) =>
                Me(
                  [
                    [Q * 0.2, -0],
                    [Q * 0.235, -0.04],
                  ],
                  P,
                  v,
                  0.007,
                  0.002,
                ),
              ),
            ]),
          ),
          X.t(9319206),
          { outline: !1 },
        ),
      ),
    k &&
      p.add(
        g(
          G('tbAM|apScar', () =>
            Me(
              [
                [0.07, 0.12],
                [0.12, 0.06],
                [0.15, 0.02],
              ],
              P,
              v,
              0.008,
              0.004,
            ),
          ),
          X.t(15774880),
          { outline: !1 },
        ),
      ),
    p.add(
      g(
        G('tbAM|apBrows', () =>
          l0(
            [-1, 1].flatMap((Q) => [
              F(b0(1, 10, 6), ge(Q * 0.125, 0.125, P, v, 0.012), [0, 0, Q * 0.22], [0.115, 0.045, 0.055]),
              z0(ge(Q * 0.21, 0.13, P, v, -0.01), [Q * 0.9, 0.35, -0.45], 0.15, 0.045, 5),
            ]),
          ),
        ),
        i0,
        { outline: B0 },
      ),
    ),
    p.add(
      g(
        G('tbAM|apBeard', () =>
          l0([
            z0([0, -0.27, 0.3], [0, -1, 0.25], 0.26, 0.11, 7),
            z0([-0.08, -0.25, 0.28], [-0.25, -1, 0.2], 0.2, 0.08, 6),
            z0([0.08, -0.25, 0.28], [0.25, -1, 0.2], 0.2, 0.08, 6),
            ...[-1, 1].flatMap((Q) => [
              z0([Q * 0.29, -0.12, 0.17], [Q * 0.7, -0.65, -0.1], 0.2, 0.1, 6),
              z0([Q * 0.31, 0, 0.13], [Q * 0.75, -0.25, -0.45], 0.17, 0.09, 6),
            ]),
          ]),
        ),
        i0,
        { outline: B0 },
      ),
    ),
    p.add(
      g(
        G('tbAM|apEars', () =>
          l0(
            [-1, 1].map((Q) =>
              F(b0(0.065, 10, 6), [Q * 0.385, -0.02, -0.02], [0, 0, Q * 0.3], [0.5, 1, 0.85]),
            ),
          ),
        ),
        W,
        { outline: B0 },
      ),
    ),
    p.add(
      g(
        G('tbAM|apShag', () => {
          const Q = [],
            I0 = [
              [0.75, 0.55, 0.15],
              [-0.75, 0.55, 0.15],
              [1.35, 0.25, 0.16],
              [-1.35, 0.25, 0.16],
              [2.1, 0.35, 0.17],
              [-2.1, 0.35, 0.17],
              [S0, 0.3, 0.18],
              [2.6, -0.15, 0.16],
              [-2.6, -0.15, 0.16],
              [0.3, 0.85, 0.14],
              [-0.3, 0.85, 0.14],
              [1.9, -0.25, 0.15],
              [-1.9, -0.25, 0.15],
            ].slice(0, k === 2 ? 13 : k ? 9 : 6);
          for (const [P0, rt, ut] of I0) {
            const [Pt, Et] = gn(P0, rt, [Vt * 0.92, Vt * 0.82, Vt * 0.84], [0, 0, -0.05], -0.03);
            Q.push(z0(Pt, [Et[0] * 0.8, Et[1] * 0.8 - 0.45, Et[2] * 0.8 - 0.25], ut, 0.085, 5));
          }
          return l0(Q);
        }),
        A,
        { outline: B0 },
      ),
    ));
  const H = pt(new D());
  (H.position.set(0, 0.36, -0.08),
    p.add(H),
    H.add(
      g(
        G('tbAM|apTopknot', () =>
          l0([
            F(b0(0.11, 12, 8), [0, 0.07, -0.02], null, [1, 0.9, 1]),
            F(Ft(0.06, 0.08, 0.06, 10), [0, 0, 0]),
          ]),
        ),
        $,
        { outline: B0 },
      ),
    ),
    H.add(
      g(
        G('tbAM|apKnotCord', () =>
          l0([
            F(ot(0.075, 0.018, 3, 12, 8), [0, 0.015, -0.005], [S0 / 2, 0, 0]),
            F(kt(0.035, 0.16, 0.012), [0.03, -0.06, -0.08], [0.35, 0, -0.2]),
            F(kt(0.03, 0.13, 0.012), [-0.02, -0.05, -0.085], [0.35, 0, 0.25]),
          ]),
        ),
        X.t(13115434),
        { outline: !1 },
      ),
    ),
    H.add(
      g(
        G('tbAM|apKnotPin', () => Ot([-0.15, 0.08, -0.02], [0.15, 0.1, -0.02], 0.012, 5)),
        O,
        { outline: !1 },
      ),
    ),
    $n(f, 15909450, 0.06),
    L.add(g(Nn(1.62, k ? [0.32, 0.23, 0.14] : [0.27, 0.15], -0.5), O, { outline: !1 })),
    L.add(g(Pn(1.62, 0.03, 0.06, 1.55), X.t(1907232), { outline: B0 })));
  const e0 = (Q) =>
      G(`tbAM|flame|${Q}`, () =>
        l0([
          z0([0, -Q * 0.45, 0], [0, 1, 0], Q * 1.35, Q * 0.5, 6),
          z0([-Q * 0.32, -Q * 0.4, 0], [-0.45, 1, 0], Q * 0.85, Q * 0.3, 5),
          z0([Q * 0.32, -Q * 0.4, 0], [0.45, 1, 0], Q * 0.85, Q * 0.3, 5),
        ]).scale(1, 1, 0.3),
      ),
    D0 = he(0.03, 1.62) + 0.065;
  (L.add(g(T1(0.095, 0.035), O, { pos: [0, 0.035, D0], outline: B0 })),
    L.add(g(e0(0.06), X.t(14828572), { pos: [0, 0.035, D0 + 0.022], outline: !1 })),
    L.add(
      g(
        G('tbAM|apBackSeal', () => qe(T1(0.15, 0.022), S0, 0.24, 1.62, 0.012)),
        O,
        { outline: B0 },
      ),
    ),
    L.add(
      g(
        G('tbAM|apBackFlame', () => qe(e0(0.11), S0, 0.24, 1.62, 0.03)),
        X.t(10825230),
        { outline: !1 },
      ),
    ),
    E.add(g(g1(0.34 * 1.62, -0.1, 0.026), O, { outline: !1 })));
  const L0 = pt(new D());
  (L0.position.set(0.3, 0.02, he(0.03, 1.62) - 0.05),
    (L0.rotation.y = 0.75),
    L.add(L0),
    L0.add(g(vn(0.24, 0.085), X.t(1907232), { outline: B0 })),
    L.add(
      g(
        G('tbAM|apMane', () => {
          const Q = [],
            I0 = k === 2 ? 11 : k ? 8 : 6;
          for (let P0 = 0; P0 < I0; P0++) {
            const rt = S0 * 0.42 + (P0 / (I0 - 1)) * S0 * 1.16,
              ut = Math.sin(rt),
              Pt = Math.cos(rt),
              Et = R1(0.42, 1.62);
            Q.push(
              z0(
                [ut * Et * 0.85, 0.44, Pt * Et * k1 * 0.85],
                [ut * 0.9, -0.55, Pt * 0.9],
                0.24 + (P0 % 2) * 0.06,
                0.1,
                6,
              ),
            );
          }
          return (
            Q.push(
              F(b0(1, 16, 10), [0, 0.44, -0.04], null, [
                R1(0.44, 1.62) * 0.95,
                0.09,
                R1(0.44, 1.62) * k1 * 0.95,
              ]),
            ),
            l0(Q)
          );
        }),
        A,
        { outline: zt },
      ),
    ));
  const x0 = 0.33,
    k0 = 0.3;
  for (const [Q, I0, P0, rt] of [
    [f.shR, f.elR, f.handR, -1],
    [f.shL, f.elL, f.handL, 1],
  ])
    (S1(Q),
      S1(I0),
      S1(P0),
      (I0.position.y = -x0),
      (P0.position.y = -k0),
      Q.add(
        g(
          G('tbAM|apUpper', () =>
            l0([F(b0(0.14, 14, 10), [0, 0, 0]), F(L1(0.115, x0 - 0.06, 10), [0, -x0 / 2, 0])]),
          ),
          A,
          { outline: zt },
        ),
      ),
      Q.add(
        g(
          G('tbAM|apElbowTuft', () =>
            l0([
              z0([0, -x0 + 0.04, -0.06], [0, -0.6, -1], 0.13, 0.06, 5),
              ...(k ? [z0([0.05, -x0 + 0.12, -0.08], [0.4, -0.4, -1], 0.1, 0.05, 5)] : []),
            ]),
          ),
          $,
          { outline: B0, scale: [rt, 1, 1] },
        ),
      ),
      I0.add(
        g(
          G('tbAM|apFore', () => F(L1(0.105, k0 - 0.06, 10), [0, -k0 / 2 + 0.01, 0])),
          A,
          { outline: zt },
        ),
      ),
      I0.add(g(Tn(0.108, -k0 + 0.1, 0.024), X.t(15787730), { outline: !1 })),
      P0.add(
        g(
          G('tbAM|apHand', () =>
            l0([
              F(b0(0.115, 14, 10), [0, -0.03, 0.01], null, [1, 0.95, 1.1]),
              ...(k
                ? [-0.06, -0.02, 0.02, 0.06]
                    .slice(0, k === 2 ? 4 : 2)
                    .map((ut) => F(b0(0.035, 6, 4), [ut * (k === 2 ? 1 : 1.5), -0.1, 0.06]))
                : []),
            ]),
          ),
          m,
          { outline: zt },
        ),
      ));
  for (const Q of [f.kneeR, f.kneeL])
    (Q.add(g(Tn(0.075 * 1.55 + 0.004, -0.06, 0.024), X.t(15787730), { outline: !1 })),
      Q.add(
        g(
          G('tbAM|apToes', () =>
            l0(
              [-0.055, 0, 0.055].map((I0) =>
                F(k === 2 ? b0(0.034, 8, 6) : At(0.036, 5, 1), [I0, -0.15, 0.13], null, [1, 0.8, 0.9]),
              ),
            ),
          ),
          m,
          { outline: !1 },
        ),
      ));
  const C = new D();
  (f.handR.add(C), (f.weaponR = C));
  const V = pt(new D());
  (V.position.set(0, -0.03, 0.02), C.add(V));
  const f0 = 1.5,
    s0 = -0.5,
    K0 = (f0 + s0) / 2;
  (V.add(
    g(
      G('tbAM|apStaff', () => F(Ft(0.05, 0.05, f0 - s0 - 0.2, 10), [0, K0, 0])),
      X.t(4072984),
      { outline: B0 },
    ),
  ),
    V.add(
      g(
        G('tbAM|apCaps', () =>
          l0([
            F(Ft(0.068, 0.062, 0.24, 10), [0, f0 - 0.1, 0]),
            F(Ft(0.062, 0.068, 0.2, 10), [0, s0 + 0.08, 0]),
            F(b0(0.068, 10, 6), [0, f0 + 0.02, 0], null, [1, 0.6, 1]),
            F(b0(0.068, 10, 6), [0, s0 - 0.02, 0], null, [1, 0.6, 1]),
          ]),
        ),
        X.t(3816774),
        { outline: B0 },
      ),
    ),
    V.add(
      g(
        G('tbAM|apRings', () =>
          l0(
            [f0 - 0.23, f0 - 0.01, s0 + 0.19, s0 - 0, ...(k === 2 ? [0.25, 0.75] : [0.5])].map((Q) =>
              F(Ft(0.074, 0.074, 0.035, 10), [0, Q, 0]),
            ),
          ),
        ),
        O,
        { outline: !1 },
      ),
    ),
    k === 2 &&
      V.add(
        g(
          G('tbAM|apStuds', () =>
            l0(
              Array.from({ length: k === 2 ? 6 : 3 }, (Q, I0) => {
                const P0 = (I0 / (k === 2 ? 6 : 3)) * Ne;
                return F(b0(0.018, 6, 4), [Math.sin(P0) * 0.068, f0 - 0.12, Math.cos(P0) * 0.068]);
              }),
            ),
          ),
          X.t(6712440),
          { outline: !1 },
        ),
      ));
  const tt = pt(new D());
  (tt.position.set(0, f0 - 0.3, 0),
    V.add(tt),
    tt.add(
      g(
        G('tbAM|apRibbon', () =>
          l0([
            F(ot(0.058, 0.016, 3, 10, 6), [0, 0, 0], [S0 / 2, 0, 0]),
            F(kt(0.05, 0.24, 0.012), [0.03, -0.12, 0.05], [0.15, 0, -0.1]),
            F(kt(0.045, 0.2, 0.012), [-0.02, -0.1, 0.06], [0.2, 0, 0.15]),
          ]),
        ),
        X.t(13115434),
        { outline: !1 },
      ),
    ));
  const bt = new R0();
  (bt.position.set(0, f0 + 0.02, 0), V.add(bt));
  const Xt = new R0();
  (Xt.position.set(0, s0 - 0.02, 0), V.add(Xt), (f.anchors.weaponTip = bt), (f.anchors.staffBack = Xt));
  let ct = 0;
  return (
    f.sec.push((Q, I0) => {
      const P0 = Q.time + Q.seed,
        rt = Q.run,
        ut = ue(Q, ['spin']);
      (Q.act === 'spin' ? (ct += (I0 > 0 ? I0 : 0) * 26) : (ct *= 0.8),
        V.position.set(0, -0.03 - K0 * ut, 0.02),
        V.rotation.set(0, 0, ct * ut),
        H.rotation.set(Math.sin(P0 * 1.9) * 0.05 - rt * 0.15, 0, Math.sin(P0 * 1.3) * 0.06),
        tt.rotation.set(Math.sin(P0 * 2.3) * 0.25 + rt * 0.5, 0, Math.sin(P0 * 1.7) * 0.15),
        L0.rotation.set(
          -0.12 - rt * 0.5 + Math.sin(P0 * 1.9) * 0.07,
          0.75,
          0.08 + Math.sin(P0 * 1.4) * 0.06,
        ));
    }),
    Fn(f, {
      styleObj: ga,
      radius: 1.2,
      holdR: !0,
      runHz: 1.2,
      stride: 0.6,
      lean: 1.5,
      bob: 1.4,
      deadLift: 0.42,
      kMul: 0.9,
      waddle: 0.07,
      rest: ga.rest,
      opts: e,
      key: 'tbAM_monkey',
    })
  );
}
const Ta = { viper: x2, mantis: A2, monkey: _2 };
function Xn(e, t = {}) {
  return (Ta[e] || (e = 'viper'), m2(t), Ta[e](t));
}
const Ye = (e) => (t) => qo(e, t),
  wn = (e) => (t) => Cs(e, t),
  i1 = (e) => (t) => w2(e, t),
  G2 = {
    wolfBlade: Ye('wolfBlade'),
    quill: Ye('quill'),
    monkeyRogue: wn('monkeyRogue'),
    craneFencer: Ye('craneFencer'),
    mantis: wn('mantis'),
    croc: Ye('croc'),
    rhinoRam: Ye('rhinoRam'),
    boarPowder: Ye('boarPowder'),
    ramSage: wn('ramSage'),
    rhinoKing: i1('rhino'),
    leopardKing: i1('leopard'),
    craneSage: i1('crane'),
    peacockKing: i1('peacock'),
    leopardShade: i1('leopard'),
    kingViper: (e) => Xn('viper', e),
    kingMantis: (e) => Xn('mantis', e),
    kingMonkey: (e) => Xn('monkey', e),
  },
  D2 = 1.18;
function Y2(e, t) {
  const n = G2[e](t);
  return (t && t.elite && n.group.scale.setScalar(D2), n);
}
const xa = {
  wolfBlade: { sfx: 'slash' },
  quill: { sfx: 'monkey', sfx2: 'arrow' },
  monkeyRogue: { sfx: 'monkey', sfx2: 'slash' },
  craneFencer: { sfx: 'hawk', sfx2: 'arrow', fly: 2.6 },
  mantis: { sfx: 'stab', sfx2: 'slash' },
  croc: { sfx: 'gurgle', sfx2: 'slash' },
  rhinoRam: { sfx: 'boar', sfx2: 'slash' },
  boarPowder: {},
  ramSage: {},
  rhinoKing: { sfx: 'bearRoar', sfx2: 'slash', roar: 'bearRoar' },
  leopardKing: { sfx: 'tigerRoar', sfx2: 'slash', roar: 'tigerRoar' },
  craneSage: { sfx: 'hawk', sfx2: 'slash', roar: 'kingWake', qi: 'swordQi' },
  peacockKing: { sfx: 'swordQi', sfx2: 'slash', roar: 'kingWake', qi: 'pipa' },
  leopardShade: { sfx: 'tigerRoar', sfx2: 'slash' },
  kingViper: { sfx: 'serpentHiss', sfx2: 'slash', roar: 'kingWake', qi: 'serpentHiss' },
  kingMantis: { sfx: 'stab', sfx2: 'slash', roar: 'kingWake', qi: 'swordQi' },
  kingMonkey: { sfx: 'monkey', sfx2: 'slash', roar: 'kingWake', qi: 'pipa' },
};
for (const e in xa) xa[e].make = (t) => Y2(e, t);
eo({
  en: {
    'mob.wolfBlade': 'Wolf Sabre',
    'mob.quill': 'Quill Thrower',
    'mob.monkeyRogue': 'Monkey Rogue',
    'mob.craneFencer': 'Crane Fencer',
    'mob.mantis': 'Mantis Shade',
    'mob.croc': 'Crocodile Bruiser',
    'mob.rhinoRam': 'Rhino Ram',
    'mob.boarPowder': 'Powder Boar',
    'mob.ramSage': 'Ram Shaman',
    'mob.leopardShade': 'Apparition',
    'mob.rhinoKing': 'Iron Rhino King',
    'mob.rhinoKing.title': 'Warden-General of the Mountain',
    'mob.leopardKing': 'Leopard King',
    'mob.leopardKing.title': 'The Wind-Chasing Claw',
    'mob.craneSage': 'Crane Sword-Sage',
    'mob.craneSage.title': 'One Sword Among the Clouds',
    'mob.peacockKing': 'Peacock King',
    'mob.peacockKing.title': 'The Five-Coloured Divine Light',
    'mob.kingViper': 'Viper Matron',
    'mob.kingViper.title': 'Keeper of the East Camp',
    'mob.kingMantis': 'Mantis Grandmaster',
    'mob.kingMantis.title': 'Keeper of the South Camp',
    'mob.kingMonkey': 'Ape King',
    'mob.kingMonkey.title': 'Keeper of the South-East Camp',
    'kskill.venomBreath': 'Venom Breath — get behind her!',
    'kskill.tailCoil': 'Coiling Tail — mind the coils!',
    'kskill.twinScythes': 'Twin Scythes — stand between the cuts!',
    'kskill.bladeDance': 'Dance of Blades — mind the scythes!',
    'kskill.scytheWheel': 'Scythe Wheel — get to his feet!',
    'kskill.staffQuake': 'Staff Quake — dash through the rings!',
    'kskill.staffCross': 'Staff Cross — off the lines!',
    'kskill.thousandStaves': 'A Thousand Staves — keep moving!',
    'wave.boss.rhinoKing': 'The Iron Rhino King shakes the mountain',
    'wave.boss.leopardKing': 'The Leopard and the Crane come down together',
    'wave.boss.peacockKing': 'The Peacock King spreads his tail over Mount Changbai',
    'kskill.quake': 'Mountain-Shaking Step — dash through the waves!',
    'kskill.rockfall': 'Falling Crags — keep moving!',
    'kskill.ironShell': 'Iron Shell — break it before it bursts!',
    'kskill.ironShellBurst': 'The Shell Bursts — get to his feet!',
    'kskill.mirage': 'A Thousand Shadows — which one is he?',
    'kskill.thousandClaws': 'Thousand Claws — get behind him!',
    'kskill.clawWind': 'Claw Wind — stand between the cuts!',
    'kskill.featherRain': 'Rain of Feathers — keep moving!',
    'kskill.wingBlades': 'Wing Blades — stand between them!',
    'kskill.gale': 'White Gale — dash through the wind!',
    'kskill.swordRing': 'Ring of Swords — mind the blades!',
    'kskill.fiveLight': 'Five-Coloured Light — break the barrier!',
    'kskill.fiveLightBurst': 'The Light Bursts — get to his feet!',
    'kskill.kingsWheel': 'Wheel of the Wisdom King — get to his feet!',
    'kskill.fiveOrbs': 'Five Orbs — mind the orbs!',
    'kskill.lightBreath': 'Breath of Light — get behind him!',
    'kskill.tailBlades': 'Tail-Feather Blades — stand between them!',
    'kskill.plumeRain': 'Rain of Plumes — keep moving!',
    'kskill.lightWaves': 'Waves of Light — dash through them!',
    'toast.phase': '{name} changes his stance!',
    'toast.wardBreak': 'The barrier is broken — strike now!',
    'toast.wardHold': 'The barrier held — he draws strength from it!',
    'toast.elshift': '{name} takes the light of {el}',
    'toast.bond': '{name} fights alone now — and in fury!',
    'boss.ward': 'Barrier',
    'boss.open': 'Open!',
  },
  vi: {
    'mob.wolfBlade': 'Lang Đao Binh',
    'mob.quill': 'Nhím Phi Châm',
    'mob.monkeyRogue': 'Hầu Tặc',
    'mob.craneFencer': 'Hạc Kiếm Đồ',
    'mob.mantis': 'Đường Lang Ảnh',
    'mob.croc': 'Ngạc Chùy',
    'mob.rhinoRam': 'Tê Giáp Binh',
    'mob.boarPowder': 'Pháo Trư',
    'mob.ramSage': 'Dương Vu Sư',
    'mob.leopardShade': 'Ảo Ảnh',
    'mob.rhinoKing': 'Thiết Giáp Tê Vương',
    'mob.rhinoKing.title': 'Trấn sơn đại tướng',
    'mob.leopardKing': 'Kim Tiền Báo Vương',
    'mob.leopardKing.title': 'Truy Phong Trảo',
    'mob.craneSage': 'Bạch Hạc Kiếm Tiên',
    'mob.craneSage.title': 'Vân Trung Nhất Kiếm',
    'mob.peacockKing': 'Khổng Tước Minh Vương',
    'mob.peacockKing.title': 'Ngũ Sắc Thần Quang',
    'mob.kingViper': 'Thanh Lân Xà Mẫu',
    'mob.kingViper.title': 'Trấn giữ trại đông',
    'mob.kingMantis': 'Thiết Tý Đường Lang',
    'mob.kingMantis.title': 'Trấn giữ trại nam',
    'mob.kingMonkey': 'Thông Tý Viên Vương',
    'mob.kingMonkey.title': 'Trấn giữ trại đông nam',
    'kskill.venomBreath': 'Độc Tức — vòng ra sau lưng!',
    'kskill.tailCoil': 'Bàn Xà Vĩ — coi chừng vòng đuôi!',
    'kskill.twinScythes': 'Song Liêm — đứng giữa các đường chém!',
    'kskill.bladeDance': 'Liêm Vũ — coi chừng lưỡi liêm!',
    'kskill.scytheWheel': 'Liêm Luân — áp sát chân hắn!',
    'kskill.staffQuake': 'Chấn Địa Côn — lướt xuyên qua vòng chấn!',
    'kskill.staffCross': 'Thập Tự Côn — tránh các đường côn!',
    'kskill.thousandStaves': 'Thiên Quân Bổng — đừng đứng yên!',
    'wave.boss.rhinoKing': 'Thiết Giáp Tê Vương rung chuyển cả ngọn núi',
    'wave.boss.leopardKing': 'Báo Vương và Hạc Tiên cùng xuống núi',
    'wave.boss.peacockKing': 'Khổng Tước Minh Vương xòe đuôi phủ bóng Trường Bạch',
    'kskill.quake': 'Chấn Sơn Bộ — lướt xuyên qua sóng đất!',
    'kskill.rockfall': 'Lạc Thạch — đừng đứng yên!',
    'kskill.ironShell': 'Thiết Giáp Hộ Thể — phá giáp trước khi nó nổ!',
    'kskill.ironShellBurst': 'Thiết Giáp Phản Chấn — áp sát chân hắn!',
    'kskill.mirage': 'Thiên Ảnh Bộ — đâu mới là hắn?',
    'kskill.thousandClaws': 'Thiên Trảo — vòng ra sau lưng!',
    'kskill.clawWind': 'Trảo Phong — đứng giữa các đường trảo!',
    'kskill.featherRain': 'Vũ Tiễn — đừng đứng yên!',
    'kskill.wingBlades': 'Dực Nhận — đứng giữa các luồng!',
    'kskill.gale': 'Bạch Phong — lướt xuyên qua gió!',
    'kskill.swordRing': 'Kiếm Hoàn — coi chừng kiếm!',
    'kskill.fiveLight': 'Ngũ Sắc Thần Quang — phá màn sáng!',
    'kskill.fiveLightBurst': 'Thần Quang Bộc Phát — áp sát chân hắn!',
    'kskill.kingsWheel': 'Minh Vương Luân — áp sát chân hắn!',
    'kskill.fiveOrbs': 'Ngũ Châu Trận — coi chừng ngọc châu!',
    'kskill.lightBreath': 'Thần Quang Thổ Tức — vòng ra sau lưng!',
    'kskill.tailBlades': 'Vĩ Linh Nhận — đứng giữa các luồng!',
    'kskill.plumeRain': 'Linh Vũ — đừng đứng yên!',
    'kskill.lightWaves': 'Quang Lãng — lướt xuyên qua sóng sáng!',
    'toast.phase': '{name} đổi thế!',
    'toast.wardBreak': 'Màn chắn đã vỡ — đánh ngay!',
    'toast.wardHold': 'Màn chắn còn nguyên — hắn hồi sức!',
    'toast.elshift': '{name} nhận lấy ánh sáng hành {el}',
    'toast.bond': '{name} còn lại một mình — và nổi giận!',
    'boss.ward': 'Màn chắn',
    'boss.open': 'Sơ hở!',
  },
});
export { xa as B };
