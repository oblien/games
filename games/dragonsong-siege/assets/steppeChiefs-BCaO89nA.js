import {
  as as X0,
  V as h0,
  G as B,
  D as Q0,
  i as Qt,
  E as $t,
  C as ce,
  m as he,
} from './three.module-DmVVhVvg.js';
import { K as b0 } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    begin: ue,
    buildBiped: Le,
    finish: ot,
    geo: e,
    merged: r,
    xf: n,
    part: t,
    sph: g,
    cyl: v,
    capsule: fe,
    boxG: n0,
    coneAt: y,
    rodBetween: c0,
    torusRaw: z,
    ringG: pe,
    gem: Wt,
    sg: nt,
    revolve: Tt,
    K: C,
    mirror: Xn,
    basic: C0,
    J: H,
    outlineThin: T,
    outlineMed: a0,
    onSurf: Re,
    onTorso: Xe,
    torsoR: Yt,
    torsoStripGeo: Se,
    hornGeo: B0,
    featherGeo: A0,
    furRollGeo: z0,
    capeletGeo: me,
    sphPart: Bt,
    smooth: s0,
    CI: d0,
    TORSO_SZ: Z0,
    HEAD_R: ft,
    SPIN: te,
    DASH: ee,
    HIT: Sn,
    DEAD: mn,
    BOW_W: gn,
    BOW_S: Mn,
    SP_W: ge,
    SP_S: Me,
    BL_W: Cn,
    BL_S: bn,
    BL2_W: Ce,
    BL2_S: be,
    CAST: wn,
  } = b0,
  p = Math.PI,
  o0 = p * 2,
  ne = 0.92,
  ae = 0.96,
  En = {
    id: 'steppe',
    letter: 'B',
    name: { en: 'The Wild Steppe', vi: 'Thảo Nguyên' },
    pitch: {
      en: 'Clans of hunters riding to war: bright deel robes of crimson, turquoise and deep green with contrasting sashes, white and grey fur, felt and leather, bone, feather and antler trophies, ribbons on lances and bridles. Open faces, braids and fur hats: every captain has his own colour and his own trophy.',
      vi: 'Các thị tộc thợ săn lên ngựa ra trận: áo deel rực rỡ đỏ thắm, ngọc lam, xanh lục thẫm thắt đai màu tương phản, lông thú trắng và xám, nỉ và da thuộc, chiến tích bằng xương, lông vũ và gạc hươu, dải lụa màu buộc trên giáo và dây cương. Mặt để trần, tóc tết, mũ lông: mỗi viên tướng một sắc áo, một chiến tích riêng.',
    },
  },
  Tn = ['archer', 'falconer', 'lancer', 'shaman'],
  Bn = {
    archer: {
      en: 'Xạ Điêu Thần Tiễn, the Eagle-Shooting Archer: a lean hunter in a turquoise deel with a crimson sash and a white-fur hat crowned by one great eagle feather, his trophy. He draws a black horn recurve bow nearly as tall as himself, a full red quiver at his hip.',
      vi: 'Xạ Điêu Thần Tiễn: gã thợ săn dong dỏng trong áo deel ngọc lam thắt đai đỏ thắm, mũ lông trắng cắm một chiếc lông đại bàng lớn, chiến tích của hắn. Hắn giương cây cung sừng đen uốn ngược cao gần bằng người, bên hông là ống tên đỏ đầy ắp.',
    },
    falconer: {
      en: 'Kim Điêu Vương, Lord of the Golden Eagle: a broad bearded hunter in a deep-green deel under a mantle of feathers and grey wolf fur, a hooked hunting spear in his right hand and a great golden eagle, as big as his chest, on his thick leather glove.',
      vi: 'Kim Điêu Vương: gã thợ săn vạm vỡ râu rậm, áo deel xanh lục thẫm dưới tấm áo choàng lông vũ viền lông sói xám, tay phải cầm cây giáo săn có móc, trên chiếc găng da dày tay trái đậu một con đại bàng vàng to bằng nửa người hắn.',
    },
    lancer: {
      en: 'Thiết Kỵ Tiên Phong, the Iron-Horse Vanguard: a rider in crimson lacquered lamellar and a plumed pointed helmet on a stocky grey-white steppe horse in crimson barding with a bronze chamfron, a very long lance with a black-and-red horsehair tuft and a swallow-tailed pennant.',
      vi: 'Thiết Kỵ Tiên Phong: kỵ tướng khoác giáp lá sơn đỏ thắm, đội mũ trụ nhọn cắm tua đỏ, cưỡi con ngựa thảo nguyên trắng xám chắc nịch phủ giáp đỏ, mặt ngựa che tấm giáp đồng; cây trường thương rất dài treo tua lông ngựa đen đỏ và lá cờ đuôi nheo.',
    },
    shaman: {
      en: 'Lôi Cổ Tát Mãn, the Thunder-Drum Shaman: an indigo robe hung with white, blue and yellow ribbons, bronze mirrors and bells; an antler headdress whose fringe of black cords and teal beads hides his eyes; a great painted frame drum in his left hand and a curved beater in his right.',
      vi: 'Lôi Cổ Tát Mãn: áo choàng chàm treo đầy dải lụa trắng, lam, vàng, gương đồng và chuông nhỏ; mũ gạc hươu với tua dây đen kết hạt ngọc lam che kín đôi mắt; tay trái cầm chiếc trống khung lớn vẽ sấm sét, tay phải cầm dùi cong.',
    },
  },
  N0 = 14722940,
  P0 = 1774867,
  $0 = 2827041,
  we = 1511953,
  tt = 15986922,
  Gt = 9407624,
  Pt = 4864559,
  at = 15524550,
  j = 14857283,
  et = 12618298,
  At = 6109989,
  _t = 3810585,
  Zt = 3882566,
  vt = 14542058,
  xt = 5584420,
  I = 12592684,
  G0 = 8131610,
  R0 = 16052714,
  Ee = 2759190,
  l0 = (o, i, h) => o + (i - o) * h,
  Te = (o) => (o < 0 ? 0 : o > 1 ? 1 : o),
  t0 = (o, i, h = 0.12, f = 0.85) =>
    o.act === i ? s0(0, h, o.actT / o.actDur) * (1 - s0(f, 1, o.actT / o.actDur)) : 0,
  st = (o) => (o.act ? o.actT / o.actDur : 0);
function Y0(o, i, h, f = 0, X = 0, c = null) {
  const s = new X0();
  return (
    Re(s, i, h, f, X),
    c && s.scale.set(c[0], c[1], c[2]),
    s.updateMatrix(),
    o.clone().applyMatrix4(s.matrix)
  );
}
function kt(o, i, h, f, X = 0.006, c = null, s = 0) {
  const d = new X0();
  return (
    Xe(d, h, f, i, X),
    s && d.rotateX(s),
    c && d.scale.set(c[0], c[1], c[2]),
    d.updateMatrix(),
    o.clone().applyMatrix4(d.matrix)
  );
}
function u0(o, i, h, f = 0, X = 0.016) {
  return e('sC|strip|' + o, () => {
    const c = new Qt();
    (c.moveTo(-i / 2, 0),
      c.lineTo(i / 2, 0),
      c.lineTo(i / 2, -h),
      f && c.lineTo(0, -h + f),
      c.lineTo(-i / 2, -h),
      c.lineTo(-i / 2, 0));
    const s = new $t(c, { depth: X, bevelEnabled: !1, curveSegments: 1 });
    return (s.deleteAttribute('uv'), s.translate(0, 0, -X / 2), s);
  });
}
function zt(o, i, h, f) {
  return e('sC|braid|' + o, () => {
    const X = b0.LV,
      c = [],
      s = X === 2 ? 7 : X ? 5 : 3,
      d = new he(i.map((b) => new h0(b[0], b[1], b[2])));
    for (let b = 0; b < s; b++) {
      const O = b / (s - 1),
        M = d.getPointAt(O),
        m = h * (1 - 0.3 * O);
      c.push(n(Wt(1, X ? 6 : 4, X ? 2 : 1), [M.x, M.y, M.z], [0, 0, b % 2 ? 0.4 : -0.4], [m, m * 1.35, m]));
    }
    {
      const b = d.getPointAt(1);
      c.push(y([b.x, b.y - h * 0.6, b.z], [0, -1, 0], h * 2.2, h * 0.9, 5));
    }
    return r(c);
  });
}
new h0();
const pt = new h0(),
  Be = new h0(0, 1, 0);
