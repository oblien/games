import {
  D as c0,
  G as Y,
  as as L0,
  V as M0,
  c as k0,
  d as y0,
  e as Kt,
  T as Dt,
  i as Et,
  E as bt,
  az as Nt,
} from './three.module-DmVVhVvg.js';
import { K } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    begin: Ut,
    buildBiped: Q0,
    finish: tt,
    geo: Vt,
    merged: L,
    xf: s,
    part: n,
    sph: y,
    cyl: t0,
    capsule: Qn,
    boxG: I,
    coneAt: N,
    rodBetween: o0,
    ringG: ft,
    torusRaw: l0,
    gem: b0,
    revolve: F0,
    sg: $,
    sphPart: dt,
    K: k,
    mirror: te,
    basic: m0,
    basicHDR: zt,
    J: C,
    outlineThin: p,
    outlineMed: u0,
    onSurf: Ht,
    onTorso: It,
    torsoR: j0,
    skirtGeo: nt,
    maskGeo: jt,
    beastEyes: ne,
    featherGeo: _0,
    furRollGeo: Zt,
    capeletGeo: qt,
    wCloak: $t,
    pauldronGeo: Jt,
    lamellarGeo: ee,
    quadG: g0,
    circleG: v0,
    smooth: w0,
    blendKeys: Mt,
    poseBiped: Qt,
    weaponPose: tn,
    hornGeo: V0,
    coneG: yt,
    CI: j,
    TORSO_SZ: d0,
    SPIN: ae,
    HIT: Lt,
    DASH: oe,
    BOW_W: se,
    BOW_S: ie,
    SP_W: le,
    SP_S: de,
    BL2_W: nn,
    BL2_S: en,
  } = K,
  m = Math.PI,
  s0 = m * 2,
  kt = 0.92,
  X0 = 0.96,
  an = j.X1,
  re = {
    id: 'horde',
    letter: 'A',
    name: { en: 'The Iron Host', vi: 'Thiết Kỵ' },
    pitch: {
      en: "The Khan's captains as officers of a disciplined army on the march: dark lamellar iron over night-blue deel coats, pointed helmets with horsehair plumes and aventails that half hide the face, cold steel and a few gold rank marks. Each is told apart by one signature colour and one great signature prop.",
      vi: 'Các tướng của Đại Hãn là sĩ quan một đạo quân kỷ luật đang hành binh: giáp lá sắt sẫm khoác ngoài áo deel xanh đêm, mũ trụ nhọn cắm tua lông ngựa cùng tấm che gáy che khuất nửa mặt, thép lạnh và vài dấu hiệu cấp bậc bằng vàng. Mỗi người được nhận ra nhờ một màu riêng và một món binh khí, vật cầm tay lớn đặc trưng.',
    },
  },
  ce = ['archer', 'falconer', 'lancer', 'shaman'],
  he = {
    archer: {
      en: 'Xạ Điêu Thần Tiễn, the Eagle-Shooting Archer: a lean officer in a long night-blue deel under iron lamellar, his face veiled in black below a pointed helmet with a single white eagle feather, a white silk sash, and a great black horn bow with bone tips nearly as tall as he is; a big lacquered quiver of white-fletched arrows rides on his back.',
      vi: 'Xạ Điêu Thần Tiễn: một sĩ quan thon gọn trong áo deel dài xanh đêm dưới lớp giáp lá sắt, mặt che khăn đen dưới mũ trụ nhọn cắm một chiếc lông đại bàng trắng duy nhất, thắt đai lụa trắng, tay cầm cây cung sừng đen khổng lồ đầu bịt xương cao gần bằng người; sau lưng là ống tên sơn mài to đầy những mũi tên lông trắng.',
    },
    falconer: {
      en: 'Kim Điêu Vương, the Lord of the Golden Eagle: a broad captain under a mantle of black fur and dark eagle feathers, a fur-rimmed helmet crested with eagle quills, a heavy moustache behind the nasal bar, a hooked hunting spear in the right hand and, on a thick gold-studded glove, a great golden eagle as big as his chest that shifts, glares and spreads its wings.',
      vi: 'Kim Điêu Vương: một tướng vạm vỡ khoác áo choàng lông thú đen kết lông đại bàng sẫm màu, mũ trụ viền lông cắm chùm lông vũ đại bàng, bộ ria rậm sau thanh che mũi, tay phải cầm giáo săn có móc, còn trên chiếc găng dày đính đinh vàng ở tay trái là một con đại bàng vàng to bằng cả ngực hắn, lúc trở mình, lúc trừng mắt, lúc dang cánh.',
    },
    lancer: {
      en: 'Thiết Kỵ Tiên Phong, the Iron-Horse Vanguard: an armoured rider on a stocky steppe horse in night-blue quilted barding with an iron crinet, breastplate and chamfron; a crimson cloak and plume, and a very long lance with a crimson horsehair tuft and a swallow-tailed pennon that he couches for the charge, sweeps in a full circle or raises as the horse rears.',
      vi: 'Thiết Kỵ Tiên Phong: một kỵ sĩ mặc giáp trên lưng con ngựa thảo nguyên chắc nịch khoác giáp vải chần xanh đêm, giáp sắt che cổ, che ngực và mặt ngựa; áo choàng và tua mũ đỏ thẫm, cây trường thương rất dài có chùm lông ngựa đỏ và lá cờ đuôi én, lúc kẹp ngang nách để xung phong, lúc quét tròn một vòng, lúc giơ cao khi ngựa chồm lên.',
    },
    shaman: {
      en: 'Lôi Cổ Tát Mãn, the Thunder-Drum Shaman: a tall figure in a black robe hung with blue and white ribbons, bronze mirrors and bells, an iron crown with black iron antlers and a beaded fringe that hides his eyes; he beats a great white frame drum painted with a blue thunder sign, and the ribbons fly out when he whirls.',
      vi: 'Lôi Cổ Tát Mãn: một bóng người cao lớn trong áo choàng đen treo đầy dải lụa xanh trắng, gương đồng và chuông nhỏ, đội vương miện sắt có đôi gạc sắt đen và tấm rèm chuỗi hạt che khuất đôi mắt; hắn gõ chiếc trống khung lớn mặt trắng vẽ dấu sấm xanh, và những dải lụa tung bay khi hắn xoay vòng.',
    },
  },
  V = 3159100,
  C0 = 1908517,
  O0 = 7371143,
  et = 14542315,
  r0 = 2042710,
  Y0 = 3425918,
  f0 = 1513244,
  W0 = 1052691,
  q = 14923080,
  Rt = 11041834,
  x0 = 4073248,
  $0 = 2233882,
  Yt = 14197624,
  q0 = 11828565,
  B0 = 1776675,
  K0 = 3811872,
  S0 = 15855850,
  P0 = 11869986,
  rt = 8197144,
  Xt = 1708556,
  o = (d, t) => Vt('dmHC|' + d, t),
  Z0 = (d, t, i) => d + (t - d) * i,
  on = (d) => (d < 0 ? 0 : d > 1 ? 1 : d),
  U = (d, t, i = 0.12, f = 0.85) =>
    d.act === t ? w0(0, i, d.actT / d.actDur) * (1 - w0(f, 1, d.actT / d.actDur)) : 0;
function at(d, t) {
  const i = Float32Array.from(d);
  for (const f of t) i[j[f]] = NaN;
  return i;
}
const ot = ['SLX', 'SLY', 'SLZ', 'ELX', 'WL'];
function A0(d, t, i, f = 7, c = !0) {
  const e = [],
    a = d.length - 1;
  for (let S = 0; S < a; S++) {
    const T = Z0(t, i, S / a),
      l = Z0(t, i, (S + 1) / a);
    (e.push(o0(d[S], d[S + 1], T, f, l)),
      c && K.LV > 0 && S < a - 1 && e.push(s(y(l, Math.max(5, f), 4), d[S + 1])));
  }
  return e;
}
function E0(d, t, i, f = 0, c = 0, e = null) {
  const a = new L0();
  return (
    Ht(a, t, i, f, c),
    e && a.scale.set(e[0], e[1], e[2]),
    a.updateMatrix(),
    d.clone().applyMatrix4(a.matrix)
  );
}
function pt() {
  return o('capHead', () => s(new Kt(0.42, $(22, 9, 13), $(16, 6, 9)), null, null, [1, kt, X0]));
}
function _t(d, t, i, f, c, e, a, S = 854022, T = 0) {
  const l = K.LV,
    R = [];
  for (const w of [-1, 1]) {
    const h = new Y();
    (Ht(h, w * i, f, -0.002, w * T, t[0], t[1], t[2]),
      d.add(h),
      R.push(h),
      l === 2
        ? (h.add(
            n(
              o('leI', () => s(y(1, 10, 7), null, null, [1, 1, 0.35])),
              m0(a),
              { outline: !1, scale: [c, e, c] },
            ),
          ),
          h.add(
            n(
              o('leP', () => s(y(1, 8, 6), [0, 0, 0.3], null, [0.55, 0.62, 0.2])),
              m0(S),
              { outline: !1, scale: [c, e, c] },
            ),
          ),
          h.add(
            n(
              o('leH', () => s(y(1, 6, 4), [-0.35, 0.4, 0.4], null, [0.28, 0.28, 0.1])),
              m0(16777215),
              { outline: !1, scale: [c, e, c] },
            ),
          ))
        : (h.add(n(v0(1, 10), m0(a), { outline: !1, pos: [0, 0, 0.012], scale: [c, e, 1] })),
          h.add(n(v0(1, 8), m0(S), { outline: !1, pos: [0, 0, 0.015], scale: [c * 0.55, e * 0.62, 1] })),
          l &&
            h.add(
              n(v0(1, 6), m0(16777215), {
                outline: !1,
                pos: [-c * 0.35, e * 0.4, 0.018],
                scale: [c * 0.28, e * 0.28, 1],
              }),
            )));
  }
  return R;
}
new M0();
new M0();
const st = new M0(),
  sn = new M0(0, 1, 0);
