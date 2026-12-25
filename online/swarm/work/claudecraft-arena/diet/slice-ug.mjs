import { I as y, h as dt, ir as gt, Lr as C, Cr as c, $r as t, Dn as d, Ln as S, p as mn, ur as ar, wr as dr, V as V, un as ir, Pt as I, u as rr, ht as mt, Gt as g, C as s, y as hr, P as N, wt as fr, kt as rn, ct as tt, dn as rt, R as R, lt as K, tt as nr, lr as on, D as u, O as M, w as lr, d as nt, N as O, l as an, S as te, kr as nn, An as i, f as st, b as he, rn as _n, Sn as z, in as ht, ei as at, x as pr, et as ot, bt as _e, xt as mr, qt as gn, cn as et, Zt as U, gt as ut, ln as G, ot as pn, St as B, T as ne, Jt as x, en as W, E as f, Zr as de, Mr as E, z as ei, A as r, W as H, Qr as L, M as T, v as or, m as sn, B as a, mt as cn, Xr as oe, Pr as F, hr as pt, Pn as P, Nt as j, Lt as w, j as _t, st as tr, k as tn, Mt as D, H as _, nt as un, Xt as se, rt as er, Yt as ue, G as h, g as lt, q as hn, Nr as A, U as re, _ as fe, zt as ti } from './nodes-CZbcYd5U.js';
import { t as ia } from './kort-DZwL1YMX.js';
import { _ as ni } from './world-3qRJ45ut.js';
import { n as ta, i as ea, t as ra } from './lights-Ct94mnQr.js';
var uf = {
    radius: _n(2.2),
    power: _n(2.3),
    slices: _n(2, `int`),
    steps: _n(3, `int`),
    figure: _n(0.85),
    direct: _n(0.5),
  };
var df = f(`halvdybde`, {
    type: P,
    format: F,
    filter: pt
  });
var ff = {
    type: oe,
    format: F,
    filter: pt
  };
var pf = f(`ao`, ff);
var mf = f(`ao-h`, ff);
var hf = f(`ao-v`, ff);
var gf = W(df.texture);
var _f = W(hf.texture);
var ep = _n(new L());
var tp = new pr(
    `Halv dybde`,
    R(() => {
      let e = mt(g).mul(2).min(mt(hr.inSize).sub(1)),
        t = s.depth.load(e).r;
      return ir(t.greaterThanEqual(1).select(K(5e3), r(t)), 0, 0, 1);
    })(),
  );
var np = (e) => et(e).mul(2).add(0.5).div(hr.inSize);
var rp = (e) => {
    let t = ot(e, mt(0), mt(ep).sub(1)).toConst();
    return tn(np(t)).mul(gf.load(t).r);
  };
var ip = new pr(
    `GTAO`,
    R(() => {
      let e = mt(g).toConst(),
        t = gf.load(e).r.toConst(),
        n = K(1).toVar();
      return (
        ei(t.lessThan(160), () => {
          let r = tn(np(e)).mul(t.mul(0.9992)).toConst(),
            i = D(s.normal.load(e.mul(2)).xyz.mul(2).sub(1)).toConst(),
            o = D(r.negate()).toConst(),
            c = uf.radius,
            l = mr(c.mul(hr.proj.element(1).element(1)).mul(ep.y).mul(0.5).div(t), 120).toConst(),
            u = ne(g.add(hr.phase.mul(47.13))).toConst(),
            d = ne(g.yx.add(hr.phase.mul(91.7)).add(17)).toConst(),
            f = K(0).toVar();
          (ei(l.lessThan(1.2), () => {
              f.assign(K(uf.slices));
            }).Else(() => {
              a({
                start: cn(0),
                end: uf.slices,
                type: `int`,
                condition: `<`,
                name: `s`
              }, ({
                s: t
              }) => {
                let n = K(t).add(u).div(K(uf.slices)).mul(_).toConst(),
                  s = un(n).toConst(),
                  p = se(n).toConst(),
                  m = et(s, p.negate()).mul(l).toConst(),
                  g = G(s, p, 0).toConst(),
                  v = g.sub(o.mul(pn(g, o))).toConst(),
                  y = D(er(v, o)).toConst(),
                  b = i.sub(y.mul(pn(i, y))).toConst(),
                  x = ut(b).max(1e-4).toConst(),
                  S = ot(pn(b, o).div(x), 0, 1).toConst(),
                  C = ue(pn(v, b)).mul(h(S)).toConst(),
                  w = un(C.add(_.mul(0.5))).toConst(),
                  T = un(C.sub(_.mul(0.5))).toConst(),
                  E = w.toVar(),
                  O = T.toVar();
                a({
                  start: cn(0),
                  end: uf.steps,
                  type: `int`,
                  condition: `<`,
                  name: `k`
                }, ({
                  k: t
                }) => {
                  let n = K(t).add(d).div(K(uf.steps)).toConst(),
                    i = n.mul(n).add(K(1.3).div(l)).toConst(),
                    a = mt(m.mul(i).round()).toConst(),
                    s = rp(e.add(a)).sub(r).toConst(),
                    u = rp(e.sub(a)).sub(r).toConst(),
                    f = ut(s).max(1e-4).toConst(),
                    p = ut(u).max(1e-4).toConst(),
                    h = ot(f.div(c).mul(-1.6).add(1.6), 0, 1),
                    g = ot(p.div(c).mul(-1.6).add(1.6), 0, 1);
                  (E.assign(_e(E, B(w, pn(s, o).div(f), h))), O.assign(_e(O, B(T, pn(u, o).div(p), g))));
                });
                let k = h(ot(O, -1, 1))
                  .negate()
                  .toConst(),
                  A = h(ot(E, -1, 1)).toConst(),
                  j = (e) =>
                  S.add(e.mul(2).mul(se(C)))
                  .sub(un(e.mul(2).sub(C)))
                  .mul(0.25);
                f.addAssign(x.mul(j(k).add(j(A))));
              });
            }),
            n.assign(ot(f.div(K(uf.slices)), 0.02, 1).pow(uf.power)),
            n.assign(B(n, 1, U(90, 160, t))));
        }),
        ir(n, 0, 0, 1)
      );
    })(),
  );
