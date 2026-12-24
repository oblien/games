import { G as W, as as k0, D as c0, T as Jt, i as Qt, E as tn, g as nn } from './three.module-DmVVhVvg.js';
import { K as C } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    begin: fn,
    buildBiped: q0,
    finish: $0,
    geo: e,
    merged: c,
    xf: s,
    part: t,
    sph: b,
    cyl: X0,
    capsule: Mt,
    boxG: r0,
    coneG: f1,
    coneAt: g,
    rodBetween: d0,
    ringG: T0,
    torusRaw: a0,
    gem: J,
    sg: B0,
    sphPart: I0,
    bandG: Rn,
    K: R,
    mirror: it,
    basic: C0,
    basicHDR: pn,
    J: A,
    outlineThin: m,
    outlineMed: Z0,
    onSurf: _t,
    onTorso: R1,
    torsoR: dt,
    torsoStripGeo: en,
    torsoBandGeo: an,
    hornGeo: p1,
    featherGeo: B1,
    quadG: Bn,
    skirtGeo: gn,
    revolve: lt,
    furRollGeo: U0,
    wCloak: bn,
    hairSheetGeo: Gt,
    TORSO_SZ: j,
    HEAD_R: g1,
    PALM_W: Ct,
    PALM_S: At,
    SAB_W: b1,
    SAB_S: M1,
    SAB2_W: k1,
    SAB2_S: E1,
    BL_W: Mn,
    BL_S: kn,
    BL2_W: En,
    BL2_S: wn,
    BL_UP: Zn,
    BL_SLAM: Hn,
    DEAD: on,
    smooth: l0,
    poseBiped: w1,
    applyBiped: Z1,
    blendKeys: sn,
    CI: w,
  } = C,
  r = Math.PI,
  V = r * 2,
  H1 = {
    id: 'steppe',
    letter: 'B',
    name: { en: 'The Wild Steppe', vi: 'Thảo Nguyên' },
    pitch: {
      en: 'Clans of hunters riding to war: bright deel robes in crimson, turquoise and deep blue with contrasting sashes, white and grey fur, felt and leather, silk ribbons, bone and feather trophies; open faces, braids and fur hats, every one with a colour and a trophy of their own.',
      vi: 'Những thị tộc thợ săn cưỡi ngựa ra trận: áo deel rực rỡ đỏ thắm, xanh ngọc, lam sẫm với đai lưng tương phản, lông thú trắng xám, nỉ và da thuộc, dải lụa sặc sỡ, chiến lợi phẩm bằng xương và lông chim; mặt để trần, tóc tết, mũ lông, mỗi người một màu sắc và một chiến tích riêng.',
    },
  },
  Y1 = ['champion', 'claw', 'bronze', 'general', 'khan'],
  T1 = {
    champion: {
      en: "A giant steppe wrestler in a crimson open jacket that covers only his back and arms, bare barrel chest and belly, short trunks and upturned felt boots. Round his neck the champion's collar of coloured silk ribbons; shaved crown, looped braids and a big moustache. He seizes, throws and lifts a boulder overhead.",
      vi: 'Đô vật khổng lồ của thảo nguyên trong chiếc áo đấu đỏ thắm hở ngực chỉ che lưng và hai tay, ngực bụng trần vạm vỡ, quần đùi ngắn, ủng nỉ mũi cong. Quanh cổ là vòng nhà vô địch kết dải lụa nhiều màu; đầu cạo, hai bím tóc vòng sau tai, ria mép rậm. Hắn túm, quật ngã và nhấc bổng cả tảng đá qua đầu.',
    },
    claw: {
      en: "A lean killer wrapped head to foot in plum desert cloth, a veil over the lower face and only her kohl-lined amber eyes showing, a long braid strung with turquoise beads. Three long steel claws on each hand; she moves low and fast. The striped scarf and the bone crescent token are her partner's too.",
      vi: 'Nữ sát thủ gầy gò quấn kín từ đầu đến chân trong vải sa mạc màu mận chín, mạng che nửa mặt, chỉ lộ đôi mắt hổ phách kẻ chì đen, bím tóc dài xâu hạt ngọc lam. Mỗi bàn tay đeo ba vuốt thép dài; ả lao đi thấp và nhanh. Khăn sọc và lá bùa trăng khuyết bằng xương ả đeo cũng là của người bạn đồng hành.',
    },
    bronze: {
      en: 'A huge silent man whose bare skin is dark weathered bronze with green verdigris, crossed by the same plum wraps and striped scarf as his partner, heavy iron bracers on both forearms and the bone crescent token on his chest. He fights with open palms, slow and planted.',
      vi: 'Gã khổng lồ lầm lì có làn da trần như đồng cổ dãi nắng, loang gỉ xanh, quấn chéo những dải vải màu mận và chiếc khăn sọc giống hệt bạn đồng hành, hai cẳng tay đeo hộ uyển sắt nặng, trước ngực treo lá bùa trăng khuyết bằng xương. Hắn đánh bằng song chưởng, chậm rãi và vững như núi.',
    },
    general: {
      en: "A cavalry commander in silver lamellar laced with turquoise over a deep blue deel, a white felt cloak, and a closed pointed helmet with a stern moustached iron face guard and a white horsehair plume; a long glaive with a pink tassel. A plum-blossom boss on her breastplate. When the helmet is struck off: a woman's face and long black hair flying.",
      vi: 'Vị tướng kỵ binh trong giáp lá bạc kết dây xanh ngọc khoác ngoài áo deel lam sẫm, áo choàng nỉ trắng, mũ trụ nhọn kín mặt với mặt nạ sắt có ria nghiêm nghị và chùm lông đuôi ngựa trắng; tay cầm trường đao có tua hồng. Trên giáp ngực nổi một đoá hoa mai. Khi mũ trụ bị đánh bay: gương mặt người phụ nữ và mái tóc đen dài tung bay.',
    },
    khan: {
      en: 'The Great Khan on a black war horse in crimson-and-gold barding: a cobalt brocade coat with gold trim and white fur, the pelt of a blue-grey wolf over his shoulders with its head on his own, a tall fur-brimmed crown hat and a heavy sabre with a wolf-head pommel. Behind the saddle rises his standard of nine white horse-tails.',
      vi: 'Đại Hãn cưỡi chiến mã đen khoác giáp đỏ thắm viền vàng: áo gấm lam coban viền vàng và lông trắng, tấm da sói xanh xám vắt qua vai với đầu sói tựa trên vai hắn, mũ miện vành lông cao và thanh loan đao nặng chuôi đầu sói. Sau yên ngựa vươn cao lá cờ chín đuôi ngựa trắng của hắn.',
    },
  },
  $ = 14855484,
  t0 = 2339752,
  at = 1342067,
  Yn = 12066094,
  H0 = 15986662,
  gt = 15328474,
  Tn = 10133672,
  ct = 14476266,
  dn = 3816773,
  kt = 2369068,
  Ft = 5978144,
  g0 = 3810326,
  xn = 15655880,
  I = 1511951,
  j0 = 13116203,
  Pt = 2380728,
  zt = 2984522,
  Nt = 15779896,
  Dt = 15764136,
  U = (h, n, i) => h + (n - h) * i,
  L0 = (h, n, i) => {
    const L = i <= h ? 0 : i >= n ? 1 : (i - h) / (n - h);
    return L * L * (3 - 2 * L);
  },
  o0 = (h, n, i = 0.12, L = 0.85) =>
    h.act === n ? L0(0, i, h.actT / h.actDur) * (1 - L0(L, 1, h.actT / h.actDur)) : 0,
  Ht = (h) => (h.act ? h.actT / h.actDur : 0);
function Y0(h, n, i, L = 0, X = 0, u = null, a = null) {
  const o = new k0();
  return (
    a ? _t(o, n, i, L, X, a[0], a[1], a[2]) : _t(o, n, i, L, X),
    u && o.scale.set(u[0], u[1], u[2]),
    o.updateMatrix(),
    h.clone().applyMatrix4(o.matrix)
  );
}
function ln(h, n, i = null, L = 0.008) {
  return e('dmSB|strokes|' + h, () =>
    c(
      n.map(([X, u, a, o, p]) =>
        Y0(C.LV === 0 ? Bn(a, o) : r0(a, o, 0.012), X, u, L + (C.LV === 0 ? 0.006 : 0), p, null, i),
      ),
    ),
  );
}
function P0(h, n, i, L = 0) {
  const X = dt(i, h) + L;
  return [Math.sin(n) * X, i, Math.cos(n) * X * j];
}
function Kn(h, n, i, L, X, u, a = r, o = 0) {
  return e('dmSB|shell|' + h, () => {
    const p = C.LV === 2 ? 7 : C.LV ? 4 : 3,
      _ = [];
    for (let H = 0; H <= p; H++) {
      const f = i + ((L - i) * H) / p;
      _.push([dt(Math.min(0.49, f), n) + X + o * (1 - H / p), f]);
    }
    const v = lt(_, B0(22, 8, 12), a - u / 2, u);
    return (v.scale(1, 1, j), v.computeVertexNormals(), v);
  });
}
function cn(h, n, i = 0.014) {
  return e('dmSB|rib|' + h, () =>
    c(n.map(([L, X, u, a, o = 0, p = 0]) => s(r0(a, u, i), [L, -u / 2, X], [0, o, p]))),
  );
}
function yn(h, n, i) {
  return e(`dmSB|claw|${h}|${n}|${i}`, () => {
    const L = new Qt();
    (L.moveTo(0, -n * 0.5),
      L.quadraticCurveTo(h * 0.55, -n * 0.55, h, n * 1.6),
      L.quadraticCurveTo(h * 0.5, n * 0.45, 0, n * 0.5),
      L.lineTo(0, -n * 0.5));
    const X = new tn(L, { depth: i, bevelEnabled: !1, curveSegments: B0(5, 2, 3) });
    return (
      X.deleteAttribute('uv'),
      X.applyMatrix4(new nn().set(0, 0, -1, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)),
      X.translate(i / 2, 0, 0),
      X
    );
  });
}
function rt(h, n, i, L) {
  const X = [];
  for (let u = 0; u < L; u++) {
    const a = u / (L - 1),
      o = h.length - 1,
      p = a * o,
      _ = Math.min(o - 1, Math.floor(p)),
      v = p - _,
      H = h[_],
      f = h[_ + 1],
      M = [H[0] + (f[0] - H[0]) * v, H[1] + (f[1] - H[1]) * v, H[2] + (f[2] - H[2]) * v],
      T = n + (i - n) * a;
    X.push(s(J(1, C.LV ? 6 : 5, C.LV ? 2 : 1), M, [0, 0, u % 2 ? 0.45 : -0.45], [T, T * 1.25, T * 0.9]));
  }
  return X;
}
function ut(h, n, i = 0.11, L = 0.05) {
  const X = e(`dmSB|toe|${i}|${L}`, () => c([g([0, -0.14, 0.11], [0, 0.55, 1], i, L, 6)]));
  for (const u of [h.kneeR, h.kneeL]) u.add(t(X, h.M.t(n), { outline: m }));
}
function rn(h, n, i = 0.085, L = -0, X = 0.02) {
  for (const u of [h.kneeR, h.kneeL])
    u.add(t(T0(i, X, 4, 14, 8), h.M.t(n), { outline: !1, pos: [0, L, 0], rot: [r / 2, 0, 0] }));
}
function Et(h, n, i, L = 0) {
  return e('dmSB|blade|' + h, () => {
    const X = new Qt();
    X.moveTo(n[0][0], n[0][1]);
    for (let a = 1; a < n.length; a++) X.lineTo(n[a][0], n[a][1]);
    X.lineTo(n[0][0], n[0][1]);
    const u = new tn(X, { depth: i, bevelEnabled: !1, curveSegments: 1 });
    return (
      u.deleteAttribute('uv'),
      u.applyMatrix4(new nn().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)),
      u.translate(-i / 2, L, 0),
      u.computeVertexNormals(),
      u
    );
  });
}
function A0(h, n, i, L) {
  const X = [];
  for (let u = 0; u <= L; u++) {
    const a = u / L,
      o = (1 - a) * (1 - a),
      p = 2 * (1 - a) * a,
      _ = a * a;
    X.push([h[0] * o + n[0] * p + i[0] * _, h[1] * o + n[1] * p + i[1] * _]);
  }
  return X;
}
const vn = R({
    BX: 0.12,
    BY: -0.07,
    TX: 0.05,
    HX: -0.12,
    SRX: -0.6,
    SRZ: 0.62,
    ERX: -0.95,
    SLX: -0.6,
    SLZ: 0.62,
    ELX: -0.95,
    LRZ: 0.3,
    LLZ: 0.3,
    LRX: -0.28,
    LLX: -0.28,
    KR: 0.6,
    KL: 0.6,
  }),
  Wn = {
    atk: [
      R({
        SRX: -1.55,
        SRZ: 1.15,
        ERX: -0.55,
        SLX: -1.55,
        SLZ: 1.15,
        ELX: -0.55,
        TY: -0.15,
        BX: -0.02,
        BY: -0.04,
        HX: -0.15,
        KR: 0.4,
        KL: 0.4,
      }),
      R({
        SRX: -1.45,
        SRZ: 0.12,
        ERX: -0.95,
        SLX: -1.4,
        SLZ: 0.08,
        ELX: -0.95,
        TY: 0.15,
        BX: 0.38,
        BF: 0.2,
        BY: -0.12,
        HX: 0.05,
        KR: 0.8,
        KL: 0.7,
      }),
    ],
    atk2: [
      R({
        SRX: -2.7,
        SRZ: 0.55,
        ERX: -0.85,
        TY: -0.45,
        HY: 0.3,
        BX: -0.12,
        SLX: -0.5,
        SLZ: 0.7,
        ELX: -1,
        LRX: 0.25,
        LLX: -0.45,
      }),
      R({
        SRX: -0.95,
        SRZ: 0.05,
        ERX: -0.25,
        TY: 0.45,
        HY: -0.3,
        BX: 0.42,
        BF: 0.16,
        BY: -0.13,
        SLX: -0.3,
        SLZ: 0.8,
        ELX: -1,
        KR: 0.85,
        KL: 0.75,
      }),
    ],
    cast: R({
      SRX: -0.4,
      SRZ: 1.25,
      ERX: -0.35,
      SLX: -0.4,
      SLZ: 1.25,
      ELX: -0.35,
      BX: 0.05,
      HX: -0.05,
      TZ: 0,
    }),
    castUp: [
      R({
        SRX: -2.75,
        SLX: -2.75,
        SRZ: 0.3,
        SLZ: 0.3,
        ERX: -0.2,
        ELX: -0.2,
        BX: -0.15,
        TX: -0.06,
        HX: -0.3,
        BY: 0,
        KR: 0.35,
        KL: 0.35,
      }),
      R({
        SRX: -1,
        SLX: -1,
        SRZ: 0.08,
        SLZ: 0.08,
        ERX: -0.08,
        ELX: -0.08,
        BX: 0.55,
        TX: 0.12,
        BY: -0.17,
        HX: 0.05,
        KR: 0.95,
        KL: 0.95,
        LRX: -0.55,
        LLX: -0.55,
      }),
    ],
    spin: R({
      SRZ: 1.45,
      SLZ: 1.05,
      SRX: -0.55,
      SLX: -0.15,
      ERX: -0.3,
      ELX: -0.5,
      BX: 0.1,
      BZ: -0.15,
      BY: -0.06,
      TY: 0.3,
      HY: 0.2,
      KR: 0.65,
      KL: 0.45,
    }),
    dash: R({
      BX: 0.75,
      BY: -0.16,
      BF: 0.2,
      TY: 0.55,
      HY: -0.45,
      HX: -0.55,
      SRX: 0.35,
      SRZ: 0.35,
      ERX: -1.3,
      SLX: -1.2,
      SLZ: 0.4,
      ELX: -1.2,
      LRX: -0.95,
      KR: 0.9,
      LLX: 0.75,
      KL: 0.45,
    }),
    hit: R({
      BX: -0.18,
      BY: -0.04,
      HX: -0.25,
      TX: -0.1,
      SRZ: 0.8,
      SLZ: 0.8,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -1.1,
      ELX: -1.1,
    }),
  };
