import {
  G as A,
  D as an,
  as as X0,
  u as jn,
  g as In,
  V as un,
  e as mn,
  B as Un,
  T as qn,
} from './three.module-DmVVhVvg.js';
import { K as I } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    buildBiped: pn,
    finish: fn,
    begin: Qn,
    geo: Jn,
    merged: L,
    xf: r,
    part: t,
    sph: T,
    cyl: Q,
    capsule: Tt,
    boxG: k0,
    coneAt: i0,
    rodBetween: m0,
    torusRaw: _,
    gem: J,
    sg: W0,
    revolve: nn,
    K: B,
    mirror: rn,
    basic: f0,
    basicHDR: tn,
    J: o0,
    outlineThin: g,
    outlineMed: C0,
    onSurf: U0,
    torsoR: O0,
    headPt: H0,
    hornGeo: $n,
    circleG: on,
    quadG: nt,
    arcG: yn,
    skirtGeo: On,
    torsoBandGeo: Bn,
    hairCapGeo: Zn,
    hairSheetGeo: bn,
    hangDown: en,
    palmSwell: yt,
    blendKeys: tt,
    CI: I0,
    TORSO_SZ: c0,
    HIT: at,
  } = I,
  u = Math.PI,
  En = u * 2,
  e = (d, n) => {
    const s = Jn(d, n);
    return (globalThis.__CHIBI_ITEMS && !s.parameters && (s.parameters = { key: d }), s);
  },
  xn = 0.42,
  gn = 0.92,
  Mn = 0.96,
  xt = {
    id: 'oni',
    letter: 'B',
    name: { en: 'The Temple Guardians', vi: 'Dạ Xoa' },
    pitch: {
      en: 'The wrathful guardians of temple gates and old murals come down from the wall: skin in strong flat colours, flaming brows and manes, tusks and heavy horns, tiger and leopard pelts, gold rings and streaming scarves. Menace by mass, colour and fury.',
      vi: 'Những hộ pháp phẫn nộ trên cổng chùa và bích hoạ cổ bước xuống khỏi tường: da mang sắc màu đậm phẳng, mày và bờm như lửa cháy, nanh nhọn và sừng nặng, da hổ da báo, vòng vàng và dải lụa tung bay. Đáng sợ bởi khối hình, sắc màu và cơn thịnh nộ.',
    },
  },
  Yt = ['spider', 'incense', 'drum', 'painter'],
  vt = {
    spider: {
      en: 'Thiên Ti Chu Nương, the Spider Lady of a Thousand Threads: an orchid-skinned demoness rising from the body of a great venom-green spider, eight gold-jointed legs arched round her and violet bands on her swollen abdomen. Indigo hair in two high loops, four glowing gold eyes, small ivory fangs; a silver thread runs from her clawed right hand.',
      vi: 'Thiên Ti Chu Nương: nữ yêu da tím hồng mọc lên từ thân một con nhện khổng lồ xanh lục độc, tám chân khớp vàng cong vồng quanh mình, bụng nhện căng tròn vằn tím. Tóc chàm búi hai vòng cao, bốn con mắt vàng rực, đôi nanh ngà nhỏ; một sợi tơ bạc chảy ra từ bàn tay phải có vuốt.',
    },
    incense: {
      en: 'Mê Hương Quỷ, the Incense Demon: a slender periwinkle-blue demon in a lilac robe and a sea-green cloud collar, with heavy-lidded gold eyes, a sleepy smile, long drooping white brows, pale lilac hair, curled ram horns and a slowly turning halo of smoke puffs. He swings a pierced jade incense ball, embers glowing through it, on a long gold chain.',
      vi: 'Mê Hương Quỷ: con quỷ mảnh khảnh da xanh dịu trong áo tím hoa cà, vai khoác vân kiên xanh ngọc, mắt vàng lim dim mí nặng, nụ cười ngái ngủ, mày trắng rủ dài, tóc tím nhạt, sừng cừu xoắn và một vầng khói chậm rãi xoay quanh đầu. Hắn vung quả cầu hương bằng ngọc chạm thủng, than hồng rực qua từng lỗ, trên sợi xích vàng dài.',
    },
    drum: {
      en: 'Lôi Cổ Quỷ, the Thunder-Drum Demon: a burly teal-skinned demon with a blazing gold mane and beard, tusks and a roaring mouth, a snow-leopard kilt and a white scarf. Behind his shoulders a gold frame carries a halo of seven vermilion drums with ivory heads; he beats them with two heavy ivory-knobbed sticks.',
      vi: 'Lôi Cổ Quỷ: gã quỷ vạm vỡ da xanh lơ, bờm và râu vàng rực như lửa, nanh chìa và miệng gầm, quấn váy da báo tuyết và dải lụa trắng. Sau vai là khung vàng đỡ một vòng bảy chiếc trống đỏ son mặt ngà như vầng hào quang; hắn nện trống bằng đôi dùi nặng đầu bọc ngà.',
    },
    painter: {
      en: 'Họa Bì Thư Sinh, the Painted-Skin Scholar: a handsome young scholar in a white robe banded with cobalt blue and a tall blue cap, a vermilion writing brush as long as a spear and a painted scroll trailing from his other hand. Enraged, the right half of his face peels away: a jade-green demon with a burning red eye, saw teeth and a horn through the cap.',
      vi: 'Họa Bì Thư Sinh: chàng thư sinh tuấn tú trong áo trắng viền xanh lam, đội mũ cao xanh, tay cầm cây bút lông cán đỏ son dài như ngọn giáo, cuộn tranh vẽ buông dài từ tay kia. Khi nổi giận, nửa phải khuôn mặt bong ra: lộ con quỷ da xanh ngọc, mắt đỏ rực cháy, răng cưa và chiếc sừng đâm thủng mũ.',
    },
  },
  Xn = 15985362,
  N0 = 15250492,
  wn = 15024170,
  ln = 16052712,
  ot = 1512220,
  kn = 5114896,
  Hn = 16315106,
  cn = [1.6, 1.05, 0.18],
  et = [1.6, 0.12, 0.04],
  V = (d, n, s) => {
    const p = s <= d ? 0 : s >= n ? 1 : (s - d) / (n - d);
    return p * p * (3 - 2 * p);
  },
  v0 = (d, n, s = 0.12, p = 0.85) =>
    d.act === n ? V(0, s, d.actT / d.actDur) * (1 - V(p, 1, d.actT / d.actDur)) : 0,
  Cn = (d) => {
    const n = Math.hypot(d[0], d[1], d[2]) || 1;
    return [d[0] / n, d[1] / n, d[2] / n];
  },
  hn = (d, n, s = 1) => [d[0] + n[0] * s, d[1] + n[1] * s, d[2] + n[2] * s],
  j0 = (d, n, s) => d + (n - d) * s,
  Yn = (d) => Math.max(-1, Math.min(1, d)),
  K0 = new un(),
  $0 = new un(),
  vn = new un(),
  Gn = new In();
