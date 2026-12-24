import {
  G as n0,
  as as f0,
  D as et,
  T as ee,
  X as ne,
  ad as ae,
  c as Lt,
  i as Rt,
  E as St,
  e as oe,
  P as Ct,
  b as mt,
  V as K0,
  k as se,
  l as bt,
} from './three.module-DmVVhVvg.js';
import { K as l0 } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    begin: ie,
    buildBiped: W0,
    finish: U0,
    geo: n,
    merged: m,
    xf: s,
    part: t,
    sph: D,
    cyl: h0,
    capsule: O0,
    boxG: I,
    coneG: je,
    coneAt: Q,
    rodBetween: J0,
    ringG: At,
    torusRaw: V,
    gem: N0,
    sg: $,
    sphPart: Dt,
    revolve: y0,
    K: M,
    mirror: G0,
    basic: S0,
    basicHDR: L0,
    J: s0,
    outlineThin: Z,
    outlineMed: T0,
    onSurf: V0,
    onTorso: Qe,
    torsoR: d0,
    skirtGeo: $e,
    hornGeo: I0,
    hairSheetGeo: st,
    hairCapGeo: it,
    hangDown: le,
    palmSwell: de,
    wCloak: re,
    crossCollar: Ft,
    torsoBandGeo: Ot,
    torsoStripGeo: ce,
    pauldronGeo: ue,
    CI: z,
    TORSO_SZ: J,
    HEAD_R: D0,
    HIT: Nt,
    SPIN: Je,
    PALM_W: wt,
    PALM_S: Et,
    BL_W: he,
    BL_S: Le,
    BL2_W: fe,
    BL2_S: pe,
    BL_UP: Xe,
    BL_SLAM: ge,
  } = l0,
  f = Math.PI,
  Y0 = f * 2,
  kt = 0.92,
  w0 = 0.96,
  t1 = {
    id: 'ink',
    letter: 'A',
    name: { en: 'The Ink Demons', vi: 'Mặc Ma' },
    pitch: {
      en: 'The demons of a wuxia demon cult: almost human, beautiful and wrong. Bone-pale skin marked with brushed ink, long hair, slender horns and eyes that glow gold or red, dressed in moonlit white, silver, indigo and violet with a stroke of cinnabar; they menace by stillness and speed.',
      vi: 'Lũ ma đầu của một tà giáo giang hồ: gần như người, đẹp mà sai lệch. Da trắng như xương điểm những nét mực vẩy bút, tóc dài, sừng mảnh, mắt rực vàng hay đỏ, khoác sắc trăng bạc, trắng ngà, chàm và tím, điểm một nét son; đáng sợ ở sự tĩnh lặng và tốc độ.',
    },
  },
  e1 = ['ogre', 'needle', 'bell', 'general', 'fist'],
  n1 = {
    ogre: {
      en: 'Thiết Tý Dạ Xoa, the Iron-Armed Yaksha: a squat ash-white giant with a white mane, one long bone horn and red eyes, thorned vines of ink crawling over his bare chest. Both forearms are sheathed in huge silver-steel gauntlets banded with cinnabar lacquer and gold studs, bigger than his head.',
      vi: 'Thiết Tý Dạ Xoa: gã khổng lồ thấp đậm da trắng tro, bờm tóc trắng, một chiếc sừng xương dài và đôi mắt đỏ, những dây gai bằng mực bò khắp ngực trần. Hai cẳng tay bọc trong đôi bao tay thép bạc khổng lồ đai sơn son, đinh vàng, to hơn cả cái đầu.',
    },
    needle: {
      en: "Châm La Sát, the Needle Rakshasi: a slender demoness in bone-white and violet with knee-long violet-black hair, two swept bone horns, gold slit eyes and ink clouds on her cheeks. Three long steel needles between the fingers of each hand trail gold threads; her long sleeves and hair stream when she darts. A small jade bell on a cinnabar cord marks her as the Bell Demon's partner.",
      vi: 'Châm La Sát: nữ quỷ mảnh mai vận trắng ngà và tím, tóc tím đen dài tới gối, đôi sừng xương vuốt ngược, mắt vàng con ngươi dọc, má điểm vân mây bằng mực. Mỗi bàn tay kẹp ba cây kim thép dài giữa các ngón, kéo theo sợi chỉ vàng; tay áo dài và mái tóc tung bay khi ả lao đi. Chiếc chuông ngọc nhỏ trên dây son cho biết ả là bạn đồng hành của Đồng Chung Quỷ.',
    },
    bell: {
      en: 'Đồng Chung Quỷ, the Bronze-Bell Demon: a huge, slow demon with a shaven head written over in broken seal script, a cinnabar seal on the brow and calm gold eyes, in a silver-grey robe. On his back, roped with cinnabar cord, a great cracked temple bell of verdigris jade with a pale-gold rim, the crack burning gold. He fights with open palms.',
      vi: 'Đồng Chung Quỷ: con quỷ khổng lồ chậm chạp, đầu cạo trọc phủ kín triện văn đứt gãy, giữa trán đóng một ấn son, đôi mắt vàng tĩnh lặng, khoác áo bào xám bạc. Sau lưng, buộc bằng dây son, là quả đại hồng chung xanh gỉ ngọc bích vành vàng nhạt, vết nứt rực ánh vàng. Hắn đánh bằng đôi bàn tay mở.',
    },
    general: {
      en: 'Huyết Giáp Ma Tướng, the Blood-Armour Demon General: blood-red lacquered armour edged in silver, a silver-grey cloak, a long halberd with a crescent blade, and a horned helmet with a bone-white demon mask. Struck bare, he is an ash-pale demon with gold eyes, ink tears curling down his cheeks and long indigo-black hair flying.',
      vi: 'Huyết Giáp Ma Tướng: giáp sơn mài đỏ máu viền bạc, áo choàng xám bạc, cây kích dài lưỡi trăng khuyết, mũ trụ có sừng cùng mặt nạ quỷ trắng xương. Khi giáp bị đánh vỡ, lộ ra con quỷ da tro nhợt, mắt vàng, những giọt lệ mực cuộn xuống gò má và mái tóc dài đen chàm tung bay.',
    },
    fist: {
      en: 'Tu La Quyền Vương, the Asura Fist King: tall, lean and still, long silver-white hair, two swept ink-black horns and a burning third eye framed by a cinnabar flame. A violet cloth over one shoulder, a cinnabar sash, indigo trousers, fists bound in cinnabar and shins in white. In his true form four arms of light open behind him, burning with the element he holds.',
      vi: 'Tu La Quyền Vương: cao, gầy, tĩnh lặng, tóc dài trắng bạc, đôi sừng đen mực vuốt ngược và con mắt thứ ba rực cháy trong ngọn lửa son. Tấm vải tím vắt một bên vai, đai son, quần chàm, hai nắm đấm quấn vải son và ống chân quấn trắng. Khi hiện chân thân, bốn cánh tay ánh sáng xoè ra sau lưng, rực theo nguyên tố hắn đang nắm giữ.',
    },
  },
  M0 = 2367548,
  H0 = 1183260,
  p0 = 13120811,
  Re = 9314850,
  Se = 14833482,
  C0 = 14463567,
  ht = 15783562,
  o0 = 15657180,
  Bt = 11844811,
  tt = 14936304,
  me = 8028822,
  A0 = 3095420,
  nt = 2041686,
  x0 = 5531308,
  F0 = 7097506,
  Vt = 4600174,
  Zt = 10389196,
  Mt = 5217926,
  be = 9425078,
  Ae = 2312768,
  xt = 6275744,
  P0 = [2.3, 1.55, 0.35],
  we = [2.6, 0.32, 0.18],
  R0 = (g, e, d) => {
    const r = d <= g ? 0 : d >= e ? 1 : (d - g) / (e - g);
    return r * r * (3 - 2 * r);
  },
  at = (g, e, d = 0.12, r = 0.85) =>
    g.act === e ? R0(0, d, g.actT / g.actDur) * (1 - R0(r, 1, g.actT / g.actDur)) : 0;
function q0(g) {
  let e = g.run;
  if (g.act === 'dash' || g.act === 'spin') {
    const d = g.actT / g.actDur;
    e = Math.max(e, R0(0, 0.15, d) * (1 - R0(0.8, 1, d)));
  }
  return e;
}
function v0(g, e, d, r, S) {
  const H = [];
  let y = g;
  for (let A = 0; A < d; A++) {
    const L = s0(new n0());
    (A === 0 ? L.position.set(e[0], e[1], e[2]) : (L.position.y = -r[A - 1]),
      y.add(L),
      S(L, A),
      H.push(L),
      (y = L));
  }
  return H;
}
function _0(g, e, d, r, S, H, y, A = 0, L = 1) {
  const a = y.time + y.seed;
  le(g[0], e, d, r, S);
  for (let p = 1; p < g.length; p++)
    g[p].rotation.set(
      H * p * 0.5 + Math.sin(a * 2.3 - p * 0.9 + A) * 0.12 * L,
      0,
      Math.sin(a * 1.7 - p * 0.8 + A) * 0.1 * L,
    );
}
function i0(g, e, d, r = 0, S = 0, H = null, y = null) {
  const A = new f0();
  return (
    y ? V0(A, e, d, r, S, y[0], y[1], y[2]) : V0(A, e, d, r, S),
    H && A.scale.set(H[0], H[1], H[2]),
    A.updateMatrix(),
    g.clone().applyMatrix4(A.matrix)
  );
}
function Pt(g, e, d, r, S) {
  return n('iA|ink|' + g, () => {
    const H = [],
      y = [],
      A = [],
      L = new K0(),
      a = new K0(),
      p = new K0(),
      c = new K0(),
      X = new K0(),
      T = new K0(),
      K = (C, O) => {
        const N = O * (C.length - 1),
          k = Math.min(C.length - 2, Math.floor(N)),
          w = N - k;
        return [C[k][0] + (C[k + 1][0] - C[k][0]) * w, C[k][1] + (C[k + 1][1] - C[k][1]) * w];
      },
      P = (C, O, N) => {
        const k = e(O) + S;
        return N.set(Math.sin(C) * k, O, Math.cos(C) * k * d);
      };
    for (const C of r) {
      const O = C.p,
        N = Math.max(1, Math.round($(3, 1, 2) * (O.length - 1))),
        k = H.length / 3;
      for (let w = 0; w <= N; w++) {
        const x = w / N,
          [a0, v] = K(O, x);
        (P(a0, v, L), a.set(Math.sin(a0), 0, Math.cos(a0) / d).normalize());
        const [U, R] = K(O, Math.max(0, x - 0.5 / N)),
          [o, u] = K(O, Math.min(1, x + 0.5 / N));
        if (
          (p.subVectors(P(o, u, T), P(U, R, X)).normalize(),
          c
            .crossVectors(a, p)
            .normalize()
            .multiplyScalar((C.w[0] + (C.w[1] - C.w[0]) * x) / 2),
          H.push(L.x - c.x, L.y - c.y, L.z - c.z, L.x + c.x, L.y + c.y, L.z + c.z),
          y.push(a.x, a.y, a.z, a.x, a.y, a.z),
          w)
        ) {
          const h = k + w * 2;
          A.push(h - 2, h, h - 1, h - 1, h, h + 1);
        }
      }
    }
    const t0 = new se();
    return (
      t0.setAttribute('position', new bt(H, 3)),
      t0.setAttribute('normal', new bt(y, 3)),
      t0.setIndex(A),
      t0
    );
  });
}
const Wt = (g, e, d, r = 0.011) => Pt('t|' + g + '|' + e, (S) => d0(S, e), J, d, r),
  Ut = (g, e, d) => Pt('l|' + g + '|' + e, () => e, 1, d, 0.005);
function E0(g, e, d = null, r = 0.008, S = !1) {
  return n('iA|hink|' + g, () => {
    const H = [];
    for (const A of e) {
      const L = A.p,
        a = L.length - 1;
      for (let p = 0; p < a; p++) {
        const [c, X] = L[p],
          [T, K] = L[p + 1],
          P = A.w[0] + (A.w[1] - A.w[0]) * ((p + 0.5) / a);
        H.push(
          i0(
            new Ct(Math.hypot(T - c, K - X) + P * 0.55, P),
            (c + T) / 2,
            (X + K) / 2,
            r,
            Math.atan2(K - X, T - c),
            null,
            d,
          ),
        );
      }
    }
    const y = m(H);
    return S ? y.rotateY(f) : y;
  });
}
const ot = (g) =>
  l0.LV === 2 || g.length <= 3 ? g : g.filter((e, d) => d === 0 || d === g.length - 1 || d % 2 === 0);
