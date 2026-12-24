import {
  D as u0,
  as as $,
  c as z,
  G as W,
  T as M0,
  e as Q,
  C as we,
  V as n0,
  i as ne,
  E as ae,
  X as _e,
  ad as Ce,
  h as Ge,
  Q as oe,
  t as De,
  d as G0,
} from './three.module-DmVVhVvg.js';
import { K as X0 } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    begin: Oe,
    buildBiped: H0,
    beastBase: Pe,
    beastEyes: Ke,
    finish: g0,
    geo: l,
    merged: m,
    xf: h,
    part: a,
    sph: a0,
    cyl: W0,
    capsule: P0,
    boxG: c0,
    coneAt: v,
    rodBetween: o0,
    ringG: p0,
    torusRaw: h0,
    gem: k0,
    sg: b,
    sphPart: se,
    K: A,
    mirror: It,
    basic: B0,
    basicHDR: z0,
    J: V,
    outlineThin: T,
    outlineMed: s0,
    headStroke: Q0,
    onTorso: J0,
    torsoR: b0,
    skirtGeo: ze,
    tailSeg: x0,
    pauldronGeo: I0,
    quadG: jt,
    smooth: v0,
    poseHawk: Ie,
    applyHawk: je,
    HEAD_R: pe,
    TORSO_SZ: w0,
    STYLES: Ft,
    SPIN: Fe,
    HIT: qt,
    CAST: Nt,
    CU_RAISE: qe,
    CU_SLAM: Ne,
    featherGeo: Y0,
    hairCapGeo: fe,
    maskGeo: N0,
    hoodShell: Le,
    lamellarGeo: Ue,
    torsoStripGeo: Se,
    revolve: ie,
    onSurf: ge,
    PALM_W: Ve,
    PALM_S: $e,
    ST_W: Ut,
    ST_S: Vt,
    CI: t0,
  } = X0,
  L = Math.PI,
  i0 = L * 2,
  Qe = 0.92,
  l0 = 0.96,
  P = () => X0.LV,
  $t = {
    id: 'horde',
    letter: 'A',
    name: { en: 'The Iron Host', vi: 'Thiết Kỵ' },
    pitch: {
      en: 'A disciplined army on the march: dark iron lamellar over night-blue and black coats, pointed helmets with horsehair plumes and aventails that hide half the face, red-lacquered leather and horsehair the only warm notes.',
      vi: 'Một đạo quân kỷ luật đang hành quân: giáp vảy sắt sẫm khoác ngoài áo choàng xanh đêm và đen, mũ trụ nhọn cắm chùm lông đuôi ngựa, mạng che gáy che khuất nửa khuôn mặt — chỉ có da sơn mài và lông ngựa đỏ là điểm ấm.',
    },
  },
  Qt = [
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
  Jt = {
    steppeBlade: {
      en: 'Loan Đao Binh: the rank and file. A pointed iron helmet with a red horsehair tassel and a neck guard, lamellar over a night-blue coat, a curved sabre and a round shield of red lacquer.',
      vi: 'Loan Đao Binh: lính trơn của đạo quân. Mũ sắt nhọn cắm túm lông đuôi ngựa đỏ, có mạng che gáy, giáp vảy sắt ngoài áo choàng xanh đêm, tay cầm loan đao và khiên tròn sơn mài đỏ.',
    },
    horseArcher: {
      en: 'Kỵ Xạ: a light rider on a small dapple-grey steppe horse, face hidden by a black scarf, a short red-lacquered horn bow and a full quiver; he shoots forward, or turned back over the rump.',
      vi: 'Kỵ Xạ: kỵ binh nhẹ trên con ngựa thảo nguyên xám đốm nhỏ con, mặt che khăn đen, cầm cung sừng ngắn sơn mài đỏ, ống tên đầy; bắn phía trước hoặc ngoảnh lại bắn qua mông ngựa.',
    },
    torchRunner: {
      en: 'Đuốc Tặc: a small, light skirmisher in soot-black wraps with an ember-orange headband, a burning torch held high and a bundle of spare torches on his back.',
      vi: 'Đuốc Tặc: tên lính nhẹ nhỏ con quấn vải đen ám khói, buộc khăn trán màu than hồng, giơ cao bó đuốc đang cháy, sau lưng đeo một bó đuốc dự phòng.',
    },
    warEagle: {
      en: 'Liệp Ưng: a heavy dark golden eagle with a gilded nape and white wing and tail bands, a black leather cap with a horsehair tuft, jesses and a red clan ribbon.',
      vi: 'Liệp Ưng: đại bàng vàng sẫm nặng nề, gáy ánh vàng, cánh và đuôi có vệt trắng, đội mũ da đen cắm túm lông đuôi ngựa, chân buộc dây da và dải lụa đỏ của bộ tộc.',
    },
    sandStalker: {
      en: 'Sa Ảnh: wrapped head to foot in indigo cloth, only pale eyes showing under an iron circlet with a crescent moon, red wrap ends trailing, crouched low with two short hooked knives.',
      vi: 'Sa Ảnh: quấn kín từ đầu đến chân bằng vải chàm, chỉ lộ đôi mắt nhạt màu dưới vành sắt gắn trăng lưỡi liềm, đuôi khăn đỏ bay phía sau, khom thấp với hai con dao ngắn móc câu.',
    },
    grappler: {
      en: 'Đô Vật: a broad, ruddy, bare-chested wrestler in the open night-blue wrestling jacket with red edging, black trunks and felt boots; shaved crown, a red brow band, braided locks behind the ears.',
      vi: 'Đô Vật: đô vật vai u thịt bắp, ngực trần, da đỏ au, khoác áo đấu vật hở ngực màu xanh đêm viền đỏ, quần đùi đen, ủng nỉ; đầu cạo, buộc dải vải đỏ quanh trán, tóc tết sau mang tai.',
    },
    ironRider: {
      en: 'Thiết Kỵ: an iron lancer on a black horse in lamellar barding and a face plate, the rider closed in a gold-rimmed helmet with a tall red plume and an iron mask, a long lance with a black tuft and a red pennon.',
      vi: 'Thiết Kỵ: thương kỵ sắt trên con ngựa đen khoác giáp vảy và mặt giáp, người cưỡi kín trong mũ trụ viền vàng cắm chùm lông đỏ cao và mặt nạ sắt, cầm trường thương có túm lông đen và cờ đuôi nheo đỏ.',
    },
    firePot: {
      en: 'Hỏa Du Binh: a soot-faced carrier in a padded black coat hugging a big red clay jar of oil in a rope net, a rag fuse already burning in its mouth, two spare jars slung on his back.',
      vi: 'Hỏa Du Binh: tên lính mặt nhọ khói mặc áo bông đen, ôm chặt chum đất đỏ lớn đựng dầu bọc lưới thừng, giẻ mồi nhét miệng chum đã bén lửa, sau lưng đeo thêm hai chum dự phòng.',
    },
    drumShaman: {
      en: 'Cổ Vu: a drum shaman in a black robe hung with ribbons, a fringed cap with a black plume hiding the eyes, beating a pale frame drum with a curved beater.',
      vi: 'Cổ Vu: thầy cúng trống mặc áo choàng đen treo đầy dải vải, mũ có tua rủ che mắt và chùm lông đen, gõ chiếc trống khung da trắng bằng dùi cong.',
    },
  },
  e0 = 1976906,
  S0 = 1383734,
  G = 1710623,
  C0 = 2499370,
  m0 = 3817289,
  re = 2764342,
  J = 8029071,
  j0 = 13884129,
  A0 = 7020057,
  j = 11019804,
  be = 14198332,
  D0 = 1250070,
  L0 = 14066298,
  Je = 12157016,
  r0 = 2367518,
  U0 = 3811874,
  E0 = 1446415,
  ee = 4862756,
  et = 3351578,
  F0 = 5660782,
  ye = () => l('hR|head', () => h(P() === 0 ? new Q(pe, 10, 6) : a0(pe, 24, 18), null, null, [1, Qe, l0]));
function q0(r, e = 8) {
  if (P() === 0) return;
  const c = P() === 2;
  r.traverse((s) => {
    const n = s.isMesh && s.geometry;
    if (!n) return;
    if (c) {
      n.type === 'CapsuleGeometry' &&
        (s.geometry = l(`hR|pill|${n.parameters.radius}|${n.parameters.length}|${e}`, () =>
          X0.pill(n.parameters.radius, n.parameters.length, e, 2),
        ));
      return;
    }
    n.boundingBox || n.computeBoundingBox();
    const d = n.boundingBox,
      t = d.max.x - d.min.x,
      i = d.max.y - d.min.y;
    if (i > t * 1.15 && Math.abs(d.max.x + d.min.x) < 0.001) {
      const p = t / 2,
        w = Math.max(0.01, i - 2 * p);
      s.geometry = l(`hR|pillM|${p.toFixed(4)}|${w.toFixed(4)}`, () => X0.pill(p, w, 5, 0));
    }
  });
}
function tt(r, e, c, s, n, d, t = 0) {
  const i = [];
  for (const p of [-1, 1]) {
    const w = new W();
    (ge(w, p * c, s, 0.002, p * t, e[0], e[1], e[2]),
      w.add(a(X0.circleG(1, 10), B0(1182472), { outline: !1, pos: [0, 0, 0.004], scale: [n, d, 1] })),
      P() > 0 &&
        w.add(
          a(X0.circleG(1, 6), B0(16777215), {
            outline: !1,
            pos: [-n * 0.3, d * 0.35, 0.008],
            scale: [n * 0.34, d * 0.3, 1],
          }),
        ),
      r.add(w),
      i.push(w));
  }
  return i;
}
function Z0(r, e, c = 0.12, s = 0.85) {
  if (!r.act || !(r.act === e || (Array.isArray(e) && e.includes(r.act)))) return 0;
  const n = r.actT / r.actDur;
  return v0(0, c, n) * (1 - v0(s, 1, n));
}
function T0(r, e, c, s = 0.034, n = 0, d = 0, t = 0) {
  r.torso.add(
    a(p0(b0(c, r.tw) + n, s, 5, 26, 10), r.M.t(e), {
      pos: [0, c, 0],
      rot: [L / 2 + d, t, 0],
      scale: [1, w0, 1],
    }),
  );
}
function xe(r, e, c = 0.05) {
  r.torso.add(
    a(
      Se(
        'hRdeel',
        r.tw,
        [
          [
            [0.55, 0.47],
            [0.1, 0.445],
            [-0.4, 0.39],
            [-0.85, 0.3],
            [-1.12, 0.18],
            [-1.25, 0.02],
          ],
        ],
        c,
      ),
      r.M.t(e),
      { outline: !1 },
    ),
  );
}
function V0(r, e) {
  if (P() === 0) return;
  const c = r.M.t(e);
  for (const s of [r.kneeR, r.kneeL])
    s.add(
      a(
        l('hR|toe', () => v([0, -0.15, 0.1], [0, 0.6, 1], 0.1, 0.042, 6)),
        c,
        { outline: !1 },
      ),
    );
}
function le(r, e) {
  const { M: c, head: s } = r,
    n = P(),
    d = e.y0 ?? 0.1,
    t = e.s ?? 1,
    i = d + 0.445 * t;
  s.add(
    a(
      l('hR|helm|' + e.k, () => {
        let o = [
          [0.452, d - 0.03],
          [0.458, d + 0.05],
          [0.428, d + 0.15],
          [0.355, d + 0.245],
          [0.245, d + 0.32],
          [0.125, d + 0.39],
          [0.04, d + 0.43],
          [0, i],
        ];
        n === 0
          ? (o = [o[0], o[2], o[4], o[6], o[7]])
          : n === 1 && (o = [o[0], o[1], o[2], o[3], o[4], o[6], o[7]]);
        const g = [
            ie(
              o.map(([S, X]) => [S * (S > 0.44 ? 1 : t), d + (X - d) * t]),
              b(18, 7, 11),
            ),
          ],
          y = e.spike ?? 0.12;
        return (
          y > 0 &&
            (g.push(o0([0, i - 0.02, 0], [0, i + y, 0], 0.024, 6, 0.014)),
            n > 0 && g.push(h(k0(0.04, 6, 2), [0, i + y * 0.4, 0]))),
          h(m(g), null, null, [1, 1, l0])
        );
      }),
      c.t(e.color ?? m0),
      { outline: s0 },
    ),
  );
  const p = e.rimT ?? 0.03;
  if (
    (s.add(
      a(p0(0.455 + p * 0.25, p, 5, 28, 12), c.t(e.rim ?? J), {
        pos: [0, d + 0.01, 0],
        rot: [L / 2, 0, 0],
        scale: [1, l0, 1],
        outline: p > 0.04 ? T : !1,
      }),
    ),
    e.av)
  ) {
    const o = e.avLen ?? 0.34,
      g = e.av === 'full' ? 0.32 : 0.78;
    (s.add(
      a(
        l('hR|aventail|' + e.k, () => {
          const y = new z(0.452, 0.5, o, b(16, 7, 10), 1, !0, g, i0 - g * 2);
          return (y.translate(0, d - o / 2, 0), h(y, null, null, [1, 1, l0]));
        }),
        c.t(e.avColor ?? re, n === 2 ? { side: u0 } : void 0),
        { outline: T },
      ),
    ),
      n > 0 &&
        s.add(
          a(
            l('hR|avRows|' + e.k, () =>
              m(
                (n === 2 ? [0.36, 0.7, 0.98] : [0.98]).map((S) => {
                  const X = d - o * S,
                    E = 0.452 + (0.5 - 0.452) * S + 0.008,
                    k = new M0(E, 0.014, 3, b(16, 7, 10), i0 - g * 2);
                  return (
                    k.rotateZ(L / 2 - (i0 - g * 2) / 2 + L),
                    k.rotateX(L / 2),
                    h(k, [0, X, 0], null, [1, 1, l0])
                  );
                }),
              ),
            ),
            c.t(e.rowColor ?? e.rim ?? J),
            { outline: !1 },
          ),
        ));
  }
  if (!e.plume) return null;
  const w = V(new W());
  (w.position.set(0, i + (e.spike ?? 0.12) - 0.01, 0), s.add(w));
  const u = e.plume === 'tall';
  return (
    w.add(
      a(
        l('hR|plume|' + e.plume, () => {
          const o = u ? 1.6 : 1,
            g = [v([0, -0.2 * o, -0.03], [0, 1, 0.12], 0.21 * o, 0.1 * o, 8)];
          return (
            n > 0 && g.push(v([0, -0.2 * o, -0.17 * o], [0, 0.72, 0.85], 0.27 * o, 0.065 * o, 6)),
            n === 2 &&
              g.push(
                v([0.07, -0.21 * o, -0.11 * o], [-0.3, 0.8, 0.6], 0.22 * o, 0.05 * o, 5),
                v([-0.07, -0.21 * o, -0.11 * o], [0.3, 0.8, 0.6], 0.22 * o, 0.05 * o, 5),
              ),
            m(g)
          );
        }),
        c.t(e.plumeColor ?? D0),
        { outline: T },
      ),
    ),
    w
  );
}
function de(r, e, c = 0) {
  if (!r) return;
  const s = e.time + e.seed,
    n = e.run;
  ((r.rotation.x = c + Math.sin(s * 1.9) * 0.05 + n * 0.32 + Math.sin(s * 11) * 0.06 * n),
    (r.rotation.z = Math.sin(s * 1.3) * 0.06));
}
function Me(r, e = E0) {
  if (P() === 0) return;
  const c = r.M.t(e);
  for (const s of [-1, 1]) Q0(r.head, c, s * 0.07, -0.145, 0.1, 0.026, s * 0.55);
}
function ce(r, e, c, s = 0) {
  r.torso.add(a(Ue(r.tw + s, c), r.M.t(e), { outline: !1 }));
}
function nt() {
  return l('hR|sabre', () => {
    const r = new ne();
    (r.moveTo(-0.028, 0),
      r.lineTo(-0.03, 0.34),
      r.quadraticCurveTo(-0.022, 0.56, 0.05, 0.7),
      r.lineTo(0.062, 0.6),
      r.quadraticCurveTo(0.052, 0.4, 0.034, 0));
    const e = new ae(r, { depth: 0.016, bevelEnabled: !1, curveSegments: b(6, 2, 3) });
    return (e.deleteAttribute('uv'), e.translate(0, 0.1, -0.008), e.rotateY(-L / 2), e);
  });
}
function at() {
  return l('hR|sabreHilt', () =>
    m([
      new z(0.024, 0.024, 0.18, b(7, 4, 5)),
      h(c0(0.05, 0.022, 0.12), [0, 0.1, 0]),
      ...(P() ? [h(a0(0.03, 8, 6), [0, -0.1, 0])] : []),
    ]),
  );
}
function ke(r) {
  const e = H0({
      scale: 1,
      tw: 1.02,
      top: m0,
      skirt: { color: e0, bot: 0.35, len: 0.24, jag: 0.02 },
      legs: { thigh: S0, shin: r0, foot: r0, sole: G },
      arms: { upper: e0, shoulder: m0, forearm: e0, hand: U0, cuff: J },
      face: {
        skin: L0,
        eyeColor: 1511436,
        eyeW: 0.062,
        eyeH: 0.07,
        eyeY: -0.04,
        brow: { color: E0, angle: 0.4, r: 0.022, len: 0.09, dy: 0.02 },
        mouth: 'flat',
        mouthY: -0.215,
      },
    }),
    { M: c, torso: s, head: n } = e,
    d = le(e, { k: 'blade', y0: 0.1, color: F0, av: 'back', avLen: 0.27, plume: 'hang', plumeColor: j });
  (Me(e),
    ce(e, J, [0.1, 0.18, 0.26, 0.34]),
    xe(e, e0, 0.06),
    T0(e, G, 0.02, 0.04),
    P() > 0 && s.add(a(c0(0.08, 0.06, 0.03), c.t(J), { pos: [0, 0.02, b0(0.02, e.tw) * w0 + 0.03] })),
    e.shR.add(
      a(I0(), c.t(m0), { pos: [-0.02, 0.01, 0], rot: [0, 0, 0.35], scale: [0.95, 0.85, 0.95], outline: T }),
    ),
    e.shL.add(
      a(I0(), c.t(m0), { pos: [0.02, 0.01, 0], rot: [0, 0, -0.35], scale: [0.95, 0.85, 0.95], outline: T }),
    ),
    V0(e, r0));
  const t = new W();
  (t.position.set(0.075, -0.09, 0.02),
    e.elL.add(t),
    t.quaternion.setFromUnitVectors(new n0(0, 1, 0), new n0(0.62, 0, 0.78).normalize()),
    t.add(a(W0(0.2, 0.2, 0.035, 16), c.t(j), { outline: T })),
    t.add(
      a(
        l('hR|shieldRim', () =>
          P() === 0
            ? h(ot(0.2, 0.02, 8), null, null)
            : h(new M0(0.2, 0.022, 4, b(18, 8, 10)), null, [L / 2, 0, 0]),
        ),
        c.t(re),
        { outline: !1 },
      ),
    ),
    t.add(a(k0(0.055, P() ? 8 : 5, 2), c.t(be), { pos: [0, 0.03, 0], scale: [1, 0.55, 1], outline: !1 })),
    P() === 2 &&
      t.add(a(new M0(0.12, 0.012, 3, 16), c.t(G), { pos: [0, 0.019, 0], rot: [L / 2, 0, 0], outline: !1 })));
  const i = new W();
  (e.handR.add(i), (e.weaponR = i), i.add(a(at(), c.t(G))), i.add(a(nt(), c.t(j0), { outline: T })));
  const p = new $();
  return (
    p.position.set(0, 0.8, 0.05),
    i.add(p),
    (e.anchors.weaponTip = p),
    e.sec.push((w) => de(d, w, 0)),
    g0(e, {
      style: 'sabre',
      radius: 0.45,
      rest: A({ WR: 1.5, ERX: -0.5, SLX: -0.35, SLZ: 0.22, ELX: -0.9, BX: 0.03 }),
      holdL: !0,
      opts: r,
      key: 'hR_steppeBlade',
    })
  );
}
function ot(r, e, c) {
  return l(`hR|band2|${r}|${e}|${c}`, () =>
    ie(
      [
        [r + e * 0.3, -e],
        [r + e, 0],
        [r + e * 0.3, e],
      ],
      c,
    ),
  );
}
const Ee = 0.625,
  st = [
    [-1, 0.3, 'F'],
    [1, 0.3, 'F'],
    [-1, -0.29, 'B'],
    [1, -0.29, 'B'],
  ];
function He(r, e) {
  const { M: c, spinG: s } = r,
    n = P();
  e.key;
  const d = c.t(e.coat),
    t = c.t(e.mane),
    i = e.S ?? 1,
    p = { up: [], low: [], tail: [], S: i },
    w = V(new W());
  ((w.position.y = Ee * i),
    w.scale.setScalar(i),
    s.add(w),
    (p.horse = w),
    w.add(
      a(
        l('hR|hBody', () =>
          m([
            h(new Q(1, b(18, 8, 12), b(12, 6, 8)), [0, 0, -0.01], null, [0.26, 0.255, 0.47]),
            ...(n === 2 ? [h(new Q(1, 12, 8), [0, 0.02, -0.3], null, [0.24, 0.22, 0.2])] : []),
          ]),
        ),
        d,
        { outline: s0 },
      ),
    ));
  const u = V(new W());
  (u.position.set(0, 0.08, 0.3),
    w.add(u),
    (p.neck = u),
    u.add(
      a(
        l('hR|hNeck', () =>
          m([
            o0([0, -0.04, -0.04], [0, 0.3, 0.2], 0.17, b(12, 6, 8), 0.12),
            ...(n ? [h(new Q(0.17, b(10, 5, 7), b(6, 3, 4)), [0, -0.04, -0.04])] : []),
          ]),
        ),
        d,
        { outline: s0 },
      ),
    ),
    u.add(
      a(
        l('hR|hMane', () => {
          const R = [0, 0.11, -0.16],
            Z = [0, 0.37, 0.12],
            Y = n ? [o0(R, Z, 0.06, 6, 0.05)] : [],
            x = n === 2 ? 5 : n ? 4 : 2;
          for (let K = 0; K < x; K++) {
            const q = (K + 0.5) / x,
              f0 = [R[0], R[1] + (Z[1] - R[1]) * q, R[2] + (Z[2] - R[2]) * q];
            (Y.push(v(f0, [-0.75, -0.5, -0.35], 0.24 - q * 0.05, 0.07, 6)),
              n === 2 && K % 2 === 0 && Y.push(v(f0, [0.7, -0.45, -0.4], 0.16, 0.05, 5)));
          }
          return m(Y);
        }),
        t,
        { outline: T },
      ),
    ));
  const o = V(new W());
  (o.position.set(0, 0.31, 0.2), u.add(o), (p.head = o));
  const g = 0.13,
    y = 0.135,
    S = 0.16;
  (o.add(
    a(
      l('hR|hHead', () =>
        m([
          ...(n
            ? [
                h(new Q(1, b(14, 6, 9), b(10, 4, 6)), null, null, [g, y, S]),
                h(new Q(1, b(12, 6, 8), b(8, 4, 6)), [0, -0.035, 0.19], null, [0.095, 0.095, 0.12]),
              ]
            : [h(new Q(1, 7, 5), [0, -0.02, 0.09], [0.12, 0, 0], [0.125, 0.13, 0.26])]),
        ]),
      ),
      d,
      { outline: s0 },
    ),
  ),
    n > 0 &&
      o.add(
        a(
          l('hR|hMuzzle', () =>
            h(new Q(1, b(12, 6, 8), b(8, 4, 5)), [0, -0.05, 0.24], null, [0.088, 0.078, 0.085]),
          ),
          c.t(e.muzzle),
          { outline: !1 },
        ),
      ),
    n > 0 &&
      (o.add(
        a(
          l('hR|hEars', () =>
            m([-1, 1].map((R) => v([R * 0.07, 0.1, -0.06], [R * 0.25, 1, -0.25], 0.12, 0.038, 5))),
          ),
          d,
          { outline: T },
        ),
      ),
      o.add(
        a(
          l('hR|hForelock', () =>
            m([
              v([0, 0.12, -0.02], [0, 0.2, 1], 0.15, 0.05, 5),
              v([0.02, 0.1, -0.06], [0.3, 0.1, 1], 0.12, 0.04, 5),
            ]),
          ),
          t,
          { outline: !1 },
        ),
      )),
    n === 2 &&
      o.add(
        a(
          l('hR|hNostrils', () =>
            m([-1, 1].map((R) => h(a0(0.016, 6, 5), [R * 0.04, -0.04, 0.322], null, [1, 1.3, 0.6]))),
          ),
          B0(1182730),
          { outline: !1 },
        ),
      ),
    (r.eyes = (r.eyes || []).concat(tt(o, [g, y, S], 0.1, 0.035, 0.034, 0.04, 0.2))),
    n > 0 &&
      o.add(
        a(
          l('hR|hBridle', () =>
            m([
              h(new M0(0.1, 0.012, 3, b(14, 7, 9)), [0, -0.035, 0.17], [0.15, 0, 0], [1, 1, 1]),
              o0([0.1, -0.04, 0.15], [0.1, 0.1, -0.04], 0.011, 4),
              o0([-0.1, -0.04, 0.15], [-0.1, 0.1, -0.04], 0.011, 4),
              h(new M0(0.12, 0.012, 3, b(12, 6, 8), L), [0, 0.06, -0.05], [0.2, 0, 0]),
            ]),
          ),
          c.t(e.bridle ?? G),
          { outline: !1 },
        ),
      ),
    e.tassel !== void 0 &&
      n > 0 &&
      o.add(
        a(
          l('hR|hTassel', () =>
            m([
              v([0, -0.19, -0.02], [0, 1, -0.05], 0.12, 0.05, 6),
              ...(n ? [h(k0(0.022, 5, 1), [0, -0.07, -0.03])] : []),
            ]),
          ),
          c.t(e.tassel),
          { outline: !1 },
        ),
      ));
  const X = new $();
  (X.position.set(0, -0.06, 0.32), o.add(X), (p.mouth = X));
  const E = V(new W());
  if (
    (E.position.set(0, 0.17, -0.44),
    w.add(E),
    E.add(
      a(
        l('hR|hTail1', () =>
          m([
            o0([0, 0.02, 0.04], [0, -0.03, -0.1], 0.05, 6, 0.06),
            o0([0, -0.03, -0.08], [0, -0.2, -0.13], 0.075, b(8, 5, 6), 0.09),
            ...(n === 0 ? [v([0, -0.2, -0.13], [0, -1, -0.25], 0.3, 0.09, 6)] : []),
          ]),
        ),
        t,
        { outline: T },
      ),
    ),
    p.tail.push(E),
    n > 0)
  ) {
    const R = V(new W());
    (R.position.set(0, -0.2, -0.13),
      E.add(R),
      R.add(
        a(
          l('hR|hTail2', () =>
            m([
              v([0, 0, 0], [0, -1, -0.2], 0.32, 0.09, 7),
              v([0.03, -0.02, -0.02], [0.3, -1, -0.35], 0.22, 0.05, 5),
            ]),
          ),
          t,
          { outline: T },
        ),
      ),
      p.tail.push(R));
  }
  const k = c.t(e.sock ?? e.coat),
    H = c.t(e.hoof);
  for (const [R, Z, Y] of st) {
    const x = Y === 'F',
      K = V(new W());
    (K.position.set(R * 0.125, x ? -0.08 : -0.03, Z),
      w.add(K),
      x
        ? K.add(
            a(
              n === 2
                ? l('hR|hForeUp', () =>
                    m([
                      h(new z(0.066, 0.075, 0.3, 10, 1, !0), [0, -0.15, 0]),
                      h(new Q(0.066, 10, 6), [0, -0.3, 0]),
                    ]),
                  )
                : n
                  ? l('hR|hForeUpM', () => X0.pill(0.072, 0.17, 6, 0))
                  : P0(0.072, 0.17),
              d,
              { pos: n === 2 ? [0, 0, 0] : [0, -0.16, 0] },
            ),
          )
        : K.add(
            a(
              l('hR|hThigh', () =>
                n
                  ? m([
                      h(new Q(1, b(10, 5, 7), b(8, 4, 5)), [0, 0, -0.01], null, [0.1, 0.16, 0.13]),
                      n === 2
                        ? m([
                            h(new z(0.062, 0.072, 0.26, 10, 1, !0), [0, -0.21, 0]),
                            h(new Q(0.062, 10, 6), [0, -0.345, 0]),
                          ])
                        : h(X0.pill(0.068, 0.15, 6, 0), [0, -0.19, 0]),
                    ])
                  : h(P0(0.085, 0.2), [0, -0.15, -0.01]),
              ),
              d,
            ),
          ));
    const q = V(new W());
    (q.position.set(0, x ? -0.3 : -0.35, 0),
      K.add(q),
      q.add(
        a(
          n === 2
            ? l('hR|hCannon', () => h(new z(0.045, 0.05, 0.2, 10, 1, !0), [0, -0.1, 0]))
            : n
              ? l('hR|hCannonM', () => X0.pill(0.048, 0.13, 6, 0))
              : P0(0.048, 0.13),
          k,
          { pos: n === 2 ? [0, 0, 0] : [0, -0.1, 0] },
        ),
      ),
      q.add(
        a(n ? W0(0.058, 0.066, 0.075, 8) : l('hR|hoofLo', () => new z(0.062, 0.068, 0.075, 5, 1, !0)), H, {
          pos: [0, -0.2, 0.012],
        }),
      ),
      p.up.push(K),
      p.low.push(q));
  }
  const f = new W();
  return (
    f.position.set(0, 0.255, 0),
    w.add(f),
    (p.saddle = f),
    e.cloth !== void 0 &&
      (w.add(
        a(
          l('hR|hCloth', () => {
            const R = new z(0.274, 0.274, 0.38, b(14, 6, 8), 1, !0, L - 1.2, 2.4);
            return (R.rotateX(L / 2), R);
          }),
          c.t(e.cloth),
          { outline: T, pos: [0, 0, 0], scale: [1, 0.985, 1] },
        ),
      ),
      n > 0 &&
        e.clothHem !== void 0 &&
        w.add(
          a(
            l('hR|hClothHem', () =>
              m([-1, 1].map((R) => h(c0(0.022, 0.03, 0.385), [R * 0.258, 0.08, 0], [0, 0, R * 1.22]))),
            ),
            c.t(e.clothHem),
            { outline: !1 },
          ),
        )),
    w.add(
      a(
        l('hR|hSaddle', () =>
          m([
            ...(n
              ? [h(new z(0.16, 0.16, 0.3, b(10, 5, 7), 1, !1, L - 1, 2).rotateX(L / 2), [0, 0.15, 0])]
              : []),
            h(c0(0.22, 0.12, 0.045), [0, 0.31, 0.15], [-0.25, 0, 0]),
            h(c0(0.24, 0.1, 0.045), [0, 0.305, -0.15], [0.25, 0, 0]),
          ]),
        ),
        c.t(e.saddle),
        { outline: T },
      ),
    ),
    n === 2 &&
      w.add(
        a(
          l('hR|hGirth', () => h(h0(0.258, 0.022, 3, 18, 10), [0, 0, 0.12], null, [1, 0.99, 1])),
          c.t(G),
          { outline: !1 },
        ),
      ),
    r.joints.push(u, o, ...p.tail, ...p.up, ...p.low),
    p
  );
}
function it(r, e, c) {
  const { M: s } = r,
    n = P();
  (e.horse.add(
    a(
      l('hR|bard', () => {
        const d = new Q(1, b(18, 8, 12), b(10, 4, 6), 0, i0, L * 0.3, L * 0.36);
        return h(d, [0, -0.005, -0.01], null, [0.285, 0.28, 0.5]);
      }),
      s.t(F0),
      { outline: s0 },
    ),
  ),
    n > 0 &&
      e.horse.add(
        a(
          l('hR|bardRows', () =>
            m(
              (n === 2 ? [0.09, 0, -0.09] : [0]).map((d) => {
                const t = Math.sqrt(Math.max(0.05, 1 - (d / 0.28) ** 2));
                return h(
                  h0(1, 0.012, 3, b(26, 10, 14)),
                  [0, d, -0.01],
                  [L / 2, 0, 0],
                  [0.288 * t, 0.502 * t, 1],
                );
              }),
            ),
          ),
          s.t(J),
          { outline: !1 },
        ),
      ),
    n > 0 &&
      e.horse.add(
        a(
          l('hR|bardHem', () =>
            h(h0(1, 0.02, 3, b(26, 10, 14)), [0, -0.135, -0.01], [L / 2, 0, 0], [0.25, 0.44, 1]),
          ),
          s.t(c.hem ?? A0),
          { outline: !1 },
        ),
      ),
    n > 0 &&
      e.neck.add(
        a(
          l('hR|crinet', () =>
            m([o0([0, 0.04, -0.1], [0, 0.32, 0.1], 0.15, b(10, 5, 7), 0.115)]).scale(1.05, 1, 1),
          ),
          s.t(F0),
          { outline: T, pos: [0, 0.015, 0] },
        ),
      ),
    e.head.add(
      a(
        l('hR|chamfron', () =>
          m([
            h(
              new Q(1, b(10, 5, 7), b(8, 4, 5), 0, i0, 0, L * 0.5),
              [0, 0.02, 0.07],
              [L / 2 - 0.15, 0, 0],
              [0.11, 0.17, 0.08],
            ),
            v([0, 0.1, 0.08], [0, 1, 0.3], 0.1, 0.025, 5),
          ]),
        ),
        s.t(J),
        { outline: T },
      ),
    ),
    e.head.add(
      a(
        l('hR|chamfronPlume', () =>
          m([
            v([0, 0.12, -0.24], [0, 0.45, 1], 0.24, 0.06, 6),
            ...(n ? [v([0, 0.24, -0.1], [0, -0.6, -1], 0.16, 0.04, 5)] : []),
          ]),
        ),
        s.t(D0),
        { outline: !1 },
      ),
    ));
}
function Te(r, e, c = {}) {
  const s = new Float32Array(4),
    n = new Float32Array(4),
    d = new Float32Array(4),
    t = {
      bx: 0,
      by: 0,
      bz: 0,
      bf: 0,
      nx: 0,
      ny: 0,
      hx: 0,
      t1: 0,
      t1y: 0,
      t2: 0,
      ride: 0,
      U: new Float32Array(4),
      D: new Float32Array(4),
      Z: new Float32Array(4),
    },
    i = c.rear ?? 0.5;
  return (p, w) => {
    const u = p.time + p.seed,
      o = p.run,
      g = p.runPh,
      y = Math.sin(u * 0.37);
    let S = 0,
      X = Math.sin(u * 1.7) * 0.004,
      E = y * 0.02,
      k = 0,
      H = Math.sin(u * 0.55) * 0.05 + Math.max(0, Math.sin(u * 0.23 + 1) - 0.55) * 0.9,
      f = Math.sin(u * 0.31) * 0.2,
      R = Math.sin(u * 0.9) * 0.05,
      Z = 0.15 + Math.sin(u * 0.8) * 0.03,
      Y = Math.sin(u * 1.6) * 0.1 + Math.sin(u * 6.1) * Math.max(0, Math.sin(u * 0.7) - 0.55) * 1.4,
      x = 0.05,
      K = 0;
    (s.fill(0), n.fill(0), d.fill(0), (s[2] = 0.08), (s[3] = 0.08), (n[2] = -0.1), (n[3] = -0.1));
    const q = Math.max(0, y);
    ((s[3] += 0.12 * q), (n[3] += -0.35 * q), (E -= 0.015 * q));
    const f0 = Math.max(0, Math.sin(u * 0.9 + 2) - 0.9) * 10;
    if (((s[0] -= 0.35 * f0), (n[0] += 0.7 * f0), o > 0.001)) {
      const M = c.amp ?? 0.85,
        U = g,
        _ = [U, U + 0.5, U + L, U + L + 0.5];
      for (let B = 0; B < 4; B++) {
        const C = Math.sin(_[B]),
          F = Math.cos(_[B]),
          O = B < 2,
          O0 = -C * M + (O ? -0.05 : 0.12),
          d0 = O ? 1.25 * Math.max(0, F) + 0.1 : -1 * Math.max(0, F) - 0.1;
        ((s[B] += (O0 - s[B]) * o), (n[B] += (d0 - n[B]) * o));
      }
      ((S += (Math.cos(g) * 0.11 - S) * o),
        (X += (Math.max(0, -Math.cos(g + 0.4)) * 0.09 - 0.02 - X) * o),
        (E *= 1 - o),
        (H += (Math.cos(g + 0.6) * 0.16 + 0.12 - H) * o),
        (f *= 1 - o * 0.85),
        (R += (Math.sin(g) * 0.08 - R) * o),
        (Z += (0.95 + Math.sin(g) * 0.15 - Z) * o),
        (x += (0.25 + Math.sin(g - 1) * 0.15 - x) * o),
        (Y *= 1 - o * 0.7),
        (K = o * (0.05 + Math.max(0, Math.sin(g * 2 + 0.6)) * 0.03)));
    }
    if (p.act) {
      const M = p.actT / p.actDur,
        U = Z0(p, ['attack', 'attack2', 'cast'], 0.1, 0.8);
      if (U) {
        const O = Math.sin(M * L);
        ((H += -0.35 * O * U),
          (R += -0.25 * O * U),
          (s[1] += -0.4 * O * U),
          (n[1] += 0.6 * O * U),
          (Z += 0.2 * U));
      }
      const _ = Z0(p, 'castUp', 0.18, 0.88);
      if (_) {
        const O = i * _;
        ((S += -0.55 * O),
          (X += 0.12 * O),
          (k += -0.1 * O),
          (s[0] += -1.2 * O),
          (s[1] += -1 * O),
          (n[0] += 1.6 * O),
          (n[1] += 1.5 * O),
          (s[2] += 0.5 * O),
          (s[3] += 0.45 * O),
          (n[2] += -0.55 * O),
          (n[3] += -0.55 * O),
          (H += -0.6 * O),
          (R += -0.3 * O),
          (Z += -0.2 * O));
      }
      const B = Z0(p, 'spin', 0.06, 0.92);
      B &&
        ((E += 0.2 * B),
        (X += -0.03 * B),
        (d[0] = 0.35 * B),
        (d[1] = 0.1 * B),
        (d[2] = -0.25 * B),
        (d[3] = -0.35 * B),
        (s[0] += -0.4 * B),
        (s[3] += 0.4 * B),
        (f += (0.6 - f) * B),
        (Y += (-0.9 - Y) * B),
        (Z += (0.7 - Z) * B));
      const C = Z0(p, 'dash', 0.1, 0.85);
      if (C) {
        const O = p.time * i0 * 3.2,
          O0 = [O, O + 0.5, O + L, O + L + 0.5];
        for (let d0 = 0; d0 < 4; d0++) {
          const Ae = Math.sin(O0[d0]),
            he = Math.cos(O0[d0]),
            ue = d0 < 2,
            We = -Ae * 1.05 + (ue ? -0.25 : 0.3),
            Ye = ue ? 1.3 * Math.max(0, he) : -1.05 * Math.max(0, he);
          ((s[d0] += (We - s[d0]) * C), (n[d0] += (Ye - n[d0]) * C));
        }
        ((S += (0.1 + Math.cos(O) * 0.08 - S) * C),
          (X += (-0.04 + Math.max(0, -Math.cos(O)) * 0.06 - X) * C),
          (k += 0.15 * C),
          (H += (0.45 - H) * C),
          (R += (-0.35 - R) * C),
          (f *= 1 - C),
          (Z += (1.25 - Z) * C),
          (x += (0.1 - x) * C),
          (Y *= 1 - C),
          (K += 0.04 * C));
      }
      const F = p.act === 'hit' ? (M < 0.2 ? v0(0, 0.2, M) : 1 - v0(0.2, 1, M)) : 0;
      F &&
        ((S += -0.18 * F),
        (k += -0.08 * F),
        (H += -0.5 * F),
        (R += -0.3 * F),
        (s[0] += -0.35 * F),
        (n[0] += 0.5 * F),
        (s[2] += 0.25 * F),
        (Z += 0.4 * F));
    }
    const D = p.deadAmt;
    if (D > 0) {
      const M = v0(0, 1, D);
      ((s[0] += (-0.55 - s[0]) * M),
        (s[1] += (-0.3 - s[1]) * M),
        (s[2] += (0.55 - s[2]) * M),
        (s[3] += (0.25 - s[3]) * M),
        (n[0] += (0.35 - n[0]) * M),
        (n[1] += (0.8 - n[1]) * M),
        (n[2] += (-0.2 - n[2]) * M),
        (n[3] += (-0.6 - n[3]) * M),
        (H += (0.15 - H) * M),
        (f += (0.35 - f) * M),
        (R += (0.25 - R) * M),
        (Z += (-0.1 - Z) * M),
        (Y += (0.3 - Y) * M),
        (x += (0 - x) * M),
        (S *= 1 - M),
        (X *= 1 - M),
        (E *= 1 - M),
        (K *= 1 - M));
    }
    const I = w > 0 ? 1 - Math.exp(-14 * w) : 1,
      N = w > 0 ? 1 - Math.exp(-22 * w) : 1;
    ((t.bx += (S - t.bx) * N),
      (t.by += (X - t.by) * N),
      (t.bz += (E - t.bz) * I),
      (t.bf += (k - t.bf) * I),
      (t.nx += (H - t.nx) * I),
      (t.ny += (f - t.ny) * I),
      (t.hx += (R - t.hx) * I),
      (t.t1 += (Z - t.t1) * I),
      (t.t1y += (Y - t.t1y) * I),
      (t.t2 += (x - t.t2) * I),
      (t.ride += (K - t.ride) * N));
    for (let M = 0; M < 4; M++)
      ((t.U[M] += (s[M] - t.U[M]) * N),
        (t.D[M] += (n[M] - t.D[M]) * N),
        (t.Z[M] += (d[M] - t.Z[M]) * I),
        e.up[M].rotation.set(t.U[M], 0, (M % 2 ? 1 : -1) * t.Z[M]),
        (e.low[M].rotation.x = t.D[M]));
    (e.horse.position.set(0, (Ee + t.by) * e.S, t.bf * e.S),
      e.horse.rotation.set(t.bx, 0, t.bz),
      e.neck.rotation.set(t.nx * 0.6, t.ny * 0.5, 0),
      e.head.rotation.set(0.95 + t.nx * 0.4 + t.hx, t.ny * 0.5, 0),
      e.tail[0].rotation.set(t.t1, t.t1y, 0),
      e.tail[1] && e.tail[1].rotation.set(t.t2, t.t1y * 0.6, 0),
      (r.rig.position.y += t.ride));
  };
}
function Be(r, e = 1.6) {
  for (const [c, s] of [
    [r.hipR, r.kneeR],
    [r.hipL, r.kneeL],
  ]) {
    for (const d of c.children.slice())
      d.isMesh && (P() === 0 ? c.remove(d) : ((d.position.y *= e), (d.scale.y *= e)));
    s.position.y *= e;
    const n = s.children.find((d) => d.isMesh);
    for (const d of s.children)
      d.isMesh &&
        (d === n ? ((d.position.y *= e), (d.scale.y *= e)) : (d.position.y -= (0.065 * (e - 1)) / 0.6));
  }
}
function Ze(r, e, c) {
  return (s, n) => {
    ((n[t0.LRX] = r),
      (n[t0.LLX] = r),
      (n[t0.LRZ] = e),
      (n[t0.LLZ] = e),
      (n[t0.KR] = c),
      (n[t0.KL] = c),
      (n[t0.BYAW] *= 0.25),
      (n[t0.BZ] *= 0.3));
  };
}
const ve = A({
    BY: 0,
    BX: -0.35,
    BYAW: 0,
    BZ: 0.2,
    BF: 0,
    TX: -0.15,
    TY: 0.1,
    TZ: 0.1,
    HX: 0.45,
    HY: 0.35,
    HZ: 0,
    SRX: 0.2,
    SLX: -0.6,
    SRZ: 1,
    SLZ: 1.25,
    SRY: 0,
    SLY: 0,
    ERX: -0.35,
    ELX: -0.25,
    X1: 0,
  }),
  R0 = [
    [0, 0],
    [0.1, -0.035],
    [0.2, -0.09],
    [0.28, -0.13],
    [0.34, -0.125],
    [0.395, -0.075],
  ],
  _0 = R0[R0.length - 1];
function rt() {
  return l('hR|bow', () => {
    const r = P(),
      e = [],
      c = r === 2 ? R0 : r ? [R0[0], R0[2], R0[3], R0[5]] : [R0[0], R0[3], R0[5]];
    for (const s of [-1, 1])
      for (let n = 0; n < c.length - 1; n++) {
        const d = c[n],
          t = c[n + 1],
          i = 0.026 - (d[0] / 0.4) * 0.012,
          p = 0.026 - (t[0] / 0.4) * 0.012;
        e.push(new z(p, i, 1, r === 2 ? 6 : r ? 4 : 3, 1, !0));
        const w = e[e.length - 1],
          u = new n0(0, s * (t[0] - d[0]), t[1] - d[1]),
          o = u.length();
        (w.scale(1, o, 1),
          w.translate(0, o / 2, 0),
          w.applyQuaternion(new oe().setFromUnitVectors(new n0(0, 1, 0), u.normalize())),
          w.translate(0, s * d[0], d[1]));
      }
    return m(e);
  });
}
function lt() {
  return l('hR|bowGrip', () =>
    m([
      new z(0.034, 0.034, 0.13, b(8, 5, 6)),
      ...(P()
        ? [-1, 1].map((r) => h(new z(0.02, 0.02, 0.06, 5), [0, r * 0.375, -0.1], [r * 0.75, 0, 0]))
        : []),
    ]),
  );
}
function dt() {
  return l('hR|arrow', () =>
    m([
      h(new z(0.009, 0.009, 0.6, b(5, 3, 4)), [0, 0.3, 0]),
      h(new G0(0.026, 0.08, b(6, 4, 4)), [0, 0.64, 0]),
      h(new G0(0.03, 0.09, b(4, 3, 4)), [0, 0.07, 0]),
    ]).rotateX(L / 2),
  );
}
const ct = A({
    SLX: -1.55,
    SLZ: 0,
    ELX: -0.02,
    WL: 0,
    SRX: -1.45,
    SRZ: -0.45,
    ERX: -2.05,
    TY: -0.85,
    HY: 0.75,
    BX: 0.02,
    X1: 1,
  }),
  ht = A({
    SLX: -1.55,
    SLZ: 0,
    ELX: -0.02,
    WL: 0,
    SRX: -1,
    SRZ: 0.75,
    ERX: -1,
    TY: -0.85,
    HY: 0.75,
    BX: -0.05,
    X1: 0,
  }),
  ut = A({
    SLX: -1.6,
    SLZ: 0,
    ELX: -0.02,
    WL: 0.15,
    SRX: -1.5,
    SRZ: -0.45,
    ERX: -2.05,
    TY: 1.55,
    HY: 0.65,
    HX: -0.05,
    BX: -0.12,
    BZ: 0.08,
    X1: 1,
  }),
  pt = A({
    SLX: -1.6,
    SLZ: 0,
    ELX: -0.02,
    WL: 0.15,
    SRX: -1,
    SRZ: 0.75,
    ERX: -1,
    TY: 1.55,
    HY: 0.65,
    HX: -0.05,
    BX: -0.15,
    BZ: 0.08,
    X1: 0,
  }),
  ft = {
    atk: [ct, ht],
    atk2: [ut, pt],
    cast: A({
      X1: 1,
      SLX: -1.7,
      ELX: 0,
      SRX: -1.55,
      SRZ: -0.4,
      ERX: -2.15,
      TY: -0.9,
      HY: 0.8,
      HX: -0.12,
      BX: -0.04,
      WL: -0.15,
    }),
    castUp: [
      A({
        SLX: -2.45,
        SLZ: 0.05,
        ELX: -0.05,
        WL: -0.75,
        SRX: -2.2,
        SRZ: -0.35,
        ERX: -1.9,
        TY: -0.7,
        HY: 0.6,
        HX: -0.5,
        BX: -0.18,
        X1: 1,
      }),
      A({
        SLX: -2.45,
        SLZ: 0.05,
        ELX: -0.05,
        WL: -0.75,
        SRX: -1.6,
        SRZ: 0.8,
        ERX: -0.6,
        TY: -0.7,
        HY: 0.6,
        HX: -0.5,
        BX: -0.18,
        X1: 0,
      }),
    ],
    spin: A({
      SRZ: 1.1,
      SLZ: 1.2,
      SRX: -0.3,
      SLX: -0.4,
      ERX: -0.3,
      ELX: -0.2,
      TY: 0.55,
      HY: 0.3,
      BX: -0.05,
      X1: 0,
    }),
    hit: A({
      BX: -0.3,
      BF: -0.06,
      HX: -0.32,
      TX: -0.14,
      SRZ: 0.55,
      SLZ: 0.55,
      SRX: -0.45,
      SLX: -0.45,
      ERX: -0.9,
      ELX: -0.9,
      X1: 0,
    }),
    dash: A({
      BX: 0.5,
      HX: -0.45,
      TX: 0.12,
      SRX: -0.55,
      SLX: -0.8,
      SRZ: 0.15,
      SLZ: 0.1,
      ERX: -1.2,
      ELX: -0.7,
      X1: 0,
      WL: 0.6,
    }),
  };
function Rt(r) {
  const e = P(),
    c = 12172738,
    s = 9278104,
    n = 2763310,
    d = 1.3,
    t = 0.86 / d,
    i = H0({
      scale: 1,
      tw: 0.98,
      top: e0,
      skirt: { color: e0, bot: 0.42, len: 0.13, jag: 0.02 },
      legs: { thigh: S0, shin: r0, foot: r0, sole: G },
      arms: { upper: e0, shoulder: e0, forearm: S0, hand: U0, cuff: P() ? j : void 0 },
      face: {
        skin: L0,
        eyeColor: 1511436,
        eyeW: 0.064,
        eyeH: 0.072,
        eyeY: -0.02,
        brow: { color: E0, angle: 0.38, r: 0.021, len: 0.09, dy: 0.02 },
        mouth: 'none',
      },
      headGeo: ye,
    });
  (q0(i.hipR), q0(i.hipL));
  const { M: p, torso: w, head: u } = i;
  i.joints = [];
  const o = He(i, {
    key: 'grey',
    S: d,
    coat: c,
    mane: n,
    muzzle: 5593182,
    hoof: 2499103,
    sock: s,
    cloth: e0,
    clothHem: j,
    saddle: A0,
    tassel: j,
  });
  (e > 0 &&
    o.horse.add(
      a(
        l('hR|hDapples', () => {
          const D = new $(),
            I = [],
            N =
              e === 2
                ? [
                    [0.95, 0.1, -0.3],
                    [1.15, -0.06, -0.15],
                    [0.9, -0.12, 0.2],
                    [1.2, 0.02, 0.3],
                    [0.85, 0.12, 0.05],
                    [1, -0.15, -0.38],
                  ]
                : [
                    [1, 0, -0.25],
                    [1.05, -0.08, 0.22],
                  ];
          for (const M of [-1, 1])
            for (const [U, _, B] of N) {
              const C = 0.262 * Math.sqrt(Math.max(0.1, 1 - (B / 0.47) ** 2));
              (D.position.set(M * Math.sin(U) * C, _, B),
                D.lookAt(M * Math.sin(U) * C * 3, _ * 3, B * 1.2),
                D.updateMatrix(),
                I.push(new we(0.045, e === 2 ? 8 : 5).applyMatrix4(D.matrix)));
            }
          return m(I);
        }),
        p.t(s),
        { outline: !1 },
      ),
    ),
    o.saddle.add(i.rig),
    i.rig.scale.setScalar(t),
    Be(i, 1.6));
  const g = le(i, {
    k: 'archer',
    y0: 0.12,
    color: A0,
    rim: G,
    rimT: 0.055,
    av: 'back',
    avColor: G,
    avLen: 0.3,
    plume: 'hang',
    spike: 0.1,
    s: 1.12,
  });
  u.add(a(N0(), p.t(G, e === 2 ? { side: u0 } : void 0), { outline: T }));
  const y = x0(u, p.t(G), [0, -0.08, -0.42], 0.09, e ? 0.2 : 0.28, 0.02);
  (ce(i, A0, e ? [0.14, 0.24, 0.34] : [0.24]), xe(i, G, 0.05), T0(i, j, 0.02, 0.036));
  const S = new W();
  (S.position.set(-0.27, 0.12, -0.12),
    S.rotation.set(-0.45, 0, 0.2),
    w.add(S),
    S.add(
      a(
        l('hR|quiver', () =>
          m([
            h(new z(0.07, 0.085, 0.36, b(10, 5, 7)), [0, 0, 0], null, [1, 1, 0.75]),
            ...(e ? [h(new z(0.076, 0.076, 0.03, b(10, 5, 7)), [0, 0.17, 0], null, [1, 1, 0.78])] : []),
          ]),
        ),
        p.t(j),
        { outline: T },
      ),
    ),
    S.add(
      a(
        l('hR|fletch', () =>
          m(
            [
              [-0.03, 0.02],
              [0.03, -0.01],
              [0, -0.03],
              ...(e === 2
                ? [
                    [0.035, 0.03],
                    [-0.035, -0.025],
                  ]
                : []),
            ].map(([D, I], N) =>
              m([
                ...(e ? [h(new z(0.008, 0.008, 0.12, 3, 1, !0), [D, 0.21 + (N % 2) * 0.02, I])] : []),
                h(new G0(0.028, e ? 0.08 : 0.12, e ? 4 : 3, 1, !0), [D, e ? 0.25 + (N % 2) * 0.02 : 0.22, I]),
              ]),
            ),
          ),
        ),
        p.t(15657178),
        { outline: !1 },
      ),
    ));
  const X = new W();
  (i.handL.add(X),
    (i.weaponL = X),
    X.add(a(rt(), p.t(j), { outline: T })),
    X.add(a(lt(), p.t(G), { outline: !1 })));
  const E = B0(15854296),
    k = V(new W()),
    H = V(new W());
  e > 0 &&
    (k.add(a(W0(0.006, 0.006, 1, 4), E, { outline: !1 })),
    H.add(a(W0(0.006, 0.006, 1, 4), E, { outline: !1 })),
    X.add(k, H));
  const f = V(new W());
  (X.add(f), f.add(a(dt(), p.t(14274488), { outline: T, cast: !1 })));
  const R = new $();
  (R.position.set(0, 0, 0.12), X.add(R), (i.anchors.weaponTip = R), (i.anchors.mount = o.mouth));
  const Z = new n0(0, _0[0], _0[1]),
    Y = new n0(0, -_0[0], _0[1]),
    x = new n0(),
    K = new n0(0, 0, _0[1]),
    q = new n0(),
    f0 = (D, I, N) => {
      q.subVectors(N, I);
      const M = q.length();
      (D.position.addVectors(I, N).multiplyScalar(0.5),
        D.quaternion.setFromUnitVectors($.DEFAULT_UP, q.multiplyScalar(1 / M)),
        D.scale.set(1, M, 1));
    };
  return (
    i.sec.push(Te(i, o, { rear: 0.45 })),
    i.sec.push((D) => {
      const I = D.time + D.seed,
        N = D.run,
        M = D.act ? Math.max(0, Math.min(1, D.P[t0.X1])) : 0;
      (M > 0
        ? (i.handR.getWorldPosition(x),
          X.worldToLocal(x),
          (x.x = 0),
          x.z > K.z && (x.z = K.z),
          x.lerpVectors(K, x, M))
        : x.copy(K),
        e > 0 && (f0(k, Z, x), f0(H, x, Y)));
      const U = D.act ? D.actT / D.actDur : 1,
        _ = M > 0.3 && (D.act === 'cast' || (D.act === 'castUp' ? U < 0.78 : U < 0.42));
      (f.scale.setScalar(_ ? 1 : 0),
        f.position.copy(x),
        de(g, D, 0.1),
        (y.rotation.x = 0.35 + N * 0.9 + Math.sin(I * 2.2) * 0.08 + Math.sin(I * 13) * 0.12 * N));
    }),
    (i.preBake = () => f.scale.setScalar(1)),
    g0(i, {
      styleObj: ft,
      radius: 0.62,
      holdR: !0,
      holdL: !0,
      stride: 0,
      bob: 0,
      lean: 0.55,
      runHz: 1.9,
      pelvisY: 0.08,
      rest: A({
        SLX: -0.75,
        SLZ: 0.12,
        ELX: -0.9,
        WL: 0.15,
        SRX: -0.3,
        SRZ: 0.3,
        ERX: -0.9,
        BX: 0.04,
        HX: 0.05,
      }),
      runPose: A({ BX: 0.12, SLX: -0.95, ELX: -0.6, SRX: -0.5, ERX: -1.1, HX: -0.12 }),
      preAct: Ze(-0.55, 0.95, 0.75),
      deadKeys: ve,
      deadAxis: 'z',
      deadRot: 1.35,
      deadLift: 0.3,
      opts: r,
      key: 'hR_horseArcher',
    })
  );
}
const y0 = 1.85,
  te = -0.62;
function mt() {
  return l('hR|lance', () =>
    m([
      h(new z(0.026, 0.034, y0 - te, b(7, 4, 5)), [0, (y0 + te) / 2, 0]),
      h(new z(0.045, 0.045, 0.1, b(7, 4, 5)), [0, 0, 0]),
    ]),
  );
}
function Xt() {
  return l('hR|lanceHead', () =>
    m([
      h(new G0(0.05, 0.3, 4, 1, P() === 0), [0, y0 + 0.15, 0], null, [1, 1, 0.45]),
      ...(P()
        ? [
            h(new z(0.03, 0.036, 0.08, 6), [0, y0 - 0.01, 0]),
            h(new G0(0.03, 0.08, 5), [0, te - 0.03, 0], [L, 0, 0]),
          ]
        : []),
    ]),
  );
}
const wt = A({
    WR: 0.3,
    SRX: -0.5,
    SRZ: 0.6,
    ERX: -1.2,
    SLX: -0.7,
    SLZ: 0.12,
    ELX: -0.95,
    BX: 0.03,
    HX: 0.06,
  }),
  Lt = {
    atk: [
      A({ SRX: 0.25, SRZ: 0.25, ERX: -1.65, WR: 1.5, TY: -0.45, HY: 0.35, BX: -0.06 }),
      A({ SRX: -1.45, SRZ: 0.05, ERX: -0.08, WR: 1.55, TY: 0.45, HY: -0.35, BX: 0.22, TX: 0.08 }),
    ],
    atk2: [
      A({ SRX: -2.6, SRZ: 0.35, ERX: -0.5, WR: 0.6, TY: -0.3, HY: 0.2, BX: -0.12 }),
      A({ SRX: -1.1, SRZ: -0.25, ERX: -0.2, WR: 2.15, TY: 0.4, HY: -0.2, BX: 0.3, TX: 0.1 }),
    ],
    cast: A({
      WR: 1.5,
      SRX: -0.35,
      SRZ: 0.2,
      ERX: -1.35,
      SLX: -0.9,
      ELX: -0.8,
      BX: 0.32,
      HX: -0.32,
      TX: 0.1,
    }),
    castUp: [
      A({
        SRX: -2.85,
        SRZ: 0.25,
        ERX: -0.25,
        WR: -0.15,
        SLX: -0.9,
        SLZ: 0.3,
        ELX: -0.9,
        HX: -0.4,
        BX: -0.2,
        TX: -0.06,
      }),
      A({
        SRX: -1.15,
        SRZ: -0.05,
        ERX: -0.1,
        WR: 2,
        SLX: -0.7,
        SLZ: 0.3,
        ELX: -0.9,
        HX: 0.05,
        BX: 0.35,
        TX: 0.1,
      }),
    ],
    spin: A({
      SRZ: 1.45,
      SRX: -0.2,
      ERX: -0.1,
      WR: 1.57,
      SLZ: 0.6,
      SLX: -0.5,
      ELX: -0.7,
      TY: 0.35,
      BX: 0.06,
    }),
    hit: A({
      BX: -0.28,
      HX: -0.32,
      TX: -0.12,
      SRZ: 0.5,
      SLZ: 0.5,
      SRX: -0.6,
      SLX: -0.45,
      ERX: -1.2,
      ELX: -0.9,
    }),
    dash: A({
      WR: 1.52,
      SRX: -0.32,
      SRZ: 0.2,
      ERX: -1.38,
      SLX: -0.95,
      ELX: -0.75,
      BX: 0.38,
      HX: -0.38,
      TX: 0.12,
    }),
  };
function St(r) {
  const e = P(),
    c = 1907487,
    s = 986898,
    n = 1.36,
    d = 0.92 / n,
    t = H0({
      scale: 1,
      tw: 1.1,
      top: m0,
      skirt: { color: re, bot: 0.46, len: 0.15, jag: 0.03 },
      legs: { thigh: G, shin: m0, foot: r0, sole: G, thick: 1.1 },
      arms: { upper: m0, shoulder: m0, forearm: G, hand: U0, cuff: P() ? J : void 0, thick: 1.12 },
      face: {
        skin: Je,
        eyeColor: 1182730,
        eyeW: 0.06,
        eyeH: 0.06,
        eyeY: -0.015,
        brow: { color: E0, angle: 0.5, r: 0.022, len: 0.09, dy: 0.012 },
        mouth: 'none',
      },
      headGeo: ye,
    });
  (q0(t.hipR), q0(t.hipL));
  const { M: i, torso: p, head: w } = t;
  t.joints = [];
  const u = He(t, {
    key: 'war',
    S: n,
    coat: c,
    mane: s,
    muzzle: 3025452,
    hoof: 920847,
    saddle: A0,
    bridle: j,
  });
  (it(t, u, { hem: A0 }), u.saddle.add(t.rig), t.rig.scale.setScalar(d), Be(t, 1.6));
  const o = le(t, {
    k: 'iron',
    y0: 0.07,
    color: F0,
    rim: be,
    rowColor: J,
    av: 'full',
    avLen: 0.3,
    plume: 'tall',
    plumeColor: j,
    spike: 0.16,
  });
  (w.add(a(N0(), i.t(J, e === 2 ? { side: u0 } : void 0), { outline: T, scale: 1.02 })),
    ce(t, J, e === 2 ? [0.08, 0.15, 0.22, 0.29, 0.36] : e ? [0.12, 0.12, 0.3] : [0.22]),
    t.shR.add(a(I0(), i.t(J), { pos: [-0.02, 0, 0], rot: [0, 0, 0.4], scale: [1.15, 1, 1.1], outline: T })),
    t.shL.add(a(I0(), i.t(J), { pos: [0.02, 0, 0], rot: [0, 0, -0.4], scale: [1.15, 1, 1.1], outline: T })),
    e > 0 &&
      p.add(
        a(W0(0.085, 0.085, 0.025, 12), i.t(j), {
          pos: [0, 0.27, b0(0.27, t.tw) * w0 + 0.008],
          rot: [L / 2 - 0.25, 0, 0],
          outline: !1,
        }),
      ),
    T0(t, G, 0.02, 0.04));
  const g = new W();
  (t.handR.add(g),
    (t.weaponR = g),
    g.add(a(mt(), i.t(et), { outline: T })),
    g.add(a(Xt(), i.t(j0), { outline: T })),
    g.add(
      a(
        l('hR|lanceTuft', () =>
          m([
            v([0, y0 - 0.24, 0], [0, 1, 0], 0.22, 0.075, 7),
            ...(e ? [v([0, y0 - 0.3, 0], [0, 1, 0], 0.1, 0.055, 6)] : []),
          ]),
        ),
        i.t(D0),
        { outline: !1 },
      ),
    ));
  const y = V(new W());
  (y.position.set(0, y0 - 0.34, 0),
    g.add(y),
    y.add(
      a(
        l('hR|pennon', () => {
          const X = new ne();
          (X.moveTo(0, 0),
            X.lineTo(0, -0.2),
            X.lineTo(-0.34, -0.17),
            X.lineTo(-0.24, -0.1),
            X.lineTo(-0.36, -0.03),
            X.lineTo(0, 0));
          const E = new ae(X, { depth: 0.012, bevelEnabled: !1 });
          return (E.deleteAttribute('uv'), E.translate(0, 0, -0.006), E.rotateY(L / 2), E);
        }),
        i.t(j),
        { outline: !1 },
      ),
    ));
  const S = new $();
  return (
    S.position.set(0, y0 + 0.3, 0),
    g.add(S),
    (t.anchors.weaponTip = S),
    (t.anchors.mount = u.mouth),
    t.sec.push(Te(t, u, { rear: 0.8, amp: 0.75 })),
    t.sec.push((X) => {
      const E = X.time + X.seed,
        k = X.run;
      (de(o, X, 0.05),
        y.rotation.set(
          0,
          Math.sin(E * 2.3) * 0.25 + k * 0.5 + Math.sin(E * 12) * 0.2 * k,
          Math.sin(E * 1.7) * 0.08,
        ));
    }),
    g0(t, {
      styleObj: Lt,
      radius: 0.68,
      holdR: !0,
      holdL: !0,
      stride: 0,
      bob: 0,
      lean: 0.45,
      runHz: 1.55,
      pelvisY: 0.08,
      rest: wt,
      runPose: A({ WR: 1.42, SRX: -0.32, SRZ: 0.2, ERX: -1.35, BX: 0.1, HX: -0.12 }),
      preAct: Ze(-0.55, 0.95, 0.75),
      deadKeys: A({ WR: 1.4 }, ve),
      deadAxis: 'z',
      deadRot: 1.35,
      deadLift: 0.32,
      opts: r,
      key: 'hR_ironRider',
    })
  );
}
const K0 = 0.66;
function gt() {
  return l('hR|torch', () => m([h(new z(0.024, 0.03, 0.82, b(7, 4, 5)), [0, 0.2, 0])]));
}
function bt() {
  return l('hR|torchHead', () =>
    m([
      h(new z(0.075, 0.05, 0.16, b(8, 5, 6)), [0, K0 - 0.06, 0]),
      ...(P()
        ? [
            h(h0(0.07, 0.014, 3, 10), [0, K0 - 0.1, 0], [L / 2, 0, 0]),
            h(h0(0.066, 0.014, 3, 10), [0, K0 - 0.03, 0], [L / 2, 0, 0]),
          ]
        : []),
    ]),
  );
}
const $0 = new oe(),
  yt = new oe(),
  xt = new De();
function Mt(r) {
  const e = P(),
    c = 15234090,
    s = 11683868,
    n = H0({
      scale: 0.885,
      tw: 0.86,
      top: C0,
      skirt: { color: S0, bot: 0.3, len: 0.16, jag: 0.045 },
      legs: { thigh: S0, shin: 4539213, foot: r0, sole: G },
      arms: { upper: C0, shoulder: C0, forearm: 4539213, hand: L0, cuff: c },
      face: {
        skin: L0,
        eyeColor: 1511180,
        iris: 8010264,
        eyeW: 0.07,
        eyeH: 0.078,
        eyeY: -0.01,
        brow: { color: E0, angle: 0.45, r: 0.019, len: 0.085, dy: 0.03 },
        mouth: 'none',
      },
    }),
    { M: d, torso: t, head: i, rig: p } = n;
  (i.add(
    a(
      l('hR|runHood', () => m([Le(), v([0, 0.05, -0.32], [0, -0.8, -0.6], 0.24, 0.14, 8)])),
      d.t(C0, { side: u0 }),
      { outline: s0 },
    ),
  ),
    i.add(a(N0(), d.t(G, e === 2 ? { side: u0 } : void 0), { outline: T })),
    i.add(
      a(p0(0.452, 0.03, 6, 30, 12), d.t(c), {
        pos: [0, 0.13, -0.02],
        rot: [L / 2 + 0.2, 0, 0],
        scale: [1, l0, 1],
      }),
    ));
  const w = d.t(c),
    u = x0(i, w, [-0.04, 0.08, -0.47], 0.075, e ? 0.24 : 0.42, 0.02),
    o = e ? x0(u, w, [0, -0.24, 0], 0.07, 0.22, 0.02) : new $(),
    g = x0(i, w, [0.05, 0.08, -0.46], 0.065, e ? 0.2 : 0.36, 0.02);
  (T0(n, s, 0.03, 0.036),
    t.add(
      a(p0(0.235, 0.022, 5, 26), d.t(G), { pos: [0, 0.25, 0], rot: [L / 2, -0.6, 0], scale: [1, w0, 1] }),
    ));
  const y = new W();
  (y.position.set(0, 0.26, -0.27),
    y.rotation.set(-0.15, 0, -0.5),
    t.add(y),
    y.add(
      a(
        l('hR|spareTorches', () =>
          m(
            [[-0.045, 0], [0.045, 0.01], [0, -0.035], ...(e ? [[0, 0.04]] : [])].map(([k, H], f) =>
              h(new z(0.022, 0.026, 0.62, b(6, 4, 5)), [k, (f % 2) * 0.04, H]),
            ),
          ),
        ),
        d.t(ee),
        { outline: T },
      ),
    ),
    y.add(
      a(
        l('hR|spareHeads', () =>
          m(
            [[-0.045, 0], [0.045, 0.01], [0, -0.035], ...(e ? [[0, 0.04]] : [])].map(([k, H], f) =>
              h(new z(0.05, 0.04, 0.11, b(6, 4, 5)), [k, 0.31 + (f % 2) * 0.04, H]),
            ),
          ),
        ),
        d.t(2759958),
        { outline: T },
      ),
    ),
    e > 0 &&
      y.add(
        a(
          l('hR|spareRope', () =>
            m([0.1, -0.12].map((k) => h(h0(0.085, 0.016, 3, 10), [0, k, 0], [L / 2, 0, 0]))),
          ),
          d.t(11045210),
          { outline: !1 },
        ),
      ),
    V0(n, r0));
  const S = new W();
  (n.handR.add(S),
    (n.weaponR = S),
    S.add(a(gt(), d.t(ee), { outline: T })),
    S.add(a(bt(), d.t(2759958), { outline: T })));
  const X = V(new W());
  (X.position.set(0, K0 + 0.03, 0), S.add(X));
  const E = V(new W());
  return (
    X.add(E),
    E.add(
      a(
        l('hR|torchFlameO', () =>
          m([
            v([0, -0.04, 0], [0, 1, 0], 0.3, 0.085, b(7, 5, 6)),
            ...(e
              ? [
                  v([0.03, -0.04, 0], [0.35, 1, 0.1], 0.19, 0.05, 5),
                  v([-0.03, -0.04, 0.02], [-0.3, 1, -0.1], 0.21, 0.05, 5),
                ]
              : []),
          ]),
        ),
        e ? z0(1.25, 0.3, 0.03) : B0(16742942),
        { outline: !1, cast: !1 },
      ),
    ),
    e > 0 &&
      E.add(
        a(
          l('hR|torchFlameI', () => v([0, -0.03, 0.012], [0, 1, 0], 0.18, 0.05, 6)),
          z0(1.9, 1.05, 0.12),
          { outline: !1, cast: !1 },
        ),
      ),
    (n.anchors.weaponTip = X),
    n.sec.push((k) => {
      const H = k.time + k.seed,
        f = k.run;
      (E.scale.set(
        1 + 0.1 * Math.sin(H * 17),
        0.9 + 0.22 * Math.abs(Math.sin(H * 13 + 1) * Math.sin(H * 5.3)) + 0.25 * f,
        1 + 0.1 * Math.sin(H * 11),
      ),
        $0.identity());
      for (let R = X; R && R !== n.root; R = R.parent) $0.premultiply(R.quaternion);
      (E.quaternion
        .copy($0.invert())
        .multiply(yt.setFromEuler(xt.set(-0.6 * f - 0.08 * Math.sin(H * 7), 0, 0.06 * Math.sin(H * 5)))),
        (u.rotation.x = 0.45 + f * 1.05 + Math.sin(H * 2.3) * 0.08 + Math.sin(H * 15) * 0.12 * f),
        (o.rotation.x = 0.1 + f * 0.35 + Math.sin(H * 2.3 - 0.9) * 0.12 + Math.sin(H * 17 - 1) * 0.3 * f),
        (g.rotation.x = 0.38 + f * 1 + Math.sin(H * 2.6 + 1) * 0.08 + Math.sin(H * 16 + 2) * 0.12 * f),
        (u.rotation.z = -0.18),
        (g.rotation.z = 0.22));
    }),
    g0(n, {
      style: 'staff',
      radius: 0.38,
      holdR: !0,
      runHz: 2.7,
      stride: 1,
      lean: 1.7,
      rest: A({
        SRX: -2,
        SRZ: 0.75,
        ERX: -0.5,
        WR: 0.2,
        SLX: -0.3,
        SLZ: 0.35,
        ELX: -0.9,
        BX: 0.06,
        HX: -0.08,
      }),
      runPose: A({ SRX: -2.45, SRZ: 0.32, ERX: -0.45, WR: 0.1, SLX: 0.9, SLZ: 0.3, ELX: -0.5, HX: -0.1 }),
      opts: r,
      key: 'hR_torchRunner',
    })
  );
}
function kt(r) {
  const e = P(),
    c = 1.22,
    s = 3877149,
    n = 2562578,
    d = 13209396,
    t = 15526110,
    i = 15250490,
    p = 1907228,
    w = 1840402,
    u = Pe(c, 0),
    { M: o, rig: g } = u;
  (g.add(a(a0(0.24, 22, 16), o.t(s), { outline: s0, pos: [0, 0.01, -0.04], scale: [0.98, 0.88, 1.45] })),
    g.add(a(a0(0.2, 18, 12), o.t(n), { outline: !1, pos: [0, -0.06, 0.06], scale: [0.92, 0.9, 1.15] })));
  const y = l('hR|eWingIn', () => m([h(a0(0.11, 16, 10), [0.2, 0, -0.01], null, [2, 0.42, 1.25])])),
    S = l('hR|eWingSec', () =>
      m(
        [0, 1, 2, 3]
          .slice(0, e ? 4 : 3)
          .map((_) =>
            h(Y0(0.38, 0.14), [0.07 + _ * (e ? 0.095 : 0.12), -0.012, -0.05], [0, 1.35 - _ * 0.1, 0]),
          ),
      ),
    ),
    X = l('hR|eWingPatch', () =>
      m(
        [0, 1, 2]
          .slice(0, e ? 3 : 2)
          .map((_) => h(Y0(0.16, 0.12, 0.02), [0.14 + _ * 0.12, -0.004, -0.06], [0, 1.4 - _ * 0.12, 0])),
      ),
    ),
    E = l('hR|eWingOut', () => m([h(a0(0.09, 14, 8), [0.08, 0, -0.02], null, [1.6, 0.4, 1.1])])),
    k = l('hR|ePrim', () =>
      m(
        [
          [0.6, -0.05],
          [0.62, 0.13],
          [0.58, 0.31],
          [0.52, 0.5],
          [0.44, 0.7],
        ]
          .slice(0, e ? 5 : 4)
          .map(([_, B], C) =>
            h(
              Y0(_, 0.11, 0.016),
              [0.06 + C * 0.012, 0.004 * C, -0.015 - C * 0.014],
              [0, e ? B : B * 1.2, -0.05],
            ),
          ),
      ),
    ),
    H = (_) => {
      const B = new W();
      (B.position.set(_ * 0.16, 0.06, 0.03), (B.rotation.order = 'YZX'), g.add(B));
      const C = [_, 1, 1];
      (B.add(a(y, o.t(s), { outline: T, scale: C })),
        B.add(a(S, o.t(n), { outline: T, scale: C })),
        e > 0 && B.add(a(X, o.t(t), { outline: !1, scale: C, pos: [0, -0.008, 0] })));
      const F = new W();
      return (
        F.position.set(_ * 0.4, 0, 0),
        B.add(F),
        F.add(a(E, o.t(s), { outline: T, scale: C })),
        F.add(a(k, o.t(w), { outline: T, scale: C })),
        [B, F]
      );
    };
  (([u.wingR, u.wristR] = H(-1)), ([u.wingL, u.wristL] = H(1)));
  const f = new W();
  (f.position.set(0, 0, -0.32),
    g.add(f),
    (u.tailP = f),
    f.add(
      a(
        l('hR|eTail', () =>
          m(
            [-0.4, -0.2, 0, 0.2, 0.4]
              .slice(e ? 0 : 1, e ? 5 : 4)
              .map((_) => h(Y0(0.38, 0.12), [0, 0, 0.02], [0, L / 2 + _, 0])),
          ),
        ),
        o.t(n),
        { outline: T },
      ),
    ),
    f.add(
      a(
        l('hR|eTailBand', () =>
          m([-0.3, 0, 0.3].map((_) => h(Y0(0.2, 0.15, 0.02), [0, 0.008, 0.02], [0, L / 2 + _, 0]))),
        ),
        o.t(t),
        { outline: !1 },
      ),
    ));
  const R = [],
    Z = (_) => {
      const B = new W();
      (B.position.set(_ * 0.09, -0.13, 0.02),
        g.add(B),
        B.add(a(a0(0.075, 10, 8), o.t(s), { pos: [0, -0.04, 0], scale: [1, 1.4, 1] })),
        B.add(a(P0(0.026, 0.05, 6), o.t(i), { pos: [0, -0.13, 0] })));
      const C = new W();
      if (
        (C.position.set(0, -0.17, 0),
        B.add(C),
        C.add(
          a(
            l('hR|eTalons', () =>
              m([
                v([-0.025, 0, 0], [-0.4, -0.5, 1], 0.11, 0.019, 5),
                v([0.025, 0, 0], [0.4, -0.5, 1], 0.11, 0.019, 5),
                v([0, 0, 0], [0, -0.45, 1], 0.12, 0.02, 5),
                v([0, 0, -0.01], [0, -0.5, -1], 0.09, 0.018, 5),
              ]),
            ),
            o.t(p),
            { outline: T },
          ),
        ),
        e > 0 &&
          B.add(a(p0(0.03, 0.01, 3, 10, 6), o.t(G), { pos: [0, -0.11, 0], rot: [L / 2, 0, 0], outline: !1 })),
        _ > 0 || e > 0)
      ) {
        const F = x0(
          B,
          o.t(_ > 0 ? j : G),
          [0, -0.1, -0.03],
          _ > 0 ? 0.055 : 0.03,
          _ > 0 ? 0.3 : 0.16,
          0.014,
        );
        R.push([F, _]);
      }
      return [B, C];
    };
  (([u.legR, u.footR] = Z(-1)), ([u.legL, u.footL] = Z(1)));
  const Y = new W();
  (Y.position.set(0, 0.1, 0.23), g.add(Y), (u.neck = Y));
  const x = new W();
  (x.position.set(0, 0.08, 0.07), Y.add(x), (u.head = x), (u.headTop = x), x.scale.setScalar(1.12));
  const K = 0.17 * 0.95,
    q = 0.17 * 0.9,
    f0 = 0.17 * 1.05;
  (x.add(a(a0(0.17, 22, 16), o.t(s), { outline: s0, scale: [0.95, 0.9, 1.05] })),
    x.add(
      a(
        l('hR|eNape', () =>
          m([
            h(a0(0.165, 16, 10), [0, 0.02, -0.06], null, [0.98, 0.9, 0.9]),
            v([0, 0, -0.12], [0, -0.4, -1], 0.17, 0.11, 7),
            ...(e
              ? [
                  v([-0.08, -0.03, -0.1], [-0.3, -0.5, -1], 0.13, 0.07, 5),
                  v([0.08, -0.03, -0.1], [0.3, -0.5, -1], 0.13, 0.07, 5),
                ]
              : []),
          ]),
        ),
        o.t(d),
        { outline: T },
      ),
    ),
    x.add(
      a(
        l('hR|eCap', () =>
          m([
            h(
              se(0.178, 18, 8, 0, i0, 0, L * 0.36, 8, 2, 12, 4),
              [0, 0.005, 0.005],
              [-0.2, 0, 0],
              [0.97, 0.92, 1.07],
            ),
            o0([0, 0.16, 0], [0, 0.24, -0.02], 0.016, 5),
          ]),
        ),
        o.t(G),
        { outline: !1 },
      ),
    ),
    x.add(
      a(
        l('hR|eCapTuft', () =>
          m([
            v([0, 0.1, -0.2], [0, 0.6, 1], 0.24, 0.06, 6),
            ...(e ? [v([0, 0.06, -0.24], [0.2, 0.9, 0.8], 0.2, 0.045, 5)] : []),
          ]),
        ),
        o.t(D0),
        { outline: !1 },
      ),
    ),
    x.add(
      a(
        l('hR|eBeak', () => m([v([0, -0.015, 0.13], [0, -0.2, 1], 0.17, 0.065, 8)])),
        o.t(i),
        { outline: T },
      ),
    ),
    x.add(
      a(
        l('hR|eHook', () =>
          m([
            v([0, -0.04, 0.25], [0, -0.6, 1], 0.06, 0.04, 6),
            v([0, -0.06, 0.285], [0, -1, 0.25], 0.085, 0.024, 5),
          ]),
        ),
        o.t(2827555),
        { outline: !1 },
      ),
    ));
  const D = new W();
  (D.position.set(0, -0.065, 0.13),
    x.add(D),
    (u.jaw = D),
    D.add(
      a(
        l('hR|eJaw', () => v([0, 0, 0], [0, -0.1, 1], 0.11, 0.036, 6)),
        o.t(i),
        { outline: !1 },
      ),
    ),
    (u.eyes = Ke(x, {
      abc: [K, q, f0],
      x: 0.09,
      y: 0.015,
      w: 0.044,
      h: 0.038,
      pupil: 1182728,
      iris: 14062622,
      roll: 0.15,
      brow: { y: 0.072, x: 0.08, r: 0.022, len: 0.09, angle: 0.5, color: 1183244, lift: 0.014 },
    })));
  const I = new $();
  (I.position.set(0, -0.06, 0.3), x.add(I));
  const N = new $();
  (N.position.set(0, -0.06, 0.06), u.footR.add(N));
  const M = new $();
  (M.position.set(0, -0.06, 0.06), u.footL.add(M));
  const U = new $();
  return (
    U.position.set(0, -0.05, 0.16),
    g.add(U),
    (u.anchors = { handR: N, handL: M, mouth: I, head: x, chest: U, weaponTip: N }),
    u.joints.push(u.wingR, u.wristR, u.wingL, u.wristL, u.legR, u.legL, u.footR, u.footL, u.tailP, D),
    u.sec.push((_) => {
      const B = _.time + _.seed,
        C = _.run;
      for (const [F, O] of R)
        ((F.rotation.x = 0.5 + C * 0.9 + Math.sin(B * 7 + O) * 0.2), (F.rotation.z = O * 0.1));
    }),
    g0(u, {
      pose: Ie,
      apply: je,
      deadAxis: 'z',
      deadLift: -2.45,
      radius: 0.5 * c,
      pelvisY: 0,
      opts: r,
      key: 'hR_warEagle',
      sphere: new Ge(new n0(0, -1.1, 0), 2.9 * c),
    })
  );
}
function Et() {
  return l('hR|hookKnife', () => {
    const r = new ne();
    (r.moveTo(-0.022, 0),
      r.lineTo(-0.03, 0.16),
      r.quadraticCurveTo(-0.01, 0.3, 0.07, 0.36),
      r.quadraticCurveTo(0.02, 0.24, 0.026, 0));
    const e = new ae(r, { depth: 0.012, bevelEnabled: !1, curveSegments: b(5, 2, 3) });
    return (
      e.deleteAttribute('uv'),
      e.translate(0, 0, -0.006),
      e.rotateY(-L / 2),
      e.rotateX(L),
      e.translate(0, -0.07, 0),
      e
    );
  });
}
function Ht() {
  return l('hR|knifeHilt', () =>
    m([new z(0.022, 0.022, 0.15, b(6, 4, 5)), h(c0(0.06, 0.018, 0.05), [0, -0.068, 0])]),
  );
}
const Tt = A({
  SRX: -0.5,
  ERX: -1.3,
  SRZ: 0.35,
  WR: -0.6,
  SLX: -0.65,
  ELX: -1.25,
  SLZ: 0.32,
  WL: -0.6,
  BX: 0.22,
  BY: -0.07,
  HX: -0.16,
  LRX: -0.35,
  LLX: -0.1,
  KR: 0.6,
  KL: 0.5,
  LRZ: 0.12,
  LLZ: 0.12,
  TX: 0.08,
});
function Bt(r) {
  const e = P(),
    c = 2831458,
    s = 1711672,
    n = 4870256,
    d = H0({
      scale: 0.88,
      tw: 0.82,
      top: c,
      skirt: { color: s, bot: 0.3, len: 0.2, jag: 0.06 },
      legs: { thigh: s, shin: n, foot: s, sole: G },
      arms: { upper: c, shoulder: c, forearm: n, hand: s, cuff: s },
      face: {
        skin: 9071192,
        eyeColor: 723730,
        iris: 13624050,
        eyeW: 0.074,
        eyeH: 0.05,
        eyeY: 0.01,
        brow: { color: s, angle: 0.5, r: 0.018, len: 0.09, dy: 0.02 },
        mouth: 'none',
      },
    }),
    { M: t, torso: i, head: p, rig: w } = d;
  (p.add(
    a(
      l('hR|ssHood', () => m([Le(), v([0, -0.02, -0.34], [0, -1, -0.3], 0.2, 0.13, 7)])),
      t.t(c, { side: u0 }),
      { outline: s0 },
    ),
  ),
    p.add(a(N0(), t.t(s, e === 2 ? { side: u0 } : void 0), { outline: T, scale: 1.015 })),
    p.add(
      a(p0(0.45, 0.024, 5, 28, 12), t.t(J), {
        pos: [0, 0.12, -0.02],
        rot: [L / 2 + 0.15, 0, 0],
        scale: [1, l0, 1],
        outline: !1,
      }),
    ),
    p.add(
      a(
        l('hR|ssMoon', () => new M0(0.065, 0.02, 3, b(10, 5, 7), L * 1.25)),
        t.t(j0),
        { pos: [0, 0.3, 0.37], rot: [-0.45, 0, L * 0.875], scale: [1, 1, 0.6], outline: T },
      ),
    ));
  const u = t.t(j),
    o = x0(p, u, [0.02, 0, -0.44], 0.1, e ? 0.24 : 0.4, 0.02),
    g = e ? x0(o, u, [0, -0.24, 0], 0.09, 0.22, 0.02) : new $();
  (e > 0 &&
    i.add(
      a(
        l('hR|ssWraps|' + d.tw, () =>
          m(
            [0.6, -0.6].map((S) =>
              h(h0(b0(0.25, 0.82) + 0.005, 0.022, 4, 22), [0, 0.25, 0], [L / 2, S, 0], [1, w0, 1]),
            ),
          ),
        ),
        t.t(n),
        { outline: !1 },
      ),
    ),
    T0(d, s, 0.03, 0.036));
  const y = x0(w, u, [-0.1, 0.02, -0.21], 0.07, e ? 0.22 : 0.3, 0.02);
  for (const S of ['R', 'L']) {
    const X = new W();
    if (
      (d['hand' + S].add(X),
      (d['weapon' + S] = X),
      X.add(a(Ht(), t.t(G))),
      X.add(a(Et(), t.t(j0), { outline: T })),
      S === 'R')
    ) {
      const E = new $();
      (E.position.set(0, -0.43, -0.07), X.add(E), (d.anchors.weaponTip = E));
    }
  }
  return (
    d.sec.push((S) => {
      const X = S.time + S.seed,
        E = S.run;
      ((o.rotation.x = 0.4 + E * 1 + Math.sin(X * 2.1) * 0.08 + Math.sin(X * 14) * 0.12 * E),
        (g.rotation.x = 0.1 + E * 0.3 + Math.sin(X * 2.1 - 0.9) * 0.12 + Math.sin(X * 16 - 1) * 0.25 * E),
        (o.rotation.z = 0.1),
        (y.rotation.x = 0.3 + E * 0.9 + Math.sin(X * 2) * 0.06 + Math.sin(X * 14) * 0.15 * E));
    }),
    g0(d, {
      style: 'assassin',
      radius: 0.38,
      holdR: !0,
      holdL: !0,
      runHz: 2.4,
      stride: 0.95,
      lean: 2,
      rest: Tt,
      runPose: A({
        SRX: 1,
        SLX: 1,
        SRZ: 0.3,
        SLZ: 0.3,
        ERX: -0.3,
        ELX: -0.3,
        WR: 1.6,
        WL: 1.6,
        HX: -0.2,
        BY: -0.05,
      }),
      opts: r,
      key: 'hR_sandStalker',
    })
  );
}
const Zt = A({
    SRX: -1.25,
    SLX: -1.25,
    SRZ: 0.95,
    SLZ: 0.95,
    ERX: -0.55,
    ELX: -0.55,
    BX: 0.12,
    BY: -0.06,
    HX: -0.1,
    LRX: 0.3,
    LLX: -0.3,
    KR: 0.35,
    KL: 0.35,
  }),
  vt = A({
    SRX: -1.5,
    SLX: -1.5,
    SRZ: -0.3,
    SLZ: -0.3,
    ERX: -0.6,
    ELX: -0.6,
    BX: 0.38,
    BF: 0.22,
    BY: -0.12,
    HX: 0.1,
    TX: 0.1,
    LRX: 0.55,
    LLX: -0.5,
    KR: 0.4,
    KL: 0.45,
  }),
  At = {
    atk: [Zt, vt],
    atk2: [Ve, $e],
    cast: A({
      SRZ: 1.35,
      SLZ: 1.35,
      SRX: -0.25,
      SLX: -0.25,
      ERX: -0.25,
      ELX: -0.25,
      HX: -0.25,
      BX: -0.08,
      TX: -0.06,
      LRX: -0.2,
      LLX: 0.25,
      KR: 0.2,
      KL: 0.1,
    }),
    castUp: [qe, Ne].map((r) => A({ SLX: r[t0.SRX], SLZ: r[t0.SRZ], ELX: r[t0.ERX] }, r)),
    spin: Fe,
    dash: A({
      BX: 0.6,
      BY: -0.12,
      BF: 0.12,
      HX: -0.4,
      TX: 0.12,
      SRX: -0.9,
      SLX: -0.9,
      SRZ: 0.6,
      SLZ: 0.6,
      ERX: -0.8,
      ELX: -0.8,
      LRX: -0.85,
      KR: 0.8,
      LLX: 0.8,
      KL: 0.35,
    }),
  };
function Wt(r) {
  const e = P(),
    c = 11035455,
    s = 8800814,
    n = e0,
    d = j,
    t = H0({
      scale: 1.16,
      tw: 1.26,
      top: c,
      legs: { thigh: c, shin: r0, foot: r0, sole: G, thick: 1.2 },
      arms: { upper: n, shoulder: n, forearm: n, hand: c, cuff: d, thick: 1.45 },
      face: {
        skin: c,
        eyeColor: 1445386,
        eyeW: 0.06,
        eyeH: 0.068,
        eyeY: -0.03,
        eyeX: 0.16,
        brow: { color: E0, angle: 0.55, r: 0.03, len: 0.11, dy: 0.012 },
        mouth: 'grit',
        mouthY: -0.21,
      },
    }),
    { M: i, torso: p, head: w, rig: u, tw: o } = t;
  (w.scale.setScalar(0.9),
    (w.position.y = 0.33),
    w.add(a(fe(0.3, 0.437, 0.37), i.t(3812136), { outline: !1 })),
    w.add(
      a(
        l('hR|grHair', () =>
          m([
            fe(0.85, 0.44, 0.3),
            v([0, 0.33, 0.2], [0, 0.4, 1], 0.12, 0.06, 5),
            ...[-1, 1].flatMap((y) => [
              o0([y * 0.33, -0.05, -0.18], [y * 0.33, -0.36, -0.2], 0.04, 5, 0.03),
              ...(e
                ? [h(k0(0.045, 5, 1), [y * 0.33, -0.12, -0.19]), h(k0(0.04, 5, 1), [y * 0.33, -0.24, -0.2])]
                : []),
            ]),
          ]),
        ),
        i.t(E0),
        { outline: T },
      ),
    ),
    w.add(
      a(p0(0.43, 0.03, 5, 28, 12), i.t(j), {
        pos: [0, 0.12, 0],
        rot: [L / 2 + 0.12, 0, 0],
        scale: [1, l0, 1],
        outline: T,
      }),
    ),
    Me(t),
    e > 0 &&
      p.add(
        a(
          l('hR|grPecs|' + o, () => {
            const y = new $(),
              S = [];
            for (const X of [-1, 1])
              (J0(y, X * 0.32, 0.31, o, 0.002),
                y.rotateZ(X * 0.25),
                y.updateMatrix(),
                S.push(c0(0.16, 0.014, 0.01).clone().applyMatrix4(y.matrix)));
            return (
              J0(y, 0, 0.13, o, 0.002),
              y.updateMatrix(),
              S.push(c0(0.012, 0.13, 0.01).clone().applyMatrix4(y.matrix)),
              m(S)
            );
          }),
          i.t(s),
          { outline: !1 },
        ),
      ),
    p.add(
      a(
        l('hR|grJacket|' + o, () => {
          const y = [
              [0.255, 0.16],
              [0.262, 0.24],
              [0.25, 0.33],
              [0.212, 0.41],
              [0.15, 0.47],
              [0.08, 0.5],
            ],
            S = new _e(
              y.map(([X, E]) => new Ce(X * o + 0.018, E)),
              b(16, 7, 10),
              1.05,
              i0 - 2.1,
            );
          return (S.deleteAttribute('uv'), h(S, null, null, [1, 1, w0]));
        }),
        i.t(n, { side: u0 }),
        { outline: s0 },
      ),
    ),
    p.add(
      a(
        Se(
          'hRgrEdge',
          o,
          [
            [
              [1.05, 0.16],
              [0.95, 0.33],
              [0.6, 0.46],
            ],
            [
              [-1.05, 0.16],
              [-0.95, 0.33],
              [-0.6, 0.46],
            ],
          ],
          0.045,
          0.026,
        ),
        i.t(d),
        { outline: !1 },
      ),
    ),
    u.add(
      a(
        l('hR|grTrunks|' + o, () =>
          h(new Q(1, b(14, 7, 9), b(8, 4, 6), 0, i0, L * 0.38, L * 0.42), [0, 0.04, 0], null, [
            0.3 * o,
            0.22,
            0.26,
          ]),
        ),
        i.t(G),
        { outline: T },
      ),
    ),
    T0(t, S0, 0, 0.04),
    V0(t, r0));
  for (const y of [t.kneeR, t.kneeL])
    y.add(a(p0(0.09, 0.022, 4, 12, 7), i.t(d), { pos: [0, -0.005, 0], rot: [L / 2, 0, 0], outline: !1 }));
  const g = new $();
  return (
    g.position.set(0, -0.06, 0),
    t.handR.add(g),
    (t.anchors.weaponTip = g),
    g0(t, {
      styleObj: At,
      radius: 0.52,
      runHz: 1.5,
      stride: 0.75,
      lean: 1.3,
      deadLift: 0.3,
      rest: A({
        SRX: -0.55,
        SLX: -0.55,
        SRZ: 0.55,
        SLZ: 0.55,
        ERX: -0.85,
        ELX: -0.85,
        BX: 0.14,
        BY: -0.04,
        HX: 0,
        LRZ: 0.22,
        LLZ: 0.22,
        KR: 0.25,
        KL: 0.25,
      }),
      opts: r,
      key: 'hR_grappler',
    })
  );
}
function Re() {
  const r = [
    [0, -0.2],
    [0.12, -0.19],
    [0.19, -0.11],
    [0.215, -0.01],
    [0.2, 0.08],
    [0.14, 0.15],
    [0.085, 0.19],
    [0.08, 0.215],
    [0.1, 0.235],
    [0.07, 0.245],
    [0, 0.245],
  ];
  return l('hR|jar', () => ie(P() === 0 ? r.filter((e, c) => c !== 2 && c !== 7) : r, b(16, 7, 10)));
}
function Yt(r) {
  const e = P(),
    c = 10635306,
    s = 8008221,
    n = 14207398,
    d = 2761760,
    t = H0({
      scale: 0.97,
      tw: 1.14,
      top: G,
      skirt: { color: S0, bot: 0.36, len: 0.18, jag: 0.04 },
      legs: { thigh: S0, shin: 4539213, foot: r0, sole: G, thick: 1.12 },
      arms: { upper: G, shoulder: G, forearm: L0, hand: L0, cuff: e0 },
      face: {
        skin: L0,
        eyeColor: 1905423,
        iris: 8010264,
        eyeW: 0.076,
        eyeH: 0.1,
        eyeY: -0.02,
        brow: { color: E0, angle: -0.15, r: 0.02, len: 0.085, dy: 0.06 },
        mouth: 'grit',
        mouthY: -0.19,
      },
    }),
    { M: i, torso: p, head: w } = t;
  (w.add(
    a(
      l('hR|fpCap', () =>
        m([
          h(se(0.46, 22, 10, 0, i0, 0, L * 0.5, 9, 3, 13, 5), [0, 0.05, -0.01], [-0.12, 0, 0], [1, 0.88, 1]),
          ...[-1, 1].map((k) => h(a0(0.11, 10, 8), [k * 0.39, -0.08, -0.05], null, [0.45, 1.25, 0.95])),
          v([0, 0.42, -0.06], [0, 1, -0.3], 0.1, 0.035, 5),
        ]),
      ),
      i.t(C0),
      { outline: s0 },
    ),
  ),
    w.add(
      a(p0(0.462, 0.04, 5, 28, 12), i.t(e0), {
        pos: [0, 0.06, -0.01],
        rot: [L / 2 - 0.12, 0, 0],
        scale: [1, l0, 1],
      }),
    ),
    e === 2 &&
      w.add(
        a(
          l('hR|fpSoot', () => {
            const k = new $();
            return m(
              [
                [0.23, -0.15, 0.07, 0.6],
                [-0.2, -0.17, 0.06, 0.7],
                [0.05, 0.02, 0.045, 0.8],
              ].map(
                ([H, f, R, Z]) => (
                  ge(k, H, f, 0.004),
                  k.scale.set(1, Z, 1),
                  k.updateMatrix(),
                  new we(R, 12).applyMatrix4(k.matrix)
                ),
              ),
            );
          }),
          B0(2761248, 0.42),
          { outline: !1 },
        ),
      ),
    p.add(
      a(
        l('hR|fpApron|' + t.tw, () => {
          const k = new z(b0(0.3, 1.14) + 0.012, b0(0, 1.14) + 0.03, 0.42, b(12, 5, 7), 1, !0, -0.85, 1.7);
          return (k.translate(0, 0.12, 0), h(k, null, null, [1, 1, w0]));
        }),
        i.t(U0, { side: u0 }),
        { outline: T },
      ),
    ),
    T0(t, 11045210, 0.02, 0.03),
    e > 0 &&
      p.add(
        a(
          l('hR|fpFlask', () =>
            m([
              h(a0(0.07, 10, 8), [0, 0, 0], null, [1, 1.15, 0.8]),
              h(W0(0.025, 0.03, 0.06, 6), [0, 0.09, 0]),
            ]),
          ),
          i.t(s),
          { pos: [-0.28, -0.04, 0.12] },
        ),
      ),
    p.add(
      a(
        l('hR|fpSpares|' + t.tw, () =>
          m(
            [
              [-0.13, 0.27, 0.15],
              [0.14, 0.22, -0.12],
            ].map(([k, H, f]) =>
              h(Re(), [k, H, -b0(0.25, 1.14) * w0 - 0.07], [0.15, 0, f], [0.55, 0.55, 0.55]),
            ),
          ),
        ),
        i.t(s),
        { outline: T },
      ),
    ),
    e > 0 &&
      p.add(
        a(
          l('hR|fpSling|' + t.tw, () =>
            h(h0(b0(0.25, 1.14) + 0.012, 0.016, 3, 20), [0, 0.25, 0], [L / 2, 0.55, 0], [1, w0, 1]),
          ),
          i.t(d),
          { outline: !1 },
        ),
      ),
    V0(t, r0));
  const u = V(new W());
  p.add(u);
  const o = new W();
  (o.scale.setScalar(1.12),
    u.add(o),
    o.add(a(Re(), i.t(c), { outline: s0 })),
    o.add(
      a(
        l('hR|jarNet', () =>
          m([
            h(h0(0.216, 0.012, 3, b(18, 8, 10)), [0, -0.01, 0], [L / 2, 0, 0]),
            h(h0(0.172, 0.012, 3, b(16, 8, 10)), [0, 0.125, 0], [L / 2, 0, 0]),
            ...(e > 0
              ? [0, 1, 2, 3, 4, 5].slice(0, e === 2 ? 6 : 4).map((k, H, f) => {
                  const R = (k / f.length) * i0;
                  return h(
                    new M0(0.205, 0.01, 3, b(10, 4, 6), L * 0.62),
                    [0, 0, 0],
                    [0, R, L / 2 - L * 0.31],
                  );
                })
              : []),
          ]),
        ),
        i.t(d),
        { outline: !1 },
      ),
    ),
    e > 0 &&
      o.add(
        a(
          l('hR|jarBand', () => h(new z(0.205, 0.214, 0.07, b(16, 7, 10), 1, !0, -0.6, 1.2), [0, 0.04, 0])),
          i.t(s),
          { outline: !1, scale: 1.02 },
        ),
      ),
    o.add(
      a(
        l('hR|jarRag', () =>
          m([
            h(a0(0.07, 10, 8), [0, 0.25, 0], null, [1, 0.6, 1]),
            v([0, 0.27, 0], [0.25, 1, 0.2], 0.12, 0.04, 5),
            ...(e ? [v([0.05, 0.25, 0.04], [0.8, -0.6, 0.4], 0.12, 0.03, 4)] : []),
          ]),
        ),
        i.t(n),
        { outline: T },
      ),
    ));
  const g = V(new W());
  (g.position.set(0.035, 0.39, 0.025),
    o.add(g),
    g.add(
      a(k0(e === 2 ? 0.04 : 0.045, e ? 7 : 5, e ? 2 : 1), z0(4.5, 2, 0.45), {
        outline: !1,
        cast: !1,
        scale: [1, 1.3, 1],
      }),
    ),
    (t.anchors.fuse = g),
    (t.anchors.weaponTip = u));
  const y = new n0(),
    S = new n0(),
    X = new n0(0, 0.4, 0),
    E = new n0(0.55, 0.12, 0.1);
  return (
    t.sec.push((k) => {
      const H = k.time + k.seed;
      if (
        (t.handR.getWorldPosition(y),
        t.handL.getWorldPosition(S),
        p.worldToLocal(y),
        p.worldToLocal(S),
        y.add(S).multiplyScalar(0.5),
        S.copy(y).sub(X).normalize(),
        u.position.copy(y).addScaledVector(S, 0.17 + Math.max(0, S.y) * 0.3),
        (u.position.y -= 0.04),
        u.rotation.set(S.z * 0.25 - 0.08, 0, 0),
        k.deadAmt > 0)
      ) {
        const f = v0(0, 1, k.deadAmt);
        (u.position.lerp(E, f), u.rotation.set(0, 0, f * L * 0.5));
      }
      g.scale.setScalar(0.8 + 0.4 * Math.abs(Math.sin(H * 21) * Math.sin(H * 6.3 + 1)));
    }),
    g0(t, {
      style: 'keg',
      radius: 0.46,
      holdR: !0,
      holdL: !0,
      runHz: 2.3,
      stride: 0.5,
      lean: 0.75,
      waddle: 0.13,
      rest: A({ SRX: -0.85, SLX: -0.85, SRZ: -0.05, SLZ: -0.05, ERX: -0.85, ELX: -0.85, BX: -0.04 }),
      opts: r,
      key: 'hR_firePot',
    })
  );
}
const me = A({
    SRX: -2.35,
    SRZ: 0.05,
    ERX: -1.1,
    WR: 0.4,
    SLX: -1.15,
    SLZ: -0.05,
    ELX: -1.25,
    WL: 0,
    HX: -0.12,
    BX: -0.06,
    TY: 0.15,
  }),
  Xe = A({
    SRX: -1.15,
    SRZ: -0.3,
    ERX: -1.05,
    WR: 1.45,
    SLX: -1.15,
    SLZ: -0.05,
    ELX: -1.25,
    WL: 0,
    HX: 0.12,
    BX: 0.14,
    TY: -0.12,
    BY: -0.03,
  }),
  _t = {
    atk: [me, Xe],
    atk2: [me, Xe],
    cast: A({
      SLX: -2,
      SLZ: -0.05,
      ELX: -0.85,
      WL: -0.2,
      SRX: -1.85,
      SRZ: -0.2,
      ERX: -1.15,
      WR: 0.9,
      HX: -0.25,
      BX: -0.06,
    }),
    castUp: [
      A({
        SLX: -2.85,
        SLZ: 0.15,
        ELX: -0.3,
        WL: -0.9,
        SRX: -2.7,
        SRZ: 0.2,
        ERX: -0.5,
        WR: 0.2,
        HX: -0.5,
        BX: -0.14,
        BY: 0.03,
      }),
      A({
        SLX: -2.85,
        SLZ: 0.15,
        ELX: -0.3,
        WL: -0.9,
        SRX: -2.1,
        SRZ: -0.1,
        ERX: -0.9,
        WR: 1.6,
        HX: -0.45,
        BX: -0.1,
      }),
    ],
    spin: A({ SRZ: 1.4, SLZ: 1.4, SRX: -0.3, SLX: -0.3, ERX: -0.3, ELX: -0.3, WR: 1.2, WL: 0.6, HX: -0.2 }),
  };
function Ct(r) {
  const e = P(),
    c = G,
    s = e0,
    n = 15656140,
    d = 4861470,
    t = H0({
      scale: 0.92,
      top: c,
      skirt: { color: c, bot: 0.46, len: 0.44, jag: 0.05 },
      legs: null,
      arms: { upper: s, shoulder: s, forearm: s, hand: L0, wide: !0 },
      face: { none: !0, skin: L0 },
    }),
    { M: i, torso: p, head: w, rig: u } = t;
  if ((Q0(w, B0(3807764), 0, -0.21, 0.075, 0.018, 0, 0.006), e > 0))
    for (const f of [-1, 1]) Q0(w, i.t(j), f * 0.2, -0.14, 0.025, 0.1, f * 0.2, 0.008);
  (w.add(
    a(
      l('hR|dsCap', () =>
        m([
          h(
            se(0.462, 22, 10, 0, i0, 0, L * 0.46, 9, 3, 13, 5),
            [0, 0.06, -0.01],
            [-0.05, 0, 0],
            [1, 0.95, 1],
          ),
        ]),
      ),
      i.t(S0),
      { outline: s0 },
    ),
  ),
    w.add(
      a(p0(0.465, 0.04, 5, 28, 12), i.t(j), {
        pos: [0, 0.1, -0.01],
        rot: [L / 2 - 0.05, 0, 0],
        scale: [1, l0, 1],
      }),
    ),
    w.add(
      a(
        l('hR|dsFringe', () => {
          const f = [],
            R = e === 2 ? 13 : e ? 9 : 6;
          for (let Z = 0; Z < R; Z++) {
            const Y = -1.25 + (Z / (R - 1)) * 2.5,
              x = 0.47,
              K = 0.2 + (Math.abs(Y) < 0.7 ? 0.04 : -0.02);
            f.push(
              h(
                c0(e ? 0.04 : 0.07, K, 0.012),
                [Math.sin(Y) * x, 0.08 - K / 2, Math.cos(Y) * x * l0],
                [0, Y, 0],
              ),
            );
          }
          return m(f);
        }),
        i.t(G, e ? void 0 : { side: u0 }),
        { outline: !1 },
      ),
    ),
    e > 0 &&
      w.add(
        a(
          l('hR|dsBeads', () => {
            const f = [],
              R = e === 2 ? 13 : 9;
            for (let Z = 0; Z < R; Z++) {
              const Y = -1.25 + (Z / (R - 1)) * 2.5,
                x = 0.475;
              f.push(
                h(k0(0.022, 5, 1), [
                  Math.sin(Y) * x,
                  -0.13 - (Math.abs(Y) < 0.7 ? 0.03 : -0.02),
                  Math.cos(Y) * x * l0,
                ]),
              );
            }
            return m(f);
          }),
          i.t(14207398),
          { outline: !1 },
        ),
      ),
    w.add(
      a(
        l('hR|dsCrest', () =>
          m([
            v([0, 0.66, -0.12], [0, -0.45, 1], 0.36, 0.09, 7),
            ...(e ? [v([0, 0.58, -0.3], [0, 0.4, 1], 0.32, 0.07, 6)] : []),
            o0([0, 0.4, -0.05], [0, 0.6, -0.08], 0.03, 5),
          ]),
        ),
        i.t(D0),
        { outline: T },
      ),
    ),
    w.add(
      a(
        l('hR|dsHorns', () =>
          m([-1, 1].map((f) => v([f * 0.27, 0.3, 0.02], [f * 0.9, 1, 0.1], 0.18, 0.04, 5))),
        ),
        i.t(J),
        { outline: T },
      ),
    ),
    p.add(a(ze(0.17, 0.33, 0.2, 0.03, 16), i.t(s, { side: u0 }), { pos: [0, 0.5, 0], scale: [1, 1, 0.9] })),
    T0(t, j, 0.03, 0.04),
    e > 0 &&
      p.add(
        a(
          l('hR|dsMirrors|' + t.tw, () => {
            const f = new $();
            return m(
              [-0.9, -0.3, 0.3, 0.9, L]
                .slice(0, e === 2 ? 5 : 3)
                .map(
                  (R) => (
                    J0(f, R, 0.03, 1, 0.045),
                    f.updateMatrix(),
                    new z(0.045, 0.045, 0.012, 8).rotateX(L / 2).applyMatrix4(f.matrix)
                  ),
                ),
            );
          }),
          i.t(12093242),
          { outline: !1 },
        ),
      ));
  const o = [j, 15656140, e0, j, 15656140, e0, j, 15656140],
    g = [],
    y = e === 2 ? 8 : e ? 6 : 4;
  for (let f = 0; f < 2; f++) {
    const R = V(new W());
    (R.position.set(0, 0, 0), u.add(R), g.push(R));
    for (let Z = 0; Z < 3; Z++) {
      const Y = [];
      for (let x = 0; x < y; x++) {
        if (x % 3 !== Z) continue;
        const K = (f ? L / 2 : -L / 2) + ((x + 0.5) / y) * L,
          q = 0.33;
        Y.push(h(c0(0.05, 0.4, 0.012), [Math.sin(K) * q, -0.17, Math.cos(K) * q * 0.9], [0, K, 0]));
      }
      Y.length &&
        R.add(
          a(
            l(`hR|dsRib|${f}|${Z}|${y}`, () => m(Y)),
            i.t(o[Z]),
            { outline: !1 },
          ),
        );
    }
  }
  for (const f of [t.elR, t.elL])
    f.add(a(p0(0.105, 0.02, 5, 16, 6), i.t(j), { pos: [0, -0.135, 0], rot: [L / 2, 0, 0] }));
  const S = new W();
  (t.handL.add(S), (t.weaponL = S));
  const X = new W();
  (X.position.set(0.02, 0.05, 0.08),
    S.add(X),
    X.add(
      a(
        l('hR|drum', () => h(new z(0.25, 0.25, 0.06, b(20, 8, 12)), null, [L / 2, 0, 0])),
        i.t(n),
        { outline: T },
      ),
    ),
    X.add(
      a(
        l('hR|drumRim', () => h(h0(0.252, 0.026, 4, b(22, 9, 12)), null, null)),
        i.t(d),
        { outline: !1 },
      ),
    ),
    e > 0 &&
      X.add(
        a(
          l('hR|drumSun', () =>
            m([
              h(new M0(0.12, 0.018, 3, b(16, 6, 9)), [0, 0, 0.032]),
              h(new z(0.045, 0.045, 0.01, b(10, 5, 6)), [0, 0, 0.032], [L / 2, 0, 0]),
              ...(e === 2
                ? [0, 1, 2, 3, 4, 5, 6, 7].map((f) =>
                    h(
                      c0(0.02, 0.05, 0.008),
                      [Math.sin((f * L) / 4) * 0.175, Math.cos((f * L) / 4) * 0.175, 0.032],
                      [0, 0, (-f * L) / 4],
                    ),
                  )
                : []),
            ]),
          ),
          i.t(j),
          { outline: !1 },
        ),
      ));
  const E = new $();
  (X.add(E), (t.anchors.drum = E));
  const k = new W();
  (t.handR.add(k),
    (t.weaponR = k),
    k.add(
      a(
        l('hR|beater', () =>
          m([
            o0([0, -0.08, 0], [0, 0.14, 0.03], 0.018, 5, 0.016),
            o0([0, 0.14, 0.03], [0, 0.3, 0.1], 0.016, 5, 0.014),
          ]),
        ),
        i.t(ee),
        { outline: T },
      ),
    ),
    k.add(
      a(
        l('hR|beaterHead', () =>
          h(new Q(0.045, b(8, 5, 6), b(6, 3, 4)), [0, 0.32, 0.115], null, [1, 0.8, 1.2]),
        ),
        i.t(12093242),
        { outline: !1 },
      ),
    ));
  const H = V(new W());
  return (
    H.position.set(0, 0.34, 0.12),
    k.add(H),
    H.add(a(k0(0.04, e ? 7 : 5, e ? 2 : 1), z0(1.4, 2.4, 2.6), { outline: !1, cast: !1 })),
    (t.anchors.staffTip = H),
    (t.anchors.weaponTip = H),
    t.sec.push((f) => {
      const R = f.time + f.seed,
        Z = f.run,
        Y = Z0(f, ['cast', 'castUp'], 0.15, 0.9);
      (H.scale.setScalar(1 + 0.15 * Math.sin(R * 3.1) + 0.5 * Y),
        g[0].rotation.set(
          -0.04 - Z * 0.15 + Math.sin(R * 1.7) * 0.04,
          Math.sin(R * 1.1) * 0.08,
          Math.sin(R * 1.3) * 0.03,
        ),
        g[1].rotation.set(
          0.06 + Z * 0.5 + Math.sin(R * 1.9 + 1) * 0.05 + Math.sin(R * 12) * 0.06 * Z,
          Math.sin(R * 1.2 + 1) * 0.08,
          Math.sin(R * 1.5) * 0.04,
        ));
      const x = Z0(f, 'spin', 0.06, 0.92);
      x && ((g[0].rotation.x -= 0.5 * x), (g[1].rotation.x += 0.7 * x));
    }),
    g0(t, {
      styleObj: _t,
      radius: 0.45,
      holdR: !0,
      holdL: !0,
      runHz: 1.3,
      stride: 0.22,
      lean: 0.45,
      bob: 0.25,
      rest: A({
        SRX: -0.55,
        ERX: -1.2,
        SRZ: 0.25,
        WR: 0.6,
        SLX: -0.8,
        SLZ: 0,
        ELX: -1.25,
        WL: 0,
        TX: 0.06,
        HX: 0,
      }),
      postAct(f, R, Z) {
        if (f.act === 'cast') {
          const Y = Math.max(0, Math.sin(Z * i0 * 5));
          ((R[t0.SRX] += 0.45 * Y), (R[t0.WR] += 0.5 * Y));
        }
      },
      opts: r,
      key: 'hR_drumShaman',
    })
  );
}
const Gt = {
  steppeBlade: ke,
  horseArcher: Rt,
  torchRunner: Mt,
  warEagle: kt,
  sandStalker: Bt,
  grappler: Wt,
  ironRider: St,
  firePot: Yt,
  drumShaman: Ct,
};
function en(r, e = {}) {
  const c = Gt[r] || ke;
  return (Oe(e), c(e));
}
export { Jt as NOTES, $t as STYLE, Qt as WHO, en as make };