function Y0(d, n, s, p = 0, M = 0, S = null) {
  const Z = new X0();
  return (
    U0(Z, n, s, p, M),
    S && Z.scale.set(S[0], S[1], S[2]),
    Z.updateMatrix(),
    d.clone().applyMatrix4(Z.matrix)
  );
}
function S0(d, n, s, p, M) {
  K0.set(n[0] - d[0], n[1] - d[1], n[2] - d[2]);
  const S = K0.length();
  (K0.normalize(),
    $0.set(M[0], M[1], M[2]),
    $0.addScaledVector(K0, -$0.dot(K0)).normalize(),
    vn.crossVectors(K0, $0),
    Gn.makeBasis(vn, K0, $0).setPosition((d[0] + n[0]) / 2, (d[1] + n[1]) / 2, (d[2] + n[2]) / 2));
  const Z = new Un(s, S, p);
  return (Z.deleteAttribute('uv'), Z.applyMatrix4(Gn));
}
function sn(d, n, s, p = 8) {
  if (I.LV === 2) return $n(d, n, s, p);
  const M = [],
    S = d.length - 1,
    Z = I.LV ? Math.max(5, p - 2) : 4;
  for (let O = 0; O < S - 1; O++) {
    const v = n + (s - n) * (O / S),
      k = n + (s - n) * ((O + 1) / S),
      E = d[O],
      w = d[O + 1];
    M.push(m0(E, hn(w, Cn([w[0] - E[0], w[1] - E[1], w[2] - E[2]]), k * 0.8), v, Z, k));
  }
  const X = d[S - 1],
    b = d[S];
  return (
    M.push(
      i0(
        X,
        [b[0] - X[0], b[1] - X[1], b[2] - X[2]],
        Math.hypot(b[0] - X[0], b[1] - X[1], b[2] - X[2]),
        n + (s - n) * ((S - 1) / S),
        Z,
      ),
    ),
    M
  );
}
function P0(d, n) {
  return e('oC|fl|' + d, () =>
    L(
      n.flatMap(([s, p, M, S, Z]) => {
        const X = Cn(p);
        if (!I.LV) return [i0(s, X, M, S, 5)];
        const b = hn(s, X, M * 0.45),
          O = Cn(hn(X, Z || [0, 0.6, -0.3]));
        return [m0(s, b, S, 6, S * 0.8), i0(b, O, M * 0.62, S * 0.8, 6)];
      }),
    ),
  );
}
function st(d, n, s = 10, p = 8) {
  return e('oC|puff|' + d, () =>
    L(n.map(([M, S, Z, X, b = 1]) => r(I.LV ? T(X, s, p) : J(X, 6, 2), [M, S, Z], null, [1, b, 1]))),
  );
}
function q0(d, n) {
  const s = [],
    p = I.LV,
    M = n.glow ? tn(...n.glow) : f0(n.sclera ?? 16774080),
    S = f0(n.pupil ?? 1312776);
  for (const Z of n.sides || [-1, 1]) {
    const X = new A();
    (U0(X, Z * n.x, n.y, n.lift ?? -0.004, Z * (n.roll || 0)), d.add(X));
    const b = -Z * (n.px ?? 0),
      O = n.py ?? 0;
    (p === 2
      ? (X.add(t(T(1, 14, 10), M, { outline: !1, scale: [n.w, n.h, 0.03] })),
        X.add(t(T(1, 10, 8), S, { outline: !1, pos: [b, O, 0.018], scale: [n.pw, n.ph, 0.02] })))
      : (X.add(t(on(1, 12), M, { outline: !1, pos: [0, 0, 0.022], scale: [n.w, n.h, 1] })),
        X.add(t(on(1, 8), S, { outline: !1, pos: [b, O, 0.026], scale: [n.pw, n.ph, 1] }))),
      s.push(X));
  }
  return s;
}
function it(d, n, s) {
  const p = I.LV,
    M = new A();
  (U0(M, 0, s.y, s.lift ?? 0), d.add(M));
  const S = p === 2 ? 0 : 0.02;
  return (
    M.add(
      t(p === 2 ? T(1, 16, 8) : on(1, 12), f0(kn), {
        outline: !1,
        pos: [0, 0, S],
        scale: [s.w, s.h, p === 2 ? 0.03 : 1],
      }),
    ),
    M.add(
      t(
        e('oC|teeth|' + n, () =>
          L([
            p === 2
              ? r(k0(1, 1, 1), [0, s.h * 0.55, 0.024], null, [s.w * 1.45, s.h * 0.42, 0.012])
              : r(nt(1, 1), [0, s.h * 0.55, 0.024], null, [s.w * 1.45, s.h * 0.42, 1]),
            ...(s.fangs
              ? [-1, 1].map((Z) =>
                  i0([Z * s.w * 0.62, s.h * 0.4, 0.03], [0, -1, 0.15], s.fangs, s.w * 0.14, 4),
                )
              : []),
          ]),
        ),
        f0(Hn),
        { outline: !1 },
      ),
    ),
    M
  );
}
function dt(d, n, s = !0) {
  const p = (M) => O0(M, n) * c0;
  return e('oC|mus|' + d, () =>
    L([
      ...[-1, 1].map((M) =>
        r(T(0.105 * n, 14, 10), [M * 0.1 * n, 0.335, p(0.33) - 0.06 * n], [0, M * 0.25, 0], [1.15, 0.8, 0.6]),
      ),
      ...(s && I.LV === 2
        ? [
            [-0.045, 0.19],
            [0.045, 0.19],
            [-0.042, 0.1],
            [0.042, 0.1],
          ].map(([M, S]) => r(T(0.045 * n, 8, 6), [M * n, S, p(S) - 0.02 * n], null, [1, 0.75, 0.5]))
        : []),
    ]),
  );
}
function Tn(d, n, s, p, M = 0.015) {
  return e('oC|tring|' + d, () => r(_(O0(s, n) + M, p, 4, 22, 10), [0, s, 0], [u / 2, 0, 0], [1, c0, 1]));
}
function G0(d, n, s, p, M) {
  const S = [];
  let Z = d;
  for (let X = 0; X < s; X++) {
    const b = o0(new A());
    (X === 0 ? b.position.set(n[0], n[1], n[2]) : (b.position.y = -p[X - 1]),
      Z.add(b),
      M(b, X),
      S.push(b),
      (Z = b));
  }
  return S;
}
function D0(d, n, s, p, M, S, Z, X = 0, b = 1) {
  const O = Z.time + Z.seed;
  en(d[0], n, s, p, M);
  for (let v = 1; v < d.length; v++)
    d[v].rotation.set(
      S * v * 0.5 + Math.sin(O * 2.3 - v * 0.9 + X) * 0.12 * b,
      0,
      Math.sin(O * 1.7 - v * 0.8 + X) * 0.1 * b,
    );
}
function Rn(d) {
  let n = d.run;
  if (d.act === 'dash' || d.act === 'spin') {
    const s = d.actT / d.actDur;
    n = Math.max(n, V(0, 0.15, s) * (1 - V(0.8, 1, s)));
  }
  return n;
}
function Nn(d, n, s, p, M, S, Z) {
  const X = o0(new A());
  return (
    X.position.set(0, -0.06, -0.02),
    n.add(X),
    X.add(t(bn('oC' + s, M, S, Z, 0.32), p, { outline: g })),
    X
  );
}
const lt = 0.45,
  b0 = 0.6,
  x0 = 0.8,
  rt = [0.5, 1.12, 1.82, 2.45],
  ct = [1.08, 1.02, 1, 1.04],
  ht = B({
    SRX: -0.55,
    SRZ: 0.32,
    ERX: -1,
    SLX: -1.25,
    SLZ: 0.42,
    ELX: -1.45,
    HX: -0.05,
    TX: 0.04,
    BX: 0,
    BY: 0,
  }),
  Dn = B({
    SRX: -2.3,
    SRZ: 0.75,
    ERX: -1.1,
    TY: -0.45,
    HY: 0.3,
    BX: -0.12,
    BY: 0.04,
    SLX: -0.9,
    SLZ: 0.5,
    ELX: -1.3,
  }),
  _n = B({
    SRX: -1.35,
    SRZ: -0.15,
    ERX: -0.15,
    TY: 0.45,
    HY: -0.3,
    BX: 0.22,
    BF: 0.12,
    BY: -0.06,
    SLX: -0.6,
    SLZ: 0.6,
    ELX: -1.4,
  }),
  ut = {
    atk: [Dn, _n],
    atk2: [rn(Dn), rn(_n)],
    cast: B({
      SRX: -1.6,
      SRZ: 0.05,
      ERX: -0.05,
      SLX: -0.4,
      SLZ: 0.9,
      ELX: -0.9,
      TY: 0.4,
      HY: -0.3,
      BX: -0.08,
      BY: 0.03,
    }),
    castUp: [
      B({
        BX: -0.55,
        BY: 0.16,
        TX: -0.1,
        HX: -0.3,
        SRX: -2.7,
        SLX: -2.7,
        SRZ: 0.75,
        SLZ: 0.75,
        ERX: -0.7,
        ELX: -0.7,
      }),
      B({
        BX: 0.22,
        BY: -0.12,
        TX: 0.22,
        HX: 0.05,
        SRX: -1.25,
        SLX: -1.25,
        SRZ: 0.3,
        SLZ: 0.3,
        ERX: -0.25,
        ELX: -0.25,
      }),
    ],
    spin: B({ SRZ: 1.4, SLZ: 1.4, SRX: -0.2, SLX: -0.2, ERX: -0.3, ELX: -0.3, BY: 0.1, HX: -0.1 }),
    dash3: [
      B({
        BY: -0.16,
        BX: 0.16,
        TX: 0.12,
        HX: -0.25,
        SRX: -0.5,
        SLX: -0.5,
        SRZ: 0.4,
        SLZ: 0.4,
        ERX: -1.3,
        ELX: -1.3,
      }),
      B({
        BY: 0.5,
        BX: -0.12,
        BF: 0.5,
        TX: -0.06,
        HX: -0.1,
        SRX: -2.1,
        SLX: -2.1,
        SRZ: 0.6,
        SLZ: 0.6,
        ERX: -0.5,
        ELX: -0.5,
      }),
      B({
        BY: -0.1,
        BX: 0.22,
        BF: 0.65,
        TX: 0.15,
        SRX: -1.3,
        SLX: -1.3,
        SRZ: 0.35,
        SLZ: 0.35,
        ERX: -0.25,
        ELX: -0.25,
      }),
    ],
    hit: B({
      BX: -0.18,
      BY: 0.04,
      TX: -0.15,
      HX: -0.3,
      SRZ: 0.7,
      SLZ: 0.7,
      SRX: -0.5,
      SLX: -0.5,
      ERX: -1,
      ELX: -1,
    }),
  },
  pt = B({
    BY: -0.2,
    BX: 0.06,
    BYAW: 0,
    BZ: 0,
    BF: 0,
    TX: 0.55,
    TY: 0.1,
    TZ: 0,
    HX: 0.45,
    HY: 0.35,
    HZ: 0,
    SRX: 0.2,
    SLX: 0.1,
    SRY: 0,
    SLY: 0,
    SRZ: 0.9,
    SLZ: 1,
    ERX: -0.5,
    ELX: -0.3,
    LRX: 0,
    LLX: 0,
    LRZ: 0,
    LLZ: 0,
    KR: 0,
    KL: 0,
  });
