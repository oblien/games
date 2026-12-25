import {
  G as u0,
  D as P0,
  c as tt,
  as as M0,
  e as _t,
  T as Kt,
  P as Pt,
  i as Wt,
  ad as zt,
  aF as Nt,
  V as A0,
  Q as Ot,
  C as Ft,
  k as Vt,
  l as mt,
} from './three.module-DmVVhVvg.js';
import { K as s0 } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    begin: Ut,
    buildBiped: nt,
    finish: et,
    geo: i,
    merged: b,
    xf: r,
    part: e,
    sph: K,
    cyl: m0,
    capsule: qt,
    boxG: S0,
    coneAt: l0,
    rodBetween: G0,
    torusRaw: t0,
    gem: H0,
    sg: r0,
    sphPart: Rt,
    revolve: q0,
    K: Y,
    mirror: Q0,
    basic: x0,
    basicHDR: B0,
    J: L0,
    outlineThin: _,
    outlineMed: I0,
    onSurf: J0,
    torsoR: E0,
    hornGeo: at,
    hairCapGeo: st,
    hairSheetGeo: it,
    hangDown: $0,
    crossCollar: ut,
    torsoBandGeo: jt,
    CI: w0,
    TORSO_SZ: p0,
    HEAD_R: rt,
    HIT: Et,
    BL2_W: Qt,
    BL2_S: Jt,
  } = s0,
  L = Math.PI,
  dt = L * 2,
  yt = 0.92,
  Zt = 0.96,
  kn = {
    id: 'ink',
    letter: 'A',
    name: { en: 'The Ink Demons', vi: 'Mặc Ma' },
    pitch: {
      en: 'The demons of a wuxia demon cult: almost human, beautiful and wrong. Bone-pale skin marked with brushed ink, long hair, slender horns and eyes that glow gold or red, dressed in moonlit white, silver, indigo and violet with a stroke of cinnabar; they menace by stillness and speed.',
      vi: 'Lũ ma đầu của một tà giáo giang hồ: gần như người, đẹp mà sai lệch. Da trắng như xương điểm những nét mực vẩy bút, tóc dài, sừng mảnh, mắt rực vàng hay đỏ, khoác sắc trăng bạc, trắng ngà, chàm và tím, điểm một nét son; đáng sợ ở sự tĩnh lặng và tốc độ.',
    },
  },
  bn = ['spider', 'incense', 'drum', 'painter'],
  Cn = {
    spider: {
      en: 'Thiên Ti Chu Nương, the Spider Lady of a Thousand Threads: a demoness in violet with blue-black hair coiled in two rings, red eyes and two bone horns hooked forward like fangs, rising from the body of a great spider. Eight bone-white legs dipped in ink at the tips carry a pale abdomen brushed with an ink demon mask; her claws are jade.',
      vi: 'Thiên Ti Chu Nương: nữ quỷ vận áo tím, tóc đen ánh lam vấn hai vòng, mắt đỏ, đôi sừng xương cong về phía trước như nanh, mọc lên từ thân một con nhện khổng lồ. Tám chân trắng như xương, đầu chân nhúng mực, đỡ cái bụng nhện nhợt nhạt vẽ mặt quỷ bằng mực; móng vuốt nàng xanh màu ngọc bích.',
    },
    incense: {
      en: 'Mê Hương Quỷ, the Incense Demon: a slight, smiling demon in pale lavender robes with long drooping sleeves, half-closed glowing eyes, long silver-lilac hair, ink horns curling down past his ears and burning incense sticks in his topknot. He swings a great pierced jade censer on a long gold chain; embers glow through it and smoke always rises from it.',
      vi: 'Mê Hương Quỷ: con quỷ mảnh khảnh, miệng mỉm cười, khoác áo bào tím nhạt với tay áo dài rủ xuống, mắt lim dim ánh vàng, tóc dài màu bạc ánh tím, đôi sừng mực cong rủ qua mang tai, trên búi tóc cắm mấy nén hương đang cháy. Hắn vung chiếc lư hương ngọc bích chạm thủng trên sợi xích vàng dài; than hồng le lói bên trong và khói không lúc nào ngừng bốc lên.',
    },
    drum: {
      en: 'Lôi Cổ Quỷ, the Thunder-Drum Demon: a burly, storm-pale demon with a mane that billows like a storm cloud, zigzag bone horns like lightning and gold eyes, forked ink lightning brushed over his bare chest and arms. A gold ring on his back carries seven cinnabar drums, each marked with a lightning bolt, arching over his head; he beats them with two heavy bone drumsticks.',
      vi: 'Lôi Cổ Quỷ: con quỷ vạm vỡ, da trắng xám như trời giông, bờm tóc cuộn bồng như mây giông, đôi sừng xương gấp khúc như tia chớp, mắt vàng; những tia chớp chẻ nhánh bằng mực vẽ khắp ngực trần và cánh tay. Sau lưng hắn, một vòng khung vàng mang bảy chiếc trống sơn son vẽ tia chớp xếp thành vòng cung qua đầu; hắn nện trống bằng hai chiếc dùi xương nặng trịch.',
    },
    painter: {
      en: "Họa Bì Thư Sinh, the Painted-Skin Scholar: a tall, handsome young scholar in a white robe brushed with ink mountains, his hair in a scholar's topknot under a small silver crown with indigo ribbons, a scroll of painted soldiers trailing from one hand and a cinnabar brush as long as a spear in the other. Enraged, the skin splits down his face: half of it is a jade-green demon with a burning red eye, a fang and a horn torn up through his hair.",
      vi: 'Họa Bì Thư Sinh: chàng thư sinh cao gầy, tuấn tú, áo bào trắng vẽ núi non bằng mực, tóc búi kiểu thư sinh cài mũ bạc nhỏ buông hai dải lụa chàm, một tay buông cuộn tranh vẽ binh lính, tay kia cầm cây bút lông cán son dài như ngọn giáo. Khi nổi giận, lớp da trên mặt nứt toạc: một nửa là mặt quỷ xanh ngọc với con mắt đỏ rực, chiếc răng nanh và cái sừng đâm xuyên qua tóc.',
    },
  },
  D0 = 2367548,
  Ht = 1183260,
  V0 = 13120811,
  $t = 9314850,
  K0 = 14463567,
  a0 = 15657180,
  gt = 13485236,
  Bt = 11844811,
  tn = 14936304,
  O0 = 3095420,
  j0 = 5531308,
  N0 = 7097506,
  nn = 4600174,
  F0 = 6275744,
  Tt = [2.3, 1.55, 0.35],
  vt = [2.6, 0.32, 0.18],
  W = (d, n, c) => {
    const m = c <= d ? 0 : c >= n ? 1 : (c - d) / (n - d);
    return m * m * (3 - 2 * m);
  },
  pt = (d, n, c) => (d < n ? n : d > c ? c : d),
  z = (d, n, c) => d + (n - d) * c,
  _0 = (d, n, c = 0.12, m = 0.85) =>
    d.act === n ? W(0, c, d.actT / d.actDur) * (1 - W(m, 1, d.actT / d.actDur)) : 0,
  ct = (d) => W(0, 0.1, d) * (1 - W(0.62, 1, d)),
  ht = (d) => W(0.3, 0.42, d);
function ot(d) {
  let n = d.run;
  if (d.act === 'dash' || d.act === 'spin') {
    const c = d.actT / d.actDur;
    n = Math.max(n, W(0, 0.15, c) * (1 - W(0.8, 1, c)));
  }
  return n;
}
function T0(d, n, c, m, Z) {
  const T = [];
  let y = d;
  for (let A = 0; A < c; A++) {
    const G = L0(new u0());
    (A === 0 ? G.position.set(n[0], n[1], n[2]) : (G.position.y = -m[A - 1]),
      y.add(G),
      Z(G, A),
      T.push(G),
      (y = G));
  }
  return T;
}
function Z0(d, n, c, m, Z, T, y, A = 0, G = 1) {
  const v = y.time + y.seed;
  $0(d[0], n, c, m, Z);
  for (let R = 1; R < d.length; R++)
    d[R].rotation.set(
      T * R * 0.5 + Math.sin(v * 2.3 - R * 0.9 + A) * 0.12 * G,
      0,
      Math.sin(v * 1.7 - R * 0.8 + A) * 0.1 * G,
    );
}
function v0(d, n, c, m = 0, Z = 0, T = null, y = null) {
  const A = new M0();
  return (
    y ? J0(A, n, c, m, Z, y[0], y[1], y[2]) : J0(A, n, c, m, Z),
    T && A.scale.set(T[0], T[1], T[2]),
    A.updateMatrix(),
    d.clone().applyMatrix4(A.matrix)
  );
}
function ft(d, n, c, m, Z) {
  return i('iC|ink|' + d, () => {
    const T = [],
      y = [],
      A = [],
      G = new A0(),
      v = new A0(),
      R = new A0(),
      f = new A0(),
      u = new A0(),
      g = new A0(),
      x = (E, F) => {
        const Q = F * (E.length - 1),
          q = Math.min(E.length - 2, Math.floor(Q)),
          i0 = Q - q;
        return [E[q][0] + (E[q + 1][0] - E[q][0]) * i0, E[q][1] + (E[q + 1][1] - E[q][1]) * i0];
      },
      B = (E, F, Q) => {
        const q = n(F) + Z;
        return Q.set(Math.sin(E) * q, F, Math.cos(E) * q * c);
      };
    for (const E of m) {
      const F = E.p,
        Q = Math.max(1, Math.round(r0(3, 1, 2) * (F.length - 1))),
        q = T.length / 3;
      for (let i0 = 0; i0 <= Q; i0++) {
        const o0 = i0 / Q,
          [U, R0] = x(F, o0);
        (B(U, R0, G), v.set(Math.sin(U), 0, Math.cos(U) / c).normalize());
        const [k0, b0] = x(F, Math.max(0, o0 - 0.5 / Q)),
          [c0, n0] = x(F, Math.min(1, o0 + 0.5 / Q));
        if (
          (R.subVectors(B(c0, n0, g), B(k0, b0, u)).normalize(),
          f
            .crossVectors(v, R)
            .normalize()
            .multiplyScalar((E.w[0] + (E.w[1] - E.w[0]) * o0) / 2),
          T.push(G.x - f.x, G.y - f.y, G.z - f.z, G.x + f.x, G.y + f.y, G.z + f.z),
          y.push(v.x, v.y, v.z, v.x, v.y, v.z),
          i0)
        ) {
          const N = q + i0 * 2;
          A.push(N - 2, N, N - 1, N - 1, N, N + 1);
        }
      }
    }
    const V = new Vt();
    return (
      V.setAttribute('position', new mt(T, 3)),
      V.setAttribute('normal', new mt(y, 3)),
      V.setIndex(A),
      V
    );
  });
}
const en = (d, n, c, m = 0.011) => ft('t|' + d + '|' + n, (Z) => E0(Z, n), p0, c, m),
  Yt = (d, n, c) => ft('l|' + d + '|' + n, () => n, 1, c, 0.005),
  At = (d, n, c, m, Z, T = 0.008) => ft('s|' + d, (y) => n + (c - n) * pt((0.05 - y) / m, 0, 1), p0, Z, T);
function g0(d, n, c = null, m = 0.008) {
  return i('iC|hink|' + d, () => {
    const Z = [];
    for (const T of n) {
      const y = T.p,
        A = y.length - 1;
      for (let G = 0; G < A; G++) {
        const [v, R] = y[G],
          [f, u] = y[G + 1],
          g = T.w[0] + (T.w[1] - T.w[0]) * ((G + 0.5) / A);
        Z.push(
          v0(
            new Pt(Math.hypot(f - v, u - R) + g * 0.55, g),
            (v + f) / 2,
            (R + u) / 2,
            m,
            Math.atan2(u - R, f - v),
            null,
            c,
          ),
        );
      }
    }
    return b(Z);
  });
}
const St = (d) =>
  s0.LV === 2 || d.length <= 3 ? d : d.filter((n, c) => c === 0 || c === d.length - 1 || c % 2 === 0);
