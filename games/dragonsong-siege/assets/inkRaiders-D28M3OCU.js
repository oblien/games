import {
  G,
  g as gn,
  V as C,
  Q as Ln,
  t as Xn,
  h as tn,
  e as mn,
  D as D0,
  as as en,
  P as wn,
  i as an,
  ad as on,
  E as sn,
  k as Sn,
  l as z0,
} from './three.module-DmVVhVvg.js';
import { K as P } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    begin: bn,
    buildBiped: d0,
    beastBase: ln,
    finish: i0,
    geo: a,
    merged: k,
    xf: X,
    part: t,
    sph: Y,
    cyl: $,
    capsule: kn,
    boxG: n0,
    coneAt: K,
    rodBetween: N,
    torusRaw: D,
    gem: k0,
    sg: P0,
    sphPart: C0,
    revolve: Xt,
    K: x,
    mirror: L0,
    basic: t0,
    basicHDR: h0,
    J: U,
    outlineThin: v,
    outlineMed: r0,
    onSurf: T0,
    torsoR: p0,
    hornGeo: rn,
    hairCapGeo: _0,
    hairSheetGeo: yn,
    hangDown: dn,
    crossCollar: En,
    hoodShell: cn,
    skirtGeo: Bn,
    spikeFrom: s0,
    tailSeg: Mn,
    poseHawk: Hn,
    applyHawk: Tn,
    smooth: vn,
    CI: mt,
    TORSO_SZ: F,
    HEAD_R: W,
    HIT: A0,
    SPIN: Zn,
    STYLES: wt,
    KEG_UP: xn,
    KEG_SLAM: Kn,
  } = P,
  H = Math.PI,
  v0 = H * 2,
  _n = 0.92,
  An = 0.96,
  St = {
    id: 'ink',
    letter: 'A',
    name: { en: 'The Ink Demons', vi: 'Mặc Ma' },
    pitch: {
      en: 'The demons of a wuxia demon cult: almost human, beautiful and wrong. Bone-pale skin marked with brushed ink, long hair, slender horns and eyes that glow gold or red, dressed in moonlit white, silver, indigo and violet with a stroke of cinnabar; they menace by stillness and speed.',
      vi: 'Lũ ma đầu của một tà giáo giang hồ: gần như người, đẹp mà sai lệch. Da trắng như xương điểm những nét mực vẩy bút, tóc dài, sừng mảnh, mắt rực vàng hay đỏ, khoác sắc trăng bạc, trắng ngà, chàm và tím, điểm một nét son; đáng sợ ở sự tĩnh lặng và tốc độ.',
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
      en: 'Quỷ Tốt, the demon foot-soldier: a small ash-pale demon with two stubby bone horns, red eyes, spiky silver hair under a cinnabar headband, three ink slashes across one cheek, a ragged indigo tunic and one cinnabar-lacquered shoulder plate. He swings a broad notched cleaver.',
      vi: 'Quỷ Tốt: con quỷ nhỏ da trắng tro, hai chiếc sừng xương ngắn cũn, mắt đỏ, tóc bạc dựng ngược dưới dải khăn son, ba vệt mực chém ngang một bên má, áo chàm rách tả tơi và một miếng giáp vai sơn son. Hắn vung thanh đao phay bản rộng sứt mẻ.',
    },
    archer: {
      en: 'Quỷ Nỗ Thủ, the demon crossbowman: lean and springy, a lilac hood with two bone horns pushed through it, a band of ink brushed across the eyes with gold eyes burning on it. A silver crossbow with a cinnabar bolt, a quiver of red-fletched bolts on the back; he hops away and shoots again.',
      vi: 'Quỷ Nỗ Thủ: gầy gò, nhún nhảy, đội mũ trùm tím nhạt có hai sừng xương đâm xuyên qua, một dải mực quệt ngang mắt, trên đó đôi mắt vàng rực cháy. Tay cầm nỏ bạc lắp mũi tên son, sau lưng đeo ống tên lông đỏ; hắn bật nhảy lùi rồi lại bắn.',
    },
    runner: {
      en: 'Phong Quỷ, the wind imp: the smallest thing on foot, all ears and feet, leaning far forward as it runs. A long gold scarf and a white mane stream out behind it, ink wind curls on its bare chest; hooked bone claws instead of a weapon.',
      vi: 'Phong Quỷ: thứ nhỏ nhất chạy trên mặt đất, tai dài chân to, chạy chúi hẳn người về phía trước. Chiếc khăn vàng dài và bờm tóc trắng tung bay phía sau, ngực trần vẽ những xoáy gió bằng mực; không cầm vũ khí, chỉ có móng vuốt xương cong như móc câu.',
    },
    flyer: {
      en: 'Phi Thiên Dạ Xoa, the flying yaksha: a small ash-pale demon on wide cinnabar bat wings ribbed with bone, white hair swept back between two ink-tipped horns, red eyes and a fanged jaw, a thin tail ending in a cinnabar barb. It dives talons first.',
      vi: 'Phi Thiên Dạ Xoa: con quỷ nhỏ da trắng tro trên đôi cánh dơi son rộng gân xương, tóc trắng vuốt ngược giữa hai chiếc sừng đầu nhúng mực, mắt đỏ, hàm đầy nanh, cái đuôi mảnh kết thúc bằng một mũi ngạnh son. Nó bổ nhào, móng vuốt chĩa xuống trước.',
    },
    shadow: {
      en: 'Ảnh Quỷ, the shadow demon: thin and crouched, wrapped in ink-dark cloth that trails off like smoke, two pale horns through the hood. Only a bone-white mask with burning red eye slits and three long silver claw blades on each hand show when it strikes.',
      vi: 'Ảnh Quỷ: gầy, khom rạp, quấn kín trong lớp vải đen như mực, vạt vải rủ ra như làn khói, hai chiếc sừng trắng nhợt đâm qua mũ trùm. Khi ra đòn mới thấy chiếc mặt nạ trắng xương với hai khe mắt đỏ rực và ba lưỡi vuốt bạc dài trên mỗi bàn tay.',
    },
    brawler: {
      en: 'Cuồng Quỷ, the frenzied demon: broad and bare-armed, ash skin cracked all over with ink like broken porcelain, red eyes under a heavy brow, short horns and tusks. Huge clawed hands, cinnabar trousers, and a ridge of bone spines from crown to waist that bristles up when he goes berserk.',
      vi: 'Cuồng Quỷ: vạm vỡ, cởi trần, da trắng tro nứt khắp người những đường mực như sứ vỡ, mắt đỏ dưới vầng trán gồ, sừng ngắn và răng nanh chìa ra. Đôi bàn tay khổng lồ đầy vuốt, quần son, một hàng gai xương chạy từ đỉnh đầu xuống tận thắt lưng, dựng đứng lên khi hắn nổi cơn cuồng bạo.',
    },
    oxhead: {
      en: "Ngưu Đầu, Ox-Head, the underworld warden: the biggest of the host, a pale grey ox head with wide ink-tipped bone horns, red eyes and a cinnabar warrant seal on the brow, an iron collar with a broken chain, a silver-scaled warden's skirt. He batters gates with a great cinnabar mallet banded in gold.",
      vi: 'Ngưu Đầu, viên ngục tốt cõi âm: to lớn nhất cả đạo quân, đầu trâu xám nhợt với đôi sừng xương rộng đầu nhúng mực, mắt đỏ, giữa trán đóng một ấn lệnh son; cổ đeo vòng sắt còn lủng lẳng đoạn xích đứt, quấn váy giáp vảy bạc của quỷ sai. Hắn nện cổng bằng chiếc chùy gỗ khổng lồ sơn son đai vàng.',
    },
    firebug: {
      en: 'Hỏa Quỷ, the fire imp: a grinning little imp with a cinnabar flame of hair and wide gold eyes, hugging a glowing paper lantern bigger than itself, ribbed in ink and brushed with a flame swirl, its fuse already burning on top.',
      vi: 'Hỏa Quỷ: con tiểu quỷ nhe răng cười toe, chỏm tóc đỏ son như ngọn lửa, đôi mắt vàng tròn xoe, ôm khư khư chiếc đèn lồng giấy sáng rực còn to hơn cả người nó, nan đen như mực, vẽ một xoáy lửa, ngòi nổ trên đỉnh đã cháy xèo xèo.',
    },
    healer: {
      en: 'Vu Quỷ, the demon shaman: hunched in a long jade robe, long silver hair, a tall fan of bone plates crowning a gold headband from which a fringe of jade beads hides the eyes. Its bone staff carries a gold ring hung with little bells and a cinnabar gourd; the healing light burns in the ring.',
      vi: 'Vu Quỷ: con quỷ phù thủy lưng còng trong chiếc áo dài màu ngọc bích, tóc dài bạc trắng, đầu đội vành mũ những phiến xương xòe như nan quạt trên dải băng vàng, rèm chuỗi hạt ngọc rủ xuống che kín đôi mắt. Cây gậy xương mang chiếc vòng vàng treo chuông nhỏ và một quả hồ lô son; ánh sáng chữa thương bùng lên giữa vòng.',
    },
    spiderling: {
      en: "Nhện Con, a spiderling of the Spider Lady's brood: a head-sized spider with a silver body and a ring of little gold eyes, a bone-white abdomen brushed with a small ink demon mask, eight bone legs dipped in ink at the tips.",
      vi: 'Nhện Con, lứa con của Thiên Ti Chu Nương: con nhện to bằng cái đầu người, thân trước màu bạc với một vòng mắt vàng li ti, bụng trắng như xương vẽ mặt quỷ nhỏ bằng mực, tám chân xương đầu nhúng mực.',
    },
  },
  z = 2367548,
  X0 = 1183260,
  e0 = 13120811,
  Z0 = 9314850,
  Yn = 14833482,
  g0 = 14463567,
  In = 15783562,
  Q = 15657180,
  S0 = 13485236,
  M0 = 11844811,
  b0 = 14936304,
  hn = 8028822,
  O0 = 3095420,
  W0 = 2041686,
  H0 = 5531308,
  Gn = 7097506,
  Dn = 4600174,
  Nn = 10389196,
  Pn = 5217926,
  Cn = 9425078,
  un = 6275744,
  m0 = [2.3, 1.55, 0.35],
  Y0 = [2.6, 0.32, 0.18],
  w0 = 16765002,
  y0 = 16729136,
  fn = 14472669,
  J = (p, n, u) => {
    const L = u <= p ? 0 : u >= n ? 1 : (u - p) / (n - p);
    return L * L * (3 - 2 * L);
  },
  On = (p, n, u) => (p < n ? n : p > u ? u : p),
  B0 = (p, n, u) => p + (n - p) * u,
  N0 = (p, n, u = 0.12, L = 0.85) =>
    p.act === n ? J(0, u, p.actT / p.actDur) * (1 - J(L, 1, p.actT / p.actDur)) : 0,
  Rn = (p) => J(0, 0.1, p) * (1 - J(0.62, 1, p)),
  Wn = (p) => J(0.3, 0.42, p);
function I0(p) {
  let n = p.run;
  if (p.act === 'dash' || p.act === 'spin') {
    const u = p.actT / p.actDur;
    n = Math.max(n, J(0, 0.15, u) * (1 - J(0.8, 1, u)));
  }
  return n;
}
function x0(p, n, u, L, r) {
  const l = [];
  let h = p;
  for (let i = 0; i < u; i++) {
    const o = U(new G());
    (i === 0 ? o.position.set(n[0], n[1], n[2]) : (o.position.y = -L[i - 1]),
      h.add(o),
      r(o, i),
      l.push(o),
      (h = o));
  }
  return l;
}
function K0(p, n, u, L, r, l, h, i = 0, o = 1) {
  const f = h.time + h.seed;
  dn(p[0], n, u, L, r);
  for (let R = 1; R < p.length; R++)
    p[R].rotation.set(
      l * R * 0.5 + Math.sin(f * 2.3 - R * 0.9 + i) * 0.12 * o,
      0,
      Math.sin(f * 1.7 - R * 0.8 + i) * 0.1 * o,
    );
}
function c0(p, n, u, L = 0, r = 0, l = null, h = null) {
  const i = new en();
  return (
    h ? T0(i, n, u, L, r, h[0], h[1], h[2]) : T0(i, n, u, L, r),
    l && i.scale.set(l[0], l[1], l[2]),
    i.updateMatrix(),
    p.clone().applyMatrix4(i.matrix)
  );
}
function pn(p, n, u, L, r) {
  return a('iR|ink|' + p, () => {
    const l = [],
      h = [],
      i = [],
      o = new C(),
      f = new C(),
      R = new C(),
      y = new C(),
      B = new C(),
      S = new C(),
      Z = (s, E) => {
        const c = E * (s.length - 1),
          g = Math.min(s.length - 2, Math.floor(c)),
          d = c - g;
        return [s[g][0] + (s[g + 1][0] - s[g][0]) * d, s[g][1] + (s[g + 1][1] - s[g][1]) * d];
      },
      m = (s, E, c) => {
        const g = n(E) + r;
        return c.set(Math.sin(s) * g, E, Math.cos(s) * g * u);
      };
    for (const s of L) {
      const E = s.p,
        c = Math.max(1, Math.round(P0(2, 1, 1) * (E.length - 1))),
        g = l.length / 3;
      for (let d = 0; d <= c; d++) {
        const e = d / c,
          [b, A] = Z(E, e);
        (m(b, A, o), f.set(Math.sin(b), 0, Math.cos(b) / u).normalize());
        const [O, M] = Z(E, Math.max(0, e - 0.5 / c)),
          [T, o0] = Z(E, Math.min(1, e + 0.5 / c));
        if (
          (R.subVectors(m(T, o0, S), m(O, M, B)).normalize(),
          y
            .crossVectors(f, R)
            .normalize()
            .multiplyScalar((s.w[0] + (s.w[1] - s.w[0]) * e) / 2),
          l.push(o.x - y.x, o.y - y.y, o.z - y.z, o.x + y.x, o.y + y.y, o.z + y.z),
          h.push(f.x, f.y, f.z, f.x, f.y, f.z),
          d)
        ) {
          const q = g + d * 2;
          i.push(q - 2, q, q - 1, q - 1, q, q + 1);
        }
      }
    }
    const w = new Sn();
    return (
      w.setAttribute('position', new z0(l, 3)),
      w.setAttribute('normal', new z0(h, 3)),
      w.setIndex(i),
      w
    );
  });
}
const F0 = (p, n, u, L = 0.011) => pn('t|' + p + '|' + n, (r) => p0(r, n), F, u, L),
  Fn = (p, n, u) => pn('l|' + p + '|' + n, () => n, 1, u, 0.005);