var ap = (e, t, n) => {
    let r = W(t.texture);
    return new pr(
      e,
      R(() => {
        let e = mt(g).toConst(),
          t = gf.load(e).r.toConst(),
          i = r.load(e).r.mul(0.3).toVar(),
          a = K(0.3).toVar(),
          o = mt(ep).sub(1);
        for (let s of [-3, -2, -1, 1, 2, 3]) {
          let c = ot(e.add(mt(n[0] * s, n[1] * s)), mt(0), o).toConst(),
            l = tr(H(gf.load(c).r.sub(t)).div(t.mul(0.02).add(0.02)).negate())
            .mul(0.28 - Math.abs(s) * 0.05)
            .toConst();
          (i.addAssign(r.load(c).r.mul(l)), a.addAssign(l));
        }
        return ir(i.div(a), 0, 0, 1);
      })(),
    );
  };
var op = ap(`AO jevn h`, pf, [1, 0]);
var sp = ap(`AO jevn v`, mf, [0, 1]);
var cp = (e, t, n) => {
    let r = et(t).sub(0).mul(0.5).toConst(),
      i = mt(r.floor()).toConst(),
      a = r.fract().toConst(),
      o = mt(ep).sub(1),
      s = ir(0),
      c = K(0);
    for (let [t, r] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ]) {
      let l = mr(i.add(mt(t, r)), o).toConst(),
        u = (t ? a.x : a.x.oneMinus())
        .mul(r ? a.y : a.y.oneMinus())
        .add(0.02)
        .div(H(gf.load(l).r.sub(n)).div(n.mul(0.01).add(0.01)).add(0.05))
        .toConst();
      ((s = s.add(e.load(l).mul(u))), (c = c.add(u)));
    }
    return s.div(c);
  };
var lp = (e, t) => cp(_f, e, t).r;
var up = Array.from({
    length: 12
  }, () => new at());
var dp = Array.from({
    length: 12
  }, () => new at());
var fp = {
    pos: ht(up, `vec4`),
    size: ht(dp, `vec4`),
    count: _n(0, `int`),
    figs: up,
    figH: dp
  };
var pp = R(
    ([e, t]) => {
      let n = K(1).toVar();
      return (
        a({
          start: cn(0),
          end: fp.count,
          type: `int`,
          condition: `<`
        }, ({
          i: r
        }) => {
          let i = fp.pos.element(r).toConst(),
            a = fp.size.element(r).x.toConst(),
            o = e.sub(i.xyz).toConst();
          ei(pn(o.xz, o.xz).lessThan(i.w.mul(i.w).mul(30)), () => {
            let s = (n, r) => {
                let a = i.xyz
                  .add(G(0, n, 0))
                  .sub(e)
                  .toConst(),
                  o = ut(a).max(r);
                return ot(pn(t, a.div(o)), 0, 1).mul(r.mul(r).div(o.mul(o)));
              },
              c = s(a.mul(0.13), i.w.mul(0.62))
              .mul(0.8)
              .add(s(a.mul(0.5), i.w))
              .toConst(),
              l = U(0.35, 0.1, o.y)
              .mul(U(0.3, 0.8, t.y))
              .mul(fp.size.element(r).y);
            n.mulAssign(c.mul(l).mul(uf.figure).clamp(0, 0.85).oneMinus());
          });
        }),
        n
      );
    }, {
      p: `vec3`,
      n: `vec3`,
      return: `float`
    },
  );
var mp = {
    setSize(e, t) {
      let n = Math.ceil(e / 2),
        r = Math.ceil(t / 2);
      ep.value.set(n, r);
      for (let e of [df, pf, mf, hf]) e.setSize(n, r);
      return [n, r];
    },
    setView(e, t) {
      let n = Math.ceil(e / 2),
        r = Math.ceil(t / 2);
      ep.value.set(n, r);
      for (let e of [df, pf, mf, hf]) e.viewport.set(0, 0, n, r);
      return [n, r];
    },
    depth(e) {
      tp.render(e, df);
    },
    render(e) {
      (ip.render(e, pf), op.render(e, mf), sp.render(e, hf));
    },
    passes: [tp, ip, op, sp],
    halfSize: ep,
  };
var hp = {
    density: _n(0.01),
    height: _n(4.5),
    reach: _n(75),
    steps: _n(14, `int`),
    g: _n(0.8),
    sun: _n(1.8),
    clear: _n(38),
    sky: _n(new z(0.2, 0.42, 0.46)),
    magic: _n(0.006),
    on: _n(1),
  };
var gp = f(`støv`, {
    filter: pt
  });
var _p = f(`støv-h`, {
    filter: pt
  });
var em = f(`støv-v`, {
    filter: pt
  });
var tm = W(em.texture);
var nm = new pr(
    `Støv og stråler`,
    R(() => {
      let e = mt(g).toConst(),
        t = gf.load(e).r.toConst(),
        n = et(e).mul(2).add(0.5).div(hr.inSize),
        r = hr.viewInv.mul(ir(tn(n), 0)).xyz.toConst(),
        i = ut(r).toConst(),
        o = r.div(i).toConst(),
        s = mr(t.mul(i), hp.reach).toConst(),
        c = ne(g.add(hr.phase.mul(63.7))).toConst(),
        l = s.div(K(hp.steps)).toConst(),
        u = K(1).toVar(),
        d = G(0).toVar(),
        f = pn(o, te.dir).toConst(),
        p = hp.g,
        m = p
        .mul(p)
        .oneMinus()
        .div(p.mul(p).add(1).sub(p.mul(f).mul(2)).pow(1.5))
        .mul(1 / 12.566)
        .toConst(),
        h = te.color.mul(m.sub(0.1).max(0)).mul(hp.sun).toConst();
      return (
        a({
          start: cn(0),
          end: hp.steps,
          type: `int`,
          condition: `<`
        }, ({
          i: e
        }) => {
          let t = K(e).add(c).mul(l).toConst(),
            n = hr.pos.add(o.mul(t)).toConst(),
            r = hp.density
            .mul(tr(n.y.max(0).div(hp.height).negate()).add(0.06))
            .mul(l)
            .toConst(),
            i = lt(n).mul(sn(n)),
            a = U(hp.clear, hp.clear.add(40), t).toConst();
          (d.addAssign(h.mul(i).add(G(hp.sky).mul(a).mul(0.25)).mul(r).mul(u)),
            u.mulAssign(tr(r.mul(a).negate())));
        }),
        a({
          start: cn(0),
          end: ra.count,
          type: `int`,
          condition: `<`
        }, ({
          i: e
        }) => {
          let t = ra.world.element(e).toConst(),
            n = t.xyz.sub(hr.pos).toConst(),
            r = pn(n, o).toConst(),
            i = _e(pn(n, n).sub(r.mul(r)), 0.02)
            .sqrt()
            .toConst(),
            a = ot(i.div(t.w), 0, 1).oneMinus().pow2();
          d.addAssign(
            ra.color
            .element(e)
            .xyz.mul(
              hn(s.sub(r).div(i))
              .add(hn(r.div(i)))
              .div(i.add(0.15)),
            )
            .mul(a)
            .mul(hp.magic),
          );
        }),
        ir(d, u)
      );
    })(),
  );