function _n(h, n, i) {
  if (h.act !== 'cast') return;
  const L = l0(0, 0.1, i) * (1 - l0(0.9, 1, i)),
    X = l0(0.08, 0.45, i) * (1 - l0(0.5, 0.58, i)),
    u = l0(0.52, 0.6, i) * (1 - l0(0.8, 1, i));
  ((n[w.LRX] += (-0.6 * X - 0.35 * u - n[w.LRX]) * L),
    (n[w.LRZ] += (0.3 + 1.05 * X + 0.2 * u - n[w.LRZ]) * L),
    (n[w.KR] += (0.6 + 0.7 * X + 0.4 * u - n[w.KR]) * L),
    (n[w.BZ] += (0.22 * X - n[w.BZ]) * L),
    (n[w.BY] += (-0.04 * X - 0.14 * u) * L),
    (n[w.LLZ] += 0.25 * X * L),
    (n[w.HX] += 0.15 * u * L));
}
function hn(h) {
  const n = C.LV,
    i = n === 2,
    L = 8667178,
    X = 6434846,
    u = Yn,
    a = t0,
    o = 2047375,
    p = 4597786,
    _ = 2.3,
    v = 1.62,
    H = q0({
      scale: _,
      tw: v,
      top: L,
      skirt: { color: o, bot: 0.31, len: 0.12 },
      legs: { thigh: L, shin: p, foot: p, thick: 1.5 },
      arms: { upper: u, shoulder: u, forearm: u, hand: L, cuff: a, thick: 1.85, wide: !0 },
      face: {
        skin: L,
        eyeColor: 1707272,
        iris: 6961688,
        eyeW: 0.058,
        eyeH: 0.07,
        eyeX: 0.165,
        eyeY: -0.02,
        brow: { color: I, angle: 0.35, r: 0.03, len: 0.12, dy: 0.035 },
        mouth: 'grit',
        mouthY: -0.215,
      },
    }),
    { M: f, torso: M, head: T, rig: B } = H;
  (M.add(
    t(
      e('dmSB|chBelly', () => c([s(b(1, 16, 12), [0, 0.13, 0.17], null, [0.37, 0.27, 0.29])])),
      f.t(L),
      { outline: m },
    ),
  ),
    M.add(
      t(
        e('dmSB|chPecs', () =>
          c(
            [-1, 1].map((d) =>
              s(b(1, 12, 9), [d * 0.155, 0.33, 0.255], [0, d * 0.25, d * 0.15], [0.165, 0.115, 0.1]),
            ),
          ),
        ),
        f.t(L),
        { outline: !1 },
      ),
    ),
    n &&
      M.add(
        t(
          e('dmSB|chNavel', () => s(b(0.022, 6, 5), [0, 0.1, 0.455], null, [1, 1.3, 0.5])),
          f.t(X),
          { outline: !1 },
        ),
      ));
  const k = 0.36 * r;
  (M.add(t(Kn('chJacket', v, 0.12, 0.485, 0.025, V - 2 * k, r), f.t(u), { outline: m })),
    M.add(
      t(
        en(
          'dmSB|chTrim',
          v,
          [
            [
              [k, 0.12],
              [k, 0.3],
              [k + 0.08, 0.45],
            ],
            [
              [-k, 0.12],
              [-k, 0.3],
              [-k - 0.08, 0.45],
            ],
            [
              [k, 0.125],
              [1.8, 0.125],
              [r, 0.125],
              [4.48, 0.125],
              [V - k, 0.125],
            ],
          ],
          0.05,
          0.035,
        ),
        f.t(a),
        { outline: !1 },
      ),
    ),
    n &&
      M.add(
        t(
          e('dmSB|chStuds', () =>
            c(
              [
                [r, 0.32],
                [r - 0.45, 0.25],
                [r + 0.45, 0.25],
                [r, 0.2],
              ]
                .slice(0, i ? 4 : 1)
                .map(([d, K]) => s(J(0.035, 6, 1), P0(v, d, K, 0.04), [r / 2, 0, 0], [1, 1, 1])),
            ),
          ),
          f.t($),
          { outline: !1 },
        ),
      ),
    B.add(
      t(T0(0.3 * v, 0.045, 5, 24, 12), f.t(o), { pos: [0, 0.03, 0], rot: [r / 2, 0, 0], scale: [1, j, 1] }),
    ),
    n &&
      B.add(
        t(
          e('dmSB|chKnot', () =>
            c([
              s(b(0.05, 8, 6), [0, 0.03, 0.3 * v * j + 0.04]),
              g([0.02, 0, 0.3 * v * j + 0.045], [0.25, -1, 0.15], 0.14, 0.03, 5),
              g([-0.02, 0, 0.3 * v * j + 0.045], [-0.25, -1, 0.15], 0.12, 0.03, 5),
            ]),
          ),
          f.t(o),
          { outline: !1 },
        ),
      ),
    [Pt, H0, zt, Nt].forEach((d, K) => {
      M.add(
        t(
          e('dmSB|chCollar' + K, () => {
            const G = new Jt(0.235, n ? 0.06 : 0.065, B0(6, 4, 4), B0(6, 3, 4), V / 4 + 0.02);
            return (G.rotateZ((K * V) / 4), s(G, [0, 0, 0], [r / 2 + 0.28, 0, 0], [1, 0.9, 1]));
          }),
          f.t(d),
          { outline: m, pos: [0, 0.455, 0.02] },
        ),
      );
    }));
  const P = A(new W());
  (P.position.set(0, 0.42, 0.27), M.add(P));
  const m0 = [
    [-0.09, 0, 0.26, 0.045, 0, 0.12, Pt],
    [-0.035, 0.02, 0.32, 0.045, 0, 0.04, H0],
    [0.02, 0.02, 0.3, 0.045, 0, -0.03, zt],
    [0.075, 0, 0.25, 0.045, 0, -0.1, Nt],
    [0, 0.035, 0.22, 0.05, 0, 0, j0],
  ];
  for (const [d, K, G, q, h0, u0, D] of m0.slice(0, n ? 5 : 3))
    P.add(
      t(cn('chRib' + D, [[d, K, G, q, h0, u0]]), f.t(D, n === 2 ? { side: c0 } : void 0), { outline: !1 }),
    );
  (T.scale.setScalar(0.8), (T.position.y = 0.33));
  for (const d of [H.handR, H.handL]) d.children[0].scale.setScalar(0.82);
  (C.wHat(H, { crown: o, fur: $, r: 0.455, theta: 0.36, tilt: -0.28, y: 0.02, t: 0.05, sy: 1.25 }).add(
    t(
      e('dmSB|chHatTop', () =>
        c([
          g([0, 0.47, 0], [0, 1, 0], 0.16, 0.12, 8),
          s(b(0.075, 10, 8), [0, 0.6, 0]),
          ...(n
            ? [
                g([0.02, 0.6, -0.04], [0.5, -0.4, -1], 0.22, 0.035, 5),
                g([-0.02, 0.6, -0.04], [-0.5, -0.5, -1], 0.2, 0.035, 5),
              ]
            : []),
        ]),
      ),
      f.t(j0),
      { outline: m },
    ),
  ),
    T.add(
      t(
        e('dmSB|chBraids', () =>
          c(
            [-1, 1].flatMap((d) =>
              rt(
                [
                  [d * 0.34, -0.02, -0.22],
                  [d * 0.38, -0.22, -0.2],
                  [d * 0.34, -0.42, -0.14],
                ],
                0.05,
                0.04,
                C.LV ? 5 : 3,
              ),
            ),
          ),
        ),
        f.t(I),
        { outline: m },
      ),
    ),
    n &&
      T.add(
        t(
          e('dmSB|chBraidTies', () =>
            c([-1, 1].map((d) => s(a0(0.04, 0.016, 4, 8, 6), [d * 0.385, -0.17, -0.2], [r / 2, 0, 0]))),
          ),
          f.t(t0),
          { outline: !1 },
        ),
      ),
    T.add(
      t(
        e('dmSB|chMoustache', () =>
          c(
            [-1, 1].flatMap((d) => [
              g([d * 0.03, -0.135, 0.405], [d * 1, -0.35, 0.15], 0.15, 0.04, 6),
              g([d * 0.15, -0.165, 0.37], [d * 0.35, -1, 0.05], 0.13, 0.03, 5),
            ]),
          ),
        ),
        f.t(I),
        { outline: m },
      ),
    ),
    T.add(
      t(
        e('dmSB|chChin', () => g([0, -0.3, 0.32], [0, -1, 0.25], 0.1, 0.035, 5)),
        f.t(I),
        { outline: !1 },
      ),
    ),
    T.add(
      t(
        e('dmSB|chNose', () => s(b(0.06, 10, 8), [0, -0.075, 0.405], null, [1.15, 0.85, 0.8])),
        f.t(X),
        { outline: !1 },
      ),
    ),
    i &&
      T.add(
        t(
          e('dmSB|chCheeks', () =>
            c([-1, 1].map((d) => Y0(b(1, 10, 6), d * 0.24, -0.11, -0.03, 0, [0.09, 0.06, 0.04]))),
          ),
          f.t(11690046),
          { outline: !1 },
        ),
      ),
    ut(H, p, 0.12, 0.055),
    rn(H, a, 0.085 * 1.5 * 0.88, -0.005, 0.022));
  const E = A(new W());
  (E.position.set(0.14, -0.2, 0.06),
    H.handR.add(E),
    E.add(
      t(
        e('dmSB|chRock', () =>
          c([
            s(J(0.27, n ? 8 : 6, 2), [0, 0, 0], [0.3, 0.5, 0.2], [1.1, 0.85, 1]),
            ...(n
              ? [
                  s(J(0.15, 6, 2), [0.15, 0.1, 0.1], [0.8, 0.2, 0.4]),
                  s(J(0.13, 6, 1), [-0.16, -0.06, -0.08], [0.2, 1, 0.5]),
                ]
              : []),
          ]),
        ),
        f.t(6182480),
        { outline: Z0 },
      ),
    ),
    n &&
      E.add(
        t(
          e('dmSB|chRockLight', () =>
            c([s(J(0.12, 5, 1), [-0.05, 0.17, 0.06], [0.4, 0.3, 0.1], [1.3, 0.5, 1.1])]),
          ),
          f.t(9077112),
          { outline: !1 },
        ),
      ));
  const N = { on: !1 };
  ((H.preBake = () => E.scale.setScalar(1)), (H.anchors.rock = E));
  const n0 = new k0();
  (n0.position.set(0, -0.06, 0.03),
    H.handR.add(n0),
    (H.anchors.weaponTip = n0),
    H.sec.push((d) => {
      const K = d.time + d.seed,
        G = d.run;
      E.scale.setScalar(N.on ? 1 : 0);
      const q = d.act === 'castUp' ? L0(0, 0.2, Ht(d)) : 0;
      (E.position.set(U(0.14, 0.5, q), U(-0.2, -0.42, q), U(0.06, 0, q)),
        P.rotation.set(
          -0.08 - G * 0.45 + Math.sin(K * 2) * 0.05 + Math.sin(K * 9) * 0.08 * G - o0(d, 'dash') * 0.6,
          0,
          Math.sin(K * 1.4) * 0.06 + o0(d, 'spin') * 0.6,
        ));
    }));
  const l = $0(H, {
    styleObj: Wn,
    radius: 1.15,
    runHz: 1.25,
    stride: 0.7,
    lean: 1.1,
    bob: 1.3,
    deadLift: 0.4,
    kMul: 1,
    waddle: 0.06,
    rest: vn,
    postAct: _n,
    opts: h,
    key: 'dmSB_champion',
  });
  return (
    (l.setRock = (d) => {
      N.on = !!d;
    }),
    l
  );
}
const M0 = 5119813,
  y0 = 3019049,
  F0 = 9386594,
  ht = 3129262;
