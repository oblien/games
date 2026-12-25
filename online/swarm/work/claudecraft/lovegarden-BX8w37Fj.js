import {
  $ as e,
  $r as t,
  $t as n,
  At as r,
  Bn as i,
  Bt as a,
  Ct as o,
  Dt as s,
  F as c,
  Fn as l,
  Gt as u,
  Hr as d,
  J as f,
  Jt as p,
  Mt as m,
  Nn as h,
  Nt as g,
  P as _,
  Q as v,
  Qr as y,
  R as b,
  Rr as x,
  Sn as S,
  St as C,
  T as w,
  Tn as ee,
  Un as te,
  Ur as T,
  Vn as E,
  W as D,
  X as O,
  Xt as k,
  Y as ne,
  Zt as A,
  _n as j,
  an as M,
  bn as re,
  bt as N,
  cn as P,
  dt as ie,
  ei as ae,
  en as F,
  et as I,
  fn as oe,
  gt as se,
  hn as ce,
  jt as le,
  kr as L,
  ln as R,
  lr as z,
  lt as B,
  nn as V,
  nt as H,
  o as U,
  on as W,
  ot as ue,
  rn as G,
  un as de,
  ur as K,
  vn as q,
  vt as et,
  zr as tt,
  zt as J,
} from './nodes-CZbcYd5U.js';
import {
  D as nt,
  E as rt,
  T as it,
  _ as at,
  a as ot,
  b as st,
  d as Y,
  f as X,
  h as ct,
  n as lt,
  o as ut,
  p as dt,
  r as en,
  s as tn,
  t as nn,
  u as rn,
  v as an,
  w as on,
} from './bare-BWEzrbH-.js';
var sn = (e, t, n) => G(new S(e / 255, t / 255, n / 255).convertSRGBToLinear()),
  Z = {
    s0: sn(214, 232, 246),
    s1: sn(150, 196, 240),
    s2: sn(66, 130, 206),
    s3: sn(40, 98, 180),
    s4: sn(14, 44, 108),
    gain: G(0.92),
    haze: G(new S().setRGB(0.36, 0.56, 0.86)),
    mist: G(new S().setRGB(0.66, 0.8, 0.96)),
  },
  cn = b(([e, t]) => {
    let n = N(ue(t, Y), 0),
      r = A(0.8, 0.1, N(t.y, 0)).mul(0.5).add(0.5),
      i = C(e, N(e, R(0.98, 0.76, 0.52)), a(n, 7).mul(0.42).mul(r));
    return C(i, R(1.35, 1.1, 0.74), a(n, 26).mul(0.28).add(a(n, 260).mul(0.8)).clamp(0, 1)).add(
      R(5, 3.6, 2).mul(A(0.99955, 0.99985, n)),
    );
  }),
  ln = b(([e]) => {
    let t = N(e.y, 0),
      n = C(C(Z.s0, Z.s1, A(0.02, 0.14, t)), Z.s2, A(0.13, 0.33, t));
    return cn(C(C(n, Z.s3, A(0.31, 0.47, t)), Z.s4, A(0.45, 0.95, t)).mul(Z.gain), e);
  }),
  un = b(([e, t, n, r]) => {
    let i = m(R(t.x, N(t.y, 0.03), t.z)),
      o = N(ue(i, Y), 0),
      s = B(1).sub(n.sub(80).max(0).div(620).negate().exp()),
      c = C(Z.haze.mul(0.78), C(Z.haze, ln(i), 0.6), A(200, 900, n)).add(
        R(0.55, 0.34, 0.16).mul(a(o, 4)).mul(0.55),
      ),
      l = A(-35, -150, r.y)
      .mul(A(120, 420, n))
      .mul(0.72),
      u = A(60, -40, r.y)
      .mul(A(420, 900, n))
      .mul(0.45);
    return C(C(e, c, I(s, 0, 0.82)), R(Z.mist).add(R(0.3, 0.16, 0.04).mul(a(o, 3))), N(l, u));
  });

function dn(e) {
  let t = new _({
    side: 1,
    depthWrite: !1,
    fog: !1
  });
  ((t.name = `himmel`),
    (t.colorNode = b(() => {
      let t = m(J.sub(O)).toVar(),
        n = rn(e.sky, t).toVar(),
        r = A(0.8, 0.93, t.y),
        i = cn(C(n.rgb, Z.s4, r).mul(Z.gain), t).toVar();
      return (i.assign(C(C(Z.mist, i, 0.35), i, A(-0.04, 0.03, t.y))), i);
    })()));
  let n = new K(new T(1700, 64, 32), t);
  return ((n.name = `himmel`), (n.frustumCulled = !1), (n.renderOrder = -10), n);
}
var er = 1350,
  tr = 0.45,
  nr = 1.7,
  rr = (e, t, n = 0) => {
    let r = t.xz.length().max(1),
      i = t.xz.div(r).mul(r.div(er).pow(tr)).mul(0.5).add(0.5),
      a = (n ? F(e, i).bias(n) : F(e, i)).rgb;
    return a.mul(a).mul(nr);
  },
  ir = (e, t, n = !0) => {
    let r = A(90, 330, t.xz.length()).mul(0.62),
      i = C(rr(e.fjell, t), rr(e.fjell, t, 4.5), r);
    if (n) {
      let n = t.distance(O),
        r = t.xz,
        a = P(r.x.mul(0.91).add(r.y.mul(0.41)), r.y.mul(0.91).sub(r.x.mul(0.41))),
        o = F(e.snow_n, a.div(P(46, 17)))
        .b.mul(0.7)
        .add(F(e.snow_n, a.div(P(15, 6)).add(0.4)).b.mul(0.3));
      i = i.mul(C(R(1), C(R(0.86, 0.9, 0.95), R(1.08, 1.05, 1.02), A(0.32, 0.68, o)), A(190, 60, n)));
    }
    return i;
  };

function ar({
  T: e,
  models: t,
  root: n
}) {
  let r = new l();
  ((r.name = `landskap`), n.add(r));
  let i = new _({
    fog: !1
  });
  ((i.name = `landskap`),
    (i.colorNode = b(() => {
      let t = J,
        n = t.sub(O),
        r = n.length();
      return un(ir(e, t), n.div(r), r, t);
    })()));
  for (let [e, n] of Object.entries(t))
    e.startsWith(`land`) && r.add(Object.assign(new K(n.geometry, i), {
      name: e
    }));
  return r;
}