function W0(d, n) {
  const c = [];
  for (const m of n.sides || [-1, 1]) {
    const Z = new u0();
    n.abc
      ? J0(Z, m * n.x, n.y, n.lift ?? -0.006, m * (n.roll || 0), n.abc[0], n.abc[1], n.abc[2])
      : J0(Z, m * n.x, n.y, n.lift ?? -0.006, m * (n.roll || 0));
    const T = s0.LV ? K(1, 10, 7) : H0(1, 6, 1);
    (Z.add(e(T, x0(n.socket ?? Ht), { outline: !1, scale: [n.w * 1.32, n.h * 1.5, 0.03] })),
      Z.add(e(T, n.glow, { outline: !1, cast: !1, pos: [0, 0, 0.012], scale: [n.w, n.h, 0.03] })),
      n.slit &&
        Z.add(
          e(s0.LV ? K(1, 8, 6) : H0(1, 4, 1), x0(1444364), {
            outline: !1,
            pos: [0, 0, 0.026],
            scale: [n.w * 0.2, n.h * 0.9, 0.016],
          }),
        ),
      n.glint &&
        s0.LV &&
        Z.add(
          e(K(1, 6, 4), x0(16777215), {
            outline: !1,
            pos: [-n.w * 0.3, n.h * 0.3, 0.03],
            scale: [n.w * 0.22, n.h * 0.3, 0.01],
          }),
        ),
      (n.parent ? n.parent(m) : d).add(Z),
      c.push(Z));
  }
  return c;
}
function z0(d, n, c, m, Z) {
  const T = new A0(n[0] - d[0], n[1] - d[1], n[2] - d[2]),
    y = T.length(),
    A = new tt(m, c, y, Z, 1, !0);
  return (
    A.deleteAttribute('uv'),
    A.translate(0, y / 2, 0),
    A.applyQuaternion(new Ot().setFromUnitVectors(new A0(0, 1, 0), T.normalize())),
    A.translate(d[0], d[1], d[2]),
    A
  );
}
function Dt(d, n, c, m, Z, T) {
  const y = d.M,
    A = i('iC|' + n + 'Drape', () => {
      const v = new tt(0.085, 0.17, 0.3, r0(12, 6, 8), 1, !0);
      return (v.deleteAttribute('uv'), v.translate(0, -0.15, 0), v.scale(1, 1, 0.6), v);
    }),
    G = i('iC|' + n + 'DrapeHem', () =>
      r(t0(0.17, 0.018, 4, 16, 8), [0, -0.3, 0], [L / 2, 0, 0], [1, 1, 0.6]),
    );
  return [d.elR, d.elL].map((v) =>
    T0(v, [0, 0, 0], T, [0.29, 0.22], (R, f) => {
      f === 0
        ? (R.add(e(A, y.t(c, { side: P0 }), { outline: _ })), R.add(e(G, y.t(Z), { outline: !1 })))
        : R.add(
            e(
              i('iC|' + n + 'DrapeTail' + f, () => r(S0(0.32 - f * 0.06, 0.24, 0.022), [0, -0.1, -0.06])),
              y.t(f % 2 ? m : c, { side: P0 }),
              { outline: _ },
            ),
          );
    }),
  );
}
function U0(d, n, c, m, Z = 1) {
  const T = n[0] - d[0],
    y = n[1] - d[1],
    A = Math.hypot(T, y),
    G = -y / A,
    v = T / A,
    R = [d];
  for (let f = 1; f <= c; f++) {
    const u = f / (c + 1),
      g = (f % 2 ? 1 : -1) * Z * m;
    R.push([d[0] + T * u + G * g, d[1] + y * u + v * g]);
  }
  return (R.push(n), R);
}
function lt() {
  return i('iC|boltShape', () => {
    const d = [
        [0.1, 0.5],
        [0.36, 0.5],
        [0.13, 0.09],
        [0.33, 0.09],
        [-0.2, -0.5],
        [-0.03, -0.05],
        [-0.24, -0.05],
      ],
      n = new Wt(d.map(([m, Z]) => new zt(m, Z))),
      c = new Nt(n);
    return (c.deleteAttribute('uv'), c);
  });
}
const an = Y({
    BX: 0.12,
    BY: 0,
    HX: -0.12,
    TX: 0.04,
    SRX: -0.75,
    SRZ: 0.42,
    ERX: -1.25,
    SLX: -0.55,
    SLZ: 0.5,
    ELX: -1.35,
  }),
  wt = Y({ SRX: -2.5, SRZ: 0.9, ERX: -1.1, TY: -0.5, HY: 0.3, BX: -0.05, SLX: -0.6, SLZ: 0.5, ELX: -1.3 }),
  kt = Y({ SRX: -1.25, SRZ: -0.2, ERX: -0.1, TY: 0.55, HY: -0.4, BX: 0.4, SLX: -0.3, SLZ: 0.7, ELX: -1.2 }),
  sn = {
    atk: [wt, kt],
    atk2: [Q0(wt), Q0(kt)],
    cast: Y({
      SRX: -1.45,
      SRZ: 0.5,
      ERX: -0.15,
      TY: 0.2,
      HY: -0.2,
      BX: 0.22,
      SLX: -0.4,
      SLZ: 0.75,
      ELX: -1,
      HX: -0.1,
    }),
    castUp: [
      Y({ SRX: -2.7, SLX: -2.7, SRZ: 0.75, SLZ: 0.75, ERX: -0.6, ELX: -0.6, HX: -0.35, BX: -0.15, TX: -0.1 }),
      Y({ SRX: -1.2, SLX: -1.2, SRZ: 0.35, SLZ: 0.35, ERX: -0.2, ELX: -0.2, BX: 0.55, TX: 0.12, HX: -0.15 }),
    ],
    spin: Y({ SRX: -0.2, SLX: -0.2, SRZ: 1.4, SLZ: 1.4, ERX: -0.3, ELX: -0.3, BX: 0.05, HX: 0 }),
    dash: Y({ BX: 0.55, HX: -0.45, SRX: -2, SLX: -2, SRZ: 0.35, SLZ: 0.35, ERX: -0.25, ELX: -0.25 }),
    hit: Y({
      BX: -0.3,
      HX: -0.3,
      TX: -0.12,
      SRZ: 0.75,
      SLZ: 0.75,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -1.2,
      ELX: -1.2,
    }),
  },
  on = Y({
    BY: 0,
    BX: 0.5,
    BYAW: 0,
    BZ: 0.1,
    BF: 0,
    TX: 0.15,
    TY: 0,
    TZ: 0,
    HX: 0.35,
    HY: 0.35,
    HZ: 0.1,
    SRX: -0.25,
    SLX: -0.35,
    SRZ: 0.35,
    SLZ: 0.45,
    SRY: 0,
    SLY: 0,
    ERX: -0.3,
    ELX: -0.4,
  });
