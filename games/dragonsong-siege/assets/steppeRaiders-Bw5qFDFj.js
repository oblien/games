import {
  g as Dt,
  V as v,
  Q as Pt,
  t as Gt,
  c as S0,
  G as Z,
  D as w0,
  as as j,
  h as Ot,
  e as Ct,
  k as $0,
  l as G0,
  i as vt,
  E as Ft,
  d as dt,
} from './three.module-DmVVhVvg.js';
import { K as g0 } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    begin: Kt,
    buildBiped: p0,
    beastBase: Nt,
    beastEyes: gt,
    finish: h0,
    geo: h,
    merged: b,
    xf: d,
    part: s,
    sph: _,
    cyl: t0,
    capsule: zt,
    boxG: E0,
    coneG: Nn,
    coneAt: O,
    rodBetween: $,
    ringG: B0,
    torusRaw: n0,
    gem: b0,
    sg: u0,
    sphPart: d0,
    bandG: It,
    K: T,
    mirror: lt,
    basic: tt,
    basicHDR: A0,
    J: I,
    outlineThin: W,
    outlineMed: a0,
    headStroke: zn,
    torsoR: _0,
    skirtGeo: In,
    featherGeo: m0,
    tailSeg: s0,
    quadG: jn,
    smooth: X0,
    poseHawk: jt,
    applyHawk: Ut,
    poseBiped: qt,
    applyBiped: St,
    HEAD_R: ct,
    TORSO_SZ: r0,
    STYLES: Un,
    SPIN: qn,
    HIT: Jn,
    DASH: Vn,
    BOW_W: ht,
    BOW_S: Jt,
    SP_W: Qn,
    SP_S: $n,
    CAST: te,
    CU_RAISE: ne,
    CU_SLAM: ee,
    furRollGeo: Vt,
    wHat: Qt,
    AY: mt,
    sabreGeo: wt,
    sabreHiltGeo: Mt,
    hornGeo: se,
  } = g0,
  p = Math.PI,
  U = p * 2,
  l0 = 0.92,
  i0 = 0.96;
function f() {
  return g0.LV;
}
const ae = {
    id: 'steppe',
    letter: 'B',
    name: { en: 'The Wild Steppe', vi: 'Thảo Nguyên' },
    pitch: {
      en: 'Clans of hunters riding to war: bright deel robes with contrasting sashes, white and grey fur, felt and leather, feather and bone trophies, painted shields and ribbons — open faces, braids and fur hats, every raider with its own colour and its own prop.',
      vi: 'Các thị tộc thợ săn cưỡi ngựa ra trận: áo deel rực rỡ thắt đai màu tương phản, lông thú trắng và xám, nỉ và da, chiến lợi phẩm bằng lông chim và xương, khiên vẽ hoa văn cùng dải lụa màu — mặt để trần, tóc tết, mũ lông, mỗi tên một màu riêng và một món đồ riêng.',
    },
  },
  oe = [
    'steppeBlade',
    'horseArcher',
    'torchRunner',
    'warEagle',
    'sandStalker',
    'grappler',
    'ironRider',
    'firePot',
    'drumShaman',
  ],
  ie = {
    steppeBlade: {
      en: 'A herdsman in a crimson deel and a white-fur hat with a red tassel, braids behind the ears, a curved sabre and a small round shield painted with a red sun — the plain, numerous foot soldier.',
      vi: 'Gã chăn ngựa mặc áo deel đỏ thắm, đội mũ lông trắng có tua đỏ, hai bím tóc sau tai, tay cầm loan đao và chiếc khiên tròn nhỏ vẽ mặt trời đỏ — lính bộ đông đảo, đơn giản nhất.',
    },
    horseArcher: {
      en: "A light rider in a turquoise deel and a fox-fur hat with an eagle feather, on a small grey steppe horse with a crimson saddle cloth; he draws a short horn bow from the saddle, even turned back over the horse's rump.",
      vi: 'Kỵ binh nhẹ mặc áo deel xanh ngọc, đội mũ lông cáo cắm lông đại bàng, cưỡi con ngựa thảo nguyên xám nhỏ phủ yên đỏ thắm; kéo cung sừng ngắn ngay trên yên, kể cả khi ngoái lại bắn qua mông ngựa.',
    },
    torchRunner: {
      en: 'A small, wiry runner in a soot-black jerkin with a long flame-red scarf streaming behind, holding a burning torch high, a bundle of spare torches on his back.',
      vi: 'Gã chạy việt dã nhỏ thó, mặc áo chẽn đen muội than, khăn đỏ lửa dài bay phía sau, giơ cao bó đuốc đang cháy, sau lưng gùi một bó đuốc dự phòng.',
    },
    warEagle: {
      en: 'A big dark-brown golden eagle with a tawny-gold nape and white tail band, a red-plumed leather hood and turquoise ribbons trailing from its jesses.',
      vi: 'Đại bàng vàng lớn lông nâu sẫm, gáy vàng óng, đuôi có dải trắng, đội mũ trùm da cắm chùm lông đỏ, dây buộc chân thả dải lụa xanh ngọc.',
    },
    sandStalker: {
      en: 'A crouched killer wrapped head to foot in dusk-grey cloth, only a band of face and two amber eyes showing, a short curved knife in each hand.',
      vi: 'Sát thủ khom mình, quấn kín từ đầu đến chân trong vải xám chiều tà, chỉ hở một dải mặt với đôi mắt hổ phách, mỗi tay một con dao cong ngắn.',
    },
    grappler: {
      en: "A bare-chested steppe wrestler in the open royal-blue wrestling jacket and red trunks, tall upturned boots and a pointed wrestler's cap — fists up, no weapon.",
      vi: 'Đô vật thảo nguyên cởi trần, khoác áo đấu vật hở ngực màu xanh lam đậm, quần đùi đỏ, ủng cao mũi cong và mũ nhọn của đô vật — giơ nắm đấm, tay không.',
    },
    ironRider: {
      en: 'An armoured lancer in iron lamellar over a deep-green deel, a spiked helmet with a red horsehair plume, on a black horse in green quilted barding and an iron face plate; his long lance carries a red tuft and ribbons.',
      vi: 'Thương kỵ mặc giáp vảy sắt ngoài áo deel xanh lục thẫm, mũ nhọn cắm chùm lông đuôi ngựa đỏ, cưỡi ngựa ô khoác giáp chần bông xanh lục và mặt nạ sắt; cây trường thương buộc túm lông đỏ và dải lụa.',
    },
    firePot: {
      en: 'A stocky carrier in a sooty white felt coat and a red headcloth, hugging a big black-glazed jar of burning oil with a turquoise rim and a flaming rag fuse.',
      vi: 'Gã vác lực lưỡng mặc áo nỉ trắng ám khói, quấn khăn đỏ, ôm khư khư chiếc vò lớn men đen viền xanh ngọc đựng dầu cháy, miệng nhét giẻ đang bốc lửa.',
    },
    drumShaman: {
      en: 'A drum shaman in a midnight-blue robe hung with ribbons of every colour, a fringed headdress crowned with feathers hiding the eyes, beating a small painted frame drum.',
      vi: 'Pháp sư trống mặc áo choàng xanh đêm treo đầy dải lụa đủ màu, mũ có tua rủ che mắt, đỉnh cắm lông chim, gõ chiếc trống khung nhỏ vẽ hoa văn.',
    },
  },
  e0 = 15449496,
  nt = 13407344,
  x0 = 1971732,
  Y0 = 5913126,
  I0 = 3482394,
  c0 = 15854818,
  F = 12589098,
  k0 = 8261664,
  R0 = 1746592,
  Et = 946028,
  D0 = 1928004,
  $t = 1197356,
  o0 = 14857283,
  P0 = 4870233,
  K0 = 8226449,
  et = 13884386,
  bt = 15656136,
  z0 = 5913638,
  tn = 4074012,
  q = 1906710,
  nn = 15229994,
  xt = 2377896,
  Bt = 1585010,
  st = { eyeColor: 1708560, eyeW: 0.066, eyeH: 0.082, eyeY: -0.03 },
  f0 = () => h('sR|head', () => d(f() === 0 ? new Ct(ct, 10, 6) : _(ct, 24, 18), null, null, [1, l0, i0]));
function L0(n, t, o, r = 0.034, e = 0, u = 0, i = 0, a = !1) {
  n.torso.add(
    s(B0(_0(o, n.tw) + i, r, 5, f() === 2 ? 26 : 16, 10), n.M.t(t), {
      outline: a,
      pos: [0, o, 0],
      rot: [p / 2 + e, u, 0],
      scale: [1, r0, 1],
    }),
  );
}
function Q0(n, t, o = 0.6, r = 0.024, e = 0.24) {
  n.torso.add(
    s(B0(_0(e, n.tw) - 0.01, r, 5, 26, 10), n.M.t(t), {
      outline: !1,
      pos: [0, e, 0],
      rot: [p / 2, o, 0],
      scale: [1, r0, 1],
    }),
  );
}
function en(n, t, o, r = 0.02) {
  const e = f() < 2 ? o.filter((u, i) => i % 2 === 0) : o;
  return h('sR|lam|' + n + '|' + t, () =>
    b(
      e.map((u) =>
        d(n0(_0(u, t) + 0.008, r, 4, f() === 2 ? 24 : 15, 8), [0, u, 0], [p / 2, 0, 0], [1, r0, 1]),
      ),
    ),
  );
}
function j0(n, t) {
  const { M: o, torso: r } = n,
    e = h('sR|deelFlap|' + n.tw, () => {
      const u = u0(8, 3, 5),
        i = [];
      for (let R = 0; R <= u; R++) {
        const S = R / u;
        i.push([0.15 - S * 1.25, 0.46 - S * 0.26]);
      }
      const a = [],
        c = [],
        B = [];
      for (let R = 0; R <= u; R++) {
        const [S, w] = i[R];
        for (const m of [-0.035, 0.035]) {
          const X = Math.min(0.47, w + m),
            M = _0(X, n.tw) + 0.012;
          a.push(Math.sin(S) * M, X, Math.cos(S) * M * r0);
          const g = new v(Math.sin(S), 0.2, Math.cos(S) / r0).normalize();
          c.push(g.x, g.y, g.z);
        }
        if (R) {
          const m = R * 2;
          B.push(m - 2, m, m - 1, m - 1, m, m + 1);
        }
      }
      const L = new $0();
      return (
        L.setAttribute('position', new G0(a, 3)),
        L.setAttribute('normal', new G0(c, 3)),
        L.setIndex(B),
        L
      );
    });
  (r.add(s(e, o.t(t), { outline: !1 })),
    f() === 2 &&
      r.add(
        s(B0(0.15, 0.03, 5, 18, 8), o.t(t), {
          outline: !1,
          pos: [0, 0.445, 0.005],
          rot: [p / 2 + 0.2, 0, 0],
          scale: [1, 0.92, 1],
        }),
      ));
}
function at(n, t) {
  f() < 2 ||
    n.head.add(
      s(
        h('sR|braids', () =>
          b(
            [-1, 1].map((o) =>
              d(n0(0.065, 0.026, 4, 10), [o * 0.34, -0.2, -0.16], [0.2, o * 0.9, 0], [0.8, 1.25, 1]),
            ),
          ),
        ),
        n.M.t(t),
        { outline: !1 },
      ),
    );
}
function O0(n, t, o, r, e = 0.22, u = 0.05, i = 0.045) {
  return r.map((a, c) =>
    s0(
      t,
      n.M.t(a),
      [o[0] + (c - (r.length - 1) / 2) * i, o[1], o[2] + (c % 2) * 0.006],
      u,
      e * (1 - (c % 3) * 0.12),
      0.016,
    ),
  );
}
function ot(n, t, o = 0.35, r = 1, e = 0.12) {
  const u = t.time + t.seed,
    i = t.run;
  for (let a = 0; a < n.length; a++) {
    const c = n[a];
    ((c.rotation.x =
      o + i * 0.9 * r + Math.sin(u * (2.3 + a * 0.37) + a) * 0.1 + Math.sin(u * (13 + a)) * 0.13 * i),
      (c.rotation.z = (a - (n.length - 1) / 2) * e + Math.sin(u * 1.7 + a * 2) * 0.05));
  }
}
function H0(n, t, o = 0.12, r = 0.85) {
  if (!n.act || !t.includes(n.act)) return 0;
  const e = n.actT / n.actDur;
  return X0(0, o, e) * (1 - X0(r, 1, e));
}
function it(n, t) {
  const o = Qt(n, {
    crown: t.crown,
    fur: t.fur,
    r: t.r ?? 0.47,
    theta: t.theta ?? 0.38,
    tilt: t.tilt ?? -0.22,
    y: t.y ?? 0.02,
    t: t.t ?? 0.075,
    sy: t.sy ?? 1.25,
    knob: t.knob,
    flaps: t.flaps,
  });
  if (t.peak && f() > 0) {
    const r = (t.r ?? 0.47) * l0 * (t.sy ?? 1.25);
    o.add(
      s(
        h(`sR|hatPeak|${t.peak}`, () => O([0, r - 0.06, 0], [0, 1, -0.12], t.peak, 0.13, 9)),
        n.M.t(t.crown),
        { outline: W },
      ),
    );
  }
  return o;
}
const C0 = 1.3,
  kt = 0.6 * C0,
  Tt = 0.36 * C0,
  ut = {
    FR: [-0.14, -0.1, 0.33, 0],
    FL: [0.14, -0.1, 0.33, 0],
    BR: [-0.14, -0.08, -0.33, 1],
    BL: [0.14, -0.08, -0.33, 1],
  };
