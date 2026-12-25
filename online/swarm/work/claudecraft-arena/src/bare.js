import {
  _ as e,
  s as t
} from './world-3qRJ45ut.js';
import {
  $ as n,
  $r as r,
  $t as i,
  At as a,
  Bt as o,
  Dt as s,
  En as c,
  F as l,
  Fn as u,
  Fr as d,
  Ft as f,
  Gt as p,
  In as m,
  Ir as h,
  J as g,
  Jt as _,
  K as v,
  Kr as y,
  L as b,
  Mt as x,
  Nn as S,
  Ot as C,
  P as w,
  Q as T,
  R as E,
  Rt as D,
  Sn as O,
  St as k,
  T as ee,
  Tt as te,
  Ur as ne,
  Vt as A,
  Wt as re,
  X as ie,
  Xn as ae,
  Xt as j,
  Y as oe,
  Zt as M,
  _t as N,
  an as P,
  at as se,
  bt as F,
  cn as I,
  ct as ce,
  ei as le,
  en as L,
  et as R,
  fn as ue,
  in as de,
  it as et,
  jr as tt,
  jt as z,
  ln as B,
  lr as nt,
  lt as V,
  nn as rt,
  nr as it,
  ot as H,
  q as at,
  rn as U,
  rt as ot,
  t as st,
  tn as ct,
  tr as lt,
  un as W,
  ur as G,
  vn as ut,
  vt as K,
  xn as dt,
  z as q,
  zt as J,
} from './nodes-CZbcYd5U.js';
import {
  n as en,
  t as tn
} from './meshopt_decoder.module-DcjYmQN6.js';
var nn = {
    min: [-34, 0.25, -50],
    max: [34, 9.25, 50],
    res: [35, 7, 51]
  },
  rn = class extends ae {
    constructor() {
      (super(0xffffff, 1),
        (this.type = `ArenaAmbientLight`),
        (this.isArenaAmbientLight = !0),
        (this.sh = null),
        (this.scale3 = U(new r(0.87, 0.74, 1.12))));
    }
    copy(e) {
      return (super.copy(e), (this.sh = e.sh), this);
    }
  },
  an = U(new O(0.055, 0.3, 0.52)),
  on = U(new O(0.42, 0.86, 0.8)),
  sn = U(new O(0.62, 0.3, 0.1)),
  cn = U(new O(0.75, 1.3, 1.45)),
  ln = U(new O(0.95, 0.5, 0.22));

function un({
  zenith: e = [0.055, 0.3, 0.52],
  horizon: t = [0.42, 0.86, 0.8],
  ground: n = [0.62, 0.3, 0.1],
  up: r = [0.75, 1.3, 1.45],
  down: i = [0.95, 0.5, 0.22],
} = {}) {
  (an.value.setRGB(...e),
    on.value.setRGB(...t),
    sn.value.setRGB(...n),
    cn.value.setRGB(...r),
    ln.value.setRGB(...i));
}
var dn = E(([e, t]) => {
    let n = e.y,
      r = t.mul(0.55).add(0.03),
      i = k(on, an, M(0, 0.75, n).pow(0.7));
    return k(sn, i, M(r.negate(), r, n)).mul(1.15);
  }),
  er = E(([e, t, n, r, i, a]) => {
    let o = e.xyz,
      s = t.xyz,
      c = n.xyz,
      l = r.xyz;
    return F(o.add(s.mul(a.y)).add(c.mul(a.z)).add(l.mul(a.x)), o.mul(0.12));
  }),
  tr = class extends b {
    static get type() {
      return `ArenaAmbientNode`;
    }
    setup(e) {
      let t = (e.material.userData?.irradianceNode ?? nr(this.light, J, a)).toVar();
      (e.context.irradiance.addAssign(t), e.context.radiance.addAssign(rr(t)));
    }
  },
  nr = (e, t, n) => {
    if (!e.sh) {
      let t = n.y.mul(0.5).add(0.5);
      return k(B(ln), B(cn), t).mul(1.25).mul(e.scale3);
    }
    let r = nn,
      i = B(...r.min),
      a = B(r.max[0] - r.min[0], r.max[1] - r.min[1], r.max[2] - r.min[2]),
      o = B(...r.res),
      s = t.add(n.mul(0.35)).sub(i).div(a).clamp(0, 1).mul(o.sub(1)).add(0.5).div(o),
      c = e.sh.map((e) => ct(e, s, 0));
    return er(c[0], c[1], c[2], c[3], t, n).mul(e.scale3);
  },
  rr = (e) => {
    let t = D.negate().reflect(C),
      r = n.mul(W(t, 0)).xyz.normalize(),
      i = K(e).div(2.4).clamp(0.05, 1.2);
    return dn(r, re).mul(i);
  };