function ct(d, t, i) {
  st.subVectors(i, t);
  const f = Math.max(1e-4, st.length());
  (d.position.addVectors(t, i).multiplyScalar(0.5),
    d.quaternion.setFromUnitVectors(sn, st.multiplyScalar(1 / f)),
    d.scale.set(1, f, 1));
}
function ht(d, t, i) {
  return (
    d.updateWorldMatrix(!0, !1),
    t.updateWorldMatrix(!0, !1),
    i.setFromMatrixPosition(d.matrixWorld),
    t.worldToLocal(i)
  );
}
function mt(d, t = {}) {
  const { M: i, head: f } = d,
    c = K.LV,
    e = new Y();
  (e.position.set(0, t.y ?? 0.1, t.z ?? -0.01), (e.rotation.x = t.tilt ?? -0.2), f.add(e));
  const a = t.r ?? 0.45,
    S = t.h ?? 0.42,
    T = t.spire ?? 0.2,
    l = `${a}|${S}`,
    R = [
      [a, -0.02],
      [a * 0.985, S * 0.2],
      [a * 0.88, S * 0.45],
      [a * 0.64, S * 0.7],
      [a * 0.36, S * 0.9],
      [a * 0.13, S * 1],
      [0, S * 1.03],
    ];
  (e.add(
    n(
      o('helm|' + l, () =>
        s(
          F0(c === 2 ? R : c ? R.filter((h, _) => _ !== 1) : [R[0], R[2], R[4], R[6]], $(22, 8, 12)),
          null,
          null,
          [1, 1, X0],
        ),
      ),
      i.t(t.color ?? V),
      { outline: u0 },
    ),
  ),
    c === 2 &&
      e.add(
        n(
          o('helmRibs|' + l, () =>
            L(
              [0, 1, 2, 3].flatMap((h, _, W) => {
                const b = (h / W.length) * s0 + m / W.length,
                  H = R.slice(1, 6).map(([P, D]) => [
                    Math.sin(b) * (P + 0.01),
                    D,
                    Math.cos(b) * (P + 0.01) * X0,
                  ]);
                return A0(H, 0.014, 0.01, 4, !1);
              }),
            ),
          ),
          i.t(t.rib ?? O0),
          { outline: !1 },
        ),
      ),
    e.add(
      n(
        o('helmBand|' + l, () =>
          s(
            F0(
              [
                [a + 0.012, 0],
                [a + 0.03, 0.04],
                [a + 0.012, 0.08],
              ],
              $(22, 8, 12),
            ),
            null,
            null,
            [1, 1, X0],
          ),
        ),
        i.t(t.band ?? q),
        { outline: p },
      ),
    ),
    e.add(
      n(
        o('helmPeak|' + l, () => {
          const h = new k0(a + 0.03, a + 0.1, 0.025, $(12, 4, 6), 1, !1, -0.85, 1.7);
          return (h.deleteAttribute('uv'), s(h, [0, 0, 0], null, [1, 1, X0]));
        }),
        i.t(t.color ?? V),
        { outline: p },
      ),
    ),
    e.add(
      n(
        o('helmSpire|' + l + '|' + T, () =>
          L([
            o0([0, S * 0.95, 0], [0, S + T, 0], 0.04, 7, 0.014),
            s(c ? y(0.055, 9, 6) : b0(0.06, 5, 1), [0, S * 1.02, 0], null, [1, 0.7, 1]),
            s(c ? y(0.03, 7, 5) : b0(0.032, 5, 1), [0, S + T, 0]),
          ]),
        ),
        i.t(t.spireColor ?? q),
        { outline: p },
      ),
    ));
  const w = new L0();
  if ((w.position.set(0, S + T, 0), e.add(w), t.av !== null)) {
    const h = t.avArc ?? m * 1.25,
      _ = t.avLen ?? 0.27,
      W = $(16, 6, 9),
      b = o(`helmAv|${l}|${h}|${_}`, () =>
        s(
          F0(
            c
              ? [
                  [a + 0.05, -_],
                  [a + 0.025, -_ * 0.5],
                  [a + 0.004, 0],
                ]
              : [
                  [a + 0.05, -_],
                  [a + 0.004, 0],
                ],
            W,
            m - h / 2,
            h,
          ),
          null,
          null,
          [1, 1, X0],
        ),
      );
    e.add(n(b, i.t(t.av ?? C0, { side: c0 }), { outline: p }));
    const H = c === 2 ? [0.33, 0.66, 0.97] : c ? [0.45, 0.95] : [];
    H.length &&
      e.add(
        n(
          o(`helmAvRows|${l}|${h}|${_}`, () =>
            L(
              H.map((P) => {
                const D = -_ * P,
                  G = a + 0.004 + 0.046 * P + 0.012;
                return s(
                  F0(
                    [
                      [G - 0.006, D - 0.012],
                      [G + 0.006, D],
                      [G - 0.006, D + 0.012],
                    ],
                    W,
                    m - h / 2 + 0.03,
                    h - 0.06,
                  ),
                  null,
                  null,
                  [1, 1, X0],
                );
              }),
            ),
          ),
          i.t(t.avRow ?? O0),
          { outline: !1 },
        ),
      );
  }
  return (
    t.fur !== void 0 &&
      e.add(
        n(Zt(a + 0.02, 0.06, !0, s0, 20), i.t(t.fur), { outline: p, pos: [0, 0.02, 0], scale: [1, 1, X0] }),
      ),
    t.cheeks !== void 0 &&
      f.add(
        n(
          o('helmCheeks', () =>
            L(
              [-1, 1].map((h) =>
                E0(c ? I(0.13, 0.24, 0.035) : g0(0.13, 0.24), h * 0.36, -0.1, 0.02, h * 0.12),
              ),
            ),
          ),
          i.t(t.cheeks),
          { outline: p },
        ),
      ),
    t.nasal !== void 0 &&
      f.add(
        n(
          o('helmNasal', () => E0(I(0.05, 0.2, 0.03), 0, 0.06, 0.025)),
          i.t(t.nasal),
          { outline: p },
        ),
      ),
    t.mask !== void 0 &&
      f.add(n(jt(), i.t(t.mask, c === 2 ? { side: c0 } : void 0), { outline: p, scale: [1.015, 1, 1.015] })),
    { g: e, top: w, R: a, Hh: S }
  );
}
function Wt(d, t, i, f, c = {}) {
  const e = K.LV,
    a = e === 2 ? 9 : e ? 6 : 4,
    S = c.len ?? 0.36,
    T = c.rad ?? 0.05,
    l = C(new Y());
  return (
    l.position.set(i[0], i[1], i[2]),
    t.add(l),
    l.add(
      n(
        o(`plume|${S}|${T}|${a}`, () =>
          L([
            ...Array.from({ length: a }, (R, w) => {
              const h = (w / a) * s0,
                _ = 0.85 + 0.3 * (((w * 5) % 3) / 2);
              return N(
                [Math.sin(h) * 0.02, 0.03, Math.cos(h) * 0.02],
                [Math.sin(h) * 0.55, 0.5 - 0.15 * _, Math.cos(h) * 0.55 - 0.35],
                S * 0.4 * _,
                T,
                5,
              );
            }),
            ...Array.from({ length: a }, (R, w) => {
              const h = (w / a) * s0 + 0.3,
                _ = 0.85 + 0.3 * (((w * 7) % 3) / 2);
              return N(
                [Math.sin(h) * T * 0.8, 0.02, Math.cos(h) * T * 0.8 - 0.01],
                [Math.sin(h) * 0.35, -1, Math.cos(h) * 0.35 - 0.45],
                S * _,
                T * 0.75,
                5,
              );
            }),
          ]),
        ),
        ln(d, f),
        { outline: p },
      ),
    ),
    d.sec.push((R) => {
      const w = R.time + R.seed,
        h = R.run,
        _ = R.act === 'spin' ? 1 : 0,
        W = U(R, 'dash', 0.1, 0.8);
      ((l.rotation.x =
        0.05 + h * 0.45 + W * 0.55 + Math.sin(w * 1.7) * 0.06 + Math.sin(w * 9) * 0.06 * h - R.P[j.BX] * 0.5),
        (l.rotation.z = Math.sin(w * 1.3) * 0.08 + _ * 0.5));
    }),
    l
  );
}
const ln = (d, t, i) => d.M.t(t, i);
function St(d, t = {}) {
  const { M: i, torso: f, tw: c } = d,
    e = K.LV,
    a = (t.rows ?? [0.05, 0.12, 0.19, 0.26, 0.33]).filter((T, l) =>
      e === 2 ? !0 : e ? l % 2 === 1 : l % 2 === 0,
    );
  (f.add(
    n(
      o('lamRows|' + c + a.join(), () =>
        L(
          a.map((T) =>
            s(
              e ? new Dt(j0(T, c) + 0, 0.02, 3, e === 2 ? 22 : 12) : l0(j0(T, c), 0.02, 3, 10, 8),
              [0, T, 0],
              [m / 2, 0, 0],
              [1, d0, 1],
            ),
          ),
        ),
      ),
      i.t(t.row ?? O0),
      { outline: !1 },
    ),
  ),
    f.add(
      n(
        o('collar|' + c, () =>
          s(l0(0.155 * (0.6 + c * 0.4), 0.045, 5, 18, 9), [0, 0.445, 0], [m / 2 + 0.15, 0, 0], [1, 0.95, 1]),
        ),
        i.t(t.collar ?? Y0),
        { outline: p },
      ),
    ),
    f.add(
      n(ft(0.29 * c + 0.012, 0.038, 5, 26, 10), i.t(t.belt ?? x0), {
        pos: [0, 0.015, 0],
        rot: [m / 2, 0, 0],
        scale: [1, d0, 1],
      }),
    ));
  const S = j0(0.015, c) * d0;
  f.add(n(e ? I(0.11, 0.075, 0.03) : g0(0.11, 0.075), i.t(q), { outline: p, pos: [0, 0.015, S + 0.04] }));
}
function xt(d, t, i, f = 1.15) {
  const c = K.LV;
  for (const [e, a] of [
    [d.shR, -1],
    [d.shL, 1],
  ])
    (e.add(
      n(Jt(), d.M.t(t), {
        pos: [a * 0.02, 0, 0],
        rot: [0, 0, -a * 0.3],
        scale: [f, f * 0.95, f],
        outline: p,
      }),
    ),
      c > 0 &&
        e.add(
          n(
            o('pRim', () => s(l0(0.148, 0.016, 4, 16, 8), [0, 0.012, 0], [m / 2, 0, 0])),
            d.M.t(i),
            { outline: !1, pos: [a * 0.02, 0, 0], rot: [0, 0, -a * 0.3], scale: [f, f * 0.95, f] },
          ),
        ));
}
function gt(d, t, i) {
  const f = K.LV;
  for (const c of [d.kneeR, d.kneeL])
    (c.add(
      n(
        o('bootToe', () => L([N([0, -0.125, 0.1], [0, 0.65, 1], 0.1, 0.045, 6)])),
        d.M.t(t),
        { outline: p },
      ),
    ),
      i !== void 0 &&
        f > 0 &&
        c.add(
          n(
            o('bootCuff', () => s(l0(0.075, 0.022, 4, 12, 7), [0, 0, 0], [m / 2, 0, 0])),
            d.M.t(i),
            { outline: !1 },
          ),
        ));
}
function dn(d, t, i, f, c = 0.26, e = 0.07) {
  const a = [];
  for (const [S, T] of [
    [0, 1],
    [0.05, 0.8],
  ]) {
    const l = C(new Y());
    (l.position.set(i + S, 0, f),
      d.torso.add(l),
      l.add(
        n(K.LV ? I(e, c * T, 0.018) : g0(e, c * T), d.M.t(t, K.LV ? void 0 : { side: c0 }), {
          outline: p,
          pos: [0, (-c * T) / 2, 0],
        }),
      ),
      a.push(l));
  }
  return (
    d.sec.push((S) => {
      const T = S.time + S.seed,
        l = S.run,
        R = S.act === 'spin' ? 1 : 0;
      a.forEach((w, h) => {
        ((w.rotation.x =
          0.1 + l * 0.7 + Math.sin(T * 2.1 + h) * 0.08 + Math.sin(T * 11 + h) * 0.1 * l - S.P[j.BX] * 0.6),
          (w.rotation.z = Math.sin(T * 1.6 + h * 0.7) * 0.08 + R * 0.9 * 1));
      });
    }),
    a
  );
}
function G0(d, t, i, f, c = q, e = et) {
  const a = new Y();
  return (
    It(a, t, i, d.tw, 0.012),
    d.torso.add(a),
    a.add(n(t0(f, f, 0.03, 14), d.M.t(c), { outline: p, rot: [m / 2, 0, 0] })),
    K.LV > 0 &&
      a.add(
        n(t0(f * 0.72, f * 0.72, 0.034, 12), d.M.t(e), {
          outline: !1,
          rot: [m / 2, 0, 0],
          pos: [0, 0, 0.004],
        }),
      ),
    a
  );
}
const wt = 1.22,
  rn = [
    [0, 0],
    [0.12, -0.05],
    [0.28, -0.15],
    [0.43, -0.205],
    [0.55, -0.19],
  ].map(([d, t]) => [d * wt, t * 1.1]),
  it = [
    [0.55, -0.19],
    [0.63, -0.13],
    [0.7, -0.03],
  ].map(([d, t]) => [d * wt, t * 1.1]),
  z0 = new M0(0, 0.685 * wt, -0.06),
  I0 = 0.86,
  Bt = k({
    SLX: -1.5,
    SLZ: 0.3,
    ELX: -0.02,
    WL: 0,
    SRX: -1.5,
    SRZ: -0.55,
    ERX: -2.2,
    TY: -0.9,
    HY: 0.8,
    HX: 0.05,
    BX: 0.02,
    LRX: 0.3,
    LLX: -0.3,
    LRZ: 0.22,
    LLZ: 0.22,
    X1: 1,
  }),
  J0 = k({
    SLX: -1.5,
    SLZ: 0.3,
    ELX: -0.02,
    WL: 0,
    SRX: -1.05,
    SRZ: 0.85,
    ERX: -0.9,
    TY: -0.9,
    HY: 0.8,
    HX: 0.05,
    BX: -0.04,
    LRX: 0.3,
    LLX: -0.3,
    LRZ: 0.22,
    LLZ: 0.22,
    X1: 0,
  }),
  At = k({
    SLX: -1.55,
    SLZ: 0.32,
    ELX: 0,
    WL: -0.05,
    SRX: -1.55,
    SRZ: -0.75,
    ERX: -2.45,
    TY: -1,
    HY: 0.88,
    HX: 0,
    BX: 0.05,
    BY: -0.05,
    LRX: 0.45,
    LLX: -0.4,
    LRZ: 0.3,
    LLZ: 0.3,
    KR: 0.35,
    KL: 0.3,
    X1: 1,
  }),
  cn = k({
    SLX: -1.45,
    SLZ: 0.3,
    ELX: -0.15,
    WL: 0.05,
    SRX: -1.4,
    SRZ: -0.2,
    ERX: -1.8,
    TY: -0.9,
    HY: 0.8,
    BX: 0.02,
    BY: -0.04,
    LRX: 0.4,
    LLX: -0.35,
    LRZ: 0.28,
    LLZ: 0.28,
    KR: 0.3,
    KL: 0.25,
    X1: 0.25,
  }),
  hn = k({
    SLX: -2.55,
    SLZ: 0.1,
    ELX: -0.05,
    WL: 0,
    SRX: -2.2,
    SRZ: -0.5,
    ERX: -2.15,
    TY: -0.85,
    HY: 0.7,
    HX: -0.45,
    BX: -0.2,
    TX: -0.08,
    LRX: 0.35,
    LLX: -0.35,
    LRZ: 0.25,
    LLZ: 0.25,
    KR: 0.25,
    X1: 1,
  }),
  un = k({
    SLX: -2.55,
    SLZ: 0.1,
    ELX: -0.05,
    WL: 0,
    SRX: -1.9,
    SRZ: 0.8,
    ERX: -0.8,
    TY: -0.85,
    HY: 0.7,
    HX: -0.45,
    BX: -0.24,
    TX: -0.08,
    LRX: 0.35,
    LLX: -0.35,
    LRZ: 0.25,
    LLZ: 0.25,
    X1: 0,
  }),
  fn = k({
    BX: -0.3,
    TX: -0.12,
    HX: 0.25,
    LRX: -1.35,
    KR: 1.9,
    LLX: -0.55,
    KL: 1.5,
    LRZ: 0.12,
    LLZ: 0.12,
    SLX: -1.25,
    SLZ: 0.35,
    ELX: -0.2,
    WL: 0.35,
    SRX: 0.55,
    SRZ: 0.7,
    ERX: -0.5,
    X1: 0,
  }),
  Ln = {
    atk: [Bt, J0],
    atk2: [Bt, J0],
    cast: At,
    castUp: [hn, un],
    spin: k({
      SRZ: 1.4,
      SLZ: 1.35,
      SRX: -0.1,
      SLX: -0.2,
      ERX: -0.2,
      ELX: -0.05,
      WL: 1.3,
      BX: 0.08,
      LRZ: 0.14,
      LLZ: 0.14,
      HX: 0,
      HY: 0,
      TY: 0,
      X1: 0,
    }),
    dash: fn,
    hit: k({ X1: 0 }, Lt),
  },
  Rn = k({
    SLX: -0.3,
    SLZ: 0.85,
    ELX: -0.9,
    WL: -0.45,
    SRX: 0.05,
    SRZ: 0.18,
    ERX: -0.35,
    BX: 0.03,
    HX: -0.03,
    X1: 0,
  }),
  Xn = k({ SLX: -0.4, SLZ: 0.45, ELX: -0.5, WL: 0.55, HX: -0.12 });