function a0(p, n, u = null, L = 0.008) {
  return a('iR|hink|' + p, () => {
    const r = [];
    for (const l of n) {
      const h = l.p,
        i = h.length - 1;
      for (let o = 0; o < i; o++) {
        const [f, R] = h[o],
          [y, B] = h[o + 1],
          S = l.w[0] + (l.w[1] - l.w[0]) * ((o + 0.5) / i),
          Z = new wn(Math.hypot(y - f, B - R) + S * 0.55, S);
        (Z.deleteAttribute('uv'),
          r.push(c0(Z, (f + y) / 2, (R + B) / 2, L, Math.atan2(B - R, y - f), null, u)));
      }
    }
    return k(r);
  });
}
function l0(p, n) {
  const u = P.LV,
    L = [];
  for (const r of [-1, 1]) {
    const l = new G();
    n.abc
      ? T0(l, r * n.x, n.y, n.lift ?? -0.006, r * (n.roll || 0), n.abc[0], n.abc[1], n.abc[2])
      : T0(l, r * n.x, n.y, n.lift ?? -0.006, r * (n.roll || 0));
    const h = u ? Y(1, 10, 7) : k0(1, 5, 1);
    (n.noSocket || l.add(t(h, t0(n.socket ?? X0), { outline: !1, scale: [n.w * 1.32, n.h * 1.5, 0.03] })),
      l.add(
        t(h, u ? h0(...(n.glow || m0)) : t0(n.low ?? w0), {
          outline: !1,
          cast: !1,
          pos: [0, 0, 0.012],
          scale: [n.w, n.h, 0.03],
        }),
      ),
      (n.parent || p).add(l),
      L.push(l));
  }
  return L;
}
function u0(p, n, u, L, r, l = Q, h = z) {
  const i = P.LV,
    o = P0(7, 4, 5),
    f = (R) => (i === 2 ? u(R) : u(R).filter((y, B, S) => B === 0 || B >= S.length - 2 || B % 2 === 0));
  (p.head.add(
    t(
      a('iR|' + n + 'Horns', () => k([-1, 1].flatMap((R) => rn(f(R).slice(0, -1), L, r * 1.4, o)))),
      p.M.t(l),
      { outline: v },
    ),
  ),
    p.head.add(
      t(
        a('iR|' + n + 'HornTips', () =>
          k(
            [-1, 1].map((R) => {
              const y = f(R),
                B = y[y.length - 2],
                S = y[y.length - 1];
              return K(
                B,
                [S[0] - B[0], S[1] - B[1], S[2] - B[2]],
                Math.hypot(S[0] - B[0], S[1] - B[1], S[2] - B[2]),
                r * 1.4,
                o,
              );
            }),
          ),
        ),
        p.M.t(h),
        { outline: i ? v : !1 },
      ),
    ));
}
function V0(p, n, u) {
  return a('iR|slab|' + p, () => {
    const L = new an(n.map(([l, h]) => new on(l, -h))),
      r = new sn(L, { depth: u, bevelEnabled: !1, curveSegments: 1 });
    return (r.deleteAttribute('uv'), r.translate(0, 0, -u / 2), r.rotateX(-H / 2), r);
  });
}
function zn(p, n, u) {
  return a('iR|blade|' + p, () => {
    const L = new an(n.map(([l, h]) => new on(l, h))),
      r = new sn(L, { depth: u, bevelEnabled: !1, curveSegments: 1 });
    return (r.deleteAttribute('uv'), r.translate(0, 0, -u / 2), r.rotateY(-H / 2), r);
  });
}
const j = (p, n, u, L) => {
    const r = new en();
    return (r.position.set(n, u, L), p.add(r), r);
  },
  Vn = x({
    WR: 1.55,
    ERX: -0.45,
    SLX: -0.35,
    SLZ: 0.32,
    ELX: -0.9,
    BX: 0.08,
    HX: -0.05,
    KR: 0.12,
    KL: 0.12,
    LRX: -0.06,
    LLX: -0.06,
  });
function qn(p) {
  const n = P.LV,
    u = n === 2,
    L = fn,
    r = 13028569,
    l = d0({
      scale: 1,
      tw: 1,
      top: H0,
      skirt: { color: O0, bot: 0.36, len: 0.22, jag: 0.045 },
      legs: { thigh: W0, shin: S0, foot: z },
      arms: { upper: H0, shoulder: H0, forearm: L, hand: L, cuff: n ? S0 : void 0 },
      face: { none: !0, skin: L },
    }),
    { M: h, torso: i, head: o } = l,
    f = h.t(z),
    R = h.t(e0);
  ((l.eyes = l0(o, { x: 0.16, y: -0.03, w: 0.074, h: 0.04, roll: 0.36, glow: Y0, low: y0 })),
    n &&
      o.add(
        t(
          a0(
            'blBrows',
            [-1, 1].map((S) => ({
              p: [
                [S * 0.07, 0.035],
                [S * 0.16, 0.065],
                [S * 0.26, 0.11],
              ],
              w: [0.045, 0.016],
            })),
          ),
          f,
          { outline: !1 },
        ),
      ),
    o.add(
      t(
        a('iR|blMouth', () => c0(n0(0.13, 0.022, 0.014), 0, -0.2, 0.004)),
        t0(X0),
        { outline: !1 },
      ),
    ),
    n &&
      o.add(
        t(
          a('iR|blFangs', () =>
            k([-1, 1].map((S) => K(P.headPt(S * 0.045, -0.195, 0), [S * 0.15, 1, 0.35], 0.06, 0.016, 4))),
          ),
          h.t(Q),
          { outline: !1 },
        ),
      ),
    n &&
      o.add(
        t(
          a0(
            'blSlashes',
            [0, 1, 2].map((S) => ({
              p: [
                [0.13 + S * 0.05, 0.02 - S * 0.012],
                [0.19 + S * 0.05, -0.15 - S * 0.012],
              ],
              w: [0.026, 0.006],
            })),
          ),
          f,
          { outline: !1 },
        ),
      ),
    u0(
      l,
      'bl',
      (S) => [
        [S * 0.16, 0.28, 0.22],
        [S * 0.22, 0.39, 0.22],
        [S * 0.24, 0.47, 0.28],
        [S * 0.22, 0.52, 0.36],
      ],
      0.06,
      0.03,
    ),
    o.add(
      t(
        a('iR|blHair', () =>
          k([
            _0(0.3, 0.448, 0.5),
            s0([0, 1, -0.1], 0.16, 0.1),
            s0([0.5, 0.8, -0.2], 0.15, 0.09),
            s0([-0.5, 0.8, -0.2], 0.15, 0.09),
            s0([0.25, 0.6, -0.75], 0.16, 0.1),
            s0([-0.25, 0.6, -0.75], 0.16, 0.1),
            s0([0, 0.2, -1], 0.14, 0.1),
            ...(n
              ? [
                  s0([0.2, 0.95, 0.35], 0.13, 0.08),
                  s0([-0.2, 0.95, 0.35], 0.13, 0.08),
                  s0([0.7, 0.5, -0.5], 0.13, 0.08),
                  s0([-0.7, 0.5, -0.5], 0.13, 0.08),
                ]
              : []),
          ]),
        ),
        h.t(r),
        { outline: v },
      ),
    ),
    o.add(
      t(
        a('iR|blBand', () => X(D(0.43, 0.036, 5, 26, 10), [0, 0.13, 0], [H / 2 + 0.12, 0, 0], [1, 0.96, 1])),
        R,
        { outline: !1 },
      ),
    ));
  const y = x0(o, [0.04, 0.11, -0.43], u ? 2 : 1, [0.2], (S, Z) => {
    S.add(
      t(
        a('iR|blBandT' + Z + (u ? '' : 'L'), () =>
          X(n0(0.075 - Z * 0.01, u ? 0.21 : 0.36, 0.018), [0, u ? -0.1 : -0.17, 0]),
        ),
        R,
        { outline: Z ? !1 : v },
      ),
    );
  });
  (l.shL.add(
    t(
      a('iR|blPauldron', () =>
        X(C0(0.15, 12, 7, 0, v0, 0, H * 0.5, 6, 3, 8, 4), [0.02, 0, 0], [0, 0, -0.4], [1.1, 0.9, 1.1]),
      ),
      R,
      { outline: v },
    ),
  ),
    n &&
      l.shL.add(
        t(
          a('iR|blPauldronRim', () =>
            X(D(0.165, 0.016, 3, 14, 8), [0.02, 0, 0], [H / 2, 0.4, 0], [1, 1.1, 1]),
          ),
          h.t(b0),
          { outline: !1 },
        ),
      ),
    i.add(
      t(
        a('iR|blStrap', () => X(D(0.27, 0.026, 4, 24, 10), [0, 0.25, 0], [H / 2, 0.6, 0], [1, F, 1])),
        f,
        { outline: !1 },
      ),
    ),
    i.add(
      t(
        a('iR|blBelt', () => X(D(0.29, 0.04, 4, 24, 10), [0, 0.03, 0], [H / 2, 0, 0], [1, F, 1])),
        f,
        { outline: !1 },
      ),
    ));
  const B = new G();
  return (
    l.handR.add(B),
    (l.weaponR = B),
    B.add(
      t(
        zn(
          'blCleaver',
          [
            [-0.03, 0.06],
            [-0.035, 0.3],
            [-0.05, 0.33],
            [-0.04, 0.38],
            [-0.045, 0.56],
            [-0.06, 0.6],
            [-0.05, 0.66],
            [-0.02, 0.76],
            [0.1, 0.72],
            [0.115, 0.5],
            [0.09, 0.2],
            [0.05, 0.06],
          ],
          0.018,
        ),
        h.t(14081510),
        { outline: v },
      ),
    ),
    B.add(
      t(
        a('iR|blHilt', () =>
          k([
            X($(0.026, 0.028, 0.2, 6), [0, -0.03, 0]),
            X($(0.065, 0.065, 0.025, 8), [0, 0.07, 0.02], null, [1, 1, 0.7]),
          ]),
        ),
        f,
        { outline: !1 },
      ),
    ),
    n &&
      B.add(
        t(
          a('iR|blTassel', () =>
            k([N([0, -0.13, 0], [0, -0.18, 0], 0.01, 4), K([0, -0.3, 0], [0, 1, 0], 0.13, 0.035, 5)]),
          ),
          R,
          { outline: !1 },
        ),
      ),
    (l.anchors.weaponTip = j(B, 0, 0.75, 0)),
    l.sec.push((S) => {
      const Z = S.time + S.seed,
        m = I0(S);
      K0(y, l.spinG, 0.7, 0.35 + m * 0.9 + Math.sin(Z * 13) * 0.1 * m, -0.12, 0.1, S, 0, 0.6 + m);
    }),
    i0(l, { style: 'sabre', radius: 0.45, rest: Vn, opts: p, key: 'inkR_blade' })
  );
}
const jn = x({
    SRX: -1.5,
    SRZ: 0.12,
    ERX: -0.3,
    WR: 1.57,
    SLX: -1.4,
    SLZ: -0.42,
    ELX: -0.5,
    TY: -0.25,
    HY: 0.22,
    HX: 0.04,
    BX: 0.04,
    LRX: -0.3,
    LLX: 0.3,
    KR: 0.35,
    KL: 0.25,
  }),
  Qn = x({
    SRX: -1.3,
    SRZ: 0.12,
    ERX: -0.42,
    WR: 1.4,
    SLX: -1.22,
    SLZ: -0.42,
    ELX: -0.6,
    TY: -0.22,
    HY: 0.2,
    HX: -0.06,
    BX: -0.1,
    BF: -0.07,
    LRX: -0.3,
    LLX: 0.35,
    KR: 0.4,
    KL: 0.3,
  }),
  Un = x({
    SRX: -0.85,
    SRZ: 0.2,
    ERX: -0.75,
    WR: 1.57,
    SLX: -0.75,
    SLZ: -0.3,
    ELX: -1,
    BY: -0.08,
    BX: 0.12,
    KR: 0.6,
    KL: 0.6,
    LRX: -0.45,
    LLX: -0.45,
    HX: 0.1,
  }),
  Jn = x({
    SRX: -0.7,
    SRZ: 0.2,
    ERX: -0.85,
    WR: 1.4,
    SLX: -0.65,
    SLZ: -0.3,
    ELX: -1.05,
    BY: -0.08,
    BX: 0,
    BF: -0.06,
    KR: 0.6,
    KL: 0.6,
    LRX: -0.45,
    LLX: -0.45,
  }),
  $n = {
    atk: [jn, Qn],
    atk2: [Un, Jn],
    cast: x({
      SRX: -2.35,
      SRZ: 0.1,
      ERX: -0.25,
      WR: 0.7,
      SLX: -2.15,
      SLZ: -0.3,
      ELX: -0.45,
      HX: -0.45,
      BX: -0.12,
      TX: -0.06,
      KR: 0.3,
      KL: 0.3,
    }),
    castUp: [
      x({
        SRX: -2.8,
        SRZ: 0.05,
        ERX: -0.15,
        WR: 0.15,
        SLX: -2.6,
        SLZ: -0.2,
        ELX: -0.4,
        HX: -0.5,
        BX: -0.15,
        BY: 0.12,
        KR: 0.2,
        KL: 0.2,
      }),
      x({
        SRX: -1.2,
        SRZ: 0.05,
        ERX: -0.2,
        WR: 2.2,
        SLX: -1.05,
        SLZ: -0.3,
        ELX: -0.5,
        HX: 0.2,
        BX: 0.4,
        BY: -0.12,
        KR: 0.8,
        KL: 0.8,
        LRX: -0.6,
        LLX: -0.6,
      }),
    ],
    spin: x({
      SRX: -0.2,
      SRZ: 1.4,
      ERX: -0.1,
      WR: 1.57,
      SLX: -0.2,
      SLZ: 1.3,
      ELX: -0.2,
      BX: 0.06,
      LRZ: 0.14,
      LLZ: 0.14,
    }),
    dash3: [
      x({
        BY: -0.13,
        BX: 0.3,
        BF: 0,
        LRX: -0.7,
        LLX: -0.7,
        KR: 1.2,
        KL: 1.2,
        SRX: -0.7,
        SLX: -0.6,
        ERX: -0.8,
        ELX: -0.9,
        HX: -0.2,
      }),
      x({
        BY: 0.34,
        BX: -0.4,
        BF: -0.45,
        LRX: -1,
        LLX: -0.9,
        KR: 1.5,
        KL: 1.4,
        SRX: -1.3,
        SLX: -1.2,
        ERX: -0.4,
        ELX: -0.5,
        HX: 0.25,
      }),
      x({
        BY: -0.1,
        BX: 0.32,
        BF: -0.4,
        LRX: -0.6,
        LLX: -0.6,
        KR: 1,
        KL: 1,
        SRX: -0.9,
        SLX: -0.8,
        ERX: -0.6,
        ELX: -0.7,
        HX: -0.2,
      }),
    ],
    hit: A0,
  };