function ln(d) {
  const n = s0.LV,
    c = n === 2,
    m = 15920356,
    Z = 3422586,
    T = 4870036,
    y = 13225947,
    A = 1.55,
    G = 0.92,
    v = 0.32,
    R = [0.13, 0.14],
    f = nt({
      scale: A,
      tw: G,
      top: N0,
      skirt: { color: nn, bot: 0.47, len: 0.22, jag: 0.035 },
      arms: { upper: N0, shoulder: N0, forearm: m, hand: m, thick: 0.98, cuff: F0 },
      face: { none: !0, skin: m },
    }),
    { M: u, torso: g, head: x, rig: B } = f,
    V = u.t(D0),
    E = u.t(V0),
    F = u.t(a0),
    Q = u.t(F0),
    q = u.t(N0);
  (u.t(m),
    (f.eyes = W0(x, { x: 0.155, y: -0.035, w: 0.072, h: 0.038, roll: 0.4, glow: B0(...vt), slit: !0 })),
    x.add(
      e(
        g0('spFace', [
          ...[-1, 1].map((t) => ({
            p: [
              [t * 0.075, 0.065],
              [t * 0.16, 0.085],
              [t * 0.26, 0.11],
            ],
            w: [0.024, 0.012],
          })),
          ...[-1, 1].flatMap((t) => [
            {
              p: [
                [t * 0.24, -0.01],
                [t * 0.3, 0.04],
                [t * 0.33, 0.12],
                [t * 0.37, 0.15],
              ],
              w: [0.018, 0.006],
            },
            {
              p: [
                [t * 0.24, -0.06],
                [t * 0.3, -0.07],
                [t * 0.33, -0.13],
                [t * 0.37, -0.15],
              ],
              w: [0.016, 0.005],
            },
          ]),
        ]),
        V,
        { outline: !1 },
      ),
    ),
    x.add(
      e(
        i('iC|spLips', () => v0(S0(0.07, 0.02, 0.016), 0, -0.19, 0.004)),
        x0(V0),
        { outline: !1 },
      ),
    ),
    n &&
      x.add(
        e(
          i('iC|spFangs', () =>
            b([-1, 1].map((t) => l0(s0.headPt(t * 0.035, -0.2, -0.004), [t * 0.1, -1, 0.3], 0.05, 0.012, 4))),
          ),
          u.t(a0),
          { outline: !1 },
        ),
      ));
  const i0 = (t) => [
    [t * 0.15, 0.28, 0.22],
    [t * 0.21, 0.42, 0.25],
    [t * 0.21, 0.53, 0.33],
    [t * 0.15, 0.56, 0.44],
    [t * 0.09, 0.5, 0.52],
  ];
  (x.add(
    e(
      i('iC|spHorns', () => b([-1, 1].flatMap((t) => at(St(i0(t).slice(0, 4)), 0.045, 0.024, r0(7, 4, 5))))),
      F,
      { outline: _ },
    ),
  ),
    x.add(
      e(
        i('iC|spHornTips', () =>
          b(
            [-1, 1].map((t) => {
              const X = i0(t)[3],
                a = i0(t)[4];
              return l0(X, [a[0] - X[0], a[1] - X[1], a[2] - X[2]], 0.12, 0.026, 6);
            }),
          ),
        ),
        V,
        { outline: !1 },
      ),
    ),
    x.add(
      e(
        i('iC|spHair', () =>
          b([
            st(0.42, 0.452, 0.55),
            s0.bang(-0.1, 0.2, 0.06, 0.3, 0.3, 0.32),
            s0.bang(0.1, 0.2, 0.06, 0.3, 0.3, 0.32),
            ...[-1, 1].map((t) => l0([t * 0.37, 0.06, 0.12], [t * 0.1, -1, 0.04], 0.42, 0.07, 6)),
            ...[-1, 1].map((t) =>
              r(t0(0.12, 0.05, 6, 16, 10), [t * 0.2, 0.47, -0.08], [0.15, L / 2, t * -0.35]),
            ),
            r(K(0.12, 12, 8), [0, 0.36, -0.2], null, [1.4, 0.7, 1]),
          ]),
        ),
        u.t(Z),
        { outline: I0 },
      ),
    ),
    n &&
      x.add(
        e(
          i('iC|spPins', () =>
            b(
              [-1, 1].flatMap((t) => [
                G0([t * 0.06, 0.42, -0.1], [t * 0.36, 0.55, -0.06], 0.014, 5),
                r(K(0.03, 8, 6), [t * 0.37, 0.555, -0.06]),
              ]),
            ),
          ),
          Q,
          { outline: !1 },
        ),
      ));
  const o0 = T0(x, [0, 0.12, -0.36], c ? 3 : 2, [0.24, 0.24], (t, X) => {
    t.add(
      e(it('iC|spTail' + X, 0.27, 0.15 - X * 0.03, 0.11 - X * 0.03, 0.45), u.t(X % 2 ? T : Z), {
        outline: _,
      }),
    );
  });
  (ut(f, a0, 0.05),
    g.add(
      e(
        i('iC|spSash', () =>
          r(t0(E0(0.06, G) + 0.014, 0.045, 5, 22, 10), [0, 0.06, 0], [L / 2, 0, 0], [1, p0, 1]),
        ),
        E,
      ),
    ));
  const U = (t) => E0(t, G) * p0;
  (g.add(
    e(
      i('iC|spDrop', () =>
        b([
          G0([0, 0.05, U(0.05) + 0.03], [0, -0.06, U(0.05) + 0.04], 0.01, 4),
          r(K(0.04, 10, 8), [0, -0.1, U(0.05) + 0.045], null, [1, 1.35, 1]),
          l0([0, -0.07, U(0.05) + 0.045], [0, 1, 0], 0.06, 0.03, 6),
        ]),
      ),
      Q,
      { outline: !1 },
    ),
  ),
    n &&
      B.add(
        e(
          i('iC|spHem', () => r(t0(0.44 * G, 0.022, 4, 22, 10), [0, -0.16, 0], [L / 2, 0, 0], [1, p0, 1])),
          u.t(a0),
          { outline: !1 },
        ),
      ));
  const R0 = i('iC|spFlare', () => {
    const t = new tt(0.07, 0.13, 0.13, r0(12, 6, 8), 1, !0);
    return (t.deleteAttribute('uv'), t.translate(0, -0.12, 0), t);
  });
  for (const t of [f.shR, f.shL])
    (t.add(e(R0, u.t(N0, { side: P0 }), { outline: _ })),
      n &&
        t.add(
          e(
            i('iC|spFlareHem', () => r(t0(0.13, 0.016, 4, 14, 8), [0, -0.185, 0], [L / 2, 0, 0])),
            F,
            { outline: !1 },
          ),
        ));
  for (const t of [f.elR, f.elL])
    t.add(
      e(
        Yt('spArm', 0.058, [
          {
            p: [
              [0.2, -0.02],
              [0.6, -0.05],
              [0.4, -0.1],
              [0.8, -0.13],
            ],
            w: [0.02, 0.008],
          },
          {
            p: [
              [L + 0.2, -0.03],
              [L + 0.6, -0.07],
              [L + 0.3, -0.12],
            ],
            w: [0.018, 0.006],
          },
        ]),
        V,
        { outline: !1 },
      ),
    );
  const k0 = i('iC|spClaws', () =>
    b([-1.5, -0.5, 0.5, 1.5].map((t) => l0([t * 0.032, -0.05, 0.04], [t * 0.18, -1, 0.55], 0.16, 0.016, 4))),
  );
  for (const t of [f.handR, f.handL]) t.add(e(k0, Q, { outline: _ }));
  const b0 = new M0();
  (b0.position.set(0, -0.12, 0.08), f.handR.add(b0), (f.anchors.weaponTip = b0));
  const c0 = L0(new u0());
  ((c0.position.y = v), f.spinG.add(c0));
  const n0 = [0.26, 0.15, 0.3],
    N = 0;
  (c0.add(
    e(
      i('iC|spCara', () => r(K(1, 18, 12), [0, 0, N], null, n0)),
      u.t(y),
      { outline: I0 },
    ),
  ),
    n &&
      c0.add(
        e(
          i('iC|spCaraInk', () =>
            g0(
              'spCaraInkF',
              [
                ...[-1, 1].map((t) => ({
                  p: [
                    [t * 0.06, -0.15],
                    [t * 0.12, 0],
                    [t * 0.1, 0.15],
                    [t * 0.04, 0.22],
                  ],
                  w: [0.03, 0.01],
                })),
              ],
              [n0[0], n0[2], n0[1]],
              0.006,
            )
              .clone()
              .rotateX(-L / 2)
              .translate(0, 0, N),
          ),
          V,
          { outline: !1 },
        ),
      ),
    c0.add(
      e(
        i('iC|spEyes', () =>
          b(
            [
              [-0.06, 0.06],
              [0.06, 0.06],
              [-0.11, 0.02],
              [0.11, 0.02],
              [-0.03, 0.1],
              [0.03, 0.1],
            ]
              .slice(0, n ? 6 : 4)
              .map(([t, X]) =>
                v0(K(0.024, 6, 4), t, X, 0.004, 0, [1, 1, 0.5], [n0[0], n0[1], n0[2]]).translate(0, 0, N),
              ),
          ),
        ),
        B0(...Tt),
        { outline: !1, cast: !1 },
      ),
    ));
  const J = L0(new u0());
  (J.position.set(0, 0.06, -0.2), c0.add(J));
  const $ = new u0();
  ($.position.set(0, 0.16, -0.46), ($.rotation.x = 0.32), J.add($));
  const I = [0.47, 0.38, 0.52];
  ($.add(
    e(
      i('iC|spAbd', () => r(K(1, 22, 16), null, null, I)),
      F,
      { outline: I0 },
    ),
  ),
    $.add(
      e(
        i('iC|spPedicel', () => r(m0(0.1, 0.13, 0.2, 10), [0, -0.08, 0.48], [L / 2 - 0.3, 0, 0])),
        u.t(y),
        { outline: !1 },
      ),
    ),
    $.add(
      e(
        i('iC|spMask', () =>
          g0(
            'spMaskF',
            [
              ...[-1, 1].flatMap((t) => [
                {
                  p: [
                    [t * 0.05, 0.02],
                    [t * 0.13, 0.06],
                    [t * 0.22, 0.12],
                    [t * 0.26, 0.17],
                  ],
                  w: [0.07, 0.02],
                },
                {
                  p: [
                    [t * 0.04, 0.12],
                    [t * 0.12, 0.2],
                    [t * 0.2, 0.26],
                    [t * 0.24, 0.36],
                    [t * 0.2, 0.42],
                  ],
                  w: [0.045, 0.006],
                },
                {
                  p: [
                    [t * 0.24, -0.04],
                    [t * 0.3, -0.12],
                    [t * 0.27, -0.2],
                    [t * 0.21, -0.19],
                    [t * 0.22, -0.14],
                  ],
                  w: [0.035, 0.012],
                },
                {
                  p: [
                    [t * 0.11, -0.2],
                    [t * 0.1, -0.29],
                  ],
                  w: [0.045, 0.004],
                },
              ]),
              {
                p: [
                  [-0.2, -0.14],
                  [-0.1, -0.2],
                  [0, -0.22],
                  [0.1, -0.2],
                  [0.2, -0.14],
                ],
                w: [0.035, 0.035],
              },
              {
                p: [
                  [0, 0.3],
                  [0, 0.4],
                  [0.02, 0.46],
                ],
                w: [0.04, 0.006],
              },
            ],
            [I[0], I[2], I[1]],
            0.008,
          )
            .clone()
            .rotateX(-L / 2),
        ),
        V,
        { outline: !1 },
      ),
    ),
    n &&
      $.add(
        e(
          i('iC|spSeal', () =>
            v0(S0(0.075, 0.075, 0.014), 0, 0.2, 0.01, 0.785, null, [I[0], I[2], I[1]]).rotateX(-L / 2),
          ),
          E,
          { outline: !1 },
        ),
      ),
    $.add(
      e(
        i('iC|spSpinner', () =>
          b([
            l0([0, -0.06, -0.48], [0, -0.3, -1], 0.12, 0.07, 7),
            ...(n ? [-1, 1].map((t) => l0([t * 0.04, -0.1, -0.46], [t * 0.3, -0.5, -1], 0.09, 0.03, 5)) : []),
          ]),
        ),
        u.t(Bt),
        { outline: _ },
      ),
    ));
  const H = new M0();
  (H.position.set(0, -0.09, -0.6), $.add(H), (f.anchors.spinner = H));
  const j = [],
    d0 = r0(8, 4, 6);
  for (const t of [-1, 1])
    for (let X = 0; X < 4; X++) {
      const a = [0.75, 1.2, 1.7, 2.2][X],
        s = t * n0[0] * Math.sin(a) * 0.86,
        p = N + n0[2] * Math.cos(a) * 0.86,
        l = 0.02,
        S = [0.55, 0.5, 0.52, 0.57][X],
        w = [1.08, 1, 1.02, 1.1][X],
        h = [1.08, 1.15, 1.15, 1.08][X],
        D = L0(new u0());
      ((D.rotation.order = 'YXZ'),
        D.position.set(s, l, p),
        c0.add(D),
        D.add(
          e(
            i('iC|spFemur' + X, () =>
              b([
                z0([0, 0, -0.04], [0, 0, S], 0.068, 0.052, d0),
                ...(n ? [r(K(0.07, 8, 6), [0, 0, 0])] : []),
              ]),
            ),
            F,
            { outline: _ },
          ),
        ));
      const O = L0(new u0());
      ((O.position.z = S),
        D.add(O),
        O.add(
          e(
            i('iC|spTibia' + X, () =>
              b([
                z0([0, 0, -0.02], [0, 0, w * 0.64], 0.052, 0.042, d0),
                ...(c ? [r(K(0.06, 8, 6), [0, 0, 0])] : []),
              ]),
            ),
            F,
            { outline: _ },
          ),
        ),
        O.add(
          e(
            i('iC|spTarsus' + X, () =>
              b([
                z0([0, 0, w * 0.62], [0, 0, w * 0.9], 0.044, 0.026, d0),
                l0([0, 0, w * 0.9], [0, 0, 1], w * 0.12, 0.026, 5),
              ]),
            ),
            V,
            { outline: _ },
          ),
        ),
        c &&
          O.add(
            e(
              i('iC|spKneeBand' + X, () => r(t0(0.05, 0.016, 3, 10, 6), [0, 0, w * 0.62])),
              q,
              { outline: !1 },
            ),
          ),
        j.push({
          fe: D,
          kn: O,
          sx: t,
          i: X,
          x0: s,
          y0: l,
          z0: p,
          Lf: S,
          Lt: w,
          elev0: h,
          yaw0: t * [0.8, 1.35, 1.95, 2.55][X],
          grp: (X + (t > 0 ? 1 : 0)) & 1,
        }));
    }
  const f0 = new M0();
  (f0.position.set(0, 0.05, 0), x.add(f0), (f.anchors.head = f0));
  const P = { pitch: 0, lift: 0, abd: 0, legs: j.map(() => [0, 0, 0]) },
    o = j.map(() => [0, 0, 0]),
    C = (t, X) => (t < 0 ? X : 4 + X);
  return (
    f.sec.push((t, X) => {
      const a = t.time + t.seed,
        s = t.act ? t.actT / t.actDur : 0,
        p = ot(t);
      let l = 0,
        S = 0,
        w = Math.sin(a * 1.3) * 0.04;
      for (const k of o) k.fill(0);
      if (t.run > 0.01) {
        for (let k = 0; k < 8; k++) {
          const M = t.runPh * 2 + (j[k].grp ? L : 0);
          ((o[k][0] += Math.sin(M) * 0.32 * t.run), (o[k][1] += Math.max(0, Math.cos(M)) * 0.42 * t.run));
        }
        w += Math.sin(t.runPh * 4) * 0.04 * t.run;
      }
      if (
        ((o[0][1] += (Math.sin(a * 1.7) * 0.5 + 0.5) * 0.12 * (1 - t.run)),
        (o[4][1] += (Math.sin(a * 1.7 + 2) * 0.5 + 0.5) * 0.12 * (1 - t.run)),
        t.act === 'attack' || t.act === 'attack2')
      ) {
        const k = t.act === 'attack' ? C(-1, 0) : C(1, 0),
          M = ct(s),
          h0 = ht(s);
        ((o[k][1] += z(1.15, 0.2, h0) * M),
          (o[k][2] += z(-0.15, -1.15, h0) * M),
          (o[k][0] += z(-0.1, 0.45, h0) * M),
          (l += z(-0.08, 0.1, h0) * M),
          (S += z(0.03, -0.04, h0) * M));
      } else if (t.act === 'cast') {
        const k = _0(t, 'cast');
        ((w += 0.5 * k), (S -= 0.04 * k), (l += 0.06 * k));
      } else if (t.act === 'castUp') {
        const k = W(0, 0.15, s),
          M = W(0.75, 0.84, s);
        ((l += z(-0.5, 0.12, M) * k), (S += z(0.16, -0.06, M) * k), (w += z(-0.25, 0.12, M) * k));
        for (const h0 of [-1, 1]) {
          const y0 = o[C(h0, 0)],
            X0 = o[C(h0, 1)];
          ((y0[1] += z(1.15, 0.05, M) * k),
            (y0[2] += z(-0.9, -0.55, M) * k),
            (y0[0] += z(0.1, 0.35, M) * k),
            (X0[1] += z(0.6, 0, M) * k),
            (X0[2] += z(-0.4, -0.2, M) * k));
        }
      } else if (t.act === 'spin') {
        const k = _0(t, 'spin', 0.1, 0.9);
        for (const M of o) ((M[1] += 0.4 * k), (M[2] -= 0.55 * k));
        S += 0.06 * k;
      } else if (t.act === 'dash') {
        const k = W(0, 0.15, s) * (1 - W(0.25, 0.38, s)),
          M = W(0.25, 0.38, s) * (1 - W(0.66, 0.8, s)),
          h0 = W(0.66, 0.8, s) * (1 - W(0.85, 1, s));
        ((S += -0.12 * k + 0.3 * M - 0.08 * h0), (l += -0.15 * M + 0.08 * h0));
        for (const y0 of j) {
          const X0 = o[C(y0.sx, y0.i)];
          ((X0[2] += 0.25 * k),
            y0.i < 2
              ? ((X0[1] += 0.55 * M), (X0[2] -= 0.75 * M), (X0[0] += 0.3 * M))
              : ((X0[1] -= 0.3 * M), (X0[2] -= 0.6 * M), (X0[0] -= 0.3 * M)));
        }
      } else if (t.act === 'hit') {
        const k = s < 0.2 ? W(0, 0.2, s) : 1 - W(0.2, 1, s);
        ((l -= 0.18 * k), (o[0][1] += 0.35 * k), (o[4][1] += 0.35 * k));
      }
      if (t.dead) {
        const k = t.deadAmt;
        ((l = 0.05 * k), (S = -0.25 * k), (w = -0.1 * k));
        for (const M of j) {
          const h0 = o[C(M.sx, M.i)];
          ((h0[0] = 0), (h0[1] = 0.45 * k), (h0[2] = 1.35 * k));
        }
      }
      const h =
        X > 0 ? 1 - Math.exp(-(t.act === 'attack' || t.act === 'attack2' ? 26 : t.act ? 16 : 10) * X) : 1;
      ((P.pitch += (l - P.pitch) * h), (P.lift += (S - P.lift) * h), (P.abd += (w - P.abd) * h));
      for (let k = 0; k < 8; k++) for (let M = 0; M < 3; M++) P.legs[k][M] += (o[k][M] - P.legs[k][M]) * h;
      const D = t.P,
        O = v + D[w0.BY] * 0.6 + P.lift,
        C0 = D[w0.BF];
      (c0.position.set(0, O, C0), c0.rotation.set(P.pitch, 0, 0), (J.rotation.x = P.abd));
      const e0 = Math.cos(P.pitch),
        Y0 = Math.sin(P.pitch);
      (B.position.set(0, O + R[0] * e0 - R[1] * Y0, C0 + R[0] * Y0 + R[1] * e0),
        (B.rotation.x += P.pitch * 0.75));
      for (let k = 0; k < 8; k++) {
        const M = j[k],
          [h0, y0, X0] = P.legs[k],
          Lt = M.yaw0 - M.sx * h0,
          Gt = -P.pitch * Math.cos(Lt),
          xt = O + M.y0 * e0 + M.z0 * Math.sin(-P.pitch) + 0,
          Xt = M.elev0 + Gt,
          It = Math.asin(pt((xt + M.Lf * Math.sin(Xt)) / M.Lt, -1, 1));
        (M.fe.rotation.set(-(M.elev0 + y0), Lt, 0), (M.kn.rotation.x = Xt + It + X0));
      }
      Z0(
        o0,
        f.spinG,
        0.8,
        0.25 + p * 0.7 + Math.sin(a * 8) * 0.06 * p,
        Math.sin(a * 1.1) * 0.1,
        0.1,
        t,
        0,
        1 + p,
      );
    }),
    et(f, {
      styleObj: sn,
      radius: 1.3,
      runHz: 1.5,
      stride: 0,
      lean: 0.5,
      bob: 0.7,
      kMul: 1.3,
      deadLift: 0,
      deadRot: 0,
      deadKeys: on,
      pelvisY: v + R[0],
      rest: an,
      opts: d,
      key: 'inkC_spider',
      runPose: Y({ SRX: -0.85, SLX: -0.85, SRZ: 0.45, SLZ: 0.45, ERX: -1.25, ELX: -1.25, BX: 0.1 }),
      postAct(t, X, a) {
        if (t.act === 'cast') {
          const s = W(0.15, 0.6, a);
          ((X[w0.SRZ] += (-0.45 + 1.7 * s) * (1 - W(0.9, 1, a))),
            (X[w0.TY] += (0.5 - 1 * s) * (1 - W(0.9, 1, a))));
        }
      },
    })
  );
}
const rn = Y({
    SRX: -1.2,
    SRZ: 0.62,
    ERX: -0.75,
    SLX: -0.2,
    SLZ: 0.28,
    ELX: -1.25,
    HZ: 0.14,
    HX: 0.1,
    TX: -0.03,
    BX: -0.02,
    LRZ: 0.04,
    LLZ: 0.04,
  }),
  dn = {
    atk: [
      Y({ SRX: -2.3, SRZ: 0.55, ERX: -0.7, TY: -0.45, HY: 0.3, BX: -0.06 }),
      Y({ SRX: -1.35, SRZ: -0.05, ERX: -0.1, TY: 0.45, HY: -0.3, BX: 0.2, BF: 0.1, LRX: -0.3, KR: 0.3 }),
    ],
    atk2: [
      Y({ SRX: -1.2, SRZ: -0.45, ERX: -1.1, TY: 0.5, HY: -0.3 }),
      Y({ SRX: -1.3, SRZ: 1.3, ERX: -0.1, TY: -0.5, HY: 0.3, BX: 0.1 }),
    ],
    cast: Y({
      SLX: -1.45,
      SLZ: -0.3,
      ELX: -1.75,
      HX: 0.2,
      HY: -0.2,
      HZ: 0.05,
      BX: 0.12,
      TY: 0.2,
      SRX: -0.8,
      SRZ: 0.45,
      ERX: -0.8,
    }),
    castUp: [
      Y({
        SRX: -3,
        SRZ: 0.12,
        ERX: -0.15,
        HX: -0.45,
        BX: -0.12,
        TX: -0.06,
        SLX: -0.5,
        SLZ: 0.6,
        ELX: -0.9,
        HZ: 0,
      }),
      Y({
        SRX: -1.35,
        SRZ: 0.1,
        ERX: -0.1,
        BX: 0.35,
        BY: -0.1,
        HX: 0.05,
        SLX: -0.3,
        SLZ: 0.5,
        LRX: -0.3,
        LLX: -0.3,
        KR: 0.4,
        KL: 0.4,
      }),
    ],
    spin: Y({ SRX: -0.1, SRZ: 1.45, ERX: -0.05, SLX: 0.1, SLZ: 0.85, ELX: -0.5, BX: 0.04, HX: -0.05, HZ: 0 }),
    dash: Y({
      BX: 0.35,
      BY: -0.04,
      BF: 0.12,
      HX: -0.25,
      HZ: 0,
      SRX: 0.55,
      SLX: 0.75,
      SRZ: 0.35,
      SLZ: 0.35,
      ERX: -0.3,
      ELX: -0.3,
      LRX: -0.15,
      LLX: 0.2,
      KR: 0.1,
      KL: 0.1,
    }),
    hit: Y({
      BX: -0.18,
      BY: -0.03,
      HX: -0.25,
      TX: -0.1,
      SRZ: 0.5,
      SLZ: 0.55,
      SRX: -0.8,
      SLX: -0.45,
      ERX: -0.9,
      ELX: -0.8,
    }),
  };
