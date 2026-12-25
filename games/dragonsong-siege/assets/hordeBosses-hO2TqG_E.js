import {
  G as O,
  D as P0,
  T as Cn,
  as as S0,
  V as z,
  i as fn,
  E as pn,
  g as ke,
  m as Me,
  k as vt,
  l as F0,
  j as ft,
  e as be,
  d as we,
} from './three.module-DmVVhVvg.js';
import { K as o0 } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    begin: xe,
    buildBiped: At,
    finish: Bt,
    geo: g,
    merged: H,
    xf: R,
    part: i,
    sph: T,
    cyl: B0,
    capsule: Zt,
    boxG: p0,
    coneG: nn,
    coneAt: r0,
    rodBetween: x0,
    ringG: zt,
    torusRaw: u0,
    gem: W0,
    sg: X0,
    sphPart: Rt,
    bandG: Ao,
    revolve: E0,
    K: W,
    mirror: Ct,
    basic: v0,
    basicHDR: kn,
    J: Q,
    outlineThin: y,
    outlineMed: m0,
    onSurf: Ht,
    onTorso: Mn,
    torsoR: M0,
    quadG: Bo,
    skirtGeo: yo,
    lamellarGeo: Ae,
    pauldronGeo: Wn,
    torsoStripGeo: Fn,
    torsoBandGeo: Nn,
    crossCollar: Be,
    furRollGeo: bn,
    hairCapGeo: ye,
    hairSheetGeo: Ze,
    hangDown: en,
    beastEyes: He,
    palmSwell: Ee,
    wCloak: Te,
    weaponPose: Ke,
    overKeys: Ge,
    blendKeys: it,
    hop3: Zo,
    smooth: R0,
    CI: d0,
    TORSO_SZ: L0,
    gl: D,
    ss: s0,
    tintRatio: T0,
    blendTo: Ut,
    headPt: ve,
    shade: wn,
    HIT: On,
    SPIN: Ho,
    PALM_W: xn,
    PALM_S: An,
    BL_W: Ye,
    BL_S: Ve,
    BL2_W: _e,
    BL2_S: ze,
    BL_UP: Ce,
    BL_SLAM: We,
    SAB_W: Eo,
    SAB_S: To,
    SAB2_W: Ko,
    SAB2_S: Go,
  } = o0,
  w = Math.PI,
  I = w * 2,
  Et = 0.92,
  g0 = 0.96,
  vo = {
    id: 'horde',
    letter: 'A',
    name: { en: 'The Iron Host', vi: 'Thiết Kỵ' },
    pitch: {
      en: 'A disciplined army on the march: dark lamellar iron and lacquered leather, pointed helmets with black horsehair plumes, night-blue and black cloth and a few marks of gold. Faces stay half hidden behind face guards, aventails and veils; rank is told by plume, cloak and gold.',
      vi: 'Một đạo quân kỷ luật đang hành quân: giáp lá sắt sẫm và da sơn mài, mũ nhọn cắm chùm lông đuôi ngựa đen, vải xanh đêm và đen điểm vài dấu vàng. Gương mặt khuất nửa sau mặt nạ, rèm giáp cổ và khăn che; cấp bậc phân bằng chùm lông, áo choàng và sắc vàng.',
    },
  },
  Yo = ['champion', 'claw', 'bronze', 'general', 'khan'],
  Vo = {
    champion: {
      en: "Hám Sơn Lực Sĩ, the Mountain-Shaker: a giant wrestler in a wide grappling crouch, bare barrel chest and belly under the open night-blue wrestling jacket edged in gold, a peaked wrestler's cap, a queue down his back, short trunks, heavy upturned felt boots and the champion's corded neck ring. No weapon but his hands; he can heave a boulder over his head.",
      vi: 'Hám Sơn Lực Sĩ: gã đô vật khổng lồ khom người dang tay chực vật, ngực trần vạm vỡ và bụng tròn lộ dưới chiếc áo đấu vật xanh đêm viền vàng, mũ đô vật chóp nhọn, bím tóc sau gáy, quần cộc, ủng nỉ nặng mũi cong và vòng cổ dây xoắn của nhà vô địch. Không binh khí, chỉ có đôi tay; hắn có thể nhấc bổng cả tảng đá qua đầu.',
    },
    claw: {
      en: 'Dạ Trảo, the Night Claw, one of the Twin Ghosts of the Sands: a lean killer wrapped head to foot in charcoal cloth, only her amber eyes showing above the veil, a long black braid and veil tails streaming behind. Long hooked steel claws on both hands; a crimson cord and a bone crescent mark her as one of the pair.',
      vi: 'Dạ Trảo, một trong Sa Mạc Song Quỷ: nữ sát thủ gầy gò quấn kín vải đen than từ đầu đến chân, chỉ lộ đôi mắt hổ phách trên tấm khăn che mặt, bím tóc đen dài và vạt khăn bay phía sau. Hai tay đeo vuốt thép dài cong móc; dây đỏ thắm và mảnh trăng khuyết bằng xương đánh dấu ả là một nửa của cặp quỷ.',
    },
    bronze: {
      en: 'Đồng Cốt, Bronze Bones, the other Twin Ghost: a huge silent man whose bare skin is dark weathered bronze streaked with green, his head hooded and his chest crossed by the same charcoal wraps, crimson cord and bone crescent as his partner, his mouth veiled. Heavy iron bracers and great open palms; he barely moves his feet.',
      vi: 'Đồng Cốt, con quỷ còn lại: gã khổng lồ lặng câm, làn da trần màu đồng cũ sẫm loang vệt xanh gỉ, đầu trùm mũ vải, ngực quấn chéo vải đen than, dây đỏ thắm và mảnh trăng khuyết bằng xương giống hệt đồng bọn, miệng che khăn. Cổ tay đeo vòng sắt nặng, đôi bàn tay mở to lớn; hắn hầu như không nhấc chân.',
    },
    general: {
      en: 'Thiết Hoa Tướng Quân, the Iron-Flower General: a cavalry commander in dark lamellar under a night-blue cloak, a closed helmet with a stern steel face guard and a black horsehair plume, a long glaive. Struck bare-headed, she is a young woman with long black hair flying; the white plum blossom on her breastplate tells the rest.',
      vi: 'Thiết Hoa Tướng Quân: vị tướng kỵ binh trong giáp lá sắt sẫm dưới áo choàng xanh đêm, mũ trụ kín với mặt nạ thép nghiêm khắc và chùm lông đuôi ngựa đen, tay cầm đại đao cán dài. Khi mũ bị đánh văng, lộ ra một thiếu nữ tóc đen dài tung bay; đóa mai trắng trên tấm hộ tâm kể nốt phần còn lại.',
    },
    khan: {
      en: 'Thương Lang Đại Hãn, the Great Khan of the Blue Wolf: a broad bearded khan in gilded lamellar and a night-blue coat, a blue-grey wolf pelt on his shoulders and a tall gilded helmet, riding a stocky blue-roan war horse in iron barding. Behind his saddle rises the standard of nine white horse-tails; a heavy sabre in his right hand.',
      vi: 'Thương Lang Đại Hãn: vị đại hãn vạm vỡ râu rậm khoác giáp lá mạ vàng và áo choàng xanh đêm, tấm da sói xám xanh trên vai, đội mũ trụ mạ vàng cao vút, cưỡi con chiến mã lông xám xanh chắc nịch phủ giáp sắt. Sau yên ngựa dựng cao cây cờ chín đuôi ngựa trắng; tay phải cầm thanh loan đao nặng.',
    },
  },
  rt = 3949392,
  jt = 2303791,
  Tt = 8226710,
  Kt = 14279144,
  Fe = 9674412,
  _0 = 2243186,
  St = 3889820,
  U0 = 1579037,
  Yt = 986898,
  C0 = 1184278,
  h0 = 14132284,
  gt = 10120482,
  tt = 3877410,
  Ln = 2759959,
  nt = 2499630,
  yt = 1578782,
  pt = 4999257,
  Wt = 11739180,
  Ne = 15525071;
function Lt(n, t, e, o = 0, s = 0, a = null, r = null) {
  const c = new S0();
  return (
    r ? Ht(c, t, e, o, s, r[0], r[1], r[2]) : Ht(c, t, e, o, s),
    a && c.scale.set(a[0], a[1], a[2]),
    c.updateMatrix(),
    n.clone().applyMatrix4(c.matrix)
  );
}
const z0 = (n, t, e) => {
    const o = e <= n ? 0 : e >= t ? 1 : (e - n) / (t - n);
    return o * o * (3 - 2 * o);
  },
  qt = (n, t, e = 0.12, o = 0.85) =>
    n.act === t ? z0(0, e, n.actT / n.actDur) * (1 - z0(o, 1, n.actT / n.actDur)) : 0;
function Dn(n, t, e = 18) {
  return g('hA|helm|' + n, () => E0(t, X0(e, 7, 11)).scale(1, 1, g0));
}
function Oe(n, t, e, o = 16, s = g0) {
  return g('hA|curtain|' + n, () => {
    const a = X0(o, 6, 9),
      r = E0(t, a, e, I - 2 * e);
    return (r.scale(1, 1, s), r.computeVertexNormals(), r);
  });
}
function Ft(n, t, e, o, s = 0.5) {
  return g('hA|plume|' + n, () => {
    const a = [],
      r = o0.LV ? t : Math.max(3, t - 2);
    for (let c = 0; c < r; c++) {
      const l = (c / r) * I,
        h = Math.sin(l),
        u = Math.cos(l);
      a.push(
        r0(
          [h * 0.02, 0, u * 0.02],
          [h * s, -1, u * s * 0.6 - 0.65],
          e * (0.85 + (0.3 * ((c * 7) % 3)) / 2),
          o,
          5,
        ),
      );
    }
    return H(a);
  });
}
function De(n, t, e) {
  return g(`hA|claw|${n}|${t}|${e}`, () => {
    const o = new fn();
    (o.moveTo(0, -t * 0.5),
      o.quadraticCurveTo(n * 0.55, -t * 0.6, n, t * 1.7),
      o.quadraticCurveTo(n * 0.5, t * 0.45, 0, t * 0.5),
      o.lineTo(0, -t * 0.5));
    const s = new pn(o, { depth: e, bevelEnabled: !1, curveSegments: X0(5, 2, 3) });
    return (
      s.deleteAttribute('uv'),
      s.applyMatrix4(new ke().set(0, 0, -1, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)),
      s.translate(e / 2, 0, 0),
      s
    );
  });
}
function qn(n, t, e, o, s, a = 0, r = 0) {
  return g('hA|blade|' + n, () => {
    const c = new fn();
    (c.moveTo(-e * 0.45, 0),
      c.lineTo(-e * 0.5 - r, t * 0.55),
      c.quadraticCurveTo(-e * 0.45 + s * 0.4, t * 0.9, s, t),
      c.quadraticCurveTo(e * 0.9 + s * 0.5, t * 0.62, e * 0.6, t * 0.3),
      c.lineTo(e * 0.5, 0),
      c.lineTo(-e * 0.45, 0));
    const l = new pn(c, { depth: o, bevelEnabled: !1, curveSegments: X0(6, 2, 3) });
    return (l.deleteAttribute('uv'), l.translate(0, 0, -o / 2), l.rotateY(-w / 2), l.translate(0, a, 0), l);
  });
}
function qe(n, t) {
  return [
    g('hA|plumP|' + n, () =>
      H(
        [0, 1, 2, 3, 4].map((e) => {
          const o = (e / 5) * I + w / 2;
          return R(
            o0.LV ? T(t * 0.55, 10, 6) : W0(t * 0.55, 5, 1),
            [Math.cos(o) * t * 0.62, Math.sin(o) * t * 0.62, 0],
            null,
            [1, 1, 0.45],
          );
        }),
      ),
    ),
    g('hA|plumH|' + n, () =>
      R(o0.LV ? T(t * 0.36, 8, 6) : W0(t * 0.36, 5, 1), [0, 0, t * 0.12], null, [1, 1, 0.6]),
    ),
  ];
}
function Ie(n) {
  return g('hA|crescent|' + n, () => {
    const t = new Cn(n, n * 0.28, X0(4, 3, 3), X0(10, 5, 6), w * 1.25);
    return (t.rotateZ(-w * 0.125 - w / 2 + w), t.deleteAttribute('uv'), t);
  });
}
function kt(n, t, e, o, s) {
  const a = [];
  let r = n;
  for (let c = 0; c < e; c++) {
    const l = Q(new O());
    (c === 0 ? l.position.set(t[0], t[1], t[2]) : (l.position.y = -o[c - 1]),
      r.add(l),
      s(l, c),
      a.push(l),
      (r = l));
  }
  return a;
}
function Mt(n, t, e, o, s, a, r, c = 0, l = 1) {
  const h = r.time + r.seed;
  en(n[0], t, e, o, s);
  for (let u = 1; u < n.length; u++)
    n[u].rotation.set(
      a * u * 0.5 + Math.sin(h * 2.3 - u * 0.9 + c) * 0.12 * l,
      0,
      Math.sin(h * 1.7 - u * 0.8 + c) * 0.1 * l,
    );
}
function Xn(n) {
  let t = n.run;
  if (n.act === 'dash' || n.act === 'spin') {
    const e = n.actT / n.actDur;
    t = Math.max(t, z0(0, 0.15, e) * (1 - z0(0.8, 1, e)));
  }
  return t;
}
const Pe = W({
    BX: 0.14,
    BY: -0.05,
    HX: -0.12,
    TX: 0.04,
    SRX: -0.8,
    SRZ: 0.72,
    ERX: -0.95,
    SLX: -0.8,
    SLZ: 0.72,
    ELX: -0.95,
    LRZ: 0.3,
    LLZ: 0.3,
    LRX: -0.28,
    LLX: -0.28,
    KR: 0.55,
    KL: 0.55,
  }),
  Bn = W({
    SRX: -2.95,
    SRZ: 0.2,
    ERX: -0.5,
    SLX: -2.95,
    SLZ: 0.2,
    ELX: -0.5,
    HX: -0.3,
    BX: -0.08,
    TX: -0.06,
  }),
  Ue = {
    atk: [
      W({
        SRX: -1.25,
        SRZ: 1.3,
        ERX: -0.45,
        SLX: -1.25,
        SLZ: 1.3,
        ELX: -0.45,
        TX: -0.12,
        BX: -0.02,
        HX: -0.25,
        BY: -0.03,
      }),
      W({
        SRX: -1.45,
        SRZ: -0.05,
        ERX: -0.5,
        SLX: -1.45,
        SLZ: -0.05,
        ELX: -0.5,
        BX: 0.38,
        BF: 0.22,
        BY: -0.1,
        TX: 0.12,
        HX: -0.05,
        LRX: -0.75,
        KR: 0.95,
        LLX: 0.3,
        KL: 0.4,
      }),
    ],
    atk2: [
      W({ SRX: -2.85, SRZ: 0.55, ERX: -0.9, TY: -0.5, HY: 0.3, SLX: -0.6, SLZ: 0.6, ELX: -1, BX: -0.1 }),
      W({
        SRX: -0.75,
        SRZ: -0.15,
        ERX: -0.1,
        TY: 0.5,
        HY: -0.3,
        BX: 0.42,
        BF: 0.16,
        BY: -0.1,
        SLX: 0.2,
        SLZ: 0.7,
        ELX: -0.7,
        LRX: -0.6,
        KR: 0.8,
        KL: 0.3,
      }),
    ],
    cast: W({
      SRX: -0.35,
      SRZ: 1.3,
      ERX: -0.3,
      SLX: -0.35,
      SLZ: 1.3,
      ELX: -0.3,
      HX: -0.2,
      TX: -0.06,
      BZ: -0.08,
      TZ: 0.06,
    }),
    castUp: [
      W({
        SRX: -2.95,
        SRZ: 0.22,
        ERX: -0.45,
        SLX: -2.95,
        SLZ: 0.22,
        ELX: -0.45,
        HX: -0.45,
        BX: -0.2,
        TX: -0.08,
        BY: 0.04,
        LRZ: 0.2,
        LLZ: 0.2,
      }),
      W({
        SRX: -0.9,
        SRZ: 0.05,
        ERX: -0.1,
        SLX: -0.9,
        SLZ: 0.05,
        ELX: -0.1,
        BX: 0.55,
        TX: 0.15,
        BY: -0.17,
        HX: 0,
        LRX: -0.5,
        LLX: -0.5,
        KR: 0.8,
        KL: 0.8,
        LRZ: 0.35,
        LLZ: 0.35,
      }),
    ],
    spin: W({
      SRX: -1.45,
      SRZ: 0.95,
      ERX: -0.2,
      SLX: -1.3,
      SLZ: -0.25,
      ELX: -0.55,
      TY: 0.45,
      BX: -0.15,
      BZ: 0.14,
      HX: -0.1,
      LRZ: 0.3,
      LLZ: 0.3,
      KR: 0.45,
      KL: 0.45,
    }),
    dash: W({
      BX: 0.75,
      BY: -0.16,
      BF: 0.22,
      TY: -0.6,
      TX: 0.1,
      HY: 0.45,
      HX: -0.6,
      SRX: 0.25,
      SRZ: 0.2,
      ERX: -1.7,
      SLX: 0.7,
      SLZ: 0.35,
      ELX: -0.6,
      LRX: -0.9,
      KR: 0.9,
      LLX: 0.8,
      KL: 0.4,
    }),
    hit: On,
  };