ae.registerNode && rn.registerNode(tr);
async function ir(e) {
  let t = await fetch(e + `probes.bin`);
  if (!t.ok || /html/.test(t.headers.get(`content-type`) ?? ``)) throw Error(`ingen prober ennå`);
  let n = new Uint16Array(await t.arrayBuffer()),
    [r, i, a] = nn.res,
    o = r * i * a * 4;
  if (n.length !== o * 4) throw Error(`probefila har feil størrelse`);
  return [0, 1, 2, 3].map((e) => {
    let t = new c(n.slice(e * o, e * o + o), r, i, a);
    return (
      (t.format = tt),
      (t.type = m),
      (t.minFilter = t.magFilter = lt),
      (t.wrapS = t.wrapT = t.wrapR = dt),
      (t.unpackAlignment = 1),
      (t.needsUpdate = !0),
      t
    );
  });
}

function ar(e) {
  let t = `/` + e;
  return {
    BASE: t,
    tex: async function(
      e, {
        srgb: n = !1,
        repeat: r = !1,
        aniso: i = 8,
        mips: a = !0,
        ext: o = `webp`
      } = {},
    ) {
      let s = await fetch(`${t}tex/${e}.${o}`);
      if (!s.ok) throw Error(`Mangler tekstur ${e}`);
      let c = await createImageBitmap(await s.blob(), {
          premultiplyAlpha: `none`,
          colorSpaceConversion: `none`,
        }),
        l = new y(c);
      return (
        (l.name = e),
        (l.flipY = !1),
        (l.colorSpace = n ? h : ``),
        (l.wrapS = l.wrapT = r ? d : dt),
        (l.generateMipmaps = a),
        (l.minFilter = a ? it : lt),
        (l.anisotropy = i),
        (l.needsUpdate = !0),
        l
      );
    },
    glb: async function(e) {
      let n = new en();
      n.setMeshoptDecoder(tn);
      let r = await n.loadAsync(t + e + `.glb`),
        i = {};
      return (
        r.scene.updateMatrixWorld(!0),
        r.scene.traverse((e) => {
          e.isMesh &&
            (e.matrixWorld.equals(new nt()) || (e.userData.quant = e.matrixWorld.clone()),
              (i[e.name] = e));
        }),
        i
      );
    },
    json: async (e) => (await fetch(t + e)).json(),
    floats: async (e) => new Float32Array(await (await fetch(t + e)).arrayBuffer()),
  };
}
var or = U(1),
  sr = (e) => e.rgb.mul(e.rgb).mul(8).mul(or),
  cr = B(0.82, 1.2, 2.03),
  lr = B(1.15, 0.5, 0.3),
  ur = (e) =>
  k(lr, cr, e.y.mul(0.5).add(0.5)).add(B(0.35, 0.25, 0.15).mul(e.dot(B(-0.55, 0.1, -0.45)).max(0))),
  dr = (e, t, n) => e.mul(R(ur(t).div(ur(n)), 0.45, 1.9)),
  ei = B(0.52, 0.205, 0.045);

