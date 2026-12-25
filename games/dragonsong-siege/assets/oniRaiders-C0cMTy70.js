import {
  G as v,
  as as I,
  D as A0,
  h as yn,
  V as Bn,
  i as cn,
  E as hn,
  e as En,
} from './three.module-DmVVhVvg.js';
import { K as P } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    begin: Mn,
    buildBiped: p0,
    beastBase: un,
    finish: s0,
    geo: xn,
    merged: L,
    xf: X,
    part: a,
    sph: F,
    cyl: l0,
    capsule: N0,
    boxG: a0,
    coneAt: T,
    rodBetween: C,
    torusRaw: Q,
    gem: o0,
    sg: u0,
    sphPart: vn,
    revolve: fn,
    K: x,
    mirror: b0,
    basic: N,
    basicHDR: x0,
    J: t0,
    outlineThin: m,
    outlineMed: m0,
    onSurf: E0,
    torsoR: j0,
    headPt: M0,
    hornGeo: Hn,
    circleG: pn,
    quadG: Tn,
    arcG: Rn,
    skirtGeo: Kn,
    torsoBandGeo: C0,
    hairCapGeo: Zn,
    hairSheetGeo: Yn,
    hangDown: O0,
    blendKeys: X0,
    spikeFrom: w0,
    tailSeg: _n,
    poseHawk: An,
    applyHawk: Gn,
    hoodShell: Dn,
    sabreHiltGeo: Wn,
    pauldronGeo: Fn,
    smooth: $,
    CI: W,
    TORSO_SZ: v0,
    HIT: gn,
    CAST: jn,
    CU_RAISE: Cn,
    CU_SLAM: On,
    SPIN: T0,
    DASH: Pn,
    PALM_W: z0,
    PALM_S: U0,
    KEG_UP: mn,
    KEG_SLAM: Ln,
  } = P,
  Z = Math.PI,
  l = (e, n) => {
    const t = xn(e, n);
    return (globalThis.__CHIBI_ITEMS && !t.parameters && (t.parameters = { key: e }), t);
  },
  Vn = 0.92,
  In = 0.96,
  St = {
    id: 'oni',
    letter: 'B',
    name: { en: 'The Temple Guardians', vi: 'Dạ Xoa' },
    pitch: {
      en: 'The wrathful guardians of temple gates and old murals come down from the wall: skin in strong flat colours, flaming brows and manes, tusks and heavy horns, tiger and leopard pelts, gold rings and streaming scarves. Menace by mass, colour and fury.',
      vi: 'Những hộ pháp phẫn nộ trên cổng chùa và bích hoạ cổ bước xuống khỏi tường: da mang sắc màu đậm phẳng, mày và bờm như lửa cháy, nanh nhọn và sừng nặng, da hổ da báo, vòng vàng và dải lụa tung bay. Đáng sợ bởi khối hình, sắc màu và cơn thịnh nộ.',
    },
  },
  bt = [
    'blade',
    'archer',
    'runner',
    'flyer',
    'shadow',
    'brawler',
    'oxhead',
    'firebug',
    'healer',
    'spiderling',
  ],
  kt = {
    blade: {
      en: 'Quỷ Tốt, the demon foot-soldier: a red-skinned little oni with two ivory horns, a dark-red crest of hair, gold eyes and an underbite of fangs, a ragged white loincloth and one dented steel shoulder plate. He swings a broad, notched steel cleaver.',
      vi: 'Quỷ Tốt: con quỷ nhỏ da đỏ, hai sừng ngà, mào tóc đỏ sẫm, mắt vàng rực và hàm nanh chìa, quấn khố trắng rách tả tơi, một vai đeo miếng giáp thép móp. Hắn vung thanh đao phay bản rộng sứt mẻ.',
    },
    archer: {
      en: 'Quỷ Nỗ Thủ, the demon crossbowman: a lean violet demon with long pointed ears, swept-back horns and a white flame crest, crouched and springy in a leopard-yellow loincloth. He aims a vermilion crossbow with a gold bow and carries a red bolt case on his back.',
      vi: 'Quỷ Nỗ Thủ: con quỷ tím gầy gò, tai dài nhọn, sừng vuốt ra sau, mào lửa trắng trên đầu, lom khom nhún nhảy trong chiếc khố vàng da báo. Hắn nâng cây nỏ sơn son cánh vàng, sau lưng đeo ống tên đỏ.',
    },
    runner: {
      en: 'Phong Quỷ, the wind imp: the smallest thing on foot, sky-blue, all ears, grin and big feet, bent far forward as it runs. A long white flame mane and a white scarf stream out behind it; it has no weapon but little ivory claws.',
      vi: 'Phong Quỷ: thứ nhỏ nhất chạy bộ, da xanh da trời, tai to, miệng cười toe và bàn chân bự, chúi hẳn người về trước mà chạy. Bờm lửa trắng dài và dải khăn trắng tung bay phía sau; nó không cầm vũ khí, chỉ có mấy cái vuốt ngà nhỏ.',
    },
    flyer: {
      en: 'Phi Thiên Dạ Xoa, the flying yaksha: a magenta imp on great bat wings of rose membrane and gold finger-bones, with ivory horns, a white flame mane, gold eyes, a barbed gold-tipped tail and ivory talons.',
      vi: 'Phi Thiên Dạ Xoa: con quỷ nhỏ da đỏ tía trên đôi cánh dơi lớn, màng hồng phấn căng giữa những đốt xương vàng, sừng ngà, bờm lửa trắng, mắt vàng, đuôi có ngạnh mũi vàng và móng vuốt ngà.',
    },
    shadow: {
      en: 'Ảnh Quỷ, the shadow demon: a thin crouched shape wrapped in ink-indigo rags and a hood, its tatters trailing like smoke. Out of the dark shows a chalk-white horned demon mask with burning red eyes and vermilion war marks, and three long steel claws on each hand.',
      vi: 'Ảnh Quỷ: dáng người gầy guộc lom khom quấn giẻ chàm sẫm và mũ trùm, những mảnh rách bay như làn khói. Giữa bóng tối hiện ra chiếc mặt nạ quỷ trắng như phấn có sừng, mắt đỏ rực và vệt chiến đỏ son, mỗi tay ba móng thép dài.',
    },
    brawler: {
      en: 'Cuồng Quỷ, the frenzied demon: a broad yellow-skinned brute with up-thrust tusks, huge bare hands with ivory claws and a ridge of vermilion flame spikes running from his brow down to the small of his back; in his frenzy the ridge stands on end.',
      vi: 'Cuồng Quỷ: gã quỷ da vàng vai u thịt bắp, nanh chĩa ngược, đôi bàn tay trần to tướng móng ngà, một dải gai lửa đỏ son chạy từ trán xuống tận thắt lưng; khi lên cơn điên, dải gai dựng đứng cả lên.',
    },
    oxhead: {
      en: 'Ngưu Đầu, Ox-Head: the warden of the underworld, a huge jade-green man with the head of an ox, great ivory horns swept wide, red glowing eyes and a gold ring through his nose, in a white kilt with a gold belt. He batters gates with a vermilion mallet banded in gold.',
      vi: 'Ngưu Đầu: cai ngục âm phủ, gã khổng lồ da xanh ngọc mang đầu trâu, cặp sừng ngà to vểnh rộng, mắt đỏ rực, mũi xỏ khoen vàng, quấn váy trắng thắt đai vàng. Hắn phá cổng bằng cây chuỳ gỗ sơn son đai vàng.',
    },
    firebug: {
      en: 'Hỏa Quỷ, the fire imp: a chalk-white imp with a vermilion flame tuft and a huge gleeful grin, carrying on its back a red paper lantern bigger than itself, glowing from inside, gold-capped, a lit wick on top.',
      vi: 'Hỏa Quỷ: con quỷ nhỏ da trắng như phấn, chỏm tóc lửa đỏ son và nụ cười toe toét khoái trá, cõng sau lưng chiếc đèn lồng giấy đỏ to hơn cả người, rực sáng từ bên trong, chụp vàng hai đầu, ngòi cháy trên đỉnh.',
    },
    healer: {
      en: 'Vu Quỷ, the demon shaman: a hunched cobalt-blue witch-doctor in a white fringed rain-cape and a leopard-yellow skirt, under a great fan of bone spikes on a gold band; a curtain of jade beads hides his eyes. His crooked bone staff carries a jade gourd hung with gold bells.',
      vi: 'Vu Quỷ: lão quỷ thầy cúng da xanh lam còng lưng, khoác áo tơi tua trắng, váy vàng da báo, đầu đội vòng gai xương xoè rộng trên đai vàng; một tấm rèm hạt ngọc xanh che kín mắt. Cây gậy xương cong queo treo quả bầu ngọc bích và mấy chiếc chuông vàng.',
    },
    spiderling: {
      en: "Nhện Con, a spiderling of the Spider Lady's brood: a venom-green spider the size of a hero's head, a violet band and gold marks on its round abdomen, gold-jointed legs, four glowing gold eyes and small ivory fangs.",
      vi: 'Nhện Con, lứa con của Thiên Ti Chu Nương: con nhện xanh lục độc to bằng cái đầu người, bụng tròn có vằn tím và đốm vàng, chân khớp vàng, bốn mắt vàng rực và đôi nanh ngà nhỏ.',
    },
  },
  f0 = 15985362,
  q = 15250492,
  d0 = 15024170,
  Nn = 11085338,
  B0 = 16052712,
  G0 = 1512220,
  P0 = 5114896,
  V0 = 16315106,
  Xn = 15317324,
  H0 = 13621474,
  wn = [1.6, 1.05, 0.18],
  zn = [1.6, 0.12, 0.04],
  Sn = 16765500,
  bn = 16726556,
  h0 = (e, n, t) => {
    const o = t <= e ? 0 : t >= n ? 1 : (t - e) / (n - e);
    return o * o * (3 - 2 * o);
  },
  D0 = (e, n, t = 0.12, o = 0.85) =>
    e.act === n ? h0(0, t, e.actT / e.actDur) * (1 - h0(o, 1, e.actT / e.actDur)) : 0,
  W0 = (e) => {
    const n = Math.hypot(e[0], e[1], e[2]) || 1;
    return [e[0] / n, e[1] / n, e[2] / n];
  },
  F0 = (e, n, t = 1) => [e[0] + n[0] * t, e[1] + n[1] * t, e[2] + n[2] * t],
  c0 = (e, n, t) => e + (n - e) * t;