function un(h, n, i, L = 1) {
  const X = new W();
  return (
    X.position.set(i[0], i[1], i[2]),
    X.scale.setScalar(L),
    h.add(X),
    X.add(
      t(
        e('dmSB|tokCres', () =>
          s(
            new Jt(0.075, C.LV ? 0.024 : 0.03, B0(5, 3, 4), B0(12, 5, 7), r * 1.25),
            [0, 0, 0],
            [0, 0, -r * 0.12 - r / 2 + r * 0.25 - r * 0.5],
          ),
        ),
        n.t(xn),
        { outline: m },
      ),
    ),
    X.add(t(J(0.034, C.LV ? 6 : 5, 2), n.t(t0), { outline: !1, pos: [0, 0, 0.01] })),
    C.LV &&
      X.add(
        t(
          e('dmSB|tokTassel', () => g([0, -0.03, 0.01], [0, -1, 0.1], 0.1, 0.025, 5)),
          n.t(j0),
          { outline: !1 },
        ),
      ),
    X
  );
}
function wt(h, n, i, L = 0) {
  return e('dmSB|scarf|' + h, () => s(r0(n, i, 0.018), [0, -i / 2, 0]));
}
function Sn(h, n, i) {
  return e('dmSB|scarfSt|' + h, () =>
    c([0.25, 0.42, 0.78].map((L, X) => s(r0(n + 0.006, X === 1 ? 0.035 : 0.05, 0.024), [0, -i * L, 0]))),
  );
}
const Gn = R({
    BX: 0.3,
    BY: -0.08,
    TX: 0.1,
    HX: -0.32,
    SRX: -0.55,
    SRZ: 0.4,
    ERX: -1.15,
    SLX: -0.85,
    SLZ: 0.35,
    ELX: -1.25,
    LRX: -0.5,
    LLX: 0.22,
    KR: 0.85,
    KL: 0.55,
    LRZ: 0.12,
    LLZ: 0.1,
    TY: 0.15,
    HY: -0.12,
  }),
  Ot = R({
    SRX: -2.65,
    SRZ: 0.95,
    ERX: -0.55,
    TY: -0.55,
    HY: 0.35,
    BX: 0.12,
    BY: -0.05,
    SLX: -0.7,
    SLZ: 0.45,
    ELX: -1.3,
    LRX: -0.3,
    LLX: 0.1,
    KR: 0.6,
    KL: 0.5,
  }),
  Vt = R({
    SRX: -0.55,
    SRZ: -0.45,
    ERX: -0.1,
    TY: 0.7,
    HY: -0.45,
    BX: 0.55,
    BF: 0.3,
    BY: -0.15,
    SLX: -0.3,
    SLZ: 0.65,
    ELX: -1.1,
    LRX: -0.8,
    LLX: 0.45,
    KR: 1,
    KL: 0.4,
  }),
  Cn = {
    atk: [Ot, Vt],
    atk2: [it(Ot), it(Vt)],
    cast: R({
      SRX: -0.75,
      SRZ: 1.35,
      ERX: -0.15,
      SLX: -0.75,
      SLZ: 1.35,
      ELX: -0.15,
      BX: 0.4,
      BY: -0.13,
      HX: -0.4,
      TX: 0.05,
      TY: 0,
      HY: 0,
      LRX: -0.6,
      LLX: -0.15,
      KR: 1.05,
      KL: 0.9,
      LRZ: 0.3,
      LLZ: 0.3,
    }),
    castUp: [
      R({
        SRX: -2.9,
        SLX: -2.9,
        SRZ: 0.55,
        SLZ: 0.55,
        ERX: -0.4,
        ELX: -0.4,
        BY: 0.22,
        BX: -0.15,
        HX: -0.4,
        LRX: -1.1,
        LLX: -0.35,
        KR: 1.5,
        KL: 1.1,
        TY: 0,
        HY: 0,
      }),
      R({
        SRX: -0.85,
        SLX: -0.85,
        SRZ: 0.25,
        SLZ: 0.25,
        ERX: -0.1,
        ELX: -0.1,
        BX: 0.75,
        BY: -0.2,
        BF: 0.32,
        HX: -0.55,
        LRX: -0.95,
        LLX: 0.35,
        KR: 1.15,
        KL: 0.55,
        TY: 0,
        HY: 0,
      }),
    ],
    spin: R({
      SRZ: 1.55,
      SLZ: 1.5,
      SRX: -0.25,
      SLX: 0.25,
      ERX: -0.1,
      ELX: -0.2,
      BX: 0.32,
      BY: -0.12,
      BZ: 0.2,
      HX: -0.3,
      KR: 0.8,
      KL: 0.7,
      LRX: -0.5,
      LLX: -0.3,
      TY: 0,
      HY: 0,
    }),
    dash: R({
      BX: 0.95,
      BY: -0.2,
      BF: 0.42,
      HX: -0.85,
      TX: 0.05,
      SRX: 1,
      SLX: 1,
      SRZ: 0.35,
      SLZ: 0.35,
      ERX: -0.25,
      ELX: -0.25,
      LRX: -1.05,
      KR: 1.1,
      LLX: 0.95,
      KL: 0.45,
      TY: 0,
      HY: 0,
    }),
    hit: R({
      BX: -0.1,
      BY: -0.06,
      HX: -0.45,
      TX: -0.12,
      SRZ: 0.8,
      SLZ: 0.8,
      SRX: -0.7,
      SLX: -0.7,
      ERX: -1.3,
      ELX: -1.3,
      LRX: -0.1,
      LLX: 0.35,
      KR: 0.6,
      KL: 0.5,
    }),
  },
  An = R({ SRX: 0.85, SLX: 0.85, SRZ: 0.28, SLZ: 0.28, ERX: -0.35, ELX: -0.35, HX: -0.45, TY: 0, HY: 0 }),
  Ut = R({ SRX: -1.35, SRZ: -0.55, ERX: -0.9, SLX: -1.35, SLZ: -0.55, ELX: -0.9, BX: 0.25, BY: -0.1 });
function Fn(h, n, i) {
  if (h.act === 'cast') sn(n, Ut, Ut, 0, l0(0, 0.08, i) * (1 - l0(0.28, 0.36, i)));
  else if (h.act === 'dash') {
    const L = l0(0.55, 0.68, i) * (1 - l0(0.85, 1, i));
    ((n[w.SRX] += (-1.6 - n[w.SRX]) * L),
      (n[w.SLX] += (-1.5 - n[w.SLX]) * L),
      (n[w.SRZ] += (-0.1 - n[w.SRZ]) * L),
      (n[w.SLZ] += (-0.1 - n[w.SLZ]) * L),
      (n[w.ERX] += (-0.1 - n[w.ERX]) * L),
      (n[w.ELX] += (-0.1 - n[w.ELX]) * L));
  }
}
function Pn(h) {
  const n = C.LV,
    i = n === 2,
    L = 13144170,
    X = 1.86,
    u = 0.98,
    a = q0({
      scale: X,
      tw: u,
      top: M0,
      skirt: { color: M0, bot: 0.37, len: 0.27, jag: 0.06 },
      legs: { thigh: y0, shin: F0, foot: g0, thick: 1.05 },
      arms: { upper: M0, shoulder: M0, forearm: F0, hand: kt, thick: 1.05 },
      face: {
        skin: L,
        eyeColor: 1181702,
        iris: 15769632,
        eyeW: 0.07,
        eyeH: 0.075,
        eyeX: 0.155,
        eyeY: 0,
        lashes: !0,
        brow: { color: I, angle: 0.45, r: 0.018, len: 0.09, dy: 0.04 },
        mouth: 'none',
      },
    }),
    { M: o, torso: p, head: _, rig: v } = a,
    H = o.t(M0);
  (o.t(y0),
    _.add(t(e('dmSB|clHood', C.hoodShell), o.t(M0, i ? { side: c0 } : void 0), { outline: Z0 })),
    _.add(
      t(U0(0.44, 0.045, !1, V, 20), o.t(F0), {
        outline: m,
        pos: [0, 0.13, -0.02],
        rot: [-0.3, 0, 0],
        scale: [1, 1, 0.96],
      }),
    ),
    _.add(
      t(
        e('dmSB|clVeil', () =>
          s(
            I0(0.445, 22, 8, r * 0.1, r * 0.8, r * 0.56, r * 0.3, 7, 2, 11, 3),
            [0, 0, 0],
            [0, 0, 0],
            [1, 0.92, 0.97],
          ),
        ),
        o.t(y0, i ? { side: c0 } : void 0),
        { outline: m },
      ),
    ),
    _.add(
      t(
        ln('clKohl', [
          [-0.245, 0, 0.08, 0.022, -0.35],
          [0.245, 0, 0.08, 0.022, 0.35],
        ]),
        C0(1181702),
        { outline: !1 },
      ),
    ),
    n &&
      _.add(
        t(
          e('dmSB|clBrowGem', () => Y0(J(1, 6, 2), 0, 0.2, 0.05, 0, [0.04, 0.05, 0.025])),
          o.t(t0),
          { outline: !1 },
        ),
      ));
  const f = A(new W());
  (f.position.set(0, -0.08, -0.38), _.add(f));
  const M = A(new W());
  (M.position.set(0, -0.3, 0),
    f.add(M),
    f.add(
      t(
        e('dmSB|clBraid1', () =>
          c(
            rt(
              [
                [0, 0.02, 0],
                [0, -0.3, -0.02],
              ],
              0.06,
              0.05,
              n ? 5 : 3,
            ),
          ),
        ),
        o.t(I),
        { outline: m },
      ),
    ),
    M.add(
      t(
        e('dmSB|clBraid2', () =>
          c(
            rt(
              [
                [0, 0, 0],
                [0, -0.28, 0],
              ],
              0.05,
              0.035,
              n ? 5 : 3,
            ),
          ),
        ),
        o.t(I),
        { outline: m },
      ),
    ),
    f.add(
      t(
        e('dmSB|clBeads1', () => c([s(b(0.05, 8, 6), [0, -0.15, -0.01], null, [1, 0.7, 1])])),
        o.t(t0),
        { outline: !1 },
      ),
    ),
    M.add(
      t(
        e('dmSB|clBeads2', () =>
          c([
            s(b(0.045, 8, 6), [0, -0.12, 0], null, [1, 0.7, 1]),
            s(b(0.04, 8, 6), [0, -0.3, 0], null, [1, 0.8, 1]),
          ]),
        ),
        o.t(t0),
        { outline: !1 },
      ),
    ),
    M.add(
      t(
        e('dmSB|clTassel', () => g([0, -0.31, 0], [0, -1, 0], 0.16, 0.05, 6)),
        o.t(j0),
        { outline: m },
      ),
    ),
    p.add(
      t(
        an(
          'dmSB|clWraps',
          u,
          [
            [
              [1.2, 0.46],
              [0.4, 0.33],
              [-0.4, 0.18],
              [-1.15, 0.06],
            ],
            [
              [-1.2, 0.46],
              [-0.4, 0.33],
              [0.4, 0.18],
              [1.15, 0.06],
            ],
          ],
          0.06,
        ),
        o.t(F0),
        { outline: !1 },
      ),
    ),
    p.add(
      t(T0(0.29 * u, 0.05, 5, 22, 10), o.t(t0), { pos: [0, 0.03, 0], rot: [r / 2, 0, 0], scale: [1, j, 1] }),
    ),
    un(p, o, P0(u, 0, 0.3, 0.045), 1),
    p.add(
      t(U0(0.17, 0.05, !1, V, 16), H, {
        outline: m,
        pos: [0, 0.45, 0],
        rot: [0.15, 0, 0],
        scale: [1, 1, 0.9],
      }),
    ),
    p.add(
      t(U0(0.175, 0.03, !1, V, 16), o.t(ht), {
        outline: !1,
        pos: [0, 0.46, 0],
        rot: [0.15, 0, 0],
        scale: [1, 1, 0.9],
      }),
    ));
  const T = A(new W());
  (T.position.set(0.1, 0.43, -0.2), p.add(T));
  const B = A(new W());
  (B.position.set(0, -0.3, 0), T.add(B));
  for (const [x, E, N] of [
    [T, 0.31, 'a'],
    [B, 0.34, 'b'],
  ])
    (x.add(t(wt('cl' + N, 0.12, E), o.t(M0, { side: c0 }), { outline: m })),
      n && x.add(t(Sn('cl' + N, 0.12, E), o.t(N === 'a' ? ht : H0), { outline: !1 })));
  for (const x of [a.elR, a.elL])
    (x.add(t(X0(0.075, 0.085, 0.11, 10), o.t(ct), { pos: [0, -0.09, 0], outline: m })),
      n &&
        x.add(
          t(T0(0.083, 0.014, 4, 12, 8), o.t(t0), { outline: !1, pos: [0, -0.04, 0], rot: [r / 2, 0, 0] }),
        ));
  (ut(a, g0, 0.09, 0.04), n && rn(a, y0, 0.075 * 1.05 * 0.9, -0.01, 0.016));
  const k = A(new W());
  (k.position.set(-0.12, 0.02, -0.25),
    v.add(k),
    k.add(t(wt('clWaist', 0.1, 0.36), o.t(y0, { side: c0 }), { outline: m })));
  const F = e('dmSB|clClaws', () =>
      c(
        [-1, 0, 1].map((x) =>
          s(yn(0.52 - Math.abs(x) * 0.06, 0.04, 0.02), [x * 0.048, -0.04, 0.02], [0, 0, x * 0.12]),
        ),
      ),
    ),
    P = e('dmSB|clKnuckle', () =>
      c([
        s(r0(0.16, 0.07, 0.11), [0, -0.05, 0.02]),
        ...(i ? [-1, 0, 1].map((x) => s(b(0.022, 6, 5), [x * 0.045, -0.05, 0.08])) : []),
      ]),
    ),
    m0 = {};
  for (const [x, E] of [
    [a.handR, 'R'],
    [a.handL, 'L'],
  ]) {
    (x.add(t(F, o.t(ct), { outline: m })), x.add(t(P, o.t(dn), { outline: m })));
    const N = new k0();
    (N.position.set(0, -0.52, 0.12), x.add(N), (m0[E] = N));
  }
  return (
    (a.anchors.weaponTip = m0.R),
    (a.anchors.clawR = m0.R),
    (a.anchors.clawL = m0.L),
    a.sec.push((x) => {
      const E = x.time + x.seed,
        N = x.run,
        n0 = o0(x, 'dash', 0.1, 0.85),
        l = o0(x, 'spin', 0.08, 0.9),
        d = x.act === 'castUp' ? 1 : 0,
        K = Math.max(N, n0, l),
        G = x.P,
        q = G[w.BX] + G[w.TX] + G[w.HX];
      (f.rotation.set(
        0.25 - q * 0.7 + K * 0.9 + Math.sin(E * 1.6) * 0.05 + Math.sin(E * 9) * 0.12 * K + d * 0.6,
        0,
        Math.sin(E * 1.2) * 0.08 + l * 0.6,
      ),
        M.rotation.set(
          0.1 + K * 0.3 + Math.sin(E * 1.6 - 0.8) * 0.08 + Math.sin(E * 11 - 1) * 0.18 * K,
          0,
          Math.sin(E * 1.4 - 1) * 0.1,
        ),
        T.rotation.set(
          0.62 - (G[w.BX] + G[w.TX]) * 0.8 + K * 1 + Math.sin(E * 1.4) * 0.06 + Math.sin(E * 8.5) * 0.12 * K,
          0.2,
          0.05 + l * 0.8,
        ),
        B.rotation.set(
          0.1 + K * 0.35 + Math.sin(E * 1.4 - 0.9) * 0.1 + Math.sin(E * 10 - 1) * 0.2 * K,
          0,
          Math.sin(E * 1.9) * 0.1,
        ),
        k.rotation.set(
          0.15 - G[w.BX] * 0.6 + K * 0.8 + Math.sin(E * 9.5) * 0.12 * K,
          0,
          Math.sin(E * 1.3) * 0.08,
        ));
    }),
    $0(a, {
      styleObj: Cn,
      radius: 0.75,
      runHz: 1.9,
      stride: 1,
      lean: 1.9,
      bob: 1.1,
      deadLift: 0.28,
      kMul: 1.4,
      rest: Gn,
      runPose: An,
      postAct: Fn,
      opts: h,
      key: 'dmSB_claw',
    })
  );
}
const zn = R({
    BX: 0.05,
    BY: -0.04,
    HX: 0.04,
    SRX: -0.35,
    SRZ: 0.38,
    ERX: -0.65,
    SLX: -0.3,
    SLZ: 0.38,
    ELX: -0.6,
    LRZ: 0.22,
    LLZ: 0.22,
    KR: 0.3,
    KL: 0.3,
    LRX: -0.15,
    LLX: -0.15,
  }),
  Nn = {
    atk: [R({ BY: -0.06 }, Ct), R({ BY: -0.1, BX: 0.3, KR: 0.45, KL: 0.55 }, At)],
    atk2: [R({ BY: -0.06 }, it(Ct)), R({ BY: -0.1, BX: 0.3, KR: 0.55, KL: 0.45 }, it(At))],
    cast: R({
      SRX: -1.55,
      SLX: -1.55,
      SRZ: -0.12,
      SLZ: -0.12,
      ERX: -0.04,
      ELX: -0.04,
      BX: 0.22,
      BF: 0.18,
      BY: -0.1,
      LRX: -0.55,
      KR: 0.65,
      LLX: 0.35,
      KL: 0.25,
      HX: -0.12,
      TY: 0,
      HY: 0,
    }),
    castUp: [
      R({
        SRX: -2.95,
        SLX: -2.95,
        SRZ: 0.32,
        SLZ: 0.32,
        ERX: -0.2,
        ELX: -0.2,
        BX: -0.16,
        HX: -0.4,
        TX: -0.05,
        BY: 0,
      }),
      R({
        SRX: -0.7,
        SLX: -0.7,
        SRZ: 0.32,
        SLZ: 0.32,
        ERX: -0.08,
        ELX: -0.08,
        BX: 0.62,
        TX: 0.12,
        BY: -0.2,
        HX: 0.12,
        KR: 1,
        KL: 1,
        LRX: -0.6,
        LLX: -0.6,
      }),
    ],
    spin: R({
      SRZ: 1.5,
      SLZ: 1.5,
      SRX: -0.15,
      SLX: 0.15,
      ERX: -0.15,
      ELX: -0.15,
      BX: 0.08,
      BY: -0.05,
      KR: 0.4,
      KL: 0.4,
    }),
    dash: R({
      BX: 0.6,
      BY: -0.12,
      BF: 0.18,
      TY: -0.5,
      HY: 0.4,
      HX: -0.4,
      SLX: 0.25,
      SLZ: 0.35,
      ELX: -1.4,
      SRX: -1.1,
      SRZ: 0.35,
      ERX: -1.2,
      LRX: -0.85,
      KR: 0.8,
      LLX: 0.65,
      KL: 0.35,
    }),
    hit: R({ BX: -0.08, HX: -0.15, TX: -0.04, SRZ: 0.5, SLZ: 0.5 }),
  },
  It = R({
    SRX: 0.35,
    SLX: 0.35,
    SRZ: 0.3,
    SLZ: 0.3,
    ERX: -1.9,
    ELX: -1.9,
    BX: -0.05,
    BY: -0.08,
    KR: 0.5,
    KL: 0.5,
    LRX: -0.2,
    LLX: -0.2,
  });