function nt(p) {
  const n = P.LV,
    u = 15525602,
    L = Nn,
    r = Gn,
    l = d0({
      scale: 0.9,
      tw: 0.86,
      top: M0,
      skirt: { color: r, bot: 0.32, len: 0.2, jag: 0.04 },
      legs: { thigh: W0, shin: Q, foot: z },
      arms: { upper: M0, shoulder: M0, forearm: r, hand: u },
      face: { none: !0, skin: u },
    }),
    { M: h, torso: i, head: o } = l,
    f = h.t(z),
    R = h.t(e0);
  (o.add(
    t(
      a0('arBand', [
        {
          p: [
            [-0.36, 0],
            [-0.2, -0.035],
            [0, -0.04],
            [0.2, -0.035],
            [0.36, 0],
          ],
          w: [0.1, 0.13],
        },
      ]),
      f,
      { outline: !1 },
    ),
  ),
    (l.eyes = l0(o, {
      x: 0.15,
      y: -0.035,
      w: 0.072,
      h: 0.03,
      roll: 0.25,
      glow: m0,
      low: w0,
      noSocket: !0,
      lift: 0.004,
    })),
    o.add(
      t(
        a('iR|arMouth', () => c0(n0(0.07, 0.016, 0.014), 0, -0.2, 0.004)),
        t0(Z0),
        { outline: !1 },
      ),
    ),
    o.add(
      t(
        a('iR|arHood', () => k([cn(), K([0, 0.16, -0.32], [0, -0.45, -1], 0.3, 0.16, 8)])),
        h.t(L, { side: D0 }),
        { outline: r0 },
      ),
    ),
    u0(
      l,
      'ar',
      (m) => [
        [m * 0.2, 0.33, 0.12],
        [m * 0.27, 0.45, 0.03],
        [m * 0.3, 0.53, -0.1],
        [m * 0.3, 0.56, -0.24],
      ],
      0.045,
      0.022,
    ),
    i.add(
      t(Bn(0.16, 0.31, 0.2, 0.03, 14), h.t(L, { side: D0 }), {
        pos: [0, 0.5, 0],
        scale: [1, 1, 0.9],
        outline: v,
      }),
    ),
    i.add(
      t(
        a('iR|arBelt', () => X(D(0.255, 0.034, 4, 22, 10), [0, 0.03, 0], [H / 2, 0, 0], [1, F, 1])),
        R,
        { outline: !1 },
      ),
    ));
  const y = new G();
  (y.position.set(-0.04, 0.24, -0.25),
    y.rotation.set(-0.25, 0, 0.4),
    i.add(y),
    y.add(
      t(
        a('iR|arQuiver', () =>
          k([
            X($(0.07, 0.06, 0.4, 8), [0, 0, 0]),
            ...(n ? [X(D(0.074, 0.014, 3, 10), [0, 0.17, 0], [H / 2, 0, 0])] : []),
          ]),
        ),
        h.t(O0),
        { outline: v },
      ),
    ),
    y.add(
      t(
        a('iR|arFletch', () =>
          k(
            (n
              ? [
                  [-0.03, 0.02],
                  [0.03, -0.01],
                  [0, -0.035],
                ]
              : [[0, 0]]
            ).map(([m, w]) => K([m, 0.2, w], [0, 1, 0], 0.11, n ? 0.03 : 0.045, 4)),
          ),
        ),
        R,
        { outline: !1 },
      ),
    ));
  const B = new G();
  (l.handR.add(B),
    (l.weaponR = B),
    B.add(
      t(
        a('iR|arStock', () =>
          k([
            X(n0(0.055, 0.62, 0.06), [0, 0.16, -0.02]),
            X(n0(0.07, 0.16, 0.09), [0, -0.12, 0], [0.25, 0, 0]),
            ...(n ? [X(n0(0.02, 0.06, 0.05), [0, 0.04, 0.05])] : []),
          ]),
        ),
        h.t(b0),
        { outline: v },
      ),
    ));
  const S = (m) => [
    [0, 0.45, -0.03],
    [m * 0.16, 0.43, -0.03],
    [m * 0.28, 0.37, -0.03],
    [m * 0.33, 0.3, -0.03],
  ];
  (B.add(
    t(
      a('iR|arProd', () =>
        k(
          [-1, 1].flatMap((m) => {
            const w = S(m);
            return w.slice(1).map((s, E) => N(w[E], s, 0.022 - E * 0.003, 5));
          }),
        ),
      ),
      h.t(z),
      { outline: v },
    ),
  ),
    n &&
      B.add(
        t(
          a('iR|arString', () => k([-1, 1].map((m) => N([m * 0.33, 0.3, -0.03], [0, 0.2, -0.04], 0.006, 4)))),
          t0(Q),
          { outline: !1 },
        ),
      ));
  const Z = U(new G());
  return (
    B.add(Z),
    Z.add(
      t(
        a('iR|arBolt', () =>
          k([
            N([0, 0.16, -0.06], [0, 0.56, -0.06], 0.012, 4),
            K([0, 0.56, -0.06], [0, 1, 0], 0.07, 0.024, 4),
          ]),
        ),
        R,
        { outline: !1 },
      ),
    ),
    (l.anchors.weaponTip = j(Z, 0, 0.63, -0.06)),
    (l.preBake = () => Z.scale.setScalar(1)),
    l.sec.push((m) => {
      const w = m.act ? m.actT / m.actDur : 0;
      let s = !1;
      (m.act === 'attack' || m.act === 'attack2'
        ? (s = w > 0.42 && w < 0.9)
        : m.act === 'cast'
          ? (s = w > 0.45 && w < 0.92)
          : m.act === 'castUp' && (s = w > 0.84),
        Z.scale.setScalar(s ? 1e-4 : 1));
    }),
    i0(l, {
      styleObj: $n,
      radius: 0.42,
      holdR: !0,
      holdL: !0,
      runHz: 2.1,
      stride: 0.75,
      lean: 1.1,
      bob: 2.6,
      rest: x({
        SRX: -0.6,
        SRZ: 0.22,
        ERX: -1.05,
        WR: 1.45,
        SLX: -0.55,
        SLZ: -0.05,
        ELX: -1.25,
        BX: 0.12,
        BY: -0.05,
        HX: -0.06,
        KR: 0.3,
        KL: 0.3,
        LRX: -0.2,
        LLX: -0.2,
      }),
      runPose: x({ SRX: -0.75, SRZ: 0.2, ERX: -0.9, WR: 1.4, SLX: -0.7, SLZ: -0.05, ELX: -1.1, HX: -0.05 }),
      opts: p,
      key: 'inkR_archer',
    })
  );
}
const q0 = x({ SRX: -2.4, SRZ: 0.55, ERX: -1, TY: -0.45, HY: 0.3, BX: 0.1, SLX: 0.4, SLZ: 0.4, ELX: -0.6 }),
  j0 = x({
    SRX: -0.85,
    SRZ: -0.15,
    ERX: -0.1,
    TY: 0.5,
    HY: -0.3,
    BX: 0.5,
    BF: 0.18,
    BY: -0.08,
    SLX: 0.6,
    SLZ: 0.4,
    ELX: -0.4,
    LRX: -0.6,
    KR: 0.8,
    LLX: 0.4,
    KL: 0.3,
  }),
  tt = {
    atk: [q0, j0],
    atk2: [L0(q0), L0(j0)],
    cast: x({
      SRZ: 1.35,
      SLZ: 1.35,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -0.3,
      ELX: -0.3,
      BX: -0.1,
      HX: -0.3,
      BY: 0.05,
    }),
    castUp: [
      x({ SRX: -2.9, SLX: -2.9, SRZ: 0.4, SLZ: 0.4, ERX: -0.3, ELX: -0.3, HX: -0.45, BX: -0.15, BY: 0.08 }),
      x({
        SRX: -1,
        SLX: -1,
        SRZ: 0.1,
        SLZ: 0.1,
        ERX: -0.1,
        ELX: -0.1,
        BX: 0.6,
        BY: -0.14,
        HX: -0.1,
        KR: 0.9,
        KL: 0.9,
        LRX: -0.6,
        LLX: -0.6,
      }),
    ],
    spin: Zn,
    dash: x({
      BX: 0.95,
      BY: -0.12,
      BF: 0.25,
      HX: -0.75,
      SRX: 1.15,
      SLX: 1.15,
      SRZ: 0.4,
      SLZ: 0.4,
      ERX: -0.15,
      ELX: -0.15,
      LRX: -1,
      KR: 1,
      LLX: 0.95,
      KL: 0.4,
    }),
    hit: A0,
  };