function ft(d) {
  const n = I.LV,
    s = n === 2,
    p = 14245810,
    M = 5653718,
    S = 7916600,
    Z = 10938474,
    X = 5678378,
    b = 5979336,
    O = 16054015,
    v = 1.42,
    k = 0.92,
    E = pn({
      scale: v,
      tw: k,
      top: p,
      arms: { upper: p, shoulder: p, forearm: p, hand: p, cuff: N0, thick: 1 },
      face: { none: !0, skin: p },
    }),
    { M: w, torso: H, head: R, rig: m } = E,
    j = w.t(N0),
    x = w.t(Xn),
    e0 = w.t(M),
    g0 = w.t(b),
    M0 = w.t(S);
  (H.position.set(0, 0.2, 0.17),
    (E.eyes = q0(R, { x: 0.15, y: -0.035, w: 0.08, h: 0.055, roll: 0.32, glow: cn, pw: 0.016, ph: 0.045 })),
    E.eyes.push(...q0(R, { x: 0.1, y: 0.095, w: 0.045, h: 0.03, roll: 0.42, glow: cn, pw: 0.01, ph: 0.026 })),
    R.add(
      t(
        e('oC|spBrows', () =>
          L([-1, 1].map((l) => Y0(k0(0.11, 0.02, 0.012), l * 0.2, 0.05, 0.006, l * 0.5))),
        ),
        f0(3806288),
        { outline: !1 },
      ),
    ));
  const d0 = new A();
  (U0(d0, 0, -0.19, 0.002),
    R.add(d0),
    d0.add(
      t(n === 2 ? T(1, 12, 6) : on(1, 10), f0(5905002), {
        outline: !1,
        pos: [0, 0, n === 2 ? 0 : 0.016],
        scale: [0.055, 0.022, n === 2 ? 0.02 : 1],
      }),
    ),
    R.add(
      t(
        e('oC|spFangs', () =>
          L(
            [-1, 1].flatMap((l) =>
              sn(
                [
                  [l * 0.05, -0.2, 0.37],
                  [l * 0.065, -0.26, 0.37],
                  [l * 0.045, -0.31, 0.34],
                ],
                0.022,
                0.006,
                5,
              ),
            ),
          ),
        ),
        x,
        { outline: g },
      ),
    ),
    R.add(
      t(
        e('oC|spHair', () =>
          L([
            r(Zn(0.55, 0.445, 0.5), [0, 0, 0]),
            I.bang(-0.27, 0.16, 0.055, 0.22, 0.32, 0.3),
            I.bang(0.27, 0.16, 0.055, 0.22, 0.32, 0.3),
            I.bang(-0.18, 0.12, 0.05, 0.3, 0.3, 0.45),
            I.bang(0.18, 0.12, 0.05, 0.3, 0.3, 0.45),
            ...[-1, 1].map((l) =>
              r(_(0.12, 0.045, 6, 16, 8), [l * 0.2, 0.47, -0.08], [0.1, l * 0.45, l * 0.4]),
            ),
            r(T(0.12, 12, 8), [0, 0.42, -0.12], null, [1.3, 0.8, 1]),
          ]),
        ),
        e0,
        { outline: C0 },
      ),
    ));
  const s0 = [],
    R0 = s ? 7 : n ? 5 : 4;
  for (let l = 0; l < R0; l++) {
    const o = -u * 0.45 + (l / (R0 - 1)) * u * 0.9,
      c = Math.sin(o),
      a = Math.cos(o);
    s0.push([
      [c * 0.3, 0.1 - Math.abs(c) * 0.1, -a * 0.26],
      [c * 0.35, -0.6, -1],
      0.5 + (l % 2) * 0.12,
      0.09,
      [c * 0.3, 0.9, -0.1],
    ]);
  }
  (R.add(t(P0('spLocks', s0), e0, { outline: g })),
    R.add(
      t(
        e('oC|spPins', () =>
          L(
            [-1, 1].flatMap((l) => [
              m0([l * 0.06, 0.44, -0.04], [l * 0.33, 0.5, -0.12], 0.016, 5),
              r(J(0.04, 6, 2), [l * 0.34, 0.5, -0.12]),
            ]),
          ),
        ),
        j,
        { outline: !1 },
      ),
    ),
    R.add(
      t(
        e('oC|spEarrings', () =>
          L([-1, 1].map((l) => r(_(0.05, 0.014, 4, 12, 7), [l * 0.42, -0.14, -0.02], [0, u / 2, 0]))),
        ),
        j,
        { outline: !1 },
      ),
    ));
  const _0 = G0(R, [0, 0.2, -0.36], s ? 3 : 2, [0.24, 0.24], (l, o) => {
    l.add(t(bn(`oCsp${o}`, 0.26, 0.11 - o * 0.02, 0.08 - o * 0.02, 0.6), e0, { outline: g }));
  });
  (H.add(
    t(
      Bn(
        'oC|spBreast',
        k,
        [
          [
            [-u, 0.31],
            [-u / 2, 0.31],
            [0, 0.31],
            [u / 2, 0.31],
            [u, 0.31],
          ],
        ],
        0.13,
      ),
      g0,
      { outline: g },
    ),
  ),
    H.add(
      t(
        e('oC|spBreastRims', () =>
          L(
            [0.245, 0.375].map((l) =>
              r(_(O0(l, k) + 0.016, 0.017, 4, 22, 10), [0, l, 0], [u / 2, 0, 0], [1, c0, 1]),
            ),
          ),
        ),
        j,
        { outline: !1 },
      ),
    ),
    H.add(
      t(
        e('oC|spBeads', () => {
          const l = s ? 11 : n ? 8 : 6,
            o = [];
          for (let c = 0; c < l; c++) {
            const a = -0.95 + (c / (l - 1)) * 1.9,
              h = 0.43 - Math.cos(a * 1.6) * 0.03,
              f = O0(h, k) + 0.03;
            o.push(r(s ? T(0.032, 6, 4) : J(0.034, 5, 1), [Math.sin(a) * f, h, Math.cos(a) * f * c0]));
          }
          return L(o);
        }),
        x,
        { outline: !1 },
      ),
    ),
    m.add(
      t(On(0.27 * k, 0.42 * k, 0.16, 0.06), w.t(b, { side: an }), {
        pos: [0, 0.29, 0.17],
        scale: [1, 1, c0],
        outline: g,
      }),
    ),
    m.add(
      t(
        e('oC|spSkirtRim', () =>
          r(_(0.27 * k + 0.01, 0.025, 4, 20, 9), [0, 0.28, 0.17], [u / 2, 0, 0], [1, c0, 1]),
        ),
        j,
        { outline: !1 },
      ),
    ));
  for (const l of [E.shR, E.shL])
    l.add(
      t(
        e('oC|spArmlet', () => r(_(0.075, 0.018, 4, 12, 7), [0, -0.09, 0], [u / 2, 0, 0])),
        j,
        { outline: !1 },
      ),
    );
  for (const l of [E.handR, E.handL])
    l.add(
      t(
        e('oC|spClaws', () =>
          L([-1, 0, 1].map((o) => i0([o * 0.035, -0.05, 0.04], [o * 0.3, -1, 0.55], 0.1, 0.017, 4))),
        ),
        x,
        { outline: g },
      ),
    );
  (m.add(
    t(
      e('oC|spThorax', () => r(T(1, 18, 12), [0, 0, -0.02], null, [0.33, 0.23, 0.39])),
      w.t(X),
      { outline: C0 },
    ),
  ),
    m.add(
      t(
        e('oC|spThoraxRim', () =>
          r(_(1, 0.06, 4, 22, 10), [0, 0.01, -0.02], [u / 2, 0, 0], [0.335, 0.395, 1]),
        ),
        j,
        { outline: !1 },
      ),
    ));
  const Y = o0(new A());
  (Y.position.set(0, 0.06, -0.3), m.add(Y));
  const $ = [0, 0.1, -0.46],
    N = [0.45, 0.39, 0.53];
  (Y.add(
    t(
      e('oC|spAbd', () => r(T(1, 20, 14), $, null, N)),
      M0,
      { outline: C0 },
    ),
  ),
    Y.add(
      t(
        e('oC|spAbdBands', () =>
          L(
            [-0.2, -0.44, -0.68].map((l) => {
              const o = (l - $[2]) / N[2],
                c = Math.sqrt(Math.max(0, 1 - o * o)) * 1.01;
              return r(_(1, 0.05, 4, 22, 10), [0, $[1], l], null, [N[0] * c, N[1] * c, 1]);
            }),
          ),
        ),
        g0,
        { outline: !1 },
      ),
    ),
    Y.add(
      t(
        e('oC|spAbdMarks', () =>
          L(
            [-0.32, -0.56].flatMap((l) => {
              const o = (l - $[2]) / N[2],
                c = Math.sqrt(1 - o * o),
                a = $[1] + N[1] * c;
              return [
                r(J(0.07, n ? 6 : 4, 1), [0, a, l], [0, 0, 0], [1, 0.35, 1.3]),
                ...(n
                  ? [-1, 1].map((h) =>
                      r(J(0.045, 5, 1), [h * 0.22 * c, a - 0.07, l + 0.02], [0, 0, h * 0.6], [1, 0.4, 1.2]),
                    )
                  : []),
              ];
            }),
          ),
        ),
        j,
        { outline: !1 },
      ),
    ),
    Y.add(
      t(
        e('oC|spSpinner', () => L([i0([0, 0.12, -0.93], [0, 0.15, -1], 0.12, 0.06, 6)])),
        j,
        { outline: g },
      ),
    ));
  const B0 = new X0();
  (B0.position.set(0, 0.14, -1.06), Y.add(B0));
  const T0 = e('oC|spFemur', () =>
      L([m0([0, 0, 0], [0, 0, b0], 0.075, 7, 0.06), ...(s ? [r(T(0.08, 10, 8), [0, 0, 0])] : [])]),
    ),
    h0 = e('oC|spKnee', () => (n ? r(T(0.072, 10, 8), [0, 0, 0]) : r(J(0.075, 5, 1), [0, 0, 0]))),
    E0 = e('oC|spTibia', () => m0([0, 0, 0], [0, 0, x0 - 0.13], 0.058, 7, 0.032)),
    u0 = e('oC|spLegBand', () => r(Q(0.064, 0.06, 0.09, 8), [0, 0, 0.2], [u / 2, 0, 0])),
    Z0 = e('oC|spLegClaw', () => i0([0, 0, x0 - 0.15], [0, 0, 1], 0.17, 0.036, 5)),
    G = [];
  for (let l = 0; l < 8; l++) {
    const o = l < 4 ? -1 : 1,
      c = l % 4,
      a = o * rt[c],
      h = [Math.sin(a) * 0.28, -0.03, Math.cos(a) * 0.32 - 0.02],
      f = o0(new A());
    ((f.rotation.order = 'YXZ'),
      f.position.set(h[0], h[1], h[2]),
      m.add(f),
      f.add(t(T0, M0, { outline: g })));
    const C = o0(new A());
    (C.position.set(0, 0, b0),
      f.add(C),
      C.add(t(h0, j, { outline: !1 })),
      C.add(t(E0, w.t(Z), { outline: g })),
      n && C.add(t(u0, g0, { outline: !1 })),
      C.add(t(Z0, x, { outline: g })),
      G.push({
        i: l,
        side: o,
        k: c,
        psi: a,
        hp: h,
        hip: f,
        knee: C,
        R: ct[c],
        ph: ((c + (o > 0 ? 1 : 0)) % 2) * u,
      }));
  }
  const z = G0(E.handR, [0, -0.1, 0.05], 3, [0.17, 0.17], (l) => {
      l.add(
        t(
          e('oC|spThread', () => m0([0, 0, 0], [0, -0.17, 0], 0.01, 4)),
          w.t(O),
          { outline: !1 },
        ),
      );
    }),
    w0 = new X0();
  (w0.position.set(0, -0.12, 0.05), E.handR.add(w0));
  const p0 = new X0();
  (p0.position.set(0, 0.26, 0.2),
    H.add(p0),
    Object.assign(E.anchors, { weaponTip: w0, chest: p0, spinner: B0 }));
  const L0 = new In(),
    W = new un();
  return (
    E.sec.push((l) => {
      const o = l.time + l.seed,
        c = l.P,
        a = l.act ? l.actT / l.actDur : 0,
        h = l.run,
        f = l.runPh;
      (m.updateMatrix(), L0.copy(m.matrix).invert());
      const C = v0(l, 'spin', 0.1, 0.9),
        K = l.act === 'castUp' ? V(0, 0.15, a) * (1 - V(0.72, 0.82, a)) : 0,
        n0 = V(0.12, 0.32, c[I0.BY]),
        q = l.act === 'attack' ? 0 : l.act === 'attack2' ? 4 : -1,
        t0 = q >= 0 ? V(0, 0.1, a) * (1 - V(0.62, 1, a)) : 0,
        l0 = V(0.3, 0.42, a),
        U = l.deadAmt;
      for (const i of G) {
        const y = f + i.ph,
          F = Math.sin(i.psi) * i.R;
        let a0 = Math.cos(i.psi) * i.R + c[I0.BF],
          A0 = 0;
        ((a0 += Math.sin(y) * 0.24 * h),
          (A0 += Math.max(0, Math.cos(y)) * 0.2 * h),
          i.k === 0 && (A0 += Math.max(0, Math.sin(o * 1.7 + i.side)) ** 4 * 0.14 * (1 - h)),
          W.set(F, A0, a0).applyMatrix4(L0));
        const y0 = W.x - i.hp[0],
          F0 = W.y - i.hp[1],
          V0 = W.z - i.hp[2];
        let D = Math.atan2(y0, V0);
        const z0 = Math.hypot(y0, V0),
          Q0 = Math.min(b0 + x0 - 0.002, Math.max(0.3, Math.hypot(z0, F0)));
        let Ln = Math.atan2(F0, z0) + Math.acos(Yn((b0 * b0 + Q0 * Q0 - x0 * x0) / (2 * b0 * Q0))),
          Sn = u - Math.acos(Yn((b0 * b0 + x0 * x0 - Q0 * Q0) / (2 * b0 * x0)));
        const J0 = (dn, Fn, Vn, zn) => {
          dn > 0 && ((Ln = j0(Ln, Fn, dn)), (Sn = j0(Sn, Vn, dn)), (D = j0(D, zn, dn)));
        };
        (J0(n0, i.k < 2 ? 0.5 : -0.1, i.k < 2 ? 0.6 : 0.35, i.psi * (i.k < 2 ? 0.55 : 1.08)),
          i.k < 2 && J0(K, i.k ? 0.85 : 1.15, i.k ? 1.3 : 1, i.psi * 0.75),
          J0(C, 0.35, 0.3, i.psi),
          i.i === q && J0(t0, j0(1.3, 0.2, l0), j0(1.7, 0.15, l0), i.side * j0(0.55, 0.12, l0)),
          J0(U, 1.05, 2.3, i.psi * 0.9),
          i.hip.rotation.set(-Ln, D, 0),
          (i.knee.rotation.x = Sn));
      }
      Y.rotation.x =
        0.22 -
        c[I0.BX] * 0.7 +
        Math.sin(o * 1.3) * 0.03 +
        (l.base === 'run' ? Math.sin(f * 2) * 0.05 * h : 0) -
        U * 0.1;
      const P = Rn(l),
        r0 = C;
      (D0(
        _0,
        E.spinG,
        0.8,
        0.25 + P * 1 + Math.sin(o * 9) * 0.08 * P + r0 * 0.5,
        Math.sin(o * 1.2) * 0.1 + r0 * 0.5,
        0.05,
        l,
        0,
        1 + P,
      ),
        D0(z, E.spinG, 0.9, 0.12 + P * 1.1 + r0 * 0.6, -0.15 * r0, 0.08, l, 1.1, 1 + P));
    }),
    fn(E, {
      styleObj: ut,
      radius: 1.3,
      holdR: !0,
      holdL: !0,
      runHz: 2.3,
      stride: 0,
      lean: 0.25,
      bob: 0.5,
      kMul: 1.3,
      pelvisY: lt,
      deadLift: 0,
      deadAxis: 'z',
      deadRot: 0.3,
      deadKeys: pt,
      rest: ht,
      opts: d,
      key: 'oniC_spider',
      runPose: B({ SRX: -0.85, SLX: -0.85, SRZ: 0.35, SLZ: 0.35, ERX: -1.1, ELX: -1.1, TX: 0.12, HX: -0.15 }),
    })
  );
}
const Xt = B({
    SRX: -0.7,
    SRZ: 0.62,
    ERX: -0.7,
    SLX: -0.9,
    SLZ: 0.05,
    ELX: -1.55,
    HX: 0.12,
    HZ: 0.14,
    TX: 0.04,
    TZ: -0.04,
    BX: 0.02,
    LRZ: 0.05,
    LLZ: 0.05,
  }),
  An = B({ SLX: -1.45, SLZ: -0.5, ELX: -2, HX: 0.15, HY: 0.1, TX: 0.04 }),
  Rt = {
    atk: [
      B({ SRX: 0.7, SRZ: 0.5, ERX: -0.3, TY: -0.5, HY: 0.3, BX: -0.05 }),
      B({ SRX: -1.95, SRZ: 0.15, ERX: -0.1, TY: 0.45, HY: -0.25, BX: 0.12, BF: 0.1 }),
    ],
    atk2: [
      B({ SRX: -1.3, SRZ: -0.7, ERX: -0.9, TY: 0.6, HY: -0.3 }),
      B({ SRX: -1.35, SRZ: 1.4, ERX: -0.05, TY: -0.6, HY: 0.3, BX: 0.08 }),
    ],
    cast: B({
      SLX: -1.55,
      SLZ: -0.3,
      ELX: -0.25,
      SRX: -0.3,
      SRZ: 0.45,
      ERX: -0.5,
      HX: 0,
      HZ: 0,
      TX: 0.1,
      BX: 0.08,
    }),
    castUp: [
      B({
        SRX: -3,
        SRZ: 0.12,
        ERX: -0.1,
        SLX: -0.6,
        SLZ: 0.55,
        ELX: -0.8,
        HX: -0.4,
        HZ: 0,
        TX: -0.08,
        BX: -0.06,
        BY: 0.02,
      }),
      B({ SRX: -2.5, SRZ: 0.4, ERX: -0.4, SLX: -0.7, SLZ: 0.65, ELX: -0.5, HX: -0.25, HZ: 0, BX: 0.02 }),
    ],
    spin: B({
      SRX: 0,
      SRZ: 1.5,
      ERX: -0.02,
      SLX: -0.9,
      SLZ: 0.2,
      ELX: -1.5,
      TY: 0,
      HY: 0,
      HZ: 0,
      BX: 0.04,
      LRZ: 0.12,
      LLZ: 0.12,
    }),
    dash: B({
      BX: 0.35,
      BY: -0.03,
      BF: 0.18,
      HX: -0.3,
      HZ: 0,
      TX: 0.05,
      SRX: 0.7,
      SLX: 0.7,
      SRZ: 0.4,
      SLZ: 0.4,
      ERX: -0.2,
      ELX: -0.2,
      LRX: -0.3,
      KR: 0.4,
      LLX: 0.35,
      KL: 0.3,
    }),
    hit: B({
      BX: -0.15,
      BY: -0.03,
      HX: -0.3,
      TX: -0.1,
      SRZ: 0.55,
      SLZ: 0.55,
      SRX: -0.4,
      SLX: -0.5,
      ERX: -0.7,
      ELX: -0.9,
    }),
  };