function z0(g, e) {
  const d = [];
  for (const r of [-1, 1]) {
    const S = new n0();
    (e.abc
      ? V0(S, r * e.x, e.y, e.lift ?? -0.006, r * (e.roll || 0), e.abc[0], e.abc[1], e.abc[2])
      : V0(S, r * e.x, e.y, e.lift ?? -0.006, r * (e.roll || 0)),
      S.add(t(D(1, 10, 7), S0(e.socket ?? H0), { outline: !1, scale: [e.w * 1.32, e.h * 1.5, 0.03] })),
      S.add(t(D(1, 10, 7), e.glow, { outline: !1, cast: !1, pos: [0, 0, 0.012], scale: [e.w, e.h, 0.03] })),
      e.slit &&
        S.add(
          t(D(1, 8, 6), S0(1444364), {
            outline: !1,
            pos: [0, 0, 0.026],
            scale: [e.w * 0.2, e.h * 0.9, 0.016],
          }),
        ),
      g.add(S),
      d.push(S));
  }
  return d;
}
function Ee(g, e) {
  const d = g.group.children.find((a) => a.isMesh && a.userData.chibiKind === 'unlit');
  let r = null;
  const S = e.map(() => []);
  if (d) {
    ((d.geometry = d.geometry.clone()), (r = d.geometry.attributes.color));
    for (let a = 0; a < r.count; a++)
      for (let p = 0; p < e.length; p++) {
        const c = e[p].rgb;
        if (
          Math.abs(r.getX(a) - c[0]) < 0.002 &&
          Math.abs(r.getY(a) - c[1]) < 0.002 &&
          Math.abs(r.getZ(a) - c[2]) < 0.002
        ) {
          S[p].push(a);
          break;
        }
      }
  }
  const H = new mt(),
    y = new mt();
  let A = 1;
  const L = () => {
    if (r) {
      for (let a = 0; a < e.length; a++) {
        const { gain: p, add: c, mul: X } = e[a];
        (y.copy(H),
          X && ((y.r *= X[0]), (y.g *= X[1]), (y.b *= X[2])),
          y.multiplyScalar(p * A).addScalar(c * A));
        for (const T of S[a]) r.setXYZ(T, y.r, y.g, y.b);
      }
      r.needsUpdate = !0;
    }
  };
  return {
    set(a) {
      (H.set(a), L());
    },
    dim(a) {
      ((A = a), L());
    },
    dispose() {
      d && d.geometry.dispose();
    },
  };
}
const ke = M({
    BX: 0.16,
    BY: -0.07,
    HX: -0.16,
    TX: 0.06,
    SRX: -0.32,
    SRZ: 0.7,
    ERX: -0.8,
    SLX: -0.32,
    SLZ: 0.7,
    ELX: -0.8,
    LRZ: 0.32,
    LLZ: 0.32,
    LRX: -0.26,
    LLX: -0.26,
    KR: 0.52,
    KL: 0.52,
  }),
  yt = M({
    SRX: -2.45,
    SRZ: 0.95,
    ERX: -1.45,
    TY: -0.6,
    HY: 0.38,
    SLX: -0.75,
    SLZ: 0.55,
    ELX: -1.05,
    BX: 0.02,
    BY: -0.05,
  }),
  Tt = M({
    SRX: -1.25,
    SRZ: -0.15,
    ERX: -0.3,
    TY: 0.6,
    HY: -0.38,
    BX: 0.42,
    BF: 0.18,
    BY: -0.13,
    SLX: -0.3,
    SLZ: 0.75,
    ELX: -1.1,
    LRX: -0.62,
    KR: 0.85,
    LLX: 0.05,
    KL: 0.38,
  }),
  Be = {
    atk: [yt, Tt],
    atk2: [G0(yt), G0(Tt)],
    cast: M({
      SRX: -1.05,
      SLX: -1.05,
      SRZ: 0.22,
      SLZ: 0.22,
      ERX: -0.15,
      ELX: -0.15,
      BX: 0.62,
      BY: -0.2,
      TX: 0.16,
      HX: -0.22,
      LRZ: 0.42,
      LLZ: 0.42,
      LRX: -0.62,
      LLX: -0.62,
      KR: 1.02,
      KL: 1.02,
    }),
    castUp: [
      M({
        SRX: -2.95,
        SLX: -2.95,
        SRZ: 0.14,
        SLZ: 0.14,
        ERX: -0.65,
        ELX: -0.65,
        HX: -0.42,
        BX: -0.2,
        TX: -0.08,
        BY: 0.04,
        LRZ: 0.22,
        LLZ: 0.22,
      }),
      M({
        SRX: -0.8,
        SLX: -0.8,
        SRZ: 0.12,
        SLZ: 0.12,
        ERX: -0.1,
        ELX: -0.1,
        BX: 0.62,
        TX: 0.16,
        BY: -0.2,
        HX: -0.1,
        LRX: -0.55,
        LLX: -0.55,
        KR: 0.92,
        KL: 0.92,
        LRZ: 0.4,
        LLZ: 0.4,
      }),
    ],
    spin: M({
      SRX: -1.5,
      SRZ: 1.35,
      ERX: -0.05,
      SLX: -0.95,
      SLZ: 0.3,
      ELX: -1.5,
      TY: 0.3,
      BZ: 0.12,
      BX: 0.05,
      LRZ: 0.32,
      LLZ: 0.32,
      KR: 0.42,
      KL: 0.42,
    }),
    dash: M({
      BX: 0.8,
      BY: -0.17,
      BF: 0.22,
      TY: -0.55,
      TX: 0.1,
      HY: 0.45,
      HX: -0.62,
      SRX: 0.2,
      SRZ: 0.25,
      ERX: -1.6,
      SLX: 0.6,
      SLZ: 0.3,
      ELX: -0.7,
      LRX: -0.9,
      KR: 0.95,
      LLX: 0.8,
      KL: 0.45,
    }),
    hit: Nt,
  };