function S0(e, n, t, o = 0, u = 0, h = null) {
  const r = new I();
  return (
    E0(r, n, t, o, u),
    h && r.scale.set(h[0], h[1], h[2]),
    r.updateMatrix(),
    e.clone().applyMatrix4(r.matrix)
  );
}
function k0(e, n, t, o = 8) {
  if (P.LV === 2) return Hn(e, n, t, o);
  const u = [],
    h = e.length - 1,
    r = P.LV ? Math.max(5, o - 2) : 4;
  for (let d = 0; d < h - 1; d++) {
    const R = n + (t - n) * (d / h),
      w = n + (t - n) * ((d + 1) / h),
      g = e[d],
      p = e[d + 1];
    u.push(C(g, F0(p, W0([p[0] - g[0], p[1] - g[1], p[2] - g[2]]), w * 0.8), R, r, w));
  }
  const f = e[h - 1],
    i = e[h];
  return (
    u.push(
      T(
        f,
        [i[0] - f[0], i[1] - f[1], i[2] - f[2]],
        Math.hypot(i[0] - f[0], i[1] - f[1], i[2] - f[2]),
        n + (t - n) * ((h - 1) / h),
        r,
      ),
    ),
    u
  );
}
function L0(e, n) {
  return l('oR|fl|' + e, () =>
    L(
      n.flatMap(([t, o, u, h, r]) => {
        const f = W0(o);
        if (P.LV < 2) return [T(t, f, u, h, P.LV ? 6 : 5)];
        const i = F0(t, f, u * 0.45),
          d = W0(F0(f, r || [0, 0.6, -0.3]));
        return [C(t, i, h, 6, h * 0.8), T(i, d, u * 0.62, h * 0.8, 6)];
      }),
    ),
  );
}
function r0(e, n) {
  const t = P.LV,
    o = [],
    u = t === 0 ? N(n.flat ?? Sn) : x0(...(n.glow || wn)),
    h = n.pupil && t === 2 ? N(1705990) : null;
  for (const r of [-1, 1]) {
    const f = new v();
    (E0(f, r * n.x, n.y, n.lift ?? -0.004, r * (n.roll || 0), n.a, n.b, n.c),
      e.add(f),
      t === 2
        ? f.add(a(F(1, 12, 8), u, { outline: !1, scale: [n.w, n.h, 0.03] }))
        : f.add(a(pn(1, t ? 10 : 6), u, { outline: !1, pos: [0, 0, n.z ?? 0.022], scale: [n.w, n.h, 1] })),
      h && f.add(a(F(1, 8, 6), h, { outline: !1, pos: [0, 0, 0.016], scale: [n.w * 0.26, n.h * 0.7, 0.02] })),
      o.push(f));
  }
  return o;
}
function K0(e, n, t) {
  const o = P.LV,
    u = new v();
  (E0(u, 0, t.y, t.lift ?? 0),
    e.add(u),
    u.add(
      a(o === 2 ? F(1, 12, 6) : pn(1, o ? 10 : 6), N(P0), {
        outline: !1,
        pos: [0, 0, o === 2 ? 0 : 0.02],
        scale: [t.w, t.h, o === 2 ? 0.03 : 1],
      }),
    ));
  const h = t.up ? -1 : 1;
  return (
    u.add(
      a(
        l('oR|teeth|' + n, () =>
          L([
            o === 2
              ? X(a0(1, 1, 1), [0, h * t.h * 0.55, 0.024], null, [t.w * 1.45, t.h * 0.4, 0.012])
              : X(Tn(1, 1), [0, h * t.h * 0.55, 0.026], null, [t.w * 1.45, t.h * 0.4, 1]),
            ...(t.fangs
              ? [-1, 1].map((r) =>
                  T([r * t.w * 0.62, h * t.h * 0.4, 0.03], [0, -h, 0.15], t.fangs, t.w * 0.15, 4),
                )
              : []),
          ]),
        ),
        N(V0),
        { outline: !1 },
      ),
    ),
    u
  );
}
function Z0(e, n, t, o) {
  e.add(
    a(
      l('oR|brow|' + n, () =>
        L([-1, 1].map((u) => S0(a0(o.len, o.t, 0.014), u * o.x, o.y, 0.008, u * o.ang))),
      ),
      N(t),
      { outline: !1 },
    ),
  );
}
function Y0(e, n, t, o, u = 0.015) {
  return l('oR|tring|' + e, () =>
    X(Q(j0(t, n) + u, o, 4, u0(22, 10, 14), 10), [0, t, 0], [Z / 2, 0, 0], [1, v0, 1]),
  );
}
function q0(e, n, t, o, u) {
  const h = [];
  let r = e;
  for (let f = 0; f < t; f++) {
    const i = t0(new v());
    (f === 0 ? i.position.set(n[0], n[1], n[2]) : (i.position.y = -o[f - 1]),
      r.add(i),
      u(i, f),
      h.push(i),
      (r = i));
  }
  return h;
}
function Q0(e, n, t, o, u, h, r, f = 0, i = 1) {
  const d = r.time + r.seed;
  O0(e[0], n, t, o, u);
  for (let R = 1; R < e.length; R++)
    e[R].rotation.set(
      h * R * 0.5 + Math.sin(d * 2.3 - R * 0.9 + f) * 0.12 * i,
      0,
      Math.sin(d * 1.7 - R * 0.8 + f) * 0.1 * i,
    );
}
function kn(e) {
  let n = e.run;
  if (e.act === 'dash' || e.act === 'spin') {
    const t = e.actT / e.actDur;
    n = Math.max(n, h0(0, 0.15, t) * (1 - h0(0.8, 1, t)));
  }
  return n;
}
function I0(e, n, t, o = 0.035) {
  return l('oR|claws|' + e, () =>
    L([-1, 0, 1].map((u) => T([u * o, -0.05, 0.04], [u * 0.3, -1, 0.55], n, t, 4))),
  );
}
function Un() {
  return l('oR|cleaver', () => {
    const e = new cn();
    (e.moveTo(-0.032, 0),
      e.lineTo(-0.045, 0.42),
      e.quadraticCurveTo(-0.04, 0.58, 0.07, 0.64),
      e.lineTo(0.1, 0.52),
      e.lineTo(0.078, 0.48),
      e.lineTo(0.1, 0.42),
      e.lineTo(0.098, 0.3),
      e.lineTo(0.074, 0.27),
      e.lineTo(0.094, 0.22),
      e.lineTo(0.07, 0.08),
      e.lineTo(0.035, 0));
    const n = new hn(e, { depth: 0.018, bevelEnabled: !1, curveSegments: u0(5, 2, 3) });
    return (n.deleteAttribute('uv'), n.translate(0, 0, -0.009), n.rotateY(-Z / 2), n.translate(0, 0.1, 0), n);
  });
}
function qn(e) {
  const n = P.LV,
    t = 14829359,
    o = 11021342,
    u = 9314070,
    h = 15854296,
    r = p0({
      scale: 1,
      tw: 1,
      top: t,
      skirt: { color: h, bot: 0.34, len: 0.2, jag: 0.05 },
      legs: { thigh: t, shin: t, foot: o },
      arms: { upper: t, shoulder: t, forearm: t, hand: t, cuff: h },
      face: { none: !0, skin: t },
    }),
    { M: f, torso: i, head: d } = r,
    R = f.t(f0);
  ((r.eyes = r0(d, { x: 0.15, y: -0.02, w: 0.075, h: 0.058, roll: 0.25, pupil: !0 })),
    Z0(d, 'bl', 4852744, { x: 0.15, y: 0.07, len: 0.13, t: 0.032, ang: 0.42 }),
    K0(d, 'bl', { y: -0.21, w: 0.1, h: 0.04, fangs: 0.05, up: !0 }),
    d.add(
      a(
        l('oR|blHorns', () =>
          L(
            [-1, 1].flatMap((p) =>
              k0(
                [
                  [p * 0.14, 0.28, 0.22],
                  [p * 0.21, 0.4, 0.22],
                  [p * 0.25, 0.52, 0.13],
                ],
                0.055,
                0.014,
                6,
              ),
            ),
          ),
        ),
        R,
        { outline: m },
      ),
    ),
    d.add(
      a(
        l('oR|blHair', () =>
          L([
            Zn(0.42, 0.444, 0.42),
            w0([0, 1, -0.1], 0.16, 0.09),
            w0([0, 0.6, -0.8], 0.16, 0.1),
            w0([0.45, 0.6, -0.65], 0.14, 0.09),
            w0([-0.45, 0.6, -0.65], 0.14, 0.09),
            ...(n ? [w0([0, 0.95, 0.3], 0.13, 0.08), w0([0, 0.1, -1], 0.13, 0.09)] : []),
          ]),
        ),
        f.t(u),
        { outline: m },
      ),
    ),
    n &&
      d.add(
        a(
          l('oR|blEar', () =>
            L([-1, 1].map((p) => T([p * 0.38, -0.04, -0.02], [p, 0.45, -0.25], 0.16, 0.06, 5))),
          ),
          f.t(t),
          { outline: m },
        ),
      ),
    i.add(a(Y0('blBelt', 1, 0.02, 0.035), f.t(G0), { outline: !1 })),
    n &&
      i.add(
        a(
          C0(
            'oR|blStrap',
            1,
            [
              [
                [1, 0.44],
                [0.3, 0.3],
                [-0.5, 0.12],
              ],
              [
                [Z - 0.8, 0.44],
                [Z + 0.2, 0.28],
                [Z + 0.9, 0.12],
              ],
            ],
            0.045,
          ),
          f.t(G0),
          { outline: !1 },
        ),
      ),
    r.shL.add(a(Fn(), f.t(H0), { pos: [0.02, 0.01, 0], rot: [0, 0, -0.35], scale: 1.05, outline: m })));
  const w = new v();
  (r.handR.add(w),
    (r.weaponR = w),
    w.add(a(Wn(), f.t(2759714), { outline: m })),
    w.add(a(Un(), f.t(H0), { outline: m })));
  const g = new I();
  return (
    g.position.set(0, 0.72, 0.065),
    w.add(g),
    (r.anchors.weaponTip = g),
    s0(r, {
      style: 'sabre',
      radius: 0.45,
      rest: x({ WR: 1.55, ERX: -0.45, BX: 0.05, HX: -0.04, SLZ: 0.25 }),
      opts: e,
      key: 'oniR_blade',
    })
  );
}
const _0 = x({
    SRX: -1.5,
    SRZ: 0.1,
    ERX: -0.12,
    WR: 0,
    SLX: -1.3,
    SLZ: -0.5,
    ELX: -0.55,
    TY: -0.25,
    HY: 0.2,
    BX: 0,
    BY: -0.03,
    KR: 0.3,
    KL: 0.3,
  }),
  J0 = x({
    SRX: -1.78,
    SRZ: 0.1,
    ERX: -0.35,
    WR: -0.3,
    SLX: -1.55,
    SLZ: -0.5,
    ELX: -0.7,
    TY: -0.25,
    HY: 0.2,
    BX: -0.12,
    BF: -0.07,
    BY: -0.03,
    KR: 0.3,
    KL: 0.3,
  }),
  $0 = x({
    SRX: -2.3,
    SRZ: 0.1,
    ERX: -0.15,
    WR: -0.85,
    SLX: -2.1,
    SLZ: -0.5,
    ELX: -0.55,
    TY: -0.2,
    HX: -0.45,
    BX: -0.15,
    BY: -0.03,
    KR: 0.4,
    KL: 0.4,
  }),
  Qn = {
    atk: [_0, J0],
    atk2: [_0, J0],
    cast: _0,
    castUp: [$0, x({ WR: -1, SRX: -2.5, ERX: -0.3, BX: -0.22 }, $0)],
    spin: x({ WR: 0.3, SRZ: 1.4, SLZ: 1.4, BY: 0.1, KR: 0.9, KL: 0.9, LRX: -0.6, LLX: -0.6 }, T0),
    dash3: [
      x({
        BY: -0.13,
        BX: 0.3,
        LRX: -0.7,
        LLX: -0.7,
        KR: 1.2,
        KL: 1.2,
        SRX: 0.3,
        SLX: 0.3,
        SRZ: 0.3,
        SLZ: 0.3,
        ERX: -0.6,
        ELX: -0.6,
        WR: 0.6,
        HX: -0.25,
      }),
      x({
        BY: 0.36,
        BX: -0.4,
        BF: -0.42,
        LRX: -1,
        LLX: -0.9,
        KR: 1.6,
        KL: 1.5,
        SRX: -1.4,
        SLX: -1.2,
        SRZ: 0.5,
        SLZ: 0.5,
        ERX: -0.4,
        ELX: -0.4,
        WR: 0.1,
        HX: 0.25,
      }),
      x({
        BY: -0.1,
        BX: 0.3,
        BF: -0.38,
        LRX: -0.6,
        LLX: -0.6,
        KR: 1,
        KL: 1,
        SRX: -0.9,
        SLX: -0.7,
        SRZ: 0.4,
        SLZ: 0.4,
        ERX: -0.3,
        ELX: -0.3,
        WR: 0.2,
        HX: -0.2,
      }),
    ],
    hit: gn,
  };
