import { t as e } from './rolldown-runtime-P3Pd_6ND.js';
import {
  $r as t,
  An as n,
  At as r,
  B as i,
  Bn as a,
  Br as o,
  Et as s,
  F as c,
  Fr as l,
  Ft as u,
  Gn as d,
  Gr as f,
  Gt as p,
  Hn as m,
  Hr as h,
  Ht as g,
  Ir as _,
  It as v,
  J as y,
  Jr as ee,
  Jt as b,
  Kr as te,
  Kt as ne,
  Lt as re,
  Mt as ie,
  Nn as ae,
  On as oe,
  Ot as se,
  P as ce,
  Pt as le,
  Qr as ue,
  Qt as de,
  R as fe,
  Rn as pe,
  Rr as me,
  Rt as he,
  S as ge,
  Sn as _e,
  Sr as ve,
  St as ye,
  T as be,
  Tn as xe,
  Un as Se,
  Ur as Ce,
  Ut as we,
  V as Te,
  Vn as Ee,
  Vr as et,
  W as tt,
  Wn as nt,
  Xt as rt,
  Y as it,
  Z as at,
  Zt as x,
  _n as ot,
  a as st,
  an as ct,
  at as lt,
  bn as ut,
  br as dt,
  bt as ft,
  cn as pt,
  dt as mt,
  ei as ht,
  en as gt,
  et as _t,
  gn as vt,
  gt as yt,
  i as bt,
  in as xt,
  it as St,
  jn as Ct,
  kn as wt,
  kr as Tt,
  ln as S,
  lr as Et,
  lt as en,
  mn as tn,
  mt as nn,
  n as rn,
  nr as an,
  nt as on,
  o as sn,
  on as cn,
  ot as ln,
  pt as un,
  r as dn,
  rn as fn,
  rt as pn,
  s as mn,
  sn as hn,
  st as gn,
  tr as _n,
  un as vn,
  ur as yn,
  ut as bn,
  vn as xn,
  wn as Sn,
  wr as Cn,
  xt as wn,
  y as Tn,
  z as En,
  zr as er,
  zt as tr,
} from './nodes-CZbcYd5U.js';
import { t as nr } from './lights-Ct94mnQr.js';
import { r as rr, t as ir } from './abilities-BijQv1Pl.js';
var ar = fn(0).setGroup(we),
  or = fn(1).setGroup(we),
  sr = Array.from({ length: 128 }, () => new ht(0, 0, 0, 0)),
  cr = xt(sr, `vec4`).setGroup(we),
  C = (e, t = 1) => {
    let n = new _e(e);
    return new ht(n.r * t, n.g * t, n.b * t, 1);
  },
  lr = {
    steel: [C(`#46557a`), C(`#b9c9e8`, 1.3), C(`#ffffff`, 2.6)],
    rage: [C(`#5e0803`), C(`#ff2f0c`, 1.5), C(`#ffb765`, 4)],
    blood: [C(`#2e0104`), C(`#b3091a`, 1.1), C(`#ff5a48`, 2.4)],
    fire: [C(`#8c1503`, 1.1), C(`#ff6607`, 2), C(`#ffd95e`, 5)],
    frost: [C(`#0d3f9e`), C(`#3fb2ff`, 1.5), C(`#dcf8ff`, 3.4)],
    arcane: [C(`#260b96`), C(`#7b46ff`, 2), C(`#e6ccff`, 5)],
    arcblue: [C(`#10209c`), C(`#3f7bff`, 2), C(`#d3e8ff`, 5)],
    storm: [C(`#015e74`), C(`#12dccb`, 1.9), C(`#defff5`, 5.5)],
    leaf: [C(`#0a4f1c`), C(`#48cf36`, 1.2), C(`#eaff9c`, 2.8)],
    life: [C(`#046048`), C(`#25e08c`, 1.5), C(`#e2ffd2`, 3.6)],
    holy: [C(`#8f4700`), C(`#ffb81f`, 2), C(`#fff2bd`, 5)],
    shadow: [C(`#0d0319`), C(`#5a1bb0`, 1), C(`#c884ff`, 2.8)],
    poison: [C(`#0c3504`), C(`#55c216`, 1.2), C(`#dcff60`, 2.8)],
    dust: [C(`#6e3a16`), C(`#c07f42`), C(`#ecc190`, 1.2)],
    stone: [C(`#3b3532`), C(`#8d7f74`), C(`#d8c8b6`, 1.2)],
    wind: [C(`#3f8f98`), C(`#b7efe9`, 1.2), C(`#ffffff`, 2.4)],
    spirit: [C(`#075a80`), C(`#46cdea`, 1.7), C(`#e0fbff`, 4)],
    ember: [C(`#6b1402`), C(`#ff5a10`, 2.4), C(`#ffc56b`, 6)],
    silence: [C(`#3a0a3c`), C(`#d052d8`, 1.4), C(`#ffe0ff`, 3)],
    impact: [C(`#a2490f`), C(`#ffc163`, 2), C(`#fff6df`, 5)],
    bone: [C(`#6b5a41`), C(`#dccba4`, 1.1), C(`#fffaf0`, 1.6)],
  },
  w = {},
  ur = [];
for (let [e, t] of Object.entries(lr)) ((w[e] = ur.length / 3), ur.push(...t));
var dr = xt(ur, `vec4`),
  fr = (e, t) => dr.element(nn(e).mul(3).add(t)).xyz,
  pr = (e, t, n, r) => ye(ye(e, t, x(0.04, 0.46, r)), n, x(0.55, 0.98, r)),
  mr = new Set([
    0xd8a06a, 0xb07a4a, 0xdba876, 0xd9c3a4, 0x9a6238, 9065008, 0x9a5a2c, 9067062, 9067060, 8215100,
    0x9a6a3c, 7035468, 7169110, 3808268, 1903622,
  ]),
  hr = (e, t, n) => 0.2126 * e + 0.7152 * t + 0.0722 * n,
  gr = 0.408,
  _r = {};
for (let e of [`dust`, `stone`]) _r[e] = lr[e].map((e) => e.clone());
var vr = (e) => mr.has(e),
  yr = {
    on: !1,
    v: 0,
    dust: [0, 0, 0],
    snow: [0, 0, 0],
    cold: fn(0),
    stone: fn(new t(1, 1, 1)),
    white: fn(new t(1, 1, 1)),
    bounce: fn(new t(0.62, 0.4, 0.27)),
    sky: fn(new t(0.6, 0.78, 1.02)),
  };
function br(e) {
  ((yr.on = !!e), yr.v++, (yr.cold.value = +!!e));
  for (let e of [`dust`, `stone`]) lr[e].forEach((t, n) => t.copy(_r[e][n]));
  if ((yr.bounce.value.set(0.62, 0.4, 0.27), yr.sky.value.set(0.6, 0.78, 1.02), !e)) return;
  let [t, n, r] = e,
    i = hr(t, n, r);
  ((yr.dust = [t, n, r].map((e) => (e * 0.8 + i * 0.2) * 0.76)),
    (yr.snow = [0.58, 0.62, 0.7]),
    yr.sky.value.set(0.74, 0.79, 0.92),
    yr.stone.value.set(t, n, r).divideScalar(hr(t, n, r)),
    yr.white.value.fromArray(yr.snow),
    yr.bounce.value.set(...yr.dust).multiplyScalar(0.95),
    lr.dust.forEach((e, i) => {
      let a = [0.26, 0.9, 1.7][i];
      e.set(t * a, n * a, r * a, 1);
    }),
    lr.stone.forEach((e, i) => {
      let a = [0.08, 0.42, 1.25][i];
      e.set(t * a, n * a, r * a, 1);
    }));
}
function xr(e, t, n) {
  let r = T() < t,
    i = r ? 1 : hr(e[0], e[1], e[2]) / gr,
    a = r ? yr.snow : yr.dust;
  return ((n[0] = a[0] * i), (n[1] = a[1] * i), (n[2] = a[2] * i), n);
}
var Sr = {
  shapes: new URL(`/assets/shapes--BvbayKM.webp`, `` + import.meta.url),
  noise: new URL(`/assets/noise-pBRKjNe6.webp`, `` + import.meta.url),
  circles: new URL(`/assets/circles-BpHMkSTA.webp`, `` + import.meta.url),
  ground: new URL(`/assets/ground-XgjqzKXp.webp`, `` + import.meta.url),
  puff: new URL(`/assets/puff-CPewNt-0.webp`, `` + import.meta.url),
  stone: new URL(`/assets/stone-C8_Nym-A.webp`, `` + import.meta.url),
};
async function Cr(e, t) {
  let n = await (await fetch(t, { priority: `low` })).blob(),
    r = await createImageBitmap(n, { premultiplyAlpha: `none`, colorSpaceConversion: `none` }),
    i = new te(r);
  return (
    (i.name = `vfx-` + e),
    (i.flipY = !1),
    (i.generateMipmaps = !0),
    (i.minFilter = an),
    (i.magFilter = _n),
    (i.colorSpace = e === `stone` ? _ : ``),
    (i.anisotropy = e === `circles` || e === `ground` ? 8 : e === `stone` ? 4 : 1),
    e === `noise` && (i.wrapS = i.wrapT = l),
    (i.needsUpdate = !0),
    i
  );
}
var wr = {};
function Tr(e) {
  let t = new Te();
  ((t.name = `vfx ` + e),
    (t.transparent = !0),
    (t.depthWrite = !1),
    (t.lights = !1),
    (t.fog = !1),
    (t.side = 2),
    (t.forceSinglePass = !0),
    (t.blending = 5),
    (t.blendEquation = 100),
    (t.blendSrc = 201),
    (t.blendDst = 205),
    (t.blendSrcAlpha = 201),
    (t.blendDstAlpha = 205));
  let n = null;
  return (
    Object.defineProperty(t, 'fragmentNode', {
      configurable: !0,
      enumerable: !0,
      get: () => n,
      set: (e) => {
        n = e && e.mul(or);
      },
    }),
    t
  );
}
var Er = (e) => y(`i` + e, `vec4`),
  ei = new Cn(2, 2),
  ti = (() => {
    let e = new xn(),
      t = [],
      n = [],
      r = [],
      i = 1 / Math.cos(Math.PI / 8);
    for (let e = 0; e < 8; e++) {
      let a = ((e + 0.5) * Math.PI) / 4,
        o = Math.cos(a) * i,
        s = Math.sin(a) * i;
      (t.push(o, s, 0), n.push(o * 0.5 + 0.5, s * 0.5 + 0.5), e > 1 && r.push(0, e - 1, e));
    }
    return (
      e.setAttribute(`position`, new ae(t, 3)),
      e.setAttribute(
        `normal`,
        new ae(
          t.map((e, t) => +(t % 3 == 2)),
          3,
        ),
      ),
      e.setAttribute(`uv`, new ae(n, 2)),
      e.setIndex(r),
      e
    );
  })(),
  ni = class {
    constructor({ name: e, cap: n, rows: r, material: i, geometry: a = ei, order: o = 10 }) {
      ((this.cap = n),
        (this.stride = r * 4),
        (this.f = new Float32Array(n * this.stride)),
        (this.buf = new m(this.f, this.stride, 1)),
        this.buf.setUsage(wt));
      let s = new Ee();
      a.index && s.setIndex(a.index);
      for (let e in a.attributes) s.setAttribute(e, a.attributes[e]);
      for (let e = 0; e < r; e++) s.setAttribute(`i` + e, new d(this.buf, 4, e * 4));
      ((s.instanceCount = n), (s.boundingSphere = new h(new t(), 1e5)));
      let c = (this.mesh = new yn(s, i));
      ((c.name = `vfx ` + e),
        (c.frustumCulled = !1),
        (c.renderOrder = o),
        (c.castShadow = c.receiveShadow = !1),
        (c.visible = !1),
        (c.matrixAutoUpdate = !1),
        (this.at = 0),
        (this.first = 0),
        (this.n = 0),
        (this.until = -1),
        (this.live = 0));
    }
    take(e) {
      this.n === 0 && (this.first = this.at);
      let t = this.at * this.stride;
      return ((this.at = (this.at + 1) % this.cap), this.n++, e > this.until && (this.until = e), t);
    }
    touch(e) {
      (this.buf.addUpdateRange(e, this.stride), (this.buf.needsUpdate = !0));
    }
    flush(e) {
      if (this.n) {
        let { cap: e, stride: t, first: n, n: r, buf: i } = this;
        (r >= e
          ? (i.clearUpdateRanges(), i.addUpdateRange(0, e * t))
          : n + r <= e
            ? i.addUpdateRange(n * t, r * t)
            : (i.addUpdateRange(n * t, (e - n) * t), i.addUpdateRange(0, (n + r - e) * t)),
          (i.needsUpdate = !0),
          (this.n = 0));
      }
      this.mesh.visible = e < this.until;
    }
    clear() {
      (this.f.fill(0), (this.n = this.cap), (this.first = 0), (this.until = -1));
    }
  },
  T = Math.random,
  E = (e, t) => e + (t - e) * Math.random(),
  D = (e) => (Math.random() * 2 - 1) * e,
  O = (e = 0, n = 0, r = 0) => new t(e, n, r),
  ri = S(0, -9999, 0),
  k = {
    flame: [0, 1, 2, 3, 4, 5, 6, 7],
    streak: [8],
    fat: [9],
    needle: [10],
    brush: [11],
    glint: [12],
    glint8: [13],
    star: [14],
    sun: [15],
    shard: [16, 17, 19],
    chunk: [18],
    ice: [16, 17, 18, 19],
    flake: [20, 21],
    hexstar: [22],
    spike: [23],
    leaf: [24, 25],
    feather: [26, 27],
    rock: [28, 29, 30],
    splinter: [31],
    rune: [32, 33, 34, 35, 36, 37, 38, 39],
    tri: [40],
    diamond: [41],
    hex: [42],
    chevron: [43],
    geo: [40, 41, 42],
    drop: [44],
    bubble: [45],
    splat: [46],
    skull: [47],
    wisp: [48, 49, 50, 51],
    ring: [52],
    swirl: [53],
    swirl5: [54],
    shock: [55],
    crescent: [56],
    slash: [57],
    line: [58],
    star5: [59],
    halo: [60],
    wing: [61],
    link: [62],
    fist: [63],
    hand: [64],
    claw: [65],
    sunrays: [66],
    sunring: [67],
    moon: [68],
    fracture: [69],
    flare: [70],
    chain: [71],
    crest: [72],
    broken: [73],
    blind: [74],
    shout: [75],
    plus: [76],
    clock: [77],
    facet: [78],
    horn: [79],
    boltsign: [80],
    starring: [81],
    thorn: [82],
    blade: [83],
    fracture2: [84],
  },
  ii = fe(([e, t, n, r, i, a, o, s, c]) => {
    let l = i.max(0.15).toConst(),
      u = gn(l.negate().mul(n)).toConst().oneMinus().div(l).toConst(),
      d = e.add(t.mul(u)).toVar();
    (d.y.subAssign(r.mul(n.sub(u)).div(l)),
      En(c.greaterThan(0), () => {
        let i = en(0.03),
          a = de(t.y.mul(t.y).add(r.mul(2).mul(e.y.sub(i).max(0)))).toConst(),
          o = t.y.add(a).div(r).toConst(),
          s = e.y.add(t.y.mul(n)).sub(r.mul(0.5).mul(n).mul(n)).toVar(),
          l = a.mul(c).toConst(),
          u = l.mul(2).div(r).toConst(),
          f = l.mul(c).toConst(),
          p = f.mul(2).div(r).toConst(),
          m = n.sub(o).toConst(),
          h = m.sub(u).toConst();
        (s.assign(
          b(
            m.lessThan(0),
            s,
            b(
              h.lessThan(0),
              i.add(l.mul(m)).sub(r.mul(0.5).mul(m).mul(m)),
              b(h.lessThan(p), i.add(f.mul(h)).sub(r.mul(0.5).mul(h).mul(h)), i),
            ),
          ),
        ),
          d.y.assign(s));
      }));
    let f = a.mul(n).toConst(),
      p = on(f).toConst(),
      m = rt(f).toConst();
    return (
      d.assign(S(d.x.mul(p).sub(d.z.mul(m)), d.y, d.x.mul(m).add(d.z.mul(p)))),
      d.addAssign(
        S(
          rt(n.mul(3.1).add(s.mul(6.28))).sub(rt(s.mul(6.28))),
          rt(n.mul(2.3).add(s.mul(17)))
            .sub(rt(s.mul(17)))
            .mul(0.5),
          on(n.mul(2.7).add(s.mul(11))).sub(on(s.mul(11))),
        ).mul(o),
      ),
      d
    );
  }),
  ai = fe(([e, t, n, r]) => {
    let i = r.max(0.15),
      a = gn(i.negate().mul(t)).toConst();
    return e.mul(a).sub(S(0, n.mul(a.oneMinus()).div(i), 0));
  });
function oi() {
  let e = Tr(`partikler`),
    t = Er(0),
    n = Er(1),
    r = Er(2),
    i = Er(3),
    a = Er(4),
    o = Er(5),
    s = Er(6),
    c = Er(7),
    l = hn(`vec4`, `vsU`),
    u = hn(`vec4`, `vs0`),
    d = hn(`vec4`, `vs1`),
    f = hn(`vec4`, `vs2`),
    p = hn(`vec4`, `vsD`);
  return (
    (e.positionNode = fe(() => {
      let e = ar.sub(t.w).toConst(),
        m = e.div(n.w.max(0.001)).toConst(),
        h = ri.toVar(),
        g = ct().mul(2).sub(1).toConst();
      return (
        l.assign(vn(0)),
        u.assign(vn(0)),
        d.assign(vn(0)),
        f.assign(vn(0)),
        p.assign(vn(0)),
        En(m.greaterThanEqual(0).and(m.lessThan(1)).and(n.w.greaterThan(0)), () => {
          let _ = o.y.toConst(),
            v = _.greaterThan(3.5).toConst(),
            y = b(v, S(0), n.xyz).toConst(),
            ee = ii(t.xyz, y, e, i.x, i.y, s.x, s.y, o.z, s.z)
              .add(cr.element(nn(i.z)).xyz)
              .toConst(),
            te = ye(r.x, r.y, m.oneMinus().pow(c.y).oneMinus()).toConst().toConst(),
            ne = r.z.add(r.w.mul(e)).toConst(),
            re = on(ne).toConst(),
            ae = rt(ne).toConst(),
            oe = pt(g.x.mul(re).sub(g.y.mul(ae)), g.x.mul(ae).add(g.y.mul(re))).toConst(),
            se = Tn.pos.sub(ee).toConst(),
            ce = yt(se).toConst(),
            le = se.div(ce).toConst(),
            ue = Tn.viewInv.mul(vn(1, 0, 0, 0)).xyz.toConst(),
            de = Tn.viewInv.mul(vn(0, 1, 0, 0)).xyz.toConst(),
            fe = o.x.add(1).toConst(),
            pe = ue
              .mul(g.x.mul(re).sub(g.y.mul(fe).mul(ae)))
              .add(de.mul(g.x.mul(ae).add(g.y.mul(fe).mul(re))))
              .toVar();
          (En(_.equal(1), () => {
            let t = ai(n.xyz, e, i.x, i.y)
                .add(S(0, 1e-4, 0))
                .toConst(),
              r = yt(t).toConst(),
              a = t.div(r).toConst(),
              s = ie(pn(a, le).add(1e-5)).toConst();
            pe.assign(s.mul(g.x).add(a.mul(g.y).mul(o.x.mul(r).add(1))));
          })
            .ElseIf(_.equal(2), () => {
              pe.assign(S(oe.x, 0, oe.y.negate()));
            })
            .ElseIf(_.equal(3), () => {
              let e = ie(pn(S(0, 1, 0), le)).toConst();
              pe.assign(e.mul(g.x).add(S(0, g.y.mul(fe), 0)));
            })
            .ElseIf(v, () => {
              let e = ie(n.xyz).toConst(),
                t = ie(pn(b(e.y.abs().greaterThan(0.98), S(0, 0, 1), S(0, 1, 0)), e)).toConst();
              pe.assign(t.mul(oe.x).add(pn(e, t).mul(oe.y)));
            }),
            h.assign(ee.add(pe.mul(te))));
          let me = si(s.w).toConst(),
            he = o.w.toConst(),
            ge = x(he, 1, m).toConst(),
            _e = x(0.5, 1.7, ce).toConst(),
            ve = _t(m.div(c.x.max(0.001)), 0, 1).toConst(),
            be = en(1)
              .sub(
                c.z.mul(
                  rt(e.mul(41).add(o.z.mul(40)))
                    .mul(0.5)
                    .add(0.5),
                ),
              )
              .toConst(),
            xe = i.w.toConst();
          l.assign(vn(ct().x, ct().y.oneMinus(), xe.mod(8), bn(xe.div(8))));
          let Se = a.y.mul(be).toConst(),
            Ce = a.z.mul(_e).mul(ve).toConst();
          (u.assign(vn(fr(a.x, 0).mul(Se), b(me.greaterThan(0.5), 0, ge))),
            d.assign(vn(fr(a.x, 1).mul(Se), Ce.mul(b(me.greaterThan(0.5), ge.oneMinus(), 1)))),
            f.assign(vn(fr(a.x, 2).mul(Se), a.w)),
            p.assign(vn(o.z, s.w, e, c.w.mul(m))));
        }),
        h
      );
    })()),
    (e.fragmentNode = fe(() => {
      let e = si(p.y).toConst(),
        t = b(e.greaterThan(0.5), 0, p.y).toConst(),
        n = l.xy.toConst(),
        r = wr.noise
          .sample(n.mul(0.55).add(pt(p.x.mul(7.3), p.x.mul(3.1).add(p.z.mul(0.55)))))
          .level(1)
          .toConst(),
        i = _t(n.add(r.rg.sub(0.5).mul(t).mul(pt(1, 0.6)).mul(n.y.oneMinus().add(0.25))), 0.015, 0.985),
        a = wr.shapes.sample(i.add(l.zw).div(pt(8, 12))).toConst(),
        o = u.w.toConst(),
        s = a.r.sub(o.mul(r.r.mul(0.75).add(0.35))).toConst(),
        c = b(e.greaterThan(0.5), a.r, x(0, 0.07, s))
          .mul(d.w)
          .toConst(),
        m = _t(s.mul(0.75).add(a.g.sub(0.45).mul(0.85)).add(0.12).sub(p.w), 0, 1),
        h = pr(u.xyz, d.xyz, f.xyz, b(e.greaterThan(0.5), a.r.mul(0.6), m)),
        g = c.mul(bt(0.12)).toConst();
      return vn(h.mul(g), g.mul(f.w.oneMinus()));
    })()),
    e
  );
}
var si = (e) => b(e.greaterThanEqual(1), 1, 0),
  ci = {
    tile: k.halo,
    ramp: `steel`,
    life: [0.4, 0.6],
    s0: [0.1, 0.15],
    s1: null,
    sizePow: 2,
    rot: null,
    spin: 0,
    v: [0, 0],
    vy: [0, 0],
    g: 0,
    drag: 0.5,
    mode: 0,
    stretch: 0,
    bright: 1,
    alpha: 1,
    add: 0.35,
    hold: 0.35,
    soft: !1,
    wob: 0,
    swirl: 0,
    turb: 0,
    bounce: 0,
    fadeIn: 0.03,
    flick: 0,
    cool: 0.35,
    shape: `sphere`,
    r: [0, 0],
    cone: 0.4,
    delay: 0,
    spread: 0,
    yr: 0,
  },
  A = (e, t = ci) => {
    let n = { ...t, ...e };
    if (
      ((n.s1 ??= n.s0),
      (n.k1 = n.s1[1] / Math.max(1e-6, n.s0[1])),
      (n.rampId = w[n.ramp]),
      n.rampId === void 0)
    )
      throw Error(`Ukjent fargeskala ` + n.ramp);
    for (let e of n.tile) if (!(e >= 0)) throw Error(`Ukjent rute`);
    return n;
  },
  j = (e, t) => A(t, { ...e, s1: t.s0 && !t.s1 ? null : e.s1 }),
  li = class e {
    constructor(t, n, r) {
      ((this.pool = new ni({ name: t, cap: n, rows: 8, material: (e.mat ??= oi()), order: r })),
        (this.mesh = this.pool.mesh),
        (this.now = 0),
        (this.density = 1));
    }
    put(e, t, n, r, i, a, o, s = 1, c = 0, l = 0, u = -1, d = 1) {
      let f = E(e.life[0], e.life[1]) * d,
        p = this.now + l + e.delay * T(),
        m = this.pool,
        h = m.take(p + f),
        g = m.f,
        _ = E(e.s0[0], e.s0[1]) * s;
      return (
        (g[h] = t),
        (g[h + 1] = n),
        (g[h + 2] = r),
        (g[h + 3] = p),
        (g[h + 4] = i),
        (g[h + 5] = a),
        (g[h + 6] = o),
        (g[h + 7] = f),
        (g[h + 8] = _),
        (g[h + 9] = _ * e.k1),
        (g[h + 10] = e.rot === null ? T() * 6.283 : e.rot),
        (g[h + 11] = e.spin ? D(e.spin) : 0),
        (g[h + 12] = e.g),
        (g[h + 13] = e.drag),
        (g[h + 14] = c),
        (g[h + 15] = e.tile[(T() * e.tile.length) | 0]),
        (g[h + 16] = u >= 0 ? u : e.rampId),
        (g[h + 17] = e.bright),
        (g[h + 18] = e.alpha),
        (g[h + 19] = e.add),
        (g[h + 20] = e.stretch),
        (g[h + 21] = e.mode),
        (g[h + 22] = T()),
        (g[h + 23] = e.hold),
        (g[h + 24] = e.swirl),
        (g[h + 25] = e.turb),
        (g[h + 26] = e.bounce),
        (g[h + 27] = e.soft ? 1 : e.wob),
        (g[h + 28] = e.fadeIn),
        (g[h + 29] = e.sizePow),
        (g[h + 30] = e.flick),
        (g[h + 31] = e.cool),
        h
      );
    }
    burst(
      e,
      t,
      n,
      {
        dir: r = null,
        k: i = 1,
        anchor: a = 0,
        delay: o = 0,
        ramp: s = -1,
        speed: c = 1,
        life: l = 1,
        r: u = 1,
      } = {},
    ) {
      t = Math.max(1, Math.round(t * this.density));
      for (let d = 0; d < t; d++) {
        let f,
          p,
          m,
          h = ((d + T()) / t) * 6.2832,
          g = e.shape;
        if (g === `ring`) ((f = Math.cos(h)), (p = 0), (m = Math.sin(h)));
        else if (g === `up`) {
          let e = E(0.15, 1),
            t = Math.sqrt(1 - e * e);
          ((f = Math.cos(h) * t), (p = e), (m = Math.sin(h) * t));
        } else if (g === `cone` && r) {
          let t = e.cone;
          ((f = r.x + D(t)), (p = r.y + D(t)), (m = r.z + D(t)));
          let n = 1 / Math.hypot(f, p, m);
          ((f *= n), (p *= n), (m *= n));
        } else {
          let e = T() * 2 - 1,
            t = Math.sqrt(1 - e * e);
          ((f = Math.cos(h) * t), (p = e), (m = Math.sin(h) * t));
        }
        let _ = E(e.r[0], e.r[1]) * i * u,
          v = f * _,
          y = p * _ + D(e.yr) * i,
          ee = m * _,
          b = E(e.v[0], e.v[1]) * i * c,
          te = a ? 0 : n.x,
          ne = a ? 0 : n.y,
          re = a ? 0 : n.z;
        if (g === `in`) {
          let t = 0.5 * (e.life[0] + e.life[1]) * l,
            n = Math.max(0.15, e.drag),
            r = (1 - Math.exp(-n * t)) / n;
          this.put(e, te + v, ne + y, re + ee, -v / r, -y / r, -ee / r, i, a, o, s, l);
        } else
          this.put(
            e,
            te + v,
            ne + y,
            re + ee,
            f * b,
            p * b + E(e.vy[0], e.vy[1]) * i * c,
            m * b,
            i,
            a,
            o,
            s,
            l,
          );
      }
    }
    born(e) {
      return this.pool.f[e + 3];
    }
    move(e, t, n, r, i, a = 0, o) {
      let s = this.pool.f;
      return Math.abs(s[e + 3] - t) > 1e-4
        ? !1
        : ((s[e] = n),
          (s[e + 1] = r),
          (s[e + 2] = i),
          a && (s[e + 8] = s[e + 9] = a),
          o !== void 0 && (s[e + 10] = o),
          this.pool.touch(e),
          !0);
    }
    tone(e, t, n, r) {
      let i = this.pool.f;
      Math.abs(i[e + 3] - t) > 1e-4 || ((i[e + 17] = n), (i[e + 18] = r), this.pool.touch(e));
    }
    end(e, t, n = 0.12) {
      let r = this.pool.f;
      if (Math.abs(r[e + 3] - t) > 1e-4) return;
      let i = Math.max(0.001, this.now - t + n);
      i < r[e + 7] && ((r[e + 7] = i), this.pool.touch(e));
    }
    flush(e) {
      ((this.now = e), this.pool.flush(e));
    }
  };
function ui() {
  let e = Tr(`røyk`),
    t = Er(0),
    n = Er(1),
    r = Er(2),
    a = Er(3),
    o = Er(4),
    s = Er(5),
    c = Er(6),
    l = hn(`vec4`, `vpU`),
    u = hn(`vec4`, `vpF`),
    d = hn(`vec4`, `vpC`),
    f = hn(`vec4`, `vpH`),
    p = hn(`vec4`, `vpL`);
  return (
    (e.positionNode = fe(() => {
      let e = ar.sub(t.w).toConst(),
        m = e.div(n.w.max(0.001)).toConst(),
        h = ri.toVar(),
        g = ct().mul(2).sub(1).toConst();
      for (let e of [l, u, d, f, p]) e.assign(vn(0));
      return (
        En(m.greaterThanEqual(0).and(m.lessThan(1)).and(n.w.greaterThan(0)), () => {
          let _ = cr.element(nn(a.z)).toConst(),
            v = ii(t.xyz, n.xyz, e, a.x, a.y, c.w, s.w, s.z, en(0)).add(_.xyz).toConst(),
            y = ye(c.x, c.y, m.pow(0.8)).mul(63).clamp(0, 62.99).toConst(),
            ee = bn(y).toConst(),
            te = ee.add(1),
            ne = g
              .mul(
                wn(
                  y.mul(0.031).add(0.33),
                  b(ee.greaterThan(56), en(0.74), b(ee.greaterThan(47), en(0.87), en(0.97))),
                ),
              )
              .toConst(),
            re = ye(r.x, r.y, m.oneMinus().pow(2.4).oneMinus()).toConst(),
            ie = r.z.add(r.w.mul(e)).toConst(),
            ae = on(ie).toConst(),
            oe = rt(ie).toConst(),
            se = Tn.pos.sub(v).toConst(),
            ce = yt(se).toConst(),
            le = Tn.viewInv.mul(vn(1, 0, 0, 0)).xyz,
            ue = Tn.viewInv.mul(vn(0, 1, 0, 0)).xyz;
          (h.assign(
            v
              .add(le.mul(ne.x.mul(ae).sub(ne.y.mul(oe)).mul(re)))
              .add(ue.mul(ne.x.mul(oe).add(ne.y.mul(ae)).mul(re))),
          ),
            l.assign(vn(ne.x.mul(0.5).add(0.5), ne.y.mul(-0.5).add(0.5), ae, oe)),
            u.assign(vn(ee.mod(8), bn(ee.div(8)), te.mod(8), bn(te.div(8)))),
            d.assign(
              vn(
                o.xyz,
                o.w
                  .mul(_.w.oneMinus())
                  .mul(x(0.6, 2.4, ce))
                  .mul(x(0, c.z.max(0.001), m)),
              ),
            ),
            f.assign(
              vn(y.sub(ee), s.x.mul(m.div(s.y.max(0.001)).oneMinus().clamp(0, 1)), x(0.55, 1, m), a.w),
            ));
          let de = S(0).toVar();
          (i({ start: 0, end: nr.count, type: `int`, condition: `<` }, ({ i: e }) => {
            let t = nr.world.element(e).toConst(),
              n = t.xyz.sub(v).toConst(),
              r = ln(n, n).toConst(),
              i = r.div(t.w.mul(t.w)).toConst();
            de.addAssign(nr.color.element(e).xyz.mul(i.mul(i).oneMinus().max(0).pow2()).div(r.add(1.2)));
          }),
            p.assign(vn(de.mul(0.22), b(s.x.greaterThan(0), x(0.15, 0.7, m).mul(0.45).add(0.55), 0))));
        }),
        h
      );
    })()),
    (e.fragmentNode = fe(() => {
      let e = _t(l.xy, 0.01, 0.99).toConst(),
        t = f.x.toConst(),
        n = wr.puff.sample(e.add(u.xy).div(8)).toConst(),
        r = wr.puff.sample(e.add(u.zw).div(8)).toConst(),
        i = ye(n, r, t).toConst(),
        a = i.rg.mul(2).sub(1).toConst(),
        o = l.z,
        s = l.w,
        c = a.x.mul(o).sub(a.y.mul(s)).toConst(),
        m = a.x.mul(s).add(a.y.mul(o)).toConst(),
        h = a.dot(a).oneMinus().max(0.02).sqrt().toConst(),
        g = f.w.toConst(),
        _ = ie(Tn.viewInv.mul(vn(pt(c, m).mul(ye(1, 0.62, g)), h.add(g.mul(0.35)), 0)).xyz).toConst(),
        v = i.a.sub(f.z.mul(0.9)).toConst(),
        y = x(0.02, ye(0.2, 0.85, g), v)
          .mul(d.w)
          .toConst(),
        ee = st(tr.add(_.mul(0.12))).toConst(),
        b = ln(_, ge.dir).toConst(),
        te = x(-0.5, 0.1, b)
          .mul(0.55)
          .add(x(0.05, 0.55, b).mul(0.35))
          .add(x(0.55, 0.95, b).mul(0.25))
          .toConst(),
        ne = ye(yr.bounce, yr.sky, _.y.mul(0.5).add(0.5)).mul(0.78).toConst(),
        re = ye(ye(0.8, 0.95, g), 1.05, x(0.05, 0.6, i.a)),
        ae = d.xyz.mul(S(ge.color).mul(0.27).mul(te).mul(ee).add(ne).add(p.xyz)).mul(re).toConst(),
        oe = _t(i.b.mul(1.15).add(f.y.mul(1.9)).sub(1.15), 0, 1)
          .mul(x(0, 0.12, f.y))
          .toConst(),
        se = ye(
          ye(S(0.55, 0.035, 0.004), S(2.5, 0.38, 0.02), x(0.05, 0.42, oe)),
          S(4.6, 1.9, 0.28),
          x(0.45, 1, oe),
        ).toConst(),
        ce = ye(ae, se, x(0.02, 0.22, oe)).toConst(),
        le = y
          .mul(x(0.02, 0.22, oe).oneMinus().mul(p.w).oneMinus())
          .mul(bt(ye(0.35, 0.8, g)))
          .toConst();
      return vn(ce.mul(le), le);
    })()),
    e
  );
}
var di = {
    color: 0xb07a4a,
    life: [0.7, 1.1],
    s0: [0.25, 0.4],
    s1: [0.7, 1],
    v: [0.4, 1],
    vy: [0, 0.4],
    g: -0.25,
    drag: 2.2,
    alpha: 0.85,
    heat: 0,
    cool: 0.5,
    soft: 0.2,
    turb: 0.05,
    from: 0.12,
    to: 1,
    fadeIn: 0.05,
    spin: 0.35,
    shape: `ring`,
    r: [0, 0.2],
    yr: 0,
    cone: 0.35,
    delay: 0,
    swirl: 0,
  },
  fi = new _e(),
  pi = [0, 0, 0],
  mi = (e, t = di) => {
    let n = { ...t, ...e };
    return (
      fi.set(n.color),
      (n.rgb = [fi.r, fi.g, fi.b]),
      (n.earth = vr(n.color)),
      (n.k1 = n.s1[1] / n.s0[1]),
      n
    );
  },
  hi = 2.6,
  gi = { up: 0.18, r: 0.38, perSpeed: 0.06, max: 0.85, alpha: 0.75, soft: 0.25, vy: 0.2 },
  _i = class e {
    constructor(t, n) {
      ((this.pool = new ni({
        name: `røyk`,
        cap: t,
        rows: 7,
        material: (e.mat ??= ui()),
        geometry: ti,
        order: n,
      })),
        (this.mesh = this.pool.mesh),
        (this.now = 0),
        (this.density = 1),
        (this.eye = null),
        (this.load = 0),
        (this.peak = 0),
        (this.last = 0),
        (this.gy = null));
    }
    put(e, t, n, r, i, a, o, s = 1, c = 0, l = 0, u = 1) {
      let d = E(e.life[0], e.life[1]) * u,
        f = this.now + l + e.delay * T(),
        p = this.pool.take(f + d),
        m = this.pool.f,
        h = e.earth && yr.on,
        g = 1 + D(0.08),
        _ = h ? xr(e.rgb, 0.4, pi) : e.rgb,
        v = E(e.s0[0], e.s0[1]) * s * 1.25;
      if (h) {
        let l = Math.min(1, s);
        ((v *= Math.min(1, Math.min(gi.max, gi.r * l + gi.perSpeed * Math.hypot(i, o)) / (v * e.k1))),
          (a *= gi.vy),
          !c && this.gy && (n = Math.min(n, this.gy(t, r) + gi.up * l)));
      }
      return (
        (m[p] = t),
        (m[p + 1] = n),
        (m[p + 2] = r),
        (m[p + 3] = f),
        (m[p + 4] = i),
        (m[p + 5] = a),
        (m[p + 6] = o),
        (m[p + 7] = d),
        (m[p + 8] = v),
        (m[p + 9] = v * e.k1),
        (m[p + 10] = T() * 6.283),
        (m[p + 11] = D(e.spin)),
        (m[p + 12] = h ? Math.max(0.1, e.g) : e.g),
        (m[p + 13] = e.drag),
        (m[p + 14] = c),
        (m[p + 15] = h ? Math.min(gi.soft, e.soft) : e.soft),
        (m[p + 16] = _[0] * g),
        (m[p + 17] = _[1] * g),
        (m[p + 18] = _[2] * g),
        (m[p + 19] = h ? e.alpha * gi.alpha : e.alpha),
        (m[p + 20] = e.heat),
        (m[p + 21] = e.cool),
        (m[p + 22] = T()),
        (m[p + 23] = e.turb),
        (m[p + 24] = e.from + T() * 0.05),
        (m[p + 25] = e.to),
        (m[p + 26] = e.fadeIn),
        (m[p + 27] = e.swirl),
        p
      );
    }
    burst(
      e,
      t,
      n,
      { dir: r = null, k: i = 1, anchor: a = 0, delay: o = 0, speed: s = 1, life: c = 1, r: l = 1 } = {},
    ) {
      t = Math.max(1, Math.round(t * this.density));
      let u = this.eye,
        d = u
          ? Math.max(4, a ? u.lengthSq() : (u.x - n.x) ** 2 + (u.y - n.y) ** 2 + (u.z - n.z) ** 2)
          : 200,
        f = ((e.s1[1] * i * 1.25) ** 2 * e.life[1] * c) / d;
      for (let u = 0; u < t; u++) {
        if (this.load > hi && T() * 2.4 < this.load - hi) continue;
        this.load += f;
        let d,
          p = 0,
          m,
          h = ((u + T()) / t) * 6.2832,
          g = e.shape;
        if (g === `cone` && r) {
          ((d = r.x + D(e.cone)), (p = r.y + D(e.cone)), (m = r.z + D(e.cone)));
          let t = 1 / Math.hypot(d, p, m);
          ((d *= t), (p *= t), (m *= t));
        } else if (g === `up` || g === `sphere`) {
          let e = g === `up` ? E(0.1, 1) : D(1),
            t = Math.sqrt(1 - e * e);
          ((d = Math.cos(h) * t), (p = e), (m = Math.sin(h) * t));
        } else ((d = Math.cos(h)), (m = Math.sin(h)));
        let _ = E(e.r[0], e.r[1]) * i * l,
          v = E(e.v[0], e.v[1]) * i * s,
          y = a ? 0 : n.x,
          ee = a ? 0 : n.y,
          b = a ? 0 : n.z;
        this.put(
          e,
          y + d * _,
          ee + p * _ + D(e.yr) * i,
          b + m * _,
          d * v,
          p * v + E(e.vy[0], e.vy[1]) * i * s,
          m * v,
          i,
          a,
          o,
          c,
        );
      }
    }
    flush(e) {
      ((this.load *= Math.exp(Math.min(0, this.last - e))),
        (this.last = e),
        (this.peak = Math.max(this.peak, this.load)),
        (this.now = e),
        this.pool.flush(e));
    }
  },
  vi = { blade: 0, beam: 1, bolt: 2, band: 3 };
function yi() {
  let e = Tr(`bånd`),
    t = y(`b1`, `vec4`),
    n = y(`b2`, `vec4`),
    r = y(`b3`, `vec4`),
    i = y(`bv`, `float`);
  e.positionNode = u;
  let a = cn(fr(n.x, 0).mul(n.y)),
    o = cn(fr(n.x, 1).mul(n.y)),
    s = cn(fr(n.x, 2).mul(n.y)),
    c = cn(x(0.4, 1.6, yt(Tn.pos.sub(u))));
  return (
    (e.fragmentNode = fe(() => {
      let e = t.x.toConst(),
        l = t.y.toConst(),
        u = t.z.toConst(),
        d = t.w.toConst(),
        f = tt(i).toConst(),
        p = wr.noise
          .sample(pt(e.mul(r.x).add(d.mul(5.7)).sub(ar.mul(r.z)), i.mul(r.y).mul(0.5).add(d.mul(3.3))))
          .toConst(),
        m = i.mul(0.5).add(0.5).toConst(),
        h = m
          .pow(1.5)
          .mul(x(1, 0.965, m))
          .mul(1.15)
          .sub(l.mul(0.95))
          .sub(p.r.mul(ye(0.55, 0.12, m)))
          .add(0.12)
          .toConst(),
        g = f.oneMinus().pow(0.8).mul(1.05).sub(l.mul(1)).sub(p.r.mul(0.5)).toConst(),
        _ = x(0, 0.75, m)
          .mul(x(1, 0.94, m))
          .sub(l)
          .sub(p.b.mul(0.55))
          .add(0.1)
          .toConst(),
        v = b(u.lessThan(0.5), h, b(u.lessThan(1.5), g, _)).toConst(),
        y = r.w.toConst(),
        ee = x(0, ye(0.07, 0.7, y), v).toConst(),
        te = _t(v.mul(1.35), 0, 1).toConst(),
        ne = x(0.24, 0.12, f).toConst(),
        re = f.oneMinus().clamp(0, 1).pow(2.6).mul(0.42).toConst(),
        ie = u.greaterThan(1.5).and(u.lessThan(2.5)).toConst(),
        ae = l.oneMinus().clamp(0, 1).toConst(),
        oe = b(ie, ft(ne, re).mul(ae), ee).mul(n.z).mul(c).mul(bt(0.1)).toConst(),
        se = b(ie, ye(o.mul(0.9), s, ne), pr(a, o, s, te)).toConst();
      return vn(se.mul(oe), oe.mul(n.w.oneMinus()));
    })()),
    e
  );
}
var bi = 16,
  xi = class e {
    constructor(n = 5e3, r = 30) {
      ((this.max = n),
        (this.f = new Float32Array(n * 2 * bi)),
        (this.buf = new nt(this.f, bi)),
        this.buf.setUsage(wt));
      let i = (this.geo = new xn());
      (i.setAttribute(`position`, new d(this.buf, 3, 0)),
        i.setAttribute(`bv`, new d(this.buf, 1, 3)),
        i.setAttribute(`b1`, new d(this.buf, 4, 4)),
        i.setAttribute(`b2`, new d(this.buf, 4, 8)),
        i.setAttribute(`b3`, new d(this.buf, 4, 12)));
      let a = new Uint32Array((n - 1) * 6);
      for (let e = 0; e < n - 1; e++)
        a.set([e * 2, e * 2 + 1, e * 2 + 2, e * 2 + 1, e * 2 + 3, e * 2 + 2], e * 6);
      (i.setIndex(new ot(a, 1)), (i.boundingSphere = new h(new t(), 1e5)), i.setDrawRange(0, 6));
      let o = (this.mesh = new yn(i, (e.mat ??= yi())));
      ((o.name = `vfx bånd`),
        (o.frustumCulled = !1),
        (o.renderOrder = r),
        (o.visible = !1),
        (o.matrixAutoUpdate = !1),
        (this.n = 0),
        (this.items = []),
        (this.cam = new t()),
        (this.trails = Array.from({ length: 40 }, () => new ea(this))),
        (this.shapes = Array.from({ length: 96 }, () => new na(this))));
    }
    begin() {
      this.fresh = !0;
    }
    section(e, t, n, r, i, a, o, s, c, l) {
      if (!(this.n + 3 >= this.max)) {
        if (this.fresh && this.n) {
          let r = this.f,
            i = (this.n - 1) * 2 * bi;
          (r.copyWithin(this.n * 2 * bi, i + bi, i + 32),
            r.copyWithin((this.n * 2 + 1) * bi, i + bi, i + 32),
            this.n++,
            this._put(e, t, n, e, t, n, o, s, c, l));
        }
        ((this.fresh = !1), this._put(e, t, n, r, i, a, o, s, c, l));
      }
    }
    _put(e, t, n, r, i, a, o, s, c, l) {
      let u = this.f,
        d = this.n++ * 2 * bi;
      for (let f = 0; f < 2; f++)
        ((u[d] = f ? r : e),
          (u[d + 1] = f ? i : t),
          (u[d + 2] = f ? a : n),
          (u[d + 3] = f ? 1 : -1),
          (u[d + 4] = o),
          (u[d + 5] = s),
          (u[d + 6] = c.style),
          (u[d + 7] = c.seed),
          (u[d + 8] = c.ramp),
          (u[d + 9] = c.bright),
          (u[d + 10] = l),
          (u[d + 11] = c.add),
          (u[d + 12] = c.nu),
          (u[d + 13] = c.nv),
          (u[d + 14] = c.scroll),
          (u[d + 15] = c.soft),
          (d += bi));
    }
    ribbon(e, t, n, r, i = 0, a = 1) {
      this.begin();
      let o = this.cam;
      for (let s = 0; s < t; s++) {
        let c = s * 5,
          l = Math.max(0, s - 1) * 5,
          u = Math.min(t - 1, s + 1) * 5,
          d = e[c],
          f = e[c + 1],
          p = e[c + 2],
          m = e[u] - e[l],
          h = e[u + 1] - e[l + 1],
          g = e[u + 2] - e[l + 2],
          _ = o.x - d,
          v = o.y - f,
          y = o.z - p,
          ee = h * y - g * v,
          b = g * _ - m * y,
          te = m * v - h * _,
          ne = Math.hypot(ee, b, te) || 1,
          re = e[c + 3] / ne;
        ((ee *= re),
          (b *= re),
          (te *= re),
          this.section(
            d - ee,
            f - b,
            p - te,
            d + ee,
            f + b,
            p + te,
            i + (a * s) / (t - 1),
            e[c + 4],
            n,
            r,
          ));
      }
    }
    trail() {
      return this.trails.find((e) => !e.on) ?? this.trails.reduce((e, t) => (e.end < t.end ? e : t));
    }
    shape() {
      return (
        this.shapes.find((e) => !e.on) ??
        this.shapes.reduce((e, t) => (e.t / e.life > t.t / t.life ? e : t))
      );
    }
    update(e, t, n) {
      (this.cam.copy(n), (this.n = 0), (this.fresh = !1), (this.now = t));
      for (let n of this.trails) n.on && n.draw(e, t);
      for (let n of this.shapes) n.on && n.draw(e, t);
      let r = this.n > 1;
      ((this.mesh.visible = r),
        r &&
          (this.geo.setDrawRange(0, (this.n - 1) * 6),
          this.buf.clearUpdateRanges(),
          this.buf.addUpdateRange(0, this.n * 2 * bi),
          (this.buf.needsUpdate = !0)));
    }
    clear() {
      for (let e of this.trails) e.on = !1;
      for (let e of this.shapes) e.on = !1;
      this.mesh.visible = !1;
    }
  },
  Si = { style: 0, ramp: 0, bright: 1, alpha: 1, add: 0.3, nu: 1.2, nv: 1, scroll: 0, soft: 0, seed: 0 },
  Ci = (e) => {
    let t = { ...Si, ...e, style: vi[e.style ?? `blade`], ramp: w[e.ramp ?? `steel`] };
    if (t.style === void 0 || t.ramp === void 0) throw Error(`Ukjent båndutseende`);
    return t;
  },
  wi = (e, t) => {
    ((e.style = t.style),
      (e.ramp = t.ramp),
      (e.bright = t.bright),
      (e.alpha = t.alpha),
      (e.add = t.add),
      (e.nu = t.nu),
      (e.nv = t.nv),
      (e.scroll = t.scroll),
      (e.soft = t.soft),
      (e.seed = T()));
  },
  Ti = 48,
  Ei = new Float32Array(1440),
  ea = class {
    constructor(e) {
      ((this.S = e),
        (this.on = !1),
        (this.L = { ...Si }),
        (this.p = new Float32Array(336)),
        (this.n = 0),
        (this.end = 0));
    }
    start(e, t, { w: n = 0, taper: r = 1, sub: i = 4, blunt: a = !1, dim: o = 0 } = {}) {
      return (
        (this.blunt = a),
        (this.dim = o),
        wi(this.L, e),
        (this.dur = t),
        (this.w = n),
        (this.taper = r),
        (this.sub = i),
        (this.n = 0),
        (this.on = !0),
        (this.open = !0),
        (this.end = 0),
        (this.k = 1),
        (this.dist = 0),
        this
      );
    }
    add(e, t, n, r, i, a) {
      if (!this.on || !this.open) return;
      let o = this.p,
        s = this.S.now;
      this.n === Ti && (o.copyWithin(0, 7), this.n--);
      let c = this.n * 7;
      (this.n && (this.dist += Math.hypot(r - o[c - 4], i - o[c - 3], a - o[c - 2])),
        (o[c] = e),
        (o[c + 1] = t),
        (o[c + 2] = n),
        (o[c + 3] = r),
        (o[c + 4] = i),
        (o[c + 5] = a),
        (o[c + 6] = s),
        this.n++,
        (this.end = s + this.dur));
    }
    point(e, t, n) {
      this.add(e, t, n, e, t, n);
    }
    stop() {
      ((this.open = !1), this.n || (this.on = !1));
    }
    draw(e, t) {
      let n = this.p,
        r = 0;
      for (; r < this.n && t - n[r * 7 + 6] > this.dur;) r++;
      if (
        (r > 1 && (n.copyWithin(0, (r - 1) * 7, this.n * 7), (this.n -= r - 1)),
        !this.open && t > this.end)
      ) {
        this.on = !1;
        return;
      }
      if (this.n < 2) return;
      let i = this.S,
        a = this.n,
        o = this.sub,
        s = this.L,
        c = (a - 1) * o + 1,
        l = this.w > 0;
      l || i.begin();
      for (let e = 0; e < c; e++) {
        let r = (c - 1 - e) / o,
          u = Math.min(a - 2, r | 0),
          d = r - u,
          f = Math.max(0, u - 1) * 7,
          p = u * 7,
          m = (u + 1) * 7,
          h = Math.min(a - 1, u + 2) * 7,
          g = d * d,
          _ = g * d,
          v = -0.5 * _ + g - 0.5 * d,
          y = 1.5 * _ - 2.5 * g + 1,
          ee = -1.5 * _ + 2 * g + 0.5 * d,
          b = 0.5 * _ - 0.5 * g,
          te = (e) => n[f + e] * v + n[p + e] * y + n[m + e] * ee + n[h + e] * b,
          ne = (t - (n[p + 6] * (1 - d) + n[m + 6] * d)) / this.dur,
          re = e / (c - 1),
          ie = Math.min(1, this.dim + (1 - this.dim) * Math.max(ne, re * 0.25));
        if (l) {
          let t = e * 5;
          ((Ei[t] = te(3)),
            (Ei[t + 1] = te(4)),
            (Ei[t + 2] = te(5)),
            (Ei[t + 3] =
              this.w *
              this.k *
              Math.max(0.02, 1 - this.taper * ne) *
              (this.blunt ? 1 : Math.min(1, 0.25 + e * 0.35))),
            (Ei[t + 4] = ie));
        } else
          i.section(
            te(0),
            te(1),
            te(2),
            te(3),
            te(4),
            te(5),
            re * Math.max(0.6, this.dist * 0.35),
            ie,
            s,
            s.alpha,
          );
      }
      l && i.ribbon(Ei, c, s, s.alpha, t * 0, Math.max(0.5, c * 0.04));
    }
  },
  ta = new Float32Array(2e3),
  na = class {
    constructor(e) {
      ((this.S = e),
        (this.on = !1),
        (this.L = { ...Si }),
        (this.c = new t()),
        (this.x = new t()),
        (this.y = new t()),
        (this.z = new t()),
        (this.a = new t()),
        (this.b = new t()),
        (this.pts = new Float32Array(288)),
        (this.br = new Float32Array(288)),
        (this.follow = null));
    }
    base(e, t, n, r = 0) {
      return (
        wi(this.L, t),
        (this.kind = e),
        (this.life = n),
        (this.t = -r),
        (this.on = !0),
        (this.follow = null),
        (this.hold = !1),
        (this.k = 1),
        (this.owner = null),
        this
      );
    }
    slash(
      e,
      t,
      n,
      r,
      i,
      a,
      o,
      s,
      c,
      { delay: l = 0, sweep: u = 0.35, lift: d = 0, grow: f = 0.12, squash: p = 1 } = {},
    ) {
      return (
        this.base(`slash`, e, t, l),
        this.c.copy(n),
        this.x.copy(r).normalize(),
        this.y.copy(i).normalize(),
        this.z.crossVectors(this.x, this.y),
        (this.r0 = a),
        (this.r1 = o),
        (this.a0 = s),
        (this.a1 = c),
        (this.sweep = u),
        (this.lift = d),
        (this.grow = f),
        (this.squash = p),
        this
      );
    }
    ring(
      e,
      t,
      n,
      r,
      i,
      a,
      {
        h: o = 0,
        delay: s = 0,
        pow: c = 2.4,
        y: l = 0,
        normal: u = null,
        wave: d = 0,
        lean: f = 0,
      } = {},
    ) {
      return (
        this.base(`ring`, e, t, s),
        this.c.copy(n),
        (this.c.y += l),
        u
          ? (this.z.copy(u).normalize(),
            this.x.set(-this.z.z, 0, this.z.x),
            this.x.lengthSq() < 1e-4 && this.x.set(1, 0, 0),
            this.x.normalize(),
            this.y.crossVectors(this.z, this.x))
          : (this.x.set(1, 0, 0), this.y.set(0, 0, 1), this.z.set(0, 1, 0)),
        (this.r0 = r),
        (this.r1 = i),
        (this.w = a),
        (this.h = o),
        (this.pow = c),
        (this.wave = d),
        (this.lean = f),
        this
      );
    }
    bolt(
      e,
      t,
      n,
      r,
      {
        w: i = 0.09,
        jag: a = 0.16,
        forks: o = 3,
        hz: s = 22,
        delay: c = 0,
        arc: l = 0,
        grow: u = 0.04,
      } = {},
    ) {
      return (
        this.base(`bolt`, e, t, c),
        this.a.copy(n),
        this.b.copy(r),
        (this.w = i),
        (this.jag = a),
        (this.forks = o),
        (this.hz = s),
        (this.next = -1),
        (this.arc = l),
        (this.grow = u),
        this
      );
    }
    helix(
      e,
      t,
      n,
      r,
      i,
      a,
      o,
      { delay: s = 0, phase: c = 0, r1: l = null, down: u = !1, len: d = 0.45 } = {},
    ) {
      return (
        this.base(`helix`, e, t, s),
        this.c.copy(n),
        (this.r0 = r),
        (this.r1 = l ?? r),
        (this.h = i),
        (this.turns = a),
        (this.w = o),
        (this.phase = c),
        (this.down = u),
        (this.len = d),
        this
      );
    }
    beam(e, t, n, r, i, { delay: a = 0, w1: o = null, open: s = 0.12 } = {}) {
      return (
        this.base(`beam`, e, t, a),
        this.a.copy(n),
        this.b.copy(r),
        (this.w = i),
        (this.w1 = o ?? i),
        (this.open = s),
        this
      );
    }
    cork(e, t, n, r, i, a, o, s, { delay: c = 0, phase: l = 0, len: u = 0.5 } = {}) {
      return (
        this.base(`cork`, e, t, c),
        this.a.copy(n),
        this.b.copy(r),
        this.z.subVectors(r, n).normalize(),
        this.x.set(-this.z.z, 0, this.z.x).normalize(),
        this.y.crossVectors(this.z, this.x),
        (this.r0 = i),
        (this.r1 = a),
        (this.turns = o),
        (this.w = s),
        (this.phase = l),
        (this.len = u),
        this
      );
    }
    mane(e, t, n, r, i, { n: a = 9, wave: o = 5, drag: s = 5, taper: c = 0.65, floor: l = -99 } = {}) {
      (this.base(`mane`, e, 1),
        (this.hold = !0),
        this.a.copy(t),
        this.b.copy(n),
        (this.n0 = a),
        (this.seg = r / (a - 1)),
        (this.w = i),
        (this.wave = o),
        (this.drag = s),
        (this.taper = c),
        (this.floor = l));
      let u = this.pts,
        d = n.length() || 1;
      for (let e = 0; e < a; e++) {
        let r = e * 6,
          i = (e * this.seg * 0.3) / d;
        ((u[r] = t.x + n.x * i),
          (u[r + 1] = t.y + n.y * i),
          (u[r + 2] = t.z + n.z * i),
          (u[r + 3] = u[r + 4] = u[r + 5] = 0));
      }
      return this;
    }
    hoop(e, t, n, r, { arms: i = 2, speed: a = 2, arc: o = 1 } = {}) {
      return (
        this.base(`hoop`, e, 1),
        (this.hold = !0),
        this.c.copy(t),
        (this.r0 = n),
        (this.w = r),
        (this.arms = i),
        (this.speed = a),
        (this.arc = o),
        this.x.set(1, 0, 0),
        this.y.set(0, 0, 1),
        (this.age = 0),
        this
      );
    }
    turn(e, t, n) {
      return (
        this.z.set(e, t, n),
        Math.abs(t) > 0.95 ? this.x.set(1, 0, 0) : this.x.set(-n, 0, e),
        this.x.addScaledVector(this.z, -this.x.dot(this.z)).normalize(),
        this.y.crossVectors(this.z, this.x),
        this
      );
    }
    band(e, t, n, r, { sag: i = 0, amp: a = 0.1, waves: o = 2, speed: s = 3 } = {}) {
      return (
        this.base(`band`, e, 1),
        (this.hold = !0),
        this.a.copy(t),
        this.b.copy(n),
        (this.w = r),
        (this.sag = i),
        (this.amp = a),
        (this.waves = o),
        (this.speed = s),
        (this.age = 0),
        this
      );
    }
    attach(e) {
      return ((this.follow = e), this);
    }
    fadeOut(e = 0.12) {
      this.on && ((this.hold = !1), (this.t = 0), (this.life = e), (this.next = -1));
    }
    kill(e = 0.12) {
      this.on && ((this.hold = !1), (this.life = Math.max(this.t, 0) + e));
    }
    draw(e) {
      if (((this.dt = e), (this.t += e), this.t < 0)) return;
      let t = this.t / this.life;
      t >= 1 && !this.hold ? (this.on = !1) : this[this.kind + `_`](Math.min(1, t));
    }
    slash_(e) {
      let t = this.S,
        n = this.L,
        { c: r, x: i, y: a, z: o } = this,
        s = this.follow,
        c = r.x + (s?.x ?? 0),
        l = r.y + (s?.y ?? 0),
        u = r.z + (s?.z ?? 0),
        d = 1 - (1 - Math.min(1, e / this.sweep)) ** 2,
        f = Math.max(0, (e - this.sweep * 0.6) / (1 - this.sweep * 0.6)),
        p = f ** 1.6 * 0.75,
        m = 1 + this.grow * e;
      t.begin();
      for (let e = 0; e <= 30; e++) {
        let r = e / 30,
          s = p + (d - p) * r,
          h = this.a0 + (this.a1 - this.a0) * s,
          g = Math.cos(h),
          _ = Math.sin(h) * this.squash,
          v = Math.sin(Math.PI * Math.min(1, r * 0.94 + 0.05)) ** 0.55,
          y = this.r1 * m,
          ee = y - (y - this.r0) * v,
          b = this.lift * (s - 0.5),
          te = Math.min(1, f * 0.95 + (1 - r) * 0.45),
          ne = i.x * g + a.x * _,
          re = i.y * g + a.y * _,
          ie = i.z * g + a.z * _;
        t.section(
          c + ne * ee + o.x * b,
          l + re * ee + o.y * b,
          u + ie * ee + o.z * b,
          c + ne * y + o.x * b,
          l + re * y + o.y * b,
          u + ie * y + o.z * b,
          r * 1.4,
          te,
          n,
          n.alpha,
        );
      }
    }
    ring_(e) {
      let t = this.S,
        n = this.L,
        { c: r, x: i, y: a, z: o } = this,
        s = this.follow,
        c = r.x + (s?.x ?? 0),
        l = r.y + (s?.y ?? 0),
        u = r.z + (s?.z ?? 0),
        d = 1 - (1 - e) ** this.pow,
        f = this.r0 + (this.r1 - this.r0) * d,
        p = e ** 1.5,
        m = this.w * (1 - 0.35 * e);
      t.begin();
      for (let r = 0; r <= 56; r++) {
        let s = (r / 56) * 6.28319,
          d = Math.cos(s),
          h = Math.sin(s),
          g = i.x * d + a.x * h,
          _ = i.y * d + a.y * h,
          v = i.z * d + a.z * h,
          y = this.wave
            ? 1 + this.wave * (Math.sin(s * 7 + n.seed * 20) * 0.6 + Math.sin(s * 13 - n.seed * 9) * 0.4)
            : 1;
        if (this.h) {
          let i = this.h * y * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, e * 1.1 + 0.12))),
            a = f + this.lean;
          t.section(
            c + g * a + o.x * i,
            l + _ * a + o.y * i,
            u + v * a + o.z * i,
            c + g * f,
            l + _ * f,
            u + v * f,
            (r / 56) * 5,
            p,
            n,
            n.alpha,
          );
        } else {
          let e = Math.max(0, f - m * y);
          t.section(
            c + g * e,
            l + _ * e,
            u + v * e,
            c + g * f,
            l + _ * f,
            u + v * f,
            (r / 56) * 5,
            p,
            n,
            n.alpha,
          );
        }
      }
    }
    beam_(e) {
      let t = this.S,
        n = this.L,
        { a: r, b: i } = this,
        a = this.follow,
        o = a?.x ?? 0,
        s = a?.y ?? 0,
        c = a?.z ?? 0,
        l =
          (1 - (1 - Math.min(1, e / this.open)) ** 3) * (1 - Math.max(0, (e - 0.45) / 0.55) ** 2 * 0.85),
        u = Math.max(0, (e - 0.35) / 0.65) ** 1.4;
      for (let e = 0; e <= 12; e++) {
        let t = e / 12,
          n = e * 5;
        ((ta[n] = r.x + (i.x - r.x) * t + o),
          (ta[n + 1] = r.y + (i.y - r.y) * t + s),
          (ta[n + 2] = r.z + (i.z - r.z) * t + c),
          (ta[n + 3] = (this.w + (this.w1 - this.w) * t) * l),
          (ta[n + 4] = Math.min(1, u + (1 - Math.min(1, t * 2.2)) * 0.9)));
      }
      t.ribbon(ta, 13, n, n.alpha, 0, 1.2);
    }
    helix_(e) {
      let t = this.S,
        n = this.L,
        { c: r } = this,
        i = this.follow,
        a = i?.x ?? 0,
        o = i?.y ?? 0,
        s = i?.z ?? 0,
        c = Math.min(1 + this.len, e * (1 + this.len) * 1.02);
      for (let t = 0; t <= 40; t++) {
        let n = t / 40,
          i = c - n * this.len,
          l = Math.min(1, Math.max(0, i)),
          u = this.down ? 1 - l : l,
          d = this.phase + l * this.turns * 6.28319,
          f = this.r0 + (this.r1 - this.r0) * l,
          p = t * 5;
        ((ta[p] = r.x + Math.cos(d) * f + a),
          (ta[p + 1] = r.y + u * this.h + o),
          (ta[p + 2] = r.z + Math.sin(d) * f + s),
          (ta[p + 3] = this.w * Math.sin(Math.PI * Math.min(1, 0.06 + n * 0.94)) ** 0.7),
          (ta[p + 4] = Math.min(1, n * 0.75 + +(i > 1 || i < 0) + Math.max(0, e - 0.75) * 2.4)));
      }
      t.ribbon(ta, 41, n, n.alpha, e * 2, 1.4);
    }
    cork_(e) {
      let t = this.S,
        n = this.L,
        { a: r, b: i, x: a, y: o } = this,
        s = Math.min(1 + this.len, e * (1 + this.len) * 1.05);
      for (let e = 0; e <= 44; e++) {
        let t = e / 44,
          n = s - t * this.len,
          c = Math.min(1, Math.max(0, n)),
          l = this.phase + c * this.turns * 6.28319,
          u = this.r0 + (this.r1 - this.r0) * c,
          d = Math.cos(l) * u,
          f = Math.sin(l) * u,
          p = e * 5;
        ((ta[p] = r.x + (i.x - r.x) * c + a.x * d + o.x * f),
          (ta[p + 1] = r.y + (i.y - r.y) * c + a.y * d + o.y * f),
          (ta[p + 2] = r.z + (i.z - r.z) * c + a.z * d + o.z * f),
          (ta[p + 3] =
            this.w * (0.4 + 0.6 * c) * Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94)) ** 0.7),
          (ta[p + 4] = Math.min(1, t * 0.7 + +(n > 1 || n < 0))));
      }
      t.ribbon(ta, 45, n, n.alpha, e * 2, 1.6);
    }
    _forge() {
      let { a: e, b: t, pts: n } = this,
        r = e.distanceTo(t),
        i = Math.max(8, Math.min(64, Math.round(r / 0.28)));
      this.pn = i + 1;
      let a = (t.x - e.x) / r,
        o = (t.y - e.y) / r,
        s = (t.z - e.z) / r,
        c = -s,
        l = a,
        u = Math.hypot(c, l);
      (u < 0.01 && ((c = 1), (l = 0), (u = 1)), (c /= u), (l /= u));
      let d = o * l,
        f = s * c - a * l,
        p = -o * c,
        m = 0,
        h = 0,
        g = 0,
        _ = 0,
        v = Math.min(r * this.jag, 1.1),
        y = Math.max(2, Math.round(i / 7)),
        ee = D(1),
        b = D(1),
        te = 0,
        ne = 0;
      for (let t = 0; t <= i; t++) {
        let u = t / i,
          re = Math.min(1, Math.min(u, 1 - u) * 5),
          ie = (t % y) / y;
        (t % y === 0 && ((te = ee), (ne = b), (ee = D(1)), (b = D(1))),
          (m = te + (ee - te) * ie),
          (h = ne + (b - ne) * ie),
          (g = D(0.3)),
          (_ = D(0.3)));
        let ae = (m + g) * v * re * 0.55,
          oe = (h + _) * v * re * 0.55 + Math.sin(u * Math.PI) * this.arc,
          se = t * 4;
        ((n[se] = e.x + a * r * u + c * ae + d * oe),
          (n[se + 1] = e.y + o * r * u + f * oe),
          (n[se + 2] = e.z + s * r * u + l * ae + p * oe),
          (n[se + 3] = 1));
      }
      for (let e = 0; e < this.forks; e++) {
        let t = (1 + ((T() * (i - 2)) | 0)) * 4,
          c = this.br,
          l = Math.min(1.7, r * E(0.12, 0.28)),
          u = a + D(1.1),
          d = o + D(1.1),
          f = s + D(1.1),
          p = Math.hypot(u, d, f);
        ((u /= p), (d /= p), (f /= p));
        let m = n[t],
          h = n[t + 1],
          g = n[t + 2];
        for (let t = 0; t < 12; t++) {
          let n = (e * 12 + t) * 4;
          ((c[n] = m), (c[n + 1] = h), (c[n + 2] = g));
          let r = l / 11;
          ((m += u * r + D(r * 0.85)), (h += d * r + D(r * 0.85)), (g += f * r + D(r * 0.85)));
        }
      }
    }
    mane_(e) {
      let t = this.S,
        n = this.L,
        r = this.pts,
        i = this.n0,
        { a, b: o } = this,
        s = Math.min(this.dt, 0.04),
        c = this.hold ? 1 : 1 - e,
        l = Math.exp(-this.drag * s),
        u = t.now,
        d = n.seed * 50;
      if (((r[0] = a.x), (r[1] = a.y), (r[2] = a.z), s <= 0)) return;
      for (let e = 1; e < i; e++) {
        let t = e * 6,
          n = t - 6,
          a = e / (i - 1),
          c = this.wave * (0.35 + a),
          f = r[t],
          p = r[t + 1],
          m = r[t + 2],
          h = r[t + 3] * l + (o.x + Math.sin(u * 7.1 - e * 0.95 + d) * c) * s,
          g = r[t + 4] * l + (o.y + Math.sin(u * 5.7 - e * 1.1 + d * 1.7) * c * 0.6) * s,
          _ = r[t + 5] * l + (o.z + Math.cos(u * 6.3 - e * 0.9 + d * 0.6) * c) * s,
          v = f + h * s,
          y = Math.max(this.floor, p + g * s),
          ee = m + _ * s,
          b = v - r[n],
          te = y - r[n + 1],
          ne = ee - r[n + 2],
          re = Math.hypot(b, te, ne) || 1,
          ie = (this.seg * (0.6 + 0.4 * this.k)) / re;
        ((v = r[n] + b * ie),
          (y = r[n + 1] + te * ie),
          (ee = r[n + 2] + ne * ie),
          (r[t] = v),
          (r[t + 1] = y),
          (r[t + 2] = ee),
          (r[t + 3] = (v - f) / s),
          (r[t + 4] = (y - p) / s),
          (r[t + 5] = (ee - m) / s),
          Math.abs(r[t + 3]) + Math.abs(r[t + 5]) > 60 && (r[t + 3] = r[t + 4] = r[t + 5] = 0));
      }
      let f = (i - 1) * 3 + 1;
      for (let e = 0; e < f; e++) {
        let t = Math.min(i - 2, (e / 3) | 0),
          n = e / 3 - t,
          a = Math.max(0, t - 1) * 6,
          o = t * 6,
          s = o + 6,
          l = Math.min(i - 1, t + 2) * 6,
          u = n * n,
          d = u * n,
          p = -0.5 * d + u - 0.5 * n,
          m = 1.5 * d - 2.5 * u + 1,
          h = -1.5 * d + 2 * u + 0.5 * n,
          g = 0.5 * d - 0.5 * u,
          _ = e * 5,
          v = e / (f - 1);
        for (let e = 0; e < 3; e++)
          ta[_ + e] = r[a + e] * p + r[o + e] * m + r[s + e] * h + r[l + e] * g;
        ((ta[_ + 3] =
          this.w *
          this.k *
          c *
          (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, 0.2 + v * 0.8))) *
          (1 - v) ** this.taper),
          (ta[_ + 4] = Math.min(1, v * 0.7 + (1 - c) * 0.6)));
      }
      t.ribbon(ta, f, n, n.alpha, 0, 1.6);
    }
    hoop_(e) {
      let t = this.S,
        n = this.L,
        { c: r, x: i, y: a } = this,
        o = this.follow,
        s = r.x + (o?.x ?? 0),
        c = r.y + (o?.y ?? 0),
        l = r.z + (o?.z ?? 0),
        u = this.hold ? 1 : 1 - e,
        d = this.r0 * (this.hold ? 0.4 + 0.6 * this.k : 1 + e * 0.5);
      this.age += this.dt;
      for (let e = 0; e <= 48; e++) {
        let t = e / 48,
          n = t * 6.28319 * this.arc,
          r = Math.cos(n) * d,
          o = Math.sin(n) * d,
          f = 0.5 + 0.5 * Math.cos(n * this.arms - this.age * this.speed * this.arms),
          p = this.arc < 1 ? Math.sin(Math.PI * t) ** 0.5 : 1,
          m = e * 5;
        ((ta[m] = s + i.x * r + a.x * o),
          (ta[m + 1] = c + i.y * r + a.y * o),
          (ta[m + 2] = l + i.z * r + a.z * o),
          (ta[m + 3] = this.w * this.k * u * (0.35 + 0.65 * f * f) * p),
          (ta[m + 4] = Math.min(1, (1 - f) * 0.35 + (1 - u) * 0.7)));
      }
      t.ribbon(ta, 49, n, n.alpha, 0, 3);
    }
    band_(e) {
      let t = this.S,
        n = this.L,
        { a: r, b: i } = this,
        a = this.hold ? 1 : 1 - e,
        o = i.x - r.x,
        s = i.z - r.z,
        c = Math.hypot(o, s) || 1,
        l = -s / c,
        u = o / c;
      this.age += this.dt;
      for (let e = 0; e <= 28; e++) {
        let t = e / 28,
          n = Math.sin(Math.PI * t),
          c = t * this.waves * 6.28319 - this.age * this.speed,
          d = Math.sin(c) * this.amp * n,
          f = e * 5;
        ((ta[f] = r.x + o * t + l * d),
          (ta[f + 1] = r.y + (i.y - r.y) * t + Math.cos(c) * this.amp * 0.6 * n - this.sag * n),
          (ta[f + 2] = r.z + s * t + u * d),
          (ta[f + 3] = this.w * this.k * a * (0.6 + 0.4 * Math.sin(c * 1.7))),
          (ta[f + 4] = (1 - a) * 0.8));
      }
      t.ribbon(ta, 29, n, n.alpha, -this.age * 0.5, 1.5 + c * 0.15);
    }
    bolt_(e) {
      this.t >= this.next &&
        (this._forge(), (this.next = this.t + 1 / this.hz), (this.flick = E(0.75, 1)));
      let t = this.S,
        n = this.L,
        r = this.pts,
        i = this.pn,
        a = Math.min(1, this.t / this.grow),
        o = e ** 1.3,
        s = this.w * (1 - 0.55 * e) * this.flick * this.k,
        c = Math.max(2, Math.round(i * a));
      for (let e = 0; e < c; e++) {
        let t = e * 4,
          n = e * 5;
        ((ta[n] = r[t]),
          (ta[n + 1] = r[t + 1]),
          (ta[n + 2] = r[t + 2]),
          (ta[n + 3] = s),
          (ta[n + 4] = o));
      }
      if ((t.ribbon(ta, c, n, n.alpha), a > 0.9))
        for (let e = 0; e < this.forks; e++) {
          for (let t = 0; t < 12; t++) {
            let n = (e * 12 + t) * 4,
              r = t * 5;
            ((ta[r] = this.br[n]),
              (ta[r + 1] = this.br[n + 1]),
              (ta[r + 2] = this.br[n + 2]),
              (ta[r + 3] = s * 0.5 * (1 - t / 12.5)),
              (ta[r + 4] = Math.min(1, o + t * 0.03)));
          }
          t.ribbon(ta, 12, n, n.alpha);
        }
    }
  };
function ra(e) {
  let t = Tr(`bakke ` + e);
  t.depthTest = !1;
  let n = Er(0),
    r = Er(1),
    i = Er(2),
    a = Er(3),
    o = Er(4),
    s = hn(`vec4`, `vdU`),
    c = hn(`vec4`, `vdC`),
    l = hn(`vec4`, `vdD`),
    u = hn(`vec4`, `vdE`),
    d = hn(`vec3`, `vdR0`),
    f = hn(`vec3`, `vdR1`),
    p = hn(`vec3`, `vdR2`);
  return (
    (t.positionNode = fe(() => {
      let e = ar.sub(r.x).toConst(),
        t = ri.toVar(),
        m = ct().mul(2).sub(1).toConst();
      for (let e of [s, c, l, u]) e.assign(vn(0));
      for (let e of [d, f, p]) e.assign(S(0));
      return (
        En(e.greaterThanEqual(0).and(e.lessThan(r.y)).and(r.y.greaterThan(0)), () => {
          t.assign(n.xyz.add(S(m.x, 0, m.y).mul(n.w)));
          let h = _t(e.div(a.x.max(0.001)), 0, 1).toConst(),
            g = _t(r.y.sub(e).div(a.y.max(0.001)), 0, 1).toConst();
          (s.assign(vn(m, r.z.add(r.w.mul(e)), bn(i.x))),
            c.assign(
              vn(
                h.oneMinus().pow(2.5).oneMinus(),
                g,
                i.z.mul(_t(e.div(o.w.max(0.001)).oneMinus(), 0, 1).pow(1.6)),
                i.w,
              ),
            ),
            l.assign(vn(a.z, a.w, e, r.x)),
            u.assign(vn(o.xyz, i.x.fract().oneMinus())),
            d.assign(fr(i.y, 0)),
            f.assign(fr(i.y, 1)),
            p.assign(fr(i.y, 2)));
        }),
        t
      );
    })()),
    (t.fragmentNode = fe(() => {
      let t = dn.toConst(),
        n = tt(t.y.sub(tr.y)).toConst(),
        r = yt(t.xz.sub(tr.xz)).toConst(),
        i = s.xy.toConst(),
        a = yt(i).toConst(),
        o = x(a.mul(0.18).add(0.055), a.mul(0.09).add(0.02), n)
          .mul(x(0.9, 0.35, r))
          .toConst(),
        m = (e) => {
          let t = on(e).toConst(),
            n = rt(e).toConst();
          return pt(i.x.mul(t).sub(i.y.mul(n)), i.x.mul(n).add(i.y.mul(t)));
        },
        h = pt(s.w.mod(2), bn(s.w.div(2))).toConst(),
        g = (e) => e.mul(0.5).add(0.5).clamp(0.002, 0.998).add(h).mul(0.5),
        _ = m(s.z).toConst(),
        v = wr.noise.sample(tr.xz.mul(0.23).add(l.w)).toConst(),
        y = b(
          l.x.greaterThan(0.5),
          x(0, 0.14, c.x.mul(1.2).sub(a.add(v.r.sub(0.5).mul(0.16)))),
          c.x,
        ).toConst(),
        ee = x(1, 0.985, a).toConst(),
        te = c.y.oneMinus().mul(1.15).toConst(),
        ne = x(0, 0.18, v.r.add(0.15).sub(te)).toConst(),
        re = y.mul(ne).mul(ee).mul(o).mul(u.w).toConst();
      if (e === `sirkel`) {
        let e = wr.circles.sample(g(_)).toConst(),
          t = wr.circles.sample(g(m(s.z.mul(-1.6)))).toConst(),
          n = rt(l.z.mul(5).sub(a.mul(7)))
            .mul(0.5)
            .add(0.5)
            .mul(l.y)
            .add(l.y.oneMinus())
            .toConst(),
          r = ft(e.r, t.g).toConst(),
          i = e.b.toConst(),
          o = c.z.mul(n).toConst(),
          h = d
            .mul(i.mul(0.9))
            .add(f.mul(i.mul(i).mul(0.55)))
            .add(ye(f, p, r.mul(0.75)).mul(r.mul(0.95)))
            .mul(o)
            .toConst(),
          v = x(0.1, 0, tt(c.x.mul(1.2).sub(a).sub(0.03)))
            .mul(c.x.oneMinus())
            .mul(ia(l.x))
            .toConst(),
          y = _t(
            r
              .mul(0.85)
              .add(i.mul(0.4))
              .add(c.w.mul(x(1, 0.5, a))),
            0,
            0.95,
          ).toConst();
        return vn(
          h
            .add(u.xyz.mul(c.w).mul(x(1, 0.5, a)))
            .add(f.mul(v.mul(o)))
            .mul(re),
          y.mul(re),
        );
      }
      let ie = wr.ground.sample(g(_)).toConst(),
        ae = st(S(t.x, t.y.add(0.03), t.z)).toConst(),
        oe = S(ge.color)
          .mul(0.2)
          .mul(ae)
          .add(S(0.42, 0.44, 0.56))
          .toConst(),
        se = ie.r.mul(c.w).toConst(),
        ce = ie.g.mul(c.z).toConst(),
        le = _t(ie.g.mul(0.92).sub(v.g.mul(0.42)), 0, 1).toConst(),
        ue = ye(ye(d, f, x(0.08, 0.5, le)), p, x(0.62, 1, le))
          .mul(ce)
          .toConst(),
        de = _t(se, 0, 1).toConst();
      return vn(u.xyz.mul(oe).mul(ie.b.mul(0.8).add(0.6)).mul(de).add(ue).mul(re), de.mul(re));
    })()),
    t
  );
}
var ia = (e) => b(e.greaterThan(0.5), 1, 0),
  aa = {
    alpha: 1,
    quad: 0,
    ramp: `holy`,
    bright: 1,
    base: 0,
    color: 0,
    life: 2,
    grow: 0.25,
    fade: 0.5,
    spin: 0,
    radial: !0,
    pulse: 0,
    glowLife: 1e4,
  },
  oa = new _e(),
  sa = [0, 0, 0],
  ca = (e) => {
    let t = { ...aa, ...e };
    return (
      oa.set(t.color),
      (t.rgb = [oa.r, oa.g, oa.b]),
      (t.earth = vr(t.color)),
      (t.rampId = w[t.ramp]),
      t
    );
  },
  la = class e {
    constructor(t, n, r) {
      ((e.mats ??= {}),
        (this.pool = new ni({
          name: `bakke ` + t,
          cap: n,
          rows: 5,
          material: (e.mats[t] ??= ra(t)),
          geometry: ti,
          order: r,
        })),
        (this.mesh = this.pool.mesh),
        (this.now = 0));
    }
    put(
      e,
      t,
      n,
      r,
      i,
      { life: a = e.life, rot: o = Math.random() * 6.283, delay: s = 0, bright: c = 1 } = {},
    ) {
      let l = this.now + s,
        u = this.pool.take(l + a),
        d = this.pool.f;
      ((d[u] = t),
        (d[u + 1] = n + 0.012),
        (d[u + 2] = r),
        (d[u + 3] = i),
        (d[u + 4] = l),
        (d[u + 5] = a),
        (d[u + 6] = o),
        (d[u + 7] = e.spin),
        (d[u + 8] = e.quad + (1 - e.alpha) * 0.99),
        (d[u + 9] = e.rampId),
        (d[u + 10] = e.bright * c),
        (d[u + 11] = e.base),
        (d[u + 12] = e.grow),
        (d[u + 13] = e.fade),
        (d[u + 14] = +!!e.radial),
        (d[u + 15] = e.pulse));
      let f = e.earth && yr.on ? xr(e.rgb, 0, sa) : e.rgb;
      return ((d[u + 16] = f[0]), (d[u + 17] = f[1]), (d[u + 18] = f[2]), (d[u + 19] = e.glowLife), u);
    }
    end(e, t, n = 0.4) {
      let r = this.pool.f;
      if (Math.abs(r[e + 4] - t) > 1e-4) return;
      let i = this.now - t + n;
      i < r[e + 5] && ((r[e + 5] = i), (r[e + 13] = n), this.pool.touch(e));
    }
    tone(e, t, n) {
      let r = this.pool.f,
        i = Math.floor(r[e + 8]) + (1 - n) * 0.99;
      Math.abs(r[e + 4] - t) > 1e-4 ||
        Math.abs(r[e + 8] - i) < 0.004 ||
        ((r[e + 8] = i), this.pool.touch(e));
    }
    move(e, t, n, r, i) {
      let a = this.pool.f;
      Math.abs(a[e + 4] - t) > 1e-4 ||
        ((a[e] = n), (a[e + 1] = r + 0.012), (a[e + 2] = i), this.pool.touch(e));
    }
    flush(e) {
      ((this.now = e), this.pool.flush(e));
    }
  };
function ua() {
  let e = Tr(`forvrengning`),
    t = Er(0),
    n = Er(1),
    r = Er(2),
    i = hn(`vec4`, `vwU`),
    a = hn(`vec4`, `vwS`);
  return (
    (e.positionNode = fe(() => {
      let e = ar.sub(t.w).toConst(),
        o = e.div(n.x.max(0.001)).toConst(),
        s = ri.toVar(),
        c = ct().mul(2).sub(1).toConst();
      return (
        i.assign(vn(0)),
        a.assign(vn(0)),
        En(o.greaterThanEqual(0).and(o.lessThan(1)).and(n.x.greaterThan(0)), () => {
          let l = t.xyz.add(cr.element(nn(r.w)).xyz).toConst(),
            u = ye(n.y, n.z, o.oneMinus().pow(2.6).oneMinus()).toConst(),
            d = yt(Tn.pos.sub(l)).toConst(),
            f = Tn.viewInv.mul(vn(1, 0, 0, 0)).xyz,
            p = Tn.viewInv.mul(vn(0, 1, 0, 0)).xyz;
          (s.assign(
            l.add(
              b(
                r.x.equal(1),
                S(c.x, 0, c.y).mul(u),
                f
                  .mul(c.x)
                  .add(p.mul(c.y.mul(b(r.x.equal(2), 1.6, 1))))
                  .mul(u),
              ),
            ),
          ),
            i.assign(vn(c, r.x, r.y)),
            a.assign(
              vn(
                n.w
                  .mul(o.oneMinus())
                  .div(d.max(3))
                  .mul(x(0.8, 2.5, d)),
                r.z.mul(o.oneMinus()),
                e,
                t.w,
              ),
            ));
        }),
        s
      );
    })()),
    (e.fragmentNode = fe(() => {
      let e = i.xy.toConst(),
        t = yt(e).toConst(),
        n = i.w.toConst(),
        r = i.z.equal(2).toConst(),
        o = wr.noise.sample(e.mul(0.35).add(pt(a.w, a.z.mul(0.9)))).toConst(),
        s = _t(t.sub(n.oneMinus()).div(n), 0, 1).toConst(),
        c = rt(s.mul(3.14159))
          .mul(rt(s.mul(3.14159)))
          .toConst(),
        l = x(1, 0.2, t).toConst(),
        u = pt(St(t), lt(t)).toConst(),
        d = u.div(yt(u).add(1e-6)).toConst(),
        f = b(r, o.rg.sub(0.5).mul(l).mul(a.x), d.mul(c).mul(a.x)).toConst(),
        p = b(r, x(0, 0.3, l), x(0, 0.25, c))
          .mul(bt(0.25))
          .toConst();
      return vn(
        rn(f.negate())
          .mul(b(r, 1, c.mul(a.y).add(1)))
          .mul(p),
        p,
      );
    })()),
    e
  );
}
var da = class e {
    constructor(t, n) {
      ((this.pool = new ni({
        name: `forvrengning`,
        cap: t,
        rows: 3,
        material: (e.mat ??= ua()),
        order: n,
      })),
        (this.mesh = this.pool.mesh),
        (this.now = 0));
    }
    put(
      e,
      t,
      n,
      r,
      i,
      a,
      o = 0.3,
      { mode: s = 0, width: c = 0.6, light: l = 0.18, anchor: u = 0, delay: d = 0 } = {},
    ) {
      let f = o * (s === 1 ? 0.7 : 0.42),
        p = this.now + d,
        m = this.pool.take(p + a),
        h = this.pool.f;
      return (
        (h[m] = e),
        (h[m + 1] = t),
        (h[m + 2] = n),
        (h[m + 3] = p),
        (h[m + 4] = a),
        (h[m + 5] = r),
        (h[m + 6] = i),
        (h[m + 7] = f),
        (h[m + 8] = s),
        (h[m + 9] = c),
        (h[m + 10] = l),
        (h[m + 11] = u),
        m
      );
    }
    flush(e) {
      ((this.now = e), this.pool.flush(e));
    }
  },
  fa = (e, t, n) => {
    let r = on(n).toConst(),
      i = rt(n).toConst();
    return e
      .mul(r)
      .add(pn(t, e).mul(i))
      .add(t.mul(ln(t, e)).mul(r.oneMinus()));
  };
function pa(e) {
  let n = [],
    r = [],
    i = [],
    a = new t(),
    o = new t(),
    s = new t(),
    c = new t();
  for (let t of e) {
    (s.copy(o.subVectors(t[1], t[0])).cross(a.subVectors(t[2], t[0])).normalize(),
      c.set(0, 0, 0),
      t.forEach((e) => c.add(e)),
      c.multiplyScalar(1 / t.length));
    for (let e = 0; e < t.length; e++) {
      let a = t[e],
        o = t[(e + 1) % t.length];
      n.push(c.x, c.y, c.z, a.x, a.y, a.z, o.x, o.y, o.z);
      for (let e = 0; e < 3; e++) r.push(s.x, s.y, s.z);
      i.push(1, 0, 0);
    }
  }
  let l = new xn();
  return (
    l.setAttribute(`position`, new ae(n, 3)),
    l.setAttribute(`normal`, new ae(r, 3)),
    l.setAttribute(`edge`, new ae(i, 1)),
    l
  );
}
var ma = (e, n, r) => new t(e, n, r);
function ha(e) {
  let n = new t(),
    r = new t(),
    i = new t(),
    a = new t(),
    o = new t(),
    s = 0;
  for (let t of e) for (let e of t) (o.add(e), s++);
  return (
    o.multiplyScalar(1 / s),
    e.map(
      (e) => (
        n.set(0, 0, 0),
        e.forEach((e) => n.add(e)),
        n.multiplyScalar(1 / e.length),
        r.copy(a.subVectors(e[1], e[0])).cross(i.subVectors(e[2], e[0])),
        r.dot(n.sub(o)) < 0 ? [...e].reverse() : e
      ),
    )
  );
}
function ga(e = 1, t = 6) {
  let n = e * 9301,
    r = () => (n = (n * 9301 + 49297) % 233280) / 233280,
    i = (e, n, i) =>
      Array.from({ length: t }, (a, o) => {
        let s = ((o + (r() - 0.5) * 0.5) / t) * 6.2832,
          c = n * (1 + (r() - 0.5) * 0.3);
        return ma(Math.cos(s) * c, e + (r() - 0.5) * i, Math.sin(s) * c);
      }),
    a = i(-0.12, 0.46, 0),
    o = i(0.6, 0.5, 0.16),
    s = ma((r() - 0.5) * 0.2, 1, (r() - 0.5) * 0.2),
    c = [];
  for (let e = 0; e < t; e++) {
    let n = (e + 1) % t;
    c.push([a[e], a[n], o[n], o[e]], [o[e], o[n], s]);
  }
  return pa(ha(c));
}
function _a() {
  let e = [],
    t = 0.5,
    n = 0.5,
    r = 5,
    i = () => (r = (r * 9301 + 49297) % 233280) / 233280 - 0.5,
    a = (e, r, a) =>
      [
        [0.37, n],
        [t, 0.37],
        [t, -0.37],
        [0.37, -0.5],
        [-0.37, -0.5],
        [-0.5, -0.37],
        [-0.5, 0.37],
        [-0.37, n],
      ].map(([t, n]) => ma(t * r + i() * a, e + i() * a, n * r + i() * a)),
    o = a(0, 1.06, 0.02);
  a(0.52, 1, 0.09);
  let s = a(0.9, 0.93, 0.07),
    c = a(1, 0.66, 0.05);
  for (let [t, n] of [
    [o, s],
    [s, c],
  ])
    for (let r = 0; r < 8; r++) {
      let i = (r + 1) % 8;
      e.push([t[r], t[i], n[i], n[r]]);
    }
  return (e.push(c), pa(ha(e)));
}
function va(e) {
  let t = Tr(e ? `isblokk` : `krystaller`);
  ((t.side = 0), (t.depthWrite = !e));
  let n = Er(0),
    r = Er(1),
    i = Er(2),
    a = Er(3),
    o = y(`edge`, `float`),
    c = hn(`vec4`, `viL`),
    l = hn(`vec3`, `viN`),
    d = hn(`vec4`, `viT`),
    f = hn(`vec3`, `vi0`),
    p = hn(`vec3`, `vi1`),
    m = hn(`vec3`, `vi2`);
  t.positionNode = fe(() => {
    let e = ar.sub(n.w).toConst(),
      t = ri.toVar();
    (c.assign(vn(0)), l.assign(S(0, 1, 0)), d.assign(vn(0)));
    for (let e of [f, p, m]) e.assign(S(0));
    return (
      En(e.greaterThanEqual(0).and(e.lessThan(r.w)).and(r.w.greaterThan(0)), () => {
        let o = _t(e.div(a.x.max(0.001)), 0, 1).toConst(),
          h = o
            .oneMinus()
            .pow(3)
            .oneMinus()
            .add(rt(o.mul(3.1416)).mul(0.16))
            .toConst(),
          g = r.w.sub(e).toConst(),
          _ = _t(g.div(a.y.max(0.001)), 0, 1).toConst(),
          v = h.mul(_.mul(0.75).add(0.25)).toConst(),
          y = ie(r.xyz).toConst(),
          ee = b(y.y.abs().greaterThan(0.95), S(1, 0, 0), S(0, 1, 0)),
          te = ie(pn(ee, y)).toConst(),
          ne = pn(te, y).toConst(),
          re = on(i.z).toConst(),
          ae = rt(i.z).toConst(),
          oe = te.mul(re).add(ne.mul(ae)).toConst(),
          se = ne.mul(re).sub(te.mul(ae)).toConst(),
          ce = u.toConst(),
          le = s.toConst(),
          ue = i.x.mul(wn(1, v.add(0.15))).toConst(),
          de = i.y.mul(v).toConst();
        (t.assign(
          n.xyz
            .add(cr.element(nn(a.z)).xyz)
            .add(oe.mul(ce.x.mul(ue)))
            .add(y.mul(ce.y.mul(de)))
            .add(se.mul(ce.z.mul(ue))),
        ),
          l.assign(
            ie(
              oe
                .mul(le.x.div(i.x))
                .add(y.mul(le.y.div(i.y)))
                .add(se.mul(le.z.div(i.x))),
            ),
          ),
          c.assign(vn(ce, i.w)),
          d.assign(vn(x(0, 0.35, _), x(0.2, 0, e), 0, a.w)),
          f.assign(fr(a.w, 0)),
          p.assign(fr(a.w, 1)),
          m.assign(fr(a.w, 2)));
      }),
      t
    );
  })();
  let h = o;
  return (
    (t.fragmentNode = fe(() => {
      let t = ie(l).toConst(),
        n = ie(Tn.pos.sub(tr)).toConst(),
        r = _t(ln(t, n), 0, 1).toConst().oneMinus().pow(3).toConst(),
        i = Tn.view.mul(vn(t, 0)).xyz.toConst(),
        a = yt(Tn.pos.sub(tr)).toConst(),
        o = c.xyz.toConst(),
        s = wr.noise
          .sample(pt(o.x.add(o.z.mul(0.7)).mul(0.9).add(c.w.mul(3)), o.y.mul(e ? 0.5 : 0.35).add(c.w)))
          .toConst(),
        u = en(e ? 0.13 : 0.2)
          .div(a.max(2.5))
          .toConst(),
        _ = rn(
          i.xy
            .mul(pt(-1, 1))
            .mul(u)
            .add(s.rg.sub(0.5).mul(u.mul(0.12))),
        ).toConst(),
        v = st(tr.add(t.mul(0.05))).toConst(),
        y = ln(t, ge.dir).toConst(),
        ee = x(-0.45, -0.05, y)
          .mul(0.4)
          .add(x(0.1, 0.32, y).mul(0.6))
          .mul(v.mul(0.6).add(0.4))
          .toConst(),
        b = ye(
          f.mul(1.7).add(S(0.01, 0.07, 0.14)),
          p.mul(0.75).add(S(0.16, 0.3, 0.36)),
          _t(
            ee
              .mul(0.75)
              .add(s.r.mul(0.2))
              .add(o.y.sub(0.5).mul(e ? 0.2 : 0.45)),
            0,
            1,
          ),
        ).toConst(),
        te = x(e ? 0.15 : 0.42, 0, o.y.add(s.r.sub(0.5).mul(0.25))).toConst(),
        ne = ye(
          _.mul(S(0.55, 0.82, 1.02)),
          b,
          _t(
            en(e ? 0.22 : 0.62)
              .add(r.mul(0.45))
              .add(te.mul(0.4)),
            0,
            0.96,
          ),
        ).toVar();
      ne.addAssign(S(0.72, 0.9, 1).mul(te.mul(0.35).mul(v.mul(0.6).add(0.4))));
      let re = h.div(un(h).max(1e-5)).toConst(),
        ae = x(_t(en(e ? 16 : 11).div(a), 1.1, 3.2), 0.4, re).toConst(),
        oe = x(0.72, 0.95, s.b).mul(0.5).toConst();
      (ne.addAssign(
        m.mul(
          ae
            .mul(0.22)
            .mul(ee.mul(0.7).add(r.mul(0.6)).add(0.2))
            .add(oe.mul(0.14)),
        ),
      ),
        ne.addAssign(p.mul(r.mul(0.4))));
      let se = _t(ln(g(n.negate(), t), ge.dir), 0, 1).toConst();
      (ne.addAssign(
        S(1, 0.95, 0.85)
          .mul(
            se
              .pow(60)
              .mul(2.6)
              .add(x(0.86, 0.9, se).mul(0.5)),
          )
          .mul(v),
      ),
        ne.addAssign(p.mul(d.y.mul(0.4))));
      let ce = d.x
        .mul(bt(0.05))
        .mul(x(0.5, 1.4, a))
        .toConst();
      return vn(ne.mul(ce), ce);
    })()),
    t
  );
}
var ya = class e {
  constructor(t, n, r, i) {
    let a = t === `isblokk`,
      o = a ? `b` : `c`;
    ((e.m ??= {}),
      (this.pool = new ni({
        name: t,
        cap: n,
        rows: 4,
        material: (e.m[o] ??= va(a)),
        geometry: i,
        order: r,
      })),
      (this.mesh = this.pool.mesh),
      (this.now = 0));
  }
  put(
    e,
    t,
    n,
    r,
    i,
    a,
    o,
    s,
    c,
    {
      grow: l = 0.12,
      fade: u = 0.25,
      anchor: d = 0,
      delay: f = 0,
      yaw: p = T() * 6.283,
      ramp: m = w.frost,
    } = {},
  ) {
    let h = this.now + f,
      g = this.pool.take(h + c),
      _ = this.pool.f;
    return (
      (_[g] = e),
      (_[g + 1] = t),
      (_[g + 2] = n),
      (_[g + 3] = h),
      (_[g + 4] = r),
      (_[g + 5] = i),
      (_[g + 6] = a),
      (_[g + 7] = c),
      (_[g + 8] = o),
      (_[g + 9] = s),
      (_[g + 10] = p),
      (_[g + 11] = T()),
      (_[g + 12] = l),
      (_[g + 13] = u),
      (_[g + 14] = d),
      (_[g + 15] = m),
      g
    );
  }
  born(e) {
    return this.pool.f[e + 3];
  }
  end(e, t, n = 0.01) {
    let r = this.pool.f;
    if (Math.abs(r[e + 3] - t) > 1e-4) return !1;
    let i = Math.max(0.001, this.now - t + n);
    return i < r[e + 7] && ((r[e + 7] = i), (r[e + 13] = n), this.pool.touch(e), !0);
  }
  move(e, t, n, r, i, a, o, s) {
    let c = this.pool.f;
    Math.abs(c[e + 3] - t) > 1e-4 ||
      ((c[e] = n),
      (c[e + 1] = r),
      (c[e + 2] = i),
      a !== void 0 && ((c[e + 4] = a), (c[e + 5] = o), (c[e + 6] = s)),
      this.pool.touch(e));
  }
  flush(e) {
    ((this.now = e), this.pool.flush(e));
  }
};
function ba() {
  let e = new pe(0.5, 1),
    t = e.attributes.position,
    n = new Map(),
    r = 3,
    i = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let e = 0; e < t.count; e++) {
    let r = [t.getX(e), t.getY(e), t.getZ(e)].map((e) => e.toFixed(3)).join();
    n.has(r) || n.set(r, 0.72 + i() * 0.5);
    let a = n.get(r);
    t.setXYZ(e, t.getX(e) * a, t.getY(e) * a * 0.85, t.getZ(e) * a);
  }
  return (e.computeVertexNormals(), e.deleteAttribute(`uv`), e);
}
function xa(e = !1) {
  let t = new c(e ? { roughness: 0.34, metalness: 0.75 } : { roughness: 0.85, metalness: 0 });
  t.name = e ? `vfx jernbiter` : `vfx biter`;
  let n = Er(0),
    r = Er(1),
    i = Er(2),
    a = Er(3),
    o = Er(4),
    l = hn(`vec4`, `vbC`),
    d = fe(([e, t, o]) => {
      let s = t.sub(n.w).toConst(),
        c = ri.toVar();
      return (
        En(s.greaterThanEqual(0).and(s.lessThan(r.w)).and(r.w.greaterThan(0)), () => {
          let t = s.min(a.w).toConst(),
            o = ie(a.xyz.add(S(0, 0.001, 0))).toConst(),
            l = t.mul(yt(a.xyz)).toConst(),
            u = _t(r.w.sub(s).mul(3), 0, 1).toConst();
          c.assign(
            ii(n.xyz, r.xyz, s, en(17), en(0.6), en(0), en(0), en(0), en(0.34)).add(
              fa(e.mul(i.xyz), o, l).mul(u),
            ),
          );
        }),
        c
      );
    });
  t.positionNode = fe(() => {
    let e = u.toConst(),
      t = v.toConst(),
      r = ar.sub(n.w).min(a.w).toConst(),
      c = ie(a.xyz.add(S(0, 0.001, 0))).toConst(),
      f = s.toConst();
    return (
      s.assign(ie(fa(f.div(i.xyz), c, r.mul(yt(a.xyz))))),
      l.assign(vn(o.xyz, o.w.mul(gn(ar.sub(n.w).mul(-1.6))))),
      v.assign(d(t, ar.sub(Sa), 0)),
      d(e, ar, 0)
    );
  })();
  let f = wr.noise.sample(tr.xz.add(tr.y).mul(1.7));
  return (
    (t.colorNode = l.xyz.mul(f.r.mul(0.5).add(0.75))),
    (t.emissiveNode = S(2.6, 0.5, 0.04)
      .mul(l.w)
      .mul(x(0.3, 0.8, f.g).mul(2).add(0.3))),
    t
  );
}
var Sa = fn(1 / 60),
  Ca = [0, 0, 0],
  wa = class e {
    constructor(t, { geometry: n = null, metal: r = !1 } = {}) {
      ((this.pool = new ni({
        name: r ? `jernbiter` : `biter`,
        cap: t,
        rows: 5,
        material: r ? (e.iron ??= xa(!0)) : (e.mat ??= xa()),
        geometry: n ?? (e.geo ??= ba()),
        order: 0,
      })),
        (this.mesh = this.pool.mesh),
        (this.mesh.castShadow = this.mesh.receiveShadow = !0),
        (this.now = 0),
        (this._c = new _e()));
    }
    burst(
      e,
      t,
      {
        size: n = [0.05, 0.13],
        speed: r = [2, 5],
        up: i = [2, 5],
        color: a = 9067060,
        hot: o = 0,
        life: s = [1.1, 1.9],
        dir: c = null,
        spread: l = 1,
        r: u = 0.2,
        long: d = 1,
        delay: f = 0,
        even: p = !1,
      } = {},
    ) {
      this._c.set(a);
      let m = [this._c.r, this._c.g, this._c.b],
        h = yr.on && vr(a),
        g = m;
      for (let a = 0; a < e; a++) {
        h && (g = xr(m, 0.35, Ca));
        let _ = c ? Math.atan2(c.z, c.x) + D(1.4 * l) : ((a + T()) / e) * 6.283,
          v = E(r[0], r[1]),
          y = E(s[0], s[1]),
          ee = this.now + f,
          b = this.pool.take(ee + y),
          te = this.pool.f,
          ne = E(n[0], n[1]),
          re = E(i[0], i[1]),
          ie = Math.max(0.05, t.y + D(u * 0.5)),
          ae = (re + Math.sqrt(re * re + 34 * ie)) / 17;
        ((te[b] = t.x + Math.cos(_) * u * T()),
          (te[b + 1] = ie),
          (te[b + 2] = t.z + Math.sin(_) * u * T()),
          (te[b + 3] = ee),
          (te[b + 4] = Math.cos(_) * v),
          (te[b + 5] = re),
          (te[b + 6] = Math.sin(_) * v),
          (te[b + 7] = y),
          (te[b + 8] = p ? ne : ne * E(0.7, 1.3)),
          (te[b + 9] = p ? ne : ne * E(0.7, 1.2) * d),
          (te[b + 10] = p ? ne : ne * E(0.6, 1.1)),
          (te[b + 11] = 0),
          (te[b + 12] = D(9)),
          (te[b + 13] = D(7)),
          (te[b + 14] = D(9)),
          (te[b + 15] = ae * 1.75));
        let oe = E(0.75, 1.2);
        ((te[b + 16] = g[0] * oe), (te[b + 17] = g[1] * oe), (te[b + 18] = g[2] * oe), (te[b + 19] = o));
      }
    }
    flush(e, t) {
      ((this.now = e), (Sa.value = t), this.pool.flush(e));
    }
  };
function Ta() {
  let e = Tr(`skjold`),
    t = Er(0),
    n = Er(1),
    r = Er(2),
    i = Er(3),
    a = hn(`vec4`, `vkL`),
    o = hn(`vec4`, `vkT`),
    s = hn(`vec4`, `vkH`),
    c = hn(`vec3`, `vk0`),
    l = hn(`vec3`, `vk1`),
    d = hn(`vec3`, `vk2`);
  return (
    (e.positionNode = fe(() => {
      let e = ar.sub(t.w).toConst(),
        f = ri.toVar();
      (a.assign(vn(0, 1, 0, 0)), o.assign(vn(0)), s.assign(vn(0)));
      for (let e of [c, l, d]) e.assign(S(0));
      return (
        En(e.greaterThanEqual(0).and(e.lessThan(n.y)).and(n.y.greaterThan(0)), () => {
          let p = _t(e.div(0.22), 0, 1).toConst(),
            m = n.y.sub(e).toConst(),
            h = _t(m.div(0.28), 0, 1).toConst(),
            g = p
              .oneMinus()
              .pow(3)
              .oneMinus()
              .add(rt(p.mul(3.1416)).mul(0.13))
              .add(h.oneMinus().pow(2).mul(0.35))
              .toConst(),
            _ = u.toConst();
          (f.assign(t.xyz.add(cr.element(nn(n.w)).xyz).add(_.mul(S(1, r.w, 1)).mul(n.x.mul(g)))),
            a.assign(vn(_, e)),
            o.assign(vn(r.x, r.y, r.z, h.mul(p))),
            s.assign(vn(i.xyz, ar.sub(i.w))),
            c.assign(fr(n.z, 0)),
            l.assign(fr(n.z, 1)),
            d.assign(fr(n.z, 2)));
        }),
        f
      );
    })()),
    (e.fragmentNode = fe(() => {
      let e = ie(a.xyz).toConst(),
        t = ie(Tn.pos.sub(tr)).toConst(),
        n = tt(ln(e, t)).toConst(),
        r = n
          .oneMinus()
          .pow(2.4)
          .mul(x(0, 0.16, n))
          .toConst(),
        i = a.w.toConst(),
        u = e.x.atan(e.z).div(6.28319).toConst(),
        f = e.y.mul(0.5).add(0.5).toConst(),
        p = f.mul(5).toConst(),
        m = pt(mt(u.mul(12).add(bn(p).mod(2).mul(0.5))), mt(p))
          .sub(0.5)
          .toConst(),
        h = tt(m.x).mul(1.1).add(tt(m.y).pow(1.5).mul(1.1)).toConst(),
        g = x(0.4, 0.5, h).toConst(),
        _ = wr.noise.sample(pt(u.mul(3), f.mul(0.9).sub(i.mul(0.22)))).toConst(),
        v = x(0.12, 0, tt(mt(f.mul(0.8).sub(i.mul(0.55))).sub(0.5))).toConst(),
        y = bt(0.14)
          .oneMinus()
          .mul(x(-0.62, -0.86, e.y))
          .mul(0.6)
          .toConst(),
        ee = x(0.55, 0, tt(yt(e.sub(ie(s.xyz.add(S(0, 0.001, 0))))).sub(s.w.mul(2.6))))
          .mul(x(0.55, 0, s.w))
          .toConst(),
        b = g
          .mul(o.z)
          .mul(r.mul(1.3).add(0.05).add(v.mul(0.35)).add(ee.mul(1.2)))
          .toConst(),
        te = o.w.toConst(),
        ne = c
          .mul(r.mul(0.5))
          .add(l.mul(r.mul(r).mul(0.75).add(b.mul(0.42)).add(_.b.mul(r).mul(0.35))))
          .add(d.mul(x(0.75, 1, r).mul(0.35).add(y.mul(0.5)).add(ee.mul(0.6)).add(b.mul(v).mul(0.22))))
          .mul(o.x)
          .toConst(),
        re = _t(r.mul(0.5).add(b.mul(0.16)).add(y.mul(0.4)).add(ee.mul(0.3)), 0, 0.85)
          .mul(o.y)
          .toConst(),
        ae = x(0, 0.2, _.r.add(0.1).sub(te.oneMinus().mul(1.2)))
          .toConst()
          .mul(bt(0.04))
          .toConst();
      return vn(ne.mul(ae), re.mul(ae));
    })()),
    e
  );
}
var Ea = class e {
    constructor(t, n) {
      ((this.pool = new ni({
        name: `skjold`,
        cap: t,
        rows: 4,
        material: (e.mat ??= Ta()),
        geometry: (e.geo ??= new pe(1, 12)),
        order: n,
      })),
        (this.mesh = this.pool.mesh),
        (this.now = 0));
    }
    put(
      e,
      t,
      n,
      r,
      i,
      { ramp: a = w.holy, anchor: o = 0, bright: s = 1, alpha: c = 1, pattern: l = 1, tall: u = 1 } = {},
    ) {
      let d = this.pool.take(this.now + i),
        f = this.pool.f;
      return (
        (f[d] = e),
        (f[d + 1] = t),
        (f[d + 2] = n),
        (f[d + 3] = this.now),
        (f[d + 4] = r),
        (f[d + 5] = i),
        (f[d + 6] = a),
        (f[d + 7] = o),
        (f[d + 8] = s),
        (f[d + 9] = c),
        (f[d + 10] = l),
        (f[d + 11] = u),
        (f[d + 12] = 0),
        (f[d + 13] = 1),
        (f[d + 14] = 0),
        (f[d + 15] = -99),
        d
      );
    }
    born(e) {
      return this.pool.f[e + 3];
    }
    hit(e, t, n, r, i) {
      let a = this.pool.f;
      Math.abs(a[e + 3] - t) > 1e-4 ||
        ((a[e + 12] = n), (a[e + 13] = r), (a[e + 14] = i), (a[e + 15] = this.now), this.pool.touch(e));
    }
    end(e, t, n = 0.28) {
      let r = this.pool.f;
      if (Math.abs(r[e + 3] - t) > 1e-4) return;
      let i = this.now - t + n;
      i < r[e + 5] && ((r[e + 5] = i), this.pool.touch(e));
    }
    flush(e) {
      ((this.now = e), this.pool.flush(e));
    }
  },
  eo = (e, t, n = 0.02) => {
    let r = new me();
    e.forEach((e, t) => (t ? r.lineTo(...e) : r.moveTo(...e)));
    let i = new Ct(r, {
      depth: t,
      bevelEnabled: !0,
      bevelSize: n,
      bevelThickness: n,
      bevelSegments: 1,
      curveSegments: 6,
    });
    return (i.translate(0, 0, -t / 2), i);
  },
  to = (e) => {
    e = e.index ? e.toNonIndexed() : e;
    for (let t in e.attributes) t !== `position` && e.deleteAttribute(t);
    return (e.computeVertexNormals(), e);
  };
function no() {
  let e = eo(
      [
        [-0.42, 0.44],
        [-0.36, 0.36],
        [0.36, 0.36],
        [0.42, 0.44],
        [0.5, 0.42],
        [0.5, 0.9],
        [0.42, 0.88],
        [0.36, 0.96],
        [-0.36, 0.96],
        [-0.42, 0.88],
        [-0.5, 0.9],
        [-0.5, 0.42],
      ],
      0.3,
      0.035,
    ),
    t = new xe(0.045, 0.055, 1.15, 8).translate(0, -0.12, 0),
    n = new dt(0.11).translate(0, -0.74, 0),
    r = new dt(0.15).scale(1, 1, 0.55).translate(0, 0.66, 0.19),
    i = r.clone().translate(0, 0, -0.38),
    a = eo(
      [
        [-0.09, 0.98],
        [0.09, 0.98],
        [0, 1.2],
      ],
      0.08,
      0.012,
    );
  return sn([e, t, n, r, i, a].map(to));
}
function ro() {
  let e = [
      [0, 0.62],
      [0.2, 0.5],
      [0.46, 0.46],
      [0.44, -0.08],
      [0.26, -0.46],
      [0, -0.74],
      [-0.26, -0.46],
      [-0.44, -0.08],
      [-0.46, 0.46],
      [-0.2, 0.5],
    ],
    t = (t) => e.map(([e, n]) => [e * t, (n + 0.04) * t - 0.04]),
    n = [],
    r = new _e(),
    i = (e, t, i, a = 0) => {
      (e = to(e)).translate(0, 0, a);
      let o = e.attributes.position.count,
        s = new Float32Array(o * 3),
        c = new Float32Array(o).fill(i);
      r.set(t);
      for (let e = 0; e < o; e++) s.set([r.r, r.g, r.b], e * 3);
      (e.setAttribute(`color`, new ot(s, 3)), e.setAttribute(`glow`, new ot(c, 1)), n.push(e));
    };
  (i(eo(t(0.9), 0.07, 0.02), 2049480, 0.28),
    i(
      ((e, n, r, i) => {
        let a = new me(t(e).map((e) => new ue(...e)));
        a.holes.push(
          new ve(
            t(n)
              .map((e) => new ue(...e))
              .reverse(),
          ),
        );
        let o = new Ct(a, {
          depth: r,
          bevelEnabled: !0,
          bevelSize: i,
          bevelThickness: i,
          bevelSegments: 1,
        });
        return (o.translate(0, 0, -0.06), o);
      })(1, 0.86, 0.12, 0.025),
      0xe8a02c,
      0.45,
    ),
    i(eo(t(0.6), 0.02, 0.012), 0xd9d2c0, 0.08, 0.052),
    i(new xe(0.15, 0.19, 0.09, 10).rotateX(Math.PI / 2), 0xf0b03a, 1, 0.1),
    i(new dt(0.1).scale(1, 1, 0.6), 0xfff0b0, 2.2, 0.16));
  for (let e = 0; e < 8; e++) {
    let t = (e / 8) * 6.2832,
      n = e % 2 ? 0.27 : 0.33;
    i(new Sn(0.045, 0.16, 4).scale(1, 1, 0.45).translate(0, n, 0).rotateZ(t), 0xffc94a, 1.1, 0.075);
  }
  return (
    i(eo(t(0.82), 0.02, 0.01), 7028514, 0.05, -0.05),
    i(new vt(0.5, 0.07, 0.05), 3941398, 0, -0.085),
    i(new vt(0.07, 0.3, 0.05), 0xf0b03a, 0.6, -0.095),
    sn(n)
  );
}
function io() {
  let e = new c({ roughness: 0.38, metalness: 0.25 });
  e.name = `vfx kastskjold`;
  let t = y(`color`, `vec3`),
    n = y(`glow`, `float`),
    i = ie(r).toConst(),
    a = ie(Tn.pos.sub(tr)).toConst(),
    o = _t(ln(i, a), 0, 1).oneMinus().pow(2).toConst();
  return (
    (e.colorNode = t),
    (e.emissiveNode = t
      .mul(t)
      .mul(n.mul(1.5))
      .add(S(1.7, 0.75, 0.1).mul(o.mul(n.mul(0.6).add(0.15))))),
    e
  );
}
function ao() {
  let e = new c({ roughness: 0.32, metalness: 0.15 });
  e.name = `vfx gull`;
  let t = u.toConst(),
    n = ie(r).toConst(),
    i = ie(Tn.pos.sub(tr)).toConst(),
    a = _t(ln(n, i), 0, 1).oneMinus().pow(1.7).toConst(),
    o = wr.noise.sample(pt(t.x.add(t.z.mul(0.5)), t.y).mul(0.7)).toConst(),
    s = x(-0.55, 0.95, t.y).toConst();
  return (
    (e.colorNode = ye(S(0.5, 0.12, 0.006), S(0.95, 0.5, 0.07), s.mul(0.6).add(o.r.mul(0.4)))),
    (e.emissiveNode = ye(S(0.34, 0.075, 0.002), S(0.8, 0.34, 0.03), s.mul(0.55).add(o.r.mul(0.45)))
      .add(S(3.2, 1.7, 0.35).mul(a))
      .add(S(1.6, 0.8, 0.14).mul(x(0.86, 0.99, o.b)))),
    e
  );
}
var oo = class {
    constructor(e, t, n, r) {
      ((this.n = 0),
        (this.all = Array.from({ length: t }, () => {
          let t = new yn(n, r);
          return (
            (t.name = `vfx ` + e),
            (t.visible = !1),
            (t.castShadow = !0),
            (t.frustumCulled = !1),
            t
          );
        })));
    }
    begin() {
      this.n = 0;
    }
    draw(e, t, n) {
      let r = this.all[this.n];
      r &&
        (this.n++,
        r.position.copy(e),
        r.quaternion.copy(t),
        r.scale.setScalar(Math.max(0.001, n)),
        (r.visible = !0));
    }
    finish() {
      for (let e = this.n; e < this.all.length; e++) this.all[e].visible = !1;
    }
  },
  so = class {
    constructor(e, n, r, i, o) {
      let s = r.clone();
      ((this.a = new a(new Float32Array(n * 2), 2)), this.a.setUsage(wt), s.setAttribute(`ia`, this.a));
      let c = (this.mesh = new Se(s, i, n));
      (c.instanceMatrix.setUsage(wt),
        (c.name = `vfx ` + e),
        (c.frustumCulled = !1),
        (c.renderOrder = o),
        (c.visible = !1),
        (c.matrixAutoUpdate = !1),
        (this.cap = n),
        (this.n = 0),
        (this._m = new Et()),
        (this._s = new t()));
      for (let e = 0; e < n; e++) c.setMatrixAt(e, this._m.makeScale(0, 0, 0));
    }
    begin() {
      this.n = 0;
    }
    draw(e, t, n, r = 1, i = 1, a = 1, o = 1) {
      if (this.n >= this.cap) return;
      let s = this.n++;
      (this.mesh.setMatrixAt(s, this._m.compose(e, t, this._s.set(n, n * a, n * o))),
        this.a.setXY(s, r, i));
    }
    finish() {
      let e = this.n > 0;
      if (e || this.mesh.visible) {
        for (let e = this.n; e < this.cap; e++) this.mesh.setMatrixAt(e, this._m.makeScale(0, 0, 0));
        ((this.mesh.instanceMatrix.needsUpdate = !0), (this.a.needsUpdate = !0));
      }
      this.mesh.visible = e;
    }
  },
  co = null,
  lo = (e) => new oo(`lyshammer`, e, (oo.h ??= no()), (co ??= ao())),
  uo = (e) => new oo(`kastskjold`, e, (oo.s ??= ro()), (oo.sm ??= io()));
function fo() {
  let e = new pe(1, 5);
  (e.deleteAttribute(`uv`), e.deleteAttribute(`normal`), (e = mn(e, 1e-4)));
  let n = e.attributes.position,
    r = new t(),
    i = [],
    a = 11,
    o = () => (a = (a * 9301 + 49297) % 233280) / 233280;
  for (let e = 0; e < 26; e++) i.push(new t(o() - 0.5, o() - 0.5, o() - 0.5).normalize());
  let s = new Float32Array(n.count);
  for (let e = 0; e < n.count; e++) {
    r.fromBufferAttribute(n, e).normalize();
    let t = 9,
      a = 9,
      o = 0;
    i.forEach((e, n) => {
      let i = r.distanceTo(e);
      i < t ? ((a = t), (t = i), (o = n)) : i < a && (a = i);
    });
    let c = Math.min(1, (a - t) * 5),
      l = 0.86 + ((o * 37) % 10) * 0.03 - (1 - c) * 0.14;
    ((s[e] = 1 - Math.min(1, (a - t) * 4.5)), n.setXYZ(e, r.x * l, r.y * l, r.z * l));
  }
  return (e.setAttribute(`heat`, new ot(s, 1)), (e = e.toNonIndexed()).computeVertexNormals(), e);
}
var po = class e {
  constructor(t) {
    if (((e.geo ??= fo()), !e.mat)) {
      let t = (e.mat = new c({ roughness: 0.9 }));
      t.name = `vfx meteor`;
      let n = y(`heat`, `float`),
        r = wr.noise.sample(u.xy.add(u.z).mul(0.6));
      t.colorNode = ye(S(0.035, 0.02, 0.016), S(0.13, 0.07, 0.045), r.r);
      let i = n.add(r.g.sub(0.5).mul(0.35)).toConst();
      t.emissiveNode = ye(S(2.2, 0.2, 0.01), S(9, 3.6, 0.5), x(0.8, 1.05, i))
        .mul(x(0.62, 0.84, i))
        .mul(rt(ar.mul(14)).mul(0.12).add(1));
    }
    this.all = Array.from({ length: t }, () => {
      let t = new yn(e.geo, e.mat);
      return ((t.name = `vfx meteor`), (t.castShadow = !0), (t.visible = !1), (t.frustumCulled = !1), t);
    });
  }
  take() {
    let e = this.all.find((e) => !e.visible) ?? this.all[0];
    return ((e.visible = !0), e);
  }
};
function mo() {
  let e = [],
    n = new _e(),
    r = new t(),
    i = 5,
    a = () => (i = (i * 9301 + 49297) % 233280) / 233280,
    o = (t, r, i = 0, o = 1.12, s = 0.62) => {
      t = t.index ? t.toNonIndexed() : t;
      for (let e in t.attributes) e !== `position` && t.deleteAttribute(e);
      (t.computeVertexNormals(), t.computeBoundingBox());
      let { min: c, max: l } = t.boundingBox,
        u = t.attributes.position.count,
        d = new Float32Array(u * 3),
        f = new Float32Array(u);
      for (let e = 0; e < u; e += 3) {
        let u = i ? 1 : 0.86 + a() * 0.28;
        for (let a = e; a < e + 3; a++) {
          n.set(r);
          let e = (t.attributes.position.getY(a) - c.y) / Math.max(0.001, l.y - c.y),
            p = (s + (o - s) * e) * u;
          ((d[a * 3] = n.r * p), (d[a * 3 + 1] = n.g * p), (d[a * 3 + 2] = n.b * p), (f[a] = i));
        }
      }
      (t.setAttribute(`color`, new ot(d, 3)), t.setAttribute(`glow`, new ot(f, 1)), e.push(t));
    },
    s = (e, t, n) => {
      let i = e.attributes.position;
      for (let e = 0; e < i.count; e++) {
        r.fromBufferAttribute(i, e);
        let a = (e) => {
          let t =
            Math.sin(
              Math.round(r.x * 90) * 12.9 +
                Math.round(r.y * 90) * 78.2 +
                Math.round(r.z * 90) * 37.7 +
                e * 9.1 +
                n,
            ) * 43758.5;
          return (t - Math.floor(t) - 0.5) * 2;
        };
        i.setXYZ(e, r.x + a(1) * t, r.y + a(2) * t, r.z + a(3) * t);
      }
      return e;
    },
    c = (e, t, n, r, i, a = 0) =>
      s(new xe(e, t, n, 7, 3), 0.018, i)
        .rotateY(i)
        .scale(1, 1, 0.86)
        .rotateZ(a)
        .translate(0, r, 0),
    l = (e, t, n, r, i, a, o = 0) => new vt(e, t, n).rotateZ(o).translate(r, i, a),
    u = 9144208,
    d = 7301750,
    p = 2893616,
    m = 4930099;
  (o(c(0.33, 0.4, 0.26, 0.1, 0.2), d),
    o(c(0.28, 0.31, 0.56, 0.5, 0.9, 0.02), u),
    o(c(0.25, 0.25, 0.05, 0.8, 0.4), p),
    o(c(0.31, 0.29, 0.66, 1.15, 1.7, -0.025), u, 0, 1.2),
    o(c(0.2, 0.3, 0.2, 1.57, 2.6, 0.12), d, 0, 1.25, 0.8),
    o(s(new f(0.17, 0), 0.02, 4).rotateX(0.5).translate(-0.06, 1.72, 0), u, 0, 1.3, 0.8));
  for (let e of [1, -1]) {
    let t = (t, ...n) => o(e < 0 ? t.rotateY(Math.PI) : t, ...n);
    (t(new Ce(0.15, 14, 9).scale(1.12, 0.78, 0.5).translate(0, 1.18, 0.25), 0xffffff, 1),
      t(new Ce(0.075, 8, 6).scale(0.42, 1.25, 0.5).translate(0, 1.18, 0.308), 460040, 0.001, 1, 1),
      t(
        eo(
          [
            [-0.29, -0.015],
            [-0.15, 0.115],
            [0, 0.15],
            [0.15, 0.115],
            [0.29, -0.015],
            [0.27, 0.12],
            [0.13, 0.235],
            [0, 0.265],
            [-0.13, 0.235],
            [-0.27, 0.12],
          ],
          0.14,
          0.012,
        ).translate(0, 1.17, 0.2),
        u,
        0,
        1.3,
        0.85,
      ),
      t(
        eo(
          [
            [-0.29, -0.01],
            [-0.14, -0.095],
            [0, -0.12],
            [0.14, -0.095],
            [0.29, -0.01],
            [0.2, -0.13],
            [0, -0.2],
            [-0.2, -0.13],
          ],
          0.13,
          0.012,
        ).translate(0, 1.17, 0.2),
        d,
        0,
        1,
        0.7,
      ));
    for (let [e, n, r, i] of [
      [0, 0.5, 0.36, 0],
      [0.065, 0.585, 0.19, 0.75],
      [-0.065, 0.585, 0.19, -0.75],
      [0.055, 0.42, 0.15, -0.8],
      [-0.055, 0.42, 0.15, 0.8],
    ])
      t(l(0.036, r, 0.05, e, n, 0.25, i), 0xffffff, 0.75);
    (t(l(0.02, 0.24, 0.05, 0.07, 0.93, 0.235, 0.35), p),
      t(l(0.016, 0.16, 0.05, -0.16, 1.4, 0.2, -0.5), p));
  }
  for (let e of [-1, 1]) {
    let t = new Sn(0.105, 1.22, 8, 8),
      n = t.attributes.position;
    for (let t = 0; t < n.count; t++) {
      let r = n.getY(t) / 1.22 + 0.5;
      n.setX(t, n.getX(t) + e * (0.17 * Math.sin(r * 2.5) - 0.1 * r * r));
    }
    (o(t.translate(e * 0.38, 0.58, 0.02), 0xe6d3a4, 0, 1.15, 0.6),
      o(new xe(0.125, 0.135, 0.1, 8).rotateZ(-e * 0.32).translate(e * 0.455, 0.2, 0.02), m, 0, 1.4, 0.9),
      o(l(0.24, 0.07, 0.1, e * 0.32, 0.2, 0.02), m, 0, 1.3, 0.9));
  }
  for (let [e, t, n, r] of [
    [0.2, 0.25, 0.2, 0.09],
    [-0.24, 0.24, 0.14, 0.11],
    [0.05, 0.24, -0.27, 0.12],
    [-0.19, 0.83, 0.12, 0.07],
    [0.2, 0.82, -0.12, 0.08],
    [0.12, 1.68, 0.05, 0.1],
  ])
    o(new pe(r, 1).scale(1.2, 0.42, 1).translate(e, t, n), 6257970, 0, 1.3, 0.6);
  for (let e = 0; e < 8; e++) {
    let t = (e / 8) * 6.283 + 0.3;
    o(
      s(new oe(0.09 + (e % 3) * 0.028), 0.012, e)
        .scale(1, 0.72, 1)
        .translate(Math.cos(t) * 0.43, 0.02, Math.sin(t) * 0.38),
      e % 2 ? d : 9271913,
    );
  }
  return sn(e);
}
var ho = class e {
    constructor(t) {
      if (((e.geo ??= mo()), !e.mat)) {
        let t = (e.mat = new c({ roughness: 0.78, vertexColors: !1 }));
        t.name = `vfx totem`;
        let n = y(`color`, `vec3`),
          r = y(`glow`, `float`),
          i = wr.noise.sample(pt(u.x.add(u.z).mul(1.5), u.y.mul(1.2))),
          a = new _e(0.05, 1, 0.8),
          o = fn(a.clone()).onObjectUpdate(({ object: e }, t) => {
            t.value.copy(e?.userData.tint ?? a);
          });
        ((t.colorNode = n.mul(i.r.mul(0.55).add(0.68)).mul(x(0.55, 1, i.b).mul(0.35).oneMinus())),
          (t.maskNode = fn(1)
            .onObjectUpdate(({ object: e }) => e?.userData.share ?? 1)
            .add(0.02)
            .greaterThan(mt(be(p.xy).add(Tn.phase)))),
          (t.maskShadowNode = it(!0)),
          (t.emissiveNode = ye(o, S(1), x(0.8, 1, r).mul(0.12))
            .mul(2.6)
            .mul(r)
            .mul(rt(ar.mul(3.2)).mul(0.22).add(1))));
      }
      this.all = Array.from({ length: t }, () => {
        let t = new yn(e.geo, e.mat);
        return (
          (t.name = `vfx totem`),
          (t.userData.tint = new _e(0.05, 1, 0.8)),
          (t.castShadow = t.receiveShadow = !0),
          (t.visible = !1),
          (t.frustumCulled = !1),
          t
        );
      });
    }
    take(e = 2945200) {
      let t = this.all.find((e) => !e.visible) ?? this.all[0];
      return ((t.visible = !0), (t.userData.share = 1), t.userData.tint.set(e), t);
    }
  },
  go = (e = 0, n = 0, r = 0) => new t(e, n, r),
  _o = (e, t, n, r) => {
    let i = [];
    for (let a = 0; a < e.length; a++) {
      let o = e[a],
        s = e[(a + 1) % e.length],
        c = o[0] * t + o[1] * n - r,
        l = s[0] * t + s[1] * n - r;
      if ((c <= 0 && i.push(o), c * l < 0)) {
        let e = c / (c - l);
        i.push([o[0] + (s[0] - o[0]) * e, o[1] + (s[1] - o[1]) * e]);
      }
    }
    return i;
  },
  vo = (e, t, n, r) => e.flatMap((e) => [_o(e, t, n, r), _o(e, -t, -n, -r)]).filter((e) => e.length > 2),
  yo = (e) => e.reduce((t, n) => [t[0] + n[0] / e.length, t[1] + n[1] / e.length], [0, 0]);
function bo(e, t) {
  let n = e.map((n, r) => {
    let i = e[(r + 1) % e.length],
      a = i[0] - n[0],
      o = i[1] - n[1],
      s = Math.hypot(a, o) || 1;
    return { x: n[0] - (o / s) * t, y: n[1] + (a / s) * t, dx: a / s, dy: o / s };
  });
  return n.map((e, t) => {
    let r = n[(t + n.length - 1) % n.length],
      i = r.dx * e.dy - r.dy * e.dx;
    if (Math.abs(i) < 1e-4) return [e.x, e.y];
    let a = ((e.x - r.x) * e.dy - (e.y - r.y) * e.dx) / i;
    return [r.x + r.dx * a, r.y + r.dy * a];
  });
}
function xo({ outline: e, cuts: t, bend: n, depth: r, gap: i = 0.016, bevel: a = 0.03, seed: o = 1 }) {
  let s = o * 7919,
    c = () => (s = (s * 9301 + 49297) % 233280) / 233280,
    l = [],
    u = [],
    d = [],
    f = go(),
    p = go(),
    m = go(),
    h = (e, t, n, r, i, a) => {
      if ((f.subVectors(t, e), p.subVectors(n, e), m.crossVectors(f, p), m.lengthSq() < 1e-12)) return;
      m.normalize();
      let o = m.dot(r) < 0 ? [e, n, t] : [e, t, n],
        s = m.dot(r) < 0 ? [i[0], i[2], i[1]] : i;
      (m.dot(r) < 0 && m.negate(),
        o.forEach((e, t) => {
          (l.push(e.x, e.y, e.z), u.push(m.x, m.y, m.z), d.push(s[t], a));
        }));
    },
    g = (e, t, r, i, a) => {
      let o = yo(e),
        s = bo(e, i),
        c = e.map((e) => n(e[0], e[1], t)),
        l = e.map((e) => n(e[0], e[1], r(e) - i)),
        u = s.map((e) => n(e[0], e[1], r(e))),
        d = n(o[0], o[1], r(o)),
        f = d
          .clone()
          .sub(n(o[0], o[1], 0))
          .normalize();
      for (let t = 0; t < e.length; t++) {
        let s = (t + 1) % e.length,
          p = l[t]
            .clone()
            .add(l[s])
            .multiplyScalar(0.5)
            .sub(n(o[0], o[1], r(o) - i))
            .normalize(),
          m = p.clone().add(f);
        (h(c[t], c[s], l[s], p, [1, 1, a], 0),
          h(c[t], l[s], l[t], p, [1, a, a], 0),
          h(l[t], l[s], u[s], m, [a, a, a], 1),
          h(l[t], u[s], u[t], m, [a, a, a], 1),
          h(u[t], u[s], d, f, [a, a, a], 0));
      }
    },
    _ = [e];
  for (let [e, n, r, i] of t)
    _ = i === void 0 ? vo(_, e, n, r) : _.flatMap((t) => (i(yo(t)) ? vo([t], e, n, r) : [t]));
  g(bo(e, -0.006), 0, () => r * 0.24, 0.004, 1);
  for (let e of _) {
    let t = bo(e, i),
      n = r * (0.82 + c() * 0.36),
      o = (c() - 0.5) * 0.1,
      s = (c() - 0.5) * 0.1,
      l = yo(t);
    g(t, r * 0.1, (e) => n + (e[0] - l[0]) * o + (e[1] - l[1]) * s, a, 0);
  }
  let v = new xn();
  return (
    v.setAttribute(`position`, new ae(l, 3)),
    v.setAttribute(`normal`, new ae(u, 3)),
    v.setAttribute(`heat`, new ae(d, 2)),
    v
  );
}
var So = () =>
    xo({
      seed: 3,
      depth: 0.17,
      bevel: 0.026,
      bend: (e, t, n) => {
        let r = e * 2.16,
          i = (0.5 + n) * (1 + t * 0.12);
        return go(Math.sin(r) * i, t, Math.cos(r) * i);
      },
      outline: [
        [-0.5, -0.3],
        [-0.36, -0.46],
        [0.02, -0.5],
        [0.3, -0.42],
        [0.5, -0.34],
        [0.5, 0.36],
        [0.34, 0.46],
        [0, 0.5],
        [-0.34, 0.44],
        [-0.5, 0.3],
      ],
      cuts: [
        [1, -0.1, -0.17],
        [1, 0.12, 0.18],
        [0.25, 1, 0.12, (e) => Math.abs(e[0]) < 0.17],
        [-0.3, 1, -0.02, (e) => e[0] < -0.17],
        [0.4, 1, 0, (e) => e[0] > 0.18],
      ],
    }),
  Co = () =>
    xo({
      seed: 5,
      depth: 0.15,
      bend: (e, t, n) => go(e, t, n - (e * e + t * t * 0.6) * 0.32),
      outline: [
        [-0.46, -0.28],
        [-0.2, -0.5],
        [0.24, -0.48],
        [0.5, -0.2],
        [0.47, 0.3],
        [0.22, 0.5],
        [-0.3, 0.46],
        [-0.5, 0.16],
      ],
      cuts: [
        [1, 0.35, 0.04],
        [-0.3, 1, 0.06, (e) => e[0] < 0.04],
        [0.45, 1, -0.02, (e) => e[0] > 0.04],
      ],
    }),
  wo = () =>
    xo({
      seed: 9,
      depth: 0.17,
      bend: (e, t, n) => go(e, t, n + 0.1 - (e * e + t * t) * 0.78),
      outline: [
        [-0.42, -0.36],
        [-0.12, -0.52],
        [0.26, -0.46],
        [0.5, -0.14],
        [0.44, 0.3],
        [0.12, 0.5],
        [-0.3, 0.44],
        [-0.52, 0.08],
      ],
      cuts: [
        [0.15, 1, 0.14],
        [0.15, 1, -0.2],
        [1, 0.2, 0.03, (e) => e[1] < 0.14 && e[1] > -0.2],
        [1, -0.25, -0.05, (e) => e[1] > 0.14],
      ],
    });
function To() {
  let e = new c({ roughness: 0.86, metalness: 0 });
  e.name = `vfx steinplate`;
  let t = y(`heat`, `vec2`),
    n = y(`ia`, `vec2`),
    r = hn(`vec2`, `vspG`);
  e.positionNode = fe(() => (r.assign(n), u))();
  let i = u,
    a = wr.noise.sample(pt(i.x.add(i.z.mul(0.8)), i.y.add(i.z.mul(0.3))).mul(0.8)),
    o = wr.noise.sample(pt(i.x.sub(i.z), i.y).mul(2.3));
  e.colorNode = ye(
    S(0.06, 0.05, 0.046),
    S(0.25, 0.205, 0.17),
    a.r.mul(0.75).add(o.r.mul(0.35)).sub(0.05).clamp(0, 1),
  ).mul(t.y.mul(0.75).add(1));
  let s = t.x.mul(t.x),
    l = x(0.74, 0.93, a.b).mul(0.3);
  return (
    (e.emissiveNode = ye(S(2.2, 0.24, 0.008), S(7, 1.9, 0.16), x(0.35, 1, s.mul(o.g.mul(0.7).add(0.55))))
      .mul(ft(s, l))
      .mul(r.y)
      .add(S(3.4, 0.95, 0.1).mul(r.x))),
    e
  );
}
var Eo = null,
  es = {},
  ts = [`skall`, `plate`, `skulder`],
  ns = new Et(),
  rs = go(),
  is = new Tt(),
  as = new Tt(),
  os = go(),
  ss = new n(),
  cs = class {
    constructor(e) {
      ((Eo ??= To()), (es.skall ??= So()), (es.plate ??= Co()), (es.skulder ??= wo()), (this.sets = {}));
      for (let t of ts) {
        let n = (this.sets[t] = new so(`steinplate ` + t, e, es[t], Eo, 0));
        n.mesh.castShadow = n.mesh.receiveShadow = !0;
      }
      this.meshes = ts.map((e) => this.sets[e].mesh);
    }
    begin() {
      for (let e of ts) this.sets[e].begin();
    }
    finish() {
      for (let e of ts) this.sets[e].finish();
    }
    where(e, t, n) {
      (t.copy(e.at).applyMatrix4(e.bone.matrixWorld),
        n.copy(e.out).transformDirection(e.bone.matrixWorld));
    }
    draw(
      e,
      { from: t = null, u: n = 1, lift: r = 0, k: i = 1, hot: a = 0, glow: o = 1, tumble: s = 0 } = {},
    ) {
      let c = this.sets[e.kind],
        l = c.n;
      l >= c.cap ||
        (c.n++,
        rs.copy(e.pos).addScaledVector(e.out, r).applyMatrix4(e.bone.matrixWorld),
        is.setFromRotationMatrix(e.bone.matrixWorld).multiply(e.quat),
        t &&
          n < 1 &&
          (rs.lerpVectors(t, rs, n),
          is.multiply(as.setFromEuler(ss.set(s * (1 - n), s * 0.7 * (1 - n), 0)))),
        c.mesh.setMatrixAt(l, ns.compose(rs, is, os.copy(e.scale).multiplyScalar(i))),
        c.a.setXY(l, a, o));
    }
  },
  ls = (e, t) =>
    e.length ? e.sort((e, t) => e - t)[Math.min(e.length - 1, Math.floor(e.length * t))] : 0;
function us(e) {
  let t = new Map((e?.bones ?? []).map((e) => [e.name, e])),
    n = new Map(),
    r = new Map(),
    i = new Map();
  if (!t.size) return null;
  for (let t of e.parts ?? []) {
    if (!t.isSkinnedMesh) continue;
    let { position: e, skinIndex: a, skinWeight: o } = t.geometry.attributes,
      s = t.skeleton;
    s.bones.forEach((e, t) => {
      r.has(e.name) ||
        (r.set(e.name, s.boneInverses[t]),
        n.set(e.name, go().setFromMatrixPosition(ns.copy(s.boneInverses[t]).invert())));
    });
    let c = Array(e.count),
      l = Array(e.count),
      u = (e, t) => {
        let n = i.get(e);
        (n || i.set(e, (n = [])), n.push(t));
      };
    for (let t = 0; t < e.count; t++) {
      let n = 0;
      for (let e = 1; e < 4; e++) o.getComponent(t, e) > o.getComponent(t, n) && (n = e);
      u((c[t] = s.bones[a.getComponent(t, n)].name), (l[t] = go().fromBufferAttribute(e, t)));
    }
    let d = t.geometry.index,
      f = d ? d.count : e.count;
    for (let e = 0; e < f; e++) {
      let t = d ? d.getX(e) : e,
        n = e % 3 == 2 ? e - 2 : e + 1,
        r = d ? d.getX(n) : n,
        i = l[t].distanceTo(l[r]);
      if (i > 0.05)
        for (let e = Math.min(12, Math.ceil(i / 0.03)), n = 1; n < e; n++)
          u(c[n * 2 < e ? t : r], l[t].clone().lerp(l[r], n / e));
    }
  }
  let a = [],
    o = e.height / 2.3,
    s = go(),
    c = go(),
    l = go(),
    u = go(),
    d = (e) => {
      let t = [];
      for (let [n, r] of i) e.test(n) && t.push(...r);
      return t;
    },
    f = (e, n, i, o) => {
      let u = r.get(e),
        d = new Tt()
          .setFromRotationMatrix(ns.makeBasis(s, c, l))
          .premultiply(new Tt().setFromRotationMatrix(u)),
        f = l.clone().transformDirection(u),
        p = i.clone().applyMatrix4(u);
      a.push({
        bone: t.get(e),
        kind: n,
        pos: p,
        quat: d,
        scale: o,
        out: f,
        at: n === `skall` ? p.clone().addScaledVector(f, o.z * 0.55) : p.clone(),
      });
    },
    p = (e, r, i, a, p, m = RegExp(`^${e}$`)) => {
      let h = n.get(e),
        g = n.get(r);
      if (!h || !g || !t.has(e)) return;
      c.subVectors(h, g);
      let _ = c.length();
      (c.divideScalar(_),
        l
          .set(...p)
          .addScaledVector(c, -c.dot(l.set(...p)))
          .normalize(),
        s.crossVectors(c, l));
      let v = h.clone().lerp(g, i),
        y = _ * a,
        ee = [],
        b = [];
      for (let e of d(m)) {
        if ((u.subVectors(e, v), Math.abs(u.dot(c)) > y * 0.5)) continue;
        let t = u.dot(l);
        (t > 0 && ee.push(t), b.push(Math.abs(u.dot(s))));
      }
      let te = ls(ee, 0.97) || 0.09 * o,
        ne = ls(b, 0.97) || te;
      f(e, `skall`, v, go(Math.max(ne, te * 0.8) * 2.1, y, Math.max(te, ne * 0.8) * 2.1));
    },
    m = (e, n, i, a, p, m, { kind: h = `plate`, q: g = 0.95, sink: _ = 0.012, roll: v = 0 } = {}) => {
      if (!t.has(e) || !r.has(e)) return;
      (l.set(...i).normalize(),
        c.set(0, 1, 0).addScaledVector(l, -l.y).normalize(),
        v && c.applyAxisAngle(l, v),
        s.crossVectors(c, l));
      let y = [],
        ee = [];
      for (let e of d(m)) {
        u.subVectors(e, n);
        let t = u.dot(l);
        if (t <= 0) continue;
        let r = Math.hypot(u.dot(s) / a, u.dot(c) / p);
        r < 0.2 ? y.push(t) : r > 0.36 && r < 0.5 && ee.push(t);
      }
      let b = ls(y, g) || 0.12 * o,
        te = Math.max(0, b - (ls(ee, 0.7) || b)),
        ne = h === `skulder` ? 0.78 : 0.27;
      f(
        e,
        h,
        n.clone().addScaledVector(l, b - _ * o),
        go(a, p, Math.min(h === `skulder` ? 0.55 * o : 0.34 * o, Math.max(0.24 * o, te / (ne * 0.18)))),
      );
    },
    h = n.get(`spine_03`);
  n.get(`spine_02`);
  let g = n.get(`neck_01`) ?? n.get(`head`);
  if (!h || !g) return null;
  let _ = [
    [`l`, Math.sign(n.get(`upperarm_l`)?.x ?? 1) || 1],
    [`r`, Math.sign(n.get(`upperarm_r`)?.x ?? -1) || -1],
  ];
  for (let [e, t] of _) p(`calf_` + e, `foot_` + e, 0.42, 0.72, [t * 0.3, 0, 1]);
  for (let [e, i] of _) {
    let a = n.get(`upperarm_` + e),
      s = t.has(`pauldron_` + e) && r.has(`pauldron_` + e) ? `pauldron_` + e : `upperarm_` + e;
    a &&
      m(
        s,
        a.clone(),
        [i * 0.9, 0.42, 0],
        0.4 * o,
        0.4 * o,
        RegExp(`^(pauldron|upperarm|clavicle)_${e}$`),
        { kind: `skulder`, q: 0.9, sink: 0.05, roll: i > 0 ? 0 : Math.PI },
      );
  }
  for (let [e, t] of _) p(`lowerarm_` + e, `hand_` + e, 0.52, 0.7, [t, 0.35, 0.1]);
  return a;
}
var ds = null,
  fs = null;
function ps() {
  let e = Tr(`etterbilde`);
  e.side = 0;
  let t = fn(new ht()).onObjectUpdate(({ object: e }) => e.userData.echo);
  return (
    (e.fragmentNode = fe(() => {
      let e = _t(se.dot(he), 0, 1).toConst().oneMinus().pow(1.5).toConst(),
        n = tr,
        r = wr.noise.sample(pt(n.x.add(n.z).mul(0.16).sub(t.x.mul(0.35)), n.y.mul(1.15))).r.toConst(),
        i = x(0, 0.16, r.add(0.42).sub(t.x.mul(1.15))).toConst(),
        a = e.mul(0.8).add(0.13).mul(i).mul(t.x.oneMinus().pow(0.7)).mul(t.y).toConst(),
        o = x(0.16, 0, r.add(0.42).sub(t.x.mul(1.15)).sub(0.1).abs())
          .mul(0.6)
          .toConst(),
        s = fr(t.z, 0)
          .mul(0.55)
          .add(fr(t.z, 1).mul(e.mul(0.9).add(0.25)))
          .add(fr(t.z, 2).mul(e.pow(3).mul(0.6).add(o.mul(0.5))));
      return vn(s.mul(a), a.mul(0.7));
    })()),
    e
  );
}
var ms = class {
    constructor(e, n, r) {
      ((this.sets = new Map()),
        (this.scene = e),
        (ds ??= ps()),
        fs ||
          ((fs = new ce({ transparent: !0, depthWrite: !0 })),
          (fs.colorWrite = !1),
          (fs.name = `vfx etterbilde dybde`)));
      for (let i of e.children.filter((e) => e.name === n)) {
        let n = i.children.filter((e) => e.isSkinnedMesh && e.castShadow);
        n.length &&
          this.sets.set(
            i,
            Array.from({ length: r }, (r, i) => {
              let a = new ht(1, 0, w.wind, 0);
              return {
                on: !1,
                t: 0,
                life: 1,
                k: 1,
                value: a,
                p: new t(),
                v: new t(),
                meshes: n.flatMap((t) => {
                  let n = t.skeleton.bones.map(() => {
                      let e = new tn();
                      return ((e.matrixAutoUpdate = e.matrixWorldAutoUpdate = !1), e);
                    }),
                    r = new o(n, t.skeleton.boneInverses);
                  return [fs, ds].map((n, o) => {
                    let s = new et(t.geometry, n);
                    return (
                      (s.bindMode = `detached`),
                      s.bind(r, new Et()),
                      (s.name = `vfx etterbilde`),
                      (s.userData.echo = a),
                      (s.userData.src = t),
                      (s.frustumCulled = !1),
                      (s.renderOrder = 30 + i * 2 + o),
                      (s.matrixAutoUpdate = s.matrixWorldAutoUpdate = !1),
                      (s.visible = !1),
                      e.add(s),
                      s
                    );
                  });
                }),
              };
            }),
          );
      }
    }
    put(e, { life: t = 0.4, k: n = 1, vx: r = 0, vz: i = 0, ramp: a = w.wind } = {}) {
      let o = this.sets.get(e?.root);
      if (!o) return;
      let s = o.find((e) => !e.on) ?? o.reduce((e, t) => (e.t / e.life > t.t / t.life ? e : t));
      ((s.on = !0),
        (s.t = 0),
        (s.life = t),
        (s.value.z = a),
        (s.k = n),
        s.p.set(0, 0, 0),
        s.v.set(r, 0, i));
      for (let e of s.meshes)
        (e.userData.src.skeleton.bones.forEach((t, n) =>
          e.skeleton.bones[n].matrixWorld.copy(t.matrixWorld),
        ),
          (e.visible = !0));
    }
    update(e) {
      for (let t of this.sets.values())
        for (let n of t) {
          if (!n.on) continue;
          if (((n.t += e), n.t >= n.life)) {
            n.on = !1;
            for (let e of n.meshes) e.visible = !1;
            continue;
          }
          let t = Math.exp(-n.t * 5);
          (n.p.addScaledVector(n.v, e * t), (n.value.x = n.t / n.life), (n.value.y = n.k));
          for (let e of n.meshes) e.matrixWorld.makeTranslation(n.p.x, 0, n.p.z);
        }
    }
    dispose() {
      for (let e of this.sets.values())
        for (let t of e) for (let e of t.meshes) (this.scene.remove(e), e.skeleton.dispose());
      this.sets.clear();
    }
  },
  hs = 0.12,
  gs = 0.8,
  _s = null,
  vs = null,
  ys = (e) => at.mul(vn(re.mul(en(1).sub(en(e).div(re.length()))), 1));
function bs() {
  let e = Tr(`hud dybde`);
  return (
    (e.side = 0),
    (e.colorWrite = !1),
    (e.depthWrite = !0),
    (e.vertexNode = ys(0.03)),
    (e.fragmentNode = vn(0)),
    e
  );
}
function xs() {
  let e = Tr(`hud`);
  e.side = 0;
  let t = fn(new ht()).onObjectUpdate(({ object: e }) => e.userData.skin.e),
    n = fn(new ht()).onObjectUpdate(({ object: e }) => e.userData.skin.w),
    r = fn(new ht()).onObjectUpdate(({ object: e }) => e.userData.head);
  return (
    (e.vertexNode = ys(0.031)),
    (e.depthFunc = 3),
    (e.fragmentNode = fe(() => {
      let e = _t(se.dot(he), 0, 1).toConst(),
        i = re.z
          .negate()
          .mul(2)
          .div(at.element(1).y.mul(ne.y))
          .mul(30)
          .sqrt()
          .clamp(0.12, 0.7)
          .toConst(),
        a = x(0, i, e).pow(1.5).toConst(),
        o = x(0.8, 1.2, le.sub(r.xyz).length().mul(r.w).add(r.w.lessThan(0.001).select(2, 0))).toConst(),
        s = x(0.42, 0.82, e).oneMinus().toConst(),
        c = wn(
          e
            .oneMinus()
            .pow(ye(2.2, 1.3, i.div(0.7)))
            .mul(a)
            .mul(s)
            .mul(ye(0.45, 1, o))
            .mul(n.x)
            .mul(t.y),
          gs,
        ).toConst(),
        l = wn(n.y.mul(t.z), 1)
          .mul(hs)
          .mul(ye(0.12, 1, o))
          .mul(c.oneMinus())
          .toConst(),
        u = fr(t.x, 1).toConst(),
        d = u.div(ft(ft(u.r, u.g), ft(u.b, 0.001))).toConst(),
        f = rn().toConst();
      return vn(u.mul(n.w).mul(c).add(f.mul(d).mul(n.z).mul(l)), c.add(l));
    })()),
    e
  );
}
var Ss = (e, t, n = 1, r = 1.4, i = 0.7, a = 0) => ({ ramp: w[e], w: [t, n, r, i], pust: a }),
  Cs = {
    rage: Ss(`blood`, 1.3, 1, 1.5, 1, 0.18),
    storm: Ss(`storm`, 0.9, 0.8, 1.3, 0.55, 0.15),
    night: Ss(`shadow`, 1.4, 1, 0.7, 0.9),
    arcane: Ss(`arcane`, 1.2, 0.8, 1.4, 0.6),
    holy: Ss(`holy`, 1.2, 0.8, 1.4, 0.55),
    frost: Ss(`frost`, 1.2, 0.9, 1.4, 0.7),
    crack: Ss(`ember`, 1, 1, 1.4, 0.5, 0.2),
    life: Ss(`life`, 1.2, 0.8, 1.4, 0.65),
    poison: Ss(`poison`, 1.4, 1, 1.3, 0.75),
    blood: Ss(`blood`, 1.4, 1, 1.4, 0.95),
    stone: Ss(`dust`, 1.1, 1, 1.3, 0.9),
    white: Ss(`steel`, 1.1, 0.5, 1.3, 0.7),
    fire: Ss(`fire`, 1.2, 1, 1.4, 0.55, 0.2),
    spirit: Ss(`spirit`, 1.2, 0.8, 1.3, 0.6),
    silence: Ss(`silence`, 1.2, 0.9, 1.3, 0.7),
  },
  ws = new WeakMap(),
  Ts = new ht(),
  Es = new t(),
  ec = new Et();
function tc(e) {
  let t = ws.get(e.geometry);
  if (t) return t;
  let { bones: n, boneInverses: r } = e.skeleton,
    i = n.findIndex((e) => /head$/i.test(e.name));
  if (i < 0) return Ts;
  Es.setFromMatrixPosition(ec.copy(r[i]).invert());
  let a = e.geometry.attributes.position,
    o = Es.y;
  for (let e = 0; e < a.count; e++)
    Math.abs(a.getX(e) - Es.x) < 0.12 && a.getY(e) > o && (o = a.getY(e));
  let s = Math.max(0.12, o - Es.y);
  return ((t = new ht(Es.x, Es.y + s * 0.45, Es.z, 1 / (s * 0.72))), ws.set(e.geometry, t), t);
}
var nc = new WeakMap(),
  rc = 7;
function ic(e) {
  let t = nc.get(e);
  if (t) return t;
  let n = e.attributes.position,
    r = n.count,
    i = e.index,
    a = i ? i.count : r,
    o = new Uint32Array(r),
    s = new Map(),
    c = [],
    l = 0;
  for (let e = 0; e < r; e++) {
    let t = n.getX(e),
      r = n.getY(e),
      i = n.getZ(e),
      a =
        (Math.round(t * 2e3) + 16384) * 0x40000000 +
        (Math.round(r * 2e3) + 16384) * 32768 +
        Math.round(i * 2e3) +
        16384,
      u = s.get(a);
    (u === void 0 && (s.set(a, (u = l++)), c.push(t, r, i)), (o[e] = u));
  }
  let u = new Uint32Array(a),
    d = new Float32Array(a / 3),
    f = new Float32Array(l * 3),
    p = new Float32Array(l * 3);
  for (let e = 0; e < a; e++) u[e] = o[i ? i.getX(e) : e] * 3;
  for (let e = 0; e < a; e += 3) {
    let t = u[e],
      n = u[e + 1],
      r = u[e + 2],
      i = c[n] - c[t],
      a = c[n + 1] - c[t + 1],
      o = c[n + 2] - c[t + 2],
      s = c[r] - c[t],
      l = c[r + 1] - c[t + 1],
      p = c[r + 2] - c[t + 2],
      m = a * p - o * l,
      h = o * s - i * p,
      g = i * l - a * s;
    d[e / 3] = Math.hypot(m, h, g);
    for (let e of [t, n, r]) ((f[e] += m), (f[e + 1] += h), (f[e + 2] += g));
  }
  let m = (e) => {
    for (let t = 0; t < e.length; t += 3) {
      let n = 1 / (Math.hypot(e[t], e[t + 1], e[t + 2]) || 1);
      ((e[t] *= n), (e[t + 1] *= n), (e[t + 2] *= n));
    }
  };
  m(f);
  for (let e = 0; e < rc; e++) {
    p.fill(0);
    for (let e = 0; e < a; e += 3) {
      let t = u[e],
        n = u[e + 1],
        r = u[e + 2],
        i = d[e / 3],
        a = (f[t] + f[n] + f[r]) * i,
        o = (f[t + 1] + f[n + 1] + f[r + 1]) * i,
        s = (f[t + 2] + f[n + 2] + f[r + 2]) * i;
      ((p[t] += a),
        (p[t + 1] += o),
        (p[t + 2] += s),
        (p[n] += a),
        (p[n + 1] += o),
        (p[n + 2] += s),
        (p[r] += a),
        (p[r + 1] += o),
        (p[r + 2] += s));
    }
    (m(p), ([f, p] = [p, f]));
  }
  let h = new Float32Array(r * 3);
  for (let e = 0; e < r; e++) {
    let t = o[e] * 3;
    ((h[e * 3] = f[t]), (h[e * 3 + 1] = f[t + 1]), (h[e * 3 + 2] = f[t + 2]));
  }
  t = new xn();
  for (let n of [`position`, `skinIndex`, `skinWeight`])
    e.attributes[n] && t.setAttribute(n, e.attributes[n]);
  return (
    t.setAttribute(`normal`, new ot(h, 3)),
    i && t.setIndex(i),
    (t.boundingSphere = e.boundingSphere),
    (t.boundingBox = e.boundingBox),
    nc.set(e, t),
    t
  );
}
var ac = class {
    constructor() {
      ((this.key = null),
        (this.L = null),
        (this.k = 0),
        (this.goal = 0),
        (this.rate = 6),
        (this.rank = 0),
        (this.gain = 1),
        (this.boost = 0));
    }
  },
  oc = class {
    constructor(e, t) {
      let n = performance.now();
      ((_s ??= xs()), (vs ??= bs()), (this.scene = e), (this.sets = new Map()));
      let r = 0;
      for (let n of e.children.filter((e) => t.includes(e.name))) {
        let t = { e: new ht(), w: new ht() },
          i = [],
          a = (n, r) => {
            let a = ic(n.geometry),
              o = r ? tc(n) : Ts;
            for (let [s, c] of [
              [vs, 6.9],
              [_s, 7],
            ]) {
              let l = r ? new et(a, s) : new yn(a, s);
              (r && ((l.bindMode = `detached`), l.bind(n.skeleton, new Et())),
                (l.name = `vfx hud`),
                (l.userData.skin = t),
                (l.userData.src = n),
                (l.userData.head = o),
                (l.frustumCulled = !1),
                (l.renderOrder = c),
                (l.matrixAutoUpdate = l.matrixWorldAutoUpdate = !1),
                (l.visible = !1),
                e.add(l),
                i.push(l));
            }
          };
        for (let e of n.children)
          if (e.isSkinnedMesh && e.castShadow) a(e, !0);
          else if (/^weapon_/.test(e.name))
            for (let t of e.children) t.isMesh && t.castShadow && a(t, !1);
        i.length &&
          this.sets.set(n, {
            skin: t,
            seed: (r += 0.37) % 1,
            meshes: i,
            layers: Array.from({ length: 6 }, () => new ac()),
            on: !1,
          });
      }
      this.ms = performance.now() - n;
    }
    on(e, t, n, { rank: r = 1, gain: i = 1, rate: a = 7 } = {}) {
      let o = this.sets.get(e?.root);
      if (!o) return;
      let s = o.layers.find((e) => e.key === t) ?? o.layers.find((e) => !e.key) ?? o.layers[0];
      (s.key !== t && (s.k = 0),
        (s.key = t),
        (s.L = n),
        (s.goal = 1),
        (s.rate = a),
        (s.rank = r),
        (s.gain = i));
    }
    off(e, t, n = 5) {
      let r = this.sets.get(e?.root)?.layers.find((e) => e.key === t);
      r && ((r.goal = 0), (r.rate = n));
    }
    flash(e, t, n = 1, r = 0.3) {
      let i = this.sets.get(e?.root);
      if (!i) return;
      let a = i.layers.find((e) => e.key === `blaff`);
      ((a ||= i.layers.find((e) => !e.key) ?? i.layers[0]),
        (a.key = `blaff`),
        (a.L = t),
        (a.k = n),
        (a.goal = 0),
        (a.rate = 3 / r),
        (a.rank = 50),
        (a.gain = 1));
    }
    boost(e, t, n) {
      let r = this.sets.get(e?.root)?.layers.find((e) => e.key === t);
      r && (r.boost = Math.max(r.boost, n));
    }
    update(e, t) {
      for (let [n, r] of this.sets) {
        let i = null;
        for (let t of r.layers) {
          if (!t.key) continue;
          if (
            ((t.k += (t.goal - t.k) * (1 - Math.exp(-e * t.rate))),
            (t.boost *= Math.exp(-e * 6)),
            t.goal === 0 && t.k < 0.015)
          ) {
            t.key = null;
            continue;
          }
          let n = t.rank * (t.k > 0.05 ? 1 : 0.01);
          (!i || n > i.rank * (i.k > 0.05 ? 1 : 0.01)) && (i = t);
        }
        let a = !!i && n.visible && !t(n);
        if (a) {
          let { e, w: t } = r.skin;
          ((e.x = i.L.ramp),
            (e.y =
              Math.min(1.15, i.k * i.gain + i.boost) *
              (1 - i.L.pust * (0.5 + 0.5 * Math.sin(ar.value * 5 + r.seed * 6.283)))),
            (e.z = Math.min(1, i.k * Math.min(1, i.gain * 1.2))),
            t.fromArray(i.L.w));
        }
        for (let e of r.meshes) {
          let t = a && e.userData.src.visible;
          ((e.visible = t), t && !e.isSkinnedMesh && e.matrixWorld.copy(e.userData.src.matrixWorld));
        }
      }
    }
    dispose() {
      for (let e of this.sets.values()) for (let t of e.meshes) this.scene.remove(t);
      this.sets.clear();
    }
  },
  sc = (e = 0, n = 0, r = 0) => new t(e, n, r),
  cc = class {
    constructor(e, t, n, r) {
      let i = n.clone();
      ((this.a = new a(new Float32Array(t * 4), 4)), this.a.setUsage(wt), i.setAttribute(`ia`, this.a));
      let o = (this.mesh = new Se(i, r, t));
      (o.instanceMatrix.setUsage(wt),
        (o.name = `vfx ` + e),
        (o.frustumCulled = !1),
        (o.visible = !1),
        (o.castShadow = o.receiveShadow = !0),
        (o.matrixAutoUpdate = !1),
        (this.cap = t),
        (this.n = 0),
        (this.last = t),
        (this._m = new Et()),
        (this._s = sc()),
        (this._p = sc()),
        (this.zero = new Et().makeScale(0, 0, 0)));
      for (let e = 0; e < t; e++) o.setMatrixAt(e, this.zero);
    }
    begin() {
      this.n = 0;
    }
    draw(e, t, n, r = n, i = n, a = 0, o = 0, s = 0, c = 0) {
      if (this.rocks && !s) return this.rocks.draw(e, t, n, r, i, a, c);
      if (this.n >= this.cap) return;
      let l = this.n++,
        u = or.value;
      (u < 1 && ((this._p.copy(e).y -= (1 - u) * r), (e = this._p)),
        this.mesh.setMatrixAt(
          l,
          this._m.compose(e, t, this._s.set(Math.max(1e-4, n), Math.max(1e-4, r), Math.max(1e-4, i))),
        ),
        this.a.setXYZW(l, a, o, s, c));
    }
    finish() {
      let e = this.n > 0;
      if (e || this.last > 0) {
        for (let e = this.n; e < this.last; e++) this.mesh.setMatrixAt(e, this.zero);
        ((this.mesh.instanceMatrix.needsUpdate = !0), (this.a.needsUpdate = !0));
      }
      ((this.last = this.n), (this.mesh.visible = e));
    }
  };
function lc() {
  let e = new ee(0.25, 0.095, 7, 16),
    t = e.attributes.position;
  for (let e = 0; e < t.count; e++) t.setY(e, t.getY(e) + Math.sign(Math.round(t.getY(e) * 1e4)) * 0.16);
  return (e.computeVertexNormals(), e.deleteAttribute(`uv`), e);
}
function uc() {
  let e = new c({ roughness: 0.34, metalness: 0.75 });
  e.name = `vfx lenke`;
  let t = y(`ia`, `vec4`),
    n = hn(`vec4`, `vlG`);
  e.positionNode = fe(() => (n.assign(t), u))();
  let r = wr.noise.sample(le.xy.add(le.z).mul(1.3).add(n.w));
  return (
    (e.colorNode = ye(S(0.16, 0.17, 0.2), S(0.46, 0.48, 0.53), r.r)),
    (e.emissiveNode = ye(S(2.4, 0.3, 0.01), S(8, 3, 0.4), n.x.clamp(0, 1))
      .mul(n.x)
      .mul(r.g.mul(0.6).add(0.6))),
    e
  );
}
function dc() {
  let e = [
      [-0.3, -0.5],
      [0.24, -0.5],
      [0.38, -0.24],
      [0.33, 0.2],
      [0.13, 0.5],
      [-0.1, 0.44],
      [-0.34, 0.26],
      [-0.39, -0.12],
    ],
    t = [],
    n = [],
    r = [],
    i = sc(),
    a = sc(),
    o = sc(),
    s = (t, n) =>
      e.map(([e, r], i) =>
        sc(
          e * t + ((i % 3) - 1) * 0.008,
          r * t + ((i % 2) - 0.5) * 0.014,
          n * (1 + (((i * 7) % 5) - 2) * 0.05),
        ),
      ),
    c = (e, s, c, l) => {
      i.crossVectors(a.subVectors(s, e), o.subVectors(c, e)).normalize();
      for (let a of [e, s, c]) (t.push(a.x, a.y, a.z), n.push(i.x, i.y, i.z), r.push(l));
    },
    l = [s(0.8, 0.15), s(1, 0.1), s(1, -0.1), s(0.8, -0.15)],
    u = sc(0, 0, 0.17),
    d = sc(0, 0, -0.17),
    f = e.length;
  for (let e = 0; e < f; e++) {
    let t = (e + 1) % f;
    c(u, l[0][e], l[0][t], 0);
    for (let n = 0; n < 3; n++) {
      let r = n === 1 ? 0.35 : 1;
      (c(l[n][e], l[n + 1][e], l[n + 1][t], r), c(l[n][e], l[n + 1][t], l[n][t], r));
    }
    c(d, l[3][t], l[3][e], 0);
  }
  let p = new xn();
  return (
    p.setAttribute(`position`, new ae(t, 3)),
    p.setAttribute(`normal`, new ae(n, 3)),
    p.setAttribute(`edge`, new ae(r, 1)),
    p
  );
}
function fc() {
  let e = new c({ roughness: 0.88, metalness: 0 });
  e.name = `vfx jordhelle`;
  let t = y(`ia`, `vec4`),
    n = y(`edge`, `float`),
    r = hn(`vec4`, `vjG`);
  e.positionNode = fe(() => (r.assign(t), u))();
  let i = le,
    a = wr.noise.sample(pt(i.x.add(i.z), i.y).mul(0.75).add(r.w)),
    o = wr.noise.sample(pt(i.x.sub(i.z), i.y).mul(2.1).add(r.w)),
    s = r.z.clamp(0, 1),
    l = ye(S(0.2, 0.082, 0.032), S(0.47, 0.215, 0.085), a.r.mul(0.7).add(o.r.mul(0.3))),
    d = ye(S(0.16, 0.145, 0.13), S(0.46, 0.42, 0.36), a.r.mul(0.7).add(o.r.mul(0.3))),
    f = x(0.3, 0.5, i.y.add(a.g.sub(0.5).mul(0.5)));
  e.colorNode = ye(l, ye(d, S(0.07, 0.17, 0.035).mul(o.g.add(0.55)), f), s).mul(n.mul(0.42).add(0.88));
  let p = tt(i.x).toConst(),
    m = i.y.sub(0.17).toConst(),
    h = p.div(0.24).pow(2).oneMinus().mul(0.11),
    g = x(0.032, 0.016, tt(tt(m).sub(h))).mul(x(0.245, 0.225, p)),
    _ = x(0.062, 0.045, pt(p.mul(1.5), m).length()),
    v = x(0.034, 0.018, p)
      .mul(x(-0.4, -0.37, i.y))
      .mul(x(-0, -0.03, i.y)),
    ee = x(0.034, 0.018, tt(i.y.add(0.3).sub(p.mul(0.95))).mul(0.73)).mul(x(0.2, 0.18, p)),
    b = ft(ft(g, _), ft(v, ee)).mul(n.oneMinus().clamp(0, 1)),
    te = x(0.12, -0.5, i.y).mul(o.g.mul(0.8).add(0.35)),
    ne = x(0.8, 0.95, a.b).mul(0.6);
  return (
    (e.emissiveNode = ye(S(3.4, 1, 0.1), S(0.16, 2.9, 1.75), s)
      .mul(b)
      .mul(r.y)
      .add(S(4.2, 0.72, 0.03).mul(_t(te.add(ne), 0, 1).mul(r.x)))),
    e
  );
}
var pc = [
  [
    [
      [-0.42, -0.5],
      [0.4, -0.5],
      [0.44, -0.1],
      [0.34, 0.26],
      [0.1, 0.5],
      [-0.12, 0.38],
      [-0.4, 0.3],
      [-0.46, -0.08],
    ],
    [0.02, -0.06],
    0.2,
  ],
  [
    [
      [-0.3, -0.5],
      [0.34, -0.5],
      [0.3, -0.06],
      [0.16, 0.3],
      [0.02, 0.56],
      [-0.08, 0.5],
      [-0.2, 0.12],
      [-0.34, -0.14],
    ],
    [0.03, -0.12],
    0.17,
  ],
  [
    [
      [-0.5, -0.5],
      [0.48, -0.5],
      [0.52, -0.2],
      [0.4, 0.2],
      [0.18, 0.28],
      [-0.22, 0.4],
      [-0.44, 0.24],
      [-0.54, -0.18],
    ],
    [-0.04, -0.04],
    0.26,
  ],
];
function mc(e) {
  let [t, n, r] = pc[e],
    i = t.length,
    a = [],
    o = [],
    s = [],
    c = [],
    l = sc(),
    u = sc(),
    d = sc(),
    f = (t, n) => Math.sin(t * 12.9 + n * 7.3 + e * 3.1),
    p = (e, r) =>
      t.map(([t, i], a) =>
        sc(
          n[0] + (t - n[0]) * e + 0.018 * f(a, r),
          n[1] + (i - n[1]) * e + 0.016 * f(a, r + 2),
          r * (1 + 0.24 * f(a, 5)),
        ),
      ),
    m = (t, n) => {
      let r = n ? 3 : e,
        i = n ? t.z * 0.9 + 0.5 + t.x * 0.35 : t.x * 0.9 + 0.5,
        a = t.y * 0.86 + 0.5;
      return [
        (Math.min(0.97, Math.max(0.03, i)) + (r % 2)) / 2,
        (1 - Math.min(0.97, Math.max(0.03, a)) + (r >> 1)) / 2,
      ];
    },
    h = (e, t, n, r, i) => {
      (l.crossVectors(u.subVectors(t, e), d.subVectors(n, e)).normalize(),
        [e, t, n].forEach((e, t) => {
          (a.push(e.x, e.y, e.z), o.push(l.x, l.y, l.z), s.push(i[t]), c.push(...m(e, r)));
        }));
    },
    g = [p(0.78, r), p(1, r * 0.52), p(1, -r * 0.52), p(0.78, -r)],
    _ = sc(n[0], n[1], r * 1.22),
    v = sc(n[0], n[1], -r * 1.22),
    y = [1, 1, 1, 1];
  for (let e = 0; e < i; e++) {
    let t = (e + 1) % i;
    h(_, g[0][e], g[0][t], !1, [0, 0.55, 0.55]);
    for (let n = 0; n < 3; n++) {
      let r = n === 1,
        i = y[n],
        a = y[n + 1];
      (h(g[n][e], g[n + 1][e], g[n + 1][t], r, [i, a, a]),
        h(g[n][e], g[n + 1][t], g[n][t], r, [i, a, i]));
    }
    h(v, g[3][t], g[3][e], !1, [0, 0.55, 0.55]);
  }
  let ee = new xn();
  return (
    ee.setAttribute(`position`, new ae(a, 3)),
    ee.setAttribute(`normal`, new ae(o, 3)),
    ee.setAttribute(`uv`, new ae(c, 2)),
    ee.setAttribute(`edge`, new ae(s, 1)),
    ee
  );
}
function hc() {
  let e = new c({ roughness: 0.92, metalness: 0 });
  e.name = `vfx bruddstein`;
  let t = y(`ia`, `vec4`),
    n = y(`edge`, `float`),
    r = hn(`vec4`, `vrG`);
  e.positionNode = fe(() => (r.assign(t), u))();
  let i = tr.y.sub(r.y),
    a = wr.stone.sample(ct()).rgb,
    o = x(0.6, 1, n).mul(x(-0.2, 0.3, le.y)),
    s = wr.noise.sample(
      le.xy
        .add(le.z.mul(pt(0.9, 0.55)))
        .mul(1.7)
        .add(r.w),
    ),
    l = ye(a, yr.stone.mul(a.dot(S(0.2126, 0.7152, 0.0722))).mul(0.5), yr.cold),
    d = o.mul(yr.cold).mul(x(0.5, 0.85, s.b.add(o.mul(0.3))));
  return (
    (e.colorNode = ye(l.mul(o.mul(0.75).add(0.72)), yr.white, d)
      .mul(s.r.mul(0.35).add(0.86))
      .mul(ye(S(0.2, 0.14, 0.12), S(1, 0.97, 0.95), x(0.02, 0.42, i.add(s.g.sub(0.5).mul(0.16)))))),
    (e.emissiveNode = S(3.2, 0.5, 0.02).mul(x(0.34, 0, i.add(s.r.mul(0.2))).mul(r.x))),
    e
  );
}
var gc = class {
  constructor(e) {
    this.gy = null;
    let t = hc();
    ((this.kinds = [0, 1, 2].map((n) => new cc(`bruddstein ` + (n + 1), e, mc(n), t))),
      (this.meshes = this.kinds.map((e) => e.mesh)));
  }
  begin() {
    for (let e of this.kinds) e.begin();
  }
  draw(e, t, n, r, i, a = 0, o = 0, s = this.gy ? this.gy(e.x, e.z) : 0) {
    this.kinds[Math.floor(o * 7) % 3].draw(e, t, n, r, i, a, s, 0, o);
  }
  finish() {
    for (let e of this.kinds) e.finish();
  }
};
function _c() {
  let e = [],
    t = new _e(),
    n = 9,
    r = () => (n = (n * 9301 + 49297) % 233280) / 233280,
    i = (n, i, a = 0, o = 1.15, s = 0.62) => {
      n = n.index ? n.toNonIndexed() : n;
      for (let e in n.attributes) e !== `position` && n.deleteAttribute(e);
      let c = n.attributes.position;
      for (let e = 0; e < c.count; e++) c.setZ(e, c.getZ(e) - c.getX(e) ** 2 * 0.95);
      (n.computeVertexNormals(), n.computeBoundingBox());
      let { min: l, max: u } = n.boundingBox,
        d = c.count,
        f = new Float32Array(d * 3),
        p = new Float32Array(d).fill(a);
      for (let e = 0; e < d; e += 3) {
        let n = a ? 1 : 0.88 + r() * 0.24;
        for (let r = e; r < e + 3; r++) {
          t.set(i);
          let e = (c.getY(r) - l.y) / Math.max(0.001, u.y - l.y),
            a = (s + (o - s) * e) * n;
          f.set([t.r * a, t.g * a, t.b * a], r * 3);
        }
      }
      (n.setAttribute(`color`, new ot(f, 3)), n.setAttribute(`glow`, new ot(p, 1)), e.push(n));
    },
    a = (e, t, n = 0.015, r = 1) => {
      let i = new me();
      e.forEach((e, t) => (t ? i.lineTo(...e) : i.moveTo(...e)));
      let a = new Ct(i, {
        depth: t,
        bevelEnabled: !0,
        bevelSize: n,
        bevelThickness: n,
        bevelSegments: r,
      });
      return (a.translate(0, 0, -t / 2), a);
    },
    o = (e) => {
      (e(1), e(-1));
    },
    s = (e, t, n, r, i, a, o = 0) => new vt(e, t, n, 3).rotateZ(o).translate(r, i, a),
    c = (e, t) => e.map(([e, n]) => [e * t, n]),
    l = (e, t, n, r) => {
      let i = new Sn(e, t, 7, 6),
        a = i.attributes.position;
      i.translate(0, t / 2, 0);
      for (let e = 0; e < a.count; e++) {
        let i = a.getY(e) / t;
        a.setX(e, a.getX(e) + r * n * Math.sin(i * 2.3));
      }
      return i;
    },
    u = 6972785,
    d = 2367272,
    f = 0xe6d3a4;
  (o((e) => {
    (i(
      a(
        c(
          [
            [0, 0.5],
            [0.17, 0.52],
            [0.34, 0.36],
            [0.4, 0.08],
            [0.33, -0.16],
            [0.3, -0.36],
            [0.12, -0.44],
            [0, -0.42],
          ],
          e,
        ),
        0.1,
      ),
      9144208,
      0,
      1.2,
    ),
      i(
        a(
          c(
            [
              [0, 0.31],
              [0.14, 0.29],
              [0.3, 0.12],
              [0.36, 0.2],
              [0.24, 0.38],
              [0, 0.42],
            ],
            e,
          ),
          0.12,
        ).translate(0, 0, 0.08),
        u,
        0,
        1.35,
        0.8,
      ),
      i(
        a(
          c(
            [
              [0, -0.03],
              [0.14, -0.01],
              [0.29, 0.1],
              [0.26, -0.04],
              [0.1, -0.13],
              [0, -0.13],
            ],
            e,
          ),
          0.1,
        ).translate(0, 0, 0.07),
        u,
        0,
        1.1,
        0.75,
      ));
    for (let [t, n, r, a] of [
      [0.27, -0.13, 0.13, 0.5],
      [0.21, -0.15, 0.09, -0.7],
    ])
      i(s(0.024, r, 0.04, e * t, n, 0.075, e * a), 0xffffff, 0.8);
    (i(
      l(0.06, 0.42, 0.1, e)
        .rotateZ(-e * 0.5)
        .translate(e * 0.23, -0.4, 0.09),
      f,
      0,
      1.2,
      0.7,
    ),
      i(
        l(0.085, 0.62, 0.16, e)
          .rotateZ(-e * 0.75)
          .translate(e * 0.22, 0.4, 0),
        f,
        0,
        1.2,
        0.6,
      ),
      i(
        a(
          c(
            [
              [0.03, 0],
              [0.13, 0],
              [0.12, 0.2],
              [0.05, 0.3],
            ],
            e,
          ),
          0.07,
        ).translate(0, 0.5, 0),
        u,
        0,
        1.3,
        0.8,
      ));
  }),
    i(new Ce(0.15, 14, 9).scale(1.25, 0.95, 0.5).translate(0, 0.13, 0.06), 0xffffff, 1.1),
    i(new Ce(0.08, 8, 6).scale(0.4, 1.35, 0.5).translate(0, 0.13, 0.125), 460040, 0.001, 1, 1),
    i(
      a(
        [
          [-0.21, -0.2],
          [0.21, -0.2],
          [0.17, -0.36],
          [-0.17, -0.36],
        ],
        0.02,
        0.005,
      ).translate(0, 0, 0.085),
      d,
    ));
  for (let e = 0; e < 5; e++)
    (i(
      new Sn(0.036, 0.09 + (e % 2) * 0.03, 4)
        .rotateZ(Math.PI)
        .translate(-0.15 + e * 0.075, -0.235, 0.11),
      f,
    ),
      i(new Sn(0.032, 0.08, 4).translate(-0.12 + e * 0.06, -0.335, 0.11), f));
  return (
    i(s(0.018, 0.2, 0.05, 0.12, 0.42, 0.055, 0.5), d),
    i(s(0.014, 0.16, 0.05, -0.2, -0.06, 0.05, -0.4), d),
    sn(e)
  );
}
function vc() {
  let e = [],
    t = (t, n) => {
      t = t.index ? t.toNonIndexed() : t;
      let r = t.attributes.position.count;
      (t.setAttribute(`duk`, new ot(new Float32Array(r).fill(n), 1)),
        t.attributes.uv || t.setAttribute(`uv`, new ot(new Float32Array(r * 2), 2)),
        t.computeVertexNormals(),
        e.push(t));
    };
  (t(new xe(0.045, 0.06, 3.4, 7).translate(0, 1.5, 0), 0),
    t(new xe(0.04, 0.04, 1.25, 6).rotateZ(Math.PI / 2).translate(0, 2.92, 0.05), 0),
    t(new Sn(0.1, 0.36, 4).translate(0, 3.36, 0), 0));
  for (let e of [-1, 1])
    t(new Sn(0.06, 0.2, 4).rotateZ((-e * Math.PI) / 2).translate(e * 0.7, 2.92, 0.05), 0);
  let n = new Cn(1.08, 1.6, 8, 14).translate(0, 2.1, 0.1),
    r = n.attributes.position,
    i = n.attributes.uv;
  for (let e = 0; e < r.count; e++) {
    let t = i.getY(e),
      n = Math.abs(i.getX(e) - 0.5) * 2;
    t < 0.001 &&
      r.setY(e, r.getY(e) - 0.32 * (1 - Math.abs(((i.getX(e) * 4) % 1) - 0.5) * 2) + n * 0.12);
  }
  return (t(n, 1), sn(e));
}
var yc = class extends cc {
    constructor(e) {
      let n = new c({ roughness: 0.86, side: 2 });
      n.name = `vfx banner`;
      let r = y(`ia`, `vec4`),
        i = y(`duk`, `float`),
        a = hn(`vec4`, `vnG`),
        o = hn(`vec3`, `vnU`);
      n.positionNode = fe(() => {
        (a.assign(r), o.assign(S(ct(), i)));
        let e = u.toConst(),
          t = ct().y.oneMinus().mul(i).toConst(),
          n = rt(ar.mul(4.3).add(e.x.mul(2.2)).sub(e.y.mul(2.6)))
            .mul(0.17)
            .add(rt(ar.mul(7.1).add(e.x.mul(5))).mul(0.05))
            .toConst();
        return S(e.x, ye(e.y, ye(en(2.9), e.y, r.x), i), e.z.add(n.mul(t)).add(t.mul(0.12)));
      })();
      let s = pt(a.y.mod(8), bn(a.y.div(8))),
        l = pt(o.x, o.y.oneMinus()).sub(pt(0.5, 0.46)).mul(pt(1.28, 1.9)).add(0.5),
        d = x(0.5, 0.47, tt(l.x.sub(0.5))).mul(x(0.5, 0.47, tt(l.y.sub(0.5)))),
        f = wr.shapes.sample(l.clamp(0.02, 0.98).add(s).div(pt(8, 12))).level(2),
        p = wr.noise.sample(pt(o.x, o.y).mul(1.4)),
        m = S(mt(a.z.div(256)), mt(bn(a.z.div(256)).div(256)), mt(bn(a.z.div(65536)).div(256))),
        h = x(0.4, 0.46, tt(o.x.sub(0.5))),
        g = ye(
          m.mul(p.r.mul(0.5).add(0.7)),
          S(0.85, 0.72, 0.42),
          _t(f.r.mul(1.6).mul(d).add(h.mul(0.8)), 0, 1),
        ),
        _ = ye(S(0.16, 0.08, 0.035), S(0.42, 0.24, 0.1), p.g);
      ((n.colorNode = ye(_, g, o.z)), super(`banner`, e, vc(), n), (this._r = new t(1, 1, 1)));
    }
    draw(e, t, n, r, i = 1, a = 1) {
      super.draw(
        e,
        t,
        a,
        a,
        a,
        i,
        n,
        Math.round(r.r * 255) + Math.round(r.g * 255) * 256 + Math.round(r.b * 255) * 65536,
        0,
      );
    }
  },
  bc = 0xf6ead2,
  xc = 0xd99a58,
  Sc = 8210984,
  Cc = 3108716,
  wc = 0xd2281c,
  Tc = 0xf09a22,
  Ec = (e, t) => [
    [0, 0],
    [e * 0.8, t * 0.35],
    [e, t * 0.65],
    [e * 0.55, t * 0.92],
    [0, t],
    [-e * 0.55, t * 0.92],
    [-e, t * 0.65],
    [-e * 0.8, t * 0.35],
  ],
  el = {
    hkropp: [
      () =>
        su((e) => {
          let t = new pe(0.31, 3),
            n = t.attributes.position;
          for (let e = 0; e < n.count; e++) {
            let t = n.getX(e) * 0.92,
              r = n.getY(e) * 0.92,
              i = n.getZ(e) * 1.22;
            n.setXYZ(
              e,
              t * (1 - Math.max(0, -i) * 0.45),
              r + 0.15 + Math.max(0, i) * 0.22 + Math.max(0, -i) * 0.34,
              i,
            );
          }
          (t.computeVertexNormals(), e(t, bc, { top: 1.1, bot: 0.72, rund: !0 }));
          for (let t of [-1, 1])
            e(
              fu(0.13, 10, 8)
                .scale(0.9, 1.25, 1)
                .translate(t * 0.13, 0.02, 0.02),
              bc,
              { top: 1, bot: 0.8 },
            );
          for (let t = 0; t < 3; t++)
            for (let n = 0; n < 4 - (t % 2); n++) {
              let r = 4 - (t % 2),
                i = (n - (r - 1) / 2) * 0.52;
              e(
                cu(Ec(0.05, 0.12), 0.012, 0.006)
                  .rotateX(Math.PI - 0.35)
                  .translate(0, 0.35 - t * 0.085, 0.385 + (t === 1 ? 0.022 : 0))
                  .rotateY(i),
                t === 1 ? 0xfff6e2 : 0xecd6ae,
                { top: 1, bot: 0.86 },
              );
            }
          for (let t = 0; t < 7; t++) {
            let n = (t - 3) / 3;
            e(
              cu(Ec(0.075, 0.5 * (1 - Math.abs(n) * 0.22)), 0.02, 0.01)
                .rotateX(-0.62 - Math.abs(n) * 0.12)
                .rotateZ(-n * 0.62)
                .translate(n * 0.05, 0.3, -0.27),
              [Sc, Cc, 0xc2602a, Cc][t % 4],
              { top: 1.25, bot: 0.7 },
            );
          }
        }),
      6,
    ],
    hhode: [
      () =>
        su((e) => {
          e(lu(0.1, 0.18, 0.34, 10).rotateX(0.12).translate(0, 0.11, 0), bc, { top: 1.05, bot: 0.9 });
          for (let t = 0; t < 9; t++) {
            let n = (t / 9) * 6.283;
            e(
              cu(Ec(0.06, 0.2), 0.012, 0.006)
                .rotateX(Math.PI - 0.42)
                .translate(0, 0.17, 0.11)
                .rotateY(n),
              t % 2 ? xc : 0xe9b878,
              { top: 1.1, bot: 0.8 },
            );
          }
          e(fu(0.145, 12, 9).translate(0, 0.33, 0.05), bc, { top: 1.1, bot: 0.85, rund: !0 });
          for (let [t, n, r] of [
            [0.13, 0.465, 0.05],
            [0.06, 0.5, 0.062],
            [-0.02, 0.485, 0.052],
            [-0.08, 0.44, 0.04],
          ])
            e(fu(r, 8, 6).scale(0.55, 1.15, 0.9).translate(0, n, t), wc, { top: 1.2, bot: 0.8 });
          (e(
            uu(0.062, 0.17, 6)
              .scale(1, 1, 0.8)
              .rotateX(Math.PI / 2)
              .translate(0, 0.325, 0.25),
            Tc,
            { top: 1.15, bot: 0.9 },
          ),
            e(
              uu(0.042, 0.1, 5)
                .rotateX(Math.PI / 2 + 0.25)
                .translate(0, 0.272, 0.215),
              0xc9701a,
            ));
          for (let t of [-1, 1])
            (e(
              fu(0.04, 8, 6)
                .scale(0.7, 1.5, 0.7)
                .translate(t * 0.032, 0.2, 0.18),
              wc,
            ),
              e(fu(0.064, 10, 8).translate(t * 0.082, 0.375, 0.135), 0xffffff, {
                top: 1,
                bot: 0.95,
                glow: 0.06,
              }),
              e(fu(0.031, 8, 6).translate(t * 0.078, 0.37, 0.185), 1182216, { top: 1, bot: 1 }),
              e(
                du(0.085, 0.024, 0.04)
                  .rotateZ(-t * 0.38)
                  .translate(t * 0.085, 0.452, 0.145),
                Sc,
              ));
        }),
      6,
    ],
    hvinge: [
      () =>
        su((e) => {
          let t = (e) => e.rotateY(-Math.PI / 2);
          (e(
            t(
              cu(
                [
                  [0.14, 0.02],
                  [0.17, -0.1],
                  [0.08, -0.24],
                  [-0.08, -0.32],
                  [-0.2, -0.3],
                  [-0.13, -0.24],
                  [-0.3, -0.26],
                  [-0.2, -0.17],
                  [-0.38, -0.17],
                  [-0.22, -0.02],
                  [-0.03, 0.07],
                ],
                0.045,
                0.014,
              ),
            ),
            xc,
            { top: 1.12, bot: 0.8 },
          ),
            e(
              t(
                cu(
                  [
                    [0.1, 0],
                    [0.12, -0.09],
                    [0.03, -0.17],
                    [-0.1, -0.17],
                    [-0.17, -0.08],
                    [-0.03, 0.03],
                  ],
                  0.085,
                  0.014,
                ),
              ),
              0xf0c48a,
              { top: 1.1, bot: 0.85 },
            ));
        }),
      12,
    ],
    hbein: [
      () =>
        su((e) => {
          e(lu(0.026, 0.024, 0.3, 6).translate(0, -0.16, 0), Tc, { top: 1, bot: 0.85 });
          for (let t of [-0.55, 0, 0.55])
            e(du(0.04, 0.03, 0.17).translate(0, -0.32, 0.075).rotateY(t), Tc, { top: 1, bot: 0.8 });
          e(du(0.035, 0.03, 0.09).translate(0, -0.32, -0.05), Tc, { top: 1, bot: 0.8 });
        }),
      12,
    ],
    hegg: [
      () =>
        su((e) => {
          let t = fu(0.15, 14, 10),
            n = t.attributes.position;
          for (let e = 0; e < n.count; e++) {
            let t = n.getY(e);
            n.setXYZ(
              e,
              n.getX(e) * (t > 0 ? 1 - t * 1.1 : 1),
              t * (t > 0 ? 1.4 : 1.02),
              n.getZ(e) * (t > 0 ? 1 - t * 1.1 : 1),
            );
          }
          (t.computeVertexNormals(), e(t, 0xfff3e0, { top: 1.05, bot: 0.85, rund: !0 }));
        }),
      6,
    ],
  },
  tl = new Tt(),
  nl = new Tt(),
  rl = new Tt(),
  il = new n(),
  al = O(),
  ol = O(),
  sl = (e, t, n, r, i, a) => a.set(e, t, n).multiplyScalar(r).applyQuaternion(i);
function cl(e, t, n, r, i) {
  let a = 1 + (i.squash ?? 0),
    o = r / Math.sqrt(a);
  (il.set(0, n, i.roll ?? 0, `YXZ`), tl.setFromEuler(il));
  let s = t.x,
    c = t.y + (0.34 * a + (i.lift ?? 0)) * r,
    l = t.z,
    u = i.glow ?? 0,
    d = i.farge ?? 0;
  (nl.copy(tl).multiply(rl.setFromAxisAngle(ll, i.pitch ?? 0)),
    e.hkropp.draw3(al.set(s, c, l), nl, o, r * a, o, 0, u, d, 0.2),
    sl(0, 0.27 * a, 0.24, r, nl, ol),
    al.set(s + ol.x, c + ol.y, l + ol.z),
    rl.setFromEuler(il.set(i.nod ?? 0, i.turn ?? 0, i.tilt ?? 0, `YXZ`)),
    rl.premultiply(nl),
    e.hhode.draw3(al, rl, o, r * a * (i.stretch ?? 1), o, 0, u, d, 0.4));
  for (let t of [-1, 1])
    (sl(t * 0.27, 0.27 * a, 0.06, r, nl, ol),
      al.set(s + ol.x, c + ol.y, l + ol.z),
      rl.setFromEuler(il.set(0, 0, t * (0.12 + (i.flap ?? 0)), `YXZ`)),
      rl.premultiply(nl),
      e.hvinge.draw(al, rl, r, 0, u, d, 0.6));
  for (let t of [-1, 1]) {
    (sl(t * 0.115, 0, 0, r, tl, ol), al.set(s + ol.x, c + ol.y, l + ol.z));
    let n = Math.sin((i.legs ?? 0) + (t > 0 ? 0 : Math.PI)) * 0.95 * (i.stride ?? 0) + (i.dangle ?? 0);
    (rl.setFromAxisAngle(ll, n).premultiply(tl), e.hbein.draw3(al, rl, r, r * a, r, 0, u, d, 0.8));
  }
}
var ll = O(1, 0, 0),
  ul = 0xa29ca2,
  dl = 8617096,
  fl = 7169136,
  pl = 0xe6d3a4,
  ml = 6257970,
  hl = 0xc07a2c,
  gl = 8145436,
  _l = 0xff7a1e,
  vl = 4184304,
  yl = 0xffb52a,
  bl = 0xa04cff,
  xl = new t(),
  Sl = (e, t, n) => {
    let r = e.attributes.position;
    for (let e = 0; e < r.count; e++) {
      xl.fromBufferAttribute(r, e);
      let i = (e) => {
        let t =
          Math.sin(
            Math.round(xl.x * 90) * 12.9 +
              Math.round(xl.y * 90) * 78.2 +
              Math.round(xl.z * 90) * 37.7 +
              e * 9.1 +
              n,
          ) * 43758.5;
        return (t - Math.floor(t) - 0.5) * 2;
      };
      r.setXYZ(e, xl.x + i(1) * t, xl.y + i(2) * t, xl.z + i(3) * t);
    }
    return e;
  },
  Cl = (e, t, n, r = 9) => {
    let i = new Sn(e, t, 8, r),
      a = i.attributes.position;
    i.translate(0, t / 2, 0);
    for (let e = 0; e < a.count; e++) {
      let r = a.getY(e) / t;
      a.setX(e, a.getX(e) + n * Math.sin(r * Math.PI * 0.95));
    }
    return i;
  },
  wl = (e, t, n, r) => {
    for (let i = 0; i < n; i++) {
      let a = (i / n) * 6.283 + r;
      e(
        Sl(new oe(0.1 + (i % 3) * 0.03), 0.012, i)
          .scale(1, 0.72, 1)
          .translate(Math.cos(a) * t, 0.03, Math.sin(a) * t),
        i % 2 ? dl : 9271913,
      );
    }
  },
  Tl = (e, t) => {
    for (let [n, r, i, a] of t)
      e(new pe(a, 1).scale(1.2, 0.4, 1).translate(n, r, i), ml, { top: 1.3, bot: 0.6 });
  },
  El = (e, t, n, r, i, a = 0.8) => {
    for (let o of [1, -1])
      for (let [s, c, l, u] of [
        [0, 0, 0.36, 0],
        [0.065, 0.085, 0.19, 0.75],
        [-0.065, 0.085, 0.19, -0.75],
        [0.055, -0.08, 0.15, -0.8],
        [-0.055, -0.08, 0.15, 0.8],
      ]) {
        let d = du(0.036 * r, l * r, 0.05)
          .rotateZ(u)
          .translate(s * r, t + c * r, n);
        e(o < 0 ? d.rotateY(Math.PI) : d, i, { glow: a, top: 1, bot: 1 });
      }
  },
  eu = {
    tlenke: [
      () =>
        su((e) => {
          (e(
            Sl(lu(0.6, 0.72, 0.28, 8), 0.02, 1)
              .rotateY(0.39)
              .translate(0, 0.12, 0),
            dl,
          ),
            e(
              Sl(new xe(0.42, 0.56, 0.72, 4, 2), 0.022, 2)
                .rotateY(Math.PI / 4)
                .translate(0, 0.6, 0),
              ul,
            ),
            e(
              Sl(lu(0.46, 0.44, 0.13, 4), 0.012, 3)
                .rotateY(Math.PI / 4)
                .translate(0, 1, 0),
              dl,
              { top: 1.25, bot: 0.85 },
            ));
          for (let t of [0.36, 0.84])
            e(
              new xe(0.545 - (t - 0.36) * 0.2, 0.555 - (t - 0.36) * 0.2, 0.085, 4)
                .rotateY(Math.PI / 4)
                .translate(0, t, 0),
              fl,
              { metal: 1, top: 1.4, bot: 0.9 },
            );
          (El(e, 0.6, 0.355, 1.15, _l),
            e(pu(0.33, 0.085, 7, 22).translate(0, 1.42, 0), fl, { metal: 1, top: 1.5, bot: 0.9 }),
            e(du(0.34, 0.16, 0.26).translate(0, 1.1, 0), fl, { metal: 1, top: 1.3, bot: 0.9 }));
          for (let t of [-1, 1]) e(fu(0.055, 7, 5).translate(t * 0.13, 1.14, 0.12), hl, { metal: 1 });
          for (let t = 0; t < 4; t++) {
            let n = (t * Math.PI) / 2 + Math.PI / 4;
            e(
              Cl(0.1, 0.72, 0.16)
                .rotateZ(-0.62)
                .rotateY(-n)
                .translate(Math.cos(n) * 0.5, 0.18, Math.sin(n) * 0.5),
              pl,
              { top: 1.15, bot: 0.6 },
            );
          }
          (Tl(e, [
            [0.3, 1.07, 0.18, 0.09],
            [-0.28, 1.07, -0.2, 0.11],
            [0.5, 0.27, 0.25, 0.1],
          ]),
            wl(e, 0.74, 9, 0.2));
        }),
      2,
    ],
    tbue: [
      () =>
        su((e) => {
          e(
            Sl(lu(0.72, 0.82, 0.22, 9), 0.02, 4)
              .scale(1, 1, 0.62)
              .translate(0, 0.1, 0),
            dl,
          );
          for (let t of [-1, 1])
            (e(Sl(lu(0.2, 0.26, 0.42, 7), 0.016, 5 + t).translate(t * 0.56, 0.36, 0), ul),
              e(
                Cl(0.155, 2, 0.34, 14)
                  .scale(t, 1, 1)
                  .rotateZ(t * 0.27)
                  .translate(t * 0.56, 0.5, 0),
                pl,
                { top: 1.12, bot: 0.62 },
              ),
              e(lu(0.17, 0.19, 0.11, 8).translate(t * 0.58, 0.62, 0), fl, {
                metal: 1,
                top: 1.4,
                bot: 0.9,
              }));
          (e(
            lu(0.12, 0.12, 0.3, 8)
              .rotateZ(Math.PI / 2)
              .translate(0, 2.2, 0),
            fl,
            { metal: 1, top: 1.4, bot: 0.9 },
          ),
            e(Sl(new dt(0.15), 0.01, 2).scale(0.8, 1.3, 0.8).translate(0, 2.42, 0), vl, {
              glow: 0.6,
              top: 1,
              bot: 0.9,
            }),
            e(pu(0.055, 0.018, 5, 10).translate(0, 2.04, 0), fl, { metal: 1 }),
            Tl(e, [
              [0.62, 0.58, 0.14, 0.09],
              [-0.4, 0.22, 0.24, 0.12],
              [0.3, 0.22, -0.26, 0.1],
            ]),
            wl(e, 0.78, 8, 0.5));
        }),
      2,
    ],
    tgong: [
      () =>
        su((e) => {
          for (let t of [-1, 1])
            e(
              du(0.022, 0.42, 0.022)
                .rotateZ(t * 0.52)
                .translate(t * 0.11, -0.2, 0),
              fl,
              { metal: 1 },
            );
          (e(
            lu(0.45, 0.45, 0.05, 26)
              .rotateX(Math.PI / 2)
              .translate(0, -0.78, 0),
            hl,
            { metal: 1, top: 1.25, bot: 0.75 },
          ),
            e(pu(0.45, 0.045, 6, 28).translate(0, -0.78, 0), gl, { metal: 1, top: 1.5, bot: 0.9 }),
            e(pu(0.3, 0.018, 5, 26).translate(0, -0.78, 0.03), gl, { metal: 1 }),
            e(pu(0.3, 0.018, 5, 26).translate(0, -0.78, -0.03), gl, { metal: 1 }));
          for (let t of [1, -1]) {
            (e(
              fu(0.135, 14, 8)
                .scale(1.25, 0.72, 0.4)
                .translate(0, -0.78, t * 0.03),
              yl,
              { glow: 0.8, top: 1, bot: 0.9 },
            ),
              e(
                fu(0.055, 8, 6)
                  .scale(0.5, 1.5, 0.5)
                  .translate(0, -0.78, t * 0.075),
                460040,
              ));
            for (let n = 0; n < 8; n++) {
              let r = ((n + 0.5) / 8) * 6.283;
              e(
                fu(0.026, 6, 4).translate(Math.cos(r) * 0.375, -0.78 + Math.sin(r) * 0.375, t * 0.03),
                hl,
                { metal: 1, top: 1.4 },
              );
            }
          }
        }),
      2,
    ],
    tgap: [
      () =>
        su((e) => {
          (e(Sl(lu(0.52, 0.64, 0.3, 8), 0.02, 6).translate(0, 0.13, 0), dl),
            e(Sl(lu(0.4, 0.46, 0.4, 7), 0.02, 7).translate(0, 0.46, -0.02), ul),
            e(
              Sl(lu(0.6, 0.42, 0.34, 9), 0.022, 8)
                .scale(1, 1, 0.92)
                .translate(0, 0.8, 0.04),
              ul,
              { top: 1.1, bot: 0.65 },
            ),
            e(lu(0.5, 0.44, 0.06, 12).scale(1, 1, 0.92).translate(0, 0.965, 0.04), 1706774, {
              top: 1,
              bot: 1,
            }));
          for (let t = 0; t < 9; t++) {
            let n = -0.35 + (t / 8) * 3.84,
              r = t === 1 || t === 7;
            e(
              Cl(r ? 0.09 : 0.06, r ? 0.52 : 0.24 + (t % 2) * 0.06, -0.05)
                .rotateY(-n)
                .translate(Math.cos(n) * 0.53, 0.94, 0.04 + Math.sin(n) * 0.49),
              pl,
              { top: 1.15, bot: 0.65 },
            );
          }
          (El(e, 0.48, 0.42, 0.95, bl),
            Tl(e, [
              [0.5, 0.29, 0.18, 0.11],
              [-0.46, 0.29, 0.24, 0.1],
              [-0.52, 0.98, -0.24, 0.08],
            ]),
            wl(e, 0.68, 9, 0.7));
        }),
      2,
    ],
    tkjeve: [
      () =>
        su((e) => {
          let t = new Ce(0.62, 11, 6, 0, 6.2832, 0, Math.PI / 2);
          (Sl(t, 0.022, 9),
            e(t.scale(1, 0.72, 0.94).translate(0, 0, 0.3), ul, { top: 1.25, bot: 0.75 }),
            e(
              new ut(0.57, 14)
                .rotateX(Math.PI / 2)
                .scale(1, 1, 0.92)
                .translate(0, 0.004, 0.3),
              1706774,
              { top: 1, bot: 1 },
            ));
          for (let t = 0; t < 8; t++) {
            let n = -0.22 + (t / 7) * 3.58,
              r = t === 2 || t === 5;
            e(
              Cl(r ? 0.085 : 0.055, r ? 0.4 : 0.2, 0.04)
                .rotateX(Math.PI)
                .rotateY(-n)
                .translate(Math.cos(n) * 0.53, 0.02, 0.3 + Math.sin(n) * 0.49),
              pl,
              { top: 0.8, bot: 1.15 },
            );
          }
          for (let t of [-1, 1])
            (e(Sl(new pe(0.2, 1), 0.012, 3 + t).translate(t * 0.27, 0.4, 0.42), dl, { top: 1.3 }),
              e(
                fu(0.13, 12, 8)
                  .scale(1, 0.9, 0.7)
                  .translate(t * 0.28, 0.42, 0.56),
                bl,
                { glow: 0.9, top: 1, bot: 0.9 },
              ),
              e(
                fu(0.055, 8, 6)
                  .scale(0.5, 1.5, 0.5)
                  .translate(t * 0.27, 0.42, 0.65),
                460040,
              ),
              e(
                Cl(0.09, 0.5, 0.12 * t)
                  .rotateX(-0.5)
                  .translate(t * 0.36, 0.38, 0.12),
                pl,
                { top: 1.15, bot: 0.6 },
              ));
          Tl(e, [[0.05, 0.45, 0.2, 0.13]]);
        }),
      2,
    ],
    trot: [
      () =>
        su((e) => {
          let t = new xe(0.018, 0.115, 1.25, 7, 12),
            n = t.attributes.position;
          t.translate(0, 0.52, 0);
          let r = (e) => [
            0.34 * Math.sin(Math.max(0, e) * 2.05) - 0.55 * Math.max(0, e - 0.62) ** 1.5,
            0.05 * Math.sin(e * 7),
          ];
          for (let e = 0; e < n.count; e++) {
            let t = n.getY(e),
              [i, a] = r(t),
              o = Math.atan2(n.getZ(e), n.getX(e)),
              s = 1 + 0.22 * Math.sin(o * 2 + t * 9);
            n.setXYZ(e, n.getX(e) * s + i, t, n.getZ(e) * s + a);
          }
          e(t, 7030054, { top: 1.25, bot: 0.62 });
          for (let [t, n, i] of [
            [0.2, 0.4, 0.17],
            [0.38, 2.7, 0.15],
            [0.55, 5.2, 0.16],
            [0.72, 1.3, 0.13],
            [0.88, 3.6, 0.11],
          ]) {
            let [a, o] = r(t);
            e(
              uu(0.032, i, 5)
                .rotateZ(-1.15)
                .rotateY(-n)
                .translate(a + Math.cos(n) * 0.09, t + 0.02, o + Math.sin(n) * 0.09),
              pl,
              { top: 1, bot: 0.8 },
            );
          }
          for (let [t, n] of [
            [0.3, 4.2],
            [0.66, 0.2],
            [0.98, 2.2],
          ]) {
            let [i, a] = r(t);
            e(
              cu(
                [
                  [0, 0],
                  [0.055, 0.06],
                  [0.05, 0.13],
                  [0, 0.2],
                  [-0.05, 0.13],
                  [-0.055, 0.06],
                ],
                0.012,
                0.004,
              )
                .rotateX(-0.9)
                .rotateY(n)
                .translate(i, t, a),
              8103994,
              { top: 1.2, bot: 0.8 },
            );
          }
        }),
      34,
    ],
    tlava: [
      () =>
        su((e) => {
          e(Sl(new pe(0.24, 1), 0.02, 3), 0xffa030, { glow: 1.1, top: 1, bot: 0.9 });
          for (let t = 0; t < 13; t++) {
            let n = 1 - ((t + 0.5) / 13) * 2,
              r = Math.sqrt(1 - n * n),
              i = t * 2.39996;
            e(
              Sl(new oe(0.105 + (t % 3) * 0.014), 0.014, t)
                .scale(1.1, 1.1, 0.62)
                .lookAt(xl.set(Math.cos(i) * r, n, Math.sin(i) * r))
                .translate(Math.cos(i) * r * 0.215, n * 0.215, Math.sin(i) * r * 0.215),
              t % 2 ? 3810850 : 4993835,
              { top: 1.2, bot: 0.8 },
            );
          }
        }),
      4,
    ],
    tribbe: [
      () =>
        su((e) => {
          e(Cl(0.115, 1.5, 0.3, 14).scale(1, 1, 0.6), 0xd8f2ea, { top: 1.1, bot: 0.8, glow: 0.05 });
          for (let [t, n] of [
            [0.42, 0.2],
            [0.72, 0.16],
            [0.98, 0.12],
          ]) {
            let r = 0.3 * Math.sin((t / 1.5) * Math.PI * 0.95) + 0.075 * (1 - t / 1.5);
            e(
              du(0.03, n, 0.05)
                .rotateZ(0.12 - t * 0.35)
                .translate(r + 0.01, t, 0),
              vl,
              { glow: 0.8, top: 1, bot: 1 },
            );
          }
          e(
            Sl(lu(0.13, 0.1, 0.13, 7), 0.01, 1)
              .scale(1, 1, 0.75)
              .translate(0, 0.02, 0),
            dl,
            { top: 1.2 },
          );
        }),
      12,
    ],
  },
  tu = 40,
  nu = 0.1,
  ru = 3,
  iu = `gnome-mage`,
  au = class {
    constructor(e) {
      ((this.scene = e),
        (this.echoes = new ms(e, iu, 9)),
        (this.elders = new ms(e, `orc-shaman`, 2)),
        (this.sets = new Map()),
        (this.meshes = []));
      for (let t of e.children.filter((e) => e.name === iu)) {
        let e = t.children.filter((e) => e.isSkinnedMesh && e.castShadow),
          n = t.children
            .filter((e) => /^weapon_/.test(e.name))
            .flatMap((e) => e.children.filter((e) => e.isMesh && e.castShadow));
        if (!e.length) continue;
        let r = Array.from({ length: ru }, () =>
          [...e, ...n].map((e) => {
            let t = e.isSkinnedMesh ? new et(e.geometry, e.material) : new yn(e.geometry, e.material);
            return (
              e.isSkinnedMesh && ((t.bindMode = `detached`), t.bind(e.skeleton, new Et())),
              (t.name = `vfx speilbilde`),
              (t.userData.src = e),
              (t.castShadow = t.receiveShadow = !0),
              (t.frustumCulled = !1),
              (t.matrixAutoUpdate = t.matrixWorldAutoUpdate = !1),
              (t.visible = !1),
              this.meshes.push(t),
              t
            );
          }),
        );
        this.sets.set(t, {
          images: r,
          body: e,
          film: e.map((e) => new Float32Array(tu * e.skeleton.bones.length * 16)),
          at: new Float32Array(120),
          n: 0,
          head: 0,
          wait: 0,
        });
      }
    }
    begin(e) {
      for (let e of this.meshes) e.visible = !1;
      for (let e of this.elders.sets.values()) for (let t of e) for (let e of t.meshes) e.visible = !1;
      for (let [t, n] of this.sets) {
        if (((n.wait -= e), n.wait > 0)) continue;
        n.wait = nu;
        let r = n.head;
        (n.body.forEach((e, t) => {
          let i = n.film[t],
            a = e.skeleton.bones;
          for (let e = 0; e < a.length; e++) i.set(a[e].matrixWorld.elements, (r * a.length + e) * 16);
        }),
          n.at.set([t.position.x, t.position.y, t.position.z], r * 3),
          (n.head = (r + 1) % tu),
          (n.n = Math.min(tu, n.n + 1)));
      }
    }
    finish(e) {
      this.echoes.update(e);
    }
    image(e, t, n) {
      let r = this.sets.get(e);
      if (r && e.visible)
        for (let e of r.images[t])
          (e.isSkinnedMesh
            ? e.matrixWorld.copy(n)
            : e.matrixWorld.multiplyMatrices(n, e.userData.src.matrixWorld),
            (e.visible = e.userData.src.visible));
    }
    elder(e, t, n, r, i, a) {
      let o = this.elders.sets.get(e)?.[t];
      if (o && e.visible) {
        o.value.set(i, r, a, 0);
        for (let e of o.meshes) {
          let t = e.userData.src.skeleton.bones,
            r = e.skeleton.bones;
          for (let e = 0; e < t.length; e++) r[e].matrixWorld.copy(t[e].matrixWorld);
          (e.matrixWorld.copy(n), (e.visible = !0));
        }
      }
    }
    length(e) {
      return this.sets.get(e)?.n ?? 0;
    }
    where(e, t, n) {
      let r = this.sets.get(e),
        i = (r.head - 1 - t + 80) % tu;
      return n.fromArray(r.at, i * 3);
    }
    hold(e, t) {
      let n = this.sets.get(e);
      n && (n.wait = t);
    }
    clear(e) {
      let t = this.sets.get(e);
      t && ((t.n = 0), (t.wait = 0));
    }
    pose(e, t, n) {
      let r = this.sets.get(e),
        i = (r.head - 1 - n + 80) % tu;
      for (let e of t.meshes) {
        let t = r.body.indexOf(e.userData.src),
          n = r.film[t],
          a = e.skeleton.bones;
        for (let e = 0; e < a.length; e++) a[e].matrixWorld.fromArray(n, (i * a.length + e) * 16);
        e.visible = !0;
      }
    }
    stamp(e, t, { life: n = 0.5, k: r = 1, ramp: i = w.arcane } = {}) {
      let a = this.echoes.sets.get(e);
      if (!a || !this.length(e)) return null;
      let o = a.find((e) => !e.on) ?? a.reduce((e, t) => (e.t / e.life > t.t / t.life ? e : t));
      return (
        (o.on = !0),
        (o.t = 0),
        (o.life = n),
        (o.k = r),
        (o.value.z = i),
        o.p.set(0, 0, 0),
        o.v.set(0, 0, 0),
        this.pose(e, o, t),
        o
      );
    }
    dispose() {
      (this.echoes.dispose(), this.elders.dispose());
    }
  },
  ou = new _e();
function su(e) {
  let t = [];
  return (
    e(
      (
        e,
        n,
        {
          glow: r = 0,
          metal: i = 0,
          speil: a = 0,
          duk: o = null,
          top: s = 1.12,
          bot: c = 0.62,
          rund: l = !1,
        } = {},
      ) => {
        e.index && (e = e.toNonIndexed());
        for (let t in e.attributes) t !== `position` && !(t === `normal` && l) && e.deleteAttribute(t);
        (l || e.computeVertexNormals(), e.computeBoundingBox());
        let { min: u, max: d } = e.boundingBox,
          f = e.attributes.position,
          p = f.count,
          m = new Float32Array(p * 3),
          h = new Float32Array(p * 4);
        ou.set(n);
        for (let e = 0; e < p; e++) {
          let t = (f.getY(e) - u.y) / Math.max(0.001, d.y - u.y),
            n = c + (s - c) * t;
          (m.set([ou.r * n, ou.g * n, ou.b * n], e * 3),
            h.set([r, i, a, o ? o(f.getX(e), f.getY(e), f.getZ(e)) : 0], e * 4));
        }
        return (
          e.setAttribute(`color`, new ot(m, 3)),
          e.setAttribute(`mat`, new ot(h, 4)),
          t.push(e),
          e
        );
      },
    ),
    sn(t)
  );
}
var cu = (e, t, n = 0.012, r = null) => {
    let i = new me();
    if ((e.forEach((e, t) => (t ? i.lineTo(...e) : i.moveTo(...e))), r)) {
      let e = new ve();
      (r.forEach((t, n) => (n ? e.lineTo(...t) : e.moveTo(...t))), e.closePath(), i.holes.push(e));
    }
    let a = new Ct(i, {
      depth: t,
      bevelEnabled: n > 0,
      bevelSize: n,
      bevelThickness: n,
      bevelSegments: 1,
    });
    return (a.translate(0, 0, -t / 2), a);
  },
  lu = (e, t, n, r = 8) => new xe(e, t, n, r),
  uu = (e, t, n = 6) => new Sn(e, t, n),
  du = (e, t, n) => new vt(e, t, n),
  fu = (e, t = 10, n = 7) => new Ce(e, t, n),
  pu = (e, t, n = 6, r = 24, i = 6.2832) => new ee(e, t, n, r, i),
  mu = null;
function hu() {
  let e = new c({ roughness: 0.8, metalness: 0, side: 2 });
  e.name = `vfx ting`;
  let t = y(`ia`, `vec4`),
    n = y(`color`, `vec3`),
    i = y(`mat`, `vec4`),
    a = hn(`vec4`, `vtG`);
  ((e.positionNode = fe(() => {
    a.assign(t);
    let e = u.toConst(),
      n = ar.mul(6.5).add(e.x.add(e.z).mul(4.5)).sub(e.y.mul(2)).add(t.w.mul(9)).toConst();
    return e.add(
      S(rt(n), rt(n.mul(0.7)).mul(0.25), on(n.mul(0.83)))
        .mul(i.w)
        .mul(0.085),
    );
  })()),
    (e.maskNode = mt(a.z.add(0.01))
      .oneMinus()
      .add(0.02)
      .greaterThan(mt(be(p.xy).add(Tn.phase)))),
    (e.maskShadowNode = it(!0)));
  let o = le,
    s = wr.noise.sample(pt(o.x.add(o.z).mul(1.6).add(a.w), o.y.mul(0.9))),
    l = ie(r).toConst(),
    d = ie(Tn.pos.sub(tr)).toConst(),
    f = _t(tt(ln(l, d)), 0, 1)
      .oneMinus()
      .pow(2)
      .toConst();
  ((e.colorNode = n.mul(s.r.mul(0.5).add(0.72)).mul(i.z.mul(0.75).oneMinus())),
    (e.roughnessNode = ye(0.82, 0.3, i.y)),
    (e.metalnessNode = i.y.mul(0.3)));
  let m = g(d.negate(), l).toConst(),
    h = ye(
      S(0.16, 0.2, 0.3),
      S(0.46, 0.68, 1),
      x(-0.75, 0.55, m.y.add(o.y.mul(0.5)).add(s.g.sub(0.5).mul(0.3))),
    ),
    _ = mt(o.x.mul(0.55).add(o.y.mul(0.42)).sub(ar.mul(0.42)).add(a.w))
      .sub(0.5)
      .abs()
      .toConst(),
    v = x(0.075, 0.02, _).add(x(0.03, 0.008, _.sub(0.12).abs()).mul(0.6));
  return (
    (e.emissiveNode = n
      .mul(i.x)
      .mul(3.4)
      .mul(a.y.mul(0.8).add(1))
      .mul(
        rt(ar.mul(3.2).add(a.w.mul(20)))
          .mul(0.18)
          .add(1),
      )
      .add(
        h
          .mul(0.62)
          .add(S(1.7, 1.9, 2.3).mul(v))
          .mul(i.z),
      )
      .add(
        fr(a.z, 1)
          .mul(a.y)
          .mul(f.mul(1.1).add(0.16).add(i.z.mul(0.7))),
      )
      .add(S(3.4, 0.75, 0.05).mul(a.x).mul(s.g.mul(1.4).add(0.2)))),
    e
  );
}
var gu = 0xa9b3c6,
  _u = 5923960,
  vu = 8014376,
  yu = 4860442,
  bu = 0xa82a18,
  xu = 0xd9a033,
  Su = 0xeadbb5,
  Cu = () =>
    su((e) => {
      e(lu(0.03, 0.036, 1.05, 7), vu);
      for (let t of [-0.42, -0.34, -0.26, 0.06]) e(lu(0.043, 0.043, 0.045, 7).translate(0, t, 0), yu);
      e(uu(0.05, 0.12, 6).rotateX(Math.PI).translate(0, -0.57, 0), gu, { metal: 1 });
      let t = (e) => e.rotateY(-Math.PI / 2);
      (e(
        t(
          cu(
            [
              [-0.06, 0.2],
              [0.14, 0.22],
              [0.28, 0.4],
              [0.36, 0.5],
              [0.42, 0.3],
              [0.42, 0.1],
              [0.34, -0.1],
              [0.24, 0.02],
              [0.12, 0.1],
              [-0.06, 0.1],
            ],
            0.05,
            0.02,
          ),
        ),
        _u,
        { metal: 1, top: 1.3, bot: 0.9 },
      ),
        e(
          t(
            cu(
              [
                [0.36, 0.53],
                [0.46, 0.31],
                [0.46, 0.09],
                [0.34, -0.14],
                [0.385, 0.1],
                [0.385, 0.3],
              ],
              0.03,
              0.012,
            ),
          ),
          0xdfe8f6,
          { metal: 1, glow: 0.05, top: 1.1, bot: 1 },
        ),
        e(
          uu(0.055, 0.24, 5)
            .rotateX(-Math.PI / 2)
            .translate(0, 0.15, -0.17),
          gu,
          { metal: 1 },
        ),
        e(uu(0.045, 0.16, 5).translate(0, 0.6, 0), gu, { metal: 1 }),
        e(du(0.075, 0.04, 0.2).translate(0, 0.15, 0.05), bu));
    }),
  wu = () =>
    su((e) => {
      e(lu(0.47, 0.47, 0.05, 20).rotateX(Math.PI / 2), 9058850, { top: 1, bot: 0.7 });
      for (let t = 0; t < 4; t++)
        e(
          du(0.018, 0.86 - Math.abs(t - 1.5) * 0.14, 0.012).translate((t - 1.5) * 0.2, 0, 0.03),
          3807760,
        );
      (e(pu(0.47, 0.048, 6, 26), gu, { metal: 1, top: 1.25, bot: 0.8 }),
        e(du(0.92, 0.085, 0.03).translate(0, 0, 0.035), gu, { metal: 1 }),
        e(du(0.085, 0.92, 0.03).translate(0, 0, 0.035), gu, { metal: 1 }),
        e(fu(0.15, 10, 6).scale(1, 1, 0.62).translate(0, 0, 0.05), 0xaab4c6, { metal: 1, top: 1.3 }),
        e(
          uu(0.055, 0.17, 6)
            .rotateX(Math.PI / 2)
            .translate(0, 0, 0.2),
          Su,
        ));
      for (let t = 0; t < 8; t++) {
        let n = ((t + 0.5) / 8) * 6.2832;
        e(fu(0.034, 6, 4).translate(Math.cos(n) * 0.36, Math.sin(n) * 0.36, 0.04), xu, { metal: 1 });
      }
      for (let t of [-1, 1])
        e(
          uu(0.05, 0.24, 6)
            .rotateZ(-t * 0.95)
            .translate(t * 0.42, 0.42, 0.02),
          Su,
        );
    }),
  Tu = (e, t, n = 0.3) => [
    [-e + n * e, -t],
    [e - n * e, -t],
    [e, -t + n * e],
    [e, t - n * e],
    [e - n * e, t],
    [-e + n * e, t],
    [-e, t - n * e],
    [-e, -t + n * e],
  ],
  Eu = () =>
    su((e) => {
      (e(cu(Tu(0.36, 0.5), 0.07, 0.015, Tu(0.29, 0.43)), 5857914, { metal: 1, top: 1.35, bot: 0.8 }),
        e(cu(Tu(0.3, 0.44), 0.03, 0), 0xffffff, { speil: 1, metal: 1 }));
      for (let t of [-1, 1])
        (e(
          uu(0.06, 0.2, 4)
            .rotateZ(t < 0 ? Math.PI : 0)
            .translate(0, t * 0.62, 0),
          xu,
          { metal: 1 },
        ),
          e(
            uu(0.04, 0.14, 4)
              .rotateZ((-t * Math.PI) / 2)
              .translate(t * 0.44, 0, 0),
            xu,
            { metal: 1 },
          ));
      for (let t of [-1, 1])
        for (let n of [-1, 1]) e(fu(0.03, 6, 4).translate(t * 0.3, n * 0.42, 0.045), xu, { metal: 1 });
    }),
  ed = () =>
    su((e) => {
      e(new xe(1, 1, 0.2, 26, 1, !0), 9410728, { metal: 1, top: 1.25, bot: 0.8 });
      for (let t of [-0.1, 0.1])
        e(
          pu(1.01, 0.04, 5, 26)
            .rotateX(Math.PI / 2)
            .translate(0, t, 0),
          _u,
          { metal: 1, top: 1.2, bot: 1 },
        );
      for (let t = 0; t < 9; t++) {
        let n = (t / 9) * 6.2832;
        e(
          uu(0.085, 0.16, 5)
            .rotateX(Math.PI / 2)
            .rotateY(Math.PI / 2 - n)
            .translate(Math.cos(n) * 1.07, 0, Math.sin(n) * 1.07),
          t % 3 ? gu : 0xff7a22,
          { metal: 1, glow: t % 3 ? 0 : 0.5 },
        );
      }
    }),
  td = () =>
    su((e) => {
      (e(lu(0.022, 0.028, 1.6, 6).translate(0, 0.8, 0), vu),
        e(uu(0.05, 0.2, 4).translate(0, 1.7, 0), xu, { metal: 1 }),
        e(lu(0.035, 0.035, 0.05, 6).translate(0, 1.52, 0), xu, { metal: 1 }));
      let t = (t, n, r, i, a, o) => {
        let s = new Cn(1, 1, 8, 2),
          c = s.attributes.position;
        for (let e = 0; e < c.count; e++) {
          let i = c.getX(e) + 0.5,
            a = c.getY(e) + 0.5,
            s = o * (1 - 0.32 * (1 - Math.abs(a - 0.5) * 2));
          c.setXYZ(e, i * s, t + (n - t) * a + (0.5 - a) * i * 0.16, r);
        }
        e(s, i, { glow: a, duk: (e) => Math.min(1, e * 1.6), top: 1.1, bot: 0.8 });
      };
      t(1, 1.5, 0, 0xc22814, 0.1, 0.72);
      for (let e of [-0.012, 0.012]) t(1.2, 1.3, e, 0xffb63a, 0.35, 0.62);
    }),
  nd = { v: 0 },
  rd = class extends cc {
    draw(e, t, n, r = 0, i = 0, a = 0, o = 0) {
      super.draw(e, t, n, n, n, r, i, a + nd.v, o);
    }
    draw3(e, t, n, r, i, a = 0, o = 0, s = 0, c = 0) {
      super.draw(e, t, n, r, i, a, o, s + nd.v, c);
    }
  },
  id = () =>
    su((e) => {
      e(lu(0.05, 0.07, 3.3, 8).translate(0, 1.55, 0), vu);
      for (let t of [0.9, 1, 2.75, 2.86])
        e(lu(0.085, 0.085, 0.06, 8).translate(0, t, 0), xu, { metal: 1 });
      (e(
        lu(0.045, 0.045, 1.5, 7)
          .rotateZ(Math.PI / 2)
          .translate(0, 3, 0.06),
        vu,
        { top: 1, bot: 0.8 },
      ),
        e(uu(0.11, 0.42, 4).translate(0, 3.45, 0), gu, { metal: 1, top: 1.3 }),
        e(lu(0.12, 0.08, 0.1, 6).translate(0, 3.2, 0), xu, { metal: 1 }));
      for (let t of [-1, 1])
        (e(
          uu(0.075, 0.42, 6)
            .rotateZ(-t * 1.1)
            .translate(t * 0.9, 3.08, 0.06),
          Su,
          { bot: 0.8 },
        ),
          e(
            lu(0.07, 0.07, 0.07, 7)
              .rotateZ(Math.PI / 2)
              .translate(t * 0.72, 3, 0.06),
            xu,
            { metal: 1 },
          ),
          e(
            uu(0.05, 0.3, 6)
              .rotateZ(-t * 0.7)
              .translate(t * 0.13, 3.3, 0),
            Su,
          ));
      for (let t = 0; t < 6; t++) {
        let n = (t / 6) * 6.2832;
        e(
          new oe(0.13 + (t % 3) * 0.03)
            .scale(1, 0.7, 1)
            .translate(Math.cos(n) * 0.17, 0.03, Math.sin(n) * 0.17),
          9271913,
        );
      }
    }),
  ad = () =>
    su((e) => {
      let t = 0.62,
        n = 1.75,
        r = (e, t) => Math.min(2.6, Math.max(0, -t) * 1.7),
        i = new Cn(t * 2, n, 12, 16).translate(0, -0.875, 0),
        a = i.attributes.position;
      for (let e = 0; e < a.count; e++) {
        let r = -a.getY(e) / n,
          i = (a.getX(e) / t + 1) / 2,
          o = Math.abs(((i * 3 + 0.5) % 1) - 0.5) * 2;
        (r > 0.8 && a.setY(e, a.getY(e) - ((r - 0.8) / 0.2) * 0.34 * o),
          a.setX(e, a.getX(e) * (1 - 0.06 * r)));
      }
      e(i, 0xa81e10, { duk: r, top: 1.05, bot: 0.62 });
      let o = (t, n, i = {}) => {
          for (let a of [-0.016, 0.016])
            e(t.clone().translate(0, 0, a), n, { duk: r, top: 1.05, bot: 0.85, ...i });
        },
        s = (e) => new er(new me(e.map(([e, t]) => new ue(e, t))));
      for (let e of [-1, 1]) {
        o(new Cn(0.06, n * 0.86, 1, 12).translate(e * t * 0.88, -0.77, 0), xu);
        let r = (t) => t.rotateZ(e * 0.62).translate(0, -0.78, e * 0.003);
        (o(r(new Cn(0.075, 1.02, 1, 8)), 0xe8c25a),
          o(
            r(
              s(
                [
                  [0, 0.5],
                  [e * 0.13, 0.5],
                  [e * 0.34, 0.62],
                  [e * 0.4, 0.4],
                  [e * 0.34, 0.14],
                  [e * 0.13, 0.28],
                  [0, 0.28],
                ].map(([e, t]) => [e * -1, t]),
              ),
            ),
            0xf4dc92,
          ));
      }
      o(new Cn(t * 1.9, 0.07, 10, 1).translate(0, -0.08, 0), xu);
    }),
  od = () =>
    su((e) => {
      (e(
        cu(
          [
            [0, -0.12],
            [0.2, 0.5],
            [0.3, 1.9],
            [0.52, 2.62],
            [-0.04, 2.36],
            [-0.05, 0.4],
          ],
          0.05,
          0.03,
        ),
        5909e3,
        { top: 1, bot: 0.8 },
      ),
        e(
          cu(
            [
              [0.015, 0.06],
              [0.15, 0.55],
              [0.24, 1.92],
              [0.41, 2.47],
              [0.02, 2.28],
              [0.005, 0.5],
            ],
            0.12,
            0.03,
          ),
          0xf2a81e,
          { metal: 0.6, glow: 0.2, top: 1.15, bot: 0.95 },
        ),
        e(
          cu(
            [
              [0.05, 0.4],
              [0.105, 0.7],
              [0.15, 1.9],
              [0.2, 2.2],
              [0.1, 2.14],
              [0.06, 0.8],
            ],
            0.19,
            0.01,
          ),
          0xffe39a,
          { glow: 0.42, top: 1.1, bot: 1 },
        ));
    }),
  sd = {},
  cd = {
    seier: [od, 12],
    oks: [Cu, 10],
    skjold: [wu, 8],
    speil: [Eu, 12],
    band: [ed, 9],
    vimpel: [td, 8],
    stang: [id, 4],
    fane: [ad, 4],
  },
  ld = null;
function ud() {
  if (ld) return ld;
  ((mu ??= hu()), (ld = {}));
  for (let [e, [t, n]] of Object.entries({ ...cd, ...el, ...eu }))
    ld[e] = new rd(`ting ` + e, n, (sd[e] ??= t()), mu);
  return ld;
}
function dd(e) {
  let t = new Map();
  for (let n of e.children) {
    let e = {};
    for (let t of [`r`, `l`]) {
      let r = n.children
        .find((e) => e.name === `weapon_` + t)
        ?.children.filter((e) => e.isMesh && e.castShadow);
      r?.length &&
        (e[t] = r.map((e) => {
          let t = new yn(e.geometry, e.material);
          return (
            (t.name = `vfx eget våpen`),
            (t.visible = !1),
            (t.castShadow = !0),
            (t.frustumCulled = !1),
            (t.userData.s = e.scale.x),
            t
          );
        }));
    }
    e.r && t.set(n, e);
  }
  return t;
}
var fd = class {
    constructor() {
      ((this.on = !1),
        (this.v = [O(), O(), O(), O()]),
        (this.f = new Float32Array(8)),
        (this.q = new Tt()),
        (this.a = null));
    }
  },
  pd = ca({
    quad: 2,
    ramp: `dust`,
    bright: 0,
    base: 0.62,
    color: 1707272,
    life: 10,
    grow: 0.12,
    fade: 0.5,
  }),
  md = class {
    constructor(e) {
      ((this.fx = e),
        Object.assign(this, ud()),
        (this.forms = Object.values(ud())),
        (this.plays = Array.from({ length: 48 }, () => new fd())),
        (this.weapons = dd(e.engine.scene)),
        (this.wm = [...this.weapons.values()].flatMap((e) => [...(e.r ?? []), ...(e.l ?? [])])),
        (this.kopi = new au(e.engine.scene)),
        (this.meshes = [...this.forms.map((e) => e.mesh), ...this.wm, ...this.kopi.meshes]));
    }
    begin() {
      this.kopi.begin(this.fx.dt);
      for (let e of this.forms) e.begin();
      for (let e of this.wm) e.visible = !1;
      for (let e of this.plays)
        e.on &&
          ((e.t += this.fx.dt),
          e.t >= e.dur
            ? ((e.on = !1), e.end?.(this.fx, e), (e.a = null))
            : e.fn(this.fx, e, this.fx.dt));
    }
    finish(e) {
      for (let e of this.forms) e.finish();
      this.kopi.finish(e);
    }
    play(e, t, n = null, r = null) {
      let i = this.plays.find((e) => !e.on) ?? this.plays[0];
      return ((i.on = !0), (i.t = 0), (i.dur = e), (i.fn = t), (i.a = n), (i.end = r), i.f.fill(0), i);
    }
    weapon(e, t, n, r) {
      let i = this.weapons.get(e)?.[t];
      if (!i) return !1;
      for (let e of i)
        (e.position.copy(n), e.quaternion.copy(r), e.scale.setScalar(e.userData.s), (e.visible = !0));
      return !0;
    }
    shade(e, t, n, r) {
      return e.keep(this.fx.ground.put(pd, t.x, t.y, t.z, n, { life: r }), this.fx.ground);
    }
    dispose() {
      this.kopi.dispose();
      for (let e of this.plays) ((e.on = !1), (e.a = null));
    }
  },
  hd = (e) => {
    let t = (e.ting = new md(e));
    e.extra.push(t);
  },
  gd = [`feet`, `chest`, `head`, `overhead`, `hand_r`, `hand_l`, `weapon_r`, `weapon_l`],
  _d = {
    'orc-warrior': { r: [0.62, 1.42], f: 0.3 },
    'orc-shaman': { r: [0.42, 1.05], f: 0.05 },
    'undead-rogue': { r: [0.1, 0.54], l: [0.1, 0.54], f: 0.04 },
    'gnome-mage': { r: [0.2, 0.52], f: 0 },
    'human-paladin': { r: [0.45, 0.95], f: 0.1 },
  },
  vd = {
    'orc-warrior': `stål`,
    'human-paladin': `stål`,
    'orc-shaman': `ringbrynje`,
    'undead-rogue': `lær`,
    'gnome-mage': `stoff`,
  },
  yd = 0.5,
  bd = 64,
  xd = 64,
  Sd = null;
function Cd(e) {
  if (Sd?.engine === e) return Sd;
  let t = {
    engine: e,
    warps: new da(24, 1),
    ground: new la(`flate`, 64, 2),
    circles: new la(`sirkel`, 48, 3),
    crystals: new ya(`krystaller`, 320, 5, ga(3)),
    blocks: new ya(`isblokk`, 6, 6, _a()),
    puffs: new _i(640, 10),
    hammers: lo(6),
    shields: uo(4),
    plates: new cs(40),
    shells: new Ea(12, 24),
    glow: new li(`glød`, 3072, 26),
    strips: new xi(5200, 28),
    debris: new wa(160),
    meteors: new po(3),
    totems: new ho(3),
    irons: new wa(96, { geometry: lc(), metal: !0 }),
    links: new cc(`lenker`, 160, lc(), uc()),
    slabs: new cc(`jordheller`, 24, dc(), fc()),
    rocks: new gc(40),
    banners: new yc(4),
  };
  return (
    (t.slabs.rocks = t.rocks),
    (t.masks = new oo(`åndemaske`, 3, _c(), ho.mat)),
    (t.meshes = [
      t.warps,
      t.ground,
      t.circles,
      t.crystals,
      t.blocks,
      t.puffs,
      t.shells,
      t.glow,
      t.strips,
      t.debris,
      t.irons,
      t.links,
      t.slabs,
      t.banners,
    ]
      .map((e) => e.mesh)
      .concat(
        t.rocks.meshes,
        t.masks.all,
        t.plates.meshes,
        t.meteors.all,
        t.totems.all,
        t.hammers.all,
        t.shields.all,
      )),
    (Sd = t)
  );
}
var wd = class {
    constructor(e, t, n) {
      ((this.u = e),
        (this.id = e.id),
        (this.view = t),
        (this.klass = e.klass),
        (this.base = 1 + n * 8),
        (this.p = gd.map(() => O())),
        (this.root = O()),
        (this.back = {}),
        (this.wb = { r: O(), l: O() }),
        (this.wt = { r: O(), l: O() }),
        (this.wp = { r: O(), l: O() }),
        (this.trail = { r: null, l: null }),
        (this.hidden = !1),
        (this.h = t?.height ?? e.height),
        (this.yaw = e.yaw),
        (this.k = this.h / 2.1),
        (this.step = 0),
        (this.foot = 1),
        (this.last = O(e.pos.x, e.pos.y, e.pos.z)),
        (this.speed = 0),
        (this.vel = O()),
        (this.air = !1),
        (this.swept = 0),
        (this.armor = e.klass === `orc-warrior` ? us(t) : null));
    }
    a(e) {
      return this.base + e;
    }
    get dir() {
      return Ed.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    }
  },
  Td = O(),
  Ed = O(),
  ef = O(),
  tf = O(),
  nf = O(),
  rf = O();
function af(e) {
  let t = new Map();
  for (let n of e.children) {
    if (n.name !== `human-paladin`) continue;
    let r = n.children
      .find((e) => e.name === `weapon_l`)
      ?.children.filter((e) => e.isMesh && e.castShadow && e.geometry.attributes.uv);
    if (!r?.length) continue;
    let i = r.flatMap((t) =>
        [0, 1].map(() => {
          let n = new yn(t.geometry, t.material);
          return (
            (n.name = `vfx eget skjold`),
            (n.visible = !1),
            (n.castShadow = !0),
            (n.frustumCulled = !1),
            e.add(n),
            n
          );
        }),
      ),
      a = r.length;
    t.set(n, {
      all: i,
      n: 0,
      begin() {
        this.n = 0;
      },
      draw(e, t, n) {
        for (let r = 0; r < a; r++) {
          let a = i[r * 2 + this.n];
          if (!a) return;
          (a.position.copy(e), a.quaternion.copy(t), a.scale.setScalar(n), (a.visible = !0));
        }
        this.n++;
      },
      finish() {
        i.forEach((e, t) => {
          t % 2 >= this.n && (e.visible = !1);
        });
      },
    });
  }
  return t;
}
var of = class {
    constructor(e, { viewOf: t, arena: n }) {
      ((this.engine = e), (this.viewOf = t), (this.arena = n), br(n?.dust));
      let r = Cd(e);
      (Object.assign(this, r), (this.sys = r));
      for (let t of r.meshes) e.scene.add(t);
      ((this.echoes = new ms(e.scene, `undead-rogue`, 5)),
        (this.skins = new oc(e.scene, Object.keys(_d))),
        (this.own = af(e.scene)),
        (this.actors = new Map()),
        (this.now = ar.value),
        (this.dt = 1 / 60),
        (this.playerId = null),
        (this.puffs.gy = (e, t) => this.gy(e, t)),
        (this.free = 0),
        (this.tasks = Array.from({ length: 128 }, () => ({
          at: 1 / 0,
          fn: null,
          a: null,
          b: null,
          c: null,
        }))),
        (this.nTasks = 0),
        (this.lights = new Set()),
        (this.q = 1),
        (this.cam = nf),
        (this.puffs.eye = nf),
        (this.rocks.gy = (e, t) => this.gy(e, t)),
        (this.nearK = 1),
        (this.shakeLeft = 0),
        (this.calm = null),
        (or.value = 1),
        (this.stats = { ms: 0 }),
        (this.isHidden = (e) => {
          for (let t of this.actors.values())
            if (t.view?.root === e) return t.hidden || (t.u.stealth && t.id !== this.playerId);
          return !1;
        }),
        (this.extra = []),
        hd(this));
      for (let t of this.extra) for (let n of t.meshes) e.scene.add(n);
    }
    gy(e, t) {
      return this.arena?.heightAt?.(e, t) ?? 0;
    }
    floor(e, t = O()) {
      return t.set(e.x, this.gy(e.x, e.z), e.z);
    }
    actor(e) {
      return e == null ? null : (this.actors.get(e) ?? null);
    }
    fresh(e) {
      if (!e) return;
      let t = e.u.pos,
        n = t.x - e.root.x,
        r = t.y - e.root.y,
        i = t.z - e.root.z;
      if (!(n * n + i * i < 6)) {
        (e.root.set(t.x, t.y, t.z), e.last.copy(e.root), (e.moved = 0));
        for (let t = 0; t < e.p.length; t++) {
          let a = e.p[t];
          ((a.x += n), (a.y += r), (a.z += i), sr[e.base + t].set(a.x, a.y, a.z, 0));
        }
      }
    }
    after(e, t, n, r, i) {
      for (let a of this.tasks)
        if (a.fn === null)
          return ((a.at = this.now + e), (a.fn = t), (a.a = n), (a.b = r), (a.c = i), a);
      return null;
    }
    freeAnchor(e) {
      let t = bd + (this.free = (this.free + 1) % xd);
      return (sr[t].set(e.x, e.y, e.z, 0), t);
    }
    setAnchor(e, t, n = 0) {
      sr[e].set(t.x, t.y, t.z, n);
    }
    screens(e, t, n, r = null, i = null) {
      let a = 0,
        o = this.engine.camera.matrixWorld.elements;
      rf.subVectors(e, nf);
      let s = rf.x * o[0] + rf.y * o[1] + rf.z * o[2],
        c = rf.x * o[4] + rf.y * o[5] + rf.z * o[6],
        l = -(rf.x * o[8] + rf.y * o[9] + rf.z * o[10]);
      if (l < 0.5) return 0;
      for (let e of this.actors.values()) {
        if (e === r || (i && e !== i) || e.hidden || e.u.dead) continue;
        tf.subVectors(e.p[1], nf);
        let u = -(tf.x * o[8] + tf.y * o[9] + tf.z * o[10]);
        if (u < l + 0.3) continue;
        let d = l / u,
          f = Math.abs((tf.x * o[0] + tf.y * o[1] + tf.z * o[2]) * d - s) - (t + 0.45 * e.k * d),
          p = Math.abs((tf.x * o[4] + tf.y * o[5] + tf.z * o[6] - 0.1) * d - c) - (n + 1 * e.k * d);
        a = Math.max(a, Math.min(1, Math.max(0, 0.05 - Math.max(f, p)) / 0.3));
      }
      return a;
    }
    sync(e) {
      for (let t of e.units.values())
        this.actors.has(t.id) ||
          (this.actors.set(t.id, new wd(t, this.viewOf(t.id), this.actors.size)),
          t.control === `player` && (this.playerId = t.id));
      let t = this.playerId;
      for (let n of this.actors.values()) {
        let r = n.u,
          i = r.view ?? r.pos,
          a = n.view;
        ((n.yaw = i.yaw ?? r.yaw),
          n.root.set(i.x, i.y, i.z),
          (n.hidden = r.stealth && t !== null && !e.canSee(t, r.id)),
          ef.subVectors(n.root, n.last));
        let o = Math.hypot(ef.x, ef.z);
        if (((n.moved = o > 2.5 ? 0 : o), this.dt > 0)) {
          let e = n.moved / this.dt;
          ((n.speed += (e - n.speed) * Math.min(1, this.dt * 14)),
            o <= 2.5 && n.vel.copy(ef).multiplyScalar(1 / this.dt));
        }
        n.last.copy(n.root);
        for (let e = 0; e < 6; e++) {
          let t = a?.socket?.(gd[e]);
          (e === 0
            ? n.p[0].set(i.x, this.gy(i.x, i.z) + Math.max(0, i.y), i.z)
            : t
              ? (t.matrixWorldAutoUpdate && t.updateWorldMatrix(!0, !1),
                n.p[e].setFromMatrixPosition(t.matrixWorld))
              : n.p[e].set(i.x, i.y + n.h * [0, 0.65, 0.9, 1.12, 0.5, 0.5][e], i.z),
            sr[n.base + e].set(n.p[e].x, n.p[e].y, n.p[e].z, 0));
        }
        let s = _d[n.klass] ?? _d[`orc-warrior`];
        for (let e of [`r`, `l`]) {
          let t = s[e] ?? (e === `l` ? null : s.r),
            r = e === `r` ? 6 : 7;
          if (!t) n.p[r].copy(n.p[5]);
          else {
            let i = a?.socket?.(`weapon_` + e);
            (i &&
              i !== a.root &&
              (i.matrixWorldAutoUpdate && i.updateWorldMatrix(!0, !1),
              n.wb[e].set(0, t[0], s.f * 0.3).applyMatrix4(i.matrixWorld),
              n.wt[e].set(0, t[1], s.f).applyMatrix4(i.matrixWorld),
              n.wp[e].set(0, t[1] * 0.92, s.f * 0.4).applyMatrix4(i.matrixWorld)),
              n.p[r].copy(n.wp[e]));
          }
          sr[n.base + r].set(n.p[r].x, n.p[r].y, n.p[r].z, 0);
        }
      }
    }
    update(e, t) {
      let n = performance.now();
      ((this.dt = e),
        (this.now = ar.value += e),
        nf.setFromMatrixPosition(this.engine.camera.matrixWorld),
        (this.engine.camera.matrixWorldAutoUpdate && nf.lengthSq() !== 0) ||
          nf.copy(this.engine.camera.position),
        nf.copy(this.engine.camera.position));
      let r = this.now;
      for (let e of [
        `warps`,
        `ground`,
        `circles`,
        `crystals`,
        `blocks`,
        `puffs`,
        `shells`,
        `glow`,
        `debris`,
        `irons`,
      ])
        this[e].now = r;
      ((this.strips.now = r),
        this.sync(t),
        this.links.begin(),
        this.slabs.begin(),
        this.rocks.begin(),
        this.banners.begin());
      for (let e of this.extra) e.begin?.();
      (this.masks.begin(), this.hammers.begin(), this.shields.begin());
      for (let e of this.own.values()) e.begin();
      this.plates.begin();
      for (let e of this.tasks)
        if (e.fn !== null && e.at <= r) {
          let t = e.fn,
            { a: n, b: r, c: i } = e;
          ((e.fn = null), (e.a = e.b = e.c = null), t(n, r, i));
        }
      this.stats.t0 = n;
    }
    flush() {
      let e = this.now;
      (this.warps.flush(e),
        this.ground.flush(e),
        this.circles.flush(e),
        this.crystals.flush(e),
        this.blocks.flush(e),
        this.puffs.flush(e),
        this.shells.flush(e),
        this.glow.flush(e),
        this.debris.flush(e, this.dt),
        this.irons.flush(e, this.dt),
        this.links.finish(),
        this.slabs.finish(),
        this.rocks.finish(),
        this.banners.finish());
      for (let t of this.extra) t.finish?.(this.dt, e);
      (this.masks.finish(),
        this.skins.update(this.dt, this.isHidden),
        this.hammers.finish(),
        this.shields.finish(),
        this.plates.finish());
      for (let e of this.own.values()) e.finish();
      (this.echoes.update(this.dt),
        this.strips.update(this.dt, e, nf),
        (this.stats.ms = this.stats.ms * 0.95 + (performance.now() - this.stats.t0) * 0.05));
    }
    settle(e = 0.35, t = null) {
      if (!this.calm) {
        this.calm = { t: e, left: e, then: t, done: !1 };
        for (let e of this.tasks) e.fn?.keep || (e.fn = null);
        for (let t of this.skins.sets.values()) for (let n of t.layers) ((n.goal = 0), (n.rate = 3 / e));
        this.dir.settle(e);
      }
    }
    still(e) {
      let t = this.calm;
      if (!t || t.done) return;
      t.left -= e;
      let n = Math.max(0, t.left / t.t);
      or.value = n * n * (3 - 2 * n);
      for (let e of this.lights) e.intensity *= or.value;
      if (!(t.left > 0)) {
        ((t.done = !0), this.dir.dispose(!0));
        for (let e of [...this.lights]) this.drop(e, 0.05);
        for (let e of [
          `warps`,
          `ground`,
          `circles`,
          `crystals`,
          `blocks`,
          `puffs`,
          `shells`,
          `glow`,
          `debris`,
          `irons`,
        ])
          this[e].pool.clear();
        (this.strips.clear(), (or.value = 1), t.then?.());
      }
    }
    light(e) {
      let t = this.engine.light(e);
      return (this.lights.add(t), t);
    }
    drop(e, t = 0.15) {
      e && (e.release(t), this.lights.delete(e));
    }
    flash(e, t, n, r, i) {
      this.calm ||
        (Td.copy(e),
        (Td.y = Math.max(e.y, this.gy(e.x, e.z) + 1.3)),
        this.engine.flash(Td, t, (n > 16 ? 16 + (n - 16) * 0.4 : n) * yd, r, i));
    }
    feel(e, t, n, r, { punch: i = 0, dur: a = 0.28 } = {}) {
      if (this.calm) return;
      let o = this.playerId,
        s = ef.copy(e).distanceTo(nf),
        c = Math.max(0, 1 - s / 26),
        l = t * (r === o ? 1 : n === o ? 0.62 : 0.16) * (0.35 + 0.65 * c);
      (l > 0.035 && this.engine.shake(Math.min(0.85, l), a * (0.75 + l * 0.6)),
        i && (r === o || n === o) && this.engine.punch(i * (r === o ? 1 : 0.8), a));
    }
    mine(e, t) {
      return e === this.playerId || t === this.playerId;
    }
    dispose() {
      ((or.value = 1), this.echoes.dispose(), this.skins.dispose());
      for (let e of this.extra) {
        e.dispose?.();
        for (let t of e.meshes) (this.engine.scene.remove(t), (t.visible = !1));
      }
      this.extra.length = 0;
      for (let e of this.own.values()) for (let t of e.all) this.engine.scene.remove(t);
      this.own.clear();
      for (let e of this.lights) e.release(0.01);
      this.lights.clear();
      for (let e of this.sys.meshes) (this.engine.scene.remove(e), (e.visible = !1));
      for (let e of [
        `warps`,
        `ground`,
        `circles`,
        `crystals`,
        `blocks`,
        `puffs`,
        `shells`,
        `glow`,
        `debris`,
        `irons`,
      ])
        this[e].pool.clear();
      this.strips.clear();
      for (let e of this.tasks) e.fn = null;
      this.actors.clear();
    }
  },
  M = {
    steel: 0xffe2b8,
    rage: 0xff4a1c,
    blood: 0xff2a1a,
    fire: 0xff7a1e,
    frost: 5880063,
    arcane: 9067775,
    arcblue: 5932799,
    storm: 3982079,
    leaf: 8118346,
    life: 4911264,
    holy: 0xffc24a,
    shadow: 8009176,
    poison: 8708140,
    wind: 0xc8fff6,
    spirit: 5622008,
    impact: 0xffc070,
    silence: 0xd860e0,
  },
  sf = {
    fysisk: `impact`,
    frost: `frost`,
    ild: `fire`,
    arkan: `arcane`,
    natur: `storm`,
    hellig: `holy`,
    skygge: `shadow`,
    gift: `poison`,
  },
  N = {
    spark: A({
      tile: k.streak,
      ramp: `impact`,
      mode: 1,
      shape: `cone`,
      cone: 0.75,
      v: [3, 9],
      vy: [0, 1.5],
      g: 15,
      drag: 1.4,
      life: [0.22, 0.5],
      s0: [0.07, 0.15],
      s1: [0.02, 0.04],
      stretch: 0.17,
      bounce: 0.42,
      add: 0.7,
      hold: 0.7,
      cool: 0.7,
    }),
    dash: A({
      tile: k.needle,
      ramp: `steel`,
      mode: 1,
      shape: `sphere`,
      v: [5, 9],
      drag: 7,
      life: [0.14, 0.26],
      s0: [0.3, 0.5],
      s1: [0.15, 0.25],
      stretch: 0.12,
      add: 0.5,
      hold: 0.3,
    }),
    star: A({
      tile: k.star,
      ramp: `impact`,
      life: [0.13, 0.17],
      s0: [0.4, 0.5],
      s1: [0.85, 1],
      sizePow: 3,
      add: 0.35,
      hold: 0.25,
      cool: 0.5,
    }),
    sun: A({
      tile: k.sun,
      ramp: `impact`,
      life: [0.14, 0.18],
      s0: [0.32, 0.4],
      s1: [0.7, 0.8],
      sizePow: 3,
      add: 0.3,
      hold: 0.25,
      cool: 0.5,
    }),
    spike: A({
      tile: k.spike,
      ramp: `impact`,
      life: [0.12, 0.18],
      s0: [0.45, 0.6],
      s1: [1, 1.2],
      sizePow: 4,
      add: 0.5,
      hold: 0.2,
      cool: 0.4,
    }),
    shock: A({
      tile: k.shock,
      ramp: `impact`,
      life: [0.16, 0.22],
      s0: [0.3, 0.3],
      s1: [1.1, 1.2],
      sizePow: 3,
      add: 0.4,
      hold: 0.1,
      cool: 0.5,
    }),
    halo: A({
      tile: k.halo,
      ramp: `impact`,
      life: [0.2, 0.28],
      s0: [0.8, 0.9],
      s1: [1.2, 1.3],
      soft: !0,
      add: 1,
      bright: 0.35,
      fadeIn: 0.05,
    }),
    glint: A({
      tile: k.glint,
      ramp: `holy`,
      life: [0.35, 0.7],
      s0: [0.06, 0.16],
      s1: [0.03, 0.08],
      add: 0.8,
      hold: 0.45,
      spin: 1.5,
      shape: `sphere`,
      r: [0.1, 0.5],
      flick: 0.4,
      fadeIn: 0.2,
      rot: 0,
    }),
    ringUp: A({
      tile: k.ring,
      ramp: `impact`,
      life: [0.2, 0.26],
      s0: [0.25, 0.25],
      s1: [0.8, 0.88],
      sizePow: 3,
      add: 0.35,
      hold: 0.1,
      wob: 0.05,
      alpha: 0.75,
      cool: 0.45,
    }),
    cut: A({
      tile: k.line,
      ramp: `steel`,
      life: [0.16, 0.2],
      s0: [1, 1.1],
      s1: [1.35, 1.45],
      sizePow: 5,
      stretch: 0.25,
      add: 0.45,
      hold: 0.25,
      cool: 0.4,
    }),
    slash: A({
      tile: k.slash,
      ramp: `steel`,
      life: [0.18, 0.22],
      s0: [0.55, 0.6],
      s1: [0.8, 0.85],
      sizePow: 4,
      add: 0.35,
      hold: 0.25,
      cool: 0.4,
    }),
    drop: A({
      tile: k.fat,
      ramp: `blood`,
      mode: 1,
      shape: `cone`,
      cone: 0.6,
      v: [2, 5.5],
      vy: [0.5, 2],
      g: 13,
      drag: 0.8,
      life: [0.35, 0.6],
      s0: [0.05, 0.11],
      s1: [0.03, 0.05],
      stretch: 0.14,
      add: 0.05,
      hold: 0.7,
      bounce: 0.05,
      cool: 0.2,
    }),
    flame: A({
      tile: k.flame,
      ramp: `fire`,
      mode: 3,
      life: [0.35, 0.6],
      s0: [0.24, 0.36],
      s1: [0.14, 0.2],
      stretch: 0.25,
      vy: [0.8, 1.6],
      g: -1,
      drag: 1.2,
      add: 0.45,
      hold: 0.12,
      wob: 0.22,
      shape: `ring`,
      r: [0.05, 0.25],
      cool: 0.35,
      fadeIn: 0.08,
    }),
    ember: A({
      tile: [...k.streak, ...k.diamond],
      ramp: `ember`,
      shape: `up`,
      v: [0.8, 3],
      vy: [0.5, 1.5],
      g: -0.6,
      drag: 1.1,
      life: [0.7, 1.4],
      s0: [0.025, 0.05],
      s1: [0.01, 0.02],
      turb: 0.35,
      add: 0.9,
      hold: 0.6,
      flick: 0.5,
      spin: 4,
    }),
    shard: A({
      tile: k.ice,
      ramp: `frost`,
      shape: `sphere`,
      v: [1.5, 5],
      vy: [0.5, 2.2],
      g: 11,
      drag: 0.8,
      life: [0.45, 0.85],
      s0: [0.09, 0.2],
      s1: [0.07, 0.15],
      spin: 9,
      add: 0.12,
      hold: 0.7,
      bounce: 0.3,
      cool: 0.1,
    }),
    flake: A({
      tile: k.flake,
      ramp: `frost`,
      shape: `sphere`,
      v: [0.3, 1.2],
      g: 0.5,
      drag: 1.6,
      life: [0.7, 1.3],
      s0: [0.05, 0.11],
      s1: [0.04, 0.09],
      spin: 2,
      turb: 0.25,
      add: 0.5,
      hold: 0.5,
      r: [0.1, 0.4],
    }),
    leaf: A({
      tile: k.leaf,
      ramp: `leaf`,
      shape: `ring`,
      v: [0.6, 1.8],
      vy: [0.8, 2.2],
      g: 1.2,
      drag: 1.4,
      life: [0.8, 1.4],
      s0: [0.09, 0.16],
      s1: [0.07, 0.12],
      spin: 5,
      turb: 0.35,
      add: 0.05,
      hold: 0.7,
      r: [0.2, 0.6],
      cool: 0.1,
    }),
    feather: A({
      tile: k.feather,
      ramp: `holy`,
      shape: `ring`,
      v: [0.3, 1],
      vy: [0.6, 1.4],
      g: 0.9,
      drag: 1.8,
      life: [1, 1.6],
      s0: [0.12, 0.19],
      s1: [0.1, 0.16],
      spin: 1.6,
      turb: 0.4,
      add: 0.2,
      hold: 0.65,
      r: [0.2, 0.6],
      cool: 0.05,
    }),
    rune: A({
      tile: k.rune,
      ramp: `arcane`,
      life: [0.5, 0.8],
      s0: [0.1, 0.15],
      s1: [0.12, 0.18],
      add: 0.6,
      hold: 0.5,
      rot: 0,
      shape: `sphere`,
      r: [0.3, 0.6],
      fadeIn: 0.15,
    }),
    geo: A({
      tile: k.geo,
      ramp: `arcane`,
      shape: `sphere`,
      v: [1.5, 4.5],
      drag: 3,
      life: [0.35, 0.65],
      s0: [0.08, 0.17],
      s1: [0.03, 0.07],
      spin: 7,
      add: 0.6,
      hold: 0.4,
    }),
    wisp: A({
      tile: k.flame,
      ramp: `shadow`,
      mode: 3,
      life: [0.45, 0.8],
      s0: [0.26, 0.4],
      s1: [0.16, 0.24],
      stretch: 0.45,
      v: [0.1, 0.4],
      vy: [0.6, 1.3],
      g: -0.5,
      drag: 1.3,
      shape: `ring`,
      r: [0.1, 0.4],
      add: 0.12,
      hold: 0.1,
      wob: 0.24,
      fadeIn: 0.12,
      cool: 0.35,
      bright: 1.35,
    }),
    mote: A({
      tile: k.diamond,
      ramp: `arcane`,
      shape: `in`,
      r: [0.45, 0.85],
      life: [0.32, 0.5],
      s0: [0.03, 0.06],
      s1: [0.02, 0.04],
      drag: 0.2,
      add: 0.8,
      hold: 0.85,
      fadeIn: 0.3,
      mode: 1,
      stretch: 0.6,
    }),
    star5: A({
      tile: k.star5,
      ramp: `holy`,
      life: [1, 1],
      s0: [0.13, 0.13],
      add: 0.1,
      hold: 0.94,
      swirl: 4.4,
      spin: 2,
      fadeIn: 0.05,
      cool: 0,
    }),
    bubble: A({
      tile: k.bubble,
      ramp: `poison`,
      shape: `sphere`,
      v: [0.05, 0.25],
      vy: [0.3, 0.8],
      drag: 0.6,
      life: [0.5, 0.95],
      s0: [0.06, 0.1],
      s1: [0.1, 0.17],
      sizePow: 1.2,
      add: 0.25,
      hold: 0.88,
      r: [0.15, 0.4],
      turb: 0.12,
      fadeIn: 0.1,
    }),
  },
  P = {
    dust: mi({ color: 0xd8a06a, soft: 0.6, alpha: 0.75 }),
    dustRing: mi({
      color: 0xd8a06a,
      soft: 0.6,
      v: [2.6, 4.2],
      vy: [0.1, 0.5],
      drag: 3.2,
      s0: [0.24, 0.4],
      s1: [0.65, 1],
      life: [0.55, 0.95],
      r: [0.2, 0.5],
      alpha: 0.8,
    }),
    step: mi({
      color: 0xdba876,
      soft: 0.7,
      v: [0.1, 0.5],
      vy: [0.1, 0.35],
      s0: [0.09, 0.15],
      s1: [0.26, 0.4],
      life: [0.35, 0.6],
      alpha: 0.55,
      r: [0, 0.08],
      drag: 2.5,
    }),
    frost: mi({
      color: 0xa9d4f0,
      v: [0.8, 1.8],
      vy: [0, 0.3],
      s0: [0.25, 0.4],
      s1: [0.65, 0.95],
      life: [0.6, 1.1],
      alpha: 0.45,
      soft: 0.75,
      g: 0.1,
      drag: 2,
    }),
    shadow: mi({
      color: 4136048,
      v: [0.8, 2],
      vy: [0.1, 0.7],
      s0: [0.3, 0.5],
      s1: [0.7, 1.05],
      life: [0.6, 1.1],
      alpha: 0.86,
      soft: 0.5,
      drag: 2.8,
    }),
    fire: mi({
      color: 0x9a6a4a,
      heat: 1,
      cool: 0.62,
      v: [1, 2.4],
      vy: [0.4, 1.2],
      s0: [0.35, 0.5],
      s1: [0.8, 1.15],
      life: [0.55, 0.9],
      alpha: 0.95,
      drag: 3,
      g: -0.6,
      shape: `up`,
      r: [0, 0.2],
      soft: 0.05,
      from: 0.08,
    }),
    smoke: mi({
      color: 8806986,
      v: [0.3, 0.9],
      vy: [0.8, 1.6],
      s0: [0.3, 0.45],
      s1: [0.8, 1.2],
      life: [0.7, 1.2],
      alpha: 0.42,
      soft: 0.5,
      g: -0.5,
      drag: 1.4,
    }),
    poison: mi({
      color: 6262562,
      v: [0.3, 0.8],
      vy: [0.1, 0.5],
      s0: [0.14, 0.22],
      s1: [0.35, 0.5],
      life: [0.4, 0.8],
      alpha: 0.5,
      soft: 0.4,
    }),
  },
  F = {
    steel: Ci({ style: `blade`, ramp: `steel`, bright: 0.9, alpha: 0.72, add: 0.35, nu: 0.7, nv: 1.6 }),
    dagger: Ci({ style: `blade`, ramp: `steel`, bright: 0.9, alpha: 0.7, add: 0.4, nu: 0.6, nv: 1.2 }),
    rage: Ci({ style: `blade`, ramp: `rage`, bright: 1.05, alpha: 0.95, add: 0.2, nu: 0.7, nv: 1.7 }),
    blood: Ci({ style: `blade`, ramp: `blood`, bright: 1.15, alpha: 0.97, add: 0.05, nu: 0.6, nv: 1.5 }),
    holy: Ci({ style: `blade`, ramp: `holy`, bright: 1, alpha: 0.95, add: 0.3, nu: 0.7, nv: 1.5 }),
    shadow: Ci({
      style: `blade`,
      ramp: `shadow`,
      bright: 1.15,
      alpha: 0.96,
      add: 0.05,
      nu: 0.7,
      nv: 1.5,
    }),
    wind: Ci({ style: `blade`, ramp: `wind`, bright: 0.95, alpha: 0.7, add: 0.3, nu: 0.8, nv: 2 }),
    bolt: Ci({ style: `bolt`, ramp: `storm`, bright: 1, alpha: 1, add: 0.55 }),
    boltThin: Ci({ style: `bolt`, ramp: `spirit`, bright: 0.8, alpha: 0.9, add: 0.7 }),
    tail: Ci({ style: `beam`, ramp: `arcane`, bright: 1, alpha: 0.9, add: 0.35, nu: 1.2, nv: 0.7 }),
    beam: Ci({
      style: `beam`,
      ramp: `holy`,
      bright: 0.85,
      alpha: 0.7,
      add: 0.75,
      nu: 0.35,
      nv: 2.6,
      scroll: -0.7,
      soft: 0.55,
    }),
    ring: Ci({ style: `band`, ramp: `impact`, bright: 0.9, alpha: 0.8, add: 0.35, nu: 1, nv: 0.7 }),
  },
  I = (e, t, n = {}) => ({ ...e, ramp: w[t], ...n }),
  L = {
    crack: ca({
      quad: 3,
      ramp: `ember`,
      bright: 0,
      base: 0.72,
      color: 3808268,
      life: 3.2,
      grow: 0.08,
      fade: 0.9,
    }),
    crackHot: ca({
      quad: 0,
      ramp: `ember`,
      bright: 0.55,
      base: 0.85,
      color: 1903622,
      life: 4.5,
      grow: 0.16,
      fade: 1.2,
      glowLife: 3.8,
    }),
    frost: ca({
      quad: 1,
      ramp: `frost`,
      bright: 0.42,
      base: 0.72,
      color: 0xa8d8f5,
      life: 4.6,
      grow: 0.3,
      fade: 0.7,
    }),
    scorch: ca({
      quad: 2,
      ramp: `ember`,
      bright: 0.7,
      base: 0.75,
      color: 1707272,
      life: 3,
      grow: 0.06,
      fade: 1,
      glowLife: 1.6,
    }),
    arcane: ca({
      quad: 0,
      ramp: `arcane`,
      bright: 1.1,
      life: 0.9,
      grow: 0.22,
      fade: 0.35,
      spin: 1.2,
      base: 0.18,
      color: 1181240,
    }),
    holy: ca({
      quad: 1,
      ramp: `holy`,
      bright: 1,
      life: 1.2,
      grow: 0.25,
      fade: 0.45,
      spin: 0.5,
      base: 0.1,
      color: 5909508,
    }),
    nature: ca({
      quad: 2,
      ramp: `life`,
      bright: 0.9,
      life: 1.2,
      grow: 0.25,
      fade: 0.45,
      spin: -0.6,
      base: 0.12,
      color: 274466,
    }),
    shadow: ca({
      quad: 3,
      ramp: `shadow`,
      bright: 1.5,
      life: 1,
      grow: 0.16,
      fade: 0.4,
      spin: 1.8,
      base: 0.55,
      color: 655892,
    }),
  },
  R = O(),
  cf = O(),
  lf = O(),
  uf = O(),
  z = (e, t, n = 1, r = 0.5, i = O()) => {
    let a = t.p ? t.p[n] : t;
    return i.copy(e.cam).sub(a).setLength(r).add(a);
  },
  df = (e, t, n = O()) => {
    n.subVectors(t, e);
    let r = n.length();
    return r > 1e-4 ? n.multiplyScalar(1 / r) : n.set(0, 0, 1);
  },
  ff = (e, t, n = O()) => {
    (n.subVectors(t, e), (n.y = 0));
    let r = n.length();
    return r > 1e-4 ? n.multiplyScalar(1 / r) : n.set(0, 0, 1);
  },
  B = {
    impact(
      e,
      t,
      n,
      r = 1,
      { dir: i = null, sparks: a = 8, star: o = N.star, ring: s = !1, light: c = 10 } = {},
    ) {
      let l = w[n];
      (e.glow.burst(o, 1, t, { k: r, ramp: l }),
        e.glow.burst(N.halo, 1, t, { k: r * 0.9, ramp: l }),
        s && e.glow.burst(N.ringUp, 1, t, { k: r, ramp: l }),
        a && e.glow.burst(N.spark, a, t, { dir: i ?? uf.set(0, 1, 0), k: 0.7 + r * 0.4, ramp: l }),
        c && e.flash(t, M[n] ?? 0xffffff, c * r, 3 + 2 * r, 0.22));
    },
    cut(e, t, n, r, i = 1, a = 1, o = N.cut) {
      let s = z(e, t, a, 0.55, R),
        c = e.glow.put(o, s.x, s.y, s.z, 0, 0, 0, i * (0.8 + t.k * 0.25), 0, 0, w[r]);
      return ((e.glow.pool.f[c + 10] = n), s);
    },
    yaw(e, t, n) {
      let r = Math.atan2(e.cam.x - n.x, e.cam.z - n.z);
      t.f[6] || ((t.f[6] = 1), (t.f[7] = r + 0.35));
      let i = r - t.f[7],
        a = i - Math.PI * Math.round(i / Math.PI);
      return (Math.abs(a) > 0.8 && (t.f[7] += a - Math.sign(a) * 0.8), t.f[7]);
    },
    dust(e, t, n, r = 1, i = {}) {
      e.puffs.burst(i.ring ? P.dustRing : P.dust, n, t, { k: r, ...i });
    },
    shards(e, t, n, r, i = 1, a = N.shard) {
      e.glow.burst(a, n, t, { k: i, ramp: w[r] });
    },
    wave(
      e,
      t,
      n,
      r,
      i,
      {
        life: a = 0.35,
        w: o = 0.8,
        h: s = 0,
        warp: c = 0.25,
        alpha: l = 0.8,
        delay: u = 0,
        y: d = 0.08,
        pow: f = 2.4,
        wave: p = 0,
        lean: m = 0,
        bright: h = 0.7,
      } = {},
    ) {
      let g = e.strips
        .shape()
        .ring(F.ring, a, t, n, r, o, { h: s, delay: u, y: d, pow: f, wave: p, lean: m });
      return (
        (g.L.ramp = w[i]),
        (g.L.alpha = l),
        (g.L.bright = h),
        c && e.warps.put(t.x, t.y + 0.25, t.z, n, r * 1.1, a * 1.05, c * 0.6, { mode: 1, delay: u }),
        g
      );
    },
    bolt(
      e,
      t,
      n,
      {
        w: r = 0.1,
        life: i = 0.22,
        forks: a = 3,
        jag: o = 0.15,
        ramp: s = `storm`,
        delay: c = 0,
        arc: l = 0,
        hz: u = 24,
        grow: d = 0.03,
        thin: f = !1,
      } = {},
    ) {
      let p = e.strips
        .shape()
        .bolt(f ? F.boltThin : F.bolt, i, t, n, {
          w: r,
          jag: o,
          forks: a,
          hz: u,
          delay: c,
          arc: l,
          grow: d,
        });
      return ((p.L.ramp = w[s]), p);
    },
    stun(e, t, n, r, i = `holy`) {
      for (let a = 0; a < 3; a++) {
        let o = (a / 3) * 6.283,
          s = e.glow.put(
            N.star5,
            Math.cos(o) * 0.33 * n.k,
            0.02 * n.k,
            Math.sin(o) * 0.33 * n.k,
            0,
            0,
            0,
            1.25 * Math.max(0.85, n.k),
            n.a(3),
            0,
            w[i],
            r + 0.1,
          );
        t.keep(s, e.glow);
      }
    },
    fizzle(e, t, n, r) {
      (R.addVectors(t.p[4], t.p[5]).multiplyScalar(0.5), z(e, R, 0, 0.25, cf));
      let i = w[n],
        a = r ? 16 : 11;
      if (
        (e.glow.burst(pf, a, cf, { ramp: i, k: r ? 1.15 : 1 }),
        e.puffs.burst(mf, r ? 4 : 3, cf, { k: r ? 0.9 : 0.7 }),
        r || e.glow.burst(N.shock, 1, cf, { ramp: i, k: 0.5 }),
        r)
      ) {
        (e.glow.burst(N.sun, 1, cf, { ramp: i, k: 0.95 }),
          e.glow.burst(N.dash, 9, cf, { ramp: i, k: 0.9 }));
        for (let t of [-1, 1]) {
          let n = e.glow.put(N.cut, cf.x, cf.y, cf.z, 0, 0, 0, 0.62, 0, 0.02, w.steel);
          e.glow.pool.f[n + 10] = t * 0.78;
        }
        e.flash(cf, M[n] ?? 0xffffff, 16, 5, 0.25);
      }
    },
  },
  pf = A({
    tile: [k.splinter[0], k.chunk[0], k.tri[0], ...k.shard],
    ramp: `arcane`,
    shape: `sphere`,
    v: [1.4, 4.2],
    vy: [0.2, 1.4],
    g: 9,
    drag: 1,
    life: [0.4, 0.75],
    s0: [0.07, 0.15],
    s1: [0.05, 0.1],
    spin: 10,
    add: 0.3,
    hold: 0.55,
    bounce: 0.25,
    r: [0.05, 0.25],
  }),
  mf = mi({
    color: 7038064,
    v: [0.3, 0.8],
    vy: [0.3, 0.9],
    s0: [0.14, 0.22],
    s1: [0.4, 0.55],
    life: [0.45, 0.8],
    alpha: 0.5,
    soft: 0.4,
  }),
  hf = class {
    constructor() {
      ((this.acc = new Float32Array(8)),
        (this.kept = Array.from({ length: 24 }, () => ({ o: 0, born: 0, pool: null }))),
        (this.n = 0),
        (this.v = [O(), O(), O(), O()]),
        (this.f = new Float32Array(16)),
        (this.trails = []),
        (this.shapes = []),
        (this.on = !1));
    }
    init(e, t, n, r, i) {
      return (
        (this.def = e),
        (this.a = t),
        (this.src = n),
        (this.ev = r),
        (this.dur = i),
        (this.t = 0),
        this.acc.fill(0),
        this.f.fill(0),
        (this.n = 0),
        (this.light = null),
        (this.trails.length = 0),
        (this.shapes.length = 0),
        (this.again = !1),
        (this.mesh = null),
        (this.ringA = this.ringB = null),
        (this.stood = 0),
        (this.on = !0),
        (this.quiet = !1),
        this
      );
    }
    every(e, t, n) {
      let r = (this.acc[e] += t * n) | 0;
      return ((this.acc[e] -= r), r);
    }
    keep(e, t) {
      if (this.n < this.kept.length) {
        let n = this.kept[this.n++];
        ((n.o = e), (n.pool = t), (n.born = t.born ? t.born(e) : t.pool.f[e + 4]));
      }
      return e;
    }
    own(e) {
      return ((e.owner = this), this.shapes.push(e), e);
    }
    release(e, t = 0.15) {
      for (let e = 0; e < this.n; e++) {
        let n = this.kept[e];
        (n.pool.end(n.o, n.born, t), (n.pool = null));
      }
      this.n = 0;
      for (let e of this.trails) e.stop();
      this.trails.length = 0;
      for (let e of this.shapes) e.owner === this && ((e.owner = null), e.fadeOut(Math.max(0.12, t)));
      ((this.shapes.length = 0), (this.light &&= (e.drop(this.light, t), null)), (this.on = !1));
    }
  },
  gf = new Map(),
  _f = A({
    tile: k.halo,
    ramp: `shadow`,
    life: [1, 1],
    s0: [1, 1],
    soft: !0,
    add: 0,
    alpha: 0.8,
    bright: 0.12,
    hold: 0.96,
    fadeIn: 0.04,
  }),
  vf = A({
    tile: k.flare,
    ramp: `impact`,
    life: [0.34, 0.36],
    s0: [0.8, 0.8],
    s1: [2.1, 2.1],
    sizePow: 5,
    rot: 0.3,
    add: 0.3,
    hold: 0.45,
    cool: 0.35,
  }),
  yf = j(N.shock, { life: [0.26, 0.28], s0: [0.4, 0.4], s1: [1.25, 1.3], sizePow: 4, hold: 0.25 }),
  bf = j(N.dash, { v: [8, 15], life: [0.2, 0.36], s0: [0.4, 0.7], s1: [0.25, 0.4] }),
  xf = (e, t, n = {}) => {
    let r = e[0] + t + (n.rot ?? 0) + (n.spin ?? 0),
      i = gf.get(r);
    return (
      i ||
        gf.set(
          r,
          (i = A({
            tile: e,
            ramp: t,
            life: [1, 1],
            s0: [1, 1],
            add: 0.05,
            hold: 0.95,
            rot: 0,
            fadeIn: 0.05,
            cool: 0,
            ...n,
          })),
        ),
      i
    );
  };
Object.assign(B, {
  emblem(e, t, n, r, { size: i = 0.27, y: a = 0.22, spin: o = 0, dur: s = t.dur - t.t } = {}) {
    let c = t.a,
      l = 0.76 * i * Math.max(0.85, c.k),
      u = c.a(3);
    return (
      t.keep(e.glow.put(_f, 0, a * c.k, 0, 0, 0, 0, l * 1.55, u, 0, w.shadow, s), e.glow),
      t.keep(e.glow.put(xf(n, r, { spin: o }), 0, a * c.k, 0, 0, 0, 0, l, u, 0, -1, s), e.glow)
    );
  },
  sign(e, t, n, r, { size: i = 0.45, s: a = 1, life: o = 0.5, by: s = 0.6, y: c = 0 } = {}) {
    let l = z(e, t, a, s, R),
      u = i * Math.max(0.85, t.k);
    return (
      e.glow.put(_f, l.x, l.y + c, l.z, 0, 0, 0, u * 1.6, 0, 0, w.shadow, o),
      e.glow.put(
        xf(n, r, { s1: [1.18, 1.18], sizePow: 5, hold: 0.45 }),
        l.x,
        l.y + c,
        l.z,
        0,
        0,
        0,
        u,
        0,
        0,
        -1,
        o,
      ),
      l
    );
  },
  payoff(e, t, n, r = 1, { src: i = null, dst: a = t.id } = {}) {
    let o = z(e, t, 1, 0.7 * t.k, O()),
      s = w[n];
    return (
      e.glow.burst(vf, 1, o, { ramp: s, k: r }),
      e.glow.burst(yf, 1, o, { ramp: s, k: r }),
      e.glow.burst(bf, 22, o, { ramp: s, k: r }),
      e.glow.burst(N.spark, 18, o, { ramp: s, dir: uf.set(0, 1, 0), k: 1.4 * r }),
      e.floor(t.root, lf),
      B.wave(e, lf, 0.4, 4.4 * r, n, { w: 0.6, life: 0.42, warp: 0.6 }),
      B.wave(e, lf, 0.3, 2.9 * r, n, { w: 0.4, life: 0.36, warp: 0, delay: 0.07 }),
      B.dust(e, lf, 10, 1.05, { ring: !0 }),
      e.warps.put(o.x, o.y, o.z, 0.3, 2.9 * r, 0.34, 0.6),
      e.flash(o, M[n] ?? 0xffffff, (n === `holy` ? 13 : 24) * r, 9, 0.35),
      e.feel(o, 1, i, a, { punch: 5.5, dur: 0.45 }),
      o
    );
  },
});
var Sf = O(),
  Cf = O(0, 1, 0),
  wf = new Tt(),
  Tf = new Tt(),
  Ef = j(N.glint, {
    shape: `ring`,
    v: [0, 0.15],
    vy: [0.8, 1.8],
    r: [0.25, 0.65],
    life: [0.7, 1.2],
    s0: [0.07, 0.13],
  }),
  ep = A({
    tile: k.plus,
    ramp: `life`,
    life: [0.8, 1.1],
    s0: [0.09, 0.14],
    s1: [0.08, 0.12],
    vy: [0.8, 1.3],
    v: [0, 0.1],
    drag: 0.6,
    shape: `ring`,
    r: [0.3, 0.6],
    rot: 0,
    hold: 0.6,
    add: 0.1,
    fadeIn: 0.12,
    cool: 0,
  }),
  tp = j(N.drop, {
    v: [0.4, 1.4],
    vy: [0.1, 0.9],
    shape: `ring`,
    r: [0.14, 0.34],
    life: [0.5, 0.75],
    s0: [0.1, 0.17],
    s1: [0.06, 0.1],
    add: 0,
    bright: 1.25,
  }),
  np = ca({
    quad: 2,
    ramp: `blood`,
    bright: 0,
    base: 0.85,
    color: 3801861,
    life: 3.2,
    grow: 0.12,
    fade: 1.2,
  }),
  rp = {
    ild: {
      ramp: `fire`,
      skin: `fire`,
      gain: 0.34,
      sprite: j(N.flame, { s0: [0.3, 0.44], s1: [0.1, 0.16], r: [0.16, 0.36] }),
      rate: 24,
      extra: N.ember,
      extraRate: 7,
      light: M.fire,
    },
    blod: { ramp: `blood`, skin: `blood`, gain: 0.5, sprite: tp, rate: 17, extra: null, pool: np },
    gift: {
      ramp: `poison`,
      skin: `poison`,
      gain: 0.6,
      sprite: N.bubble,
      rate: 10,
      extra: j(N.drop, {
        ramp: `poison`,
        shape: `ring`,
        v: [0, 0.2],
        vy: [0, 0],
        r: [0.08, 0.25],
        s0: [0.05, 0.08],
      }),
      extraRate: 7,
    },
    skygge: {
      ramp: `shadow`,
      skin: `night`,
      gain: 0.6,
      sprite: j(N.wisp, { r: [0.12, 0.32] }),
      rate: 12,
      extra: null,
    },
    frost: { ramp: `frost`, skin: `frost`, gain: 0.7, sprite: N.flake, rate: 11, extra: null },
    natur: {
      ramp: `leaf`,
      skin: `life`,
      gain: 0.5,
      sprite: A({
        tile: k.thorn,
        ramp: `leaf`,
        shape: `ring`,
        r: [0.25, 0.45],
        life: [0.5, 0.8],
        s0: [0.14, 0.2],
        s1: [0.2, 0.28],
        add: 0,
        hold: 0.6,
        fadeIn: 0.15,
      }),
      rate: 7,
      extra: N.leaf,
      extraRate: 5,
    },
  },
  ip = {
    dot(e, { k: t = 1 } = {}) {
      let n = rp[e];
      if (!n) throw Error(`Ukjent slag ` + e);
      let r = {
        start(e, t) {
          e.skins.on(t.a.view, r, Cs[n.skin], { rank: 2, gain: n.gain, rate: 6 });
        },
        tick(e, r, i) {
          let a = r.a;
          for (let o = r.every(0, i, n.rate); o > 0; o--)
            (R.copy(a.p[1]),
              (R.y += D(0.42) * a.k),
              e.glow.burst(n.sprite, 1, R, { k: t * Math.max(0.8, a.k) }));
          if (n.extra)
            for (let t = r.every(1, i, n.extraRate); t > 0; t--)
              e.glow.burst(n.extra, 1, a.p[1], { ramp: w[n.ramp], k: 0.9 });
          n.pool &&
            ((r.f[0] += a.moved + i * 0.8),
            r.f[0] > 1.5 &&
              ((r.f[0] = 0), e.floor(a.root, R), e.ground.put(n.pool, R.x, R.y, R.z, E(0.25, 0.42))));
        },
        end(e, t) {
          e.skins.off(t.a.view, r, 5);
        },
      };
      return {
        aura: r,
        dot(e, i, a) {
          (z(e, a, 1, 0.35, R),
            e.glow.burst(n.sprite, 5, R, { k: 1.15 * t }),
            e.glow.burst(N.halo, 1, R, { ramp: w[n.ramp], k: 0.45 }),
            e.skins.boost(a.view, r, 0.4),
            n.pool &&
              (e.floor(a.root, cf),
              e.ground.put(n.pool, cf.x + D(0.3), cf.y, cf.z + D(0.3), E(0.3, 0.45))),
            n.light && e.flash(R, n.light, 5, 3, 0.2));
        },
      };
    },
    hot(e = `life`) {
      let t = I(F.tail, e, { alpha: 0.85, add: 0.35 }),
        n = {
          start(r, i) {
            r.skins.on(i.a.view, n, Cs[e === `holy` ? `holy` : e === `spirit` ? `spirit` : `life`], {
              rank: 1,
              gain: 0.32,
              rate: 5,
            });
            for (let e = 0; e < 2; e++)
              i.trails.push(r.strips.trail().start(t, 0.6, { w: 0.13, taper: 1, sub: 3 }));
          },
          tick(t, n, r) {
            let i = n.a;
            for (let e = 0; e < 2; e++) {
              let t = n.t * 3.8 + e * 3.1416,
                r = 0.5 + 0.42 * Math.sin(n.t * 1.5 + e * 3.1416);
              n.trails[e]?.point(
                i.root.x + Math.cos(t) * 0.62 * i.k,
                i.p[0].y + r * i.h,
                i.root.z + Math.sin(t) * 0.62 * i.k,
              );
            }
            for (let a = n.every(0, r, 7); a > 0; a--)
              t.glow.burst(Ef, 1, i.p[0], { ramp: w[e], k: i.k });
          },
          end(e, t) {
            e.skins.off(t.a.view, n, 4);
          },
        };
      return {
        aura: n,
        heal(t, r, i) {
          (t.glow.burst(ep, 4, i.p[1], { ramp: w[e], k: 1.5 }),
            t.glow.burst(N.halo, 1, i.p[1], { ramp: w[e], k: 0.7 * i.k }),
            t.skins.boost(i.view, n, 0.35));
        },
      };
    },
    zone({
      ramp: e,
      radius: t,
      quad: n = 2,
      alpha: r = 1,
      bright: i = 0.45,
      base: a = 0.2,
      color: o = 1052696,
      spin: s = 0.2,
      wall: c = 0.8,
      puffs: l = null,
      sprites: u = null,
      pulse: d = 1,
      light: f = 10,
      start: p = null,
      extra: m = null,
      end: h = null,
    }) {
      let g = ca({
        quad: n,
        alpha: r,
        ramp: e,
        bright: i,
        base: a,
        color: o,
        life: 10,
        grow: 0.4,
        fade: 0.55,
        spin: s,
        pulse: 0.3,
      });
      return {
        start(n, r) {
          let i = r.v[0];
          (r.keep(n.circles.put(g, i.x, i.y, i.z, t, { life: r.dur + 0.3 }), n.circles),
            B.wave(n, i, 0.4, t, e, { w: 0.6, life: 0.45, warp: 0.3 }),
            c && B.wave(n, i, 0.4, t * 0.97, e, { h: c, wave: 0.4, life: 0.45, warp: 0, alpha: 0.5 }),
            (r.light = n.light({
              color: M[e] ?? 0xffffff,
              intensity: 0,
              radius: t + 2,
              position: R.set(i.x, i.y + 1.2, i.z),
            })),
            p?.(n, r, i));
        },
        tick(n, r, i) {
          let a = r.v[0];
          r.light.position.set(a.x, a.y + 1.2, a.z);
          let o = Math.min(1, Math.max(0, (r.dur - r.t) / 0.6)),
            s = Math.min(1, r.t / 0.3) * o,
            c = () => {
              let e = T() * 6.283,
                n = t * 0.95 * Math.sqrt(T());
              return R.set(a.x + Math.cos(e) * n, a.y + 0.1, a.z + Math.sin(e) * n);
            };
          if (((r.light.intensity = 0.5 * f * s), l))
            for (let e = r.every(0, i, l[1] * o); e > 0; e--) n.puffs.burst(l[0], 1, c(), {});
          if (u)
            for (let t = r.every(1, i, u[1] * o); t > 0; t--) n.glow.burst(u[0], 1, c(), { ramp: w[e] });
          if (d)
            for (let s = r.every(2, i, d); s > 0; s--)
              o >= 1 && B.wave(n, a, t * 0.55, t, e, { w: 0.35, life: 0.7, warp: 0, alpha: 0.4 });
          m?.(n, r, i, a, o);
        },
        end(e, t) {
          h?.(e, t, t.v[0]);
        },
      };
    },
    totem({
      ramp: e = `life`,
      scale: t = 1,
      ring: n = 0,
      sign: r = null,
      signRamp: i = e,
      tick: a = null,
      end: o = null,
    }) {
      let s = ca({
        quad: 2,
        ramp: e,
        bright: 0.5,
        life: 10,
        grow: 0.5,
        fade: 0.6,
        spin: 0.35,
        base: 0.1,
        color: 529432,
        pulse: 0.35,
      });
      return {
        start(a, o) {
          let c = o.v[0];
          ((o.mesh = a.totems.take(M[e])),
            o.mesh.position.set(c.x, c.y - 2.2 * t, c.z),
            (o.mesh.rotation.y = Math.atan2(a.cam.x - c.x, a.cam.z - c.z) + 0.3),
            o.mesh.scale.setScalar(1.08 * t),
            B.dust(a, c, 7, 0.85, { ring: !0 }),
            a.debris.burst(7, c, { color: 9144208, r: 0.4 }),
            a.ground.put(L.crack, c.x, c.y, c.z, 1.1, { life: o.dur }),
            o.keep(a.circles.put(s, c.x, c.y, c.z, n || 1.9, { life: o.dur + 0.5 }), a.circles),
            n && B.wave(a, c, 0.4, n, e, { w: 0.6, life: 0.7, warp: 0.2, pow: 2 }),
            r &&
              (o.keep(
                a.glow.put(_f, c.x, c.y + 2.65 * t, c.z, 0, 0, 0, 0.55, 0, 0.15, w.shadow, o.dur),
                a.glow,
              ),
              o.keep(
                a.glow.put(xf(r, i), c.x, c.y + 2.65 * t, c.z, 0, 0, 0, 0.36, 0, 0.15, -1, o.dur),
                a.glow,
              )),
            (o.light = a.light({
              color: M[e] ?? 0xffffff,
              intensity: 0,
              radius: 5.5,
              position: R.set(c.x, c.y + 2 * t, c.z),
            })));
        },
        tick(n, r, i) {
          let o = r.v[0],
            s = Math.min(1, r.t / 0.3),
            c = 1 - (1 - s) ** 3 + Math.sin(s * Math.PI) * 0.12,
            l = Math.min(1, Math.max(0, r.dur - r.t) / 0.4);
          (r.mesh.position.set(o.x, o.y + 2.2 * t * (c * l - 1), o.z),
            r.light.position.set(o.x, o.y + 2 * t, o.z),
            (r.light.intensity = 5 * s * (0.85 + 0.15 * Math.sin(r.t * 3.2))),
            R.set(o.x, o.y + 2.1 * t, o.z));
          for (let t = r.every(0, i, 5); t > 0; t--) n.glow.burst(Ef, 1, R, { ramp: w[e], k: 0.8 });
          a?.(n, r, i, cf.copy(R));
        },
        end(e, n, r) {
          let i = n.v[0];
          ((n.mesh.visible = !1),
            r === `stomped`
              ? (B.wreck(e, n, t), o?.(e, n, r))
              : (B.dust(e, i, 6, 0.8),
                e.debris.burst(8, R.set(i.x, i.y + 0.8, i.z), {
                  color: 8354694,
                  long: 1.2,
                  size: [0.08, 0.2],
                  speed: [2, 4.5],
                }),
                o?.(e, n, r)));
        },
      };
    },
    banner({ ramp: e = `blood`, color: t = 9180176, ring: n = 0, sign: r = k.fist, tick: i = null }) {
      let a = ca({
          quad: 1,
          ramp: e,
          bright: 0.4,
          life: 10,
          grow: 0.5,
          fade: 0.6,
          spin: 0.12,
          base: 0.15,
          color: 1705220,
        }),
        o = new _e(t);
      return {
        start(t, r) {
          let i = r.v[0];
          (B.dust(t, i, 8, 0.9, { ring: !0 }),
            t.debris.burst(8, i, { color: 0x9a6238, r: 0.4 }),
            t.ground.put(L.crack, i.x, i.y, i.z, 1.4, { life: r.dur }),
            B.wave(t, i, 0.4, n || 3, e, { w: 0.6, life: 0.6, warp: 0.3, pow: 2 }),
            n && r.keep(t.circles.put(a, i.x, i.y, i.z, n, { life: r.dur + 0.4 }), t.circles),
            t.feel(i, 0.3, r.src?.id, null));
        },
        tick(e, t, n) {
          let a = t.v[0],
            s = Math.min(1, t.t / 0.16),
            c = Math.min(1, Math.max(0, t.dur - t.t) / 0.35),
            l =
              Math.exp(-Math.max(0, t.t - 0.16) * 7) * Math.sin(t.t * 38) * 0.07 +
              (t.stood ?? 0) * Math.sin(t.t * 47) * 0.13;
          (wf.setFromAxisAngle(Cf, B.yaw(e, t, a)),
            Tf.setFromAxisAngle(lf.set(0, 0, 1), l),
            wf.multiply(Tf),
            e.banners.draw(
              R.set(a.x, a.y + (1 - s) * 3 - (1 - c) * 3, a.z),
              wf,
              r[0],
              o,
              Math.min(1, Math.max(0, t.t - 0.12) / 0.25),
            ),
            i?.(e, t, n, a));
        },
        end(e, t, n) {
          let i = t.v[0];
          if (n === `stomped`) {
            let n = e.dir.begin(`vrak` + t.ev.zoneId, ap, t.a, t.src, t.ev, 1.7);
            n &&
              ((n.zone = !0),
              n.v[0].copy(i),
              (n.f[7] = t.f[7]),
              (n.look = { tile: r[0], rgb: o }),
              e.dir.go(n));
          }
          (B.dust(e, i, 6, 0.8),
            e.debris.burst(7, R.set(i.x, i.y + 1, i.z), {
              color: 7160358,
              long: 2.2,
              size: [0.07, 0.15],
            }));
        },
      };
    },
    dispel(e, t, n = `arcane`, { to: r = null, k: i = 1 } = {}) {
      let a = z(e, t, 1, 0.6, O()),
        o = w[n];
      if (
        (e.strips
          .shape()
          .ring(I(F.ring, n), 0.4, Sf, 0.7 * t.k, 0.95 * t.k, 0.12, { y: t.h * 0.15 })
          .attach(t.p[0]),
        e.strips
          .shape()
          .helix(I(F.tail, n), 0.45, Sf, 0.6 * t.k, t.h, 1.4, 0.09, { len: 0.5 })
          .attach(t.p[0]),
        e.skins.flash(t.view, Cs[r ? `arcane` : `white`], 0.9, 0.35),
        e.glow.burst(N.rune, 7, a, { ramp: o, k: 1.5 * i }),
        !r)
      )
        (e.glow.burst(N.ringUp, 1, a, { ramp: o, k: 1.1 * i }),
          e.glow.burst(N.geo, 14, a, { ramp: o, k: 1.1 * i }),
          e.glow.burst(N.star, 1, a, { ramp: o, k: 0.8 * i }),
          e.flash(a, M[n] ?? 0xffffff, 14, 5, 0.3));
      else {
        for (let t = 0; t < 3; t++)
          e.strips
            .shape()
            .cork(I(F.tail, n), 0.42, a, r.p[1], 0.35, 0.06, 1.3, 0.1, {
              phase: t * 2.094,
              len: 0.5,
              delay: t * 0.03,
            });
        (e.flash(a, M[n] ?? 0xffffff, 14, 5, 0.3), e.after(0.4, up, e, r, n));
      }
    },
    reflect(e, t, n, r = `arcane`) {
      let i = n ? df(t.p[1], n.p[1], O()) : O().copy(t.dir),
        a = O()
          .copy(t.p[1])
          .addScaledVector(i, 0.75 * t.k),
        o = w[r];
      (lf.subVectors(e.cam, a).normalize().multiplyScalar(0.75).add(i).normalize(),
        e.glow.put(lp, a.x, a.y, a.z, lf.x, lf.y, lf.z, 0.95 * t.k, 0, 0, w.steel),
        e.glow.burst(N.shock, 1, a, { ramp: o, k: 1 }),
        e.glow.burst(N.dash, 14, a, { ramp: o, k: 1.1 }),
        e.warps.put(a.x, a.y, a.z, 0.2, 1.8, 0.28, 0.6),
        n &&
          (e.strips
            .shape()
            .beam(I(F.tail, r, { bright: 1.2 }), 0.3, a, n.p[1], 0.2, { w1: 0.12, open: 0.25 }),
          e.strips.shape().cork(I(F.tail, r), 0.34, a, n.p[1], 0.1, 0.3, 2.4, 0.08, { len: 0.5 })),
        e.flash(a, M[r] ?? 0xffffff, 22, 7, 0.3),
        e.feel(a, 0.6, t.id, n?.id, { punch: 2.5 }));
    },
    leap({ ramp: e = `dust`, trail: t = `wind`, radius: n = 3, crack: r = !0, land: i = null } = {}) {
      let a = I(F.tail, t, { alpha: 0.85, add: 0.2 });
      return {
        start(t, n) {
          (t.floor(n.a.root, R),
            B.dust(t, R, 10, 1.1, { ring: !0 }),
            B.wave(t, R, 0.3, 2.2, e, { w: 0.45, life: 0.32, warp: 0.35 }),
            r && t.ground.put(L.crack, R.x, R.y, R.z, 1.3),
            t.debris.burst(6, R, { color: 0x9a6238 }));
          for (let e = 0; e < 2; e++)
            n.trails.push(t.strips.trail().start(a, 0.32, { w: 0.22, taper: 1, sub: 3 }));
        },
        tick(e, t) {
          let n = t.a;
          t.trails.forEach((e, t) => {
            let r = n.p[t ? 5 : 4];
            e.point(r.x, r.y, r.z);
          });
        },
        end(t, a) {
          let o = a.a;
          (t.fresh(o),
            t.floor(o.root, R),
            B.dust(t, R, 14, 1.2, { ring: !0 }),
            B.wave(t, R, 0.4, n, e, { w: 0.65, life: 0.38, warp: 0.6 }),
            r && t.ground.put(L.crackHot, R.x, R.y, R.z, n * 0.7, { life: 2.6 }),
            t.debris.burst(12, R, { color: 9065008, speed: [3, 6], r: 0.7 }),
            t.feel(R, 0.7, o.id, o.id, { punch: 3, dur: 0.38 }),
            i?.(t, o, R));
        },
      };
    },
    tether(
      e = `holy`,
      {
        w: t = 0.09,
        sag: n = 0.25,
        amp: r = 0.09,
        beads: i = 6,
        chain: a = !1,
        waves: o = 2,
        speed: s = 4,
      } = {},
    ) {
      let c = I(F.tail, e, { alpha: 0.95, add: 0.35, soft: 0.1 });
      return {
        start(e, i) {
          i.src &&
            !a &&
            (i.own(
              e.strips.shape().band(c, i.src.p[1], i.a.p[1], t, { sag: n, amp: r, waves: o, speed: s }),
            ),
            i.own(
              e.strips
                .shape()
                .band(c, i.src.p[1], i.a.p[1], t * 0.55, {
                  sag: n,
                  amp: r * 1.8,
                  waves: o * 1.5,
                  speed: -s,
                }),
            ));
        },
        tick(t, r, o) {
          let s = r.src,
            c = r.a;
          if (s) {
            if (a) dp(t, s.p[1], c.p[1], n);
            else {
              for (let e of r.shapes)
                (e.a.copy(s.p[1]), e.b.copy(c.p[1]), (e.k = Math.min(1, r.t / 0.2)));
              for (let a = r.every(0, o, i); a > 0; a--) {
                let r = T();
                (R.lerpVectors(s.p[1], c.p[1], r),
                  (R.y -= Math.sin(r * Math.PI) * n),
                  t.glow.burst(N.glint, 1, R, { ramp: w[e], k: 0.9, r: 0.3 }));
              }
            }
          }
        },
        end(t, n) {
          if (n.src)
            for (let r = 1; r < 6; r++)
              (R.lerpVectors(n.src.p[1], n.a.p[1], r / 6),
                a
                  ? t.irons.burst(2, R, {
                      size: [0.2, 0.2],
                      even: !0,
                      speed: [0.5, 2],
                      up: [0.5, 2],
                      color: 0x99a1b4,
                    })
                  : t.glow.burst(N.glint, 3, R, { ramp: w[e] }));
        },
      };
    },
  },
  ap = {
    tick(e, t) {
      let n = t.v[0],
        r = Math.min(1, t.t / 0.32),
        i = Math.max(0, t.t - 1.25) / 0.45;
      (wf.setFromAxisAngle(Cf, t.f[7]),
        Tf.setFromAxisAngle(
          lf.set(0, 0, 1),
          -1.46 * r * r +
            0.09 *
              Math.max(0, Math.sin((t.t - 0.32) * 14)) *
              Math.exp(-Math.max(0, t.t - 0.32) * 9) *
              (r >= 1),
        ),
        wf.multiply(Tf),
        e.banners.draw(R.set(n.x, n.y + 0.12 - 0.5 * i, n.z), wf, t.look.tile, t.look.rgb, 1),
        r >= 1 && !t.f[0] && ((t.f[0] = 1), B.dust(e, n, 6, 1)));
    },
  },
  op = {
    start(e, t) {
      let n = t.v[0];
      ((t.mesh = e.totems.take(t.f[3])),
        t.mesh.position.copy(n),
        t.mesh.rotation.set(0, t.f[2], 0),
        t.mesh.scale.setScalar(1.08 * t.f[1]));
    },
    tick(e, t, n) {
      let r = Math.min(1, t.t / 0.3);
      ((t.mesh.rotation.z = -1.42 * r * r),
        (t.mesh.position.y = t.v[0].y + (0.16 * r - (0.7 * Math.max(0, t.t - 1.2)) / 0.5) * t.f[1]),
        r >= 1 && !t.f[0] && ((t.f[0] = 1), B.dust(e, t.v[0], 7, 1)));
      for (let r = t.every(0, n, 9 * Math.max(0, 1 - t.t)); r > 0; r--)
        e.puffs.burst(P.smoke, 1, t.v[0], { k: 0.6 });
    },
    end(e, t) {
      ((t.mesh.visible = !1), t.mesh.rotation.set(0, 0, 0));
    },
  },
  sp = Ci({
    style: `beam`,
    ramp: `ember`,
    bright: 0.9,
    alpha: 1,
    add: 0.25,
    nu: 1.2,
    nv: 0.7,
    soft: 0.1,
  }),
  cp = Ci({
    style: `beam`,
    ramp: `blood`,
    bright: 0.12,
    alpha: 0.9,
    add: 0,
    nu: 1.2,
    nv: 0.7,
    soft: 0.1,
  });
Object.assign(B, {
  tread(e, t, n, r) {
    let i = t.v[0];
    t.ringA ||
      ((t.ringA = t.own(e.strips.shape().hoop(cp, i, 1.02, 0.34, { arms: 0, speed: 0 }))),
      (t.ringB = t.own(e.strips.shape().hoop(sp, i, 1.02, 0.24, { arms: 0, speed: 0, arc: 0.02 }))),
      R.set(i.x, i.y + 3.1, i.z),
      B.sign(e, { p: [R.clone(), R.clone()], k: 1 }, k.broken, `rage`, {
        size: 0.34,
        life: 0.85,
        by: 0.3,
      }));
    for (let e of [t.ringA, t.ringB])
      (e.c.set(i.x, i.y + (e === t.ringB ? 0.2 : 0.16), i.z), e.turn(0, 1, 0));
    ((t.ringB.arc = Math.max(0.02, r)),
      t.mesh &&
        ((t.mesh.rotation.z = Math.sin(t.t * 52) * 0.07 * (0.3 + r)),
        (t.mesh.rotation.x = Math.sin(t.t * 43) * 0.05 * (0.3 + r))));
    for (let r = t.every(6, n, 16); r > 0; r--)
      e.debris.burst(1, R.set(i.x, i.y + E(0.3, 1.4), i.z), {
        color: t.mesh ? 9144208 : 9066032,
        long: t.mesh ? 1.1 : 1.9,
        size: [0.04, 0.1],
        speed: [1.5, 3],
        up: [1, 2.6],
        r: 0.3,
        life: [0.5, 0.9],
      });
    for (let r = t.every(7, n, 9); r > 0; r--) e.puffs.burst(P.step, 1, i, { k: 1.6 });
  },
  untread(e) {
    for (let t of [`ringA`, `ringB`]) {
      let n = e[t];
      (n &&
        n.owner === e &&
        ((n.owner = null), n.fadeOut(0.15), e.shapes.splice(e.shapes.indexOf(n), 1)),
        (e[t] = null));
    }
    e.mesh && (e.mesh.rotation.x = e.mesh.rotation.z = 0);
  },
  wreck(e, t, n = 1) {
    let r = t.v[0];
    (R.set(r.x, r.y + 1.1 * n, r.z),
      e.debris.burst(16, R, {
        color: t.mesh ? 8354694 : 8210984,
        long: t.mesh ? 1.3 : 2.4,
        size: [0.1, 0.24],
        speed: [2.5, 6],
        up: [2.5, 6],
        r: 0.35,
        life: [1.4, 2.2],
      }),
      e.debris.burst(6, R, {
        color: t.mesh ? 0xe6d3a4 : 2078126,
        size: [0.07, 0.14],
        speed: [2, 5],
        up: [2, 5],
      }),
      e.debris.burst(5, R, {
        color: t.mesh ? 6257970 : 0xb0331e,
        size: [0.08, 0.16],
        long: 1.6,
        speed: [2, 5],
        up: [2, 5],
      }),
      B.dust(e, r, 11, 1.1, { ring: !0 }),
      B.wave(e, r, 0.4, 2.8, `dust`, { w: 0.6, life: 0.35, warp: 0.5 }),
      e.ground.put(L.crack, r.x, r.y, r.z, 1.7, { life: 3 }),
      e.glow.burst(N.shock, 1, z(e, R, 0, 0.7, cf), { k: 1.1 }),
      e.feel(r, 0.5, t.src?.id, null, { dur: 0.35 }));
    let i = e.dir.begin(`vrak` + t.ev.zoneId, op, t.a, t.src, t.ev, 1.7);
    i &&
      ((i.zone = !0),
      i.v[0].copy(r),
      (i.f[1] = n),
      (i.f[2] = t.mesh?.rotation.y ?? 0),
      (i.f[3] = t.mesh?.userData.tint?.getHex() ?? 2945200),
      e.dir.go(i));
  },
});
var lp = A({
    tile: k.facet,
    ramp: `steel`,
    mode: 4,
    life: [0.42, 0.42],
    s0: [0.7, 0.7],
    s1: [1.05, 1.05],
    sizePow: 5,
    rot: 0,
    add: 0.2,
    hold: 0.4,
    cool: 0.1,
  }),
  up = (e, t, n) => {
    (z(e, t, 1, 0.4, R),
      e.glow.burst(N.ringUp, 1, R, { ramp: w[n], k: 0.9 }),
      e.glow.burst(N.mote, 12, t.p[1], { anchor: t.a(1), ramp: w[n], k: 1.1 }),
      e.skins.flash(t.view, Cs[n] ?? Cs.arcane, 1, 0.4));
  };
function dp(e, t, n, r = 0.2, i = 0.24, a = 0) {
  let o = t.distanceTo(n),
    s = Math.max(2, Math.min(70, Math.round(o / (i * 0.62)))),
    c = (e, i) => (i.lerpVectors(t, n, e), (i.y -= Math.sin(e * Math.PI) * r), i);
  for (let t = 0; t < s; t++)
    (c((t + 0.5) / s, R),
      c((t + 1) / s, cf),
      uf.subVectors(cf, R).normalize(),
      wf.setFromUnitVectors(Cf, uf),
      Tf.setFromAxisAngle(Cf, t % 2 ? 1.571 : 0),
      wf.multiply(Tf),
      e.links.draw(R, wf, i, i, i, a, 0, 0, t * 0.13));
}
var fp = (e, t, n, r) => {
    let i = e.cam.x - t.root.x,
      a = e.cam.z - t.root.z,
      o = Math.hypot(i, a) * Math.hypot(n, r) || 1;
    return (i * n + a * r) / o;
  },
  pp = (e, t, n, r) => r.copy(t).sub(e.cam).setLength(n).add(t),
  mp = O(),
  hp = O(),
  gp = O();
O();
var _p = O(0, 1, 0),
  vp = (e, t = O()) => t.addVectors(e.p[4], e.p[5]).multiplyScalar(0.5),
  yp = (e, t) =>
    e.klass === `gnome-mage`
      ? t.copy(e.p[6])
      : (vp(e, t), bp.copy(e.dir).multiplyScalar(0.22 * e.k), t.add(bp)),
  bp = O(),
  xp = {
    storm: A({
      tile: k.glint8,
      ramp: `storm`,
      life: [0.09, 0.14],
      s0: [0.16, 0.24],
      s1: [0.2, 0.3],
      add: 0.7,
      hold: 0.4,
      cool: 0.2,
    }),
    frost: A({
      tile: k.hexstar,
      ramp: `frost`,
      life: [0.25, 0.35],
      s0: [0.13, 0.17],
      s1: [0.16, 0.2],
      add: 0.5,
      hold: 0.4,
      spin: 2,
      cool: 0.1,
      fadeIn: 0.3,
    }),
    fire: A({
      tile: k.flame,
      ramp: `fire`,
      mode: 3,
      life: [0.22, 0.38],
      s0: [0.16, 0.24],
      s1: [0.08, 0.12],
      stretch: 0.3,
      vy: [0.7, 1.3],
      add: 0.45,
      hold: 0.1,
      wob: 0.22,
      cool: 0.3,
      shape: `ring`,
      r: [0.02, 0.09],
      fadeIn: 0.1,
    }),
    arcane: A({
      tile: k.geo,
      ramp: `arcane`,
      life: [0.3, 0.42],
      s0: [0.16, 0.2],
      s1: [0.18, 0.22],
      add: 0.6,
      hold: 0.5,
      spin: 5,
      cool: 0.1,
      fadeIn: 0.25,
    }),
    life: A({
      tile: k.swirl5,
      ramp: `life`,
      life: [0.28, 0.4],
      s0: [0.15, 0.19],
      s1: [0.18, 0.23],
      add: 0.45,
      hold: 0.35,
      spin: 5,
      cool: 0.15,
      fadeIn: 0.25,
    }),
    holy: A({
      tile: k.glint8,
      ramp: `holy`,
      life: [0.2, 0.3],
      s0: [0.2, 0.28],
      s1: [0.24, 0.32],
      add: 0.6,
      hold: 0.4,
      cool: 0.15,
      spin: 1,
      fadeIn: 0.25,
    }),
  },
  Sp = j(N.rune, {
    life: [0.6, 0.6],
    hold: 0.7,
    s0: [0.075, 0.1],
    s1: [0.075, 0.1],
    swirl: 3,
    r: [0.4, 0.4],
  }),
  Cp = j(N.halo, { life: [0.14, 0.18], s0: [0.32, 0.38], s1: [0.34, 0.4], bright: 0.22, fadeIn: 0.3 });
function wp(e, { lamp: t = 14, ground: n = null, extra: r = null, big: i = 1 } = {}) {
  let a = w[e];
  return {
    start(t, r) {
      if (
        ((r.k = t.freeAnchor(yp(r.a, mp))),
        (r.light = t.light({ color: M[e], intensity: 0, radius: 4.5, position: mp })),
        n)
      ) {
        let e = r.a.p[0];
        r.keep(
          t.circles.put(n, e.x, t.gy(e.x, e.z), e.z, 1.05 * r.a.k, { life: r.dur + 0.4, bright: 0.65 }),
          t.circles,
        );
      }
    },
    tick(n, o, s) {
      let c = o.a,
        l = Math.min(1, o.t / Math.max(0.2, o.dur)),
        u = 0.8 + 0.85 * l;
      (c.klass === `gnome-mage` ? (yp(c, mp), (mp.y += 0.06)) : yp(c, mp),
        n.setAnchor(o.k, mp),
        o.light.position.copy(mp),
        (o.light.intensity = 0.5 * (t * (0.3 + l) * (0.9 + 0.1 * Math.sin(o.t * 31)))));
      for (let t = o.every(0, s, e === `fire` ? 26 : 9); t > 0; t--)
        n.glow.burst(xp[e], 1, mp, { anchor: o.k, k: u * i });
      for (let e = o.every(1, s, 7); e > 0; e--)
        n.glow.burst(Cp, 1, mp, { anchor: o.k, k: u * i, ramp: a });
      for (let e = o.every(2, s, 10 + 22 * l); e > 0; e--)
        n.glow.burst(N.mote, 1, mp, { anchor: o.k, k: 0.8 + 0.4 * l, ramp: a });
      r?.(n, o, s, l, mp);
    },
    end(e, t, n) {
      n === `done` &&
        (yp(t.a, mp),
        e.glow.burst(N.halo, 1, mp, { k: 0.6, ramp: a, life: 0.6 }),
        e.glow.burst(N.dash, 5, mp, { k: 0.5, ramp: a }));
    },
  };
}
var Tp = mi({
    color: 0xbfe2f7,
    v: [0.05, 0.2],
    vy: [-0.5, -0.15],
    s0: [0.06, 0.1],
    s1: [0.16, 0.24],
    life: [0.4, 0.7],
    alpha: 0.4,
    soft: 0.8,
  }),
  Ep = {
    storm: wp(`storm`, {
      extra(e, t, n, r) {
        for (let i = t.every(3, n, 9 + 9 * r); i > 0; i--)
          (hp.copy(t.a.p[4]),
            gp.copy(t.a.p[5]),
            T() < 0.45 && gp.set(hp.x + D(0.5), hp.y + D(0.5), hp.z + D(0.5)),
            B.bolt(e, hp, gp, {
              w: 0.045 + 0.03 * r,
              life: 0.1,
              forks: 1,
              jag: 0.35,
              thin: !0,
              ramp: `storm`,
              grow: 0.001,
            }));
      },
    }),
    frost: wp(`frost`, {
      extra(e, t, n, r, i) {
        for (let r = t.every(3, n, 12); r > 0; r--) e.glow.burst(N.flake, 1, i, { k: 0.8 });
        for (let r = t.every(4, n, 10); r > 0; r--) e.puffs.burst(Tp, 1, i, {});
        if (!t.f[0]) {
          t.f[0] = 1;
          let n = e.crystals.put(0, -0.05, 0, 0, 1, 0, 0.15, 0.42, t.dur + 0.5, {
            grow: t.dur,
            fade: 0.08,
            anchor: t.k,
          });
          t.keep(n, e.crystals);
        }
      },
    }),
    fire: wp(`fire`, {
      big: 1.1,
      lamp: 20,
      extra(e, t, n, r, i) {
        for (let a = t.every(3, n, 14 * r); a > 0; a--) e.glow.burst(N.ember, 1, i, { k: 0.8 });
      },
    }),
    arcane: wp(`arcane`, {
      ground: L.arcane,
      extra(e, t, n, r, i) {
        for (let r = t.every(3, n, 8); r > 0; r--) e.glow.burst(Sp, 1, i, { anchor: t.k });
      },
    }),
    life: wp(`life`, {
      ground: L.nature,
      extra(e, t, n, r, i) {
        for (let r = t.every(3, n, 9); r > 0; r--) e.glow.burst(N.leaf, 1, i, { k: 0.75 });
      },
    }),
    holy: wp(`holy`, {
      ground: L.holy,
      extra(e, t, n, r, i) {
        for (let r = t.every(3, n, 12); r > 0; r--) e.glow.burst(N.glint, 1, i, { k: 0.8 });
      },
    }),
  },
  em = A({
    tile: [k.splinter[0], k.brush[0]],
    ramp: `bone`,
    mode: 1,
    shape: `cone`,
    cone: 0.9,
    v: [1.5, 4],
    g: 7,
    drag: 3,
    life: [0.3, 0.5],
    s0: [0.03, 0.06],
    s1: [0.03, 0.05],
    stretch: 0.2,
    add: 0,
    hold: 0.7,
    cool: 0,
  }),
  tm = mi({
    color: 0xd9c3a4,
    v: [0.5, 1.3],
    vy: [0, 0.4],
    s0: [0.1, 0.16],
    s1: [0.28, 0.4],
    life: [0.28, 0.45],
    alpha: 0.5,
    soft: 0.6,
    shape: `cone`,
    cone: 0.6,
    drag: 4,
  });
function nm(e, t, n, r = 1, i = !1) {
  let a = z(e, n, 1, 0.5 * n.k, mp),
    o = vd[n.klass];
  ((a.y += D(0.15)),
    ff(t.root, n.root, hp),
    (hp.y = 0.45),
    o === `stål` || o === `ringbrynje`
      ? (B.impact(e, a, `impact`, 0.42 * r, {
          dir: hp,
          sparks: o === `stål` ? 10 : 6,
          star: N.spike,
          light: 7,
        }),
        i && B.cut(e, n, D(0.9), `steel`, 0.55 * r))
      : (B.cut(e, n, D(0.9), `steel`, 0.62 * r, 1, i ? N.cut : N.slash),
        e.glow.burst(em, 6, a, { dir: hp, k: r }),
        e.puffs.burst(tm, 3, a, { dir: hp, k: yr.on ? r * n.k : r }),
        e.flash(a, 0xffe2b8, 3 * r, 2.5, 0.15)),
    i || e.puffs.burst(P.step, 3, n.p[0], { k: yr.on ? n.k : 1.5 }));
}
function rm(e, t, n, r = 1) {
  let i = z(e, t, 1, 0.6 * t.k, mp),
    a = w[n];
  (e.glow.burst(im, 1, i, { k: r, ramp: a }),
    e.glow.burst(N.dash, 12, i, { k: 1.05 * r, ramp: a }),
    e.warps.put(i.x, i.y, i.z, 0.2, 1.5 * r, 0.26, 0.4, { width: 0.45 }),
    e.flash(i, M[n] ?? 0xffe0b0, 22 * r, 6, 0.28));
}
var im = j(N.spike, {
    life: [0.2, 0.22],
    s0: [0.75, 0.8],
    s1: [1.15, 1.2],
    sizePow: 5,
    add: 0.35,
    hold: 0.35,
    cool: 0.45,
  }),
  am = A({
    tile: k.crest,
    ramp: `steel`,
    life: [0.3, 0.3],
    s0: [0.4, 0.4],
    s1: [0.52, 0.52],
    sizePow: 5,
    rot: 0,
    add: 0.15,
    bright: 0.95,
    hold: 0.55,
    fadeIn: 0.015,
    cool: 0.1,
  }),
  om = j(N.cut, { ramp: `steel`, life: [0.18, 0.18], s0: [0.62, 0.62], s1: [0.8, 0.8] });
function sm(e, t, n) {
  let r = t.klass === `human-paladin` ? z(e, t, 5, 0.35, mp) : z(e, t, 1, 0.5, mp);
  (e.glow.put(
    am,
    r.x,
    r.y,
    r.z,
    0,
    0,
    0,
    Math.max(0.9, t.k),
    0,
    0,
    w[t.klass === `human-paladin` ? `holy` : `steel`],
  ),
    n ? df(t.p[1], n.p[1], hp) : hp.copy(t.dir),
    (hp.y += 0.3),
    e.glow.burst(N.spark, 12, r, { dir: hp, ramp: w.impact, k: 1 }),
    e.flash(r, M.impact ?? 0xffffff, 7, 3.5, 0.16));
}
function cm(e, t, n) {
  n ? df(t.p[1], n.p[1], hp) : hp.copy(t.dir);
  let r = z(e, t, 1, 0.45, mp).addScaledVector(hp, 0.25 * t.k);
  for (let n of [-1, 1])
    e.glow.pool.f[
      e.glow.put(om, r.x, r.y, r.z, 0, 0, 0, Math.max(0.9, t.k), 0, n > 0 ? 0.03 : 0, w.steel) + 10
    ] = n * 0.72;
  (e.glow.burst(N.star, 1, r, { ramp: w.steel, k: 0.6 }),
    (hp.y += 0.35),
    e.glow.burst(N.spark, 14, r, { dir: hp, ramp: w.impact, k: 1.1 }),
    e.flash(r, 0xffffff, 8, 3.5, 0.16));
}
var lm = j(N.slash, { ramp: `wind`, alpha: 0.6, s0: [0.5, 0.55], s1: [0.8, 0.9], life: [0.22, 0.26] });
function um(e, t) {
  (z(e, t, 1, 0.4, mp),
    e.glow.burst(lm, 2, mp, { k: 0.9 }),
    e.puffs.burst(P.step, 4, t.p[0], { k: 1.3 }));
}
function dm(e, t) {
  (z(e, t, 1, 0.75, mp),
    e.glow.burst(N.ringUp, 1, mp, { k: 0.7, ramp: w.holy }),
    e.glow.burst(N.spark, 6, mp, { dir: _p, ramp: w.holy, k: 0.8 }));
}
var fm = {
  land: pm(P.dustRing, {
    v: [1.6, 2.8],
    s0: [0.14, 0.22],
    s1: [0.4, 0.62],
    life: [0.4, 0.7],
    alpha: 0.65,
  }),
};
function pm(e, t) {
  let { rgb: n, k1: r, ...i } = e;
  return mi({ ...i, ...t });
}
var mm = j(N.wisp, {
  ramp: `spirit`,
  life: [0.8, 1.5],
  vy: [0.5, 1.2],
  s0: [0.24, 0.4],
  s1: [0.1, 0.16],
  add: 0.45,
  hold: 0.15,
  delay: 0.7,
  alpha: 0.85,
  bright: 1,
  r: [0.05, 0.6],
});
function hm(e, t, n) {
  (e.floor(t.root, mp),
    hp.copy(t.p[1]),
    e.puffs.burst(P.dustRing, 9, mp, { k: 0.95, delay: 0.38 }),
    e.glow.burst(N.drop, 8, hp, { dir: _p }),
    e.glow.burst(mm, 14, mp, {}),
    e.glow.burst(N.ember, 12, hp, { ramp: w.spirit, delay: 0.8, life: 1.3 }),
    e.after(0.75, gm, e, mp.x, mp.z),
    e.feel(hp, 0.7, n.src, n.dst, { punch: 3, dur: 0.5 }));
}
var gm = (e, t, n) => {
    (mp.set(t, e.gy(t, n), n),
      B.wave(e, mp, 0.3, 1.9, `spirit`, { w: 0.35, life: 0.55, warp: 0.12, alpha: 0.7 }),
      e.flash(hp.set(t, 1, n), M.spirit, 12, 5, 0.7));
  },
  _m = O(),
  vm = O(),
  ym = O(),
  bm = O(),
  xm = O(),
  Sm = O(0, 1, 0);
(new Tt(), new n());
var Cm = A({
    tile: k.link,
    ramp: `stone`,
    shape: `sphere`,
    v: [1.5, 3.6],
    vy: [0.6, 1.8],
    g: 11,
    drag: 0.6,
    life: [0.5, 0.9],
    s0: [0.12, 0.16],
    s1: [0.11, 0.15],
    spin: 10,
    add: 0,
    hold: 0.8,
    bounce: 0.35,
    cool: 0,
  }),
  wm = A({
    tile: k.link,
    ramp: `rage`,
    life: [1, 1],
    s0: [0.12, 0.12],
    add: 0.1,
    hold: 0.94,
    swirl: 2.2,
    fadeIn: 0.04,
    cool: 0.1,
    rot: 0.6,
  }),
  Tm = A({
    tile: k.skull,
    ramp: `blood`,
    life: [0.55, 0.55],
    s0: [0.42, 0.42],
    s1: [0.62, 0.62],
    sizePow: 3,
    rot: 0,
    vy: [0.7, 0.7],
    v: [0, 0],
    drag: 2,
    add: 0.2,
    hold: 0.35,
    cool: 0.1,
    bright: 1.4,
  }),
  Em = Ci({
    style: `beam`,
    ramp: `dust`,
    bright: 1.5,
    alpha: 0.65,
    add: 0.1,
    nu: 0.5,
    nv: 1,
    scroll: 2,
    soft: 0.2,
  }),
  eh = [-0.62, -0.24, 0.3, 0.68],
  th = pm(P.dust, {
    v: [0.3, 1.1],
    vy: [0.15, 0.5],
    s0: [0.16, 0.26],
    s1: [0.5, 0.75],
    life: [0.4, 0.7],
    alpha: 0.7,
  }),
  nh = j(N.dash, {
    ramp: `rage`,
    shape: `cone`,
    cone: 0.5,
    v: [9, 15],
    drag: 4,
    life: [0.25, 0.4],
    s0: [0.4, 0.7],
    s1: [0.3, 0.4],
    stretch: 0.06,
  }),
  rh = A({
    tile: k.skull,
    ramp: `shadow`,
    life: [1, 1],
    s0: [0.25, 0.25],
    add: 0.1,
    hold: 0.94,
    rot: 0,
    cool: -0.1,
    fadeIn: 0.04,
    bright: 1.5,
  }),
  ih = pm(P.shadow, {
    v: [0.05, 0.3],
    vy: [0.1, 0.5],
    s0: [0.12, 0.18],
    s1: [0.3, 0.42],
    life: [0.4, 0.6],
    alpha: 0.7,
    soft: 0.45,
  }),
  ah = I(F.blood, `blood`, { bright: 0.95, nu: 0.9, nv: 2.2 }),
  oh = pm(P.dustRing, {
    v: [0.4, 1.1],
    vy: [0.1, 0.6],
    r: [1.1, 2],
    swirl: -4.2,
    s0: [0.2, 0.32],
    s1: [0.5, 0.75],
    life: [0.4, 0.65],
    alpha: 0.55,
  }),
  sh = pm(P.dustRing, {
    v: [7, 11],
    drag: 2.4,
    s0: [0.3, 0.5],
    s1: [0.8, 1.2],
    life: [0.6, 1],
    alpha: 0.6,
  }),
  ch = j(N.star, { ramp: `ember`, life: [0.09, 0.12], s0: [0.12, 0.16], s1: [0.34, 0.4] }),
  lh = 0.021,
  uh = 0.17,
  dh = 0.56,
  fh = O(),
  ph = {
    hogg: {
      trail: { look: F.rage, dur: 0.24 },
      hit(e, t, n, r) {
        let i = B.cut(e, n, -0.72, `rage`, 1.25);
        (ff(t.root, n.root, vm),
          (vm.y = 0.35),
          B.impact(e, i, `rage`, 0.8, { dir: vm, sparks: 16, light: 18 }),
          e.glow.burst(N.ember, 9, i, { k: 1.1 }),
          e.debris.burst(4, n.p[0], { color: 0x9a6238, size: [0.04, 0.1] }),
          B.dust(e, n.p[0], 5, 0.75),
          e.ground.put(L.crack, n.root.x, e.gy(n.root.x, n.root.z), n.root.z, 1.15, { life: 2.4 }),
          e.feel(i, 0.55, t.id, n.id, { punch: 2.2 }));
      },
    },
    storm: {
      charge: {
        start(e, t) {
          let n = t.a;
          (e.floor(n.root, _m),
            B.dust(e, _m, 9, 1, { ring: !0 }),
            e.ground.put(L.crack, _m.x, _m.y, _m.z, 1.3),
            B.wave(e, _m, 0.3, 2.2, `dust`, { w: 0.5, life: 0.35, warp: 0.25 }),
            e.debris.burst(6, _m, { color: 0x9a6238 }));
          for (let n = 0; n < eh.length; n++)
            t.trails.push(
              e.strips
                .trail()
                .start(Em, n % 3 ? 0.3 : 0.48, { w: n % 3 ? 0.07 : 0.11, taper: 1, sub: 2 }),
            );
        },
        tick(e, t, n) {
          let r = t.a,
            i = r.dir;
          e.floor(r.root, _m);
          for (let e = 0; e < eh.length; e++) {
            let n = eh[e] * r.k;
            t.trails[e]?.point(_m.x + i.z * n, _m.y + 0.05, _m.z - i.x * n);
          }
          vm.copy(i).multiplyScalar(-1).setY(0.35);
          for (let a = t.every(1, n, 30); a > 0; a--) {
            let t = E(0.15, 0.6) * (T() < 0.5 ? -1 : 1) * r.k;
            (ym.set(_m.x - i.x * 0.35 + i.z * t, _m.y + 0.08, _m.z - i.z * 0.35 - i.x * t),
              e.puffs.burst(th, 1, ym, {}),
              T() < 0.3 && e.debris.burst(1, ym, { color: 0x9a6238, dir: vm, size: [0.04, 0.09] }));
          }
        },
      },
      hit(e, t, n) {
        let r = z(e, n, 1, 0.6, _m);
        (ff(t.root, n.root, vm),
          (vm.y = 0.5),
          B.impact(e, r, `impact`, 1, { dir: vm, sparks: 18, star: N.shock, light: 22 }),
          e.floor(n.root, ym),
          B.wave(e, ym, 0.4, 3.2, `rage`, { w: 0.5, life: 0.36, warp: 0.4 }),
          B.dust(e, ym, 12, 1.05, { ring: !0 }),
          e.ground.put(L.crack, ym.x, ym.y, ym.z, 1.7),
          e.debris.burst(8, ym, { color: 0x9a6238, dir: vm }),
          e.feel(r, 0.8, t.id, n.id, { punch: 3.5, dur: 0.35 }));
      },
    },
    virvel: {
      cast: {
        start(e, t) {
          (e.floor(t.a.root, _m), B.dust(e, _m, 8, 0.9, { ring: !0 }));
          let n = e.strips.trail().start(F.rage, 0.3, { sub: 6 });
          t.trails.push(n);
        },
        tick(e, t, n) {
          let r = t.a;
          t.trails[0]?.add(r.wb.r.x, r.wb.r.y, r.wb.r.z, r.wt.r.x, r.wt.r.y, r.wt.r.z);
          for (let i = t.every(0, n, 5.2); i > 0; i--)
            (_m.set(0, r.h * E(0.36, 0.55), 0),
              bm.set(1, D(0.12), D(0.1)),
              xm.set(D(0.1), D(0.12), 1),
              e.strips
                .shape()
                .slash(F.steel, 0.3, _m, bm, xm, 1.3, 2.5 + T() * 0.4, 6.2, 0.4, { sweep: 0.6 })
                .attach(r.p[0]));
          for (let i = t.every(1, n, 24); i > 0; i--) e.puffs.burst(oh, 1, _m, { anchor: r.a(0) });
          for (let i = t.every(2, n, 1.6); i > 0; i--)
            B.wave(e, e.floor(r.root, _m), 1.2, 4.6, `dust`, {
              w: 0.35,
              life: 0.4,
              warp: 0.14,
              alpha: 0.5,
            });
        },
      },
      hit(e, t, n) {
        let r = B.cut(e, n, 1.57 + D(0.3), `rage`, 0.85);
        (ff(t.root, n.root, vm),
          (vm.y = 0.4),
          B.impact(e, r, `impact`, 0.5, { dir: vm, sparks: 8, light: 8 }),
          e.feel(r, 0.26, t.id, n.id));
      },
    },
    knekk: {
      trail: { look: F.steel, dur: 0.2 },
      hit(e, t, n) {
        (_m.copy(n.p[0]),
          (_m.y += 0.38 * n.k),
          ff(t.root, n.root, bm),
          bm.negate(),
          xm.set(-bm.z, 0.12, bm.x),
          e.strips.shape().slash(F.blood, 0.34, _m, bm, xm, 0.45, 1.25, -1.7, 1.7, { sweep: 0.3 }),
          z(e, _m, 0, 0.4, vm),
          B.impact(e, vm, `blood`, 0.5, { sparks: 0, light: 6 }),
          e.glow.burst(Cm, 4, vm, {}),
          e.glow.burst(N.drop, 6, vm, { dir: Sm }),
          B.dust(e, n.p[0], 4, 0.6),
          e.feel(vm, 0.32, t.id, n.id));
      },
    },
    nadestot: {
      trail: { look: F.steel, dur: 0.18 },
      swing(e, t, n, r, i) {
        for (let n = 0; n < 2; n++)
          e.glow.burst(N.sun, 1, t.p[6], { anchor: t.a(6), ramp: w.rage, k: 0.45, delay: n * 0.1 });
        (e.glow.burst(N.mote, 12, t.p[6], { anchor: t.a(6), ramp: w.rage, k: 1.1 }),
          e.after(Math.max(0, i - 0.07), mh, e, t, n));
      },
      hit(e, t, n) {
        let r = B.cut(e, n, 0.12, `blood`, 1.5);
        (ff(t.root, n.root, vm),
          (vm.y = 0.55),
          B.impact(e, r, `rage`, 1.05, { dir: vm, sparks: 20, light: 30 }),
          e.glow.burst(N.drop, 24, r, { dir: vm, k: 1.2 }),
          _m.copy(n.p[2]),
          (_m.y += 0.55),
          e.glow.burst(Tm, 1, _m, { delay: 0.05 }),
          e.floor(n.root, ym),
          e.ground.put(L.crackHot, ym.x, ym.y, ym.z, 2, { life: 3.2, bright: 0.8 }),
          B.dust(e, ym, 9, 1, { ring: !0 }),
          e.debris.burst(9, ym, { color: 9065008, dir: vm }),
          e.warps.put(r.x, r.y, r.z, 0.3, 2.2, 0.3, 0.45),
          e.feel(r, 1, t.id, n.id, { punch: 4.5, dur: 0.42 }));
      },
    },
    nevestot: {
      hit(e, t, n) {
        let r = z(e, n, 2, 0.5, _m);
        (ff(t.root, n.root, vm),
          (vm.y = 0.25),
          B.impact(e, r, `impact`, 0.72, { dir: vm, sparks: 7, star: N.spike, light: 12 }),
          e.warps.put(r.x, r.y, r.z, 0.15, 1, 0.22, 0.4),
          e.feel(r, 0.38, t.id, n.id, { punch: 1.5 }));
      },
    },
    krigsbrol: {
      release(e, t) {
        (e.glow.burst(N.mote, 10, t.p[2], { anchor: t.a(2), ramp: w.rage }), e.after(0.15, hh, e, t));
      },
    },
    steinhud: {
      release(e, t) {
        (e.floor(t.root, _m),
          e.ground.put(L.crack, _m.x, _m.y, _m.z, 1.6),
          B.dust(e, _m, 6, 0.7, { ring: !0 }),
          e.debris.burst(7, _m, {
            color: 7035468,
            up: [2.5, 4.5],
            speed: [0.5, 1.6],
            size: [0.04, 0.09],
            r: 0.9,
          }),
          e.feel(_m, 0.3, t.id, t.id));
      },
    },
  };
function mh(e, t, n) {
  (ff(t.root, n.root, bm),
    _m.copy(t.p[1]).addScaledVector(bm, 0.35),
    e.strips.shape().slash(ah, 0.34, _m, bm, Sm, 1.55, 2.5, 2, -0.95, { sweep: 0.22, grow: 0.06 }));
}
function hh(e, t) {
  e.floor(t.root, _m);
  for (let t = 0; t < 3; t++)
    B.wave(e, _m, 0.5, 8, `rage`, {
      w: 0.75 - t * 0.15,
      life: 0.55,
      delay: t * 0.13,
      warp: t ? 0 : 0.55,
      alpha: 0.85 - t * 0.18,
      h: 0,
      pow: 1.9,
    });
  (B.wave(e, _m, 0.5, 7.4, `rage`, { h: 0.9, life: 0.5, warp: 0, alpha: 0.4, wave: 0.6, pow: 1.9 }),
    e.puffs.burst(sh, 18, _m, {}),
    z(e, t, 2, 0.35, vm),
    ym.copy(t.dir),
    (ym.y = 0.1),
    e.glow.burst(nh, 16, vm, { dir: ym }),
    e.warps.put(t.p[2].x, t.p[2].y, t.p[2].z, 0.3, 3.4, 0.45, 0.6, { width: 0.4 }),
    e.warps.put(t.p[2].x, t.p[2].y, t.p[2].z, 0.2, 2.6, 0.4, 0.4, { delay: 0.16 }),
    e.flash(vm, M.rage, 26, 9, 0.45),
    e.feel(_m, 0.75, t.id, t.id, { punch: 3, dur: 0.55 }));
}
var gh = {
    storm: {
      start(e, t) {
        B.stun(e, t, t.a, t.dur, `holy`);
      },
    },
    knekk: {
      start(e, t) {
        for (let n = 0; n < 4; n++) {
          let r = (n / 4) * 6.283,
            i = t.a;
          t.keep(
            e.glow.put(
              wm,
              Math.cos(r) * 0.42 * i.k,
              0.16,
              Math.sin(r) * 0.42 * i.k,
              0,
              0,
              0,
              i.k,
              i.a(0),
              0,
              -1,
              t.dur,
            ),
            e.glow,
          );
        }
      },
      end(e, t) {
        e.glow.burst(Cm, 5, t.a.p[0], { k: 0.8 });
      },
    },
    krigsbrol: {
      start(e, t) {
        t.keep(e.glow.put(rh, 0, 0.2 * t.a.k, 0, 0, 0, 0, 0.92 * t.a.k, t.a.a(3), 0, -1, t.dur), e.glow);
      },
      tick(e, t, n) {
        for (let r = t.every(0, n, 7); r > 0; r--)
          e.puffs.burst(ih, 1, pp(e, t.a.p[2], 0.45, _m), { k: 0.7 });
      },
    },
    steinhud: {
      start(e, t) {
        (e.skins.on(t.a.view, `steinhud`, Cs.stone, { rank: 3, gain: 1.1, rate: 7 }),
          (t.light = e.light({ color: M.fire, intensity: 0, radius: 3.5, position: t.a.p[1] })));
      },
      tick(e, t, n) {
        let r = t.a,
          i = r.armor,
          a = t.dur - t.t,
          o = Math.max(0, 1 - a / 0.7);
        if (
          ((t.f[1] = Math.max(0, t.f[1] - n * 2.6)),
          t.light.position.copy(r.p[1]),
          (t.light.intensity = 0.5 * (10 * t.f[1] + 6 * o)),
          i && r.view.root?.visible !== !1)
        ) {
          for (let a = 0; a < i.length; a++) {
            let s = t.t - a * lh,
              c = s / uh,
              l = s - uh;
            if (c <= 0) continue;
            let u = i[a];
            if (c < 1) {
              e.plates.where(u, vm, ym);
              let t = Math.atan2(ym.z, ym.x) + (a % 2 ? 0.5 : -0.5);
              (fh.set(
                r.root.x + Math.cos(t) * 1.05,
                e.gy(r.root.x, r.root.z) + 0.05 + Math.sin(c * 3.14) * 0.5,
                r.root.z + Math.sin(t) * 1.05,
              ),
                e.plates.draw(u, {
                  from: fh,
                  u: c ** 2.2,
                  k: 0.55 + 0.45 * c,
                  hot: 0.16,
                  glow: 1.3,
                  tumble: 5,
                }));
              continue;
            }
            l < n &&
              (e.plates.where(u, vm, ym),
              (ym.y += 0.3),
              e.glow.burst(N.spark, 5, vm, { dir: ym, k: 0.75, ramp: w.ember }),
              e.glow.burst(ch, 1, z(e, vm, 0, 0.12, bm), {}),
              e.puffs.burst(P.step, 1, vm, { k: 1.1 }),
              (t.f[1] = Math.max(t.f[1], 0.45)));
            let d = Math.max(0, 1 - l / 0.14),
              f = Math.max(0, 1 - l / 0.4) ** 2 * 0.34,
              p = 0.7 + 0.2 * Math.sin(t.t * 3.1 + a * 1.7),
              m = u.kind === `skulder` ? 1 : 1.08;
            e.plates.draw(u, {
              k: m + 0.2 * d * d,
              lift: o * (0.02 + 0.015 * Math.sin(t.t * 55 + a * 2.3)),
              hot: f + t.f[1] * 0.12 + o * o * 0.35,
              glow: p + t.f[1] * 1.5 + o * 1.8,
            });
          }
          t.t >= dh &&
            t.t - n < dh &&
            (e.floor(r.root, _m),
            B.wave(e, _m, 0.4, 2, `dust`, { w: 0.45, life: 0.3, warp: 0.35, alpha: 0.6 }),
            B.dust(e, _m, 6, 0.7, { ring: !0 }),
            e.flash(r.p[1], M.fire, 14, 5, 0.25),
            e.feel(_m, 0.32, r.id, r.id, { punch: 1.2 }));
        }
      },
      absorb(e, t) {
        t.f[1] = 1;
        let n = z(e, t.a, 1, 0.6, _m);
        (e.debris.burst(2, n, { color: 7035468, size: [0.03, 0.07], speed: [1, 3], up: [1, 3] }),
          e.glow.burst(N.spark, 6, n, { dir: Sm, k: 0.8, ramp: w.ember }));
      },
      end(e, t) {
        let n = t.a,
          r = n.armor;
        if ((e.skins.off(n.view, `steinhud`, 6), e.floor(n.root, _m), r))
          for (let t of r)
            (e.plates.where(t, vm, ym),
              e.debris.burst(2, vm, {
                color: 7035468,
                hot: 1,
                size: [0.07, 0.15],
                speed: [2.2, 4.6],
                up: [0.8, 3],
                dir: ym,
                spread: 0.5,
                r: 0.08,
                life: [0.8, 1.4],
              }),
              e.glow.burst(N.spark, 3, vm, { dir: ym, k: 0.9, ramp: w.ember }));
        (e.glow.burst(N.sun, 1, z(e, n, 1, 0.3, vm), { ramp: w.ember, k: 1.3 }),
          B.wave(e, _m, 0.4, 3.2, `dust`, { w: 0.6, life: 0.36, warp: 0.5, alpha: 0.6 }),
          B.dust(e, _m, 9, 1, { ring: !0 }),
          e.warps.put(n.p[1].x, n.p[1].y, n.p[1].z, 0.3, 2, 0.28, 0.45),
          e.flash(n.p[1], M.fire, 22, 6, 0.3),
          e.feel(_m, 0.35, n.id, n.id, { punch: 1.6 }));
      },
    },
  },
  V = O(),
  _h = O(),
  vh = O(),
  yh = O();
O();
var bh = O(0, 1, 0),
  xh = A({
    tile: k.glint8,
    ramp: `storm`,
    life: [0.07, 0.1],
    s0: [0.34, 0.44],
    s1: [0.38, 0.5],
    add: 0.55,
    hold: 0.4,
    cool: 0.1,
  }),
  Sh = ca({
    quad: 0,
    ramp: `storm`,
    bright: 0.32,
    base: 0.8,
    color: 1318943,
    life: 3.4,
    grow: 0.12,
    fade: 1.1,
    glowLife: 2.4,
  }),
  Ch = ca({
    quad: 2,
    ramp: `storm`,
    bright: 0.7,
    base: 0.7,
    color: 1183504,
    life: 2.2,
    grow: 0.05,
    fade: 0.8,
    glowLife: 0.8,
  }),
  wh = I(F.tail, `wind`, { alpha: 0.8, add: 0.3 }),
  Th = I(F.tail, `life`, { alpha: 0.85, add: 0.35 });
F.wind;
var Eh = I(F.tail, `spirit`, { add: 0.45, alpha: 0.85 }),
  eg = I(F.tail, `frost`, { add: 0.4 }),
  tg = pm(P.dustRing, {
    v: [6, 10],
    drag: 2.6,
    s0: [0.3, 0.5],
    s1: [0.85, 1.25],
    life: [0.6, 1],
    alpha: 0.6,
  }),
  ng = j(N.dash, { ramp: `wind`, v: [4, 8], life: [0.2, 0.35] }),
  rg = j(N.leaf, { v: [0.2, 0.7], vy: [1.6, 3], g: 0.4, r: [0.35, 0.75], life: [0.8, 1.3] }),
  ig = j(N.glint, { ramp: `life`, vy: [0.6, 1.5], r: [0.2, 0.7] }),
  ag = j(N.wisp, {
    ramp: `spirit`,
    life: [0.3, 0.5],
    s0: [0.14, 0.22],
    s1: [0.07, 0.1],
    add: 0.4,
    vy: [0.2, 0.6],
    bright: 1,
  }),
  og = j(N.flake, { r: [0.15, 0.45], v: [0.1, 0.4], vy: [0.1, 0.5], life: [0.5, 0.9] }),
  sg = (e, t, n) => e.glow.burst(xh, 1, t, { anchor: n });
function cg(e, t, n = 1) {
  let r = z(e, t, 1, 0.5, V);
  B.impact(e, r, `storm`, 0.75 * n, {
    dir: bh,
    sparks: Math.round(12 * n),
    light: 24 * n,
    star: N.spike,
  });
  for (let r = 0; r < 4; r++) {
    let i = (r / 4) * 6.283 + D(0.6),
      a = E(0.8, 1.5) * n;
    (_h.copy(t.p[1]),
      vh.set(_h.x + Math.cos(i) * a, e.gy(_h.x, _h.z) + 0.03, _h.z + Math.sin(i) * a),
      B.bolt(e, _h, vh, { w: 0.07, life: 0.24, forks: 1, jag: 0.28, delay: r * 0.03 }));
  }
  return r;
}
var lg = {
    lynbolt: {
      cast: Ep.storm,
      release(e, t) {
        (yp(t, V), B.impact(e, V, `storm`, 0.55, { sparks: 6, light: 16 }));
      },
      fly: {
        start(e, t) {
          ((t.s = B.bolt(e, t.v[0], t.v[0], {
            w: 0.15,
            life: 9,
            forks: 2,
            jag: 0.12,
            hz: 34,
            grow: 0.001,
          })),
            (t.s2 = B.bolt(e, t.v[0], t.v[0], {
              w: 0.07,
              life: 9,
              forks: 1,
              jag: 0.3,
              hz: 40,
              grow: 0.001,
              thin: !0,
            })),
            (t.s.hold = t.s2.hold = !0),
            (t.light = e.light({ color: M.storm, intensity: 13, radius: 6, position: t.v[0] })));
        },
        tick(e, t, n) {
          let r = t.v[0],
            i = Math.min(3.4, t.gone);
          for (let e of [t.s, t.s2])
            (e.b.copy(r), e.a.copy(r).addScaledVector(t.v[1], -Math.max(0.3, i)));
          t.light.position.copy(r);
          for (let i = t.every(0, n, 40); i > 0; i--) sg(e, r, t.k);
          for (let i = t.every(1, n, 40); i > 0; i--)
            e.glow.burst(N.spark, 1, r, { dir: bh, ramp: w.storm, k: 0.7 });
        },
        end(e, t, n) {
          (n === `treff` && t.src && (t.s.b.copy(t.src.p[1]), t.s2.b.copy(t.src.p[1])),
            t.s.fadeOut(0.14),
            t.s2.fadeOut(0.12));
        },
      },
      hit(e, t, n) {
        let r = cg(e, n, 1.1);
        (e.floor(n.root, _h),
          e.ground.put(Ch, _h.x, _h.y, _h.z, 1.1),
          e.warps.put(r.x, r.y, r.z, 0.2, 1.5, 0.25, 0.35),
          e.feel(r, 0.5, t.id, n.id, { punch: 2 }));
      },
    },
    kjedelyn: {
      cast: Ep.storm,
      release(e, t) {
        (yp(t, V), B.impact(e, V, `storm`, 0.7, { sparks: 8, light: 20 }));
      },
      hop(e, t, n, r) {
        let i = r.first ? yp(t, V) : V.copy(t.p[1]);
        (_h.copy(n.p[1]),
          B.bolt(e, i, _h, { w: 0.21, life: 0.42, forks: 6, jag: 0.13, arc: 0.35, hz: 20 }),
          B.bolt(e, i, _h, { w: 0.08, life: 0.5, forks: 3, jag: 0.24, arc: -0.2, hz: 26, thin: !0 }),
          vh.addVectors(i, _h).multiplyScalar(0.5),
          e.flash(vh, M.storm, 20, 8, 0.3));
      },
      hit(e, t, n) {
        let r = cg(e, n, 0.95);
        (B.wave(e, e.floor(n.root, _h), 0.3, 1.9, `storm`, { w: 0.3, life: 0.35, warp: 0.15 }),
          e.feel(r, 0.45, t.id, n.id, { punch: 1.6 }));
      },
    },
    froststot: {
      release(e, t, n) {
        n &&
          (yp(t, V), B.impact(e, V, `frost`, 0.5, { sparks: 0, light: 10 }), e.after(0.06, fg, e, t, n));
      },
      hit(e, t, n) {
        let r = z(e, n, 1, 0.5, V);
        (B.impact(e, r, `frost`, 0.7, { sparks: 0, star: N.shock, light: 18 }), e.floor(n.root, _h));
        for (let t = 0; t < 9; t++) {
          let r = (t / 9) * 6.283 + D(0.25),
            i = E(0.45, 0.75) * n.k;
          e.crystals.put(
            _h.x + Math.cos(r) * i,
            _h.y,
            _h.z + Math.sin(r) * i,
            Math.cos(r) * 0.55,
            1,
            Math.sin(r) * 0.55,
            E(0.2, 0.34),
            E(0.7, 1.35) * n.k,
            E(0.7, 1),
            { grow: 0.09, fade: 0.2, delay: (t % 3) * 0.02 },
          );
        }
        (e.puffs.burst(P.frost, 6, _h, { k: 0.8 }),
          B.shards(e, r, 13, `frost`),
          e.ground.put(L.frost, _h.x, _h.y, _h.z, 1.5, { life: 2.6 }),
          e.feel(r, 0.42, t.id, n.id, { punch: 1.5 }));
      },
    },
    vindstot: {
      release(e, t, n) {
        if (n) {
          (yp(t, V), df(V, n.p[1], yh));
          for (let t = 0; t < 3; t++)
            e.strips
              .shape()
              .cork(wh, 0.3, V, n.p[1], 0.12, 0.62 + 0.12 * t, 2.2, 0.13, {
                phase: t * 2.094,
                delay: t * 0.02,
                len: 0.55,
              });
          (_h.copy(V).addScaledVector(yh, 1),
            e.strips.shape().beam(wh, 0.2, V, n.p[1], 0.1, { w1: 0.3, open: 0.4 }),
            e.after(0.11, pg, e, t, n));
        }
      },
    },
    helbredelse: {
      cast: Ep.life,
      heal(e, t, n) {
        hg(e, n, 1);
      },
    },
    livstotem: {
      release(e, t) {
        (e.glow.burst(N.leaf, 8, t.p[4], {}), B.impact(e, t.p[4], `life`, 0.4, { sparks: 0, light: 8 }));
      },
      zone: {
        start(e, t) {
          let n = t.v[0];
          ((t.mesh = e.totems.take(M.life)),
            t.mesh.position.set(n.x, n.y - 2.2, n.z),
            (t.mesh.rotation.y = Math.atan2(e.cam.x - n.x, e.cam.z - n.z) + 0.3),
            t.mesh.scale.setScalar(1.08),
            B.dust(e, n, 8, 0.9, { ring: !0 }),
            e.debris.burst(8, n, { color: 9144208, r: 0.4 }),
            e.ground.put(L.crack, n.x, n.y, n.z, 1.3, { life: t.dur }),
            t.keep(e.circles.put(dg, n.x, n.y, n.z, 2.3, { life: t.dur + 0.5 }), e.circles),
            B.wave(e, n, 0.4, 11, `life`, { w: 0.7, life: 0.9, warp: 0.2, pow: 2 }),
            (t.light = e.light({
              color: M.life,
              intensity: 0,
              radius: 6,
              position: V.set(n.x, n.y + 2, n.z),
            })),
            e.feel(n, 0.25, t.src?.id, null));
        },
        tick(e, t, n) {
          let r = t.v[0],
            i = Math.min(1, t.t / 0.32),
            a = 1 - (1 - i) ** 3 + Math.sin(i * Math.PI) * 0.12,
            o = t.dur - t.t,
            s = Math.min(1, Math.max(0, o) / 0.45);
          (t.mesh.position.set(r.x, r.y - 2.2 + 2.2 * a * s, r.z),
            t.light.position.set(r.x, r.y + 2, r.z),
            (t.light.intensity = 0.5 * (11 * i * (0.85 + 0.15 * Math.sin(t.t * 3.2)))),
            V.set(r.x, r.y + 2 * i, r.z));
          for (let r = t.every(0, n, 7); r > 0; r--) e.glow.burst(N.leaf, 1, V, { k: 0.8 });
          for (let i = t.every(1, n, 1); i > 0; i--)
            (e.glow.burst(N.halo, 1, V, { ramp: w.life, k: 0.9 }),
              B.wave(e, r, 0.6, 11, `life`, { w: 0.3, life: 1.05, alpha: 0.4, warp: 0, pow: 1.6 }));
        },
        end(e, t, n) {
          let r = t.v[0];
          ((t.mesh.visible = !1),
            n === `stomped`
              ? (B.wreck(e, t), e.glow.burst(N.leaf, 16, V.set(r.x, r.y + 1, r.z), { k: 1.1 }))
              : (B.dust(e, r, 7, 0.8),
                e.glow.burst(N.leaf, 14, V.set(r.x, r.y + 0.7, r.z), {}),
                e.debris.burst(6, r, { color: 8354694, long: 1.2 })));
        },
      },
      heal(e, t, n) {
        (V.copy(n.p[0]),
          e.glow.burst(rg, 3, V, { k: 0.8 }),
          e.glow.burst(ig, 4, n.p[1], {}),
          e.strips
            .shape()
            .helix(Th, 0.7, ug, 0.5 * n.k, n.h * 0.8, 1.2, 0.05, { phase: T() * 6 })
            .attach(n.p[0]));
      },
    },
    tordenbrak: {
      release(e, t) {
        for (let n = 0; n < 3; n++)
          (_h.copy(t.p[4]).add(vh.set(D(1), E(1.5, 2.5), D(1))),
            B.bolt(e, _h, t.p[n % 2 ? 4 : 5], { w: 0.07, life: 0.14, thin: !0 }));
        e.after(0.12, gg, e, t);
      },
      hit(e, t, n) {
        let r = cg(e, n, 0.8);
        e.feel(r, 0.45, t.id, n.id, { punch: 2 });
      },
    },
    andelop: {
      release(e, t) {
        (e.floor(t.root, V),
          B.wave(e, V, 0.3, 2.4, `spirit`, { w: 0.4, life: 0.4, warp: 0.25 }),
          e.glow.burst(ng, 12, t.p[1], { ramp: w.spirit, k: 0.8 }),
          e.glow.burst(ag, 9, V, { k: 1.5 }),
          e.flash(t.p[1], M.spirit, 12, 5, 0.3),
          e.feel(V, 0.15, t.id, t.id, { punch: 2.5, dur: 0.4 }));
      },
    },
  },
  ug = O(),
  dg = ca({
    quad: 2,
    ramp: `life`,
    bright: 0.55,
    life: 10,
    grow: 0.6,
    fade: 0.6,
    spin: 0.35,
    base: 0.1,
    color: 274466,
    pulse: 0.35,
  });
function fg(e, t, n) {
  (yp(t, V),
    e.strips.shape().beam(eg, 0.24, V, n.p[1], 0.16, { w1: 0.34, open: 0.05 }),
    df(V, n.p[1], yh));
  for (let t = 1; t < 6; t++) (_h.lerpVectors(V, n.p[1], t / 6), e.glow.burst(og, 2, _h, {}));
}
function pg(e, t, n) {
  let r = z(e, n, 1, 0.5, V);
  (e.glow.burst(mg, 1, r, {}),
    e.glow.burst(ng, 14, r, { k: 1.1 }),
    e.glow.burst(N.leaf, 9, r, { k: 0.9 }),
    B.wave(e, e.floor(n.root, _h), 0.3, 2.2, `wind`, { w: 0.4, life: 0.35, warp: 0.35 }),
    B.dust(e, _h, 7, 0.8, { ring: !0 }),
    e.warps.put(r.x, r.y, r.z, 0.2, 1.7, 0.3, 0.55),
    e.feel(r, 0.3, t.id, n.id, { punch: 1.2 }));
}
var mg = A({
  tile: k.swirl5,
  ramp: `wind`,
  life: [0.3, 0.3],
  s0: [0.4, 0.4],
  s1: [0.8, 0.8],
  sizePow: 3,
  spin: 14,
  add: 0.15,
  hold: 0,
  wob: 0.12,
  cool: 0.55,
  alpha: 0.8,
});
function hg(e, t, n) {
  (e.floor(t.root, V), e.circles.put(L.nature, V.x, V.y, V.z, 1.45 * t.k * n, { life: 1.3 }));
  for (let n = 0; n < 2; n++)
    e.strips
      .shape()
      .helix(Th, 0.85, ug, 0.62 * t.k, t.h * 1.05, 1.5, 0.1, { phase: n * Math.PI, len: 0.55 })
      .attach(t.p[0]);
  (e.glow.burst(rg, 14, V, { k: t.k }),
    e.glow.burst(ig, 12, t.p[1], { k: 1.1 }),
    V.copy(t.p[1]),
    e.glow.burst(N.halo, 1, V, { ramp: w.life, k: 1.25 * t.k, life: 1.6 }),
    e.flash(z(e, t, 1, 0.8, _h), M.life, 15 * n, 5, 0.6));
}
function gg(e, t) {
  (e.floor(t.root, V),
    e.ground.put(Sh, V.x, V.y, V.z, 4.2),
    B.wave(e, V, 0.6, 7.5, `storm`, { bright: 0.5, w: 0.7, life: 0.45, warp: 0.6 }),
    B.wave(e, V, 0.5, 6.4, `storm`, { h: 1.1, wave: 0.8, life: 0.38, warp: 0, alpha: 0.5 }),
    e.puffs.burst(tg, 16, V, {}),
    e.debris.burst(14, V, { color: 9067062, speed: [3, 7], up: [2, 5], r: 1 }));
  for (let t = 0; t < 9; t++) {
    let n = (t / 9) * 6.283 + D(0.25),
      r = E(4.8, 7.2);
    (_h.set(V.x + Math.cos(n) * 0.5, V.y + 0.35, V.z + Math.sin(n) * 0.5),
      vh.set(V.x + Math.cos(n) * r, V.y + 0.06, V.z + Math.sin(n) * r),
      B.bolt(e, _h, vh, {
        w: 0.13,
        life: 0.4,
        forks: 3,
        jag: 0.12,
        delay: (t % 3) * 0.035,
        grow: 0.09,
      }));
  }
  for (let n = 0; n < 2; n++)
    (_h.set(V.x + D(1.5), 9, V.z + D(1.5)),
      vh.copy(t.p[4]),
      B.bolt(e, _h, vh, { w: 0.2, life: 0.32, forks: 5, jag: 0.12, delay: n * 0.07 }));
  (e.flash(t.p[1], M.storm, 42, 11, 0.45), e.feel(V, 0.8, t.id, t.id, { punch: 3.5, dur: 0.5 }));
}
var _g = {
    start(e, t) {
      let n = t.a;
      for (let r = 0; r < 5; r++) {
        let i = (r / 5) * 6.283 + T(),
          a = 0.3 * n.k;
        t.keep(
          e.crystals.put(
            Math.cos(i) * a,
            -0.02,
            Math.sin(i) * a,
            Math.cos(i) * 0.7,
            1,
            Math.sin(i) * 0.7,
            E(0.1, 0.15),
            E(0.24, 0.42) * n.k,
            t.dur,
            { grow: 0.2, fade: 0.35, anchor: n.a(0) },
          ),
          e.crystals,
        );
      }
    },
    tick(e, t, n) {
      for (let r = t.every(0, n, 5); r > 0; r--)
        e.glow.burst(og, 1, V.copy(t.a.p[0]).setY(t.a.p[0].y + 0.5), {});
    },
    end(e, t) {
      B.shards(e, t.a.p[0], 5, `frost`, 0.6);
    },
  },
  vg = {
    froststot: _g,
    tordenbrak: {
      tick(e, t, n) {
        for (let r = t.every(0, n, 4); r > 0; r--) {
          let n = t.a;
          (V.copy(n.p[0]),
            _h.set(V.x + D(0.5), V.y + E(0.4, 1), V.z + D(0.5)),
            (V.x += D(0.4)),
            (V.z += D(0.4)),
            B.bolt(e, _h, V, { w: 0.04, life: 0.12, forks: 1, jag: 0.35, thin: !0, ramp: `storm` }));
        }
      },
    },
    andelop: {
      start(e, t) {
        for (let n = 0; n < 2; n++)
          t.trails.push(e.strips.trail().start(Eh, 0.42, { w: 0.13, taper: 1, sub: 3 }));
      },
      tick(e, t, n) {
        let r = t.a;
        for (let e = 0; e < 2; e++) {
          let n = t.t * 7 + e * Math.PI,
            i = 0.5 * r.k;
          t.trails[e].point(
            r.root.x + Math.cos(n) * i,
            r.p[0].y + (0.35 + 0.3 * Math.sin(t.t * 3.1 + e * 2)) * r.k,
            r.root.z + Math.sin(n) * i,
          );
        }
        if (r.speed > 1.5) for (let i = t.every(0, n, 13); i > 0; i--) e.glow.burst(ag, 1, r.p[0], {});
      },
      end(e, t) {
        e.glow.burst(ag, 5, t.a.p[0], {});
      },
    },
  },
  yg = O(),
  bg = O(),
  xg = O(),
  Sg = O(),
  Cg = O(),
  wg = O(0, 1, 0),
  Tg = O(),
  Eg = I(F.dagger, `poison`, { alpha: 0.9, add: 0.2 }),
  e_ = j(N.drop, { ramp: `poison`, v: [1, 3], add: 0.15 }),
  t_ = j(N.drop, {
    ramp: `poison`,
    shape: `ring`,
    v: [0, 0.2],
    vy: [0, 0],
    r: [0.08, 0.25],
    life: [0.45, 0.6],
    s0: [0.05, 0.08],
    add: 0.15,
  }),
  n_ = I(F.tail, `shadow`, { alpha: 0.95, add: 0, bright: 0.55 }),
  r_ = I(F.tail, `steel`, { alpha: 0.9, add: 0.4 }),
  i_ = I(F.wind, `wind`, { alpha: 0.85, add: 0.35 }),
  a_ = pm(P.shadow, { v: [2, 4.6], drag: 3.4, s0: [0.4, 0.6], s1: [0.95, 1.4], life: [0.7, 1.25] }),
  o_ = pm(P.shadow, {
    v: [0.5, 1.3],
    vy: [-0.2, 0.2],
    g: 0.6,
    s0: [0.24, 0.36],
    s1: [0.5, 0.7],
    life: [0.5, 0.8],
    alpha: 0.75,
    soft: 0.5,
  }),
  s_ = pm(P.shadow, {
    v: [0.05, 0.3],
    vy: [0, 0.2],
    s0: [0.12, 0.18],
    s1: [0.3, 0.42],
    life: [0.35, 0.6],
    alpha: 0.6,
    soft: 0.55,
  }),
  c_ = A({
    tile: k.crescent,
    ramp: `shadow`,
    life: [0.3, 0.34],
    s0: [0.65, 0.7],
    s1: [0.95, 1],
    sizePow: 4,
    add: 0.15,
    hold: 0.3,
    cool: 0.15,
    bright: 1.5,
  }),
  l_ = I(F.tail, `wind`, { alpha: 0.85, add: 0.35, bright: 0.85 }),
  u_ = j(N.dash, {
    ramp: `wind`,
    shape: `ring`,
    r: [0.25, 0.6],
    swirl: 7,
    v: [1.5, 4],
    life: [0.18, 0.34],
    s0: [0.3, 0.5],
    s1: [0.12, 0.2],
    stretch: 0.1,
    add: 0.45,
  }),
  d_ = pm(P.dustRing, {
    v: [0.5, 1.4],
    vy: [0.15, 0.7],
    r: [0.45, 0.95],
    swirl: 5.5,
    s0: [0.1, 0.17],
    s1: [0.3, 0.48],
    life: [0.35, 0.6],
    alpha: 0.5,
  }),
  f_ = (e, t, n) => {
    e.u.dead || p_.echoes.put(e.view, { life: 0.36, k: 0.7, vx: t, vz: n });
  },
  p_ = null,
  m_ = (e, t, n, r, i = 1) => e.glow.burst(N.drop, n, t, { dir: r, k: i }),
  h_ = (e, t, n, r, i = -1) => {
    let a = e.glow.put(c_, t.x, t.y, t.z, 0, 0, 0, r, 0, 0, i);
    e.glow.pool.f[a + 10] = n;
  },
  g_ = {
    snik: {
      stealth(e, t) {
        (e.puffs.burst(o_, 7, t.p[0], { r: 2, k: 0.8 }), e.glow.burst(N.wisp, 14, t.p[0], { k: 0.9 }));
      },
    },
    bakhold: {
      trail: { look: F.shadow, dur: 0.24 },
      hit(e, t, n) {
        let r = z(e, n, 1, 0.6, yg);
        (h_(e, r, 0.5, 0.88 * n.k),
          h_(e, r, 3.64, 0.88 * n.k),
          B.cut(e, n, 0.75, `blood`, 0.95),
          B.cut(e, n, -0.75, `blood`, 0.95),
          ff(t.root, n.root, bg),
          (bg.y = 0.4),
          B.impact(e, r, `shadow`, 0.8, { dir: bg, sparks: 8, star: N.spike, light: 20 }),
          m_(e, r, 12, bg, 1.1),
          e.puffs.burst(P.shadow, 6, n.p[0], { k: 0.8 }),
          e.warps.put(r.x, r.y, r.z, 0.2, 1.7, 0.28, 0.4),
          e.feel(r, 0.6, t.id, n.id, { punch: 2.6 }));
      },
    },
    nattsnitt: {
      trail: { look: Eg, dur: 0.2 },
      hit(e, t, n) {
        let r = z(e, n, 1, 0.5, yg),
          i = T() < 0.5 ? 1 : -1;
        (h_(e, r, 0.5 * i + (i < 0 ? 2.6 : 0), 0.8 * n.k),
          B.cut(e, n, 0.5 * i, `poison`, 0.8),
          ff(t.root, n.root, bg),
          (bg.y = 0.4),
          e.glow.burst(e_, 11, r, { dir: bg }),
          e.puffs.burst(P.poison, 3, r, { k: 0.9 }),
          e.flash(r, M.poison, 7, 3.5, 0.2),
          e.feel(r, 0.24, t.id, n.id));
      },
      dot(e, t, n) {
        e.glow.burst(N.bubble, 4, n.p[1], {});
      },
    },
    innvollsstikk: {
      trail: { look: F.dagger, dur: 0.2 },
      hit(e, t, n, r) {
        let i = Math.max(1, Math.min(5, Math.round((r.amount / (r.crit ? 1.6 : 1) - 200) / 260))),
          a = i / 5;
        ff(t.root, n.root, Sg);
        let o = yg.copy(n.p[1]);
        ((o.y -= 0.18),
          bg.copy(o).addScaledVector(Sg, -1),
          xg.copy(o).addScaledVector(Sg, 1.1 + 1.3 * a),
          e.strips.shape().beam(r_, 0.2, bg, xg, 0.12 + 0.1 * a, { w1: 0.02, open: 0.04 }),
          Cg.copy(Sg),
          (Cg.y = 0.35),
          bg.copy(o).addScaledVector(Sg, 0.35),
          m_(e, bg, 10 + i * 6, Cg, 0.9 + 0.45 * a),
          z(e, n, 1, 0.55, bg),
          B.impact(e, bg, `blood`, 0.5 + 0.55 * a, { sparks: 0, star: N.sun, light: 9 + 12 * a }),
          B.cut(e, n, 1.5, `blood`, 0.6 + 0.7 * a),
          i >= 4 &&
            (e.warps.put(bg.x, bg.y, bg.z, 0.2, 1.7, 0.26, 0.4),
            e.glow.burst(N.ringUp, 1, bg, { ramp: w.blood, k: 1.1 })),
          e.feel(o, 0.3 + 0.4 * a, t.id, n.id, { punch: 1 + 2 * a }));
      },
    },
    nyrestot: {
      trail: { look: F.dagger, dur: 0.18 },
      hit(e, t, n) {
        let r = z(e, n, 1, 0.55, yg);
        ((r.y -= 0.25 * n.k), B.impact(e, r, `steel`, 0.6, { sparks: 0, star: __, light: 16 }));
        for (let t = 0; t < 3; t++)
          e.glow.burst(N.ringUp, 1, r, { ramp: w.steel, k: 0.45 + t * 0.28, delay: t * 0.06 });
        (e.glow.burst(N.dash, 8, r, { k: 0.8 }), e.feel(r, 0.4, t.id, n.id, { punch: 1.6 }));
      },
    },
    skyggesteg: {
      blink(e, t, n, r) {
        for (let [t, n] of [r.pos, r.to].entries())
          (yg.set(n.x, e.gy(n.x, n.z), n.z),
            e.circles.put(L.shadow, yg.x, yg.y, yg.z, 1.35, { delay: t * 0.05 }),
            e.puffs.burst(P.shadow, 9, yg, { k: 0.95 }),
            e.glow.burst(N.wisp, 6, yg, { k: 1.1 }));
        (bg.set(r.pos.x, 0.95, r.pos.z),
          xg.set(r.to.x, 0.95, r.to.z),
          e.strips.shape().beam(n_, 0.4, bg, xg, 0.5, { w1: 0.12, open: 0.18 }));
        for (let t = 1; t < 7; t++) e.puffs.burst(s_, 2, yg.lerpVectors(bg, xg, t / 7), { k: 1.5 });
        (e.flash(xg, M.shadow, 16, 5, 0.35), e.feel(xg, 0.2, t.id, t.id, { punch: 3 }));
      },
    },
    spark: {
      swing(e, t, n) {
        (ff(t.root, n.root, Sg),
          Cg.set(Sg.z, 0, -Sg.x),
          yg.copy(t.p[0]).addScaledVector(Sg, 0.5),
          (yg.y += 0.8),
          e.strips
            .shape()
            .slash(i_, 0.26, yg, Sg, Cg.add(wg).normalize(), 0.7, 1.35, -1.5, 0.9, { sweep: 0.35 }));
      },
      hit(e, t, n) {
        let r = z(e, n, 1, 0.5, yg);
        ((r.y -= 0.1),
          ff(t.root, n.root, bg),
          (bg.y = 0.3),
          B.impact(e, r, `dust`, 0.75, { dir: bg, sparks: 5, star: N.shock, light: 8 }),
          B.dust(e, n.p[0], 6, 0.75),
          e.puffs.burst(P.dust, 3, r, { k: 0.5 }),
          e.warps.put(r.x, r.y, r.z, 0.15, 1.1, 0.22, 0.4),
          e.feel(r, 0.34, t.id, n.id, { punch: 1.4 }));
      },
    },
    unnvik: {
      release(e, t) {
        ((p_ = e), ff(e.cam, t.root, Sg), Cg.set(-Sg.z, 0, Sg.x), e.floor(t.root, yg));
        for (let n of [-1, 1])
          (e.echoes.put(t.view, { life: 0.46, k: 1, vx: Cg.x * n * 4.6, vz: Cg.z * n * 4.6 }),
            e.after(0.07, f_, t, Cg.x * n * 2.4, Cg.z * n * 2.4));
        for (let n = 0; n < 6; n++)
          e.strips
            .shape()
            .helix(
              l_,
              0.3 + n * 0.025,
              Tg,
              E(0.75, 1.15) * t.k,
              t.h * E(0.75, 1.05),
              E(0.8, 1.3),
              n % 2 ? 0.05 : 0.095,
              { phase: n * 1.05 + E(0, 0.5), r1: E(0.4, 0.7) * t.k, delay: n * 0.022, len: 0.55 },
            )
            .attach(t.p[0]);
        (e.glow.burst(u_, 16, t.p[1], { k: t.k }),
          e.puffs.burst(d_, 12, yg, { k: t.k }),
          B.wave(e, yg, 0.3, 1.7, `wind`, { w: 0.2, life: 0.26, warp: 0.35, alpha: 0.45 }),
          e.flash(t.p[1], M.wind, 9, 4, 0.2),
          e.feel(yg, 0.18, t.id, t.id));
      },
    },
    forsvinn: {
      release(e, t) {
        (e.floor(t.root, yg),
          e.puffs.burst(a_, 14, yg, {}),
          e.puffs.burst(P.shadow, 6, t.p[1], { k: 1.1 }),
          e.glow.burst(N.wisp, 12, yg, { k: 1.4 }),
          e.circles.put(L.shadow, yg.x, yg.y, yg.z, 2),
          B.wave(e, yg, 0.3, 3, `shadow`, { w: 0.6, life: 0.4, warp: 0.4 }),
          e.glow.burst(N.shock, 1, z(e, t, 1, 0.4, bg), { ramp: w.shadow, k: 0.8 }),
          e.flash(bg, M.shadow, 18, 6, 0.35),
          e.feel(yg, 0.25, t.id, t.id, { punch: -2.5, dur: 0.5 }));
      },
    },
  },
  __ = j(N.star, {
    ramp: `steel`,
    life: [0.24, 0.26],
    s0: [0.85, 0.9],
    s1: [0.35, 0.4],
    sizePow: 2,
    add: 0.5,
    hold: 0.55,
    cool: 0.1,
  }),
  v_ = {
    snik: {
      ownOnly: !0,
      tick(e, t, n) {
        if (t.a.speed > 0.5)
          for (let r = t.every(0, n, 6); r > 0; r--) e.puffs.burst(s_, 1, t.a.p[0], { k: 0.8 });
      },
    },
    bakhold: {
      start(e, t) {
        B.stun(e, t, t.a, t.dur);
      },
    },
    nyrestot: {
      start(e, t) {
        B.stun(e, t, t.a, t.dur);
      },
    },
    gift: {
      tick(e, t, n) {
        let r = t.a;
        for (let i = t.every(0, n, 9); i > 0; i--)
          e.glow.burst(N.bubble, 1, yg.copy(r.p[1]).setY(r.p[1].y - 0.2), { k: Math.max(0.8, r.k) });
        for (let i = t.every(1, n, 7); i > 0; i--) e.glow.burst(t_, 1, r.p[1], {});
        if (r.speed > 1)
          for (let i = t.every(2, n, 3); i > 0; i--) e.puffs.burst(P.poison, 1, r.p[0], { k: 0.7 });
      },
    },
    skyggesteg: {
      tick(e, t, n) {
        if (t.a.speed > 1)
          for (let r = t.every(0, n, 14); r > 0; r--)
            e.puffs.burst(s_, 1, yg.copy(t.a.p[0]).setY(t.a.p[0].y + E(0, 0.9)), {});
      },
    },
    unnvik: {
      start(e, t) {
        for (let n = 0; n < 2; n++)
          t.trails.push(e.strips.trail().start(l_, 0.46, { w: 0.2, taper: 1, sub: 3 }));
      },
      tick(e, t, n) {
        let r = t.a,
          i = Math.min(1, (t.dur - t.t) / 0.4);
        for (let e = 0; e < 2; e++) {
          let n = t.t * 8.5 + e * 3.14,
            a = 0.62 * r.k * (1 + 0.12 * Math.sin(t.t * 3 + e)),
            o = r.h * (0.5 + 0.36 * Math.sin(t.t * 2.6 + e * 2.6));
          ((t.trails[e].k = Math.max(0, i)),
            t.trails[e].point(r.root.x + Math.cos(n) * a, r.p[0].y + o, r.root.z + Math.sin(n) * a));
        }
        for (let i = t.every(0, n, 4); i > 0; i--) {
          yg.set(0, r.h * E(0.2, 0.85), 0);
          let t = T() * 6.283;
          (Sg.set(Math.cos(t), D(0.3), Math.sin(t)),
            Cg.set(-Math.sin(t), D(0.3), Math.cos(t)),
            e.strips
              .shape()
              .slash(i_, 0.4, yg, Sg, Cg, 0.56 * r.k, 0.84 * r.k, 0, 3.6, { sweep: 0.6 })
              .attach(r.p[0]));
        }
        for (let i = t.every(1, n, 9); i > 0; i--) e.puffs.burst(d_, 1, r.p[0], { k: 0.62 * r.k });
        for (let i = t.every(2, n, r.speed > 2 ? 6 : 3.4); i > 0; i--)
          r.speed > 2
            ? e.echoes.put(r.view, { life: 0.34, k: 0.7 })
            : ((t.f[4] = t.f[4] > 0 ? -1 : 1),
              ff(e.cam, r.root, Sg),
              e.echoes.put(r.view, {
                life: 0.44,
                k: 0.8,
                vx: -Sg.z * t.f[4] * 2.6,
                vz: Sg.x * t.f[4] * 2.6,
              }));
      },
      dodge(e, t, n) {
        let r = t.a;
        n ? ff(n.root, r.root, Sg) : Sg.copy(r.dir);
        let i = T() < 0.5 ? -1 : 1;
        (e.echoes.put(r.view, {
          life: 0.42,
          k: 1,
          vx: -Sg.z * i * 5 + Sg.x * 1.5,
          vz: Sg.x * i * 5 + Sg.z * 1.5,
        }),
          e.glow.burst(u_, 8, r.p[1], { k: r.k }),
          e.puffs.burst(d_, 5, r.p[0], { k: 0.8 * r.k }),
          um(e, r));
      },
    },
  },
  H = O(),
  U = O(),
  y_ = O(),
  b_ = O(),
  x_ = O();
O(0, 1, 0);
var S_ = I(F.tail, `frost`, { add: 0.4, alpha: 0.85 }),
  C_ = I(F.tail, `fire`, { add: 0.15, alpha: 0.95, bright: 0.62 }),
  w_ = I(F.tail, `arcane`, { add: 0.35 }),
  T_ = pm(P.frost, {
    v: [0.05, 0.25],
    vy: [-0.1, 0.15],
    s0: [0.14, 0.2],
    s1: [0.3, 0.42],
    life: [0.28, 0.5],
    alpha: 0.26,
  }),
  E_ = (e, t, n, r) => r.lerpVectors(e.v[3], e.v[0], (t + T()) / n),
  e1 = pm(P.fire, {
    v: [0.1, 0.4],
    vy: [0.1, 0.5],
    s0: [0.26, 0.34],
    s1: [0.12, 0.2],
    life: [0.2, 0.32],
    cool: 0.95,
  }),
  t1 = pm(P.fire, {
    s0: [0.36, 0.42],
    s1: [0.4, 0.46],
    life: [0.12, 0.16],
    heat: 0.72,
    cool: 2.6,
    spin: 6,
    from: 0.2,
    to: 0.4,
    fadeIn: 0.15,
  }),
  n1 = A({
    tile: k.sun,
    ramp: `fire`,
    life: [0.07, 0.09],
    s0: [0.3, 0.34],
    s1: [0.3, 0.34],
    add: 0.25,
    hold: 0.5,
    spin: 12,
    cool: 0,
    bright: 0.6,
  }),
  r1 = j(N.flame, {
    mode: 1,
    shape: `cone`,
    cone: 0.5,
    v: [1, 3],
    stretch: 0.2,
    life: [0.2, 0.32],
    s0: [0.18, 0.26],
    s1: [0.08, 0.12],
    vy: [0.2, 0.6],
  }),
  i1 = pm(P.fire, { v: [2.4, 4.8], drag: 3.6, s0: [0.28, 0.42], s1: [0.6, 0.9], life: [0.36, 0.62] }),
  a1 = pm(P.fire, {
    v: [3.5, 7.5],
    drag: 2.6,
    vy: [0.8, 3],
    s0: [0.7, 1],
    s1: [1.5, 2],
    life: [0.5, 0.85],
    cool: 0.8,
    r: [0.2, 1.2],
  }),
  o1 = pm(P.smoke, {
    v: [0.3, 1.2],
    vy: [2, 4.5],
    drag: 1.3,
    s0: [0.6, 0.85],
    s1: [1.3, 1.8],
    life: [0.75, 1.2],
    alpha: 0.4,
    r: [2, 3.2],
  }),
  s1 = pm(P.dustRing, {
    v: [9, 15],
    drag: 2.6,
    s0: [0.45, 0.6],
    s1: [0.9, 1.3],
    life: [0.5, 0.85],
    alpha: 0.55,
    r: [1.9, 2.7],
  }),
  c1 = j(N.spark, {
    ramp: `ember`,
    shape: `up`,
    v: [6, 14],
    life: [0.5, 0.95],
    s0: [0.07, 0.13],
    s1: [0.02, 0.04],
  }),
  l1 = j(N.flame, { life: [0.4, 0.7], s0: [0.2, 0.32], s1: [0.1, 0.16] }),
  u1 = j(N.flame, {
    life: [0.55, 0.9],
    s0: [0.36, 0.58],
    s1: [0.22, 0.32],
    stretch: 0.45,
    vy: [0.5, 1.1],
    r: [0, 0],
  }),
  d1 = A({
    tile: k.diamond,
    ramp: `arcane`,
    mode: 4,
    life: [0.05, 0.06],
    s0: [0.27, 0.27],
    add: 0.35,
    hold: 0.7,
    cool: -0.1,
  }),
  f1 = j(N.halo, {
    ramp: `arcane`,
    life: [0.06, 0.08],
    s0: [0.42, 0.46],
    s1: [0.42, 0.46],
    bright: 0.35,
    fadeIn: 0.01,
  }),
  p1 = j(N.rune, {
    ramp: `arcblue`,
    shape: `in`,
    r: [1.05, 1.15],
    v: [0, 0],
    drag: 4,
    life: [0.3, 0.32],
    s0: [0.2, 0.22],
    s1: [0.12, 0.14],
    hold: 0.8,
    fadeIn: 0.12,
  }),
  m1 = A({
    tile: k.hexstar,
    ramp: `arcblue`,
    life: [0.42, 0.42],
    s0: [1.15, 1.15],
    s1: [0.62, 0.62],
    sizePow: 4,
    spin: 0,
    rot: 0,
    add: 0.4,
    hold: 0.45,
    cool: 0.1,
  }),
  h1 = ca({
    quad: 0,
    ramp: `fire`,
    bright: 0.75,
    life: 2,
    grow: 0.35,
    fade: 0.12,
    spin: 0.9,
    base: 0.2,
    color: 2754562,
    pulse: 0.5,
  }),
  g1 = ca({
    quad: 0,
    ramp: `ember`,
    bright: 1,
    base: 0.92,
    color: 1312774,
    life: 5.4,
    grow: 0.14,
    fade: 1.4,
    glowLife: 5,
  }),
  _1 = ca({
    quad: 2,
    ramp: `ember`,
    bright: 0.6,
    base: 0.85,
    color: 1707272,
    life: 5.6,
    grow: 0.12,
    fade: 1.4,
    glowLife: 4.5,
  });
function v1(e, t, n, r = 1, i = 1) {
  for (let a = 0; a < 3; a++)
    (H.copy(t),
      (H.y += (0.25 + a * 0.35) * i),
      B.shards(e, H, Math.round(n / 3), `frost`, r),
      e.debris.burst(Math.round(n / 7), H, {
        color: 0x9fd4ff,
        size: [0.06, 0.16],
        speed: [1.5, 4],
        up: [1, 3.5],
        life: [0.8, 1.4],
        long: 1.5,
      }));
  (e.puffs.burst(P.frost, 6, t, { k: 0.9 * r }),
    H.copy(t),
    (H.y += i * 0.6),
    e.glow.burst(N.flake, 12, H, { k: 1.1 }));
}
function y1(e, t, n, r) {
  let i = e.engine.camera.quaternion,
    a = r.p[1];
  for (let t = 0; t < 11; t++) {
    let o = (t / 11) * 6.283 + D(0.25),
      s = Math.cos(o),
      c = Math.sin(o) * 0.85 + 0.12;
    (b_.set(s, c, 0).applyQuaternion(i), x_.set(s * 0.42, c * 0.42, -0.65).applyQuaternion(i));
    let l = E(2.2, 4.4) * n;
    e.puffs.put(
      i1,
      a.x + x_.x * r.k,
      a.y + x_.y * r.k,
      a.z + x_.z * r.k,
      b_.x * l,
      b_.y * l + 0.5,
      b_.z * l,
      n,
    );
  }
  (e.glow.burst(c1, 18, t, { k: 0.75 * n }),
    e.glow.burst(N.ember, 16, t, { k: 1.2 }),
    B.impact(e, t, `fire`, 0.7 * n, { sparks: 0, star: N.sun, light: 30 * n }),
    e.warps.put(t.x, t.y, t.z, 0.3, 2.3 * n, 0.32, 0.5));
}
var b1 = {
    frostbolt: {
      cast: Ep.frost,
      release(e, t) {
        (yp(t, H),
          B.impact(e, H, `frost`, 0.45, { sparks: 0, light: 12 }),
          B.shards(e, H, 4, `frost`, 0.6));
      },
      fly: {
        start(e, t) {
          let n = t.v[0],
            r = t.v[1];
          (t.v[3].copy(n),
            t.trails.push(e.strips.trail().start(S_, 0.26, { w: 0.2, taper: 1, sub: 2 })),
            (t.o = e.crystals.put(n.x, n.y, n.z, r.x, r.y, r.z, 0.34, 1.15, 9, {
              grow: 0.07,
              fade: 0.01,
            })),
            (t.o2 = e.crystals.put(n.x, n.y, n.z, r.x, r.y, r.z, 0.22, 0.75, 9, {
              grow: 0.07,
              fade: 0.01,
            })),
            t.keep(t.o, e.crystals),
            t.keep(t.o2, e.crystals),
            (t.light = e.light({ color: M.frost, intensity: 9, radius: 5, position: n })));
        },
        tick(e, t, n) {
          let r = t.v[0],
            i = t.v[1],
            a = t.kept;
          (H.copy(r).addScaledVector(i, -0.55),
            e.crystals.move(a[0].o, a[0].born, H.x, H.y, H.z, i.x, i.y, i.z),
            b_.set(-i.z, 0, i.x),
            H.addScaledVector(b_, 0.1),
            e.crystals.move(
              a[1].o,
              a[1].born,
              H.x,
              H.y - 0.08,
              H.z,
              i.x + b_.x * 0.25,
              i.y - 0.1,
              i.z + b_.z * 0.25,
            ),
            U.copy(r).addScaledVector(i, -0.3),
            t.trails[0].point(U.x, U.y, U.z),
            t.light.position.copy(r),
            (t.light.position.y += 0.4));
          for (let r = t.every(0, n, 80), i = 0; i < r; i++) e.puffs.burst(T_, 1, E_(t, i, r, x_), {});
          t.v[3].copy(r);
          for (let r = t.every(1, n, 26); r > 0; r--) e.glow.burst(N.flake, 1, U, { k: 0.9 });
        },
      },
      hit(e, t, n) {
        let r = z(e, n, 1, 0.5, y_);
        (B.impact(e, r, `frost`, 0.85, { sparks: 0, star: N.shock, light: 20 }), df(t.p[1], n.p[1], b_));
        for (let t = 0; t < 7; t++) {
          let n = (t / 7) * 6.283 + D(0.3);
          (x_.set(Math.cos(n), Math.sin(n), 0).addScaledVector(b_, -0.25),
            x_.applyQuaternion(e.engine.camera.quaternion),
            e.crystals.put(r.x, r.y, r.z, x_.x, x_.y, x_.z, E(0.14, 0.2), E(0.55, 0.85), E(0.22, 0.32), {
              grow: 0.05,
              fade: 0.12,
            }));
        }
        (B.shards(e, r, 15, `frost`),
          e.floor(n.root, U),
          e.puffs.burst(P.frost, 4, U, { k: 0.6 }),
          e.ground.put(L.frost, U.x, U.y, U.z, 1.2, { life: 2.2 }),
          e.feel(r, 0.45, t.id, n.id, { punch: 1.8 }));
      },
    },
    ildkule: {
      cast: Ep.fire,
      release(e, t) {
        (yp(t, H), B.impact(e, H, `fire`, 0.6, { sparks: 5, star: N.sun, light: 6 }));
      },
      fly: {
        start(e, t) {
          (t.v[3].copy(t.v[0]),
            t.trails.push(e.strips.trail().start(C_, 0.24, { w: 0.34, taper: 1, sub: 2 })),
            (t.light = e.light({ color: M.fire, intensity: 3, radius: 6, position: t.v[0] })));
        },
        tick(e, t, n) {
          let r = t.v[0],
            i = t.v[1];
          (t.trails[0].point(r.x, r.y, r.z),
            t.light.position.copy(r),
            (t.light.position.y += 0.5),
            (t.light.intensity = 0.5 * Math.min(1, 0.25 + t.t * 6) * (22 + 4 * Math.sin(t.t * 37))));
          for (let r = t.every(0, n, 100), a = 0; a < r; a++)
            (E_(t, a, r, H),
              e.puffs.put(e1, H.x + D(0.07), H.y + D(0.07), H.z + D(0.07), i.x * 3, 0.4, i.z * 3));
          for (let r = t.every(4, n, 46); r > 0; r--)
            e.puffs.put(t1, D(0.07), D(0.07), D(0.07), 0, 0, 0, 1, t.k);
          for (let i = t.every(1, n, 42); i > 0; i--) e.glow.burst(n1, 1, r, { anchor: t.k });
          U.copy(i).negate();
          for (let i = t.every(2, n, 34); i > 0; i--) e.glow.burst(r1, 1, r, { dir: U });
          for (let i = t.every(3, n, 24); i > 0; i--) e.glow.burst(N.ember, 1, r, {});
          t.v[3].copy(r);
        },
      },
      hit(e, t, n) {
        let r = z(e, n, 1, 0.55, y_);
        (y1(e, r, 1, n),
          e.floor(n.root, U),
          e.ground.put(L.scorch, U.x, U.y, U.z, 1.5),
          B.wave(e, U, 0.3, 2.4, `fire`, { w: 0.45, life: 0.35, warp: 0 }),
          e.feel(r, 0.6, t.id, n.id, { punch: 2.8 }));
      },
      dot(e, t, n) {
        e.glow.burst(N.ember, 5, n.p[1], {});
      },
    },
    frostnova: {
      release(e, t) {
        (e.floor(t.root, U),
          e.ground.put(w1, U.x, U.y, U.z, 9.2),
          B.wave(e, U, 0.5, 9, `frost`, { w: 0.9, life: 0.42, warp: 0.4 }),
          B.wave(e, U, 0.5, 8, `frost`, { h: 0.8, wave: 0.7, life: 0.36, warp: 0, alpha: 0.45 }));
        for (let t = 0; t < 3; t++) {
          let n = 2.3 + t * 2.5,
            r = 5 + t * 4;
          for (let t = 0; t < r; t++) {
            let i = ((t + T() * 0.7) / r) * 6.283,
              a = n + D(0.6),
              o = U.x + Math.cos(i) * a,
              s = U.z + Math.sin(i) * a,
              c = e.gy(o, s) - 0.05,
              l = E(0.95, 1.25),
              u = { delay: a / 30, grow: 0.08, fade: 0.3 };
            e.crystals.put(
              o,
              c,
              s,
              Math.cos(i) * 0.35,
              1,
              Math.sin(i) * 0.35,
              E(0.26, 0.34),
              E(0.65, 1),
              l,
              u,
            );
            for (let t of [-1, 1]) {
              let n = i + t * E(0.8, 1.5);
              e.crystals.put(
                o + Math.cos(n) * 0.13,
                c,
                s + Math.sin(n) * 0.13,
                Math.cos(n) * 0.9,
                1,
                Math.sin(n) * 0.9,
                E(0.18, 0.24),
                E(0.32, 0.55),
                l,
                u,
              );
            }
            e.ground.put(C1, o, c + 0.05, s, E(0.55, 0.75), { delay: a / 30 });
          }
        }
        (e.puffs.burst(T1, 16, U, {}),
          e.glow.burst(N.flake, 22, t.p[1], { speed: 4, k: 1.2 }),
          e.glow.burst(m1, 1, z(e, t, 1, 0.4, H), { ramp: w.frost, k: 0.7 }),
          e.flash(t.p[1], M.frost, 32, 11, 0.4),
          e.feel(U, 0.4, t.id, t.id, { punch: 2.4 }));
      },
      hit(e, t, n) {
        (B.shards(e, z(e, n, 1, 0.4, H), 8, `frost`, 0.8), e.feel(n.p[1], 0.3, t.id, n.id));
      },
    },
    glimt: {
      blink(e, t, n, r) {
        (U.set(r.pos.x, e.gy(r.pos.x, r.pos.z), r.pos.z),
          y_.set(r.to.x, e.gy(r.to.x, r.to.z), r.to.z),
          e.circles.put(L.arcane, U.x, U.y, U.z, 1.25, { life: 0.6 }),
          e.circles.put(L.arcane, y_.x, y_.y, y_.z, 1.5, { life: 0.95 }),
          df(U, y_, b_));
        let i = U.distanceTo(y_);
        ((U.y += 0.65),
          (y_.y += 0.65),
          e.strips.shape().beam(w_, 0.32, U, y_, 0.32, { w1: 0.05, open: 0.12 }));
        for (let t = 0; t < 14; t++)
          (H.copy(U).addScaledVector(b_, (i * t) / 14),
            (H.y += D(0.5)),
            (H.x += D(0.35)),
            (H.z += D(0.35)),
            e.glow.burst(N.geo, 1, H, { k: 0.9, delay: t * 0.008 }));
        for (let t of [U, y_])
          (z(e, t, 0, 0.3, H),
            B.impact(e, H, `arcane`, 0.5, { sparks: 0, star: N.star, light: 12 }),
            e.glow.burst(N.geo, 12, t, { k: 1.1 }),
            e.glow.burst(N.rune, 5, t, { k: 1.1 }),
            e.warps.put(t.x, t.y, t.z, 0.2, 1.4, 0.3, 0.5));
        e.feel(y_, 0.15, t.id, t.id, { punch: 4, dur: 0.35 });
      },
    },
    isfengsel: {
      cast: Ep.frost,
      release(e, t, n) {
        n &&
          (yp(t, H),
          B.impact(e, H, `frost`, 0.5, { sparks: 0, light: 12 }),
          e.strips.shape().beam(S_, 0.22, H, n.p[1], 0.1, { w1: 0.24, open: 0.06 }));
      },
    },
    motformel: {
      release(e, t, n) {
        if (!n) return;
        (yp(t, H),
          B.impact(e, H, `arcblue`, 0.5, { sparks: 0, light: 12 }),
          e.strips.shape().beam(E1, 0.18, H, n.p[1], 0.07, { open: 0.05 }));
        let r = z(e, n, 1, 0.6, U);
        e.glow.burst(m1, 1, r, {});
        for (let t = 0; t < 8; t++) {
          let n = (t / 8) * 6.283;
          y_.set(Math.cos(n), Math.sin(n), 0).applyQuaternion(e.engine.camera.quaternion);
          let i = 0.3;
          e.glow.put(
            p1,
            r.x + y_.x * 1.1,
            r.y + y_.y * 1.1,
            r.z + y_.z * 1.1,
            (-y_.x * 1.1) / i,
            (-y_.y * 1.1) / i,
            (-y_.z * 1.1) / i,
            1,
          );
        }
        e.after(0.16, e0, e, t, n);
      },
    },
    arkanstorm: {
      cast: wp(`arcane`, {
        ground: L.arcane,
        big: 1.3,
        lamp: 18,
        extra(e, t, n, r, i) {
          for (let r = t.every(3, n, 10); r > 0; r--) e.glow.burst(N.rune, 1, i, { k: 0.8 });
        },
      }),
      fly: {
        start(e, t) {
          (yp(t.a, H),
            B.impact(e, H, `arcane`, 0.45, { sparks: 0, light: 10 }),
            t.trails.push(e.strips.trail().start(w_, 0.2, { w: 0.13, taper: 1, sub: 2 })),
            (t.f[0] = D(1)),
            (t.f[1] = D(1)),
            (t.dist = Math.max(1, t.total)));
        },
        tick(e, t, n) {
          let r = t.v[0],
            i = t.v[1],
            a = Math.min(1, t.gone / t.dist),
            o = Math.sin(Math.PI * a) * 0.8;
          (b_.set(-i.z, 0, i.x),
            H.copy(r).addScaledVector(b_, t.f[0] * o),
            (H.y += t.f[1] * o * 0.5 + o * 0.25),
            t.trails[0].point(H.x, H.y, H.z),
            e.setAnchor(t.k, H),
            e.glow.put(f1, 0, 0, 0, 0, 0, 0, 1, t.k));
          for (let n = 0; n < 2; n++) {
            let r = e.glow.put(d1, 0, 0, 0, n ? 0 : b_.x, +!!n, n ? 0 : b_.z, 1, t.k);
            e.glow.pool.f[r + 10] = Math.atan2(i.y, 1) + Math.PI / 2;
          }
          for (let r = t.every(0, n, 26); r > 0; r--) e.glow.burst(N.geo, 1, H, { k: 0.45, speed: 0.4 });
        },
      },
      hit(e, t, n) {
        let r = z(e, n, 1, 0.5, H);
        ((r.x += D(0.25)),
          (r.y += D(0.3)),
          B.impact(e, r, `arcane`, 0.55, { sparks: 0, star: N.star, ring: !0, light: 14 }),
          e.glow.burst(N.geo, 8, r, {}),
          e.feel(r, 0.2, t.id, n.id));
      },
    },
    isblokk: {
      release(e, t) {
        (e.floor(t.root, U),
          e.ground.put(L.frost, U.x, U.y, U.z, 2.2),
          B.wave(e, U, 0.3, 2.6, `frost`, { w: 0.5, life: 0.35, warp: 0.3 }),
          e.puffs.burst(P.frost, 8, U, {}),
          e.glow.burst(N.flake, 14, t.p[1], { k: 1.1 }),
          e.flash(t.p[1], M.frost, 22, 6, 0.35),
          e.feel(U, 0.3, t.id, t.id));
      },
    },
    meteor: {
      cast: Ep.fire,
      release(e, t) {
        (yp(t, H),
          B.impact(e, H, `fire`, 0.6, { sparks: 6, star: N.sun, light: 18 }),
          U.set(H.x, H.y + 7, H.z),
          e.strips.shape().beam(C_, 0.35, H, U, 0.14, { w1: 0.03 }));
      },
      zone: {
        start(e, t) {
          let n = t.v[0];
          (t.keep(
            e.circles.put(h1, n.x, n.y, n.z, 5.6, {
              life: Math.max(0.3, (t.ev.impactAt ?? t.ev.t) - t.ev.t + 0.1),
            }),
            e.circles,
          ),
            (t.f[2] = Math.max(0.1, (t.ev.impactAt ?? t.ev.t) - t.ev.t)));
        },
        tick(e, t, n) {
          let r = t.v[0],
            i = 5.2;
          if (t.t < t.f[2]) {
            for (let a = t.every(0, n, (26 * t.t) / t.f[2]); a > 0; a--) {
              let t = T() * 6.283,
                n = i * Math.sqrt(T());
              e.glow.burst(
                N.ember,
                1,
                H.set(r.x + Math.cos(t) * n, r.y + 0.1, r.z + Math.sin(t) * n),
                {},
              );
            }
            return;
          }
          let a = Math.min(1, (t.dur - t.t) / 0.8);
          for (let o = t.every(1, n, 30 * a); o > 0; o--) {
            let t = T() * 6.283,
              n = i * Math.sqrt(T());
            (H.set(r.x + Math.cos(t) * n, r.y + 0.32, r.z + Math.sin(t) * n),
              e.glow.burst(u1, 1, H, { k: E(0.75, 1.2) }));
          }
          for (let o = t.every(2, n, 12 * a); o > 0; o--) {
            let t = T() * 6.283,
              n = i * Math.sqrt(T());
            e.glow.burst(N.ember, 1, H.set(r.x + Math.cos(t) * n, r.y + 0.2, r.z + Math.sin(t) * n), {});
          }
          for (let i = t.every(3, n, 2.5 * a); i > 0; i--) {
            let t = T() * 6.283;
            e.puffs.burst(
              P.smoke,
              1,
              H.set(r.x + Math.cos(t) * 3, r.y + 0.5, r.z + Math.sin(t) * 3),
              {},
            );
          }
          t.light && (t.light.intensity = 0.5 * (16 * a * (0.85 + 0.15 * Math.sin(t.t * 13))));
        },
      },
      drop: {
        start(e, t) {
          let n = t.ev;
          ((t.mesh = e.meteors.take()),
            t.mesh.scale.setScalar(1.35),
            t.v[2].set(n.pos.x, n.pos.y, n.pos.z),
            t.v[3].set(n.to.x, e.gy(n.to.x, n.to.z) + 0.4, n.to.z),
            (t.f[3] = D(3)),
            t.trails.push(e.strips.trail().start(C_, 0.34, { w: 1.5, taper: 1, sub: 2 })),
            (t.f[4] = n.pos.x),
            (t.f[5] = n.pos.y),
            (t.f[6] = n.pos.z),
            (t.light = e.light({ color: M.fire, intensity: 30, radius: 14, position: t.v[2] })));
        },
        tick(e, t, n) {
          let r = Math.min(1, t.t / t.dur),
            i = r * r * 0.55 + r * 0.45;
          (H.lerpVectors(t.v[2], t.v[3], i),
            t.mesh.position.copy(H),
            t.mesh.rotation.set(t.t * 5, t.t * t.f[3], t.t * 2),
            t.trails[0].point(H.x, H.y, H.z),
            t.light.position.copy(H),
            df(t.v[3], t.v[2], b_));
          for (let r = t.every(0, n, 90), i = 0; i < r; i++)
            (x_.set(t.f[4], t.f[5], t.f[6]).lerp(H, (i + T()) / r),
              e.puffs.put(
                x1,
                x_.x + D(0.4),
                x_.y + 0.4 + D(0.4),
                x_.z + D(0.4),
                b_.x * 3 + D(0.6),
                b_.y * 3,
                b_.z * 3 + D(0.6),
              ));
          ((t.f[4] = H.x), (t.f[5] = H.y), (t.f[6] = H.z));
          for (let r = t.every(1, n, 60); r > 0; r--)
            e.glow.burst(S1, 1, U.set(H.x + D(0.7), H.y + D(0.7), H.z + D(0.7)), { dir: b_ });
          for (let r = t.every(2, n, 40); r > 0; r--) e.glow.burst(N.ember, 1, H, { k: 1.4 });
        },
        end(e, t) {
          t.mesh.visible = !1;
        },
      },
      land(e, t, n, r) {
        let i = U.set(n.pos.x, e.gy(n.pos.x, n.pos.z), n.pos.z);
        (y_.set(i.x, i.y + 0.5, i.z),
          e.ground.put(_1, i.x, i.y, i.z, 5.9),
          e.ground.put(g1, i.x, i.y, i.z, 5.2),
          e.puffs.burst(a1, 12, y_, {}),
          e.puffs.burst(o1, 7, y_, { delay: 0.18 }),
          e.puffs.burst(s1, 20, i, {}),
          e.debris.burst(26, y_, {
            color: 4860444,
            hot: 1.4,
            size: [0.09, 0.32],
            speed: [4, 11],
            up: [4, 10],
            life: [1.6, 2.4],
            r: 1.2,
          }),
          e.glow.burst(c1, 46, y_, { k: 1.4 }),
          e.glow.burst(N.ember, 34, y_, { k: 1.8, speed: 2.4 }),
          e.glow.burst(N.sun, 1, y_, { ramp: w.fire, k: 2.2 }),
          B.wave(e, i, 0.8, 8.5, `fire`, { w: 1.1, life: 0.5, warp: 0.8 }),
          B.wave(e, i, 0.8, 6, `fire`, { h: 1.6, wave: 0.9, life: 0.35, warp: 0, alpha: 0.55 }),
          e.warps.put(y_.x, y_.y + 0.8, y_.z, 0.5, 6, 0.5, 0.9, { width: 0.4 }),
          e.flash(y_.setY(y_.y + 1.2), M.fire, 70, 16, 0.5),
          r && (r.light = e.light({ color: M.fire, intensity: 8, radius: 8, position: y_ })),
          e.feel(i, 1.15, null, e.playerId, { punch: 5, dur: 0.75 }));
      },
      hit(e, t, n) {
        (e.glow.burst(N.ember, 8, n.p[1], {}), e.feel(n.p[1], 0.5, t.id, n.id));
      },
      dot(e, t, n) {
        e.glow.burst(l1, 3, n.p[0], {});
      },
    },
  },
  x1 = pm(P.fire, { s0: [0.8, 1.1], s1: [1.1, 1.5], life: [0.45, 0.75], cool: 0.8, v: [0, 0] }),
  S1 = j(N.flame, {
    mode: 1,
    shape: `cone`,
    cone: 0.25,
    v: [5, 9],
    stretch: 0.1,
    life: [0.25, 0.42],
    s0: [0.5, 0.8],
    s1: [0.2, 0.3],
    vy: [0, 0],
  }),
  C1 = ca({
    quad: 1,
    ramp: `frost`,
    bright: 0.2,
    base: 0.8,
    color: 9225452,
    life: 1.6,
    grow: 0.12,
    fade: 0.6,
  }),
  w1 = ca({
    quad: 1,
    ramp: `frost`,
    bright: 0.14,
    base: 0.5,
    color: 3111108,
    life: 1.7,
    grow: 0.34,
    fade: 0.9,
  }),
  T1 = pm(P.frost, {
    v: [6, 11],
    drag: 2,
    s0: [0.4, 0.6],
    s1: [1, 1.4],
    life: [0.6, 1],
    alpha: 0.35,
    r: [0.4, 0.8],
  }),
  E1 = I(F.tail, `arcblue`, { add: 0.5 });
function e0(e, t, n) {
  let r = z(e, n, 1, 0.65, H);
  (B.cut(e, n, 0.6, `arcblue`, 1.25),
    B.impact(e, r, `arcblue`, 0.8, { sparks: 0, star: N.spike, ring: !0, light: 22 }),
    e.glow.burst(N.geo, 14, r, { ramp: w.arcblue, k: 1.15 }),
    e.warps.put(r.x, r.y, r.z, 0.2, 1.5, 0.26, 0.45),
    e.feel(r, 0.35, t.id, n.id, { punch: 1.6 }));
}
var t0 = {
    frostbolt: _g,
    frostnova: {
      start(e, t) {
        let n = t.a;
        for (let r = 0; r < 9; r++) {
          let i = (r / 9) * 6.283 + D(0.2),
            a = 0.42 * n.k;
          t.keep(
            e.crystals.put(
              Math.cos(i) * a,
              -0.03,
              Math.sin(i) * a,
              Math.cos(i) * 0.45,
              1,
              Math.sin(i) * 0.45,
              E(0.2, 0.3) * n.k,
              E(0.5, 0.95) * n.k,
              t.dur,
              { grow: 0.14, fade: 0.02, anchor: n.a(0) },
            ),
            e.crystals,
          );
        }
        (e.floor(n.root, H),
          t.keep(e.ground.put(L.frost, H.x, H.y, H.z, 1.5 * n.k, { life: t.dur + 0.3 }), e.ground));
      },
      tick: _g.tick,
      end(e, t) {
        v1(e, t.a.p[0], 15, 0.8, 0.7);
      },
    },
    ildkule: {
      start(e, t) {
        t.light = e.light({ color: M.fire, intensity: 4.5, radius: 3.6, position: t.a.p[1] });
      },
      tick(e, t, n) {
        let r = t.a;
        (t.light.position.copy(r.p[1]), (t.light.intensity = 0.5 * (8 + 3 * Math.sin(t.t * 23))));
        for (let i = t.every(0, n, 15); i > 0; i--) {
          let t = T() * 6.283,
            n = E(0.2, 0.4) * r.k;
          (H.set(Math.cos(t) * n, E(0.15, 1.45) * r.k, Math.sin(t) * n),
            e.glow.put(l1, H.x, H.y, H.z, 0, E(0.5, 1.1), 0, r.k, r.a(0)));
        }
        for (let i = t.every(1, n, 6); i > 0; i--) e.glow.burst(N.ember, 1, r.p[1], {});
      },
    },
    isfengsel: {
      start(e, t) {
        let n = t.a;
        e.floor(n.root, U);
        for (let r = 0; r < 12; r++) {
          let i = r < 5,
            a = (i ? r / 5 : (r - 5) / 7) * 6.283 + D(0.2),
            o = (i ? 0.46 : 0.72) * n.k,
            s = Math.max(0, 0.25 - fp(e, n, Math.cos(a), Math.sin(a))) / 1.25;
          t.keep(
            e.crystals.put(
              U.x + Math.cos(a) * o,
              U.y - 0.05,
              U.z + Math.sin(a) * o,
              Math.cos(a) * (i ? 0.1 : 0.34),
              1,
              Math.sin(a) * (i ? 0.1 : 0.34),
              E(0.36, 0.46) * n.k,
              n.h * ((i ? E(0.22, 0.28) : E(0.16, 0.24)) + s * (i ? 0.62 : 0.42)),
              t.dur,
              { grow: 0.16, fade: 0.02, delay: r * 0.012 },
            ),
            e.crystals,
          );
        }
        (t.keep(e.ground.put(L.frost, U.x, U.y, U.z, 2.1 * n.k, { life: t.dur + 0.4 }), e.ground),
          e.puffs.burst(P.frost, 8, U, {}),
          B.wave(e, U, 0.3, 2.4, `frost`, { w: 0.45, life: 0.35 }),
          B.shards(e, n.p[1], 9, `frost`),
          (t.light = e.light({
            color: M.frost,
            intensity: 4.5,
            radius: 4,
            position: z(e, n, 1, 0.9, H),
          })),
          e.feel(U, 0.4, t.src?.id, n.id));
      },
      tick(e, t, n) {
        for (let r = t.every(0, n, 7); r > 0; r--) e.glow.burst(N.flake, 1, t.a.p[1], { k: 0.9 });
        for (let r = t.every(1, n, 4); r > 0; r--) e.puffs.burst(T_, 1, t.a.p[0], { k: 1.6 });
      },
      end(e, t) {
        let n = t.a;
        (v1(e, n.p[0], 33, 1.25, n.h),
          B.impact(e, z(e, n, 1, 0.6, H), `frost`, 0.8, { sparks: 0, star: N.shock, light: 20 }),
          e.feel(n.p[1], 0.35, t.src?.id, n.id));
      },
    },
    isblokk: {
      start(e, t) {
        let n = t.a;
        (e.floor(n.root, U),
          t.keep(
            e.blocks.put(
              U.x,
              U.y - 0.03,
              U.z,
              0,
              1,
              0,
              1.4 * Math.max(0.86, n.k * 1.15),
              n.h * 1.36,
              t.dur + 0.5,
              { grow: 0.14, fade: 0.01, yaw: n.yaw + 0.3 },
            ),
            e.blocks,
          ));
        for (let n = 0; n < 5; n++) {
          let r = (n / 5) * 6.283 + D(0.3),
            i = 0.78;
          t.keep(
            e.crystals.put(
              U.x + Math.cos(r) * i,
              U.y,
              U.z + Math.sin(r) * i,
              Math.cos(r) * 0.6,
              1,
              Math.sin(r) * 0.6,
              E(0.16, 0.22),
              E(0.22, 0.42),
              t.dur + 0.5,
              { delay: 0.05, grow: 0.12, fade: 0.01 },
            ),
            e.crystals,
          );
        }
        t.light = e.light({ color: M.frost, intensity: 4.5, radius: 4, position: z(e, n, 1, 1.1, H) });
      },
      tick(e, t, n) {
        for (let r = t.every(0, n, 8); r > 0; r--)
          e.glow.burst(N.flake, 1, H.copy(t.a.p[1]), { k: 0.8, r: 3.4 });
      },
      end(e, t) {
        let n = t.a;
        (v1(e, n.p[0], 42, 1.4, n.h * 1.2),
          e.glow.burst(N.shock, 1, z(e, n, 1, 0.7, H), { ramp: w.frost, k: 1 }),
          e.flash(H, M.frost, 24, 6, 0.3),
          e.feel(n.p[1], 0.35, n.id, n.id));
      },
    },
  },
  W = O(),
  n0 = O(),
  r0 = O(),
  i0 = O(),
  a0 = O(),
  o0 = O(0, 1, 0),
  s0 = O(),
  c0 = new Tt(),
  l0 = new Tt(),
  u0 = new n(),
  d0 = I(F.tail, `holy`, { add: 0.35, alpha: 0.9 }),
  f0 = I(F.beam, `holy`, { alpha: 0.55, bright: 0.5 }),
  p0 = I(F.beam, `holy`, { alpha: 0.6, bright: 0.55 }),
  m0 = A({
    tile: k.link,
    ramp: `holy`,
    shape: `sphere`,
    v: [2, 5],
    vy: [0.5, 2],
    g: 10,
    drag: 0.8,
    life: [0.5, 0.95],
    s0: [0.12, 0.17],
    s1: [0.1, 0.14],
    spin: 11,
    add: 0.15,
    hold: 0.75,
    bounce: 0.35,
    cool: 0.1,
  }),
  h0 = A({
    tile: k.wing,
    ramp: `holy`,
    life: [0.75, 0.75],
    s0: [0.5, 0.5],
    s1: [0.85, 0.85],
    sizePow: 3,
    rot: 0,
    add: 0.35,
    hold: 0.4,
    cool: 0.1,
    fadeIn: 0.08,
  }),
  g0 = j(N.glint, { vy: [-1.6, -0.6], v: [0, 0.2], r: [0.1, 0.8], life: [0.5, 0.9], shape: `ring` }),
  _0 = j(N.glint, {
    shape: `ring`,
    v: [0, 0.1],
    vy: [0.8, 1.8],
    r: [0, 0],
    life: [0.8, 1.3],
    s0: [0.05, 0.11],
  }),
  v0 = ca({
    quad: 1,
    ramp: `holy`,
    bright: 0.27,
    life: 7,
    grow: 0.45,
    fade: 0.6,
    spin: 0.16,
    base: 0.2,
    color: 8010244,
    pulse: 0.3,
  }),
  y0 = A({
    tile: k.hex,
    ramp: `silence`,
    life: [1, 1],
    s0: [0.24, 0.24],
    add: 0.15,
    hold: 0.94,
    rot: 0,
    fadeIn: 0.05,
    cool: 0,
  }),
  b0 = A({
    tile: k.line,
    ramp: `silence`,
    life: [1, 1],
    s0: [0.34, 0.34],
    add: 0.2,
    hold: 0.94,
    rot: 0.78,
    fadeIn: 0.05,
    cool: -0.2,
  }),
  x0 = {
    korsslag: {
      trail: { look: F.holy, dur: 0.24 },
      hit(e, t, n) {
        B.cut(e, n, 0.12, `holy`, 1);
        let r = B.cut(e, n, 1.571, `holy`, 0.85);
        (ff(t.root, n.root, n0),
          (n0.y = 0.4),
          B.impact(e, r, `holy`, 0.42, { dir: n0, sparks: 16, light: 12 }),
          e.glow.burst(N.glint, 8, r, {}),
          B.dust(e, n.p[0], 4, 0.7),
          e.feel(r, 0.5, t.id, n.id, { punch: 2.2 }));
      },
    },
    lysdom: {
      release(e, t, n) {
        n &&
          (B.impact(e, t.p[4], `holy`, 0.45, { sparks: 0, light: 10 }),
          e.floor(n.root, W),
          e.circles.put(L.holy, W.x, W.y, W.z, 1.3, { life: 0.95 }),
          (W.y += 0.1),
          n0.set(W.x, W.y + 7.5, W.z),
          e.strips.shape().beam(F.beam, 0.5, n0, W, 0.32, { w1: 0.5, delay: 0.04, open: 0.1 }));
      },
      hit(e, t, n) {
        let r = z(e, n, 1, 0.55, W);
        (B.impact(e, r, `holy`, 0.95, { dir: o0, sparks: 14, star: N.spike, light: 28 }),
          e.glow.burst(g0, 10, n.p[2], {}),
          B.wave(e, e.floor(n.root, n0), 0.3, 2.2, `holy`, { w: 0.35, life: 0.35 }),
          e.feel(r, 0.45, t.id, n.id, { punch: 1.8 }));
      },
    },
    helliglys: {
      cast: Ep.holy,
      heal(e, t, n) {
        (e.floor(n.root, W),
          e.circles.put(L.holy, W.x, W.y, W.z, 1.6 * n.k, { life: 1.6 }),
          (W.y += 0.05),
          n0.set(W.x, W.y + 8, W.z),
          (W.y += n.h * 0.75),
          e.strips.shape().beam(p0, 1.05, n0, W, 0.8 * n.k, { w1: 1.05 * n.k, open: 0.14 }),
          (W.y -= n.h * 0.75),
          e.glow.burst(N.feather, 9, n.p[2], { k: 1.1 }),
          e.glow.burst(g0, 18, n.p[3], { k: 1.1 }),
          e.glow.burst(_0, 14, W, { r: 1 }),
          B.wave(e, W, 0.3, 2.3 * n.k, `holy`, { w: 0.4, life: 0.5, warp: 0.1 }),
          e.flash(z(e, n, 1, 0.9, r0), M.holy, 24, 6.5, 0.8));
      },
    },
    lysglimt: {
      cast: Ep.holy,
      heal(e, t, n) {
        let r = z(e, n, 1, 0.45, W);
        (e.glow.burst(S0, 1, r, { k: 0.7 }),
          e.glow.burst(N.glint, 16, r, { k: 1.4 }),
          e.floor(n.root, n0),
          e.circles.put(L.holy, n0.x, n0.y, n0.z, 0.95, { life: 0.7 }),
          W.copy(n.p[2]),
          (W.y += 2.6),
          n0.copy(n.p[2]),
          (n0.y += 0.1),
          e.strips.shape().beam(p0, 0.34, W, n0, 0.32, { w1: 0.5, open: 0.1 }),
          e.strips
            .shape()
            .ring(C0, 0.45, s0, 0.55 * n.k, 0.75 * n.k, 0.09, { y: n.h * 0.5 })
            .attach(n.p[0]),
          e.flash(r, M.holy, 14, 4.5, 0.35));
      },
    },
    rettferdshammer: {
      release(e, t, n) {
        n && B.impact(e, t.p[4], `holy`, 0.5, { sparks: 0, light: 12 });
      },
      toss: {
        start(e, t) {
          (t.v[0].copy(t.a.p[4]),
            t.trails.push(e.strips.trail().start(d0, 0.24, { w: 0.4, taper: 1, sub: 3 })),
            (t.light = e.light({ color: M.holy, intensity: 10, radius: 5, position: t.v[0] })));
        },
        tick(e, t) {
          let n = t.src,
            r = Math.min(1, t.t / 0.13),
            i = Math.max(0, t.t - 0.13);
          (i === 0
            ? (W.lerpVectors(t.v[0], n0.copy(n.p[1]), r),
              (W.y += Math.sin(r * Math.PI) * 0.45),
              t.trails[0].point(W.x, W.y, W.z))
            : (W.copy(n.p[3]), (W.y += 0.32 - Math.min(0.12, i * 0.4))),
            ff(t.a.root, n.root, i0),
            c0.setFromAxisAngle(o0, Math.atan2(i0.x, i0.z) + Math.PI / 2 + i * 5),
            c0.multiply(l0.setFromEuler(u0.set(0, 0, i ? 0 : -t.t * 34))),
            e.hammers.draw(W, c0, i ? Math.max(0, 0.72 * (1 - Math.max(0, i - 0.3) / 0.14)) : 0.62),
            t.light.position.copy(W));
        },
        end(e, t) {
          e.glow.burst(N.glint, 10, W.copy(t.src.p[3]).setY(t.src.p[3].y + 0.4), {});
        },
      },
    },
    gudeskjold: {
      release(e, t) {
        (e.floor(t.root, W),
          e.circles.put(L.holy, W.x, W.y, W.z, 1.9, { life: 1.2 }),
          (W.y += 0.05),
          n0.set(W.x, W.y + 7, W.z),
          (W.y += 1.5),
          e.strips.shape().beam(p0, 0.6, n0, W, 0.55, { w1: 0.8 }),
          (W.y -= 1.5),
          B.wave(e, W, 0.4, 3.2, `holy`, { w: 0.5, life: 0.45, warp: 0.35 }),
          e.glow.burst(N.feather, 8, t.p[1], {}),
          e.glow.burst(N.spark, 14, t.p[1], { dir: o0, ramp: w.holy }),
          e.flash(t.p[1], M.holy, 34, 9, 0.5),
          e.feel(W, 0.35, t.id, t.id, { punch: 2 }));
      },
    },
    frihet: {
      release(e, t, n) {
        ((n ??= t), e.glow.burst(m0, 11, W.copy(n.p[0]).setY(n.p[0].y + 0.4), {}));
        for (let t of [-1, 1]) {
          r0.set(t * 0.62 * n.k, 0.2, -0.35).applyQuaternion(e.engine.camera.quaternion);
          let r = e.glow.put(h0, r0.x, r0.y, r0.z, 0, 0.25, 0, n.k * 0.95, n.a(1)),
            i = e.glow.pool.f;
          t < 0 && ((i[r + 10] = Math.PI), (i[r + 20] = -2));
        }
        (e.glow.burst(N.feather, 10, n.p[1], {}),
          B.wave(e, e.floor(n.root, n0), 0.3, 2.3, `holy`, { w: 0.35, life: 0.4 }),
          e.flash(z(e, n, 1, 0.7, n0), M.holy, 15, 5, 0.4));
      },
    },
    innvigelse: {
      release(e, t) {
        B.impact(e, t.p[4], `holy`, 0.5, { sparks: 0, light: 10 });
      },
      zone: {
        start(e, t) {
          let n = t.v[0];
          (t.keep(e.circles.put(v0, n.x, n.y, n.z, 5.5, { life: t.dur + 0.3 }), e.circles),
            B.wave(e, n, 0.5, 5.6, `holy`, { w: 0.8, life: 0.45, warp: 0.3 }),
            B.wave(e, n, 0.5, 5.2, `holy`, { h: 1, wave: 0.5, life: 0.5, warp: 0, alpha: 0.5 }),
            (t.light = e.light({
              color: M.holy,
              intensity: 0,
              radius: 8,
              position: W.set(n.x, n.y + 1.2, n.z),
            })));
          for (let t = 0; t < 10; t++) sv(e, n, (t / 10) * 6.283, 5.1, 0.6, t * 0.02);
          e.feel(n, 0.25, t.src?.id, t.src?.id);
        },
        tick(e, t, n) {
          let r = t.v[0],
            i = Math.min(1, (t.dur - t.t) / 0.6),
            a = Math.min(1, t.t / 0.3) * i,
            o = e.ward,
            s = o && e.now - o.t < 0.15 && Math.hypot(o.x - r.x, o.z - r.z) < 12;
          t.f[3] += ((s ? 0.3 : 1) - t.f[3]) * (t.t < 0.05 ? 1 : Math.min(1, n * 6));
          let c = t.f[3],
            l = t.kept[0];
          (e.circles.tone(l.o, l.born, c),
            (t.light.intensity = 0.5 * (13 * a * (0.9 + 0.1 * Math.sin(t.t * 5)))));
          for (let a = t.every(0, n, 7 * i * c); a > 0; a--)
            sv(e, r, T() * 6.283, 5 * Math.sqrt(T()), E(0.6, 0.95), 0);
          for (let a = t.every(1, n, 22 * i * c); a > 0; a--) {
            let t = T() * 6.283,
              n = 5.2 * Math.sqrt(T());
            e.glow.burst(_0, 1, W.set(r.x + Math.cos(t) * n, r.y + 0.1, r.z + Math.sin(t) * n), {});
          }
          for (let a = t.every(2, n, 1); a > 0; a--)
            i >= 1 &&
              c > 0.8 &&
              B.wave(e, r, 0.8, 5.4, `holy`, { w: 0.5, life: 0.6, alpha: 0.45, warp: 0 });
        },
      },
      dot(e, t, n) {
        (e.glow.burst(N.spark, 6, n.p[0], { dir: o0, ramp: w.holy, k: 0.8 }),
          W.copy(n.p[0]),
          n0.set(W.x, W.y + 1.1, W.z),
          e.strips.shape().beam(f0, 0.3, n0, W, 0.3, {}));
      },
    },
    skjoldkast: {
      trail: { look: F.holy, dur: 0.14 },
      fly: {
        start(e, t) {
          (av(e, t, 0.3),
            (t.light = e.light({ color: M.holy, intensity: 8, radius: 6, position: t.v[0] })),
            e.glow.burst(N.ringUp, 1, t.v[0], { ramp: w.holy, k: 0.45 }));
        },
        tick(e, t, n) {
          let r = t.v[0];
          (iv(e, t.a, r, t.v[1], t.t), ov(t, r), t.light.position.copy(r));
          for (let i = t.every(0, n, 46); i > 0; i--) e.glow.burst(N.glint, 1, r, { k: 1.05 });
          for (let i = t.every(1, n, 30); i > 0; i--)
            e.glow.burst(N.ember, 1, r, { ramp: w.holy, k: 1.2 });
        },
      },
      back: {
        start(e, t) {
          av(e, t, 0.24, 0.8);
        },
        tick(e, t, n) {
          let r = Math.min(1, t.t / t.dur),
            i = r * r * (3 - 2 * r);
          (W.lerpVectors(t.v[0], t.a.p[5], i),
            (W.y += Math.sin(r * Math.PI) * 0.9),
            df(t.v[0], t.a.p[5], t.v[1]),
            iv(e, t.a, W, t.v[1], t.t, 1 - 0.18 * r),
            ov(t, W));
          for (let r = t.every(0, n, 24); r > 0; r--) e.glow.burst(N.glint, 1, W, { k: 0.9 });
        },
        end(e, t) {
          B.impact(e, t.a.p[5], `holy`, 0.5, { sparks: 7, light: 9, ring: !0 });
        },
      },
      hit(e, t, n) {
        let r = z(e, n, 1, 0.5, W);
        (df(t.p[1], n.p[1], n0),
          r0.copy(n0),
          (n0.y = 0.4),
          B.impact(e, r, `holy`, 0.7, { dir: n0, sparks: 26, star: N.spike, light: 16 }),
          pp(e, n.p[1], 0.7, a0),
          e.glow.burst(N.shock, 1, a0, { ramp: w.holy, k: 1.5 }),
          e.glow.burst(N.sun, 1, a0, { ramp: w.holy, k: 1.4 }),
          e.glow.burst(N.spike, 1, r, { ramp: w.holy, k: 0.9, delay: 0.03 }));
        for (let t = 0; t < 2; t++) {
          let n = e.strips
            .shape()
            .ring(C0, 0.22 + t * 0.05, a0, 0.5, 1.15 + t * 0.35, 0.2 - t * 0.08, {
              delay: t * 0.05,
              normal: r0,
              pow: 2.8,
            });
          n.L.alpha = 0.95 - t * 0.3;
        }
        (e.glow.burst(m0, 6, r, { dir: n0, k: 0.8 }),
          e.floor(n.root, a0),
          B.wave(e, a0, 0.3, 1.7, `holy`, { w: 0.4, life: 0.26, warp: 0.4, alpha: 0.55 }),
          e.puffs.burst(P.dustRing, 6, a0, { k: 0.75 }),
          e.warps.put(r.x, r.y, r.z, 0.2, 1.9, 0.28, 0.6),
          e.feel(r, 0.55, t.id, n.id, { punch: 2.4 }));
      },
    },
  },
  S0 = j(N.star, {
    ramp: `holy`,
    life: [0.36, 0.38],
    s0: [1.25, 1.3],
    s1: [0.4, 0.42],
    sizePow: 1.6,
    add: 0.5,
    hold: 0.5,
    cool: 0.05,
    spin: 0,
  }),
  C0 = I(F.ring, `holy`, { bright: 0.7 }),
  w0 = [O(), O()],
  T0 = O(),
  E0 = O(),
  ev = O(0, 0, 1),
  tv = I(F.tail, `holy`, { add: 0.2, alpha: 0.8, bright: 0.6, soft: 0.5, nu: 0.5 }),
  nv = I(F.tail, `holy`, { add: 0.3, alpha: 0.6, bright: 0.5, soft: 0.3, nu: 0.6 }),
  rv = I(F.tail, `holy`, { add: 0.35, alpha: 0.85, bright: 0.6 });
function iv(e, t, n, r, i, a = 1) {
  (E0.copy(e.strips.cam).sub(n),
    (E0.y = 0),
    E0.normalize().multiplyScalar(0.8).addScaledVector(r, 0.12),
    (E0.y = 0.72),
    c0.setFromUnitVectors(ev, E0.normalize()),
    c0.multiply(l0.setFromAxisAngle(ev, i * -21)));
  let o = e.own.get(t?.view?.root);
  (o ? o.draw(n, c0, 1.3 * a) : e.shields.draw(n, c0, 1.08 * a),
    w0[0]
      .set(0, 0.6 * a, 0)
      .applyQuaternion(c0)
      .add(n),
    w0[1]
      .set(0, -0.66 * a, 0)
      .applyQuaternion(c0)
      .add(n));
}
function av(e, t, n, r = 1) {
  t.trails.push(
    e.strips.trail().start(tv, n, { w: 0.6 * r, taper: 0.7, sub: 2, blunt: !0, dim: 0.42 }),
    e.strips.trail().start(nv, n * 0.8, { w: 0.2 * r, taper: 0.9, sub: 2, blunt: !0, dim: 0.12 }),
    e.strips.trail().start(rv, n * 0.6, { w: 0.085, taper: 1, sub: 4 }),
    e.strips.trail().start(rv, n * 0.6, { w: 0.085, taper: 1, sub: 4 }),
  );
}
function ov(e, t) {
  let n = e.trails,
    r = T0.copy(t).addScaledVector(e.v[1], -0.5);
  (e.t > 0.03 && (n[0].point(r.x, r.y, r.z), n[1].point(r.x, r.y, r.z)),
    n[2].point(w0[0].x, w0[0].y, w0[0].z),
    n[3].point(w0[1].x, w0[1].y, w0[1].z));
}
function sv(e, t, n, r, i, a) {
  (W.set(t.x + Math.cos(n) * r, t.y + 0.02, t.z + Math.sin(n) * r),
    n0.set(W.x, W.y + E(1.1, 2.1), W.z),
    e.strips.shape().beam(f0, i, n0, W, E(0.1, 0.2), { delay: a, open: 0.3 }));
}
var cv = {
    start(e, t) {
      let n = t.a.a(3),
        r = 0.82 * t.a.k,
        i = 0.22 * t.a.k;
      (t.keep(e.glow.put(y0, 0, i, 0, 0, 0, 0, r, n, 0, -1, t.dur), e.glow),
        t.keep(e.glow.put(b0, 0, i, 0, 0, 0, 0, r, n, 0, -1, t.dur), e.glow));
    },
    end(e, t) {
      e.glow.burst(N.geo, 5, t.a.p[3], { ramp: w.silence, k: 0.6 });
    },
  },
  lv = {
    lysdom: {
      tick(e, t, n) {
        for (let r = t.every(0, n, 7); r > 0; r--) e.glow.burst(g0, 1, t.a.p[2], { k: 0.8 });
      },
    },
    rettferdshammer: {
      start(e, t) {
        (B.stun(e, t, t.a, t.dur, `holy`),
          e.floor(t.a.root, W),
          t.keep(
            e.circles.put(L.holy, W.x, W.y, W.z, 1.2 * t.a.k, { life: t.dur, bright: 0.75 }),
            e.circles,
          ));
        let n = z(e, t.a, 1, 0.55, n0);
        (B.impact(e, n, `holy`, 0.95, { dir: o0, sparks: 14, star: N.spike, light: 28 }),
          B.wave(e, W, 0.3, 2.4, `holy`, { w: 0.4, life: 0.35, warp: 0.35 }),
          e.feel(n, 0.5, t.src?.id, t.a.id, { punch: 2 }));
      },
    },
    gudeskjold: {
      start(e, t) {
        let n = t.a;
        ((t.sh = e.shells.put(0, -0.05, 0, 1.2 * n.k, t.dur + 0.3, {
          anchor: n.a(1),
          tall: 1.08,
          bright: 0.72,
          alpha: 0.6,
          pattern: 0.6,
        })),
          (t.shb = e.shells.born(t.sh)),
          (t.light = e.light({ color: M.holy, intensity: 0, radius: 5, position: n.p[1] })));
      },
      tick(e, t, n) {
        (t.light.position.copy(t.a.p[1]), (t.light.intensity = 0.5 * (12 * Math.min(1, t.t / 0.2))));
        for (let r = t.every(0, n, 6); r > 0; r--) e.glow.burst(N.glint, 1, t.a.p[1], { r: 2.2 });
      },
      ward(e, t, n) {
        n &&
          (df(t.a.p[1], n.p[1], W),
          e.shells.hit(t.sh, t.shb, W.x, W.y, W.z),
          n0.copy(t.a.p[1]).addScaledVector(W, 1.2 * t.a.k),
          e.glow.burst(N.spark, 9, n0, { dir: W, ramp: w.holy }),
          e.glow.burst(N.ringUp, 1, n0, { ramp: w.holy, k: 0.55 }));
      },
      end(e, t) {
        (e.shells.end(t.sh, t.shb, 0.3),
          e.glow.burst(N.feather, 7, t.a.p[1], {}),
          e.glow.burst(N.dash, 10, t.a.p[1], { ramp: w.holy }));
      },
    },
    frihet: {
      start(e, t) {
        for (let n = 0; n < 2; n++)
          t.trails.push(e.strips.trail().start(d0, 0.4, { w: 0.075, taper: 1, sub: 3 }));
      },
      tick(e, t, n) {
        let r = t.a;
        for (let e = 0; e < 2; e++) {
          let n = -t.t * 6 + e * Math.PI,
            i = 0.5 * r.k;
          t.trails[e].point(
            r.root.x + Math.cos(n) * i,
            r.p[0].y + (0.5 + 0.35 * Math.sin(t.t * 2.7 + e * 2.4)) * r.k,
            r.root.z + Math.sin(n) * i,
          );
        }
        for (let i = t.every(0, n, 2.2); i > 0; i--) e.glow.burst(N.feather, 1, r.p[1], { k: 0.8 });
      },
    },
    skjoldkast: cv,
    skolesperre: cv,
  },
  G = O(),
  uv = O(),
  dv = O(),
  fv = O(),
  pv = O(),
  mv = O(0, 1, 0),
  hv = new Tt(),
  gv = new Tt(),
  _v = O(1, 0, 0),
  vv = O(0, 1, 0),
  yv = (e) => {
    let t = Math.min(1, Math.max(0, e));
    return t * t * (3 - 2 * t);
  },
  bv = (e, t = 1.1) => {
    let n = e.dur - e.t;
    return n > t ? 1 : Math.max(0, 0.55 + (0.45 * n) / t + 0.2 * Math.sin(e.t * 34));
  },
  xv = Ci({
    style: `beam`,
    ramp: `blood`,
    bright: 1.25,
    alpha: 1,
    add: 0,
    nu: 1.6,
    nv: 1.1,
    scroll: 1.5,
    soft: 0.1,
  }),
  Sv = { ...xv, ramp: w.rage, bright: 0.95, add: 0.1 },
  Cv = ca({
    quad: 2,
    ramp: `rage`,
    bright: 0.95,
    base: 0.7,
    color: 1180675,
    life: 1.7,
    grow: 0.04,
    fade: 0.7,
    glowLife: 1.4,
  }),
  wv = I(F.rage, `blood`, { bright: 1.2, alpha: 0.95, add: 0.05 }),
  Tv = j(N.flame, {
    ramp: `rage`,
    s0: [0.16, 0.24],
    s1: [0.07, 0.11],
    r: [0, 0.08],
    life: [0.25, 0.42],
  }),
  Ev = j(N.flame, {
    ramp: `blood`,
    bright: 1.4,
    shape: `sphere`,
    v: [1.4, 3],
    s0: [0.24, 0.36],
    life: [0.4, 0.7],
  }),
  ey = pm(P.smoke, {
    color: 0x9a7660,
    s0: [0.18, 0.28],
    s1: [0.5, 0.75],
    life: [0.5, 0.85],
    alpha: 0.36,
  }),
  ty = {
    start(e, t) {
      let n = t.a;
      (e.skins.on(n.view, this, Cs.rage, { rank: 5, gain: 1.25, rate: 9 }),
        uv.copy(n.dir).multiplyScalar(-8));
      for (let r = 0; r < 3; r++)
        t.own(
          e.strips
            .shape()
            .mane(r === 1 ? Sv : xv, n.p[1], uv, r === 1 ? 1.5 : 2.3, (r === 1 ? 0.08 : 0.14) * n.k, {
              n: 9,
              wave: 11,
              drag: 5,
              taper: 0.7,
            }),
        ).k = 0;
      (t.trails.push(e.strips.trail().start(wv, 0.2, { sub: 4 })),
        t.again ||
          (e.floor(n.root, G),
          e.ground.put(L.crackHot, G.x, G.y, G.z, 2.7, { life: 3.4, bright: 1.1 }),
          B.wave(e, G, 0.4, 4.6, `blood`, { w: 0.7, life: 0.45, warp: 0.55 }),
          B.dust(e, G, 12, 1.1, { ring: !0 }),
          e.debris.burst(12, G, { color: 9065008, speed: [3, 6], up: [3, 6], r: 0.8 }),
          e.glow.burst(N.ember, 22, n.p[1], { ramp: w.rage, k: 1.4 }),
          e.glow.burst(N.sun, 1, z(e, n, 1, 0.3, uv), { ramp: w.rage, k: 1.4 }),
          e.flash(n.p[1], M.rage, 30, 8, 0.4),
          e.feel(G, 0.55, n.id, n.id, { punch: 2.6, dur: 0.4 })));
    },
    tick(e, t, n) {
      let r = t.a,
        i = bv(t),
        a = yv(t.t / 0.22) * i,
        o = r.dir;
      (pv.set(o.z, 0, -o.x),
        dv.copy(o),
        t.shapes.forEach((e, n) => {
          let i = n - 1;
          (e.a
            .copy(r.p[1])
            .addScaledVector(pv, i * 0.42 * r.k)
            .addScaledVector(dv, -0.3 * r.k),
            (e.a.y += (i ? 0.24 : -0.3) * r.k),
            e.b
              .copy(dv)
              .multiplyScalar(-15)
              .addScaledVector(pv, i * 17),
            (e.b.y = (i ? 11 : -6) - Math.min(7, r.speed) * 1.2),
            (e.k = a * (0.85 + 0.15 * Math.sin(t.t * 9 + n))));
        }),
        t.t > 0.12 && t.trails[0]?.add(r.wb.r.x, r.wb.r.y, r.wb.r.z, r.wt.r.x, r.wt.r.y, r.wt.r.z));
      for (let i = t.every(0, n, 26 * a); i > 0; i--)
        (G.lerpVectors(r.wb.r, r.wt.r, T()), e.glow.burst(Tv, 1, G, { k: 0.9 }));
      for (let i = t.every(1, n, 9 * a); i > 0; i--)
        e.glow.burst(N.ember, 1, r.p[1], { ramp: w.rage, k: 1.2 });
      if (((t.f[0] += r.moved), t.f[0] > 1.05 * r.k)) {
        ((t.f[0] = 0), (t.f[1] = 1 - t.f[1]));
        let n = t.f[1] ? 0.2 : -0.2;
        (G.copy(r.root).addScaledVector(pv, n * r.k),
          e.ground.put(Cv, G.x, e.gy(G.x, G.z), G.z, 0.42 * r.k),
          e.glow.burst(Tv, 3, G.setY(e.gy(G.x, G.z) + 0.05), { k: 1.1 }));
      }
      for (let i = t.every(2, n, 1.15); i > 0; i--)
        (B.wave(e, e.floor(r.root, G), 0.35, 2.2, `blood`, {
          w: 0.42,
          life: 0.5,
          warp: 0.12,
          alpha: 0.95,
          pow: 2,
          bright: 1.1,
        }),
          e.skins.boost(r.view, this, 0.7));
    },
    ward(e, t) {
      ny(e, t.a, `rage`);
    },
    end(e, t) {
      let n = t.a;
      (e.skins.off(n.view, this, 6), G.copy(n.p[1]), (G.y += 0.3 * n.k));
      for (let n of t.shapes)
        (uv.set(n.pts[24], n.pts[25], n.pts[26]),
          e.glow.burst(Ev, 2, uv, {}),
          e.glow.burst(N.ember, 3, uv, { ramp: w.rage }));
      e.puffs.burst(ey, 7, G, {});
    },
  };
function ny(e, t, n) {
  (e.floor(t.root, G),
    (G.y += 0.18),
    e.irons.burst(8, G, {
      size: [0.22, 0.27],
      even: !0,
      speed: [2, 4.2],
      up: [2, 4],
      color: 9080992,
      hot: 0.15,
      r: 0.35,
      life: [0.7, 1.1],
    }),
    B.wave(e, G, 0.3, 1.5, n, { w: 0.25, life: 0.25, warp: 0.15 }),
    e.glow.burst(N.spark, 8, G, { dir: mv, ramp: w[n] }));
}
var ry = mi({
    color: 3754076,
    v: [0.05, 0.22],
    vy: [-0.04, 0.06],
    g: 0,
    drag: 0.6,
    s0: [0.2, 0.3],
    s1: [0.37, 0.5],
    life: [0.8, 1.25],
    alpha: 0.9,
    soft: 0.12,
    shape: `ring`,
    r: [0.06, 0.6],
    yr: 0.06,
    swirl: 1.3,
    from: 0.1,
    fadeIn: 0.22,
    spin: 0.5,
  }),
  iy = { ...ry, r: [0, 0.27], rgb: ry.rgb.map((e) => e * 1.7) },
  ay = pm(ry, { v: [1.6, 3], swirl: 0.6, life: [0.5, 0.9], alpha: 0.7 }),
  oy = ca({
    quad: 2,
    ramp: `storm`,
    bright: 0.85,
    base: 0.5,
    color: 1052434,
    life: 0.9,
    grow: 0.03,
    fade: 0.5,
    glowLife: 0.5,
  }),
  sy = A({
    tile: k.glint8,
    ramp: `storm`,
    life: [0.1, 0.15],
    s0: [0.26, 0.36],
    s1: [0.3, 0.4],
    add: 0.6,
    hold: 0.4,
    cool: 0.1,
  }),
  cy = 1.8,
  ly = 0.8,
  uy = {
    start(e, t) {
      let n = t.a;
      (e.skins.on(n.view, this, Cs.storm, { rank: 5, gain: 0.95, rate: 9 }),
        t.v[0].copy(n.root),
        (t.v[0].y += n.h + cy),
        (t.k = e.freeAnchor(t.v[0])),
        (t.light = e.light({ color: M.storm, intensity: 0, radius: 5, position: t.v[0] })));
      for (let n = 0; n < 12; n++) e.puffs.burst(n % 3 ? ry : iy, 1, t.v[0], { anchor: t.k, k: 1.05 });
      if (!t.again) {
        e.floor(n.root, G);
        for (let r = 0; r < 3; r++)
          (uv.set(t.v[0].x + D(0.3), t.v[0].y, t.v[0].z + D(0.3)),
            B.bolt(e, uv, n.p[r % 2 ? 5 : 4], { w: 0.17, life: 0.3, forks: 4, delay: r * 0.05 }));
        (B.bolt(e, dv.set(G.x + 1, 12, G.z - 1), t.v[0], { w: 0.24, life: 0.34, forks: 5 }),
          B.wave(e, G, 0.4, 3.8, `storm`, { w: 0.45, life: 0.42, warp: 0.45, bright: 0.55 }),
          B.dust(e, G, 8, 0.9, { ring: !0 }),
          e.flash(t.v[0], M.storm, 38, 9, 0.4),
          e.feel(G, 0.5, n.id, n.id, { punch: 2.6, dur: 0.4 }));
      }
    },
    tick(e, t, n) {
      let r = t.a,
        i = bv(t),
        a = t.v[0];
      (G.set(r.root.x, r.root.y + r.h + cy, r.root.z),
        a.lerp(G, 1 - Math.exp(-n * 20)),
        (t.f[3] += (e.screens(a, 0.9, 0.42, r) - t.f[3]) * Math.min(1, n * 9)),
        e.setAnchor(t.k, a, t.f[3] * ly),
        (t.f[0] = Math.max(0, t.f[0] - n * 7)),
        t.light.position.copy(a),
        (t.light.position.y -= 0.3),
        (t.light.intensity = 2.5 + 13 * t.f[0]));
      for (let r = t.every(0, n, 13); r > 0; r--)
        e.puffs.burst(ry, 1, a, { anchor: t.k, k: 1.05 * (0.75 + 0.25 * i) });
      for (let r = t.every(1, n, 5); r > 0; r--) e.puffs.burst(iy, 1, a, { anchor: t.k, k: 1 });
      for (let r = t.every(2, n, 7 * i); r > 0; r--) {
        let n = T() * 6.283,
          r = E(0.18, 0.57);
        (uv.set(a.x + Math.cos(n) * r, a.y + D(0.08), a.z + Math.sin(n) * r),
          dv.set(a.x - Math.cos(n + 0.6) * r, a.y + D(0.08), a.z - Math.sin(n + 0.6) * r),
          B.bolt(e, uv, dv, {
            w: 0.06,
            life: 0.12,
            forks: 2,
            jag: 0.24,
            thin: !0,
            ramp: `storm`,
            grow: 0.01,
          }),
          (t.f[0] = Math.max(t.f[0], 0.35)));
      }
      let o = 1 - 0.6 * t.f[3];
      for (let s = t.every(3, n, 5.5 * i * o); s > 0; s--) {
        let n = T() < 0.72 ? 6 : 5;
        (uv.set(a.x + D(0.34), a.y - 0.1, a.z + D(0.34)),
          B.bolt(e, uv, r.p[n], { w: 0.13 * o, life: 0.2, forks: 3, jag: 0.17, grow: 0.02 }),
          e.glow.burst(sy, 1, r.p[n], { anchor: r.a(n), k: 1.1 }),
          (t.f[0] = 1));
      }
      for (let o = t.every(4, n, 3 * i); o > 0; o--) {
        let n = T() * 6.283,
          i = E(0.95, 1.5);
        Math.abs(fp(e, r, Math.cos(n), Math.sin(n))) > 0.55 ||
          (uv.set(a.x + Math.cos(n) * 0.45, a.y - 0.08, a.z + Math.sin(n) * 0.45),
          dv.set(r.root.x + Math.cos(n) * i, 0, r.root.z + Math.sin(n) * i),
          (dv.y = e.gy(dv.x, dv.z) + 0.03),
          B.bolt(e, uv, dv, { w: 0.12, life: 0.2, forks: 3, jag: 0.15, grow: 0.02 }),
          e.ground.put(oy, dv.x, dv.y, dv.z, 0.5),
          e.glow.burst(N.spark, 5, dv, { dir: mv, ramp: w.storm, k: 0.8 }),
          (t.f[0] = 1));
      }
    },
    end(e, t) {
      (e.skins.off(t.a.view, this, 6),
        e.puffs.burst(ay, 12, t.v[0], { k: 1 }),
        B.bolt(e, t.v[0], t.a.p[0], { w: 0.12, life: 0.22 }),
        e.glow.burst(N.spark, 10, t.v[0], { dir: mv, ramp: w.storm }));
    },
  },
  dy = ca({
    quad: 3,
    ramp: `shadow`,
    bright: 0.36,
    base: 0.96,
    color: 131336,
    life: 10,
    grow: 0.3,
    fade: 0.4,
    spin: 0.55,
  }),
  fy = A({
    tile: k.moon,
    ramp: `bone`,
    life: [1, 1],
    s0: [1, 1],
    add: 0.1,
    hold: 0.97,
    rot: 0.25,
    cool: 0,
    fadeIn: 0.02,
  }),
  py = A({
    tile: k.halo,
    ramp: `shadow`,
    life: [1, 1],
    s0: [1, 1],
    soft: !0,
    add: 0.7,
    bright: 1.2,
    hold: 0.97,
    fadeIn: 0.02,
  }),
  my = Ci({
    style: `beam`,
    ramp: `shadow`,
    bright: 1.15,
    alpha: 1,
    add: 0,
    nu: 1.3,
    nv: 1,
    scroll: 0.9,
    soft: 0.12,
  }),
  hy = A({
    tile: k.glint,
    ramp: `bone`,
    life: [0.5, 0.9],
    s0: [0.05, 0.1],
    s1: [0.05, 0.1],
    add: 0.8,
    hold: 0.6,
    flick: 0.6,
    fadeIn: 0.25,
    rot: 0,
    shape: `ring`,
    r: [0.4, 1.6],
    v: [0, 0],
    vy: [0.05, 0.3],
  }),
  gy = {
    start(e, t) {
      let n = t.a;
      (e.skins.on(n.view, this, Cs.night, { rank: 5, gain: 1, rate: 10 }),
        e.floor(n.root, G),
        (t.f[2] = +((t.stacks ?? 1) > 0)),
        t.keep(e.circles.put(dy, G.x, G.y, G.z, 1.95, { life: t.dur - t.t + 0.5 }), e.circles),
        (t.f[4] = e.circles.pool.f[t.kept[0].o + 4]),
        t.keep(e.glow.put(py, G.x, G.y, G.z, 0, 0, 0, 1.15, 0, 0, w.shadow, t.dur - t.t + 0.4), e.glow),
        t.keep(e.glow.put(fy, G.x, G.y, G.z, 0, 0, 0, 0.86, 0, 0, w.bone, t.dur - t.t + 0.4), e.glow),
        uv.copy(n.dir).multiplyScalar(-8));
      for (let r = 0; r < 2; r++)
        t.own(
          e.strips
            .shape()
            .mane(my, n.p[1], uv, 1.7, 0.13, { n: 9, wave: 6, drag: 4.5, taper: 0.6, floor: 0.05 }),
        ).k = 0;
      t.again ||
        (e.puffs.burst(P.shadow, 12, G, { k: 1.1 }),
        e.glow.burst(N.wisp, 16, G, { k: 1.6 }),
        B.wave(e, G, 0.3, 3.4, `shadow`, { w: 0.7, life: 0.45, warp: 0.5 }),
        e.glow.burst(N.glint, 14, n.p[1], { ramp: w.bone, k: 1.2 }),
        e.flash(n.p[1], M.shadow, 20, 6, 0.4),
        e.feel(G, 0.35, n.id, n.id, { punch: -2, dur: 0.45 }));
    },
    tick(e, t, n) {
      let r = t.a,
        i = bv(t, 0.9),
        a = yv(t.t / 0.25) * i,
        o = r.dir;
      (pv.set(o.z, 0, -o.x),
        dv.copy(o),
        e.floor(r.root, G),
        e.circles.move(t.kept[0].o, t.kept[0].born, G.x, G.y, G.z),
        uv.copy(r.p[1]),
        (uv.y += 0.42 * r.k),
        fv.copy(uv).sub(e.cam).setLength(0.55).add(uv),
        (t.f[5] += (e.screens(fv, 0.7 * r.k, 0.7 * r.k, r) - t.f[5]) * Math.min(1, n * 8)));
      let s = 1 - 0.78 * t.f[5],
        c = t.f[2],
        l = 0.82 * r.k * (0.3 + 0.7 * yv(t.t / 0.3)) * (1 + 0.03 * Math.sin(t.t * 3));
      (e.glow.move(t.kept[2].o, t.kept[2].born, fv.x, fv.y, fv.z, l),
        e.glow.tone(
          t.kept[2].o,
          t.kept[2].born,
          (0.35 + 1.05 * c + 1.4 * t.f[3]) * i,
          (0.55 + 0.45 * c) * s,
        ),
        e.glow.move(t.kept[1].o, t.kept[1].born, fv.x, fv.y, fv.z, l * 1.75),
        e.glow.tone(t.kept[1].o, t.kept[1].born, 0.7 + t.f[3], 0.7 * i * s),
        (t.f[3] = Math.max(0, t.f[3] - n * 3)),
        t.shapes.forEach((e, t) => {
          let n = t ? 1 : -1;
          (e.a
            .copy(r.p[1])
            .addScaledVector(pv, n * 0.34 * r.k)
            .addScaledVector(dv, -0.2 * r.k),
            (e.a.y -= 0.1 * r.k),
            e.b
              .copy(dv)
              .multiplyScalar(-11)
              .addScaledVector(pv, n * 16),
            (e.b.y = -3),
            (e.k = a));
        }));
      for (let r = t.every(0, n, 9 * i); r > 0; r--) e.glow.burst(hy, 1, G, {});
      for (let r = t.every(1, n, 8); r > 0; r--) e.glow.burst(N.wisp, 1, G, { k: 0.95, r: 2.9 });
      if (r.speed > 2.5)
        for (let i = t.every(2, n, 6.5); i > 0; i--)
          e.echoes.put(r.view, { life: 0.42, k: 0.6, ramp: w.shadow });
    },
    stack(e, t, n) {
      let r = t.f[2];
      ((t.f[2] = +(n > 0)),
        (t.f[3] = 1),
        r &&
          !n &&
          (fv.fromArray(e.glow.pool.f, t.kept[2].o),
          e.glow.burst(N.glint, 16, fv, { ramp: w.bone, k: 1.4 }),
          e.glow.burst(N.ringUp, 1, fv, { ramp: w.shadow, k: 1.1 })));
    },
    end(e, t) {
      let n = t.a;
      (e.skins.off(n.view, this, 7),
        e.floor(n.root, G),
        e.puffs.burst(P.shadow, 6, G, { k: 0.8 }),
        fv.fromArray(e.glow.pool.f, t.kept[2].o),
        e.glow.burst(N.glint, 10, fv, { ramp: w.bone, k: 1.1 }));
    },
  },
  _y = Ci({
    style: `beam`,
    ramp: `arcane`,
    bright: 0.8,
    alpha: 0.85,
    add: 0.35,
    nu: 0.7,
    nv: 0.5,
    soft: 0.05,
  }),
  vy = ca({
    quad: 0,
    ramp: `arcane`,
    bright: 0.6,
    life: 10,
    grow: 0.35,
    fade: 0.45,
    spin: 0.9,
    base: 0.28,
    color: 787504,
  }),
  yy = j(N.rune, {
    life: [0.9, 1.3],
    s0: [0.1, 0.14],
    s1: [0.1, 0.14],
    swirl: 2.4,
    r: [0.95, 1.05],
    hold: 0.7,
    shape: `ring`,
    vy: [0.1, 0.35],
  }),
  by = {
    start(e, t) {
      let n = t.a,
        r = 0.8 + 0.5 * n.k;
      ((t.f[0] = r),
        e.skins.on(n.view, this, Cs.arcane, { rank: 5, gain: 0.8, rate: 9 }),
        e.floor(n.root, G),
        t.keep(e.circles.put(vy, G.x, G.y, G.z, r * 1.45, { life: t.dur - t.t + 0.5 }), e.circles));
      let i = t.dur - t.t + 0.4,
        a = t.stacks ?? 2;
      t.f[5] = a;
      for (let n = 0; n < 2; n++)
        for (let r of [1, -1])
          t.keep(
            e.crystals.put(G.x, G.y, G.z, 0, r, 0, 0.21, r > 0 ? 0.56 : 0.36, n < a ? i : 0.01, {
              grow: 0.2,
              fade: 0.05,
              yaw: n,
              ramp: w.arcane,
            }),
            e.crystals,
          );
      for (let i = 0; i < 2; i++)
        t.own(
          e.strips
            .shape()
            .hoop(_y, n.p[1], r * (1.05 + i * 0.16), 0.055 - i * 0.01, { arms: 2 + i, speed: 2.4 + i }),
        ).k = 0;
      t.again ||
        (B.wave(e, G, 0.3, 3.4, `arcane`, { w: 0.45, life: 0.42, warp: 0.4 }),
        e.glow.burst(N.geo, 18, n.p[1], { k: 1.3 }),
        e.glow.burst(N.sun, 1, z(e, n, 1, 0.3, uv), { ramp: w.arcane, k: 1.1 }),
        e.flash(n.p[1], M.arcane, 26, 7, 0.4),
        e.feel(G, 0.35, n.id, n.id, { punch: 2.2, dur: 0.4 }));
    },
    tick(e, t, n) {
      let r = t.a,
        i = bv(t),
        a = yv(t.t / 0.35) * i,
        o = t.f[0];
      ((t.f[1] = Math.max(0, t.f[1] - n * 1.8)), (t.f[2] += n * (1.5 + 7 * t.f[1])));
      let s = t.f[2];
      (e.floor(r.root, G),
        e.circles.move(t.kept[0].o, t.kept[0].born, G.x, G.y, G.z),
        dv.copy(r.root),
        (dv.y += r.h * 0.5),
        t.shapes.forEach((e, n) => {
          let r = 0.13 + n * 0.1,
            i = s * (n % 2 ? -0.8 : 0.65) + n * 2.1;
          (e.c.copy(dv),
            e.turn(Math.sin(r) * Math.cos(i), Math.cos(r), Math.sin(r) * Math.sin(i)),
            (e.k = a * (1 + 0.25 * t.f[1])));
        }));
      for (let i = 0; i < 2; i++) {
        let a = s * 1.25 + i * Math.PI,
          c = o * 1.16;
        (uv.set(
          dv.x + Math.cos(a) * c,
          dv.y +
            0.1 * Math.sin(s * 2 + i * 2) -
            0.2 * r.h * Math.max(0, fp(e, r, Math.cos(a), Math.sin(a))),
          dv.z + Math.sin(a) * c,
        ),
          t.v[i].copy(uv));
        for (let n = 0; n < 2; n++) {
          let r = t.kept[1 + i * 2 + n];
          e.crystals.move(r.o, r.born, uv.x, uv.y - 0.02, uv.z);
        }
        if (i < t.f[5])
          for (let r = t.every(1 + i, n, 16); r > 0; r--)
            e.glow.burst(N.halo, 1, uv, { ramp: w.arcane, k: 0.32, life: 0.8 });
      }
      for (let a = t.every(0, n, 7 * i); a > 0; a--)
        e.glow.burst(yy, 1, r.p[0], { anchor: r.a(0), r: o * 1.35 });
    },
    stack(e, t, n) {
      for (let r = 1; r >= n; r--)
        if (r < t.f[5]) {
          for (let n = 0; n < 2; n++) {
            let i = t.kept[1 + r * 2 + n];
            e.crystals.end(i.o, i.born, 0.02);
          }
          (e.glow.burst(N.geo, 14, t.v[r], { k: 1.2 }),
            e.glow.burst(N.star, 1, t.v[r], { ramp: w.arcane, k: 1 }),
            e.glow.burst(N.shard, 7, t.v[r], { ramp: w.arcane, k: 0.9 }),
            e.strips.shape().beam(_y, 0.2, t.v[r], t.a.p[6], 0.07, { w1: 0.03, open: 0.3 }),
            e.flash(t.v[r], M.arcane, 16, 5, 0.25));
        }
      ((t.f[5] = n), (t.f[1] = 1));
    },
    end(e, t) {
      let n = t.a;
      (e.skins.off(n.view, this, 6), dv.copy(n.root), (dv.y += n.h * 0.56));
      for (let n = 0; n < 16; n++) {
        let r = (n / 16) * 6.283,
          i = t.f[0] * 1.1;
        (uv.set(dv.x + Math.cos(r) * i, dv.y + D(0.25), dv.z + Math.sin(r) * i),
          e.glow.burst(N.geo, 1, uv, { k: 0.9 }));
      }
      B.wave(e, e.floor(n.root, G), 0.6, 2, `arcane`, { w: 0.25, life: 0.3, warp: 0.1 });
    },
  },
  xy = A({
    tile: k.sunring,
    ramp: `holy`,
    life: [1, 1],
    s0: [1, 1],
    add: 0.2,
    hold: 0.97,
    cool: 0,
    fadeIn: 0.01,
    spin: 0,
  }),
  Sy = A({
    tile: k.sunrays,
    ramp: `holy`,
    life: [1, 1],
    s0: [1, 1],
    add: 0.25,
    hold: 0.97,
    cool: 0,
    fadeIn: 0.01,
  }),
  Cy = A({
    tile: k.halo,
    ramp: `holy`,
    life: [1, 1],
    s0: [1, 1],
    soft: !0,
    add: 0.9,
    bright: 0.4,
    hold: 0.97,
    fadeIn: 0.01,
  }),
  wy = A({
    tile: k.needle,
    ramp: `holy`,
    mode: 1,
    shape: `ring`,
    v: [2.4, 4],
    drag: 3,
    life: [0.35, 0.55],
    s0: [0.3, 0.42],
    s1: [0.2, 0.3],
    stretch: 0.1,
    add: 0.4,
    hold: 0.3,
  }),
  Ty = j(Sy, { mode: 2 }),
  Ey = I(F.holy, `holy`, { alpha: 0.85, add: 0.3 }),
  e2 = I(F.tail, `holy`, { alpha: 0.95, add: 0.35, nu: 1.6 }),
  t2 = {
    start(e, t) {
      let n = t.a,
        r = t.dur - t.t + 0.4;
      (e.skins.on(n.view, this, Cs.holy, { rank: 5, gain: 0.75, rate: 4 }), G.copy(n.p[1]));
      for (let [n, i] of [
        [Cy, 1.6],
        [Sy, 1],
        [xy, 0.6],
        [Ty, 1.4],
      ])
        t.keep(e.glow.put(n, G.x, G.y, G.z, 0, 0, 0, i, 0, 0, -1, r), e.glow);
      (t.trails.push(e.strips.trail().start(Ey, 0.18, { sub: 4 })),
        t.again ||
          (e.floor(n.root, G),
          uv.set(G.x, 13, G.z),
          fv.subVectors(G, e.cam).setY(0).setLength(0.7),
          uv.add(fv),
          dv.copy(G).add(fv),
          e.strips
            .shape()
            .beam(I(F.beam, `holy`, { alpha: 0.5, bright: 0.45 }), 0.55, uv, dv, 0.4, {
              w1: 0.75,
              open: 0.1,
            }),
          B.wave(e, G, 0.4, 4.2, `holy`, { w: 0.32, life: 0.45, warp: 0.4, bright: 0.4 }),
          e.circles.put(L.holy, G.x, G.y, G.z, 2.3, { life: 0.9, bright: 0.45 }),
          e.glow.burst(N.glint, 12, n.p[1], { k: 1.4, r: 2 }),
          e.flash(n.p[1], M.holy, 9, 7, 0.45),
          e.feel(G, 0.5, n.id, n.id, { punch: 2.6, dur: 0.4 })));
    },
    tick(e, t, n) {
      let r = t.a,
        i = bv(t),
        a = yv(t.t / 0.3);
      ((t.f[0] = Math.max(0, t.f[0] - n * 3)),
        (t.f[1] += n * (0.5 + 3 * t.f[0])),
        uv.copy(r.p[1]),
        (uv.y += 0.32 * r.k),
        fv
          .copy(uv)
          .sub(e.cam)
          .setLength(0.5 * r.k)
          .add(uv));
      let o = 1.12 * r.k * (0.25 + 0.75 * a) * (1 + 0.28 * t.f[0] + 0.03 * Math.sin(t.t * 4)),
        s = t.kept,
        c = e.glow;
      t.f[2] += (e.screens(fv, o * 0.8, o * 0.8, r) - t.f[2]) * Math.min(1, n * 8);
      let l = (0.8 + 0.6 * t.f[0]) * i,
        u = 1 - 0.8 * t.f[2];
      (c.move(s[0].o, s[0].born, fv.x, fv.y, fv.z, o * 1.5),
        c.tone(s[0].o, s[0].born, 0.35 * l * u, 0.8 * i * u),
        c.move(s[1].o, s[1].born, fv.x, fv.y, fv.z, o, t.f[1]),
        c.tone(s[1].o, s[1].born, l, i * u),
        c.move(s[2].o, s[2].born, fv.x, fv.y, fv.z, o * 0.54, -t.f[1] * 0.7),
        c.tone(s[2].o, s[2].born, l, i * u),
        e.floor(r.root, G),
        c.move(s[3].o, s[3].born, G.x, G.y + 0.04, G.z, 1.5 * a, -t.f[1] * 0.6),
        c.tone(s[3].o, s[3].born, 0.6 * l, 0.6 * i),
        t.t > 0.12 && t.trails[0]?.add(r.wb.r.x, r.wb.r.y, r.wb.r.z, r.wt.r.x, r.wt.r.y, r.wt.r.z));
      for (let a = t.every(0, n, 9 * i); a > 0; a--)
        e.glow.burst(N.glint, 1, r.p[1], { k: 1.2, r: 1.8 });
    },
    pulse(e, t) {
      ((t.f[0] = 1), e.skins.boost(t.a.view, this, 0.8));
    },
    end(e, t) {
      let n = t.a;
      (e.skins.off(n.view, this, 6),
        fv.fromArray(e.glow.pool.f, t.kept[1].o),
        e.glow.burst(wy, 16, fv, {}),
        e.glow.burst(N.glint, 12, fv, { k: 1.2, r: 2 }),
        e.glow.burst(N.ringUp, 1, fv, { ramp: w.holy, k: 1.3 }));
    },
  },
  n2 = 0.17,
  r2 = 0.25,
  i2 = A({
    tile: k.flare,
    ramp: `steel`,
    life: [0.24, 0.26],
    s0: [0.9, 0.9],
    s1: [2.3, 2.3],
    sizePow: 4,
    rot: 0.32,
    add: 0.4,
    hold: 0.35,
    cool: 0.4,
  });
function a2(e, t, n, r = 0, i = r2, a = 0) {
  fv.subVectors(n, t);
  let o = fv.length(),
    s = Math.max(1, Math.round(o / (i * 0.62)));
  (fv.multiplyScalar(1 / Math.max(1e-4, o)), hv.setFromUnitVectors(vv, fv));
  for (let o = 0; o < s; o++)
    (uv.lerpVectors(t, n, (o + 0.5) / s),
      a && uv.set(uv.x + D(a), uv.y + D(a), uv.z + D(a)),
      gv.setFromAxisAngle(vv, o % 2 ? 1.571 : 0).premultiply(hv),
      e.links.draw(uv, gv, i, i, i, r, 0, 0, o * 0.13));
}
function o2(e, t) {
  e.floor(t.root, G);
  let n = z(e, t, 1, 0.6, dv);
  (e.irons.burst(24, t.p[1], {
    size: [r2, r2 * 1.2],
    even: !0,
    speed: [4, 8.5],
    up: [2, 6],
    color: 0x99a1b4,
    hot: 0.12,
    r: 0.5,
    life: [0.8, 1.3],
  }),
    e.irons.burst(10, G, {
      size: [r2, r2],
      even: !0,
      speed: [2.5, 5],
      up: [2.5, 5],
      color: 0x99a1b4,
      hot: 0.1,
      r: 1,
      life: [0.8, 1.2],
    }),
    e.glow.burst(i2, 1, n, {}),
    e.glow.burst(N.shock, 1, n, { ramp: w.steel, k: 1.35 }),
    e.glow.burst(N.dash, 12, n, { ramp: w.steel, k: 1.4 }),
    e.glow.burst(N.spark, 14, n, { dir: mv, k: 1.2 }),
    B.wave(e, G, 0.4, 4.2, `steel`, { w: 0.6, life: 0.38, warp: 0.7, bright: 0.8 }),
    B.dust(e, G, 12, 1.05, { ring: !0 }),
    e.warps.put(n.x, n.y, n.z, 0.2, 2.6, 0.3, 0.7),
    e.flash(n, 0xfff0d8, 18, 8, 0.25),
    e.feel(G, 0.75, t.id, t.id, { punch: 4, dur: 0.38 }),
    e.skins.flash(t.view, Cs.white, 0.8, 0.35));
}
var s2 = {
    krigsrus: {},
    stormand: {},
    nattenstime: {},
    arkanglod: {},
    brytfri: {
      act: {
        dur: 0.22000000000000003,
        start(e, t) {
          e.skins.flash(t.a.view, Cs.white, 0.8, 0.3);
        },
        tick(e, t) {
          let n = t.a,
            r = t.t / n2;
          if (t.f[0]) return;
          if (r >= 1) {
            ((t.f[0] = 1), o2(e, n));
            return;
          }
          let i = yv(r * 3),
            a = Math.max(0, r - 0.6) * 1.6,
            o = Math.max(0.85, n.k),
            s = 1 + 0.2 * Math.max(0, r - 0.4);
          for (let t = 0; t < 4; t++) {
            let c = 0.785 + t * 1.571 + n.yaw,
              l = 1.35 * o;
            (G.set(n.root.x + Math.sin(c) * l, 0, n.root.z + Math.cos(c) * l),
              (G.y = e.gy(G.x, G.z) - 0.05),
              dv.set(
                n.root.x - Math.sin(c) * 0.34 * o * s,
                n.root.y + n.h * 0.78,
                n.root.z - Math.cos(c) * 0.34 * o * s,
              ),
              dv.lerpVectors(G, dv, i),
              a2(e, G, dv, a, r2, 0.03 * r));
          }
          for (let t = 0; t < 2; t++) {
            let r = n.root.y + n.h * (0.45 + t * 0.2),
              c = 0.46 * o * s;
            for (let t = 0; t < 11; t++) {
              let o = (t / 11) * 6.283;
              (uv.set(n.root.x + Math.cos(o) * c, r + D(0.015), n.root.z + Math.sin(o) * c),
                hv.setFromAxisAngle(vv, -o),
                gv.setFromAxisAngle(_v, 1.571).premultiply(hv),
                e.links.draw(uv, gv, r2 * i, r2 * i * 1.1, r2 * i, a));
            }
          }
        },
      },
    },
    gyllenvrede: {
      dot() {},
      heal(e, t, n) {
        let r = e.dir.aura(t, `gyllenvrede`);
        (r && t2.pulse(e, r),
          t !== n &&
            e.strips.shape().cork(e2, 0.55, t.p[1], n.p[1], 0.06, 0.16, 1.5, 0.09, { len: 0.6 }),
          e.glow.burst(N.glint, 5, n.p[1], { k: 1.1 }));
      },
    },
  },
  c2 = { krigsrus: ty, stormand: uy, nattenstime: gy, arkanglod: by, gyllenvrede: t2 },
  l2 = e({
    abilities: () => s6,
    auras: () => c6,
    charged: () => e6,
    dom: () => i6,
    domAct: () => r6,
    finisher: () => o6,
    splintre: () => n6,
  }),
  K = O(),
  q = O(),
  u2 = O(),
  d2 = O(),
  f2 = O(),
  p2 = O(0, 1, 0);
O();
var m2 = new Tt(),
  h2 = new Tt(),
  g2 = new n(),
  _2 = (e) => {
    let t = Math.min(1, Math.max(0, e));
    return t * t * (3 - 2 * t);
  },
  v2 = (e) => {
    let t = Math.sin(e * 127.1 + 11.7) * 43758.5;
    return t - Math.floor(t);
  },
  y2 = (e) => {
    let t = Math.min(1, Math.max(0, e)) - 1;
    return 1 + 2.6 * t * t * t + 1.6 * t * t;
  },
  b2 = A({
    tile: [...k.fracture],
    ramp: `ember`,
    life: [1, 1],
    s0: [1, 1],
    add: 0.1,
    hold: 0.95,
    fadeIn: 0.02,
    cool: 0.1,
  }),
  x2 = [0.035, 0.09],
  S2 = {
    start(e, t) {
      let n = t.a;
      (t.keep(e.glow.put(b2, n.p[1].x, n.p[1].y, n.p[1].z, 0, 0, 0, 0.6, 0, 0, -1, t.dur), e.glow),
        e.skins.on(n.view, S2, Cs.crack, { rank: 3, gain: 1.1, rate: 12 }),
        B.emblem(e, t, k.broken, `impact`, { size: 0.29 }));
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.kept[0],
        a = t.dur - t.t,
        o = z(e, r, 1, 0.42 * r.k, K),
        s = Math.max(0, 1 - t.t / 0.5);
      ((o.y -= 0.2 * r.k),
        e.glow.move(i.o, i.born, o.x, o.y, o.z, (0.42 + 0.35 * s) * r.k),
        e.glow.tone(
          i.o,
          i.born,
          (0.55 + 0.2 * Math.sin(t.t * 6) + 0.8 * s) * Math.min(1, a / 0.5),
          Math.min(1, a / 0.4),
        ));
      for (let r = t.every(0, n, 2.2); r > 0; r--)
        e.debris.burst(1, o, {
          color: 0x9aa3b2,
          size: x2,
          speed: [0.3, 1],
          up: [0.3, 1.2],
          life: [0.6, 1],
        });
      for (let r = t.every(1, n, 4); r > 0; r--) e.glow.burst(N.ember, 1, o, { k: 0.8 });
    },
    end(e, t) {
      e.skins.off(t.a.view, S2, 6);
    },
  },
  C2 = {
    trail: { look: I(F.rage, `ember`, { bright: 0.6 }), dur: 0.22 },
    hit(e, t, n) {
      let r = B.cut(e, n, 1.35, `impact`, 1.35);
      (ff(t.root, n.root, q),
        (q.y = 0.4),
        B.impact(e, r, `impact`, 1, { dir: q, sparks: 22, star: N.shock, light: 24 }),
        e.debris.burst(16, n.p[1], {
          color: 0xaab4c6,
          size: [0.07, 0.17],
          speed: [2.5, 6],
          up: [2, 5],
          long: 1.5,
          r: 0.35,
          life: [0.8, 1.4],
        }),
        e.debris.burst(6, n.p[1], {
          color: 0xd8a24a,
          size: [0.05, 0.1],
          speed: [2, 5],
          up: [2, 5],
          r: 0.3,
        }),
        B.sign(e, n, k.broken, `impact`, { size: 0.5, y: 0.1, life: 0.45, by: 0.8 }),
        B.dust(e, n.p[0], 6, 0.8, { ring: !0 }),
        e.warps.put(r.x, r.y, r.z, 0.2, 1.9, 0.28, 0.5),
        e.feel(r, 0.75, t.id, n.id, { punch: 3.2 }));
    },
  },
  w2 = 7,
  T2 = {
    act: {
      dur: 1.62,
      start(e, t) {
        (t.v[0].copy(t.a.root),
          (t.f[1] = t.a.yaw),
          e.glow.burst(N.mote, 10, t.a.p[4], { anchor: t.a.a(4), ramp: w.ember }));
      },
      tick(e, t) {
        let n = t.t - 0.25;
        if (n < 0) return;
        let r = t.a;
        t.f[2] ||
          ((t.f[2] = 1),
          t.v[0].copy(r.root),
          (t.f[1] = r.yaw),
          K.copy(r.root).addScaledVector(r.dir, 1.25),
          e.floor(K, K),
          B.wave(e, K, 0.3, 3.4, `dust`, { w: 0.6, life: 0.35, warp: 0.7 }),
          e.ground.put(L.crackHot, K.x, K.y, K.z, 1.9, { life: 3.2, bright: 0.8 }),
          B.dust(e, K, 10, 1, { ring: !0 }),
          B.impact(e, q.copy(K).setY(K.y + 0.3), `ember`, 0.8, {
            dir: p2,
            sparks: 18,
            star: N.shock,
            light: 26,
          }),
          e.feel(K, 0.85, r.id, r.id, { punch: 3.4, dur: 0.5 }));
        let i = t.f[1];
        for (let r = 0; r < w2; r++) {
          let a = n - r * 0.045;
          if (a < 0) break;
          let o = 1.7 + r * 1,
            s = 2 + Math.round(r * 0.75),
            c = y2(a / 0.13),
            l = _2((a - 0.62 - v2(r) * 0.1) / 0.35),
            u = 0.6 + r * 0.025;
          if (t.f[0] <= r) {
            t.f[0] = r + 1;
            for (let n = 0; n < s; n++) {
              let a = i + ((n + 0.5) / s - 0.5) * 1.3;
              (K.set(t.v[0].x + Math.sin(a) * o, 0, t.v[0].z + Math.cos(a) * o),
                (K.y = e.gy(K.x, K.z)),
                e.puffs.burst(P.dust, 1, K, { k: 0.8 }),
                n % 2 == r % 2 &&
                  (e.debris.burst(2, K, { color: 0x9a5a2c, up: [2.5, 5], speed: [0.5, 2] }),
                  e.ground.put(L.crack, K.x, K.y, K.z, 1, { life: 2.6 })));
            }
          }
          if (!(l >= 1))
            for (let n = 0; n < s; n++) {
              let d = r * 9 + n,
                f = i + ((n + 0.5 + (v2(d) - 0.5) * 0.5) / s - 0.5) * 1.3,
                p = o + (v2(d + 50) - 0.5) * 0.6,
                m = u * (0.75 + 0.5 * v2(d + 7));
              (K.set(t.v[0].x + Math.sin(f) * p, 0, t.v[0].z + Math.cos(f) * p),
                (K.y = e.gy(K.x, K.z) + m * (0.42 * c - 0.5 * (1 - c) - l * 1.05)),
                g2.set(
                  0.42 + 0.3 * v2(d + 3),
                  f + (v2(d + 9) - 0.5) * 0.7,
                  (v2(d + 5) - 0.5) * 0.6,
                  `YXZ`,
                ),
                m2.setFromEuler(g2),
                e.rocks.draw(
                  K,
                  m2,
                  m * 1.15,
                  m * 1.3,
                  m * 1.25,
                  0.3 * Math.max(0, 1 - a / 0.25),
                  v2(d) * 3,
                ));
            }
        }
      },
    },
    hit(e, t, n) {
      let r = z(e, n, 1, 0.5, K);
      (B.impact(e, r, `dust`, 0.8, { dir: p2, sparks: 8, star: N.shock, light: 10 }),
        e.floor(n.root, q),
        e.debris.burst(9, q, { color: 0x9a5a2c, up: [3, 6.5], speed: [0.8, 2.5], size: [0.08, 0.2] }),
        B.dust(e, q, 8, 1),
        e.feel(r, 0.6, t.id, n.id, { punch: 2.6 }));
    },
  },
  E2 = j(N.wisp, {
    ramp: `spirit`,
    life: [0.4, 0.7],
    s0: [0.16, 0.26],
    s1: [0.08, 0.12],
    add: 0.35,
    bright: 1.1,
    r: [0.2, 0.5],
  }),
  e4 = I(F.tail, `life`, { alpha: 0.95, add: 0.3 }),
  t4 = (e, t, n, r, i) => {
    let a = Math.atan2(e.cam.x - t.x, e.cam.z - t.z) - n;
    return ((a = Math.atan2(Math.sin(a), Math.cos(a))), i.setFromAxisAngle(p2, n + a * r));
  },
  n4 = wp(`life`, {
    ground: L.nature,
    extra(e, t, n, r) {
      let i = t.a;
      (yp(i, K),
        (K.y += 0.35 * i.k),
        t4(e, K, i.yaw, 0.5, m2),
        m2.multiply(h2.setFromAxisAngle(f2.set(0, 0, 1), Math.sin(t.t * 9) * 0.12)),
        e.masks.draw(K, m2, 0.5 * _2(r * 1.4)));
      for (let r = t.every(3, n, 12); r > 0; r--) e.glow.burst(E2, 1, K, { k: 0.7 });
    },
  }),
  r4 = {
    start(e, t) {
      let n = t.src;
      (n ? yp(n, t.v[0]) : t.v[0].copy(t.a.p[3]),
        t.trails.push(e.strips.trail().start(e4, 0.25, { w: 0.24, taper: 1, sub: 3 })),
        e.skins.on(t.a.view, r4, Cs.life, { rank: 4, gain: 0.7, rate: 7 }),
        t.again && (t.f[0] = 1));
    },
    tick(e, t, n) {
      let r = t.a,
        i = Math.min(1, t.t / 0.17),
        a = t.dur - t.t;
      (q.copy(r.p[2]),
        (q.y += 0.12 * r.k),
        f2.set(Math.sin(r.yaw), 0, Math.cos(r.yaw)),
        q.addScaledVector(f2, 0.06));
      let o = +Math.max(0.72, r.k);
      if (i < 1 && !t.f[0]) {
        (K.lerpVectors(t.v[0], q, i),
          (K.y += Math.sin(i * Math.PI) * 0.6),
          m2.setFromAxisAngle(p2, i * 9),
          e.masks.draw(K, m2, o * (0.5 + 0.6 * i)),
          t.trails[0]?.point(K.x, K.y, K.z));
        return;
      }
      if (!t.f[0]) {
        ((t.f[0] = 1), t.trails[0]?.stop());
        let n = z(e, r, 2, 0.45, K);
        (B.impact(e, n, `life`, 0.9, { sparks: 8, star: N.shock, light: 18 }),
          e.glow.burst(N.leaf, 14, n, { k: 1.1 }),
          B.wave(e, e.floor(r.root, u2), 0.3, 2.2, `life`, { w: 0.35, life: 0.4, warp: 0.2 }),
          e.feel(n, 0.4, t.src?.id, r.id, { punch: 2 }));
      }
      let s = t.t - 0.17,
        c = Math.max(0, 1 - s / 0.2),
        l = a < 0.8 ? Math.sin(t.t * 46) * 0.12 * (1 - a / 0.8) : 0,
        u = _2((s - 0.16) / 0.24);
      (t4(e, q, r.yaw, 0.62 + 0.38 * u, m2),
        m2.multiply(h2.setFromEuler(g2.set(0.05, 0, Math.sin(t.t * 2.3) * 0.16 + l))),
        d2.set(0, 0, 0.2 * r.k * (1 - u)).applyQuaternion(m2),
        K.copy(q).add(d2),
        (K.y += u * (r.p[3].y + (0.42 + 0.04 * Math.sin(t.t * 1.9)) * r.k - K.y)),
        e.masks.draw(K, m2, o * (1 + 0.35 * c * c) * (1 - 0.42 * u)));
      for (let r = t.every(0, n, 8); r > 0; r--) e.glow.burst(E2, 1, K, { k: 0.8 });
      for (let r = t.every(1, n, 3); r > 0; r--) e.glow.burst(N.leaf, 1, K, { k: 0.8 });
    },
    end(e, t) {
      let n = t.a;
      e.skins.off(n.view, r4, 6);
      let r = u2.copy(n.p[3]);
      r.y += 0.4 * n.k;
      for (let [t, n] of [
        [0x9a5f34, 9],
        [0xb0331e, 4],
        [2078126, 4],
      ])
        e.debris.burst(n, r, {
          color: t,
          size: [0.07, 0.17],
          speed: [1.5, 4],
          up: [1.5, 4],
          long: 1.6,
          r: 0.25,
          life: [0.8, 1.3],
        });
      (e.glow.burst(N.feather, 6, r, { ramp: w.life }),
        B.impact(e, r, `life`, 0.5, { sparks: 6, light: 10 }));
    },
  },
  i4 = {
    cast: n4,
    release(e, t) {
      (yp(t, K), B.impact(e, K, `life`, 0.6, { sparks: 6, light: 14 }));
    },
  },
  a4 = 5,
  o4 = 0.16,
  s4 = j(N.leaf, { r: [0.7, 0.95], life: [0.7, 1.1], vy: [0.1, 0.5], v: [0, 0.2] }),
  c4 = (e, t, n, r) => {
    let i = t.a,
      a = t.t * 0.75 + (n / a4) * 6.283,
      o = 1.16 * i.k * (1 - 0.14 * t.f[8 + n]);
    return (
      r.set(
        i.root.x + Math.sin(a) * o,
        i.root.y +
          i.h * (0.38 - o4 * Math.max(0, fp(e, i, Math.sin(a), Math.cos(a)))) +
          0.05 * Math.sin(t.t * 2.1 + n * 1.9),
        i.root.z + Math.cos(a) * o,
      ),
      a
    );
  },
  l4 = (e, t, n) => {
    (c4(e, t, n, K),
      e.debris.burst(7, K, { color: 7169110, size: [0.08, 0.2], speed: [1, 3], up: [1, 3], r: 0.2 }),
      e.debris.burst(2, K, { color: 4025122, size: [0.05, 0.1] }),
      e.puffs.burst(P.dust, 3, K, { k: 0.8 }));
  },
  u4 = {
    start(e, t) {
      let n = t.a;
      ((t.f[7] = a4),
        (t.f[6] = 0),
        t.again ||
          (e.floor(n.root, K),
          B.dust(e, K, 9, 0.95, { ring: !0 }),
          e.ground.put(L.crack, K.x, K.y, K.z, 1.7),
          B.wave(e, K, 0.3, 2.4, `life`, { w: 0.4, life: 0.4, warp: 0.35 }),
          e.debris.burst(10, K, { color: 9067062, r: 0.9, up: [2, 4], speed: [0.5, 1.5] }),
          e.feel(K, 0.3, t.src?.id, n.id)));
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.dur - t.t;
      t.f[6] = Math.max(0, t.f[6] - n * 2.4);
      for (let a = 0; a < a4; a++) {
        if (((t.f[8 + a] = Math.max(0, t.f[8 + a] - n * 4)), a >= t.f[7])) continue;
        let o = y2((t.t - a * 0.04) / 0.24),
          s = _2(1 - i / 0.35),
          c = c4(e, t, a, K),
          l = t.f[8 + a];
        ((K.y += (o - 1) * r.h * 0.55 - s * r.h * 0.5),
          g2.set(-0.1 - 0.25 * l, c, 0.08 * Math.sin(t.t * 1.7 + a * 2.3), `YXZ`),
          m2.setFromEuler(g2));
        let u =
          (0.6 - 0.12 * Math.max(0, fp(e, r, Math.sin(c), Math.cos(c)))) *
          r.k *
          (0.3 + 0.7 * Math.min(1, o));
        e.slabs.draw(
          K,
          m2,
          u * 1.02,
          u * 1.18,
          u,
          0,
          1.15 + 0.3 * Math.sin(t.t * 3 + a) + 2.2 * l,
          1,
          a * 0.7,
        );
      }
      for (let i = t.every(0, n, 3); i > 0; i--) e.glow.burst(s4, 1, r.p[1], { k: 0.8 * r.k });
    },
    absorb(e, t, n, r) {
      (t.a, (t.f[5] = Math.max(t.f[5], n.left + n.amount)));
      let i = 0,
        a = 1e9;
      for (let n = 0; n < t.f[7]; n++) {
        c4(e, t, n, K);
        let o = r ? K.distanceToSquared(r.root) : n;
        o < a && ((a = o), (i = n));
      }
      (c4(e, t, i, K),
        (t.f[8 + i] = 1),
        e.debris.burst(4, K, { color: 7169110, size: [0.05, 0.12], speed: [1.5, 3.5], up: [1, 3] }),
        e.glow.burst(N.spark, 7, K, { dir: p2, ramp: w.life, k: 0.9 }),
        e.puffs.burst(P.dust, 2, K, { k: 0.6 }));
      let o = Math.ceil((n.left / t.f[5]) * a4);
      for (; t.f[7] > Math.max(+(n.left > 0), o);) (t.f[7]--, l4(e, t, t.f[7]));
    },
    end(e, t, n) {
      let r = t.f[7];
      for (let i = 0; i < r; i++) (n === `broken` || i % 2 == 0) && l4(e, t, i);
      n === `broken` &&
        (e.floor(t.a.root, K),
        B.wave(e, K, 0.5, 2.8, `life`, { w: 0.4, life: 0.32, warp: 0.4 }),
        B.dust(e, K, 9, 1, { ring: !0 }),
        e.feel(K, 0.35, t.src?.id, t.a.id));
    },
  },
  d4 = {
    release(e, t, n) {
      (yp(t, K),
        e.glow.burst(N.leaf, 7, K, {}),
        B.impact(e, K, `life`, 0.5, { sparks: 0, light: 10 }),
        n &&
          n !== t &&
          e.strips
            .shape()
            .cork(I(F.tail, `life`, { alpha: 0.9 }), 0.35, K, n.p[1], 0.1, 0.28, 2, 0.1, { len: 0.5 }));
    },
  },
  f4 = I(F.tail, `steel`, { alpha: 1, add: 0.2, bright: 0.9 }),
  p4 = I(F.tail, `silence`, { alpha: 1, add: 0.15 }),
  m4 = xf(k.claw, `shadow`, { s1: [0.62, 0.62], sizePow: 4, hold: 0.55, add: 0, bright: 1.5 }),
  h4 = (e, t) => t.copy(e.p[2]).setY(e.p[2].y - 0.24 * e.k),
  g4 = {
    trail: { look: I(F.dagger, `shadow`, { bright: 1.2, alpha: 0.95, add: 0.05 }), dur: 0.18 },
    hit(e, t, n) {
      h4(n, K);
      let r = z(e, K, 0, 0.42, q);
      for (let n of [4, 5]) e.strips.shape().beam(f4, 0.3, t.p[n], K, 0.035, { w1: 0.035, open: 0.05 });
      e.strips.shape().ring(I(F.ring, `steel`, { alpha: 1 }), 0.26, K, 0.75, 0.24, 0.1, { pow: 3 });
      for (let t of [-1, 1]) {
        let n = e.glow.put(m4, r.x, r.y, r.z, 0, 0, 0, 0.62, 0, 0, w.shadow, 0.42);
        e.glow.pool.f[n + 10] = t * 1.25;
      }
      (e.glow.burst(N.shock, 1, r, { ramp: w.silence, k: 0.75, delay: 0.04 }),
        e.glow.burst(N.drop, 9, r, { dir: p2 }),
        e.puffs.burst(P.shadow, 5, K, { k: 0.6 }),
        e.warps.put(r.x, r.y, r.z, 0.9, 0.2, 0.24, 0.45),
        e.flash(r, M.silence, 10, 4, 0.25),
        e.feel(r, 0.5, t.id, n.id, { punch: 2.2 }));
    },
  },
  _4 = {
    start(e, t) {
      (cv.start(e, t),
        h4(t.a, K),
        t.own(e.strips.shape().hoop(p4, K, 0.27 * t.a.k, 0.036, { arms: 3, speed: 5 })),
        t.own(e.strips.shape().hoop(p4, K, 0.32 * t.a.k, 0.022, { arms: 2, speed: -4 })));
    },
    tick(e, t, n) {
      (h4(t.a, K),
        t.shapes.forEach((e, n) => {
          (e.c.copy(K),
            e.turn(0.18 * Math.sin(t.t * 3 + n * 2), 1, 0.18 * Math.cos(t.t * 3 + n * 2)),
            (e.k = 1 + 0.25 * Math.sin(t.t * 12)));
        }));
      for (let r = t.every(0, n, 4); r > 0; r--) e.glow.burst(N.wisp, 1, K, { k: 0.6 });
    },
    end(e, t) {
      cv.end(e, t);
    },
  },
  v4 = mi({
    color: 0xf0cd8e,
    v: [6, 10],
    shape: `cone`,
    cone: 0.28,
    vy: [0, 0.6],
    drag: 2.6,
    s0: [0.14, 0.22],
    s1: [0.5, 0.75],
    life: [0.4, 0.7],
    alpha: 0.9,
    soft: 0.35,
  }),
  y4 = mi({
    color: 0xe8c07a,
    v: [0, 0.1],
    vy: [-0.05, 0.08],
    g: 0,
    drag: 0.5,
    shape: `ring`,
    r: [0.5, 0.66],
    yr: 0.1,
    swirl: 4,
    s0: [0.09, 0.13],
    s1: [0.15, 0.2],
    life: [0.45, 0.75],
    alpha: 0.8,
    soft: 0.25,
    fadeIn: 0.15,
  }),
  b4 = A({
    tile: k.diamond,
    ramp: `holy`,
    shape: `ring`,
    r: [0.4, 0.62],
    v: [0, 0.3],
    vy: [-0.2, 0.2],
    g: 3,
    drag: 1,
    life: [0.5, 0.9],
    s0: [0.02, 0.045],
    s1: [0.015, 0.03],
    add: 0.4,
    hold: 0.7,
    flick: 0.6,
    swirl: 3,
  }),
  x4 = j(N.spark, { ramp: `holy`, cone: 0.3, v: [6, 11], g: 5, s0: [0.05, 0.1] }),
  S4 = {
    release(e, t, n) {
      n && e.after(0.07, C4, e, t, n);
    },
  };
function C4(e, t, n) {
  (K.copy(t.p[4]), df(K, n.p[2], q));
  let r = Math.min(1.3, K.distanceTo(n.p[2]) / 4);
  (e.puffs.burst(v4, 13, K, { dir: q, speed: 0.8 + r }),
    e.glow.burst(x4, 18, K, { dir: q, speed: 0.7 + r }));
}
var w4 = {
    start(e, t) {
      if ((B.emblem(e, t, k.blind, `bone`, { size: 0.31 }), t.again)) return;
      let n = t.a,
        r = z(e, n, 2, 0.35, K);
      (e.puffs.burst(pm(v4, { shape: `ring`, v: [1.4, 2.8] }), 11, r, { k: 0.9 }),
        e.glow.burst(N.shock, 1, r, { ramp: w.dust, k: 0.8 }),
        e.glow.burst(b4, 14, n.p[2], { k: 1.3 }),
        e.feel(r, 0.4, t.src?.id, n.id, { punch: 1.8 }));
    },
    tick(e, t, n) {
      let r = t.a,
        i = Math.min(1, (t.dur - t.t) / 0.4);
      for (let a = t.every(0, n, 20 * i); a > 0; a--)
        e.puffs.burst(y4, 1, r.p[1], { anchor: r.a(1), k: Math.max(0.8, r.k) });
      for (let i = t.every(1, n, 13); i > 0; i--) e.glow.burst(b4, 1, r.p[2], { k: r.k });
    },
    end(e, t) {
      e.puffs.burst(pm(v4, { shape: `ring`, v: [0.8, 1.8] }), 5, t.a.p[2], { k: 0.7 });
    },
  },
  T4 = pm(P.fire, {
    shape: `cone`,
    cone: 0.5,
    v: [13, 21],
    vy: [-0.9, 0.3],
    drag: 2.4,
    s0: [0.16, 0.28],
    s1: [0.6, 0.95],
    life: [0.34, 0.56],
    g: -0.8,
    alpha: 0.85,
    cool: 0.8,
    from: 0.12,
  }),
  E4 = j(N.flame, {
    mode: 1,
    shape: `cone`,
    cone: 0.55,
    v: [14, 24],
    drag: 2.2,
    life: [0.26, 0.46],
    s0: [0.22, 0.38],
    s1: [0.16, 0.26],
    stretch: 0.09,
    bright: 0.8,
  });
xf(k.swirl5, `impact`, { spin: 7 });
var e3 = (e, t, n) => {
    let r = e.yaw + D(n);
    return t.set(Math.sin(r), 0.02 + D(0.05), Math.cos(r));
  },
  t3 = {
    act: {
      dur: 0.62,
      start(e, t) {
        (yp(t.a, K),
          e.glow.burst(N.mote, 14, K, { ramp: w.fire, k: 1.4 }),
          (t.light = e.light({ color: M.fire, intensity: 0, radius: 10, position: K })));
      },
      tick(e, t, n) {
        let r = t.a,
          i = t.t - 0.11;
        if (i < 0) return;
        yp(r, K);
        let a = Math.min(1, (0.36 - i) / 0.12);
        if (
          (f2.copy(r.dir),
          K.addScaledVector(f2, 0.75),
          t.light.position.copy(r.root).addScaledVector(f2, 3.5),
          (t.light.position.y += 1.5),
          (t.light.intensity = 13 * Math.max(0, 1 - i / 0.5)),
          t.f[0] ||
            ((t.f[0] = 1),
            e.floor(r.root, q),
            B.wave(e, q, 0.3, 2.2, `fire`, { w: 0.4, life: 0.3, warp: 0.5 }),
            B.impact(e, u2.copy(K), `fire`, 0.7, { sparks: 14, dir: f2, light: 10 }),
            e.warps.put(q.x + f2.x * 4, q.y + 1, q.z + f2.z * 4, 1, 4.5, 0.9, 0.7, { mode: 2 }),
            e.feel(q, 0.6, r.id, r.id, { punch: 3, dur: 0.45 })),
          !(a <= 0))
        ) {
          for (let i = t.every(0, n, 78); i > 0; i--)
            e.puffs.burst(T4, 1, K, { dir: e3(r, q, 0.62), k: 1 });
          for (let i = t.every(1, n, 95); i > 0; i--)
            e.glow.burst(E4, 1, K, { dir: e3(r, q, 0.6), k: 1.1 });
          for (let i = t.every(2, n, 60); i > 0; i--)
            e.glow.burst(N.ember, 1, u2.copy(K).addScaledVector(e3(r, q, 0.6), E(1, 7)), { k: 1.3 });
          for (let a = t.every(3, n, 30); a > 0; a--) {
            let t = Math.min(8, 1 + i * 26) * E(0.75, 1);
            (e3(r, q, 0.62),
              u2.set(r.root.x + q.x * t, 0, r.root.z + q.z * t),
              e.ground.put(L.scorch, u2.x, e.gy(u2.x, u2.z), u2.z, E(0.7, 1.15), { life: 2.6 }));
          }
        }
      },
    },
    hit(e, t, n) {
      let r = z(e, n, 1, 0.5, K);
      (B.impact(e, r, `fire`, 0.75, { sparks: 10, light: 9 }),
        e.glow.burst(N.flame, 10, n.p[1], { k: 1.3 * n.k }),
        e.feel(r, 0.5, t.id, n.id, { punch: 2 }));
    },
  },
  n3 = ip.dot(`ild`, { k: 0.8 }),
  r3 = {
    start(e, t) {
      (n3.aura.start(e, t), B.emblem(e, t, k.swirl5, `impact`, { size: 0.31, spin: 7 }));
    },
    tick(e, t, n) {
      n3.aura.tick(e, t, n);
      for (let r = t.every(2, n, 5); r > 0; r--) e.puffs.burst(P.smoke, 1, t.a.p[3], { k: 0.4 });
    },
    end(e, t) {
      n3.aura.end(e, t);
    },
  },
  i3 = A({
    tile: k.facet,
    ramp: `frost`,
    mode: 4,
    life: [1, 1],
    s0: [1, 1],
    add: 0.18,
    alpha: 0.86,
    hold: 0.985,
    rot: 0,
    fadeIn: 0.01,
    cool: 0.12,
  }),
  a3 = 6,
  o3 = (e, t, n, r) => {
    let i = e.a,
      a = 0.62 * e.t + (t / a3) * 6.283,
      o = 1.12 * i.k;
    (r.set(Math.sin(a), 0.05, Math.cos(a)).normalize(),
      n.set(
        i.root.x + Math.sin(a) * o,
        i.root.y + i.h * 0.4 + 0.05 * Math.sin(e.t * 2.4 + t),
        i.root.z + Math.cos(a) * o,
      ));
  },
  s3 = (e, t, n) => {
    o3(t, n, K, q);
    let r = t.kept[n];
    (e.glow.end(r.o, r.born, 0.02),
      B.shards(e, K, 8, `frost`, 1.1),
      e.debris.burst(4, K, {
        color: 0x9fd4ff,
        size: [0.05, 0.13],
        speed: [1, 3],
        up: [0.5, 2.5],
        long: 1.5,
      }));
  },
  c3 = {
    start(e, t) {
      let n = t.a;
      ((t.f[7] = a3), (t.f[4] = -1));
      for (let r = 0; r < a3; r++)
        (o3(t, r, K, q),
          t.keep(
            e.glow.put(i3, K.x, K.y, K.z, q.x, q.y, q.z, 0.4 * n.k, 0, 0, -1, t.dur - t.t + 0.4),
            e.glow,
          ));
      (e.skins.on(n.view, c3, Cs.frost, { rank: 2, gain: 0.7, rate: 8 }),
        t.again ||
          (e.floor(n.root, K),
          e.ground.put(L.frost, K.x, K.y, K.z, 1.9, { life: 3 }),
          B.wave(e, K, 0.3, 2.5, `frost`, { w: 0.4, life: 0.36, warp: 0.35 }),
          B.shards(e, n.p[1], 14, `frost`),
          e.puffs.burst(P.frost, 8, K, {}),
          e.flash(n.p[1], M.frost, 20, 6, 0.3),
          e.feel(K, 0.25, n.id, n.id)));
    },
    tick(e, t, n) {
      let r = t.a,
        i = e.glow,
        a = Math.min(1, (t.dur - t.t) / 0.3);
      t.f[3] = Math.max(0, t.f[3] - n * 3.4);
      for (let n = 0; n < a3 && !(n >= t.f[7]); n++) {
        let o = t.kept[n],
          s = n === t.f[4] ? t.f[3] : 0,
          c = y2((t.t - n * 0.022) / 0.2);
        if (
          (o3(t, n, K, q),
          K.addScaledVector(q, -0.18 * s * r.k),
          !i.move(o.o, o.born, K.x, K.y, K.z, 0.285 * r.k * Math.max(0.05, c) * (1 + 0.14 * s) * a))
        )
          continue;
        let l = i.pool.f;
        ((l[o.o + 4] = q.x),
          (l[o.o + 5] = q.y),
          (l[o.o + 6] = q.z),
          i.tone(
            o.o,
            o.born,
            0.72 + 1.5 * s,
            Math.min(1, 0.88 - 0.7 * _2(fp(e, r, q.x, q.z) * 1.6) + 0.6 * s),
          ));
      }
      for (let e = t.every(0, n, 6); e > 0; e--) i.burst(N.flake, 1, r.p[1], { r: 2.4, k: 0.9 });
    },
    absorb(e, t, n, r) {
      (t.a, (t.f[5] = Math.max(t.f[5], n.left + n.amount)));
      let i = 0,
        a = 1e9;
      for (let e = 0; e < t.f[7]; e++) {
        o3(t, e, K, q);
        let n = r ? K.distanceToSquared(r.root) : e;
        n < a && ((a = n), (i = e));
      }
      ((t.f[4] = i),
        (t.f[3] = 1),
        o3(t, i, K, q),
        e.glow.burst(N.ringUp, 1, K, { ramp: w.frost, k: 0.6 }),
        B.shards(e, K, 5, `frost`, 0.8));
      let o = Math.ceil((n.left / t.f[5]) * a3);
      for (; t.f[7] > Math.max(+(n.left > 0), o);) (t.f[7]--, s3(e, t, t.f[7]));
    },
    end(e, t, n) {
      e.skins.off(t.a.view, c3, 6);
      for (let n = 0; n < t.f[7]; n++) s3(e, t, n);
      n === `broken` &&
        (v1(e, t.a.p[0], 18, 0.9, t.a.h),
        B.impact(e, z(e, t.a, 1, 0.6, K), `frost`, 0.7, { sparks: 0, star: N.shock, light: 16 }));
    },
  },
  l3 = xf(k.hand, `holy`, { hold: 0.975, fadeIn: 0.01, add: 0.45, alpha: 0.85 }),
  u3 = A({
    tile: k.halo,
    ramp: `holy`,
    life: [1, 1],
    s0: [1, 1],
    soft: !0,
    add: 0.8,
    bright: 0.35,
    hold: 0.97,
  }),
  d3 = xf(k.hand, `holy`, {
    s1: [1.45, 1.45],
    sizePow: 4,
    hold: 0.4,
    add: 0.25,
    fadeIn: 0.02,
    bright: 1.01,
  }),
  f3 = {
    start(e, t) {
      let n = t.a,
        r = t.dur - t.t + 0.3;
      (K.copy(n.p[1]),
        t.keep(e.glow.put(u3, K.x, K.y, K.z, 0, 0, 0, 1, 0, 0, -1, r), e.glow),
        t.keep(e.glow.put(l3, K.x, K.y, K.z, 0, 0, 0, 1, 0, 0, -1, r), e.glow),
        e.skins.on(n.view, f3, Cs.holy, { rank: 3, gain: 0.55, rate: 8 }),
        t.own(
          e.strips
            .shape()
            .hoop(I(F.tail, `holy`, { alpha: 0.9, add: 0.4 }), n.root, 0.85 * n.k, 0.05, {
              arms: 4,
              speed: 1.6,
            }),
        ),
        t.again ||
          (e.floor(n.root, K),
          B.wave(e, K, 0.3, 2.6, `holy`, { w: 0.4, life: 0.4, warp: 0.3 }),
          e.glow.burst(N.feather, 7, n.p[1], {}),
          e.flash(n.p[1], M.holy, 18, 6, 0.4),
          e.feel(K, 0.2, t.src?.id, n.id)));
    },
    tick(e, t) {
      let n = t.a,
        r = e.glow,
        i = y2(t.t / 0.28),
        a = Math.min(1, (t.dur - t.t) / 0.35);
      ((t.f[0] = Math.max(0, t.f[0] - 0.06)),
        q.copy(n.p[1]),
        (q.y += 0.42 * n.k),
        d2
          .copy(q)
          .sub(e.cam)
          .setLength(0.6 * n.k)
          .add(q),
        (d2.y += (1 - Math.min(1, i)) * 1.6 + 0.04 * Math.sin(t.t * 2.6)));
      let o = 1.38 * n.k * (0.55 + 0.45 * i) * (1 + 0.1 * t.f[0]);
      (r.move(t.kept[0].o, t.kept[0].born, d2.x, d2.y, d2.z, o * 1.3),
        r.tone(t.kept[0].o, t.kept[0].born, 0.3 * a, 0.8 * a),
        r.move(t.kept[1].o, t.kept[1].born, d2.x, d2.y, d2.z, o, 0.05 * Math.sin(t.t * 1.9)),
        r.tone(t.kept[1].o, t.kept[1].born, (0.62 + 0.7 * t.f[0]) * a, 0.8 * a));
      let s = t.shapes[0];
      s && (s.c.copy(n.root), (s.c.y += 0.07), s.turn(0, 1, 0));
    },
    ward(e, t, n) {
      let r = t.a;
      ((t.f[0] = 1),
        n ? df(r.p[1], n.p[1], K) : K.copy(r.dir),
        q.copy(r.p[1]).addScaledVector(K, 0.95 * r.k),
        (q.y += 0.1));
      let i = z(e, q, 0, 0.25, u2);
      (e.glow.put(d3, i.x, i.y, i.z, K.x * 1.3, 0, K.z * 1.3, 0.62 * r.k, 0, 0, -1, 0.42),
        e.glow.burst(N.shock, 1, i, { ramp: w.holy, k: 0.7 }),
        e.glow.burst(N.spark, 11, q, { dir: K, ramp: w.holy }),
        e.warps.put(q.x, q.y, q.z, 0.2, 1.5, 0.25, 0.45));
    },
    end(e, t) {
      (e.skins.off(t.a.view, f3, 6),
        d2.fromArray(e.glow.pool.f, t.kept[1].o),
        e.glow.burst(N.glint, 14, d2, { k: 1.4, r: 2 }),
        e.glow.burst(N.feather, 6, d2, {}));
    },
  },
  p3 = {
    release(e, t, n) {
      (B.impact(e, t.p[5], `holy`, 0.5, { sparks: 0, light: 10 }),
        n &&
          n !== t &&
          (K.copy(t.p[5]),
          e.strips
            .shape()
            .cork(I(F.tail, `holy`, { alpha: 0.9 }), 0.32, K, n.p[1], 0.08, 0.2, 1.6, 0.1, {
              len: 0.5,
            })));
    },
  },
  m3 = 8,
  h3 = A({
    tile: k.flame,
    ramp: `holy`,
    mode: 3,
    life: [1, 1],
    s0: [0.1, 0.1],
    stretch: 0.5,
    add: 0.35,
    hold: 0.95,
    wob: 0.16,
    cool: 0.1,
    fadeIn: 0.03,
    rot: 0,
  }),
  g3 = A({
    tile: k.halo,
    ramp: `holy`,
    life: [1, 1],
    s0: [0.3, 0.3],
    soft: !0,
    add: 0.9,
    bright: 0.45,
    hold: 0.95,
  }),
  _3 = ca({
    quad: 1,
    ramp: `holy`,
    bright: 0.32,
    life: 5,
    grow: 0.3,
    fade: 0.5,
    spin: 0.1,
    base: 0.42,
    color: 1838339,
  }),
  v3 = pm(P.smoke, { color: 9076854, s0: [0.05, 0.08], s1: [0.16, 0.24], life: [0.5, 0.8], alpha: 0.5 }),
  y3 = I(F.beam, `holy`, { alpha: 0.34, bright: 0.36 }),
  b3 = {
    start(e, t) {
      let n = t.a;
      (e.floor(n.root, K),
        t.v[0].copy(K),
        t.keep(e.circles.put(_3, K.x, K.y, K.z, 1.55, { life: t.dur - t.t + 0.3 }), e.circles),
        t.dur - t.t);
      for (let n = 0; n < m3; n++) {
        let r = (n / m3) * 6.283 + 0.39,
          i = Math.max(0.01, (t.dur * (n + 1)) / m3 - t.t),
          a = K.x + Math.sin(r) * 1.2,
          o = K.z + Math.cos(r) * 1.2,
          s = e.gy(a, o);
        (t.keep(e.glow.put(h3, a, s + 0.24, o, 0, 0, 0, 1.5, 0, n * 0.02, -1, i), e.glow),
          t.keep(e.glow.put(g3, a, s + 0.24, o, 0, 0, 0, 1, 0, n * 0.02, -1, i), e.glow));
      }
      ((t.acc[0] = 0.9),
        (t.light = e.light({
          color: M.holy,
          intensity: 6,
          radius: 4,
          position: q.copy(K).setY(K.y + 1.6),
        })),
        t.again ||
          (q.set(K.x, K.y + 8, K.z),
          e.strips.shape().beam(F.beam, 0.6, q, K, 0.35, { w1: 0.7, open: 0.12 }),
          B.wave(e, K, 2.4, 1.2, `holy`, { w: 0.35, life: 0.35, warp: 0.2 }),
          e.feel(K, 0.3, t.src?.id, n.id, { punch: 1.6 })));
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.v[0],
        a = Math.min(m3, Math.floor((t.t / t.dur) * m3 + 1e-4));
      for (; t.f[0] < a;) {
        let n = (t.f[0] / m3) * 6.283 + 0.39;
        (K.set(i.x + Math.sin(n) * 1.2, i.y + 0.3, i.z + Math.cos(n) * 1.2),
          e.puffs.burst(v3, 2, K, {}),
          t.f[0]++);
      }
      for (let r = t.every(0, n, 1.5); r > 0; r--)
        (d2.subVectors(i, e.cam).setY(0).setLength(0.35),
          q.set(i.x + d2.x, i.y + 6, i.z + d2.z),
          e.strips.shape().beam(y3, 1.5, q, u2.copy(i).add(d2), 0.34, { w1: 0.7, open: 0.3 }));
      for (let i = t.every(1, n, 6); i > 0; i--) e.glow.burst(N.glint, 1, r.p[2], { k: 0.9, r: 1.4 });
    },
    end(e, t, n) {
      n !== `expired` &&
        n !== `slutt` &&
        B.impact(e, z(e, t.a, 1, 0.5, K), `holy`, 0.6, { sparks: 8, light: 10 });
      for (let n = t.f[0]; n < m3; n++) {
        let r = (n / m3) * 6.283 + 0.39,
          i = t.v[0];
        (K.set(i.x + Math.sin(r) * 1.2, i.y + 0.3, i.z + Math.cos(r) * 1.2),
          e.puffs.burst(v3, 2, K, {}));
      }
    },
  },
  x3 = {
    cast: Ep.holy,
    release(e, t) {
      (yp(t, K), B.impact(e, K, `holy`, 0.55, { sparks: 4, light: 12 }));
    },
  },
  S3 = A({
    tile: k.glint8,
    ramp: `storm`,
    life: [0.09, 0.13],
    s0: [0.2, 0.27],
    s1: [0.22, 0.3],
    add: 0.6,
    hold: 0.4,
    cool: 0.1,
  }),
  C3 = j(N.halo, { ramp: `storm`, life: [0.14, 0.18], s0: [0.34, 0.4], s1: [0.36, 0.42], bright: 0.4 }),
  w3 = ca({
    quad: 2,
    ramp: `storm`,
    bright: 0.6,
    life: 16,
    grow: 0.25,
    fade: 0.3,
    spin: 0.9,
    base: 0.15,
    color: 268316,
  }),
  T3 = (e, t, n) => {
    let r = e.a,
      i = e.t * (e.f[0] >= 3 ? 3.4 : 1.9) + (t / 3) * 6.283,
      a = 0.72 * r.k;
    return n.set(
      r.root.x + Math.sin(i) * a,
      r.root.y + r.h * 0.6 + 0.1 * Math.sin(e.t * 2.7 + t * 2.1),
      r.root.z + Math.cos(i) * a,
    );
  },
  E3 = {
    start(e, t) {
      ((t.f[0] = t.stacks ?? 1),
        t.again || (T3(t, 0, K), e.glow.burst(N.star, 1, K, { ramp: w.storm, k: 0.6 })));
    },
    stack(e, t, n) {
      if (
        ((t.f[0] = n),
        T3(t, n - 1, K),
        e.glow.burst(N.star, 1, K, { ramp: w.storm, k: 0.8 }),
        e.glow.burst(N.spark, 6, K, { dir: p2, ramp: w.storm }),
        n < 3)
      )
        return;
      let r = t.a;
      (e.floor(r.root, q),
        t.keep(e.circles.put(w3, q.x, q.y, q.z, 1.15 * r.k, { life: t.dur }), e.circles),
        B.wave(e, q, 0.3, 2.2, `storm`, { w: 0.35, life: 0.35, warp: 0.25, bright: 0.5 }),
        e.skins.on(r.view, E3, Cs.storm, { rank: 1, gain: 0.55, rate: 8 }),
        e.flash(r.p[1], M.storm, 16, 5, 0.3));
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.f[0];
      i >= 3 &&
        t.n &&
        (e.floor(r.root, u2), e.circles.move(t.kept[0].o, t.kept[0].born, u2.x, u2.y, u2.z));
      for (let r = 0; r < i; r++) {
        T3(t, r, K);
        for (let a = t.every(r, n, 26); a > 0; a--) e.glow.burst(S3, 1, K, { k: i >= 3 ? 1.25 : 1 });
        for (let i = t.every(3 + r, n, 9); i > 0; i--) e.glow.burst(C3, 1, K, {});
      }
      if (i >= 3)
        for (let r = t.every(6, n, 9); r > 0; r--) {
          let n = (T() * 3) | 0;
          B.bolt(e, T3(t, n, K), T3(t, (n + 1) % 3, q), {
            w: 0.06,
            life: 0.12,
            forks: 1,
            jag: 0.22,
            thin: !0,
            grow: 0.01,
          });
        }
    },
    end(e, t) {
      let n = t.a;
      e.skins.off(n.view, E3, 9);
      for (let r = 0; r < t.f[0]; r++)
        (T3(t, r, K),
          e.charged === n.id && e.now - e.chargedAt < 0.3
            ? B.bolt(e, K, n.p[4], { w: 0.12, life: 0.2, forks: 2 })
            : e.glow.burst(N.spark, 4, K, { dir: p2, ramp: w.storm }));
    },
  },
  e6 = {
    release(e, t) {
      ((e.charged = t.id),
        (e.chargedAt = e.now),
        yp(t, K),
        B.payoff(e, t, `storm`, 0.75, { src: t.id, dst: t.id }));
      for (let t = 0; t < 3; t++)
        B.bolt(e, q.set(K.x + D(1.6), K.y + 9, K.z + D(1.6)), K, {
          w: 0.24,
          life: 0.34,
          forks: 5,
          delay: t * 0.04,
        });
    },
    hop(e, t, n) {
      if (!(e.now - e.chargedAt > 1.2)) {
        (K.copy(t.p[1]), q.copy(n.p[1]));
        for (let t of [0.7, -0.6])
          B.bolt(e, K, q, { w: 0.3, life: 0.5, forks: 7, jag: 0.12, arc: t, hz: 18 });
        (cg(e, n, 1.5),
          B.wave(e, e.floor(n.root, u2), 0.3, 3.2, `storm`, {
            w: 0.5,
            life: 0.4,
            warp: 0.5,
            bright: 0.6,
          }));
      }
    },
  },
  t6 = O(),
  n6 = (e, t, n) => {
    (B.payoff(e, n, `frost`, 1, { src: t.id }), e.floor(n.root, K));
    for (let t = 0; t < 14; t++) {
      let r = (t / 14) * 6.283 + D(0.15),
        i = t % 2,
        a = (i ? 0.55 : 0.95) * n.k;
      (t6.set(Math.cos(r), i ? 0.95 : 0.5, Math.sin(r)),
        e.crystals.put(
          K.x + Math.cos(r) * a,
          K.y,
          K.z + Math.sin(r) * a,
          t6.x,
          t6.y,
          t6.z,
          E(0.2, 0.32),
          (i ? E(1.5, 2.2) : E(0.9, 1.4)) * n.k,
          E(0.4, 0.6),
          { grow: 0.07, fade: 0.12 },
        ));
    }
    (v1(e, K, 34, 1.4, n.h),
      e.ground.put(L.frost, K.x, K.y, K.z, 3, { life: 3 }),
      e.puffs.burst(P.frost, 10, K, { k: 1.4 }),
      e.skins.flash(n.view, Cs.frost, 1.4, 0.5));
  },
  r6 = {
    start(e, t) {
      let n = t.src;
      (e.floor(n.root, K),
        t.trails.push(
          e.strips
            .trail()
            .start(I(F.tail, `holy`, { alpha: 0.9, add: 0.35 }), 0.22, { w: 0.55, taper: 1, sub: 3 }),
        ),
        (t.light = e.light({
          color: M.holy,
          intensity: 8,
          radius: 8,
          position: q.copy(K).setY(K.y + 3),
        })));
    },
    tick(e, t) {
      let n = t.src,
        r = t.f[0] || 0.14,
        i = Math.min(1, t.t / r),
        a = Math.max(0, t.t - r),
        o = Math.min(1, Math.max(0, a - 0.28) / 0.16);
      (K.copy(n.root),
        (K.y = e.gy(K.x, K.z) + 1.05 + (1 - i * i) * 6.5 + 0.12 * Math.exp(-a * 16) * Math.sin(a * 60)),
        d2.subVectors(e.cam, K).setY(0).normalize(),
        K.addScaledVector(d2, 0.55 * n.k),
        m2.setFromAxisAngle(p2, Math.atan2(d2.x, d2.z)),
        m2.multiply(h2.setFromEuler(g2.set(0, 0, Math.PI + 0.22 - 0.5 * (1 - i)))),
        e.hammers.draw(K, m2, 2.1 * (1 - o)),
        i < 1 ? t.trails[0]?.point(K.x, K.y, K.z) : t.trails[0]?.stop(),
        t.light.position.copy(K));
    },
    end(e, t) {
      e.glow.burst(N.glint, 12, K.copy(t.src.root).setY(t.src.root.y + 1.2), { k: 1.3, r: 2 });
    },
  },
  i6 = (e, t, n) => {
    (B.payoff(e, n, `holy`, 1, { src: t.id }),
      e.floor(n.root, K),
      e.ground.put(L.crackHot, K.x, K.y, K.z, 2.4, { life: 3 }),
      e.circles.put(L.holy, K.x, K.y, K.z, 2.6, { life: 1.1 }),
      e.debris.burst(12, K, { color: 0x9a6238, speed: [3, 6], up: [3, 6], r: 0.6 }),
      e.skins.flash(n.view, Cs.holy, 0.9, 0.45));
  },
  a6 = (e, t) => {
    (e.floor(t.root, K),
      B.sign(e, { p: [K.setY(K.y + t.h + 1.15)], k: t.k }, k.skull, `bone`, {
        size: 0.3,
        s: 0,
        life: 0.95,
        by: 0.02,
      }));
  },
  o6 = (e, t, n, r) => {
    (B.payoff(e, n, r, 1.15, { src: t.id }),
      e.floor(n.root, K),
      q.set(K.x, K.y + 9, K.z),
      d2.subVectors(K, e.cam).setY(0).setLength(0.9),
      e.strips
        .shape()
        .beam(I(F.beam, r, { alpha: 0.6, bright: 0.55 }), 0.6, q.add(d2), u2.copy(K).add(d2), 0.3, {
          w1: 0.8,
          open: 0.08,
        }),
      e.ground.put(L.crackHot, K.x, K.y, K.z, 2.6, { life: 3.4 }),
      e.debris.burst(14, K, { color: 9065008, speed: [3, 7], up: [3, 7], r: 0.6 }),
      e.after(0.12, a6, e, n),
      e.skins.flash(n.view, Cs.white, 1.3, 0.4));
  },
  s6 = {
    sprekk: C2,
    skjelvslag: T2,
    forheks: i4,
    jordskjold: d4,
    strupegrep: g4,
    oyestov: S4,
    dragepust: t3,
    isbarriere: {
      release(e, t) {
        (yp(t, K), B.impact(e, K, `frost`, 0.5, { sparks: 0, light: 10 }));
      },
    },
    vernendehand: p3,
    anger: x3,
  },
  c6 = {
    sprekk: S2,
    skjelvslag: {
      start(e, t) {
        B.stun(e, t, t.a, t.dur, `holy`);
      },
    },
    forheks: r4,
    jordskjold: u4,
    strupegrep: _4,
    oyestov: w4,
    dragepust: r3,
    isbarriere: c3,
    vernendehand: f3,
    anger: b3,
    ladning: E3,
  },
  l6 = e({ abilities: () => e5, auras: () => t5, plan: () => n5 }),
  J = O(),
  Y = O(),
  u6 = O(),
  d6 = O(),
  f6 = O(),
  p6 = O(),
  m6 = O(0, 1, 0),
  h6 = O(1, 0, 0),
  g6 = O(0, 0, 1);
O();
var _6 = new Tt(),
  v6 = new Tt(),
  y6 = new n(),
  b6 = (e) => Math.min(1, Math.max(0, e)),
  x6 = (e) => {
    let t = b6(e);
    return t * t * (3 - 2 * t);
  },
  S6 = (e) => {
    let t = Math.sin(e * 127.1 + 11.7) * 43758.5;
    return t - Math.floor(t);
  },
  C6 = (e) => {
    let t = b6(e) - 1;
    return 1 + 2.6 * t * t * t + 1.6 * t * t;
  },
  w6 = (e, t = _6) => t.setFromAxisAngle(m6, e),
  T6 = (e) => Math.atan2(e.x, e.z),
  E6 = ip.dot(`blod`),
  eb = 21,
  tb = I(F.steel, `steel`, { alpha: 0.8, bright: 1, add: 0.3 }),
  nb = I(F.tail, `wind`, { alpha: 0.55, add: 0.3 }),
  rb = {
    start(e, t) {
      t.trails.push(
        e.strips.trail().start(tb, 0.19, { sub: 5 }),
        e.strips.trail().start(nb, 0.3, { w: 0.16, taper: 1, sub: 2 }),
      );
    },
    tick(e, t) {
      let n = t.v[0];
      (w6(T6(t.v[1])).multiply(v6.setFromAxisAngle(h6, t.t * eb)),
        e.ting.oks.draw(n, _6, 1.3, 0, 0, 0, 0.3),
        Y.set(0, 0.12, 0.12).multiplyScalar(1.3).applyQuaternion(_6).add(n),
        u6.set(0, 0.42, 0.5).multiplyScalar(1.3).applyQuaternion(_6).add(n),
        t.trails[0]?.add(Y.x, Y.y, Y.z, u6.x, u6.y, u6.z),
        t.trails[1]?.point(n.x, n.y, n.z));
    },
    end(e, t, n) {
      if (n !== `treff`) return;
      let r = e.ting.play(1.9, ib);
      (r.v[0].copy(t.v[0]),
        r.v[1]
          .copy(t.v[1])
          .multiplyScalar(-1.6)
          .setY(3.4)
          .add(J.set(D(1), 0, D(1))),
        (r.f[0] = T6(t.v[1])),
        (r.f[1] = t.t * eb));
    },
  };
function ib(e, t, n) {
  let r = t.v[0];
  if (!t.f[2]) {
    ((t.v[1].y -= 20 * n), r.addScaledVector(t.v[1], n), (t.f[1] -= 15 * n));
    let i = e.gy(r.x, r.z) + 0.34;
    r.y < i &&
      t.v[1].y < 0 &&
      ((r.y = i),
      (t.f[2] = t.t),
      J.set(r.x, i - 0.32, r.z),
      B.dust(e, J, 4, 0.7),
      e.debris.burst(3, J, { color: 0x9a6238, size: [0.03, 0.08] }));
  }
  let i = b6((t.dur - t.t) / 0.3),
    a = t.f[2] ? Math.exp(-(t.t - t.f[2]) * 11) * Math.sin((t.t - t.f[2]) * 45) * 0.25 : 0;
  (w6(t.f[0]).multiply(v6.setFromAxisAngle(h6, t.f[2] ? 2.5 + a : t.f[1])),
    e.ting.oks.draw(J.set(r.x, r.y - (1 - i) * 0.5, r.z), _6, 1.3 * (0.6 + 0.4 * i), 0, 0, 0, 0.3));
}
var ab = j(N.drop, { v: [0.2, 0.7], vy: [0, 0.3], shape: `ring`, r: [0.05, 0.2], life: [0.35, 0.55] }),
  ob = pm(P.step, { alpha: 0.5 }),
  sb = {
    release(e, t) {
      e.glow.burst(N.glint, 5, t.p[6], { anchor: t.a(6), ramp: w.steel, k: 1.4, r: 0.3 });
    },
    fly: rb,
    hit(e, t, n) {
      let r = B.cut(e, n, 1.2, `steel`, 1.05);
      (ff(t.root, n.root, Y),
        (Y.y = 0.35),
        B.impact(e, r, `impact`, 0.7, { dir: Y, sparks: 12, star: N.shock, light: 13 }),
        e.glow.burst(N.drop, 9, r, { dir: Y }),
        e.feel(r, 0.45, t.id, n.id, { punch: 1.8 }));
    },
  },
  cb = {
    tick(e, t, n) {
      let r = t.a;
      for (let i = t.every(0, n, 7); i > 0; i--)
        (J.copy(r.p[0]), (J.y += 0.5 * r.k), e.glow.burst(ab, 1, J, { k: 0.9 }));
      if (r.speed > 1)
        for (let i = t.every(1, n, 9); i > 0; i--) e.puffs.burst(ob, 1, r.p[0], { k: 1.1 * r.k });
    },
  },
  lb = A({
    tile: k.slash,
    ramp: `blood`,
    life: [1, 1],
    s0: [1, 1],
    add: 0.05,
    hold: 0.96,
    fadeIn: 0.01,
    cool: 0,
    bright: 1.3,
  }),
  ub = j(N.drop, {
    shape: `cone`,
    cone: 0.28,
    v: [4, 8.5],
    vy: [0.8, 2.6],
    life: [0.4, 0.7],
    s0: [0.06, 0.11],
    s1: [0.04, 0.06],
    stretch: 0.16,
    hold: 0.88,
  }),
  db = ca({
    quad: 2,
    ramp: `blood`,
    bright: 0,
    base: 0.9,
    color: 3801861,
    life: 4,
    grow: 0.1,
    fade: 1.4,
  }),
  fb = {
    start(e, t) {
      let n = t.a.p[1];
      (t.keep(e.glow.put(lb, n.x, n.y, n.z, 0, 0, 0, 0.6, 0, 0, -1, t.dur), e.glow),
        (e.glow.pool.f[t.kept[0].o + 10] = 0.85),
        E6.aura.start(e, t));
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.kept[0],
        a = z(e, r, 1, 0.4 * r.k, J);
      ((t.f[2] = Math.max(0, t.f[2] - n * 3)),
        e.glow.move(
          i.o,
          i.born,
          a.x,
          a.y - 0.05,
          a.z,
          (0.27 + 0.13 * t.f[2] + 0.25 * Math.max(0, 1 - t.t * 4)) * r.k,
          0.85,
        ),
        e.glow.tone(i.o, i.born, 0.85 + t.f[2], b6((t.dur - t.t) / 0.4)),
        E6.aura.tick(e, t, n));
    },
    end(e, t) {
      e.skins.off(t.a.view, E6.aura, 5);
    },
  },
  pb = {
    trail: { look: F.blood, dur: 0.26 },
    hit(e, t, n) {
      let r = B.cut(e, n, 0.85, `blood`, 1.25, 1, N.slash);
      (ff(t.root, n.root, Y),
        B.impact(e, r, `blood`, 0.7, { sparks: 0, light: 12 }),
        f6.set(Y.z, 0, -Y.x),
        J.copy(n.p[1]).addScaledVector(Y, -0.5),
        p6.copy(m6).addScaledVector(f6, 0.75).normalize(),
        e.strips.shape().slash(F.blood, 0.34, J, p6, Y, 0.35, 1.05, -1.15, 1.25, { sweep: 0.3 }),
        u6.copy(Y).addScaledVector(f6, 0.8).normalize(),
        (u6.y = 0.25),
        e.glow.burst(ub, 26, r, { dir: u6 }),
        e.floor(n.root, d6));
      for (let t = 0; t < 4; t++) {
        let n = 0.5 + t * 0.55;
        e.ground.put(
          db,
          d6.x + u6.x * n,
          e.gy(d6.x + u6.x * n, d6.z + u6.z * n),
          d6.z + u6.z * n,
          0.55 - t * 0.09,
          { delay: 0.12 + t * 0.05 },
        );
      }
      e.feel(r, 0.45, t.id, n.id, { punch: 1.6 });
    },
    dot(e, t, n, r) {
      E6.dot(e, t, n, r);
      let i = e.dir.aura(n, `blodhogg`);
      (i && (i.f[2] = 1),
        z(e, n, 1, 0.35, J),
        u6.set(D(1), 0.4, D(1)),
        e.glow.burst(ub, 6, J, { dir: u6, k: 0.75 }));
    },
  },
  mb = A({
    tile: k.chevron,
    ramp: `holy`,
    bright: 0.42,
    life: [0.6, 0.75],
    s0: [0.36, 0.36],
    s1: [0.46, 0.46],
    vy: [1.1, 1.1],
    v: [0, 0],
    drag: 1.2,
    rot: 0,
    add: 0.15,
    hold: 0.5,
    fadeIn: 0.12,
    cool: 0.1,
  }),
  hb = I(F.ring, `holy`, { alpha: 1, add: 0.1, bright: 0.6, soft: 0.1, nu: 0.5 }),
  gb = I(F.tail, `holy`, { alpha: 0.85, add: 0.3, bright: 0.5 }),
  _b = 0.12,
  vb = 0.52,
  yb = (e, t, n) => (
    n
      .set(t.root.x - e.cam.x, 0, t.root.z - e.cam.z)
      .setLength(0.8)
      .add(t.root),
    (n.y = e.gy(n.x, n.z)),
    n
  );
function bb(e, t, n, r, i) {
  let a = Math.atan2(e.cam.x - t.x, e.cam.z - t.z);
  for (let o = 0; o < 2; o++)
    (w6(a + o * Math.PI).multiply(v6.setFromAxisAngle(g6, -n)),
      e.ting.seier.draw3(t, _6, 0.45 + 0.55 * Math.min(1, r), r, 1, i, 0, 0, 0.3));
}
function xb(e, t) {
  let n = t.a,
    r = (t.t - t.f[0]) / _b;
  if (r < 0 || n.hidden) return;
  yb(e, n, J);
  let i = 3.4 * (1 - r * r);
  (t.f[1] ||
    ((t.f[1] = 1),
    (Y.copy(J).y += 5.2),
    e.strips.shape().beam(gb, 0.15, Y, J, 0.12, { w1: 0.5, open: 0.5 })),
    (J.y += i),
    bb(e, J, 0, 1, 0));
}
function Sb(e, t) {
  let n = t.v[0],
    r = C6(t.t / 0.15),
    i = x6((t.t - 0.4) / 0.18);
  ((t.f[1] += (e.screens(Y.copy(n).setY(n.y + 1.3), 1.2, 1.2, t.a) - t.f[1]) * 0.3),
    bb(e, n, vb * r * (1 - i), (1 - 0.45 * t.f[1]) * (1 - i), 0.35 * Math.max(0, 1 - t.t / 0.2)));
}
var Cb = {
  swing(e, t, n, r, i) {
    if (n) {
      let t = e.ting.play(Math.max(_b, i), xb, n);
      t.f[0] = Math.max(0, i - _b);
    }
  },
  hit(e, t, n) {
    t.vunnet = n;
    let r = yb(e, n, e.ting.play(0.6, Sb, n).v[0]);
    (B.dust(e, r, 7, 0.9, { ring: !0 }),
      e.ground.put(L.crack, r.x, r.y, r.z, 1.6, { life: 2.4 }),
      e.debris.burst(8, r, { color: 0x9a6238, speed: [1.5, 4], up: [2.5, 5], r: 0.4 }),
      (J.copy(r).y += 0.9),
      e.glow.burst(N.shock, 1, J, { k: 1.1 }),
      e.glow.burst(N.glint, 12, J, { ramp: w.holy, k: 1.3, r: 0.7 }),
      e.flash(J, M.holy, 9, 5, 0.3),
      e.feel(n.p[1], 0.6, t.id, n.id, { punch: 2.6 }));
  },
  heal(e, t, n) {
    let r = t.vunnet;
    ((t.vunnet = null), r && r !== n ? e.after(0.3, wb, e, n, r) : Eb(e, n));
  },
};
function wb(e, t, n) {
  let r = e.ting.play(0.5, Tb, t);
  (yb(e, n, r.v[0]),
    df(n.p[1], t.p[1], Y),
    f6.set(n.root.z - e.cam.z, 0, e.cam.x - n.root.x).normalize(),
    Y.x * f6.x + Y.z * f6.z < -0.3 && f6.negate(),
    r.v[1].copy(f6),
    (r.v[0].addScaledVector(f6, 0.85).y += 1.75));
  let i = Math.abs(fp(e, n, Y.x, Y.z));
  ((r.f[1] = 0.85 * i),
    (r.f[2] = 0.15 + 0.15 * (1 - i)),
    (r.f[3] = -0.35 + 0.6 * i),
    (r.s = e.strips.trail().start(hb, 0.36, { w: 0.3, taper: 0.9, sub: 3, dim: 0.25 })));
}
function Tb(e, t) {
  let n = b6(t.t / 0.28),
    r = 4 * n * (1 - n);
  n < 1
    ? ((Y.copy(t.a.p[1]).addScaledVector(t.v[1], t.f[3]).y -= 0.15),
      J.lerpVectors(t.v[0], Y, n).addScaledVector(t.v[1], t.f[1] * r),
      (J.y += t.f[2] * r),
      t.s.point(J.x, J.y, J.z))
    : t.f[0] || ((t.f[0] = 1), t.s.stop(), Eb(e, t.a));
}
function Eb(e, t) {
  e.skins.flash(t.view, Cs.holy, 1.2, 0.6);
  let n = e.glow.put(mb, 0, -0.1, 0, 0, 1.1, 0, 0.95 * t.k, t.a(3), 0);
  ((e.glow.pool.f[n + 10] = Math.PI),
    e.glow.burst(N.glint, 12, t.p[1], { anchor: t.a(1), ramp: w.holy, k: 1.2 }));
}
var e8 = [
    [1.9, 8, 0.6],
    [3.5, 12, 0.72],
    [5.2, 16, 0.62],
  ],
  t8 = pm(P.dustRing, {
    v: [6, 9],
    drag: 2.2,
    s0: [0.35, 0.55],
    s1: [0.9, 1.35],
    life: [0.6, 1],
    alpha: 0.62,
  }),
  n8 = {
    act: {
      dur: 1.6,
      start(e, t) {
        e.glow.burst(N.mote, 10, t.a.p[0], { anchor: t.a.a(0), ramp: w.dust, k: 1.3 });
      },
      tick(e, t) {
        let n = t.t - 0.2;
        if (n < 0) return;
        let r = t.a,
          i = t.v[0];
        t.f[0] ||
          ((t.f[0] = 1),
          e.floor(r.root, i),
          B.wave(e, i, 0.5, 6.2, `dust`, { w: 1.1, life: 0.5, warp: 0.7, alpha: 0.95 }),
          B.wave(e, i, 0.4, 6, `dust`, { h: 0.7, life: 0.45, warp: 0, alpha: 0.45, wave: 0.5 }),
          e.puffs.burst(t8, 16, i, {}),
          B.dust(e, i, 10, 1.1, { ring: !0 }),
          e.ground.put(L.crack, i.x, i.y, i.z, 6.1, { life: 4.2 }),
          e.ground.put(L.crack, i.x, i.y, i.z, 2.6, { life: 3.4 }),
          e.debris.burst(14, i, { color: 0x9a6238, speed: [2, 6], up: [3, 6], r: 0.8 }),
          e.feel(i, 0.9, r.id, r.id, { punch: 3.6, dur: 0.5 }),
          e.flash(i, M.impact, 12, 7, 0.25));
        for (let r = 0; r < 3; r++) {
          let [a, o, s] = e8[r],
            c = n - r * 0.075;
          if (c < 0) break;
          if (t.f[1] <= r) {
            t.f[1] = r + 1;
            for (let t = 0; t < o; t += 2) {
              let n = ((t + 0.5) / o) * 6.283;
              (J.set(i.x + Math.cos(n) * a, 0, i.z + Math.sin(n) * a),
                (J.y = e.gy(J.x, J.z)),
                e.puffs.burst(P.dust, 1, J, { k: 1.2 }),
                t % 4 == 0 && e.debris.burst(2, J, { color: 0x9a5a2c, up: [2.5, 5], speed: [0.5, 2] }));
            }
          }
          let l = C6(c / 0.12),
            u = x6((c - 0.42) / 0.45);
          if (!(u >= 1))
            for (let t = 0; t < o; t++) {
              let n = r * 31 + t,
                d = ((t + (S6(n) - 0.5) * 0.7) / o) * 6.283,
                f = a + (S6(n + 5) - 0.5) * 0.5,
                p = s * (0.7 + 0.55 * S6(n + 9));
              (J.set(i.x + Math.cos(d) * f, 0, i.z + Math.sin(d) * f),
                (J.y = e.gy(J.x, J.z) + p * (0.3 * l - 0.5 * (1 - l) - u)),
                y6.set(-0.75 + 0.3 * S6(n + 2), Math.PI / 2 - d, (S6(n + 3) - 0.5) * 0.7, `YXZ`),
                _6.setFromEuler(y6),
                e.slabs.draw(
                  J,
                  _6,
                  p * 1.25,
                  p * 1.1,
                  p * 1.5,
                  0.12 * Math.max(0, 1 - c / 0.4),
                  0,
                  0,
                  S6(n) * 3,
                ));
            }
        }
      },
    },
    hit(e, t, n) {
      (e.floor(n.root, J),
        B.dust(e, J, 5, 0.9),
        e.debris.burst(4, J, { color: 0x9a5a2c, up: [2, 4.5], speed: [0.5, 2] }),
        B.impact(e, z(e, n, 0, 0.5, Y).setY(J.y + 0.4), `dust`, 0.55, {
          sparks: 4,
          star: N.shock,
          light: 0,
        }),
        e.feel(Y, 0.4, t.id, n.id));
    },
  },
  r8 = ca({
    quad: 0,
    ramp: `ember`,
    bright: 0,
    base: 0.7,
    color: 3808268,
    life: 1.1,
    grow: 0.06,
    fade: 0.5,
  }),
  i8 = {
    tick(e, t, n) {
      let r = t.a;
      r.speed > 0.6 &&
        ((t.f[0] += r.moved),
        t.f[0] > 1.1 &&
          ((t.f[0] = 0),
          e.floor(r.root, J),
          e.ground.put(r8, J.x, J.y, J.z, 0.62 * r.k),
          B.dust(e, J, 3, 0.75),
          e.debris.burst(2, J, {
            color: 0x9a6238,
            size: [0.03, 0.08],
            up: [1, 2.4],
            speed: [0.3, 1.2],
          })));
    },
  },
  a8 = ca({
    quad: 0,
    ramp: `rage`,
    bright: 0.6,
    base: 0.5,
    color: 2755076,
    life: 1,
    grow: 0.7,
    fade: 0.12,
    pulse: 0.5,
  }),
  o8 = I(F.rage, `rage`, { alpha: 0.9 }),
  s8 = I(F.tail, `dust`, { alpha: 0.75, add: 0.05 }),
  c8 = I(F.tail, `dust`, { alpha: 0.3, add: 0 }),
  l8 = j(N.dash, {
    ramp: `rage`,
    shape: `cone`,
    cone: 0.12,
    v: [5, 9],
    life: [0.14, 0.24],
    s0: [0.35, 0.6],
    s1: [0.2, 0.3],
  }),
  u8 = {
    start(e, t) {
      let n = t.a,
        r = t.ev;
      (e.floor(n.root, J),
        B.dust(e, J, 14, 1.25, { ring: !0 }),
        e.puffs.burst(P.dust, 6, J, { k: 1.3 }),
        B.wave(e, J, 0.3, 3, `dust`, { w: 0.6, life: 0.34, warp: 0.5 }),
        e.ground.put(L.crack, J.x, J.y, J.z, 1.9),
        e.debris.burst(10, J, { color: 0x9a6238, up: [3, 6] }),
        t.trails.push(
          e.strips.trail().start(o8, 0.3, { sub: 4 }),
          e.strips
            .trail()
            .start(yr.on ? c8 : s8, yr.on ? 0.26 : 0.42, { w: yr.on ? 0.24 : 0.4, taper: 1, sub: 2 }),
        ),
        r.to &&
          (t.v[0].set(r.to.x, e.gy(r.to.x, r.to.z), r.to.z),
          t.keep(e.ground.put(a8, t.v[0].x, t.v[0].y, t.v[0].z, 1.9, { life: t.dur + 0.1 }), e.ground),
          t.own(
            e.strips
              .shape()
              .hoop(I(F.ring, `rage`), J.copy(t.v[0]).setY(t.v[0].y + 0.08), 2.1, 0.16, {
                arms: 3,
                speed: 3,
                arc: 0.75,
              }),
          )),
        e.feel(n.root, 0.45, n.id, n.id, { punch: 1.6 }));
    },
    tick(e, t, n) {
      let r = t.a;
      if (
        (t.trails[0]?.add(r.wb.r.x, r.wb.r.y, r.wb.r.z, r.wt.r.x, r.wt.r.y, r.wt.r.z),
        J.lerpVectors(r.p[0], r.p[1], 0.4),
        t.trails[1]?.point(J.x, J.y, J.z),
        t.shapes[0] && (t.shapes[0].r0 = 2.1 - 1.2 * b6(t.t / t.dur)),
        t.t > t.dur * 0.55)
      ) {
        Y.copy(r.vel).normalize().multiplyScalar(-1);
        for (let i = t.every(0, n, 45); i > 0; i--)
          (u6.copy(r.p[1]),
            (u6.x += D(0.6)),
            (u6.y += D(0.9)),
            (u6.z += D(0.6)),
            e.glow.burst(l8, 1, u6, { dir: Y }));
      }
    },
    end(e, t) {
      let n = t.a;
      (e.fresh(n),
        e.floor(n.root, J),
        B.wave(e, J, 0.5, 4.6, `dust`, { w: 1, life: 0.45, warp: 0.8, alpha: 0.95 }),
        B.wave(e, J, 0.4, 3.2, `rage`, { w: 0.45, life: 0.34, warp: 0, delay: 0.03 }),
        B.dust(e, J, 16, 1.4, { ring: !0 }),
        e.puffs.burst(t8, 10, J, { k: 0.85 }),
        e.ground.put(L.crackHot, J.x, J.y, J.z, 3.1, { life: 3.6, bright: 0.9 }));
      for (let t = 0; t < 9; t++) {
        let n = (t / 9) * 6.283 + D(0.2);
        (Y.set(J.x + Math.cos(n) * 1.5, J.y + 0.1, J.z + Math.sin(n) * 1.5),
          u6.set(Math.cos(n), 0, Math.sin(n)),
          e.debris.burst(2, Y, {
            color: 9065008,
            dir: u6,
            spread: 0.3,
            size: [0.1, 0.24],
            speed: [2.5, 5],
            up: [2.5, 5.5],
          }));
      }
      (e.ting.play(1.1, d8).v[0].copy(J),
        e.flash(Y.copy(J).setY(J.y + 1), M.rage, 18, 7, 0.3),
        e.feel(J, 0.95, n.id, n.id, { punch: 4, dur: 0.48 }));
    },
  };
function d8(e, t) {
  let n = t.t,
    r = C6(n / 0.1),
    i = x6((n - 0.55) / 0.5),
    a = t.v[0];
  for (let t = 0; t < 9; t++) {
    let o = ((t + (S6(t + 70) - 0.5) * 0.5) / 9) * 6.283,
      s = 0.72 * (0.75 + 0.5 * S6(t + 20)),
      c = 1.55 + 0.35 * S6(t + 4);
    (J.set(a.x + Math.cos(o) * c, 0, a.z + Math.sin(o) * c),
      (J.y = e.gy(J.x, J.z) + s * (0.34 * r - 0.5 * (1 - r) - i)),
      y6.set(-0.55, Math.PI / 2 - o, (S6(t + 8) - 0.5) * 0.6, `YXZ`),
      _6.setFromEuler(y6),
      e.slabs.draw(J, _6, s * 1.2, s * 1.25, s * 1.5, 0.4 * Math.max(0, 1 - n / 0.6), 0, 0, S6(t) * 3));
  }
}
var f8 = I(F.tail, `steel`, { alpha: 0.9, add: 0.35 }),
  p8 = I(F.ring, `steel`, { alpha: 0.75 }),
  m8 = {
    start(e, t) {
      (e.floor(t.a.root, J),
        B.dust(e, J, 9, 1, { ring: !0 }),
        B.wave(e, J, 0.3, 2, `steel`, { w: 0.45, life: 0.32, warp: 0.25 }));
      for (let n = 0; n < 2; n++)
        t.trails.push(e.strips.trail().start(f8, 0.26, { w: 0.18, taper: 1, sub: 2 }));
    },
    tick(e, t, n) {
      let r = t.a,
        i = C6(t.t / 0.12);
      (J.copy(r.p[1]).addScaledVector(r.dir, 0.85 * r.k),
        e.ting.skjold.draw(J, w6(r.yaw), 1.5 * r.k * i),
        u6.set(r.dir.z, 0, -r.dir.x),
        t.trails.forEach((e, t) => {
          (Y.copy(J).addScaledVector(u6, (t ? -1 : 1) * 0.66 * r.k), e.point(Y.x, Y.y, Y.z));
        }));
      for (let i = t.every(1, n, 30); i > 0; i--)
        e.puffs.burst(P.dust, 1, e.floor(r.root, u6), { k: 0.8 });
    },
    end(e, t) {
      let n = t.a;
      (e.fresh(n), e.floor(n.root, J), B.dust(e, J, 7, 0.9, { ring: !0 }));
    },
  },
  h8 = {
    start(e, t) {
      let n = t.a;
      (t.own(e.strips.shape().hoop(p8, n.p[0], 1.02 * n.k, 0.13, { arms: 2, speed: 2.1, arc: 0.7 })),
        t.again ||
          (e.skins.flash(n.view, Cs.white, 1, 0.4),
          e.floor(n.root, J),
          B.wave(e, J, 0.3, 1.8, `steel`, { w: 0.35, life: 0.35, warp: 0.2 }),
          e.glow.burst(N.spark, 12, n.p[1], { dir: m6, ramp: w.steel })));
    },
    tick(e, t) {
      let n = t.a,
        r = t.again ? 1 : C6(t.t / 0.25),
        i = b6((t.dur - t.t) / 0.25),
        a = t.shapes[0];
      a && (a.c.copy(n.p[0]), (a.c.y += 0.1), (a.k = 1));
      for (let a = 0; a < 2; a++) {
        let o = t.t * 2.1 + a * Math.PI,
          s = 0.98 * Math.max(0.8, n.k) + (1 - r) * 0.9;
        (J.set(
          n.root.x + Math.cos(o) * s,
          n.p[0].y + n.h * 0.5 + Math.sin(t.t * 3 + a * 3) * 0.05,
          n.root.z + Math.sin(o) * s,
        ),
          w6(Math.PI / 2 - o),
          e.ting.skjold.draw(J, _6, 0.92 * Math.max(0.8, n.k) * r * i, 0, 0.12, w.steel, a * 0.4));
      }
    },
    end(e, t, n) {
      if (n === `broken`) return;
      let r = t.a;
      e.glow.burst(N.spark, 8, r.p[1], { dir: m6, ramp: w.steel, k: 0.8 });
    },
  },
  g8 = {
    charge: m8,
    intercept(e, t, n, r) {
      if (n) {
        let i = r ?? t;
        (df(n.p[1], i.p[1], f6), (f6.y *= 0.3), J.copy(n.p[1]).addScaledVector(f6, 0.85));
        let a = e.ting.play(0.5, _8);
        (a.v[0].copy(J),
          a.v[1].copy(f6),
          (a.f[0] = 1.5 * Math.max(0.85, n.k)),
          B.impact(e, Y.copy(J).addScaledVector(f6, 0.2), `steel`, 1.05, {
            dir: f6,
            sparks: 22,
            star: N.shock,
            light: 18,
          }));
        for (let n = 0; n < 2; n++)
          e.strips.shape().cork(f8, 0.3, J, t.p[1], 0.2, 0.1, 1.2, 0.12, { phase: n * 3.14, len: 0.6 });
        e.warps.put(J.x, J.y, J.z, 0.2, 1.7, 0.28, 0.5);
      }
      (e.skins.flash(t.view, Cs.rage, 1.2, 0.35),
        e.glow.burst(N.ringUp, 1, z(e, t, 1, 0.5, Y), { ramp: w.rage, k: 1 }),
        e.feel(t.p[1], 0.5, r?.id, t.id, { punch: 2 }));
    },
  };
function _8(e, t) {
  let n = t.t / t.dur,
    r = 1 + 0.35 * Math.exp(-t.t * 14);
  (J.copy(t.v[0]).addScaledVector(t.v[1], -0.25 * Math.exp(-t.t * 9)),
    e.ting.skjold.draw(
      J,
      w6(T6(t.v[1])),
      t.f[0] * r * (1 - x6((n - 0.6) / 0.4)),
      0,
      0.8 * Math.exp(-t.t * 7),
      w.steel,
    ));
}
var v8 = (e) => e - Math.PI * Math.round(e / Math.PI),
  y8 = (e, t) => Math.atan2(e.cam.x - t.x, e.cam.z - t.z);
function b8(e, t, n, r, i) {
  let a = v8(y8(e, n.root) - n.yaw - t.f[7]),
    o = Math.max(-i, Math.min(i, Math.abs(a) > 0.75 ? t.f[7] + a - Math.sign(a) * 0.75 : t.f[7] * 0.9));
  return ((t.f[7] += (o - t.f[7]) * (t.t < 0.05 ? 1 : 1 - Math.exp(-r * 9))), t.f[7]);
}
var x8 = [0, -0.62, 0.62],
  S8 = (e, t, n, r, i) => {
    let a = e.yaw + x8[t];
    return i.set(
      e.root.x + Math.sin(a) * n,
      e.p[0].y + e.h * (t ? 0.5 : 0.54) + Math.sin(r * 2.6 + t * 2) * 0.035,
      e.root.z + Math.cos(a) * n,
    );
  },
  C8 = {
    start(e, t) {
      let n = t.a;
      t.again ||
        (e.floor(n.root, J),
        B.wave(e, J, 0.3, 2.2, `steel`, { w: 0.4, life: 0.34, warp: 0.3 }),
        e.skins.flash(n.view, Cs.white, 0.8, 0.35),
        e.flash(n.p[1], M.steel, 10, 4, 0.25));
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.dur - t.t,
        a = b8(e, t, r, n, 0.55);
      (S8(r, 0, 1.12 * r.k, t.t, Y),
        (t.f[5] += (e.screens(Y, 0.4 * r.k, 0.75 * r.k, r) - t.f[5]) * Math.min(1, n * 9)));
      for (let o = 0; o < 3; o++) {
        let s = t.again ? 9 : t.t - o * 0.05,
          c = C6(s / 0.18),
          l = b6(i / 0.18),
          u = 1.12 * r.k * (0.4 + 0.6 * c);
        s <= 0 ||
          (S8(r, o, u, t.t, J),
          o || (J.y -= 0.3 * r.h * t.f[5]),
          w6(r.yaw + x8[o] * 0.75 + a + (1 - c) * 2.4),
          e.ting.speil.draw(
            J,
            _6,
            (o ? 0.98 : 1.38 - 0.55 * t.f[5]) * r.k * c * l,
            0,
            0.1 + 0.5 * Math.max(0, 1 - s * 4),
            w.steel,
            o * 0.31,
          ),
          !t.again &&
            s - n < 0.14 &&
            s >= 0.14 &&
            (e.glow.burst(N.sun, 1, z(e, J, 0, 0.2, Y), { ramp: w.steel, k: o ? 0.5 : 0.8 }),
            e.glow.burst(N.spark, 5, J, { dir: m6, ramp: w.steel, k: 0.8 })));
      }
      for (let i = t.every(0, n, 5); i > 0; i--)
        (S8(r, (T() * 3) | 0, 1.12 * r.k, t.t, J),
          (J.y += D(0.5)),
          e.glow.burst(N.glint, 1, J, { ramp: w.steel, k: 1.3, r: 0.25 }));
    },
    end(e, t, n) {
      let r = t.a;
      if (n !== `broken`)
        for (let n = 0; n < 3; n++)
          (S8(r, n, 1.12 * r.k, t.t, J), e.glow.burst(N.glint, 5, J, { ramp: w.steel, k: 1.2, r: 0.3 }));
    },
  },
  w8 = A({
    tile: k.swirl5,
    ramp: `arcane`,
    mode: 4,
    life: [0.34, 0.34],
    s0: [0.95, 0.95],
    s1: [0.35, 0.35],
    sizePow: 2,
    spin: 16,
    add: 0.35,
    hold: 0.8,
    cool: 0,
  }),
  T8 = j(N.shard, {
    ramp: `steel`,
    v: [2, 6],
    vy: [1, 3],
    s0: [0.12, 0.26],
    s1: [0.1, 0.2],
    life: [0.6, 1],
  }),
  E8 = {
    mirror(e, t, n, r) {
      let i = sf[r.school] ?? `arcane`,
        a = w[i],
        o = n ? ff(t.root, n.root, f6) : f6.copy(t.dir),
        s = J.copy(t.p[1]).addScaledVector(o, 1.12 * t.k),
        c = e.ting.play(0.62, ex, n);
      (c.v[0].copy(s),
        c.v[1].copy(o),
        (c.f[0] = 1.65 * t.k),
        (c.f[1] = a),
        (c.f[2] = 0),
        (c.s = t),
        (c.ramp = i));
      {
        let t = v8(y8(e, s) - T6(o));
        c.f[3] = Math.sign(t) * Math.min(0.55, Math.max(0, Math.abs(t) - 0.75));
      }
      (n && e.strips.shape().cork(I(F.tail, i), 0.2, n.p[1], s, 0.5, 0.15, 1.5, 0.12, { len: 0.7 }),
        e.glow.put(
          w8,
          s.x + o.x * 0.12,
          s.y,
          s.z + o.z * 0.12,
          o.x * 0.01,
          0,
          o.z * 0.01,
          1.1 * t.k,
          0,
          0,
          a,
        ),
        e.glow.burst(N.mote, 16, Y.copy(s).addScaledVector(o, 0.2), { ramp: a, k: 1.4 }),
        e.flash(s, M[i] ?? 0xffffff, 16, 5, 0.25),
        e.feel(s, 0.5, t.id, n?.id, { punch: 2 }));
    },
  };
function ex(e, t) {
  let n = t.t,
    r = t.v[0],
    i = t.v[1],
    a = 0.2;
  if (n >= a && !t.f[2]) {
    t.f[2] = 1;
    let n = t.s,
      a = t.a,
      o = t.f[1];
    if (
      (Y.copy(r).addScaledVector(i, 0.25),
      e.glow.burst(N.shock, 1, Y, { ramp: o, k: 1.35 }),
      e.glow.burst(N.dash, 18, Y, { ramp: o, k: 1.3 }),
      e.warps.put(r.x, r.y, r.z, 0.2, 2.4, 0.3, 0.7),
      B.wave(e, Y, 0.3, 1.7, t.ramp, { w: 0.35, life: 0.28, warp: 0 }).z.copy(i),
      a)
    ) {
      let n = I(F.tail, t.ramp, { bright: 1.3 });
      e.strips.shape().beam(n, 0.34, Y, a.p[1], 0.3, { w1: 0.16, open: 0.3 });
      for (let t = 0; t < 2; t++)
        e.strips.shape().cork(n, 0.38, Y, a.p[1], 0.12, 0.38, 2.6, 0.1, { len: 0.5, phase: t * 3.14 });
      e.after(0.1, tx, e, a, t.ramp);
    }
    (e.glow.burst(T8, 16, r, { k: 1 }),
      e.flash(r, M[t.ramp] ?? 0xffffff, 24, 8, 0.3),
      e.feel(r, 0.65, n.id, a?.id, { punch: 3 }));
  }
  let o = n < a ? 1 + (n / a) * 0.12 : Math.max(0, 1 - (n - a) * 5.5),
    s = n < a ? Math.sin(n * 110) * 0.03 : 0;
  o > 0.02 &&
    e.ting.speil.draw(
      u6.copy(r).addScaledVector(i, s),
      w6(T6(i) + t.f[3]),
      t.f[0] * (n < a ? o : 0.4 + 0.6 * o),
      0,
      n < a ? 0.2 + (n / a) * 0.5 : 0.7,
      t.f[1],
    );
}
var tx = (e, t, n) =>
    B.impact(e, z(e, t, 1, 0.5, J), n, 0.9, { dir: m6, sparks: 12, star: N.sun, ring: !0, light: 12 }),
  nx = I(F.blood, `steel`, { alpha: 0.9, bright: 0.8, add: 0.25, nu: 1.4 }),
  rx = (e, t, n, r, i = 0) => {
    let a = t ? 1 : -1;
    return (
      r.copy(e.root).addScaledVector(e.dir, (0.98 + t * 0.05) * e.k),
      (r.y = e.p[0].y + e.h * 0.56),
      w6(e.yaw + i).multiply(v6.setFromAxisAngle(g6, a * (0.72 + n * 0.25))),
      r
    );
  },
  ix = {
    start(e, t) {
      let n = t.a;
      t.again || e.after(0.14, ax, e, n);
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.again ? 1 : C6(t.t / 0.16),
        a = b6((t.dur - t.t) / 0.2),
        o = b8(e, t, r, n, 0.8);
      t.f[0] = Math.max(0, t.f[0] - n * 5);
      for (let n = 0; n < 2; n++)
        (rx(r, n, t.f[0] + (1 - i) * 5, J, o),
          n && _6.multiply(v6.setFromAxisAngle(m6, Math.PI)),
          _6.multiply(v6.setFromAxisAngle(m6, Math.PI / 2)),
          e.ting.oks.draw(J, _6, 1.72 * r.k * i * a, t.f[0] * 0.25, 0.12 + t.f[0], w.steel, n * 0.5));
      for (let i = t.every(0, n, 3.4); i > 0; i--)
        (f6.copy(r.dir),
          p6.set(f6.z, 0, -f6.x),
          e.strips
            .shape()
            .slash(
              nx,
              0.5,
              Y.copy(r.p[0]).setY(r.p[0].y + 0.09),
              f6,
              p6,
              1.42 * r.k,
              1.95 * r.k,
              t.f[1] ? 1.5 : -1.5,
              t.f[1] ? -1.5 : 1.5,
              { sweep: 0.55, grow: 0 },
            ),
          (t.f[1] = 1 - t.f[1]));
    },
    parry(e, t, n) {
      let r = t.a;
      t.f[0] = 1;
      let i = J.copy(r.p[1]).addScaledVector(r.dir, 1.05 * r.k);
      (B.impact(e, i, `impact`, 1.05, {
        dir: f6.copy(r.dir).setY(0.5),
        sparks: 24,
        star: N.shock,
        light: 18,
      }),
        e.glow.burst(N.ember, 6, i, {}),
        f6.copy(r.dir),
        p6.set(f6.z, 0, -f6.x),
        e.strips
          .shape()
          .slash(F.steel, 0.24, Y.copy(r.p[1]), f6, p6, +r.k, 1.9 * r.k, 1.3, -1.3, { sweep: 0.3 }),
        e.warps.put(i.x, i.y, i.z, 0.15, 1.2, 0.22, 0.4),
        e.feel(i, 0.4, n?.id, r.id, { punch: 1.6 }));
    },
    end(e, t) {
      let n = t.a;
      e.glow.burst(N.spark, 10, J.copy(n.p[1]).addScaledVector(n.dir, n.k), { dir: m6, ramp: w.steel });
    },
  };
function ax(e, t) {
  let n = J.copy(t.p[1]).addScaledVector(t.dir, 1.02 * t.k);
  (B.impact(e, n, `steel`, 0.95, { dir: m6, sparks: 18, star: N.shock, light: 14 }),
    e.floor(t.root, Y),
    B.wave(e, Y, 0.4, 2.4, `steel`, { w: 0.4, life: 0.32, warp: 0.35 }),
    B.dust(e, Y, 6, 0.8, { ring: !0 }),
    e.feel(n, 0.32, t.id, t.id, { punch: 1.4 }));
}
var ox = [
    [0.36, 0.44],
    [0.5, 0.47],
    [0.65, 0.53],
  ],
  sx = I(F.ring, `steel`),
  cx = {
    start(e, t) {
      let n = t.a;
      (e.skins.on(n.view, cx, Cs.white, { rank: 4, gain: 0.85, rate: 9 }),
        t.again ||
          (e.irons.burst(20, n.p[1], {
            size: [0.26, 0.3],
            even: !0,
            speed: [3, 7],
            up: [1.5, 5],
            color: 0x99a1b4,
            hot: 0.6,
            r: 0.5,
          }),
          e.floor(n.root, J),
          B.wave(e, J, 0.4, 3.4, `steel`, { w: 0.6, life: 0.38, warp: 0.6 }),
          B.dust(e, J, 9, 1, { ring: !0 }),
          e.glow.burst(N.shock, 1, z(e, n, 1, 0.5, Y), { ramp: w.ember, k: 1.2 }),
          e.flash(n.p[1], M.impact, 16, 6, 0.3),
          e.feel(J, 0.6, n.id, n.id, { punch: 2.6 })));
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.dur - t.t;
      t.f[0] = Math.max(0, t.f[0] - n * 3);
      for (let a = 0; a < 3; a++) {
        let o = t.again ? 9 : t.t - 0.12 - a * 0.09,
          s = b6(o / 0.13);
        if (o <= 0) continue;
        let [c, l] = ox[a],
          u = i < 0.5 ? Math.sin(t.t * 60 + a) * 0.03 : 0,
          d = (l + (1 - s * s) * 1.1 + 0.12 * t.f[0]) * r.k * (1 + u);
        if (
          (J.set(r.root.x, r.p[0].y + r.h * c, r.root.z),
          y6.set(
            0.13 * Math.sin(t.t * 1.7 + a * 2),
            t.t * (a % 2 ? -0.9 : 0.9),
            0.13 * Math.cos(t.t * 1.4 + a),
          ),
          _6.setFromEuler(y6),
          e.ting.band.draw3(
            J,
            _6,
            d,
            r.k * (0.24 + 0.26 * Math.max(t.f[0], Math.exp(-Math.max(0, o - 0.25) * 9))),
            d,
            0.8 * Math.exp(-o * 4.5) + t.f[0] * 0.4,
            t.f[0],
            w.ember,
            a * 0.27,
          ),
          !t.again && o >= 0.13 && o - n < 0.13)
        ) {
          e.strips.shape().ring(sx, 0.26, J, 0.6 * r.k, 1.25 * r.k, 0.16, {});
          for (let t = 0; t < 4; t++) {
            let n = (t / 4) * 6.283 + a;
            (Y.set(J.x + Math.cos(n) * d, J.y, J.z + Math.sin(n) * d),
              u6.set(Math.cos(n), 0.4, Math.sin(n)),
              e.glow.burst(N.spark, 4, Y, { dir: u6, ramp: w.ember }));
          }
          e.feel(J, 0.22, r.id, r.id);
        }
      }
    },
    ward(e, t) {
      let n = t.a;
      t.f[0] = 1;
      let r = B.sign(e, n, k.skull, `shadow`, { size: 0.5, y: 0.15, life: 0.4, by: 0.9 });
      (B.impact(e, r, `steel`, 1, { dir: m6, sparks: 18, star: N.shock, ring: !0, light: 14 }),
        e.glow.burst(N.geo, 10, r, { ramp: w.shadow, k: 1.1 }),
        e.feel(r, 0.35, null, n.id, { punch: 1.4 }));
    },
    end(e, t) {
      let n = t.a;
      e.skins.off(n.view, cx, 6);
      for (let t = 0; t < 3; t++)
        (J.set(n.root.x, n.p[0].y + n.h * ox[t][0], n.root.z),
          e.irons.burst(4, J, {
            size: [0.2, 0.26],
            even: !0,
            speed: [1.5, 3.5],
            up: [0.5, 2.5],
            color: 0x99a1b4,
            r: 0.5,
          }));
      e.glow.burst(N.spark, 12, n.p[1], { dir: m6, ramp: w.steel });
    },
  },
  lx = I(F.tail, `steel`, { alpha: 0.85, add: 0.3 }),
  ux = {
    start(e, t) {
      let n = t.a;
      for (let [r, i] of [`r`, `l`].entries())
        if (e.ting.weapons.get(n.view?.root)?.[i] && n.view.loose?.(i) !== !1) {
          let a = e.ting.play(t.dur + 0.6, dx, n);
          ((a.side = i), (a.st = t), (a.key = t.ev));
          let o = n.p[r ? 5 : 4];
          a.v[0].copy(o);
          let s = t.src ? ff(t.src.root, n.root, f6) : f6.copy(n.dir).multiplyScalar(-1);
          (a.v[1]
            .copy(s)
            .applyAxisAngle(m6, (r ? 1 : -1) * 0.95)
            .multiplyScalar(3.1)
            .setY(6.4),
            a.v[2].copy(o),
            (a.f[1] = E(0, 6)),
            (a.f[5] = t.t),
            (a.tr = e.strips.trail().start(lx, 0.3, { w: 0.14, taper: 1, sub: 2 })));
        }
      B.emblem(e, t, k.blade, `steel`, { size: 0.4, y: 0.2 });
    },
    end(e, t) {
      t.a.p[4] && e.glow.burst(N.ringUp, 1, t.a.p[4], { ramp: w.steel, k: 0.6 });
    },
  };
function dx(e, t, n) {
  let r = t.a,
    i = t.v[0],
    a = t.st.ev === t.key && t.st.on ? t.st.dur - t.st.t : 0,
    o = 0.32;
  if (t.f[4]) t.tr?.stop();
  else {
    if (a <= o && t.t > 0.7) {
      let s = x6(1 - a / o);
      (t.f[3] ||
        ((t.f[3] = 1),
        t.v[3].copy(i),
        (t.tr = e.strips.trail().start(lx, 0.22, { w: 0.14, taper: 1, sub: 2 })),
        e.floor(i, J),
        B.dust(e, J, 3, 0.6)),
        i.lerpVectors(t.v[3], r.p[t.side === `l` ? 5 : 4], s),
        (i.y += Math.sin(s * Math.PI) * 1.2),
        (t.f[1] += 24 * n),
        t.tr?.point(i.x, i.y, i.z),
        a <= 0 && (t.f[4] = 1));
    } else if (!t.f[2]) {
      ((t.v[1].y -= 15.5 * n),
        i.addScaledVector(t.v[1], n),
        (t.f[1] += 17 * n),
        t.tr?.point(i.x, i.y, i.z));
      let a = r.klass === `undead-rogue` ? 0.42 : r.klass === `orc-warrior` ? 1.05 : 0.8,
        o = e.gy(i.x, i.z) + a;
      i.y < o &&
        t.v[1].y < 0 &&
        ((i.y = o),
        (t.f[2] = t.t),
        t.tr?.stop(),
        e.floor(i, J),
        B.dust(e, J, 6, 0.8, { ring: !0 }),
        e.ground.put(L.crack, J.x, J.y, J.z, 0.7, { life: 4 }),
        e.debris.burst(5, J, { color: 0x9a6238 }),
        e.glow.burst(N.spark, 6, J, { dir: m6, ramp: w.steel }));
    }
    if ((w6(T6(t.v[1])), t.f[2] && !t.f[3])) {
      let r = Math.exp(-(t.t - t.f[2]) * 6) * Math.sin((t.t - t.f[2]) * 34) * 0.22;
      (_6.multiply(v6.setFromAxisAngle(h6, Math.PI + 0.3 + r)),
        e.now % 1.1 < n && e.glow.burst(N.glint, 2, i, { ramp: w.steel, k: 1.5, r: 0.4 }));
    } else _6.multiply(v6.setFromAxisAngle(h6, t.f[1]));
    e.ting.weapon(r.view.root, t.side, i, _6);
  }
}
var fx = { trail: { look: F.steel, dur: 0.2 } },
  px = (e, t) => {
    let n = t.a,
      r = z(e, n, 4, 0.35, J);
    (B.impact(e, r, `impact`, 1, { dir: m6, sparks: 24, star: N.shock, ring: !0, light: 18 }),
      e.warps.put(r.x, r.y, r.z, 0.2, 1.5, 0.25, 0.5),
      e.feel(r, 0.6, t.src?.id, n.id, { punch: 2.6 }));
  },
  mx = {
    ...ux,
    start(e, t) {
      (t.again || px(e, t), ux.start(e, t));
    },
  },
  hx = I(F.ring, `impact`, { alpha: 0.6, bright: 0.45 }),
  gx = j(N.dash, {
    ramp: `ember`,
    shape: `ring`,
    r: [0.3, 0.5],
    v: [8, 13],
    drag: 3.5,
    life: [0.3, 0.5],
    s0: [0.5, 0.8],
    s1: [0.3, 0.45],
    stretch: 0.07,
  }),
  _x = {
    release(e, t) {
      e.after(0.12, vx, e, t);
    },
  };
function vx(e, t) {
  e.floor(t.root, J);
  for (let t = 0; t < 3; t++)
    B.wave(e, J, 0.6, 9 - t, t ? `rage` : `impact`, {
      w: 0.6 - t * 0.1,
      life: 0.7,
      delay: t * 0.12,
      warp: t ? 0 : 0.4,
      pow: 1.8,
      alpha: 0.75 - t * 0.12,
      bright: 0.5,
    });
  for (let n = 0; n < 2; n++)
    e.strips.shape().ring(hx, 0.5, Y.copy(t.p[2]), 0.3, 2.3 + n * 0.7, 0.3, { delay: n * 0.1 });
  (e.glow.burst(gx, 14, t.p[2], { k: 0.8 }),
    B.dust(e, J, 9, 1, { ring: !0 }),
    B.sign(e, t, k.crest, `bone`, { size: 0.6, s: 3, y: 0.55, life: 0.9, by: 0.1 }),
    e.flash(t.p[2], M.holy, 10, 9, 0.45),
    e.feel(J, 0.5, t.id, t.id, { punch: 2.2, dur: 0.5 }));
}
var yx = {
    start(e, t) {
      let n = t.a;
      if (!t.again) {
        (e.floor(n.root, J),
          B.wave(e, J, 0.3, 1.7, `ember`, { w: 0.4, life: 0.4, warp: 0 }),
          e.skins.flash(n.view, Cs.holy, 0.7, 0.6));
        for (let t = 0; t < 2; t++)
          e.glow.put(mb, 0, -0.35 - t * 0.25, 0, 0, 1.4, 0, 0.95 * n.k, n.a(3), 0.1 + t * 0.12, w.ember);
      }
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.again ? 1 : C6((t.t - 0.08) / 0.22),
        a = b6((t.dur - t.t) / 0.3),
        o = Math.max(0.72, r.k);
      if (!(i <= 0)) {
        (f6.copy(r.dir),
          p6.set(-f6.z, 0, f6.x),
          J.copy(r.root)
            .addScaledVector(f6, -0.24 * o)
            .addScaledVector(p6, 0.2 * o),
          (J.y = r.p[0].y + r.h * 0.62 - (1 - i) * 0.7),
          w6(r.yaw)
            .multiply(v6.setFromAxisAngle(g6, 0.3 + Math.sin(t.t * 2.3) * 0.03))
            .multiply(v6.setFromAxisAngle(h6, -0.12 - Math.min(0.35, r.speed * 0.05))),
          e.ting.vimpel.draw(
            J,
            _6,
            0.86 * o * i * a,
            0,
            0.2 + 0.9 * Math.max(0, 1 - t.t * 1.6),
            w.ember,
            S6(r.base),
          ));
        for (let i = t.every(0, n, 2.5); i > 0; i--) e.glow.burst(N.ember, 1, r.p[1], { k: 0.9 });
      }
    },
    end(e, t) {
      let n = t.a;
      (J.copy(n.p[2]),
        e.glow.burst(N.ember, 10, J, { k: 1.1 }),
        e.debris.burst(3, J, {
          color: 8014376,
          long: 2.4,
          size: [0.05, 0.1],
          speed: [0.6, 1.8],
          up: [0.5, 2],
        }));
    },
  },
  bx = I(F.ring, `rage`, { alpha: 0.95, bright: 0.75 }),
  xx = 1.1;
function Sx(e, t, n, r) {
  (e.ting.stang.draw(t, n, xx),
    r > 0.02 &&
      e.ting.fane.draw3(
        d6
          .set(0, 2.99 * xx, 0.13 * xx)
          .applyQuaternion(n)
          .add(t),
        n,
        xx,
        xx * r,
        xx,
        0,
        0,
        0,
        0.4,
      ));
}
var Cx = {
  zone: {
    start(e, t) {
      let n = t.v[0],
        r = t.ev.radius ?? 10;
      (e.ting.shade(t, n, 0.95, t.dur),
        t.own(
          e.strips
            .shape()
            .hoop(bx, J.copy(n).setY(n.y + 0.08), r, 0.24, { arms: 12, speed: 0.1, arc: 0.6 }),
        ),
        t.own(e.strips.shape().hoop(bx, J, 1.15, 0.1, { arms: 3, speed: -0.5, arc: 0.7 })));
    },
    tick(e, t, n) {
      let r = t.v[0],
        i = t.ev.radius ?? 10,
        a = b6(t.t / 0.15),
        o = b6((t.dur - t.t) / 0.3),
        s = t.stood ?? 0;
      ((t.f[2] += (s - t.f[2]) * Math.min(1, n * 12)),
        a >= 1 &&
          !t.f[0] &&
          ((t.f[0] = 1),
          B.dust(e, r, 12, 1.15, { ring: !0 }),
          e.debris.burst(12, r, { color: 0x9a6238, r: 0.5, up: [2.5, 5.5] }),
          e.ground.put(L.crackHot, r.x, r.y, r.z, 1.7, { life: 3, bright: 0.7 }),
          B.wave(e, r, 0.5, i, `rage`, { w: 1, life: 0.75, warp: 0.5, pow: 1.9 }),
          B.wave(e, r, 0.4, 3, `dust`, { w: 0.7, life: 0.36, warp: 0 }),
          e.flash(Y.copy(r).setY(r.y + 1.5), M.rage, 18, 8, 0.4),
          e.feel(r, 0.6, t.src?.id, t.src?.id, { punch: 2.4 })),
        (t.f[3] +=
          (e.screens(Y.set(r.x, r.y + 2.2 * xx, r.z), 0.66 * xx, 0.85 * xx) - t.f[3]) *
          Math.min(1, n * 9)));
      let c =
        Math.exp(-Math.max(0, t.t - 0.15) * 7) * Math.sin(t.t * 38) * 0.08 +
        t.f[2] * (0.32 + Math.sin(t.t * 31) * 0.1);
      (w6(B.yaw(e, t, r)).multiply(v6.setFromAxisAngle(g6, c)),
        Sx(
          e,
          J.set(r.x, r.y + (1 - a * a) * 4 - (1 - o) * 1.5 - t.f[2] * 0.35, r.z),
          _6,
          C6((t.t - 0.14) / 0.3) * (1 - 0.76 * t.f[3]),
        ));
      for (let e of t.shapes) e.k = b6((t.t - 0.2) / 0.4) * o;
      for (let a = t.every(1, n, 0.8); a > 0; a--)
        o >= 1 &&
          t.t > 0.8 &&
          B.wave(e, r, 1, i, `rage`, { w: 0.45, life: 1.1, warp: 0, alpha: 0.35, pow: 1.4 });
    },
    end(e, t, n) {
      let r = t.v[0];
      if ((B.dust(e, r, 6, 0.9), n !== `stomped`)) {
        e.debris.burst(6, Y.copy(r).setY(r.y + 0.6), { color: 7160358, long: 2.2, size: [0.06, 0.13] });
        return;
      }
      let i = e.ting.play(1.7, wx);
      (i.v[0].copy(r), (i.f[0] = t.f[7]), (i.f[1] = T() < 0.5 ? 1 : -1));
      for (let t = 0; t < 2; t++)
        e.debris.burst(5, Y.copy(r).setY(r.y + 0.3 + t * 0.5), {
          color: 7160358,
          long: 2.4,
          size: [0.07, 0.15],
          speed: [2, 5],
          up: [2, 4.5],
        });
      (B.impact(e, Y.copy(r).setY(r.y + 0.5), `impact`, 0.8, {
        dir: m6,
        sparks: 12,
        star: N.shock,
        light: 10,
      }),
        e.feel(r, 0.4, null, t.src?.id));
    },
  },
};
function wx(e, t) {
  let n = t.v[0],
    r = b6(t.t / 0.5),
    i =
      1.5 * r * r -
      (t.t > 0.5 ? Math.exp(-(t.t - 0.5) * 8) * Math.abs(Math.sin((t.t - 0.5) * 14)) * 0.18 : 0),
    a = x6((t.t - 1.2) / 0.5);
  if (r >= 1 && !t.f[2]) {
    t.f[2] = 1;
    for (let r = 1; r < 4; r++)
      (J.set(n.x - Math.cos(t.f[0]) * t.f[1] * r, n.y, n.z + Math.sin(t.f[0]) * t.f[1] * r),
        (J.y = e.gy(J.x, J.z)),
        B.dust(e, J, 4, 0.9));
  }
  (w6(t.f[0]).multiply(v6.setFromAxisAngle(g6, i * t.f[1])),
    Sx(e, J.set(n.x, n.y + 0.16 * r - a * 0.6, n.z), _6, 1 - 0.25 * r));
}
var Tx = j(N.flame, {
    ramp: `rage`,
    s0: [0.13, 0.2],
    s1: [0.05, 0.09],
    life: [0.25, 0.42],
    r: [0, 0.06],
  }),
  Ex = {
    tick(e, t, n) {
      let r = t.a;
      if (!(t.src && r.u.team !== t.src.u.team)) {
        for (let i = t.every(0, n, 13); i > 0; i--)
          (Y.lerpVectors(r.wb.r, r.wt.r, T()), e.glow.burst(Tx, 1, Y, {}));
        for (let i = t.every(1, n, 1.4); i > 0; i--)
          e.glow.put(mb, D(0.25), -0.9 * r.k, 0, 0, 1.2, 0, 0.5 * r.k, r.a(3), 0, w.rage);
      }
    },
  },
  e5 = {
    kastoks: sb,
    blodhogg: pb,
    seiershogg: Cb,
    jordtramp: n8,
    kjempesprang: { leap: u8 },
    dekkvenn: g8,
    speilvern: E8,
    avvaepning: fx,
    samlingsrop: _x,
    krigsbanner: Cx,
  },
  t5 = {
    kastoks: cb,
    blodhogg: fb,
    jordtramp: i8,
    dekkvenn: h8,
    speilvern: C8,
    oksevern: ix,
    jernvilje: cx,
    avvaepning: mx,
    samlingsrop: yx,
    krigsbanner: Ex,
  },
  n5 = {
    kastoks: { d: 9.5, t: [0.12, 0.25, 0.34, 0.43, 0.5, 0.65, 1, 1.8] },
    blodhogg: { t: [0.12, 0.17, 0.23, 0.28, 0.4, 0.8, 1.25, 4.2] },
    seiershogg: { hp: 0.6, t: [0.2, 0.27, 0.32, 0.45, 0.66, 0.76, 0.86, 1] },
    jordtramp: { d: 4.4, t: [0.12, 0.23, 0.28, 0.36, 0.46, 0.6, 0.85, 1.3], w: 8 },
    kjempesprang: { d: 8, w: 10, cy: 1.8, t: [0.05, 0.15, 0.35, 0.55, 0.7, 0.8, 0.9, 1.2] },
    dekkvenn: {
      heal: 1,
      d: 7,
      t: [0.05, 0.12, 0.2, 0.35, 0.8, 1.72, 1.8, 1.95],
      at: [
        [0.9, ({ place: e, he: t }) => e(t.id, 3.2, -1.5, -Math.PI / 2)],
        [1.5, ({ press: e, he: t, pal: n }) => e(t, `korsslag`, n)],
      ],
    },
    speilvern: {
      d: 6,
      foe: `gnome-mage`,
      t: [0.05, 0.12, 0.3, 1, 1.3, 1.42, 1.5, 1.62],
      at: [[1, ({ press: e, he: t, me: n }) => e(t, `isspyd`, n)]],
    },
    oksevern: { hits: [1.2, 2.8], t: [0.06, 0.14, 0.22, 0.5, 1.3, 1.5, 3.1, 6.05] },
    jernvilje: {
      foe: `orc-warrior`,
      t: [0.04, 0.12, 0.2, 0.32, 0.6, 1.5, 1.78, 4.1],
      at: [[1.5, ({ press: e, he: t, me: n }) => e(t, `krigsbrol`, n)]],
    },
    avvaepning: { t: [0.17, 0.22, 0.3, 0.45, 0.65, 1.5, 4.05, 4.25], foe: `human-paladin` },
    samlingsrop: { heal: 1, d: 5, t: [0.05, 0.15, 0.25, 0.4, 0.7, 1.5, 4, 8.1] },
    krigsbanner: {
      d: 5,
      w: 9,
      cy: 1.7,
      t: [0.14, 0.2, 0.35, 0.9, 2.5, 2.9, 3.15, 3.6],
      at: [
        [
          2.1,
          ({ place: e, he: t, sim: n }) => {
            let r = n.zones[0].pos;
            e(t.id, r.x + 0.5, r.z + 0.3, -Math.PI / 2);
          },
        ],
      ],
    },
  };
O();
var r5 = {
    jordskjold: [k.crest, `leaf`],
    isbarriere: [k.crest, `frost`],
    vernendehand: [k.hand, `holy`],
    offerhand: [k.hand, `holy`],
    andelop: [k.wing, `spirit`],
    medvind: [k.wing, `wind`],
    ridderspore: [k.wing, `holy`],
    frihet: [k.wing, `holy`],
    livsbolge: [k.plus, `life`],
    forfedre: [k.plus, `spirit`],
    stormand: [k.boltsign, `storm`],
    arkanglod: [k.hexstar, `arcane`],
    gyllenvrede: [k.sunrays, `holy`],
    lysband: [k.link, `holy`],
    flammestot: [[k.flame[1]], `fire`],
    ildkule: [[k.flame[1]], `fire`],
    brennmerke: [[k.flame[1]], `fire`],
    tordenbrak: [k.boltsign, `storm`],
    forheks: [k.skull, `shadow`],
    rotgrep: [k.thorn, `leaf`],
    forvandling: [k.swirl5, `arcane`],
    lysdom: [k.sunrays, `holy`],
    rettferdshammer: [k.sunrays, `holy`],
    anger: [k.sunrays, `holy`],
    blendendelys: [k.blind, `holy`],
    dragepust: [k.blind, `fire`],
    jordtramp: [k.fracture, `dust`],
    lenketotem: [k.chain, `steel`],
  },
  i5 = { gift: [k.drop, `poison`], forbannelse: [k.skull, `shadow`] },
  a5 = (e) =>
    r5[e] ??
    i5[rr[e]?.dispel] ??
    (ir[e]?.school === `frost` ? [k.flake, `frost`] : [k.star, sf[ir[e]?.school] ?? `arcane`]),
  o5 = A({
    tile: k.halo,
    ramp: `shadow`,
    life: [1, 1],
    s0: [1, 1],
    soft: !0,
    add: 0,
    alpha: 0.85,
    bright: 0.12,
    hold: 0.95,
    fadeIn: 0.03,
  }),
  s5 = A({
    tile: k.ring,
    ramp: `arcane`,
    life: [1, 1],
    s0: [1, 1],
    add: 0.2,
    hold: 0.95,
    fadeIn: 0.05,
    cool: 0,
    wob: 0.03,
  });
function c5(e, t, n, { size: r = 0.36, life: i = 1, rim: a = !0 } = {}) {
  let [o, s] = a5(n),
    c = e.freeAnchor(t);
  return (
    e.glow.put(o5, 0, 0, 0, 0, 0, 0, r * 1.7, c, 0, w.shadow, i),
    a && e.glow.put(s5, 0, 0, 0, 0, 0, 0, r * 1.35, c, 0, w[s], i),
    e.glow.put(xf(o, s), 0, 0, 0, 0, 0, 0, r, c, 0, -1, i),
    c
  );
}
var l5 = A({
  tile: [k.splinter[0], k.chunk[0], k.tri[0], ...k.shard],
  ramp: `arcane`,
  shape: `sphere`,
  v: [1.6, 4.4],
  vy: [0.4, 1.8],
  g: 9,
  drag: 1,
  life: [0.4, 0.75],
  s0: [0.09, 0.18],
  s1: [0.06, 0.12],
  spin: 10,
  add: 0.25,
  hold: 0.6,
  bounce: 0.25,
  r: [0.05, 0.3],
});
function u5(e, t, n, r = 1) {
  let [, i] = a5(n),
    a = w[i];
  (B.impact(e, t, i, 0.6 * r, { sparks: 0, light: 9 }), e.glow.burst(l5, 16, t, { ramp: a, k: r }));
}
var d5 = e({ abilities: () => _S, auras: () => vS, plan: () => xS }),
  X = O(),
  f5 = O(),
  p5 = O(),
  m5 = O(),
  h5 = O(),
  g5 = O(),
  _5 = O(0, 1, 0),
  v5 = O(1, 0, 0),
  y5 = O(0, 0, 1),
  b5 = O(),
  x5 = new Tt(),
  S5 = new Tt(),
  C5 = new Et(),
  w5 = new Et(),
  T5 = (e) => Math.min(1, Math.max(0, e)),
  E5 = (e) => {
    let t = T5(e);
    return t * t * (3 - 2 * t);
  },
  e7 = (e) => {
    let t = T5(e) - 1;
    return 1 + 2.6 * t * t * t + 1.6 * t * t;
  },
  t7 = (e) => {
    let t = Math.sin(e * 127.1 + 11.7) * 43758.5;
    return t - Math.floor(t);
  },
  n7 = I(F.tail, `fire`, { add: 0.15, alpha: 0.95, bright: 0.6 }),
  r7 = I(F.tail, `life`, { alpha: 0.9, add: 0.3 }),
  i7 = I(F.tail, `spirit`, { alpha: 0.9, add: 0.35 }),
  a7 = I(F.tail, `wind`, { alpha: 0.85, add: 0.25 }),
  o7 = ip.dot(`ild`),
  s7 = ip.hot(`life`);
function c7({
  ramp: e,
  ring: t,
  H: n,
  shade: r = 1.15,
  draw: i,
  start: a = null,
  tick: o = null,
  end: s = null,
}) {
  let c = I(F.tail, e, { alpha: 0.75, add: 0.2, bright: 0.65, soft: 0.2 });
  return {
    start(n, i) {
      let o = i.v[0];
      ((i.o = { t: 0, a: 0, b: 0, glow: 0 }),
        B.yaw(n, i, o),
        n.ting.shade(i, o, r, i.dur + 0.4),
        B.dust(n, o, 9, 0.95, { ring: !0 }),
        n.debris.burst(9, o, { color: 9144208, r: 0.45 }),
        n.ground.put(L.crack, o.x, o.y, o.z, 1.3, { life: i.dur }),
        (i.rim = i.own(n.strips.shape().hoop(c, o, t, 0.12, { arms: 9, speed: 0.12 }))),
        B.wave(n, o, 0.5, t, e, { w: 0.35, life: 0.6, warp: 0.25, pow: 1.8, alpha: 0.6, bright: 0.45 }),
        (i.light = n.light({
          color: M[e] ?? 0xffffff,
          intensity: 0,
          radius: 5.5,
          position: X.set(o.x + Math.sin(i.f[7]) * 1.5, o.y + 2.1, o.z + Math.cos(i.f[7]) * 1.5),
        })),
        n.feel(o, 0.25, i.src?.id, null),
        a?.(n, i, o));
    },
    tick(e, t, r) {
      let a = t.v[0],
        s = B.yaw(e, t, a),
        c = T5(t.t / 0.3),
        l = 1 - (1 - c) ** 3 + Math.sin(c * Math.PI) * 0.14,
        u = T5((t.dur - t.t) / 0.4),
        d = t.stood;
      ((t.o.t = t.t),
        t.rim.c.set(a.x, a.y + 0.12, a.z),
        t.rim.turn(0, 1, 0),
        (t.rim.L.alpha = 0.5 * u * T5((t.t - 0.35) / 0.4)),
        o?.(e, t, r, a),
        (t.light.intensity = 4.5 * c * u * (0.85 + 0.15 * Math.sin(t.t * 3.4))),
        x5
          .setFromAxisAngle(_5, s)
          .multiply(
            S5.setFromAxisAngle(
              y5,
              Math.sin(t.t * 51) * 0.09 * d + Math.exp(-t.t * 7) * Math.sin(t.t * 34) * 0.1,
            ),
          ),
        X.set(a.x, a.y - n * (1 - l * u), a.z),
        i(e, X, x5, t.o));
    },
    end(t, n, r) {
      let a = n.v[0];
      r === `stomped`
        ? (l7(t, n, i, e), s?.(t, n, r))
        : r !== `used` &&
          (B.dust(t, a, 7, 0.85),
          t.debris.burst(7, X.set(a.x, a.y + 0.4, a.z), {
            color: 8354694,
            long: 1.2,
            size: [0.08, 0.18],
            speed: [1.5, 3.5],
          }),
          s?.(t, n, r));
    },
  };
}
function l7(e, t, n, r) {
  let i = t.v[0];
  (p5.set(i.x, i.y + 0.9, i.z),
    e.debris.burst(16, p5, {
      color: 9144208,
      size: [0.1, 0.24],
      speed: [2.5, 6],
      up: [2.5, 5.5],
      r: 0.4,
      life: [1.3, 2.1],
    }),
    e.debris.burst(6, p5, { color: 0xe6d3a4, size: [0.06, 0.12], long: 2.4, speed: [2, 5], up: [2, 5] }),
    B.dust(e, i, 11, 1.1, { ring: !0 }),
    B.wave(e, i, 0.4, 2.8, `dust`, { w: 0.6, life: 0.35, warp: 0.5 }),
    e.ground.put(L.crack, i.x, i.y, i.z, 1.8, { life: 3 }),
    e.glow.burst(N.shock, 1, z(e, p5, 0, 0.7, f5), { k: 1 }),
    e.glow.burst(N.wisp, 7, p5, { ramp: w[r], k: 1.1 }),
    e.feel(i, 0.5, t.src?.id, null, { dur: 0.35 }));
  let a = e.ting.play(1.9, u7, { draw: n, o: { ...t.o, dead: !0, glow: 0 } });
  (a.v[0].copy(i), (a.f[0] = t.f[7]));
}
function u7(e, t) {
  let n = t.v[0],
    r = T5(t.t / 0.34),
    i = r < 1 ? 0 : 0.1 * Math.abs(Math.sin((t.t - 0.34) * 13)) * Math.exp(-(t.t - 0.34) * 8),
    a = T5((t.t - 1.35) / 0.5);
  (x5.setFromAxisAngle(_5, t.f[0]).multiply(S5.setFromAxisAngle(y5, -1.42 * r * r + i)),
    X.set(n.x, n.y + 0.3 * r - +a, n.z),
    (t.a.o.t = t.t),
    t.a.draw(e, X, x5, t.a.o),
    r >= 1 &&
      !t.f[1] &&
      ((t.f[1] = 1),
      f5.set(1.1, 0, 0).applyQuaternion(S5.setFromAxisAngle(_5, t.f[0])).add(n),
      (f5.y = n.y),
      B.dust(e, f5, 9, 1.1, { ring: !0 }),
      e.debris.burst(6, f5, { color: 7301750, size: [0.08, 0.16] }),
      e.engine.shake(0.06, 0.14)));
}
var d7 = 1.12,
  f7 = (e, t) => t.set(e.x, e.y + 1.42 * d7, e.z),
  p7 = c7({
    ramp: `steel`,
    ring: 9,
    H: 2.1,
    shade: 1.25,
    draw(e, t, n, r) {
      e.ting.tlenke.draw(t, n, d7, 0, r.dead ? 0 : 0.18 * r.a, w.ember, 0.3);
    },
    start(e, t, n) {
      f7(n, p5);
      for (let t = 0; t < 6; t++) {
        let n = (t / 6) * 6.283 + T();
        (m5.set(Math.cos(n) * 4, 0.6, Math.sin(n) * 4),
          e.irons.burst(2, p5, {
            size: [0.2, 0.22],
            even: !0,
            speed: [3, 5],
            up: [2, 4],
            color: 0x99a1b4,
          }));
      }
      e.glow.burst(N.spark, 10, p5, { dir: _5, k: 0.9 });
    },
    tick(e, t, n, r) {
      ((t.o.a *= Math.exp(-n * 4)), f7(r, p5));
      let i = 0;
      for (let n of e.actors.values()) {
        let r = e.dir.aura(n, `lenketotem`);
        if (!r || n.hidden || r.src !== t.src || i > 2) continue;
        i++;
        let a = E5(r.t / 0.16);
        (m5.copy(n.p[0]), (m5.y += 0.3 * n.k), m5.lerpVectors(p5, m5, a));
        let o = p5.distanceTo(m5);
        (dp(e, p5, m5, Math.min(0.75, o * 0.1) * (1 - 0.6 * T5(n.speed / 3)), 0.33, 0),
          r.t < 0.2 &&
            r.f[3] === 0 &&
            ((r.f[3] = 1), (t.o.a = 1.6), e.glow.burst(N.spark, 6, p5, { dir: _5, k: 0.7 })));
      }
    },
    end(e, t) {
      (f7(t.v[0], p5),
        e.irons.burst(12, p5, {
          size: [0.2, 0.24],
          even: !0,
          speed: [2, 5],
          up: [1, 4],
          color: 0x99a1b4,
          r: 0.4,
        }));
    },
  }),
  m7 = {
    start(e, t) {
      let n = t.a;
      (z(e, n, 0, 0.4, X),
        (X.y += 0.25),
        e.glow.burst(N.spark, 7, X, { dir: _5, k: 0.7 }),
        e.glow.burst(N.star, 1, X, { k: 0.4 }),
        e.feel(X, 0.2, t.src?.id, n.id));
    },
    tick(e, t) {
      let n = t.a,
        r = e7(t.t / 0.18);
      (X.copy(n.p[0]),
        (X.y += 0.26 * n.k),
        x5.setFromAxisAngle(_5, n.yaw),
        e.ting.band.draw(X, x5, 0.36 * n.k * (1.9 - 0.9 * r), 0, 0, 0, 0.2));
    },
    end(e, t) {
      (X.copy(t.a.p[0]),
        (X.y += 0.25),
        e.irons.burst(5, X, {
          size: [0.17, 0.2],
          even: !0,
          speed: [1, 3],
          up: [1, 2.5],
          color: 0x99a1b4,
        }));
    },
  },
  h7 = A({
    tile: k.ring,
    ramp: `holy`,
    life: [0.5, 0.5],
    s0: [0.45, 0.45],
    s1: [2.1, 2.1],
    sizePow: 2.2,
    add: 0.1,
    hold: 0.05,
    alpha: 0.7,
    bright: 0.7,
    cool: 0.4,
    wob: 0.02,
  }),
  g7 = 1.98,
  _7 = 0.62,
  v7 = c7({
    ramp: `spirit`,
    ring: 14,
    H: 2.8,
    shade: 1.2,
    draw(e, t, n, r) {
      (e.ting.tbue.draw(t, n, d7, 0, r.dead ? 0 : 0.35 * r.b, w.spirit, 0.5),
        f5
          .set(0, g7 * d7, 0)
          .applyQuaternion(n)
          .add(t),
        S5.setFromAxisAngle(v5, r.a).premultiply(n),
        e.ting.tgong.draw(f5, S5, d7, 0, r.dead ? 0 : 0.8 * r.b, w.holy, 0.7));
    },
    tick(e, t, n, r) {
      let i = Math.floor(t.t / 2 + 0.001);
      i > t.f[1] && i < 4 && ((t.f[1] = i), (t.f[2] = t.t), y7(e, t, r));
      let a = t.f[2] ? t.t - t.f[2] : t.t,
        o = t.f[2] ? _7 : 0.35;
      ((t.o.a = o * Math.sin(a * 8.5) * Math.exp(-a * 1.7)),
        (t.o.b = t.f[2] ? Math.exp(-a * 2.6) : 0),
        t.f[2] &&
          a > 0.13 &&
          t.f[3] < i &&
          ((t.f[3] = i),
          B.wave(e, r, 1.5, 14, `spirit`, {
            w: 0.25,
            life: 0.85,
            warp: 0,
            pow: 1.7,
            alpha: 0.45,
            bright: 0.45,
          })));
    },
  });
function y7(e, t, n) {
  z(e, p5.set(n.x, n.y + 1.2 * d7, n.z), 0, 0.45, m5);
  for (let t = 0; t < 2; t++) e.glow.burst(h7, 1, m5, { delay: t * 0.11, k: 1 - t * 0.2 });
  (e.glow.burst(N.star, 1, m5, { ramp: w.holy, k: 0.8 }),
    e.glow.burst(N.spark, 9, m5, { ramp: w.holy, dir: _5, k: 0.8 }),
    B.wave(e, n, 0.8, 14, `spirit`, {
      w: 0.45,
      life: 0.75,
      warp: 0.4,
      pow: 1.7,
      alpha: 0.7,
      bright: 0.5,
    }),
    e.warps.put(m5.x, m5.y, m5.z, 0.3, 3.2, 0.4, 0.6),
    e.flash(m5, M.holy, 9, 5, 0.3),
    e.feel(n, 0.2, null, null));
}
var b7 = [0.98, -0.26],
  x7 = (e, t, n) => n.set(e.x + Math.sin(t) * 0.14 * d7, e.y + 1.22 * d7, e.z + Math.cos(t) * 0.14 * d7),
  S7 = A({
    tile: k.swirl5,
    ramp: `arcane`,
    life: [1, 1],
    s0: [1, 1],
    add: 0.15,
    bright: 0.8,
    spin: -5,
    hold: 0.95,
    fadeIn: 0.05,
    cool: 0,
  }),
  C7 = A({
    tile: k.halo,
    ramp: `shadow`,
    life: [1, 1],
    s0: [1, 1],
    soft: !0,
    add: 0,
    alpha: 1,
    bright: 0.05,
    hold: 0.95,
  }),
  w7 = j(N.mote, {
    ramp: `arcane`,
    r: [0.9, 1.9],
    life: [0.4, 0.65],
    s0: [0.06, 0.1],
    s1: [0.02, 0.04],
  }),
  T7 = (e, t, n, r, i = d7) => {
    let a = 1 + (r.sq ?? 0),
      o = i / Math.sqrt(a);
    (e.ting.tgap.draw3(t, n, o, i * a, o, 0, r.dead ? 0 : 0.05 + 0.4 * r.glow, w.arcane, 0.1),
      f5
        .set(0, b7[0] * a, b7[1])
        .multiplyScalar(i)
        .applyQuaternion(n)
        .add(t),
      S5.setFromAxisAngle(v5, -r.a).premultiply(n),
      e.ting.tkjeve.draw3(f5, S5, o, i, o, 0, r.dead ? 0 : 0.05 + 0.4 * r.glow, w.arcane, 0.1));
  },
  E7 = c7({
    ramp: `arcane`,
    ring: 14,
    H: 2.3,
    shade: 1.25,
    draw: T7,
    start(e, t, n) {
      (x7(n, t.f[7], X),
        (t.k = e.freeAnchor(X)),
        t.keep(e.glow.put(C7, 0, 0, 0, 0, 0, 0, 0.75, t.k, 0.25, w.shadow, t.dur - 0.5), e.glow),
        t.keep(e.glow.put(S7, 0, 0, 0, 0, 0, 0, 0.44, t.k, 0.25, -1, t.dur - 0.5), e.glow));
    },
    tick(e, t, n, r) {
      ((t.o.a = (0.75 + 0.1 * Math.sin(t.t * 2.6)) * E5((t.t - 0.2) / 0.3) * T5((t.dur - t.t) / 0.5)),
        x7(r, t.f[7], p5),
        e.setAnchor(t.k, p5));
      for (let r = t.every(0, n, 15); r > 0; r--) e.glow.burst(w7, 1, p5, { anchor: 0 });
      for (let i = t.every(1, n, 0.8); i > 0; i--)
        B.wave(e, r, 3.2, 0.6, `arcane`, { w: 0.3, life: 0.6, warp: 0.12, alpha: 0.45, pow: 1.3 });
    },
  }),
  e9 = 0.36;
E7.swallow = (e, t, n, r, i) => {
  let a = t.v[0],
    o = sf[n.school] ?? `arcane`,
    s = e.ting.play(1.65, t9, { ramp: o, o: { a: t.o.a, b: 0, glow: 0, sq: 0 }, tr: null });
  (s.v[0].copy(a),
    (s.f[0] = t.f[7]),
    x7(a, t.f[7], s.v[1]),
    r ? yp(r, s.v[2]) : s.v[2].set(n.from?.x ?? a.x, n.from?.y ?? a.y + 1, n.from?.z ?? a.z),
    s.v[3].copy(i?.p[1] ?? a));
  let c = I(F.tail, o, { add: 0.25 });
  for (let t = 0; t < 4; t++)
    e.strips.shape().cork(c, e9, s.v[2], s.v[1], 0.75, 0.05, 1.8, 0.17, { phase: t * 1.571, len: 0.6 });
  ((s.a.tr = e.strips.trail().start(c, 0.26, { w: 0.4, taper: 1, sub: 3 })),
    e.ting.shade({ keep: (e) => e }, a, 1.25, 1.6),
    B.impact(e, s.v[2], o, 0.5, { sparks: 0, light: 8 }),
    B.wave(e, a, 5, 0.6, o, { w: 0.5, life: e9, warp: 0.35, pow: 1.2 }),
    e.warps.put(s.v[1].x, s.v[1].y, s.v[1].z, 0.3, 2.4, e9, 0.5));
};
function t9(e, t) {
  let n = t.v[0],
    r = t.a.o,
    i = w[t.a.ramp],
    a = t.t;
  if ((x5.setFromAxisAngle(_5, t.f[0]), a < e9)) {
    let n = a / e9,
      o = n * n;
    ((r.a += (1.15 - r.a) * 0.3),
      X.lerpVectors(t.v[2], t.v[1], o),
      (X.y += Math.sin(Math.PI * o) * 0.5),
      t.a.tr?.point(X.x, X.y, X.z),
      e.glow.burst(n9, 1, X, { ramp: i, k: 1.1 * (1 - 0.4 * o) }),
      e.glow.burst(N.geo, 1, X, { ramp: i, k: 0.6 }),
      x5.multiply(S5.setFromAxisAngle(v5, 0.16 * n)));
  } else {
    let o = a - e9;
    (t.f[1] ||
      ((t.f[1] = 1),
      t.a.tr?.stop(),
      z(e, t.v[1], 0, 0.75, p5),
      B.impact(e, p5, t.a.ramp, 0.75, { sparks: 0, star: N.shock, light: 16 }),
      e.glow.burst(N.dash, 14, p5, { ramp: i, k: 1 }),
      B.dust(e, n, 8, 0.9, { ring: !0 }),
      B.wave(e, n, 0.6, 3.6, t.a.ramp, { w: 0.5, life: 0.35, warp: 0.4 }),
      e.feel(n, 0.5, null, null, { punch: 2 })),
      (r.a = 0.1 * Math.exp(-o * 9) * Math.abs(Math.sin(o * 30))),
      (r.glow = 2.6 * Math.exp(-o * 2.2)),
      (r.sq = -0.2 * Math.exp(-o * 7) * Math.cos(o * 26)),
      o > 0.55 && o < 0.85 && (r.a = 0.34 * Math.sin(((o - 0.55) / 0.3) * Math.PI)),
      o > 0.6 &&
        !t.f[2] &&
        ((t.f[2] = 1),
        e.puffs.burst(r9, 5, t.v[1], {}),
        e.glow.burst(N.rune, 5, t.v[1], { ramp: i, k: 1.1 })));
  }
  let o = T5((a - 1.3) / 0.33);
  (X.set(n.x, n.y - 2.4 * o * o, n.z),
    T7(e, X, x5, r),
    o > 0 && !t.f[3] && ((t.f[3] = 1), B.dust(e, n, 7, 0.9)));
}
var n9 = A({
    tile: k.sun,
    ramp: `arcane`,
    life: [0.07, 0.09],
    s0: [0.42, 0.48],
    s1: [0.38, 0.44],
    add: 0.2,
    bright: 0.7,
    hold: 0.5,
    spin: 10,
    cool: 0,
  }),
  r9 = pm(P.smoke, {
    color: 6969990,
    v: [0.2, 0.7],
    vy: [0.8, 1.6],
    s0: [0.16, 0.24],
    s1: [0.4, 0.55],
    life: [0.5, 0.9],
    alpha: 0.65,
  }),
  i9 = j(N.flame, {
    shape: `ring`,
    r: [0.35, 0.6],
    s0: [0.36, 0.54],
    s1: [0.14, 0.2],
    vy: [1.4, 2.8],
    life: [0.3, 0.5],
    stretch: 0.4,
  }),
  a9 = j(N.drop, {
    ramp: `fire`,
    shape: `sphere`,
    v: [0.2, 0.9],
    vy: [0, 0.4],
    g: 11,
    life: [0.4, 0.7],
    s0: [0.09, 0.17],
    s1: [0.05, 0.08],
    add: 0.2,
    bright: 0.8,
  }),
  o9 = j(a9, {
    shape: `cone`,
    cone: 0.9,
    v: [3, 7],
    vy: [1, 3.4],
    life: [0.45, 0.8],
    s0: [0.13, 0.26],
    s1: [0.07, 0.12],
  }),
  s9 = j(a9, {
    shape: `up`,
    v: [6, 11],
    vy: [1, 3],
    life: [0.6, 1],
    s0: [0.14, 0.26],
    s1: [0.07, 0.12],
  }),
  c9 = ca({
    quad: 0,
    ramp: `ember`,
    bright: 0.85,
    base: 0.9,
    color: 1312774,
    life: 2.8,
    grow: 0.12,
    fade: 0.9,
    glowLife: 2.4,
  }),
  l9 = pm(P.fire, {
    v: [0.1, 0.5],
    vy: [0.1, 0.5],
    s0: [0.2, 0.3],
    s1: [0.12, 0.2],
    life: [0.22, 0.36],
    cool: 0.9,
  }),
  u9 = pm(P.fire, {
    v: [0, 0],
    vy: [0, 0],
    s0: [0.26, 0.38],
    s1: [0.5, 0.72],
    life: [0.34, 0.55],
    drag: 3,
    cool: 0.75,
  }),
  d9 = (e, t) => x5.setFromAxisAngle(h5.set(0.5, 0.3, 0.8).normalize(), e * t),
  f9 = wp(`fire`, {
    big: 0.6,
    lamp: 14,
    extra(e, t, n, r, i) {
      (X.copy(i),
        (X.y += 0.16),
        e.ting.tlava.draw(X, d9(t.t, 3 + 5 * r), 0.35 + 0.75 * E5(r * 1.15), 0.02, 0, 0, 0.3));
      for (let i = t.every(3, n, 7 + 10 * r); i > 0; i--) e.glow.burst(a9, 1, X, { k: 0.8 });
    },
  }),
  p9 = {
    start(e, t) {
      (t.v[3].copy(t.v[0]),
        t.trails.push(e.strips.trail().start(n7, 0.28, { w: 0.42, taper: 1, sub: 2 })),
        (t.light = e.light({ color: M.fire, intensity: 8, radius: 6, position: t.v[0] })));
    },
    tick(e, t, n) {
      let r = t.v[0];
      (X.copy(r),
        e.ting.tlava.draw(X, d9(t.t, 13), 1.35, 0.04, 0, 0, 0.3),
        t.trails[0]?.point(r.x, r.y, r.z),
        t.light.position.copy(r),
        (t.light.position.y += 0.4));
      for (let i = t.every(0, n, 55), a = 0; a < i; a++)
        (f5.lerpVectors(t.v[3], r, (a + T()) / i), e.puffs.burst(l9, 1, f5, {}));
      for (let i = t.every(1, n, 46); i > 0; i--) e.glow.burst(a9, 1, r, {});
      for (let i = t.every(2, n, 20); i > 0; i--) e.glow.burst(N.ember, 1, r, { k: 1.2 });
      t.v[3].copy(r);
    },
  },
  m9 = A({
    tile: k.drop,
    ramp: `life`,
    shape: `ring`,
    r: [0.25, 0.6],
    v: [0.6, 1.8],
    vy: [2.4, 4.6],
    g: 8,
    drag: 0.7,
    life: [0.55, 0.85],
    s0: [0.1, 0.18],
    s1: [0.07, 0.11],
    rot: 0,
    add: 0.2,
    hold: 0.6,
    cool: 0.1,
  });
function h9(e, t, n) {
  e.floor(n.root, f5);
  for (let t = 0; t < 2; t++)
    B.wave(e, f5, 2.5 - t * 0.3, 0.5, `life`, {
      h: 0.95 - t * 0.25,
      wave: 0.7,
      lean: -0.3,
      life: 0.34,
      delay: t * 0.09,
      warp: t ? 0 : 0.2,
      alpha: 0.8,
      pow: 1.5,
      bright: 0.55,
    });
  (B.wave(e, f5, 2.6, 0.5, `spirit`, { w: 0.5, life: 0.34, warp: 0, pow: 1.5, bright: 0.5 }),
    e.after(0.24, g9, e, n));
}
function g9(e, t) {
  (e.floor(t.root, f5), e.glow.burst(m9, 18, f5, { k: t.k }));
  for (let n = 0; n < 3; n++)
    e.strips
      .shape()
      .helix(n ? r7 : i7, 0.6, b5, 0.6 * t.k, t.h * (0.8 + 0.18 * n), 0.9, 0.17, {
        phase: n * 2.094,
        len: 0.6,
      })
      .attach(t.p[0]);
  (e.glow.burst(N.halo, 1, t.p[1], { ramp: w.life, k: 1.1 * t.k, life: 1.4 }),
    e.skins.flash(t.view, Cs.life, 0.9, 0.6),
    e.flash(z(e, t, 1, 0.8, X), M.life, 12, 5, 0.45));
}
var _9 = 0.17,
  v9 = j(N.leaf, {
    shape: `sphere`,
    v: [1.4, 3],
    vy: [0.6, 1.8],
    life: [0.7, 1.2],
    s0: [0.13, 0.2],
    s1: [0.09, 0.13],
  }),
  y9 = A({
    tile: k.sunrays,
    ramp: `life`,
    life: [0.45, 0.45],
    s0: [0.35, 0.35],
    s1: [0.8, 0.8],
    sizePow: 3,
    spin: 1.4,
    add: 0.25,
    hold: 0.3,
    cool: 0.3,
  });
function b9(e, t, n) {
  for (let r = 0; r < 3; r++) {
    let i = T5((t.t - (n * r) / 3) / 0.15300000000000002);
    if ((X.lerpVectors(t.v[0], t.v[1], i), (X.y += 4 * i * (1 - i) * t.f[0]), !r))
      for (let e = 0; e < 3; e++) {
        let n = i * 9 + e * 3.1416,
          r = e ? 0.3 * Math.sin(Math.PI * i) : 0;
        (f5.copy(X).addScaledVector(t.v[2], Math.cos(n) * r),
          (f5.y += Math.sin(n) * r),
          t.a.tr[e].point(f5.x, f5.y, f5.z));
      }
    (e.glow.burst(N.leaf, 1, X, { k: 0.9, speed: 0.5 }),
      e.glow.burst(N.glint, 1, X, { ramp: w.life, k: 1.2, speed: 0.4 }));
  }
}
function x9(e, t, n) {
  let r = z(e, n, 1, 0.5, m5);
  (e.glow.burst(y9, 1, r, { k: n.k }),
    e.glow.burst(v9, 14, n.p[1], {}),
    e.glow.burst(N.ringUp, 1, r, { ramp: w.life, k: 0.9 * n.k }),
    hg(e, n, 0.72),
    e.skins.flash(n.view, Cs.life, 1, 0.6),
    e.feel(r, 0.15, null, n.id));
}
var S9 = (e, t, n, r, i) => {
    let a = e.dir,
      o = t ? 1 : -1,
      s = -a.x * 0.85 + a.z * o * 1,
      c = -a.z * 0.85 - a.x * o * 1,
      l = 1.24;
    return i
      .makeTranslation(e.root.x + s * n * e.k, e.root.y + r, e.root.z + c * n * e.k)
      .multiply(w5.makeScale(l, l, l))
      .multiply(C9.makeTranslation(-e.root.x, -e.root.y, -e.root.z));
  },
  C9 = new Et(),
  w9 = pm(P.frost, {
    color: 0x9fe6ea,
    v: [0.1, 0.5],
    vy: [0.1, 0.5],
    s0: [0.2, 0.3],
    s1: [0.45, 0.65],
    life: [0.6, 1],
    alpha: 0.35,
  }),
  T9 = j(N.wisp, {
    ramp: `spirit`,
    shape: `ring`,
    r: [0.2, 0.5],
    life: [0.5, 0.9],
    s0: [0.2, 0.32],
    s1: [0.1, 0.14],
    add: 0.3,
    vy: [0.6, 1.4],
  }),
  E9 = {
    start(e, t) {
      let n = t.a;
      if ((e.floor(n.root, p5), !t.again)) {
        B.wave(e, p5, 0.4, 2.8, `spirit`, { w: 0.45, life: 0.5, warp: 0.25 });
        for (let t = 0; t < 2; t++) {
          let r = n.dir,
            i = t ? 1 : -1;
          (X.set(p5.x + (-r.x * 0.85 + r.z * i) * n.k, p5.y + 0.1, p5.z + (-r.z * 0.85 - r.x * i) * n.k),
            e.puffs.burst(w9, 5, X, {}),
            e.glow.burst(T9, 9, X, { k: 1.3 }),
            e.circles.put(L.nature, X.x, X.y, X.z, 0.9, { life: 0.9 }));
        }
        (e.skins.flash(n.view, Cs.spirit, 1, 0.6),
          e.flash(n.p[1], M.spirit, 12, 5, 0.4),
          e.feel(p5, 0.2, n.id, n.id, { punch: 1.5 }));
      }
    },
    tick(e, t, n) {
      let r = t.a,
        i = E5(t.t / 0.45),
        a = T5((t.dur - t.t) / 0.7);
      for (let o = 0; o < 2; o++) {
        (S9(r, o, 1, -1.5 * r.k * (1 - i) + 0.05 * Math.sin(t.t * 2.2 + o * 2), C5),
          e.ting.kopi.elder(
            r.view.root,
            o,
            C5,
            (1.75 + 0.3 * Math.sin(t.t * 3 + o)) * i,
            0.16 + 0.5 * (1 - a),
            w.spirit,
          ));
        for (let i = t.every(o, n, 5); i > 0; i--)
          (X.setFromMatrixPosition(
            w5.copy(C5).multiply(C9.makeTranslation(r.root.x, r.root.y, r.root.z)),
          ),
            e.glow.burst(T9, 1, X, { k: 0.9 }));
      }
    },
    end(e, t, n) {
      let r = t.a,
        i = n !== `expired` && n !== `dispel` && n !== `stolen` && n !== `dead`;
      e.ting.play(
        i ? 0.32 : 0.45,
        (e, t) => {
          let n = t.t / t.dur;
          for (let t = 0; t < 2; t++)
            (S9(r, t, i ? 1 - E5(n) : 1, i ? 0 : 0.5 * n, C5),
              e.ting.kopi.elder(
                r.view.root,
                t,
                C5,
                i ? 2.2 * (1 - n * n) : 1.6 * (1 - n),
                i ? 0.16 : 0.3 + 0.7 * n,
                w.spirit,
              ));
        },
        null,
        i
          ? (e) => {
              (z(e, r, 1, 0.5, X),
                B.impact(e, X, `spirit`, 0.7, { sparks: 0, ring: !0, light: 14 }),
                e.glow.burst(T9, 14, r.p[0], { k: 1.4 }),
                e.skins.flash(r.view, Cs.spirit, 0.6, 0.35));
            }
          : null,
      );
    },
  },
  eS = A({
    tile: k.drop,
    ramp: `spirit`,
    shape: `ring`,
    r: [0.3, 0.6],
    v: [0, 0.1],
    vy: [-2.4, -1.4],
    life: [0.35, 0.55],
    s0: [0.09, 0.15],
    s1: [0.07, 0.1],
    rot: 0,
    add: 0.2,
    hold: 0.6,
  });
function tS(e, t) {
  let { t: n } = t.a,
    r = E5((t.t - 0.1) / 0.5);
  (X.copy(n.p[3]),
    (X.y += 0.2),
    f5.copy(n.p[0]),
    (f5.y += 0.3),
    X.lerp(f5, r),
    z(e, X, 0, 0.55 * n.k, p5),
    e.setAnchor(t.f[0], p5),
    m5.copy(n.p[3]));
  for (let t = 0; t < 2; t++) e.glow.burst(eS, 1, m5, { k: n.k });
}
var nS = j(N.leaf, {
    shape: `cone`,
    cone: 0.35,
    v: [5, 10],
    vy: [0, 0.8],
    g: 0,
    drag: 1.4,
    life: [0.35, 0.6],
    s0: [0.1, 0.16],
    s1: [0.06, 0.1],
  }),
  rS = pm(P.step, {
    v: [2, 5],
    vy: [0.1, 0.8],
    s0: [0.14, 0.22],
    s1: [0.4, 0.6],
    life: [0.35, 0.6],
    shape: `cone`,
    cone: 0.4,
  }),
  iS = 0.16;
function aS(e, t) {
  let { t: n, id: r } = t.a,
    i = t.v[1],
    [, a] = a5(r);
  if (t.t < iS) {
    (z(e, n, 1, 0.5 * n.k, X),
      X.addScaledVector(i, (0.25 * t.t) / iS),
      (X.y += Math.sin(t.t * 95) * 0.06),
      t.v[0].copy(X),
      e.setAnchor(t.f[0], X),
      e.glow.burst(nS, 1, n.p[1], { dir: i }));
    return;
  }
  t.f[1] ||
    ((t.f[1] = 1),
    t.v[2].copy(t.v[0]),
    (t.a.tr = e.strips.trail().start(I(F.tail, a, { add: 0.2 }), 0.32, { w: 0.26, taper: 1, sub: 3 })),
    e.glow.burst(nS, 14, n.p[1], { dir: i }),
    e.puffs.burst(rS, 7, n.p[1], { dir: i }),
    e.glow.burst(N.dash, 7, t.v[0], { ramp: w[a], k: 0.8 }),
    e.warps.put(t.v[0].x, t.v[0].y, t.v[0].z, 0.2, 1.7, 0.3, 0.5));
  let o = (t.t - iS) / 0.59,
    s = 1 - (1 - o) ** 2;
  (X.copy(t.v[2]).addScaledVector(i, 3.4 * s),
    (X.y += 0.9 * Math.sin(o * 2.2) + 0.12 * Math.sin(o * 17)),
    t.v[0].copy(X),
    e.setAnchor(t.f[0], X),
    t.a.tr.point(X.x, X.y, X.z),
    e.glow.burst(N.geo, 1, X, { ramp: w[a], k: 0.6 }));
}
var oS = 9065008,
  sS = j(N.leaf, { v: [0.3, 1], vy: [0.8, 2], life: [0.7, 1.1] }),
  cS = (e, t, n, r, i, a) => {
    (x5.setFromAxisAngle(_5, -n).multiply(S5.setFromAxisAngle(y5, r)),
      e.ting.trot.draw3(t, x5, a, Math.max(0.01, a * i), a, 0, 0, 0, t7(n)));
  };
function lS(e, t) {
  (e.floor(t.root, p5),
    e.ting.play(1.25, uS).v[0].copy(p5),
    B.wave(e, p5, 0.5, 4, `leaf`, { w: 0.5, life: 0.36, warp: 0.35, bright: 0.55 }),
    B.dust(e, p5, 12, 1.1, { ring: !0 }),
    e.debris.burst(14, p5, { color: oS, speed: [2, 5], up: [2, 5], r: 1.2, long: 1.6 }),
    e.ground.put(L.crack, p5.x, p5.y, p5.z, 3.2, { life: 3.4 }),
    e.feel(p5, 0.45, null, t.id, { punch: 1.6 }));
}
function uS(e, t) {
  let n = t.v[0];
  for (let r = 0; r < 9; r++) {
    let i = (r / 9) * 6.283 + t7(r) * 0.5,
      a = 1.9 + t7(r + 20) * 1.8,
      o = t.t - (a - 1.5) * 0.045;
    if (o < 0) continue;
    let s = e7(o / 0.2) * (1 - E5((o - 0.65) / 0.45));
    s < 0.02 ||
      (X.set(n.x + Math.cos(i) * a, 0, n.z + Math.sin(i) * a),
      (X.y = e.gy(X.x, X.z) - 0.05),
      cS(e, X, i + 3.14, Math.sin(t.t * 13 + r) * 0.1, s, 0.85 + 0.5 * t7(r + 7)));
  }
}
var dS = {
    start(e, t) {
      let n = t.a;
      (e.floor(n.root, p5),
        e.ting.shade(t, p5, 0.95 * n.k, t.dur + 0.2),
        B.dust(e, p5, 6, 0.8),
        e.debris.burst(8, p5, { color: oS, long: 1.6, r: 0.5 }),
        e.glow.burst(sS, 7, p5, {}),
        e.feel(p5, 0.35, t.src?.id, n.id, { punch: 1.2 }));
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.dur - t.t;
      e.floor(r.root, p5);
      for (let n = 0; n < 6; n++) {
        let a = t.t - n * 0.025,
          o = (n / 6) * 6.283 + 0.3,
          s = e7(a / 0.22),
          c = i < 0.6 ? Math.sin(t.t * 60 + n) * 0.06 : 0;
        if (a <= 0) continue;
        let l = (0.42 + 0.12 * t7(n)) * r.k;
        (X.set(p5.x + Math.cos(o) * l, p5.y - 0.05, p5.z + Math.sin(o) * l),
          cS(
            e,
            X,
            o,
            0.05 * Math.sin(t.t * 2 + n) + c + 0.12 * (1 - T5(a / 0.35)),
            s,
            (0.95 + 0.3 * t7(n + 3)) * Math.max(0.8, r.k),
          ));
      }
      for (let r = t.every(0, n, 4); r > 0; r--) e.glow.burst(sS, 1, p5, { k: 0.8 });
    },
    end(e, t) {
      let n = t.a,
        r = e.ting.play(0.3, (e, t) => {
          let r = 1 - E5(t.t / 0.3);
          for (let i = 0; i < 6; i++) {
            let a = (i / 6) * 6.283 + 0.3,
              o = (0.42 + 0.12 * t7(i)) * n.k * (1 + 0.4 * (1 - r));
            (X.set(t.v[0].x + Math.cos(a) * o, t.v[0].y - 0.05, t.v[0].z + Math.sin(a) * o),
              cS(e, X, a, -0.5 * (1 - r), r, (0.95 + 0.3 * t7(i + 3)) * Math.max(0.8, n.k)));
          }
        });
      (e.floor(n.root, r.v[0]),
        e.debris.burst(12, X.copy(r.v[0]).setY(r.v[0].y + 0.4), {
          color: oS,
          long: 2.2,
          size: [0.06, 0.13],
          speed: [1.5, 4],
        }),
        e.glow.burst(N.leaf, 10, X, {}));
    },
  },
  fS = 5,
  pS = (e, t, n, r, i, a, o, s, c = 1) => {
    let l = r + (n / fS) * 6.283,
      u = Math.max(0, fp(e, t, Math.cos(l), Math.sin(l)) + 0.15);
    ((c *= 1 - 0.62 * Math.min(1, u * 1.3)),
      X.set(t.root.x + Math.cos(l) * i, t.p[0].y + a, t.root.z + Math.sin(l) * i),
      x5.setFromAxisAngle(_5, -l).multiply(S5.setFromAxisAngle(y5, o)),
      e.ting.tribbe.draw(X, x5, c * t.h * 0.62, 0, s, w.spirit, n * 0.17));
  },
  mS = {
    start(e, t) {
      let n = t.a;
      ((t.hitSeen = n.lastHit), e.floor(n.root, p5));
      for (let n = 0; n < 2; n++)
        t.trails.push(e.strips.trail().start(i7, 0.45, { w: 0.13, taper: 1, sub: 3 }));
      (e.skins.on(n.view, mS, Cs.spirit, { rank: 2, gain: 0.45, rate: 6 }),
        t.again ||
          (B.wave(e, p5, 3, 0.7, `spirit`, { w: 0.5, life: 0.3, warp: 0.3, pow: 1.3, bright: 0.55 }),
          e.glow.burst(T9, 14, p5, { k: 1.4 }),
          e.after(0.2, hS, e, n)));
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.t * 0.55,
        a = T5((t.dur - t.t) / 0.4);
      (r.lastHit !== t.hitSeen &&
        ((t.hitSeen = r.lastHit),
        (t.f[0] = 1),
        z(e, r, 1, 0.7, f5),
        e.glow.burst(N.ringUp, 1, f5, { ramp: w.spirit, k: 0.9 }),
        e.glow.burst(N.dash, 6, f5, { ramp: w.spirit, k: 0.8 })),
        (t.f[0] *= Math.exp(-n * 6)));
      for (let n = 0; n < fS; n++) {
        let a = e7((t.t - n * 0.03) / 0.24);
        t.t < n * 0.03 ||
          pS(
            e,
            r,
            n,
            i,
            (2.1 - 1.52 * a) * r.k,
            (0.5 - 0.42 * a) * r.k + 0.04 * Math.sin(t.t * 2.4 + n),
            0.5 * (1 - a) - 0.03,
            0.55 + 1.8 * t.f[0] + 0.15 * Math.sin(t.t * 3 + n),
            1,
          );
      }
      t.trails.forEach((n, i) => {
        let a = -t.t * 4.2 + i * 3.1416,
          o = 0.78 * r.k;
        n.point(
          r.root.x + Math.cos(a) * o,
          r.p[0].y +
            (0.75 + 0.42 * Math.sin(t.t * 2 + i * 3)) *
              r.k *
              (1 - 0.8 * Math.max(0, fp(e, r, Math.cos(a), Math.sin(a)))),
          r.root.z + Math.sin(a) * o,
        );
      });
      for (let i = t.every(0, n, 5 * a); i > 0; i--)
        e.glow.burst(T9, 1, pp(e, r.p[0], 0.45, X), { k: 0.8 });
    },
    end(e, t) {
      let n = t.a,
        r = t.t * 0.55;
      (e.skins.off(n.view, mS, 6),
        e.ting.play(0.34, (e, t) => {
          let i = t.t / 0.34;
          for (let t = 0; t < fS; t++)
            pS(
              e,
              n,
              t,
              r,
              (0.58 + 1.3 * i) * n.k,
              (0.08 + 0.7 * i) * n.k,
              0.9 * i,
              0.6 + 2 * i,
              1 - i * i * 0.96,
            );
        }),
        e.floor(n.root, p5),
        B.wave(e, p5, 0.5, 2.4, `spirit`, { w: 0.35, life: 0.35, warp: 0.2 }),
        e.glow.burst(T9, 9, p5, { k: 1.1 }));
    },
  };
function hS(e, t) {
  (z(e, t, 1, 0.6, X),
    e.glow.burst(N.ringUp, 1, X, { ramp: w.spirit, k: 1.2 * t.k }),
    e.glow.burst(N.glint, 12, t.p[1], { ramp: w.spirit, k: 1.2 }),
    e.floor(t.root, p5),
    B.dust(e, p5, 5, 0.8),
    e.flash(X, M.spirit, 14, 5, 0.3),
    e.feel(X, 0.3, t.id, t.id, { punch: 1.8 }));
}
var gS = (e) => (t, n) => {
    (B.impact(t, n.p[4], e, 0.4, { sparks: 0, light: 8 }),
      t.glow.burst(N.glint, 6, n.p[4], { ramp: w[e] }));
  },
  _S = {
    flammestot: {
      release(e, t, n) {
        if ((yp(t, X), B.impact(e, X, `fire`, 0.45, { sparks: 5, star: N.sun, light: 8 }), n)) {
          (e.floor(n.root, f5), (f5.y += 0.2));
          for (let t = 0; t < 2; t++)
            e.strips
              .shape()
              .cork(n7, 0.22, X, f5, 0.1, 0.42, 1.4, 0.3, { phase: t * 3.1416, len: 0.55 });
        }
      },
      hit: function (e, t, n) {
        e.floor(n.root, f5);
        for (let t = 0; t < 3; t++)
          e.strips
            .shape()
            .helix(n7, 0.5, b5, 0.72 * n.k, n.h * 1.15, 1.35, 0.24, {
              phase: t * 2.094,
              r1: 0.3 * n.k,
              len: 0.55,
            })
            .attach(n.p[0]);
        (e.glow.burst(i9, 12, f5, { k: n.k }), e.glow.burst(N.ember, 14, n.p[1], { k: 1.3 }));
        let r = z(e, n, 1, 0.5, X);
        (B.impact(e, r, `fire`, 0.55, { sparks: 6, star: N.sun, light: 16 }),
          B.wave(e, f5, 0.3, 1.9, `fire`, { w: 0.35, life: 0.32, warp: 0.25, bright: 0.5 }),
          e.ground.put(L.scorch, f5.x, f5.y, f5.z, 1.2),
          e.feel(r, 0.45, t.id, n.id, { punch: 1.8 }));
      },
      dot: o7.dot,
    },
    lavaskudd: {
      cast: f9,
      release(e, t) {
        (yp(t, X),
          B.impact(e, X, `fire`, 0.5, { sparks: 5, star: N.sun, light: 8 }),
          e.glow.burst(o9, 7, X, { dir: t.dir, k: 0.7 }));
      },
      fly: p9,
      hit: function (e, t, n, r) {
        let i = z(e, n, 1, 0.45, p5),
          a = r.crit,
          o = e.engine.camera.quaternion,
          s = n.p[1];
        (df(s, t.p[1], h5).setY(0.35).normalize(),
          e.floor(n.root, m5),
          e.debris.burst(a ? 16 : 10, i, {
            color: 3810850,
            hot: 1.5,
            size: [0.09, 0.2],
            speed: [2.5, 6],
            up: [2, 6],
            life: [1, 1.7],
          }),
          e.glow.burst(o9, a ? 16 : 12, i, { dir: h5 }),
          e.ground.put(c9, m5.x, m5.y, m5.z, a ? 2.1 : 1.4),
          B.impact(e, i, `fire`, a ? 0.6 : 0.5, { sparks: 0, star: N.sun, light: 12 }));
        for (let t = 0; t < (a ? 12 : 9); t++) {
          let n = (t / (a ? 12 : 9)) * 6.283 + D(0.5);
          g5.set(Math.cos(n), Math.sin(n) * 0.9 + 0.15, -0.6).applyQuaternion(o);
          let r = E(1.4, 3.8) * (a ? 1.4 : 1),
            i = E(0.5, 0.95);
          e.puffs.put(
            u9,
            s.x + g5.x * i,
            s.y + g5.y * i,
            s.z + g5.z * i,
            g5.x * r,
            g5.y * r + 0.5,
            g5.z * r,
            E(0.65, 1.3),
          );
        }
        if (a) {
          (f5.set(m5.x, m5.y + 0.25, m5.z), e.glow.burst(s9, 22, f5, {}));
          for (let t = 0; t < 6; t++) {
            let r = (t - 2.5) * 0.42;
            (g5
              .set(Math.sin(r) * 1.7, Math.cos(r) * 2.1, -0.35)
              .applyQuaternion(o)
              .add(s),
              X.copy(s).addScaledVector(_5, -0.4 * n.k),
              e.strips.shape().beam(n7, 0.34, X, g5, 0.26, { w1: 0.03, open: 0.3 }));
          }
          (B.wave(e, m5, 0.4, 3.6, `fire`, { w: 0.6, life: 0.36, warp: 0.5, bright: 0.5 }),
            B.wave(e, m5, 0.4, 2.4, `ember`, { w: 0.4, life: 0.32, warp: 0, delay: 0.06, bright: 0.5 }),
            e.feel(i, 0.8, t.id, n.id, { punch: 3.4, dur: 0.42 }));
        } else e.feel(i, 0.5, t.id, n.id, { punch: 2.2 });
      },
    },
    livsbolge: {
      release(e, t, n) {
        if ((yp(t, X), B.impact(e, X, `life`, 0.45, { sparks: 0, light: 8 }), n && n !== t))
          for (let t = 0; t < 2; t++)
            e.strips
              .shape()
              .cork(t ? r7 : i7, 0.24, X, n.p[1], 0.1, 0.5, 1.2, 0.16, { phase: t * 3.1416, len: 0.6 });
      },
      heal(e, t, n, r) {
        r.dot ? s7.heal(e, t, n) : h9(e, t, n);
      },
    },
    kjedehjelp: {
      cast: Ep.life,
      release(e, t) {
        (yp(t, X),
          B.impact(e, X, `life`, 0.6, { sparks: 0, ring: !0, light: 12 }),
          e.glow.burst(v9, 8, X, {}));
      },
      hop: function (e, t, n) {
        if (t === n) return;
        let r = e.ting.play(
          _9,
          b9,
          {
            tr: [0, 1, 2].map((t) =>
              e.strips
                .trail()
                .start(t ? r7 : I(F.tail, `holy`, { add: 0.3, alpha: 0.9 }), 0.62, {
                  w: t ? 0.13 : 0.24,
                  taper: 1,
                  sub: 4,
                }),
            ),
          },
          (e, t) => {
            for (let e of t.a.tr) e.stop();
          },
        );
        (yp(t, r.v[0]),
          t.u.cast || r.v[0].copy(t.p[1]),
          r.v[1].copy(n.p[1]),
          (r.f[0] = 0.5 + 0.13 * r.v[0].distanceTo(r.v[1])),
          df(r.v[0], r.v[1], h5),
          r.v[2].set(-h5.z, 0, h5.x));
      },
      heal(e, t, n) {
        e.after(0.14, x9, e, t, n);
      },
    },
    forfedre: {
      release(e, t) {
        (yp(t, X), e.glow.burst(T9, 6, X, {}));
      },
    },
    rens: {
      release(e, t, n) {
        (yp(t, X),
          B.impact(e, X, `spirit`, 0.4, { sparks: 0, light: 8 }),
          n &&
            n !== t &&
            (f5.copy(n.p[3]),
            (f5.y += 0.3),
            e.strips.shape().cork(i7, 0.22, X, f5, 0.05, 0.2, 1.4, 0.13, { len: 0.6 })));
      },
      lift: function (e, t, n, r) {
        let i = e.ting.play(0.62, tS, { t: n, id: r.aura }, (e, t) => {
          let [, n] = a5(t.a.id);
          (e.floor(t.a.t.root, f5),
            B.wave(e, f5, 0.3, 1.9, n, { w: 0.35, life: 0.36, warp: 0.15, bright: 0.5 }),
            u5(e, X.set(f5.x, f5.y + 0.35, f5.z), t.a.id, 0.85));
        });
        (X.copy(n.p[3]),
          (X.y += 0.2),
          (i.f[0] = c5(e, X, r.aura, { size: 0.34 * Math.max(0.9, n.k), life: 0.62 })));
        for (let t = 0; t < 4; t++)
          e.strips
            .shape()
            .helix(t % 2 ? r7 : i7, 0.62, b5, 0.62 * n.k, n.h * 1.2, 0.8, 0.2, {
              phase: t * 1.571,
              len: 0.65,
              down: !0,
              delay: t * 0.03,
            })
            .attach(n.p[0]);
        (e.skins.flash(n.view, Cs.spirit, 0.9, 0.6), e.flash(z(e, n, 2, 0.6, f5), M.spirit, 10, 4, 0.4));
      },
    },
    utrensk: {
      release(e, t) {
        (yp(t, X),
          B.impact(e, X, `wind`, 0.45, { sparks: 0, light: 8 }),
          e.glow.burst(N.leaf, 6, X, {}));
      },
      lift: function (e, t, n, r) {
        let i = e.ting.play(0.75, aS, { t: n, id: r.aura, tr: null }, (e, t) => {
          (t.a.tr?.stop(), u5(e, t.v[0], t.a.id, 1.1));
        });
        (ff(t.p[1], n.p[1], i.v[1]),
          z(e, n, 1, 0.5 * n.k, i.v[0]),
          (i.f[0] = c5(e, i.v[0], r.aura, { size: 0.36 * Math.max(0.9, n.k), life: 0.75 })),
          yp(t, X),
          f5.copy(n.p[1]).addScaledVector(i.v[1], 3.6));
        for (let t = 0; t < 4; t++)
          e.strips
            .shape()
            .cork(a7, 0.42, X, f5, 0.15, 0.85, 1.6, 0.17, {
              phase: t * 1.571,
              len: 0.5,
              delay: t * 0.025,
            });
        (e.skins.flash(n.view, Cs.white, 0.8, 0.3), e.feel(n.p[1], 0.35, t.id, n.id, { punch: 1.4 }));
      },
    },
    lenketotem: { release: gS(`steel`), zone: p7 },
    vekketotem: {
      release: gS(`spirit`),
      zone: v7,
      lift: function (e, t, n, r) {
        (X.copy(n.p[3]),
          (X.y += 0.25 * n.k),
          u5(e, X, r.aura, 1.2),
          e.glow.burst(h7, 1, X, { k: 0.55, ramp: w.spirit }),
          e.strips
            .shape()
            .helix(i7, 0.45, b5, 0.55 * n.k, n.h * 1.1, 1.3, 0.11, { len: 0.5 })
            .attach(n.p[0]),
          e.skins.flash(n.view, Cs.spirit, 1, 0.5),
          e.feel(X, 0.3, null, n.id, { punch: 1.4 }));
      },
    },
    slukertotem: { release: gS(`arcane`), zone: E7 },
    rotgrep: {
      release(e, t, n) {
        if (
          (yp(t, X),
          B.impact(e, X, `leaf`, 0.45, { sparks: 0, light: 8 }),
          e.glow.burst(N.leaf, 8, X, {}),
          !n)
        )
          return;
        df(t.p[0], n.p[0], h5);
        let r = t.p[0].distanceTo(n.p[0]);
        for (let n = 1; n < 9; n++)
          (f5.copy(t.p[0]).addScaledVector(h5, (r * n) / 9),
            (f5.y = e.gy(f5.x, f5.z) + 0.05),
            e.puffs.burst(P.step, 2, f5, { k: 1.4, delay: n * 0.013 }),
            e.debris.burst(1, f5, {
              color: oS,
              delay: n * 0.013,
              long: 1.6,
              up: [1.5, 3],
              speed: [0.4, 1.2],
            }));
        e.after(0.12, lS, e, n);
      },
    },
    andeskall: {
      release(e, t) {
        e.glow.burst(T9, 6, t.p[1], {});
      },
    },
  },
  vS = {
    flammestot: o7.aura,
    livsbolge: s7.aura,
    lenketotem: m7,
    forfedre: E9,
    rotgrep: dS,
    andeskall: mS,
  },
  yS =
    (e = 1.4) =>
    ({ sim: t, place: n, he: r }) => {
      let i = t.zones[0];
      i && n(r.id, i.pos.x + e, i.pos.z, -1.57);
    },
  bS =
    (e, t) =>
    ({ S: n, he: r, me: i, pal: a, sim: o }) => {
      let s = a ?? r;
      ((r) =>
        n.vfx.onEvent(
          { t: o.time, pos: { ...s.pos }, src: i.id, dst: s.id, aura: e, ability: t, ...r },
          o,
        ))({ type: `dispel` });
    },
  xS = {
    flammestot: { d: 7, t: [0.08, 0.15, 0.2, 0.28, 0.4, 0.6, 1.1, 3] },
    lavaskudd: {
      d: 8,
      t: [0.7, 1.4, 1.6, 1.72, 1.8, 4, 4.06, 4.2],
      at: [
        [
          3.95,
          ({ fake: e, me: t, he: n }) =>
            e({
              type: `damage`,
              src: t.id,
              dst: n.id,
              ability: `lavaskudd`,
              school: `ild`,
              amount: 1480,
              crit: !0,
              heavy: !0,
            }),
        ],
      ],
    },
    livsbolge: { d: 7, heal: 1, w: 6, t: [0.06, 0.13, 0.2, 0.28, 0.38, 0.55, 1.3, 4] },
    kjedehjelp: {
      d: 9,
      heal: 1,
      w: 8,
      foe: `human-paladin`,
      t: [1.2, 2.06, 2.14, 2.22, 2.3, 2.42, 2.7, 3.2],
    },
    forfedre: {
      d: 5,
      foe: `human-paladin`,
      t: [0.1, 0.25, 0.5, 1.5, 3.03, 3.2, 3.32, 3.45],
      then: [[3, `helbredelse`]],
    },
    rens: {
      d: 7,
      heal: 1,
      w: 6,
      t: [0.06, 0.15, 0.25, 0.35, 0.48, 0.6, 0.7, 0.95],
      at: [[0.02, bS(`ildkule`, `rens`)]],
    },
    utrensk: {
      d: 7,
      foe: `human-paladin`,
      t: [0.05, 0.13, 0.2, 0.3, 0.42, 0.55, 0.72, 0.95],
      at: [[0.02, bS(`gyllenvrede`, `utrensk`)]],
    },
    lenketotem: { d: 7, up: 1, t: [0.1, 0.3, 0.6, 1.5, 3.2, 3.65, 3.9, 4.6], at: [[2.9, yS(0.7)]] },
    vekketotem: {
      d: 6,
      w: 9,
      up: 1,
      heal: 1,
      t: [0.1, 0.35, 1.9, 2.08, 2.2, 2.45, 3.3, 5.98],
      at: [[2.02, bS(`forvandling`, `vekketotem`)]],
    },
    slukertotem: {
      d: 7,
      foe: `gnome-mage`,
      t: [0.12, 0.4, 1.4, 2, 2.12, 2.3, 2.6, 3.3],
      at: [[0.35, ({ press: e, he: t, me: n }) => e(t, `frostbolt`, n)]],
    },
    rotgrep: { d: 7, t: [0.1, 0.16, 0.22, 0.32, 0.6, 1.6, 3.1, 3.3], extra: 1 },
    andeskall: {
      d: 3,
      foe: `human-paladin`,
      t: [0.06, 0.14, 0.25, 0.8, 1.24, 1.4, 5.95, 6.15],
      hits: [1.1],
    },
  },
  SS = e({ abilities: () => cT, auras: () => lT, plan: () => uT }),
  CS = O(),
  wS = O(),
  TS = O(),
  ES = O(),
  eC = O(),
  tC = O(),
  nC = O(0, 1, 0),
  rC = O(),
  iC = (e) => {
    let t = Math.min(1, Math.max(0, e));
    return t * t * (3 - 2 * t);
  },
  aC = (e) => {
    let t = Math.min(1, Math.max(0, e)) - 1;
    return 1 + 2.6 * t * t * t + 1.6 * t * t;
  },
  oC = (e, t, n) => ((e.glow.pool.f[t + 10] = n), t),
  sC = (e, t) => (
    (e.f[15] += e.a.moved ?? 0),
    e.f[15] < t ? !1 : ((e.f[15] = 0), e.a.u.grounded !== !1)
  ),
  cC = A({
    tile: k.blade,
    ramp: `steel`,
    life: [1, 1],
    s0: [1, 1],
    add: 0.05,
    hold: 0.97,
    rot: 0,
    cool: 0,
    fadeIn: 0.001,
    bright: 1.15,
  }),
  lC = I(F.tail, `steel`, { alpha: 0.8, add: 0.35 }),
  uC = j(N.drop, { v: [1, 3.4], vy: [0, 1.4], s0: [0.07, 0.13], s1: [0.04, 0.07] }),
  dC = j(N.drop, {
    shape: `ring`,
    v: [0, 0.3],
    vy: [0, 0.2],
    r: [0.02, 0.1],
    life: [0.35, 0.5],
    s0: [0.07, 0.11],
    s1: [0.04, 0.06],
  }),
  fC = {
    release(e, t) {
      e.after(
        0.1,
        (e, t) => {
          e.glow.burst(N.dash, 4, t.p[4], { k: 0.6, ramp: w.steel });
        },
        e,
        t,
      );
    },
    fly: {
      start(e, t) {
        let n = t.v[0];
        t.keep(e.glow.put(cC, n.x, n.y, n.z, 0, 0, 0, 0.36, 0, 0, -1, 9), e.glow);
        for (let n = 0; n < 2; n++)
          t.trails.push(e.strips.trail().start(lC, 0.13, { w: n ? 0.05 : 0.09, taper: 1, sub: 4 }));
      },
      tick(e, t) {
        let n = t.v[0],
          r = t.kept[0],
          i = -t.t * 34;
        (e.glow.move(r.o, r.born, n.x, n.y, n.z, 0.38, i),
          eC.crossVectors(t.v[1], nC).normalize(),
          tC.crossVectors(eC, t.v[1]),
          CS.copy(n)
            .addScaledVector(tC, 0.07 * Math.cos(i))
            .addScaledVector(t.v[1], -0.2),
          t.trails[0].point(CS.x, CS.y, CS.z),
          t.trails[1].point(n.x, n.y, n.z),
          t.every(0, 1 / 60, 24) && e.glow.burst(N.dash, 1, CS, { ramp: w.steel, k: 0.4 }));
      },
    },
    hit(e, t, n) {
      (df(t.p[1], n.p[1], wS), CS.copy(n.p[0]), (CS.y += 0.55 * n.k));
      let r = z(e, CS, 0, 0.4, TS);
      (B.impact(e, r, `steel`, 0.6, { dir: wS, sparks: 6, star: N.spike, light: 8 }),
        (wS.y = 0.5),
        e.glow.burst(uC, 13, r, { dir: wS }),
        oC(e, e.glow.put(N.cut, r.x, r.y, r.z, 0, 0, 0, 0.75, 0, 0, w.blood), 0.15),
        B.dust(e, n.p[0], 4, 0.6),
        e.feel(r, 0.3, t.id, n.id, { punch: 1.1 }));
    },
  },
  pC = {
    start(e, t) {
      let n = t.a,
        r = T() < 0.5 ? -1 : 1;
      ((t.f[0] = r),
        t.keep(
          oC(
            e,
            e.glow.put(cC, 0.2 * r * n.k, 0.62 * n.k, 0.2, 0, 0, 0, 0.44, n.a(0), 0, -1, t.dur - t.t),
            2.4 * r,
          ),
          e.glow,
        ),
        e.skins.on(n.view, pC, Cs.blood, { rank: 1, gain: 0.22, rate: 8 }));
    },
    tick(e, t, n) {
      let r = t.a;
      (CS.copy(r.p[0]), (CS.x += 0.1 * t.f[0] * r.k), (CS.y += 0.5 * r.k));
      for (let r = t.every(0, n, 9); r > 0; r--) e.glow.burst(dC, 1, CS, {});
      sC(t, 0.8) &&
        (e.floor(r.root, wS),
        e.ground.put(mC, wS.x + D(0.15), wS.y, wS.z + D(0.15), E(0.16, 0.26), { life: 2.4 }),
        e.puffs.burst(P.step, 2, wS, { k: 1.1 }));
    },
    end(e, t) {
      (e.skins.off(t.a.view, pC, 6),
        e.glow.burst(N.dash, 2, CS.copy(t.a.p[0]).setY(t.a.p[0].y + 0.5), { k: 0.4 }));
    },
  },
  mC = ca({
    quad: 2,
    ramp: `blood`,
    bright: 0,
    base: 0.85,
    color: 3801861,
    life: 2.6,
    grow: 0.1,
    fade: 1,
  }),
  hC = pm(P.shadow, {
    v: [0, 0.12],
    vy: [-0.02, 0.1],
    g: 0,
    drag: 0.6,
    shape: `ring`,
    r: [0.5, 0.64],
    yr: 0.08,
    swirl: 1.6,
    s0: [0.09, 0.13],
    s1: [0.16, 0.22],
    life: [0.6, 1],
    alpha: 0.55,
    soft: 0.45,
    fadeIn: 0.2,
  }),
  gC = A({
    tile: k.moon,
    ramp: `bone`,
    life: [1.1, 1.5],
    s0: [0.05, 0.08],
    s1: [0.1, 0.15],
    vy: [0.35, 0.55],
    v: [0, 0.15],
    turb: 0.2,
    rot: 0.3,
    add: 0.15,
    hold: 0.55,
    fadeIn: 0.2,
    cool: 0,
  }),
  _C = {
    release(e, t, n) {
      n && e.after(0.12, vC, e, t, n);
    },
  };
function vC(e, t, n) {
  let r = z(e, n, 2, 0.5, CS);
  (e.strips
    .shape()
    .slash(
      yC,
      0.3,
      wS.set(0, n.h * 0.9, 0),
      eC.set(1, 0.2, 0),
      tC.set(0, 0.1, 1),
      0.25 * n.k,
      0.62 * n.k,
      1.2,
      6.6,
      { sweep: 0.55 },
    )
    .attach(n.p[0]),
    e.puffs.burst(P.shadow, 3, n.p[2], { k: 0.34, life: 0.6 }),
    e.warps.put(r.x, r.y, r.z, 0.8, 0.2, 0.25, 0.3),
    e.feel(r, 0.3, t.id, n.id, { punch: 1.4 }));
}
var yC = I(F.wind, `shadow`, { alpha: 0.95, add: 0.1 });
A({
  tile: k.claw,
  ramp: `shadow`,
  life: [1, 1],
  s0: [1, 1],
  s1: [0.6, 0.6],
  sizePow: 4,
  add: 0,
  bright: 1.5,
  hold: 0.55,
  rot: 0,
  fadeIn: 0.03,
});
var bC = {
    start(e, t) {
      (B.emblem(e, t, k.moon, `bone`, { size: 0.3 }),
        e.skins.on(t.a.view, bC, Cs.night, { rank: 3, gain: 0.4, rate: 5 }),
        t.again ||
          B.wave(e, e.floor(t.a.root, CS), 1.6, 0.4, `shadow`, { w: 0.3, life: 0.4, warp: 0.1 }));
    },
    tick(e, t, n) {
      let r = t.a;
      for (let i = t.every(0, n, 11); i > 0; i--)
        e.puffs.burst(hC, 1, r.p[1], { anchor: r.a(1), k: Math.max(0.8, r.k) });
      for (let i = t.every(1, n, 1.9); i > 0; i--) e.glow.burst(gC, 1, r.p[3], {});
    },
    end(e, t, n) {
      if ((e.skins.off(t.a.view, bC, 6), n === `broken`)) {
        let n = z(e, t.a, 3, 0.3, CS);
        (e.glow.burst(N.shock, 1, n, { ramp: w.bone, k: 0.5 }),
          e.glow.burst(N.glint, 6, n, { ramp: w.bone }));
      }
    },
  },
  xC = I(F.wind, `impact`, { alpha: 0.9, add: 0.25 }),
  SC = A({
    tile: k.boltsign,
    ramp: `impact`,
    shape: `sphere`,
    r: [0.28, 0.4],
    v: [0.5, 1.1],
    vy: [0.2, 0.6],
    life: [0.3, 0.45],
    s0: [0.12, 0.18],
    s1: [0.16, 0.22],
    drag: 4,
    spin: 1,
    add: 0.1,
    hold: 0.55,
    cool: 0,
  }),
  CC = { trail: { look: I(F.dagger, `impact`, { alpha: 0.7 }), dur: 0.15 } },
  wC = {
    start(e, t) {
      let n = t.a;
      if ((B.emblem(e, t, k.swirl5, `impact`, { size: 0.31, spin: 8 }), t.again)) return;
      let r = z(e, n, 2, 0.45, CS);
      (B.impact(e, r, `impact`, 0.42, { sparks: 7, star: N.spike, light: 6 }), e.floor(n.root, TS));
      for (let t = 0; t < 2; t++)
        e.strips
          .shape()
          .slash(
            xC,
            0.34,
            wS.set(0, n.h * (0.86 - t * 0.12), 0),
            eC.set(1, 0.1, 0),
            tC.set(0, 0.15, 1),
            0.34 * n.k,
            (0.62 + t * 0.12) * n.k,
            t * 2.4,
            t * 2.4 + 4.6,
            { sweep: 0.5 },
          )
          .attach(n.p[0]);
      (B.dust(e, TS, 5, 0.7, { ring: !0 }),
        e.glow.burst(SC, 5, n.p[2], { k: 1.2 }),
        e.feel(r, 0.42, t.src?.id, n.id, { punch: 1.9 }));
    },
    tick(e, t, n) {
      for (let r = t.every(0, n, 4.5); r > 0; r--) e.glow.burst(SC, 1, t.a.p[2], {});
    },
    end() {},
  },
  TC = ip.dot(`blod`, { k: 1.15 }),
  EC = {
    trail: { look: F.blood, dur: 0.26 },
    hit(e, t, n) {
      let r = z(e, n, 1, 0.55, CS);
      for (let t = -1; t < 2; t++)
        (eC.set(1, 0, 0).applyQuaternion(e.engine.camera.quaternion),
          oC(
            e,
            e.glow.put(
              ew,
              r.x + eC.x * t * 0.27,
              r.y - t * 0.15,
              r.z + eC.z * t * 0.27,
              0,
              0,
              0,
              (0.72 - Math.abs(t) * 0.12) * Math.max(0.9, n.k),
              0,
              (t + 1) * 0.04,
              w.blood,
            ),
            -0.5,
          ));
      (ff(t.root, n.root, wS),
        (wS.y = 0.55),
        e.glow.burst(uC, 26, r, { dir: wS, k: 1.25 }),
        e.flash(r, M.blood, 8, 4, 0.25),
        e.floor(n.root, TS),
        e.warps.put(r.x, r.y, r.z, 0.2, 1.5, 0.25, 0.35),
        e.feel(r, 0.45, t.id, n.id, { punch: 2 }));
    },
    dot: TC.dot,
  },
  ew = j(N.cut, {
    ramp: `blood`,
    life: [0.4, 0.44],
    s0: [0.9, 1],
    s1: [1.1, 1.2],
    add: 0.02,
    hold: 0.6,
    bright: 1.1,
  }),
  tw = {
    start(e, t) {
      (TC.aura.start(e, t),
        t.again || B.sign(e, t.a, k.drop, `blood`, { size: 0.32, s: 3, life: 0.7, by: 0.3, y: 0.15 }));
    },
    tick(e, t, n) {
      TC.aura.tick(e, t, n);
    },
    end: TC.aura.end,
  },
  nw = 0.42,
  rw = j(cC, { mode: 4, bright: 0.72, alpha: 1 }),
  iw = I(F.shadow, `steel`, { bright: 1, alpha: 0.85, add: 0.25 }),
  aw = I(F.tail, `steel`, { alpha: 0.7, add: 0.3 }),
  ow = {
    start(e, t) {
      let n = t.a;
      for (let r = 0; r < 4; r++)
        t.keep(
          e.glow.put(rw, n.root.x, n.root.y, n.root.z, 0, 1, 0, 0.5, 0, 0, -1, t.dur - t.t + 0.3),
          e.glow,
        );
      for (let n = 0; n < 2; n++) t.trails.push(e.strips.trail().start(iw, 0.15, { sub: 4 }));
      t.again ||
        (B.impact(e, z(e, n, 1, 0.5, CS), `steel`, 0.6, { sparks: 10, star: N.shock, light: 10 }),
        B.wave(e, e.floor(n.root, wS), 0.3, 1.9, `steel`, { w: 0.3, life: 0.3, warp: 0.2 }));
    },
    tick(e, t) {
      let n = t.a,
        r = t.t / nw,
        i = Math.floor(r),
        a = r - i,
        o = Math.min(1, (t.dur - t.t) / 0.3),
        s = (i + iC(a * 2.6)) * 0.785,
        c = 0.82 * n.k * (0.4 + 0.6 * aC(t.t / 0.25)) * (1 + 0.12 * Math.max(0, 1 - a * 3));
      i !== t.f[0] &&
        ((t.f[0] = i),
        e.strips
          .shape()
          .ring(aw, 0.2, rC, 0.7 * n.k, 1.15 * n.k, 0.13, { y: n.h * 0.48 })
          .attach(n.p[0]));
      for (let r = 0; r < 4; r++) {
        let i = t.kept[r],
          l = s + r * 1.571;
        e.glow.move(
          i.o,
          i.born,
          n.root.x + Math.sin(l) * c,
          n.root.y + n.h * 0.48,
          n.root.z + Math.cos(l) * c,
          0.62 * Math.max(0.05, o) * (1 + 0.25 * Math.max(0, 1 - a * 4)),
          l + 1.571,
        );
        let u = e.glow.pool.f;
        ((u[i.o + 4] = Math.sin(l) * 0.35), (u[i.o + 5] = 0.8), (u[i.o + 6] = Math.cos(l) * 0.35));
      }
      for (let [e, r] of [`r`, `l`].entries()) {
        let i = n.wb[r],
          a = n.wt[r];
        t.trails[e]?.add(i.x, i.y, i.z, a.x, a.y, a.z);
      }
    },
    end(e, t) {
      let n = t.a;
      for (let t = 0; t < 4; t++) {
        let r = t * 1.571;
        (CS.set(n.root.x + Math.sin(r) * 0.8, n.root.y + n.h * 0.48, n.root.z + Math.cos(r) * 0.8),
          e.glow.burst(N.spark, 3, CS, { dir: nC, ramp: w.steel }));
      }
    },
  },
  sw = I(F.tail, `poison`, { alpha: 0.9, add: 0.2 }),
  cw = j(N.drop, {
    ramp: `poison`,
    shape: `ring`,
    v: [0, 0.15],
    vy: [0, 0],
    r: [0, 0.05],
    life: [0.4, 0.55],
    s0: [0.08, 0.13],
    s1: [0.05, 0.08],
    add: 0.15,
  }),
  lw = j(N.halo, { ramp: `poison`, life: [0.16, 0.22], s0: [0.24, 0.3], s1: [0.26, 0.32], bright: 0.3 }),
  uw = A({
    tile: k.blade,
    ramp: `blood`,
    life: [1, 1],
    s0: [1, 1],
    add: 0.05,
    hold: 0.95,
    rot: 0.785,
    fadeIn: 0.05,
    cool: 0,
    bright: 1.4,
  }),
  dw = {
    start(e, t) {
      let n = t.a;
      for (let [t, r] of [
        [4, 6],
        [5, 7],
      ])
        (e.strips.shape().beam(sw, 0.4, n.p[t], n.p[r], 0.16, { w1: 0.05, open: 0.5 }),
          e.glow.burst(N.bubble, 6, n.p[r], { k: 0.8, r: 0.5 }));
      for (let n = 0; n < 2; n++) t.trails.push(e.strips.trail().start(fw, 0.2, { sub: 4 }));
      if (t.again) return;
      let r = z(e, n, 1, 0.45, CS);
      e.glow.burst(cw, 10, n.p[4], { r: 4 });
      for (let t of [4, 5]) e.puffs.burst(P.poison, 2, n.p[t], { k: 0.6 });
      e.flash(r, M.poison, 9, 4, 0.35);
    },
    tick(e, t, n) {
      let r = t.a;
      for (let [i, a] of [`r`, `l`].entries()) {
        let o = r.wb[a],
          s = r.wt[a];
        t.trails[i]?.add(o.x, o.y, o.z, s.x, s.y, s.z);
        for (let r = t.every(i, n, 9); r > 0; r--) e.glow.burst(cw, 1, CS.lerpVectors(o, s, T()), {});
        for (let r = t.every(2 + i, n, 12); r > 0; r--)
          e.glow.burst(lw, 1, CS.lerpVectors(o, s, 0.6), {});
      }
      for (let i = t.every(4, n, 5); i > 0; i--)
        e.puffs.burst(P.poison, 1, r.p[T() < 0.5 ? 6 : 7], { k: 0.6 });
    },
    end(e, t) {
      e.glow.burst(N.bubble, 5, t.a.p[4], { k: 0.7 });
    },
  },
  fw = I(F.dagger, `poison`, { alpha: 0.95, add: 0.15 }),
  pw = {
    start(e, t) {
      let n = t.a,
        r = 0.24 * Math.max(0.85, n.k);
      (B.emblem(e, t, k.plus, `poison`, { size: 0.3 }),
        t.keep(e.glow.put(uw, 0, 0.22 * n.k, 0, 0, 0, 0, r * 1.7, n.a(3), 0, -1, t.dur - t.t), e.glow),
        e.skins.on(n.view, pw, Cs.poison, { rank: 1, gain: 0.3, rate: 6 }));
    },
    tick(e, t, n) {
      let r = t.a;
      for (let i = t.every(0, n, 5); i > 0; i--) e.glow.burst(N.bubble, 1, r.p[1], { k: 0.9 * r.k });
    },
    end(e, t) {
      e.skins.off(t.a.view, pw, 5);
    },
  },
  mw = A({
    tile: k.blade,
    ramp: `steel`,
    mode: 1,
    life: [0.34, 0.36],
    s0: [0.42, 0.42],
    s1: [0.38, 0.38],
    drag: 2.6,
    stretch: 0.006,
    add: 0.1,
    hold: 0.75,
    cool: 0.1,
    fadeIn: 0.001,
    bright: 1.25,
  }),
  hw = I(F.wind, `steel`, { alpha: 0.75, add: 0.3 }),
  gw = {
    trail: { look: F.dagger, dur: 0.2 },
    act: {
      dur: 0.5,
      start() {},
      tick(e, t) {
        if (t.t < 0.12 || t.f[0]) return;
        t.f[0] = 1;
        let n = t.a;
        (CS.copy(n.root), (CS.y += n.h * 0.52));
        for (let t = 0; t < 2; t++)
          for (let n = 0; n < 16; n++) {
            let r = ((n + t * 0.5) / 16) * 6.283,
              i = 29 - t * 5,
              a = t ? 1.6 : -0.4;
            e.glow.put(
              mw,
              CS.x + Math.sin(r) * 0.6,
              CS.y + t * 0.22,
              CS.z + Math.cos(r) * 0.6,
              Math.sin(r) * i,
              a,
              Math.cos(r) * i,
              1 - t * 0.15,
              0,
              t * 0.035,
            );
          }
        (e.floor(n.root, wS), TS.set(0, n.h * 0.52, 0));
        for (let t = 0; t < 2; t++)
          e.strips
            .shape()
            .slash(
              hw,
              0.32,
              TS,
              eC.set(1, 0, 0),
              tC.set(0, t ? 0.12 : -0.12, 1),
              0.5,
              1.5 + t * 0.3,
              t * 3.14,
              t * 3.14 + 5.6,
              { sweep: 0.5 },
            )
            .attach(n.p[0]);
        (B.wave(e, wS, 1, 7.2, `steel`, { w: 0.4, life: 0.36, warp: 0.4, alpha: 0.65 }),
          B.dust(e, wS, 9, 1, { ring: !0 }),
          e.flash(CS, M.steel, 9, 6, 0.2),
          e.feel(wS, 0.3, n.id, n.id, { punch: 1.6 }));
      },
    },
    hit(e, t, n) {
      let r = B.cut(e, n, D(0.8), `steel`, 0.85);
      (ff(t.root, n.root, wS),
        (wS.y = 0.4),
        B.impact(e, r, `steel`, 0.5, { dir: wS, sparks: 6, star: N.spike, light: 6 }),
        e.glow.burst(uC, 9, r, { dir: wS }),
        e.feel(r, 0.26, t.id, n.id));
    },
  },
  _w = I(F.tail, `wind`, { alpha: 0.8, add: 0.3 }),
  vw = A({
    tile: k.wing,
    ramp: `wind`,
    life: [1, 1],
    s0: [1, 1],
    add: 0.1,
    hold: 0.96,
    rot: 0,
    cool: 0,
    fadeIn: 0.03,
  }),
  yw = {
    start(e, t) {
      let n = t.a,
        r = t.dur - t.t;
      for (let i of [-1, 1]) {
        let a = e.glow.put(vw, n.root.x, n.root.y, n.root.z, 0, 0, 0, 0.3, 0, 0, -1, r + 0.1);
        (i < 0 && ((e.glow.pool.f[a + 10] = Math.PI), (e.glow.pool.f[a + 20] = -2)),
          t.keep(a, e.glow),
          t.trails.push(e.strips.trail().start(_w, 0.42, { w: 0.13, taper: 1, sub: 3 })));
      }
      t.again ||
        (e.floor(n.root, CS),
        B.wave(e, CS, 0.3, 2.3, `wind`, { w: 0.35, life: 0.32, warp: 0.4 }),
        B.dust(e, CS, 8, 0.9, { ring: !0 }),
        e.glow.burst(N.feather, 6, CS, { ramp: w.wind }),
        e.feel(CS, 0.12, n.id, n.id, { punch: 2.6, dur: 0.4 }));
    },
    tick(e, t, n) {
      let r = t.a,
        i = r.dir.z,
        a = -r.dir.x,
        o = Math.min(1, (t.dur - t.t) / 0.3) * aC(t.t / 0.2),
        s = 1 + 0.18 * Math.sin(t.t * 22);
      (eC.set(1, 0, 0).applyQuaternion(e.engine.camera.quaternion),
        CS.copy(e.cam).sub(r.p[0]).setLength(0.25));
      for (let n = 0; n < 2; n++) {
        let c = n ? 1 : -1,
          l = t.kept[n];
        (wS
          .copy(r.p[0])
          .addScaledVector(eC, c * 0.36 * r.k)
          .add(CS),
          (wS.y += 0.28 * r.k),
          e.glow.move(l.o, l.born, wS.x, wS.y, wS.z, 0.3 * r.k * o * s));
        let u = t.trails[n];
        (TS.set(
          r.root.x + i * 0.24 * c,
          r.p[0].y + 0.12 + 0.05 * Math.sin(t.t * 20 + n * 3),
          r.root.z + a * 0.24 * c,
        ),
          (u.k = Math.min(1, r.speed / 6)),
          u.point(TS.x, TS.y, TS.z));
      }
      if (r.speed > 3) {
        for (let i = t.every(0, n, 6); i > 0; i--)
          e.echoes.put(r.view, { life: 0.26, k: 0.45, ramp: w.wind });
        for (let i = t.every(1, n, 7); i > 0; i--)
          e.glow.burst(N.feather, 1, r.p[0], { ramp: w.wind, k: 0.6 });
        for (let i = t.every(2, n, 10); i > 0; i--) e.puffs.burst(P.step, 1, r.p[0], { k: 1.1 });
      }
    },
    end(e, t) {
      e.glow.burst(N.feather, 5, t.a.p[0], { ramp: w.wind });
    },
  },
  bw = 8,
  xw = Ci({
    style: `beam`,
    ramp: `shadow`,
    bright: 0.24,
    alpha: 0.94,
    add: 0,
    nu: 0.8,
    nv: 1,
    scroll: 0.7,
    soft: 0.2,
  }),
  Sw = Ci({
    style: `beam`,
    ramp: `shadow`,
    bright: 1.6,
    alpha: 1,
    add: 0.15,
    nu: 1,
    nv: 0.6,
    soft: 0.1,
  }),
  Cw = j(N.rune, {
    shape: `ring`,
    v: [1.5, 3],
    vy: [0.5, 1.6],
    drag: 2,
    r: [0.4, 0.6],
    s0: [0.13, 0.18],
    s1: [0.05, 0.08],
    life: [0.5, 0.8],
  }),
  ww = {
    start(e, t) {
      let n = t.a;
      e.skins.on(n.view, ww, Cs.night, { rank: 4, gain: 0.55, rate: 10 });
      for (let r = 0; r < bw; r++)
        t.own(e.strips.shape().band(xw, n.p[1], n.p[0], 0.24, { amp: 0.07, waves: 1.2, speed: 3 })).k =
          0;
      for (let r = 0; r < 2; r++)
        t.own(e.strips.shape().hoop(Sw, n.p[1], 0.5, 0.06, { arms: 3, speed: r ? -2 : 2 })).k = 0;
      t.again ||
        (e.floor(n.root, CS),
        e.glow.burst(Cw, 10, n.p[1], { ramp: w.arcane }),
        e.puffs.burst(P.shadow, 9, CS, { k: 0.9 }),
        B.wave(e, CS, 2.6, 0.5, `shadow`, { w: 0.6, life: 0.35, warp: 0.4 }),
        e.flash(n.p[1], M.shadow, 16, 5, 0.35),
        e.feel(CS, 0.3, n.id, n.id, { punch: -2, dur: 0.4 }));
    },
    tick(e, t, n) {
      let r = t.a,
        i = aC(t.t / 0.24) * Math.min(1, (t.dur - t.t) / 0.3),
        a = (t.f[0] = Math.max(0, t.f[0] - n * 3)),
        o = t.t * (1.1 + a * 4),
        s = r.k,
        c = r.p[0].y + 0.06;
      for (let n = 0; n < bw; n++) {
        let l = t.shapes[n],
          u = o + (n / bw) * 6.283,
          d = 0.09 * Math.sin(t.t * 3.4 + n * 1.9),
          f = Math.max(0, fp(e, r, Math.cos(u + 0.25), Math.sin(u + 0.25)) * 1.5 + 0.35),
          p = (0.42 + 0.12 * a) * s,
          m = (0.92 + d + 0.25 * a) * s;
        (l.a.set(r.p[1].x + Math.cos(u) * p, r.p[1].y + 0.24 * s, r.p[1].z + Math.sin(u) * p),
          l.b.set(
            r.root.x + Math.cos(u + 0.5) * m - r.vel.x * 0.07,
            c + (1 - i) * r.h * 0.8,
            r.root.z + Math.sin(u + 0.5) * m - r.vel.z * 0.07,
          ),
          (l.k = Math.min(1, t.t / 0.12) * Math.min(1, (t.dur - t.t) / 0.25) * Math.max(0, 1 - f)),
          (l.sag = -0.1 * s));
      }
      for (let e = 0; e < 2; e++) {
        let n = t.shapes[bw + e];
        (e
          ? n.c.set(r.root.x - r.vel.x * 0.07, c + 0.05, r.root.z - r.vel.z * 0.07)
          : n.c.copy(r.p[1]).setY(r.p[1].y + 0.24 * s),
          (n.r0 = (e ? 0.94 : 0.42) * s * (1 + 0.2 * a)),
          (n.k = i),
          n.turn(0, 1, 0));
      }
      for (let i = t.every(0, n, 9); i > 0; i--) e.puffs.burst(Tw, 1, r.p[0], { k: s * 1.1 });
      for (let i = t.every(1, n, 7); i > 0; i--) e.glow.burst(N.wisp, 1, r.p[0], { k: 1, r: 2 });
    },
    ward(e, t, n, r) {
      let i = t.a;
      ((t.f[0] = 1),
        n ? df(i.p[1], n.p[1], ES) : ES.copy(i.dir),
        CS.copy(i.p[1]).addScaledVector(ES, 0.95 * i.k),
        e.puffs.burst(P.shadow, 6, CS, { k: 0.75 }),
        e.glow.burst(N.mote, 16, i.p[1], { ramp: w.arcane, anchor: i.a(1), k: 1.5 }),
        e.glow.burst(N.shock, 1, CS, { ramp: w.shadow, k: 0.9 }),
        e.warps.put(CS.x, CS.y, CS.z, 1.4, 0.2, 0.28, 0.5),
        e.skins.boost(i.view, ww, 0.5));
    },
    end(e, t) {
      let n = t.a;
      (e.skins.off(n.view, ww, 7),
        e.puffs.burst(P.shadow, 8, n.p[0], { k: 0.8 }),
        e.glow.burst(N.wisp, 8, n.p[0], { k: 1.1 }));
    },
  },
  Tw = pm(P.shadow, {
    v: [0.1, 0.4],
    vy: [0, 0.15],
    shape: `ring`,
    r: [0.6, 0.85],
    s0: [0.12, 0.18],
    s1: [0.3, 0.42],
    life: [0.4, 0.7],
    alpha: 0.6,
    soft: 0.55,
  }),
  Ew = pm(P.shadow, {
    color: 4932440,
    v: [3.5, 7.5],
    vy: [0.3, 1.6],
    drag: 2.4,
    s0: [0.45, 0.6],
    s1: [1, 1.4],
    life: [0.6, 0.95],
    alpha: 0.85,
  }),
  eT = pm(P.shadow, {
    color: 5326946,
    v: [0.1, 0.35],
    vy: [0.02, 0.12],
    drag: 0.8,
    s0: [0.28, 0.38],
    s1: [0.52, 0.7],
    life: [1.2, 1.8],
    alpha: 0.85,
    soft: 0.45,
    fadeIn: 0.25,
  }),
  tT = pm(P.shadow, {
    color: 5984880,
    v: [0.1, 0.4],
    vy: [0, 0.12],
    drag: 0.8,
    s0: [0.4, 0.6],
    s1: [0.9, 1.2],
    life: [1, 1.5],
    alpha: 0.4,
    soft: 0.8,
    fadeIn: 0.3,
  }),
  nT = Ci({
    style: `beam`,
    ramp: `shadow`,
    bright: 1.5,
    alpha: 1,
    add: 0.05,
    nu: 2.4,
    nv: 0.8,
    soft: 0.1,
  }),
  rT = {
    release(e, t) {
      e.glow.burst(N.spark, 8, t.p[4], { dir: nC, ramp: w.shadow });
    },
    zone: ip.zone({
      ramp: `shadow`,
      radius: 5,
      quad: 3,
      bright: 0.1,
      base: 0.85,
      color: 1182748,
      spin: 0.25,
      wall: 0,
      pulse: 0,
      light: 6,
      start(e, t, n) {
        (e.puffs.burst(Ew, 16, CS.copy(n).setY(n.y + 0.3), {}),
          e.glow.burst(N.shock, 1, z(e, CS.copy(n).setY(n.y + 0.8), 0, 0.6, wS), {
            ramp: w.shadow,
            k: 1.4,
          }),
          t.own(e.strips.shape().hoop(nT, CS.copy(n).setY(n.y + 0.1), 5, 0.16, { arms: 5, speed: 0.6 })),
          e.warps.put(n.x, n.y + 0.6, n.z, 0.4, 5, 0.5, 0.5, { mode: 1 }),
          e.feel(n, 0.4, t.src?.id, t.src?.id, { punch: -2.5, dur: 0.45 }));
      },
      extra(e, t, n, r, i) {
        let a = t.shapes[0];
        a && a.turn(0, 1, 0);
        for (let a = t.every(4, n, 26 * i); a > 0; a--) {
          let t = T() * 6.283,
            n = E(4.1, 4.75);
          e.puffs.burst(
            eT,
            1,
            CS.set(r.x + Math.cos(t) * n, r.y + E(0.08, 0.3), r.z + Math.sin(t) * n),
            {},
          );
        }
        for (let a = t.every(5, n, 6 * i); a > 0; a--) {
          let t = T() * 6.283,
            n = 3.6 * Math.sqrt(T());
          e.puffs.burst(tT, 1, CS.set(r.x + Math.cos(t) * n, r.y + 0.15, r.z + Math.sin(t) * n), {});
        }
      },
    }),
  },
  iT = A({
    tile: k.fat,
    ramp: `blood`,
    shape: `ring`,
    r: [0.4, 0.62],
    v: [0, 0.05],
    vy: [1.1, 1.9],
    life: [0.75, 1.05],
    s0: [0.19, 0.28],
    s1: [0.1, 0.14],
    swirl: 2.6,
    add: 0.1,
    hold: 0.7,
    fadeIn: 0.15,
    cool: 0.1,
    bright: 1.3,
  }),
  aT = I(F.tail, `blood`, { alpha: 1, add: 0.08, bright: 1.5 }),
  oT = A({
    tile: k.plus,
    ramp: `blood`,
    life: [0.8, 1.1],
    s0: [0.15, 0.2],
    s1: [0.13, 0.17],
    vy: [0.8, 1.2],
    v: [0, 0.1],
    drag: 0.6,
    shape: `ring`,
    r: [0.35, 0.6],
    rot: 0,
    hold: 0.65,
    add: 0.1,
    fadeIn: 0.1,
    cool: 0,
    bright: 1.5,
  }),
  sT = {
    start(e, t) {
      let n = t.a;
      if ((e.skins.on(n.view, sT, Cs.blood, { rank: 2, gain: 0.4, rate: 6 }), t.again)) return;
      let r = n.p[4];
      (e.debris.burst(7, r, { color: 0xbfe6ea, size: [0.03, 0.08], speed: [1, 3], up: [1, 3] }),
        e.glow.burst(uC, 12, r, { dir: nC, ramp: w.blood }),
        B.sign(e, n, k.drop, `blood`, { size: 0.36, s: 3, life: 0.6, by: 0.3, y: 0.15 }),
        e.flash(n.p[1], M.blood, 12, 5, 0.4),
        B.wave(e, e.floor(n.root, CS), 1.8, 0.4, `blood`, { w: 0.35, life: 0.35, warp: 0.1 }));
    },
    tick(e, t, n) {
      let r = t.a;
      for (let i = t.every(0, n, 13); i > 0; i--) e.glow.burst(iT, 1, rC, { k: r.k, anchor: r.a(0) });
      for (let i = t.every(1, n, 2.6); i > 0; i--)
        e.strips
          .shape()
          .helix(aT, 0.95, rC, 0.62 * r.k, r.h * 0.95, 1.5, 0.17, { phase: t.t * 5 })
          .attach(r.p[0]);
    },
    end(e, t) {
      e.skins.off(t.a.view, sT, 5);
    },
  },
  cT = {
    kastedolk: fC,
    dvaletak: _C,
    oregrep: CC,
    blodspor: EC,
    bladvirvel: gw,
    roykteppe: rT,
    blodeliksir: {
      heal(e, t, n) {
        (e.glow.burst(oT, 4, n.p[1], { k: 1.6 }),
          B.wave(e, e.floor(n.root, CS), 1.5, 0.35, `blood`, { w: 0.28, life: 0.4, warp: 0 }),
          e.skins.boost(n.view, sT, 0.45),
          e.glow.burst(N.halo, 1, n.p[1], { ramp: w.blood, k: 0.8 }));
      },
    },
  },
  lT = {
    kastedolk: pC,
    dvaletak: bC,
    oregrep: wC,
    blodspor: tw,
    bladrytme: ow,
    sargift: dw,
    verkende: pw,
    kvikkfot: yw,
    skyggekappe: ww,
    blodeliksir: sT,
  },
  uT = {
    kastedolk: { d: 8, foe: `human-paladin`, t: [0.1, 0.17, 0.24, 0.33, 0.37, 0.5, 1.5, 4.2] },
    dvaletak: { stealth: 1, foe: `human-paladin`, t: [0.1, 0.16, 0.22, 0.32, 0.6, 1.5, 4, 6.2] },
    oregrep: { foe: `human-paladin`, t: [0.1, 0.16, 0.2, 0.28, 0.4, 0.8, 2, 3.2] },
    blodspor: { combo: 5, foe: `human-paladin`, t: [0.12, 0.2, 0.24, 0.3, 0.42, 0.8, 1.25, 3] },
    bladrytme: { combo: 3, t: [0.05, 0.15, 0.3, 0.45, 0.6, 1, 2.5, 5] },
    sargift: {
      d: 2.4,
      foe: `human-paladin`,
      then: [[0.8, `nattsnitt`]],
      t: [0.05, 0.2, 0.45, 0.75, 0.95, 1.3, 2.4, 4],
    },
    bladvirvel: { d: 5, extra: 1, w: 10, t: [0.08, 0.14, 0.17, 0.21, 0.26, 0.32, 0.42, 0.7] },
    kvikkfot: { run: 1, t: [0.05, 0.15, 0.3, 0.6, 1, 2, 4, 6.1] },
    skyggekappe: { ward: [1.2], foe: `gnome-mage`, t: [0.05, 0.14, 0.3, 0.8, 1.24, 1.34, 2.6, 4.15] },
    roykteppe: { w: 15, up: 1.5, d: 6, t: [0.05, 0.15, 0.35, 0.8, 1.6, 3, 4.6, 5.4] },
    blodeliksir: { hurt: 0.4, t: [0.05, 0.15, 0.35, 0.8, 1.06, 1.3, 3, 6.2] },
  },
  dT = e({ abilities: () => mO, auras: () => hO, plan: () => vO }),
  Z = O(),
  Q = O(),
  fT = O(),
  pT = O(),
  mT = O(),
  hT = O(),
  gT = O(0, 1, 0),
  _T = O(),
  vT = new Tt(),
  yT = new Et(),
  bT = (e) => Math.min(1, Math.max(0, e)),
  xT = (e) => {
    let t = bT(e);
    return t * t * (3 - 2 * t);
  },
  ST = (e) => {
    let t = bT(e) - 1;
    return 1 + 2.6 * t * t * t + 1.6 * t * t;
  },
  CT = I(F.tail, `frost`, { alpha: 0.9, add: 0.4, bright: 0.8 }),
  wT = I(F.tail, `arcane`, { add: 0.35 }),
  TT = I(F.tail, `arcblue`, { add: 0.4 }),
  ET = I(F.tail, `fire`, { add: 0.15, alpha: 0.95, bright: 0.6 }),
  eE = j(N.shard, {
    shape: `cone`,
    cone: 0.4,
    v: [6, 12],
    vy: [0, 1.6],
    g: 9,
    drag: 1.6,
    life: [0.35, 0.65],
    s0: [0.12, 0.24],
    s1: [0.08, 0.16],
  }),
  tE = j(N.dash, { ramp: `frost`, shape: `cone`, cone: 0.12, v: [5, 9], life: [0.12, 0.2] }),
  nE = {
    start(e, t) {
      let n = t.v[0],
        r = t.v[1];
      (t.trails.push(e.strips.trail().start(CT, 0.16, { w: 0.13, taper: 1, sub: 2 })),
        t.keep(
          e.crystals.put(n.x, n.y, n.z, r.x, r.y, r.z, 0.17, 2.3, 9, { grow: 0.05, fade: 0.01 }),
          e.crystals,
        ),
        t.keep(
          e.crystals.put(n.x, n.y, n.z, -r.x, -r.y, -r.z, 0.15, 0.6, 9, { grow: 0.05, fade: 0.01 }),
          e.crystals,
        ),
        (t.light = e.light({ color: M.frost, intensity: 7, radius: 5, position: n })));
    },
    tick(e, t, n) {
      let r = t.v[0],
        i = t.v[1],
        a = t.kept;
      (Z.copy(r).addScaledVector(i, -1.35),
        e.crystals.move(a[0].o, a[0].born, Z.x, Z.y, Z.z, i.x, i.y, i.z),
        e.crystals.move(a[1].o, a[1].born, Z.x, Z.y, Z.z, -i.x, -i.y, -i.z),
        t.trails[0]?.point(Z.x, Z.y, Z.z),
        t.light.position.copy(r),
        Q.copy(i).negate());
      for (let r = t.every(0, n, 60); r > 0; r--) e.glow.burst(tE, 1, Z, { dir: Q, k: 0.8 });
      for (let r = t.every(1, n, 34); r > 0; r--) e.glow.burst(N.flake, 1, Z, { k: 0.8 });
    },
  },
  rE = j(N.mote, {
    ramp: `fire`,
    r: [0.9, 1.5],
    life: [0.11, 0.14],
    s0: [0.08, 0.14],
    s1: [0.05, 0.08],
    fadeIn: 0.1,
  }),
  iE = pm(P.fire, {
    v: [0.2, 0.8],
    vy: [4.5, 8.5],
    drag: 3.4,
    s0: [0.24, 0.36],
    s1: [0.55, 0.8],
    life: [0.34, 0.55],
    shape: `up`,
    r: [0, 0.35],
  }),
  aE = j(N.flame, {
    shape: `ring`,
    r: [0.1, 0.5],
    s0: [0.5, 0.75],
    s1: [0.2, 0.3],
    vy: [2.4, 4.6],
    life: [0.26, 0.46],
    stretch: 0.45,
  }),
  oE = j(N.spark, {
    ramp: `ember`,
    shape: `up`,
    v: [5, 11],
    life: [0.4, 0.75],
    s0: [0.06, 0.11],
    s1: [0.02, 0.03],
  }),
  sE = xf([k.flame[1]], `fire`, { hold: 0.98, bright: 0.9 }),
  cE = xf(k.ring, `rage`, { hold: 0.98, bright: 0.9 }),
  lE = A({
    tile: k.halo,
    ramp: `blood`,
    life: [1, 1],
    s0: [1, 1],
    soft: !0,
    add: 0,
    alpha: 1,
    bright: 0.1,
    hold: 0.98,
    fadeIn: 0.02,
  }),
  uE = I(F.tail, `rage`, { alpha: 1, add: 0.05, bright: 0.55, soft: 0.1 }),
  dE = 4,
  fE = pm(P.fire, {
    v: [0, 0],
    vy: [0, 0],
    drag: 2.7,
    s0: [0.36, 0.5],
    s1: [0.75, 1.05],
    life: [0.42, 0.7],
    alpha: 0.9,
  }),
  pE = pm(P.fire, {
    v: [11, 14],
    vy: [0.1, 0.4],
    drag: 3,
    shape: `ring`,
    s0: [0.26, 0.36],
    s1: [0.5, 0.7],
    life: [0.35, 0.55],
    r: [1.2, 1.5],
    alpha: 0.85,
  }),
  mE = ca({
    quad: 2,
    ramp: `ember`,
    bright: 0.7,
    base: 0.85,
    color: 1707272,
    life: 4,
    grow: 0.12,
    fade: 1.2,
    glowLife: 2.8,
  }),
  hE = (e, t, n) => (z(e, t, 1, 0.5 * t.k, n), (n.y -= 0.42 * t.k), n),
  gE = {
    start(e, t) {
      let n = t.a,
        r = 0.25 * Math.max(0.5, n.k),
        i = hE(e, n, Z);
      ((t.k = e.freeAnchor(i)),
        t.keep(e.glow.put(lE, 0, 0, 0, 0, 0, 0, r * 1.7, t.k, 0, w.blood, t.dur), e.glow),
        t.keep(e.glow.put(sE, 0, 0, 0, 0, 0, 0, r * 1.15, t.k, 0, -1, t.dur), e.glow),
        t.keep(e.glow.put(cE, 0, 0, 0, 0, 0, 0, r, t.k, 0, -1, t.dur), e.glow),
        e.skins.on(n.view, gE, Cs.fire, { rank: 1, gain: 0.16, rate: 5 }),
        (t.light = e.light({ color: M.fire, intensity: 2, radius: 3.4, position: i })),
        t.again ||
          (B.impact(e, i, `fire`, 0.5, { sparks: 6, light: 10 }),
          e.puffs.burst(P.smoke, 2, i, { k: 0.4 }),
          e.feel(i, 0.25, t.src?.id, n.id)));
    },
    tick(e, t, n) {
      let r = t.a,
        i = Math.max(0, t.dur - 0.05 - t.t),
        a = bT(1 - i / 12),
        o = 0.25 * Math.max(0.5, r.k),
        s = t.f[0];
      t.f[0] += n * (0.8 + 7.5 * a ** 3);
      let c = t.f[0] % 1,
        l = Math.exp(-c * 4.2);
      (hE(e, r, Z), e.setAnchor(t.k, Z));
      {
        let n = o * (1 + 0.5 * a) * (0.86 + 0.42 * l);
        (e.glow.move(t.kept[1].o, t.kept[1].born, 0, 0, 0, n * 1.15),
          e.glow.move(t.kept[2].o, t.kept[2].born, 0, 0, 0, n));
      }
      (e.glow.move(t.kept[0].o, t.kept[0].born, 0, 0, 0, o * 1.7 * (1 + 0.5 * a) * (0.9 + 0.3 * l)),
        t.light.position.copy(Z),
        (t.light.intensity = 0.5 * (3 + 16 * l * (0.4 + a))),
        (t.f[0] | 0) != (s | 0) &&
          (e.skins.boost(r.view, gE, 0.25 + 0.4 * a),
          e.glow.burst(N.halo, 1, Z, { ramp: w.fire, k: 0.5 + 0.35 * a }),
          e.glow.burst(N.ember, 3 + ((4 * a) | 0), Z, {})));
      for (let i = t.every(0, n, 5 + 16 * a); i > 0; i--)
        e.glow.burst(N.flame, 1, r.p[1], { k: 0.7 + 0.4 * a });
      if ((e.floor(r.root, Q), i < dE)) {
        t.ringA ||
          ((t.ringA = t.own(e.strips.shape().hoop(uE, Q, 5, 0.09, { arms: 0, speed: 0 }))),
          (t.ringB = t.own(e.strips.shape().hoop(uE, Q, 5, 0.2, { arms: 0, speed: 0, arc: 0.02 }))),
          (t.ringA.L.alpha = 0.4));
        for (let e of [t.ringA, t.ringB]) (e.c.set(Q.x, Q.y + 0.14, Q.z), e.turn(0, 1, 0));
        t.ringB.arc = Math.max(0.02, 1 - i / dE);
      }
    },
    end(e, t) {
      e.skins.off(t.a.view, gE, 8);
    },
  };
function _E(e, t) {
  let n = e.engine.camera.quaternion;
  for (let r = 0; r < 12; r++) {
    let i = (r / 12) * 6.283 + D(0.2),
      a = Math.cos(i),
      o = Math.sin(i);
    if (o < -0.55) continue;
    (mT.set(a, o, -0.35).applyQuaternion(n), hT.copy(t).addScaledVector(mT, 1.15));
    let s = E(4, 7);
    e.puffs.put(fE, hT.x, Math.max(t.y - 0.6, hT.y), hT.z, mT.x * s, mT.y * s + 0.6, mT.z * s, 1);
  }
}
var vE = I(F.tail, `frost`, { alpha: 0.95, add: 0.3, bright: 0.75, soft: 0.1 }),
  yE = I(F.tail, `frost`, { alpha: 0.6, add: 0, bright: 0.35, soft: 0.3 }),
  bE = ca({
    quad: 1,
    ramp: `frost`,
    bright: 0.22,
    base: 0.75,
    color: 9225452,
    life: 9,
    grow: 0.12,
    fade: 0.6,
  }),
  xE = pm(P.frost, {
    v: [0.05, 0.3],
    vy: [0, 0.12],
    s0: [0.2, 0.3],
    s1: [0.45, 0.65],
    life: [0.8, 1.3],
    alpha: 0.3,
  }),
  SE = 24,
  CE = (e, t, n, r) => r.set(e.x + Math.cos(t) * n, e.y, e.z + Math.sin(t) * n),
  wE = {
    start(e, t) {
      let n = t.v[0],
        r = 0.8;
      for (let i = 0; i < SE; i++) {
        let a = (i / SE) * 6.283,
          o = (i / SE) * r * 0.85,
          s = t.dur - o,
          c = { delay: o, grow: 0.16, fade: 0.25 };
        (CE(n, a, 5 + D(0.12), Z), (Z.y = e.gy(Z.x, Z.z) - 0.05));
        let l = i % 2 ? E(0.55, 0.75) : E(0.9, 1.25);
        t.keep(
          e.crystals.put(
            Z.x,
            Z.y,
            Z.z,
            Math.cos(a) * 0.22,
            1,
            Math.sin(a) * 0.22,
            E(0.24, 0.32),
            l,
            s,
            c,
          ),
          e.crystals,
        );
        for (let t of [-1, 1]) {
          let n = a + t * 1.57;
          e.crystals.put(
            Z.x + Math.cos(n) * 0.16,
            Z.y,
            Z.z + Math.sin(n) * 0.16,
            Math.cos(n) * 0.85,
            1,
            Math.sin(n) * 0.85,
            E(0.16, 0.22),
            E(0.32, 0.55),
            s,
            c,
          );
        }
        i % 2 == 0 && e.ground.put(bE, Z.x, Z.y + 0.05, Z.z, 1.05, { life: s, delay: o });
      }
      ((t.ringB = t.own(e.strips.shape().hoop(yE, n, 5, 0.6, { arms: 0, speed: 0, arc: 0.02 }))),
        (t.ringA = t.own(e.strips.shape().hoop(vE, n, 5, 0.2, { arms: 6, speed: 0.5, arc: 0.02 }))),
        (t.f[1] = r));
    },
    tick(e, t, n) {
      let r = t.v[0],
        i = bT(t.t / t.f[1]),
        a = bT((t.dur - t.t) / 0.5);
      for (let e of [t.ringA, t.ringB])
        (e.c.set(r.x, r.y + 0.13, r.z), e.turn(0, 1, 0), (e.arc = Math.max(0.02, i)));
      if (((t.ringA.L.alpha = (i < 1 ? 0.6 : 0.95) * a), (t.ringB.L.alpha = 0.6 * a), i < 1)) {
        (CE(r, i * 6.283, 5, Z), (Z.y += 0.35), e.glow.burst(N.glint, 1, Z, { ramp: w.frost, k: 1.3 }));
        for (let r = t.every(0, n, 40); r > 0; r--) e.glow.burst(N.flake, 1, Z, { k: 1.1 });
      } else if (!t.f[2]) {
        ((t.f[2] = 1),
          B.wave(e, r, 4.2, 5.7, `frost`, { w: 0.5, life: 0.35, warp: 0.25, pow: 1.4 }),
          B.wave(e, r, 5, 5.05, `frost`, { h: 1.1, wave: 0.5, life: 0.4, warp: 0, alpha: 0.6 }));
        for (let t = 0; t < 12; t++)
          e.glow.burst(N.flake, 2, CE(r, (t / 12) * 6.283, 5, Z).setY(r.y + 0.6), { k: 1.2 });
        e.feel(r, 0.2, t.src?.id, null);
      }
      for (let o = t.every(1, n, 13 * i * a); o > 0; o--)
        e.puffs.burst(xE, 1, CE(r, T() * 6.283, 5 + D(0.25), Z).setY(r.y + 0.15), {});
      for (let o = t.every(2, n, 10 * i * a); o > 0; o--)
        e.glow.burst(N.flake, 1, CE(r, T() * 6.283, 5, Z).setY(r.y + 0.5), { k: 0.9 });
    },
    end(e, t) {
      let n = t.v[0];
      for (let t = 0; t < 12; t++)
        (CE(n, ((t + T()) / 12) * 6.283, 5, Z).setY(n.y + 0.4), B.shards(e, Z, 3, `frost`, 0.9));
      e.puffs.burst(P.frost, 3, n, { k: 0.8 });
    },
  },
  TE = {
    ...t0.frostnova,
    start(e, t) {
      let n = t.a;
      (t0.frostnova.start(e, t),
        t.again ||
          (e.floor(n.root, Q),
          B.wave(e, Q, 0.3, 2.2, `frost`, { w: 0.5, life: 0.32, warp: 0.3 }),
          B.impact(e, z(e, n, 1, 0.5, Z), `frost`, 0.6, { sparks: 0, star: N.shock, light: 14 }),
          B.shards(e, Z, 10, `frost`),
          e.puffs.burst(P.frost, 5, Q, { k: 0.8 }),
          e.feel(Q, 0.4, t.src?.id, n.id)));
    },
  },
  EE = A({
    tile: k.hand,
    ramp: `arcane`,
    life: [1, 1],
    s0: [1, 1],
    add: 0.3,
    alpha: 0.9,
    hold: 0.95,
    fadeIn: 0.05,
    rot: 0,
  }),
  eD = 0.3,
  tD = 0.78,
  nD = (e, t, n, r) => {
    (e.setAnchor(t.f[0], n),
      pT.subVectors(n, e.cam).normalize().multiplyScalar(0.12).add(n),
      (pT.y += 0.22 * r),
      e.setAnchor(t.f[2], pT));
  };
function rD(e, t, n) {
  let { s: r, t: i, ramp: a, bands: o } = t.a,
    s = Math.max(0.9, i.k);
  if (t.t < eD) {
    let n = xT(t.t / eD),
      c = (1 - n) * 0.05;
    (z(e, i, 1, (0.5 - 0.2 * n) * i.k, Z), pT.setFromMatrixColumn(e.engine.camera.matrixWorld, 0));
    let l = pT.x * (r.root.x - i.root.x) + pT.z * (r.root.z - i.root.z) < -0.5 ? -1 : 1;
    (Z.addScaledVector(pT, l * 1.05 * n * s),
      (Z.y += 0.12 * n * s + Math.sin(t.t * 90) * c),
      (Z.x += Math.sin(t.t * 71) * c),
      nD(e, t, Z, s),
      t.v[0].copy(Z));
    for (let [e, t] of o.entries())
      (t.a.copy(i.p[1]), (t.a.y += (e - 1) * 0.28 * i.k), t.b.copy(Z), (t.k = 1 - 0.4 * n));
    for (let t = 1; t > 0; t--) e.glow.burst(N.geo, 1, i.p[1], { ramp: w[a], k: 0.7 });
    return;
  }
  if (!t.f[1]) {
    t.f[1] = 1;
    for (let e of o) e.fadeOut(0.12);
    (e.glow.burst(N.dash, 8, t.v[0], { ramp: w[a], k: 0.8 }),
      e.glow.burst(N.ringUp, 1, t.v[0], { ramp: w[a], k: 0.8 }),
      (t.a.tr = [
        e.strips.trail().start(I(F.tail, a, { add: 0.25 }), 0.3, { w: 0.24, taper: 1, sub: 3 }),
        e.strips.trail().start(wT, 0.34, { w: 0.1, taper: 1, sub: 3 }),
        e.strips.trail().start(wT, 0.34, { w: 0.1, taper: 1, sub: 3 }),
      ]));
  }
  let c = bT((t.t - eD) / 0.45000000000000007),
    l = c * c * (1.6 - 0.6 * c);
  (yp(r, Q),
    Z.lerpVectors(t.v[0], Q, l),
    (Z.y += Math.sin(Math.PI * l) * 0.9),
    nD(e, t, Z, s),
    t.a.tr[0].point(Z.x, Z.y, Z.z),
    df(t.v[0], Q, mT),
    pT.set(-mT.z, 0, mT.x));
  for (let e of [1, 2]) {
    let n = t.t * 26 + e * 3.1416,
      r = 0.3 * (1 - 0.6 * l);
    (hT.copy(Z).addScaledVector(pT, Math.cos(n) * r),
      (hT.y += Math.sin(n) * r),
      t.a.tr[e].point(hT.x, hT.y, hT.z));
  }
  e.glow.burst(N.geo, 1, Z, { ramp: w[a], k: 0.6, speed: 0.4 });
}
function iD(e, t) {
  let { s: n, ramp: r, tr: i, id: a } = t.a,
    o = w[r];
  if (i) for (let e of i) e.stop();
  (yp(n, Z),
    B.impact(e, Z, r, 0.55, { sparks: 0, ring: !0, light: 12 }),
    e.glow.burst(N.mote, 14, n.p[1], { anchor: n.a(1), ramp: o, k: 1.2 }),
    e.strips
      .shape()
      .helix(I(F.tail, r), 0.5, _T, 0.65 * n.k, n.h * 1.1, 1.6, 0.1, { len: 0.5, down: !0 })
      .attach(n.p[0]),
    e.skins.flash(n.view, Cs.arcane, 1, 0.5));
  let [s, c] = a5(a);
  (B.sign(e, n, s, c, { size: 0.42, s: 3, y: 0.3, life: 0.7, by: 0.3 }),
    e.feel(Z, 0.25, n.id, n.id, { punch: 1.2 }));
}
var aD = 0.2;
function oD(e, t) {
  let { t: n, id: r } = t.a,
    i = xT(t.t / 0.5),
    [, a] = a5(r);
  if (
    (z(e, n, 1, 0.5 * n.k, Z),
    (Z.y += (0.35 + 1 * i) * n.k),
    t.v[0].copy(Z),
    e.setAnchor(t.f[0], Z),
    t.t < aD)
  ) {
    let r = t.t / aD,
      i = (0.42 + 0.3 * r * r) * n.k;
    (e.floor(n.root, fT), (fT.y += 0.42 * n.k));
    for (let n = 0; n < 7; n++) {
      let a = (n / 7) * 6.283 + t.t * 3,
        o = ((n + 1) / 7) * 6.283 + t.t * 3;
      (Z.set(fT.x + Math.cos(a) * i, fT.y, fT.z + Math.sin(a) * i),
        Q.set(fT.x + Math.cos(o) * i, fT.y, fT.z + Math.sin(o) * i),
        dp(e, Z, Q, 0.05, 0.22, r * 0.35));
    }
  } else
    t.f[1] ||
      ((t.f[1] = 1),
      e.floor(n.root, fT),
      B.wave(e, fT, 0.4, 2.3, `arcblue`, { w: 0.4, life: 0.34, warp: 0.3 }),
      (fT.y += 0.42 * n.k),
      e.irons.burst(12, fT, {
        size: [0.17, 0.2],
        even: !0,
        speed: [2.5, 5],
        up: [1.8, 4],
        color: 0x99a1b4,
        r: 0.6,
      }),
      B.shards(e, fT, 12, a, 1.1),
      e.strips
        .shape()
        .helix(TT, 0.5, _T, 0.55 * n.k, n.h * 1.15, 1.5, 0.12, { len: 0.5 })
        .attach(n.p[0]),
      e.glow.burst(N.shock, 1, z(e, fT, 0, 0.6, Q), { ramp: w.arcblue, k: 0.7 }),
      e.flash(fT, M.arcblue, 10, 4, 0.25),
      e.feel(fT, 0.25, null, n.id, { punch: 1 }));
}
var sD = A({
    tile: k.clock,
    ramp: `arcane`,
    mode: 4,
    life: [1, 1],
    s0: [1, 1],
    s1: [1.06, 1.06],
    add: 0.15,
    bright: 0.85,
    hold: 0.7,
    spin: 0,
    fadeIn: 0.08,
    cool: 0,
  }),
  cD = 0.62,
  lD = I(F.tail, `arcblue`, { alpha: 1, add: 0.3 });
function uD(e, t, n) {
  let { root: r, n: i, run: a, s: o } = t.a,
    s = e.ting.kopi,
    c = bT(t.t / cD),
    l = t.v[1];
  Z.subVectors(l, e.cam).setY(0).normalize();
  let u = 1 - bT((t.t - cD) / 0.25),
    d = l.x + Z.x * 0.7,
    f = l.z + Z.z * 0.7,
    p = l.y + 1.25;
  for (let [t, n, r] of [
    [0.62, 1, 0.09],
    [0.4, 0.16, 0.12],
  ]) {
    let i = -(1 - (1 - c) ** 2) * 12.6 * n + 0.5;
    (Q.set(d, p, f),
      fT.set(d + -Z.z * Math.sin(-i) * t * u, p + Math.cos(i) * t * u, f + Z.x * Math.sin(-i) * t * u),
      e.strips.shape().beam(lD, 0.034, Q, fT, r * u, { w1: 0.02, open: 0.01 }));
  }
  if (!i || c >= 1) {
    a &&
      !t.f[1] &&
      ((t.f[1] = 1),
      (a.t = a.life * 0.99),
      t.a.tr?.stop(),
      (t.a.tr = null),
      B.impact(e, z(e, o, 1, 0.45, Z), `arcane`, 0.5, { sparks: 0, light: 14 }),
      B.wave(e, l, 0.4, 1.8, `arcane`, { w: 0.3, life: 0.3, warp: 0.2, bright: 0.5 }),
      e.glow.burst(N.mote, 14, o.p[1], { anchor: o.a(1), k: 1.2 }));
    return;
  }
  let m = Math.round(xT(c) * (i - 1));
  (s.pose(r, a, m), (a.t = a.life * 0.12), s.where(r, m, pT));
  let h = bT((Math.hypot(pT.x - l.x, pT.z - l.z) - 0.6) / 0.7);
  ((a.k = 2.2 * h),
    (t.a.tr ??= e.strips.trail().start(wT, 0.7, { w: 0.2, taper: 1, sub: 3 })),
    h > 0.5 && t.a.tr.point(pT.x, pT.y + 0.62, pT.z));
  let g = Math.floor(m / Math.max(1, i / 7));
  (g !== t.f[0] &&
    h > 0.8 &&
    ((t.f[0] = g), s.stamp(r, m, { life: 0.85, k: 1.8, ramp: g % 2 ? w.arcblue : w.arcane })),
    e.glow.burst(N.geo, 1, pT.setY(pT.y + 0.6), { k: 0.7 }));
}
var dD = A({
    tile: [k.tri[0], ...k.shard, k.chunk[0], k.splinter[0]],
    ramp: `arcblue`,
    shape: `sphere`,
    v: [1.8, 4.6],
    vy: [0.6, 2.2],
    g: 10,
    drag: 1,
    life: [0.5, 0.95],
    s0: [0.12, 0.26],
    s1: [0.08, 0.18],
    spin: 9,
    add: 0.2,
    hold: 0.65,
    bounce: 0.3,
    r: [0.1, 0.4],
  }),
  fD = A({
    tile: k.facet,
    ramp: `arcblue`,
    mode: 4,
    life: [0.34, 0.34],
    s0: [0.62, 0.62],
    s1: [0.5, 0.5],
    rot: 0,
    add: 0.1,
    alpha: 0.7,
    bright: 0.6,
    hold: 0.3,
  }),
  pD = [1.75, -1.75, 3.14],
  mD = 1.35;
function hD(e, t, n) {
  let r = t.a,
    i = Math.atan2(e.cam.x - r.root.x, e.cam.z - r.root.z),
    a = (e) => Math.atan2(Math.sin(e), Math.cos(e)),
    o = pD.map((e) => a(t.f[8] + e - i));
  for (let e of [1, -1]) {
    let r = 0.95,
      i = 1;
    for (let a of [0, 1, 2]
      .filter((t) => (o[t] >= 0 ? 1 : -1) === e)
      .sort((e, t) => Math.abs(o[e]) - Math.abs(o[t])))
      ((o[a] = e * Math.max(r, Math.abs(o[a]))),
        (t.f[12 + a] += (i - t.f[12 + a]) * n),
        (r = Math.abs(o[a]) + 0.7),
        (i = 1.32));
  }
  for (let e = 0; e < 3; e++) t.f[9 + e] += a(i + o[e] - t.f[9 + e]) * n;
}
var gD = (e, t, n) => {
  let r = e.f[9 + t],
    i = mD * e.f[12 + t] * ST(e.t / 0.28),
    a = e.a;
  return (n.set(a.root.x + Math.sin(r) * i, 0, a.root.z + Math.cos(r) * i), n);
};
function _D(e, t, n) {
  (Z.copy(t),
    (Z.y += n * 0.55),
    e.glow.burst(dD, 22, Z, {}),
    e.glow.burst(N.star, 1, z(e, Z, 0, 0.4, hT), { ramp: w.arcblue, k: 0.7 }),
    e.debris.burst(6, Z, {
      color: 0xb9c8ff,
      size: [0.05, 0.12],
      speed: [1.5, 4],
      up: [1, 3],
      long: 1.6,
    }),
    B.wave(e, t, 0.2, 1.5, `arcblue`, { w: 0.3, life: 0.28, warp: 0.2 }),
    e.flash(Z, M.arcblue, 9, 4, 0.2));
}
var vD = {
  start(e, t) {
    let n = t.a;
    ((t.f[0] = t.f[1] = t.f[2] = 1),
      (t.f[8] = n.yaw),
      hD(e, t, 1),
      e.floor(n.root, fT),
      B.wave(e, fT, 0.3, 2.3, `arcblue`, { w: 0.4, life: 0.35, warp: 0.35 }));
    for (let r = 0; r < 3; r++) {
      gD(t, r, Q);
      let i = t.f[9 + r],
        a = n.root.x + Math.sin(i) * mD * 0.6,
        o = n.root.z + Math.cos(i) * mD * 0.6;
      (df(Q.setY(0), hT.copy(e.cam).setY(0), mT),
        e.glow.put(fD, a, e.gy(a, o) + n.h * 0.6, o, mT.x, 0, mT.z, 1),
        e.glow.burst(N.geo, 7, Z.set(a, n.root.y + 0.7, o), { ramp: w.arcblue }));
    }
    (e.skins.flash(n.view, Cs.arcane, 1.1, 0.4), e.feel(fT, 0.2, n.id, n.id, { punch: 1.5 }));
  },
  tick(e, t, n) {
    let r = t.a,
      i = r.view.root,
      a = e.ting.kopi;
    hD(e, t, 1 - Math.exp(-n * 6));
    for (let o = 0; o < 3; o++)
      t.f[o] &&
        (gD(t, o, Q),
        (Q.y = e.gy(Q.x, Q.z) - e.gy(r.root.x, r.root.z)),
        yT.makeTranslation(Q.x - r.root.x, Q.y, Q.z - r.root.z),
        a.image(i, o, yT),
        t.every(o, n, 1.6) &&
          e.glow.burst(N.glint, 2, Z.set(Q.x, r.root.y + Q.y + 0.75, Q.z), { ramp: w.arcblue, k: 0.8 }));
  },
  lose(e, t, n) {
    ((t.f[n] = 0), gD(t, n, Q), (Q.y = e.gy(Q.x, Q.z)), _D(e, Q, t.a.h), e.feel(Q, 0.2, null, t.a.id));
  },
  stack(e, t, n) {
    let r = t.f[0] + t.f[1] + t.f[2];
    for (; r > n;) (vD.lose(e, t, [0, 1, 2].filter((e) => t.f[e])[(T() * r) | 0]), r--);
  },
  end(e, t, n) {
    for (let r = 0; r < 3; r++)
      t.f[r] &&
        (n === `broken`
          ? vD.lose(e, t, r)
          : (gD(t, r, Q),
            Z.set(Q.x, e.gy(Q.x, Q.z) + 0.7, Q.z),
            e.glow.burst(dD, 9, Z, { k: 0.8 }),
            e.strips.shape().beam(TT, 0.28, Z, t.a.p[1], 0.16, { w1: 0.04, open: 0.3 })));
  },
};
j(N.mote, { ramp: `arcblue`, r: [1.2, 2.1], life: [0.5, 0.75], s0: [0.07, 0.12], s1: [0.03, 0.05] });
var yD = A({
    tile: k.drop,
    ramp: `arcblue`,
    shape: `ring`,
    r: [0.5, 0.9],
    v: [0, 0.1],
    vy: [1.1, 1.9],
    life: [0.7, 1],
    s0: [0.13, 0.2],
    s1: [0.07, 0.1],
    rot: 0,
    add: 0.3,
    hold: 0.6,
    fadeIn: 0.15,
  }),
  bD = wp(`arcane`, { big: 1.2, lamp: 10 }),
  xD = [0.5, 1.5, 2.5, 3.5],
  SD = {
    start(e, t) {
      (bD.start(e, t),
        e.floor(t.a.root, Z),
        t.keep(
          e.circles.put(L.arcane, Z.x, Z.y, Z.z, 1.9, { life: t.dur + 0.3, bright: 0.4 }),
          e.circles,
        ),
        B.wave(e, Z, 2.5, 0.5, `arcblue`, {
          w: 0.3,
          life: 0.5,
          warp: 0.2,
          pow: 1.4,
          alpha: 0.5,
          bright: 0.45,
        }));
    },
    tick(e, t, n) {
      let r = t.a;
      (bD.tick(e, t, n), yp(r, Q), e.floor(r.root, fT));
      for (let r = t.every(5, n, 5); r > 0; r--)
        ((t.f[1] += 2.4),
          e.strips
            .shape()
            .cork(TT, 0.62, pp(e, fT, 0.75, pT), Q, 1.2, 0.06, 1.25, 0.14, { phase: t.f[1], len: 0.5 }));
      for (let r = t.every(6, n, 22); r > 0; r--) {
        let t = T() * 6.283;
        e.glow.burst(yD, 1, Z.set(fT.x + Math.cos(t) * 0.5, fT.y + 0.1, fT.z + Math.sin(t) * 0.5), {});
      }
      t.f[2] < 4 &&
        t.t >= xD[t.f[2]] &&
        (t.f[2]++,
        B.wave(e, fT, 2.6, 0.4, `arcblue`, {
          w: 0.34,
          life: 0.34,
          warp: 0.35,
          pow: 1.3,
          alpha: 0.55,
          bright: 0.45,
        }),
        B.impact(e, Q, `arcblue`, 0.5 + 0.07 * t.f[2], { sparks: 0, light: 14 }),
        pT.copy(Q).addScaledVector(gT, 1.5 + 0.3 * t.f[2]),
        e.strips.shape().beam(TT, 0.36, Q, pT, 0.2, { w1: 0.03, open: 0.25 }),
        e.skins.flash(r.view, Cs.arcane, 0.9, 0.45),
        e.glow.burst(N.geo, 8, Q, { ramp: w.arcblue, k: 0.9 }));
    },
    end(e, t, n) {
      (bD.end(e, t, n),
        n === `done` &&
          (yp(t.a, Z),
          B.impact(e, Z, `arcblue`, 0.9, { sparks: 0, ring: !0, light: 18 }),
          e.floor(t.a.root, Q),
          B.wave(e, Q, 0.4, 2.8, `arcblue`, { w: 0.35, life: 0.4, warp: 0.3, bright: 0.5 }),
          e.glow.burst(yD, 14, Q, { k: 1.1 })));
    },
  },
  CD = pm(P.dust, {
    color: 0xe9dcff,
    v: [1.4, 3.2],
    vy: [0.2, 1.4],
    drag: 3.4,
    s0: [0.35, 0.5],
    s1: [0.7, 1],
    life: [0.5, 0.85],
    alpha: 0.92,
    soft: 0.25,
    r: [0.1, 0.5],
  }),
  wD = pm(CD, { color: 0xb58cf0, s0: [0.25, 0.36], s1: [0.5, 0.75] }),
  TD = j(N.feather, {
    ramp: `bone`,
    shape: `sphere`,
    v: [1.5, 4.2],
    vy: [1, 3],
    g: 2.2,
    drag: 2.4,
    s0: [0.17, 0.27],
    s1: [0.15, 0.24],
    life: [1.1, 1.9],
    add: 0,
    r: [0.1, 0.4],
    spin: 3,
  }),
  ED = j(N.glint, { ramp: `arcane`, v: [2, 5], drag: 4, s0: [0.12, 0.22] }),
  eO = ca({
    quad: 2,
    ramp: `dust`,
    bright: 0,
    base: 0.6,
    color: 1707272,
    life: 9,
    grow: 0.05,
    fade: 0.2,
  }),
  tO = j(N.spark, { ramp: `dust`, v: [1, 2.4], g: 9, life: [0.25, 0.4], s0: [0.03, 0.06], add: 0.1 });
function nO(e, t, n = 1) {
  (e.floor(t.root, Q),
    Z.set(Q.x, Q.y + 0.55, Q.z),
    e.puffs.burst(CD, 13, Z, { k: n }),
    e.puffs.burst(wD, 7, Z, { k: n }),
    e.glow.burst(TD, 15, Z, { k: n }),
    e.glow.burst(ED, 12, Z, {}),
    B.wave(e, Q, 0.3, 2.4, `arcane`, { w: 0.4, life: 0.35, warp: 0.35 }),
    e.flash(Z, M.arcane, 14, 5, 0.3));
}
var rO = {},
  iO = (e, t, n) => {
    let r = (t - e) % 6.28319;
    return (r > Math.PI && (r -= 6.28319), r < -Math.PI && (r += 6.28319), e + r * n);
  },
  aO = 0.72,
  oO = 0.95,
  sO = 2.55,
  cO = 4,
  lO = 4.6,
  uO = {
    start(e, t) {
      let n = t.a;
      ((t.f[0] = 0),
        (t.f[1] = n.yaw),
        (t.f[2] = 0),
        (t.f[3] = T() < 0.5 ? 1 : -1),
        e.floor(n.root, t.v[0]),
        t.v[1].copy(t.v[0]),
        t.keep(e.ground.put(eO, t.v[0].x, t.v[0].y, t.v[0].z, 0.55, { life: t.dur + 0.3 }), e.ground),
        t.again
          ? (n.view.setBeast?.(!0), (t.f[0] = 1))
          : (nO(e, n), e.feel(Q, 0.35, t.src?.id, n.id, { punch: 1.6 })));
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.t,
        a = t.f[3],
        o = t.dur - i;
      if ((!t.f[0] && i > 0.05 && ((t.f[0] = 1), r.view.setBeast?.(!0)), i < 0.05)) return;
      e.floor(r.root, fT);
      let s = t.v[0],
        c = r.speed > 0.8;
      ((rO.lift =
        rO.pitch =
        rO.roll =
        rO.nod =
        rO.turn =
        rO.tilt =
        rO.dangle =
        rO.stride =
        rO.squash =
        rO.glow =
          0),
        (rO.flap = 0.05),
        (rO.stretch = 1));
      let l = t.f[1],
        u = 10,
        d = 0;
      if (((rO.squash = (ST((i - 0.05) / 0.3) - 1) * 0.55 - 0.35 * Math.exp(-(i - 0.05) * 14)), c))
        ((l = Math.atan2(r.vel.x, r.vel.z)), (rO.stride = 1));
      else if (i < oO) {
        let e = Math.abs(Math.sin((i - 0.05) * 9));
        ((rO.lift = 0.3 * e * (1 - i / oO)),
          (rO.flap = 0.35 + 0.95 * Math.abs(Math.sin(i * 24))),
          (rO.turn = Math.sin(i * 11) * 0.7),
          (rO.stretch = 1.28),
          (rO.dangle = 0.3 * e));
      } else if (i < sO || i >= lO) {
        let e = i < sO ? i - oO : i - lO,
          n = i < sO ? sO - i : o,
          r = i < sO ? a : -a,
          c = e * 4.5 * r;
        ((d = aO * xT(e / 0.3) * xT(n / 0.3)),
          pT.set(fT.x + Math.cos(c) * d, fT.y, fT.z + Math.sin(c) * d),
          (l = Math.atan2(pT.x - s.x, pT.z - s.z)),
          Math.hypot(pT.x - s.x, pT.z - s.z) < 0.001 && (l = t.f[1]),
          (rO.stride = 1),
          (rO.pitch = 0.16),
          (rO.nod = -0.1 + Math.sin(i * 24) * 0.12),
          (rO.flap = 0.55 + 0.4 * Math.sin(i * 30)),
          (rO.roll = Math.sin(i * 24) * 0.09),
          (rO.lift = 0.05 * Math.abs(Math.sin(i * 24))),
          (u = 24));
      } else if (i < cO) {
        let n = (i - sO) * 2.15,
          o = n % 1,
          c =
            o < 0.22
              ? xT(o / 0.22)
              : o < 0.42
                ? 1 - 0.35 * Math.abs(Math.sin((o - 0.22) * 31))
                : 1 - xT((o - 0.42) / 0.25);
        ((rO.pitch = 0.62 * c),
          (rO.nod = c - 0.1),
          (rO.tilt = (1 - c) * 0.35 * Math.sin(n * 3.14)),
          (rO.turn = (1 - c) * 0.6 * Math.sin((n | 0) * 2.4 + 1)),
          (l = r.yaw + 0.9 * a),
          o > 0.2 &&
            (n | 0) != t.f[4] - 1 &&
            ((t.f[4] = (n | 0) + 1),
            dO(s, t.f[1], 0.62, Z),
            e.glow.burst(tO, 5, Z, { dir: gT }),
            e.puffs.burst(P.step, 1, Z, { k: 0.6 })));
      } else {
        let n = (i - cO) / 0.5999999999999996;
        ((rO.lift = 0.5 * Math.sin(Math.PI * n)),
          (rO.flap = 0.4 + 1.1 * Math.abs(Math.sin(i * 27))),
          (rO.stretch = 1.2),
          (rO.dangle = 0.5 * Math.sin(Math.PI * n)),
          !t.f[5] &&
            n > 0.25 &&
            ((t.f[5] = 1),
            t.v[2].copy(s),
            e.glow.burst(TD, 5, Z.set(s.x, s.y + 0.6, s.z), { k: 0.8, speed: 0.6 }),
            e.glow.burst(N.ringUp, 1, Z, { ramp: w.bone, k: 0.5 })));
      }
      if (
        (o < 0.45 &&
          ((rO.roll += Math.sin(i * 70) * 0.12),
          (rO.glow = (0.45 - o) * 2),
          (rO.squash += Math.sin(i * 55) * 0.1)),
        s.set(fT.x, fT.y, fT.z),
        d && s.copy(pT),
        (t.f[1] = iO(t.f[1], l, 1 - Math.exp(-n * u))),
        (t.f[6] += n * (c ? r.speed * 5 : 21)),
        (rO.legs = t.f[6]),
        (rO.farge = w.arcane),
        cl(e.ting, s, t.f[1], 1.3, rO),
        e.ground.move(t.kept[0].o, t.kept[0].born, s.x, s.y, s.z),
        t.f[5])
      ) {
        let n = Math.min(1, (i - cO) / 0.35);
        (Z.copy(t.v[2]),
          (Z.y += 0.15),
          vT.setFromAxisAngle(mT.set(0, 0, 1), 0.25 * Math.sin(i * 9) * Math.exp(-(i - lO) * 1.2)),
          e.ting.hegg.draw(Z, vT, 0.9 * ST(n), 0, 0, 0, 0.3));
      }
      if (rO.stride) for (let r = t.every(0, n, 9); r > 0; r--) e.puffs.burst(P.step, 1, s, { k: 0.85 });
      for (let r = t.every(1, n, rO.flap > 0.5 ? 5 : 1); r > 0; r--)
        e.glow.burst(TD, 1, Z.set(s.x, s.y + 0.7, s.z), { k: 0.75, speed: 0.35 });
    },
    end(e, t) {
      let n = t.a;
      (n.view.setBeast?.(!1),
        e.fresh(n),
        nO(e, n, 1.15),
        t.f[5] &&
          (Z.copy(t.v[2]),
          (Z.y += 0.15),
          e.debris.burst(6, Z, { color: 0xfff3e0, size: [0.05, 0.09], speed: [1, 2.4], up: [1, 2.4] })),
        e.feel(Q, 0.3, t.src?.id, n.id));
    },
  },
  dO = (e, t, n, r) => r.set(e.x + Math.sin(t) * n, e.y + 0.06, e.z + Math.cos(t) * n),
  fO = j(N.feather, {
    ramp: `bone`,
    shape: `ring`,
    r: [0.3, 0.45],
    v: [0, 0.1],
    vy: [0.2, 0.6],
    g: 0,
    swirl: 5,
    life: [0.5, 0.8],
    s0: [0.1, 0.15],
    s1: [0.06, 0.09],
    add: 0,
  }),
  pO = I(F.tail, `silence`, { add: 0.3, alpha: 0.9 }),
  mO = {
    isspyd: {
      release(e, t) {
        (yp(t, Z),
          B.impact(e, Z, `frost`, 0.45, { sparks: 0, star: N.spike, light: 10 }),
          B.shards(e, Z, 5, `frost`, 0.7));
      },
      fly: nE,
      hit: function (e, t, n, r) {
        let i = r.bonus === `frosset`,
          a = n.p[1];
        if (
          (df(t.p[1], a, mT),
          z(e, n, 1, 0.35 * n.k, fT),
          Z.copy(fT).addScaledVector(mT, -0.95),
          e.crystals.put(
            Z.x,
            Z.y + 0.12,
            Z.z,
            mT.x,
            mT.y - 0.1,
            mT.z,
            i ? 0.24 : 0.16,
            i ? 2.3 : 1.75,
            i ? 0.62 : 0.34,
            { grow: 0.02, fade: 0.1 },
          ),
          e.crystals.put(
            Z.x,
            Z.y + 0.12,
            Z.z,
            -mT.x,
            -mT.y + 0.1,
            -mT.z,
            i ? 0.22 : 0.145,
            i ? 0.75 : 0.55,
            i ? 0.62 : 0.34,
            { grow: 0.02, fade: 0.1 },
          ),
          Q.copy(a).addScaledVector(mT, 0.3 * n.k),
          e.glow.burst(eE, i ? 30 : 13, Q, { dir: mT, k: i ? 1.35 : 1 }),
          B.impact(e, fT, `frost`, i ? 0.7 : 0.6, { sparks: 0, star: N.spike, light: 14 }),
          e.puffs.burst(P.frost, 3, Q, { k: 0.6 }),
          !i)
        )
          e.feel(fT, 0.35, t.id, n.id, { punch: 1.8 });
        else {
          for (let t = 0; t < 11; t++) {
            let r = (t / 11) * 6.283 + D(0.2);
            (hT.set(0, Math.cos(r), 0),
              pT.crossVectors(gT, mT).normalize(),
              hT
                .addScaledVector(pT, Math.sin(r))
                .multiplyScalar(0.62)
                .addScaledVector(mT, E(0.6, 1.1))
                .normalize(),
              e.crystals.put(
                Q.x,
                Q.y,
                Q.z,
                hT.x,
                hT.y,
                hT.z,
                E(0.18, 0.28),
                E(0.8, 1.5) * n.k,
                E(0.45, 0.65),
                { grow: 0.05, fade: 0.14 },
              ));
          }
          (v1(e, n.p[0], 18, 1.1, n.h * 0.8), B.payoff(e, n, `frost`, 0.8, { src: t.id }));
        }
      },
    },
    flammesmell: {
      release(e, t, n) {
        (yp(t, Z),
          B.impact(e, Z, `fire`, 0.45, { sparks: 4, star: N.sun, light: 6 }),
          n &&
            (e.glow.burst(rE, 22, n.p[1], { anchor: n.a(1) }),
            e.floor(n.root, Q),
            B.wave(e, Q, 1.7, 0.3, `fire`, { w: 0.35, life: 0.14, warp: 0, pow: 1.2 })));
      },
      hit: function (e, t, n) {
        let r = e.engine.camera.quaternion,
          i = n.p[1],
          a = e.floor(n.root, O());
        Q.set(0, 0, -0.35).applyQuaternion(r);
        for (let t = 0; t < 7; t++) {
          let a = (t - 3) * 0.4,
            o = (t % 2 ? 1.25 : 1.85) * (0.75 + 0.25 * n.k);
          (hT
            .set(Math.sin(a) * o, Math.cos(a) * o, -0.2)
            .applyQuaternion(r)
            .add(i)
            .add(Q),
            Z.copy(i)
              .add(Q)
              .addScaledVector(gT, -0.35 * n.k),
            e.strips.shape().beam(ET, 0.3 + (t % 3) * 0.04, Z, hT, 0.34, { w1: 0.02, open: 0.28 }));
        }
        (pT.copy(a).addScaledVector(Q, 1),
          (pT.y = a.y + 0.2),
          e.puffs.burst(iE, 11, pT, {}),
          e.glow.burst(aE, 12, pT, { k: n.k }),
          e.glow.burst(oE, 16, i, {}),
          z(e, n, 1, 0.55, fT),
          B.impact(e, fT, `fire`, 0.72, { sparks: 0, star: N.sun, light: 24 }),
          e.ground.put(L.scorch, a.x, a.y, a.z, 1.5),
          B.wave(e, a, 0.3, 2.1, `fire`, { w: 0.4, life: 0.28, warp: 0.4 }),
          e.feel(fT, 0.6, t.id, n.id, { punch: 3 }));
      },
    },
    brennmerke: {
      release(e, t, n) {
        (yp(t, Z),
          B.impact(e, Z, `fire`, 0.4, { sparks: 3, star: N.sun, light: 6 }),
          n && e.strips.shape().cork(ET, 0.16, Z, n.p[1], 0.06, 0.12, 1.5, 0.14, { len: 0.5 }));
      },
      dot(e, t, n) {
        (e.glow.burst(N.ember, 5, n.p[1], {}), e.glow.burst(N.flame, 3, n.p[1], { k: 0.9 }));
      },
      hit(e, t, n) {
        (e.glow.burst(N.ember, 10, n.p[1], { k: 1.3 }), e.feel(n.p[1], 0.3, t.id, n.id));
      },
      burst: function (e, t, n, r) {
        Q.set(r.pos.x, e.gy(r.pos.x, r.pos.z), r.pos.z);
        let i = O().copy(Q);
        (fT.set(i.x, i.y + 1, i.z),
          _E(e, fT),
          e.puffs.burst(pE, 12, pT.set(i.x, i.y + 0.35, i.z), {}),
          e.glow.burst(oE, 30, fT, { k: 1.5 }),
          e.glow.burst(N.ember, 24, fT, { k: 1.7, speed: 2 }),
          e.debris.burst(14, fT, {
            color: 4860444,
            hot: 1.3,
            size: [0.07, 0.2],
            speed: [4, 9],
            up: [3, 7],
          }),
          e.ground.put(mE, i.x, i.y, i.z, 3.4),
          B.wave(e, i, 0.6, 5, `fire`, { w: 0.9, life: 0.38, warp: 0.7, bright: 0.5 }),
          B.wave(e, i, 1.2, 4.6, `fire`, {
            h: 1.1,
            wave: 0.8,
            life: 0.32,
            warp: 0,
            alpha: 0.4,
            bright: 0.45,
          }),
          e.warps.put(fT.x, fT.y, fT.z, 0.4, 4.4, 0.4, 0.8),
          n &&
            (z(e, n, 1, 0.8, Z),
            e.glow.put(
              xf(k.ring, `fire`, { s1: [1.7, 1.7], sizePow: 4, hold: 0.35 }),
              Z.x,
              Z.y,
              Z.z,
              0,
              0,
              0,
              0.62,
              0,
              0,
              -1,
              0.42,
            ),
            e.glow.burst(N.shock, 1, Z, { ramp: w.fire, k: 1.5 })),
          e.flash(fT, M.fire, 15, 10, 0.35),
          e.feel(i, 0.95, t?.id, n?.id, { punch: 4, dur: 0.5 }));
      },
    },
    frostring: {
      release(e, t) {
        (yp(t, Z),
          B.impact(e, Z, `frost`, 0.5, { sparks: 0, light: 10 }),
          e.glow.burst(N.flake, 8, Z, {}));
      },
      zone: wE,
    },
    magirover: {
      release(e, t, n) {
        n &&
          (yp(t, Z),
          B.impact(e, Z, `arcane`, 0.4, { sparks: 0, light: 8 }),
          e.strips.shape().cork(wT, 0.18, Z, n.p[1], 0.05, 0.25, 1.6, 0.1, { len: 0.6 }));
      },
      lift: function (e, t, n, r) {
        let [, i] = a5(r.aura),
          a = e.ting.play(tD, rD, { s: t, t: n, ramp: i, id: r.aura, bands: [] }, iD),
          o = z(e, n, 1, 0.5 * n.k, a.v[0]),
          s = Math.max(0.9, n.k),
          c = e.freeAnchor(o);
        (e.glow.put(EE, 0, 0, 0, 0, 0, 0, 0.78 * s, c, 0, w.arcane, tD),
          (a.f[2] = c),
          (a.f[0] = c5(e, o, r.aura, { size: 0.4 * s, life: tD, rim: !1 })));
        for (let t = 0; t < 3; t++)
          a.a.bands.push(
            e.strips
              .shape()
              .band(I(F.tail, i, { add: 0.3 }), n.p[1], o, 0.1, {
                sag: 0,
                amp: 0.12,
                waves: 1 + t * 0.4,
                speed: 9 + t * 3,
              }),
          );
        (e.skins.flash(n.view, Cs.arcane, 1, 0.45),
          B.impact(e, o, `arcane`, 0.45, { sparks: 0, light: 9 }),
          e.warps.put(o.x, o.y, o.z, 0.2, 1.2, 0.3, 0.4));
      },
    },
    losne: {
      release(e, t, n) {
        (yp(t, Z),
          B.impact(e, Z, `arcblue`, 0.4, { sparks: 0, light: 8 }),
          n && n !== t && e.strips.shape().beam(TT, 0.2, Z, n.p[1], 0.09, { open: 0.06 }));
      },
      lift: function (e, t, n, r) {
        let i = e.ting.play(0.55, oD, { t: n, id: r.aura }, (e, t) => {
          u5(e, t.v[0], t.a.id, 1.05);
        });
        (z(e, n, 1, 0.5 * n.k, Z),
          (Z.y += 0.35 * n.k),
          (i.f[0] = c5(e, Z, r.aura, { size: 0.34 * Math.max(0.9, n.k), life: 0.55 })),
          e.skins.flash(n.view, Cs.arcane, 0.7, 0.4));
      },
    },
    tilbakespoling: {
      blink: function (e, t, n, r) {
        let i = e.ting.kopi,
          a = t.view.root,
          o = i.length(a);
        (Q.set(r.pos.x, e.gy(r.pos.x, r.pos.z), r.pos.z),
          fT.set(r.to.x, e.gy(r.to.x, r.to.z), r.to.z),
          i.hold(a, 1.22));
        let s = e.ting.play(
          0.9199999999999999,
          uD,
          { s: t, root: a, n: o, run: o ? i.stamp(a, 0, { life: 2, k: 2.2 }) : null },
          (e, t) => {
            (t.a.run && (t.a.run.t = t.a.run.life * 0.99), t.a.tr?.stop());
          },
        );
        (s.v[0].copy(Q),
          s.v[1].copy(fT),
          (s.f[0] = -1),
          e.glow.put(sD, fT.x, fT.y + 0.09, fT.z, 0, 1, 0, 1.45, 0, 0, w.arcane, 0.97),
          Z.subVectors(fT, e.cam).setY(0).normalize(),
          e.glow.put(
            sD,
            fT.x + Z.x * 0.75,
            fT.y + 1.25,
            fT.z + Z.z * 0.75,
            -Z.x,
            0,
            -Z.z,
            0.95,
            0,
            0,
            w.arcblue,
            0.9199999999999999,
          ),
          e.circles.put(L.arcane, Q.x, Q.y, Q.z, 1.2, { life: 0.6 }),
          B.impact(e, Z.set(Q.x, Q.y + 0.7, Q.z), `arcblue`, 0.5, { sparks: 0, light: 10 }),
          e.glow.burst(N.geo, 12, Z, { ramp: w.arcblue }),
          e.skins.flash(t.view, Cs.arcane, 1.2, 0.8200000000000001),
          e.feel(fT, 0.2, t.id, t.id, { punch: 3, dur: 0.4 }));
      },
      heal(e, t, n) {
        e.glow.burst(N.glint, 10, n.p[1], { ramp: w.life, k: 1.2 });
      },
    },
    speilbilder: {},
    nykraft: { cast: SD },
    forvandling: {
      cast: wp(`arcane`, {
        ground: L.arcane,
        extra(e, t, n, r, i) {
          for (let a = t.every(3, n, 9 + 8 * r); a > 0; a--) e.glow.burst(fO, 1, i, { anchor: t.k });
        },
      }),
      release(e, t, n) {
        n &&
          (yp(t, Z),
          B.impact(e, Z, `arcane`, 0.5, { sparks: 0, light: 10 }),
          e.strips.shape().cork(pO, 0.22, Z, n.p[1], 0.05, 0.4, 2, 0.13, { len: 0.7 }),
          e.strips.shape().cork(wT, 0.22, Z, n.p[1], 0.05, 0.4, 2, 0.13, { len: 0.7, phase: 3.14 }));
      },
    },
  },
  hO = { brennmerke: gE, frostring: TE, speilbilder: vD, forvandling: uO },
  gO =
    (e, t, n = 9) =>
    ({ S: r, he: i, me: a, pal: o, sim: s }) => {
      let c = o ?? i;
      r.vfx.onEvent(
        {
          t: s.time,
          type: `auraOn`,
          src: c.id,
          dst: c.id,
          aura: e,
          ability: t ?? e,
          dur: n,
          pos: c.pos,
        },
        s,
      );
    },
  _O =
    (e, t, n) =>
    ({ S: r, he: i, me: a, pal: o, sim: s }) => {
      let c = o ?? i,
        l = (n) =>
          r.vfx.onEvent(
            { t: s.time, pos: { ...c.pos }, src: a.id, dst: c.id, aura: e, ability: t, ...n },
            s,
          );
      (l({ type: `castRelease`, school: `arkan` }),
        l({ type: `dispel`, stolen: !!n }),
        l({ type: `auraOff`, reason: n ? `stolen` : `dispel` }),
        n && l({ type: `auraOn`, dst: a.id, dur: 5 }));
    },
  vO = {
    isspyd: {
      d: 9,
      t: [0.12, 0.2, 0.27, 0.35, 0.42, 1.24, 1.3, 1.42],
      at: [
        [
          1.2,
          ({ fake: e, me: t, he: n }) =>
            e({
              type: `damage`,
              src: t.id,
              dst: n.id,
              ability: `isspyd`,
              school: `frost`,
              amount: 900,
              bonus: `frosset`,
            }),
        ],
      ],
    },
    flammesmell: { d: 7, t: [0.05, 0.12, 0.16, 0.2, 0.25, 0.33, 0.45, 0.8] },
    brennmerke: { d: 5, w: 11, back: 1, t: [0.12, 0.3, 4, 9.2, 11, 12.24, 12.32, 12.6] },
    frostring: {
      d: 7,
      w: 12,
      up: 2.5,
      cx: 2,
      t: [0.2, 0.55, 0.95, 2, 2.3, 4, 7.9, 8.15],
      at: [[1.9, ({ place: e, he: t }) => e(t.id, 8.35, 0, -1.57)]],
    },
    magirover: {
      d: 7,
      foe: `orc-shaman`,
      t: [0.05, 0.15, 0.27, 0.4, 0.55, 0.7, 0.8, 1.05],
      at: [
        [0.01, gO(`andelop`)],
        [0.02, _O(`andelop`, `magirover`, !0)],
      ],
    },
    losne: {
      d: 7,
      heal: 1,
      w: 6,
      t: [0.05, 0.12, 0.2, 0.28, 0.38, 0.5, 0.6, 0.9],
      at: [[0.01, _O(`frostbolt`, `losne`)]],
    },
    tilbakespoling: {
      d: 9,
      w: 7.5,
      cx: -1,
      t: [1.1, 2.03, 2.12, 2.25, 2.4, 2.55, 2.7, 3],
      at: [
        [
          0.12,
          ({ S: e, place: t, sim: n, me: r }) => {
            t(r.id, -4, 0.8, 1.9);
            let i = e.vfx.fx.ting.kopi,
              a = e.views.get(r.id).root;
            (a.position.set(-4, 0, 0.8),
              i.clear(a),
              (r.trail.length = 0),
              (r.cooldowns = {}),
              n.setInput(r.id, { fwd: 1 }));
          },
        ],
        [
          0.65,
          ({ me: e }) => {
            e.yaw = e.input.yaw = 0.9;
          },
        ],
        [
          1.2,
          ({ sim: e, me: t }) => {
            e.setInput(t.id, { fwd: 0 });
          },
        ],
        [
          1.98,
          ({ press: e, me: t }) => {
            ((t.cooldowns = {}), e(t, `tilbakespoling`, t));
          },
        ],
      ],
    },
    speilbilder: {
      d: 4.5,
      t: [0.05, 0.15, 0.35, 1.5, 2.06, 2.2, 3.1, 8.1],
      at: [
        [
          2,
          ({ S: e, sim: t, me: n }) =>
            e.vfx.onEvent(
              {
                t: t.time,
                type: `auraStack`,
                dst: n.id,
                src: n.id,
                aura: `speilbilder`,
                ability: `speilbilder`,
                stacks: 2,
                pos: n.pos,
              },
              t,
            ),
        ],
        [
          3,
          ({ S: e, sim: t, me: n }) =>
            e.vfx.onEvent(
              {
                t: t.time,
                type: `auraStack`,
                dst: n.id,
                src: n.id,
                aura: `speilbilder`,
                ability: `speilbilder`,
                stacks: 1,
                pos: n.pos,
              },
              t,
            ),
        ],
      ],
    },
    nykraft: { d: 4.5, t: [0.2, 0.55, 0.9, 1.6, 2.56, 3.54, 4.05, 4.3] },
    forvandling: { d: 5, t: [1.3, 1.9, 1.96, 2.1, 3.4, 4.9, 6.3, 7.9] },
  },
  yO = e({ abilities: () => mA, auras: () => hA, plan: () => gA }),
  $ = O(),
  bO = O(),
  xO = O(),
  SO = O(),
  CO = O(),
  wO = O(),
  TO = O(0, 1, 0),
  EO = O(),
  ek = new Tt(),
  tk = new Tt(),
  nk = new n(),
  rk = (e) => {
    let t = Math.min(1, Math.max(0, e));
    return t * t * (3 - 2 * t);
  },
  ik = (e) => {
    let t = Math.min(1, Math.max(0, e)) - 1;
    return 1 + 2.6 * t * t * t + 1.6 * t * t;
  },
  ak = (e, t) => ((e.glow.pool.f[t + 10] = Math.PI), (e.glow.pool.f[t + 20] = -2), t),
  ok = (e, t) => (
    (e.f[15] += e.a.moved ?? 0),
    e.f[15] < t ? !1 : ((e.f[15] = 0), e.a.u.grounded !== !1)
  ),
  sk = I(F.tail, `holy`, { add: 0.35, alpha: 0.9 }),
  ck = I(F.ring, `holy`, { bright: 0.8 }),
  lk = I(F.beam, `holy`, { alpha: 0.6, bright: 0.5 }),
  uk = (e, t) =>
    A({
      tile: e,
      ramp: `holy`,
      life: [1, 1],
      s0: [1, 1],
      add: 0.12,
      hold: 0.97,
      rot: 0,
      cool: 0,
      fadeIn: 0.01,
      ...t,
    }),
  dk = I(F.beam, `holy`, { alpha: 1, bright: 1.1 }),
  fk = I(F.beam, `holy`, { alpha: 0.9, bright: 0.9 }),
  pk = {
    release(e, t) {
      e.after(
        0.1,
        (e, t) => {
          let n = t.p[4];
          (e.glow.burst(N.spike, 1, n, { ramp: w.holy, k: 0.6 }), e.flash(n, M.holy, 8, 4, 0.2));
        },
        e,
        t,
      );
    },
    fly: {
      start(e, t) {
        let n = t.v[0];
        (t.own(e.strips.shape().band(dk, n, n, 0.13, { amp: 0, waves: 0 })),
          t.trails.push(e.strips.trail().start(sk, 0.2, { w: 0.2, taper: 1, sub: 2 })),
          t.keep(e.glow.put(mk, n.x, n.y, n.z, 0, 0, 0, 0.5, 0, 0, -1, 9), e.glow),
          (t.light = e.light({ color: M.holy, intensity: 7, radius: 5, position: n })));
      },
      tick(e, t, n) {
        let r = t.v[0],
          i = t.shapes[0],
          a = t.v[1];
        (i &&
          (i.a.copy(r).addScaledVector(a, -Math.min(2.2, t.t * 46)),
          i.b.copy(r).addScaledVector(a, 0.35),
          (i.k = 1)),
          $.copy(r).addScaledVector(a, 0.3),
          e.glow.move(t.kept[0].o, t.kept[0].born, $.x, $.y, $.z, 0.5),
          t.trails[0].point(r.x, r.y, r.z),
          t.light.position.copy(r));
        for (let i = t.every(0, n, 17); i > 0; i--)
          e.strips.shape().ring(ck, 0.3, r, 0.12, 0.5, 0.07, { normal: a, pow: 2.4 });
        for (let i = t.every(1, n, 40); i > 0; i--) e.glow.burst(N.glint, 1, r, { k: 0.8 });
      },
    },
    hit(e, t, n) {
      let r = t.root.distanceTo(n.root) > 10,
        i = r ? 1.35 : 0.9,
        a = z(e, n, 1, 0.5, $);
      (df(t.p[1], n.p[1], bO),
        xO.copy(a).addScaledVector(bO, 2.1 * i),
        SO.copy(a).addScaledVector(bO, -0.6),
        e.strips.shape().beam(fk, 0.24, SO, xO, 0.2 * i, { w1: 0.02, open: 0.2 }));
      for (let t = 0; t < (r ? 3 : 1); t++)
        e.strips
          .shape()
          .ring(ck, 0.24 + t * 0.06, pp(e, n.p[1], 0.55, wO), 0.5, (0.95 + t * 0.35) * i, 0.12, {
            delay: t * 0.05,
            normal: bO,
            pow: 2.8,
          });
      ((bO.y += 0.25),
        B.impact(e, a, `holy`, 0.5 * i, { dir: bO, sparks: r ? 22 : 12, star: N.spike, light: 12 }),
        r &&
          (pp(e, n.p[1], 0.7, wO),
          e.glow.put(hk, wO.x, wO.y, wO.z, 0, 0, 0, 1.25),
          B.wave(e, e.floor(n.root, wO), 0.3, 2.4, `holy`, { w: 0.35, life: 0.3, warp: 0.35 })),
        e.feel(a, r ? 0.55 : 0.35, t.id, n.id, { punch: r ? 2.4 : 1.4 }));
    },
  },
  mk = uk(k.glint, { spin: 9 }),
  hk = A({
    tile: k.sunrays,
    ramp: `holy`,
    life: [0.34, 0.36],
    s0: [0.7, 0.7],
    s1: [1.35, 1.35],
    sizePow: 4,
    add: 0.2,
    hold: 0.25,
    cool: 0.2,
    spin: 1.2,
    alpha: 0.9,
  }),
  gk = {
    release(e, t) {
      (e.glow.burst(N.mote, 14, t.p[4], { ramp: w.holy, anchor: t.a(4), k: 1.2 }),
        e.flash(t.p[4], M.holy, 10, 4, 0.25));
    },
    fly: {
      start(e, t) {
        for (let n = 0; n < 2; n++)
          t.trails.push(
            e.strips
              .trail()
              .start(sk, n ? 0.16 : 0.3, {
                w: n ? 0.22 : 0.62,
                taper: 0.9,
                sub: 3,
                dim: n ? 0 : 0.35,
                blunt: !n,
              }),
          );
        t.light = e.light({ color: M.holy, intensity: 14, radius: 7, position: t.v[0] });
      },
      tick(e, t, n) {
        let r = t.v[0],
          i = t.v[1];
        (ek.setFromAxisAngle(TO, Math.atan2(i.x, i.z) + Math.PI / 2),
          ek.multiply(tk.setFromEuler(nk.set(0, 0, -t.t * 27))),
          e.hammers.draw(r, ek, 1.15 * Math.min(1, 0.4 + t.t * 7)),
          $.copy(r).addScaledVector(i, -0.45),
          t.trails[0].point($.x, $.y, $.z),
          wO.set(0, 0.62, 0).applyQuaternion(ek).add(r),
          t.trails[1].point(wO.x, wO.y, wO.z),
          t.light.position.copy(r));
        for (let i = t.every(0, n, 40); i > 0; i--)
          e.glow.burst(N.ember, 1, r, { ramp: w.holy, k: 1.7 });
      },
    },
    hit(e, t, n) {
      let r = z(e, n, 1, 0.5, $);
      (df(t.p[1], n.p[1], bO),
        (bO.y = 0.5),
        B.impact(e, r, `holy`, 0.75, { dir: bO, sparks: 30, star: N.spike, light: 20 }),
        pp(e, n.p[1], 0.8, wO),
        e.glow.put(hk, wO.x, wO.y, wO.z, 0, 0, 0, 1.5),
        e.glow.burst(N.shock, 1, wO, { ramp: w.holy, k: 1.7 }),
        e.floor(n.root, xO),
        e.ground.put(L.crack, xO.x, xO.y, xO.z, 1.9, { life: 3 }),
        e.circles.put(L.holy, xO.x, xO.y, xO.z, 1.9, { life: 0.7 }),
        B.wave(e, xO, 0.3, 3.8, `holy`, { w: 0.6, life: 0.38, warp: 0.6 }),
        B.dust(e, xO, 11, 1.1, { ring: !0 }),
        e.debris.burst(9, xO, { color: 0x9a6a3c, size: [0.06, 0.16], speed: [2, 5], up: [3, 6] }),
        pp(e, n.root, 0.8, SO).setY(xO.y),
        bO.set(SO.x, xO.y + 8, SO.z),
        e.strips.shape().beam(lk, 0.45, bO, SO, 0.5, { w1: 0.8, open: 0.08 }),
        e.feel(r, 0.8, t.id, n.id, { punch: 3.2 }));
    },
  },
  _k = A({
    tile: k.chevron,
    ramp: `holy`,
    mode: 2,
    life: [1.1, 1.1],
    s0: [0.42, 0.42],
    s1: [0.5, 0.5],
    sizePow: 3,
    add: 0.15,
    hold: 0.45,
    rot: 0,
    cool: 0.1,
    fadeIn: 0.02,
    bright: 1.1,
  }),
  vk = I(F.tail, `holy`, { alpha: 0.85, add: 0.25 }),
  yk = {
    start(e, t) {
      let n = t.a;
      for (let n = 0; n < 2; n++)
        t.trails.push(e.strips.trail().start(vk, 0.4, { w: 0.2, taper: 1, sub: 3 }));
      (e.skins.on(n.view, yk, Cs.holy, { rank: 1, gain: 0.25, rate: 8 }),
        t.again ||
          (e.floor(n.root, $),
          B.wave(e, $, 0.3, 2.6, `holy`, { w: 0.4, life: 0.35, warp: 0.4 }),
          B.dust(e, $, 9, 1, { ring: !0 }),
          e.glow.burst(N.feather, 6, n.p[1], {}),
          e.flash(n.p[1], M.holy, 9, 5, 0.3),
          e.feel($, 0.15, n.id, n.id, { punch: 2.6, dur: 0.4 })));
    },
    tick(e, t, n) {
      let r = t.a,
        i = r.dir.z,
        a = -r.dir.x;
      for (let e = 0; e < 2; e++) {
        let n = e ? 1 : -1,
          o = t.trails[e];
        o &&
          ((o.k = Math.min(1, r.speed / 5) * Math.min(1, (t.dur - t.t) / 0.3)),
          o.point(
            r.p[1].x + i * 0.36 * n * r.k,
            r.p[1].y + 0.12 + 0.06 * Math.sin(t.t * 15 + e * 2),
            r.p[1].z + a * 0.36 * n * r.k,
          ));
      }
      if (
        (ok(t, 1.35) &&
          (e.floor(r.root, bO),
          (e.glow.pool.f[e.glow.put(_k, bO.x, bO.y + 0.05, bO.z, 0, 0, 0, 1) + 10] =
            Math.atan2(r.vel.x, r.vel.z) + Math.PI),
          e.puffs.burst(P.step, 3, bO, { k: 1.4 }),
          e.glow.burst(N.spark, 4, bO, { dir: TO, ramp: w.holy, k: 0.6 })),
        r.speed > 3)
      )
        for (let i = t.every(0, n, 4.5); i > 0; i--)
          e.echoes.put(r.view, { life: 0.24, k: 0.4, ramp: w.holy });
    },
    end(e, t) {
      (e.skins.off(t.a.view, yk, 6), e.glow.burst(N.glint, 6, t.a.p[1], {}));
    },
  },
  bk = j(N.mote, { ramp: `holy`, r: [1.2, 2.2], life: [0.16, 0.2], s0: [0.06, 0.1] }),
  xk = A({
    tile: k.sunrays,
    ramp: `holy`,
    life: [0.46, 0.46],
    s0: [0.6, 0.6],
    s1: [2.5, 2.5],
    sizePow: 5,
    add: 0.25,
    hold: 0.2,
    cool: 0.15,
    spin: 0.8,
  }),
  Sk = {
    release(e, t) {
      e.glow.burst(bk, 26, t.p[1], { anchor: t.a(1) });
    },
    act: {
      dur: 0.6,
      start() {},
      tick(e, t) {
        if (t.t < 0.15 || t.f[0]) return;
        t.f[0] = 1;
        let n = t.a,
          r = pp(e, n.p[1], 0.7, $);
        ((r.y += 0.3),
          e.floor(n.root, bO),
          e.glow.put(xk, r.x, r.y, r.z, 0, 0, 0, 1),
          e.glow.put(xk, r.x, r.y, r.z, 0, 0, 0, 0.62, 0, 0.05),
          B.wave(e, bO, 0.8, 8.2, `holy`, { w: 0.75, life: 0.42, warp: 0.7, pow: 2.2 }),
          B.wave(e, bO, 0.8, 8, `holy`, { h: 1.1, wave: 0.3, life: 0.4, warp: 0, alpha: 0.5, pow: 2.2 }),
          e.circles.put(L.holy, bO.x, bO.y, bO.z, 3, { life: 0.8 }));
        for (let t = 0; t < 9; t++) {
          let n = (t / 9) * 6.283 + 0.2;
          (xO.set(bO.x + Math.cos(n) * 0.7, bO.y + 1.2, bO.z + Math.sin(n) * 0.7),
            SO.set(bO.x + Math.cos(n) * 6.5, bO.y + 1 + E(0, 0.9), bO.z + Math.sin(n) * 6.5),
            e.strips.shape().beam(lk, 0.3, xO, SO, 0.42, { w1: 0.02, open: 0.3 }));
        }
        (B.dust(e, bO, 9, 1, { ring: !0 }),
          e.flash(n.p[1], M.holy, 18, 11, 0.4),
          e.feel(bO, 0.55, n.id, n.id, { punch: 3, dur: 0.4 }));
      },
    },
  },
  Ck = {
    start(e, t) {
      let n = t.a;
      if (
        (B.emblem(e, t, k.blind, `holy`, { size: 0.31 }),
        e.skins.on(n.view, Ck, Cs.holy, { rank: 2, gain: 0.5, rate: 4 }),
        t.again)
      )
        return;
      let r = z(e, n, 2, 0.45, $);
      (e.glow.burst(N.sun, 1, r, { ramp: w.holy, k: 0.85 }),
        e.glow.burst(N.glint, 8, r, {}),
        e.feel(r, 0.3, t.src?.id, n.id, { punch: 1.3 }));
    },
    tick(e, t, n) {
      let r = t.a;
      for (let i = t.every(0, n, 6); i > 0; i--) e.glow.burst(N.glint, 1, r.p[3], { k: 0.8 });
    },
    end(e, t, n) {
      (e.skins.off(t.a.view, Ck, 5),
        e.glow.burst(N.glint, n === `broken` ? 14 : 6, t.a.p[2], { k: 1.1 }),
        n === `broken` && e.glow.burst(N.shock, 1, z(e, t.a, 2, 0.4, $), { ramp: w.holy, k: 0.5 }));
    },
  },
  wk = j(N.flame, {
    ramp: `holy`,
    life: [0.4, 0.62],
    s0: [0.3, 0.42],
    s1: [0.2, 0.3],
    vy: [2, 3.4],
    r: [0.3, 0.5],
    bright: 0.95,
  }),
  Tk = {
    release(e, t) {
      e.glow.burst(N.glint, 8, t.p[4], {});
    },
    lift(e, t, n) {
      e.floor(n.root, $);
      for (let t = 0; t < 4; t++)
        (bO.copy($), (bO.y += t * 0.32 * n.k), e.glow.burst(wk, 7, bO, { k: n.k, delay: t * 0.045 }));
      (e.strips
        .shape()
        .helix(sk, 0.6, EO, 0.55 * n.k, n.h * 0.95, 1.6, 0.09, {})
        .attach(n.p[0]),
        e.circles.put(L.holy, $.x, $.y, $.z, 1.2 * n.k, { life: 0.7 }),
        e.after(0.12, (e, t) => ip.dispel(e, t, `holy`), e, n),
        e.skins.flash(n.view, Cs.holy, 0.8, 0.4),
        e.flash(n.p[1], M.holy, 11, 5, 0.35));
    },
  },
  Ek = {
    start(e, t) {
      let n = t.a;
      if (
        (B.emblem(e, t, k.crest, `holy`, { size: 0.34 }),
        e.skins.on(n.view, Ek, Cs.holy, { rank: 2, gain: 0.3, rate: 6 }),
        !t.again)
      ) {
        for (let r of [n, t.src])
          if (r) {
            let t = z(e, r, 1, 0.45, $);
            (e.glow.burst(N.ringUp, 1, t, { ramp: w.holy, k: 0.9 }),
              e.glow.burst(N.spark, 8, t, { dir: TO, ramp: w.holy }),
              e.floor(r.root, bO),
              B.wave(e, bO, 0.3, 1.8, `holy`, { w: 0.35, life: 0.35 }));
          }
        t.src && e.flash(t.src.p[1], M.holy, 10, 5, 0.3);
      }
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.src;
      if (!i || i.hidden) return;
      t.f[0] = Math.max(0, t.f[0] - n * 2.6);
      let a = i.p[1].distanceTo(r.p[1]),
        o = Math.min(1, t.t / 0.18);
      (bO.lerpVectors(i.p[1], r.p[1], o),
        dp(e, i.p[1], bO, Math.min(0.9, 0.12 + a * 0.045) * (1 - 0.7 * t.f[0]), 0.23, 0.4 + t.f[0]));
      for (let a = t.every(0, n, 7); a > 0; a--)
        ($.lerpVectors(i.p[1], r.p[1], T()),
          ($.y -= 0.15),
          e.glow.burst(N.ember, 1, $, { ramp: w.holy, k: 1.2 }));
    },
    end(e, t) {
      let n = t.a,
        r = t.src;
      if ((e.skins.off(n.view, Ek, 5), r))
        for (let t = 1; t < 7; t++)
          ($.lerpVectors(r.p[1], n.p[1], t / 7),
            e.irons.burst(2, $, {
              size: [0.2, 0.2],
              even: !0,
              speed: [0.5, 2],
              up: [0.5, 2],
              color: 0xf0b040,
            }));
    },
  };
function eA(e, t, n) {
  for (let t of e.actors.values()) {
    let r = e.dir.aura(t, `offerhand`);
    r?.started &&
      r.src === n &&
      ((r.f[0] = 1),
      e.strips.shape().cork(vk, 0.32, t.p[1], n.p[1], 0.05, 0.14, 1.2, 0.12, { len: 0.5 }),
      e.skins.boost(t.view, Ek, 0.5));
  }
  let r = z(e, n, 1, 0.45, $);
  (e.glow.burst(N.spike, 1, r, { ramp: w.holy, k: 0.6 }),
    e.glow.burst(N.spark, 6, r, { dir: TO, ramp: w.holy, k: 0.8 }));
}
var tA = 4,
  nA = uk(k.crest, { bright: 0.95, alpha: 0.9 }),
  rA = Ci({
    style: `beam`,
    ramp: `holy`,
    bright: 0.8,
    alpha: 0.9,
    add: 0.2,
    nu: 3,
    nv: 0.6,
    soft: 0.12,
  }),
  iA = j(N.glint, {
    shape: `ring`,
    v: [0, 0.1],
    vy: [0.7, 1.5],
    r: [0, 0],
    life: [0.8, 1.2],
    s0: [0.07, 0.13],
  }),
  aA = ip.zone({
    ramp: `holy`,
    radius: 10,
    quad: 1,
    alpha: 0.3,
    bright: 0.16,
    base: 0.1,
    color: 8010244,
    spin: 0.1,
    wall: 1.2,
    pulse: 0,
    light: 5,
    start(e, t, n) {
      for (let r = 0; r < tA; r++)
        t.keep(e.glow.put(nA, n.x, n.y, n.z, 0, 0, 0, 0.5, 0, 0, -1, t.dur + 0.5), e.glow);
      t.own(e.strips.shape().hoop(rA, $.copy(n).setY(n.y + 0.08), 9.9, 0.2, { arms: 0, speed: 0.5 }));
      let r = t.a ?? t.src;
      (e.feel(n, 0.35, r?.id, r?.id, { punch: 2.6, dur: 0.4 }),
        r &&
          (pp(e, r.root, 0.8, SO),
          (SO.y = n.y),
          bO.set(SO.x, n.y + 9, SO.z),
          e.strips.shape().beam(lk, 0.6, bO, SO, 0.5, { w1: 0.8 }),
          e.glow.burst(N.feather, 8, r.p[1], {})));
    },
    extra(e, t, n, r, i) {
      let a = (e.ward ??= { t: 0, x: 0, z: 0 });
      ((a.t = e.now), (a.x = r.x), (a.z = r.z));
      let o = t.shapes[0],
        s = ik(t.t / 0.45),
        c = (t.f[3] = Math.max(0, t.f[3] - n * 3));
      o &&
        (o.c.set(r.x, r.y + 0.08, r.z),
        (o.r0 = 9.9 * Math.min(1, rk(t.t / 0.4))),
        (o.k = 1),
        o.turn(0, 1, 0));
      let l = 0;
      for (let n of t.kept) {
        if (n.pool !== e.glow) continue;
        let a = (l / tA) * 6.283 + t.t * 0.35,
          o = 9.8 * s;
        (e.glow.move(
          n.o,
          n.born,
          r.x + Math.cos(a) * o,
          r.y + 0.8 + 0.06 * Math.sin(t.t * 2.4 + l),
          r.z + Math.sin(a) * o,
          0.68 * i * Math.min(1, t.t / 0.25) * (1 + 0.3 * c),
        ),
          l++);
      }
      for (let a = t.every(4, n, 16 * i); a > 0; a--) {
        let t = T() * 6.283;
        e.glow.burst(iA, 1, $.set(r.x + Math.cos(t) * 9.8, r.y + 0.1, r.z + Math.sin(t) * 9.8), {});
      }
    },
    end(e, t, n) {
      B.wave(e, n, 9.8, 7, `holy`, { w: 0.4, life: 0.35, alpha: 0.6, warp: 0 });
    },
  }),
  oA = {
    start(e, t) {
      (e.skins.on(t.a.view, oA, Cs.holy, { rank: 1, gain: 0.28, rate: 6 }),
        t.again || B.sign(e, t.a, k.crest, `holy`, { size: 0.3, s: 3, life: 0.7, by: 0.3, y: 0.15 }));
    },
    tick(e, t, n) {
      for (let r = t.every(0, n, 4); r > 0; r--) e.glow.burst(N.glint, 1, t.a.p[1], { k: 1.1 });
    },
    end(e, t) {
      e.skins.off(t.a.view, oA, 5);
    },
  },
  sA = ip.tether(`holy`, { w: 0.115, sag: 0.45, amp: 0.16, beads: 7, waves: 1.5, speed: 2.6 }),
  cA = {
    start(e, t) {
      sA.start(e, t);
      let n = t.a;
      t.again ||
        (e.floor(n.root, $),
        B.sign(e, n, k.plus, `holy`, { size: 0.3, s: 3, life: 0.8, by: 0.3, y: 0.15 }),
        B.wave(e, $, 0.3, 1.7, `holy`, { w: 0.3, life: 0.35 }),
        e.flash(n.p[1], M.holy, 8, 5, 0.3));
    },
    tick(e, t, n) {
      (sA.tick(e, t, n), (t.f[0] = Math.max(0, t.f[0] - n * 2.4)));
      for (let e of t.shapes)
        e.k = Math.min(1, t.t / 0.2) * (0.75 + 0.6 * t.f[0]) * Math.min(1, (t.dur - t.t) / 0.4);
    },
    end: sA.end,
  },
  lA = uk(k.wing, { bright: 1.15, add: 0.2, fadeIn: 0.02 }),
  uA = uk(k.sunring, { bright: 0.9, add: 0.2, spin: 0.7 }),
  dA = uk(k.sunrays, { bright: 0.55, add: 0.3, spin: -0.35, alpha: 0.7 }),
  fA = 1.7,
  pA = {
    start(e, t) {
      let n = t.a,
        r = 1.9;
      ($.copy(n.p[1]),
        t.keep(e.glow.put(dA, $.x, $.y, $.z, 0, 0, 0, 1, 0, 0, -1, r), e.glow),
        t.keep(e.glow.put(uA, $.x, $.y, $.z, 0, 0, 0, 1, 0, 0, -1, r), e.glow),
        t.keep(ak(e, e.glow.put(lA, $.x, $.y, $.z, 0, 0, 0, 1, 0, 0, -1, r)), e.glow),
        t.keep(e.glow.put(lA, $.x, $.y, $.z, 0, 0, 0, 1, 0, 0, -1, r), e.glow),
        e.floor(n.root, $),
        pp(e, $, 1.1, SO),
        (SO.y = $.y),
        bO.set(SO.x, $.y + 11, SO.z),
        e.strips.shape().beam(lk, 0.8, bO, SO, 0.35, { w1: 0.6, open: 0.08 }),
        e.circles.put(L.holy, $.x, $.y, $.z, 3, { life: 1.6, bright: 0.5 }),
        B.wave(e, $, 0.4, 6, `holy`, { w: 0.7, life: 0.55, warp: 0.6 }),
        B.dust(e, $, 8, 1, { ring: !0 }),
        e.skins.on(n.view, pA, Cs.holy, { rank: 5, gain: 0.8, rate: 5 }),
        e.flash(n.p[1], M.holy, 16, 10, 0.8),
        e.feel($, 0.6, t.src?.id, n.id, { punch: 3, dur: 0.5 }));
    },
    tick(e, t, n) {
      let r = t.a,
        i = t.t / fA,
        a = ik(t.t / 0.32),
        o = Math.min(1, Math.max(0, 1.67 - t.t) / 0.35),
        s = 0.1 * Math.sin(Math.max(0, t.t - 0.32) * 5),
        c = e.glow,
        l = r.k;
      (bO.copy(r.p[1]),
        (bO.y += 0.35 * l + 0.25 * rk(i)),
        pp(e, bO, 0.6, SO),
        CO.set(1, 0, 0).applyQuaternion(e.engine.camera.quaternion));
      let u = o;
      (c.move(t.kept[0].o, t.kept[0].born, SO.x, SO.y, SO.z, 1.5 * l * a),
        c.tone(t.kept[0].o, t.kept[0].born, 0.2, 0.3 * u),
        c.move(t.kept[1].o, t.kept[1].born, SO.x, SO.y + 0.62 * l, SO.z, 0.5 * l * a),
        c.tone(t.kept[1].o, t.kept[1].born, 0.5, u));
      for (let i = 0; i < 2; i++) {
        let u = i ? 1 : -1,
          d = t.kept[2 + i],
          f = (0.85 * (1 - a) - 0.12 + s) * u,
          p = (0.72 + 0.28 * a) * l;
        (xO.copy(SO).addScaledVector(CO, u * 1.5 * p),
          (xO.y += 0.35),
          (t.f[i] += (e.screens(xO, 0.95 * l, 0.9 * l, r) - t.f[i]) * Math.min(1, n * 12)),
          c.move(
            d.o,
            d.born,
            SO.x + CO.x * u * 1.5 * p,
            SO.y + 0.35 * a + s * 0.6,
            SO.z + CO.z * u * 1.5 * p,
            1.4 * l * (0.35 + 0.65 * a),
            i ? -f : Math.PI - f,
          ),
          c.tone(d.o, d.born, 0.55, o * (1 - 0.93 * t.f[i])));
      }
      for (let r = t.every(0, n, 13 * o); r > 0; r--)
        e.glow.burst(N.feather, 1, $.copy(SO).addScaledVector(CO, D(1.5) * l), { k: 1.3 });
      for (let i = t.every(1, n, 18 * o); i > 0; i--) {
        let t = T() < 0.5 ? -1 : 1;
        e.glow.burst(
          iA,
          1,
          $.set(r.root.x + CO.x * t * E(0.55, 0.9), r.root.y + 0.1, r.root.z + CO.z * t * E(0.55, 0.9)),
          { k: 1.1 },
        );
      }
    },
    end(e, t) {
      (e.skins.off(t.a.view, pA, 4), e.glow.burst(N.feather, 8, t.a.p[1], { k: 1.2 }));
    },
  },
  mA = {
    lyspil: pk,
    vredeshammer: gk,
    blendendelys: Sk,
    rensendelys: Tk,
    offerhand: {
      release(e, t) {
        e.glow.burst(N.glint, 6, t.p[4], {});
      },
      dot: eA,
      hit: eA,
    },
    vernesirkel: { zone: aA },
    lysband: {
      heal: function (e, t, n) {
        let r = e.dir.aura(n, `lysband`);
        (r?.started &&
          ((r.f[0] = 1),
          r.src &&
            e.strips.shape().cork(vk, 0.4, r.src.p[1], n.p[1], 0.08, 0.24, 1.4, 0.16, { len: 0.45 })),
          e.after(
            0.2,
            (e, t) => {
              (e.glow.burst(N.glint, 12, t.p[1], { k: 1.3 }),
                e.glow.burst(N.halo, 1, t.p[1], { ramp: w.holy, k: 0.8 }),
                e.floor(t.root, $),
                e.circles.put(L.holy, $.x, $.y, $.z, 0.9 * t.k, { life: 0.6 }));
            },
            e,
            n,
          ));
      },
    },
    sistehap: {
      release(e, t) {
        e.glow.burst(N.glint, 10, t.p[4], { k: 1.2 });
      },
      heal(e, t, n, r) {
        let i = e.dir.begin(`hap` + n.id, pA, n, t, r, fA);
        (i && e.dir.go(i),
          t !== n &&
            e.strips.shape().cork(vk, 0.35, t.p[1], n.p[1], 0.08, 0.2, 1.5, 0.14, { len: 0.6 }));
      },
    },
  },
  hA = { ridderspore: yk, blendendelys: Ck, offerhand: Ek, vernesirkel: oA, lysband: cA },
  gA = {
    lyspil: { d: 12, t: [0.08, 0.16, 0.24, 0.33, 0.4, 0.44, 0.5, 0.75] },
    vredeshammer: { d: 10, hp: 0.2, t: [0.12, 0.24, 0.34, 0.44, 0.52, 0.58, 0.7, 1.3] },
    ridderspore: { run: 1, t: [0.05, 0.15, 0.3, 0.6, 1, 2, 3.5, 4.1] },
    blendendelys: { d: 5, extra: 1, w: 11, t: [0.08, 0.14, 0.18, 0.24, 0.34, 0.5, 1.6, 3.3] },
    rensendelys: {
      heal: 1,
      at: [
        [
          0.02,
          ({ fake: e, me: t, pal: n }) =>
            e({ type: `dispel`, src: t.id, dst: n.id, ability: `rensendelys`, aura: `frostbolt` }),
        ],
      ],
      t: [0.05, 0.08, 0.15, 0.24, 0.32, 0.42, 0.6, 1],
    },
    offerhand: {
      heal: 1,
      d: 5,
      t: [0.05, 0.15, 0.3, 0.8, 1.24, 1.34, 4, 8.1],
      at: [
        [
          1.2,
          ({ fake: e, me: t, he: n }) =>
            e({
              type: `damage`,
              src: n.id,
              dst: t.id,
              ability: `offerhand`,
              school: `fysisk`,
              amount: 120,
              dot: !0,
            }),
        ],
      ],
    },
    vernesirkel: { heal: 1, w: 21, up: 2.5, t: [0.05, 0.15, 0.3, 0.6, 1.5, 3, 5.6, 6.3] },
    lysband: {
      heal: 1,
      d: 5,
      t: [0.05, 0.15, 0.4, 1, 1.26, 1.4, 1.55, 4],
      at: [
        [
          1.2,
          ({ fake: e, me: t, pal: n }) =>
            e({ type: `heal`, src: t.id, dst: n.id, ability: `lysband`, school: `hellig`, amount: 300 }),
        ],
      ],
    },
    sistehap: { heal: 1, back: 1.2, t: [0.05, 0.12, 0.2, 0.32, 0.55, 0.9, 1.4, 1.8] },
  },
  _A = O(),
  vA = O(),
  yA = O();
O(0, 1, 0);
var bA = { lam: k.star5, fengsel: k.swirl5, frykt: k.skull, rot: k.thorn, demp: k.shout },
  xA = { add: 0, bright: 1.05, hold: 0.93, fadeIn: 0.02, s1: [0.94, 0.94], sizePow: 1 },
  SA = A({
    tile: [k.chunk[0], k.tri[0], ...k.shard],
    ramp: `stone`,
    shape: `sphere`,
    v: [0.4, 1.6],
    vy: [0.2, 1.2],
    g: 9,
    drag: 0.8,
    life: [0.5, 0.9],
    s0: [0.07, 0.14],
    s1: [0.05, 0.1],
    spin: 8,
    add: 0,
    hold: 0.75,
    r: [0.02, 0.2],
    cool: 0,
  }),
  CA = j(N.ember, { ramp: `stone`, add: 0, g: 1.5 }),
  wA = A({
    tile: k.crest,
    ramp: `stone`,
    life: [1, 1],
    s0: [1, 1],
    s1: [1.1, 1.1],
    add: 0,
    bright: 1.05,
    hold: 0.93,
    rot: 0,
    fadeIn: 0.02,
    cool: 0,
  }),
  TA = A({
    tile: k.facet,
    ramp: `frost`,
    mode: 4,
    life: [0.34, 0.34],
    s0: [0.75, 0.75],
    s1: [0.95, 0.95],
    sizePow: 4,
    rot: 0,
    add: 0.2,
    hold: 0.45,
    cool: 0.1,
  });
function EA(e, t, n) {
  let r = bA[n] ?? k.star5,
    i = 0.36 * Math.max(0.85, t.k);
  (_A.copy(t.p[3]),
    (_A.y += 0.16 * t.k),
    z(e, _A, 0, 0.35, vA),
    e.glow.put(wA, vA.x, vA.y, vA.z, 0, 0, 0, i * 1.55, 0, 0, w.stone, 0.46),
    e.glow.put(xf(r, `stone`, xA), vA.x, vA.y, vA.z, 0, 0, 0, i, 0, 0, w.stone, 0.46),
    e.after(0.4, ej, e, vA.clone()),
    e.puffs.burst(P.step, 3, t.p[0], { k: 1.2 }));
}
function ej(e, t) {
  (e.glow.burst(SA, 15, t, { k: 1.15 }),
    e.glow.burst(CA, 5, t, {}),
    e.puffs.burst(P.step, 3, t, { k: 1.1 }));
}
function tj(e, t, n, r) {
  return (
    t ? df(n.p[1], t.p[1], _A) : _A.copy(n.dir),
    vA.copy(n.p[1]).addScaledVector(_A, 0.75 * n.k),
    yA.subVectors(e.cam, vA).normalize().multiplyScalar(0.7).add(_A).normalize(),
    e.glow.put(TA, vA.x, vA.y, vA.z, yA.x, yA.y, yA.z, 0.62 * n.k, 0, 0, w[r]),
    e.glow.burst(N.spark, 8, vA, { dir: _A, ramp: w[r] }),
    e.flash(vA, M[r] ?? 0xffffff, 7, 4, 0.2),
    vA
  );
}
var nj = {
  isblokk(e, t, n) {
    let r = tj(e, t, n, `frost`);
    (B.shards(e, r, 9, `frost`, 0.9),
      e.debris.burst(4, r, {
        color: 0x9fd4ff,
        size: [0.05, 0.12],
        speed: [1.5, 3.5],
        up: [1, 3],
        long: 1.5,
      }));
  },
  gudeskjold(e, t, n) {
    tj(e, t, n, `holy`);
  },
  vernendehand(e, t, n) {
    (tj(e, t, n, `holy`), B.sign(e, n, k.hand, `holy`, { size: 0.5, life: 0.4 }));
  },
  skyggekappe(e, t, n) {
    (tj(e, t, n, `shadow`),
      e.puffs.burst(P.shadow, 6, n.p[1], { k: 0.8 }),
      e.glow.burst(N.wisp, 10, n.p[1], { k: 1.1 }),
      e.skins.flash(n.view, Cs.night, 1.2, 0.4));
  },
  jernvilje(e, t, n) {
    (B.sign(e, n, k.fist, `rage`, { size: 0.46, life: 0.45 }),
      e.skins.flash(n.view, Cs.rage, 1, 0.35),
      z(e, n, 1, 0.5, _A),
      e.glow.burst(N.shock, 1, _A, { ramp: w.rage, k: 0.8 }));
  },
  frihet(e, t, n) {
    ny(e, n, `holy`);
  },
  krigsrus(e, t, n) {
    ny(e, n, `rage`);
  },
};
function rj(e, t, n, r) {
  r.reason === `nocast`
    ? (z(e, n, 3, 0.3, _A),
      e.puffs.burst(P.step, 3, _A, { k: 1.2 }),
      e.glow.put(xf(k.shout, `stone`, xA), _A.x, _A.y + 0.1, _A.z, 0, 0, 0, 0.24, 0, 0, w.stone, 0.32))
    : r.by === `dr`
      ? EA(e, n, r.cat)
      : nj[r.by]
        ? nj[r.by](e, t, n)
        : dm(e, n);
}
var ij = [l6, d5, SS, dT, yO];
Object.assign({}, ...ij.map((e) => e.plan));
var aj = Object.assign({}, ph, lg, g_, b1, x0, s2, s6, ...ij.map((e) => e.abilities), {
    arena: {
      dot(e, t, n) {
        (e.floor(n.root, uj),
          e.glow.burst(N.flame, 4, uj, { k: 0.8 * n.k }),
          e.glow.burst(N.ember, 4, uj, { k: 1.1 }));
      },
    },
  }),
  oj = Object.assign({}, gh, vg, v_, t0, lv, c2, c6, ...ij.map((e) => e.auras)),
  sj = { natur: Ep.storm, frost: Ep.frost, ild: Ep.fire, arkan: Ep.arcane, hellig: Ep.holy },
  cj = {
    krigsrus: `blood`,
    stormand: `storm`,
    nattenstime: `shadow`,
    arkanglod: `arcane`,
    gyllenvrede: `holy`,
  },
  lj = { 'undead-rogue': F.dagger },
  uj = O(),
  dj = O(),
  fj = O(),
  pj = O(0, 1, 0),
  mj = {},
  hj = 0.76,
  gj = class {
    constructor(e) {
      ((this.fx = e),
        (e.dir = this),
        (this.pool = Array.from({ length: 128 }, () => new hf())),
        (this.live = new Map()),
        (this.swings = Array.from({ length: 24 }, () => ({ on: !1, a: null, t: [null, null] }))));
    }
    aura(e, t) {
      let n = e && this.live.get(`aura` + e.id + t);
      return n?.started ? n : null;
    }
    begin(e, t, n, r, i, a) {
      if (!t) return null;
      this.finish(e, `byttet`);
      let o = this.pool.find((e) => !e.on);
      return o ? (o.init(t, n, r, i, a), (o.wait = 0), (o.thin = 0), this.live.set(e, o), o) : null;
    }
    finish(e, t = `slutt`) {
      let n = this.live.get(e);
      n &&
        (this.live.delete(e),
        n.started && !this.fx.calm?.done && (!n.a?.hidden || n.zone)
          ? n.def.end?.(this.fx, n, t)
          : n.mesh && (n.mesh.visible = !1),
        n.release(this.fx),
        (n.started = !1));
    }
    thrown(e, t) {
      return e.startsWith(`hjem`) || (e.startsWith(`pil`) && t.ev.ability === `skjoldkast`);
    }
    settle(e) {
      for (let [t, n] of [...this.live])
        n.aura === `forvandling`
          ? this.finish(t)
          : this.thrown(t, n) || (n.dur = Math.min(n.dur, n.t + e));
    }
    close(e, t) {
      let n =
          e.type === `projectileHit`
            ? `pil` + e.projectileId
            : e.type === `auraOff`
              ? `aura` + e.dst + e.aura
              : e.type === `zoneOff`
                ? `sone` + e.zoneId
                : null,
        r = n && this.live.get(n);
      if (
        (r &&
          (this.live.delete(n),
          r.mesh && (r.mesh.visible = !1),
          r.release(this.fx, 0.1),
          (r.started = !1)),
        e.type === `projectile` &&
          e.ability === `skjoldkast` &&
          this.launch(e, this.fx.actor(e.src), this.fx.actor(e.dst), aj.skjoldkast),
        e.type === `projectileHit` && e.ability === `skjoldkast`)
      ) {
        let n = this.fx.actor(e.src);
        n && !n.hidden && this.fx.after(0.02, xj, this, n, { ...e.pos, sim: t });
      }
    }
    go(e) {
      return ((e.started = !0), e.def.start?.(this.fx, e), e);
    }
    onEvent(e, t) {
      let n = this.fx;
      n.actors.size || n.sync(t);
      let r = n.actor(e.src),
        i = n.actor(e.dst),
        a = aj[e.ability] ?? mj,
        o = !r || !r.hidden;
      switch ((n.fresh(r), n.fresh(i), e.type)) {
        case `castStart`:
          if (r) {
            let t = this.begin(`kast` + r.id, a.cast ?? sj[e.school], r, i, e, e.dur);
            t && this.go(t);
          }
          break;
        case `castStop`:
          if (r) {
            let t = `kast` + r.id,
              i = this.live.has(t);
            (this.finish(t, e.reason),
              i &&
                e.reason !== `done` &&
                e.ability !== `virvel` &&
                e.reason !== `dead` &&
                B.fizzle(n, r, sf[e.school] ?? `arcane`, e.reason === `interrupt`));
          }
          break;
        case `castRelease`:
          if (r && (o || e.ability === `forsvinn`)) {
            if (
              (a.release?.(n, r, i, e),
              e.ability === `kjedelyn` && e.instant && e6.release(n, r, i),
              e.ability === `lysdom` && i && this.judged(r, i))
            ) {
              let t = this.begin(`aktdom` + r.id, r6, r, i, e, 0.6);
              t && ((t.f[0] = 0.13), this.go(t));
            }
            if (a.toss && i) {
              let t = this.begin(`hammer` + r.id, a.toss, r, i, e, 0.58);
              t && this.go(t);
            }
            if (a.act) {
              let t = this.begin(`akt` + e.ability + r.id, a.act, r, i, e, a.act.dur);
              t && this.go(t);
            }
          }
          break;
        case `swing`:
          r && o && this.swing(e, r, i, a);
          break;
        case `damage`:
          i && this.damage(e, r ?? i, i, a);
          break;
        case `heal`:
          i &&
            !i.hidden &&
            (a.heal && a.heal(n, r ?? i, i, e),
            e.crit &&
              !e.dot &&
              (n.glow.burst(N.glint, 12, i.p[1], { ramp: w[sf[e.school]] ?? w.holy, k: 1.3 }),
              n.glow.burst(N.ringUp, 1, z(n, i, 1, 0.4, uj), { ramp: w.holy, k: 1.1 })));
          break;
        case `absorb`:
          if (i && !i.hidden) {
            let t = this.live.get(`aura` + i.id + (e.aura ?? `steinhud`));
            t?.started && t.def.absorb?.(n, t, e, r);
          }
          break;
        case `auraStack`:
          if (i) {
            let t = this.live.get(`aura` + i.id + e.aura);
            (t?.started && t.def.stack?.(n, t, e.stacks, t.stacks), t && (t.stacks = e.stacks));
          }
          break;
        case `miss`:
          if (i && !i.hidden && e.reason === `immune`) {
            let t = this.live.get(`aura` + i.id + (e.by ?? `gudeskjold`));
            t?.started && t.def.ward ? t.def.ward(n, t, r, e) : rj(n, r, i, e);
          } else
            i && !i.hidden && e.reason === `nocast`
              ? rj(n, r, i, e)
              : i && !i.hidden && e.reason === void 0 && um(n, i);
          break;
        case `dodge`:
          if (i && !i.hidden) {
            let e = this.live.get(`aura` + i.id + `unnvik`);
            e?.started ? e.def.dodge(n, e, r) : um(n, i);
          }
          break;
        case `parry`:
        case `block`:
          if (i && !i.hidden) {
            let t = e.by && this.aura(i, e.by);
            t?.def.parry ? t.def.parry(n, t, r, e) : (e.type === `parry` ? cm : sm)(n, i, r);
          }
          break;
        case `auraOn`:
          if (i) {
            let t = oj[e.aura],
              a = `aura` + i.id + e.aura;
            if (!t || (t.ownOnly && i.id !== n.playerId)) break;
            let o = this.live.get(a);
            if (e.refresh && o && !t.end) {
              o.dur = o.t + e.dur;
              break;
            }
            o && (o.def.end, this.live.delete(a), o.release(n, 0.1), (o.started = !1));
            let s = this.begin(a, t, i, r, e, e.dur);
            s &&
              ((s.aura = e.aura),
              (s.stacks = e.stacks ?? 1),
              (s.again = !!o),
              this.carried?.key === a && ((s.wait = this.carried.until), (this.carried = null)),
              !i.hidden && s.wait <= n.now && this.go(s));
          }
          break;
        case `auraOff`:
          i && this.finish(`aura` + i.id + e.aura, e.reason);
          break;
        case `interrupt`:
          if (i) {
            let t = z(n, i, 2, 0.6, uj);
            (n.glow.burst(N.shock, 1, t, { ramp: w.silence, k: 0.55 }),
              n.feel(t, 0.3, e.src, e.dst, { punch: 1.5 }));
          }
          break;
        case `charge`:
          if (r) {
            let t = this.begin(`løp` + r.id, a.charge, r, i, e, e.dur);
            t && this.go(t);
          }
          break;
        case `leap`:
          if (r) {
            let t = this.begin(`sprang` + r.id, a.leap, r, r, e, e.dur);
            t && this.go(t);
          }
          break;
        case `dispel`:
          (e.stolen &&
            r &&
            i &&
            !i.hidden &&
            (this.carried = { key: `aura` + r.id + e.aura, until: n.now + hj }),
            i &&
              !i.hidden &&
              (a.lift
                ? a.lift(n, r ?? i, i, e)
                : ip.dispel(n, i, sf[e.school] ?? `arcane`, { to: e.stolen ? r : null })));
          break;
        case `reflect`:
          r &&
            (aj[e.by]?.mirror
              ? aj[e.by].mirror(n, r, i, e)
              : ip.reflect(n, r, i, sf[e.school] ?? `arcane`));
          break;
        case `intercept`:
          i && aj.dekkvenn?.intercept?.(n, i, n.actor(e.saved), r);
          break;
        case `swallow`: {
          let t = this.live.get(`sone` + e.zoneId);
          t?.started && t.def.swallow?.(n, t, e, r, i);
          break;
        }
        case `burst`:
          a.burst?.(n, r, i, e);
          break;
        case `blink`:
          r && a.blink?.(n, r, i, e);
          break;
        case `knockback`:
          if (i) {
            let t = this.begin(`kastet` + i.id, bj, i, r, e, e.dur);
            t && this.go(t);
          }
          break;
        case `projectile`:
          this.launch(e, r, i, a);
          break;
        case `projectileHit`:
          this.arrive(e, r, i, a, t);
          break;
        case `zoneOn`: {
          let t = this.begin(`sone` + e.zoneId, a.zone, r, r, e, e.dur);
          t && ((t.zone = !0), t.v[0].set(e.pos.x, n.gy(e.pos.x, e.pos.z), e.pos.z), this.go(t));
          break;
        }
        case `zoneOff`:
          this.finish(`sone` + e.zoneId, e.reason ?? `slutt`);
          break;
        case `jump`:
          r && o && n.puffs.burst(P.step, 5, n.floor(r.root, uj), { k: 1.35 * r.k });
          break;
        case `land`:
          if (r && o) {
            let t = Math.min(1.6, 0.6 + (e.amount ?? 0) / 14);
            (n.puffs.burst(fm.land, Math.round(5 + 4 * t), n.floor(r.root, uj), { k: t * r.k }),
              r.id === n.playerId && t > 0.9 && n.engine.shake(0.07 * t, 0.16));
          }
          break;
        case `death`:
          if (i) {
            for (let e of [`kast`, `løp`, `hammer`, `sprang`]) this.finish(e + i.id, `dead`);
            hm(n, i, e);
            let t = r && r !== i && Object.keys(cj).find((e) => this.aura(r, e));
            (i.lastHit,
              t
                ? o6(n, r, i, cj[t])
                : r &&
                  r !== i &&
                  (e.ability === `nadestot` || e.ability === `vredeshammer`) &&
                  o6(n, r, i, e.ability === `nadestot` ? `blood` : `holy`));
          }
          break;
        case `stealthOn`:
          r && (o || e.ability === `forsvinn`) && aj.snik.stealth(n, r);
          break;
        case `stealthOff`:
          r && n.puffs.burst(P.shadow, 4, r.p[0], { k: 0.7 });
          break;
        case `gates`:
          this.gates(e.open !== !1);
      }
    }
    cheer(e) {
      let t = this.fx;
      for (let n of t.actors.values())
        if (n.u.team === e && !n.u.dead) for (let e = 0; e < 14; e++) t.after(e * 0.13, vj, t, n, e);
    }
    swing(e, t, n, r) {
      let i = this.fx,
        a = Math.max(0, e.hitAt - e.t);
      if ((r.swing?.(i, t, n, e, a), r.trail === void 0 && e.ability !== `auto`)) return;
      let o = this.swings.find((e) => !e.on) ?? this.swings[0];
      ((o.on = !0),
        (o.a = t),
        (o.look = r.trail?.look ?? lj[t.klass] ?? F.steel),
        (o.dur = r.trail?.dur ?? 0.16),
        (o.soft = e.ability === `auto`),
        (o.from = i.now + a - 0.11),
        (o.to = i.now + a + 0.13),
        (o.t[0] = o.t[1] = null),
        (o.moved = 0),
        (o.p = o.p ?? [O(), O()]),
        o.p[0].copy(t.wt.r),
        o.p[1].copy(t.wt.l));
    }
    blades(e) {
      let t = this.fx;
      for (let n of this.swings)
        if (n.on) {
          let r = n.a,
            i = t.now > n.to,
            a = _d[r.klass].l ? 2 : 1;
          for (let o = 0; o < a; o++) {
            let a = o ? `l` : `r`,
              s = r.wt[a],
              c = s.distanceTo(n.p[o]) / Math.max(e, 0.001);
            if ((n.p[o].copy(s), i || t.now < n.from)) i && (n.t[o]?.stop(), (n.t[o] = null));
            else if (
              (!n.t[o] && c > 5.5 && (n.t[o] = t.strips.trail().start(n.look, n.dur, { sub: 5 })),
              n.t[o])
            ) {
              let e = r.wb[a];
              ((n.t[o].L.alpha = n.look.alpha * (n.soft ? 0.7 : 1)),
                n.t[o].add(e.x, e.y, e.z, s.x, s.y, s.z));
            }
          }
          i && (n.on = !1);
        }
    }
    judged(e, t) {
      return !(!t.u.flags?.stunned || t.u.flags?.incapacitated) || !!this.aura(e, `gyllenvrede`);
    }
    damage(e, t, n, r) {
      let i = this.fx;
      (e.amount > 0 && !e.dot && (n.lastHit = e),
        e.dot
          ? (n.hidden || r.dot?.(i, t, n, e),
            n.id === i.playerId && e.amount > 0 && i.engine.shake(0.05, 0.12))
          : (r.hit
              ? r.hit(i, t, n, e)
              : (nm(i, t, n, 1, t.klass === `undead-rogue`),
                i.feel(n.p[1], e.heavy ? 0.3 : 0.17, e.src, e.dst)),
            e.bonus
              ? l2[e.bonus]?.(i, t, n)
              : e.crit &&
                (rm(
                  i,
                  n,
                  r.hit ? (sf[e.school] === `impact` ? `rage` : (sf[e.school] ?? `impact`)) : `impact`,
                  e.ability === `auto` ? 0.7 : 1,
                ),
                i.feel(n.p[1], 0.35, e.src, e.dst, { punch: 2.6 }))));
    }
    launch(e, t, n, r) {
      let i = this.fx;
      if (e.instant) {
        (t &&
          n &&
          (r.hop?.(i, t, n, {
            ...e,
            first: aj.kjedelyn && this.lastHop !== e.t && t.u.klass === `orc-shaman`,
          }),
          e.ability === `kjedelyn` && i.charged !== void 0 && e6.hop(i, t, n)),
          (this.lastHop = e.t));
        return;
      }
      let a = e.ability === `meteor` ? r.drop : r.fly;
      if (!a) return;
      let o = this.begin(`pil` + e.projectileId, a, t, n, e, e.dur ?? 9);
      o &&
        ((o.zone = !0),
        (o.pid = e.projectileId),
        e.ability !== `meteor` &&
          (t ? yp(t, o.v[2]) : o.v[2].set(e.pos.x, e.pos.y, e.pos.z),
          e.ability === `skjoldkast` && o.v[2].set(e.pos.x, e.pos.y, e.pos.z),
          o.v[0].copy(o.v[2]),
          df(o.v[0], fj.set(e.to.x, e.to.y, e.to.z), o.v[1]),
          (o.total = o.v[0].distanceTo(fj)),
          (o.gone = 0),
          (o.k = i.freeAnchor(o.v[0]))),
        this.go(o));
    }
    arrive(e, t, n, r, i) {
      let a = this.fx;
      (this.finish(`pil` + e.projectileId, e.fizzled ? `borte` : `treff`),
        e.ability === `meteor`
          ? r.land(a, t, e, this.live.get(`sone` + e.zoneId))
          : ((e.fizzled || e.blocked) &&
              (uj.set(e.pos.x, e.pos.y, e.pos.z),
              B.impact(a, uj, sf[e.school] ?? `impact`, 0.4, { sparks: 5, dir: pj, light: 6 })),
            e.ability === `skjoldkast` &&
              t &&
              a.after(0.05, xj, this, t, { x: e.pos.x, y: e.pos.y, z: e.pos.z, sim: i })));
    }
    gates(e) {
      let t = this.fx;
      if (e)
        for (let e of [-36, 36])
          for (let n = 0; n < 9; n++)
            (uj.set(-3.8 + n * 0.95, t.gy(0, e), e),
              t.puffs.burst(P.dust, 2, uj, { k: 1.5, delay: E(0, 0.5) }),
              n % 3 == 0 &&
                (dj.set(uj.x, 5.8, e),
                t.puffs.burst(P.dust, 2, dj, { k: 1.1, delay: E(0, 0.4) }),
                t.debris.burst(2, dj, {
                  color: 8215100,
                  up: [0, 0.6],
                  speed: [0.2, 0.9],
                  size: [0.03, 0.08],
                })));
    }
    update(e, t) {
      let n = this.fx,
        r = n.calm?.done;
      if (!(e <= 0)) {
        if ((r || this.blades(e), t.projectiles))
          for (let e of t.projectiles) {
            let r = this.live.get(`pil` + e.id);
            if (!r) continue;
            let i = e.prev ?? e.pos,
              a = t.alpha ?? 1;
            uj.set(i.x + (e.pos.x - i.x) * a, i.y + (e.pos.y - i.y) * a, i.z + (e.pos.z - i.z) * a);
            let o = Math.max(0, 1 - r.t / 0.18);
            (o > 0 &&
              r.start0 === void 0 &&
              (dj.copy(r.v[2]).sub(fj.set(r.ev.pos.x, r.ev.pos.y, r.ev.pos.z)),
              uj.addScaledVector(dj, o)),
              dj.copy(uj).sub(r.v[0]));
            let s = dj.length();
            s > 0.001 &&
              (r.v[1].copy(dj).multiplyScalar(1 / s),
              (r.gone += s),
              r.v[0].copy(uj),
              n.setAnchor(r.k, uj));
          }
        if (t.zones)
          for (let r of t.zones) {
            let t = this.live.get(`sone` + r.id);
            if (!t?.started) continue;
            let i = t.v[0];
            if (r.follow) {
              let a = 1 - Math.exp(-e * 16);
              ((i.x += (r.pos.x - i.x) * a), (i.z += (r.pos.z - i.z) * a), (i.y = n.gy(i.x, i.z)));
              for (let e = 0; e < t.n; e++) {
                let r = t.kept[e];
                r.pool === n.circles && n.circles.move(r.o, r.born, i.x, i.y, i.z);
              }
            }
            let a = ir[r.ability].stomp;
            if (a) {
              let o = n.actors.get(n.playerId);
              ((t.thin +=
                ((o ? 0.65 * n.screens(uj.set(i.x, i.y + 1.15, i.z), 0.55, 1.15, null, o) : 0) -
                  t.thin) *
                (1 - Math.exp(-e * 9))),
                t.mesh && (t.mesh.userData.share = 1 - t.thin));
              let s = Math.min(1, (r.stood ?? 0) / a);
              s > 0 ? ((t.stood = s), B.tread(n, t, e, s)) : t.stood && ((t.stood = 0), B.untread(t));
            }
          }
        for (let [r, i] of this.live) {
          if (!i.started) {
            if (i.a && !i.a.hidden && i.wait <= n.now) this.go(i);
            else {
              ((i.t += e), i.t > i.dur + 0.5 && (this.live.delete(r), i.release(n)));
              continue;
            }
          }
          i.a?.hidden && !i.zone
            ? (i.release(n, 0.1),
              i.a && n.skins.off(i.a.view, i.def, 30),
              (i.on = !0),
              (i.started = !1),
              (i.again = !0))
            : ((i.t += e),
              (nd.v = i.thin),
              i.def.tick?.(n, i, e, t),
              (nd.v = 0),
              i.aura &&
                i.t > i.dur &&
                i.a?.u.auras?.some((e) => e.id === i.aura) &&
                (i.dur = i.t + 0.35),
              i.t >
                i.dur +
                  (r.startsWith(`hammer`) ||
                  r.startsWith(`hjem`) ||
                  r.startsWith(`løp`) ||
                  r.startsWith(`akt`) ||
                  r.startsWith(`sprang`) ||
                  r.startsWith(`kastet`)
                    ? 0
                    : 0.6) && this.finish(r, `slutt`));
        }
        if (!r) for (let t of n.actors.values()) this.steps(t, e);
      }
    }
    steps(e, t) {
      if (e.hidden || e.u.stealth || e.u.dead || e.u.grounded === !1) {
        e.step = 0;
        return;
      }
      e.step += e.moved ?? 0;
      let n = 1.25 * e.k;
      e.step < n ||
        ((e.step -= n),
        e.step > n && (e.step = 0),
        e.speed < 2.5 ||
          ((e.foot = -e.foot),
          uj.copy(e.dir),
          yj(this.fx, e, uj, dj),
          this.fx.puffs.burst(P.step, e.speed > 7.5 ? 3 : 2, dj, {
            k: Math.min(1.35, 0.55 + e.speed * 0.07) * e.k,
          })));
    }
    dispose(e = !1) {
      for (let [t, n] of this.live)
        (e && this.thrown(t, n)) ||
          (n.mesh && (n.mesh.visible = !1),
          n.release(this.fx, 0.01),
          (n.started = !1),
          this.live.delete(t));
      for (let e of this.swings) e.on = !1;
    }
  },
  _j = j(N.feather, {
    v: [0, 0],
    vy: [-0.35, -0.15],
    g: 0.28,
    drag: 0.6,
    life: [2.2, 3],
    s0: [0.13, 0.2],
    s1: [0.12, 0.18],
    shape: `ring`,
    r: [0, 0.12],
  }),
  vj = (e, t, n) => {
    let r = Math.atan2(t.root.x - e.cam.x, t.root.z - e.cam.z) + (((n * 0.618) % 1) - 0.5) * 4,
      i = E(0.8, 1.5);
    e.glow.burst(
      _j,
      1,
      uj.set(t.root.x + Math.sin(r) * i, t.root.y + t.h + E(0.4, 1.1), t.root.z + Math.cos(r) * i),
      {},
    );
  },
  yj = (e, t, n, r) => {
    (r.set(t.root.x + n.z * 0.16 * t.foot * t.k, 0, t.root.z - n.x * 0.16 * t.foot * t.k),
      (r.y = e.gy(r.x, r.z) + 0.03));
  },
  bj = {
    start(e, t) {
      B.dust(e, e.floor(t.a.root, uj), 6, 0.85, { ring: !0 });
    },
    tick(e, t, n) {
      for (let r = t.every(0, n, 26); r > 0; r--) e.puffs.burst(P.step, 1, t.a.p[0], { k: 1.6 });
    },
  };
function xj(e, t, n) {
  for (let e of n.sim.projectiles) if (e.ability === `skjoldkast` && e.src === t.id) return;
  if (t.u.dead && !(t.view.hideL > 0)) return;
  let r = e.begin(`hjem` + t.id, aj.skjoldkast.back, t, t, n, 0.45);
  r && (r.v[0].set(n.x, n.y, n.z), e.go(r));
}
((xj.keep = !0),
  await (async function () {
    return (
      await Promise.all(
        Object.entries(Sr).map(async ([e, t]) => {
          wr[e] = gt(await Cr(e, t));
        }),
      ),
      wr
    );
  })());
function Sj(e, { viewOf: t, arena: n } = {}) {
  let r = new of(e, { viewOf: t, arena: n }),
    i = new gj(r),
    a = null;
  return {
    fx: r,
    director: i,
    onEvent(e, t) {
      (e.type === `matchEnd` && !a && (a = { left: 0.3, winner: e.winner }),
        r.calm ? i.close(e, t) : i.onEvent(e, t));
    },
    update(e, t) {
      (r.update(e, t),
        a && !r.calm && (a.left -= e) <= 0 && this.settle(),
        (!r.calm?.done || i.live.size) && i.update(e, t),
        r.still(e),
        r.flush());
    },
    settle(e = 0.35) {
      r.settle(e, () => a && i.cheer(a.winner));
    },
    dispose() {
      (i.dispose(), r.dispose());
    },
  };
}
export { Sj as createVfx };
