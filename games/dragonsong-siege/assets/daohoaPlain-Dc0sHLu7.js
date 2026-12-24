import {
  G as C,
  a as l,
  P as ot,
  M as _,
  az as q,
  c as T,
  C as St,
  B as W,
  b as dt,
  aW as Yt,
  aX as Jt,
  e as K,
  I as Rt,
  ax as gt,
  g as te,
  V as It,
  Q as ee,
  T as Tt,
  d as oe,
  n as ae,
  S as ne,
  aI as se,
  D as ie,
} from './three.module-DmVVhVvg.js';
import { m as re } from './resolve-C556_1NC.js';
import {
  W as le,
  M as fe,
  r as ce,
  F as de,
  a0 as Y,
  a1 as pe,
  v as we,
  a2 as Q,
  a3 as he,
} from './map-BTntZ7Ml.js';
import { D as xe, b as vt } from './doormarks-CU253iUv.js';
const y = fe.daohoa,
  H = Math.PI * 2,
  h = we,
  at = pe,
  Ot = Math.PI / 2,
  { RT: J, RP0: D, RP1: j, RG0: R, RG1: d, RSH: G, LW: P, PW: pt, SLAB: A, OUT: me, P: wt } = le,
  At = [8362976, 3133664, 16751434, 16185078],
  ye = [
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [0, 0, 0],
    [1, 1, 0],
    [1, 1, 1],
  ],
  ht = (v, O, c) => Math.max(O, Math.min(c, v)),
  E = (v) => ((v.rotation.x = -Math.PI / 2), v);