function yt(o, i, h) {
  pt.subVectors(h, i);
  const f = Math.max(1e-4, pt.length());
  (o.position.addVectors(i, h).multiplyScalar(0.5),
    o.quaternion.setFromUnitVectors(Be, pt.multiplyScalar(1 / f)),
    o.scale.set(1, f, 1));
}
function Ze(o, i, h) {
  return e('sC|eFeather|' + o, () =>
    r([n(A0(i, h, 0.014), null), n(A0(i * 0.52, h * 1.02, 0.022), [-0.004, 0, 0])]),
  );
}
function it(o) {
  const i = b0.LV,
    h = Le({
      scale: o.S,
      tw: o.TW,
      top: o.robe,
      skirt: { color: o.robe, bot: o.skirtBot ?? 0.44, len: o.skirtLen ?? 0.3, jag: 0 },
      legs: o.noLegs
        ? null
        : { thigh: o.trousers ?? 2762547, shin: $0, foot: $0, sole: we, thick: o.legThick ?? 1.2 },
      arms: {
        upper: o.robe,
        shoulder: o.robe,
        forearm: o.sleeve ?? o.robe,
        hand: o.hand ?? N0,
        cuff: o.cuff,
        thick: o.armThick ?? 1.2,
      },
      face: o.face,
      headGeo: o.headGeo,
    }),
    { M: f, torso: X, rig: c, head: s } = h,
    d = o.TW;
  if (o.longLegs)
    for (const [m, x] of [
      [h.hipR, h.kneeR],
      [h.hipL, h.kneeL],
    ])
      ((x.position.y = -0.15 - o.longLegs),
        m.add(
          t(fe(0.085 * (o.legThick ?? 1.2), o.longLegs), f.t(o.trousers ?? 2762547), {
            pos: [0, -0.1 - o.longLegs / 2, 0],
          }),
        ));
  const b = o.trim ?? j;
  (X.add(
    t(
      Se(
        'sC|lapel' + o.key,
        d,
        [
          [
            [0.55, 0.47],
            [0.1, 0.42],
            [-0.4, 0.36],
            [-0.8, 0.27],
            [-1.15, 0.17],
          ],
          ...(i
            ? [
                [
                  [-0.55, 0.47],
                  [-0.25, 0.45],
                ],
              ]
            : []),
        ],
        0.06,
        0.012,
      ),
      f.t(b),
      { outline: !1 },
    ),
  ),
    X.add(
      t(pe(0.15, 0.03, 6, 18, 8), f.t(b), {
        pos: [0, 0.455, 0],
        rot: [p / 2 + 0.22, 0, 0],
        scale: [1, 0.92, 1],
      }),
    ),
    c.add(
      t(
        e('sC|hem|' + o.key, () =>
          n(
            z((o.skirtBot ?? 0.44) * d + 0.005, 0.03, 4, 24, 12),
            [0, 0.05 - (o.skirtLen ?? 0.3) + 0.02, 0],
            [p / 2, 0, 0],
            [1, Z0, 1],
          ),
        ),
        f.t(b),
        { outline: !1 },
      ),
    ));
  const O = o.sash ?? I;
  X.add(
    t(
      e('sC|sash|' + o.key, () =>
        n(z(Yt(0.03, d) + 0.012, 0.05, 5, 24, 12), [0, 0.03, 0], [p / 2, 0, 0], [1, Z0, 1]),
      ),
      f.t(O),
    ),
  );
  const M = H(new B());
  if (
    (M.position.set(0.24 * d, 0, 0.17 * d),
    (M.rotation.y = 0.75),
    c.add(M),
    M.add(
      t(
        e('sC|sashTails|' + o.key, () =>
          r([
            n(g(0.055, 8, 6), [0, 0, 0], null, [1.2, 0.85, 0.8]),
            n(u0('sashA', 0.07, 0.3, 0.035), [-0.03, -0.02, 0], [0, 0, 0.12]),
            n(u0('sashB', 0.06, 0.24, 0.03), [0.035, -0.02, 0.01], [0, 0, -0.14]),
          ]),
        ),
        f.t(O),
        { outline: T },
      ),
    ),
    !o.noLegs)
  )
    for (const m of [h.kneeR, h.kneeL])
      m.add(
        t(
          e('sC|toe', () => y([0, -0.145, 0.12], [0, 0.75, 1], 0.1, 0.04, 6)),
          f.t(o.toe ?? $0),
          { outline: i ? T : !1 },
        ),
      );
  return (
    o.moustache !== !1 &&
      s.add(
        t(
          e('sC|moust|' + (o.moustache ?? 'm'), () =>
            r(
              [-1, 1].flatMap((m) => [
                c0(Rt(m * 0.015, -0.135, 0.004), Rt(m * 0.1, -0.15, 0.004), 0.017, 5, 0.015),
                y(
                  Rt(m * 0.098, -0.15, 0),
                  [m * 0.25, -1, 0.15],
                  o.moustache === 'long' ? 0.17 : 0.09,
                  0.015,
                  5,
                ),
              ]),
            ),
          ),
          f.t(o.hairColor ?? P0),
          { outline: !1 },
        ),
      ),
    o.braids !== !1 &&
      (s.add(
        t(
          zt(
            'b' + (o.braidLen ?? 0.36),
            [
              [0.33, -0.12, -0.14],
              [0.38, -0.26, -0.1],
              [0.37, -0.4, -0.06],
              [0.35, -0.12 - (o.braidLen ?? 0.36), -0.04],
            ].map(([m, x, W]) => [m, x, W]),
            0.045,
          ),
          f.t(o.hairColor ?? P0),
          { outline: T },
        ),
      ),
      s.add(
        t(
          zt(
            'bR' + (o.braidLen ?? 0.36),
            [
              [-0.33, -0.12, -0.14],
              [-0.38, -0.26, -0.1],
              [-0.37, -0.4, -0.06],
              [-0.35, -0.12 - (o.braidLen ?? 0.36), -0.04],
            ],
            0.045,
          ),
          f.t(o.hairColor ?? P0),
          { outline: T },
        ),
      )),
    h.sec.push((m) => {
      const x = m.time + m.seed,
        W = m.run;
      M.rotation.set(
        -0.3 - W * 0.55 - t0(m, 'dash') * 0.5 + Math.sin(x * 1.9) * 0.07,
        0.75,
        0.05 + Math.sin(x * 1.4) * 0.08 + t0(m, 'spin') * 0.9,
      );
    }),
    h
  );
}
function Rt(o, i, h = 0) {
  const f = ft,
    X = ft * ne,
    c = ft * ae,
    s = Math.max(0, 1 - (o / f) ** 2 - (i / X) ** 2),
    d = c * Math.sqrt(s),
    b = new h0(o / (f * f), i / (X * X), d / (c * c)).normalize();
  return [o + b.x * h, i + b.y * h, d + b.z * h];
}
function se(o, i) {
  const { M: h, head: f } = o,
    X = new B();
  return (
    X.position.set(0, i.y ?? 0.16, i.z ?? -0.02),
    (X.rotation.x = i.tilt ?? -0.22),
    f.add(X),
    X.add(
      t(
        e('sC|hatCrown|' + i.key, () => n(Tt(i.prof, nt(18, 7, 11)), null, null, [1, 1, i.sz ?? 0.95])),
        h.t(i.crown),
        { outline: a0 },
      ),
    ),
    X.add(
      t(z0(i.R ?? 0.43, i.t ?? 0.075, !0, o0, 22), h.t(i.fur), { outline: T, scale: [1, 1, i.sz ?? 0.95] }),
    ),
    X
  );
}
const Nt = 1874594,
  xe = 1141362,
  ke = [
    [0, 0, 0],
    [0, 0.18, -0.04],
    [0, 0.39, -0.11],
    [0, 0.575, -0.18],
    [0, 0.69, -0.17],
    [0, 0.76, -0.09],
  ],
  It = 0.69,
  Xt = -0.17,
  St = 0.9,
  mt = C({
    TY: -0.8,
    HY: 0.72,
    HX: 0.02,
    SLX: -1.55,
    SLZ: 0.8,
    ELX: -0.02,
    WL: 0,
    SRX: -1.5,
    SRZ: -0.75,
    ERX: -2.2,
    BX: 0.02,
    LRX: 0.3,
    LLX: -0.35,
    LRZ: 0.2,
    LLZ: 0.22,
    KR: 0.1,
    KL: 0.15,
    X1: 1,
  }),
  Ut = C({
    TY: -0.8,
    HY: 0.72,
    SLX: -1.55,
    SLZ: 0.8,
    ELX: -0.02,
    WL: 0,
    SRX: -1.05,
    SRZ: 0.95,
    ERX: -0.55,
    BX: -0.02,
    LRX: 0.3,
    LLX: -0.35,
    LRZ: 0.2,
    LLZ: 0.22,
    X1: 0,
  }),
  ye = C({
    TY: -0.8,
    HY: 0.65,
    HX: -0.45,
    SLX: -2.35,
    SLZ: 0.7,
    ELX: -0.05,
    WL: -0.15,
    SRX: -2.2,
    SRZ: -0.5,
    ERX: -2,
    BX: -0.12,
    TX: -0.08,
    LRX: 0.35,
    LLX: -0.4,
    LRZ: 0.22,
    LLZ: 0.22,
    KR: 0.2,
    KL: 0.1,
    X1: 1,
  }),
  He = C({
    TY: -0.8,
    HY: 0.65,
    HX: -0.45,
    SLX: -2.35,
    SLZ: 0.7,
    ELX: -0.05,
    WL: -0.15,
    SRX: -1.9,
    SRZ: 0.9,
    ERX: -0.4,
    BX: -0.12,
    TX: -0.08,
    LRX: 0.35,
    LLX: -0.4,
    LRZ: 0.22,
    LLZ: 0.22,
    X1: 0,
  }),
  We = {
    atk: [mt, Ut],
    atk2: [
      C({ BY: -0.08, KR: 0.75, KL: 0.55, LRX: -0.35, LLX: 0.1 }, mt),
      C({ BY: -0.08, KR: 0.75, KL: 0.55, LRX: -0.35, LLX: 0.1 }, Ut),
    ],
    cast: C({ BY: -0.03, KR: 0.25, KL: 0.3, SRZ: -0.9, ERX: -2.3, HX: 0.06 }, mt),
    castUp: [ye, He],
    spin: C({ WL: 0, SLZ: 1.4, SLX: -0.2 }, te),
    dash: C({
      BY: 0.12,
      BX: -0.2,
      BF: -0.05,
      HX: 0.12,
      TX: -0.06,
      SLX: -1.2,
      SLZ: 0.5,
      ELX: -0.3,
      WL: 0.2,
      SRX: 0.5,
      SRZ: 0.5,
      ERX: -0.6,
      LRX: -1.1,
      KR: 1.5,
      LLX: -0.4,
      KL: 1.3,
    }),
  },
  Ye = C({
    SLX: -0.35,
    SLZ: 0.72,
    ELX: -1.15,
    WL: 0,
    SRX: 0.05,
    SRZ: 0.18,
    ERX: -0.3,
    HY: 0.08,
    TY: -0.06,
    LRZ: 0.06,
    LLZ: 0.08,
  });