function ti(
  e, {
    detail: t = 9,
    dStrength: n = 0.5,
    dNormal: r = 0.5,
    dust: i = 0.8,
    tintGain: o = 1.39,
    grade: c = [1, 1, 1],
    spec: u = 1,
    probes: d = !1,
    mean: f = null,
    bounce: p = 1,
    name: m = ``,
  } = {},
) {
  let h = new l();
  h.name = m;
  let g = P(0),
    _ = g.mul(t),
    v = L(e.c, g).rgb,
    y = L(e.orm, g),
    b = ue(),
    x = b.rgb.mul(o),
    S = e.dc ? L(e.dc, _).rgb : null,
    C = (f ? k(B(...f), v, b.a) : v).mul(x).mul(B(...c));
  if (S) {
    let t = K(S);
    C = C.mul(
      k(V(1), t.div(V(e.dMean ?? 0.2)).clamp(0.45, 1.7), V(n).mul(b.a).mul(y.b.mul(0.5).oneMinus())),
    );
  }
  if (i) {
    let e = J,
      t = M(0.95, 0, e.y.add(te(e.mul(1.7)).mul(0.35))).mul(i),
      n = M(0.55, 1, z.y).mul(0.3);
    C = k(C, ei.mul(0.62).add(C.mul(0.35)), R(t.mul(0.62).add(n), 0, 0.8));
  }
  h.colorNode = C;
  let w = L(e.n, g).xyz.mul(2).sub(1),
    T = w;
  if (e.dn) {
    let t = L(e.dn, _).xy.mul(2).sub(1).mul(r);
    T = B(w.xy.add(t), w.z);
  }
  if (
    ((h.normalNode = s(T.normalize().mul(0.5).add(0.5), I(1, -1))),
      (h.roughnessNode = y.g.clamp(0.2, 1)),
      (h.metalnessNode = y.b),
      (h.aoNode = y.r),
      e.lm && !d)
  ) {
    let t = M(-0.25, 0.95, a.dot(B(-0.74, 0.18, 0.64)));
    h.userData.irradianceNode = dr(sr(L(e.lm, P(1))), a, z).mul(
      k(B(1), k(B(0.74, 0.8, 0.98), B(1.95, 1.62, 1.18), t), p),
    );
  }
  return h;
}