function Dn(h, n, i) {
  h.act === 'cast' && sn(n, It, It, 0, l0(0, 0.1, i) * (1 - l0(0.3, 0.4, i)));
}
function On(h) {
  const n = C.LV,
    i = 6175266,
    L = 9329200,
    X = 3115640,
    u = 2.25,
    a = 1.5,
    o = q0({
      scale: u,
      tw: a,
      top: i,
      skirt: { color: M0, bot: 0.43, len: 0.3, jag: 0.04 },
      legs: { thigh: y0, shin: F0, foot: g0, thick: 1.5 },
      arms: { upper: i, shoulder: i, forearm: dn, hand: i, cuff: kt, thick: 1.75, wide: !0 },
      face: {
        skin: i,
        eyeColor: 791570,
        iris: 8380612,
        eyeW: 0.07,
        eyeH: 0.042,
        eyeX: 0.16,
        eyeY: -0.02,
        brow: { color: I, angle: 0.12, r: 0.03, len: 0.12, dy: 0.03 },
        mouth: 'flat',
        mouthY: -0.235,
        mouthColor: 1838856,
      },
    }),
    { M: p, torso: _, head: v, rig: H } = o;
  (v.scale.setScalar(0.86),
    (v.position.y = 0.34),
    v.add(
      t(
        e('dmSB|bzBrow', () => Y0(Mt(0.05, 0.28, 8), 0, 0.07, 0, r / 2, [1, 1, 0.8])),
        p.t(i),
        { outline: !1 },
      ),
    ),
    v.add(
      t(
        e('dmSB|bzBeard', () =>
          c([
            s(b(1, 12, 8), [0, -0.29, 0.25], [0.3, 0, 0], [0.2, 0.15, 0.13]),
            ...[-1, 1].map((B) => g([B * 0.04, -0.17, 0.385], [B, -0.6, 0.1], 0.13, 0.03, 5)),
          ]),
        ),
        p.t(I),
        { outline: m },
      ),
    ),
    v.add(
      t(
        e('dmSB|bzNose', () => s(b(0.065, 10, 8), [0, -0.09, 0.4], null, [1.1, 0.85, 0.8])),
        p.t(i),
        { outline: !1 },
      ),
    ),
    v.add(
      t(
        e('dmSB|bzEarRing', () => s(a0(0.06, 0.018, 4, 12, 8), [0.41, -0.15, -0.02], [0, r / 2, 0])),
        p.t(t0),
        { outline: !1 },
      ),
    ),
    v.add(
      t(
        e('dmSB|bzVerdH', () =>
          c(
            [
              [0.2, 0.3, 0.05],
              [-0.3, -0.12, 0.035],
            ].map(([B, k, F]) => Y0(J(1, 6, 1), B, k, 0, B * 3, [F * 1.4, F, 0.02])),
          ),
        ),
        p.t(X),
        { outline: !1 },
      ),
    ),
    n &&
      v.add(
        t(
          e('dmSB|bzSheen', () => c([Y0(b(1, 8, 6), -0.12, 0.25, -0.005, 0.5, [0.11, 0.05, 0.02])])),
          p.t(L),
          { outline: !1 },
        ),
      ),
    _.add(
      t(
        e('dmSB|bzPecs', () =>
          c(
            [-1, 1].map((B) =>
              s(b(1, 12, 9), [B * 0.15, 0.32, 0.25], [0, B * 0.25, B * 0.12], [0.16, 0.12, 0.1]),
            ),
          ),
        ),
        p.t(i),
        { outline: !1 },
      ),
    ),
    _.add(
      t(
        an(
          'dmSB|bzWraps',
          a,
          [
            [
              [1.25, 0.47],
              [0.45, 0.34],
              [-0.4, 0.2],
              [-1.1, 0.08],
            ],
            [
              [-1.25, 0.47],
              [-0.45, 0.34],
              [0.4, 0.2],
              [1.1, 0.08],
            ],
            [
              [r - 1.25, 0.47],
              [r - 0.45, 0.32],
              [r + 0.4, 0.18],
              [r + 1.1, 0.08],
            ],
          ],
          0.08,
          0.02,
        ),
        p.t(F0),
        { outline: !1 },
      ),
    ),
    un(_, p, P0(a, 0, 0.275, 0.07), 1.25),
    _.add(
      t(
        e('dmSB|bzVerdT', () =>
          c(
            [[1, 0.4, 0.05], [-1.5, 0.15, 0.055], ...(n ? [[2.6, 0.3, 0.05]] : [])].map(([B, k, F]) =>
              s(J(1, 6, 1), P0(a, B, k, 0), [0, B, B], [F * 1.3, F, 0.025]),
            ),
          ),
        ),
        p.t(X),
        { outline: !1 },
      ),
    ),
    H.add(
      t(T0(0.3 * a, 0.07, 5, 24, 12), p.t(y0), { pos: [0, 0.02, 0], rot: [r / 2, 0, 0], scale: [1, j, 1] }),
    ),
    H.add(
      t(T0(0.305 * a, 0.025, 4, 24, 12), p.t(ht), {
        pos: [0, 0.03, 0],
        rot: [r / 2, 0, 0],
        scale: [1, j, 1],
      }),
    ));
  const f = A(new W());
  (f.position.set(0.32 * a, 0, 0.12),
    f.rotation.set(0, 0.9, 0),
    H.add(f),
    f.add(t(wt('bz', 0.13, 0.42), p.t(M0, { side: c0 }), { outline: m })),
    n && f.add(t(Sn('bz', 0.13, 0.42), p.t(ht), { outline: !1 })));
  for (const [B, k] of [
    [o.shR, -1],
    [o.shL, 1],
  ])
    B.add(
      t(
        e('dmSB|bzVerdS' + k, () =>
          c([
            s(J(1, 6, 1), [k * 0.08, 0.05, 0.08], [0.4, k * 0.6, 0], [0.07, 0.05, 0.02]),
            ...(n ? [s(J(1, 6, 1), [k * 0.11, -0.08, -0.05], [0, k * 1.6, 0.4], [0.05, 0.04, 0.02])] : []),
          ]),
        ),
        p.t(X),
        { outline: !1 },
      ),
    );
  for (const B of [o.elR, o.elL])
    B.add(
      t(
        e('dmSB|bzBracer', () =>
          c([
            s(a0(0.125, 0.025, 5, 16, 10), [0, -0.135, 0], [r / 2, 0, 0]),
            s(a0(0.09, 0.022, 5, 16, 10), [0, -0, 0], [r / 2, 0, 0]),
            ...(n
              ? [0, 1, 2, 3, 4, 5].map((k) =>
                  s(b(0.02, 6, 4), [Math.sin(k * 1.047) * 0.112, -0.07, Math.cos(k * 1.047) * 0.112]),
                )
              : []),
          ]),
        ),
        p.t(kt),
        { outline: !1 },
      ),
    );
  for (const B of [o.handR, o.handL]) B.children[0].scale.set(1, 1.15, 0.78);
  ut(o, g0, 0.11, 0.05);
  const M = new k0();
  (M.position.set(0, -0.12, 0.08), o.handR.add(M));
  const T = new k0();
  return (
    T.position.set(0, -0.12, 0.08),
    o.handL.add(T),
    (o.anchors.weaponTip = M),
    (o.anchors.palmL = T),
    o.sec.push((B) => {
      const k = B.time + B.seed,
        F = B.run;
      (C.palmSwell(B, o.handR, o.handL, 0.35),
        f.rotation.set(
          -0.1 - F * 0.5 + Math.sin(k * 1.5) * 0.06 + Math.sin(k * 8) * 0.1 * F - o0(B, 'dash') * 0.6,
          0.9,
          Math.sin(k * 1.2) * 0.06 + o0(B, 'spin') * 0.8,
        ));
    }),
    $0(o, {
      styleObj: Nn,
      radius: 1,
      runHz: 1.2,
      stride: 0.7,
      lean: 0.9,
      bob: 0.9,
      deadLift: 0.36,
      kMul: 0.85,
      rest: zn,
      postAct: Dn,
      opts: h,
      key: 'dmSB_bronze',
    })
  );
}
const b0 = 13029078,
  bt = 1849990,
  Vn = 9213088,
  Un = 4080203,
  In = 2368812,
  jn = R({
    SRX: -0.25,
    SRZ: 0.55,
    ERX: -0.85,
    WR: 0.12,
    SLX: -0.15,
    SLZ: 0.2,
    ELX: -0.55,
    BX: 0.02,
    HX: 0,
    LRZ: 0.08,
    LLZ: 0.08,
    LRX: -0.12,
    LLX: 0.1,
    KR: 0.15,
    KL: 0.1,
  }),
  qn = {
    atk: [R({ BY: -0.03 }, Mn), R({ BY: -0.1, KR: 0.35, KL: 0.3 }, kn)],
    atk2: [En, wn],
    cast: R({
      SRX: -1.5,
      SRZ: 0.1,
      ERX: -0.15,
      WR: 1.5,
      SLX: -1.3,
      SLZ: -0.25,
      ELX: -0.6,
      TY: 0.45,
      HY: -0.4,
      BX: 0.2,
      BF: 0.15,
      BY: -0.1,
      LRX: -0.65,
      KR: 0.7,
      LLX: 0.45,
      KL: 0.2,
    }),
    castUp: [R({ WR: -0.5 }, Zn), Hn],
    spin: R({
      SRZ: 1.45,
      SLZ: 1.2,
      SRX: -0.1,
      SLX: 0.2,
      ERX: -0.05,
      ELX: -0.3,
      WR: 1.57,
      BX: 0.1,
      BY: -0.05,
      KR: 0.35,
      KL: 0.35,
      LRZ: 0.15,
      LLZ: 0.15,
    }),
    dash: R({
      BX: 0.6,
      BY: -0.12,
      BF: 0.2,
      HX: -0.5,
      TX: 0.05,
      SRX: -1.35,
      SRZ: 0.15,
      ERX: -0.1,
      WR: 1.55,
      SLX: 0.7,
      SLZ: 0.4,
      ELX: -0.2,
      LRX: -0.9,
      KR: 0.75,
      LLX: 0.85,
      KL: 0.35,
    }),
    hit: R({
      BX: -0.25,
      BY: -0.04,
      HX: -0.3,
      TX: -0.12,
      SRZ: 0.5,
      SLZ: 0.6,
      SRX: -0.4,
      SLX: -0.5,
      ERX: -1.1,
      ELX: -0.9,
    }),
  },
  $n = R({ SRX: -0.6, SRZ: 0.25, ERX: -0.5, WR: 1 });