function cn(d) {
  const n = s0.LV,
    c = n === 2,
    m = 15854566,
    Z = 14472942,
    T = 12169688,
    y = 12432606,
    A = 14077934,
    G = 9734340,
    v = 15526134,
    R = 6539686,
    f = 1.8,
    u = 0.88,
    g = { top: 0.28 * u, bot: 0.58 * u, len: 0.43 },
    x = nt({
      scale: f,
      tw: u,
      top: y,
      skirt: { color: y, bot: 0.58, len: g.len, jag: 0 },
      legs: { thigh: y, shin: y, foot: D0, thick: 1 },
      arms: { upper: y, shoulder: y, forearm: y, hand: m, thick: 0.95 },
      face: { none: !0, skin: m },
    }),
    { M: B, torso: V, head: E, rig: F } = x,
    Q = B.t(D0),
    q = B.t(V0),
    i0 = B.t(K0),
    o0 = B.t(j0);
  (B.t(G),
    (x.eyes = W0(E, { x: 0.15, y: -0.055, w: 0.074, h: 0.017, roll: -0.12, glow: B0(1.9, 1.3, 0.35) })),
    E.add(
      e(
        g0('inLids', [
          ...[-1, 1].map((o) => ({
            p: [
              [o * 0.06, -0.03],
              [o * 0.14, -0.022],
              [o * 0.22, -0.04],
              [o * 0.26, -0.07],
            ],
            w: [0.022, 0.016],
          })),
          ...[-1, 1].map((o) => ({
            p: [
              [o * 0.07, 0.05],
              [o * 0.15, 0.065],
              [o * 0.24, 0.045],
            ],
            w: [0.016, 0.008],
          })),
        ]),
        Q,
        { outline: !1 },
      ),
    ),
    E.add(
      e(
        i('iC|inSmile', () => v0(s0.arcG(0.045, 0.016, n ? 6 : 3, L * 0.7), 0, -0.2, 0.006)),
        x0($t),
        { outline: !1 },
      ),
    ),
    E.add(
      e(
        g0('inWisp', [
          {
            p: [
              [0, 0.08],
              [0.018, 0.12],
              [-0.008, 0.165],
              [0.016, 0.215],
              [0.05, 0.235],
              [0.064, 0.205],
              [0.044, 0.19],
            ],
            w: [0.026, 0.012],
          },
        ]),
        Q,
        { outline: !1 },
      ),
    ));
  const U = (o) => [
    [o * 0.3, 0.24, 0.06],
    [o * 0.42, 0.27, -0.04],
    [o * 0.5, 0.19, -0.14],
    [o * 0.52, 0.05, -0.15],
    [o * 0.47, -0.05, -0.08],
  ];
  (E.add(
    e(
      i('iC|inHorns', () => b([-1, 1].flatMap((o) => at(St(U(o)), 0.05, 0.016, r0(7, 4, 5))))),
      Q,
      { outline: _ },
    ),
  ),
    E.add(
      e(
        i('iC|inHair', () =>
          b([
            st(0.4, 0.452, 0.56),
            s0.bang(-0.12, 0.24, 0.07, 0.28, 0.4, 0.32),
            s0.bang(0.12, 0.24, 0.07, 0.28, 0.4, 0.32),
            ...[-1, 1].map((o) => l0([o * 0.36, 0.08, 0.08], [o * 0.14, -1, 0.1], 0.66, 0.085, 6)),
            r(K(0.11, 12, 8), [0, 0.44, -0.12], null, [1, 0.85, 1]),
          ]),
        ),
        B.t(Z),
        { outline: I0 },
      ),
    ),
    E.add(
      e(
        i('iC|inKnotBand', () => r(t0(0.085, 0.022, 4, 12, 8), [0, 0.38, -0.12], [L / 2 - 0.3, 0, 0])),
        o0,
        { outline: !1 },
      ),
    ));
  const R0 = [
    [-0.09, 0.53, -0.2],
    [0.03, 0.58, -0.17],
    [0.12, 0.51, -0.21],
  ];
  (E.add(
    e(
      i('iC|inSticks', () => b(R0.map((o) => G0([0, 0.4, -0.12], o, 0.012, 4)))),
      q,
      { outline: !1 },
    ),
  ),
    E.add(
      e(
        i('iC|inEmbers', () =>
          b(R0.map((o) => r(H0(0.022, 5, 1), [o[0] * 1.07, o[1] + 0.012, o[2] * 1.03], null, [1, 1.4, 1]))),
        ),
        B0(2.4, 0.9, 0.3),
        { outline: !1, cast: !1 },
      ),
    ),
    n &&
      E.add(
        e(
          i('iC|inStickSmoke', () =>
            b([r(K(0.03, 8, 6), [0.045, 0.65, -0.17]), r(K(0.022, 8, 6), [0, 0.7, -0.15])]),
          ),
          B.t(v),
          { outline: !1, cast: !1 },
        ),
      ));
  const k0 = T0(E, [0, 0.06, -0.37], c ? 4 : 3, c ? [0.27, 0.27, 0.25] : [0.36, 0.34], (o, C) => {
    const t = c ? 4 : 3,
      X = c ? 0.29 : 0.38;
    o.add(
      e(
        it(
          `iC|inHairB${t}_${C}`,
          X,
          0.22 - (C / t) * 0.07,
          Math.max(0.08, 0.22 - ((C + 1) / t) * 0.09),
          0.35,
        ),
        B.t(C % 2 ? T : Z),
        { outline: _ },
      ),
    );
  });
  (ut(x, j0, 0.055),
    V.add(
      e(
        i('iC|inUnder', () =>
          r(t0(0.155, 0.02, 4, 18, 8), [0, 0.45, 0.012], [L / 2 + 0.25, 0, 0], [1, 0.92, 1]),
        ),
        B.t(a0),
        { outline: !1 },
      ),
    ),
    V.add(
      e(
        i('iC|inSash', () =>
          r(t0(E0(0.08, u) + 0.014, 0.05, 5, 22, 10), [0, 0.08, 0], [L / 2, 0, 0], [1, p0, 1]),
        ),
        q,
      ),
    ));
  const c0 = T0(V, [0.07, 0.04, ((o) => E0(o, u) * p0)(0.04) + 0.03], c ? 3 : 2, [0.15, 0.15], (o, C) => {
    o.add(
      e(
        i('iC|inSashT' + C, () =>
          b([
            r(S0(0.07, 0.17, 0.018), [-0.025, -0.07, 0], [0, 0, 0.06]),
            r(S0(0.06, 0.15, 0.018), [0.035, -0.06, 0.008], [0, 0, -0.08]),
          ]),
        ),
        q,
        { outline: C ? !1 : _ },
      ),
    );
  });
  F.add(
    e(
      i('iC|inHem', () =>
        r(t0(g.bot + 0.004, 0.03, 4, 26, 12), [0, 0.05 - g.len + 0.035, 0], [L / 2, 0, 0], [1, p0, 1]),
      ),
      o0,
      { outline: !1 },
    ),
  );
  const n0 = (o, C, t) =>
    [
      [0, 0],
      [0.14, 0.05],
      [0.26, 0.02],
      [0.3, -0.03],
      [0.26, -0.065],
      [0.21, -0.05],
      [0.22, -0.02],
    ].map(([X, a]) => [o + X * t, C + a * t * 0.55]);
  F.add(
    e(
      At(
        'inHemCurls' + u,
        g.top,
        g.bot,
        g.len,
        Array.from({ length: c ? 8 : 6 }, (o, C) => ({
          p: n0((C / (c ? 8 : 6)) * dt, -0.21, 1.3),
          w: [0.03, 0.012],
        })),
      ),
      Q,
      { outline: !1 },
    ),
  );
  const N = Dt(x, 'in', y, A, j0, c ? 3 : 2),
    J = c ? 4 : 3,
    $ = c ? 0.095 : 0.125,
    I = T0(x.handR, [0, -0.06, 0.02], J, Array(J).fill($), (o, C) => {
      o.add(
        e(
          i('iC|inChain' + $, () =>
            b([
              G0([0, 0, 0], [0, -$, 0], 0.016, 4),
              ...(c ? [r(t0(0.03, 0.01, 3, 8, 5), [0, -$ * 0.5, 0], [0, C % 2 ? L / 2 : 0, 0])] : []),
            ]),
          ),
          i0,
          { outline: !1 },
        ),
      );
    }),
    H = 0.18,
    j = L0(new u0());
  ((j.position.y = -$ - H - 0.03),
    I[J - 1].add(j),
    j.add(
      e(
        i('iC|inCenser', () => r(K(H, 18, 12), null, null, [1, 0.92, 1])),
        B.t(R),
        { outline: I0 },
      ),
    ),
    j.add(
      e(
        i('iC|inCenserGold', () =>
          b([
            r(t0(H + 0.004, 0.018, 4, 22, 10), [0, 0, 0], [L / 2, 0, 0]),
            ...(c ? [0, L / 2].map((o) => r(t0(H * 0.97, 0.011, 3, 20, 8), [0, 0, 0], [0, o, 0])) : []),
            r(m0(0.05, 0.07, 0.05, 10), [0, H * 0.9, 0]),
            r(t0(0.03, 0.01, 3, 10, 6), [0, H * 0.9 + 0.05, 0]),
            r(K(0.035, 8, 6), [0, -H * 0.92, 0]),
            l0([0, -H * 0.92 - 0.03, 0], [0, -1, 0], 0.05, 0.02, 5),
          ]),
        ),
        i0,
        { outline: _ },
      ),
    ),
    j.add(
      e(
        i('iC|inEmbersC', () => {
          const o = n ? 6 : 4,
            C = [];
          for (const [t, X] of [
            [0.45, 0],
            [-0.4, 0.5],
          ])
            for (let a = 0; a < o; a++) {
              const s = ((a + X) / o) * dt,
                p = H * Math.sqrt(1 - t * t) * 1,
                l = t * H * 0.92;
              C.push(r(K(1, 6, 4), [Math.sin(s) * p, l, Math.cos(s) * p], [0, s, 0], [0.026, 0.02, 0.012]));
            }
          return b(C);
        }),
        B0(2.5, 1.05, 0.3),
        { outline: !1, cast: !1 },
      ),
    ),
    n &&
      j.add(
        e(
          i('iC|inTassel', () =>
            b([
              G0([0, -H * 0.92 - 0.05, 0], [0, -H * 0.92 - 0.08, 0], 0.012, 4),
              l0([0, -H * 0.92 - 0.16, 0], [0, 1, 0], 0.09, 0.035, 6),
            ]),
          ),
          q,
          { outline: !1 },
        ),
      ));
  const d0 = L0(new u0());
  ((d0.position.y = H * 0.9 + 0.06), j.add(d0));
  const f0 = [];
  for (let o = 0; o < 4; o++) {
    const C = L0(new u0());
    (d0.add(C),
      f0.push(C),
      C.add(
        e(
          i('iC|inPuff', () =>
            c
              ? b([K(1, 10, 7), r(K(0.7, 8, 6), [0.6, 0.15, 0.2]), r(K(0.65, 8, 6), [-0.55, 0.1, -0.15])])
              : n
                ? b([K(1, 8, 6), r(H0(0.7, 6, 1), [0.6, 0.1, 0.1])])
                : H0(1, 6, 2),
          ),
          B.t(v),
          { outline: !1, cast: !1 },
        ),
      ));
  }
  ((x.anchors.censer = j), (x.anchors.weaponTip = j));
  const P = { rx: 0, rz: 0 };
  return (
    x.sec.push((o, C) => {
      const t = o.time + o.seed,
        X = ot(o),
        a = o.act ? o.actT / o.actDur : 0;
      let s = Math.sin(t * 1.05) * 0.2 + 0.4 * o.run + Math.sin(o.runPh * 2) * 0.08 * o.run,
        p = Math.sin(t * 0.75) * 0.12 + 0.06,
        l = 7,
        S = 0;
      if (o.act === 'attack') {
        const h = ct(a),
          D = ht(a);
        ((s = z(s, z(1.6, -1.55, D), h)), (l = 16));
      } else if (o.act === 'attack2') {
        const h = ct(a),
          D = ht(a);
        ((p = z(p, z(1.1, -1.55, D), h)), (s = z(s, -0.3, h)), (l = 16));
      } else if (o.act === 'spin') {
        const h = _0(o, 'spin', 0.1, 0.9);
        ((p = z(p, -1.45, h)), (s = z(s, 0.15, h)), (S = h), (l = 22));
      } else if (o.act === 'castUp') {
        const h = W(0.05, 0.25, a) * (1 - W(0.72, 0.8, a)),
          D = o.actT * 13;
        ((s = z(s, Math.cos(D) * 1.5, h)),
          (p = z(p, Math.sin(D) * 1.5, h)),
          (S = h),
          (l = h > 0.5 ? 60 : 14));
        const O = W(0.75, 0.84, a);
        ((s = z(s, -1, O)), (p = z(p, 0, O)));
      } else if (o.act === 'dash') {
        const h = _0(o, 'dash');
        ((s = z(s, 1.15, h)), (l = 12));
      } else if (o.act === 'cast') {
        const h = _0(o, 'cast');
        s = z(s, 0.15, h);
      }
      o.dead && ((s = 0), (p = 0));
      const w = C > 0 ? 1 - Math.exp(-l * C) : 1;
      ((P.rx += (s - P.rx) * w), (P.rz += (p - P.rz) * w), $0(I[0], x.spinG, 1, P.rx, P.rz));
      for (let h = 1; h < J; h++)
        I[h].rotation.set(
          (Math.sin(t * 2.1 - h) * 0.08 + (P.rx - s) * 0.25) * (1 - S),
          0,
          ((P.rz - p) * 0.25 + Math.sin(t * 1.6 - h) * 0.05) * (1 - S),
        );
      $0(d0, x.spinG, 1, -P.rx * 0.25, -P.rz * 0.25);
      for (let h = 0; h < 4; h++) {
        const D = (t * 0.38 + h / 4) % 1,
          O = Math.pow(Math.sin(L * Math.min(1, D * 1.15)), 0.6) * (0.06 + D * 0.11) * (o.dead ? 0.3 : 1);
        (f0[h].position.set(
          Math.sin(t * 1.3 + h * 2.1) * 0.07 * D,
          0.02 + D * 0.62,
          Math.cos(t * 1.1 + h) * 0.05 * D,
        ),
          f0[h].scale.set(Math.max(1e-4, O * 1.25), Math.max(1e-4, O * 0.8), Math.max(1e-4, O * 1.25)));
      }
      for (let h = 0; h < 2; h++)
        Z0(
          N[h],
          x.spinG,
          0.85,
          0.05 + X * 0.9 + Math.sin(t * 6 + h) * 0.06 * X,
          h ? 0.1 : -0.1,
          0.05,
          o,
          h * 1.3,
          0.6 + X,
        );
      (Z0(
        k0,
        x.spinG,
        0.85,
        0.12 + X * 0.8 + Math.sin(t * 7) * 0.05 * X,
        Math.sin(t * 0.9) * 0.06,
        0.06,
        o,
        0,
        0.6 + X,
      ),
        Z0(c0, x.spinG, 0.8, -0.05 + X * 0.7, Math.sin(t * 1.2) * 0.08, 0.04, o, 0.5, 0.6 + X));
    }),
    (x.preBake = () => {
      for (const o of f0) o.scale.setScalar(1);
    }),
    et(x, {
      styleObj: dn,
      radius: 0.85,
      holdR: !0,
      nod: !0,
      runHz: 1,
      stride: 0.32,
      lean: 0.4,
      bob: 0.35,
      kMul: 0.65,
      deadLift: 0.3,
      rest: rn,
      opts: d,
      key: 'inkC_incense',
      runPose: Y({ SLX: 0.45, SLZ: 0.3, ELX: -0.4, HZ: 0.06 }),
    })
  );
}
const hn = Y({
    SRX: -0.55,
    SRZ: 0.55,
    ERX: -1.15,
    WR: 0.55,
    SLX: -0.55,
    SLZ: 0.55,
    ELX: -1.15,
    WL: 0.55,
    BX: 0.08,
    BY: -0.05,
    LRZ: 0.28,
    LLZ: 0.28,
    KR: 0.38,
    KL: 0.38,
    LRX: -0.18,
    LLX: -0.18,
  }),
  bt = Y({
    SRX: -2.75,
    SRZ: 0.45,
    ERX: -0.75,
    WR: -0.45,
    TY: -0.5,
    HY: 0.4,
    BX: -0.08,
    SLX: -0.6,
    SLZ: 0.6,
    ELX: -1.2,
  }),
  Ct = Y({
    SRX: -0.95,
    SRZ: -0.1,
    ERX: -0.15,
    WR: 2.2,
    TY: 0.5,
    HY: -0.4,
    BX: 0.3,
    BF: 0.15,
    BY: -0.1,
    LRX: -0.45,
    KR: 0.6,
    SLX: -0.3,
    SLZ: 0.7,
    ELX: -1,
  }),
  un = {
    atk: [bt, Ct],
    atk2: [Q0(bt), Q0(Ct)],
    cast: Y({
      SRX: -0.35,
      SRZ: 1.95,
      ERX: -1.25,
      WR: -0.2,
      SLX: -0.35,
      SLZ: 1.95,
      ELX: -1.25,
      WL: -0.2,
      HX: -0.2,
      BX: -0.04,
      TX: -0.04,
    }),
    castUp: [
      Y({
        SRX: -2.95,
        SLX: -2.95,
        SRZ: 0.35,
        SLZ: 0.35,
        ERX: -0.45,
        ELX: -0.45,
        WR: -0.4,
        WL: -0.4,
        HX: -0.45,
        BX: -0.15,
        BY: 0.03,
      }),
      Y({
        SRX: -1,
        SLX: -1,
        SRZ: 0.15,
        SLZ: 0.15,
        ERX: -0.1,
        ELX: -0.1,
        WR: 2.2,
        WL: 2.2,
        BX: 0.55,
        BY: -0.18,
        TX: 0.12,
        LRX: -0.55,
        LLX: -0.55,
        KR: 0.9,
        KL: 0.9,
        LRZ: 0.4,
        LLZ: 0.4,
      }),
    ],
    spin: Y({
      SRZ: 1.45,
      SLZ: 1.45,
      SRX: 0,
      SLX: 0,
      ERX: -0.1,
      ELX: -0.1,
      WR: 1.57,
      WL: 1.57,
      BX: 0.05,
      LRZ: 0.25,
      LLZ: 0.25,
      KR: 0.3,
      KL: 0.3,
    }),
    dash: Y({
      BX: 0.6,
      BY: -0.12,
      BF: 0.2,
      HX: -0.5,
      SRX: -1.5,
      SLX: -1.5,
      SRZ: 0.3,
      SLZ: 0.3,
      ERX: -0.6,
      ELX: -0.6,
      WR: 1.6,
      WL: 1.6,
      LRX: -0.9,
      KR: 0.9,
      LLX: 0.7,
      KL: 0.4,
    }),
    hit: Et,
  };
