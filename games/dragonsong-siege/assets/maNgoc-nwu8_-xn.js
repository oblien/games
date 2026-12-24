import { G as w, as as p0, D as u0, c as Q, d as _0 } from './three.module-DmVVhVvg.js';
import { K as O } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    begin: j0,
    buildBiped: z0,
    finish: g0,
    geo: U0,
    merged: S,
    xf: d,
    part: a,
    sph: B,
    cyl: F0,
    capsule: L0,
    boxG: b0,
    coneG: J0,
    coneAt: K,
    rodBetween: d0,
    ringG: f0,
    torusRaw: e0,
    gem: a0,
    sg: G,
    revolve: l0,
    quadG: M0,
    K: C,
    J: H,
    basicHDR: $0,
    outlineThin: m,
    outlineMed: Q0,
    headPt: Z0,
    torsoR: q0,
    torsoStripGeo: k0,
    hairCapGeo: T0,
    hairSheetGeo: tt,
    gourdGeo: nt,
    jianTasselGeo: et,
    hangDown: m0,
    wCloak: at,
    weaponPose: ot,
    smooth: $,
    blendKeys: st,
    CI: f,
    TORSO_SZ: j,
    HIT: it,
    DEAD: dt,
    JN_W: rt,
    JN_S: lt,
  } = O,
  M = Math.PI,
  C0 = M * 2,
  Yt = ['A', 'B', 'C'],
  Zt = 1,
  Kt = {
    A: {
      name: { en: 'The Serene Elder', vi: 'Đan Dương chân nhân' },
      pitch: {
        en: 'Mã Ngọc as the white-haired patriarch: a long snowy beard, a gold lotus crown on his topknot, a pale grey-blue robe with black borders and great sleeves. The horsetail whisk rests over his arm; his sword stays sheathed on his back until he draws it.',
        vi: 'Mã Ngọc là vị tổ sư tóc bạc: chòm râu dài trắng như tuyết, mũ liên hoa vàng trên búi tóc, đạo bào xanh xám nhạt viền đen với đôi tay áo rộng. Phất trần vắt trên cánh tay; trường kiếm nằm yên trong vỏ sau lưng cho tới lúc rút ra.',
      },
    },
    B: {
      name: { en: 'The Seven-Star Swordsman', vi: 'Thất Tinh kiếm sư' },
      pitch: {
        en: 'Mã Ngọc in his prime: a long black beard, a deep indigo robe over white, a tall topknot with a jade pin and two long white ribbons, and a sword set with the seven stars of the Northern Dipper. At rest he holds it reversed behind his arm; the whisk is tucked in his sash.',
        vi: 'Mã Ngọc thời sung sức: chòm râu đen dài, đạo bào chàm thẫm khoác ngoài áo trắng, búi tóc cao cài trâm ngọc với hai dải lụa trắng dài, thanh kiếm khảm bảy sao Bắc Đẩu. Lúc đứng yên ông cầm ngược kiếm sau cánh tay; phất trần giắt sau đai lưng.',
      },
    },
    C: {
      name: { en: 'The Wandering Priest', vi: 'Vân du đạo nhân' },
      pitch: {
        en: 'Mã Ngọc on the road: a broad woven hat hanging at his back, a patched grey travelling cloak over an undyed robe, a red gourd at his rope belt, wrapped shins and straw sandals, a short grey beard. His sword travels wrapped in indigo cloth across his back until he fights.',
        vi: 'Mã Ngọc trên đường vân du: chiếc nón tre rộng vành đeo sau lưng, áo choàng xám vá víu khoác ngoài đạo bào vải mộc, hồ lô đỏ bên dây lưng thừng, xà cạp quấn ống chân, dép cỏ, râu ngắn hoa râm. Thanh kiếm bọc vải chàm vắt chéo sau lưng, chỉ mở ra khi giao đấu.',
      },
    },
  },
  ct = 1.55,
  r0 = 1,
  i = (n, t) => U0('mn|' + n, t),
  ht = (n) => (n < 0 ? 0 : n > 1 ? 1 : n),
  ut = 4,
  c0 = 0.95,
  Lt = C({
    SRX: 0.32,
    SRZ: 0.3,
    ERX: -1.75,
    WR: 1.57,
    TY: -0.5,
    HY: 0.42,
    BY: -0.04,
    BX: -0.03,
    SLX: -0.8,
    SLZ: 0.12,
    ELX: -1.1,
    WL: 0.2,
    LRX: 0.25,
    LLX: -0.3,
    KR: 0.15,
    KL: 0.15,
  }),
  ft = C({
    SRX: -1.6,
    SRZ: 0,
    ERX: -0.03,
    WR: 1.52,
    TY: 0.42,
    HY: -0.38,
    HX: -0.04,
    BX: 0.16,
    BF: 0.22,
    BY: -0.1,
    SLX: 0.55,
    SLZ: 0.8,
    ELX: -0.3,
    WL: 0.15,
    LRX: -0.78,
    KR: 0.62,
    LLX: 0.55,
    KL: 0.12,
  }),
  pt = C({ WL: 0.3 }, rt),
  bt = C({ WL: 0.2 }, lt),
  wt = C({
    SRX: -1.25,
    SRZ: -0.2,
    ERX: -1.15,
    WR: 1.57,
    TY: 0.18,
    HY: -0.12,
    HX: 0.14,
    BY: -0.07,
    BX: 0.03,
    SLX: -1.25,
    SLZ: -0.42,
    ELX: -1,
    WL: 2.3,
    LRX: -0.22,
    LLX: -0.22,
    LRZ: 0.26,
    LLZ: 0.26,
    KR: 0.34,
    KL: 0.34,
  }),
  G0 = C({
    SRX: -3.02,
    SRZ: 0.1,
    ERX: -0.05,
    WR: 0,
    SLX: -0.95,
    SLZ: -0.25,
    ELX: -1.75,
    WL: 0.45,
    HX: -0.42,
    BX: -0.1,
    TX: -0.06,
    BY: 0.03,
    LRZ: 0.07,
    LLZ: 0.07,
    TY: 0.05,
  }),
  Rt = C({ LRX: -1.2, KR: 1.75, LLX: 0.06, KL: 0.05, BY: 0.07, LLZ: 0.02, HX: -0.5 }, G0),
  St = C({
    SRX: -1.35,
    SRZ: 1.25,
    ERX: -0.05,
    WR: 1.57,
    SLX: -1.2,
    SLZ: 1.35,
    ELX: -0.1,
    WL: 1.57,
    BX: 0.08,
    LRZ: 0.16,
    LLZ: 0.16,
    KR: 0.28,
    KL: 0.28,
    BY: -0.05,
    HY: 0,
    TY: 0,
  }),
  Xt = C({
    BX: 0.55,
    BY: -0.2,
    BF: 0.32,
    HX: -0.52,
    TX: 0.12,
    TY: 0.22,
    HY: -0.2,
    SRX: -2.25,
    SRZ: 0.05,
    ERX: -0.02,
    WR: 0.92,
    SLX: 1,
    SLZ: 0.45,
    ELX: -0.1,
    WL: -1.2,
    LRX: -1.3,
    KR: 1.15,
    LLX: 0.88,
    KL: 0.05,
  }),
  E0 = {
    atk: [Lt, ft],
    atk2: [pt, bt],
    cast: wt,
    castUp: [G0, Rt],
    spin: St,
    dash: Xt,
    hit: C({ WR: 1.25, WL: 0.6 }, it),
  },
  H0 = C({ WR: 1.4, WL: 0.7 }, dt);