function Jn(e, n) {
  const t = e.time + e.seed,
    o = (1 - e.run) * (e.act ? 0.25 : 1);
  ((n[W.BY] += (Math.abs(Math.sin(t * 3.4)) * 0.035 - 0.012) * o),
    (n[W.KR] += Math.abs(Math.sin(t * 3.4)) * 0.12 * o),
    (n[W.KL] += Math.abs(Math.sin(t * 3.4)) * 0.12 * o),
    (n[W.HY] += Math.sin(t * 1.9) * 0.2 * o));
}
function $n(e) {
  const n = P.LV,
    t = 9197794,
    o = 6042792,
    u = 16184063,
    h = p0({
      scale: 0.86,
      tw: 0.86,
      top: t,
      skirt: { color: Xn, bot: 0.31, len: 0.16, jag: 0.05 },
      legs: { thigh: t, shin: t, foot: o, thick: 0.92 },
      arms: { upper: t, shoulder: t, forearm: t, hand: t, cuff: q },
      face: { none: !0, skin: t },
    }),
    { M: r, torso: f, head: i } = h,
    d = r.t(f0),
    R = r.t(q),
    w = r.t(d0);
  ((h.eyes = r0(i, { x: 0.15, y: -0.025, w: 0.08, h: 0.05, roll: 0.3, pupil: !0 })),
    Z0(i, 'ar', 2756688, { x: 0.15, y: 0.055, len: 0.12, t: 0.026, ang: 0.35 }),
    K0(i, 'ar', { y: -0.2, w: 0.085, h: 0.032, fangs: 0.04 }),
    i.add(
      a(
        l('oR|arEars', () =>
          L([-1, 1].map((s) => T([s * 0.36, -0.02, -0.04], [s, 0.32, -0.35], 0.32, 0.075, 5))),
        ),
        r.t(t),
        { outline: m },
      ),
    ),
    i.add(
      a(
        l('oR|arHorns', () =>
          L(
            [-1, 1].flatMap((s) =>
              k0(
                [
                  [s * 0.15, 0.3, 0.12],
                  [s * 0.2, 0.42, 0],
                  [s * 0.22, 0.48, -0.18],
                ],
                0.045,
                0.012,
                6,
              ),
            ),
          ),
        ),
        d,
        { outline: m },
      ),
    ));
  const g = [];
  for (let s = 0; s < (n ? 4 : 3); s++)
    g.push([[0, 0.38 - s * 0.07, 0.08 - s * 0.14], [0, 0.6, -0.8], 0.24 - s * 0.02, 0.07, [0, 0.4, -0.8]]);
  (i.add(a(L0('arCrest', g), r.t(u), { outline: m })),
    n &&
      f.add(
        a(
          C0(
            'oR|arStrap',
            0.86,
            [
              [
                [0.9, 0.44],
                [0.2, 0.28],
                [-0.6, 0.1],
              ],
              [
                [Z - 0.9, 0.44],
                [Z + 0.2, 0.26],
                [Z + 0.8, 0.1],
              ],
            ],
            0.04,
          ),
          R,
          { outline: !1 },
        ),
      ));
  const p = new v();
  (p.position.set(0.06, 0.26, -0.27),
    p.rotation.set(-0.2, 0, -0.5),
    f.add(p),
    p.add(
      a(
        l('oR|arCase', () => l0(0.075, 0.065, 0.4, 10)),
        w,
        { outline: m },
      ),
    ),
    p.add(
      a(
        l('oR|arCaseRims', () =>
          L([0.17, -0.15].map((s) => X(Q(0.074, 0.016, 4, 10, 7), [0, s, 0], [Z / 2, 0, 0]))),
        ),
        R,
        { outline: !1 },
      ),
    ),
    p.add(
      a(
        l('oR|arCaseBolts', () =>
          L(
            [
              [-0.03, 0.02],
              [0.03, -0.01],
              [0, -0.035],
            ]
              .slice(0, n ? 3 : 2)
              .map(([s, B]) => T([s, 0.2, B], [0, 1, 0], 0.09, 0.025, 4)),
          ),
        ),
        r.t(H0),
        { outline: !1 },
      ),
    ));
  const M = new v();
  (M.scale.setScalar(1.3),
    h.handR.add(M),
    (h.weaponR = M),
    M.add(
      a(
        l('oR|arStock', () =>
          L([
            X(a0(0.055, 0.06, 0.52), [0, 0.03, 0.12]),
            X(a0(0.045, 0.13, 0.06), [0, -0.03, -0], [0.3, 0, 0]),
            X(a0(0.06, 0.1, 0.12), [0, 0, -0.15], [-0.25, 0, 0]),
          ]),
        ),
        w,
        { outline: m },
      ),
    ));
  const Y = 0.34,
    c = [-1, -0.5, 0, 0.5, 1].map((s) => [s * 0.25, 0.05, Y - 0.09 * s * s]);
  (M.add(
    a(
      l('oR|arBow', () =>
        L([
          ...c.slice(0, -1).map((s, B) => C(s, c[B + 1], 0.02, 5, 0.016)),
          X(a0(0.08, 0.05, 0.05), [0, 0.04, Y]),
        ]),
      ),
      R,
      { outline: m },
    ),
  ),
    n &&
      M.add(
        a(
          l('oR|arString', () => L([C(c[0], [0, 0.065, 0.1], 0.006, 3), C(c[4], [0, 0.065, 0.1], 0.006, 3)])),
          N(15854296),
          { outline: !1 },
        ),
      ));
  const b = t0(new v());
  (M.add(b),
    b.add(
      a(
        l('oR|arBolt', () =>
          L([C([0, 0.075, 0.08], [0, 0.075, 0.5], 0.012, 4), T([0, 0.075, 0.5], [0, 0, 1], 0.08, 0.028, 4)]),
        ),
        r.t(H0),
        { outline: !1 },
      ),
    ));
  const y = new I();
  return (
    y.position.set(0, 0.075, 0.58),
    b.add(y),
    (h.anchors.weaponTip = y),
    h.sec.push((s) => {
      const B = s.act ? s.actT / s.actDur : 0,
        S = (s.act === 'attack' || s.act === 'attack2' || s.act === 'castUp') && B > 0.4 && B < 0.92;
      b.scale.setScalar(S ? 1e-4 : 1);
    }),
    s0(h, {
      styleObj: Qn,
      radius: 0.42,
      holdR: !0,
      runHz: 2.4,
      stride: 0.95,
      lean: 1.4,
      bob: 1.6,
      preAct: Jn,
      rest: x({
        SRX: -0.4,
        SRZ: 0.2,
        ERX: -1,
        WR: 0.45,
        SLX: -0.3,
        SLZ: 0.25,
        ELX: -0.8,
        BX: 0.14,
        BY: -0.04,
        TX: 0.06,
        HX: -0.12,
        KR: 0.35,
        KL: 0.35,
        LRX: -0.2,
        LLX: -0.14,
      }),
      runPose: x({ SRX: -0.6, ERX: -1.1, WR: 0.6, SLX: 0.6, ELX: -0.4 }),
      opts: e,
      key: 'oniR_archer',
    })
  );
}
const nn = x({
    SRX: -2.2,
    SRZ: 0.6,
    ERX: -1.2,
    TY: -0.5,
    HY: 0.3,
    BX: -0.05,
    SLX: -0.3,
    SLZ: 0.4,
    ELX: -0.9,
  }),
  tn = x({
    SRX: -0.7,
    SRZ: -0.3,
    ERX: -0.1,
    TY: 0.55,
    HY: -0.35,
    BX: 0.35,
    BF: 0.18,
    BY: -0.08,
    SLX: 0.4,
    SLZ: 0.4,
    ELX: -0.8,
    LRX: -0.4,
    LLX: 0.4,
    KL: 0.4,
  }),
  nt = {
    atk: [nn, tn],
    atk2: [b0(nn), b0(tn)],
    cast: jn,
    castUp: [Cn, On],
    spin: T0,
    dash: x({
      BX: 0.85,
      BY: -0.12,
      BF: 0.2,
      HX: -0.65,
      SRX: 1.2,
      SLX: 1.2,
      SRZ: 0.35,
      SLZ: 0.35,
      ERX: -0.2,
      ELX: -0.2,
      LRX: -0.9,
      KR: 0.9,
      LLX: 0.9,
      KL: 0.4,
    }),
  };