function Ae(o) {
  const i = b0.LV,
    h = i === 2,
    f = 1.72,
    X = 1.08,
    c = it({
      key: 'ar',
      S: f,
      TW: X,
      robe: Nt,
      sleeve: Nt,
      trim: j,
      sash: I,
      trousers: 3158076,
      skirtBot: 0.38,
      skirtLen: 0.32,
      legThick: 1.1,
      armThick: 1.1,
      cuff: tt,
      longLegs: 0.05,
      braidLen: 0.38,
      face: {
        skin: N0,
        eyeColor: 1707786,
        iris: 5913114,
        eyeW: 0.07,
        eyeH: 0.074,
        eyeY: -0.03,
        brow: { color: P0, angle: 0.3, r: 0.018, len: 0.09, dy: 0.035 },
        mouth: 'flat',
      },
    }),
    { M: s, torso: d, head: b, rig: O } = c,
    M = se(c, {
      key: 'ar',
      crown: xe,
      fur: tt,
      R: 0.42,
      t: 0.085,
      y: 0.17,
      tilt: -0.16,
      prof: [
        [0.43, -0.02],
        [0.4, 0.1],
        [0.3, 0.25],
        [0.17, 0.42],
        [0.06, 0.56],
        [0, 0.6],
      ],
    });
  M.add(
    t(
      e('sC|arKnot', () =>
        r([n(g(0.055, 10, 8), [0, 0.6, 0]), y([0, 0.58, -0.02], [0, -0.5, -1], 0.24, 0.045, 6)]),
      ),
      s.t(I),
      { outline: T },
    ),
  );
  const m = H(new B());
  (m.position.set(0.24, 0.14, -0.1),
    m.rotation.set(-0.45, 0.25, -0.35),
    M.add(m),
    m.add(
      t(
        e('sC|arFeather', () =>
          A0(0.86, 0.22, 0.016)
            .clone()
            .rotateX(p / 2)
            .rotateZ(p / 2),
        ),
        s.t(3810840),
        { outline: T },
      ),
    ),
    m.add(
      t(
        e('sC|arFeatherW', () =>
          A0(0.4, 0.225, 0.026)
            .clone()
            .rotateX(p / 2)
            .rotateZ(p / 2),
        ),
        s.t(R0),
        { outline: !1 },
      ),
    ),
    i &&
      M.add(
        t(
          e('sC|arFeatherTie', () => n(g(0.045, 8, 6), [0.26, 0.14, -0.1])),
          s.t(I),
          { outline: !1 },
        ),
      ),
    d.add(
      t(z0(0.17, 0.06, !0, o0, 20), s.t(tt), { pos: [0, 0.445, 0], rot: [0.12, 0, 0], scale: [1, 1, 0.92] }),
    ),
    c.elL.add(t(v(0.075, 0.085, 0.12, 10), s.t(At), { pos: [0, -0.08, 0] })),
    h &&
      c.elL.add(
        t(
          e('sC|arBracerBands', () =>
            r([-0.04, -0.11].map((E) => n(z(0.084, 0.012, 3, 12, 6), [0, E, 0], [p / 2, 0, 0]))),
          ),
          s.t(j),
          { outline: !1 },
        ),
      ));
  const x = new B();
  (x.position.set(-0.3 * X, -0.02, -0.12),
    x.rotation.set(-0.35, 0.3, 0.18),
    O.add(x),
    x.add(
      t(
        e('sC|quiver', () =>
          r([n(v(0.1, 0.075, 0.5, 10), [0, 0, 0]), n(g(0.075, 8, 6), [0, -0.25, 0], null, [1, 0.6, 1])]),
        ),
        s.t(I),
        { outline: a0 },
      ),
    ),
    x.add(
      t(
        e('sC|quiverBands', () =>
          r([
            n(z(0.1, 0.018, 4, 12, 8), [0, 0.22, 0], [p / 2, 0, 0]),
            n(z(0.085, 0.014, 4, 12, 8), [0, -0.12, 0], [p / 2, 0, 0]),
          ]),
        ),
        s.t(j),
        { outline: !1 },
      ),
    ));
  const W = [
    [-0.04, 0.02, 0, 0.2],
    [0.04, -0.01, 0.1, -0.15],
    [0, -0.04, 0.05, 0.05],
    [-0.05, -0.05, 0.12, 0.3],
    [0.05, 0.04, 0.02, -0.3],
  ].slice(0, h ? 5 : i ? 4 : 3);
  (x.add(
    t(
      e('sC|quiverShafts', () =>
        r(W.map(([E, F, N, Y]) => c0([E, 0.22, F], [E + Y * 0.1, 0.34 + N, F], 0.009, 4))),
      ),
      s.t(xt),
      { outline: !1 },
    ),
  ),
    x.add(
      t(
        e('sC|quiverFletch', () =>
          r(
            W.map(([E, F, N, Y], P) => n(n0(0.06, 0.12, 0.012), [E + Y * 0.1, 0.36 + N, F], [0, P * 0.9, Y])),
          ),
        ),
        s.t(R0),
        { outline: !1 },
      ),
    ),
    i &&
      x.add(
        t(
          e('sC|quiverFletchD', () =>
            r(
              W.map(([E, F, N, Y], P) =>
                n(n0(0.062, 0.035, 0.014), [E + Y * 0.1, 0.39 + N, F], [0, P * 0.9, Y]),
              ),
            ),
          ),
          s.t(Ee),
          { outline: !1 },
        ),
      ));
  const D = new B();
  (c.handL.add(D), (c.weaponL = D));
  const U = e('sC|bow', () => {
      const E = (F) =>
        B0(
          ke.map(([N, Y, P]) => [N, F * Y, P]),
          0.05,
          0.024,
          i ? 7 : 5,
        );
      return r([...E(1), ...E(-1)]);
    }),
    Z = H(new B());
  ((Z.rotation.order = 'XZY'),
    D.add(Z),
    Z.add(t(U, s.t(2365974), { outline: a0 })),
    Z.add(
      t(
        e('sC|bowEars', () =>
          r([1, -1].map((E) => c0([0, E * 0.67, -0.178], [0, E * 0.78, -0.07], 0.026, 6, 0.018))),
        ),
        s.t(at),
        { outline: !1 },
      ),
    ),
    Z.add(
      t(
        e('sC|bowGrip', () =>
          r([
            n(v(0.04, 0.04, 0.16, 8), [0, 0, -0.005]),
            ...(i
              ? [
                  n(z(0.042, 0.012, 3, 10, 6), [0, 0.09, -0.008], [p / 2, 0, 0]),
                  n(z(0.042, 0.012, 3, 10, 6), [0, -0.09, -0.008], [p / 2, 0, 0]),
                ]
              : []),
          ]),
        ),
        s.t(I),
        { outline: !1 },
      ),
    ));
  const A = C0(15985880),
    J = H(new B()),
    Q = H(new B());
  (J.add(t(v(0.007, 0.007, 1, 4), A, { outline: !1 })),
    Q.add(t(v(0.007, 0.007, 1, 4), A, { outline: !1 })),
    Z.add(J, Q));
  const K = H(new B());
  (Z.add(K),
    K.add(
      t(
        e('sC|arArrow', () => r([c0([0, 0, -0.02], [0, 0, St - 0.08], 0.012, 5)])),
        s.t(xt),
        { outline: T, cast: !1 },
      ),
    ),
    K.add(
      t(
        e('sC|arHead', () => n(y([0, 0, St - 0.1], [0, 0, 1], 0.12, 0.035, 4), null, null, [1, 0.45, 1])),
        s.t(vt),
        { outline: T, cast: !1 },
      ),
    ),
    K.add(
      t(
        e('sC|arFletch', () =>
          r([n(n0(0.012, 0.06, 0.13), [0, 0.022, 0.06]), n(n0(0.012, 0.06, 0.13), [0, -0.022, 0.06])]),
        ),
        s.t(R0),
        { outline: !1, cast: !1 },
      ),
    ));
  const e0 = new X0();
  (e0.position.set(0, 0, St + 0.02), K.add(e0));
  const k = new X0();
  (Z.add(k), (c.anchors.weaponTip = e0), (c.anchors.arrow = e0), (c.anchors.bow = k));
  const a = new h0(0, It, Xt),
    R = new h0(0, -It, Xt),
    u = new h0(0, 0, Xt),
    w = new h0();
  let _ = 1;
  return (
    c.sec.push((E, F) => {
      const N = st(E),
        P =
          E.act === 'attack' || E.act === 'attack2' || E.act === 'cast' || E.act === 'castUp'
            ? 1 - s0(0.88, 1, N)
            : 0;
      ((_ = F > 0 ? _ + (1 - P - _) * (1 - Math.exp(-18 * F)) : 1 - P),
        Z.rotation.set(-0.22 * _, _ * p * 0.5, -0.28 * _ - 0.45 * (1 - _)));
      const L0 = Te(E.P[d0.X1]);
      (L0 > 0.001
        ? (c.handR.getWorldPosition(w),
          Z.worldToLocal(w),
          (w.x = 0),
          w.z > u.z && (w.z = u.z),
          (w.y = Math.max(-0.2, Math.min(0.2, w.y))),
          w.lerpVectors(u, w, L0))
        : w.copy(u),
        yt(J, a, w),
        yt(Q, w, R),
        K.position.copy(w));
      const f0 = L0 > 0.25 ? 1 : 0;
      K.scale.setScalar(f0 ? 1 : 1e-4);
      const i0 = E.time + E.seed;
      m.rotation.set(
        -0.45 - E.run * 0.35 + Math.sin(i0 * 2.3) * 0.05,
        0.25,
        -0.35 + Math.sin(i0 * 1.7) * 0.06,
      );
    }),
    (c.preBake = () => {
      K.scale.setScalar(1);
    }),
    ot(c, {
      styleObj: We,
      radius: 0.8,
      holdL: !0,
      holdR: !1,
      runHz: 1.45,
      stride: 0.8,
      lean: 0.8,
      kMul: 0.9,
      rest: Ye,
      opts: o,
      key: 'steppeC_archer',
    })
  );
}
const Vt = 1927738,
  _e = 1198632,
  gt = 14715428,
  Mt = 4860696,
  Ct = 2758670,
  ve = 13802036,
  Oe = 8016434,
  Ke = 2894382,
  qt = 15778362,
  j0 = C({
    SLX: -0.55,
    SLZ: 1.15,
    ELX: -1.45,
    WL: 0,
    SRX: -0.25,
    SRZ: 0.25,
    ERX: -0.7,
    WR: 0.1,
    HY: 0.12,
    TY: -0.05,
    LRZ: 0.08,
    LLZ: 0.1,
    BY: -0.01,
  }),
  De = { SLX: -0.25, SLZ: 0.3, ELX: -1.25 },
  Fe = {
    atk: [C({ SLX: -0.6, SLZ: 0.5, ELX: -1.5 }, ge), C({ SLX: -0.4, SLZ: 0.55, ELX: -1.4 }, Me)],
    atk2: [
      C({ SLX: -0.5, SLZ: 0.55, ELX: -1.5, WR: 1.4 }, Ce),
      C({ SLX: -0.5, SLZ: 0.6, ELX: -1.5, WR: 1.4 }, be),
    ],
    cast: C({
      SLX: -2.2,
      SLZ: 0.45,
      ELX: -0.55,
      WL: 0,
      SRX: -0.4,
      SRZ: 0.35,
      ERX: -0.8,
      WR: 0.4,
      HX: -0.3,
      TY: 0.1,
      BX: -0.06,
      BY: -0.03,
      KR: 0.2,
      KL: 0.2,
    }),
    castUp: [
      C({
        SRX: -2.7,
        SRZ: 0.35,
        ERX: -0.3,
        WR: -0.2,
        SLX: -2.4,
        SLZ: 0.6,
        ELX: -0.4,
        HX: -0.45,
        BX: -0.12,
        TX: -0.06,
        LRZ: 0.18,
        LLZ: 0.18,
      }),
      C({
        SRX: -1.1,
        SRZ: 0,
        ERX: -0.1,
        WR: 1.9,
        SLX: -1,
        SLZ: 0.6,
        ELX: -1.2,
        HX: -0.05,
        BX: 0.38,
        TX: 0.1,
        BY: -0.12,
        LRX: -0.4,
        LLX: -0.4,
        KR: 0.6,
        KL: 0.6,
        LRZ: 0.3,
        LLZ: 0.3,
      }),
    ],
    spin: C({ WR: 1.57, SLX: -0.4, SLZ: 1, ELX: -1.2 }, te),
    dash: C({ WR: 1.45, SRX: -1.2, SRZ: 0.1, ERX: -0.3, SLX: -0.5, SLZ: 0.6, ELX: -1.5 }, ee),
  };