function et(p) {
  const n = P.LV,
    u = n === 2,
    L = 15196646,
    r = 15987180,
    l = 13817052,
    h = g0,
    i = In,
    o = d0({
      scale: 0.78,
      tw: 0.82,
      top: L,
      skirt: { color: M0, bot: 0.3, len: 0.13, jag: 0.05 },
      legs: { thigh: hn, shin: L, foot: L },
      arms: { upper: L, shoulder: L, forearm: L, hand: L, thick: 0.9 },
      face: { none: !0, skin: L },
    }),
    { M: f, torso: R, head: y, rig: B } = o,
    S = f.t(z),
    Z = f.t(L),
    m = f.t(Q);
  (y.scale.setScalar(1.08),
    (o.eyes = l0(y, { x: 0.155, y: -0.03, w: 0.08, h: 0.05, roll: 0.42, glow: m0, low: w0 })),
    y.add(
      t(
        a('iR|rnGrin', () => c0(P.arcG(0.07, 0.022, n ? 6 : 3, H * 0.75), 0, -0.24, 0.006)),
        t0(X0),
        { outline: !1 },
      ),
    ),
    n &&
      y.add(
        t(
          a0(
            'rnCurls',
            [-1, 1].map((c) => ({
              p: [
                [c * 0.1, 0.1],
                [c * 0.18, 0.13],
                [c * 0.26, 0.11],
                [c * 0.28, 0.06],
                [c * 0.23, 0.05],
              ],
              w: [0.024, 0.01],
            })),
          ),
          S,
          { outline: !1 },
        ),
      ),
    y.add(
      t(
        a('iR|rnEars', () =>
          k(
            [-1, 1].map((c) =>
              X(K([0, 0, 0], [c, 0.32, -0.25], 0.42, 0.1, 6), [c * 0.36, 0, -0.02], null, [1, 1, 0.45]),
            ),
          ),
        ),
        Z,
        { outline: v },
      ),
    ),
    u0(
      o,
      'rn',
      (c) => [
        [c * 0.14, 0.32, 0.18],
        [c * 0.17, 0.42, 0.17],
        [c * 0.18, 0.48, 0.14],
      ],
      0.04,
      0.02,
    ),
    y.add(
      t(
        a('iR|rnMane', () =>
          k([
            _0(0.5, 0.452, 0.5),
            ...[-0.2, 0, 0.2].map((c) => K([c, 0.3, -0.2], [c * 1.2, 0.25, -1], 0.32, 0.11, 5)),
          ]),
        ),
        f.t(r),
        { outline: v },
      ),
    ));
  const w = x0(y, [0, 0.16, -0.36], u ? 3 : 2, [0.2, 0.2], (c, g) => {
    c.add(
      t(yn('iR|rnManeT' + g, 0.23, 0.14 - g * 0.03, 0.11 - g * 0.03, 0.55), f.t(g % 2 ? l : r), {
        outline: n ? v : !1,
      }),
    );
  });
  R.add(
    t(
      a('iR|rnScarf', () => X(D(0.15, 0.05, 5, 16, 8), [0, 0.46, 0], [H / 2 + 0.2, 0, 0])),
      f.t(h),
      { outline: v },
    ),
  );
  const s = [
    [0.07, -1],
    [-0.07, 1],
  ].map(([c, g], d) =>
    x0(R, [c, 0.47, -0.14], u ? 3 : 2, u ? [0.27, 0.27] : [0.4], (e, b) => {
      const A = u ? 0.28 : 0.42;
      e.add(
        t(
          a('iR|rnScarfT' + A + '|' + b + '|' + d, () =>
            X(n0(0.15 - b * 0.02 - d * 0.025, A, 0.03), [0, -A / 2, 0]),
          ),
          f.t(b % 2 ? i : h),
          { outline: b ? !1 : v },
        ),
      );
    }),
  );
  (R.add(
    t(
      a('iR|rnSash', () => X(D(0.235, 0.03, 4, 20, 10), [0, 0.03, 0], [H / 2, 0, 0], [1, F, 1])),
      f.t(h),
      { outline: !1 },
    ),
  ),
    n &&
      R.add(
        t(
          F0('rnWind', 0.82, [
            {
              p: [
                [-0.5, 0.36],
                [-0.15, 0.32],
                [0.15, 0.28],
                [0.32, 0.22],
                [0.3, 0.16],
                [0.2, 0.18],
              ],
              w: [0.03, 0.012],
            },
            {
              p: [
                [-0.6, 0.18],
                [-0.3, 0.14],
                [-0.05, 0.12],
                [0.05, 0.08],
              ],
              w: [0.026, 0.008],
            },
            {
              p: [
                [H - 0.5, 0.36],
                [H, 0.3],
                [H + 0.4, 0.24],
                [H + 0.35, 0.17],
                [H + 0.2, 0.19],
              ],
              w: [0.03, 0.012],
            },
          ]),
          S,
          { outline: !1 },
        ),
      ));
  for (const c of [o.kneeR, o.kneeL])
    (c.add(
      t(
        a('iR|rnFoot', () => X(Y(0.1, 10, 7), [0, -0.15, 0.09], null, [0.95, 0.45, 1.75])),
        Z,
        { outline: v },
      ),
    ),
      n &&
        c.add(
          t(
            a('iR|rnToes', () =>
              k([-1, 0, 1].map((g) => K([g * 0.045, -0.16, 0.25], [g * 0.3, -0.3, 1], 0.07, 0.02, 4))),
            ),
            m,
            { outline: !1 },
          ),
        ));
  const E = a('iR|rnClaws', () =>
    k([-1, 0, 1].map((c) => K([c * 0.035, -0.05, 0.04], [c * 0.25, -1, 0.7], 0.14, 0.02, 4))),
  );
  for (const c of [o.handR, o.handL]) c.add(t(E, m, { outline: !1 }));
  return (
    (o.anchors.weaponTip = j(o.handR, 0, -0.16, 0.1)),
    o.sec.push((c) => {
      const g = c.time + c.seed,
        d = I0(c);
      K0(
        w,
        o.spinG,
        0.85,
        0.35 + d * 1 + Math.sin(g * 12) * 0.08 * d,
        Math.sin(g * 1.1) * 0.08,
        0.06,
        c,
        0,
        0.6 + d,
      );
      for (let e = 0; e < 2; e++)
        K0(
          s[e],
          o.spinG,
          0.9,
          0.25 + d * 1.15 + Math.sin(g * 14 + e * 2) * 0.12 * d,
          e ? 0.15 : -0.15,
          0.08,
          c,
          e * 1.7,
          0.7 + d,
        );
    }),
    i0(o, {
      styleObj: tt,
      radius: 0.34,
      runHz: 2.9,
      stride: 1.05,
      lean: 2.4,
      bob: 1.2,
      rest: x({
        BX: 0.22,
        BY: -0.04,
        HX: -0.18,
        TX: 0.08,
        SRX: -0.3,
        SRZ: 0.4,
        ERX: -0.9,
        SLX: -0.3,
        SLZ: 0.4,
        ELX: -0.9,
        KR: 0.35,
        KL: 0.35,
        LRX: -0.25,
        LLX: -0.25,
      }),
      runPose: x({ SRX: 1, SLX: 1, SRZ: 0.35, SLZ: 0.35, ERX: -0.25, ELX: -0.25, HX: -0.35 }),
      opts: p,
      key: 'inkR_runner',
    })
  );
}
function at(p) {
  const n = P.LV,
    u = fn,
    L = 15855336,
    r = e0,
    l = Z0,
    h = 1.12,
    i = ln(h, 0),
    { M: o, rig: f } = i,
    R = o.t(u),
    y = o.t(Q),
    B = o.t(z);
  (f.add(
    t(
      a('iR|flBody', () =>
        k([
          X(Y(0.2, 16, 12), [0, 0, -0.02], null, [0.8, 0.72, 1.3]),
          X(Y(0.14, 12, 8), [0, -0.02, -0.24], null, [0.85, 0.8, 1.1]),
        ]),
      ),
      R,
      { outline: r0 },
    ),
  ),
    f.add(
      t(
        a('iR|flSash', () => X(D(0.135, 0.03, 4, 16, 8), [0, -0.02, -0.18], [0.1, 0, 0], [1, 0.9, 1])),
        o.t(H0),
        { outline: !1 },
      ),
    ),
    n &&
      f.add(
        t(
          a('iR|flBackInk', () =>
            k([-1, 1].map((_) => X(n0(0.03, 0.006, 0.22), [_ * 0.06, 0.14, -0.02], [0, _ * 0.25, 0]))),
          ),
          B,
          { outline: !1 },
        ),
      ));
  const S = V0(
      'flWingIn',
      [
        [0, 0.06],
        [0.44, 0.02],
        [0.4, -0.2],
        [0.32, -0.36],
        [0.18, -0.3],
        [0.06, -0.26],
        [0, -0.14],
      ],
      0.016,
    ),
    Z = V0(
      'flWingOut',
      [
        [-0.02, 0.03],
        [0.5, 0.1],
        [0.62, 0.04],
        [0.48, -0.06],
        [0.52, -0.22],
        [0.38, -0.2],
        [0.3, -0.4],
        [0.18, -0.3],
        [-0.06, -0.38],
        [-0.08, -0.2],
      ],
      0.016,
    ),
    m = a('iR|flArm', () =>
      k([N([0, 0, 0], [0.44, 0, 0.02], 0.028, 5, 0.02), ...(n ? [X(Y(0.035, 6, 4), [0.44, 0, 0.02])] : [])]),
    ),
    w = a('iR|flFingers', () =>
      k(
        [
          [0.62, 0.04],
          [0.52, -0.22],
          [0.3, -0.4],
        ].map(([_, I]) => N([0, 0.012, 0.02], [_, 0.012, I], 0.016, 4, 0.008)),
      ),
    ),
    s = a('iR|flThumb', () => K([0, 0.02, 0.04], [0.3, 0.2, 1], 0.1, 0.022, 4)),
    E = (_) => {
      const I = new G();
      (I.position.set(_ * 0.12, 0.07, 0.06), (I.rotation.order = 'YZX'), f.add(I));
      const V = [_, 1, 1];
      (I.add(t(S, o.t(r), { outline: v, scale: V })), I.add(t(m, y, { outline: v, scale: V })));
      const f0 = new G();
      return (
        f0.position.set(_ * 0.44, 0, 0.02),
        I.add(f0),
        f0.add(t(Z, o.t(l), { outline: v, scale: V })),
        f0.add(t(w, y, { outline: !1, scale: V })),
        n && f0.add(t(s, B, { outline: !1, scale: V })),
        [I, f0]
      );
    };
  (([i.wingR, i.wristR] = E(-1)), ([i.wingL, i.wristL] = E(1)));
  const c = new G();
  (c.position.set(0, -0.02, -0.34), f.add(c), (i.tailP = c));
  const g = [
    [0, 0, 0],
    [0, -0.05, -0.16],
    [0, -0.04, -0.32],
    [0, 0.02, -0.46],
  ];
  (c.add(
    t(
      a('iR|flTail', () => k(g.slice(1).map((_, I) => N(g[I], _, 0.03 - I * 0.007, 5, 0.023 - I * 0.007)))),
      R,
      { outline: v },
    ),
  ),
    c.add(
      t(
        a('iR|flBarb', () =>
          k([
            X(k0(0.06, 4, 1), [0, 0.03, -0.5], null, [1, 0.35, 1.5]),
            K([0, 0.03, -0.5], [0, 0.2, -1], 0.1, 0.03, 4),
          ]),
        ),
        o.t(e0),
        { outline: v },
      ),
    ));
  const d = (_) => {
    const I = new G();
    (I.position.set(_ * 0.08, -0.1, -0.2),
      f.add(I),
      I.add(
        t(
          a('iR|flLeg', () =>
            k([
              N([0, 0, 0], [0, -0.12, 0.05], 0.045, 5, 0.035),
              N([0, -0.12, 0.05], [0, -0.22, -0.02], 0.033, 5, 0.026),
            ]),
          ),
          R,
          { outline: v },
        ),
      ));
    const V = new G();
    return (
      V.position.set(0, -0.23, -0.02),
      I.add(V),
      V.add(
        t(
          a('iR|flTalons', () =>
            k([
              K([-0.022, 0, 0], [-0.4, -0.5, 1], 0.1, 0.018, 4),
              K([0.022, 0, 0], [0.4, -0.5, 1], 0.1, 0.018, 4),
              K([0, 0, 0], [0, -0.45, 1], 0.11, 0.019, 4),
              X(Y(0.035, 6, 4), [0, 0, 0]),
            ]),
          ),
          y,
          { outline: v },
        ),
      ),
      [I, V]
    );
  };
  (([i.legR, i.footR] = d(-1)), ([i.legL, i.footL] = d(1)));
  const e = new G();
  (e.position.set(0, 0.07, 0.2), f.add(e), (i.neck = e));
  const b = new G();
  (b.position.set(0, 0.1, 0.08), e.add(b), (i.head = b), (i.headTop = b));
  const A = 0.17,
    O = [A * 1, A * 0.95, A * 1];
  (b.add(t(Y(A, 18, 12), R, { outline: r0, scale: [1, 0.95, 1] })),
    b.add(
      t(
        a('iR|flEars', () =>
          k(
            [-1, 1].map((_) =>
              X(K([0, 0, 0], [_, 0.35, -0.3], 0.2, 0.05, 5), [_ * 0.15, 0, -0.02], null, [1, 1, 0.45]),
            ),
          ),
        ),
        R,
        { outline: v },
      ),
    ),
    b.add(
      t(
        a('iR|flHair', () =>
          k([
            X(C0(A * 1.05, 14, 7, 0, v0, 0, H * 0.45, 7, 3, 9, 4), [0, 0, -0.01], [-0.5, 0, 0]),
            ...[-0.08, 0, 0.08].map((_) => K([_, 0.1, -0.08], [_ * 1.5, 0.1, -1], 0.24, 0.06, 5)),
          ]),
        ),
        o.t(L),
        { outline: v },
      ),
    ));
  const M = (_) => [
    [_ * 0.07, 0.13, 0.08],
    [_ * 0.11, 0.2, 0],
    [_ * 0.13, 0.23, -0.1],
    [_ * 0.13, 0.22, -0.2],
  ];
  (b.add(
    t(
      a('iR|flHorns', () => k([-1, 1].flatMap((_) => rn(M(_).slice(0, 3), 0.026, 0.016, P0(6, 4, 5))))),
      y,
      { outline: v },
    ),
  ),
    b.add(
      t(
        a('iR|flHornTips', () =>
          k(
            [-1, 1].map((_) => {
              const I = M(_)[2],
                V = M(_)[3];
              return K(I, [V[0] - I[0], V[1] - I[1], V[2] - I[2]], 0.1, 0.017, 4);
            }),
          ),
        ),
        B,
        { outline: !1 },
      ),
    ),
    (i.eyes = l0(b, {
      abc: O,
      x: 0.07,
      y: 0.01,
      w: 0.04,
      h: 0.022,
      roll: 0.4,
      glow: Y0,
      low: y0,
      lift: -0.003,
    })),
    n &&
      b.add(
        t(
          a0(
            'flBrows',
            [-1, 1].map((_) => ({
              p: [
                [_ * 0.03, 0.04],
                [_ * 0.08, 0.055],
                [_ * 0.12, 0.08],
              ],
              w: [0.022, 0.008],
            })),
            O,
            0.004,
          ),
          B,
          { outline: !1 },
        ),
      ));
  const T = new G();
  (T.position.set(0, -0.08, 0.07),
    b.add(T),
    (i.jaw = T),
    T.add(
      t(
        a('iR|flJaw', () => X(Y(0.08, 8, 6), [0, -0.01, 0.04], null, [1.1, 0.45, 1])),
        R,
        { outline: !1 },
      ),
    ),
    T.add(
      t(
        a('iR|flFangs', () => k([-1, 1].map((_) => K([_ * 0.04, 0, 0.1], [0, 1, 0.1], 0.05, 0.013, 4)))),
        y,
        { outline: !1 },
      ),
    ));
  const o0 = j(b, 0, -0.08, 0.17),
    q = j(i.footR, 0, -0.06, 0.07),
    G0 = j(i.footL, 0, -0.06, 0.07),
    E0 = j(f, 0, -0.05, 0.14);
  return (
    (i.anchors = { handR: q, handL: G0, mouth: o0, head: b, chest: E0, weaponTip: q }),
    i.joints.push(i.wingR, i.wristR, i.wingL, i.wristL, i.legR, i.legL, i.footR, i.footL, i.tailP, T),
    i0(i, {
      pose: Hn,
      apply: Tn,
      deadAxis: 'z',
      deadLift: -2.45,
      radius: 0.45 * h,
      pelvisY: 0,
      opts: p,
      key: 'inkR_flyer',
      sphere: new tn(new C(0, -1.1, 0), 2.9 * h),
    })
  );
}
const Q0 = x({
    SRX: -2.5,
    SRZ: 0.6,
    ERX: -1.2,
    TY: -0.5,
    HY: 0.3,
    BX: 0.08,
    SLX: -0.5,
    SLZ: 0.45,
    ELX: -1.3,
    KR: 0.7,
    KL: 0.55,
    LRX: -0.4,
    LLX: -0.2,
  }),
  U0 = x({
    SRX: -0.8,
    SRZ: -0.3,
    ERX: -0.05,
    TY: 0.6,
    HY: -0.4,
    BX: 0.6,
    BF: 0.32,
    BY: -0.13,
    SLX: 0.35,
    SLZ: 0.5,
    ELX: -1.1,
    LRX: -0.85,
    KR: 1,
    LLX: 0.5,
    KL: 0.45,
  }),
  ot = {
    atk: [Q0, U0],
    atk2: [L0(Q0), L0(U0)],
    cast: x({
      SRX: -1.55,
      SLX: -1.55,
      SRZ: -0.65,
      SLZ: -0.65,
      ERX: -0.95,
      ELX: -0.95,
      HX: 0.15,
      BX: 0.3,
      BY: -0.1,
      KR: 0.75,
      KL: 0.75,
      LRX: -0.5,
      LLX: -0.5,
    }),
    castUp: [
      x({
        SRX: -2.9,
        SLX: -2.9,
        SRZ: 0.35,
        SLZ: 0.35,
        ERX: -0.3,
        ELX: -0.3,
        HX: -0.4,
        BX: -0.15,
        BY: 0.12,
        KR: 0.4,
        KL: 0.4,
      }),
      x({
        SRX: -1,
        SLX: -1,
        SRZ: -0.1,
        SLZ: -0.1,
        ERX: -0.05,
        ELX: -0.05,
        BX: 0.7,
        BY: -0.2,
        TX: 0.12,
        HX: -0.2,
        LRX: -0.6,
        LLX: -0.6,
        KR: 1.1,
        KL: 1.1,
      }),
    ],
    spin: x({
      SRZ: 1.5,
      SLZ: 1.5,
      SRX: -0.2,
      SLX: -0.2,
      ERX: -0.05,
      ELX: -0.05,
      BX: 0.3,
      BY: -0.12,
      KR: 0.7,
      KL: 0.7,
      LRX: -0.4,
      LLX: -0.4,
      HX: -0.2,
    }),
    dash: x({
      BX: 0.9,
      BY: -0.2,
      BF: 0.3,
      HX: -0.65,
      SRX: 1.15,
      SLX: 1.15,
      SRZ: 0.35,
      SLZ: 0.35,
      ERX: -0.2,
      ELX: -0.2,
      LRX: -1,
      KR: 1.05,
      LLX: 0.9,
      KL: 0.45,
    }),
    hit: A0,
  };