function pn(d, t, i) {
  if (d.act === 'cast') {
    const f = w0(0, 0.1, i) * (1 - w0(0.94, 1, i));
    i < 0.86 ? Mt(t, cn, At, w0(0.08, 0.78, i), f) : Mt(t, J0, J0, 0, f);
  } else d.act === 'dash' && (t[j.BY] += Math.sin(m * w0(0.04, 0.92, i)) * 0.34);
}
function mn(d) {
  const t = K.LV,
    i = t === 2,
    f = 1.6,
    c = 0.98,
    e = Q0({
      scale: f,
      tw: c,
      top: V,
      skirt: { color: r0, bot: 0.4, len: 0.3, jag: 0 },
      legs: { thigh: f0, shin: B0, foot: B0, sole: C0 },
      arms: { upper: r0, shoulder: r0, forearm: V, hand: x0, cuff: Rt },
      face: {
        skin: Yt,
        eyeColor: Xt,
        eyeW: 0.058,
        eyeH: 0.074,
        eyeX: 0.155,
        eyeY: -0.025,
        brow: { color: 1380364, angle: 0.32, r: 0.02, len: 0.095, dy: 0.035 },
        mouth: 'none',
      },
      headGeo: pt,
    }),
    { M: a, torso: S, head: T, rig: l } = e;
  (T.scale.setScalar(0.97),
    St(e, { collar: Y0 }),
    l.add(
      n(nt(0.29 * c, 0.36 * c, 0.17, 0), a.t(V, { side: c0 }), {
        outline: p,
        pos: [0, 0.06, 0],
        scale: [1, 1, d0],
      }),
    ),
    t &&
      l.add(
        n(
          o('arTassetRows', () =>
            L(
              [0.08, 0.15].map((u) =>
                s(l0(0.3 * c + 0.035 * (u / 0.17), 0.013, 3, 22, 8), [0, 0.06 - u, 0], [m / 2, 0, 0]),
              ),
            ),
          ),
          a.t(O0),
          { outline: !1, scale: [1, 1, d0] },
        ),
      ),
    S.add(
      n(ft(0.29 * c + 0.02, 0.05, 5, 26, 10), a.t(S0), {
        pos: [0, -0.02, 0],
        rot: [m / 2, 0, 0],
        scale: [1, d0, 1],
      }),
    ),
    dn(e, S0, 0.17, 0.2, 0.3, 0.075),
    xt(e, V, q, 1.05),
    gt(e, B0, Y0));
  const R = mt(e, { r: 0.45, h: 0.44, spire: 0.16, mask: f0 });
  Wt(e, R.g, [0, R.Hh + 0.16, 0], S0, { len: 0.42, rad: 0.05 });
  const w = C(new Y());
  (w.position.set(0.3, 0.12, -0.2),
    w.rotation.set(-0.35, 0, -0.25),
    R.g.add(w),
    w.add(
      n(
        o('arFeather', () => s(_0(0.62, 0.15, 0.02), null, [0, 0, m / 2])),
        a.t(S0),
        { outline: p },
      ),
    ),
    w.add(
      n(
        o('arFeatherTip', () => L([s(_0(0.2, 0.15, 0.024), [0, 0.43, 0], [0, 0, m / 2], [1, 1, 1])])),
        a.t(C0),
        { outline: !1 },
      ),
    ),
    w.add(
      n(
        o('arQuill', () => s(t0(0.022, 0.022, 0.07, 6), [0, 0.02, 0])),
        a.t(q),
        { outline: !1 },
      ),
    ));
  const h = new Y();
  (h.position.set(0.08, 0.22, -0.27),
    h.rotation.set(-0.28, 0, 0.5),
    S.add(h),
    h.add(
      n(
        o('arQuiver', () =>
          L([
            s(t0(0.1, 0.085, 0.56, 10), [0, 0, 0], null, [1, 1, 0.62]),
            s(t0(0.11, 0.1, 0.06, 10), [0, 0.27, 0], null, [1, 1, 0.65]),
          ]),
        ),
        a.t($0),
        { outline: u0 },
      ),
    ),
    h.add(
      n(
        o('arQuiverBands', () =>
          L(
            [0.2, -0.05, -0.24].map((u) =>
              s(l0(0.095, 0.014, 3, 12, 8), [0, u, 0], [m / 2, 0, 0], [1, 0.63, 1]),
            ),
          ),
        ),
        a.t(q),
        { outline: !1 },
      ),
    ));
  const _ = [
    [-0.05, 0.02, 0.12],
    [0, -0.02, 0.17],
    [0.05, 0.015, 0.1],
    [-0.025, -0.03, 0.06],
    [0.03, 0.03, 0.14],
    [0.065, -0.02, 0.07],
  ].slice(0, i ? 6 : t ? 5 : 3);
  (h.add(
    n(
      o('arShafts', () => L(_.map(([u, g, B]) => s(t0(0.01, 0.01, 0.16, 4), [u, 0.3 + B * 0.5, g])))),
      a.t(K0),
      { outline: !1 },
    ),
  ),
    h.add(
      n(
        o('arFletch', () =>
          L(
            _.map(([u, g, B]) =>
              s(
                t ? new y0(0.035, 0.12, 4) : new y0(0.04, 0.13, 3),
                [u, 0.33 + B, g],
                [m, 0, 0],
                [1, 1, 0.45],
              ),
            ),
          ),
        ),
        a.t(S0),
        { outline: t ? p : !1 },
      ),
    ));
  const W = new Y();
  (e.handL.add(W), (e.weaponL = W));
  const b = new Y();
  (b.rotation.set(0, 0, -0.42), W.add(b));
  const H = (u) => rn.map(([g, B]) => [0, u * g, B]);
  (b.add(
    n(
      o('arBow', () => L([...A0(H(1), 0.05, 0.032, i ? 7 : 5, i), ...A0(H(-1), 0.05, 0.032, i ? 7 : 5, i)])),
      a.t($0),
      { outline: u0 },
    ),
  ),
    b.add(
      n(
        o('arSiyah', () =>
          L(
            [1, -1].flatMap((u) =>
              A0(
                it.map(([g, B]) => [0, u * g, B]),
                0.03,
                0.017,
                6,
              ),
            ),
          ),
        ),
        a.t(S0),
        { outline: p },
      ),
    ),
    b.add(
      n(
        o('arBowFit', () =>
          L([
            s(t0(0.058, 0.058, 0.14, 8), [0, 0, -0.005]),
            ...[1, -1].map((u) =>
              s(t0(0.038, 0.038, 0.035, 7), [0, u * it[0][0], it[0][1]], [-u * 0.15, 0, 0]),
            ),
          ]),
        ),
        a.t(q),
        { outline: !1 },
      ),
    ));
  const P = m0(15525590),
    D = C(new Y()),
    G = C(new Y());
  t > 0 &&
    (D.add(n(t0(0.007, 0.007, 1, 4), P, { outline: !1 })),
    G.add(n(t0(0.007, 0.007, 1, 4), P, { outline: !1 })),
    b.add(D, G));
  const v = o('arArrow', () =>
      L([
        s(new k0(0.011, 0.011, I0 - 0.06, $(5, 3, 4)), [0, (I0 - 0.06) / 2, 0]),
        s(new y0(0.03, 0.09, $(6, 4, 4)), [0, I0 - 0.03, 0], null, [1, 1, 0.5]),
        s(new y0(0.035, 0.12, 4), [0, 0.08, 0], [m, 0, 0], [1, 1, 0.35]),
      ]).rotateX(m / 2),
    ),
    X = C(new Y());
  (b.add(X), X.add(n(v, a.t(et), { outline: p, cast: !1 })));
  const A = new L0();
  b.add(A);
  const M = new L0();
  b.add(M);
  const Z = z0.clone(),
    x = new M0(0, -z0.y, z0.z),
    E = new M0(),
    r = new M0(0, 0, z0.z);
  return (
    e.sec.push((u) => {
      const g = on(u.P[an]);
      (g > 0.01
        ? (ht(e.handR, b, E), (E.x = 0), E.z > r.z && (E.z = r.z), E.lerpVectors(r, E, g))
        : E.copy(r),
        t > 0 && (ct(D, Z, E), ct(G, E, x)));
      const B = g > 0.3;
      (X.scale.setScalar(B ? 1 : 0),
        X.position.copy(E),
        A.position.set(E.x, E.y, E.z + I0),
        (w.rotation.x = -0.35 - u.run * 0.35 + Math.sin((u.time + u.seed) * 1.9) * 0.05));
    }),
    (e.preBake = () => X.scale.setScalar(1)),
    (e.anchors.weaponTip = A),
    (e.anchors.arrow = A),
    (e.anchors.bow = M),
    tt(e, {
      styleObj: Ln,
      radius: 0.75,
      holdR: !1,
      holdL: !0,
      runHz: 1.7,
      stride: 0.95,
      lean: 1.1,
      deadLift: 0.3,
      rest: Rn,
      runPose: Xn,
      postAct: pn,
      opts: d,
      key: 'dmHC_archer',
    })
  );
}
const vt = 3877407,
  ut = 2365455,
  Ct = 13210415,
  Sn = 2960174,
  lt = 15778871,
  gn = 14716954,
  Pt = { SLX: -0.5, SLZ: 0.42, ELX: -1.3, WL: 0 },
  wn = k({ ...Pt, SRX: -0.12, SRZ: 0.22, ERX: -0.45, WR: 0.05, BX: 0.02, HX: -0.02, TY: 0.08 }),
  Mn = k({ ...Pt, SRX: -0.3, ERX: -0.6, WR: 0.45, HX: -0.12 }),
  Bn = k({ SRX: 0.4, SRZ: 0.3, ERX: -1.75, WR: 1.57, TY: -0.5, HY: 0.4, LRX: 0.3, LLX: -0.3, BY: -0.04 }),
  Tn = k({
    SRX: -1.5,
    SRZ: 0.02,
    ERX: -0.05,
    WR: 1.57,
    TY: 0.45,
    HY: -0.35,
    BX: 0.2,
    BF: 0.16,
    LRX: 0.5,
    LLX: -0.55,
    KL: 0.3,
    BY: -0.06,
  }),
  En = {
    atk: [Bn, Tn],
    atk2: [at(nn, ot), at(en, ot)],
    cast: k({
      SLX: -1.35,
      SLZ: 0.55,
      ELX: -0.75,
      WL: 0,
      SRX: -1.3,
      SRZ: -0.1,
      ERX: -0.25,
      WR: 1.45,
      BX: 0.06,
      HX: -0.1,
      TY: 0.2,
      HY: -0.15,
      LRX: -0.3,
      KR: 0.3,
      LLX: 0.25,
    }),
    castUp: [
      k({
        SLX: -2.75,
        SLZ: 0.3,
        ELX: -0.5,
        WL: 0,
        SRX: -0.5,
        SRZ: 0.45,
        ERX: -0.9,
        WR: 0.4,
        HX: -0.45,
        BX: -0.12,
        TX: -0.05,
        LRZ: 0.16,
        LLZ: 0.16,
      }),
      k({
        SLX: -3,
        SLZ: 0.15,
        ELX: -0.1,
        WL: 0,
        SRX: -0.9,
        SRZ: 0.35,
        ERX: -0.5,
        WR: 1.2,
        HX: -0.55,
        BX: -0.16,
        TX: -0.06,
        BY: 0.04,
      }),
    ],
    spin: k({
      SRZ: 1.45,
      SRX: -0.1,
      ERX: -0.08,
      WR: 1.57,
      SLX: -0.75,
      SLZ: 1,
      ELX: -1,
      WL: 0,
      BX: 0.08,
      LRZ: 0.14,
      LLZ: 0.14,
      HX: 0,
      HY: 0,
      TY: 0,
    }),
    dash: k({
      BX: 0.5,
      BY: -0.1,
      BF: 0.1,
      HX: -0.4,
      TX: 0.1,
      SRX: -1.45,
      SRZ: 0.05,
      ERX: -0.05,
      WR: 1.57,
      SLX: 0.2,
      SLZ: 0.65,
      ELX: -1.25,
      WL: 0,
      LRX: -0.8,
      KR: 0.7,
      LLX: 0.85,
      KL: 0.35,
    }),
    hit: at(Lt, ot),
  },
  bn = k({
    BY: 0,
    BX: 0,
    BYAW: 0,
    BZ: 0,
    BF: 0,
    TX: 0,
    TY: 0,
    TZ: 0,
    HX: 0.42,
    HY: 0.3,
    HZ: 0,
    SRX: 0.4,
    SLX: -0.4,
    SRZ: 1.1,
    SLZ: 1.2,
    SRY: 0,
    SLY: 0,
    ERX: -0.35,
    ELX: -0.6,
    LRX: 0.5,
    LLX: 0.42,
    LRZ: 0.16,
    LLZ: 0.2,
    KR: 0.15,
    KL: 0.25,
    WL: 0.6,
  });