function Lt(d) {
  const n = I.LV,
    s = n === 2,
    p = 9347826,
    M = 6255304,
    S = 12887790,
    Z = 10123990,
    X = 7329468,
    b = 15723260,
    O = 13221872,
    v = 6279071,
    k = 1.9,
    E = 0.86,
    w = pn({
      scale: k,
      tw: E,
      top: S,
      skirt: { color: S, bot: 0.48, len: 0.36, jag: 0.03 },
      legs: { thigh: Z, shin: Z, foot: 6969528, thick: 0.95 },
      arms: { upper: S, shoulder: S, forearm: S, hand: p, thick: 1.05 },
      face: { none: !0, skin: p },
    }),
    { M: H, torso: R, head: m, rig: j } = w,
    x = H.t(N0),
    e0 = H.t(b),
    g0 = H.t(S),
    M0 = H.t(X),
    d0 = H.t(Xn);
  ((w.eyes = q0(m, {
    x: 0.155,
    y: -0.05,
    w: 0.1,
    h: 0.045,
    roll: -0.25,
    glow: cn,
    pw: 0.034,
    ph: 0.03,
    py: -0.01,
  })),
    m.add(
      t(
        e('oC|inLids', () =>
          L([-1, 1].map((a) => Y0(T(1, 12, 6), a * 0.155, -0.012, 0.012, -a * 0.25, [0.115, 0.042, 0.03]))),
        ),
        H.t(M),
        { outline: !1 },
      ),
    ),
    m.add(
      t(
        e('oC|inNose', () => r(T(0.05, 8, 6), [0, -0.11, 0.405], null, [1.2, 0.8, 0.8])),
        H.t(M),
        { outline: !1 },
      ),
    ));
  const s0 = new A();
  (U0(s0, 0, -0.21, 0.004),
    m.add(s0),
    s0.add(
      t(yn(0.1, 0.03, s ? 9 : n ? 6 : 4, 1.9), f0(kn), {
        outline: !1,
        pos: [0, -0.025, n === 2 ? 0.006 : 0.018],
      }),
    ),
    s0.add(
      t(
        e('oC|inFangs', () => L([-1, 1].map((a) => i0([a * 0.078, 0, 0.02], [0, -1, 0.2], 0.055, 0.014, 4)))),
        f0(Hn),
        { outline: !1 },
      ),
    ),
    m.add(
      t(
        P0(
          'inBrows',
          [-1, 1].flatMap((a) => [
            [H0(a * 0.1, 0.06, -0.01), [a * 0.9, -0.15, 0.3], 0.2, 0.042, [a * 0.2, -0.8, -0.1]],
            [H0(a * 0.2, 0.05, -0.01), [a * 0.8, -0.45, 0.1], 0.2, 0.04, [a * 0.1, -0.8, -0.2]],
          ]),
        ),
        e0,
        { outline: g },
      ),
    ));
  const R0 = new A();
  (U0(R0, 0, 0.17, 0.004),
    m.add(R0),
    R0.add(
      t(yn(0.045, 0.026, s ? 8 : 5, u * 1.25), x, {
        outline: !1,
        pos: [0, 0.03, n === 2 ? 0.004 : 0.016],
        rot: [0, 0, u],
      }),
    ),
    m.add(
      t(
        e('oC|inHorns', () =>
          L(
            [-1, 1].flatMap((a) =>
              sn(
                [
                  [a * 0.28, 0.24, 0.12],
                  [a * 0.42, 0.32, 0.02],
                  [a * 0.5, 0.22, -0.1],
                  [a * 0.46, 0.08, -0.08],
                  [a * 0.39, 0.07, 0.02],
                ],
                0.065,
                0.02,
                7,
              ),
            ),
          ),
        ),
        d0,
        { outline: g },
      ),
    ),
    n &&
      m.add(
        t(
          e('oC|inHornRings', () =>
            L(
              [-1, 1].map((a) =>
                r(_(0.06, 0.018, 4, 12, 7), [a * 0.34, 0.28, 0.08], [0.2, a * 0.9, a * 0.4]),
              ),
            ),
          ),
          x,
          { outline: !1 },
        ),
      ),
    n &&
      m.add(
        t(
          e('oC|inEarDrops', () =>
            L(
              [-1, 1].flatMap((a) => [
                r(_(0.035, 0.012, 4, 10, 6), [a * 0.42, -0.14, -0.02], [0, u / 2, 0]),
                r(J(0.045, 6, 2), [a * 0.42, -0.22, -0.02], null, [0.8, 1.3, 0.8]),
              ]),
            ),
          ),
          H.t(v),
          { outline: !1 },
        ),
      ),
    m.add(
      t(
        e('oC|inHair', () =>
          L([
            r(Zn(0.62, 0.448, 0.5), [0, 0, 0]),
            r(T(0.13, 12, 8), [0, 0.36, -0.22], null, [1.1, 0.9, 1]),
            ...[-1, 1].map((a) => i0([a * 0.33, 0.02, -0.16], [a * 0.2, -1, -0.1], 0.36, 0.08, 6)),
          ]),
        ),
        e0,
        { outline: C0 },
      ),
    ),
    n &&
      m.add(
        t(
          e('oC|inHairPin', () =>
            L([
              m0([-0.2, 0.4, -0.2], [0.2, 0.34, -0.26], 0.015, 5),
              r(_(0.13, 0.02, 4, 14, 8), [0, 0.36, -0.22], [0.9, 0, 0], [1.1, 1, 1]),
            ]),
          ),
          x,
          { outline: !1 },
        ),
      ));
  const _0 = G0(m, [0, 0.26, -0.34], s ? 3 : 2, [0.24, 0.24], (a, h) => {
      a.add(t(bn(`oCin${h}`, 0.26, 0.1 - h * 0.015, 0.075 - h * 0.015, 0.6), e0, { outline: g }));
    }),
    Y = o0(new A());
  (Y.position.set(0, 0.36, -0.36), w.neck.add(Y));
  const $ = s ? 12 : n ? 10 : 8,
    N = 0.56;
  (Y.add(
    t(
      st(
        'inHalo',
        Array.from({ length: $ }, (a, h) => {
          const f = (h / $) * En;
          return [
            Math.sin(f) * N,
            Math.cos(f) * N,
            (h % 2) * 0.03,
            (h % 2 ? 0.1 : 0.125) * (1 + 0.15 * Math.sin(h * 2.3)),
            1,
          ];
        }),
        9,
        7,
      ),
      e0,
      { outline: C0 },
    ),
  ),
    n &&
      Y.add(
        t(
          e('oC|inHaloRing', () => r(_(N, 0.03, 4, 28, 12), null, null, [1, 1, 0.6])),
          H.t(O),
          { outline: !1 },
        ),
      ),
    I.crossCollar(w, N0, 0.05),
    R.add(
      t(On(0.15, 0.36 * E, 0.16, 0.05), H.t(X, { side: an }), {
        pos: [0, 0.52, 0],
        scale: [1, 1, c0],
        outline: g,
      }),
    ),
    R.add(
      t(
        e('oC|inCloudRim', () =>
          r(_(0.36 * E, 0.018, 4, 20, 10), [0, 0.52 - 0.16, 0], [u / 2, 0, 0], [1, c0, 1]),
        ),
        x,
        { outline: !1 },
      ),
    ),
    R.add(t(Tn('inSash', E, 0.03, 0.045), x, { outline: g })),
    j.add(
      t(
        e('oC|inHem', () => r(_(0.48 * E, 0.022, 4, 22, 10), [0, 0.05 - 0.36, 0], [u / 2, 0, 0], [1, c0, 1])),
        x,
        { outline: !1 },
      ),
    ));
  const B0 = O0(0.03, E) * c0 + 0.04,
    T0 = G0(R, [0.05, 0, B0], s ? 3 : 2, [0.16, 0.16], (a, h) => {
      a.add(t(k0(0.075 - h * 0.01, 0.17, 0.016), M0, { pos: [0, -0.08, 0], outline: n ? g : !1 }));
    }),
    h0 = [];
  for (const a of [w.elR, w.elL]) {
    (a.add(
      t(
        e('oC|inCuff', () => Q(0.07, 0.12, 0.12, 12, !0)),
        H.t(S, { side: an }),
        { pos: [0, -0.11, 0], outline: g },
      ),
    ),
      n &&
        a.add(
          t(
            e('oC|inCuffRim', () => r(_(0.12, 0.016, 4, 14, 8), [0, -0.17, 0], [u / 2, 0, 0])),
            x,
            { outline: !1 },
          ),
        ));
    const h = Nn(w, a, 'inSl', g0, 0.36, 0.1, 0.16);
    (h.position.set(0, -0.12, -0.03), h0.push(h));
  }
  const E0 = 3,
    u0 = 0.13,
    Z0 = G0(w.handR, [0, -0.08, 0.03], E0, [u0, u0, u0], (a, h) => {
      a.add(
        t(
          e('oC|inLink', () =>
            L([
              m0([0, 0, 0], [0, -u0, 0], 0.012, 4),
              r(_(0.03, 0.01, 3, 8, 6), [0, -u0 * 0.5, 0], [0, u / 2, 0]),
            ]),
          ),
          x,
          { outline: !1 },
        ),
      );
    }),
    G = new A();
  (G.position.set(0, -u0 - 0.13, 0), Z0[E0 - 1].add(G));
  const z = 0.13;
  (G.add(
    t(
      e('oC|inBall', () => r(T(z, 16, 12), [0, 0, 0])),
      H.t(v),
      { outline: g },
    ),
  ),
    G.add(
      t(
        e('oC|inBallGold', () =>
          L([
            r(_(z + 0.004, 0.02, 4, 18, 10), null, [u / 2, 0, 0]),
            r(Q(0.035, 0.05, 0.05, 8), [0, z, 0]),
            r(_(0.03, 0.01, 3, 8, 6), [0, z + 0.05, 0], [0, u / 2, 0]),
            i0([0, -z + 0.01, 0], [0, -1, 0], 0.07, 0.03, 6),
          ]),
        ),
        x,
        { outline: !1 },
      ),
    ),
    G.add(
      t(
        e('oC|inEmbers', () => {
          const a = [],
            h = n ? [0.45, -0.45] : [0.4],
            f = s ? 7 : n ? 5 : 4;
          for (const C of h)
            for (let K = 0; K < f; K++) {
              const n0 = (K / f) * En + (C > 0 ? u / f : 0),
                q = [Math.cos(C) * Math.sin(n0), Math.sin(C), Math.cos(C) * Math.cos(n0)];
              a.push(
                r(
                  J(0.026, n ? 5 : 4, 1),
                  [q[0] * z * 0.99, q[1] * z * 0.99, q[2] * z * 0.99],
                  [C * 0, n0, 0],
                  [1, 1, 0.5],
                ),
              );
            }
          return L(a);
        }),
        tn(1.7, 0.62, 0.42),
        { outline: !1 },
      ),
    ));
  const w0 = new X0();
  G.add(w0);
  const p0 = o0(new A());
  G.add(p0);
  const L0 = e('oC|inPuff', () => r(I.LV ? T(1, 10, 8) : J(1, 6, 2), null, null, [1, 0.8, 1])),
    W = [0, 1, 2].map(() => {
      const a = o0(new A());
      return (p0.add(a), a.add(t(L0, e0, { outline: !1 })), a);
    }),
    l = o0(new A());
  (l.position.set(0, -0.08, 0.08), w.handL.add(l));
  const o = e('oC|inBlow', () =>
    L(
      [
        [0, 0, 0, 0.09],
        [0.05, 0.05, 0.12, 0.07],
        [-0.04, 0.02, 0.22, 0.06],
      ]
        .slice(0, n ? 3 : 2)
        .map(([a, h, f, C]) => r(I.LV ? T(C, 10, 8) : J(C, 6, 2), [a, h, f])),
    ),
  );
  l.add(t(o, e0, { outline: !1 }));
  const c = new X0();
  return (
    c.position.set(0, 0.26, 0.2),
    R.add(c),
    Object.assign(w.anchors, { weaponTip: w0, censer: w0, chest: c }),
    (w.preBake = () => {
      for (const a of [...W, l]) a.scale.setScalar(1);
    }),
    w.sec.push((a) => {
      const h = a.time + a.seed,
        f = Rn(a),
        C = a.act ? a.actT / a.actDur : 0,
        K = v0(a, 'spin', 0.08, 0.92),
        n0 = a.act === 'castUp' ? V(0, 0.15, C) * (1 - V(0.88, 1, C)) : 0,
        q = Math.max(v0(a, 'attack', 0.3, 0.75), v0(a, 'attack2', 0.3, 0.75)),
        t0 = 0.92 * (1 - K) * (1 - n0 * 0.92) * (1 - q * 0.55);
      (D0(
        Z0,
        w.spinG,
        t0,
        0.06 + f * 0.55 + Math.sin(h * 0.9) * 0.07,
        Math.sin(h * 0.7) * 0.08,
        0,
        a,
        0,
        0.5 + 0.5 * f,
      ),
        en(p0, w.spinG, 1, 0, 0));
      for (let P = 0; P < 3; P++) {
        const r0 = (h * 0.32 + P / 3) % 1;
        (W[P].position.set(
          Math.sin(h * 0.8 + P * 2.1) * 0.05 * r0,
          0.16 + r0 * 0.62,
          Math.cos(h * 0.6 + P) * 0.04 * r0,
        ),
          W[P].scale.setScalar(
            Math.max(1e-4, Math.sin(u * Math.min(1, r0 * 1.15)) * (0.06 + r0 * 0.07) * (1 - a.deadAmt)),
          ));
      }
      const l0 = a.act === 'cast' ? V(0.25, 0.42, C) * (1 - V(0.85, 1, C)) : 0;
      (l.scale.setScalar(Math.max(1e-4, l0 * (0.7 + 0.5 * V(0.3, 0.8, C)))),
        (l.position.z = 0.08 + l0 * 0.15 * V(0.3, 0.9, C)));
      for (let P = 0; P < 2; P++)
        en(
          h0[P],
          w.spinG,
          0.78,
          0.12 + f * 0.9 + Math.sin(h * 1.1 + P) * 0.05,
          (P ? 1 : -1) * (0.08 + K * 0.9),
        );
      (D0(T0, w.spinG, 0.85, 0.15 + f * 1.1 + K * 0.5, Math.sin(h * 0.8) * 0.08, 0.05, a, 0.7, 1 + f),
        D0(
          _0,
          w.spinG,
          0.8,
          0.2 + f * 0.9 + K * 0.5,
          Math.sin(h * 0.7) * 0.08 + K * 0.4,
          0.04,
          a,
          0.3,
          0.7 + f,
        ),
        Y.rotation.set(0, 0, -h * 0.35));
      const U = 1 + Math.sin(h * 1.1) * 0.04;
      Y.scale.set(U * (1 - a.deadAmt * 0.6), U * (1 - a.deadAmt * 0.6), 1);
    }),
    fn(w, {
      styleObj: Rt,
      radius: 0.9,
      runHz: 1.1,
      stride: 0.5,
      lean: 0.5,
      bob: 0.6,
      kMul: 0.75,
      deadLift: 0.3,
      rest: Xt,
      opts: d,
      key: 'oniC_incense',
      holdR: !0,
      runPose: B({ SRX: 0.35, SLX: 0.35, SRZ: 0.35, SLZ: 0.35, ERX: -0.3, ELX: -0.3, HZ: 0.06 }),
      preAct(a, h) {
        const f = a.time + a.seed;
        ((h[I0.HZ] += Math.sin(f * 0.55) * 0.08),
          (h[I0.BZ] += Math.sin(f * 0.55 + 0.6) * 0.03),
          (h[I0.HX] += Math.sin(f * 0.4) * 0.04));
      },
      postAct(a, h, f) {
        a.act === 'cast' && tt(h, An, An, 0, 1 - V(0.22, 0.4, f));
      },
    })
  );
}
const St = B({
    SRX: -0.55,
    SRZ: 0.45,
    ERX: -0.9,
    WR: 0.9,
    SLX: -0.55,
    SLZ: 0.45,
    ELX: -0.9,
    WL: 0.9,
    BX: 0.05,
    BY: -0.05,
    LRZ: 0.3,
    LLZ: 0.3,
    KR: 0.35,
    KL: 0.35,
    LRX: -0.15,
    LLX: -0.15,
  }),
  Kn = B({ SRX: -2.8, SRZ: 0.45, ERX: -0.9, WR: -0.3, TY: -0.45, HY: 0.3, BX: -0.1 }),
  Wn = B({
    SRX: -0.9,
    SRZ: -0.1,
    ERX: -0.1,
    WR: 1.9,
    TY: 0.5,
    HY: -0.3,
    BX: 0.3,
    BF: 0.15,
    BY: -0.1,
    LRX: -0.5,
    KR: 0.6,
    LLX: 0.3,
  }),
  mt = B({
    SRX: -2,
    SRZ: 1.25,
    ERX: -1.3,
    WR: 1.05,
    SLX: -2,
    SLZ: 1.25,
    ELX: -1.3,
    WL: 1.05,
    HX: 0.1,
    TX: 0.05,
    BY: -0.08,
    LRZ: 0.4,
    LLZ: 0.4,
    KR: 0.5,
    KL: 0.5,
  }),
  gt = {
    atk: [Kn, Wn],
    atk2: [rn(Kn), rn(Wn)],
    cast: mt,
    castUp: [
      B({
        SRX: -3,
        SLX: -3,
        SRZ: 0.3,
        SLZ: 0.3,
        ERX: -0.15,
        ELX: -0.15,
        WR: 0,
        WL: 0,
        HX: -0.45,
        BX: -0.15,
        BY: 0.03,
      }),
      B({
        SRX: -2.2,
        SLX: -2.2,
        SRZ: 1.15,
        SLZ: 1.15,
        ERX: -1.4,
        ELX: -1.4,
        WR: 1.2,
        WL: 1.2,
        HX: 0.15,
        BX: 0.22,
        BY: -0.17,
        TX: 0.1,
        KR: 0.85,
        KL: 0.85,
        LRX: -0.4,
        LLX: -0.4,
        LRZ: 0.42,
        LLZ: 0.42,
      }),
    ],
    spin: B({
      SRZ: 2,
      SLZ: 2,
      SRX: -0.3,
      SLX: -0.3,
      ERX: -1.1,
      ELX: -1.1,
      WR: 0.4,
      WL: 0.4,
      BY: -0.05,
      LRZ: 0.3,
      LLZ: 0.3,
      KR: 0.4,
      KL: 0.4,
      TY: 0,
      HY: 0,
    }),
    dash: B({
      BX: 0.6,
      BY: -0.14,
      BF: 0.22,
      TX: 0.1,
      HX: -0.5,
      SRX: -1.5,
      SLX: -1.5,
      SRZ: 0.25,
      SLZ: 0.25,
      ERX: -0.6,
      ELX: -0.6,
      WR: 1.4,
      WL: 1.4,
      LRX: -0.9,
      KR: 0.9,
      LLX: 0.7,
      KL: 0.35,
    }),
    hit: B({
      BX: -0.2,
      BY: -0.05,
      HX: -0.3,
      TX: -0.1,
      SRZ: 0.8,
      SLZ: 0.8,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -1,
      ELX: -1,
      KR: 0.6,
      KL: 0.6,
    }),
  };