function st(p) {
  const n = P.LV,
    u = n === 2,
    L = 3682906,
    r = 2499136,
    l = 5064308,
    h = 15986662,
    i = 15133940,
    o = d0({
      scale: 0.88,
      tw: 0.8,
      top: L,
      skirt: { color: r, bot: 0.31, len: 0.22, jag: 0.07 },
      legs: { thigh: r, shin: l, foot: r },
      arms: { upper: L, shoulder: L, forearm: l, hand: r },
      face: { none: !0, skin: r },
    }),
    { M: f, torso: R, head: y, rig: B } = o;
  (y.add(
    t(
      a('iR|sdHood', () => k([cn(), K([0, 0.12, -0.33], [0, -0.6, -1], 0.24, 0.15, 7)])),
      f.t(L, { side: D0 }),
      { outline: r0 },
    ),
  ),
    u0(
      o,
      'sd',
      (w) => [
        [w * 0.2, 0.32, 0.1],
        [w * 0.28, 0.44, 0],
        [w * 0.32, 0.5, -0.14],
        [w * 0.33, 0.5, -0.3],
      ],
      0.04,
      0.02,
      S0,
    ),
    y.add(
      t(
        a('iR|sdMask', () =>
          X(C0(W * 1.03, 16, 10, H * 0.14, H * 0.72, H * 0.2, H * 0.5, 7, 4, 10, 6), [0, -0.01, 0], null, [
            1,
            _n,
            An,
          ]),
        ),
        f.t(h),
        { outline: v },
      ),
    ),
    (o.eyes = l0(y, {
      x: 0.15,
      y: -0.02,
      w: 0.085,
      h: 0.022,
      roll: 0.3,
      glow: [3, 0.35, 0.2],
      low: y0,
      lift: 0.012,
    })),
    n &&
      y.add(
        t(
          a0(
            'sdMaskInk',
            [
              {
                p: [
                  [-0.08, 0.2],
                  [-0.12, 0.08],
                  [-0.16, -0.06],
                  [-0.2, -0.2],
                ],
                w: [0.03, 0.006],
              },
            ],
            null,
            0.022,
          ),
          f.t(z),
          { outline: !1 },
        ),
      ));
  const S = [
    [0.05, 1],
    [-0.07, -1],
  ].map(([w, s], E) =>
    x0(y, [w, -0.05, -0.42], u ? 3 : 2, u ? [0.18, 0.18] : [0.26], (c, g) => {
      const d = u ? 0.2 : 0.28;
      c.add(
        t(
          a('iR|sdSmoke' + d + '|' + g, () =>
            X(n0(0.13 - g * 0.03, d, 0.02), [0, -d / 2, 0], [0, 0, g % 2 ? 0.12 : -0.12]),
          ),
          f.t(g % 2 ? l : L),
          { outline: g ? !1 : v },
        ),
      );
    }),
  );
  if (
    (R.add(
      t(
        a('iR|sdCord', () => X(D(0.225, 0.022, 4, 20, 10), [0, 0.04, 0], [H / 2, 0, 0], [1, F, 1])),
        f.t(e0),
        { outline: !1 },
      ),
    ),
    n)
  )
    for (const w of [o.elR, o.elL])
      w.add(
        t(
          a('iR|sdBands', () =>
            k([-0.03, -0.09].map((s) => X(D(0.064, 0.012, 3, 10), [0, s, 0], [H / 2, 0.3, 0]))),
          ),
          f.t(Dn),
          { outline: !1 },
        ),
      );
  const Z = a('iR|sdClaws', () =>
    k(
      [-1, 0, 1].map((w) => {
        const s = [w * 0.04, -0.04, 0.05],
          E = [w * 0.18, -1, 0.42];
        Math.hypot(...E);
        const c = 0.36 - Math.abs(w) * 0.06;
        return k([K(s, E, c, 0.022, 4)]).scale(1, 1, 1);
      }),
    ),
  );
  for (const w of [o.handR, o.handL]) w.add(t(Z, f.t(i), { outline: v }));
  const m = new C(0, -1, 0.42).normalize();
  return (
    (o.anchors.weaponTip = j(o.handR, m.x * 0.36, -0.04 + m.y * 0.36, 0.05 + m.z * 0.36)),
    o.sec.push((w) => {
      const s = w.time + w.seed,
        E = I0(w);
      for (let c = 0; c < 2; c++)
        K0(
          S[c],
          o.spinG,
          0.85,
          0.35 + E * 1 + Math.sin(s * 11 + c) * 0.1 * E,
          (c ? 0.18 : -0.18) + Math.sin(s * 0.9 + c) * 0.08,
          0.15,
          w,
          c * 1.4,
          0.8 + E,
        );
    }),
    i0(o, {
      styleObj: ot,
      radius: 0.38,
      runHz: 2.6,
      stride: 0.95,
      lean: 2.3,
      rest: x({
        BX: 0.3,
        BY: -0.1,
        TX: 0.1,
        HX: -0.3,
        SRX: -0.6,
        SRZ: 0.35,
        ERX: -1.2,
        SLX: -0.4,
        SLZ: 0.4,
        ELX: -1,
        KR: 0.75,
        KL: 0.6,
        LRX: -0.45,
        LLX: -0.2,
        TY: -0.15,
        HY: 0.12,
      }),
      runPose: x({ SRX: 1.1, SLX: 1.1, SRZ: 0.3, SLZ: 0.3, ERX: -0.2, ELX: -0.2, HX: -0.3, BY: -0.08 }),
      opts: p,
      key: 'inkR_shadow',
    })
  );
}
const J0 = x({ SRX: -2.6, SRZ: 0.9, ERX: -1.3, TY: -0.55, HY: 0.35, BX: 0, SLX: -0.6, SLZ: 0.5, ELX: -1 }),
  $0 = x({
    SRX: -1,
    SRZ: -0.25,
    ERX: -0.2,
    TY: 0.55,
    HY: -0.35,
    BX: 0.42,
    BF: 0.18,
    BY: -0.1,
    SLX: -0.3,
    SLZ: 0.7,
    ELX: -1.1,
    LRX: -0.55,
    KR: 0.75,
    LLX: 0.2,
    KL: 0.35,
  }),
  it = {
    atk: [J0, $0],
    atk2: [L0(J0), L0($0)],
    cast: x({
      SRX: -0.6,
      SLX: -0.6,
      SRZ: 1.1,
      SLZ: 1.1,
      ERX: -0.9,
      ELX: -0.9,
      TX: -0.15,
      HX: -0.45,
      BX: -0.1,
      LRZ: 0.3,
      LLZ: 0.3,
      KR: 0.4,
      KL: 0.4,
    }),
    castUp: [xn, Kn],
    spin: x({
      SRZ: 1.4,
      SLZ: 1.4,
      SRX: -0.3,
      SLX: -0.3,
      ERX: -0.35,
      ELX: -0.35,
      BX: 0.12,
      LRZ: 0.2,
      LLZ: 0.2,
      KR: 0.35,
      KL: 0.35,
    }),
    dash: x({
      BX: 0.7,
      BY: -0.14,
      BF: 0.2,
      TY: -0.5,
      HY: 0.4,
      HX: -0.5,
      SRX: 0.3,
      SRZ: 0.3,
      ERX: -1.5,
      SLX: 0.6,
      SLZ: 0.3,
      ELX: -0.8,
      LRX: -0.9,
      KR: 0.9,
      LLX: 0.8,
      KL: 0.4,
    }),
    hit: A0,
  };
