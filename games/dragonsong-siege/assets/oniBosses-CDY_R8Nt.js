import {
  G as C,
  as as d0,
  D as ht,
  b as bt,
  V as Rt,
  g as Nt,
  X as Ct,
  ad as Wt,
  i as Et,
  aF as jt,
  E as Ut,
  B as qt,
} from './three.module-DmVVhVvg.js';
import { K as j } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    begin: Jt,
    buildBiped: j0,
    finish: U0,
    geo: Qt,
    merged: L,
    xf: i,
    part: n,
    sph: T,
    cyl: e0,
    capsule: $t,
    boxG: t0,
    coneG: In,
    coneAt: s0,
    rodBetween: M0,
    torusRaw: G,
    gem: i0,
    sg: A0,
    sphPart: tn,
    revolve: at,
    K: k,
    mirror: st,
    basic: u0,
    basicHDR: z0,
    J: a0,
    outlineThin: R,
    outlineMed: T0,
    onSurf: lt,
    torsoR: l0,
    headPt: H0,
    hornGeo: nn,
    circleG: N0,
    quadG: At,
    skirtGeo: en,
    torsoStripGeo: Vn,
    torsoBandGeo: Gt,
    hairCapGeo: Dt,
    hairSheetGeo: Ft,
    hangDown: on,
    palmSwell: Ot,
    pauldronGeo: an,
    blendKeys: Lt,
    CI: h0,
    TORSO_SZ: N,
    HIT: sn,
    PALM_W: Mt,
    PALM_S: Zt,
    BL_W: ln,
    BL_S: dn,
    BL2_W: rn,
    BL2_S: cn,
    BL_UP: hn,
    BL_SLAM: un,
  } = j,
  S = Math.PI,
  K0 = S * 2,
  o = (s, t) => {
    const a = Qt(s, t);
    return (globalThis.__CHIBI_ITEMS && !a.parameters && (a.parameters = { key: s }), a);
  },
  Ln = 0.92,
  $0 = 0.96,
  zn = {
    id: 'oni',
    letter: 'B',
    name: { en: 'The Temple Guardians', vi: 'Dạ Xoa' },
    pitch: {
      en: 'The wrathful guardians of temple gates and old murals come down from the wall: skin in strong flat colours, flaming brows and manes, tusks and heavy horns, tiger and leopard pelts, gold rings and streaming scarves. Menace by mass, colour and fury.',
      vi: 'Những hộ pháp phẫn nộ trên cổng chùa và bích hoạ cổ bước xuống khỏi tường: da mang sắc màu đậm phẳng, mày và bờm như lửa cháy, nanh nhọn và sừng nặng, da hổ da báo, vòng vàng và dải lụa tung bay. Đáng sợ bởi khối hình, sắc màu và cơn thịnh nộ.',
    },
  },
  Nn = ['ogre', 'needle', 'bell', 'general', 'fist'],
  Cn = {
    ogre: {
      en: 'Thiết Tý Dạ Xoa, the Iron-Armed Yaksha: a squat cobalt-blue brute with a blazing vermilion mane, stubby ivory horns and tusks, a white-tiger pelt round his hips. His forearms are sheathed in steel gauntlets as big as his head, ringed with gold.',
      vi: 'Thiết Tý Dạ Xoa: gã Dạ Xoa da xanh lam thấp đậm, bờm đỏ son bốc như lửa, sừng ngà ngắn và nanh chĩa lên, quấn tấm da hổ trắng quanh hông. Hai cẳng tay bọc găng thép to bằng cả cái đầu, đai vàng vòng quanh.',
    },
    needle: {
      en: 'Châm La Sát, the Needle Rakshasi: a lean jade-green demoness in violet, midnight-blue hair in a high knot with a long streaming tail, small red horns and gold eyes. Fans of steel needles between the fingers of both hands trail gold threads; her vermilion scarf and little green bells are the ones her partner wears.',
      vi: 'Châm La Sát: nữ La Sát da xanh ngọc gầy mảnh trong áo tím, tóc xanh chàm búi cao buông đuôi dài phấp phới, sừng đỏ nhỏ và mắt vàng rực. Hai bàn tay kẹp quạt kim thép giữa các ngón, kéo theo sợi chỉ vàng; dải lụa đỏ son và những chiếc chuông xanh nhỏ là tín vật chung với đồng bọn.',
    },
    bell: {
      en: 'Đồng Chung Quỷ, the Bronze-Bell Demon: a chalk-white giant with a vermilion flaming beard and great swept-back horns, carrying on his back a huge cracked temple bell of green verdigris with a bright gold rim, lashed on with vermilion ropes. He fights with open palms and barely moves his feet.',
      vi: 'Đồng Chung Quỷ: gã khổng lồ da trắng như phấn, râu đỏ son bốc lửa, cặp sừng lớn vểnh ra sau, cõng trên lưng quả chuông chùa khổng lồ nứt vỡ, xanh gỉ đồng với vành vàng sáng, buộc bằng dây thừng đỏ son. Hắn đánh bằng đôi bàn tay mở và hầu như không nhấc chân.',
    },
    general: {
      en: 'Huyết Giáp Ma Tướng, the Blood-Armour Demon General: crimson lacquered armour edged in gold, a horned helmet with a gold demon mask, four blue war pennants fanned on his back, a long crescent halberd. Struck out of his armour he is a violet demon with gold eyes and loose white hair.',
      vi: 'Huyết Giáp Ma Tướng: giáp sơn mài đỏ thẫm viền vàng, mũ trụ có sừng cùng mặt nạ quỷ vàng, bốn lá cờ lệnh xanh xoè sau lưng, tay cầm phương thiên kích dài. Khi bị đánh bật khỏi giáp, lộ ra con quỷ da tím mắt vàng, tóc trắng xoã dài.',
    },
    fist: {
      en: 'Tu La Quyền Vương, the Asura Fist King: a tall, lean crimson asura with a mane of white fire, a gold third eye and a ring of flame behind his head in the colour of his element. Bare-handed, fists and shins bound in white, a great string of bone beads across his chest; in his true form four more arms open behind his shoulders.',
      vi: 'Tu La Quyền Vương: vị A Tu La da đỏ thẫm cao gầy, bờm lửa trắng, con mắt thứ ba màu vàng giữa trán và vòng lửa sau đầu mang sắc nguyên tố hắn đang giữ. Tay không, nắm đấm và ống chân quấn vải trắng, chuỗi hạt xương lớn vắt ngang ngực; khi hiện chân thân, bốn cánh tay nữa xoè ra sau vai.',
    },
  },
  C0 = 15985362,
  B0 = 15250492,
  fn = 11106335,
  I0 = 16244364,
  G0 = 13621474,
  Xn = 9082275,
  D0 = 15024170,
  Rn = 16747082,
  kt = 16052712,
  Pt = 1512220,
  dt = 5114896,
  rt = 16315106,
  it = 5027483,
  pn = 9691848,
  q0 = [1.6, 1.05, 0.18],
  gn = [1.25, 0.06, 0.02],
  Z0 = (s, t, a) => {
    const d = a <= s ? 0 : a >= t ? 1 : (a - s) / (t - s);
    return d * d * (3 - 2 * d);
  },
  w0 = (s, t, a = 0.12, d = 0.85) =>
    s.act === t ? Z0(0, a, s.actT / s.actDur) * (1 - Z0(d, 1, s.actT / s.actDur)) : 0,
  ft = (s) => {
    const t = Math.hypot(s[0], s[1], s[2]) || 1;
    return [s[0] / t, s[1] / t, s[2] / t];
  },
  W0 = (s, t, a = 1) => [s[0] + t[0] * a, s[1] + t[1] * a, s[2] + t[2] * a],
  o0 = (s, t, a) => s + (t - s) * a,
  _0 = new Rt(),
  P0 = new Rt(),
  wt = new Rt(),
  Tt = new Nt();