function Ge(o, i, h) {
  const { M: f } = o,
    X = b0.LV,
    c = X === 2,
    s = H(new B());
  (i.add(s),
    s.add(
      t(
        e('sC|egBody', () =>
          r([
            n(g(1, 16, 12), [0, 0.2, -0.01], [0.22, 0, 0], [0.13, 0.18, 0.135]),
            n(g(1, 12, 8), [0, 0.3, 0.035], null, [0.105, 0.09, 0.1]),
          ]),
        ),
        f.t(Mt),
        { outline: a0 },
      ),
    ),
    s.add(
      t(
        e('sC|egLegs', () =>
          r([-1, 1].map((M) => n(g(1, 10, 8), [M * 0.055, 0.075, 0.03], null, [0.055, 0.07, 0.06]))),
        ),
        f.t(Oe),
        { outline: T },
      ),
    ),
    s.add(
      t(
        e('sC|egFeet', () =>
          r(
            [-1, 1].flatMap((M) => [
              n(v(0.018, 0.02, 0.05, 6), [M * 0.055, 0.025, 0.04]),
              ...(X
                ? [
                    y([M * 0.055, 0.01, 0.05], [0, -0.3, 1], 0.05, 0.016, 4),
                    y([M * 0.07, 0.01, 0.05], [0.5, -0.3, 1], 0.045, 0.014, 4),
                  ]
                : []),
            ]),
          ),
        ),
        f.t(qt),
        { outline: !1 },
      ),
    ),
    s.add(
      t(
        e('sC|egTail', () =>
          r(
            [-0.25, 0, 0.25]
              .slice(0, X ? 3 : 2)
              .map((M, m) =>
                n(A0(0.24, 0.1, 0.016), [0, 0.12, -0.1], [0, p / 2 + M * (X ? 1 : 0.5), -1.05 - m * 0.02]),
              ),
          ),
        ),
        f.t(Ct),
        { outline: T },
      ),
    ));
  const d = H(new B());
  (d.position.set(0, 0.36, 0.04),
    s.add(d),
    d.add(
      t(
        e('sC|egHead', () => r([n(g(0.085, 14, 10), [0, 0.02, 0], null, [1, 1, 1.15])])),
        f.t(ve),
        { outline: a0 },
      ),
    ),
    d.add(
      t(
        e('sC|egFace', () => n(g(0.07, 12, 8), [0, 0, 0.045], null, [1.05, 0.85, 0.8])),
        f.t(Mt),
        { outline: !1 },
      ),
    ),
    d.add(
      t(
        e('sC|egCere', () => n(g(0.03, 8, 6), [0, 0, 0.1], null, [1.1, 0.9, 1.1])),
        f.t(qt),
        { outline: !1 },
      ),
    ),
    d.add(
      t(
        e('sC|egBeak', () =>
          r([
            n(g(0.027, 8, 6), [0, -0.003, 0.125], null, [0.9, 0.95, 1.2]),
            y([0, 0.006, 0.142], [0, -1, 0.55], 0.06, 0.02, 5),
          ]),
        ),
        f.t(Ke),
        { outline: T },
      ),
    ),
    d.add(
      t(
        e('sC|egBrow', () =>
          r([-1, 1].map((M) => n(n0(0.06, 0.02, 0.035), [M * 0.045, 0.04, 0.07], [0.2, M * 0.5, -M * 0.35]))),
        ),
        f.t(Ct),
        { outline: !1 },
      ),
    ),
    d.add(
      t(
        e('sC|egEyes', () =>
          r([-1, 1].map((M) => n(g(0.018, 8, 6), [M * 0.058, 0.022, 0.065], null, [0.6, 1, 1]))),
        ),
        C0(15900704),
        { outline: !1 },
      ),
    ),
    X &&
      d.add(
        t(
          e('sC|egPupils', () =>
            r([-1, 1].map((M) => n(g(0.009, 6, 5), [M * 0.066, 0.022, 0.07], null, [0.6, 1, 1]))),
          ),
          C0(1181702),
          { outline: !1 },
        ),
      ));
  const b = [];
  for (const M of [-1, 1]) {
    const m = H(new B());
    (m.position.set(M * 0.1, 0.3, -0.02),
      s.add(m),
      m.add(
        t(
          e('sC|egWing' + M, () =>
            n(g(1, 12, 8), [M * 0.035, -0.1, -0.04], [0.3, 0, 0], [0.035, 0.19, 0.13]),
          ),
          f.t(Mt),
          { outline: T },
        ),
      ),
      m.add(
        t(
          e('sC|egPrim' + M, () =>
            r(
              [0, 1, 2, 3].slice(0, c ? 4 : 3).map((x) =>
                A0(0.27 - x * 0.015, 0.09, 0.016)
                  .clone()
                  .rotateZ(-p / 2)
                  .rotateX(0.25 + x * 0.22)
                  .translate(M * 0.035, -0.17, -0.06 - x * 0.02),
              ),
            ),
          ),
          f.t(Ct),
          { outline: X ? T : !1 },
        ),
      ),
      b.push(m));
  }
  const O = H(new B());
  return (
    O.position.set(-0.06, 0.06, 0.06),
    s.add(O),
    X &&
      O.add(
        t(
          e('sC|egRibbon', () =>
            r([
              n(u0('egRibA', 0.035, 0.2, 0.02), [0, 0, 0], [0, 0.3, 0.1]),
              n(u0('egRibB', 0.03, 0.15, 0.02), [0.02, 0, 0.01], [0, 0.3, -0.15]),
            ]),
          ),
          f.t(3126106),
          { outline: !1 },
        ),
      ),
    { body: s, hd: d, wings: b, rib: O }
  );
}
function Pe(o) {
  const i = b0.LV,
    h = i === 2,
    f = 1.86,
    X = 1.38,
    c = it({
      key: 'fc',
      S: f,
      TW: X,
      robe: Vt,
      sleeve: Vt,
      trim: gt,
      sash: gt,
      trousers: 3025446,
      skirtBot: 0.4,
      skirtLen: 0.32,
      legThick: 1.35,
      armThick: 1.45,
      hand: N0,
      moustache: 'long',
      braidLen: 0.3,
      face: {
        skin: N0,
        eyeColor: 1707786,
        iris: 4861974,
        eyeW: 0.068,
        eyeH: 0.066,
        eyeY: -0.025,
        brow: { color: 2760730, angle: 0.45, r: 0.024, len: 0.1, dy: 0.03 },
        mouth: 'none',
      },
    }),
    { M: s, torso: d, head: b, rig: O } = c;
  (b.add(
    t(
      e('sC|fcBeard', () =>
        r([
          n(g(1, 14, 10), [0, -0.27, 0.24], [0.4, 0, 0], [0.22, 0.15, 0.13]),
          y([0, -0.33, 0.27], [0, -1, 0.3], 0.18, 0.13, 7),
        ]),
      ),
      s.t(2760730),
      { outline: T },
    ),
  ),
    i &&
      b.add(
        t(
          e('sC|fcBeardGrey', () => y([0, -0.38, 0.3], [0, -1, 0.3], 0.13, 0.08, 6)),
          s.t(Gt),
          { outline: !1 },
        ),
      ));
  const M = se(c, {
    key: 'fc',
    crown: _e,
    fur: Pt,
    R: 0.44,
    t: 0.12,
    y: 0.15,
    tilt: -0.18,
    prof: [
      [0.42, 0],
      [0.4, 0.12],
      [0.33, 0.24],
      [0.2, 0.32],
      [0, 0.35],
    ],
  });
  (M.add(
    t(
      e('sC|fcHatKnob', () => r([n(g(0.07, 10, 8), [0, 0.35, 0]), n(v(0.03, 0.04, 0.06, 6), [0, 0.42, 0])])),
      s.t(gt),
      { outline: T },
    ),
  ),
    M.add(
      t(
        e('sC|fcHatFeathers', () =>
          r([-1, 1].map((k) => n(Ze('fc', 0.5, 0.13), [k * 0.1, 0.18, -0.36], [0, p / 2 + k * 0.25, 1.15]))),
        ),
        s.t(3810840),
        { outline: T },
      ),
    ),
    b.add(
      t(
        e('sC|fcFlaps', () =>
          r([-1, 1].map((k) => n(g(0.1, 8, 6), [k * 0.43, 0.02, -0.04], [0, 0, k * 0.25], [0.45, 1.25, 1]))),
        ),
        s.t(Pt),
        { outline: T },
      ),
    ),
    d.add(t(me(0.16, 0.48, 0.3, 0.06, 0.9), s.t(8354679), { pos: [0, 0.52, 0], outline: a0 })),
    i &&
      d.add(
        t(
          e('sC|fcFeatherTips', () => {
            const k = [],
              a = h ? 18 : 10;
            for (let R = 0; R < a; R++) {
              const u = (R / a) * o0,
                w = 0.46;
              k.push(
                y(
                  [Math.sin(u) * w, 0.25, Math.cos(u) * w * 0.9],
                  [Math.sin(u) * 0.35, -1, Math.cos(u) * 0.32],
                  0.1,
                  0.04,
                  4,
                ),
              );
            }
            return r(k);
          }),
          s.t(R0),
          { outline: !1 },
        ),
      ),
    d.add(
      t(z0(0.2, 0.09, !0, o0, 20), s.t(tt), { pos: [0, 0.46, 0], rot: [0.14, 0, 0], scale: [1, 1, 0.92] }),
    ),
    i &&
      d.add(
        t(
          e('sC|fcTeeth', () =>
            r(
              [-2, -1, 0, 1, 2].map((k) =>
                y(
                  [k * 0.06, 0.36 - Math.abs(k) * 0.01, Yt(0.36, X) * Z0 + 0.03],
                  [k * 0.1, -1, 0.15],
                  0.08,
                  0.02,
                  4,
                ),
              ),
            ),
          ),
          s.t(at),
          { outline: !1 },
        ),
      ),
    c.elL.add(t(v(0.11, 0.13, 0.16, 10), s.t(At), { pos: [0, -0.08, 0], outline: T })),
    c.elL.add(t(z0(0.115, 0.04, !0, o0, 12), s.t(Gt), { pos: [0, -0.005, 0], outline: !1 })),
    c.handL.add(t(g(0.12, 12, 10), s.t(_t), { scale: [1, 0.9, 1.05] })));
  const m = new B();
  (c.handR.add(m),
    (c.weaponR = m),
    m.add(
      t(
        e('sC|fcShaft', () =>
          r([n(v(0.026, 0.03, 1.85, 7), [0, 0.4, 0]), y([0, -0.52, 0], [0, -1, 0], 0.1, 0.03, 5)]),
        ),
        s.t(xt),
        { outline: T },
      ),
    ),
    m.add(
      t(
        e('sC|fcHead', () =>
          r([
            n(g(1, 10, 6), [0, 1.5, 0], null, [0.07, 0.2, 0.022]),
            y([0, 1.62, 0], [0, 1, 0], 0.12, 0.045, 4),
            n(v(0.035, 0.03, 0.08, 7), [0, 1.32, 0]),
            ...B0(
              [
                [0.03, 1.36, 0],
                [0.12, 1.4, 0],
                [0.18, 1.35, 0],
                [0.19, 1.26, 0],
              ],
              0.022,
              0.008,
              5,
            ),
          ]),
        ),
        s.t(vt),
        { outline: T },
      ),
    ));
  const x = H(new B());
  (x.position.set(0, 1.28, 0),
    m.add(x),
    x.add(
      t(
        e('sC|fcTuft', () =>
          r([
            n(u0('fcRibA', 0.05, 0.32, 0.03), [0, 0, 0.02], [0, 0.4, 0.15]),
            n(u0('fcRibB', 0.045, 0.26, 0.025), [0, 0, -0.02], [0, -0.5, -0.2]),
          ]),
        ),
        s.t(3126106),
        { outline: !1 },
      ),
    ),
    i &&
      x.add(
        t(
          e('sC|fcTuftW', () =>
            r(
              [0, 1, 2].map((k) =>
                y([0, 0, 0], [Math.sin(k * 2.1) * 0.35, -1, Math.cos(k * 2.1) * 0.35], 0.18, 0.035, 4),
              ),
            ),
          ),
          s.t(R0),
          { outline: !1 },
        ),
      ));
  const W = new X0();
  (W.position.set(0, 1.74, 0), m.add(W), (c.anchors.weaponTip = W));
  const D = new B();
  (c.handL.add(D), (c.weaponL = D));
  const U = new B();
  (U.position.set(0, 0.08, 0), U.scale.setScalar(1.5), D.add(U));
  const Z = Ge(c, U),
    A = new X0();
  (A.position.set(0, 0.2, 0), U.add(A), (c.anchors.bird = A));
  let J = !0;
  const Q = Float32Array.from(j0),
    K = { SLX: j0[d0.SLX], SLZ: j0[d0.SLZ], ELX: j0[d0.ELX] };
  (c.sec.push((k) => {
    const a = k.time + k.seed,
      R = k.run,
      u = t0(k, 'cast', 0.15, 0.9),
      w = t0(k, 'castUp', 0.12, 0.95),
      _ = t0(k, 'spin', 0.08, 0.9),
      E = t0(k, 'dash'),
      F = t0(k, 'hit', 0.1, 0.5),
      N = Math.max(u, w * 0.8, _ * 0.6, F * 0.7, R * 0.25, E * 0.5);
    (Z.body.scale.setScalar(J ? 1 : 1e-4),
      Z.body.rotation.set(
        Math.sin(a * 1.1) * 0.05 + R * 0.15 + E * 0.25,
        Math.sin(a * 0.7) * 0.12,
        Math.sin(a * 1.6) * 0.05,
      ),
      Z.hd.rotation.set(
        Math.sin(a * 0.9) * 0.1 - u * 0.25,
        Math.sin(a * 0.55) * 0.7 * (1 - u) + (Math.sin(a * 3.1) > 0.85 ? 0.3 : 0),
        Math.sin(a * 1.3) * 0.15,
      ));
    for (let Y = 0; Y < 2; Y++) {
      const P = Y ? 1 : -1,
        L0 = Z.wings[Y],
        f0 = Math.sin(a * 9 + Y) * 0.12 * N,
        i0 = P < 0 ? 0.6 : 1;
      L0.rotation.set(-0.2 * N, P * (P < 0 ? 0.7 : 0.35) * N, P * (0.05 + 1.3 * N * i0 + f0));
    }
    (Z.rib.rotation.set(0.2 + R * 0.7 + Math.sin(a * 2.3) * 0.15, 0, Math.sin(a * 1.9) * 0.2),
      x.rotation.set(Math.sin(a * 2.1) * 0.15 + R * 0.4, 0, Math.sin(a * 1.6) * 0.15));
  }),
    (c.preBake = () => {
      Z.body.scale.setScalar(1);
    }));
  const e0 = ot(c, {
    styleObj: Fe,
    radius: 0.95,
    holdL: !0,
    holdR: !0,
    runHz: 1.15,
    stride: 0.65,
    lean: 0.75,
    bob: 1.2,
    kMul: 0.85,
    rest: Q,
    opts: o,
    key: 'steppeC_falconer',
  });
  return (
    (e0.setBird = (k) => {
      J = !!k;
      const a = J ? K : De;
      ((Q[d0.SLX] = a.SLX), (Q[d0.SLZ] = a.SLZ), (Q[d0.ELX] = a.ELX));
    }),
    e0
  );
}
const ze = 15328735,
  Ne = 9407110,
  Ie = 6249047,
  Ue = 2235676,
  Ve = 1709588,
  qe = 15921128,
  J0 = 0.86,
  T0 = 1.3,
  je = 0.4 * T0,
  Ht = { LRX: -0.95, LLX: -0.95, LRZ: 1.12, LLZ: 1.12, KR: 0.95, KL: 0.95 },
  Je = C({
    ...Ht,
    SRX: -0.55,
    SRZ: 0.22,
    ERX: -0.85,
    WR: -0.12,
    SLX: -0.75,
    SLZ: 0.1,
    ELX: -1.1,
    HY: 0.1,
    TY: -0.05,
  }),
  Qe = {
    atk: [
      C({ SRX: 0.2, SRZ: 0.35, ERX: -1.6, WR: 1.45, TY: -0.5, HY: 0.4, BX: -0.08 }),
      C({ SRX: -1.45, SRZ: 0.05, ERX: -0.05, WR: 1.5, TY: 0.45, HY: -0.35, BX: 0.22 }),
    ],
    atk2: [
      C({ SRX: -2.7, SRZ: 0.4, ERX: -0.4, WR: -0.3, TY: -0.45, HY: 0.3, BX: -0.1 }),
      C({ SRX: -0.9, SRZ: -0.1, ERX: -0.1, WR: 2, TY: 0.5, HY: -0.3, BX: 0.25 }),
    ],
    cast: C({ SRX: -1.2, SRZ: 0.1, ERX: -0.6, WR: 1.3, TY: 0.15, BX: 0.12, HX: -0.12 }),
    castUp: [
      C({
        SRX: -2.8,
        SRZ: 0.3,
        ERX: -0.3,
        WR: -0.1,
        SLX: -1.1,
        SLZ: 0.2,
        ELX: -0.9,
        BX: 0.45,
        HX: -0.4,
        TX: 0.1,
      }),
      C({ SRX: -1.1, SRZ: 0, ERX: -0.1, WR: 2, SLX: -0.8, ELX: -1, BX: 0.3, HX: -0.05, TX: 0.1 }),
    ],
    spin: C({
      SRX: -0.15,
      SRZ: 1.35,
      ERX: -0.1,
      WR: 1.57,
      SLX: -0.8,
      SLZ: 0.2,
      ELX: -1.1,
      TY: 0.3,
      BX: 0.06,
      HX: 0,
      HY: 0,
    }),
    dash: C({
      SRX: -0.55,
      SRZ: 0.2,
      ERX: -1.15,
      WR: 1.22,
      SLX: -0.9,
      ELX: -0.8,
      BX: 0.4,
      HX: -0.35,
      TX: 0.12,
      TY: 0.1,
    }),
    hit: C({ BX: -0.3, HX: -0.3, TX: -0.12, SRZ: 0.5, SLZ: 0.5, SRX: -0.5, SLX: -0.5, ERX: -0.9, ELX: -0.9 }),
  },
  $e = C({
    BY: 0,
    BX: 0.55,
    BYAW: 0,
    BZ: 0,
    BF: 0,
    TX: 0.2,
    TY: 0,
    TZ: 0,
    HX: 0.4,
    HY: 0.3,
    HZ: 0,
    SRX: -0.4,
    SLX: -0.6,
    SRZ: 0.6,
    SLZ: 0.6,
    SRY: 0,
    SLY: 0,
    ERX: -0.3,
    ELX: -0.3,
    WR: 0.9,
  }),
  tn = C({ BX: 0.22, HX: -0.15 });