function yt(n, t) {
  const { M: o, spinG: r } = n,
    e = f(),
    u = 'sR|horse|' + t.key,
    i = I(new Z());
  (i.position.set(0, kt, 0), r.add(i), n.rig.removeFromParent(), i.add(n.rig));
  const a = new Z();
  (a.scale.setScalar(C0), i.add(a));
  const c = o.t(t.coat),
    B = o.t(t.legs ?? t.coat),
    L = o.t(t.mane),
    R = o.t(t.hoof ?? 2366488);
  a.add(
    s(
      h(u + '|barrel', () =>
        b([
          d(_(1, e === 2 ? 18 : 14, 12), [0, 0, -0.02], null, [0.25, 0.26, 0.46]),
          d(_(1, e === 2 ? 14 : 12, 10), [0, 0.03, 0.27], null, [0.245, 0.27, 0.25]),
          d(_(1, e === 2 ? 14 : 12, 10), [0, 0.04, -0.3], null, [0.26, 0.27, 0.26]),
        ]),
      ),
      t.barding ? o.t(t.barding) : c,
      { outline: a0 },
    ),
  );
  const S = {};
  for (const K in ut) {
    const [l, D, P, J] = ut[K],
      z = I(new Z());
    (z.position.set(l, D, P),
      a.add(z),
      z.add(
        s(
          h('sR|legU' + J, () =>
            b(
              e < 2
                ? [
                    $(
                      [0, 0.04, J ? -0.02 : 0],
                      [0, -0.24, J ? -0.02 : 0],
                      J ? 0.095 : 0.085,
                      e ? 6 : 5,
                      0.055,
                    ),
                  ]
                : J
                  ? [
                      d(_(1, 12, 10), [0, -0.02, -0.02], null, [0.1, 0.15, 0.13]),
                      $([0, -0.06, -0.03], [0, -0.24, -0.02], 0.078, 8, 0.055),
                    ]
                  : [
                      d(_(1, 12, 10), [0, -0.02, 0], null, [0.095, 0.13, 0.11]),
                      $([0, -0.04, 0], [0, -0.24, 0], 0.075, 8, 0.055),
                    ],
            ),
          ),
          t.barding && t.legTop ? o.t(t.legTop) : c,
          { outline: W },
        ),
      ));
    const G = I(new Z());
    (G.position.set(0, -0.24, J ? -0.02 : 0),
      z.add(G),
      G.add(
        s(
          h('sR|legL', () =>
            b(
              e === 2
                ? [
                    d(_(0.058, 8, 6), [0, 0, 0]),
                    $([0, 0, 0], [0, -0.2 + 0.02, 0], 0.05, 7, 0.045),
                    d(_(0.06, 8, 6), [0, -0.2 + 0.02, 0.01], null, [1, 0.9, 1.1]),
                  ]
                : [$([0, 0.03, 0], [0, -0.2 + 0.01, 0], 0.055, e ? 6 : 5, 0.05)],
            ),
          ),
          B,
          { outline: W },
        ),
      ),
      G.add(
        s(
          h('sR|hoof', () => d(t0(0.06, 0.072, 0.07, 9), [0, -0.2 - 0.025, 0.012])),
          R,
          { outline: !1 },
        ),
      ),
      t.feather !== void 0 &&
        e > 0 &&
        G.add(
          s(
            h('sR|fetlockHair', () => O([0, -0.2 + 0.06, -0.02], [0, -1, -0.5], 0.09, 0.055, 6)),
            o.t(t.feather),
            { outline: !1 },
          ),
        ),
      (S[K] = [z, G]));
  }
  const w = I(new Z());
  (w.position.set(0, 0.1, 0.38),
    a.add(w),
    w.add(
      s(
        h(u + '|neck', () =>
          b([
            $([0, -0.05, -0.08], [0, 0.3, 0.16], 0.17, 12, 0.12),
            d(_(1, 12, 10), [0, 0, -0.02], null, [0.17, 0.2, 0.17]),
          ]),
        ),
        t.crinet ? o.t(t.crinet) : c,
        { outline: a0 },
      ),
    ));
  const m = I(new Z());
  (m.position.set(0.02, 0.33, 0.1),
    w.add(m),
    m.add(
      s(
        h('sR|mane', () => {
          const K = [d(_(1, 10, 8), [0, -0.17, -0.12], [0.62, 0, 0], [0.07, 0.24, 0.07])],
            l = e === 2 ? 6 : e ? 4 : 2;
          for (let D = 0; D < l; D++) {
            const P = D / (l - 1),
              J = -P * 0.33,
              z = -P * 0.24;
            K.push(O([0.03, J + 0.02, z], [0.75, -0.65, -0.15], 0.17 - P * 0.03, 0.065, 5));
          }
          return b(K);
        }),
        L,
        { outline: W },
      ),
    ));
  const X = I(new Z());
  (X.position.set(0, 0.3, 0.18), X.scale.setScalar(1.12), w.add(X));
  const M = 0.13,
    g = 0.14,
    A = 0.16;
  (X.add(
    s(
      h(u + '|head', () =>
        b([
          d(_(1, 16, 12), [0, 0.02, 0], null, [M, g, A]),
          $([0, 0, 0.04], [0, -0.17, 0.25], 0.115, 12, 0.09),
        ]),
      ),
      t.headColor !== void 0 ? o.t(t.headColor) : c,
      { outline: a0 },
    ),
  ),
    X.add(
      s(
        h('sR|muzzle', () => d(_(1, 12, 10), [0, -0.19, 0.27], [0.6, 0, 0], [0.098, 0.082, 0.1])),
        o.t(t.muzzle),
        { outline: W },
      ),
    ),
    e === 2 &&
      X.add(
        s(
          h('sR|nostrils', () =>
            b([d(_(0.018, 6, 4), [-0.05, -0.2, 0.355]), d(_(0.018, 6, 4), [0.05, -0.2, 0.355])]),
          ),
          tt(1708562),
          { outline: !1 },
        ),
      ),
    (e > 0 || !t.lowBare) &&
      X.add(
        s(
          h('sR|ears', () =>
            b([
              O([-0.065, 0.12, -0.05], [-0.25, 1, -0.15], 0.13, 0.045, 5),
              O([0.065, 0.12, -0.05], [0.25, 1, -0.15], 0.13, 0.045, 5),
            ]),
          ),
          t.headColor !== void 0 ? o.t(t.headColor) : c,
          { outline: W },
        ),
      ),
    X.add(
      s(
        h('sR|forelock', () =>
          b([
            O([0, 0.13, -0.02], [0, 0.4, 1], 0.17, 0.06, 5),
            O([0.03, 0.12, -0.04], [0.5, 0.1, 1], 0.14, 0.05, 5),
          ]),
        ),
        L,
        { outline: !1 },
      ),
    ));
  const H = gt(X, {
    abc: [M, g, A],
    x: 0.105,
    y: 0.035,
    w: 0.032,
    h: 0.036,
    pupil: 1313800,
    iris: 4860440,
    roll: 0.1,
    brow:
      e === 2 ? { y: 0.085, x: 0.095, r: 0.011, len: 0.05, angle: 0.3, color: 1709076, lift: 0.006 } : void 0,
  });
  e > 0 &&
    X.add(
      s(
        h('sR|bridle', () =>
          b([
            d(n0(0.1, 0.014, 3, e === 2 ? 14 : 9), [0, -0.13, 0.21], [p / 2 + 0.95, 0, 0], [1.05, 1, 1]),
            ...(e === 2 ? [d(n0(0.14, 0.013, 3, 14), [0, 0.02, -0.02], [0.35, 0, 0], [1.02, 1.05, 1])] : []),
          ]),
        ),
        o.t(t.bridle ?? I0),
        { outline: !1 },
      ),
    );
  const x = I(new Z());
  (x.position.set(0, -0.12, 0.02),
    X.add(x),
    x.add(
      s(
        h('sR|tassel', () =>
          b([d(_(0.03, 6, 5), [0, -0.01, 0]), O([0, -0.02, 0], [0, -1, 0], 0.14, 0.045, 6)]),
        ),
        o.t(t.tassel ?? F),
        { outline: !1 },
      ),
    ));
  const k = new j();
  (k.position.set(0, -0.18, 0.22), X.add(k));
  const E = new j();
  (E.position.set(0, -0.19, 0.36), X.add(E));
  const Y = I(new Z());
  (Y.position.set(0, 0.16, -0.54),
    a.add(Y),
    Y.add(
      s(
        h('sR|tail1', () =>
          b(
            e
              ? [
                  $([0, 0.02, 0.02], [0, -0.12, 0], 0.045, 6, 0.06),
                  d(_(1, 10, 8), [0, -0.15, -0.005], null, [0.08, 0.13, 0.07]),
                ]
              : [$([0, 0.02, 0.02], [0, -0.21, 0], 0.05, 4, 0.08)],
          ),
        ),
        L,
        { outline: W },
      ),
    ));
  const y = I(new Z());
  (y.position.set(0, -0.2, 0),
    Y.add(y),
    y.add(
      s(
        h('sR|tail2', () =>
          b([
            d(_(1, 10, 8), [0, -0.1, 0], null, [0.095, 0.16, 0.075]),
            O([0, -0.18, 0], [0, -1, 0], 0.16, 0.08, 6),
          ]),
        ),
        L,
        { outline: W },
      ),
    ),
    a.add(
      s(
        h(u + '|cloth', () =>
          d(d0(1, 16, 6, 0, U, 0, p * 0.36, 8, 2, 10, 3), [0, 0, 0], null, [0.262, 0.272, 0.27]),
        ),
        o.t(t.cloth),
        { outline: !1 },
      ),
    ),
    e > 0 &&
      a.add(
        s(
          h(u + '|clothTrim', () =>
            d(
              n0(1, 0.06, 3, e === 2 ? 18 : 14),
              [0, 0.272 * Math.cos(p * 0.36), 0],
              [p / 2, 0, 0],
              [0.262 * Math.sin(p * 0.36) + 0.004, 0.27 * Math.sin(p * 0.36) + 0.004, 0.25],
            ),
          ),
          o.t(t.trim),
          { outline: !1 },
        ),
      ),
    a.add(
      s(
        h('sR|saddle', () =>
          b([
            ...(e ? [d(_(1, 12, 6), [0, 0.27, -0.01], null, [0.15, 0.05, 0.18])] : []),
            d(E0(0.17, 0.12, 0.05), [0, 0.32, 0.15], [-0.25, 0, 0]),
            d(E0(0.2, 0.1, 0.05), [0, 0.31, -0.17], [0.3, 0, 0]),
          ]),
        ),
        o.t(t.saddle ?? k0),
        { outline: W },
      ),
    ));
  const N = {
    hb: i,
    hs: a,
    neck: w,
    head: X,
    mane: m,
    tail: Y,
    tail2: y,
    tassel: x,
    legs: S,
    bit: k,
    muzzleTip: E,
    eyes: H,
    spinG: r,
  };
  return (
    (n.eyes = [...(n.eyes || []), ...H]),
    (n.joints = [...(n.joints || [])]),
    (n.anchors.mount = E),
    (n.anchors.bit = k),
    N
  );
}
const sn = { atk: 0, cast: 0, up: 0, spin: 0, dash: 0, hit: 0 };
function Ht(n, t, o, r = {}) {
  const e = t.time + t.seed,
    u = t.run,
    i = t.runPh,
    a = t.act ? t.actT / t.actDur : 0,
    c = n.W || (n.W = { ...sn }),
    B = {
      atk: H0(t, ['attack', 'attack2', 'cast'], 0.15, 0.8),
      up: H0(t, ['castUp'], 0.15, 0.85),
      spin: H0(t, ['spin'], 0.1, 0.88),
      dash: H0(t, ['dash'], 0.1, 0.85),
      hit: t.act === 'hit' ? (a < 0.2 ? X0(0, 0.2, a) : 1 - X0(0.2, 1, a)) : 0,
    },
    L = o > 0 ? 1 - Math.exp(-14 * o) : 1;
  for (const l in B) c[l] += (B[l] - c[l]) * L;
  const R = t.deadAmt,
    S = 1 - X0(0, 0.6, R);
  let w = Math.sin(e * 1.3) * 0.006,
    m = 0,
    X = Math.sin(e * 0.45) * 0.02,
    M = 0,
    g = -0.02 + Math.sin(e * 0.4) * 0.06,
    A = Math.sin(e * 0.31) * 0.18,
    H = 0,
    x = 0.22,
    k = 0,
    E = 0.08;
  k = Math.pow(Math.max(0, Math.sin(e * 0.9 + 1)), 10) * Math.sin(e * 15) * 0.7;
  const y = n.LG || (n.LG = { FR: [0, 0], FL: [0, 0], BR: [0, 0], BL: [0, 0] }),
    N = X0(0.2, 0.6, Math.sin(e * 0.23 + 2));
  ((y.FR[0] = 0),
    (y.FR[1] = 0),
    (y.FL[0] = 0),
    (y.FL[1] = 0),
    (y.BR[0] = 0),
    (y.BR[1] = 0),
    (y.BL[0] = 0.1 * N),
    (y.BL[1] = 0.45 * N),
    (X += N * 0.03));
  const K = (l, D, P) => {
    if (P <= 0) return;
    const J = { FR: 0.55, FL: 0, BR: 0.45, BL: 0 };
    for (const z in y) {
      const G = z[0] === 'B',
        C = l + J[z] + (G ? 0 : p * 0.9),
        V = G ? -D * 0.8 * Math.sin(C) : -D * Math.sin(C),
        Q = G ? -0.9 * D * Math.max(0, Math.cos(C)) : 1.5 * D * Math.max(0, Math.cos(C));
      ((y[z][0] += (V - y[z][0]) * P), (y[z][1] += (Q - y[z][1]) * P));
    }
    ((w += (0.045 + 0.05 * Math.sin(l + 0.4)) * P),
      (m += 0.1 * Math.sin(l - 1.2) * D * P),
      (g += (0.16 - 0.14 * Math.sin(l - 0.6) - g * 0.6) * P),
      (A *= 1 - P * 0.85),
      (x += (1.15 + 0.18 * Math.sin(l * 2) - x) * P),
      (E += (0.25 + 0.2 * Math.sin(l * 2 - 1) - E) * P),
      (k = k * (1 - P) + Math.sin(l) * 0.15 * P));
  };
  if (
    (K(i, 0.85, u * (1 - c.dash)),
    c.dash > 0 &&
      (K(t.time * U * 2.9, 1.05, c.dash),
      (w -= 0.035 * c.dash),
      (g += 0.3 * c.dash),
      (M += 0.18 * c.dash * Math.sin(Math.min(1, a) * p))),
    c.atk > 0)
  ) {
    const l = Math.sin(Math.min(1, a * 1.6) * p) * c.atk;
    ((y.FR[0] += -0.45 * l),
      (y.FR[1] += 1.1 * l),
      (g -= 0.32 * l * (0.5 + 0.5 * Math.sin(a * 12))),
      (m -= 0.03 * l));
  }
  if (c.up > 0) {
    const l = c.up,
      D = 0.34 * l;
    ((m -= D),
      (w += Math.sin(D) * 0.34 + 0.03 * l),
      (M -= 0.06 * l),
      (y.BR[0] += D * 0.9),
      (y.BL[0] += D * 0.9),
      (y.BR[1] -= 0.15 * l),
      (y.BL[1] -= 0.15 * l));
    const P = Math.sin(e * 9);
    ((y.FR[0] += (-0.7 + 0.25 * P) * l),
      (y.FR[1] += 1.4 * l),
      (y.FL[0] += (-0.55 - 0.25 * P) * l),
      (y.FL[1] += 1.5 * l),
      (g -= 0.5 * l),
      (x += 0.2 * l));
  }
  if (c.spin > 0) {
    const l = c.spin,
      D = t.time * U * 3.2;
    ((y.FR[0] += Math.sin(D) * 0.45 * l),
      (y.FR[1] += Math.max(0, Math.cos(D)) * 0.9 * l),
      (y.FL[0] += Math.sin(D + p) * 0.45 * l),
      (y.FL[1] += Math.max(0, Math.cos(D + p)) * 0.9 * l),
      (y.BR[0] += Math.sin(D + p) * 0.3 * l),
      (y.BL[0] += Math.sin(D) * 0.3 * l),
      (X += 0.13 * l),
      (A += 0.55 * l),
      (g -= 0.1 * l),
      (x += 0.6 * l));
  }
  if (c.hit > 0) {
    const l = c.hit;
    ((g -= 0.45 * l),
      (m -= 0.12 * l),
      (X -= 0.05 * l),
      (M -= 0.06 * l),
      (x -= 0.18 * l),
      (y.FR[0] -= 0.25 * l),
      (y.FL[0] -= 0.15 * l),
      (y.FR[1] += 0.5 * l));
  }
  if (R > 0) {
    const l = X0(0, 1, R);
    ((w *= 1 - l),
      (m *= 1 - l),
      (X *= 1 - l),
      (M *= 1 - l),
      (g += (0.55 - g) * l),
      (A *= 1 - l),
      (x += (0.5 - x) * l),
      (k *= 1 - l),
      (E *= 1 - l));
    const D = { FR: [-0.35, 0.6], FL: [-0.1, 0.25], BR: [0.35, -0.5], BL: [0.15, -0.2] };
    for (const P in y) ((y[P][0] += (D[P][0] - y[P][0]) * l), (y[P][1] += (D[P][1] - y[P][1]) * l));
  }
  (n.hb.position.set(0, kt + w * C0, M * C0),
    n.hb.rotation.set(m, 0, X),
    n.neck.rotation.set(g - m * 0.6, A, 0),
    n.head.rotation.set(H + 0.32 - g * 0.45, 0, 0));
  for (const l in y) ((n.legs[l][0].rotation.x = y[l][0]), (n.legs[l][1].rotation.x = y[l][1]));
  if (
    (n.tail.rotation.set(x, k, 0),
    n.tail2.rotation.set(E, k * 0.6, 0),
    n.mane.rotation.set(
      -(u * (1 - c.dash) + c.dash) * 0.45 * S - Math.sin(e * 9) * 0.06 * Math.max(u, c.dash),
      0,
      0.1 * Math.sin(e * 1.3),
    ),
    n.tassel.rotation.set(0.15 + u * 0.6 + Math.sin(e * 7) * 0.15 * u + Math.sin(e * 1.9) * 0.08, 0, 0),
    t.act === 'spin')
  ) {
    const l = Math.max(1, Math.round(t.actDur / 0.55)),
      D = X0(0, 1, a) * U * l;
    ((t.spinAng = D % U), (n.spinG.rotation.y = t.spinAng));
  }
  return c;
}
const y0 = { LRX: -0.75, LLX: -0.75, LRZ: 0.95, LLZ: 0.95, KR: 0.85, KL: 0.85 };
function At(n) {
  return (t, o) => {
    qt(t, o);
    const r = g0.CI;
    ((o[r.LRX] = y0.LRX),
      (o[r.LLX] = y0.LLX),
      (o[r.LRZ] = y0.LRZ),
      (o[r.LLZ] = y0.LLZ),
      (o[r.KR] = y0.KR),
      (o[r.KL] = y0.KL));
    const e = t.run;
    e > 0.001 &&
      !t.dead &&
      ((o[r.BY] += e * (0.03 + 0.03 * Math.sin(t.runPh + 2.2))),
      (o[r.BX] += e * 0.04 * Math.sin(t.runPh + 1)),
      (o[r.BYAW] *= 0.3));
  };
}
function Wt(n, t) {
  const o = f(),
    r = o === 2 ? 9 : o ? 6 : 4,
    e = h('sR|riderThigh', () =>
      b(
        [-1, 1].flatMap((a) => [
          $([a * 0.1, -0.05, 0], [a * 0.27, -0.13, 0.12], 0.085, r, 0.072),
          ...(o ? [d(_(0.072, r, Math.max(3, r - 3)), [a * 0.27, -0.13, 0.12])] : []),
        ]),
      ),
    ),
    u = h('sR|riderBoot', () =>
      b(
        [-1, 1].flatMap((a) => [
          $([a * 0.27, -0.13, 0.12], [a * 0.31, -0.34, 0.05], 0.068, r, 0.062),
          o
            ? d(_(1, r, Math.max(3, r - 3)), [a * 0.315, -0.37, 0.09], [0, a * 0.25, 0], [0.075, 0.06, 0.13])
            : d(b0(1, 5, 1), [a * 0.315, -0.37, 0.09], [0, a * 0.25, 0], [0.075, 0.06, 0.13]),
        ]),
      ),
    ),
    i = h('sR|riderToe', () =>
      b(
        [-1, 1].flatMap((a) => [
          O([a * 0.33, -0.385, 0.18], [a * 0.15, 0.55, 1], 0.1, 0.045, 6),
          ...(o ? [d(t0(0.064, 0.064, 0.03, r), [a * 0.29, -0.16, 0.115], [0.4, 0, -a * 0.25])] : []),
        ]),
      ),
    );
  (n.rig.add(s(e, n.M.t(t.thigh), { outline: W })),
    n.rig.add(s(u, n.M.t(t.boot), { outline: W })),
    n.rig.add(s(i, n.M.t(t.toe), { outline: !1 })));
}
function Zt(n, t, o) {
  const r = I(new Z());
  return (
    t.add(r),
    f() > 0 && r.add(s(t0(0.008, 0.008, 1, 4), tt(o), { outline: !1, cast: !1, pos: [0, 0.5, 0] })),
    r
  );
}
const U0 = new v(),
  q0 = new v(),
  J0 = new v();