function Mt(d) {
  const n = I.LV,
    s = n === 2,
    p = 2340294,
    M = 5953506,
    S = 1343631,
    Z = 16763950,
    X = 16773536,
    b = 13119530,
    O = 1.85,
    v = 1.6,
    k = pn({
      scale: O,
      tw: v,
      top: p,
      skirt: { color: ln, bot: 0.44, len: 0.2, jag: 0.06 },
      legs: { thigh: p, shin: p, foot: p, thick: 1.6 },
      arms: { upper: p, shoulder: p, forearm: p, hand: p, cuff: N0, thick: 1.75, wide: !0 },
      face: { none: !0, skin: p },
    }),
    { M: E, torso: w, head: H, rig: R } = k,
    m = E.t(N0),
    j = E.t(Z),
    x = E.t(Xn),
    e0 = E.t(wn);
  ((k.eyes = q0(H, { x: 0.15, y: 0.02, w: 0.075, h: 0.07, roll: 0.2, glow: cn, pw: 0.024, ph: 0.03 })),
    H.add(
      t(
        e('oC|drBrow', () =>
          L([-1, 1].map((o) => Y0(T(0.1, 10, 6), o * 0.15, 0.1, -0.035, o * 0.3, [1.35, 0.42, 0.55]))),
        ),
        E.t(S),
        { outline: !1 },
      ),
    ),
    H.add(
      t(
        e('oC|drNose', () => L([r(T(0.075, 10, 8), [0, -0.07, 0.4], null, [1.35, 0.85, 0.85])])),
        E.t(S),
        { outline: !1 },
      ),
    ),
    it(H, 'dr', { y: -0.21, w: 0.13, h: 0.07, fangs: 0.05 }),
    H.add(
      t(
        e('oC|drTusks', () =>
          L(
            [-1, 1].flatMap((o) =>
              sn(
                [
                  [o * 0.12, -0.28, 0.33],
                  [o * 0.15, -0.2, 0.39],
                  [o * 0.17, -0.1, 0.39],
                ],
                0.032,
                0.01,
                6,
              ),
            ),
          ),
        ),
        x,
        { outline: g },
      ),
    ),
    H.add(
      t(
        P0(
          'drBrows',
          [-1, 1].flatMap((o) => [
            [H0(o * 0.09, 0.13, -0.01), [o * 0.5, 0.8, 0.45], 0.2, 0.045, [o * 0.5, 0.5, -0.5]],
            [H0(o * 0.2, 0.13, -0.01), [o * 0.9, 0.6, 0.25], 0.24, 0.045, [o * 0.4, 0.5, -0.6]],
          ]),
        ),
        j,
        { outline: g },
      ),
    ),
    H.add(
      t(
        e('oC|drHorns', () =>
          L(
            [-1, 1].flatMap((o) =>
              sn(
                [
                  [o * 0.18, 0.26, 0.2],
                  [o * 0.26, 0.38, 0.22],
                  [o * 0.3, 0.5, 0.14],
                ],
                0.06,
                0.016,
                7,
              ),
            ),
          ),
        ),
        x,
        { outline: g },
      ),
    ));
  const g0 = [],
    M0 = s ? 9 : n ? 7 : 5;
  for (let o = 0; o < M0; o++) {
    const c = -u * 0.6 + (o / (M0 - 1)) * u * 1.2,
      a = Math.sin(c),
      h = Math.cos(c);
    g0.push([
      [a * 0.3, 0.22 + (1 - Math.abs(a)) * 0.1, -h * 0.22 - 0.02],
      [a * 0.7, 1, -0.4 - h * 0.2],
      0.46 + (o % 2) * 0.14,
      0.1,
      [a * 0.6, -0.1, -0.5],
    ]);
  }
  for (const o of [-1, 1])
    g0.push([[o * 0.36, -0.1, 0.06], [o * 0.85, -0.2, -0.2], 0.26, 0.075, [0, 0.9, -0.2]]);
  (H.add(t(P0('drMane', g0), j, { outline: C0 })),
    s &&
      H.add(
        t(
          P0(
            'drManeIn',
            g0
              .slice(0, M0)
              .filter((o, c) => c % 2 === 0)
              .map(([o, c, a, h, f]) => [hn(o, [0, 0.02, 0.04]), c, a * 0.55, h * 0.6, f]),
          ),
          E.t(X),
          { outline: !1 },
        ),
      ));
  const d0 = [],
    s0 = s ? 7 : n ? 5 : 4;
  for (let o = 0; o < s0; o++) {
    const c = -0.9 + (o / (s0 - 1)) * 1.8,
      a = Math.sin(c);
    d0.push([
      [a * 0.33, -0.22 - (1 - Math.abs(a)) * 0.08, Math.cos(c) * 0.26],
      [a * 0.8, -1, 0.4],
      0.26 + (1 - Math.abs(a)) * 0.1,
      0.07,
      [a * 0.6, 0.6, 0.2],
    ]);
  }
  (H.add(t(P0('drBeard', d0), j, { outline: g })),
    H.add(
      t(
        e('oC|drEarrings', () =>
          L([-1, 1].map((o) => r(_(0.075, 0.018, 5, 14, 8), [o * 0.43, -0.17, -0.01], [0, u / 2, 0]))),
        ),
        m,
        { outline: g },
      ),
    ));
  const R0 = (o) => O0(o, v) * c0;
  (w.add(t(dt('dr', v), E.t(M), { outline: !1 })),
    w.add(
      t(
        e('oC|drBelly', () => r(T(0.26, 16, 12), [0, 0.11, R0(0.11) - 0.16], null, [1.1, 0.85, 0.8])),
        E.t(M),
        { outline: g },
      ),
    ),
    w.add(
      t(
        Bn(
          'oC|drHarness',
          v,
          [
            [
              [1, 0.47],
              [0.45, 0.33],
              [-0.3, 0.17],
              [-0.85, 0.05],
            ],
            [
              [-1, 0.47],
              [-0.45, 0.33],
              [0.3, 0.17],
              [0.85, 0.05],
            ],
            [
              [u - 0.9, 0.47],
              [u - 0.4, 0.36],
              [u, 0.32],
              [u + 0.4, 0.36],
              [u + 0.9, 0.47],
            ],
          ],
          0.07,
        ),
        e0,
        { outline: g },
      ),
    ),
    w.add(
      t(
        e('oC|drBoss', () => r(Q(0.075, 0.075, 0.03, 10), [0, 0.26, R0(0.26) + 0.03], [u / 2, 0, 0])),
        m,
        { outline: g },
      ),
    ),
    w.add(t(Tn('drBelt', v, 0.01, 0.045, 0.02), m, { outline: g })),
    s &&
      R.add(
        t(
          e('oC|drSpots', () => {
            const o = [],
              c = s ? 14 : 9,
              a = 0.28 * v,
              h = 0.44 * v;
            for (let f = 0; f < c; f++) {
              const C = (f / c) * En + (f % 2) * 0.2,
                K = (f % 2 ? -0.05 : -0.12) + 0.05,
                n0 = (0.05 - K) / 0.2,
                q = a + (h - a) * n0 + 0.01;
              o.push(
                r(J(0.035, 5, 1), [Math.sin(C) * q, K, Math.cos(C) * q * c0], [0, C, 0], [1, 0.8, 0.35]),
              );
            }
            return L(o);
          }),
          E.t(3818070),
          { outline: !1 },
        ),
      ));
  for (const o of [k.kneeR, k.kneeL])
    o.add(
      t(
        e('oC|drAnklet', () => r(_(0.12, 0.028, 4, 14, 8), [0, -0.08, 0], [u / 2, 0, 0])),
        m,
        { outline: !1 },
      ),
    );
  w.add(
    t(
      Bn(
        'oC|drScarfBack',
        v,
        [
          [
            [u - 1.3, 0.45],
            [u - 0.6, 0.4],
            [u, 0.38],
            [u + 0.6, 0.4],
            [u + 1.3, 0.45],
          ],
        ],
        0.085,
      ),
      E.t(ln),
      { outline: g },
    ),
  );
  const _0 = [k.elR, k.elL].map((o) =>
      G0(o, [0, 0, -0.08], s ? 4 : 3, [0.2, 0.2, 0.2], (c, a) => {
        c.add(t(k0(0.1 - a * 0.01, 0.21, 0.016), E.t(ln), { pos: [0, -0.1, 0], outline: n ? g : !1 }));
      }),
    ),
    Y = o0(new A());
  (Y.position.set(0, 0.84, -0.5), w.add(Y));
  const $ = 0.82,
    N = u * 1.42,
    B0 = 7;
  Y.add(
    t(
      e('oC|drFrame', () => {
        const o = new qn($, 0.038, W0(6, 3, 4), W0(30, 10, 16), N);
        return (
          o.deleteAttribute('uv'),
          L([
            o.rotateZ(u / 2 - N / 2),
            ...[-1, 1].map((c) => m0([c * 0.42, -0.62, 0.02], [c * 0.22, -0.45, 0.32], 0.04, 6)),
          ])
        );
      }),
      m,
      { outline: g },
    ),
  );
  const T0 = e('oC|drBarrel', () =>
      nn(
        n
          ? [
              [0.15, -0.12],
              [0.18, -0.06],
              [0.19, 0],
              [0.18, 0.06],
              [0.15, 0.12],
            ]
          : [
              [0.15, -0.12],
              [0.19, 0],
              [0.15, 0.12],
            ],
        W0(12, 5, 8),
      ).rotateX(u / 2),
    ),
    h0 = e('oC|drHeads', () =>
      L(
        (n ? [-1, 1] : [1]).map((o) =>
          s
            ? r(Q(0.155, 0.155, 0.02, 12), [0, 0, o * 0.12], [u / 2, 0, 0])
            : r(on(0.155, 8), [0, 0, o * 0.122], [0, o > 0 ? 0 : u, 0]),
        ),
      ),
    ),
    E0 = e('oC|drRims', () =>
      L((s ? [-1, 1] : [1]).map((o) => r(_(0.155, 0.02, 3, 12, 8), [0, 0, o * 0.125]))),
    ),
    u0 = [];
  for (let o = 0; o < B0; o++) {
    const c = -N / 2 + 0.17 + (o / (B0 - 1)) * (N - 0.34),
      a = o0(new A());
    (a.position.set(Math.sin(c) * $, Math.cos(c) * $, 0),
      (a.rotation.z = -c),
      Y.add(a),
      a.add(t(T0, e0, { outline: g })),
      a.add(t(h0, x, { outline: !1 })),
      n && a.add(t(E0, m, { outline: !1 })),
      u0.push({ d: a, a: c }));
  }
  const Z0 = new X0();
  Y.add(Z0);
  const G = e('oC|drStick', () => r(Q(0.034, 0.042, 0.72, 7), [0, 0.2, 0])),
    z = e('oC|drStickRings', () =>
      L([
        r(Q(0.05, 0.05, 0.05, 8, !0), [0, -0.12, 0]),
        r(Q(0.048, 0.048, 0.05, 8, !0), [0, 0.46, 0]),
        i0([0, -0.16, 0], [0, -1, 0], 0.06, 0.045, 6),
      ]),
    ),
    w0 = e('oC|drKnob', () => r(T(0.11, 12, 9), [0, 0.6, 0], null, [1, 1.1, 1])),
    p0 = e('oC|drKnobBand', () => r(_(0.105, 0.022, 4, 14, 8), [0, 0.6, 0], [u / 2, 0, 0])),
    L0 = [];
  for (const o of [k.handR, k.handL]) {
    const c = new A();
    (o.add(c),
      L0.push(c),
      c.add(t(G, E.t(b), { outline: g })),
      c.add(t(z, m, { outline: !1 })),
      c.add(t(w0, x, { outline: g })),
      c.add(t(p0, m, { outline: !1 })));
  }
  ((k.weaponR = L0[0]), (k.weaponL = L0[1]));
  const W = new X0();
  (W.position.set(0, 0.62, 0), L0[0].add(W));
  const l = new X0();
  return (
    l.position.set(0, 0.26, 0.28),
    w.add(l),
    Object.assign(k.anchors, { weaponTip: W, drums: Z0, chest: l }),
    k.sec.push((o) => {
      const c = o.time + o.seed,
        a = Rn(o),
        h = o.act ? o.actT / o.actDur : 0,
        f = v0(o, 'cast', 0.12, 0.9),
        C = Math.sin(c * 32);
      f > 0 &&
        ((k.shR.rotation.x += C * 0.2 * f),
        (k.shL.rotation.x -= C * 0.2 * f),
        (k.elR.rotation.x += C * 0.15 * f),
        (k.elL.rotation.x -= C * 0.15 * f));
      const K = o.act === 'castUp' ? V(0.76, 0.82, h) * (1 - V(0.86, 1, h)) : 0,
        n0 = v0(o, 'spin', 0.08, 0.92);
      for (const { d: t0, a: l0 } of u0) {
        let U = K;
        (f > 0 && (U = Math.max(U, f * Math.max(0, l0 < 0 ? C : -C) ** 3)),
          n0 > 0 && (U = Math.max(U, n0 * Math.max(0, Math.sin(o.spinAng * 2 + l0 * 2.2)) ** 6)),
          t0.scale.setScalar(1 + U * 0.16));
      }
      const q = o.base === 'run' ? Math.abs(Math.sin(o.runPh)) : 0;
      ((Y.position.y = 0.84 + q * 0.03 * o.run - K * 0.03),
        Y.rotation.set(-o.P[I0.TX] * 0.2 + o.run * 0.06, 0, Math.sin(c * 0.9) * 0.015));
      for (let t0 = 0; t0 < 2; t0++)
        D0(
          _0[t0],
          k.spinG,
          0.8,
          0.18 + a * 1.2 + Math.sin(c * 10 + t0) * 0.12 * a + n0 * 0.3,
          (t0 ? 0.12 : -0.12) * (1 + n0 * 4),
          0.12,
          o,
          t0 * 1.3,
          1 + 1.5 * a,
        );
    }),
    fn(k, {
      styleObj: gt,
      radius: 1.2,
      holdR: !0,
      holdL: !0,
      runHz: 1.15,
      stride: 0.55,
      lean: 0.7,
      bob: 1.5,
      kMul: 0.9,
      deadLift: 0.4,
      rest: St,
      opts: d,
      key: 'oniC_drum',
      deadAxis: 'z',
      deadRot: 1.25,
      runPose: B({ SRX: -0.8, SLX: -0.8, SRZ: 0.4, SLZ: 0.4, ERX: -1, ELX: -1, WR: 1.1, WL: 1.1 }),
    })
  );
}
const Bt = B({
    SRX: -0.3,
    SRZ: 0.48,
    ERX: -0.55,
    WR: 0.04,
    SLX: -0.4,
    SLZ: 0.2,
    ELX: -0.95,
    HX: 0.03,
    BY: 0,
    LRZ: 0.04,
    LLZ: 0.04,
  }),
  Et = {
    atk: [
      B({
        SRX: 0.3,
        SRZ: 0.25,
        ERX: -1.6,
        WR: 1.57,
        TY: -0.5,
        HY: 0.4,
        SLX: -0.5,
        SLZ: 0.3,
        ELX: -1,
        BY: -0.04,
      }),
      B({
        SRX: -1.55,
        SRZ: 0,
        ERX: -0.05,
        WR: 1.57,
        TY: 0.5,
        HY: -0.4,
        BX: 0.2,
        BF: 0.18,
        BY: -0.07,
        SLX: 0.4,
        SLZ: 0.4,
        ELX: -0.4,
        LRX: -0.6,
        KR: 0.5,
        LLX: 0.4,
      }),
    ],
    atk2: [
      B({ SRX: -1.35, SRZ: -0.75, ERX: -1.1, WR: 1.55, TY: 0.75, HY: -0.45, SLX: -0.3, SLZ: 0.5, BX: 0.05 }),
      B({
        SRX: -1.4,
        SRZ: 1.35,
        ERX: -0.05,
        WR: 1.55,
        TY: -0.7,
        HY: 0.35,
        SLX: 0.3,
        SLZ: 0.6,
        BX: 0.15,
        BF: 0.1,
      }),
    ],
    cast: B({
      SRX: -1.45,
      SRZ: 0.35,
      ERX: -0.35,
      WR: 1.25,
      SLX: -0.9,
      SLZ: 0.25,
      ELX: -0.7,
      TY: 0.25,
      HY: -0.2,
      HX: 0.05,
    }),
    castUp: [
      B({
        SRX: -3,
        SRZ: 0.1,
        ERX: -0.1,
        WR: 1.45,
        SLX: -0.6,
        SLZ: 0.5,
        ELX: -0.6,
        HX: -0.4,
        BX: -0.1,
        TX: -0.06,
      }),
      B({
        SRX: -1.25,
        SRZ: -0.05,
        ERX: -0.05,
        WR: 2.3,
        SLX: 0.3,
        SLZ: 0.5,
        ELX: -0.4,
        HX: 0,
        BX: 0.35,
        BY: -0.12,
        TX: 0.12,
        LRX: -0.5,
        LLX: -0.5,
        KR: 0.65,
        KL: 0.65,
        LRZ: 0.3,
        LLZ: 0.3,
      }),
    ],
    spin: B({
      WR: 1.57,
      SRZ: 1.45,
      SLZ: 1.2,
      SRX: 0,
      SLX: 0.2,
      ERX: -0.05,
      ELX: -0.3,
      BX: 0.08,
      BZ: 0.08,
      LRZ: 0.16,
      LLZ: 0.16,
      TY: 0,
      HY: 0,
    }),
    dash: B({
      BX: 0.4,
      BY: -0.04,
      BF: 0.2,
      HX: -0.35,
      TX: 0.08,
      SRX: -1.4,
      SRZ: 0.05,
      ERX: -0.1,
      WR: 1.55,
      SLX: 0.9,
      SLZ: 0.3,
      ELX: -0.2,
      LRX: -0.2,
      KR: 0.2,
      LLX: 0.2,
      KL: 0.1,
    }),
    hit: B({ WR: 0.3 }, at),
  };