function en(o) {
  const i = b0.LV,
    h = i === 2,
    f = i ? T : !1,
    X = 1.56,
    c = 1.2,
    s = it({
      key: 'ln',
      S: X,
      TW: c,
      robe: I,
      sleeve: G0,
      trim: j,
      sash: 1776158,
      trousers: 2761256,
      skirtBot: 0.42,
      skirtLen: 0.24,
      legThick: 1.2,
      armThick: 1.3,
      cuff: j,
      braidLen: 0.28,
      braids: !0,
      noLegs: !0,
      face: {
        skin: N0,
        eyeColor: 1707786,
        iris: 5909010,
        eyeW: 0.07,
        eyeH: 0.07,
        eyeY: -0.04,
        brow: { color: P0, angle: 0.5, r: 0.022, len: 0.095, dy: 0.03 },
        mouth: 'grit',
      },
    }),
    { M: d, torso: b, head: O, rig: M, spinG: m } = s;
  (b.add(
    t(
      e('sC|lnLam', () =>
        r(
          (i === 2 ? [0.08, 0.15, 0.22, 0.29, 0.36] : [0.14, 0.3]).map((L) =>
            n(z(Yt(L, c) + 0.008, 0.022, 4, 26, 10), [0, L, 0], [p / 2, 0, 0], [1, Z0, 1]),
          ),
        ),
      ),
      d.t(G0),
      { outline: !1 },
    ),
  ),
    i &&
      b.add(
        t(
          e('sC|lnMirror', () => r([kt(v(0.085, 0.085, 0.03, 14), c, 0, 0.27, 0.02, null, p / 2)])),
          d.t(j),
          { outline: T },
        ),
      ));
  for (const [l, L] of [
    [s.shR, -1],
    [s.shL, 1],
  ])
    (l.add(
      t(
        e('sC|lnPaul' + L, () =>
          r([
            n(g(0.15, 12, 8), [L * 0.02, 0.02, 0], [0, 0, -L * 0.35], [1.05, 0.55, 1]),
            n(g(0.14, 12, 8), [L * 0.05, -0.06, 0], [0, 0, -L * 0.5], [1, 0.45, 0.95]),
          ]),
        ),
        d.t(G0),
        { outline: i ? a0 : !1 },
      ),
    ),
      i &&
        l.add(
          t(
            e('sC|lnPaulRim' + L, () =>
              n(z(0.14, 0.014, 3, 16, 8), [L * 0.05, -0.065, 0], [p / 2, 0, -L * 0.5], [1, 0.95, 1]),
            ),
            d.t(j),
            { outline: !1 },
          ),
        ));
  (O.add(
    t(
      e('sC|lnHelm', () =>
        n(
          Tt(
            [
              [0.455, 0.1],
              [0.44, 0.2],
              [0.37, 0.31],
              [0.24, 0.4],
              [0.1, 0.47],
              [0.04, 0.52],
              [0, 0.53],
            ],
            nt(18, 7, 11),
          ),
          [0, 0, -0.02],
          [-0.12, 0, 0],
          [1, 1, 0.97],
        ),
      ),
      d.t(Zt),
      { outline: a0 },
    ),
  ),
    O.add(
      t(
        e('sC|lnBrow', () =>
          n(z(0.455, 0.035, 4, 24, 12), [0, 0.11, -0.025], [p / 2 - 0.12, 0, 0], [1, 0.97, 1]),
        ),
        d.t(j),
        { outline: !1 },
      ),
    ),
    O.add(
      t(
        e('sC|lnHelmFront', () => r([y([0, 0.13, 0.42], [0, 1, 0.35], 0.16, 0.05, 4)])),
        d.t(j),
        { outline: f },
      ),
    ),
    O.add(
      t(
        e('sC|lnFlaps', () =>
          r([
            n(
              Bt(0.47, 16, 6, p * 1.05, p * 0.9, p * 0.45, p * 0.25, 7, 2, 9, 3),
              [0, 0.04, -0.02],
              [-0.1, 0, 0],
              [1, 1, 0.98],
            ),
          ]),
        ),
        d.t(At, { side: Q0 }),
        { outline: f },
      ),
    ),
    O.add(
      t(
        e('sC|lnSpike', () =>
          r([
            n(v(0.025, 0.035, 0.16, 6), [0, 0.6, -0.08], [-0.12, 0, 0]),
            n(g(0.04, 8, 6), [0, 0.53, -0.07]),
          ]),
        ),
        d.t(j),
        { outline: f },
      ),
    ));
  const x = H(new B());
  (x.position.set(0, 0.68, -0.1),
    O.add(x),
    x.add(
      t(
        e('sC|lnPlume', () =>
          r(
            [0, 1, 2, 3, 4].slice(0, h ? 5 : 3).map((l) => {
              const L = (l - 2) * 0.28;
              return y(
                [0, 0, 0],
                [Math.sin(L) * 0.45, 1, -0.35 - Math.abs(L) * 0.3],
                0.3 - Math.abs(l - 2) * 0.04,
                0.06,
                5,
              );
            }),
          ),
        ),
        d.t(I),
        { outline: T },
      ),
    ),
    h &&
      O.add(
        t(
          e('sC|lnPaint', () =>
            r(
              [-1, 1].flatMap((l) =>
                [0, 1].map((L) => Y0(n0(0.09, 0.02, 0.01), l * 0.22, -0.1 - L * 0.04, 0.006, l * 0.25)),
              ),
            ),
          ),
          d.t(I),
          { outline: !1 },
        ),
      ));
  const W = H(new B());
  (W.position.set(0, J0 * T0, 0), m.add(W), W.add(M));
  const D = new B();
  (D.scale.setScalar(T0), W.add(D));
  const U = d.t(ze),
    Z = d.t(Ue);
  D.add(
    t(
      e('sC|hBarrel', () =>
        r([
          n(g(1, 22, 14), [0, 0, -0.02], null, [0.34, 0.33, 0.65]),
          n(g(1, 14, 10), [0, -0.03, -0.32], null, [0.31, 0.28, 0.27]),
        ]),
      ),
      U,
      { outline: a0 },
    ),
  );
  const A = [0.365, 0.355, 0.69],
    J = 0,
    Q = -0.02,
    K = 0.6;
  D.add(
    t(
      e('sC|hBarding', () => n(Bt(1, 22, 10, 0, o0, 0, p * K, 10, 4, 14, 6), [0, J, Q], null, A)),
      d.t(I, { side: Q0 }),
      { outline: a0 },
    ),
  );
  const e0 = J + A[1] * Math.cos(p * K),
    k = Math.sin(p * K);
  (D.add(
    t(
      e('sC|hBardHem', () =>
        r([
          n(z(1, 0.06, 4, 26, 12), [0, e0, Q], [p / 2, 0, 0], [A[0] * k, A[2] * k, 0.45]),
          ...(h
            ? [0.62, 0.45].map((l) =>
                n(
                  z(1, 0.035, 3, 26, 12),
                  [0, J + A[1] * Math.cos(p * l * K), Q],
                  [p / 2, 0, 0],
                  [A[0] * Math.sin(p * l * K) + 0.006, A[2] * Math.sin(p * l * K) + 0.006, 0.4],
                ),
              )
            : []),
        ]),
      ),
      d.t(j),
      { outline: !1 },
    ),
  ),
    h &&
      D.add(
        t(
          e('sC|hBardStuds', () => {
            const l = [],
              L = h ? 16 : 10,
              S = 0.82 * K;
            for (let V = 0; V < L; V++) {
              const S0 = (V / L) * o0;
              l.push(
                n(
                  Wt(0.026, 4, 1),
                  [
                    Math.sin(S0) * A[0] * Math.sin(p * S) * 1.02,
                    J + A[1] * Math.cos(p * S),
                    Q + Math.cos(S0) * A[2] * Math.sin(p * S) * 1.02,
                  ],
                  [0, S0, 0],
                ),
              );
            }
            return r(l);
          }),
          d.t(j),
          { outline: !1 },
        ),
      ),
    D.add(
      t(
        e('sC|hSaddle', () =>
          r([
            n(n0(0.34, 0.08, 0.42), [0, 0.32, -0.02]),
            n(v(0.1, 0.13, 0.16, 8), [0, 0.38, 0.2], [0.3, 0, 0], [1.4, 1, 0.5]),
            n(v(0.1, 0.12, 0.13, 8), [0, 0.37, -0.23], [-0.25, 0, 0], [1.5, 1, 0.5]),
          ]),
        ),
        d.t(6954266),
        { outline: f },
      ),
    ),
    i &&
      D.add(
        t(
          e('sC|hSaddleGold', () =>
            r([
              n(z(0.1, 0.014, 3, 10, 6), [0, 0.45, 0.21], [0.3, 0, 0], [1.4, 1, 1]),
              n(z(0.1, 0.014, 3, 10, 6), [0, 0.43, -0.25], [-0.25, 0, 0], [1.5, 1, 1]),
            ]),
          ),
          d.t(j),
          { outline: !1 },
        ),
      ));
  const a = H(new B());
  (a.position.set(0, 0.14, 0.5),
    D.add(a),
    a.add(
      t(
        e('sC|hNeck', () =>
          r([c0([0, -0.08, -0.08], [0, 0.4, 0.24], 0.2, 12, 0.14), n(g(0.2, 12, 8), [0, -0.08, -0.08])]),
        ),
        U,
        { outline: a0 },
      ),
    ),
    a.add(
      t(
        e('sC|hCrinet', () =>
          n(
            Tt(
              [
                [0.215, -0.06],
                [0.19, 0.2],
                [0.155, 0.4],
              ],
              nt(14, 6, 9),
              -p * 0.38,
              p * 0.76,
            ),
            [0, -0.02, -0.04],
            [0.43, 0, 0],
            [1, 1, 1.05],
          ),
        ),
        d.t(I, { side: Q0 }),
        { outline: f },
      ),
    ));
  const R = H(new B());
  (R.position.set(0, 0, -0.1),
    a.add(R),
    R.add(
      t(
        e('sC|hMane', () => {
          const l = [],
            L = i === 2 ? 7 : 4;
          for (let S = 0; S < L; S++) {
            const V = S / (L - 1),
              S0 = -0.02 + V * 0.42,
              p0 = -0.04 + V * 0.22;
            l.push(y([0, S0, p0], [S % 2 ? 0.25 : -0.25, -0.15, -1], 0.26 - V * 0.06, 0.075, 5));
          }
          return (l.push(n(g(1, 10, 8), [0, 0.2, 0.06], [0.48, 0, 0], [0.07, 0.3, 0.09])), r(l));
        }),
        Z,
        { outline: T },
      ),
    ));
  const u = H(new B());
  (u.position.set(0, 0.42, 0.26), u.scale.setScalar(1.15), a.add(u));
  const w = 2.155;
  (u.add(
    t(
      e('sC|hHead', () =>
        r([
          n(g(1, 16, 12), [0, 0.02, 0], null, [0.16, 0.17, 0.18]),
          n(g(1, 14, 10), [0, -0.1, 0.16], [w, 0, 0], [0.125, 0.21, 0.13]),
        ]),
      ),
      U,
      { outline: a0 },
    ),
  ),
    u.add(
      t(
        e('sC|hMuzzle', () => n(g(1, 12, 8), [0, -0.19, 0.29], [w, 0, 0], [0.11, 0.09, 0.105])),
        d.t(Ne),
        { outline: !1 },
      ),
    ),
    u.add(
      t(
        e('sC|hNostrils', () =>
          r([-1, 1].map((l) => n(g(0.024, 6, 5), [l * 0.055, -0.2, 0.37], null, [0.8, 1, 0.6]))),
        ),
        C0(657416),
        { outline: !1 },
      ),
    ),
    u.add(
      t(
        e('sC|hChamfron', () =>
          r([
            n(g(1, 12, 8), [0, -0.01, 0.15], [w, 0, 0], [0.11, 0.2, 0.045]),
            n(g(0.045, 8, 6), [0, 0.08, 0.15]),
          ]),
        ),
        d.t(et),
        { outline: f },
      ),
    ),
    u.add(
      t(
        e('sC|hBlaze', () => n(g(1, 10, 6), [0, -0.17, 0.28], [w, 0, 0], [0.04, 0.07, 0.03])),
        d.t(qe),
        { outline: !1 },
      ),
    ));
  for (const l of [-1, 1]) {
    const L = new B();
    (L.position.set(l * 0.145, 0.04, 0.05),
      (L.rotation.y = l * 1.15),
      u.add(L),
      L.add(t(g(1, 10, 8), C0(788744), { outline: !1, scale: [0.035, 0.04, 0.02] })),
      i &&
        L.add(
          t(g(1, 6, 5), C0(16777215), {
            outline: !1,
            pos: [-0.01, 0.014, 0.014],
            scale: [0.009, 0.009, 0.005],
          }),
        ));
  }
  if (i)
    for (const l of [-1, 1]) {
      const L = H(new B());
      (L.position.set(l * 0.08, 0.15, -0.06),
        L.rotation.set(-0.2, 0, -l * 0.3),
        u.add(L),
        L.add(
          t(
            e('sC|hEar', () => n(y([0, 0, 0], [0, 1, 0], 0.14, 0.045, 5), null, null, [1, 1, 0.65])),
            U,
            { outline: T },
          ),
        ),
        s.sec.push((S) => {
          L.rotation.z = -l * (0.3 + Math.max(0, Math.sin((S.time + S.seed) * 0.9 + l * 2) - 0.85) * 3);
        }));
    }
  u.add(
    t(
      e('sC|hForelock', () =>
        r([
          y([0, 0.13, 0.02], [0, -0.1, 1], 0.17, 0.06, 5),
          y([0.04, 0.13, 0], [0.4, 0.2, 0.8], 0.13, 0.045, 5),
        ]),
      ),
      Z,
      { outline: !1 },
    ),
  );
  const _ = H(new B());
  (_.position.set(0, 0.14, 0.08),
    u.add(_),
    _.add(
      t(
        e('sC|hTuft', () =>
          r(
            [0, 1, 2].slice(0, i ? 3 : 2).map((l) => y([0, 0, 0], [(l - 1) * 0.35, 1, -0.4], 0.16, 0.035, 4)),
          ),
        ),
        d.t(I),
        { outline: !1 },
      ),
    ),
    i &&
      u.add(
        t(
          e('sC|hBridle', () =>
            r([
              n(z(0.13, 0.016, 3, 14, 8), [0, -0.12, 0.2], [w + p / 2, 0, 0], [1, 1.05, 1]),
              n(z(0.15, 0.014, 3, 14, 8), [0, 0.02, 0.02], [0.2, 0, 0], [1, 1.15, 1]),
            ]),
          ),
          d.t(G0),
          { outline: !1 },
        ),
      ));
  const E = new X0();
  (E.position.set(0, -0.23, 0.33), u.add(E), (s.anchors.mount = E));
  const F = H(new B());
  (W.add(F), i && F.add(t(v(0.012, 0.012, 1, 4), d.t(_t), { outline: !1 })));
  const N = [],
    Y = (l, L) => {
      const S = H(new B());
      (S.position.set(l * 0.17, L ? -0.12 : -0.08, L ? 0.36 : -0.38), D.add(S));
      const V = H(new B());
      (V.position.set(0, L ? -0.32 : -0.34, L ? 0 : -0.04), S.add(V));
      const S0 = J0 - (L ? 0.12 : 0.08);
      S.add(
        t(
          e('sC|hUpper' + (L ? 'F' : 'B'), () =>
            r(
              L
                ? [c0([0, 0.02, 0], [0, -0.33, 0], 0.11, 9, 0.085)]
                : [
                    n(g(1, 12, 8), [0, -0.1, -0.02], null, [0.11, 0.18, 0.15]),
                    c0([0, -0.08, 0], [0, -0.34, -0.04], 0.095, 9, 0.072),
                  ],
            ),
          ),
          U,
          { outline: a0 },
        ),
      );
      const p0 = S0 - (L ? 0.32 : 0.34);
      (V.add(
        t(
          e('sC|hLower' + (L ? 'F' : 'B'), () =>
            r([c0([0, 0.02, 0], [0, -p0 + 0.1, 0], 0.065, 8, 0.058), n(g(0.07, 8, 6), [0, 0, 0])]),
          ),
          U,
          { outline: T },
        ),
      ),
        V.add(
          t(
            e('sC|hSock' + (L ? 'F' : 'B'), () => n(v(0.068, 0.072, 0.1, 8), [0, -p0 + 0.13, 0])),
            d.t(Ie),
            { outline: !1 },
          ),
        ),
        V.add(
          t(
            e('sC|hHoof' + (L ? 'F' : 'B'), () => n(v(0.07, 0.085, 0.08, 8), [0, -p0 + 0.04, 0.012])),
            d.t(Ve),
            { outline: f },
          ),
        ),
        h &&
          V.add(
            t(
              e('sC|hFeather' + (L ? 'F' : 'B'), () =>
                y([0, -p0 + 0.12, -0.03], [0, -1, -0.5], 0.09, 0.05, 5),
              ),
              Z,
              { outline: !1 },
            ),
          ),
        N.push({ hip: S, knee: V, fore: L, sx: l }));
    };
  (Y(-1, !0), Y(1, !0), Y(-1, !1), Y(1, !1));
  const P = H(new B());
  (P.position.set(0, 0.17, -0.6),
    D.add(P),
    P.add(
      t(
        e('sC|hTailRoot', () => r([c0([0, 0, 0], [0, -0.04, -0.16], 0.07, 6, 0.06)])),
        Z,
        { outline: f },
      ),
    ));
  const L0 = H(new B());
  (L0.position.set(0, -0.04, -0.15),
    P.add(L0),
    L0.add(
      t(
        e('sC|hTail', () => {
          const l = [n(g(1, 10, 8), [0, -0.22, -0.05], null, [0.11, 0.3, 0.1])];
          if (h)
            for (const [L, S] of [
              [-0.05, 0],
              [0.05, -0.02],
              [0, -0.07],
            ])
              l.push(y([L, -0.3, S - 0.03], [L * 2, -1, S - 0.1], 0.22, 0.06, 5));
          else l.push(y([0, -0.35, -0.05], [0, -1, -0.1], 0.2, 0.09, 5));
          return r(l);
        }),
        Z,
        { outline: T },
      ),
    ),
    i &&
      L0.add(
        t(
          e('sC|hTailRib', () => n(z(0.075, 0.02, 3, 10, 6), [0, -0.04, -0.02], [p / 2 + 0.3, 0, 0])),
          d.t(I),
          { outline: !1 },
        ),
      ),
    W.add(
      t(
        e('sC|lnLegs', () =>
          r(
            [-1, 1].flatMap((l) => [
              c0([l * 0.16, 0.5, 0.04], [l * 0.44, 0.3, 0.12], 0.085, 8, 0.075),
              n(g(0.08, 8, 6), [l * 0.44, 0.3, 0.12]),
              c0([l * 0.44, 0.3, 0.12], [l * 0.5, 0.02, 0.1], 0.075, 8, 0.068),
            ]),
          ),
        ),
        d.t(2761256),
        { outline: T },
      ),
    ),
    W.add(
      t(
        e('sC|lnBoots', () =>
          r(
            [-1, 1].flatMap((l) => [
              n(g(1, 10, 8), [l * 0.51, -0.06, 0.13], null, [0.085, 0.075, 0.13]),
              y([l * 0.51, -0.06, 0.24], [0, 0.75, 1], 0.12, 0.045, 6),
              n(v(0.075, 0.075, 0.08, 8), [l * 0.5, 0.03, 0.1]),
            ]),
          ),
        ),
        d.t($0),
        { outline: T },
      ),
    ),
    i &&
      W.add(
        t(
          e('sC|lnStirrups', () =>
            r(
              [-1, 1].flatMap((l) => [
                n(z(0.075, 0.016, 3, 10, 6), [l * 0.52, -0.08, 0.12], [0, 0, 0], [1, 0.8, 1]),
                c0([l * 0.45, 0.32, 0.05], [l * 0.52, -0.02, 0.12], 0.012, 4),
              ]),
            ),
          ),
          d.t(Zt),
          { outline: !1 },
        ),
      ));
  const f0 = new B();
  (s.handR.add(f0), (s.weaponR = f0));
  const i0 = 2.25,
    rt = -0.75;
  (f0.add(
    t(
      e('sC|lnShaft', () =>
        r([
          n(v(0.024, 0.03, i0 - rt - 0.2, 7), [0, (i0 - 0.2 + rt) / 2, 0]),
          y([0, rt, 0], [0, -1, 0], 0.08, 0.03, 5),
        ]),
      ),
      d.t(4856854),
      { outline: T },
    ),
  ),
    f0.add(
      t(
        e('sC|lnHead', () =>
          r([
            n(g(1, 8, 6), [0, i0 - 0.12, 0], null, [0.05, 0.16, 0.02]),
            y([0, i0 - 0.06, 0], [0, 1, 0], 0.08, 0.03, 4),
            n(v(0.032, 0.026, 0.07, 7), [0, i0 - 0.27, 0]),
          ]),
        ),
        d.t(vt),
        { outline: T },
      ),
    ));
  const _0 = H(new B());
  (_0.position.set(0, i0 - 0.3, 0),
    f0.add(_0),
    _0.add(
      t(
        e('sC|lnTuftB', () =>
          r(
            [0, 1, 2, 3, 4]
              .slice(0, h ? 5 : 3)
              .map((l) =>
                y([0, 0, 0], [Math.sin(l * 1.26) * 0.3, -1, Math.cos(l * 1.26) * 0.3], 0.22, 0.05, 5),
              ),
          ),
        ),
        Z,
        { outline: !1 },
      ),
    ),
    _0.add(
      t(
        e('sC|lnTuftR', () =>
          r(
            [0, 1, 2].map((l) =>
              y(
                [0, 0.02, 0],
                [Math.sin(l * 2.1 + 0.6) * 0.2, -1, Math.cos(l * 2.1 + 0.6) * 0.2],
                0.16,
                0.045,
                5,
              ),
            ),
          ),
        ),
        d.t(I),
        { outline: !1 },
      ),
    ));
  const x0 = H(new B());
  (x0.position.set(0, i0 - 0.42, 0),
    f0.add(x0),
    x0.add(
      t(
        e('sC|lnPennant', () => {
          const l = new Qt();
          (l.moveTo(0, 0),
            l.lineTo(0.42, -0.02),
            l.lineTo(0.3, -0.11),
            l.lineTo(0.44, -0.2),
            l.lineTo(0, -0.24),
            l.lineTo(0, 0));
          const L = new $t(l, { depth: 0.016, bevelEnabled: !1, curveSegments: 1 });
          return (L.deleteAttribute('uv'), L.translate(0, 0, -0.008), L);
        }),
        d.t(I),
        { outline: T },
      ),
    ),
    i &&
      x0.add(
        t(
          e('sC|lnPennantSun', () => n(v(0.05, 0.05, 0.024, 10), [0.13, -0.12, 0], [p / 2, 0, 0])),
          d.t(j),
          { outline: !1 },
        ),
      ),
    i &&
      x0.add(
        t(
          e('sC|lnRibbons', () =>
            r([
              n(u0('lnRibY', 0.035, 0.3, 0.02), [0, 0.06, 0.02], [0, 0, 0.05]),
              n(u0('lnRibW', 0.03, 0.24, 0.02), [0, 0.06, -0.02], [0, 0, -0.08]),
            ]),
          ),
          d.t(j),
          { outline: !1 },
        ),
      ));
  const lt = new X0();
  (lt.position.set(0, i0 + 0.02, 0), f0.add(lt), (s.anchors.weaponTip = lt));
  const dt = new h0(),
    ct = new h0();
  let Ot = 0;
  return (
    s.sec.push((l, L) => {
      const S = l.time + l.seed,
        V = l.run,
        S0 = l.runPh,
        p0 = l.deadAmt,
        w0 = st(l),
        I0 = t0(l, 'attack', 0.1, 0.7) + t0(l, 'attack2', 0.1, 0.7),
        ht = t0(l, 'cast', 0.12, 0.9),
        k0 = t0(l, 'dash', 0.1, 0.85),
        y0 = t0(l, 'hit', 0.15, 0.5),
        H0 = t0(l, 'spin', 0.06, 0.94),
        Kt = l.act === 'castUp',
        m0 = Kt ? s0(0.02, 0.3, w0) * (1 - s0(0.72, 0.84, w0)) : 0,
        W0 = Kt ? s0(0.74, 0.84, w0) * (1 - s0(0.9, 1, w0)) : 0;
      Ot += L * o0 * 2.4;
      const $ = Math.max(V, k0),
        v0 = k0 > V ? Ot : S0,
        oe = 0.7 + 0.25 * k0;
      let U0 = 0,
        V0 = 0,
        ut = 0,
        Dt = 0;
      ((V0 += Math.sin(S * 1.3) * 0.006),
        (U0 += $ * (Math.sin(v0 + 0.6) * 0.09) - k0 * 0.06),
        (V0 += $ * (Math.max(0, Math.sin(v0 - 0.4)) * 0.07 - 0.02) - k0 * 0.04),
        (U0 += -0.06 * y0 - 0.05 * I0),
        (ut += y0 * -0.04));
      const Lt = -0.78 * m0 + 0.1 * W0;
      if (m0 > 0 || W0 > 0) {
        const M0 = -0.42 * T0,
          E0 = 0.12 * T0,
          r0 = J0 * T0,
          g0 = r0 - E0,
          G = -M0,
          q = Math.cos(Lt),
          D0 = Math.sin(Lt);
        ((V0 += E0 + g0 * q - G * D0 - r0), (ut += M0 + g0 * D0 + G * q), (U0 += Lt));
      }
      ((Dt += H0 * 0.18 + ht * 0.02),
        W.position.set(0, J0 * T0 + V0, ut),
        W.rotation.set(U0, 0, Dt),
        l.act === 'spin' && ((l.spinAng = 0), (m.rotation.y = o0 * s0(0.04, 0.96, w0))));
      for (let M0 = 0; M0 < 4; M0++) {
        const E0 = N[M0],
          r0 = E0.fore,
          g0 = E0.sx;
        let G = 0,
          q = 0;
        ((G += Math.sin(S * 0.8 + M0 * 1.7) * 0.02),
          !r0 && g0 > 0 && ((q -= 0.12 * (0.5 + 0.5 * Math.sin(S * 0.4))), (G += 0.04)));
        const D0 = r0 ? (g0 < 0 ? 0 : 0.45) : p * 0.92 + (g0 < 0 ? 0 : 0.45),
          ie = Math.sin(v0 + D0),
          re = Math.cos(v0 + D0),
          le = -ie * oe * (r0 ? 1 : 0.85),
          de = (r0 ? 1 : -1) * Math.max(0, re) * 1.25;
        if (((G = l0(G, le, $)), (q = l0(q, de, $)), r0 && g0 < 0)) {
          ((G -= 0.35 * I0), (q += 0.6 * I0));
          const F0 = Math.max(0, Math.sin(w0 * o0 * 3)) * ht;
          ((G -= 0.55 * F0), (q += 1 * F0));
        }
        if (((G += (r0 ? -0.12 : 0.12) * y0), H0 > 0)) {
          const F0 = Math.sin(S * 13 + M0 * 1.6);
          ((G += F0 * 0.3 * H0), (q += (r0 ? 1 : -1) * Math.max(0, F0) * 0.5 * H0));
        }
        (r0
          ? ((G = l0(G, -1.05, m0)), (q = l0(q, 1.6, m0)), (G = l0(G, -0.55, W0)), (q = l0(q, 0.1, W0)))
          : ((G = l0(G, 0.78 + 0.1, m0)), (q = l0(q, -0.25, m0)), (G = l0(G, -0.1, W0))),
          (G = l0(G, r0 ? -0.35 + g0 * 0.15 : 0.35 + g0 * 0.1, p0)),
          (q = l0(q, r0 ? 0.9 : -0.6, p0)),
          E0.hip.rotation.set(G, 0, 0),
          E0.knee.rotation.set(q, 0, 0));
      }
      let O0 = 0 + Math.sin(S * 0.7) * 0.05,
        Ft = Math.sin(S * 0.45) * 0.12 * (1 - $),
        q0 = 0;
      ((O0 += $ * (Math.cos(v0) * 0.14 + 0.25) + k0 * 0.25),
        (O0 += -0.35 * I0 - 0.5 * y0 - 0.3 * m0 + 0.3 * W0),
        (q0 += Math.sin(S * 1.1) * 0.06 + ht * Math.sin(w0 * o0 * 3) * 0.2 - 0.2 * y0 + 0.3 * m0),
        (O0 = l0(O0, 0.9, p0)),
        (q0 = l0(q0, 0.3, p0)),
        a.rotation.set(O0, Ft, 0),
        u.rotation.set(q0, Ft * 0.6, Math.sin(S * 0.9) * 0.04),
        R.rotation.set(-0.1 * $ + Math.sin(S * 9) * 0.06 * $, 0, Math.sin(S * 1.3) * 0.05));
      const K0 = Math.max($, H0);
      (P.rotation.set(
        -0.15 - 0.9 * K0 + 0.35 * m0 + Math.sin(S * 10) * 0.08 * K0 - 0.3 * y0,
        Math.sin(S * 2.2) * 0.25 * (1 - K0) + (Math.sin(S * 0.6) > 0.9 ? Math.sin(S * 14) * 0.4 : 0),
        0,
      ),
        L0.rotation.set(-0.3 * K0 + Math.sin(S * 10 - 1) * 0.12 * K0, Math.sin(S * 2.2 - 0.8) * 0.2, 0),
        _.rotation.set(-0.5 * $ + Math.sin(S * 7) * 0.1 * $, 0, Math.sin(S * 1.7) * 0.1),
        x.rotation.set(
          -0.5 * Math.max($, H0) + Math.sin(S * 2.3) * 0.08 + Math.sin(S * 11) * 0.08 * $,
          0,
          Math.sin(S * 1.7) * 0.1,
        ),
        _0.rotation.set(Math.sin(S * 2.2) * 0.12 + $ * 0.3, 0, Math.sin(S * 1.7) * 0.1),
        x0.rotation.set(
          0,
          p + Math.sin(S * 1.4) * 0.35 * (1 - $) + $ * 0.2 + Math.sin(S * 9) * 0.25 * $,
          Math.sin(S * 2.1) * 0.05,
        ),
        i &&
          (E.getWorldPosition(dt),
          s.handL.getWorldPosition(ct),
          W.worldToLocal(dt),
          W.worldToLocal(ct),
          yt(F, dt, ct)));
    }),
    ot(s, {
      styleObj: Qe,
      radius: 1.35,
      holdR: !0,
      holdL: !0,
      runHz: 1.35,
      stride: 0,
      lean: 0.4,
      bob: 0,
      kMul: 0.9,
      pelvisY: je,
      rest: Je,
      runPose: tn,
      deadKeys: $e,
      preAct: (l, L) => {
        for (const S in Ht) L[d0[S]] = Ht[S];
        l.base === 'run' && (L[d0.BY] += Math.max(0, Math.sin(l.runPh + 1.2)) * 0.05);
      },
      deadAxis: 'z',
      deadRot: (p / 2) * 0.92,
      deadLift: 0.3,
      opts: o,
      key: 'steppeC_lancer',
    })
  );
}
const jt = 2636428,
  bt = 1713240,
  wt = 5817578,
  nn = 15909434,
  an = 15854038,
  sn = 5906712,
  on = C({
    SLX: -1,
    SLZ: 0.42,
    ELX: -0.95,
    WL: 0,
    SRX: -0.55,
    SRZ: 0.32,
    ERX: -1.25,
    WR: 0.4,
    TY: 0.12,
    HY: -0.05,
    HX: 0.05,
    LRZ: 0.06,
    LLZ: 0.08,
  }),
  rn = C({
    SRX: -1.75,
    SRZ: 0.55,
    ERX: -1.75,
    WR: -0.6,
    TY: 0.3,
    HY: -0.15,
    SLX: -1.05,
    SLZ: 0.42,
    ELX: -0.9,
    BX: -0.04,
  }),
  ln = C({
    SRX: -1.05,
    SRZ: -0.2,
    ERX: -0.85,
    WR: 0.9,
    TY: 0.05,
    HY: 0.05,
    SLX: -1,
    SLZ: 0.38,
    ELX: -0.85,
    BX: 0.08,
    BY: -0.04,
    KR: 0.2,
    KL: 0.2,
  }),
  dn = {
    atk: [rn, ln],
    atk2: [
      C({ SRX: -2.6, SRZ: 0.4, ERX: -0.6, WR: -0.4, SLX: -1.3, SLZ: 0.3, ELX: -0.6, HX: -0.2, BX: -0.08 }),
      C({
        SRX: -1.25,
        SRZ: -0.1,
        ERX: -0.3,
        WR: 1.2,
        SLX: -1.25,
        SLZ: 0.35,
        ELX: -0.55,
        HX: 0.05,
        BX: 0.15,
        BY: -0.06,
        KR: 0.35,
        KL: 0.35,
      }),
    ],
    cast: C({
      SLX: -1.35,
      SLZ: 0.3,
      ELX: -0.45,
      WL: -0.05,
      SRX: -1.15,
      SRZ: -0.1,
      ERX: -1,
      WR: 0.7,
      TY: 0.1,
      HX: -0.15,
      BX: 0.06,
      BY: -0.05,
      KR: 0.3,
      KL: 0.3,
    }),
    castUp: [
      C({
        SLX: -2.85,
        SLZ: 0.2,
        ELX: -0.25,
        WL: -0.4,
        SRX: -2.3,
        SRZ: 0.25,
        ERX: -1.1,
        WR: -0.3,
        HX: -0.5,
        BX: -0.15,
        TX: -0.06,
        TY: 0.05,
        BY: 0.03,
      }),
      C({
        SLX: -1.2,
        SLZ: 0.3,
        ELX: -0.5,
        WL: 0,
        SRX: -1.1,
        SRZ: -0.15,
        ERX: -0.6,
        WR: 1.1,
        HX: 0.05,
        BX: 0.35,
        TX: 0.1,
        BY: -0.12,
        LRX: -0.4,
        LLX: -0.4,
        KR: 0.6,
        KL: 0.6,
      }),
    ],
    spin: C({
      SRZ: 1.35,
      SLZ: 1.2,
      SRX: -0.3,
      SLX: -0.6,
      ERX: -0.4,
      ELX: -0.5,
      WR: 0.2,
      WL: 0,
      BX: 0.05,
      BZ: 0.1,
      HX: -0.2,
      TY: 0,
      HY: 0,
      KR: 0.3,
      KL: 0.3,
    }),
    dash: C({ SLX: -0.9, SLZ: 0.5, ELX: -0.9, SRX: 0.6, SRZ: 0.5, ERX: -0.5, WR: 0.5 }, ee),
  };