function Hn(d, t) {
  const { M: i } = d,
    f = K.LV,
    c = C(new Y());
  t.add(c);
  const e = C(new Y());
  (e.position.set(0, 0.07, 0), c.add(e));
  const a = i.t(vt),
    S = i.t(ut),
    T = i.t(Ct);
  (e.add(
    n(
      o('egBody', () => s(y(1, 16, 12), [0, 0.2, -0.02], [-0.28, 0, 0], [0.15, 0.22, 0.15])),
      a,
      { outline: u0 },
    ),
  ),
    e.add(
      n(
        o('egThighs', () =>
          L([-1, 1].map((H) => s(y(1, 10, 8), [H * 0.07, 0.07, 0.03], [0.2, 0, 0], [0.065, 0.085, 0.07]))),
        ),
        S,
        { outline: p },
      ),
    ),
    e.add(
      n(
        o('egFeet', () =>
          L(
            [-1, 1].flatMap((H) => [
              o0([H * 0.07, 0.03, 0.04], [H * 0.065, -0.05, 0.05], 0.018, 5),
              N([H * 0.065, -0.06, 0.05], [0, -0.35, 1], 0.08, 0.016, 4),
              N([H * 0.065, -0.06, 0.05], [H * 0.8, -0.35, 0.6], 0.06, 0.014, 4),
              N([H * 0.065, -0.06, 0.04], [0, -0.3, -1], 0.06, 0.014, 4),
            ]),
          ),
        ),
        i.t(lt),
        { outline: !1 },
      ),
    ));
  const l = C(new Y());
  (l.position.set(0, 0.09, -0.12),
    e.add(l),
    l.add(
      n(
        o('egTail', () => s(y(1, 10, 6), [0, -0.12, -0.04], [0.3, 0, 0], [0.085, 0.16, 0.025])),
        S,
        { outline: p },
      ),
    ),
    f &&
      l.add(
        n(
          o('egTailBand', () => s(y(1, 10, 6), [0, -0.04, -0.012], [0.3, 0, 0], [0.075, 0.05, 0.026])),
          i.t(S0),
          { outline: !1 },
        ),
      ));
  const R = [];
  for (const H of [-1, 1]) {
    const P = C(new Y());
    (P.position.set(H * 0.115, 0.33, 0.02),
      e.add(P),
      R.push(P),
      P.add(
        n(
          o('egWing', () =>
            L([
              s(y(1, 12, 8), [0, -0.15, -0.04], [0.32, 0, 0], [0.045, 0.2, 0.11]),
              N([0, -0.3, -0.1], [0, -0.85, -0.5], 0.17, 0.06, 5),
            ]),
          ),
          a,
          { outline: p, scale: [H, 1, 1] },
        ),
      ),
      f &&
        P.add(
          n(
            o('egWingTips', () =>
              L([
                N([0, -0.3, -0.1], [0, -0.85, -0.5], 0.18, 0.045, 5),
                s(y(1, 8, 6), [0.006, -0.06, 0.03], null, [0.04, 0.07, 0.07]),
              ]),
            ),
            S,
            { outline: !1, scale: [H * 1.08, 1, 1] },
          ),
        ));
  }
  const w = C(new Y());
  (w.position.set(0, 0.4, 0.04), e.add(w));
  const h = [0.105, 0.1, 0.115];
  (w.add(
    n(
      o('egHead', () =>
        L([s(y(1, 14, 10), null, null, h), s(y(1, 10, 8), [0, -0.07, -0.03], null, [0.09, 0.08, 0.09])]),
      ),
      T,
      { outline: u0 },
    ),
  ),
    w.add(
      n(
        o('egNape', () => L([s(y(1, 10, 8), [0, -0.1, -0.05], [0.4, 0, 0], [0.1, 0.08, 0.08])])),
        T,
        { outline: !1 },
      ),
    ),
    w.add(
      n(
        o('egBrow', () =>
          L(
            [-1, 1].map((H) => s(I(0.075, 0.025, 0.04), [H * 0.05, 0.035, 0.085], [0.2, -H * 0.35, H * 0.3])),
          ),
        ),
        i.t(ut),
        { outline: !1 },
      ),
    ),
    w.add(
      n(
        o('egCere', () => s(y(1, 8, 6), [0, 0.005, 0.1], null, [0.04, 0.035, 0.04])),
        i.t(lt),
        { outline: !1 },
      ),
    ),
    w.add(
      n(
        o('egBeak', () =>
          L([
            s(y(1, 8, 6), [0, -0.005, 0.13], null, [0.034, 0.04, 0.05]),
            N([0, -0.005, 0.16], [0, -0.75, 0.6], 0.075, 0.026, 5),
          ]),
        ),
        i.t(Sn),
        { outline: p },
      ),
    ));
  const _ = C(new Y());
  (_.position.set(0, -0.03, 0.12),
    w.add(_),
    _.add(
      n(
        o('egBeakLo', () => s(y(1, 7, 5), [0, -0.005, 0.02], null, [0.025, 0.012, 0.04])),
        i.t(lt),
        { outline: !1 },
      ),
    ));
  const W = _t(w, h, 0.058, 0.01, 0.027, 0.027, gn, 1182212);
  for (const H of W) C(H);
  (d.joints.push(...W),
    f &&
      e.add(
        n(
          o('egJesses', () =>
            L([
              o0([-0.06, -0.04, 0.05], [-0.02, -0.17, 0.1], 0.009, 4),
              o0([0.06, -0.04, 0.05], [0, -0.18, 0.08], 0.009, 4),
            ]),
          ),
          i.t(rt),
          { outline: !1 },
        ),
      ),
    f &&
      e.add(
        n(f === 2 ? y(0.022, 8, 6) : b0(0.024, 5, 1), i.t(q), { outline: !1, pos: [-0.015, -0.19, 0.1] }),
      ));
  const b = new L0();
  return (
    b.position.set(0, 0.22, 0),
    e.add(b),
    { bird: c, body: e, tail: l, wings: R, headJ: w, beakLo: _, at: b }
  );
}
function Zn(d) {
  const t = K.LV,
    i = t === 2,
    f = 1.72,
    c = 1.38,
    e = Q0({
      scale: f,
      tw: c,
      top: V,
      skirt: { color: r0, bot: 0.42, len: 0.3, jag: 0 },
      legs: { thigh: f0, shin: B0, foot: B0, sole: C0, thick: 1.25 },
      arms: { upper: r0, shoulder: r0, forearm: V, hand: x0, cuff: Rt, thick: 1.35 },
      face: {
        skin: q0,
        eyeColor: Xt,
        eyeW: 0.058,
        eyeH: 0.068,
        eyeX: 0.16,
        eyeY: -0.015,
        brow: { color: W0, angle: 0.42, r: 0.024, len: 0.1, dy: 0.03 },
        mouth: 'none',
      },
      headGeo: pt,
    });
  e.joints = [];
  const { M: a, torso: S, head: T, rig: l } = e;
  (St(e, { collar: Y0, belt: x0 }),
    l.add(
      n(nt(0.29 * c, 0.37 * c, 0.18, 0), a.t(V, { side: c0 }), {
        outline: p,
        pos: [0, 0.06, 0],
        scale: [1, 1, d0],
      }),
    ),
    t &&
      l.add(
        n(
          o('fcTassetRows', () =>
            L(
              [0.08, 0.15].map((Z) =>
                s(l0(0.3 * c + 0.04 * (Z / 0.18), 0.015, 3, 24, 8), [0, 0.06 - Z, 0], [m / 2, 0, 0]),
              ),
            ),
          ),
          a.t(O0),
          { outline: !1, scale: [1, 1, d0] },
        ),
      ),
    G0(e, 0, 0.27, 0.085),
    gt(e, B0, Y0),
    S.add(n(qt(0.17, 0.42, 0.24, 0.05, 0.92), a.t(f0), { outline: u0, pos: [0, 0.5, -0] })),
    S.add(
      n(Zt(0.2, 0.08, !0, s0, 20), a.t(3814964), {
        outline: p,
        pos: [0, 0.46, 0],
        rot: [0.12, 0, 0],
        scale: [1, 1, 0.9],
      }),
    ));
  const R = i ? 16 : t ? 9 : 7;
  (S.add(
    n(
      o('fcFeathers|' + R, () =>
        L(
          Array.from({ length: R }, (Z, x) => {
            const E = m * 0.5 + (x / (R - 1)) * m,
              r = 0.41;
            return s(
              _0(0.3, 0.11, 0.016),
              [Math.sin(E) * r, 0.3, Math.cos(E) * r * 0.92],
              [0, E - m / 2, -m / 2 - 0.18],
            );
          }),
        ),
      ),
      a.t(vt),
      { outline: p },
    ),
  ),
    i &&
      S.add(
        n(
          o('fcFeatherTips|' + R, () =>
            L(
              Array.from({ length: R }, (Z, x) => {
                const E = m * 0.5 + (x / (R - 1)) * m,
                  r = 0.425;
                return s(
                  _0(0.08, 0.1, 0.018),
                  [Math.sin(E) * r, 0.07, Math.cos(E) * r * 0.92],
                  [0, E - m / 2, -m / 2 - 0.18],
                );
              }),
            ),
          ),
          a.t(S0),
          { outline: !1 },
        ),
      ));
  const w = mt(e, { r: 0.47, h: 0.38, spire: 0.12, fur: f0, nasal: V, avLen: 0.3, band: q }),
    h = C(new Y());
  (h.position.set(0, w.Hh * 0.85, -0.12), w.g.add(h));
  const _ = [-0.5, -0.17, 0.17, 0.5];
  (h.add(
    n(
      o('fcCrest', () =>
        L(
          _.map((Z) =>
            s(
              _0(0.5, 0.14, 0.02),
              [Math.sin(Z) * 0.05, 0, 0],
              [0, m / 2 + Z * 0.6, m / 2 + 0.5 + Math.abs(Z) * 0.25],
            ),
          ),
        ),
      ),
      a.t(Ct),
      { outline: p },
    ),
  ),
    i &&
      h.add(
        n(
          o('fcCrestTips', () =>
            L(
              _.map((Z) => {
                const x = _0(0.16, 0.13, 0.024).clone().translate(0.36, 0, 0);
                return s(
                  x,
                  [Math.sin(Z) * 0.05, 0, 0],
                  [0, m / 2 + Z * 0.6, m / 2 + 0.5 + Math.abs(Z) * 0.25],
                );
              }),
            ),
          ),
          a.t(ut),
          { outline: !1 },
        ),
      ),
    T.add(
      n(
        o('fcMoustache', () =>
          L(
            [-1, 1].flatMap((Z) => [
              E0(t ? I(0.14, 0.045, 0.04) : g0(0.14, 0.045), Z * 0.075, -0.13, 0.02, Z * -0.35),
              N(yn(Z * 0.14, -0.17, 0.02), [Z * 0.2, -1, 0.15], 0.14, 0.03, 5),
            ]),
          ),
        ),
        a.t(W0),
        { outline: !1 },
      ),
    ),
    T.add(
      n(
        o('fcBeard', () => s(y(1, 10, 8), [0, -0.3, 0.28], [0.3, 0, 0], [0.075, 0.07, 0.05])),
        a.t(W0),
        { outline: p },
      ),
    ),
    T.add(
      n(
        o('fcMouth', () => E0(t ? I(0.08, 0.016, 0.01) : g0(0.08, 0.016), 0, -0.2, 0.012)),
        m0(3807764),
        { outline: !1 },
      ),
    ),
    e.elL.add(
      n(
        o('fcGlove', () =>
          L([
            s(t0(0.09, 0.115, 0.17, 10), [0, -0.075, 0]),
            s(y(0.11, 10, 8), [0, -0.165, 0], null, [1, 0.9, 1.05]),
          ]),
        ),
        a.t($0),
        { outline: p, scale: 1 },
      ),
    ),
    t &&
      e.elL.add(
        n(
          o('fcStuds', () =>
            L(
              [0, 1, 2, 3, 4, 5].slice(0, i ? 6 : 4).map((Z) => {
                const x = (Z / (i ? 6 : 4)) * s0;
                return s(t === 2 ? y(0.016, 6, 4) : b0(0.018, 4, 1), [
                  Math.sin(x) * 0.112,
                  -0.04,
                  Math.cos(x) * 0.112,
                ]);
              }),
            ),
          ),
          a.t(q),
          { outline: !1 },
        ),
      ),
    t &&
      e.elL.add(
        n(
          o('fcGloveCuff', () => s(l0(0.112, 0.02, 4, 14, 8), [0, 0, 0], [m / 2, 0, 0])),
          a.t(q),
          { outline: !1 },
        ),
      ));
  const W = new Y();
  (e.handR.add(W), (e.weaponR = W));
  const b = 1.35,
    H = -0.62;
  (W.add(
    n(
      o('fcShaft', () => s(new k0(0.024, 0.027, b - H, $(7, 4, 5)), [0, (b + H) / 2, 0])),
      a.t(K0),
      { outline: p },
    ),
  ),
    W.add(
      n(
        o('fcHead', () =>
          L([
            s(new y0(0.06, 0.3, 4), [0, b + 0.15, 0], [0, m / 4, 0], [1, 1, 0.4]),
            ...A0(
              [
                [0, b - 0.02, 0.02],
                [0, b + 0.02, 0.1],
                [0, b - 0.05, 0.17],
                [0, b - 0.12, 0.15],
              ],
              0.016,
              0.009,
              5,
              i,
            ),
            s(new k0(0.032, 0.03, 0.08, $(8, 5, 6)), [0, b - 0.03, 0]),
            s(new y0(0.03, 0.08, $(6, 4, 5)), [0, H - 0.04, 0], [m, 0, 0]),
          ]),
        ),
        a.t(et),
        { outline: p },
      ),
    ));
  const P = C(new Y());
  (P.position.set(0, b - 0.07, 0),
    W.add(P),
    P.add(n(yt(0.065, 0.2, 8), a.t(W0), { pos: [0, -0.1, 0], rot: [m, 0, 0], outline: p })),
    P.add(
      n(
        o('fcTuftFeather', () => s(_0(0.18, 0.07, 0.014), [0, -0.02, 0.03], [0, 0, -m / 2 - 0.25])),
        a.t(S0),
        { outline: !1 },
      ),
    ));
  const D = new L0();
  (D.position.set(0, b + 0.3, 0), W.add(D), (e.anchors.weaponTip = D));
  const G = new Y();
  (e.handL.add(G), (e.weaponL = G));
  const v = Hn(e, G);
  (v.bird.position.set(0, 0.08, 0), (v.bird.userData.s = 1.45), (e.anchors.bird = v.at));
  let X = !0,
    A = 0;
  (e.sec.push((Z, x) => {
    const E = Z.time + Z.seed,
      r = Z.run,
      u = U(Z, 'cast', 0.12, 0.9),
      g = U(Z, 'castUp', 0.15, 0.95),
      B = U(Z, 'spin', 0.08, 0.9),
      O = U(Z, 'dash', 0.1, 0.85),
      F = U(Z, 'hit', 0.2, 0.5),
      n0 = U(Z, 'attack', 0.1, 0.7) + U(Z, 'attack2', 0.1, 0.7),
      e0 = Z.deadAmt,
      z = Math.max(0, Math.sin(E * 0.7) - 0.93) * 6;
    let J = Math.max(z * 0.35, r * 0.25, u * 0.6, g * 1, B * 0.85, O * 0.55, F * 0.75, n0 * 0.25);
    ((J *= 1 - e0 * 0.6), (A = x === 0 ? J : A + (J - A) * (1 - Math.exp(-12 * x))));
    const a0 = (g + B + F) * Math.sin(E * 22) * 0.25;
    v.wings.forEach((Q, T0) => {
      const N0 = T0 ? 1 : -1;
      Q.rotation.set(-A * 0.55 + a0 * 0.3, 0, N0 * (A * 1.45 + a0));
    });
    const R0 = Math.sin(E * 0.55) + Math.sin(E * 1.37) * 0.6;
    (v.body.rotation.set(
      Math.sin(E * 0.9) * 0.04 + r * 0.25 + O * 0.35 - g * 0.2,
      Math.sin(E * 0.43) * 0.1,
      Math.sin(E * 0.61) * 0.05,
    ),
      v.headJ.rotation.set(
        Math.sin(E * 0.8) * 0.05 - u * 0.25 - g * 0.35,
        (Math.round(R0 * 1.6) / 1.6) * 0.55 * (1 - Math.max(u, g, O)),
        0,
      ),
      (v.beakLo.rotation.x = 0.05 + Math.max(u, g, F) * 0.45),
      (v.tail.rotation.x = 0.05 + A * 0.35 + r * 0.25),
      v.bird.scale.setScalar(X ? 1.45 : 0),
      (h.rotation.x = Math.sin(E * 1.5) * 0.04 - r * 0.15),
      (P.rotation.x = Math.sin(E * 2) * 0.1 + r * 0.35));
  }),
    (e.preBake = () => v.bird.scale.setScalar(1.45)));
  const M = tt(e, {
    styleObj: En,
    radius: 0.95,
    holdR: !0,
    holdL: !0,
    runHz: 1.4,
    stride: 0.75,
    lean: 0.85,
    deadLift: 0.34,
    kMul: 0.95,
    rest: wn,
    runPose: Mn,
    deadKeys: bn,
    opts: d,
    key: 'dmHC_falconer',
  });
  return (
    (M.setBird = (Z) => {
      ((X = Z !== !1), v.bird.scale.setScalar(X ? 1.45 : 0));
    }),
    M
  );
}
function yn(d, t, i) {
  return K.headPt(d, t, i);
}
const p0 = { BODY_Y: 0.8, HIND_Z: -0.36, SEAT_Y: 0.34, SEAT_Z: -0.02, HS: 1.38 },
  D0 = { LRX: -0.75, LLX: -0.75, LRZ: 1.15, LLZ: 1.15, KR: 1.2, KL: 1.2 },
  Ft = { SLX: -0.75, SLZ: 0.08, ELX: -0.85, WL: 0 },
  kn = k({ ...D0, ...Ft, SRX: -0.35, SRZ: 0.28, ERX: -0.95, WR: 0.45, BX: 0.03, HX: 0, TY: -0.05 }),
  Yn = k({ ...D0, ...Ft, SRX: -0.45, SRZ: 0.2, ERX: -1, WR: 0.95, BX: 0.15, HX: -0.12 }),
  _n = k({ SRX: 0.25, SRZ: 0.25, ERX: -1.65, WR: 1.5, TY: -0.45, HY: 0.35, BX: -0.04 }),
  Wn = k({ SRX: -1.45, SRZ: 0.05, ERX: -0.05, WR: 1.45, TY: 0.4, HY: -0.3, BX: 0.22 }),
  xn = k({ SRX: -2.4, SRZ: 0.5, ERX: -0.6, WR: 1, TY: -0.3, HY: 0.2, BX: -0.08 }),
  An = k({ SRX: -1, SRZ: 0.35, ERX: -0.1, WR: 2.2, TY: 0.25, HY: -0.2, BX: 0.25, BZ: 0.12 }),
  vn = {
    atk: [_n, Wn],
    atk2: [xn, An],
    cast: k({ SRX: -1.3, SRZ: 0.1, ERX: -0.3, WR: 1.4, BX: 0.08, HX: -0.12, TY: 0.1 }),
    castUp: [
      k({ SRX: -2.65, SRZ: 0.35, ERX: -0.3, WR: -0.25, BX: 0.55, HX: -0.45, TX: 0.1 }),
      k({ SRX: -1.4, SRZ: 0.1, ERX: -0.1, WR: 1.6, BX: 0.25, HX: -0.15, TX: 0.05 }),
    ],
    spin: k({ SRX: -0.35, SRZ: 1.35, ERX: -0.05, WR: 1.57, BX: 0.05, BZ: -0.12, TY: 0.1, HX: 0, HY: 0 }),
    dash: k({
      SRX: -0.45,
      SRZ: 0.05,
      ERX: -1.25,
      WR: 1.57,
      BX: 0.42,
      BY: -0.04,
      HX: -0.4,
      TX: 0.12,
      TY: 0.12,
    }),
    hit: k({
      BX: -0.3,
      HX: -0.32,
      TX: -0.14,
      SRX: -0.5,
      SRZ: 0.6,
      ERX: -0.9,
      WR: 0.6,
      SLX: -0.6,
      SLZ: 0.5,
      ELX: -0.9,
    }),
  },
  Cn = k({
    ...D0,
    BY: -0.05,
    BX: 0.75,
    BYAW: 0,
    BZ: 0,
    BF: 0,
    TX: 0.25,
    TY: 0,
    TZ: 0,
    HX: 0.5,
    HY: 0.3,
    HZ: 0,
    SRX: -0.3,
    SLX: 0.1,
    SRZ: 0.5,
    SLZ: 0.7,
    SRY: 0,
    SLY: 0,
    ERX: -0.3,
    ELX: -0.3,
    WR: 0.25,
  });