function wt(d) {
  const n = I.LV,
    s = n === 2,
    p = 16175796,
    M = 4177798,
    S = 2328154,
    Z = 2501722,
    X = 15986918,
    b = 3103696,
    O = 15919308,
    v = 13119530,
    k = 2.06,
    E = 0.86,
    w = n === 2 ? 32 : n ? 16 : 12,
    H = n === 2 ? 24 : n ? 12 : 7,
    R = pn({
      scale: k,
      tw: E,
      top: X,
      skirt: { color: X, bot: 0.44, len: 0.44, jag: 0 },
      legs: { thigh: X, shin: b, foot: 2240622, thick: 1 },
      arms: { upper: X, shoulder: X, forearm: X, hand: p, thick: 1 },
      face: { none: !0, skin: M },
      headGeo: () => e('oC|pnHead', () => r(new mn(xn, w, H), null, null, [1, gn, Mn])),
    }),
    { M: m, torso: j, head: x, rig: e0, neck: g0 } = R;
  (x.scale.setScalar(0.9), (x.position.y = 0.35));
  const M0 = m.t(N0),
    d0 = m.t(b),
    s0 = m.t(X),
    R0 = m.t(p),
    _0 = m.t(Z),
    Y = m.t(ot),
    $ = 0.2,
    N = 0.19;
  for (const [i, y] of [
    [R.shR, R.elR],
    [R.shL, R.elL],
  ])
    ((y.position.y = -$), i.add(t(Q(0.064, 0.062, $ - 0.06, 9, !0), s0, { pos: [0, -$ * 0.55, 0] })));
  for (const [i, y] of [
    [R.elR, R.handR],
    [R.elL, R.handL],
  ])
    ((y.position.y = -N), i.add(t(Q(0.06, 0.058, N - 0.06, 9, !0), s0, { pos: [0, -N * 0.45, 0] })));
  for (const [i, y] of [
    [R.hipR, R.kneeR],
    [R.hipL, R.kneeL],
  ])
    ((y.position.y = -0.21), i.add(t(Q(0.085, 0.08, 0.17, 9, !0), s0, { pos: [0, -0.12, 0] })));
  const B0 = xn + 0.014,
    T0 = (i) =>
      e('oC|pnShell' + i, () =>
        L([
          r(new mn(B0, w / 2, H, i < 0 ? -u / 2 : u / 2, u), null, null, [1, gn, Mn]),
          r(T(0.075, 12, 8), [i * 0.415, -0.05, -0.02], null, [0.55, 1, 0.8]),
        ]),
      ),
    h0 = o0(new A()),
    E0 = o0(new A());
  (x.add(h0, E0), h0.add(t(T0(-1), R0, { outline: C0 })), E0.add(t(T0(1), R0, { outline: C0 })));
  const u0 = q0(h0, {
      sides: [-1],
      x: 0.15,
      y: -0.03,
      w: 0.062,
      h: 0.042,
      roll: 0.14,
      sclera: 1840678,
      pupil: 16777215,
      pw: 0.014,
      ph: 0.014,
      px: 0.014,
      py: 0.012,
      lift: 0.01,
    }),
    Z0 = q0(E0, {
      sides: [1],
      x: 0.15,
      y: -0.03,
      w: 0.062,
      h: 0.042,
      roll: 0.14,
      sclera: 1840678,
      pupil: 16777215,
      pw: 0.014,
      ph: 0.014,
      px: 0.014,
      py: 0.012,
      lift: 0.01,
    });
  for (const [i, y] of [
    [h0, -1],
    [E0, 1],
  ])
    (i.add(
      t(
        e('oC|pnBrow' + y, () => L([Y0(k0(0.11, 0.018, 0.012), y * 0.155, 0.06, 0.02, y * 0.18)])),
        f0(1841200),
        { outline: !1 },
      ),
    ),
      i.add(
        t(
          e('oC|pnLip' + y, () => L([Y0(k0(0.045, 0.012, 0.012), y * 0.024, -0.205, 0.018, y * 0.22)])),
          f0(10635850),
          { outline: !1 },
        ),
      ));
  const G = o0(new A());
  (x.add(G),
    G.add(
      t(
        e('oC|pnDemEye', () =>
          Y0(n === 2 ? T(1, 12, 8) : J(1, 8, 1), -0.15, -0.02, 0, -0.3, [0.085, 0.06, 0.02]),
        ),
        tn(...et),
        { outline: !1 },
      ),
    ),
    G.add(
      t(
        e('oC|pnDemPupil', () =>
          Y0(n === 2 ? T(1, 8, 6) : J(1, 6, 1), -0.15, -0.02, 0.012, 0, [0.014, 0.05, 0.02]),
        ),
        f0(1311748),
        { outline: !1 },
      ),
    ),
    G.add(
      t(
        e('oC|pnDemMouth', () =>
          L([Y0(n === 2 ? T(1, 12, 6) : J(1, 8, 1), -0.11, -0.19, 0, 0.32, [0.13, 0.045, 0.02])]),
        ),
        f0(kn),
        { outline: !1 },
      ),
    ),
    G.add(
      t(
        e('oC|pnSaw', () =>
          L(
            Array.from({ length: s ? 6 : 4 }, (i, y) => {
              const F = -0.02 - y * (s ? 0.033 : 0.05),
                a0 = -0.2 + (F + 0.02) * -0.32 * -1;
              return L([
                i0(H0(F, a0 + 0.03, 0), [0, -1, 0.3], 0.05, 0.015, 4),
                i0(H0(F - 0.016, a0 - 0.035, 0), [0, 1, 0.3], 0.045, 0.014, 4),
              ]);
            }),
          ),
        ),
        f0(Hn),
        { outline: !1 },
      ),
    ),
    G.add(
      t(
        P0('pnDemBrow', [
          [H0(-0.1, 0.08, -0.01), [-0.6, 0.75, 0.4], 0.22, 0.045, [-0.5, 0.5, -0.5]],
          [H0(-0.22, 0.09, -0.01), [-0.9, 0.55, 0.2], 0.24, 0.045, [-0.4, 0.5, -0.6]],
        ]),
        m.t(wn),
        { outline: g },
      ),
    ),
    G.add(
      t(
        e('oC|pnDemEar', () => i0([-0.38, -0.02, -0.04], [-1, 0.55, -0.35], 0.24, 0.07, 5)),
        m.t(S),
        { outline: g },
      ),
    ),
    G.add(
      t(
        e('oC|pnSeam', () => {
          const i = (
              n
                ? [
                    [0, 0.3],
                    [0.03, 0.2],
                    [-0.01, 0.1],
                    [0.025, 0],
                    [-0.005, -0.1],
                    [0.02, -0.2],
                    [0, -0.3],
                  ]
                : [
                    [0, 0.3],
                    [0.03, 0.1],
                    [-0.01, -0.1],
                    [0, -0.3],
                  ]
            ).map(([F, a0]) => H0(F, a0, 0.018)),
            y = [];
          for (let F = 0; F < i.length - 1; F++) y.push(S0(i[F], i[F + 1], 0.028, 0.02, [0, 0, 1]));
          return L(y);
        }),
        tn(1.5, 0.22, 0.08),
        { outline: !1 },
      ),
    ),
    G.add(
      t(
        e('oC|pnFlap', () => {
          const i = new mn(B0, W0(8, 4, 5), W0(5, 3, 3), -u * 0.42, u * 0.36, u * 0.55, u * 0.3);
          return (i.deleteAttribute('uv'), r(i, [-0.02, -0.16, 0.03], [0.5, 0, -0.15], [1, gn, Mn]));
        }),
        m.t(p, { side: an }),
        { outline: g },
      ),
    ),
    G.add(
      t(
        e('oC|pnDemHorn', () =>
          L(
            sn(
              [
                [-0.2, 0.3, 0.1],
                [-0.34, 0.54, 0.06],
                [-0.41, 0.78, -0.06],
                [-0.36, 0.98, -0.24],
              ],
              0.095,
              0.02,
              7,
            ),
          ),
        ),
        m.t(Xn),
        { outline: g },
      ),
    ),
    x.add(
      t(
        e('oC|pnHair', () =>
          L([
            r(Zn(0.42, s ? 0.45 : n ? 0.462 : 0.482, 0.52), [0, 0, 0]),
            ...[-1, 1].map((i) => i0([i * 0.36, 0.06, 0.08], [i * 0.15, -1, 0.05], 0.42, 0.06, 6)),
            I.bang(-0.14, 0.13, 0.05, 0.3, 0.3, 0.45),
            I.bang(0.14, 0.13, 0.05, 0.3, 0.3, 0.45),
          ]),
        ),
        _0,
        { outline: C0 },
      ),
    ));
  const z = new A();
  (z.position.set(0, 0.33, -0.05),
    (z.rotation.x = -0.2),
    x.add(z),
    z.add(
      t(
        e('oC|pnCap', () =>
          nn(
            [
              [0, -0.04],
              [0.37, -0.04],
              [0.375, 0.14],
              [0.385, 0.26],
              [0.33, 0.31],
              [0, 0.32],
            ],
            4,
            u / 4,
          ).scale(1, 1, 0.9),
        ),
        d0,
        { outline: C0 },
      ),
    ),
    z.add(
      t(
        e('oC|pnCapBand', () =>
          nn(
            [
              [0.385, -0.05],
              [0.395, 0.04],
            ],
            4,
            u / 4,
          ).scale(1.02, 1, 0.92),
        ),
        M0,
        { outline: !1 },
      ),
    ),
    z.add(
      t(
        e('oC|pnJade', () =>
          r(n === 2 ? T(0.06, 10, 8) : J(0.06, 6, 2), [0, 0.1, 0.27], null, [1, 1.2, 0.5]),
        ),
        m.t(15267310),
        { outline: g },
      ),
    ));
  const w0 = [-1, 1].map((i) =>
    G0(z, [i * 0.1, 0.04, -0.29], s ? 3 : n ? 2 : 1, [0.2, 0.2], (y, F) => {
      y.add(t(k0(0.06, n ? 0.21 : 0.36, 0.014), d0, { pos: [0, n ? -0.1 : -0.18, 0], outline: n ? g : !1 }));
    }),
  );
  (I.crossCollar(R, b, 0.075), j.add(t(Tn('pnBelt', E, 0.04, 0.05), d0, { outline: g })));
  const p0 = O0(0.04, E) * c0 + 0.05;
  (j.add(
    t(
      e('oC|pnPendant', () =>
        L([
          m0([0.06, 0.02, p0], [0.07, -0.22, p0 + 0.02], 0.012, 4),
          r(Q(0.05, 0.05, 0.02, 10), [0.07, -0.26, p0 + 0.02], [u / 2, 0, 0]),
        ]),
      ),
      m.t(8380600),
      { outline: g },
    ),
  ),
    e0.add(
      t(
        e('oC|pnHem', () => r(_(0.44 * E, 0.04, 4, 22, 10), [0, 0.05 - 0.42, 0], [u / 2, 0, 0], [1, c0, 1])),
        d0,
        { outline: !1 },
      ),
    ));
  const L0 = [];
  for (const i of [R.elR, R.elL])
    (i.add(
      t(
        e('oC|pnCuff', () => Q(0.065, 0.11, 0.12, 12, !0)),
        m.t(X, { side: an }),
        { pos: [0, -N * 0.6, 0], outline: g },
      ),
    ),
      n &&
        i.add(
          t(
            e('oC|pnCuffBand', () => r(_(0.11, 0.024, 4, 14, 8), [0, -N * 0.6 - 0.055, 0], [u / 2, 0, 0])),
            d0,
            { outline: !1 },
          ),
        ),
      L0.push(Nn(R, i, 'pnSl', s0, 0.34, 0.09, 0.14)));
  const W = new A();
  (R.handR.add(W),
    (R.weaponR = W),
    W.add(
      t(
        e('oC|pnHaft', () => r(Q(0.034, 0.04, 1.8, 7), [0, 0.3, 0])),
        m.t(v),
        { outline: g },
      ),
    ),
    W.add(
      t(
        e('oC|pnHaftRings', () =>
          L([
            ...(n ? [-0.3, 0.75] : []).map((i) => r(Q(0.046, 0.046, 0.04, 8, !0), [0, i, 0])),
            r(Q(0.05, 0.042, 0.06, 8), [0, -0.62, 0]),
            r(Q(0.062, 0.046, 0.14, 10), [0, 1.25, 0]),
          ]),
        ),
        M0,
        { outline: g },
      ),
    ),
    W.add(
      t(
        e('oC|pnBristle', () =>
          nn(
            [
              [0.06, 1.3],
              [0.11, 1.4],
              [0.12, 1.48],
              [0.1, 1.58],
              [0.07, 1.64],
              [0, 1.68],
            ],
            W0(12, 6, 8),
          ),
        ),
        m.t(ln),
        { outline: g },
      ),
    ),
    W.add(
      t(
        e('oC|pnInkTip', () =>
          nn(
            [
              [0.104, 1.56],
              [0.085, 1.64],
              [0.05, 1.73],
              [0.02, 1.8],
              [0, 1.86],
            ],
            W0(12, 6, 8),
          ),
        ),
        Y,
        { outline: g },
      ),
    ),
    W.add(
      t(
        e('oC|pnInkGlow', () => r(_(0.105, 0.016, 3, 14, 8), [0, 1.56, 0], [u / 2, 0, 0])),
        tn(1.5, 0.3, 0.1),
        { outline: !1 },
      ),
    ));
  const l = new X0();
  (l.position.set(0, 1.86, 0), W.add(l));
  const o = new X0();
  (o.position.set(0, 1.5, 0), W.add(o));
  const c = o0(new A());
  (c.position.set(0, 1.84, 0), W.add(c));
  const a = e('oC|pnDrop', () =>
      L([r(I.LV ? T(0.045, 8, 6) : J(0.045, 5, 2), [0, -0.03, 0], null, [1, 1.4, 1])]),
    ),
    h = (n ? [0, 1] : [0]).map(() => {
      const i = o0(new A());
      return (c.add(i), i.add(t(a, Y, { outline: !1 })), i);
    }),
    f = m.t(wn);
  R.handL.add(
    t(
      e('oC|pnRoller', () =>
        L([
          m0([-0.2, -0.05, 0.06], [0.2, -0.05, 0.06], 0.03, 7),
          ...(n ? [-1, 1].map((i) => r(T(0.04, 8, 6), [i * 0.21, -0.05, 0.06])) : []),
        ]),
      ),
      m.t(v),
      { outline: g },
    ),
  );
  const C = s ? 4 : 3,
    K = 0.22,
    n0 = G0(R.handL, [0, -0.07, 0.06], C, Array(C).fill(K), (i, y) => {
      i.add(
        t(
          e('oC|pnPaper', () => r(k0(0.36, K + 0.01, 0.012), [0, -K / 2, 0])),
          m.t(O),
          { outline: g },
        ),
      );
      const F = [
        () => [
          S0([-0.13, -0.17, 0.008], [-0.04, -0.05, 0.008], 0.025, 0.004, [0, 0, 1]),
          S0([-0.04, -0.05, 0.008], [0.06, -0.15, 0.008], 0.025, 0.004, [0, 0, 1]),
          S0([0.03, -0.12, 0.008], [0.12, -0.04, 0.008], 0.02, 0.004, [0, 0, 1]),
        ],
        () => [
          r(n ? T(0.025, 8, 6) : J(0.025, 5, 1), [0, -0.05, 0.008], null, [1, 1, 0.3]),
          S0([0, -0.07, 0.008], [0, -0.16, 0.008], 0.04, 0.004, [0, 0, 1]),
          S0([-0.02, -0.16, 0.008], [-0.05, -0.2, 0.008], 0.018, 0.004, [0, 0, 1]),
          S0([0.02, -0.16, 0.008], [0.05, -0.2, 0.008], 0.018, 0.004, [0, 0, 1]),
          S0([0.07, -0.02, 0.008], [0.07, -0.19, 0.008], 0.012, 0.004, [0, 0, 1]),
        ],
        () => [
          S0([-0.1, -0.04, 0.008], [-0.1, -0.19, 0.008], 0.022, 0.004, [0, 0, 1]),
          S0([-0.1, -0.08, 0.008], [-0.02, -0.06, 0.008], 0.014, 0.004, [0, 0, 1]),
          S0([0.04, -0.06, 0.008], [0.12, -0.17, 0.008], 0.022, 0.004, [0, 0, 1]),
        ],
        () => [S0([-0.12, -0.05, 0.008], [0.1, -0.08, 0.008], 0.02, 0.004, [0, 0, 1])],
      ];
      (i.add(
        t(
          e('oC|pnMarks' + y, () => L(F[y % F.length]().slice(0, n ? 9 : 2))),
          Y,
          { outline: !1 },
        ),
      ),
        y === C - 2 &&
          i.add(
            t(
              e('oC|pnSeal', () => r(k0(0.06, 0.06, 0.006), [0.11, -0.17, 0.008])),
              f,
              { outline: !1 },
            ),
          ),
        y === C - 1 &&
          i.add(
            t(
              e('oC|pnRoller2', () =>
                L([
                  m0([-0.2, -K, 0], [0.2, -K, 0], 0.028, 7),
                  ...(n ? [-1, 1].map((a0) => r(T(0.036, 8, 6), [a0 * 0.21, -K, 0])) : []),
                ]),
              ),
              m.t(v),
              { outline: g },
            ),
          ));
    }),
    q = new X0();
  (q.position.set(0, 0.06, 0), x.add(q));
  const t0 = new X0();
  (t0.position.set(0, 0.26, 0.18),
    j.add(t0),
    Object.assign(R.anchors, { weaponTip: l, brush: o, head: q, chest: t0 }),
    (R.eyes = [...u0, ...Z0]));
  let l0 = !0,
    U = 1,
    P = 0;
  ((R.preBake = () => {
    (R.root.updateMatrixWorld(!0), (P = Math.round(new jn().setFromObject(x).max.y * 100) / 100));
    for (const i of [h0, G, ...h]) i.scale.setScalar(1);
  }),
    R.sec.push((i, y) => {
      const F = i.time + i.seed,
        a0 = Rn(i),
        A0 = i.act ? i.actT / i.actDur : 0,
        y0 = v0(i, 'spin', 0.1, 0.9);
      ((U += ((l0 ? 1 : 0) - U) * (1 - Math.exp(-10 * (y || 0)))),
        Math.abs(U - (l0 ? 1 : 0)) < 0.003 && (U = l0 ? 1 : 0),
        h0.scale.setScalar(Math.max(1e-4, U)),
        G.scale.setScalar(Math.max(1e-4, 1 - U)));
      const F0 = v0(i, 'cast', 0.15, 0.85);
      if (F0 > 0) {
        const D = A0 * 9;
        ((R.shR.rotation.x += Math.sin(D * 2.1) * 0.22 * F0),
          (R.shR.rotation.z += Math.cos(D * 1.3) * 0.25 * F0));
      }
      en(c, R.spinG, 1, 0, 0);
      const V0 = i.act === 'castUp' ? V(0.1, 0.25, A0) * (1 - V(0.72, 0.8, A0)) : 0;
      for (let D = 0; D < h.length; D++) {
        const z0 = (F * 1.5 + D * 0.5) % 1;
        (h[D].position.set(0, -z0 * 0.55 * V0, 0),
          h[D].scale.setScalar(Math.max(1e-4, D === 0 ? 0.55 + V0 * 0.45 * (1 - z0) : V0 * (1 - z0 * 0.6))));
      }
      D0(
        n0,
        R.spinG,
        0.86,
        0.1 + a0 * 1.15 + Math.sin(F * 8) * 0.06 * a0 + y0 * 0.6,
        Math.sin(F * 0.9) * 0.06 + y0 * 0.5,
        0.04,
        i,
        0.4,
        0.7 + a0,
      );
      for (let D = 0; D < 2; D++)
        D0(
          w0[D],
          R.spinG,
          0.8,
          0.2 + a0 * 1.1 + y0 * 0.4,
          (D ? 0.1 : -0.1) * (1 + y0 * 3),
          0.08,
          i,
          D * 1.7,
          1 + a0,
        );
      for (let D = 0; D < 2; D++)
        en(
          L0[D],
          R.spinG,
          0.78,
          0.1 + a0 * 0.9 + Math.sin(F * 1.2 + D) * 0.04,
          (D ? 1 : -1) * (0.06 + y0 * 0.9),
        );
    }));
  const r0 = fn(R, {
    styleObj: Et,
    radius: 0.85,
    holdR: !0,
    runHz: 1.35,
    stride: 0.6,
    lean: 0.8,
    bob: 0.7,
    kMul: 1,
    deadLift: 0.3,
    pelvisY: 0.46,
    rest: Bt,
    opts: d,
    key: 'oniC_painter',
    runPose: B({ SLX: 0.6, SLZ: 0.3, ELX: -0.3, WR: 0.5, SRX: -0.7, ERX: -0.6 }),
  });
  return (
    P > 0 && (r0.height = P),
    (r0.setSkin = (i) => {
      l0 = i !== !1;
    }),
    r0
  );
}
const Pn = { spider: ft, incense: Lt, drum: Mt, painter: wt };
function Gt(d, n = {}) {
  return (Pn[d] || (d = 'spider'), Qn(n), Pn[d](n));
}
export { vt as NOTES, xt as STYLE, Yt as WHO, Gt as make };