function pn(d) {
  const n = s0.LV,
    c = n === 2,
    m = 14081257,
    Z = 15133427,
    T = 9346246,
    y = 11845599,
    A = 7174824,
    G = 1.84,
    v = 1.5,
    R = nt({
      scale: G,
      tw: v,
      top: m,
      skirt: { color: O0, bot: 0.42, len: 0.2, jag: 0 },
      legs: { thigh: O0, shin: a0, foot: m, thick: 1.55 },
      arms: { upper: m, shoulder: m, forearm: Bt, hand: m, thick: 1.65, wide: !0, cuff: K0 },
      face: { none: !0, skin: m },
      headGeo: () =>
        i('iC|drHead', () => r(n === 0 ? new _t(rt, 10, 6) : K(rt, 26, 16), null, null, [1, yt, Zt])),
    }),
    { M: f, torso: u, head: g, rig: x } = R,
    B = f.t(D0),
    V = f.t(V0),
    E = f.t(K0),
    F = f.t(a0),
    Q = f.t(m);
  ((R.eyes = W0(g, { x: 0.155, y: -0.03, w: 0.075, h: 0.042, roll: 0.3, glow: B0(...Tt) })),
    g.add(
      e(
        g0(
          'drBrows',
          [-1, 1].map((a) => ({
            p: [
              [a * 0.06, 0.04],
              [a * 0.15, 0.075],
              [a * 0.25, 0.13],
              [a * 0.29, 0.17],
            ],
            w: [0.045, 0.014],
          })),
        ),
        B,
        { outline: !1 },
      ),
    ),
    g.add(
      e(
        i('iC|drMouth', () => b([v0(S0(0.17, 0.05, 0.014), 0, -0.2, 0.004)])),
        x0(Ht),
        { outline: !1 },
      ),
    ),
    g.add(
      e(
        i('iC|drTeeth', () =>
          b([
            v0(S0(0.15, 0.018, 0.016), 0, -0.186, 0.008),
            ...[-1, 1].map((a) => l0(s0.headPt(a * 0.06, -0.18, 0.004), [0, -1, 0.25], 0.06, 0.016, 4)),
          ]),
        ),
        f.t(a0),
        { outline: !1 },
      ),
    ),
    g.add(
      e(
        i('iC|drNose', () => r(K(0.05, 10, 8), [0, -0.085, 0.405], null, [1.3, 0.8, 0.8])),
        Q,
        { outline: !1 },
      ),
    ),
    g.add(
      e(
        i('iC|drBrowMark', () => v0(lt(), 0, 0.22, 0.008, 0, [0.15, 0.15, 1])),
        f.t(K0),
        { outline: !1 },
      ),
    ));
  const q = (a) => [
    [a * 0.2, 0.3, 0.08],
    [a * 0.3, 0.45, 0.04],
    [a * 0.24, 0.55, -0],
    [a * 0.37, 0.7, -0.06],
    [a * 0.33, 0.82, -0.1],
  ];
  (g.add(
    e(
      i('iC|drHorns', () => b([-1, 1].flatMap((a) => at(q(a).slice(0, 4), 0.06, 0.034, r0(7, 4, 5))))),
      F,
      { outline: _ },
    ),
  ),
    g.add(
      e(
        i('iC|drHornTips', () =>
          b(
            [-1, 1].map((a) => {
              const s = q(a)[3],
                p = q(a)[4];
              return l0(s, [p[0] - s[0], p[1] - s[1], p[2] - s[2]], 0.15, 0.035, 6);
            }),
          ),
        ),
        E,
        { outline: _ },
      ),
    ),
    g.add(
      e(
        i('iC|drEars', () =>
          b([-1, 1].map((a) => l0([a * 0.38, -0.04, -0.02], [a, 0.5, -0.3], 0.18, 0.06, 6))),
        ),
        Q,
        { outline: _ },
      ),
    ),
    g.add(
      e(
        i('iC|drMane', () =>
          b([
            r(st(0.5, 0.455, 0.56), null, null, [1.04, 1, 1]),
            ...[
              [0, 0.4, -0.06, 0.2],
              [-0.21, 0.33, -0.16, 0.17],
              [0.21, 0.33, -0.16, 0.17],
              [0, 0.26, -0.33, 0.2],
              [-0.31, 0.13, -0.27, 0.15],
              [0.31, 0.13, -0.27, 0.15],
              [0, 0, -0.4, 0.16],
              [-0.17, 0.48, -0.28, 0.13],
              [0.17, 0.48, -0.28, 0.13],
            ]
              .filter((a, s) => c || s < 7)
              .map(([a, s, p, l]) => r(K(l, 10, 7), [a, s, p])),
          ]),
        ),
        f.t(T),
        { outline: I0 },
      ),
    ),
    c &&
      g.add(
        e(
          i('iC|drManeHi', () =>
            b(
              [
                [0, 0.5, -0.02, 0.12],
                [-0.13, 0.43, 0.04, 0.1],
                [0.13, 0.43, 0.04, 0.1],
              ].map(([a, s, p, l]) => r(K(l, 8, 6), [a, s, p])),
            ),
          ),
          f.t(y),
          { outline: _ },
        ),
      ));
  const i0 = T0(g, [0, 0.1, -0.4], c ? 3 : 2, [0.2, 0.2], (a, s) => {
      a.add(
        e(it('iC|drTail' + s, 0.24, 0.16 - s * 0.03, 0.12 - s * 0.03, 0.8), f.t(s % 2 ? A : T), {
          outline: n ? _ : !1,
        }),
      );
    }),
    o0 = (a) => E0(a, v) * p0;
  n &&
    u.add(
      e(
        i('iC|drPecs', () =>
          b(
            [-1, 1].map((a) =>
              r(K(0.15, 14, 10), [a * 0.19, 0.35, o0(0.35) - 0.1], [0, a * 0.3, 0], [1.2, 0.62, 0.55]),
            ),
          ),
        ),
        f.t(Z),
        { outline: !1 },
      ),
    );
  const U = (a, s, p, l, S, w, h, D) => {
    const O = U0(a, s, p, l, S);
    return [
      { p: O, w: [0.045, 0.012] },
      { p: U0(O[w], h, D, l * 0.7, -S), w: [0.03, 0.008] },
    ];
  };
  u.add(
    e(
      en('drBolts', v, [
        ...[-1, 1].flatMap((a) =>
          U([a * 0.95, 0.46], [a * 0.12, 0.08], n ? 4 : 3, 0.05, a, 2, [a * 0.62, 0.06], 1),
        ),
        ...U([L, 0.47], [L + 0.08, 0.05], n ? 4 : 3, 0.07, 1, 1, [L - 0.55, 0.12], 2),
        ...U([L + 0.5, 0.44], [L + 0.85, 0.12], 2, 0.06, -1, 1, [L + 0.35, 0.2], 1),
      ]),
      B,
      { outline: !1 },
    ),
  );
  for (const [a, s] of [
    [R.shR, 1],
    [R.shL, -1],
  ])
    a.add(
      e(
        Yt('drArm' + s, 0.105, [
          { p: U0([-s * 1.3, 0.04], [-s * 1, -0.2], n ? 3 : 2, 0.35, s), w: [0.04, 0.012] },
          { p: U0([-s * 0.2, -0.02], [s * 0.3, -0.15], 2, 0.3, -s), w: [0.03, 0.01] },
        ]),
        B,
        { outline: !1 },
      ),
    );
  const R0 = [
    [
      [1.05, 0.47],
      [0.6, 0.38],
      [0.15, 0.27],
      [-0.35, 0.15],
      [-0.75, 0.05],
    ],
    [
      [L - 1.05, 0.47],
      [L - 0.6, 0.38],
      [L - 0.15, 0.27],
      [L + 0.35, 0.15],
      [L + 0.75, 0.05],
    ],
  ];
  (u.add(e(jt('iC|drStrap', v, R0, 0.11, 0.014), V, { outline: _ })),
    n &&
      u.add(
        e(
          i('iC|drStuds', () =>
            b(
              [
                [0.6, 0.38],
                [0.15, 0.27],
                [-0.35, 0.15],
              ].map(([a, s]) => {
                const p = E0(s, v) + 0.025;
                return r(K(0.03, 8, 6), [Math.sin(a) * p, s, Math.cos(a) * p * p0]);
              }),
            ),
          ),
          E,
          { outline: !1 },
        ),
      ),
    u.add(
      e(
        i('iC|drSash', () =>
          r(t0(E0(0.02, v) + 0.02, 0.055, 5, 26, 11), [0, 0.02, 0], [L / 2 + 0.05, 0, 0], [1, p0, 1]),
        ),
        V,
      ),
    ),
    u.add(
      e(
        i('iC|drBuckle', () => r(m0(0.085, 0.085, 0.03, 14), [0, 0.03, o0(0.03) + 0.05], [L / 2, 0, 0])),
        E,
        { outline: _ },
      ),
    ),
    n &&
      u.add(
        e(
          i('iC|drBuckleInk', () => r(lt(), [0, 0.03, o0(0.03) + 0.068], null, [0.13, 0.13, 1])),
          B,
          { outline: !1 },
        ),
      ),
    n &&
      x.add(
        e(
          i('iC|drHem', () => r(t0(0.42 * v, 0.025, 4, 26, 12), [0, -0.145, 0], [L / 2, 0, 0], [1, p0, 1])),
          f.t(j0),
          { outline: !1 },
        ),
      ));
  for (const a of [R.kneeR, R.kneeL])
    n &&
      a.add(
        e(
          i('iC|drShinCord', () => r(t0(0.125, 0.024, 4, 14, 8), [0, 0, 0], [L / 2, 0, 0])),
          V,
          { outline: !1 },
        ),
      );
  for (const a of [R.elR, R.elL])
    a.add(
      e(
        i('iC|drBracerBands', () =>
          b(
            [-0.02, -0.11].map((s) => r(t0(0.068 * 1.65 + 0.012, 0.018, 3, 14, 8), [0, s, 0], [L / 2, 0, 0])),
          ),
        ),
        E,
        { outline: !1 },
      ),
    );
  const k0 = i('iC|drStick', () =>
      b([
        z0([0, -0.14, 0], [0, 0.44, 0], 0.03, 0.04, r0(8, 5, 6)),
        r(K(0.085, 12, 8), [0, 0.5, 0], null, [1, 1.1, 1]),
      ]),
    ),
    b0 = i('iC|drGrip', () =>
      b([r(m0(0.042, 0.042, 0.16, 8), [0, -0.04, 0]), l0([0, -0.12, 0], [0, -1, 0], 0.06, 0.035, 6)]),
    ),
    c0 = i('iC|drKnob', () => r(t0(0.075, 0.018, 4, 12, 8), [0, 0.45, 0], [L / 2, 0, 0])),
    n0 = [];
  for (const [a, s] of [
    [R.handR, 'R'],
    [R.handL, 'L'],
  ]) {
    const p = new u0();
    (a.add(p),
      (R['weapon' + s] = p),
      p.add(e(k0, F, { outline: _ })),
      p.add(e(b0, V, { outline: !1 })),
      p.add(e(c0, E, { outline: !1 })));
    const l = new M0();
    (l.position.set(0, 0.5, 0), p.add(l), n0.push(l));
  }
  R.anchors.weaponTip = n0[0];
  const N = [0, 0.74, -0.52],
    J = 0.84,
    $ = [-25, 12, 50, 90, 130, 168, 205].map((a) => (a * L) / 180);
  (u.add(
    e(
      i('iC|drHoop', () => {
        const a = (-38 * L) / 180,
          s = (218 * L) / 180,
          p = new Kt(J, 0.04, r0(5, 3, 3), r0(32, 10, 14), s - a);
        return (p.deleteAttribute('uv'), p.rotateZ(a), p.translate(N[0], N[1], N[2]), p);
      }),
      E,
      { outline: _ },
    ),
  ),
    u.add(
      e(
        i('iC|drFrame', () =>
          b([
            z0([0, 0.3, -0.32], [0, N[1] + J, N[2]], 0.035, 0.03, r0(7, 4, 5)),
            ...[-1, 1].map((a) =>
              z0(
                [a * 0.3, 0.32, -0.28],
                [a * J * Math.cos($[0]) * 0.98, N[1] + J * Math.sin($[0]), N[2]],
                0.035,
                0.03,
                r0(7, 4, 5),
              ),
            ),
            r(K(0.07, 10, 8), [0, 0.3, -0.33], null, [1.6, 1, 0.8]),
          ]),
        ),
        f.t(K0),
        { outline: _ },
      ),
    ));
  const I = 0.16,
    H = 0.2,
    j = i('iC|drShell', () =>
      r(
        q0(
          c
            ? [
                [I * 0.92, -H / 2],
                [I * 1.06, -H * 0.25],
                [I * 1.1, 0],
                [I * 1.06, H * 0.25],
                [I * 0.92, H / 2],
              ]
            : [
                [I * 0.94, -H / 2],
                [I * 1.1, 0],
                [I * 0.94, H / 2],
              ],
          r0(16, 6, 9),
        ),
        null,
        [L / 2, 0, 0],
      ),
    ),
    d0 = () => {
      const a = new Ft(I * 0.95, r0(16, 7, 10));
      return (a.deleteAttribute('uv'), a);
    },
    f0 = i('iC|drHeads', () =>
      b([r(d0(), [0, 0, H / 2 + 0.002]), ...(c ? [r(d0(), [0, 0, -H / 2 - 0.002], [0, L, 0])] : [])]),
    ),
    P = i('iC|drRims', () =>
      b([
        r(t0(I * 0.97, 0.018, 3, 12, 8), [0, 0, H / 2]),
        ...(c
          ? Array.from({ length: 6 }, (a, s) => {
              const p = ((s + 0.5) / 6) * dt;
              return r(H0(0.02, 4, 1), [Math.cos(p) * I * 1.09, Math.sin(p) * I * 1.09, H * 0.34]);
            })
          : []),
      ]),
    ),
    o = i('iC|drMark', () => r(lt(), [0.01, 0, H / 2 + 0.009], null, [0.24, 0.24, 1])),
    C = [];
  for (let a = 0; a < $.length; a++) {
    const s = $[a],
      p = L0(new u0());
    (p.position.set(N[0] + Math.cos(s) * J, N[1] + Math.sin(s) * J, N[2] + 0),
      (p.rotation.z = s - L / 2),
      u.add(p),
      C.push(p),
      p.add(e(j, V, { outline: I0 })),
      p.add(e(f0, F, { outline: !1 })),
      c && p.add(e(P, E, { outline: !1 })),
      n && p.add(e(o, B, { outline: !1 })));
  }
  const t = new M0();
  (t.position.set(N[0], N[1], N[2]), u.add(t), (R.anchors.drums = t));
  const X = new M0();
  return (
    X.position.set(0, 0.27, 0.26),
    u.add(X),
    (R.anchors.chest = X),
    R.sec.push((a) => {
      const s = a.time + a.seed,
        p = ot(a),
        l = a.act ? a.actT / a.actDur : 0;
      for (let S = 0; S < C.length; S++) {
        let w = 0;
        a.act === 'cast' && (S === 1 || S === 5)
          ? (w = _0(a, 'cast') * Math.abs(Math.sin(s * 15 + (S === 1 ? 0 : L / 2))) * 0.22)
          : a.act === 'castUp'
            ? (w = W(0.78, 0.84, l) * Math.exp(-(l - 0.8) * 9) * Math.abs(Math.sin((l - 0.8) * 60)) * 0.3)
            : a.act === 'spin'
              ? (w = _0(a, 'spin', 0.1, 0.9) * Math.max(0, Math.sin(s * 20 - S * 1.3)) * 0.18)
              : (a.act === 'attack' || a.act === 'attack2') &&
                (w = W(0.38, 0.45, l) * (1 - W(0.45, 0.7, l)) * 0.12);
        const h = Math.sin(s * 2 + S * 0.7) * 0.012 * (1 + p);
        (C[S].scale.set(1 + w, 1 + w, 1 - w * 0.6), (C[S].position.z = N[2] - w * 0.12 + h));
      }
      Z0(i0, R.spinG, 0.7, 0.3 + p * 0.8 + Math.sin(s * 8) * 0.07 * p, Math.sin(s * 1.2) * 0.1, 0.05, a);
    }),
    et(R, {
      styleObj: un,
      radius: 1.15,
      holdR: !0,
      holdL: !0,
      runHz: 1.2,
      stride: 0.6,
      lean: 0.8,
      bob: 1.4,
      kMul: 0.9,
      deadLift: 0.45,
      rest: hn,
      opts: d,
      key: 'inkC_drum',
      postAct(a, s, p) {
        if (a.act === 'cast') {
          const l = W(0.12, 0.2, p) * (1 - W(0.88, 0.95, p)),
            S = a.actT * 15;
          ((s[w0.ERX] += Math.sin(S) * 0.45 * l),
            (s[w0.ELX] += Math.sin(S + L) * 0.45 * l),
            (s[w0.WR] += Math.sin(S) * 0.35 * l),
            (s[w0.WL] += Math.sin(S + L) * 0.35 * l));
        }
      },
    })
  );
}
const fn = Y({
    SRX: -0.32,
    SRZ: 0.36,
    ERX: -0.8,
    WR: 0.04,
    SLX: -0.55,
    SLZ: 0.12,
    ELX: -1.35,
    HX: 0.04,
    LRZ: 0.04,
    LLZ: 0.04,
  }),
  Sn = {
    atk: [
      Y({
        SRX: 0.35,
        SRZ: 0.25,
        ERX: -1.7,
        WR: 1.57,
        TY: -0.45,
        HY: 0.4,
        SLX: -0.6,
        SLZ: 0.3,
        ELX: -1.2,
        BY: -0.03,
      }),
      Y({
        SRX: -1.5,
        SRZ: 0,
        ERX: -0.05,
        WR: 1.57,
        TY: 0.5,
        HY: -0.4,
        BX: 0.2,
        BF: 0.16,
        BY: -0.07,
        SLX: -0.3,
        SLZ: 0.6,
        ELX: -1,
        LRX: -0.5,
        KR: 0.4,
        LLX: 0.4,
      }),
    ],
    atk2: [Y({ SLX: -0.5, SLZ: 0.4, ELX: -1.1 }, Qt), Y({ SLX: -0.3, SLZ: 0.7, ELX: -0.9 }, Jt)],
    cast: Y({
      SRX: -1.85,
      SRZ: 0.15,
      ERX: -0.5,
      WR: 1.05,
      HX: -0.08,
      BX: 0.05,
      SLX: -0.55,
      SLZ: 0.35,
      ELX: -1.25,
    }),
    castUp: [
      Y({
        SRX: -3,
        SRZ: 0.1,
        ERX: -0.1,
        WR: 0,
        HX: -0.45,
        BX: -0.12,
        TX: -0.05,
        SLX: -0.4,
        SLZ: 0.5,
        ELX: -1,
      }),
      Y({
        SRX: -1.25,
        SRZ: 0,
        ERX: -0.05,
        WR: 1.55,
        BX: 0.4,
        BY: -0.12,
        TX: 0.1,
        HX: -0.05,
        LRX: -0.45,
        LLX: -0.45,
        KR: 0.6,
        KL: 0.6,
        LRZ: 0.2,
        LLZ: 0.2,
      }),
    ],
    spin: Y({ SRX: -0.1, SRZ: 1.45, ERX: -0.05, WR: 1.57, SLX: 0, SLZ: 1.15, ELX: -0.3, BX: 0.06 }),
    dash: Y({
      BX: 0.42,
      BY: 0.02,
      BF: 0.2,
      HX: -0.35,
      SRX: -1.5,
      SRZ: 0.05,
      ERX: -0.05,
      WR: 1.57,
      SLX: 0.7,
      SLZ: 0.3,
      ELX: -0.3,
      LRX: 0.1,
      LLX: 0.25,
      KR: 0.05,
      KL: 0.12,
    }),
    hit: Et,
  };