function Pn(d, t) {
  if ((Qt(d, t), !d.dead)) for (const f in D0) t[j[f]] = D0[f];
  const i = Math.max(d.run, U(d, 'dash', 0.1, 0.85));
  ((t[j.BY] += Math.max(0, Math.sin(d.runPh * 2 + 0.6)) * 0.035 * i),
    (t[j.BX] += Math.sin(d.runPh * 2 + 0.6) * 0.04 * i));
}
function Fn(d, t) {
  const { M: i } = d,
    f = K.LV,
    c = i.t(t.coat),
    e = i.t(t.mane),
    a = i.t(1380879),
    S = t.hs ?? 1,
    T = C(new Y());
  (T.position.set(0, p0.BODY_Y * S, p0.HIND_Z * S), T.scale.setScalar(S), d.spinG.add(T));
  const l = C(new Y());
  (l.position.set(0, 0, 0.36),
    T.add(l),
    l.add(
      n(
        o('hsBody', () =>
          L([
            s(y(1, 16, 10), [0, 0, 0], null, [0.29, 0.29, 0.56]),
            s(y(1, 12, 9), [0, 0, 0.33], null, [0.27, 0.3, 0.26]),
            s(y(1, 12, 9), [0, 0.03, -0.34], null, [0.3, 0.29, 0.3]),
          ]),
        ),
        c,
        { outline: u0 },
      ),
    ));
  const R = {},
    w = (A, M, Z, x) => {
      const E = C(new Y());
      (E.position.set(M, x ? -0.08 : -0.12, Z), l.add(E));
      const r = x ? 0.26 : 0.24;
      E.add(
        n(
          o('hsUpper' + (x ? 'B' : 'F'), () =>
            L(
              x
                ? [
                    s(y(1, 12, 8), [0, -0.04, -0.02], null, [0.12, 0.16, 0.15]),
                    o0([0, -0.06, 0], [0, -r, -0.03], 0.09, 8, 0.065),
                  ]
                : [
                    s(y(1, 12, 8), [0, -0.02, 0.02], null, [0.11, 0.14, 0.12]),
                    o0([0, -0.05, 0.02], [0, -r, 0], 0.085, 8, 0.065),
                  ],
            ),
          ),
          c,
          { outline: p },
        ),
      );
      const u = C(new Y());
      (u.position.set(0, -r, x ? -0.03 : 0), E.add(u));
      const g = p0.BODY_Y - (x ? 0.08 : 0.12) - r;
      (u.add(
        n(
          o('hsLower' + (x ? 'B' : 'F'), () =>
            L([s(y(0.066, 8, 6), [0, 0, 0]), o0([0, 0, 0], [0, -g + 0.1, 0.01], 0.058, 7, 0.052)]),
          ),
          e,
          { outline: p },
        ),
      ),
        u.add(
          n(
            o('hsHoof' + (x ? 'B' : 'F'), () =>
              L([
                s(t0(0.062, 0.078, 0.07, 9), [0, -g + 0.035, 0.02]),
                ...(f ? [N([0, -g + 0.13, 0], [0, -1, 0.1], 0.1, 0.085, 7)] : []),
              ]),
            ),
            a,
            { outline: p },
          ),
        ),
        (R[A] = { up: E, lo: u, back: x }));
    };
  (w('FR', -0.16, 0.36, !1), w('FL', 0.16, 0.36, !1), w('BR', -0.16, -0.38, !0), w('BL', 0.16, -0.38, !0));
  const h = C(new Y());
  (h.position.set(0, 0.12, 0.42), l.add(h));
  const _ = [0, 0.44, 0.24];
  (h.add(
    n(
      o('hsNeck', () => L([o0([0, -0.05, -0.05], _, 0.2, 10, 0.14), s(y(0.14, 10, 8), _)])),
      c,
      { outline: u0 },
    ),
  ),
    h.add(
      n(
        o('hsMane', () =>
          L([
            ...A0(
              [
                [0, 0.08, -0.18],
                [0, 0.3, -0.06],
                [0, 0.5, 0.12],
                [0, 0.56, 0.24],
              ],
              0.07,
              0.05,
              6,
            ).map((A) => A.scale(0.7, 1, 1)),
          ]),
        ),
        e,
        { outline: p },
      ),
    ));
  const W = C(new Y());
  (W.position.set(0, 0.42, 0.04),
    h.add(W),
    W.add(
      n(
        o('hsManeLocks', () =>
          L(
            [0, 1, 2, 3]
              .slice(0, f ? 4 : 2)
              .map((A) => N([0.03 + A * 0.004, -A * 0.11, -A * 0.07], [0.6, -0.5, -0.5], 0.2, 0.05, 5)),
          ),
        ),
        e,
        { outline: p },
      ),
    ));
  const b = C(new Y());
  (b.position.set(_[0], _[1], _[2]), h.add(b));
  const H = [0.15, 0.17, 0.17];
  (b.add(
    n(
      o('hsHead', () =>
        L([
          s(y(1, 16, 12), [0, 0.02, 0.04], null, H),
          s(y(1, 14, 10), [0, -0.1, 0.24], [0.35, 0, 0], [0.115, 0.115, 0.18]),
        ]),
      ),
      c,
      { outline: u0 },
    ),
  ),
    b.add(
      n(
        o('hsMuzzle', () => s(y(1, 12, 8), [0, -0.15, 0.33], [0.35, 0, 0], [0.105, 0.085, 0.1])),
        i.t(2760474),
        { outline: !1 },
      ),
    ),
    f &&
      b.add(
        n(
          o('hsNostrils', () =>
            L([-1, 1].map((A) => s(y(0.022, 6, 4), [A * 0.05, -0.12, 0.42], null, [1, 1.3, 0.6]))),
          ),
          m0(920072),
          { outline: !1 },
        ),
      ));
  const P = [];
  if (f)
    for (const A of [-1, 1]) {
      const M = C(new Y());
      (M.position.set(A * 0.08, 0.16, -0.02),
        M.rotation.set(-0.2, 0, -A * 0.25),
        b.add(M),
        P.push(M),
        M.add(n(yt(0.045, 0.14, 6), c, { pos: [0, 0.06, 0], scale: [1, 1, 0.6], outline: p })));
    }
  (b.add(
    n(
      o('hsForelock', () =>
        L([
          N([0, 0.16, 0.04], [0, 0.3, 1], 0.17, 0.05, 5),
          N([0.03, 0.15, 0.02], [0.4, 0.2, 1], 0.14, 0.04, 5),
        ]),
      ),
      e,
      { outline: !1 },
    ),
  ),
    d.eyes.push(..._t(b, H, 0.105, 0.03, 0.03, 0.034, 4860954, 854022, 0.5)));
  const D = new L0();
  (D.position.set(0, -0.15, 0.43), b.add(D));
  const G = new L0();
  (G.position.set(0.1, -0.16, 0.28), b.add(G));
  const v = C(new Y());
  (v.position.set(0, 0.16, -0.62),
    l.add(v),
    v.add(
      n(
        o('hsTail1', () =>
          L([s(y(0.07, 8, 6), [0, 0, 0]), o0([0, 0, 0], [0, -0.24, -0.02], 0.075, 7, 0.09)]),
        ),
        e,
        { outline: p },
      ),
    ));
  const X = C(new Y());
  return (
    X.position.set(0, -0.24, -0.02),
    v.add(X),
    X.add(
      n(
        o('hsTail2', () => L([s(y(0.09, 8, 6), [0, 0, 0]), N([0, 0, 0], [0, -1, -0.08], 0.36, 0.1, 7)])),
        e,
        { outline: p },
      ),
    ),
    {
      hRoot: T,
      hBody: l,
      legs: R,
      neck: h,
      head: b,
      ears: P,
      tail1: v,
      tail2: X,
      maneJ: W,
      muzzle: D,
      bit: G,
      HS: S,
    }
  );
}
function Gn(d) {
  const t = K.LV,
    i = 1.66,
    f = 1.12,
    c = 4861472,
    e = Q0({
      scale: i,
      tw: f,
      top: V,
      skirt: { color: r0, bot: 0.38, len: 0.22, jag: 0 },
      arms: { upper: r0, shoulder: r0, forearm: V, hand: x0, cuff: Rt, thick: 1.15 },
      headGeo: pt,
      face: {
        skin: Yt,
        eyeColor: Xt,
        eyeW: 0.056,
        eyeH: 0.07,
        eyeX: 0.155,
        eyeY: -0.02,
        brow: { color: W0, angle: 0.45, r: 0.022, len: 0.095, dy: 0.03 },
        mouth: 'none',
      },
    }),
    { M: a, torso: S, rig: T } = e,
    l = Fn(e, { coat: c, mane: f0, hs: p0.HS }),
    R = C(new Y());
  (R.position.set(0, p0.SEAT_Y, p0.SEAT_Z),
    R.scale.setScalar(1 / p0.HS),
    l.hBody.add(R),
    e.spinG.remove(T),
    R.add(T),
    l.hBody.add(
      n(
        o('lcCaparison', () => {
          const X = new k0(0.31, 0.36, 0.34, $(20, 8, 12), t === 2 ? 2 : 1, !0);
          return (X.deleteAttribute('uv'), s(X, [0, -0.06, -0.06], null, [1, 1, 1.78]));
        }),
        a.t(r0),
        { outline: p },
      ),
    ),
    t &&
      l.hBody.add(
        n(
          o('lcQuilt', () =>
            L(
              [0.02, -0.12].map((X) =>
                s(
                  l0(0.335 + (0.02 - X) * 0.15, 0.012, 3, 22, 10),
                  [0, X, -0.06],
                  [m / 2, 0, 0],
                  [1, 1.78, 1],
                ),
              ),
            ),
          ),
          a.t(Y0),
          { outline: !1 },
        ),
      ),
    l.hBody.add(
      n(
        o('lcCapHem', () => s(l0(0.36, 0.022, 4, 24, 10), [0, -0.23, -0.06], [m / 2, 0, 0], [1, 1.78, 1])),
        a.t(q),
        { outline: !1 },
      ),
    ),
    l.hBody.add(
      n(
        o('lcPeytral', () =>
          s(
            dt(1, 16, 8, m * 0.1, m * 0.8, m * 0.25, m * 0.45, 6, 3, 9, 4),
            [0, 0, 0.33],
            null,
            [0.3, 0.32, 0.29],
          ),
        ),
        a.t(V),
        { outline: p },
      ),
    ),
    l.neck.add(
      n(
        o('lcCrinet', () =>
          s(
            dt(1, 12, 10, m * 0.85, m * 1.3, m * 0.1, m * 0.72, 5, 4, 8, 5),
            [0, 0.2, 0.1],
            [0.53, 0, 0],
            [0.225, 0.34, 0.21],
          ),
        ),
        a.t(V),
        { outline: p },
      ),
    ),
    l.head.add(
      n(
        o('lcChamfron', () => L([s(y(1, 12, 8), [0, 0.04, 0.12], [0.55, 0, 0], [0.13, 0.08, 0.23])])),
        a.t(V),
        { outline: p },
      ),
    ),
    l.head.add(
      n(
        o('lcChamfronRidge', () =>
          L([
            s(I(0.03, 0.025, 0.3), [0, 0.1, 0.14], [0.55, 0, 0]),
            N([0, 0.15, 0.04], [0, 1, 0.3], 0.14, 0.035, 5),
          ]),
        ),
        a.t(q),
        { outline: p },
      ),
    ),
    l.head.add(
      n(t ? y(0.05, 8, 6) : b0(0.055, 5, 1), a.t(P0), {
        outline: p,
        pos: [0, 0.29, 0.085],
        scale: [1, 1.4, 1],
      }),
    ),
    t &&
      l.head.add(
        n(
          o('lcBridle', () =>
            L([
              s(l0(0.12, 0.014, 3, 14, 8), [0, -0.1, 0.26], [m / 2 - 0.35, 0, 0], [1, 1.25, 1]),
              ...[-1, 1].map((X) => o0([X * 0.13, 0.12, 0], [X * 0.1, -0.12, 0.26], 0.012, 4)),
            ]),
          ),
          a.t(x0),
          { outline: !1 },
        ),
      ),
    l.hBody.add(
      n(
        o('lcSaddle', () =>
          L([
            s(y(1, 12, 6), [0, 0.27, -0.04], null, [0.24, 0.07, 0.3]),
            s(I(0.28, 0.16, 0.06), [0, 0.35, 0.22], [-0.25, 0, 0]),
            s(I(0.3, 0.2, 0.06), [0, 0.36, -0.29], [0.3, 0, 0]),
          ]),
        ),
        a.t(rt),
        { outline: p },
      ),
    ),
    l.hBody.add(
      n(
        o('lcSaddleRims', () =>
          L([
            s(I(0.3, 0.035, 0.07), [0, 0.43, 0.24], [-0.25, 0, 0]),
            s(I(0.32, 0.035, 0.07), [0, 0.46, -0.32], [0.3, 0, 0]),
          ]),
        ),
        a.t(q),
        { outline: !1 },
      ),
    ),
    l.hBody.add(
      n(
        o('lcLegs', () =>
          L(
            [-1, 1].flatMap((X) => [
              o0([X * 0.18, 0.33, 0], [X * 0.37, 0.12, 0.09], 0.075, 7, 0.065),
              s(y(0.068, 8, 6), [X * 0.37, 0.12, 0.09]),
              o0([X * 0.37, 0.12, 0.09], [X * 0.39, -0.08, 0.02], 0.062, 7, 0.06),
            ]),
          ),
        ),
        a.t(f0),
        { outline: p },
      ),
    ),
    l.hBody.add(
      n(
        o('lcBoots', () =>
          L(
            [-1, 1].flatMap((X) => [
              s(t0(0.068, 0.07, 0.12, 8), [X * 0.39, -0.1, 0.02]),
              s(y(1, 9, 7), [X * 0.395, -0.17, 0.07], null, [0.07, 0.055, 0.11]),
              N([X * 0.395, -0.17, 0.15], [0, 0.6, 1], 0.09, 0.04, 6),
            ]),
          ),
        ),
        a.t(B0),
        { outline: p },
      ),
    ),
    t &&
      l.hBody.add(
        n(
          o('lcStirrups', () =>
            L(
              [-1, 1].flatMap((X) => [
                s(l0(0.07, 0.014, 3, 10, 6), [X * 0.4, -0.2, 0.06], [m / 2, 0, 0], [1, 1.3, 1]),
                o0([X * 0.33, 0.25, 0], [X * 0.42, -0.12, 0.04], 0.012, 4),
              ]),
            ),
          ),
          a.t(q),
          { outline: !1 },
        ),
      ));
  const w = C(new Y());
  (t && (w.add(n(t0(0.012, 0.012, 1, 4), a.t(x0), { outline: !1 })), l.hBody.add(w)),
    St(e, { collar: Y0 }),
    T.add(
      n(nt(0.29 * f, 0.38 * f, 0.15, 0), a.t(V, { side: c0 }), {
        outline: p,
        pos: [0, 0.06, 0],
        scale: [1, 1, d0],
      }),
    ),
    xt(e, V, q, 1.15),
    $t(e, {
      color: P0,
      lining: rt,
      y: 0.44,
      rT: 0.17,
      rM: 0.25,
      rB: 0.32,
      L1: 0.25,
      L2: 0.25,
      arc: m * 0.7,
      k: 1,
    }));
  const h = mt(e, { r: 0.465, h: 0.42, spire: 0.18, mask: V, avLen: 0.33, cheeks: V });
  Wt(e, h.g, [0, h.Hh + 0.18, 0], P0, { len: 0.38, rad: 0.05 });
  const _ = new Y();
  (e.handR.add(_), (e.weaponR = _));
  const W = 2.6,
    b = -0.75;
  (_.add(
    n(
      o('lcShaft', () => s(new k0(0.026, 0.032, W - b, $(7, 4, 5)), [0, (W + b) / 2, 0])),
      a.t(K0),
      { outline: p },
    ),
  ),
    _.add(
      n(
        o('lcHead', () =>
          L([
            s(new y0(0.055, 0.36, 4), [0, W + 0.18, 0], [0, m / 4, 0], [1, 1, 0.45]),
            s(new k0(0.035, 0.032, 0.09, $(8, 5, 6)), [0, W - 0.03, 0]),
            s(new y0(0.034, 0.1, $(6, 4, 5)), [0, b - 0.05, 0], [m, 0, 0]),
          ]),
        ),
        a.t(et),
        { outline: p },
      ),
    ));
  const H = C(new Y());
  (H.position.set(0, W - 0.08, 0),
    _.add(H),
    H.add(
      n(
        o('lcTuft', () =>
          L(
            Array.from({ length: t ? 6 : 3 }, (X, A) => {
              const M = (A / (t ? 6 : 3)) * s0;
              return N(
                [Math.sin(M) * 0.02, 0, Math.cos(M) * 0.02],
                [Math.sin(M) * 0.35, -1, Math.cos(M) * 0.35],
                0.26,
                0.05,
                5,
              );
            }),
          ),
        ),
        a.t(P0),
        { outline: p },
      ),
    ));
  const P = C(new Y());
  (P.position.set(0, W - 0.32, 0),
    _.add(P),
    P.add(
      n(
        o('lcPennon', () => {
          const X = new Et();
          (X.moveTo(0, 0),
            X.lineTo(0.5, -0.03),
            X.lineTo(0.34, -0.12),
            X.lineTo(0.5, -0.22),
            X.lineTo(0, -0.24),
            X.lineTo(0, 0));
          const A = new bt(X, { depth: 0.016, bevelEnabled: !1, curveSegments: 1 });
          return (A.deleteAttribute('uv'), A.translate(0, 0, -0.008), A.rotateY(m / 2), A);
        }),
        a.t(P0),
        { outline: p },
      ),
    ),
    t &&
      P.add(
        n(
          o('lcPennonBar', () => s(I(0.024, 0.24, 0.06), [0, -0.12, -0.03])),
          a.t(f0),
          { outline: !1 },
        ),
      ));
  const D = new L0();
  (D.position.set(0, W + 0.36, 0),
    _.add(D),
    (e.anchors.weaponTip = D),
    (e.anchors.mount = l.muzzle),
    (e.anchors.bit = l.bit));
  const G = new M0(),
    v = new M0();
  return (
    e.sec.push((X, A) => {
      const M = X.time + X.seed,
        Z = X.run,
        x = X.deadAmt,
        E = U(X, 'attack', 0.15, 0.7) + U(X, 'attack2', 0.15, 0.7),
        r = U(X, 'cast', 0.15, 0.85),
        u = U(X, 'castUp', 0.2, 0.8),
        g = U(X, 'spin', 0.08, 0.9),
        B = U(X, 'dash', 0.1, 0.85),
        O = U(X, 'hit', 0.2, 0.5),
        F = Math.max(Z, B, g * 0.8) * (1 - x),
        n0 = B > Z ? M * s0 * 2.3 : g > 0.01 ? M * s0 * 2.6 : X.runPh,
        e0 = 0.72 + B * 0.2,
        z = { BL: 0, BR: 0.55, FL: 2.25, FR: 2.8 };
      for (const Q in l.legs) {
        const T0 = l.legs[Q],
          N0 = n0 + z[Q],
          Gt = Math.sin(N0),
          Ot = Math.cos(N0);
        let i0 = Gt * e0 * F,
          h0 = (T0.back ? -1 : 1) * Math.max(0, -Ot) * 1.25 * F;
        const U0 = 1 - F;
        if (Q === 'BL') {
          const H0 = Math.max(0, Math.sin(M * 0.31) - 0.4) * 1.6;
          ((h0 -= H0 * 0.5 * U0), (i0 += H0 * 0.08 * U0));
        }
        if (Q === 'FR') {
          const H0 = Math.max(0, Math.sin(M * 0.47 + 1.3) - 0.85) * 6.6;
          ((i0 -= H0 * 0.35 * U0), (h0 += H0 * 0.9 * U0));
        }
        if ((Q === 'FL' && ((i0 -= E * 0.45), (h0 += E * 0.7)), Q === 'FR')) {
          const H0 = r * Math.max(0, Math.sin(M * 9));
          ((i0 -= H0 * 0.5), (h0 += H0 * 1.1));
        }
        (T0.back
          ? ((i0 = Z0(i0, -0.55, u)), (h0 = Z0(h0, -0.45, u)))
          : ((i0 = Z0(i0, -0.95 + Math.sin(M * 7 + (Q === 'FL' ? 0 : 1.6)) * 0.35, u)),
            (h0 = Z0(h0, 1.5, u))),
          T0.back ? (i0 += O * 0.15) : (i0 -= O * 0.15),
          (i0 = Z0(i0, T0.back ? 0.5 : -0.4, x)),
          (h0 = Z0(h0, T0.back ? -0.9 : 1.5, x)),
          (T0.up.rotation.x = i0),
          (T0.lo.rotation.x = h0));
      }
      const J = Math.max(0, Math.sin(n0 * 2 + 0.6)) * 0.05 * F - B * 0.03,
        a0 = Math.sin(n0 + 1) * 0.09 * F;
      ((l.hBody.position.y = J + Math.sin(M * 0.9) * 0.004 - O * 0.02),
        l.hBody.rotation.set(a0 + O * -0.08 + E * 0.03, 0, Math.sin(M * 0.37) * 0.015 * (1 - F) - g * 0.14),
        (l.hRoot.rotation.x = -0.78 * u * (1 - x)),
        (l.hRoot.position.y = (p0.BODY_Y - u * 0.05) * p0.HS),
        (l.neck.rotation.x =
          -0.05 +
          Math.sin(n0 + 2.4) * 0.12 * F +
          B * 0.35 +
          Math.sin(M * 0.5) * 0.04 * (1 - F) -
          E * 0.25 -
          O * 0.3 -
          u * 0.2 +
          r * 0.15 +
          x * 0.55),
        (l.neck.rotation.y = Math.sin(M * 0.33) * 0.12 * (1 - F) + g * 0.35),
        (l.head.rotation.x = 0.12 - B * 0.3 + E * 0.2 + O * 0.25 + Math.sin(M * 0.7) * 0.05 + x * 0.4),
        (l.head.rotation.z = Math.sin(M * 0.41) * 0.05));
      for (let Q = 0; Q < l.ears.length; Q++)
        l.ears[Q].rotation.x = -0.2 + (B + E) * 0.7 + Math.max(0, Math.sin(M * 1.3 + Q * 2) - 0.9) * 4;
      const R0 = Math.max(0, Math.sin(M * 0.83) - 0.75) * 4;
      (l.tail1.rotation.set(
        0.3 + F * 0.9 + u * 0.5 - x * 0.2,
        0,
        Math.sin(M * 9) * R0 * 0.35 + Math.sin(M * 1.1) * 0.05,
      ),
        l.tail2.rotation.set(
          0.1 + F * 0.35 + Math.sin(M * 8 + 1) * 0.12 * F,
          0,
          Math.sin(M * 9 - 0.8) * R0 * 0.3,
        ),
        l.maneJ.rotation.set(Math.sin(M * 7) * 0.12 * F, 0, -0.1 - F * 0.5),
        tn(
          _,
          e.shR,
          e.elR,
          X.P[j.WR] - (X.P[j.BX] + X.P[j.TX]) * 0.85 * (1 - x),
          -1.45 * g + 0.14 * B - 0.3 * U(X, 'attack2', 0.15, 0.7),
        ),
        H.rotation.set(Math.sin(M * 2.1) * 0.1 + (Z + B) * 0.5, 0, Math.sin(M * 1.6) * 0.08),
        (P.rotation.y =
          0.2 + Math.sin(M * 1.9) * 0.2 + (Z + B) * 0.9 + Math.sin(M * 11) * 0.15 * (Z + B) + g * 1.2),
        t && (ht(l.bit, l.hBody, G), ht(e.handL, l.hBody, v), ct(w, G, v)));
    }),
    tt(e, {
      styleObj: vn,
      pose: Pn,
      radius: 1.6,
      holdR: !0,
      holdL: !0,
      runHz: 1.55,
      stride: 0,
      lean: 0,
      bob: 0,
      pelvisY: 0,
      deadAxis: 'z',
      deadRot: 1.42,
      deadLift: 0.3 * p0.HS,
      rest: kn,
      runPose: Yn,
      deadKeys: Cn,
      opts: d,
      key: 'dmHC_lancer',
    })
  );
}
const Tt = [15660022, 4034518, 2965368, 15660022, 6534888, 1779024, 15660022, 4034518],
  On = k({
    SLX: -0.95,
    SLZ: 0.32,
    ELX: -0.85,
    WL: 0,
    SRX: -0.55,
    SRZ: 0.3,
    ERX: -1.05,
    WR: 0.7,
    BX: 0.03,
    HX: 0.02,
    TY: 0.18,
    HY: -0.1,
  }),
  Kn = k({ SLX: -0.95, SLZ: 0.35, ELX: -0.85, WL: 0, SRX: -0.4, SRZ: 0.35, ERX: -1, WR: 0.7, HX: -0.1 }),
  Dn = k({ SRX: -2.1, SRZ: 0.55, ERX: -1.05, WR: 0.2, TY: 0.3, HY: -0.2, BX: -0.06, HX: -0.12 }),
  Nn = k({
    SRX: -1.4,
    SRZ: -0.5,
    ERX: -0.45,
    WR: 0.95,
    TY: 0.35,
    HY: -0.25,
    BX: 0.1,
    BF: 0.05,
    HX: 0.06,
    BY: -0.04,
  }),
  Un = {
    atk: [Dn, Nn],
    atk2: [
      k({ SRX: -1.6, SRZ: 0.9, ERX: -1.5, WR: 0.4, TY: 0.25 }),
      k({ SRX: -1, SRZ: -0.2, ERX: -0.7, WR: 1.1, TY: 0.4, BX: 0.1, BY: -0.05 }),
    ],
    cast: k({
      SLX: -1.25,
      SLZ: 0.25,
      ELX: -0.6,
      WL: 0,
      SRX: -1.4,
      SRZ: -0.1,
      ERX: -0.8,
      WR: 1,
      TY: 0.4,
      HY: -0.25,
      HX: -0.3,
      BX: -0.06,
      LRZ: 0.2,
      LLZ: 0.2,
    }),
    castUp: [
      k({
        SLX: -2.95,
        SLZ: 0.15,
        ELX: -0.3,
        WL: -0.9,
        SRX: -2.5,
        SRZ: 0.05,
        ERX: -1.1,
        WR: 0,
        HX: -0.5,
        BX: -0.15,
        TX: -0.06,
        TY: 0,
        HY: 0,
        LRZ: 0.15,
        LLZ: 0.15,
        BY: 0.03,
      }),
      k({
        SLX: -1.35,
        SLZ: 0.2,
        ELX: -0.5,
        WL: 0.1,
        SRX: -1.25,
        SRZ: -0.25,
        ERX: -0.55,
        WR: 1.35,
        HX: 0.1,
        BX: 0.35,
        TX: 0.1,
        TY: 0.3,
        BY: -0.12,
        LRX: -0.4,
        LLX: -0.4,
        KR: 0.6,
        KL: 0.6,
      }),
    ],
    spin: k({
      SRZ: 1.4,
      SLZ: 1.3,
      SRX: -0.2,
      SLX: -0.5,
      ERX: -0.3,
      ELX: -0.5,
      WR: 0.9,
      WL: 0.3,
      BX: -0.06,
      HX: -0.25,
      LRZ: 0.15,
      LLZ: 0.15,
      HY: 0,
      TY: 0,
    }),
    dash: k({
      BX: 0.5,
      BY: -0.08,
      BF: 0.08,
      HX: -0.4,
      TX: 0.1,
      SRX: 0.9,
      SRZ: 0.5,
      ERX: -0.3,
      WR: 0.5,
      SLX: -0.9,
      SLZ: 0.3,
      ELX: -0.8,
      WL: 0,
      LRX: -0.7,
      KR: 0.6,
      LLX: 0.7,
      KL: 0.35,
    }),
    hit: k({ WL: 0.2 }, Lt),
  };