function tt(e) {
  const n = P.LV,
    t = n === 2,
    o = 4177390,
    u = 2064568,
    h = 16250623,
    r = p0({
      scale: 0.8,
      tw: 0.82,
      top: o,
      skirt: { color: B0, bot: 0.3, len: 0.14, jag: 0.05 },
      legs: { thigh: o, shin: o, foot: o, thick: 0.9 },
      arms: { upper: o, shoulder: o, forearm: o, hand: o, cuff: q },
      face: { none: !0, skin: o },
    }),
    { M: f, torso: i, head: d } = r,
    R = f.t(f0),
    w = f.t(h);
  ((r.eyes = r0(d, { x: 0.155, y: -0.01, w: 0.085, h: 0.085, roll: 0.1, pupil: !0 })),
    Z0(d, 'rn', 866918, { x: 0.15, y: 0.1, len: 0.1, t: 0.024, ang: -0.2 }));
  const g = new v();
  (E0(g, 0, -0.17, 0.004),
    d.add(g),
    g.add(a(Rn(0.1, 0.04, t ? 9 : n ? 6 : 4, 2), N(P0), { outline: !1, pos: [0, -0.05, 0.03] })),
    d.add(
      a(
        l('oR|rnEars', () =>
          L(
            [-1, 1].map((c) =>
              X(
                T([0, 0, 0], [0, 1, 0], 0.32, 0.11, 5),
                [c * 0.36, 0, -0.04],
                [0, 0, -c * 1.05],
                [1, 1, 0.45],
              ),
            ),
          ),
        ),
        f.t(o),
        { outline: m },
      ),
    ),
    d.add(
      a(
        l('oR|rnHorns', () =>
          L([-1, 1].flatMap((c) => [T([c * 0.13, 0.32, 0.18], [c * 0.3, 1, 0.3], 0.13, 0.04, 5)])),
        ),
        R,
        { outline: !1 },
      ),
    ),
    d.add(
      a(
        L0(
          'rnCrown',
          [[0, 0.36, 0.08], [0.16, 0.34, -0.06], [-0.16, 0.34, -0.06], ...(n ? [[0, 0.3, -0.18]] : [])].map(
            ([c, b, y]) => [[c, b, y], [c * 1.5, 0.3, -1], 0.34, 0.085, [0, 0.5, -0.6]],
          ),
        ),
        w,
        { outline: m },
      ),
    ));
  for (const c of [r.kneeR, r.kneeL])
    c.add(
      a(
        l('oR|rnFoot', () => X(F(0.1, 10, 6), [0, -0.14, 0.07], null, [1.05, 0.55, 1.75])),
        f.t(u),
        { outline: m },
      ),
    );
  for (const c of [r.handR, r.handL]) c.add(a(I0('rn', 0.09, 0.02, 0.03), R, { outline: !1 }));
  const p = q0(d, [0, 0.18, -0.34], t ? 3 : 2, [0.24, 0.22], (c, b) => {
    c.add(a(Yn(`oRrnM${b}`, 0.26, 0.17 - b * 0.04, 0.12 - b * 0.035, 0.45), w, { outline: m }));
  });
  n &&
    i.add(
      a(
        l('oR|rnCollar', () => X(Q(0.13, 0.045, 4, 14, 8), [0, 0.47, 0], [Z / 2 + 0.15, 0, 0])),
        f.t(B0),
        { outline: m },
      ),
    );
  const M = q0(i, [0.06, 0.44, -0.12], t ? 3 : 2, [0.2, 0.2], (c, b) => {
      c.add(
        a(a0(0.12 - b * 0.015, n ? 0.21 : 0.34, 0.018), f.t(B0), {
          pos: [0, n ? -0.1 : -0.17, 0],
          outline: n ? m : !1,
        }),
      );
    }),
    Y = new I();
  return (
    Y.position.set(0, -0.13, 0.08),
    r.handR.add(Y),
    (r.anchors.weaponTip = Y),
    r.sec.push((c) => {
      const b = c.time + c.seed,
        y = kn(c),
        s = D0(c, 'spin', 0.08, 0.92);
      (Q0(
        p,
        r.spinG,
        0.75,
        0.75 + y * 0.75 + Math.sin(b * 11) * 0.08 * y + s * 0.4,
        Math.sin(b * 1.3) * 0.08 + s * 0.4,
        0.06,
        c,
        0,
        1 + y,
      ),
        Q0(
          M,
          r.spinG,
          0.8,
          0.2 + y * 1.2 + Math.sin(b * 13 + 1) * 0.1 * y + s * 0.5,
          0.08 + s * 0.5,
          0.1,
          c,
          1.1,
          1 + 1.5 * y,
        ));
    }),
    s0(r, {
      styleObj: nt,
      radius: 0.36,
      runHz: 3,
      stride: 1.05,
      lean: 2.3,
      bob: 1.3,
      rest: x({
        SRX: -0.4,
        SRZ: 0.35,
        ERX: -1.1,
        SLX: -0.4,
        SLZ: 0.35,
        ELX: -1.1,
        BX: 0.18,
        BY: -0.03,
        HX: -0.15,
        LRX: -0.12,
        LLX: -0.12,
        KR: 0.25,
        KL: 0.25,
      }),
      runPose: x({ SRX: 1, SLX: 1, SRZ: 0.32, SLZ: 0.32, ERX: -0.3, ELX: -0.3, HX: -0.2 }),
      opts: e,
      key: 'oniR_runner',
    })
  );
}
function en(e, n, t = 0.014) {
  return l('oR|mem|' + e, () => {
    const o = new cn();
    o.moveTo(n[0][0], n[0][1]);
    for (let h = 1; h < n.length; h++) o.lineTo(n[h][0], n[h][1]);
    const u = new hn(o, { depth: t, bevelEnabled: !1 });
    return (u.deleteAttribute('uv'), u.translate(0, 0, -t / 2), u.rotateX(Z / 2), u);
  });
}
function et(e) {
  const n = P.LV,
    t = 13778844,
    o = 15755960,
    u = 9314152,
    h = 16025794,
    r = 16447231,
    f = 1.3,
    i = un(f, 0),
    { M: d, rig: R } = i,
    w = d.t(q),
    g = d.t(f0),
    p = d.t(t);
  (R.add(
    a(
      l('oR|flBody', () => X(F(0.2, 16, 12), [0, 0, 0], [0.95, 0, 0], [0.95, 1.3, 0.9])),
      p,
      { outline: m0 },
    ),
  ),
    R.add(
      a(
        l('oR|flChest', () => X(F(0.13, 12, 8), [0, 0.06, 0.1], [0.95, 0, 0], [1.15, 0.9, 0.7])),
        d.t(o),
        { outline: !1 },
      ),
    ),
    R.add(
      a(
        l('oR|flRing', () => X(Q(0.1, 0.022, 4, 12, 8), [0, 0.15, 0.16], [0.5, 0, 0])),
        w,
        { outline: !1 },
      ),
    ));
  const M = l('oR|flArm', () => L([C([0, 0, 0], [0.36, 0.02, 0.02], 0.035, 6, 0.028)])),
    Y = en('in', [
      [0, 0.03],
      [0.36, 0.04],
      [0.36, -0.06],
      [0.3, -0.3],
      [0.17, -0.22],
      [0.04, -0.3],
      [0, -0.1],
    ]),
    c = [
      [0.56, 0.16],
      [0.52, -0.16],
      [0.3, -0.42],
    ],
    b = l('oR|flFing', () => L(c.map(([_, j]) => C([0, 0, 0], [_, 0.01, j], 0.022, 5, 0.01)))),
    y = en('out', [
      [0, 0.03],
      [c[0][0], c[0][1]],
      [0.36, -0.02],
      [c[1][0], c[1][1]],
      [0.26, -0.2],
      [c[2][0], c[2][1]],
      [0.04, -0.3],
      [0, -0.06],
    ]),
    s = l('oR|flThumb', () => T([0.02, 0, 0.03], [0.3, 0.2, 1], 0.09, 0.022, 4)),
    B = (_) => {
      const j = new v();
      (j.position.set(_ * 0.13, 0.1, 0.02), (j.rotation.order = 'YZX'), R.add(j));
      const G = [_, 1, 1];
      (j.add(a(M, p, { outline: m, scale: G })), j.add(a(Y, d.t(h), { outline: m, scale: G })));
      const i0 = new v();
      return (
        i0.position.set(_ * 0.36, 0.02, 0),
        j.add(i0),
        i0.add(a(b, w, { outline: m, scale: G })),
        i0.add(a(y, d.t(h), { outline: m, scale: G })),
        n && i0.add(a(s, g, { outline: !1, scale: G })),
        [j, i0]
      );
    };
  (([i.wingR, i.wristR] = B(-1)), ([i.wingL, i.wristL] = B(1)));
  const S = new v();
  (S.position.set(0, -0.14, -0.1),
    R.add(S),
    (i.tailP = S),
    S.add(
      a(
        l('oR|flTail', () =>
          L([
            C([0, 0, 0], [0, -0.06, -0.22], 0.03, 5, 0.022),
            C([0, -0.06, -0.22], [0, -0.02, -0.42], 0.022, 5, 0.014),
          ]),
        ),
        p,
        { outline: m },
      ),
    ),
    S.add(
      a(
        l('oR|flBarb', () => X(o0(0.06, 4, 1), [0, -0.02, -0.46], [Z / 2, Z / 4, 0], [1, 1.5, 0.35])),
        w,
        { outline: m },
      ),
    ));
  const K = (_) => {
    const j = new v();
    (j.position.set(_ * 0.08, -0.15, 0),
      R.add(j),
      j.add(
        a(
          l('oR|flThigh', () => N0(0.05, 0.08)),
          p,
          { pos: [0, -0.05, 0], outline: m },
        ),
      ));
    const G = new v();
    return (
      G.position.set(0, -0.13, 0),
      j.add(G),
      G.add(
        a(
          l('oR|flShin', () => X(N0(0.035, 0.06), [0, -0.03, 0])),
          p,
          { outline: !1 },
        ),
      ),
      G.add(
        a(
          l('oR|flTalons', () =>
            L([
              T([-0.022, -0.07, 0], [-0.4, -0.5, 1], 0.08, 0.016, 4),
              T([0.022, -0.07, 0], [0.4, -0.5, 1], 0.08, 0.016, 4),
              T([0, -0.07, 0], [0, -0.45, 1], 0.09, 0.017, 4),
            ]),
          ),
          g,
          { outline: m },
        ),
      ),
      [j, G]
    );
  };
  (([i.legR, i.footR] = K(-1)), ([i.legL, i.footL] = K(1)));
  const E = new v();
  (E.position.set(0, 0.2, 0.13), R.add(E), (i.neck = E));
  const A = new v();
  (A.position.set(0, 0.1, 0.04), E.add(A), (i.head = A), (i.headTop = A));
  const V = 0.17,
    e0 = V,
    k = V * 0.95,
    H = V;
  (A.add(
    a(
      l('oR|flHead', () => X(n === 0 ? new En(V, 10, 6) : F(V, 20, 14), null, null, [1, 0.95, 1])),
      p,
      { outline: m0 },
    ),
  ),
    A.add(
      a(
        l('oR|flEars', () => L([-1, 1].map((_) => T([_ * 0.15, 0, -0.02], [_, 0.4, -0.3], 0.14, 0.045, 4)))),
        p,
        { outline: !1 },
      ),
    ),
    A.add(
      a(
        l('oR|flHorns', () =>
          L(
            [-1, 1].flatMap((_) =>
              k0(
                [
                  [_ * 0.07, 0.13, 0.04],
                  [_ * 0.11, 0.21, -0.03],
                  [_ * 0.12, 0.24, -0.14],
                ],
                0.03,
                0.008,
                5,
              ),
            ),
          ),
        ),
        g,
        { outline: m },
      ),
    ),
    A.add(
      a(
        L0(
          'flMane',
          [[0, 0.12, -0.08], [0.1, 0.08, -0.11], [-0.1, 0.08, -0.11], ...(n ? [[0, 0.02, -0.15]] : [])].map(
            ([_, j, G]) => [[_, j, G], [_ * 2, 0.35, -1], 0.24, 0.06, [0, 0.4, -0.6]],
          ),
        ),
        d.t(r),
        { outline: m },
      ),
    ),
    (i.eyes = r0(A, { x: 0.06, y: 0.015, w: 0.035, h: 0.026, roll: 0.3, a: e0, b: k, c: H, z: 0.012 })),
    n &&
      A.add(
        a(
          l('oR|flBrow', () =>
            L([-1, 1].map((_) => X(a0(0.07, 0.016, 0.014), [_ * 0.06, 0.06, V * 0.93], [0, 0, _ * 0.4]))),
          ),
          N(4852276),
          { outline: !1 },
        ),
      ));
  const z = new v();
  (z.position.set(0, -0.07, 0.07),
    A.add(z),
    (i.jaw = z),
    z.add(
      a(
        l('oR|flJaw', () => X(F(0.08, 10, 6), [0, -0.01, 0.03], null, [1, 0.5, 0.9])),
        d.t(u),
        { outline: !1 },
      ),
    ),
    z.add(
      a(
        l('oR|flFangs', () => L([-1, 1].map((_) => T([_ * 0.04, 0, 0.09], [0, 1, 0.2], 0.05, 0.012, 4)))),
        N(V0),
        { outline: !1 },
      ),
    ));
  const U = new I();
  (U.position.set(0, -0.08, 0.16), A.add(U));
  const D = new I();
  (D.position.set(0, -0.1, 0.06), i.footR.add(D));
  const O = new I();
  (O.position.set(0, -0.1, 0.06), i.footL.add(O));
  const J = new I();
  return (
    J.position.set(0, 0.05, 0.14),
    R.add(J),
    (i.anchors = { handR: D, handL: O, mouth: U, head: A, chest: J, weaponTip: D }),
    i.joints.push(i.wingR, i.wristR, i.wingL, i.wristL, i.legR, i.legL, i.footR, i.footL, i.tailP, z),
    s0(i, {
      pose: An,
      apply: Gn,
      deadAxis: 'z',
      deadLift: -2.45,
      radius: 0.45 * f,
      pelvisY: 0,
      opts: e,
      key: 'oniR_flyer',
      sphere: new yn(new Bn(0, -1.1, 0), 2.9 * f),
    })
  );
}
function at(e) {
  const n = P.LV,
    t = 2894412,
    o = 2039096,
    u = 6183558,
    h = 4602986,
    r = 16184042,
    f = 15265782,
    i = p0({
      scale: 0.88,
      tw: 0.8,
      top: t,
      skirt: { color: o, bot: 0.34, len: 0.26, jag: 0.09 },
      legs: { thigh: o, shin: u, foot: o },
      arms: { upper: t, shoulder: t, forearm: u, hand: h },
      face: { none: !0, skin: h },
    }),
    { M: d, torso: R, head: w, rig: g } = i;
  (w.add(
    a(
      l('oR|shHood', () => L([Dn(), T([0, 0.06, -0.33], [0, -0.6, -1], 0.3, 0.15, 7)])),
      d.t(t, { side: A0 }),
      { outline: m0 },
    ),
  ),
    w.add(
      a(
        l('oR|shMask', () =>
          X(vn(0.446, 22, 10, Z * 0.18, Z * 0.64, Z * 0.2, Z * 0.46, 9, 4, 12, 5), null, null, [1, Vn, In]),
        ),
        d.t(r),
        { outline: m },
      ),
    ),
    w.add(
      a(
        l('oR|shMaskHorns', () =>
          L([-1, 1].map((c) => T(M0(c * 0.13, 0.2, -0.02), [c * 0.25, 1, 0.35], 0.2, 0.045, 5))),
        ),
        d.t(r),
        { outline: m },
      ),
    ),
    w.add(
      a(
        l('oR|shSockets', () =>
          L(
            [-1, 1].map((c) =>
              S0(n ? F(1, 10, 6) : o0(1, 6, 1), c * 0.145, -0.005, 0.026, c * 0.5, [0.11, 0.05, 0.02]),
            ),
          ),
        ),
        N(G0),
        { outline: !1 },
      ),
    ),
    (i.eyes = r0(w, {
      x: 0.145,
      y: -0.005,
      w: 0.085,
      h: 0.026,
      roll: 0.5,
      glow: [1.25, 0.06, 0.02],
      flat: bn,
      lift: 0.03,
      z: 0.012,
    })),
    w.add(
      a(
        l('oR|shMarks', () =>
          L(
            [-1, 1].flatMap((c) => [
              S0(a0(0.13, 0.03, 0.012), c * 0.17, 0.085, 0.026, c * 0.62),
              ...(n ? [S0(a0(0.1, 0.026, 0.012), c * 0.2, -0.11, 0.026, -c * 0.5)] : []),
            ]),
          ),
        ),
        N(d0),
        { outline: !1 },
      ),
    ),
    w.add(a(P.maskGeo(), d.t(o, n === 2 ? { side: A0 } : void 0), { outline: !1 })),
    R.add(a(Y0('shBelt', 0.8, 0.03, 0.03), d.t(u), { outline: !1 })));
  const p = d.t(o),
    M = [
      [-0.1, 0.4, -0.2, 0.1, 0.3],
      [0.1, 0.42, -0.2, 0.09, 0.26],
      [0, 0.1, -0.22, 0.1, 0.28],
    ]
      .slice(0, n ? 3 : 2)
      .map(([c, b, y, s, B]) => _n(R, p, [c, b, y], s, B, 0.016, n ? m : !1));
  for (const c of [i.handR, i.handL]) c.add(a(I0('sh', 0.3, 0.022, 0.03), d.t(f), { outline: m }));
  const Y = new I();
  return (
    Y.position.set(0, -0.3, 0.18),
    i.handR.add(Y),
    (i.anchors.weaponTip = Y),
    i.sec.push((c) => {
      const b = c.time + c.seed,
        y = kn(c);
      for (let s = 0; s < M.length; s++)
        O0(
          M[s],
          i.spinG,
          0.7,
          0.3 + y * 1 + Math.sin(b * 2.1 + s * 1.7) * 0.12 + Math.sin(b * 14 + s) * 0.1 * y,
          (s - 1) * 0.15 + Math.sin(b * 1.6 + s) * 0.08,
        );
    }),
    s0(i, {
      style: 'assassin',
      radius: 0.38,
      holdR: !0,
      holdL: !0,
      runHz: 2.5,
      stride: 0.95,
      lean: 2.2,
      rest: x({
        SRX: -0.55,
        ERX: -1.25,
        SRZ: 0.35,
        SLX: -0.35,
        ELX: -1.05,
        SLZ: 0.35,
        BX: 0.2,
        BY: -0.07,
        TX: 0.12,
        HX: -0.22,
        LRX: -0.25,
        LLX: -0.1,
        KR: 0.45,
        KL: 0.35,
        TY: -0.2,
        HY: 0.15,
      }),
      runPose: x({ SRX: 1.1, SLX: 1.1, SRZ: 0.3, SLZ: 0.3, ERX: -0.2, ELX: -0.2, HX: -0.3, BY: -0.06 }),
      opts: e,
      key: 'oniR_shadow',
    })
  );
}
const an = x({
    SRX: -2.6,
    SRZ: 0.75,
    ERX: -1,
    TY: -0.5,
    HY: 0.3,
    BX: -0.12,
    SLX: -0.6,
    SLZ: 0.5,
    ELX: -1,
    LRX: 0.2,
    LLX: -0.3,
  }),
  on = x({
    SRX: -0.6,
    SRZ: -0.35,
    ERX: -0.1,
    TY: 0.6,
    HY: -0.35,
    BX: 0.4,
    BF: 0.2,
    BY: -0.1,
    SLX: -0.3,
    SLZ: 0.5,
    ELX: -1.1,
    LRX: -0.5,
    KR: 0.5,
    LLX: 0.35,
  }),
  ot = x({
    SRX: -0.9,
    SLX: -0.9,
    SRZ: 1.15,
    SLZ: 1.15,
    ERX: -1.3,
    ELX: -1.3,
    HX: -0.5,
    BX: -0.15,
    TX: -0.15,
    BY: -0.05,
    LRZ: 0.3,
    LLZ: 0.3,
    KR: 0.35,
    KL: 0.35,
  }),
  st = {
    atk: [an, on],
    atk2: [b0(an), b0(on)],
    cast: ot,
    castUp: [mn, Ln],
    spin: x({ SRZ: 1.45, SLZ: 1.45, ERX: -0.3, ELX: -0.3, BY: -0.05 }, T0),
    dash: x({
      BX: 0.7,
      BY: -0.15,
      BF: 0.2,
      HX: -0.6,
      TX: 0.1,
      SRX: -0.5,
      SLX: -0.5,
      SRZ: 0.5,
      SLZ: 0.5,
      ERX: -1.2,
      ELX: -1.2,
      LRX: -0.9,
      KR: 0.9,
      LLX: 0.8,
      KL: 0.35,
    }),
    hit: gn,
  };