function je(n) {
  const t = o0.LV,
    e = t === 2,
    o = 10902076,
    s = 12348746,
    a = 8208168,
    r = 1844034,
    c = 1776159,
    l = 2.15,
    h = 1.72,
    u = At({
      scale: l,
      tw: h,
      top: o,
      skirt: { color: r, bot: 0.33, len: 0.13, jag: 0 },
      legs: { thigh: o, shin: c, foot: c, sole: Yt, thick: 1.55 },
      arms: { upper: _0, shoulder: _0, forearm: _0, hand: o, cuff: h0, thick: 1.85, wide: !0 },
      face: {
        skin: o,
        eyeColor: 1379336,
        iris: 5913118,
        eyeW: 0.058,
        eyeH: 0.06,
        eyeX: 0.15,
        eyeY: -0.02,
        brow: { color: C0, angle: 0.42, r: 0.03, len: 0.12, dy: 0.028 },
        mouth: 'grit',
      },
    }),
    { M: f, torso: M, head: p, rig: d } = u,
    m = new O();
  (m.position.set(0, 0.08, -0.03),
    (m.rotation.x = -0.22),
    p.add(m),
    m.add(
      i(
        g('hA|chCap', () =>
          E0(
            [
              [0.44, 0],
              [0.42, 0.08],
              [0.34, 0.18],
              [0.22, 0.27],
              [0.1, 0.35],
              [0, 0.39],
            ],
            X0(16, 7, 10),
          ).scale(1, 1, g0),
        ),
        f.t(_0),
        { outline: m0 },
      ),
    ),
    m.add(
      i(
        g('hA|chBrim', () => {
          const A = E0(
            [
              [0.43, 0.01],
              [0.47, 0.03],
              [0.485, 0.11],
              [0.46, 0.13],
            ],
            X0(18, 8, 11),
          );
          return (A.scale(1, 1, g0), A.computeVertexNormals(), A);
        }),
        f.t(St, { side: P0 }),
        { outline: y },
      ),
    ),
    m.add(
      i(
        g('hA|chBrimEdge', () => R(u0(0.475, 0.02, 4, 22, 10), [0, 0.12, 0], [w / 2, 0, 0], [1, g0, 1])),
        f.t(h0),
        { outline: !1 },
      ),
    ),
    m.add(
      i(
        g('hA|chCapKnot', () =>
          H([
            R(t ? T(0.06, 8, 6) : W0(0.06, 5, 1), [0, 0.42, 0]),
            r0([0, 0.44, 0], [0, 1, 0], 0.1, 0.035, 5),
          ]),
        ),
        f.t(h0),
        { outline: y },
      ),
    ),
    p.add(
      i(
        g('hA|chNose', () => R(T(0.06, 10, 8), [0, -0.09, 0.4], null, [1.25, 0.9, 0.9])),
        f.t(a),
        { outline: !1 },
      ),
    ),
    p.add(
      i(
        g('hA|chStache', () =>
          H(
            [-1, 1].flatMap((A) => [
              x0([A * 0.02, -0.145, 0.405], [A * 0.12, -0.17, 0.38], 0.028, 5, 0.022),
              x0([A * 0.12, -0.17, 0.38], [A * 0.16, -0.29, 0.33], 0.022, 5, 0.012),
            ]),
          ),
        ),
        f.t(C0),
        { outline: y },
      ),
    ));
  const E = kt(p, [0, -0.02, -0.38], e ? 3 : 2, [0.13, 0.13], (A, P) => {
      A.add(
        i(t ? T(0.05 - P * 0.008, 8, 6) : W0(0.05, 5, 1), f.t(C0), {
          pos: [0, -0.06, 0],
          scale: [1, 1.5, 1],
          outline: t ? y : !1,
        }),
      );
    }),
    Z = (A) => M0(A, h) * L0;
  (M.add(
    i(
      g('hA|chBelly', () => H([R(T(0.3, 18, 12), [0, 0.11, Z(0.1) - 0.17], null, [1.12, 0.95, 0.85])])),
      f.t(o),
      { outline: m0 },
    ),
  ),
    M.add(
      i(
        g('hA|chPecs', () =>
          H(
            [-1, 1].map((A) =>
              R(T(0.15, 14, 10), [A * 0.15, 0.335, Z(0.33) - 0.075], [0, A * 0.25, 0], [1.15, 0.8, 0.6]),
            ),
          ),
        ),
        f.t(s),
        { outline: !1 },
      ),
    ),
    t &&
      M.add(
        i(
          g('hA|chNavel', () => R(T(0.022, 6, 5), [0, 0.07, Z(0.1) + 0.085], null, [1, 1.3, 0.5])),
          v0(3808786),
          { outline: !1 },
        ),
      ));
  const X = 0.95,
    S = [0.1, 0.2, 0.3, 0.38, 0.44, 0.49].map((A) => [M0(A, h) + 0.03, A]);
  (M.add(
    i(
      g('hA|chJacket', () => {
        const A = E0(S, X0(16, 7, 10), X, I - 2 * X);
        return (A.scale(1, 1, L0), A.computeVertexNormals(), A);
      }),
      f.t(_0, { side: P0 }),
      { outline: m0 },
    ),
  ),
    M.add(
      i(
        Fn(
          'hA|chJacketEdge',
          h,
          [
            [
              [X, 0.1],
              [X, 0.3],
              [X - 0.1, 0.42],
              [X - 0.25, 0.49],
            ],
            [
              [-X, 0.1],
              [-X, 0.3],
              [-X + 0.1, 0.42],
              [-X + 0.25, 0.49],
            ],
            [
              [X, 0.1],
              [1.8, 0.1],
              [w, 0.1],
              [I - 1.8, 0.1],
              [I - X, 0.1],
            ],
          ],
          0.05,
          0.04,
        ),
        f.t(h0),
        { outline: !1 },
      ),
    ),
    M.add(
      i(
        g('hA|chBand', () => R(u0(M0(0, h) + 0.012, 0.04, 5, 24, 10), [0, 0, 0], [w / 2, 0, 0], [1, L0, 1])),
        f.t(St),
      ),
    ),
    M.add(
      i(
        g('hA|chRing', () =>
          H([R(u0(0.2, 0.055, 6, 22, 10), [0, 0.47, 0.02], [w / 2 + 0.28, 0, 0], [1.05, 1, 1])]),
        ),
        f.t(h0),
        { outline: y },
      ),
    ),
    t &&
      M.add(
        i(
          g('hA|chRing2', () =>
            H([R(u0(0.2, 0.03, 4, 22, 10), [0, 0.5, 0], [w / 2 + 0.28, 0, 0], [1.08, 1, 1])]),
          ),
          f.t(St),
          { outline: !1 },
        ),
      ));
  const b = Q(new O());
  (b.position.set(0, 0.42, Z(0.4) + 0.06),
    M.add(b),
    b.add(
      i(
        g('hA|chRibbons', () =>
          H([
            R(p0(0.06, 0.26, 0.02), [-0.06, -0.12, 0], [0, 0, 0.08]),
            R(p0(0.06, 0.3, 0.02), [0, -0.14, 0.004], [0, 0, 0]),
            R(p0(0.06, 0.24, 0.02), [0.06, -0.11, 0], [0, 0, -0.08]),
          ]),
        ),
        f.t(St),
        { outline: !1 },
      ),
    ),
    b.add(
      i(
        g('hA|chKnot', () => R(T(0.055, 8, 6), [0, 0, 0.01], null, [1.3, 1, 0.8])),
        f.t(h0),
        { outline: !1 },
      ),
    ));
  for (const A of [u.handR, u.handL]) A.scale.setScalar(1.15);
  for (const [A, P] of [
    [u.hipR, -1],
    [u.hipL, 1],
  ])
    ((A.position.x = P * 0.15 * h), A.add(i(Zt(0.085 * 1.75, 0.1), f.t(o), { pos: [0, -0.1, 0] })));
  for (const A of [u.kneeR, u.kneeL])
    ((A.position.y = -0.21),
      A.add(i(B0(0.125, 0.115, 0.13, 12), f.t(c), { pos: [0, -0.04, 0] })),
      A.add(
        i(
          g('hA|chToe', () => r0([0, -0.16, 0.12], [0, 0.55, 1], 0.12, 0.05, 6)),
          f.t(c),
          { outline: y },
        ),
      ),
      A.add(i(zt(0.12, 0.022, 4, 14, 8), f.t(h0), { pos: [0, 0.025, 0], rot: [w / 2, 0, 0] })));
  const K = Q(new O());
  (K.position.set(0, 1.42, 0.08),
    M.add(K),
    K.add(
      i(W0(0.36, t ? 7 : 5, 2), f.t(6117987), { scale: [1.1, 0.85, 1], rot: [0.3, 0.4, 0.1], outline: m0 }),
    ),
    t && K.add(i(W0(0.2, 5, 1), f.t(7828348), { pos: [0.12, 0.12, 0.18], scale: [1, 0.6, 1], outline: !1 })));
  let F = !1,
    q = 0;
  u.preBake = () => K.scale.setScalar(1);
  const j = new S0();
  (j.position.set(0, 0.25, 0.2), M.add(j));
  const U = new S0();
  (U.position.set(0, -0.1, 0),
    u.handR.add(U),
    (u.anchors.chest = j),
    (u.anchors.weaponTip = U),
    u.sec.push((A, P) => {
      const x = A.time + A.seed,
        G = A.run;
      q += ((F ? 1 : 0) - q) * (1 - Math.exp(-10 * (P || 0)));
      let C = q;
      (A.act === 'castUp' && A.actT / A.actDur > 0.78 && (C = 0),
        A.dead && (C = 0),
        K.scale.setScalar(Math.max(1e-4, C)),
        b.rotation.set(-0.1 - G * 0.4 + Math.sin(x * 2.1) * 0.06, 0, Math.sin(x * 1.4) * 0.08),
        Mt(E, u.spinG, 0.8, 0.15 + G * 0.6 + Math.sin(x * 7) * 0.08 * G, Math.sin(x * 1.3) * 0.1, 0.1, A));
    }));
  const $ = Bt(u, {
    styleObj: Ue,
    radius: 1.2,
    runHz: 1.2,
    stride: 0.6,
    lean: 0.8,
    bob: 1.4,
    kMul: 0.85,
    deadLift: 0.42,
    pelvisY: 0.46,
    rest: Pe,
    opts: n,
    key: 'hordeA_champion',
    preAct(A, P) {
      q > 0.001 && !A.dead && it(P, Bn, Bn, 0, q);
    },
    postAct(A, P, x) {
      if (A.act === 'cast') {
        const G = z0(0.05, 0.4, x) * (1 - z0(0.44, 0.52, x)),
          C = 1 - z0(0.88, 1, x);
        ((P[d0.LRX] += (-0.55 * G - P[d0.LRX] * 0.5) * C),
          (P[d0.KR] += (0.75 * G - P[d0.KR] * 0.3) * C),
          (P[d0.LRZ] += 1.05 * G * C),
          (P[d0.LLZ] += 0.12 * G * C),
          (P[d0.BZ] += -0.22 * G * C),
          (P[d0.BY] += (-0.1 * z0(0.48, 0.55, x) * (1 - z0(0.75, 1, x)) + 0.05 * G) * C),
          (P[d0.TZ] += -0.1 * G * C));
      }
    },
  });
  return (
    ($.setRock = (A) => {
      F = !!A;
    }),
    $
  );
}
function In(n, t, e, o = !0) {
  const { M: s, torso: a } = n,
    r = o0.LV;
  if (
    (a.add(
      i(
        g('hA|gSash|' + t + '|' + e, () =>
          H([R(u0(M0(e, t) + 0.015, 0.035, 5, 22, 10), [0, e, 0], [w / 2 + 0.05, 0, 0.06], [1, L0, 1])]),
        ),
        s.t(Wt),
        { outline: y },
      ),
    ),
    !o)
  )
    return null;
  const c = Q(new O());
  return (
    c.position.set(0.12 * t, e - 0.01, M0(e, t) * L0 * 0.8),
    (c.rotation.y = 0.5),
    a.add(c),
    c.add(
      i(
        g('hA|gKnot', () =>
          H([
            R(T(0.045, 8, 6), [0, 0, 0.02], null, [1.3, 1, 0.8]),
            R(p0(0.045, 0.32, 0.016), [-0.02, -0.17, 0.02], [0, 0, 0.12]),
            R(p0(0.04, 0.26, 0.016), [0.03, -0.14, 0.025], [0, 0, -0.15]),
            ...(r
              ? [
                  r0([-0.04, -0.33, 0.02], [-0.1, -1, 0], 0.07, 0.03, 4),
                  r0([0.05, -0.27, 0.025], [0.1, -1, 0], 0.06, 0.025, 4),
                ]
              : []),
          ]),
        ),
        s.t(Wt),
        { outline: y },
      ),
    ),
    c
  );
}
function Pn(n, t, e, o = 0.03) {
  const { M: s, torso: a } = n,
    r = M0(e, t) * L0 + o;
  (a.add(i(Ie(0.06), s.t(Ne), { pos: [0, e, r], outline: y })),
    a.add(
      i(
        g('hA|gCord|' + t, () =>
          H([
            x0([-0.09, e + 0.16, r - 0.04], [0, e + 0.06, r], 0.008, 4),
            x0([0.09, e + 0.16, r - 0.04], [0, e + 0.06, r], 0.008, 4),
          ]),
        ),
        s.t(Wt),
        { outline: !1 },
      ),
    ));
}
const yn = W({
    SRX: -2.7,
    SRZ: 0.9,
    ERX: -0.6,
    TY: -0.6,
    HY: 0.3,
    BX: 0.12,
    BY: -0.08,
    SLX: -0.5,
    SLZ: 0.5,
    ELX: -1.2,
    LRX: -0.4,
    LLX: 0.15,
    KR: 0.75,
    KL: 0.5,
  }),
  Zn = W({
    SRX: -0.6,
    SRZ: -0.6,
    ERX: -0.05,
    TY: 0.75,
    HY: -0.45,
    BX: 0.45,
    BF: 0.28,
    BY: -0.13,
    SLX: -0.2,
    SLZ: 0.7,
    ELX: -1.2,
    LRX: -0.8,
    LLX: 0.45,
    KR: 1,
    KL: 0.35,
  }),
  Qe = {
    atk: [yn, Zn],
    atk2: [Ct(yn), Ct(Zn)],
    cast: W({
      BX: 0.4,
      BY: -0.14,
      HX: -0.45,
      SRX: -1,
      SLX: -1,
      SRZ: 1.35,
      SLZ: 1.35,
      ERX: -0.1,
      ELX: -0.1,
      LRX: -0.6,
      LLX: -0.45,
      KR: 1,
      KL: 0.9,
      LRZ: 0.3,
      LLZ: 0.3,
    }),
    castUp: [
      W({
        SRX: -2.85,
        SLX: -2.85,
        SRZ: 0.35,
        SLZ: 0.35,
        ERX: -0.55,
        ELX: -0.55,
        HX: -0.5,
        TX: -0.12,
        BX: -0.12,
        BY: 0.14,
        LRX: -0.9,
        LLX: -0.3,
        KR: 1.5,
        KL: 1.1,
      }),
      W({
        SRX: -0.85,
        SLX: -0.85,
        SRZ: 0.1,
        SLZ: 0.1,
        ERX: -0.05,
        ELX: -0.05,
        HX: -0.25,
        TX: 0.1,
        BX: 0.62,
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
    spin: W({
      SRZ: 1.55,
      SLZ: 1.2,
      SRX: -0.35,
      SLX: 0.35,
      ERX: -0.1,
      ELX: -0.35,
      BX: 0.35,
      BY: -0.13,
      BZ: 0.2,
      HX: -0.3,
      TX: 0.05,
      KR: 0.8,
      KL: 0.8,
      LRX: -0.5,
      LLX: -0.35,
      LRZ: 0.25,
      LLZ: 0.25,
    }),
    dash3: [
      W({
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
      W({
        BY: 0.2,
        BX: 1,
        BF: 0.5,
        LRX: 0.85,
        LLX: 0.55,
        KR: 0.25,
        KL: 0.55,
        SRX: -2.3,
        SLX: -2.1,
        SRZ: 0.2,
        SLZ: 0.25,
        ERX: -0.1,
        ELX: -0.15,
        HX: -0.85,
        TX: 0.05,
      }),
      W({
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
    hit: W({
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
  $e = W({
    BX: 0.32,
    BY: -0.075,
    HX: -0.3,
    TX: 0.1,
    SRX: -0.95,
    SRZ: 0.42,
    ERX: -0.7,
    SLX: -0.35,
    SLZ: 0.62,
    ELX: -1.4,
    LRX: -0.65,
    LLX: 0.15,
    KR: 0.95,
    KL: 0.55,
    LRZ: 0.12,
    LLZ: 0.15,
  });
function Je(n) {
  const t = o0.LV,
    e = t === 2,
    o = 14263420,
    s = 1513246,
    a = 1.8,
    r = 1,
    c = At({
      scale: a,
      tw: r,
      top: nt,
      skirt: { color: yt, bot: 0.4, len: 0.36, jag: 0.1 },
      legs: { thigh: s, shin: pt, foot: U0, thick: 1 },
      arms: { upper: nt, shoulder: nt, forearm: rt, hand: U0, thick: 1.05, wide: !0 },
      face: {
        skin: o,
        eyeColor: 854544,
        iris: 14916138,
        eyeW: 0.082,
        eyeH: 0.07,
        eyeX: 0.155,
        eyeY: -0.005,
        lashes: !0,
        brow: { color: 1183768, angle: 0.48, r: 0.017, len: 0.09, dy: 0.02 },
        mouth: 'none',
      },
    }),
    { M: l, torso: h, head: u, rig: f } = c;
  (u.add(
    i(
      g('hA|clHood', () =>
        R(
          Rt(0.462, 22, 14, 0, I, w * 0.2, w * 0.8, 8, 4, 12, 7),
          [0, 0, -0.01],
          [w / 2 + 0.2, 0, 0],
          [1, Et, g0],
        ),
      ),
      l.t(nt, { side: P0 }),
      { outline: m0 },
    ),
  ),
    u.add(
      i(
        g('hA|clVeil', () =>
          R(Rt(0.452, 20, 8, w * 0.06, w * 0.88, w * 0.545, w * 0.33, 7, 3, 11, 4), [0, 0, 0], null, [
            1,
            Et,
            g0,
          ]),
        ),
        l.t(yt),
        { outline: y },
      ),
    ));
  const M = kt(u, [0, -0.3, 0.3], 2, [0.17], (X, S) => {
      X.add(
        i(
          g('hA|clVeilTail' + S, () =>
            R(o0.LV ? nn(0.1 - S * 0.03, 0.2, 6) : W0(0.1, 4, 1), [0, -0.09, 0], [w, 0, 0], [1, 1, 0.35]),
          ),
          l.t(yt),
          { outline: y },
        ),
      );
    }),
    p = [-1, 1].map((X) =>
      kt(u, [X * 0.12, 0.1, -0.4], e ? 3 : 2, [0.2, 0.2], (S, b) => {
        S.add(
          i(p0(0.075 - b * 0.012, 0.22, 0.016), l.t(b ? pt : nt), { pos: [0, -0.1, 0], outline: t ? y : !1 }),
        );
      }),
    ),
    d = kt(u, [0, -0.08, -0.4], e ? 4 : 3, [0.15, 0.15, 0.15], (X, S) => {
      (e
        ? X.add(
            i(
              g('hA|clBraidH', () =>
                H([
                  R(T(0.05, 8, 6), [0.012, -0.04, 0], null, [1, 1.1, 0.9]),
                  R(T(0.05, 8, 6), [-0.012, -0.1, 0], null, [1, 1.1, 0.9]),
                ]),
              ),
              l.t(C0),
              { outline: y },
            ),
          )
        : X.add(i(Zt(0.048, 0.1, 6), l.t(C0), { pos: [0, -0.075, 0], outline: t ? y : !1 })),
        S === (e ? 3 : 2) &&
          (X.add(
            i(zt(0.04, 0.016, 4, 10, 6), l.t(Wt), { pos: [0, -0.15, 0], rot: [w / 2, 0, 0], outline: !1 }),
          ),
          X.add(i(nn(0.05, 0.13, 6), l.t(C0), { pos: [0, -0.22, 0], rot: [w, 0, 0], outline: t ? y : !1 }))));
    });
  (Be(c, pt, 0.05),
    h.add(
      i(
        Nn(
          'hA|clWraps',
          r,
          [
            [
              [0.9, 0.44],
              [0.2, 0.3],
              [-0.6, 0.14],
              [-1.1, 0.06],
            ],
            [
              [-0.9, 0.44],
              [-0.4, 0.34],
            ],
          ],
          0.06,
        ),
        l.t(pt),
        { outline: !1 },
      ),
    ),
    h.add(
      i(
        g('hA|clCape', () => o0.skirtGeo(0.17, 0.4, 0.26, 0.07, 14).clone()),
        l.t(yt, { side: P0 }),
        { outline: y, pos: [0, 0.52, -0.02], scale: [1, 1, 0.82] },
      ),
    ));
  const m = In(c, r, 0.04);
  Pn(c, r, 0.3);
  const E = g('hA|clClaws', () =>
      H(
        [-1.5, -0.5, 0.5, 1.5].map((X) =>
          R(De(0.5 - Math.abs(X) * 0.05, 0.034, 0.016), [X * 0.033, -0.04, 0.025], [0, 0, X * 0.07]),
        ),
      ),
    ),
    Z = [];
  for (const X of [c.handR, c.handL]) {
    (X.add(i(E, l.t(Kt), { outline: y })),
      X.add(
        i(
          g('hA|clKnuckle', () =>
            H([R(p0(0.17, 0.065, 0.11), [0, -0.05, 0.02]), R(p0(0.13, 0.05, 0.14), [0, 0.04, 0.03])]),
          ),
          l.t(Tt),
          { outline: y },
        ),
      ));
    const S = new S0();
    (S.position.set(0, -0.44, 0.13), X.add(S), Z.push(S));
  }
  for (const X of [c.elR, c.elL])
    t &&
      X.add(i(zt(0.075, 0.016, 4, 12, 6), l.t(Tt), { pos: [0, -0.02, 0], rot: [w / 2, 0, 0], outline: !1 }));
  ((c.anchors.weaponTip = Z[0]), (c.anchors.clawR = Z[0]), (c.anchors.clawL = Z[1]));
  for (const X of [c.kneeR, c.kneeL])
    X.add(
      i(
        g('hA|clToe', () => r0([0, -0.15, 0.08], [0, 0.25, 1], 0.12, 0.05, 5)),
        l.t(U0),
        { outline: !1 },
      ),
    );
  return (
    c.sec.push((X) => {
      const S = X.time + X.seed,
        b = Xn(X),
        K = X.act === 'spin' ? qt(X, 'spin', 0.1, 0.9) : 0;
      Mt(
        d,
        c.spinG,
        0.85,
        0.35 + b * 1 + Math.sin(S * 9) * 0.08 * b + K * 0.4,
        Math.sin(S * 1.2) * 0.12 + K * 0.5,
        0.06,
        X,
        0,
        1 + b,
      );
      for (let F = 0; F < 2; F++)
        Mt(
          p[F],
          c.spinG,
          0.8,
          0.3 + b * 1.1 + Math.sin(S * 10 + F) * 0.12 * b,
          (F ? 0.15 : -0.15) + K * 0.4,
          0.1,
          X,
          F * 1.3,
          1 + b,
        );
      (Mt(M, c.spinG, 0.5, 0.1 + b * 0.6, 0, 0.05, X),
        m && m.rotation.set(-0.2 - b * 0.7 + Math.sin(S * 2) * 0.06, 0.5, Math.sin(S * 1.5) * 0.08));
    }),
    Bt(c, {
      styleObj: Qe,
      radius: 0.85,
      holdR: !0,
      holdL: !0,
      runHz: 1.9,
      stride: 1,
      lean: 1.6,
      bob: 1.1,
      kMul: 1.4,
      deadLift: 0.3,
      rest: $e,
      opts: n,
      key: 'hordeA_claw',
      runPose: W({ SRX: 0.95, SLX: 0.95, SRZ: 0.3, SLZ: 0.3, ERX: -0.25, ELX: -0.25, BX: 0.5, HX: -0.35 }),
      postAct(X, S, b) {
        if (X.act === 'cast') {
          const K = 1 - z0(0.22, 0.4, b);
          ((S[d0.SRZ] += (-0.45 - S[d0.SRZ]) * K),
            (S[d0.SLZ] += (-0.45 - S[d0.SLZ]) * K),
            (S[d0.SRX] += (-1.6 - S[d0.SRX]) * K),
            (S[d0.SLX] += (-1.6 - S[d0.SLX]) * K),
            (S[d0.ERX] += (-0.9 - S[d0.ERX]) * K),
            (S[d0.ELX] += (-0.9 - S[d0.ELX]) * K));
        }
      },
    })
  );
}
const t1 = {
    atk: [W({ SRY: 0 }, xn), An],
    atk2: [Ct(xn), Ct(An)],
    cast: W({
      SRX: -1.55,
      SLX: -1.55,
      SRZ: -0.12,
      SLZ: -0.12,
      ERX: -0.05,
      ELX: -0.05,
      BX: 0.2,
      BF: 0.12,
      BY: -0.12,
      HX: -0.12,
      TX: 0.04,
      LRZ: 0.42,
      LLZ: 0.42,
      LRX: -0.3,
      LLX: -0.3,
      KR: 0.75,
      KL: 0.75,
    }),
    castUp: [
      W({
        SRX: -2.9,
        SLX: -2.9,
        SRZ: 0.35,
        SLZ: 0.35,
        ERX: -0.3,
        ELX: -0.3,
        HX: -0.4,
        BX: -0.15,
        BY: 0.03,
        TX: -0.06,
      }),
      W({
        SRX: -0.55,
        SLX: -0.55,
        SRZ: 0.22,
        SLZ: 0.22,
        ERX: -0.1,
        ELX: -0.1,
        BX: 0.62,
        BY: -0.2,
        TX: 0.16,
        HX: 0.1,
        LRX: -0.55,
        LLX: -0.55,
        KR: 0.9,
        KL: 0.9,
        LRZ: 0.4,
        LLZ: 0.4,
      }),
    ],
    spin: W({
      SRZ: 1.45,
      SLZ: 1.45,
      SRX: 0,
      SLX: 0,
      ERX: -0.05,
      ELX: -0.05,
      BX: 0.06,
      LRZ: 0.25,
      LLZ: 0.25,
      KR: 0.3,
      KL: 0.3,
    }),
    dash: W({
      BX: 0.35,
      BY: -0.1,
      BF: 0.25,
      TY: 0.5,
      HY: -0.4,
      SRX: -1.6,
      SRZ: -0.05,
      ERX: -0.05,
      SLX: 0.4,
      SLZ: 0.3,
      ELX: -1.2,
      LRX: -0.8,
      KR: 0.8,
      LLX: 0.6,
      KL: 0.3,
    }),
    hit: W({
      BX: -0.12,
      BY: -0.03,
      HX: -0.2,
      TX: -0.08,
      SRZ: 0.45,
      SLZ: 0.45,
      SRX: -0.35,
      SLX: -0.35,
      ERX: -0.6,
      ELX: -0.6,
    }),
  },
  n1 = W({
    BX: 0.05,
    BY: -0.05,
    HX: 0.06,
    SRX: -0.28,
    SRZ: 0.38,
    ERX: -0.5,
    SLX: -0.28,
    SLZ: 0.38,
    ELX: -0.5,
    LRZ: 0.25,
    LLZ: 0.25,
    KR: 0.35,
    KL: 0.35,
    LRX: -0.15,
    LLX: -0.15,
  });
function e1(n) {
  const t = o0.LV,
    e = 6242084,
    o = 11039804,
    s = 3941396,
    a = 4164215,
    r = 2,
    c = 1.55,
    l = At({
      scale: r,
      tw: c,
      top: e,
      skirt: { color: nt, bot: 0.43, len: 0.3, jag: 0.06 },
      legs: { thigh: yt, shin: pt, foot: U0, sole: Yt, thick: 1.5 },
      arms: { upper: e, shoulder: e, forearm: rt, hand: e, thick: 1.75, wide: !0 },
      face: {
        skin: e,
        eyeColor: 788486,
        iris: 14205066,
        eyeW: 0.052,
        eyeH: 0.044,
        eyeX: 0.15,
        eyeY: 0,
        brow: { color: s, angle: 0.22, r: 0.034, len: 0.13, dy: 0.012 },
        mouth: 'none',
      },
    }),
    { M: h, torso: u, head: f, rig: M } = l;
  (f.add(
    i(
      g('hA|brBrow', () =>
        H([-1, 1].map((X) => Lt(T(0.09, 10, 6), X * 0.14, 0.08, -0.03, X * 0.25, [1.5, 0.45, 0.6]))),
      ),
      h.t(s),
      { outline: !1 },
    ),
  ),
    f.add(
      i(
        g('hA|brVeil', () =>
          R(Rt(0.45, 20, 8, w * 0.04, w * 0.92, w * 0.56, w * 0.36, 7, 3, 11, 4), [0, 0, 0], null, [
            1,
            Et,
            g0,
          ]),
        ),
        h.t(nt),
        { outline: y },
      ),
    ),
    f.add(
      i(
        g('hA|brHood', () =>
          R(
            Rt(0.462, 22, 14, 0, I, w * 0.26, w * 0.74, 8, 4, 12, 7),
            [0, 0, -0.01],
            [w / 2 + 0.12, 0, 0],
            [1, Et, g0],
          ),
        ),
        h.t(nt, { side: P0 }),
        { outline: m0 },
      ),
    ));
  const p = kt(f, [0, 0.05, -0.42], 2, [0.2], (X, S) => {
    X.add(i(p0(0.09 - S * 0.015, 0.22, 0.018), h.t(S ? pt : nt), { pos: [0, -0.1, 0], outline: t ? y : !1 }));
  });
  t &&
    f.add(
      i(
        g('hA|brVerdH', () =>
          H([
            Lt(T(0.05, 8, 6), 0.21, 0.02, -0.012, 0.5, [1, 0.45, 0.3]),
            Lt(T(0.04, 8, 6), -0.24, -0.06, -0.012, -0.4, [1, 0.45, 0.3]),
          ]),
        ),
        h.t(a),
        { outline: !1 },
      ),
    );
  const d = (X) => M0(X, c) * L0;
  (u.add(
    i(
      g('hA|brPecs', () =>
        H(
          [-1, 1].map((X) =>
            R(T(0.16, 14, 10), [X * 0.155, 0.33, d(0.33) - 0.085], [0, X * 0.25, 0], [1.15, 0.78, 0.6]),
          ),
        ),
      ),
      h.t(o),
      { outline: !1 },
    ),
  ),
    t &&
      u.add(
        i(
          g('hA|brAbs', () =>
            H(
              [
                [-0.07, 0.17],
                [0.07, 0.17],
                [-0.065, 0.07],
                [0.065, 0.07],
              ].map(([X, S]) => R(T(0.07, 8, 6), [X, S, d(S) - 0.035], null, [1, 0.75, 0.5])),
            ),
          ),
          h.t(o),
          { outline: !1 },
        ),
      ),
    u.add(
      i(
        Nn(
          'hA|brWraps',
          c,
          [
            [
              [1.05, 0.46],
              [0.3, 0.3],
              [-0.5, 0.12],
              [-0.95, 0.03],
            ],
            [
              [-1.05, 0.46],
              [-0.3, 0.3],
              [0.5, 0.12],
              [0.95, 0.03],
            ],
          ],
          0.075,
        ),
        h.t(pt),
        { outline: !1 },
      ),
    ),
    t &&
      u.add(
        i(
          Fn(
            'hA|brVerd',
            c,
            [
              [
                [1.5, 0.44],
                [1.6, 0.3],
                [1.55, 0.18],
              ],
              [
                [-2.3, 0.4],
                [-2.4, 0.22],
              ],
              [
                [2.6, 0.38],
                [2.7, 0.2],
              ],
            ],
            0.035,
            0.008,
          ),
          h.t(a),
          { outline: !1 },
        ),
      ));
  const m = In(l, c, 0.03);
  Pn(l, c, 0.3, 0.035);
  for (const [X, S] of [
    [l.shR, -1],
    [l.shL, 1],
  ])
    t &&
      X.add(
        i(
          g('hA|brVerdS' + S, () => R(T(0.08, 8, 6), [S * 0.08, 0.08, 0.02], null, [1, 0.4, 1])),
          h.t(a),
          { outline: !1 },
        ),
      );
  for (const X of [l.elR, l.elL])
    X.add(
      i(
        g('hA|brBracer', () =>
          H([
            R(u0(0.13, 0.024, 4, 14, 8), [0, -0, 0], [w / 2, 0, 0]),
            R(u0(0.17, 0.026, 4, 14, 8), [0, -0.12, 0], [w / 2, 0, 0]),
          ]),
        ),
        h.t(Tt),
        { outline: !1 },
      ),
    );
  const E = g('hA|brPalm', () =>
    H([
      R(T(0.13, 12, 8), [0, -0.12, 0], null, [0.5, 1.15, 1]),
      R(Zt(0.04, 0.08, 6), [0, -0.06, 0.12], [0.9, 0, 0]),
    ]),
  );
  for (const X of [l.handR, l.handL]) X.add(i(E, h.t(o), { outline: y }));
  const Z = new S0();
  return (
    Z.position.set(0, -0.24, 0),
    l.handR.add(Z),
    (l.anchors.weaponTip = Z),
    l.sec.push((X) => {
      const S = X.time + X.seed,
        b = Xn(X);
      (Ee(X, l.handR, l.handL, 0.3),
        Mt(p, l.spinG, 0.8, 0.25 + b * 0.9 + Math.sin(S * 8) * 0.1 * b, Math.sin(S * 1.1) * 0.1, 0.08, X),
        m && m.rotation.set(-0.15 - b * 0.6 + Math.sin(S * 1.7) * 0.05, 0.5, Math.sin(S * 1.3) * 0.06));
    }),
    Bt(l, {
      styleObj: t1,
      radius: 1.1,
      runHz: 1.05,
      stride: 0.55,
      lean: 0.6,
      bob: 1.6,
      kMul: 0.75,
      deadLift: 0.4,
      rest: n1,
      opts: n,
      key: 'hordeA_bronze',
    })
  );
}
const o1 = {
    atk: [W({ WR: -0.3 }, Ye), Ve],
    atk2: [_e, ze],
    cast: W({
      SRX: -1.5,
      SRZ: 0.05,
      ERX: -0.05,
      WR: 1.55,
      SLX: -1.3,
      SLZ: -0.25,
      ELX: -0.4,
      TY: 0.4,
      HY: -0.3,
      BX: 0.15,
      BF: 0.15,
      BY: -0.08,
      LRX: -0.6,
      KR: 0.6,
      LLX: 0.4,
    }),
    castUp: [Ce, We],
    spin: W({
      WR: 1.57,
      SRZ: 1.45,
      SLZ: 1.2,
      SRX: 0,
      SLX: 0.2,
      ERX: -0.05,
      ELX: -0.4,
      BX: 0.1,
      BZ: 0.1,
      LRZ: 0.18,
      LLZ: 0.18,
      KR: 0.3,
      KL: 0.3,
    }),
    dash: W({
      BX: 0.45,
      BY: -0.1,
      BF: 0.2,
      HX: -0.4,
      TX: 0.1,
      SRX: -1.2,
      SRZ: 0.1,
      ERX: -0.3,
      WR: 1.55,
      SLX: -1,
      SLZ: -0.2,
      ELX: -0.6,
      LRX: -0.85,
      KR: 0.75,
      LLX: 0.85,
      KL: 0.35,
    }),
    hit: On,
  },
  s1 = W({
    SRX: -0.3,
    SRZ: 0.28,
    ERX: -0.65,
    WR: 0.08,
    SLX: -0.05,
    SLZ: 0.32,
    ELX: -0.9,
    BX: 0.03,
    LRZ: 0.1,
    LLZ: 0.1,
    LRX: -0.06,
    LLX: 0.04,
  });
function a1(n) {
  const t = o0.LV,
    e = 15778976,
    o = 8006222,
    s = 16176863,
    a = 5660783,
    r = 1.8,
    c = 1.22,
    l = At({
      scale: r,
      tw: c,
      top: a,
      skirt: { color: a, bot: 0.42, len: 0.3, jag: 0 },
      legs: { thigh: _0, shin: rt, foot: U0, sole: Yt, thick: 1.1 },
      arms: { upper: _0, shoulder: rt, forearm: rt, hand: U0, cuff: h0, thick: 1.15 },
      face: {
        skin: e,
        eyeColor: 1774114,
        iris: 3823236,
        eyeW: 0.07,
        eyeH: 0.09,
        eyeX: 0.155,
        eyeY: -0.045,
        lashes: !0,
        brow: { color: 1512220, angle: 0.25, r: 0.015, len: 0.085, dy: 0.04 },
        mouth: 'flat',
        mouthColor: 10766159,
      },
    }),
    { M: h, torso: u, head: f, rig: M } = l,
    p = h.t(rt);
  h.t(Tt);
  const d = h.t(h0);
  (u.add(
    i(
      g('hA|gnLam', () =>
        H(
          [0.1, 0.19, 0.28, 0.37]
            .filter((x, G) => t || G % 2 === 0)
            .map((x) => R(u0(M0(x, c) + 0.004, 0.012, 3, 26, 10), [0, x, 0], [w / 2, 0, 0], [1, L0, 1])),
        ),
      ),
      h.t(jt),
      { outline: !1 },
    ),
  ),
    u.add(
      i(
        g('hA|gnBelt', () =>
          R(u0(M0(0.02, c) + 0.014, 0.045, 5, 24, 10), [0, 0.02, 0], [w / 2, 0, 0], [1, L0, 1]),
        ),
        h.t(St),
      ),
    ));
  const m = M0(0.27, c) * L0;
  (u.add(
    i(
      g('hA|gnGuard', () => R(B0(0.13, 0.13, 0.035, 16), [0, 0.27, m + 0.012], [w / 2, 0, 0])),
      p,
      { outline: y },
    ),
  ),
    u.add(
      i(
        g('hA|gnGuardRim', () => R(u0(0.13, 0.018, 4, 18, 10), [0, 0.27, m + 0.03])),
        d,
        { outline: !1 },
      ),
    ));
  const [E, Z] = qe('gn', 0.1);
  (u.add(i(E, h.t(s), { pos: [0, 0.27, m + 0.035], outline: !1 })),
    u.add(i(Z, d, { pos: [0, 0.27, m + 0.04], outline: !1 })),
    M.add(
      i(
        g('hA|gnSkirtRows', () =>
          H(
            [-0.09, -0.17].slice(0, t ? 2 : 1).map((x, G) => {
              const C = 0.28 * c + (0.42 * c - 0.28 * c) * ((0.05 - x) / 0.3);
              return R(u0(C + 0.004, 0.012, 3, 24, 10), [0, x, 0], [w / 2, 0, 0], [1, L0, 1]);
            }),
          ),
        ),
        h.t(jt),
        { outline: !1 },
      ),
    ));
  for (const [x, G] of [
    [l.shR, -1],
    [l.shL, 1],
  ])
    (x.add(i(Wn(), p, { pos: [G * 0.02, 0, 0], rot: [0, 0, -G * 0.35], scale: 1.25, outline: y })),
      t &&
        x.add(
          i(
            g('hA|gnPRim', () =>
              R(u0(0.15 * 1.25, 0.016, 3, 16, 8), [0, -0.012, 0], [w / 2, 0, 0], [1, 1, 1]),
            ),
            d,
            { pos: [G * 0.02, 0, 0], rot: [0, 0, -G * 0.35], outline: !1 },
          ),
        ));
  (Te(l, {
    color: _0,
    lining: o,
    y: 0.46,
    rT: 0.25,
    rM: 0.43,
    rB: 0.6,
    L1: 0.34,
    L2: 0.4,
    arc: w * 0.72,
    jag: 0,
    k: 1,
  }),
    u.add(
      i(
        g('hA|gnClasp', () =>
          H([-1, 1].map((x) => R(T(0.045, 8, 6), [x * 0.17, 0.44, 0.11], null, [1, 1, 0.6]))),
        ),
        d,
        { outline: !1 },
      ),
    ));
  const X = Q(new O());
  (f.add(X),
    X.add(
      i(
        Dn(
          'gn',
          [
            [0.475, 0.06],
            [0.47, 0.17],
            [0.43, 0.29],
            [0.33, 0.4],
            [0.2, 0.48],
            [0.08, 0.55],
            [0, 0.6],
          ],
          18,
        ),
        p,
        { outline: m0 },
      ),
    ),
    X.add(
      i(
        g('hA|gnBrim', () => R(u0(0.475, 0.032, 4, 26, 12), [0, 0.07, 0], [w / 2, 0, 0], [1, g0, 1])),
        d,
        { outline: !1 },
      ),
    ),
    X.add(
      i(
        g('hA|gnSpike', () =>
          H([
            R(B0(0.035, 0.05, 0.12, 8), [0, 0.64, 0]),
            r0([0, 0.7, 0], [0, 1, 0], 0.16, 0.035, 6),
            ...(t ? [R(T(0.045, 8, 6), [0, 0.7, 0])] : []),
          ]),
        ),
        d,
        { outline: y },
      ),
    ));
  const S = Q(new O());
  (S.position.set(0, 0.72, 0),
    X.add(S),
    S.add(i(Ft('gn', 8, 0.58, 0.07, 0.4), h.t(C0), { outline: y })),
    X.add(
      i(
        g('hA|gnMask', () =>
          R(Rt(0.458, 18, 10, w * 0.15, w * 0.7, w * 0.43, w * 0.42, 7, 3, 10, 5), [0, 0, 0.005], null, [
            1,
            Et,
            g0,
          ]),
        ),
        h.t(Fe),
        { outline: y },
      ),
    ),
    X.add(
      i(
        g('hA|gnSlits', () =>
          H([-1, 1].map((x) => Lt(p0(0.13, 0.032, 0.02), x * 0.15, -0.025, 0.045, x * 0.18))),
        ),
        v0(723728),
        { outline: !1 },
      ),
    ),
    X.add(
      i(
        g('hA|gnMaskRelief', () =>
          H([
            Lt(p0(0.045, 0.16, 0.035), 0, -0.07, 0.05),
            ...[-1, 1].map((x) => Lt(p0(0.16, 0.035, 0.03), x * 0.15, 0.04, 0.05, x * 0.3)),
            ...[-1, 1].map((x) => Lt(p0(0.13, 0.03, 0.03), x * 0.08, -0.19, 0.05, -x * 0.45)),
          ]),
        ),
        h.t(rt),
        { outline: !1 },
      ),
    ),
    X.add(
      i(
        Oe(
          'gnAv',
          [
            [0.5, -0.33],
            [0.475, -0.14],
            [0.465, 0.06],
          ],
          0.8,
          16,
        ),
        h.t(a, { side: P0 }),
        { outline: y },
      ),
    ),
    t &&
      X.add(
        i(
          g('hA|gnAvRows', () =>
            H(
              [-0.08, -0.22].map((x) => {
                const G = 0.465 + 0.034999999999999976 * ((0.06 - x) / 0.39) + 0.006,
                  C = new Cn(G, 0.012, 3, X0(16, 6, 9), I - 1.6);
                return (
                  C.deleteAttribute('uv'),
                  C.rotateX(w / 2),
                  C.rotateY(0.8 - w / 2),
                  C.scale(1, 1, g0),
                  C.translate(0, x, 0),
                  C
                );
              }),
            ),
          ),
          h.t(jt),
          { outline: !1 },
        ),
      ));
  const b = Q(new O());
  (f.add(b),
    b.add(
      i(
        g('hA|gnHairCap', () =>
          H([
            R(ye(0.42, 0.445, 0.47), [0, 0, 0]),
            o0.bang(-0.2, 0.17, 0.06, 0.25, 0.25, 0.3),
            o0.bang(-0.06, 0.13, 0.055, 0.31, 0.1, 0.45),
            o0.bang(0.13, 0.15, 0.058, 0.29, 0.2, 0.4),
            ...[-1, 1].map((x) => r0([x * 0.37, 0.1, 0.12], [x * 0.18, -1, 0.05], 0.5, 0.075, 6)),
          ]),
        ),
        h.t(C0),
        { outline: m0 },
      ),
    ),
    b.add(
      i(
        g('hA|gnRibbon', () =>
          H([
            R(u0(0.08, 0.025, 4, 10, 6), [0, 0.12, -0.4], [0.3, 0, 0]),
            ...(t
              ? [
                  R(p0(0.05, 0.2, 0.015), [0.06, 0.03, -0.43], [0.2, 0, -0.3]),
                  R(p0(0.05, 0.18, 0.015), [-0.05, 0.03, -0.43], [0.2, 0, 0.35]),
                ]
              : []),
          ]),
        ),
        h.t(o),
        { outline: !1 },
      ),
    ));
  const K = kt(b, [0, 0.1, -0.33], 3, [0.25, 0.25], (x, G) => {
    x.add(
      i(Ze(`gn${G}`, 0.27, 0.27 - G * 0.05, 0.22 - G * 0.07, 0.4), h.t(C0), { pos: [0, 0, 0], outline: y }),
    );
  });
  let F = !0,
    q = 1;
  l.preBake = () => {
    (X.scale.setScalar(1), b.scale.setScalar(1));
  };
  const j = new O();
  (l.handR.add(j),
    (l.weaponR = j),
    j.add(
      i(
        g('hA|gnHaft', () => H([R(B0(0.034, 0.038, 1.5, 7), [0, 0.32, 0])])),
        h.t(Ln),
        { outline: y },
      ),
    ),
    j.add(
      i(
        g('hA|gnRings', () =>
          H(
            [-0.42, 0.06, 1, 1.06]
              .map((x) => R(B0(0.046, 0.046, 0.045, 8), [0, x, 0]))
              .concat([r0([0, -0.44, 0], [0, -1, 0], 0.1, 0.04, 6)]),
          ),
        ),
        d,
        { outline: !1 },
      ),
    ),
    j.add(i(qn('gn', 0.7, 0.19, 0.026, 0.1, 1.06, 0.03), h.t(Kt), { outline: y })),
    t &&
      j.add(
        i(
          g('hA|gnSpur', () => R(nn(0.04, 0.16, 4), [0, 1.16, -0.1], [-1.9, 0, 0], [1, 1, 0.3])),
          h.t(Kt),
          { outline: !1 },
        ),
      ));
  const U = Q(new O());
  (U.position.set(0, 1.02, 0), j.add(U), U.add(i(Ft('gnTuft', 6, 0.2, 0.04, 0.6), h.t(C0), { outline: !1 })));
  const $ = new S0();
  ($.position.set(0, 1.76, 0.1), j.add($), (l.anchors.weaponTip = $));
  const A = new S0();
  (A.position.set(0, 0.06, 0),
    f.add(A),
    (l.anchors.head = A),
    l.sec.push((x, G) => {
      const C = x.time + x.seed,
        a0 = Xn(x),
        K0 = x.act === 'spin' ? qt(x, 'spin', 0.1, 0.9) : 0;
      ((q += ((F ? 1 : 0) - q) * (1 - Math.exp(-14 * (G || 0)))),
        Math.abs(q - (F ? 1 : 0)) < 0.003 && (q = F ? 1 : 0),
        X.scale.setScalar(Math.max(1e-4, q)),
        b.scale.setScalar(Math.max(1e-4, 1 - q)),
        S.rotation.set(
          -0.15 - a0 * 0.6 + Math.sin(C * 2) * 0.05 - x.P[d0.HX] * 0.5,
          0,
          Math.sin(C * 1.4) * 0.08 + K0 * 0.5,
        ),
        U.rotation.set(Math.sin(C * 2.3) * 0.12 + a0 * 0.3, 0, Math.sin(C * 1.7) * 0.1),
        Mt(
          K,
          l.spinG,
          0.8,
          0.12 + a0 * 1.05 + K0 * 0.5 + Math.sin(C * 9.5) * 0.08 * a0,
          Math.sin(C * 1.1) * 0.08 + K0 * 0.35,
          0.1,
          x,
          0,
          1 + 1.5 * a0,
        ));
    }));
  const P = Bt(l, {
    styleObj: o1,
    radius: 0.9,
    holdR: !0,
    runHz: 1.5,
    stride: 0.8,
    lean: 1,
    bob: 1,
    kMul: 1.1,
    deadLift: 0.3,
    rest: s1,
    opts: n,
    key: 'hordeA_general',
  });
  return (
    (P.setHelm = (x) => {
      F = x !== !1;
    }),
    P
  );
}
const [
    Un,
    i1,
    Hn,
    on,
    r1,
    Nt,
    sn,
    c1,
    an,
    jn,
    Qn,
    En,
    l1,
    rn,
    $n,
    cn,
    h1,
    Jn,
    ln,
    te,
    Tn,
    ne,
    d1,
    hn,
    u1,
    f1,
    _o,
    ee,
  ] = [
    'BY',
    'BX',
    'BYAW',
    'BZ',
    'BF',
    'TX',
    'TY',
    'TZ',
    'HX',
    'HY',
    'HZ',
    'SRX',
    'SRY',
    'SRZ',
    'ERX',
    'SLX',
    'SLY',
    'SLZ',
    'ELX',
    'LRX',
    'LRZ',
    'KR',
    'LLX',
    'LLZ',
    'KL',
    'WR',
    'WL',
    'X1',
  ].map((n) => d0[n]),
  ht = 1.2,
  Rn = 0.84,
  ot = [0, 0.37, -0.03],
  oe = {
    atk: [
      W({
        SRX: -2.7,
        SRZ: 0.5,
        ERX: -0.7,
        WR: -0.4,
        TY: -0.5,
        TX: -0.08,
        SLX: -0.7,
        SLZ: 0.3,
        ELX: -1,
        HX: -0.2,
        LRX: -0.2,
      }),
      W({
        SRX: -0.9,
        SRZ: -0.3,
        ERX: -0.1,
        WR: 2.2,
        TY: 0.55,
        TX: 0.25,
        SLX: -0.6,
        SLZ: 0.35,
        ELX: -1,
        HX: 0.12,
        LRX: -0.55,
        KR: 0.6,
        BX: 0.06,
        BF: 0.06,
      }),
    ],
    atk2: [
      W({ SRX: -1.4, SRZ: -0.75, ERX: -1.3, WR: 1.6, TY: -0.75, SLX: -0.6, SLZ: 0.35, ELX: -1, HY: 0.2 }),
      W({
        SRX: -1.45,
        SRZ: 1.25,
        ERX: -0.1,
        WR: 1.6,
        TY: 0.6,
        SLX: -0.6,
        SLZ: 0.35,
        ELX: -1,
        HY: -0.25,
        HX: -0.15,
        LLX: -0.4,
        KL: 0.5,
      }),
    ],
    cast: W({
      SRX: -1.55,
      SRZ: 0.15,
      ERX: -0.05,
      WR: 1.5,
      TY: 0.25,
      TX: 0.1,
      SLX: -0.9,
      SLZ: 0.5,
      ELX: -0.8,
      HX: -0.25,
      HZ: 0.1,
    }),
    castUp: [
      W({
        SRX: -3,
        SRZ: 0.25,
        ERX: -0.15,
        WR: 0,
        TX: -0.12,
        SLX: -0.6,
        SLZ: 0.4,
        ELX: -1,
        BX: -0.3,
        BY: 0.12,
        BF: -0.12,
        HX: -0.5,
        LRX: -1,
        LLX: -0.7,
        KR: 1.4,
        KL: 1.5,
        LRZ: 0.25,
        LLZ: 0.25,
        X1: 0.3,
      }),
      W({
        SRX: -1.4,
        SRZ: 0.1,
        ERX: -0.05,
        WR: 1.7,
        TX: 0.2,
        SLX: -0.6,
        SLZ: 0.35,
        ELX: -1,
        BX: 0.08,
        BY: -0.04,
        HX: 0.25,
        LRX: -0.35,
        KR: 0.3,
      }),
    ],
    spin: W({
      SRX: -0.2,
      SRZ: 1.5,
      ERX: -0.05,
      WR: 1.57,
      TY: 0.3,
      SLX: -0.6,
      SLZ: 0.5,
      ELX: -1,
      BZ: 0.12,
      HY: 0.35,
    }),
    dash: W({
      SRX: -1.75,
      SRZ: 0.1,
      ERX: -0.15,
      WR: 1.45,
      TX: 0.45,
      SLX: -1,
      SLZ: 0.2,
      ELX: -0.7,
      HX: 0.35,
      BX: 0.05,
      BY: -0.04,
      X1: 0.6,
    }),
    hit: W({
      TX: -0.25,
      TZ: 0.1,
      SRX: -0.6,
      SRZ: 0.6,
      ERX: -0.9,
      SLX: -0.5,
      SLZ: 0.5,
      ELX: -1.1,
      HX: -0.45,
      HY: 0.2,
      BX: -0.12,
      BF: -0.06,
    }),
  },
  se = W({
    SRX: -0.55,
    SRZ: 0.35,
    ERX: -0.9,
    WR: 0.35,
    SLX: -0.75,
    SLZ: 0.15,
    ELX: -0.9,
    HX: 0,
    X1: 0,
    LRZ: 0,
    LLZ: 0.08,
  }),
  ae = W({
    BY: -0.5,
    BX: 0.06,
    BF: 0,
    BYAW: 0,
    BZ: 0,
    HX: 0.75,
    HY: 0.3,
    HZ: 0.35,
    LRX: -0.2,
    LLX: -0.45,
    KR: 2.1,
    KL: 2,
    LRZ: -0.9,
    LLZ: -0.7,
    X1: -0.3,
    TX: 0.6,
    TY: 0.25,
    TZ: 0.15,
    SRX: 0.2,
    SRZ: 1,
    ERX: -0.4,
    SLX: 0.3,
    SLZ: 0.9,
    ELX: -0.3,
    WR: 1.2,
  });
function ie(n, t) {
  (t.fill(0), (t[rn] = t[Jn] = 0.17), (t[$n] = t[ln] = -0.22), Ge(t, n.rest));
  const e = n.time + n.seed,
    o = n.run;
  if (
    ((t[on] += Math.sin(e * 0.55) * 0.02),
    (t[Un] += Math.sin(e * 1.1) * 0.006),
    (t[an] += Math.sin(e * 0.9) * 0.05 - Math.max(0, Math.sin(e * 0.63) - 0.94) * 6),
    (t[jn] += Math.sin(e * 0.37) * 0.14 * (1 - o)),
    (t[Qn] += Math.sin(e * 1.3) * 0.04),
    (t[hn] += 0.05 * (1 - o)),
    (t[Nt] += Math.sin(e * 2.2) * 0.015),
    (t[sn] += Math.sin(e * 0.45) * 0.1 * (1 - o)),
    (t[cn] += Math.sin(e * 1.1) * 0.03),
    (t[Nt] += 0.25 * o),
    (t[an] += 0.25 * o),
    (t[ee] += 0.5 * o),
    (t[cn] -= 0.25 * o),
    (t[ln] += 0.2 * o),
    n.act)
  ) {
    const s = n.actT / n.actDur,
      a = n.style;
    switch (n.act) {
      case 'attack':
      case 'attack2': {
        const r = n.act === 'attack' ? a.atk : a.atk2;
        it(t, r[0], r[1], R0(0.3, 0.42, s), R0(0, 0.1, s) * (1 - R0(0.62, 1, s)));
        break;
      }
      case 'cast': {
        it(t, a.cast, a.cast, 0, R0(0, 0.12, s) * (1 - R0(0.93, 1, s)));
        const r = R0(0.05, 0.2, s) * (1 - R0(0.8, 0.95, s));
        ((t[te] += (-0.7 * Math.max(0, Math.sin(s * I * 2.5)) - 0.1) * r),
          (t[ne] += 1.3 * Math.max(0, Math.sin(s * I * 2.5)) * r));
        break;
      }
      case 'castUp':
        it(t, a.castUp[0], a.castUp[1], R0(0.75, 0.84, s), R0(0, 0.15, s));
        break;
      case 'spin':
        it(t, a.spin, a.spin, 0, R0(0, 0.08, s) * (1 - R0(0.92, 1, s)));
        break;
      case 'hit':
        it(t, a.hit, a.hit, 0, s < 0.2 ? R0(0, 0.2, s) : 1 - R0(0.2, 1, s));
        break;
      case 'dash':
        it(t, a.dash, a.dash, 0, R0(0, 0.12, s) * (1 - R0(0.85, 1, s)));
        break;
    }
  }
  n.dead && it(t, n.deadKeys, n.deadKeys, 0, 1);
}
function mn(n) {
  let t = n.run,
    e = n.runPh,
    o = 0;
  if (n.act === 'dash') {
    const s = n.actT / n.actDur,
      a = R0(0, 0.1, s) * (1 - R0(0.85, 1, s));
    a > t && ((t = a), (o = 2.6));
  } else if (n.act === 'spin') {
    const s = n.actT / n.actDur,
      a = 0.7 * R0(0, 0.1, s) * (1 - R0(0.85, 1, s));
    a > t && ((t = a), (o = 2.2));
  }
  return (o && n.run < 0.5 && (e = (n.time + n.seed) * I * o), [t * (1 - n.deadAmt), e]);
}
function re(n, t) {
  const e = n.p,
    o = e.horse,
    [s, a] = mn(n),
    r = Math.sin(2 * a);
  o.position.set(0, (Rn + t[Un] + s * (0.05 + 0.05 * Math.sin(a + 0.6))) * ht, t[r1] * ht);
  const c = t[i1] + s * 0.11 * Math.sin(a + 2.2);
  (o.rotation.set(c, t[Hn], t[on]),
    e.hNeck.rotation.set(t[an] + s * 0.14 * Math.sin(a + 1), t[jn], 0),
    e.hHead.rotation.set(t[Qn] - s * 0.08 * Math.sin(a + 1), 0, 0));
  const l = (u, f, M, p, d, m, E, Z) => {
    const X = a - d * I;
    ((u.rotation.x = M + s * (-m * Math.sin(X))), (f.rotation.x = p + s * Z * Math.max(0, Math.cos(X)) * E));
  };
  (l(e.hFL, e.hFLk, t[d1], t[u1], 0.42, 0.75, 1.5, 1), l(e.hFR, e.hFRk, t[te], t[ne], 0.54, 0.75, 1.5, 1));
  const h = (u) => Math.min(0, u) * 0.9;
  (l(e.hBL, e.hBLk, t[hn], h(t[hn]) - 0, 0, 0.65, -1.1, 1),
    l(e.hBR, e.hBRk, t[Tn], h(t[Tn]), 0.12, 0.65, -1.1, 1),
    e.hTail.rotation.set(0.35 + t[ee] + s * 0.5, 0, 0),
    e.rig.position.set(ot[0], ot[1] + s * (0.05 + 0.03 * r), ot[2] + s * 0.04),
    e.rig.rotation.set(-c * 0.7, -t[Hn] * 0.3, -t[on] * 0.6),
    e.torso.rotation.set(t[Nt], t[sn], t[c1]),
    e.neck.rotation.set(-t[Nt] * 0.45 + n.dead * 0.3, -t[sn] * 0.35, 0),
    e.shR.rotation.set(t[En], -t[l1], -t[rn]),
    (e.elR.rotation.x = t[$n]),
    e.shL.rotation.set(t[cn], t[h1], t[Jn]),
    (e.elL.rotation.x = t[ln]),
    e.hipR.rotation.set(-0.6, 0, -0.85),
    e.kneeR.rotation.set(0.55, 0, 0.9),
    e.hipL.rotation.set(-0.6, 0, 0.85),
    e.kneeL.rotation.set(0.55, 0, -0.9),
    e.weaponR && Ke(e.weaponR, e.shR, e.elR, t[f1], -t[rn] * Math.min(1, Math.max(0, -t[En] / 1.57))));
}
function p1(n) {
  const t = o0.LV,
    e = t === 2,
    o = 12946015,
    s = 1976911,
    a = 7899552,
    r = 13226716,
    c = 8359067,
    l = 1776674,
    h = 1118484,
    u = 15986920,
    f = 1446415,
    M = 1.85,
    p = 1.42,
    d = At({
      scale: M,
      tw: p,
      top: h0,
      skirt: { color: s, bot: 0.44, len: 0.2, jag: 0 },
      legs: { thigh: s, shin: U0, foot: U0, sole: Yt, thick: 1.5 },
      arms: { upper: s, shoulder: h0, forearm: s, hand: tt, cuff: a, thick: 1.5 },
      face: {
        skin: o,
        eyeColor: 1182214,
        iris: 6964516,
        eyeW: 0.062,
        eyeH: 0.07,
        eyeX: 0.15,
        eyeY: -0.02,
        brow: { color: f, angle: 0.5, r: 0.03, len: 0.12, dy: 0.03 },
        mouth: 'none',
      },
    }),
    { M: m, torso: E, head: Z, rig: X } = d,
    S = m.t(h0),
    b = m.t(gt),
    K = m.t(rt);
  m.t(Tt);
  const F = m.t(a),
    q = m.t(c),
    j = m.t(l);
  (Z.add(
    i(
      g('hA|khBeard', () =>
        H([
          R(T(1, 12, 8), [0, -0.27, 0.25], [0.3, 0, 0], [0.27, 0.18, 0.16]),
          r0([0, -0.36, 0.27], [0, -1, 0.3], 0.2, 0.14, 6),
          ...[-1, 1].map((V) => R(T(1, 8, 6), [V * 0.22, -0.2, 0.25], [0, 0, 0], [0.11, 0.16, 0.12])),
        ]),
      ),
      m.t(f),
      { outline: y },
    ),
  ),
    t &&
      Z.add(
        i(
          g('hA|khStache', () =>
            H(
              [-1, 1].flatMap((V) => [
                x0([V * 0.02, -0.13, 0.405], [V * 0.13, -0.155, 0.38], 0.03, 5, 0.024),
                x0([V * 0.13, -0.155, 0.38], [V * 0.2, -0.26, 0.32], 0.024, 5, 0.012),
              ]),
            ),
          ),
          m.t(f),
          { outline: !1 },
        ),
      ),
    Z.add(
      i(
        g('hA|khNose', () => R(T(0.06, 10, 8), [0, -0.075, 0.405], null, [1.1, 0.9, 0.9])),
        m.t(11038023),
        { outline: !1 },
      ),
    ),
    Z.add(
      i(
        Dn(
          'kh',
          [
            [0.47, 0.1],
            [0.46, 0.2],
            [0.41, 0.32],
            [0.3, 0.44],
            [0.17, 0.56],
            [0.07, 0.7],
            [0, 0.78],
          ],
          18,
        ),
        S,
        { outline: m0 },
      ),
    ),
    e &&
      Z.add(
        i(
          g('hA|khHelmRibs', () =>
            H(
              [0, 1, 2, 3, 4, 5].slice(0, e ? 6 : 4).map((V) => {
                const N = (V / (e ? 6 : 4)) * I + w / (e ? 6 : 4);
                return x0(
                  [Math.sin(N) * 0.45, 0.2, Math.cos(N) * 0.43],
                  [Math.sin(N) * 0.07, 0.7, Math.cos(N) * 0.07],
                  0.018,
                  4,
                );
              }),
            ),
          ),
          b,
          { outline: !1 },
        ),
      ),
    Z.add(i(bn(0.47, 0.07, !0, I, 18), F, { outline: y, pos: [0, 0.1, -0.005], scale: [1, 1, g0] })),
    Z.add(
      i(
        g('hA|khFlaps', () =>
          H(
            [-1, 1].map((V) =>
              R(
                t ? T(0.12, 10, 7) : W0(0.12, 5, 2),
                [V * 0.43, -0.05, -0.05],
                [0, 0, V * 0.15],
                [0.45, 1.4, 1],
              ),
            ),
          ),
        ),
        F,
        { outline: y },
      ),
    ),
    Z.add(
      i(
        g('hA|khSpike', () =>
          H([R(B0(0.04, 0.055, 0.14, 8), [0, 0.82, 0]), r0([0, 0.88, 0], [0, 1, 0], 0.26, 0.04, 6)]),
        ),
        S,
        { outline: y },
      ),
    ));
  const U = Q(new O());
  (U.position.set(0, 0.92, 0),
    Z.add(U),
    U.add(i(Ft('kh', 6, 0.3, 0.05, 0.55), m.t(u), { outline: y })),
    E.add(i(Ae(p, e ? [0.12, 0.22, 0.32] : [0.14, 0.28]), b, { outline: !1 })),
    E.add(
      i(
        g('hA|khBelt', () =>
          R(u0(M0(0.02, p) + 0.016, 0.05, 5, 18, 10), [0, 0.02, 0], [w / 2, 0, 0], [1, L0, 1]),
        ),
        m.t(s),
      ),
    ),
    E.add(
      i(
        g('hA|khBuckle', () => R(T(0.06, 10, 8), [0, 0.02, M0(0.02, p) * L0 + 0.06], null, [1.2, 1, 0.5])),
        S,
        { outline: !1 },
      ),
    ),
    e &&
      X.add(
        i(
          g('hA|khHem', () =>
            R(u0(0.44 * p - 0.005, 0.03, 4, 16, 10), [0, 0.05 - 0.2, 0], [w / 2, 0, 0], [1, L0, 1]),
          ),
          S,
          { outline: !1 },
        ),
      ),
    E.add(
      i(bn(0.25, 0.1, !0, I, 16), F, {
        outline: y,
        pos: [0, 0.45, 0],
        rot: [0.12, 0, 0],
        scale: [1.05, 1, 0.92],
      }),
    ));
  const $ = new O();
  ($.position.set(0.05, 0.12, 0),
    d.shL.add($),
    $.add(
      i(
        g('hA|khWolfHead', () =>
          H([
            R(T(0.13, 12, 8), [0, 0, 0], null, [1, 0.8, 1.1]),
            x0([0, -0.01, 0.08], [0, -0.04, 0.24], 0.075, 6, 0.045),
            r0([-0.07, 0.07, -0.02], [-0.3, 1, -0.1], 0.12, 0.045, 4),
            r0([0.07, 0.07, -0.02], [0.3, 1, -0.1], 0.12, 0.045, 4),
          ]),
        ),
        F,
        { outline: y },
      ),
    ),
    t &&
      $.add(
        i(
          g('hA|khWolfFace', () =>
            H([
              R(T(0.025, 6, 5), [0, -0.04, 0.25]),
              ...[-1, 1].map((V) => R(T(0.022, 6, 5), [V * 0.06, 0.03, 0.1], null, [1.3, 0.7, 0.6])),
            ]),
          ),
          v0(1053464),
          { outline: !1 },
        ),
      ),
    e &&
      $.add(
        i(
          g('hA|khWolfMuz', () => R(T(0.06, 8, 6), [0, -0.06, 0.17], null, [0.9, 0.6, 1.3])),
          m.t(r),
          { outline: !1 },
        ),
      ));
  for (const [V, N] of [
    [d.shR, -1],
    [d.shL, 1],
  ])
    N === -1 && V.add(i(Wn(), S, { pos: [N * 0.02, 0, 0], rot: [0, 0, -N * 0.35], scale: 1.25, outline: y }));
  const A = new O();
  (d.handR.add(A),
    (d.weaponR = A),
    A.add(i(qn('kh', 0.95, 0.15, 0.024, 0.13, 0.1, 0), m.t(Kt), { outline: y })),
    A.add(
      i(
        g('hA|khHilt', () =>
          H([R(B0(0.028, 0.03, 0.2, 6), [0, 0, 0]), R(p0(0.05, 0.035, 0.2), [0, 0.11, 0.02])]),
        ),
        m.t(h0),
        { outline: !1 },
      ),
    ),
    A.add(
      i(
        g('hA|khPommel', () =>
          H([
            R(t ? T(0.05, 8, 6) : W0(0.05, 5, 1), [0, -0.12, 0.01]),
            ...(t ? [r0([0, -0.11, 0.05], [0, -0.3, 1], 0.06, 0.025, 4)] : []),
          ]),
        ),
        F,
        { outline: !1 },
      ),
    ));
  const P = new S0();
  (P.position.set(0, 1.05, 0.13), A.add(P), (d.anchors.weaponTip = P));
  const x = Q(new O());
  ((x.position.y = Rn * ht),
    x.scale.setScalar(ht),
    d.spinG.add(x),
    (d.horse = x),
    x.add(X),
    X.position.set(ot[0], ot[1], ot[2]),
    X.scale.setScalar(1 / ht),
    d.hipR.position.set(-0.36, 0.02, 0.02),
    d.hipL.position.set(0.36, 0.02, 0.02));
  for (const [V, N] of [
    [d.hipR, d.kneeR],
    [d.hipL, d.kneeL],
  ])
    ((N.position.y = -0.24),
      V.add(i(Zt(0.085 * 1.5, 0.1, 6), m.t(s), { pos: [0, -0.15, 0] })),
      N.add(i(B0(0.11, 0.1, 0.13, 10), m.t(U0), { pos: [0, -0.05, 0] })),
      N.add(
        i(
          g('hA|khToe', () => r0([0, -0.15, 0.1], [0, 0.6, 1], 0.12, 0.05, 5)),
          m.t(U0),
          { outline: y },
        ),
      ),
      e &&
        N.add(
          i(zt(0.105, 0.02, 4, 12, 6), m.t(h0), { pos: [0, 0.015, 0], rot: [w / 2, 0, 0], outline: !1 }),
        ));
  x.add(
    i(
      g('hA|hoBody', () =>
        H([
          R(T(0.37, 16, 11), [0, 0, 0], null, [1.12, 0.92, 1.45]),
          R(T(0.32, 14, 10), [0, 0.05, 0.42], null, [1.18, 1.05, 0.9]),
          R(T(0.35, 14, 10), [0, 0.07, -0.42], null, [1.16, 0.98, 0.95]),
        ]),
      ),
      q,
      { outline: m0 },
    ),
  );
  const G = w * 0.56,
    C = 0.39,
    a0 = [1.16, 0.95, 1];
  (x.add(
    i(
      g('hA|hoCloth', () => R(Rt(C, 14, 6, 0, I, 0, G, 8, 3, 10, 4), [0, 0, -0.03], null, a0)),
      m.t(s),
      { outline: y },
    ),
  ),
    x.add(
      i(
        g('hA|hoClothHem', () =>
          R(
            u0(C * Math.sin(G), 0.022, 4, 18, 10),
            [0, C * Math.cos(G) * a0[1], -0.03],
            [w / 2, 0, 0],
            [a0[0], a0[2], 1],
          ),
        ),
        S,
        { outline: !1 },
      ),
    ),
    x.add(
      i(
        g('hA|hoSaddle', () =>
          H([
            R(p0(0.36, 0.08, 0.42), [0, 0.32, -0.04]),
            R(B0(0.15, 0.17, 0.16, 10), [0, 0.38, 0.18], [0.3, 0, 0], [1.2, 1, 0.45]),
            R(B0(0.15, 0.17, 0.18, 10), [0, 0.39, -0.27], [-0.3, 0, 0], [1.25, 1, 0.45]),
          ]),
        ),
        m.t(5905948),
        { outline: y },
      ),
    ),
    e &&
      x.add(
        i(
          g('hA|hoSaddleStuds', () =>
            H(
              [
                [0, 0.47, 0.2],
                [0, 0.49, -0.3],
                ...(e
                  ? [
                      [-0.12, 0.44, 0.19],
                      [0.12, 0.44, 0.19],
                    ]
                  : []),
              ].map((V) => R(T(0.03, 6, 5), V)),
            ),
          ),
          S,
          { outline: !1 },
        ),
      ),
    x.add(
      i(
        g('hA|hoPeytral', () =>
          R(
            Rt(0.335, 14, 7, w * 0.12, w * 0.76, w * 0.25, w * 0.5, 7, 3, 9, 4),
            [0, 0.04, 0.44],
            null,
            [1.2, 1.06, 0.92],
          ),
        ),
        K,
        { outline: y },
      ),
    ));
  const K0 = (V, N, i0, _) => {
    const B = Q(new O());
    (B.position.set(V, N, i0), x.add(B));
    const v = Q(new O());
    (B.add(v),
      _
        ? (B.add(
            i(
              g('hA|hoHaunch', () => R(T(0.2, 10, 8), [0, -0.05, 0], null, [0.8, 1.15, 1.1])),
              q,
              { outline: y },
            ),
          ),
          B.add(
            i(
              g('hA|hoGaskin', () => x0([0, -0.1, 0], [0, -0.34, -0.07], 0.1, 7, 0.075)),
              q,
              { outline: y },
            ),
          ),
          v.position.set(0, -0.36, -0.07))
        : (B.add(
            i(
              g('hA|hoForearm', () => x0([0, 0.02, 0], [0, -0.3, 0], 0.105, 7, 0.075)),
              q,
              { outline: y },
            ),
          ),
          v.position.set(0, -0.31, 0)));
    const c0 = _ ? 0.34 : 0.33;
    return (
      v.add(
        i(
          g('hA|hoCannon' + (_ ? 'B' : 'F'), () =>
            H([
              x0([0, 0.02, 0], [0, -c0 + 0.11, 0], 0.06, 7, 0.055),
              R(T(0.075, 8, 6), [0, -c0 + 0.1, 0.01], null, [1, 0.9, 1.1]),
            ]),
          ),
          j,
          { outline: y },
        ),
      ),
      v.add(
        i(
          g('hA|hoHoof', () => R(B0(0.07, 0.085, 0.07, 9), [0, 0, 0.02])),
          m.t(h),
          { pos: [0, -c0 + 0.035, 0], outline: y },
        ),
      ),
      e &&
        v.add(
          i(
            g('hA|hoFeather', () =>
              H([
                r0([0, -0.18, -0.05], [0, -1, -0.6], 0.1, 0.05, 5),
                r0([0, -0.2, 0], [0, -1, -0.2], 0.07, 0.045, 5),
              ]),
            ),
            j,
            { outline: !1 },
          ),
        ),
      [B, v]
    );
  };
  (([d.hFR, d.hFRk] = K0(-0.22, -0.14, 0.43, !1)),
    ([d.hFL, d.hFLk] = K0(0.22, -0.14, 0.43, !1)),
    ([d.hBR, d.hBRk] = K0(-0.23, -0.04, -0.47, !0)),
    ([d.hBL, d.hBLk] = K0(0.23, -0.04, -0.47, !0)));
  const b0 = Q(new O());
  (b0.position.set(0, 0.16, 0.56),
    x.add(b0),
    (d.hNeck = b0),
    b0.add(
      i(
        g('hA|hoNeck', () =>
          H([x0([0, -0.08, -0.08], [0, 0.42, 0.15], 0.24, 10, 0.17), R(T(0.17, 10, 7), [0, 0.42, 0.15])]),
        ),
        q,
        { outline: m0 },
      ),
    ),
    b0.add(
      i(
        g('hA|hoCrinet', () =>
          H(
            [0.02, 0.15, 0.28].slice(0, e ? 3 : 2).map((V) => {
              const N = -0.08 + 0.5 * V,
                i0 = -0.08 + 0.23 * V,
                _ = 0.24 + (0.17 - 0.24) * V + 0.012;
              return R(u0(_, 0.028, 4, 12, 8), [0, N, i0], [w / 2 - 0.45, 0, 0], [1, 1, 1]);
            }),
          ),
        ),
        K,
        { outline: !1 },
      ),
    ),
    b0.add(
      i(
        g('hA|hoMane', () => {
          const V = [],
            N = t ? 7 : 4;
          for (let i0 = 0; i0 < N; i0++) {
            const _ = i0 / (N - 1),
              B = 0.42 - _ * 0.48,
              v = 0.08 - _ * 0.26;
            V.push(r0([0, B, v - 0.07], [0, 0.35, -1], 0.2 + (i0 % 2) * 0.05, 0.07, 5));
          }
          return (V.push(r0([0, 0.48, 0.18], [0, 0.25, 1], 0.16, 0.06, 5)), H(V));
        }),
        j,
        { outline: y },
      ),
    ));
  const e0 = Q(new O());
  (e0.position.set(0, 0.46, 0.2), e0.scale.setScalar(1.4), b0.add(e0), (d.hHead = e0));
  const V0 = [0.15, 0.16, 0.17];
  (e0.add(
    i(
      g('hA|hoHead', () =>
        H([
          R(T(0.17, 14, 10), [0, 0, 0], null, [0.88, 0.94, 1]),
          x0([0, -0.01, 0.07], [0, -0.17, 0.33], 0.135, 10, 0.105),
          R(T(0.115, 10, 8), [0, -0.19, 0.33], null, [1, 0.85, 0.95]),
        ]),
      ),
      q,
      { outline: m0 },
    ),
  ),
    t &&
      e0.add(
        i(
          g('hA|hoNostrils', () =>
            H([-1, 1].map((V) => R(T(0.025, 6, 5), [V * 0.055, -0.19, 0.43], null, [1, 1.3, 0.6]))),
          ),
          v0(1118484),
          { outline: !1 },
        ),
      ));
  const f0 = d.eyes;
  if (e) {
    d.eyes = [];
    for (const V of [-1, 1]) {
      const N = new O();
      (Ht(N, V * 0.12, 0.035, -0.004, V * 0.2, ...V0),
        N.add(i(T(1, 8, 6), v0(854538), { outline: !1, scale: [0.032, 0.036, 0.03] })),
        N.add(
          i(T(1, 8, 6), v0(4861470), {
            outline: !1,
            pos: [0, -0.036 * 0.22, 0.012],
            scale: [0.032 * 0.78, 0.036 * 0.66, 0.022],
          }),
        ),
        N.add(
          i(T(1, 6, 4), v0(16777215), {
            outline: !1,
            pos: [-0.032 * 0.3, 0.036 * 0.4, 0.03],
            scale: [0.032 * 0.36, 0.036 * 0.32, 0.01],
          }),
        ),
        e0.add(N),
        d.eyes.push(N));
      const i0 = new O();
      (Ht(i0, V * 0.11, 0.1, 0.005, V * 0.4, ...V0),
        i0.add(i(Zt(0.015, 0.06, 4), v0(2764342), { outline: !1, rot: [0, 0, w / 2] })),
        e0.add(i0));
    }
  } else
    d.eyes = He(e0, {
      abc: V0,
      x: 0.12,
      y: 0.035,
      w: 0.032,
      h: 0.036,
      pupil: 854538,
      iris: 4861470,
      roll: 0.2,
    });
  ((d.eyes = f0.concat(d.eyes)),
    e0.add(
      i(
        g('hA|hoChamfron', () =>
          H([
            R(p0(0.17, 0.4, 0.035), [0, -0.02, 0.2], [-0.92, 0, 0]),
            R(p0(0.2, 0.12, 0.035), [0, 0.1, 0.11], [-0.5, 0, 0]),
          ]),
        ),
        K,
        { outline: y },
      ),
    ),
    t &&
      e0.add(
        i(
          g('hA|hoChRidge', () =>
            H([R(p0(0.035, 0.36, 0.03), [0, -0, 0.225], [-0.92, 0, 0]), R(T(0.035, 6, 5), [0, 0.12, 0.14])]),
          ),
          S,
          { outline: !1 },
        ),
      ));
  const Q0 = Q(new O());
  (Q0.position.set(0, 0.17, 0.02),
    e0.add(Q0),
    Q0.add(i(Ft('ho', 5, 0.2, 0.04, 0.5), m.t(C0), { outline: !1, rot: [-2.6, 0, 0] })),
    t &&
      (e0.add(
        i(
          g('hA|hoEars', () =>
            H([-1, 1].map((V) => r0([V * 0.085, 0.13, -0.04], [V * 0.3, 1, -0.25], 0.15, 0.045, 5))),
          ),
          q,
          { outline: y },
        ),
      ),
      e0.add(
        i(
          g('hA|hoBridle', () =>
            H([
              R(u0(0.11, 0.016, 3, 14, 8), [0, -0.12, 0.3], [w / 2 + 0.85, 0, 0], [1, 1.05, 1]),
              ...[-1, 1].map((V) => x0([V * 0.12, 0.08, 0], [V * 0.1, -0.15, 0.27], 0.014, 4)),
            ]),
          ),
          m.t(tt),
          { outline: !1 },
        ),
      )),
    b0.add(
      i(
        g('hA|hoReins', () =>
          H([-1, 1].map((V) => x0([V * 0.1, 0.27, 0.43], [V * 0.06, 0.1, -0.12], 0.012, 4))),
        ),
        m.t(tt),
        { outline: !1 },
      ),
    ));
  const k0 = Q(new O());
  (k0.position.set(0, 0.17, -0.7),
    x.add(k0),
    (d.hTail = k0),
    k0.add(
      i(
        g('hA|hoTail1', () =>
          H([
            x0([0, 0.02, 0.04], [0, -0.03, -0.12], 0.06, 6, 0.08),
            r0([0, -0.03, -0.12], [0, -1, -0.25], 0.32, 0.11, 7),
          ]),
        ),
        j,
        { outline: y },
      ),
    ));
  const Z0 = Q(new O());
  (Z0.position.set(0, -0.28, -0.18),
    k0.add(Z0),
    Z0.add(
      i(
        g('hA|hoTail2', () =>
          H([
            r0([0, 0.08, 0], [0, -1, -0.1], 0.3, 0.1, 7),
            ...(t
              ? [
                  r0([0.04, 0, 0], [0.3, -1, 0], 0.22, 0.06, 5),
                  r0([-0.04, 0, 0], [-0.3, -1, 0], 0.22, 0.06, 5),
                ]
              : []),
          ]),
        ),
        j,
        { outline: y },
      ),
    ));
  const G0 = new O();
  (G0.position.set(-0.27, 0.28, -0.4), G0.rotation.set(-0.14, 0, 0.04), x.add(G0));
  const w0 = 2.25;
  (G0.add(
    i(
      g('hA|stPole', () => R(B0(0.026, 0.032, w0, 7), [0, w0 / 2 - 0.1, 0])),
      m.t(Ln),
      { outline: y },
    ),
  ),
    G0.add(
      i(
        g('hA|stTop', () =>
          H([
            r0([0, w0 + 0.06, 0], [0, 1, 0], 0.28, 0.06, 4),
            R(B0(0.15, 0.15, 0.04, 12), [0, w0 - 0.03, 0]),
            R(B0(0.045, 0.05, 0.12, 8), [0, w0 + 0.02, 0]),
            ...(t
              ? [
                  r0([0, w0 + 0.1, 0], [1, 0.9, 0], 0.13, 0.025, 4),
                  r0([0, w0 + 0.1, 0], [-1, 0.9, 0], 0.13, 0.025, 4),
                ]
              : []),
          ]),
        ),
        S,
        { outline: y },
      ),
    ));
  const q0 = Q(new O());
  (q0.position.set(0, w0 - 0.04, 0),
    G0.add(q0),
    q0.add(
      i(
        g('hA|stTails', () =>
          H(
            Array.from({ length: t ? 9 : 6 }, (V, N) => {
              const i0 = t ? 9 : 6,
                _ = (N / i0) * I,
                B = Math.sin(_),
                v = Math.cos(_);
              return H([
                ...(t ? [x0([B * 0.13, 0, v * 0.13], [B * 0.2, -0.3, v * 0.2], 0.05, e ? 5 : 4, 0.065)] : []),
                r0(
                  t ? [B * 0.2, -0.3, v * 0.2] : [B * 0.13, 0, v * 0.13],
                  [B * 0.12, -1, v * 0.12],
                  0.55 + (N % 3) * 0.08 + (t ? 0 : 0.3),
                  t ? 0.065 : 0.08,
                  e ? 5 : 4,
                ),
              ]);
            }),
          ),
        ),
        m.t(u),
        { outline: y },
      ),
    ));
  const I0 = new S0();
  (I0.position.set(0, w0 + 0.32, 0), G0.add(I0));
  const $0 = new S0();
  ($0.position.set(0, -0.2, 0.44),
    e0.add($0),
    (d.anchors.mount = $0),
    (d.anchors.banner = I0),
    (d.joints = [x, b0, e0, k0, Z0, q0, U, Q0, d.hFR, d.hFRk, d.hFL, d.hFLk, d.hBR, d.hBRk, d.hBL, d.hBLk]),
    d.sec.push((V) => {
      const N = V.time + V.seed,
        [i0] = mn(V),
        _ = qt(V, 'spin', 0.1, 0.9);
      (V.act === 'spin' &&
        ((V.spinAng = z0(0.05, 0.95, V.actT / V.actDur) * I), (d.spinG.rotation.y = V.spinAng)),
        Z0.rotation.set(
          0.15 + i0 * 0.5 + Math.sin(N * 9) * 0.1 * i0,
          Math.sin(N * 1.6) * 0.15 * (1 - i0) + Math.sin(N * 7) * 0.12 * i0,
          0,
        ),
        (k0.rotation.y = Math.sin(N * 13) * 0.4 * Math.max(0, Math.sin(N * 0.8) - 0.85) * 6.6 * (1 - i0)),
        q0.rotation.set(
          -i0 * 0.35 + Math.sin(N * 1.7) * 0.06 + Math.sin(N * 8) * 0.08 * i0,
          Math.sin(N * 0.9) * 0.3,
          _ * 0.4 + Math.sin(N * 1.3) * 0.05,
        ),
        U.rotation.set(-0.2 - i0 * 0.5 + Math.sin(N * 2.1) * 0.06, 0, Math.sin(N * 1.5) * 0.08),
        Q0.rotation.set(-i0 * 0.4 + Math.sin(N * 2.4) * 0.08, 0, Math.sin(N * 1.9) * 0.1));
    }));
  const ut = new S0();
  return (
    ut.position.set(0, 0.26, 0.2),
    E.add(ut),
    (d.anchors.chest = ut),
    Bt(d, {
      styleObj: oe,
      radius: 1.5,
      holdR: !0,
      holdL: !0,
      runHz: 1.55,
      kMul: 0.9,
      deadLift: 0.08,
      deadRot: 0.42,
      deadAxis: 'z',
      rest: se,
      deadKeys: ae,
      pose: ie,
      apply: re,
      opts: n,
      key: 'hordeA_khan',
      statureFixed: !0,
    })
  );
}
const k = (n, t) => (o0.LV === 2 ? n : t),
  Y = (n, t) => {
    const e = g(n, t);
    return (e.name || (e.name = n), e);
  },
  st = (n, t) => Math.sign(n) * Math.pow(Math.abs(n), t),
  j0 = (n, t, e) => Math.exp(-(((n - t) / e) ** 2));
function y0(n, t, e) {
  if (e <= n[0]) return t[0];
  for (let o = 1; o < n.length; o++)
    if (e <= n[o]) {
      const s = (e - n[o - 1]) / (n[o] - n[o - 1]),
        a = (1 - Math.cos(s * w)) / 2;
      return t[o - 1] + (t[o] - t[o - 1]) * a;
    }
  return t[t.length - 1];
}
const J = (n, t, e, o, s) => (
    (n.userData.pat = s === void 0 ? { name: t, scale: e, k: o } : { name: t, scale: e, k: o, accent: s }),
    n
  ),
  L = (n, t, e) => new z(n, t, e),
  _t = new z(),
  Qt = new z(),
  $t = new z(),
  L1 = new z();
function It(n) {
  n.computeVertexNormals();
  const t = n.attributes.position,
    e = n.attributes.normal,
    o = new Map();
  for (let s = 0; s < t.count; s++) {
    const a =
      Math.round(t.getX(s) * 2e4) + ',' + Math.round(t.getY(s) * 2e4) + ',' + Math.round(t.getZ(s) * 2e4);
    let r = o.get(a);
    (r || ((r = [0, 0, 0, []]), o.set(a, r)),
      (r[0] += e.getX(s)),
      (r[1] += e.getY(s)),
      (r[2] += e.getZ(s)),
      r[3].push(s));
  }
  for (const s of o.values()) {
    if (s[3].length < 2) continue;
    const a = Math.hypot(s[0], s[1], s[2]) || 1;
    for (const r of s[3]) e.setXYZ(r, s[0] / a, s[1] / a, s[2] / a);
  }
  return n;
}
function t0(n) {
  let t = 0,
    e = 0,
    o = !1,
    s = !1;
  for (const p of n)
    ((t += p.attributes.position.count),
      (e += p.index ? p.index.count : p.attributes.position.count),
      (o = o || !!p.attributes.uv),
      (s = s || !!p.attributes.vcol));
  const a = new Float32Array(t * 3),
    r = new Float32Array(t * 3),
    c = o ? new Float32Array(t * 2) : null,
    l = s ? new Float32Array(t * 3).fill(1) : null,
    h = t > 65535 ? new Uint32Array(e) : new Uint16Array(e);
  let u = 0,
    f = 0;
  for (const p of n) {
    const d = p.attributes.position,
      m = p.attributes.normal,
      E = p.attributes.uv,
      Z = p.attributes.vcol,
      X = d.count;
    for (let S = 0; S < X; S++) {
      const b = u + S;
      ((a[b * 3] = d.getX(S)),
        (a[b * 3 + 1] = d.getY(S)),
        (a[b * 3 + 2] = d.getZ(S)),
        m
          ? ((r[b * 3] = m.getX(S)), (r[b * 3 + 1] = m.getY(S)), (r[b * 3 + 2] = m.getZ(S)))
          : (r[b * 3 + 1] = 1),
        c && E && ((c[b * 2] = E.getX(S)), (c[b * 2 + 1] = E.getY(S))),
        l && Z && ((l[b * 3] = Z.getX(S)), (l[b * 3 + 1] = Z.getY(S)), (l[b * 3 + 2] = Z.getZ(S))));
    }
    if (p.index) {
      const S = p.index.array;
      for (let b = 0; b < S.length; b++) h[f + b] = S[b] + u;
      f += S.length;
    } else {
      for (let S = 0; S < X; S++) h[f + S] = u + S;
      f += X;
    }
    u += X;
  }
  const M = new vt();
  return (
    M.setAttribute('position', new ft(a, 3)),
    M.setAttribute('normal', new ft(r, 3)),
    c && M.setAttribute('uv', new ft(c, 2)),
    l && M.setAttribute('vcol', new ft(l, 3)),
    M.setIndex(new ft(h, 1)),
    M
  );
}
function wt(n, t) {
  const e = n.attributes.position,
    o = n.attributes.uv,
    s = new Float32Array(e.count * 3);
  for (let a = 0; a < e.count; a++)
    s.set(t(e.getX(a), e.getY(a), e.getZ(a), o ? o.getX(a) : 0, o ? o.getY(a) : 0), a * 3);
  return (n.setAttribute('vcol', new ft(s, 3)), n);
}
function O0(n) {
  n.computeBoundingBox();
  const t = n.attributes.position,
    e = n.boundingBox,
    o = e.max.y - e.min.y || 1,
    s = new Float32Array(t.count * 2);
  for (let a = 0; a < t.count; a++)
    ((s[a * 2] = (Math.atan2(t.getX(a), t.getZ(a)) / I + 1) % 1), (s[a * 2 + 1] = (t.getY(a) - e.min.y) / o));
  return (n.setAttribute('uv', new ft(s, 2)), n);
}
function D0(n, t, e, o = {}) {
  const s = [],
    a = [],
    r = [],
    c = [],
    l = new z();
  for (let M = 0; M <= e; M++) {
    const p = M / e;
    for (let d = 0; d <= t; d++) {
      const m = d / t;
      (n(o.closedU && d === t ? 0 : m, p, l),
        s.push(l.x, l.y, l.z),
        a.push(m, p),
        o.col && r.push(...o.col(m, p)));
    }
  }
  let h = !!o.flip;
  if (o.inside) {
    const M = new z(),
      p = new z(),
      d = new z();
    (n(0.5, 0.5, M),
      n(0.5 + 0.5 / t, 0.5, p),
      n(0.5, 0.5 + 0.5 / e, d),
      (h = new z().crossVectors(d.sub(M), p.sub(M)).dot(M.clone().sub(o.inside)) < 0));
  }
  const u = t + 1;
  for (let M = 0; M < e; M++)
    for (let p = 0; p < t; p++) {
      const d = M * u + p,
        m = d + u;
      h ? c.push(d, d + 1, m, d + 1, m + 1, m) : c.push(d, m, d + 1, d + 1, m, m + 1);
    }
  const f = new vt();
  return (
    f.setAttribute('position', new F0(s, 3)),
    f.setAttribute('uv', new F0(a, 2)),
    o.col && f.setAttribute('vcol', new F0(r, 3)),
    f.setIndex(c),
    It(f)
  );
}
function at(n, t, e, o, s) {
  return (
    n(t, e, _t),
    n(t + 0.001, e, Qt),
    n(t, e + 0.001, $t),
    Qt.sub(_t),
    $t.sub(_t),
    s.crossVectors(Qt, $t).normalize(),
    o && s.dot(L1.subVectors(_t, o)) < 0 && s.negate(),
    s
  );
}
function n0(n, t, e, o, s, a = {}) {
  const c = new Me(n, !1, 'centripetal').getSpacedPoints(o),
    l = [],
    h = [],
    u = [],
    f = [],
    M = new z(),
    p = new z(),
    d = new z(),
    m = a.centre || new z(),
    E = a.sq ?? 1,
    Z = s + 1;
  for (let b = 0; b <= o; b++) {
    const K = b / o;
    (M.subVectors(c[Math.min(o, b + 1)], c[Math.max(0, b - 1)]).normalize(),
      a.up ? p.copy(a.up) : p.subVectors(c[b], m),
      p.addScaledVector(M, -p.dot(M)),
      p.lengthSq() < 1e-10 && p.set(0, 1, 0).addScaledVector(M, -M.y),
      p.normalize(),
      d.crossVectors(M, p).normalize());
    const F = t(K),
      q = e(K),
      j = a.off ? a.off(K) : 0;
    for (let U = 0; U <= s; U++) {
      const $ = (U / s) * I,
        A = st(Math.cos($), E) * F,
        P = st(Math.sin($), E) * q + j;
      if (
        (l.push(c[b].x + d.x * A + p.x * P, c[b].y + d.y * A + p.y * P, c[b].z + d.z * A + p.z * P),
        h.push(U / s, K),
        a.col && u.push(...a.col(K, $)),
        b < o && U < s)
      ) {
        const x = b * Z + U,
          G = x + Z;
        f.push(x, G, x + 1, x + 1, G, G + 1);
      }
    }
  }
  const X = (b, K, F, q) => {
    K < 0 ? M.subVectors(c[1], c[0]).normalize() : M.subVectors(c[o], c[o - 1]).normalize();
    const j = l.length / 3;
    (l.push(c[b].x + M.x * K * F, c[b].y + M.y * K * F, c[b].z + M.z * K * F),
      h.push(0.5, q),
      a.col && u.push(...a.col(q, 0)));
    for (let U = 0; U < s; U++) {
      const $ = b * Z + U;
      K < 0 ? f.push(j, $, $ + 1) : f.push(j, $ + 1, $);
    }
  };
  (X(0, -1, a.root ?? 0.002, 0), X(o, 1, a.tip ?? 0, 1));
  const S = new vt();
  return (
    S.setAttribute('position', new F0(l, 3)),
    S.setAttribute('uv', new F0(h, 2)),
    a.col && S.setAttribute('vcol', new F0(u, 3)),
    S.setIndex(f),
    It(S)
  );
}
function X1(n, t, e, o, s = {}) {
  const a = n.length,
    r = [],
    c = [],
    l = [],
    h = s.centre || new z(),
    u = new z(),
    f = new z(),
    M = new z(),
    p = o + 1;
  for (let m = 0; m <= a; m++) {
    const E = n[m % a];
    (u.subVectors(n[(m + 1) % a], n[(m - 1 + a) % a]).normalize(),
      f.subVectors(E, h),
      f.addScaledVector(u, -f.dot(u)).normalize(),
      M.crossVectors(u, f).normalize());
    for (let Z = 0; Z <= o; Z++) {
      const X = (Z / o) * I + w / o,
        S = Math.cos(X) * t,
        b = Math.sin(X) * e;
      if (
        (r.push(E.x + M.x * S + f.x * b, E.y + M.y * S + f.y * b, E.z + M.z * S + f.z * b),
        c.push(Z / o, m / a),
        m < a && Z < o)
      ) {
        const K = m * p + Z,
          F = K + p;
        l.push(K, F, K + 1, K + 1, F, F + 1);
      }
    }
  }
  const d = new vt();
  return (d.setAttribute('position', new F0(r, 3)), d.setAttribute('uv', new F0(c, 2)), d.setIndex(l), It(d));
}
function Sn(n, t, e, o = {}) {
  const s = o.sub ?? k(3, 2),
    a = o.nv ?? k(3, 1),
    r = o.u0 ?? 0,
    c = o.u1 ?? 1,
    l = o.lift ?? 0.006,
    h = o.step ?? 0.004,
    u = o.bulge ?? 0.008,
    f = o.dep ?? 0.3,
    M = o.lip ?? o0.LV === 2,
    p = o.dark ?? 0.55,
    d = [],
    m = [],
    E = [],
    Z = [],
    X = new z(),
    S = new z();
  t.forEach(([K, F], q) => {
    const j = e * s,
      U = l + (t.length - 1 - q) * h,
      $ = F - K,
      A = d.length / 3,
      P = a + (M ? 2 : 1);
    for (let x = 0; x < P; x++) {
      const G = M && x === P - 1,
        C = G ? 1 : x / a;
      for (let a0 = 0; a0 <= j; a0++) {
        const K0 = (a0 % s) / s,
          b0 = r + (c - r) * (a0 / j),
          e0 = a0 === j ? 0 : Math.sin(w * K0),
          V0 = F - $ * f * (1 - Math.pow(e0, 0.55)),
          f0 = G ? V0 - $ * 0.06 : K + (V0 - K) * C;
        (n(b0, f0, X), at(n, b0, f0, o.inside, S));
        const Q0 = G ? U * 0.25 : U + u * Math.pow(e0, 0.6) * (0.25 + 0.75 * C);
        (X.addScaledVector(S, Q0), d.push(X.x, X.y, X.z), m.push(a0 / j, (q + C) / t.length));
        const k0 = G ? p * 0.8 : (p + (1 - p) * s0(0, 0.5, C)) * (0.86 + 0.14 * e0);
        E.push(...(o.tint ? o.tint(q, k0, e0, C) : [k0, k0, k0]));
      }
    }
    for (let x = 0; x < P - 1; x++)
      for (let G = 0; G < j; G++) {
        const C = A + x * (j + 1) + G,
          a0 = C + j + 1;
        Z.push(C, a0, C + 1, C + 1, a0, a0 + 1);
      }
  });
  const b = new vt();
  if (
    (b.setAttribute('position', new F0(d, 3)),
    b.setAttribute('uv', new F0(m, 2)),
    b.setAttribute('vcol', new F0(E, 3)),
    b.setIndex(Z),
    o.inside)
  ) {
    const K = b.attributes.position,
      F = b.index.array,
      q = new z(),
      j = new z(),
      U = new z(),
      $ = new z();
    for (let A = 0; A < F.length; A += 3)
      if (
        (q.fromBufferAttribute(K, F[A]),
        j.fromBufferAttribute(K, F[A + 1]),
        U.fromBufferAttribute(K, F[A + 2]),
        $.crossVectors(j.clone().sub(q), U.clone().sub(q)),
        $.dot(q.sub(o.inside)) < 0)
      ) {
        const P = F[A + 1];
        ((F[A + 1] = F[A + 2]), (F[A + 2] = P));
      }
  }
  return (b.computeVertexNormals(), b);
}
const ce = 0.79,
  ct = [-1, -0.78, -0.5, -0.15, 0.2, 0.5, 0.78, 1],
  le = [0.36, 0.45, 0.45, 0.445, 0.45, 0.44, 0.39, 0.32],
  he = [0.33, 0.41, 0.37, 0.34, 0.345, 0.375, 0.38, 0.34],
  de = [0.3, 0.34, 0.31, 0.37, 0.41, 0.43, 0.39, 0.32],
  ue = [0.1, 0.1, 0.07, 0, -0.01, 0, 0.07, 0.1];
function Pt(n, t, e) {
  const o = Math.sqrt(Math.max(0, 1 - n * n)),
    s = Math.pow(o, n > 0 ? 0.36 : 0.44),
    a = Math.cos(t),
    r = Math.sin(t),
    c = 1 + (0.05 * j0(n, 0.56, 0.14) + 0.07 * j0(n, -0.62, 0.18) * (a > -0.4 ? 1 : 0.6)) * r * r,
    l = y0(ct, le, n) * s * c,
    h = (a > 0 ? y0(ct, he, n) * (1 + 0.07 * j0(n, 0.62, 0.12) * a ** 4) : y0(ct, de, n)) * s;
  return e.set(st(r, 0.84) * l, y0(ct, ue, n) + st(a, 0.84) * h, n * ce);
}
function R1(n, t, e) {
  const o = e / ce;
  if (Math.abs(o) >= 1) return 2;
  const s = Math.sqrt(1 - o * o),
    a = Math.pow(s, o > 0 ? 0.36 : 0.44),
    r = y0(ct, ue, o),
    c = y0(ct, le, o) * a * 1.04,
    l = (t > r ? y0(ct, he, o) : y0(ct, de, o)) * a;
  return (
    Math.pow(Math.abs(n / c), (1 / 0.84) * 2) ** 0.5 + Math.pow(Math.abs((t - r) / l), (1 / 0.84) * 2) ** 0.5
  );
}
function fe(n, t, e) {
  let o = 0,
    s = 1.2;
  for (let a = 0; a < 24; a++) {
    const r = (o + s) / 2;
    R1(n.x + t.x * r, n.y + t.y * r, n.z + t.z * r) < 1 ? (o = r) : (s = r);
  }
  return e.copy(t).multiplyScalar(o).add(n);
}
const et = new z(),
  pe = new z(),
  m1 = new z(),
  Kn = L(0, -0.13, -0.15),
  Jt = L(0, 0.24, -0.04),
  Gn = L(0, 0.38, 0.19);
function Le(n, t, e) {
  const o = 1 - n,
    s = et
      .set(0, 0, 0)
      .addScaledVector(Kn, o * o)
      .addScaledVector(Jt, 2 * o * n)
      .addScaledVector(Gn, n * n),
    a = pe
      .set(0, 0, 0)
      .addScaledVector(Jt.clone().sub(Kn), 2 * o)
      .addScaledVector(Gn.clone().sub(Jt), 2 * n)
      .normalize(),
    r = m1.set(0, a.z, -a.y).normalize(),
    c = 0.28 * o + 0.165 * n,
    l = 0.28 * o + 0.15 * n + 0.08 * Math.sin(w * n),
    h = 0.25 * o + 0.12 * n,
    u = Math.cos(t),
    f = Math.sin(t);
  return e.set(
    s.x + st(f, 0.88) * c,
    s.y + r.y * st(u, 0.88) * (u > 0 ? l : h),
    s.z + r.z * st(u, 0.88) * (u > 0 ? l : h),
  );
}
const vn = L(0, -0.47, 0.88).normalize(),
  Yn = L(0, 0.88, 0.47).normalize(),
  tn = [-1, -0.55, -0.15, 0.3, 0.62, 0.85, 1];
function N0(n, t, e) {
  const o = Math.sqrt(Math.max(0, 1 - n * n)),
    s = Math.pow(o, 0.42),
    a = Math.cos(t),
    r = Math.sin(t),
    c = 0.16 + 0.36 * n,
    l = y0(tn, [0.13, 0.155, 0.148, 0.098, 0.092, 0.104, 0.085], n) * s,
    h = y0(tn, [0.13, 0.152, 0.125, 0.085, 0.072, 0.078, 0.06], n) * s,
    u = y0(tn, [0.15, 0.2, 0.19, 0.105, 0.095, 0.1, 0.075], n) * s,
    f = 1 + 0.12 * j0(n, -0.35, 0.28) * Math.max(0, -a),
    M = st(r, 0.9) * l * f,
    p = st(a, 0.9) * (a > 0 ? h : u);
  return e.set(M, vn.y * c + Yn.y * p, vn.z * c + Yn.z * p);
}
function S1(n) {
  return Y('kh15|cuirass|' + n, () => {
    const t = (o, s, a) => {
        const r = o * I,
          c = 0.45 - s * 0.42,
          l = M0(c, n);
        return a.set(Math.sin(r) * l, c, Math.cos(r) * l * L0);
      },
      e = k(
        [
          [0, 0.22],
          [0.19, 0.41],
          [0.38, 0.6],
          [0.57, 0.79],
          [0.76, 0.98],
        ],
        [
          [0.15, 0.45],
          [0.42, 0.72],
          [0.69, 0.98],
        ],
      );
    return Sn(t, e, k(16, 12), { inside: L(0, 0.2, 0), lift: 0.008, step: 0.005, bulge: 0.01 });
  });
}
function g1(n) {
  return Y('kh15|skirt|' + n, () => {
    const t = T0(h0, _0),
      e = k(5, 3),
      o = Gt([...Array(e - 1)].map((a, r) => (0.86 * r) / (e - 2)).concat([0.87, 1])),
      s = (a, r) =>
        D0(
          (c, l, h) => {
            const u = o(l),
              f = a + (r - a) * c,
              M = 0.09 - u * 0.33,
              p = M0(0.08, n) + 0.01,
              d = (p + (0.66 - p) * Math.pow(u, 1.1)) * (1 + 0.05 * Math.pow(u, 1.2) * Math.sin(f * 7 + 0.4)),
              m = L0 + (1 - L0) * u;
            return h.set(Math.sin(f) * d, M - 0.04 * u * Math.max(0, -Math.cos(f)), Math.cos(f) * d * m);
          },
          k(16, 7),
          e,
          { inside: L(0, 0, 0), col: (c, l) => (o(l) > 0.865 ? t : [1, 1, 1]) },
        );
    return t0([s(0.32, w - 0.24), s(w + 0.24, I - 0.32)]);
  });
}
function k1(n) {
  return Y('kh15|belt|' + n, () => {
    const t = M0(0.03, n),
      e = O0(
        E0(
          [
            [t + 0.004, -0.04],
            [t + 0.022, -0.03],
            [t + 0.026, 0],
            [t + 0.022, 0.03],
            [t + 0.004, 0.04],
          ],
          X0(30, 12, 10),
        ),
      );
    return (e.scale(1, 1, L0), e);
  });
}
function M1(n) {
  return Y('kh15|plaques|' + n, () => {
    M0(0.03, n) + 0.03;
    const t = [],
      e = k(10, 6);
    for (let s = 0; s < e; s++) {
      const a = 0.55 + (s / (e - 1)) * (I - 1.1),
        r = new S0();
      (Mn(r, a, 0.03, n, 0.026),
        r.updateMatrix(),
        t.push(
          R(o0.LV === 2 ? T(0.03, 7, 4) : W0(0.03, 4, 1), null, null, [1, 1.2, 0.45]).applyMatrix4(r.matrix),
        ));
    }
    const o = new S0();
    return (
      Mn(o, 0, 0.03, n, 0.03),
      o.updateMatrix(),
      t.push(R(T(0.07, 12, 8), [0, 0, 0], null, [1.15, 0.85, 0.3]).applyMatrix4(o.matrix)),
      t.push(R(T(0.03, 8, 6), [0, 0, 0.018], null, [1, 1, 0.6]).applyMatrix4(o.matrix)),
      H(t)
    );
  });
}
const Xe = 0.47,
  lt = 0.62;
function bt(n, t, e) {
  const o = lt + n * (I - 2 * lt),
    s = Math.cos(o),
    a = Math.sin(o),
    r = Math.pow(Math.max(0, -s), 1.5),
    c = s >= 0 ? 0.31 + 0.07 * s : 0.31 + 0.3 * s,
    l = 0.5 + 0.6 * a * a - 0.02 * s,
    h = 0.21,
    u = 0.585,
    f = h + (l - h) * ((1 - r) * Math.pow(t, 0.85) + r * (1 - Math.pow(1 - t, 2.3))),
    M =
      u +
      (c - u) * ((1 - r) * (1 - (1 - t) * (1 - t)) + r * Math.pow(t, 1.4)) +
      0.07 * Math.sin(w * Math.min(1, t * 1.15)) * (0.5 + 0.5 * a * a),
    p = 0.88 + 0.06 * t;
  return e.set(a * f, M - Xe, s * f * p - 0.015);
}
function b1(n, t, e) {
  if (t <= 1) return bt(n, t, e);
  (bt(n, 1, e), bt(n, 0.93, et), et.subVectors(e, et).multiplyScalar(1 / 0.07));
  const o = t - 1,
    s = lt + n * (I - 2 * lt);
  return e.addScaledVector(et, o).add(pe.set(Math.sin(s) * 0.15 * o, -0.9 * o * o, Math.cos(s) * 0.15 * o));
}
function w1() {
  return Y('kh15|mantle', () => {
    const n = T0(mo, dt),
      t = T0(Vt, dt),
      e = k(15, 9),
      o = k(6, 3),
      s = e * o,
      a = k(7, 3),
      r = (l) => {
        const h = l * e,
          u = Math.floor(h),
          f = h - u;
        return Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)) * (0.85 + 0.3 * dn(u, 3));
      },
      c = (l) => {
        const h = lt + l * (I - 2 * lt);
        return 0.05 + (0.13 + 0.09 * Math.max(0, -Math.cos(h))) * r(l);
      };
    return D0((l, h, u) => b1(l, h * (1 + c(l)), u), s, a, {
      inside: L(0, -0.2, 0),
      col: (l, h) => {
        const u = lt + l * (I - 2 * lt),
          f = Math.max(0, -Math.cos(u)) ** 2,
          M = c(l),
          p = h * (1 + M),
          d = 0.9 + 0.1 * s0(0, 0.4, p),
          m = s0(0.98, 1 + M, p) * 0.7;
        return [0, 1, 2].map((E) => d * (1 + (n[E] - 1) * f * 0.6) * (1 + (t[E] - 1) * m));
      },
    });
  });
}
function x1(n, t, e, o, s, a, r, c) {
  const l = n
      .clone()
      .addScaledVector(t, o * 0.33)
      .addScaledVector(e, a * 0.6),
    h = n
      .clone()
      .addScaledVector(t, o * 0.7)
      .addScaledVector(e, a * 0.35),
    u = n.clone().addScaledVector(t, o);
  return n0(
    [n, l, h, u],
    (f) => s * Math.pow(Math.max(0, Math.sin(w * Math.min(1, 0.22 + 0.78 * f))), 0.62),
    (f) => a * (0.55 + 0.45 * Math.sin(w * Math.min(1, 0.2 + f))),
    k(6, 3),
    k(6, 4),
    {
      centre: c,
      root: 0.004,
      tip: o * 0.04,
      col: (f, M) => {
        const p = (0.93 + 0.07 * s0(0, 0.35, f)) * (Math.sin(M) < -0.3 ? 0.9 : 1),
          d = s0(0.35, 0.92, f);
        return [0, 1, 2].map((m) => p * (1 + (r[m] - 1) * d));
      },
    },
  );
}
function A1() {
  return Y('kh15|tuftRows', () => {
    const n = T0(Vt, dt),
      t = [],
      e = L(0, -0.25, 0),
      o = new z(),
      s = new z(),
      a = new z(),
      r = new z();
    return (
      k(
        [
          [0.05, 6, 0.4, 0.3, 0.13, 0.5],
          [0.3, 7, 0.42, 0.31, 0.14, 0],
          [0.56, 8, 0.38, 0.3, 0.12, 0.5],
        ],
        [
          [0.08, 5, 0.46, 0.34, 0.13, 0.5],
          [0.44, 5, 0.44, 0.36, 0.13, 0],
        ],
      ).forEach(([l, h, u, f, M, p], d) => {
        for (let m = 0; m < h; m++) {
          const E = 0.08 + (0.84 * (m + 0.5 * p + 0.25)) / h,
            Z = dn(m, d + 7),
            X = l + 0.03 * (Z - 0.5);
          (bt(E, X, o),
            bt(E, Math.min(1, X + 0.18), s),
            at(bt, E, X, e, a),
            r.subVectors(s, o).normalize().addScaledVector(a, 0.12).normalize());
          const S = x1(
              o.clone().addScaledVector(a, 0.006),
              r,
              a.clone(),
              u * (0.9 + 0.2 * Z),
              f * (0.9 + 0.2 * dn(m, d + 11)),
              M,
              n,
              e,
            ),
            b = S.attributes.normal;
          for (let K = 0; K < b.count; K++)
            (et.set(b.getX(K), b.getY(K), b.getZ(K)).multiplyScalar(0.4).addScaledVector(a, 0.6).normalize(),
              b.setXYZ(K, et.x, et.y, et.z));
          t.push(S);
        }
      }),
      t0(t)
    );
  });
}
function B1(n, t, e, o, s, a, r, c, l = 1) {
  const h = t.clone().normalize(),
    u = n.clone().addScaledVector(h, e * 0.4),
    f = n.clone().addScaledVector(h, e * 0.75),
    M = n.clone().addScaledVector(h, e);
  ((u.y -= a * 0.15), (f.y -= a * 0.5), (M.y -= a));
  const p = k(4, 3),
    d = k(5, 3);
  return n0(
    [n, u, f, M],
    (m) => o * (1 - 0.8 * Math.pow(m, 1.7)) * (0.85 + 0.15 * Math.min(1, m * 4)),
    (m) => s * (1 - 0.55 * m),
    p,
    d,
    {
      centre: r,
      root: 0.004,
      tip: e * 0.1,
      col: (m) => {
        const E = s0(0.45, 1, m) * l;
        return [0, 1, 2].map((Z) => (0.72 + 0.28 * s0(0, 0.45, m)) * (1 + (c[Z] - 1) * E));
      },
    },
  );
}
const Gt = (n) => (t) => {
    const e = t * (n.length - 1),
      o = Math.min(n.length - 2, Math.max(0, Math.floor(e + 1e-6)));
    return n[o] + (n[o + 1] - n[o]) * (e - o);
  },
  Ot = (n, t) => {
    const e = n + 1 - 6,
      o = [...Array(Math.max(0, e))].map(
        (s, a) => t + 0.06 + (1 - 2 * t - 0.12) * (e === 1 ? 0.5 : a / (e - 1)),
      );
    return [0, t, t + 0.005, ...o, 1 - t - 0.005, 1 - t, 1];
  },
  dn = (n, t = 0) => {
    const e = Math.sin(n * 127.1 + t * 311.7) * 43758.5453;
    return e - Math.floor(e);
  };
function Re(n, t, e) {
  const o = new be(1, n, t),
    s = o.attributes.position;
  for (let a = 0; a < s.count; a++) {
    const r = e(s.getX(a), s.getY(a), s.getZ(a));
    s.setXYZ(a, r[0], r[1], r[2]);
  }
  return It(o);
}
function y1(n) {
  return Y('kh15|paws|' + n, () => {
    const t = T0(Vt, dt),
      e = (s) => M0(s, n) * L0 + 0.04,
      o = (s) =>
        n0(
          [
            L(s * 0.2, 0.47, e(0.47) - 0.05),
            L(s * 0.14, 0.4, e(0.4)),
            L(s * 0.04, 0.33, e(0.33) + 0.01),
            L(-s * 0.05, 0.27, e(0.27) + 0.01),
          ],
          (a) => 0.04 * (1 - 0.25 * a),
          (a) => 0.022,
          k(5, 3),
          k(5, 3),
          { centre: L(0, 0.3, 0), tip: 0.02, col: (a) => (a > 0.8 ? t : [1, 1, 1]) },
        );
    return t0([o(-1), o(1)]);
  });
}
function Vn(n, t) {
  return Y('kh15|wtail|' + n, () => {
    const e = T0(Vt, dt);
    return n0(
      [L(0, 0.02, 0), L(0, -n * 0.3, -0.02), L(0, -n * 0.7, -0.02), L(0, -n, 0.01)],
      (o) => t * (0.75 + 0.55 * Math.sin(w * Math.min(1, o * 0.9 + 0.1))) * (1 - 0.5 * o ** 3),
      (o) => t * 0.75 * (0.75 + 0.5 * Math.sin(w * Math.min(1, o * 0.9 + 0.1))),
      k(6, 3),
      k(7, 4),
      {
        up: L(0, 0, -1),
        tip: 0.05,
        root: 0.01,
        col: (o, s) => {
          const a = s0(0.65, 0.95, o),
            r = Math.sin(s) > 0.3 ? 0.82 : 1;
          return [0, 1, 2].map((c) => r * (1 + (e[c] * 1.05 - 1) * a));
        },
      },
    );
  });
}
function Z1(n) {
  return Y('kh15|pauldron|' + n, () =>
    Sn(
      (e, o, s) => {
        const a = (e - 0.5) * 3.3,
          r = 0.1 - o * 0.27,
          c = 0.145 + 0.06 * o + 0.02 * Math.cos(a * 0.5);
        return s.set(n * Math.cos(a) * c * 1.05, r + 0.03 * Math.cos(a) * (1 - o), Math.sin(a) * c);
      },
      k(
        [
          [0, 0.38],
          [0.32, 0.68],
          [0.62, 1],
        ],
        [
          [0, 0.52],
          [0.48, 1],
        ],
      ),
      k(5, 4),
      { inside: L(0, -0.05, 0), lift: 0.004, step: 0.012, bulge: 0.012, dep: 0.25, dark: 0.5 },
    ),
  );
}
function H1(n) {
  return Y('kh15|bracer|' + n, () => {
    const t = O0(
        E0(
          [
            [0.072 * n, -0.125],
            [0.078 * n, -0.115],
            [0.074 * n, -0.1],
            [0.07 * n, -0.04],
            [0.074 * n, -0.025],
            [0.07 * n, -0.015],
          ],
          X0(14, 7, 6),
        ),
      ),
      e = T0(h0, xt);
    return wt(t, (o, s) => (s < -0.105 || s > -0.03 ? e : [1, 1, 1]));
  });
}
const Xt = [
  [0.43, 0.19],
  [0.44, 0.245],
  [0.425, 0.31],
  [0.385, 0.39],
  [0.315, 0.48],
  [0.22, 0.57],
  [0.13, 0.65],
  [0.07, 0.72],
  [0.038, 0.79],
];
function gn(n) {
  for (let t = 1; t < Xt.length; t++)
    if (n <= Xt[t][1]) {
      const [e, o] = Xt[t - 1],
        [s, a] = Xt[t];
      return e + ((s - e) * (n - o)) / (a - o);
    }
  return 0.038;
}
function E1() {
  return Y('kh15|helm', () => {
    const n = O0(
      E0(o0.LV === 2 ? Xt : Xt.filter((t, e) => e % 2 === 0 || e === Xt.length - 1), X0(28, 10, 14)),
    );
    return (
      n.scale(1, 1, g0),
      wt(n, (t, e, o) => {
        const a =
          (1 - 0.28 * Math.abs(Math.sin(4 * (Math.atan2(t, o) - w / 8))) ** 1.3) *
          (1 + 0.25 * j0(e, 0.44, 0.08));
        return [a, a * 0.97, a * 0.9];
      })
    );
  });
}
function T1() {
  return Y('kh15|helmRibs', () => {
    const n = k(8, 4),
      t = [];
    for (let e = 0; e < n; e++) {
      const o = (e / n) * I + w / n,
        s = [];
      for (const a of [0.23, 0.34, 0.46, 0.57, 0.67, 0.77]) {
        const r = gn(a) + 0.006;
        s.push(L(Math.sin(o) * r, a, Math.cos(o) * r * g0));
      }
      t.push(
        n0(
          s,
          (a) => 0.018 * (1 - 0.5 * a),
          (a) => 0.012,
          k(6, 3),
          k(4, 3),
          { centre: L(0, 0.15, 0), tip: 0 },
        ),
      );
    }
    return t0(t);
  });
}
function K1() {
  return Y('kh15|band', () => {
    const n = T0(Vt, dt),
      t = k(18, 8),
      e = [
        [0.39, 0.03],
        [0.43, 0.026],
        [0.46, 0.05],
        [0.476, 0.1],
        [0.476, 0.16],
        [0.462, 0.205],
        [0.43, 0.228],
        [0.405, 0.232],
      ];
    return D0(
      (o, s, a) => {
        const r = o * I,
          c = s * (e.length - 1),
          l = Math.min(e.length - 2, Math.floor(c)),
          h = c - l,
          u = Math.sin(r * t),
          f = e[l][0] + (e[l + 1][0] - e[l][0]) * h + 0.007 * u * Math.sin(w * s),
          M = e[l][1] + (e[l + 1][1] - e[l][1]) * h - 0.012 * Math.max(0, u) * s0(0.4, 0, s);
        return a.set(Math.sin(r) * f, M, Math.cos(r) * f * g0);
      },
      t * 3,
      k(7, 3),
      {
        closedU: !0,
        inside: L(0, 0.12, 0),
        col: (o, s) => {
          const a = 0.82 + 0.18 * s0(0.05, 0.55, s),
            r = 0.4 * s0(0.35, 0.7, s) * s0(1, 0.85, s);
          return [0, 1, 2].map((c) => a * (1 + (n[c] - 1) * r));
        },
      },
    );
  });
}
const _n = 1.2;
function G1() {
  return Y('kh15|aventail', () => {
    const n = (e, o, s) => {
        const a = _n + e * (I - 2 * _n),
          r = Math.max(0, Math.cos(a)),
          c = 0.08 - o * (0.42 - 0.12 * r),
          l = 0.435 + 0.1 * Math.pow(o, 1.3);
        return s.set(Math.sin(a) * l, c, Math.cos(a) * l * g0 - 0.01);
      },
      t = D0(n, k(18, 10), 2, { inside: L(0, -0.1, 0), col: () => [0.4, 0.4, 0.42] });
    return t0([
      t,
      Sn(
        n,
        k(
          [
            [0, 0.4],
            [0.31, 0.7],
            [0.61, 1],
          ],
          [
            [0, 0.56],
            [0.5, 1],
          ],
        ),
        k(18, 10),
        { inside: L(0, -0.1, 0), lift: 0.006, step: 0.008, bulge: 0.012, dark: 0.55 },
      ),
    ]);
  });
}
function v1() {
  const n =
    o0.LV === 2
      ? [
          [0, 0.7],
          [0.06, 0.705],
          [0.07, 0.73],
          [0.05, 0.75],
          [0.035, 0.77],
          [0.05, 0.79],
          [0.048, 0.81],
          [0.03, 0.82],
          [0.028, 0.84],
          [0.065, 0.87],
          [0.075, 0.91],
          [0.04, 0.925],
          [0.022, 0.94],
          [0.012, 1.06],
          [0, 1.11],
        ]
      : [
          [0, 0.7],
          [0.07, 0.73],
          [0.035, 0.77],
          [0.05, 0.8],
          [0.028, 0.84],
          [0.075, 0.91],
          [0.022, 0.94],
          [0, 1.11],
        ];
  return Y('kh15|finial', () =>
    O0(
      E0(
        n.map(([t, e]) => [t, e + 0.06]),
        X0(12, 6, 7),
      ),
    ),
  );
}
const Dt = 0.285;
function Y1() {
  return Y('kh15|plaque', () => {
    const n = Re(k(12, 7), k(8, 5), (e, o, s) => {
        const a = s0(-0.2, 1, o);
        return [e * 0.08 * (1 - 0.5 * a), o * 0.085 + 0.012 * a, s * 0.02];
      }),
      t = new S0();
    return (
      t.position.set(0, Dt, gn(Dt) * g0 + 0.006),
      (t.rotation.x = -0.28),
      t.updateMatrix(),
      n.applyMatrix4(t.matrix)
    );
  });
}
function V1() {
  return Y('kh15|plume', () => {
    const n = k(9, 3),
      t = [];
    for (let e = 0; e < n; e++) {
      const o = (e / n) * I,
        s = Math.sin(o),
        a = Math.cos(o),
        r = 0.26 + (0.08 * ((e * 5) % 3)) / 2,
        c = [
          L(s * 0.02, 0.02, a * 0.02),
          L(s * 0.06, 0.1, a * 0.05 - 0.05),
          L(s * 0.1, 0.07, -0.16 + a * 0.04),
          L(s * 0.12, -r * 0.3, -0.24 + a * 0.04),
        ];
      t.push(
        n0(
          c,
          (l) => 0.045 * (1 - 0.85 * l ** 1.4),
          (l) => 0.02 * (1 - 0.6 * l),
          k(7, 4),
          k(4, 3),
          {
            centre: L(0, 0.05, -0.1),
            tip: 0.03,
            col: (l) => {
              const h = 0.82 + 0.18 * s0(0, 0.4, l);
              return [h, h, h];
            },
          },
        ),
      );
    }
    return t0(t);
  });
}
const A0 = (n, t, e) => {
  const o = ve(n, t, e);
  return L(o[0], o[1], o[2]);
};
function _1() {
  return Y('kh15|beard', () => {
    const n = [],
      t = L(0, -0.1, 0.05),
      e = k(7, 3),
      o = k(5, 3),
      s = (a, r, c, l) =>
        n.push(
          n0(
            a,
            (h) => r * (1 - 0.72 * Math.pow(h, 1.5)) * (0.75 + 0.25 * Math.min(1, h * 4)),
            (h) => c * (1 - 0.45 * h),
            e,
            o,
            {
              centre: t,
              tip: l,
              col: (h) => {
                const u = 1 + 0.28 * j0(h, 0.4, 0.2);
                return [u, u, u];
              },
            },
          ),
        );
    s([A0(0, -0.262, 0.012), A0(0, -0.315, 0.03), L(0, -0.4, 0.355), L(0, -0.49, 0.31)], 0.12, 0.05, 0.035);
    for (const a of [-1, 1])
      (o0.LV === 2 &&
        s(
          [
            A0(a * 0.085, -0.27, 0.01),
            A0(a * 0.09, -0.32, 0.026),
            L(a * 0.065, -0.4, 0.33),
            L(a * 0.035, -0.46, 0.3),
          ],
          0.085,
          0.04,
          0.03,
        ),
        s(
          [
            A0(a * 0.33, -0.17, 0.008),
            A0(a * 0.27, -0.255, 0.014),
            A0(a * 0.18, -0.31, 0.02),
            A0(a * 0.09, -0.335, 0.024),
          ],
          0.06,
          0.026,
          0.02,
        ),
        n.push(
          n0(
            [
              A0(a * 0.018, -0.168, 0.02),
              A0(a * 0.1, -0.188, 0.024),
              A0(a * 0.15, -0.24, 0.026),
              A0(a * 0.16, -0.31, 0.03),
              L(a * 0.155, -0.38, 0.32),
            ],
            (r) => 0.042 * (1 - 0.8 * r ** 1.4),
            (r) => 0.026 * (1 - 0.6 * r),
            k(8, 4),
            k(5, 3),
            {
              centre: t,
              tip: 0.03,
              col: (r) => {
                const c = 1 + 0.3 * j0(r, 0.2, 0.15);
                return [c, c, c];
              },
            },
          ),
        ));
    return t0(n);
  });
}
function z1() {
  return Y('kh15|beardRing', () =>
    R(u0(0.034, 0.012, 5, 12, 8), [0, -0.44, 0.338], [w / 2 - 0.6, 0, 0], [1, 1, 1]),
  );
}
function C1() {
  return Y('kh15|mouth', () => {
    const n = [];
    for (let t = 0; t <= 4; t++) {
      const e = -0.068 + 0.136 * (t / 4),
        o = Math.abs(e) / 0.068;
      n.push(A0(e, -0.216 - 0.014 * o ** 2.2, 0.004));
    }
    return n0(
      n,
      (t) => 0.004 + 0.006 * Math.sin(w * t),
      () => 0.004,
      k(6, 4),
      3,
      { centre: L(0, -0.2, 0) },
    );
  });
}
function W1() {
  return Y('kh15|brows', () => {
    const n = [];
    for (const t of [-1, 1]) {
      const e = [
        A0(t * 0.055, -0.035, 0.02),
        A0(t * 0.13, -0.01, 0.026),
        A0(t * 0.21, 0.003, 0.024),
        A0(t * 0.28, -0.008, 0.014),
      ];
      n.push(
        n0(
          e,
          (o) => 0.042 * (1 - 0.4 * o),
          (o) => 0.026 * (1 - 0.35 * o),
          k(6, 3),
          k(5, 3),
          { centre: L(0, 0, 0), tip: 0.012 },
        ),
      );
    }
    return t0(n);
  });
}
function F1() {
  return Y('kh15|lids', () => {
    const n = [];
    for (const t of [-1, 1]) {
      const e = new S0();
      (Ht(e, t * 0.15, -0.058, 0.012, t * 0.18),
        e.updateMatrix(),
        n.push(
          Re(k(12, 6), k(6, 3), (o, s, a) => [
            o * 0.074,
            Math.max(-0.2, s) * 0.03,
            a * 0.022 + 0.006,
          ]).applyMatrix4(e.matrix),
        ));
    }
    return t0(n);
  });
}
const Y0 = 1.08;
function N1() {
  return Y('kh15|blade', () => {
    const n = (a) => -0.12 * (a / Y0) ** 2,
      t = new fn(),
      e = [],
      o = [];
    for (let a = 0; a <= 8; a++) {
      const r = 0.1 + (Y0 - 0.1 - 0.12) * (a / 8);
      e.push([-0.048 - 0.03 * s0(0.62, 0.8, r) + n(r), r]);
    }
    for (let a = 8; a >= 0; a--) {
      const r = 0.1 + (Y0 - 0.1 - 0.08) * (a / 8);
      o.push([0.055 + 0.012 * Math.sin((w * r) / Y0) + 0.02 * s0(0.7, 0.9, r) + n(r), r]);
    }
    t.moveTo(e[0][0], e[0][1]);
    for (const [a, r] of e.slice(1)) t.lineTo(a, r);
    t.lineTo(n(Y0) - 0.01, Y0);
    for (const [a, r] of o) t.lineTo(a, r);
    t.lineTo(e[0][0], e[0][1]);
    const s = new pn(t, {
      depth: 0.012,
      bevelEnabled: !0,
      bevelThickness: 0.007,
      bevelSize: 0.006,
      bevelSegments: 1,
      curveSegments: 1,
    });
    return (s.translate(0, 0, -0.006), s.rotateY(-w / 2), t0([s]));
  });
}
function O1() {
  return Y('kh15|edge', () => {
    const n = (e) => -0.12 * (e / Y0) ** 2,
      t = [];
    for (let e = 0; e <= 8; e++) {
      const o = 0.16 + (Y0 - 0.16 - 0.08) * (e / 8);
      t.push(L(0, o, 0.055 + 0.012 * Math.sin((w * o) / Y0) + 0.02 * s0(0.7, 0.9, o) + n(o) + 0.011));
    }
    return (
      t.push(L(0, Y0 - 0.005, n(Y0) - 0.004)),
      n0(
        t,
        () => 0.0035,
        () => 0.004,
        k(12, 6),
        3,
        { up: L(1, 0, 0) },
      )
    );
  });
}
function D1() {
  return Y('kh15|fuller', () => {
    const n = (e) => -0.12 * (e / Y0) ** 2,
      t = [];
    for (const e of [-1, 1]) {
      const o = [];
      for (let s = 0; s <= 5; s++) {
        const a = 0.16 + 0.55 * (s / 5);
        o.push(L(e * 0.0125, a, -0.022 + n(a)));
      }
      t.push(
        n0(
          o,
          () => 0.004,
          () => 0.012,
          6,
          3,
          { up: L(0, 0, 1) },
        ),
      );
    }
    return t0(t);
  });
}
function q1() {
  return Y('kh15|hilt', () => {
    const n = (t) =>
      n0(
        [L(0, 0.09, 0), L(0, 0.085, t * 0.07), L(0, 0.06, t * 0.11), L(0, 0.04, t * 0.12)],
        (e) => 0.016 * (1 - 0.3 * e),
        (e) => 0.014 * (1 - 0.3 * e),
        k(5, 2),
        k(5, 3),
        { up: L(1, 0, 0), tip: 0 },
      );
    return t0([
      R(T(1, 12, 8), [0, 0.095, 0], null, [0.035, 0.024, 0.06]),
      n(1),
      n(-1),
      ...(o0.LV === 2 ? [R(T(0.022, 8, 6), [0, 0.04, 0.12]), R(T(0.022, 8, 6), [0, 0.04, -0.12])] : []),
      O0(
        E0(
          [
            [0, -0.165],
            [0.03, -0.155],
            [0.04, -0.13],
            [0.026, -0.11],
            [0.028, -0.095],
            [0, -0.09],
          ],
          X0(10, 6, 6),
        ),
      ),
    ]);
  });
}
function I1() {
  return Y('kh15|grip', () => {
    const n = [O0(R(B0(0.024, 0.027, 0.19, 9), [0, -0, 0], null, [1, 1, 1.25]))];
    if (o0.LV === 2)
      for (let t = 0; t < 6; t++)
        n.push(R(u0(0.026, 0.005, 3, 10), [0, -0.075 + t * 0.03, 0], [w / 2 + 0.25, 0, 0], [1, 1.25, 1]));
    return t0(n);
  });
}
function P1() {
  return Y('kh15|hBody', () =>
    D0((n, t, e) => Pt(1 - 2 * t, n * I, e), k(30, 12), k(24, 10), {
      closedU: !0,
      inside: L(0, 0, 0),
      col: (n, t) => {
        const e = 1 - 2 * t,
          o = n * I,
          s =
            1 -
            0.1 * s0(0.3, 1, e) +
            0.06 * Math.sin(o) ** 2 * j0(e, -0.1, 0.5) -
            0.08 * s0(0.3, 1, -Math.cos(o));
        return [s, s, s * 1.02];
      },
    }),
  );
}
function U1() {
  return Y('kh15|hNeck', () =>
    D0((n, t, e) => Le(t, n * I, e), k(22, 10), k(12, 5), {
      closedU: !0,
      inside: L(0, 0.15, 0),
      col: (n, t) => {
        const e = 0.9 + 0.1 * (1 - t);
        return [e, e, e];
      },
    }),
  );
}
function j1() {
  return Y('kh15|hHead', () =>
    D0((n, t, e) => N0(-1 + 2 * t, n * I, e), k(22, 10), k(18, 7), {
      closedU: !0,
      inside: L(0, -0.05, 0.12),
      col: (n, t) => {
        const e = -1 + 2 * t,
          o = 1 - 0.38 * s0(0.4, 0.9, e);
        return [o, o, o];
      },
    }),
  );
}
function Q1(n) {
  return Y('kh15|hUpper|' + n, () =>
    n
      ? n0(
          [L(0, 0.16, 0.03), L(0, -0.04, 0.02), L(0, -0.22, -0.04), L(0, -0.36, -0.07)],
          (t) => y0([0, 0.35, 0.75, 1], [0.17, 0.17, 0.098, 0.08], t),
          (t) => y0([0, 0.35, 0.75, 1], [0.22, 0.21, 0.125, 0.085], t),
          k(7, 4),
          k(10, 6),
          { up: L(0, 0, 1), root: 0.01, tip: 0.03 },
        )
      : n0(
          [L(0, 0.16, 0), L(0, -0.04, 0.04), L(0, -0.22, 0.01), L(0, -0.34, 0)],
          (t) => y0([0, 0.4, 0.8, 1], [0.15, 0.135, 0.092, 0.08], t),
          (t) => y0([0, 0.4, 0.8, 1], [0.19, 0.16, 0.108, 0.09], t),
          k(7, 4),
          k(10, 6),
          { up: L(0, 0, 1), root: 0.01, tip: 0.03 },
        ),
  );
}
function $1(n) {
  return Y('kh15|hLower|' + n, () =>
    t0([
      n0(
        [
          L(0, 0.03, 0),
          L(0, -n * 0.4, -0.005),
          L(0, -n + 0.13, 0),
          L(0, -n + 0.09, 0.015),
          L(0, -n + 0.06, 0.035),
        ],
        (t) => y0([0, 0.3, 0.68, 0.8, 1], [0.078, 0.064, 0.078, 0.08, 0.066], t),
        (t) => y0([0, 0.3, 0.68, 0.8, 1], [0.088, 0.07, 0.094, 0.088, 0.068], t),
        k(7, 4),
        k(8, 5),
        { up: L(0, 0, 1), root: 0.01 },
      ),
    ]),
  );
}
function J1(n) {
  return Y('kh15|hHoof|' + n, () => {
    const t = O0(
      E0(
        [
          [0, -n],
          [0.092, -n],
          [0.094, -n + 0.012],
          [0.078, -n + 0.07],
          [0.062, -n + 0.082],
          [0, -n + 0.085],
        ],
        X0(12, 7, 6),
      ),
    );
    return (t.translate(0, 0, 0.03), t);
  });
}
function to(n) {
  return Y('kh15|hFeather|' + n, () => {
    const t = k(4, 3),
      e = [],
      o = L(0, -n + 0.1, 0.02);
    for (let s = 0; s < t; s++) {
      const a = w * 0.25 + (s / (t - 1)) * w * 1.5 + w,
        r = Math.sin(a),
        c = Math.cos(a),
        l = L(r * 0.06, -n + 0.135, 0.02 + c * 0.065);
      e.push(
        B1(l, L(r * 0.35, -1, c * 0.35 - 0.15), 0.13 + 0.02 * (s % 2), 0.06, 0.022, 0, o, [1.6, 1.6, 1.65]),
      );
    }
    return t0(e);
  });
}
function no() {
  return Y('kh15|hMane', () => {
    const n = k(10, 5),
      t = [],
      e = new z();
    for (let o = 0; o < n; o++) {
      const s = 0.04 + (o / (n - 1)) * 0.74;
      Le(s, -0.15, e);
      const a = e.clone(),
        r = 0.06 + 0.04 * (o % 2),
        c = 0.2 + 0.07 * Math.sin(w * s) + 0.03 * ((o * 3) % 2),
        l = [
          a,
          a.clone().add(L(r * 0.6, 0.06, -0.03)),
          a.clone().add(L(r + 0.06, -c * 0.25, -0.06)),
          a.clone().add(L(r + 0.1, -c * 0.75, -0.08)),
        ];
      t.push(
        n0(
          l,
          (h) => 0.1 * (1 - 0.8 * h ** 1.3),
          (h) => 0.04 * (1 - 0.5 * h),
          k(6, 3),
          k(5, 3),
          {
            up: L(1, 0.3, 0),
            tip: 0.03,
            col: (h) => {
              const u = 1 + 0.5 * j0(h, 0.3, 0.18);
              return [u, u, u * 1.05];
            },
          },
        ),
      );
    }
    return t0(t);
  });
}
function eo() {
  return Y('kh15|hForelock', () => {
    const n = new z(),
      t = [];
    for (const e of [-1, 1]) {
      N0(-0.62, e * 0.25, n);
      const o = n.clone();
      t.push(
        n0(
          [
            o,
            o.clone().add(L(e * 0.02, 0.02, 0.05)),
            o.clone().add(L(e * 0.05, -0.05, 0.11)),
            o.clone().add(L(e * 0.06, -0.12, 0.14)),
          ],
          (s) => 0.06 * (1 - 0.8 * s),
          (s) => 0.025,
          k(5, 3),
          k(5, 3),
          { up: L(0, 1, 0.3), tip: 0.02 },
        ),
      );
    }
    return t0(t);
  });
}
function oo() {
  return Y('kh15|hEars', () => {
    const n = new z(),
      t = [];
    for (const e of [-1, 1]) {
      N0(-0.72, e * 0.62, n);
      const o = n.clone().add(L(0, -0.01, 0));
      t.push(
        n0(
          [
            o,
            o.clone().add(L(e * 0.03, 0.07, 0.01)),
            o.clone().add(L(e * 0.045, 0.11, 0)),
            o.clone().add(L(e * 0.05, 0.15, -0.02)),
          ],
          (s) => 0.05 * (1 - 0.15 * s) * (1 - 0.85 * s ** 3),
          (s) => 0.026 * (1 - 0.5 * s),
          k(5, 3),
          k(6, 4),
          {
            up: L(0, 0, 1),
            tip: 0.02,
            root: 0.01,
            off: () => -0.008,
            col: (s, a) => (Math.sin(a) > 0.2 && s < 0.85 ? [0.4, 0.4, 0.45] : [1, 1, 1]),
          },
        ),
      );
    }
    return t0(t);
  });
}
function so() {
  return Y('kh15|hChamfron', () => {
    const n = T0(h0, xt),
      t = 0.014,
      e = new z(),
      o = new z(),
      s = L(0, -0.06, 0.13),
      a = (h, u, f) => {
        const M = -0.5 + u * 1.3,
          p = (h - 0.5) * (1.55 - 0.5 * s0(0.3, 0.8, M));
        return (N0(M, p, f), f);
      },
      r = D0((h, u, f) => (a(h, u, f), at(a, h, u, s, o), f.addScaledVector(o, t)), k(9, 4), k(10, 5), {
        inside: s,
        col: (h, u) => (h < 0.1 || h > 0.9 || u > 0.92 || u < 0.06 ? n : [1, 1, 1]),
      }),
      c = [];
    for (let h = 0; h <= 6; h++)
      (a(0.5, 0.05 + 0.85 * (h / 6), e),
        at(a, 0.5, 0.05 + 0.85 * (h / 6), s, o),
        c.push(e.clone().addScaledVector(o, t + 0.008)));
    const l = wt(
      n0(
        c,
        (h) => 0.016 * (1 - 0.4 * h),
        () => 0.01,
        k(8, 4),
        4,
        { centre: s, tip: 0.01 },
      ),
      () => n,
    );
    return t0([r, l]);
  });
}
function ao() {
  return Y('kh15|hBridle', () => {
    const n = [],
      t = new z(),
      e = L(0, -0.04, 0.12),
      o = new z(),
      s = 0.012,
      a = (c, l, h = s) => (
        N0(c, l, t),
        at((u, f, M) => N0(f, u, M), l, c, e, o),
        t.clone().addScaledVector(o, h)
      ),
      r = (c, l) => {
        const h = [];
        for (let u = 0; u < 16; u++) {
          const f = (u / 16) * I;
          h.push(a(c(f), f));
        }
        return X1(h, 0.016, 0.006, l, { centre: e });
      };
    (n.push(r(() => 0.6, 3)), n.push(r((c) => -0.52 - 0.18 * Math.cos(c), 3)));
    for (const c of [-1, 1]) {
      if (o0.LV < 2) continue;
      const l = [];
      for (let h = 0; h <= 5; h++) l.push(a(-0.55 + 1.12 * (h / 5), c * (1.25 + 0.2 * (h / 5))));
      n.push(
        n0(
          l,
          () => 0.014,
          () => 0.005,
          k(6, 3),
          k(3, 2),
          { centre: e },
        ),
      );
    }
    return t0(n);
  });
}
function io() {
  return Y('kh15|hStuds', () => {
    const n = [],
      t = new z(),
      e = L(0, -0.04, 0.12),
      o = new z(),
      s = (r, c, l) => (
        N0(r, c, t),
        at((h, u, f) => N0(u, h, f), c, r, e, o),
        t.clone().addScaledVector(o, l)
      ),
      a = [
        [0.6, 1.35],
        [0.6, -1.35],
        [0.6, 0],
        [-0.52, 1.25],
        [-0.52, -1.25],
        ...(o0.LV === 2
          ? [
              [0, 1.32],
              [0, -1.32],
            ]
          : []),
      ];
    if (o0.LV === 2)
      for (const [r, c] of a) {
        const l = s(r, c, 0.02);
        n.push(R(T(0.02, 6, 4), [l.x, l.y, l.z]));
      }
    for (const r of [-1, 1]) {
      const c = s(0.82, r * 1.75, 0.008);
      n.push(R(u0(0.03, 0.008, 4, 12, 8), [c.x, c.y, c.z], [0, w / 2, 0]));
    }
    return H(n);
  });
}
function un(n, t, e, o, s = {}) {
  const a = s.rim ?? 0.08,
    r = s.lift ?? 0.018,
    c = s.dome ?? 0.014,
    l = s.round ?? 0.4,
    h = s.rimCol || [1, 1, 1],
    u = Gt(Ot(e, a)),
    f = Gt(Ot(o, a * (s.rimV ?? 1))),
    M = new z(),
    p = (d, m, E) => {
      const Z = Math.max(0, Math.min(m, 1 - m)) / l,
        X = Z >= 1 ? 1 : Math.sqrt(1 - (1 - Z) ** 2);
      return n(0.5 + (d - 0.5) * (0.55 + 0.45 * X), m, E);
    };
  return D0(
    (d, m, E) => {
      const Z = u(d),
        X = f(m),
        S = Math.min(Z, 1 - Z, X, 1 - X) < 1e-4;
      return (
        p(Z, X, E),
        at(p, Z, X, t, M),
        E.addScaledVector(M, S ? 0.003 : r + c * Math.sin(w * Z) * Math.sin(w * X))
      );
    },
    e,
    o,
    {
      inside: t,
      col: (d, m) => {
        const E = u(d),
          Z = f(m);
        return Math.min(E, 1 - E) < a + 0.001 || Math.min(Z, 1 - Z) < a * (s.rimV ?? 1) + 0.001
          ? h
          : [1, 1, 1];
      },
    },
  );
}
function ro() {
  return Y('kh15|hPeytral', () => {
    const n = new z(),
      t = new z(),
      e = T0(h0, xt),
      o = L(0, -0.05, 0.25),
      s = [],
      a = (r, c, l, h) => (u, f, M) => {
        const p = r + (c - r) * u,
          d = l + (h - l) * f;
        return (t.set(0, d, 0.3), n.set(Math.sin(p), -0.08, Math.cos(p)).normalize(), fe(t, n, M));
      };
    s.push(un(a(-0.36, 0.36, 0.13, -0.3), o, k(8, 4), k(9, 5), { rimCol: e, rimV: 0.8 }));
    for (const r of [-1, 1])
      s.push(un(a(r * 0.42, r * 1.02, 0.11, -0.2), o, k(7, 4), k(7, 4), { rimCol: e, rimV: 0.9 }));
    return t0(s);
  });
}
function co() {
  return Y('kh15|hStrap', () => {
    const n = new z(),
      t = L(0, 0.17, 0.3),
      e = new z(),
      o = [];
    for (let s = 0; s <= 10; s++) {
      const a = (s / 10 - 0.5) * 2.7;
      (n.set(Math.sin(a), 0.02, Math.cos(a)).normalize(),
        fe(t, n, e),
        o.push(e.clone().addScaledVector(n, 0.03)));
    }
    return n0(
      o,
      () => 0.03,
      () => 0.012,
      k(12, 6),
      4,
      { centre: L(0, 0.17, 0.2), root: 0 },
    );
  });
}
function lo() {
  return Y('kh15|hCrupper', () => {
    const n = [],
      t = T0(h0, xt);
    for (const e of [-1, 1])
      n.push(
        un((o, s, a) => Pt(-0.42 - o * 0.5, e * (0.12 + s * 1.38), a), L(0, 0, -0.45), k(9, 5), k(9, 5), {
          rimCol: t,
          lift: 0.022,
          dome: 0.02,
          round: 0.5,
        }),
      );
    return t0(n);
  });
}
function ho() {
  return Y('kh15|hCloth', () => {
    const n = T0(h0, _0),
      t = new z(),
      e = L(0, 0, -0.05),
      o = (l, h, u) => {
        const f = 0.28 - h * 0.78,
          M = 1 - 0.18 * (s0(0.75, 1, h) + s0(0.25, 0, h));
        return Pt(f, (l - 0.5) * 3.6 * M, u);
      },
      s = k(22, 10),
      a = k(12, 5),
      r = Gt(Ot(s, 0.03)),
      c = Gt(Ot(a, 0.045));
    return D0(
      (l, h, u) => {
        const f = r(l),
          M = c(h);
        (o(f, M, u), at(o, f, M, e, t));
        const p = Math.abs(f - 0.5) * 2;
        return u.addScaledVector(t, 0.014 + 0.05 * s0(0.62, 1, p)).add(L(0, -0.03 * s0(0.75, 1, p), 0));
      },
      s,
      a,
      {
        inside: e,
        col: (l, h) => {
          const u = r(l),
            f = c(h);
          return Math.min(u, 1 - u) < 0.031 || Math.min(f, 1 - f) < 0.046 ? n : [1, 1, 1];
        },
      },
    );
  });
}
function uo() {
  return Y('kh15|hSaddle', () => {
    const n = [],
      t = T0(h0, Se),
      e = (o, s, a, r) => {
        const c = [];
        for (let l = 0; l <= 8; l++) {
          const h = (l / 8 - 0.5) * w * 0.92;
          c.push(L(Math.sin(h) * a, 0.36 + Math.cos(h) * s, o + r * Math.cos(h)));
        }
        return wt(
          n0(
            c,
            () => 0.035,
            () => 0.03,
            k(10, 5),
            k(6, 4),
            { up: L(0, 0, 1), tip: 0 },
          ),
          (l, h, u, f, M) => (f < 0.12 || (f > 0.38 && f < 0.62) ? t : [1, 1, 1]),
        );
      };
    return (
      n.push(e(0.17, 0.13, 0.17, 0.05)),
      n.push(e(-0.27, 0.16, 0.2, -0.06)),
      n.push(
        wt(
          D0(
            (o, s, a) => {
              const r = (o - 0.5) * 1.5;
              return (Pt(0.12 - s * 0.45, r, a), a.add(L(0, 0.05, 0)));
            },
            k(8, 4),
            k(5, 2),
            { inside: L(0, 0, -0.05) },
          ),
          () => [0.55, 0.45, 0.42],
        ),
      ),
      t0(n)
    );
  });
}
function fo() {
  return Y('kh15|hDock', () =>
    wt(
      n0(
        [L(0, 0.03, 0.06), L(0, 0, -0.06), L(0, -0.09, -0.15), L(0, -0.18, -0.19)],
        (n) => 0.07 * (1 - 0.25 * n),
        (n) => 0.075 * (1 - 0.25 * n),
        k(8, 4),
        k(8, 5),
        { up: L(0, 0, 1), root: 0.02, tip: 0.02 },
      ),
      (n, t, e, o, s) => (s > 0.3 && s < 0.42 ? T0(gt, me) : [1, 1, 1]),
    ),
  );
}
function po() {
  return Y('kh15|hTailHair', () => {
    const n = k(7, 4),
      t = [];
    for (let e = 0; e < n; e++) {
      const o = (e / n) * I,
        s = Math.sin(o),
        a = Math.cos(o),
        r = 0.62 + (0.08 * ((e * 3) % 3)) / 2,
        c = L(s * 0.04, -0.16, -0.18 + a * 0.04);
      t.push(
        n0(
          [
            c,
            c.clone().add(L(s * 0.05, -0.1, -0.08)),
            c.clone().add(L(s * 0.08, -r * 0.5, -0.12)),
            c.clone().add(L(s * 0.07 + 0.01 * (e % 2), -r, -0.1)),
          ],
          (l) => k(0.075, 0.1) * (1 - 0.65 * l ** 1.5),
          (l) => 0.035 * (1 - 0.4 * l),
          k(8, 4),
          k(5, 3),
          {
            centre: L(0, -0.4, -0.18),
            tip: 0.04,
            col: (l) => {
              const h = 1 + 0.6 * j0(l, 0.25, 0.15);
              return [h, h, h * 1.05];
            },
          },
        ),
      );
    }
    return t0(t);
  });
}
function Lo(n) {
  return Y('kh15|stPole|' + n, () => O0(R(B0(0.026, 0.032, n, 7), [0, n / 2 - 0.1, 0])));
}
function Xo(n) {
  return Y('kh15|stHead|' + n, () => {
    const t = [];
    t.push(
      n0(
        [L(0, n + 0.04, 0), L(0, n + 0.2, 0), L(0, n + 0.34, 0)],
        (e) => 0.05 * (1 - 0.9 * e ** 1.5) + 0.01,
        () => 0.012,
        k(5, 3),
        4,
        { up: L(0, 0, 1), tip: 0.05 },
      ),
    );
    for (const e of [-1, 1])
      t.push(
        n0(
          [L(0, n + 0.06, 0), L(e * 0.1, n + 0.08, 0), L(e * 0.13, n + 0.16, 0), L(e * 0.11, n + 0.24, 0)],
          (o) => 0.018 * (1 - 0.6 * o),
          () => 0.01,
          k(6, 3),
          4,
          { up: L(0, 0, 1), tip: 0.03 },
        ),
      );
    return (
      t.push(
        O0(
          E0(
            [
              [0, n - 0.07],
              [0.04, n - 0.07],
              [0.17, n - 0.04],
              [0.175, n - 0.015],
              [0.06, n],
              [0.045, n + 0.02],
              [0.06, n + 0.045],
              [0, n + 0.06],
            ],
            X0(14, 7, 7),
          ),
        ),
      ),
      t0(t)
    );
  });
}
function Ro() {
  return Y('kh15|stTails', () => {
    const t = [],
      e = k(8, 4),
      o = k(5, 3);
    for (let s = 0; s < (o0.LV === 2 ? 9 : 5); s++) {
      const a = o0.LV === 2 ? 9 : 5,
        r = (s / a) * I,
        c = Math.sin(r),
        l = Math.cos(r),
        h = 0.58 + (0.08 * ((s * 4) % 3)) / 2,
        u = L(c * 0.15, -0.02, l * 0.15);
      t.push(
        n0(
          [
            u,
            u.clone().add(L(c * 0.07, -0.12, l * 0.07)),
            u.clone().add(L(c * 0.1, -h * 0.5, l * 0.1)),
            u.clone().add(L(c * 0.06, -h, l * 0.06)),
          ],
          (f) => 0.075 * (1 - 0.75 * f ** 1.6),
          (f) => 0.035 * (1 - 0.5 * f),
          e,
          o,
          {
            centre: L(0, -0.4, 0),
            tip: 0.05,
            col: (f) => {
              const M = 0.8 + 0.2 * s0(0, 0.3, f);
              return [M, M, M * 1.01];
            },
          },
        ),
      );
    }
    return t0(t);
  });
}
const dt = 4674150,
  mo = 2764864,
  Vt = 14538440,
  me = 1776674,
  Se = 6956064,
  xt = 5923696;
function So(n) {
  const t = o0.LV,
    e = t === 2,
    o = 13208930,
    s = _0,
    a = 10328210,
    r = 1381658,
    c = 15986920,
    l = 1709073,
    h = 2499372,
    u = 1.85,
    f = 1.42,
    M = kn(1.25, 1.9, 2.6),
    p = At({
      scale: u,
      tw: f,
      top: 8016928,
      legs: { thigh: s, shin: h, foot: h, sole: Yt, thick: 1.5 },
      arms: { upper: s, shoulder: s, forearm: s, hand: tt, cuff: h0, thick: 1.5 },
      face: {
        skin: o,
        eyeColor: 1182214,
        iris: 7028770,
        eyeW: 0.06,
        eyeH: 0.05,
        eyeX: 0.15,
        eyeY: -0.085,
        brow: { color: l, angle: 0.5, r: 0.008, len: 0.05, dy: -0.012 },
        mouth: 'none',
      },
    }),
    { M: d, torso: m, head: E, rig: Z } = p,
    X = d.t(h0),
    S = d.t(dt),
    b = d.t(xt);
  (E.add(D(i(F1(), d.t(wn(o, 0.92)), { outline: !1 }), 0.35)),
    E.add(D(i(W1(), d.t(l), { outline: !1 }), 0.5)),
    E.add(
      D(
        i(
          Y('kh15|nose', () =>
            t0(
              [R(T(0.062, 12, 9), [0, -0.122, 0.392], null, [1.2, 0.85, 0.9])].concat(
                e ? [R(T(0.035, 8, 6), [0, -0.07, 0.405], null, [0.8, 1.4, 0.7])] : [],
              ),
            ),
          ),
          d.t(11892815),
          { outline: !1 },
        ),
        0.35,
      ),
    ),
    E.add(J(D(i(_1(), d.t(l), { outline: y }), 0.5), 'hair', [2, 1], 0.6)),
    E.add(D(i(z1(), X, { outline: !1 }), 1)),
    E.add(i(C1(), v0(2757648), { outline: !1 })),
    E.add(D(i(E1(), X, { outline: m0 }), 1)),
    E.add(D(i(T1(), d.t(gt), { outline: !1 }), 1)),
    E.add(J(D(i(K1(), S, { outline: m0 }), 0.15), 'fur', [14, 1], 0.7)),
    E.add(J(D(i(G1(), d.t(xt, { side: P0 }), { outline: y }), 0.5), 'lamellar', [k(18, 10), 3], 0.45, h0)),
    E.add(D(i(Y1(), X, { outline: !1 }), 1)),
    E.add(
      i(e ? T(0.02, 10, 8) : W0(0.02, 5, 1), M, {
        outline: !1,
        pos: [0, Dt + 0.006, gn(Dt) * g0 + 0.022],
        scale: [1, 1.25, 0.6],
      }),
    ),
    E.add(D(i(v1(), X, { outline: y }), 1)));
  const K = Q(new O());
  (K.position.set(0, 0.95, 0),
    E.add(K),
    K.add(J(D(i(V1(), d.t(c), { outline: y }), 0.5), 'hair', [3, 1], 0.5)),
    m.add(J(D(i(S1(f), X, { outline: !1 }), 1), 'lamellar', [k(16, 12), k(5, 3)], 0.4)));
  const F = new O();
  ((F.position.y = 0),
    Z.add(F),
    (p.skirt = F),
    F.add(J(i(g1(f), d.t(s, { side: P0 }), { outline: m0 }), 'brocade', [8, 2], 0.3, gt)),
    m.add(J(D(i(k1(f), d.t(tt), { outline: !1 }), 0.5), 'leather', [10, 1], 0.5)),
    e && m.add(D(i(M1(f), X, { outline: !1 }), 1)));
  const q = Q(new O());
  (q.position.set(0, Xe, 0), m.add(q));
  const j = d.t(dt, { side: P0 });
  (q.add(J(D(i(w1(), j, { outline: m0 }), 0.15), 'longfur', [14, 2], 0.8)),
    q.add(J(D(i(A1(), S, { outline: !1 }), 0.15), 'fur', [2, 2], 0.7)),
    m.add(J(i(y1(f), S, { outline: !1 }), 'fur', [1, 3], 0.5)),
    m.add(
      D(
        i(
          Y('kh15|clasp', () => R(T(0.045, 12, 8), [0, 0.3, M0(0.3, f) * L0 + 0.065], null, [1, 1, 0.45])),
          X,
          { outline: !1 },
        ),
        1,
      ),
    ));
  const U = Q(new O());
  (U.position.set(0, 0, -0.4), q.add(U), U.add(J(i(Vn(0.24, 0.07), S, { outline: y }), 'fur', [2, 2], 0.6)));
  const $ = Q(new O());
  ($.position.set(0, -0.24, 0),
    U.add($),
    $.add(J(i(R(Vn(0.2, 0.055), [0, 0.03, 0]), S, { outline: y }), 'fur', [2, 2], 0.6)));
  for (const [_, B] of [
    [p.shR, -1],
    [p.shL, 1],
  ])
    _.add(J(D(i(Z1(B), X, { outline: !1 }), 1), 'lamellar', [5, 3], 0.4));
  if (e)
    for (const _ of [p.elR, p.elL]) _.add(J(D(i(H1(1.5), b, { outline: !1 }), 1), 'lamellar', [6, 2], 0.4));
  const A = new O();
  ((A.rotation.z = 0.35),
    p.handR.add(A),
    (p.weaponR = A),
    A.add(D(i(N1(), d.t(Kt), { outline: y }), 1)),
    e && A.add(D(i(D1(), d.t(7173764), { outline: !1 }), 1)),
    A.add(i(O1(), kn(1.3, 1.6, 1.9), { outline: !1 })),
    A.add(D(i(q1(), X, { outline: !1 }), 1)),
    A.add(J(D(i(I1(), d.t(tt), { outline: !1 }), 0.5), 'leather', [3, 4], 0.5)));
  const P = Q(new O());
  (P.position.set(0, -0.17, 0),
    A.add(P),
    e &&
      P.add(
        i(
          Y('kh15|tassel', () =>
            t0([
              R(B0(0.006, 0.006, 0.06, 4), [0, -0.03, 0]),
              R(T(0.018, 8, 6), [0, -0.065, 0]),
              R(new we(0.035, 0.13, X0(8, 4, 5), 1, !0), [0, -0.14, 0], [w, 0, 0]),
            ]),
          ),
          d.t(St),
        ),
      ));
  const x = new S0();
  (x.position.set(0, Y0, -0.12), A.add(x), (p.anchors.weaponTip = x));
  const G = Q(new O());
  ((G.position.y = Rn * ht),
    G.scale.setScalar(ht),
    p.spinG.add(G),
    (p.horse = G),
    G.add(Z),
    Z.position.set(ot[0], ot[1], ot[2]),
    Z.scale.setScalar(1 / ht),
    p.hipR.position.set(-0.36, 0.02, 0.02),
    p.hipL.position.set(0.36, 0.02, 0.02));
  for (const [_, B] of [
    [p.hipR, p.kneeR],
    [p.hipL, p.kneeL],
  ]) {
    for (const v of B.children.slice(1)) v.isMesh && B.remove(v);
    ((B.position.y = -0.24),
      (_.children[0].scale.y = 1.55),
      B.add(
        J(
          i(
            Y('kh15|boot', () =>
              O0(
                E0(
                  [
                    [0, -0.1],
                    [0.115, -0.1],
                    [0.12, -0.04],
                    [0.112, 0.03],
                    [0.118, 0.06],
                    [0, 0.06],
                  ],
                  X0(12, 6, 7),
                ),
              ),
            ),
            d.t(h),
            { pos: [0, -0.04, 0] },
          ),
          'felt',
          [4, 1],
          0.5,
        ),
      ),
      e &&
        B.add(
          D(
            i(
              Y('kh15|bootBand', () => R(u0(0.118, 0.016, 4, 14, 8), [0, 0.015, 0], [w / 2, 0, 0])),
              X,
              { outline: !1 },
            ),
            1,
          ),
        ),
      B.add(
        i(
          Y('kh15|toe', () =>
            n0(
              [L(0, -0.15, 0.05), L(0, -0.155, 0.13), L(0, -0.13, 0.2), L(0, -0.09, 0.22)],
              (v) => 0.06 * (1 - 0.7 * v),
              (v) => 0.045 * (1 - 0.6 * v),
              k(5, 3),
              k(6, 4),
              { up: L(0, 1, 0), tip: 0.015 },
            ),
          ),
          d.t(h),
          { outline: !1 },
        ),
      ));
  }
  const C = d.t(a),
    a0 = d.t(me);
  (G.add(J(i(P1(), C, { outline: m0 }), 'fur', [13, 8], 0.18)),
    G.add(J(i(ho(), d.t(_0, { side: P0 }), { outline: !1 }), 'felt', [6, 3], 0.5, h0)),
    G.add(D(i(uo(), d.t(Se), { outline: y }), 0.5)));
  const K0 = d.t(5002595);
  (G.add(J(D(i(ro(), K0, { outline: !1 }), 0.5), 'engrave', [4, 3], 0.5, gt)),
    G.add(J(D(i(co(), d.t(tt), { outline: !1 }), 0.5), 'leather', [12, 1], 0.4)),
    G.add(J(D(i(lo(), K0, { outline: !1 }), 0.5), 'engrave', [4, 4], 0.5, gt)));
  const b0 = (_, B, v, c0) => {
    const l0 = Q(new O());
    (l0.position.set(_, B, v), G.add(l0));
    const H0 = Q(new O());
    l0.add(H0);
    const J0 = c0 ? 0.34 : 0.3;
    return (
      H0.position.set(0, c0 ? -0.36 : -0.34, c0 ? -0.07 : 0),
      l0.add(
        Ut(J(i(Q1(c0), C, { outline: y }), 'fur', [4, 4], 0.18), H0, (mt, ge) =>
          s0(c0 ? -0.3 : -0.28, c0 ? -0.38 : -0.36, ge),
        ),
      ),
      H0.add(J(i($1(J0), a0, { outline: y }), 'fur', [3, 4], 0.18)),
      H0.add(D(i(J1(J0), d.t(r), { outline: y }), 0.5)),
      e && H0.add(J(i(to(J0), a0, { outline: !1 }), 'hair', [1, 2], 0.6)),
      [l0, H0]
    );
  };
  (([p.hFR, p.hFRk] = b0(-0.22, -0.14, 0.43, !1)),
    ([p.hFL, p.hFLk] = b0(0.22, -0.14, 0.43, !1)),
    ([p.hBR, p.hBRk] = b0(-0.23, -0.04, -0.47, !0)),
    ([p.hBL, p.hBLk] = b0(0.23, -0.04, -0.47, !0)));
  const e0 = Q(new O());
  (e0.position.set(0, 0.16, 0.56),
    G.add(e0),
    (p.hNeck = e0),
    e0.add(J(i(U1(), C, { outline: m0 }), 'fur', [9, 5], 0.18)));
  const V0 = Q(new O());
  (V0.position.set(0, 0.2, -0.02),
    e0.add(V0),
    V0.add(J(D(i(R(no(), [0, -0.2, 0.02]), a0, { outline: y }), 0.5), 'hair', [2, 1], 0.6)));
  const f0 = Q(new O());
  (f0.position.set(0, 0.39, 0.26),
    f0.scale.setScalar(1.58),
    e0.add(f0),
    (p.hHead = f0),
    f0.add(J(i(j1(), C, { outline: m0 }), 'fur', [6, 5], 0.15)),
    f0.add(i(oo(), C, { outline: !1 })),
    f0.add(D(i(eo(), a0, { outline: !1 }), 0.5)),
    f0.add(D(i(so(), b, { outline: !1 }), 1)),
    f0.add(J(D(i(ao(), d.t(tt), { outline: !1 }), 0.5), 'leather', [1, 8], 0.4)),
    f0.add(D(i(io(), X, { outline: !1 }), 1)));
  {
    const _ = new z(),
      B = [];
    for (const v of [-1, 1])
      (N0(0.9, v * 1, _),
        B.push(R(T(0.022, k(8, 6), k(6, 3)), [_.x, _.y, _.z], [0.4, v * 0.5, 0], [0.8, 1.3, 0.5])));
    e &&
      f0.add(
        i(
          Y('kh15|nostrils', () => H(B)),
          v0(1052692),
          { outline: !1 },
        ),
      );
  }
  const Q0 = p.eyes;
  {
    const _ = new z(),
      B = new z(),
      v = [];
    for (const c0 of [-1, 1]) {
      const l0 = new O();
      (N0(-0.28, c0 * 1.12, _),
        at((H0, J0, mt) => N0(J0, H0, mt), c0 * 1.12, -0.28, L(0, -0.05, 0.12), B),
        l0.position.copy(_).addScaledVector(B, -0.002),
        l0.quaternion.setFromUnitVectors(L(0, 0, 1), B),
        l0.add(i(T(1, 10, 8), v0(854538), { outline: !1, scale: [0.036, 0.04, 0.02] })),
        e &&
          l0.add(
            i(T(1, 8, 6), v0(4861470), {
              outline: !1,
              pos: [0, -0.008, 0.008],
              scale: [0.026, 0.026, 0.016],
            }),
          ),
        e &&
          l0.add(
            i(T(1, 6, 4), v0(16777215), {
              outline: !1,
              pos: [-c0 * 0.01, 0.013, 0.02],
              scale: [0.011, 0.011, 0.006],
            }),
          ),
        e &&
          l0.add(
            i(
              Y('kh15|hBrow', () => R(T(1, 10, 6), [0, 0.03, 0.006], [0, 0, 0], [0.05, 0.016, 0.018])),
              d.t(wn(a, 0.8)),
              { outline: !1, rot: [0, 0, c0 * 0.25] },
            ),
          ),
        f0.add(l0),
        v.push(l0));
    }
    p.eyes = Q0.concat(v);
  }
  const k0 = Q(new O());
  (k0.position.set(0, 0.18, -0.02),
    f0.add(k0),
    k0.add(
      D(
        i(
          Y('kh15|hPlume', () => {
            const _ = [];
            for (let B = 0; B < k(5, 3); B++) {
              const v = (B / k(5, 3)) * I,
                c0 = Math.sin(v) * 0.02,
                l0 = Math.cos(v) * 0.02;
              _.push(
                n0(
                  [
                    L(c0, 0, l0),
                    L(c0 * 2, 0.07, l0 * 2 - 0.02),
                    L(c0 * 3, 0.1, l0 * 2 - 0.08),
                    L(c0 * 4, 0.06, l0 * 2 - 0.15),
                  ],
                  (H0) => 0.03 * (1 - 0.8 * H0),
                  () => 0.014,
                  k(5, 3),
                  3,
                  { centre: L(0, 0, -0.05), tip: 0.02 },
                ),
              );
            }
            return t0(_);
          }),
          d.t(C0),
          { outline: !1 },
        ),
        0.5,
      ),
    ),
    f0.add(
      D(
        i(
          Y('kh15|hCrest', () =>
            t0([
              O0(
                E0(
                  [
                    [0, 0.14],
                    [0.035, 0.145],
                    [0.03, 0.18],
                    [0.012, 0.2],
                    [0, 0.205],
                  ],
                  X0(8, 5, 6),
                ),
              ),
            ]),
          ),
          X,
          { outline: !1, pos: [0, 0, -0.02] },
        ),
        1,
      ),
    ),
    e0.add(
      D(
        i(
          Y('kh15|reins', () =>
            t0(
              [-1, 1].map((_) =>
                n0(
                  [
                    L(_ * 0.13, 0.19, 0.68),
                    L(_ * 0.12, 0.17, 0.4),
                    L(_ * 0.09, 0.15, 0.1),
                    L(_ * 0.06, 0.12, -0.12),
                  ],
                  () => 0.012,
                  () => 0.005,
                  k(6, 3),
                  3,
                  { up: L(0, 1, 0) },
                ),
              ),
            ),
          ),
          d.t(tt),
          { outline: !1 },
        ),
        0.5,
      ),
    ));
  const Z0 = Q(new O());
  (Z0.position.set(0, 0.17, -0.7), G.add(Z0), (p.hTail = Z0));
  const G0 = Q(new O());
  (G0.position.set(0, -0.28, -0.18),
    Z0.add(G0),
    Z0.add(D(i(fo(), a0, { outline: y }), 0.5)),
    Z0.add(Ut(J(D(i(po(), a0, { outline: y }), 0.5), 'hair', [3, 1], 0.6), G0, (_, B) => s0(-0.2, -0.5, B))));
  const w0 = new O();
  (w0.position.set(-0.45, 0.3, -0.55), w0.rotation.set(-0.2, 0, 0.25), G.add(w0));
  const q0 = 2.25;
  (w0.add(J(D(i(Lo(q0), d.t(Ln), { outline: y }), 0.5), 'wood', [1, 8], 0.5)),
    w0.add(D(i(Xo(q0), X, { outline: y }), 1)));
  const I0 = Q(new O());
  (I0.position.set(0, q0 - 0.05, 0), w0.add(I0));
  const $0 = Q(new O());
  ($0.position.set(0, -0.4, 0),
    I0.add($0),
    I0.add(
      Ut(J(D(i(Ro(), d.t(c), { outline: y }), 0.5), 'hair', [9, 1], 0.5), $0, (_, B) => s0(-0.25, -0.6, B)),
    ));
  const ut = new S0();
  (ut.position.set(0, q0 + 0.32, 0), w0.add(ut));
  const V = new S0();
  (V.position.set(0, -0.2, 0.44),
    f0.add(V),
    (p.anchors.mount = V),
    (p.anchors.banner = ut),
    (p.joints = [
      G,
      e0,
      f0,
      Z0,
      G0,
      I0,
      $0,
      K,
      k0,
      q,
      V0,
      U,
      $,
      P,
      p.hFR,
      p.hFRk,
      p.hFL,
      p.hFLk,
      p.hBR,
      p.hBRk,
      p.hBL,
      p.hBLk,
    ]));
  const N = p.root;
  p.sec.push((_) => {
    const B = _.time + _.seed,
      [v] = mn(_),
      c0 = qt(_, 'spin', 0.1, 0.9),
      l0 = _.run;
    (_.act === 'spin' &&
      ((_.spinAng = z0(0.05, 0.95, _.actT / _.actDur) * I), (p.spinG.rotation.y = _.spinAng)),
      G0.rotation.set(
        0.15 + v * 0.5 + Math.sin(B * 9) * 0.1 * v,
        Math.sin(B * 1.6) * 0.15 * (1 - v) + Math.sin(B * 7) * 0.12 * v,
        0,
      ),
      (Z0.rotation.y = Math.sin(B * 13) * 0.4 * Math.max(0, Math.sin(B * 0.8) - 0.85) * 6.6 * (1 - v)),
      I0.rotation.set(
        -v * 0.35 + Math.sin(B * 1.7) * 0.06 + Math.sin(B * 8) * 0.08 * v,
        Math.sin(B * 0.9) * 0.3,
        c0 * 0.4 + Math.sin(B * 1.3) * 0.05,
      ),
      $0.rotation.set(
        -v * 0.3 + Math.sin(B * 1.7 - 0.9) * 0.1 + Math.sin(B * 8 - 1) * 0.12 * v,
        0,
        c0 * 0.3 + Math.sin(B * 1.3 - 0.8) * 0.08,
      ),
      K.rotation.set(-0.1 - v * 0.45 + Math.sin(B * 2.1) * 0.06, 0, Math.sin(B * 1.5) * 0.08),
      k0.rotation.set(-v * 0.4 + Math.sin(B * 2.4) * 0.08, 0, Math.sin(B * 1.9) * 0.1),
      q.rotation.set(
        -0.04 * v + Math.sin(B * 1.3) * 0.015 - Math.abs(Math.sin(B * 9)) * 0.03 * v,
        0,
        Math.sin(B * 0.9) * 0.02 + c0 * 0.05,
      ),
      V0.rotation.set(
        -0.08 * v + Math.sin(B * 2.2) * 0.03,
        0,
        -0.12 * v + Math.sin(B * 1.7) * 0.05 - Math.abs(Math.sin(B * 9 + 1)) * 0.08 * v,
      ),
      en(U, N, 0.85, 0.25 + v * 0.6 + Math.sin(B * 2) * 0.06, Math.sin(B * 1.4) * 0.12 + c0 * 0.5),
      $.rotation.set(
        0.15 + v * 0.3 + Math.sin(B * 2 - 0.9) * 0.12 + Math.sin(B * 9) * 0.1 * v,
        0,
        Math.sin(B * 1.4 - 0.8) * 0.1,
      ),
      en(P, N, 1, v * 0.6 + Math.sin(B * 2.4) * 0.15 + l0 * 0.2, Math.sin(B * 1.9) * 0.18));
  });
  const i0 = new S0();
  if ((i0.position.set(0, 0.26, 0.2), m.add(i0), (p.anchors.chest = i0), globalThis.__KH_TALLY)) {
    const _ = {};
    (p.root.traverse((B) => {
      if (!B.isMesh || B.userData.isOutline) return;
      const v = B.geometry,
        c0 = (v.index ? v.index.count : v.attributes.position.count) / 3,
        l0 = (v.name || v.type) + ' #' + B.material.color.getHexString();
      _[l0] = (_[l0] || 0) + c0;
      for (const H0 of ['position', 'normal', 'uv', 'vcol']) {
        const J0 = v.attributes[H0];
        if (J0) {
          for (let mt = 0; mt < J0.array.length; mt++)
            if (!Number.isFinite(J0.array[mt])) {
              _['NaN ' + H0 + ' in ' + l0] = 1;
              break;
            }
        }
      }
    }),
      globalThis.__KH_TALLY.push(_));
  }
  return Bt(p, {
    styleObj: oe,
    radius: 1.5,
    holdR: !0,
    holdL: !0,
    runHz: 1.55,
    kMul: 0.9,
    deadLift: 0.08,
    deadRot: 0.42,
    deadAxis: 'z',
    statureFixed: !0,
    rest: se,
    deadKeys: ae,
    pose: ie,
    apply: re,
    opts: n,
    key: 'hordeA_khan15',
  });
}
function go(n) {
  return o0.LV === 0 ? p1(n) : So(n);
}
const zn = { champion: je, claw: Je, bronze: e1, general: a1, khan: go };
function zo(n, t = {}) {
  return (zn[n] || (n = 'champion'), xe(t), zn[n](t));
}
export { Vo as NOTES, vo as STYLE, Yo as WHO, zo as make };