var rm = (e, t, n) => {
    let r = W(t.texture);
    return new pr(
      e,
      R(() => {
        let e = mt(g).toConst(),
          t = gf.load(e).r.toConst(),
          i = r.load(e).mul(0.2).toVar(),
          a = K(0.2).toVar(),
          o = mt(mp.halfSize).sub(1);
        for (let s of [-6, -4, -2, -1, 1, 2, 4, 6]) {
          let c = ot(e.add(mt(n[0] * s, n[1] * s)), mt(0), o).toConst(),
            l = tr(H(gf.load(c).r.sub(t)).div(t.mul(0.06).add(0.1)).negate())
            .mul(Math.exp((-s * s) / 18) * 0.2)
            .toConst();
          (i.addAssign(r.load(c).mul(l)), a.addAssign(l));
        }
        return i.div(a);
      })(),
    );
  };
var im = rm(`Støv jevn h`, gp, [1, 0]);
var am = rm(`Støv jevn v`, _p, [0, 1]);
var om = (e, t) => cp(tm, e, t);
var sm = R(() => {
    let e = j.toVar();
    return (
      ei(hp.on.greaterThan(0), () => {
        let t = cp(tm, mt(g), w.z.negate()).toConst();
        e.assign(ir(j.rgb.mul(t.a).add(t.rgb), j.a));
      }),
      e
    );
  })();
var cm = {
    setSize(e, t) {
      for (let n of [gp, _p, em]) n.setSize(e, t);
    },
    setView(e, t) {
      for (let n of [gp, _p, em]) n.viewport.set(0, 0, e, t);
    },
    render(e) {
      (nm.render(e, gp), im.render(e, _p), am.render(e, em));
    },
    passes: [nm, im, am],
  };
var lm = {
    threshold: _n(2),
    knee: _n(0.8),
    veil: _n(0.012),
    strength: _n(0.55),
    spread: _n(0.62)
  };
var um = 6;
var dm = {
    type: de,
    format: E
  };
var fm = Array.from({
    length: um
  }, (e, t) => f(`glød ned ` + t, dm));
var pm = Array.from({
    length: 5
  }, (e, t) => f(`glød opp ` + t, dm));
var mm = Array.from({
    length: 7
  }, () => _n(new L()));
var hm = (e) => {
    let t = _e(e.r, _e(e.g, e.b)).toConst(),
      n = ot(t.sub(lm.threshold).add(lm.knee), 0, lm.knee.mul(2)).toConst();
    return e.mul(
      _e(n.mul(n).div(lm.knee.mul(4).add(1e-4)), t.sub(lm.threshold))
      .div(t.max(1e-4))
      .add(lm.veil),
    );
  };
var gm = (e, t, n) =>
  R(() => {
    let r = (r, i) => {
        let a = e
          .sample(gn.add(et(r, i).mul(t)))
          .level(0)
          .rgb.clamp(0, 400);
        return n ? hm(a) : a;
      },
      i = r(-2, -2),
      a = r(0, -2),
      o = r(2, -2),
      s = r(-2, 0),
      c = r(0, 0).toConst(),
      l = r(2, 0),
      u = r(-2, 2),
      d = r(0, 2),
      f = r(2, 2),
      p = r(-1, -1),
      m = r(1, -1),
      h = r(-1, 1),
      g = r(1, 1),
      [_, v, y, b, x, S, C, w] = [i, a, o, s, l, u, d, f].map((e) => e.toConst()),
      T = [
        [p.add(m).add(h).add(g).mul(0.25), 0.5],
        [_.add(v).add(b).add(c).mul(0.25), 0.125],
        [v.add(y).add(c).add(x).mul(0.25), 0.125],
        [b.add(c).add(S).add(C).mul(0.25), 0.125],
        [c.add(x).add(C).add(w).mul(0.25), 0.125],
      ],
      E = G(0),
      D = K(0);
    for (let [e, t] of T) {
      let r = e.toConst(),
        i = n ?
        K(t)
        .div(
          pn(r, G(0.3, 0.5, 0.2))
          .mul(0.25)
          .add(1),
        )
        .toConst() :
        K(t);
      ((E = E.add(r.mul(i))), (D = D.add(i)));
    }
    return ir(E.div(D), 1);
  })();
var _m = (e, t, n) =>
  R(() => {
    let r = (n, r, i) =>
      e
      .sample(gn.add(et(n, r).mul(t)))
      .level(0)
      .rgb.mul(i),
      i = r(0, 0, 4)
      .add(r(-1, 0, 2))
      .add(r(1, 0, 2))
      .add(r(0, -1, 2))
      .add(r(0, 1, 2))
      .add(r(-1, -1, 1))
      .add(r(1, -1, 1))
      .add(r(-1, 1, 1))
      .add(r(1, 1, 1))
      .div(16);
    return ir(
      n
      .sample(gn)
      .level(0)
      .rgb.add(i.mul(lm.spread.mul(1.55))),
      1,
    );
  })();
var eh = (e) => et(1).div(e);
var th = fm.map(
    (e, t) => new pr(`Glød ned ` + t, gm(t ? W(fm[t - 1].texture) : s.fx, eh(mm[t]), t === 0)),
  );
var nh = pm.map(
    (e, t) =>
    new pr(
      `Glød opp ` + t,
      _m(W((t === 4 ? fm[5] : pm[t + 1]).texture), eh(mm[t + 2]), W(fm[t].texture)),
    ),
  );
