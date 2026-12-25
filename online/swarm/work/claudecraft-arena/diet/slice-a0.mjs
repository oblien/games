import { i as li, p as mi, _ as ni } from './world-3qRJ45ut.js';
import { g as ga, D as oa, w as uo, E as sa, T as la, t as co, C as aa, S as ca, y as po, n as ro, r as oo, l as to, _ as ua, v as lo, p as ao, h as _a, a as da, s as so, c as pa, o as io, d as ma, i as eo, f as ha, x as fo, m as no, b as fa } from './bare-BWEzrbH-.js';
import { t as mo } from './preload-helper-BX4g8YCu.js';
import { Fn as m, rn as _n, ei as at, Qr as L, zt as ti, Jt as x, T as ne, Gt as g, Y as ce, bt as _e, Zt as U, ur as ar, lt as K, J as b, R as R, Mt as D, ln as G, X as ae, an as me, on as fn, en as W, cn as et, nn as ln, Xt as se, W as H, St as B, Vn as ie, bn as ge, P as N, dt as it, nt as un, Ct as l, Nn as k, $ as e, Bn as o, o as dn, vn as sr, hn as ft, $r as t, Hr as v, ot as pn, F as p, jt as en, Q as ee, un as ir, fn as ct, $t as n, vt as cr, _n as pe, Yr as le, B as a, ct as tt } from './nodes-CZbcYd5U.js';
var __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
  (m.f = [
    'assets/lovegarden-BX8w37Fj.js',
    'assets/nodes-CZbcYd5U.js',
    'assets/rolldown-runtime-P3Pd_6ND.js',
    'assets/bare-BWEzrbH-.js',
    'assets/world-3qRJ45ut.js',
    'assets/lang-D9csGyPz.js',
    'assets/meshopt_decoder.module-DcjYmQN6.js',
    'assets/characters-BtbWIVTV.js',
    'assets/abilities-BijQv1Pl.js',
    'assets/audio-BLBuCkCT.js',
    'assets/classes-BBJhPp0P.js',
    'assets/panels-C3qJxo08.js',
    'assets/parts-rNNH5cEj.js',
    'assets/parts-RimlRJyS.css',
    'assets/panels-CFW7tdLl.css',
    'assets/vfx-BXEJCHVP.js',
    'assets/lights-Ct94mnQr.js',
  ]),
) => i.map((i) => d[i]);
function _g(e, t, n, r, i) {
  let a = [],
    o = [],
    s = [],
    c = 0;
  for (let l = 0; l < t; l++) {
    let u = (l / t) * Math.PI * 2 + (e() - 0.5) * 1.4,
      d = Math.sqrt(e()) * n,
      f = Math.cos(u) * d,
      p = Math.sin(u) * d,
      m = u + (e() - 0.5) * 1.2,
      h = 0.62 + e() * 0.55,
      g = 0.12 + e() * 0.42,
      _ = (0.028 + e() * 0.016) * i,
      v = -Math.sin(m),
      y = Math.cos(m),
      b = Math.cos(m),
      x = Math.sin(m);
    for (let e = 0; e <= r; e++) {
      let t = e / r,
        n = h * (t - 0.12 * t * t * g),
        i = g * h * t * t,
        s = _ * (1 - t * t * 0.92);
      e === r ?
        (a.push(f + b * i, n, p + x * i), o.push(t, v, y)) :
        (a.push(f + b * i - v * s, n, p + x * i - y * s, f + b * i + v * s, n, p + x * i + y * s),
          o.push(t, v, y, t, v, y));
    }
    for (let e = 0; e < r; e++) {
      let t = c + e * 2;
      e === r - 1 ? s.push(t, t + 1, t + 2) : s.push(t, t + 1, t + 2, t + 1, t + 3, t + 2);
    }
    c += r * 2 + 1;
  }
  let l = new Float32Array(a.length);
  for (let e = 1; e < l.length; e += 3) l[e] = 1;
  return {
    position: new k(a, 3),
    normal: new pe(l, 3),
    aBlade: new k(o, 3),
    index: new le(s, 1),
    tris: s.length / 3,
  };
};
var e_ = (e) => () => {
  ((e |= 0), (e = (e + 0x6d2b79f5) | 0));
  let t = Math.imul(e ^ (e >>> 15), 1 | e);
  return (((t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t) ^ (t >>> 14)) >>> 0) / 4294967296;
};
function t_(e, {
  half: t,
  near: n
}) {
  let r = new p({
    side: 2,
    roughness: 1,
    metalness: 0
  });
  r.name = n ? `gress nær` : `gress fjern`;
  let i = b(`aBlade`, `vec3`),
    o = b(`aPos`, `vec4`),
    s = b(`aRnd`, `vec4`),
    c = un(s.x),
    l = se(s.x),
    u = (e) => et(e.x.mul(c).add(e.y.mul(l)), e.y.mul(c).sub(e.x.mul(l)));
  r.positionNode = da((e, t) => {
    let r = u(t.xz).mul(o.w).mul(s.z),
      c = o.xz,
      l = t.y.mul(o.w),
      d = i.x.mul(i.x).mul(o.w).mul(3.2),
      f = se(e.mul(0.9).add(c.x.mul(0.16)).add(c.y.mul(0.11)))
      .add(se(e.mul(0.41).sub(c.x.mul(0.07)).add(c.y.mul(0.05))))
      .mul(0.5)
      .add(0.9)
      .mul(ua),
      p = n ?
      se(e.mul(3.3).add(s.x).add(t.x.mul(9)))
      .mul(0.03)
      .add(se(e.mul(5.9).add(s.x.mul(1.7)).add(t.z.mul(9))).mul(0.014)) :
      K(0),
      m = et(f.mul(0.055).add(p), f.mul(0.035).add(p.mul(0.6))),
      h = K(0);
    if (n) {
      let e = et(0).toVar(),
        t = K(0).toVar();
      (a(ao, ({
          i: n
        }) => {
          let r = no.element(n),
            i = c.sub(r.xy),
            a = i.length().max(0.04),
            o = U(r.z.add(0.55), r.z.mul(0.35), a).mul(r.w);
          (e.addAssign(i.div(a).mul(o).mul(0.42)), t.assign(_e(t, o)));
        }),
        (m = m.mul(t.oneMinus().mul(0.8).add(0.2)).add(e)),
        (h = t.mul(0.12).mul(i.x)));
    }
    return (
      (m = m.mul(d).toVar()),
      G(o.x.add(r.x).add(m.x), o.y.add(l).sub(m.length().mul(0.45)).sub(h), o.z.add(r.y).add(m.y))
    );
  });
  let d = W(e.gravel_n, o.xz.div(31)).level(0).b,
    f = B(G(0.95, 0.98, 0.6), G(1.75, 1.55, 1.05), U(0, 1, i.x));
  r.colorNode = fn(
    fo(o.xz, d)
    .mul(s.y)
    .mul(B(G(0.9, 1.05, 1), G(1.22, 0.98, 0.9), s.w))
    .mul(f),
    `gressfarge`,
  );
  let m = u(et(i.z.negate(), i.y)),
    h = G(m.x.mul(0.3).mul(tt), 1, m.y.mul(0.3).mul(tt)).normalize();
  if (
    ((r.normalNode = ee.mul(ir(h, 0)).xyz.normalize()),
      (r.aoNode = fn(U(-0.9, 0.35, i.x), `gressAo`)),
      e.lm)
  ) {
    let n = o.xz.div(et(t[0] * 2, t[1] * 2)).add(0.5);
    r.userData.irradianceNode = fn(fa(W(e.lm, n).level(0)).mul(G(2.2, 1.85, 0.65)), `gresslys`);
  }
  return r;
};
var n_ = 13;
var r_ = 34;
function i_(e, {
  sample: n,
  heightAt: r,
  half: i,
  density: a = 1,
  avoid: s
}) {
  let c = new m();
  c.name = `gress`;
  let l = e_(77),
    u = [t_(e, {
      half: i,
      near: !0
    }), t_(e, {
      half: i,
      near: !1
    })],
    d = [{
        g: _g(l, 8, 0.11, 2, 1),
        m: u[0],
        k: 1
      },
      {
        g: _g(l, 7, 0.12, 1, 1.35),
        m: u[1],
        k: 1
      },
      {
        g: _g(l, 5, 0.17, 1, 2.3),
        m: u[1],
        k: 0.5
      },
    ],
    f = new Map(),
    p = 0.165 / Math.sqrt(a);
  for (let e = -i[0] + 0.1; e < i[0]; e += p)
    for (let t = -i[1] + 0.1; t < i[1]; t += p) {
      let r = e + (l() - 0.5) * p * 1.7,
        a = t + (l() - 0.5) * p * 1.7,
        o = Math.hypot(r / 30, a / 36),
        c = n(r, a);
      if (c < 0.34) {
        l();
        continue;
      }
      let u = o > 1.06,
        d = Math.min(1, (c - 0.3) * 1.9) * (u ? 0.2 : 1);
      if (l() > d * 0.8 || s(r, a)) continue;
      let m = Math.min(i[0] - Math.abs(r), i[1] - Math.abs(a)) / 6.5;
      if (u && l() > m) continue;
      let h =
        (0.16 + 0.25 * l() ** 1.6) *
        (0.62 + 0.55 * c) *
        (u ? 1.1 + 0.9 * Math.min(1, Math.max(0, m)) : 1) *
        (l() < 0.05 ? 1.45 : 1),
        g = Math.floor(((r + i[0]) / (i[0] * 2)) * 6) + `,` + Math.floor(((a + i[1]) / (i[1] * 2)) * 7);
      (f.get(g) ?? f.set(g, []).get(g)).push([r, a, h]);
    }
  let h = [],
    g = 0;
  for (let e of f.values()) {
    for (let t = e.length - 1; t > 0; t--) {
      let n = (l() * (t + 1)) | 0;
      [e[t], e[n]] = [e[n], e[t]];
    }
    let n = new Float32Array(e.length * 4),
      i = new Float32Array(e.length * 4),
      a = new ft(),
      s = new t();
    e.forEach(([e, t, o], c) => {
      let u = r(e, t) - 0.015;
      (n.set([e, u, t, o], c * 4),
        i.set([l() * 6.283, 0.8 + l() * 0.42, 0.95 + l() * 0.55, l()], c * 4),
        a.expandByPoint(s.set(e, u, t)));
    });
    let u = new o(n, 4),
      f = new o(i, 4),
      p = a.expandByScalar(0.7).getBoundingSphere(new v()),
      m = d.map((t) => {
        let n = new ie();
        (n.setAttribute(`position`, t.g.position),
          n.setAttribute(`normal`, t.g.normal),
          n.setAttribute(`aBlade`, t.g.aBlade),
          n.setAttribute(`aPos`, u),
          n.setAttribute(`aRnd`, f),
          n.setIndex(t.g.index),
          (n.instanceCount = Math.ceil(e.length * t.k)),
          (n.boundingSphere = p),
          (n.boundingBox = a));
        let r = new ar(n, t.m);
        return (
          (r.receiveShadow = !0),
          (r.castShadow = !1),
          (r.matrixAutoUpdate = !1),
          (r.visible = !1),
          c.add(r),
          r
        );
      });
    (h.push({
      lods: m,
      sph: p,
      box: a,
      now: -1
    }), (g += e.length));
  }
  return (
    (c.userData = {
      count: g,
      sectors: h.length,
      materials: u
    }),
    (c.userData.update = (e) => {
      for (let t of h) {
        let n = t.box.distanceToPoint(e),
          r = (e, n) => e + (t.now >= n ? -1 : 1),
          i = n < r(n_, 1) ? 0 : n < r(r_, 2) ? 1 : 2;
        i !== t.now &&
          (t.now >= 0 && (t.lods[t.now].visible = !1), (t.lods[i].visible = !0), (t.now = i));
      }
    }),
    c.userData.update(new t(0, 3, 32)),
    c
  );
};
var a_ = G(1.05, 1.32, 1.75);
var o_ = G(1.05, 0.9, 0.48);
var s_ = G(2.6, 2, 0.85);
var c_ = G(ha.r, ha.g, ha.b);
var l_ = () => (eo ? eo(ti) : K(1));
var u_ = (e, t, n, r = 0, i = a_) => {
    let a = r ? U(-r, 1, pn(t, ma)).mul(0.95) : _e(pn(t, ma), 0),
      o = c_
      .mul(a)
      .mul(n.x)
      .mul(l_())
      .add(B(o_, i, t.y.mul(0.5).add(0.5)).mul(n.y))
      .add(s_.mul(n.z));
    return e.mul(o).mul(1 / Math.PI);
  };