function Me(v) {
  let O = v | 0;
  return () => {
    O = (O + 1831565813) | 0;
    let c = Math.imul(O ^ (O >>> 15), 1 | O);
    return ((c = (c + Math.imul(c ^ (c >>> 7), 61 | c)) ^ c), ((c ^ (c >>> 14)) >>> 0) / 4294967296);
  };
}
function B(v, O) {
  const c = document.createElement('canvas');
  ((c.width = c.height = v), O(c.getContext('2d'), v));
  const x = new ae(c);
  return ((x.colorSpace = ne), (x.anisotropy = 4), x);
}
function Re(v = [], O = []) {
  return {
    violations: [],
    checked: {
      circles: v.length,
      boxes: O.length,
      lanes: y.LANES.length,
      gateRoutes: 0,
      zones: 0,
      shops: y.SHOPS.length,
    },
  };
}
function Ie(v, O = {}) {
  const c = new C();
  ((c.name = 'daohoa-plain'), v.add(c));
  const x = Me(20261119),
    f = (t, e) => new se({ color: t, ...e }),
    m = (t, e = c) => ((t.receiveShadow = !0), e.add(t), t),
    xt = m(
      E(
        new l(
          new ot(900, 900),
          new _({
            map: B(512, (t, e) => {
              const o = t.createRadialGradient(e / 2, e / 2, e * 0.06, e / 2, e / 2, e * 0.5);
              (o.addColorStop(0, '#8ff0e0'),
                o.addColorStop(0.1, '#55d6cf'),
                o.addColorStop(0.24, '#2fa9c8'),
                o.addColorStop(0.6, '#1f74ad'),
                o.addColorStop(1, '#1a5c96'),
                (t.fillStyle = o),
                t.fillRect(0, 0, e, e));
            }),
          }),
        ),
      ),
    );
  ((xt.position.y = -0.7), (xt.receiveShadow = !1));
  const Ct = m(
    E(new l(new q(G - 0.2, G + 1.6, 96), new _({ color: 16777215, transparent: !0, opacity: 0.7 }))),
  );
  Ct.position.y = -0.4;
  const Gt = m(new l(new T(G, G + 1.2, 0.7, 96, 1, !0), f(14469264)));
  Gt.position.y = -0.36;
  const Et = m(
    E(
      new l(
        new St(G, 96),
        f(16777215, {
          map: B(1024, (t, e) => {
            const o = e / 2 / G,
              n = e / 2;
            ((t.fillStyle = '#f1dfb0'), t.fillRect(0, 0, e, e));
            for (let a = 0; a < 1400; a++) {
              const s = x() * H,
                r = (d + x() * (G - d)) * o;
              ((t.fillStyle = x() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(170,140,90,0.3)'),
                t.fillRect(n + Math.sin(s) * r, n - Math.cos(s) * r, 2, 2));
            }
            (t.save(), t.translate(n, n));
            for (let a = 0; a < 16; a++) {
              const s = a % 2 ? 1.5 : 2.6;
              ((t.fillStyle = a % 2 ? '#e3d6c0' : '#d9cdbd'),
                t.fillRect(-s * o, -(a % 2 ? 53 : G) * o, 2 * s * o, ((a % 2 ? 53 : G) - d + 0.5) * o),
                t.rotate(at));
            }
            t.restore();
          }),
        }),
      ),
    ),
  );
  Et.position.y = -0.02;
  const zt = f(9071176),
    mt = f(4074014),
    Ht = f(2501171, { side: ie }),
    nt = y.LANES.map((t, e) => {
      const o = new C();
      ((o.rotation.y = -e * h),
        c.add(o),
        m(new l(new W(3.4, 0.35, 10), zt), o).position.set(0, -0.1, -(G + 4)));
      const a = new C();
      o.add(a);
      for (const [u, S, I] of [
        [5, 8, 0.25],
        [-5.4, 11, -0.3],
      ]) {
        const M = new C();
        (M.position.set(u, -0.2, -(G + S)),
          (M.rotation.y = I),
          a.add(M),
          M.add(new l(new W(3.2, 1.3, 9), mt)));
        const p = new l(new T(0.16, 0.2, 8, 6), mt);
        ((p.position.y = 4.4), M.add(p));
        const w = new l(new ot(5, 5), Ht);
        (w.position.set(0, 5.2, 0.3), M.add(w));
      }
      a.visible = !1;
      const [s, r] = t.pts[0];
      return { x: s, z: r, lane: e, boats: a };
    }),
    Nt = [3898840, 10127978, 4173391, 8376480, 14829116, 13214554, 13162214, 15921906];
  y.KING_SPOTS.forEach((t, e) => {
    m(new l(new T(3.6, 3.9, 0.3, 24), f(13616043))).position.set(t.x, 0.15, t.z);
    const n = e * h,
      a = t.x + Math.sin(n) * 3.2 + Math.cos(n) * 2.2,
      s = t.z - Math.cos(n) * 3.2 + Math.sin(n) * 2.2;
    m(new l(new T(0.1, 0.1, 6, 6), f(5913386))).position.set(a, 3, s);
    const u = m(new l(new W(0.08, 2.6, 1.5), f(Nt[e])));
    (u.position.set(a, 4.6, s), (u.rotation.y = -n));
  });
  const L = new C();
  (c.add(L),
    m(
      E(
        new l(
          new q(R, d, 128, 1),
          f(16777215, {
            map: B(2048, (t, e) => {
              const o = e / 2 / d,
                n = e / 2;
              ((t.fillStyle = '#4c8f45'), t.fillRect(0, 0, e, e));
              for (let a = 0; a < 5200; a++) {
                const s = x() * H,
                  r = (R + x() * (d - R)) * o;
                ((t.fillStyle = [
                  'rgba(255,190,214,0.75)',
                  'rgba(255,236,243,0.7)',
                  'rgba(60,120,56,0.6)',
                  'rgba(255,150,190,0.6)',
                ][Math.floor(x() * 4)]),
                  t.beginPath(),
                  t.arc(n + Math.sin(s) * r, n - Math.cos(s) * r, 1.2 + x() * 2.2, 0, H),
                  t.fill());
              }
              (t.save(), t.translate(n, n));
              for (let a = 0; a < 16; a++) {
                if (a % 2 === 0)
                  ((t.fillStyle = '#c9b99c'),
                    t.fillRect(-P * o, -d * o, 2 * P * o, (d - R + 0.4) * o),
                    (t.fillStyle = '#2f6e38'),
                    t.fillRect(-(P + 0.9) * o, -d * o, 0.9 * o, (d - R) * o),
                    t.fillRect(P * o, -d * o, 0.9 * o, (d - R) * o));
                else {
                  ((t.fillStyle = '#6aa858'),
                    t.fillRect(-pt * o, -d * o, 2 * pt * o, (d - R + 0.4) * o),
                    (t.fillStyle = '#e6dccb'));
                  for (let s = R + 1.2; s < d - 0.5; s += 2.3)
                    (t.beginPath(),
                      t.ellipse((((s * 7) % 3) - 1) * 0.35 * o, -s * o, 1.15 * o, 0.8 * o, 0, 0, H),
                      t.fill());
                }
                t.rotate(at);
              }
              t.restore();
            }),
          }),
        ),
      ),
      L,
    ));
  const st = ce.map((t, e) => {
    const o = de[t],
      n = new C();
    ((n.rotation.y = -e * h), L.add(n));
    const a = new dt(xe[o]),
      s = E(new l(new ot(2 * P, d - R), new _({ color: a, transparent: !0, opacity: 0.26, depthWrite: !1 })));
    (s.position.set(0, 0.12, -(R + d) / 2), (s.renderOrder = 1), n.add(s));
    for (const w of [-1, 1]) {
      const b = m(new l(new W(0.9, 1.5, d - R - 0.6), f(3108920)), n);
      (b.position.set(w * (P + 0.45), 0.75, -(R + d) / 2), (b.castShadow = !0));
    }
    const r = new C();
    (r.position.set(0, 0, -(d - 0.9)), n.add(r));
    const u = f(11680300),
      S = f(3112308);
    for (const w of [-1, 1]) {
      const b = m(new l(new T(0.38, 0.44, 6.4, 10), u), r);
      (b.position.set(w * (P + 0.5), 3.2, 0), (b.castShadow = !0));
    }
    const I = m(new l(new W(2 * P + 2.6, 0.6, 0.8), u), r);
    I.position.y = 5.9;
    const M = m(new l(new W(2 * P + 4.4, 0.4, 2.2), S), r);
    if (((M.position.y = 6.75), (M.castShadow = !0), t === 'do')) {
      const w = m(new l(new W(2 * P + 0.4, 4.6, 0.5), f(7031340)), r);
      w.position.y = 2.4;
    }
    const p = new Yt(new Jt({ map: B(128, (w, b) => vt(w, b, t, o)), depthTest: !1, transparent: !0 }));
    (p.scale.setScalar(5.2), (p.position.y = 9.6), (p.renderOrder = 5), r.add(p));
    for (const w of [-1, 1]) {
      m(new l(new T(0.28, 0.32, 3.6, 8), f(16051420)), n).position.set(w * (P + 0.45), 1.8, -(R + 0.5));
      const z = new l(new K(0.5, 10, 8), new _({ color: a }));
      (z.position.set(w * (P + 0.45), 3.9, -(R + 0.5)), n.add(z));
    }
    return { id: t, fam: o, col: a, tint: s, flash: 0 };
  });
  {
    const t = [];
    for (let I = 0; t.length < 520 && I < 12e3; I++) {
      const M = 25 + x() * 16.5,
        p = x() * H,
        w = 1.2 + x() * 1.2,
        b = p / at,
        z = Math.round(b);
      Math.abs(M * Math.sin((b - z) * at)) < (z % 2 === 0 ? P + 1.6 : pt + 0.9) + w * 0.9 ||
        t.push([p, M, w, 2.3 + x() * 1.1]);
    }
    const e = new Rt(new gt(1, 1), f(16777215), t.length),
      o = new Rt(new T(0.22, 0.34, 1, 6), f(5913386), t.length),
      n = new te(),
      a = new ee(),
      s = new It(),
      r = new It(),
      u = new dt(),
      S = ['#ffb3cf', '#ff8db6', '#ffd6e4', '#fff1f6', '#f9709f', '#ffc4d8'];
    (t.forEach(([I, M, p, w], b) => {
      const [z, Z] = wt(I, M);
      (n.compose(s.set(z, w, Z), a, r.set(p, p * 0.72, p)),
        e.setMatrixAt(b, n),
        e.setColorAt(b, u.set(S[Math.floor(x() * S.length)])),
        n.compose(s.set(z, w / 2, Z), a, r.set(1, w, 1)),
        o.setMatrixAt(b, n));
    }),
      (e.castShadow = !0),
      L.add(o, e));
  }
  const yt = st.map((t) => {
      const e = E(
        new l(
          new ot(5.4, 5.4),
          new _({ map: B(128, (o, n) => vt(o, n, t.id, t.fam)), transparent: !0, depthWrite: !1 }),
        ),
      );
      return ((e.position.y = 0.16), (e.renderOrder = 2), c.add(e), e);
    }),
    Wt = [D, R, d].map((t) => {
      const e = E(
        new l(
          new q(t - 0.3, t + 0.3, 128),
          new _({ color: 16773366, transparent: !0, opacity: 0, depthWrite: !1 }),
        ),
      );
      return ((e.position.y = 0.2), c.add(e), e);
    }),
    k = new C();
  (c.add(k),
    m(
      E(
        new l(
          new q(D, j, 96, 1),
          f(16777215, {
            map: B(1024, (t, e) => {
              const o = e / 2 / j,
                n = e / 2;
              ((t.fillStyle = '#e6dcc6'), t.fillRect(0, 0, e, e), t.save(), t.translate(n, n));
              for (let a = 0; a < 8; a++)
                ((t.fillStyle = '#b3a386'),
                  t.fillRect(-P * o, -j * o, 2 * P * o, (j - D + 1) * o),
                  t.save(),
                  t.rotate(h / 2),
                  (t.strokeStyle = '#a8957a'),
                  (t.lineWidth = 3),
                  t.beginPath(),
                  t.moveTo(0, -D * o),
                  t.lineTo(0, -j * o),
                  t.stroke(),
                  t.restore(),
                  t.rotate(h));
              t.restore();
            }),
          }),
        ),
      ),
      k,
    ));
  const Dt = ye.map((t) =>
      f(16777215, {
        map: B(128, (e, o) => {
          ((e.fillStyle = '#f0e8d5'),
            e.fillRect(0, 0, o, o),
            (e.strokeStyle = '#8f7c62'),
            (e.lineWidth = 5),
            e.strokeRect(2.5, 2.5, o - 5, o - 5),
            (e.fillStyle = '#8a2c22'),
            t.forEach((n, a) => {
              const s = o * (0.66 - a * 0.2);
              n
                ? e.fillRect(o * 0.2, s, o * 0.6, o * 0.1)
                : (e.fillRect(o * 0.2, s, o * 0.25, o * 0.1), e.fillRect(o * 0.55, s, o * 0.25, o * 0.1));
            }));
        }),
      }),
    ),
    V = f(10719866),
    Lt = new W(2 * P - 0.2, 0.5, A - 0.25),
    N = [];
  for (let t = 0; t < 8; t++)
    for (let e = 0; e < 4; e++)
      N.push({ m: m(new l(Lt, [V, V, Dt[(t + e * 3) % 8], V, V, V])), d: t, i: e, a: 0, r: 0 });
  function it() {
    for (const t of N) {
      const e = t.r > d ? t.r - 4 * A : t.r,
        [o, n] = wt(t.a, e),
        a = Math.max(ht((e - (d - A / 2)) / 4, 0, 1), ht((D + A / 2 - e) / 4, 0, 1));
      (t.m.position.set(o, -0.19 - 0.95 * a * a, n), (t.m.rotation.y = -t.a));
    }
  }
  const U = 0.9,
    kt = m(new l(new T(J, J + 0.35, U, 64), f(13616043)));
  kt.position.y = U / 2;
  const _t = m(
    E(
      new l(
        new St(J - 0.15, 64),
        f(16777215, {
          map: B(1024, (t, e) => {
            const o = e / 2,
              n = e / 2 / (J - 0.15);
            ((t.fillStyle = '#ece5d3'), t.fillRect(0, 0, e, e), t.save(), t.translate(o, o));
            for (let s = 0; s < 4; s++) {
              (t.save(),
                t.rotate(Math.PI / 4 + s * Ot),
                t.beginPath(),
                t.arc(0, 0, 12.6 * n, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5),
                t.arc(0, 0, 6.6 * n, -Math.PI / 2 + 0.5, -Math.PI / 2 - 0.5, !0),
                t.closePath(),
                (t.fillStyle = '#74b062'),
                t.fill());
              for (let r = 0; r < 150; r++) {
                const u = -Math.PI / 2 + (x() - 0.5) * 0.92,
                  S = (7 + x() * 5.2) * n;
                ((t.fillStyle = ['#ff9fc2', '#ffe3ee', '#ff7fae', '#fff7b8'][Math.floor(x() * 4)]),
                  t.beginPath(),
                  t.arc(Math.cos(u) * S, Math.sin(u) * S, 2.5 + x() * 3.5, 0, H),
                  t.fill());
              }
              t.restore();
            }
            const a = 4.9 * n;
            ((t.fillStyle = '#f7f3ea'),
              t.beginPath(),
              t.arc(0, 0, a, 0, H),
              t.fill(),
              (t.fillStyle = '#34343f'),
              t.beginPath(),
              t.arc(0, 0, a, -Math.PI / 2, Math.PI / 2),
              t.arc(0, a / 2, a / 2, Math.PI / 2, -Math.PI / 2, !0),
              t.arc(0, -a / 2, a / 2, Math.PI / 2, -Math.PI / 2),
              t.fill(),
              t.beginPath(),
              t.arc(0, -a / 2, a / 8, 0, H),
              (t.fillStyle = '#f7f3ea'),
              t.fill(),
              t.beginPath(),
              t.arc(0, a / 2, a / 8, 0, H),
              (t.fillStyle = '#34343f'),
              t.fill(),
              t.restore());
          }),
        }),
      ),
    ),
  );
  _t.position.y = U + 0.01;
  const Bt = m(E(new l(new Tt(J - 0.1, 0.16, 6, 96), f(16447212))));
  Bt.position.y = U + 0.75;
  const F = f(16513522, { emissive: 6961744, emissiveIntensity: 0.1 }),
    g = new C();
  ((g.position.y = U), g.scale.setScalar(1.3), c.add(g));
  {
    const t = (e, o, n, a, s, r = 0, u = 0, S = 1, I = 1, M = 1) => {
      const p = new l(e, o);
      return (
        p.position.set(n, a, s),
        p.rotation.set(r, 0, u),
        p.scale.set(S, I, M),
        (p.castShadow = !0),
        g.add(p),
        p
      );
    };
    (t(new T(3, 2.4, 1.1, 14), f(16168653), 0, 0.55, 0),
      t(new T(2.2, 2.9, 0.7, 14), f(16767975), 0, 1.45, 0),
      t(new T(0.72, 2, 5.8, 16), F, 0, 4.7, 0),
      t(new K(1, 16, 12), F, 0, 7.35, 0, 0, 0, 1.3, 0.72, 0.9));
    for (const e of [-1, 1]) t(new T(0.34, 0.8, 2.8, 10), F, e * 1, 6.25, 0.5, -0.55, e * 0.42);
    (t(new K(0.98, 18, 14), F, 0, 8.75, 0),
      t(new K(1.04, 18, 12, 0, H, 0, Math.PI * 0.55), f(14278358), 0, 8.85, -0.08),
      t(new K(0.5, 12, 10), f(14278358), 0, 10, -0.25));
  }
  const rt = new K(1, 14, 10),
    X = new W(1, 1, 1),
    lt = new oe(1, 1, 8),
    tt = new Tt(1, 0.3, 8, 18),
    ft = y.GATES.slice(0, Y).map((t, e) => {
      const o = e * Ot,
        n = new C(),
        a = new C(),
        s = f(15856878);
      (n.position.set(t.x, U, t.z),
        (n.rotation.y = Math.PI - o),
        n.scale.setScalar(1.3),
        c.add(n),
        n.add(a),
        (a.position.y = 1.3));
      const r = (M, p, w, b, z = 0, Z = 0, Xt = 0, Zt = 1, $t = 1, qt = 1) => {
          const $ = new l(M, s);
          ($.position.set(p, w, b),
            $.rotation.set(z, Z, Xt),
            $.scale.set(Zt, $t, qt),
            ($.castShadow = !0),
            a.add($));
        },
        u = new l(new T(1.7, 1.95, 1.3, 8), f(12564131));
      ((u.position.y = 0.65), n.add(u));
      const S = new l(new T(1.76, 1.8, 0.34, 8), new _({ color: At[e] }));
      ((S.position.y = 1.1), n.add(S));
      const I = E(
        new l(new q(2.05, 2.75, 32), new _({ color: At[e], transparent: !0, opacity: 0.9, depthWrite: !1 })),
      );
      return (
        (I.position.y = 0.05),
        n.add(I),
        e === 0
          ? (r(rt, 0, 0.85, 0, 0, 0, 0, 1.5, 0.8, 1.7),
            r(rt, 0, 0.95, 1.75, 0, 0, 0, 0.5, 0.45, 0.6),
            r(tt, 0, 1.6, 0, Math.PI / 2, 0, 0, 0.95, 0.95, 0.95))
          : e === 1
            ? (r(tt, 0, 0.5, 0, Math.PI / 2, 0, 0, 1.2, 1.2, 1.2),
              r(tt, 0, 1.4, 0, Math.PI / 2, 0, 0.5, 0.95, 0.95, 0.95),
              r(tt, 0, 2.3, 0, Math.PI / 2, 0, 1, 0.7, 0.7, 0.7),
              r(X, 0, 3.3, 0.5, -0.3, 0, 0, 0.8, 0.7, 1.4))
            : e === 2
              ? (r(lt, 0, 1.5, 0, 0, 0, 0, 0.9, 3, 0.9),
                r(rt, 0, 3.2, 0.15, 0, 0, 0, 0.5, 0.5, 0.55),
                r(X, -1.5, 2.4, -0.1, 0, 0, -0.6, 2.4, 0.16, 1.1),
                r(X, 1.5, 2.4, -0.1, 0, 0, 0.6, 2.4, 0.16, 1.1))
              : (r(X, 0, 0.95, -0.1, -0.35, 0, 0, 1.5, 1.5, 2.2),
                r(X, 0, 2.3, 0.9, 0, 0, 0, 1.2, 1.1, 1.1),
                r(lt, -0.42, 3.05, 0.9, 0, 0, 0, 0.22, 0.5, 0.22),
                r(lt, 0.42, 3.05, 0.9, 0, 0, 0, 0.22, 0.5, 0.22)),
        { body: a, halo: I, band: S, m: s, hit: 0 }
      );
    }),
    i = { out: 0, inn: 0, beat: null, to: 0, ti: 0, hot: 0, warnT: 0, warn0: 0 };
  function Ut() {
    for (const t of N) ((t.a = t.d * h), (t.r = D + A / 2 + t.i * A));
    ((L.rotation.y = -i.out * h), (k.rotation.y = -i.inn * h), it());
  }
  function Ft(t, e) {
    if (((i.beat = t), (i.hot = 1), t.type === 'turn')) {
      ((i.to = t.ko * e),
        (i.ti = t.ki * e),
        (L.rotation.y = -(i.out + i.to) * h),
        (k.rotation.y = -(i.inn + i.ti) * h));
      for (const o of N) o.a = o.d * h + (o.i === 0 ? i.ti : i.to) * h;
    } else {
      for (const o of N) ((o.a = o.d * h), (o.r = D + A / 2 + o.i * A + me * e));
      k.position.y = 0.01 - 0.55 * Math.sin(Math.PI * ht(e, 0, 1));
    }
    it();
  }
  function Mt(t) {
    if (t.type === 'turn') {
      ((i.out = Q(i.out + t.ko)), (i.inn = Q(i.inn + t.ki)));
      for (const e of N) e.d = Q(e.d + (e.i === 0 ? t.ki : t.ko));
    } else for (const e of N) e.i = (e.i + 3) % 4;
    ((i.beat = null), (i.to = 0), (i.ti = 0), (k.position.y = 0.01));
    for (const e of N) ((e.a = e.d * h), (e.r = D + A / 2 + e.i * A));
    ((L.rotation.y = -i.out * h), (k.rotation.y = -i.inn * h), it());
  }
  const Kt = {
    warn(t) {
      i.warnT = i.warn0 = Math.max(0, +t || 0);
    },
    pose: Ft,
    settle: Mt,
    rest() {
      (i.beat && Mt(i.beat), (i.hot = 0));
    },
    set(t, e) {
      i.beat ||
        (t === i.out && e === i.inn) ||
        ((i.out = Q(t)), (i.inn = Q(e)), (L.rotation.y = -i.out * h), (k.rotation.y = -i.inn * h));
    },
    strike(t) {
      const e = st[Q(t - i.out)];
      e && (e.flash = 0.55);
    },
    turn: () => i.to,
    out: () => i.out,
  };
  for (const t of N) ((t.a = t.d * h), (t.r = D + A / 2 + t.i * A));
  Ut();
  const ct = [],
    ut = [];
  for (let t = 0; t < 8; t++)
    for (const e of [-1, 1]) {
      const o = t * h,
        n = d - 0.9,
        a = e * (P + 0.55);
      ct.push({ x: n * Math.sin(o) + a * Math.cos(o), z: -n * Math.cos(o) + a * Math.sin(o), r: 0.5 });
    }
  const Qt = re(y.BOUNDS, ct, ut),
    jt = (t, e = 0.5) => he(Qt(t, e), e, i.to),
    et = y.GATES.map(() => 1),
    Vt = new dt(16777215);
  let bt = 0;
  function Pt(t) {
    ((bt += t), i.warnT > 0 && (i.warnT = Math.max(0, i.warnT - t)));
    const e = i.hot ? 1 : i.warn0 > 0 && i.warnT > 0 ? 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(bt * 9)) : 0;
    for (const o of Wt) o.material.opacity = e * 0.9;
    (st.forEach((o, n) => {
      ((o.flash = Math.max(0, o.flash - t)),
        o.tint.material.color.copy(o.col).lerp(Vt, o.flash / 0.55),
        (o.tint.material.opacity = 0.26 + 0.6 * (o.flash / 0.55)));
      const [a, s] = wt((n + i.out + i.to) * h, 38);
      ((yt[n].position.x = a), (yt[n].position.z = s));
    }),
      ft.forEach((o, n) => {
        const a = et[n],
          s = a <= 0;
        ((o.hit = Math.max(0, o.hit - t * 3)),
          (o.body.rotation.x = s ? -1.25 : 0),
          o.body.position.set(0, s ? 0.9 : 1.3, s ? -1.2 : 0),
          o.m.color.setHex(s ? 10132116 : 15856878),
          o.m.emissive.setHex(16734788),
          (o.m.emissiveIntensity = o.hit * 0.5),
          (o.halo.material.opacity = s ? 0.12 : 0.3 + 0.6 * a),
          (o.band.visible = !s));
      }),
      (F.emissiveIntensity = et[Y] > 0 ? 0.1 + 0.25 * e : 0),
      F.color.setHex(et[Y] > 0 ? 16513522 : 9210502));
  }
  return (
    Pt(0),
    {
      bounds: { ...y.BOUNDS },
      circles: ct,
      boxes: ut,
      resolve: jt,
      roads: y.LANES.map((t, e) => y.ROUTES[e][Y].map((o) => o.slice())),
      wallZ: null,
      safeZone: { x: 0, z: 0, r: j },
      spots: {
        spawn: [y.HERO_SPAWN.x, y.HERO_SPAWN.z],
        elder: y.NPC_SPOTS.elder.slice(),
        captain: y.NPC_SPOTS.captain.slice(),
        teaLady: y.NPC_SPOTS.teaLady.slice(),
        guards: [],
        wallGuards: [],
      },
      shopSpots: y.SHOPS.map((t) => ({ ...t, f: Math.atan2(-t.x, -t.z) })),
      kingSpots: y.KING_SPOTS.map((t) => ({ ...t })),
      campSpots: y.CAMPS.map((t) => ({ ...t, mobs: t.mobs.map((e) => e.slice()) })),
      ambientEmitters: [],
      fires: [],
      update: Pt,
      gates: y.GATES.map((t, e) => ({ x: t.x, y: e === Y ? 9 : 4.2, z: t.z })),
      gateEmitters: [],
      setGateHealth(t, e) {
        et[t] = Math.max(0, Math.min(1, +e || 0));
      },
      gateHit(t, e) {
        ft[t] && (ft[t].hit = Math.min(1.5, 0.6 + (e || 0)));
      },
      spawns: nt.map((t, e) => ({ x: t.x, z: t.z, lane: t.lane, index: e })),
      setSpawnActive(t, e) {
        nt[t] && (nt[t].boats.visible = !!e);
      },
      setDetail() {},
      setDirect() {},
      getDetail: () => O.tier || 'high',
      floor: Kt,
      objective: () => -1,
    }
  );
}
export { Ie as buildWorld, Re as laneClearanceReport };