function Jn(h) {
  const n = C.LV,
    i = n === 2,
    L = 15977904,
    X = 1.6,
    u = 1.12,
    a = q0({
      scale: X,
      tw: u,
      top: b0,
      skirt: { color: bt, bot: 0.44, len: 0.34, jag: 0 },
      legs: { thigh: bt, shin: g0, foot: g0, thick: 1.1 },
      arms: { upper: bt, shoulder: b0, forearm: b0, hand: Ft, cuff: t0, thick: 1.2 },
      face: {
        skin: L,
        eyeColor: 1709088,
        iris: 3231866,
        eyeW: 0.066,
        eyeH: 0.082,
        eyeX: 0.155,
        eyeY: -0.03,
        lashes: !0,
        brow: { color: I, angle: 0.28, r: 0.015, len: 0.085, dy: 0.04 },
        mouth: 'flat',
        mouthY: -0.2,
        mouthColor: 11548746,
      },
    }),
    { M: o, torso: p, head: _, rig: v, tw: H } = a;
  p.add(
    t(
      e('dmSB|gnLace', () =>
        c(
          [0.1, 0.19, 0.37, 0.43].map((l) =>
            s(Rn(dt(l, u) + 0.004, 0.014, B0(22, 10, 14)), [0, l, 0], null, [1, 1, j]),
          ),
        ),
      ),
      o.t(at),
      { outline: !1 },
    ),
  );
  const f = dt(0.28, u) * j;
  (p.add(
    t(
      e('dmSB|gnBoss', () => s(X0(0.12, 0.12, 0.035, 18), [0, 0.28, f + 0.02], [r / 2, 0, 0])),
      o.t(b0),
      { outline: m },
    ),
  ),
    p.add(
      t(
        e('dmSB|gnBlossom', () =>
          c(
            [0, 1, 2, 3, 4].map((l) => {
              const d = (l / 5) * V + r / 2;
              return s(
                J(1, 8, 2),
                [Math.cos(d) * 0.055, 0.28 + Math.sin(d) * 0.055, f + 0.045],
                [r / 2, 0, d],
                [0.05, 0.02, 0.04],
              );
            }),
          ),
        ),
        o.t(Dt),
        { outline: !1 },
      ),
    ),
    p.add(
      t(
        e('dmSB|gnBlossomC', () => s(b(0.028, 8, 6), [0, 0.28, f + 0.06])),
        o.t($),
        { outline: !1 },
      ),
    ),
    v.add(
      t(gn(0.29 * u, 0.39 * u, 0.2, 0, 18), o.t(b0, { side: c0 }), {
        outline: m,
        pos: [0, 0.06, 0],
        scale: [1, 1, j],
      }),
    ),
    n &&
      v.add(
        t(
          e('dmSB|gnTassetLace', () =>
            c(
              [-0.03, -0.1].map((l) =>
                s(a0(0.3 * u + 0.035 + -l * 0.4, 0.016, 4, 22, 10), [0, l, 0], [r / 2, 0, 0], [1, j, 1]),
              ),
            ),
          ),
          o.t(at),
          { outline: !1 },
        ),
      ),
    p.add(
      t(T0(0.3 * u, 0.045, 5, 24, 12), o.t(Ft), { pos: [0, 0.02, 0], rot: [r / 2, 0, 0], scale: [1, j, 1] }),
    ),
    n &&
      p.add(
        t(
          e('dmSB|gnPlaques', () =>
            c([-0.7, -0.25, 0.25, 0.7].map((l) => s(r0(0.06, 0.065, 0.02), P0(u, l, 0.02, 0.05), [0, l, 0]))),
          ),
          o.t($),
          { outline: !1 },
        ),
      ));
  for (const [l, d] of [
    [a.shR, -1],
    [a.shL, 1],
  ])
    (l.add(
      t(C.pauldronGeo(), o.t(b0), { pos: [d * 0.03, 0, 0], rot: [0, 0, -d * 0.4], scale: 1.25, outline: m }),
    ),
      n &&
        l.add(
          t(
            e('dmSB|gnPauldronLace', () => s(a0(0.15, 0.014, 4, 16, 8), [0, -0.005, 0], [r / 2, 0, 0])),
            o.t(at),
            { outline: !1, pos: [d * 0.03, 0, 0], rot: [0, 0, -d * 0.4], scale: 1.25 },
          ),
        ));
  (ut(a, g0, 0.09, 0.042),
    bn(a, {
      color: H0,
      lining: t0,
      trim: n ? Tn : void 0,
      trimT: 0.04,
      y: 0.45,
      rT: 0.2,
      rM: 0.34,
      rB: 0.5,
      L1: 0.38,
      L2: 0.34,
      arc: r * 0.74,
    }));
  const M = A(new W());
  (_.add(M),
    M.add(
      t(
        e('dmSB|gnBowl', () =>
          s(I0(0.47, 24, 10, 0, V, 0, r * 0.46, 10, 3, 14, 5), [0, 0, -0.01], [-0.12, 0, 0], [1, 0.98, 1]),
        ),
        o.t(b0),
        { outline: Z0 },
      ),
    ),
    M.add(
      t(
        e('dmSB|gnBrowBand', () =>
          s(a0(0.465, 0.03, 5, 24, 12), [0, 0.06, -0.01], [r / 2 - 0.12, 0, 0], [1, 1, 1]),
        ),
        o.t($),
        { outline: !1 },
      ),
    ),
    M.add(
      t(
        e('dmSB|gnSpike', () =>
          c([g([0, 0.44, -0.05], [0, 1, -0.1], 0.3, 0.06, 7), s(b(0.06, 8, 6), [0, 0.47, -0.05])]),
        ),
        o.t($),
        { outline: m },
      ),
    ));
  const T = A(new W());
  (T.position.set(0, 0.68, -0.08),
    M.add(T),
    T.add(
      t(
        e('dmSB|gnPlume', () => {
          const l = [],
            d = n ? 7 : 4;
          for (let K = 0; K < d; K++) {
            const G = -r * 0.55 + (K / (d - 1)) * r * 1.1;
            l.push(
              g(
                [Math.sin(G) * 0.03, 0, Math.cos(G) * 0.03 - 0.02],
                [Math.sin(G) * 0.55, -0.55, -0.85 + Math.cos(G) * 0.25],
                0.48 + (K % 2) * 0.1,
                0.055,
                5,
              ),
            );
          }
          return c(l);
        }),
        o.t(H0),
        { outline: m },
      ),
    ),
    M.add(
      t(
        e('dmSB|gnAventail', () => {
          const l = lt(
            [
              [0.48, -0.38],
              [0.48, -0.2],
              [0.468, 0.1],
            ],
            B0(18, 7, 10),
            r - r * 0.7,
            r * 1.4,
          );
          return (l.scale(1, 1, 0.98), l);
        }),
        o.t(b0, { side: c0 }),
        { outline: m },
      ),
    ),
    n &&
      M.add(
        t(
          e('dmSB|gnAventailLace', () =>
            c(
              [-0.13, -0.27].map((l) =>
                s(
                  lt(
                    [
                      [0.474, l - 0.014],
                      [0.482, l],
                      [0.474, l + 0.014],
                    ],
                    B0(18, 6, 10),
                    r - r * 0.68,
                    r * 1.36,
                  ),
                  [0, 0, 0],
                  null,
                  [1, 1, 0.98],
                ),
              ),
            ),
          ),
          o.t(at),
          { outline: !1 },
        ),
      ),
    M.add(
      t(
        e('dmSB|gnMask', () =>
          s(
            I0(0.462, 20, 10, r * 0.06, r * 0.88, r * 0.36, r * 0.52, 8, 3, 12, 5),
            [0, 0, 0],
            null,
            [1, 0.93, 0.98],
          ),
        ),
        o.t(Vn, i ? { side: c0 } : void 0),
        { outline: m },
      ),
    ),
    M.add(
      t(
        e('dmSB|gnMaskRelief', () =>
          c([
            ...[-1, 1].flatMap((l) => [
              g([l * 0.03, -0.155, 0.45], [l * 1, -0.45, 0.05], 0.2, 0.035, 5),
              Y0(r0(0.13, 0.035, 0.03), l * 0.15, 0.085, 0.045, l * 0.3),
            ]),
            Y0(r0(0.045, 0.16, 0.04), 0, -0.02, 0.05, 0),
          ]),
        ),
        o.t(Un),
        { outline: !1 },
      ),
    ),
    M.add(
      t(
        ln(
          'gnSlits',
          [
            [-0.15, -0, 0.11, 0.03, -0.15],
            [0.15, -0, 0.11, 0.03, 0.15],
          ],
          null,
          0.046,
        ),
        C0(657934),
        { outline: !1 },
      ),
    ));
  const B = A(new W());
  (_.add(B),
    B.add(t(C.hairCapGeo(0.4, 0.45, 0.5), o.t(I), { outline: Z0 })),
    B.add(
      t(
        e('dmSB|gnLocks', () =>
          c(
            [-1, 1].map((l) =>
              s(Gt('gnLock', 0.36, 0.07, 0.05, 0.6), [l * 0.36, 0.05, 0.1], [0.1, 0, l * 0.12]),
            ),
          ),
        ),
        o.t(I),
        { outline: m },
      ),
    ),
    n &&
      B.add(
        t(
          e('dmSB|gnFringe', () =>
            c(
              [-0.15, 0, 0.14].map((l, d) =>
                g(Qn(l, 0.3, 0.02), [l * 0.8 - 0.05 + d * 0.05, -1, 0.35], 0.18, 0.07, 5),
              ),
            ),
          ),
          o.t(I),
          { outline: !1 },
        ),
      ));
  const k = [];
  let F = B;
  for (let l = 0; l < 3; l++) {
    const d = A(new W());
    (d.position.set(0, l ? -0.3 : 0.05, l ? 0 : -0.3),
      F.add(d),
      k.push(d),
      (F = d),
      d.add(
        t(
          e('dmSB|gnFall' + l, () =>
            s(Gt('gnFall' + l, 0.32, 0.34 - l * 0.05, 0.3 - l * 0.06, 0.32), [0, 0, 0]),
          ),
          o.t(I),
          { outline: m },
        ),
      ));
  }
  const P = new W();
  (a.handR.add(P),
    (a.weaponR = P),
    P.add(
      t(
        e('dmSB|gnPole', () => c([s(X0(0.028, 0.03, 1.9, 8), [0, 0.32, 0])])),
        o.t(In),
        { outline: m },
      ),
    ),
    P.add(
      t(
        e('dmSB|gnFit', () =>
          c([
            s(X0(0.042, 0.042, 0.06, 8), [0, 1.26, 0]),
            s(X0(0.036, 0.036, 0.05, 8), [0, -0.5, 0]),
            g([0, -0.6, 0], [0, -1, 0], 0.13, 0.035, 6),
          ]),
        ),
        o.t(b0),
        { outline: !1 },
      ),
    ));
  const m0 = [
    [0, -0.045],
    ...A0([0.05, -0.05], [0.4, -0.08], [0.62, 0.02], 5).slice(0),
    ...A0([0.6, 0.06], [0.42, 0.24], [0.06, 0.12], 5),
    [0, 0.07],
  ];
  (P.add(t(Et('gnGlaive', m0, 0.026, 1.28), o.t(ct), { outline: m })),
    n &&
      P.add(
        t(
          Et(
            'gnGlaiveEdge',
            [
              [0.08, 0.1],
              ...A0([0.1, 0.12], [0.4, 0.21], [0.57, 0.06], 4),
              [0.55, 0.04],
              ...A0([0.55, 0.04], [0.4, 0.16], [0.1, 0.085], 4),
            ],
            0.03,
            1.28,
          ),
          o.t(10475760),
          { outline: !1 },
        ),
      ),
    P.add(
      t(
        e('dmSB|gnTuft', () =>
          c(
            [0, 1, 2, 3, 4, 5].slice(0, n ? 6 : 4).map((l) => {
              const d = (l / (n ? 6 : 4)) * V;
              return g(
                [Math.sin(d) * 0.03, 1.24, Math.cos(d) * 0.03],
                [Math.sin(d) * 0.35, -1, Math.cos(d) * 0.35],
                0.22,
                0.04,
                5,
              );
            }),
          ),
        ),
        o.t(H0),
        { outline: m },
      ),
    ));
  const x = A(new W());
  (x.position.set(0, 1.2, 0.04),
    P.add(x),
    x.add(
      t(
        e('dmSB|gnTassel', () =>
          c([
            d0([0, 0, 0], [0, -0.14, 0], 0.008, 4),
            s(b(0.035, 8, 6), [0, -0.15, 0]),
            g([0, -0.17, 0], [0, -1, 0], 0.16, 0.045, 6),
          ]),
        ),
        o.t(Dt),
        { outline: m },
      ),
    ));
  const E = new k0();
  (E.position.set(0, 1.9, 0.02), P.add(E), (a.anchors.weaponTip = E));
  const N = { on: !0 };
  ((a.preBake = () => {
    (M.scale.setScalar(1), B.scale.setScalar(1));
  }),
    a.sec.push((l) => {
      const d = l.time + l.seed,
        K = l.run,
        G = l.P;
      (M.scale.setScalar(N.on ? 1 : 0), B.scale.setScalar(N.on ? 0 : 1));
      const q = o0(l, 'dash', 0.1, 0.85),
        h0 = o0(l, 'spin', 0.08, 0.92),
        u0 = l.act === 'castUp' ? L0(0, 0.2, Ht(l)) : 0,
        D = Math.max(K, q, h0 * 1.1),
        v0 = G[w.BX] + G[w.TX] + G[w.HX];
      (k[0].rotation.set(
        0.15 - v0 * 0.85 + D * 1.05 + Math.sin(d * 1.5) * 0.05 + Math.sin(d * 8.5) * 0.12 * D + u0 * 0.3,
        0,
        Math.sin(d * 1.1) * 0.06 + h0 * 0.9,
      ),
        k[1].rotation.set(
          0.05 + D * 0.25 + Math.sin(d * 1.5 - 0.7) * 0.06 + Math.sin(d * 10 - 1) * 0.2 * D,
          0,
          Math.sin(d * 1.3 - 0.7) * 0.08 + h0 * 0.3,
        ),
        k[2].rotation.set(
          0.05 + D * 0.2 + Math.sin(d * 1.5 - 1.4) * 0.08 + Math.sin(d * 12 - 2) * 0.25 * D,
          0,
          Math.sin(d * 1.6 - 1.4) * 0.1,
        ),
        T.rotation.set(
          -0.1 + D * 0.5 - G[w.BX] * 0.4 + Math.sin(d * 9) * 0.08 * D,
          0,
          Math.sin(d * 1.3) * 0.08 + h0 * 0.5,
        ),
        x.rotation.set(Math.sin(d * 2.2) * 0.15 + K * 0.4, 0, Math.sin(d * 1.7) * 0.15));
    }));
  const n0 = $0(a, {
    styleObj: qn,
    radius: 0.85,
    holdR: !0,
    runHz: 1.7,
    stride: 0.9,
    lean: 1.3,
    bob: 1,
    deadLift: 0.3,
    kMul: 1.15,
    rest: jn,
    runPose: $n,
    deadKeys: R({ WR: 0.4 }, on),
    opts: h,
    key: 'dmSB_general',
  });
  return (
    (n0.setHelm = (l) => {
      N.on = l !== !1;
    }),
    n0
  );
}
function Qn(h, n, i) {
  return C.headPt(h, n, i);
}
const _0 = 2047130,
  jt = 13010264,
  ot = 8358556,
  t1 = 5660782,
  n1 = 14212580,
  e1 = 2433567,
  qt = 1446930,
  st = 11736875,
  a1 = 2894376,
  o1 = 9185818,
  G0 = 1.3,
  s1 = 1 * G0,
  i1 = R({ SRX: -0.45, SRZ: 0.5, ERX: -0.9, WR: 0.12, SLX: -0.75, SLZ: 0.05, ELX: -1.05, HX: 0.02 }),
  d1 = {
    atk: [
      R({ SRX: -2.75, SRZ: 0.6, ERX: -0.55, WR: -0.5, TY: -0.5, HY: 0.35, BX: -0.1 }),
      R({ SRX: -0.85, SRZ: -0.25, ERX: -0.1, WR: 2.2, TY: 0.5, HY: -0.35, BX: 0.22, BZ: 0.1 }),
    ],
    atk2: [
      R({ SRX: -1.45, SRZ: -0.65, ERX: -1.3, WR: 1.6, TY: -0.7, HY: 0.45 }),
      R({ SRX: -1.45, SRZ: 1.3, ERX: -0.1, WR: 1.6, TY: 0.6, HY: -0.3, BX: 0.1 }),
    ],
    cast: R({
      SRX: -1.55,
      SRZ: 0.05,
      ERX: -0.05,
      WR: 1.5,
      TY: 0.3,
      HY: -0.3,
      HX: -0.1,
      SLX: -0.4,
      SLZ: 0.3,
      ELX: -1,
      BX: 0.05,
    }),
    castUp: [
      R({
        SRX: -3.05,
        SRZ: 0.15,
        ERX: -0.08,
        WR: 0,
        HX: -0.4,
        BX: -0.05,
        TX: -0.06,
        SLX: -0.9,
        SLZ: 0.25,
        ELX: -0.9,
      }),
      R({
        SRX: -1.35,
        SRZ: 0.05,
        ERX: -0.05,
        WR: 1.8,
        HX: 0.05,
        BX: 0.25,
        TX: 0.1,
        SLX: -0.6,
        SLZ: 0.2,
        ELX: -1,
      }),
    ],
    spin: R({
      SRZ: 1.45,
      SRX: -0.2,
      ERX: -0.05,
      WR: 1.57,
      SLZ: 0.5,
      SLX: -0.5,
      ELX: -0.9,
      BZ: -0.12,
      TY: 0.25,
      HY: 0.2,
    }),
    dash: R({
      BX: 0.32,
      TX: 0.1,
      HX: -0.4,
      SRX: -1.5,
      SRZ: 0.12,
      ERX: -0.08,
      WR: 1.55,
      SLX: -1,
      SLZ: 0.1,
      ELX: -0.75,
    }),
    hit: R({
      BX: -0.22,
      HX: -0.3,
      TX: -0.1,
      SRZ: 0.65,
      SLZ: 0.5,
      SRX: -0.6,
      SLX: -0.7,
      ERX: -1.1,
      ELX: -1.1,
    }),
  },
  Zt = { LRX: -0.62, LLX: -0.62, LRZ: 0.92, LLZ: 0.92, KR: 0.95, KL: 0.95 },
  l1 = R(
    {
      ...Zt,
      BX: 0.35,
      TX: 0.25,
      HX: 0.45,
      HY: 0.3,
      SRX: 0.2,
      SLX: -0.3,
      SRZ: 1,
      SLZ: 0.9,
      ERX: -0.35,
      ELX: -0.4,
      WR: 0.6,
    },
    on,
  );