function Ln(d) {
  const n = s0.LV,
    c = n === 2,
    m = 15985632,
    Z = 3159148,
    T = 3555722,
    y = 6010260,
    A = 3967598,
    G = 16052194,
    v = 1.95,
    R = 0.95,
    f = { top: 0.28 * R, bot: 0.5 * R, len: 0.6 },
    u = nt({
      scale: v,
      tw: R,
      top: a0,
      skirt: { color: a0, bot: 0.5, len: f.len, jag: 0 },
      legs: { thigh: a0, shin: a0, foot: D0, thick: 1 },
      arms: { upper: a0, shoulder: a0, forearm: a0, hand: m, thick: 1 },
      face: { none: !0, skin: m },
    }),
    { M: g, torso: x, head: B, rig: V } = u,
    E = g.t(D0),
    F = g.t(V0),
    Q = g.t(K0),
    q = g.t(O0),
    i0 = g.t(y);
  ((x.position.y = 0.05),
    V.add(
      e(m0(0.27 * R, 0.28 * R, 0.08, 12), g.t(a0), { pos: [0, 0.04, 0], scale: [1, 1, p0], outline: _ }),
    ));
  for (const [l, S] of [
    [u.hipR, u.kneeR],
    [u.hipL, u.kneeL],
  ])
    ((S.position.y = -0.28), l.add(e(qt(0.085, 0.16, 8), g.t(a0), { pos: [0, -0.14, 0] })));
  (B.scale.setScalar(0.88), (B.position.y = 0.34));
  const o0 = L0(new u0());
  B.add(o0);
  const U = L0(new u0());
  B.add(U);
  const R0 = x0(3877950);
  ((u.eyes = [
    ...W0(B, {
      sides: [-1],
      x: 0.15,
      y: -0.04,
      w: 0.062,
      h: 0.036,
      roll: 0.22,
      glow: R0,
      socket: D0,
      glint: !0,
    }),
    ...W0(B, {
      sides: [1],
      x: 0.15,
      y: -0.04,
      w: 0.062,
      h: 0.036,
      roll: 0.22,
      glow: R0,
      socket: D0,
      glint: !0,
      parent: () => o0,
    }),
  ]),
    B.add(
      e(
        g0('paBrowR', [
          {
            p: [
              [-0.07, 0.05],
              [-0.15, 0.07],
              [-0.25, 0.055],
            ],
            w: [0.024, 0.012],
          },
        ]),
        E,
        { outline: !1 },
      ),
    ),
    o0.add(
      e(
        g0('paBrowL', [
          {
            p: [
              [0.07, 0.05],
              [0.15, 0.07],
              [0.25, 0.055],
            ],
            w: [0.024, 0.012],
          },
        ]),
        E,
        { outline: !1 },
      ),
    ),
    B.add(
      e(
        i('iC|paMouth', () => v0(s0.arcG(0.035, 0.012, n ? 5 : 3, L * 0.6), -0.01, -0.195, 0.006)),
        x0(11028554),
        { outline: !1 },
      ),
    ),
    n &&
      B.add(
        e(
          i('iC|paNose', () => r(K(0.04, 8, 6), [0, -0.09, 0.405], null, [0.8, 1, 0.8])),
          g.t(m),
          { outline: !1 },
        ),
      ),
    U.add(
      e(
        i('iC|paDemonFace', () =>
          r(
            Rt(rt * 1.012, 18, 12, L / 2 + 0.06, L / 2 - 0.02, L * 0.2, L * 0.58, 7, 4, 10, 6),
            [0, -0.005, 0],
            null,
            [1, yt, Zt],
          ),
        ),
        i0,
        { outline: !1 },
      ),
    ),
    U.add(
      e(
        g0(
          'paDemonInk',
          [
            {
              p: [
                [0.07, 0.04],
                [0.16, 0.09],
                [0.26, 0.14],
                [0.31, 0.2],
              ],
              w: [0.04, 0.012],
            },
            {
              p: [
                [0.2, -0.1],
                [0.28, -0.14],
                [0.3, -0.22],
              ],
              w: [0.026, 0.008],
            },
          ],
          null,
          0.014,
        ),
        g.t(A),
        { outline: !1 },
      ),
    ));
  const k0 = [
    [0.015, 0.33],
    [0.04, 0.25],
    [0.02, 0.17],
    [0.05, 0.1],
    [0.03, 0.02],
    [0.06, -0.05],
    [0.035, -0.13],
    [0.06, -0.2],
    [0.04, -0.28],
  ];
  (U.add(
    e(g0('paSeam', [{ p: k0, w: [0.03, 0.02] }], null, 0.016), B0(2.2, 0.55, 0.3), { outline: !1, cast: !1 }),
  ),
    n &&
      U.add(
        e(
          g0(
            'paStitch',
            k0.slice(1, -1).map(([l, S], w) => ({
              p: [
                [l - 0.03, S + 0.01],
                [l + 0.03, S - 0.01],
              ],
              w: [0.012, 0.012],
            })),
            null,
            0.018,
          ),
          E,
          { outline: !1 },
        ),
      ),
    u.eyes.push(
      ...W0(B, {
        sides: [1],
        x: 0.155,
        y: -0.035,
        w: 0.08,
        h: 0.046,
        roll: 0.42,
        glow: B0(...vt),
        slit: !0,
        lift: 0.004,
        parent: () => U,
      }),
    ),
    U.add(
      e(
        i('iC|paFang', () => l0(s0.headPt(0.07, -0.2, 0.01), [0.1, -1, 0.3], 0.08, 0.022, 5)),
        g.t(a0),
        { outline: !1 },
      ),
    ),
    n &&
      U.add(
        e(
          i('iC|paFlap', () =>
            r(
              Rt(0.16, 10, 6, 0, L * 0.6, L * 0.35, L * 0.3, 5, 3, 7, 4),
              [0.28, -0.3, 0.2],
              [0.3, -0.9, 0.8],
              [1, 1, 0.4],
            ),
          ),
          g.t(m, { side: P0 }),
          { outline: _ },
        ),
      ),
    U.add(
      e(
        i('iC|paHorn', () =>
          b(
            at(
              St([
                [0.22, 0.27, 0.14],
                [0.3, 0.42, 0.12],
                [0.36, 0.55, 0.05],
                [0.36, 0.67, -0.04],
                [0.31, 0.76, -0.12],
              ]),
              0.06,
              0.018,
              r0(7, 4, 5),
            ),
          ),
        ),
        g.t(gt),
        { outline: _ },
      ),
    ),
    B.add(
      e(
        i('iC|paHair', () =>
          b([
            st(0.5, 0.45, 0.55),
            s0.bang(-0.24, 0.17, 0.05, 0.22, 0.3, 0.3),
            s0.bang(0.24, 0.17, 0.05, 0.22, 0.3, 0.3),
            ...[-1, 1].map((l) => l0([l * 0.36, 0.05, 0.06], [l * 0.1, -1, 0.02], 0.36, 0.06, 6)),
          ]),
        ),
        g.t(Z),
        { outline: I0 },
      ),
    ),
    B.add(
      e(
        i('iC|paKnot', () => r(K(0.15, 14, 10), [0, 0.43, -0.08], null, [1, 0.85, 1])),
        g.t(Z),
        { outline: _ },
      ),
    ),
    B.add(
      e(
        i('iC|paCrown', () =>
          b([
            q0(
              [
                [0.12, 0],
                [0.125, 0.05],
                [0.11, 0.1],
                [0.09, 0.12],
              ],
              r0(14, 6, 9),
            ).translate(0, 0.44, -0.08),
            r(m0(0.09, 0.09, 0.035, 12), [0, 0.6, -0.08], [0, 0, L / 2], [1, 1, 1.35]),
          ]),
        ),
        g.t(tn),
        { outline: _ },
      ),
    ),
    B.add(
      e(
        i('iC|paPin', () =>
          b([
            G0([-0.3, 0.55, -0.08], [0.3, 0.55, -0.08], 0.018, 5),
            r(H0(0.04, 6, 2), [0.31, 0.55, -0.08]),
            r(H0(0.05, 6, 2), [0, 0.52, 0.06], null, [1, 1, 0.5]),
          ]),
        ),
        g.t(F0),
        { outline: !1 },
      ),
    ));
  const b0 = [-1, 1].map((l) =>
      T0(B, [l * 0.07, 0.47, -0.2], c ? 2 : 1, [0.2], (S, w) => {
        S.add(
          e(
            i('iC|paCapTail' + w, () => r(S0(0.09, 0.24, 0.016), [0, -0.1, 0])),
            g.t(T, { side: P0 }),
            { outline: _ },
          ),
        );
      }),
    ),
    c0 = T0(B, [0, 0, -0.38], c ? 3 : 2, [0.25, 0.25], (l, S) => {
      l.add(e(it('iC|paHairT' + S, 0.27, 0.12 - S * 0.025, 0.09 - S * 0.025, 0.45), g.t(Z), { outline: _ }));
    });
  (ut(u, O0, 0.07),
    x.add(
      e(
        i('iC|paSash', () =>
          r(t0(E0(0.05, R) + 0.016, 0.05, 5, 22, 10), [0, 0.05, 0], [L / 2, 0, 0], [1, p0, 1]),
        ),
        F,
      ),
    ));
  const n0 = (l) => E0(l, R) * p0;
  n &&
    x.add(
      e(
        i('iC|paPendant', () =>
          b([
            G0([0.1, 0.02, n0(0.02) + 0.02], [0.11, -0.12, n0(0.02) + 0.04], 0.01, 4),
            r(m0(0.05, 0.05, 0.02, 10), [0.11, -0.16, n0(0.02) + 0.05], [L / 2, 0, 0]),
          ]),
        ),
        g.t(F0),
        { outline: !1 },
      ),
    );
  const N = 0.05 - f.len;
  V.add(
    e(
      i('iC|paHemBand', () => {
        const l = new tt(f.bot - 0.008 + 0.012, f.bot + 0.012, 0.09, r0(20, 8, 12), 1, !0);
        return (l.deleteAttribute('uv'), r(l, [0, N + 0.045, 0], null, [1, 1, p0]));
      }),
      q,
      { outline: !1 },
    ),
  );
  const J = (l, S, w) => [
    [l, -0.36],
    [l + S * 0.25, -0.36 + w * 0.6],
    [l + S * 0.42, -0.36 + w * 0.35],
    [l + S * 0.62, -0.36 + w],
    [l + S, -0.38],
  ];
  (V.add(
    e(
      At('paMountains', f.top, f.bot, f.len, [
        { p: J(-0.9, 0.9, 0.16), w: [0.05, 0.02] },
        { p: J(-0.15, 0.75, 0.22), w: [0.055, 0.02] },
        { p: J(0.5, 0.85, 0.14), w: [0.05, 0.02] },
        { p: J(L - 0.6, 1, 0.2), w: [0.055, 0.02] },
        { p: J(L + 0.5, 0.9, 0.15), w: [0.05, 0.02] },
        ...(n
          ? [
              {
                p: [
                  [-0.55, -0.25],
                  [-0.45, -0.23],
                  [-0.3, -0.24],
                ],
                w: [0.018, 0.006],
              },
              {
                p: [
                  [0.15, -0.21],
                  [0.3, -0.19],
                  [0.42, -0.2],
                ],
                w: [0.018, 0.006],
              },
            ]
          : []),
      ]),
      E,
      { outline: !1 },
    ),
  ),
    n &&
      V.add(
        e(
          i('iC|paSeal', () => {
            const w = f.top + (f.bot - f.top) * (0.3 / f.len) + 0.01;
            return r(
              S0(0.06, 0.06, 0.012),
              [Math.sin(0.32) * w, -0.25, Math.cos(0.32) * w * p0],
              [0, 0.32, 0],
            );
          }),
          F,
          { outline: !1 },
        ),
      ));
  const $ = Dt(u, 'pa', a0, gt, O0, 2),
    I = new u0();
  (u.handR.add(I),
    (u.weaponR = I),
    I.add(
      e(
        i('iC|paShaft', () => r(m0(0.028, 0.032, 1.62, 8), [0, 0.25, 0])),
        F,
        { outline: _ },
      ),
    ),
    I.add(
      e(
        i('iC|paShaftGold', () =>
          b([
            ...(n ? [-0.5, 0, 0.9] : [-0.5, 0.9]).map((l) => r(m0(0.038, 0.038, 0.035, 8), [0, l, 0])),
            r(m0(0.045, 0.036, 0.1, 10), [0, 1.1, 0]),
            r(m0(0.04, 0.04, 0.03, 8), [0, -0.56, 0]),
          ]),
        ),
        Q,
        { outline: !1 },
      ),
    ));
  const H = 1.15;
  (I.add(
    e(
      i('iC|paBristle', () =>
        q0(
          [
            [0.05, H],
            [0.085, H + 0.06],
            [0.095, H + 0.14],
            [0.08, H + 0.22],
            [0, H + 0.25],
          ],
          r0(12, 6, 8),
        ),
      ),
      g.t(a0),
      { outline: _ },
    ),
  ),
    I.add(
      e(
        i('iC|paInkTip', () =>
          q0(
            [
              [0.081, H + 0.215],
              [0.06, H + 0.28],
              [0.03, H + 0.34],
              [0, H + 0.39],
            ],
            r0(12, 6, 8),
          ),
        ),
        E,
        { outline: _ },
      ),
    ),
    I.add(
      e(
        i('iC|paWet', () => r(H0(0.028, 6, 2), [0, H + 0.39, 0], null, [1, 1.4, 1])),
        B0(1.6, 0.4, 2.2),
        { outline: !1, cast: !1 },
      ),
    ));
  const j = L0(new u0());
  ((j.position.y = -0.58),
    I.add(j),
    j.add(
      e(
        i('iC|paTassel', () =>
          b([G0([0, 0, 0], [0, -0.08, 0], 0.01, 4), l0([0, -0.22, 0], [0, 1, 0], 0.15, 0.04, 6)]),
        ),
        F,
        { outline: !1 },
      ),
    ));
  const d0 = L0(new u0());
  ((d0.position.y = H + 0.3),
    I.add(d0),
    d0.add(
      e(
        i('iC|paDrip', () =>
          b([
            r(K(0.03, 8, 6), [0, -0.14, 0], null, [1, 1.3, 1]),
            l0([0, -0.12, 0], [0, 1, 0], 0.1, 0.022, 5),
            r(K(0.022, 6, 4), [0.03, -0.3, 0.01]),
          ]),
        ),
        E,
        { outline: !1 },
      ),
    ));
  const f0 = new M0();
  ((f0.position.y = H + 0.18), I.add(f0));
  const P = new M0();
  ((P.position.y = H + 0.4),
    I.add(P),
    (u.anchors.brush = f0),
    (u.anchors.weaponTip = P),
    u.handL.add(
      e(
        i('iC|paRoller', () =>
          b([
            r(m0(0.035, 0.035, 0.42, 8), [0, -0.04, 0.02], [0, 0, L / 2]),
            ...[-1, 1].map((l) => r(K(0.045, 8, 6), [l * 0.23, -0.04, 0.02])),
          ]),
        ),
        g.t(F0),
        { outline: _ },
      ),
    ));
  const o = c ? 4 : 3,
    C = c ? 0.2 : 0.27,
    t = T0(u.handL, [0, -0.06, 0.02], o, Array(o).fill(C), (l, S) => {
      (l.add(
        e(
          i('iC|paPaper' + C, () => r(S0(0.36, C + 0.01, 0.012), [0, -C / 2, 0])),
          g.t(G, { side: P0 }),
          { outline: _ },
        ),
      ),
        (S < o - 1 || n) &&
          l.add(
            e(
              i('iC|paFigs' + C + '|' + (S % 2), () => {
                const w = [],
                  h = S % 2 ? 0.07 : -0.07;
                for (const D of n ? [0.008, -0.008] : [0.008])
                  w.push(
                    n
                      ? r(K(0.022, 6, 4), [h, -C * 0.3, D], null, [1, 1, 0.3])
                      : r(S0(0.04, 0.04, 0.004), [h, -C * 0.3, D]),
                    r(S0(0.03, C * 0.35, 0.004), [h, -C * 0.55, D], [0, 0, 0.15]),
                    r(S0(0.008, C * 0.75, 0.004), [h + 0.06, -C * 0.48, D], [0, 0, -0.2]),
                  );
                return b(w);
              }),
              E,
              { outline: !1 },
            ),
          ),
        S === o - 1 &&
          l.add(
            e(
              i('iC|paSheetSeal' + C, () => b([r(S0(0.05, 0.05, 0.016), [0.11, -C * 0.82, 0])])),
              F,
              { outline: !1 },
            ),
          ));
    }),
    X = new M0();
  (X.position.set(0, 0.26, 0.18), x.add(X), (u.anchors.chest = X));
  let a = !0,
    s = 1;
  ((u.preBake = () => {
    (o0.scale.setScalar(1), U.scale.setScalar(1), d0.scale.setScalar(1));
  }),
    u.sec.push((l, S) => {
      const w = l.time + l.seed,
        h = ot(l),
        D = l.act === 'spin' ? _0(l, 'spin', 0.1, 0.9) : 0,
        O = l.act ? l.actT / l.actDur : 0;
      ((s += ((a ? 1 : 0) - s) * (1 - Math.exp(-12 * (S || 0)))),
        (S === 0 || Math.abs(s - (a ? 1 : 0)) < 0.003) && (s = a ? 1 : 0),
        o0.scale.setScalar(Math.max(1e-4, s)),
        U.scale.setScalar(Math.max(1e-4, 1 - s)));
      const C0 = l.act === 'castUp' ? W(0.15, 0.4, O) * (1 - W(0.75, 0.82, O)) : 0;
      ($0(d0, u.spinG, 1, 0, 0),
        d0.scale.set(
          Math.max(1e-4, C0),
          Math.max(1e-4, C0 * (1 + 0.3 * Math.sin(w * 9))),
          Math.max(1e-4, C0),
        ),
        Z0(
          t,
          u.spinG,
          0.9,
          0.1 + h * 1.1 + Math.sin(w * 6) * 0.06 * h + D * 0.3,
          Math.sin(w * 0.9) * 0.05 + D * 0.5,
          0.12,
          l,
          0,
          0.5 + h,
        ),
        Z0(
          c0,
          u.spinG,
          0.8,
          0.15 + h * 0.8 + D * 0.3,
          Math.sin(w * 1.1) * 0.06 + D * 0.3,
          0.06,
          l,
          0.4,
          0.6 + h,
        ));
      for (let e0 = 0; e0 < 2; e0++)
        (Z0(
          b0[e0],
          u.spinG,
          0.85,
          0.2 + h * 1 + Math.sin(w * 7 + e0) * 0.08 * h,
          e0 ? 0.12 : -0.12,
          0,
          l,
          e0,
          0.6 + h,
        ),
          Z0($[e0], u.spinG, 0.85, 0.05 + h * 0.8, e0 ? 0.08 : -0.08, 0.04, l, e0 * 1.7, 0.5 + h));
      j.rotation.set(Math.sin(w * 2.3) * 0.15 + h * 0.3, 0, Math.sin(w * 1.7) * 0.12);
    }));
  const p = et(u, {
    styleObj: Sn,
    radius: 0.9,
    holdR: !0,
    holdL: !0,
    runHz: 1.25,
    stride: 0.42,
    lean: 0.5,
    bob: 0.4,
    kMul: 1,
    deadLift: 0.34,
    pelvisY: 0.6,
    rest: fn,
    opts: d,
    key: 'inkC_painter',
    postAct(l, S, w) {
      if (l.act === 'cast') {
        const h = pt((w - 0.15) / 0.72, 0, 1) * 4,
          D = Math.min(3, Math.floor(h)),
          O = W(0, 1, h - D),
          C0 = W(0.1, 0.18, w) * (1 - W(0.88, 0.96, w));
        let e0 = 0,
          Y0 = 0;
        (D === 0
          ? ((e0 = z(-0.4, 0.35, O)), (Y0 = 0))
          : D === 1
            ? ((e0 = z(0, 0, O)), (Y0 = z(-0.35, 0.3, O)))
            : D === 2
              ? ((e0 = z(0, 0.4, O)), (Y0 = z(0, 0.35, O)))
              : ((e0 = -0.25), (Y0 = z(0.05, 0.15, O))),
          (S[w0.SRZ] += e0 * C0),
          (S[w0.SRX] += Y0 * C0),
          (S[w0.TY] -= e0 * 0.4 * C0));
      }
    },
  });
  return (
    (p.setSkin = (l) => {
      a = l !== !1;
    }),
    p
  );
}
const Mt = { spider: ln, incense: cn, drum: pn, painter: Ln };
function Mn(d, n = {}) {
  return (Mt[d] || (d = 'spider'), Ut(n), Mt[d](n));
}
export { Cn as NOTES, kn as STYLE, bn as WHO, Mn as make };