var d_ = (e, t = 280) => {
    let n = ti.sub(ae),
      r = n.length();
    return pa(e, n.div(r), r, K(t));
  };
var f_ = (e, t = {}) => {
    let n = new N({
      fog: !1,
      ...t
    });
    return ((n.name = e), n);
  };
function p_(e) {
  let t = f_(`landskap`),
    n = ti,
    r = n.xz,
    i = en.normalize();
  return (
    (t.colorNode = R(() => {
      let t = n.distance(ae),
        a = U(60, 220, t),
        o = W(e.gravel_n, r.div(31)).b,
        s = W(e.dirt_n, r.div(97).add(0.3)).b,
        c = W(e.dirt_n, r.div(260)).b,
        l = cr(W(e.grass_c, r.div(3.3)).rgb)
        .div(0.19)
        .clamp(0.45, 1.7),
        u = fo(r, o.mul(0.4).add(s.mul(0.6)))
        .mul(B(l, K(1), a.mul(0.75)))
        .mul(B(0.78, 1.18, U(0.35, 0.66, c)))
        .toVar();
      u.assign(B(u, G(0.42, 0.2, 0.05), U(0.66, 0.78, s).mul(0.55)));
      let d = _e(H(n.x).sub(44), H(n.z).sub(56)),
        f = U(1, 16, d),
        p = W(e.dirt_n, r.div(13).add(0.37)).b,
        m = Math.cos(1.7),
        h = Math.sin(1.7),
        g = W(e.grass_c, r.div(2.6)).rgb,
        _ = W(e.grass_c, et(n.x.mul(m).sub(n.z.mul(h)), n.x.mul(h).add(n.z.mul(m))).div(3.3)).rgb;
      (u.assign(
          B(
            fo(r, o).mul(
              cr(B(g, _, U(0.4, 0.6, p)))
              .div(0.19)
              .clamp(0.4, 1.7),
            ),
            u,
            f,
          ),
        ),
        u.mulAssign(B(G(1), G(0.74, 1.26, 1.45), U(6, 60, d))));
      let v = m_(e, n, i, o.mul(0.7).add(0.1), t),
        y = U(0.8, 0.66, i.y.add(o.sub(0.5).mul(0.22))),
        b = B(u, v, y).toVar(),
        x = _e(W(e.land_light, me(0)).rgb, G(0, 0.4, 0.08));
      return d_(
        u_(b, i, G(x.x, x.y.mul(B(0.88, 1, f)), x.z.mul(f)), 0, B(G(0.82, 1.2, 2.03), a_, f))
        .add(
          b
          .mul(h_(i))
          .mul(x.y)
          .mul(y)
          .mul(1 / Math.PI),
        )
        .add(G(0.004, 0.01, 0.022).mul(f.oneMinus())),
      );
    })()),
    t
  );
};
var m_ = (e, t, n, r, i) => {
    let a = x(H(n.x).greaterThan(H(n.z)), t.zy, t.xy),
      o = W(e.dirt_n, et(a.x.div(29), a.y.div(170))).b,
      s = W(e.dirt_n, et(a.x.div(230).add(0.2), a.y.div(21))).b,
      c = W(e.cliff_c, a.div(et(30, 34))).rgb,
      l = W(e.cliff_c, a.div(et(88, 96)).add(0.37)).rgb,
      u = B(c, l, U(90, 260, i))
      .div(G(0.321, 0.114, 0.067))
      .clamp(0.12, 2.6),
      d = r
      .mul(0.62)
      .add(U(0.34, 0.66, o).mul(0.3))
      .add(U(0.38, 0.62, s).mul(0.2))
      .sub(0.08),
      f = B(
        B(G(0.12, 0.07, 0.092), G(0.33, 0.16, 0.092), U(0.05, 0.5, d)),
        G(0.56, 0.33, 0.175),
        U(0.45, 1.05, d),
      ),
      p = B(G(1), G(0.62, 0.72, 1.42), U(170, 380, i));
    return f.mul(p).mul(B(G(1), u, U(520, 160, i).mul(0.42).add(0.36)));
  };