function or(e) {
  let t = new q();
  t.setIndex(e.geometry.index);
  for (let n in e.geometry.attributes) {
    let r = e.geometry.attributes[n],
      i = new Float32Array(r.count * r.itemSize);
    for (let e = 0; e < r.count; e++)
      for (let t = 0; t < r.itemSize; t++) i[e * r.itemSize + t] = r.getComponent(e, t);
    t.setAttribute(n, new j(i, r.itemSize));
  }
  return e.userData.quant ? t.applyMatrix4(e.userData.quant) : t;
}

function sr({
  models: e,
  list: n,
  root: i
}) {
  let a = new _({
    fog: !1
  });
  ((a.name = `graner`),
    (a.colorNode = b(() => {
      let e = r,
        t = e.dot(Y).add(0.22).div(1.22).max(0),
        n = C(R(0.42, 0.52, 0.8), R(0.7, 1.08, 2.05), e.y.mul(0.5).add(0.5)),
        i = J.sub(O),
        a = i.length();
      return un(
        oe()
        .rgb.mul(R(X.r, X.g, X.b).mul(t).add(n))
        .div(Math.PI),
        i.div(a),
        a.mul(3.4),
        J,
      );
    })()));
  let o = new z(),
    s = new L(),
    c = new t(0, 1, 0),
    u = new l();
  ((u.name = `graner`), i.add(u));
  for (let r of [0, 1]) {
    let i = e[`gran` + r],
      l = n.filter((e) => e[5] === r),
      d = or(i);
    d.computeVertexNormals();
    let f = new te(d, a, l.length);
    ((f.name = `graner-` + r),
      (f.castShadow = f.receiveShadow = !1),
      l.forEach(([e, n, r, i, a], l) =>
        f.setMatrixAt(l, o.compose(new t(e, n, r), s.setFromAxisAngle(c, a), new t(i, i, i))),
      ),
      f.computeBoundingSphere(),
      u.add(f));
  }
  return u;
}
var cr = R(0.7, 1.08, 2.05),
  lr = R(0.62, 0.62, 0.74),
  ur = (e) =>
  C(lr, cr, e.y.mul(0.5).add(0.5)).add(R(0.52, 0.34, 0.16).mul(e.dot(R(-0.62, 0.05, -0.3)).max(0))),
  dr = (e, t, n) => e.mul(I(ur(t).div(ur(n)), 0.45, 1.9)),
  ei = R(0.74, 0.8, 0.9);

function ti(e) {
  let t = new c();
  t.name = `snølokk`;
  let n = J.xz,
    r = F(e.snow_n, n.div(2.9)),
    i = F(e.snow_n, n.div(0.9).add(0.2));
  t.colorNode = ei.mul(i.b.sub(0.5).mul(0.14).add(1));
  let a = r.xy.mul(2).sub(1).mul(0.55).add(i.xy.mul(2).sub(1).mul(0.3));
  return (
    (t.normalNode = v.mul(de(R(a.x, 1, a.y.negate()).normalize(), 0)).xyz.normalize()),
    (t.roughnessNode = B(0.85)),
    (t.metalnessNode = B(0)),
    t
  );
}

function ni(e) {
  let t = new c();
  t.name = `murlokk`;
  let n = J,
    r = P(n.z, n.y),
    i = A(3.09, 3.15, n.y.add(F(e.snow_n, r.div(1.7)).b.sub(0.5).mul(0.16)));
  return (
    (t.colorNode = C(F(e.lys_c, r.div(2.3)).rgb.mul(0.62), ei, i)),
    (t.normalNode = v.mul(de(R(n.x.sign().mul(-0.35), 1, 0).normalize(), 0)).xyz.normalize()),
    (t.roughnessNode = B(0.85)),
    (t.metalnessNode = B(0)),
    t
  );
}

function ri(
  e, {
    name: t = ``,
    detail: n = 14,
    dNormal: i = 0.35,
    snow: a = 1,
    probes: o = !1,
    grade: l = [1, 1, 1],
    roughMin: u = 0.3,
    floor: d = 0.16,
    ao: f = 0.75,
  } = {},
) {
  let p = new c();
  p.name = t;
  let m = M(0),
    h = F(e.orm, m),
    g = oe(),
    _ = J,
    v = F(e.c, m)
    .rgb.mul(g.rgb.mul(1.39))
    .mul(R(...l)),
    y = h.g.clamp(u, 1),
    b = h.b,
    x = F(e.n, m).xyz.mul(2).sub(1);
  e.dn && (x = R(x.xy.add(F(e.dn, m.mul(n)).xy.mul(2).sub(1).mul(i)), x.z));
  let S = s(x.normalize().mul(0.5).add(0.5), P(1, -1));
  if (a) {
    let t = F(e.snow, _.xz.div(1.7)).b,
      n = F(e.snow, P(_.x.add(_.z), _.y).div(2.3)).b,
      i = r.y,
      o = A(0.55, 0.78, i.add(t.sub(0.5).mul(0.5)))
      .mul(g.a)
      .toVar(),
      s = A(0.75, 0, _.y.add(n.sub(0.5).mul(1.3)))
      .mul(g.a)
      .mul(0.55),
      c = I(N(o, s), 0, 1).mul(a);
    ((v = C(v, ei, c)), (y = C(y, B(0.85), c)), (b = b.mul(c.oneMinus())));
  }
  return (
    (p.colorNode = v),
    (p.normalNode = S),
    (p.roughnessNode = y),
    (p.metalnessNode = b),
    (p.aoNode = C(B(1), h.r, f)),
    e.lm && !o && (p.userData.irradianceNode = N(dr(st(F(e.lm, M(1))), r, le), ur(r).mul(d))),
    p
  );
}
var ii = {
  slate: G(new S().setRGB(1.86, 1.93, 2)),
  light: G(new S().setRGB(1, 0.97, 0.92)),
  snow: G(1),
};