var rh = W(pm[0].texture);
var ih = {
    setSize(e, t) {
      mm[0].value.set(e, t);
      for (let n = 0; n < um; n++)
        ((e = Math.max(1, e >> 1)),
          (t = Math.max(1, t >> 1)),
          fm[n].setSize(e, t),
          n < 5 && pm[n].setSize(e, t),
          mm[n + 1].value.set(e, t));
    },
    render(e) {
      for (let t = 0; t < um; t++) th[t].render(e, fm[t]);
      for (let t = 4; t >= 0; t--) nh[t].render(e, pm[t]);
    },
    passes: [...th, ...nh],
  };
var ah = {
    on: _n(0),
    distance: _n(6),
    range: _n(2),
    strength: _n(1),
    radius: _n(14),
    size: _n(new L(1, 1)),
  };
var oh = f(`dybdeuskarphet`, {});
var sh = W(oh.texture);
var ch = 40;
var lh = (e) => r(s.depth.load(ot(mt(e.mul(hr.inSize)), mt(0), mt(hr.inSize).sub(1))).r).min(400);
var uh = (e) => U(ah.range, ah.range.mul(5), H(e.sub(ah.distance))).mul(ah.strength);
var dh = new pr(
    `Dybdeuskarphet`,
    R(() => {
      let e = gn.toConst(),
        t = lh(e).toConst(),
        n = ah.radius.mul(ah.size.y.div(720)).toConst(),
        r = uh(t).toConst(),
        i = s.fx.sample(e).level(0).rgb.min(6).toVar(),
        o = K(1).toVar(),
        c = K(0).toVar();
      return (
        a({
          start: cn(0),
          end: cn(ch),
          type: `int`,
          condition: `<`
        }, ({
          i: a
        }) => {
          let l = _t(K(a), K(ch), K(0.7)).toConst(),
            u = e.add(l.mul(n).div(ah.size)).toConst(),
            d = lh(u).toConst(),
            f = l.length().toConst(),
            p = uh(d).toConst(),
            m = d
            .greaterThan(t)
            .select(ot(p, 0, r.mul(2)), p)
            .toConst(),
            h = U(f.sub(0.08), f.add(0.08), m).mul(p.greaterThan(0.01).select(1, 0)).toConst();
          (i.addAssign(B(i.div(o), s.fx.sample(u).level(0).rgb.min(6), h)),
            o.addAssign(1),
            c.addAssign(h.mul(d.lessThan(t.sub(0.3)).select(1, 0))));
        }),
        ir(i.div(o), c.mul(2 / ch).clamp(0, 1))
      );
    })(),
  );
var fh = (e) =>
  R(() => {
    let t = e.toVar();
    return (
      ei(ah.on.greaterThan(0), () => {
        let e = et(1).div(ah.size).toConst(),
          n = (t, n) => sh.sample(gn.add(et(t, n).mul(e))).level(0),
          r = n(-0.8, -0.8).add(n(0.8, -0.8)).add(n(-0.8, 0.8)).add(n(0.8, 0.8)).mul(0.25).toConst(),
          i = uh(lh(gn)).toConst();
        t.assign(B(t, r.rgb, _e(U(0.02, 0.25, i), r.a)));
      }),
      t
    );
  })();
var ph = {
    setSize(e, t) {
      let n = Math.max(4, e >> 1),
        r = Math.max(4, t >> 1);
      (oh.setSize(n, r), ah.size.value.set(n, r));
    },
    render(e) {
      ah.on.value > 0 && dh.render(e, oh);
    },
    passes: [dh],
  };
var mh = {
    exposure: _n(1.12),
    saturation: _n(1.08),
    contrast: _n(1.09),
    vignette: _n(0.2),
    tint: _n(new z(1, 1, 1)),
    sharpen: _n(0.55),
    fade: _n(0),
    shadowTint: _n(new z(0.99, 0.97, 1.1)),
    lightTint: _n(new z(1, 1, 0.97)),
  };
var hh = G(0.2126, 0.7152, 0.0722);
var gh = 0.58;
var _h = (e) => x(e.lessThan(gh), e, K(1).sub(K(0.42000000000000004 ** 2).div(e.add(1 - 2 * gh))));
var eg = (e) => {
    let t = _e(e.r, _e(e.g, e.b)).max(1e-5).toConst(),
      n = _h(t).toConst(),
      r = B(e.div(t).mul(n), G(_h(e.r), _h(e.g), _h(e.b)), 0.25).toConst();
    return B(r, G(n), U(2.2, 16, t).mul(0.8)).clamp(0, 1);
  };
var tg = (e) =>
  x(
    e.lessThanEqual(0.0031308),
    e.mul(12.92),
    e
    .max(1e-6)
    .pow(1 / 2.4)
    .mul(1.055)
    .sub(0.055),
  );
var ng = new pr(
    `Ut`,
    R(() => {
      let e = mt(g).toConst(),
        t = mt(hr.outSize).sub(1),
        n = (n, r) => {
          let i = s.fx.load(ot(e.add(mt(n, r)), mt(0), t)).rgb.toConst();
          return i.div(_e(i.r, _e(i.g, i.b)).add(1)).toConst();
        },
        r = n(0, 0),
        i = n(0, -1),
        a = n(-1, 0),
        o = n(1, 0),
        c = n(0, 1),
        l = mr(mr(i, a), mr(o, c)).toConst(),
        u = _e(_e(i, a), _e(o, c)).toConst(),
        d = mr(l, r).div(u.mul(4).add(1e-4)),
        f = K(1).sub(_e(u, r)).div(l.mul(4).sub(4).sub(1e-4)),
        p = _e(d.negate(), f).toConst(),
        m = _e(-0.1875, mr(_e(p.r, _e(p.g, p.b)), 0))
        .mul(mh.sharpen)
        .toConst(),
        h = i.add(a).add(o).add(c).mul(m).add(r).div(m.mul(4).add(1)).clamp(0, 0.998).toConst(),
        _ = fh(h.div(_e(h.r, _e(h.g, h.b)).oneMinus())).toVar();
      _.addAssign(rh.sample(gn).level(0).rgb.mul(lm.strength));
      let v = gn
        .sub(0.5)
        .mul(et(hr.outSize.x.div(hr.outSize.y).mul(0.8), 1))
        .toConst();
      (_.mulAssign(U(0.35, 1.05, ut(v)).mul(mh.vignette).oneMinus()),
        _.mulAssign(G(mh.tint).mul(mh.exposure)));
      let y = eg(_).toVar(),
        b = pn(y, hh).toConst();
      (y.mulAssign(B(G(mh.shadowTint), G(mh.lightTint), U(0.03, 0.3, b))),
        y.assign(B(G(pn(y, hh)), y, mh.saturation).max(0)));
      let x = tg(pn(y, hh).max(1e-4).toConst()).toConst(),
        S = x.sub(0.42).mul(mh.contrast).add(0.42).max(0.004).div(x),
        C = tg(y.mul(S.pow(2.2)).clamp(0, 1)).toVar();
      return (
        C.mulAssign(mh.fade.oneMinus()),
        C.addAssign(
          ne(g.add(hr.phase.mul(13.7)))
          .sub(0.5)
          .div(255),
        ),
        ir(C.clamp(0, 1), 1)
      );
    })(),
  );