function an(n, t, o) {
  J0.subVectors(o, t);
  const r = Math.max(1e-4, J0.length());
  (n.position.copy(t), n.quaternion.setFromUnitVectors(mt, J0.multiplyScalar(1 / r)), n.scale.set(1, r, 1));
}
function _t(n, t, o) {
  (t.bit.getWorldPosition(U0),
    o.getWorldPosition(q0),
    t.hb.worldToLocal(U0),
    t.hb.worldToLocal(q0),
    an(n, U0, q0));
}
const N0 = [0.27, -0.12];
function on() {
  return h('sR|recurve', () => {
    const n = f(),
      t = n === 2 ? 6 : 4,
      o =
        n === 2
          ? [
              [0, 0],
              [0.1, -0.025],
              [0.19, -0.075],
              [0.25, -0.115],
              [0.3, -0.085],
              [0.33, -0.03],
            ]
          : n
            ? [
                [0.03, 0],
                [0.16, -0.055],
                [0.25, -0.115],
                [0.33, -0.03],
              ]
            : [
                [0.03, 0],
                [0.25, -0.115],
                [0.33, -0.03],
              ],
      r =
        n === 2
          ? [0.026, 0.024, 0.021, 0.018, 0.015, 0.012]
          : n
            ? [0.027, 0.023, 0.018, 0.012]
            : [0.028, 0.02, 0.013],
      e = [d(t0(0.032, 0.032, 0.11, 7), [0, 0, 0])];
    for (const u of [1, -1])
      for (let i = 0; i < o.length - 1; i++)
        e.push($([0, u * o[i][0], o[i][1]], [0, u * o[i + 1][0], o[i + 1][1]], r[i], n ? t : 3, r[i + 1]));
    return b(e);
  });
}
function rn() {
  return h('sR|arrow', () =>
    b([
      d(new S0(0.009, 0.009, 0.56, u0(5, 3, 4)), [0, 0.28, 0]),
      d(new dt(0.024, 0.07, u0(6, 4, 4)), [0, 0.59, 0]),
      d(new dt(0.028, 0.08, u0(4, 3, 4)), [0, 0.06, 0]),
    ]).rotateX(p / 2),
  );
}
const dn = T({
    SLX: -1.55,
    SLZ: 0.05,
    ELX: -0.02,
    WL: 0,
    SRX: -1.45,
    SRZ: -0.45,
    ERX: -2.05,
    TY: 2.2,
    HY: 0.55,
    HX: -0.05,
    BX: -0.12,
    BYAW: 0.25,
    X1: 1,
  }),
  ln = T({
    SLX: -1.55,
    SLZ: 0.05,
    ELX: -0.02,
    WL: 0,
    SRX: -1,
    SRZ: 0.75,
    ERX: -1,
    TY: 2.2,
    HY: 0.55,
    HX: -0.05,
    BX: -0.12,
    BYAW: 0.25,
    X1: 0,
  }),
  cn = {
    atk: [T({ BX: 0.05 }, ht), T({ BX: 0 }, Jt)],
    atk2: [dn, ln],
    cast: T({ X1: 1, BX: 0.05 }, ht),
    castUp: [
      T({
        SLX: -2.6,
        SLZ: 0.1,
        ELX: -0.05,
        WL: 0,
        SRX: -2.3,
        SRZ: -0.3,
        ERX: -1.6,
        TY: -0.6,
        HY: 0.4,
        HX: -0.45,
        BX: 0.08,
        X1: 1,
      }),
      T({
        SLX: -2.6,
        SLZ: 0.1,
        ELX: -0.05,
        WL: 0,
        SRX: -1.6,
        SRZ: 0.9,
        ERX: -0.6,
        TY: -0.6,
        HY: 0.4,
        HX: -0.4,
        BX: 0.08,
        X1: 0,
      }),
    ],
    spin: T({ SLX: -1.3, SLZ: 0.5, ELX: -0.2, SRX: -1, SRZ: 0.9, ERX: -0.5, TY: 0.4, BX: 0.12, HX: 0.1 }),
    hit: T({
      BX: -0.32,
      BY: 0.02,
      HX: -0.35,
      TX: -0.12,
      SRZ: 0.6,
      SLZ: 0.6,
      SRX: -0.4,
      SLX: -0.4,
      ERX: -0.9,
      ELX: -0.9,
    }),
    dash: T({
      BX: 0.42,
      BY: 0.02,
      HX: -0.4,
      TX: 0.12,
      SLX: -0.9,
      SLZ: 0.1,
      ELX: -0.6,
      SRX: -0.8,
      SRZ: 0.2,
      ERX: -0.9,
    }),
  };
function hn(n) {
  const t = R0,
    o = Et,
    r = F,
    e = p0({
      scale: 0.94,
      tw: 0.96,
      top: t,
      skirt: { color: t, bot: 0.34, len: 0.17, jag: 0 },
      legs: null,
      arms: { upper: t, shoulder: t, forearm: t, hand: e0 },
      face: {
        skin: e0,
        ...st,
        iris: 3810324,
        brow: { color: x0, angle: 0.32, r: 0.02, len: 0.085, dy: 0.035 },
        mouth: 'flat',
        mouthColor: 8010282,
      },
      headGeo: f0,
    }),
    { M: u, torso: i, head: a } = e,
    c = yt(e, {
      key: 'grey',
      coat: 14474454,
      legs: 9343382,
      mane: 4869461,
      muzzle: 6973040,
      cloth: F,
      trim: o0,
      saddle: tn,
      tassel: R0,
      bridle: k0,
      feather: 15658730,
    });
  (Wt(e, { thigh: t, boot: q, toe: F }),
    it(e, { crown: F, fur: c0, knob: R0, sy: 1.3, theta: 0.36, peak: 0.16 }));
  const B = new Z();
  (B.position.set(-0.16, 0.42, -0.2),
    B.rotation.set(-0.35, 0, 0.35),
    a.add(B),
    B.add(
      s(
        h('sR|eagleFeather', () => b([d(m0(0.38, 0.1, 0.012), [0, 0, 0], [0, 0, p / 2])])),
        u.t(3811872),
        { outline: W },
      ),
    ),
    f() > 0 &&
      B.add(
        s(
          h('sR|eagleFeatherTip', () => d(m0(0.14, 0.085, 0.014), [0, 0.25, 0], [0, 0, p / 2])),
          u.t(c0),
          { outline: !1 },
        ),
      ),
    at(e, x0),
    j0(e, o),
    L0(e, r, 0.04, 0.045));
  const L = s0(e.rig, u.t(r), [0.16, 0.03, -0.2], 0.07, 0.2, 0.018),
    R = new Z();
  (R.position.set(-0.27, 0.05, -0.08),
    R.rotation.set(0.5, 0, 0.25),
    i.add(R),
    R.add(
      s(
        h('sR|haQuiver', () => d(t0(0.065, 0.05, 0.3, 8), [0, 0, 0], null, [1, 1, 0.7])),
        u.t(Y0),
        { outline: W },
      ),
    ),
    f() > 0 &&
      R.add(
        s(
          h('sR|haFletch', () =>
            b(
              [
                [-0.02, 0.01],
                [0.02, -0.01],
                [0, 0.02],
              ].map(([l, D], P) => O([l, 0.15, D], [l, 1, D], 0.1 + P * 0.02, 0.022, 4)),
            ),
          ),
          u.t(c0),
          { outline: !1 },
        ),
      ));
  const S = new Z();
  (S.scale.setScalar(1.3),
    e.handL.add(S),
    (e.weaponL = S),
    S.add(s(on(), u.t(5906966), { outline: W })),
    f() > 0 &&
      S.add(
        s(
          h('sR|bowWrap', () =>
            b([d(t0(0.036, 0.036, 0.04, 7), [0, 0.07, 0]), d(t0(0.036, 0.036, 0.04, 7), [0, -0.07, 0])]),
          ),
          u.t(bt),
          { outline: !1 },
        ),
      ));
  const w = tt(15854296),
    m = I(new Z()),
    X = I(new Z());
  f() > 0 &&
    (m.add(s(t0(0.006, 0.006, 1, 4), w, { outline: !1 })),
    X.add(s(t0(0.006, 0.006, 1, 4), w, { outline: !1 })),
    S.add(m, X));
  const M = I(new Z());
  (S.add(M), M.add(s(rn(), u.t(14866623), { outline: W, cast: !1 })));
  const g = new j();
  (S.add(g), (e.anchors.weaponTip = g));
  const A = Zt(e, c.hb, I0),
    H = new j();
  (H.position.set(0, 0.36, 0.17), c.hs.add(H), (e.anchors.pommel = H));
  const x = new v(0, N0[0], N0[1]),
    k = new v(0, -0.27, N0[1]),
    E = new v(),
    Y = new v(0, 0, N0[1]),
    y = new v(),
    N = (l, D, P) => {
      y.subVectors(P, D);
      const J = y.length();
      (l.position.addVectors(D, P).multiplyScalar(0.5),
        l.quaternion.setFromUnitVectors(mt, y.multiplyScalar(1 / J)),
        l.scale.set(1, J, 1));
    },
    K = g0.CI.X1;
  return (
    e.sec.push((l, D) => {
      Ht(c, l, D);
      const P =
        l.act === 'attack' || l.act === 'attack2' || l.act === 'cast' || l.act === 'castUp'
          ? Math.max(0, Math.min(1, l.P[K]))
          : 0;
      (e.handR.getWorldPosition(E),
        S.worldToLocal(E),
        (E.x = 0),
        E.z > Y.z && (E.z = Y.z),
        E.lerpVectors(Y, E, P),
        f() > 0 && (N(m, x, E), N(X, E, k)));
      const J = l.act ? l.actT / l.actDur : 1,
        z = P > 0.3 && !!l.act && (l.act === 'cast' || J < (l.act === 'castUp' ? 0.8 : 0.42));
      (M.scale.setScalar(z ? 1 : 0), M.position.copy(E), g.position.set(0, E.y, E.z + 0.63), _t(A, c, H));
      const G = l.time + l.seed;
      L.rotation.x = 0.3 + l.run * 0.9 + Math.sin(G * 2.1) * 0.08 + Math.sin(G * 13) * 0.12 * l.run;
    }),
    (e.preBake = () => {
      M.scale.setScalar(1);
    }),
    h0(e, {
      styleObj: cn,
      radius: 0.75,
      holdR: !0,
      holdL: !0,
      runHz: 1.9,
      stride: 0,
      lean: 0.25,
      bob: 0,
      pelvisY: Tt,
      pose: At(),
      apply: St,
      deadAxis: 'z',
      deadLift: 0.24,
      rest: T({ SLX: -0.75, SLZ: 0.12, ELX: -0.7, WL: 0.35, SRX: -0.45, SRZ: 0.2, ERX: -0.95, HX: 0.04 }),
      deadKeys: T({
        BX: 0.35,
        BY: 0,
        BZ: -0.15,
        BYAW: 0,
        BF: 0,
        TX: 0.2,
        TY: 0,
        TZ: 0,
        HX: 0.5,
        HY: 0.3,
        HZ: 0,
        SRX: 0.3,
        SLX: -0.5,
        SRZ: 0.9,
        SLZ: 1,
        SRY: 0,
        SLY: 0,
        ERX: -0.3,
        ELX: -0.4,
        X1: 0,
      }),
      opts: n,
      key: 'sR_horseArcher',
    })
  );
}
const M0 = 1.72;
function un() {
  return h('sR|lance', () => b([$([0, -0.62, 0], [0, M0 - 0.2, 0], 0.03, 7, 0.026)]));
}
function Rn() {
  return h('sR|lanceHead', () =>
    b([
      O([0, M0 - 0.22, 0], [0, 1, 0], 0.24, 0.04, 6),
      ...(f()
        ? [d(t0(0.035, 0.035, 0.05, 6), [0, M0 - 0.24, 0]), d(t0(0.032, 0.032, 0.06, 6), [0, -0.6, 0])]
        : []),
    ]),
  );
}
const pn = T({
    SRX: -0.35,
    SRZ: 0.25,
    ERX: -1.55,
    WR: 1.5,
    TY: -0.5,
    HY: 0.35,
    BX: -0.12,
    SLX: -0.7,
    SLZ: 0.2,
    ELX: -1,
  }),
  fn = T({
    SRX: -1.45,
    SRZ: 0.05,
    ERX: -0.05,
    WR: 1.5,
    TY: 0.45,
    HY: -0.35,
    BX: 0.3,
    BF: 0.08,
    SLX: -0.4,
    SLZ: 0.35,
    ELX: -1.1,
  }),
  Rt = T({
    SRX: -0.25,
    SRZ: 0.18,
    ERX: -1.2,
    WR: 1.45,
    TY: -0.15,
    HY: 0.1,
    TX: 0.12,
    SLX: -0.75,
    SLZ: 0.15,
    ELX: -1,
  }),
  Ln = {
    atk: [pn, fn],
    atk2: [
      T({ SRX: -2.6, SRZ: 0.3, ERX: -0.6, WR: 2.6, TY: -0.3, BX: -0.1, HX: 0.1, SLX: -0.7, ELX: -1 }),
      T({
        SRX: -1.2,
        SRZ: 0.5,
        ERX: -0.1,
        WR: 2.9,
        TY: 0.2,
        BX: 0.32,
        BZ: 0.12,
        HX: 0.35,
        SLX: -0.5,
        ELX: -1,
      }),
    ],
    cast: T({ BX: 0.12, TX: 0.1 }, Rt),
    castUp: [
      T({ SRX: -2.75, SRZ: 0.2, ERX: -0.2, WR: 0, HX: -0.4, BX: 0.1, TX: 0.04, SLX: -0.8, ELX: -1 }),
      T({ SRX: -1.4, SRZ: 0.1, ERX: -0.05, WR: 1.8, HX: -0.05, BX: 0.35, TX: 0.1, SLX: -0.6, ELX: -1 }),
    ],
    spin: T({ SRX: -1.4, SRZ: 1.2, ERX: -0.1, WR: 1.55, SLX: -0.6, SLZ: 0.4, ELX: -0.9, TY: 0.3, BX: 0.08 }),
    hit: T({
      BX: -0.28,
      HX: -0.3,
      TX: -0.1,
      SRZ: 0.45,
      SLZ: 0.5,
      SRX: -0.35,
      SLX: -0.5,
      ERX: -0.8,
      ELX: -0.9,
    }),
    dash: T({ BX: 0.3, HX: -0.25, TX: 0.12 }, Rt),
  };