function Ze(g) {
  const e = l0.LV,
    d = e === 2,
    r = 14274776,
    S = 15262182,
    H = 15855336,
    y = 13223119,
    A = 11121346,
    L = 2.15,
    a = 1.85,
    p = [D0 * 1.08, D0 * 0.9, D0 * w0],
    c = W0({
      scale: L,
      tw: a,
      top: r,
      skirt: { color: A0, bot: 0.4, len: 0.19, jag: 0 },
      legs: { thigh: A0, shin: o0, foot: r, thick: 1.75 },
      arms: { upper: r, shoulder: r, forearm: A, hand: r, thick: 1.95, wide: !0 },
      face: { none: !0, skin: r },
      headGeo: () =>
        n('iA|ogHead', () => s(e === 0 ? new oe(D0, 10, 7) : D(D0, 28, 18), null, null, [1.08, 0.9, w0])),
    }),
    { M: X, torso: T, head: K, rig: P } = c,
    t0 = X.t(A),
    C = X.t(tt),
    O = X.t(p0),
    N = X.t(C0),
    k = X.t(o0),
    w = X.t(M0);
  ((K.position.y = 0.34),
    K.add(
      t(
        n('iA|ogJaw', () => s(D(1, 18, 12), [0, -0.2, 0.17], null, [0.33, 0.17, 0.25])),
        X.t(r),
        { outline: Z },
      ),
    ),
    K.add(
      t(
        n('iA|ogMouth', () => s(I(0.25, 0.026, 0.02), [0, -0.235, 0.415], [-0.2, 0, 0])),
        S0(H0),
        { outline: !1 },
      ),
    ),
    K.add(
      t(
        n('iA|ogTusks', () =>
          m([-1, 1].map((b) => Q([b * 0.13, -0.245, 0.37], [b * 0.2, 1, 0.35], 0.17, 0.038, 6))),
        ),
        k,
        { outline: Z },
      ),
    ),
    (c.eyes = z0(K, { abc: p, x: 0.165, y: -0.01, w: 0.072, h: 0.034, roll: 0.32, glow: L0(...we) })),
    K.add(
      t(
        E0(
          'ogBrows',
          [-1, 1].map((b) => ({
            p: [
              [b * 0.27, 0.105],
              [b * 0.17, 0.075],
              [b * 0.07, 0.04],
            ],
            w: [0.05, 0.07],
          })),
          p,
          0.01,
        ),
        w,
        { outline: !1 },
      ),
    ),
    K.add(
      t(
        E0(
          'ogThorn',
          [
            {
              p: [
                [0.05, 0.27],
                [0.15, 0.22],
                [0.27, 0.16],
                [0.33, 0.06],
                [0.31, -0.04],
                [0.26, -0.08],
              ],
              w: [0.03, 0.012],
            },
            {
              p: [
                [0.15, 0.22],
                [0.2, 0.28],
              ],
              w: [0.022, 0.003],
            },
            {
              p: [
                [0.27, 0.16],
                [0.35, 0.18],
              ],
              w: [0.022, 0.003],
            },
            {
              p: [
                [0.33, 0.06],
                [0.39, 0.03],
              ],
              w: [0.02, 0.003],
            },
            {
              p: [
                [0.31, -0.04],
                [0.24, -0.02],
              ],
              w: [0.018, 0.003],
            },
          ],
          p,
          0.008,
        ),
        w,
        { outline: !1 },
      ),
    ),
    K.add(
      t(
        n('iA|ogNose', () => s(D(0.06, 10, 8), [0, -0.075, 0.405], null, [1.35, 0.8, 0.8])),
        X.t(r),
        { outline: !1 },
      ),
    ));
  const x = [
    [0, 0.22, 0.3],
    [0, 0.37, 0.31],
    [0, 0.52, 0.26],
    [0, 0.65, 0.16],
    [0, 0.74, 0.03],
  ];
  (K.add(
    t(
      n('iA|ogHorn', () => m(I0(x.slice(0, 4), 0.085, 0.04, $(9, 4, 5)))),
      k,
      { outline: Z },
    ),
  ),
    K.add(
      t(
        n('iA|ogHornTip', () => Q([0, 0.645, 0.165], [0, 0.6, -0.8], 0.17, 0.045, 7)),
        w,
        { outline: Z },
      ),
    ),
    e &&
      K.add(
        t(
          n('iA|ogHornRing', () => s(V(0.085, 0.022, 4, 12, 8), [0, 0.3, 0.31], [f / 2 - 0.1, 0, 0])),
          O,
          { outline: !1 },
        ),
      ),
    K.add(
      t(
        n('iA|ogMane', () =>
          m([
            s(it(0.55, 0.455, 0.56), null, null, [1.08, 1, 1]),
            ...[-1, 1].flatMap((b) => [
              Q([b * 0.36, 0.12, -0.05], [b * 0.9, -0.2, -0.5], 0.3, 0.12, 6),
              Q([b * 0.38, -0.05, -0.08], [b * 0.8, -0.6, -0.4], 0.26, 0.1, 6),
            ]),
            ...(e ? [-0.25, 0, 0.25].map((b) => Q([b, 0.3, -0.18], [b * 1.5, 0.35, -1], 0.3, 0.1, 6)) : []),
          ]),
        ),
        X.t(H),
        { outline: T0 },
      ),
    ));
  const a0 = v0(K, [0, 0.12, -0.36], d ? 3 : 2, [0.2, 0.2], (b, _) => {
      (b.add(
        t(st('iA|ogTail' + _, 0.24, 0.13 - _ * 0.025, 0.1 - _ * 0.03, 0.95), X.t(_ % 2 ? y : H), {
          outline: e ? Z : !1,
        }),
      ),
        _ === 0 &&
          b.add(t(At(0.12, 0.03, 4, 12, 8), O, { pos: [0, -0.02, 0], rot: [f / 2, 0, 0], outline: !1 })));
    }),
    v = (b, _) => _.map(([q, k0]) => [b + q, k0]);
  T.add(
    t(
      Wt('ogVines', a, [
        {
          p: [
            [0.95, 0.46],
            [0.62, 0.4],
            [0.3, 0.35],
            [0.05, 0.3],
            [-0.22, 0.24],
            [-0.48, 0.17],
            [-0.7, 0.12],
            [-0.86, 0.15],
            [-0.8, 0.22],
            [-0.66, 0.21],
          ],
          w: [0.05, 0.022],
        },
        {
          p: [
            [0.3, 0.35],
            [0.4, 0.27],
            [0.48, 0.19],
            [0.44, 0.12],
            [0.36, 0.14],
          ],
          w: [0.034, 0.016],
        },
        {
          p: [
            [0.62, 0.4],
            [0.6, 0.48],
          ],
          w: [0.03, 0.003],
        },
        {
          p: [
            [0.3, 0.35],
            [0.24, 0.42],
          ],
          w: [0.028, 0.003],
        },
        {
          p: [
            [0.05, 0.3],
            [0.13, 0.23],
          ],
          w: [0.028, 0.003],
        },
        {
          p: [
            [-0.22, 0.24],
            [-0.2, 0.32],
          ],
          w: [0.028, 0.003],
        },
        {
          p: [
            [-0.48, 0.17],
            [-0.45, 0.09],
          ],
          w: [0.026, 0.003],
        },
        {
          p: [
            [0.48, 0.19],
            [0.58, 0.18],
          ],
          w: [0.024, 0.003],
        },
        {
          p: v(f, [
            [-0.95, 0.46],
            [-0.55, 0.38],
            [-0.15, 0.3],
            [0.2, 0.22],
            [0.5, 0.14],
            [0.72, 0.1],
            [0.8, 0.17],
            [0.7, 0.2],
          ]),
          w: [0.05, 0.02],
        },
        {
          p: v(f, [
            [-0.55, 0.38],
            [-0.62, 0.3],
          ]),
          w: [0.028, 0.003],
        },
        {
          p: v(f, [
            [-0.15, 0.3],
            [-0.1, 0.38],
          ]),
          w: [0.028, 0.003],
        },
        {
          p: v(f, [
            [0.2, 0.22],
            [0.14, 0.15],
          ]),
          w: [0.028, 0.003],
        },
        {
          p: v(f, [
            [0.5, 0.14],
            [0.55, 0.22],
          ]),
          w: [0.026, 0.003],
        },
      ]),
      w,
      { outline: !1 },
    ),
  );
  const U = (b) => d0(b, a) * J;
  (e &&
    T.add(
      t(
        n('iA|ogPecs', () =>
          m(
            [-1, 1].map((b) =>
              s(D(0.15, 14, 10), [b * 0.2, 0.36, U(0.36) - 0.1], [0, b * 0.3, 0], [1.2, 0.62, 0.55]),
            ),
          ),
        ),
        X.t(S),
        { outline: !1 },
      ),
    ),
    T.add(
      t(
        n('iA|ogSash', () =>
          s(V(d0(0.02, a) + 0.02, 0.055, 5, 26, 11), [0, 0.02, 0], [f / 2 + 0.06, 0, 0], [1, J, 1]),
        ),
        O,
      ),
    ));
  const R = s0(new n0());
  (R.position.set(0.22, 0, U(0) + 0.03),
    (R.rotation.y = 0.3),
    T.add(R),
    R.add(
      t(
        n('iA|ogSashTails', () =>
          m([
            s(D(0.07, 10, 8), [0, 0, 0.02], null, [1.3, 1, 0.8]),
            s(I(0.085, 0.36, 0.02), [-0.03, -0.19, 0.02], [0, 0, 0.1]),
            s(I(0.075, 0.3, 0.02), [0.05, -0.16, 0.03], [0, 0, -0.14]),
          ]),
        ),
        O,
        { outline: Z },
      ),
    ),
    e &&
      P.add(
        t(
          n('iA|ogHem', () => s(V(0.4 * a, 0.025, 4, 26, 12), [0, -0.135, 0], [f / 2, 0, 0], [1, J, 1])),
          X.t(x0),
          { outline: !1 },
        ),
      ));
  for (const b of [c.kneeR, c.kneeL])
    e && b.add(t(At(0.13, 0.026, 4, 14, 8), O, { pos: [0, 0.01, 0], rot: [f / 2, 0, 0], outline: !1 }));
  const o = n('iA|ogGauntlet', () =>
      y0(
        [
          [0.155, -0.245],
          [0.205, -0.215],
          [0.215, -0.15],
          [0.19, -0.06],
          [0.155, 0.01],
          [0.12, 0.04],
        ],
        $(18, 7, 11),
      ),
    ),
    u = n('iA|ogBands', () =>
      m(
        [
          [-0.215, 0.21],
          [-0.03, 0.17],
        ].map(([b, _]) => s(V(_, 0.026, 4, 18, 10), [0, b, 0], [f / 2, 0, 0])),
      ),
    ),
    h = n('iA|ogLacquer', () => {
      const b = new Lt(0.212, 0.2, 0.09, $(18, 7, 11), 1, !0);
      return (b.deleteAttribute('uv'), b.translate(0, -0.12, 0), b);
    }),
    E = n('iA|ogStuds', () =>
      m(
        Array.from({ length: e === 2 ? 8 : e ? 6 : 4 }, (b, _) => {
          const q = (_ / (e === 2 ? 8 : e ? 6 : 4)) * Y0;
          return s(e ? D(0.026, 8, 6) : N0(0.026, 5, 1), [Math.sin(q) * 0.212, -0.12, Math.cos(q) * 0.212]);
        }),
      ),
    ),
    B = n('iA|ogKnuckle', () =>
      m([
        s(I(0.22, 0.09, 0.14), [0, -0.06, 0.09], [0.3, 0, 0]),
        ...(e
          ? [-1.5, -0.5, 0.5, 1.5].map((b) =>
              s(h0(0.028, 0.034, 0.05, 6), [b * 0.052, -0.11, 0.13], [f / 2 - 0.3, 0, 0]),
            )
          : []),
      ]),
    );
  for (const [b, _] of [
    [c.elR, c.handR],
    [c.elL, c.handL],
  ])
    (b.add(t(o, t0, { outline: T0 })),
      b.add(t(u, C, { outline: !1 })),
      b.add(t(h, O, { outline: !1 })),
      b.add(t(E, N, { outline: !1 })),
      (_.position.y = -0.27),
      _.add(t(B, t0, { outline: Z })),
      _.scale.setScalar(1.08));
  const e0 = new f0();
  (e0.position.set(0, -0.08, 0.06), c.handR.add(e0), (c.anchors.weaponTip = e0));
  const r0 = new f0();
  return (
    r0.position.set(0, 0.27, 0.24),
    T.add(r0),
    (c.anchors.chest = r0),
    c.sec.push((b) => {
      const _ = b.time + b.seed,
        q = q0(b);
      (_0(a0, c.spinG, 0.75, 0.2 + q * 0.8 + Math.sin(_ * 7) * 0.08 * q, Math.sin(_ * 1.2) * 0.1, 0.06, b),
        R.rotation.set(-0.12 - q * 0.6 + Math.sin(_ * 2) * 0.06, 0.3, Math.sin(_ * 1.4) * 0.07));
    }),
    U0(c, {
      styleObj: Be,
      radius: 1.25,
      runHz: 1.15,
      stride: 0.6,
      lean: 0.85,
      bob: 1.5,
      kMul: 0.85,
      deadLift: 0.42,
      rest: ke,
      opts: g,
      key: 'inkA_ogre',
    })
  );
}
const Ht = M({
    SRX: -2.6,
    SRZ: 0.75,
    ERX: -1,
    TY: -0.55,
    HY: 0.3,
    BX: 0.14,
    BY: -0.08,
    SLX: -0.45,
    SLZ: 0.55,
    ELX: -1.3,
    LRX: -0.45,
    LLX: 0.2,
    KR: 0.8,
    KL: 0.5,
  }),
  Kt = M({
    SRX: -1.35,
    SRZ: -0.25,
    ERX: -0.05,
    TY: 0.7,
    HY: -0.45,
    BX: 0.48,
    BF: 0.28,
    BY: -0.13,
    SLX: -0.1,
    SLZ: 0.75,
    ELX: -1.2,
    LRX: -0.85,
    LLX: 0.45,
    KR: 1,
    KL: 0.35,
  }),
  Me = {
    atk: [Ht, Kt],
    atk2: [G0(Ht), G0(Kt)],
    cast: M({
      BX: 0.42,
      BY: -0.14,
      HX: -0.45,
      SRX: -1.1,
      SLX: -1.1,
      SRZ: 1.3,
      SLZ: 1.3,
      ERX: -0.1,
      ELX: -0.1,
      LRX: -0.62,
      LLX: -0.45,
      KR: 1,
      KL: 0.9,
      LRZ: 0.3,
      LLZ: 0.3,
    }),
    castUp: [
      M({
        SRX: -2.85,
        SLX: -2.85,
        SRZ: 0.45,
        SLZ: 0.45,
        ERX: -0.6,
        ELX: -0.6,
        HX: -0.5,
        TX: -0.12,
        BX: -0.12,
        BY: 0.14,
        LRX: -0.9,
        LLX: -0.3,
        KR: 1.5,
        KL: 1.1,
      }),
      M({
        SRX: -0.9,
        SLX: -0.9,
        SRZ: 0.25,
        SLZ: 0.25,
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
    spin: M({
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
    dash: M({
      BX: 0.85,
      BY: -0.15,
      BF: 0.32,
      HX: -0.65,
      TX: 0.05,
      SRX: 0.95,
      SLX: 0.95,
      SRZ: 0.4,
      SLZ: 0.4,
      ERX: -0.2,
      ELX: -0.2,
      LRX: -0.95,
      KR: 1.05,
      LLX: 0.9,
      KL: 0.35,
    }),
    hit: M({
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
  ye = M({
    BX: 0.28,
    BY: -0.075,
    HX: -0.26,
    TX: 0.08,
    TY: 0.18,
    HY: -0.14,
    SRX: -1.1,
    SRZ: 0.38,
    ERX: -0.85,
    SLX: -0.3,
    SLZ: 0.6,
    ELX: -1.45,
    LRX: -0.62,
    LLX: 0.18,
    KR: 0.95,
    KL: 0.55,
    LRZ: 0.1,
    LLZ: 0.14,
  });
function Te(g) {
  const e = l0.LV,
    d = e === 2,
    r = 15985894,
    S = 4142196,
    H = 5917592,
    y = 14673646,
    A = 1.85,
    L = 0.98,
    a = W0({
      scale: A,
      tw: L,
      top: o0,
      skirt: { color: F0, bot: 0.43, len: 0.36, jag: 0 },
      legs: { thigh: Vt, shin: o0, foot: M0, thick: 1 },
      arms: { upper: o0, shoulder: o0, forearm: o0, hand: r, thick: 1, cuff: p0 },
      face: { none: !0, skin: r },
    }),
    { M: p, torso: c, head: X, rig: T } = a,
    K = p.t(M0),
    P = p.t(p0),
    t0 = p.t(o0),
    C = p.t(F0);
  (p.t(C0),
    (a.eyes = z0(X, { x: 0.155, y: -0.035, w: 0.07, h: 0.04, roll: 0.36, glow: L0(...P0), slit: !0 })),
    X.add(
      t(
        E0(
          'neBrows',
          [-1, 1].map((o) => ({
            p: [
              [o * 0.07, 0.06],
              [o * 0.15, 0.075],
              [o * 0.25, 0.1],
            ],
            w: [0.022, 0.012],
          })),
        ),
        K,
        { outline: !1 },
      ),
    ),
    X.add(
      t(
        n('iA|neLips', () => i0(I(0.075, 0.018, 0.016), 0, -0.19, 0.004)),
        S0(p0),
        { outline: !1 },
      ),
    ),
    X.add(
      t(
        n('iA|neBrowMark', () =>
          m(
            [0, 1, 2].map((o) =>
              i0(
                N0(1, 5, 1),
                (o - 1) * 0.026,
                0.165 + (o === 1 ? 0.012 : 0),
                0.004,
                (o - 1) * -0.5,
                [0.014, 0.034, 0.006],
              ),
            ),
          ),
        ),
        S0(p0),
        { outline: !1 },
      ),
    ),
    X.add(
      t(
        E0(
          'neClouds',
          [-1, 1].flatMap((o) => [
            {
              p: [
                [o * 0.1, -0.11],
                [o * 0.16, -0.135],
                [o * 0.22, -0.12],
                [o * 0.23, -0.085],
                [o * 0.19, -0.075],
                [o * 0.17, -0.095],
              ],
              w: [0.022, 0.016],
            },
            {
              p: [
                [o * 0.22, -0.12],
                [o * 0.29, -0.1],
                [o * 0.34, -0.05],
                [o * 0.37, 0],
              ],
              w: [0.018, 0.006],
            },
          ]),
        ),
        K,
        { outline: !1 },
      ),
    ));
  const O = (o) => [
    [o * 0.16, 0.3, 0.2],
    [o * 0.22, 0.42, 0.13],
    [o * 0.28, 0.5, 0],
    [o * 0.33, 0.53, -0.16],
    [o * 0.36, 0.52, -0.3],
  ];
  (X.add(
    t(
      n('iA|neHorns', () => m([-1, 1].flatMap((o) => I0(O(o).slice(0, 4), 0.045, 0.022, $(7, 4, 5))))),
      t0,
      { outline: Z },
    ),
  ),
    X.add(
      t(
        n('iA|neHornTips', () =>
          m(
            [-1, 1].map((o) => {
              const u = O(o)[3],
                h = O(o)[4];
              return Q(u, [h[0] - u[0], h[1] - u[1], h[2] - u[2]], 0.17, 0.026, 6);
            }),
          ),
        ),
        K,
        { outline: !1 },
      ),
    ),
    X.add(
      t(
        n('iA|neHair', () =>
          m([
            it(0.5, 0.452, 0.55),
            l0.bang(-0.11, 0.2, 0.06, 0.3, 0.3, 0.32),
            l0.bang(0.11, 0.2, 0.06, 0.3, 0.3, 0.32),
            ...[-1, 1].map((o) => Q([o * 0.36, 0.08, 0.14], [o * 0.12, -1, 0.06], 0.52, 0.075, 6)),
            s(D(0.13, 12, 8), [0, 0.36, -0.24], null, [1, 0.8, 0.9]),
          ]),
        ),
        p.t(S),
        { outline: T0 },
      ),
    ),
    X.add(
      t(
        n('iA|neKnotRing', () => s(V(0.09, 0.025, 4, 12, 8), [0, 0.33, -0.31], [0.9, 0, 0])),
        P,
        { outline: !1 },
      ),
    ));
  const N = v0(X, [0, 0.3, -0.36], d ? 4 : 3, d ? [0.24, 0.24, 0.22] : [0.32, 0.3], (o, u) => {
    const h = d ? 4 : 3,
      E = d ? 0.26 : 0.34,
      B = 0.12 - (u / h) * 0.05,
      e0 = 0.12 - ((u + 1) / h) * 0.05;
    o.add(
      t(st(`iA|neTail${d ? 4 : 3}_${u}`, E, B, Math.max(0.04, e0), 0.5), p.t(u % 2 ? H : S), { outline: Z }),
    );
  });
  (Ft(a, F0, 0.05),
    c.add(
      t(
        n('iA|neSash', () =>
          s(V(d0(0.1, L) + 0.012, 0.035, 5, 22, 10), [0, 0.1, 0], [f / 2, 0, 0], [1, J, 1]),
        ),
        P,
      ),
    ),
    e &&
      T.add(
        t(
          n('iA|neHem', () => s(V(0.43 * L, 0.022, 4, 22, 10), [0, -0.31, 0], [f / 2, 0, 0], [1, J, 1])),
          p.t(Zt),
          { outline: !1 },
        ),
      ));
  const k = s0(new n0());
  (k.position.set(0.12, 0.08, d0(0.08, L) * J + 0.02),
    c.add(k),
    k.add(
      t(
        n('iA|neCord', () => J0([0, 0, 0], [0, -0.12, 0], 0.01, 4)),
        P,
        { outline: !1 },
      ),
    ),
    k.add(
      t(
        n('iA|bellCharm', () =>
          m([
            y0(
              [
                [0.05, -0.2],
                [0.042, -0.17],
                [0.036, -0.13],
                [0.02, -0.11],
                [0, -0.105],
              ],
              $(10, 5, 7),
            ),
            s(D(0.016, 6, 4), [0, -0.205, 0]),
          ]),
        ),
        p.t(xt),
        { outline: Z },
      ),
    ));
  const w = n('iA|neSleeve', () => {
      const o = new Lt(0.075, 0.185, 0.2, $(12, 6, 8), 1, !0);
      return (o.deleteAttribute('uv'), o.translate(0, -0.075, 0), o);
    }),
    x = [];
  for (const [o, u] of [
    [a.elR, -1],
    [a.elL, 1],
  ])
    (o.add(t(w, p.t(o0, { side: et }), { outline: Z })),
      o.add(
        t(
          n('iA|neSleeveHem', () => s(V(0.183, 0.02, 4, 16, 8), [0, -0.175, 0], [f / 2, 0, 0])),
          C,
          { outline: !1 },
        ),
      ),
      x.push(
        v0(o, [0, -0.15, -0.15], d ? 3 : 2, [0.24, 0.24], (h, E) => {
          h.add(
            t(
              n('iA|neSlTail' + E, () => s(I(0.17 - E * 0.03, 0.27, 0.02), [0, -0.12, 0])),
              p.t(E ? Zt : F0, { side: et }),
              { outline: Z },
            ),
          );
        }),
      ));
  const a0 = n('iA|neNeedles', () =>
      m(
        [-1, 0, 1].flatMap((o) => {
          const u = [o * 0.24, -1, 0.18 - Math.abs(o) * 0.05],
            h = [o * 0.035, -0.05, 0.05],
            E = 0.46 - Math.abs(o) * 0.06,
            B = Math.hypot(...u),
            e0 = [h[0] + (u[0] / B) * E, h[1] + (u[1] / B) * E, h[2] + (u[2] / B) * E];
          return [
            J0(
              [h[0] - (u[0] / B) * 0.08, h[1] - (u[1] / B) * 0.08, h[2] - (u[2] / B) * 0.08],
              e0,
              0.014,
              5,
              0.013,
            ),
            Q(e0, u, 0.07, 0.013, 5),
          ];
        }),
      ),
    ),
    v = n('iA|neGlints', () =>
      m(
        [-1, 0, 1].map((o) => {
          const u = [o * 0.24, -1, 0.18 - Math.abs(o) * 0.05],
            h = [o * 0.035, -0.05, 0.05],
            E = 0.46 - Math.abs(o) * 0.06 + 0.04,
            B = Math.hypot(...u);
          return s(
            N0(0.022, 4, 1),
            [h[0] + (u[0] / B) * E, h[1] + (u[1] / B) * E, h[2] + (u[2] / B) * E],
            null,
            [1, 1.6, 1],
          );
        }),
      ),
    ),
    U = [],
    R = [];
  for (const o of [a.handR, a.handL]) {
    (o.add(t(a0, p.t(y), { outline: Z })), o.add(t(v, L0(1.7, 1.8, 2), { outline: !1, cast: !1 })));
    const u = new f0();
    (u.position.set(0, -0.05 - 0.5 * (1 / Math.hypot(1, 0.18)), 0.05 + (0.5 * 0.18) / Math.hypot(1, 0.18)),
      o.add(u),
      R.push(u),
      U.push(
        v0(o, [0, 0, -0.02], d ? 3 : 2, [0.17, 0.17], (h, E) => {
          h.add(
            t(
              n('iA|neThread', () => J0([0, 0, 0], [0, -0.18, 0], 0.011, 4)),
              p.t(ht),
              { outline: !1 },
            ),
          );
        }),
      ));
  }
  ((a.anchors.weaponTip = R[0]), (a.anchors.needleR = R[0]), (a.anchors.needleL = R[1]));
  for (const o of [a.kneeR, a.kneeL])
    o.add(
      t(
        n('iA|neToe', () => Q([0, -0.15, 0.08], [0, 0.25, 1], 0.12, 0.05, 5)),
        K,
        { outline: !1 },
      ),
    );
  return (
    a.sec.push((o) => {
      const u = o.time + o.seed,
        h = q0(o),
        E = o.act === 'spin' ? at(o, 'spin', 0.1, 0.9) : 0;
      _0(
        N,
        a.spinG,
        0.85,
        0.3 + h * 0.85 + Math.sin(u * 9) * 0.08 * h + E * 0.15,
        Math.sin(u * 1.1) * 0.1 + E * 0.3,
        0.1,
        o,
        0,
        1 + h,
      );
      for (let B = 0; B < 2; B++)
        (_0(
          x[B],
          a.spinG,
          0.85,
          0.2 + h * 1 + Math.sin(u * 10 + B) * 0.12 * h,
          (B ? 0.12 : -0.12) + E * (B ? 0.6 : -0.6),
          0.12,
          o,
          B * 1.3,
          1 + h,
        ),
          _0(
            U[B],
            a.spinG,
            0.9,
            0.15 + h * 1 + Math.sin(u * 8 + B * 2) * 0.1,
            (B ? 0.1 : -0.1) + E * (B ? 0.5 : -0.5),
            0.15,
            o,
            B,
            1 + h,
          ));
      k.rotation.set(-0.1 - h * 0.6 + Math.sin(u * 2.6) * 0.12, 0, Math.sin(u * 1.9) * 0.15);
    }),
    U0(a, {
      styleObj: Me,
      radius: 0.85,
      holdR: !0,
      holdL: !0,
      runHz: 1.9,
      stride: 1,
      lean: 1.6,
      bob: 1.1,
      kMul: 1.45,
      deadLift: 0.3,
      rest: ye,
      opts: g,
      key: 'inkA_needle',
      runPose: M({ SRX: 0.95, SLX: 0.95, SRZ: 0.32, SLZ: 0.32, ERX: -0.25, ELX: -0.25, BX: 0.5, HX: -0.38 }),
      postAct(o, u, h) {
        if (o.act === 'cast') {
          const E = 1 - R0(0.22, 0.4, h);
          ((u[z.SRZ] += (-0.45 - u[z.SRZ]) * E),
            (u[z.SLZ] += (-0.45 - u[z.SLZ]) * E),
            (u[z.SRX] += (-1.6 - u[z.SRX]) * E),
            (u[z.SLX] += (-1.6 - u[z.SLX]) * E),
            (u[z.ERX] += (-0.9 - u[z.ERX]) * E),
            (u[z.ELX] += (-0.9 - u[z.ELX]) * E));
        }
      },
    })
  );
}
const He = {
    atk: [M({ SRY: 0 }, wt), Et],
    atk2: [G0(wt), G0(Et)],
    cast: M({
      SRX: -1.55,
      SLX: -1.55,
      SRZ: -0.1,
      SLZ: -0.1,
      ERX: -0.05,
      ELX: -0.05,
      BX: 0.22,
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
      M({
        SRX: -2.9,
        SLX: -2.9,
        SRZ: 0.38,
        SLZ: 0.38,
        ERX: -0.3,
        ELX: -0.3,
        HX: -0.4,
        BX: -0.12,
        BY: 0.03,
        TX: -0.06,
      }),
      M({
        SRX: -0.55,
        SLX: -0.55,
        SRZ: 0.22,
        SLZ: 0.22,
        ERX: -0.1,
        ELX: -0.1,
        BX: 0.6,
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
    spin: M({
      SRZ: 1.45,
      SLZ: 1.45,
      SRX: 0,
      SLX: 0,
      ERX: -0.05,
      ELX: -0.05,
      BX: 0.08,
      LRZ: 0.25,
      LLZ: 0.25,
      KR: 0.3,
      KL: 0.3,
    }),
    dash: M({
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
    hit: M({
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
  Ke = M({
    BX: 0.08,
    BY: -0.05,
    HX: 0.04,
    SRX: -0.32,
    SRZ: 0.36,
    ERX: -0.55,
    SLX: -0.32,
    SLZ: 0.36,
    ELX: -0.55,
    LRZ: 0.25,
    LLZ: 0.25,
    KR: 0.34,
    KL: 0.34,
    LRX: -0.15,
    LLX: -0.15,
  });
function Yt(g) {
  const e = [];
  for (const [d, r, S, H] of g) {
    const y = S / 2,
      A = S * 0.2;
    (H & 1 && e.push([d, r + y, S, A]),
      H & 2 && e.push([d + y, r + S * 0.1, A, S * 0.8]),
      H & 4 && e.push([d - S * 0.1, r - y, S * 0.8, A]),
      H & 8 && e.push([d - y, r, A, S]),
      H & 16 && e.push([d, r + S * 0.05, S * 0.65, A * 0.85]),
      H & 32 && e.push([d + S * 0.08, r - S * 0.05, A * 0.85, S * 0.55]));
  }
  return e;
}
function vt(g, e, d = 0.008, r = !1) {
  return n('iA|seal|' + g, () => {
    const S = m(e.map(([H, y, A, L]) => i0(new Ct(A, L), H, y, d, 0)));
    return r ? S.rotateY(f) : S;
  });
}
function Ye(g) {
  const e = l0.LV,
    d = e === 2,
    r = 14867405,
    S = 10725818,
    H = 8225942,
    y = 2.02,
    A = 1.55,
    L = W0({
      scale: y,
      tw: A,
      top: S,
      skirt: { color: H, bot: 0.46, len: 0.32, jag: 0 },
      legs: { thigh: A0, shin: o0, foot: M0, thick: 1.55 },
      arms: { upper: S, shoulder: S, forearm: r, hand: r, thick: 1.75, wide: !0, cuff: p0 },
      face: { none: !0, skin: r },
    }),
    { M: a, torso: p, head: c, rig: X } = L,
    T = a.t(M0),
    K = a.t(p0),
    P = a.t(C0),
    t0 = a.t(r);
  ((L.eyes = z0(c, { x: 0.15, y: -0.03, w: 0.068, h: 0.026, roll: 0.12, glow: L0(...P0) })),
    c.add(
      t(
        E0(
          'beLids',
          [-1, 1].map((R) => ({
            p: [
              [R * 0.06, 0.02],
              [R * 0.15, 0.03],
              [R * 0.25, 0.005],
            ],
            w: [0.03, 0.022],
          })),
        ),
        T,
        { outline: !1 },
      ),
    ),
    c.add(
      t(
        n('iA|beMouth', () => i0(I(0.13, 0.02, 0.016), 0, -0.2, 0.004)),
        S0(H0),
        { outline: !1 },
      ),
    ),
    c.add(
      t(
        n('iA|beFang', () => Q(l0.headPt(0.05, -0.205, -0.005), [0.1, -1, 0.25], 0.07, 0.016, 5)),
        a.t(o0),
        { outline: !1 },
      ),
    ),
    c.add(
      t(
        n('iA|beNose', () => s(D(0.055, 10, 8), [0, -0.085, 0.4], null, [1.2, 0.85, 0.8])),
        t0,
        { outline: !1 },
      ),
    ),
    c.add(
      t(
        n('iA|beStamp', () =>
          m([i0(I(0.1, 0.1, 0.014), 0, 0.2, 0.006), i0(I(0.03, 0.06, 0.016), 0, 0.2, 0.012)]),
        ),
        a.t(p0),
        { outline: !1 },
      ),
    ),
    e &&
      c.add(
        t(
          n('iA|beStampIn', () =>
            m([i0(I(0.012, 0.07, 0.016), -0.018, 0.2, 0.013), i0(I(0.05, 0.012, 0.016), 0.006, 0.22, 0.013)]),
          ),
          S0(o0),
          { outline: !1 },
        ),
      ));
  const C = [
    [-0.2, 0.25, 0.11, 45],
    [0.2, 0.26, 0.1, 51],
    [-0.06, 0.34, 0.09, 30],
    [0.1, 0.36, 0.08, 39],
    [-0.32, 0.1, 0.09, 57],
    [0.33, 0.11, 0.09, 23],
  ];
  (c.add(t(vt('beF', Yt(e ? C : C.slice(0, 4))), T, { outline: !1 })),
    c.add(
      t(
        vt(
          'beB',
          Yt([
            [-0.16, 0.24, 0.12, 53],
            [0.15, 0.25, 0.12, 27],
            [0, 0.08, 0.13, 46],
            [-0.28, 0.02, 0.1, 35],
            [0.29, 0.03, 0.1, 60],
          ]),
          0.008,
          !0,
        ),
        T,
        { outline: !1 },
      ),
    ),
    c.add(
      t(
        n('iA|beEars', () =>
          m([-1, 1].map((R) => s(O0(0.05, 0.2, 8), [R * 0.42, -0.1, 0], [0, 0, R * 0.08], [0.55, 1, 0.9]))),
        ),
        t0,
        { outline: Z },
      ),
    ),
    c.add(
      t(
        n('iA|beEarRings', () =>
          m([-1, 1].map((R) => s(V(0.05, 0.014, 4, 12, 8), [R * 0.43, -0.24, 0.02], [0, f / 2, 0]))),
        ),
        P,
        { outline: !1 },
      ),
    ),
    c.add(
      t(
        n('iA|beHorns', () =>
          m(
            [-1, 1].flatMap((R) =>
              I0(
                ot([
                  [R * 0.18, 0.33, 0],
                  [R * 0.23, 0.45, -0.04],
                  [R * 0.24, 0.55, -0.12],
                  [R * 0.21, 0.62, -0.22],
                ]),
                0.045,
                0.02,
                $(6, 4, 5),
              ),
            ),
          ),
        ),
        a.t(o0),
        { outline: Z },
      ),
    ),
    Ft(L, x0, 0.06),
    p.add(
      t(
        n('iA|beBelt', () =>
          s(V(d0(0.03, A) + 0.016, 0.04, 5, 24, 10), [0, 0.03, 0], [f / 2, 0, 0], [1, J, 1]),
        ),
        K,
      ),
    ),
    e &&
      X.add(
        t(
          n('iA|beHem', () => s(V(0.46 * A, 0.026, 4, 24, 10), [0, -0.27, 0], [f / 2, 0, 0], [1, J, 1])),
          a.t(x0),
          { outline: !1 },
        ),
      ));
  for (const R of [L.shR, L.shL])
    R.add(
      t(
        n('iA|beRoll', () => s(V(0.12, 0.04, 5, 14, 8), [0, -0.16, 0], [f / 2, 0, 0])),
        a.t(H),
        { outline: Z },
      ),
    );
  for (const R of [L.elR, L.elL])
    R.add(
      t(
        Ut('beArm', 0.1, [
          {
            p: [
              [0, -0.02],
              [0, -0.11],
            ],
            w: [0.026, 0.026],
          },
          {
            p: [
              [-0.35, -0.04],
              [0.35, -0.04],
            ],
            w: [0.022, 0.022],
          },
          {
            p: [
              [1.4, -0.03],
              [1.4, -0.1],
            ],
            w: [0.024, 0.024],
          },
          {
            p: [
              [1.2, -0.1],
              [1.7, -0.1],
            ],
            w: [0.022, 0.022],
          },
          {
            p: [
              [-1.6, -0.02],
              [-1.6, -0.08],
            ],
            w: [0.024, 0.024],
          },
          {
            p: [
              [f, -0.03],
              [f + 0.4, -0.03],
              [f + 0.4, -0.1],
            ],
            w: [0.022, 0.022],
          },
        ]),
        T,
        { pos: [0, -0.02, 0], outline: !1 },
      ),
    );
  const O = n('iA|bePalm', () =>
    m([
      s(D(0.13, 12, 8), [0, -0.12, 0], null, [0.55, 1.15, 1]),
      s(O0(0.042, 0.08, 6), [0, -0.06, 0.12], [0.9, 0, 0]),
    ]),
  );
  for (const R of [L.handR, L.handL]) R.add(t(O, t0, { outline: Z }));
  const N = new f0();
  (N.position.set(0, -0.25, 0), L.handR.add(N), (L.anchors.weaponTip = N));
  const k = s0(new n0());
  (k.position.set(0, 0.18, -0.64), (k.rotation.x = 0.12), k.scale.setScalar(1.22), p.add(k));
  const w = 0.42,
    x = 0.98,
    a0 = [
      [w, 0],
      [w * 0.93, 0.07],
      [w * 0.86, 0.22],
      [w * 0.83, 0.5],
      [w * 0.8, 0.78],
      [w * 0.66, 0.9],
      [w * 0.36, x - 0.02],
      [0, x],
    ];
  (k.add(
    t(
      n('iA|beBell', () => y0(a0, $(22, 8, 12))),
      a.t(Mt),
      { outline: T0 },
    ),
  ),
    k.add(
      t(
        n('iA|beBellIn', () =>
          l0.insideOut(
            y0(
              [
                [w * 0.95, 0.005],
                [w * 0.8, 0.3],
                [w * 0.6, 0.7],
                [0, 0.85],
              ],
              $(18, 7, 10),
            ),
          ),
        ),
        a.t(Ae),
        { outline: !1 },
      ),
    ),
    k.add(
      t(
        n('iA|beBellBands', () =>
          m([
            s(V(w * 0.97, 0.034, 4, 26, 12), [0, 0.03, 0], [f / 2, 0, 0]),
            ...(d ? [s(V(w * 0.845, 0.02, 4, 24, 12), [0, 0.3, 0], [f / 2, 0, 0])] : []),
            s(V(w * 0.81, 0.02, 4, 24, 12), [0, 0.72, 0], [f / 2, 0, 0]),
            ...(e ? [0, 1, 2, 3] : []).map((R) => {
              const o = (R * f) / 2 + f / 4;
              return s(
                I(0.03, 0.42, 0.03),
                [Math.sin(o) * w * 0.83, 0.51, Math.cos(o) * w * 0.83],
                [0, o, 0],
              );
            }),
          ]),
        ),
        a.t(ht),
        { outline: !1 },
      ),
    ),
    d &&
      k.add(
        t(
          n('iA|beBosses', () =>
            m(
              [0, 1, 2, 3].flatMap((R) => {
                const o = (R * f) / 2;
                return (
                  e === 2
                    ? [
                        [-0.22, 0.6],
                        [0, 0.6],
                        [0.22, 0.6],
                        [-0.22, 0.47],
                        [0, 0.47],
                        [0.22, 0.47],
                      ]
                    : [
                        [-0.18, 0.58],
                        [0.18, 0.58],
                        [0, 0.46],
                      ]
                ).map(([u, h]) => {
                  const E = o + u,
                    B = w * 0.83 + 0.012;
                  return s(D(0.03, 8, 6), [Math.sin(E) * B, h, Math.cos(E) * B], null, [1, 1, 0.7]);
                });
              }),
            ),
          ),
          a.t(be),
          { outline: !1 },
        ),
      ),
    k.add(
      t(
        n('iA|beLoop', () =>
          m([
            s(V(0.09, 0.035, 5, 14, 8), [0, x + 0.06, 0], [0, 0, 0]),
            s(h0(0.07, 0.11, 0.06, 10), [0, x, 0]),
          ]),
        ),
        a.t(Mt),
        { outline: Z },
      ),
    ),
    k.add(
      t(
        n('iA|beStrike', () => s(h0(0.075, 0.075, 0.03, 12), [0, 0.18, w * 0.87], [f / 2 - 0.07, 0, 0])),
        a.t(ht),
        { outline: Z },
      ),
    ),
    k.add(
      t(
        n('iA|beCrack', () => {
          const R = [
              [0, 0],
              [0.04, 0.12],
              [-0.02, 0.22],
              [0.05, 0.34],
              [0, 0.46],
              [0.06, 0.58],
            ],
            o = [],
            u = -1.2;
          for (let h = 0; h < R.length - 1; h++) {
            const [E, B] = R[h],
              [e0, r0] = R[h + 1],
              b = u + (E + e0) / 2,
              _ = (B + r0) / 2,
              q = w * (_ < 0.22 ? 0.9 : 0.845) + 0.006,
              k0 = Math.hypot((e0 - E) * q, r0 - B);
            o.push(
              s(
                I(0.026 * (1 - h * 0.12), k0 + 0.02, 0.02),
                [Math.sin(b) * q, _, Math.cos(b) * q],
                [0, b, -Math.atan2((e0 - E) * q, r0 - B)],
              ),
            );
          }
          return m(o);
        }),
        L0(2.2, 1.5, 0.45),
        { outline: !1, cast: !1 },
      ),
    ),
    k.add(
      t(
        n('iA|beRopeBell', () =>
          m([
            s(V(w * 0.86, 0.032, 4, 22, 10), [0, 0.42, 0], [f / 2, 0, 0]),
            s(V(w * 0.81, 0.03, 4, 22, 10), [0, 0.8, 0], [f / 2, 0, 0]),
          ]),
        ),
        K,
        { outline: !1 },
      ),
    ),
    p.add(
      t(
        Ot(
          'iA|beRopes',
          A,
          [
            [
              [1, 0.46],
              [0.5, 0.33],
              [0, 0.24],
              [-0.6, 0.12],
              [-1.15, 0.05],
            ],
            [
              [-1, 0.46],
              [-0.5, 0.33],
              [0, 0.24],
              [0.6, 0.12],
              [1.15, 0.05],
            ],
          ],
          0.05,
        ),
        K,
        { outline: !1 },
      ),
    ),
    e &&
      p.add(
        t(
          n('iA|beRopeKnot', () =>
            s(D(0.06, 10, 8), [0, 0.245, d0(0.24, A) * J + 0.03], null, [1.2, 1, 0.7]),
          ),
          K,
          { outline: !1 },
        ),
      ));
  const v = s0(new n0());
  (v.position.set(w * 0.55, 0.42, w * 0.62),
    k.add(v),
    v.add(
      t(
        n('iA|beTasselCord', () => J0([0, 0, 0], [0, -0.14, 0], 0.012, 4)),
        K,
        { outline: !1 },
      ),
    ),
    v.add(
      t(
        n('iA|bellCharm', () =>
          m([
            y0(
              [
                [0.05, -0.2],
                [0.042, -0.17],
                [0.036, -0.13],
                [0.02, -0.11],
                [0, -0.105],
              ],
              $(10, 5, 7),
            ),
            s(D(0.016, 6, 4), [0, -0.205, 0]),
          ]),
        ),
        a.t(xt),
        { outline: Z },
      ),
    ));
  const U = new f0();
  return (
    U.position.set(0, 0.5, 0),
    k.add(U),
    (L.anchors.bell = U),
    L.sec.push((R) => {
      const o = R.time + R.seed,
        u = q0(R);
      de(R, L.handR, L.handL, 0.3);
      let h = 0;
      if (R.act === 'castUp') {
        const E = R.actT / R.actDur;
        h = R0(0.8, 0.86, E) * Math.sin((E - 0.8) * 40) * Math.exp(-(E - 0.8) * 8);
      }
      (k.rotation.set(
        0.12 + u * 0.08 + Math.sin(o * 1.3) * 0.01 + h * 0.12,
        0,
        Math.sin(R.runPh) * 0.05 * R.run + h * 0.06,
      ),
        v.rotation.set(-0.1 - u * 0.5 + Math.sin(o * 2.3) * 0.1 + h * 0.8, 0, Math.sin(o * 1.6) * 0.12));
    }),
    U0(L, {
      styleObj: He,
      radius: 1.15,
      runHz: 1.05,
      stride: 0.55,
      lean: 0.6,
      bob: 1.6,
      kMul: 0.75,
      deadLift: 0.5,
      deadRot: -1.42,
      rest: Ke,
      opts: g,
      key: 'inkA_bell',
    })
  );
}
const ve = {
    atk: [M({ WR: -0.3 }, he), Le],
    atk2: [fe, pe],
    cast: M({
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
    castUp: [Xe, ge],
    spin: M({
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
    dash: M({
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
    hit: Nt,
  },
  _e = M({
    SRX: -0.32,
    SRZ: 0.3,
    ERX: -0.7,
    WR: 0.06,
    SLX: -0.08,
    SLZ: 0.34,
    ELX: -0.85,
    BX: 0.03,
    LRZ: 0.12,
    LLZ: 0.12,
    LRX: -0.06,
    LLX: 0.04,
  });
function Ge(g) {
  const e = l0.LV,
    d = e === 2,
    r = 14211040,
    S = 2894421,
    H = 4144244,
    y = 16447214,
    A = 12831189,
    L = 11740718,
    a = 8132640,
    p = 1.9,
    c = 1.42,
    X = W0({
      scale: p,
      tw: c,
      top: A0,
      skirt: { color: nt, bot: 0.42, len: 0.32, jag: 0 },
      legs: { thigh: nt, shin: L, foot: M0, thick: 1.2 },
      arms: { upper: A0, shoulder: A0, forearm: L, hand: me, thick: 1.2, cuff: tt },
      face: { none: !0, skin: r },
    }),
    { M: T, torso: K, head: P, rig: t0 } = X,
    C = T.t(L),
    O = T.t(a),
    N = T.t(tt);
  T.t(Bt);
  const k = T.t(C0),
    w = T.t(M0);
  ((X.eyes = z0(P, { x: 0.155, y: -0.03, w: 0.068, h: 0.036, roll: 0.3, glow: L0(...P0), slit: !0 })),
    P.add(
      t(
        E0('geFace', [
          ...[-1, 1].map((l) => ({
            p: [
              [l * 0.07, 0.065],
              [l * 0.16, 0.08],
              [l * 0.26, 0.06],
            ],
            w: [0.028, 0.016],
          })),
          ...[-1, 1].map((l) => ({
            p: [
              [l * 0.17, -0.08],
              [l * 0.18, -0.15],
              [l * 0.2, -0.21],
              [l * 0.25, -0.23],
              [l * 0.27, -0.19],
              [l * 0.24, -0.17],
            ],
            w: [0.03, 0.014],
          })),
        ]),
        w,
        { outline: !1 },
      ),
    ),
    P.add(
      t(
        n('iA|geMouth', () => i0(I(0.09, 0.016, 0.016), 0, -0.2, 0.004)),
        S0(H0),
        { outline: !1 },
      ),
    ));
  const x = s0(new n0());
  (P.add(x),
    x.add(
      t(
        n('iA|geHairCap', () =>
          m([
            s(it(0.45, 0.452, 0.5)),
            l0.bang(-0.22, 0.19, 0.06, 0.25, 0.3, 0.3),
            l0.bang(0, 0.14, 0.055, 0.31, 0.1, 0.45),
            l0.bang(0.22, 0.19, 0.06, 0.25, 0.3, 0.3),
            ...[-1, 1].map((l) => Q([l * 0.37, 0.08, 0.1], [l * 0.2, -1, 0], 0.48, 0.075, 6)),
          ]),
        ),
        T.t(S),
        { outline: T0 },
      ),
    ),
    x.add(
      t(
        n('iA|geHorns', () =>
          m(
            [-1, 1].flatMap((l) =>
              I0(
                ot([
                  [l * 0.2, 0.3, 0.12],
                  [l * 0.27, 0.42, 0.08],
                  [l * 0.33, 0.51, -0.02],
                  [l * 0.36, 0.56, -0.12],
                ]),
                0.042,
                0.02,
                $(6, 4, 5),
              ),
            ),
          ),
        ),
        T.t(o0),
        { outline: Z },
      ),
    ));
  const a0 = v0(x, [0, 0.12, -0.33], e ? 3 : 2, e ? [0.24, 0.24] : [0.3], (l, G) => {
      l.add(
        t(st(`iA|geLock${G}`, 0.26, 0.28 - G * 0.05, 0.23 - G * 0.07, 0.4), T.t(G % 2 ? H : S), {
          outline: Z,
        }),
      );
    }),
    v = s0(new n0());
  (P.add(v),
    v.add(
      t(
        n('iA|geHelm', () =>
          y0(
            [
              [0.47, 0.13],
              [0.465, 0.22],
              [0.42, 0.33],
              [0.32, 0.43],
              [0.19, 0.49],
              [0, 0.515],
            ],
            $(20, 8, 12),
          ).scale(1, 1, w0),
        ),
        T.t(A),
        { outline: T0 },
      ),
    ),
    v.add(
      t(
        n('iA|geBrim', () => s(V(0.475, 0.034, 4, 26, 12), [0, 0.14, 0], [f / 2, 0, 0], [1, w0, 1])),
        k,
        { outline: Z },
      ),
    ),
    d &&
      v.add(
        t(
          n('iA|geHelmBand', () =>
            s(V(0.445, 0.05, 4, 26, 12), [0, 0.27, 0], [f / 2 + 0.05, 0, 0], [1, w0, 1]),
          ),
          C,
          { outline: !1 },
        ),
      ),
    v.add(
      t(
        n('iA|geCrest', () =>
          m([
            s(h0(0.045, 0.06, 0.08, 8), [0, 0.52, 0]),
            Q([0, 0.55, 0], [0, 1, 0], 0.13, 0.04, 6),
            i0(N0(1, 6, 2), 0, 0.3, 0.075, 0, [0.075, 0.11, 0.03]),
          ]),
        ),
        k,
        { outline: Z },
      ),
    ),
    v.add(
      t(
        n('iA|geHelmHorns', () =>
          m(
            [-1, 1].flatMap((l) =>
              I0(
                ot([
                  [l * 0.3, 0.34, 0.2],
                  [l * 0.43, 0.45, 0.16],
                  [l * 0.55, 0.6, 0.06],
                  [l * 0.6, 0.76, -0.1],
                  [l * 0.58, 0.88, -0.3],
                ]),
                0.065,
                0.018,
                $(7, 4, 5),
              ),
            ),
          ),
        ),
        w,
        { outline: Z },
      ),
    ),
    v.add(
      t(
        Ie(
          'geAv',
          [
            [0.53, -0.2],
            [0.5, -0.04],
            [0.475, 0.14],
          ],
          1.05,
          16,
        ),
        T.t(a, { side: et }),
        { outline: Z },
      ),
    ),
    d &&
      v.add(
        t(
          n('iA|geAvRim', () => {
            const l = new ee(0.53, 0.018, 3, $(16, 6, 9), Y0 - 2.1);
            return (
              l.deleteAttribute('uv'),
              l.rotateX(f / 2),
              l.rotateY(-(f / 2 + 1.05)),
              l.scale(1, 1, w0),
              l.translate(0, -0.2, 0),
              l
            );
          }),
          N,
          { outline: !1 },
        ),
      ));
  const U = 0.47,
    R = [U, U * kt, U * w0];
  (v.add(
    t(
      n('iA|geMask', () =>
        m([
          s(Dt(U, 18, 10, f * 0.17, f * 0.66, f * 0.3, f * 0.52, 7, 3, 10, 5), [0, 0, 0], null, [1, kt, w0]),
          Q([0, -0.31, 0.33], [0, -1, 0.7], 0.08, 0.07, 6),
        ]),
      ),
      T.t(y),
      { outline: Z },
    ),
  ),
    v.add(
      t(
        n('iA|geMaskHoles', () =>
          m([-1, 1].map((l) => i0(D(1, 10, 6), l * 0.155, -0.025, 0.004, l * 0.4, [0.085, 0.042, 0.02], R))),
        ),
        S0(H0),
        { outline: !1 },
      ),
    ),
    v.add(
      t(
        n('iA|geMaskEyes', () =>
          m([-1, 1].map((l) => i0(D(1, 10, 6), l * 0.155, -0.025, 0.014, l * 0.4, [0.06, 0.024, 0.02], R))),
        ),
        L0(...P0),
        { outline: !1, cast: !1 },
      ),
    ),
    v.add(
      t(
        E0(
          'geMaskInk',
          [
            ...[-1, 1].map((l) => ({
              p: [
                [l * 0.05, 0.01],
                [l * 0.15, 0.07],
                [l * 0.27, 0.16],
                [l * 0.31, 0.22],
              ],
              w: [0.05, 0.012],
            })),
            ...[-1, 1].map((l) => ({
              p: [
                [l * 0.29, -0.06],
                [l * 0.31, -0.14],
                [l * 0.27, -0.21],
              ],
              w: [0.026, 0.006],
            })),
          ],
          R,
          0.03,
        ),
        w,
        { outline: !1 },
      ),
    ),
    v.add(
      t(
        n('iA|geGrin', () => i0(I(0.24, 0.06, 0.016), 0, -0.2, 0.012, 0, null, R)),
        T.t(Re),
        { outline: !1 },
      ),
    ),
    v.add(
      t(
        n('iA|geFangs', () =>
          m(
            [-1, 1].flatMap((l) => [
              Q([l * 0.09, -0.155, 0.44], [0, -1, 0.2], 0.08, 0.022, 4),
              Q([l * 0.045, -0.25, 0.44], [0, 1, 0.2], 0.06, 0.018, 4),
            ]),
          ),
        ),
        T.t(o0),
        { outline: !1 },
      ),
    ));
  const o = s0(new n0());
  (K.add(o),
    o.add(
      t(
        n('iA|geCuirass', () => {
          const l = new ne(
            [0.07, 0.15, 0.24, 0.33, 0.41].map((G) => new ae(d0(G, c) + 0.03, G)),
            $(22, 8, 12),
          );
          return (l.deleteAttribute('uv'), s(l, null, null, [1, 1, J]));
        }),
        C,
        { outline: Z },
      ),
    ),
    d &&
      o.add(
        t(
          n('iA|geCuirassRows', () =>
            m(
              [0.15, 0.24, 0.33]
                .filter((l, G) => d || G !== 1)
                .map((l) => s(V(d0(l, c) + 0.036, 0.011, 3, 24, 10), [0, l, 0], [f / 2, 0, 0], [1, J, 1])),
            ),
          ),
          O,
          { outline: !1 },
        ),
      ),
    o.add(
      t(
        n('iA|geCuirassEdge', () =>
          m(
            (d ? [0.07, 0.41] : [0.41]).map((l) =>
              s(V(d0(l, c) + 0.034, 0.024, 4, 24, 10), [0, l, 0], [f / 2, 0, 0], [1, J, 1]),
            ),
          ),
        ),
        N,
        { outline: !1 },
      ),
    ));
  const u = d0(0.25, c) * J + 0.04;
  (o.add(
    t(
      n('iA|geMirror', () => s(h0(0.12, 0.12, 0.035, 16), [0, 0.25, u], [f / 2, 0, 0])),
      N,
      { outline: Z },
    ),
  ),
    e &&
      o.add(
        t(
          n('iA|geMirrorIn', () =>
            m([
              s(V(0.08, 0.016, 4, 16, 8), [0, 0.25, u + 0.02]),
              s(N0(0.03, 6, 2), [0, 0.25, u + 0.02], null, [1, 1, 0.5]),
            ]),
          ),
          k,
          { outline: !1 },
        ),
      ));
  const h = s0(new n0());
  (t0.add(h),
    h.add(
      t(
        n('iA|geTassets', () =>
          m(
            [0, 1, 2, 3, 4, 5].map((l) => {
              const G = (l / 6) * Y0 + f / 6,
                W = new Lt(0.3 * c + 0.02, 0.42 * c, 0.24, $(5, 2, 3), 1, !0, G - 0.48, 0.96);
              return (W.deleteAttribute('uv'), W.translate(0, -0.08, 0), W);
            }),
          ),
        ),
        T.t(L, { side: et }),
        { outline: Z, scale: [1, 1, J] },
      ),
    ),
    h.add(
      t(
        n('iA|geTassetHem', () => s(V(0.42 * c + 0.006, 0.02, 4, 24, 10), [0, -0.2, 0], [f / 2, 0, 0])),
        N,
        { outline: !1, scale: [1, 1, J] },
      ),
    ));
  const E = [];
  for (const [l, G] of [
    [X.shR, -1],
    [X.shL, 1],
  ]) {
    const W = s0(new n0());
    (l.add(W),
      E.push(W),
      W.add(t(ue(), T.t(A), { pos: [G * 0.05, 0.03, 0], rot: [0, 0, -G * 0.5], scale: 1.9, outline: Z })),
      W.add(
        t(
          n('iA|gePRim', () => s(V(0.15 * 1.9, 0.03, 3, 18, 8), [0, -0.02, 0], [f / 2, 0, 0])),
          C,
          { pos: [G * 0.05, 0.03, 0], rot: [0, 0, -G * 0.5], outline: !1 },
        ),
      ),
      e &&
        W.add(
          t(
            n('iA|gePStud', () => s(D(0.04, 8, 6), [0, 0, 0])),
            k,
            { pos: [G * 0.11, 0.12, 0], outline: !1 },
          ),
        ));
  }
  (re(X, {
    color: Bt,
    lining: Vt,
    y: 0.46,
    rT: 0.3,
    rM: 0.5,
    rB: 0.68,
    L1: 0.34,
    L2: 0.42,
    arc: f * 0.92,
    jag: 0,
    k: 1,
  }),
    e &&
      K.add(
        t(
          n('iA|geClasp', () =>
            m([-1, 1].map((l) => s(D(0.05, 8, 6), [l * 0.18, 0.45, 0.12], null, [1, 1, 0.6]))),
          ),
          k,
          { outline: !1 },
        ),
      ),
    K.add(
      t(
        n('iA|geBelt', () =>
          s(V(d0(0.03, c) + 0.04, 0.04, 5, 24, 10), [0, 0.03, 0], [f / 2, 0, 0], [1, J, 1]),
        ),
        T.t(x0),
      ),
    ));
  const B = new n0();
  (X.handR.add(B),
    (X.weaponR = B),
    B.add(
      t(
        n('iA|geHaft', () => s(h0(0.032, 0.036, 1.75, 7), [0, 0.38, 0])),
        w,
        { outline: Z },
      ),
    ),
    B.add(
      t(
        n('iA|geHaftRings', () =>
          m(
            [-0.48, 0.12, 1.18, 1.24]
              .map((l) => s(h0(0.045, 0.045, 0.04, 8), [0, l, 0]))
              .concat([Q([0, -0.5, 0], [0, -1, 0], 0.1, 0.04, 6)]),
          ),
        ),
        N,
        { outline: !1 },
      ),
    ),
    B.add(
      t(
        n('iA|geBlade', () => {
          const l = new Rt();
          (l.moveTo(-0.045, 0),
            l.quadraticCurveTo(-0.09, 0.16, 0, 0.42),
            l.quadraticCurveTo(0.09, 0.16, 0.045, 0),
            l.lineTo(-0.045, 0));
          const G = new Rt();
          (G.moveTo(0.02, -0.02),
            G.quadraticCurveTo(0.2, -0.06, 0.3, -0.2),
            G.quadraticCurveTo(0.24, 0.05, 0.3, 0.3),
            G.quadraticCurveTo(0.2, 0.14, 0.02, 0.12),
            G.lineTo(0.02, -0.02));
          const W = { depth: 0.024, bevelEnabled: !1, curveSegments: $(6, 2, 3) },
            c0 = new St(l, W),
            m0 = new St(G, W);
          for (const u0 of [c0, m0])
            (u0.deleteAttribute('uv'), u0.translate(0, 0, -0.012), u0.rotateY(-f / 2 + 0.6));
          return (c0.translate(0, 1.26, 0), m0.translate(0, 1, 0), m([c0, m0]));
        }),
        T.t(tt),
        { outline: Z },
      ),
    ));
  const e0 = s0(new n0());
  (e0.position.set(0, 1.16, 0),
    B.add(e0),
    e0.add(
      t(
        n('iA|geTuft', () =>
          m(
            Array.from({ length: e ? 7 : 4 }, (l, G) => {
              const W = (G / (e ? 7 : 4)) * Y0;
              return Q(
                [Math.sin(W) * 0.02, 0, Math.cos(W) * 0.02],
                [Math.sin(W) * 0.45, -1, Math.cos(W) * 0.45],
                0.24,
                0.04,
                5,
              );
            }),
          ),
        ),
        T.t(p0),
        { outline: !1 },
      ),
    ));
  const r0 = new f0();
  (r0.position.set(0, 1.68, 0), B.add(r0), (X.anchors.weaponTip = r0));
  const b = new f0();
  (b.position.set(0, 0.06, 0), P.add(b), (X.anchors.head = b));
  let _ = !0,
    q = 1;
  ((X.preBake = () => {
    for (const l of [v, o, h, x, ...E]) l.scale.setScalar(1);
  }),
    X.sec.push((l, G) => {
      const W = l.time + l.seed,
        c0 = q0(l),
        m0 = l.act === 'spin' ? at(l, 'spin', 0.1, 0.9) : 0;
      ((q += ((_ ? 1 : 0) - q) * (1 - Math.exp(-14 * (G || 0)))),
        Math.abs(q - (_ ? 1 : 0)) < 0.003 && (q = _ ? 1 : 0));
      const u0 = Math.max(1e-4, q);
      (v.scale.setScalar(u0),
        o.scale.setScalar(u0),
        h.scale.setScalar(u0),
        E[0].scale.setScalar(u0),
        E[1].scale.setScalar(u0),
        x.scale.setScalar(Math.max(1e-4, 1 - q)),
        e0.rotation.set(Math.sin(W * 2.3) * 0.12 + c0 * 0.3, 0, Math.sin(W * 1.7) * 0.1),
        _0(
          a0,
          X.spinG,
          0.8,
          0.12 + c0 * 1.05 + m0 * 0.5 + Math.sin(W * 9.5) * 0.08 * c0,
          Math.sin(W * 1.1) * 0.08 + m0 * 0.35,
          0.1,
          l,
          0,
          1 + 1.5 * c0,
        ));
    }));
  const k0 = U0(X, {
    styleObj: ve,
    radius: 1,
    holdR: !0,
    runHz: 1.4,
    stride: 0.75,
    lean: 1,
    bob: 1.1,
    kMul: 1,
    deadLift: 0.32,
    rest: _e,
    opts: g,
    key: 'inkA_general',
  });
  return (
    (k0.setArmor = (l) => {
      _ = l !== !1;
    }),
    k0
  );
}
function Ie(g, e, d, r = 16) {
  return n('iA|curtain|' + g, () => {
    const S = y0(e, $(r, 6, 9), d, Y0 - 2 * d);
    return (S.scale(1, 1, w0), S.computeVertexNormals(), S);
  });
}
const ut = [1.9137, 0.6137, 0.2137],
  _t = [1.4137, 0.4137, 0.1137],
  Gt = [1.6137, 0.9137, 0.3137],
  qt = {
    BX: 0.06,
    BY: -0.07,
    TY: -0.38,
    HY: 0.32,
    SLX: -1.3,
    SLZ: 0.12,
    ELX: -1.7,
    SRX: -0.6,
    SRZ: 0.3,
    ERX: -2.15,
    LRX: 0.28,
    LLX: -0.38,
    KR: 0.38,
    KL: 0.32,
    LRZ: 0.12,
    LLZ: 0.1,
  },
  Ce = M(qt),
  De = M({ ...qt, TY: -0.6, HY: 0.45, SRX: -0.25, SRZ: 0.3, ERX: -2.3, BY: -0.09 }),
  Fe = M({
    TY: 0.6,
    HY: -0.45,
    HX: -0.05,
    SRX: -1.62,
    SRZ: 0.02,
    ERX: -0.03,
    BX: 0.22,
    BF: 0.18,
    BY: -0.1,
    SLX: -0.95,
    SLZ: 0.15,
    ELX: -2.1,
    LRX: 0.55,
    LLX: -0.55,
    KR: 0.25,
    KL: 0.45,
  }),
  Oe = M({
    BX: -0.08,
    BY: -0.03,
    TY: 0.15,
    HY: -0.1,
    LRX: -1,
    KR: 1.75,
    LRZ: 0.1,
    LLX: 0.05,
    KL: 0.25,
    SLX: -1.25,
    ELX: -1.7,
    SRX: -0.6,
    ERX: -2,
    SRZ: 0.4,
  }),
  Ne = M({
    BX: -0.32,
    BY: -0.04,
    BF: 0.06,
    TX: -0.08,
    TY: 0.25,
    HX: 0.25,
    HY: -0.2,
    LRX: -1.7,
    KR: 0.05,
    LRZ: 0.2,
    LLX: 0.12,
    KL: 0.22,
    SLX: -0.4,
    SLZ: 0.75,
    ELX: -0.9,
    SRX: 0.3,
    SRZ: 0.6,
    ERX: -0.6,
  }),
  Ve = {
    atk: [De, Fe],
    atk2: [Oe, Ne],
    cast: M({
      SRX: -1.58,
      SRZ: -0.02,
      ERX: -0.03,
      TY: 0.5,
      HY: -0.4,
      BX: 0.18,
      BF: 0.16,
      BY: -0.16,
      SLX: -0.4,
      SLZ: 0.5,
      ELX: -1.9,
      LRX: 0.45,
      LLX: -0.7,
      KR: 0.15,
      KL: 0.95,
      LRZ: 0.2,
      LLZ: 0.15,
    }),
    castUp: [
      M({
        SRX: -2.95,
        SRZ: 0.1,
        ERX: -0.25,
        SLX: -0.4,
        SLZ: 0.5,
        ELX: -1.8,
        TY: 0.4,
        HY: -0.3,
        HX: -0.45,
        BX: -0.12,
        TX: -0.06,
        BY: 0.07,
        LRX: 0.25,
        LLX: -0.3,
        KR: 0.05,
        KL: 0.15,
      }),
      M({
        SRX: -0.7,
        SLX: -0.7,
        SRZ: 0.15,
        SLZ: 0.15,
        ERX: -0.08,
        ELX: -0.08,
        BX: 0.62,
        TX: 0.16,
        BY: -0.22,
        HX: -0.05,
        TY: 0,
        HY: 0,
        LRX: -0.6,
        LLX: -0.6,
        KR: 1,
        KL: 1,
        LRZ: 0.38,
        LLZ: 0.38,
      }),
    ],
    spin: M({
      SRZ: 1.2,
      SLZ: 1.35,
      SRX: -0.2,
      SLX: 0.1,
      ERX: -0.4,
      ELX: -0.3,
      BX: 0,
      BZ: -0.26,
      TZ: 0.08,
      HY: 0,
      TY: 0,
      LRZ: 1.35,
      KR: 0.05,
      LRX: -0.15,
      LLZ: 0,
      KL: 0.3,
    }),
    dash: M({
      BX: 0.45,
      BY: -0.17,
      BF: 0.32,
      TY: 0.55,
      HY: -0.42,
      HX: -0.3,
      SRX: -1.62,
      SRZ: 0.02,
      ERX: -0.03,
      SLX: 0.45,
      SLZ: 0.35,
      ELX: -1.55,
      LRX: -1.05,
      KR: 1.05,
      LLX: 0.85,
      KL: 0.12,
    }),
    hit: M({
      BX: -0.22,
      BF: -0.08,
      BY: -0.04,
      HX: -0.3,
      TX: -0.12,
      SRX: -1,
      SLX: -1.1,
      SRZ: 0.3,
      SLZ: 0.3,
      ERX: -2.1,
      ELX: -2,
      LRX: 0.2,
      LLX: -0.2,
      KR: 0.3,
      KL: 0.3,
    }),
  };
function xe(g) {
  const e = l0.LV,
    d = e === 2,
    r = 15458253,
    S = 16051165,
    H = 15659252,
    y = 12896470,
    A = 2.6,
    L = 1.04,
    a = W0({
      scale: A,
      tw: L,
      top: r,
      skirt: { color: A0, bot: 0.34, len: 0.17, jag: 0 },
      legs: { thigh: A0, shin: nt, foot: r, thick: 1.15 },
      arms: { upper: r, shoulder: r, forearm: r, hand: p0, thick: 1.12, cuff: C0 },
      face: { none: !0, skin: r },
    }),
    { M: p, torso: c, head: X, rig: T } = a,
    K = p.t(M0),
    P = p.t(p0),
    t0 = p.t(C0),
    C = p.t(r),
    O = p.t(F0);
  (p.t(o0),
    (c.position.y = 0.08),
    T.add(t(h0(0.27 * L, 0.28 * L, 0.12, 12), C, { pos: [0, 0.06, 0], scale: [1, 1, J], outline: Z })));
  for (const [i, Y] of [
    [a.hipR, a.kneeR],
    [a.hipL, a.kneeL],
  ])
    ((Y.position.y = -0.3),
      i.add(t(O0(0.09 * 1.15, 0.17, 8), p.t(A0), { pos: [0, -0.15, 0] })),
      Y.add(t(D(0.1, 10, 8), p.t(A0), { pos: [0, 0.03, 0], scale: [1, 0.8, 1], outline: !1 })),
      Y.add(t(h0(0.088, 0.078, 0.12, 10), p.t(nt), { pos: [0, -0.07, 0] })),
      Y.add(
        t(
          n('iA|fsWrapX', () =>
            m([
              s(I(0.18, 0.022, 0.02), [0, -0.05, 0.08], [0, 0, 0.4]),
              s(I(0.18, 0.022, 0.02), [0, -0.1, 0.075], [0, 0, -0.4]),
            ]),
          ),
          p.t(x0),
          { outline: !1 },
        ),
      ));
  for (const [i, Y, F] of [
    [a.shR, a.elR, a.handR],
    [a.shL, a.elL, a.handL],
  ])
    ((Y.position.y = -0.22),
      i.add(t(O0(0.062 * 1.12, 0.1, 7), C, { pos: [0, -0.14, 0], outline: !1 })),
      (F.position.y = -0.19),
      Y.add(t(O0(0.058 * 1.12, 0.09, 7), C, { pos: [0, -0.1, 0], outline: !1 })),
      Y.add(
        t(
          n('iA|fsWristWrap', () => s(h0(0.07, 0.074, 0.08, 10), [0, -0.15, 0])),
          P,
          { outline: Z },
        ),
      ),
      F.add(
        t(
          n('iA|fsKnuckles', () =>
            m([
              s(I(0.15, 0.04, 0.13), [0, -0.05, 0.02], [0, 0, 0]),
              s(I(0.14, 0.02, 0.11), [0, 0.02, 0.03], [0, 0, 0.5]),
            ]),
          ),
          p.t(Se),
          { outline: !1 },
        ),
      ));
  (X.scale.setScalar(0.84),
    (X.position.y = 0.33),
    (a.eyes = z0(X, { x: 0.15, y: -0.045, w: 0.066, h: 0.034, roll: 0.34, glow: L0(...P0), slit: !0 })),
    X.add(
      t(
        E0(
          'fsBrows',
          [-1, 1].map((i) => ({
            p: [
              [i * 0.07, 0.035],
              [i * 0.15, 0.055],
              [i * 0.25, 0.04],
            ],
            w: [0.03, 0.016],
          })),
        ),
        K,
        { outline: !1 },
      ),
    ),
    X.add(
      t(
        n('iA|fsMouth', () => i0(I(0.09, 0.016, 0.016), 0, -0.2, 0.004)),
        S0(H0),
        { outline: !1 },
      ),
    ));
  const N = s0(new n0());
  (V0(N, 0, 0.16, -0.004),
    X.add(N),
    N.add(t(D(1, 10, 6), S0(H0), { outline: !1, scale: [0.045, 0.085, 0.03] })),
    N.add(
      t(D(1, 10, 6), L0(...ut), { outline: !1, cast: !1, pos: [0, 0, 0.012], scale: [0.03, 0.065, 0.03] }),
    ),
    X.add(
      t(
        E0('fsFlame', [
          ...[-1, 1].map((i) => ({
            p: [
              [i * 0.035, 0.08],
              [i * 0.075, 0.13],
              [i * 0.07, 0.2],
              [i * 0.04, 0.27],
              [i * 0.06, 0.33],
            ],
            w: [0.026, 0.006],
          })),
          {
            p: [
              [0, 0.255],
              [0, 0.31],
              [0.015, 0.36],
            ],
            w: [0.022, 0.004],
          },
        ]),
        p.t(p0),
        { outline: !1 },
      ),
    ),
    X.add(
      t(
        n('iA|fsEars', () =>
          m([-1, 1].map((i) => Q([i * 0.38, -0.04, -0.02], [i * 1, 0.55, -0.25], 0.2, 0.06, 6))),
        ),
        C,
        { outline: Z },
      ),
    ),
    X.add(
      t(
        n('iA|fsHair', () =>
          m([
            s(it(0.62, 0.455, 0.56)),
            ...[-1, 1].flatMap((i) => [
              Q([i * 0.3, 0.2, 0.06], [i * 0.3, 0.05, -1], 0.4, 0.1, 6),
              Q([i * 0.36, 0, -0.04], [i * 0.25, -0.5, -1], 0.4, 0.09, 6),
            ]),
            ...[-1, 1].flatMap((i) => [
              s(D(0.07, 8, 6), [i * 0.37, 0.06, 0.1]),
              Q([i * 0.37, 0.06, 0.1], [i * 0.12, -1, 0.12], 0.62, 0.068, 6),
            ]),
          ]),
        ),
        p.t(H),
        { outline: T0 },
      ),
    ),
    X.add(
      t(
        n('iA|fsHairRing', () => s(h0(0.085, 0.085, 0.06, 10), [0, -0.02, -0.42], [f / 2 - 0.4, 0, 0])),
        t0,
        { outline: Z },
      ),
    ));
  const k = v0(X, [0, -0.04, -0.44], d ? 4 : 3, d ? [0.25, 0.25, 0.23] : [0.33, 0.31], (i, Y) => {
    const F = d ? 4 : 3,
      j = d ? 0.27 : 0.35;
    i.add(
      t(
        st(
          `iA|fsTail${F}_${Y}`,
          j,
          0.16 - (Y / F) * 0.07,
          Math.max(0.055, 0.16 - ((Y + 1) / F) * 0.08),
          0.42,
        ),
        p.t(Y % 2 ? y : H),
        { outline: Z },
      ),
    );
  });
  X.add(
    t(
      n('iA|fsHorns', () =>
        m(
          [-1, 1].flatMap((i) =>
            I0(
              ot([
                [i * 0.27, 0.22, 0.17],
                [i * 0.38, 0.29, 0.07],
                [i * 0.46, 0.33, -0.08],
                [i * 0.5, 0.36, -0.26],
                [i * 0.49, 0.42, -0.46],
              ]),
              0.055,
              0.016,
              $(7, 4, 5),
            ),
          ),
        ),
      ),
      K,
      { outline: Z },
    ),
  );
  const w = (i) => d0(i, L) * J;
  (c.add(
    t(
      n('iA|fsPecs', () =>
        m(
          [-1, 1].map((i) =>
            s(D(0.13, 10, 8), [i * 0.12, 0.34, w(0.34) - 0.075], [0, i * 0.25, 0], [1.15, 0.7, 0.55]),
          ),
        ),
      ),
      p.t(S),
      { outline: !1 },
    ),
  ),
    e &&
      c.add(
        t(
          n('iA|fsAbs', () =>
            m(
              [
                [-0.055, 0.2],
                [0.055, 0.2],
                [-0.05, 0.11],
                [0.05, 0.11],
              ].map(([i, Y]) => s(D(0.055, 8, 6), [i, Y, w(Y) - 0.025], null, [1, 0.8, 0.45])),
            ),
          ),
          p.t(S),
          { outline: !1 },
        ),
      ));
  const x = (i, Y, F) => F.map(([j, Z0]) => [i + j, Y + Z0]);
  (c.add(
    t(
      Wt('fsBackFlame', L, [
        {
          p: x(f, 0.06, [
            [0, 0],
            [0.05, 0.1],
            [-0.03, 0.2],
            [0.04, 0.3],
            [0, 0.39],
          ]),
          w: [0.08, 0.008],
        },
        {
          p: x(f, 0.08, [
            [-0.12, 0],
            [-0.24, 0.1],
            [-0.2, 0.2],
            [-0.32, 0.3],
          ]),
          w: [0.06, 0.006],
        },
        {
          p: x(f, 0.08, [
            [0.12, 0],
            [0.24, 0.1],
            [0.2, 0.2],
            [0.32, 0.3],
          ]),
          w: [0.06, 0.006],
        },
        {
          p: x(f, 0.06, [
            [-0.3, 0],
            [-0.42, 0.08],
            [-0.48, 0.18],
          ]),
          w: [0.04, 0.005],
        },
        {
          p: x(f, 0.06, [
            [0.3, 0],
            [0.42, 0.08],
            [0.48, 0.18],
          ]),
          w: [0.04, 0.005],
        },
        {
          p: [
            [-0.55, 0.12],
            [-0.68, 0.22],
            [-0.62, 0.32],
            [-0.75, 0.43],
          ],
          w: [0.05, 0.006],
        },
        {
          p: [
            [-0.75, 0.1],
            [-0.9, 0.2],
            [-0.92, 0.33],
          ],
          w: [0.04, 0.005],
        },
      ]),
      K,
      { outline: !1 },
    ),
  ),
    a.shR.add(
      t(
        Ut('fsShoulder', 0.074, [
          {
            p: [
              [-1.2, -0.12],
              [-1, -0.06],
              [-1.15, 0],
              [-0.95, 0.06],
            ],
            w: [0.045, 0.006],
          },
          {
            p: [
              [-1.7, -0.11],
              [-1.6, -0.04],
              [-1.75, 0.03],
            ],
            w: [0.035, 0.005],
          },
        ]),
        K,
        { outline: !1 },
      ),
    ));
  const a0 = [
    [
      [0.62, 0.47],
      [0.3, 0.36],
      [-0.05, 0.25],
      [-0.42, 0.14],
      [-0.72, 0.06],
    ],
    [
      [f - 0.62, 0.47],
      [f - 0.3, 0.36],
      [f + 0.05, 0.25],
      [f + 0.42, 0.14],
      [f + 0.72, 0.06],
    ],
  ];
  if ((c.add(t(Ot('iA|fsCloth', L, a0, 0.22, 0.014), O, { outline: Z })), e)) {
    const i = (Y, F) => Y.map(([j, Z0]) => [j, Z0 + F]);
    c.add(
      t(
        ce('iA|fsClothEdge', L, [i(a0[0], 0.1), i(a0[0], -0.1), i(a0[1], 0.1), i(a0[1], -0.1)], 0.022, 0.02),
        t0,
        { outline: !1 },
      ),
    );
  }
  c.add(
    t(
      n('iA|fsClothCap', () =>
        s(
          Dt(0.12, 14, 8, 0, Y0, 0, f * 0.55, 6, 3, 9, 4),
          [0.225 * L, 0.41, 0],
          [0, 0, -0.35],
          [1.2, 0.8, 1.1],
        ),
      ),
      O,
      { outline: Z },
    ),
  );
  const v = s0(new n0());
  (v.position.set(-0.2, 0.05, w(0.05) * 0.85),
    (v.rotation.y = -0.6),
    c.add(v),
    v.add(
      t(
        n('iA|fsClothEnd', () =>
          m([
            s(I(0.14, 0.3, 0.02), [0, -0.15, 0], [0, 0, 0.08]),
            ...(e ? [s(I(0.14, 0.022, 0.024), [0.012, -0.29, 0], [0, 0, 0.08])] : []),
          ]),
        ),
        O,
        { outline: Z },
      ),
    ),
    c.add(
      t(
        n('iA|fsSash', () =>
          s(V(d0(0.02, L) + 0.016, 0.05, 5, 24, 10), [0, 0.02, 0], [f / 2, 0, 0], [1, J, 1]),
        ),
        P,
      ),
    ));
  const U = s0(new n0());
  (U.position.set(0.24, 0, w(0) * 0.7),
    (U.rotation.y = 0.75),
    c.add(U),
    U.add(
      t(
        n('iA|fsKnot', () =>
          m([
            s(D(0.055, 10, 8), [0, 0, 0.02], null, [1.3, 1, 0.8]),
            s(I(0.065, 0.34, 0.018), [-0.02, -0.18, 0.02], [0, 0, 0.1]),
            s(I(0.055, 0.28, 0.018), [0.04, -0.15, 0.025], [0, 0, -0.14]),
          ]),
        ),
        P,
        { outline: Z },
      ),
    ));
  const R = L0(..._t),
    o = L0(...Gt),
    u = 0.26,
    h = 0.24,
    E = (i, Y, F, j) =>
      d
        ? m([s(h0(i, Y, F, 6, !0), [0, -F / 2, 0]), s(D(j, 6, 4), [0, 0, 0])])
        : e
          ? s(h0(i, Y, F + i, 6), [0, -F / 2, 0])
          : s(I(i * 1.8, F + i, i * 1.8), [0, -F / 2, 0]),
    B = n('iA|fsLtUpper', () => E(0.046, 0.04, u, 0.05)),
    e0 = n('iA|fsLtFore', () => E(0.042, 0.034, h, 0.044)),
    r0 = n('iA|fsLtVeinU', () => s(I(0.018, u * 0.75, 0.014), [0, -u / 2, 0.036])),
    b = n('iA|fsLtVeinF', () => s(I(0.016, h * 0.7, 0.014), [0, -h / 2, 0.032])),
    _ = -h - 0.085,
    q = n('iA|fsLtFist', () =>
      m([
        e ? s(D(1, 8, 6), [0, _, 0], null, [0.105, 0.095, 0.095]) : s(I(0.19, 0.17, 0.17), [0, _ - 0.01, 0]),
        ...(d
          ? [-1.5, -0.5, 0.5, 1.5].map((i) =>
              s(I(0.042, 0.06, 0.075), [i * 0.047, _ - 0.075 + Math.abs(i) * 0.008, 0.03], [0.25, 0, 0]),
            )
          : e
            ? [s(I(0.18, 0.06, 0.075), [0, _ - 0.072, 0.03], [0.25, 0, 0])]
            : []),
        ...(e ? [s(I(0.042, 0.11, 0.05), [0.1, _ - 0.01, 0.05], [0.15, 0, 0.3])] : []),
      ]),
    ),
    k0 = n('iA|fsLtRim', () =>
      l0.insideOut(
        e
          ? s(D(1, 8, 6), [0, _ - 0.015, 0.012], null, [0.128, 0.12, 0.116])
          : s(I(0.235, 0.215, 0.215), [0, _ - 0.012, 0]),
      ),
    ),
    l = n('iA|fsLtWrist', () => s(V(0.048, 0.014, 3, 8, 6), [0, -h + 0.005, 0], [f / 2, 0, 0])),
    G = [],
    W = [
      [-1, 0.44, -0.17, [-0.2, 1.62, -0.1, 1.5], [-1.05, 1.5, -0.1, 0.2]],
      [1, 0.44, -0.17, [-0.2, 1.62, -0.1, 1.5], [-1.05, 1.5, -0.1, 0.2]],
      [-1, 0.3, -0.19, [-0.55, 1.2, -1.05, 0], [-1.35, 0.55, -0.15, 0]],
      [1, 0.3, -0.19, [-0.55, 1.2, -1.05, 0], [-1.35, 0.55, -0.15, 0]],
    ];
  for (const [i, Y, F, j, Z0] of W) {
    const X0 = s0(new n0());
    (X0.position.set(i * (Y > 0.4 ? 0.21 : 0.15), Y, F),
      c.add(X0),
      X0.add(t(B, R, { outline: !1, cast: !1 })),
      d && X0.add(t(r0, o, { outline: !1, cast: !1 })));
    const g0 = s0(new n0());
    (g0.position.set(0, -u, 0),
      X0.add(g0),
      g0.add(t(e0, R, { outline: !1, cast: !1 })),
      d && g0.add(t(b, o, { outline: !1, cast: !1 })),
      g0.add(t(q, o, { outline: !1, cast: !1 })),
      g0.add(t(k0, R, { outline: !1, cast: !1 })),
      d && g0.add(t(l, t0, { outline: !1, cast: !1 })),
      G.push({ j: X0, el: g0, sx: i, rest: j, thrust: Z0, sc: Y > 0.4 ? 1.15 : 1 }));
  }
  for (const i of [a.handR, a.handL])
    e &&
      i.add(
        t(
          n('iA|fsKnGlow', () => s(I(0.12, 0.016, 0.02), [0, -0.07, 0.09])),
          L0(...ut),
          { outline: !1, cast: !1 },
        ),
      );
  const c0 = new f0();
  (c0.position.set(0, -0.08, 0.04), a.handR.add(c0));
  const m0 = new f0();
  (m0.position.set(0, -0.08, 0.04), a.handL.add(m0));
  const u0 = new f0();
  (u0.position.set(0, -0.15, 0.06), a.kneeR.add(u0));
  const lt = new f0();
  (lt.position.set(0, 0.16, 0.42),
    X.add(lt),
    (a.anchors.weaponTip = c0),
    (a.anchors.fistR = c0),
    (a.anchors.fistL = m0),
    (a.anchors.footR = u0),
    (a.anchors.eye = lt));
  let dt = !1,
    j0 = 0;
  ((a.preBake = () => {
    for (const i of G) i.j.scale.setScalar(1);
  }),
    a.sec.push((i, Y) => {
      const F = i.time + i.seed,
        j = q0(i),
        Z0 = i.act === 'spin' ? at(i, 'spin', 0.1, 0.9) : 0;
      (_0(
        k,
        a.spinG,
        0.85,
        0.2 + j * 0.75 + Math.sin(F * 9) * 0.08 * j + Z0 * 0.25,
        Math.sin(F * 1.1) * 0.08 + Z0 * 0.3,
        0.12,
        i,
        0,
        1 + j,
      ),
        U.rotation.set(-0.15 - j * 0.7 + Math.sin(F * 2) * 0.06, 0.75, Math.sin(F * 1.5) * 0.08),
        v.rotation.set(-0.1 - j * 0.6 + Math.sin(F * 1.7) * 0.05, -0.6, Math.sin(F * 1.3) * 0.06),
        (j0 += ((dt && !i.dead ? 1 : 0) - j0) * (1 - Math.exp(-6 * (Y || 0)))),
        Y === 0 && (j0 = dt ? 1 : 0));
      let X0 = 0;
      if (i.act === 'attack' || i.act === 'attack2') {
        const b0 = i.actT / i.actDur;
        X0 = R0(0.28, 0.42, b0) * (1 - R0(0.6, 0.95, b0));
      } else if (i.act === 'cast' || i.act === 'dash') X0 = at(i, i.act, 0.35, 0.85);
      else if (i.act === 'castUp') {
        const b0 = i.actT / i.actDur;
        X0 = R0(0.75, 0.84, b0);
      }
      const g0 = R0(0, 1, j0);
      for (let b0 = 0; b0 < G.length; b0++) {
        const { j: ft, el: Qt, sx: pt, rest: Xt, thrust: $t, sc: Jt } = G[b0],
          rt = Math.sin(F * 1.6 + b0 * 1.3) * 0.06,
          te = X0 * (b0 < 2 ? 0.85 : 1),
          $0 = (ct, gt) => gt + (Xt[ct] - gt) * g0 + ($t[ct] - Xt[ct]) * te;
        (ft.scale.setScalar(Math.max(1e-4, g0 * Jt)),
          ft.rotation.set($0(0, 0.3) + rt * 0.4, 0, pt * ($0(1, 0.3) + rt)),
          Qt.rotation.set($0(2, 0) - rt * 0.5, 0, pt * $0(3, 0)));
      }
    }));
  const B0 = U0(a, {
      styleObj: Ve,
      radius: 1,
      runHz: 1.4,
      stride: 0.95,
      lean: 1.2,
      bob: 1,
      kMul: 1.25,
      deadLift: 0.36,
      pelvisY: 0.55,
      rest: Ce,
      opts: g,
      key: 'inkA_fist',
      runPose: M({ TY: 0, HY: 0 }),
      postAct(i, Y, F) {
        if (i.act === 'cast') {
          const j = 1 - R0(0.3, 0.42, F);
          ((Y[z.SRX] += (0.45 - Y[z.SRX]) * j),
            (Y[z.ERX] += (-1.9 - Y[z.ERX]) * j),
            (Y[z.SRZ] += (0.15 - Y[z.SRZ]) * j),
            (Y[z.TY] += (-0.45 - Y[z.TY]) * j),
            (Y[z.HY] += (0.35 - Y[z.HY]) * j));
        }
      },
    }),
    Q0 = Ee(B0, [
      { rgb: ut, gain: 1.7, add: 0.2 },
      { rgb: _t, gain: 0.78, add: 0, mul: [1, 0.7, 0.6] },
      { rgb: Gt, gain: 1, add: 0, mul: [1, 2.3, 1.6] },
    ]);
  (Q0.set(16738858),
    (B0.setAura = (i) => Q0.set(i)),
    (B0.setArms = (i) => {
      dt = !!i;
    }));
  const zt = B0.setDead;
  B0.setDead = (i) => {
    (zt(i), Q0.dim(i ? 0.35 : 1));
  };
  const jt = B0.dispose;
  return (
    (B0.dispose = () => {
      (jt(), Q0.dispose());
    }),
    B0
  );
}
const It = { ogre: Ze, needle: Te, bell: Ye, general: Ge, fist: xe };
function a1(g, e = {}) {
  return (It[g] || (g = 'ogre'), ie(e), It[g](e));
}
export { n1 as NOTES, t1 as STYLE, e1 as WHO, a1 as make };