var rg = {
    render(e, t = null) {
      ng.render(e, t);
    },
    passes: [ng],
  };
var ig = {
    lav: {
      scale: 0.62,
      maxIn: 16e5,
      maxOut: 42e5,
      floor: 0.82,
      maxRatio: 1,
      shadow: {
        fixed: 3072,
        moving: 2048,
        near: 0
      },
      taps: 6,
      search: 5,
      slices: 1,
      steps: 2,
      air: 0,
      sharpen: 0.75,
    },
    middels: {
      scale: 0.77,
      maxIn: 32e5,
      maxOut: 54e5,
      floor: 0.85,
      maxRatio: 1.5,
      shadow: {
        fixed: 4096,
        moving: 3072,
        near: 1536
      },
      taps: 9,
      search: 6,
      slices: 2,
      steps: 2,
      air: 10,
      sharpen: 0.65,
    },
    hoy: {
      scale: 1,
      maxIn: 53e5,
      maxOut: 84e5,
      floor: 0.885,
      maxRatio: 2,
      shadow: {
        fixed: 6144,
        moving: 4096,
        near: 2048
      },
      taps: 12,
      search: 8,
      slices: 2,
      steps: 3,
      air: 14,
      sharpen: 0.55,
    },
    ultra: {
      scale: 1,
      maxIn: 84e5,
      maxOut: 84e5,
      floor: 0.85,
      maxRatio: 2,
      shadow: {
        fixed: 8192,
        moving: 6144,
        near: 3072
      },
      taps: 20,
      search: 12,
      slices: 3,
      steps: 4,
      air: 24,
      sharpen: 0.5,
    },
  };
var ag = f(`solmaske`, {
    type: oe,
    format: A,
    filter: pt
  });
var og = W(ag.texture);
var sg = new pr(
    `Solmaske`,
    R(() => {
      let e = mt(g).toConst(),
        t = s.depth.load(e).r.toConst(),
        n = r(t).toConst(),
        i = ir(1).toVar();
      return (
        ei(t.lessThan(1), () => {
          let t = T(g.div(hr.inSize), n).toConst(),
            r = hr.viewInv
            .mul(ir(s.normal.load(e).xyz.mul(2).sub(1), 0))
            .xyz.normalize()
            .toConst(),
            a = ne(g.add(hr.phase.mul(77.7))).mul(6.2832),
            o = lp(e, n).toConst();
          i.assign(
            ir(
              or(t, r, a)
              .mul(sn(t))
              .mul(B(1, o, uf.direct)),
              o.mul(pp(t, r)),
              1,
              1,
            ),
          );
        }),
        i
      );
    })(),
  );
var cg = () => og.load(mt(g));
var lg = class extends re {
    static get type() {
      return `SunMaskNode`;
    }
    updateBefore() {}
    setup(e) {
      return e.context.sunMask ? G(cg().r) : G(fe(ti));
    }
  };