function Xn(n) {
  const t = D0,
    o = F,
    r = p0({
      scale: 1.04,
      tw: 1.1,
      top: P0,
      skirt: { color: t, bot: 0.36, len: 0.18, jag: 0 },
      legs: null,
      arms: { upper: P0, shoulder: P0, forearm: t, hand: nt, cuff: f() === 2 ? K0 : void 0, thick: 1.06 },
      face: {
        skin: e0,
        ...st,
        iris: 2759184,
        brow: { color: x0, angle: 0.5, r: 0.024, len: 0.09, dy: 0.03 },
        mouth: 'frown',
        mouthColor: 6957602,
      },
      headGeo: f0,
    }),
    { M: e, torso: u, head: i, tw: a } = r,
    c = yt(r, {
      key: 'iron',
      coat: 2761248,
      legs: 2300954,
      mane: 1183760,
      muzzle: 3813420,
      cloth: k0,
      trim: o0,
      saddle: q,
      barding: D0,
      legTop: D0,
      crinet: D0,
      headColor: 2761248,
      tassel: F,
      bridle: K0,
    });
  (Wt(r, { thigh: t, boot: q, toe: F }),
    c.hs.add(
      s(
        h('sR|barding', () => {
          const g = new S0(1, 1.06, 1, u0(18, 8, 11), 1, !0);
          return d(g, [0, -0.12, -0.02], null, [0.275, 0.24, 0.6]);
        }),
        e.t(D0, { side: w0 }),
        { outline: W },
      ),
    ),
    f() > 0 &&
      (c.hs.add(
        s(
          h('sR|bardingHem', () =>
            d(n0(1, 0.035, 3, u0(18, 8, 11)), [0, -0.24, -0.02], [p / 2, 0, 0], [0.29, 0.635, 1]),
          ),
          e.t(F),
          { outline: !1 },
        ),
      ),
      c.hs.add(
        s(
          h('sR|bardingQuilt', () =>
            b(
              [-0.35, -0.12, 0.11, 0.34].map((g) =>
                d(E0(0.6, 0.02, 0.02), [0, -0.04, g], [0, 0, 0], [1, 1, 1]),
              ),
            ),
          ),
          e.t($t),
          { outline: !1 },
        ),
      )),
    c.head.add(
      s(
        h('sR|chamfron', () =>
          b([
            d(_(1, 12, 8), [0, 0, 0.07], [0.62, 0, 0], [0.105, 0.03, 0.2]),
            d(_(1, 10, 8), [0, 0.05, -0], [0.2, 0, 0], [0.12, 0.035, 0.09]),
          ]),
        ),
        e.t(K0),
        { outline: W, pos: [0, 0.07, 0.04], rot: [-0.05, 0, 0] },
      ),
    ));
  const B = I(new Z());
  (B.position.set(0, 0.17, -0.02),
    c.head.add(B),
    B.add(
      s(
        h('sR|horsePlume', () =>
          b([O([0, 0, 0], [0, 1, -0.4], 0.16, 0.05, 6), O([0, 0.13, -0.05], [0, -0.2, -1], 0.16, 0.06, 6)]),
        ),
        e.t(o),
        { outline: W },
      ),
    ),
    u.add(s(en('ir', a, f() ? [0.1, 0.18, 0.26, 0.34] : [0.2]), e.t(K0), { outline: !1 })),
    L0(r, F, 0.03, 0.045));
  const L = s0(r.rig, e.t(F), [0.17, 0.02, -0.21], 0.075, 0.22, 0.018);
  if (f() > 0)
    for (const [g, A] of [
      [r.shR, -1],
      [r.shL, 1],
    ])
      g.add(
        s(
          h('sR|irPauldron', () =>
            b([
              d(d0(0.14, 12, 6, 0, U, 0, p * 0.5, 5, 2, 7, 2), [0, 0, 0], null, [1.05, 0.9, 1.05]),
              ...(f() === 2 ? [d(n0(0.135, 0.014, 3, 12), [0, -0.03, 0], [p / 2, 0, 0])] : []),
            ]),
          ),
          e.t(P0),
          { outline: W, pos: [A * 0.02, 0, 0], rot: [0, 0, -A * 0.3] },
        ),
      );
  const R = new Z();
  (R.position.set(0, 0.04, -0.01),
    (R.rotation.x = -0.1),
    i.add(R),
    R.add(
      s(
        h('sR|irHelm', () =>
          b([
            d(d0(0.462, 20, 10, 0, U, 0, p * 0.42, 8, 3, 12, 4), null, null, [1, l0 * 1.1, i0]),
            O([0, 0.4, 0], [0, 1, 0], 0.26, 0.17, 10),
            ...(f() ? [d(t0(0.035, 0.035, 0.14, 6), [0, 0.7, 0])] : []),
          ]),
        ),
        e.t(P0),
        { outline: a0 },
      ),
    ),
    f() > 0 &&
      R.add(
        s(
          h('sR|irHelmRim', () =>
            d(
              n0(0.462 * Math.sin(p * 0.42), 0.03, 4, f() === 2 ? 22 : 15),
              [0, 0.462 * Math.cos(p * 0.42) * l0 * 1.1, 0],
              [p / 2, 0, 0],
              [1, i0, 1],
            ),
          ),
          e.t(o0),
          { outline: !1 },
        ),
      ),
    f() > 0 &&
      R.add(
        s(
          h('sR|irNeckGuard', () =>
            d(
              d0(0.48, 14, 6, p * 1.02, p * 0.96, p * 0.4, p * 0.24, 5, 1, 7, 2),
              [0, 0, 0],
              null,
              [1, 1.1, 1],
            ),
          ),
          e.t(Y0, { side: w0 }),
          { outline: W },
        ),
      ));
  const S = I(new Z());
  (S.position.set(0, 0.76, 0),
    R.add(S),
    S.add(
      s(
        h('sR|irPlume', () =>
          b([
            d(_(1, 10, 8), [0, 0.04, -0.05], null, [0.08, 0.09, 0.08]),
            O([0, 0.06, -0.06], [0, -0.35, -1], 0.36, 0.1, 7),
            O([0.03, 0.03, -0.06], [0.4, -0.7, -1], 0.3, 0.08, 6),
          ]),
        ),
        e.t(o),
        { outline: W },
      ),
    ));
  const w = new Z();
  (r.handR.add(w),
    (r.weaponR = w),
    w.add(s(un(), e.t(z0), { outline: W })),
    w.add(s(Rn(), e.t(et), { outline: W })),
    w.add(
      s(
        h('sR|lanceTuft', () =>
          b([
            d(_(1, 10, 8), [0, M0 - 0.31, 0], null, [0.085, 0.07, 0.085]),
            O([0, M0 - 0.3, 0], [0, -1, 0], 0.22, 0.1, 8),
          ]),
        ),
        e.t(o),
        { outline: W },
      ),
    ));
  const m = O0(r, w, [0, M0 - 0.36, 0], f() > 0 ? [R0, o0] : [R0], 0.32, 0.05, 0.03),
    X = new j();
  (X.position.set(0, M0, 0), w.add(X), (r.anchors.weaponTip = X));
  const M = Zt(r, c.hb, I0);
  return (
    new v(),
    r.sec.push((g, A) => {
      (Ht(c, g, A), _t(M, c, r.handL));
      const H = g.time + g.seed,
        x = g.run;
      ((S.rotation.x = 0.1 + x * 0.5 + Math.sin(H * 2.2) * 0.06 + Math.sin(H * 11) * 0.08 * x),
        (B.rotation.x = x * 0.4 + Math.sin(H * 2.6) * 0.06),
        (L.rotation.x = 0.3 + x * 0.9 + Math.sin(H * 2.1) * 0.08 + Math.sin(H * 13) * 0.12 * x));
      const k = g0.CI,
        E = g.P[k.WR];
      for (let Y = 0; Y < m.length; Y++)
        ((m[Y].rotation.x =
          -E * 0.85 + 0.2 + x * 0.7 + Math.sin(H * (3 + Y) + Y) * 0.12 + Math.sin(H * 14 + Y) * 0.12 * x),
          (m[Y].rotation.z = Y ? 0.15 : -0.15));
    }),
    h0(r, {
      styleObj: Ln,
      radius: 0.8,
      holdR: !0,
      holdL: !0,
      runHz: 1.7,
      stride: 0,
      lean: 0.35,
      bob: 0,
      pelvisY: Tt,
      pose: At(),
      apply: St,
      deadAxis: 'z',
      deadLift: 0.26,
      rest: T({ SRX: -0.55, SRZ: 0.22, ERX: -0.95, WR: 0.15, SLX: -0.75, SLZ: 0.12, ELX: -0.85, HX: 0.03 }),
      runPose: T({ SRX: -0.3, SRZ: 0.2, ERX: -1.1, WR: 1.05, TX: 0.08 }),
      deadKeys: T({
        BX: 0.3,
        BY: 0,
        BZ: -0.12,
        BYAW: 0,
        BF: 0,
        TX: 0.18,
        TY: 0,
        TZ: 0,
        HX: 0.5,
        HY: 0.3,
        HZ: 0,
        SRX: 0.3,
        SLX: -0.4,
        SRZ: 0.9,
        SLZ: 1,
        SRY: 0,
        SLY: 0,
        ERX: -0.3,
        ELX: -0.4,
        WR: 1.4,
      }),
      opts: n,
      key: 'sR_ironRider',
    })
  );
}
function F0(n, t, o = 1) {
  const r = h('sR|toes|' + o, () => O([0, -0.15, 0.13 * o], [0, 0.55, 1], 0.1 * o, 0.045 * o, 6));
  for (const e of [n.kneeR, n.kneeL]) e.add(s(r, n.M.t(t), { outline: !1 }));
}
function T0(n = {}) {
  return {
    skin: n.skin ?? e0,
    ...st,
    iris: n.iris ?? 3810324,
    brow: { color: n.brow ?? x0, angle: n.angle ?? 0.38, r: 0.022, len: 0.088, dy: 0.035 },
    mouth: n.mouth ?? 'frown',
    mouthColor: 6957602,
    ...(n.extra || {}),
  };
}
function W0(n) {
  return h('sR|shield|' + n, () => {
    const t = f(),
      o = t === 2 ? 20 : t ? 12 : 8;
    if (n === 'face')
      return b([
        d(new S0(0.235, 0.235, 0.035, o), null, [0, 0, p / 2]),
        ...(t > 0 ? [d(_(0.05, 8, 6), [0.03, 0, 0], null, [0.6, 1, 1])] : []),
      ]);
    if (n === 'rim') return d(n0(0.235, 0.022, 3, o, 8), null, [0, p / 2, 0]);
    const r = [d(new S0(0.09, 0.09, 0.01, t ? 12 : 6), [0.02, 0, 0], [0, 0, p / 2])];
    if (t > 0)
      for (let e = 0; e < 8; e++) {
        const u = (e / 8) * U;
        r.push(d(E0(0.008, 0.07, 0.035), [0.02, Math.sin(u) * 0.145, Math.cos(u) * 0.145], [u, 0, 0]));
      }
    return b(r);
  });
}
function gn(n) {
  const t = F,
    o = k0,
    r = R0,
    e = p0({
      scale: 1,
      tw: 1,
      top: t,
      skirt: { color: t, bot: 0.35, len: 0.24, jag: 0 },
      legs: { thigh: o, shin: q, foot: q },
      arms: { upper: t, shoulder: t, forearm: t, hand: e0, cuff: f() === 2 ? c0 : void 0 },
      face: T0({ angle: 0.42 }),
      headGeo: f0,
    }),
    { M: u, torso: i } = e;
  (it(e, { crown: t, fur: c0, knob: r, sy: 1.2, theta: 0.37 }), at(e, x0), j0(e, o), L0(e, r, 0.04, 0.045));
  const a = s0(e.rig, u.t(r), [0.15, 0.04, -0.2], 0.075, 0.2, 0.018);
  F0(e, t);
  const c = new Z();
  (c.position.set(0.09, -0.08, 0.03),
    c.rotation.set(0, -0.75, 0),
    e.elL.add(c),
    c.add(s(W0('face'), u.t(c0), { outline: a0 })),
    c.add(s(W0('sun'), u.t(F), { outline: !1, pos: [0, 0, 0] })),
    f() > 0 && c.add(s(W0('rim'), u.t(q), { outline: !1 })));
  const B = new Z();
  (e.handR.add(B),
    (e.weaponR = B),
    B.add(s(Mt(), u.t(q), { outline: !1 })),
    B.add(s(wt(), u.t(et), { outline: W })));
  const L = new j();
  return (
    L.position.set(0, 0.76, 0.02),
    B.add(L),
    (e.anchors.weaponTip = L),
    e.sec.push((R) => {
      const S = R.time + R.seed,
        w = R.run;
      a.rotation.x = 0.3 + w * 0.9 + Math.sin(S * 2.1) * 0.08 + Math.sin(S * 13) * 0.12 * w;
    }),
    h0(e, {
      style: 'sabre',
      radius: 0.45,
      rest: T({ WR: 1.55, ERX: -0.45, SLX: -0.35, SLZ: 0.32, ELX: -0.9 }),
      opts: n,
      key: 'sR_steppeBlade',
    })
  );
}
const v0 = 0.7;
function Sn(n = 1) {
  return h('sR|torch|' + n, () => b([$([0, -0.2 * n, 0], [0, (v0 - 0.1) * n, 0], 0.026 * n, 6, 0.03 * n)]));
}
function mn(n = 1) {
  return h('sR|torchHead|' + n, () =>
    b([
      d(t0(0.055 * n, 0.045 * n, 0.15 * n, 8), [0, (v0 - 0.06) * n, 0]),
      ...(f() > 0 ? [d(n0(0.05 * n, 0.012 * n, 3, 8), [0, (v0 - 0.12) * n, 0], [p / 2, 0, 0])] : []),
    ]),
  );
}
const wn = {
  atk: [
    T({ SRX: -2.8, SRZ: 0.3, ERX: -0.5, WR: -0.3, TY: -0.45, HY: 0.3, BX: -0.1 }),
    T({ SRX: -1, SRZ: -0.1, ERX: -0.1, WR: 1.6, TY: 0.45, HY: -0.3, BX: 0.25, BF: 0.1 }),
  ],
  atk2: [
    T({ SRX: -1.2, SRZ: -0.6, ERX: -1.2, WR: 1.4, TY: -0.7, HY: 0.4 }),
    T({ SRX: -1.4, SRZ: 1.1, ERX: -0.1, WR: 1.5, TY: 0.6, HY: -0.3, BX: 0.12 }),
  ],
  cast: T({
    SRX: -1.55,
    SRZ: 0.05,
    ERX: -0.1,
    WR: 1.2,
    BX: 0.25,
    BF: 0.1,
    BY: -0.05,
    KR: 0.4,
    KL: 0.4,
    LRX: -0.3,
    LLX: 0.2,
    SLX: 0.3,
    SLZ: 0.4,
  }),
  castUp: [
    T({ SRX: -3, SRZ: 0.1, ERX: -0.1, WR: 0, HX: -0.4, BX: -0.1, SLX: -0.3, SLZ: 0.5 }),
    T({ SRX: -1.1, SRZ: 0, ERX: -0.1, WR: 1.8, BX: 0.4, BY: -0.1, HX: 0 }),
  ],
  spin: T({ SRZ: 1.4, SLZ: 1.3, SRX: -0.3, ERX: -0.1, WR: 0.3, BX: 0.06 }),
};
function Mn(n) {
  const u = p0({
      scale: 0.88,
      tw: 0.86,
      top: 2499108,
      skirt: { color: 2499108, bot: 0.3, len: 0.13, jag: 0.04 },
      legs: { thigh: 4860450, shin: q, foot: q },
      arms: { upper: e0, shoulder: 2499108, forearm: e0, hand: e0, cuff: Y0 },
      face: T0({ angle: 0.25, mouth: 'open', iris: 5909008 }),
      headGeo: f0,
    }),
    { M: i, torso: a, head: c, rig: B } = u;
  (c.add(
    s(
      h('sR|trWrap', () =>
        b([
          d(d0(0.452, 20, 9, 0, U, 0, p * 0.44, 8, 3, 10, 4), [0, 0, -0.01], [-0.3, 0, 0], [1, l0, i0]),
          d(_(0.085, 8, 6), [0.08, 0.04, -0.44], null, [1, 0.85, 0.8]),
        ]),
      ),
      i.t(14696476),
      { outline: a0 },
    ),
  ),
    c.add(
      s(
        h('sR|trWrapRoll', () =>
          d(
            n0(0.452 * Math.sin(p * 0.44), 0.032, 4, 22),
            [0, 0.452 * Math.cos(p * 0.44) * l0, -0.01],
            [p / 2 - 0.3, 0, 0],
            [1, i0, 1],
          ),
        ),
        i.t(11020308),
        { outline: !1 },
      ),
    ),
    f() > 0 &&
      c.add(
        s(
          h('sR|trNape', () =>
            d(
              d0(0.446, 14, 6, p * 0.6, p * 0.8, p * 0.5, p * 0.2, 6, 2, 8, 2),
              [0, 0, -0.01],
              [-0.3, 0, 0],
              [1, l0, i0],
            ),
          ),
          i.t(x0),
          { outline: !1 },
        ),
      ));
  const L = i.t(14696476),
    R = i.t(11020308),
    S = s0(c, L, [0.06, 0.05, -0.44], 0.1, f() ? 0.3 : 0.55, 0.02),
    w = f() ? s0(S, L, [0, -0.3, 0], 0.09, 0.28, 0.02) : new j(),
    m = s0(c, R, [0.14, 0.04, -0.4], 0.08, f() ? 0.26 : 0.45, 0.02),
    X = f() ? s0(m, R, [0, -0.26, 0], 0.07, 0.24, 0.02) : new j();
  (L0(u, Y0, 0.03, 0.04), Q0(u, I0, 0.62, 0.022));
  const M = new Z();
  (M.position.set(0.02, 0.26, -0.27), M.rotation.set(-0.2, 0, -0.5), a.add(M));
  const g =
    f() === 2
      ? [
          [0, 0],
          [0.06, 0.02],
          [-0.06, 0.02],
        ]
      : [
          [0.035, 0],
          [-0.035, 0],
        ];
  (M.add(
    s(
      h('sR|trBundle', () => b(g.map(([k, E]) => d(t0(0.028, 0.028, 0.46, 6), [k, 0, E])))),
      i.t(z0),
      { outline: W },
    ),
  ),
    M.add(
      s(
        h('sR|trBundleTop', () => b(g.map(([k, E]) => d(t0(0.045, 0.038, 0.1, 6), [k, 0.25, E])))),
        i.t(q),
        { outline: !1 },
      ),
    ),
    f() > 0 &&
      M.add(
        s(
          h('sR|trBundleTie', () => d(n0(0.085, 0.018, 3, 10), [0, -0.05, 0.01], [p / 2, 0, 0], [1, 0.6, 1])),
          i.t(14696476),
          { outline: !1 },
        ),
      ));
  const A = new Z();
  (u.handR.add(A),
    (u.weaponR = A),
    A.add(s(Sn(), i.t(z0), { outline: W })),
    A.add(s(mn(), i.t(q), { outline: W })));
  const H = I(new Z());
  (H.position.set(0, v0 + 0.02, 0),
    A.add(H),
    f() === 2
      ? (H.add(s(_(0.05, 10, 8), A0(4.2, 1.9, 0.4), { outline: !1, cast: !1 })),
        H.add(s(_(0.085, 10, 8), A0(3, 1, 0.15, 0.45), { outline: !1, cast: !1 })))
      : f() === 1
        ? H.add(s(b0(0.065, 6, 2), A0(4.2, 1.9, 0.4), { outline: !1, cast: !1 }))
        : H.add(s(b0(0.07, 5, 1), i.t(16756800), { outline: !1, cast: !1 })));
  const x = new j();
  return (
    x.position.set(0, v0 + 0.04, 0),
    A.add(x),
    (u.anchors.weaponTip = x),
    u.sec.push((k) => {
      const E = k.time + k.seed,
        Y = k.run;
      ((S.rotation.x = 0.5 + Y * 1.05 + Math.sin(E * 2.3) * 0.08 + Math.sin(E * 15) * 0.12 * Y),
        (w.rotation.x = 0.1 + Y * 0.35 + Math.sin(E * 2.3 - 0.9) * 0.12 + Math.sin(E * 17 - 1) * 0.3 * Y),
        (m.rotation.x = 0.42 + Y * 1 + Math.sin(E * 2.6 + 1) * 0.08 + Math.sin(E * 16 + 2) * 0.12 * Y),
        (X.rotation.x = 0.1 + Y * 0.3 + Math.sin(E * 2.6 + 0.2) * 0.12 + Math.sin(E * 18 + 1) * 0.3 * Y),
        (S.rotation.z = -0.1),
        (m.rotation.z = 0.25),
        H.scale.setScalar(0.85 + 0.25 * Math.abs(Math.sin(E * 17) * Math.sin(E * 6.1 + 1))));
    }),
    h0(u, {
      styleObj: wn,
      radius: 0.38,
      holdR: !0,
      runHz: 2.8,
      stride: 1.05,
      lean: 1.8,
      rest: T({
        SRX: -2.5,
        SRZ: 0.75,
        ERX: -0.3,
        WR: -0.15,
        SLX: -0.2,
        SLZ: 0.3,
        ELX: -0.6,
        BX: 0.06,
        LRX: -0.1,
        LLX: -0.1,
        KR: 0.15,
        KL: 0.15,
      }),
      runPose: T({ SRX: -2.5, SRZ: 0.6, ERX: -0.35, WR: 0.1, HX: -0.1 }),
      opts: n,
      key: 'sR_torchRunner',
    })
  );
}
function En(n) {
  const L = Nt(1.22, 0),
    { M: R, rig: S } = L;
  (S.add(s(_(0.22, 20, 14), R.t(4861728), { outline: a0, pos: [0, 0.01, -0.04], scale: [0.98, 0.88, 1.5] })),
    S.add(
      s(_(0.19, 14, 10), R.t(2890772), { outline: !1, pos: [0, -0.06, 0.06], scale: [0.88, 0.85, 1.1] }),
    ));
  const w = h('sR|egWingIn', () => d(_(0.1, 14, 8), [0.2, 0, -0.01], null, [2.3, 0.42, 1.3])),
    m = h('sR|egWingSec', () =>
      b(
        [0, 1, 2, 3]
          .slice(0, f() ? 4 : 3)
          .map((G) =>
            d(m0(0.38, 0.14), [0.07 + G * (f() ? 0.1 : 0.13), -0.012, -0.06], [0, 1.4 - G * 0.1, 0]),
          ),
      ),
    ),
    X = h('sR|egWingOut', () => d(_(0.09, 12, 8), [0.08, 0, -0.02], null, [1.6, 0.4, 1.1])),
    M = h('sR|egPrim', () =>
      b(
        [
          [0.6, -0.05],
          [0.62, 0.15],
          [0.58, 0.35],
          [0.52, 0.55],
          [0.44, 0.75],
        ]
          .slice(0, f() ? 5 : 4)
          .map(([G, C], V) =>
            d(
              m0(G, 0.13, 0.016),
              [0.05 + V * 0.012, 0.004 * V, -0.015 - V * 0.012],
              [0, f() ? C : C * 1.2, -0.05],
            ),
          ),
      ),
    ),
    g = (G) => {
      const C = new Z();
      (C.position.set(G * 0.15, 0.06, 0.03), (C.rotation.order = 'YZX'), S.add(C));
      const V = [G, 1, 1];
      (C.add(s(w, R.t(4861728), { outline: W, scale: V })),
        C.add(s(m, R.t(2890772), { outline: W, scale: V })));
      const Q = new Z();
      return (
        Q.position.set(G * 0.42, 0, 0),
        C.add(Q),
        Q.add(s(X, R.t(4861728), { outline: W, scale: V })),
        Q.add(s(M, R.t(2890772), { outline: W, scale: V })),
        [C, Q]
      );
    };
  (([L.wingR, L.wristR] = g(-1)), ([L.wingL, L.wristL] = g(1)));
  const A = new Z();
  (A.position.set(0, 0, -0.3),
    S.add(A),
    (L.tailP = A),
    A.add(
      s(
        h('sR|egTail', () =>
          b(
            [-0.36, -0.12, 0.12, 0.36]
              .slice(f() ? 0 : 1, f() ? 4 : 3)
              .map((G) => d(m0(0.36, 0.11), [0, 0, 0.02], [0, p / 2 + G, 0])),
          ),
        ),
        R.t(15921128),
        { outline: W },
      ),
    ),
    A.add(
      s(
        h('sR|egTailBand', () =>
          b(
            [-0.36, -0.12, 0.12, 0.36]
              .slice(f() ? 0 : 1, f() ? 4 : 3)
              .map((G) =>
                d(
                  m0(0.14, 0.1, 0.018),
                  [Math.sin(-G) * 0, 0.004, 0.02],
                  [0, p / 2 + G, 0],
                  [1, 1, 1],
                ).translate(-Math.sin(G + p / 2) * 0.24 * 0, 0, 0),
              ),
          ),
        ),
        R.t(2890772),
        { outline: !1, pos: [0, 0.002, -0.2] },
      ),
    ));
  const H = [],
    x = (G) => {
      const C = new Z();
      (C.position.set(G * 0.08, -0.13, 0.02),
        S.add(C),
        C.add(s(_(0.075, 10, 8), R.t(4861728), { pos: [0, -0.03, 0], scale: [1, 1.35, 1] })),
        C.add(s(zt(0.024, 0.06, 6), R.t(15250492), { pos: [0, -0.12, 0] })));
      const V = new Z();
      (V.position.set(0, -0.16, 0),
        C.add(V),
        V.add(
          s(
            h('sR|egTalons', () =>
              b([
                O([-0.024, 0, 0], [-0.4, -0.5, 1], 0.1, 0.018, 5),
                O([0.024, 0, 0], [0.4, -0.5, 1], 0.1, 0.018, 5),
                O([0, 0, 0], [0, -0.45, 1], 0.11, 0.019, 5),
                O([0, 0, -0.01], [0, -0.5, -1], 0.08, 0.017, 5),
              ]),
            ),
            R.t(1842210),
            { outline: W },
          ),
        ),
        f() > 0 &&
          C.add(
            s(
              h('sR|egJess', () => d(n0(0.03, 0.01, 3, 8), [0, -0.1, 0], [p / 2, 0, 0])),
              R.t(Y0),
              { outline: !1 },
            ),
          ));
      const Q = s0(C, R.t(G < 0 ? R0 : F), [0, -0.1, -0.03], 0.045, 0.28, 0.014);
      return (H.push(Q), [C, V]);
    };
  (([L.legR, L.footR] = x(-1)), ([L.legL, L.footL] = x(1)));
  const k = new Z();
  (k.position.set(0, 0.09, 0.24),
    S.add(k),
    (L.neck = k),
    k.add(s(_(0.15, 12, 10), R.t(14064180), { outline: W, pos: [0, 0.03, -0.02], scale: [1, 0.95, 1.05] })));
  const E = new Z();
  (E.position.set(0, 0.09, 0.08), k.add(E), (L.head = E), (L.headTop = E), E.scale.setScalar(1.18));
  const Y = 0.16 * 0.95,
    y = 0.16 * 0.92,
    N = 0.16 * 1.05;
  (E.add(s(_(0.16, 20, 14), R.t(14064180), { outline: a0, scale: [0.95, 0.92, 1.05] })),
    E.add(
      s(
        h('sR|egBeak', () =>
          b([
            O([0, -0.01, 0.12], [0, -0.2, 1], 0.17, 0.065, 8),
            O([0, -0.04, 0.26], [0, -1, 0.45], 0.1, 0.036, 6),
          ]),
        ),
        R.t(2763312),
        { outline: W },
      ),
    ),
    E.add(
      s(
        h('sR|egCere', () => d(t0(0.07, 0.07, 0.04, 8), [0, 0, 0.13], [p / 2 - 0.2, 0, 0])),
        R.t(15250492),
        { outline: !1 },
      ),
    ));
  const K = new Z();
  (K.position.set(0, -0.06, 0.12),
    E.add(K),
    (L.jaw = K),
    K.add(
      s(
        h('sR|egJaw', () => O([0, 0, 0], [0, -0.1, 1], 0.1, 0.036, 6)),
        R.t(2763312),
        { outline: !1 },
      ),
    ),
    E.add(
      s(
        h('sR|egHood', () =>
          d(d0(0.172, 18, 8, 0, U, 0, p * 0.5, 8, 2, 12, 4), null, [-0.55, 0, 0], [0.98, 0.95, 1.08]),
        ),
        R.t(8006172),
        { outline: !1 },
      ),
    ));
  const l = I(new Z());
  (l.position.set(0, 0.16, -0.04),
    E.add(l),
    l.add(
      s(
        h('sR|egPlume', () =>
          b([
            d(t0(0.02, 0.025, 0.05, 6), [0, 0.02, 0]),
            O([0, 0.04, 0], [0, 1, -0.5], 0.16, 0.05, 6),
            O([0, 0.04, 0], [0.4, 1, -0.6], 0.13, 0.04, 5),
          ]),
        ),
        R.t(F),
        { outline: W },
      ),
    ),
    (L.eyes = gt(E, {
      abc: [Y, y, N],
      x: 0.085,
      y: 0,
      w: 0.044,
      h: 0.04,
      pupil: 1182728,
      iris: 15245344,
      roll: 0.15,
      brow: { y: 0.06, x: 0.075, r: 0.02, len: 0.085, angle: 0.6, color: 1708558, lift: 0.012 },
    })));
  const D = new j();
  (D.position.set(0, -0.06, 0.29), E.add(D));
  const P = new j();
  (P.position.set(0, -0.06, 0.07), L.footR.add(P));
  const J = new j();
  (J.position.set(0, -0.06, 0.07), L.footL.add(J));
  const z = new j();
  return (
    z.position.set(0, -0.05, 0.15),
    S.add(z),
    (L.anchors = { handR: P, handL: J, mouth: D, head: E, chest: z, weaponTip: P }),
    L.joints.push(L.wingR, L.wristR, L.wingL, L.wristL, L.legR, L.legL, L.footR, L.footL, L.tailP, K),
    L.sec.push((G) => {
      const C = G.time + G.seed,
        V = G.run;
      for (let Q = 0; Q < H.length; Q++)
        ((H[Q].rotation.x =
          0.9 + V * 0.6 + Math.sin(C * (6 + Q) + Q) * 0.2 + Math.sin(C * 15 + Q * 2) * 0.12 * V),
          (H[Q].rotation.z = (Q ? 0.2 : -0.2) + Math.sin(C * 3 + Q) * 0.1));
      l.rotation.x = -0.1 - V * 0.35 + Math.sin(C * 3.3) * 0.08;
    }),
    h0(L, {
      pose: jt,
      apply: Ut,
      deadAxis: 'z',
      deadLift: -2.45,
      radius: 0.5 * 1.22,
      pelvisY: 0,
      opts: n,
      key: 'sR_warEagle',
      sphere: new Ot(new v(0, -1.1, 0), 2.9 * 1.22),
    })
  );
}
function bn() {
  return h('sR|knife', () => {
    const n = new vt();
    (n.moveTo(-0.026, 0),
      n.lineTo(-0.028, 0.2),
      n.quadraticCurveTo(-0.024, 0.34, 0.06, 0.42),
      n.quadraticCurveTo(0.055, 0.24, 0.03, 0));
    const t = new Ft(n, { depth: 0.014, bevelEnabled: !1, curveSegments: u0(5, 2, 3) });
    return (t.deleteAttribute('uv'), t.translate(0, 0.07, -0.007), t.rotateY(-p / 2), t);
  });
}
function xn() {
  return h('sR|knifeHilt', () =>
    b([d(t0(0.022, 0.022, 0.13, 6), [0, 0, 0]), d(E0(0.08, 0.018, 0.035), [0, 0.07, 0])]),
  );
}
function Bn(n) {
  const u = k0,
    i = p0({
      scale: 0.92,
      tw: 0.88,
      top: 5130578,
      skirt: { color: 3091251, bot: 0.32, len: 0.2, jag: 0.06 },
      legs: { thigh: 3091251, shin: 7169907, foot: 3091251 },
      arms: { upper: 5130578, shoulder: 5130578, forearm: 7169907, hand: 3091251 },
      face: {
        skin: 12880480,
        eyeColor: 1313800,
        iris: 15769632,
        eyeW: 0.075,
        eyeH: 0.07,
        eyeY: 0,
        brow: { color: 3091251, angle: 0.55, r: 0.02, len: 0.09, dy: 0.02 },
        mouth: 'none',
      },
      headGeo: f0,
    }),
    { M: a, torso: c, head: B, rig: L } = i;
  (B.add(
    s(
      h('sR|ssHood', () => b([g0.hoodShell(), O([0, 0.05, -0.32], [0, -1, -0.6], 0.3, 0.16, 8)])),
      a.t(5130578, { side: w0 }),
      { outline: a0 },
    ),
  ),
    B.add(s(g0.maskGeo(), a.t(3091251, f() === 2 ? { side: w0 } : void 0), { outline: W })),
    B.add(
      s(B0(0.465, 0.04, 5, 24, 10), a.t(3091251), {
        outline: !1,
        pos: [0, 0.17, -0.02],
        rot: [p / 2 + 0.2, 0, 0],
        scale: [1, 0.97, 1],
      }),
    ),
    Q0(i, 3091251, 0.62, 0.026),
    Q0(i, 3091251, -0.62, 0.026),
    L0(i, u, 0.03, 0.04));
  const R = s0(L, a.t(u), [0.12, 0.02, -0.22], 0.06, 0.2, 0.016),
    S = s0(B, a.t(5130578), [0, -0.05, -0.46], 0.09, f() ? 0.3 : 0.4, 0.02);
  for (const m of [i.elR, i.elL])
    f() > 0 &&
      m.add(
        s(
          h('sR|ssCuff', () =>
            b([0, 1, 2].map((X) => d(n0(0.064, 0.012, 3, 8), [0, -0.03 - X * 0.035, 0], [p / 2, 0, 0.3]))),
          ),
          a.t(3091251),
          { outline: !1 },
        ),
      );
  for (const m of ['R', 'L']) {
    const X = new Z();
    (i['hand' + m].add(X),
      (i['weapon' + m] = X),
      X.add(s(xn(), a.t(q), { outline: !1 })),
      X.add(s(bn(), a.t(et), { outline: W })));
  }
  const w = new j();
  return (
    w.position.set(0, 0.49, 0.06),
    i.weaponR.add(w),
    (i.anchors.weaponTip = w),
    i.sec.push((m) => {
      const X = m.time + m.seed,
        M = m.run;
      ((R.rotation.x = 0.3 + M * 0.9 + Math.sin(X * 2.1) * 0.08 + Math.sin(X * 13) * 0.12 * M),
        (S.rotation.x = 0.5 + M * 0.9 + Math.sin(X * 2.4) * 0.08 + Math.sin(X * 14) * 0.12 * M));
    }),
    h0(i, {
      style: 'dagger',
      radius: 0.38,
      holdR: !0,
      holdL: !0,
      runHz: 2.6,
      stride: 1,
      lean: 1.9,
      rest: T({
        SRX: -0.6,
        ERX: -1.3,
        SRZ: 0.35,
        WR: -0.6,
        SLX: -0.55,
        ELX: -1.3,
        SLZ: 0.35,
        WL: -0.6,
        BX: 0.22,
        BY: -0.08,
        HX: -0.18,
        TX: 0.08,
        LRX: -0.45,
        LLX: -0.2,
        KR: 0.7,
        KL: 0.5,
        LRZ: 0.12,
        LLZ: 0.12,
      }),
      runPose: T({
        SRX: 0.95,
        SLX: 0.95,
        SRZ: 0.3,
        SLZ: 0.3,
        ERX: -0.3,
        ELX: -0.3,
        WR: 1.7,
        WL: 1.7,
        HX: -0.12,
      }),
      opts: n,
      key: 'sR_sandStalker',
    })
  );
}
const pt = T({
    SRX: -0.9,
    SRZ: 0.55,
    ERX: -1.6,
    SLX: -1.4,
    SLZ: 0.4,
    ELX: -1.2,
    TY: -0.5,
    HY: 0.35,
    BX: 0.1,
    BY: -0.06,
    LRX: 0.3,
    LLX: -0.35,
    KR: 0.4,
    KL: 0.3,
  }),
  ft = T({
    SRX: -1.6,
    SRZ: -0.1,
    ERX: -0.15,
    SLX: -1.2,
    SLZ: 0.5,
    ELX: -1.4,
    TY: 0.55,
    HY: -0.4,
    BX: 0.32,
    BF: 0.22,
    BY: -0.1,
    LRX: 0.5,
    LLX: -0.55,
    KL: 0.4,
  }),
  Yt = {
    atk: [pt, ft],
    atk2: [lt(pt), lt(ft)],
    cast: T({
      SRX: -1.5,
      SLX: -1.5,
      SRZ: 0.25,
      SLZ: 0.25,
      ERX: -0.3,
      ELX: -0.3,
      BX: 0.3,
      BY: -0.12,
      BF: 0.1,
      KR: 0.6,
      KL: 0.6,
      LRX: -0.5,
      LLX: -0.2,
      HX: -0.15,
    }),
    castUp: [
      T({ SRX: -2.9, SLX: -2.9, SRZ: 0.25, SLZ: 0.25, ERX: -0.5, ELX: -0.5, BX: -0.2, HX: -0.4, BY: 0.02 }),
      T({
        SRX: -1,
        SLX: -1,
        SRZ: 0.1,
        SLZ: 0.1,
        ERX: -0.1,
        ELX: -0.1,
        BX: 0.5,
        BY: -0.14,
        HX: 0.1,
        KR: 0.6,
        KL: 0.6,
        LRX: -0.5,
        LLX: -0.5,
      }),
    ],
    spin: T({ SRZ: 1.45, SLZ: 1.45, SRX: 0, SLX: 0, ERX: -0.3, ELX: -0.3, BX: 0.1, BY: -0.05 }),
    dash: T({
      BX: 0.6,
      BY: -0.12,
      BF: 0.12,
      HX: -0.4,
      SRX: -1.4,
      SLX: -1.4,
      SRZ: 0.35,
      SLZ: 0.35,
      ERX: -0.8,
      ELX: -0.8,
      LRX: -0.8,
      KR: 0.7,
      LLX: 0.85,
      KL: 0.35,
    }),
  };