function ni(e, {
  size: t = [88, 112],
  lm: n = !0
} = {}) {
  let r = new l();
  r.name = `bakke`;
  let i = J.xz,
    a = P(0),
    o = (e, t) =>
    I(e.x.mul(Math.cos(t)).sub(e.y.mul(Math.sin(t))), e.x.mul(Math.sin(t)).add(e.y.mul(Math.cos(t)))),
    s = (e, t) =>
    I(e.x.mul(Math.cos(t)).sub(e.y.mul(Math.sin(t))), e.x.mul(Math.sin(t)).add(e.y.mul(Math.cos(t)))),
    c = A(`vec2`, `bakkeNormal`),
    u = A(`vec4`, `bakkeFlate`);
  r.colorNode = E(() => {
    let t = et(i).toVar(),
      n = se(i).toVar(),
      r = N(t.length().mul(n.length()).sqrt().max(1e-5)).toVar(),
      l = (e, t, n, i = 2048) => L(e, t).level(r.add(Math.log2(i / n)).max(0)),
      d = (e, r, a, s = 0) =>
      L(e, (r ? o(i, r) : i).div(a).add(s)).grad((r ? o(t, r) : t).div(a), (r ? o(n, r) : n).div(a)),
      f = l(e.gravel_n, i.div(31), 31).b.toVar(),
      p = l(e.dirt_n, i.div(13).add(0.37), 13).b.toVar(),
      m = L(e.mask, a).level(r.add(4).max(0)).toVar(),
      h = 2.1,
      g = M(0.42, 0.58, p).toVar(),
      _ = B(0).toVar(),
      v = V(0).toVar(),
      y = I(0).toVar();
    (q(g.lessThan(1), () => {
        let t = g.oneMinus(),
          n = d(e.dirt_n, 0, 4.6).toVar();
        (_.addAssign(d(e.dirt_c, 0, 4.6).rgb.mul(t)),
          v.addAssign(n.b.mul(t)),
          y.addAssign(n.xy.mul(2).sub(1).mul(t)));
      }),
      q(g.greaterThan(0), () => {
        let t = d(e.dirt_n, h, 5.7, 0.31).toVar();
        (_.addAssign(d(e.dirt_c, h, 5.7, 0.31).rgb.mul(g)),
          v.addAssign(t.b.mul(g)),
          y.addAssign(s(t.xy.mul(2).sub(1), h).mul(g)));
      }));
    let b = l(e.dirt_n, o(i, 0.4).div(I(41, 27)), 33).b.toVar();
    _.mulAssign(B(1.06, 1.13, 1).mul(k(B(0.8, 0.72, 0.62), B(1.12, 1.1, 1.04), M(0.36, 0.62, b))));
    let x = L(e.dirt2_c, o(i, 0.35).div(9.4)).rgb,
      S = l(e.dirt2_c, o(i, 2.5).div(27).add(0.23), 27).rgb,
      C = k(x, S, 0.5)
      .div(B(0.418, 0.129, 0.032))
      .clamp(0.25, 2.2);
    _.mulAssign(
      k(
        B(1),
        C,
        M(0.3, 0.62, p.mul(0.5).add(b.mul(0.5)))
        .mul(0.5)
        .add(0.62),
      ),
    );
    let w = m.g.mul(0.9).add(f.sub(0.5).mul(0.35)).toVar(),
      T = V(0).toVar();
    q(w.greaterThan(0.52 - 0.375), () => {
      let t = d(e.gravel_n, 0, 3.4).toVar();
      (T.assign(M(0.52, 0.78, w.add(t.b.sub(0.5).mul(0.75)))),
        q(T.greaterThan(0), () => {
          (_.assign(k(_, d(e.gravel_c, 0, 3.4).rgb.mul(B(1.1, 1.16, 1)), T)),
            v.assign(k(v, t.b, T)),
            y.assign(k(y, t.xy.mul(2).sub(1).mul(1.1), T)));
        }));
    });
    let E = i.length().toVar(),
      D = E.sub(7.5).abs().min(E.sub(10.5).abs()).toVar();
    (_.mulAssign(
        M(0.8, 0.42, D.add(p.sub(0.5).mul(0.35)))
        .mul(-0.62)
        .add(1),
      ),
      _.mulAssign(k(B(1), B(0.9, 0.85, 0.8), m.b.mul(0.8))));
    let O = M(0.05, 0.5, m.b).mul(T.oneMinus()).mul(0.85).toVar();
    q(O.greaterThan(0), () => {
      let t = M(0.45, 0.55, f),
        n = d(e.foot_n, 0, 5).toVar(),
        r = d(e.foot_n, 1.1, 6.3, 0.5).toVar(),
        i = k(n.b, r.b, t).sub(0.5).mul(2),
        a = k(n.xy.mul(2).sub(1), s(r.xy.mul(2).sub(1), 1.1), t);
      (y.addAssign(a.mul(O).mul(0.9)), _.mulAssign(i.mul(O).mul(0.24).add(1)));
    });
    let ee = m.r.sub(v.sub(0.5).mul(0.2)).add(p.sub(0.5).mul(0.22)).toVar();
    return (
      q(ee.greaterThan(0.12 - 0.17), () => {
        let t = d(e.grass_n, 0, 2.6).toVar(),
          n = ee.add(t.b.sub(0.5).mul(0.34)).toVar(),
          r = M(0.4, 0.56, n).toVar(),
          a = M(0.12, 0.42, n).mul(r.oneMinus());
        (_.mulAssign(a.mul(-0.3).add(1)),
          q(r.greaterThan(0), () => {
            let n = k(d(e.grass_c, 0, 2.6).rgb, d(e.grass_c, 1.7, 3.3).rgb, M(0.4, 0.6, p)),
              a = ri(i, f).mul(K(n).div(0.19).clamp(0.4, 1.7));
            (_.assign(k(_, a, r)),
              y.assign(k(y, t.xy.mul(2).sub(1).mul(0.8), r)),
              v.assign(k(v, t.b, r)));
          }));
      }),
      c.assign(y),
      u.assign(W(v, T, f, D)),
      _
    );
  })();
  let d = z.add(B(c.x, 0, c.y.negate()).mul(0.85)).normalize(),
    f = u.x,
    p = u.y,
    m = u.w;
  return (
    (r.normalNode = T.mul(W(d, 0)).xyz.normalize()),
    (r.roughnessNode = k(V(0.95), V(0.8), f).sub(p.mul(0.05))),
    (r.metalnessNode = V(0)),
    (r.aoNode = M(-0.15, 0.45, f).mul(0.45).add(0.55)),
    n &&
    (r.userData.irradianceNode = dr(
      F(
        sr(L(e.lm, a)),
        B(0.62, 0.86, 1.42).mul(e.under ? F(M(1.3, 0.7, m), e.under) : M(1.3, 0.7, m)),
      ),
      d,
      z,
    )),
    r
  );
}
var ri = (e, t) => k(B(0.165, 0.235, 0.016), B(0.345, 0.365, 0.028), M(0.3, 0.72, t));