function Vn(d, t, i) {
  if (d.act === 'cast') {
    const f = w0(0, 0.12, i) * (1 - w0(0.9, 1, i)),
      c = Math.sin(d.actT * s0 * 5.5);
    ((t[j.SRX] += c * 0.32 * f), (t[j.ERX] += c * 0.25 * f), (t[j.HX] += Math.abs(c) * 0.06 * f));
  } else if (d.act === 'castUp') {
    const f = w0(0.05, 0.2, i) * (1 - w0(0.7, 0.78, i)),
      c = Math.sin(d.actT * s0 * 3.2);
    ((t[j.ERX] += c * 0.35 * f), (t[j.SRX] += c * 0.12 * f));
  }
}
function zn(d) {
  const t = K.LV,
    i = t === 2,
    f = 1.85,
    c = 1.3,
    e = 1710886,
    a = 16250351,
    S = 12884549,
    T = 15916186,
    l = Q0({
      scale: f,
      tw: c,
      top: e,
      skirt: { color: e, bot: 0.5, len: 0.36, jag: 0.03 },
      legs: { thigh: f0, shin: B0, foot: B0, sole: C0, thick: 1.15 },
      arms: { upper: e, shoulder: e, forearm: r0, hand: q0, cuff: S, thick: 1.25 },
      face: { none: !0, skin: q0 },
    });
  l.eyes = [];
  const { M: R, torso: w, head: h, rig: _ } = l;
  (gt(l, B0, void 0),
    w.add(
      n(
        o('smCollar', () => s(l0(0.19, 0.05, 5, 18, 9), [0, 0.44, 0], [m / 2 + 0.15, 0, 0])),
        R.t(Y0),
        { outline: p },
      ),
    ),
    w.add(
      n(ft(0.29 * c + 0.015, 0.05, 5, 26, 10), R.t(r0), {
        pos: [0, 0.02, 0],
        rot: [m / 2, 0, 0],
        scale: [1, d0, 1],
      }),
    ),
    _.add(
      n(nt(0.31 * c, 0.4 * c, 0.12, 0), R.t(r0, { side: c0 }), {
        outline: p,
        pos: [0, 0.07, 0],
        scale: [1, 1, d0],
      }),
    ),
    G0(l, 0, 0.28, 0.1, S, T),
    G0(l, 1.2, 0.08, 0.065, S, T),
    G0(l, -1.2, 0.08, 0.065, S, T),
    G0(l, m, 0.25, 0.09, S, T),
    t &&
      w.add(
        n(
          o('smBells', () =>
            L(
              [-0.6, -0.2, 0.2, 0.6, 2.2, 2.7, 3.2, 3.7, 4.2].slice(0, i ? 9 : 5).map((r) => {
                const u = j0(0, c) + 0.03;
                return N([Math.sin(r) * u, -0.12, Math.cos(r) * u * d0], [0, 1, 0], 0.07, 0.03, 6);
              }),
            ),
          ),
          R.t(S),
          { outline: !1 },
        ),
      ));
  const W = [],
    b = i ? 10 : t ? 7 : 5;
  for (let r = 0; r < b; r++) {
    const u = m * 0.12 + (r / b) * s0 + (r % 2) * 0.1,
      g = 0.31 * c + 0.025,
      B = C(new Y());
    (B.position.set(Math.sin(u) * g, 0.07, Math.cos(u) * g * d0), w.parent.add(B));
    const O = 0.5 + ((r * 7) % 3) * 0.06,
      F = Tt[r % Tt.length],
      n0 = R.t(F, t ? void 0 : { side: c0 });
    let e0 = null;
    if (t) {
      const J = O - 0.3;
      (B.add(n(I(0.075, 0.36, 0.014), n0, { outline: p, pos: [0, -0.36 / 2, 0.012] })),
        (e0 = C(new Y())),
        e0.position.set(0, -0.36 + 0.02, 0.012),
        B.add(e0),
        e0.add(
          n(
            o('smRibEnd|' + J, () => {
              const a0 = new Et();
              (a0.moveTo(-0.0375, 0),
                a0.lineTo(0.0375, 0),
                a0.lineTo(0.0375, -J),
                a0.lineTo(0, -J + 0.05),
                a0.lineTo(-0.0375, -J),
                a0.lineTo(-0.0375, 0));
              const R0 = new bt(a0, { depth: 0.014, bevelEnabled: !1, curveSegments: 1 });
              return (R0.deleteAttribute('uv'), R0.translate(0, 0, -0.007), R0);
            }),
            n0,
            { outline: p },
          ),
        ));
    } else B.add(n(g0(0.075, O), n0, { outline: p, pos: [0, -O / 2, 0.012] }));
    W.push({ j: B, j2: e0, a: u, k: 1, flare: 0.6 });
  }
  for (const r of [-1, 1]) {
    const u = m + r * 0.45,
      g = C(new Y());
    (g.position.set(r * 0.15, 0.44, -0.16), (g.rotation.y = u), w.add(g));
    const B = 0.75;
    (g.add(
      n(t ? I(0.06, B, 0.016) : g0(0.06, B), R.t(r < 0 ? 4034518 : 15660022, t ? void 0 : { side: c0 }), {
        outline: p,
        pos: [0, -B / 2, 0.01],
      }),
    ),
      W.push({ j: g, a: u, k: 0.7, flare: 0.05 }));
  }
  (h.add(
    n(
      o('smNose', () => E0(y(1, 8, 6), 0, -0.1, -0.01, 0, [0.045, 0.06, 0.05])),
      R.t(q0),
      { outline: !1 },
    ),
  ),
    h.add(
      n(
        o('smMouth', () => E0(t ? I(0.1, 0.018, 0.01) : g0(0.1, 0.018), 0, -0.2, 0.012)),
        m0(2757648),
        { outline: !1 },
      ),
    ),
    h.add(
      n(
        o('smBeard', () =>
          L([
            N(K.headPt(0, -0.27, -0.03), [0, -1, 0.25], 0.26, 0.06, 6),
            ...[-1, 1].map((r) => N(K.headPt(r * 0.07, -0.17, 0), [r * 0.3, -1, 0.2], 0.2, 0.022, 4)),
          ]),
        ),
        R.t(W0),
        { outline: p },
      ),
    ),
    h.add(
      n(
        o('smHair', () =>
          s(dt(0.44, 18, 10, 0, s0, 0, m * 0.62, 7, 3, 10, 4), [0, 0, -0.03], [-0.5, 0, 0], [1, kt, X0]),
        ),
        R.t(W0),
        { outline: u0 },
      ),
    ));
  const H = new Y();
  (H.position.set(0, 0.17, -0.01),
    (H.rotation.x = -0.1),
    h.add(H),
    H.add(
      n(
        o('smBand', () =>
          s(
            F0(
              [
                [0.43, -0.06],
                [0.45, 0],
                [0.44, 0.07],
              ],
              $(22, 8, 12),
            ),
            null,
            null,
            [1, 1, X0],
          ),
        ),
        R.t(V),
        { outline: p },
      ),
    ),
    h.add(
      n(
        o('smBandFront', () =>
          E0(
            t0(0.06, 0.06, 0.03, 10)
              .clone()
              .rotateX(m / 2),
            0,
            0.2,
            0.04,
          ),
        ),
        R.t(S),
        { outline: p },
      ),
    ));
  const P = (r) => {
    const g = [
        [r * 0.24, 0.05, 0],
        [r * 0.36, 0.22, -0.02],
        [r * 0.42, 0.42, -0.06],
        [r * 0.4, 0.62, -0.12],
        [r * 0.33, 0.78, -0.16],
      ],
      B = [
        [r * 0.36, 0.22, -0.02],
        [r * 0.5, 0.3, 0.06],
        [r * 0.56, 0.42, 0.1],
      ],
      O = [
        [r * 0.42, 0.42, -0.06],
        [r * 0.56, 0.52, -0.02],
        [r * 0.63, 0.62, 0],
      ],
      F = [
        [r * 0.4, 0.62, -0.12],
        [r * 0.5, 0.72, -0.1],
      ];
    return [
      ...V0(g, 0.04, 0.015, 6),
      ...V0(B, 0.026, 0.01, 5),
      ...V0(O, 0.024, 0.01, 5),
      ...(K.LV ? V0(F, 0.02, 0.008, 5) : []),
    ];
  };
  (H.add(
    n(
      o('smAntlers', () => L([...P(-1), ...P(1)])),
      R.t(C0),
      { outline: p },
    ),
  ),
    t &&
      H.add(
        n(
          o('smAntlerTips', () =>
            L(
              [-1, 1].flatMap((r) =>
                [
                  [r * 0.33, 0.78, -0.16],
                  [r * 0.56, 0.42, 0.1],
                  [r * 0.63, 0.62, 0],
                ].map((u) => s(t === 2 ? y(0.02, 6, 4) : b0(0.022, 4, 1), u)),
              ),
            ),
          ),
          R.t(S),
          { outline: !1 },
        ),
      ));
  const D = [];
  for (const r of [-1, 1]) {
    const u = C(new Y());
    (u.position.set(r * 0.42, 0.42, -0.06),
      H.add(u),
      u.add(
        n(
          t ? I(0.045, 0.32, 0.012) : g0(0.045, 0.32),
          R.t(r < 0 ? 15660022 : 4034518, t ? void 0 : { side: c0 }),
          { outline: p, pos: [0, -0.16, 0] },
        ),
      ),
      D.push(u));
  }
  const G = i ? 11 : t ? 7 : 0;
  (G
    ? (h.add(
        n(
          o('smFringe|' + G, () =>
            L(
              Array.from({ length: G }, (r, u) => {
                const g = -0.27 + (u / (G - 1)) * 0.54,
                  B = K.headPt(g, 0.08, 0.045),
                  O = K.headPt(g * 0.95, -0.1, 0.07);
                return o0(B, O, 0.011, 4);
              }),
            ),
          ),
          R.t(f0),
          { outline: !1 },
        ),
      ),
      h.add(
        n(
          o('smBeads|' + G, () =>
            L(
              Array.from({ length: G }, (r, u) => {
                const g = -0.27 + (u / (G - 1)) * 0.54;
                return s(t === 2 ? y(0.024, 6, 5) : b0(0.026, 5, 1), K.headPt(g * 0.95, -0.105, 0.075));
              }),
            ),
          ),
          R.t(4034518),
          { outline: !1 },
        ),
      ))
    : h.add(
        n(
          o('smFringeCard', () => E0(g0(0.56, 0.18), 0, -0.01, 0.05)),
          R.t(f0, { side: c0 }),
          { outline: !1 },
        ),
      ),
    t &&
      h.add(
        n(
          o('smGlints', () =>
            L([-1, 1].map((r) => E0(t === 2 ? y(0.022, 6, 4) : v0(0.024, 6), r * 0.15, -0.02, 0))),
          ),
          zt(0.6, 1.6, 2.6),
          { outline: !1, cast: !1 },
        ),
      ));
  const v = 0.38,
    X = 0.09,
    A = new Y();
  (l.handL.add(A), (l.weaponL = A));
  const M = new Y();
  (M.position.set(0.05, 0.12, 0.1),
    M.rotation.set(0, -0.55, 0),
    A.add(M),
    M.add(
      n(
        o('smRim', () => {
          const r = new k0(v, v, X, $(22, 9, 14), 1, !0);
          return (r.deleteAttribute('uv'), s(r, null, [m / 2, 0, 0]));
        }),
        R.t($0, { side: c0 }),
        { outline: u0 },
      ),
    ),
    M.add(
      n(
        o('smHide', () =>
          L([
            s(v0(v - 0.004, 22), [0, 0, X / 2 - 0.006]),
            s(v0(v - 0.004, 22), [0, 0, -X / 2 + 0.006], [0, m, 0]),
          ]),
        ),
        R.t(a),
        { outline: !1 },
      ),
    ),
    M.add(
      n(
        o('smThunder', () => {
          const r = [
              [-0.05, 0.25],
              [0.07, 0.07],
              [-0.06, 0.02],
              [0.06, -0.17],
              [-0.02, -0.26],
            ],
            u = [];
          for (let g = 0; g < r.length - 1; g++) {
            const [B, O] = r[g],
              [F, n0] = r[g + 1];
            u.push(
              s(
                I(Math.hypot(F - B, n0 - O) + 0.03, 0.045, 0.006),
                [(B + F) / 2, (O + n0) / 2, X / 2 - 0.002],
                [0, 0, Math.atan2(n0 - O, F - B)],
              ),
            );
          }
          return (K.LV && u.push(s(new Nt(v - 0.07, v - 0.045, $(22, 9, 14)), [0, 0, X / 2 - 0.002])), L(u));
        }),
        R.t(3108800),
        { outline: !1 },
      ),
    ),
    t &&
      M.add(
        n(
          o('smStuds', () =>
            L(
              Array.from({ length: i ? 12 : 8 }, (r, u) => {
                const g = (u / (i ? 12 : 8)) * s0;
                return s(t === 2 ? y(0.022, 6, 4) : b0(0.024, 4, 1), [
                  Math.sin(g) * (v + 0.008),
                  Math.cos(g) * (v + 0.008),
                  0,
                ]);
              }),
            ),
          ),
          R.t(q),
          { outline: !1 },
        ),
      ),
    M.add(
      n(
        o('smCross', () =>
          L([
            s(t0(0.016, 0.016, v * 1.9, 5), [0, 0, -0.01]),
            s(t0(0.016, 0.016, v * 1.9, 5), [0, 0, -0.01], [0, 0, m / 2]),
          ]),
        ),
        R.t(K0),
        { outline: !1 },
      ),
    ),
    t &&
      M.add(
        n(
          o('smDrumTassels', () =>
            L(
              [-0.5, 0, 0.5].map((r) =>
                N([Math.sin(m + r) * v, Math.cos(m + r) * v, 0], [0, -1, 0], 0.16, 0.03, 5),
              ),
            ),
          ),
          R.t(4034518),
          { outline: !1 },
        ),
      ));
  const Z = new L0();
  M.add(Z);
  const x = new Y();
  (l.handR.add(x),
    (l.weaponR = x),
    x.add(
      n(
        o('smBeater', () =>
          L(
            A0(
              [
                [0, -0.12, 0],
                [0, 0.08, 0],
                [0, 0.26, 0.04],
                [0, 0.42, 0.12],
              ],
              0.022,
              0.02,
              6,
            ),
          ),
        ),
        R.t(K0),
        { outline: p },
      ),
    ),
    x.add(
      n(
        o('smBeaterHead', () => s(t ? y(0.06, 10, 8) : b0(0.065, 6, 1), [0, 0.45, 0.14], null, [1, 1.25, 1])),
        R.t(S0),
        { outline: p },
      ),
    ),
    t &&
      x.add(
        n(
          o('smBeaterRib', () => N([0, -0.12, 0], [0, -1, -0.2], 0.2, 0.02, 4)),
          R.t(4034518),
          { outline: !1 },
        ),
      ));
  const E = new L0();
  return (
    E.position.set(0, 0.47, 0.15),
    x.add(E),
    (l.anchors.weaponTip = E),
    (l.anchors.staffTip = E),
    (l.anchors.drum = Z),
    l.sec.push((r) => {
      const u = r.time + r.seed,
        g = r.run,
        B = U(r, 'spin', 0.08, 0.9),
        O = U(r, 'dash', 0.1, 0.85),
        F = U(r, 'castUp', 0.15, 0.95),
        n0 = U(r, 'cast', 0.12, 0.9);
      for (let e0 = 0; e0 < W.length; e0++) {
        const z = W[e0],
          J = e0 * 1.37,
          a0 = (0.1 + g * 0.75 + O * 0.9) * z.k,
          R0 = z.flare + B * 1 + F * 0.2 + n0 * 0.12,
          Q = Math.cos(z.a);
        (z.j.rotation.set(
          -(R0 + Math.sin(u * 2 + J) * 0.06 + Math.sin(u * 10 + J) * 0.12 * (g + B)) +
            a0 * Q -
            (r.P[j.BX] + (z.k < 1 ? r.P[j.TX] : 0)) * 0.7 * Q,
          z.a,
          Math.sin(u * 1.5 + J) * 0.08 + a0 * Math.sin(z.a) * 0.6,
          'YXZ',
        ),
          z.j2 &&
            z.j2.rotation.set(
              z.flare * 0.85 * (1 - B) -
                B * 0.15 +
                Math.sin(u * 2.6 + J) * 0.1 +
                Math.sin(u * 12 + J) * 0.18 * (g + B + O),
              0,
              Math.sin(u * 3.1 + J) * 0.1 * (0.3 + g + B),
            ));
      }
      D.forEach((e0, z) => {
        e0.rotation.set(
          0.15 + g * 0.6 + O * 0.7 + Math.sin(u * 1.8 + z) * 0.12,
          0,
          (z ? 1 : -1) * (0.1 + B * 1) + Math.sin(u * 9 + z) * 0.08 * (g + B),
        );
      });
    }),
    tt(l, {
      styleObj: Un,
      radius: 0.95,
      holdR: !0,
      holdL: !0,
      runHz: 1.4,
      stride: 0.6,
      lean: 0.8,
      deadLift: 0.34,
      rest: On,
      runPose: Kn,
      postAct: Vn,
      opts: d,
      key: 'dmHC_shaman',
    })
  );
}
function ue(d, t = {}) {
  switch ((Ut(t), d)) {
    case 'falconer':
      return Zn(t);
    case 'lancer':
      return Gn(t);
    case 'shaman':
      return zn(t);
    case 'archer':
    default:
      return mn(t);
  }
}
export { he as NOTES, re as STYLE, ce as WHO, ue as make };