function kn(n) {
  const t = xt,
    o = Bt,
    r = F,
    e = F,
    u = 5907480,
    i = p0({
      scale: 1.06,
      tw: 1.22,
      top: e0,
      skirt: { color: e, bot: 0.31, len: 0.12, jag: 0 },
      legs: { thigh: e0, shin: u, foot: u, thick: 1.18 },
      arms: { upper: t, shoulder: t, forearm: t, hand: e0, cuff: r, thick: 1.15 },
      face: T0({ angle: 0.5, mouth: 'grit', extra: { eyeH: 0.074 } }),
      headGeo: f0,
    }),
    { M: a, torso: c, head: B, tw: L } = i;
  (c.add(
    s(
      h('sR|grYoke', () =>
        d(d0(1, 18, 8, p * 0.62, p * 1.76, 0, p * 0.62, 8, 3, 11, 4), [0, 0.2, 0], null, [
          0.31 * L,
          0.34,
          0.31 * L * r0,
        ]),
      ),
      a.t(t, { side: w0 }),
      { outline: a0 },
    ),
  ),
    f() > 0 &&
      c.add(
        s(
          h('sR|grYokeTrim', () => {
            const m = [];
            for (const X of [-1, 1]) {
              const M = X * p * 0.62;
              m.push(
                $(
                  [Math.sin(M) * 0.31 * L, 0.2 + 0.34, Math.cos(M) * 0.31 * L * r0 * 0.2],
                  [Math.sin(M) * 0.32 * L, 0.2 + 0.34 * Math.cos(p * 0.62), Math.cos(M) * 0.32 * L * r0],
                  0.022,
                  5,
                ),
              );
            }
            return b(m);
          }),
          a.t(r),
          { outline: !1 },
        ),
      ),
    f() > 0 &&
      c.add(
        s(
          h('sR|grPecs', () =>
            b([-1, 1].map((m) => d(_(1, 10, 6), [m * 0.11, 0.31, 0.21], null, [0.11, 0.07, 0.05]))),
          ),
          a.t(nt),
          { outline: !1 },
        ),
      ),
    L0(i, o, 0.03, 0.045),
    F0(i, u, 1.1));
  for (const m of [i.kneeR, i.kneeL])
    m.add(
      s(f() ? B0(0.09, 0.025, 5, 12, 8) : It(0.085, 0.025, 6), a.t(o0), {
        outline: !1,
        pos: [0, 0, 0],
        rot: f() ? [p / 2, 0, 0] : [0, 0, 0],
      }),
    );
  const R = new Z();
  (R.position.set(0, 0.08, -0.02),
    (R.rotation.x = -0.25),
    B.add(R),
    R.add(
      s(
        h('sR|grCap', () =>
          b([
            d(d0(0.455, 18, 8, 0, U, 0, p * 0.36, 8, 2, 10, 3), null, null, [1, l0 * 1.15, i0]),
            O([0, 0.4, 0], [0, 1, 0.12], 0.3, 0.15, 8),
          ]),
        ),
        a.t(t),
        { outline: a0 },
      ),
    ),
    R.add(
      s(
        h('sR|grCapRim', () =>
          d(
            n0(0.455 * Math.sin(p * 0.36), 0.035, 4, 20),
            [0, 0.455 * Math.cos(p * 0.36) * l0 * 1.15, 0],
            [p / 2, 0, 0],
            [1, i0, 1],
          ),
        ),
        a.t(r),
        { outline: !1 },
      ),
    ),
    R.add(s(f() === 2 ? _(0.055, 8, 6) : b0(0.06, 5, 1), a.t(o0), { outline: !1, pos: [0, 0.71, 0.04] })));
  const S = O0(i, R, [0, 0.3, -0.38], [r, o0], 0.22, 0.05, 0.05),
    w = new j();
  return (
    w.position.set(0, -0.02, 0.03),
    i.handR.add(w),
    (i.anchors.weaponTip = w),
    i.sec.push((m) => ot(S, m, 0.35)),
    h0(i, {
      styleObj: Yt,
      radius: 0.5,
      runHz: 2,
      stride: 0.75,
      lean: 1.1,
      waddle: 0.06,
      rest: T({
        SRX: -0.95,
        SRZ: 0.55,
        ERX: -1.5,
        SLX: -0.95,
        SLZ: 0.55,
        ELX: -1.5,
        BX: 0.12,
        BY: -0.05,
        LRZ: 0.16,
        LLZ: 0.16,
        KR: 0.3,
        KL: 0.3,
        LRX: -0.18,
        LLX: -0.18,
      }),
      runPose: T({ SRZ: 0.5, SLZ: 0.5 }),
      opts: n,
      key: 'sR_grappler',
    })
  );
}
const Tn = new v(0.55, 0.1, 0.1);
function yn() {
  return h('sR|jar', () => {
    const n = f(),
      t =
        n === 2
          ? [
              [0, -0.22],
              [0.12, -0.22],
              [0.2, -0.13],
              [0.235, 0],
              [0.21, 0.12],
              [0.13, 0.2],
              [0.09, 0.24],
              [0, 0.24],
            ]
          : n
            ? [
                [0, -0.22],
                [0.14, -0.22],
                [0.23, -0.06],
                [0.22, 0.09],
                [0.12, 0.21],
                [0.09, 0.24],
                [0, 0.24],
              ]
            : [
                [0, -0.22],
                [0.16, -0.21],
                [0.235, 0],
                [0.13, 0.2],
                [0, 0.24],
              ];
    return g0.revolve(t, n === 2 ? 18 : n ? 10 : 7);
  });
}
function Hn(n) {
  const r = F,
    e = 2366492,
    u = R0,
    i = 14207136,
    a = p0({
      scale: 0.97,
      tw: 1.16,
      top: 15262420,
      skirt: { color: 15262420, bot: 0.37, len: 0.2, jag: 0.03 },
      legs: { thigh: 3813420, shin: q, foot: q, thick: 1.12 },
      arms: {
        upper: 15262420,
        shoulder: 15262420,
        forearm: 15262420,
        hand: e0,
        cuff: f() === 2 ? 12103840 : void 0,
        thick: 1.08,
      },
      face: T0({ angle: -0.2, mouth: 'grit', extra: { eyeW: 0.074, eyeH: 0.096 } }),
      headGeo: f0,
    }),
    { M: c, torso: B, head: L } = a;
  L.add(
    s(
      h('sR|fpCloth', () =>
        b([
          d(d0(0.452, 20, 8, 0, U, 0, p * 0.38, 8, 2, 10, 3), [0, 0, -0.01], [-0.35, 0, 0], [1, l0, i0]),
          d(_(0.08, 8, 6), [0, 0.05, -0.43]),
        ]),
      ),
      c.t(r),
      { outline: W },
    ),
  );
  const R = s0(L, c.t(r), [-0.03, 0.02, -0.46], 0.07, 0.2, 0.018),
    S = s0(L, c.t(k0), [0.05, 0.02, -0.45], 0.06, 0.17, 0.018);
  (j0(a, 12103840),
    f() > 0 &&
      B.add(
        s(
          h('sR|fpSoot', () =>
            b(
              [
                [0.5, 0.12, 0.07],
                [2.7, 0.2, 0.08],
              ].map(([x, k, E]) =>
                d(
                  _(1, 8, 4),
                  [Math.sin(x) * _0(k, 1.16), k, Math.cos(x) * _0(k, 1.16) * r0],
                  [0, x, 0],
                  [E, E * 0.6, 0.015],
                ),
              ),
            ),
          ),
          c.t(10130056),
          { outline: !1 },
        ),
      ),
    L0(a, Y0, 0.03, 0.042),
    F0(a, q));
  const w = I(new Z());
  B.add(w);
  const m = new Z();
  (m.scale.setScalar(1.36),
    w.add(m),
    m.add(s(yn(), c.t(e), { outline: a0 })),
    m.add(
      s(
        h('sR|jarRim', () =>
          b([
            d(n0(0.1, 0.03, 4, 12), [0, 0.245, 0], [p / 2, 0, 0]),
            ...(f() > 0 ? [d(n0(0.225, 0.018, 3, 18), [0, 0.06, 0], [p / 2, 0, 0])] : []),
          ]),
        ),
        c.t(u),
        { outline: !1 },
      ),
    ),
    f() > 0 &&
      m.add(
        s(
          h('sR|jarRope', () =>
            b(
              [0.6, 2.2, 3.8, 5.4].map((x) =>
                $(
                  [Math.sin(x) * 0.235, -0.02, Math.cos(x) * 0.235],
                  [Math.sin(x) * 0.12, 0.22, Math.cos(x) * 0.12],
                  0.012,
                  4,
                ),
              ),
            ),
          ),
          c.t(10123850),
          { outline: !1 },
        ),
      ),
    m.add(
      s(
        h('sR|jarRag', () =>
          b([
            d(_(0.06, 8, 6), [0, 0.27, 0], null, [1, 0.8, 1]),
            O([0.02, 0.28, 0], [0.4, 1, 0.2], 0.14, 0.04, 5),
          ]),
        ),
        c.t(i),
        { outline: W },
      ),
    ));
  const X = I(new Z());
  (X.position.set(0.075, 0.42, 0.03),
    m.add(X),
    f() === 2
      ? (X.add(s(_(0.04, 8, 6), A0(4.5, 2, 0.5), { outline: !1, cast: !1 })),
        X.add(s(_(0.075, 10, 8), A0(3.2, 1.1, 0.2, 0.45), { outline: !1, cast: !1 })))
      : X.add(s(b0(0.055, f() ? 6 : 5, f() ? 2 : 1), A0(4.5, 2, 0.5), { outline: !1, cast: !1 })),
    (a.anchors.fuse = X));
  const M = new j();
  (M.position.set(0, 0.28, 0), m.add(M), (a.anchors.weaponTip = M));
  const g = new v(),
    A = new v(),
    H = new v(0, 0.4, 0);
  return (
    a.sec.push((x) => {
      const k = x.time + x.seed,
        E = x.run;
      if (
        (a.handR.getWorldPosition(g),
        a.handL.getWorldPosition(A),
        B.worldToLocal(g),
        B.worldToLocal(A),
        g.add(A).multiplyScalar(0.5),
        A.copy(g).sub(H).normalize(),
        w.position.copy(g).addScaledVector(A, 0.2 + Math.max(0, A.y) * 0.3),
        (w.position.y -= 0.02),
        w.rotation.set(A.z * 0.25 - 0.08, 0, 0),
        x.deadAmt > 0)
      ) {
        const Y = X0(0, 1, x.deadAmt);
        (w.position.lerp(Tn, Y), w.rotation.set(0, 0, Y * p * 0.5));
      }
      (X.scale.setScalar(0.8 + 0.35 * Math.abs(Math.sin(k * 21) * Math.sin(k * 6.3 + 1))),
        (R.rotation.x = 0.5 + E * 0.85 + Math.sin(k * 2.3) * 0.1 + Math.sin(k * 13) * 0.12 * E),
        (S.rotation.x = 0.4 + E * 0.75 + Math.sin(k * 2.7 + 1) * 0.1 + Math.sin(k * 14 + 1) * 0.12 * E),
        (R.rotation.z = -0.1),
        (S.rotation.z = 0.25));
    }),
    h0(a, {
      style: 'keg',
      radius: 0.48,
      holdR: !0,
      holdL: !0,
      runHz: 2.35,
      stride: 0.5,
      lean: 0.75,
      waddle: 0.13,
      rest: T({ SRX: -0.85, SLX: -0.85, SRZ: -0.05, SLZ: -0.05, ERX: -0.85, ELX: -0.85, BX: -0.04 }),
      opts: n,
      key: 'sR_firePot',
    })
  );
}
const Lt = T({
    SRX: -2.2,
    SRZ: 0.1,
    ERX: -1.1,
    WR: -0.6,
    SLX: -1.25,
    SLZ: -0.1,
    ELX: -1.25,
    WL: 0,
    TY: -0.25,
    HY: 0.2,
    BX: -0.04,
  }),
  Xt = T({
    SRX: -1.35,
    SRZ: -0.25,
    ERX: -0.55,
    WR: 0.6,
    SLX: -1.25,
    SLZ: -0.1,
    ELX: -1.25,
    WL: 0,
    TY: 0.2,
    HY: -0.1,
    BX: 0.12,
  }),
  An = {
    atk: [Lt, Xt],
    atk2: [Lt, Xt],
    cast: T({
      SRX: -1.5,
      SRZ: -0.1,
      ERX: -0.9,
      WR: 0.3,
      SLX: -1.45,
      SLZ: 0,
      ELX: -0.9,
      WL: 0,
      HX: -0.15,
      BX: 0.06,
      BY: -0.04,
      KR: 0.3,
      KL: 0.3,
      LRX: -0.2,
      LLX: -0.2,
    }),
    castUp: [
      T({
        SRX: -2.9,
        SRZ: 0.35,
        ERX: -0.4,
        WR: -0.2,
        SLX: -2.8,
        SLZ: 0.1,
        ELX: -0.4,
        WL: 0.3,
        HX: -0.45,
        BX: -0.12,
        BY: 0.03,
      }),
      T({
        SRX: -2.4,
        SRZ: 0.1,
        ERX: -0.9,
        WR: 0.6,
        SLX: -2.8,
        SLZ: 0.1,
        ELX: -0.4,
        WL: 0.3,
        HX: -0.3,
        BX: -0.05,
      }),
    ],
    spin: T({
      SRZ: 1.45,
      SLZ: 1.45,
      SRX: 0,
      SLX: 0,
      ERX: -0.1,
      ELX: -0.1,
      WR: 0.8,
      WL: 0,
      BX: 0.06,
      HX: -0.1,
    }),
  };