function it(e) {
  const n = P.LV,
    t = n === 2,
    o = 15777322,
    u = 16767068,
    h = 12092943,
    r = 8002108,
    f = 1.12,
    i = 1.45,
    d = p0({
      scale: f,
      tw: i,
      top: o,
      skirt: { color: r, bot: 0.4, len: 0.22, jag: 0.07 },
      legs: { thigh: o, shin: o, foot: h, thick: 1.4 },
      arms: { upper: o, shoulder: o, forearm: o, hand: o, cuff: q, thick: 1.55 },
      face: { none: !0, skin: o },
    }),
    { M: R, torso: w, head: g, rig: p } = d,
    M = R.t(f0),
    Y = R.t(d0);
  (g.scale.setScalar(0.92),
    (g.position.y = 0.33),
    g.add(
      a(
        l('oR|bwBrow', () =>
          L([-1, 1].map((k) => S0(F(0.1, 10, 6), k * 0.15, 0.1, -0.035, k * 0.3, [1.3, 0.42, 0.55]))),
        ),
        R.t(h),
        { outline: !1 },
      ),
    ),
    (d.eyes = r0(g, { x: 0.15, y: 0.02, w: 0.075, h: 0.06, roll: 0.25, pupil: !0 })),
    K0(g, 'bw', { y: -0.2, w: 0.13, h: 0.07 }),
    g.add(
      a(
        l('oR|bwTusks', () =>
          L(
            [-1, 1].flatMap((k) =>
              k0(
                [
                  [k * 0.12, -0.28, 0.33],
                  [k * 0.15, -0.2, 0.39],
                  [k * 0.17, -0.09, 0.38],
                ],
                0.04,
                0.012,
                5,
              ),
            ),
          ),
        ),
        M,
        { outline: m },
      ),
    ),
    g.add(
      a(
        l('oR|bwHorns', () =>
          L(
            [-1, 1].flatMap((k) =>
              k0(
                [
                  [k * 0.24, 0.24, 0.16],
                  [k * 0.36, 0.3, 0.14],
                  [k * 0.42, 0.42, 0.1],
                ],
                0.055,
                0.016,
                6,
              ),
            ),
          ),
        ),
        M,
        { outline: m },
      ),
    ));
  const c = t0(new v());
  (c.position.set(0, 0.3, -0.05), g.add(c));
  const b = [];
  for (let k = 0; k < (t ? 5 : n ? 4 : 3); k++) {
    const H = k / ((t ? 5 : n ? 4 : 3) - 1);
    b.push([
      [0, 0.08 - H * 0.12, 0.18 - H * 0.42],
      [0, 0.85, -0.5 - H * 0.6],
      0.28 - H * 0.05,
      0.08,
      [0, 0.5, -0.9],
    ]);
  }
  c.add(a(L0('bwCrest', b), Y, { outline: m }));
  const y = (k) => j0(k, i) * v0;
  (w.add(
    a(
      l('oR|bwPecs', () =>
        L(
          [-1, 1].map((k) =>
            X(
              F(0.105 * i, 12, 8),
              [k * 0.1 * i, 0.335, y(0.33) - 0.06 * i],
              [0, k * 0.25, 0],
              [1.15, 0.8, 0.6],
            ),
          ),
        ),
      ),
      R.t(u),
      { outline: !1 },
    ),
  ),
    w.add(a(Y0('bwBelt', i, 0.01, 0.04, 0.02), R.t(q), { outline: !1 })));
  for (const k of [d.shR, d.shL])
    k.add(
      a(
        l('oR|bwArmlet', () => X(Q(0.1, 0.022, 4, 12, 7), [0, -0.1, 0], [Z / 2, 0, 0])),
        R.t(q),
        { outline: !1 },
      ),
    );
  const s = t0(new v());
  (s.position.set(0, 0.25, -y(0.25) + 0.03), w.add(s));
  const B = [],
    S = t ? 5 : n ? 4 : 3;
  for (let k = 0; k < S; k++) {
    const H = 0.22 - (k / (S - 1)) * 0.36;
    B.push([[0, H, -0.02], [0, 0.55, -1], 0.24 - k * 0.025, 0.075, [0, 0.6, -0.6]]);
  }
  s.add(a(L0('bwSpines', B), Y, { outline: m }));
  for (const k of [d.handR, d.handL])
    (k.scale.setScalar(1.45), k.add(a(I0('bw', 0.11, 0.025, 0.04), M, { outline: m })));
  for (const k of [d.kneeR, d.kneeL])
    k.add(
      a(
        l('oR|bwAnklet', () => X(Q(0.11, 0.024, 4, 12, 7), [0, -0.08, 0], [Z / 2, 0, 0])),
        R.t(q),
        { outline: !1 },
      ),
    );
  const K = new I();
  (K.position.set(0, -0.12, 0.05), d.handR.add(K));
  const E = new I();
  (E.position.set(0, 0.26, y(0.26) + 0.02), w.add(E), (d.anchors.weaponTip = K), (d.anchors.chest = E));
  let A = !1,
    V = 0;
  d.sec.push((k, H) => {
    const z = k.time + k.seed;
    V += ((A ? 1 : 0) - V) * (1 - Math.exp(-8 * (H || 0)));
    const U = Math.max(D0(k, 'cast', 0.15, 0.85), D0(k, 'castUp', 0.1, 0.9)),
      D = Math.max(V, U) * (1 - k.deadAmt),
      O = D * Math.sin(z * 30) * 0.04;
    ((s.rotation.x = -0.35 * D + O),
      s.scale.set(1, 1 + 0.45 * D, 1 + 0.25 * D),
      (c.rotation.x = -0.3 * D + O),
      c.scale.set(1, 1 + 0.35 * D, 1));
  });
  const e0 = s0(d, {
    styleObj: st,
    radius: 0.55,
    runHz: 1.6,
    stride: 0.75,
    lean: 1.4,
    bob: 1.3,
    deadLift: 0.32,
    rest: x({
      BX: 0.12,
      BY: -0.04,
      TX: 0.12,
      HX: -0.12,
      SRX: -0.35,
      SRZ: 0.5,
      ERX: -0.7,
      SLX: -0.35,
      SLZ: 0.5,
      ELX: -0.7,
      LRZ: 0.18,
      LLZ: 0.18,
      KR: 0.2,
      KL: 0.2,
    }),
    runPose: x({ SRX: -0.3, SLX: -0.3, SRZ: 0.55, SLZ: 0.55, ERX: -0.9, ELX: -0.9 }),
    opts: e,
    key: 'oniR_brawler',
  });
  return (
    (e0.setRage = (k) => {
      A = !!k;
    }),
    e0
  );
}
function lt(e) {
  const n = P.LV,
    t = 3124856,
    o = 6476702,
    u = 1800786,
    h = 10479298,
    r = B0,
    f = 3814470,
    i = 1.5,
    d = 1.42,
    R = p0({
      scale: i,
      tw: d,
      top: t,
      skirt: { color: r, bot: 0.34, len: 0.22, jag: 0.03 },
      legs: { thigh: t, shin: t, foot: f, thick: 1.35 },
      arms: { upper: t, shoulder: t, forearm: t, hand: t, cuff: q, thick: 1.6 },
      face: { none: !0, skin: t },
    }),
    { M: w, torso: g, head: p, rig: M } = R,
    Y = w.t(f0),
    c = w.t(q),
    b = w.t(d0);
  (p.scale.setScalar(0.88),
    (p.position.y = 0.33),
    p.add(
      a(
        l('oR|oxMuzzle', () => X(F(0.2, 16, 10), [0, -0.15, 0.3], null, [1.3, 0.85, 1])),
        w.t(h),
        { outline: m },
      ),
    ),
    p.add(
      a(
        l('oR|oxNostrils', () =>
          L(
            [-1, 1].map((E) =>
              X(n ? F(0.035, 6, 4) : o0(0.035, 4, 1), [E * 0.085, -0.13, 0.49], null, [1, 1.3, 0.5]),
            ),
          ),
        ),
        N(928284),
        { outline: !1 },
      ),
    ),
    p.add(
      a(
        l('oR|oxRing', () => X(Q(0.075, 0.018, 4, 14, 8), [0, -0.23, 0.5])),
        c,
        { outline: m },
      ),
    ),
    (R.eyes = r0(p, { x: 0.2, y: 0.05, w: 0.06, h: 0.045, roll: 0.35, glow: zn, flat: bn })),
    Z0(p, 'ox', 932390, { x: 0.19, y: 0.12, len: 0.13, t: 0.035, ang: 0.45 }),
    p.add(
      a(
        l('oR|oxEars', () =>
          L(
            [-1, 1].map((E) =>
              X(
                T([0, 0, 0], [0, 1, 0], 0.22, 0.08, 5),
                [E * 0.38, 0.05, -0.04],
                [0, 0, -E * 1.75],
                [1, 1, 0.5],
              ),
            ),
          ),
        ),
        w.t(u),
        { outline: m },
      ),
    ),
    p.add(
      a(
        l('oR|oxHorns', () =>
          L(
            [-1, 1].flatMap((E) =>
              k0(
                [
                  [E * 0.24, 0.24, 0],
                  [E * 0.48, 0.3, 0.04],
                  [E * 0.66, 0.44, 0.1],
                  [E * 0.7, 0.66, 0.18],
                ],
                0.1,
                0.022,
                8,
              ),
            ),
          ),
        ),
        Y,
        { outline: m },
      ),
    ),
    n &&
      p.add(
        a(
          l('oR|oxHornRings', () =>
            L([-1, 1].map((E) => X(Q(0.09, 0.02, 4, 12, 7), [E * 0.33, 0.26, 0.02], [0, 0, E * 1.4]))),
          ),
          c,
          { outline: !1 },
        ),
      ),
    p.add(
      a(
        L0(
          'oxTuft',
          [
            [0, 0.36, 0.05],
            [0.08, 0.34, -0.02],
            [-0.08, 0.34, -0.02],
          ].map(([E, A, V]) => [[E, A, V], [E * 3, 1, 0.1], 0.16, 0.06, [0, 0.2, -0.8]]),
        ),
        w.t(B0),
        { outline: !1 },
      ),
    ));
  const y = (E) => j0(E, d) * v0;
  (g.add(
    a(
      l('oR|oxPecs', () =>
        L(
          [-1, 1].map((E) =>
            X(
              F(0.105 * d, 12, 8),
              [E * 0.1 * d, 0.335, y(0.33) - 0.06 * d],
              [0, E * 0.25, 0],
              [1.15, 0.8, 0.6],
            ),
          ),
        ),
      ),
      w.t(o),
      { outline: !1 },
    ),
  ),
    g.add(a(Y0('oxBelt', d, 0.01, 0.05, 0.02), c, { outline: m })),
    n &&
      M.add(
        a(
          l('oR|oxHem', () =>
            X(Q(0.34 * d, 0.03, 4, 20, 10), [0, 0.05 - 0.22, 0], [Z / 2, 0, 0], [1, v0, 1]),
          ),
          b,
          { outline: !1 },
        ),
      ));
  for (const E of [R.elR, R.elL])
    E.add(
      a(
        l('oR|oxBracer', () => X(l0(0.1, 0.11, 0.12, 10), [0, -0.075, 0])),
        c,
        { outline: !1 },
      ),
    );
  const s = new v();
  (R.handR.add(s), (R.weaponR = s));
  const B = 1;
  (s.add(
    a(
      l('oR|oxHaft', () => X(l0(0.04, 0.045, 1.35, 7), [0, 0.38, 0])),
      w.t(Nn),
      { outline: m },
    ),
  ),
    s.add(
      a(
        l('oR|oxHead', () => X(l0(0.17, 0.17, 0.46, 12), [0, B, 0], [Z / 2, 0, 0])),
        b,
        { outline: m0 },
      ),
    ),
    s.add(
      a(
        l('oR|oxBands', () =>
          L([
            ...[-0.2, 0.2].map((E) => X(Q(0.172, 0.03, 4, u0(16, 7, 10), 7), [0, B, E])),
            ...[-1, 1].map((E) => X(l0(0.12, 0.12, 0.03, 10), [0, B, E * 0.235], [Z / 2, 0, 0])),
            X(l0(0.06, 0.06, 0.08, 7), [0, B - 0.2, 0]),
          ]),
        ),
        c,
        { outline: !1 },
      ),
    ));
  const S = new I();
  (S.position.set(0, B, 0), s.add(S));
  const K = new I();
  return (
    K.position.set(0, 0.26, y(0.26) + 0.02),
    g.add(K),
    (R.anchors.weaponTip = S),
    (R.anchors.chest = K),
    s0(R, {
      style: 'mallet',
      radius: 0.7,
      holdR: !0,
      runHz: 1.05,
      stride: 0.7,
      lean: 1.3,
      deadLift: 0.36,
      rest: x({
        SRX: -0.6,
        ERX: -1.6,
        SRZ: 0.25,
        WR: -0.95,
        SLZ: 0.35,
        ELX: -0.35,
        BX: 0.06,
        HX: 0.04,
        LRZ: 0.1,
        LLZ: 0.1,
      }),
      opts: e,
      key: 'oniR_oxhead',
    })
  );
}
const dt = {
  atk: [z0, U0],
  atk2: [b0(z0), b0(U0)],
  cast: x({
    SRX: -2.6,
    SLX: -2.6,
    SRZ: 0.55,
    SLZ: 0.55,
    ERX: -0.5,
    ELX: -0.5,
    HX: -0.3,
    BY: 0.04,
    BX: -0.08,
    KR: 0.25,
    KL: 0.25,
  }),
  castUp: [mn, Ln],
  spin: T0,
  dash: Pn,
};
function rt(e, n) {
  const t = e.time + e.seed,
    o = (1 - e.run) * (e.act ? 0.25 : 1);
  ((n[W.BY] += Math.abs(Math.sin(t * 4.2)) * 0.03 * o),
    (n[W.HZ] += Math.sin(t * 4.2) * 0.12 * o),
    (n[W.SRZ] += Math.abs(Math.sin(t * 4.2)) * 0.25 * o),
    (n[W.SLZ] += Math.abs(Math.sin(t * 4.2 + 1.5)) * 0.25 * o));
}
function ct(e) {
  const n = P.LV,
    t = n === 2,
    o = 16052454,
    h = p0({
      scale: 0.82,
      tw: 1,
      top: o,
      skirt: { color: d0, bot: 0.32, len: 0.14, jag: 0.05 },
      legs: { thigh: o, shin: o, foot: 14076856 },
      arms: { upper: o, shoulder: o, forearm: o, hand: o, cuff: q },
      face: { none: !0, skin: o },
    }),
    { M: r, torso: f, head: i } = h,
    d = r.t(q),
    R = r.t(d0);
  h.eyes = r0(i, { x: 0.155, y: 0, w: 0.09, h: 0.095, roll: 0, pupil: !0 });
  const w = new v();
  (E0(w, 0, -0.16, 0.004),
    i.add(w),
    w.add(a(Rn(0.12, 0.06, t ? 10 : n ? 7 : 5, 2.3), N(P0), { outline: !1, pos: [0, -0.05, 0.032] })),
    w.add(
      a(
        l('oR|fbFangs', () =>
          L([-1, 1].map((s) => T([s * 0.085, -0.02, 0.04], [0, -1, 0.2], 0.05, 0.016, 4))),
        ),
        N(V0),
        { outline: !1 },
      ),
    ),
    n &&
      i.add(
        a(
          l('oR|fbCheeks', () =>
            L([-1, 1].map((s) => S0(a0(0.09, 0.024, 0.012), s * 0.27, -0.12, 0.01, s * 0.2))),
          ),
          N(d0),
          { outline: !1 },
        ),
      ),
    i.add(
      a(
        l('oR|fbHorns', () =>
          L([-1, 1].map((s) => T([s * 0.2, 0.3, 0.12], [s * 0.5, 1, 0.2], 0.15, 0.045, 5))),
        ),
        R,
        { outline: m },
      ),
    ),
    i.add(
      a(
        L0(
          'fbTuft',
          [
            [0, 0.4, 0.02],
            [0.09, 0.38, -0.06],
            [-0.09, 0.38, -0.06],
          ].map(([s, B, S]) => [[s, B, S], [s * 3, 1, -0.2], 0.22, 0.075, [0, 0.4, -0.8]]),
        ),
        R,
        { outline: m },
      ),
    ),
    f.add(
      a(
        C0(
          'oR|fbRopes',
          1,
          [
            [
              [0.55, 0.45],
              [0.42, 0.3],
              [0.5, 0.12],
              [1.3, 0.08],
            ],
            [
              [-0.55, 0.45],
              [-0.42, 0.3],
              [-0.5, 0.12],
              [-1.3, 0.08],
            ],
          ],
          0.045,
        ),
        d,
        { outline: !1 },
      ),
    ));
  const g = new v();
  (g.position.set(0, 0.42, -0.6), f.add(g));
  const p = 0.47,
    M = 0.42,
    Y = x0(1, 0.2, 0.06);
  (g.add(
    a(
      l('oR|fbPaper', () =>
        fn(
          [
            [0, -M],
            [p * 0.55, -M * 0.95],
            [p * 0.88, -M * 0.6],
            [p, 0],
            [p * 0.88, M * 0.6],
            [p * 0.55, M * 0.95],
            [0, M],
          ],
          u0(14, 7, 10),
        ),
      ),
      Y,
      { outline: m0 },
    ),
  ),
    g.add(
      a(
        l('oR|fbCaps', () =>
          L([
            X(l0(0.2, 0.22, 0.07, 12), [0, M - 0.01, 0]),
            X(l0(0.22, 0.2, 0.07, 12), [0, -M + 0.01, 0]),
            ...(n ? [T([0, -M - 0.03, 0], [0, -1, 0], 0.1, 0.05, 6)] : []),
          ]),
        ),
        d,
        { outline: m },
      ),
    ),
    n &&
      g.add(
        a(
          l('oR|fbRibs', () =>
            L(
              (t ? [-0.6, -0.2, 0.2, 0.6] : [-0.35, 0.35]).map((s) => {
                const B = s * M,
                  S = p * (1 - 0.12 * s * s) * Math.sqrt(Math.max(0.2, 1 - s * s * 0.75)) + 0.006;
                return X(Q(S, 0.014, 3, u0(18, 8, 10), 8), [0, B, 0], [Z / 2, 0, 0]);
              }),
            ),
          ),
          N(7214088),
          { outline: !1 },
        ),
      ));
  const c = t0(new v());
  (c.position.set(0, M + 0.03, 0),
    g.add(c),
    c.add(
      a(
        l('oR|fbWick', () =>
          L(
            n
              ? [
                  C([0, 0, 0], [0.02, 0.07, 0.01], 0.014, 5),
                  C([0.02, 0.07, 0.01], [-0.01, 0.14, 0.03], 0.013, 5),
                ]
              : [C([0, 0, 0], [-0.01, 0.14, 0.03], 0.016, 4)],
          ),
        ),
        r.t(14201962),
        { outline: !1 },
      ),
    ));
  const b = t0(new v());
  (b.position.set(-0.01, 0.15, 0.03),
    c.add(b),
    b.add(a(o0(0.04, n ? 6 : 5, n ? 2 : 1), x0(4.5, 2.4, 0.6), { outline: !1, cast: !1 })),
    (h.anchors.fuse = b));
  const y = new I();
  return (
    y.position.set(0, -0.08, 0.04),
    h.handR.add(y),
    (h.anchors.weaponTip = y),
    h.sec.push((s) => {
      const B = s.time + s.seed;
      (b.scale.setScalar(0.8 + 0.4 * Math.abs(Math.sin(B * 23) * Math.sin(B * 7.3 + 1))),
        g.rotation.set(Math.sin(B * 4.2) * 0.04 * (1 - s.run) - s.run * 0.15, 0, Math.sin(B * 2.1) * 0.04));
    }),
    s0(h, {
      styleObj: dt,
      radius: 0.5,
      runHz: 2.6,
      stride: 0.75,
      lean: 1.2,
      waddle: 0.08,
      bob: 1.4,
      preAct: rt,
      rest: x({
        SRX: -0.5,
        SLX: -0.5,
        SRZ: 0.55,
        SLZ: 0.55,
        ERX: -1.3,
        ELX: -1.3,
        BX: 0.1,
        HX: -0.12,
        KR: 0.15,
        KL: 0.15,
      }),
      runPose: x({ SRX: 0.3, SLX: 0.3, SRZ: 0.7, SLZ: 0.7, ERX: -0.6, ELX: -0.6 }),
      opts: e,
      key: 'oniR_firebug',
    })
  );
}
function ht(e) {
  const n = P.LV,
    t = n === 2,
    o = 4025312,
    u = 2377382,
    h = 15920866,
    r = 15985362,
    f = 4576410,
    i = 4179080,
    d = p0({
      scale: 0.9,
      tw: 1,
      top: o,
      skirt: { color: Xn, bot: 0.44, len: 0.36, jag: 0.06 },
      legs: { thigh: o, shin: o, foot: u },
      arms: { upper: o, shoulder: o, forearm: o, hand: o, cuff: q },
      face: { none: !0, skin: o },
    }),
    { M: R, torso: w, head: g } = d,
    p = R.t(q),
    M = R.t(r);
  (K0(g, 'hl', { y: -0.22, w: 0.1, h: 0.04, fangs: 0.05, up: !0 }),
    g.add(
      a(
        l('oR|hlEars', () =>
          L([-1, 1].map((s) => T([s * 0.36, -0.06, -0.04], [s, -0.2, -0.3], 0.24, 0.07, 5))),
        ),
        R.t(o),
        { outline: m },
      ),
    ),
    (d.eyes = r0(g, { x: 0.14, y: -0.02, w: 0.05, h: 0.03, roll: 0.2, lift: -0.008 })),
    g.add(
      a(
        l('oR|hlBand', () =>
          X(Q(0.43, 0.04, 4, u0(26, 12, 16), 12), [0, 0.13, 0], [Z / 2 + 0.12, 0, 0], [1, 0.97, 1]),
        ),
        p,
        { outline: m },
      ),
    ));
  const Y = t ? 9 : n ? 7 : 5;
  (g.add(
    a(
      l('oR|hlFan', () =>
        L(
          Array.from({ length: Y }, (s, B) => {
            const S = -1.25 + (B / (Y - 1)) * 2.5,
              K = 0.42 - Math.abs(S) * 0.1;
            return T(
              [Math.sin(S) * 0.2, 0.32 + Math.cos(S) * 0.04, -0.14],
              [Math.sin(S), Math.cos(S), -0.35],
              K,
              0.05,
              5,
            );
          }),
        ),
      ),
      M,
      { outline: m },
    ),
  ),
    g.add(
      a(
        l('oR|hlTassels', () =>
          L(
            Array.from({ length: n ? 4 : 2 }, (s, B) => {
              const S = (n ? [-1.25, -0.62, 0.62, 1.25] : [-1.25, 1.25])[B],
                K = 0.42 - Math.abs(S) * 0.1;
              return X(o0(0.045, 5, 1), [
                Math.sin(S) * (0.2 + K),
                0.32 + Math.cos(S) * (0.04 + K) - 0.02,
                -0.14 - K * 0.33,
              ]);
            }),
          ),
        ),
        R.t(d0),
        { outline: !1 },
      ),
    ),
    g.add(
      a(
        l('oR|hlBeads', () => {
          const s = [],
            B = n ? [0.07, -0.02] : [0.04],
            S = t ? 9 : n ? 7 : 5;
          for (const [K, E] of B.entries())
            for (let A = 0; A < S; A++) {
              const V = -0.24 + (A / (S - 1)) * 0.48;
              s.push(X(t ? F(0.03, 6, 4) : o0(0.032, 4, 1), M0(V, E - 0, 0.035)));
            }
          if (n)
            for (let K = 0; K < S; K += 2) {
              const E = -0.24 + (K / (S - 1)) * 0.48;
              s.push(C(M0(E, 0.13, 0.03), M0(E, -0.04, 0.035), 0.008, 3));
            }
          return L(s);
        }),
        R.t(f),
        { outline: !1 },
      ),
    ),
    w.add(
      a(Kn(0.17, 0.38, 0.28, 0.06, 16), R.t(h, { side: A0 }), {
        pos: [0, 0.52, -0.01],
        scale: [1, 1, 0.92],
        outline: m,
      }),
    ),
    n &&
      w.add(
        a(
          l('oR|hlNecklace', () =>
            L(
              Array.from({ length: t ? 7 : 5 }, (s, B) => {
                const S = -0.8 + (B / ((t ? 7 : 5) - 1)) * 1.6,
                  K = 0.22;
                return T(
                  [Math.sin(S) * K, 0.28, Math.cos(S) * K * 0.92],
                  [Math.sin(S) * 0.3, -1, 0.3],
                  0.07,
                  0.02,
                  4,
                );
              }),
            ),
          ),
          M,
          { outline: !1 },
        ),
      ));
  const c = new v();
  (d.handR.add(c),
    (d.weaponR = c),
    c.add(
      a(
        l('oR|hlStaff', () =>
          L([
            C([0, -0.6, 0], [0.02, -0.15, 0], 0.03, 6, 0.032),
            C([0.02, -0.15, 0], [-0.02, 0.3, 0], 0.032, 6, 0.032),
            C([-0.02, 0.3, 0], [0.03, 0.62, 0], 0.032, 6, 0.036),
            C([0.03, 0.62, 0], [0.12, 0.72, 0], 0.03, 5, 0.026),
          ]),
        ),
        M,
        { outline: m },
      ),
    ),
    c.add(
      a(
        l('oR|hlGourd', () =>
          L([
            X(F(0.1, 10, 8), [0, 0.8, 0]),
            X(F(0.07, 10, 8), [0, 0.93, 0]),
            X(l0(0.022, 0.026, 0.05, 6), [0, 1, 0]),
          ]),
        ),
        R.t(i),
        { outline: m },
      ),
    ),
    c.add(
      a(
        l('oR|hlCord', () => X(Q(0.045, 0.015, 3, 10, 7), [0, 0.875, 0], [Z / 2, 0, 0])),
        R.t(d0),
        { outline: !1 },
      ),
    ));
  const b = [];
  for (const [s, B] of n
    ? [
        [0.12, 0.05],
        [0.1, -0.06],
      ]
    : [[0.12, 0]]) {
    const S = t0(new v());
    (S.position.set(s, 0.7, B),
      c.add(S),
      b.push(S),
      S.add(
        a(
          l('oR|hlBell', () =>
            L([
              C([0, 0, 0], [0, -0.06, 0], 0.006, 3),
              fn(
                [
                  [0.045, -0.12],
                  [0.04, -0.09],
                  [0.026, -0.06],
                  [0, -0.055],
                ],
                u0(8, 5, 6),
              ),
            ]),
          ),
          p,
          { outline: !1 },
        ),
      ));
  }
  const y = new I();
  return (
    y.position.set(0, 1.03, 0),
    c.add(y),
    (d.anchors.staffTip = y),
    (d.anchors.weaponTip = y),
    d.sec.push((s) => {
      const B = s.time + s.seed;
      for (let S = 0; S < b.length; S++)
        O0(b[S], d.spinG, 0.8, Math.sin(B * 3.1 + S * 2) * 0.25 + s.run * 0.5, Math.sin(B * 2.3 + S) * 0.2);
    }),
    s0(d, {
      style: 'hex',
      radius: 0.45,
      holdR: !0,
      runHz: 1.4,
      stride: 0.45,
      lean: 0.6,
      bob: 0.5,
      rest: x({
        SRX: -0.4,
        ERX: -0.9,
        SRZ: 0.3,
        WR: 0.05,
        SLX: -0.5,
        ELX: -1.2,
        SLZ: 0.25,
        TX: 0.3,
        BX: 0.06,
        HX: -0.25,
        KR: 0.15,
        KL: 0.15,
      }),
      opts: e,
      key: 'oniR_healer',
    })
  );
}
const sn = 0.17,
  ln = 0.29,
  dn = 0.19,
  ut = [0.55, 1.2, 1.9, 2.55],
  n0 = {
    atkW: x({ BY: 0.05, BX: -0.35, BF: -0.06, HX: -0.25, ERX: 0.6, X1: 0.3 }),
    atkS: x({ BY: -0.05, BX: 0.3, BF: 0.22, HX: 0.25, ERX: -0.1, X1: -0.1 }),
    cast: x({ BY: 0.04, BX: 0.25, BF: 0, HX: 0.1, ERX: 0.3, X1: -0.7 }),
    up: x({ BY: 0.1, BX: -0.55, HX: -0.3, ERX: 0.7, X1: 0.4 }),
    slam: x({ BY: -0.06, BX: 0.25, BF: 0.1, HX: 0.15, ERX: 0, X1: 0 }),
    hit: x({ BY: 0.03, BX: -0.3, BF: -0.12, HX: -0.3, ERX: 0.4, X1: 0.3, BZ: 0.2 }),
    dash: x({ BY: 0.16, BX: -0.2, BF: 0.2, HX: -0.1, ERX: 0.5, X1: 0.2 }),
    dead: x({ BY: 0, BX: 0, BZ: 0, BF: 0, BYAW: 0, HX: 0.3, ERX: 0.2, X1: 0.2 }),
  };