var h_ = (e) => G(3.3, 2.15, 1.2).mul(U(0.05, 0.95, pn(e, G(-0.7, 0.26, 0.66))));
var g_ = (e, t = 1) => {
    let r = ti,
      i = en.normalize(),
      a = ct(),
      o = n(0.505, a.a),
      s = a.a.sub(o.mul(0.51)).div(0.49).clamp(0, 1),
      c = r.distance(ae),
      l = W(e.gravel_n, r.xz.div(23)).b,
      u = W(e.gravel_n, et(r.x.add(r.z).div(9), r.y.div(60))).b,
      d = _e(
        U(0.7, 0.86, i.y.add(l.sub(0.5).mul(0.3))),
        U(0, 0.035, s.sub(0.93).add(u.sub(0.42).mul(0.3))).mul(o),
      ).mul(t);
    return B(
      m_(e, r, i, s, c).mul(a.rgb.div(0.75)),
      fo(r.xz, l)
      .mul(G(0.8, 1.28, 1.45))
      .mul(
        B(
          K(1),
          cr(W(e.grass_c, r.xz.div(1.7)).rgb)
          .div(0.19)
          .clamp(0.35, 1.8),
          U(90, 20, c),
        ),
      ),
      d,
    );
  };
function __(e) {
  let t = f_(`fjell`);
  return (
    (t.colorNode = R(() =>
      R(() => {
        let t = en.normalize(),
          n = g_(e).toVar(),
          r = b(`_extra`, `vec4`);
        return d_(
          u_(n, t, _e(r.xyz, G(0, 0.34, 0.06))).add(
            n
            .mul(h_(t))
            .mul(r.y)
            .mul(1 / Math.PI),
          ),
        );
      })(),
    )()),
    t
  );
};
function e1(e) {
  let t = new p({
    roughness: 0.92,
    metalness: 0
  });
  t.name = `blokker`;
  let n = en.normalize(),
    r = ti,
    i = x(H(n.x).greaterThan(H(n.z)), r.zy, x(H(n.z).greaterThan(H(n.y)), r.xy, r.xz)),
    a = W(e.block_n, i.div(2.3)).xy.mul(2).sub(1).mul(0.8);
  t.colorNode = g_(e, 0.9);
  let o = x(
      H(n.x).greaterThan(H(n.z)),
      G(0, a.y, a.x),
      x(H(n.z).greaterThan(H(n.y)), G(a.x, a.y, 0), G(a.x, 0, a.y)),
    ),
    s = n.add(o).normalize();
  t.normalNode = ee.mul(ir(s, 0)).xyz.normalize();
  let c = b(`_extra`, `vec4`);
  return (
    (t.userData.irradianceNode = B(G(1, 0.55, 0.3), a_, s.y.mul(0.5).add(0.5))
      .mul(c.y)
      .add(G(1.3, 0.75, 0.3).mul(c.z))),
    t
  );
};
var t1 = () => {
  let e = b(`aPos`, `vec4`),
    t = b(`aRnd`, `vec4`),
    n = un(t.x),
    r = se(t.x),
    i = ae.xz.length();
  return {
    A: e,
    R: t,
    size: e.w.mul(_e(U(i.add(1), i.add(8), e.xz.length()), U(40, 55, e.xz.distance(ae.xz)))),
    turn: (e) => G(e.x.mul(n).add(e.z.mul(r)), e.y, e.z.mul(n).sub(e.x.mul(r))),
  };
};
function n1(e) {
  let t = f_(`bark`),
    {
      A: n,
      R: r,
      size: i,
      turn: a
    } = t1();
  t.positionNode = da((e, t) => a(t).mul(i).add(n.xyz));
  let o = fn(a(b(`normal`, `vec3`)), `barkN`).normalize(),
    s = fn(b(`position`, `vec3`).y, `barkH`);
  return (
    (t.colorNode = R(() =>
      d_(
        u_(
          W(e.bark_c, me(0).mul(0.55))
          .rgb.mul(G(1.75, 1.45, 1.2))
          .mul(fn(r.y)),
          o,
          G(
            U(5.6, 3.4, s).mul(0.8).add(0.12),
            U(6.5, 1.5, s).mul(0.45).add(0.28),
            U(3.5, 0, s).mul(0.3).add(0.08),
          ),
        ),
      ),
    )()),
    t
  );
};
function r1(e, t) {
  let n = f_(`løv`, {
      side: 2,
      alphaTest: 0.5
    }),
    {
      A: r,
      R: i,
      size: a,
      turn: o
    } = t1(),
    s = b(`_extra`, `vec4`);
  n.positionNode = da((e, n) => {
    let c = se(e.mul(0.8).add(i.z.mul(6.28)).add(r.x.mul(0.05)))
      .mul(0.5)
      .add(se(e.mul(2.1).add(s.y.mul(6.28))))
      .mul(0.045)
      .mul(ua)
      .mul(t);
    return o(n.add(G(c, c.mul(0.35), c.mul(0.6))))
      .mul(a)
      .add(r.xyz);
  });
  let c = fn(o(b(`normal`, `vec3`)), `lovN`).normalize(),
    l = fn(s, `lovE`),
    u = fn(i, `lovR`),
    d = W(e.leaves, me(0));
  return (
    (n.opacityNode = d.a.mul(1.55)),
    (n.colorNode = R(() => {
      let e = l.x,
        t = U(130, 35, ti.distance(ae)),
        n = U(0.18, 0.86, l.w.mul(0.62).add(l.z.mul(0.42)).add(c.x.mul(-0.1))),
        r = B(
          B(G(0.03, 0.085, 0.022), G(0.12, 0.205, 0.018), U(0, 0.5, n)),
          B(G(0.255, 0.335, 0.02), G(0.37, 0.315, 0.018), u.w),
          U(0.42, 1, n),
        )
        .mul(B(G(1), d.rgb.div(G(0.127, 0.153, 0.019)).clamp(0.3, 2.2), t.mul(0.55).add(0.25)))
        .mul(1.25)
        .mul(u.y),
        i = _e(pn(D(ti.sub(ae)), ma), 0)
        .pow(2)
        .mul(0.55);
      return d_(
        u_(
          r,
          D(c.add(G(0, 0.55, 0))),
          G(U(0.1, 0.8, e).mul(0.95).add(i), e.mul(0.8).add(0.25), e.mul(0.3)),
          0.75,
        ),
      );
    })()),
    n
  );
};
function i1(e, n, r, i) {
  let a = n1(r),
    s = r1(r, 1),
    c = (e) => {
      let t = Math.sin(e * 127.1 + 3.7) * 43758.5453;
      return t - Math.floor(t);
    },
    l = new Map();
  n.forEach((e, t) => {
    let [n, r, , i] = e,
    a = n + (Math.floor(((Math.atan2(r, -i) / Math.PI + 1) * 2) / 2) % 2);
    (l.get(a) ?? l.set(a, []).get(a)).push([e, t]);
  });
  for (let n of l.values()) {
    let r = n[0][0][0],
      l = new Float32Array(n.length * 4),
      u = new Float32Array(n.length * 4),
      d = new ft(),
      f = new t();
    n.forEach(([
      [, e, t, n, r, i], a
    ], o) => {
      (l.set([e, t, n, r], o * 4),
        u.set([i, 0.88 + c(a) * 0.24, c(a + 99), c(a + 511)], o * 4),
        d.expandByPoint(f.set(e - 9 * r, t - r, n - 9 * r)),
        d.expandByPoint(f.set(e + 9 * r, t + 15 * r, n + 9 * r)));
    });
    let p = new o(l, 4),
      m = new o(u, 4),
      h = d.getBoundingSphere(new v());
    for (let [t, o] of [
        [`_stamme`, a],
        [`_lov`, s],
      ]) {
      let a = e[r + t];
      if (!a) continue;
      let s = new ie();
      for (let e in a.geometry.attributes) s.setAttribute(e, a.geometry.attributes[e]);
      (s.setIndex(a.geometry.index),
        s.setAttribute(`aPos`, p),
        s.setAttribute(`aRnd`, m),
        (s.instanceCount = n.length),
        (s.boundingBox = d),
        (s.boundingSphere = h));
      let c = new ar(s, o);
      ((c.name = r + t), (c.castShadow = c.receiveShadow = !1), i.add(c));
    }
  }
};
function a1(e, t, n) {
  let r = [],
    i = [],
    a = [],
    s = [],
    c = [],
    l = [],
    u = [],
    d = [],
    f = 0,
    p = 0;
  for (let t of e) {
    let e = t.top - t.bottom,
      n = -t.dz,
      o = t.dx,
      m = t.front;
    for (let c = 0; c < (t.free ? 1 : 2); c++) {
      for (let s = 0; s <= 26; s++) {
        let l = s / 26,
          u,
          d;
        if (l < 0.22) {
          let e = l / 0.22;
          ((u = -3 + e * (m + 2.7)), (d = t.top + 0.16 - 0.22 * e ** 6));
        } else {
          let n = (l - 0.22) / 0.78;
          ((u = m - 0.3 + Math.sqrt(n) * (0.9 + e * 0.055) + c * 0.28),
            (d = t.top - 0.06 - (e + 0.2) * (0.12 * n + 0.88 * n ** 1.6)));
        }
        let f =
          t.w *
          0.5 *
          (1 - 0.1 * Math.sin(Math.min(1, l / 0.3) * Math.PI) + (t.free ? 0.1 : 0.2) * l) *
          (c ? 0.8 : 1);
        for (let s = 0; s <= 10; s++) {
          let p = (s / 10) * 2 - 1,
            m =
            Math.sin(p * 5 + t.x + c * 2) * 0.16 * Math.min(1, l * 3) +
            (1 - p * p) * 0.45 * Math.min(1, l * 3),
            h = f * p;
          (r.push(
              t.x + t.dx * (u + m) + n * h,
              d + (Math.sin(p * 2.6 + t.x) * 0.22 - p * p * 0.1) * (1 - l * 0.6),
              t.z + t.dz * (u + m) + o * h,
            ),
            i.push(p, l, e, t.w),
            a.push(c, t.free, (t.x * 0.37) % 1));
        }
      }
      for (let e = 0; e < 26; e++)
        for (let t = 0; t < 10; t++) {
          let n = f + e * 11 + t;
          s.push(n, n + 10 + 1, n + 1, n + 1, n + 10 + 1, n + 10 + 2);
        }
      f += 297;
    }
    let h = t.free ? 5 : 16,
      g = m + 1 + e * 0.06;
    for (let r = 0; r < h; r++) {
      let i = (r * 0.618) % 1,
        a = (r * 0.379) % 1;
      c.push([
        t.x + t.dx * (g + i * 3 - 0.6) + n * t.w * (a - 0.5) * 1.5,
        t.bottom + (t.free ? 4 : 0.3 + i * e * 0.12),
        t.z + t.dz * (g + i * 3 - 0.6) + o * t.w * (a - 0.5) * 1.5,
        t.w * (0.34 + a * 0.3) + e * 0.1,
        r * 0.731 + t.x,
      ]);
    }
    if (!t.stream.length || t.stream[0][1] > t.bottom + 1.5 || Math.hypot(t.x, t.z) > 250) continue;
    let _ = t.stream[0],
      v = t.w * 0.95 + 1.2;
    (l.push(_[0], _[1], _[2]), u.push(0, 0, 0, 1));
    for (let e = 0; e < 28; e++) {
      let n = (e / 28) * Math.PI * 2,
        r = v * (1 + 0.14 * Math.sin(n * 3 + t.x) + 0.08 * Math.sin(n * 5));
      (l.push(_[0] + Math.cos(n) * r, _[1], _[2] + Math.sin(n) * r),
        u.push(1, n / 6.283, 0, 1),
        d.push(p, p + 1 + ((e + 1) % 28), p + 1 + e));
    }
    p += 29;
    let y = 0;
    (t.stream.forEach((e, n) => {
        n && (y += Math.hypot(e[0] - t.stream[n - 1][0], e[2] - t.stream[n - 1][2]));
        let r = Math.min(1, (t.stream.length - 1 - n) / 4);
        for (let t of [-1, 0, 1])
          (l.push(
              e[0] - e[5] * e[3] * 0.5 * t * (0.5 + 0.5 * r),
              e[1] + 0.02,
              e[2] + e[4] * e[3] * 0.5 * t * (0.5 + 0.5 * r),
            ),
            u.push(t, y, 1, r));
        if (n) {
          let e = p + n * 3;
          d.push(e - 3, e, e - 2, e - 2, e, e + 1, e - 2, e + 1, e - 1, e - 1, e + 1, e + 2);
        }
      }),
      (p += t.stream.length * 3));
  }
  let m = (e, t, n, r, i) => {
      let a = new sr();
      return (
        a.setAttribute(`position`, new k(e, 3)),
        a.setAttribute(t, new k(n, 4)),
        i && a.setAttribute(`aKind`, new k(i, 3)),
        a.setIndex(r),
        a
      );
    },
    h = (e, t, r, i) => {
      let a = new ar(e, t);
      return ((a.name = r), (a.renderOrder = i), n.add(a), a);
    };
  {
    let e = f_(`foss`, {
        side: 2,
        alphaTest: 0.5
      }),
      n = b(`aFall`, `vec4`),
      o = b(`aKind`, `vec3`),
      c = n.y,
      l = n.x.mul(n.w).mul(0.5),
      u = c.sub(0.22).div(0.78).clamp(0, 1),
      d = u.pow(0.62).mul(n.z),
      f = ti.distance(ae).div(45).max(1).log2().add(4),
      p = ln.mul(o.x.mul(0.1).add(0.3)),
      g = W(t.dirt_n, et(l.div(8.5).add(o.z).add(o.x.mul(0.4)), d.div(30).sub(p.mul(0.55)))).level(f).b,
      _ = W(t.gravel_n, et(l.div(5.6).add(o.z), d.div(17).sub(p))).level(f.add(0.6)).b,
      v = W(t.dirt_n, et(l.div(19).add(o.z), d.div(52).sub(p.mul(0.4)))).level(f).b,
      y = g
      .mul(0.45)
      .add(_.mul(0.3))
      .add(v.mul(0.45))
      .sub(0.1)
      .sub(U(0.3, 0.95, H(n.x)).mul(0.2))
      .add(se(l.mul(2.3).add(o.z.mul(40))).mul(0.1)),
      x = U(0.44, 0.74, y.add(u.mul(0.13)).add(U(0.1, 0, H(c.sub(0.23))).mul(0.16)));
    e.colorNode = d_(
      B(B(G(0.06, 0.34, 0.62), G(0.26, 0.68, 0.9), U(0.3, 0.58, y)), G(0.92, 1.1, 1.16), x).mul(
        B(K(0.8), K(1.06), u),
      ),
      560,
    );
    let S = U(1, 0.62, H(n.x).add(_.sub(0.5).mul(0.22)).add(g.sub(0.5).mul(0.3))),
      C = B(U(1, 0.86, c), U(1, 0.35, c.add(g.sub(0.5).mul(0.6))), o.y);
    ((e.opacityNode = S.mul(B(K(1.35), K(0.95), U(0.15, 0.7, u).mul(U(0.52, 0.4, v))))
        .mul(C)
        .mul(U(0, 0.05, c))
        .mul(B(K(1), x.mul(1.05), o.x))),
      h(m(r, `aFall`, i, s, a), e, `fossefall`, 2));
  } {
    let e = f_(`elv`, {
        transparent: !0,
        side: 2,
        depthWrite: !1
      }),
      n = b(`aRiv`, `vec4`),
      r = ti,
      i = n.z,
      a = n.y.div(7).sub(ln.mul(0.1)),
      o = W(t.dirt_n, B(r.xz.div(9).add(et(ln.mul(0.014), ln.mul(-0.01))), et(n.x.mul(0.22), a), i)).b,
      s = W(
        t.gravel_n,
        B(r.xz.div(5).sub(et(ln.mul(0.02), 0)), et(n.x.mul(0.35).add(0.4), a.mul(1.6)), i),
      ).b,
      c = D(ae.sub(r)),
      f = K(1).sub(_e(c.y, 0)).pow(3),
      p = U(
        0.58,
        0.72,
        o
        .mul(0.6)
        .add(s.mul(0.4))
        .add(H(n.x).mul(0.1))
        .add(
          i
          .oneMinus()
          .mul(U(0.75, 0, n.x))
          .mul(0.16),
        ),
      );
    ((e.colorNode = d_(
        B(
          B(G(0.045, 0.24, 0.27), G(0.22, 0.62, 0.72), f.mul(0.75).add(s.mul(0.18))),
          G(0.88, 1.02, 1.02),
          p,
        ),
        560,
      )),
      (e.opacityNode = U(1, 0.7, H(n.x).add(o.sub(0.5).mul(0.35)))
        .mul(n.w)
        .mul(0.94)
        .mul(io ? io(0.35) : 1)),
      h(m(l, `aRiv`, u, d), e, `elv`, 1));
  }
  let g = new ie();
  (g.setAttribute(`position`, new k([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)),
    g.setIndex([0, 1, 2, 0, 2, 3]),
    g.setAttribute(`aPos`, new o(new Float32Array(c.flatMap((e) => e.slice(0, 4))), 4)),
    g.setAttribute(`aPh`, new o(new Float32Array(c.map((e) => e[4])), 1)),
    (g.instanceCount = c.length));
  let _ = f_(`vanndis`, {
      transparent: !0,
      depthWrite: !1
    }),
    v = b(`aPos`, `vec4`),
    y = b(`aPh`, `float`),
    x = b(`position`, `vec3`),
    S = ln.mul(0.13).add(y).fract();
  _.positionNode = R(() => {
    let e = D(G(ae.x.sub(v.x), 0, ae.z.sub(v.z))),
      t = G(e.z, 0, e.x.negate()),
      n = v.w.mul(S.mul(1.1).add(0.55));
    return v.xyz.add(t.mul(x.x.mul(n))).add(G(0, x.y.mul(n).mul(0.85).add(S.mul(v.w).mul(1.1)), 0));
  })();
  let C = x.xy.length(),
    w = W(t.dirt_n, x.xy.mul(0.2).add(et(y, ln.mul(-0.02).add(y)))).level(4).b,
    T = fn(S, `disK`);
  ((_.colorNode = d_(G(0.84, 1.04, 1.08), 560)),
    (_.opacityNode = U(1, 0, C.add(w.sub(0.5).mul(0.55)))
      .mul(T.mul(T.oneMinus()).mul(4))
      .mul(0.34)
      .mul(io ? io(2.5) : 1)),
    (h(g, _, `vanndis`, 3).frustumCulled = !1));
};
var o1 = 9;
var s1 = Math.tan(((globalThis.__arenaOpts?.oy ?? 6) * Math.PI) / 180);
var c1 = globalThis.__arenaOpts?.keep ?? 0.42;
var l1 = Math.tan(((globalThis.__arenaOpts?.tretopp ?? 6) * Math.PI) / 180);
var u1 = (e, t, n) => {
    if (t <= o1) return t;
    let r = Math.min(1, Math.max(0, (Math.hypot(e, n) - 75) / 85));
    return t - (t - o1) * (1 - c1) * r * r * (3 - 2 * r);
  };
function d1(e, t) {
  let n = (e, n, r) =>
    t.islands.find(([t, i, a, o]) => (e - t) ** 2 + (r - a) ** 2 < o * o * 2.2 && n > i - o * 2.6),
    r = ([e, t, n]) => Math.min(0, 4 + Math.hypot(e, n) * s1 - t),
    i = ([e, , t]) => (Math.abs(e) < 20 && t > 200 ? 66 : 0);
  for (let [t, a] of Object.entries(e)) {
    if (!t.startsWith(`land`) && !t.startsWith(`rocksFar`)) continue;
    let e = a.geometry,
      o = e.attributes.position,
      s = t.startsWith(`rocksFar`) ? e.attributes.color : null;
    for (let e = 0; e < o.count; e++) {
      let t = o.getX(e),
        a = o.getY(e),
        c = o.getZ(e),
        l = s && s.getW(e) >= 0.505 && n(t, a, c);
      l ? o.setXYZ(e, t + i(l), a + r(l), c) : o.setY(e, u1(t, a, c));
    }
    (e.computeBoundingSphere(), e.computeBoundingBox());
  }
  for (let e of t.trees) {
    let t = n(e[1], e[2], e[3]);
    if (t) {
      ((e[1] += i(t)), (e[2] += r(t)));
      continue;
    }
    e[2] = u1(e[1], e[2], e[3]);
    let a = Math.hypot(e[1], e[3]);
    e[0].startsWith(`tree`) &&
      a < 150 &&
      (e[4] = Math.max(e[4] * 0.5, Math.min(e[4], (4 + a * l1 - e[2]) / 13)));
  }
  for (let e of t.falls)
    if (e.free) {
      let a = n(e.x, e.top, e.z) ?? t.islands[0];
      ((e.x += i(a)), (e.top += r(a)), (e.bottom += r(a)));
    } else {
      ((e.top = u1(e.x, e.top, e.z)), (e.bottom = u1(e.x, e.bottom, e.z)));
      for (let t of e.stream) t[1] = u1(t[0], t[1], t[2]);
    }
};
async function f1({
  T: e,
  tex: t,
  glb: n,
  json: r,
  root: i,
  staticRoot: a
}) {
  let [o, s, c, l, u, d, f] = await Promise.all([
    n(`land`),
    r(`land.json`),
    t(`leaves`, {
      srgb: !0
    }),
    t(`water`, {
      srgb: !0,
      repeat: !0
    }),
    t(`land_light`),
    t(`cliff_c`, {
      srgb: !0,
      repeat: !0
    }),
    t(`bark_c`, {
      srgb: !0,
      repeat: !0
    }),
  ]);
  (d1(o, s), Object.assign(e, {
    leaves: c,
    water: l,
    land_light: u,
    cliff_c: d,
    bark_c: f
  }));
  let p = new m();
  ((p.name = `landskap`), i.add(p));
  let h = p_(e),
    g = __(e),
    _ = [];
  for (let [t, n] of Object.entries(o))
    if (t.startsWith(`land`)) {
      let e =
        n.geometry.boundingSphere ?? (n.geometry.computeBoundingSphere(), n.geometry.boundingSphere),
        t = Math.floor((Math.atan2(e.center.x, e.center.z) / Math.PI + 1) * 3) % 6;
      (_[t] ??= []).push(n.geometry);
    } else if (t.startsWith(`rocksFar`)) p.add(Object.assign(new ar(n.geometry, g), {
    name: t
  }));
  else if (t === `rocksNear`) {
    let t = new ar(n.geometry, e1(e));
    ((t.name = `blokker`), (t.castShadow = t.receiveShadow = !0), a.add(t));
  }
  return (
    _.forEach((e, t) => p.add(Object.assign(new ar(dn(e), h), {
      name: `land` + t
    }))),
    i1(o, s.trees, e, p),
    a1(s.falls, e, p), {
      root: p,
      update() {}
    }
  );
};
var p1 = () => {
    let e = new ie();
    return (
      e.setAttribute(`position`, new k([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)),
      e.setAttribute(`uv`, new k([0, 0, 1, 0, 1, 1, 0, 1], 2)),
      e.setAttribute(`normal`, new k([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)),
      e.setIndex([0, 1, 2, 0, 2, 3]),
      e
    );
  };
var m1 = (e, t) => new o(new Float32Array(e.flat()), t);
var h1 = (e, t, n, r, i) => {
    n.instanceCount = i;
    let a = new ar(n, r);
    return ((a.name = t), (a.frustumCulled = !1), e.add(a), a);
  };
var g1 = (e) => {
    let t = new N({
      transparent: !0,
      depthWrite: !1,
      blending: 2,
      fog: !1
    });
    return ((t.name = e), t);
  };
var _1 = G(e.element(0).x, e.element(0).y, e.element(0).z);
var e0 = G(e.element(1).x, e.element(1).y, e.element(1).z);
function t0({
  T: e,
  fires: t,
  root: n
}) {
  let r = new m();
  ((r.name = `liv`), n.add(r));
  let i = b(`position`, `vec3`),
    a = b(`aPos`, `vec4`),
    o = b(`aRnd`, `vec4`);
  {
    let n = p1(),
      s = [],
      c = [];
    (t.forEach((e, t) => {
        for (let n = 0; n < 3; n++)
          (s.push([
              e.x + Math.cos(n * 2.1 + t) * 0.13,
              e.y - 0.1,
              e.z + Math.sin(n * 2.1 + t) * 0.13,
              e.r * (1 - n * 0.12),
            ]),
            c.push([t * 3.1 + n * 1.7, 0.85 + (0.25 * ((n * 7 + t) % 3)) / 2, 0, 0]));
      }),
      n.setAttribute(`aPos`, m1(s, 4)),
      n.setAttribute(`aRnd`, m1(c, 4)));
    let l = g1(`flamme`);
    l.positionNode = R(() => {
      let e = D(G(ae.x.sub(a.x), 0, ae.z.sub(a.z))),
        t = G(e.z, 0, e.x.negate()),
        n = i.y.mul(0.5).add(0.5);
      return a.xyz
        .add(t.mul(i.x.mul(a.w).mul(0.95)))
        .add(G(n.mul(n).mul(0.1).mul(ua), n.mul(a.w).mul(2.7).mul(o.y), 0));
    })();
    let u = me(0),
      d = u.x.mul(2).sub(1),
      f = u.y,
      p = fn(o.x, `ildF`),
      m = W(e.dirt_n, et(d.mul(0.16).add(p), f.mul(0.2).sub(ln.mul(0.34)))).b,
      h = W(e.gravel_n, et(d.mul(0.23).sub(p), f.mul(0.24).sub(ln.mul(0.55)))).b,
      g = m.add(h).sub(1),
      _ = d.add(g.mul(f).mul(0.85)).add(
        se(ln.mul(2.3).add(p).add(f.mul(4)))
        .mul(f)
        .mul(0.12),
      ),
      v = U(0, 0.16, f).mul(0.32).add(0.42).mul(K(1).sub(f).max(0).pow(0.75)),
      y = U(v, v.mul(0.15), H(_))
      .mul(U(1, 0.55, f.add(g.mul(0.55))))
      .mul(U(0, 0.07, f)),
      b = y
      .mul(K(1.15).sub(f.mul(0.85)))
      .add(g.mul(0.35))
      .clamp(0, 1);
    ((l.colorNode = B(
        B(G(1, 0.1, 0.008).mul(1.6), G(1, 0.34, 0.03).mul(3.4), U(0.15, 0.5, b)),
        G(1, 0.72, 0.24).mul(4.6),
        U(0.52, 0.95, b),
      ).mul(y)),
      (l.opacityNode = y),
      (h1(r, `flammer`, n, l, s.length).renderOrder = 4));
  } {
    let n = new ie().copy(new ge(1, 24).rotateX(-Math.PI / 2));
    n.setAttribute(
      `aPos`,
      m1(
        t.map((e) => [e.x, e.y - 0.06, e.z, e.r * 0.92]),
        4,
      ),
    );
    let i = new N({
      fog: !1
    });
    ((i.name = `glør`), (i.positionNode = da((e, t) => t.mul(a.w).add(a.xyz))));
    let o = ti.xz,
      s = W(e.gravel_n, o.mul(1.1)).b,
      c = W(e.dirt_n, o.mul(0.35).add(ln.mul(0.03))).b;
    ((i.colorNode = B(G(0.02, 0.012, 0.01), G(1, 0.22, 0.03).mul(5), U(0.5, 0.3, s).mul(c.mul(1.3)))),
      h1(r, `glør`, n, i, t.length));
  } {
    let e = p1(),
      n = [],
      s = [];
    (t.forEach((e, t) => {
        for (let t = 0; t < 14; t++)
          (n.push([e.x, e.y + 0.1, e.z, e.r]),
            s.push([Math.random(), Math.random(), Math.random(), 0.35 + Math.random() * 0.4]));
      }),
      e.setAttribute(`aPos`, m1(n, 4)),
      e.setAttribute(`aRnd`, m1(s, 4)));
    let c = g1(`gnister`),
      l = it(ln.mul(o.w).add(o.x));
    c.positionNode = R(() => {
      let e = o.y.mul(6.28).add(l.mul(3)),
        t = a.w.mul(0.5).mul(o.z).add(l.mul(0.35)),
        n = G(
          un(e).mul(t).add(l.mul(l).mul(0.9).mul(ua)),
          l.mul(2.6),
          se(e)
          .mul(t)
          .add(se(l.mul(9).add(o.z.mul(6))).mul(0.1)),
        ),
        r = K(0.014).mul(l.oneMinus().mul(0.8).add(0.3));
      return a.xyz
        .add(n)
        .add(_1.mul(i.x.mul(r)))
        .add(e0.mul(i.y.mul(r).mul(1.7)));
    })();
    let u = fn(l, `gnistK`);
    ((c.colorNode = B(G(1, 0.75, 0.3).mul(9), G(1, 0.16, 0.02).mul(4), u)),
      (c.opacityNode = U(1, 0.2, i.xy.length())
        .mul(U(0, 0.06, u))
        .mul(U(1, 0.7, u))),
      (h1(r, `gnister`, e, c, n.length).renderOrder = 5));
  } {
    let e = p1(),
      t = Array.from({
        length: 260
      }, () => [
        Math.random(),
        Math.random(),
        Math.random(),
        Math.random(),
      ]);
    (e.setAttribute(`aRnd`, m1(t, 4)),
      e.setAttribute(
        `aPos`,
        m1(
          t.map(() => [0, 0, 0, 0]),
          4,
        ),
      ));
    let n = g1(`støvkorn`),
      a = G(22, 5, 22),
      s = R(() => {
        let e = o.xyz
          .mul(a)
          .add(G(ln.mul(0.35), se(ln.mul(0.3).add(o.w.mul(20))).mul(0.5), ln.mul(0.18))),
          t = G(ae.x, 0, ae.z),
          n = l(e.sub(t), a).sub(a.mul(0.5));
        return G(t.x.add(n.x), l(e.y, a.y).add(0.15), t.z.add(n.z));
      })();
    n.positionNode = R(() => {
      let e = o.w.mul(0.01).add(0.006);
      return s
        .toVar()
        .add(_1.mul(i.x.mul(e)))
        .add(e0.mul(i.y.mul(e)));
    })();
    let c = so ? so(ti) : K(1),
      u = fn(s.distance(ae), `kornD`);
    ((n.colorNode = G(1, 0.78, 0.48).mul(1.1)),
      (n.opacityNode = U(1, 0.1, i.xy.length())
        .mul(c)
        .mul(U(0.8, 2.2, u))
        .mul(U(11, 6, u))
        .mul(0.24)),
      (h1(r, `støvkorn`, e, n, 260).renderOrder = 3));
  } {
    let e = p1(),
      t = Array.from({
        length: 46
      }, () => [Math.random(), Math.random(), Math.random(), Math.random()]);
    (e.setAttribute(`aRnd`, m1(t, 4)),
      e.setAttribute(
        `aPos`,
        m1(
          t.map(() => [Math.random(), 0, 0, 0]),
          4,
        ),
      ));
    let n = new N({
      side: 2,
      fog: !1,
      transparent: !0,
      depthWrite: !1
    });
    n.name = `blader`;
    let a = R(() => {
      let e = ln.mul(o.w.mul(0.5).add(0.6));
      return G(
        l(o.x.mul(80).add(e.mul(1.5)), 80).sub(40),
        H(se(e.mul(0.7).add(o.y.mul(9))))
        .mul(1.7)
        .mul(o.z)
        .add(0.05),
        l(
          o.y
          .mul(90)
          .add(e.mul(0.8))
          .add(se(e.mul(0.9).add(o.z.mul(9))).mul(2)),
          90,
        ).sub(45),
      );
    })();
    n.positionNode = R(() => {
      let e = ln.mul(o.w.add(1.2)).mul(1.9).add(o.x.mul(30)),
        t = G(un(e), se(e.mul(0.7)).mul(0.6), se(e)),
        n = G(se(e).mul(-0.6), un(e.mul(1.3)).mul(0.7).add(0.3), un(e).mul(0.6));
      return a.add(t.mul(i.x.mul(0.055))).add(n.mul(i.y.mul(0.03)));
    })();
    let s = so ? so(ti) : K(1),
      c = fn(o.z, `bladH`);
    ((n.colorNode = B(G(0.42, 0.4, 0.04), G(0.72, 0.3, 0.04), c).mul(s.mul(0.9).add(0.35))),
      (n.opacityNode = U(1, 0.86, H(i.y).add(i.x.mul(i.x).mul(0.9)))),
      (h1(r, `blader`, e, n, 46).renderOrder = 3));
  } {
    let e = new ie();
    (e.setAttribute(
        `position`,
        new k(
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
        m1(
          Array.from({
            length: 17
          }, (e, t) => (t < 10 ? [-35, 44, -210, 46] : [80, 38, -160, 34])),
          4,
        ),
      ),
      e.setAttribute(
        `aRnd`,
        m1(
          Array.from({
            length: 17
          }, (e, t) => [
            t * 0.11 + Math.random() * 0.25,
            Math.random(),
            Math.random(),
            Math.random(),
          ]),
          4,
        ),
      ));
    let t = new N({
      side: 2,
      fog: !1
    });
    ((t.name = `fugler`),
      (t.positionNode = da((e, t) => {
        let n = e.mul(0.085).add(o.x),
          r = a.w.add(o.y.mul(14)),
          i = se(e.mul(o.w.add(4.5)).add(o.z.mul(20))).mul(
            U(-0.3, 0.5, se(e.mul(0.5).add(o.z.mul(12)))),
          ),
          s = G(t.x, t.y.add(H(t.x).mul(i).mul(0.45)), t.z).mul(1.15);
        return G(
          a.x
          .add(un(n).mul(r))
          .add(s.z.mul(se(n).negate()))
          .add(s.x.mul(un(n))),
          a.y
          .add(o.z.mul(9))
          .add(se(n.mul(2)).mul(4))
          .add(s.y),
          a.z
          .add(se(n).mul(r))
          .add(s.z.mul(un(n)))
          .add(s.x.mul(se(n))),
        );
      })));
    let n = ti.sub(ae),
      i = n.length();
    ((t.colorNode = pa(G(0.1, 0.075, 0.07), n.div(i), i, K(420))), h1(r, `fugler`, e, t, 17));
  }
  return r;
};
var n0 = globalThis.__arenaOpts ?? {};
function r0(e, n) {
  let r = e.index.array,
    i = e.attributes.position,
    a = new Map();
  for (let e = 0; e < r.length; e += 3) {
    let t = r[e],
      o = r[e + 1],
      s = r[e + 2],
      c = n((i.getX(t) + i.getX(o) + i.getX(s)) / 3, (i.getZ(t) + i.getZ(o) + i.getZ(s)) / 3);
    (a.get(c) ?? a.set(c, []).get(c)).push(t, o, s);
  }
  return [...a].map(([n, r]) => {
    let a = new sr();
    a.userData.zone = n;
    for (let t in e.attributes) a.setAttribute(t, e.attributes[t]);
    a.setIndex(new pe(new Uint32Array(r), 1));
    let o = new ft(),
      s = new t();
    for (let e of r) o.expandByPoint(s.fromBufferAttribute(i, e));
    return ((a.boundingBox = o), (a.boundingSphere = o.getBoundingSphere(new v())), a);
  });
};
var i0 = (e) => e.catch((e) => (console.warn(`arena:`, e.message), null));
async function a0(e, t = li) {
  let n = mi[t];
  if (!n) throw Error(`Ukjent arena: ` + t);
  (ga(n.layout.sun), e.setSun?.(n.layout.sun), e.setGrade?.(n.grade ?? o0));
  let r =
    t === `lovegarden` ?
    await (
      await mo(
        async () => {
            let {
              createLovegarden: e
            } = await import(`./lovegarden-BX8w37Fj.js`);
            return {
              createLovegarden: e
            };
          },
          __vite__mapDeps([0, 1, 2, 3, 4, 5, 6]),
      )
    ).createLovegarden(e, n) :
    await c0(e, n);
  return (
    (r.id = t),
    (r.name = n.name),
    (r.dispose = () => {
      r.root.parent && (r.root.removeFromParent(), e.unsetStatic?.(r.staticRoot), s0(r.root));
    }),
    r
  );
};
var o0 = {
  saturation: 1.08,
  contrast: 1.09,
  vignette: 0.2,
  exposure: 1.12,
  tint: `#ffffff`
};
function s0(e) {
  let t = new Set(),
    n = new Set(),
    r = new Set(),
    i = new Set(),
    a = (e, t) => {
      if (e && typeof e == `object` && !i.has(e)) {
        if ((i.add(e), e.isTexture)) r.add(e);
        else if (e.isNode) {
          e.isTextureNode && a(e.value, t);
          for (let n of e.getChildren?.() ?? []) a(n, t);
        } else if (Array.isArray(e))
          for (let n of e) a(n, t);
      }
    };
  e.traverse((e) => {
    e.geometry && t.add(e.geometry);
    for (let t of [e.material].flat()) t && n.add(t);
    if (e.isArenaAmbientLight) {
      for (let t of e.sh ?? []) r.add(t);
      e.dispose?.();
    }
  });
  for (let e of n) {
    for (let t in e) a(e[t]);
    for (let t in e.userData) a(e.userData[t]);
    e.dispose();
  }
  for (let t of e.userData.textures ?? []) r.add(t);
  for (let e of t) e.dispose();
  for (let e of r)(e.dispose(), e.image?.close?.());
};
async function c0(e, {
  dir: t
}) {
  oa();
  let {
    BASE: n,
    tex: r,
    glb: i,
    json: a,
    floats: o
  } = uo(t), {
      scene: s
    } = e,
    c = new m();
  c.name = `arena`;
  let l = new m();
  ((l.name = `arena-statisk`), c.add(l));
  let u = (e, t) => r(e, {
      srgb: !0,
      repeat: !0,
      ...t
    }),
    d = (e, t) => r(e, {
      repeat: !0,
      ...t
    }),
    [f, p, h, _, v, y, b] = await Promise.all([
      i(`arena`),
      a(`arena.json`),
      o(`height.bin`),
      (async () => {
        let e = [`dirt`, `dirt2`, `gravel`, `grass`, `block`, `tre`, `iron`],
          t = {};
        return (
          await Promise.all([
            ...e.flatMap((e) => [
              u(e + `_c`).then((n) => (t[e + `_c`] = n)),
              d(e + `_n`).then((n) => (t[e + `_n`] = n)),
            ]),
            ...[`pillar`, `wood`, `trim`].flatMap((e) => [
              r(e + `_c`, {
                srgb: !0
              }).then((n) => (t[`A_` + e + `_c`] = n)),
              r(e + `_n`).then((n) => (t[`A_` + e + `_n`] = n)),
              r(e + `_orm`).then((n) => (t[`A_` + e + `_orm`] = n)),
            ]),
            r(`ground_mask`).then((e) => (t.mask = e)),
            d(`foot_n`).then((e) => (t.foot_n = e)),
            r(`sky`, {
              srgb: !0,
              mips: !1
            }).then((e) => (t.sky = e)),
            r(`moon`, {
              srgb: !0,
              mips: !0
            }).then((e) => (t.moon = e)),
            r(`banner_red`, {
              srgb: !0
            }).then((e) => (t.red = e)),
            r(`banner_blue`, {
              srgb: !0
            }).then((e) => (t.blue = e)),
          ]),
          t
        );
      })(),
      i0(r(`lm_static`, {
        mips: !0,
        aniso: 4
      })),
      i0(r(`lm_ground`, {
        aniso: 4
      })),
      i0(sa(n)),
    ]),
    S = new la();
  (b && ((S.sh = b), S.scale3.value.setScalar(1)), c.add(S));
  let {
    nx: C,
    nz: w,
    hx: T,
    hz: E
  } = p.height,
    D = (e, t) => {
      let n = Math.min(C - 1.001, Math.max(0, ((e + T) / (2 * T)) * (C - 1))),
        r = Math.min(w - 1.001, Math.max(0, ((t + E) / (2 * E)) * (w - 1))),
        i = n | 0,
        a = r | 0,
        o = n - i,
        s = r - a,
        c = a * C + i;
      return (h[c] * (1 - o) + h[c + 1] * o) * (1 - s) + (h[c + C] * (1 - o) + h[c + C + 1] * o) * s;
    },
    O = [{
        c: _.A_wood_c,
        n: _.A_wood_n,
        orm: _.A_wood_orm,
        dc: _.tre_c,
        dn: _.tre_n,
        dMean: 0.054,
        lm: v
      },
      {
        name: `treverk`,
        detail: 20 / 1.1,
        dStrength: 0.45,
        dNormal: 0.45,
        dust: 0.75,
        grade: [1.62, 1.58, 0.92],
        bounce: 0.28,
        mean: [0.15, 0.046, 0.015],
      },
    ],
    k = [{
        c: _.A_trim_c,
        n: _.A_trim_n,
        orm: _.A_trim_orm,
        dc: _.block_c,
        dn: _.block_n,
        dMean: 0.215,
        lm: v,
      },
      {
        name: `beslag`,
        detail: 7.75,
        dStrength: 0.2,
        dNormal: 0.25,
        dust: 0.16,
        bounce: 0.7
      },
    ],
    A = _n(new at(1, 1, 1, 1)),
    j = _n(new L(1, 1)),
    M = _n(new L(1, 1)),
    N = ti.x.greaterThan(0),
    P = ti.z.greaterThan(0),
    F = co(x(P, j.x, j.y)),
    I = {
      pillar: aa({
        c: _.A_pillar_c,
        n: _.A_pillar_n,
        orm: _.A_pillar_orm,
        dc: _.block_c,
        dn: _.block_n,
        dMean: 0.215,
        lm: v,
      }, {
        name: `søyler`,
        detail: 12.7 / 2.2,
        dStrength: 0.18,
        dNormal: 0.28,
        dust: 0.4,
        grade: [1.05, 1.1, 0.98],
      }, ),
      wood: aa(...O),
      trim: aa(...k),
      ground: ca({
        ..._,
        lm: y,
        under: F
      }, {
        lm: !!y
      }),
    },
    ee = (e, t, n) => (
      n && ((e = n[0] * e + n[12]), (t = n[10] * t + n[14])),
      Math.abs(e) < 10.4 && Math.abs(t) > 33.4
    ),
    R = {
      wood: aa(...O),
      trim: aa(...k)
    },
    te = (e, t) => {
      ((e.maskNode = t.greaterThan(ne(g.xy))), (e.maskShadowNode = ce(!0)));
    },
    z = 0.47,
    B = (e, t, n) => _e(e, U(n, t, ti.y)),
    re = x(ti.z.abs().greaterThan(41), x(P, M.x, M.y), x(P, j.x, j.y));
  te(I.pillar, B(x(P, x(N, A.w, A.z), x(N, A.y, A.x)), z, 0.54));
  for (let e in R)
    te(
      R[e],
      _e(
        x(
          ti.z.abs().greaterThan(38.6),
          B(re, 1.6, 2.1),
          x(ti.x.abs().greaterThan(3.7), B(re, -0.1, 0.02), B(re, 0.15, 0.3)),
        ),
        U(8.4, 10, ti.x.abs()),
      ),
    );
  for (let e of [`pillar`, `wood`, `trim`, `ground`]) {
    let t = f[e],
      n = new m();
    ((n.name = e), l.add(n));
    for (let r of e === `ground` ?
        [t.geometry] :
        e === `pillar` ?
        r0(t.geometry, (e, t) => +(e > 0) + (t > 0 ? 2 : 0)) :
        r0(t.geometry, (e, n) =>
          ee(e, n, t.userData.quant?.elements) ?
          n > 0 ?
          10 :
          11 :
          Math.floor((Math.atan2(e / 30, n / 36) / Math.PI + 1) * 5 + 0.5) % 10,
        )) {
      let i = new ar(r, R[e] && r.userData.zone >= 10 ? R[e] : I[e]);
      ((i.receiveShadow = !0),
        (i.castShadow = e !== `ground`),
        t.userData.quant && t.userData.quant.decompose(i.position, i.quaternion, i.scale),
        (i.name = e + `-del`),
        n.add(i));
    }
  }
  c.add(po(_, ni.pillars, z));
  let V = aa({
    c: _.A_trim_c,
    n: _.A_trim_n,
    orm: _.A_trim_orm,
    lm: null
  }, {
    name: `gitter`,
    dust: 0,
    probes: !0
  }, );
  te(V, re);
  let ie = ro(f, V, ni.gates);
  (c.add(ie.root), c.add(oo(p.banners, _, x(ti.z.abs().greaterThan(34.8), re, K(1)))));
  let H = _.mask.image,
    ae = new OffscreenCanvas(H.width, H.height).getContext(`2d`, {
      willReadFrequently: !0
    });
  ae.drawImage(H, 0, 0);
  let oe = ae.getImageData(0, 0, H.width, H.height).data,
    se = (e, t) => {
      let n = Math.min(H.width - 1, Math.max(0, (((e + T) / (2 * T)) * H.width) | 0)),
        r = Math.min(H.height - 1, Math.max(0, (((t + E) / (2 * E)) * H.height) | 0));
      return oe[(r * H.width + n) * 4] / 255;
    },
    le = (e, t) => {
      let n = 0;
      for (let r = 0; r < 8; r++)
        n = Math.max(n, e * Math.cos((r * Math.PI) / 4) + t * Math.sin((r * Math.PI) / 4));
      return n;
    },
    ue = (e, t) => ni.pillars.some((n) => le(e - n.x, t - n.z) < 3.02),
    de = i_({
      ..._,
      lm: y
    }, {
      sample: se,
      heightAt: D,
      half: [T, E],
      avoid: ue
    });
  n0.nograss || c.add(de);
  let fe = to(_);
  c.add(fe);
  let pe = await i0(f1({
    T: _,
    tex: r,
    glb: i,
    json: a,
    root: c,
    staticRoot: l
  }));
  (t0({
      T: _,
      fires: p.fires,
      root: c
    }),
    (c.userData.textures = [...Object.values(_), v, y].filter(Boolean)),
    s.add(c));
  let me = 0;
  return {
    root: c,
    staticRoot: l,
    ambient: S,
    heightAt: D,
    wind: ua,
    lightScale: lo,
    models: f,
    materials: I,
    gates: ie,
    setActors(e) {
      ao.value = Math.min(16, e?.length ?? 0);
      for (let t = 0; t < 16; t++) {
        let n = e?.[t];
        n ? _a[t].set(n.x, n.z, n.r ?? 0.5, 1) : (_a[t].w = 0);
      }
    },
    fadePillars(e) {
      (A.value.fromArray(e), j.value.fromArray(e, 4), M.value.set(e[6] ?? 1, e[7] ?? 1));
    },
    openGates() {
      ie.open();
    },
    closeGates() {
      ie.close();
    },
    update(e, t) {
      ((me += e),
        ie.update(e, me),
        t && (fe.position.copy(t.position), de.userData.update(t.position)),
        pe?.update?.(e, me, t));
    },
  };
};
export { a0 };