function ii(e, t, n) {
  let r = new w();
  r.name = `søylefot`;
  let i = g(`fot`, `vec3`),
    a = J.xz.mul(0.42).add(i.z.mul(0.37)),
    o = i.x.abs().max(1e-4),
    s = M(0, 0.055, i.y),
    c = M(3, 2.6, o),
    l = L(e.block_c, a).rgb,
    u = L(e.block_n, a).xy.mul(2).sub(1),
    d = B(0.5, 0.43, 0.42).mul(u.dot(I(-0.55, 0.45)).mul(1.1).add(1).clamp(0.6, 1.5));
  r.colorNode = l
    .mul(B(1.72, 1.36, 1.34))
    .mul(d)
    .mul(i.z.mul(0.28).add(0.86))
    .mul(s.mul(0.62).add(0.38))
    .mul(c.mul(0.25).add(0.75));
  let f = [],
    p = [],
    m = [],
    h = [],
    _ = 2.9 / Math.cos(Math.PI / 8),
    v = 1.15,
    y = 7,
    b = () => (y = (y * 16807) % 0x7fffffff) / 0x7fffffff;
  for (let e of t) {
    let t = (t, r) => {
        let i = t.reduce((e, t) => e + t[0], 0) / t.length,
          a = t.reduce((e, t) => e + t[1], 0) / t.length;
        for (let o = 0; o < t.length; o++) {
          let s = t[o],
            c = t[(o + 1) % t.length],
            l = Math.hypot(c[0] - s[0], c[1] - s[1]),
            u = Math.abs((c[0] - s[0]) * (s[1] - a) - (s[0] - i) * (c[1] - s[1])) / l;
          for (let [t, o, l] of [
              [i, a, u],
              [c[0], c[1], 0],
              [s[0], s[1], 0],
            ])
            (f.push(e.x + t, n, e.z + o), p.push(0, 1, 0), m.push(t, o), h.push(Math.hypot(t, o), l, r));
        }
      },
      r = (e, t) => [Math.cos(t) * e, Math.sin(t) * e],
      i = b() * 0.5;
    t(
      Array.from({
        length: 8
      }, (e, t) => r(v, ((t + 0.5) * Math.PI) / 4)),
      b(),
    );
    for (let e = 0; e < 8; e++) {
      let n = ((e - 0.5) * Math.PI) / 4,
        a = ((e + 0.5) * Math.PI) / 4;
      t([r(v, n), r(_, n), r(_, a), r(v, a)], (b() + i) % 1);
    }
  }
  let x = new ut();
  (x.setAttribute(`position`, new S(f, 3)),
    x.setAttribute(`normal`, new S(p, 3)),
    x.setAttribute(`uv`, new S(m, 2)),
    x.setAttribute(`fot`, new S(h, 3)));
  let C = new G(x, r);
  return ((C.name = `søylefot`), (C.receiveShadow = !1), (C.castShadow = !1), C);
}
var Y = U(new r()),
  X = new O();