function W0(n) {
  const t = C({
    BX: 0,
    BY: 0,
    BYAW: 0,
    TX: 0,
    TY: 0,
    HX: 0,
    HY: 0,
    LRX: 0,
    KR: 0,
    LLX: 0,
    KL: 0,
    LRZ: 0,
    LLZ: 0,
    SRX: 0,
    SRZ: 0,
    ERX: 0,
    WR: 0,
    SLX: 0,
    SLZ: 0,
    ELX: 0,
    WL: 0,
  });
  return (r, c) => {
    if (r.run < 0.002) return;
    const e = Math.sin(r.runPh),
      s = Math.sign(e) * Math.sqrt(Math.abs(e));
    ((t[f.BX] = 0.04),
      (t[f.BY] = 0.02 + 0.05 * Math.abs(s)),
      (t[f.BYAW] = 0.07 * s),
      (t[f.TX] = 0.13),
      (t[f.TY] = -0.12 * s),
      (t[f.HX] = -0.13),
      (t[f.HY] = 0.1 * s),
      (t[f.LRX] = -0.28 - 0.78 * s),
      (t[f.KR] = 0.28 + 1.05 * Math.max(0, s)),
      (t[f.LLX] = -0.28 + 0.78 * s),
      (t[f.KL] = 0.28 + 1.05 * Math.max(0, -s)),
      (t[f.LRZ] = 0.06),
      (t[f.LLZ] = 0.06),
      (t[f.SRX] = 0.82 + 0.06 * s),
      (t[f.SRZ] = 0.32),
      (t[f.ERX] = -0.15),
      (t[f.WR] = -2.2),
      n
        ? ((t[f.SLX] = -1.95 + 0.05 * s), (t[f.SLZ] = 0.08), (t[f.ELX] = -0.1), (t[f.WL] = -0.2))
        : ((t[f.SLX] = 0.72 - 0.06 * s), (t[f.SLZ] = 0.55), (t[f.ELX] = -0.25), (t[f.WL] = -1.8)),
      st(c, t, t, 0, r.run));
  };
}
function B0(n, t, r) {
  if (n.act === 'cast') {
    const c = $(0.18, 0.8, r),
      e = $(0, 0.12, r) * (1 - $(0.93, 1, r));
    ((t[f.SLZ] += 0.55 * c * e), (t[f.ELX] += 0.55 * c * e), (t[f.SLX] += 0.12 * c * e));
  }
}
function xt(n, t, r, c) {
  const { M: e, torso: s } = n;
  (s.add(
    a(f0(0.148, 0.032, 6, 20, 8), e.t(t), {
      pos: [0, 0.448, 0],
      rot: [M / 2 + 0.25, 0, 0],
      scale: [1, 0.92, 1],
    }),
  ),
    s.add(
      a(
        k0(
          'mnLapel',
          r0,
          [
            [
              [0.95, 0.468],
              [0.35, 0.41],
              [-0.15, 0.33],
              [-0.55, 0.24],
              [-0.85, 0.15],
              [-0.95, 0.04],
            ],
            [
              [-0.95, 0.468],
              [-0.42, 0.405],
              [-0.14, 0.35],
            ],
          ],
          c,
        ),
        e.t(r),
        { outline: !1 },
      ),
    ));
}
function mt(n, t, r) {
  const { M: c, rig: e, torso: s } = n,
    o = O.LV;
  e.add(
    a(f0(0.447, 0.026, 5, 32, 12), c.t(t), {
      pos: [0, -0.302, 0],
      rot: [M / 2, 0, 0],
      scale: [1, j, 1],
      outline: !1,
    }),
  );
  const u = -0.95,
    h = [Math.sin(u) * 0.29, 0.03, Math.cos(u) * 0.29 * j],
    L = [Math.sin(u) * 0.458, -0.3, Math.cos(u) * 0.458 * j];
  (e.add(
    a(
      i('frontEdge', () => d0(L, h, 0.022, o ? 5 : 4)),
      c.t(t),
      { outline: !1 },
    ),
  ),
    s.add(
      a(f0(0.29 * r0 + 0.014, 0.045, 5, 26, 10), c.t(r), {
        pos: [0, 0.025, 0],
        rot: [M / 2, 0, 0],
        scale: [1, j, 1],
      }),
    ));
}
function O0(n, t, r, c, e = 0.3, s = 0.065) {
  const o = [];
  for (const [u, h] of [
    [0, 1],
    [0.045, 0.78],
  ]) {
    const L = H(new w());
    (L.position.set(r + u, 0, c),
      n.torso.add(L),
      L.add(
        a(O.LV ? b0(s, e * h, 0.018) : M0(s, e * h), n.M.t(t, O.LV ? void 0 : { side: u0 }), {
          outline: m,
          pos: [0, (-e * h) / 2, 0],
        }),
      ),
      o.push(L));
  }
  return o;
}
function gt(n, t, r) {
  const { M: c } = n,
    e = O.LV,
    s = [];
  for (const [o, u] of [
    [n.elR, -1],
    [n.elL, 1],
  ]) {
    (o.add(
      a(
        i('sleeveBell', () => d(new Q(0.082, 0.158, 0.215, G(16, 6, 10), 1, !0), [0, -0.095, 0])),
        c.t(t, { side: u0 }),
        { outline: m },
      ),
    ),
      o.add(
        a(
          i('sleeveCuff', () => d(e0(0.152, 0.017, 3, 18, 8), [0, -0.196, 0], [M / 2, 0, 0])),
          c.t(r),
          { outline: !1 },
        ),
      ));
    const h = H(new w());
    (h.position.set(0, -0.03, -0.02),
      o.add(h),
      h.add(
        a(
          i('sleevePouch', () =>
            d(e ? B(1, 14, 10) : a0(1, 6, 2), [0, -0.15, -0.03], null, [0.1, 0.2, 0.17]),
          ),
          c.t(t),
          { outline: m },
        ),
      ),
      s.push([h, u]));
  }
  return s;
}
function K0(n, t, r) {
  O.LV &&
    t.add(
      a(
        i('finger', () =>
          S([d(L0(0.018, 0.06, 6), [-0.013, -0.085, 0.012]), d(L0(0.018, 0.055, 6), [0.015, -0.08, 0.012])]),
        ),
        n.M.t(r),
        { outline: !1 },
      ),
    );
}
function Mt() {
  return i('blade', () => {
    const n = l0(
      [
        [0.04, 0.1],
        [0.036, c0 - 0.13],
        [0, c0],
      ],
      4,
    ).toNonIndexed();
    return (n.scale(0.3, 1, 1), n.computeVertexNormals(), n);
  });
}
function kt() {
  return i('fittings', () =>
    S([
      d(b0(0.055, 0.036, 0.17), [0, 0.09, 0]),
      O.LV ? d(B(0.034, 10, 8), [0, -0.105, 0]) : d(a0(0.036, 5, 1), [0, -0.105, 0]),
      ...(O.LV ? [d(J0(0.034, 0.05, 6), [0, 0.125, 0], null, [1, 1, 0.5])] : []),
    ]),
  );
}
function h0(n, t, r) {
  const { M: c } = n,
    e = O.LV;
  if (
    (t.add(
      a(
        i('grip', () => d(new Q(0.023, 0.025, 0.17, G(7, 5, 6)), [0, -0.005, 0])),
        c.t(r.grip),
      ),
    ),
    t.add(a(kt(), c.t(r.fit), { outline: e ? m : !1 })),
    !r.noBlade && (t.add(a(Mt(), c.t(r.blade), { outline: m })), r.stars && e))
  ) {
    const o = [
      [0.22, 0.012],
      [0.3, -0.014],
      [0.385, -0.01],
      [0.455, 0.013],
      [0.56, 0.004],
      [0.66, -0.006],
      [0.76, 0.008],
    ];
    t.add(
      a(
        i('stars', () =>
          S(
            [1, -1].flatMap((u) =>
              o.map(([h, L]) =>
                d(a0(0.016, e === 2 ? 6 : 4, 1), [u * 0.0115, h, L], [0, 0, M / 2], [0.45, 1, 1]),
              ),
            ),
          ),
        ),
        $0(1.7, 1.45, 0.85),
        { outline: !1, cast: !1 },
      ),
    );
  }
  if (r.tassel === void 0 || !e) return null;
  const s = H(new w());
  return (s.position.set(0, -0.125, 0), t.add(s), s.add(a(et(), c.t(r.tassel))), s);
}
function y0(n, t, r, c, e) {
  const { M: s } = n,
    o = O.LV;
  (t.add(
    a(
      i('whiskHandle', () =>
        S([
          d0([0, -0.09, 0], [0, 0.2, 0], 0.018, G(6, 4, 5)),
          d(o ? B(0.03, 8, 6) : a0(0.032, 5, 1), [0, -0.1, 0]),
        ]),
      ),
      s.t(r),
      { outline: m },
    ),
  ),
    t.add(
      a(
        i('whiskFerrule', () => d(new Q(0.034, 0.024, 0.055, G(8, 5, 6)), [0, 0.2, 0])),
        s.t(e),
        { outline: !1 },
      ),
    ));
  const u = H(new w());
  (u.position.set(0, 0.225, 0),
    t.add(u),
    u.add(
      a(
        i('whiskHair1', () =>
          l0(
            o === 2
              ? [
                  [0.058, -0.26],
                  [0.072, -0.16],
                  [0.064, -0.07],
                  [0.042, -0.012],
                  [0, 0.014],
                ]
              : [
                  [0.06, -0.26],
                  [0.072, -0.12],
                  [0.042, -0.012],
                  [0, 0.014],
                ],
            G(10, 5, 7),
          ),
        ),
        s.t(c),
        { outline: m },
      ),
    ));
  const h = H(new w());
  if (
    (h.position.set(0, -0.24, 0),
    u.add(h),
    h.add(
      a(
        i('whiskHair2', () =>
          l0(
            o === 2
              ? [
                  [0, -0.3],
                  [0.026, -0.26],
                  [0.046, -0.17],
                  [0.06, -0.07],
                  [0.06, 0],
                ]
              : [
                  [0, -0.3],
                  [0.04, -0.19],
                  [0.06, -0.04],
                  [0.06, 0],
                ],
            G(10, 5, 7),
          ),
        ),
        s.t(c),
        { outline: m },
      ),
    ),
    o)
  ) {
    const g = o === 2 ? 7 : 4;
    h.add(
      a(
        i('whiskStrands', () =>
          S(
            Array.from({ length: g }, (E, R) => {
              const p = (R / g) * C0 + 0.3,
                b = 0.8 + (0.4 * ((R * 5) % 3)) / 2;
              return K(
                [Math.sin(p) * 0.03, -0.2, Math.cos(p) * 0.03],
                [Math.sin(p) * 0.22, -1, Math.cos(p) * 0.22],
                0.15 * b,
                0.017,
                4,
              );
            }),
          ),
        ),
        s.t(c),
        { outline: !1 },
      ),
    );
  }
  const L = new p0();
  return (L.position.set(0, -0.32, 0), h.add(L), { hair1: u, hair2: h, end: L });
}
function v0(n) {
  const t = z0({
    scale: ct,
    tw: r0,
    top: n.robe,
    skirt: { color: n.skirt ?? n.robe, bot: 0.45, len: 0.37, jag: 0 },
    legs: { thigh: n.pants, shin: n.shin, foot: n.shoe, sole: n.sole },
    arms: { upper: n.robe, shoulder: n.robe, forearm: n.robe, hand: n.skin },
    face: n.face,
  });
  return (
    xt(t, n.inner, n.border, n.lapelW ?? 0.07),
    mt(t, n.border, n.sash),
    (t.pouches = gt(t, n.sleeve ?? n.robe, n.cuff ?? n.border)),
    (t.handR.position.y = t.handL.position.y = -0.19),
    K0(t, t.handR, n.skin),
    K0(t, t.handL, n.skin),
    t
  );
}
function D0(n, t, r) {
  const { M: c, rig: e } = n,
    s = O.LV,
    o = 1.7,
    u = G(10, 4, 6),
    h = (g, E, R) =>
      i(`flap|${g}|${E}|${R}`, () => {
        const p = l0(
          s === 2
            ? [
                [E, -R],
                [(g + E) / 2, -R / 2],
                [g, 0],
              ]
            : [
                [E, -R],
                [g, 0],
              ],
          u,
          M - o / 2,
          o,
        );
        return (p.scale(1, 1, j).translate(0, 0, g * j), p.computeVertexNormals(), p);
      }),
    L = H(new w());
  return (
    L.position.set(0, 0, -0.3 * j),
    e.add(L),
    L.add(a(h(0.3, 0.47, 0.33), c.t(t, { side: u0 }), { outline: m })),
    s &&
      L.add(
        a(
          i('flapHem', () =>
            d(
              l0(
                [
                  [0.468, -0.335],
                  [0.475, -0.315],
                  [0.468, -0.295],
                ],
                u,
                M - o / 2 - 0.02,
                o + 0.04,
              )
                .scale(1, 1, j)
                .translate(0, 0, 0.3 * j),
              null,
            ),
          ),
          c.t(r),
          { outline: !1 },
        ),
      ),
    L
  );
}
function A0(n, t) {
  const r = n.root,
    c = { hold: 0 };
  ((n.preBake = () => {
    t.swordHand.scale.setScalar(1);
    for (const e of t.rest) e.scale.setScalar(1);
  }),
    n.sec.push((e, s) => {
      const o = e.time + e.seed,
        u = e.run,
        h = e.P,
        L = e.act ? e.actT / e.actDur : 0,
        g = e.act === 'spin' ? $(0, 0.08, L) * (1 - $(0.9, 1, L)) : 0,
        E = e.act === 'dash' ? $(0, 0.12, L) * (1 - $(0.85, 1, L)) : 0,
        R = Math.max(u, E, g);
      (e.act && e.act !== 'hit') || u > 0.3 ? (c.hold = ut) : (c.hold -= s);
      const p = c.hold > 0 && !e.dead;
      t.swordHand.scale.setScalar(p ? 1 : 0);
      for (const b of t.rest) b.scale.setScalar(p ? 0 : 1);
      if (e.act === 'cast') {
        const b = $(0, 0.14, L) * (1 - $(0.9, 1, L)),
          l = -h[f.SRZ] * ht(-h[f.SRX] / 1.57);
        ot(n.weaponR, n.shR, n.elR, h[f.WR], l + (1.5 - l) * b);
      }
      for (const [b, l] of t.pouches)
        m0(
          b,
          n.spinG,
          1,
          0.08 + R * 1.05 + Math.sin(o * 1.6 + l) * 0.04 + Math.sin(o * 9.3 + l) * 0.09 * R - h[f.BX] * 0.2,
          l * (0.07 + g * 1.25) + Math.sin(o * 1.2 + l) * 0.03,
        );
      if (
        (t.flap &&
          t.flap.rotation.set(
            0.02 +
              u * 0.95 +
              E * 0.85 +
              g * 0.55 +
              Math.sin(o * 1.5) * 0.02 +
              Math.sin(o * 8.1) * 0.08 * R +
              Math.max(0, -h[f.LLX], -h[f.LRX]) * 0.25,
            0,
            Math.sin(o * 1.1) * 0.02,
          ),
        t.tails &&
          t.tails.forEach((b, l) => {
            ((b.rotation.x =
              0.06 + R * 1 + Math.sin(o * 2.1 + l) * 0.06 + Math.sin(o * 11 + l) * 0.12 * R - h[f.BX] * 0.4),
              (b.rotation.z = Math.sin(o * 1.6 + l * 0.7) * 0.06 + g * 0.9 * (t.tailSide ?? 1)));
          }),
        t.beard &&
          ((t.beard.rotation.x = Math.sin(o * 1.3 + 0.6) * 0.045 + u * 0.25 + E * 0.3),
          (t.beard.rotation.z = Math.sin(o * 0.9) * 0.035 + g * 0.25)),
        t.backHair &&
          ((t.backHair.rotation.x = 0.08 + R * 0.7 + Math.sin(o * 1.8) * 0.04 + Math.sin(o * 10) * 0.06 * R),
          (t.backHair.rotation.z = Math.sin(o * 1.1) * 0.05)),
        t.ribbons)
      )
        for (const [b, l, X, D] of t.ribbons)
          b.rotation.set(
            X +
              (R * 0.7 + Math.sin(o * 2.3 + l) * 0.1 + Math.sin(o * 12 + l) * 0.14 * R) * D -
              h[f.BX] * 0.3 * D,
            0,
            Math.sin(o * 1.7 + l) * 0.07 + g * 0.6 * (l > 1 ? 1 : -1),
          );
      if (t.whisk) {
        const { hair1: b, hair2: l } = t.whisk;
        (m0(
          b,
          n.spinG,
          0.92,
          0.05 + R * 1 + Math.sin(o * 1.4) * 0.05 + Math.sin(o * 10.3) * 0.08 * R,
          (t.whiskOut ?? 0.08) + g * 1.2,
        ),
          (l.rotation.x = Math.sin(o * 1.4 - 0.8) * 0.08 + R * 0.25 + Math.sin(o * 11 - 1) * 0.12 * R),
          (l.rotation.z = Math.sin(o * 1.1) * 0.05));
      }
      for (const b of t.tassels)
        b && m0(b, r, 1, u * 0.7 + Math.sin(o * 2.4) * 0.15, Math.sin(o * 1.9) * 0.18);
      t.extra && t.extra(e, o, R, g, E);
    }));
}
function Tt(n) {
  const t = O.LV,
    r = 12175576,
    c = 1842983,
    e = 16250351,
    s = 15855852,
    o = 15780518,
    u = 2898526,
    h = 15122005,
    L = 3972218,
    g = 2566965,
    E = 13620702,
    R = 15133680,
    p = 7843552,
    b = 5978918,
    l = v0({
      robe: r,
      border: c,
      inner: e,
      sash: u,
      pants: e,
      shin: e,
      shoe: c,
      sole: e,
      skin: o,
      face: {
        skin: o,
        eyeColor: 2759702,
        eyeW: 0.066,
        eyeH: 0.05,
        eyeY: -0.055,
        eyeX: 0.155,
        brow: { color: s, angle: -0.3, r: 0.027, len: 0.11, dy: 0.03, dx: 0.01 },
        mouth: 'none',
      },
    }),
    { M: X, torso: D, head: v, rig: o0 } = l;
  (v.add(a(T0(0.55, 0.448, 0.5), X.t(s), { outline: m })),
    v.add(
      a(
        i('aBun', () => S([d(B(0.135, 14, 10), [0, 0.42, -0.06], null, [1, 0.85, 1])])),
        X.t(s),
        { outline: m },
      ),
    ),
    v.add(
      a(
        i('aLotus', () => {
          const Y = t === 2 ? 7 : t ? 5 : 4,
            W = [d(new Q(0.105, 0.085, 0.05, G(12, 5, 8)), [0, 0.5, -0.06])];
          for (let T = 0; T < Y; T++) {
            const F = (T / Y) * C0;
            W.push(
              d(
                t ? B(1, 8, 6) : a0(1, 4, 1),
                [Math.sin(F) * 0.075, 0.56, -0.06 + Math.cos(F) * 0.075],
                [0.45 * Math.cos(F), F, 0],
                [0.04, 0.08, 0.022],
              ),
            );
          }
          return S(W);
        }),
        X.t(h),
        { outline: m },
      ),
    ),
    v.add(
      a(
        i('aPin', () =>
          S([
            d0([-0.19, 0.53, -0.05], [0.19, 0.545, -0.07], 0.014, 5),
            ...(t ? [d(B(0.024, 8, 6), [-0.19, 0.53, -0.05]), d(B(0.024, 8, 6), [0.19, 0.545, -0.07])] : []),
          ]),
        ),
        X.t(L),
        { outline: !1 },
      ),
    ));
  const z = H(new w());
  (z.position.set(0, 0.04, -0.3),
    v.add(z),
    z.add(a(tt('mnA', 0.42, 0.15, 0.08, 0.45), X.t(s), { outline: m })),
    v.add(
      a(
        i('aBrowTufts', () =>
          S([
            K(Z0(-0.25, 0.07, -0.01), [-0.6, -1, 0.45], 0.11, 0.03, 5),
            K(Z0(0.25, 0.07, -0.01), [0.6, -1, 0.45], 0.11, 0.03, 5),
          ]),
        ),
        X.t(s),
        { outline: !1 },
      ),
    ),
    v.add(
      a(
        i('aStache', () =>
          S([
            K([-0.01, -0.135, 0.39], [-1, -1.15, 0.25], 0.24, 0.045, 7),
            K([0.01, -0.135, 0.39], [1, -1.15, 0.25], 0.24, 0.045, 7),
          ]),
        ),
        X.t(s),
        { outline: m },
      ),
    ));
  const P = H(new w());
  (P.position.set(0, -0.21, 0.27),
    v.add(P),
    P.add(
      a(
        i('aBeard', () =>
          S([
            K([0, 0.04, 0], [0, -1, 0.2], 0.62, 0.165, 10),
            d(B(0.17, 14, 10), [0, 0.02, -0.03], null, [1.2, 0.72, 0.75]),
          ]),
        ),
        X.t(s),
        { outline: m },
      ),
    ));
  const s0 = O0(l, u, 0.17, 0.2, 0.28),
    V = H(new w());
  (V.position.set(-0.2, -0, 0.17),
    D.add(V),
    V.add(
      a(
        i('aPendCord', () => d0([0, 0, 0], [0, -0.1, 0], 0.008, 4)),
        X.t(u),
        { outline: !1 },
      ),
    ),
    V.add(
      a(
        i('aPend', () => d(F0(0.045, 0.045, 0.018, 12), [0, -0.13, 0], [M / 2, 0, 0])),
        X.t(L),
        { outline: m },
      ),
    ),
    t &&
      V.add(
        a(
          i('aPendTas', () => K([0, -0.17, 0], [0, -1, 0], 0.1, 0.022, 6)),
          X.t(p),
          { outline: !1 },
        ),
      ));
  const q = D0(l, r, c);
  D.add(
    a(
      k0(
        'aBaldric',
        r0,
        [
          [
            [-2.2, 0.42],
            [-1.6, 0.46],
            [-1, 0.45],
            [-0.5, 0.33],
            [0.1, 0.2],
            [0.7, 0.09],
            [1.25, 0],
          ],
        ],
        0.045,
      ),
      X.t(g),
      { outline: !1 },
    ),
  );
  const _ = new w();
  (_.position.set(-0.29, 0.47, -0.29),
    _.rotation.set(0.08, 0, 0.62),
    D.add(_),
    _.add(
      a(
        i('aScabbard', () => d(new Q(0.04, 0.032, 0.86, G(8, 4, 6)), [0, -0.43, 0], null, [1, 1, 0.55])),
        X.t(g),
        { outline: m },
      ),
    ),
    _.add(
      a(
        i('aScabFit', () =>
          S([
            d(new Q(0.046, 0.046, 0.05, G(8, 4, 6)), [0, -0.025, 0], null, [1, 1, 0.6]),
            d(new Q(0.04, 0.026, 0.07, G(8, 4, 6)), [0, -0.83, 0], null, [1, 1, 0.6]),
          ]),
        ),
        X.t(E),
        { outline: !1 },
      ),
    ));
  const I = H(new w());
  (I.position.set(0, 0.11, 0), _.add(I));
  const t0 = h0(l, I, { grip: u, fit: E, tassel: p, noBlade: !0 }),
    k = new w();
  (l.handR.add(k), (l.weaponR = k));
  const x = H(new w());
  k.add(x);
  const U = h0(l, x, { blade: R, grip: u, fit: E, tassel: p }),
    y = new p0();
  (y.position.set(0, c0, 0), k.add(y));
  const i0 = new w();
  (l.handL.add(i0), (l.weaponL = i0));
  const N = new w();
  ((N.rotation.z = -0.55), i0.add(N));
  const A = y0(l, N, b, e, h);
  return (
    (l.anchors.weaponTip = y),
    (l.anchors.whisk = A.end),
    A0(l, {
      swordHand: x,
      rest: [I],
      pouches: l.pouches,
      flap: q,
      tails: s0,
      beard: P,
      backHair: z,
      whisk: A,
      tassels: [t0, U],
      extra: (Y, W) => {
        ((V.rotation.x = Math.sin(W * 1.7) * 0.08 + Y.run * 0.6), (V.rotation.z = Math.sin(W * 1.3) * 0.06));
      },
    }),
    g0(l, {
      styleObj: E0,
      radius: 0.75,
      holdR: !0,
      holdL: !0,
      nod: !0,
      runHz: 0.8,
      stride: 0,
      lean: 0,
      bob: 0,
      deadKeys: H0,
      rest: C({
        SRX: -0.12,
        SRZ: 0.14,
        ERX: -0.5,
        WR: 1.6,
        SLX: -0.38,
        SLZ: 0.08,
        ELX: -1.85,
        WL: 0.1,
        HX: 0.03,
        BX: 0,
      }),
      preAct: W0(!1),
      postAct: B0,
      opts: n,
      key: 'maNgocA',
    })
  );
}
function Et(n) {
  const t = O.LV,
    r = 2896760,
    c = 2238566,
    e = 16118766,
    s = 13883875,
    o = 1446938,
    u = 15647386,
    h = 4179866,
    L = 15265266,
    g = 1842214,
    E = 15913594,
    R = 2958882,
    p = v0({
      robe: r,
      skirt: r,
      border: e,
      inner: e,
      sash: e,
      cuff: e,
      pants: e,
      shin: e,
      shoe: 1513245,
      sole: e,
      skin: u,
      lapelW: 0.075,
      face: {
        skin: u,
        eyeColor: 1971214,
        iris: 5913120,
        eyeW: 0.06,
        eyeH: 0.082,
        eyeX: 0.155,
        eyeY: -0.035,
        brow: { color: o, angle: 0.24, r: 0.022, len: 0.1, dy: 0.035 },
        mouth: 'flat',
        mouthY: -0.23,
        mouthColor: 6957602,
      },
    }),
    { M: b, torso: l, head: X } = p;
  (X.add(a(T0(0.42, 0.448, 0.52), b.t(o), { outline: m })),
    X.add(
      a(
        i('bKnot', () =>
          S([
            d(new Q(0.088, 0.11, 0.2, G(12, 6, 8)), [0, 0.49, -0.06], [-0.12, 0, 0]),
            d(B(0.088, 12, 8), [0, 0.59, -0.072], null, [1, 0.6, 1]),
          ]),
        ),
        b.t(o),
        { outline: m },
      ),
    ),
    X.add(
      a(
        i('bCrown', () =>
          S([d(new Q(0.12, 0.115, 0.1, G(12, 6, 8), 1, !1), [0, 0.46, -0.055], [-0.12, 0, 0], [1, 1, 0.85])]),
        ),
        b.t(2302764),
        { outline: m },
      ),
    ),
    X.add(
      a(
        i('bPin', () =>
          S([
            d0([-0.22, 0.5, -0.045], [0.22, 0.52, -0.07], 0.016, 5),
            ...(t ? [d(B(0.028, 8, 6), [-0.22, 0.5, -0.045]), d(B(0.028, 8, 6), [0.22, 0.52, -0.07])] : []),
          ]),
        ),
        b.t(h),
        { outline: !1 },
      ),
    ));
  const D = [],
    v = (N, A, Y, W) => {
      const T = H(new w());
      return (
        T.position.set(A[0], A[1], A[2]),
        N.add(T),
        T.add(
          a(t ? b0(0.05, Y, 0.014) : M0(0.05, Y), b.t(e, t ? void 0 : { side: u0 }), {
            outline: m,
            pos: [0, -Y / 2, 0],
          }),
        ),
        T
      );
    },
    o0 = v(X, [-0.045, 0.47, -0.2], 0.3),
    z = v(X, [0.045, 0.47, -0.2], 0.27);
  (D.push([o0, 0, 0.95, 1], [z, 2, 0.9, 1]),
    t && D.push([v(o0, [0, -0.29, 0], 0.26), 0.9, -0.55, 0.6], [v(z, [0, -0.26, 0], 0.24), 2.9, -0.5, 0.6]),
    X.add(
      a(
        i('bStache', () =>
          S([
            K([-0.01, -0.13, 0.395], [-1, -1.3, 0.2], 0.2, 0.026, 6),
            K([0.01, -0.13, 0.395], [1, -1.3, 0.2], 0.2, 0.026, 6),
          ]),
        ),
        b.t(o),
        { outline: !1 },
      ),
    ));
  const P = H(new w());
  (P.position.set(0, -0.33, 0.2),
    X.add(P),
    P.add(
      a(
        i('bBeard', () =>
          S([
            d(t ? B(1, 12, 9) : a0(1, 6, 2), [0, -0.16, 0.03], [0.2, 0, 0], [0.055, 0.21, 0.045]),
            K([0, -0.34, 0.07], [0, -1, 0.25], 0.1, 0.03, 6),
          ]),
        ),
        b.t(o),
        { outline: m },
      ),
    ));
  const s0 = O0(p, e, -0.06, -0.25, 0.34, 0.07);
  if (
    (l.add(
      a(
        i('bKnot2', () => d(B(0.06, 10, 8), [0, 0.03, -0.255], null, [1.3, 0.9, 0.7])),
        b.t(e),
        { outline: m },
      ),
    ),
    t)
  ) {
    const N = [
      [0.12, 0.13],
      [0.03, 0.15],
      [-0.03, 0.22],
      [0.06, 0.25],
      [-0.09, 0.3],
      [-0.14, 0.36],
      [-0.12, 0.42],
    ];
    l.add(
      a(
        i('bDipper', () =>
          S(
            N.map(([A, Y]) => {
              const W = q0(Y, r0) + 0.006,
                T = M + A / W;
              return d(
                S([
                  d(a0(0.03, 4, 1), null, [0, 0, 0], [1, 1, 0.3]),
                  d(a0(0.03, 4, 1), null, [0, 0, M / 4], [0.55, 0.55, 0.3]),
                ]),
                [Math.sin(T) * W, Y, Math.cos(T) * W * j],
                [0, T, 0],
              );
            }),
          ),
        ),
        b.t(E),
        { outline: !1 },
      ),
    );
  }
  const V = D0(p, c, e),
    q = new w();
  (q.position.set(0.14, 0.02, -0.27), q.rotation.set(-0.28, 0, -0.42), l.add(q));
  const _ = y0(p, q, R, e, s),
    I = new w();
  (p.handR.add(I), (p.weaponR = I));
  const t0 = H(new w());
  I.add(t0);
  const k = h0(p, t0, { blade: L, grip: g, fit: s, tassel: E, stars: !0 }),
    x = new p0();
  (x.position.set(0, c0, 0), I.add(x));
  const U = new w();
  (p.handL.add(U), (p.weaponL = U));
  const y = H(new w());
  (y.rotation.set(0, 0, -0.1), y.position.set(0.02, 0, -0.03), U.add(y));
  const i0 = h0(p, y, { blade: L, grip: g, fit: s, tassel: E, stars: !0 });
  return (
    (p.anchors.weaponTip = x),
    (p.anchors.whisk = _.end),
    A0(p, {
      swordHand: t0,
      rest: [y],
      pouches: p.pouches,
      flap: V,
      tails: s0,
      tailSide: 1,
      beard: P,
      ribbons: D,
      whisk: _,
      whiskOut: 0,
      tassels: [k, i0],
    }),
    g0(p, {
      styleObj: E0,
      radius: 0.75,
      holdR: !0,
      holdL: !0,
      runHz: 0.8,
      stride: 0,
      lean: 0,
      bob: 0,
      deadKeys: H0,
      rest: C({
        SRX: -0.38,
        SRZ: 0,
        ERX: -2.1,
        WR: 1.6,
        SLX: 0.02,
        SLZ: 0.16,
        ELX: -0.3,
        WL: -0.42,
        HX: -0.02,
        TY: -0.05,
      }),
      preAct: W0(!0),
      postAct: B0,
      opts: n,
      key: 'maNgocB',
    })
  );
}
function Ht(n) {
  const t = O.LV,
    r = 15196886,
    c = 4936284,
    e = 7042433,
    s = 5067870,
    o = 4018046,
    u = 9198140,
    h = 3881014,
    L = 10262932,
    g = 15054224,
    E = 12559212,
    R = 10570026,
    p = 12595243,
    b = 11110982,
    l = 3090981,
    X = 5917228,
    D = 5001819,
    v = 15723491,
    o0 = 10126160,
    z = 3095398,
    P = 13482382,
    s0 = 8093832,
    V = 2827810,
    q = 10238511,
    _ = 14936043,
    I = 16118766,
    t0 = 5914672,
    k = v0({
      robe: r,
      border: c,
      inner: I,
      sash: E,
      pants: r,
      shin: D,
      shoe: v,
      sole: o0,
      skin: g,
      lapelW: 0.065,
      face: {
        skin: g,
        eyeColor: 2365456,
        iris: 6965802,
        eyeW: 0.062,
        eyeH: 0.074,
        eyeX: 0.155,
        eyeY: -0.04,
        brow: { color: L, angle: 0, r: 0.025, len: 0.1, dy: 0.035 },
        mouth: 'smile',
        mouthColor: 6958114,
        mouthY: -0.19,
      },
    }),
    { M: x, torso: U, head: y, rig: i0 } = k;
  (y.add(a(T0(0.5, 0.448, 0.5), x.t(h), { outline: m })),
    y.add(
      a(
        i('cBun', () => d(B(0.11, 12, 9), [0, 0.43, -0.07], null, [1, 0.85, 1])),
        x.t(h),
        { outline: m },
      ),
    ),
    t &&
      y.add(
        a(
          i('cTemples', () =>
            S([-1, 1].map((Z) => d(B(0.07, 8, 6), [Z * 0.36, 0.1, 0.06], null, [0.5, 1, 0.8]))),
          ),
          x.t(L),
          { outline: !1 },
        ),
      ),
    y.add(
      a(
        i('cPin', () => d0([-0.17, 0.44, -0.04], [0.17, 0.47, -0.1], 0.013, 5)),
        x.t(t0),
        { outline: !1 },
      ),
    ),
    y.add(
      a(
        i('cStache', () =>
          S([
            K([-0.01, -0.14, 0.39], [-1, -0.75, 0.15], 0.13, 0.035, 6),
            K([0.01, -0.14, 0.39], [1, -0.75, 0.15], 0.13, 0.035, 6),
          ]),
        ),
        x.t(L),
        { outline: !1 },
      ),
    ));
  const N = H(new w());
  (N.position.set(0, -0.27, 0.27),
    y.add(N),
    N.add(
      a(
        i('cBeard', () =>
          S([
            d(B(1, 12, 9), [0, -0.03, 0], [0.3, 0, 0], [0.16, 0.12, 0.1]),
            K([0, -0.08, 0.03], [0, -1, 0.4], 0.1, 0.07, 7),
          ]),
        ),
        x.t(L),
        { outline: m },
      ),
    ));
  for (const Z of [k.kneeR, k.kneeL])
    (t &&
      Z.add(
        a(
          i('cWraps', () =>
            S(
              [-0, -0.045, -0.09].map((n0, J) =>
                d(e0(0.078, 0.014, 3, 12, 7), [0, n0, 0], [M / 2 + (J % 2 ? 0.25 : -0.25), 0, 0]),
              ),
            ),
          ),
          x.t(3817287),
          { outline: !1 },
        ),
      ),
      Z.add(
        a(
          i('cStraps', () =>
            S([
              d(e0(0.07, 0.012, 3, 10, 6), [0, -0.12, 0.05], [M / 2 - 0.5, 0, 0], [1, 1.4, 1]),
              ...(t ? [d(e0(0.072, 0.011, 3, 10, 6), [0, -0.135, -0.02], [M / 2, 0, 0])] : []),
            ]),
          ),
          x.t(o0),
          { outline: !1 },
        ),
      ));
  const A = H(new w());
  (A.position.set(0.24, 0, 0.15),
    U.add(A),
    A.add(a(nt(), x.t(R), { pos: [0, -0.13, 0], scale: 1.8 })),
    t &&
      A.add(
        a(
          i('cGourdCord', () =>
            S([
              d(e0(0.045, 0.01, 3, 10, 6), [0, -0.075, 0], [M / 2, 0, 0]),
              K([0.02, -0.08, 0.03], [0.3, -1, 0.3], 0.12, 0.018, 5),
            ]),
          ),
          x.t(p),
          { outline: !1 },
        ),
      ));
  const Y = at(k, {
    color: e,
    lining: s,
    y: 0.445,
    rT: 0.17,
    rM: 0.31,
    rB: 0.47,
    L1: 0.36,
    L2: 0.4,
    arc: M * 0.78,
    jag: 0.025,
    min: 0.02,
  });
  for (const [Z, n0, J, x0, N0] of [
    [0.12, -0.12, 0.11, o, 0.2],
    [-0.16, -0.27, 0.1, u, -0.3],
  ]) {
    const P0 = 0.31 + 0.15999999999999998 * (-n0 / 0.4),
      V0 = -(P0 - 0.31) * j - 0.012;
    Y.lo.add(
      a(t ? b0(J, J * 0.9, 0.012) : M0(J, J * 0.9), x.t(x0, t ? void 0 : { side: u0 }), {
        outline: !1,
        pos: [Z, n0, V0 - Math.abs(Z) * 0.25],
        rot: [-0.35, M + Z * 1.6, N0],
      }),
    );
  }
  U.add(
    a(
      k0(
        'cStrap',
        r0,
        [
          [
            [-2.3, 0.44],
            [-1.6, 0.47],
            [-1, 0.45],
            [-0.5, 0.33],
            [0.1, 0.2],
            [0.7, 0.1],
            [1.3, 0.02],
          ],
        ],
        0.04,
      ),
      x.t(3814188),
      { outline: !1 },
    ),
  );
  const W = H(new w());
  (W.position.set(-0.27, 0.1, -0.06),
    W.rotation.set(0.12, 0, 0.66),
    Y.up.add(W),
    W.add(
      a(
        i('cBundle', () =>
          S([
            d(t ? L0(0.05, 0.95, 8) : L0(0.05, 0.95, 6), [0, -0.42, 0], null, [1, 1, 0.75]),
            K([0, 0.08, 0], [0.4, 1, 0], 0.12, 0.05, 6),
          ]),
        ),
        x.t(z),
        { outline: m },
      ),
    ),
    t &&
      W.add(
        a(
          i('cTwine', () =>
            S(
              [0, -0.3, -0.62].map((Z) =>
                d(e0(0.052, 0.012, 3, 10, 6), [0, Z, 0], [M / 2, 0, 0], [1, 0.75, 1]),
              ),
            ),
          ),
          x.t(P),
          { outline: !1 },
        ),
      ),
    U.add(
      a(f0(0.165, 0.012, 3, 18, 8), x.t(l), {
        pos: [0, 0.43, 0],
        rot: [M / 2 + 0.35, 0, 0],
        scale: [1, 0.92, 1],
        outline: !1,
      }),
    ));
  const T = H(new w());
  (T.position.set(0.04, -0.2, -0.17),
    T.rotation.set(-M / 2 + 0.28, 0, 0.1),
    Y.up.add(T),
    T.add(
      a(
        i('cHat', () => d(new _0(0.54, 0.2, G(24, 8, 14), 1, !1), [0, 0.1, 0])),
        x.t(b),
        { outline: Q0 },
      ),
    ),
    T.add(
      a(
        i('cHatRim', () => d(e0(0.535, 0.022, 4, 28, 12), [0, 0, 0], [M / 2, 0, 0])),
        x.t(l),
        { outline: !1 },
      ),
    ),
    t &&
      (T.add(
        a(
          i('cHatRings', () =>
            S(
              [0.36, 0.2].map((Z) =>
                d(e0(Z, 0.011, 3, t === 2 ? 24 : 14, 8), [0, 0.2 * (1 - Z / 0.54) + 0.004, 0], [M / 2, 0, 0]),
              ),
            ),
          ),
          x.t(X),
          { outline: !1 },
        ),
      ),
      T.add(
        a(
          i('cHatKnob', () => d(B(0.035, 8, 6), [0, 0.2, 0])),
          x.t(l),
          { outline: !1 },
        ),
      )));
  const F = new w();
  (k.handR.add(F), (k.weaponR = F));
  const w0 = H(new w());
  F.add(w0);
  const I0 = h0(k, w0, { blade: _, grip: V, fit: s0, tassel: q }),
    R0 = new p0();
  (R0.position.set(0, c0, 0), F.add(R0));
  const S0 = new w();
  (k.handL.add(S0), (k.weaponL = S0));
  const X0 = new w();
  ((X0.rotation.z = -0.55), S0.add(X0));
  const Y0 = y0(k, X0, t0, I, s0);
  return (
    (k.anchors.weaponTip = R0),
    (k.anchors.whisk = Y0.end),
    A0(k, {
      swordHand: w0,
      rest: [W],
      pouches: k.pouches,
      beard: N,
      whisk: Y0,
      tassels: [I0],
      tails: null,
      extra: (Z, n0, J, x0) => {
        ((A.rotation.x = Math.sin(n0 * 1.7) * 0.1 + Z.run * 0.7),
          (A.rotation.z = Math.sin(n0 * 1.3) * 0.08 + x0 * 0.8),
          (T.rotation.x = -M / 2 + 0.28 - J * 0.25 + Math.sin(n0 * 9) * 0.04 * J));
      },
    }),
    g0(k, {
      styleObj: E0,
      radius: 0.75,
      holdR: !0,
      holdL: !0,
      runHz: 0.8,
      stride: 0,
      lean: 0,
      bob: 0,
      deadKeys: H0,
      rest: C({
        SRX: -0.08,
        SRZ: 0.16,
        ERX: -0.42,
        WR: 1.6,
        SLX: -0.38,
        SLZ: 0.08,
        ELX: -1.85,
        WL: 0.1,
        HX: 0,
        BX: 0.03,
        TX: 0.02,
      }),
      preAct: W0(!1),
      postAct: B0,
      opts: n,
      key: 'maNgocC',
    })
  );
}
function Ct(n, t = {}) {
  j0(t);
  const r = String(n || 'A').toUpperCase();
  return r === 'B' ? Et(t) : r === 'C' ? Ht(t) : Tt(t);
}
export { Yt as DESIGNS, Kt as NOTES, Zt as SCALE, Ct as make };