function c1(h) {
  const n = C.LV,
    i = n === 2,
    L = 1.8,
    X = 1.4,
    u = q0({
      scale: L,
      tw: X,
      top: _0,
      skirt: { color: _0, bot: 0.42, len: 0.26, jag: 0 },
      arms: { upper: _0, shoulder: _0, forearm: _0, hand: jt, cuff: gt, thick: 1.55 },
      face: {
        skin: jt,
        eyeColor: 1444356,
        iris: 16752672,
        eyeW: 0.064,
        eyeH: 0.062,
        eyeX: 0.16,
        eyeY: -0.015,
        brow: { color: I, angle: 0.42, r: 0.03, len: 0.12, dy: 0.03 },
        mouth: 'frown',
        mouthY: -0.22,
      },
    }),
    { M: a, torso: o, head: p, rig: _, spinG: v } = u,
    H = A(new W());
  (v.add(H), H.add(_));
  const f = new W();
  (f.scale.setScalar(G0), H.add(f), u.skirt.scale.set(1.05, 1, j * 0.72));
  const M = a.t(e1),
    T = a.t(qt);
  (p.add(
    t(
      e('dmSB|khMoustache', () =>
        c(
          [-1, 1].flatMap((S) => [
            g([S * 0.03, -0.14, 0.405], [S * 1, -0.5, 0.15], 0.14, 0.035, 6),
            g([S * 0.14, -0.19, 0.37], [S * 0.15, -1, 0.1], 0.2, 0.026, 5),
          ]),
        ),
      ),
      a.t(I),
      { outline: m },
    ),
  ),
    p.add(
      t(
        e('dmSB|khBeard', () => g([0, -0.29, 0.31], [0, -1, 0.35], 0.16, 0.06, 6)),
        a.t(I),
        { outline: m },
      ),
    ),
    p.add(
      t(
        e('dmSB|khNose', () => s(b(0.06, 10, 8), [0, -0.075, 0.405], null, [1.1, 0.85, 0.8])),
        a.t(11563080),
        { outline: !1 },
      ),
    ),
    p.add(
      t(
        e('dmSB|khBraids', () =>
          c(
            [-1, 1].flatMap((S) =>
              rt(
                [
                  [S * 0.38, -0.05, -0.12],
                  [S * 0.42, -0.25, -0.1],
                  [S * 0.36, -0.42, -0.04],
                ],
                0.05,
                0.04,
                i ? 7 : n ? 4 : 2,
              ),
            ),
          ),
        ),
        a.t(I),
        { outline: m },
      ),
    ),
    p.add(
      t(U0(0.42, 0.085, !0, V, 24), a.t(gt), {
        outline: m,
        pos: [0, 0.14, -0.02],
        rot: [-0.18, 0, 0],
        scale: [1, 1, 0.97],
      }),
    ));
  const B = new W();
  (B.position.set(0, 0.16, -0.03),
    (B.rotation.x = -0.18),
    p.add(B),
    B.add(
      t(
        e('dmSB|khCrown', () =>
          lt(
            [
              [0.4, 0],
              [0.4, 0.1],
              [0.35, 0.26],
              [0.25, 0.39],
              [0.11, 0.47],
              [0, 0.49],
            ],
            B0(20, 7, 11),
          ),
        ),
        a.t(st),
        { outline: Z0 },
      ),
    ),
    n &&
      B.add(
        t(
          e('dmSB|khCrownRibs', () =>
            c(
              [0, 1, 2, 3, 4, 5, 6, 7].slice(0, i ? 8 : 4).map((S) => {
                const Z = (S / (i ? 8 : 4)) * V;
                return d0(
                  [Math.sin(Z) * 0.405, 0.1, Math.cos(Z) * 0.405],
                  [Math.sin(Z) * 0.12, 0.47, Math.cos(Z) * 0.12],
                  0.018,
                  4,
                );
              }),
            ),
          ),
          a.t($),
          { outline: !1 },
        ),
      ),
    B.add(
      t(
        e('dmSB|khFinial', () =>
          c([
            s(b(0.07, 10, 8), [0, 0.51, 0]),
            g([0, 0.55, 0], [0, 1, 0], 0.16, 0.04, 6),
            s(a0(0.39, 0.03, 4, 24, 10), [0, 0.1, 0], [r / 2, 0, 0]),
          ]),
        ),
        a.t($),
        { outline: m },
      ),
    ),
    n &&
      B.add(
        t(
          e('dmSB|khCrownGem', () => s(J(0.06, 6, 2), [0, 0.22, 0.375], [r / 2 - 0.3, 0, 0], [1, 1.2, 0.5])),
          a.t(t0),
          { outline: !1 },
        ),
      ));
  const k = A(new W());
  (k.position.set(0, 0.62, 0),
    B.add(k),
    k.add(
      t(
        e('dmSB|khPlume', () =>
          c([
            g([0, 0, 0], [0, 1, -0.35], 0.32, 0.07, 6),
            g([0, 0, 0], [0.3, 0.8, -0.5], 0.26, 0.055, 5),
            g([0, 0, 0], [-0.3, 0.8, -0.5], 0.26, 0.055, 5),
          ]),
        ),
        a.t(16734750),
        { outline: m },
      ),
    ),
    o.add(
      t(
        en(
          'dmSB|khLapel',
          X,
          [
            [
              [0.05, 0.47],
              [-0.35, 0.42],
              [-0.75, 0.33],
              [-1.05, 0.24],
              [-1.25, 0.1],
            ],
          ],
          0.075,
        ),
        a.t($),
        { outline: !1 },
      ),
    ),
    o.add(
      t(T0(0.3 * X, 0.065, 5, 24, 12), a.t(st), { pos: [0, 0.03, 0], rot: [r / 2, 0, 0], scale: [1, j, 1] }),
    ),
    n &&
      o.add(
        t(
          e('dmSB|khPlaques', () =>
            c([-0.5, 0, 0.5].map((S) => s(r0(0.09, 0.09, 0.025), P0(X, S, 0.03, 0.07), [0, S, 0]))),
          ),
          a.t($),
          { outline: !1 },
        ),
      ),
    _.add(
      t(U0(0.42 * X, 0.045, !0, V, 24), a.t(gt), {
        outline: m,
        pos: [0, -0.21, 0],
        scale: [1.05, 1, j * 0.72],
      }),
    ),
    C.wCapelet(u, ot, { rT: 0.17, rB: 0.44, h: 0.22, y: 0.5, jag: 0.05, sz: 0.88 }));
  const F = new W();
  (F.position.set(0.07, 0.07, 0),
    F.rotation.set(-0.1, 0.25, -0.35),
    F.scale.setScalar(1.3),
    u.shL.add(F),
    F.add(
      t(
        e('dmSB|khWolfHead', () =>
          c([
            s(b(0.15, 12, 9), [0, 0, 0], null, [1, 0.85, 1.05]),
            d0([0, -0.02, 0.06], [0, -0.06, 0.27], 0.09, 8, 0.05),
          ]),
        ),
        a.t(ot),
        { outline: m },
      ),
    ),
    F.add(
      t(
        e('dmSB|khWolfEars', () =>
          c([-1, 1].map((S) => g([S * 0.08, 0.1, -0.02], [S * 0.35, 1, -0.15], 0.13, 0.05, 5))),
        ),
        a.t(t1),
        { outline: m },
      ),
    ),
    n &&
      F.add(
        t(
          e('dmSB|khWolfMuz', () =>
            c([s(b(0.06, 8, 6), [0, -0.09, 0.2], null, [1, 0.6, 1.2]), s(b(0.032, 6, 5), [0, -0.05, 0.29])]),
          ),
          a.t(n1),
          { outline: !1 },
        ),
      ),
    n &&
      F.add(
        t(
          e('dmSB|khWolfEyes', () =>
            c([-1, 1].map((S) => s(b(0.022, 6, 5), [S * 0.075, 0.03, 0.12], null, [1, 0.6, 0.6]))),
          ),
          pn(1.6, 0.6, 0.1),
          { outline: !1 },
        ),
      ),
    n &&
      o.add(
        t(
          e('dmSB|khPaws', () =>
            c([-1, 1].map((S) => g([S * 0.18, 0.44, 0.22], [S * 0.15, -1, 0.35], 0.24, 0.05, 6))),
          ),
          a.t(ot),
          { outline: m },
        ),
      ));
  for (const [S, Z] of [
    [u.hipR, u.kneeR],
    [u.hipL, u.kneeL],
  ])
    (S.add(t(Mt(0.1, 0.08, 8), a.t(_0), { pos: [0, -0.07, 0] })),
      Z.add(
        t(
          e('dmSB|khBoot', () =>
            c([s(Mt(0.085, 0.07, 8), [0, -0.06, 0]), g([0, -0.13, 0.05], [0, 0.4, 1], 0.13, 0.06, 6)]),
          ),
          a.t(qt),
          { outline: m },
        ),
      ));
  const P = new W();
  (u.handR.add(P), (u.weaponR = P));
  const m0 = [
    [0, -0.04],
    ...A0([0.05, -0.045], [0.6, -0.06], [1.02, 0.12], 6),
    ...A0([0.98, 0.15], [0.55, 0.13], [0.05, 0.05], 6),
    [0, 0.04],
  ];
  (P.add(t(Et('khSabre', m0, 0.03, 0.12), a.t(ct), { outline: m })),
    P.add(
      t(
        e('dmSB|khHilt', () =>
          c([s(X0(0.032, 0.032, 0.2, 7), [0, 0, 0]), s(r0(0.06, 0.04, 0.2), [0, 0.11, 0])]),
        ),
        a.t($),
        { outline: m },
      ),
    ),
    P.add(
      t(
        e('dmSB|khPommel', () =>
          c([
            s(b(0.06, 8, 6), [0, -0.12, 0]),
            g([0, -0.13, 0.03], [0, -0.3, 1], 0.08, 0.035, 5),
            g([0.025, -0.08, -0.01], [0.3, 1, -0.3], 0.05, 0.02, 4),
            g([-0.025, -0.08, -0.01], [-0.3, 1, -0.3], 0.05, 0.02, 4),
          ]),
        ),
        a.t(ot),
        { outline: !1 },
      ),
    ));
  const x = new k0();
  (x.position.set(0, 1.12, 0.12),
    P.add(x),
    (u.anchors.weaponTip = x),
    u.handL.add(
      t(
        e('dmSB|khRein', () => d0([0, -0.02, 0.04], [0, -0.1, 0.35], 0.016, 4)),
        a.t(g0),
        { outline: !1 },
      ),
    ),
    f.add(
      t(
        e('dmSB|hsBody', () =>
          c([
            s(b(1, 20, 14), [0, 0.72, -0.02], null, [0.34, 0.31, 0.6]),
            s(b(1, 16, 12), [0, 0.76, 0.36], null, [0.31, 0.3, 0.3]),
            s(b(1, 16, 12), [0, 0.79, -0.4], null, [0.33, 0.29, 0.31]),
          ]),
        ),
        M,
        { outline: Z0 },
      ),
    ),
    f.add(
      t(
        e('dmSB|hsBarding', () =>
          s(I0(1, 22, 10, 0, V, r * 0.3, r * 0.42, 9, 3, 13, 4), [0, 0.74, -0.02], null, [0.375, 0.34, 0.68]),
        ),
        a.t(st, i ? { side: c0 } : void 0),
        { outline: m },
      ),
    ),
    f.add(
      t(
        e('dmSB|hsBardHem', () =>
          s(
            a0(1, 0.035, 4, 26, 12),
            [0, 0.74 + Math.cos(r * 0.72) * 0.34, -0.02],
            [r / 2, 0, 0],
            [0.375 * Math.sin(r * 0.72) + 0.005, 0.68 * Math.sin(r * 0.72) + 0.005, 1],
          ),
        ),
        a.t($),
        { outline: !1 },
      ),
    ),
    n &&
      f.add(
        t(
          e('dmSB|hsBardStuds', () =>
            c(
              [-1, 1].flatMap((S) =>
                [-0.35, 0, 0.35].slice(0, i ? 3 : 2).map((Z, Y) => {
                  const s0 = r * 0.5;
                  return s(
                    J(0.04, 6, 1),
                    [S * 0.39 * Math.sin(s0), 0.74 - 0.05 * (Y % 2), Z],
                    [0, 0, r / 2],
                    [1, 1, 1],
                  );
                }),
              ),
            ),
          ),
          a.t($),
          { outline: !1 },
        ),
      ),
    n &&
      f.add(
        t(
          e('dmSB|hsSaddleCloth', () =>
            s(I0(1, 18, 4, 0, V, 0, r * 0.27, 7, 2, 9, 2), [0, 0.725, -0.04], null, [0.4, 0.33, 0.5]),
          ),
          a.t(H0, { side: c0 }),
          { outline: m },
        ),
      ),
    f.add(
      t(
        e('dmSB|hsSaddle', () =>
          c([
            s(r0(0.36, 0.17, 0.07), [0, 1.08, -0.33], [-0.2, 0, 0]),
            s(r0(0.22, 0.12, 0.07), [0, 1.03, 0.3], [0.25, 0, 0]),
          ]),
        ),
        a.t(o1),
        { outline: m },
      ),
    ));
  const E = A(new W());
  (E.position.set(0, 0.86, 0.45),
    f.add(E),
    E.add(
      t(
        e('dmSB|hsNeck', () =>
          c([d0([0, -0.08, -0.04], [0, 0.36, 0.22], 0.21, 12, 0.15), s(b(0.2, 12, 9), [0, -0.06, -0.04])]),
        ),
        M,
        { outline: Z0 },
      ),
    ),
    E.add(
      t(
        e('dmSB|hsCollar', () =>
          s(a0(0.2, 0.04, 5, 16, 10), [0, 0.04, 0.03], [r / 2 - 0.55, 0, 0], [1, 1.1, 1]),
        ),
        a.t(st),
        { outline: !1 },
      ),
    ));
  const N = A(new W());
  (N.position.set(0, 0.02, 0.2),
    E.add(N),
    N.add(
      t(
        cn(
          'hsRib',
          [
            [-0.09, 0, 0.22, 0.04, 0, 0.15],
            [0, 0.02, 0.26, 0.04, 0, 0],
            [0.09, 0, 0.22, 0.04, 0, -0.15],
          ].slice(0, n ? 3 : 2),
        ),
        a.t(t0, i ? { side: c0 } : void 0),
        { outline: !1 },
      ),
    ));
  const n0 = A(new W());
  (n0.position.set(0, 0, -0.1),
    E.add(n0),
    n0.add(
      t(
        e('dmSB|hsMane', () => {
          const S = [],
            Z = n ? 7 : 4;
          for (let Y = 0; Y < Z; Y++) {
            const s0 = Y / (Z - 1),
              z = 0.02 + s0 * 0.42,
              f0 = -0.06 + s0 * 0.28;
            if ((S.push(g([0, z, f0], [0, 0.35 - s0 * 0.2, -1], 0.26 + (Y % 2) * 0.06, 0.09, 5)), n))
              for (const e0 of [-1, 1])
                Y % 2 === 0 && S.push(g([e0 * 0.05, z - 0.03, f0], [e0 * 0.6, -0.1, -0.8], 0.2, 0.06, 5));
          }
          return c(S);
        }),
        T,
        { outline: m },
      ),
    ));
  const l = A(new W());
  (l.position.set(0, 0.42, 0.25),
    E.add(l),
    l.add(
      t(
        e('dmSB|hsHead', () =>
          c([
            s(b(1, 16, 12), [0, 0, 0], null, [0.17, 0.18, 0.2]),
            d0([0, -0.03, 0.06], [0, -0.17, 0.34], 0.155, 12, 0.12),
            s(b(1, 14, 10), [0, -0.18, 0.35], null, [0.125, 0.11, 0.115]),
          ]),
        ),
        M,
        { outline: Z0 },
      ),
    ),
    l.add(
      t(
        e('dmSB|hsEars', () =>
          c([-1, 1].map((S) => g([S * 0.08, 0.14, -0.05], [S * 0.25, 1, 0.1], 0.13, 0.045, 5))),
        ),
        M,
        { outline: m },
      ),
    ),
    l.add(
      t(
        e('dmSB|hsForelock', () =>
          c([
            g([0, 0.15, 0], [0, 0.4, 1], 0.22, 0.07, 5),
            g([0.04, 0.15, -0.02], [0.4, 0.2, 1], 0.18, 0.05, 5),
          ]),
        ),
        T,
        { outline: !1 },
      ),
    ),
    n &&
      l.add(
        t(
          e('dmSB|hsNostrils', () =>
            c([-1, 1].map((S) => s(b(0.022, 6, 5), [S * 0.06, -0.15, 0.455], null, [1, 1.3, 0.6]))),
          ),
          C0(657414),
          { outline: !1 },
        ),
      ),
    l.add(
      t(
        e('dmSB|hsChamfron', () =>
          c(
            [d0([0, 0.1, 0.12], [0, -0.07, 0.36], 0.09, 8, 0.07), s(b(0.09, 8, 6), [0, 0.1, 0.12])].map((S) =>
              S.scale(1, 1, 1),
            ),
          )
            .translate(0, 0.035, 0.012)
            .scale(1, 1, 1),
        ),
        a.t($),
        { outline: m },
      ),
    ),
    l.add(
      t(
        e('dmSB|hsChamfronTas', () =>
          c([
            g([0, 0.19, 0.12], [0, 1, 0.3], 0.12, 0.03, 5),
            g([0, 0.28, 0.15], [0, -1, 0.6], 0.14, 0.05, 6),
          ]),
        ),
        a.t(j0),
        { outline: !1 },
      ),
    ),
    n &&
      l.add(
        t(
          e('dmSB|hsBridle', () =>
            c([
              s(a0(0.13, 0.016, 4, 14, 8), [0, -0.12, 0.25], [r / 2 + 0.45, 0, 0], [1.05, 1, 1]),
              ...[-1, 1].map((S) => d0([S * 0.15, 0.06, 0], [S * 0.13, -0.15, 0.27], 0.014, 4)),
            ]),
          ),
          a.t(g0),
          { outline: !1 },
        ),
      ),
    n &&
      l.add(
        t(
          e('dmSB|hsBit', () =>
            c([-1, 1].map((S) => s(a0(0.035, 0.01, 4, 8, 6), [S * 0.125, -0.21, 0.3], [0, r / 2, 0]))),
          ),
          a.t($),
          { outline: !1 },
        ),
      ));
  for (const S of [-1, 1]) {
    const Z = new W();
    (Z.position.set(S * 0.15, 0.04, 0.07),
      Z.rotation.set(0, S * 1.15, 0),
      l.add(Z),
      i
        ? Z.add(t(b(1, 10, 8), C0(854022), { outline: !1, scale: [0.045, 0.05, 0.02] }))
        : Z.add(t($t(), C0(854022), { outline: !1, pos: [0, 0, 0.01], scale: [0.045, 0.05, 1] })),
      Z.add(
        t(C.LV === 2 ? b(1, 6, 5) : $t(), C0(16777215), {
          outline: !1,
          pos: [-0.012, 0.018, 0.016],
          scale: [0.013, 0.013, C.LV === 2 ? 0.006 : 1],
        }),
      ));
  }
  const d = new k0();
  (d.position.set(0, -0.2, 0.46), l.add(d));
  const K = {},
    G = (S, Z, Y, s0, z) => {
      const f0 = A(new W());
      (f0.position.set(Z, Y, s0), f.add(f0));
      const e0 = A(new W());
      (e0.position.set(0, -0.31, z ? -0.02 : 0),
        f0.add(e0),
        f0.add(
          t(
            e('dmSB|hsUp' + (z ? 'H' : 'F'), () =>
              c(
                z
                  ? [
                      s(b(1, 12, 9), [0, -0.02, -0.02], null, [0.14, 0.2, 0.17]),
                      d0([0, -0.06, -0.03], [0, -0.32, -0.02], 0.1, 8, 0.07),
                    ]
                  : [
                      s(b(1, 12, 9), [0, -0.02, 0], null, [0.13, 0.18, 0.14]),
                      d0([0, -0.06, 0], [0, -0.32, 0], 0.095, 8, 0.07),
                    ],
              ),
            ),
            M,
            { outline: m },
          ),
        ),
        e0.add(
          t(
            e('dmSB|hsLo', () =>
              c([
                d0([0, 0.04, 0], [0, -0.22, 0], 0.066, 7, 0.058),
                ...(i ? [s(b(0.07, 8, 6), [0, 0, 0])] : []),
              ]),
            ),
            M,
            { outline: m },
          ),
        ),
        i &&
          e0.add(
            t(
              e('dmSB|hsFetlock', () =>
                c([
                  s(b(1, 10, 6), [0, -0.21, -0.01], null, [0.095, 0.075, 0.1]),
                  ...(i ? [g([0, -0.2, -0.04], [0, -0.6, -1], 0.1, 0.05, 5)] : []),
                ]),
              ),
              T,
              { outline: !1 },
            ),
          ),
        e0.add(
          t(
            e('dmSB|hsHoof', () => s(X0(0.07, 0.085, 0.08, 9), [0, -0.27, 0.01])),
            a.t(a1),
            { outline: m },
          ),
        ),
        (K[S] = { up: f0, lo: e0 }));
    };
  (G('FR', -0.17, 0.62, 0.36, !1),
    G('FL', 0.17, 0.62, 0.36, !1),
    G('BR', -0.17, 0.64, -0.4, !0),
    G('BL', 0.17, 0.64, -0.4, !0));
  const q = A(new W());
  (q.position.set(0, 0.9, -0.68), f.add(q));
  const h0 = A(new W());
  (h0.position.set(0, -0.25, 0),
    q.add(h0),
    q.add(
      t(
        e('dmSB|hsTail1', () =>
          c([d0([0, 0.03, 0], [0, -0.27, 0], 0.06, 7, 0.1), s(b(0.065, 8, 6), [0, 0.02, 0])]),
        ),
        T,
        { outline: m },
      ),
    ),
    q.add(
      t(
        e('dmSB|hsTailTie', () => s(a0(0.07, 0.022, 4, 10, 8), [0, -0.04, 0], [r / 2, 0, 0])),
        a.t(t0),
        { outline: !1 },
      ),
    ),
    h0.add(
      t(
        e('dmSB|hsTail2', () =>
          c([
            g([0, 0.02, 0], [0, -1, 0], 0.42, 0.11, 7),
            ...(n
              ? [
                  g([0.03, -0.05, 0], [0.25, -1, 0], 0.36, 0.07, 5),
                  g([-0.03, -0.05, 0], [-0.25, -1, 0], 0.34, 0.07, 5),
                ]
              : []),
          ]),
        ),
        T,
        { outline: m },
      ),
    ));
  const u0 = A(new W());
  (u0.position.set(0, 0.98, -0.58), f.add(u0));
  const D = 1.85;
  (u0.add(
    t(
      e('dmSB|tugPole', () => s(X0(0.03, 0.035, D, 7), [0, D / 2, 0])),
      a.t(g0),
      { outline: m },
    ),
  ),
    u0.add(
      t(
        e('dmSB|tugGold', () =>
          c([
            s(X0(0.16, 0.16, 0.035, 14), [0, D - 0.02, 0]),
            s(b(0.06, 8, 6), [0, D + 0.04, 0]),
            g([0, D + 0.08, 0], [0, 1, 0], 0.32, 0.055, 6),
            ...(n
              ? [
                  g([0.05, D + 0.06, 0], [0.55, 1, 0], 0.18, 0.03, 4),
                  g([-0.05, D + 0.06, 0], [-0.55, 1, 0], 0.18, 0.03, 4),
                  s(X0(0.045, 0.045, 0.05, 7), [0, 0.6, 0]),
                  s(X0(0.045, 0.045, 0.05, 7), [0, 1.3, 0]),
                ]
              : []),
          ]),
        ),
        a.t($),
        { outline: m },
      ),
    ));
  const v0 = A(new W());
  (v0.position.set(0, D - 0.04, 0),
    u0.add(v0),
    v0.add(
      t(
        e('dmSB|tugTails', () =>
          c(
            [0, 1, 2, 3, 4, 5, 6, 7, 8]
              .map((S) => {
                const Z = (S / 9) * V,
                  Y = 0.12;
                return g(
                  [Math.sin(Z) * Y, 0, Math.cos(Z) * Y],
                  [Math.sin(Z) * 0.22, -1, Math.cos(Z) * 0.22],
                  0.62 + (S % 3) * 0.06,
                  0.07,
                  n ? 6 : 4,
                );
              })
              .map((S) => (S.rotateX(0), S)),
          ),
        ),
        a.t(H0),
        { outline: m },
      ),
    ));
  const St = new k0();
  (St.position.set(0, D + 0.4, 0), u0.add(St), (u.anchors.banner = St), (u.anchors.mount = d));
  const Lt = { pitch: 0 },
    Xt = ['FR', 'FL', 'BR', 'BL'],
    Yt = { BR: 0, BL: 0.55, FR: 2.25, FL: 2.8 },
    y = {
      pitch: 0,
      bob: 0,
      roll: 0,
      z: 0,
      nx: 0,
      ny: 0,
      up: { FR: 0, FL: 0, BR: 0, BL: 0 },
      lo: { FR: 0, FL: 0, BR: 0, BL: 0 },
    },
    J0 = { up: { FR: 0, FL: 0, BR: 0, BL: 0 }, lo: { FR: 0, FL: 0, BR: 0, BL: 0 } };
  u.sec.push((S, Z) => {
    const Y = S.time + S.seed,
      s0 = S.run,
      z = Ht(S),
      f0 = S.runPh,
      e0 = o0(S, 'attack', 0.1, 0.7) + o0(S, 'attack2', 0.1, 0.7),
      mt = o0(S, 'cast', 0.12, 0.9),
      E0 = o0(S, 'spin', 0.08, 0.92),
      x0 = o0(S, 'dash', 0.1, 0.88),
      Q0 = S.act === 'hit' ? (z < 0.2 ? L0(0, 0.2, z) : 1 - L0(0.2, 1, z)) : 0,
      W0 = S.act === 'castUp' ? L0(0, 0.18, z) * (1 - L0(0.72, 0.82, z)) : 0,
      tt = S.act === 'castUp' ? L0(0.74, 0.8, z) * (1 - L0(0.88, 1, z)) : 0,
      w0 = S.deadAmt,
      Q = Math.max(s0, x0),
      K0 = x0 > s0 ? Y * V * 2.6 : f0,
      Xn = U(0.85, 1, x0);
    let z0 = 0,
      nt = 0,
      Tt = 0,
      xt = 0,
      N0 = 0,
      D0 = 0;
    for (const O of Xt) {
      const p0 = O[0] === 'B',
        Bt = K0 + Yt[O];
      let i0 = -Math.sin(Bt) * Xn * (p0 ? 0.85 : 1),
        S0 = p0 ? -Math.max(0, Math.cos(Bt)) * 1 : Math.max(0, -Math.cos(Bt)) * 1.35,
        et = 0,
        V0 = 0;
      (O === 'BL' && (V0 = -0.35 * L0(0.6, 0.9, Math.sin(Y * 0.37) * 0.5 + 0.5)),
        O === 'FR' &&
          ((et = -0.55 * mt * Math.max(0, Math.sin(z * V * 3))),
          (V0 = 1.2 * mt * Math.max(0, Math.sin(z * V * 3)))),
        O === 'FL' && ((et = -0.3 * e0 * Math.sin(z * r)), (V0 = 0.6 * e0 * Math.sin(z * r))));
      const Wt = Math.sin(Y * 22 + Yt[O] * 1.7);
      ((et += E0 * Wt * 0.35),
        (V0 += E0 * Math.max(0, Wt) * (p0 ? -0.5 : 0.8)),
        (i0 = U(et, i0, Q)),
        (S0 = U(V0, S0, Q)),
        p0
          ? ((i0 = U(i0, 0.55, W0)), (S0 = U(S0, -0.35, W0)))
          : ((i0 = U(i0, -1.1, W0)), (S0 = U(S0, 1.7, W0))),
        p0 || ((i0 = U(i0, -0.25, tt)), (S0 = U(S0, 0.2, tt))),
        (i0 += Q0 * (p0 ? -0.15 : 0.2)),
        (i0 = U(i0, p0 ? -0.35 : -0.55, w0)),
        (S0 = U(S0, p0 ? -0.2 : 0.9, w0)),
        (J0.up[O] = i0),
        (J0.lo[O] = S0));
    }
    ((z0 = Math.sin(K0 + 1.2) * 0.14 * Q - x0 * 0.04),
      (nt = Math.max(0, Math.sin(K0 * 1 + 0.9)) * 0.09 * Q + Math.sin(Y * 2.6) * 0.006 * (1 - Q) - x0 * 0.03),
      (N0 = (-Math.sin(K0 + 0.3) * 0.12 + 0.12) * Q + Math.sin(Y * 0.6) * 0.05 * (1 - Q) + x0 * 0.25),
      (D0 = Math.sin(Y * 0.31) * 0.18 * (1 - Q) * (1 - E0)),
      (N0 += -0.35 * e0 * Math.sin(z * r) + 0.25 * mt - 0.3 * Q0 - 0.6 * W0 + 0.3 * tt),
      (D0 += 0.45 * E0),
      (Tt = -0.13 * E0),
      (z0 += -0.08 * Q0),
      (xt = -0.05 * Q0 + x0 * 0.05));
    const mn = -0.55 * W0 + 0.06 * tt;
    ((N0 = U(N0, 0.55, w0)), (D0 = U(D0, 0.3, w0)), (z0 = U(z0, 0, w0)), (nt = U(nt, -0.06, w0)));
    const O0 = Z > 0 ? 1 - Math.exp(-14 * Z) : 1,
      ft = Z > 0 ? 1 - Math.exp(-22 * Z) : 1;
    ((y.pitch += (z0 + mn - y.pitch) * O0),
      (y.bob += (nt - y.bob) * ft),
      (y.roll += (Tt - y.roll) * O0),
      (y.z += (xt - y.z) * O0),
      (y.nx += (N0 - y.nx) * O0),
      (y.ny += (D0 - y.ny) * O0));
    for (const O of Xt) ((y.up[O] += (J0.up[O] - y.up[O]) * ft), (y.lo[O] += (J0.lo[O] - y.lo[O]) * ft));
    const Rt = y.pitch < 0 ? -0.42 * G0 : 0,
      pt = y.pitch < 0 ? 0 : 0.7 * G0,
      Kt = Math.cos(y.pitch),
      yt = Math.sin(y.pitch);
    (H.rotation.set(y.pitch, 0, y.roll),
      H.position.set(0, pt - (pt * Kt - Rt * yt) + y.bob * G0, Rt - (pt * yt + Rt * Kt) + y.z * G0));
    for (const O of Xt) {
      const p0 = O[0] === 'B';
      ((K[O].up.rotation.x = y.up[O] - (p0 ? y.pitch * 0.9 : 0)), (K[O].lo.rotation.x = y.lo[O]));
    }
    (E.rotation.set(y.nx, y.ny, 0), l.rotation.set(-y.nx * 0.35 + 0.08, y.ny * 0.4, 0));
    const R0 = Math.max(Q, E0 * 0.8);
    n0.rotation.set(-R0 * 0.25 + Math.sin(Y * 9) * 0.06 * R0, 0, Math.sin(Y * 1.3) * 0.05);
    const vt = Math.max(0, Math.sin(Y * 0.9)) ** 6;
    (q.rotation.set(
      0.35 + R0 * 0.95 - y.pitch * 0.5 + Math.sin(K0) * 0.12 * Q + 0.4 * w0,
      Math.sin(Y * 7) * 0.35 * vt * (1 - Q),
      Math.sin(Y * 2.3) * 0.05 + E0 * 0.6,
    ),
      h0.rotation.set(
        0.1 + R0 * 0.35 + Math.sin(K0 - 1) * 0.18 * Q,
        0,
        Math.sin(Y * 7 - 1) * 0.3 * vt * (1 - Q),
      ),
      N.rotation.set(-0.1 - R0 * 0.7 + Math.sin(Y * 10) * 0.12 * R0, 0, Math.sin(Y * 1.4) * 0.08),
      u0.rotation.set(-0.06 - R0 * 0.06 + Math.sin(K0) * 0.025 * Q + 0.3 * w0, 0, Math.sin(Y * 0.8) * 0.015),
      v0.rotation.set(
        Math.sin(Y * 1.4) * 0.05 + R0 * 0.45 + Math.sin(Y * 9) * 0.06 * R0,
        0,
        Math.sin(Y * 1.1) * 0.05 + E0 * 0.45,
      ),
      k.rotation.set(-0.2 - R0 * 0.35, 0, Math.sin(Y * 1.5) * 0.08),
      (Lt.pitch = y.pitch));
  });
  const Ln = (S, Z) => {
    for (const z in Zt) Z[w[z]] = Zt[z];
    const Y = S.run,
      s0 = Math.sin(S.runPh + 0.9);
    ((Z[w.BYAW] = 0),
      (Z[w.BZ] = 0),
      (Z[w.BY] = Y * (0.05 + Math.max(0, s0) * 0.035)),
      (Z[w.BX] = Y * 0.22 - Lt.pitch * 0.6),
      (Z[w.HX] -= Y * 0.15));
  };
  return $0(u, {
    styleObj: d1,
    radius: 1.6,
    holdR: !0,
    holdL: !0,
    postAct: (S, Z) => {
      S.act === 'castUp' && (Z[w.BX] -= Lt.pitch * 0.8);
    },
    runHz: 1.45,
    stride: 0,
    lean: 0,
    bob: 0,
    deadLift: 0.42,
    deadAxis: 'z',
    deadRot: r * 0.47,
    pelvisY: s1,
    kMul: 1,
    rest: i1,
    deadKeys: l1,
    preAct: Ln,
    opts: h,
    key: 'dmSB_khan',
  });
}
function $t() {
  return C.circleG(1, 12);
}
const r1 = { champion: hn, claw: Pn, bronze: On, general: Jn, khan: c1 };
function x1(h, n = {}) {
  const i = r1[h] || hn;
  return (fn(n), i(n));
}
export { T1 as NOTES, H1 as STYLE, Y1 as WHO, x1 as make };