function ai({
  dirToSun: e,
  color: t,
  intensity: n = 5
}) {
  (Y.value.set(...e).normalize(), X.set(t).multiplyScalar(n));
}
ai(e.sun);
var oi = Array.from({
    length: 16
  }, () => new le(0, 0, 0.5, 0)),
  si = de(oi, `vec4`),
  ci = U(1),
  li = U(0, `int`),
  Z = (e, t, n) => U(new O(e / 255, t / 255, n / 255).convertSRGBToLinear()),
  Q = {
    s0: Z(120, 247, 222),
    s1: Z(64, 236, 220),
    s2: Z(10, 186, 212),
    s3: Z(6, 128, 192),
    s4: Z(6, 82, 155),
    s5: Z(5, 54, 114),
    gain: U(0.9),
    glow: U(new O().setRGB(1, 0.8, 0.42)),
    haze: U(new O().setRGB(0.035, 0.4, 0.62)),
    drift: U(1e-4),
  },
  ui = (18.6 * Math.PI) / 180,
  di = (10.6 * Math.PI) / 180,
  ea = (4.45 * Math.PI) / 180,
  ta = new r(Math.sin(ui) * Math.cos(di), Math.sin(di), -Math.cos(ui) * Math.cos(di)),
  na = E(([e, t]) => {
    let n = F(H(t, Y), 0),
      r = M(0.75, 0.1, F(t.y, 0)).mul(0.6).add(0.4);
    return k(
      k(e, F(e, B(0.2, 0.72, 0.74)), o(n, 5).mul(0.62).mul(r)),
      B(1.02, 0.94, 0.62),
      o(n, 14).mul(0.34).mul(r).add(o(n, 70).mul(0.55)).clamp(0, 1),
    );
  }),
  ra = E(([e]) => {
    let t = F(e.y, 0),
      n = k(k(Q.s0, Q.s1, M(0.02, 0.135, t)), Q.s2, M(0.125, 0.205, t));
    return na(
      k(k(k(n, Q.s3, M(0.19, 0.285, t)), Q.s4, M(0.27, 0.46, t)), Q.s5, M(0.45, 0.9, t)).mul(Q.gain),
      e,
    );
  }),
  ia = E(([e, t, n, r]) => {
    let i = x(B(t.x, F(t.y, 0.02), t.z)),
      a = F(H(i, Y), 0),
      s = V(1).sub(n.sub(80).max(0).div(r).negate().exp()),
      c = k(B(0.045, 0.215, 0.43), k(Q.haze, ra(i), 0.55), M(180, 620, n)).add(
        Q.glow.mul(o(a, 5)).mul(0.09),
      );
    return k(e, c, R(s, 0, 0.86));
  }),
  aa = 16,
  oa = 8192,
  sa = 1 / (1 - Math.exp(-2.5)),
  ca = (e, t) => {
    let n = at(t.x, t.z.negate())
      .div(Math.PI * 2)
      .add(rt.mul(Q.drift))
      .fract()
      .mul(2),
      r = i(1, n),
      a = n
      .sub(r)
      .mul(8160 / oa)
      .add(aa / oa),
      o = v(R(t.y, 0, 1))
      .mul(180 / Math.PI)
      .div(-22)
      .exp()
      .oneMinus()
      .mul(sa)
      .clamp(0.002, 0.996);
    return L(e, I(a, r.add(1).sub(o).mul(0.5))).level(0);
  },
  la = (e, t, n, r, i, a) => {
    let o = e.sub(I(t, n)).length().sub(r);
    return M(V(a), V(0), o).mul(M(V(-i), V(0), o));
  };

function ua(e) {
  let t = new w({
      side: 1,
      depthWrite: !1,
      fog: !1
    }),
    n = new r(0, 1, 0).cross(ta).normalize().negate(),
    i = new r().crossVectors(n, ta),
    a = B(...ta.toArray());
  t.colorNode = E(() => {
    let t = x(J.sub(ie)).toVar(),
      r = ca(e.sky, t).toVar(),
      o = M(0.8, 0.93, t.y),
      s = k(r.rgb, Q.s5, o).mul(Q.gain).toVar(),
      c = r.a.mul(o.oneMinus()),
      l = I(H(t, B(...n.toArray())), H(t, B(...i.toArray())))
      .div(Math.sin(ea))
      .toVar(),
      u = l.length(),
      d = M(0.2, 0.5, H(t, a)),
      f = M(1, 0.988, u).mul(d),
      p = L(e.moon, I(l.x.mul(0.495).add(0.5), l.y.mul(-0.495).add(0.5))).level(0).rgb,
      m = K(p),
      h = l.x
      .mul(-0.78)
      .add(l.y.mul(0.42))
      .add(
        F(V(1).sub(u.mul(u)), 0)
        .sqrt()
        .mul(0.46),
      ),
      g = M(-0.62, 0.72, h),
      _ = k(
        k(B(0.012, 0.34, 0.42), B(0.1, 0.62, 0.52), m),
        k(B(0.1, 0.74, 0.5), B(0.5, 1.1, 0.62), M(0.08, 0.6, m)),
        g,
      ).add(
        B(0.3, 0.34, 0.2)
        .mul(M(0.9, 0.995, u))
        .mul(M(0, 0.7, h)),
      ),
      v = M(-0.55, -1.05, l.y.sub(l.x.mul(0.35))).mul(0.55),
      y = L(e.dirt_n, I(at(l.y, l.x).mul(0.55), u.mul(0.35))).level(2).b,
      b = M(2.1, 0.98, u).pow(2.2).mul(0.42),
      S = la(l, 0.15, 0.09, 1.34, 0.06, 0.014)
      .mul(M(-1.15, 0.3, l.x.mul(0.75).add(l.y.mul(0.55))))
      .mul(M(0.3, 0.52, y).mul(0.45).add(0.55))
      .add(
        la(l, 0.15, 0.09, 1.34, 0.42, 0.012)
        .mul(M(-0.6, 0.9, l.x.mul(0.75).add(l.y.mul(0.55))))
        .mul(0.2),
      )
      .add(
        la(l, 0.26, 0.16, 1.58, 0.028, 0.01)
        .mul(M(-0.2, 1.1, l.x.mul(0.6).add(l.y.mul(0.8))))
        .mul(0.55),
      ),
      C = B(0.34, 0.92, 0.66);
    (s.addAssign(C.mul(b.mul(0.34)).mul(d).mul(f.oneMinus())),
      s.assign(k(s, B(0.62, 1.05, 0.8), S.mul(0.92).mul(d).mul(f.oneMinus()).clamp(0, 1))),
      s.assign(k(s, _, f.mul(v.oneMinus()))));
    let w = c.mul(M(0.9, -0.6, l.y).mul(0.75).add(0.25));
    return (
      s.assign(k(s, r.rgb.mul(Q.gain), w.mul(M(1.7, 1, u)).mul(d))),
      s.assign(na(s, t)),
      s.assign(k(k(Q.haze, s, 0.5), s, M(-0.05, 0.02, t.y))),
      s
    );
  })();
  let o = new G(new ne(1500, 64, 32), t);
  return (
    (o.name = `himmel`),
    (o.frustumCulled = !1),
    (o.renderOrder = -10),
    (o.onBeforeRender = () => {}),
    o
  );
}
var $ = Object.values(Object.assign({
    '../render/nodes.js': st
  }))[0],
  da = $?.movingPosition ?? ((e) => E(() => e(rt, f.toConst()))());