function lt(p) {
  const n = P.LV,
    u = 14078169,
    L = 15131112,
    r = 1.38,
    l = d0({
      scale: 1.14,
      tw: r,
      top: u,
      skirt: { color: e0, bot: 0.4, len: 0.19, jag: 0.05 },
      legs: { thigh: e0, shin: S0, foot: u, thick: 1.3 },
      arms: { upper: u, shoulder: u, forearm: u, hand: u, thick: 1.5 },
      face: { none: !0, skin: u },
    }),
    { M: h, torso: i, head: o, rig: f } = l,
    R = h.t(z),
    y = h.t(Q),
    B = h.t(u);
  (o.scale.setScalar(0.9),
    (o.position.y = 0.33),
    (l.eyes = l0(o, { x: 0.16, y: -0.02, w: 0.072, h: 0.034, roll: 0.42, glow: Y0, low: y0 })),
    o.add(
      t(
        a('iR|brBrow', () =>
          k(
            [-1, 1].map((e) =>
              X(kn(0.05, 0.14, 6), [e * 0.15, 0.06, 0.37], [0, 0, e * -0.45], [1, 0.75, 0.8]),
            ),
          ),
        ),
        B,
        { outline: !1 },
      ),
    ),
    o.add(
      t(
        a('iR|brMouth', () => c0(n0(0.17, 0.035, 0.014), 0, -0.2, 0.004)),
        t0(X0),
        { outline: !1 },
      ),
    ),
    o.add(
      t(
        a('iR|brTusks', () =>
          k([-1, 1].map((e) => K(P.headPt(e * 0.07, -0.21, -0.01), [e * 0.15, 1, 0.3], 0.11, 0.028, 5))),
        ),
        y,
        { outline: !1 },
      ),
    ),
    u0(
      l,
      'br',
      (e) => [
        [e * 0.2, 0.26, 0.24],
        [e * 0.3, 0.33, 0.26],
        [e * 0.36, 0.42, 0.3],
      ],
      0.065,
      0.03,
    ),
    n &&
      o.add(
        t(
          a0('brCracks', [
            {
              p: [
                [0.05, 0.3],
                [0.09, 0.2],
                [0.06, 0.12],
                [0.12, 0.07],
              ],
              w: [0.018, 0.008],
            },
            {
              p: [
                [0.09, 0.2],
                [0.16, 0.22],
              ],
              w: [0.012, 0.004],
            },
            {
              p: [
                [-0.3, -0.06],
                [-0.24, -0.12],
                [-0.27, -0.2],
              ],
              w: [0.016, 0.006],
            },
          ]),
          R,
          { outline: !1 },
        ),
      ));
  const S = (e, b, A) => {
    const O = [[e, b]];
    let M = e,
      T = b;
    for (const [o0, q] of A) ((M += o0), (T += q), O.push([M, T]));
    return O;
  };
  if (
    (i.add(
      t(
        F0('brCracks', r, [
          {
            p: S(-0.75, 0.44, [
              [0.2, -0.06],
              [0.05, -0.08],
              [0.2, -0.04],
              [0.02, -0.08],
              [0.18, -0.05],
            ]),
            w: [0.03, 0.012],
          },
          {
            p: S(0.6, 0.4, [
              [-0.12, -0.08],
              [0.1, -0.06],
              [-0.14, -0.07],
              [0.06, -0.08],
            ]),
            w: [0.028, 0.01],
          },
          {
            p: S(0.1, 0.12, [
              [0.15, 0.05],
              [0.12, -0.04],
              [0.15, 0.03],
            ]),
            w: [0.022, 0.008],
          },
          ...(n
            ? [
                {
                  p: S(H - 0.5, 0.42, [
                    [0.2, -0.07],
                    [0, -0.09],
                    [0.25, -0.05],
                    [0.05, -0.1],
                  ]),
                  w: [0.03, 0.012],
                },
              ]
            : []),
        ]),
        R,
        { outline: !1 },
      ),
    ),
    n)
  )
    for (const [e, b] of [
      [l.shR, 1],
      [l.shL, -1],
    ])
      e.add(
        t(
          Fn('brArm' + b, 0.1, [
            {
              p: [
                [-b * 1.2, 0],
                [-b * 1, -0.06],
                [-b * 1.25, -0.1],
                [-b * 1.05, -0.16],
              ],
              w: [0.026, 0.01],
            },
          ]),
          R,
          { outline: !1 },
        ),
      );
  (n &&
    i.add(
      t(
        a('iR|brPecs', () =>
          k(
            [-1, 1].map((e) =>
              X(Y(0.15, 12, 8), [e * 0.19, 0.35, p0(0.35, r) * F - 0.1], [0, e * 0.3, 0], [1.2, 0.62, 0.55]),
            ),
          ),
        ),
        h.t(L),
        { outline: !1 },
      ),
    ),
    i.add(
      t(
        a('iR|brRope', () =>
          X(D(p0(0.03, r) + 0.02, 0.045, 4, 22, 10), [0, 0.03, 0], [H / 2, 0, 0], [1, F, 1]),
        ),
        R,
        { outline: !1 },
      ),
    ));
  const Z = a('iR|brClaws', () =>
    k([-1.5, -0.5, 0.5, 1.5].map((e) => K([e * 0.045, -0.06, 0.05], [e * 0.12, -1, 0.6], 0.15, 0.026, 4))),
  );
  for (const e of [l.handR, l.handL]) (e.scale.setScalar(1.3), e.add(t(Z, y, { outline: !1 })));
  l.anchors.weaponTip = j(l.handR, 0, -0.18, 0.12);
  const m = U(new G());
  (m.position.set(0, 0.3, -0.12),
    o.add(m),
    m.add(
      t(
        a('iR|brCrest', () =>
          k(
            [
              [0.12, 0.3, 0.16],
              [0, 0.32, 0],
              [-0.12, 0.25, -0.14],
            ].map(([e, b, A]) => K([0, 0, e], [0, 1, -0.5 + e], b * 0.9, 0.05, 5)),
          ),
        ),
        y,
        { outline: v },
      ),
    ));
  const w = -p0(0.3, r) * F + 0.02,
    s = U(new G());
  (s.position.set(0, 0.28, w), i.add(s));
  const E = [[0.2, 0.26], [0.08, 0.3], [-0.05, 0.28], [-0.17, 0.22], ...(n ? [[-0.27, 0.16]] : [])];
  (s.add(
    t(
      a('iR|brSpines', () =>
        k(E.map(([e, b]) => K([0, e, 0.02 + (e < 0 ? 0.02 : 0)], [0, 0.35, -1], b, 0.05, 5))),
      ),
      y,
      { outline: v },
    ),
  ),
    n &&
      s.add(
        t(
          a('iR|brSpineTips', () =>
            k(
              E.map(([e, b]) => {
                const A = new C(0, 0.35, -1).normalize();
                return K([0, e + A.y * b * 0.62, 0.02 + A.z * b * 0.62], [0, 0.35, -1], b * 0.4, 0.024, 4);
              }),
            ),
          ),
          R,
          { outline: !1 },
        ),
      ));
  let c = !1,
    g = 0;
  ((l.preBake = () => {
    (m.scale.setScalar(1), s.scale.setScalar(1));
  }),
    l.sec.push((e, b) => {
      const A = e.time + e.seed,
        O = e.act ? e.actT / e.actDur : 0;
      let M = c ? 1 : 0;
      (e.act === 'cast'
        ? (M = Math.max(M, N0(e, 'cast')))
        : e.act === 'attack' || e.act === 'attack2'
          ? (M = Math.max(M, Rn(O) * 0.7))
          : (e.act === 'castUp' || e.act === 'dash') && (M = Math.max(M, J(0, 0.2, O) * 0.8)),
        e.dead && (M = 0),
        (g += (M - g) * (b > 0 ? 1 - Math.exp(-10 * b) : 1)));
      const T = c ? Math.sin(A * 31) * 0.04 : 0;
      (s.scale.set(1, 1 + g * 0.25, 1 + g * 0.55 + T), m.scale.set(1, 1 + g * 0.5 + T, 1 + g * 0.2));
    }));
  const d = i0(l, {
    styleObj: it,
    radius: 0.55,
    runHz: 1.5,
    stride: 0.7,
    lean: 1.4,
    bob: 1.3,
    rest: x({
      BX: 0.15,
      BY: -0.05,
      TX: 0.12,
      HX: -0.2,
      SRX: -0.3,
      SRZ: 0.5,
      ERX: -0.7,
      SLX: -0.3,
      SLZ: 0.5,
      ELX: -0.7,
      LRZ: 0.22,
      LLZ: 0.22,
      KR: 0.35,
      KL: 0.35,
      LRX: -0.18,
      LLX: -0.18,
    }),
    runPose: x({ SRZ: 0.45, SLZ: 0.45, ERX: -0.8, ELX: -0.8, TX: 0.1 }),
    opts: p,
    key: 'inkR_brawler',
  });
  return (
    (d.setRage = (e) => {
      c = e !== !1;
    }),
    d
  );
}
function rt(p) {
  const n = P.LV,
    u = 13619931,
    L = 11975624,
    r = 15328737,
    l = 6120564,
    h = 1.42,
    i = d0({
      scale: 1.5,
      tw: h,
      top: u,
      skirt: { color: O0, bot: 0.4, len: 0.27, jag: 0 },
      legs: { thigh: W0, shin: hn, foot: z, thick: 1.4 },
      arms: { upper: u, shoulder: u, forearm: u, hand: u, thick: 1.6 },
      face: { none: !0, skin: L },
      headGeo: () =>
        a('iR|oxHead', () => X(n === 0 ? new mn(W, 10, 6) : Y(W, 26, 16), null, null, [1, 0.88, 0.95])),
    }),
    { M: o, torso: f, head: R, rig: y } = i,
    B = o.t(z),
    S = o.t(Q),
    Z = o.t(l),
    m = o.t(e0),
    w = o.t(g0);
  (R.scale.setScalar(0.95),
    (R.position.y = 0.36),
    R.add(
      t(
        a('iR|oxMuzzle', () => X(Y(0.22, 16, 10), [0, -0.17, 0.3], [0.25, 0, 0], [1.05, 0.78, 1])),
        o.t(r),
        { outline: v },
      ),
    ),
    R.add(
      t(
        a('iR|oxNostrils', () =>
          k([-1, 1].map((d) => X(Y(0.035, 6, 4), [d * 0.08, -0.16, 0.51], null, [1, 1.3, 0.6]))),
        ),
        t0(X0),
        { outline: !1 },
      ),
    ),
    R.add(
      t(
        a('iR|oxEars', () =>
          k(
            [-1, 1].map((d) =>
              X(Y(0.12, 8, 6), [d * 0.44, 0.02, -0.02], [0, 0, d * -0.4], [1.3, 0.38, 0.75]),
            ),
          ),
        ),
        o.t(L),
        { outline: v },
      ),
    ),
    (i.eyes = l0(R, {
      x: 0.2,
      y: 0.03,
      w: 0.062,
      h: 0.04,
      roll: 0.5,
      glow: Y0,
      low: y0,
      abc: [W, W * 0.88, W * 0.95],
    })),
    R.add(
      t(
        a('iR|oxSeal', () =>
          k([c0(n0(0.13, 0.13, 0.014), 0, 0.22, 0.006, 0, null, [W, W * 0.88, W * 0.95])]),
        ),
        m,
        { outline: !1 },
      ),
    ),
    n &&
      R.add(
        t(
          a0(
            'oxSealIn',
            [
              {
                p: Array.from({ length: 9 }, (d, e) => [
                  Math.sin((e / 8) * v0) * 0.036,
                  0.22 + Math.cos((e / 8) * v0) * 0.036,
                ]),
                w: [0.014, 0.014],
              },
              {
                p: [
                  [-0.008, 0.22],
                  [0.008, 0.22],
                ],
                w: [0.018, 0.018],
              },
            ],
            [W, W * 0.88, W * 0.95],
            0.016,
          ),
          t0(Q),
          { outline: !1 },
        ),
      ),
    n &&
      R.add(
        t(
          a0(
            'oxBrows',
            [-1, 1].map((d) => ({
              p: [
                [d * 0.1, 0.1],
                [d * 0.2, 0.12],
                [d * 0.3, 0.16],
              ],
              w: [0.045, 0.014],
            })),
            [W, W * 0.88, W * 0.95],
          ),
          B,
          { outline: !1 },
        ),
      ),
    u0(
      i,
      'ox',
      (d) => [
        [d * 0.3, 0.2, 0],
        [d * 0.5, 0.26, 0.02],
        [d * 0.66, 0.38, 0.06],
        [d * 0.74, 0.55, 0.12],
        [d * 0.73, 0.65, 0.17],
      ],
      0.1,
      0.04,
    ),
    R.add(
      t(
        a('iR|oxTuft', () =>
          k(
            [
              [0, 0.38, 0.02],
              [-0.09, 0.36, 0],
              [0.09, 0.36, 0],
            ].map(([d, e, b]) => K([d, e - 0.06, b], [d * 2, 1, 0.3], 0.16, 0.07, 5)),
          ),
        ),
        o.t(b0),
        { outline: v },
      ),
    ),
    f.add(
      t(
        F0('oxClouds', h, [
          {
            p: [
              [-0.55, 0.36],
              [-0.3, 0.38],
              [-0.18, 0.33],
              [-0.24, 0.28],
              [-0.32, 0.31],
            ],
            w: [0.035, 0.014],
          },
          {
            p: [
              [0.15, 0.24],
              [0.4, 0.27],
              [0.55, 0.22],
              [0.5, 0.16],
              [0.42, 0.19],
            ],
            w: [0.035, 0.014],
          },
          ...(n
            ? [
                {
                  p: [
                    [H - 0.4, 0.4],
                    [H, 0.36],
                    [H + 0.3, 0.3],
                    [H + 0.2, 0.25],
                  ],
                  w: [0.035, 0.014],
                },
              ]
            : []),
        ]),
        B,
        { outline: !1 },
      ),
    ),
    f.add(
      t(
        a('iR|oxCollar', () => X(D(0.2, 0.05, 5, 16, 8), [0, 0.47, 0], [H / 2 + 0.15, 0, 0])),
        Z,
        { outline: v },
      ),
    ));
  const E = U(new G());
  (E.position.set(0, 0.42, p0(0.42, h) * F + 0.03),
    f.add(E),
    E.add(
      t(
        a('iR|oxChain', () =>
          k(
            (n ? [0, 1, 2] : [0, 1]).map((d) =>
              X(D(0.04, 0.013, 3, 8), [0, -0.05 - d * 0.065, 0], [0, d % 2 ? H / 2 : 0, 0]),
            ),
          ),
        ),
        Z,
        { outline: !1 },
      ),
    ),
    f.add(
      t(
        a('iR|oxBelt', () =>
          X(D(p0(0.03, h) + 0.018, 0.05, 4, 24, 10), [0, 0.03, 0], [H / 2, 0, 0], [1, F, 1]),
        ),
        m,
        { outline: !1 },
      ),
    ),
    n &&
      y.add(
        t(
          a('iR|oxScales', () =>
            k(
              [-0.06, -0.15].map((d, e) =>
                X(D(0.3 * h + 0.035 + e * 0.03, 0.02, 3, 22, 10), [0, d, 0], [H / 2, 0, 0], [1, F, 1]),
              ),
            ),
          ),
          o.t(b0),
          { outline: !1 },
        ),
      ));
  for (const d of [i.elR, i.elL])
    d.add(
      t(
        a('iR|oxBracer', () => X($(0.105, 0.115, 0.12, 8), [0, -0.075, 0])),
        Z,
        { outline: !1 },
      ),
    );
  const c = new G();
  (i.handR.add(c),
    (i.weaponR = c),
    c.add(
      t(
        a('iR|oxHaft', () => k([X($(0.035, 0.04, 1.3, 6), [0, 0.3, 0]), X(Y(0.05, 6, 4), [0, -0.36, 0])])),
        B,
        { outline: v },
      ),
    ),
    c.add(
      t(
        a('iR|oxHaftGold', () =>
          k((n ? [-0.2, 0.2, 0.75] : [-0.2, 0.75]).map((d) => X($(0.045, 0.045, 0.04, 6), [0, d, 0]))),
        ),
        w,
        { outline: !1 },
      ),
    ));
  const g = 1;
  return (
    c.add(
      t(
        a('iR|oxMalletHead', () => X($(0.2, 0.2, 0.5, 10), [0, g, 0], [0, 0, H / 2])),
        m,
        { outline: r0 },
      ),
    ),
    c.add(
      t(
        a('iR|oxMalletRims', () =>
          k([-1, 1].map((d) => X(D(0.2, 0.03, 4, 14, 8), [d * 0.22, g, 0], [0, H / 2, 0]))),
        ),
        w,
        { outline: !1 },
      ),
    ),
    c.add(
      t(
        a('iR|oxMalletCaps', () =>
          k([-1, 1].map((d) => X($(0.15, 0.17, 0.05, 10), [d * 0.265, g, 0], [0, 0, H / 2]))),
        ),
        S,
        { outline: !1 },
      ),
    ),
    (i.anchors.weaponTip = j(c, 0, g, 0)),
    i.sec.push((d) => {
      const e = d.time + d.seed,
        b = I0(d);
      dn(E, i.spinG, 0.8, 0.1 + b * 0.4 + Math.sin(e * 2) * 0.05, Math.sin(e * 1.6) * 0.1);
    }),
    i0(i, {
      style: 'mallet',
      radius: 0.72,
      holdR: !0,
      runHz: 1,
      stride: 0.65,
      lean: 1,
      bob: 1.5,
      kMul: 0.8,
      deadLift: 0.4,
      rest: x({
        SRX: -0.6,
        ERX: -1.6,
        SRZ: 0.25,
        WR: -0.95,
        SLZ: 0.36,
        ELX: -0.35,
        BX: 0.06,
        HX: 0.04,
        LRZ: 0.16,
        LLZ: 0.16,
        KR: 0.15,
        KL: 0.15,
      }),
      opts: p,
      key: 'inkR_oxhead',
    })
  );
}
const dt = new C(0.62, 0.22, 0.1);
function ct(p) {
  const n = P.LV,
    u = n === 2,
    L = 15788256,
    r = 0.4,
    l = d0({
      scale: 0.84,
      tw: 1,
      top: e0,
      skirt: { color: Z0, bot: 0.33, len: 0.15, jag: 0.05 },
      legs: { thigh: Z0, shin: L, foot: L, thick: 1.05 },
      arms: { upper: L, shoulder: L, forearm: L, hand: L },
      face: { none: !0, skin: L },
    }),
    { M: h, torso: i, head: o } = l,
    f = h.t(z);
  (h.t(e0),
    o.scale.setScalar(1.06),
    (l.eyes = l0(o, { x: 0.155, y: -0.01, w: 0.08, h: 0.075, roll: 0, glow: m0, low: w0 })),
    o.add(
      t(
        a('iR|fbGrin', () => c0(P.arcG(0.09, 0.04, n ? 7 : 4, H * 0.8), 0, -0.26, 0.006)),
        t0(X0),
        { outline: !1 },
      ),
    ),
    n &&
      o.add(
        t(
          a('iR|fbFangs', () =>
            k([-1, 1].map((w) => K(P.headPt(w * 0.05, -0.185, 0.004), [0, -1, 0.3], 0.05, 0.016, 4))),
          ),
          h.t(Q),
          { outline: !1 },
        ),
      ),
    u0(
      l,
      'fb',
      (w) => [
        [w * 0.2, 0.28, 0.16],
        [w * 0.26, 0.37, 0.12],
        [w * 0.28, 0.43, 0.08],
      ],
      0.04,
      0.02,
    ),
    o.add(
      t(
        a('iR|fbFlame', () =>
          k([
            _0(0.25, 0.446, 0.42),
            K([0, 0.32, -0.04], [0, 1, -0.25], 0.36, 0.13, 6),
            K([-0.13, 0.3, -0.06], [-0.4, 1, -0.4], 0.26, 0.09, 5),
            K([0.13, 0.3, -0.06], [0.4, 1, -0.4], 0.26, 0.09, 5),
            ...(n ? [K([0, 0.22, -0.28], [0, 0.6, -1], 0.24, 0.09, 5)] : []),
          ]),
        ),
        h.t(Yn),
        { outline: v },
      ),
    ),
    i.add(
      t(
        a('iR|fbSash', () => X(D(0.29, 0.04, 4, 22, 10), [0, 0.03, 0], [H / 2, 0, 0], [1, F, 1])),
        h.t(g0),
        { outline: !1 },
      ),
    ));
  const R = U(new G());
  i.add(R);
  const y = [r, r * 0.86, r];
  (R.add(
    t(
      a('iR|fbPaper', () => X(Y(r, 18, 12), null, null, [1, 0.86, 1])),
      h0(1, 0.2, 0.1),
      { outline: r0, cast: !1 },
    ),
  ),
    R.add(
      t(
        a('iR|fbRibs', () =>
          k(
            (n ? [-0.5, 0, 0.5] : [-0.3, 0.3]).map((w) => {
              const s = w * r * 0.86,
                E = r * Math.sqrt(1 - w * w) + 0.006;
              return X(D(E, 0.012, 3, 18, 8), [0, s, 0], [H / 2, 0, 0]);
            }),
          ),
        ),
        f,
        { outline: !1 },
      ),
    ),
    R.add(
      t(
        a('iR|fbCaps', () =>
          k([X($(0.15, 0.17, 0.06, 10), [0, r * 0.84, 0]), X($(0.17, 0.15, 0.06, 10), [0, -r * 0.84, 0])]),
        ),
        h.t(g0),
        { outline: v },
      ),
    ),
    n &&
      R.add(
        t(
          a('iR|fbTassel', () =>
            k([
              N([0, -r * 0.86 - 0.03, 0], [0, -r * 0.86 - 0.06, 0], 0.012, 4),
              K([0, -r * 0.86 - 0.16, 0], [0, 1, 0], 0.11, 0.04, 5),
            ]),
          ),
          h.t(g0),
          { outline: !1 },
        ),
      ),
    n &&
      R.add(
        t(
          a0(
            'fbSwirl',
            [
              {
                p: [
                  [-0.12, -0.14],
                  [-0.04, -0.06],
                  [-0.08, 0.04],
                  [0, 0.12],
                  [0.06, 0.05],
                  [0.02, 0],
                ],
                w: [0.035, 0.014],
              },
              {
                p: [
                  [0.04, -0.15],
                  [0.12, -0.06],
                  [0.1, 0.04],
                  [0.15, 0.1],
                ],
                w: [0.026, 0.008],
              },
            ],
            y,
            0.008,
          ),
          f,
          { outline: !1 },
        ),
      ),
    R.add(
      t(
        a('iR|fbFuse', () =>
          k(
            n
              ? [
                  N([0, r * 0.86, 0], [0.02, r * 0.86 + 0.07, -0.01], 0.012, 4),
                  N([0.02, r * 0.86 + 0.07, -0.01], [0.06, r * 0.86 + 0.12, 0.02], 0.011, 4),
                ]
              : [N([0, r * 0.86, 0], [0.06, r * 0.86 + 0.12, 0.02], 0.014, 4)],
          ),
        ),
        h.t(S0),
        { outline: !1 },
      ),
    ));
  const B = U(new G());
  (B.position.set(0.062, r * 0.86 + 0.13, 0.022),
    R.add(B),
    u
      ? (B.add(t(Y(0.026, 8, 6), h0(4.5, 2.4, 0.6), { outline: !1, cast: !1 })),
        B.add(t(Y(0.05, 10, 8), h0(3.2, 1.2, 0.2, 0.45), { outline: !1, cast: !1 })))
      : B.add(t(k0(0.038, n ? 6 : 5, n ? 2 : 1), h0(4.5, 2.4, 0.6), { outline: !1, cast: !1 })),
    (l.anchors.fuse = B),
    (l.anchors.weaponTip = R));
  const S = new C(),
    Z = new C(),
    m = new C(0, 0.4, 0);
  return (
    l.sec.push((w) => {
      const s = w.time + w.seed;
      if (
        (l.handR.getWorldPosition(S),
        l.handL.getWorldPosition(Z),
        i.worldToLocal(S),
        i.worldToLocal(Z),
        S.add(Z).multiplyScalar(0.5),
        Z.copy(S).sub(m).normalize(),
        R.position.copy(S).addScaledVector(Z, 0.26 + Math.max(0, Z.y) * 0.3),
        R.rotation.set(Z.z * 0.2 - 0.05, 0, 0),
        w.deadAmt > 0)
      ) {
        const E = vn(0, 1, w.deadAmt);
        (R.position.lerp(dt, E), R.rotation.set(0, 0, E * H * 0.5));
      }
      B.scale.setScalar(0.8 + 0.35 * Math.abs(Math.sin(s * 23) * Math.sin(s * 7.3 + 1)));
    }),
    i0(l, {
      style: 'keg',
      radius: 0.46,
      holdR: !0,
      holdL: !0,
      runHz: 2.4,
      stride: 0.55,
      lean: 0.8,
      waddle: 0.14,
      rest: x({ SRX: -0.9, SLX: -0.9, SRZ: 0.05, SLZ: 0.05, ERX: -0.8, ELX: -0.8, BX: -0.06, HX: 0.05 }),
      opts: p,
      key: 'inkR_firebug',
    })
  );
}
const R0 = 0.86;
function ht(p) {
  const n = P.LV,
    u = 14278102,
    L = Pn,
    r = Cn,
    l = b0,
    h = d0({
      scale: 0.94,
      tw: 1,
      top: L,
      skirt: { color: L, bot: 0.46, len: 0.44, jag: 0.04 },
      legs: null,
      arms: { upper: L, shoulder: L, forearm: L, hand: u, wide: !0 },
      face: { none: !0, skin: u },
    }),
    { M: i, torso: o, head: f, rig: R } = h;
  i.t(z);
  const y = i.t(g0),
    B = i.t(Q),
    S = i.t(e0);
  ((h.eyes = l0(f, { x: 0.15, y: -0.04, w: 0.07, h: 0.03, roll: 0.2, glow: m0, low: w0 })),
    f.add(
      t(
        a('iR|hlBand', () => X(D(0.44, 0.04, 4, 24, 10), [0, 0.13, 0], [H / 2 + 0.1, 0, 0], [1, 0.96, 1])),
        y,
        { outline: v },
      ),
    ));
  const Z = n ? 7 : 5;
  f.add(
    t(
      a('iR|hlFringe', () =>
        k(
          Array.from({ length: Z }, (g, d) => {
            const e = (d / (Z - 1) - 0.5) * 1.5,
              b = Math.sin(e) * 0.45,
              A = Math.cos(e) * 0.43,
              O = 0.27 - Math.abs(e) * 0.06;
            return n
              ? k([
                  N([b, 0.12, A], [b, 0.12 - O, A * 1.02], 0.012, 4),
                  X(Y(0.028, 6, 4), [b, 0.12 - O, A * 1.02]),
                ])
              : N([b, 0.12, A], [b, 0.12 - O, A * 1.02], 0.02, 4);
          }),
        ),
      ),
      i.t(un),
      { outline: !1 },
    ),
  );
  const m = n ? 7 : 5;
  (f.add(
    t(
      a('iR|hlFan', () =>
        k(
          Array.from({ length: m }, (g, d) => {
            const e = (d / (m - 1) - 0.5) * 2.2,
              b = 0.5 - Math.abs(e) * 0.12,
              A = [Math.sin(e), Math.cos(e), -0.35];
            return X(
              K([0, 0, 0], A, b, 0.07, 4),
              [Math.sin(e) * 0.18, 0.3 + Math.cos(e) * 0.1, -0.08],
              null,
              [1, 1, 0.45],
            );
          }),
        ),
      ),
      B,
      { outline: v },
    ),
  ),
    n &&
      f.add(
        t(
          a('iR|hlFanTips', () =>
            k(
              Array.from({ length: m }, (g, d) => {
                const e = (d / (m - 1) - 0.5) * 2.2,
                  b = 0.5 - Math.abs(e) * 0.12,
                  A = new C(Math.sin(e), Math.cos(e), -0.35).normalize();
                return X(Y(0.03, 6, 4), [
                  Math.sin(e) * 0.18 + A.x * b * 0.82,
                  0.3 + Math.cos(e) * 0.1 + A.y * b * 0.82,
                  -0.08 + A.z * b * 0.82 * 0.45,
                ]);
              }),
            ),
          ),
          S,
          { outline: !1 },
        ),
      ),
    f.add(
      t(
        a('iR|hlHair', () =>
          k([
            _0(0.35, 0.452, 0.52),
            ...[-1, 1].map((g) => K([g * 0.36, 0.06, 0.02], [g * 0.12, -1, 0.08], 0.5, 0.09, 5)),
            K([0, 0.05, -0.36], [0, -1, -0.25], 0.62, 0.17, 6),
          ]),
        ),
        i.t(l),
        { outline: v },
      ),
    ),
    En(h, Q, 0.05),
    o.add(
      t(
        a('iR|hlSash', () => X(D(0.29, 0.042, 4, 22, 10), [0, 0.04, 0], [H / 2, 0, 0], [1, F, 1])),
        S,
        { outline: !1 },
      ),
    ));
  const w = Mn(R, S, [0, 0, 0.27], 0.12, n ? 0.3 : 0.34, 0.02);
  n &&
    R.add(
      t(
        a('iR|hlHem', () =>
          X(D(0.46, 0.025, 3, 22, 10), [0, 0.05 - 0.44 + 0.03, 0], [H / 2, 0, 0], [1, F, 1]),
        ),
        i.t(r),
        { outline: !1 },
      ),
    );
  for (const g of [h.elR, h.elL])
    g.add(
      t(
        a('iR|hlCuff', () => X(D(0.106, 0.02, 3, 14, 8), [0, -0.135, 0], [H / 2, 0, 0])),
        y,
        { outline: !1 },
      ),
    );
  const s = new G();
  (h.handR.add(s), (h.weaponR = s));
  const E = [
    [0, -0.62, 0],
    [0.015, -0.2, 0],
    [-0.012, 0.26, 0],
    [0, R0 - 0.15, 0],
  ];
  (s.add(
    t(
      a('iR|hlStaff', () =>
        k([
          ...E.slice(1).map((g, d) => N(E[d], g, 0.032, 5, 0.034)),
          ...(n ? [X(Y(0.045, 6, 4), E[1]), X(Y(0.048, 6, 4), E[2])] : []),
        ]),
      ),
      B,
      { outline: v },
    ),
  ),
    s.add(
      t(
        a('iR|hlRing', () => X(D(0.13, 0.024, 4, 16, 8), [0, R0, 0], [0, 0, 0])),
        y,
        { outline: v },
      ),
    ),
    n &&
      s.add(
        t(
          a('iR|hlBells', () =>
            k(
              [-0.1, 0, 0.1].map((g, d) => {
                const e = R0 - Math.sqrt(0.016900000000000002 - g * g) - 0.05 + (d === 1 ? -0 : 0.02);
                return k([
                  X($(0.012, 0.035, 0.05, 6), [g, e, 0]),
                  N([g, e + 0.02, 0], [g, e + 0.05, 0], 0.006, 4),
                ]);
              }),
            ),
          ),
          y,
          { outline: !1 },
        ),
      ),
    s.add(
      t(
        a('iR|hlGourd', () =>
          k([X(Y(0.06, 8, 6), [0.06, R0 - 0.27, 0.03]), X(Y(0.042, 8, 6), [0.06, R0 - 0.19, 0.03])]),
        ),
        S,
        { outline: v },
      ),
    ));
  const c = U(new G());
  return (
    c.position.set(0, R0, 0),
    s.add(c),
    c.add(t(k0(0.075, n ? 8 : 6, 2), h0(0.55, 2.4, 1.4), { outline: !1, cast: !1 })),
    (h.anchors.staffTip = c),
    (h.anchors.weaponTip = c),
    h.sec.push((g) => {
      const d = g.time + g.seed,
        e = g.run;
      (c.scale.setScalar(1 + 0.12 * Math.sin(d * 3.1) + 0.05 * Math.sin(d * 7.7)),
        (w.rotation.x = -0.05 - e * 0.35 + Math.sin(d * 1.7) * 0.05));
    }),
    i0(h, {
      style: 'hex',
      radius: 0.45,
      holdR: !0,
      holdL: !0,
      runHz: 1.25,
      stride: 0.22,
      lean: 0.45,
      bob: 0.25,
      deadLift: 0.3,
      rest: x({
        SRX: -0.35,
        ERX: -0.85,
        SRZ: 0.3,
        WR: 0,
        SLX: -0.5,
        ELX: -1.25,
        SLZ: 0.2,
        TX: 0.26,
        BX: 0.06,
        HX: -0.12,
      }),
      opts: p,
      key: 'inkR_healer',
    })
  );
}
function ut(p) {
  const n = P.LV,
    u = 13225947,
    L = 0.24,
    r = ln(1, 0),
    { M: l, rig: h } = r,
    i = l.t(Q),
    o = l.t(z),
    f = U(new G());
  ((f.position.y = L), h.add(f));
  const R = [0.17, 0.11, 0.19];
  (f.add(
    t(
      a('iR|spCara', () => X(Y(1, 14, 10), [0, 0, 0.04], null, R)),
      l.t(u),
      { outline: r0 },
    ),
  ),
    f.add(
      t(
        a('iR|spEyes', () =>
          k(
            [
              [-0.05, 0.05],
              [0.05, 0.05],
              ...(n
                ? [
                    [-0.09, 0.02],
                    [0.09, 0.02],
                  ]
                : []),
            ].map(([s, E]) =>
              c0(
                n ? Y(0.022, 6, 4) : k0(0.024, 4, 1),
                s,
                E,
                0.004,
                0,
                [1, 1, 0.5],
                [R[0], R[1], R[2]],
              ).translate(0, 0, 0.04),
            ),
          ),
        ),
        n ? h0(...m0) : t0(w0),
        { outline: !1, cast: !1 },
      ),
    ),
    f.add(
      t(
        a('iR|spFangs', () =>
          k([-1, 1].map((s) => K([s * 0.04, -0.04, 0.2], [s * 0.2, -1, 0.4], 0.1, 0.024, 4))),
        ),
        l.t(un),
        { outline: !1 },
      ),
    ));
  const y = U(new G());
  (y.position.set(0, 0.04, -0.12), f.add(y));
  const B = [0.25, 0.21, 0.28];
  (y.add(
    t(
      a('iR|spAbd', () => X(Y(1, 16, 12), [0, 0.09, -0.24], [0.35, 0, 0], B)),
      i,
      { outline: r0 },
    ),
  ),
    y.add(
      t(
        a('iR|spMask', () =>
          a0(
            'spMaskF',
            [
              ...[-1, 1].map((s) => ({
                p: [
                  [s * 0.04, 0.03],
                  [s * 0.1, 0.07],
                  [s * 0.15, 0.12],
                ],
                w: [0.05, 0.016],
              })),
              {
                p: [
                  [-0.11, -0.1],
                  [-0.05, -0.14],
                  [0.05, -0.14],
                  [0.11, -0.1],
                ],
                w: [0.03, 0.03],
              },
              ...(n
                ? [-1, 1].map((s) => ({
                    p: [
                      [s * 0.05, -0.12],
                      [s * 0.05, -0.18],
                    ],
                    w: [0.03, 0.004],
                  }))
                : []),
            ],
            [B[0], B[2], B[1]],
            0.008,
          )
            .clone()
            .rotateX(-H / 2)
            .applyMatrix4(
              new gn().compose(
                new C(0, 0.09, -0.24),
                new Ln().setFromEuler(new Xn(0.35, 0, 0)),
                new C(1, 1, 1),
              ),
            ),
        ),
        o,
        { outline: !1 },
      ),
    ));
  const S = [],
    Z = 4;
  for (const s of [-1, 1])
    for (let E = 0; E < 4; E++) {
      const c = s * [0.75, 1.3, 1.85, 2.4][E],
        g = [0.26, 0.24, 0.24, 0.27][E],
        d = [0.4, 0.36, 0.36, 0.42][E],
        e = U(new G());
      ((e.rotation.order = 'YXZ'),
        e.position.set(s * 0.1 * Math.sin(Math.abs(c)), 0, 0.04 + 0.12 * Math.cos(c)),
        f.add(e),
        e.add(
          t(
            a('iR|spFemur' + E, () => N([0, 0, 0], [0, 0, g], 0.034, Z, 0.026)),
            i,
            { outline: v },
          ),
        ));
      const b = U(new G());
      ((b.position.z = g),
        e.add(b),
        b.add(
          t(
            a('iR|spTibia' + E, () =>
              k([
                N([0, 0, 0], [0, 0, d * 0.66], 0.026, Z, 0.02),
                ...(n ? [X(Y(0.03, 5, 3), [0, 0, 0])] : []),
              ]),
            ),
            i,
            { outline: v },
          ),
        ),
        b.add(
          t(
            a('iR|spTarsus' + E, () => K([0, 0, d * 0.64], [0, 0, 1], d * 0.36, 0.021, Z)),
            o,
            { outline: n ? v : !1 },
          ),
        ),
        S.push({
          fe: e,
          kn: b,
          sx: s,
          i: E,
          Lf: g,
          Lt: d,
          yaw: c,
          elev: 0.75,
          grp: (E + (s > 0 ? 1 : 0)) & 1,
        }));
    }
  ((r.headTop = f),
    (r.anchors = { head: j(f, 0, 0.1, 0.06), weaponTip: j(f, 0, -0.12, 0.25), chest: j(f, 0, 0, 0.1) }),
    (r.anchors.handR = r.anchors.weaponTip),
    (r.anchors.handL = r.anchors.weaponTip),
    r.joints.push(f, y));
  const m = { pitch: 0, lift: 0, abd: 0, legs: S.map(() => [0, 0, 0]) },
    w = S.map(() => [0, 0, 0]);
  return (
    r.sec.push((s, E) => {
      const c = s.time + s.seed,
        g = s.act ? s.actT / s.actDur : 0;
      let d = 0,
        e = Math.sin(c * 2.4) * 0.006,
        b = Math.sin(c * 1.7) * 0.05;
      for (const M of w) M.fill(0);
      if (s.run > 0.01) {
        for (let M = 0; M < 8; M++) {
          const T = s.runPh * 2 + (S[M].grp ? H : 0);
          ((w[M][0] += Math.sin(T) * 0.35 * s.run), (w[M][1] += Math.max(0, Math.cos(T)) * 0.45 * s.run));
        }
        ((e += Math.abs(Math.sin(s.runPh * 4)) * 0.02 * s.run), (b += Math.sin(s.runPh * 4) * 0.06 * s.run));
      }
      if (s.act === 'attack' || s.act === 'attack2') {
        const M = Rn(g),
          T = Wn(g);
        ((d += B0(-0.45, 0.2, T) * M), (e += B0(0.08, -0.02, T) * M));
        for (const o0 of [0, 4]) ((w[o0][1] += B0(1.1, 0.1, T) * M), (w[o0][2] += B0(-0.6, -0.9, T) * M));
      } else if (s.act === 'cast' || s.act === 'castUp') {
        const M = N0(s, s.act);
        ((b += 0.5 * M), (d += 0.15 * M), (e -= 0.04 * M));
      } else if (s.act === 'dash') {
        const M = J(0.15, 0.35, g) * (1 - J(0.6, 0.85, g));
        ((e += 0.28 * M), (d -= 0.2 * M));
        for (const T of w) ((T[1] += 0.5 * M), (T[2] -= 0.5 * M));
      } else if (s.act === 'spin') {
        const M = N0(s, 'spin', 0.1, 0.9);
        for (const T of w) ((T[1] += 0.35 * M), (T[2] -= 0.4 * M));
      } else if (s.act === 'hit') {
        const M = g < 0.2 ? J(0, 0.2, g) : 1 - J(0.2, 1, g);
        ((d -= 0.25 * M), (e += 0.03 * M));
      }
      if (s.dead) {
        const M = s.deadAmt;
        ((d = 0), (e = 0), (b = 0));
        for (const T of w) ((T[0] = 0), (T[1] = 0.6 * M), (T[2] = 1.5 * M));
      }
      const A = E > 0 ? 1 - Math.exp(-(s.act ? 22 : 12) * E) : 1;
      ((m.pitch += (d - m.pitch) * A), (m.lift += (e - m.lift) * A), (m.abd += (b - m.abd) * A));
      for (let M = 0; M < 8; M++) for (let T = 0; T < 3; T++) m.legs[M][T] += (w[M][T] - m.legs[M][T]) * A;
      ((f.position.y = L + m.lift), (f.rotation.x = m.pitch), (y.rotation.x = m.abd));
      const O = L + m.lift;
      for (let M = 0; M < 8; M++) {
        const T = S[M],
          [o0, q, G0] = m.legs[M],
          E0 = T.yaw - T.sx * o0,
          _ = T.elev - m.pitch * Math.cos(E0),
          I = Math.asin(On((O + T.Lf * Math.sin(_)) / T.Lt, -1, 1));
        (T.fe.rotation.set(-(T.elev + q), E0, 0), (T.kn.rotation.x = _ + I + G0));
      }
    }),
    i0(r, {
      pose: (s, E) => E.fill(0),
      apply: () => {},
      deadAxis: 'z',
      deadRot: H,
      deadLift: 0.52,
      radius: 0.32,
      pelvisY: 0,
      runHz: 3.4,
      opts: p,
      key: 'inkR_spiderling',
      sphere: new tn(new C(0, 0.25, 0), 1.1),
    })
  );
}
const nn = {
  blade: qn,
  archer: nt,
  runner: et,
  flyer: at,
  shadow: st,
  brawler: lt,
  oxhead: rt,
  firebug: ct,
  healer: ht,
  spiderling: ut,
};
function yt(p, n = {}) {
  return (nn[p] || (p = 'blade'), bn(n), nn[p](n));
}
export { kt as NOTES, St as STYLE, bt as WHO, yt as make };