async function ug(e, {
  quality: n = `hoy`
} = {}) {
  let r = new y({
    canvas: e,
    antialias: !1,
    depth: !1,
    alpha: !1,
    powerPreference: `high-performance`,
    forceWebGL: (await ia()) !== `webgpu`,
  });
  await r.init();
  let a = r.backend.isWebGPUBackend ? null : r.backend.gl;
  a && dt();
  let o = r._pipelines;
  o?._releaseProgram && o._releasePipeline && (o._releaseProgram = o._releasePipeline = () => {});
  let l = a ?
    () =>
    new Promise((e) => {
      let t = a.fenceSync(a.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if ((a.flush(), !t)) {
        e();
        return;
      }
      let n = () => {
        a.isContextLost() || a.getSyncParameter(t, a.SYNC_STATUS) === a.SIGNALED ?
          (a.deleteSync(t), e()) :
          setTimeout(n, 2);
      };
      setTimeout(n, 2);
    }) :
    () => r.backend.device.queue.onSubmittedWorkDone();
  ((r.outputColorSpace = gt),
    (r.toneMapping = 0),
    (r.shadowMap.enabled = !0),
    (r.shadowMap.type = 1),
    (r.frameAutoUpdate = !1));
  let f = new C(),
    p = new c(55, 1, 0.12, 2e3);
  (p.position.set(0, 4, 18), p.lookAt(0, 1.5, 0));
  let m = new t(...ni.sun.dirToSun).normalize(),
    h = new d(ni.sun.color, 5);
  ((h.name = `sol`),
    h.position.copy(m).multiplyScalar(100),
    (h.castShadow = !0),
    (h.shadow.shadowNode = new lg(h)),
    f.add(h, h.target));
  let _ = new ta();
  f.add(_);
  let v = new S(9427174, 0xc07a3c, 1.7);
  ((v.name = `reservelys`), f.add(v));
  let b = new mn(r, f, m),
    x = new ea(),
    w = new ar(new dr(2, 2), new V());
  {
    let e = w.material;
    ((e.name = `Effektbunn`),
      (e.transparent = !0),
      (e.blending = 0),
      (e.depthFunc = 1),
      (e.depthWrite = !0),
      (e.lights = !1),
      (e.fog = !1),
      (e.vertexNode = ir(I.xy, 0, 1)),
      (e.fragmentNode = ir(rr.load(mt(g)).rgb, 1)),
      (e.depthNode = s.depth.load(
        mt(g.div(hr.outSize).mul(hr.inSize).add(hr.jitter).floor()).clamp(mt(0), mt(hr.inSize).sub(1)),
      ).r),
      (w.frustumCulled = !1),
      (w.renderOrder = -1e9),
      (w.visible = !1),
      (w.castShadow = !1),
      (w.name = `effektbunn`),
      f.add(w));
  }
  let T = new ar(new dr(2, 2), new N());
  {
    let e = T.material;
    ((e.name = `Stråler på himmelen`),
      (e.blending = 2),
      (e.depthTest = !1),
      (e.depthWrite = !1),
      (e.fog = !1),
      (e.lights = !1),
      (e.vertexNode = ir(I.xy, 0, 1)),
      (e.fragmentNode = ir(
        om(mt(g), hr.far).rgb.mul(s.depth.load(mt(g)).r.greaterThanEqual(1).select(1, 0)),
        1,
      )),
      (T.frustumCulled = !1),
      (T.renderOrder = 1e9),
      (T.visible = !1),
      (T.castShadow = !1),
      (T.name = `stråleflate`),
      f.add(T));
  }
  let E = fr({
      normal: ir(rn.mul(tt).mul(0.5).add(0.5), 1),
      velocity: rt
    }),
    D = R((e) => (e.material.isMeshBasicNodeMaterial ? K(1) : cg().g))(),
    k = nr({
      ao: D,
      sunMask: !0
    }),
    A = r.contextNode,
    j = {
      fps: 0,
      frame: 0,
      cpu: 0,
      gpu: 0,
      span: 0,
      passes: {},
      size: [0, 0, 0, 0],
      quality: n,
      scale: 1,
      calls: 0,
      triangles: 0,
      lights: 0,
    },
    P = ig[n],
    F = P.scale,
    ee = 0,
    L = 0,
    z = 0,
    B = 0,
    ne = !!globalThis.__shot,
    re = !globalThis.__shot,
    ie = null,
    H = -1,
    ae = 0,
    oe = null,
    se = !1,
    ce = new on(),
    le = new on(),
    ue = new on(),
    de = [];
  r.onDeviceLost = (e) => {
    ((se = !0), console.error(`Mistet kontakten med skjermkortet: ` + e.message));
  };
  let U = 1,
    fe = 0,
    pe = 0,
    me = (e) => Math.max(8, 2 * Math.round(e / 2));

  function ge() {
    let e = me(ee * Math.max(U, F)),
      t = me(L * Math.max(U, F)),
      n = Math.min(e, me(ee * F)),
      r = Math.min(t, me(L * F));
    if (e !== fe || t !== pe) {
      ((fe = e), (pe = t), u.setSize(e, t), M.setSize(e, t), ag.setSize(e, t));
      let [n, r] = mp.setSize(e, t);
      cm.setSize(n, r);
    }
    hr.inSize.value.set(n, r);
    for (let e of [u, M, ag]) e.viewport.set(0, 0, n, r);
    let [i, a] = mp.setView(n, r);
    (cm.setView(i, a),
      (hr.outSize.value.x !== ee || hr.outSize.value.y !== L) &&
      (hr.outSize.value.set(ee, L),
        lr.setSize(ee, L),
        nt.setSize(ee, L),
        ih.setSize(ee, L),
        ph.setSize(ee, L)),
      (j.scale = F),
      (j.size = [n, r, ee, L]));
  }
  let _e = null;

  function et(e, t) {
    if (!_e) return t();
    let n = new O(r);
    (n.begin(), t(), _e.push([e, n.end()]));
  }
  let it = (e, t) => (e ? e * 0.85 + t * 0.15 : t);

  function at(e) {
    if (a) {
      if (!r.backend.hasTimestamp || z % 3) return e();
      let t = new O(r);
      (t.begin(),
        e(),
        t.end().then((e) => {
          e?.delta > 0 && (j.span = j.gpu = it(j.gpu, e.delta));
        }));
      return;
    }
    if (!r.backend.hasTimestamp || (!ne && z % 3)) return e();
    _e = [];
    let t = _e,
      n = new O(r);
    (n.begin(),
      e(),
      (_e = null),
      n.end().then(async (e) => {
        if (!e?.end) return;
        let n = 0,
          r = 0;
        for (let [e, i] of t) {
          let t = await i;
          if (!t?.end) continue;
          let a = Math.max(0, t.end - Math.max(n, t.start));
          ((r += a), (j.passes[e] = it(j.passes[e], a)), (n = Math.max(n, t.end)));
        }
        ((j.span = it(j.span, e.delta)), (j.gpu = it(j.gpu, r)));
      }));
  }

  function W(e, t) {
    let n = {
      fog: f.fogNode,
      light: r.lighting.enabled,
      bg: f.background
    };
    ((r.autoClear = !0),
      r.setClearColor(0, 0),
      (r.depth = !0),
      e === `forpass` ?
      ((r.lighting.enabled = !1),
        (r.transparent = !1),
        r.setMRT(E),
        r.setRenderTarget(u),
        (f.background = null),
        rt.setProjectionMatrix(ce)) :
      e === `scene` ?
      ((r.transparent = !1),
        r.setRenderTarget(M),
        (r.contextNode = k),
        (f.fogNode = sm),
        (T.visible = P.air > 0)) :
      ((r.opaque = !1), r.setRenderTarget(lr), (w.visible = !0), (f.background = null)));
    try {
      return t();
    } finally {
      ((r.lighting.enabled = n.light),
        (r.transparent = !0),
        (r.opaque = !0),
        r.setMRT(null),
        r.setRenderTarget(null),
        (r.contextNode = A),
        (f.fogNode = n.fog),
        (f.background = n.bg),
        (w.visible = T.visible = !1),
        rt.setProjectionMatrix(null),
        (r.depth = !1));
    }
  }

  function ot() {
    if (f.children.length === H) return;
    H = f.children.length;
    let e = !1;
    (f.traverse((t) => {
        t.isArenaAmbientLight && (e = !0);
      }),
      (v.visible = !e));
  }

  function ct(e) {
    let t = 0,
      n = 0,
      r = 0;
    if (ie) {
      ie.t += e;
      let i = 1 - ie.t / ie.dur;
      if (i <= 0) ie = null;
      else {
        let e = ie.s * i * i,
          a = ie.t * 34,
          o = (e) =>
          Math.sin(+a + e) * 0.5 +
          Math.sin(a * 1.73 + e * 2.1) * 0.32 +
          Math.sin(a * 2.91 + e * 3.7) * 0.18;
        ((n = o(1.3 + ie.seed) * e * 0.03),
          (t = o(4.1 + ie.seed) * e * 0.034),
          (r = o(7.7 + ie.seed) * e * 0.022));
      }
    }
    return {
      dx: n,
      dy: t,
      roll: r
    };
  }

  function lt(e, t) {
    (f.updateMatrixWorld(),
      p.updateMatrixWorld(),
      (f.matrixWorldAutoUpdate = !1),
      ce.copy(p.projectionMatrix));
    let n = hr.inSize.value.x,
      i = hr.inSize.value.y,
      a = z % (F < 0.8 ? 32 : 16),
      o = an.on.value ? dg(a + 1, 2) - 0.5 : 0,
      s = an.on.value ? dg(a + 1, 3) - 0.5 : 0;
    (hr.jitter.value.set(o, s),
      (hr.phase.value = (z * 0.61803398875) % 1),
      hr.prevViewProj.value.copy(le),
      le.multiplyMatrices(ce, p.matrixWorldInverse),
      an.reset.value && hr.prevViewProj.value.copy(le),
      p.projectionMatrix.premultiply(ue.makeTranslation((2 * o) / n, (-2 * s) / i, 0)),
      p.projectionMatrixInverse.copy(p.projectionMatrix).invert(),
      hr.view.value.copy(p.matrixWorldInverse),
      hr.viewInv.value.copy(p.matrixWorld),
      hr.proj.value.copy(p.projectionMatrix),
      hr.projInv.value.copy(p.projectionMatrixInverse),
      hr.pos.value.setFromMatrixPosition(p.matrixWorld),
      (hr.near.value = p.near),
      (hr.far.value = p.far),
      te.dir.value.copy(m),
      te.color.value.copy(h.color).multiplyScalar(h.intensity),
      x.update(e, p),
      ft(),
      et(`skygger`, () => b.render()),
      et(`forpass`, () => W(`forpass`, () => r.render(f, p))),
      et(`ao`, () => {
        (mp.depth(r), mp.render(r));
      }),
      et(`solmaske`, () => sg.render(r, ag)),
      P.air && et(`støv`, () => cm.render(r)),
      et(`scene`, () => W(`scene`, () => r.render(f, p))),
      (j.calls = r.info.render.drawCalls),
      (j.triangles = r.info.render.triangles),
      et(`taa`, () => nt.render(r)),
      p.projectionMatrix.copy(ce),
      p.projectionMatrixInverse.copy(ce).invert(),
      et(`effekter`, () => W(`effekter`, () => r.render(f, p))),
      ah.on.value && et(`uskarphet`, () => ph.render(r)),
      et(`glød`, () => ih.render(r)),
      t && et(`ut`, () => rg.render(r, null)),
      r.setRenderTarget(null),
      (f.matrixWorldAutoUpdate = !0));
  }
  let ut = new t();

  function ft() {
    let e = 0;
    for (let t of de)
      e >= 12 ||
      !t.root.visible ||
      (ut.setFromMatrixPosition(t.root.matrixWorld),
        fp.figs[e].set(ut.x, t.ground ?? Math.min(ut.y, t.floor ?? ut.y), ut.z, t.radius),
        fp.figH[e].set(t.height, t.strength ?? 1, 0, 0),
        e++);
    fp.count.value = e;
  }
  let pt = 0,
    ht = 0,
    _t = 1,
    en = 2.5,
    tn = !1,
    G = 0,
    sn = 0,
    cn = 0,
    ln = () => {
      (G--, (sn = performance.now()));
    },
    un = [],
    dn = 0;

  function fn() {
    if ((G++, !a || r.backend.hasTimestamp)) {
      l().then(ln, ln);
      return;
    }
    let e = performance.now();
    l().then(() => {
      let t = Math.max(e, sn);
      (ln(), (un[dn++ % 6] = sn - t), (j.span = j.gpu = it(j.gpu, Math.min(...un))));
    });
  }

  function pn(e) {
    let t = j.gpu;
    if (((_t -= e), !re || !(t > 0))) return;
    let n = tr.budget * 0.84,
      r = tr.budget * 0.78,
      i = U * hn();
    ((cn = a && F < i + 0.001 && t > 15 ? cn + e : 0),
      (pt = t > n ? pt + e : 0),
      (ht = t < r ? ht + e : 0),
      _t > 0 ||
      (pt > 0.2 && F > i + 1e-4 ?
        ((F = Math.max(i, F * Math.max(0.97, Math.sqrt((n * 0.95) / t)))),
          (_t = 0.35),
          (pt = 0),
          tn && (en = Math.min(20, en * 2)),
          (tn = !1),
          ge()) :
        ht > en &&
        F < U - 1e-4 &&
        ((F = Math.min(U, F * 1.02)), (_t = 1.2), (ht = en - 1.2), (tn = !0), ge())));
  }
  let hn = () => (a && n === `lav` ? 0.65 : P.floor),
    gn = {
      p: new t(),
      q: new nn()
    },
    _n = new nn(),
    er = new i(),
    tr = {
      renderer: r,
      scene: f,
      camera: p,
      sun: h,
      stats: j,
      timeScale: 1,
      focus: null,
      webgl: !!a,
      get strained() {
        return cn > 2;
      },
      budget: 1e3 / 60,
      get full() {
        return G >= 3 && performance.now() - sn < 250;
      },
      get leastGpu() {
        return j.gpu * (0.4 + 0.6 * ((U * hn()) / F) ** 2);
      },
      settings: {
        GRADE: mh,
        BLOOM: lm,
        AIR: hp,
        AO: uf,
        SHADOW: st,
        TAA: an,
        DOF: ah
      },
      get quality() {
        return n;
      },
      get time() {
        return B;
      },
      set profile(e) {
        ne = e;
      },
      get profile() {
        return ne;
      },
      set dynamicResolution(e) {
        re = e;
      },
      get dynamicResolution() {
        return re;
      },
      render(e = 1 / 60) {
        if (se || ae || !ee) return;
        let t = performance.now(),
          n = Math.min(Math.max(e, 0), 0.1),
          i = n * tr.timeScale;
        (z++,
          (B += i),
          (he.t.value = B),
          r.updateFrame(i),
          ot(),
          b.focus.copy(tr.focus ?? ut.set(0, 0, -7).applyMatrix4(p.matrixWorld).setY(1)));
        let a = ct(n);
        (gn.p.copy(p.position),
          gn.q.copy(p.quaternion),
          (a.dx || a.dy || a.roll) &&
          (p.quaternion.multiply(_n.setFromEuler(er.set(a.dy, a.dx, a.roll))),
            p.position.addScaledVector(ut.set(a.dx, a.dy, 0).applyQuaternion(p.quaternion), 2.2)),
          at(() => lt(i, !0)),
          fn(),
          p.position.copy(gn.p),
          p.quaternion.copy(gn.q),
          p.updateMatrixWorld(),
          (j.lights = x.active),
          (j.cpu = j.cpu * 0.9 + (performance.now() - t) * 0.1),
          (j.frame = n * 1e3),
          (j.fps = j.fps * 0.95 + (n > 0 ? 0.05 / n : 0)),
          pn(n));
      },
      resize(
        t = e.clientWidth || innerWidth,
        n = e.clientHeight || innerHeight,
        i = Math.min(globalThis.devicePixelRatio || 1, P.maxRatio),
      ) {
        if (ae) {
          oe = {
            ...oe,
            size: arguments.length ? [t, n, i] : []
          };
          return;
        }
        let a = Math.round(t * i),
          o = Math.round(n * i),
          s = P.maxOut;
        if (a * o > s) {
          let e = Math.sqrt(s / (a * o));
          ((a = Math.round(a * e)), (o = Math.round(o * e)));
        }
        (a !== ee || o !== L) &&
        ((ee = a),
          (L = o),
          r.setPixelRatio(1),
          r.setSize(ee, L, !1),
          (p.aspect = t / n),
          p.updateProjectionMatrix(),
          (U = F = Math.min(P.scale, Math.sqrt(P.maxIn / (ee * L)))),
          (_t = 1),
          ge());
      },
      setQuality(e) {
        if (!ig[e]) throw Error(`Ukjent kvalitet: ` + e);
        ae
          ?
          (oe = {
            ...oe,
            quality: e
          }) :
          ((n = j.quality = e),
            (P = ig[e]),
            b.setQuality(P.shadow),
            (st.taps.value = P.taps),
            (st.search.value = P.search),
            (uf.slices.value = P.slices),
            (uf.steps.value = P.steps),
            (hp.steps.value = P.air || 1),
            (hp.on.value = +!!P.air),
            (mh.sharpen.value = P.sharpen),
            (ee = L = 0),
            tr.resize());
      },
      setScale(e) {
        ((F = e), ge(), (an.reset.value = 1));
      },
      flash: (e, t, n, r, i) => x.flash(e, t, n, r, i),
      light: (e) => x.light(e),
      shake(e = 0.5, t = 0.35) {
        let n = Math.min(e, 1.5);
        (!ie || n > ie.s * (1 - ie.t / ie.dur) ** 2) && (ie = {
          s: n,
          dur: t,
          t: 0,
          seed: z % 97
        });
      },
      punch() {},
      setGrade(e = {}) {
        for (let t of [`saturation`, `contrast`, `vignette`, `exposure`, `fade`, `sharpen`])
          e[t] != null && (mh[t].value = e[t]);
        e.tint != null && mh.tint.value.set(e.tint);
      },
      setDof(e) {
        ((ah.on.value = +!!e),
          e &&
          ((ah.distance.value = e.distance ?? 6),
            (ah.range.value = e.range ?? 1.5),
            (ah.strength.value = e.strength ?? 1)));
      },
      setSun({
        dirToSun: e,
        color: t,
        intensity: n = 5
      }) {
        (m.set(...e).normalize(),
          h.position.copy(m).multiplyScalar(100),
          h.color.set(t),
          (h.intensity = n),
          b.setDir(m, P.shadow),
          (an.reset.value = 1));
      },
      setStatic(e) {
        (e.updateMatrixWorld(!0), b.addStatic(e));
      },
      unsetStatic(e) {
        b.removeStatic(e);
      },
      shadowsDirty() {
        b.dirty = !0;
      },
      addFigure(e, {
        radius: t = 0.55,
        height: n = 2,
        strength: r = 1,
        floor: i
      } = {}) {
        let a = {
          root: e,
          radius: t,
          height: n,
          strength: r,
          floor: i
        };
        return (de.push(a), a);
      },
      removeFigure(e) {
        let t = de.findIndex((t) => t.root === e);
        t >= 0 && de.splice(t, 1);
      },
      cut() {
        an.reset.value = 1;
      },
      async precompile(e) {
        ae++;
        let t = (e ?? []).filter((e) => !e.parent),
          n = [];
        for (let e of t) f.add(e);
        ((H = -1),
          ot(),
          f.traverse((e) => {
            e.isLight ||
              (n.push([e, e.visible, e.frustumCulled]),
                e !== w && e !== T && (e.visible = !0),
                (e.frustumCulled = !1));
          }));
        let i = () => {
          for (let [e, t, r] of n)((e.visible = t), (e.frustumCulled = r));
          n.length = 0;
          for (let e of t) f.remove(e);
        };
        try {
          (f.updateMatrixWorld(), ce.copy(p.projectionMatrix));
          for (let e of [`forpass`, `scene`, `effekter`]) await W(e, () => r.compileAsync(f, p));
          let e = ah.on.value;
          ((ah.on.value = 1), r.updateFrame(0), z++);
          try {
            lt(0, !1);
          } finally {
            ah.on.value = e;
          }
          (i(), lt(0, !0), await l());
        } finally {
          if ((i(), (H = -1), (an.reset.value = 1), !--ae && oe)) {
            let {
              size: e,
              quality: t
            } = oe;
            ((oe = null), t && tr.setQuality(t), e && tr.resize(...e));
          }
        }
      },
      dispose() {
        (r.setAnimationLoop(null), r.dispose(), (se = !0));
      },
    };
  return (tr.setQuality(n), globalThis.addEventListener?.(`resize`, () => tr.resize()), tr);
};
var dg = (e, t) => {
    let n = 1,
      r = 0;
    for (; e > 0;)((n /= t), (r += (e % t) * n), (e = Math.floor(e / t)));
    return r;
  };
export { ug };