da.time = rt;
var eo = $?.cloudShadow ?? null,
  to = $?.sunAt ?? null,
  no = $?.softFade ?? null,
  ro = 14,
  io = 22;

function ao(e, t, n = V(1)) {
  let r = new u();
  r.name = `bannere`;
  for (let i of [`red`, `blue`]) {
    let a = e.filter((e) => e.kind === i);
    if (!a.length) continue;
    let o = [],
      s = [],
      c = [],
      u = [],
      d = [],
      f = 0;
    a.forEach((e, t) => {
      let n = Math.cos(e.yaw),
        r = Math.sin(e.yaw);
      for (let i = 0; i <= io; i++)
        for (let a = 0; a <= ro; a++) {
          let l = a / ro,
            d = i / io,
            f = (l - 0.5) * e.w;
          (o.push(e.x + f * n, e.y - d * e.h, e.z - f * r),
            s.push(l, d),
            u.push(r, 0, n),
            c.push(t * 1.7 + e.x * 0.1, e.h, e.w, 0));
        }
      for (let e = 0; e < io; e++)
        for (let t = 0; t < ro; t++) {
          let n = f + e * 15 + t,
            r = n + ro + 1;
          d.push(n, r, n + 1, n + 1, r, r + 1);
        }
      f += 345;
    });
    let m = new ut();
    (m.setAttribute(`position`, new S(o, 3)),
      m.setAttribute(`uv`, new S(s, 2)),
      m.setAttribute(`normal`, new S(u, 3)),
      m.setAttribute(`aB`, new S(c, 4)),
      m.setIndex(d));
    let h = new l({
        side: 2,
        roughness: 0.92,
        metalness: 0
      }),
      v = g(`normal`, `vec3`),
      y = g(`aB`, `vec4`),
      b = P(),
      x = B(v.z, 0, v.x.negate()),
      C = (e, t, n) => {
        let r = y.x,
          i = j(n.mul(0.37).add(r))
          .mul(0.5)
          .add(j(n.mul(0.83).add(r.mul(2.3))).mul(0.3))
          .add(0.75)
          .mul(ci),
          a = j(t.mul(5.2).sub(n.mul(2.7)).add(e.mul(1.8)).add(r))
          .mul(0.13)
          .add(j(t.mul(9.7).sub(n.mul(4.1)).add(e.mul(-3.7)).add(r)).mul(0.045)),
          o = j(e.mul(15).add(r.mul(3)).add(t.mul(1.3))).mul(0.045);
        return t
          .pow(1.15)
          .mul(a.mul(i).add(i.mul(0.16)).add(0.05))
          .add(o.mul(t.mul(0.8).add(0.35)));
      };
    h.positionNode = da((e, t) => {
      let n = C(b.x, b.y, e),
        r = j(e.mul(1.3).add(y.x)).mul(0.05).mul(b.y.mul(b.y)).mul(ci);
      return t
        .add(v.mul(n))
        .add(x.mul(r))
        .add(B(0, n.mul(n).mul(0.35), 0));
    });
    let w = E(() => {
      let e = 0.02,
        t = h.userData.time,
        n = C(b.x, b.y, t),
        r = C(b.x.add(e), b.y, t),
        i = C(b.x, b.y.add(e), t),
        a = x.mul(y.z.mul(e)).add(v.mul(r.sub(n))),
        o = B(0, -1, 0)
        .mul(y.y.mul(e))
        .add(v.mul(i.sub(n)));
      return ot(o, a).normalize();
    });
    h.userData.time = da.time;
    let D = w().toVarying(`bannerN`),
      O = L(t[i], b);
    h.normalNode = T.mul(W(D.mul(ce), 0)).xyz.normalize();
    let te = H(O.rgb, B(0.2126, 0.7152, 0.0722)),
      ne = k(B(te), O.rgb, 0.86).mul(B(0.76, 0.8, 0.86));
    ((h.colorNode = ne), (h.opacityNode = O.a), (h.alphaTest = 0.5));
    let A = ie.sub(J),
      re = H(A, v).lessThan(0);
    ((h.maskNode = _(re, M(6, 11, A.length()), M(2.5, 5, A.length()))
        .min(n)
        .greaterThan(ee(p.xy))),
      (h.maskShadowNode = oe(!0)));
    let ae = F(H(D.mul(ce).negate(), Y), 0);
    h.emissiveNode = ne
      .mul(B(X.r, X.g, X.b))
      .mul(ae)
      .mul(0.1);
    let N = new G(m, h);
    ((N.castShadow = N.receiveShadow = !0), (N.frustumCulled = !1), (N.name = `banner-` + i), r.add(N));
  }
  return r;
}
var oo = (e) => (e = Math.min(1, Math.max(0, e))) * e * (3 - 2 * e);