function Wn(n) {
  const u = F,
    i = p0({
      scale: 0.98,
      top: 1844048,
      skirt: { color: 1844048, bot: 0.46, len: 0.44, jag: 0.06 },
      legs: null,
      arms: { upper: 1844048, shoulder: 1844048, forearm: 1185587, hand: e0, wide: !0 },
      face: T0({ mouth: 'flat', extra: { eyeY: -0.07 } }),
      headGeo: f0,
    }),
    { M: a, torso: c, head: B, rig: L } = i;
  (B.add(
    s(B0(0.445, 0.055, 6, 24, 10), a.t(u), {
      outline: W,
      pos: [0, 0.14, -0.01],
      rot: [p / 2 + 0.12, 0, 0],
      scale: [1, i0, 1],
    }),
  ),
    B.add(
      s(
        h('sR|dsFringe', () => {
          const k = [],
            E = f() === 2 ? 15 : f() ? 9 : 6;
          for (let Y = 0; Y < E; Y++) {
            const y = -1.15 + (Y / (E - 1)) * 2.3,
              N = Math.sin(y) * 0.455,
              K = Math.cos(y) * 0.44;
            f() === 0
              ? k.push(d(E0(0.075, 0.2, 0.012), [N, 0.03, K], [0, y, 0]))
              : k.push(d(t0(0.012, 0.012, 0.21, 4), [N, 0.03, K]));
          }
          return b(k);
        }),
        a.t(1380366),
        { outline: !1 },
      ),
    ),
    B.add(
      s(
        h('sR|dsCap', () =>
          d(
            d0(0.452, 20, 8, 0, U, 0, p * 0.36, 8, 2, 10, 3),
            [0, 0, -0.01],
            [-0.12, 0, 0],
            [1, l0 * 1.05, i0],
          ),
        ),
        a.t(1185587),
        { outline: W },
      ),
    ));
  const R =
      f() === 2 ? [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, p] : f() ? [-1, -0.5, 0, 0.5, 1] : [-0.8, 0, 0.8],
    S = (k) => [Math.sin(k) * 0.3, 0.27, Math.cos(k) * 0.28 - 0.03];
  (B.add(
    s(
      h('sR|dsFeathers', () => b(R.map((k) => d(m0(0.4, 0.12, 0.014), S(k), [0, k - p / 2, p / 2 - 0.3])))),
      a.t(16052198),
      { outline: W },
    ),
  ),
    f() > 0 &&
      B.add(
        s(
          h('sR|dsFeatherTips', () =>
            b(
              R.map((k) =>
                d(m0(0.13, 0.105, 0.018), [0, 0, 0], [0, 0, 0])
                  .translate(0.29, 0, 0)
                  .applyMatrix4(
                    new Dt().compose(
                      new v(...S(k)),
                      new Pt().setFromEuler(new Gt(0, k - p / 2, p / 2 - 0.3)),
                      new v(1, 1, 1),
                    ),
                  ),
              ),
            ),
          ),
          a.t(q),
          { outline: !1 },
        ),
      ));
  const w = [F, R0, o0, 3840570, c0, nn],
    m = O0(
      i,
      c,
      [0, 0.4, -0.2],
      f() === 2 ? w.slice(0, 4) : f() ? w.slice(0, 3) : w.slice(0, 2),
      0.36,
      0.055,
      0.08,
    ),
    X = f() > 0 ? O0(i, L, [0, 0, 0.26], f() === 2 ? w.slice(2, 6) : w.slice(3, 5), 0.3, 0.05, 0.07) : [];
  (L0(i, o0, 0.03, 0.04),
    f() > 0 &&
      c.add(
        s(
          h('sR|dsMirror', () =>
            d(new S0(0.075, 0.075, 0.02, f() === 2 ? 14 : 8), [0, 0.28, 0.235], [p / 2 - 0.1, 0, 0]),
          ),
          a.t(13146698),
          { outline: !1 },
        ),
      ));
  const M = new Z();
  (i.handL.add(M), (i.weaponL = M));
  const g = new Z();
  (g.position.set(0, 0.1, 0.06),
    g.rotation.set(0, 0, 0),
    M.add(g),
    g.add(
      s(
        h('sR|drumFrame', () => d(new S0(0.21, 0.21, 0.07, u0(18, 8, 11), 1, !0), null, [p / 2, 0, 0])),
        a.t(z0, { side: w0 }),
        { outline: W },
      ),
    ),
    g.add(
      s(
        h('sR|drumHide', () => d(new S0(0.2, 0.2, 0.064, u0(18, 8, 11)), null, [p / 2, 0, 0])),
        a.t(15655622),
        { outline: !1 },
      ),
    ),
    g.add(
      s(
        h('sR|drumPaint', () =>
          b([
            d(new S0(0.05, 0.05, 0.07, u0(10, 5, 7)), null, [p / 2, 0, 0]),
            ...(f() > 0
              ? [0, 1, 2, 3].map((k) => d(E0(0.02, 0.25, 0.07), [0, 0, 0], [0, 0, (k * p) / 4]))
              : []),
          ]),
        ),
        a.t(u),
        { outline: !1 },
      ),
    ));
  const A = new j();
  (g.add(A), (i.anchors.drum = A));
  const H = new Z();
  (i.handR.add(H),
    (i.weaponR = H),
    H.add(
      s(
        h('sR|beater', () =>
          b([$([0, -0.08, 0], [0, 0.22, 0.02], 0.018, 5), $([0, 0.22, 0.02], [0, 0.34, 0.08], 0.018, 5)]),
        ),
        a.t(bt),
        { outline: W },
      ),
    ),
    H.add(s(f() === 2 ? _(0.04, 8, 6) : b0(0.045, 5, 1), a.t(u), { outline: !1, pos: [0, 0.35, 0.09] })));
  const x = new j();
  return (
    x.position.set(0, 0.36, 0.1),
    H.add(x),
    (i.anchors.staffTip = x),
    (i.anchors.weaponTip = x),
    i.sec.push((k) => {
      const E = k.time + k.seed,
        Y = H0(k, ['spin'], 0.08, 0.9),
        y = H0(k, ['castUp'], 0.1, 0.9);
      ot(m, k, 0.2 + Y * 1 + y * 0.3, 1, 0.2);
      for (let N = 0; N < X.length; N++) {
        const K = X[N];
        ((K.rotation.x = -0.15 - k.run * 0.5 - Y * 0.9 + Math.sin(E * (2 + N * 0.3) + N) * 0.08),
          (K.rotation.z = (N - (X.length - 1) / 2) * 0.25 + Math.sin(E * 1.5 + N) * 0.05));
      }
    }),
    h0(i, {
      styleObj: An,
      radius: 0.45,
      holdR: !0,
      holdL: !0,
      runHz: 1.3,
      stride: 0.22,
      lean: 0.45,
      bob: 0.3,
      nod: !0,
      rest: T({
        SRX: -1,
        SRZ: 0.15,
        ERX: -1.1,
        WR: 0.4,
        SLX: -0.9,
        SLZ: 0,
        ELX: -1.2,
        WL: 0,
        TX: 0.06,
        HX: -0.02,
      }),
      opts: n,
      key: 'sR_drumShaman',
    })
  );
}
const { gl: Z0, ss: re, tintBy: de, tintRatio: Zn, lockTube: rt } = g0;
function _n(n, t, o, r, e, u, i = 0.5) {
  return h(`sR15|deel|${n}`, () => {
    const a = f(),
      c = a === 2 ? 30 : 14,
      B = a === 2 ? [0, 0.4, 0.75, 0.83, 1] : [0, 0.78, 1],
      L = Zn(e, u),
      R = [];
    for (let g = 0; g < c; g++) R.push((g / c) * U - p);
    (R.push(i - 0.035, i + 0.035), R.sort((g, A) => g - A));
    const S = [],
      w = [],
      m = [],
      X = R.length + 1;
    for (const g of B)
      for (let A = 0; A <= R.length; A++) {
        const H = A === R.length ? R[0] + U : R[A],
          x = (t + (o - t) * g) * (1 + 0.05 * Math.pow(g, 1.3) * Math.sin(H * 7 + 0.4));
        S.push(Math.sin(H) * x, r / 2 - g * r, Math.cos(H) * x);
        const k = Math.abs(H - i) < 0.04 && g > 0.05;
        w.push(...(g > 0.8 || k ? L : [1, 1, 1]));
      }
    for (let g = 0; g < B.length - 1; g++)
      for (let A = 0; A < R.length; A++) {
        const H = g * X + A,
          x = H + X;
        m.push(H, H + 1, x, H + 1, x + 1, x);
      }
    const M = new $0();
    return (
      M.setAttribute('position', new G0(S, 3)),
      M.setAttribute('vcol', new G0(w, 3)),
      M.setIndex(m),
      M.computeVertexNormals(),
      M
    );
  });
}
function Yn(n, t, o) {
  return h(`sR15|hh|${n}`, () => {
    const r = f(),
      e = [];
    for (let u = 0; u < t; u++) {
      const i = (u / t) * U + 0.3,
        a = new v(Math.sin(i), 0, Math.cos(i)),
        c = [
          new v(0, 0, 0),
          new v(a.x * 0.06, 0.03, a.z * 0.06),
          new v(a.x * o * 0.55, -o * 0.25, a.z * o * 0.55),
          new v(a.x * o * 0.8, -o * 0.7, a.z * o * 0.8),
        ];
      e.push(
        rt(
          c,
          (B) => 0.065 * (1 - 0.7 * B),
          (B) => 0.026 * (1 - 0.6 * B),
          r === 2 ? 6 : 3,
          r === 2 ? 5 : 3,
          new v(0, -0.3, 0),
        ),
      );
    }
    return b(e);
  });
}
function Dn(n) {
  if (f() === 0) return gn(n);
  const t = F,
    o = k0,
    r = R0,
    e = p0({
      scale: 1,
      tw: 1,
      top: t,
      skirt: { color: t, bot: 0.35, len: 0.24, jag: 0 },
      legs: { thigh: o, shin: q, foot: q },
      arms: { upper: t, shoulder: t, forearm: t, hand: e0, cuff: f() === 2 ? c0 : void 0 },
      face: T0({ angle: 0.42 }),
      headGeo: f0,
    }),
    { M: u, torso: i } = e;
  e.skirt.geometry = _n('blade', 0.28, 0.35, 0.24, o, t);
  const a = it(e, { crown: t, fur: c0, knob: r, sy: 1.2, theta: 0.37 }),
    c = 0.47 * l0 * 1.2,
    B = I(new Z());
  (B.position.set(0, c + 0.05, 0),
    a.add(B),
    B.add(Z0(s(Yn('blade2', f() === 2 ? 8 : 5, 0.4), u.t(6163736), { outline: W }), 0.5)),
    at(e, x0),
    j0(e, o),
    e.torso.add(
      s(Vt(0.165, 0.058, !0, U, 18), u.t(c0), {
        outline: W,
        pos: [0, 0.452, 0],
        rot: [0.12, 0, 0],
        scale: [1, 1, 0.92],
      }),
    ),
    L0(e, r, 0.04, 0.045));
  const L = s0(e.rig, u.t(r), [0.15, 0.04, -0.2], 0.075, 0.2, 0.018),
    R = s0(e.rig, u.t(Et), [0.2, 0.04, -0.15], 0.06, 0.15, 0.016);
  F0(e, t);
  const S = new Z();
  (S.position.set(0.09, -0.08, 0.03),
    S.rotation.set(0, -0.75, 0),
    e.elL.add(S),
    S.add(s(W0('face'), u.t(c0), { outline: a0 })),
    S.add(s(W0('sun'), u.t(F), { outline: !1, pos: [0, 0, 0] })),
    S.add(Z0(s(W0('rim'), u.t(q), { outline: !1 }), 0.5)));
  const w = new Z();
  (e.handR.add(w),
    (e.weaponR = w),
    w.add(s(Mt(), u.t(q), { outline: !1 })),
    w.add(Z0(s(wt(), u.t(15133937), { outline: W }), 1)));
  const m = new j();
  return (
    m.position.set(0, 0.76, 0.02),
    w.add(m),
    (e.anchors.weaponTip = m),
    e.sec.push((X) => {
      const M = X.time + X.seed,
        g = X.run;
      ((L.rotation.x = 0.3 + g * 0.9 + Math.sin(M * 2.1) * 0.08 + Math.sin(M * 13) * 0.12 * g),
        (R.rotation.x = 0.25 + g * 0.8 + Math.sin(M * 2.4 + 1) * 0.08 + Math.sin(M * 12 + 1) * 0.12 * g),
        B.rotation.set(
          g * 0.35 + Math.sin(M * 2.2) * 0.05 + Math.sin(M * 11) * 0.06 * g,
          0,
          Math.sin(M * 1.6) * 0.05,
        ));
    }),
    h0(e, {
      style: 'sabre',
      radius: 0.45,
      rest: T({ WR: 1.55, ERX: -0.45, SLX: -0.35, SLZ: 0.32, ELX: -0.9 }),
      opts: n,
      key: 'sR15_steppeBlade',
    })
  );
}
function V0(n) {
  return h('sR15|grCap|' + n, () => {
    const t = f(),
      o = 0.455,
      r = p * 0.36,
      e = l0 * 1.15,
      u = o * Math.cos(r) * e,
      i = o * Math.sin(r);
    if (n === 'crown')
      return b([
        d(d0(o, t === 2 ? 20 : 12, 8, 0, U, 0, r, 8, 3, 10, 4), null, null, [1, e, i0]),
        O([0, 0.4, 0], [0, 1, 0.12], 0.3, 0.15, t === 2 ? 10 : 7),
      ]);
    if (n === 'brim') {
      const c = t === 2 ? 24 : 14,
        B = [],
        L = [];
      for (let S = 0; S <= c; S++) {
        const w = (S / c) * U,
          m = 0.075 + 0.02 * Math.cos(2 * w);
        for (const [X, M] of [
          [-0.005, -0.012],
          [0.05, m * 0.55],
          [0.04, m],
        ])
          B.push(Math.sin(w) * (i + X), u + M, Math.cos(w) * (i + X) * i0);
      }
      for (let S = 0; S < c; S++)
        for (let w = 0; w < 2; w++) {
          const m = S * 3 + w,
            X = m + 3;
          L.push(m, X, m + 1, m + 1, X, X + 1);
        }
      const R = new $0();
      return (R.setAttribute('position', new G0(B, 3)), R.setIndex(L), R.computeVertexNormals(), R);
    }
    const a = [];
    for (let c = 0; c < 4; c++) {
      const B = (c / 4) * U + p / 4,
        L = [];
      for (let R = 0; R <= 4; R++) {
        const S = r * (1 - R / 4),
          w = o + 0.008;
        L.push(new v(Math.sin(B) * Math.sin(S) * w, Math.cos(S) * w * e, Math.cos(B) * Math.sin(S) * w * i0));
      }
      (L.push(new v(0, 0.62, 0.06)),
        a.push(
          rt(
            L,
            () => 0.024,
            () => 0.016,
            t === 2 ? 8 : 4,
            t === 2 ? 4 : 3,
            new v(0, 0, 0),
          ),
        ));
    }
    return b(a);
  });
}
function Pn(n) {
  if (f() === 0) return kn(n);
  const t = xt,
    o = Bt,
    r = F,
    e = F,
    u = 5907480,
    i = p0({
      scale: 1.06,
      tw: 1.22,
      top: e0,
      skirt: { color: e, bot: 0.31, len: 0.12, jag: 0 },
      legs: { thigh: e0, shin: u, foot: u, thick: 1.18 },
      arms: { upper: t, shoulder: t, forearm: t, hand: e0, cuff: o0, thick: 1.15 },
      face: T0({ angle: 0.5, mouth: 'grit', extra: { eyeH: 0.074 } }),
      headGeo: f0,
    }),
    { M: a, torso: c, head: B, tw: L } = i;
  (c.add(
    s(
      h('sR15|grYoke', () =>
        d(d0(1, f() === 2 ? 22 : 14, 8, p * 0.62, p * 1.76, 0, p * 0.62, 8, 3, 11, 4), [0, 0.2, 0], null, [
          0.33 * L,
          0.35,
          0.32 * L * r0,
        ]),
      ),
      a.t(t, { side: w0 }),
      { outline: a0 },
    ),
  ),
    c.add(
      s(
        h('sR15|grYokeTrim', () => {
          const X = [];
          for (const H of [-1, 1]) {
            const x = H * p * 0.62;
            X.push(
              $(
                [Math.sin(x) * 0.33 * L, 0.2 + 0.35, Math.cos(x) * 0.32 * L * r0 * 0.2],
                [Math.sin(x) * 0.34 * L, 0.2 + 0.35 * Math.cos(p * 0.62), Math.cos(x) * 0.33 * L * r0],
                0.024,
                5,
              ),
            );
          }
          const M = p * 0.62,
            g = f() === 2 ? 18 : 10,
            A = [];
          for (let H = 0; H <= g; H++) {
            const x = p * 0.62 + (H / g) * p * 1.76;
            A.push(
              new v(
                -Math.cos(x) * Math.sin(M) * 0.338 * L,
                0.2 + Math.cos(M) * 0.35 + 0.012,
                Math.sin(x) * Math.sin(M) * 0.328 * L * r0,
              ),
            );
          }
          return (
            X.push(
              rt(
                A,
                () => 0.045,
                () => 0.02,
                g * 2,
                f() === 2 ? 4 : 3,
                new v(0, 0.6, 0),
              ),
            ),
            b(X)
          );
        }),
        a.t(r),
        { outline: !1 },
      ),
    ),
    c.add(
      s(
        h('sR|grPecs', () =>
          b([-1, 1].map((X) => d(_(1, 10, 6), [X * 0.11, 0.31, 0.21], null, [0.11, 0.07, 0.05]))),
        ),
        a.t(nt),
        { outline: !1 },
      ),
    ),
    L0(i, o, 0.03, 0.045));
  const R = s0(i.rig, a.t(o), [0.17, 0.03, 0.25], 0.06, 0.16, 0.016);
  F0(i, u, 1.1);
  for (const X of [i.kneeR, i.kneeL])
    X.add(Z0(s(B0(0.09, 0.025, 5, 12, 8), a.t(o0), { outline: !1, pos: [0, 0, 0], rot: [p / 2, 0, 0] }), 1));
  const S = new Z();
  (S.position.set(0, 0.08, -0.02),
    (S.rotation.x = -0.25),
    B.add(S),
    S.add(s(V0('crown'), a.t(t), { outline: a0 })),
    S.add(s(V0('brim'), a.t(r, { side: w0 }), { outline: W })),
    S.add(Z0(s(V0('seams'), a.t(o0), { outline: !1 }), 1)),
    S.add(
      Z0(s(f() === 2 ? _(0.06, 10, 8) : b0(0.06, 5, 1), a.t(o0), { outline: !1, pos: [0, 0.71, 0.04] }), 1),
    ));
  const w = O0(i, S, [0, 0.3, -0.38], [r, o0], 0.26, 0.055, 0.05),
    m = new j();
  return (
    m.position.set(0, -0.02, 0.03),
    i.handR.add(m),
    (i.anchors.weaponTip = m),
    i.sec.push((X) => {
      ot(w, X, 0.35);
      const M = X.time + X.seed,
        g = X.run;
      R.rotation.x = -0.15 - g * 0.3 + Math.sin(M * 2.2) * 0.06 - Math.abs(Math.sin(M * 11)) * 0.15 * g;
    }),
    h0(i, {
      styleObj: Yt,
      radius: 0.5,
      runHz: 2,
      stride: 0.75,
      lean: 1.1,
      waddle: 0.06,
      rest: T({
        SRX: -0.95,
        SRZ: 0.55,
        ERX: -1.5,
        SLX: -0.95,
        SLZ: 0.55,
        ELX: -1.5,
        BX: 0.12,
        BY: -0.05,
        LRZ: 0.16,
        LLZ: 0.16,
        KR: 0.3,
        KL: 0.3,
        LRX: -0.18,
        LLX: -0.18,
      }),
      runPose: T({ SRZ: 0.5, SLZ: 0.5 }),
      opts: n,
      key: 'sR15_grappler',
    })
  );
}
const Gn = {
  steppeBlade: Dn,
  horseArcher: hn,
  torchRunner: Mn,
  warEagle: En,
  sandStalker: Bn,
  grappler: Pn,
  ironRider: Xn,
  firePot: Hn,
  drumShaman: Wn,
};
function le(n, t = {}) {
  Kt(t);
  const o = Gn[n];
  if (!o) throw new Error('steppeRaiders: unknown raider ' + n);
  return o(t);
}
export { ie as NOTES, ae as STYLE, oe as WHO, le as make };