function ai(e) {
  let t = new c();
  t.name = `gulv`;
  let r = J.xz,
    i = r.add(P(32, 50)).div(P(64, 100)),
    a = 0.015625,
    o = F(e.gulv, i),
    s = F(e.gulv, i.add(P((a * 1.5) / 64, 0))),
    l = F(e.gulv, i.add(P(0, (a * 1.5) / 100))),
    u = F(e.maske, i),
    d = n(r.x.abs(), 31.9).mul(n(r.y.abs(), 49.9)),
    f = A(0.44, 0.56, o.b),
    p = A(0.42, 0.58, o.a),
    m = o.g,
    h = n(0.5, ie(m.mul(5.3))),
    g = P(r.y, r.x.negate()),
    _ = F(e.skifer_c, r.div(3.7)).rgb,
    y = F(e.skifer_c, g.div(3.3).add(0.37)).rgb,
    b = F(e.skifer_n, r.div(3.7)),
    x = F(e.skifer_n, g.div(3.3).add(0.37)),
    S = C(_, y, h),
    w = et(S).div(0.16).clamp(0.55, 1.5),
    ee = ie(m.mul(17.7)),
    te = ie(m.mul(31.1)),
    T = F(e.snow_n, r.div(37)).b,
    E = F(e.snow_n, r.div(9).add(0.3)).b,
    D = C(R(0.098, 0.128, 0.186), R(0.18, 0.196, 0.232), ee)
    .mul(C(R(0.94, 1, 1.08), R(1.1, 1, 0.92), te))
    .mul(C(B(1), w, 0.42))
    .mul(ii.slate);
  D = D.mul(C(R(0.84, 0.88, 0.95), R(1.1, 1.07, 1.02), A(0.35, 0.65, T))).mul(
    E.sub(0.5).mul(0.3).add(1),
  );
  let O = F(e.lys_c, r.div(3.1)).rgb,
    k = F(e.lys_n, r.div(3.1)),
    ne = O.mul(C(R(0.62, 0.61, 0.62), R(0.8, 0.75, 0.67), ee))
    .mul(ii.light)
    .mul(E.sub(0.5).mul(0.25).add(1)),
    j = C(D, ne, f);
  j = j.mul(C(B(1), B(1.14), u.b.mul(f.oneMinus())));
  let re = (e) => A(0.03, 0.26, e.r),
    ae = re(o),
    I = A(0.05, 0.16, o.r),
    oe = A(0.1, 0.42, o.r);
  j = j.mul(C(R(0.2, 0.22, 0.28), R(1), I)).mul(oe.mul(0.16).add(0.84));
  let se = P(ae.sub(re(s)), re(l).sub(ae)).mul(0.55),
    ce = P(o.a.sub(s.a), l.a.sub(o.a)).mul(1.6),
    L = C(R(0.225, 0.12, 0.042), R(0.4, 0.235, 0.088), E.mul(0.6).add(w.mul(0.3))),
    z = A(0.42, 0.5, o.a).mul(A(0.6, 0.52, o.a));
  j = C(j.mul(A(0.24, 0.42, o.a).mul(0.35).oneMinus()), L.mul(z.mul(0.25).add(1)), p);
  let V = C(
      C(b.xy, x.yx.mul(P(1, -1)).add(P(0, 1)), h)
      .mul(2)
      .sub(1)
      .mul(0.28),
      k.xy.mul(2).sub(1).mul(0.55),
      f,
    )
    .mul(p.mul(0.75).oneMinus())
    .add(se)
    .add(ce.mul(A(0.2, 0.8, o.a))),
    H = u.g.mul(A(0.35, 0.65, E.mul(0.5).add(T.mul(0.5))));
  j = j.mul(H.mul(0.22).oneMinus());
  let U = C(C(B(0.7), B(0.76), f), B(0.8), p)
    .sub(H.mul(0.22))
    .add(I.oneMinus().mul(0.2)),
    W = F(e.snow_n, r.div(2.9)),
    ue = F(e.snow_n, r.div(0.9).add(0.2)),
    G = A(0.03, 0.16, J.y),
    K = e.under ? N(C(B(1), u.r, d), e.under) : C(B(1), u.r, d),
    q = K.mul(1.25)
    .add(W.b.sub(0.5).mul(0.75))
    .add(
      I.oneMinus()
      .mul(0.3)
      .mul(A(0.05, 0.4, K)),
    )
    .add(G.mul(1.2)),
    tt = A(0.42, 0.66, q).mul(ii.snow),
    nt = A(0.1, 0.6, q).mul(0.3).mul(ii.snow),
    rt = ei.mul(ue.b.sub(0.5).mul(0.14).add(1)).mul(C(B(0.86), B(1), A(0.42, 0.95, q)));
  ((j = C(C(j, ei.mul(0.8), nt), rt, tt)),
    (V = C(V, W.xy.mul(2).sub(1).mul(0.55).add(ue.xy.mul(2).sub(1).mul(0.3)), tt)),
    (U = C(U, B(0.82), tt)),
    (t.colorNode = j));
  let it = le.add(R(V.x, 0, V.y.negate())).normalize();
  if (
    ((t.normalNode = v.mul(de(it, 0)).xyz.normalize()),
      (t.roughnessNode = U.clamp(0.25, 1)),
      (t.metalnessNode = B(0)),
      (t.aoNode = C(C(B(0.55), B(1), I), B(1), tt)),
      e.lm)
  ) {
    let n = st(F(e.lm, M(0)));
    t.userData.irradianceNode = dr(e.under ? N(n, R(0.8, 0.96, 1.4).mul(e.under)) : n, it, le);
  }
  return t;
}
var oi = () => {
    let e = new E();
    return (
      e.setAttribute(`position`, new h([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)),
      e.setAttribute(`uv`, new h([0, 0, 1, 0, 1, 1, 0, 1], 2)),
      e.setAttribute(`normal`, new h([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)),
      e.setIndex([0, 1, 2, 0, 2, 3]),
      e
    );
  },
  Q = (e, t) => new i(new Float32Array(e.flat()), t),
  $ = (e, t, n, r, i) => {
    n.instanceCount = i;
    let a = new K(n, r);
    return ((a.name = t), (a.frustumCulled = !1), e.add(a), a);
  },
  si = (e) => {
    let t = new _({
      transparent: !0,
      depthWrite: !1,
      blending: 2,
      fog: !1
    });
    return ((t.name = e), t);
  },
  ci = (t) => R(e.element(t).x, e.element(t).y, e.element(t).z),
  li = ci(0),
  ui = ci(1),
  di = (e) => () => (e = (e * 1664525 + 0x3c6ef35f) >>> 0) / 4294967296;

function ea({
  T: e,
  fires: t,
  lanterns: n,
  bounds: r,
  share: i,
  root: a
}) {
  let s = new l();
  ((s.name = `liv`), a.add(s));
  let c = f(`position`, `vec3`),
    d = f(`aPos`, `vec4`),
    p = f(`aRnd`, `vec4`),
    g = di(77),
    v = i(d.xyz).mul(A(2.5, 7, d.xyz.distance(O))),
    y = (e) =>
    k(V.mul(7.3).add(e))
    .mul(0.06)
    .add(k(V.mul(12.7).add(e.mul(1.7))).mul(0.05))
    .add(0.95);
  {
    let n = oi(),
      r = [],
      i = [];
    (t.forEach((e, t) => {
        let n = e.r > 0.8,
          a = n ? 5 : 3;
        for (let o = 0; o < a; o++) {
          let a = o * 2.4 + t,
            s = n ? (o ? 0.42 : 0) : 0.13;
          (r.push([
              e.x + Math.cos(a) * s,
              e.y - 0.1,
              e.z + Math.sin(a) * s,
              n ? e.r * (o ? 0.62 : 0.86) : e.r * (1 - o * 0.12),
            ]),
            i.push([t * 3.1 + o * 1.7, (n ? 0.86 : 1) * (0.85 + (0.25 * ((o * 7 + t) % 3)) / 2), 0, 0]));
        }
      }),
      n.setAttribute(`aPos`, Q(r, 4)),
      n.setAttribute(`aRnd`, Q(i, 4)));
    let a = si(`flamme`);
    a.positionNode = b(() => {
      let e = m(R(O.x.sub(d.x), 0, O.z.sub(d.z))),
        t = R(e.z, 0, e.x.negate()),
        n = c.y.mul(0.5).add(0.5);
      return d.xyz
        .add(t.mul(c.x.mul(d.w).mul(0.95)))
        .add(R(n.mul(n).mul(-0.16).mul(at), n.mul(d.w).mul(2.7).mul(p.y), 0));
    })();
    let o = M(0),
      l = o.x.mul(2).sub(1),
      u = o.y,
      f = W(p.x, `ildF`),
      h = F(e.snow_n, P(l.mul(0.16).add(f), u.mul(0.2).sub(V.mul(0.34)))).b,
      g = F(e.skifer_n, P(l.mul(0.23).sub(f), u.mul(0.24).sub(V.mul(0.55)))).b,
      _ = h.add(g).sub(1),
      y = l.add(_.mul(u).mul(0.85)).add(
        k(V.mul(2.3).add(f).add(u.mul(4)))
        .mul(u)
        .mul(0.12),
      ),
      x = A(0, 0.16, u).mul(0.32).add(0.42).mul(B(1).sub(u).max(0).pow(0.75)),
      S = A(x, x.mul(0.15), D(y))
      .mul(A(1, 0.55, u.add(_.mul(0.55))))
      .mul(A(0, 0.07, u)),
      w = S.mul(B(1.15).sub(u.mul(0.85)))
      .add(_.mul(0.35))
      .clamp(0, 1);
    ((a.colorNode = C(
        C(R(1, 0.1, 0.008).mul(1.6), R(1, 0.34, 0.03).mul(3.4), A(0.15, 0.5, w)),
        R(1, 0.72, 0.24).mul(4.6),
        A(0.52, 0.95, w),
      ).mul(S)),
      (a.opacityNode = S.mul(W(v, `ildS`))),
      ($(s, `flammer`, n, a, r.length).renderOrder = 4));
  } {
    let n = new E().copy(new re(1, 28).rotateX(-Math.PI / 2));
    n.setAttribute(
      `aPos`,
      Q(
        t.map((e) => [e.x, e.y - 0.06, e.z, e.r * 0.94]),
        4,
      ),
    );
    let r = new _({
      fog: !1
    });
    ((r.name = `glør`), (r.positionNode = ot((e, t) => t.mul(d.w).add(d.xyz))));
    let i = J.xz,
      a = F(e.skifer_n, i.mul(0.9)).b,
      o = F(e.snow_n, i.mul(0.35).add(V.mul(0.03))).b;
    ((r.colorNode = C(R(0.02, 0.012, 0.01), R(1, 0.22, 0.03).mul(5), A(0.58, 0.36, a).mul(o.mul(1.3)))),
      (r.maskNode = W(v, `glorS`).greaterThan(w(u.xy))),
      $(s, `glør`, n, r, t.length));
  } {
    let e = oi(),
      n = [],
      r = [];
    (t.forEach((e) => {
        for (let t = 0; t < 12; t++)
          (n.push([e.x, e.y + 0.1, e.z, e.r]), r.push([g(), g(), g(), 0.35 + g() * 0.4]));
      }),
      e.setAttribute(`aPos`, Q(n, 4)),
      e.setAttribute(`aRnd`, Q(r, 4)));
    let i = si(`gnister`),
      a = ie(V.mul(p.w).add(p.x));
    i.positionNode = b(() => {
      let e = p.y.mul(6.28).add(a.mul(3)),
        t = d.w.mul(0.5).mul(p.z).add(a.mul(0.35)),
        n = R(
          H(e).mul(t).sub(a.mul(a).mul(1.1).mul(at)),
          a.mul(2.6),
          k(e)
          .mul(t)
          .add(k(a.mul(9).add(p.z.mul(6))).mul(0.1)),
        ),
        r = B(0.014).mul(a.oneMinus().mul(0.8).add(0.3));
      return d.xyz
        .add(n)
        .add(li.mul(c.x.mul(r)))
        .add(ui.mul(c.y.mul(r).mul(1.7)));
    })();
    let o = W(a, `gnistK`);
    ((i.colorNode = C(R(1, 0.75, 0.3).mul(9), R(1, 0.16, 0.02).mul(4), o)),
      (i.opacityNode = A(1, 0.2, c.xy.length())
        .mul(A(0, 0.06, o))
        .mul(A(1, 0.7, o))
        .mul(W(v, `gnistS`))),
      ($(s, `gnister`, e, i, n.length).renderOrder = 5));
  } {
    let e = new E().copy(new ee(0.62, 0.52, 1.5, 6));
    e.setAttribute(
      `aPos`,
      Q(
        n.map((e) => [e.x, e.y, e.z, e.r]),
        4,
      ),
    );
    let t = new _({
      fog: !1
    });
    ((t.name = `lyktekjerne`), (t.positionNode = ot((e, t) => t.mul(d.w).add(d.xyz))));
    let r = W(c.y, `lyktY`);
    ((t.colorNode = C(
        R(1, 0.62, 0.2).mul(4.2),
        R(1, 0.36, 0.06).mul(2.4),
        A(0.1, 0.8, D(r.add(0.15))),
      ).mul(y(W(d.x.add(d.z), `lyktF`)))),
      (t.maskNode = W(v, `lyktS`).greaterThan(w(u.xy))),
      $(s, `lyktekjerner`, e, t, n.length));
    let i = oi(),
      a = si(`lykteskjær`);
    (i.setAttribute(
        `aPos`,
        Q(
          n.map((e) => [e.x, e.y, e.z, e.r * 6.5]),
          4,
        ),
      ),
      (a.positionNode = b(() => {
        let e = m(O.sub(d.xyz));
        return d.xyz
          .add(e.mul(0.28))
          .add(li.mul(c.x.mul(d.w)))
          .add(ui.mul(c.y.mul(d.w)));
      })()));
    let o = se(M(0).mul(2).sub(1));
    ((a.colorNode = R(1, 0.46, 0.13).mul(y(W(d.x.add(d.z), `skjaerF`)))),
      (a.opacityNode = A(1, 0, o)
        .pow(2.4)
        .mul(0.42)
        .mul(W(v, `skjaerS`))
        .mul(ut ? ut(0.4) : B(1))),
      ($(s, `lykteskjær`, i, a, n.length).renderOrder = 3));
  } {
    let e = oi(),
      t = Array.from({
        length: 520
      }, () => [g(), g(), g(), g()]);
    (e.setAttribute(`aRnd`, Q(t, 4)),
      e.setAttribute(
        `aPos`,
        Q(
          t.map(() => [0, 0, 0, 0]),
          4,
        ),
      ));
    let n = new _({
      transparent: !0,
      depthWrite: !1,
      fog: !1
    });
    n.name = `snø`;
    let r = R(34, 13, 34),
      i = b(() => {
        let e = V,
          t = p.xyz
          .mul(r)
          .add(
            R(
              e.mul(-0.75).add(k(e.mul(0.5).add(p.w.mul(20))).mul(0.7)),
              e.mul(p.w.mul(0.35).add(0.55)).negate(),
              e.mul(-0.3).add(H(e.mul(0.43).add(p.x.mul(20))).mul(0.6)),
            ),
          ),
          n = R(O.x, 0, O.z),
          i = o(t.sub(n), r).sub(r.mul(0.5));
        return R(n.x.add(i.x), o(t.y, r.y).add(O.y.sub(6).max(0)), n.z.add(i.z));
      })();
    n.positionNode = b(() => {
      let e = p.w.mul(0.014).add(0.012);
      return i
        .toVar()
        .add(li.mul(c.x.mul(e)))
        .add(ui.mul(c.y.mul(e)));
    })();
    let a = tn ? tn(J) : B(1),
      l = W(i.distance(O), `fnuggD`);
    ((n.colorNode = C(R(0.42, 0.55, 0.82), R(1.45, 1.22, 0.95), a)),
      (n.opacityNode = A(1, 0.25, c.xy.length())
        .mul(A(1.2, 3, l))
        .mul(A(17, 11, l))
        .mul(0.62)),
      ($(s, `snø`, e, n, 520).renderOrder = 3));
  } {
    let t = oi(),
      n = [],
      i = [];
    for (let e = 0; e < 110; e++) {
      let t = ((e + g()) / 110) * Math.PI * 2;
      (Math.abs(Math.sin(t)) < 0.3 && (t += 0.7),
        n.push([
          Math.sin(t) * (r.rx + 1),
          3.45 + g() * 0.15,
          Math.cos(t) * (r.rz + 1),
          0.45 + g() * 0.55,
        ]),
        i.push([g(), g(), g(), 0.22 + g() * 0.16]));
    }
    (t.setAttribute(`aPos`, Q(n, 4)), t.setAttribute(`aRnd`, Q(i, 4)));
    let a = new _({
      transparent: !0,
      depthWrite: !1,
      fog: !1
    });
    a.name = `snøfokk`;
    let o = ie(V.mul(p.w).add(p.x)),
      l = b(() =>
        d.xyz.add(
          R(
            o.mul(-3.6),
            o
            .mul(0.5)
            .sub(o.mul(o).mul(1.5))
            .add(k(o.mul(5).add(p.y.mul(6))).mul(0.1)),
            o.mul(-1.3),
          ),
        ),
      )();
    a.positionNode = b(() => {
      let e = d.w.mul(o.mul(0.9).add(0.5));
      return l.add(li.mul(c.x.mul(e).mul(1.7))).add(ui.mul(c.y.mul(e).mul(0.62)));
    })();
    let u = M(0).mul(2).sub(1),
      f = W(o, `fokkK`),
      m = W(
        A(
          0.15,
          0.9,
          k(V.mul(0.41).add(d.x.mul(0.1)).add(d.z.mul(0.07))).add(
            k(V.mul(0.97).add(d.z.mul(0.16))).mul(0.5),
          ),
        ),
        `fokkG`,
      ),
      h = F(
        e.snow_n,
        M(0)
        .mul(P(0.35, 0.16))
        .add(W(p.xy, `fokkR`))
        .add(P(f.mul(0.12), 0)),
      ).b;
    ((a.colorNode = C(R(0.42, 0.55, 0.82), R(1.3, 1.1, 0.88), tn ? tn(J) : B(1))),
      (a.opacityNode = A(1, 0.1, u.length())
        .mul(A(0.36, 0.72, h))
        .mul(A(0, 0.12, f))
        .mul(A(1, 0.35, f))
        .mul(m)
        .mul(at)
        .mul(0.42)
        .mul(ut ? ut(0.5) : B(1))),
      ($(s, `snøfokk`, t, a, 110).renderOrder = 3));
  } {
    let e = new E();
    (e.setAttribute(
        `position`,
        new h(
          [
            0, 0, 0.45, 0, 0, -0.35, 1, 0.06, -0.1, 1.9, 0, -0.42, 0, 0, 0.45, 0, 0, -0.35, -1, 0.06, -0.1,
            -1.9, 0, -0.42,
          ],
          3,
        ),
      ),
      e.setIndex([0, 1, 2, 1, 3, 2, 4, 6, 5, 5, 6, 7]),
      e.setAttribute(
        `aPos`,
        Q(
          Array.from({
            length: 9
          }, (e, t) => (t < 5 ? [-150, 30, -90, 42] : [60, 62, -190, 38])),
          4,
        ),
      ),
      e.setAttribute(
        `aRnd`,
        Q(
          Array.from({
            length: 9
          }, (e, t) => [t * 1.3 + g() * 0.5, g(), g(), g()]),
          4,
        ),
      ));
    let t = new _({
      side: 2,
      fog: !1
    });
    ((t.name = `fugler`),
      (t.positionNode = ot((e, t) => {
        let n = e.mul(0.075).add(p.x),
          r = d.w.add(p.y.mul(16)),
          i = k(e.mul(p.w.add(2.6)).add(p.z.mul(20))).mul(A(0.2, 0.8, k(e.mul(0.35).add(p.z.mul(12))))),
          a = R(t.x, t.y.add(D(t.x).mul(i.mul(0.42).add(0.08))), t.z).mul(1.5);
        return R(
          d.x
          .add(H(n).mul(r))
          .add(a.z.mul(k(n).negate()))
          .add(a.x.mul(H(n))),
          d.y
          .add(p.z.mul(12))
          .add(k(n.mul(2)).mul(4))
          .add(a.y),
          d.z
          .add(k(n).mul(r))
          .add(a.z.mul(H(n)))
          .add(a.x.mul(k(n))),
        );
      })));
    let n = J.sub(O),
      r = n.length();
    ((t.colorNode = un(R(0.055, 0.06, 0.085), n.div(r), r, J)), $(s, `fugler`, e, t, 9));
  }
  return s;
}
var ta = globalThis.__arenaOpts ?? {},
  na = (e) => e.catch((e) => (console.warn(`løvegården:`, e.message), null));

function ra(e, n) {
  let r = e.geometry,
    i = r.index.array,
    a = r.attributes.position,
    o = e.userData.quant ?? new z(),
    s = a.count,
    c = new Float32Array(s * 3),
    l = new t(),
    u = new Map();
  for (let e = 0; e < s; e++)
    l.fromBufferAttribute(a, e)
    .applyMatrix4(o)
    .toArray(c, e * 3);
  for (let e = 0; e < i.length; e += 3) {
    let t = i[e] * 3,
      r = i[e + 1] * 3,
      a = i[e + 2] * 3,
      o = n((c[t] + c[r] + c[a]) / 3, (c[t + 2] + c[r + 2] + c[a + 2]) / 3),
      s = u.get(o);
    (s || u.set(o, (s = [])), s.push(i[e], i[e + 1], i[e + 2]));
  }
  return [...u].map(([e, t]) => {
    let n = new q();
    n.userData.zone = e;
    for (let e in r.attributes) n.setAttribute(e, r.attributes[e]);
    n.setIndex(new j(new Uint32Array(t), 1));
    let i = new ce();
    for (let e of t) i.expandByPoint(l.fromBufferAttribute(a, e));
    return ((n.boundingBox = i), (n.boundingSphere = i.getBoundingSphere(new d())), n);
  });
}
var ia = 9.18,
  aa = -0.08135999999999988;

function oa(e) {
  let n = e.geometry,
    r = n.index.array,
    i = n.attributes.position,
    a = e.userData.quant ?? new z(),
    o = i.count,
    s = new Float32Array(o * 3),
    c = new t(),
    l = new z(),
    u = [];
  for (let e = 0; e < o; e++)
    c.fromBufferAttribute(i, e)
    .applyMatrix4(a)
    .toArray(s, e * 3);
  for (let e of [-1, 1])
    for (let t of [-1, 1]) {
      let i = -0.412 * e,
        a = -0.911 * t,
        o = [];
      for (let n = 0; n < r.length; n += 3) {
        let c = 0,
          l = 0,
          u = 0;
        for (let e = 0; e < 3; e++) {
          let t = r[n + e] * 3;
          ((c += s[t] / 3), (l += s[t + 1] / 3), (u += s[t + 2] / 3));
        }
        ((c -= 10.4 * e), (u -= 34.443 * t));
        let d = c * i + u * a;
        l < 3.2 &&
          d > -0.3 &&
          d < 0.45 &&
          Math.abs(c * a - u * i) < 1.7 &&
          o.push(r[n], r[n + 1], r[n + 2]);
      }
      l.makeTranslation(9.2 * e, 0, 35.518640000000005 * t)
        .multiply(new z().makeRotationY(Math.atan2(-e, 0) - Math.atan2(i, a)))
        .multiply(new z().makeTranslation(-10.4 * e, 0, -34.443 * t));
      let c = new q();
      for (let e of [`position`, `normal`, `uv`, `uv1`, `color`]) {
        let t = n.attributes[e];
        if (!t) continue;
        let r = new Float32Array(o.length * t.itemSize);
        (o.forEach((n, i) => {
            for (let a = 0; a < t.itemSize; a++)
              r[i * t.itemSize + a] = e === `position` ? s[n * 3 + a] : t.getComponent(n, a);
          }),
          c.setAttribute(e, new j(r, t.itemSize)));
      }
      c.applyMatrix4(l);
      let d = c.attributes.position;
      for (let t = 0; t < d.count; t++)
        d.setX(t, d.getX(t) + e * 0.24 * Math.min(1, Math.max(0, (0.65 - d.getY(t)) / 0.6)));
      u.push(c);
    }
  return U(u);
}
async function sa(e, {
  dir: t,
  layout: r
}) {
  nt({
    zenith: [0.1, 0.26, 0.62],
    horizon: [0.66, 0.86, 1.15],
    ground: [0.4, 0.42, 0.5],
    up: [0.7, 1.08, 2.05],
    down: [0.62, 0.62, 0.74],
  });
  let {
    BASE: i,
    tex: a,
    glb: o,
    json: s,
    floats: c
  } = on(t), {
      scene: d
    } = e,
    f = new l();
  f.name = `arena`;
  let m = new l();
  ((m.name = `arena-statisk`), f.add(m));
  let h = {},
    g = (e, t) =>
    a(e, t).then((t) => {
      h[e] = t;
    }),
    [v, b, S, ee, te, T, E] = await Promise.all([
      o(`land`),
      o(`arena`),
      o(`traer`),
      s(`trees.json`),
      s(`arena.json`),
      c(`height.bin`),
      na(rt(i)),
      g(`sky`, {
        srgb: !0,
        mips: !1
      }),
      g(`fjell`),
      g(`snow_n`, {
        repeat: !0
      }),
      g(`fane`, {
        srgb: !0
      }),
      g(`gulv`, {
        aniso: 16
      }),
      g(`gulv_maske`),
      ...[`lys`, `skifer`].flatMap((e) => [
        g(e + `_c`, {
          srgb: !0,
          repeat: !0
        }),
        g(e + `_n`, {
          repeat: !0
        }),
      ]),
      ...[`mur`, `pryd`, `statue`].flatMap((e) => [
        g(e + `_c`, {
          srgb: !0
        }),
        g(e + `_n`),
        g(e + `_orm`),
      ]),
      na(g(`lm_static`, {
        aniso: 4
      })),
      na(g(`lm_ground`, {
        aniso: 4
      })),
    ]),
    D = new it();
  (E && (D.sh = E), D.scale3.value.setScalar(1), f.add(D));
  let {
    nx: O,
    nz: k,
    hx: j,
    hz: P
  } = te.height,
    ie = (e, t) => {
      let n = Math.min(O - 1.001, Math.max(0, ((e + j) / (2 * j)) * (O - 1))),
        r = Math.min(k - 1.001, Math.max(0, ((t + P) / (2 * P)) * (k - 1))),
        i = n | 0,
        a = r | 0,
        o = n - i,
        s = r - a,
        c = a * O + i;
      return (T[c] * (1 - o) + T[c + 1] * o) * (1 - s) + (T[c + O] * (1 - o) + T[c + O + 1] * o) * s;
    },
    F = G(new ae(1, 1, 1, 1)),
    I = G(new y(1, 1)),
    se = G(new y(1, 1)),
    ce = J.x.greaterThan(0),
    le = J.z.greaterThan(0),
    L = (e, t) => ((e.maskNode = t.greaterThan(w(u.xy))), (e.maskShadowNode = ne(!0)), e),
    z = p(le, p(ce, F.w, F.z), p(ce, F.y, F.x)),
    V = (e) =>
    p(e.abs().greaterThan(46.4), p(e.greaterThan(0), se.x, se.y), p(e.greaterThan(0), I.x, I.y)),
    H = V(J.z),
    W = (e, t, n) => N(e, A(n, t, J.y)),
    ue = W(z, 0.36, 0.5),
    de = J.z.abs().greaterThan(46.4).and(J.x.abs().lessThan(5)),
    q = J.z.abs().greaterThan(38.3),
    et = N(
      W(H, p(de, B(1), p(q, B(1.55), B(-0.3))), p(de, B(1.1), p(q, B(1.8), B(-0.1)))),
      n(ia, J.x.abs()),
    ),
    ot = (e) => e.abs().greaterThan(34.6).and(e.abs().lessThan(50)),
    st = (e) =>
    p(
      ot(e.z).and(e.y.greaterThan(p(e.z.abs().greaterThan(46.4), B(1.5), B(2.1)))),
      V(e.z),
      p(
        e.y.greaterThan(4).and(e.z.abs().lessThan(30)),
        p(e.z.greaterThan(0), p(e.x.greaterThan(0), F.w, F.z), p(e.x.greaterThan(0), F.y, F.x)),
        B(1),
      ),
    ),
    Y = (e, t = {}) =>
    ri({
      c: h[e + `_c`],
      n: h[e + `_n`],
      orm: h[e + `_orm`],
      dn: e === `mur` ? h.lys_n : null,
      snow: h.snow_n,
      lm: h.lm_static,
    }, {
      name: e,
      ...t
    }, ),
    X = {
      mur: {
        snow: 1
      },
      pryd: {
        snow: 0,
        floor: 0.24
      },
      statue: {
        snow: 0,
        floor: 0.42,
        ao: 0.5
      }
    },
    ut = {
      gulv: ai({
        ...h,
        maske: h.gulv_maske,
        lm: h.lm_ground,
        under: nn(p(le, I.x, I.y))
      })
    },
    tn = (e, t) => {
      if (t < -62) return 30;
      let n = r.pillars.findIndex((n) => Math.hypot(e - n.x, t - n.z) < n.baseRadius + 1.2);
      return n >= 0 ?
        20 + n :
        Math.abs(e) < 10.4 && Math.abs(t) > 33.4 && Math.abs(t) < 50 ?
        t > 0 ?
        10 :
        11 :
        Math.floor((Math.atan2(e / r.bounds.rx, t / r.bounds.rz) / Math.PI + 1) * 5 + 0.5) % 10;
    },
    rn = (e, t, n, r, i = !0) => {
      let a = new K(t, n);
      return (
        (a.receiveShadow = !0),
        (a.castShadow = i),
        e.userData.quant?.decompose(a.position, a.quaternion, a.scale),
        (a.name = r),
        m.add(a),
        a
      );
    };
  for (let e of [`mur`, `pryd`, `statue`]) {
    let t = {},
      n = (n) => {
        let r = n >= 30 ? `borg` : n >= 20 ? `hinder` : n >= 10 ? `port` : `mur`;
        return (t[r] ??=
          r === `hinder` ?
          L(Y(e, X[e]), ue) :
          r === `port` ?
          L(Y(e, X[e]), et) :
          r === `borg` ?
          ca(Y(e, X[e])) :
          Y(e, X[e]));
      };
    for (let t of ra(b[e], tn))
      rn(b[e], t, n(t.userData.zone), e + `-` + t.userData.zone, t.userData.zone < 30);
  }
  rn(b.ground, b.ground.geometry, ut.gulv, `gulv`, !1);
  {
    let e = r.pillars.map((e) =>
        new re(e.baseRadius - 0.3, 36).rotateX(-Math.PI / 2).translate(e.x, 0.37, e.z),
      ),
      t = new K(U(e), ti(h));
    ((t.name = `lokk`), (t.receiveShadow = !0), m.add(t));
  } {
    let e = J,
      t = e.z.abs().sub(aa),
      n = H.lessThan(0.99),
      r = Y(`mur`, X.mur);
    ((r.name = `murende`),
      (r.maskNode = n
        .and(e.y.lessThan(3.12))
        .and(t.greaterThan(C(B(34.7), B(34.97), A(0.05, 0.65, e.y))))
        .and(
          t.lessThan(C(B(36.47), B(36.26), A(0.05, 1.2, e.y)).sub(e.x.abs().sub(9.15).max(0).mul(1.1))),
        )));
    let i = ni(h);
    i.maskNode = n;
    let a = new x(
        [
          [34.64, 3.3],
          [34.7, 3.41],
          [34.8, 3.47],
          [34.9, 3.5],
          [35, 3.52],
          [35.2, 3.55],
          [36, 3.56],
          [36.2, 3.54],
          [36.38, 3.51],
          [36.48, 3.46],
          [36.57, 3.4],
          [36.61, 3.3],
          [36.55, 3.18],
          [36.45, 3.11],
          [36.28, 3.03],
          [34.92, 3.03],
          [34.8, 3.09],
          [34.7, 3.17],
        ].map(([e, t]) => new y(e + aa, t)),
      ),
      o = [];
    for (let e of [-1, 1])
      for (let t of [-1, 1]) {
        let n = new tt(a),
          r = n.attributes.position,
          i = n.attributes.normal,
          s = n.index.array;
        for (let n = 0; n < r.count; n++)
          (r.setXYZ(n, e * 9.17, r.getY(n), t * r.getX(n)), i.setXYZ(n, -e, 0, 0));
        if (e * t < 0)
          for (let e = 0; e < s.length; e += 3)[s[e], s[e + 1]] = [s[e + 1], s[e]];
        o.push(n);
      }
    for (let [e, t] of [
        [oa(b.mur), r],
        [U(o), i],
      ]) {
      let n = new K(e, t);
      ((n.name = t.name), (n.receiveShadow = !0), m.add(n));
    }
  } {
    let e = new _({
      fog: !1,
      side: 2
    });
    e.name = `vinduer`;
    let t = M(0).mul(2).sub(1);
    ((e.colorNode = C(
          R(1, 0.6, 0.2).mul(2.3),
          R(1, 0.3, 0.05).mul(1.1),
          A(0.1, 1.1, t.sub(R(0, 0.35, 0).xy).length()),
        )
        .mul(oe().r)
        .mul(A(0.05, 0.11, t.x.abs()).mul(0.85).add(0.15))
        .mul(A(0.02, 0.05, t.y.sub(0.45).abs()).mul(0.8).add(0.2))),
      L(e, p(ot(J.z), H, B(1))),
      (rn(b.glod, b.glod.geometry, e, `vinduer`, !1).receiveShadow = !1));
  }
  let sn = L(
      ri({
        c: h.pryd_c,
        n: h.pryd_n,
        orm: h.pryd_orm
      }, {
        name: `gitter`,
        snow: 0,
        probes: !0
      }),
      H,
    ),
    Z = lt({
        gateLower: {
          geometry: or(b.gateLower)
        },
        gateUpper: {
          geometry: or(b.gateUpper)
        }
      },
      sn,
      r.gates.map((e) => ({
        ...e,
        z: Math.sign(e.z) * 35.88
      })),
    );
  (f.add(Z.root), f.add(en(te.banners, {
    blue: h.fane
  }, p(ot(J.z), H, B(1)))));
  let cn = dn(h);
  (f.add(cn),
    ar({
      T: h,
      models: v,
      root: f
    }),
    sr({
      models: S,
      list: ee,
      root: f
    }),
    ea({
      T: h,
      fires: te.fires,
      lanterns: te.lanterns,
      bounds: r.bounds,
      share: st,
      root: f
    }),
    ta.bygg?.({
      T: h,
      root: f,
      staticRoot: m,
      layout: r
    }),
    (f.userData.textures = Object.values(h)),
    d.add(f));
  let ln = 0;
  return {
    root: f,
    staticRoot: m,
    ambient: D,
    heightAt: ie,
    wind: at,
    lightScale: an,
    dust: [0.52, 0.58, 0.7],
    models: b,
    materials: ut,
    gates: Z,
    setActors(e) {
      dt.value = Math.min(16, e?.length ?? 0);
      for (let t = 0; t < 16; t++) {
        let n = e?.[t];
        n ? ct[t].set(n.x, n.z, n.r ?? 0.5, 1) : (ct[t].w = 0);
      }
    },
    fadePillars(e) {
      (F.value.fromArray(e), I.value.fromArray(e, 4), se.value.set(e[6] ?? 1, e[7] ?? 1));
    },
    openGates() {
      Z.open();
    },
    closeGates() {
      Z.close();
    },
    update(e, t) {
      ((ln += e), Z.update(e, ln), t && cn.position.copy(t.position));
    },
  };
}

function ca(e) {
  let t = J.sub(O),
    n = t.length();
  return ((e.fog = !1), (e.outputNode = de(un(g.rgb, t.div(n), n.mul(4.4), J), g.a)), e);
}
export {
  sa as createLovegarden
};