function cn(o) {
  const i = b0.LV,
    h = i === 2,
    f = 2,
    X = 1.3,
    c = it({
      key: 'sh',
      S: f,
      TW: X,
      robe: jt,
      sleeve: jt,
      trim: R0,
      sash: I,
      trousers: bt,
      skirtBot: 0.44,
      skirtLen: 0.38,
      legThick: 1.25,
      armThick: 1.35,
      cuff: R0,
      moustache: !1,
      braids: !0,
      braidLen: 0.42,
      toe: G0,
      face: { skin: 13998702, none: !0 },
    }),
    { M: s, torso: d, head: b, rig: O } = c;
  (b.add(
    t(
      e('sC|shMouth', () => Y0(n0(0.1, 0.02, 0.012), 0, -0.22, 0.002)),
      C0(4856342),
      { outline: !1 },
    ),
  ),
    i &&
      b.add(
        t(
          e('sC|shChin', () => r([-0.05, 0, 0.05].map((a) => Y0(n0(0.018, 0.06, 0.01), a, -0.29, 0.004)))),
          s.t(bt),
          { outline: !1 },
        ),
      ),
    b.add(
      t(
        e('sC|shEyeShade', () =>
          r([-1, 1].map((a) => Y0(g(0.065, 10, 6), a * 0.16, -0.03, -0.01, 0, [1.3, 0.75, 0.35]))),
        ),
        C0(2364431),
        { outline: !1 },
      ),
    ),
    b.add(
      t(
        e('sC|shBand', () =>
          n(z(0.44, 0.04, 4, 24, 12), [0, 0.13, -0.02], [p / 2 - 0.15, 0, 0], [1, 0.97, 1]),
        ),
        s.t(Zt),
        { outline: T },
      ),
    ),
    b.add(
      t(
        e('sC|shCap', () =>
          n(Bt(0.445, 18, 8, 0, o0, 0, p * 0.36, 8, 3, 10, 4), [0, 0.02, -0.02], [-0.15, 0, 0], [1, ne, ae]),
        ),
        s.t(bt),
        { outline: T },
      ),
    ),
    b.add(
      t(
        e('sC|shBandMirror', () => r([n(v(0.065, 0.065, 0.02, 12), [0, 0.18, 0.42], [p / 2 - 0.25, 0, 0])])),
        s.t(et),
        { outline: !1 },
      ),
    ),
    b.add(
      t(
        e('sC|shAntlers', () =>
          r(
            [-1, 1].flatMap((a) => [
              ...B0(
                [
                  [a * 0.18, 0.3, -0.04],
                  [a * 0.32, 0.52, -0.07],
                  [a * 0.42, 0.78, -0.12],
                  [a * 0.4, 1, -0.16],
                ],
                0.05,
                0.02,
                i ? 6 : 4,
              ),
              ...(i
                ? B0(
                    [
                      [a * 0.31, 0.5, -0.07],
                      [a * 0.22, 0.68, 0.02],
                      [a * 0.2, 0.8, 0.06],
                    ],
                    0.03,
                    0.014,
                    5,
                  )
                : []),
              ...B0(
                [
                  [a * 0.41, 0.75, -0.11],
                  [a * 0.55, 0.88, -0.08],
                  [a * 0.62, 0.98, -0.06],
                ],
                0.032,
                0.014,
                i ? 5 : 4,
              ),
              ...(h
                ? B0(
                    [
                      [a * 0.41, 0.9, -0.14],
                      [a * 0.3, 1.02, -0.1],
                      [a * 0.28, 1.1, -0.08],
                    ],
                    0.025,
                    0.012,
                    5,
                  )
                : []),
            ]),
          ),
        ),
        s.t(at),
        { outline: T },
      ),
    ));
  const M = h ? 11 : i ? 8 : 6,
    m = [];
  for (let a = 0; a < M; a++) {
    const R = (a / (M - 1) - 0.5) * 0.56;
    m.push(R);
  }
  (b.add(
    t(
      e('sC|shFringe', () => r(m.map((a) => Y0(n0(0.026, 0.2, 0.02), a, 0, 0.035 + Math.abs(a) * 0.02, 0)))),
      s.t(1446420),
      { outline: !1 },
    ),
  ),
    b.add(
      t(
        e('sC|shFringeBeads', () =>
          r(m.map((a, R) => Y0(Wt(0.026, i ? 6 : 4, 1), a, -0.11, 0.045 + Math.abs(a) * 0.02, 0))),
        ),
        s.t(3651248),
        { outline: !1 },
      ),
    ),
    d.add(
      t(
        e('sC|shMirror', () => r([kt(v(0.13, 0.13, 0.035, 18), X, 0, 0.26, 0.02, null, p / 2)])),
        s.t(et),
        { outline: T },
      ),
    ),
    i &&
      d.add(
        t(
          e('sC|shMirrorIn', () => r([kt(v(0.085, 0.085, 0.02, 14), X, 0, 0.26, 0.042, null, p / 2)])),
          s.t(15782522),
          { outline: !1 },
        ),
      ),
    O.add(
      t(
        e('sC|shBeltMirrors', () =>
          r(
            [-0.75, 0.75, p].map((a) => {
              const R = 0.3 * X + 0.03,
                u = new X0();
              return (
                u.position.set(Math.sin(a) * R, 0, Math.cos(a) * R * Z0),
                u.rotation.set(p / 2, 0, 0),
                u.rotateOnWorldAxis(new h0(0, 1, 0), a),
                u.updateMatrix(),
                v(0.07, 0.07, 0.025, 12).clone().applyMatrix4(u.matrix)
              );
            }),
          ),
        ),
        s.t(et),
        { outline: T },
      ),
    ),
    d.add(
      t(z0(0.18, 0.07, !0, o0, 20), s.t(R0), { pos: [0, 0.45, 0], rot: [0.12, 0, 0], scale: [1, 1, 0.92] }),
    ),
    i &&
      O.add(
        t(
          e('sC|shBells', () => {
            const a = [],
              R = h ? 10 : 6,
              u = 0.44 * X + 0.02,
              w = 0.05 - 0.38 - 0.02;
            for (let _ = 0; _ < R; _++) {
              const E = ((_ + 0.5) / R) * o0;
              a.push(y([Math.sin(E) * u, w - 0.06, Math.cos(E) * u * Z0], [0, 1, 0], 0.07, 0.035, 6));
            }
            return r(a);
          }),
          s.t(j),
          { outline: !1 },
        ),
      ));
  const x = [R0, wt, nn, I, R0, wt],
    W = [];
  for (const a of [-1, 1]) {
    const R = H(new B());
    (R.position.set(a * 0.2 * X, 0.02, 0.27 * X * Z0), O.add(R));
    for (let u = 0; u < (h ? 3 : 2); u++)
      R.add(
        t(u0('shRib' + u, 0.055, 0.42 - u * 0.05, 0.03), s.t(x[(u + (a > 0 ? 1 : 0)) % x.length]), {
          pos: [a * u * 0.055, 0, -u * 0.01],
          rot: [0, a * 0.4, a * u * 0.08],
          outline: !1,
        }),
      );
    W.push(R);
  }
  const D = H(new B());
  (D.position.set(0, 0.42, -0.24 * X), d.add(D));
  for (let a = 0; a < (h ? 6 : i ? 4 : 3); a++) {
    const R = (a / 5 - 0.5) * 1.2;
    D.add(
      t(u0('shRibL' + a, 0.065, 0.95 - (a % 3) * 0.1, 0.035), s.t(x[a]), {
        pos: [Math.sin(R) * 0.22, 0, -Math.abs(R) * 0.03],
        rot: [0.1, R * 0.6, R * 0.15],
        outline: a < 2 ? T : !1,
      }),
    );
  }
  const U = new B();
  (c.handL.add(U), (c.weaponL = U));
  const Z = H(new B());
  (Z.position.set(-0.04, 0.05, 0.06), Z.rotation.set(0, -0.62, 0), U.add(Z));
  const A = 0.4;
  (Z.add(
    t(
      e('sC|drumRim', () => n(v(A, A, 0.11, 22, !0), [0, 0, 0], [p / 2, 0, 0])),
      s.t(sn, { side: Q0 }),
      { outline: a0 },
    ),
  ),
    Z.add(
      t(
        e('sC|drumHide', () =>
          r([n(Et(A - 0.005, 22), [0, 0, 0.05]), n(Et(A - 0.005, 22), [0, 0, -0.05], [0, p, 0])]),
        ),
        s.t(an),
        { outline: !1 },
      ),
    ),
    Z.add(
      t(
        e('sC|drumSun', () =>
          r([
            n(Et(0.1, 14), [0, 0.06, 0.052]),
            ...(i
              ? [0, 1, 2, 3, 4, 5, 6, 7].map((a) => {
                  const R = (a * p) / 4;
                  return n(
                    n0(0.025, 0.06, 0.004),
                    [Math.sin(R) * 0.15, 0.06 + Math.cos(R) * 0.15, 0.052],
                    [0, 0, -R],
                  );
                })
              : []),
          ]),
        ),
        s.t(I),
        { outline: !1 },
      ),
    ),
    Z.add(
      t(
        e('sC|drumBolt', () => {
          const a = [
              [-0.2, 0.26],
              [-0.06, 0.06],
              [-0.14, 0.03],
              [0.04, -0.28],
            ],
            R = [];
          for (let u = 0; u < a.length - 1; u++) {
            const [w, _] = a[u],
              [E, F] = a[u + 1];
            R.push(
              n(
                n0(0.045, Math.hypot(E - w, F - _) + 0.03, 0.004),
                [(w + E) / 2 + 0.12, (_ + F) / 2 - 0.05, 0.053],
                [0, 0, -Math.atan2(E - w, F - _)],
              ),
            );
          }
          return r(R);
        }),
        s.t(2381496),
        { outline: !1 },
      ),
    ),
    i &&
      Z.add(
        t(
          e('sC|drumBells', () =>
            r(
              [0.7, 1.6, 2.5, 3.6, 4.6, 5.5]
                .slice(0, h ? 6 : 4)
                .map((a) => n(g(0.03, 8, 6), [Math.sin(a) * (A + 0.02), Math.cos(a) * (A + 0.02), 0])),
            ),
          ),
          s.t(j),
          { outline: !1 },
        ),
      ),
    Z.add(
      t(
        e('sC|drumGrip', () =>
          r([n(n0(A * 2 - 0.04, 0.03, 0.02), [0, 0, -0.03]), n(n0(0.03, A * 2 - 0.04, 0.02), [0, 0, -0.03])]),
        ),
        s.t(_t),
        { outline: !1 },
      ),
    ));
  const J = H(new B());
  (J.position.set(0, -A, 0),
    Z.add(J),
    J.add(
      t(
        e('sC|drumRibbons', () =>
          r([
            n(u0('drRibA', 0.05, 0.36, 0.03), [-0.04, 0, 0], [0, 0, 0.1]),
            n(u0('drRibB', 0.045, 0.3, 0.03), [0.04, 0, 0], [0, 0, -0.12]),
          ]),
        ),
        s.t(wt),
        { outline: !1 },
      ),
    ));
  const Q = new X0();
  (Q.position.set(0, 0, 0.06), Z.add(Q), (c.anchors.drum = Q));
  const K = new B();
  (c.handR.add(K),
    (c.weaponR = K),
    K.add(
      t(
        e('sC|beater', () =>
          r([
            ...B0(
              [
                [0, -0.12, 0],
                [0, 0.12, 0.02],
                [0, 0.32, 0.08],
                [0, 0.46, 0.18],
              ],
              0.03,
              0.022,
              i ? 6 : 4,
            ),
          ]),
        ),
        s.t(at),
        { outline: T },
      ),
    ),
    K.add(
      t(
        e('sC|beaterPad', () => n(g(0.07, 10, 8), [0, 0.47, 0.2], null, [1, 1.2, 1])),
        s.t(R0),
        { outline: T },
      ),
    ),
    i &&
      K.add(
        t(
          e('sC|beaterTie', () => n(z(0.034, 0.012, 3, 8, 6), [0, -0.05, 0], [p / 2, 0, 0])),
          s.t(I),
          { outline: !1 },
        ),
      ));
  const e0 = new X0();
  return (
    e0.position.set(0, 0.52, 0.24),
    K.add(e0),
    (c.anchors.weaponTip = e0),
    (c.anchors.staffTip = e0),
    c.sec.push((a) => {
      const R = a.time + a.seed,
        u = a.run,
        w = t0(a, 'spin', 0.08, 0.9),
        _ = t0(a, 'dash'),
        E = t0(a, 'castUp', 0.12, 0.95),
        F = Math.max(u, _, w);
      for (let Y = 0; Y < W.length; Y++) {
        const P = Y ? 1 : -1;
        W[Y].rotation.set(
          -0.15 - u * 0.5 - _ * 0.6 - w * 0.9 + Math.sin(R * 2.1 + Y) * 0.08 + Math.sin(R * 11 + Y) * 0.1 * F,
          0,
          P * (0.05 + w * 0.9),
        );
      }
      (D.rotation.set(
        0.15 +
          u * 0.7 +
          _ * 0.9 +
          w * 1.1 +
          Math.sin(R * 1.7) * 0.06 +
          Math.sin(R * 9) * 0.12 * F -
          a.P[d0.TX],
        0,
        Math.sin(R * 1.3) * 0.08,
      ),
        J.rotation.set(Math.sin(R * 2.3) * 0.15 + u * 0.4 + E * 0.3, 0, Math.sin(R * 1.9) * 0.15 + w * 0.8));
      const N = a.act === 'castUp' ? s0(0.05, 0.25, st(a)) * (1 - s0(0.72, 0.84, st(a))) : 0;
      Z.position.set(-0.04, 0.05 + N * 0.36, 0.06);
    }),
    ot(c, {
      styleObj: dn,
      radius: 0.95,
      holdL: !0,
      holdR: !0,
      runHz: 1.2,
      stride: 0.55,
      lean: 0.6,
      bob: 1.1,
      kMul: 0.9,
      rest: on,
      postAct: (a, R, u) => {
        if (a.act === 'cast') {
          const w = s0(0.1, 0.2, u) * (1 - s0(0.85, 0.95, u));
          ((R[d0.ERX] += Math.sin(a.time * 34) * 0.28 * w), (R[d0.WR] += Math.sin(a.time * 34) * 0.3 * w));
        }
        if (a.act === 'castUp') {
          const w = s0(0.1, 0.2, u) * (1 - s0(0.7, 0.75, u));
          R[d0.ERX] += Math.sin(a.time * 28) * 0.3 * w;
        }
      },
      opts: o,
      key: 'steppeC_shaman',
    })
  );
}
function Et(o, i) {
  const h = new ce(o, nt(i, Math.max(6, Math.round(i * 0.4)), Math.max(8, Math.round(i * 0.6))));
  return (h.deleteAttribute('uv'), h);
}
const Jt = { archer: Ae, falconer: Pe, lancer: en, shaman: cn };
function Zn(o, i = {}) {
  return (Jt[o] || (o = 'archer'), ue(i), Jt[o](i));
}
export { Bn as NOTES, En as STYLE, Tn as WHO, Zn as make };