function ft(e, n) {
  n.fill(0);
  const t = e.time + e.seed,
    o = e.run;
  if (
    ((n[W.BY] =
      Math.sin(t * 3.1) * 0.006 + (e.base === 'run' ? Math.abs(Math.sin(e.runPh * 2)) * 0.02 * o : 0)),
    (n[W.BX] = 0.05 * o + Math.sin(t * 1.7) * 0.02),
    (n[W.HX] = Math.sin(t * 2.3) * 0.06),
    (n[W.ERX] = Math.max(0, Math.sin(t * 5.1)) ** 6 * 0.4),
    (n[W.X1] = 0.12 + Math.sin(t * 1.3) * 0.05 - o * 0.08),
    e.act)
  ) {
    const u = e.actT / e.actDur;
    switch (e.act) {
      case 'attack':
      case 'attack2':
        X0(n, n0.atkW, n0.atkS, $(0.3, 0.42, u), $(0, 0.1, u) * (1 - $(0.62, 1, u)));
        break;
      case 'cast':
        X0(n, n0.cast, n0.cast, 0, $(0, 0.12, u) * (1 - $(0.9, 1, u)));
        break;
      case 'castUp':
        X0(n, n0.up, n0.slam, $(0.72, 0.82, u), $(0, 0.15, u) * (1 - $(0.9, 1, u)));
        break;
      case 'hit':
        X0(n, n0.hit, n0.hit, 0, u < 0.2 ? $(0, 0.2, u) : 1 - $(0.2, 1, u));
        break;
      case 'dash':
        X0(n, n0.dash, n0.dash, 0, $(0, 0.15, u) * (1 - $(0.7, 1, u)));
        break;
    }
  }
  e.dead && X0(n, n0.dead, n0.dead, 0, 1);
}
function pt(e, n) {
  const t = e.p;
  (t.rig.position.set(0, e.pelvisY + n[W.BY], n[W.BF]),
    t.rig.rotation.set(n[W.BX], n[W.BYAW], n[W.BZ]),
    (t.neck.rotation.x = n[W.HX]),
    (t.jawR.rotation.y = -n[W.ERX]),
    (t.jawL.rotation.y = n[W.ERX]),
    (t.tailP.rotation.x = n[W.X1]));
}
function Rt(e) {
  const n = P.LV,
    t = 7916600,
    o = 10938474,
    u = 5678378,
    h = 5979336,
    r = un(1, dn),
    { M: f, rig: i } = r,
    d = f.t(t),
    R = f.t(q),
    w = f.t(h);
  i.add(
    a(
      l('oR|slThorax', () => X(F(0.12, 12, 8), [0, 0, 0.02], null, [1, 0.72, 1.1])),
      f.t(u),
      { outline: m0 },
    ),
  );
  const g = new v();
  (g.position.set(0, 0, 0.12), i.add(g), (r.neck = g));
  const p = new v();
  (g.add(p),
    (r.head = p),
    p.add(
      a(
        l('oR|slHead', () => X(F(0.075, 10, 8), [0, 0.01, 0.04], null, [1.1, 0.85, 1])),
        d,
        { outline: m },
      ),
    ));
  const M = n === 0 ? N(Sn) : x0(...wn),
    Y = [];
  for (const [H, z, U] of [
    [-0.035, 0.055, 0.022],
    [0.035, 0.055, 0.022],
    [-0.06, 0.03, 0.014],
    [0.06, 0.03, 0.014],
  ].slice(0, n ? 4 : 2)) {
    const D = new v();
    (D.position.set(H, z, 0.1),
      p.add(D),
      Y.push(D),
      D.add(a(n ? F(U, 8, 6) : o0(U * 1.2, 4, 1), M, { outline: !1, scale: [1, 1, 0.6] })));
  }
  r.eyes = Y;
  const c = l('oR|slFang', () => T([0, 0, 0], [0, -1, 0.35], 0.07, 0.016, 4));
  ((r.jawR = t0(new v())),
    r.jawR.position.set(-0.025, -0.02, 0.1),
    p.add(r.jawR),
    (r.jawL = t0(new v())),
    r.jawL.position.set(0.025, -0.02, 0.1),
    p.add(r.jawL),
    r.jawR.add(a(c, f.t(f0), { outline: !1 })),
    r.jawL.add(a(c, f.t(f0), { outline: !1 })));
  const b = t0(new v());
  (b.position.set(0, 0.02, -0.08), i.add(b), (r.tailP = b), (r.headTop = b));
  const y = [0, 0.05, -0.15],
    s = [0.17, 0.15, 0.2];
  (b.add(
    a(
      l('oR|slAbd', () => X(F(1, 14, 10), y, null, s)),
      d,
      { outline: m0 },
    ),
  ),
    b.add(
      a(
        l('oR|slBand', () =>
          X(Q(1, 0.035, 4, u0(18, 8, 10), 8), [y[0], y[1], y[2] - 0.03], null, [s[0] * 0.99, s[1] * 0.99, 1]),
        ),
        w,
        { outline: !1 },
      ),
    ),
    b.add(
      a(
        l('oR|slMarks', () =>
          L([
            X(o0(0.05, n ? 5 : 4, 1), [0, y[1] + s[1] * 0.93, y[2] + 0.06], null, [1, 0.35, 1.3]),
            ...(n
              ? [X(o0(0.035, 5, 1), [0, y[1] + s[1] * 0.75, y[2] - 0.12], [0.6, 0, 0], [1, 0.35, 1.3])]
              : []),
          ]),
        ),
        R,
        { outline: !1 },
      ),
    ));
  const B = l('oR|slFemur', () => C([0, 0, 0], [0, 0, sn], 0.028, 5, 0.024)),
    S = l('oR|slKnee', () => (n ? F(0.03, 6, 4) : o0(0.03, 4, 1))),
    K = l('oR|slTibia', () =>
      L([C([0, 0, 0], [0, 0, ln - 0.05], 0.022, 5, 0.014), T([0, 0, ln - 0.06], [0, 0, 1], 0.07, 0.014, 4)]),
    ),
    E = 0.6,
    A = 1.9,
    V = [];
  for (let H = 0; H < 8; H++) {
    const z = H < 4 ? -1 : 1,
      U = H % 4,
      D = z * ut[U],
      O = t0(new v());
    ((O.rotation.order = 'YXZ'),
      O.position.set(Math.sin(D) * 0.08, -0.01, Math.cos(D) * 0.09 + 0.02),
      i.add(O),
      O.add(a(B, f.t(o), { outline: m })));
    const J = t0(new v());
    (J.position.set(0, 0, sn),
      O.add(J),
      J.add(a(S, R, { outline: !1 })),
      J.add(a(K, d, { outline: m })),
      V.push({ side: z, k: U, psi: D, hip: O, knee: J, ph: ((U + (z > 0 ? 1 : 0)) % 2) * Z }));
  }
  const e0 = new I();
  (e0.position.set(0, -0.06, 0.13), p.add(e0));
  const k = new I();
  return (
    k.position.set(0, 0.04, 0.05),
    i.add(k),
    (r.anchors = { weaponTip: e0, head: p, chest: k, handR: e0, handL: e0, mouth: e0 }),
    r.joints.push(g, p, ...Y),
    r.sec.push((H) => {
      const z = H.time + H.seed,
        U = H.run,
        D = H.runPh,
        O = H.act ? H.actT / H.actDur : 0,
        J = H.act === 'castUp' ? h0(0, 0.15, O) * (1 - h0(0.72, 0.82, O)) : 0,
        _ = H.act === 'dash' ? h0(0, 0.15, O) * (1 - h0(0.7, 1, O)) : 0,
        j = H.deadAmt;
      for (const G of V) {
        const i0 = D * 2 + G.ph;
        let y0 = G.psi + Math.sin(i0) * 0.32 * U * G.side,
          R0 =
            E +
            Math.max(0, Math.cos(i0)) * 0.4 * U +
            Math.max(0, Math.sin(z * 2.3 + G.k * 1.7 + G.side)) ** 8 * 0.3 * (1 - U),
          g0 = A;
        (G.k < 2 && ((R0 = c0(R0, 1.25, J)), (g0 = c0(g0, 1, J)), (y0 = c0(y0, G.psi * 0.7, J))),
          (R0 = c0(R0, 0.25, _)),
          (g0 = c0(g0, 1.5, _)),
          (R0 = c0(R0, 1.1, j)),
          (g0 = c0(g0, 2.6, j)),
          (y0 = c0(y0, G.psi * 0.85, j)),
          G.hip.rotation.set(-R0, y0, 0),
          (G.knee.rotation.x = g0));
      }
    }),
    s0(r, {
      pose: ft,
      apply: pt,
      radius: 0.32,
      pelvisY: dn,
      runHz: 2.2,
      deadAxis: 'z',
      deadRot: Z * 0.92,
      deadLift: 0.36,
      opts: e,
      key: 'oniR_spiderling',
    })
  );
}
const rn = {
  blade: qn,
  archer: $n,
  runner: tt,
  flyer: et,
  shadow: at,
  brawler: it,
  oxhead: lt,
  firebug: ct,
  healer: ht,
  spiderling: Rt,
};
function yt(e, n = {}) {
  return (rn[e] || (e = 'blade'), Mn(n), rn[e](n));
}
export { kt as NOTES, St as STYLE, bt as WHO, yt as make };