function J(s, t, a, d = 0, p = 0, B = null) {
  const M = new d0();
  return (
    lt(M, t, a, d, p),
    B && M.scale.set(B[0], B[1], B[2]),
    M.updateMatrix(),
    s.clone().applyMatrix4(M.matrix)
  );
}
function V0(s, t, a, d, p) {
  _0.set(t[0] - s[0], t[1] - s[1], t[2] - s[2]);
  const B = _0.length();
  (_0.normalize(),
    P0.set(p[0], p[1], p[2]),
    P0.addScaledVector(_0, -P0.dot(_0)).normalize(),
    wt.crossVectors(_0, P0),
    Tt.makeBasis(wt, _0, P0).setPosition((s[0] + t[0]) / 2, (s[1] + t[1]) / 2, (s[2] + t[2]) / 2));
  const M = new qt(a, B, d);
  return (M.deleteAttribute('uv'), M.applyMatrix4(Tt));
}
function Y0(s, t, a, d = 8) {
  if (j.LV === 2) return nn(s, t, a, d);
  const p = [],
    B = s.length - 1,
    M = j.LV ? Math.max(5, d - 2) : 4;
  for (let h = 0; h < B - 1; h++) {
    const r = t + (a - t) * (h / B),
      X = t + (a - t) * ((h + 1) / B),
      m = s[h],
      f = s[h + 1];
    p.push(M0(m, W0(f, ft([f[0] - m[0], f[1] - m[1], f[2] - m[2]]), X * 0.8), r, M, X));
  }
  const Z = s[B - 1],
    g = s[B];
  return (
    p.push(
      s0(
        Z,
        [g[0] - Z[0], g[1] - Z[1], g[2] - Z[2]],
        Math.hypot(g[0] - Z[0], g[1] - Z[1], g[2] - Z[2]),
        t + (a - t) * ((B - 1) / B),
        M,
      ),
    ),
    p
  );
}
function R0(s, t) {
  return o('oB|fl|' + s, () =>
    L(
      t.flatMap(([a, d, p, B, M]) => {
        const Z = ft(d);
        if (!j.LV) return [s0(a, Z, p, B, 5)];
        const g = W0(a, Z, p * 0.45),
          h = ft(W0(Z, M || [0, 0.6, -0.3]));
        return [M0(a, g, B, 6, B * 0.8), s0(g, h, p * 0.62, B * 0.8, 6)];
      }),
    ),
  );
}
function J0(s, t) {
  const a = [],
    d = j.LV,
    p = t.glow ? z0(...t.glow) : u0(t.sclera ?? 16774080),
    B = u0(t.pupil ?? 1312776);
  for (const M of [-1, 1]) {
    const Z = new C();
    (lt(Z, M * t.x, t.y, t.lift ?? -0.004, M * (t.roll || 0)), s.add(Z));
    const g = -M * (t.px ?? 0),
      h = t.py ?? 0;
    (d === 2
      ? (Z.add(n(T(1, 14, 10), p, { outline: !1, scale: [t.w, t.h, 0.03] })),
        Z.add(n(T(1, 10, 8), B, { outline: !1, pos: [g, h, 0.018], scale: [t.pw, t.ph, 0.02] })))
      : (Z.add(n(N0(1, 12), p, { outline: !1, pos: [0, 0, 0.022], scale: [t.w, t.h, 1] })),
        Z.add(n(N0(1, 8), B, { outline: !1, pos: [g, h, 0.026], scale: [t.pw, t.ph, 1] }))),
      a.push(Z));
  }
  return a;
}
function It(s, t, a) {
  const d = j.LV,
    p = new C();
  (lt(p, 0, a.y, a.lift ?? 0), s.add(p));
  const B = d === 2 ? 0 : 0.02;
  return (
    p.add(
      n(d === 2 ? T(1, 16, 8) : N0(1, 12), u0(dt), {
        outline: !1,
        pos: [0, 0, B],
        scale: [a.w, a.h, d === 2 ? 0.03 : 1],
      }),
    ),
    p.add(
      n(
        o('oB|teeth|' + t, () =>
          L([
            d === 2
              ? i(t0(1, 1, 1), [0, a.h * 0.55, 0.024], null, [a.w * 1.45, a.h * 0.42, 0.012])
              : i(At(1, 1), [0, a.h * 0.55, 0.024], null, [a.w * 1.45, a.h * 0.42, 1]),
            ...(a.fangs
              ? [-1, 1].map((M) =>
                  s0([M * a.w * 0.62, a.h * 0.4, 0.03], [0, -1, 0.15], a.fangs, a.w * 0.14, 4),
                )
              : []),
          ]),
        ),
        u0(rt),
        { outline: !1 },
      ),
    ),
    p
  );
}
function pt(s, t, a = !0) {
  const d = (p) => l0(p, t) * N;
  return o('oB|mus|' + s, () =>
    L([
      ...[-1, 1].map((p) =>
        i(T(0.105 * t, 14, 10), [p * 0.1 * t, 0.335, d(0.33) - 0.06 * t], [0, p * 0.25, 0], [1.15, 0.8, 0.6]),
      ),
      ...(a && j.LV === 2
        ? [
            [-0.045, 0.19],
            [0.045, 0.19],
            [-0.042, 0.1],
            [0.042, 0.1],
          ].map(([p, B]) => i(T(0.045 * t, 8, 6), [p * t, B, d(B) - 0.02 * t], null, [1, 0.75, 0.5]))
        : []),
    ]),
  );
}
function tt(s, t, a, d, p) {
  const B = [];
  let M = s;
  for (let Z = 0; Z < a; Z++) {
    const g = a0(new C());
    (Z === 0 ? g.position.set(t[0], t[1], t[2]) : (g.position.y = -d[Z - 1]),
      M.add(g),
      p(g, Z),
      B.push(g),
      (M = g));
  }
  return B;
}
function nt(s, t, a, d, p, B, M, Z = 0, g = 1) {
  const h = M.time + M.seed;
  on(s[0], t, a, d, p);
  for (let r = 1; r < s.length; r++)
    s[r].rotation.set(
      B * r * 0.5 + Math.sin(h * 2.3 - r * 0.9 + Z) * 0.12 * g,
      0,
      Math.sin(h * 1.7 - r * 0.8 + Z) * 0.1 * g,
    );
}
function gt(s) {
  let t = s.run;
  if (s.act === 'dash' || s.act === 'spin') {
    const a = s.actT / s.actDur;
    t = Math.max(t, Z0(0, 0.15, a) * (1 - Z0(0.8, 1, a)));
  }
  return t;
}
function Xt(s) {
  return o('oB|tokBell|' + s, () =>
    L([
      at(
        [
          [s * 0.95, -s * 1.5],
          [s, -s * 1.35],
          [s * 0.85, -s * 0.8],
          [s * 0.6, -s * 0.3],
          [0, -s * 0.18],
        ],
        A0(10, 5, 7),
      ),
    ]),
  );
}
function Vt(s) {
  return o('oB|tokRim|' + s, () =>
    L([
      i(G(s * 0.97, s * 0.16, 4, 10, 6), [0, -s * 1.45, 0], [S / 2, 0, 0]),
      i(G(s * 0.22, s * 0.08, 3, 8, 5), [0, -s * 0.1, 0]),
    ]),
  );
}
function Ht(s, t, a, d, p = 0.5) {
  return o('oB|tuft|' + s, () => {
    const B = [],
      M = j.LV ? t : Math.max(3, t - 2);
    for (let Z = 0; Z < M; Z++) {
      const g = (Z / M) * K0,
        h = Math.sin(g),
        r = Math.cos(g);
      B.push(
        s0(
          [h * 0.02, 0, r * 0.02],
          [h * p, -1, r * p * 0.6 - 0.4],
          a * (0.85 + (0.3 * ((Z * 7) % 3)) / 2),
          d,
          5,
        ),
      );
    }
    return L(B);
  });
}
function Sn(s, t) {
  const a = s.group.children.find((h) => h.userData && h.userData.chibiKind === 'unlit');
  let d = null;
  const p = t.map(() => []);
  if (a) {
    ((a.geometry = a.geometry.clone()), (d = a.geometry.attributes.color));
    const h = (r, X) =>
      Math.abs(d.getX(r) - X.r) < 0.002 &&
      Math.abs(d.getY(r) - X.g) < 0.002 &&
      Math.abs(d.getZ(r) - X.b) < 0.002;
    for (let r = 0; r < d.count; r++)
      for (let X = 0; X < t.length; X++)
        if (h(r, t[X].mat.color)) {
          p[X].push(r);
          break;
        }
  }
  const B = new bt(),
    M = new bt();
  let Z = 1;
  const g = () => {
    if (d) {
      for (let h = 0; h < t.length; h++) {
        const r = t[h];
        M.copy(B)
          .multiplyScalar(r.mul * Z)
          .addScalar(r.add * Z);
        for (const X of p[h]) d.setXYZ(X, M.r, M.g, M.b);
      }
      d.needsUpdate = !0;
    }
  };
  return {
    set(h) {
      (B.set(h), g());
    },
    dim(h) {
      ((Z = h), g());
    },
    dispose() {
      a && a.geometry.dispose();
    },
  };
}
const Bn = k({
    BY: -0.07,
    BX: 0.14,
    HX: -0.12,
    TX: 0.04,
    SRX: -0.5,
    SRZ: 0.6,
    ERX: -0.8,
    SLX: -0.5,
    SLZ: 0.6,
    ELX: -0.8,
    LRZ: 0.4,
    LLZ: 0.4,
    LRX: -0.3,
    LLX: -0.3,
    KR: 0.6,
    KL: 0.6,
  }),
  Kt = k({
    SRX: -2.9,
    SRZ: 0.35,
    ERX: -0.6,
    SLX: -0.6,
    SLZ: 0.8,
    ELX: -0.9,
    TY: -0.35,
    HX: -0.3,
    BX: -0.12,
    BY: 0,
    LRX: -0.7,
    KR: 0.9,
  }),
  mn = {
    atk: [
      k({ SRX: -1.3, SRZ: 1.35, ERX: -1.3, TY: -0.65, HY: 0.35, BX: 0.02, SLX: -0.7, SLZ: 0.5, ELX: -1.1 }),
      k({
        SRX: -1.55,
        SRZ: -0.2,
        ERX: -0.1,
        TY: 0.6,
        HY: -0.35,
        BX: 0.32,
        BF: 0.2,
        BY: -0.1,
        SLX: -0.3,
        SLZ: 0.6,
        ELX: -1.2,
        LRX: -0.7,
        KR: 0.9,
        LLX: 0.2,
        KL: 0.4,
      }),
    ],
    atk2: [
      k({
        SLX: 0.45,
        SLZ: 0.35,
        ELX: -1.9,
        TY: 0.45,
        HY: -0.2,
        BY: -0.12,
        BX: 0.22,
        SRX: -0.8,
        SRZ: 0.45,
        ERX: -1.3,
      }),
      k({
        SLX: -2.5,
        SLZ: 0.2,
        ELX: -1.4,
        TY: -0.45,
        HY: 0.2,
        BY: -0.02,
        BX: -0.1,
        HX: -0.25,
        SRX: -0.5,
        SRZ: 0.55,
        ERX: -1,
        LLX: -0.5,
        KL: 0.5,
      }),
    ],
    cast: k({
      SRX: -0.85,
      SRZ: 0.12,
      ERX: -0.05,
      SLX: -0.3,
      SLZ: 0.9,
      ELX: -0.6,
      TY: 0.25,
      BX: 0.62,
      BY: -0.2,
      TX: 0.12,
      HX: 0,
      LRX: -0.75,
      LLX: -0.4,
      KR: 1.05,
      KL: 0.9,
      LRZ: 0.45,
      LLZ: 0.45,
    }),
    castUp: [
      k({
        SRX: -2.95,
        SRZ: 0.2,
        ERX: -0.5,
        SLX: -2.95,
        SLZ: 0.2,
        ELX: -0.5,
        HX: -0.45,
        BX: -0.2,
        TX: -0.08,
        BY: 0.02,
      }),
      k({
        SRX: -0.9,
        SRZ: 0.05,
        ERX: -0.1,
        SLX: -0.9,
        SLZ: 0.05,
        ELX: -0.1,
        BX: 0.55,
        TX: 0.15,
        BY: -0.19,
        HX: 0,
        LRX: -0.55,
        LLX: -0.55,
        KR: 0.9,
        KL: 0.9,
        LRZ: 0.42,
        LLZ: 0.42,
      }),
    ],
    spin: k({
      SRX: -0.15,
      SRZ: 1.5,
      ERX: -0.05,
      SLX: -0.9,
      SLZ: 0.4,
      ELX: -1.6,
      TY: 0.3,
      BZ: 0.15,
      BX: 0.05,
      LRZ: 0.35,
      LLZ: 0.35,
      KR: 0.45,
      KL: 0.45,
    }),
    dash: k({
      BX: 0.75,
      BY: -0.17,
      BF: 0.22,
      TY: 0.65,
      TX: 0.1,
      HY: -0.5,
      HX: -0.6,
      SRX: -0.6,
      SRZ: 0.2,
      ERX: -1.9,
      SLX: 0.6,
      SLZ: 0.45,
      ELX: -0.7,
      LRX: -0.9,
      KR: 0.9,
      LLX: 0.8,
      KL: 0.35,
    }),
    hit: k({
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
function bn(s) {
  const t = j.LV,
    a = t === 2,
    d = 3237336,
    p = 5278192,
    B = 1982364,
    M = 15920868,
    Z = 2.3,
    g = 1.82,
    h = j0({
      scale: Z,
      tw: g,
      top: d,
      skirt: { color: M, bot: 0.4, len: 0.18, jag: 0.05 },
      legs: { thigh: d, shin: d, foot: d, thick: 1.75 },
      arms: { upper: d, shoulder: d, forearm: G0, hand: G0, thick: 2, wide: !0 },
      face: { none: !0, skin: d },
    }),
    { M: r, torso: X, head: m, rig: f } = h,
    F = r.t(C0),
    D = r.t(B0),
    O = r.t(D0),
    Q = r.t(G0);
  (m.add(
    n(
      o('oB|ogJaw', () => i(T(1, 16, 10), [0, -0.26, 0.13], null, [0.37, 0.2, 0.27])),
      r.t(d),
      { outline: T0 },
    ),
  ),
    m.add(
      n(
        o('oB|ogNose', () =>
          L([
            i(T(0.075, 10, 8), [0, -0.07, 0.4], null, [1.3, 0.85, 0.85]),
            ...[-1, 1].map((u) => i(T(0.045, 8, 6), [u * 0.065, -0.1, 0.39], null, [1, 0.8, 0.8])),
          ]),
        ),
        r.t(B),
        { outline: !1 },
      ),
    ),
    (h.eyes = J0(m, {
      x: 0.15,
      y: 0.03,
      w: 0.075,
      h: 0.07,
      roll: 0.18,
      glow: q0,
      pw: 0.028,
      ph: 0.032,
      py: -0.005,
    })),
    m.add(
      n(
        o('oB|ogBrowRidge', () =>
          L([-1, 1].map((u) => J(T(0.1, 10, 6), u * 0.15, 0.11, -0.035, u * 0.3, [1.35, 0.4, 0.55]))),
        ),
        r.t(B),
        { outline: !1 },
      ),
    ),
    m.add(
      n(
        R0(
          'ogBrows',
          [-1, 1].flatMap((u) => [
            [H0(u * 0.1, 0.12, -0.01), [u * 0.6, 0.7, 0.45], 0.2, 0.045, [u * 0.5, 0.5, -0.5]],
            [H0(u * 0.2, 0.13, -0.01), [u * 0.9, 0.6, 0.25], 0.22, 0.045, [u * 0.4, 0.5, -0.6]],
          ]),
        ),
        O,
        { outline: R },
      ),
    ));
  const n0 = new C();
  (n0.position.set(0, -0.225, 0.39),
    m.add(n0),
    n0.add(
      n(t === 2 ? T(1, 16, 8) : N0(1, 12), u0(dt), {
        outline: !1,
        pos: [0, 0, t === 2 ? 0 : 0.012],
        scale: [0.14, 0.055, t === 2 ? 0.025 : 1],
      }),
    ),
    n0.add(
      n(t === 2 ? t0(0.2, 0.026, 0.012) : At(0.2, 0.026), u0(rt), { outline: !1, pos: [0, 0.03, 0.022] }),
    ),
    m.add(
      n(
        o('oB|ogTusks', () =>
          L(
            [-1, 1].flatMap((u) =>
              Y0(
                [
                  [u * 0.13, -0.3, 0.35],
                  [u * 0.16, -0.21, 0.41],
                  [u * 0.19, -0.1, 0.42],
                  [u * 0.2, -0, 0.38],
                ],
                0.042,
                0.012,
                7,
              ),
            ),
          ),
        ),
        F,
        { outline: R },
      ),
    ),
    m.add(
      n(
        o('oB|ogHorns', () =>
          L(
            [-1, 1].flatMap((u) =>
              Y0(
                [
                  [u * 0.17, 0.24, 0.24],
                  [u * 0.27, 0.38, 0.29],
                  [u * 0.36, 0.5, 0.24],
                  [u * 0.38, 0.62, 0.12],
                ],
                0.075,
                0.02,
                8,
              ),
            ),
          ),
        ),
        F,
        { outline: R },
      ),
    ));
  const x = [],
    U = a ? 9 : t ? 7 : 5;
  for (let u = 0; u < U; u++) {
    const z = -S * 0.62 + (u / (U - 1)) * S * 1.24,
      K = Math.sin(z),
      P = Math.cos(z);
    x.push([
      [K * 0.3, 0.2 + (1 - Math.abs(K)) * 0.1, -P * 0.22 - 0.02],
      [K * 0.65, 1, -0.55 - P * 0.2],
      0.42 + (u % 2) * 0.12,
      0.1,
      [K * 0.2, 0.2, -0.9],
    ]);
  }
  for (let u = 0; u < (t ? 4 : 2); u++) {
    const z = -S * 0.4 + (u / ((t ? 4 : 2) - 1)) * S * 0.8,
      K = Math.sin(z);
    x.push([[K * 0.28, -0.02, -0.3], [K * 0.5, 0.2, -1], 0.36, 0.1, [0, 0.5, -0.4]]);
  }
  x.push([[0, 0.34, 0.1], [0, 1, 0.3], 0.3, 0.09, [0, 0.3, -0.8]]);
  for (const u of [-1, 1])
    x.push([[u * 0.36, -0.12, 0.1], [u * 0.8, -0.3, -0.15], 0.24, 0.07, [0, 0.8, -0.3]]);
  (m.add(n(R0('ogMane', x), O, { outline: T0 })),
    t &&
      m.add(
        n(
          R0(
            'ogManeIn',
            x
              .slice(0, U)
              .filter((u, z) => z % 2 === 0)
              .map(([u, z, K, P, e]) => [W0(u, [0, 0.02, 0.04]), z, K * 0.55, P * 0.6, e]),
          ),
          r.t(Rn),
          { outline: !1 },
        ),
      ),
    m.add(
      n(
        o('oB|ogEarrings', () =>
          L([-1, 1].map((u) => i(G(0.075, 0.018, 5, 14, 8), [u * 0.43, -0.17, -0.01], [0, S / 2, 0]))),
        ),
        D,
        { outline: R },
      ),
    ));
  const H = (u) => l0(u, g) * N;
  (X.add(n(pt('og', g), r.t(p), { outline: !1 })),
    X.add(
      n(
        o('oB|ogBelly', () => i(T(0.3, 16, 12), [0, 0.12, H(0.12) - 0.18], null, [1.15, 0.9, 0.85])),
        r.t(p),
        { outline: R },
      ),
    ),
    t &&
      X.add(
        n(
          o('oB|ogNavel', () => i(T(0.025, 6, 5), [0, 0.09, H(0.09) + 0.085], null, [1, 1.3, 0.5])),
          u0(1452138),
          { outline: !1 },
        ),
      ),
    X.add(
      n(
        o('oB|ogBelt', () =>
          i(G(l0(0.01, g) + 0.02, 0.05, 6, 26, 12), [0, 0.01, 0], [S / 2, 0, 0], [1, N, 1]),
        ),
        r.t(D0),
        { outline: R },
      ),
    ),
    X.add(
      n(
        o('oB|ogKnot', () =>
          L([
            i(T(0.07, 10, 8), [0.12 * g, 0, H(0) + 0.04], null, [1.2, 1, 0.8]),
            M0([0.12 * g, -0.03, H(0) + 0.05], [0.15 * g, -0.25, H(0) + 0.07], 0.03, 5, 0.022),
            M0([0.11 * g, -0.03, H(0) + 0.05], [0.07 * g, -0.22, H(0) + 0.08], 0.03, 5, 0.022),
          ]),
        ),
        r.t(D0),
        { outline: R },
      ),
    ),
    f.add(
      n(
        o('oB|ogStripes', () => {
          const u = 0.28 * g,
            z = 0.4 * g,
            K = 0.18,
            P = [],
            e = a ? 12 : t ? 9 : 6;
          for (let b = 0; b < e; b++) {
            const E = (b / e) * K0 + 0.2,
              v = 0.03,
              _ = -0.12 - (b % 2) * 0.025,
              $ = (r0, m0) => {
                const L0 = u + (z - u) * ((0.05 - r0) / K) + 0.01;
                return [Math.sin(E + m0) * L0, r0, Math.cos(E + m0) * L0 * N];
              };
            P.push(V0($(v, 0), $(_, 0.12), 0.05, 0.012, [Math.sin(E), 0, Math.cos(E)]));
          }
          return L(P);
        }),
        r.t(Pt),
        { outline: !1 },
      ),
    ));
  for (const u of [h.elR, h.elL])
    (u.add(
      n(
        o('oB|ogShell', () =>
          L([i(e0(0.21, 0.27, 0.3, 14), [0, -0.075, 0]), i(e0(0.27, 0.28, 0.05, 14), [0, -0.235, 0])]),
        ),
        Q,
        { outline: T0 },
      ),
    ),
      u.add(
        n(
          o('oB|ogBands', () =>
            L([
              i(G(0.215, 0.03, 4, 18, 10), [0, 0.06, 0], [S / 2, 0, 0]),
              i(G(0.275, 0.032, 4, 18, 10), [0, -0.2, 0], [S / 2, 0, 0]),
            ]),
          ),
          D,
          { outline: !1 },
        ),
      ),
      t &&
        u.add(
          n(
            o('oB|ogRivets', () =>
              L(
                Array.from({ length: a ? 8 : 5 }, (z, K) => {
                  const P = (K / (a ? 8 : 5)) * K0;
                  return i(
                    i0(0.03, 5, 1),
                    [Math.sin(P) * 0.245, -0.08, Math.cos(P) * 0.245],
                    [0, P, 0],
                    [1, 1, 0.6],
                  );
                }),
              ),
            ),
            D,
            { outline: !1 },
          ),
        ));
  for (const u of [h.handR, h.handL])
    (u.scale.setScalar(1.35),
      u.add(
        n(
          o('oB|ogKnuckle', () =>
            L([
              i(t0(0.22, 0.08, 0.15), [0, -0.09, 0.05], [0.3, 0, 0]),
              ...(t ? [-1.5, -0.5, 0.5, 1.5].map((z) => i(T(0.03, 6, 4), [z * 0.05, -0.12, 0.12])) : []),
            ]),
          ),
          r.t(Xn),
          { outline: R },
        ),
      ));
  for (const u of [h.kneeR, h.kneeL])
    u.add(
      n(
        o('oB|ogAnklet', () => i(G(0.13, 0.03, 4, 14, 8), [0, -0.08, 0], [S / 2, 0, 0])),
        D,
        { outline: !1 },
      ),
    );
  const V = new d0();
  (V.position.set(0, -0.16, 0.04), h.handR.add(V));
  const q = new d0();
  return (
    q.position.set(0, 0.26, 0.25),
    X.add(q),
    (h.anchors.weaponTip = V),
    (h.anchors.chest = q),
    U0(h, {
      styleObj: mn,
      radius: 1.25,
      runHz: 1.25,
      stride: 0.6,
      lean: 0.9,
      bob: 1.5,
      kMul: 0.9,
      deadLift: 0.42,
      pelvisY: 0.4,
      rest: Bn,
      opts: s,
      key: 'oniB_ogre',
      postAct(u, z, K) {
        u.act === 'cast' && Lt(z, Kt, Kt, 0, 1 - Z0(0.34, 0.46, K));
      },
    })
  );
}
const Yt = k({
    SRX: -2.6,
    SRZ: 0.9,
    ERX: -0.7,
    TY: -0.6,
    HY: 0.3,
    BX: 0.15,
    BY: -0.08,
    SLX: -0.5,
    SLZ: 0.6,
    ELX: -1.2,
    LRX: -0.45,
    LLX: 0.15,
    KR: 0.8,
    KL: 0.5,
  }),
  yt = k({
    SRX: -0.7,
    SRZ: -0.55,
    ERX: -0.05,
    TY: 0.75,
    HY: -0.45,
    BX: 0.45,
    BF: 0.3,
    BY: -0.13,
    SLX: -0.2,
    SLZ: 0.7,
    ELX: -1.2,
    LRX: -0.85,
    LLX: 0.45,
    KR: 1,
    KL: 0.35,
  }),
  En = {
    atk: [Yt, yt],
    atk2: [st(Yt), st(yt)],
    cast: k({
      BX: 0.4,
      BY: -0.14,
      HX: -0.45,
      SRX: -1.1,
      SLX: -1.1,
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
      k({
        SRX: -2.85,
        SLX: -2.85,
        SRZ: 0.4,
        SLZ: 0.4,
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
      k({
        SRX: -0.95,
        SLX: -0.95,
        SRZ: 0.15,
        SLZ: 0.15,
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
    spin: k({
      SRZ: 1.55,
      SLZ: 1.15,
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
    dash: k({
      BX: 0.8,
      BY: -0.15,
      BF: 0.25,
      HX: -0.75,
      TX: 0.1,
      SRX: 0.95,
      SLX: 0.95,
      SRZ: 0.35,
      SLZ: 0.35,
      ERX: -0.1,
      ELX: -0.1,
      LRX: -0.95,
      KR: 1.1,
      LLX: 0.75,
      KL: 0.45,
    }),
    hit: k({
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
  Mn = k({
    BX: 0.3,
    BY: -0.075,
    HX: -0.3,
    TX: 0.1,
    SRX: -0.95,
    SRZ: 0.45,
    ERX: -1,
    SLX: -0.5,
    SLZ: 0.7,
    ELX: -1.35,
    LRX: -0.65,
    LLX: 0.15,
    KR: 0.95,
    KL: 0.55,
    LRZ: 0.12,
    LLZ: 0.15,
  });
function Zn(s) {
  const t = j.LV,
    a = t === 2,
    d = 3586175,
    p = 7357640,
    B = 4926355,
    M = 2569359,
    Z = 12659231,
    g = 1.8,
    h = 0.95,
    r = j0({
      scale: g,
      tw: h,
      top: p,
      skirt: { color: p, bot: 0.4, len: 0.3, jag: 0.07 },
      legs: { thigh: B, shin: d, foot: d, thick: 0.95 },
      arms: { upper: d, shoulder: d, forearm: d, hand: d, cuff: B0, thick: 1 },
      face: { none: !0, skin: d },
    }),
    { M: X, torso: m, head: f, rig: F } = r,
    D = X.t(M),
    O = X.t(B0),
    Q = X.t(D0);
  ((r.eyes = J0(f, { x: 0.155, y: -0.02, w: 0.085, h: 0.062, roll: 0.3, glow: q0, pw: 0.016, ph: 0.05 })),
    f.add(
      n(
        o('oB|ndMarks', () =>
          L(
            [-1, 1]
              .flatMap((e) => [
                J(t0(0.13, 0.026, 0.012), e * 0.255, 0.02, 0.006, e * 0.55),
                J(t0(0.09, 0.022, 0.012), e * 0.25, -0.07, 0.006, -e * 0.25),
              ])
              .concat([J(i0(0.03, 4, 1), 0, 0.17, 0.004, S / 4, [1, 1.6, 0.4])]),
          ),
        ),
        O,
        { outline: !1 },
      ),
    ),
    f.add(
      n(
        o('oB|ndBrows', () =>
          L([-1, 1].map((e) => J(t0(0.1, 0.022, 0.012), e * 0.16, 0.08, 0.006, e * 0.42))),
        ),
        u0(1454111),
        { outline: !1 },
      ),
    ));
  const n0 = new C();
  (lt(n0, 0, -0.2, 0.002),
    f.add(n0),
    n0.add(
      n(t === 2 ? T(1, 12, 6) : N0(1, 10), u0(11736618), {
        outline: !1,
        pos: [0, 0, t === 2 ? 0 : 0.016],
        scale: [0.05, 0.022, t === 2 ? 0.02 : 1],
      }),
    ),
    t &&
      n0.add(
        n(
          o('oB|ndFangs', () =>
            L([-1, 1].map((e) => s0([e * 0.03, -0.005, 0.02], [0, -1, 0.1], 0.045, 0.012, 4))),
          ),
          u0(rt),
          { outline: !1 },
        ),
      ),
    f.add(
      n(
        o('oB|ndHair', () =>
          L([
            i(Dt(0.62, 0.438, 0.42), [0, 0, 0]),
            j.bang(-0.25, 0.15, 0.05, 0.22, 0.32, 0.3),
            j.bang(-0.1, 0.17, 0.048, 0.3, 0.15, 0.45),
            j.bang(0.08, 0.16, 0.048, 0.31, 0.15, 0.45),
            j.bang(0.24, 0.14, 0.05, 0.23, 0.32, 0.3),
            i(T(0.14, 14, 10), [0, 0.45, -0.14], null, [1, 0.9, 1]),
            i(T(0.09, 10, 8), [0, 0.55, -0.08], null, [1, 0.9, 1]),
          ]),
        ),
        D,
        { outline: T0 },
      ),
    ));
  const x = [],
    U = a ? 7 : t ? 5 : 4;
  for (let e = 0; e < U; e++) {
    const b = -S * 0.42 + (e / (U - 1)) * S * 0.84,
      E = Math.sin(b),
      v = Math.cos(b);
    x.push([
      [E * 0.3, 0.16 - Math.abs(E) * 0.12, -v * 0.26],
      [E * 0.28, -0.5 + (1 - Math.abs(E)) * 0.25, -1],
      0.52 + (e % 2) * 0.12,
      0.09,
      [E * 0.25, 0.9, -0.1],
    ]);
  }
  for (const e of [-1, 1])
    x.push([[e * 0.38, -0.02, 0.06], [e * 0.25, -1, -0.3], 0.42, 0.07, [e * 0.6, 0.6, -0.2]]);
  (f.add(n(R0('ndLocks', x), D, { outline: R })),
    f.add(
      n(
        o('oB|ndPin', () =>
          L([
            M0([-0.26, 0.5, -0.17], [0.26, 0.54, -0.13], 0.016, 5),
            i(i0(0.035, 6, 2), [0.27, 0.54, -0.13]),
          ]),
        ),
        O,
        { outline: !1 },
      ),
    ),
    f.add(
      n(
        o('oB|ndHorns', () =>
          L(
            [-1, 1].flatMap((e) =>
              Y0(
                [
                  [e * 0.2, 0.28, 0.18],
                  [e * 0.28, 0.4, 0.15],
                  [e * 0.33, 0.5, 0.06],
                  [e * 0.33, 0.56, -0.06],
                ],
                0.04,
                0.01,
                6,
              ),
            ),
          ),
        ),
        X.t(Z),
        { outline: R },
      ),
    ));
  const H = new C();
  (H.position.set(-0.26, 0.5, -0.16),
    f.add(H),
    H.add(n(Xt(0.05), X.t(it), { outline: R })),
    t && H.add(n(Vt(0.05), X.t(I0), { outline: !1 })));
  const V = tt(f, [0, 0.4, -0.27], a ? 4 : 3, [0.22, 0.22, 0.22], (e, b) => {
    e.add(n(Ft(`nd${b}`, 0.24, 0.085 - b * 0.012, 0.075 - b * 0.015, 0.7), D, { outline: R }));
  });
  (j.crossCollar(r, B0, 0.045),
    m.add(
      n(
        o('oB|ndSash', () =>
          i(G(l0(0.02, h) + 0.015, 0.04, 5, 22, 10), [0, 0.02, 0], [S / 2, 0, 0], [1, N, 1]),
        ),
        Q,
        { outline: R },
      ),
    ),
    F.add(
      n(
        o('oB|ndHem', () => i(G(0.4 * h, 0.02, 4, 22, 10), [0, 0.05 - 0.3, 0], [S / 2, 0, 0], [1, N, 1])),
        O,
        { outline: !1 },
      ),
    ),
    m.add(
      n(
        Gt(
          'oB|ndScarfBack',
          h,
          [
            [
              [S - 1.25, 0.44],
              [S - 0.6, 0.38],
              [S, 0.36],
              [S + 0.6, 0.38],
              [S + 1.25, 0.44],
            ],
          ],
          0.09,
        ),
        Q,
        { outline: R },
      ),
    ));
  for (const e of [r.shR, r.shL])
    e.add(
      n(
        o('oB|ndScarfArm', () => i(t0(0.1, 0.2, 0.016), [0, -0.08, -0.07], [0.25, 0, 0])),
        Q,
        { outline: R },
      ),
    );
  const q = [r.elR, r.elL].map((e) =>
      tt(e, [0, 0, -0.06], a ? 5 : 4, [0.19, 0.19, 0.19, 0.19], (b, E, v = a ? 5 : 4) => {
        if (
          (b.add(n(t0(0.1 - E * 0.008, 0.2, 0.016), Q, { pos: [0, -0.095, 0], outline: t ? R : !1 })),
          E === v - 1 && t)
        ) {
          const _ = new C();
          (_.position.set(0, -0.19, 0), b.add(_), _.add(n(Xt(0.035), X.t(it), { outline: !1 })));
        }
      }),
    ),
    u = o('oB|ndNeedles', () =>
      L(
        [-1, 0, 1].map((e) =>
          M0([e * 0.035, -0.02, 0.03], [e * 0.11, -0.6, 0.13 - Math.abs(e) * 0.03], 0.013, 4, 0.004),
        ),
      ),
    ),
    z = o('oB|ndNeedleEyes', () => L([-1, 0, 1].map((e) => i(i0(0.022, 5, 1), [e * 0.035, -0.02, 0.03])))),
    K = [],
    P = [];
  for (const e of [r.handR, r.handL]) {
    (e.add(n(u, X.t(G0), { outline: R })), e.add(n(z, O, { outline: !1 })));
    const b = new d0();
    (b.position.set(0, -0.6, 0.12),
      e.add(b),
      K.push(b),
      P.push(
        tt(e, [0, -0.03, 0], 3, [0.17, 0.17], (E) => {
          E.add(
            n(
              o('oB|ndThread', () => M0([0, 0, 0], [0, -0.17, 0], 0.008, 4)),
              O,
              { outline: !1 },
            ),
          );
        }),
      ));
  }
  ((r.anchors.weaponTip = K[0]), (r.anchors.needleR = K[0]), (r.anchors.needleL = K[1]));
  for (const e of [r.kneeR, r.kneeL])
    (e.add(
      n(
        o('oB|ndAnklet', () => i(G(0.07, 0.016, 4, 12, 7), [0, -0.09, 0], [S / 2, 0, 0])),
        O,
        { outline: !1 },
      ),
    ),
      e.add(
        n(
          o('oB|ndToe', () => s0([0, -0.14, 0.08], [0, 0.25, 1], 0.12, 0.05, 5)),
          X.t(d),
          { outline: !1 },
        ),
      ));
  return (
    r.sec.push((e) => {
      const b = e.time + e.seed,
        E = gt(e),
        v = e.act === 'spin' ? w0(e, 'spin', 0.1, 0.9) : 0;
      nt(
        V,
        r.spinG,
        0.85,
        0.3 + E * 1.1 + Math.sin(b * 9) * 0.08 * E + v * 0.5,
        Math.sin(b * 1.2) * 0.12 + v * 0.5,
        0.05,
        e,
        0,
        1 + E,
      );
      for (let _ = 0; _ < 2; _++)
        (nt(
          q[_],
          r.spinG,
          0.8,
          0.18 + E * 1.25 + Math.sin(b * 10 + _) * 0.12 * E + v * 0.3,
          (_ ? 0.12 : -0.12) * (1 + v * 4),
          0.12,
          e,
          _ * 1.3,
          1 + 1.5 * E,
        ),
          nt(P[_], r.spinG, 0.9, 0.15 + E * 1.1 + v * 0.6, (_ ? 0.2 : -0.2) * v, 0.08, e, _ * 2.1, 1 + E));
    }),
    U0(r, {
      styleObj: En,
      radius: 0.85,
      holdR: !0,
      holdL: !0,
      runHz: 1.9,
      stride: 1,
      lean: 1.6,
      bob: 1.1,
      kMul: 1.4,
      deadLift: 0.3,
      rest: Mn,
      opts: s,
      key: 'oniB_needle',
      runPose: k({ SRX: 0.95, SLX: 0.95, SRZ: 0.3, SLZ: 0.3, ERX: -0.25, ELX: -0.25, BX: 0.5, HX: -0.35 }),
      postAct(e, b, E) {
        if (e.act === 'cast') {
          const v = 1 - Z0(0.22, 0.4, E);
          ((b[h0.SRZ] += (-0.45 - b[h0.SRZ]) * v),
            (b[h0.SLZ] += (-0.45 - b[h0.SLZ]) * v),
            (b[h0.SRX] += (-1.6 - b[h0.SRX]) * v),
            (b[h0.SLX] += (-1.6 - b[h0.SLX]) * v),
            (b[h0.ERX] += (-0.9 - b[h0.ERX]) * v),
            (b[h0.ELX] += (-0.9 - b[h0.ELX]) * v));
        }
      },
    })
  );
}
const kn = {
    atk: [Mt, Zt],
    atk2: [st(Mt), st(Zt)],
    cast: k({
      SRX: -1.55,
      SLX: -1.55,
      SRZ: -0.12,
      SLZ: -0.12,
      ERX: -0.05,
      ELX: -0.05,
      BX: 0.2,
      BF: 0.12,
      BY: -0.13,
      HX: -0.12,
      TX: 0.04,
      LRZ: 0.45,
      LLZ: 0.45,
      LRX: -0.3,
      LLX: -0.3,
      KR: 0.8,
      KL: 0.8,
    }),
    castUp: [
      k({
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
      k({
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
        LRZ: 0.42,
        LLZ: 0.42,
      }),
    ],
    spin: k({
      SRZ: 1.45,
      SLZ: 1.45,
      SRX: 0,
      SLX: 0,
      ERX: -0.05,
      ELX: -0.05,
      BX: 0.06,
      LRZ: 0.28,
      LLZ: 0.28,
      KR: 0.35,
      KL: 0.35,
    }),
    dash: k({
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
    hit: k({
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
  wn = k({
    BX: 0.06,
    BY: -0.05,
    HX: 0.04,
    SRX: -0.4,
    SRZ: 0.42,
    ERX: -0.7,
    SLX: -0.4,
    SLZ: 0.42,
    ELX: -0.7,
    LRZ: 0.28,
    LLZ: 0.28,
    KR: 0.38,
    KL: 0.38,
    LRX: -0.15,
    LLX: -0.15,
  }),
  S0 = 0.56,
  et = 1.08,
  ot = [
    [0, 0.07],
    [S0 * 0.84, 0.03],
    [S0, 0],
    [S0 * 1.02, 0.05],
    [S0 * 0.9, 0.16],
    [S0 * 0.84, 0.45],
    [S0 * 0.8, 0.75],
    [S0 * 0.7, 0.88],
    [S0 * 0.42, 0.96],
    [0, et],
  ],
  ut = (s) => {
    for (let t = 2; t < ot.length - 1; t++) {
      const [a, d] = ot[t],
        [p, B] = ot[t + 1];
      if (s <= B) return a + (p - a) * Math.max(0, (s - d) / (B - d));
    }
    return 0;
  };
function Tn(s) {
  const t = j.LV,
    a = t === 2,
    d = 15525593,
    p = 16776178,
    B = 13024168,
    M = 13777707,
    Z = 2.05,
    g = 1.62,
    h = j0({
      scale: Z,
      tw: g,
      top: d,
      skirt: { color: M, bot: 0.45, len: 0.2, jag: 0 },
      legs: { thigh: M, shin: d, foot: d, thick: 1.6 },
      arms: { upper: d, shoulder: d, forearm: d, hand: d, cuff: B0, thick: 1.8, wide: !0 },
      face: { none: !0, skin: d },
    }),
    { M: r, torso: X, head: m, rig: f } = h,
    F = r.t(B0),
    D = r.t(D0),
    O = r.t(C0);
  ((h.eyes = J0(m, { x: 0.15, y: 0.02, w: 0.072, h: 0.07, roll: 0.15, glow: q0, pw: 0.026, ph: 0.03 })),
    m.add(
      n(
        o('oB|beBrow', () =>
          L([-1, 1].map((e) => J(T(0.1, 10, 6), e * 0.15, 0.1, -0.035, e * 0.3, [1.35, 0.42, 0.55]))),
        ),
        r.t(B),
        { outline: !1 },
      ),
    ),
    m.add(
      n(
        o('oB|beNose', () => i(T(0.07, 10, 8), [0, -0.07, 0.4], null, [1.3, 0.85, 0.85])),
        r.t(B),
        { outline: !1 },
      ),
    ),
    It(m, 'be', { y: -0.2, w: 0.12, h: 0.06, fangs: 0 }),
    m.add(
      n(
        o('oB|beTusks', () =>
          L(
            [-1, 1].flatMap((e) =>
              Y0(
                [
                  [e * 0.1, -0.27, 0.34],
                  [e * 0.12, -0.2, 0.39],
                  [e * 0.13, -0.12, 0.39],
                ],
                0.03,
                0.01,
                6,
              ),
            ),
          ),
        ),
        O,
        { outline: R },
      ),
    ),
    m.add(
      n(
        R0(
          'beBrows',
          [-1, 1].flatMap((e) => [
            [H0(e * 0.1, 0.13, -0.01), [e * 0.55, 0.75, 0.45], 0.2, 0.045, [e * 0.5, 0.5, -0.5]],
            [H0(e * 0.21, 0.12, -0.01), [e * 0.9, 0.5, 0.25], 0.22, 0.045, [e * 0.4, 0.5, -0.6]],
          ]),
        ),
        D,
        { outline: R },
      ),
    ));
  const Q = [],
    n0 = a ? 7 : t ? 5 : 4;
  for (let e = 0; e < n0; e++) {
    const b = -0.95 + (e / (n0 - 1)) * 1.9,
      E = Math.sin(b);
    Q.push([
      [E * 0.34, -0.2 - (1 - Math.abs(E)) * 0.1, Math.cos(b) * 0.26],
      [E * 0.9, -1, 0.35],
      0.3 + (1 - Math.abs(E)) * 0.12,
      0.075,
      [E * 0.6, 0.6, 0.2],
    ]);
  }
  (m.add(n(R0('beBeard', Q), D, { outline: R })),
    m.add(
      n(
        o('oB|beHorns', () =>
          L(
            [-1, 1].flatMap((e) =>
              Y0(
                [
                  [e * 0.24, 0.26, 0.1],
                  [e * 0.42, 0.42, 0],
                  [e * 0.58, 0.52, -0.2],
                  [e * 0.62, 0.7, -0.38],
                  [e * 0.56, 0.86, -0.46],
                ],
                0.085,
                0.02,
                8,
              ),
            ),
          ),
        ),
        O,
        { outline: R },
      ),
    ),
    t &&
      m.add(
        n(
          o('oB|beHornRings', () =>
            L(
              [-1, 1].map((e) =>
                i(G(0.075, 0.022, 4, 12, 7), [e * 0.33, 0.34, 0.05], [0.3, e * 0.8, e * 0.6]),
              ),
            ),
          ),
          F,
          { outline: !1 },
        ),
      ),
    m.add(
      n(
        o('oB|beEarrings', () =>
          L([-1, 1].map((e) => i(G(0.07, 0.018, 5, 14, 8), [e * 0.43, -0.16, -0.01], [0, S / 2, 0]))),
        ),
        F,
        { outline: R },
      ),
    ));
  const x = (e) => l0(e, g) * N;
  (X.add(n(pt('be', g), r.t(p), { outline: !1 })),
    X.add(
      n(
        o('oB|beBelly', () => i(T(0.26, 16, 12), [0, 0.1, x(0.1) - 0.16], null, [1.1, 0.85, 0.8])),
        r.t(p),
        { outline: R },
      ),
    ),
    X.add(
      n(
        Gt(
          'oB|beRopes',
          g,
          [
            [
              [1, 0.47],
              [0.45, 0.33],
              [-0.3, 0.16],
              [-0.85, 0.03],
            ],
            [
              [-1, 0.47],
              [-0.45, 0.33],
              [0.3, 0.16],
              [0.85, 0.03],
            ],
            [
              [S - 0.9, 0.47],
              [S - 0.4, 0.35],
              [S, 0.3],
              [S + 0.4, 0.35],
              [S + 0.9, 0.47],
            ],
          ],
          0.075,
        ),
        D,
        { outline: R },
      ),
    ),
    X.add(
      n(
        o('oB|beBelt', () =>
          i(G(l0(0.01, g) + 0.02, 0.045, 5, 24, 11), [0, 0.01, 0], [S / 2, 0, 0], [1, N, 1]),
        ),
        F,
        { outline: R },
      ),
    ));
  const U = x(0.245) + 0.035;
  X.add(
    n(
      o('oB|beKnot', () => i(T(0.06, 10, 8), [0, 0.245, U], null, [1.3, 1, 0.8])),
      D,
      { outline: R },
    ),
  );
  const H = new C();
  (H.position.set(0, 0.22, U + 0.02),
    X.add(H),
    H.add(n(Xt(0.06), r.t(it), { outline: R })),
    t && H.add(n(Vt(0.06), r.t(I0), { outline: !1 })));
  const V = a0(new C()),
    q = -(x(0.2) + S0 * 0.86);
  (V.position.set(0, -0.14, q),
    (V.rotation.x = 0.1),
    X.add(V),
    V.add(
      n(
        o('oB|beBell', () => at(ot, A0(22, 9, 14))),
        r.t(it),
        { outline: T0 },
      ),
    ),
    V.add(
      n(
        o('oB|beBellRim', () => i(G(S0 * 1.01, 0.04, 5, 26, 12), [0, 0.03, 0], [S / 2, 0, 0])),
        r.t(I0),
        { outline: R },
      ),
    ),
    V.add(
      n(
        o('oB|beBellBands', () =>
          L([0.46, 0.8].map((e) => i(G(ut(e) + 0.004, 0.022, 4, 24, 11), [0, e, 0], [S / 2, 0, 0]))),
        ),
        r.t(pn),
        { outline: !1 },
      ),
    ),
    V.add(
      n(
        o('oB|beBellStuds', () => {
          const e = [],
            b = a ? [0.58, 0.69] : [0.63],
            E = a ? 12 : t ? 9 : 6;
          for (const v of b)
            for (let _ = 0; _ < E; _++) {
              const $ = (_ / E) * K0 + (v > 0.6 ? S / E : 0),
                r0 = ut(v);
              e.push(
                i(a ? T(0.035, 6, 4) : i0(0.038, t ? 5 : 4, 1), [Math.sin($) * r0, v, Math.cos($) * r0]),
              );
            }
          return L(e);
        }),
        r.t(I0),
        { outline: !1 },
      ),
    ),
    V.add(
      n(
        o('oB|beBellLoop', () =>
          L([
            i(G(0.13, 0.04, 6, 16, 10), [0, et + 0.1, 0], [0, S / 2, 0]),
            i(e0(0.1, 0.16, 0.06, 10), [0, et, 0]),
          ]),
        ),
        r.t(I0),
        { outline: R },
      ),
    ),
    V.add(
      n(
        o('oB|beCrack', () => {
          const e = [
              [0.15, 0.02],
              [0.05, 0.22],
              [0.2, 0.4],
              [0.02, 0.6],
              [0.14, 0.78],
            ].map(([E, v]) => {
              const _ = S + E,
                $ = ut(v) + 0.012;
              return [Math.sin(_) * $, v, Math.cos(_) * $];
            }),
            b = [];
          for (let E = 0; E < e.length - 1; E++)
            b.push(V0(e[E], e[E + 1], 0.04, 0.02, [e[E][0], 0, e[E][2]]));
          return L(b);
        }),
        z0(1.7, 0.75, 0.15),
        { outline: !1 },
      ),
    ));
  const u = new d0();
  (u.position.set(0, et * 0.5, 0), V.add(u), (h.anchors.bell = u));
  const z = o('oB|bePalm', () =>
    L([
      i(T(0.14, 12, 8), [0, -0.12, 0], null, [0.5, 1.15, 1]),
      i($t(0.042, 0.08, 6), [0, -0.06, 0.13], [0.9, 0, 0]),
    ]),
  );
  for (const e of [h.handR, h.handL]) e.add(n(z, r.t(p), { outline: R }));
  for (const e of [h.elR, h.elL])
    t &&
      e.add(
        n(
          o('oB|beBracelet', () => i(G(0.165, 0.03, 4, 16, 9), [0, -0.02, 0], [S / 2, 0, 0])),
          F,
          { outline: !1 },
        ),
      );
  for (const e of [h.kneeR, h.kneeL])
    e.add(
      n(
        o('oB|beAnklet', () => i(G(0.12, 0.028, 4, 14, 8), [0, -0.08, 0], [S / 2, 0, 0])),
        F,
        { outline: !1 },
      ),
    );
  h.joints = [h.handR, h.handL];
  const K = new d0();
  (K.position.set(0, -0.26, 0), h.handR.add(K));
  const P = new d0();
  return (
    P.position.set(0, 0.26, 0.24),
    X.add(P),
    (h.anchors.weaponTip = K),
    (h.anchors.chest = P),
    h.sec.push((e) => {
      const b = e.time + e.seed,
        E = e.run;
      Ot(e, h.handR, h.handL, 0.35);
      const v = e.base === 'run' ? Math.abs(Math.sin(e.runPh)) : 0;
      V.rotation.set(
        0.1 + Math.sin(b * 1.3) * 0.015 + E * (0.12 + v * 0.06) - e.P[h0.TX] * 0.3,
        0,
        Math.sin(b * 0.9) * 0.02 + w0(e, 'spin', 0.1, 0.9) * 0.18,
      );
    }),
    U0(h, {
      styleObj: kn,
      radius: 1.2,
      runHz: 1,
      stride: 0.5,
      lean: 0.6,
      bob: 1.6,
      kMul: 0.75,
      deadLift: 0.4,
      rest: wn,
      opts: s,
      key: 'oniB_bell',
      deadAxis: 'z',
      deadRot: 1.3,
    })
  );
}
const Hn = {
    atk: [k({ WR: -0.3 }, ln), dn],
    atk2: [rn, cn],
    cast: k({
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
    castUp: [hn, un],
    spin: k({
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
    dash: k({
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
    hit: sn,
  },
  Kn = k({
    SRX: -0.3,
    SRZ: 0.3,
    ERX: -0.65,
    WR: 0.08,
    SLX: -0.1,
    SLZ: 0.4,
    ELX: -0.9,
    BX: 0.03,
    LRZ: 0.14,
    LLZ: 0.14,
    LRX: -0.06,
    LLX: 0.04,
  });
function Yn(s) {
  const t = j.LV,
    a = t === 2,
    d = 7693286,
    p = 3103696,
    B = 2113433,
    M = 13642810,
    Z = 9377318,
    g = 3109608,
    h = 15922426,
    r = 1.72,
    X = 1.4,
    m = j0({
      scale: r,
      tw: X,
      top: p,
      skirt: { color: p, bot: 0.4, len: 0.34, jag: 0.05 },
      legs: { thigh: B, shin: M, foot: Pt, sole: 920336, thick: 1.2 },
      arms: { upper: d, shoulder: d, forearm: M, hand: Z, cuff: B0, thick: 1.25 },
      face: { none: !0, skin: d },
    }),
    { M: f, torso: F, head: D, rig: O } = m,
    Q = f.t(M),
    n0 = f.t(Z),
    x = f.t(B0),
    U = f.t(C0);
  ((m.eyes = J0(D, { x: 0.155, y: -0.01, w: 0.08, h: 0.06, roll: 0.3, glow: q0, pw: 0.018, ph: 0.048 })),
    t &&
      D.add(
        n(
          o('oB|gnMarks', () =>
            L(
              [-1, 1].flatMap((l) => [
                J(t0(0.12, 0.024, 0.012), l * 0.17, 0.085, 0.006, l * 0.45),
                J(t0(0.1, 0.022, 0.012), l * 0.26, -0.08, 0.006, -l * 0.6),
              ]),
            ),
          ),
          f.t(D0),
          { outline: !1 },
        ),
      ),
    It(D, 'gn', { y: -0.2, w: 0.08, h: 0.035, fangs: 0.05 }));
  const H = a0(new C());
  (D.add(H),
    H.add(
      n(
        o('oB|gnHelm', () =>
          at(
            a
              ? [
                  [0.485, 0.1],
                  [0.485, 0.18],
                  [0.46, 0.28],
                  [0.4, 0.37],
                  [0.3, 0.46],
                  [0.17, 0.52],
                  [0.06, 0.55],
                  [0, 0.56],
                ]
              : [
                  [0.485, 0.1],
                  [0.485, 0.18],
                  [0.44, 0.32],
                  [0.32, 0.45],
                  [0.15, 0.53],
                  [0, 0.56],
                ],
            A0(18, 7, 11),
          ).scale(1, 1, $0),
        ),
        Q,
        { outline: T0 },
      ),
    ),
    H.add(
      n(
        o('oB|gnHelmBrim', () =>
          L([
            i(G(0.49, 0.03, 4, 26, 12), [0, 0.15, 0], [S / 2, 0, 0], [1, $0, 1]),
            i(t0(0.06, 0.3, 0.05), [0, 0.36, 0.36], [-0.8, 0, 0]),
          ]),
        ),
        x,
        { outline: R },
      ),
    ),
    H.add(
      n(
        o('oB|gnHelmHorns', () =>
          L(
            [-1, 1].flatMap((l) =>
              Y0(
                [
                  [l * 0.42, 0.24, 0.06],
                  [l * 0.62, 0.3, -0.02],
                  [l * 0.76, 0.46, -0.14],
                  [l * 0.76, 0.66, -0.3],
                  [l * 0.66, 0.8, -0.42],
                ].filter((Y, A) => a || A !== 2),
                0.07,
                0.016,
                a ? 7 : 6,
              ),
            ),
          ),
        ),
        x,
        { outline: R },
      ),
    ),
    H.add(
      n(
        o('oB|gnHelmSpike', () =>
          L([i(e0(0.04, 0.06, 0.1, 8), [0, 0.6, 0]), ...(a ? [i(T(0.06, 8, 6), [0, 0.67, 0])] : [])]),
        ),
        x,
        { outline: R },
      ),
    ));
  const V = a0(new C());
  (V.position.set(0, 0.7, 0),
    H.add(V),
    V.add(n(Ht('gn', a ? 8 : 6, 0.4, 0.065, 0.45), Q, { outline: R })),
    H.add(
      n(
        o('oB|gnMask', () =>
          i(tn(0.462, 16, 10, S * 0.1, S * 0.8, S * 0.36, S * 0.5, 7, 4, 9, 5), [0, 0, 0.004], null, [
            1,
            Ln,
            $0,
          ]),
        ),
        x,
        { outline: R },
      ),
    ),
    H.add(
      n(
        o('oB|gnMaskRelief', () =>
          L([
            ...[-1, 1].map((l) => J(t0(0.17, 0.05, 0.05), l * 0.13, 0.085, 0.035, -l * 0.42)),
            J(T(0.06, 8, 6), 0, -0.075, 0.045, 0, [1.4, 0.85, 0.9]),
            ...(a ? [-1, 1].map((l) => J(T(0.05, 6, 5), l * 0.24, -0.1, 0.03, 0, [1.3, 0.8, 0.6])) : []),
          ]),
        ),
        f.t(fn),
        { outline: !1 },
      ),
    ),
    t &&
      H.add(
        n(
          o('oB|gnMaskEyeHoles', () =>
            L(
              [-1, 1].map((l) =>
                J(t === 2 ? T(1, 10, 6) : i0(1, 6, 1), l * 0.15, 0.015, 0.035, -l * 0.32, [0.09, 0.05, 0.02]),
              ),
            ),
          ),
          u0(1705478),
          { outline: !1 },
        ),
      ),
    H.add(
      n(
        o('oB|gnMaskEyes', () =>
          L(
            [-1, 1].map((l) =>
              J(t === 2 ? T(1, 10, 6) : i0(1, 6, 1), l * 0.15, 0.012, 0.048, -l * 0.32, [0.06, 0.03, 0.02]),
            ),
          ),
        ),
        z0(...gn),
        { outline: !1 },
      ),
    ),
    H.add(
      n(
        o('oB|gnMaskMouth', () =>
          L([J(t === 2 ? T(1, 14, 6) : i0(1, 8, 1), 0, -0.2, 0.03, 0, [0.16, 0.06, 0.02])]),
        ),
        u0(dt),
        { outline: !1 },
      ),
    ),
    H.add(
      n(
        o('oB|gnMaskTeeth', () =>
          L([
            J(t0(0.22, 0.03, 0.02), 0, -0.165, 0.05),
            ...[-1, 1].flatMap((l) => [
              s0(H0(l * 0.09, -0.18, 0.06), [0, -1, 0.25], 0.1, 0.024, 4),
              s0(H0(l * 0.13, -0.25, 0.05), [l * 0.15, 1, 0.3], 0.11, 0.024, 4),
            ]),
          ]),
        ),
        U,
        { outline: !1 },
      ),
    ),
    H.add(
      n(
        o('oB|gnNeckGuard', () => {
          const l = at(
            [
              [0.52, -0.3],
              [0.5, -0.12],
              [0.486, 0.13],
            ],
            A0(16, 4, 9),
            1,
            K0 - 2,
          );
          return (l.scale(1, 1, $0), l.computeVertexNormals(), l);
        }),
        f.t(M, { side: ht }),
        { outline: R },
      ),
    ));
  const q = a0(new C());
  (D.add(q),
    q.add(
      n(
        o('oB|gnHairCap', () =>
          L([
            i(Dt(0.4, 0.45, 0.52), [0, 0, 0]),
            j.bang(-0.22, 0.2, 0.065, 0.24, 0.3, 0.35),
            j.bang(-0.06, 0.22, 0.06, 0.3, 0.1, 0.45),
            j.bang(0.12, 0.2, 0.062, 0.29, 0.2, 0.42),
            j.bang(0.26, 0.17, 0.065, 0.22, 0.32, 0.3),
            ...[-1, 1].map((l) => s0([l * 0.37, 0.08, 0.1], [l * 0.3, -1, 0.05], 0.55, 0.08, 6)),
          ]),
        ),
        f.t(h),
        { outline: T0 },
      ),
    ),
    q.add(
      n(
        o('oB|gnOwnHorns', () =>
          L(
            [-1, 1].flatMap((l) =>
              Y0(
                [
                  [l * 0.15, 0.28, 0.22],
                  [l * 0.2, 0.42, 0.24],
                  [l * 0.22, 0.54, 0.16],
                ],
                0.045,
                0.012,
                6,
              ),
            ),
          ),
        ),
        U,
        { outline: R },
      ),
    ));
  const u = a ? 5 : 3;
  q.add(
    n(
      R0(
        'gnLocks',
        Array.from({ length: u }, (l, Y) => {
          const A = Y / (u - 1) - 0.5,
            I = Math.sin(A * 2.2);
          return [
            [I * 0.32, 0.18 - Math.abs(I) * 0.1, -0.24],
            [I * 0.5, -0.1, -1],
            0.4,
            0.085,
            [I * 0.3, 0.7, -0.1],
          ];
        }),
      ),
      f.t(h),
      { outline: R },
    ),
  );
  const z = tt(q, [0, 0.1, -0.33], a ? 3 : 2, [0.26, 0.26], (l, Y) => {
    l.add(n(Ft(`gn${Y}`, 0.28, 0.3 - Y * 0.05, 0.25 - Y * 0.08, 0.42), f.t(h), { outline: R }));
  });
  (j.crossCollar(m, B0, 0.05),
    F.add(
      n(
        o('oB|gnSash', () =>
          L([
            i(G(l0(0.03, X) + 0.015, 0.045, 4, 20, 9), [0, 0.03, 0], [S / 2, 0, 0], [1, N, 1]),
            i(t0(0.07, 0.3, 0.02), [-0.1 * X, -0.12, l0(0.03, X) * N + 0.03], [0.05, 0, 0.1]),
            i(t0(0.06, 0.24, 0.02), [-0.04 * X, -0.1, l0(0.03, X) * N + 0.035], [0.05, 0, -0.08]),
          ]),
        ),
        Q,
        { outline: R },
      ),
    ));
  const K = a0(new C());
  (F.add(K),
    K.add(
      n(
        o('oB|gnCuirass', () => {
          const l = new Ct(
            [
              [0.29, 0.02],
              [0.295, 0.12],
              [0.282, 0.24],
              [0.262, 0.34],
              [0.225, 0.42],
              [0.17, 0.47],
            ].map(([Y, A]) => new Wt(Y * X + 0.02, A)),
            A0(18, 7, 10),
          );
          return (l.deleteAttribute('uv'), i(l, null, null, [1, 1, N]));
        }),
        Q,
        { outline: R },
      ),
    ),
    K.add(
      n(
        o('oB|gnCuirassRims', () =>
          L(
            (t ? [0.03, 0.46] : [0.03])
              .map((l, Y) =>
                i(
                  G(Y ? 0.18 * X + 0.02 : 0.29 * X + 0.025, 0.026, 4, 20, 9),
                  [0, l, 0],
                  [S / 2, 0, 0],
                  [1, N, 1],
                ),
              )
              .concat(
                a ? [i(G(0.288 * X + 0.024, 0.014, 3, 24, 10), [0, 0.2, 0], [S / 2, 0, 0], [1, N, 1])] : [],
              ),
          ),
        ),
        x,
        { outline: !1 },
      ),
    ));
  const P = l0(0.27, X) * N + 0.035;
  (K.add(
    n(
      o('oB|gnMirror', () =>
        L([
          i(e0(0.12, 0.12, 0.03, 12), [0, 0.27, P], [S / 2, 0, 0]),
          ...(t ? [i(G(0.12, 0.02, 4, 14, 8), [0, 0.27, P + 0.015])] : []),
        ]),
      ),
      x,
      { outline: R },
    ),
  ),
    K.add(n(i0(0.045, 6, 2), f.t(g), { pos: [0, 0.27, P + 0.025], scale: [1, 1, 0.5], outline: !1 })));
  const e = l0(0.02, X) * N + 0.05;
  K.add(
    n(
      o('oB|gnBuckle', () =>
        L([
          i(T(0.085, 12, 8), [0, 0.03, e], null, [1.2, 1, 0.55]),
          ...[-1, 1].map((l) => s0([l * 0.05, -0.02, e + 0.02], [l * 0.2, -1, 0.3], 0.07, 0.016, 4)),
        ]),
      ),
      x,
      { outline: R },
    ),
  );
  const b = [],
    E = [
      [-0.17, -1],
      [-0.06, -0.42],
      [0.06, 0.42],
      [0.17, 1],
    ],
    v = -(l0(0.3, X) * N + 0.05);
  K.add(
    n(
      o('oB|gnFlagBox', () => i(t0(0.34, 0.12, 0.08), [0, 0.3, v - 0.02])),
      n0,
      { outline: R },
    ),
  );
  const _ = 1.35,
    $ = 0.32;
  for (const [l, Y] of E) {
    const A = new C();
    (A.position.set(l, 0.3, v - 0.03),
      A.rotation.set(-0.22, 0, -Y * 0.55),
      K.add(A),
      A.add(
        n(
          o('oB|gnPole', () => L([i(e0(0.018, 0.022, _, 6), [0, _ / 2, 0])])),
          x,
          { outline: R },
        ),
      ),
      A.add(
        n(
          o('oB|gnFinial', () =>
            L([s0([0, _, 0], [0, 1, 0], 0.12, 0.035, 5), i(i0(0.04, 6, 1), [0, _ - 0.02, 0])]),
          ),
          x,
          { outline: !1 },
        ),
      ));
    const I = a0(new C());
    (I.position.set(0, _ - 0.04, 0),
      I.scale.set(Math.sign(l) || 1, 1, 1),
      A.add(I),
      b.push(I),
      I.add(
        n(
          o('oB|gnFlag', () => {
            const c = new Et();
            (c.moveTo(0, 0), c.lineTo($, -0.72 * 0.18), c.lineTo(0, -0.72), c.lineTo(0, 0));
            const y = new jt(c);
            return (y.deleteAttribute('uv'), y);
          }),
          f.t(g, { side: ht }),
          { outline: R },
        ),
      ),
      t &&
        I.add(
          n(
            o('oB|gnFlagEdge', () =>
              L([
                V0([$, -0.72 * 0.18, 0], [0.01, -0.72, 0], 0.04, 0.012, [0, 0, 1]),
                V0([0.01, 0, 0], [$, -0.72 * 0.18, 0], 0.035, 0.012, [0, 0, 1]),
              ]),
            ),
            f.t(kt),
            { outline: !1 },
          ),
        ),
      t &&
        I.add(
          n(
            o('oB|gnFlagMark', () =>
              i(t === 2 ? T(0.05, 10, 6) : i0(0.05, 6, 1), [$ * 0.32, -0.72 * 0.38, 0], null, [1, 1, 0.35]),
            ),
            f.t(kt),
            { outline: !1 },
          ),
        ));
  }
  const r0 = a0(new C());
  (O.add(r0),
    r0.add(
      n(
        o('oB|gnTassets', () => en(0.3 * X, 0.45 * X, 0.21, 0).clone()),
        f.t(M, { side: ht }),
        { outline: R, pos: [0, 0.03, 0], scale: [1, 1, N] },
      ),
    ),
    r0.add(
      n(
        o('oB|gnTassetRims', () =>
          L([
            i(G(0.45 * X, 0.022, 4, 20, 10), [0, 0.03 - 0.21, 0], [S / 2, 0, 0], [1, N, 1]),
            ...(a
              ? [0, 1, 2, 3, 4, 5].map((l) => {
                  const Y = (l / 6) * K0,
                    A = 0.3 * X + 0.006,
                    I = 0.45 * X + 0.006;
                  return V0(
                    [Math.sin(Y) * A, 0.02, Math.cos(Y) * A * N],
                    [Math.sin(Y) * I, -0.18, Math.cos(Y) * I * N],
                    0.03,
                    0.012,
                    [Math.sin(Y), 0, Math.cos(Y)],
                  );
                })
              : []),
          ]),
        ),
        x,
        { outline: !1 },
      ),
    ));
  const m0 = [];
  for (const [l, Y] of [
    [m.shR, -1],
    [m.shL, 1],
  ]) {
    const A = a0(new C());
    (l.add(A),
      m0.push(A),
      A.add(
        n(an(), Q, { pos: [Y * 0.03, 0.01, 0], rot: [0, 0, -Y * 0.4], scale: [1.6, 1.4, 1.5], outline: R }),
      ),
      t &&
        A.add(
          n(
            o('oB|gnPadRim', () => i(G(0.15, 0.018, 4, 16, 8), [0, 0, 0], [S / 2, 0, 0])),
            x,
            { pos: [Y * 0.03, 0, 0], rot: [0, 0, -Y * 0.4], scale: [1.6, 1.4, 1.5], outline: !1 },
          ),
        ),
      a &&
        A.add(
          n(
            o('oB|gnPadStuds', () => L([0, 1, 2].map((I) => i(T(0.03, 6, 4), [0, 0.165, -0.08 + I * 0.08])))),
            x,
            { pos: [Y * 0.03, 0, 0], rot: [0, 0, -Y * 0.4], scale: [1.6, 1.4, 1.5], outline: !1 },
          ),
        ));
  }
  let L0 = !0,
    p0 = 1;
  m.preBake = () => {
    for (const l of [H, K, r0, ...m0]) l.scale.setScalar(1);
    q.scale.setScalar(1);
  };
  const f0 = new C();
  (m.handR.add(f0),
    (m.weaponR = f0),
    f0.add(
      n(
        o('oB|gnHaft', () => i(e0(0.032, 0.036, 1.75, 7), [0, 0.38, 0])),
        n0,
        { outline: R },
      ),
    ),
    f0.add(
      n(
        o('oB|gnHaftRings', () =>
          L(
            (t ? [-0.45, 0.08, 1.15, 1.22] : [-0.45, 1.15])
              .map((l) => i(e0(0.046, 0.046, 0.045, 8, !0), [0, l, 0]))
              .concat([s0([0, -0.48, 0], [0, -1, 0], 0.1, 0.04, 6)]),
          ),
        ),
        x,
        { outline: !1 },
      ),
    ),
    f0.add(
      n(
        o('oB|gnPoint', () => L([i(s0([0, 1.24, 0], [0, 1, 0], 0.42, 0.065, 4), null, null, [1, 1, 0.45])])),
        f.t(G0),
        { outline: R },
      ),
    ),
    f0.add(
      n(
        o('oB|gnCrescent', () => {
          const l = new Et();
          (l.moveTo(0, 0.95),
            l.quadraticCurveTo(0.34, 1, 0.3, 1.36),
            l.quadraticCurveTo(0.2, 1.12, 0, 1.16),
            l.lineTo(0, 0.95));
          const Y = new Ut(l, { depth: 0.022, bevelEnabled: !1, curveSegments: A0(6, 2, 3) });
          return (Y.deleteAttribute('uv'), Y.translate(0, 0, -0.011), Y.rotateY(-S / 2), Y);
        }),
        f.t(G0),
        { outline: R },
      ),
    ));
  const g0 = a0(new C());
  (g0.position.set(0, 1.18, 0),
    f0.add(g0),
    g0.add(n(Ht('gnJi', a ? 6 : 4, 0.22, 0.045, 0.6), Q, { outline: !1 })));
  const k0 = new d0();
  (k0.position.set(0, 1.66, 0), f0.add(k0), (m.anchors.weaponTip = k0));
  const y0 = new d0();
  (y0.position.set(0, 0.06, 0), D.add(y0), (m.anchors.head = y0));
  const v0 = new d0();
  (v0.position.set(0, 0.26, 0.22),
    F.add(v0),
    (m.anchors.chest = v0),
    m.sec.push((l, Y) => {
      const A = l.time + l.seed,
        I = gt(l),
        c = l.act === 'spin' ? w0(l, 'spin', 0.1, 0.9) : 0;
      ((p0 += ((L0 ? 1 : 0) - p0) * (1 - Math.exp(-14 * (Y || 0)))),
        Math.abs(p0 - (L0 ? 1 : 0)) < 0.003 && (p0 = L0 ? 1 : 0));
      const y = Math.max(1e-4, p0);
      for (const w of [H, K, r0, ...m0]) w.scale.setScalar(y);
      (q.scale.setScalar(Math.max(1e-4, 1 - p0)),
        V.rotation.set(
          -0.1 - I * 0.6 + Math.sin(A * 2) * 0.05 - l.P[h0.HX] * 0.5,
          0,
          Math.sin(A * 1.4) * 0.08 + c * 0.5,
        ),
        g0.rotation.set(Math.sin(A * 2.3) * 0.12 + I * 0.3, 0, Math.sin(A * 1.7) * 0.1));
      for (let w = 0; w < b.length; w++) {
        const W = b[w];
        W.rotation.set(
          0,
          (Math.sin(A * 2.1 + w * 1.3) * 0.12 + I * (0.35 + Math.sin(A * 11 + w) * 0.15)) * W.scale.x,
          0,
        );
      }
      nt(
        z,
        m.spinG,
        0.8,
        0.12 + I * 1.05 + c * 0.5 + Math.sin(A * 9.5) * 0.08 * I,
        Math.sin(A * 1.1) * 0.08 + c * 0.35,
        0.1,
        l,
        0,
        1 + 1.5 * I,
      );
    }));
  const x0 = U0(m, {
    styleObj: Hn,
    radius: 0.95,
    holdR: !0,
    runHz: 1.5,
    stride: 0.8,
    lean: 1,
    bob: 1,
    kMul: 1.1,
    deadLift: 0.3,
    rest: Kn,
    opts: s,
    key: 'oniB_general',
  });
  return (
    (x0.setArmor = (l) => {
      L0 = l !== !1;
    }),
    x0
  );
}
const yn = k({
    BY: -0.05,
    BX: 0.08,
    TY: -0.38,
    HY: 0.32,
    HX: -0.06,
    SRX: -0.95,
    SRZ: 0.22,
    ERX: -2.1,
    SLX: -1.3,
    SLZ: 0.12,
    ELX: -1.55,
    LRX: 0.32,
    KR: 0.42,
    LLX: -0.45,
    KL: 0.38,
    LRZ: 0.12,
    LLZ: 0.08,
  }),
  vt = k({ SRX: 0.4, SRZ: 0.25, ERX: -1.9, TY: -0.45, HY: 0.4, SLX: -1.5, SLZ: 0, ELX: -0.3 }),
  _t = k({
    SRX: -2.6,
    SRZ: 0.05,
    ERX: -0.9,
    SLX: -0.9,
    SLZ: 0.2,
    ELX: -1.9,
    TY: 0.3,
    HY: -0.25,
    BX: -0.12,
    BY: 0.08,
    HX: -0.3,
    LRX: -0.8,
    KR: 1.2,
    LLX: 0.1,
    KL: 0.15,
  }),
  vn = {
    atk: [
      k({ SRX: -0.95, SRZ: 0.25, ERX: -2.25, TY: -0.55, HY: 0.45, BY: -0.06 }),
      k({
        SRX: -1.62,
        SRZ: -0.06,
        ERX: -0.03,
        TY: 0.55,
        HY: -0.45,
        BX: 0.18,
        BF: 0.22,
        BY: -0.1,
        SLX: -1.15,
        SLZ: 0.2,
        ELX: -2,
        LRX: 0.5,
        KR: 0.3,
        LLX: -0.7,
        KL: 0.6,
      }),
    ],
    atk2: [
      k({
        LRX: -1.2,
        KR: 1.9,
        BX: -0.15,
        SRX: -0.9,
        ERX: -2,
        SLX: -1.2,
        ELX: -1.7,
        TY: 0.05,
        HY: 0,
        LLX: 0.15,
        KL: 0.3,
      }),
      k({
        LRX: -1.7,
        KR: 0.05,
        BX: -0.42,
        BY: 0,
        BF: 0.08,
        LLX: 0.42,
        KL: 0.3,
        SRX: -0.4,
        SRZ: 0.7,
        ERX: -1.3,
        SLX: -1.1,
        SLZ: 0.3,
        ELX: -1.8,
        HX: 0.3,
        TY: 0.15,
        HY: -0.1,
      }),
    ],
    cast: k({
      SRX: -1.57,
      SRZ: 0,
      ERX: -0.02,
      TY: 0.5,
      HY: -0.45,
      SLX: 0.35,
      SLZ: 0.3,
      ELX: -1.9,
      BX: 0.08,
      BY: -0.17,
      BF: 0.06,
      LRZ: 0.5,
      LLZ: 0.5,
      KR: 0.95,
      KL: 0.95,
      LRX: -0.35,
      LLX: -0.35,
    }),
    castUp: [
      k({
        SRX: -2.85,
        SRZ: 0.25,
        ERX: -0.55,
        SLX: -2.85,
        SLZ: 0.25,
        ELX: -0.55,
        BY: 0.1,
        BX: -0.15,
        HX: -0.4,
        TX: -0.06,
        LRX: -0.7,
        KR: 1.1,
        LLX: 0.1,
        KL: 0.2,
      }),
      k({
        SRX: -0.9,
        SRZ: 0.12,
        ERX: -0.1,
        SLX: -0.9,
        SLZ: 0.12,
        ELX: -0.1,
        BX: 0.62,
        BY: -0.21,
        TX: 0.15,
        HX: 0,
        LRX: -0.65,
        KR: 1,
        LLX: 0.35,
        KL: 1.25,
      }),
    ],
    spin: k({
      LRZ: 1.35,
      KR: 0.05,
      LRX: -0.15,
      LLZ: -0.05,
      KL: 0.35,
      BZ: -0.28,
      BY: -0.03,
      SRX: -0.4,
      SRZ: 1.15,
      ERX: -0.5,
      SLX: -0.4,
      SLZ: 1.15,
      ELX: -0.5,
      TY: 0,
      HY: 0,
      TZ: 0.12,
    }),
    dash: k({
      BX: 0.45,
      BY: -0.15,
      BF: 0.32,
      TY: 0.6,
      HY: -0.5,
      HX: -0.25,
      SRX: -1.6,
      SRZ: -0.05,
      ERX: -0.03,
      SLX: 0.55,
      SLZ: 0.3,
      ELX: -1.2,
      LRX: -1.05,
      KR: 1,
      LLX: 0.95,
      KL: 0.15,
    }),
    hit: k({
      BX: -0.25,
      BF: -0.1,
      BY: -0.04,
      HX: -0.32,
      TX: -0.12,
      SRX: -1.2,
      SRZ: 0.3,
      ERX: -2,
      SLX: -1.3,
      SLZ: 0.2,
      ELX: -1.9,
      LRX: -0.2,
      LLX: 0.25,
      KR: 0.35,
      KL: 0.3,
    }),
  },
  _n = [1.9213, 1.4213, 0.6213],
  xn = [1.2213, 0.5213, 0.2213];
function An(s) {
  const t = j.LV,
    a = t === 2,
    d = 13777472,
    p = 15229533,
    B = 9772842,
    M = 2838468,
    Z = 1914768,
    g = 16052454,
    h = 16184558,
    r = 16770720,
    X = 2.35,
    m = 1.02,
    f = j0({
      scale: X,
      tw: m,
      top: d,
      skirt: { color: M, bot: 0.36, len: 0.13, jag: 0.05 },
      legs: { thigh: Z, shin: g, foot: d, thick: 1.15 },
      arms: { upper: d, shoulder: d, forearm: d, hand: g, thick: 1.15 },
      face: { none: !0, skin: d },
    }),
    { M: F, torso: D, head: O, rig: Q, neck: n0 } = f;
  (O.scale.setScalar(0.86), (O.position.y = 0.34));
  const x = F.t(g),
    U = F.t(B0),
    H = F.t(d),
    V = F.t(h),
    q = 0.21,
    u = 0.2;
  for (const [c, y] of [
    [f.shR, f.elR],
    [f.shL, f.elL],
  ])
    ((y.position.y = -q), c.add(n(e0(0.07, 0.068, q - 0.06, 9, !0), H, { pos: [0, -q * 0.55, 0] })));
  for (const [c, y] of [
    [f.elR, f.handR],
    [f.elL, f.handL],
  ])
    ((y.position.y = -u),
      c.add(n(e0(0.068, 0.064, u - 0.06, 9, !0), H, { pos: [0, -u * 0.45, 0] })),
      c.add(
        n(
          o('oB|fiWrap', () => L([i(e0(0.074, 0.08, 0.1, 10), [0, -u + 0.07, 0])])),
          x,
          { outline: !1 },
        ),
      ),
      c.add(
        n(
          o('oB|fiWristRing', () => i(G(0.085, 0.02, 4, 14, 8), [0, -u + 0.12, 0], [S / 2, 0, 0])),
          U,
          { outline: !1 },
        ),
      ),
      y.scale.setScalar(1.12),
      t &&
        y.add(
          n(
            o('oB|fiKnuckles', () => i(t0(0.15, 0.05, 0.08), [0, -0.05, 0.05], [0.3, 0, 0])),
            x,
            { outline: !1 },
          ),
        ));
  for (const [c, y] of [
    [f.hipR, f.kneeR],
    [f.hipL, f.kneeL],
  ])
    ((y.position.y = -0.21),
      c.add(n(e0(0.1, 0.112, 0.17, 9, !0), F.t(Z), { pos: [0, -0.12, 0] })),
      y.add(
        n(
          o('oB|fiShin', () => L([i(e0(0.085, 0.078, 0.12, 10), [0, -0.05, 0])])),
          x,
          { outline: !1 },
        ),
      ),
      y.add(
        n(
          o('oB|fiShinRings', () =>
            L((a ? [0.01, -0.1] : [0.01]).map((w) => i(G(0.088, 0.016, 4, 14, 8), [0, w, 0], [S / 2, 0, 0]))),
          ),
          U,
          { outline: !1 },
        ),
      ));
  ((f.eyes = J0(O, { x: 0.15, y: -0.02, w: 0.082, h: 0.05, roll: 0.32, glow: q0, pw: 0.02, ph: 0.04 })),
    O.add(
      n(
        o('oB|fiBrowRidge', () =>
          L([-1, 1].map((c) => J(T(0.1, 10, 6), c * 0.15, 0.06, -0.04, c * 0.4, [1.3, 0.38, 0.5]))),
        ),
        F.t(B),
        { outline: !1 },
      ),
    ),
    O.add(
      n(
        R0(
          'fiBrows',
          [-1, 1].map((c) => [
            H0(c * 0.13, 0.08, -0.01),
            [c * 0.85, 0.55, 0.2],
            0.22,
            0.04,
            [c * 0.3, 0.6, -0.6],
          ]),
        ),
        V,
        { outline: R },
      ),
    ),
    O.add(
      n(
        o('oB|fiThirdEyeLid', () =>
          J(t === 2 ? T(1, 12, 8) : i0(1, 6, 1), 0, 0.17, 0, 0, [0.04, 0.075, 0.025]),
        ),
        U,
        { outline: !1 },
      ),
    ));
  const z = z0(..._n),
    K = z0(...xn);
  (O.add(
    n(
      o('oB|fiThirdEye', () =>
        J(t === 2 ? T(1, 10, 6) : i0(1, 6, 1), 0, 0.17, 0.018, 0, [0.022, 0.05, 0.02]),
      ),
      z,
      { outline: !1, cast: !1 },
    ),
  ),
    O.add(
      n(
        o('oB|fiMouth', () => J(t0(0.1, 0.018, 0.012), 0, -0.2, 0.004)),
        u0(dt),
        { outline: !1 },
      ),
    ),
    O.add(
      n(
        o('oB|fiFangs', () =>
          L([-1, 1].map((c) => s0(H0(c * 0.04, -0.205, 0.01), [0, -1, 0.25], 0.06, 0.016, 4))),
        ),
        u0(rt),
        { outline: !1 },
      ),
    ),
    O.add(
      n(
        o('oB|fiHorns', () =>
          L(
            [-1, 1].flatMap((c) =>
              Y0(
                [
                  [c * 0.2, 0.26, 0.16],
                  [c * 0.32, 0.36, 0.05],
                  [c * 0.4, 0.42, -0.14],
                  [c * 0.42, 0.44, -0.36],
                ],
                0.05,
                0.012,
                a ? 7 : 5,
              ),
            ),
          ),
        ),
        F.t(C0),
        { outline: R },
      ),
    ));
  const P = [],
    e = a ? 9 : t ? 6 : 5;
  for (let c = 0; c < e; c++) {
    const y = -S * 0.55 + (c / (e - 1)) * S * 1.1,
      w = Math.sin(y),
      W = Math.cos(y);
    P.push([
      [w * 0.28, 0.24 + (1 - Math.abs(w)) * 0.08, -W * 0.2 + 0.02],
      [w * 0.45, 0.8, -0.9],
      0.48 + (c % 2) * 0.14,
      0.095,
      [w * 0.1, 0.5, -0.6],
    ]);
  }
  for (const c of [-1, 0, 1])
    P.push([[c * 0.22, 0.05, -0.33], [c * 0.35, -0.2, -1], 0.42, 0.1, [0, 0.6, -0.3]]);
  (O.add(n(R0('fiMane', P), V, { outline: T0 })),
    t &&
      O.add(
        n(
          R0(
            'fiManeIn',
            P.slice(0, e)
              .filter((c, y) => y % 2 === 1)
              .map(([c, y, w, W, c0]) => [W0(c, [0, 0.03, 0.05]), y, w * 0.55, W * 0.6, c0]),
          ),
          F.t(r),
          { outline: !1 },
        ),
      ));
  const b = (c) => l0(c, m) * N;
  D.add(n(pt('fi', m), F.t(p), { outline: !1 }));
  const E = (c) => {
    const y = c < 0.55,
      w = y ? c / 0.55 : (c - 0.55) / 0.45,
      W = y ? o0(0.78, -1, w) : o0(-1, 0.78 - K0, w),
      c0 = y ? o0(0.45, 0.06, w) : o0(0.06, 0.45, w),
      F0 = l0(c0, m) + 0.045;
    return [Math.sin(W) * F0, c0, Math.cos(W) * F0 * N];
  };
  (D.add(
    n(
      o('oB|fiBeads', () => {
        const c = a ? 16 : t ? 11 : 9;
        return L(
          Array.from({ length: c }, (y, w) => i(a ? T(0.052, 7, 5) : i0(0.055, t ? 6 : 5, 1), E(w / c))),
        );
      }),
      F.t(C0),
      { outline: R },
    ),
  ),
    D.add(
      n(
        o('oB|fiBeadGold', () => i(t ? T(0.075, 10, 8) : i0(0.075, 6, 2), E(0.25))),
        U,
        { outline: R },
      ),
    ),
    D.add(
      n(
        o('oB|fiSash', () =>
          i(G(l0(0.02, m) + 0.03, 0.055, 6, 24, 11), [0, 0.02, 0], [S / 2, 0, 0], [1, N, 1]),
        ),
        F.t(M),
        { outline: R },
      ),
    ));
  const v = a0(new C());
  (v.position.set(0.1 * m, 0, b(0) + 0.06),
    D.add(v),
    v.add(
      n(
        o('oB|fiSleeves', () =>
          L([
            i(T(0.075, 10, 8), [0, 0.02, 0], null, [1.3, 1, 0.9]),
            M0([0, 0, 0], [-0.04, -0.26, 0.03], 0.06, 7, 0.075),
            M0([0.02, 0, 0], [0.12, -0.22, 0], 0.055, 7, 0.07),
          ]),
        ),
        F.t(M),
        { outline: R },
      ),
    ),
    Q.add(
      n(
        o('oB|fiHem', () => i(G(0.36 * m, 0.02, 4, 22, 10), [0, 0.05 - 0.13, 0], [S / 2, 0, 0], [1, N, 1])),
        U,
        { outline: !1 },
      ),
    ));
  const _ = a0(new C());
  (_.position.set(0, 0.34 + 0.05, -0.4), n0.add(_));
  const $ = 0.55,
    r0 = a ? 11 : t ? 8 : 7;
  (_.add(
    n(
      o('oB|fiHaloRing', () =>
        L([
          i(G($, 0.04, 4, 30, 16), null, null, [1, 1, 0.6]),
          ...(a ? [i(G($ * 0.8, 0.018, 3, 24, 12), null, null, [1, 1, 0.6])] : []),
        ]),
      ),
      K,
      { outline: !1, cast: !1 },
    ),
  ),
    _.add(
      n(
        R0(
          'fiHalo',
          Array.from({ length: r0 }, (c, y) => {
            const w = (y / r0) * K0,
              W = Math.cos(w),
              c0 = Math.sin(w);
            return [[c0 * $, W * $, 0], [c0, W, 0], 0.26 + (y % 2) * 0.12, 0.075, [W * 0.9, -c0 * 0.9, 0]];
          }),
        ),
        z,
        { outline: !1, cast: !1 },
      ),
    ));
  const m0 = new d0();
  _.add(m0);
  const L0 = a0(new C());
  (L0.position.set(0, 0.36, -0.1), D.add(L0));
  const p0 = [];
  for (const [c, y] of [
    [-1, 1],
    [1, 1],
    [-1, 0],
    [1, 0],
  ]) {
    const w = a0(new C());
    (w.position.set(c * 0.2, y ? 0.06 : -0.08, -0.06),
      L0.add(w),
      w.add(
        n(
          o('oB|fiXUpper', () => L([T(0.075, 8, 6), i(e0(0.068, 0.062, 0.24, 8, !0), [0, -0.13, 0])])),
          H,
          { outline: R },
        ),
      ));
    const W = a0(new C());
    ((W.position.y = -0.27),
      w.add(W),
      W.add(
        n(
          o('oB|fiXFore', () => L([T(0.064, 8, 6), i(e0(0.062, 0.066, 0.16, 8, !0), [0, -0.09, 0])])),
          H,
          { outline: R },
        ),
      ),
      W.add(
        n(
          o('oB|fiXFist', () =>
            L([i(T(0.1, 9, 7), [0, -0.27, 0]), i(e0(0.072, 0.078, 0.08, 8), [0, -0.19, 0])]),
          ),
          x,
          { outline: R },
        ),
      ),
      t &&
        W.add(
          n(
            o('oB|fiXRing', () => i(G(0.078, 0.018, 4, 12, 7), [0, -0.15, 0], [S / 2, 0, 0])),
            U,
            { outline: !1 },
          ),
        ),
      p0.push({ sh: w, el: W, sx: c, up: y, ph: p0.length * 1.7 }));
  }
  let f0 = !1,
    g0 = 0;
  f.preBake = () => {
    L0.scale.setScalar(1);
  };
  const k0 = new d0();
  (k0.position.set(0, -0.1, 0.03), f.handR.add(k0));
  const y0 = new d0();
  (y0.position.set(0, -0.1, 0.03), f.handL.add(y0));
  const v0 = new d0();
  (v0.position.set(0, -0.15, 0.08), f.kneeR.add(v0));
  const x0 = new d0();
  (x0.position.set(0, 0.26, 0.18),
    D.add(x0),
    Object.assign(f.anchors, { weaponTip: k0, fistR: k0, fistL: y0, footR: v0, chest: x0, halo: m0 }),
    (f.joints = [f.handR, f.handL]),
    f.sec.push((c, y) => {
      const w = c.time + c.seed,
        W = gt(c),
        c0 = c.deadAmt;
      (Ot(c, f.handR, f.handL, 0.25), _.rotation.set(0, 0, w * 0.6));
      const F0 = 1 + Math.sin(w * 7.3) * 0.03 + Math.sin(w * 11.1) * 0.02;
      (_.scale.set(F0 * (1 - c0 * 0.6), F0 * (1 - c0 * 0.6), 1),
        v.rotation.set(-0.15 - W * 0.7 + Math.sin(w * 2) * 0.06, 0, Math.sin(w * 1.5) * 0.08),
        (g0 += ((f0 ? 1 : 0) - g0) * (1 - Math.exp(-8 * (y || 0)))),
        Math.abs(g0 - (f0 ? 1 : 0)) < 0.003 && (g0 = f0 ? 1 : 0),
        L0.scale.setScalar(Math.max(1e-4, g0)));
      const zt = Math.max(
          w0(c, 'attack', 0.15, 0.7),
          w0(c, 'dash', 0.15, 0.8),
          w0(c, 'cast', 0.3, 0.85) * 0.8,
        ),
        St = w0(c, 'castUp', 0.12, 0.75),
        Bt = Math.max(w0(c, 'spin', 0.1, 0.9), W * 0.5);
      for (const X0 of p0) {
        const mt = Math.sin(w * 1.6 + X0.ph) * 0.06,
          Q0 = zt * (0.65 + 0.35 * Math.sin(w * 26 + X0.ph * 2));
        let b0 = X0.up ? 1.95 + mt : 1.25 + mt,
          O0 = X0.up ? 0.2 : -0.1,
          E0 = X0.up ? 0.95 : 0.6,
          ct = -0.25;
        ((b0 = o0(b0, X0.up ? 1.15 : 0.75, Q0)),
          (O0 = o0(O0, X0.up ? -1.35 : -1.45, Q0)),
          (E0 = o0(E0, 0, Q0)),
          (ct = o0(ct, -0.1, Q0)),
          (b0 = o0(b0, X0.up ? 2.6 : 2.1, St)),
          (E0 = o0(E0, 0.3, St)),
          (b0 = o0(b0, X0.up ? 2.1 : 1.6, Bt)),
          (E0 = o0(E0, 0.1, Bt)),
          (b0 = o0(b0, 0.5, c0)),
          (O0 = o0(O0, 0.3, c0)),
          (E0 = o0(E0, 0.2, c0)),
          X0.sh.rotation.set(O0, 0, X0.sx * b0),
          X0.el.rotation.set(ct, 0, X0.sx * E0));
      }
    }));
  const l = U0(f, {
      styleObj: vn,
      radius: 0.95,
      holdR: !0,
      holdL: !0,
      runHz: 1.55,
      stride: 0.95,
      lean: 1.3,
      bob: 1,
      kMul: 1.35,
      deadLift: 0.32,
      pelvisY: 0.46,
      rest: yn,
      opts: s,
      key: 'oniB_fist',
      runPose: k({ SRX: -0.55, SRZ: 0.2, ERX: -1.9, SLX: -0.55, SLZ: 0.2, ELX: -1.9, TY: 0, HY: 0, BX: 0.3 }),
      postAct(c, y, w) {
        c.act === 'cast'
          ? Lt(y, vt, vt, 0, 1 - Z0(0.3, 0.42, w))
          : c.act === 'castUp' && Lt(y, _t, _t, 0, Z0(0, 0.12, w) * (1 - Z0(0.32, 0.5, w)));
      },
    }),
    Y = Sn(l, [
      { mat: z, mul: 1.6, add: 0.12 },
      { mat: K, mul: 1.15, add: 0 },
    ]);
  ((l.setAura = (c) => Y.set(c)),
    l.setAura(16742938),
    (l.setArms = (c) => {
      f0 = !!c;
    }));
  const A = l.setDead;
  l.setDead = (c) => {
    (A(c), Y.dim(c ? 0.35 : 1));
  };
  const I = l.dispose;
  return (
    (l.dispose = () => {
      (I(), Y.dispose());
    }),
    l
  );
}
const xt = { ogre: bn, needle: Zn, bell: Tn, general: Yn, fist: An };
function Wn(s, t = {}) {
  return (xt[s] || (s = 'ogre'), Jt(t), xt[s](t));
}
export { Cn as NOTES, zn as STYLE, Nn as WHO, Wn as make };