function so(e, t, n) {
  let r = new u();
  r.name = `porter`;
  let i = [];
  for (let a of n) {
    let n = Math.sign(a.z),
      o = new u();
    (o.position.set(0, 0, a.z + n * 0.52), (o.rotation.y = n > 0 ? Math.PI : 0));
    let s = new G(e.gateLower.geometry, t),
      c = new G(e.gateUpper.geometry, t);
    c.position.z = -0.16;
    for (let e of [s, c])((e.castShadow = e.receiveShadow = !0), o.add(e));
    (r.add(o), i.push({
      lo: s,
      up: c,
      grp: o
    }));
  }
  let a = 0,
    o = 0;
  return {
    root: r,
    open() {
      o = 1;
    },
    close() {
      o = -1;
    },
    get openness() {
      return a;
    },
    set(e) {
      ((a = e), (o = 0), this.apply(0));
    },
    apply(e) {
      let t = oo(a / 0.68),
        n = oo((a - 0.55) / 0.45),
        r = o !== 0,
        s = r ? Math.sin(e * 61) * 0.01 + Math.sin(e * 97) * 0.006 : 0,
        c = t * 2.42;
      for (let t of i)
        ((t.lo.position.y = c + n * 1.02 + s),
          (t.up.position.y = n * 1.02 + s * 0.5),
          (t.grp.position.x = r ? Math.sin(e * 47) * 0.006 : 0));
    },
    update(e, t) {
      return o ?
        (((a += (o * e) / (o > 0 ? 2.2 : 1.5)) >= 1 || a <= 0) &&
          ((a = Math.min(1, Math.max(0, a))), (o = 0)),
          this.apply(t),
          !0) :
        !1;
    },
  };
}

function co(e) {
  let n = J.x.abs(),
    r = J.z.abs(),
    {
      rx: i,
      rz: a
    } = t.bounds,
    o = n.div(i).pow(2).add(r.div(a).pow(2));
  return e
    .oneMinus()
    .mul(M(3.4, 3.8, n))
    .mul(M(10.6, 9.4, n))
    .mul(M(0.95, 0.99, o))
    .mul(M(39.6, 38.6, r))
    .toVar();
}
export {
  ti as C,
  un as D,
  ir as E,
  ni as S,
  rn as T,
  ci as _,
  da as a,
  sr as b,
  ia as c,
  Y as d,
  X as f,
  ai as g,
  oi as h,
  eo as i,
  ua as l,
  si as m,
  so as n,
  no as o,
  li as p,
  ao as r,
  to as s,
  co as t,
  ca as u,
  or as v,
  ar as w,
  ri as x,
  ii as y,
};