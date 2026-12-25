import {
  D as $e,
  G as C,
  as as At,
  V as _,
  Q as Kt,
  k as A0,
  l as F,
  T as aa,
  P as ra,
  j as Q,
  ay as Dc,
  m as le,
  i as dr,
  ad as pr,
  E as Mr,
  c as ye,
  b as ca,
  g as Qa,
  e as ef,
  C as N5,
  d as _5,
  B as Tt,
  X as P5,
  t as gl,
} from './three.module-DmVVhVvg.js';
import { K as I } from './chibi-yW9gdNv3.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    buildBiped: nf,
    finish: of,
    geo: sf,
    merged: Ro,
    xf: Ko,
    part: K0,
    sph: sc,
    boxG: af,
    revolve: fs,
    K: wn,
    basic: Js,
    basicHDR: xl,
    J: va,
    outlineThin: Ke,
    outlineMed: ro,
    onSurf: I5,
    hangDown: rf,
    torsoBandGeo: cf,
    torsoStripGeo: lf,
    ringG: uf,
    TORSO_SZ: Vs,
    HEAD_R: F2,
    HIT: hf,
    gl: yt,
    pt: Qs,
    ptRaw: be,
    olk: ei,
    ss: Q0,
    lockTube: D5,
    tintBy: po,
    tintRatio: U2,
    seamNormals: wc,
    shapedSphere: Is,
    shapedRevolve: K5,
    HAIR_UV: O5,
    headPt: ff,
    blendTo: ni,
    sphPart: df,
  } = I,
  se = Math.PI,
  Me = se * 2,
  W5 = 0.92,
  F5 = 0.96,
  w1 = F2,
  Jo = F2 * W5,
  g1 = F2 * F5,
  Z0 = (t, e, n) => new _(t, e, n),
  r0 = (t, e) => (I.LV === 2 ? t : e),
  at = (t, e) => sf('khW|' + t, e),
  On = 2380704,
  c1 = 15788246,
  pf = 14988101,
  Sl = 10779174,
  Va = 13226974,
  oi = 8885414,
  U5 = 858918,
  C5 = 13955304,
  si = 11452358,
  Mf = 8886435,
  mf = 1449004,
  bf = 1184793,
  wf = 15459538,
  gf = 10134440,
  xf = 12109524,
  Sf = 1780810,
  ai = 1845824,
  Lf = 1448482,
  $f = 2756114,
  ri = 14672874,
  Yn = (t) => {
    const e = new ca(t);
    return [e.r, e.g, e.b];
  },
  Zt = {
    octo: Yn(4861842),
    octoD: Yn(2759262),
    octoL: Yn(9071312),
    suck: Yn(15983332),
    suckD: Yn(13081256),
    ring: Yn(4182258),
    coral: Yn(15659252),
    coralT: Yn(13674736),
    coralR: Yn(6122104),
    foam: Yn(C5),
  },
  Rf = [0.45, 1.9, 1.25],
  Xf = [1, 1.55, 2.1];
function j5(t) {
  let e = t >>> 0;
  return () => {
    e = (e + 1831565813) >>> 0;
    let n = e;
    return (
      (n = Math.imul(n ^ (n >>> 15), n | 1)),
      (n ^= n + Math.imul(n ^ (n >>> 7), n | 61)),
      ((n ^ (n >>> 14)) >>> 0) / 4294967296
    );
  };
}
const $n = (t, e, n) => {
    const s = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return s * s * (3 - 2 * s);
  },
  Wa = (t, e, n) => (t < e ? e : t > n ? n : t),
  go = (t, e, n) => t + (e - t) * n,
  Re = (t, e, n) => [t[0] + (e[0] - t[0]) * n, t[1] + (e[1] - t[1]) * n, t[2] + (e[2] - t[2]) * n],
  Ds = (t, e, n) => Math.exp(-(((t - e) / n) ** 2)),
  kf = (t) => t - Math.floor(t),
  Ll = (t, e, n = 0.12, s = 0.85) =>
    t.act === e ? $n(0, n, t.actT / t.actDur) * (1 - $n(s, 1, t.actT / t.actDur)) : 0;
function yf(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, $n(0, 0.15, n) * (1 - $n(0.8, 1, n)));
  }
  return e;
}
function $l(t, e, n, s, o) {
  const a = [];
  let r = t;
  for (let c = 0; c < n; c++) {
    const i = va(new C());
    (c === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -s[c - 1]),
      r.add(i),
      o(i, c),
      a.push(i),
      (r = i));
  }
  return a;
}
function Rl(t, e, n, s, o, a, r, c = 0, i = 1) {
  const l = r.time + r.seed;
  rf(t[0], e, n, s, o);
  for (let u = 1; u < t.length; u++)
    t[u].rotation.set(
      a * u * 0.5 + Math.sin(l * 2.3 - u * 0.9 + c) * 0.12 * i,
      0,
      Math.sin(l * 1.7 - u * 0.8 + c) * 0.1 * i,
    );
}
const jt = (t) => (t.attributes.uv && t.deleteAttribute('uv'), t);
function Af(t) {
  const e = t.attributes.position,
    n = t.index.array;
  let s = 0;
  for (let o = 0; o < n.length; o += 3) {
    const a = n[o],
      r = n[o + 1],
      c = n[o + 2],
      i = e.getX(a),
      l = e.getY(a),
      u = e.getZ(a),
      f = e.getX(r),
      h = e.getY(r),
      d = e.getZ(r),
      p = e.getX(c),
      M = e.getY(c),
      b = e.getZ(c);
    s += i * (h * b - d * M) - l * (f * b - d * p) + u * (f * M - h * p);
  }
  if (s < 0)
    for (let o = 0; o < n.length; o += 3) {
      const a = n[o + 1];
      ((n[o + 1] = n[o + 2]), (n[o + 2] = a));
    }
  return (t.computeVertexNormals(), t);
}
function Tf(t) {
  t.computeVertexNormals();
  const e = t.attributes.position,
    n = t.attributes.normal,
    s = new Map();
  for (let o = 0; o < e.count; o++) {
    const a =
      Math.round(e.getX(o) * 2e4) + ',' + Math.round(e.getY(o) * 2e4) + ',' + Math.round(e.getZ(o) * 2e4);
    let r = s.get(a);
    (r || ((r = [0, 0, 0, []]), s.set(a, r)),
      (r[0] += n.getX(o)),
      (r[1] += n.getY(o)),
      (r[2] += n.getZ(o)),
      r[3].push(o));
  }
  for (const o of s.values()) {
    if (o[3].length < 2) continue;
    const a = Math.hypot(o[0], o[1], o[2]) || 1;
    for (const r of o[3]) n.setXYZ(r, o[0] / a, o[1] / a, o[2] / a);
  }
  return t;
}
function C2(t) {
  let e = 0,
    n = 0;
  const s = { uv: !1, vcol: !1, olK: !1 };
  for (const d of t) {
    ((e += d.attributes.position.count), (n += d.index ? d.index.count : d.attributes.position.count));
    for (const p in s) s[p] = s[p] || !!d.attributes[p];
  }
  const o = new Float32Array(e * 3),
    a = new Float32Array(e * 3),
    r = s.uv ? new Float32Array(e * 2) : null,
    c = s.vcol ? new Float32Array(e * 3).fill(1) : null,
    i = s.olK ? new Float32Array(e).fill(1) : null,
    l = e > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let u = 0,
    f = 0;
  for (const d of t) {
    d.attributes.normal || d.computeVertexNormals();
    const p = d.attributes.position,
      M = d.attributes.normal,
      b = d.attributes.uv,
      x = d.attributes.vcol,
      S = d.attributes.olK,
      k = p.count;
    for (let A = 0; A < k; A++) {
      const g = u + A;
      ((o[g * 3] = p.getX(A)),
        (o[g * 3 + 1] = p.getY(A)),
        (o[g * 3 + 2] = p.getZ(A)),
        (a[g * 3] = M.getX(A)),
        (a[g * 3 + 1] = M.getY(A)),
        (a[g * 3 + 2] = M.getZ(A)),
        r && b && ((r[g * 2] = b.getX(A)), (r[g * 2 + 1] = b.getY(A))),
        c && x && ((c[g * 3] = x.getX(A)), (c[g * 3 + 1] = x.getY(A)), (c[g * 3 + 2] = x.getZ(A))),
        i && S && (i[g] = S.getX(A)));
    }
    if (d.index) {
      const A = d.index.array;
      for (let g = 0; g < A.length; g++) l[f + g] = A[g] + u;
      f += A.length;
    } else {
      for (let A = 0; A < k; A++) l[f + A] = u + A;
      f += k;
    }
    u += k;
  }
  const h = new A0();
  return (
    h.setAttribute('position', new Q(o, 3)),
    h.setAttribute('normal', new Q(a, 3)),
    r && h.setAttribute('uv', new Q(r, 2)),
    c && h.setAttribute('vcol', new Q(c, 3)),
    i && h.setAttribute('olK', new Q(i, 1)),
    h.setIndex(new Q(l, 1)),
    h
  );
}
function mr(t, e) {
  const n = t.attributes.position,
    s = new Float32Array(n.count * 3);
  for (let o = 0; o < n.count; o++) s.set(e(n.getX(o), n.getY(o), n.getZ(o)), o * 3);
  return (t.setAttribute('vcol', new Q(s, 3)), t);
}
function xo(t, e, n, s, o, a = {}) {
  const c = (t instanceof Dc ? t : new le(t, !1, 'centripetal')).getSpacedPoints(s),
    i = [],
    l = [],
    u = [],
    f = [],
    h = new _(),
    d = new _(),
    p = new _(),
    M = a.centre || new _(),
    b = o + 1,
    x = a.uvU ?? 1;
  let S = 0;
  for (let g = 0; g <= s; g++) {
    const m = g / s;
    (g && (S += c[g].distanceTo(c[g - 1])),
      h.subVectors(c[Math.min(s, g + 1)], c[Math.max(0, g - 1)]).normalize(),
      a.up ? d.copy(typeof a.up == 'function' ? a.up(m) : a.up) : d.subVectors(c[g], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(1, 0, 0).addScaledVector(h, -h.x),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const $ = e(m),
      G = n(m);
    for (let N = 0; N <= o; N++) {
      const Y = (N / o) * Me - se / 2,
        K = Math.cos(Y) * $,
        Z = Math.sin(Y) * G;
      if (
        (i.push(c[g].x + p.x * K + d.x * Z, c[g].y + p.y * K + d.y * Z, c[g].z + p.z * K + d.z * Z),
        l.push((N / o) * x, S),
        a.col && u.push(...a.col(m, Y)),
        g < s && N < o)
      ) {
        const H = g * b + N,
          D = H + b;
        f.push(H, D, H + 1, H + 1, D, D + 1);
      }
    }
  }
  const k = (g, m, $) => {
    m < 0 ? h.subVectors(c[1], c[0]).normalize() : h.subVectors(c[s], c[s - 1]).normalize();
    const G = i.length / 3;
    (i.push(c[g].x + h.x * m * $, c[g].y + h.y * m * $, c[g].z + h.z * m * $),
      l.push(0.5 * x, g ? S : 0),
      a.col && u.push(...a.col(g ? 1 : 0, 0)));
    for (let N = 0; N < o; N++) {
      const Y = g * b + N;
      m < 0 ? f.push(G, Y, Y + 1) : f.push(G, Y + 1, Y);
    }
  };
  (a.noRoot || k(0, -1, a.root ?? 0.002), a.noTip || k(s, 1, a.tip ?? 0));
  const A = new A0();
  return (
    A.setAttribute('position', new F(i, 3)),
    A.setAttribute('uv', new F(l, 2)),
    a.col && A.setAttribute('vcol', new F(u, 3)),
    A.setIndex(f),
    Tf(A)
  );
}
function q5(t, e, n = 0) {
  const s = new dr(t.map(([a, r]) => new pr(a, r))),
    o = new Mr(s, {
      depth: e,
      bevelEnabled: n > 0,
      bevelThickness: n,
      bevelSize: n,
      bevelSegments: 1,
      curveSegments: 4,
    });
  return (o.translate(0, 0, -e / 2), o.computeVertexNormals(), o);
}
function J5(t) {
  const e = t.y / Jo,
    n = t.z / g1,
    s = Q0(-0.18, -1, e),
    o = Q0(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.15 + 0.1 * o) * s), n > 0)) {
    const a = Q0(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.17);
    ((t.z += 0.024 * a), (t.y -= 0.016 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * s * Q0(0.2, -0.7, n)), t);
}
const ha = new _(),
  Xr = new _();
function Q5(t, e, n) {
  const s = w1 * Math.cos(e) * Math.sin(t),
    o = Jo * Math.sin(e),
    a = g1 * Math.cos(e) * Math.cos(t);
  return (
    ha.set(s, o, a),
    J5(ha),
    Xr.set(s / (w1 * w1), o / (Jo * Jo), a / (g1 * g1)).normalize(),
    new _(ha.x + Xr.x * n, ha.y + Xr.y * n, ha.z + Xr.z * n)
  );
}
function Ef(t, e, n, s, o, a = 0.12, r = 0) {
  const c = t.map((i) => (i.isVector3 ? i : Q5(i[0], i[1], i[2])));
  return D5(
    c,
    (i) => e * (1 - (1 - a) * Math.pow(i, 1.3)) * (0.75 + 0.25 * Math.min(1, i * 5)),
    (i) => n * (1 - 0.7 * i),
    s,
    o,
    void 0,
    r,
  );
}
function vf(t, e, n, s = 0, o = 0) {
  const a = new At();
  return (I5(a, e, n, s, o), a.updateMatrix(), t.clone().applyMatrix4(a.matrix));
}
function kr(t, e, n = 0.008) {
  return at('hs|' + t, () => {
    const s = [];
    for (const o of e) {
      const a = o.p,
        r = a.length - 1;
      for (let c = 0; c < r; c++) {
        const [i, l] = a[c],
          [u, f] = a[c + 1],
          h = o.w[0] + (o.w[1] - o.w[0]) * ((c + 0.5) / r);
        s.push(
          jt(
            vf(
              new ra(Math.hypot(u - i, f - l) + h * 0.55, h),
              (i + u) / 2,
              (l + f) / 2,
              n,
              Math.atan2(f - l, u - i),
            ),
          ),
        );
      }
    }
    return Ro(s);
  });
}
function Vf(t, e) {
  return at('cloth|' + t, () => {
    const n = e.nv,
      s = e.ns,
      o = e.len,
      a = [],
      r = [],
      c = [],
      i = s + 1,
      l = [];
    for (let f = 0; f <= n; f++) {
      const h = f / n,
        d = e.w(h),
        p = e.curl ? e.curl(h) : 0,
        M = e.th;
      for (let b = 0; b <= s; b++) {
        const x = (b / s) * Me,
          S = Math.cos(x),
          k = Math.sin(x);
        (a.push((S * d) / 2, -h * o, (k * M) / 2 + p * (1 - S * S)), r.push((b / s) * d * 2, h * o));
      }
      if ((l.push([0, -h * o, p]), f < n))
        for (let b = 0; b < s; b++) {
          const x = f * i + b,
            S = x + i;
          c.push(x, S, x + 1, x + 1, S, S + 1);
        }
    }
    for (const [f, h] of [
      [0, l[0]],
      [n, l[n]],
    ]) {
      const d = a.length / 3;
      (a.push(h[0], h[1], h[2]), r.push(0, -h[1]));
      for (let p = 0; p < s; p++) c.push(d, f * i + p, f * i + p + 1);
    }
    const u = new A0();
    return (
      u.setAttribute('position', new F(a, 3)),
      u.setAttribute('uv', new F(r, 2)),
      u.setIndex(c),
      Af(u),
      wc(u)
    );
  });
}
function u2(t) {
  const e = (Math.sin(t) + 1) / 2,
    n = 1 - Math.abs(Math.sin(t * 3.5 + 0.7));
  return -0.4 + 0.56 * Math.pow(e, 1.5) + 0.2 * Ds(t, 1.55, 0.45) + 0.08 * Math.pow(n, 2.4) - 0.02;
}
const Gf = [-3, -2, -1, 0, 1, 2, 3].map((t) => (t * se - 0.7) / 3.5);
function p1(t, e = {}) {
  const n = U2(U5, t),
    s = e.lift ?? 0,
    o = e.amt ?? 1;
  return (a, r, c) => {
    const i = Math.atan2(a, c / Vs),
      l = u2(i) + s,
      u = r + (e.dy ?? 0),
      f = Q0(l + 0.012, l - 0.06, u) * o,
      h = 1 - 0.22 * Q0(l - 0.06, l - 0.4, u);
    return [0, 1, 2].map((d) => go(1, n[d] * h, f));
  };
}
let gc = 1.12;
function Zf(t) {
  return at('torso|' + t, () => {
    const e = [
        [0.001, -0.03],
        [0.25, -0.03],
        [0.232, 0.04],
        [0.235, 0.1],
        [0.262, 0.18],
        [0.27, 0.23],
        [0.258, 0.33],
        [0.22, 0.41],
        [0.15, 0.47],
        [0.06, 0.5],
        [0.001, 0.505],
      ],
      n = [e[0], e[1]],
      s = r0(2, 1);
    for (let a = 2; a < e.length; a++) {
      const [r, c] = e[a - 1],
        [i, l] = e[a],
        u = l - c > 0.05 ? s : 1;
      for (let f = 1; f <= u; f++) n.push([go(r, i, f / u), go(c, l, f / u)]);
    }
    const o = K5(
      n.map(([a, r]) => [a * t, r]),
      r0(20, 12),
      (a, r, c) => {
        const i = Math.hypot(a, c) || 1,
          l = (a / i) ** 2,
          u = Q0(0.2, 0.33, r) * Q0(0.47, 0.38, r);
        return [a * (1 + 0.24 * l * u), r + 0.02 * l * u, c];
      },
      !0,
    );
    return (o.scale(1, 1, Vs), po(o, p1(On)));
  });
}
const Qo = { rT: 0.24, rB: 0.42, len: 0.53, band: 0.9 },
  th = (t, e) =>
    (Qo.rT * gc + (Qo.rB - Qo.rT) * gc * Math.pow(e, 1.1)) *
    (1 + 0.085 * Math.pow(e, 1.1) * Math.sin(t * 6 + 0.4) + 0.012 * e * Math.sin(t * 13 + 1)),
  Bf = (t, e) =>
    0.05 - e * Qo.len - 0.02 * Math.max(0, -Math.cos(t)) * e - 0.016 * e * e * Math.sin(t * 6 + 0.4);
function Xl(t, e) {
  return at('skirt|' + t, () => {
    const n = t === 'band',
      s = r0(32, 22),
      o = r0(8, 4),
      a = n
        ? [
            [Qo.band, 0, 0],
            [1, 0, 0],
            null,
            [1, 0, 0],
            [1, -0.03, 0.002],
            null,
            [1, -0.03, 0.002],
            [0.93, -0.032, 0],
          ]
        : Array.from({ length: o + 1 }, (h, d) => [d / o, 0, 0]),
      r = [],
      c = [],
      i = [];
    for (const h of a) {
      if (!h) continue;
      const [d, p, M] = h;
      for (let b = 0; b <= s; b++) {
        const x = (b / s) * Me,
          S = th(x, d) + (n ? 0.007 : 0) + p;
        (r.push(Math.sin(x) * S, Bf(x, d) + M, Math.cos(x) * S * Vs),
          i.push(x / Me, (n ? d - Qo.band : d) * Qo.len));
      }
    }
    const l = s + 1;
    let u = 0;
    for (let h = 0; h < a.length - 1; h++)
      if (a[h]) {
        if (a[h + 1])
          for (let d = 0; d < s; d++) {
            const p = u * l + d,
              M = p + l;
            c.push(p, M, p + 1, p + 1, M, M + 1);
          }
        u++;
      }
    const f = new A0();
    if (
      (f.setAttribute('position', new F(r, 3)),
      f.setAttribute('uv', new F(i, 2)),
      f.setIndex(c),
      f.computeVertexNormals(),
      wc(f),
      n)
    ) {
      const h = f.clone();
      (wc(h), f.setAttribute('olN', h.attributes.normal));
    }
    return po(f, p1(e, { amt: n ? 0.6 : 1 }));
  });
}
const yr = [
  [0.25, -0.03],
  [0.232, 0.04],
  [0.235, 0.1],
  [0.262, 0.18],
  [0.27, 0.23],
  [0.258, 0.33],
  [0.22, 0.41],
  [0.15, 0.47],
  [0.06, 0.5],
];
function eh(t) {
  for (let e = 1; e < yr.length; e++)
    if (t <= yr[e][1]) {
      const [n, s] = yr[e - 1],
        [o, a] = yr[e];
      return go(n, o, Wa((t - s) / (a - s), 0, 1));
    }
  return 0.06;
}
function kl(t, e, n) {
  let s;
  if (e < 0.05) s = th(t, Wa((0.05 - e) / Qo.len, 0, 1));
  else {
    const o = Math.sin(t) ** 2,
      a = Q0(0.2, 0.33, e) * Q0(0.47, 0.38, e);
    s = eh(e) * gc * (1 + 0.24 * o * a);
  }
  return ((s += n), Z0(Math.sin(t) * s, e, Math.cos(t) * s * Vs));
}
function zf() {
  return at('tideLine', () => {
    const t = r0(36, 16),
      e = [];
    for (let o = 0; o <= t; o++) {
      const a = -se + 0.01 + (o / t) * (Me - 0.02);
      e.push(kl(a, u2(a) - 0.006, 0.016));
    }
    const n = xo(
        e,
        () => 0.02,
        () => 0.01,
        t,
        3,
        { centre: Z0(0, 0.05, 0) },
      ),
      s = Gf.map((o) => {
        const a = kl(o, u2(o) + 0.012, 0.02);
        return jt(Ko(new aa(0.034, 0.012, 3, r0(7, 4), se * 1.5), a.toArray(), [0, o, -0.4]));
      });
    return Ro([jt(n), ...s]);
  });
}
function yl(t, e, n = !1) {
  return at(`sleeve|${t}|${e}|${n}`, () => {
    const s = [
        [0.14, -0.15],
        [0.147, -0.141],
        [0.143, -0.126],
        [0.136, -0.114],
        [0.112, -0.07],
        [0.09, -0.022],
        [0.074, 0.012],
        [0.058, 0.036],
        [0, 0.045],
      ],
      o = [
        [0.06, -0.03],
        [0.09, -0.075],
        [0.118, -0.118],
        [0.133, -0.14],
        [0.138, -0.151],
      ],
      a = s.filter(([, l]) => l < -0.11).length,
      r = e === 'hem' ? s.slice(0, a) : e ? o : s.slice(a - 1),
      c = fs(
        r.map(([l, u]) => [l * t, u]),
        r0(18, 8),
        0,
        Me,
        !0,
      ),
      i = c.attributes.position;
    for (let l = 0; l < i.count; l++) {
      const u = i.getX(l),
        f = i.getY(l),
        h = i.getZ(l),
        d = Math.atan2(u, h),
        p = Math.pow(Math.max(0, -Math.cos(d)), 1.3),
        M = Q0(-0.02, -0.15, f),
        b = 1 + 0.05 * M * Math.sin(d * 5 + 0.6),
        x = n ? 0.06 * M * Math.pow(Math.abs(Math.sin(d * 3.5 + 0.8)), 3) : 0;
      i.setXYZ(l, u * b, f - 0.08 * p * M - x, h * b - 0.03 * p * M);
    }
    return (
      c.computeVertexNormals(),
      wc(c),
      n &&
        po(c, (l, u) => {
          const f = Q0(0.03, -0.06, u),
            h = U2(U5, e === !0 ? c1 : e === 'hem' ? Va : On);
          return [0, 1, 2].map((d) => go(0.82, h[d], f));
        }),
      c
    );
  });
}
function Yf() {
  return at('hair', () => {
    const t = r0(5, 3),
      e = r0(4, 3),
      n = [
        Ko(
          df(0.446, r0(20, 12), r0(9, 6), 0, Me, 0, se * 0.5, 10, 3, 10, 4),
          [0, 0.012, -0.012],
          [-0.45, 0, 0],
          [1, W5, F5],
        ),
      ],
      s = [
        [
          [
            [-0.05, 1.18, 0.026],
            [-0.3, 0.98, 0.03],
            [-0.6, 0.68, 0.026],
            [-0.86, 0.5, 0.018],
          ],
          0.3,
          0.05,
          0.25,
          1,
        ],
        [
          [
            [-0.7, 0.55, 0.016],
            [-0.95, 0.85, 0.022],
            [-1.45, 1.15, 0.022],
            [-2.1, 1.3, 0.016],
          ],
          0.34,
          0.04,
          0.4,
          0.3,
        ],
        [
          [
            [-1.05, 0.95, 0.024],
            [-1.3, 0.4, 0.034],
            Z0(-0.43, -0.06, 0.12),
            Z0(-0.44, -0.3, 0.14),
            Z0(-0.42, -0.52, 0.16),
          ],
          0.17,
          0.045,
          0.3,
          1,
        ],
      ],
      o = [
        [
          [
            [0.05, 1.18, 0.026],
            [0.32, 0.9, 0.034],
            [0.62, 0.55, 0.03],
            Z0(0.41, -0.02, 0.2),
            Z0(0.43, -0.22, 0.14),
            Z0(0.43, -0.42, 0.1),
          ],
          0.26,
          0.05,
          0.3,
          1,
        ],
        [
          [
            [0.45, 1.1, 0.024],
            [0.9, 0.75, 0.03],
            Z0(0.45, 0.05, 0.02),
            Z0(0.48, -0.24, -0.03),
            Z0(0.47, -0.48, -0.05),
          ],
          0.3,
          0.05,
          0.25,
          0.6,
        ],
        [
          [
            [1.2, 1.1, 0.024],
            [1.6, 0.6, 0.03],
            Z0(0.38, -0.05, -0.2),
            Z0(0.41, -0.3, -0.24),
            Z0(0.4, -0.52, -0.22),
          ],
          0.32,
          0.05,
          0.22,
          0.45,
        ],
      ],
      a = [];
    for (const [c, i, l, u, f] of [...s, ...o]) a.push([c, i, l, u]);
    for (const c of [se - 0.36, se + 0.36])
      a.push([
        [
          [c, 1, 0.016],
          [c, 0.45, 0.018],
          [c + 0.03, -0.15, 0.016],
          [c + 0.05, -0.62, 0.012],
        ],
        0.4,
        0.045,
        0.3,
      ]);
    for (const [c, i, l, u] of a) n.push(Ef(c, i, l, t, e, u, O5(i, l)));
    const r = Ro(n);
    {
      const c = r.attributes.position,
        i = r.attributes.normal,
        l = [0, 0.04, -0.02],
        u = new _(),
        f = new _();
      r.setAttribute('olN', i.clone());
      for (let h = 0; h < c.count; h++)
        (u.set((c.getX(h) - l[0]) / w1, (c.getY(h) - l[1]) / Jo, (c.getZ(h) - l[2]) / g1).normalize(),
          f.set(i.getX(h), i.getY(h), i.getZ(h)).lerp(u, 0.7).normalize(),
          i.setXYZ(h, f.x, f.y, f.z));
    }
    return po(r, (c, i, l) => {
      const u = Math.atan2(Math.hypot(c, l), i - 0.05),
        f = Q0(0.5, 0.58, u) * Q0(0.92, 0.84, u) * (i < 0.5 ? 1 : 0),
        h = Q0(0.1, 0.35, c) * Q0(0, -0.5, i),
        d = 1 + 3 * f + 0.9 * Q0(0.45, 0.1, u);
      return [d * 0.92 * (1 - 0.2 * h), d * (1 + 0.25 * h), d * 1.15 * (1 + 0.35 * h)];
    });
  });
}
const to = [0, 0.43, -0.12];
function Hf() {
  return at('knot', () => Ko(sc(0.15, r0(10, 7), r0(7, 5)), to, [0.3, 0, 0], [1, 0.8, 1]));
}
function Nf() {
  return at('crown', () => {
    const t = fs(
        [
          [0.122, -0.03],
          [0.134, -0.01],
          [0.138, 0.04],
          [0.13, 0.07],
          [0.118, 0.078],
        ],
        r0(22, 9),
        0,
        Me,
        !0,
      ),
      e = Ro([jt(t)]);
    return (e.scale(1.25, 1.25, 1.25), e.translate(to[0], to[1], to[2]), e);
  });
}
function _f() {
  return at('crest', () => {
    const t = [];
    for (const [n, s] of [
      [0, 1.15],
      [-0.95, 0.85],
      [0.95, 0.85],
    ]) {
      const o = Z0(Math.sin(n) * 0.17, 0.06, Math.cos(n) * 0.17),
        a = Z0(Math.sin(n), 0, Math.cos(n)),
        r = (i, l) =>
          o
            .clone()
            .addScaledVector(a, l * s)
            .add(Z0(0, i * s, 0)),
        c = [
          r(-0.03, -0.03),
          r(0.08, -0.03),
          r(0.17, 0),
          r(0.22, 0.07),
          r(0.19, 0.13),
          r(0.13, 0.12),
          r(0.12, 0.07),
        ];
      t.push(
        xo(
          c,
          (i) => (0.07 * Math.pow(1 - i, 0.7) + 0.008) * s,
          (i) => (0.022 * (1 - 0.6 * i) + 0.004) * s,
          r0(8, 4),
          r0(4, 3),
          {
            up: Z0(-a.z, 0, a.x),
            tip: 0.01,
            col: (i) => Re([1, 1, 1], [1.12, 1.15, 1.18], Q0(0.6, 0.95, i)),
          },
        ),
      );
    }
    const e = C2(t);
    return (e.scale(0.8, 0.72, 0.8), e.translate(to[0], to[1] + 0.03, to[2]), e);
  });
}
function Pf(t) {
  return at('trigram', () => {
    const e = [],
      n = (s, o, a) => Ko(af(o - s, 0.016, 0.01), [(s + o) / 2, a, t]);
    return (
      e.push(
        n(-0.05, -0.01, 0.03),
        n(0.01, 0.05, 0.03),
        n(-0.05, 0.05, 0),
        n(-0.05, -0.01, -0.03),
        n(0.01, 0.05, -0.03),
      ),
      Ro(e.map(jt))
    );
  });
}
const If = (t) => {
    const e = t * 13 + 0.3;
    return 0.035 + 0.035 * (2 * Math.abs(2 * (e - Math.floor(e + 0.5))) - 1) + 0.01 * Math.sin(t * 41);
  },
  Df = (t) => -0.15 + 0.035 * Math.abs(Math.sin(t * 6.5)) - 0.06 * Q0(0.8, 1.4, t);
function ac(t, e, n = 0) {
  let a = go(0.3, -0.15, e),
    r = 0;
  for (let u = 0; u < 3; u++) {
    const f = Math.asin(Wa(a / Jo, -0.999, 0.999)),
      h = Math.cos(f),
      d = Math.asin(Wa(If(a) / (w1 * h), -1, 1));
    ((r = go(d, 1.5, Math.pow(t, 1.15))), (a = go(0.3 + 0.03 * Q0(0.6, 1.4, r), Df(r), e)));
  }
  const c = Math.asin(Wa(a / Jo, -0.999, 0.999)),
    i = 0.026 * Math.exp(-(((r - 0.4) / 0.32) ** 2) - ((a - 0.06) / 0.05) ** 2),
    l = 0.018 * Math.exp(-(((r - 0.75) / 0.3) ** 2) - ((a + 0.1) / 0.07) ** 2);
  return Q5(r, c, 0.017 + i + l + n);
}
function Kf() {
  return at('mask', () => {
    const t = r0(10, 6),
      e = r0(14, 8),
      n = [],
      s = [];
    for (let i = 0; i <= e; i++) {
      for (let l = 0; l <= t; l++) {
        const u = ac(l / t, i / e);
        n.push(u.x, u.y, u.z);
      }
      if (i < e)
        for (let l = 0; l < t; l++) {
          const u = i * (t + 1) + l,
            f = u + t + 1;
          s.push(u, u + 1, f, u + 1, f + 1, f);
        }
    }
    const o = new A0();
    (o.setAttribute('position', new F(n, 3)), o.setIndex(s), o.computeVertexNormals());
    const a = o.attributes.normal,
      r = o.attributes.position;
    let c = 0;
    for (let i = 0; i < r.count; i++)
      c += r.getX(i) * a.getX(i) + r.getY(i) * a.getY(i) + r.getZ(i) * a.getZ(i);
    if (c < 0) {
      const i = o.index.array;
      for (let l = 0; l < i.length; l += 3) {
        const u = i[l + 1];
        ((i[l + 1] = i[l + 2]), (i[l + 2] = u));
      }
      o.computeVertexNormals();
    }
    return o;
  });
}
function Of() {
  return at('maskGold', () => {
    const t = (s, o, a) =>
        jt(
          xo(
            s.map(([r, c]) => ac(r, c, 0.003)),
            (r) => o * (1 - 0.5 * r * r),
            (r) => o * 0.6,
            a,
            3,
            { centre: Z0(0, 0, 0), tip: 0.002 },
          ),
        ),
      e = [],
      n = [];
    for (let s = 0; s <= 20; s++) e.push([0, s / 20]);
    for (let s = 0; s <= 10; s++) n.push([s / 10, 1]);
    return Ro([
      jt(
        xo(
          e.map(([s, o]) => ac(s, o, 0.002)),
          () => 0.009,
          () => 0.006,
          r0(14, 8),
          3,
          { centre: Z0(0, 0, 0) },
        ),
      ),
      jt(
        xo(
          n.map(([s, o]) => ac(s, o, 0.002)),
          () => 0.008,
          () => 0.005,
          r0(9, 6),
          3,
          { centre: Z0(0, 0, 0) },
        ),
      ),
      t(
        [
          [0, 0.3],
          [0.2, 0.36],
          [0.34, 0.28],
          [0.5, 0.33],
        ],
        0.006,
        r0(10, 5),
      ),
      ...(I.LV === 2
        ? [
            t(
              [
                [0, 0.7],
                [0.18, 0.76],
                [0.24, 0.92],
              ],
              0.006,
              8,
            ),
          ]
        : []),
      t(
        [
          [0.6, 0.02],
          [0.56, 0.16],
          [0.7, 0.26],
          [0.8, 0.42],
        ],
        0.0055,
        r0(10, 5),
      ),
    ]);
  });
}
const us = [
    [-14, 1.46, -1, 0.115],
    [18, 1.54, -1, 0.12],
    [50, 1.32, -1, 0.11],
    [130, 1.32, 1, 0.11],
    [162, 1.54, 1, 0.12],
    [194, 1.46, 1, 0.115],
    [-60, 1.18, 1, 0.1],
    [240, 1.18, -1, 0.1],
  ],
  bo = [0, 0.32, 0.56, 0.76, 1];
function j2(t) {
  const [e, n, s] = us[t],
    o = 80,
    a = n / o;
  let r = (e * se) / 180,
    c = Math.cos(r) * 0.05,
    i = Math.sin(r) * 0.05;
  const l = [[c, i, 0]],
    u = [r];
  for (let f = 1; f <= o; f++) {
    const h = (f - 0.5) / o,
      d = s * (-1.5 * Math.sin(se * Math.min(1, h / 0.5)) + 2.2 * h + 17 * $n(0.45, 1, h) ** 1.5);
    ((r += d * a), (c += Math.cos(r) * a), (i += Math.sin(r) * a), l.push([c, i, 0]), u.push(r));
  }
  return l.map(([f, h], d) => {
    const p = f * f + h * h;
    return { p: Z0(f, h, -0.24 * p - 0.03 * Math.sin(d * 0.15 + t)), s: d / o, h: u[d] };
  });
}
const h2 = (t, e) => us[t][3] * (1 - 0.86 * Math.pow(e, 0.85)) + 0.007;
function Wf(t, e) {
  return at(`arm|${t}|${e}`, () => {
    const n = j2(t),
      s = us[t][2],
      o = bo[e],
      a = bo[e + 1],
      r = e === bo.length - 2,
      c = e > 0 ? 0.02 : 0,
      i = r ? 0 : 0.02,
      l = n.filter((p) => p.s >= o - c - 1e-6 && p.s <= a + i + 1e-6).map((p) => p.p),
      u = Math.max(r0(3, 2), Math.round((r0(5.4, 3) * (a - o + c + i)) / 0.25)),
      f = r0(7, 5),
      h = (p) => o - c + (a - o + c + i) * p;
    return xo(
      l,
      (p) => h2(t, h(p)),
      (p) => h2(t, h(p)) * 0.86,
      u,
      f,
      {
        up: Z0(0, 0, 1),
        noRoot: e > 0,
        noTip: !r,
        tip: 0.006,
        col: (p, M) => {
          const b = h(p),
            x = Q0(0.25, 0.85, -s * Math.cos(M)),
            S = Q0(0.1, -0.85, Math.sin(M)),
            k = Q0(0.1, 0.85, Math.sin(M));
          let A = Re(Zt.octo, Zt.octoD, S * 0.55);
          A = Re(A, Zt.octoL, k * 0.55 + 0.25 * b);
          const g = b * us[t][1],
            m = 0.13 * (1 - 0.5 * b),
            $ = kf(g / m),
            G = Math.hypot(($ - 0.5) * 2.2, (M + se / 2 + s * 0.4) * 0.9),
            N = S * Ds(G, 0.5, 0.13) * (1 - Q0(0.72, 0.88, b));
          return ((A = Re(A, Zt.ring, N * 0.75)), Re(A, Zt.suck, x * 0.92));
        },
      },
    );
  });
}
function Ff(t, e) {
  return at(`suck|${t}|${e}`, () => {
    const n = j2(t),
      s = us[t][2],
      o = bo[e],
      a = bo[e + 1],
      r = [],
      c = r0(1, 0.6);
    for (let i = 0; i < n.length; i++) {
      const l = n[i];
      if (l.s < Math.max(o, 0.06) || l.s >= Math.min(a, 0.97)) continue;
      const u = h2(t, l.s),
        f = Math.max(5, Math.round((u * 3.8) / (us[t][1] / 80) / c));
      if (i % f) continue;
      const h = Z0(-Math.sin(l.h) * s, Math.cos(l.h) * s, 0),
        d = u * 0.52,
        p = fs(
          [
            [0, 0.3],
            [0.55, 0.42],
            [1, 0.62],
            [0.95, -0.1],
          ].map(([M, b]) => [M * d, b * d * 0.75]),
          r0(5, 4),
          0,
          Me,
          !0,
        );
      (mr(p, (M, b, x) => (Math.hypot(M, x) < 0.6 * d ? Zt.suckD : Zt.suck)),
        p.applyQuaternion(new Kt().setFromUnitVectors(Z0(0, 1, 0), h)),
        p.translate(l.p.x + h.x * u * 0.66, l.p.y + h.y * u * 0.66, l.p.z),
        p.attributes.uv || p.setAttribute('uv', new Q(new Float32Array(p.attributes.position.count * 2), 2)),
        r.push(p));
    }
    return r.length ? C2(r) : null;
  });
}
function Uf() {
  return at('hub', () => {
    const t = Is(r0(10, 6), r0(6, 4), (e, n, s) => {
      const o = Math.atan2(n, e),
        a = 1 + 0.12 * Math.cos(o * 8);
      return [e * 0.2 * a, n * 0.2 * a, s * 0.07 - 0.02];
    });
    return mr(t, (e, n, s) => Re(Zt.octoD, Zt.octo, Q0(-0.05, 0.05, s) * 0.6));
  });
}
function Cf() {
  return at('ohead', () => {
    const t = Is(r0(14, 8), r0(10, 5), (e, n, s) => {
      const o = 1 + 0.16 * Ds(Math.abs(e), 0.75, 0.3) * Math.max(0, n + 0.3);
      return [e * 0.33 * o, n * 0.2 + 0.02 * e * e, s * 0.22];
    });
    return mr(t, (e, n, s) => {
      const o = Re(Zt.octo, Zt.octoL, Q0(0, 0.2, s) * 0.5 + 0.2 * Q0(-0.1, -0.2, n)),
        a = Math.hypot((e - 0.06) * 9, (n - 0.04) * 9);
      return Re(o, Zt.ring, Ds(a, 0.6, 0.18) * Q0(0, -0.1, s) * 0.8);
    });
  });
}
function jf() {
  return at('mantle', () => {
    const n = [];
    {
      const o = j5(7);
      for (let a = 0; a < 13; a++) n.push([o() * Me, -0.55 + o() * 1.35, 0.17 + 0.1 * o()]);
    }
    const s = Is(r0(16, 9), r0(12, 6), (o, a, r) => {
      const c = Math.atan2(o, r),
        i = 1 + 0.035 * Math.sin(c * 5 + a * 7) * (1 - a * a) + 0.05 * Math.max(0, -a) ** 2,
        l = (1 + 0.22 * a - 0.12 * a * a) * i;
      return [o * 0.3 * l, a * 0.44 + 0.06 * Math.max(0, a) ** 3, r * 0.3 * l * 0.92];
    });
    return mr(s, (o, a, r) => {
      const c = Math.atan2(o, r),
        i = a / 0.44,
        l = Q0(0.05, 0.25, r) * Q0(0.3, -0.5, i);
      let u = Re(Zt.octo, Zt.octoD, Q0(0, -0.25, r) * 0.35);
      u = Re(u, Zt.octoL, l * 0.6 + 0.25 * Q0(0.4, 1, i));
      for (const [f, h, d] of n) {
        let p = Math.abs(c - f);
        p = Math.min(p, Me - p);
        const M = Math.hypot(p * 0.3, (i - h) * 0.44) / (d * 0.5);
        ((u = Re(u, Zt.ring, Ds(M, 0.62, 0.17) * 0.9)), (u = Re(u, Zt.octoD, Ds(M, 0.25, 0.25) * 0.4)));
      }
      return u;
    });
  });
}
function qf() {
  return at('olid', () => {
    const t = Is(r0(10, 7), r0(6, 4), (e, n, s) => {
      const o = 1 + 0.35 * Math.max(0, n);
      return [e * 0.085, n * 0.072 * o, s * 0.05];
    });
    return mr(t, (e, n, s) => Re(Zt.octoL, Zt.suck, Q0(0.01, 0.045, s) * 0.35));
  });
}
const Al = 0.1,
  tr = 0.72,
  x1 = 0.075;
function Jf() {
  const t = [];
  for (let e = 0; e <= 8; e++) t.push(Z0(0, Al + (tr - Al) * (e / 8), 0));
  for (let e = 1; e <= 10; e++) {
    const n = (e / 10) * se * 1.15;
    t.push(Z0(-x1 + Math.cos(n) * x1, tr + Math.sin(n) * x1 * 1.1, 0));
  }
  return t;
}
function Qf() {
  return at('hkBlade', () => {
    const t = Jf(),
      e = xo(
        t,
        (o) => (0.026 + 0.022 * Ds(o, 0.38, 0.2)) * (1 - 0.8 * Q0(0.82, 1, o)) + 0.004,
        (o) => 0.008,
        r0(22, 8),
        r0(6, 4),
        {
          up: Z0(0, 0, 1),
          tip: 0.03,
          root: 0.004,
          col: (o, a) => {
            const r = Math.cos(a);
            return r > 0.55 ? [1.25, 1.25, 1.22] : r < -0.55 ? [0.62, 0.68, 0.78] : [0.9, 0.94, 1];
          },
        },
      ),
      n = fs(
        [
          [0, -0.32],
          [0.012, -0.28],
          [0.02, -0.22],
          [0.018, -0.2],
          [0, -0.195],
        ],
        r0(6, 4),
        0,
        Me,
        !0,
      ),
      s = q5(
        [
          [0, 0],
          [0.05, -0.02],
          [0.012, 0.05],
        ],
        0.012,
        0,
      );
    return (s.translate(0.03, tr + 0.02, 0), Ro([jt(e), jt(n), jt(s)]));
  });
}
function td() {
  return at('hkGuard', () => {
    const t = [],
      e = r0(8, 4),
      n = 0.13,
      s = 0.18;
    for (let c = 0; c <= e; c++) {
      const i = -1.15 + (c / e) * 2.3;
      t.push([Math.cos(i) * s * (1 - 0.15 * Math.abs(i) ** 2), Math.sin(i) * s * 1.05]);
    }
    for (let c = e; c >= 0; c--) {
      const i = -1 + (c / e) * 2;
      t.push([Math.cos(i) * n + 0.01, Math.sin(i) * n * 0.85]);
    }
    const o = q5(t, 0.012, 0);
    o.translate(-0.05, 0.02, 0);
    const a = fs(
      [
        [0.024, -0.02],
        [0.03, -0.012],
        [0.03, 0.012],
        [0.024, 0.02],
      ],
      r0(10, 6),
      0,
      Me,
      !0,
    );
    a.translate(0, 0.085, 0);
    const r = a.clone();
    return (r.translate(0, -0.19, 0), Ro([jt(o), jt(a), jt(r)]));
  });
}
function ed() {
  return at('hkGrip', () =>
    fs(
      [
        [0, -0.2],
        [0.02, -0.19],
        [0.022, -0.1],
        [0.021, 0],
        [0.022, 0.08],
        [0, 0.09],
      ],
      r0(8, 5),
      0,
      Me,
      !0,
    ),
  );
}
function nd() {
  return at('hkGlow', () => {
    const t = [];
    for (let e = 0; e <= 10; e++) {
      const n = -0.25 + (e / 10) * (se * 1.15 + 0.2),
        s = x1 + 0.03 * (1 - 0.7 * Q0(0.6, 1, e / 10));
      t.push(Z0(-x1 + Math.cos(n) * s, tr + Math.sin(n) * s * 1.1 - (n < 0 ? 0.08 * -n : 0), 0));
    }
    return jt(
      xo(
        t,
        (e) => 0.007 * (1 - 0.6 * e) + 0.002,
        () => 0.009,
        r0(16, 6),
        4,
        { up: Z0(0, 0, 1), tip: 0.008 },
      ),
    );
  });
}
function od(t) {
  return at('crust|' + t, () =>
    Is(r0(12, 7), r0(8, 5), (e, n, s) => {
      const o = 1 + 0.12 * Math.sin(e * 9 + s * 7) * Math.sin(n * 8 + e * 3);
      return [e * 0.13 * t * o + 0.02, Math.max(n, -0.55) * 0.09 * t * o + 0.035, s * 0.12 * t * o];
    }),
  );
}
function sd(t) {
  return at('coral|' + t, () => {
    const e = [],
      n = j5(23),
      s = I.LV === 2,
      o = (a, r, c, i, l, u) => {
        const f = [a.clone()],
          h = r.clone().normalize();
        let d = a.clone();
        for (let k = 1; k <= 3; k++)
          (h.add(Z0((n() - 0.5) * 0.3, 0.12 + (n() - 0.5) * 0.16, (n() - 0.5) * 0.3)).normalize(),
            (d = d.clone().addScaledVector(h, c / 3)),
            f.push(d));
        const p = l >= u,
          M = p ? 0.0045 : i * 0.62,
          b = l / (u + 1),
          x = (l + 1) / (u + 1);
        if (
          (e.push(
            xo(
              f.map((k) => k.clone().multiplyScalar(t)),
              (k) => (i + (M - i) * k) * t,
              (k) => (i + (M - i) * k) * t,
              l ? r0(4, 2) : r0(5, 3),
              r0(l ? 4 : 5, 3),
              {
                up: Z0(0, 0, 1),
                tip: p ? 0.012 : M * t,
                root: 0.004,
                col: (k) => {
                  const A = go(b, x, k);
                  return l === 0 && k < 0.3
                    ? Re(Zt.coralR, Zt.coral, k / 0.3)
                    : Re(Zt.coral, Zt.coralT, Q0(0.55, 1, A) * 0.8);
                },
              },
            ),
          ),
          p)
        )
          return;
        const S = new _().crossVectors(h, Z0(n() - 0.5, n() - 0.5, n() - 0.5)).normalize();
        (o(d, h.clone().addScaledVector(S, 0.75), c * (0.62 + 0.25 * n()), M, l + 1, u),
          o(
            d,
            h
              .clone()
              .addScaledVector(S, -0.6)
              .add(Z0(0, 0.25, 0)),
            c * (0.5 + 0.25 * n()),
            M * 0.9,
            l + 1,
            u - (n() < 0.5 ? 1 : 0),
          ));
      };
    return (
      o(Z0(0.06, 0.09, 0.02), Z0(0.75, 0.9, 0.15), 0.19, 0.04, 0, s ? 2 : 1),
      o(Z0(0.1, 0.07, -0.05), Z0(1, 0.6, -0.3), 0.16, 0.035, 0, s ? 2 : 1),
      s && o(Z0(0.07, 0.08, 0.09), Z0(0.6, 0.7, 0.75), 0.12, 0.03, 0, 1),
      C2(e.map(jt))
    );
  });
}
function ad(t, e) {
  return at('barn|' + t, () =>
    Ro(
      e.map(([n, s, o]) => {
        const a = fs(
            [
              [0, 0],
              [0.03, 0],
              [0.024, 0.024],
              [0.012, 0.034],
              [0.007, 0.016],
              [0, 0.016],
            ].map(([c, i]) => [c * o, i * o]),
            r0(5, 4),
            0,
            Me,
            !1,
          ),
          r = new Kt().setFromUnitVectors(Z0(0, 1, 0), Z0(...s).normalize());
        return (a.applyQuaternion(r), a.translate(...n), jt(a));
      }),
    ),
  );
}
const rd = wn({
    SRX: -0.3,
    SRZ: 1.2,
    ERX: -0.85,
    WR: 0.45,
    SLX: -0.35,
    SLZ: 0.5,
    ELX: -0.55,
    WL: 2.3,
    BX: 0.06,
    BY: -0.04,
    HX: 0.1,
    LRZ: 0.12,
    LLZ: 0.12,
    KR: 0.14,
    KL: 0.14,
    LRX: -0.08,
    LLX: 0.06,
  }),
  cd = {
    atk: [
      wn({
        SRX: -2.6,
        SRZ: 0.95,
        ERX: -0.9,
        WR: 0.4,
        SLX: -2.6,
        SLZ: 0.95,
        ELX: -0.9,
        WL: 0.4,
        BX: -0.14,
        HX: -0.1,
        TY: 0,
        LRX: 0.2,
        LLX: -0.3,
      }),
      wn({
        SRX: -1,
        SRZ: -0.35,
        ERX: -0.25,
        WR: 1.2,
        SLX: -1,
        SLZ: -0.35,
        ELX: -0.25,
        WL: 1.2,
        BX: 0.32,
        BF: 0.18,
        BY: -0.12,
        HX: 0,
        LRX: -0.55,
        KR: 0.6,
        LLX: 0.4,
      }),
    ],
    atk2: [
      wn({
        SRX: -1.75,
        SRZ: 0.1,
        ERX: -0.1,
        WR: 0.6,
        TY: -0.55,
        HY: 0.35,
        BX: 0.2,
        SLX: -0.4,
        SLZ: 0.9,
        ELX: -1.1,
        WL: 0.8,
      }),
      wn({
        SRX: -0.5,
        SRZ: 1.3,
        ERX: -1.1,
        WR: 1.2,
        TY: 0.6,
        HY: -0.3,
        BX: 0.05,
        SLX: -1.6,
        SLZ: 0.2,
        ELX: -0.3,
        WL: 0.9,
        LLX: -0.4,
        KL: 0.4,
      }),
    ],
    cast: wn({
      SRX: -1.45,
      SRZ: 0.35,
      ERX: -0.2,
      WR: 0.9,
      SLX: -1.45,
      SLZ: 0.35,
      ELX: -0.2,
      WL: 0.9,
      BX: 0.1,
      HX: -0.05,
    }),
    castUp: [
      wn({
        SRX: -2.75,
        SRZ: 0.55,
        ERX: -0.2,
        WR: 0.1,
        SLX: -2.75,
        SLZ: 0.55,
        ELX: -0.2,
        WL: 0.1,
        HX: -0.12,
        BX: -0.12,
        TX: -0.04,
      }),
      wn({
        SRX: -1.1,
        SRZ: 0.25,
        ERX: -0.05,
        WR: 1.5,
        SLX: -1.1,
        SLZ: 0.25,
        ELX: -0.05,
        WL: 1.5,
        BX: 0.45,
        BY: -0.16,
        TX: 0.12,
        HX: 0,
        LRX: -0.45,
        LLX: -0.45,
        KR: 0.65,
        KL: 0.65,
        LRZ: 0.22,
        LLZ: 0.22,
      }),
    ],
    spin: wn({ SRX: -0.1, SRZ: 1.5, ERX: -0.1, WR: 1.4, SLX: -0.1, SLZ: 1.5, ELX: -0.1, WL: 1.4, BX: 0.06 }),
    dash: wn({
      BX: 0.5,
      BY: -0.04,
      BF: 0.2,
      HX: -0.35,
      SRX: 0.9,
      SRZ: 0.4,
      ERX: -0.3,
      WR: 0.9,
      SLX: 0.9,
      SLZ: 0.4,
      ELX: -0.3,
      WL: 0.9,
      LRX: 0.1,
      LLX: 0.25,
      KR: 0.1,
      KL: 0.15,
    }),
    hit: hf,
  },
  ci = 0.55;
function id(t) {
  const e = I.LV === 2,
    n = 2,
    s = 1.12;
  gc = s;
  const o = 1.22,
    a = nf({
      scale: n,
      tw: s,
      top: On,
      legs: { thigh: ai, shin: ai, foot: Lf, sole: 2763312, thick: 1.15 },
      arms: {
        upper: On,
        shoulder: On,
        forearm: On,
        hand: si,
        thick: o,
        wide: !0,
        sleeveGeo: (B, T) => yl(B, T),
        lining: c1,
        hem: Va,
      },
      face: { none: !0, skin: si },
      headGeo: () =>
        at('headG', () =>
          Is(r0(20, 10), r0(13, 8), (B, T, v) => J5(new _(B * w1, T * Jo, v * g1)).toArray()),
        ),
    }),
    { M: r, torso: c, head: i, rig: l } = a,
    u = r.t(16777215);
  r.t(16777215, { side: $e });
  const f = r.t(pf),
    h = r.t(si),
    d = r.t(mf),
    p = r.t(Va),
    M = xl(...Rf),
    b = xl(...Xf);
  ((c.children[0].geometry = Zf(s)),
    Qs(c.children[0], 'brocade', [1.4, 1.6], 0.3),
    (a.shR.position.x *= 1.06),
    (a.shL.position.x *= 1.06));
  for (const B of [a.hipR, a.hipL]) {
    for (const T of B.children.slice()) T.isMesh && B.remove(T);
    B.scale.y = ci / 0.4;
  }
  l.position.y = ci;
  for (const B of [a.kneeR, a.kneeL])
    for (const T of B.children.slice())
      if (T.isMesh)
        if ((a.shoes || []).includes(T))
          for (const v of T.children.slice()) v.userData.isOutline && T.remove(v);
        else T.material && T.material.color && T.material.color.getHex() === ai && B.remove(T);
  (c.add(
    yt(
      ni(
        K0(
          at('neck', () =>
            K5(
              [
                [0.075, 0.38],
                [0.072, 0.44],
                [0.066, 0.5],
                [0.063, 0.56],
                [0, 0.6],
              ],
              r0(12, 6),
              (B, T, v) => [B, T, v * 0.9 - 0.006],
            ),
          ),
          h,
          { outline: !1 },
        ),
        a.neck,
        (B, T) => Q0(0.43, 0.53, T),
      ),
      0.35,
    ),
  ),
    (i.position.y = 0.37));
  for (let B = 0; B < 3; B++) {
    const T = a.sleeves[B];
    (B === 0 && Qs(T, 'brocade', [1.4, 1.6], 0.3),
      B === 1 && Qs(T, 'silk', 1.2, 0.35),
      B === 2 && be(yt(T, 0.8), 'border', [6, 1], 0.7, oi));
  }
  for (let B = 3; B < 6; B++) {
    const T = a.sleeves[B];
    ((T.geometry = yl(o, B === 3 ? !1 : B === 4 ? !0 : 'hem', !0)),
      B === 3 && Qs(T, 'brocade', [1.4, 1.6], 0.3),
      B === 4 && Qs(T, 'silk', 1.2, 0.35),
      B === 5 && be(yt(T, 0.6), 'border', [6, 1], 0.5, oi));
  }
  for (const B of [a.shL])
    for (const T of B.children)
      T.isMesh && !T.userData.isOutline && (T.geometry = po(T.geometry.clone(), () => U2(1714750, On)));
  const x = new C();
  (x.position.copy(a.shL.position).add(Z0(0, 0.02, -0.01)),
    (x.rotation.z = -0.5),
    x.scale.setScalar(0.8),
    c.add(x),
    x.add(yt(K0(od(o), r.t(gf), { outline: Ke }), 0.3)),
    x.add(yt(K0(sd(o * 1.3), u, { outline: Ke }), 0.35)),
    x.add(
      yt(
        K0(
          ad('sh', [
            [[0.05, 0.12, 0.08], [0.3, 1, 0.5], 1.3],
            [[0.13, 0.08, 0.04], [1, 0.8, 0.2], 1.1],
            [[0.12, 0.05, -0.09], [0.8, 0.6, -0.6], 1.2],
            ...(e
              ? [
                  [[0.02, 0.13, -0.08], [0, 1, -0.5], 1],
                  [[0.14, -0.06, 0.04], [1, 0, 0.3], 1],
                  [[-0.06, 0.12, 0.03], [-0.3, 1, 0.3], 0.9],
                ]
              : []),
          ]),
          r.t(wf),
          { outline: !1 },
        ),
        0.3,
      ),
    ));
  const S = [
      [0.95, 0.468],
      [0.35, 0.41],
      [-0.15, 0.33],
      [-0.55, 0.24],
      [-0.85, 0.12],
    ],
    k = [
      [-0.95, 0.468],
      [-0.42, 0.405],
      [-0.14, 0.35],
    ],
    A = (B, T) => B.map(([v, U], y) => [v, Math.min(0.468, U + T * (y ? 1 : 0))]);
  c.add(
    be(
      K0(
        po(
          lf('khWInner', s, [A([...S.slice(0, 2), [0, 0.355]], 0.05), A(k, 0.05)], 0.09, 0.008).clone(),
          p1(Va),
        ),
        p,
        { outline: !1 },
      ),
      'silk',
      [1.2, 0.15],
      0.35,
    ),
  );
  const g = po(cf('khWCollar', s, [S, k], 0.13, 0.018).clone(), p1(c1, { lift: -0.04 }));
  let m = 0;
  {
    const B = g.attributes.uv;
    for (let T = 0; T < B.count; T++) m = Math.max(m, B.getX(T));
  }
  (c.add(be(yt(K0(g, r.t(c1), { outline: !1 }), 0.5), 'border', [2.2 / m, 1], 0.75, Sl)),
    c.add(
      be(
        K0(
          at('neckRing', () =>
            po(uf(0.15, 0.032, 5, r0(16, 10), 8).clone(), (B, T, v) => p1(c1)(B, 0.45, -T)),
          ),
          r.t(c1),
          { pos: [0, 0.452, 0], rot: [se / 2 + 0.25, 0, 0], scale: [s * 0.95, 0.92, 1] },
        ),
        'border',
        [3, 0.4],
        0.7,
        Sl,
      ),
    ));
  const $ = new C();
  (l.add($),
    (a.skirt = $),
    $.add(
      Qs(
        K0(Xl('main', On), e ? r.t(On, { side: $e }) : r.t(On), { outline: ro }),
        'brocade',
        [1.4, 1.6],
        0.3,
      ),
    ),
    $.add(be(yt(K0(Xl('band', Va), p, { outline: ro }), 0.7), 'border', [9, 1], 0.6, oi)));
  for (const B of a.shoes || []) be(B, 'leather', [2, 1], 0.5);
  l.add(yt(K0(zf(), r.t(C5), { outline: !1 }), 0.7));
  const G = 0.07,
    N = (eh(G) * s) / Math.cos(se / r0(20, 12)) + 0.01;
  c.add(
    be(
      yt(
        K0(
          at('sash', () =>
            po(
              fs(
                [
                  [N - 0.004, -0.055],
                  [N + 0.008, -0.045],
                  [N + 0.013, -0.015],
                  [N + 0.013, 0.015],
                  [N + 0.008, 0.045],
                  [N - 0.004, 0.055],
                ],
                r0(22, 10),
                0,
                Me,
                !0,
              ),
              (B, T, v) => p1(ri)(B, G + T, v * Vs),
            ),
          ),
          r.t(ri),
          { pos: [0, G, 0], scale: [1, 1, Vs], outline: ro },
        ),
        0.6,
      ),
      'twill',
      [10, 9],
      0.45,
    ),
  );
  const Y = (N + 0.012) * Vs + 0.01;
  (c.add(
    yt(
      K0(
        at('plaque', () => {
          const B = new ye(0.078, 0.078, 0.02, r0(18, 10));
          return (B.rotateX(se / 2), B);
        }),
        f,
        { outline: Ke, pos: [0, G, Y] },
      ),
      1,
    ),
  ),
    c.add(K0(Pf(0), Js(1841700), { outline: !1, pos: [0, G, Y + 0.011] })));
  const K = [-1, 1].map((B) =>
      $l(c, [B * 0.045, G - 0.06, Y - 0.01], 2, [0.2], (T, v) => {
        T.add(
          be(
            ei(
              yt(
                K0(
                  Vf('tail' + v, {
                    w: (U) => (v ? 0.07 * (1 - 0.45 * Q0(0.6, 1, U)) : 0.068 + 0.004 * U),
                    len: v ? 0.22 : 0.2,
                    th: 0.014,
                    curl: () => 0.01,
                    nv: r0(3, 2),
                    ns: r0(8, 4),
                  }),
                  r.t(B > 0 ? 2240576 : ri),
                  { outline: Ke },
                ),
                0.5,
              ),
              0.7,
            ),
            'twill',
            [2, 4],
            0.45,
          ),
        );
      }),
    ),
    Z = [];
  for (const B of [-1, 1]) {
    const T = new C();
    I5(T, B * 0.155, -0.04, B > 0 ? 0.034 : -0.002, B * 0.3);
    const v = sc(1, r0(10, 6), r0(6, 4));
    (T.add(K0(v, Js(924188), { outline: !1, scale: [0.078, 0.034, 0.02] })),
      T.add(K0(v, M, { outline: !1, pos: [0, -0.002, 0.008], scale: [0.062, 0.022, 0.016] })),
      e &&
        T.add(
          K0(v, Js(666150), { outline: !1, pos: [-B * 0.004, -0.002, 0.018], scale: [0.01, 0.018, 0.008] }),
        ),
      i.add(T),
      Z.push(T));
  }
  ((a.eyes = Z),
    i.add(
      K0(
        kr(
          'browR',
          [
            {
              p: [
                [-0.06, 0.035],
                [-0.14, 0.06],
                [-0.26, 0.085],
              ],
              w: [0.034, 0.012],
            },
          ],
          0.008,
        ),
        d,
        { outline: !1 },
      ),
    ),
    i.add(
      K0(
        kr(
          'lidR',
          [
            {
              p: [
                [-0.085, -0.022],
                [-0.155, -0.014],
                [-0.24, -0.016],
              ],
              w: [0.012, 0.014],
            },
          ],
          0.006,
        ),
        Js(1054748),
        { outline: !1 },
      ),
    ),
    i.add(
      K0(
        kr(
          'cheekR',
          [
            {
              p: [
                [-0.15, -0.1],
                [-0.2, -0.13],
                [-0.24, -0.18],
              ],
              w: [0.012, 0.005],
            },
          ],
          0.004,
        ),
        r.t(Mf),
        { outline: !1 },
      ),
    ),
    i.add(
      yt(
        K0(
          at('nose', () => {
            const B = Is(r0(10, 6), r0(8, 5), (T, v, U) => {
              const y = Q0(-0.2, -1, v);
              return [T * 0.022 * (0.6 + 0.6 * y), v * 0.055, U * 0.02 + 0.014 * y];
            });
            return Ko(B, ff(0, -0.105, -0.008), [-0.15, 0, 0]);
          }),
          h,
          { outline: !1 },
        ),
        0.35,
      ),
    ),
    i.add(
      K0(
        kr(
          'mouth',
          [
            {
              p: [
                [-0.07, -0.215],
                [-0.03, -0.205],
                [0.02, -0.205],
                [0.065, -0.218],
              ],
              w: [0.012, 0.01],
            },
          ],
          0.006,
        ),
        Js($f),
        { outline: !1 },
      ),
    ),
    i.add(ei(yt(K0(Kf(), r.t(bf), { outline: Ke }), 0.55), 0.6)),
    i.add(yt(K0(Of(), f, { outline: !1 }), 1)),
    i.add(be(yt(K0(Yf(), d, { outline: ro }), 0.6), 'hair', [4, 1.5], 0.6)),
    i.add(be(yt(K0(Hf(), d, { outline: ro }), 0.5), 'hair', [3, 3], 0.6)),
    i.add(be(yt(K0(Nf(), f, { outline: Ke }), 1), 'engrave', [3, 4], 0.5)),
    i.add(yt(K0(_f(), f, { outline: Ke }), 1)),
    i.add(
      yt(
        K0(
          at('pin', () =>
            jt(
              Ko(
                new ye(0.013, 0.006, 0.5, r0(6, 4)),
                [to[0] - 0.03, to[1] + 0, to[2] - 0.02],
                [0, 0.3, se / 2 - 0.2],
              ),
            ),
          ),
          p,
          { outline: Ke },
        ),
        1,
      ),
    ));
  const H = $l(i, [0, 0.36, -0.22], 2, [0.24], (B, T) => {
      const v = 0.15 - T * 0.03,
        U = T === 1,
        y = at('tail' + T, () =>
          D5(
            [Z0(0, 0.03, 0), Z0(0, -0.11, -0.02), Z0(0, U ? -0.3 : -0.27, -0.005)],
            (X) => v * (1 - (U ? 0.85 : 0.2) * Math.pow(X, 1.4)),
            (X) => 0.07 * (1 - 0.4 * X),
            r0(6, 3),
            r0(5, 4),
            Z0(0, -0.1, 0.4),
            O5(v, 0.07),
          ),
        );
      B.add(be(yt(K0(y, d, { outline: Ke }), 0.6), 'hair', [4, 1.5], 0.6));
    }),
    D = va(new C());
  (D.position.set(0, 0.98, -0.47), (D.rotation.x = -0.28), c.add(D), D.add(K0(Uf(), u, { outline: !1 })));
  const J = [];
  for (let B = 0; B < us.length; B++) {
    const T = j2(B),
      v = (L) => T[Math.round(L * (T.length - 1))].p,
      U = [];
    let y = D,
      X = Z0(0, 0, 0);
    for (let L = 0; L < bo.length - 1; L++) {
      const w = v(bo[L]),
        R = va(new C());
      (R.position.copy(w).sub(X), y.add(R), U.push(R), (y = R), (X = w));
    }
    for (let L = 0; L < U.length; L++) {
      const w = v(bo[L]),
        R = K0(Wf(B, L), u, { outline: ro, pos: [-w.x, -w.y, -w.z] });
      ei(R, 0.75);
      const E = e ? Ff(B, L) : null,
        V = E && K0(E, u, { outline: !1, pos: [-w.x, -w.y, -w.z] });
      if (L < U.length - 1) {
        const z = v(bo[L + 1]),
          t0 = z.clone().sub(w),
          j = t0.lengthSq(),
          y0 = (D0, kt, h0) => ((D0 - w.x) * t0.x + (kt - w.y) * t0.y + (h0 - w.z) * t0.z) / j;
        (ni(R, U[L + 1], y0), V && ni(V, U[L + 1], y0));
      }
      (U[L].add(R), V && U[L].add(V));
    }
    J.push(U);
  }
  const b0 = va(new C());
  (b0.position.set(0.17, 0.42, 0.04),
    (b0.rotation.z = -0.28),
    D.add(b0),
    b0.add(yt(K0(Cf(), u, { outline: ro }), 0.45)));
  for (const B of [-1, 1]) {
    const T = new C();
    (T.position.set(B * 0.29, 0.06, 0.1),
      T.lookAt(Z0(B * 1.2, 0.3, 1.4)),
      b0.add(T),
      T.add(yt(K0(qf(), u, { outline: Ke }), 0.4)),
      T.add(
        K0(
          at('oeye', () => Ko(sc(1, r0(10, 7), r0(6, 5)), [0, 0, 0], null, [0.064, 0.05, 0.03])),
          M,
          { outline: !1, cast: !1, pos: [0, -0.004, 0.032] },
        ),
      ),
      T.add(
        K0(
          at('opupil', () => Ko(sc(1, r0(8, 5), r0(6, 4)), [0, 0, 0], null, [0.046, 0.011, 0.01])),
          Js(398354),
          { outline: !1, pos: [0, -0.004, 0.058] },
        ),
      ));
  }
  const e0 = va(new C());
  (e0.position.set(0.24, 0.74, -0.2),
    e0.rotation.set(-0.5, 0, -0.38),
    D.add(e0),
    e0.add(yt(K0(jf(), u, { outline: ro }), 0.5)));
  const S0 = (B, T) => {
    const v = new C();
    return (
      B.add(v),
      v.add(yt(K0(Qf(), r.t(xf), { outline: ro }), 1)),
      v.add(be(yt(K0(td(), p, { outline: Ke }), 1), 'engrave', [3, 3], 0.4)),
      v.add(be(yt(K0(ed(), r.t(Sf), { outline: Ke }), 0.4), 'twill', [3, 4], 0.5)),
      v.add(K0(nd(), b, { outline: !1, cast: !1 })),
      v.scale.set(T, 1, 1),
      v
    );
  };
  ((a.weaponR = S0(a.handR, 1)), (a.weaponL = S0(a.handL, -1)));
  const O = new At();
  (O.position.set(-x1 * 2, tr + 0.02, 0), a.weaponR.add(O));
  const W = new At();
  return (
    W.position.set(0, 0.26, 0.3),
    c.add(W),
    Object.assign(a.anchors, { weaponTip: O, chest: W, octo: b0 }),
    (a.joints = [D, b0, e0, ...J.flat()]),
    a.sec.push((B) => {
      const T = B.time + B.seed,
        v = yf(B),
        U = B.act ? B.actT / B.actDur : 0,
        y = Ll(B, 'spin', 0.1, 0.9),
        X = B.act === 'castUp' ? $n(0.05, 0.35, U) * (1 - $n(0.75, 0.95, U)) : 0,
        L = B.act === 'attack' || B.act === 'attack2' ? $n(0.3, 0.45, U) * (1 - $n(0.75, 1, U)) : 0,
        w = B.act === 'attack' || B.act === 'attack2' ? $n(0, 0.3, U) * (1 - $n(0.3, 0.45, U)) : 0,
        R = Ll(B, 'cast', 0.15, 0.85);
      for (let V = 0; V < J.length; V++) {
        const z = us[V][2],
          t0 = J[V],
          j = V >= 6 ? 1 : 0;
        for (let y0 = 0; y0 < t0.length; y0++) {
          let D0 = Math.sin(T * 1.3 - y0 * 0.9 + V * 1.7) * (0.07 + 0.04 * y0);
          ((D0 += -z * (L * (0.18 + 0.2 * y0) + R * 0.12 * y0 + X * 0.16 * y0) + z * w * 0.12 * y0),
            y0 === 0 &&
              (D0 += (V < 3 || V === 6 ? 1 : -1) * (X * 0.6 + y * 0.25) * (j ? -1 : 1) - z * v * 0.1),
            t0[y0].rotation.set(
              y0 ? Math.sin(T * 1.1 + V + y0) * 0.05 : (L * 0.25 - X * 0.15) * (1 - j),
              0,
              D0,
            ));
        }
      }
      const E = 1 + 0.04 * Math.sin(T * 1.6);
      (e0.scale.set(E + 0.08 * X, 1 + 0.06 * Math.sin(T * 1.6 + 0.4) + 0.2 * X, E + 0.08 * X),
        e0.rotation.set(
          -0.5 + 0.05 * Math.sin(T * 0.8) - 0.2 * X + 0.35 * L,
          0,
          -0.38 + 0.05 * Math.sin(T * 0.6),
        ),
        (b0.position.y = 0.4 + 0.02 * Math.sin(T * 1.6) + 0.16 * X),
        b0.rotation.set(0.25 * L - 0.2 * X, 0, -0.28 + 0.04 * Math.sin(T * 0.9)),
        (D.rotation.x = -0.28 - 0.15 * X + 0.12 * v),
        Rl(
          H,
          a.spinG,
          0.8,
          0.15 + v * 0.8 + y * 0.3,
          Math.sin(T * 1.1) * 0.06 + y * 0.3,
          0.06,
          B,
          0.4,
          0.6 + v,
        ));
      for (let V = 0; V < 2; V++)
        Rl(
          K[V],
          a.spinG,
          0.8,
          0.1 + v * 0.9 + Math.sin(T * 9 + V) * 0.06 * v,
          (V ? 0.08 : -0.08) + y * (V ? 0.5 : -0.5),
          0.1,
          B,
          V * 1.3,
          1 + v,
        );
    }),
    of(a, {
      styleObj: cd,
      radius: 1.1,
      pelvisY: ci,
      holdR: !0,
      holdL: !0,
      runHz: 1.25,
      stride: 0.6,
      lean: 0.85,
      bob: 0.9,
      kMul: 1.1,
      deadLift: 0.36,
      rest: rd,
      opts: t,
      key: 'khW_water' + I.LV,
      runPose: wn({
        SRX: 0.7,
        SRZ: 0.5,
        ERX: -0.5,
        WR: 0.9,
        SLX: 0.7,
        SLZ: 0.5,
        ELX: -0.5,
        WL: 0.9,
        BX: 0.3,
        HX: -0.2,
      }),
    })
  );
}
function ld(t = {}) {
  return (I.begin(t.detail === 'low' ? { ...t, detail: 'mid' } : t), id(t));
}
const {
    buildBiped: ud,
    finish: hd,
    geo: fd,
    merged: Ie,
    xf: Dt,
    part: R0,
    sph: Ts,
    revolve: hs,
    K: gn,
    basic: t1,
    basicHDR: ii,
    J: i1,
    outlineThin: Pt,
    outlineMed: co,
    onSurf: nh,
    hangDown: dd,
    torsoBandGeo: pd,
    torsoStripGeo: Md,
    ringG: md,
    TORSO_SZ: Ks,
    HEAD_R: q2,
    HIT: bd,
    gl: tt,
    pt: ms,
    ptRaw: we,
    olk: bs,
    ss: B0,
    lockTube: oh,
    tintBy: wo,
    tintRatio: er,
    seamNormals: xc,
    shapedSphere: C1,
    shapedRevolve: Sc,
    HAIR_UV: sh,
    headPt: wd,
    blendTo: li,
    upperArmGeo: gd,
    forearmGeo: xd,
    boxG: fa,
    coneAt: j1,
    rodBetween: ah,
    sphPart: Tl,
  } = I,
  Ut = Math.PI,
  qt = Ut * 2,
  _0 = (t, e) => fd('dhbM|' + t, e),
  s0 = (t, e) => (I.LV === 2 ? t : e),
  f2 = 0.92,
  d2 = 0.96,
  S1 = q2,
  ts = q2 * f2,
  L1 = q2 * d2,
  c0 = (t, e, n) => new _(t, e, n),
  Go = 8356488,
  El = 15787724,
  da = 15775026,
  vl = 10779174,
  io = 13141550,
  l1 = 3119736,
  Sd = 1124915,
  J2 = 13955304,
  pa = 11452358,
  Vl = 8886435,
  Gl = 1712691,
  Ld = 1184793,
  p2 = 14845802,
  Zl = 15459538,
  $d = 10130819,
  Q2 = 1523531,
  ui = 3028032,
  Rd = 1711396,
  Xd = 2756114,
  kd = 3811872,
  yd = 7041144,
  hn = (t) => {
    const e = new ca(t);
    return [e.r, e.g, e.b];
  },
  I0 = {
    shell: hn(8683662),
    shellD: hn(4999256),
    amber: hn(13208116),
    cream: hn(15328208),
    lichen: hn(12371618),
    dark: hn(1512733),
    stone: hn(yd),
    stoneD: hn(4869718),
    stoneL: hn(10133670),
    foam: hn(J2),
    water: hn(Q2),
  },
  Vt = (t, e, n) => [t[0] + (e[0] - t[0]) * n, t[1] + (e[1] - t[1]) * n, t[2] + (e[2] - t[2]) * n],
  Ad = [0.45, 1.9, 1.25],
  Td = [0.5, 2.1, 1.4],
  Ed = [0.55, 2, 0.95];
function rh(t) {
  let e = t >>> 0;
  return () => {
    e = (e + 1831565813) >>> 0;
    let n = e;
    return (
      (n = Math.imul(n ^ (n >>> 15), n | 1)),
      (n ^= n + Math.imul(n ^ (n >>> 7), n | 61)),
      ((n ^ (n >>> 14)) >>> 0) / 4294967296
    );
  };
}
const Ce = (t, e, n) => {
    const s = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return s * s * (3 - 2 * s);
  },
  $1 = (t, e, n) => (t < e ? e : t > n ? n : t),
  Ct = (t, e, n) => t + (e - t) * n,
  fe = (t, e, n) => Math.exp(-(((t - e) / n) ** 2)),
  Bl = (t, e, n = 0.12, s = 0.85) =>
    t.act === e ? Ce(0, n, t.actT / t.actDur) * (1 - Ce(s, 1, t.actT / t.actDur)) : 0;
function vd(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, Ce(0, 0.15, n) * (1 - Ce(0.8, 1, n)));
  }
  return e;
}
function zl(t, e, n, s, o) {
  const a = [];
  let r = t;
  for (let c = 0; c < n; c++) {
    const i = i1(new C());
    (c === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -s[c - 1]),
      r.add(i),
      o(i, c),
      a.push(i),
      (r = i));
  }
  return a;
}
function Yl(t, e, n, s, o, a, r, c = 0, i = 1) {
  const l = r.time + r.seed;
  dd(t[0], e, n, s, o);
  for (let u = 1; u < t.length; u++)
    t[u].rotation.set(
      a * u * 0.5 + Math.sin(l * 2.3 - u * 0.9 + c) * 0.12 * i,
      0,
      Math.sin(l * 1.7 - u * 0.8 + c) * 0.1 * i,
    );
}
const ut = (t) => (t.attributes.uv && t.deleteAttribute('uv'), t);
function Tn(t, e) {
  const n = t.attributes.position,
    s = new Float32Array(n.count * 3);
  for (let o = 0; o < n.count; o++) s.set(e(n.getX(o), n.getY(o), n.getZ(o)), o * 3);
  return (t.setAttribute('vcol', new Q(s, 3)), t);
}
function Vd(t) {
  const e = t.attributes.position,
    n = t.index.array;
  let s = 0;
  for (let o = 0; o < n.length; o += 3) {
    const a = n[o],
      r = n[o + 1],
      c = n[o + 2],
      i = e.getX(a),
      l = e.getY(a),
      u = e.getZ(a),
      f = e.getX(r),
      h = e.getY(r),
      d = e.getZ(r),
      p = e.getX(c),
      M = e.getY(c),
      b = e.getZ(c);
    s += i * (h * b - d * M) - l * (f * b - d * p) + u * (f * M - h * p);
  }
  if (s < 0)
    for (let o = 0; o < n.length; o += 3) {
      const a = n[o + 1];
      ((n[o + 1] = n[o + 2]), (n[o + 2] = a));
    }
  return (t.computeVertexNormals(), t);
}
function Gd(t) {
  t.computeVertexNormals();
  const e = t.attributes.position,
    n = t.attributes.normal,
    s = new Map();
  for (let o = 0; o < e.count; o++) {
    const a =
      Math.round(e.getX(o) * 2e4) + ',' + Math.round(e.getY(o) * 2e4) + ',' + Math.round(e.getZ(o) * 2e4);
    let r = s.get(a);
    (r || ((r = [0, 0, 0, []]), s.set(a, r)),
      (r[0] += n.getX(o)),
      (r[1] += n.getY(o)),
      (r[2] += n.getZ(o)),
      r[3].push(o));
  }
  for (const o of s.values()) {
    if (o[3].length < 2) continue;
    const a = Math.hypot(o[0], o[1], o[2]) || 1;
    for (const r of o[3]) n.setXYZ(r, o[0] / a, o[1] / a, o[2] / a);
  }
  return t;
}
function Xo(t) {
  let e = 0,
    n = 0;
  const s = { uv: !1, vcol: !1, olN: !1, olK: !1 };
  for (const p of t) {
    ((e += p.attributes.position.count), (n += p.index ? p.index.count : p.attributes.position.count));
    for (const M in s) s[M] = s[M] || !!p.attributes[M];
  }
  const o = new Float32Array(e * 3),
    a = new Float32Array(e * 3),
    r = s.uv ? new Float32Array(e * 2) : null,
    c = s.vcol ? new Float32Array(e * 3).fill(1) : null,
    i = s.olN ? new Float32Array(e * 3) : null,
    l = s.olK ? new Float32Array(e).fill(1) : null,
    u = e > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let f = 0,
    h = 0;
  for (const p of t) {
    p.attributes.normal || p.computeVertexNormals();
    const M = p.attributes.position,
      b = p.attributes.normal,
      x = p.attributes.uv,
      S = p.attributes.vcol,
      k = p.attributes.olN,
      A = p.attributes.olK,
      g = M.count;
    for (let m = 0; m < g; m++) {
      const $ = f + m;
      ((o[$ * 3] = M.getX(m)),
        (o[$ * 3 + 1] = M.getY(m)),
        (o[$ * 3 + 2] = M.getZ(m)),
        (a[$ * 3] = b.getX(m)),
        (a[$ * 3 + 1] = b.getY(m)),
        (a[$ * 3 + 2] = b.getZ(m)),
        r && x && ((r[$ * 2] = x.getX(m)), (r[$ * 2 + 1] = x.getY(m))),
        c && S && ((c[$ * 3] = S.getX(m)), (c[$ * 3 + 1] = S.getY(m)), (c[$ * 3 + 2] = S.getZ(m))));
      const G = k || b;
      (i && ((i[$ * 3] = G.getX(m)), (i[$ * 3 + 1] = G.getY(m)), (i[$ * 3 + 2] = G.getZ(m))),
        l && A && (l[$] = A.getX(m)));
    }
    if (p.index) {
      const m = p.index.array;
      for (let $ = 0; $ < m.length; $++) u[h + $] = m[$] + f;
      h += m.length;
    } else {
      for (let m = 0; m < g; m++) u[h + m] = f + m;
      h += g;
    }
    f += g;
  }
  const d = new A0();
  return (
    d.setAttribute('position', new Q(o, 3)),
    d.setAttribute('normal', new Q(a, 3)),
    r && d.setAttribute('uv', new Q(r, 2)),
    c && d.setAttribute('vcol', new Q(c, 3)),
    i && d.setAttribute('olN', new Q(i, 3)),
    l && d.setAttribute('olK', new Q(l, 1)),
    d.setIndex(new Q(u, 1)),
    d
  );
}
function ve(t, e, n, s, o, a = {}) {
  const c = (t instanceof Dc ? t : new le(t, !1, 'centripetal')).getSpacedPoints(s),
    i = [],
    l = [],
    u = [],
    f = [],
    h = new _(),
    d = new _(),
    p = new _(),
    M = a.centre || new _(),
    b = o + 1,
    x = a.uvU ?? 1;
  let S = 0;
  for (let g = 0; g <= s; g++) {
    const m = g / s;
    (g && (S += c[g].distanceTo(c[g - 1])),
      h.subVectors(c[Math.min(s, g + 1)], c[Math.max(0, g - 1)]).normalize(),
      a.up ? d.copy(typeof a.up == 'function' ? a.up(m) : a.up) : d.subVectors(c[g], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(1, 0, 0).addScaledVector(h, -h.x),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const $ = e(m),
      G = n(m);
    for (let N = 0; N <= o; N++) {
      const Y = (N / o) * qt - Ut / 2,
        K = Math.cos(Y) * $,
        Z = Math.sin(Y) * G;
      if (
        (i.push(c[g].x + p.x * K + d.x * Z, c[g].y + p.y * K + d.y * Z, c[g].z + p.z * K + d.z * Z),
        l.push((N / o) * x, S),
        a.col && u.push(...a.col(m, Y)),
        g < s && N < o)
      ) {
        const H = g * b + N,
          D = H + b;
        f.push(H, D, H + 1, H + 1, D, D + 1);
      }
    }
  }
  const k = (g, m, $) => {
    m < 0 ? h.subVectors(c[1], c[0]).normalize() : h.subVectors(c[s], c[s - 1]).normalize();
    const G = i.length / 3;
    (i.push(c[g].x + h.x * m * $, c[g].y + h.y * m * $, c[g].z + h.z * m * $),
      l.push(0.5 * x, g ? S : 0),
      a.col && u.push(...a.col(g ? 1 : 0, 0)));
    for (let N = 0; N < o; N++) {
      const Y = g * b + N;
      m < 0 ? f.push(G, Y, Y + 1) : f.push(G, Y + 1, Y);
    }
  };
  (k(0, -1, a.root ?? 0.002), k(s, 1, a.tip ?? 0));
  const A = new A0();
  return (
    A.setAttribute('position', new F(i, 3)),
    A.setAttribute('uv', new F(l, 2)),
    a.col && A.setAttribute('vcol', new F(u, 3)),
    A.setIndex(f),
    Gd(A)
  );
}
function ch(t) {
  const e = t.y / ts,
    n = t.z / L1,
    s = B0(-0.18, -1, e),
    o = B0(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.03 + 0.05 * o) * s), n > 0)) {
    const a = B0(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.22);
    ((t.z += 0.018 * a), (t.y -= 0.016 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * s * B0(0.2, -0.7, n)), t);
}
const Ma = new _(),
  Ar = new _();
function ih(t, e, n) {
  const s = S1 * Math.cos(e) * Math.sin(t),
    o = ts * Math.sin(e),
    a = L1 * Math.cos(e) * Math.cos(t);
  return (
    Ma.set(s, o, a),
    ch(Ma),
    Ar.set(s / (S1 * S1), o / (ts * ts), a / (L1 * L1)).normalize(),
    new _(Ma.x + Ar.x * n, Ma.y + Ar.y * n, Ma.z + Ar.z * n)
  );
}
function Zd(t, e, n, s, o, a = 0.12, r = 0) {
  const c = t.map((i) => (i.isVector3 ? i : ih(i[0], i[1], i[2])));
  return oh(
    c,
    (i) => e * (1 - (1 - a) * Math.pow(i, 1.3)) * (0.75 + 0.25 * Math.min(1, i * 5)),
    (i) => n * (1 - 0.7 * i),
    s,
    o,
    void 0,
    r,
  );
}
function Bd(t, e, n, s = 0, o = 0) {
  const a = new At();
  return (nh(a, e, n, s, o), a.updateMatrix(), t.clone().applyMatrix4(a.matrix));
}
function ma(t, e, n = 0.008) {
  return _0('hs|' + t, () => {
    const s = [];
    for (const o of e) {
      const a = o.p,
        r = a.length - 1;
      for (let c = 0; c < r; c++) {
        const [i, l] = a[c],
          [u, f] = a[c + 1],
          h = o.w[0] + (o.w[1] - o.w[0]) * ((c + 0.5) / r);
        s.push(
          ut(
            Bd(
              new ra(Math.hypot(u - i, f - l) + h * 0.55, h),
              (i + u) / 2,
              (l + f) / 2,
              n,
              Math.atan2(f - l, u - i),
            ),
          ),
        );
      }
    }
    return Ie(s);
  });
}
function zd(t, e) {
  return _0('cloth|' + t, () => {
    const n = e.nv,
      s = e.ns,
      o = e.len,
      a = [],
      r = [],
      c = [],
      i = s + 1,
      l = [];
    for (let f = 0; f <= n; f++) {
      const h = f / n,
        d = e.w(h),
        p = e.curl ? e.curl(h) : 0,
        M = e.th;
      for (let b = 0; b <= s; b++) {
        const x = (b / s) * qt,
          S = Math.cos(x),
          k = Math.sin(x);
        (a.push((S * d) / 2, -h * o, (k * M) / 2 + p * (1 - S * S)), r.push((b / s) * d * 2, h * o));
      }
      if ((l.push([0, -h * o, p]), f < n))
        for (let b = 0; b < s; b++) {
          const x = f * i + b,
            S = x + i;
          c.push(x, S, x + 1, x + 1, S, S + 1);
        }
    }
    for (const [f, h] of [
      [0, l[0]],
      [n, l[n]],
    ]) {
      const d = a.length / 3;
      (a.push(h[0], h[1], h[2]), r.push(0, -h[1]));
      for (let p = 0; p < s; p++) c.push(d, f * i + p, f * i + p + 1);
    }
    const u = new A0();
    return (
      u.setAttribute('position', new F(a, 3)),
      u.setAttribute('uv', new F(r, 2)),
      u.setIndex(c),
      Vd(u),
      xc(u)
    );
  });
}
function Hl(t, e) {
  return _0('barn|' + t, () =>
    Ie(
      e.map(([n, s, o]) => {
        const a = hs(
            [
              [0, 0],
              [0.03, 0],
              [0.024, 0.024],
              [0.012, 0.034],
              [0.007, 0.016],
              [0, 0.016],
            ].map(([c, i]) => [c * o, i * o]),
            5,
            0,
            qt,
            !1,
          ),
          r = new Kt().setFromUnitVectors(c0(0, 1, 0), c0(...s).normalize());
        return (a.applyQuaternion(r), a.translate(...n), ut(a));
      }),
    ),
  );
}
function M2(t) {
  const e = (Math.sin(t) + 1) / 2,
    n = 1 - Math.abs(Math.sin(t * 3.5 + 0.7));
  return -0.38 + 0.56 * Math.pow(e, 1.5) + 0.2 * fe(t, 1.55, 0.45) + 0.08 * Math.pow(n, 2.4) - 0.02;
}
const Yd = [-3, -2, -1, 0, 1, 2, 3].map((t) => (t * Ut - 0.7) / 3.5);
function R1(t, e = {}) {
  const n = er(Sd, t),
    s = e.lift ?? 0,
    o = e.amt ?? 1;
  return (a, r, c) => {
    const i = Math.atan2(a, c / Ks),
      l = M2(i) + s,
      u = r + (e.dy ?? 0),
      f = B0(l + 0.012, l - 0.06, u) * o,
      h = 1 - 0.22 * B0(l - 0.06, l - 0.4, u);
    return [0, 1, 2].map((d) => Ct(1, n[d] * h, f));
  };
}
const Ga = [
  [0.25, -0.03],
  [0.245, 0.03],
  [0.262, 0.1],
  [0.282, 0.17],
  [0.286, 0.23],
  [0.27, 0.33],
  [0.232, 0.41],
  [0.16, 0.47],
  [0.065, 0.5],
];
function Hd(t) {
  return _0('torso|' + t, () => {
    const e = [[0.001, -0.03], ...Ga, [0.001, 0.505]],
      n = [e[0], e[1]];
    for (let o = 2; o < e.length; o++) {
      const [a, r] = e[o - 1],
        [c, i] = e[o],
        l = i - r > 0.05 ? s0(2, 1) : 1;
      for (let u = 1; u <= l; u++) n.push([Ct(a, c, u / l), Ct(r, i, u / l)]);
    }
    const s = Sc(
      n.map(([o, a]) => [o * t, a]),
      s0(18, 12),
      (o, a, r) => {
        const c = Math.hypot(o, r) || 1,
          i = (o / c) ** 2,
          l = B0(0.2, 0.33, a) * B0(0.47, 0.38, a);
        return [o * (1 + 0.24 * i * l), a + 0.02 * i * l, r];
      },
      !0,
    );
    return (s.scale(1, 1, Ks), wo(s, R1(Go)));
  });
}
function lh(t) {
  for (let e = 1; e < Ga.length; e++)
    if (t <= Ga[e][1]) {
      const [n, s] = Ga[e - 1],
        [o, a] = Ga[e];
      return Ct(n, o, $1((t - s) / (a - s), 0, 1));
    }
  return 0.065;
}
const Jn = { rT: 0.255, rB: 0.43, len: 0.53, band: 0.83 };
let Lc = 1.5;
const uh = (t, e) =>
    (Jn.rT * Lc + (Jn.rB - Jn.rT) * Lc * Math.pow(e, 1.1)) *
    (1 + 0.085 * Math.pow(e, 1.1) * Math.sin(t * 5 + 0.4) + 0.012 * e * Math.sin(t * 11 + 1)),
  Nd = (t, e) =>
    0.05 - e * Jn.len - 0.02 * Math.max(0, -Math.cos(t)) * e - 0.016 * e * e * Math.sin(t * 5 + 0.4);
function hi(t, e) {
  return _0('skirt|' + t, () => {
    const n = t === 'band',
      s = s0(40, 20),
      o = s0(6, 4),
      a = n
        ? [
            [Jn.band, 0, 0],
            [1, 0, 0],
            null,
            [1, 0, 0],
            [1, -0.03, 0.002],
            null,
            [1, -0.03, 0.002],
            [0.93, -0.032, 0],
          ]
        : t === 'och'
          ? [
              [Jn.band - 0.1, 0.004, 0],
              [Jn.band + 0.004, 0.004, 0],
            ]
          : Array.from({ length: o + 1 }, (h, d) => [d / o, 0, 0]),
      r = [],
      c = [],
      i = [];
    for (const h of a) {
      if (!h) continue;
      const [d, p, M] = h;
      for (let b = 0; b <= s; b++) {
        const x = (b / s) * qt,
          S = uh(x, d) + (n ? 0.007 : 0) + p;
        (r.push(Math.sin(x) * S, Nd(x, d) + M, Math.cos(x) * S * Ks),
          i.push(x / qt, (n ? d - Jn.band : d) * Jn.len));
      }
    }
    const l = s + 1;
    let u = 0;
    for (let h = 0; h < a.length - 1; h++)
      if (a[h]) {
        if (a[h + 1])
          for (let d = 0; d < s; d++) {
            const p = u * l + d,
              M = p + l;
            c.push(p, M, p + 1, p + 1, M, M + 1);
          }
        u++;
      }
    const f = new A0();
    if (
      (f.setAttribute('position', new F(r, 3)),
      f.setAttribute('uv', new F(i, 2)),
      f.setIndex(c),
      f.computeVertexNormals(),
      xc(f),
      n)
    ) {
      const h = f.clone();
      (xc(h), f.setAttribute('olN', h.attributes.normal));
    }
    return wo(f, R1(e, { amt: n ? 0.6 : t === 'och' ? 0.15 : 1 }));
  });
}
function Nl(t, e, n) {
  let s;
  if (e < 0.05) s = uh(t, $1((0.05 - e) / Jn.len, 0, 1));
  else {
    const o = Math.sin(t) ** 2,
      a = B0(0.2, 0.33, e) * B0(0.47, 0.38, e);
    s = lh(e) * Lc * (1 + 0.24 * o * a);
  }
  return ((s += n), c0(Math.sin(t) * s, e, Math.cos(t) * s * Ks));
}
function _d() {
  return _0('tideLine', () => {
    const t = s0(64, 26),
      e = [];
    for (let o = 0; o <= t; o++) {
      const a = -Ut + 0.01 + (o / t) * (qt - 0.02);
      e.push(Nl(a, M2(a) - 0.006, 0.016));
    }
    const n = ve(
      e,
      () => 0.022,
      () => 0.011,
      t,
      3,
      { centre: c0(0, 0.05, 0) },
    );
    if (I.LV < 2) return ut(n);
    const s = Yd.map((o) => {
      const a = Nl(o, M2(o) + 0.012, 0.02);
      return ut(Dt(new aa(0.036, 0.013, 3, 6, Ut * 1.5), a.toArray(), [0, o, -0.4]));
    });
    return Ie([ut(n), ...s]);
  });
}
function Pd(t) {
  return _0('sash|' + t, () => {
    const e = s0(24, 12),
      n = 1 / Math.cos(Ut / e),
      s = [
        [0.244, -0.035],
        [0.258, -0.02],
        [0.262, 0.04],
        [0.268, 0.1],
        [0.27, 0.13],
        [0.258, 0.145],
      ].map(([a, r]) => [(a * n + 0.012) * t, r]),
      o = hs(s, e, 0, qt, !0);
    return (o.scale(1, 1, Ks), wo(o, R1(l1, { amt: 0.85 })));
  });
}
function Id(t, e) {
  return _0(`sleeve|${t}|${e}`, () => {
    const n = [
        [0.14, -0.15],
        [0.147, -0.141],
        [0.143, -0.126],
        [0.136, -0.114],
        [0.112, -0.07],
        [0.09, -0.022],
        [0.074, 0.012],
        [0.058, 0.036],
        [0, 0.045],
      ],
      s = [
        [0.06, -0.03],
        [0.09, -0.075],
        [0.118, -0.118],
        [0.133, -0.14],
        [0.138, -0.151],
      ],
      o = n.filter(([, i]) => i < -0.11).length,
      a = e === 'hem' ? n.slice(0, o) : e ? s : n.slice(o - 1),
      r = hs(
        a.map(([i, l]) => [i * t, l]),
        s0(12, 9),
        0,
        qt,
        !0,
      ),
      c = r.attributes.position;
    for (let i = 0; i < c.count; i++) {
      const l = c.getX(i),
        u = c.getY(i),
        f = c.getZ(i),
        h = Math.atan2(l, f),
        d = Math.pow(Math.max(0, -Math.cos(h)), 1.3),
        p = B0(-0.02, -0.15, u),
        M = 1 + 0.05 * p * Math.sin(h * 5 + 0.6);
      c.setXYZ(i, l * M, u - 0.08 * d * p, f * M - 0.03 * d * p);
    }
    return (r.computeVertexNormals(), xc(r), r);
  });
}
function Dd() {
  return _0('hair', () => {
    const t = I.LV === 2,
      e = t ? 7 : 4,
      n = t ? 4 : 3,
      s = [
        Dt(
          Tl(0.446, s0(18, 12), s0(8, 5), 0, qt, 0, Ut * 0.5, 10, 3, 10, 4),
          [0, 0.012, -0.012],
          [-0.42, 0, 0],
          [1, f2, d2],
        ),
      ];
    t &&
      s.push(
        Dt(Tl(0.44, 12, 4, Ut * 0.9, Ut * 1.2, Ut * 0.42, Ut * 0.44, 6, 2, 8, 2), [0, 0, -0.016], null, [
          1,
          f2,
          d2,
        ]),
      );
    const o = [
        [
          [
            [-0.05, 1.15, 0.026],
            [-0.3, 0.95, 0.03],
            [-0.6, 0.68, 0.026],
            [-0.84, 0.55, 0.018],
          ],
          0.32,
          0.05,
          0.25,
        ],
        [
          [
            [-0.7, 0.55, 0.016],
            [-0.95, 0.85, 0.022],
            [-1.45, 1.15, 0.022],
            [-2.1, 1.3, 0.016],
          ],
          0.34,
          0.04,
          0.4,
        ],
        [
          [
            [-1.35, 1.05, 0.024],
            [-1.7, 0.45, 0.026],
            [-1.85, -0.1, 0.018],
          ],
          0.3,
          0.045,
          0.25,
        ],
      ],
      a = [
        [
          [
            [0.05, 1.15, 0.026],
            [0.32, 0.9, 0.034],
            [0.62, 0.55, 0.03],
            c0(0.42, -0.02, 0.2),
            c0(0.44, -0.22, 0.14),
            c0(0.44, -0.42, 0.1),
          ],
          0.26,
          0.05,
          0.3,
        ],
        [
          [
            [0.45, 1.1, 0.024],
            [0.9, 0.75, 0.03],
            c0(0.46, 0.05, 0.02),
            c0(0.49, -0.22, -0.03),
            c0(0.48, -0.46, -0.05),
          ],
          0.3,
          0.05,
          0.25,
        ],
        [
          [
            [1.2, 1.1, 0.024],
            [1.6, 0.6, 0.03],
            c0(0.39, -0.05, -0.2),
            c0(0.42, -0.28, -0.24),
            c0(0.41, -0.5, -0.22),
          ],
          0.32,
          0.05,
          0.22,
        ],
      ],
      r = [...o, ...a];
    if (
      (t &&
        r.push([
          [
            [0.15, 1, 0.026],
            [0.3, 0.72, 0.032],
            [0.36, 0.45, 0.03],
            [0.3, 0.2, 0.024],
          ],
          0.16,
          0.045,
          0.25,
        ]),
      t)
    )
      for (const i of [Ut - 0.36, Ut + 0.36])
        r.push([
          [
            [i, 1, 0.016],
            [i, 0.45, 0.018],
            [i + 0.03, -0.12, 0.016],
          ],
          0.42,
          0.045,
          0.3,
        ]);
    for (const [i, l, u, f] of r) s.push(Zd(i, l, u, e, n, f, sh(l, u)));
    const c = Ie(s);
    {
      const i = c.attributes.position,
        l = c.attributes.normal,
        u = [0, 0.04, -0.02],
        f = new _(),
        h = new _();
      c.setAttribute('olN', l.clone());
      for (let d = 0; d < i.count; d++)
        (f.set((i.getX(d) - u[0]) / S1, (i.getY(d) - u[1]) / ts, (i.getZ(d) - u[2]) / L1).normalize(),
          h.set(l.getX(d), l.getY(d), l.getZ(d)).lerp(f, 0.7).normalize(),
          l.setXYZ(d, h.x, h.y, h.z));
    }
    return wo(c, (i, l, u) => {
      const f = Math.atan2(Math.hypot(i, u), l - 0.05),
        h = B0(0.5, 0.58, f) * B0(0.92, 0.84, f) * (l < 0.5 ? 1 : 0),
        d = B0(0.1, 0.35, i) * B0(0, -0.5, l),
        p = 1 + 3 * h + 0.9 * B0(0.45, 0.1, f);
      return [p * 0.95 * (1 - 0.2 * d), p * (1 + 0.25 * d), p * 1.1 * (1 + 0.35 * d)];
    });
  });
}
const ze = [0, 0.43, -0.08];
function Kd() {
  return _0('bun', () => Dt(Ts(0.17, 16, 10), ze, [0.3, 0, 0], [1, 0.82, 1]));
}
function Od() {
  return _0('crown', () => {
    const t = hs(
        [
          [0.15, -0.035],
          [0.162, -0.015],
          [0.168, 0.035],
          [0.16, 0.07],
          [0.146, 0.08],
        ],
        s0(22, 12),
        0,
        qt,
        !0,
      ),
      e = Dt(new ye(0.072, 0.08, 0.03, s0(16, 8)), [0, 0.03, 0.165], [Ut / 2, 0, 0]),
      n = Ie([ut(t), ut(e)]);
    return (n.translate(ze[0], ze[1] - 0.02, ze[2]), n);
  });
}
function Wd() {
  return _0('jade', () =>
    Ie([
      ut(Dt(new ye(0.05, 0.05, 0.02, s0(14, 8)), [ze[0], ze[1] + 0.01, ze[2] + 0.185], [Ut / 2, 0, 0])),
      ut(ah([-0.33, ze[1] + 0.05, ze[2] - 0.02], [0.33, ze[1] + 0.05, ze[2] - 0.02], 0.024, s0(8, 6))),
    ]),
  );
}
function Fd() {
  return _0('pinEnds', () =>
    Ie(
      [-1, 1].map((t) =>
        ut(Dt(Ts(0.042, s0(10, 6), s0(8, 5)), [t * 0.35, ze[1] + 0.05, ze[2] - 0.02], null, [1.2, 0.9, 0.9])),
      ),
    ),
  );
}
const Ud = (t) => {
    const e = t * 13 + 0.3;
    return 0.035 + 0.035 * (2 * Math.abs(2 * (e - Math.floor(e + 0.5))) - 1) + 0.01 * Math.sin(t * 41);
  },
  Cd = (t) => -0.15 + 0.035 * Math.abs(Math.sin(t * 6.5)) - 0.06 * B0(0.8, 1.4, t);
function rc(t, e, n = 0) {
  let a = Ct(0.3, -0.15, e),
    r = 0;
  for (let u = 0; u < 3; u++) {
    const f = Math.asin($1(a / ts, -0.999, 0.999)),
      h = Math.cos(f),
      d = Math.asin($1(Ud(a) / (S1 * h), -1, 1));
    ((r = Ct(d, 1.5, Math.pow(t, 1.15))), (a = Ct(0.3 + 0.03 * B0(0.6, 1.4, r), Cd(r), e)));
  }
  const c = Math.asin($1(a / ts, -0.999, 0.999)),
    i = 0.03 * Math.exp(-(((r - 0.4) / 0.32) ** 2) - ((a - 0.06) / 0.05) ** 2),
    l = 0.018 * Math.exp(-(((r - 0.75) / 0.3) ** 2) - ((a + 0.1) / 0.07) ** 2);
  return ih(r, c, 0.017 + i + l + n);
}
function jd() {
  return _0('mask', () => {
    const t = s0(10, 6),
      e = s0(15, 9),
      n = [],
      s = [];
    for (let i = 0; i <= e; i++) {
      for (let l = 0; l <= t; l++) {
        const u = rc(l / t, i / e);
        n.push(u.x, u.y, u.z);
      }
      if (i < e)
        for (let l = 0; l < t; l++) {
          const u = i * (t + 1) + l,
            f = u + t + 1;
          s.push(u, u + 1, f, u + 1, f + 1, f);
        }
    }
    const o = new A0();
    (o.setAttribute('position', new F(n, 3)), o.setIndex(s), o.computeVertexNormals());
    const a = o.attributes.normal,
      r = o.attributes.position;
    let c = 0;
    for (let i = 0; i < r.count; i++)
      c += r.getX(i) * a.getX(i) + r.getY(i) * a.getY(i) + r.getZ(i) * a.getZ(i);
    if (c < 0) {
      const i = o.index.array;
      for (let l = 0; l < i.length; l += 3) {
        const u = i[l + 1];
        ((i[l + 1] = i[l + 2]), (i[l + 2] = u));
      }
      o.computeVertexNormals();
    }
    return o;
  });
}
function qd() {
  return _0('maskGold', () => {
    const t = (o, a, r) =>
        ut(
          ve(
            o.map(([c, i]) => rc(c, i, 0.003)),
            (c) => a * (1 - 0.5 * c * c),
            () => a * 0.6,
            r,
            4,
            { centre: c0(0, 0, 0), tip: 0.002 },
          ),
        ),
      e = [],
      n = [];
    for (let o = 0; o <= 20; o++) e.push([0, o / 20]);
    for (let o = 0; o <= 10; o++) n.push([o / 10, 1]);
    const s = [
      ut(
        ve(
          e.map(([o, a]) => rc(o, a, 0.002)),
          () => 0.009,
          () => 0.006,
          s0(30, 10),
          s0(4, 3),
          { centre: c0(0, 0, 0) },
        ),
      ),
      ut(
        ve(
          n.map(([o, a]) => rc(o, a, 0.002)),
          () => 0.008,
          () => 0.005,
          s0(16, 8),
          4,
          { centre: c0(0, 0, 0) },
        ),
      ),
      t(
        [
          [0, 0.3],
          [0.2, 0.36],
          [0.32, 0.28],
          [0.5, 0.33],
        ],
        0.006,
        s0(10, 5),
      ),
    ];
    return (
      I.LV === 2 &&
        s.push(
          t(
            [
              [0.6, 0.02],
              [0.56, 0.16],
              [0.68, 0.26],
              [0.76, 0.44],
            ],
            0.0055,
            10,
          ),
          t(
            [
              [0, 0.75],
              [0.15, 0.8],
              [0.2, 0.94],
            ],
            0.006,
            8,
          ),
        ),
      Ie(s)
    );
  });
}
function Jd(t) {
  return _0('crust|' + t, () =>
    C1(s0(12, 7), s0(8, 5), (e, n, s) => {
      const o = 1 + 0.12 * Math.sin(e * 9 + s * 7) * Math.sin(n * 8 + e * 3);
      return [e * 0.13 * t * o + 0.02, Math.max(n, -0.55) * 0.09 * t * o + 0.035, s * 0.12 * t * o];
    }),
  );
}
function Qd(t) {
  return _0('coral|' + t, () => {
    const e = I.LV === 2,
      n = er(16175804, p2),
      s = er(12081736, p2),
      o = [
        Tn(
          ut(
            Dt(
              C1(s0(10, 7), s0(6, 4), (r, c, i) => {
                const l = 1 + 0.15 * Math.sin(r * 11 + i * 7) * Math.sin(i * 9 - r * 4);
                return [r * 0.085 * l, Math.max(c, -0.3) * 0.028 * l, i * 0.075 * l];
              }),
              [0.075 * t, 0.112 * t, -0.005 * t],
              [0, 0, -0.35],
            ),
          ),
          () => s,
        ),
      ],
      a = [
        [[0.05, 0.12, 0.03], [0.15, 1, 0.25], 0.07, 0.024],
        [[0.1, 0.105, -0.04], [0.45, 1, -0.2], 0.06, 0.021],
        [[0.11, 0.095, 0.05], [0.6, 0.9, 0.35], 0.045, 0.018],
      ];
    for (const [r, c, i, l] of a.slice(0, e ? 3 : 2)) {
      const u = c0(...r).multiplyScalar(t),
        f = c0(...c).normalize(),
        h = [
          u.clone().addScaledVector(f, -0.01),
          u
            .clone()
            .addScaledVector(f, i * 0.5 * t)
            .add(c0(0.006, 0, 0)),
          u.clone().addScaledVector(f, i * t),
        ];
      o.push(
        ut(
          ve(
            h,
            (d) => l * t * (1 - 0.3 * d),
            (d) => l * t * (1 - 0.3 * d),
            2,
            e ? 5 : 4,
            {
              up: c0(0, 0, 1),
              tip: l * t * 0.6,
              root: 0.004,
              col: (d) => [Ct(s[0], n[0], d), Ct(s[1], n[1], d), Ct(s[2], n[2], d)],
            },
          ),
        ),
      );
    }
    return Xo(o);
  });
}
function t4(t) {
  return _0('gauntlet|' + t, () => {
    const e = er(J2, Q2),
      s = wo(
        Sc(
          [
            [0.05, 0.02],
            [0.064, -0.015],
            [0.07, -0.055],
            [0.069, -0.095],
            [0.062, -0.13],
            [0.052, -0.148],
            [0.046, -0.15],
          ].map(([a, r]) => [a * t, r]),
          s0(12, 7),
          (a, r, c) => {
            const i = Math.atan2(a, c),
              l = 1 + 0.1 * Math.sin(i * 3 + r * 40);
            return [a * l, r, c * l];
          },
          !0,
        ),
        () => [1, 1, 1],
      ),
      o = [];
    for (let a = 0, r = s0(3, 2); a < r; a++) {
      const c = (a / r) * qt + 0.5,
        i = -0.14 + a * 0.03,
        l = 0.062 * t,
        u = (h, d) => c0(Math.sin(c) * h, d, Math.cos(c) * h),
        f = [
          u(l * 0.75, i - 0.01),
          u(l + 0.035, i + 0.03),
          u(l + 0.08, i + 0.08),
          u(l + 0.095, i + 0.14),
          u(l + 0.07, i + 0.18),
          u(l + 0.035, i + 0.175),
          u(l + 0.03, i + 0.14),
        ];
      o.push(
        ve(
          f,
          (h) => 0.042 * (1 - 0.75 * h) * t,
          (h) => 0.024 * (1 - 0.55 * h) * t,
          s0(7, 5),
          4,
          {
            up: c0(Math.cos(c), 0, -Math.sin(c)),
            tip: 0.008,
            col: (h) => {
              const d = B0(0.5, 0.78, h);
              return [Ct(1, e[0], d), Ct(1, e[1], d), Ct(1, e[2], d)];
            },
          },
        ),
      );
    }
    return Ie([ut(s), ...o.map(ut)]);
  });
}
const Ee = { y: 0.7, hw: 0.8, hh: 0.54, depth: 0.34 };
let _e = -0.36;
const hh = (t) => 0.7 + 0.32 * fe(t, 0.3, 0.75);
function nr(t, e = 0) {
  const n = Math.sin(t),
    s = Math.cos(t),
    o = Ee.hw * hh(s) * 1.07,
    a = Ee.hh * 1.07;
  return c0(n * (o + e), Ee.y + s * (a + e), _e - 0.02);
}
function cc(t, e, n) {
  const s = n < 0,
    o = 1 - Math.abs(n),
    a =
      1 +
      0.14 * fe(t, 0, 0.26) * B0(-0.9, 0.3, e) +
      0.12 * (fe(t, 0.52, 0.22) + fe(t, -0.52, 0.22)) * fe(e, 0.3, 0.38),
    r = 1 + 0.07 * Math.pow(o, 6),
    c = t * Ee.hw * hh(e) * r,
    i = Ee.y + e * Ee.hh * r,
    l = s ? _e - 0.02 - Math.pow(-n, 0.75) * Ee.depth * a * (1 - 0.2 * e * e) : _e + 0.02 + n * 0.05;
  return [c, i, l];
}
const fh = (t, e, n = 0) => {
    const s = -Math.sqrt(Math.max(1e-4, 1 - t * t - e * e)),
      o = c0(...cc(t, e, s)),
      a = 0.02,
      r = c0(...cc(t + a, e, -Math.sqrt(Math.max(1e-4, 1 - (t + a) ** 2 - e * e)))).sub(o),
      c = c0(...cc(t, e + a, -Math.sqrt(Math.max(1e-4, 1 - t * t - (e + a) ** 2)))).sub(o),
      i = new _().crossVectors(r, c).normalize();
    return (i.z > 0 && i.negate(), { p: o.addScaledVector(i, n), n: i });
  },
  _l = (() => {
    const t = rh(5),
      e = [];
    for (let n = 0; n < 22; n++) {
      const s = (t() - 0.5) * 1.5,
        o = (t() - 0.45) * 1.5;
      s * s + o * o < 0.62 && e.push([s, o, 0.5 + t()]);
    }
    return e;
  })();
function e4() {
  return _0('shell', () => {
    const t = C1(s0(24, 12), s0(14, 8), cc, !0);
    return Tn(t, (e, n, s) => {
      const o = $1((_e - 0.02 - s) / Ee.depth, 0, 1),
        a = (n - Ee.y) / Ee.hh,
        r = e / Ee.hw;
      let c = Vt(I0.cream, I0.shell, B0(0.04, 0.2, o));
      c = Vt(c, I0.shellD, B0(0.45, 1, o) * 0.6);
      const i =
        B0(0.66, 0.74, Math.sin(e * 6.5 + 1.1) * Math.sin(n * 5.2 - e * 2.7 + 0.4) + 0.22) * B0(0.25, 0.5, o);
      c = Vt(c, I0.amber, 0.7 * i);
      const l =
        B0(0.72, 0.8, Math.sin(e * 9 + n * 6) * Math.sin(n * 7 - e * 4 + 1.3) + 0.3) * B0(0.3, 0.55, o);
      c = Vt(c, I0.lichen, 0.85 * l);
      const u =
        Math.max(
          fe(Math.hypot(r * 0.8, a - 0.95) - 0.8, 0, 0.045),
          fe(Math.abs(r) - 0.3, 0, 0.035) * B0(0.3, -0.3, a) * B0(-0.85, -0.5, a),
        ) * B0(0.3, 0.5, o);
      return ((c = Vt(c, I0.dark, 0.55 * u)), s > _e && (c = Vt(I0.dark, I0.shell, 0.5)), c);
    });
  });
}
function n4() {
  return _0('shellSpines', () =>
    Xo(
      _l.slice(0, s0(_l.length, 8)).map(([t, e, n]) => {
        const { p: s, n: o } = fh(t, e, -0.01),
          a = 0.045 + 0.04 * n;
        return Tn(
          ut(
            j1(
              s.toArray(),
              o
                .clone()
                .add(c0(0, 0.35, 0))
                .normalize()
                .toArray(),
              a,
              0.026 + 0.01 * n,
              5,
            ),
          ),
          (r, c, i) => Vt(I0.shellD, I0.cream, B0(0.3, 0.9, c0(r, c, i).sub(s).length() / a)),
        );
      }),
    ),
  );
}
function o4() {
  return _0('rimSpines', () => {
    const t = [],
      e = s0(6, 3),
      n = s0(40, 20),
      s = [];
    for (let o = 0; o <= n; o++) s.push(nr((o / n) * qt, 0.025));
    t.push(
      Tn(
        ut(
          ve(
            s,
            () => 0.04,
            () => 0.03,
            n,
            4,
            { centre: c0(0, Ee.y, _e) },
          ),
        ),
        () => I0.cream,
      ),
    );
    for (const o of [-1, 1])
      for (let a = 0; a <= e; a++) {
        const r = o * (0.28 + (a / e) * 1.3),
          c = a === e,
          i = nr(r, -0.02),
          l = c0(Math.sin(r) * 1, Math.cos(r) * 0.9 + 0.25, -0.15).normalize(),
          u = c ? 0.2 : 0.075 + 0.03 * Math.sin(a * 1.7);
        t.push(
          Tn(ut(j1(i.toArray(), l.toArray(), u, c ? 0.05 : 0.034, s0(6, 4))), (f, h, d) => {
            const p = B0(0, u, c0(f, h, d).sub(i).dot(l));
            return Vt(I0.shell, I0.cream, B0(0.2, 0.7, p));
          }),
        );
      }
    return Xo(t);
  });
}
function s4() {
  return _0('legs', () => {
    const t = [];
    for (const e of [-1, 1])
      for (let n = 0; n < s0(3, 2); n++) {
        const s = e * (1.75 + n * 0.36),
          o = nr(s, -0.08),
          a = c0(o.x + e * 0.24, o.y + 0.14 - n * 0.03, _e - 0.04),
          r = c0(e * (0.45 + 0.02 * n), o.y - 0.06 - n * 0.02, _e + 0.3 - n * 0.06),
          c = [
            c0(o.x, o.y, _e - 0.1),
            c0(Ct(o.x, a.x, 0.55), Ct(o.y, a.y, 0.75), _e - 0.08),
            a,
            c0(Ct(a.x, r.x, 0.45), Ct(a.y, r.y, 0.4) + 0.03, Ct(a.z, r.z, 0.5)),
            r,
          ];
        t.push(
          ve(
            c,
            (i) => 0.042 * (1 - 0.7 * Math.pow(i, 1.6)) + 0.008 * fe(i, 0.45, 0.08),
            (i) => 0.036 * (1 - 0.7 * Math.pow(i, 1.6)),
            s0(7, 5),
            4,
            {
              up: c0(0, 1, 0),
              tip: 0.03,
              col: (i, l) => {
                const u = Math.sin(l);
                return i > 0.84
                  ? I0.dark
                  : Vt(
                      Vt(Vt(I0.shell, I0.shellD, 0.5 * B0(-0.3, -0.9, u)), I0.lichen, 0.3 * B0(0.4, 1, u)),
                      I0.amber,
                      0.7 * fe(i, 0.5, 0.06),
                    );
              },
            },
          ),
        );
      }
    return Xo(t.map(ut));
  });
}
const dh = (t) => c0(t * 0.07, 0.2, 0.47);
function a4(t) {
  return _0('clawArm' + t, () => {
    const e = [c0(0, -0.04, -0.04), c0(t * 0.04, 0.15, 0.06), c0(t * 0.065, 0.23, 0.26), dh(t)],
      n = ve(
        e,
        (o) => 0.06 + 0.012 * fe(o, 0.45, 0.2) - 0.012 * o,
        (o) => 0.066 + 0.012 * fe(o, 0.45, 0.2),
        s0(8, 6),
        s0(6, 5),
        {
          up: c0(0, 1, 0.2),
          tip: 0.02,
          col: (o, a) => {
            const r = Math.sin(a);
            return Vt(
              Vt(Vt(I0.shell, I0.cream, B0(-0.55, -0.9, r)), I0.shellD, 0.35 * B0(0.5, 1, r)),
              I0.amber,
              0.75 * Math.max(fe(o, 0.03, 0.05), fe(o, 0.97, 0.05)),
            );
          },
        },
      ),
      s = [ut(n)];
    if (I.LV === 2)
      for (const o of [0.32, 0.5, 0.68]) {
        const a = new le(e, !1, 'centripetal'),
          r = a.getPointAt(o);
        s.push(Tn(ut(j1([r.x, r.y + 0.05, r.z], [t * 0.2, 1, -0.2], 0.06, 0.022, 5)), () => I0.cream));
      }
    return Xo(s);
  });
}
function r4() {
  return _0('chela', () => {
    const t = C1(
        s0(12, 8),
        s0(9, 6),
        (o, a, r) => {
          const c = B0(-0.6, 1, r),
            i = o * 0.085 * (1 - 0.25 * c),
            l = a * 0.115 * (1 - 0.2 * c) + 0.01 * Math.max(0, a) * fe(r, -0.2, 0.4),
            u = r * 0.17 + 0.13;
          return [i, l, u];
        },
        !0,
      ),
      e = Tn(t, (o, a, r) =>
        Vt(
          Vt(Vt(I0.shell, I0.cream, B0(-0.07, -0.105, a)), I0.shellD, 0.4 * B0(0.05, 0.11, a)),
          I0.amber,
          0.6 * B0(0.05, -0.02, r),
        ),
      ),
      n = ve(
        [c0(0, -0.05, 0.24), c0(0, -0.05, 0.34), c0(0, -0.03, 0.44), c0(0, 0.01, 0.53)],
        (o) => 0.05 * (1 - 0.75 * o),
        (o) => 0.06 * (1 - 0.72 * o),
        s0(10, 5),
        s0(7, 4),
        {
          up: c0(0, 1, 0),
          tip: 0.015,
          col: (o, a) => (o > 0.72 ? I0.dark : Vt(I0.shell, I0.cream, B0(0.3, 0.9, Math.sin(a)) * 0.7)),
        },
      ),
      s = [ut(e), ut(n)];
    if (I.LV === 2) {
      for (let o = 0; o < 4; o++) {
        const a = 0.3 + o * 0.05;
        s.push(Tn(ut(j1([0, -0.025 + o * 0.006, a], [0, 1, 0.2], 0.03, 0.012, 4)), () => I0.cream));
      }
      for (let o = 0; o < 4; o++) {
        const a = 0.03 + o * 0.065;
        s.push(
          Tn(
            ut(j1([0.02 * (o % 2 ? 1 : -1), 0.105 - 0.01 * o, a], [0, 1, 0.3], 0.035, 0.018, 5)),
            () => I0.lichen,
          ),
        );
      }
    }
    return Xo(s);
  });
}
function c4() {
  return _0('dactyl', () => {
    const t = ve(
        [c0(0, 0, -0.02), c0(0, 0.01, 0.1), c0(0, -0.01, 0.2), c0(0, -0.05, 0.28)],
        (n) => 0.048 * (1 - 0.75 * n),
        (n) => 0.056 * (1 - 0.7 * n),
        s0(10, 5),
        s0(7, 4),
        {
          up: c0(0, 1, 0),
          tip: 0.015,
          col: (n, s) =>
            n > 0.7
              ? I0.dark
              : Vt(
                  Vt(
                    Vt(I0.shell, I0.cream, B0(-0.3, -0.9, Math.sin(s)) * 0.7),
                    I0.shellD,
                    0.35 * B0(0.4, 1, Math.sin(s)),
                  ),
                  I0.amber,
                  0.7 * fe(n, 0, 0.08),
                ),
        },
      ),
      e = [ut(t)];
    if (I.LV === 2)
      for (let n = 0; n < 3; n++)
        e.push(Tn(ut(j1([0, -0.02, 0.06 + n * 0.055], [0, -1, 0.15], 0.028, 0.011, 4)), () => I0.cream));
    return Xo(e);
  });
}
function i4() {
  return _0('stalks', () =>
    Xo(
      [-1, 1].map((t) =>
        ut(
          ve(
            [c0(0, 0, 0), c0(t * 0.04, 0.08, 0.01), c0(t * 0.07, 0.15, 0.03)],
            (e) => 0.03 * (1 - 0.3 * e),
            (e) => 0.03 * (1 - 0.3 * e),
            s0(6, 4),
            s0(6, 4),
            { up: c0(0, 0, 1), tip: 0.03, col: () => Vt(I0.shell, I0.amber, 0.5) },
          ),
        ),
      ),
    ),
  );
}
const As = -0.13,
  Ho = 0.42,
  X1 = 0.6,
  ph = 0.2,
  Mh = (t, e, n) =>
    ph *
    (1 +
      0.13 * Math.sin(t * 2.6 + 1.1) * Math.sin(e * 3.1 + n * 1.7) +
      0.08 * Math.sin(n * 4.3 - t * 2.2 + 0.4) +
      0.06 * Math.cos(e * 5.1 + t * 3.3));
function l4() {
  return _0('rock', () => {
    let t = new ef(1, s0(12, 8), s0(8, 6));
    (t.deleteAttribute('uv'), t.deleteAttribute('normal'));
    const e = t.attributes.position;
    for (let n = 0; n < e.count; n++) {
      const s = e.getX(n),
        o = e.getY(n),
        a = e.getZ(n),
        r = Mh(s, o, a);
      e.setXYZ(n, s * r, o * r * 0.92 + X1, a * r);
    }
    return (
      (t = t.toNonIndexed()),
      t.computeVertexNormals(),
      Tn(t, (n, s, o) => {
        const a = 0.5 + 0.5 * Math.sin(n * 31 + s * 17) * Math.sin(o * 23 - s * 13);
        return Vt(Vt(I0.stoneD, I0.stone, 0.4 + 0.6 * B0(X1 - 0.15, X1 + 0.15, s)), I0.stoneL, 0.25 * a);
      })
    );
  });
}
const $c = (t, e, n, s = 0.006) => {
  const o = c0(t, e / 0.92, n).normalize(),
    a = Mh(o.x, o.y, o.z);
  return c0(o.x * (a + s), o.y * (a + s) * 0.92 + X1, o.z * (a + s));
};
function u4() {
  return _0('straps', () => {
    const t = [],
      e = s0(18, 10);
    for (const n of I.LV === 2 ? [0.6, -0.6] : [0.6]) {
      const s = [];
      for (let o = 0; o <= e; o++) {
        const a = (o / e) * qt,
          r = c0(Math.cos(a) * Math.cos(n), Math.sin(a), Math.cos(a) * Math.sin(n));
        s.push($c(r.x, r.y, r.z, 0.012));
      }
      t.push(
        ut(
          ve(
            s,
            () => 0.026,
            () => 0.012,
            e,
            3,
            { centre: c0(0, X1, 0) },
          ),
        ),
      );
    }
    if (
      (t.push(
        ut(
          hs(
            [
              [0.03, Ho - 0.06],
              [0.044, Ho - 0.04],
              [0.05, Ho],
              [0.062, Ho + 0.04],
              [0.05, Ho + 0.07],
              [0.03, Ho + 0.08],
            ],
            s0(12, 8),
            0,
            qt,
            !0,
          ),
        ),
      ),
      I.LV === 2)
    )
      for (const n of [
        [0, 1, 0],
        [0, -1, 0],
      ])
        t.push(ut(Dt(Ts(0.034, 6, 4), $c(n[0], n[1], n[2], 0.02).toArray())));
    return Xo(t);
  });
}
function h4() {
  return _0('cracks', () => {
    const t = [],
      e = (n, s) => {
        for (let o = 0; o < n.length - 1; o++)
          t.push(ut(ah($c(...n[o], 0.004).toArray(), $c(...n[o + 1], 0.004).toArray(), s, 4)));
      };
    return (
      e(
        [
          [1, 0.15, 0.5],
          [0.9, -0.1, 0.8],
          [0.6, 0.2, 1],
          [0.2, -0.05, 1],
          [-0.2, 0.25, 1],
          [-0.5, 0.05, 0.9],
        ],
        0.011,
      ),
      e(
        [
          [0.6, 0.2, 1],
          [0.55, 0.55, 0.8],
          [0.3, 0.75, 0.6],
        ],
        0.009,
      ),
      e(
        [
          [-1, 0.1, -0.3],
          [-0.8, -0.2, -0.7],
          [-0.4, 0.1, -1],
          [0.1, -0.15, -1],
          [0.5, 0.15, -0.9],
        ],
        0.011,
      ),
      I.LV === 2 &&
        e(
          [
            [-0.2, 0.25, 1],
            [-0.3, -0.35, 0.9],
            [-0.1, -0.7, 0.6],
          ],
          0.009,
        ),
      Ie(t)
    );
  });
}
function f4() {
  return _0('haft', () =>
    hs(
      [
        [0, As - 0.02],
        [0.036, As],
        [0.04, -0.1],
        [0.038, 0.3],
        [0.034, Ho],
        [0, Ho + 0.01],
      ],
      s0(10, 6),
      0,
      qt,
      !0,
    ),
  );
}
function d4() {
  return _0('haftGold', () => {
    const t = (n, s) =>
        hs(
          [
            [s - 0.004, n - 0.022],
            [s + 0.004, n - 0.016],
            [s + 0.009, n],
            [s + 0.004, n + 0.016],
            [s - 0.004, n + 0.022],
          ],
          s0(10, 6),
          0,
          qt,
          !0,
        ),
      e = [t(0.16, 0.038), t(0.32, 0.036)];
    return (
      e.push(
        hs(
          [
            [0, As - 0.12],
            [0.03, As - 0.11],
            [0.05, As - 0.07],
            [0.048, As - 0.02],
            [0.038, As + 0.01],
          ],
          s0(10, 6),
          0,
          qt,
          !0,
        ),
      ),
      Ie(e.map(ut))
    );
  });
}
function p4() {
  return _0('grip', () => {
    const t = s0(14, 8),
      e = [];
    for (let n = 0; n <= t * 2; n++) {
      const s = n / (t * 2),
        o = s * qt * 4;
      e.push(c0(Math.cos(o) * 0.043, -0.09 + s * 0.18, Math.sin(o) * 0.043));
    }
    return ve(
      e,
      () => 0.012,
      () => 0.008,
      t * 2,
      4,
      { centre: c0(0, 0, 0) },
    );
  });
}
const M4 = gn({
    SLX: -0.25,
    SLZ: 0.62,
    ELX: -0.5,
    WL: 2.5,
    SRX: -0.18,
    SRZ: 0.5,
    ERX: -0.55,
    WR: 0.15,
    BX: 0.03,
    BY: -0.03,
    HX: 0.04,
    LRZ: 0.22,
    LLZ: 0.22,
    KR: 0.14,
    KL: 0.14,
    LRX: -0.04,
    LLX: 0.04,
  }),
  m4 = {
    atk: [
      gn({
        SLX: -2.85,
        SLZ: 0.5,
        ELX: -1.2,
        WL: 0.5,
        TY: 0.5,
        HY: -0.3,
        BX: -0.14,
        SRX: -1,
        SRZ: 0.35,
        ERX: -0.6,
        LLX: 0.25,
        LRX: -0.3,
        KR: 0.25,
      }),
      gn({
        SLX: -1.2,
        SLZ: 0.08,
        ELX: -0.1,
        WL: 1.45,
        TY: -0.4,
        HY: 0.3,
        BX: 0.38,
        BF: 0.2,
        BY: -0.12,
        SRX: 0.2,
        SRZ: 0.55,
        ERX: -0.8,
        LLX: -0.6,
        KL: 0.65,
        LRX: 0.45,
        KR: 0.3,
      }),
    ],
    atk2: [
      gn({
        SRX: -0.5,
        SRZ: 0.9,
        ERX: -1.7,
        WR: 0.2,
        TY: -0.55,
        HY: 0.3,
        BX: -0.05,
        SLX: -0.5,
        SLZ: 0.4,
        ELX: -0.9,
        WL: 0.1,
      }),
      gn({
        SRX: -1.6,
        SRZ: 0.05,
        ERX: -0.12,
        WR: 0,
        TY: 0.55,
        HY: -0.3,
        BX: 0.25,
        BF: 0.18,
        BY: -0.08,
        SLX: -0.35,
        SLZ: 0.45,
        ELX: -0.9,
        LRX: -0.5,
        KR: 0.55,
        LLX: 0.35,
      }),
    ],
    cast: gn({
      SLX: -1.4,
      SLZ: 0.3,
      ELX: -0.3,
      WL: 1.3,
      SRX: -1.5,
      SRZ: -0.1,
      ERX: -0.2,
      WR: 0,
      HX: -0.05,
      BX: 0.08,
    }),
    castUp: [
      gn({
        SLX: -3.05,
        SLZ: 0.1,
        ELX: -0.08,
        WL: 0,
        SRX: -2.6,
        SRZ: 0.4,
        ERX: -0.5,
        HX: -0.4,
        BX: -0.14,
        TX: -0.06,
      }),
      gn({
        SLX: -1.15,
        SLZ: 0.05,
        ELX: -0.05,
        WL: 1.55,
        SRX: -0.9,
        SRZ: 0.5,
        ERX: -0.6,
        BX: 0.42,
        BY: -0.16,
        TX: 0.12,
        HX: -0.05,
        LRX: -0.45,
        LLX: -0.45,
        KR: 0.7,
        KL: 0.7,
        LRZ: 0.3,
        LLZ: 0.3,
      }),
    ],
    spin: gn({ SLX: -0.15, SLZ: 1.45, ELX: -0.05, WL: 1.57, SRX: 0, SRZ: 1.1, ERX: -0.4, BX: 0.06 }),
    dash: gn({
      BX: 0.45,
      BY: -0.02,
      BF: 0.2,
      HX: -0.35,
      SLX: -1.3,
      SLZ: 0.1,
      ELX: -0.2,
      WL: 1.4,
      SRX: 0.7,
      SRZ: 0.3,
      ERX: -0.4,
      LRX: 0.1,
      LLX: 0.25,
      KR: 0.1,
      KL: 0.15,
    }),
    hit: bd,
  };
function b4(t) {
  const e = I.LV,
    n = e === 2,
    s = 2.05,
    o = 1.5,
    a = 0.56;
  ((Lc = o), (_e = -lh(0.3) * o * Ks - 0.005));
  const r = ud({
      scale: s,
      tw: o,
      top: Go,
      legs: { thigh: ui, shin: ui, foot: Rd, sole: 3813926, thick: 1.4 },
      arms: {
        upper: Go,
        shoulder: Go,
        forearm: io,
        hand: pa,
        thick: 1.5,
        wide: !0,
        sleeveGeo: Id,
        lining: io,
        hem: l1,
      },
      face: { none: !0, skin: pa },
      headGeo: () =>
        _0('headG', () =>
          C1(s0(20, 12), s0(13, 9), (T, v, U) => ch(new _(T * S1, v * ts, U * L1)).toArray()),
        ),
    }),
    { M: c, torso: i, head: l, rig: u } = r,
    f = c.t(16777215),
    h = c.t(da),
    d = c.t(pa),
    p = c.t(Gl),
    M = ii(...Ad),
    b = 1.5;
  ((i.children[0].geometry = Hd(o)),
    ms(i.children[0], 'brocade', [1.4, 1.6], 0.3),
    (r.shR.position.x *= 1.1),
    (r.shL.position.x *= 1.1));
  for (const T of [r.hipR, r.hipL]) {
    for (const v of T.children.slice()) v.isMesh && T.remove(v);
    T.scale.y = a / 0.4;
  }
  u.position.y = a;
  for (const T of [r.kneeR, r.kneeL])
    for (const v of T.children.slice())
      if (v.isMesh)
        if ((r.shoes || []).includes(v))
          for (const U of v.children.slice()) U.userData.isOutline && v.remove(U);
        else v.material && v.material.color && v.material.color.getHex() === ui && T.remove(v);
  (i.add(
    tt(
      li(
        R0(
          _0('neck', () =>
            Sc(
              [
                [0.105, 0.38],
                [0.1, 0.44],
                [0.092, 0.5],
                [0.086, 0.56],
                [0, 0.6],
              ],
              s0(12, 7),
              (T, v, U) => [T, v, U * 0.9 - 0.006],
            ),
          ),
          d,
          { outline: !1 },
        ),
        r.neck,
        (T, v) => B0(0.43, 0.53, v),
      ),
      0.35,
    ),
  ),
    (l.position.y = 0.35));
  for (let T = 0; T < 3; T++) {
    const v = r.sleeves[T];
    (T === 0 && ms(v, 'brocade', [1.4, 1.6], 0.3),
      T === 1 && ms(v, 'silk', 1.2, 0.35),
      T === 2 && we(tt(v, 0.6), 'border', [6, 1], 0.9, da));
  }
  for (const T of [r.shL, r.elL]) for (const v of T.children.slice()) v.isMesh && T.remove(v);
  (r.shL.add(
    tt(
      li(
        R0(
          _0('upperL', () => Ie([Dt(Ts(0.085 * b, 12, 8), [0, 0, 0], null, [0.94, 0.92, 1]), gd(b)])),
          c.t(pa),
        ),
        r.elL,
        (T, v) => B0(-0.115, -0.225, v),
      ),
      0.35,
    ),
  ),
    r.elL.add(
      tt(
        li(R0(xd(b), c.t(pa)), r.shL, (T, v) => B0(-0.055, 0.055, v)),
        0.35,
      ),
    ),
    r.elL.add(tt(R0(t4(b), c.t(Q2), { outline: Pt }), 1)),
    r.shL.add(
      ms(
        R0(
          _0('rag', () => {
            const T = Sc(
              [
                [0.105, 0.02],
                [0.112, -0.03],
                [0.108, -0.075],
              ].map(([v, U]) => [v * b, U]),
              s0(12, 7),
              (v, U, y) => {
                const X = Math.atan2(v, y);
                return [v, U - (U < -0.05 ? 0.035 * Math.abs(Math.sin(X * 3.5)) : 0), y];
              },
              !0,
            );
            return wo(T, () => er(2503738, Go));
          }),
          c.t(Go, { side: $e }),
          { outline: Pt },
        ),
        'brocade',
        2,
        0.3,
      ),
    ),
    r.shL.add(tt(R0(Jd(b), c.t($d), { outline: Pt }), 0.3)),
    i.add(bs(tt(R0(Qd(b), c.t(p2), { outline: Pt, pos: r.shL.position.toArray() }), 0.35), 0.8)),
    n &&
      r.shL.add(
        tt(
          R0(
            Hl('sh', [
              [[0.05, 0.12, 0.08], [0.3, 1, 0.5], 1.3],
              [[0.13, 0.08, 0.04], [1, 0.8, 0.2], 1.1],
              [[0.12, 0.05, -0.09], [0.8, 0.6, -0.6], 1.2],
              [[0.02, 0.13, -0.08], [0, 1, -0.5], 1],
              [[0.14, -0.06, 0.04], [1, 0, 0.3], 1],
              [[0.12, -0.12, -0.05], [1, -0.1, -0.4], 0.9],
            ]),
            c.t(Zl),
            { outline: !1 },
          ),
          0.3,
        ),
      ));
  const x = [
      [0.95, 0.468],
      [0.35, 0.41],
      [-0.15, 0.33],
      [-0.55, 0.24],
      [-0.85, 0.15],
    ],
    S = [
      [-0.95, 0.468],
      [-0.42, 0.405],
      [-0.14, 0.35],
    ],
    k = (T, v) => T.map(([U, y], X) => [U, Math.min(0.468, y + v * (X ? 1 : 0))]);
  i.add(
    we(
      R0(
        wo(
          Md('dhbMInner' + e, o, [k([...x.slice(0, 2), [0, 0.355]], 0.05), k(S, 0.05)], 0.12, 0.008).clone(),
          R1(io),
        ),
        c.t(io),
        { outline: !1 },
      ),
      'silk',
      [1.2, 0.15],
      0.35,
    ),
  );
  const A = wo(pd('dhbMCollar' + e, o, [x, S], 0.135, 0.018).clone(), R1(El));
  let g = 0;
  {
    const T = A.attributes.uv;
    for (let v = 0; v < T.count; v++) g = Math.max(g, T.getX(v));
  }
  (i.add(we(tt(R0(A, c.t(El), { outline: !1 }), 0.5), 'border', [2.2 / g, 1], 0.75, vl)),
    i.add(
      we(
        R0(
          _0('neckRing', () =>
            wo(md(0.165, 0.034, 6, s0(22, 12), 8).clone(), (T, v, U) => R1(io)(T, 0.45, -v)),
          ),
          c.t(io),
          { pos: [0, 0.452, 0], rot: [Ut / 2 + 0.25, 0, 0], scale: [o * 0.95, 0.92, 1] },
        ),
        'border',
        [3, 0.4],
        0.7,
        vl,
      ),
    ),
    i.add(we(tt(R0(Pd(o), c.t(l1), { outline: Pt }), 0.5), 'border', [12, 1], 0.8, da)));
  const m = (0.268 / Math.cos(Ut / s0(24, 12)) + 0.012) * o * Ks + 0.012;
  (i.add(
    tt(
      R0(
        _0('plaque', () => {
          const T = new ye(0.085, 0.085, 0.02, s0(18, 10));
          return (T.rotateX(Ut / 2), T);
        }),
        h,
        { outline: Pt, pos: [0, 0.055, m] },
      ),
      1,
    ),
  ),
    i.add(
      R0(
        _0('gen', () =>
          Ie(
            [
              Dt(fa(0.1, 0.017, 0.01), [0, 0.032, 0]),
              Dt(fa(0.04, 0.017, 0.01), [-0.03, 0, 0]),
              Dt(fa(0.04, 0.017, 0.01), [0.03, 0, 0]),
              Dt(fa(0.04, 0.017, 0.01), [-0.03, -0.032, 0]),
              Dt(fa(0.04, 0.017, 0.01), [0.03, -0.032, 0]),
            ].map(ut),
          ),
        ),
        t1(2759696),
        { outline: !1, pos: [0, 0.055, m + 0.012] },
      ),
    ));
  const $ = [];
  for (const [T, v] of [
    [-0.1, 0],
    [-0.02, 1],
  ])
    $.push(
      zl(i, [T, 0, m - 0.01], n ? 2 : 1, [0.2], (U, y) => {
        U.add(
          we(
            bs(
              tt(
                R0(
                  zd('sashEnd' + y + v, {
                    w: (X) => (y ? 0.085 * (1 - 0.35 * B0(0.6, 1, X)) : 0.08 + 0.008 * X),
                    len: y ? 0.22 : 0.21,
                    th: 0.014,
                    curl: () => 0.012,
                    nv: s0(3, 2),
                    ns: s0(8, 5),
                  }),
                  c.t(l1),
                  { outline: Pt },
                ),
                0.45,
              ),
              0.7,
            ),
            'border',
            [2, 1],
            0.6,
            da,
          ),
        );
      }),
    );
  const G = new C();
  (u.add(G),
    (r.skirt = G),
    G.add(ms(R0(hi('main', Go), c.t(Go, { side: $e }), { outline: co }), 'brocade', [1.4, 1.6], 0.3)),
    G.add(we(tt(R0(hi('band', l1), c.t(l1), { outline: co }), 0.55), 'border', [9, 1], 0.9, da)),
    G.add(we(tt(R0(hi('och', io), c.t(io), { outline: !1 }), 0.5), 'silk', [8, 0.4], 0.35)));
  for (const T of r.shoes || []) we(T, 'leather', [2, 1], 0.5);
  u.add(tt(R0(_d(), c.t(J2), { outline: !1 }), 0.7));
  const N = [];
  for (const T of [-1, 1]) {
    const v = new C();
    nh(v, T * 0.15, -0.035, T > 0 ? 0.036 : -0.002, T * 0.05);
    const U = Ts(1, 10, 6);
    (v.add(R0(U, t1(924188), { outline: !1, scale: [0.068, 0.034, 0.02] })),
      v.add(R0(U, M, { outline: !1, pos: [0, -0.002, 0.008], scale: [0.052, 0.024, 0.016] })),
      v.add(
        R0(U, t1(666150), { outline: !1, pos: [-T * 0.003, -0.002, 0.018], scale: [0.012, 0.019, 0.008] }),
      ),
      l.add(v),
      N.push(v));
  }
  ((r.eyes = N),
    l.add(
      R0(
        ma(
          'browR',
          [
            {
              p: [
                [-0.045, 0.035],
                [-0.14, 0.05],
                [-0.26, 0.05],
              ],
              w: [0.05, 0.034],
            },
          ],
          0.008,
        ),
        c.t(Gl),
        { outline: !1 },
      ),
    ),
    l.add(
      R0(
        ma(
          'lidR',
          [
            {
              p: [
                [-0.09, -0.016],
                [-0.15, -0.012],
                [-0.215, -0.022],
              ],
              w: [0.012, 0.014],
            },
          ],
          0.006,
        ),
        t1(1054748),
        { outline: !1 },
      ),
    ),
    n &&
      l.add(
        R0(
          ma(
            'sockR',
            [
              {
                p: [
                  [-0.1, -0.072],
                  [-0.16, -0.08],
                  [-0.215, -0.07],
                ],
                w: [0.01, 0.007],
              },
            ],
            0.004,
          ),
          c.t(Vl),
          { outline: !1 },
        ),
      ),
    l.add(
      tt(
        R0(
          _0('nose', () => {
            const T = C1(s0(10, 6), s0(8, 5), (v, U, y) => {
              const X = B0(-0.2, -1, U);
              return [v * 0.034 * (0.65 + 0.6 * X), U * 0.048, y * 0.022 + 0.014 * X];
            });
            return Dt(T, wd(0, -0.1, -0.008), [-0.15, 0, 0]);
          }),
          d,
          { outline: !1 },
        ),
        0.35,
      ),
    ),
    l.add(
      R0(
        ma(
          'mouth',
          [
            {
              p: [
                [-0.075, -0.2],
                [-0.03, -0.192],
                [0.03, -0.192],
                [0.075, -0.2],
              ],
              w: [0.012, 0.012],
            },
          ],
          0.006,
        ),
        t1(Xd),
        { outline: !1 },
      ),
    ),
    n &&
      l.add(
        R0(
          ma(
            'chin',
            [
              {
                p: [
                  [-0.04, -0.262],
                  [0, -0.268],
                  [0.04, -0.262],
                ],
                w: [0.008, 0.008],
              },
            ],
            0.004,
          ),
          c.t(Vl),
          { outline: !1 },
        ),
      ),
    l.add(bs(tt(R0(jd(), c.t(Ld), { outline: Pt }), 0.55), 0.6)),
    l.add(tt(R0(qd(), h, { outline: !1 }), 1)),
    l.add(we(tt(R0(Dd(), p, { outline: co }), 0.6), 'hair', [4, 1.5], 0.6)),
    l.add(we(tt(R0(Kd(), p, { outline: co }), 0.5), 'hair', [3, 3], 0.6)),
    l.add(we(tt(R0(Od(), h, { outline: Pt }), 1), 'engrave', [3, 4], 0.5)),
    l.add(tt(R0(Wd(), c.t(6080410), { outline: Pt }), 0.8)),
    l.add(tt(R0(Fd(), h, { outline: !1 }), 1)));
  const Y = zl(l, [0, 0.4, -0.18], n ? 2 : 1, [0.2], (T, v) => {
      const U = 0.15 - v * 0.03,
        y = v === (n ? 1 : 0),
        X = _0('tail' + v, () =>
          oh(
            [c0(0, 0.03, 0), c0(0, -0.1, -0.02), c0(0, y ? -0.26 : -0.23, -0.005)],
            (L) => U * (1 - (y ? 0.85 : 0.2) * Math.pow(L, 1.4)),
            (L) => 0.07 * (1 - 0.4 * L),
            s0(6, 4),
            s0(5, 4),
            c0(0, -0.1, 0.4),
            sh(U, 0.07),
          ),
        );
      T.add(we(tt(R0(X, p, { outline: Pt }), 0.6), 'hair', [4, 1.5], 0.6));
    }),
    K = i1(new C());
  (K.position.set(0, Ee.y, _e), (K.rotation.x = -0.28), i.add(K));
  const Z = new C();
  if (
    (Z.position.set(0, -0.7, -_e),
    K.add(Z),
    Z.add(ms(bs(tt(R0(e4(), f, { outline: co }), 0.12), 1), 'felt', [2, 2], 0.4)),
    Z.add(bs(tt(R0(o4(), f, { outline: Pt }), 0.5), 0.7)),
    n && Z.add(bs(tt(R0(n4(), f, { outline: Pt }), 0.4), 0.6)),
    Z.add(bs(tt(R0(s4(), f, { outline: Pt }), 0.5), 0.8)),
    n)
  ) {
    const T = [],
      v = rh(9);
    for (let U = 0; U < 8; U++) {
      const y = (v() - 0.5) * 1.3,
        X = (v() - 0.4) * 1.2;
      if (y * y + X * X > 0.8) continue;
      const { p: L, n: w } = fh(y, X, -0.004);
      T.push([L.toArray(), w.toArray(), 1.1 + 0.6 * v()]);
    }
    Z.add(tt(R0(Hl('shell', T), c.t(Zl), { outline: !1 }), 0.3));
  }
  const H = [];
  for (const T of [-1, 1]) {
    const v = i1(new C());
    (v.position.copy(nr(T * 0.42, -0.04)).add(c0(0, 0, 0.02)),
      v.rotation.set(0.13, 0, -T * 0.35),
      Z.add(v),
      H.push(v),
      v.add(tt(R0(Dt(i4(), [0, 0, 0]), f, { outline: Pt }), 0.5)),
      v.add(
        R0(
          _0('crabEyeSock', () =>
            Dt(Ts(1, s0(10, 6), s0(8, 5)), [0.07 * T, 0.165, 0.03], null, [0.048, 0.044, 0.048]),
          ),
          t1(1181702),
          { outline: Pt },
        ),
      ),
      v.add(
        R0(
          _0('crabEye' + T, () =>
            Dt(Ts(1, s0(10, 6), s0(8, 5)), [0.07 * T, 0.172, 0.05], null, [0.034, 0.032, 0.03]),
          ),
          ii(...Td),
          { outline: !1, cast: !1 },
        ),
      ));
  }
  const D = [],
    J = [],
    b0 = [];
  for (const T of [-1, 1]) {
    const v = i1(new C());
    (v.position.copy(nr(T * 0.95, -0.1)),
      (v.rotation.x = 0.28),
      Z.add(v),
      D.push(v),
      v.add(tt(R0(a4(T), f, { outline: co }), 0.5)));
    const U = i1(new C());
    (U.position.copy(dh(T)), v.add(U), J.push(U));
    const y = c0(T * 0.42, 0.5, 1).normalize(),
      X = c0(-T * 0.35, 1, -0.3).normalize(),
      L = new _().crossVectors(X, y).normalize(),
      w = new _().crossVectors(y, L).normalize();
    (U.quaternion.setFromRotationMatrix(new Qa().makeBasis(L, w, y)),
      U.scale.setScalar(1.25),
      U.add(tt(R0(r4(), f, { outline: co }), 0.55)));
    const R = i1(new C());
    (R.position.set(0, 0.06, 0.25), U.add(R), b0.push(R), R.add(tt(R0(c4(), f, { outline: co }), 0.55)));
  }
  const e0 = D.map((T) => T.quaternion.clone()),
    S0 = J.map((T) => T.quaternion.clone()),
    O = new C();
  ((O.rotation.z = -0.4),
    r.handL.add(O),
    (r.weaponL = O),
    O.add(ms(tt(R0(f4(), c.t(kd), { outline: Pt }), 0.5), 'wood', [2, 6], 0.3)),
    O.add(we(tt(R0(d4(), h, { outline: Pt }), 1), 'engrave', [2, 4], 0.5)),
    n && O.add(we(tt(R0(p4(), c.t(io), { outline: !1 }), 0.4), 'leather', [1, 6], 0.4)),
    O.add(tt(R0(l4(), f, { outline: co }), 0.25)),
    O.add(tt(R0(u4(), h, { outline: Pt }), 1)),
    O.add(R0(h4(), ii(...Ed), { outline: !1, cast: !1 })));
  const W = new At();
  ((W.position.y = X1 + ph), O.add(W));
  const B = new At();
  return (
    B.position.set(0, 0.26, 0.32),
    i.add(B),
    Object.assign(r.anchors, { weaponTip: W, chest: B, crab: K }),
    r.sec.push((T) => {
      const v = T.time + T.seed,
        U = vd(T),
        y = T.act ? T.actT / T.actDur : 0,
        X = Bl(T, 'spin', 0.1, 0.9),
        L = T.act === 'castUp' ? Ce(0.05, 0.35, y) * (1 - Ce(0.62, 0.78, y)) : 0,
        w = T.act === 'castUp' ? Ce(0.66, 0.8, y) * (1 - Ce(0.9, 1, y)) : 0,
        R = T.act === 'attack' || T.act === 'attack2' ? Ce(0.32, 0.5, y) * (1 - Ce(0.75, 1, y)) : 0,
        E = T.act === 'attack' || T.act === 'attack2' ? Ce(0, 0.3, y) * (1 - Ce(0.3, 0.45, y)) : 0,
        V = Bl(T, 'cast', 0.15, 0.85);
      for (let z = 0; z < 2; z++) {
        const t0 = z ? 1 : -1,
          j = z * 1.7;
        (D[z].quaternion.copy(e0[z]),
          D[z].rotateX(Math.sin(v * 1.2 + j) * 0.05 - L * 0.75 + w * 0.45 + R * 0.4 - E * 0.25 - V * 0.2),
          D[z].rotateZ(t0 * (Math.sin(v * 0.9 + j) * 0.04 + L * 0.3 - R * 0.1)),
          J[z].quaternion.copy(S0[z]),
          J[z].rotateX(Math.sin(v * 1.5 + j) * 0.06 - L * 0.35 + R * 0.25));
        const y0 = 0.38 + 0.08 * Math.sin(v * 2.1 + j) + 0.4 * L + 0.3 * E + 0.25 * V - 0.42 * R - 0.4 * w;
        ((b0[z].rotation.x = -Math.max(0, y0)),
          H[z].rotation.set(
            0.13 + Math.sin(v * 1.7 + j) * 0.12 - L * 0.2,
            Math.sin(v * 1.1 + j) * 0.15,
            -t0 * (0.35 + 0.05 * Math.sin(v * 2.3 + j)),
          ));
      }
      K.position.y = Ee.y + Math.sin(v * 1.3) * 0.006 + L * 0.03;
      for (let z = 0; z < 2; z++)
        Yl(
          $[z],
          r.spinG,
          0.8,
          0.1 + U * 0.9 + Math.sin(v * 9 + z) * 0.06 * U,
          -0.05 + X * 0.4,
          0.08,
          T,
          z * 1.3,
          0.6 + U,
        );
      Yl(
        Y,
        r.spinG,
        0.8,
        0.15 + U * 0.8 + X * 0.3,
        Math.sin(v * 1.1) * 0.06 + X * 0.3,
        0.06,
        T,
        0.4,
        0.6 + U,
      );
    }),
    hd(r, {
      styleObj: m4,
      radius: 1.25,
      pelvisY: a,
      holdR: !1,
      holdL: !0,
      runHz: 1.05,
      stride: 0.5,
      lean: 0.6,
      bob: 1.1,
      kMul: 0.9,
      deadLift: 0.4,
      rest: M4,
      opts: t,
      key:
        'dhB_mountain' +
        e +
        (globalThis.__CHIBI_ITEMS ? '|t' + (globalThis.__dhbMT = (globalThis.__dhbMT || 0) + 1) : ''),
      runPose: gn({ SLX: -0.9, SLZ: 0.35, ELX: -1, WL: 0.9, SRX: -0.5, SRZ: 0.4, ERX: -1.2 }),
    })
  );
}
function w4(t = {}) {
  return (I.begin(t) === 0 && I.begin({ ...t, detail: 'mid' }), b4(t));
}
const {
    buildBiped: g4,
    finish: x4,
    geo: j0,
    merged: Jt,
    xf: Se,
    part: T0,
    sph: Rs,
    cyl: sg,
    capsule: ag,
    boxG: S4,
    coneAt: L4,
    rodBetween: mh,
    torusRaw: rg,
    gem: $4,
    sg: cg,
    sphPart: fi,
    revolve: Gs,
    K: xn,
    basic: yo,
    basicHDR: Pl,
    J: ic,
    outlineThin: ge,
    outlineMed: ws,
    onSurf: bh,
    hangDown: R4,
    torsoBandGeo: X4,
    torsoStripGeo: k4,
    ringG: y4,
    CI: ig,
    TORSO_SZ: br,
    HEAD_R: tl,
    HIT: A4,
    gl: Lt,
    pt: e1,
    ptRaw: he,
    olk: Il,
    ss: nt,
    lockTube: m2,
    tintBy: Oo,
    tintRatio: wr,
    seamNormals: Rc,
    shapedSphere: q1,
    shapedRevolve: Xc,
    arcG: lg,
    HAIR_UV: wh,
    headPt: Dl,
    blendTo: di,
    upperArmGeo: T4,
    forearmGeo: E4,
    torsoR: ug,
  } = I,
  Wt = Math.PI,
  ae = Wt * 2,
  b2 = 0.92,
  w2 = 0.96,
  k1 = tl,
  es = tl * b2,
  y1 = tl * w2,
  w0 = (t, e, n) => new _(t, e, n),
  f0 = (t, e) => (I.LV === 2 ? t : e),
  Le = () => I.LV === 2,
  lo = 4035158,
  ba = 15787724,
  Tr = 14988101,
  wa = 10779174,
  Er = 2914496,
  gh = 1124915,
  xh = 13955304,
  ga = 11452358,
  v4 = 8886435,
  Kl = 1712691,
  V4 = 1184793,
  Sh = 14835775,
  G4 = 16756874,
  vr = 15459538,
  Z4 = 12365971,
  g2 = 3114708,
  Lh = 14873316,
  pi = 15912524,
  $h = 1523531,
  Ol = 9183794,
  B4 = 14673642,
  z4 = 2047843,
  Mi = 2504010,
  Y4 = 1711396,
  H4 = 2756114,
  N4 = [0.45, 1.9, 1.25],
  _4 = [1.35, 1.65, 1.95];
function P4(t) {
  let e = t >>> 0;
  return () => {
    e = (e + 1831565813) >>> 0;
    let n = e;
    return (
      (n = Math.imul(n ^ (n >>> 15), n | 1)),
      (n ^= n + Math.imul(n ^ (n >>> 7), n | 61)),
      ((n ^ (n >>> 14)) >>> 0) / 4294967296
    );
  };
}
const Wo = (t, e, n) => {
    const s = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return s * s * (3 - 2 * s);
  },
  A1 = (t, e, n) => (t < e ? e : t > n ? n : t),
  de = (t, e, n) => t + (e - t) * n,
  x2 = (t, e, n) => Math.exp(-(((t - e) / n) ** 2)),
  Wl = (t, e, n = 0.12, s = 0.85) =>
    t.act === e ? Wo(0, n, t.actT / t.actDur) * (1 - Wo(s, 1, t.actT / t.actDur)) : 0;
function I4(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, Wo(0, 0.15, n) * (1 - Wo(0.8, 1, n)));
  }
  return e;
}
function Fl(t, e, n, s, o) {
  const a = [];
  let r = t;
  for (let c = 0; c < n; c++) {
    const i = ic(new C());
    (c === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -s[c - 1]),
      r.add(i),
      o(i, c),
      a.push(i),
      (r = i));
  }
  return a;
}
function Ul(t, e, n, s, o, a, r, c = 0, i = 1) {
  const l = r.time + r.seed;
  R4(t[0], e, n, s, o);
  for (let u = 1; u < t.length; u++)
    t[u].rotation.set(
      a * u * 0.5 + Math.sin(l * 2.3 - u * 0.9 + c) * 0.12 * i,
      0,
      Math.sin(l * 1.7 - u * 0.8 + c) * 0.1 * i,
    );
}
const Bt = (t) => (t.attributes.uv && t.deleteAttribute('uv'), t);
function D4(t) {
  const e = t.attributes.position,
    n = t.index.array;
  let s = 0;
  for (let o = 0; o < n.length; o += 3) {
    const a = n[o],
      r = n[o + 1],
      c = n[o + 2],
      i = e.getX(a),
      l = e.getY(a),
      u = e.getZ(a),
      f = e.getX(r),
      h = e.getY(r),
      d = e.getZ(r),
      p = e.getX(c),
      M = e.getY(c),
      b = e.getZ(c);
    s += i * (h * b - d * M) - l * (f * b - d * p) + u * (f * M - h * p);
  }
  if (s < 0)
    for (let o = 0; o < n.length; o += 3) {
      const a = n[o + 1];
      ((n[o + 1] = n[o + 2]), (n[o + 2] = a));
    }
  return (t.computeVertexNormals(), t);
}
function K4(t) {
  t.computeVertexNormals();
  const e = t.attributes.position,
    n = t.attributes.normal,
    s = new Map();
  for (let o = 0; o < e.count; o++) {
    const a =
      Math.round(e.getX(o) * 2e4) + ',' + Math.round(e.getY(o) * 2e4) + ',' + Math.round(e.getZ(o) * 2e4);
    let r = s.get(a);
    (r || ((r = [0, 0, 0, []]), s.set(a, r)),
      (r[0] += n.getX(o)),
      (r[1] += n.getY(o)),
      (r[2] += n.getZ(o)),
      r[3].push(o));
  }
  for (const o of s.values()) {
    if (o[3].length < 2) continue;
    const a = Math.hypot(o[0], o[1], o[2]) || 1;
    for (const r of o[3]) n.setXYZ(r, o[0] / a, o[1] / a, o[2] / a);
  }
  return t;
}
function So(t, e, n, s, o, a = {}) {
  const c = (t instanceof Dc ? t : new le(t, !1, 'centripetal')).getSpacedPoints(s),
    i = [],
    l = [],
    u = [],
    f = [],
    h = new _(),
    d = new _(),
    p = new _(),
    M = a.centre || new _(),
    b = o + 1,
    x = a.uvU ?? 1;
  let S = 0;
  for (let g = 0; g <= s; g++) {
    const m = g / s;
    (g && (S += c[g].distanceTo(c[g - 1])),
      h.subVectors(c[Math.min(s, g + 1)], c[Math.max(0, g - 1)]).normalize(),
      a.up ? d.copy(typeof a.up == 'function' ? a.up(m) : a.up) : d.subVectors(c[g], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(1, 0, 0).addScaledVector(h, -h.x),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const $ = e(m),
      G = n(m);
    for (let N = 0; N <= o; N++) {
      const Y = (N / o) * ae - Wt / 2,
        K = Math.cos(Y) * $,
        Z = Math.sin(Y) * G;
      if (
        (i.push(c[g].x + p.x * K + d.x * Z, c[g].y + p.y * K + d.y * Z, c[g].z + p.z * K + d.z * Z),
        l.push((N / o) * x, S),
        a.col && u.push(...a.col(m, Y)),
        g < s && N < o)
      ) {
        const H = g * b + N,
          D = H + b;
        f.push(H, D, H + 1, H + 1, D, D + 1);
      }
    }
  }
  const k = (g, m, $) => {
    m < 0 ? h.subVectors(c[1], c[0]).normalize() : h.subVectors(c[s], c[s - 1]).normalize();
    const G = i.length / 3;
    (i.push(c[g].x + h.x * m * $, c[g].y + h.y * m * $, c[g].z + h.z * m * $),
      l.push(0.5 * x, g ? S : 0),
      a.col && u.push(...a.col(g ? 1 : 0, 0)));
    for (let N = 0; N < o; N++) {
      const Y = g * b + N;
      m < 0 ? f.push(G, Y, Y + 1) : f.push(G, Y + 1, Y);
    }
  };
  (k(0, -1, a.root ?? 0.002), k(s, 1, a.tip ?? 0));
  const A = new A0();
  return (
    A.setAttribute('position', new F(i, 3)),
    A.setAttribute('uv', new F(l, 2)),
    a.col && A.setAttribute('vcol', new F(u, 3)),
    A.setIndex(f),
    K4(A)
  );
}
function O4(t, e, n) {
  const s = t.getPointAt(e),
    o = t.getTangentAt(e).normalize(),
    a = (typeof n == 'function' ? n(e) : n).clone();
  return (
    a.addScaledVector(o, -a.dot(o)),
    a.lengthSq() < 1e-10 && a.set(1, 0, 0).addScaledVector(o, -o.x),
    a.normalize(),
    { P: s, T: o, N: a, B: new _().crossVectors(o, a).normalize() }
  );
}
function el(t, e, n = 0) {
  const s = new dr(t.map(([a, r]) => new pr(a, r))),
    o = new Mr(s, {
      depth: e,
      bevelEnabled: n > 0,
      bevelThickness: n,
      bevelSize: n,
      bevelSegments: 1,
      curveSegments: 4,
    });
  return (o.translate(0, 0, -e / 2), o.computeVertexNormals(), o);
}
function Rh(t, e, n = 0.3) {
  return [
    [-t / 2, 0],
    [-t * 0.15 + n * e * 0.35, e * 0.45],
    [-t * 0.42 + n * e * 0.55, e * 0.5],
    [n * e, e],
    [t * 0.12 + n * e * 0.5, e * 0.52],
    [t * 0.4 + n * e * 0.35, e * 0.5],
    [t / 2, 0],
  ];
}
function Xh(t) {
  const e = t.y / es,
    n = t.z / y1,
    s = nt(-0.18, -1, e),
    o = nt(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.1 + 0.08 * o) * s), n > 0)) {
    const a = nt(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.19);
    ((t.z += 0.02 * a), (t.y -= 0.012 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * s * nt(0.2, -0.7, n)), t);
}
const xa = new _(),
  Vr = new _();
function kh(t, e, n) {
  const s = k1 * Math.cos(e) * Math.sin(t),
    o = es * Math.sin(e),
    a = y1 * Math.cos(e) * Math.cos(t);
  return (
    xa.set(s, o, a),
    Xh(xa),
    Vr.set(s / (k1 * k1), o / (es * es), a / (y1 * y1)).normalize(),
    new _(xa.x + Vr.x * n, xa.y + Vr.y * n, xa.z + Vr.z * n)
  );
}
function W4(t, e, n, s, o, a = 0.12, r = 0) {
  const c = t.map((i) => (i.isVector3 ? i : kh(i[0], i[1], i[2])));
  return m2(
    c,
    (i) => e * (1 - (1 - a) * Math.pow(i, 1.3)) * (0.75 + 0.25 * Math.min(1, i * 5)),
    (i) => n * (1 - 0.7 * i),
    s,
    o,
    void 0,
    r,
  );
}
function S2(t, e, n, s = 0, o = 0, a = null) {
  const r = new At();
  return (
    bh(r, e, n, s, o),
    a && r.scale.set(a[0], a[1], a[2]),
    r.updateMatrix(),
    t.clone().applyMatrix4(r.matrix)
  );
}
function mi(t, e, n = 0.008) {
  return j0('chB|hs|' + t, () => {
    const s = [];
    for (const o of e) {
      const a = o.p,
        r = a.length - 1;
      for (let c = 0; c < r; c++) {
        const [i, l] = a[c],
          [u, f] = a[c + 1],
          h = o.w[0] + (o.w[1] - o.w[0]) * ((c + 0.5) / r);
        s.push(
          Bt(
            S2(
              new ra(Math.hypot(u - i, f - l) + h * 0.55, h),
              (i + u) / 2,
              (l + f) / 2,
              n,
              Math.atan2(f - l, u - i),
            ),
          ),
        );
      }
    }
    return Jt(s);
  });
}
function F4(t, e) {
  return j0('chB|cloth|' + t, () => {
    const n = e.nv,
      s = e.ns,
      o = e.len,
      a = [],
      r = [],
      c = [],
      i = s + 1,
      l = [];
    for (let f = 0; f <= n; f++) {
      const h = f / n,
        d = e.w(h),
        p = e.curl ? e.curl(h) : 0,
        M = e.bend ? e.bend(h) : 0,
        b = e.th;
      for (let x = 0; x <= s; x++) {
        const S = (x / s) * ae,
          k = Math.cos(S),
          A = Math.sin(S);
        (a.push((k * d) / 2, -h * o, (A * b) / 2 + p * (1 - k * k) + M), r.push((x / s) * d * 2, h * o));
      }
      if ((l.push([0, -h * o, p + M]), f < n))
        for (let x = 0; x < s; x++) {
          const S = f * i + x,
            k = S + i;
          c.push(S, k, S + 1, S + 1, k, k + 1);
        }
    }
    for (const [f, h] of [
      [0, l[0]],
      [n, l[n]],
    ]) {
      const d = a.length / 3;
      (a.push(h[0], h[1], h[2]), r.push(0, -h[1]));
      for (let p = 0; p < s; p++) c.push(d, f * i + p, f * i + p + 1);
    }
    const u = new A0();
    return (
      u.setAttribute('position', new F(a, 3)),
      u.setAttribute('uv', new F(r, 2)),
      u.setIndex(c),
      D4(u),
      Rc(u)
    );
  });
}
function U4(t, e, n) {
  return j0('chB|tassel|' + t, () => {
    const s = [
      Se(new ye(0.007 * e, 0.007 * e, n, 5), [0, -n / 2, 0]),
      Se(new ye(0.016 * e, 0.016 * e, 0.022 * e, 8), [0, -n - 0.04 * e, 0]),
      Se(new _5(0.042 * e, 0.15 * e, 10, 1, !0), [0, -n - 0.04 * e - 0.08 * e, 0], [Wt, 0, 0]),
    ];
    for (let o = 0; o < f0(4, 0); o++) {
      const a = (o / 4) * ae + 0.3;
      s.push(
        mh(
          [Math.sin(a) * 0.01 * e, -n - 0.06 * e, Math.cos(a) * 0.01 * e],
          [Math.sin(a) * 0.047 * e, -n - 0.2 * e, Math.cos(a) * 0.047 * e],
          0.007 * e,
          4,
          0.004 * e,
        ),
      );
    }
    return Jt(s.map(Bt));
  });
}
function L2(t) {
  const e = (Math.sin(t) + 1) / 2,
    n = 1 - Math.abs(Math.sin(t * 3.5 + 0.7));
  return -0.4 + 0.56 * Math.pow(e, 1.5) + 0.2 * x2(t, 1.55, 0.45) + 0.08 * Math.pow(n, 2.4) - 0.02;
}
const C4 = [-3, -2, -1, 0, 1, 2, 3].map((t) => (t * Wt - 0.7) / 3.5);
function Fa(t, e = {}) {
  const n = wr(gh, t),
    s = e.lift ?? 0,
    o = e.amt ?? 1;
  return (a, r, c) => {
    const i = Math.atan2(a, c / br),
      l = L2(i) + s,
      u = r + (e.dy ?? 0),
      f = nt(l + 0.012, l - 0.06, u) * o,
      h = 1 - 0.22 * nt(l - 0.06, l - 0.4, u);
    return [0, 1, 2].map((d) => de(1, n[d] * h, f));
  };
}
function j4(t) {
  return j0('chB|torso|' + t, () => {
    const e = [
        [0.001, -0.03],
        [0.25, -0.03],
        [0.24, 0.03],
        [0.252, 0.1],
        [0.268, 0.17],
        [0.272, 0.22],
        [0.258, 0.33],
        [0.22, 0.41],
        [0.15, 0.47],
        [0.06, 0.5],
        [0.001, 0.505],
      ],
      n = [e[0], e[1]];
    for (let o = 2; o < e.length; o++) {
      const [a, r] = e[o - 1],
        [c, i] = e[o],
        l = i - r > 0.05 ? f0(3, 1) : 1;
      for (let u = 1; u <= l; u++) n.push([de(a, c, u / l), de(r, i, u / l)]);
    }
    const s = Xc(
      n.map(([o, a]) => [o * t, a]),
      f0(22, 12),
      (o, a, r) => {
        const c = Math.hypot(o, r) || 1,
          i = (o / c) ** 2,
          l = nt(0.2, 0.33, a) * nt(0.47, 0.38, a);
        return [o * (1 + 0.22 * i * l), a + 0.02 * i * l, r];
      },
      !0,
    );
    return (s.scale(1, 1, br), Oo(s, Fa(lo)));
  });
}
const Qn = { rT: 0.26, rB: 0.46, len: 0.5, band: 0.9 };
let or = 1.3;
const yh = (t, e) =>
    (Qn.rT * or + (Qn.rB - Qn.rT) * or * Math.pow(e, 1.15)) *
    (1 + 0.09 * Math.pow(e, 1.1) * Math.sin(t * 6 + 0.4) + 0.012 * e * Math.sin(t * 13 + 1)),
  q4 = (t, e) =>
    0.05 - e * Qn.len - 0.02 * Math.max(0, -Math.cos(t)) * e - 0.016 * e * e * Math.sin(t * 6 + 0.4);
function Cl(t, e) {
  return j0('chB|skirt|' + t, () => {
    const n = t === 'band',
      s = f0(42, 20),
      o = f0(10, 7),
      a = n
        ? [
            [Qn.band, 0, 0],
            [1, 0, 0],
            null,
            [1, 0, 0],
            [1, -0.03, 0.002],
            null,
            [1, -0.03, 0.002],
            [0.93, -0.032, 0],
          ]
        : Array.from({ length: o + 1 }, (h, d) => [d / o, 0, 0]),
      r = [],
      c = [],
      i = [];
    for (const h of a) {
      if (!h) continue;
      const [d, p, M] = h;
      for (let b = 0; b <= s; b++) {
        const x = (b / s) * ae,
          S = yh(x, d) + (n ? 0.007 : 0) + p;
        (r.push(Math.sin(x) * S, q4(x, d) + M, Math.cos(x) * S * br),
          i.push(x / ae, (n ? d - Qn.band : d) * Qn.len));
      }
    }
    const l = s + 1;
    let u = 0;
    for (let h = 0; h < a.length - 1; h++)
      if (a[h]) {
        if (a[h + 1])
          for (let d = 0; d < s; d++) {
            const p = u * l + d,
              M = p + l;
            c.push(p, M, p + 1, p + 1, M, M + 1);
          }
        u++;
      }
    const f = new A0();
    if (
      (f.setAttribute('position', new F(r, 3)),
      f.setAttribute('uv', new F(i, 2)),
      (f.userData.uvU = ((ae * (Qn.rT + Qn.rB)) / 2) * or),
      f.setIndex(c),
      f.computeVertexNormals(),
      Rc(f),
      n)
    ) {
      const h = f.clone();
      (Rc(h), f.setAttribute('olN', h.attributes.normal));
    }
    return Oo(f, Fa(e, { amt: n ? 0.6 : 1 }));
  });
}
const Gr = [
  [0.25, -0.03],
  [0.24, 0.03],
  [0.252, 0.1],
  [0.272, 0.17],
  [0.272, 0.22],
  [0.258, 0.33],
  [0.22, 0.41],
  [0.15, 0.47],
  [0.06, 0.5],
];
function J4(t) {
  for (let e = 1; e < Gr.length; e++)
    if (t <= Gr[e][1]) {
      const [n, s] = Gr[e - 1],
        [o, a] = Gr[e];
      return de(n, o, A1((t - s) / (a - s), 0, 1));
    }
  return 0.06;
}
function jl(t, e, n) {
  let s;
  if (e < 0.05) s = yh(t, A1((0.05 - e) / Qn.len, 0, 1));
  else {
    const o = Math.sin(t) ** 2,
      a = nt(0.2, 0.33, e) * nt(0.47, 0.38, e);
    s = J4(e) * or * (1 + 0.22 * o * a);
  }
  return ((s += n), w0(Math.sin(t) * s, e, Math.cos(t) * s * br));
}
function Q4() {
  return j0('chB|tideLine', () => {
    const t = f0(72, 32),
      e = [];
    for (let o = 0; o <= t; o++) {
      const a = -Wt + 0.01 + (o / t) * (ae - 0.02);
      e.push(jl(a, L2(a) - 0.006, 0.014));
    }
    const n = So(
        e,
        () => f0(0.02, 0.027),
        () => f0(0.01, 0.013),
        t,
        3,
        { centre: w0(0, 0.05, 0) },
      ),
      s = C4.map((o) => {
        const a = jl(o, L2(o) + 0.012, 0.018);
        return Bt(Se(new aa(0.034, 0.012, 3, f0(9, 5), Wt * 1.5), a.toArray(), [0, o, -0.4]));
      });
    return Jt([Bt(n), ...s]);
  });
}
function tp(t, e) {
  return j0(`chB|sleeve|${t}|${e}`, () => {
    const n = [
        [0.14, -0.15],
        [0.147, -0.141],
        [0.143, -0.126],
        [0.136, -0.114],
        [0.112, -0.07],
        [0.09, -0.022],
        [0.074, 0.012],
        [0.058, 0.036],
        [0, 0.045],
      ],
      s = [
        [0.06, -0.03],
        [0.09, -0.075],
        [0.118, -0.118],
        [0.133, -0.14],
        [0.138, -0.151],
      ],
      o = n.filter(([, i]) => i < -0.11).length,
      a = e === 'hem' ? n.slice(0, o) : e ? s : n.slice(o - 1),
      r = Gs(
        a.map(([i, l]) => [i * t, l]),
        f0(18, 10),
        0,
        ae,
        !0,
      ),
      c = r.attributes.position;
    for (let i = 0; i < c.count; i++) {
      const l = c.getX(i),
        u = c.getY(i),
        f = c.getZ(i),
        h = Math.atan2(l, f),
        d = Math.pow(Math.max(0, -Math.cos(h)), 1.3),
        p = nt(-0.02, -0.15, u),
        M = 1 + 0.05 * p * Math.sin(h * 5 + 0.6);
      c.setXYZ(i, l * M, u - 0.08 * d * p, f * M - 0.03 * d * p);
    }
    return (r.computeVertexNormals(), Rc(r), r);
  });
}
function ep() {
  return j0('chB|hair', () => {
    const t = f0(7, 4),
      e = f0(4, 3),
      n = [
        Se(
          Le()
            ? fi(0.446, 20, 9, 0, ae, 0, Wt * 0.5, 10, 3, 10, 4)
            : fi(0.446, 12, 5, 0, ae, 0, Wt * 0.5, 6, 2, 6, 2),
          [0, 0.012, -0.012],
          [-0.45, 0, 0],
          [1, b2, w2],
        ),
        Se(fi(0.44, 12, 4, Wt * 0.9, Wt * 1.2, Wt * 0.42, Wt * 0.44, 6, 2, 8, 2), [0, 0, -0.016], null, [
          1,
          b2,
          w2,
        ]),
      ],
      s = [
        [
          [
            [-0.05, 1.15, 0.026],
            [-0.3, 0.95, 0.03],
            [-0.6, 0.66, 0.026],
            [-0.86, 0.5, 0.018],
          ],
          0.3,
          0.05,
          0.25,
          1,
        ],
        [
          [
            [-0.7, 0.55, 0.016],
            [-0.95, 0.85, 0.022],
            [-1.45, 1.15, 0.022],
            [-2.1, 1.3, 0.016],
          ],
          0.34,
          0.04,
          0.4,
          0.3,
        ],
        [
          [
            [-1.35, 1.05, 0.024],
            [-1.7, 0.45, 0.026],
            [-1.85, -0.16, 0.018],
          ],
          0.3,
          0.045,
          0.25,
          0.45,
        ],
      ],
      o = [
        [
          [
            [0.05, 1.15, 0.026],
            [0.32, 0.9, 0.034],
            [0.62, 0.55, 0.03],
            w0(0.41, -0.02, 0.2),
            w0(0.43, -0.22, 0.14),
            w0(0.43, -0.4, 0.1),
          ],
          0.26,
          0.05,
          0.3,
          1,
        ],
        [
          [
            [0.45, 1.1, 0.024],
            [0.9, 0.75, 0.03],
            w0(0.45, 0.05, 0.02),
            w0(0.48, -0.22, -0.03),
            w0(0.47, -0.44, -0.05),
          ],
          0.3,
          0.05,
          0.25,
          0.6,
        ],
        [
          [
            [1.2, 1.1, 0.024],
            [1.6, 0.6, 0.03],
            w0(0.38, -0.05, -0.2),
            w0(0.41, -0.28, -0.24),
            w0(0.4, -0.48, -0.22),
          ],
          0.32,
          0.05,
          0.22,
          0.45,
        ],
        [
          [
            [0.15, 1, 0.026],
            [0.3, 0.72, 0.032],
            [0.36, 0.45, 0.03],
            [0.3, 0.2, 0.024],
          ],
          0.16,
          0.045,
          0.25,
          1,
        ],
      ],
      a = [];
    for (const [c, i, l, u, f] of [...s, ...o]) a.push([c, i, l, u]);
    for (const c of Le() ? [Wt - 0.36, Wt + 0.36] : [Wt])
      a.push([
        [
          [c, 1, 0.016],
          [c, 0.45, 0.018],
          [c + 0.03, -0.15, 0.016],
          [c + 0.05, -0.62, 0.012],
        ],
        0.4,
        0.045,
        0.3,
      ]);
    for (const [c, i, l, u] of a) n.push(W4(c, i, l, t, e, u, wh(i, l)));
    n.map((c) => (c.index ? c.index.count : c.attributes.position.count));
    const r = Jt(n);
    {
      const c = r.attributes.position,
        i = r.attributes.normal,
        l = [0, 0.04, -0.02],
        u = new _(),
        f = new _();
      r.setAttribute('olN', i.clone());
      for (let h = 0; h < c.count; h++)
        (u.set((c.getX(h) - l[0]) / k1, (c.getY(h) - l[1]) / es, (c.getZ(h) - l[2]) / y1).normalize(),
          f.set(i.getX(h), i.getY(h), i.getZ(h)).lerp(u, 0.7).normalize(),
          i.setXYZ(h, f.x, f.y, f.z));
    }
    return Oo(r, (c, i, l) => {
      const u = Math.atan2(Math.hypot(c, l), i - 0.05),
        f = nt(0.5, 0.58, u) * nt(0.92, 0.84, u) * (i < 0.5 ? 1 : 0),
        h = nt(0.1, 0.35, c) * nt(0, -0.5, i),
        d = 1 + 3 * f + 0.9 * nt(0.45, 0.1, u);
      return [d * 0.95 * (1 - 0.2 * h), d * (1 + 0.25 * h), d * 1.1 * (1 + 0.35 * h)];
    });
  });
}
function np() {
  return j0('chB|bun', () => Se(Rs(0.165, 16, 10), [0, 0.44, -0.1], [0.3, 0, 0], [1, 0.85, 1]));
}
function op() {
  return j0('chB|crown', () => {
    const t = Gs(
        [
          [0.122, -0.03],
          [0.134, -0.01],
          [0.138, 0.04],
          [0.13, 0.075],
          [0.118, 0.085],
        ],
        f0(22, 12),
        0,
        ae,
        !0,
      ),
      e = [];
    for (const [s, o, a] of [
      [0, 0.2, 1],
      [-0.85, 0.15, 0.8],
      [0.85, 0.15, 0.8],
    ]) {
      const r = el(Rh(0.1 * a, o, 0.25), 0.02, 0);
      (r.rotateY(s), r.translate(Math.sin(s) * 0.125, 0.06, Math.cos(s) * 0.125), e.push(Bt(r)));
    }
    const n = Jt([Bt(t), ...e]);
    return (n.scale(1.3, 1.3, 1.3), n.translate(0, 0.43, -0.1), n);
  });
}
function sp() {
  return j0('chB|trigram', () => {
    const e = [],
      n = (o, a, r) => Se(S4(a - o, 0.013, 0.008), [(o + a) / 2, r, 0.139]);
    e.push(
      n(-0.055, -0.012, 0.062),
      n(0.012, 0.055, 0.062),
      n(-0.055, -0.012, 0.038),
      n(0.012, 0.055, 0.038),
      n(-0.055, 0.055, 0.014),
    );
    const s = Jt(e.map(Bt));
    return (s.scale(1.3, 1.3, 1.3), s.translate(0, 0.43, -0.1), s);
  });
}
const ap = (t) => {
    const e = t * 13 + 0.3;
    return 0.035 + 0.035 * (2 * Math.abs(2 * (e - Math.floor(e + 0.5))) - 1) + 0.01 * Math.sin(t * 41);
  },
  rp = (t) => -0.15 + 0.035 * Math.abs(Math.sin(t * 6.5)) - 0.06 * nt(0.8, 1.4, t);
function lc(t, e, n = 0) {
  let a = de(0.3, -0.15, e),
    r = 0;
  for (let u = 0; u < 3; u++) {
    const f = Math.asin(A1(a / es, -0.999, 0.999)),
      h = Math.cos(f),
      d = Math.asin(A1(ap(a) / (k1 * h), -1, 1));
    ((r = de(d, 1.5, Math.pow(t, 1.15))), (a = de(0.3 + 0.03 * nt(0.6, 1.4, r), rp(r), e)));
  }
  const c = Math.asin(A1(a / es, -0.999, 0.999)),
    i = 0.026 * Math.exp(-(((r - 0.4) / 0.32) ** 2) - ((a - 0.06) / 0.05) ** 2),
    l = 0.018 * Math.exp(-(((r - 0.75) / 0.3) ** 2) - ((a + 0.1) / 0.07) ** 2);
  return kh(r, c, 0.017 + i + l + n);
}
function cp() {
  return j0('chB|mask', () => {
    const t = f0(12, 6),
      e = f0(18, 9),
      n = [],
      s = [];
    for (let i = 0; i <= e; i++) {
      for (let l = 0; l <= t; l++) {
        const u = lc(l / t, i / e);
        n.push(u.x, u.y, u.z);
      }
      if (i < e)
        for (let l = 0; l < t; l++) {
          const u = i * (t + 1) + l,
            f = u + t + 1;
          s.push(u, u + 1, f, u + 1, f + 1, f);
        }
    }
    const o = new A0();
    (o.setAttribute('position', new F(n, 3)), o.setIndex(s), o.computeVertexNormals());
    const a = o.attributes.normal,
      r = o.attributes.position;
    let c = 0;
    for (let i = 0; i < r.count; i++)
      c += r.getX(i) * a.getX(i) + r.getY(i) * a.getY(i) + r.getZ(i) * a.getZ(i);
    if (c < 0) {
      const i = o.index.array;
      for (let l = 0; l < i.length; l += 3) {
        const u = i[l + 1];
        ((i[l + 1] = i[l + 2]), (i[l + 2] = u));
      }
      o.computeVertexNormals();
    }
    return o;
  });
}
function ip() {
  return j0('chB|maskGold', () => {
    const t = (s, o, a) =>
        Bt(
          So(
            s.map(([r, c]) => lc(r, c, 0.003)),
            (r) => o * (1 - 0.5 * r * r),
            (r) => o * 0.6,
            a,
            4,
            { centre: w0(0, 0, 0), tip: 0.002 },
          ),
        ),
      e = [],
      n = [];
    for (let s = 0; s <= 20; s++) e.push([0, s / 20]);
    for (let s = 0; s <= 10; s++) n.push([s / 10, 1]);
    return Jt(
      [
        Bt(
          So(
            e.map(([s, o]) => lc(s, o, 0.002)),
            () => 0.009,
            () => 0.006,
            f0(30, 14),
            f0(4, 3),
            { centre: w0(0, 0, 0) },
          ),
        ),
        Bt(
          So(
            n.map(([s, o]) => lc(s, o, 0.002)),
            () => 0.008,
            () => 0.005,
            f0(16, 6),
            f0(4, 3),
            { centre: w0(0, 0, 0) },
          ),
        ),
      ].concat(
        Le()
          ? [
              t(
                [
                  [0, 0.22],
                  [0.18, 0.27],
                  [0.3, 0.2],
                  [0.48, 0.26],
                ],
                0.006,
                10,
              ),
              t(
                [
                  [0, 0.72],
                  [0.16, 0.78],
                  [0.22, 0.92],
                ],
                0.006,
                8,
              ),
              t(
                [
                  [0.62, 0.02],
                  [0.58, 0.14],
                  [0.7, 0.24],
                  [0.78, 0.4],
                ],
                0.0055,
                10,
              ),
            ]
          : [],
      ),
    );
  });
}
let Zr = null;
function nl(t) {
  if (Zr && Zr.tw === t) return Zr.c;
  const e = [],
    n = 0.26 * t + 0.07,
    s = 0.26 * t * br + 0.07;
  e.push(w0(-Math.sin(1.9) * n * 1.18, -0.2, Math.cos(1.9) * s * 1.18));
  for (let a = 0; a <= 9; a++) {
    const r = 1.5 - (a / 9) * (1.5 + Wt - 0.55),
      c = -0.03 + 0.06 * nt(0.3, -2.5, r);
    e.push(w0(-Math.sin(r) * n, c, Math.cos(r) * s));
  }
  e.push(
    w0(0.42, 0.22, -0.44),
    w0(0.72, 0.52, -0.5),
    w0(0.98, 0.9, -0.44),
    w0(1.08, 1.22, -0.28),
    w0(1.04, 1.44, -0.06),
    w0(0.96, 1.45, 0.14),
  );
  const o = new le(e, !1, 'centripetal');
  return ((Zr = { tw: t, c: o }), o);
}
const bi = 0.6,
  ql = w0(1, 0.05, -0.12).normalize(),
  Ah = (t) =>
    t < bi - 0.06
      ? w0(0, 1, 0)
      : t > bi + 0.06
        ? ql.clone()
        : w0(0, 1, 0)
            .lerp(ql, (t - bi + 0.06) / 0.12)
            .normalize(),
  kc = (t) => 0.024 + 0.042 * nt(0, 0.3, t) + 0.064 * nt(0.45, 0.86, t) - 0.03 * nt(0.9, 1, t);
function lp(t) {
  return j0('chB|eel|' + t, () => {
    const e = nl(t),
      n = f0(66, 26),
      s = wr(Lh, g2);
    return So(
      e,
      (o) => kc(o) * 1,
      (o) => kc(o) * 1.12,
      n,
      f0(8, 6),
      {
        up: Ah,
        tip: 0,
        root: 0.01,
        uvU: 0.4,
        col: (o, a) => {
          const r = Math.sin(a),
            c = nt(-0.4, -0.8, r),
            i = nt(0.3, 0.95, r),
            l = Le() && Math.round(o * n) % 3 === 0 ? 0.74 : 1;
          return [0, 1, 2].map((u) => de(1 - 0.3 * i, s[u] * l, c));
        },
      },
    );
  });
}
function up(t) {
  return j0('chB|eelFins|' + t, () => {
    const e = nl(t),
      n = f0(64, 32),
      s = 0.07,
      o = 0.975,
      a = 0.009,
      r = [],
      c = [],
      i = 4;
    for (let h = 0; h <= n; h++) {
      const d = h / n,
        p = de(s, o, d),
        M = O4(e, p, Ah),
        b = nt(0, 0.08, d) * (1 - 0.45 * nt(0.88, 1, d)) * (0.42 + 0.78 * nt(0.45, 0.72, p)),
        S =
          (0.06 +
            0.17 *
              (Le()
                ? h % 4 === 0
                  ? 1
                  : h % 4 === 1
                    ? 0.45
                    : h % 4 === 2
                      ? 0.62
                      : 0.3
                : h % 2 === 0
                  ? 1
                  : 0.3)) *
            b +
          0.012,
        k = h % f0(4, 2) === 0 ? -0.04 : 0,
        A = M.P.clone().addScaledVector(M.N, kc(p) * 0.9),
        g = M.P.clone()
          .addScaledVector(M.N, kc(p) * 0.9 + S)
          .addScaledVector(M.T, k);
      for (const [m, $] of [
        [A, -1],
        [g, -1],
        [g, 1],
        [A, 1],
      ]) {
        const G = m.clone().addScaledVector(M.B, $ * a * (m === g ? 0.4 : 1));
        r.push(G.x, G.y, G.z);
      }
      if (h < n)
        for (let m = 0; m < 3; m++) {
          const $ = h * i + m,
            G = $ + i;
          c.push($, G, $ + 1, $ + 1, G, G + 1);
        }
    }
    const l = new A0();
    (l.setAttribute('position', new F(r, 3)), l.setIndex(c), l.computeVertexNormals());
    const u = l.attributes.position,
      f = new Float32Array(u.count * 3);
    for (let h = 0; h < u.count; h++) {
      const d = h % 4 === 1 || h % 4 === 2 ? 1.12 : 0.7;
      f.set([d, d * 0.96, d * 0.85], h * 3);
    }
    return (l.setAttribute('vcol', new Q(f, 3)), l);
  });
}
function hp() {
  return j0('chB|eelSkull', () =>
    q1(
      f0(14, 10),
      f0(10, 7),
      (t, e, n) => {
        const s = n * 0.2 + 0.03,
          o = nt(-0.2, 1, n),
          a = 0.11 * (1 - 0.5 * o) + 0.014 * x2(n, -0.3, 0.3);
        let r = t * a,
          c = e > 0 ? e * 0.092 * (1 - 0.35 * o) : e * 0.035,
          i = s;
        return ((c += 0.025 * x2(n, -0.25, 0.25) * Math.max(0, e)), [r, c, i]);
      },
      !0,
    ),
  );
}
function fp() {
  return j0('chB|eelJaw', () =>
    q1(
      f0(12, 8),
      f0(8, 5),
      (t, e, n) => {
        const s = nt(-0.6, 1, n);
        return [t * 0.085 * (1 - 0.5 * s), e < 0 ? e * 0.04 : e * 0.012, n * 0.11 + 0.1];
      },
      !0,
    ),
  );
}
function Jl(t) {
  return j0('chB|eelFangs' + t, () => {
    const e = [];
    for (const n of [-1, 1])
      for (let s = 0; s < f0(3, 2); s++) {
        const o = (t ? 0.18 : 0.2) - s * 0.045,
          a = (t ? 0.07 : 0.085) * (1 - 0.5 * nt(-0.2, 1, (o - 0.03) / 0.2));
        e.push(
          Bt(
            L4(
              [n * a * 0.8, t ? 0.008 : -0.012, o],
              [0, t ? 1 : -1, 0.15],
              s === 0 ? 0.05 : 0.03,
              s === 0 ? 0.012 : 0.008,
              f0(5, 4),
            ),
          ),
        );
      }
    return Jt(e);
  });
}
function dp() {
  return j0('chB|eelFrills', () => {
    const t = [];
    for (const e of [-1, 1]) {
      for (const [n, s, o, a] of [
        [0.02, -0.12, 1, 0.25],
        [-0.03, -0.08, 0.75, -0.25],
      ]) {
        const r = el(Rh(0.07 * o, 0.17 * o, 0.45), 0.012, 0);
        (r.rotateZ(-e * (Wt / 2 - 0.25) + a * e),
          r.rotateY(e * -0.5),
          r.translate(e * 0.085, n, s),
          t.push(Bt(r)));
      }
      t.push(
        Bt(
          So(
            [
              w0(e * 0.05, 0.08, -0.04),
              w0(e * 0.08, 0.13, -0.11),
              w0(e * 0.1, 0.17, -0.17),
              w0(e * 0.1, 0.22, -0.2),
            ],
            (n) => 0.026 * (1 - 0.8 * n),
            (n) => 0.024 * (1 - 0.8 * n),
            f0(7, 4),
            f0(6, 4),
            { up: w0(0, 1, 0), tip: 0.015 },
          ),
        ),
      );
    }
    return Jt(t);
  });
}
function pp() {
  return j0('chB|eelBarbels', () =>
    Jt(
      [-1, 1].map((t) =>
        Bt(
          So(
            [
              w0(t * 0.05, -0.01, 0.17),
              w0(t * 0.1, -0.04, 0.14),
              w0(t * 0.15, -0.09, 0.08),
              w0(t * 0.17, -0.15, 0),
            ],
            (e) => 0.012 * (1 - 0.7 * e),
            (e) => 0.012 * (1 - 0.7 * e),
            f0(10, 5),
            f0(5, 3),
            { up: w0(0, 1, 0), tip: 0.01 },
          ),
        ),
      ),
    ),
  );
}
const No = -0.8,
  Be = 1.32,
  sr = 1.86,
  wi = 0.52;
function Mp() {
  return j0('chB|shaft', () =>
    Gs(
      [
        [0, No - 0.02],
        [0.034, No],
        [0.036, -0.2],
        [0.034, 0.6],
        [0.031, Be],
        [0, Be + 0.01],
      ],
      f0(10, 6),
      0,
      ae,
      !0,
    ),
  );
}
function mp() {
  return j0('chB|rings', () => {
    const t = (n, s) =>
        Gs(
          [
            [s - 0.004, n - 0.022],
            [s + 0.004, n - 0.016],
            [s + 0.008, n],
            [s + 0.004, n + 0.016],
            [s - 0.004, n + 0.022],
          ],
          f0(10, 6),
          0,
          ae,
          !0,
        ),
      e = (Le() ? [-0.45, 0.12, 1.05] : [0.12, 1.05]).map((n) => t(n, 0.034));
    return (
      e.push(
        Gs(
          [
            [0.03, Be - 0.1],
            [0.04, Be - 0.08],
            [0.042, Be - 0.04],
            [0.036, Be],
            [0.046, Be + 0.03],
            [0.05, Be + 0.07],
            [0.036, Be + 0.1],
            [0.02, Be + 0.12],
          ],
          f0(12, 6),
          0,
          ae,
          !0,
        ),
      ),
      e.push(
        Gs(
          [
            [0, No - 0.17],
            [0.012, No - 0.15],
            [0.03, No - 0.06],
            [0.04, No - 0.03],
            [0.038, No + 0.02],
            [0.034, No + 0.04],
          ],
          f0(10, 6),
          0,
          ae,
          !0,
        ),
      ),
      Jt(e)
    );
  });
}
function bp() {
  return j0('chB|head', () => {
    const t = Be + 0.1,
      e = sr - t,
      n = [
        [0, t - 0.01],
        [0.045, t + 0.02],
        [0.03, t + 0.06],
        [0.11, t - 0.03],
        [0.07, t + 0.12],
        [0.055, t + e * 0.45],
        [0.035, t + e * 0.75],
        [0, sr],
      ],
      s = [
        ...n,
        ...n
          .slice(1, -1)
          .reverse()
          .map(([r, c]) => [-r, c]),
      ],
      o = el(s, 0.022, f0(0.006, 0)),
      a = q1(f0(10, 6), f0(6, 4), (r, c, i) => [
        r * 0.016,
        t + 0.02 + ((c + 1) / 2) * (e * 0.8),
        i * 0.022 * (1 - 0.7 * nt(-0.5, 1, c)),
      ]);
    return Jt([Bt(o), Bt(a)]);
  });
}
function wp() {
  return j0('chB|bolt', () => {
    const t = Be + 0.16,
      e = sr - t - 0.06,
      n = [
        [0, t],
        [0.016, t + e * 0.25],
        [-0.014, t + e * 0.45],
        [0.012, t + e * 0.68],
        [-0.006, t + e * 0.85],
        [0, t + e],
      ],
      s = [];
    for (const o of [-1, 1])
      for (let a = 0; a < n.length - 1; a++) {
        const [r, c] = n[a],
          [i, l] = n[a + 1];
        s.push(Bt(mh([r, c, o * 0.0145], [i, l, o * 0.0145], 0.007, f0(4, 3))));
      }
    return (s.push(Bt(Se($4(0.022, 6, 2), [0, sr - 0.02, 0], null, [0.7, 1.6, 0.7]))), Jt(s));
  });
}
function gp(t) {
  return j0('chB|crust|' + t, () =>
    q1(f0(12, 7), f0(8, 5), (e, n, s) => {
      const o = 1 + 0.12 * Math.sin(e * 9 + s * 7) * Math.sin(n * 8 + e * 3);
      return [e * 0.13 * t * o + 0.02, Math.max(n, -0.55) * 0.09 * t * o + 0.035, s * 0.12 * t * o];
    }),
  );
}
function xp(t) {
  return j0('chB|coral|' + t, () => {
    const e = [],
      n = P4(31),
      s = wr(G4, Sh),
      o = (r, c) => (i) => {
        const l = A1(de(r, c, i), 0, 1);
        return [de(0.78, s[0], l), de(0.78, s[1], l), de(0.78, s[2], l)];
      },
      a = (r, c, i, l, u, f) => {
        const h = [r.clone()],
          d = c.clone().normalize();
        let p = r.clone();
        for (let S = 1; S <= 3; S++)
          (d.add(w0((n() - 0.5) * 0.3, 0.12 + (n() - 0.5) * 0.16, (n() - 0.5) * 0.3)).normalize(),
            (p = p.clone().addScaledVector(d, i / 3)),
            h.push(p));
        const M = u >= f || (!Le() && u >= 1),
          b = M ? (Le() ? 0.0045 : l * 0.3) : l * 0.62;
        if (
          (e.push(
            So(
              h.map((S) => S.clone().multiplyScalar(t)),
              (S) => (l + (b - l) * S) * t,
              (S) => (l + (b - l) * S) * t,
              f0(u ? 4 : 5, u ? 2 : 3),
              f0(u ? 3 : 5, u ? 3 : 4),
              {
                up: w0(0, 0, 1),
                tip: M ? 0.012 : b * t,
                root: 0.004,
                col: o(u / (f + 1), (u + 1) / (f + 1)),
              },
            ),
          ),
          M)
        )
          return;
        const x = new _().crossVectors(d, w0(n() - 0.5, n() - 0.5, n() - 0.5)).normalize();
        (a(p, d.clone().addScaledVector(x, 0.75), i * (0.62 + 0.25 * n()), b, u + 1, f),
          a(
            p,
            d
              .clone()
              .addScaledVector(x, -0.6)
              .add(w0(0, 0.25, 0)),
            i * (0.5 + 0.25 * n()),
            b * 0.9,
            u + 1,
            f - (n() < 0.5 ? 1 : 0),
          ));
      };
    return (
      a(w0(0.06, 0.09, 0.02), w0(0.85, 0.8, 0.12), 0.25, 0.036, 0, 2),
      a(w0(0.1, 0.07, -0.04), w0(1, 0.42, -0.12), 0.2, 0.031, 0, 2),
      a(w0(0.08, 0.08, 0.09), w0(0.7, 0.6, 0.75), 0.16, 0.027, 0, 1),
      Le() && a(w0(0.13, 0, 0.04), w0(1, 0.05, 0.35), 0.11, 0.022, 0, 1),
      Jt(e.map(Bt))
    );
  });
}
function Ql(t, e) {
  return j0('chB|barn|' + t, () =>
    Jt(
      e.map(([n, s, o]) => {
        const a = Gs(
            [
              [0, 0],
              [0.03, 0],
              [0.024, 0.024],
              [0.012, 0.034],
              [0.007, 0.016],
              [0, 0.016],
            ].map(([c, i]) => [c * o, i * o]),
            6,
            0,
            ae,
            !1,
          ),
          r = new Kt().setFromUnitVectors(w0(0, 1, 0), w0(...s).normalize());
        return (a.applyQuaternion(r), a.translate(...n), Bt(a));
      }),
    ),
  );
}
function Sp(t) {
  return j0('chB|gauntlet|' + t, () => {
    const e = wr(xh, $h),
      s = Oo(
        Xc(
          [
            [0.05, 0.02],
            [0.064, -0.015],
            [0.07, -0.055],
            [0.069, -0.095],
            [0.062, -0.13],
            [0.052, -0.148],
            [0.046, -0.15],
          ].map(([a, r]) => [a * t, r]),
          f0(12, 7),
          (a, r, c) => {
            const i = Math.atan2(a, c),
              l = 1 + 0.1 * Math.sin(i * 3 + r * 40);
            return [a * l, r, c * l];
          },
          !0,
        ),
        () => [1, 1, 1],
      ),
      o = [];
    for (let a = 0; a < 3; a++) {
      const r = (a / 3) * ae + 0.5,
        c = -0.14 + a * 0.03,
        i = 0.062 * t,
        l = (f, h) => w0(Math.sin(r) * f, h, Math.cos(r) * f),
        u = [
          l(i * 0.75, c - 0.01),
          l(i + 0.035, c + 0.03),
          l(i + 0.08, c + 0.08),
          l(i + 0.095, c + 0.14),
          l(i + 0.07, c + 0.18),
          l(i + 0.035, c + 0.175),
          l(i + 0.03, c + 0.14),
        ];
      o.push(
        So(
          u,
          (f) => 0.042 * (1 - 0.75 * f) * t,
          (f) => 0.024 * (1 - 0.55 * f) * t,
          f0(12, 6),
          f0(6, 4),
          {
            up: w0(0, 0, 0).set(Math.cos(r), 0, -Math.sin(r)),
            tip: 0.008,
            col: (f) => {
              const h = nt(0.5, 0.78, f);
              return [de(1, e[0], h), de(1, e[1], h), de(1, e[2], h)];
            },
          },
        ),
      );
    }
    return Jt([Bt(s), ...o.map(Bt)]);
  });
}
const Lp = xn({
    SRX: -0.4,
    SRZ: 0.42,
    ERX: -0.95,
    WR: 0.12,
    SLX: -0.25,
    SLZ: 0.42,
    ELX: -0.7,
    WL: 0.2,
    BX: 0.04,
    BY: -0.03,
    HX: 0.06,
    LRZ: 0.16,
    LLZ: 0.16,
    KR: 0.12,
    KL: 0.12,
    LRX: -0.05,
    LLX: 0.05,
  }),
  $p = {
    atk: [
      xn({
        SRX: -2.7,
        SRZ: 0.55,
        ERX: -1.25,
        WR: 0.55,
        TY: -0.55,
        HY: 0.35,
        BX: -0.12,
        SLX: -0.9,
        SLZ: 0.3,
        ELX: -0.4,
        LRX: 0.25,
        LLX: -0.35,
        KL: 0.25,
      }),
      xn({
        SRX: -1.9,
        SRZ: -0.05,
        ERX: -0.05,
        WR: 1.3,
        TY: 0.55,
        HY: -0.4,
        BX: 0.28,
        BF: 0.2,
        BY: -0.1,
        SLX: 0.3,
        SLZ: 0.5,
        ELX: -0.8,
        LRX: -0.6,
        KR: 0.65,
        LLX: 0.45,
      }),
    ],
    atk2: [
      xn({
        SLX: -0.5,
        SLZ: 0.9,
        ELX: -1.7,
        WL: 0.2,
        TY: 0.6,
        HY: -0.3,
        BX: -0.05,
        SRX: -0.5,
        SRZ: 0.4,
        ERX: -0.9,
        WR: 0.1,
      }),
      xn({
        SLX: -1.6,
        SLZ: 0.05,
        ELX: -0.15,
        WL: 0,
        TY: -0.6,
        HY: 0.35,
        BX: 0.25,
        BF: 0.18,
        BY: -0.08,
        SRX: -0.3,
        SRZ: 0.5,
        ERX: -0.9,
        LLX: -0.5,
        KL: 0.55,
        LRX: 0.35,
      }),
    ],
    cast: xn({
      SRX: -1.4,
      SRZ: 0.3,
      ERX: -0.3,
      WR: 1.4,
      SLX: -1.5,
      SLZ: -0.1,
      ELX: -0.2,
      WL: 0,
      HX: -0.05,
      BX: 0.08,
    }),
    castUp: [
      xn({
        SRX: -3.05,
        SRZ: 0.12,
        ERX: -0.08,
        WR: 0,
        HX: -0.45,
        BX: -0.14,
        TX: -0.06,
        SLX: -0.6,
        SLZ: 0.9,
        ELX: -0.9,
      }),
      xn({
        SRX: -1.2,
        SRZ: 0.05,
        ERX: -0.05,
        WR: 1.55,
        BX: 0.42,
        BY: -0.14,
        TX: 0.12,
        HX: -0.05,
        SLX: -0.5,
        SLZ: 0.6,
        ELX: -1.2,
        LRX: -0.45,
        LLX: -0.45,
        KR: 0.65,
        KL: 0.65,
        LRZ: 0.22,
        LLZ: 0.22,
      }),
    ],
    spin: xn({ SRX: -0.15, SRZ: 1.45, ERX: -0.05, WR: 1.57, SLX: 0, SLZ: 1.1, ELX: -0.4, BX: 0.06 }),
    dash: xn({
      BX: 0.45,
      BY: -0.02,
      BF: 0.2,
      HX: -0.35,
      SRX: -1.4,
      SRZ: 0.05,
      ERX: -0.1,
      WR: 1.57,
      SLX: 0.7,
      SLZ: 0.3,
      ELX: -0.4,
      LRX: 0.1,
      LLX: 0.25,
      KR: 0.1,
      KL: 0.15,
    }),
    hit: A4,
  };
function Rp(t) {
  or = 1.3;
  const s = g4({
      scale: 1.9,
      tw: 1.3,
      top: lo,
      legs: { thigh: Mi, shin: Mi, foot: Y4, sole: 3813926, thick: 1.25 },
      arms: {
        upper: lo,
        shoulder: lo,
        forearm: lo,
        hand: ga,
        thick: 1.35,
        wide: !0,
        sleeveGeo: tp,
        lining: Er,
        hem: Tr,
      },
      face: { none: !0, skin: ga },
      headGeo: () =>
        j0('chB|headG', () =>
          q1(f0(22, 14), f0(14, 9), (O, W, B) => Xh(new _(O * k1, W * es, B * y1)).toArray()),
        ),
    }),
    { M: o, torso: a, head: r, rig: c } = s,
    i = o.t(Tr),
    l = o.t(ga),
    u = o.t(Kl);
  o.t(gh);
  const f = o.t(Er),
    h = Pl(...N4),
    d = Pl(..._4),
    p = 1.35;
  ((a.children[0].geometry = j4(1.3)),
    e1(a.children[0], 'brocade', [1.4, 1.6], 0.3),
    (s.shR.position.x *= 1.1),
    (s.shL.position.x *= 1.1));
  for (const O of [s.hipR, s.hipL]) {
    for (const W of O.children.slice()) W.isMesh && O.remove(W);
    O.scale.y = wi / 0.4;
  }
  c.position.y = wi;
  for (const O of [s.kneeR, s.kneeL])
    for (const W of O.children.slice())
      if (W.isMesh)
        if ((s.shoes || []).includes(W))
          for (const B of W.children.slice()) B.userData.isOutline && W.remove(B);
        else W.material && W.material.color && W.material.color.getHex() === Mi && O.remove(W);
  (a.add(
    Lt(
      di(
        T0(
          j0('chB|neck', () =>
            Xc(
              [
                [0.085, 0.38],
                [0.083, 0.44],
                [0.076, 0.5],
                [0.072, 0.56],
                [0, 0.6],
              ],
              f0(12, 8),
              (O, W, B) => [O, W, B * 0.9 - 0.006],
            ),
          ),
          l,
          { outline: !1 },
        ),
        s.neck,
        (O, W) => nt(0.43, 0.53, W),
      ),
      0.35,
    ),
  ),
    (r.position.y = 0.36));
  for (let O = 0; O < 3; O++) {
    const W = s.sleeves[O];
    (O === 0 && e1(W, 'brocade', [1.4, 1.6], 0.3),
      O === 1 && (Le() ? e1(W, 'silk', 1.2, 0.35) : W.parent.remove(W)),
      O === 2 && he(Lt(W, 0.7), 'border', [6, 1], 0.7, wa));
  }
  for (const O of [s.shL, s.elL]) for (const W of O.children.slice()) W.isMesh && O.remove(W);
  (s.shL.add(
    Lt(
      di(
        T0(
          j0('chB|upperL', () => Jt([Se(Rs(0.085 * p, 14, 10), [0, 0, 0], null, [0.94, 0.92, 1]), T4(p)])),
          o.t(ga),
        ),
        s.elL,
        (O, W) => nt(-0.115, -0.225, W),
      ),
      0.35,
    ),
  ),
    s.elL.add(
      Lt(
        di(T0(E4(p), o.t(ga)), s.shL, (O, W) => nt(-0.055, 0.055, W)),
        0.35,
      ),
    ),
    s.elL.add(Lt(T0(Sp(p), o.t($h), { outline: Le() ? ge : !1 }), 1)),
    s.shL.add(
      e1(
        T0(
          j0('chB|rag', () => {
            const O = Xc(
              [
                [0.105, 0.02],
                [0.112, -0.03],
                [0.108, -0.07],
              ].map(([W, B]) => [W * p, B]),
              f0(10, 7),
              (W, B, T) => {
                const v = Math.atan2(W, T);
                return [W, B - (B < -0.05 ? 0.035 * Math.abs(Math.sin(v * 3.5)) : 0), T];
              },
              !0,
            );
            return Oo(O, () => wr(2112048, lo).map((W) => W));
          }),
          o.t(lo, { side: $e }),
          { outline: ge },
        ),
        'brocade',
        2,
        0.3,
      ),
    ),
    s.shL.add(Lt(T0(gp(p), o.t(Z4), { outline: Le() ? ge : !1 }), 0.3)),
    s.shL.add(Lt(T0(xp(p), o.t(Sh), { outline: ge }), 0.35)),
    Le() &&
      s.shL.add(
        Lt(
          T0(
            Ql('sh', [
              [[0.05, 0.12, 0.08], [0.3, 1, 0.5], 1.3],
              [[0.13, 0.08, 0.04], [1, 0.8, 0.2], 1.1],
              [[0.12, 0.05, -0.09], [0.8, 0.6, -0.6], 1.2],
              [[0.02, 0.13, -0.08], [0, 1, -0.5], 1],
              [[0.14, -0.06, 0.04], [1, 0, 0.3], 1],
              [[0.12, -0.12, -0.05], [1, -0.1, -0.4], 0.9],
              [[-0.06, 0.12, 0.03], [-0.3, 1, 0.3], 0.9],
            ]),
            o.t(vr),
            { outline: !1 },
          ),
          0.3,
        ),
      ),
    Le() &&
      a.add(
        Lt(
          T0(
            Ql('chest', [
              [[0.22 * 1.3, 0.36, 0.17], [0.4, 0.6, 0.8], 1],
              [[0.27 * 1.3, 0.3, 0.06], [0.9, 0.3, 0.3], 0.85],
              [[0.16 * 1.3, 0.42, 0.2], [0.2, 0.7, 0.7], 0.75],
              [[0.2 * 1.3, 0.2, -0.21], [0.4, 0.1, -0.9], 0.9],
            ]),
            o.t(vr),
            { outline: !1 },
          ),
          0.3,
        ),
      ));
  const M = [
      [0.95, 0.468],
      [0.35, 0.41],
      [-0.15, 0.33],
      [-0.55, 0.24],
      [-0.85, 0.12],
    ],
    b = [
      [-0.95, 0.468],
      [-0.42, 0.405],
      [-0.14, 0.35],
    ],
    x = (O, W) => O.map(([B, T], v) => [B, Math.min(0.468, T + W * (v ? 1 : 0))]);
  Le() &&
    a.add(
      he(
        T0(
          Oo(
            k4('chBInner', 1.3, [x([...M.slice(0, 2), [0, 0.355]], 0.05), x(b, 0.05)], 0.09, 0.008).clone(),
            Fa(Er),
          ),
          o.t(Er),
          { outline: !1 },
        ),
        'silk',
        [1.2, 0.15],
        0.35,
      ),
    );
  const S = Oo(X4('chBCollar', 1.3, [M, b], 0.125, 0.018).clone(), Fa(ba));
  let k = 0;
  {
    const O = S.attributes.uv;
    for (let W = 0; W < O.count; W++) k = Math.max(k, O.getX(W));
  }
  (a.add(he(Lt(T0(S, o.t(ba), { outline: !1 }), 0.5), 'border', [2.2 / k, 1], 0.75, wa)),
    a.add(
      he(
        T0(
          j0('chB|neckRing', () =>
            Oo(y4(0.15, 0.032, f0(6, 4), f0(22, 12), 8).clone(), (O, W, B) => Fa(ba)(O, 0.45, -W)),
          ),
          o.t(ba),
          { pos: [0, 0.452, 0], rot: [Wt / 2 + 0.25, 0, 0], scale: [1.3 * 0.95, 0.92, 1] },
        ),
        'border',
        [3, 0.4],
        0.7,
        wa,
      ),
    ));
  const A = new C();
  (c.add(A),
    (s.skirt = A),
    A.add(e1(T0(Cl('main', lo), o.t(lo, { side: $e }), { outline: ws }), 'brocade', [1.4, 1.6], 0.3)),
    A.add(he(Lt(T0(Cl('band', Tr), o.t(Tr), { outline: ws }), 0.6), 'border', [9, 1], 0.6, wa)));
  for (const O of s.shoes || []) he(O, 'leather', [2, 1], 0.5);
  c.add(Lt(T0(Q4(), o.t(xh), { outline: !1 }), 0.7));
  const g = [];
  for (const O of [-1, 1]) {
    const W = new C();
    bh(W, O * 0.155, -0.04, O > 0 ? 0.034 : -0.002, O * 0.2);
    const B = Rs(1, 10, 6);
    (W.add(T0(B, yo(924188), { outline: !1, scale: [0.075, 0.042, 0.02] })),
      W.add(T0(B, h, { outline: !1, pos: [0, -0.002, 0.008], scale: [0.058, 0.03, 0.016] })),
      W.add(
        T0(B, yo(666150), { outline: !1, pos: [-O * 0.004, -0.002, 0.018], scale: [0.012, 0.022, 0.008] }),
      ),
      r.add(W),
      g.push(W));
  }
  ((s.eyes = g),
    r.add(
      T0(
        mi(
          'browR',
          [
            {
              p: [
                [-0.05, 0.03],
                [-0.13, 0.065],
                [-0.25, 0.075],
              ],
              w: [0.04, 0.016],
            },
          ],
          0.008,
        ),
        o.t(Kl),
        { outline: !1 },
      ),
    ),
    r.add(
      T0(
        mi(
          'lidR',
          [
            {
              p: [
                [-0.085, -0.02],
                [-0.155, -0.008],
                [-0.235, -0.03],
              ],
              w: [0.012, 0.016],
            },
          ],
          0.006,
        ),
        yo(1054748),
        { outline: !1 },
      ),
    ),
    r.add(
      T0(
        mi(
          'sockR',
          [
            {
              p: [
                [-0.1, -0.082],
                [-0.16, -0.095],
                [-0.225, -0.08],
              ],
              w: [0.012, 0.008],
            },
          ],
          0.004,
        ),
        o.t(v4),
        { outline: !1 },
      ),
    ),
    r.add(
      Lt(
        T0(
          j0('chB|nose', () => {
            const O = q1(f0(10, 6), f0(8, 5), (W, B, T) => {
              const v = nt(-0.2, -1, B);
              return [W * 0.026 * (0.6 + 0.6 * v), B * 0.05, T * 0.022 + 0.014 * v];
            });
            return Se(O, Dl(0, -0.105, -0.008), [-0.15, 0, 0]);
          }),
          l,
          { outline: !1 },
        ),
        0.35,
      ),
    ),
    r.add(
      T0(
        j0('chB|mouth', () => S2(new N5(1, f0(16, 10)).scale(0.07, 0.026, 1), -0.01, -0.205, 0.006)),
        yo(H4),
        { outline: !1 },
      ),
    ),
    r.add(
      T0(
        j0('chB|teeth', () => S2(new ra(0.11, 0.016), -0.01, -0.196, 0.009)),
        yo(15262938),
        { outline: !1 },
      ),
    ),
    r.add(
      he(
        Lt(
          T0(
            j0('chB|beard', () => {
              const O = (W, B, T) =>
                m2(
                  W.map(([v, U, y]) => w0(...Dl(v, U, y))),
                  (v) => B * (1 - 0.7 * v),
                  (v) => T * (1 - 0.6 * v),
                  f0(6, 4),
                  f0(5, 3),
                );
              return Jt(
                [
                  O(
                    [
                      [-0.02, -0.165, 0.012],
                      [-0.08, -0.175, 0.016],
                      [-0.12, -0.22, 0.014],
                      [-0.13, -0.28, 0.01],
                    ],
                    0.035,
                    0.02,
                  ),
                  O(
                    [
                      [0.02, -0.165, 0.012],
                      [0.08, -0.175, 0.016],
                      [0.12, -0.22, 0.014],
                      [0.13, -0.28, 0.01],
                    ],
                    0.035,
                    0.02,
                  ),
                  O(
                    [
                      [0, -0.255, 0.012],
                      [0, -0.3, 0.03],
                      [0.005, -0.36, 0.05],
                      [0.01, -0.42, 0.04],
                    ],
                    0.07,
                    0.04,
                  ),
                ].map(Bt),
              );
            }),
            u,
            { outline: ge },
          ),
          0.5,
        ),
        'hair',
        [3, 2],
        0.5,
      ),
    ),
    r.add(Il(Lt(T0(cp(), o.t(V4), { outline: ge }), 0.55), 0.6)),
    r.add(Lt(T0(ip(), i, { outline: !1 }), 1)),
    r.add(he(Lt(T0(ep(), u, { outline: ws }), 0.6), 'hair', [4, 1.5], 0.6)),
    r.add(he(Lt(T0(np(), u, { outline: ws }), 0.5), 'hair', [3, 3], 0.6)),
    r.add(he(Lt(T0(op(), i, { outline: ge }), 1), 'engrave', [3, 4], 0.5)),
    r.add(T0(sp(), yo(2759696), { outline: !1 })));
  const m = [-1, 1].map((O) =>
      Fl(r, [O * 0.08, 0.44, -0.25], 2, [0.2], (W, B) => {
        W.add(
          he(
            Il(
              Lt(
                T0(
                  F4('rib' + B, {
                    w: (T) => (B ? 0.09 * (1 - 0.4 * nt(0.6, 1, T)) : 0.08 + 0.01 * T),
                    len: B ? 0.24 : 0.21,
                    th: 0.014,
                    curl: () => 0.012,
                    nv: f0(3, 2),
                    ns: f0(8, 5),
                  }),
                  o.t(ba),
                  { outline: ge },
                ),
                0.5,
              ),
              0.7,
            ),
            'border',
            [2, 1],
            0.6,
            wa,
          ),
        );
      }),
    ),
    $ = Fl(r, [0, 0.4, -0.2], f0(3, 2), [0.22, 0.22], (O, W) => {
      const B = 0.16 - W * 0.03,
        T = W === f0(2, 1),
        v = j0('chB|tail' + W, () =>
          m2(
            [w0(0, 0.03, 0), w0(0, -0.1, -0.02), w0(0, T ? -0.28 : -0.25, -0.005)],
            (U) => B * (1 - (T ? 0.85 : 0.2) * Math.pow(U, 1.4)),
            (U) => 0.07 * (1 - 0.4 * U),
            f0(6, 4),
            f0(5, 3),
            w0(0, -0.1, 0.4),
            wh(B, 0.07),
          ),
        );
      O.add(he(Lt(T0(v, u, { outline: ge }), 0.6), 'hair', [4, 1.5], 0.6));
    });
  (a.add(he(Lt(T0(lp(1.3), o.t(g2), { outline: ws }), 0.55), 'lamellar', [10, 14], 0.35)),
    a.add(Lt(T0(up(1.3), o.t(pi), { outline: ge }), 0.8)));
  const G = nl(1.3),
    N = G.getPointAt(1),
    Y = G.getTangentAt(1).normalize(),
    K = ic(new C());
  (K.position.copy(N),
    a.add(K),
    K.quaternion.setFromRotationMatrix(new Qa().lookAt(w0(0, 0, 0), Y.clone().negate(), w0(0, 1, 0))));
  const Z = K.quaternion.clone(),
    H = new C();
  (H.scale.setScalar(2),
    K.add(H),
    H.add(he(Lt(T0(hp(), o.t(g2), { outline: ws }), 0.55), 'lamellar', [6, 6], 0.35)),
    H.add(
      T0(
        j0('chB|eelMouth', () => Se(Rs(1, 10, 6), [0, -0.016, 0.08], null, [0.078, 0.026, 0.13])),
        yo(Ol),
        { outline: !1 },
      ),
    ),
    H.add(T0(Jl(0), o.t(vr), { outline: !1 })),
    H.add(Lt(T0(dp(), o.t(pi), { outline: ge }), 0.8)),
    H.add(T0(pp(), o.t(pi), { outline: !1 })));
  for (const O of [-1, 1])
    H.add(T0(Rs(1, 10, 6), d, { outline: !1, pos: [O * 0.074, 0.047, 0.06], scale: [0.026, 0.019, 0.03] }));
  const D = ic(new C());
  (D.position.set(0, -0.028, -0.04),
    H.add(D),
    D.add(he(Lt(T0(Se(fp(), [0, 0, 0.04]), o.t(Lh), { outline: ge }), 0.5), 'lamellar', [6, 6], 0.3)),
    D.add(T0(Se(Jl(1), [0, 0, 0.04]), o.t(vr), { outline: !1 })),
    D.add(
      T0(
        j0('chB|eelTongue', () => Se(Rs(1, 8, 5), [0, 0.006, 0.12], null, [0.05, 0.012, 0.1])),
        yo(Ol),
        { outline: !1 },
      ),
    ));
  const J = new C();
  (s.handR.add(J),
    (s.weaponR = J),
    J.add(e1(Lt(T0(Mp(), o.t(z4), { outline: ge }), 0.6), 'wood', [2, 6], 0.3)),
    J.add(he(Lt(T0(mp(), i, { outline: ge }), 1), 'engrave', [2, 4], 0.5)),
    J.add(Lt(T0(bp(), o.t(B4), { outline: ws }), 1)),
    J.add(T0(wp(), d, { outline: !1, cast: !1 })));
  const b0 = ic(new C());
  ((b0.position.y = Be - 0.08),
    J.add(b0),
    b0.add(T0(Rs(0.03, 10, 8), i, { outline: !1, pos: [0, -0.04, 0] })),
    b0.add(T0(U4('sp', 1.7, 0.04), f, { outline: ge, pos: [0, -0.05, 0] })));
  const e0 = new At();
  ((e0.position.y = sr), J.add(e0));
  const S0 = new At();
  return (
    S0.position.set(0, 0.26, 0.3),
    a.add(S0),
    (s.anchors.weaponTip = e0),
    (s.anchors.chest = S0),
    s.sec.push((O) => {
      const W = O.time + O.seed,
        B = I4(O),
        T = O.act ? O.actT / O.actDur : 0,
        v = Wl(O, 'spin', 0.1, 0.9),
        U = O.act === 'castUp' ? Wo(0.05, 0.35, T) * (1 - Wo(0.75, 0.95, T)) : 0,
        y = O.act === 'attack' ? Wo(0.35, 0.55, T) * (1 - Wo(0.75, 1, T)) : 0,
        X = Math.max(U, y, Wl(O, 'cast', 0.15, 0.85) * 0.7);
      (K.quaternion.copy(Z),
        K.rotateX(Math.sin(W * 1.3) * 0.08 - U * 0.55 + y * 0.35),
        K.rotateY(Math.sin(W * 0.9 + 1) * 0.1),
        K.rotateZ(Math.sin(W * 1.1) * 0.05),
        (D.rotation.x = 0.5 + Math.sin(W * 2.2) * 0.06 + X * 0.35));
      for (let L = 0; L < 2; L++)
        Ul(
          m[L],
          s.spinG,
          0.85,
          1 + B * 0.6 + Math.sin(W * 6 + L) * 0.06 * B,
          L ? 0.2 : -0.2,
          0.05,
          O,
          L,
          0.6 + B,
        );
      (Ul(
        $,
        s.spinG,
        0.8,
        0.15 + B * 0.8 + v * 0.3,
        Math.sin(W * 1.1) * 0.06 + v * 0.3,
        0.06,
        O,
        0.4,
        0.6 + B,
      ),
        b0.rotation.set(Math.sin(W * 2.3) * 0.15 + B * 0.3, 0, Math.sin(W * 1.7) * 0.12));
    }),
    x4(s, {
      styleObj: $p,
      radius: 1.1,
      pelvisY: wi,
      holdR: !0,
      holdL: !0,
      runHz: 1.2,
      stride: 0.6,
      lean: 0.8,
      bob: 1,
      kMul: 1,
      deadLift: 0.36,
      rest: Lp,
      opts: t,
      key:
        'chB_thunder' +
        (globalThis.__CHIBI_ITEMS ? '|t' + (globalThis.__chBT = (globalThis.__chBT || 0) + 1) : ''),
      runPose: xn({ SRX: -0.9, SRZ: 0.35, ERX: -1, WR: 0.9, SLX: -0.5, SLZ: 0.4, ELX: -1.2 }),
    })
  );
}
function Xp(t = {}) {
  return (I.begin(t) === 0 && I.begin({ ...t, detail: 'mid' }), Rp(t));
}
const {
    buildBiped: kp,
    finish: yp,
    geo: Ap,
    xf: Rn,
    part: G0,
    sph: yc,
    revolve: Kc,
    K: tn,
    basic: gs,
    basicHDR: Br,
    J: $2,
    outlineThin: te,
    outlineMed: Ao,
    torsoR: Th,
    TORSO_SZ: ns,
    hangDown: Eh,
    gl: pt,
    ss: W0,
    shapedSphere: J1,
    olk: Hn,
    pt: n1,
    ptRaw: Ge,
    HEAD_R: ol,
    onSurf: R2,
    headPt: Tp,
    torsoBandGeo: Ep,
    torsoStripGeo: vp,
    seamNormals: vh,
    sphPart: Vp,
    lockTube: X2,
    HAIR_UV: o1,
  } = I,
  Rt = Math.PI,
  De = Rt * 2,
  U0 = (t, e) => Ap('dhbWi|' + t, e),
  L0 = (t, e) => (I.LV === 2 ? t : e),
  p0 = (t, e, n) => new _(t, e, n),
  Zs = (t, e, n) => Math.exp(-(((t - e) / n) ** 2)),
  tu = (t, e) => Math.sign(t) * Math.pow(Math.abs(t), e),
  je = (t, e, n) => {
    const s = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return s * s * (3 - 2 * s);
  },
  gi = (t, e, n = 0.12, s = 0.85) =>
    t.act === e ? je(0, n, t.actT / t.actDur) * (1 - je(s, 1, t.actT / t.actDur)) : 0,
  eu = new _(),
  zr = new _(),
  k2 = 16051420,
  Gp = 11852996,
  Vh = 5941646,
  Gh = 2256476,
  Zp = 12900044,
  Bp = 16251122,
  uc = 14855228,
  nu = 10777376,
  Za = 726814,
  hc = 1849410,
  zp = 6079661,
  xi = 11451078,
  Yp = 9063e3,
  Yr = 1315356,
  Hp = 1842218,
  Np = 991784,
  Zh = 15852754,
  _p = 5926512,
  ou = 13617851,
  su = 2898722,
  Pp = 2269324,
  Ip = 1336924,
  Dp = 13819352,
  It = (t) => {
    const e = new ca(t);
    return [e.r, e.g, e.b];
  },
  q0 = (t, e, n) => [t[0] + (e[0] - t[0]) * n, t[1] + (e[1] - t[1]) * n, t[2] + (e[2] - t[2]) * n],
  i0 = {
    ivory: It(k2),
    jadeP: It(Gp),
    jade: It(Vh),
    jadeD: It(Gh),
    silv: It(Zp),
    white: It(Bp),
    gold: It(uc),
    tide: It(Za),
    tideL: It(hc),
    foam: It(zp),
    hair: It(Hp),
    hairW: It(Np),
    coral: It(Zh),
    coralR: It(_p),
    manta: It(Pp),
    mantaD: It(Ip),
    one: [1, 1, 1],
  },
  Kp = [i0.foam[0] / i0.tide[0], i0.foam[1] / i0.tide[1], i0.foam[2] / i0.tide[2]],
  Si = [0.45, 2, 1.45],
  Op = [1.05, 2.1, 1.65];
function Wp(t, e) {
  const n = Math.atan2(-t, e),
    s = W0(-0.02, 0.3, t);
  let o = 0.09 + 0.88 * s + 0.02 * Math.sin(n * 3 + 0.7);
  return (
    (o +=
      (0.05 + 0.16 * s) * Math.pow(Math.max(0, Math.sin(n * 6 + 1.3)), 5) +
      0.07 * Math.pow(Math.max(0, Math.sin(n * 11 + 0.2)), 6)),
    o
  );
}
function T1(t, e, n, s, o = 1) {
  const a = Wp(e, s),
    r = W0(a + 0.012, a - 0.012, n) * o,
    c = Math.atan2(e, s),
    i = q0(i0.tide, i0.tideL, 0.35 + 0.35 * Math.sin(n * 26 + c * 3) * Math.sin(c * 5 + n * 7));
  let l = q0(t, i, r);
  const u = Zs(n - a, -0.01, 0.022) * o;
  return ((l = q0(l, i0.foam, u * 0.45)), l);
}
function os(t, e) {
  const n = t.attributes.position,
    s = new Float32Array(n.count * 3);
  for (let o = 0; o < n.count; o++) s.set(e(n.getX(o), n.getY(o), n.getZ(o)), o * 3);
  return (t.setAttribute('vcol', new Q(s, 3)), t);
}
function au(t, e) {
  const n = t.geometry.clone();
  (os(n, e), (t.geometry = n));
  for (const s of t.children) s.userData.isOutline && (s.geometry = n);
  return t;
}
function Bh(t) {
  t.computeVertexNormals();
  const e = t.attributes.position,
    n = t.attributes.normal,
    s = new Map();
  for (let o = 0; o < e.count; o++) {
    const a =
      Math.round(e.getX(o) * 2e4) + ',' + Math.round(e.getY(o) * 2e4) + ',' + Math.round(e.getZ(o) * 2e4);
    let r = s.get(a);
    (r || ((r = [0, 0, 0, []]), s.set(a, r)),
      (r[0] += n.getX(o)),
      (r[1] += n.getY(o)),
      (r[2] += n.getZ(o)),
      r[3].push(o));
  }
  for (const o of s.values()) {
    if (o[3].length < 2) continue;
    const a = Math.hypot(o[0], o[1], o[2]) || 1;
    for (const r of o[3]) n.setXYZ(r, o[0] / a, o[1] / a, o[2] / a);
  }
  return t;
}
function ie(t) {
  let e = 0,
    n = 0;
  const s = { uv: !1, vcol: !1, olN: !1, olK: !1 };
  for (const p of t) {
    ((e += p.attributes.position.count), (n += p.index ? p.index.count : p.attributes.position.count));
    for (const M in s) s[M] = s[M] || !!p.attributes[M];
  }
  const o = new Float32Array(e * 3),
    a = new Float32Array(e * 3),
    r = s.uv ? new Float32Array(e * 2) : null,
    c = s.vcol ? new Float32Array(e * 3).fill(1) : null,
    i = s.olN ? new Float32Array(e * 3) : null,
    l = s.olK ? new Float32Array(e).fill(1) : null,
    u = e > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let f = 0,
    h = 0;
  for (const p of t) {
    p.attributes.normal || p.computeVertexNormals();
    const M = p.attributes.position,
      b = p.attributes.normal,
      x = p.attributes.uv,
      S = p.attributes.vcol,
      k = p.attributes.olN,
      A = p.attributes.olK,
      g = M.count;
    for (let m = 0; m < g; m++) {
      const $ = f + m;
      ((o[$ * 3] = M.getX(m)),
        (o[$ * 3 + 1] = M.getY(m)),
        (o[$ * 3 + 2] = M.getZ(m)),
        (a[$ * 3] = b.getX(m)),
        (a[$ * 3 + 1] = b.getY(m)),
        (a[$ * 3 + 2] = b.getZ(m)),
        r && x && ((r[$ * 2] = x.getX(m)), (r[$ * 2 + 1] = x.getY(m))),
        c && S && ((c[$ * 3] = S.getX(m)), (c[$ * 3 + 1] = S.getY(m)), (c[$ * 3 + 2] = S.getZ(m))));
      const G = k || b;
      (i && ((i[$ * 3] = G.getX(m)), (i[$ * 3 + 1] = G.getY(m)), (i[$ * 3 + 2] = G.getZ(m))),
        l && A && (l[$] = A.getX(m)));
    }
    if (p.index) {
      const m = p.index.array;
      for (let $ = 0; $ < m.length; $++) u[h + $] = m[$] + f;
      h += m.length;
    } else {
      for (let m = 0; m < g; m++) u[h + m] = f + m;
      h += g;
    }
    f += g;
  }
  const d = new A0();
  return (
    d.setAttribute('position', new Q(o, 3)),
    d.setAttribute('normal', new Q(a, 3)),
    r && d.setAttribute('uv', new Q(r, 2)),
    c && d.setAttribute('vcol', new Q(c, 3)),
    i && d.setAttribute('olN', new Q(i, 3)),
    l && d.setAttribute('olK', new Q(l, 1)),
    d.setIndex(new Q(u, 1)),
    d
  );
}
function zn(t, e, n, s, o, a = {}) {
  const c = new le(t, !1, 'centripetal').getSpacedPoints(s),
    i = [],
    l = [],
    u = [],
    f = [],
    h = new _(),
    d = new _(),
    p = new _(),
    M = a.centre || new _(),
    b = a.sq ?? 1,
    x = o + 1,
    S = a.uvU ?? 1;
  let k = 0;
  for (let m = 0; m <= s; m++) {
    const $ = m / s;
    (m && (k += c[m].distanceTo(c[m - 1])),
      h.subVectors(c[Math.min(s, m + 1)], c[Math.max(0, m - 1)]).normalize(),
      a.up ? d.copy(typeof a.up == 'function' ? a.up($) : a.up) : d.subVectors(c[m], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(0, 1, 0).addScaledVector(h, -h.y),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const G = e($),
      N = n($);
    for (let Y = 0; Y <= o; Y++) {
      const K = (Y / o) * De - Rt / 2,
        Z = tu(Math.cos(K), b) * G,
        H = tu(Math.sin(K), b) * N;
      if (
        (i.push(c[m].x + p.x * Z + d.x * H, c[m].y + p.y * Z + d.y * H, c[m].z + p.z * Z + d.z * H),
        l.push((Y / o) * S, k),
        a.col && u.push(...a.col($, K)),
        m < s && Y < o)
      ) {
        const D = m * x + Y,
          J = D + x;
        f.push(D, J, D + 1, D + 1, J, J + 1);
      }
    }
  }
  const A = (m, $, G, N) => {
    $ < 0 ? h.subVectors(c[1], c[0]).normalize() : h.subVectors(c[s], c[s - 1]).normalize();
    const Y = i.length / 3;
    (i.push(c[m].x + h.x * $ * G, c[m].y + h.y * $ * G, c[m].z + h.z * $ * G),
      l.push(0.5 * S, N),
      a.col && u.push(...a.col(m ? 1 : 0, 0)));
    for (let K = 0; K < o; K++) {
      const Z = m * x + K;
      $ < 0 ? f.push(Y, Z, Z + 1) : f.push(Y, Z + 1, Z);
    }
  };
  (A(0, -1, a.root ?? 0.002, 0), A(s, 1, a.tip ?? 0, k));
  const g = new A0();
  return (
    g.setAttribute('position', new F(i, 3)),
    g.setAttribute('uv', new F(l, 2)),
    a.col && g.setAttribute('vcol', new F(u, 3)),
    g.setIndex(f),
    Bh(g)
  );
}
function ia(t, e, n, s = {}) {
  const o = [],
    a = [],
    r = [],
    c = [],
    i = new _();
  for (let h = 0; h <= n; h++) {
    const d = h / n;
    for (let p = 0; p <= e; p++) {
      const M = p / e;
      (t(s.closedU && p === e ? 0 : M, d, i),
        o.push(i.x, i.y, i.z),
        a.push(M * (s.su ?? 1), d * (s.sv ?? 1)),
        s.col && r.push(...s.col(M, d, i)));
    }
  }
  let l = !!s.flip;
  if (s.inside) {
    const h = new _(),
      d = new _(),
      p = new _();
    (t(0.5, 0.5, h),
      t(0.5 + 0.5 / e, 0.5, d),
      t(0.5, 0.5 + 0.5 / n, p),
      (l = new _().crossVectors(p.sub(h), d.sub(h)).dot(h.clone().sub(s.inside)) < 0));
  }
  const u = e + 1;
  for (let h = 0; h < n; h++)
    for (let d = 0; d < e; d++) {
      const p = h * u + d,
        M = p + u;
      l ? c.push(p, p + 1, M, p + 1, M + 1, M) : c.push(p, M, p + 1, p + 1, M, M + 1);
    }
  const f = new A0();
  return (
    f.setAttribute('position', new F(o, 3)),
    f.setAttribute('uv', new F(a, 2)),
    s.col && f.setAttribute('vcol', new F(r, 3)),
    f.setIndex(c),
    Bh(f)
  );
}
function gr(t) {
  const e = t.index.array;
  for (let n = 0; n < e.length; n += 3) {
    const s = e[n + 1];
    ((e[n + 1] = e[n + 2]), (e[n + 2] = s));
  }
  return (t.computeVertexNormals(), t);
}
function Hr(t, e, n, s, o) {
  const a = [];
  let r = t;
  for (let c = 0; c < n; c++) {
    const i = $2(new C());
    (c === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -s[c - 1]),
      r.add(i),
      o(i, c),
      a.push(i),
      (r = i));
  }
  return a;
}
function ru(t, e, n, s, o, a, r, c = 0, i = 1) {
  const l = r.time + r.seed;
  Eh(t[0], e, n, s, o);
  for (let u = 1; u < t.length; u++)
    t[u].rotation.set(
      a * u * 0.5 + Math.sin(l * 2.3 - u * 0.9 + c) * 0.12 * i,
      0,
      Math.sin(l * 1.7 - u * 0.8 + c) * 0.1 * i,
    );
}
function Fp(t, e, n, s) {
  const o = Math.cos(s),
    a = Math.asin(Math.max(-1, Math.min(1, o * Math.sin(n)))),
    r = Math.atan2(-o * Math.cos(n), -Math.sin(s));
  Eh(t, e, 1, r, a);
}
function Up(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, je(0, 0.15, n) * (1 - je(0.8, 1, n)));
  }
  return e;
}
function Li(t, e, n, s, o, a, r, c, i = 3, l = 2) {
  return U0('strip|' + t, () => {
    const u = new Tt(1, 1, 1, l, I.LV === 2 ? i : 1, 1),
      f = u.attributes.position;
    for (let h = 0; h < f.count; h++) {
      const d = f.getX(h),
        p = f.getY(h),
        M = f.getZ(h),
        b = 0.5 - p,
        x = e + (n - e) * b;
      let S = -b * s;
      (b > 0.999 && c && (S += c * (1 - 2 * Math.abs(d))),
        f.setXYZ(h, d * x, S, M * o + a * x * (d * d * 4 - 0.33) * 0.25 - r * b * b));
    }
    return (u.computeVertexNormals(), u);
  });
}
const E1 = ol,
  Bs = ol * 0.92,
  v1 = ol * 0.96;
function zh(t) {
  const e = t.y / Bs,
    n = t.z / v1,
    s = W0(-0.15, -1, e),
    o = W0(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.15 + 0.1 * o) * s), n > 0)) {
    const a = W0(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.17);
    ((t.z += 0.022 * a), (t.y -= 0.016 * a));
  }
  return (
    n < 0.2 && (t.z -= 0.035 * s * W0(0.2, -0.7, n)),
    (t.y -= 0.034 * W0(-0.55, -1, e) * W0(-0.4, 0.5, n)),
    t
  );
}
function Ft(t, e, n) {
  const s = E1 * Math.cos(e) * Math.sin(t),
    o = Bs * Math.sin(e),
    a = v1 * Math.cos(e) * Math.cos(t),
    r = zh(p0(s, o, a)),
    c = p0(s / (E1 * E1), o / (Bs * Bs), a / (v1 * v1)).normalize();
  return r.addScaledVector(c, n);
}
function Nr(t, e, n, s, o, a = 0.12, r = 0) {
  return X2(
    t.map(([c, i, l]) => Ft(c, i, l)),
    (c) => e * (1 - (1 - a) * Math.pow(c, 1.3)) * (0.75 + 0.25 * Math.min(1, c * 5)),
    (c) => n * (1 - 0.7 * c),
    s,
    o,
    void 0,
    r,
  );
}
const Os = (t, e, n = 0) => p0(...Tp(t, e, n));
function cu(t) {
  const e = J1(L0(8, 6), L0(6, 5), (n, s, o) => {
    let a = n * 0.03,
      r = s * 0.078 - 0.012 * W0(-0.3, -1, s),
      c = o * 0.06 * (1 - 0.25 * W0(0, -1, s));
    return (n > 0 && (a -= 0.024 * Math.max(0, 1 - (s * s + o * o) * 1.25)), [a, r, c]);
  });
  return (
    t < 0 && (e.scale(-1, 1, 1), gr(e)),
    e.rotateY(t * -0.38),
    e.translate(t * 0.395, -0.05, -0.025),
    e.computeVertexNormals(),
    e
  );
}
function Cp() {
  return U0('head', () => {
    const t = J1(L0(22, 14), L0(14, 10), (e, n, s) => zh(p0(e * E1, n * Bs, s * v1)).toArray());
    return ie([t, cu(-1), cu(1)]);
  });
}
function Sa(t, e, n, s = 0, o = 1) {
  return J1(L0(12, 8), L0(6, 4), (a, r, c) => {
    const i = Math.pow(Math.max(0, 1 - a * a), 0.6);
    return [a * t, r * e * i + s * e * Math.max(0, a * o) ** 2, c * n];
  });
}
function jp(t, e, n = 0) {
  const s = [],
    o = [],
    a = t.length - 1;
  for (let c = 0; c <= a; c++) {
    const i = t[Math.max(0, c - 1)],
      l = t[Math.min(a, c + 1)];
    let u = l[0] - i[0],
      f = l[1] - i[1];
    const h = Math.hypot(u, f) || 1;
    ((u /= h), (f /= h));
    const d = e(c / a) / 2;
    if ((s.push(t[c][0] - f * d, t[c][1] + u * d, n, t[c][0] + f * d, t[c][1] - u * d, n), c)) {
      const p = (c - 1) * 2,
        M = p + 1,
        b = c * 2,
        x = b + 1;
      o.push(M, x, p, p, x, b);
    }
  }
  const r = new A0();
  return (r.setAttribute('position', new F(s, 3)), r.setIndex(o), r.computeVertexNormals(), r);
}
function iu(t, e, n = 0.006) {
  return U0('stroke|' + t, () => {
    const s = [],
      o = [],
      a = I.LV === 2,
      r = p0(0, 0, 0),
      c = p0(0, 0, 0),
      i = p0(0, 0, 0),
      l = p0(0, 0, 0),
      u = p0(0, 0, 0);
    for (const h of e) {
      const d = new le(
          h.p.map(([S, k]) => p0(S, k, 0)),
          !1,
          'centripetal',
        ),
        p = a ? Math.max(6, h.p.length * 3) : Math.max(3, h.p.length),
        M = d.getSpacedPoints(p),
        b = s.length / 3,
        x = M.map((S) => Os(S.x, S.y, n));
      for (let S = 0; S <= p; S++) {
        const k = S / p,
          A =
            ((h.w[0] + (h.w[1] - h.w[0]) * k) *
              Math.pow(Math.min(1, k / 0.18 + 0.15, (1 - k) / 0.25 + 0.1), 0.6)) /
            2;
        if (
          (i
            .copy(Os(M[S].x, M[S].y, n + 0.01))
            .sub(x[S])
            .normalize(),
          l.subVectors(x[Math.min(p, S + 1)], x[Math.max(0, S - 1)]).normalize(),
          u.crossVectors(i, l).normalize().multiplyScalar(A),
          s.push(x[S].x - u.x, x[S].y - u.y, x[S].z - u.z, x[S].x + u.x, x[S].y + u.y, x[S].z + u.z),
          S)
        ) {
          const g = b + (S - 1) * 2,
            m = g + 1,
            $ = g + 2,
            G = g + 3;
          (r.set(s[m * 3] - s[g * 3], s[m * 3 + 1] - s[g * 3 + 1], s[m * 3 + 2] - s[g * 3 + 2]),
            c.set(s[$ * 3] - s[g * 3], s[$ * 3 + 1] - s[g * 3 + 1], s[$ * 3 + 2] - s[g * 3 + 2]),
            r.cross(c).dot(i) > 0 ? o.push(g, m, $, m, G, $) : o.push(g, $, m, m, $, G));
        }
      }
    }
    const f = new A0();
    return (f.setAttribute('position', new F(s, 3)), f.setIndex(o), f.computeVertexNormals(), f);
  });
}
function qp() {
  return U0('nose', () => {
    const t = Os(0, -0.105, -0.004),
      e = Os(0, -0.065, -0.008),
      n = zn(
        [e, e.clone().lerp(t, 0.5), t],
        () => 0.01,
        () => 0.007,
        3,
        L0(6, 4),
        { centre: p0(0, -0.09, 0) },
      );
    return ie([n, Rn(yc(0.015, L0(10, 6), L0(7, 5)), t.toArray(), null, [1.15, 0.75, 0.85])]);
  });
}
function Jp() {
  const t = (e, n, s, o) => {
    const a = new At();
    return (R2(a, n, s, o, 0), a.updateMatrix(), e.applyMatrix4(a.matrix));
  };
  return U0('lips', () =>
    ie([
      t(
        J1(L0(10, 7), L0(5, 4), (e, n, s) => [
          e * 0.036,
          n * 0.0035 * (1 - 0.5 * e * e) + 0.001 * e * e - 0.0015 * Math.exp(-((e / 0.2) ** 2)),
          s * 0.006,
        ]),
        0,
        -0.202,
        0.002,
      ),
      t(
        J1(L0(10, 7), L0(5, 4), (e, n, s) => [e * 0.026, n * 0.0055 * (1 - 0.5 * e * e), s * 0.007]),
        0,
        -0.214,
        0.002,
      ),
    ]),
  );
}
const _o = -1;
function Qp(t) {
  return (
    0.025 +
    0.03 * Math.sin(t * 31 + 0.5) * Math.sin(t * 13) +
    0.022 * (Math.abs(((((t * 18) % 1) + 1) % 1) - 0.5) - 0.25) * 4
  );
}
const lu = -0.16,
  t6 = 0.33;
function e6(t, e, n, s = 0.016) {
  const o = 0.035 * Math.pow(Math.max(0, Math.sin(t * 9.5 + 0.4)), 3) * (1 - t * 0.6),
    a = lu - o + e * (t6 - lu + o),
    r = E1 * Math.sqrt(Math.max(0, 1 - (a / Bs) ** 2)) * 0.95,
    c = -r,
    i = Math.min(Qp(a), r),
    l = c + t * (i - c);
  return n.copy(Os(_o * l, a, s + 0.004 * Math.sin(Rt * t)));
}
function n6() {
  return U0('mask', () =>
    ia((t, e, n) => e6(t, e, n), L0(12, 7), L0(12, 7), { inside: p0(0, 0, 0), su: 2, sv: 2 }),
  );
}
function o6() {
  return U0('cracks', () => {
    const t = [
        [
          [0.02, 0.26],
          [-0.04, 0.2],
          [-0.07, 0.14],
          [-0.13, 0.12],
          [-0.2, 0.06],
        ],
        [
          [-0.07, 0.14],
          [-0.06, 0.06],
        ],
        [
          [-0.3, -0.02],
          [-0.23, -0.06],
          [-0.2, -0.12],
          [-0.14, -0.14],
        ],
        [
          [-0.23, 0.22],
          [-0.28, 0.13],
          [-0.34, 0.1],
        ],
      ],
      e = [];
    for (const n of t) {
      const s = n.map(([o, a]) => Os(_o * o, a, 0.024));
      e.push(
        zn(
          s,
          (o) => 0.006 * (1 - 0.6 * o) + 0.002,
          () => 0.004,
          L0(6, 3),
          3,
          { centre: p0(0, 0, 0) },
        ),
      );
    }
    return ie(e);
  });
}
function s6() {
  return U0('crest', () => {
    const t = [],
      e = (n, s, o, a) => {
        const r = Os(_o * n, s, 0),
          c = [
            r,
            r.clone().add(p0(_o * -0.04 * o, 0.1 * o, 0)),
            r.clone().add(p0(_o * -0.1 * o, 0.2 * o, -0.04 * o)),
            r.clone().add(p0(_o * -0.2 * o, 0.24 * o, -0.08 * o)),
            r.clone().add(p0(_o * -0.26 * o, 0.18 * o, -0.06 * o)),
            r.clone().add(p0(_o * -0.24 * o, 0.12 * o, -0.02 * o)),
          ];
        t.push(
          zn(
            c,
            (i) => (0.07 * Math.pow(1 - i, 0.8) + 0.006) * a,
            (i) => (0.038 * Math.pow(1 - i, 0.8) + 0.005) * a,
            L0(10, 5),
            L0(7, 4),
            { up: p0(0, 0, 1), tip: 0.01, col: (i) => q0(i0.one, Kp, W0(0.55, 0.95, i) * 0.75) },
          ),
        );
      };
    return (e(-0.14, 0.3, 1.1, 1.1), I.LV === 2 && e(-0.28, 0.24, 0.75, 0.85), ie(t));
  });
}
const a6 = [
  [-1, -0.155, 0.4, -0.07],
  [1, 0.155, 0.4, -0.09],
];
function r6() {
  return U0('hair', () => {
    const t = I.LV === 2,
      e = t ? 5 : 4,
      n = t ? 5 : 4,
      s = [
        Rn(
          Vp(0.45, L0(22, 12), L0(10, 6), 0, De, 0, Rt * 0.53, 10, 3, 12, 5),
          [0, 0.005, -0.014],
          [-0.5, 0, 0],
          [1, 0.92, 0.96],
        ),
      ],
      o = 0.45,
      a = [1],
      r = (l, u) => {
        (s.push(l), a.push(u));
      };
    for (const l of [-1, 1])
      (r(
        Nr(
          [
            [l * 0.05, 1.32, 0.022],
            [l * 0.24, 1.05, 0.03],
            [l * 0.48, 0.74, 0.034],
            [l * 0.68, 0.42, 0.026],
          ],
          0.24,
          0.05,
          e,
          n,
          0.2,
          o1(0.26, 0.05),
        ),
        o,
      ),
        r(
          Nr(
            [
              [l * 0.34, 1.25, 0.022],
              [l * 0.68, 0.95, 0.03],
              [l * 0.9, 0.55, 0.032],
              [l * 1, 0.18, 0.024],
            ],
            0.27,
            0.05,
            e,
            n,
            0.22,
            o1(0.27, 0.05),
          ),
          o,
        ),
        t &&
          r(
            Nr(
              [
                [l * 1.42, 0.3, 0.018],
                [l * 1.62, 0.78, 0.024],
                [l * 1.9, 1.1, 0.022],
                [l * 2.2, 1.3, 0.016],
              ],
              0.34,
              0.042,
              e,
              n,
              0.4,
              o1(0.34, 0.042),
            ),
            o * 0.6,
          ));
    {
      const u = Ft(-0.98, 0.8, 0.026),
        f = Ft(-1 * 1.1, 0.3, 0.036),
        h = Ft(-1 * 1.16, -0.25, 0.044),
        d = Ft(-1 * 1.2, -0.62, 0.055),
        p = p0(d.x * 1, d.y - 0.2, d.z * 0.95 + 0.04),
        M = p0(d.x * 0.98 - 0.01, d.y - 0.46, d.z * 0.9 + 0.07);
      r(
        X2(
          t ? [u, f, h, d, p, M] : [u, h, p, M],
          (b) => 0.1 * (1 - 0.7 * b ** 1.3) * (0.8 + 0.2 * Math.min(1, b * 6)),
          (b) => 0.036 * (1 - 0.45 * b),
          t ? 12 : 5,
          n,
          p0(0, -0.12, -0.42),
          o1(0.1, 0.034),
        ),
        o,
      );
    }
    for (const [l, u, f] of t
      ? [
          [0, 0, 0.078],
          [0.18, 0.1, 0.064],
          [-0.16, 0.16, 0.058],
          [0.36, 0.04, 0.06],
        ]
      : [
          [0, 0, 0.09],
          [0.24, 0.1, 0.07],
        ]) {
      const d = Ft(1 * (0.98 + l), 0.8, 0.026),
        p = Ft(1 * (1.1 + l), 0.3, 0.036),
        M = Ft(1 * (1.16 + l), -0.25, 0.044),
        b = Ft(1 * (1.22 + l), -0.62, 0.05),
        x = p0(b.x * 1.03, b.y - 0.18 - u, b.z * 0.95 + 0.01),
        S = p0(b.x * 1.05, b.y - 0.4 - u, b.z * 0.92 + 0.02);
      r(
        X2(
          t ? [d, p, M, b, x, S] : [d, M, x, S],
          (k) => f * (1 - 0.8 * k ** 1.2) * (0.8 + 0.2 * Math.min(1, k * 6)),
          (k) => 0.03 * (1 - 0.5 * k),
          t ? 12 : 5,
          n,
          p0(0, -0.12, -0.42),
          o1(f, 0.03),
        ),
        o * 0.8,
      );
    }
    for (const l of t ? [Rt - 0.42, Rt + 0.42] : [Rt])
      r(
        Nr(
          [
            [l, -0.62, 0.012],
            [l, -0.1, 0.02],
            [l, 0.5, 0.022],
            [l * 0.5 + Rt * 0.5, 1.02, 0.016],
          ],
          t ? 0.4 : 0.52,
          0.04,
          e,
          n,
          0.45,
          o1(0.4, 0.04),
        ),
        o * 0.4,
      );
    const c = s.map((l) => l.attributes.position.count);
    for (const l of s)
      l.attributes.uv || l.setAttribute('uv', new Q(new Float32Array(l.attributes.position.count * 2), 2));
    const i = ie(s);
    {
      const l = i.attributes.position,
        u = i.attributes.normal,
        f = [0, 0.04, -0.02];
      i.setAttribute('olN', u.clone());
      for (let h = 0; h < l.count; h++)
        (eu.set((l.getX(h) - f[0]) / E1, (l.getY(h) - f[1]) / Bs, (l.getZ(h) - f[2]) / v1).normalize(),
          zr.set(u.getX(h), u.getY(h), u.getZ(h)).lerp(eu, 0.7).normalize(),
          u.setXYZ(h, zr.x, zr.y, zr.z));
    }
    {
      const l = new Float32Array(i.attributes.position.count);
      let u = 0;
      (c.forEach((f, h) => {
        (l.fill(a[h], u, u + f), (u += f));
      }),
        i.setAttribute('olK', new Q(l, 1)));
    }
    return os(i, (l, u, f) => {
      const h = Math.atan2(Math.hypot(l, f), u - 0.05),
        d = W0(0.5, 0.58, h) * W0(0.92, 0.84, h) * (u < 0.5 ? 1 : 0),
        p = q0(i0.hair, i0.hairW, W0(-0.06, 0.12, l)),
        M = 1 + 1.5 * d;
      return [p[0] * M, p[1] * M * 1.04, p[2] * M * 1.12];
    });
  });
}
function c6() {
  return U0('loops', () => {
    const t = [],
      e = I.LV === 2;
    for (const [n, s, o, a] of a6) {
      const r = n > 0 ? 0.098 : 0.106,
        c = n * 0.32,
        i = 0.28,
        l = [],
        u = e ? 12 : 7;
      for (let f = 0; f <= u; f++) {
        const h = 0.5 + (f / u) * (De - 1),
          d = n * Math.sin(h) * r,
          p = r * (1 - Math.cos(h)) * 1.08,
          M = -d * Math.sin(c) + p * Math.cos(c);
        l.push(p0(s + d * Math.cos(c) + p * Math.sin(c), o + M * Math.cos(i), a - M * Math.sin(i)));
      }
      (l[0].set(s - n * 0.03, o - 0.03, a + 0.01),
        l[u].set(s + n * 0.03, o - 0.03, a - 0.01),
        t.push(
          zn(
            l,
            (f) => 0.062 * (0.75 + 0.3 * Math.sin(Rt * f)),
            (f) => 0.042 * (0.8 + 0.25 * Math.sin(Rt * f)),
            e ? 16 : 8,
            e ? 6 : 4,
            {
              up: p0(0, 0, 1),
              sq: 0.85,
              col: (f, h) => {
                const d =
                    1 + 1.2 * Math.pow(Math.max(0, Math.sin(h)), 6) * (0.6 + 0.4 * Math.sin(f * Rt * 3)),
                  p = n > 0 ? q0(i0.hair, i0.hairW, 0.8) : i0.hair;
                return [p[0] * d, p[1] * d * 1.04, p[2] * d * 1.12];
              },
            },
          ),
        ));
    }
    return ie(t);
  });
}
function i6() {
  return U0('diadem', () => {
    const t = [],
      e = I.LV === 2,
      n = [];
    for (let c = 0; c <= 6; c++) {
      const i = -0.55 + (c / 6) * 1.1;
      n.push(Ft(i, 1.02 - 0.12 * Math.abs(i), 0.035));
    }
    t.push(
      zn(
        n,
        () => 0.036,
        () => 0.014,
        e ? 12 : 6,
        5,
        { centre: p0(0, 0.05, -0.02) },
      ),
    );
    const s = Ft(0, 1.08, 0.03),
      o = 1.05,
      a = e ? 14 : 8,
      r = ia(
        (c, i, l) => {
          const u = -o + c * 2 * o,
            f = 1 - 0.07 * Math.abs(Math.sin(c * Rt * 3.5)) * i,
            h = 0.035 + i * (0.15 * f - 0.035);
          return l.set(Math.sin(u) * h, Math.cos(u) * h, 0.006 * (Math.round(c * a) % 2 ? 1 : -1) * i);
        },
        a,
        2,
        {},
      );
    for (const c of [r, gr(r.clone())]) (c.rotateX(-0.32), c.translate(s.x, s.y - 0.01, s.z), t.push(c));
    if (e)
      for (let c = 0; c <= 6; c++) {
        const i = -o + (c / 6) * 2 * o,
          l = p0(Math.sin(i), Math.cos(i), 0).applyAxisAngle(p0(1, 0, 0), -0.32);
        t.push(
          zn(
            [s.clone(), s.clone().addScaledVector(l, 0.16)],
            (u) => 0.012 * (1 - 0.5 * u),
            () => 0.012,
            2,
            3,
            { up: p0(0, 0, 1) },
          ),
        );
      }
    t.push(Rn(yc(0.026, L0(10, 6), L0(7, 5)), Ft(0, 1.06, 0.05).toArray(), null, [1, 1, 0.8]));
    {
      const c = Ft(-1.2, -0.62, 0.055);
      t.push(
        Rn(
          new aa(0.036, 0.014, L0(6, 3), L0(12, 6)),
          [c.x, c.y - 0.17, c.z * 0.95 + 0.035],
          [Rt / 2, 0, 0],
          [1, 1, 1.6],
        ),
      );
    }
    return ie(t);
  });
}
function V1(t, e, n, s, o, a, r, c = 2) {
  const i = e.clone().normalize(),
    l = p0(-i.y, i.x, 0.3).normalize(),
    u = [
      t.clone().addScaledVector(i, -0.02),
      t
        .clone()
        .addScaledVector(i, n * 0.5)
        .addScaledVector(l, n * 0.08 * r),
      t.clone().addScaledVector(i, n),
    ];
  if (
    (o.push(
      zn(
        u,
        (f) => s * (1 - 0.55 * f) + 0.003,
        (f) => s * (1 - 0.55 * f) + 0.003,
        L0(3, 2),
        4,
        {
          up: p0(0, 0, 1),
          tip: s * 0.5,
          col: (f) =>
            a === 0 && f < 0.3 ? q0(i0.coralR, i0.coral, f / 0.3) : q0(i0.coral, [1, 0.9, 0.82], 0.5 * f),
        },
      ),
    ),
    a < c)
  ) {
    const f = t.clone().addScaledVector(i, n * 0.92),
      h = a === 0 ? 3 : 2;
    for (let d = 0; d < h; d++) {
      const p = h === 3 ? d - 1 : d ? 1 : -1,
        M = i
          .clone()
          .applyAxisAngle(p0(0, 0, 1), p * 0.62 + 0.1 * r)
          .add(p0(0, 0, (d - 0.5) * 0.5 * r))
          .normalize();
      V1(f, M, n * (0.62 - 0.08 * Math.abs(p)), s * 0.62, o, a + 1, -r, c);
    }
  }
}
function l6() {
  return U0('coralHead', () => {
    const t = [],
      e = I.LV === 2,
      n = (s, o) => Ft(s, o, 0.03);
    return (
      V1(n(0.9, 1), p0(0.75, 0.9, 0.1), 0.12, 0.026, t, 0, -1, e ? 2 : 1),
      V1(n(1.4, 0.72), p0(1, 0.5, -0.1), 0.1, 0.024, t, 0, 1, e ? 2 : 1),
      e && V1(n(0.5, 1.15), p0(0.4, 1, -0.3), 0.09, 0.022, t, 1, -1),
      ie(t)
    );
  });
}
function uu(t, e) {
  return U0('barn|' + t, () => {
    const n = [];
    for (const [s, o, a] of e) {
      const r = Kc(
        [
          [0.036, 0],
          [0.026, 0.028],
          [0.015, 0.034],
          [0.01, 0.024],
          [0, 0.022],
        ],
        5,
        0,
        De,
        !0,
      );
      r.scale(a, a, a);
      const c = r.attributes.position,
        i = new Float32Array(c.count * 3);
      for (let l = 0; l < c.count; l++) {
        const u = Math.hypot(c.getX(l), c.getZ(l)) / a,
          f = c.getY(l) / a,
          h = u < 0.017 && f > 0.02 ? 0.12 : 1 - 0.25 * W0(0.03, 0, f);
        i.set([h, h, h * 0.98], l * 3);
      }
      (r.setAttribute('vcol', new Q(i, 3)),
        r.applyQuaternion(new Kt().setFromUnitVectors(p0(0, 1, 0), o.clone().normalize())),
        r.translate(s.x, s.y, s.z),
        n.push(r));
    }
    return ie(n);
  });
}
const Ba = 0.94,
  Po = 0.47,
  ss = { rT: 0.27, rB: 0.56, h: 0.5 },
  hu = [0.05, -0.07],
  u6 = (t, e) =>
    (ss.rT + (ss.rB - ss.rT) * (0.25 * e + 0.75 * e ** 1.5)) *
    (1 + 0.085 * e ** 1.2 * Math.sin(t * 7 + 0.3) + 0.02 * e * e * Math.sin(t * 13 + 1)),
  h6 = (t, e) => 0.05 * Math.max(0, -Math.cos(t)) * e;
function fu(t, e) {
  const n = [],
    s = [],
    o = [],
    a = [],
    r = e + 1;
  for (const l of t) {
    if (!l) continue;
    const [u, f, h, d, p = 1] = l;
    for (let M = 0; M <= e; M++) {
      const b = (M / e) * De,
        x = u6(b, u) + f,
        S = u * u;
      (n.push(Math.sin(b) * x + hu[0] * S, -u * ss.h - h6(b, u) + h, Math.cos(b) * x * ns + hu[1] * S),
        o.push((b * (ss.rT + ss.rB)) / 2, d),
        a.push(p));
    }
  }
  let c = 0;
  for (let l = 0; l < t.length - 1; l++)
    if (t[l]) {
      if (t[l + 1])
        for (let u = 0; u < e; u++) {
          const f = c * r + u,
            h = f + r;
          s.push(f, h, f + 1, f + 1, h, h + 1);
        }
      c++;
    }
  const i = new A0();
  return (
    i.setAttribute('position', new F(n, 3)),
    i.setAttribute('uv', new F(o, 2)),
    i.setIndex(s),
    i.computeVertexNormals(),
    vh(i),
    a.some((l) => l !== 1) && i.setAttribute('olK', new F(a, 1)),
    i
  );
}
const f6 = (t, e, n, s = -0.03) => [
  ...(n ? [t, (t + e) / 2, e] : [t, e]).map((o) => [
    o,
    0.004 + 0.008 * Math.sin((Rt * (o - t)) / (e - t)),
    0,
    (o - t) * 2,
    1,
  ]),
  null,
  [e, 0.004, 0, 0.3, 1],
  [e, s, 0.003, 0.36, 0.5],
  null,
  [e, s, 0.003, 0.36, 0.5],
  [e - 0.08, s, 0, 0.42, 0],
];
function d6(t) {
  const e = t.attributes.position,
    n = new Float32Array(e.count * 3);
  for (let s = 0; s < e.count; s++) {
    const o = e.getX(s),
      a = e.getZ(s) / ns,
      r = Math.hypot(o, a) || 1,
      c = Math.hypot(1, 0.12);
    n.set([o / r / c, -0.12 / c, (a / r / c) * ns], s * 3);
  }
  return (t.setAttribute('olN', new Q(n, 3)), t);
}
const y2 = Po + 0.05;
function p6(t) {
  const e = W0(y2, 0.04, t);
  return e < 0.45 ? q0(i0.jadeP, i0.jade, e / 0.45) : q0(i0.jade, i0.jadeD, (e - 0.45) / 0.55);
}
function du(t) {
  return U0('skirt|' + t, () => {
    const e = I.LV === 2,
      n = L0(32, 18);
    let s;
    if (t === 'body') {
      const o = L0(5, 3);
      s = fu(
        Array.from({ length: o + 1 }, (a, r) => {
          const c = (r / o) * 0.9;
          return [c, 0, 0, c * ss.h];
        }),
        n,
      );
    } else s = d6(fu(f6(0.9, 1, e), n));
    return os(s, (o, a, r) => {
      const c = Math.atan2(o, r / ns),
        i = Math.min(1, -a / ss.h),
        l = 1 - 0.18 * i * (0.5 - 0.5 * Math.sin(c * 7 + 0.3)),
        u = t === 'body' ? Zs(c, -0.42, 0.16) * W0(0.1, 0.4, i) : 0,
        f = T1(q0(p6(y2 + a), i0.ivory, u * 0.8), o, y2 + a, r);
      return [f[0] * l, f[1] * l, f[2] * l];
    });
  });
}
function M6(t, e, n, s) {
  const o = Math.atan2(t, n),
    a = Math.pow(Math.max(0, -Math.cos(o)), 1.2),
    r = W0(0, -0.17, e),
    c = 1 + 0.06 * r * Math.sin(o * 7 + 0.6),
    i = s ? 0.06 * r * Math.pow(Math.max(0, Math.sin(o * 5 + 1)), 3) : 0;
  return [t * c, e - 0.11 * a * r - i, n * c - 0.03 * a * r];
}
const Nn = { r: 0.16, y: -0.19, rho: 0.016 };
function $i(t, e) {
  return U0('slv|' + t + e, () => {
    const n = I.LV === 2,
      s = L0(13, 9),
      o = e > 0;
    let a;
    if (t === 'outer')
      a = n
        ? [
            [Nn.r, Nn.y + 0.002],
            [0.145, -0.14],
            [0.123, -0.095],
            [0.104, -0.05],
            [0.09, -0.01],
            [0.078, 0.02],
            [0.058, 0.04],
            [0, 0.05],
          ]
        : [
            [Nn.r, Nn.y + 0.002],
            [0.123, -0.095],
            [0.095, -0.015],
            [0.07, 0.03],
            [0, 0.05],
          ];
    else if (t === 'lining')
      a = [
        [0.07, -0.02],
        [0.098, -0.075],
        [0.12, -0.125],
        [Nn.r - 0.013, Nn.y],
      ];
    else {
      a = [];
      const i = n ? 6 : 4;
      for (let l = 0; l <= i; l++) {
        const u = -Rt + (l / i) * De;
        a.push([Nn.r + Nn.rho * Math.cos(u), Nn.y + Nn.rho * 1.1 * Math.sin(u)]);
      }
    }
    const r = Kc(a, s, 0, De, !0),
      c = r.attributes.position;
    for (let i = 0; i < c.count; i++) {
      const l = M6(c.getX(i), c.getY(i), c.getZ(i), o);
      c.setXYZ(i, l[0], l[1], l[2]);
    }
    return (
      r.computeVertexNormals(),
      vh(r),
      os(r, (i, l, u) => {
        const f = Po + 0.26 + l,
          h = e * 0.33 + i;
        if (t === 'lining') {
          const b = 0.65 + 0.35 * W0(0, -0.16, l),
            x = e < 0 ? i0.ivory : q0(i0.tide, i0.tideL, 0.4);
          return [x[0] * b, x[1] * b, x[2] * b];
        }
        if (t === 'hem') return e < 0 ? i0.jadeD : q0(i0.tide, i0.foam, 0.25);
        const d = e < 0 ? q0(i0.jadeP, i0.white, 0.15 + 0.3 * W0(-0.02, 0.04, l)) : i0.jadeP,
          p = 1.03 - 0.1 * W0(-0.02, -0.2, l),
          M = e < 0 ? q0(d, i0.jade, 0.35 * W0(-0.05, -0.18, l)) : T1(d, h, f - 0.6, u, 1);
        return [M[0] * p, M[1] * p, M[2] * p];
      })
    );
  });
}
function m6() {
  return U0('sash', () => {
    const t = L0(22, 12),
      e = Th(0.1, Ba) / Math.cos(Rt / t) + 0.004,
      n = Kc(
        [
          [e - 0.004, -0.06],
          [e + 0.008, -0.048],
          [e + 0.013, -0.015],
          [e + 0.013, 0.015],
          [e + 0.008, 0.048],
          [e - 0.004, 0.06],
        ],
        L0(28, 12),
        0,
        De,
        !0,
      );
    return os(n, (s, o, a) => T1(i0.silv, s, Po + 0.1 + o, a * ns, 1));
  });
}
const Oc = 0.76,
  Yh = (t) => 0.33 - 0.44 * Math.max(0, t - 0.12) - 0.13 * W0(0.65, 1, t),
  Hh = (t) => -0.38 + 0.36 * Math.pow(t, 1.2) - 0.17 * W0(0.65, 1, t),
  Ac = (t) => (Yh(t) + Hh(t)) / 2,
  Nh = (t) => (Yh(t) - Hh(t)) / 2 + 0.003,
  sl = (t) => -0.07 * t * t * t,
  b6 = (t) => 0.012 + 0.072 * Math.exp(-((t / 0.27) ** 2)),
  G1 = 0.3;
function _h(t, e, n, s = 1) {
  const o = Math.min(1, Math.abs(t)),
    a = Math.cos(e),
    r = Math.sin(e),
    c = Ac(o),
    i = Nh(o) * s,
    u = b6(o) * s * (r > 0 ? 1.15 : 0.8) * (1 - 0.3 * a * a * 0) * r + sl(o) + 0.02 * o * Math.max(0, a);
  return n.set(t * Oc, u, c + i * a);
}
function Ph(t, e) {
  const n = Math.sin(e),
    s = Math.cos(e),
    o = Math.abs(t.x),
    a = Math.min(1, o / Oc),
    r = t.z,
    c = Math.max(
      W0(0.55, 0.9, s) * W0(0.1, 0.3, a),
      W0(0.8, 0.95, -s) * W0(0.3, 0.6, a) * 0.5,
      W0(0.82, 0.96, a),
    );
  if (n >= -0.05) {
    let f = q0(i0.manta, i0.mantaD, 0.55 * Zs(o, 0, 0.12));
    const h = 0.13 - 0.45 * o,
      d = W0(0.06, 0.035, Math.abs(r - h)) * W0(0.05, 0.1, o) * W0(0.52, 0.4, o);
    return ((f = q0(f, [0.93, 0.98, 0.94], d)), (f = q0(f, [0.9, 0.97, 0.9], c * 0.95)), f);
  }
  let i = q0(i0.white, i0.silv, W0(0.35, 0.85, a));
  const l =
    o > 0.07 && o < 0.13 && r > -0.04 && r < 0.16
      ? Math.pow(Math.max(0, Math.sin(((r + 0.04) / 0.2) * Rt * 5)), 8) * W0(0.13, 0.11, o)
      : 0;
  i = q0(i, [0.1, 0.25, 0.24], l * 0.85);
  const u = Math.max(
    Zs(Math.hypot(o - 0.12, r + 0.12), 0, 0.022),
    Zs(Math.hypot(o - 0.05, r + 0.17), 0, 0.016),
  );
  return ((i = q0(i, [0.16, 0.3, 0.3], u * 0.8)), (i = q0(i, i0.manta, c * 0.55)), i);
}
function w6() {
  return U0('mBody', () =>
    ia((t, e, n) => _h(-0.33 + 0.66 * e, t * De, n), L0(20, 12), L0(8, 4), {
      closedU: !0,
      inside: p0(0, 0, 0.05),
      col: (t, e, n) => Ph(n, t * De),
      su: 2,
      sv: 1,
    }),
  );
}
function g6(t) {
  return U0('mWing' + t, () => {
    const e = t * G1 * Oc,
      n = Ac(G1),
      s = sl(G1),
      o = (c) => 0.9 + 0.2 * W0(0.27, 0.33, c) - 0.1 * W0(0.33, 0.44, c),
      a = (c) => 0.27 + (1 - 0.27) * Math.pow(c, 0.9);
    return ia(
      (c, i, l) => {
        const u = a(i);
        return (_h(t * u, c * De, l, o(u)), l.set(l.x - e, l.y - s, l.z - n));
      },
      L0(20, 12),
      L0(10, 5),
      {
        closedU: !0,
        inside: p0(t * 0.3, -0.05, 0),
        su: 2,
        sv: 2,
        col: (c, i, l) => Ph(p0(l.x + e, l.y + s, l.z + n), c * De),
      },
    );
  });
}
function x6() {
  return U0('mLobes', () => {
    const t = [];
    for (const e of [-1, 1]) {
      const n = p0(e * 0.11, 0, 0.305),
        s = [
          n,
          n.clone().add(p0(e * 0.02, 0.01, 0.07)),
          n.clone().add(p0(e * 0, 0, 0.14)),
          n.clone().add(p0(-e * 0.035, -0.035, 0.18)),
          n.clone().add(p0(-e * 0.05, -0.075, 0.16)),
        ];
      t.push(
        zn(
          s,
          (o) => 0.034 * (1 - 0.45 * o) + 0.006,
          (o) => 0.012 * (1 - 0.4 * o) + 0.004,
          L0(10, 6),
          L0(6, 4),
          {
            up: p0(0, 1, 0),
            tip: 0.012,
            col: (o, a) => (Math.sin(a) > 0 ? q0(i0.manta, i0.mantaD, 0.3) : q0(i0.white, i0.silv, 0.3)),
          },
        ),
      );
    }
    return ie(t);
  });
}
const Io = 8,
  Tc = 0.17,
  _r = 3;
function S6(t) {
  return U0('mTail' + t, () => {
    const e = t / Io,
      n = (t + 1) / Io,
      s = (o) => 0.026 * (1 - 0.82 * o) + 0.004;
    return zn(
      [p0(0, 0.012, 0), p0(0, -Tc * 0.5, 0), p0(0, -Tc - 0.012, 0)],
      (o) => s(e + (n - e) * o) * 1.15,
      (o) => s(e + (n - e) * o),
      2,
      L0(6, 4),
      {
        up: p0(0, 0, 1),
        tip: t === Io - 1 ? 0.03 : 0,
        col: (o, a) => {
          const r = e + (n - e) * o;
          return q0(
            q0(i0.mantaD, i0.manta, 0.5),
            [0.8, 0.95, 0.88],
            W0(0.7, 1, r) * 0.8 + (Math.cos(a) > 0.6 ? 0.15 : 0),
          );
        },
      },
    );
  });
}
const Xe = { r0: 0.12, r1: 0.48, rb: 0.57, half: 1.2 },
  Ri = [-0.95, 0.5];
function L6() {
  return U0('fanLeaf', () => {
    const t = L0(10, 6),
      e = t * 2,
      n = ia(
        (s, o, a) => {
          const r = -1.2 + s * 2 * Xe.half,
            c = Xe.r0 + o * (Xe.r1 - Xe.r0),
            i = Math.round(s * e),
            l = (i % 2 ? 1 : -1) * 0.012 * (0.3 + 0.7 * o);
          return a.set(Math.sin(r) * c, Math.cos(r) * c, l);
        },
        e,
        L0(4, 2),
        {
          col: (s, o) => {
            const a = o;
            let r =
              a < 0.45
                ? q0(i0.silv, i0.jadeP, a / 0.45)
                : a < 0.62
                  ? q0(i0.jadeP, i0.white, (a - 0.45) / 0.17)
                  : a < 0.82
                    ? q0(i0.jade, i0.jadeD, (a - 0.62) / 0.2)
                    : q0(i0.white, i0.jadeP, (a - 0.82) / 0.18);
            return (a > 0.6 && a < 0.66 && (r = q0(r, i0.gold, 0.7)), r);
          },
        },
      );
    return ie([n, gr(n.clone())]);
  });
}
function pu() {
  return U0('fanRibs', () => {
    const t = L0(10, 6),
      e = [];
    for (let n = 0; n <= t; n++) {
      const s = -1.2 + (n / t) * 2 * Xe.half,
        o = p0(Math.sin(s), Math.cos(s), 0),
        a = n === 0 || n === t,
        r = [
          p0(0, 0, 0).addScaledVector(o, -0.06),
          o.clone().multiplyScalar(0.2),
          o.clone().multiplyScalar(Xe.r1),
          o.clone().multiplyScalar(Xe.rb + (a ? 0.03 : 0)),
        ];
      e.push(
        zn(
          r,
          (c) =>
            c < 0.62
              ? a
                ? 0.014
                : 0.007
              : (a ? 0.03 : 0.022) *
                  Math.pow(Math.max(0, 1 - (c - 0.62) / 0.38), 0.8) *
                  Math.min(1, (c - 0.6) * 12) +
                0.003,
          () => (a ? 0.01 : 0.006),
          L0(6, 3),
          3,
          { up: p0(0, 0, 1), tip: 0.02 },
        ),
      );
    }
    return ie(e);
  });
}
function $6() {
  return U0('fanEdge', () => {
    const t = [],
      e = L0(24, 12);
    for (let n = 0; n <= e; n++) {
      const s = -1.2 + (n / e) * 2 * Xe.half;
      t.push(p0(Math.sin(s) * (Xe.r1 + 0.004), Math.cos(s) * (Xe.r1 + 0.004), 0));
    }
    return zn(
      t,
      (n) => 0.012 * (0.6 + 0.4 * Math.sin(Rt * n)),
      () => 0.016,
      e,
      4,
      { up: p0(0, 0, 1) },
    );
  });
}
function Mu() {
  return U0('fanPivot', () =>
    ie([
      Rn(new ye(0.03, 0.03, 0.034, L0(12, 8)), [0, 0, 0], [Rt / 2, 0, 0]),
      Kc(
        [
          [0, -0.16],
          [0.02, -0.155],
          [0.024, -0.13],
          [0.018, -0.118],
          [0, -0.115],
        ],
        L0(8, 6),
        0,
        De,
        !0,
      ),
    ]),
  );
}
function R6() {
  return U0('fanTorn', () => {
    const t = L0(10, 6),
      e = t * 2,
      n = (o) =>
        1 -
        0.2 * Math.pow(Math.max(0, Math.sin(o * 6.5 + 1.3)), 4) -
        0.32 * Zs(o, 0.42, 0.09) -
        0.22 * Zs(o, -0.7, 0.07),
      s = ia(
        (o, a, r) => {
          const c = -1.2 + o * 2 * Xe.half,
            i = Xe.r0 + a * (Xe.r1 * n(c) - Xe.r0),
            l = Math.round(o * e),
            u = (l % 2 ? 1 : -1) * 0.012 * (0.3 + 0.7 * a);
          return r.set(Math.sin(c) * i, Math.cos(c) * i, u);
        },
        e,
        L0(4, 1),
        {
          col: (o, a) => {
            let r = q0(i0.tide, i0.tideL, 0.25 + 0.5 * a);
            return (a > 0.55 && a < 0.62 && (r = q0(r, i0.tideL, 0.8)), q0(r, i0.foam, W0(0.82, 1, a) * 0.7));
          },
        },
      );
    return ie([s, gr(s.clone())]);
  });
}
const X6 = tn({
    SRX: -0.05,
    SRZ: 0.95,
    ERX: -0.75,
    WR: 0.4,
    SLX: -0.15,
    SLZ: 0.32,
    ELX: -0.45,
    WL: 0.2,
    HX: 0.04,
    TY: -0.1,
    HY: 0.08,
    BX: -0.02,
  }),
  k6 = tn({
    SRX: -1.4,
    SRZ: 1.35,
    ERX: -0.8,
    WR: 0.4,
    TY: -0.6,
    HY: 0.4,
    BX: -0.08,
    SLX: -0.5,
    SLZ: 0.5,
    ELX: -1,
  }),
  y6 = tn({
    SRX: -1.45,
    SRZ: -0.25,
    ERX: -0.1,
    WR: -0.3,
    TY: 0.6,
    HY: -0.35,
    BX: 0.25,
    BF: 0.1,
    BY: -0.05,
    SLX: 0.2,
    SLZ: 0.6,
    ELX: -0.4,
  }),
  A6 = tn({ SLX: -0.4, SLZ: 0.9, ELX: -1.6, TY: -0.45, HY: 0.3, BX: 0, SRX: -0.6, SRZ: 0.9, ERX: -1 }),
  T6 = tn({
    SLX: -1.6,
    SLZ: 0.05,
    ELX: -0.05,
    TY: 0.55,
    HY: -0.3,
    BX: 0.3,
    BF: 0.14,
    BY: -0.06,
    SRX: 0.3,
    SRZ: 0.9,
    ERX: -0.5,
  }),
  E6 = {
    atk: [k6, y6],
    atk2: [A6, T6],
    cast: tn({
      SRX: -1.55,
      SRZ: 0.2,
      ERX: -0.15,
      SLX: -1.2,
      SLZ: 0.3,
      ELX: -0.6,
      BX: 0.15,
      HX: -0.1,
      TY: 0.1,
    }),
    castUp: [
      tn({
        SRX: -2.9,
        SRZ: 0.35,
        ERX: -0.2,
        WR: 0.2,
        SLX: -0.4,
        SLZ: 1.1,
        ELX: -0.9,
        HX: -0.3,
        BX: -0.15,
        BY: 0.04,
        TY: 0.1,
      }),
      tn({
        SRX: -1.3,
        SRZ: 0.9,
        ERX: -0.2,
        SLX: -0.6,
        SLZ: 1,
        ELX: -0.4,
        HX: 0.1,
        BX: 0.25,
        BY: -0.08,
        TX: 0.1,
      }),
    ],
    spin: tn({ SRZ: 1.6, SLZ: 1.5, SRX: -0.3, SLX: -0.3, ERX: -0.15, ELX: -0.4, BY: -0.04, TY: 0, HY: 0 }),
    dash: tn({
      BX: 0.7,
      BY: -0.12,
      BF: 0.25,
      HX: -0.5,
      SRX: 0.9,
      SLX: 0.9,
      SRZ: 0.4,
      SLZ: 0.4,
      ERX: -0.2,
      ELX: -0.2,
    }),
    hit: tn({
      BX: -0.2,
      BY: -0.05,
      HX: -0.3,
      TX: -0.12,
      SRZ: 0.8,
      SLZ: 0.8,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -1,
      ELX: -1,
    }),
  };
function v6(t) {
  const e = I.LV,
    n = e === 2,
    o = kp({
      scale: 1.98,
      tw: Ba,
      top: 16777215,
      legs: { thigh: Za, shin: Za, foot: Za, thick: 1 },
      arms: { upper: 16777215, shoulder: 16777215, forearm: 16777215, hand: xi, thick: 0.98 },
      face: { none: !0, skin: xi },
      headGeo: Cp,
    }),
    { M: a, torso: r, head: c, rig: i } = o;
  i.position.y = Po;
  const l = a.t(16777215),
    u = a.t(16777215, { side: $e }),
    f = a.t(uc),
    h = a.t(xi),
    d = a.t(Za),
    p = r.children[0];
  (au(p, (y, X, L) => {
    const w = Po + X,
      R = q0(i0.jadeP, i0.ivory, W0(0.3, 0.48, X) * 0.55);
    return T1(R, y, w, L * ns);
  }),
    n1(p, 'brocade', [1.6, 1.8], 0.3));
  for (const [y, X] of [
    [o.shR, -1],
    [o.shL, 1],
  ]) {
    const L = y.children.find((w) => w.isMesh);
    L &&
      (au(L, (w, R, E) =>
        X < 0 ? q0(i0.jadeP, i0.ivory, 0.25) : T1(i0.jadeP, X * 0.25 + w, Po + 0.4 + R, E),
      ),
      n1(L, 'brocade', [1.6, 1.8], 0.3));
  }
  for (const y of [o.hipR, o.hipL, o.kneeR, o.kneeL])
    for (const X of y.children.slice()) X.isMesh && y.remove(X);
  r.add(
    pt(
      G0(
        U0('neck', () =>
          I.shapedRevolve(
            [
              [0.066, 0.38],
              [0.062, 0.44],
              [0.055, 0.5],
              [0.054, 0.56],
              [0, 0.6],
            ],
            L0(12, 6),
            (y, X, L) => [y, X, L * 0.9 - 0.006],
          ),
        ),
        h,
        { outline: !1 },
      ),
      0.35,
    ),
  );
  const M = [];
  {
    const y = new C();
    (R2(y, -0.16, -0.025, -0.004, -0.08), c.add(y));
    const X = 0.09,
      L = 0.019;
    (y.add(
      G0(
        U0('socket', () => Sa(X * 1.2, L * 1.6, 0.03, 0.12, -1)),
        gs(Yr),
        { outline: !1 },
      ),
    ),
      y.add(
        G0(
          U0('iris', () => Sa(X, L, 0.03, 0.1, -1)),
          Br(...Si),
          { outline: !1, cast: !1, pos: [0, -0.002, 0.012] },
        ),
      ),
      y.add(
        G0(
          U0('slit', () => Sa(X * 0.1, L * 0.95, 0.016)),
          gs(397326),
          { outline: !1, pos: [0.004, -0.002, 0.026] },
        ),
      ),
      y.add(
        G0(
          U0('lid', () => {
            const w = X * 1.2,
              R = L * 1.6,
              E = [];
            for (let z = 0; z <= 10; z++) {
              const t0 = -1.02 + (z / 10) * 2.04;
              E.push([
                t0 * w,
                R * Math.pow(Math.max(0, 1 - t0 * t0), 0.45) + 0.1 * R * Math.max(0, t0) ** 2 + 0.005,
              ]);
            }
            E.push([w * 1.3, R * 0.45], [w * 1.62, R * 0.62]);
            const V = jp(
              E,
              (z) => 0.004 + 0.016 * Math.sin(Rt * Math.min(1, z * 1.08)) ** 0.5 * (0.6 + 0.4 * z),
              0.034,
            );
            return (V.scale(-1, 1, 1), gr(V));
          }),
          gs(Yr),
          { outline: !1 },
        ),
      ),
      M.push(y));
  }
  {
    const y = new C();
    (R2(y, 0.165, -0.022, 0.03, 0.1),
      c.add(y),
      y.add(
        G0(
          U0('mslot', () => Sa(0.112, 0.026, 0.012, 0.3, 1)),
          gs(133130),
          { outline: !1 },
        ),
      ),
      y.add(
        G0(
          U0('mglow', () => Sa(0.09, 0.014, 0.012, 0.3, 1)),
          Br(...Si),
          { outline: !1, cast: !1, pos: [0, 0, 0.006] },
        ),
      ),
      M.push(y));
  }
  ((o.eyes = M),
    c.add(
      G0(
        iu('brow', [
          {
            p: [
              [-0.07, 0.085],
              [-0.12, 0.128],
              [-0.19, 0.142],
              [-0.265, 0.118],
              [-0.3, 0.09],
            ],
            w: [0.011, 0.0045],
          },
        ]),
        gs(Yr),
        { outline: !1 },
      ),
    ),
    c.add(
      G0(
        iu('mole', [
          {
            p: [
              [-0.222, -0.088],
              [-0.226, -0.097],
            ],
            w: [0.016, 0.016],
          },
        ]),
        gs(Yr),
        { outline: !1 },
      ),
    ),
    c.add(pt(G0(qp(), a.t(10924735), { outline: !1 }), 0.35)),
    c.add(pt(G0(Jp(), a.t(Yp), { outline: !1 }), 0.6)),
    c.add(n1(Hn(pt(G0(n6(), d, { outline: te }), 0.55), 0.9), 'engrave', [3, 3], 0.25, hc)),
    c.add(pt(G0(o6(), f, { outline: !1 }), 1)),
    c.add(Hn(pt(G0(s6(), d, { outline: te }), 0.6), 0.8)),
    c.add(Ge(pt(G0(r6(), l, { outline: Ao }), 0.5), 'hair', [4, 1.5], 0.4)),
    c.add(Ge(pt(G0(c6(), l, { outline: Ao }), 0.5), 'hair', [6, 1.2], 0.45)),
    c.add(Ge(pt(G0(i6(), f, { outline: te }), 1), 'engrave', [3, 3], 0.4)),
    c.add(Hn(pt(G0(l6(), l, { outline: te }), 0.3), 0.9)),
    n &&
      c.add(
        pt(
          G0(
            uu('head', [
              [Ft(0.75, 0.95, 0.035), Ft(0.75, 0.95, 1).sub(Ft(0.75, 0.95, 0)), 1],
              [Ft(1.2, 0.6, 0.03), p0(1, 0.5, 0), 0.8],
            ]),
            a.t(ou),
            { outline: !1 },
          ),
          0.3,
        ),
      ),
    r.add(
      Ge(
        G0(I.ringG(0.138, 0.03, 6, L0(18, 10), 8), a.t(k2), {
          pos: [0, 0.452, 0],
          rot: [Rt / 2 + 0.25, 0, 0],
          scale: [1, 0.92, 1],
        }),
        'border',
        [6, 1],
        0.7,
        uc,
      ),
    ));
  const b = [
      [0.95, 0.468],
      [0.35, 0.41],
      [-0.15, 0.33],
      [-0.55, 0.24],
      [-0.85, 0.15],
    ],
    x = [
      [-0.95, 0.468],
      [-0.42, 0.405],
      [-0.14, 0.35],
    ],
    S = (y, X) => y.map(([L, w], R) => [L, Math.min(0.468, w + X * (R ? 1 : 0))]);
  r.add(
    Ge(
      G0(
        vp('dhbWiInner', Ba, [S([...b.slice(0, 2), [0, 0.355]], 0.036), S(x, 0.036)], 0.05, 0.008),
        a.t(Vh),
        { outline: !1 },
      ),
      'silk',
      [1.2, 0.15],
      0.35,
    ),
  );
  const k = Ep('dhbWiCollar', Ba, [b, x], 0.105, 0.016);
  let A = 0;
  {
    const y = k.attributes.uv;
    for (let X = 0; X < y.count; X++) A = Math.max(A, y.getX(X));
  }
  r.add(Ge(pt(G0(k, a.t(k2), { outline: !1 }), 0.45), 'border', [A / 0.06, 1], 0.75, nu));
  const g = new C();
  ((g.position.y = 0.05),
    i.add(g),
    (o.skirt = g),
    g.add(n1(G0(du('body'), u, { outline: Ao }), 'brocade', [2.2, 2.4], 0.3)),
    g.add(Ge(pt(G0(du('hem'), l, { outline: Ao }), 0.45), 'border', [26, 2], 0.5, nu)),
    r.add(
      Ge(pt(G0(m6(), l, { pos: [0, 0.1, 0], scale: [1, 1, ns], outline: Ao }), 0.45), 'twill', [10, 9], 0.45),
    ));
  const m = Th(0.1, Ba) * ns + 0.02;
  (r.add(
    pt(
      G0(
        U0('plaque', () => {
          const y = new ye(0.072, 0.072, 0.018, L0(16, 8));
          return (y.rotateX(Rt / 2), y);
        }),
        f,
        { outline: te, pos: [0, 0.1, m] },
      ),
      1,
    ),
  ),
    r.add(
      pt(
        G0(
          U0('ton', () =>
            ie([
              Rn(new Tt(0.088, 0.015, 0.01), [0, 0.028, 0]),
              Rn(new Tt(0.088, 0.015, 0.01), [0, 0, 0]),
              Rn(new Tt(0.035, 0.015, 0.01), [-0.0265, -0.028, 0]),
              Rn(new Tt(0.035, 0.015, 0.01), [0.0265, -0.028, 0]),
            ]),
          ),
          a.t(Gh),
          { outline: !1, pos: [0, 0.1, m + 0.012] },
        ),
        0.5,
      ),
    ));
  const $ = [];
  for (const [y, X] of [
    [-0.045, 0],
    [0.045, 1],
  ]) {
    const L = Hr(r, [y, 0.05, m - 0.005], 2, [0.2, 0.2], (w, R) => {
      const E = Li(`sash${X}${R}`, 0.06 - R * 0.008, 0.054 - R * 0.012, 0.21, 0.012, 0.4, 0, R ? 0.03 : 0);
      w.add(
        Ge(
          Hn(
            pt(
              G0(
                U0(`sashP${X}${R}`, () =>
                  os(E.clone(), (V, z) =>
                    X === 1 ? T1(i0.silv, 0.1, Po + 0.05 - R * 0.2 + z, 0.3) : q0(i0.silv, i0.jade, 0.25),
                  ),
                ),
                l,
                { outline: te },
              ),
              0.45,
            ),
            0.7,
          ),
          'twill',
          [2, 4],
          0.45,
        ),
      );
    });
    $.push(L);
  }
  for (const [y, X] of [
    [o.elR, -1],
    [o.elL, 1],
  ])
    (y.add(n1(G0($i('outer', X), l, { outline: Ao }), 'brocade', [1.6, 1.8], 0.3)),
      y.add(Ge(G0($i('lining', X), l, { outline: !1 }), 'silk', [4, 3], 0.4)),
      y.add(
        Ge(pt(G0($i('hem', X), l, { outline: n ? te : !1 }), 0.45), 'border', [14, 1], 0.7, X < 0 ? uc : hc),
      ));
  o.shL.add(
    n1(
      pt(
        G0(
          U0('crust', () =>
            J1(L0(14, 8), L0(10, 6), (y, X, L) => {
              const w = 1 + 0.12 * Math.sin(y * 9 + L * 7) * Math.sin(X * 8 + 1);
              return [y * 0.12 * w + 0.01, Math.max(-0.03, X * 0.085) * w + 0.035, L * 0.115 * w];
            }),
          ),
          d,
          { outline: te },
        ),
        0.5,
      ),
      'leather',
      [3, 3],
      0.4,
    ),
  );
  {
    const y = [];
    for (let X = 0; X < (n ? 8 : 4); X++) {
      const L = X * 2.39,
        w = 0.04 + 0.065 * ((X * 0.37) % 1),
        R = p0(Math.cos(L) * w * 6, 1, Math.sin(L) * w * 6).normalize();
      y.push([p0(Math.cos(L) * w + 0.01, 0.1 - w * 0.35, Math.sin(L) * w), R, 0.8 + 0.4 * ((X * 0.61) % 1)]);
    }
    (o.shL.add(pt(G0(uu('sh', y), a.t(ou), { outline: !1 }), 0.3)),
      o.shL.add(
        Hn(
          pt(
            G0(
              U0('shCoral', () => {
                const X = [];
                return (
                  V1(p0(0.04, 0.1, -0.03), p0(0.4, 1, -0.3), 0.15, 0.032, X, 0, 1, n ? 2 : 1),
                  V1(p0(0.09, 0.07, 0.04), p0(1, 0.7, 0.25), 0.11, 0.026, X, 0, -1, 1),
                  ie(X)
                );
              }),
              l,
              { outline: te },
            ),
            0.3,
          ),
          0.9,
        ),
      ));
  }
  const G = [];
  for (const [y, X, L] of n
    ? [
        [[0.2, 0.36, -0.12], 3, 0.055],
        [[0.11, 0.3, -0.19], 2, 0.045],
      ]
    : [[[0.2, 0.36, -0.12], 2, 0.055]])
    G.push(
      Hr(r, y, X, [0.18, 0.18, 0.18], (w, R) => {
        w.add(
          Hn(
            pt(
              G0(
                U0(`kelp${L}${R}${X}`, () =>
                  os(
                    Li(
                      `kelpR${L}${R}`,
                      L * (1 - R * 0.15),
                      L * (1 - (R + 1) * 0.15) * (R === X - 1 ? 0.3 : 1),
                      0.19,
                      0.008,
                      0.6,
                      0.02,
                      R === X - 1 ? 0.04 : 0,
                    ).clone(),
                    (E) => {
                      const V = W0(0.4, 1, Math.abs(E) / (L * 0.5));
                      return q0(It(su), It(5925418), V * 0.6);
                    },
                  ),
                ),
                u,
                { outline: te },
              ),
              0.5,
            ),
            0.7,
          ),
        );
      }),
    );
  const N = new C();
  (N.position.set(0, -0.05, 0.02), o.handR.add(N), (o.weaponR = N));
  const Y = new C();
  (Y.position.set(0, 0.11, 0),
    Y.rotation.set(Ri[0], 0, Ri[1]),
    N.add(Y),
    Y.add(pt(G0(L6(), l, { outline: te }), 0.35)),
    Y.add(pt(G0(pu(), a.t(Dp), { outline: te }), 1)),
    Y.add(pt(G0(Mu(), f, { outline: !1 }), 1)),
    Y.add(G0($6(), Br(...Op), { outline: !1, cast: !1 })));
  const K = new At();
  (K.position.set(0, Xe.rb, 0), Y.add(K));
  const Z = new C();
  (Z.position.set(0, -0.05, 0.02), o.handL.add(Z), (o.weaponL = Z));
  const H = new C();
  (H.position.set(0, 0.11, 0),
    H.rotation.set(Ri[0], 0, -0.5),
    Z.add(H),
    H.add(pt(G0(R6(), l, { outline: te }), 0.6)),
    H.add(pt(G0(pu(), a.t(Zh), { outline: te }), 0.5)),
    n && H.add(pt(G0(Mu(), a.t(hc), { outline: !1 }), 0.6)));
  const D = -1.12,
    J = Rt,
    b0 = 0.08,
    e0 = $2(new C());
  (e0.position.set(0.05, 1.95, -0.72),
    e0.scale.setScalar(1.5),
    (e0.rotation.order = 'YXZ'),
    e0.rotation.set(D, J, b0),
    r.add(e0),
    e0.add(Ge(pt(G0(w6(), l, { outline: Ao }), 0.45), 'leather', [3, 2], 0.25)),
    e0.add(Hn(pt(G0(x6(), l, { outline: te }), 0.45), 0.8)),
    e0.add(
      G0(
        U0('mMouth', () => Rn(yc(1, L0(10, 6), L0(6, 4)), [0, -0.02, 0.322], null, [0.085, 0.018, 0.02])),
        gs(662042),
        { outline: !1 },
      ),
    ));
  for (const y of [-1, 1])
    e0.add(
      G0(
        U0('mEye', () => Rn(yc(1, L0(8, 6), L0(6, 4)), [0, 0, 0], null, [0.026, 0.02, 0.026])),
        Br(...Si),
        { outline: !1, cast: !1, pos: [y * 0.15, 0.03, 0.27], scale: [1.35, 1.35, 1.35] },
      ),
    );
  const S0 = [];
  for (const y of [-1, 1]) {
    const X = $2(new C());
    (X.position.set(y * G1 * Oc, sl(G1), Ac(G1)),
      e0.add(X),
      S0.push(X),
      X.add(Ge(Hn(pt(G0(g6(y), l, { outline: Ao }), 0.45), 0.85), 'leather', [3, 2], 0.25)));
  }
  const O = Hr(e0, [0, 0, Ac(0) - Nh(0) + 0.02], Io, Array(Io).fill(Tc), (y, X) => {
      y.add(Hn(pt(G0(S6(X), l, { outline: X < Io - 2 ? te : !1 }), 0.45), 0.8));
    }),
    W = Hr(O[Io - 1], [0, -Tc, 0], _r, Array(_r).fill(0.17), (y, X) => {
      const L = 0.075 * (1 - X * 0.22),
        w = 0.075 * (1 - (X + 1) * 0.22) * (X === _r - 1 ? 0.35 : 1);
      y.add(
        Hn(
          pt(
            G0(
              U0(`tkelp${X}`, () =>
                os(Li(`tkelpR${X}`, L, w, 0.18, 0.008, 0.7, 0.02, X === _r - 1 ? 0.05 : 0).clone(), (R) =>
                  q0(q0(It(su), i0.jade, 0.35), i0.jadeP, W0(0.45, 1, Math.abs(R) / (L * 0.5)) * 0.7),
                ),
              ),
              u,
              { outline: te },
            ),
            0.5,
          ),
          0.7,
        ),
      );
    }),
    B = [...O, ...W],
    T = new At();
  (T.position.set(0, 0.26, 0.24),
    r.add(T),
    Object.assign(o.anchors, { weaponTip: K, chest: T, manta: e0 }),
    (o.joints = [e0, ...S0]));
  const v = e0.position.y,
    U = e0.position.z;
  return (
    o.sec.push((y) => {
      const X = y.time + y.seed,
        L = Up(y),
        w = y.act ? y.actT / y.actDur : 0,
        R = o.spinG,
        E = y.act === 'attack' ? 1 : 0,
        V = y.act === 'attack2' ? 1 : 0;
      gi(y, 'castUp', 0.1, 0.9);
      const z = gi(y, 'spin', 0.08, 0.92),
        t0 = gi(y, 'cast', 0.1, 0.9),
        j = E || V ? je(0.3, 0.45, w) * (1 - je(0.75, 1, w)) : 0,
        y0 = E || V ? je(0, 0.3, w) * (1 - je(0.3, 0.45, w)) : 0,
        D0 = y.act === 'castUp' ? je(0, 0.35, w) * (1 - je(0.75, 0.95, w)) : 0,
        kt =
          Math.sin(X * 1.6) * 0.16 +
          j * (0.45 * Math.sin(w * Rt * 3) - 0.1) +
          D0 * 0.55 -
          (y.act === 'castUp' ? je(0.72, 0.84, w) * (1 - je(0.9, 1, w)) * 0.9 : 0) +
          t0 * 0.25;
      ((e0.position.y = v + Math.sin(X * 1.6 - 0.8) * 0.035 + D0 * 0.32 - j * 0.12 + y0 * 0.14),
        (e0.position.z = U + j * 0.7 - y0 * 0.15 + t0 * 0.18),
        e0.rotation.set(
          D + Math.sin(X * 1.1) * 0.05 - j * 1.45 + y0 * 0.3 - D0 * 0.6 - t0 * 0.35,
          J + Math.sin(X * 0.7) * 0.07 + z * 0.5,
          b0 + Math.sin(X * 0.9) * 0.07 + (E ? j * 0.25 : V ? -j * 0.25 : 0),
        ));
      for (let h0 = 0; h0 < 2; h0++) {
        const d0 = h0 ? 1 : -1;
        S0[h0].rotation.set(0, 0, d0 * (kt + Math.sin(X * 1.6 - 0.6) * 0.05));
      }
      for (let h0 = 0; h0 < B.length; h0++) {
        const d0 = h0 / (Io - 1),
          N0 = Math.min(1, d0);
        let St = Rt - 0.9 - 0.45 * N0 + 0.3 * Math.sin(h0 * 0.75 - X * 1.4) * d0 + 0.1 * Math.sin(X * 0.5),
          z0 =
            -0.6 + 0.5 * N0 * N0 + 0.16 * Math.sin(X * 1.9 - h0 * 0.7) * (1 + 0.6 * Math.max(0, d0 - 1) * 4);
        if (((St += (Rt - St) * L), (z0 += (-0.2 - z0) * 0.6 * L), j > 0)) {
          const ot = Rt * 0.15 * (1 - d0) + (V ? -0.6 : 0.4) * d0,
            Ve = 0.2 - 0.5 * d0 + 0.2 * Math.sin(d0 * 6 - X * 14);
          ((St += (ot - St) * j * W0(0, 0.4, d0)), (z0 += (Ve - z0) * j));
        }
        (D0 > 0 &&
          ((z0 += (0.6 - 0.9 * d0 + 0.15 * Math.sin(X * 5 - h0) - z0) * D0),
          (St += (Rt + 0.8 * Math.sin(d0 * 4) - St) * D0)),
          Fp(B[h0], R, St, z0));
      }
      for (let h0 = 0; h0 < 2; h0++)
        ru(
          $[h0],
          R,
          0.8,
          0.12 + L * 0.9 + Math.sin(X * 9 + h0) * 0.06 * L,
          (h0 ? 0.1 : -0.1) + z * (h0 ? 0.5 : -0.5),
          0.1,
          y,
          h0 * 1.3,
          1 + L,
        );
      for (let h0 = 0; h0 < G.length; h0++)
        ru(
          G[h0],
          R,
          0.85,
          0.15 + L * 0.9 + Math.sin(X * 1.3 + h0) * 0.1,
          0.12 + Math.sin(X * 1.1 + h0 * 2) * 0.12 + z * 0.4,
          0.12,
          y,
          h0 * 2.1,
          1.3 + L,
        );
    }),
    yp(o, {
      styleObj: E6,
      radius: 1.05,
      pelvisY: Po,
      holdR: !0,
      holdL: !0,
      runHz: 1.3,
      stride: 0.55,
      lean: 0.8,
      bob: 0.9,
      kMul: 1.1,
      deadLift: 0.35,
      rest: X6,
      opts: t,
      key: 'dhB_wind' + I.LV,
      deadAxis: 'z',
      deadRot: 1.25,
      runPose: tn({ SRX: 0.6, SLX: 0.7, SRZ: 0.45, SLZ: 0.45, ERX: -0.4, ELX: -0.4, BX: 0.3, HX: -0.2 }),
    })
  );
}
function V6(t = {}) {
  return (I.begin(t), v6(t));
}
const {
    buildBiped: G6,
    finish: Z6,
    geo: B6,
    xf: Ln,
    part: X0,
    sph: Z1,
    coneAt: z6,
    gem: hg,
    revolve: Q1,
    K: en,
    mirror: fg,
    basic: To,
    basicHDR: Pr,
    J: za,
    outlineThin: ee,
    outlineMed: Eo,
    torsoR: Ih,
    CI: dg,
    TORSO_SZ: En,
    hangDown: Dh,
    gl: Mt,
    ss: Xt,
    shapedSphere: Ws,
    olk: Oe,
    pt: xs,
    ptRaw: fn,
    HEAD_R: al,
    onSurf: A2,
    headPt: Y6,
    torsoBandGeo: H6,
    torsoStripGeo: N6,
    seamNormals: Kh,
    sphPart: _6,
    lockTube: Ec,
    HAIR_UV: Xs,
  } = I,
  dt = Math.PI,
  ke = dt * 2,
  fc = (String(import.meta.url).match(/[?&]v=(\d+)/) || [])[1] || '',
  H0 = (t, e) => B6('dhbF' + fc + '|' + t, e),
  m0 = (t, e) => (I.LV === 2 ? t : e),
  q = (t, e, n) => new _(t, e, n),
  P6 = (t, e, n) => Math.exp(-(((t - e) / n) ** 2)),
  mu = (t, e) => Math.sign(t) * Math.pow(Math.abs(t), e),
  Mo = (t, e, n) => {
    const s = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return s * s * (3 - 2 * s);
  },
  Xi = (t, e, n = 0.12, s = 0.85) =>
    t.act === e ? Mo(0, n, t.actT / t.actDur) * (1 - Mo(s, 1, t.actT / t.actDur)) : 0,
  bu = new _(),
  Ir = new _(),
  Oh = 16050904,
  I6 = 15774874,
  D6 = 14453876,
  T2 = 13907487,
  Wh = 9313812,
  Ya = 14855228,
  K6 = 10777376,
  u1 = 726814,
  E2 = 1849410,
  O6 = 6079661,
  ki = 11451078,
  W6 = 7217200,
  yi = 1315356,
  F6 = 1973032,
  U6 = 991784,
  C6 = 15852754,
  j6 = 15765624,
  q6 = 5926512,
  wu = 13617851,
  J6 = 2898722,
  Q6 = 15354396,
  t8 = 16095786,
  e8 = 4118184,
  _t = (t) => {
    const e = new ca(t);
    return [e.r, e.g, e.b];
  },
  J0 = (t, e, n) => [t[0] + (e[0] - t[0]) * n, t[1] + (e[1] - t[1]) * n, t[2] + (e[2] - t[2]) * n],
  o0 = {
    ivory: _t(Oh),
    peach: _t(I6),
    peachD: _t(D6),
    verm: _t(T2),
    vermD: _t(Wh),
    gold: _t(Ya),
    tide: _t(u1),
    tideL: _t(E2),
    foam: _t(O6),
    hair: _t(F6),
    hairW: _t(U6),
    coral: _t(C6),
    coralT: _t(j6),
    coralR: _t(q6),
    flame: _t(Q6),
    flameO: _t(t8),
    sea: _t(e8),
    white: [1, 1, 1],
  };
(o0.foam[0] / o0.tide[0], o0.foam[1] / o0.tide[1], o0.foam[2] / o0.tide[2]);
const Ai = [0.45, 2, 1.45],
  n8 = [2.3, 1.15, 0.35],
  Fh = 4.5,
  Uh = 0;
function o8(t) {
  const e = 0.5 - 0.5 * Math.sin(t),
    n = 1 - Math.abs(Math.sin(t * Fh + Uh));
  return 0.1 + 0.54 * Math.pow(e, 1.5) + 0.08 * P6(t, -dt / 2, 0.55) + (0.05 + 0.06 * e) * Math.pow(n, 3);
}
Array.from({ length: 9 }, (t, e) => {
  let n = (e * dt - Uh) / Fh;
  for (; n > dt;) n -= ke;
  for (; n < -dt;) n += ke;
  return n;
});
function Ch(t, e) {
  return o8(Math.atan2(t, e / En));
}
function B1(t, e, n, s, o = 1) {
  const a = Ch(e, s),
    r = Xt(a + 0.004, a - 0.03, n) * o,
    c = Math.atan2(e, s),
    i = J0(o0.tide, o0.tideL, 0.3 + 0.3 * Math.sin(n * 26 + c * 3) * Math.sin(c * 5 + n * 7));
  return J0(t, i, r);
}
function Lo(t, e) {
  const n = t.attributes.position,
    s = new Float32Array(n.count * 3);
  for (let o = 0; o < n.count; o++) s.set(e(n.getX(o), n.getY(o), n.getZ(o)), o * 3);
  return (t.setAttribute('vcol', new Q(s, 3)), t);
}
function gu(t, e) {
  const n = t.geometry.clone();
  (Lo(n, e), (t.geometry = n));
  for (const s of t.children) s.userData.isOutline && (s.geometry = n);
  return t;
}
function jh(t) {
  t.computeVertexNormals();
  const e = t.attributes.position,
    n = t.attributes.normal,
    s = new Map();
  for (let o = 0; o < e.count; o++) {
    const a =
      Math.round(e.getX(o) * 2e4) + ',' + Math.round(e.getY(o) * 2e4) + ',' + Math.round(e.getZ(o) * 2e4);
    let r = s.get(a);
    (r || ((r = [0, 0, 0, []]), s.set(a, r)),
      (r[0] += n.getX(o)),
      (r[1] += n.getY(o)),
      (r[2] += n.getZ(o)),
      r[3].push(o));
  }
  for (const o of s.values()) {
    if (o[3].length < 2) continue;
    const a = Math.hypot(o[0], o[1], o[2]) || 1;
    for (const r of o[3]) n.setXYZ(r, o[0] / a, o[1] / a, o[2] / a);
  }
  return t;
}
function zt(t) {
  let e = 0,
    n = 0;
  const s = { uv: !1, vcol: !1, olN: !1, olK: !1 };
  for (const p of t) {
    ((e += p.attributes.position.count), (n += p.index ? p.index.count : p.attributes.position.count));
    for (const M in s) s[M] = s[M] || !!p.attributes[M];
  }
  const o = new Float32Array(e * 3),
    a = new Float32Array(e * 3),
    r = s.uv ? new Float32Array(e * 2) : null,
    c = s.vcol ? new Float32Array(e * 3).fill(1) : null,
    i = s.olN ? new Float32Array(e * 3) : null,
    l = s.olK ? new Float32Array(e).fill(1) : null,
    u = e > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let f = 0,
    h = 0;
  for (const p of t) {
    p.attributes.normal || p.computeVertexNormals();
    const M = p.attributes.position,
      b = p.attributes.normal,
      x = p.attributes.uv,
      S = p.attributes.vcol,
      k = p.attributes.olN,
      A = p.attributes.olK,
      g = M.count;
    for (let m = 0; m < g; m++) {
      const $ = f + m;
      ((o[$ * 3] = M.getX(m)),
        (o[$ * 3 + 1] = M.getY(m)),
        (o[$ * 3 + 2] = M.getZ(m)),
        (a[$ * 3] = b.getX(m)),
        (a[$ * 3 + 1] = b.getY(m)),
        (a[$ * 3 + 2] = b.getZ(m)),
        r && x && ((r[$ * 2] = x.getX(m)), (r[$ * 2 + 1] = x.getY(m))),
        c && S && ((c[$ * 3] = S.getX(m)), (c[$ * 3 + 1] = S.getY(m)), (c[$ * 3 + 2] = S.getZ(m))));
      const G = k || b;
      (i && ((i[$ * 3] = G.getX(m)), (i[$ * 3 + 1] = G.getY(m)), (i[$ * 3 + 2] = G.getZ(m))),
        l && A && (l[$] = A.getX(m)));
    }
    if (p.index) {
      const m = p.index.array;
      for (let $ = 0; $ < m.length; $++) u[h + $] = m[$] + f;
      h += m.length;
    } else {
      for (let m = 0; m < g; m++) u[h + m] = f + m;
      h += g;
    }
    f += g;
  }
  const d = new A0();
  return (
    d.setAttribute('position', new Q(o, 3)),
    d.setAttribute('normal', new Q(a, 3)),
    r && d.setAttribute('uv', new Q(r, 2)),
    c && d.setAttribute('vcol', new Q(c, 3)),
    i && d.setAttribute('olN', new Q(i, 3)),
    l && d.setAttribute('olK', new Q(l, 1)),
    d.setIndex(new Q(u, 1)),
    d
  );
}
function so(t, e, n, s, o, a = {}) {
  const c = new le(t, !1, 'centripetal').getSpacedPoints(s),
    i = [],
    l = [],
    u = [],
    f = [],
    h = new _(),
    d = new _(),
    p = new _(),
    M = a.centre || new _(),
    b = a.sq ?? 1,
    x = o + 1,
    S = a.uvU ?? 1;
  let k = 0;
  for (let m = 0; m <= s; m++) {
    const $ = m / s;
    (m && (k += c[m].distanceTo(c[m - 1])),
      h.subVectors(c[Math.min(s, m + 1)], c[Math.max(0, m - 1)]).normalize(),
      a.up ? d.copy(typeof a.up == 'function' ? a.up($) : a.up) : d.subVectors(c[m], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(0, 1, 0).addScaledVector(h, -h.y),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const G = e($),
      N = n($);
    for (let Y = 0; Y <= o; Y++) {
      const K = (Y / o) * ke - dt / 2,
        Z = mu(Math.cos(K), b) * G,
        H = mu(Math.sin(K), b) * N;
      if (
        (i.push(c[m].x + p.x * Z + d.x * H, c[m].y + p.y * Z + d.y * H, c[m].z + p.z * Z + d.z * H),
        l.push((Y / o) * S, k),
        a.col && u.push(...a.col($, K)),
        m < s && Y < o)
      ) {
        const D = m * x + Y,
          J = D + x;
        f.push(D, J, D + 1, D + 1, J, J + 1);
      }
    }
  }
  const A = (m, $, G, N) => {
    $ < 0 ? h.subVectors(c[1], c[0]).normalize() : h.subVectors(c[s], c[s - 1]).normalize();
    const Y = i.length / 3;
    (i.push(c[m].x + h.x * $ * G, c[m].y + h.y * $ * G, c[m].z + h.z * $ * G),
      l.push(0.5 * S, N),
      a.col && u.push(...a.col(m ? 1 : 0, 0)));
    for (let K = 0; K < o; K++) {
      const Z = m * x + K;
      $ < 0 ? f.push(Y, Z, Z + 1) : f.push(Y, Z + 1, Z);
    }
  };
  (A(0, -1, a.root ?? 0.002, 0), A(s, 1, a.tip ?? 0, k));
  const g = new A0();
  return (
    g.setAttribute('position', new F(i, 3)),
    g.setAttribute('uv', new F(l, 2)),
    a.col && g.setAttribute('vcol', new F(u, 3)),
    g.setIndex(f),
    jh(g)
  );
}
function qh(t, e, n, s = {}) {
  const o = [],
    a = [],
    r = [],
    c = [],
    i = new _();
  for (let h = 0; h <= n; h++) {
    const d = h / n;
    for (let p = 0; p <= e; p++) {
      const M = p / e;
      (t(s.closedU && p === e ? 0 : M, d, i),
        o.push(i.x, i.y, i.z),
        a.push(M * (s.su ?? 1), d * (s.sv ?? 1)),
        s.col && r.push(...s.col(M, d, i)));
    }
  }
  let l = !!s.flip;
  if (s.inside) {
    const h = new _(),
      d = new _(),
      p = new _();
    (t(0.5, 0.5, h),
      t(0.5 + 0.5 / e, 0.5, d),
      t(0.5, 0.5 + 0.5 / n, p),
      (l = new _().crossVectors(p.sub(h), d.sub(h)).dot(h.clone().sub(s.inside)) < 0));
  }
  const u = e + 1;
  for (let h = 0; h < n; h++)
    for (let d = 0; d < e; d++) {
      const p = h * u + d,
        M = p + u;
      l ? c.push(p, p + 1, M, p + 1, M + 1, M) : c.push(p, M, p + 1, p + 1, M, M + 1);
    }
  const f = new A0();
  return (
    f.setAttribute('position', new F(o, 3)),
    f.setAttribute('uv', new F(a, 2)),
    s.col && f.setAttribute('vcol', new F(r, 3)),
    f.setIndex(c),
    jh(f)
  );
}
function s8(t) {
  const e = t.index.array;
  for (let n = 0; n < e.length; n += 3) {
    const s = e[n + 1];
    ((e[n + 1] = e[n + 2]), (e[n + 2] = s));
  }
  return (t.computeVertexNormals(), t);
}
function Dr(t, e, n, s, o) {
  const a = [];
  let r = t;
  for (let c = 0; c < n; c++) {
    const i = za(new C());
    (c === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -s[c - 1]),
      r.add(i),
      o(i, c),
      a.push(i),
      (r = i));
  }
  return a;
}
function Ti(t, e, n, s, o, a, r, c = 0, i = 1) {
  const l = r.time + r.seed;
  Dh(t[0], e, n, s, o);
  for (let u = 1; u < t.length; u++)
    t[u].rotation.set(
      a * u * 0.5 + Math.sin(l * 2.3 - u * 0.9 + c) * 0.12 * i,
      0,
      Math.sin(l * 1.7 - u * 0.8 + c) * 0.1 * i,
    );
}
function a8(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, Mo(0, 0.15, n) * (1 - Mo(0.8, 1, n)));
  }
  return e;
}
function xu(t, e, n, s, o, a, r, c, i = 3, l = 2) {
  return H0('strip|' + t, () => {
    const u = new Tt(1, 1, 1, l, I.LV === 2 ? i : 1, 1),
      f = u.attributes.position;
    for (let h = 0; h < f.count; h++) {
      const d = f.getX(h),
        p = f.getY(h),
        M = f.getZ(h),
        b = 0.5 - p,
        x = e + (n - e) * b;
      let S = -b * s;
      (b > 0.999 && c && (S += c * (1 - 2 * Math.abs(d))),
        f.setXYZ(h, d * x, S, M * o + a * x * (d * d * 4 - 0.33) * 0.25 - r * b * b));
    }
    return (u.computeVertexNormals(), u);
  });
}
const z1 = al,
  zs = al * 0.92,
  Y1 = al * 0.96;
function Jh(t) {
  const e = t.y / zs,
    n = t.z / Y1,
    s = Xt(-0.18, -1, e),
    o = Xt(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.12 + 0.08 * o) * s), n > 0)) {
    const a = Xt(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.19);
    ((t.z += 0.02 * a), (t.y -= 0.012 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * s * Xt(0.2, -0.7, n)), t);
}
function xe(t, e, n) {
  const s = z1 * Math.cos(e) * Math.sin(t),
    o = zs * Math.sin(e),
    a = Y1 * Math.cos(e) * Math.cos(t),
    r = Jh(q(s, o, a)),
    c = q(s / (z1 * z1), o / (zs * zs), a / (Y1 * Y1)).normalize();
  return r.addScaledVector(c, n);
}
function Kr(t, e, n, s, o, a = 0.12, r = 0) {
  return Ec(
    t.map(([c, i, l]) => xe(c, i, l)),
    (c) => e * (1 - (1 - a) * Math.pow(c, 1.3)) * (0.75 + 0.25 * Math.min(1, c * 5)),
    (c) => n * (1 - 0.7 * c),
    s,
    o,
    void 0,
    r,
  );
}
const ta = (t, e, n = 0) => q(...Y6(t, e, n));
function Su(t) {
  const e = Ws(m0(8, 6), m0(6, 5), (n, s, o) => {
    let a = n * 0.03,
      r = s * 0.078 - 0.012 * Xt(-0.3, -1, s),
      c = o * 0.06 * (1 - 0.25 * Xt(0, -1, s));
    return (n > 0 && (a -= 0.024 * Math.max(0, 1 - (s * s + o * o) * 1.25)), [a, r, c]);
  });
  return (
    t < 0 && (e.scale(-1, 1, 1), s8(e)),
    e.rotateY(t * -0.38),
    e.translate(t * 0.405, -0.05, -0.025),
    e.computeVertexNormals(),
    e
  );
}
function r8() {
  return H0('head', () => {
    const t = Ws(m0(22, 14), m0(14, 10), (e, n, s) => Jh(q(e * z1, n * zs, s * Y1)).toArray());
    return zt([t, Su(-1), Su(1)]);
  });
}
function La(t, e, n, s = 0, o = 1) {
  return Ws(m0(12, 10), m0(6, 6), (a, r, c) => {
    const i = Math.pow(Math.max(0, 1 - a * a), 0.6);
    return [a * t, r * e * i + s * e * Math.max(0, a * o) ** 2, c * n];
  });
}
function c8(t, e, n = 0) {
  const s = [],
    o = [],
    a = t.length - 1;
  for (let c = 0; c <= a; c++) {
    const i = t[Math.max(0, c - 1)],
      l = t[Math.min(a, c + 1)];
    let u = l[0] - i[0],
      f = l[1] - i[1];
    const h = Math.hypot(u, f) || 1;
    ((u /= h), (f /= h));
    const d = e(c / a) / 2;
    if ((s.push(t[c][0] - f * d, t[c][1] + u * d, n, t[c][0] + f * d, t[c][1] - u * d, n), c)) {
      const p = (c - 1) * 2,
        M = p + 1,
        b = c * 2,
        x = b + 1;
      o.push(M, x, p, p, x, b);
    }
  }
  const r = new A0();
  return (r.setAttribute('position', new F(s, 3)), r.setIndex(o), r.computeVertexNormals(), r);
}
function Lu(t, e, n = 0.006) {
  return H0('stroke|' + t, () => {
    const s = [],
      o = [],
      a = I.LV === 2,
      r = q(0, 0, 0),
      c = q(0, 0, 0),
      i = q(0, 0, 0),
      l = q(0, 0, 0),
      u = q(0, 0, 0);
    for (const h of e) {
      const d = new le(
          h.p.map(([S, k]) => q(S, k, 0)),
          !1,
          'centripetal',
        ),
        p = a ? Math.max(6, h.p.length * 3) : Math.max(3, h.p.length),
        M = d.getSpacedPoints(p),
        b = s.length / 3,
        x = M.map((S) => ta(S.x, S.y, n));
      for (let S = 0; S <= p; S++) {
        const k = S / p,
          A =
            ((h.w[0] + (h.w[1] - h.w[0]) * k) *
              Math.pow(Math.min(1, k / 0.18 + 0.15, (1 - k) / 0.25 + 0.1), 0.6)) /
            2;
        if (
          (i
            .copy(ta(M[S].x, M[S].y, n + 0.01))
            .sub(x[S])
            .normalize(),
          l.subVectors(x[Math.min(p, S + 1)], x[Math.max(0, S - 1)]).normalize(),
          u.crossVectors(i, l).normalize().multiplyScalar(A),
          s.push(x[S].x - u.x, x[S].y - u.y, x[S].z - u.z, x[S].x + u.x, x[S].y + u.y, x[S].z + u.z),
          S)
        ) {
          const g = b + (S - 1) * 2,
            m = g + 1,
            $ = g + 2,
            G = g + 3;
          (r.set(s[m * 3] - s[g * 3], s[m * 3 + 1] - s[g * 3 + 1], s[m * 3 + 2] - s[g * 3 + 2]),
            c.set(s[$ * 3] - s[g * 3], s[$ * 3 + 1] - s[g * 3 + 1], s[$ * 3 + 2] - s[g * 3 + 2]),
            r.cross(c).dot(i) > 0 ? o.push(g, m, $, m, G, $) : o.push(g, $, m, m, $, G));
        }
      }
    }
    const f = new A0();
    return (f.setAttribute('position', new F(s, 3)), f.setIndex(o), f.computeVertexNormals(), f);
  });
}
function i8() {
  return H0('nose', () => {
    const t = ta(0, -0.11, -0.004),
      e = ta(0, -0.07, -0.008),
      n = so(
        [e, e.clone().lerp(t, 0.5), t],
        () => 0.011,
        () => 0.008,
        3,
        m0(6, 4),
        { centre: q(0, -0.09, 0) },
      );
    return zt([n, Ln(Z1(0.017, m0(10, 6), m0(7, 5)), t.toArray(), null, [1.2, 0.75, 0.85])]);
  });
}
function l8() {
  const t = (e, n, s, o) => {
    const a = new At();
    return (A2(a, n, s, o, 0), a.updateMatrix(), e.applyMatrix4(a.matrix));
  };
  return H0('lips', () =>
    zt([
      t(
        Ws(m0(10, 7), m0(5, 4), (e, n, s) => [
          e * 0.034,
          n * 0.006 * (1 - 0.4 * e * e) + 0.004 * e * e - 0.003 * Math.exp(-((e / 0.2) ** 2)),
          s * 0.006,
        ]),
        0,
        -0.19,
        0.002,
      ),
      t(
        Ws(m0(10, 7), m0(5, 4), (e, n, s) => [e * 0.025, n * 0.008 * (1 - 0.4 * e * e), s * 0.008]),
        0,
        -0.205,
        0.002,
      ),
    ]),
  );
}
function u8(t) {
  return (
    0.025 +
    0.03 * Math.sin(t * 31 + 0.5) * Math.sin(t * 13) +
    0.022 * (Math.abs(((((t * 18) % 1) + 1) % 1) - 0.5) - 0.25) * 4
  );
}
const $u = -0.165,
  h8 = 0.33;
function f8(t, e, n, s = 0.016) {
  const o = 0.035 * Math.pow(Math.max(0, Math.sin(t * 9.5 + 0.4)), 3) * (1 - t * 0.6),
    a = $u - o + e * (h8 - $u + o),
    r = z1 * Math.sqrt(Math.max(0, 1 - (a / zs) ** 2)) * 0.97,
    c = -r,
    i = Math.min(u8(a), r),
    l = c + t * (i - c);
  return n.copy(ta(l, a, s + 0.004 * Math.sin(dt * t)));
}
function d8() {
  return H0('mask', () =>
    qh((t, e, n) => f8(t, e, n), m0(12, 7), m0(12, 7), { inside: q(0, 0, 0), su: 2, sv: 2 }),
  );
}
function p8() {
  return H0('cracks', () => {
    const t = [
        [
          [0.02, 0.26],
          [-0.04, 0.2],
          [-0.07, 0.14],
          [-0.13, 0.12],
          [-0.2, 0.06],
        ],
        [
          [-0.07, 0.14],
          [-0.06, 0.06],
        ],
        [
          [-0.3, -0.02],
          [-0.23, -0.06],
          [-0.2, -0.12],
          [-0.14, -0.14],
        ],
        [
          [-0.23, 0.22],
          [-0.28, 0.13],
          [-0.34, 0.1],
        ],
      ],
      e = [];
    for (const n of t) {
      const s = n.map(([o, a]) => ta(o, a, 0.024));
      e.push(
        so(
          s,
          (o) => 0.006 * (1 - 0.6 * o) + 0.002,
          () => 0.004,
          m0(6, 3),
          3,
          { centre: q(0, 0, 0) },
        ),
      );
    }
    return zt(e);
  });
}
const ho = [0, 0.43, -0.16];
function M8() {
  return H0('hair', () => {
    const t = I.LV === 2,
      e = t ? 5 : 4,
      n = t ? 5 : 4,
      s = [
        Ln(
          _6(0.45, m0(18, 14), m0(9, 6), 0, ke, 0, dt * 0.53, 10, 3, 12, 5),
          [0, 0.005, -0.014],
          [-0.5, 0, 0],
          [1, 0.92, 0.96],
        ),
      ],
      o = 0.45,
      a = [1],
      r = (l, u) => {
        (s.push(l), a.push(u));
      };
    for (const l of [-1, 1])
      (r(
        Kr(
          [
            [l * 0.05, 1.32, 0.022],
            [l * 0.24, 1.05, 0.03],
            [l * 0.48, 0.74, 0.034],
            [l * 0.68, 0.4, 0.026],
          ],
          0.24,
          0.05,
          e,
          n,
          0.2,
          Xs(0.26, 0.05),
        ),
        o,
      ),
        r(
          Kr(
            [
              [l * 0.34, 1.25, 0.022],
              [l * 0.68, 0.95, 0.03],
              [l * 0.9, 0.55, 0.032],
              [l * 1, 0.16, 0.024],
            ],
            0.27,
            0.05,
            e,
            n,
            0.22,
            Xs(0.27, 0.05),
          ),
          o,
        ),
        r(
          Kr(
            [
              [l * 1.42, 0.3, 0.018],
              [l * 1.62, 0.78, 0.024],
              [l * 2.15, 1.08, 0.022],
              [l * 2.65, 1.2, 0.016],
            ],
            0.34,
            0.042,
            e,
            n,
            0.4,
            Xs(0.34, 0.042),
          ),
          o * 0.6,
        ));
    {
      const u = xe(0.98, 0.8, 0.026),
        f = xe(1 * 1.1, 0.3, 0.036),
        h = xe(1 * 1.16, -0.25, 0.044),
        d = xe(1 * 1.2, -0.62, 0.055),
        p = q(d.x * 1.02, d.y - 0.13, d.z * 0.95 + 0.02),
        M = q(d.x * 1.08 + 0.01, d.y - 0.25, d.z * 0.92 + 0.03);
      r(
        Ec(
          t ? [u, f, h, d, p, M] : [u, h, p, M],
          (b) => 0.12 * (1 - 0.75 * b ** 1.3) * (0.8 + 0.2 * Math.min(1, b * 6)),
          (b) => 0.036 * (1 - 0.5 * b),
          t ? 12 : 5,
          n,
          q(0, -0.12, -0.42),
          Xs(0.12, 0.036),
        ),
        o,
      );
    }
    for (const [l, u, f] of [
      [0, 0, 0.075],
      [0.18, 0.08, 0.06],
      [-0.16, 0.14, 0.055],
    ]) {
      const d = xe(-1 * (0.98 + l), 0.8, 0.026),
        p = xe(-1 * (1.1 + l), 0.3, 0.036),
        M = xe(-1 * (1.16 + l), -0.25, 0.044),
        b = xe(-1 * (1.22 + l), -0.62, 0.05),
        x = q(b.x * 1.03, b.y - 0.16 - u, b.z * 0.95 + 0.01),
        S = q(b.x * 1.05, b.y - 0.34 - u, b.z * 0.92 + 0.02);
      r(
        Ec(
          t ? [d, p, M, b, x, S] : [d, M, x, S],
          (k) => f * (1 - 0.8 * k ** 1.2) * (0.8 + 0.2 * Math.min(1, k * 6)),
          (k) => 0.03 * (1 - 0.5 * k),
          t ? 12 : 5,
          n,
          q(0, -0.12, -0.42),
          Xs(f, 0.03),
        ),
        o * 0.8,
      );
    }
    for (const l of t ? [dt - 0.42, dt + 0.42] : [dt])
      r(
        Kr(
          [
            [l, -0.62, 0.012],
            [l, -0.1, 0.02],
            [l, 0.5, 0.022],
            [l * 0.5 + dt * 0.5, 1.02, 0.016],
          ],
          t ? 0.4 : 0.52,
          0.04,
          e,
          n,
          0.45,
          Xs(0.4, 0.04),
        ),
        o * 0.4,
      );
    const c = s.map((l) => l.attributes.position.count);
    for (const l of s)
      l.attributes.uv || l.setAttribute('uv', new Q(new Float32Array(l.attributes.position.count * 2), 2));
    const i = zt(s);
    {
      const l = i.attributes.position,
        u = i.attributes.normal,
        f = [0, 0.04, -0.02];
      i.setAttribute('olN', u.clone());
      for (let h = 0; h < l.count; h++)
        (bu.set((l.getX(h) - f[0]) / z1, (l.getY(h) - f[1]) / zs, (l.getZ(h) - f[2]) / Y1).normalize(),
          Ir.set(u.getX(h), u.getY(h), u.getZ(h)).lerp(bu, 0.7).normalize(),
          u.setXYZ(h, Ir.x, Ir.y, Ir.z));
    }
    {
      const l = new Float32Array(i.attributes.position.count);
      let u = 0;
      (c.forEach((f, h) => {
        (l.fill(a[h], u, u + f), (u += f));
      }),
        i.setAttribute('olK', new Q(l, 1)));
    }
    return Lo(i, (l, u, f) => {
      const h = Math.atan2(Math.hypot(l, f), u - 0.05),
        d = Xt(0.5, 0.58, h) * Xt(0.92, 0.84, h) * (u < 0.5 ? 1 : 0),
        p = J0(o0.hair, o0.hairW, Xt(0.06, -0.12, l)),
        M = 1 + 1.4 * d;
      return [p[0] * M, p[1] * M * 1.02, p[2] * M * 1.1];
    });
  });
}
function m8() {
  return H0('knot', () => {
    const t = Ws(m0(16, 8), m0(10, 6), (e, n, s) => [
      ho[0] + e * 0.15,
      ho[1] + n * 0.12 + 0.03 * Math.max(0, n),
      ho[2] + s * 0.13,
    ]);
    return Lo(t, (e, n, s) => {
      const o = Math.atan2(e - ho[0], s - ho[2]),
        a = 1 - 0.3 * Math.pow(0.5 + 0.5 * Math.sin(o * 2 + (n - ho[1]) * 55), 6) + 1.2 * Xt(0.5, 0.56, n),
        r = J0(o0.hair, o0.hairW, Xt(0.03, -0.1, e));
      return [r[0] * a, r[1] * a, r[2] * a * 1.1];
    });
  });
}
function b8(t, e, n, s, o) {
  return H0(`fall|${t}|${e}`, () => {
    const a = I.LV === 2,
      r = a ? 3 : 2,
      c = [];
    for (let l = 0; l < r; l++) {
      const u = l / (r - 1) - 0.5,
        f = u * n * 0.7,
        h = u * s * (o ? 1.15 : 0.7),
        d = (n / r) * 1.45,
        p = (s / r) * 1.45,
        M = o ? -e - 0.05 - (0.08 * ((l * 7) % 3)) / 2 : -e - 0.07,
        b = [
          q(f * 0.95, 0.06, -0.02 * Math.abs(u)),
          q(f + (h - f) * 0.33, -e * 0.33, -0.03 * Math.abs(u)),
          q(f + (h - f) * 0.66, -e * 0.66, -0.03 * Math.abs(u)),
          q(h, M, -0.02 * Math.abs(u)),
        ];
      c.push(
        Ec(
          b,
          (x) => (d + (p - d) * x) * (o ? 1 - 0.85 * x ** 1.6 : 1),
          (x) => 0.07 * (1 - (o ? 0.6 : 0.25) * x),
          a ? 5 : 3,
          4,
          q(f, -e / 2, 0.45),
          Xs(d, 0.07),
        ),
      );
    }
    const i = zt(c);
    return Lo(i, (l, u, f) => {
      const h = 1.1 + 0.9 * Math.exp(-((l / (n * 0.22)) ** 2)) * Xt(0.01, -0.03, f),
        d = J0(o0.hair, o0.hairW, 0.55);
      return [d[0] * h, d[1] * h, d[2] * h * 1.1];
    });
  });
}
function Es(t, e, n, s, o, a, r) {
  const c = e.clone().normalize(),
    i = q(-c.y, c.x, 0.3).normalize(),
    l = [
      t.clone().addScaledVector(c, -0.02),
      t
        .clone()
        .addScaledVector(c, n * 0.5)
        .addScaledVector(i, n * 0.08 * r),
      t.clone().addScaledVector(c, n),
    ];
  if (
    (o.push(
      so(
        l,
        (u) => s * (1 - 0.3 * u) * (1 + 0.15 * Math.sin(u * 9 + a)) + 0.004,
        (u) => s * (1 - 0.3 * u) + 0.004,
        m0(3, 2),
        m0(4, 3),
        {
          up: q(0, 0, 1),
          tip: s * 0.8,
          col: (u) =>
            a === 0 && u < 0.3 ? J0(o0.coralR, o0.coral, u / 0.3) : J0(o0.coral, [1, 0.9, 0.82], 0.5 * u),
        },
      ),
    ),
    a < (I.LV === 2 ? 2 : 1))
  ) {
    const u = t.clone().addScaledVector(c, n * 0.92),
      f = a === 0 ? 3 : 2;
    for (let h = 0; h < f; h++) {
      const d = f === 3 ? h - 1 : h ? 1 : -1,
        p = c
          .clone()
          .applyAxisAngle(q(0, 0, 1), d * 0.62 + 0.1 * r)
          .add(q(0, 0, (h - 0.5) * 0.5 * r))
          .normalize();
      Es(u, p, n * (0.62 - 0.08 * Math.abs(d)), s * 0.72, o, a + 1, -r);
    }
  }
}
function w8() {
  return H0('coralCrown', () => {
    const t = [],
      e = (n, s) => xe(n, s, 0.03);
    return (
      Es(e(-0.5, 1.12), q(-0.25, 1, 0.2), 0.13, 0.03, t, 0, 1),
      Es(e(-1, 0.98), q(-0.75, 0.9, 0.1), 0.12, 0.028, t, 0, -1),
      Es(e(-1.45, 0.75), q(-1, 0.6, -0.1), 0.1, 0.026, t, 0, 1),
      Es(e(-0.8, 1.32), q(-0.35, 1, -0.35), 0.1, 0.026, t, 1, -1),
      zt(t)
    );
  });
}
function Ru(t, e) {
  return H0('barn|' + t, () => {
    const n = [];
    for (const [s, o, a] of e) {
      const r = Q1(
        [
          [0.036, 0],
          [0.026, 0.028],
          [0.015, 0.034],
          [0.01, 0.024],
          [0, 0.022],
        ],
        5,
        0,
        ke,
        !0,
      );
      r.scale(a, a, a);
      const c = r.attributes.position,
        i = new Float32Array(c.count * 3);
      for (let l = 0; l < c.count; l++) {
        const u = Math.hypot(c.getX(l), c.getZ(l)) / a,
          f = c.getY(l) / a,
          h = u < 0.017 && f > 0.02 ? 0.12 : 1 - 0.25 * Xt(0.03, 0, f);
        i.set([h, h, h * 0.98], l * 3);
      }
      (r.setAttribute('vcol', new Q(i, 3)),
        r.applyQuaternion(new Kt().setFromUnitVectors(q(0, 1, 0), o.clone().normalize())),
        r.translate(s.x, s.y, s.z),
        n.push(r));
    }
    return zt(n);
  });
}
function g8() {
  return H0('comb', () => {
    const t = [],
      e = q(ho[0] + 0.12, ho[1] + 0.02, ho[2] + 0.04);
    for (let n = 0; n < 5; n++) {
      const s = -0.9 + n * 0.45,
        o = q(Math.cos(s) * 0.9 + 0.3, Math.sin(s) * 0.6 + 0.55, 0.15).normalize(),
        a = 0.13 + 0.05 * (n === 2 ? 1 : 0) + 0.02 * (n % 2),
        r = q(-o.y, o.x, 0),
        c = [
          e,
          e
            .clone()
            .addScaledVector(o, a * 0.5)
            .addScaledVector(r, a * 0.12),
          e
            .clone()
            .addScaledVector(o, a * 0.85)
            .addScaledVector(r, -a * 0.05),
          e
            .clone()
            .addScaledVector(o, a)
            .addScaledVector(r, -a * 0.22),
        ];
      t.push(
        so(
          c,
          (i) => 0.028 * Math.pow(1 - i, 0.9) + 0.003,
          (i) => 0.012 * (1 - 0.6 * i) + 0.002,
          m0(4, 3),
          4,
          { up: q(0, 0, 1), tip: 0.012 },
        ),
      );
    }
    return (t.push(Ln(Z1(0.03, m0(8, 6), m0(5, 4)), e.toArray(), null, [1, 1, 0.8])), zt(t));
  });
}
const Zo = 1.02,
  vn = { rT: 0.29, rB: 0.6, h: 0.43 },
  Qh = (t, e) =>
    (vn.rT + (vn.rB - vn.rT) * (0.25 * e + 0.75 * e ** 1.5)) *
    (1 + 0.075 * e ** 1.2 * Math.sin(t * 9 + 0.3) + 0.025 * e * e * Math.sin(t * 17 + 1)),
  v2 = (t, e) => 0.04 * Math.max(0, -Math.cos(t)) * e;
function Xu(t, e) {
  const n = [],
    s = [],
    o = [],
    a = [],
    r = e + 1;
  for (const l of t) {
    if (!l) continue;
    const [u, f, h, d, p = 1] = l;
    for (let M = 0; M <= e; M++) {
      const b = (M / e) * ke,
        x = Qh(b, u) + f;
      (n.push(Math.sin(b) * x, -u * vn.h - v2(b, u) + h, Math.cos(b) * x * En),
        o.push((b * (vn.rT + vn.rB)) / 2, d),
        a.push(p));
    }
  }
  let c = 0;
  for (let l = 0; l < t.length - 1; l++)
    if (t[l]) {
      if (t[l + 1])
        for (let u = 0; u < e; u++) {
          const f = c * r + u,
            h = f + r;
          s.push(f, h, f + 1, f + 1, h, h + 1);
        }
      c++;
    }
  const i = new A0();
  return (
    i.setAttribute('position', new F(n, 3)),
    i.setAttribute('uv', new F(o, 2)),
    i.setIndex(s),
    i.computeVertexNormals(),
    Kh(i),
    a.some((l) => l !== 1) && i.setAttribute('olK', new F(a, 1)),
    i
  );
}
const x8 = (t, e, n, s = -0.03) => [
  ...(n ? [t, (t + e) / 2, e] : [t, e]).map((o) => [
    o,
    0.004 + 0.008 * Math.sin((dt * (o - t)) / (e - t)),
    0,
    (o - t) * 2,
    1,
  ]),
  null,
  [e, 0.004, 0, 0.3, 1],
  [e, s, 0.003, 0.36, 0.5],
  null,
  [e, s, 0.003, 0.36, 0.5],
  [e - 0.08, s, 0, 0.42, 0],
];
function S8(t) {
  const e = t.attributes.position,
    n = new Float32Array(e.count * 3);
  for (let s = 0; s < e.count; s++) {
    const o = e.getX(s),
      a = e.getZ(s) / En,
      r = Math.hypot(o, a) || 1,
      c = Math.hypot(1, 0.12);
    n.set([o / r / c, -0.12 / c, (a / r / c) * En], s * 3);
  }
  return (t.setAttribute('olN', new Q(n, 3)), t);
}
const vc = 0.45;
function L8(t) {
  const e = Xt(0.45, 0.1, t);
  return e < 0.5 ? J0(o0.peach, o0.peachD, e * 2) : J0(o0.peachD, o0.verm, (e - 0.5) * 2);
}
let t3 = null;
function $8(t) {
  const e = t3;
  for (let n = 1; n < e.length; n++)
    if (t <= e[n][1]) {
      const [s, o] = e[n - 1],
        [a, r] = e[n];
      return s + (a - s) * Math.max(0, Math.min(1, (t - o) / (r - o || 1)));
    }
  return e[e.length - 1][0];
}
const R8 = 0.475;
function ku(t, e, n) {
  if (e < R8) {
    let a = (vc - e) / vn.h;
    ((a = (vc - e - v2(t, a)) / vn.h), (a = Math.max(0, Math.min(1, a))));
    const r = Qh(t, a) + n;
    return [q(Math.sin(t) * r, -a * vn.h - v2(t, a), Math.cos(t) * r * En), 'skirt'];
  }
  const s = e - 0.4,
    o = $8(s) + n;
  return [q(Math.sin(t) * o, s, Math.cos(t) * o * En), 'torso'];
}
const X8 = () => J0(_t(15136495), o0.foam, 0.12);
function yu(t) {
  return H0('foam|' + t, () => {
    const e = m0(72, 36),
      n = [],
      s = { pts: [], dirs: [] },
      o = () => {
        (s.pts.length > 2 && n.push({ pts: s.pts.slice(), dirs: s.dirs.slice() }),
          (s.pts = []),
          (s.dirs = []));
      };
    for (let c = 0; c <= e; c++) {
      const i = -dt + (c / e) * ke,
        [l] = ku(i, 0.3, 0),
        u = Ch(l.x, l.z),
        [f, h] = ku(i, u - 0.004, 0.012);
      if (h !== t) {
        o();
        continue;
      }
      (s.pts.push(f), s.dirs.push(q(Math.sin(i), 0, Math.cos(i))));
    }
    o();
    const a = [],
      r = X8();
    for (const c of n) {
      const i = c.pts.length;
      a.push(
        so(
          c.pts,
          () => 0.03,
          () => 0.016,
          Math.max(2, Math.round(i * 1)),
          m0(4, 3),
          {
            up: (l) => c.dirs[Math.min(i - 1, Math.round(l * (i - 1)))],
            root: 0.01,
            tip: 0.01,
            col: (l, u) => {
              const f = 0.86 + 0.14 * Math.sin(u);
              return [r[0] * f, r[1] * f, r[2] * f];
            },
          },
        ),
      );
    }
    return a.length ? zt(a) : null;
  });
}
function Au(t) {
  return H0('skirt|' + t, () => {
    const e = I.LV === 2,
      n = m0(45, 18);
    let s;
    if (t === 'body') {
      const o = m0(7, 3);
      s = Xu(
        Array.from({ length: o + 1 }, (a, r) => {
          const c = (r / o) * 0.9;
          return [c, 0, 0, c * vn.h];
        }),
        n,
      );
    } else s = S8(Xu(x8(0.9, 1, e), n));
    return Lo(s, (o, a, r) => {
      const c = Math.atan2(o, r / En),
        i = Math.min(1, -a / vn.h),
        l = 1 - 0.16 * i * (0.5 - 0.5 * Math.sin(c * 9 + 0.3)),
        u = B1(L8(vc + a), o, vc + a, r);
      return [u[0] * l, u[1] * l, u[2] * l];
    });
  });
}
function k8(t, e, n, s) {
  const o = Math.atan2(t, n),
    a = Math.pow(Math.max(0, -Math.cos(o)), 1.2),
    r = Xt(0, -0.17, e),
    c = 1 + 0.06 * r * Math.sin(o * 7 + 0.6),
    i = s ? 0.05 * r * Math.pow(Math.max(0, Math.sin(o * 5 + 1)), 3) : 0;
  return [t * c, e - 0.09 * a * r - i, n * c - 0.03 * a * r];
}
const _n = { r: 0.165, y: -0.185, rho: 0.016 };
function Ei(t, e) {
  return H0('slv|' + t + e, () => {
    const n = I.LV === 2,
      s = m0(11, 8),
      o = e < 0;
    let a;
    if (t === 'outer')
      a = n
        ? [
            [_n.r, _n.y + 0.002],
            [0.15, -0.14],
            [0.127, -0.095],
            [0.107, -0.05],
            [0.092, -0.01],
            [0.08, 0.02],
            [0.06, 0.04],
            [0, 0.05],
          ]
        : [
            [_n.r, _n.y + 0.002],
            [0.127, -0.095],
            [0.098, -0.015],
            [0.072, 0.03],
            [0, 0.05],
          ];
    else if (t === 'lining')
      a = [
        [0.072, -0.02],
        [0.1, -0.075],
        [0.125, -0.125],
        [_n.r - 0.013, _n.y],
      ];
    else {
      a = [];
      const i = n ? 6 : 4;
      for (let l = 0; l <= i; l++) {
        const u = -dt + (l / i) * ke;
        a.push([_n.r + _n.rho * Math.cos(u), _n.y + _n.rho * 1.1 * Math.sin(u)]);
      }
    }
    const r = Q1(a, s, 0, ke, !0),
      c = r.attributes.position;
    for (let i = 0; i < c.count; i++) {
      const l = k8(c.getX(i), c.getY(i), c.getZ(i), o);
      c.setXYZ(i, l[0], l[1], l[2]);
    }
    return (
      r.computeVertexNormals(),
      Kh(r),
      Lo(r, (i, l, u) => {
        const f = 0.66 + l,
          h = e * 0.33 + i;
        if (t === 'lining') {
          const b = 0.65 + 0.35 * Xt(0, -0.16, l),
            x = e > 0 ? o0.ivory : J0(o0.tide, o0.tideL, 0.4);
          return [x[0] * b, x[1] * b, x[2] * b];
        }
        if (t === 'hem') return e > 0 ? o0.verm : J0(o0.tide, o0.foam, 0.25);
        const d = e > 0 ? J0(o0.peach, o0.ivory, 0.25 + 0.3 * Xt(-0.02, 0.04, l)) : o0.peach,
          p = 1.03 - 0.1 * Xt(-0.02, -0.2, l),
          M = e > 0 ? d : B1(d, h, f - 0.6, u, 1);
        return [M[0] * p, M[1] * p, M[2] * p];
      })
    );
  });
}
function y8() {
  return H0('sash', () => {
    const t = m0(22, 12),
      e = Ih(0.1, Zo) / Math.cos(dt / t) + 0.004,
      n = Q1(
        [
          [e - 0.004, -0.06],
          [e + 0.008, -0.048],
          [e + 0.013, -0.015],
          [e + 0.013, 0.015],
          [e + 0.008, 0.048],
          [e - 0.004, 0.06],
        ],
        m0(28, 12),
        0,
        ke,
        !0,
      );
    return Lo(n, (s, o, a) => B1(o0.verm, s, 0.5 + o, a * En, 1));
  });
}
const Tu = 0.78,
  dc = -0.2,
  A8 = (t) => 0.035 + 0.17 * Math.pow(Math.sin(dt * Math.min(1, t * 1.05)), 0.8) * (1 - 0.15 * t),
  e3 = (t) => 0.04 + 0.2 * Math.pow(Math.sin(dt * Math.min(1, t * 1.02)), 0.75),
  Xn = (t) => -Tu * 0.55 + t * Tu;
function T8() {
  return H0('fishBody', () => {
    const t = m0(14, 8),
      e = [];
    for (let n = 0; n <= 6; n++) {
      const s = n / 6;
      e.push(q(0, 0.04 * Math.sin(dt * s) - 0.02 * s, Xn(s)));
    }
    return so(e, A8, e3, t, m0(10, 7), {
      up: q(0, 1, 0),
      tip: 0.04,
      root: 0.01,
      col: (n, s) => {
        const o = Math.sin(n * dt * 11 + 0.6),
          a = Xt(0.2, 0.9, -Math.sin(s));
        let r =
          o > 0.55
            ? J0(o0.ivory, o0.flameO, 0.15)
            : o < -0.8
              ? J0(o0.tide, o0.vermD, 0.5)
              : J0(o0.verm, o0.flame, 0.4 + 0.4 * o);
        return ((r = J0(r, o0.flameO, a * 0.35)), r);
      },
    });
  });
}
function E8() {
  return H0('fishMouth', () => {
    const t = Xn(1) - 0.01;
    return zt([Ln(Z1(1, m0(10, 6), m0(6, 4)), [0, -0.025, t + 0.005], [0.5, 0, 0], [0.075, 0.032, 0.03])]);
  });
}
function v8() {
  return H0('fishJaw', () => {
    const t = Xn(1),
      e = [q(0, -0.11, t - 0.16), q(0, -0.1, t - 0.04), q(0, -0.07, t + 0.05), q(0, -0.03, t + 0.1)];
    return so(
      e,
      (n) => 0.1 * (1 - 0.35 * n) + 0.01,
      (n) => 0.04 * (1 - 0.3 * n) + 0.008,
      m0(6, 3),
      m0(8, 5),
      {
        up: q(0, 1, 0.3),
        tip: 0.02,
        sq: 0.8,
        col: (n, s) => {
          const o = Xt(0.6, 1, n) * Xt(-0.2, 0.6, Math.sin(s));
          return J0(Math.sin(n * 9) > 0.4 ? o0.ivory : o0.verm, J0(o0.ivory, o0.white, 0.4), o);
        },
      },
    );
  });
}
function Wc(t, e, n, s, o, a, r = 7) {
  const c = e.clone().normalize(),
    i = o.clone().normalize(),
    l = a.clone(),
    u = [
      t.clone().addScaledVector(c, -0.02),
      t
        .clone()
        .addScaledVector(c, n * 0.32)
        .addScaledVector(i, n * 0.05),
      t
        .clone()
        .addScaledVector(c, n * 0.64)
        .addScaledVector(i, n * 0.1),
      t
        .clone()
        .addScaledVector(c, n * 0.88)
        .addScaledVector(i, n * 0.04)
        .addScaledVector(l, n * 0.08),
      t
        .clone()
        .addScaledVector(c, n)
        .addScaledVector(i, -n * 0.06)
        .addScaledVector(l, n * 0.18),
    ];
  return so(
    u,
    (f) => s * (0.9 + 0.3 * Math.sin(dt * Math.min(1, f * 1.6) * 0.75)) * Math.pow(1 - f, 1.1) + 0.003,
    (f) => s * 0.55 * (1 - 0.7 * f) + 0.002,
    m0(r, 4),
    4,
    {
      up: q(0, 0, 1).cross(c).lengthSq() > 0.01 ? i.clone().cross(c) : q(1, 0, 0),
      tip: 0.03,
      sq: 0.8,
      col: (f) => {
        const h = Math.sin(f * dt * 7) > 0.35 && f < 0.62 ? 1 : 0;
        let d =
          f < 0.55
            ? J0(o0.verm, o0.flame, f / 0.55)
            : f < 0.78
              ? J0(o0.flame, o0.flameO, (f - 0.55) / 0.23)
              : J0(o0.flameO, J0(o0.sea, o0.white, 0.25), (f - 0.78) / 0.22);
        return (h && (d = J0(d, o0.ivory, 0.8)), d);
      },
    },
  );
}
function rl(t, e, n, s, o, a, r) {
  const c = (l) => t.clone().addScaledVector(e, n * l),
    i = (l) => s.clone().addScaledVector(o, a * l);
  return qh(
    (l, u, f) => {
      const h = u * r * (1 - 0.18 * Math.sin(dt * l));
      return f.copy(c(h)).lerp(i(h), l);
    },
    m0(3, 2),
    m0(6, 3),
    {
      col: (l, u) => {
        const f = Math.sin(u * r * 26) > 0.55 ? 1 : 0;
        let h =
          u < 0.55
            ? J0(o0.verm, o0.flame, u / 0.55)
            : u < 0.8
              ? J0(o0.flame, o0.flameO, (u - 0.55) / 0.25)
              : J0(o0.flameO, J0(o0.sea, o0.white, 0.2), (u - 0.8) / 0.2);
        return (f && u < 0.78 && (h = J0(h, o0.ivory, 0.55)), h);
      },
    },
  );
}
function V8(t) {
  return H0('fan' + t, () => {
    const e = [],
      n = [],
      s = m0(7, 5),
      o = q(t * 0.12, -0.04, dc),
      a = [];
    for (let r = 0; r < s; r++) {
      const c = r / (s - 1),
        i = 1.2 - c * 2.75,
        l = q(t * Math.cos(i), -0.16 - 0.06 * Math.sin(dt * c), Math.sin(i)).normalize(),
        u = 0.5 + 0.22 * Math.sin(dt * Math.min(1, c * 1.15)) + (r % 2 ? -0.07 : 0);
      (a.push({ d: l, len: u }),
        e.push(Wc(o, l, u, 0.05, q(0, -1, 0).cross(l).multiplyScalar(t), q(0, -1, 0), 6)));
    }
    for (let r = 0; r < s - 1; r++) n.push(rl(o, a[r].d, a[r].len, o, a[r + 1].d, a[r + 1].len, 0.9));
    return { rays: zt(e), webs: zt(n) };
  });
}
function G8() {
  return H0('dorsal', () => {
    const t = [],
      e = [],
      n = m0(6, 4),
      s = [];
    for (let o = 0; o < n; o++) {
      const a = o / (n - 1),
        r = 0.78 - a * 0.55,
        c = Xn(r),
        i = e3(r) * 0.92 + 0.04 * Math.sin(dt * r),
        l = q(0, i, c),
        u = q(0, 1, -0.35 - 0.5 * a).normalize(),
        f = 0.42 + 0.2 * Math.sin(dt * Math.min(1, a * 1.4)) - 0.08 * a;
      (s.push({ root: l, d: u, len: f }),
        t.push(Wc(l, u, f, 0.04, q(0, 0, o % 2 ? 1 : -1), q(0, -0.2, -1), 7)));
    }
    for (let o = 0; o < n - 1; o++)
      e.push(rl(s[o].root, s[o].d, s[o].len, s[o + 1].root, s[o + 1].d, s[o + 1].len, 0.7));
    return { rays: zt(t), webs: zt(e) };
  });
}
function Z8() {
  return H0('tailFin', () => {
    const t = [],
      e = [],
      n = m0(4, 3),
      s = q(0, -0.01, Xn(0) + 0.01),
      o = [];
    for (let a = 0; a < n; a++) {
      const r = a / (n - 1),
        c = -0.75 + r * 1.5,
        i = q(0, Math.sin(c), -Math.cos(c)).normalize(),
        l = 0.26 + 0.06 * Math.abs(c);
      (o.push({ d: i, len: l }), t.push(Wc(s, i, l, 0.035, q(1, 0, 0), q(0, Math.sign(c) * 0.5, -0.5), 6)));
    }
    for (let a = 0; a < n - 1; a++) e.push(rl(s, o[a].d, o[a].len, s, o[a + 1].d, o[a + 1].len, 0.85));
    return { rays: zt(t), webs: zt(e) };
  });
}
function B8() {
  return H0('feelers', () => {
    const t = [];
    for (const e of [-1, 1])
      t.push(Wc(q(e * 0.06, -0.08, Xn(0.95)), q(e * 0.5, -1, 0.6), 0.12, 0.018, q(e, 0, 0), q(0, 0, 1), 4));
    return zt(t);
  });
}
const Un = 10,
  Ua = 0.165;
function z8(t) {
  return H0('whip' + t, () => {
    const e = t / Un,
      n = (t + 1) / Un,
      s = [],
      o = (i) => 0.036 * (1 - 0.72 * i) + 0.008,
      a = (i) =>
        i < 0.3
          ? J0(o0.vermD, o0.flame, i / 0.3)
          : i < 0.62
            ? J0(o0.flame, o0.flameO, (i - 0.3) / 0.32)
            : i < 0.84
              ? J0(o0.flameO, [1, 0.78, 0.36], (i - 0.62) / 0.22)
              : J0([1, 0.78, 0.36], J0(o0.sea, o0.white, 0.3), (i - 0.84) / 0.16),
      r = so(
        [q(0, 0.014, 0), q(0, -Ua * 0.5, 0), q(0, -Ua - 0.014, 0)],
        (i) => o(e + (n - e) * i),
        (i) => o(e + (n - e) * i),
        m0(3, 1),
        m0(7, 4),
        {
          up: q(0, 0, 1),
          col: (i, l) => {
            const u = a(e + (n - e) * i),
              f = 0.8 + 0.2 * (Math.sin(l * 2 + (e + (n - e) * i) * 70) > 0 ? 1 : 0);
            return [u[0] * f, u[1] * f, u[2] * f];
          },
        },
      );
    s.push(r);
    const c = Un - 3;
    if (t >= c) {
      const i = (t - c) / 2,
        l = t === Un - 1 ? [1, -1, 0] : [t % 2 ? 1 : -1];
      for (const u of l) {
        const f = u === 0 ? dt / 2 : u > 0 ? 0.3 : dt + 0.3,
          h = q(Math.cos(f), 0, Math.sin(f)),
          d = q(0, -Ua * (u === 0 ? 1 : 0.7), 0),
          p = u === 0 ? 0.2 : 0.2 + 0.06 * i,
          M = q(0, 1, 0),
          b = d
            .clone()
            .addScaledVector(M, p)
            .addScaledVector(h, u === 0 ? 0 : p * 0.42),
          x = [
            d,
            d
              .clone()
              .addScaledVector(M, p * 0.3)
              .addScaledVector(h, p * 0.22),
            d
              .clone()
              .addScaledVector(M, p * 0.68)
              .addScaledVector(h, p * 0.38),
            b,
          ];
        (u === 0 && (x[1].addScaledVector(q(0, 0, 1), 0.03), x[2].addScaledVector(q(0, 0, 1), 0.02)),
          s.push(
            so(
              x,
              (S) =>
                (u === 0 ? 0.05 : 0.068) *
                  Math.pow(Math.sin(dt * Math.min(1, 0.18 + S * 0.95)), 0.7) *
                  (1 - 0.55 * S) +
                0.003,
              (S) => 0.012 * (1 - 0.6 * S) + 0.003,
              m0(5, 3),
              4,
              {
                up: h.clone().cross(M).lengthSq() > 0.01 ? h : q(1, 0, 0),
                tip: 0.02,
                root: 0.004,
                col: (S) => J0(a(Math.min(1, e + 0.05)), J0(o0.sea, o0.white, 0.35), Xt(0.35, 1, S)),
              },
            ),
          ));
      }
    }
    return zt(s);
  });
}
function Y8() {
  return H0('handle', () =>
    zt([
      Q1(
        [
          [0, -0.13],
          [0.03, -0.125],
          [0.034, -0.1],
          [0.03, 0.05],
          [0.036, 0.08],
          [0.02, 0.1],
          [0, 0.11],
        ],
        m0(10, 6),
        0,
        ke,
        !0,
      ),
    ]),
  );
}
function H8() {
  return H0('handleGold', () =>
    zt([
      Q1(
        [
          [0.03, -0.11],
          [0.04, -0.1],
          [0.04, -0.085],
          [0.031, -0.075],
        ],
        m0(10, 6),
        0,
        ke,
        !0,
      ),
      Q1(
        [
          [0.031, 0.04],
          [0.042, 0.055],
          [0.042, 0.075],
          [0.03, 0.09],
        ],
        m0(10, 6),
        0,
        ke,
        !0,
      ),
      ...[0, 1, 2, 3, 4].map((t) => {
        const e = (t / 5) * ke;
        return z6(
          [Math.sin(e) * 0.035, 0.07, Math.cos(e) * 0.035],
          [Math.sin(e), 0.5, Math.cos(e)],
          0.07,
          0.01,
          4,
        );
      }),
    ]),
  );
}
const N8 = en({
    SRX: -0.3,
    SRZ: 0.5,
    ERX: -0.45,
    WR: 0.2,
    SLX: -0.12,
    SLZ: 0.38,
    ELX: -0.35,
    WL: 0.3,
    HX: 0.06,
    TY: 0.12,
    HY: -0.1,
    BX: -0.02,
  }),
  _8 = en({
    SRX: -2.9,
    SRZ: 0.7,
    ERX: -0.5,
    WR: -0.3,
    TY: -0.5,
    HY: 0.35,
    BX: -0.12,
    SLX: -0.6,
    SLZ: 0.8,
    ELX: -1,
  }),
  P8 = en({
    SRX: -0.85,
    SRZ: -0.05,
    ERX: -0.05,
    WR: 0.6,
    TY: 0.55,
    HY: -0.35,
    BX: 0.3,
    BF: 0.12,
    BY: -0.06,
    SLX: 0.3,
    SLZ: 0.7,
    ELX: -0.6,
  }),
  I8 = en({ SRX: -1.5, SRZ: -0.45, ERX: -1.1, TY: 0.6, HY: -0.3, BX: 0.05, SLX: -0.3, SLZ: 0.6, ELX: -1.2 }),
  D8 = en({
    SRX: -1.45,
    SRZ: 1.45,
    ERX: -0.1,
    TY: -0.65,
    HY: 0.35,
    BX: 0.15,
    SLX: -0.5,
    SLZ: 0.9,
    ELX: -0.8,
  }),
  K8 = {
    atk: [_8, P8],
    atk2: [I8, D8],
    cast: en({
      SRX: -1.55,
      SRZ: 0.25,
      ERX: -0.15,
      SLX: -1.55,
      SLZ: 0.25,
      ELX: -0.15,
      BX: 0.18,
      HX: -0.12,
      TY: 0.1,
    }),
    castUp: [
      en({
        SRX: -3,
        SRZ: 0.5,
        ERX: -0.15,
        WR: 0.2,
        SLX: -0.9,
        SLZ: 0.9,
        ELX: -1.3,
        HX: -0.3,
        BX: -0.15,
        BY: 0.04,
        TY: 0.1,
      }),
      en({ SRX: -1.2, SRZ: 0.5, ERX: -0.1, SLX: -1, SLZ: 1, ELX: -0.3, HX: 0.1, BX: 0.3, BY: -0.1, TX: 0.1 }),
    ],
    spin: en({ SRZ: 1.6, SLZ: 1.5, SRX: -0.3, SLX: -0.3, ERX: -0.15, ELX: -0.4, BY: -0.04, TY: 0, HY: 0 }),
    dash: en({
      BX: 0.7,
      BY: -0.12,
      BF: 0.25,
      HX: -0.5,
      SRX: 0.9,
      SLX: 0.9,
      SRZ: 0.4,
      SLZ: 0.4,
      ERX: -0.2,
      ELX: -0.2,
    }),
    hit: en({
      BX: -0.2,
      BY: -0.05,
      HX: -0.3,
      TX: -0.12,
      SRZ: 0.8,
      SLZ: 0.8,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -1,
      ELX: -1,
    }),
  };
function O8(t) {
  const e = I.LV,
    n = e === 2,
    o = G6({
      scale: 2.12,
      tw: Zo,
      top: 16777215,
      legs: { thigh: u1, shin: u1, foot: u1, thick: 1.1 },
      arms: { upper: 16777215, shoulder: 16777215, forearm: 16777215, hand: ki, thick: 1.05 },
      face: { none: !0, skin: ki },
      headGeo: r8,
    }),
    { M: a, torso: r, head: c, rig: i } = o,
    l = a.t(16777215),
    u = a.t(16777215, { side: $e }),
    f = a.t(Ya),
    h = a.t(ki),
    d = a.t(u1),
    p = r.children[0];
  {
    const y = p.geometry.attributes.position,
      X = [];
    for (let L = 0; L < y.count; L++) {
      const w = y.getX(L),
        R = y.getY(L),
        E = y.getZ(L);
      if (Math.abs(w) > 1e-5 || E < -1e-5) break;
      X.push([E, R]);
    }
    if (
      ((t3 =
        X.length > 2
          ? X
          : [
              [0.28 * Zo, -0.03],
              [0.27 * Zo, 0.22],
              [0.21 * Zo, 0.41],
              [0, 0.505],
            ]),
      n && X.length > 2)
    ) {
      const L = H0('torsoFine', () => {
        const w = [X[0]];
        for (let z = 1; z < X.length; z++) {
          const [t0, j] = X[z - 1],
            [y0, D0] = X[z],
            kt = Math.max(1, Math.ceil(Math.hypot(y0 - t0, D0 - j) / 0.06));
          for (let h0 = 1; h0 <= kt; h0++) w.push([t0 + ((y0 - t0) * h0) / kt, j + ((D0 - j) * h0) / kt]);
        }
        const R = new P5(
            w.map(([z, t0]) => new pr(z, t0)),
            18,
          ),
          E = [0];
        for (let z = 1; z < w.length; z++)
          E.push(E[z - 1] + Math.hypot(w[z][0] - w[z - 1][0], w[z][1] - w[z - 1][1]));
        const V = R.attributes.uv;
        for (let z = 0; z < V.count; z++) V.setY(z, E[z % w.length]);
        return ((R.userData.uvU = p.geometry.userData.uvU), R);
      });
      p.geometry = L;
      for (const w of p.children) w.userData.isOutline && (w.geometry = L);
    }
  }
  (gu(p, (y, X, L) => {
    const w = 0.4 + X,
      R = J0(o0.peach, o0.ivory, Xt(0.3, 0.48, X) * 0.5);
    return B1(R, y, w, L * En);
  }),
    xs(p, 'brocade', [1.6, 1.8], 0.3));
  for (const [y, X] of [
    [o.shR, -1],
    [o.shL, 1],
  ]) {
    const L = y.children.find((w) => w.isMesh);
    L &&
      (gu(L, (w, R, E) => (X > 0 ? J0(o0.peach, o0.ivory, 0.2) : B1(o0.peach, -0.3, 0.62 + R, 0))),
      xs(L, 'brocade', [1.6, 1.8], 0.3));
  }
  for (const y of [o.hipR, o.hipL, o.kneeR, o.kneeL])
    for (const X of y.children.slice()) X.isMesh && y.remove(X);
  r.add(
    Mt(
      X0(
        H0('neck', () =>
          I.shapedRevolve(
            [
              [0.072, 0.38],
              [0.068, 0.44],
              [0.06, 0.5],
              [0.058, 0.56],
              [0, 0.6],
            ],
            m0(12, 6),
            (y, X, L) => [y, X, L * 0.9 - 0.006],
          ),
        ),
        h,
        { outline: !1 },
      ),
      0.35,
    ),
  );
  const M = [];
  {
    const y = new C();
    (A2(y, 0.155, -0.035, -0.004, 0.25), c.add(y));
    const X = 0.07,
      L = 0.036;
    (y.add(
      X0(
        H0('socket', () => La(X * 1.3, L * 1.55, 0.03, 0.25, 1)),
        To(yi),
        { outline: !1 },
      ),
    ),
      y.add(
        X0(
          H0('iris', () => La(X, L, 0.03, 0.2, 1)),
          Pr(...Ai),
          { outline: !1, cast: !1, pos: [0, -0.002, 0.012] },
        ),
      ),
      y.add(
        X0(
          H0('slit', () => La(X * 0.18, L * 0.9, 0.016)),
          To(397326),
          { outline: !1, pos: [0, -0.003, 0.026] },
        ),
      ),
      y.add(
        X0(
          H0('lid', () => {
            const w = X * 1.3,
              R = L * 1.55,
              E = [];
            for (let V = 0; V <= 10; V++) {
              const z = -1.02 + (V / 10) * 2.04;
              E.push([
                z * w,
                R * Math.pow(Math.max(0, 1 - z * z), 0.6) + 0.25 * R * Math.max(0, z) ** 2 + 0.006,
              ]);
            }
            return (
              E.push([w * 1.25, R * 0.55], [w * 1.5, R * 0.8]),
              c8(
                E,
                (V) => 0.004 + 0.022 * Math.sin(dt * Math.min(1, V * 1.12)) ** 0.7 * (0.45 + 0.55 * V),
                0.034,
              )
            );
          }),
          To(yi),
          { outline: !1 },
        ),
      ),
      M.push(y));
  }
  {
    const y = new C();
    (A2(y, -0.16, -0.03, 0.03, -0.32),
      c.add(y),
      y.add(
        X0(
          H0('mslot', () => La(0.1, 0.034, 0.012, 0.6, -1)),
          To(133130),
          { outline: !1 },
        ),
      ),
      y.add(
        X0(
          H0('mglow', () => La(0.078, 0.02, 0.012, 0.6, -1)),
          Pr(...Ai),
          { outline: !1, cast: !1, pos: [0, 0, 0.006] },
        ),
      ),
      M.push(y));
  }
  ((o.eyes = M),
    c.add(
      X0(
        Lu('brow', [
          {
            p: [
              [0.06, 0.05],
              [0.12, 0.082],
              [0.2, 0.094],
              [0.285, 0.07],
            ],
            w: [0.022, 0.01],
          },
        ]),
        To(yi),
        { outline: !1 },
      ),
    ),
    c.add(
      X0(
        Lu('tear', [
          {
            p: [
              [0.13, -0.085],
              [0.14, -0.13],
              [0.135, -0.18],
              [0.145, -0.24],
            ],
            w: [0.016, 0.006],
          },
        ]),
        To(u1),
        { outline: !1 },
      ),
    ),
    c.add(Mt(X0(i8(), a.t(10924735), { outline: !1 }), 0.35)),
    c.add(Mt(X0(l8(), a.t(W6), { outline: !1 }), 0.6)),
    c.add(xs(Oe(Mt(X0(d8(), d, { outline: ee }), 0.55), 0.9), 'engrave', [3, 3], 0.25, E2)),
    c.add(Mt(X0(p8(), f, { outline: !1 }), 1)),
    c.add(fn(Mt(X0(M8(), l, { outline: Eo }), 0.5), 'hair', [4, 1.5], 0.4)),
    c.add(fn(Mt(X0(m8(), l, { outline: Eo }), 0.45), 'hair', [3, 3], 0.5)),
    c.add(Mt(X0(g8(), f, { outline: n ? ee : !1 }), 1)),
    c.add(Oe(Mt(X0(w8(), l, { outline: ee }), 0.3), 0.9)),
    n &&
      c.add(
        Mt(
          X0(
            Ru('head', [
              [xe(-0.75, 1, 0.035), xe(-0.75, 1, 1).sub(xe(-0.75, 1, 0)), 1],
              [xe(-1.15, 0.7, 0.03), q(-1, 0.6, 0), 0.8],
              [xe(-0.35, 1.2, 0.03), q(-0.3, 1, 0.2), 0.7],
            ]),
            a.t(wu),
            { outline: !1 },
          ),
          0.3,
        ),
      ));
  const b = n ? 3 : 2,
    x = n ? [0.25, 0.25, 0.27] : [0.36, 0.38],
    S = n ? [0.3, 0.28, 0.24, 0.12] : [0.3, 0.24, 0.12],
    k = Dr(c, [0, 0.28, -0.36], b, x, (y, X) => {
      y.add(
        fn(
          Mt(Oe(X0(b8(X, x[X], S[X], S[X + 1], X === b - 1), l, { outline: Eo }), X ? 0.75 : 1), 0.5),
          'hair',
          [3, 1.2],
          0.45,
        ),
      );
    });
  r.add(
    fn(
      X0(I.ringG(0.145, 0.03, 6, m0(18, 10), 8), a.t(T2), {
        pos: [0, 0.452, 0],
        rot: [dt / 2 + 0.25, 0, 0],
        scale: [1, 0.92, 1],
      }),
      'border',
      [6, 1],
      0.7,
      Ya,
    ),
  );
  const A = [
      [0.95, 0.468],
      [0.35, 0.41],
      [-0.15, 0.33],
      [-0.55, 0.24],
      [-0.85, 0.15],
    ],
    g = [
      [-0.95, 0.468],
      [-0.42, 0.405],
      [-0.14, 0.35],
    ],
    m = (y, X) => y.map(([L, w], R) => [L, Math.min(0.468, w + X * (R ? 1 : 0))]);
  r.add(
    fn(
      X0(
        N6('dhbFInner' + fc, Zo, [m([...A.slice(0, 2), [0, 0.355]], 0.036), m(g, 0.036)], 0.05, 0.008),
        a.t(Oh),
        { outline: !1 },
      ),
      'silk',
      [1.2, 0.15],
      0.35,
    ),
  );
  const $ = H6('dhbFCollar' + fc, Zo, [A, g], 0.075, 0.016);
  let G = 0;
  {
    const y = $.attributes.uv;
    for (let X = 0; X < y.count; X++) G = Math.max(G, y.getX(X));
  }
  r.add(fn(Mt(X0($, a.t(T2), { outline: !1 }), 0.4), 'border', [G / 0.06, 1], 0.75, Ya));
  const N = new C();
  ((N.position.y = 0.05), i.add(N), (o.skirt = N));
  {
    const y = yu('skirt'),
      X = yu('torso');
    (y && N.add(Mt(Oe(X0(y, l, { outline: n ? ee : !1 }), 0.6), 0.55)),
      X && r.add(Mt(Oe(X0(X, l, { outline: n ? ee : !1 }), 0.6), 0.55)));
  }
  (N.add(xs(X0(Au('body'), u, { outline: Eo }), 'brocade', [2.2, 2.4], 0.3)),
    N.add(fn(Mt(X0(Au('hem'), l, { outline: Eo }), 0.45), 'border', [26, 2], 0.5, K6)),
    r.add(
      fn(Mt(X0(y8(), l, { pos: [0, 0.1, 0], scale: [1, 1, En], outline: Eo }), 0.45), 'twill', [10, 9], 0.45),
    ));
  const Y = Ih(0.1, Zo) * En + 0.02;
  (r.add(
    Mt(
      X0(
        H0('plaque', () => {
          const y = new ye(0.075, 0.075, 0.018, m0(16, 8));
          return (y.rotateX(dt / 2), y);
        }),
        f,
        { outline: ee, pos: [0, 0.1, Y] },
      ),
      1,
    ),
  ),
    r.add(
      Mt(
        X0(
          H0('ly', () =>
            zt([
              Ln(new Tt(0.09, 0.016, 0.01), [0, 0.03, 0]),
              Ln(new Tt(0.036, 0.016, 0.01), [-0.027, 0, 0]),
              Ln(new Tt(0.036, 0.016, 0.01), [0.027, 0, 0]),
              Ln(new Tt(0.09, 0.016, 0.01), [0, -0.03, 0]),
            ]),
          ),
          a.t(Wh),
          { outline: !1, pos: [0, 0.1, Y + 0.012] },
        ),
        0.5,
      ),
    ));
  const K = [];
  for (const [y, X] of [
    [-0.05, 0],
    [0.05, 1],
  ]) {
    const L = Dr(r, [y, 0.05, Y - 0.005], 2, [0.2, 0.2], (w, R) => {
      const E = xu(`sash${X}${R}`, 0.07 - R * 0.008, 0.062 - R * 0.012, 0.21, 0.012, 0.4, 0, R ? 0.03 : 0);
      w.add(
        fn(
          Oe(
            Mt(
              X0(
                H0(`sashP${X}${R}`, () =>
                  Lo(E.clone(), (V, z) => (X === 0 ? B1(o0.verm, -0.1, 0.45 - R * 0.2 + z, 0.3) : o0.verm)),
                ),
                l,
                { outline: ee },
              ),
              0.45,
            ),
            0.7,
          ),
          'twill',
          [2, 4],
          0.45,
        ),
      );
    });
    K.push(L);
  }
  for (const [y, X] of [
    [o.elR, -1],
    [o.elL, 1],
  ])
    (y.add(xs(X0(Ei('outer', X), l, { outline: Eo }), 'brocade', [1.6, 1.8], 0.3)),
      y.add(fn(X0(Ei('lining', X), l, { outline: !1 }), 'silk', [4, 3], 0.4)),
      y.add(
        fn(Mt(X0(Ei('hem', X), l, { outline: n ? ee : !1 }), 0.45), 'border', [14, 1], 0.7, X > 0 ? Ya : E2),
      ));
  o.shR.add(
    xs(
      Mt(
        X0(
          H0('crust', () =>
            Ws(m0(14, 8), m0(10, 6), (y, X, L) => {
              const w = 1 + 0.12 * Math.sin(y * 9 + L * 7) * Math.sin(X * 8 + 1);
              return [y * 0.125 * w - 0.01, Math.max(-0.03, X * 0.085) * w + 0.035, L * 0.12 * w];
            }),
          ),
          d,
          { outline: n ? ee : !1 },
        ),
        0.5,
      ),
      'leather',
      [3, 3],
      0.4,
    ),
  );
  {
    const y = [];
    for (let X = 0; X < (n ? 6 : 5); X++) {
      const L = X * 2.39,
        w = 0.04 + 0.065 * ((X * 0.37) % 1),
        R = q(Math.cos(L) * w * 6, 1, Math.sin(L) * w * 6).normalize();
      y.push([q(Math.cos(L) * w - 0.01, 0.1 - w * 0.35, Math.sin(L) * w), R, 0.8 + 0.4 * ((X * 0.61) % 1)]);
    }
    (n && o.shR.add(Mt(X0(Ru('sh', y), a.t(wu), { outline: !1 }), 0.3)),
      o.shR.add(
        Oe(
          Mt(
            X0(
              H0('shCoral', () => {
                const X = [];
                return (
                  Es(q(-0.04, 0.1, -0.03), q(-0.4, 1, -0.3), 0.12, 0.03, X, 0, 1),
                  Es(q(-0.09, 0.07, 0.04), q(-1, 0.6, 0.25), 0.09, 0.026, X, 1, -1),
                  zt(X)
                );
              }),
              l,
              { outline: ee },
            ),
            0.3,
          ),
          0.9,
        ),
      ));
  }
  const Z = [];
  for (const [y, X, L] of n
    ? [
        [[-0.21, 0.36, -0.12], 3, 0.06],
        [[-0.12, 0.3, -0.2], 3, 0.05],
      ]
    : [[[-0.18, 0.34, -0.14], 2, 0.06]])
    Z.push(
      Dr(r, y, X, [0.18, 0.18, 0.18], (w, R) => {
        w.add(
          Oe(
            Mt(
              X0(
                H0(`kelp${L}${R}${X}`, () =>
                  Lo(
                    xu(
                      `kelpR${L}${R}`,
                      L * (1 - R * 0.15),
                      L * (1 - (R + 1) * 0.15) * (R === X - 1 ? 0.3 : 1),
                      0.19,
                      0.008,
                      0.6,
                      0.02,
                      R === X - 1 ? 0.04 : 0,
                    ).clone(),
                    (E) => {
                      const V = Xt(0.4, 1, Math.abs(E) / (L * 0.5));
                      return J0(_t(J6), _t(5925418), V * 0.6);
                    },
                  ),
                ),
                u,
                { outline: !1 },
              ),
              0.5,
            ),
            0.7,
          ),
        );
      }),
    );
  const H = new C();
  (H.position.set(0, -0.04, 0.02),
    o.handR.add(H),
    H.add(Mt(X0(Y8(), d, { outline: ee }), 0.6)),
    n && H.add(Mt(X0(H8(), f, { outline: !1 }), 1)),
    (o.weaponR = H));
  const D = Dr(H, [0, -0.12, 0], Un, Array(Un).fill(Ua), (y, X) => {
      y.add(Mt(X0(z8(X), l, { outline: n && X < Un - 3 ? ee : !1 }), 0.5));
    }),
    J = new At();
  (J.position.set(0, -Ua - 0.02, 0),
    D[Un - 1].add(J),
    J.add(
      X0(
        H0('ember', () => Ln(Z1(1, m0(10, 6), m0(8, 5)), [0, 0, 0], null, [0.035, 0.06, 0.035])),
        Pr(...n8),
        { outline: !1, cast: !1 },
      ),
    ));
  const b0 = -0.5,
    e0 = -1.55,
    S0 = za(new C());
  (S0.position.set(0, 1.58, -0.42),
    S0.rotation.set(b0, 0, 0),
    S0.scale.setScalar(1.3),
    r.add(S0),
    S0.add(xs(Mt(X0(T8(), l, { outline: Eo }), 0.5), 'lamellar', [6, 4], 0.25)),
    S0.add(X0(E8(), To(1705478), { outline: !1 })),
    S0.add(Mt(X0(v8(), l, { outline: ee }), 0.5)),
    n && S0.add(Oe(Mt(X0(B8(), l, { outline: ee }), 0.4), 0.7)));
  for (const y of [-1, 1]) {
    const X = new C();
    (X.position.set(y * 0.105, 0.03, Xn(0.86)),
      X.lookAt(q(y * 1.2, 0.35, Xn(0.86) + 1)),
      S0.add(X),
      X.add(
        X0(
          H0('fishEyeR', () => Ln(Z1(1, m0(10, 6), m0(7, 5)), [0, 0, 0], null, [0.068, 0.062, 0.026])),
          To(525316),
          { outline: !1 },
        ),
      ),
      X.add(
        X0(
          H0('fishEye', () => Ln(Z1(1, m0(10, 6), m0(7, 5)), [0, 0, 0.012], null, [0.052, 0.048, 0.022])),
          Pr(...Ai),
          { outline: !1, cast: !1 },
        ),
      ));
  }
  const O = [];
  for (const y of [-1, 1]) {
    const X = za(new C());
    (X.position.set(y * 0.12, -0.04, dc), (X.rotation.x = e0), S0.add(X), O.push(X));
    const L = V8(y);
    (X.add(Oe(Mt(X0(L.rays, l, { outline: ee, pos: [-y * 0.12, 0.04, -dc] }), 0.4), 0.55)),
      X.add(X0(L.webs, u, { outline: !1, pos: [-y * 0.12, 0.04, -dc] })));
  }
  const W = za(new C());
  S0.add(W);
  {
    const y = G8();
    (W.add(Oe(Mt(X0(y.rays, l, { outline: ee }), 0.4), 0.55)), W.add(X0(y.webs, u, { outline: !1 })));
  }
  const B = za(new C());
  (B.position.set(0, 0, Xn(0.05)), S0.add(B));
  {
    const y = Z8();
    (B.add(Oe(Mt(X0(y.rays, l, { outline: ee, pos: [0, 0, -Xn(0.05)] }), 0.4), 0.9)),
      B.add(X0(y.webs, u, { outline: !1, pos: [0, 0, -Xn(0.05)] })));
  }
  const T = new At();
  (T.position.set(0, 0.26, 0.26),
    r.add(T),
    Object.assign(o.anchors, { weaponTip: J, chest: T, fish: S0 }),
    (o.joints = [S0, ...O, W, B]));
  const v = S0.position.y,
    U = S0.position.z;
  return (
    o.sec.push((y) => {
      const X = y.time + y.seed,
        L = a8(y),
        w = y.act ? y.actT / y.actDur : 0,
        R = o.spinG,
        E = y.act === 'attack' ? 1 : 0,
        V = y.act === 'attack2' ? 1 : 0,
        z = Xi(y, 'castUp', 0.1, 0.9),
        t0 = Xi(y, 'spin', 0.08, 0.92),
        j = Xi(y, 'cast', 0.1, 0.9),
        y0 = E || V ? Mo(0.3, 0.45, w) : 0,
        D0 = E || V ? 1 - Mo(0.85, 1, w) : 0;
      for (let d0 = 0; d0 < Un; d0++) {
        const N0 = d0 / (Un - 1);
        let St = -1.3 + 0.1 * Math.sin(N0 * 4 - X * 1.3) + Math.sin(X * 0.6) * 0.06,
          z0 =
            0.05 + 1.05 * Math.cos(N0 * ke * 1.08 - 0.2 - 0.25 * Math.sin(X * 0.9)) + 0.45 * Xt(0.7, 1, N0);
        if (((St += (2.3 - St) * 0.7 * L * Xt(0, 0.3, N0)), (z0 += (0.15 - z0) * 0.6 * L), E)) {
          const ps = dt * 0.92 - 0.25 * N0,
            Ms = 0.95 - 0.5 * N0 + 0.05 * Math.sin(X * 9 - d0),
            $r = -0.12 + 0.28 * N0 * Math.sin(N0 * 5.5 - X * 13),
            Rr = -0.2 + 0.1 * N0 + 0.22 * N0 * Math.sin(N0 * 7 - X * 15 + 1),
            Qc = ps + ($r - ps) * y0,
            ti = Ms + (Rr - Ms) * y0;
          ((St += (Qc - St) * D0), (z0 += (ti - z0) * D0));
        } else if (V) {
          const ps = 0.75 - 0.2 * N0 + (-2 + 0.35 * N0 - (0.75 - 0.2 * N0)) * y0,
            Ms = -0.05 + 0.05 * N0;
          ((St += (ps - St) * D0), (z0 += (Ms - z0) * D0));
        }
        if (z > 0) {
          const ps = Xt(0.5, 1, N0),
            Ms = 1.38 - 2.1 * ps + 0.07 * Math.sin(X * 6 - d0 * 0.9),
            $r = -1.75 + 1.75 * ps + 0.15 * Math.sin(X * 3 - d0 * 0.5),
            Rr = y.act === 'castUp' ? Mo(0.74, 0.86, w) : 0,
            Qc = $r + (-0.1 + 0.2 * N0 * Math.sin(N0 * 6 - X * 12) - $r) * Rr,
            ti = Ms + (-0.35 + 0.15 * N0 - Ms) * Rr;
          ((St += (Qc - St) * z), (z0 += (ti - z0) * z));
        }
        (t0 > 0 && ((St += (-dt / 2 - St) * t0), (z0 += (0.06 - z0) * t0)),
          j > 0 &&
            ((St += (-0.3 + 0.2 * Math.sin(d0 * 0.9 - X * 3) - St) * j),
            (z0 += (-0.05 + 0.25 * N0 - z0) * j)));
        const ot = Math.cos(z0),
          Ve = Math.asin(Math.max(-1, Math.min(1, ot * Math.sin(St)))),
          qs = Math.atan2(-ot * Math.cos(St), -Math.sin(z0));
        Dh(D[d0], R, 1, qs, Ve);
      }
      const kt = E || V ? Mo(0.3, 0.45, w) * (1 - Mo(0.75, 1, w)) : 0;
      ((S0.position.y = v + Math.sin(X * 1.4) * 0.03 + z * 0.18),
        (S0.position.z = U + kt * 0.12),
        S0.rotation.set(
          b0 + Math.sin(X * 1.1) * 0.04 - z * 0.12 + kt * 0.4,
          Math.sin(X * 0.7) * 0.06,
          Math.sin(X * 0.9) * 0.04,
        ));
      const h0 = 1 + 0.18 * z + 0.1 * kt + 0.12 * j;
      for (let d0 = 0; d0 < 2; d0++) {
        const N0 = d0 ? 1 : -1;
        (O[d0].rotation.set(
          e0 + Math.sin(X * 2.2 + d0) * 0.06 - 0.12 * z,
          N0 * (Math.sin(X * 1.7 + d0 * 0.5) * 0.08 - 0.05 * z),
          N0 * (Math.sin(X * 2 + d0) * 0.05),
        ),
          O[d0].scale.setScalar(h0 * 1.18));
      }
      ((W.rotation.x = Math.sin(X * 2.4) * 0.05 - 0.1 * z),
        (B.rotation.y = Math.sin(X * 3.1) * 0.3),
        Ti(k, R, 0.85, 0.15 + L * 0.8 + t0 * 0.2, Math.sin(X * 1.1) * 0.08 + t0 * 0.3, 0.08, y, 0, 1 + L));
      for (let d0 = 0; d0 < 2; d0++)
        Ti(
          K[d0],
          R,
          0.8,
          0.12 + L * 0.9 + Math.sin(X * 9 + d0) * 0.06 * L,
          (d0 ? 0.1 : -0.1) + t0 * (d0 ? 0.5 : -0.5),
          0.1,
          y,
          d0 * 1.3,
          1 + L,
        );
      for (let d0 = 0; d0 < Z.length; d0++)
        Ti(
          Z[d0],
          R,
          0.85,
          0.15 + L * 0.9 + Math.sin(X * 1.3 + d0) * 0.1,
          -0.12 + Math.sin(X * 1.1 + d0 * 2) * 0.12 - t0 * 0.4,
          0.12,
          y,
          d0 * 2.1,
          1.3 + L,
        );
    }),
    Z6(o, {
      styleObj: K8,
      radius: 1.1,
      holdR: !0,
      holdL: !1,
      runHz: 1.3,
      stride: 0.55,
      lean: 0.8,
      bob: 0.9,
      kMul: 1.1,
      deadLift: 0.35,
      rest: N8,
      opts: t,
      key: 'dhB_fire' + fc + I.LV,
      deadAxis: 'z',
      deadRot: 1.25,
      runPose: en({ SRX: 0.6, SLX: 0.7, SRZ: 0.45, SLZ: 0.45, ERX: -0.4, ELX: -0.4, BX: 0.3, HX: -0.2 }),
    })
  );
}
function W8(t = {}) {
  return (I.begin(t), O8(t));
}
const {
    buildBiped: F8,
    finish: U8,
    geo: C8,
    xf: He,
    part: $0,
    sph: vs,
    revolve: xr,
    K: nn,
    basic: Pn,
    basicHDR: Or,
    J: ks,
    outlineThin: dn,
    outlineMed: pn,
    torsoR: n3,
    TORSO_SZ: an,
    hangDown: j8,
    gl: ht,
    ss: F0,
    shapedSphere: ko,
    olk: Wr,
    pt: Mn,
    ptRaw: mn,
    HEAD_R: cl,
    onSurf: Eu,
    headPt: q8,
    torsoBandGeo: J8,
    torsoStripGeo: Q8,
    seamNormals: o3,
    sphPart: tM,
    lockTube: V2,
    HAIR_UV: ys,
  } = I,
  $t = Math.PI,
  Nt = $t * 2,
  Y0 = (t, e) => C8('dhbE|' + t, e),
  a0 = (t, e) => (I.LV === 2 ? t : e),
  V0 = (t, e, n) => new _(t, e, n),
  pc = (t, e, n) => Math.exp(-(((t - e) / n) ** 2)),
  vu = (t, e) => Math.sign(t) * Math.pow(Math.abs(t), e),
  Cn = (t, e, n) => {
    const s = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return s * s * (3 - 2 * s);
  },
  vi = (t, e, n = 0.12, s = 0.85) =>
    t.act === e ? Cn(0, n, t.actT / t.actDur) * (1 - Cn(s, 1, t.actT / t.actDur)) : 0,
  Vu = new _(),
  Fr = new _(),
  G2 = 16050904,
  s3 = 15774874,
  eM = 14258298,
  nM = 14461502,
  oM = 12088862,
  a3 = 8275992,
  sM = 9064226,
  Mc = 14855228,
  Z2 = 10777376,
  Ha = 726814,
  B2 = 1849410,
  aM = 6079661,
  Vi = 11451078,
  Gu = 1315356,
  rM = 1973032,
  cM = 991784,
  r3 = 13620958,
  iM = 15852754,
  lM = 5926512,
  Gi = 13617851,
  uM = 3115624,
  hM = 1593407,
  fM = 14067268,
  dM = 15980942,
  pM = 15918784,
  MM = 6262896,
  c3 = 3103302,
  mM = 15130542,
  bM = 15853510,
  wM = 10521690,
  gM = 4865060,
  xM = 12157496,
  SM = 7227938,
  i3 = 5942932,
  bt = (t) => {
    const e = new ca(t);
    return [e.r, e.g, e.b];
  },
  lt = (t, e, n) => [t[0] + (e[0] - t[0]) * n, t[1] + (e[1] - t[1]) * n, t[2] + (e[2] - t[2]) * n],
  u0 = {
    ivory: bt(G2),
    peach: bt(s3),
    peachD: bt(eM),
    earth: bt(nM),
    ochre: bt(oM),
    ochreD: bt(a3),
    sash: bt(sM),
    gold: bt(Mc),
    tide: bt(Ha),
    tideL: bt(B2),
    foam: bt(aM),
    hair: bt(rM),
    hairW: bt(cM),
    silver: bt(r3),
    coral: bt(iM),
    coralR: bt(lM),
    shell: bt(uM),
    shellD: bt(hM),
    streak: bt(fM),
    seam: bt(dM),
    rim: bt(pM),
    tskin: bt(MM),
    tskinD: bt(c3),
    tscale: bt(mM),
    belly: bt(bM),
    beak: bt(wM),
    beakD: bt(gM),
    bronze: bt(xM),
    bronzeD: bt(SM),
    verd: bt(i3),
    gold2: bt(Z2),
  },
  Zi = [0.45, 2, 1.45],
  LM = [2.2, 1.45, 0.45],
  $M = 4.5,
  RM = 0;
function XM(t) {
  const e = 0.5 + 0.5 * Math.sin(t),
    n = 1 - Math.abs(Math.sin(t * $M + RM));
  return 0.1 + 0.54 * Math.pow(e, 1.5) + 0.08 * pc(t, $t / 2, 0.55) + (0.05 + 0.06 * e) * Math.pow(n, 3);
}
function l3(t, e) {
  return XM(Math.atan2(t, e / an));
}
function Fo(t, e, n, s, o = 1) {
  const a = l3(e, s),
    r = F0(a + 0.004, a - 0.03, n) * o,
    c = Math.atan2(e, s),
    i = lt(u0.tide, u0.tideL, 0.3 + 0.3 * Math.sin(n * 26 + c * 3) * Math.sin(c * 5 + n * 7));
  return lt(t, i, r);
}
function ln(t, e) {
  const n = t.attributes.position,
    s = new Float32Array(n.count * 3);
  for (let o = 0; o < n.count; o++) s.set(e(n.getX(o), n.getY(o), n.getZ(o)), o * 3);
  return (t.setAttribute('vcol', new Q(s, 3)), t);
}
function Zu(t, e) {
  const n = t.geometry.clone();
  (ln(n, e), (t.geometry = n));
  for (const s of t.children) s.userData.isOutline && (s.geometry = n);
  return t;
}
function u3(t) {
  t.computeVertexNormals();
  const e = t.attributes.position,
    n = t.attributes.normal,
    s = new Map();
  for (let o = 0; o < e.count; o++) {
    const a =
      Math.round(e.getX(o) * 2e4) + ',' + Math.round(e.getY(o) * 2e4) + ',' + Math.round(e.getZ(o) * 2e4);
    let r = s.get(a);
    (r || ((r = [0, 0, 0, []]), s.set(a, r)),
      (r[0] += n.getX(o)),
      (r[1] += n.getY(o)),
      (r[2] += n.getZ(o)),
      r[3].push(o));
  }
  for (const o of s.values()) {
    if (o[3].length < 2) continue;
    const a = Math.hypot(o[0], o[1], o[2]) || 1;
    for (const r of o[3]) n.setXYZ(r, o[0] / a, o[1] / a, o[2] / a);
  }
  return t;
}
function Pe(t) {
  let e = 0,
    n = 0;
  const s = { uv: !1, vcol: !1, olN: !1, olK: !1 };
  for (const p of t) {
    ((e += p.attributes.position.count), (n += p.index ? p.index.count : p.attributes.position.count));
    for (const M in s) s[M] = s[M] || !!p.attributes[M];
  }
  const o = new Float32Array(e * 3),
    a = new Float32Array(e * 3),
    r = s.uv ? new Float32Array(e * 2) : null,
    c = s.vcol ? new Float32Array(e * 3).fill(1) : null,
    i = s.olN ? new Float32Array(e * 3) : null,
    l = s.olK ? new Float32Array(e).fill(1) : null,
    u = e > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let f = 0,
    h = 0;
  for (const p of t) {
    p.attributes.normal || p.computeVertexNormals();
    const M = p.attributes.position,
      b = p.attributes.normal,
      x = p.attributes.uv,
      S = p.attributes.vcol,
      k = p.attributes.olN,
      A = p.attributes.olK,
      g = M.count;
    for (let m = 0; m < g; m++) {
      const $ = f + m;
      ((o[$ * 3] = M.getX(m)),
        (o[$ * 3 + 1] = M.getY(m)),
        (o[$ * 3 + 2] = M.getZ(m)),
        (a[$ * 3] = b.getX(m)),
        (a[$ * 3 + 1] = b.getY(m)),
        (a[$ * 3 + 2] = b.getZ(m)),
        r && x && ((r[$ * 2] = x.getX(m)), (r[$ * 2 + 1] = x.getY(m))),
        c && S && ((c[$ * 3] = S.getX(m)), (c[$ * 3 + 1] = S.getY(m)), (c[$ * 3 + 2] = S.getZ(m))));
      const G = k || b;
      (i && ((i[$ * 3] = G.getX(m)), (i[$ * 3 + 1] = G.getY(m)), (i[$ * 3 + 2] = G.getZ(m))),
        l && A && (l[$] = A.getX(m)));
    }
    if (p.index) {
      const m = p.index.array;
      for (let $ = 0; $ < m.length; $++) u[h + $] = m[$] + f;
      h += m.length;
    } else {
      for (let m = 0; m < g; m++) u[h + m] = f + m;
      h += g;
    }
    f += g;
  }
  const d = new A0();
  return (
    d.setAttribute('position', new Q(o, 3)),
    d.setAttribute('normal', new Q(a, 3)),
    r && d.setAttribute('uv', new Q(r, 2)),
    c && d.setAttribute('vcol', new Q(c, 3)),
    i && d.setAttribute('olN', new Q(i, 3)),
    l && d.setAttribute('olK', new Q(l, 1)),
    d.setIndex(new Q(u, 1)),
    d
  );
}
function ds(t, e, n, s, o, a = {}) {
  const c = new le(t, !1, 'centripetal').getSpacedPoints(s),
    i = [],
    l = [],
    u = [],
    f = [],
    h = new _(),
    d = new _(),
    p = new _(),
    M = a.centre || new _(),
    b = a.sq ?? 1,
    x = o + 1,
    S = a.uvU ?? 1;
  let k = 0;
  for (let m = 0; m <= s; m++) {
    const $ = m / s;
    (m && (k += c[m].distanceTo(c[m - 1])),
      h.subVectors(c[Math.min(s, m + 1)], c[Math.max(0, m - 1)]).normalize(),
      a.up ? d.copy(typeof a.up == 'function' ? a.up($) : a.up) : d.subVectors(c[m], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(0, 1, 0).addScaledVector(h, -h.y),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const G = e($),
      N = n($);
    for (let Y = 0; Y <= o; Y++) {
      const K = (Y / o) * Nt - $t / 2,
        Z = vu(Math.cos(K), b) * G,
        H = vu(Math.sin(K), b) * N;
      if (
        (i.push(c[m].x + p.x * Z + d.x * H, c[m].y + p.y * Z + d.y * H, c[m].z + p.z * Z + d.z * H),
        l.push((Y / o) * S, k),
        a.col && u.push(...a.col($, K)),
        m < s && Y < o)
      ) {
        const D = m * x + Y,
          J = D + x;
        f.push(D, J, D + 1, D + 1, J, J + 1);
      }
    }
  }
  const A = (m, $, G, N) => {
    $ < 0 ? h.subVectors(c[1], c[0]).normalize() : h.subVectors(c[s], c[s - 1]).normalize();
    const Y = i.length / 3;
    (i.push(c[m].x + h.x * $ * G, c[m].y + h.y * $ * G, c[m].z + h.z * $ * G),
      l.push(0.5 * S, N),
      a.col && u.push(...a.col(m ? 1 : 0, 0)));
    for (let K = 0; K < o; K++) {
      const Z = m * x + K;
      $ < 0 ? f.push(Y, Z, Z + 1) : f.push(Y, Z + 1, Z);
    }
  };
  (A(0, -1, a.root ?? 0.002, 0), A(s, 1, a.tip ?? 0, k));
  const g = new A0();
  return (
    g.setAttribute('position', new F(i, 3)),
    g.setAttribute('uv', new F(l, 2)),
    a.col && g.setAttribute('vcol', new F(u, 3)),
    g.setIndex(f),
    u3(g)
  );
}
function Ys(t, e, n, s = {}) {
  const o = [],
    a = [],
    r = [],
    c = [],
    i = new _();
  for (let h = 0; h <= n; h++) {
    const d = h / n;
    for (let p = 0; p <= e; p++) {
      const M = p / e;
      (t(s.closedU && p === e ? 0 : M, d, i),
        o.push(i.x, i.y, i.z),
        a.push(M * (s.su ?? 1), d * (s.sv ?? 1)),
        s.col && r.push(...s.col(M, d, i)));
    }
  }
  let l = !!s.flip;
  if (s.inside) {
    const h = new _(),
      d = new _(),
      p = new _();
    (t(0.5, 0.5, h),
      t(0.5 + 0.5 / e, 0.5, d),
      t(0.5, 0.5 + 0.5 / n, p),
      (l = new _().crossVectors(p.sub(h), d.sub(h)).dot(h.clone().sub(s.inside)) < 0));
  }
  const u = e + 1;
  for (let h = 0; h < n; h++)
    for (let d = 0; d < e; d++) {
      const p = h * u + d,
        M = p + u;
      l ? c.push(p, p + 1, M, p + 1, M + 1, M) : c.push(p, M, p + 1, p + 1, M, M + 1);
    }
  const f = new A0();
  return (
    f.setAttribute('position', new F(o, 3)),
    f.setAttribute('uv', new F(a, 2)),
    s.col && f.setAttribute('vcol', new F(r, 3)),
    f.setIndex(c),
    u3(f)
  );
}
function ar(t) {
  const e = t.index.array;
  for (let n = 0; n < e.length; n += 3) {
    const s = e[n + 1];
    ((e[n + 1] = e[n + 2]), (e[n + 2] = s));
  }
  return (t.computeVertexNormals(), t);
}
function kM(t, e, n, s, o) {
  const a = [];
  let r = t;
  for (let c = 0; c < n; c++) {
    const i = ks(new C());
    (c === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -s[c - 1]),
      r.add(i),
      o(i, c),
      a.push(i),
      (r = i));
  }
  return a;
}
function yM(t, e, n, s, o, a, r, c = 0, i = 1) {
  const l = r.time + r.seed;
  j8(t[0], e, n, s, o);
  for (let u = 1; u < t.length; u++)
    t[u].rotation.set(
      a * u * 0.5 + Math.sin(l * 2.3 - u * 0.9 + c) * 0.12 * i,
      0,
      Math.sin(l * 1.7 - u * 0.8 + c) * 0.1 * i,
    );
}
function AM(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, Cn(0, 0.15, n) * (1 - Cn(0.8, 1, n)));
  }
  return e;
}
function TM(t, e, n, s, o, a, r, c, i = 3, l = 2) {
  return Y0('strip|' + t, () => {
    const u = new Tt(1, 1, 1, l, I.LV === 2 ? i : 1, 1),
      f = u.attributes.position;
    for (let h = 0; h < f.count; h++) {
      const d = f.getX(h),
        p = f.getY(h),
        M = f.getZ(h),
        b = 0.5 - p,
        x = e + (n - e) * b;
      let S = -b * s;
      (b > 0.999 && c && (S += c * (1 - 2 * Math.abs(d))),
        f.setXYZ(h, d * x, S, M * o + a * x * (d * d * 4 - 0.33) * 0.25 - r * b * b));
    }
    return (u.computeVertexNormals(), u);
  });
}
const H1 = cl,
  Hs = cl * 0.92,
  N1 = cl * 0.96;
function h3(t) {
  const e = t.y / Hs,
    n = t.z / N1,
    s = F0(-0.18, -1, e),
    o = F0(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.06 + 0.04 * o) * s), n > 0)) {
    const a = F0(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.19);
    ((t.z += 0.02 * a), (t.y -= 0.012 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * s * F0(0.2, -0.7, n)), t);
}
function Qe(t, e, n) {
  const s = H1 * Math.cos(e) * Math.sin(t),
    o = Hs * Math.sin(e),
    a = N1 * Math.cos(e) * Math.cos(t),
    r = h3(V0(s, o, a)),
    c = V0(s / (H1 * H1), o / (Hs * Hs), a / (N1 * N1)).normalize();
  return r.addScaledVector(c, n);
}
function Na(t, e, n, s, o, a = 0.12, r = 0) {
  return V2(
    t.map(([c, i, l]) => Qe(c, i, l)),
    (c) => e * (1 - (1 - a) * Math.pow(c, 1.3)) * (0.75 + 0.25 * Math.min(1, c * 5)),
    (c) => n * (1 - 0.7 * c),
    s,
    o,
    void 0,
    r,
  );
}
const ea = (t, e, n = 0) => V0(...q8(t, e, n));
function Bu(t) {
  const e = ko(a0(8, 6), a0(6, 5), (n, s, o) => {
    let a = n * 0.03,
      r = s * 0.078 - 0.012 * F0(-0.3, -1, s),
      c = o * 0.06 * (1 - 0.25 * F0(0, -1, s));
    return (n > 0 && (a -= 0.024 * Math.max(0, 1 - (s * s + o * o) * 1.25)), [a, r, c]);
  });
  return (
    t < 0 && (e.scale(-1, 1, 1), ar(e)),
    e.rotateY(t * -0.38),
    e.translate(t * 0.405, -0.05, -0.025),
    e.computeVertexNormals(),
    e
  );
}
function EM() {
  return Y0('head', () => {
    const t = ko(a0(22, 14), a0(14, 10), (e, n, s) => h3(V0(e * H1, n * Hs, s * N1)).toArray());
    return Pe([t, Bu(-1), Bu(1)]);
  });
}
function $a(t, e, n, s = 0, o = 1) {
  return ko(a0(12, 8), a0(6, 4), (a, r, c) => {
    const i = Math.pow(Math.max(0, 1 - a * a), 0.6);
    return [a * t, r * e * i + s * e * Math.max(0, a * o) ** 2, c * n];
  });
}
function zu(t, e, n = 0) {
  const s = [],
    o = [],
    a = t.length - 1;
  for (let c = 0; c <= a; c++) {
    const i = t[Math.max(0, c - 1)],
      l = t[Math.min(a, c + 1)];
    let u = l[0] - i[0],
      f = l[1] - i[1];
    const h = Math.hypot(u, f) || 1;
    ((u /= h), (f /= h));
    const d = e(c / a) / 2;
    if ((s.push(t[c][0] - f * d, t[c][1] + u * d, n, t[c][0] + f * d, t[c][1] - u * d, n), c)) {
      const p = (c - 1) * 2,
        M = p + 1,
        b = c * 2,
        x = b + 1;
      o.push(M, x, p, p, x, b);
    }
  }
  const r = new A0();
  return (r.setAttribute('position', new F(s, 3)), r.setIndex(o), r.computeVertexNormals(), r);
}
function Bi(t, e, n = 0.006) {
  return Y0('stroke|' + t, () => {
    const s = [],
      o = [],
      a = I.LV === 2,
      r = V0(0, 0, 0),
      c = V0(0, 0, 0),
      i = V0(0, 0, 0),
      l = V0(0, 0, 0),
      u = V0(0, 0, 0);
    for (const h of e) {
      const d = new le(
          h.p.map(([S, k]) => V0(S, k, 0)),
          !1,
          'centripetal',
        ),
        p = a ? Math.max(6, h.p.length * 3) : Math.max(3, h.p.length),
        M = d.getSpacedPoints(p),
        b = s.length / 3,
        x = M.map((S) => ea(S.x, S.y, n));
      for (let S = 0; S <= p; S++) {
        const k = S / p,
          A =
            ((h.w[0] + (h.w[1] - h.w[0]) * k) *
              Math.pow(Math.min(1, k / 0.18 + 0.15, (1 - k) / 0.25 + 0.1), 0.6)) /
            2;
        if (
          (i
            .copy(ea(M[S].x, M[S].y, n + 0.01))
            .sub(x[S])
            .normalize(),
          l.subVectors(x[Math.min(p, S + 1)], x[Math.max(0, S - 1)]).normalize(),
          u.crossVectors(i, l).normalize().multiplyScalar(A),
          s.push(x[S].x - u.x, x[S].y - u.y, x[S].z - u.z, x[S].x + u.x, x[S].y + u.y, x[S].z + u.z),
          S)
        ) {
          const g = b + (S - 1) * 2,
            m = g + 1,
            $ = g + 2,
            G = g + 3;
          (r.set(s[m * 3] - s[g * 3], s[m * 3 + 1] - s[g * 3 + 1], s[m * 3 + 2] - s[g * 3 + 2]),
            c.set(s[$ * 3] - s[g * 3], s[$ * 3 + 1] - s[g * 3 + 1], s[$ * 3 + 2] - s[g * 3 + 2]),
            r.cross(c).dot(i) > 0 ? o.push(g, m, $, m, G, $) : o.push(g, $, m, m, $, G));
        }
      }
    }
    const f = new A0();
    return (f.setAttribute('position', new F(s, 3)), f.setIndex(o), f.computeVertexNormals(), f);
  });
}
function vM() {
  return Y0('nose', () => {
    const t = ea(0, -0.11, -0.004),
      e = ea(0, -0.07, -0.008),
      n = ds(
        [e, e.clone().lerp(t, 0.5), t],
        () => 0.011,
        () => 0.008,
        3,
        a0(6, 4),
        { centre: V0(0, -0.09, 0) },
      );
    return Pe([n, He(vs(0.017, a0(10, 6), a0(7, 5)), t.toArray(), null, [1.2, 0.75, 0.85])]);
  });
}
function VM(t) {
  return (
    0.025 +
    0.03 * Math.sin(t * 31 + 0.5) * Math.sin(t * 13) +
    0.022 * (Math.abs(((((t * 18) % 1) + 1) % 1) - 0.5) - 0.25) * 4
  );
}
const Yu = -0.165,
  GM = 0.33;
function ZM(t, e, n, s = 0.016) {
  const o = 0.035 * Math.pow(Math.max(0, Math.sin(t * 9.5 + 0.4)), 3) * (1 - t * 0.6),
    a = Yu - o + e * (GM - Yu + o),
    r = H1 * Math.sqrt(Math.max(0, 1 - (a / Hs) ** 2)) * 0.97,
    c = -r,
    i = Math.min(VM(a), r),
    l = c + t * (i - c);
  return n.copy(ea(-l, a, s + 0.004 * Math.sin($t * t)));
}
function BM() {
  return Y0('mask', () =>
    Ys((t, e, n) => ZM(t, e, n), a0(12, 7), a0(12, 7), { inside: V0(0, 0, 0), su: 2, sv: 2 }),
  );
}
function zM() {
  return Y0('cracks', () => {
    const t = [
        [
          [0.02, 0.26],
          [-0.04, 0.2],
          [-0.07, 0.14],
          [-0.13, 0.12],
          [-0.2, 0.06],
        ],
        [
          [-0.07, 0.14],
          [-0.06, 0.06],
        ],
        [
          [-0.3, -0.02],
          [-0.23, -0.06],
          [-0.2, -0.12],
          [-0.14, -0.14],
        ],
        [
          [-0.23, 0.22],
          [-0.28, 0.13],
          [-0.34, 0.1],
        ],
      ],
      e = [];
    for (const n of t) {
      const s = n.map(([o, a]) => ea(-o, a, 0.024));
      e.push(
        ds(
          s,
          (o) => 0.006 * (1 - 0.6 * o) + 0.002,
          () => 0.004,
          a0(6, 3),
          3,
          { centre: V0(0, 0, 0) },
        ),
      );
    }
    return Pe(e);
  });
}
function f3(t, e, n, s, o, a, r) {
  const c = e.clone().normalize(),
    i = V0(-c.y, c.x, 0.3).normalize(),
    l = [
      t.clone().addScaledVector(c, -0.02),
      t
        .clone()
        .addScaledVector(c, n * 0.5)
        .addScaledVector(i, n * 0.08 * r),
      t.clone().addScaledVector(c, n),
    ];
  if (
    (o.push(
      ds(
        l,
        (u) => s * (1 - 0.3 * u) * (1 + 0.15 * Math.sin(u * 9 + a)) + 0.004,
        (u) => s * (1 - 0.3 * u) + 0.004,
        a0(3, 2),
        4,
        {
          up: V0(0, 0, 1),
          tip: s * 0.8,
          col: (u) =>
            a === 0 && u < 0.3 ? lt(u0.coralR, u0.coral, u / 0.3) : lt(u0.coral, [1, 0.9, 0.82], 0.5 * u),
        },
      ),
    ),
    a < a0(2, 1))
  ) {
    const u = t.clone().addScaledVector(c, n * 0.92),
      f = a === 0 ? 3 : 2;
    for (let h = 0; h < f; h++) {
      const d = f === 3 ? h - 1 : h ? 1 : -1,
        p = c
          .clone()
          .applyAxisAngle(V0(0, 0, 1), d * 0.62 + 0.1 * r)
          .add(V0(0, 0, (h - 0.5) * 0.5 * r))
          .normalize();
      f3(u, p, n * (0.62 - 0.08 * Math.abs(d)), s * 0.72, o, a + 1, -r);
    }
  }
}
function zi(t, e) {
  return Y0('barn|' + t, () => {
    const n = [];
    for (const [s, o, a] of e) {
      const r = xr(
        [
          [0.036, 0],
          [0.026, 0.028],
          [0.015, 0.034],
          [0.01, 0.024],
          [0, 0.022],
        ],
        5,
        0,
        Nt,
        !0,
      );
      r.scale(a, a, a);
      const c = r.attributes.position,
        i = new Float32Array(c.count * 3);
      for (let l = 0; l < c.count; l++) {
        const u = Math.hypot(c.getX(l), c.getZ(l)) / a,
          f = c.getY(l) / a,
          h = u < 0.017 && f > 0.02 ? 0.12 : 1 - 0.25 * F0(0.03, 0, f);
        i.set([h, h, h * 0.98], l * 3);
      }
      (r.setAttribute('vcol', new Q(i, 3)),
        r.applyQuaternion(new Kt().setFromUnitVectors(V0(0, 1, 0), o.clone().normalize())),
        r.translate(s.x, s.y, s.z),
        n.push(r));
    }
    return Pe(n);
  });
}
const Wn = [0, 0.33, -0.12];
function YM() {
  return Y0('hair', () => {
    const t = I.LV === 2,
      e = t ? 5 : 3,
      n = t ? 5 : 4,
      s = [
        He(
          tM(0.45, a0(22, 12), a0(10, 5), 0, Nt, 0, $t * 0.55, 10, 3, 12, 5),
          [0, 0.005, -0.014],
          [-0.5, 0, 0],
          [1, 0.92, 0.96],
        ),
      ],
      o = 0.45,
      a = [1],
      r = (l, u) => {
        (s.push(l), a.push(u));
      };
    for (const l of [-1, 1])
      (r(
        Na(
          [
            [l * 0.05, 1.32, 0.022],
            [l * 0.26, 1.02, 0.032],
            [l * 0.52, 0.66, 0.036],
            [l * 0.78, 0.3, 0.028],
            [l * 1.05, 0.12, 0.02],
          ],
          0.26,
          0.05,
          e,
          n,
          0.3,
          ys(0.26, 0.05),
        ),
        o,
      ),
        r(
          Na(
            [
              [l * 0.36, 1.22, 0.022],
              [l * 0.72, 0.9, 0.032],
              [l * 1, 0.5, 0.034],
              [l * 1.3, 0.22, 0.024],
            ],
            0.27,
            0.05,
            e,
            n,
            0.3,
            ys(0.27, 0.05),
          ),
          o,
        ),
        r(
          Na(
            [
              [l * 1.42, 0.28, 0.018],
              [l * 1.75, 0.55, 0.026],
              [l * 2.2, 0.85, 0.024],
              [l * 2.6, 1.05, 0.018],
            ],
            0.34,
            0.044,
            e,
            n,
            0.5,
            ys(0.34, 0.044),
          ),
          o * 0.6,
        ));
    {
      const u = Qe(-1, 0.6, 0.026),
        f = Qe(-1 * 1.12, 0.1, 0.036),
        h = Qe(-1 * 1.18, -0.35, 0.042),
        d = V0(h.x * 1.02, h.y - 0.1, h.z * 0.96 + 0.02);
      r(
        V2(
          [u, f, h, d],
          (p) => 0.1 * (1 - 0.7 * p ** 1.3) * (0.8 + 0.2 * Math.min(1, p * 6)),
          (p) => 0.034 * (1 - 0.5 * p),
          t ? 8 : 4,
          n,
          V0(0, -0.12, -0.42),
          ys(0.1, 0.034),
        ),
        o,
      );
    }
    for (const [l, u, f] of t
      ? [
          [0, 0, 0.08],
          [0.2, 0.1, 0.065],
          [-0.17, 0.16, 0.058],
        ]
      : [[0.05, 0.05, 0.11]]) {
      const d = Qe(1 * (0.98 + l), 0.8, 0.026),
        p = Qe(1 * (1.1 + l), 0.3, 0.036),
        M = Qe(1 * (1.16 + l), -0.25, 0.044),
        b = Qe(1 * (1.22 + l), -0.62, 0.05),
        x = V0(b.x * 1.03, b.y - 0.16 - u, b.z * 0.95 + 0.01),
        S = V0(b.x * 1.05, b.y - 0.34 - u, b.z * 0.92 + 0.02);
      r(
        V2(
          t ? [d, p, M, b, x, S] : [d, M, x, S],
          (k) => f * (1 - 0.8 * k ** 1.2) * (0.8 + 0.2 * Math.min(1, k * 6)),
          (k) => 0.03 * (1 - 0.5 * k),
          t ? 12 : 5,
          n,
          V0(0, -0.12, -0.42),
          ys(f, 0.03),
        ),
        o * 0.8,
      );
    }
    for (const l of t ? [$t - 0.45, $t + 0.45] : [$t])
      r(
        Na(
          [
            [l, -0.66, 0.012],
            [l, -0.15, 0.02],
            [l * 0.6 + $t * 0.4, 0.45, 0.024],
            [$t, 0.85, 0.02],
          ],
          t ? 0.4 : 0.55,
          0.04,
          e,
          n,
          0.6,
          ys(0.4, 0.04),
        ),
        o * 0.4,
      );
    const c = s.map((l) => l.attributes.position.count);
    for (const l of s)
      l.attributes.uv || l.setAttribute('uv', new Q(new Float32Array(l.attributes.position.count * 2), 2));
    const i = Pe(s);
    {
      const l = i.attributes.position,
        u = i.attributes.normal,
        f = [0, 0.04, -0.02];
      i.setAttribute('olN', u.clone());
      for (let h = 0; h < l.count; h++)
        (Vu.set((l.getX(h) - f[0]) / H1, (l.getY(h) - f[1]) / Hs, (l.getZ(h) - f[2]) / N1).normalize(),
          Fr.set(u.getX(h), u.getY(h), u.getZ(h)).lerp(Vu, 0.7).normalize(),
          u.setXYZ(h, Fr.x, Fr.y, Fr.z));
    }
    {
      const l = new Float32Array(i.attributes.position.count);
      let u = 0;
      (c.forEach((f, h) => {
        (l.fill(a[h], u, u + f), (u += f));
      }),
        i.setAttribute('olK', new Q(l, 1)));
    }
    return ln(i, (l, u, f) => {
      const h = Math.atan2(Math.hypot(l, f), u - 0.05),
        d = F0(0.5, 0.58, h) * F0(0.92, 0.84, h) * (u < 0.5 ? 1 : 0),
        p = lt(u0.hair, u0.hairW, F0(-0.06, 0.12, l)),
        M = 1 + 1.4 * d;
      return [p[0] * M, p[1] * M * 1.02, p[2] * M * 1.1];
    });
  });
}
function HM() {
  return Y0('bun', () => {
    const t = ko(a0(18, 9), a0(10, 6), (e, n, s) => [
      Wn[0] + e * 0.3 * (1 - 0.15 * n * n),
      Wn[1] + n * 0.095 + 0.02 * (1 - e * e),
      Wn[2] + s * 0.19 - 0.03 * Math.max(0, s),
    ]);
    return ln(t, (e, n, s) => {
      const o = Math.atan2(e - Wn[0], n - Wn[1]),
        a = Math.hypot((e - Wn[0]) / 0.3, (n - Wn[1]) / 0.1),
        r =
          1 -
          0.32 * Math.pow(0.5 + 0.5 * Math.sin(a * 9 - o * 0.5), 5) +
          0.9 * F0(0.6, 0.9, a) * F0(-0.36, -0.5, s) * 0,
        c = lt(u0.hair, u0.hairW, F0(-0.03, 0.1, e));
      return [c[0] * r, c[1] * r, c[2] * r * 1.1];
    });
  });
}
function NM() {
  return Y0('comb', () => {
    const t = [],
      e = V0(Wn[0], Wn[1] + 0.02, Wn[2] + 0.17),
      n = 0.1,
      s = 0.36,
      o = a0(16, 8),
      a = Ys(
        (i, l, u) => {
          const f = -1.25 + i * 2.5,
            h = n + (s - n) * l * (1 - (0.35 * Math.abs(f) ** 2) / 1.6);
          return u.set(
            e.x + Math.sin(f) * h,
            e.y + Math.cos(f) * h * 0.62 - 0.04,
            e.z - 0.06 * l - 0.06 * Math.sin(f) ** 2,
          );
        },
        o,
        2,
        { inside: V0(e.x, e.y - 0.2, e.z + 0.3) },
      ),
      r = a.clone();
    {
      const i = r.attributes.position;
      for (let l = 0; l < i.count; l++) i.setZ(l, i.getZ(l) - 0.018);
      ar(r);
    }
    t.push(a, r);
    const c = [];
    for (let i = 0; i <= o; i++) {
      const l = -1.25 + (i / o) * 2.5,
        u = s * (1 - (0.35 * Math.abs(l) ** 2) / 1.6);
      c.push(
        V0(e.x + Math.sin(l) * u, e.y + Math.cos(l) * u * 0.62 - 0.04, e.z - 0.06 - 0.06 * Math.sin(l) ** 2),
      );
    }
    t.push(
      ds(
        c,
        () => 0.017,
        () => 0.017,
        a0(14, 7),
        a0(6, 4),
        { up: V0(0, 0, 1) },
      ),
    );
    for (const [i, l] of [
      [-0.62, 0.022],
      [0, 0.032],
      [0.62, 0.022],
    ]) {
      const u = (n + s) / 2;
      t.push(
        He(
          vs(l, a0(8, 5), a0(6, 4)),
          [e.x + Math.sin(i) * u, e.y + Math.cos(i) * u * 0.62 - 0.04, e.z - 0.02 - 0.06 * Math.sin(i) ** 2],
          null,
          [1, 1, 0.6],
        ),
      );
    }
    for (const i of t) i.attributes.uv && i.deleteAttribute('uv');
    return Pe(t);
  });
}
const Bo = 1.3,
  rn = { rT: 0.28 * 1.3 + 0.004, rB: 0.8, h: 0.43 },
  il = (t, e) =>
    (rn.rT + (rn.rB - rn.rT) * (0.25 * e + 0.75 * e ** 1.5)) *
    (1 + 0.075 * e ** 1.2 * Math.sin(t * 9 + 0.3) + 0.025 * e * e * Math.sin(t * 17 + 1)),
  Vc = (t, e) => 0.04 * Math.max(0, -Math.cos(t)) * e;
function Hu(t, e) {
  const n = [],
    s = [],
    o = [],
    a = [],
    r = e + 1;
  for (const l of t) {
    if (!l) continue;
    const [u, f, h, d, p = 1] = l;
    for (let M = 0; M <= e; M++) {
      const b = (M / e) * Nt,
        x = il(b, u) + f;
      (n.push(Math.sin(b) * x, -u * rn.h - Vc(b, u) + h, Math.cos(b) * x * an),
        o.push((b * (rn.rT + rn.rB)) / 2, d),
        a.push(p));
    }
  }
  let c = 0;
  for (let l = 0; l < t.length - 1; l++)
    if (t[l]) {
      if (t[l + 1])
        for (let u = 0; u < e; u++) {
          const f = c * r + u,
            h = f + r;
          s.push(f, h, f + 1, f + 1, h, h + 1);
        }
      c++;
    }
  const i = new A0();
  return (
    i.setAttribute('position', new F(n, 3)),
    i.setAttribute('uv', new F(o, 2)),
    i.setIndex(s),
    i.computeVertexNormals(),
    o3(i),
    a.some((l) => l !== 1) && i.setAttribute('olK', new F(a, 1)),
    i
  );
}
const _M = (t, e, n, s = -0.03) => [
  ...(n ? [t, (t + e) / 2, e] : [t, e]).map((o) => [
    o,
    0.004 + 0.008 * Math.sin(($t * (o - t)) / (e - t)),
    0,
    (o - t) * 2,
    1,
  ]),
  null,
  [e, 0.004, 0, 0.3, 1],
  [e, s, 0.003, 0.36, 0.5],
  null,
  [e, s, 0.003, 0.36, 0.5],
  [e - 0.08, s, 0, 0.42, 0],
];
function PM(t) {
  const e = t.attributes.position,
    n = new Float32Array(e.count * 3);
  for (let s = 0; s < e.count; s++) {
    const o = e.getX(s),
      a = e.getZ(s) / an,
      r = Math.hypot(o, a) || 1,
      c = Math.hypot(1, 0.12);
    n.set([o / r / c, -0.12 / c, (a / r / c) * an], s * 3);
  }
  return (t.setAttribute('olN', new Q(n, 3)), t);
}
const rr = 0.45;
function IM(t) {
  const e = F0(0.45, 0.06, t);
  return lt(u0.earth, u0.ochre, 0.45 * e);
}
let d3 = null;
function DM(t) {
  const e = d3;
  for (let n = 1; n < e.length; n++)
    if (t <= e[n][1]) {
      const [s, o] = e[n - 1],
        [a, r] = e[n];
      return s + (a - s) * Math.max(0, Math.min(1, (t - o) / (r - o || 1)));
    }
  return e[e.length - 1][0];
}
const KM = 0.475;
function Nu(t, e, n) {
  if (e < KM) {
    let a = (rr - e) / rn.h;
    ((a = (rr - e - Vc(t, a)) / rn.h), (a = Math.max(0, Math.min(1, a))));
    const r = il(t, a) + n;
    return [V0(Math.sin(t) * r, -a * rn.h - Vc(t, a), Math.cos(t) * r * an), 'skirt'];
  }
  const s = e - 0.4,
    o = DM(s) + n;
  return [V0(Math.sin(t) * o, s, Math.cos(t) * o * an), 'torso'];
}
const OM = () => lt(bt(15136495), u0.foam, 0.12);
function _u(t) {
  return Y0('foam|' + t, () => {
    const e = a0(64, 30),
      n = [],
      s = { pts: [], dirs: [] },
      o = () => {
        (s.pts.length > 2 && n.push({ pts: s.pts.slice(), dirs: s.dirs.slice() }),
          (s.pts = []),
          (s.dirs = []));
      };
    for (let c = 0; c <= e; c++) {
      const i = -$t + (c / e) * Nt,
        [l] = Nu(i, 0.3, 0),
        u = l3(l.x, l.z),
        [f, h] = Nu(i, u - 0.004, 0.012);
      if (h !== t) {
        o();
        continue;
      }
      (s.pts.push(f), s.dirs.push(V0(Math.sin(i), 0, Math.cos(i))));
    }
    o();
    const a = [],
      r = OM();
    for (const c of n) {
      const i = c.pts.length;
      a.push(
        ds(
          c.pts,
          () => 0.03,
          () => 0.016,
          Math.max(2, Math.round(i * 1)),
          a0(4, 3),
          {
            up: (l) => c.dirs[Math.min(i - 1, Math.round(l * (i - 1)))],
            root: 0.01,
            tip: 0.01,
            col: (l, u) => {
              const f = 0.86 + 0.14 * Math.sin(u);
              return [r[0] * f, r[1] * f, r[2] * f];
            },
          },
        ),
      );
    }
    return a.length ? Pe(a) : null;
  });
}
function Pu(t) {
  return Y0('skirt|' + t, () => {
    const e = I.LV === 2,
      n = a0(36, 18);
    let s;
    if (t === 'body') {
      const o = a0(6, 3);
      s = Hu(
        Array.from({ length: o + 1 }, (a, r) => {
          const c = (r / o) * 0.9;
          return [c, 0, 0, c * rn.h];
        }),
        n,
      );
    } else s = PM(Hu(_M(0.9, 1, e), n));
    return ln(s, (o, a, r) => {
      const c = Math.atan2(o, r / an),
        i = Math.min(1, -a / rn.h),
        l = 1 - 0.16 * i * (0.5 - 0.5 * Math.sin(c * 9 + 0.3)),
        u = Fo(IM(rr + a), o, rr + a, r);
      return [u[0] * l, u[1] * l, u[2] * l];
    });
  });
}
function WM(t, e, n, s) {
  const o = Math.atan2(t, n),
    a = Math.pow(Math.max(0, -Math.cos(o)), 1.2),
    r = F0(0, -0.17, e),
    c = 1 + 0.015 * r * Math.sin(o * 7 + 0.6),
    i = s ? 0.06 * r * Math.pow(Math.max(0, Math.sin(o * 3 + 1)), 4) : 0;
  return [t * c, e - 0.09 * a * r - i, n * c - 0.03 * a * r];
}
const In = { r: 0.2, y: -0.2, rho: 0.016 };
function Yi(t, e) {
  return Y0('slv|' + t + e, () => {
    const n = I.LV === 2,
      s = a0(16, 12),
      o = e > 0;
    let a;
    if (t === 'outer')
      a = n
        ? [
            [In.r, In.y + 0.002],
            [0.17, -0.15],
            [0.135, -0.1],
            [0.107, -0.05],
            [0.092, -0.01],
            [0.08, 0.02],
            [0.06, 0.04],
            [0, 0.05],
          ]
        : [
            [In.r, In.y + 0.002],
            [0.127, -0.095],
            [0.098, -0.015],
            [0.072, 0.03],
            [0, 0.05],
          ];
    else if (t === 'lining')
      a = [
        [0.072, -0.02],
        [0.1, -0.075],
        [0.125, -0.125],
        [In.r - 0.013, In.y],
      ];
    else {
      a = [];
      const i = n ? 8 : 5;
      for (let l = 0; l <= i; l++) {
        const u = -$t + (l / i) * Nt;
        a.push([In.r + In.rho * Math.cos(u), In.y + In.rho * 1.1 * Math.sin(u)]);
      }
    }
    const r = xr(a, s, 0, Nt, !0),
      c = r.attributes.position;
    for (let i = 0; i < c.count; i++) {
      const l = WM(c.getX(i), c.getY(i), c.getZ(i), o);
      c.setXYZ(i, l[0], l[1], l[2]);
    }
    return (
      r.computeVertexNormals(),
      o3(r),
      ln(r, (i, l, u) => {
        const f = 0.66 + l,
          h = e * 0.33 + i;
        if (t === 'lining') {
          const b = 0.65 + 0.35 * F0(0, -0.16, l),
            x = e < 0 ? u0.peach : lt(u0.tide, u0.tideL, 0.4);
          return [x[0] * b, x[1] * b, x[2] * b];
        }
        if (t === 'hem') return e < 0 ? u0.ochreD : lt(u0.tide, u0.foam, 0.25);
        const d = e < 0 ? lt(u0.earth, u0.ochre, 0.45 * F0(-0.02, -0.18, l)) : u0.earth,
          p = 1.03 - 0.1 * F0(-0.02, -0.2, l),
          M = e < 0 ? d : Fo(d, h, f - 0.6, u, 1);
        return [M[0] * p, M[1] * p, M[2] * p];
      })
    );
  });
}
function FM() {
  return Y0('sash', () => {
    const t = a0(22, 12),
      e = n3(0.1, Bo) / Math.cos($t / t) + 0.004,
      n = xr(
        [
          [e - 0.004, -0.06],
          [e + 0.008, -0.048],
          [e + 0.013, -0.015],
          [e + 0.013, 0.015],
          [e + 0.008, 0.048],
          [e - 0.004, 0.06],
        ],
        a0(28, 12),
        0,
        Nt,
        !0,
      );
    return ln(n, (s, o, a) => Fo(u0.sash, s, 0.5 + o, a * an, 1));
  });
}
const Ye = { cy: 0, cz: 0, A: 0.76, B: 0.8, U: 0.06, wrap: 0.12, curl: 0.2 },
  Ca = { y: 0.8, z: -0.52, tilt: 0.28 };
function Uo(t, e, n, s) {
  const o = Math.min(1, Math.hypot(t, e)),
    a = 1 - 0.2 * Math.max(0, -e) ** 1.6 + 0.04 * Math.max(0, e),
    r = Ye.A * t * a,
    c = Ye.cy + Ye.B * e - 0.07 * Math.exp(-((t / 0.3) ** 2)) * Math.max(0, e) ** 5,
    i = Math.pow(Math.max(0, 1 - Math.pow(o, 2.4)), 0.55),
    l =
      Ye.cz +
      Ye.wrap * t * t +
      0.05 * e * e +
      Ye.curl * Math.max(0, e) ** 3 +
      (n ? Ye.U * i : -0.38 * i * (1 - 0.12 * e));
  return s.set(r, c, l);
}
const Hi = new _(),
  Iu = new _(),
  Du = new _();
function M1(t, e, n = 0) {
  const s = Uo(t, e, !1, new _());
  if (!n) return s;
  const o = 0.004,
    a = Math.hypot(t, e),
    r = a > 0.985 ? 0.985 / a : 1;
  (Uo(t * r + o, e * r, !1, Iu), Uo(t * r, e * r + o, !1, Du), Uo(t * r, e * r, !1, Hi));
  const c = Du.sub(Hi).cross(Iu.sub(Hi)).normalize();
  return s.addScaledVector(c, n);
}
const m1 = [
    [0, 0.66],
    [0, 0.34],
    [0, 0.02],
    [0, -0.3],
    [0, -0.6],
    ...[
      [0.45, 0.46],
      [0.52, 0.15],
      [0.5, -0.17],
      [0.38, -0.48],
    ].flatMap(([t, e]) => [
      [t, e],
      [-t, e],
    ]),
  ],
  p3 = 0.85,
  Ku = 0.028;
function UM(t, e, n) {
  const [s, o] = m1[n],
    a = Math.hypot(t - s, e - o);
  let r = 9;
  for (let c = 0; c < m1.length; c++) c !== n && (r = Math.min(r, Math.hypot(t - m1[c][0], e - m1[c][1])));
  return Math.min((r - a) / 2, p3 - Math.hypot(t, e));
}
function Ni(t, e, n, s, o = 1) {
  return Fo(t, e, 0.4 + Ca.y + n + 0.3, Ca.z + s, o);
}
function Ou(t) {
  return Y0('shell|' + t, () => {
    const e = [];
    if (t === 'base') {
      const n = a0(32, 16),
        s = a0(7, 4);
      (e.push(
        Ys((o, a, r) => Uo(a * Math.sin(o * Nt), a * Math.cos(o * Nt), !1, r), n, s, {
          closedU: !0,
          inside: V0(0, Ye.cy, Ye.cz + 0.2),
          col: (o, a, r) => Ni(a > 0.97 ? u0.seam : lt(u0.seam, u0.gold2, 0.25), r.x, r.y, r.z, 0.8),
        }),
      ),
        e.push(
          Ys((o, a, r) => Uo(a * Math.sin(o * Nt), a * Math.cos(o * Nt), !0, r), n, 2, {
            closedU: !0,
            inside: V0(0, Ye.cy, Ye.cz - 0.3),
            col: (o, a) => lt(u0.shell, u0.shellD, 0.3 + 0.4 * a),
          }),
        ));
    } else {
      const n = a0(12, 6),
        s = a0(3, 1);
      for (let a = 0; a < m1.length; a++) {
        const [r, c] = m1[a],
          i = [];
        for (let M = 0; M < n; M++) {
          const b = (M / n) * Nt,
            x = Math.sin(b),
            S = Math.cos(b);
          let k = 0,
            A = 0.7;
          for (let g = 0; g < 18; g++) {
            const m = (k + A) / 2;
            UM(r + x * m, c + S * m, a) > Ku ? (k = m) : (A = m);
          }
          i.push(k);
        }
        const l = [],
          u = [],
          f = [],
          h = [r + 0.02 * Math.sign(r || 1) * 0, c + 0.06];
        for (let M = 0; M <= s + 1; M++)
          for (let b = 0; b < n; b++) {
            const x = (b / n) * Nt,
              S = Math.min(1, M / s),
              k = M > s ? 1 : S,
              A = h[0] + (r + Math.sin(x) * i[b] - h[0]) * k,
              g = h[1] + (c + Math.cos(x) * i[b] - h[1]) * k,
              m = M > s ? 0 : 0.014 + 0.03 * (1 - S * S),
              $ = M1(A, g, m);
            l.push($.x, $.y, $.z);
            const G = b % 2 ? 1 : 0;
            let N = lt(
              lt(u0.shell, u0.streak, G ? 0.75 * (1 - S) + 0.25 : 0.35 * (1 - S)),
              u0.shellD,
              0.55 * S * S,
            );
            if ((M > s && (N = u0.shellD), (N = Ni(N, $.x, $.y, $.z, 0.85)), u.push(...N), M && M <= s + 1)) {
              const Y = (M - 1) * n + b,
                K = (M - 1) * n + ((b + 1) % n),
                Z = M * n + b,
                H = M * n + ((b + 1) % n);
              M === 1 ? f.push(Y, Z, H) : f.push(Y, Z, H, Y, H, K);
            }
          }
        const d = new A0();
        (d.setAttribute('position', new F(l, 3)), d.setAttribute('vcol', new F(u, 3)), d.setIndex(f));
        const p = new _();
        d.computeVertexNormals();
        {
          d.attributes.position;
          const M = d.attributes.normal;
          (p.set(M.getX(0), M.getY(0), M.getZ(0)), p.z > 0 && ar(d));
        }
        e.push(d);
      }
      const o = a0(26, 14);
      for (let a = 0; a < o; a++) {
        const r = ((a + 0.08) / o) * Nt,
          c = ((a + 0.92) / o) * Nt,
          i = Math.max(0, -Math.cos((r + c) / 2));
        e.push(
          Ys(
            (l, u, f) => {
              const h = r + (c - r) * l,
                d = p3 + Ku * 0.8,
                p = 0.985 + 0.07 * i * Math.sin($t * l) ** 2,
                M = d + (p - d) * u;
              return f.copy(
                M1(
                  Math.sin(h) * M,
                  Math.cos(h) * M,
                  0.01 + 0.018 * Math.sin($t * u) * Math.sin($t * l) ** 0.5,
                ),
              );
            },
            a0(2, 1),
            a0(2, 1),
            {
              inside: V0(0, Ye.cy, Ye.cz + 0.3),
              col: (l, u, f) =>
                Ni(
                  lt(
                    lt(u0.shell, u0.streak, 0.15 + 0.3 * u),
                    u0.shellD,
                    0.4 * (1 - u) * Math.abs(l - 0.5) * 2,
                  ),
                  f.x,
                  f.y,
                  f.z,
                  0.85,
                ),
            },
          ),
        );
      }
    }
    for (const n of e) n.attributes.uv && n.deleteAttribute('uv');
    return Pe(e);
  });
}
const CM = 0.46;
function jM() {
  return Y0('tSkull', () => {
    const t = ko(a0(16, 9), a0(12, 7), (e, n, s) => {
      const o = (s + 1) / 2,
        a = 0.15 * (0.95 + 0.1 * Math.sin($t * Math.min(1, o * 1.4))) * (1 - 0.38 * F0(0.62, 1, o));
      let r =
        n * 0.13 * (1 - 0.22 * F0(0.68, 1, o)) + 0.02 * Math.max(0, n) * (1 - o) - 0.012 * F0(0.7, 1, o);
      return (
        n < 0 && (r *= 0.78),
        [e * a * (1 + 0.12 * Math.max(0, -n) * (1 - o)), r, -0.02 + o * CM * 0.92]
      );
    });
    return ln(t, (e, n, s) => {
      const o = F0(-0.02, 0.06, n);
      let a = 9,
        r = 9;
      for (let l = 0; l < 14; l++) {
        const u = (((l * 0.618) % 1) - 0.5) * 0.28,
          f = 0.04 + (l / 14) * 0.34,
          h = Math.hypot(e - u, s - f);
        h < a ? ((r = a), (a = h)) : h < r && (r = h);
      }
      const c = F0(0.014, 0, r - a) * o;
      let i = lt(u0.belly, u0.tskin, F0(-0.08, 0.02, n));
      return ((i = lt(i, u0.tskinD, o * (0.3 + 0.4 * F0(0.03, 0.06, a)))), lt(i, u0.tscale, 0.9 * c));
    });
  });
}
function qM() {
  return Y0('tBeak', () => {
    const t = ko(a0(14, 8), a0(8, 6), (e, n, s) => {
      const o = (s + 1) / 2,
        a = F0(0.5, 1, o),
        r = 0.075 * (1 - 0.6 * o ** 1.6) + 0.008;
      return [
        e * r,
        n * 0.05 * (1 - 0.4 * o) - 0.055 * a * a - 0.022 + 0.006 * Math.max(0, n),
        0.34 + o * 0.13,
      ];
    });
    return ln(t, (e, n, s) => lt(u0.beak, u0.beakD, 0.6 * F0(0.41, 0.45, s) + 0.6 * F0(-0.04, -0.07, n)));
  });
}
function JM() {
  return Y0('tJaw', () => {
    const t = ko(a0(14, 8), a0(8, 6), (e, n, s) => {
      const o = (s + 1) / 2;
      return [e * 0.11 * (1 - 0.55 * o ** 1.4), n * 0.035 * (1 - 0.3 * o) - 0.01 * o, 0.02 + o * 0.31];
    });
    return ln(t, (e, n, s) => {
      const o = 0.84 + 0.16 * Math.sin(s * 70 + e * 8),
        a = lt(lt(u0.belly, u0.tskin, 0.08), u0.beakD, 0.7 * F0(0, 0.03, n) * F0(0.2, 0.3, s));
      return [a[0] * o, a[1] * o, a[2] * o];
    });
  });
}
function QM() {
  return Y0('tMouth', () => He(vs(1, a0(10, 6), a0(6, 4)), [0, -0.05, 0.25], null, [0.085, 0.035, 0.13]));
}
function tm(t) {
  return Y0('tLid' + t, () =>
    ko(a0(8, 5), a0(5, 4), (n, s, o) => [n * 0.06, s * 0.022 + 0.008 * (1 - n * n), o * 0.03]),
  );
}
function em(t, e, n) {
  return Y0('tNeck' + t, () => {
    const s = (a) => 0.13 - 0.03 * ((t + a) / e),
      o = ds(
        [V0(0, -0.03, 0), V0(0, n * 0.5, 0), V0(0, n + 0.03, 0)],
        (a) => s(a) * (1 + 0.05 * Math.sin(a * $t * 4)),
        (a) => s(a) * 0.92 * (1 + 0.05 * Math.sin(a * $t * 4)),
        a0(4, 2),
        a0(10, 6),
        {
          up: V0(0, 0, 1),
          col: (a, r) => {
            const c = F0(0, 0.6, -Math.sin(r)) * 0 + F0(-0.2, 0.5, Math.sin(r)),
              i = 0.86 + 0.14 * Math.sin(a * $t * 4 + 1),
              l = lt(lt(u0.tskin, u0.tskinD, 0.25), u0.belly, c);
            return [l[0] * i, l[1] * i, l[2] * i];
          },
        },
      );
    return (o.attributes.uv && o.deleteAttribute('uv'), o);
  });
}
function Wu(t, e, n, s, o) {
  return Y0('flip|' + t, () => {
    const a = o ? a0(6, 4) : a0(12, 6),
      r = o ? a0(6, 5) : a0(8, 6),
      c = (d) => [e * d, 0.03 * Math.sin($t * d), -0.22 * e * d * d],
      i = (d) => n * (0.6 + 0.4 * Math.sin($t * Math.min(1, d * 1.5 + 0.2))) * (1 - 0.8 * d ** 2.6) + 0.014,
      l = (d) => 0.045 * (1 - 0.7 * d) + 0.008,
      u = Ys(
        (d, p, M) => {
          const b = p * Nt,
            x = c(d),
            S = i(d),
            k = l(d),
            A = Math.cos(b),
            g = Math.sin(b),
            m = 0.5 + 0.5 * A;
          return M.set(x[0], x[1] + g * k * (0.35 + 0.65 * m), x[2] + S * (A * 0.5 + 0.18));
        },
        a,
        r,
        {
          closedU: !1,
          inside: null,
          col: (d, p, M) => {
            const b = p * Nt,
              x = 0.5 + 0.5 * Math.cos(b),
              S = Math.sin(b) > 0 ? 1 : 0,
              k = Math.sin(M.x * 42) * Math.sin(M.z * 42 + M.x * 12);
            let A = lt(u0.shell, u0.shellD, 0.15 + 0.35 * x);
            return (
              (A = lt(A, u0.tscale, S * 0.55 * F0(0.55, 0.85, k))),
              (A = lt(A, u0.belly, (1 - S) * 0.9)),
              (A = lt(A, u0.rim, F0(0.25, 0.05, x) * 0.85)),
              A
            );
          },
        },
      );
    {
      u.computeVertexNormals();
      const d = u.attributes.position,
        p = u.attributes.normal,
        M = Math.floor(a / 2) + (a + 1) * Math.floor(r / 4);
      p.getY(M) * Math.sign(d.getY(M) - c(M / (a + 1))[1] || 1) < 0 && ar(u);
    }
    const f = ds(
        [V0(e * 0.32, 0, -0.22 * e * 0.1 + n * 0.62), V0(e * 0.36, 0.01, n * 0.7), V0(e * 0.42, 0, n * 0.66)],
        (d) => 0.018 * (1 - d) + 0.003,
        (d) => 0.012 * (1 - d) + 0.002,
        3,
        4,
        { up: V0(0, 1, 0), tip: 0.01, col: () => u0.beakD },
      ),
      h = Pe([u, f]);
    return (
      h.attributes.uv && h.deleteAttribute('uv'),
      h.rotateX(o ? -0.5 : -0.85),
      s < 0 && (h.scale(-1, 1, 1), ar(h)),
      h
    );
  });
}
function nm() {
  return Y0('lid', () => {
    const t = a0(
        [
          [0, -0.02],
          [0.18, -0.03],
          [0.27, -0.022],
          [0.3, -0.006],
          [0.305, 0.012],
          [0.292, 0.026],
          [0.27, 0.03],
          [0.2, 0.052],
          [0.12, 0.066],
          [0.06, 0.072],
          [0, 0.074],
        ],
        [
          [0, -0.02],
          [0.27, -0.022],
          [0.305, 0.006],
          [0.27, 0.03],
          [0.14, 0.064],
          [0, 0.074],
        ],
      ),
      e = xr(
        t.map(([n, s]) => [n, s]),
        a0(24, 12),
        0,
        Nt,
        !0,
      );
    return (
      e.rotateX($t / 2),
      ln(e, (n, s, o) => {
        const a = Math.hypot(n, s);
        let r = lt(u0.bronze, u0.bronzeD, 0.35 * F0(0, -0.02, o));
        return (
          (r = lt(
            r,
            u0.verd,
            0.55 * pc(a, 0.29, 0.012) +
              0.4 * pc(a, 0.215, 0.012) +
              0.25 * Math.max(0, Math.sin(Math.atan2(s, n) * 5 + a * 30)) * F0(0.22, 0.27, a),
          )),
          (r = lt(r, u0.gold, 0.4 * pc(a, 0.3, 0.008) * F0(0, 0.02, o))),
          r
        );
      })
    );
  });
}
function om() {
  return Y0('lidGold', () => {
    const t = [],
      e = (o) => 0.074 - 0.08 * (o / 0.3) ** 2 + 0.002,
      n = [],
      s = a0(20, 12);
    for (let o = 0; o <= s; o++) {
      const a = (o / s) * Nt,
        r = 0.215;
      n.push(V0(Math.cos(a) * r, Math.sin(a) * r, e(r) + 0.004));
    }
    t.push(
      ds(
        n,
        () => 0.011,
        () => 0.009,
        s,
        a0(4, 3),
        { centre: V0(0, 0, -1) },
      ),
    );
    for (const [o, a] of [
      [0.115, 0.025],
      [0, 0.06],
      [-0.115, 0.025],
    ])
      for (const r of [-1, 1]) {
        const c = r * a,
          i = r * (a + 0.09 - (o === 0 ? 0.02 : 0) * 0),
          l = (c + i) / 2,
          u = new Tt(Math.abs(i - c), 0.04, 0.02, 2, 1, 1),
          f = u.attributes.position;
        for (let h = 0; h < f.count; h++) {
          const d = l + f.getX(h),
            p = o + f.getY(h);
          f.setXYZ(h, d, p, e(Math.hypot(d, p)) + f.getZ(h) * 0.6);
        }
        (u.computeVertexNormals(), t.push(u));
      }
    (t.push(
      xr(
        [
          [0, 0.07],
          [0.038, 0.072],
          [0.038, 0.082],
          [0.024, 0.09],
          [0.03, 0.105],
          [0.034, 0.118],
          [0.022, 0.13],
          [0, 0.133],
        ],
        a0(12, 7),
        0,
        Nt,
        !0,
      ).rotateX($t / 2),
    ),
      t.push(
        He(new Tt(0.15, 0.035, 0.03), [0, 0, -0.07]),
        He(new Tt(0.03, 0.035, 0.05), [0.07, 0, -0.045]),
        He(new Tt(0.03, 0.035, 0.05), [-0.07, 0, -0.045]),
      ));
    for (const o of t) o.attributes.uv && o.deleteAttribute('uv');
    return Pe(t);
  });
}
const sm = nn({
    SRX: -0.32,
    SRZ: 0.42,
    ERX: -0.55,
    WR: 0.1,
    SLX: -0.1,
    SLZ: 0.36,
    ELX: -0.22,
    WL: 0.2,
    HX: 0.04,
    TY: -0.06,
    HY: 0.08,
    BX: -0.03,
  }),
  am = nn({
    SRX: -2.35,
    SRZ: 0.95,
    ERX: -0.5,
    WR: 0.1,
    TY: -0.35,
    HY: 0.2,
    BX: -0.16,
    SLX: -0.3,
    SLZ: 1.05,
    ELX: -0.4,
  }),
  rm = nn({
    SRX: -0.95,
    SRZ: 0.1,
    ERX: -0.15,
    WR: 0.3,
    TY: 0.3,
    HY: -0.2,
    BX: 0.38,
    BF: 0.1,
    BY: -0.1,
    SLX: 0.2,
    SLZ: 0.6,
    ELX: -0.7,
  }),
  cm = nn({
    SRX: -1.35,
    SRZ: -0.55,
    ERX: -0.9,
    TY: 0.65,
    HY: -0.3,
    BX: 0.06,
    SLX: -0.3,
    SLZ: 0.6,
    ELX: -1.1,
  }),
  im = nn({ SRX: -1.3, SRZ: 1.35, ERX: -0.15, TY: -0.6, HY: 0.3, BX: 0.12, SLX: -0.5, SLZ: 0.8, ELX: -0.8 }),
  lm = {
    atk: [am, rm],
    atk2: [cm, im],
    cast: nn({
      SRX: -1.45,
      SRZ: 0.25,
      ERX: -0.2,
      SLX: -1.5,
      SLZ: 0.2,
      ELX: -0.25,
      BX: 0.12,
      HX: -0.08,
      TY: 0.05,
    }),
    castUp: [
      nn({
        SRX: -2.35,
        SRZ: 0.95,
        ERX: -0.45,
        WR: 0.1,
        SLX: -0.4,
        SLZ: 1.25,
        ELX: -0.45,
        HX: -0.32,
        BX: -0.16,
        BY: 0.04,
      }),
      nn({ SRX: -0.9, SRZ: 0.35, ERX: -0.1, SLX: -0.6, SLZ: 0.9, ELX: -0.4, HX: 0.12, BX: 0.34, BY: -0.12 }),
    ],
    spin: nn({ SRZ: 1.5, SLZ: 1.4, SRX: -0.3, SLX: -0.3, ERX: -0.15, ELX: -0.4, BY: -0.04, TY: 0, HY: 0 }),
    dash: nn({
      BX: 0.55,
      BY: -0.1,
      BF: 0.2,
      HX: -0.4,
      SRX: 0.7,
      SLX: 0.8,
      SRZ: 0.4,
      SLZ: 0.4,
      ERX: -0.3,
      ELX: -0.3,
    }),
    hit: nn({
      BX: -0.2,
      BY: -0.05,
      HX: -0.3,
      TX: -0.12,
      SRZ: 0.7,
      SLZ: 0.8,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -1,
      ELX: -1,
    }),
  };
function um(t) {
  const e = I.LV,
    n = e === 2,
    o = F8({
      scale: 2.14,
      tw: Bo,
      top: 16777215,
      legs: { thigh: Ha, shin: Ha, foot: Ha, thick: 1.1 },
      arms: { upper: 16777215, shoulder: 16777215, forearm: 16777215, hand: Vi, thick: 1.25 },
      face: { none: !0, skin: Vi },
      headGeo: EM,
    }),
    { M: a, torso: r, head: c, rig: i } = o,
    l = a.t(16777215),
    u = a.t(16777215, { side: $e }),
    f = a.t(Mc),
    h = a.t(Vi),
    d = a.t(Ha),
    p = r.children[0];
  {
    const L = p.geometry.attributes.position,
      w = [];
    for (let R = 0; R < L.count; R++) {
      const E = L.getX(R),
        V = L.getY(R),
        z = L.getZ(R);
      if (Math.abs(E) > 1e-5 || z < -1e-5) break;
      w.push([z, V]);
    }
    if (
      ((d3 =
        w.length > 2
          ? w
          : [
              [0.28 * Bo, -0.03],
              [0.27 * Bo, 0.22],
              [0.21 * Bo, 0.41],
              [0, 0.505],
            ]),
      n && w.length > 2)
    ) {
      const R = Y0('torsoFine', () => {
        const E = [w[0]];
        for (let j = 1; j < w.length; j++) {
          const [y0, D0] = w[j - 1],
            [kt, h0] = w[j],
            d0 = Math.max(1, Math.ceil(Math.hypot(kt - y0, h0 - D0) / 0.05));
          for (let N0 = 1; N0 <= d0; N0++) E.push([y0 + ((kt - y0) * N0) / d0, D0 + ((h0 - D0) * N0) / d0]);
        }
        const V = new P5(
            E.map(([j, y0]) => new pr(j, y0)),
            27,
          ),
          z = [0];
        for (let j = 1; j < E.length; j++)
          z.push(z[j - 1] + Math.hypot(E[j][0] - E[j - 1][0], E[j][1] - E[j - 1][1]));
        const t0 = V.attributes.uv;
        for (let j = 0; j < t0.count; j++) t0.setY(j, z[j % E.length]);
        return ((V.userData.uvU = p.geometry.userData.uvU), V);
      });
      p.geometry = R;
      for (const E of p.children) E.userData.isOutline && (E.geometry = R);
    }
  }
  (Zu(p, (L, w, R) => Fo(lt(u0.earth, u0.ivory, F0(0.3, 0.48, w) * 0.35), L, 0.4 + w, R * an)),
    Mn(p, 'brocade', [1.6, 1.8], 0.3));
  for (const [L, w] of [
    [o.shR, -1],
    [o.shL, 1],
  ]) {
    const R = L.children.find((E) => E.isMesh);
    R &&
      (Zu(R, (E, V, z) => (w < 0 ? u0.earth : Fo(u0.earth, w * 0.25 + E, 0.8 + V, z))),
      Mn(R, 'brocade', [1.6, 1.8], 0.3));
  }
  for (const L of [o.hipR, o.hipL, o.kneeR, o.kneeL])
    for (const w of L.children.slice()) w.isMesh && L.remove(w);
  r.add(
    ht(
      $0(
        Y0('neck', () =>
          I.shapedRevolve(
            [
              [0.074, 0.38],
              [0.07, 0.44],
              [0.062, 0.5],
              [0.06, 0.56],
              [0, 0.6],
            ],
            a0(12, 6),
            (L, w, R) => [L, w, R * 0.9 - 0.006],
          ),
        ),
        h,
        { outline: !1 },
      ),
      0.35,
    ),
  );
  const M = [];
  {
    const L = new C();
    (Eu(L, -0.155, -0.045, -0.004, -0.2), c.add(L));
    const w = 0.072,
      R = 0.026;
    (L.add(
      $0(
        Y0('socketR', () => $a(w * 1.3, R * 1.5, 0.03, 0.05, -1)),
        Pn(Gu),
        { outline: !1 },
      ),
    ),
      L.add(
        $0(
          Y0('irisR', () => $a(w * 1.02, R * 0.95, 0.03, 0.05, -1)),
          Or(...Zi),
          { outline: !1, cast: !1, pos: [0, -0.006, 0.012] },
        ),
      ),
      L.add(
        $0(
          Y0('pupil', () => $a(w * 0.26, R * 0.7, 0.016)),
          Pn(397326),
          { outline: !1, pos: [0, -0.006, 0.026] },
        ),
      ),
      L.add(
        $0(
          Y0('lidR', () => {
            const E = w * 1.32,
              V = R * 1.5,
              z = [];
            for (let t0 = 0; t0 <= 10; t0++) {
              const j = 1.04 - (t0 / 10) * 2.08;
              z.push([
                j * E,
                V * Math.pow(Math.max(0, 1 - j * j), 0.55) * 0.7 - 0.15 * V * Math.max(0, -j) ** 2 + 0.002,
              ]);
            }
            return zu(z, (t0) => 0.008 + 0.03 * Math.sin($t * Math.min(1, t0 * 1.05)) ** 0.6, 0.034);
          }),
          Pn(Gu),
          { outline: !1 },
        ),
      ),
      L.add(
        $0(
          Y0('creaseR', () => {
            const E = w * 1.15,
              V = R * 2.6,
              z = [];
            for (let t0 = 0; t0 <= 8; t0++) {
              const j = 0.8 - (t0 / 8) * 1.7;
              z.push([j * E, V * Math.pow(Math.max(0, 1 - j * j * 0.9), 0.5) - 0.002]);
            }
            return zu(z, (t0) => 0.003 + 0.006 * Math.sin($t * t0), 0.03);
          }),
          Pn(8161430),
          { outline: !1 },
        ),
      ),
      M.push(L));
  }
  {
    const L = new C();
    (Eu(L, 0.16, -0.04, 0.03, 0.2),
      c.add(L),
      L.add(
        $0(
          Y0('mslotL', () => $a(0.095, 0.03, 0.012, 0.1, 1)),
          Pn(133130),
          { outline: !1 },
        ),
      ),
      L.add(
        $0(
          Y0('mglowL', () => $a(0.074, 0.016, 0.012, 0.1, 1)),
          Or(...Zi),
          { outline: !1, cast: !1, pos: [0, -0.002, 0.006] },
        ),
      ),
      M.push(L));
  }
  ((o.eyes = M),
    c.add(
      $0(
        Bi('browLv', [
          {
            p: [
              [-0.065, 0.075],
              [-0.13, 0.083],
              [-0.2, 0.083],
              [-0.27, 0.074],
            ],
            w: [0.026, 0.017],
          },
        ]),
        Pn(2762288),
        { outline: !1 },
      ),
    ),
    c.add(
      $0(
        Bi('mouthF', [
          {
            p: [
              [-0.055, -0.197],
              [-0.02, -0.192],
              [0.02, -0.192],
              [0.055, -0.197],
            ],
            w: [0.013, 0.013],
          },
        ]),
        Pn(6959158),
        { outline: !1 },
      ),
    ),
    c.add(
      $0(
        Bi('mouthC', [
          {
            p: [
              [-0.07, -0.183],
              [-0.076, -0.2],
              [-0.07, -0.216],
            ],
            w: [0.007, 0.004],
          },
          {
            p: [
              [0.07, -0.183],
              [0.076, -0.2],
              [0.07, -0.216],
            ],
            w: [0.007, 0.004],
          },
        ]),
        Pn(8161430),
        { outline: !1 },
      ),
    ),
    c.add(ht($0(vM(), a.t(10924735), { outline: !1 }), 0.35)),
    c.add(Mn(Wr(ht($0(BM(), d, { outline: dn }), 0.55), 0.9), 'engrave', [3, 3], 0.25, B2)),
    c.add(ht($0(zM(), f, { outline: !1 }), 1)),
    c.add(mn(ht($0(YM(), l, { outline: pn }), 0.5), 'hair', [4, 1.5], 0.4)),
    c.add(mn(ht($0(HM(), l, { outline: pn }), 0.45), 'hair', [3, 3], 0.5)),
    c.add(ht($0(NM(), f, { outline: dn }), 1)),
    c.add(
      mn(
        ht(
          $0(
            Y0('streak', () =>
              Na(
                [
                  [-0.4, 0.62, 0.05],
                  [-0.36, 0.98, 0.06],
                  [-0.3, 1.32, 0.062],
                  [-0.22, 1.66, 0.055],
                  [-0.12, 1.9, 0.04],
                ],
                0.1,
                0.028,
                n ? 10 : 5,
                4,
                0.55,
                ys(0.1, 0.028),
              ),
            ),
            a.t(r3),
            { outline: dn },
          ),
          0.6,
        ),
        'hair',
        [4, 1.5],
        0.3,
      ),
    ),
    n &&
      c.add(
        ht(
          $0(
            zi('head', [
              [Qe(0.75, 1, 0.035), Qe(0.75, 1, 1).sub(Qe(0.75, 1, 0)), 1],
              [Qe(1.15, 0.7, 0.03), V0(1, 0.6, 0), 0.8],
            ]),
            a.t(Gi),
            { outline: !1 },
          ),
          0.3,
        ),
      ),
    r.add(
      mn(
        $0(I.ringG(0.15, 0.03, 6, a0(18, 10), 8), a.t(G2), {
          pos: [0, 0.452, 0],
          rot: [$t / 2 + 0.25, 0, 0],
          scale: [1, 0.92, 1],
        }),
        'border',
        [6, 1],
        0.7,
        Mc,
      ),
    ));
  const b = [
      [0.95, 0.468],
      [0.35, 0.41],
      [-0.15, 0.33],
      [-0.55, 0.24],
      [-0.85, 0.15],
    ],
    x = [
      [-0.95, 0.468],
      [-0.42, 0.405],
      [-0.14, 0.35],
    ],
    S = (L, w) => L.map(([R, E], V) => [R, Math.min(0.468, E + w * (V ? 1 : 0))]);
  r.add(
    mn(
      $0(Q8('dhbEInner', Bo, [S([...b.slice(0, 2), [0, 0.355]], 0.04), S(x, 0.04)], 0.055, 0.008), a.t(s3), {
        outline: !1,
      }),
      'silk',
      [1.2, 0.15],
      0.35,
    ),
  );
  const k = J8('dhbECollar', Bo, [b, x], 0.09, 0.016);
  let A = 0;
  {
    const L = k.attributes.uv;
    for (let w = 0; w < L.count; w++) A = Math.max(A, L.getX(w));
  }
  r.add(mn(ht($0(k, a.t(G2), { outline: !1 }), 0.4), 'border', [A / 0.07, 1], 0.75, Z2));
  const g = new C();
  ((g.position.y = 0.05), i.add(g), (o.skirt = g));
  {
    const L = _u('skirt'),
      w = _u('torso');
    (L && g.add(ht($0(L, l, { outline: !1 }), 0.55)), w && r.add(ht($0(w, l, { outline: !1 }), 0.55)));
  }
  (g.add(Mn($0(Pu('body'), u, { outline: pn }), 'brocade', [2.2, 2.4], 0.3)),
    g.add(mn(ht($0(Pu('hem'), l, { outline: pn }), 0.45), 'border', [26, 2], 0.5, Z2)),
    g.add(
      Mn(
        Wr(
          ht(
            $0(
              Y0('apron', () =>
                Ys(
                  (w, R, E) => {
                    const V = (w - 0.5) * 2 * 0.6 * (1 + 0.22 * R),
                      z = 0.02 + R * 0.86,
                      t0 = il(V, z) + 0.02 + 0.012 * R;
                    return E.set(Math.sin(V) * t0, -z * rn.h - Vc(V, z), Math.cos(V) * t0 * an);
                  },
                  a0(14, 7),
                  a0(6, 3),
                  {
                    inside: V0(0, -0.2, 0),
                    col: (w, R, E) => {
                      const V = Math.max(F0(0.075, 0.035, w), F0(0.925, 0.965, w), F0(0.9, 0.96, R)),
                        z = lt(lt(u0.ochreD, u0.sash, 0.3 + 0.3 * R), u0.gold, 0.95 * V);
                      return Fo(z, E.x, rr + E.y, E.z);
                    },
                  },
                ),
              ),
              l,
              { outline: !1 },
            ),
            0.4,
          ),
          0.8,
        ),
        'brocade',
        [2, 2.4],
        0.3,
      ),
    ),
    r.add(
      mn(ht($0(FM(), l, { pos: [0, 0.1, 0], scale: [1, 1, an], outline: pn }), 0.45), 'twill', [10, 9], 0.45),
    ));
  const m = n3(0.1, Bo) * an + 0.02;
  (r.add(
    ht(
      $0(
        Y0('plaque', () => {
          const L = new ye(0.08, 0.08, 0.018, a0(16, 8));
          return (L.rotateX($t / 2), L);
        }),
        f,
        { outline: dn, pos: [0, 0.1, m] },
      ),
      1,
    ),
  ),
    r.add(
      ht(
        $0(
          Y0('khon', () =>
            Pe(
              [-0.03, 0, 0.03].flatMap((L) => [
                He(new Tt(0.036, 0.016, 0.01), [-0.027, L, 0]),
                He(new Tt(0.036, 0.016, 0.01), [0.027, L, 0]),
              ]),
            ),
          ),
          a.t(a3),
          { outline: !1, pos: [0, 0.1, m + 0.012] },
        ),
        0.5,
      ),
    ));
  const $ = [];
  for (const [L, w] of [
    [0.05, 0],
    [-0.05, 1],
  ]) {
    const R = kM(r, [L, 0.05, m - 0.005], 2, [0.2, 0.2], (E, V) => {
      const z = TM(`sash${w}${V}`, 0.075 - V * 0.008, 0.066 - V * 0.012, 0.21, 0.012, 0.4, 0, V ? 0.03 : 0);
      E.add(
        mn(
          Wr(
            ht(
              $0(
                Y0(`sashP${w}${V}`, () =>
                  ln(z.clone(), (t0, j) => (w === 0 ? Fo(u0.sash, 0.1, 0.45 - V * 0.2 + j, 0.3) : u0.sash)),
                ),
                l,
                { outline: dn },
              ),
              0.45,
            ),
            0.7,
          ),
          'twill',
          [2, 4],
          0.45,
        ),
      );
    });
    $.push(R);
  }
  for (const [L, w] of [
    [o.elR, -1],
    [o.elL, 1],
  ])
    (L.add(Mn($0(Yi('outer', w), l, { outline: pn }), 'brocade', [1.6, 1.8], 0.3)),
      L.add(mn($0(Yi('lining', w), l, { outline: !1 }), 'silk', [4, 3], 0.4)),
      L.add(mn(ht($0(Yi('hem', w), l, { outline: !1 }), 0.45), 'border', [20, 1], 0.7, w < 0 ? Mc : B2)));
  o.shL.add(
    Mn(
      ht(
        $0(
          Y0('crustL', () =>
            ko(a0(14, 8), a0(10, 6), (L, w, R) => {
              const E = 1 + 0.12 * Math.sin(L * 9 + R * 7) * Math.sin(w * 8 + 1);
              return [L * 0.14 * E + 0.01, Math.max(-0.03, w * 0.088) * E + 0.035, R * 0.13 * E];
            }),
          ),
          d,
          { outline: dn },
        ),
        0.5,
      ),
      'leather',
      [3, 3],
      0.4,
    ),
  );
  {
    const L = [];
    for (let w = 0; w < (n ? 7 : 4); w++) {
      const R = w * 2.39,
        E = 0.04 + 0.065 * ((w * 0.37) % 1),
        V = V0(Math.cos(R) * E * 6, 1, Math.sin(R) * E * 6).normalize();
      L.push([V0(Math.cos(R) * E + 0.01, 0.1 - E * 0.35, Math.sin(R) * E), V, 0.8 + 0.4 * ((w * 0.61) % 1)]);
    }
    o.shL.add(ht($0(zi('shL', L), a.t(Gi), { outline: !1 }), 0.3));
  }
  const G = new C();
  (G.position.set(0, Ca.y, Ca.z),
    (G.rotation.x = Ca.tilt),
    r.add(G),
    G.add(ht($0(Ou('base'), l, { outline: pn }), 0.45)),
    G.add(ht($0(Ou('plates'), l, { outline: !1 }), 0.5)));
  {
    const L = [];
    for (const [w, R, E] of n
      ? [
          [0.62, -0.42, 1.3],
          [0.7, -0.22, 1.1],
          [0.5, -0.62, 1.2],
          [0.78, -0.02, 0.9],
          [0.3, -0.75, 1],
          [0.58, -0.08, 0.8],
        ]
      : [
          [0.62, -0.42, 1.4],
          [0.7, -0.2, 1.2],
          [0.45, -0.65, 1.2],
        ]) {
      const V = M1(w, R, 0.03),
        z = M1(w, R, 0.1);
      L.push([V, z.sub(V), E]);
    }
    (G.add(ht($0(zi('shell', L), a.t(Gi), { outline: !1 }), 0.3)),
      G.add(
        Wr(
          ht(
            $0(
              Y0('shellCoral', () => {
                const w = [],
                  R = M1(0.68, -0.32, 0.02),
                  E = M1(0.68, -0.32, 1).sub(R).normalize();
                return (f3(R, E.clone().add(V0(0.6, 0.3, 0)), 0.15, 0.034, w, 0, 1), Pe(w));
              }),
              l,
              { outline: dn },
            ),
            0.3,
          ),
          0.9,
        ),
      ));
  }
  const N = [0.17, 0.17, 0.16],
    Y = [];
  {
    let L = r;
    for (let w = 0; w < 3; w++) {
      const R = ks(new C());
      (w === 0 ? R.position.set(0.4, 0.6, -0.36) : (R.position.y = N[w - 1]),
        L.add(R),
        Y.push(R),
        (L = R),
        R.add(Mn(ht($0(em(w, 3, N[w]), l, { outline: w ? pn : dn }), 0.35), 'lamellar', [3, 1.5], 0.2)));
    }
  }
  const K = ks(new C());
  ((K.position.y = N[2] + 0.02), Y[2].add(K));
  const Z = new C();
  (Z.scale.setScalar(1.56),
    K.add(Z),
    Z.add(ht($0(jM(), l, { outline: pn }), 0.15)),
    Z.add(ht($0(qM(), l, { outline: dn }), 0.7)),
    Z.add($0(QM(), Pn(2756112), { outline: !1 })));
  const H = ks(new C());
  (H.position.set(0, -0.055, 0.06), Z.add(H), H.add(ht($0(JM(), l, { outline: dn }), 0.5)));
  for (const L of [-1, 1]) {
    const w = new C();
    (w.position.set(L * 0.118, 0.035, 0.24),
      w.rotation.set(0, L * 1.15, 0),
      Z.add(w),
      w.add(
        $0(
          Y0('tEyeR', () => He(vs(1, a0(8, 6), a0(6, 4)), [0, 0, 0], null, [0.05, 0.042, 0.022])),
          Pn(657414),
          { outline: !1 },
        ),
      ),
      w.add(
        $0(
          Y0('tEye', () => He(vs(1, a0(8, 6), a0(6, 4)), [0, -0.005, 0.01], null, [0.034, 0.026, 0.016])),
          Or(...Zi),
          { outline: !1, cast: !1 },
        ),
      ),
      w.add(ht($0(tm(1), a.t(c3), { outline: !1, pos: [0, 0.03, 0.006], rot: [0.25, 0, 0] }), 0.3)));
  }
  n &&
    Z.add(
      ht(
        $0(
          Y0('tPlates', () =>
            Pe(
              [
                [0, 0.3, 0.075, 0.06],
                [-0.055, 0.2, 0.05, 0.045],
                [0.055, 0.2, 0.05, 0.045],
                [0, 0.17, 0.045, 0.05],
                [-0.07, 0.11, 0.045, 0.04],
                [0.07, 0.11, 0.045, 0.04],
              ].map(([L, w, R, E]) =>
                ln(
                  He(
                    vs(1, 6, 4),
                    [L, 0.1 + 0.05 * (1 - w * 1.6) * 0 + (0.128 - 0.06 * (w - 0.2) ** 2 * 6), w],
                    [0.12 - w * 0.35, 0, 0],
                    [R, 0.014, E],
                  ),
                  () => lt(u0.tskin, u0.tskinD, 0.2),
                ),
              ),
            ),
          ),
          l,
          { outline: !1 },
        ),
        0.4,
      ),
    );
  const D = [];
  for (const L of [-1, 1]) {
    const w = ks(new C());
    (w.position.copy(Uo(L * 0.9, -0.02, !1, new _())).add(V0(0, 0, 0.04)),
      G.add(w),
      w.add(Mn(ht($0(Wu('fore' + L, 0.74, 0.46, L), l, { outline: pn }), 0.4), 'lamellar', [4, 2], 0.25)));
    const R = ks(new C());
    (R.position.copy(Uo(L * 0.6, -0.76, !1, new _())).add(V0(0, 0, 0.05)),
      G.add(R),
      n &&
        R.add(
          Mn(ht($0(Wu('hind' + L, 0.3, 0.17, L, !0), l, { outline: !1 }), 0.4), 'lamellar', [3, 2], 0.25),
        ),
      D.push([w, R, L]));
  }
  const J = ks(new C());
  (J.position.set(-0.01, -0.06, 0.07),
    o.handR.add(J),
    (o.weaponR = J),
    J.add(Mn(ht($0(nm(), l, { outline: pn }), 0.7), 'engrave', [6, 3], 0.35, i3)),
    J.add(ht($0(om(), f, { outline: dn }), 1)));
  const b0 = new At();
  (b0.position.set(0, 0, 0.14),
    J.add(b0),
    b0.add(
      $0(
        Y0('bead', () => He(vs(1, a0(10, 6), a0(8, 5)), [0, 0, 0], null, [0.024, 0.024, 0.02])),
        Or(...LM),
        { outline: !1, cast: !1 },
      ),
    ));
  const e0 = new At();
  (e0.position.set(0, 0.26, 0.28),
    r.add(e0),
    Object.assign(o.anchors, { weaponTip: b0, chest: e0, turtle: K }),
    (o.joints = [...Y, K, H, J, ...D.flatMap(([L, w]) => [L, w])]));
  const S0 = [
      [0.6, -1.05],
      [0.35, 0.15],
      [0.3, 0.15],
    ],
    O = new Kt(),
    W = new Kt(),
    B = new gl(),
    T = new Kt(),
    v = new Kt(),
    U = new Kt(),
    y = new gl(),
    X = J.quaternion.clone();
  return (
    o.sec.push((L) => {
      const w = L.time + L.seed,
        R = AM(L),
        E = L.act ? L.actT / L.actDur : 0,
        V = o.spinG,
        z = L.act === 'attack' ? 1 : 0,
        t0 = L.act === 'attack2' ? 1 : 0,
        j = vi(L, 'castUp', 0.1, 0.9),
        y0 = vi(L, 'spin', 0.08, 0.92),
        D0 = vi(L, 'cast', 0.1, 0.9),
        kt = z || t0 ? Cn(0.3, 0.45, E) * (1 - Cn(0.7, 1, E)) : 0,
        h0 = z || t0 ? Cn(0, 0.3, E) * (1 - Cn(0.3, 0.45, E)) : 0,
        d0 = L.act === 'castUp' ? j * (1 - Cn(0.72, 0.86, E)) : 0,
        N0 = L.act === 'castUp' ? Cn(0.72, 0.86, E) * j : 0;
      {
        const z0 = Math.max(z ? Math.max(h0, kt) : 0, L.act === 'castUp' ? j : 0);
        z0 > 0.001
          ? (o.handR.getWorldQuaternion(T),
            V.getWorldQuaternion(v),
            v.multiply(U.setFromEuler(y.set(-0.55 + 0.3 * (kt + N0), 0, 0))),
            J.quaternion.copy(X).slerp(T.invert().multiply(v), z0))
          : J.quaternion.copy(X);
      }
      const St = Math.sin(w * 0.9);
      for (let z0 = 0; z0 < 3; z0++) {
        const [ot, Ve] = S0[z0];
        Y[z0].rotation.set(
          ot +
            0.04 * St -
            0.25 * h0 +
            0.32 * kt * (z0 ? 1 : 0.5) -
            0.45 * d0 * (z0 < 2 ? 1 : 0.4) +
            0.3 * N0 +
            0.15 * D0 +
            0.2 * R,
          0.06 * Math.sin(w * 0.5 + z0 * 0.4),
          Ve + 0.03 * Math.sin(w * 0.37) - 0.12 * d0,
        );
      }
      (O.copy(Y[0].quaternion).multiply(Y[1].quaternion).multiply(Y[2].quaternion).invert(),
        B.set(
          0.2 + 0.04 * St + 0.3 * kt - 0.6 * d0 + 0.35 * N0 + 0.1 * R,
          0.32 + 0.18 * Math.sin(w * 0.31) * (1 - kt) - 0.6 * kt - 0.4 * d0,
          0,
          'YXZ',
        ),
        K.quaternion.copy(O.multiply(W.setFromEuler(B))),
        (H.rotation.x =
          0.06 + 0.03 * Math.max(0, St) + 0.5 * Math.max(kt, h0 * 0.6) + 0.55 * d0 + 0.25 * D0));
      for (const [z0, ot, Ve] of D) {
        const qs = Math.sin(w * 1.2 + (Ve > 0 ? 0 : 0.6));
        (z0.rotation.set(
          0.15 + 0.16 * qs + 0.5 * R - 0.3 * d0,
          Ve * (0.45 + 0.12 * qs + 0.4 * R),
          Ve * (-0.42 + 0.1 * qs + 1 * d0 - 0.4 * N0 + 0.3 * kt),
        ),
          ot.rotation.set(0.1 * qs, Ve * 0.2, Ve * (-1.5 + 0.1 * Math.sin(w * 1.2 + 1.5))));
      }
      for (let z0 = 0; z0 < 2; z0++)
        yM(
          $[z0],
          V,
          0.8,
          0.12 + R * 0.9 + Math.sin(w * 9 + z0) * 0.06 * R,
          (z0 ? 0.1 : -0.1) + y0 * (z0 ? 0.5 : -0.5),
          0.1,
          L,
          z0 * 1.3,
          1 + R,
        );
    }),
    U8(o, {
      styleObj: lm,
      radius: 1.15,
      holdR: !0,
      holdL: !1,
      runHz: 1.15,
      stride: 0.5,
      lean: 0.6,
      bob: 0.8,
      kMul: 0.95,
      deadLift: 0.35,
      rest: sm,
      opts: t,
      key: 'dhB_earth' + I.LV,
      deadAxis: 'z',
      deadRot: 1.2,
      runPose: nn({ SRX: 0.4, SLX: 0.5, SRZ: 0.45, SLZ: 0.45, ERX: -0.5, ELX: -0.5, BX: 0.25, HX: -0.15 }),
    })
  );
}
function hm(t = {}) {
  return (I.begin(t), um(t));
}
const {
    buildBiped: fm,
    finish: dm,
    geo: pm,
    xf: Fn,
    part: E0,
    sph: _1,
    revolve: na,
    K: on,
    basic: vo,
    basicHDR: Ur,
    J: h1,
    outlineThin: ne,
    outlineMed: Vo,
    torsoR: M3,
    TORSO_SZ: as,
    hangDown: Mm,
    gl: mt,
    ss: ct,
    shapedSphere: Sr,
    olk: bn,
    pt: Ss,
    ptRaw: We,
    HEAD_R: ll,
    onSurf: Fu,
    headPt: mm,
    torsoBandGeo: bm,
    torsoStripGeo: wm,
    seamNormals: m3,
    sphPart: gm,
    lockTube: Gc,
    HAIR_UV: zo,
  } = I,
  gt = Math.PI,
  re = gt * 2,
  O0 = (t, e) => pm('dhbL|' + t, e),
  g0 = (t, e) => (I.LV === 2 ? t : e),
  x0 = (t, e, n) => new _(t, e, n),
  b3 = (t, e, n) => Math.exp(-(((t - e) / n) ** 2)),
  Uu = (t, e) => Math.sign(t) * Math.pow(Math.abs(t), e),
  jn = (t, e, n) => {
    const s = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return s * s * (3 - 2 * s);
  },
  _i = (t, e, n = 0.12, s = 0.85) =>
    t.act === e ? jn(0, n, t.actT / t.actDur) * (1 - jn(s, 1, t.actT / t.actDur)) : 0,
  Cu = new _(),
  Cr = new _(),
  z2 = 16050904,
  xm = 15967662,
  Sm = 14253966,
  w3 = 3840722,
  g3 = 1925010,
  Lm = 1326956,
  _a = 14855228,
  x3 = 14542316,
  $m = 9280683,
  Pa = 726814,
  Y2 = 1849410,
  Rm = 6079661,
  Pi = 11582664,
  Xm = 3804698,
  Ii = 1315356,
  km = 1973032,
  ym = 991784,
  Am = 16023148,
  Tm = 9058874,
  ju = 13617851,
  Em = 2898722,
  vm = 15242894,
  Vm = 16512750,
  Gm = 13904438,
  Zm = 10099242,
  Bm = 15398650,
  zm = 3121120,
  Ym = 4118184,
  Gt = (t) => {
    const e = new ca(t);
    return [e.r, e.g, e.b];
  },
  Et = (t, e, n) => [t[0] + (e[0] - t[0]) * n, t[1] + (e[1] - t[1]) * n, t[2] + (e[2] - t[2]) * n],
  v0 = {
    ivory: Gt(z2),
    peach: Gt(xm),
    peachD: Gt(Sm),
    lake: Gt(w3),
    lakeD: Gt(g3),
    lakeDD: Gt(Lm),
    gold: Gt(_a),
    tide: Gt(Pa),
    tideL: Gt(Y2),
    foam: Gt(Rm),
    hair: Gt(km),
    hairW: Gt(ym),
    coral: Gt(Am),
    coralR: Gt(Tm),
    silver: Gt(x3),
    koiW: Gt(Vm),
    koiR: Gt(Gm),
    koiRD: Gt(Zm),
    veil: Gt(Bm),
    veilB: Gt(zm),
    sea: Gt(Ym),
  },
  Di = [0.45, 2, 1.45],
  Hm = [1.5, 1.85, 2.1];
function Nm(t, e) {
  const n = Math.atan2(t, e),
    s = ct(0.02, -0.3, t);
  let o = 0.09 + 0.88 * s + 0.02 * Math.sin(n * 3 + 0.7);
  return (
    (o +=
      (0.05 + 0.16 * s) * Math.pow(Math.max(0, Math.sin(n * 6 + 1.3)), 5) +
      0.07 * Math.pow(Math.max(0, Math.sin(n * 11 + 0.2)), 6)),
    o
  );
}
function P1(t, e, n, s, o = 1) {
  const a = Nm(e, s),
    r = ct(a + 0.012, a - 0.012, n) * o,
    c = Math.atan2(e, s),
    i = Et(v0.tide, v0.tideL, 0.35 + 0.35 * Math.sin(n * 26 + c * 3) * Math.sin(c * 5 + n * 7));
  let l = Et(t, i, r);
  const u = b3(n - a, -0.01, 0.022) * o;
  return ((l = Et(l, v0.foam, u * 0.45)), l);
}
function Vn(t, e) {
  const n = t.attributes.position,
    s = new Float32Array(n.count * 3);
  for (let o = 0; o < n.count; o++) s.set(e(n.getX(o), n.getY(o), n.getZ(o)), o * 3);
  return (t.setAttribute('vcol', new Q(s, 3)), t);
}
function qu(t, e) {
  const n = t.geometry.clone();
  (Vn(n, e), (t.geometry = n));
  for (const s of t.children) s.userData.isOutline && (s.geometry = n);
  return t;
}
function S3(t) {
  t.computeVertexNormals();
  const e = t.attributes.position,
    n = t.attributes.normal,
    s = new Map();
  for (let o = 0; o < e.count; o++) {
    const a =
      Math.round(e.getX(o) * 2e4) + ',' + Math.round(e.getY(o) * 2e4) + ',' + Math.round(e.getZ(o) * 2e4);
    let r = s.get(a);
    (r || ((r = [0, 0, 0, []]), s.set(a, r)),
      (r[0] += n.getX(o)),
      (r[1] += n.getY(o)),
      (r[2] += n.getZ(o)),
      r[3].push(o));
  }
  for (const o of s.values()) {
    if (o[3].length < 2) continue;
    const a = Math.hypot(o[0], o[1], o[2]) || 1;
    for (const r of o[3]) n.setXYZ(r, o[0] / a, o[1] / a, o[2] / a);
  }
  return t;
}
function un(t) {
  let e = 0,
    n = 0;
  const s = { uv: !1, vcol: !1, olN: !1, olK: !1 };
  for (const p of t) {
    ((e += p.attributes.position.count), (n += p.index ? p.index.count : p.attributes.position.count));
    for (const M in s) s[M] = s[M] || !!p.attributes[M];
  }
  const o = new Float32Array(e * 3),
    a = new Float32Array(e * 3),
    r = s.uv ? new Float32Array(e * 2) : null,
    c = s.vcol ? new Float32Array(e * 3).fill(1) : null,
    i = s.olN ? new Float32Array(e * 3) : null,
    l = s.olK ? new Float32Array(e).fill(1) : null,
    u = e > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let f = 0,
    h = 0;
  for (const p of t) {
    p.attributes.normal || p.computeVertexNormals();
    const M = p.attributes.position,
      b = p.attributes.normal,
      x = p.attributes.uv,
      S = p.attributes.vcol,
      k = p.attributes.olN,
      A = p.attributes.olK,
      g = M.count;
    for (let m = 0; m < g; m++) {
      const $ = f + m;
      ((o[$ * 3] = M.getX(m)),
        (o[$ * 3 + 1] = M.getY(m)),
        (o[$ * 3 + 2] = M.getZ(m)),
        (a[$ * 3] = b.getX(m)),
        (a[$ * 3 + 1] = b.getY(m)),
        (a[$ * 3 + 2] = b.getZ(m)),
        r && x && ((r[$ * 2] = x.getX(m)), (r[$ * 2 + 1] = x.getY(m))),
        c && S && ((c[$ * 3] = S.getX(m)), (c[$ * 3 + 1] = S.getY(m)), (c[$ * 3 + 2] = S.getZ(m))));
      const G = k || b;
      (i && ((i[$ * 3] = G.getX(m)), (i[$ * 3 + 1] = G.getY(m)), (i[$ * 3 + 2] = G.getZ(m))),
        l && A && (l[$] = A.getX(m)));
    }
    if (p.index) {
      const m = p.index.array;
      for (let $ = 0; $ < m.length; $++) u[h + $] = m[$] + f;
      h += m.length;
    } else {
      for (let m = 0; m < g; m++) u[h + m] = f + m;
      h += g;
    }
    f += g;
  }
  const d = new A0();
  return (
    d.setAttribute('position', new Q(o, 3)),
    d.setAttribute('normal', new Q(a, 3)),
    r && d.setAttribute('uv', new Q(r, 2)),
    c && d.setAttribute('vcol', new Q(c, 3)),
    i && d.setAttribute('olN', new Q(i, 3)),
    l && d.setAttribute('olK', new Q(l, 1)),
    d.setIndex(new Q(u, 1)),
    d
  );
}
function ao(t, e, n, s, o, a = {}) {
  const c = new le(t, !1, 'centripetal').getSpacedPoints(s),
    i = [],
    l = [],
    u = [],
    f = [],
    h = new _(),
    d = new _(),
    p = new _(),
    M = a.centre || new _(),
    b = a.sq ?? 1,
    x = o + 1,
    S = a.uvU ?? 1;
  let k = 0;
  for (let m = 0; m <= s; m++) {
    const $ = m / s;
    (m && (k += c[m].distanceTo(c[m - 1])),
      h.subVectors(c[Math.min(s, m + 1)], c[Math.max(0, m - 1)]).normalize(),
      a.up ? d.copy(typeof a.up == 'function' ? a.up($) : a.up) : d.subVectors(c[m], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(0, 1, 0).addScaledVector(h, -h.y),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const G = e($),
      N = n($);
    for (let Y = 0; Y <= o; Y++) {
      const K = (Y / o) * re - gt / 2,
        Z = Uu(Math.cos(K), b) * G,
        H = Uu(Math.sin(K), b) * N;
      if (
        (i.push(c[m].x + p.x * Z + d.x * H, c[m].y + p.y * Z + d.y * H, c[m].z + p.z * Z + d.z * H),
        l.push((Y / o) * S, k),
        a.col && u.push(...a.col($, K)),
        m < s && Y < o)
      ) {
        const D = m * x + Y,
          J = D + x;
        f.push(D, J, D + 1, D + 1, J, J + 1);
      }
    }
  }
  const A = (m, $, G, N) => {
    $ < 0 ? h.subVectors(c[1], c[0]).normalize() : h.subVectors(c[s], c[s - 1]).normalize();
    const Y = i.length / 3;
    (i.push(c[m].x + h.x * $ * G, c[m].y + h.y * $ * G, c[m].z + h.z * $ * G),
      l.push(0.5 * S, N),
      a.col && u.push(...a.col(m ? 1 : 0, 0)));
    for (let K = 0; K < o; K++) {
      const Z = m * x + K;
      $ < 0 ? f.push(Y, Z, Z + 1) : f.push(Y, Z + 1, Z);
    }
  };
  (A(0, -1, a.root ?? 0.002, 0), A(s, 1, a.tip ?? 0, k));
  const g = new A0();
  return (
    g.setAttribute('position', new F(i, 3)),
    g.setAttribute('uv', new F(l, 2)),
    a.col && g.setAttribute('vcol', new F(u, 3)),
    g.setIndex(f),
    S3(g)
  );
}
function Fc(t, e, n, s = {}) {
  const o = [],
    a = [],
    r = [],
    c = [],
    i = new _();
  for (let h = 0; h <= n; h++) {
    const d = h / n;
    for (let p = 0; p <= e; p++) {
      const M = p / e;
      (t(s.closedU && p === e ? 0 : M, d, i),
        o.push(i.x, i.y, i.z),
        a.push(M * (s.su ?? 1), d * (s.sv ?? 1)),
        s.col && r.push(...s.col(M, d, i)));
    }
  }
  let l = !!s.flip;
  if (s.inside) {
    const h = new _(),
      d = new _(),
      p = new _();
    (t(0.5, 0.5, h),
      t(0.5 + 0.5 / e, 0.5, d),
      t(0.5, 0.5 + 0.5 / n, p),
      (l = new _().crossVectors(p.sub(h), d.sub(h)).dot(h.clone().sub(s.inside)) < 0));
  }
  const u = e + 1;
  for (let h = 0; h < n; h++)
    for (let d = 0; d < e; d++) {
      const p = h * u + d,
        M = p + u;
      l ? c.push(p, p + 1, M, p + 1, M + 1, M) : c.push(p, M, p + 1, p + 1, M, M + 1);
    }
  const f = new A0();
  return (
    f.setAttribute('position', new F(o, 3)),
    f.setAttribute('uv', new F(a, 2)),
    s.col && f.setAttribute('vcol', new F(r, 3)),
    f.setIndex(c),
    S3(f)
  );
}
function _m(t) {
  const e = t.index.array;
  for (let n = 0; n < e.length; n += 3) {
    const s = e[n + 1];
    ((e[n + 1] = e[n + 2]), (e[n + 2] = s));
  }
  return (t.computeVertexNormals(), t);
}
function jr(t, e, n, s, o) {
  const a = [];
  let r = t;
  for (let c = 0; c < n; c++) {
    const i = h1(new C());
    (c === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -s[c - 1]),
      r.add(i),
      o(i, c),
      a.push(i),
      (r = i));
  }
  return a;
}
function qr(t, e, n, s, o, a, r, c = 0, i = 1) {
  const l = r.time + r.seed;
  Mm(t[0], e, n, s, o);
  for (let u = 1; u < t.length; u++)
    t[u].rotation.set(
      a * u * 0.5 + Math.sin(l * 2.3 - u * 0.9 + c) * 0.12 * i,
      0,
      Math.sin(l * 1.7 - u * 0.8 + c) * 0.1 * i,
    );
}
function Pm(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, jn(0, 0.15, n) * (1 - jn(0.8, 1, n)));
  }
  return e;
}
function Ki(t, e, n, s, o, a, r, c, i = 3, l = 2) {
  return O0('strip|' + t, () => {
    const u = new Tt(1, 1, 1, l, I.LV === 2 ? i : 1, 1),
      f = u.attributes.position;
    for (let h = 0; h < f.count; h++) {
      const d = f.getX(h),
        p = f.getY(h),
        M = f.getZ(h),
        b = 0.5 - p,
        x = e + (n - e) * b;
      let S = -b * s;
      (b > 0.999 && c && (S += c * (1 - 2 * Math.abs(d))),
        f.setXYZ(h, d * x, S, M * o + a * x * (d * d * 4 - 0.33) * 0.25 - r * b * b));
    }
    return (u.computeVertexNormals(), u);
  });
}
const I1 = ll,
  Ns = ll * 0.92,
  D1 = ll * 0.96;
function L3(t) {
  const e = t.y / Ns,
    n = t.z / D1,
    s = ct(-0.18, -1, e),
    o = ct(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.12 + 0.08 * o) * s), n > 0)) {
    const a = ct(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.19);
    ((t.z += 0.02 * a), (t.y -= 0.012 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * s * ct(0.2, -0.7, n)), t);
}
function Ae(t, e, n) {
  const s = I1 * Math.cos(e) * Math.sin(t),
    o = Ns * Math.sin(e),
    a = D1 * Math.cos(e) * Math.cos(t),
    r = L3(x0(s, o, a)),
    c = x0(s / (I1 * I1), o / (Ns * Ns), a / (D1 * D1)).normalize();
  return r.addScaledVector(c, n);
}
function Ra(t, e, n, s, o, a = 0.12, r = 0) {
  return Gc(
    t.map(([c, i, l]) => Ae(c, i, l)),
    (c) => e * (1 - (1 - a) * Math.pow(c, 1.3)) * (0.75 + 0.25 * Math.min(1, c * 5)),
    (c) => n * (1 - 0.7 * c),
    s,
    o,
    void 0,
    r,
  );
}
const oa = (t, e, n = 0) => x0(...mm(t, e, n));
function Ju(t) {
  const e = Sr(g0(8, 6), g0(6, 5), (n, s, o) => {
    let a = n * 0.03,
      r = s * 0.078 - 0.012 * ct(-0.3, -1, s),
      c = o * 0.06 * (1 - 0.25 * ct(0, -1, s));
    return (n > 0 && (a -= 0.024 * Math.max(0, 1 - (s * s + o * o) * 1.25)), [a, r, c]);
  });
  return (
    t < 0 && (e.scale(-1, 1, 1), _m(e)),
    e.rotateY(t * -0.38),
    e.translate(t * 0.405, -0.05, -0.025),
    e.computeVertexNormals(),
    e
  );
}
function Im() {
  return O0('head', () => {
    const t = Sr(g0(22, 14), g0(14, 10), (e, n, s) => L3(x0(e * I1, n * Ns, s * D1)).toArray());
    return un([t, Ju(-1), Ju(1)]);
  });
}
function Qu(t, e, n, s = 0, o = 1) {
  return Sr(g0(12, 8), g0(6, 4), (a, r, c) => {
    const i = Math.pow(Math.max(0, 1 - a * a), 0.6);
    return [a * t, r * e * i + s * e * Math.max(0, a * o) ** 2, c * n];
  });
}
function Oi(t, e, n = 0) {
  const s = [],
    o = [],
    a = t.length - 1;
  for (let c = 0; c <= a; c++) {
    const i = t[Math.max(0, c - 1)],
      l = t[Math.min(a, c + 1)];
    let u = l[0] - i[0],
      f = l[1] - i[1];
    const h = Math.hypot(u, f) || 1;
    ((u /= h), (f /= h));
    const d = e(c / a) / 2;
    if ((s.push(t[c][0] - f * d, t[c][1] + u * d, n, t[c][0] + f * d, t[c][1] - u * d, n), c)) {
      const p = (c - 1) * 2,
        M = p + 1,
        b = c * 2,
        x = b + 1;
      o.push(M, x, p, p, x, b);
    }
  }
  const r = new A0();
  return (r.setAttribute('position', new F(s, 3)), r.setIndex(o), r.computeVertexNormals(), r);
}
function Jr(t, e, n = 0.006) {
  return O0('stroke|' + t, () => {
    const s = [],
      o = [],
      a = I.LV === 2,
      r = x0(0, 0, 0),
      c = x0(0, 0, 0),
      i = x0(0, 0, 0),
      l = x0(0, 0, 0),
      u = x0(0, 0, 0);
    for (const h of e) {
      const d = new le(
          h.p.map(([S, k]) => x0(S, k, 0)),
          !1,
          'centripetal',
        ),
        p = a ? Math.max(6, h.p.length * 3) : Math.max(3, h.p.length),
        M = d.getSpacedPoints(p),
        b = s.length / 3,
        x = M.map((S) => oa(S.x, S.y, n));
      for (let S = 0; S <= p; S++) {
        const k = S / p,
          A =
            ((h.w[0] + (h.w[1] - h.w[0]) * k) *
              Math.pow(Math.min(1, k / 0.18 + 0.15, (1 - k) / 0.25 + 0.1), 0.6)) /
            2;
        if (
          (i
            .copy(oa(M[S].x, M[S].y, n + 0.01))
            .sub(x[S])
            .normalize(),
          l.subVectors(x[Math.min(p, S + 1)], x[Math.max(0, S - 1)]).normalize(),
          u.crossVectors(i, l).normalize().multiplyScalar(A),
          s.push(x[S].x - u.x, x[S].y - u.y, x[S].z - u.z, x[S].x + u.x, x[S].y + u.y, x[S].z + u.z),
          S)
        ) {
          const g = b + (S - 1) * 2,
            m = g + 1,
            $ = g + 2,
            G = g + 3;
          (r.set(s[m * 3] - s[g * 3], s[m * 3 + 1] - s[g * 3 + 1], s[m * 3 + 2] - s[g * 3 + 2]),
            c.set(s[$ * 3] - s[g * 3], s[$ * 3 + 1] - s[g * 3 + 1], s[$ * 3 + 2] - s[g * 3 + 2]),
            r.cross(c).dot(i) > 0 ? o.push(g, m, $, m, G, $) : o.push(g, $, m, m, $, G));
        }
      }
    }
    const f = new A0();
    return (f.setAttribute('position', new F(s, 3)), f.setIndex(o), f.computeVertexNormals(), f);
  });
}
function Dm() {
  return O0('nose', () => {
    const t = oa(0, -0.11, -0.004),
      e = oa(0, -0.07, -0.008),
      n = ao(
        [e, e.clone().lerp(t, 0.5), t],
        () => 0.011,
        () => 0.008,
        3,
        g0(6, 4),
        { centre: x0(0, -0.09, 0) },
      );
    return un([n, Fn(_1(0.017, g0(10, 6), g0(7, 5)), t.toArray(), null, [1.2, 0.75, 0.85])]);
  });
}
function Km(t) {
  return (
    0.025 +
    0.03 * Math.sin(t * 31 + 0.5) * Math.sin(t * 13) +
    0.022 * (Math.abs(((((t * 18) % 1) + 1) % 1) - 0.5) - 0.25) * 4
  );
}
const t5 = -0.125,
  Om = 0.33;
function Wm(t, e, n, s = 0.016) {
  const o = 0.022 * Math.pow(Math.max(0, Math.sin(t * 9.5 + 0.4)), 3) * (1 - t * 0.6),
    a = t5 - o + e * (Om - t5 + o),
    r = I1 * Math.sqrt(Math.max(0, 1 - (a / Ns) ** 2)) * 0.97,
    c = -r,
    i = Math.min(Km(a), r),
    l = c + t * (i - c);
  return n.copy(oa(l, a, s + 0.004 * Math.sin(gt * t)));
}
function Fm() {
  return O0('mask', () =>
    Fc((t, e, n) => Wm(t, e, n), g0(12, 7), g0(12, 7), { inside: x0(0, 0, 0), su: 2, sv: 2 }),
  );
}
function Um() {
  return O0('cracks', () => {
    const t = [
        [
          [0.02, 0.26],
          [-0.04, 0.2],
          [-0.07, 0.14],
          [-0.13, 0.12],
          [-0.2, 0.06],
        ],
        [
          [-0.07, 0.14],
          [-0.06, 0.06],
        ],
        [
          [-0.3, -0.02],
          [-0.23, -0.06],
          [-0.2, -0.12],
          [-0.14, -0.14],
        ],
        [
          [-0.23, 0.22],
          [-0.28, 0.13],
          [-0.34, 0.1],
        ],
      ],
      e = [];
    for (const n of t) {
      const s = n.map(([o, a]) => oa(o, a, 0.024));
      e.push(
        ao(
          s,
          (o) => 0.006 * (1 - 0.6 * o) + 0.002,
          () => 0.004,
          g0(6, 3),
          3,
          { centre: x0(0, 0, 0) },
        ),
      );
    }
    return un(e);
  });
}
function Cm() {
  return O0('hair', () => {
    const t = I.LV === 2,
      e = t ? 5 : 4,
      n = t ? 5 : 4,
      s = [
        Fn(
          gm(0.45, g0(22, 14), g0(10, 6), 0, re, 0, gt * 0.53, 10, 3, 12, 5),
          [0, 0.005, -0.014],
          [-0.5, 0, 0],
          [1, 0.92, 0.96],
        ),
      ],
      o = 0.45,
      a = [1],
      r = (l, u) => {
        (s.push(l), a.push(u));
      };
    for (const [l, u] of [
      [0.06, 0.22],
      [0.3, 0.22],
      [0.55, 0.21],
    ])
      r(
        Ra(
          [
            [l * 0.35, 1.3, 0.02],
            [l * 0.8, 0.95, 0.032],
            [l, 0.55, 0.038],
            [l * 1.04, 0.28, 0.036],
          ],
          u,
          0.05,
          e,
          n,
          0.3,
          zo(u, 0.05),
        ),
        o,
      );
    r(
      Ra(
        [
          [-0.1, 1.3, 0.02],
          [-0.2, 1, 0.03],
          [-0.3, 0.72, 0.034],
        ],
        0.22,
        0.05,
        e,
        n,
        0.25,
        zo(0.22, 0.05),
      ),
      o,
    );
    for (const l of [-1, 1])
      (r(
        Ra(
          [
            [l * 0.34, 1.25, 0.022],
            [l * 0.68, 0.95, 0.03],
            [l * 0.9, 0.55, 0.032],
            [l * 1, 0.16, 0.024],
          ],
          0.27,
          0.05,
          e,
          n,
          0.22,
          zo(0.27, 0.05),
        ),
        o,
      ),
        r(
          Ra(
            [
              [l * 1.42, 0.3, 0.018],
              [l * 1.62, 0.78, 0.024],
              [l * 2, 1, 0.022],
              [l * 2.3, 1.12, 0.016],
            ],
            0.34,
            0.042,
            e,
            n,
            0.4,
            zo(0.34, 0.042),
          ),
          o * 0.6,
        ));
    {
      const u = Ae(0.98, 0.8, 0.026),
        f = Ae(1 * 1.1, 0.3, 0.036),
        h = Ae(1 * 1.16, -0.25, 0.044),
        d = Ae(1 * 1.2, -0.62, 0.055),
        p = x0(d.x * 1.02, d.y - 0.13, d.z * 0.95 + 0.02),
        M = x0(d.x * 1.08 + 0.01, d.y - 0.25, d.z * 0.92 + 0.03);
      r(
        Gc(
          t ? [u, f, h, d, p, M] : [u, h, p, M],
          (b) => 0.12 * (1 - 0.75 * b ** 1.3) * (0.8 + 0.2 * Math.min(1, b * 6)),
          (b) => 0.036 * (1 - 0.5 * b),
          t ? 12 : 5,
          n,
          x0(0, -0.12, -0.42),
          zo(0.12, 0.036),
        ),
        o,
      );
    }
    for (const [l, u, f] of [
      [0, 0, 0.075],
      [0.18, 0.08, 0.06],
      [-0.16, 0.14, 0.055],
    ]) {
      const d = Ae(-1 * (0.98 + l), 0.8, 0.026),
        p = Ae(-1 * (1.1 + l), 0.3, 0.036),
        M = Ae(-1 * (1.16 + l), -0.25, 0.044),
        b = Ae(-1 * (1.22 + l), -0.62, 0.05),
        x = x0(b.x * 1.03, b.y - 0.16 - u, b.z * 0.95 + 0.01),
        S = x0(b.x * 1.05, b.y - 0.34 - u, b.z * 0.92 + 0.02);
      r(
        Gc(
          t ? [d, p, M, b, x, S] : [d, M, x, S],
          (k) => f * (1 - 0.8 * k ** 1.2) * (0.8 + 0.2 * Math.min(1, k * 6)),
          (k) => 0.03 * (1 - 0.5 * k),
          t ? 12 : 5,
          n,
          x0(0, -0.12, -0.42),
          zo(f, 0.03),
        ),
        o * 0.8,
      );
    }
    for (const l of t ? [gt - 0.42, gt + 0.42] : [gt])
      r(
        Ra(
          [
            [l, -0.62, 0.012],
            [l, -0.1, 0.02],
            [l, 0.5, 0.022],
            [l * 0.5 + gt * 0.5, 1.02, 0.016],
          ],
          t ? 0.4 : 0.52,
          0.04,
          e,
          n,
          0.45,
          zo(0.4, 0.04),
        ),
        o * 0.4,
      );
    const c = s.map((l) => l.attributes.position.count);
    for (const l of s)
      l.attributes.uv || l.setAttribute('uv', new Q(new Float32Array(l.attributes.position.count * 2), 2));
    const i = un(s);
    {
      const l = i.attributes.position,
        u = i.attributes.normal,
        f = [0, 0.04, -0.02];
      i.setAttribute('olN', u.clone());
      for (let h = 0; h < l.count; h++)
        (Cu.set((l.getX(h) - f[0]) / I1, (l.getY(h) - f[1]) / Ns, (l.getZ(h) - f[2]) / D1).normalize(),
          Cr.set(u.getX(h), u.getY(h), u.getZ(h)).lerp(Cu, 0.7).normalize(),
          u.setXYZ(h, Cr.x, Cr.y, Cr.z));
    }
    {
      const l = new Float32Array(i.attributes.position.count);
      let u = 0;
      (c.forEach((f, h) => {
        (l.fill(a[h], u, u + f), (u += f));
      }),
        i.setAttribute('olK', new Q(l, 1)));
    }
    return Vn(i, (l, u, f) => {
      const h = Math.atan2(Math.hypot(l, f), u - 0.05),
        d = ct(0.5, 0.58, h) * ct(0.92, 0.84, h) * (u < 0.5 ? 1 : 0),
        p = Et(v0.hair, v0.hairW, ct(0.06, -0.12, l)),
        M = 1 + 1.4 * d;
      return [p[0] * M, p[1] * M * 1.02, p[2] * M * 1.1];
    });
  });
}
const ja = [0.27, 0.36, -0.08],
  mc = [-0.3, 0.27, -0.12];
function jm(t) {
  return O0('bun' + t, () => {
    const e = t > 0 ? ja : mc,
      n = t > 0 ? 0.15 : 0.13,
      s = t > 0 ? 1 : 0.8,
      o = Sr(g0(16, 8), g0(10, 6), (a, r, c) => [
        e[0] + a * n,
        e[1] + r * n * 0.9 * s + 0.02 * Math.max(0, r),
        e[2] + c * n * 0.95,
      ]);
    return Vn(o, (a, r, c) => {
      const i = Math.atan2(a - e[0], c - e[2]),
        l =
          1 -
          0.32 * Math.pow(0.5 + 0.5 * Math.sin(i * 2 + (r - e[1]) * 50), 6) +
          1.1 * ct(e[1] + 0.07, e[1] + 0.12, r),
        u = t > 0 ? v0.hair : Et(v0.hair, v0.hairW, 0.7);
      return [u[0] * l, u[1] * l, u[2] * l * 1.1];
    });
  });
}
function qm(t, e, n, s, o) {
  return O0(`fall|${t}|${e}`, () => {
    const a = I.LV === 2,
      r = a ? 3 : 2,
      c = [];
    for (let l = 0; l < r; l++) {
      const u = l / (r - 1) - 0.5,
        f = u * n * 0.7,
        h = u * s * (o ? 1.15 : 0.7),
        d = (n / r) * 1.45,
        p = (s / r) * 1.45,
        M = o ? -e - 0.05 - (0.08 * ((l * 7) % 3)) / 2 : -e - 0.07,
        b = [
          x0(f * 0.95, 0.06, -0.02 * Math.abs(u)),
          x0(f + (h - f) * 0.33, -e * 0.33, -0.03 * Math.abs(u)),
          x0(f + (h - f) * 0.66, -e * 0.66, -0.03 * Math.abs(u)),
          x0(h, M, -0.02 * Math.abs(u)),
        ];
      c.push(
        Gc(
          b,
          (x) => (d + (p - d) * x) * (o ? 1 - 0.85 * x ** 1.6 : 1),
          (x) => 0.07 * (1 - (o ? 0.6 : 0.25) * x),
          a ? 6 : 3,
          a ? 5 : 4,
          x0(f, -e / 2, 0.45),
          zo(d, 0.07),
        ),
      );
    }
    const i = un(c);
    return Vn(i, (l, u, f) => {
      const h = 1.1 + 0.9 * Math.exp(-((l / (n * 0.22)) ** 2)) * ct(0.01, -0.03, f),
        d = Et(v0.hair, v0.hairW, 0.55);
      return [d[0] * h, d[1] * h, d[2] * h * 1.1];
    });
  });
}
function cr(t, e, n, s, o, a, r) {
  const c = e.clone().normalize(),
    i = x0(-c.y, c.x, 0.3).normalize(),
    l = [
      t.clone().addScaledVector(c, -0.02),
      t
        .clone()
        .addScaledVector(c, n * 0.5)
        .addScaledVector(i, n * 0.08 * r),
      t.clone().addScaledVector(c, n),
    ];
  if (
    (o.push(
      ao(
        l,
        (u) => s * (1 - 0.3 * u) * (1 + 0.15 * Math.sin(u * 9 + a)) + 0.004,
        (u) => s * (1 - 0.3 * u) + 0.004,
        g0(3, 2),
        4,
        {
          up: x0(0, 0, 1),
          tip: s * 0.8,
          col: (u) =>
            a === 0 && u < 0.3
              ? Et(v0.coralR, v0.coral, u / 0.3)
              : Et(v0.coral, [1, 0.86, 0.76], a === 2 ? 0.5 + 0.5 * u : 0.3 * u),
        },
      ),
    ),
    a < (I.LV === 2 ? 2 : 1))
  ) {
    const u = t.clone().addScaledVector(c, n * 0.92),
      f = a === 0 ? 3 : 2;
    for (let h = 0; h < f; h++) {
      const d = f === 3 ? h - 1 : h ? 1 : -1,
        p = c
          .clone()
          .applyAxisAngle(x0(0, 0, 1), d * 0.8 + 0.1 * r)
          .add(x0(0, 0, (h - 0.5) * 0.5 * r))
          .normalize();
      cr(u, p, n * (0.62 - 0.08 * Math.abs(d)), s * 0.72, o, a + 1, -r);
    }
  }
}
function Jm() {
  return O0('coralCrown', () => {
    const t = [],
      e = (n, s) => Ae(n, s, 0.03);
    return (
      cr(e(-0.75, 1.1), x0(-0.45, 1, 0.15), 0.16, 0.026, t, 0, 1),
      cr(e(-1.5, 0.75), x0(-1, 0.55, -0.15), 0.13, 0.024, t, 0, -1),
      un(t)
    );
  });
}
function e5(t, e) {
  return O0('barn|' + t, () => {
    const n = [];
    for (const [s, o, a] of e) {
      const r = na(
        [
          [0.036, 0],
          [0.026, 0.028],
          [0.015, 0.034],
          [0.01, 0.024],
          [0, 0.022],
        ],
        5,
        0,
        re,
        !0,
      );
      r.scale(a, a, a);
      const c = r.attributes.position,
        i = new Float32Array(c.count * 3);
      for (let l = 0; l < c.count; l++) {
        const u = Math.hypot(c.getX(l), c.getZ(l)) / a,
          f = c.getY(l) / a,
          h = u < 0.017 && f > 0.02 ? 0.12 : 1 - 0.25 * ct(0.03, 0, f);
        i.set([h, h, h * 0.98], l * 3);
      }
      (r.setAttribute('vcol', new Q(i, 3)),
        r.applyQuaternion(new Kt().setFromUnitVectors(x0(0, 1, 0), o.clone().normalize())),
        r.translate(s.x, s.y, s.z),
        n.push(r));
    }
    return un(n);
  });
}
function Qm() {
  return O0('pin', () => {
    const t = [],
      e = x0(...ja),
      n = [];
    for (let a = 0; a <= 8; a++) {
      const r = -1.25 + (a / 8) * 2.5;
      n.push(x0(e.x + Math.sin(r) * 0.15, e.y - 0.035 + 0.05 * Math.cos(r * 0.9), e.z + Math.cos(r) * 0.15));
    }
    t.push(
      ao(
        n,
        (a) => 0.012 + 0.008 * Math.sin(gt * a),
        (a) => 0.012 + 0.045 * Math.pow(Math.sin(gt * a), 1.3),
        g0(14, 7),
        g0(5, 4),
        { centre: x0(e.x, e.y - 0.1, e.z), tip: 0.008, root: 0.008 },
      ),
    );
    const s = x0(e.x - 0.14, e.y + 0.1, e.z - 0.02),
      o = x0(e.x + 0.2, e.y - 0.04, e.z + 0.04);
    return (
      t.push(
        ao(
          [s, s.clone().lerp(o, 0.5), o],
          () => 0.012,
          () => 0.012,
          3,
          g0(6, 4),
          { up: x0(0, 1, 0), tip: 0.01 },
        ),
      ),
      t.push(Fn(_1(0.03, g0(10, 6), g0(7, 5)), s.toArray())),
      un(t)
    );
  });
}
const Ia = 1.02,
  rs = { rT: 0.29, rB: 0.6, h: 0.43 },
  tb = (t, e) =>
    (rs.rT + (rs.rB - rs.rT) * (0.25 * e + 0.75 * e ** 1.5)) *
    (1 + 0.075 * e ** 1.2 * Math.sin(t * 9 + 0.3) + 0.025 * e * e * Math.sin(t * 17 + 1)),
  eb = (t, e) => 0.04 * Math.max(0, -Math.cos(t)) * e;
function n5(t, e) {
  const n = [],
    s = [],
    o = [],
    a = [],
    r = e + 1;
  for (const l of t) {
    if (!l) continue;
    const [u, f, h, d, p = 1] = l;
    for (let M = 0; M <= e; M++) {
      const b = (M / e) * re,
        x = tb(b, u) + f;
      (n.push(Math.sin(b) * x, -u * rs.h - eb(b, u) + h, Math.cos(b) * x * as),
        o.push((b * (rs.rT + rs.rB)) / 2, d),
        a.push(p));
    }
  }
  let c = 0;
  for (let l = 0; l < t.length - 1; l++)
    if (t[l]) {
      if (t[l + 1])
        for (let u = 0; u < e; u++) {
          const f = c * r + u,
            h = f + r;
          s.push(f, h, f + 1, f + 1, h, h + 1);
        }
      c++;
    }
  const i = new A0();
  return (
    i.setAttribute('position', new F(n, 3)),
    i.setAttribute('uv', new F(o, 2)),
    i.setIndex(s),
    i.computeVertexNormals(),
    m3(i),
    a.some((l) => l !== 1) && i.setAttribute('olK', new F(a, 1)),
    i
  );
}
const nb = (t, e, n, s = -0.03) => [
  ...(n ? [t, (t + e) / 2, e] : [t, e]).map((o) => [
    o,
    0.004 + 0.008 * Math.sin((gt * (o - t)) / (e - t)),
    0,
    (o - t) * 2,
    1,
  ]),
  null,
  [e, 0.004, 0, 0.3, 1],
  [e, s, 0.003, 0.36, 0.5],
  null,
  [e, s, 0.003, 0.36, 0.5],
  [e - 0.08, s, 0, 0.42, 0],
];
function ob(t) {
  const e = t.attributes.position,
    n = new Float32Array(e.count * 3);
  for (let s = 0; s < e.count; s++) {
    const o = e.getX(s),
      a = e.getZ(s) / as,
      r = Math.hypot(o, a) || 1,
      c = Math.hypot(1, 0.12);
    n.set([o / r / c, -0.12 / c, (a / r / c) * as], s * 3);
  }
  return (t.setAttribute('olN', new Q(n, 3)), t);
}
const o5 = 0.45;
function sb(t) {
  const e = ct(0.45, 0.08, t);
  return e < 0.5 ? Et(v0.lake, v0.lakeD, e * 2) : Et(v0.lakeD, v0.lakeDD, (e - 0.5) * 2);
}
function s5(t) {
  return O0('skirt|' + t, () => {
    const e = I.LV === 2,
      n = g0(34, 20);
    let s;
    if (t === 'body') {
      const o = g0(5, 3);
      s = n5(
        Array.from({ length: o + 1 }, (a, r) => {
          const c = (r / o) * 0.9;
          return [c, 0, 0, c * rs.h];
        }),
        n,
      );
    } else s = ob(n5(nb(0.9, 1, e), n));
    return Vn(s, (o, a, r) => {
      const c = Math.atan2(o, r / as),
        i = Math.min(1, -a / rs.h),
        l = 1 - 0.16 * i * (0.5 - 0.5 * Math.sin(c * 9 + 0.3)),
        u = P1(sb(o5 + a), o, o5 + a, r);
      return [u[0] * l, u[1] * l, u[2] * l];
    });
  });
}
function ab(t, e, n, s) {
  const o = Math.atan2(t, n),
    a = Math.pow(Math.max(0, -Math.cos(o)), 1.2),
    r = ct(0, -0.17, e),
    c = 1 + 0.06 * r * Math.sin(o * 7 + 0.6),
    i = s ? 0.05 * r * Math.pow(Math.max(0, Math.sin(o * 5 + 1)), 3) : 0;
  return [t * c, e - 0.09 * a * r - i, n * c - 0.03 * a * r];
}
const Dn = { r: 0.165, y: -0.185, rho: 0.016 };
function Wi(t, e) {
  return O0('slv|' + t + e, () => {
    const n = I.LV === 2,
      s = g0(13, 10),
      o = e < 0;
    let a;
    if (t === 'outer')
      a = n
        ? [
            [Dn.r, Dn.y + 0.002],
            [0.15, -0.14],
            [0.127, -0.095],
            [0.107, -0.05],
            [0.092, -0.01],
            [0.08, 0.02],
            [0.06, 0.04],
            [0, 0.05],
          ]
        : [
            [Dn.r, Dn.y + 0.002],
            [0.127, -0.095],
            [0.098, -0.015],
            [0.072, 0.03],
            [0, 0.05],
          ];
    else if (t === 'lining')
      a = [
        [0.072, -0.02],
        [0.1, -0.075],
        [0.125, -0.125],
        [Dn.r - 0.013, Dn.y],
      ];
    else {
      a = [];
      const i = n ? 6 : 4;
      for (let l = 0; l <= i; l++) {
        const u = -gt + (l / i) * re;
        a.push([Dn.r + Dn.rho * Math.cos(u), Dn.y + Dn.rho * 1.1 * Math.sin(u)]);
      }
    }
    const r = na(a, s, 0, re, !0),
      c = r.attributes.position;
    for (let i = 0; i < c.count; i++) {
      const l = ab(c.getX(i), c.getY(i), c.getZ(i), o);
      c.setXYZ(i, l[0], l[1], l[2]);
    }
    return (
      r.computeVertexNormals(),
      m3(r),
      Vn(r, (i, l, u) => {
        const f = 0.66 + l,
          h = e * 0.33 + i;
        if (t === 'lining') {
          const b = 0.65 + 0.35 * ct(0, -0.16, l),
            x = e > 0 ? v0.ivory : Et(v0.tide, v0.tideL, 0.4);
          return [x[0] * b, x[1] * b, x[2] * b];
        }
        if (t === 'hem') return e > 0 ? v0.lake : Et(v0.tide, v0.foam, 0.25);
        const d = e > 0 ? Et(v0.peach, v0.ivory, 0.25 + 0.3 * ct(-0.02, 0.04, l)) : v0.peach,
          p = 1.03 - 0.1 * ct(-0.02, -0.2, l),
          M = e > 0 ? d : P1(d, h, f - 0.6, u, 1);
        return [M[0] * p, M[1] * p, M[2] * p];
      })
    );
  });
}
function rb() {
  return O0('sash', () => {
    const t = g0(22, 12),
      e = M3(0.1, Ia) / Math.cos(gt / t) + 0.004,
      n = na(
        [
          [e - 0.004, -0.06],
          [e + 0.008, -0.048],
          [e + 0.013, -0.015],
          [e + 0.013, 0.015],
          [e + 0.008, 0.048],
          [e - 0.004, 0.06],
        ],
        g0(28, 12),
        0,
        re,
        !0,
      );
    return Vn(n, (s, o, a) => P1(v0.lake, s, 0.5 + o, a * as, 1));
  });
}
const Zc = 0.74,
  cb = 1.6,
  K1 = -0.45,
  Ot = 1.38,
  Uc = (t) => (-(t - 0.5) * cb) / Zc,
  kn = (t, e = Zc) => {
    const n = Uc(t);
    return x0(e * Math.sin(n), 0, e * Math.cos(n));
  },
  eo = (t) => {
    const e = Uc(t);
    return x0(-Math.cos(e), 0, Math.sin(e));
  },
  Gn = (t) => {
    const e = Uc(t);
    return x0(Math.sin(e) * Math.sin(K1), Math.cos(K1), Math.cos(e) * Math.sin(K1));
  },
  ir = (t) => eo(t).cross(Gn(t)).normalize(),
  $3 = (t) =>
    t < 0.62
      ? Math.pow(Math.sin(((gt / 2) * Math.max(0, t)) / 0.62), 1.25)
      : Math.sqrt(Math.max(0, 1 - ((t - 0.62) / 0.41) ** 2)),
  Cc = (t) => (0.042 + 0.19 * $3(t)) * Ot,
  ul = (t) => (0.032 + 0.13 * $3(t)) * Ot;
function hl(t, e) {
  let n =
    t < 0.22
      ? Et(v0.koiW, v0.veil, t / 0.22)
      : t < 0.88
        ? Et(v0.veil, v0.veilB, Math.pow((t - 0.22) / 0.66, 0.8))
        : Et(v0.veilB, v0.gold, ct(0.88, 0.96, t));
  return (e && (n = Et(n, v0.veilB, 0.25 * e * ct(0.15, 0.5, t) * (t < 0.9 ? 1 : 0))), n);
}
function ib() {
  return O0('koiBody', () => {
    const t = g0(28, 11),
      e = [];
    for (let n = 0; n <= 8; n++) e.push(kn(n / 8));
    return ao(e, ul, Cc, t, g0(14, 7), {
      up: Gn,
      tip: 0.05 * Ot,
      root: 0.01,
      col: (n, s) => {
        const o = Math.sin(s),
          a = Math.cos(s);
        let r = Et(v0.koiW, [1, 0.86, 0.76], ct(-0.3, -0.9, o) * 0.5);
        const c = (f, h) =>
            ct(f - 0.02, f + 0.02, n + 0.035 * Math.sin(s * 2 + 1)) *
            ct(h + 0.02, h - 0.02, n + 0.03 * Math.sin(s * 2 + 2)),
          i = Math.max(
            c(0.14, 0.38) * ct(-0.45, -0.15, o + 0.18 * Math.sin(n * 14 + a * 2)),
            c(0.46, 0.72) * ct(-0.55, -0.25, o + 0.2 * Math.sin(n * 12 + a * 2 + 1)),
          ),
          l = Math.hypot((n - 0.9) * 8, (o - 1) * 1.15),
          u = Math.max(i, ct(0.5, 0.38, l));
        return (
          (r = Et(r, Et(v0.koiR, v0.koiRD, 0.3 * ct(0.4, 1, o)), u)),
          (r = Et(r, [0.86, 0.6, 0.56], b3(n, 0.8 + 0.012 * Math.cos(s), 0.008) * 0.8)),
          r
        );
      },
    });
  });
}
function lb() {
  return O0('koiMouth', () => {
    const e = kn(1)
        .addScaledVector(eo(1), 0.045 * Ot)
        .addScaledVector(Gn(1), -0.015),
      n = eo(1),
      s = new Kt().setFromUnitVectors(x0(0, 1, 0), n),
      o = na(
        [
          [0.03, -0.012],
          [0.045, 0],
          [0.04, 0.018],
          [0.026, 0.022],
          [0.022, 0.008],
        ],
        g0(12, 7),
        0,
        re,
        !0,
      );
    return (
      o.scale(Ot, Ot, Ot * 1.2),
      o.applyQuaternion(s),
      o.translate(e.x, e.y, e.z),
      Vn(o, () => [1, 0.8, 0.74])
    );
  });
}
function ub() {
  return O0('koiThroat', () => {
    const e = kn(1)
        .addScaledVector(eo(1), 0.06 * Ot)
        .addScaledVector(Gn(1), -0.015),
      n = _1(1, g0(8, 6), g0(6, 4));
    return (n.scale(0.026 * Ot, 0.026 * Ot, 0.026 * Ot), n.translate(e.x, e.y, e.z), n);
  });
}
function hb() {
  return O0('koiBarbels', () => {
    const t = [];
    for (const e of [-1, 1]) {
      const s = ir(0.99),
        o = Gn(0.99),
        a = eo(0.99),
        r = kn(0.99)
          .addScaledVector(s, e * 0.05 * Ot)
          .addScaledVector(o, -0.04 * Ot)
          .addScaledVector(a, 0.03),
        c = [
          r,
          r
            .clone()
            .addScaledVector(s, e * 0.05)
            .addScaledVector(o, -0.04)
            .addScaledVector(a, -0.02),
          r
            .clone()
            .addScaledVector(s, e * 0.08)
            .addScaledVector(o, -0.1)
            .addScaledVector(a, -0.08),
          r
            .clone()
            .addScaledVector(s, e * 0.09)
            .addScaledVector(o, -0.13)
            .addScaledVector(a, -0.16),
        ];
      t.push(
        ao(
          c,
          (i) => 0.011 * (1 - 0.7 * i) + 0.002,
          (i) => 0.011 * (1 - 0.7 * i) + 0.002,
          g0(6, 3),
          4,
          { up: o, tip: 0.006, col: () => [1, 0.82, 0.74] },
        ),
      );
    }
    return un(t);
  });
}
const fb = 1;
function db() {
  return O0('koiTail', () => {
    const t = kn(0),
      e = Uc(0);
    return Fc(
      (n, s, o) => {
        const a = n * 2 - 1,
          r =
            1 -
            0.48 * Math.exp(-((a / 0.33) ** 2)) -
            0.12 * Math.abs(a) ** 3 +
            0.045 * Math.sin(Math.abs(a) * 10),
          c = s * r,
          i = e + (c * fb) / Zc,
          l = Zc + 0.03 * Math.sin(c * 5 + a),
          u = x0(Math.sin(i) * Math.sin(K1), Math.cos(K1), Math.cos(i) * Math.sin(K1)),
          f = x0(Math.cos(i), 0, -Math.sin(i)),
          h = f.clone().cross(u),
          d = (0.045 + 0.36 * Math.pow(Math.sin((gt / 2) * Math.min(1, c * 1.1)), 0.8)) * Ot;
        return (
          o
            .set(l * Math.sin(i), 0, l * Math.cos(i))
            .addScaledVector(u, a * d)
            .addScaledVector(h, 0.07 * Math.sin(c * 6 + a * 4) * c),
          o.sub(t)
        );
      },
      g0(8, 5),
      g0(10, 5),
      {
        col: (n, s) => {
          const o = n * 2 - 1;
          return hl(Math.max(s, ct(0.75, 1, Math.abs(o)) * 0.95), Math.pow(Math.max(0, Math.sin(o * 11)), 8));
        },
      },
    );
  });
}
function pb(t) {
  return O0('koiPec' + t, () => {
    const n = eo(0.76),
      s = Gn(0.76),
      o = ir(0.76).multiplyScalar(t),
      a = n.clone().multiplyScalar(-1).addScaledVector(o, 1).addScaledVector(s, -0.3).normalize(),
      r = s.clone().addScaledVector(a, -s.dot(a)).normalize(),
      c = a.clone().cross(r).normalize(),
      i = 0.62 * Ot;
    return Fc(
      (l, u, f) => {
        const h = (0.04 + 0.26 * Math.pow(Math.sin(gt * Math.min(1, u * 0.62)), 0.9)) * Ot,
          d = u * (1 - 0.3 * (l * 2 - 1) ** 2 + 0.04 * Math.sin(l * 12));
        return f
          .set(0, 0, 0)
          .addScaledVector(a, d * i)
          .addScaledVector(r, (l - 0.5) * h)
          .addScaledVector(c, 0.035 * Math.sin(d * 7 + l * 3) * d);
      },
      g0(5, 3),
      g0(8, 4),
      {
        col: (l, u) =>
          hl(
            Math.max(u, ct(0.8, 1, Math.abs(l * 2 - 1)) * 0.9 * u),
            Math.pow(Math.max(0, Math.sin(l * 16)), 8),
          ),
      },
    );
  });
}
function Mb(t) {
  return kn(0.76)
    .addScaledVector(ir(0.76), t * ul(0.76) * 0.75)
    .addScaledVector(Gn(0.76), -Cc(0.76) * 0.45);
}
function mb() {
  return O0('koiDorsal', () =>
    Fc(
      (t, e, n) => {
        const s = 0.3 + t * 0.42,
          o = Gn(s),
          a = eo(s),
          r = (0.035 + 0.13 * Math.pow(Math.sin(gt * Math.min(1, (1 - t) * 0.75 + 0.12)), 0.7)) * Ot;
        return n
          .copy(kn(s))
          .addScaledVector(o, Cc(s) * 0.9 + e * r)
          .addScaledVector(a, -e * 0.07 * Ot);
      },
      g0(8, 4),
      g0(3, 2),
      { col: (t, e) => hl(e * 0.98, Math.pow(Math.max(0, Math.sin(t * 30)), 8)) },
    ),
  );
}
const $o = 0.22,
  Fs = (t, e = $o) => x0(0, e * Math.sin(t), $o - e * Math.cos(t));
function bb() {
  return O0('rbCore', () => {
    const t = [];
    for (let e = 0; e <= 24; e++) t.push(Fs(0.55 + (e / 24) * (re - 1.1)));
    return ao(
      t,
      () => 0.017,
      () => 0.02,
      g0(24, 12),
      g0(6, 4),
      { centre: x0(0, 0, $o) },
    );
  });
}
function wb() {
  return O0('rbBlade', () => {
    const e = re - 0.8,
      n = [];
    for (let o = 0; o <= 30; o++) n.push(Fs(0.8 + (o / 30) * (e - 0.8), $o + 0.034));
    const s = 7;
    return ao(
      n,
      (o) => 0.007,
      (o) => {
        const a = (o * s) % 1;
        return 0.026 + 0.026 * Math.pow(1 - a, 2.2) * ct(0, 0.06, a) * ct(0, 0.03, o) * ct(1, 0.97, o);
      },
      g0(70, 28),
      g0(4, 3),
      {
        centre: x0(0, 0, $o),
        sq: 0.7,
        col: (o, a) => Et(v0.silver, [1, 1, 1], 0.4 * ct(0.5, 1, Math.sin(a))),
      },
    );
  });
}
function gb() {
  return O0('rbGrip', () => {
    const t = [];
    for (let n = 0; n <= 8; n++) t.push(Fs(-0.62 + (n / 8) * 1.24));
    return ao(
      t,
      () => 0.027,
      () => 0.027,
      g0(14, 6),
      g0(7, 5),
      {
        centre: x0(0, 0, $o),
        col: (n, s) => {
          const o = 0.75 + 0.25 * Math.sin(n * 60 + s);
          return [v0.lake[0] * o, v0.lake[1] * o, v0.lake[2] * o];
        },
      },
    );
  });
}
function xb() {
  return O0('rbGold', () => {
    const t = [];
    for (const s of [-0.62, 0.62]) {
      const o = na(
          [
            [0.026, -0.018],
            [0.036, -0.01],
            [0.036, 0.01],
            [0.026, 0.018],
          ],
          g0(10, 5),
          0,
          re,
          !0,
        ),
        a = x0(0, Math.cos(s), Math.sin(s));
      o.applyQuaternion(new Kt().setFromUnitVectors(x0(0, 1, 0), a));
      const r = Fs(s);
      (o.translate(r.x, r.y, r.z), t.push(o));
    }
    const e = na(
      [
        [0, -0.02],
        [0.03, -0.018],
        [0.04, 0],
        [0.034, 0.012],
      ],
      g0(10, 5),
      0,
      re,
      !0,
    );
    e.rotateX(-gt / 2);
    const n = Fs(gt, $o + 0.02);
    return (e.translate(n.x, n.y, n.z - 0.005), t.push(e), un(t));
  });
}
const Sb = on({
    SRX: -0.42,
    SRZ: 0.42,
    ERX: -0.75,
    WR: 0.1,
    SLX: -0.42,
    SLZ: 0.42,
    ELX: -0.75,
    WL: 0.1,
    HX: 0.04,
    HZ: 0.14,
    TY: 0.06,
    HY: -0.06,
    BX: -0.02,
  }),
  Lb = on({
    SRX: -2.6,
    SRZ: 0.95,
    ERX: -0.9,
    SLX: -2.6,
    SLZ: 0.95,
    ELX: -0.9,
    TY: 0.15,
    HX: -0.15,
    BX: -0.15,
    BY: 0.03,
  }),
  $b = on({
    SRX: -0.75,
    SRZ: 1.35,
    ERX: -0.1,
    WR: 0.3,
    SLX: -0.75,
    SLZ: 1.35,
    ELX: -0.1,
    WL: 0.3,
    TY: -0.1,
    BX: 0.3,
    BF: 0.12,
    BY: -0.06,
    HX: 0.1,
  }),
  Rb = on({ SRX: -1.4, SRZ: -0.35, ERX: -1.2, SLX: -0.6, SLZ: 1.2, ELX: -0.4, TY: 0.7, HY: -0.3, BX: 0.05 }),
  Xb = on({ SRX: -1.4, SRZ: 1.45, ERX: -0.1, SLX: -1.3, SLZ: -0.2, ELX: -1.1, TY: -0.7, HY: 0.35, BX: 0.15 }),
  kb = {
    atk: [Lb, $b],
    atk2: [Rb, Xb],
    cast: on({
      SRX: -1.5,
      SRZ: 0.45,
      ERX: -0.2,
      SLX: -1.5,
      SLZ: 0.45,
      ELX: -0.2,
      BX: 0.15,
      HX: -0.1,
      HZ: 0.15,
    }),
    castUp: [
      on({
        SRX: -2.95,
        SRZ: 0.3,
        ERX: -0.35,
        SLX: -2.95,
        SLZ: 0.3,
        ELX: -0.35,
        HX: -0.3,
        BX: -0.15,
        BY: 0.05,
        HZ: 0.12,
      }),
      on({
        SRX: -1.3,
        SRZ: 0.85,
        ERX: -0.1,
        SLX: -1.3,
        SLZ: 0.85,
        ELX: -0.1,
        HX: 0.1,
        BX: 0.3,
        BY: -0.1,
        TX: 0.1,
      }),
    ],
    spin: on({ SRZ: 1.6, SLZ: 1.6, SRX: -0.3, SLX: -0.3, ERX: -0.15, ELX: -0.15, BY: -0.04, TY: 0, HY: 0 }),
    dash: on({
      BX: 0.7,
      BY: -0.12,
      BF: 0.25,
      HX: -0.5,
      SRX: 0.9,
      SLX: 0.9,
      SRZ: 0.4,
      SLZ: 0.4,
      ERX: -0.2,
      ELX: -0.2,
    }),
    hit: on({
      BX: -0.2,
      BY: -0.05,
      HX: -0.3,
      TX: -0.12,
      SRZ: 0.8,
      SLZ: 0.8,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -1,
      ELX: -1,
    }),
  },
  yb = (t, e) => {
    let n = (e - t) % re;
    return (n > gt && (n -= re), n < -gt && (n += re), n);
  };
function Ab(t) {
  const e = I.LV,
    n = e === 2,
    o = fm({
      scale: 1.9,
      tw: Ia,
      top: 16777215,
      legs: { thigh: Pa, shin: Pa, foot: Pa, thick: 1.1 },
      arms: { upper: 16777215, shoulder: 16777215, forearm: 16777215, hand: Pi, thick: 1 },
      face: { none: !0, skin: Pi },
      headGeo: Im,
    }),
    { M: a, torso: r, head: c, rig: i } = o,
    l = a.t(16777215),
    u = a.t(16777215, { side: $e }),
    f = a.t(_a),
    h = a.t(Pi),
    d = a.t(Pa),
    p = r.children[0];
  (qu(p, (L, w, R) => {
    const E = 0.4 + w,
      V = Et(v0.peach, v0.ivory, ct(0.3, 0.48, w) * 0.45);
    return P1(V, L, E, R * as);
  }),
    Ss(p, 'brocade', [1.6, 1.8], 0.3));
  for (const [L, w] of [
    [o.shR, -1],
    [o.shL, 1],
  ]) {
    const R = L.children.find((E) => E.isMesh);
    R &&
      (qu(R, (E, V, z) => (w > 0 ? Et(v0.peach, v0.ivory, 0.2) : P1(v0.peach, w * 0.25 + E, 0.8 + V, z))),
      Ss(R, 'brocade', [1.6, 1.8], 0.3));
  }
  for (const L of [o.hipR, o.hipL, o.kneeR, o.kneeL])
    for (const w of L.children.slice()) w.isMesh && L.remove(w);
  r.add(
    mt(
      E0(
        O0('neck', () =>
          I.shapedRevolve(
            [
              [0.07, 0.38],
              [0.066, 0.44],
              [0.058, 0.5],
              [0.056, 0.56],
              [0, 0.6],
            ],
            g0(12, 6),
            (L, w, R) => [L, w, R * 0.9 - 0.006],
          ),
        ),
        h,
        { outline: !1 },
      ),
      0.35,
    ),
  );
  const M = [];
  {
    const L = new C();
    (Fu(L, 0.16, -0.03, -0.004, 0.2), c.add(L));
    const w = 0.085,
      R = 0.05,
      E = (V, z) => {
        const t0 = [];
        for (let j = 0; j <= 12; j++) {
          const y0 = -1 + (j / 12) * 2;
          t0.push([y0 * w * V, R * V * (1 - y0 * y0) ** 0.75 + z + 0.008 * y0]);
        }
        return t0;
      };
    (L.add(
      E0(
        O0('eyeSock', () => Oi(E(1.05, -0.004), (V) => 0.012 + 0.04 * Math.sin(gt * V) ** 0.8, 0.026)),
        vo(Ii),
        { outline: !1 },
      ),
    ),
      L.add(
        E0(
          O0('eyeGlow', () => Oi(E(0.95, -0.002), (V) => 0.006 + 0.026 * Math.sin(gt * V) ** 0.9, 0.034)),
          Ur(...Di),
          { outline: !1, cast: !1 },
        ),
      ),
      L.add(
        E0(
          O0('eyeLash', () =>
            Oi(
              [...E(1.1, 0.012).slice(3), [w * 1.35, R * 0.55], [w * 1.55, R * 0.9]],
              (V) => 0.004 + 0.014 * V,
              0.038,
            ),
          ),
          vo(Ii),
          { outline: !1 },
        ),
      ),
      M.push(L));
  }
  {
    const L = new C();
    (Fu(L, -0.16, -0.03, 0.03, -0.32),
      c.add(L),
      L.add(
        E0(
          O0('mslot', () => Qu(0.1, 0.034, 0.012, 0.6, -1)),
          vo(133130),
          { outline: !1 },
        ),
      ),
      L.add(
        E0(
          O0('mglow', () => Qu(0.078, 0.02, 0.012, 0.6, -1)),
          Ur(...Di),
          { outline: !1, cast: !1, pos: [0, 0, 0.006] },
        ),
      ),
      M.push(L));
  }
  ((o.eyes = M),
    c.add(
      E0(
        Jr('brow', [
          {
            p: [
              [0.07, 0.085],
              [0.13, 0.12],
              [0.2, 0.13],
              [0.27, 0.11],
            ],
            w: [0.018, 0.008],
          },
        ]),
        vo(Ii),
        { outline: !1 },
      ),
    ),
    c.add(
      E0(
        Jr(
          'grin',
          [
            {
              p: [
                [-0.12, -0.15],
                [-0.07, -0.19],
                [0, -0.205],
                [0.07, -0.19],
                [0.125, -0.148],
              ],
              w: [0.034, 0.03],
            },
          ],
          0.004,
        ),
        vo(Xm),
        { outline: !1 },
      ),
    ),
    c.add(
      E0(
        Jr(
          'teeth',
          [
            {
              p: [
                [-0.07, -0.183],
                [0, -0.195],
                [0.07, -0.182],
              ],
              w: [0.011, 0.011],
            },
          ],
          0.008,
        ),
        vo(15262940),
        { outline: !1 },
      ),
    ),
    c.add(
      E0(
        Jr(
          'blush',
          [
            {
              p: [
                [0.15, -0.125],
                [0.22, -0.13],
                [0.29, -0.115],
              ],
              w: [0.04, 0.03],
            },
          ],
          0.003,
        ),
        a.t(vm),
        { outline: !1 },
      ),
    ),
    c.add(mt(E0(Dm(), a.t(10924735), { outline: !1 }), 0.35)),
    c.add(Ss(bn(mt(E0(Fm(), d, { outline: ne }), 0.55), 0.9), 'engrave', [3, 3], 0.25, Y2)),
    c.add(mt(E0(Um(), f, { outline: !1 }), 1)),
    c.add(We(mt(E0(Cm(), l, { outline: Vo }), 0.5), 'hair', [4, 1.5], 0.4)));
  for (const L of [1, -1]) c.add(We(mt(E0(jm(L), l, { outline: Vo }), 0.45), 'hair', [3, 3], 0.5));
  (c.add(mt(E0(Qm(), f, { outline: ne }), 1)),
    c.add(bn(mt(E0(Jm(), l, { outline: ne }), 0.3), 0.9)),
    n &&
      c.add(
        mt(
          E0(
            e5('head', [
              [Ae(-0.75, 1, 0.035), Ae(-0.75, 1, 1).sub(Ae(-0.75, 1, 0)), 1],
              [Ae(-1.15, 0.7, 0.03), x0(-1, 0.6, 0), 0.8],
            ]),
            a.t(ju),
            { outline: !1 },
          ),
          0.3,
        ),
      ));
  const b = n ? 3 : 2,
    x = n ? [0.2, 0.2, 0.22] : [0.3, 0.3],
    S = n ? [0.2, 0.19, 0.16, 0.08] : [0.2, 0.16, 0.08],
    k = jr(c, [mc[0] - 0.02, mc[1] - 0.06, mc[2] - 0.04], b, x, (L, w) => {
      L.add(
        We(
          mt(bn(E0(qm(w, x[w], S[w], S[w + 1], w === b - 1), l, { outline: Vo }), w ? 0.75 : 1), 0.5),
          'hair',
          [3, 1.2],
          0.45,
        ),
      );
    }),
    A = [];
  for (const [L, w] of [
    [-0.03, 0],
    [0.04, 1],
  ])
    A.push(
      jr(c, [ja[0] + L, ja[1] - 0.1, ja[2] - 0.08], 2, [0.17, 0.17], (R, E) => {
        const V = Ki(`rib${w}${E}`, 0.055 - E * 0.006, 0.05 - E * 0.012, 0.18, 0.01, 0.4, 0, E ? 0.03 : 0);
        R.add(
          bn(
            mt(
              E0(
                O0(`ribP${w}${E}`, () => Vn(V.clone(), () => (w ? v0.lake : v0.peach))),
                l,
                { outline: ne },
              ),
              0.45,
            ),
            0.7,
          ),
        );
      }),
    );
  r.add(
    We(
      E0(I.ringG(0.145, 0.032, 6, g0(18, 10), 8), a.t(z2), {
        pos: [0, 0.452, 0],
        rot: [gt / 2 + 0.25, 0, 0],
        scale: [1, 0.92, 1],
      }),
      'border',
      [6, 1],
      0.7,
      _a,
    ),
  );
  const g = [
      [0.95, 0.468],
      [0.35, 0.41],
      [-0.15, 0.33],
      [-0.55, 0.24],
      [-0.85, 0.15],
    ],
    m = [
      [-0.95, 0.468],
      [-0.42, 0.405],
      [-0.14, 0.35],
    ],
    $ = (L, w) => L.map(([R, E], V) => [R, Math.min(0.468, E + w * (V ? 1 : 0))]);
  r.add(
    We(
      E0(wm('dhbLInner', Ia, [$([...g.slice(0, 2), [0, 0.355]], 0.04), $(m, 0.04)], 0.05, 0.008), a.t(w3), {
        outline: !1,
      }),
      'silk',
      [1.2, 0.15],
      0.35,
    ),
  );
  const G = bm('dhbLCollar', Ia, [g, m], 0.09, 0.016);
  let N = 0;
  {
    const L = G.attributes.uv;
    for (let w = 0; w < L.count; w++) N = Math.max(N, L.getX(w));
  }
  r.add(We(mt(E0(G, a.t(z2), { outline: !1 }), 0.4), 'border', [N / 0.06, 1], 0.75, _a));
  const Y = new C();
  ((Y.position.y = 0.05),
    i.add(Y),
    (o.skirt = Y),
    Y.add(Ss(E0(s5('body'), u, { outline: Vo }), 'brocade', [2.2, 2.4], 0.3)),
    Y.add(We(mt(E0(s5('hem'), l, { outline: Vo }), 0.45), 'border', [26, 2], 0.5, x3)),
    r.add(
      We(mt(E0(rb(), l, { pos: [0, 0.1, 0], scale: [1, 1, as], outline: Vo }), 0.45), 'twill', [10, 9], 0.45),
    ));
  const K = M3(0.1, Ia) * as + 0.02;
  (r.add(
    mt(
      E0(
        O0('plaque', () => {
          const L = new ye(0.075, 0.075, 0.018, g0(16, 8));
          return (L.rotateX(gt / 2), L);
        }),
        f,
        { outline: ne, pos: [0, 0.1, K] },
      ),
      1,
    ),
  ),
    r.add(
      mt(
        E0(
          O0('doai', () =>
            un([
              Fn(new Tt(0.036, 0.016, 0.01), [-0.027, 0.03, 0]),
              Fn(new Tt(0.036, 0.016, 0.01), [0.027, 0.03, 0]),
              Fn(new Tt(0.09, 0.016, 0.01), [0, 0, 0]),
              Fn(new Tt(0.09, 0.016, 0.01), [0, -0.03, 0]),
            ]),
          ),
          a.t(g3),
          { outline: !1, pos: [0, 0.1, K + 0.012] },
        ),
        0.5,
      ),
    ));
  const Z = [];
  for (const [L, w] of [
    [-0.05, 0],
    [0.05, 1],
  ])
    Z.push(
      jr(r, [L, 0.05, K - 0.005], 2, [0.17, 0.17], (R, E) => {
        const V = Ki(`sash${w}${E}`, 0.065 - E * 0.008, 0.058 - E * 0.012, 0.18, 0.012, 0.4, 0, E ? 0.03 : 0);
        R.add(
          We(
            bn(
              mt(
                E0(
                  O0(`sashP${w}${E}`, () =>
                    Vn(V.clone(), (z, t0) =>
                      w === 0 ? P1(v0.lake, -0.1, 0.45 - E * 0.2 + t0, 0.3) : v0.lake,
                    ),
                  ),
                  l,
                  { outline: ne },
                ),
                0.45,
              ),
              0.7,
            ),
            'twill',
            [2, 4],
            0.45,
          ),
        );
      }),
    );
  for (const [L, w] of [
    [o.elR, -1],
    [o.elL, 1],
  ])
    (L.add(Ss(E0(Wi('outer', w), l, { outline: Vo }), 'brocade', [1.6, 1.8], 0.3)),
      L.add(We(E0(Wi('lining', w), l, { outline: !1 }), 'silk', [4, 3], 0.4)),
      L.add(
        We(mt(E0(Wi('hem', w), l, { outline: n ? ne : !1 }), 0.45), 'border', [14, 1], 0.7, w > 0 ? _a : Y2),
      ));
  o.shR.add(
    Ss(
      mt(
        E0(
          O0('crust', () =>
            Sr(g0(14, 8), g0(10, 6), (L, w, R) => {
              const E = 1 + 0.12 * Math.sin(L * 9 + R * 7) * Math.sin(w * 8 + 1);
              return [L * 0.125 * E - 0.01, Math.max(-0.03, w * 0.085) * E + 0.035, R * 0.12 * E];
            }),
          ),
          d,
          { outline: ne },
        ),
        0.5,
      ),
      'leather',
      [3, 3],
      0.4,
    ),
  );
  {
    if (n) {
      const L = [];
      for (let w = 0; w < 7; w++) {
        const R = w * 2.39,
          E = 0.04 + 0.065 * ((w * 0.37) % 1),
          V = x0(Math.cos(R) * E * 6, 1, Math.sin(R) * E * 6).normalize();
        L.push([
          x0(Math.cos(R) * E - 0.01, 0.1 - E * 0.35, Math.sin(R) * E),
          V,
          0.8 + 0.4 * ((w * 0.61) % 1),
        ]);
      }
      o.shR.add(mt(E0(e5('sh', L), a.t(ju), { outline: !1 }), 0.3));
    }
    o.shR.add(
      bn(
        mt(
          E0(
            O0('shCoral', () => {
              const L = [];
              return (
                cr(x0(-0.04, 0.1, -0.03), x0(-0.4, 1, -0.3), 0.13, 0.03, L, 0, 1),
                cr(x0(-0.09, 0.07, 0.04), x0(-1, 0.6, 0.25), 0.1, 0.026, L, n ? 1 : 2, -1),
                un(L)
              );
            }),
            l,
            { outline: ne },
          ),
          0.3,
        ),
        0.9,
      ),
    );
  }
  const H = [];
  for (const [L, w, R] of n
    ? [
        [[-0.21, 0.36, -0.12], 3, 0.06],
        [[-0.26, -0.02, -0.08], 2, 0.055],
      ]
    : [])
    H.push(
      jr(r, L, w, [0.18, 0.18, 0.18], (E, V) => {
        E.add(
          bn(
            mt(
              E0(
                O0(`kelp${R}${V}${w}`, () =>
                  Vn(
                    Ki(
                      `kelpR${R}${V}`,
                      R * (1 - V * 0.15),
                      R * (1 - (V + 1) * 0.15) * (V === w - 1 ? 0.3 : 1),
                      0.19,
                      0.008,
                      0.6,
                      0.02,
                      V === w - 1 ? 0.04 : 0,
                    ).clone(),
                    (z) => {
                      const t0 = ct(0.4, 1, Math.abs(z) / (R * 0.5));
                      return Et(Gt(Em), Gt(5925418), t0 * 0.6);
                    },
                  ),
                ),
                u,
                { outline: ne },
              ),
              0.5,
            ),
            0.7,
          ),
        );
      }),
    );
  const D = [];
  for (const [L, w] of [
    [o.handR, -1],
    [o.handL, 1],
  ]) {
    const R = new C();
    (R.position.set(0, -0.04, 0.02), L.add(R));
    const E = new C();
    (E.rotation.set(0, w * Tb, 0),
      R.add(E),
      E.add(mt(E0(bb(), a.t($m), { outline: ne }), 0.9)),
      E.add(mt(E0(wb(), l, { outline: ne }), 1)),
      E.add(We(mt(E0(gb(), l, { outline: ne }), 0.4), 'twill', [2, 6], 0.4)),
      E.add(mt(E0(xb(), f, { outline: !1 }), 1)));
    const V = Fs(gt, $o + 0.02);
    (E.add(
      E0(
        O0('pearl', () => Fn(_1(1, g0(10, 6), g0(8, 5)), [0, 0, 0], null, [0.036, 0.036, 0.036])),
        Ur(...Hm),
        { outline: !1, cast: !1, pos: [V.x, V.y, V.z + 0.012] },
      ),
    ),
      D.push(R));
  }
  ((o.weaponR = D[0]), (o.weaponL = D[1]));
  const J = new At();
  {
    const L = Fs(gt, $o + 0.06);
    (J.position.copy(L), D[0].children[0].add(J));
  }
  const b0 = h1(new C());
  (b0.position.set(0, a5, -0.08), (b0.rotation.x = Fi), i.add(b0));
  const e0 = h1(new C());
  (b0.add(e0),
    e0.add(Ss(mt(E0(ib(), l, { outline: Vo }), 0.6), 'lamellar', [7, 4], 0.22)),
    e0.add(bn(mt(E0(mb(), u, { outline: ne }), 0.4), 0.6)));
  const S0 = kn(1)
      .addScaledVector(eo(1), 0.05 * Ot)
      .addScaledVector(Gn(1), -0.015),
    O = S0.clone().negate().toArray(),
    W = h1(new C());
  (W.position.copy(S0),
    e0.add(W),
    W.add(mt(E0(lb(), l, { outline: !1, pos: O }), 0.4)),
    W.add(E0(ub(), vo(2754576), { outline: !1, pos: O })),
    e0.add(bn(mt(E0(hb(), l, { outline: ne }), 0.4), 0.6)));
  for (const L of [-1, 1]) {
    const R = new C();
    (R.position.copy(
      kn(0.875)
        .addScaledVector(ir(0.875), L * ul(0.875) * 0.84)
        .addScaledVector(Gn(0.875), Cc(0.875) * 0.22),
    ),
      R.quaternion.setFromUnitVectors(
        x0(0, 0, 1),
        ir(0.875).multiplyScalar(L).addScaledVector(eo(0.875), 0.35).normalize(),
      ),
      e0.add(R),
      R.add(
        E0(
          O0('koiEyeR', () => Fn(_1(1, g0(10, 6), g0(6, 5)), [0, 0, 0], null, [0.082, 0.078, 0.03])),
          vo(656904),
          { outline: !1 },
        ),
      ),
      R.add(
        E0(
          O0('koiEye', () => Fn(_1(1, g0(10, 6), g0(6, 5)), [0, 0, 0.014], null, [0.058, 0.055, 0.022])),
          Ur(...Di),
          { outline: !1, cast: !1 },
        ),
      ));
  }
  const B = h1(new C());
  (B.position.copy(kn(0)), e0.add(B), B.add(bn(mt(E0(db(), u, { outline: ne }), 0.4), 0.6)));
  const T = Gn(0),
    v = eo(0.76),
    U = [];
  for (const L of [-1, 1]) {
    const w = h1(new C());
    (w.position.copy(Mb(L)), e0.add(w), U.push(w), w.add(bn(mt(E0(pb(L), u, { outline: ne }), 0.4), 0.6)));
  }
  const y = new At();
  (y.position.set(0, 0.26, 0.26), r.add(y));
  const X = new At();
  return (
    X.position.copy(kn(1)),
    e0.add(X),
    Object.assign(o.anchors, { weaponTip: J, chest: y, koi: X }),
    (o.joints = [b0, e0, B, W, ...U]),
    o.sec.push((L) => {
      const w = L.time + L.seed,
        R = L.time,
        E = Pm(L),
        V = L.act ? L.actT / L.actDur : 0,
        z = o.spinG,
        t0 = L.act === 'attack' ? 1 : 0,
        j = L.act === 'attack2' ? 1 : 0,
        y0 = _i(L, 'castUp', 0.12, 0.88),
        D0 = _i(L, 'spin', 0.08, 0.92),
        kt = _i(L, 'cast', 0.1, 0.9);
      let h0 = Eb - R * R3;
      const d0 = t0 || j ? jn(0.2, 0.5, V) : 0;
      h0 -= d0 * 0.45 + D0 * jn(0, 1, V) * re * 0.5;
      const N0 = y0 * (1 - (L.act === 'castUp' ? jn(0.75, 0.9, V) : 0));
      ((h0 = h0 + yb(h0, gt) * N0), (e0.rotation.y = h0));
      const St = d0 * (1 - jn(0.7, 1, V));
      ((b0.rotation.x = Fi + (1.45 - Fi) * N0 - 0.6 * St + 0.04 * Math.sin(R * 0.9)),
        (b0.position.y = a5 + 0.05 * Math.sin(w * 1.3) + 0.3 * N0 + 0.15 * St - 0.12 * E),
        (b0.position.z = -0.08 - 0.2 * E));
      const z0 = 1 + 0.3 * d0 * (1 - jn(0.7, 1, V)) + 0.06 * kt;
      (e0.scale.setScalar(z0),
        W.scale.setScalar(1 + 0.7 * d0 * (1 - jn(0.75, 1, V)) + 0.6 * N0 + 0.08 * Math.sin(w * 3.1)),
        B.quaternion.setFromAxisAngle(T, Math.sin(w * 2.6) * 0.22 + 0.3 * d0 * Math.sin(w * 9)));
      for (let ot = 0; ot < 2; ot++) {
        const Ve = ot ? 1 : -1;
        U[ot].quaternion.setFromAxisAngle(
          v,
          Ve * (Math.sin(w * 2.1 + ot * 1.3) * 0.22 + 0.35 * N0 + 0.25 * d0),
        );
      }
      qr(
        k,
        z,
        0.85,
        0.12 + E * 0.8 + D0 * 0.2,
        -0.1 + Math.sin(w * 1.1) * 0.08 + D0 * 0.3,
        0.08,
        L,
        0,
        1 + E,
      );
      for (let ot = 0; ot < 2; ot++)
        qr(
          A[ot],
          z,
          0.8,
          0.15 + E * 0.9 + Math.sin(w * 7 + ot) * 0.05 * E,
          0.12 + ot * 0.1 + D0 * 0.5,
          0.1,
          L,
          ot * 1.7,
          1.2 + E,
        );
      for (let ot = 0; ot < 2; ot++)
        qr(
          Z[ot],
          z,
          0.8,
          0.12 + E * 0.9 + Math.sin(w * 9 + ot) * 0.06 * E,
          (ot ? 0.1 : -0.1) + D0 * (ot ? 0.5 : -0.5),
          0.1,
          L,
          ot * 1.3,
          1 + E,
        );
      for (let ot = 0; ot < H.length; ot++)
        qr(
          H[ot],
          z,
          0.85,
          0.15 + E * 0.9 + Math.sin(w * 1.3 + ot) * 0.1,
          -0.12 + Math.sin(w * 1.1 + ot * 2) * 0.12 - D0 * 0.4,
          0.12,
          L,
          ot * 2.1,
          1.3 + E,
        );
    }),
    dm(o, {
      styleObj: kb,
      radius: 1.05,
      holdR: !0,
      holdL: !0,
      runHz: 1.5,
      stride: 0.5,
      lean: 0.8,
      bob: 1.1,
      kMul: 1.1,
      deadLift: 0.35,
      rest: Sb,
      opts: t,
      key: 'dhB_lake' + I.LV,
      deadAxis: 'z',
      deadRot: 1.25,
      runPose: on({ SRX: 0.6, SLX: 0.6, SRZ: 0.5, SLZ: 0.5, ERX: -0.5, ELX: -0.5, BX: 0.3, HX: -0.2 }),
    })
  );
}
const Tb = gt / 2,
  a5 = 1.08,
  Fi = 0.95,
  R3 = re / 15,
  Eb = gt / 2 + 0.68 + R3 * 1;
function vb(t = {}) {
  return (I.begin(t), Ab(t));
}
const {
    buildBiped: Vb,
    finish: Gb,
    geo: Zb,
    xf: ce,
    part: k0,
    sph: cs,
    sphPart: r5,
    revolve: Us,
    K: Sn,
    basic: Ls,
    basicHDR: c5,
    J: f1,
    outlineThin: Fe,
    outlineMed: Kn,
    onSurf: X3,
    hangDown: Bb,
    torsoBandGeo: zb,
    torsoStripGeo: Yb,
    ringG: pg,
    TORSO_SZ: _s,
    HEAD_R: fl,
    HIT: Hb,
    gl: wt,
    pt: Xa,
    ptRaw: oe,
    olk: Qr,
    ss: C0,
    lockTube: dl,
    tintBy: sn,
    tintRatio: no,
    seamNormals: H2,
    shapedSphere: N2,
    shapedRevolve: k3,
    HAIR_UV: y3,
    headPt: A3,
    blendTo: i5,
    upperArmGeo: Mg,
    forearmGeo: mg,
    rodBetween: T3,
    coneAt: bg,
    gem: l5,
  } = I,
  et = Math.PI,
  Qt = et * 2,
  P0 = (t, e) => Zb('dhbH|' + t, e),
  M0 = (t, e) => (I.LV === 2 ? t : e),
  _2 = 0.92,
  P2 = 0.96,
  O1 = fl,
  is = fl * _2,
  W1 = fl * P2,
  l0 = (t, e, n) => new _(t, e, n),
  uo = 2310538,
  d1 = 15919830,
  ka = 16054008,
  Da = 14988101,
  tc = 10779174,
  u5 = 1518172,
  E3 = 992560,
  h5 = 13955304,
  Ui = 11452358,
  Nb = 8886435,
  _b = 15133422,
  Pb = 1184793,
  v3 = 14835775,
  Ib = 16761498,
  f5 = 15459538,
  Db = 12365971,
  yn = 2246287,
  V3 = 15789794,
  G3 = 13821174,
  d5 = 2757152,
  Kb = 15133936,
  Ob = 1845842,
  Ci = 1977420,
  Wb = 1448484,
  Fb = 2756114,
  Ub = 15330800,
  Cb = [0.45, 1.95, 1.3],
  jb = [1.95, 1.75, 1.15];
function Z3(t) {
  let e = t >>> 0;
  return () => {
    e = (e + 1831565813) >>> 0;
    let n = e;
    return (
      (n = Math.imul(n ^ (n >>> 15), n | 1)),
      (n ^= n + Math.imul(n ^ (n >>> 7), n | 61)),
      ((n ^ (n >>> 14)) >>> 0) / 4294967296
    );
  };
}
const qe = (t, e, n) => {
    const s = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return s * s * (3 - 2 * s);
  },
  F1 = (t, e, n) => (t < e ? e : t > n ? n : t),
  vt = (t, e, n) => t + (e - t) * n,
  pl = (t, e, n) => Math.exp(-(((t - e) / n) ** 2)),
  p5 = (t, e, n = 0.12, s = 0.85) =>
    t.act === e ? qe(0, n, t.actT / t.actDur) * (1 - qe(s, 1, t.actT / t.actDur)) : 0;
function qb(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, qe(0, 0.15, n) * (1 - qe(0.8, 1, n)));
  }
  return e;
}
function M5(t, e, n, s, o) {
  const a = [];
  let r = t;
  for (let c = 0; c < n; c++) {
    const i = f1(new C());
    (c === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -s[c - 1]),
      r.add(i),
      o(i, c),
      a.push(i),
      (r = i));
  }
  return a;
}
function m5(t, e, n, s, o, a, r, c = 0, i = 1) {
  const l = r.time + r.seed;
  Bb(t[0], e, n, s, o);
  for (let u = 1; u < t.length; u++)
    t[u].rotation.set(
      a * u * 0.5 + Math.sin(l * 2.3 - u * 0.9 + c) * 0.12 * i,
      0,
      Math.sin(l * 1.7 - u * 0.8 + c) * 0.1 * i,
    );
}
const rt = (t) => (t.attributes.uv && t.deleteAttribute('uv'), t);
function B3(t) {
  t.computeVertexNormals();
  const e = t.attributes.position,
    n = t.attributes.normal,
    s = new Map();
  for (let o = 0; o < e.count; o++) {
    const a =
      Math.round(e.getX(o) * 2e4) + ',' + Math.round(e.getY(o) * 2e4) + ',' + Math.round(e.getZ(o) * 2e4);
    let r = s.get(a);
    (r || ((r = [0, 0, 0, []]), s.set(a, r)),
      (r[0] += n.getX(o)),
      (r[1] += n.getY(o)),
      (r[2] += n.getZ(o)),
      r[3].push(o));
  }
  for (const o of s.values()) {
    if (o[3].length < 2) continue;
    const a = Math.hypot(o[0], o[1], o[2]) || 1;
    for (const r of o[3]) n.setXYZ(r, o[0] / a, o[1] / a, o[2] / a);
  }
  return t;
}
function ue(t) {
  let e = 0,
    n = 0;
  const s = { uv: !1, vcol: !1, olN: !1 };
  for (const d of t) {
    ((e += d.attributes.position.count), (n += d.index ? d.index.count : d.attributes.position.count));
    for (const p in s) s[p] = s[p] || !!d.attributes[p];
  }
  const o = new Float32Array(e * 3),
    a = new Float32Array(e * 3),
    r = s.uv ? new Float32Array(e * 2) : null,
    c = s.vcol ? new Float32Array(e * 3).fill(1) : null,
    i = s.olN ? new Float32Array(e * 3) : null,
    l = e > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let u = 0,
    f = 0;
  for (const d of t) {
    d.attributes.normal || d.computeVertexNormals();
    const p = d.attributes.position,
      M = d.attributes.normal,
      b = d.attributes.uv,
      x = d.attributes.vcol,
      S = d.attributes.olN,
      k = p.count;
    for (let A = 0; A < k; A++) {
      const g = u + A;
      ((o[g * 3] = p.getX(A)),
        (o[g * 3 + 1] = p.getY(A)),
        (o[g * 3 + 2] = p.getZ(A)),
        (a[g * 3] = M.getX(A)),
        (a[g * 3 + 1] = M.getY(A)),
        (a[g * 3 + 2] = M.getZ(A)),
        r && b && ((r[g * 2] = b.getX(A)), (r[g * 2 + 1] = b.getY(A))),
        c && x && ((c[g * 3] = x.getX(A)), (c[g * 3 + 1] = x.getY(A)), (c[g * 3 + 2] = x.getZ(A))));
      const m = S || M;
      i && ((i[g * 3] = m.getX(A)), (i[g * 3 + 1] = m.getY(A)), (i[g * 3 + 2] = m.getZ(A)));
    }
    if (d.index) {
      const A = d.index.array;
      for (let g = 0; g < A.length; g++) l[f + g] = A[g] + u;
      f += A.length;
    } else {
      for (let A = 0; A < k; A++) l[f + A] = u + A;
      f += k;
    }
    u += k;
  }
  const h = new A0();
  return (
    h.setAttribute('position', new Q(o, 3)),
    h.setAttribute('normal', new Q(a, 3)),
    r && h.setAttribute('uv', new Q(r, 2)),
    c && h.setAttribute('vcol', new Q(c, 3)),
    i && h.setAttribute('olN', new Q(i, 3)),
    h.setIndex(new Q(l, 1)),
    h
  );
}
function Zn(t, e, n, s, o, a = {}) {
  const c = (t instanceof Dc ? t : new le(t, !1, 'centripetal')).getSpacedPoints(s),
    i = [],
    l = [],
    u = [],
    f = [],
    h = new _(),
    d = new _(),
    p = new _(),
    M = a.centre || new _(),
    b = o + 1,
    x = a.uvU ?? 1;
  let S = 0;
  for (let g = 0; g <= s; g++) {
    const m = g / s;
    (g && (S += c[g].distanceTo(c[g - 1])),
      h.subVectors(c[Math.min(s, g + 1)], c[Math.max(0, g - 1)]).normalize(),
      a.up ? d.copy(typeof a.up == 'function' ? a.up(m) : a.up) : d.subVectors(c[g], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(1, 0, 0).addScaledVector(h, -h.x),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const $ = e(m),
      G = n(m);
    for (let N = 0; N <= o; N++) {
      const Y = (N / o) * Qt - et / 2,
        K = Math.cos(Y) * $,
        Z = Math.sin(Y) * G;
      if (
        (i.push(c[g].x + p.x * K + d.x * Z, c[g].y + p.y * K + d.y * Z, c[g].z + p.z * K + d.z * Z),
        l.push((N / o) * x, S),
        a.col && u.push(...a.col(m, Y)),
        g < s && N < o)
      ) {
        const H = g * b + N,
          D = H + b;
        f.push(H, D, H + 1, H + 1, D, D + 1);
      }
    }
  }
  const k = (g, m, $) => {
    m < 0 ? h.subVectors(c[1], c[0]).normalize() : h.subVectors(c[s], c[s - 1]).normalize();
    const G = i.length / 3;
    (i.push(c[g].x + h.x * m * $, c[g].y + h.y * m * $, c[g].z + h.z * m * $),
      l.push(0.5 * x, g ? S : 0),
      a.col && u.push(...a.col(g ? 1 : 0, 0)));
    for (let N = 0; N < o; N++) {
      const Y = g * b + N;
      m < 0 ? f.push(G, Y, Y + 1) : f.push(G, Y + 1, Y);
    }
  };
  (k(0, -1, a.root ?? 0.002), k(s, 1, a.tip ?? 0));
  const A = new A0();
  return (
    A.setAttribute('position', new F(i, 3)),
    A.setAttribute('uv', new F(l, 2)),
    a.col && A.setAttribute('vcol', new F(u, 3)),
    A.setIndex(f),
    B3(A)
  );
}
function lr(t, e, n = 0) {
  const s = new dr(t.map(([a, r]) => new pr(a, r))),
    o = new Mr(s, {
      depth: e,
      bevelEnabled: n > 0,
      bevelThickness: n,
      bevelSize: n,
      bevelSegments: 1,
      curveSegments: 3,
    });
  return (o.translate(0, 0, -e / 2), o.computeVertexNormals(), o);
}
function z3(t) {
  const e = t.y / is,
    n = t.z / W1,
    s = C0(-0.18, -1, e),
    o = C0(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.1 + 0.08 * o) * s), n > 0)) {
    const a = C0(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.19);
    ((t.z += 0.02 * a), (t.y -= 0.012 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * s * C0(0.2, -0.7, n)), t);
}
const ya = new _(),
  ec = new _();
function Y3(t, e, n) {
  const s = O1 * Math.cos(e) * Math.sin(t),
    o = is * Math.sin(e),
    a = W1 * Math.cos(e) * Math.cos(t);
  return (
    ya.set(s, o, a),
    z3(ya),
    ec.set(s / (O1 * O1), o / (is * is), a / (W1 * W1)).normalize(),
    new _(ya.x + ec.x * n, ya.y + ec.y * n, ya.z + ec.z * n)
  );
}
function Jb(t, e, n, s, o, a = 0.12, r = 0) {
  const c = t.map((i) => (i.isVector3 ? i : Y3(i[0], i[1], i[2])));
  return dl(
    c,
    (i) => e * (1 - (1 - a) * Math.pow(i, 1.3)) * (0.75 + 0.25 * Math.min(1, i * 5)),
    (i) => n * (1 - 0.7 * i),
    s,
    o,
    void 0,
    r,
  );
}
function H3(t, e, n, s = 0, o = 0) {
  const a = new At();
  return (X3(a, e, n, s, o), a.updateMatrix(), t.clone().applyMatrix4(a.matrix));
}
function ji(t, e, n = 0.008) {
  return P0('hs|' + t, () => {
    const s = [];
    for (const o of e) {
      const a = o.p,
        r = a.length - 1;
      for (let c = 0; c < r; c++) {
        const [i, l] = a[c],
          [u, f] = a[c + 1],
          h = o.w[0] + (o.w[1] - o.w[0]) * ((c + 0.5) / r);
        s.push(
          rt(
            H3(
              new ra(Math.hypot(u - i, f - l) + h * 0.55, h),
              (i + u) / 2,
              (l + f) / 2,
              n,
              Math.atan2(f - l, u - i),
            ),
          ),
        );
      }
    }
    return ue(s);
  });
}
function Qb(t, e, n) {
  return P0('tassel|' + t, () => {
    const s = [
      ce(new ye(0.007 * e, 0.007 * e, n, 5), [0, -n / 2, 0]),
      ce(new ye(0.016 * e, 0.016 * e, 0.022 * e, 8), [0, -n - 0.04 * e, 0]),
      ce(new _5(0.042 * e, 0.15 * e, M0(10, 6), 1, !0), [0, -n - 0.04 * e - 0.08 * e, 0], [et, 0, 0]),
    ];
    if (I.LV === 2)
      for (let o = 0; o < 4; o++) {
        const a = (o / 4) * Qt + 0.3;
        s.push(
          T3(
            [Math.sin(a) * 0.01 * e, -n - 0.06 * e, Math.cos(a) * 0.01 * e],
            [Math.sin(a) * 0.047 * e, -n - 0.2 * e, Math.cos(a) * 0.047 * e],
            0.007 * e,
            4,
            0.004 * e,
          ),
        );
      }
    return ue(s.map(rt));
  });
}
function t7(t, e, n, s, o, a, r) {
  return P0('strip|' + t, () => {
    const c = new Tt(1, 1, 1, 2, M0(3, 1), 1),
      i = c.attributes.position;
    for (let l = 0; l < i.count; l++) {
      const u = i.getX(l),
        f = i.getY(l),
        h = i.getZ(l),
        d = 0.5 - f,
        p = e + (n - e) * d;
      let M = -d * s;
      (d > 0.999 && r && (M += r * (1 - 2 * Math.abs(u))),
        i.setXYZ(l, u * p, M, h * o + a * p * (u * u * 4 - 0.33) * 0.25));
    }
    return (c.computeVertexNormals(), c);
  });
}
function I2(t) {
  const e = (Math.sin(t) + 1) / 2,
    n = 1 - Math.abs(Math.sin(t * 3.5 + 0.7));
  return -0.42 + 0.58 * Math.pow(e, 1.5) + 0.2 * pl(t, 1.55, 0.45) + 0.08 * Math.pow(n, 2.4) - 0.02;
}
const e7 = [-3, -2, -1, 0, 1, 2, 3].map((t) => (t * et - 0.7) / 3.5);
function Co(t, e = {}) {
  const n = no(E3, t),
    s = e.lift ?? 0,
    o = e.amt ?? 1;
  return (a, r, c) => {
    const i = Math.atan2(a, c / _s),
      l = I2(i) + s,
      u = r + (e.dy ?? 0),
      f = C0(l + 0.012, l - 0.06, u) * o,
      h = 1 - 0.22 * C0(l - 0.06, l - 0.4, u);
    return [0, 1, 2].map((d) => vt(1, n[d] * h, f));
  };
}
let Bc = 1.32;
const Ka = [
  [0.25, -0.03],
  [0.24, 0.03],
  [0.252, 0.1],
  [0.272, 0.17],
  [0.272, 0.22],
  [0.258, 0.33],
  [0.22, 0.41],
  [0.15, 0.47],
  [0.06, 0.5],
];
function n7(t) {
  return P0('torso|' + t, () => {
    const e = [[0.001, -0.03], ...Ka, [0.001, 0.505]],
      n = [e[0], e[1]],
      s = I.LV === 2 ? 3 : 1;
    for (let a = 2; a < e.length; a++) {
      const [r, c] = e[a - 1],
        [i, l] = e[a],
        u = l - c > 0.05 ? s : 1;
      for (let f = 1; f <= u; f++) n.push([vt(r, i, f / u), vt(c, l, f / u)]);
    }
    const o = k3(
      n.map(([a, r]) => [a * t, r]),
      M0(22, 12),
      (a, r, c) => {
        const i = Math.hypot(a, c) || 1,
          l = (a / i) ** 2,
          u = C0(0.2, 0.33, r) * C0(0.47, 0.38, r);
        return [a * (1 + 0.22 * l * u), r + 0.02 * l * u, c];
      },
      !0,
    );
    return (o.scale(1, 1, _s), sn(o, Co(uo)));
  });
}
const ls = { rT: 0.26, rB: 0.47, len: 0.6, band: 0.9 },
  N3 = (t, e) =>
    (ls.rT * Bc + (ls.rB - ls.rT) * Bc * Math.pow(e, 1.15)) *
    (1 + 0.085 * Math.pow(e, 1.1) * Math.sin(t * 6 + 0.4) + 0.012 * e * Math.sin(t * 13 + 1)),
  o7 = (t, e) =>
    0.05 - e * ls.len - 0.02 * Math.max(0, -Math.cos(t)) * e - 0.016 * e * e * Math.sin(t * 6 + 0.4);
function b5(t, e) {
  return P0('skirt|' + t, () => {
    const n = t === 'band',
      s = M0(36, 20),
      o = M0(10, 4),
      a = n
        ? [
            [ls.band, 0, 0],
            [1, 0, 0],
            null,
            [1, 0, 0],
            [1, -0.03, 0.002],
            null,
            [1, -0.03, 0.002],
            [0.93, -0.032, 0],
          ]
        : Array.from({ length: o + 1 }, (h, d) => [d / o, 0, 0]),
      r = [],
      c = [],
      i = [];
    for (const h of a) {
      if (!h) continue;
      const [d, p, M] = h;
      for (let b = 0; b <= s; b++) {
        const x = (b / s) * Qt,
          S = N3(x, d) + (n ? 0.007 : 0) + p;
        (r.push(Math.sin(x) * S, o7(x, d) + M, Math.cos(x) * S * _s),
          i.push(x / Qt, (n ? d - ls.band : d) * ls.len));
      }
    }
    const l = s + 1;
    let u = 0;
    for (let h = 0; h < a.length - 1; h++)
      if (a[h]) {
        if (a[h + 1])
          for (let d = 0; d < s; d++) {
            const p = u * l + d,
              M = p + l;
            c.push(p, M, p + 1, p + 1, M, M + 1);
          }
        u++;
      }
    const f = new A0();
    if (
      (f.setAttribute('position', new F(r, 3)),
      f.setAttribute('uv', new F(i, 2)),
      f.setIndex(c),
      f.computeVertexNormals(),
      H2(f),
      n)
    ) {
      const h = f.clone();
      (H2(h), f.setAttribute('olN', h.attributes.normal));
    }
    return sn(f, Co(e, { amt: n ? 0.6 : 1 }));
  });
}
function _3(t) {
  for (let e = 1; e < Ka.length; e++)
    if (t <= Ka[e][1]) {
      const [n, s] = Ka[e - 1],
        [o, a] = Ka[e];
      return vt(n, o, F1((t - s) / (a - s), 0, 1));
    }
  return 0.06;
}
function zc(t, e, n) {
  let s;
  if (e < 0.05) s = N3(t, F1((0.05 - e) / ls.len, 0, 1));
  else {
    const o = Math.sin(t) ** 2,
      a = C0(0.2, 0.33, e) * C0(0.47, 0.38, e);
    s = _3(e) * Bc * (1 + 0.22 * o * a);
  }
  return ((s += n), l0(Math.sin(t) * s, e, Math.cos(t) * s * _s));
}
function s7() {
  return P0('tideLine', () => {
    const t = M0(44, 20),
      e = [];
    for (let o = 0; o <= t; o++) {
      const a = -et + 0.01 + (o / t) * (Qt - 0.02);
      e.push(zc(a, I2(a) - 0.006, 0.014));
    }
    const n = Zn(
        e,
        () => 0.02,
        () => 0.01,
        t,
        3,
        { centre: l0(0, 0.05, 0) },
      ),
      s =
        I.LV === 2
          ? e7.map((o) => {
              const a = zc(o, I2(o) + 0.012, 0.018);
              return rt(ce(new aa(0.034, 0.012, 3, 9, et * 1.5), a.toArray(), [0, o, -0.4]));
            })
          : [];
    return ue([rt(n), ...s]);
  });
}
function qi(t, e, n = !1) {
  return P0(`sleeve|${t}|${e}|${n}`, () => {
    const s = [
        [0.15, -0.16],
        [0.157, -0.151],
        [0.153, -0.136],
        [0.145, -0.122],
        [0.118, -0.074],
        [0.094, -0.024],
        [0.076, 0.012],
        [0.058, 0.036],
        [0, 0.045],
      ],
      o = [
        [0.06, -0.03],
        [0.094, -0.078],
        [0.125, -0.124],
        [0.142, -0.148],
        [0.147, -0.16],
      ],
      a = s.filter(([, l]) => l < -0.12).length,
      r = e === 'hem' ? s.slice(0, a) : e ? o : s.slice(a - 1),
      c = Us(
        r.map(([l, u]) => [l * t, u]),
        M0(18, 10),
        0,
        Qt,
        !0,
      ),
      i = c.attributes.position;
    for (let l = 0; l < i.count; l++) {
      const u = i.getX(l),
        f = i.getY(l),
        h = i.getZ(l),
        d = Math.atan2(u, h),
        p = Math.pow(Math.max(0, -Math.cos(d)), 1.3),
        M = C0(-0.02, -0.16, f),
        b = 1 + 0.05 * M * Math.sin(d * 5 + 0.6),
        x = n
          ? 0.07 * M * Math.pow(Math.max(0, Math.sin(d * 4 + 1)), 3) +
            0.03 * M * Math.pow(Math.max(0, Math.sin(d * 9)), 4)
          : 0;
      i.setXYZ(l, u * b, f - 0.09 * p * M - x, h * b - 0.03 * p * M);
    }
    return (c.computeVertexNormals(), H2(c), c);
  });
}
const P3 = 0.452,
  I3 = (t) => {
    const e = Math.abs(Math.cos(2 * t)),
      n = Math.sin(t) ** 2;
    return (0.06 + 0.13 * Math.pow(e, 1.6) + 0.035 * Math.pow(e, 14)) * (1 - 0.35 * n);
  };
function a7() {
  return P0('cloudCollar', () => {
    const t = M0(44, 22),
      e = 2,
      n = [],
      s = [],
      o = [],
      a = t + 1;
    for (const i of [0, 1])
      for (let l = 0; l <= e; l++) {
        const u = l / e;
        for (let f = 0; f <= t; f++) {
          const h = (f / t) * Qt - et,
            d = P3 - u * I3(h),
            p = zc(h, d, 0.014 + 0.012 * u + (i ? -0.008 : 0) + 0.004 * Math.sin(et * u));
          (n.push(p.x, p.y, p.z), s.push((h / Qt) * 2.4, u * 0.18));
        }
      }
    const r = (e + 1) * a;
    for (let i = 0; i < e; i++)
      for (let l = 0; l < t; l++) {
        const u = i * a + l,
          f = u + a;
        (o.push(u, f, u + 1, u + 1, f, f + 1), o.push(r + u, r + u + 1, r + f, r + u + 1, r + f + 1, r + f));
      }
    for (let i = 0; i < t; i++) {
      const l = e * a + i,
        u = r + e * a + i;
      o.push(l, u, l + 1, l + 1, u, u + 1);
    }
    const c = new A0();
    return (
      c.setAttribute('position', new F(n, 3)),
      c.setAttribute('uv', new F(s, 2)),
      c.setIndex(o),
      c.computeVertexNormals(),
      sn(c, Co(d1, { lift: 0.04 }))
    );
  });
}
function r7() {
  return P0('cloudRim', () => {
    const t = M0(64, 24),
      e = [];
    for (let n = 0; n <= t; n++) {
      const s = (n / t) * Qt - et;
      e.push(zc(s, P3 - I3(s) + 0.004, 0.03));
    }
    return sn(
      rt(
        Zn(
          e,
          () => 0.016,
          () => 0.011,
          t,
          3,
          { centre: l0(0, 0.3, 0) },
        ),
      ),
      Co(Da, { lift: 0.04 }),
    );
  });
}
function c7() {
  return P0('hair', () => {
    const t = M0(7, 4),
      e = M0(4, 3),
      n = [
        ce(
          r5(0.446, 20, 9, 0, Qt, 0, et * 0.5, 10, 3, 10, 4),
          [0, 0.012, -0.012],
          [-0.45, 0, 0],
          [1, _2, P2],
        ),
        ce(r5(0.44, 12, 4, et * 0.9, et * 1.2, et * 0.42, et * 0.44, 6, 2, 8, 2), [0, 0, -0.016], null, [
          1,
          _2,
          P2,
        ]),
      ],
      s = [
        [
          [
            [-0.05, 1.15, 0.026],
            [-0.3, 0.95, 0.03],
            [-0.6, 0.66, 0.026],
            [-0.86, 0.5, 0.018],
          ],
          0.3,
          0.05,
          0.25,
        ],
        [
          [
            [-0.7, 0.55, 0.016],
            [-0.95, 0.85, 0.022],
            [-1.45, 1.15, 0.022],
            [-2.1, 1.3, 0.016],
          ],
          0.34,
          0.04,
          0.4,
        ],
        [
          [
            [-1.35, 1.05, 0.024],
            [-1.7, 0.45, 0.03],
            [-1.9, -0.2, 0.024],
            [-2, -0.6, 0.016],
          ],
          0.34,
          0.05,
          0.3,
        ],
      ],
      o = [
        [
          [
            [0.05, 1.15, 0.026],
            [0.32, 0.9, 0.034],
            [0.62, 0.55, 0.03],
            l0(0.41, -0.02, 0.2),
            l0(0.43, -0.25, 0.14),
            l0(0.44, -0.48, 0.1),
          ],
          0.28,
          0.05,
          0.3,
        ],
        [
          [
            [0.45, 1.1, 0.024],
            [0.9, 0.75, 0.03],
            l0(0.45, 0.05, 0.02),
            l0(0.48, -0.26, -0.03),
            l0(0.48, -0.52, -0.05),
          ],
          0.32,
          0.05,
          0.25,
        ],
        [
          [
            [1.2, 1.1, 0.024],
            [1.6, 0.6, 0.03],
            l0(0.38, -0.05, -0.2),
            l0(0.41, -0.3, -0.24),
            l0(0.4, -0.55, -0.22),
          ],
          0.34,
          0.05,
          0.22,
        ],
      ];
    I.LV === 2 &&
      o.push([
        [
          [0.15, 1, 0.026],
          [0.3, 0.72, 0.032],
          [0.36, 0.45, 0.03],
          [0.3, 0.2, 0.024],
        ],
        0.16,
        0.045,
        0.25,
      ]);
    const a = [...s, ...o];
    for (const c of [et - 0.36, et + 0.36, et])
      a.push([
        [
          [c, 1, 0.016],
          [c, 0.45, 0.02],
          [c + 0.03, -0.15, 0.02],
          [c + 0.05, -0.7, 0.014],
        ],
        0.42,
        0.05,
        0.35,
      ]);
    for (const [c, i, l, u] of a) n.push(Jb(c, i, l, t, e, u, y3(i, l)));
    const r = I.merged(n);
    {
      const c = r.attributes.position,
        i = r.attributes.normal,
        l = [0, 0.04, -0.02],
        u = new _(),
        f = new _();
      r.setAttribute('olN', i.clone());
      for (let h = 0; h < c.count; h++)
        (u.set((c.getX(h) - l[0]) / O1, (c.getY(h) - l[1]) / is, (c.getZ(h) - l[2]) / W1).normalize(),
          f.set(i.getX(h), i.getY(h), i.getZ(h)).lerp(u, 0.7).normalize(),
          i.setXYZ(h, f.x, f.y, f.z));
    }
    return sn(r, (c, i, l) => {
      const u = Math.atan2(Math.hypot(c, l), i - 0.05),
        f = C0(0.5, 0.58, u) * C0(0.92, 0.84, u) * (i < 0.5 ? 1 : 0),
        h = C0(0.1, 0.35, c) * C0(0, -0.5, i),
        d = 0.84 + 0.16 * f;
      return [d * (1 - 0.42 * h), d * (1 - 0.22 * h), d * (1 - 0.12 * h)];
    });
  });
}
const Ps = [0, 0.44, -0.08];
function i7() {
  return P0('bun', () => ce(cs(0.17, M0(16, 8), M0(10, 6)), Ps, [0.3, 0, 0], [1, 0.95, 1]));
}
function l7() {
  return P0('crown', () => {
    const t = Us(
        [
          [0.15, -0.035],
          [0.164, -0.01],
          [0.164, 0.05],
          [0.146, 0.085],
        ],
        M0(18, 10),
        0,
        Qt,
        !0,
      ),
      e = [
        [-0.13, 0],
        [-0.135, 0.09],
        [-0.165, 0.13],
        [-0.13, 0.17],
        [-0.085, 0.2],
        [-0.04, 0.26],
        [0, 0.32],
        [0.04, 0.26],
        [0.085, 0.2],
        [0.13, 0.17],
        [0.165, 0.13],
        [0.135, 0.09],
        [0.13, 0],
      ],
      n = lr(e, 0.024, 0.006);
    (n.rotateX(-0.12), n.translate(0, 0, 0.15));
    const s = lr(
      e.map(([c, i]) => [c * 0.8, i * 0.7]),
      0.02,
      0.004,
    );
    (s.rotateX(0.18), s.translate(0, 0, -0.15));
    const o = T3([-0.34, 0.07, -0.02], [0.34, 0.07, -0.02], 0.016, M0(8, 5)),
      a = [-1, 1].map((c) => ce(cs(0.034, M0(10, 6), M0(8, 5)), [c * 0.35, 0.07, -0.02])),
      r = ue(I.LV === 2 ? [rt(t), rt(n), rt(s), rt(o), ...a.map(rt)] : [rt(t), rt(n), rt(o)]);
    return (r.translate(Ps[0], Ps[1] - 0.04, Ps[2]), r);
  });
}
function u7() {
  return P0('crownTri', () => {
    const e = [];
    for (const s of [0.06, 0.1, 0.14])
      e.push(ce(new Tt(0.14, 0.022, 0.012), [0, s, 0.163 - (s - 0.06) * 0.12]));
    const n = ue(e.map(rt));
    return (n.translate(Ps[0], Ps[1] - 0.04, Ps[2]), n);
  });
}
const h7 = (t) => {
    const e = t * 13 + 0.3;
    return 0.035 + 0.035 * (2 * Math.abs(2 * (e - Math.floor(e + 0.5))) - 1) + 0.01 * Math.sin(t * 41);
  },
  f7 = (t) => -0.15 + 0.035 * Math.abs(Math.sin(t * 6.5)) - 0.06 * C0(0.8, 1.4, t);
function bc(t, e, n = 0) {
  let a = vt(0.3, -0.15, e),
    r = 0;
  for (let u = 0; u < 3; u++) {
    const f = Math.asin(F1(a / is, -0.999, 0.999)),
      h = Math.cos(f),
      d = Math.asin(F1(h7(a) / (O1 * h), -1, 1));
    ((r = vt(d, 1.5, Math.pow(t, 1.15))), (a = vt(0.3 + 0.03 * C0(0.6, 1.4, r), f7(r), e)));
  }
  const c = Math.asin(F1(a / is, -0.999, 0.999)),
    i = 0.026 * Math.exp(-(((r - 0.4) / 0.32) ** 2) - ((a - 0.06) / 0.05) ** 2),
    l = 0.018 * Math.exp(-(((r - 0.75) / 0.3) ** 2) - ((a + 0.1) / 0.07) ** 2);
  return Y3(r, c, 0.017 + i + l + n);
}
function d7() {
  return P0('mask', () => {
    const t = M0(12, 6),
      e = M0(18, 9),
      n = [],
      s = [];
    for (let i = 0; i <= e; i++) {
      for (let l = 0; l <= t; l++) {
        const u = bc(l / t, i / e);
        n.push(u.x, u.y, u.z);
      }
      if (i < e)
        for (let l = 0; l < t; l++) {
          const u = i * (t + 1) + l,
            f = u + t + 1;
          s.push(u, u + 1, f, u + 1, f + 1, f);
        }
    }
    const o = new A0();
    (o.setAttribute('position', new F(n, 3)), o.setIndex(s), o.computeVertexNormals());
    const a = o.attributes.normal,
      r = o.attributes.position;
    let c = 0;
    for (let i = 0; i < r.count; i++)
      c += r.getX(i) * a.getX(i) + r.getY(i) * a.getY(i) + r.getZ(i) * a.getZ(i);
    if (c < 0) {
      const i = o.index.array;
      for (let l = 0; l < i.length; l += 3) {
        const u = i[l + 1];
        ((i[l + 1] = i[l + 2]), (i[l + 2] = u));
      }
      o.computeVertexNormals();
    }
    return o;
  });
}
function p7() {
  return P0('maskGold', () => {
    const t = (o, a, r) =>
        rt(
          Zn(
            o.map(([c, i]) => bc(c, i, 0.003)),
            (c) => a * (1 - 0.5 * c * c),
            () => a * 0.6,
            r,
            4,
            { centre: l0(0, 0, 0), tip: 0.002 },
          ),
        ),
      e = [],
      n = [];
    for (let o = 0; o <= 20; o++) e.push([0, o / 20]);
    for (let o = 0; o <= 10; o++) n.push([o / 10, 1]);
    const s = [
      rt(
        Zn(
          e.map(([o, a]) => bc(o, a, 0.002)),
          () => 0.009,
          () => 0.006,
          M0(22, 12),
          3,
          { centre: l0(0, 0, 0) },
        ),
      ),
      rt(
        Zn(
          n.map(([o, a]) => bc(o, a, 0.002)),
          () => 0.008,
          () => 0.005,
          M0(16, 8),
          4,
          { centre: l0(0, 0, 0) },
        ),
      ),
    ];
    return (
      I.LV === 2 &&
        s.push(
          t(
            [
              [0, 0.22],
              [0.18, 0.27],
              [0.3, 0.2],
              [0.48, 0.26],
            ],
            0.006,
            10,
          ),
          t(
            [
              [0, 0.72],
              [0.16, 0.78],
              [0.22, 0.92],
            ],
            0.006,
            8,
          ),
          t(
            [
              [0.62, 0.02],
              [0.58, 0.14],
              [0.7, 0.24],
              [0.78, 0.4],
            ],
            0.0055,
            10,
          ),
        ),
      ue(s)
    );
  });
}
function M7() {
  return P0('beard', () => {
    const t = M0(8, 4),
      e = M0(6, 4),
      n = (o, a, r, c = 0.2) =>
        dl(
          o.map((i) => (Array.isArray(i) ? l0(...A3(i[0], i[1], i[2])) : i)),
          (i) => a * (1 - (1 - c) * Math.pow(i, 1.2)),
          (i) => r * (1 - 0.6 * i),
          t,
          e,
          l0(0, 0, -0.1),
        ),
      s = [
        n(
          [
            [-0.02, -0.165, 0.014],
            [-0.09, -0.18, 0.018],
            [-0.14, -0.24, 0.014],
            l0(-0.16, -0.36, 0.3),
            l0(-0.15, -0.48, 0.3),
          ],
          0.04,
          0.022,
          0.15,
        ),
        n(
          [
            [0.02, -0.165, 0.014],
            [0.09, -0.18, 0.018],
            [0.14, -0.24, 0.014],
            l0(0.16, -0.36, 0.3),
            l0(0.15, -0.48, 0.3),
          ],
          0.04,
          0.022,
          0.15,
        ),
        n(
          [
            [0, -0.24, 0.01],
            l0(0, -0.36, 0.36),
            l0(0.005, -0.5, 0.38),
            l0(0.01, -0.64, 0.35),
            l0(0.015, -0.78, 0.3),
          ],
          0.15,
          0.07,
          0.1,
        ),
      ];
    return (
      I.LV === 2 &&
        s.push(
          n(
            [[-0.1, -0.22, 0.01], l0(-0.08, -0.36, 0.33), l0(-0.06, -0.52, 0.34), l0(-0.04, -0.66, 0.31)],
            0.08,
            0.05,
            0.15,
          ),
          n(
            [[0.1, -0.22, 0.01], l0(0.08, -0.36, 0.33), l0(0.06, -0.52, 0.34), l0(0.04, -0.66, 0.31)],
            0.08,
            0.05,
            0.15,
          ),
        ),
      sn(ue(s.map(rt)), (o, a) => {
        const r = 0.82 + 0.18 * C0(-0.75, -0.3, a);
        return [r, r, r * 1.02];
      })
    );
  });
}
let nc = null;
function m7() {
  return (
    nc ||
    ((nc = new le(
      [
        l0(0, -0.52, -0.56),
        l0(0, -0.15, -0.7),
        l0(0, 0.32, -0.76),
        l0(0, 0.82, -0.74),
        l0(0, 1.24, -0.64),
        l0(0, 1.54, -0.5),
        l0(0, 1.76, -0.24),
        l0(0, 1.84, 0.08),
      ],
      !1,
      'centripetal',
    )),
    nc)
  );
}
const Aa = 0.5,
  b7 = l0(0, 0, -1),
  la = (t) =>
    0.07 + 0.06 * C0(0, 0.2, t) + 0.3 * C0(0.15, 0.62, t) + 0.05 * C0(0.62, 0.82, t) - 0.17 * C0(0.87, 1, t),
  jc = (t) => 0.06 + 0.05 * C0(0, 0.2, t) + 0.17 * C0(0.15, 0.6, t) - 0.07 * C0(0.76, 1, t),
  Yc = (t) => 0.05 * C0(0.74, 0.92, t),
  Ml = (t) => 1 - 0.5 * C0(0.72, 0.86, t);
function Ne(t) {
  const e = m7(),
    n = e.getPointAt(t),
    s = e.getTangentAt(t).normalize(),
    o = b7.clone();
  return (
    o.addScaledVector(s, -o.dot(s)).normalize(),
    { P: n, T: s, N: o, B: new _().crossVectors(s, o).normalize() }
  );
}
const ur = (t, e, n, s = 0) => {
  const o = Ne(t),
    a = Math.sin(e),
    r = jc(t) * (a < 0 ? Ml(t) : 1);
  return o.P.clone()
    .addScaledVector(o.B, Math.cos(e) * (la(t) + s))
    .addScaledVector(o.N, a * (r + s) + Yc(t))
    .sub(n);
};
function w5(t, e, n, s, o) {
  return P0(`whale|${t}|${e}`, () => {
    const a = Math.max(4, Math.round(M0(34, 16) * (e - t))),
      r = M0(12, 7),
      c = [],
      i = [],
      l = [],
      u = [],
      f = no(V3, yn),
      h = no(G3, yn);
    let d = 0,
      p = null;
    for (let x = 0; x <= a; x++) {
      const S = vt(t, e, x / a),
        k = Ne(S),
        A = 1 - (s ? 0.04 * C0(t + 0.07, t, S) : 0) - (o ? 0.04 * C0(e - 0.07, e, S) : 0),
        g = la(S) * A,
        m = jc(S) * A,
        $ = Yc(S);
      (p && (d += p.distanceTo(k.P)), (p = k.P));
      for (let G = 0; G <= r; G++) {
        const N = (G / r) * Qt - et / 2,
          Y = Math.sin(N),
          K = Math.cos(N),
          Z = Y < 0 ? Y * m * Ml(S) : Y * m,
          H = k.P.clone()
            .addScaledVector(k.B, K * g)
            .addScaledVector(k.N, Z + $)
            .sub(n);
        (c.push(H.x, H.y, H.z), i.push((G / r) * 1.6, d));
        const D = C0(-0.3, -0.62, Y),
          J = pl(Y, -0.12, 0.16) * (1 - D);
        if (
          (l.push(
            ...[0, 1, 2].map((b0) =>
              vt(vt(1 - 0.1 * C0(0.4, 1, Y), h[b0], J), f[b0] * vt(0.86, 1, C0(0.3, 0.7, S)), D),
            ),
          ),
          x < a && G < r)
        ) {
          const b0 = x * (r + 1) + G,
            e0 = b0 + r + 1;
          u.push(b0, e0, b0 + 1, b0 + 1, e0, e0 + 1);
        }
      }
    }
    const M = (x, S) => {
      const k = x ? e : t,
        A = Ne(k),
        g = c.length / 3,
        m = A.P.clone()
          .addScaledVector(A.T, S * (x ? 0.06 : 0.01))
          .addScaledVector(A.N, Yc(k))
          .sub(n);
      (c.push(m.x, m.y, m.z), i.push(0.5, d), l.push(1, 1, 1));
      for (let $ = 0; $ < r; $++) {
        const G = x * (r + 1) + $;
        S < 0 ? u.push(g, G, G + 1) : u.push(g, G + 1, G);
      }
    };
    (M(0, -1), M(a, 1));
    const b = new A0();
    return (
      b.setAttribute('position', new F(c, 3)),
      b.setAttribute('uv', new F(i, 2)),
      b.setAttribute('vcol', new F(l, 3)),
      b.setIndex(u),
      B3(b)
    );
  });
}
function w7(t, e, n) {
  return P0(`grooves|${t}`, () => {
    const s = [],
      o = I.LV === 2 ? 2 : 1;
    for (let a = -o; a <= o; a++) {
      const r = -et / 2 + a * (I.LV === 2 ? 0.34 : 0.5),
        c = [];
      for (let i = 0; i <= 6; i++) c.push(ur(vt(t, e, i / 6), r, n, 0.004));
      s.push(
        rt(
          Zn(
            c,
            () => 0.008,
            () => 0.004,
            M0(10, 5),
            3,
            {
              centre: Ne((t + e) / 2)
                .P.clone()
                .sub(n),
              tip: 0.004,
            },
          ),
        ),
      );
    }
    return ue(s);
  });
}
const fo = 0.8,
  Lr = () => Ne(fo).P.distanceTo(Ne(1).P) + 0.05,
  D3 = (t) => la(fo) * 0.95 * (1 - 0.45 * Math.pow(t, 2)) + 0.01,
  K3 = (t) => 0.13 * (1 - 0.5 * Math.pow(t, 1.4)) + 0.016,
  O3 = (t) => 0.03 * Math.sin(et * t);
function g7() {
  return P0('whaleJaw', () => {
    const t = Lr(),
      e = M0(12, 6),
      n = M0(14, 8),
      s = no(V3, yn),
      o = no(G3, yn),
      a = no(6956084, yn),
      r = [];
    for (let c = 0; c <= e; c++) r.push(l0(0, O3(c / e), (c / e) * t));
    return Zn(r, D3, K3, e, n, {
      up: l0(0, 1, 0),
      tip: 0.04,
      col: (c, i) => {
        const l = Math.sin(i),
          u = C0(0, 0.4, l),
          f = pl(l, -0.15, 0.18) * (1 - u),
          h = C0(-0.35, -0.6, l);
        return [0, 1, 2].map((d) => vt(vt(vt(1, o[d], f), s[d], u), a[d], h));
      },
    });
  });
}
function qa(t, e, n = 0) {
  const s = Lr();
  return l0(Math.cos(e) * (D3(t) + n), O3(t) + Math.sin(e) * (K3(t) + n), t * s);
}
function x7() {
  return P0('jawMarks', () => {
    const t = [],
      e = I.LV === 2 ? 3 : 1;
    for (let n = -e; n <= e; n++) {
      const s = et / 2 + n * (I.LV === 2 ? 0.3 : 0.6),
        o = [];
      for (let a = 0; a <= 5; a++) o.push(qa(0.04 + 0.8 * (a / 5), s, 0.004));
      t.push(
        rt(
          Zn(
            o,
            () => 0.008,
            () => 0.004,
            M0(8, 4),
            3,
            { centre: l0(0, 0, Lr() * 0.45), tip: 0.004 },
          ),
        ),
      );
    }
    if (I.LV === 2)
      for (const [n, s, o] of [
        [0.93, et / 2, 1.2],
        [0.84, et / 2 + 0.5, 1],
        [0.84, et / 2 - 0.5, 1],
        [0.95, et / 2 + 0.9, 0.85],
        [0.95, et / 2 - 0.9, 0.85],
      ])
        t.push(rt(ce(cs(0.022 * o, 6, 4), qa(n, s, 0.004).toArray())));
    return ue(t);
  });
}
function S7() {
  return P0('whaleMaw', () => {
    const t = Lr();
    return ce(cs(1, M0(12, 8), M0(8, 5)), [0, -0.01, t * 0.45], null, [la(fo) * 0.82, 0.04, t * 0.46]);
  });
}
function L7(t, e, n) {
  return P0(`fin|${t}|${e}|${n}`, () => {
    const s = [],
      o = [],
      a = M0(8, 5);
    for (let u = 0; u <= a; u++) {
      const f = u / a,
        h = f * t,
        d = e * (0.55 + 0.6 * Math.sin(et * Math.min(1, f * 1.15 + 0.05))) * (1 - 0.85 * Math.pow(f, 2.5)),
        p = I.LV === 2 && u > 0 && u < a ? 0.014 * (u % 2 ? 1 : -0.4) : 0;
      (s.push([d * 0.55 + p, h]), o.push([-d * 0.45, h]));
    }
    const r = lr([...s, [0, t + 0.03], ...o.reverse()], 0.03, 0.008),
      c = r.attributes.position;
    for (let u = 0; u < c.count; u++) {
      const f = c.getX(u),
        h = c.getY(u);
      c.setZ(u, c.getZ(u) + 0.05 * (f / e) ** 2 - 0.05 * (h / t) ** 2);
    }
    r.computeVertexNormals();
    const i = no(12900590, yn),
      l = no(15920866, yn);
    return sn(rt(r), (u, f, h) => {
      const d = f / t,
        p = [0, 1, 2].map((b) => vt(i[b], l[b], C0(0.1, 0.8, d)));
      if (h * n > 0.002) return p;
      const M = Math.max(C0(0.18 * e, 0.34 * e, u), C0(0.78, 0.92, d));
      return [0, 1, 2].map((b) => vt(1, p[b], M));
    });
  });
}
function $7(t) {
  return P0('tideRing', () => {
    const e = Ne(0.03),
      n = la(0.03) + 0.08,
      s = M0(28, 14),
      o = [],
      a = [];
    for (let r = 0; r <= s; r++) {
      const c = (r / s) * Qt,
        i = n * (1 + 0.12 * Math.sin(c * 5));
      a.push(
        e.P.clone()
          .add(l0(Math.sin(c) * i, 0.02 * Math.sin(c * 7), Math.cos(c) * i))
          .sub(t),
      );
    }
    return (
      o.push(
        rt(
          Zn(
            a,
            () => 0.04,
            () => 0.03,
            s,
            4,
            { centre: e.P.clone().sub(t) },
          ),
        ),
      ),
      ue(o)
    );
  });
}
function g5(t, e, n, s, o) {
  return P0(`specks|${t}|${e}|${s}`, () => {
    const a = Z3(o),
      r = [];
    for (let c = 0; c < s; c++) {
      const i = vt(t, e, a()),
        l = vt(0.35, et - 0.35, a()),
        u = Ne(i),
        f = la(i),
        h = jc(i),
        d = Math.cos(l),
        p = Math.sin(l),
        M = ur(i, l, n, 0.003),
        b = u.B.clone()
          .multiplyScalar(d / f)
          .addScaledVector(u.N, p / h)
          .normalize(),
        x = 0.014 + 0.018 * a() * a(),
        S = new N5(x, M0(6, 4));
      if (a() < 0.35) {
        const k = S.attributes.position;
        for (let A = 1; A < k.count; A++) {
          const g = A % 2 ? 1.6 : 0.6;
          k.setXYZ(A, k.getX(A) * g, k.getY(A) * g, 0);
        }
      }
      (S.applyQuaternion(new Kt().setFromUnitVectors(l0(0, 0, 1), b)),
        S.translate(M.x, M.y, M.z),
        r.push(rt(S)));
    }
    return ue(r);
  });
}
function R7() {
  return P0('mouthLine', () => {
    const t = [],
      e = M0(8, 5);
    for (let n = 0; n <= e; n++) t.push(qa(0.02 + 0.86 * (n / e), -0.12, 0.006));
    for (let n = 1; n < 6; n++)
      t.push(qa(0.9 + 0.08 * Math.sin((et * n) / 6), -0.12 - (et - 0.24) * (n / 6), 0.012));
    for (let n = e; n >= 0; n--) t.push(qa(0.02 + 0.86 * (n / e), et + 0.12, 0.006));
    return rt(
      Zn(
        t,
        () => 0.018,
        () => 0.009,
        M0(30, 18),
        3,
        { centre: l0(0, -0.2, Lr() * 0.4), tip: 0.006 },
      ),
    );
  });
}
function X7(t) {
  return P0('headKnobs', () => {
    const e = [],
      n =
        I.LV === 2
          ? [
              [0.97, 0],
              [0.93, 0],
              [0.89, 0],
              [0.85, 0],
              [0.95, 0.5],
              [0.95, -0.5],
              [0.9, 0.62],
              [0.9, -0.62],
              [0.86, 0.72],
              [0.86, -0.72],
            ]
          : [
              [0.96, 0],
              [0.9, 0],
              [0.92, 0.6],
              [0.92, -0.6],
            ];
    for (const [s, o] of n)
      e.push(rt(ce(cs(0.032, 6, 4), ur(s, et / 2 + o, t, 0.004).toArray(), null, [1, 1, 0.8])));
    return ue(e);
  });
}
const Te = 0.2,
  U1 = 0.98,
  $s = 0.064;
function k7() {
  return P0('blade', () => {
    const t = [
        [-$s, Te],
        [-$s * 1.02, Te + 0.25],
        [-$s * 0.9, U1 - 0.12],
        [0, U1],
        [$s * 0.9, U1 - 0.12],
        [$s * 1.02, Te + 0.25],
        [$s, Te],
      ],
      e = lr(t, 0.022, 0.009),
      n = e.attributes.position;
    for (let s = 0; s < n.count; s++) {
      const o = n.getX(s),
        a = n.getZ(s);
      n.setZ(s, a * (1 + 0.8 * (1 - Math.min(1, Math.abs(o) / $s))));
    }
    return (e.computeVertexNormals(), rt(e));
  });
}
function y7() {
  return P0('hilt', () => {
    const e = lr(
      [
        [-0.15, 0.02],
        [-0.17, 0.06],
        [-0.13, 0.085],
        [-0.07, 0.07],
        [-0.03, 0.09],
        [0, 0.11],
        [0.03, 0.09],
        [0.07, 0.07],
        [0.13, 0.085],
        [0.17, 0.06],
        [0.15, 0.02],
        [0.08, 0.03],
        [0, -0.005],
        [-0.08, 0.03],
      ],
      0.06,
      0.01,
    );
    e.translate(0, Te - 0.08, 0);
    const n = Us(
        [
          [0, -0.29],
          [0.03, -0.285],
          [0.05, -0.26],
          [0.052, -0.23],
          [0.036, -0.205],
          [0.034, -0.19],
          [0, -0.185],
        ],
        M0(12, 7),
        0,
        Qt,
        !0,
      ),
      s = Us(
        [
          [0.036, Te - 0.1],
          [0.044, Te - 0.09],
          [0.042, Te - 0.07],
          [0.034, Te - 0.06],
        ],
        M0(12, 7),
        0,
        Qt,
        !0,
      );
    return ue([rt(e), rt(n), rt(s)]);
  });
}
function A7() {
  return P0('grip', () =>
    Us(
      [
        [0.03, -0.2],
        [0.035, -0.17],
        [0.037, 0],
        [0.034, Te - 0.09],
      ],
      M0(10, 6),
      0,
      Qt,
      !0,
    ),
  );
}
function T7() {
  return P0('bladeLight', () => {
    const t = [];
    for (const e of [-1, 1])
      t.push(rt(ce(new Tt(0.012, U1 - Te - 0.2, 0.004), [0, (Te + U1 - 0.1) / 2, e * 0.02])));
    return (
      t.push(
        rt(ce(l5(0.022, 6, 2), [0, Te + 0, 0.032], [et / 2, 0, 0], [1, 1, 0.5])),
        rt(ce(l5(0.022, 6, 2), [0, Te + 0, -0.032], [et / 2, 0, 0], [1, 1, 0.5])),
      ),
      ue(t)
    );
  });
}
function E7(t) {
  return P0('crust|' + t, () =>
    N2(M0(12, 7), M0(8, 5), (e, n, s) => {
      const o = 1 + 0.12 * Math.sin(e * 9 + s * 7) * Math.sin(n * 8 + e * 3);
      return [e * 0.13 * t * o + 0.02, Math.max(n, -0.55) * 0.09 * t * o + 0.035, s * 0.12 * t * o];
    }),
  );
}
function v7(t) {
  return P0('coral|' + t, () => {
    const e = [],
      n = Z3(31),
      s = no(Ib, v3),
      o = I.LV === 2 ? 2 : 1,
      a = (c, i) => (l) => {
        const u = F1(vt(c, i, l), 0, 1);
        return [vt(0.8, s[0], u), vt(0.8, s[1], u), vt(0.8, s[2], u)];
      },
      r = (c, i, l, u, f, h) => {
        const d = [c.clone()],
          p = i.clone().normalize();
        let M = c.clone();
        for (let k = 1; k <= 3; k++)
          (p.add(l0((n() - 0.5) * 0.3, 0.12 + (n() - 0.5) * 0.16, (n() - 0.5) * 0.3)).normalize(),
            (M = M.clone().addScaledVector(p, l / 3)),
            d.push(M));
        const b = f >= h,
          x = b ? 0.0045 : u * 0.62;
        if (
          (e.push(
            Zn(
              d.map((k) => k.clone().multiplyScalar(t)),
              (k) => (u + (x - u) * k) * t,
              (k) => (u + (x - u) * k) * t,
              f ? M0(4, 2) : M0(5, 3),
              f ? 3 : M0(5, 4),
              {
                up: l0(0, 0, 1),
                tip: b ? 0.012 : x * t,
                root: 0.004,
                col: a(f / (h + 1), (f + 1) / (h + 1)),
              },
            ),
          ),
          b)
        )
          return;
        const S = new _().crossVectors(p, l0(n() - 0.5, n() - 0.5, n() - 0.5)).normalize();
        (r(M, p.clone().addScaledVector(S, 0.75), l * (0.62 + 0.25 * n()), x, f + 1, h),
          r(
            M,
            p
              .clone()
              .addScaledVector(S, -0.6)
              .add(l0(0, 0.25, 0)),
            l * (0.5 + 0.25 * n()),
            x * 0.9,
            f + 1,
            h - (n() < 0.5 ? 1 : 0),
          ));
      };
    return (
      r(l0(0.06, 0.09, 0.02), l0(0.85, 0.8, 0.12), 0.25, 0.036, 0, o),
      r(l0(0.1, 0.07, -0.04), l0(1, 0.42, -0.12), 0.2, 0.031, 0, o),
      I.LV === 2 && r(l0(0.08, 0.08, 0.09), l0(0.7, 0.6, 0.75), 0.16, 0.027, 0, 1),
      ue(e.map(rt))
    );
  });
}
function x5(t, e) {
  return P0('barn|' + t, () =>
    ue(
      e.map(([n, s, o]) => {
        const a = Us(
          [
            [0, 0],
            [0.03, 0],
            [0.024, 0.024],
            [0.012, 0.034],
            [0.007, 0.016],
            [0, 0.016],
          ].map(([r, c]) => [r * o, c * o]),
          6,
          0,
          Qt,
          !1,
        );
        return (
          a.applyQuaternion(new Kt().setFromUnitVectors(l0(0, 1, 0), l0(...s).normalize())),
          a.translate(...n),
          rt(a)
        );
      }),
    ),
  );
}
const V7 = Sn({
    SRX: -0.15,
    SRZ: 0.55,
    ERX: -0.8,
    WR: 2.85,
    SLX: -0.2,
    SLZ: 0.34,
    ELX: -0.55,
    WL: 0.2,
    BX: 0,
    BY: -0.02,
    HX: 0.04,
    LRZ: 0.14,
    LLZ: 0.14,
    KR: 0.1,
    KL: 0.1,
    LRX: -0.04,
    LLX: 0.04,
  }),
  G7 = {
    atk: [
      Sn({
        SRX: -2.6,
        SRZ: 0.5,
        ERX: -0.55,
        WR: -0.6,
        SLX: -2.3,
        SLZ: 0.05,
        ELX: -0.95,
        TY: -0.55,
        HY: 0.35,
        BX: -0.14,
        LRX: 0.3,
        LLX: -0.3,
      }),
      Sn({
        SRX: -0.85,
        SRZ: -0.2,
        ERX: -0.05,
        WR: 2.15,
        SLX: -0.75,
        SLZ: 0.05,
        ELX: -0.4,
        TY: 0.55,
        HY: -0.35,
        BX: 0.32,
        BF: 0.16,
        BY: -0.08,
        LRX: 0.45,
        LLX: -0.5,
        KL: 0.35,
      }),
    ],
    atk2: [
      Sn({
        SRX: -1.35,
        SRZ: -0.7,
        ERX: -1.2,
        WR: 1.55,
        TY: -0.8,
        HY: 0.5,
        SLX: -0.4,
        SLZ: 0.5,
        ELX: -0.9,
        LRX: 0.3,
        LLX: -0.3,
      }),
      Sn({
        SRX: -1.45,
        SRZ: 1.25,
        ERX: -0.08,
        WR: 1.55,
        TY: 0.6,
        HY: -0.3,
        SLX: 0.3,
        SLZ: 0.7,
        ELX: -0.6,
        BX: 0.15,
        BF: 0.1,
        LRX: 0.4,
        LLX: -0.4,
      }),
    ],
    cast: Sn({
      SRX: -0.4,
      SRZ: 0.35,
      ERX: -0.9,
      WR: 1.6,
      SLX: -1.5,
      SLZ: -0.1,
      ELX: -0.1,
      WL: 0,
      HX: -0.05,
      BX: 0.08,
    }),
    castUp: [
      Sn({
        SRX: -3,
        SRZ: 0.08,
        ERX: -0.2,
        WR: -0.4,
        SLX: -2.9,
        SLZ: -0.08,
        ELX: -0.45,
        HX: -0.4,
        BX: -0.16,
        TX: -0.06,
        LRZ: 0.2,
        LLZ: 0.2,
      }),
      Sn({
        SRX: -1,
        SRZ: -0.05,
        ERX: -0.02,
        WR: 2.05,
        SLX: -0.95,
        SLZ: -0.3,
        ELX: -0.25,
        HX: -0.05,
        BX: 0.45,
        TX: 0.12,
        BY: -0.15,
        LRX: -0.45,
        LLX: -0.45,
        KR: 0.65,
        KL: 0.65,
        LRZ: 0.3,
        LLZ: 0.3,
      }),
    ],
    spin: Sn({ SRX: -0.15, SRZ: 1.45, ERX: -0.05, WR: 1.57, SLX: 0, SLZ: 1.1, ELX: -0.4, BX: 0.06 }),
    dash: Sn({
      BX: 0.45,
      BY: -0.02,
      BF: 0.2,
      HX: -0.35,
      SRX: 0.6,
      SRZ: 0.3,
      ERX: -0.3,
      WR: 2.6,
      SLX: 0.7,
      SLZ: 0.3,
      ELX: -0.4,
      LRX: 0.1,
      LLX: 0.25,
      KR: 0.1,
      KL: 0.15,
    }),
    hit: Hb,
  };
function Z7(t) {
  const e = I.LV === 2,
    n = 1.98,
    s = 1.32,
    o = 0.58;
  Bc = s;
  const a = Vb({
      scale: n,
      tw: s,
      top: uo,
      legs: { thigh: Ci, shin: Ci, foot: Wb, sole: 3813926, thick: 1.25 },
      arms: {
        upper: uo,
        shoulder: uo,
        forearm: uo,
        hand: Ui,
        thick: 1.35,
        wide: !0,
        sleeveGeo: (w, R) => qi(w, R),
        lining: ka,
        hem: Da,
      },
      face: { none: !0, skin: Ui },
      headGeo: () =>
        P0('headG', () =>
          N2(M0(22, 14), M0(14, 9), (w, R, E) => z3(new _(w * O1, R * is, E * W1)).toArray()),
        ),
    }),
    { M: r, torso: c, head: i, rig: l } = a,
    u = r.t(Da),
    f = r.t(Ui),
    h = r.t(_b),
    d = r.t(16777215),
    p = c5(...Cb),
    M = c5(...jb),
    b = 1.35;
  ((c.children[0].geometry = n7(s)),
    Xa(c.children[0], 'brocade', [1.4, 1.6], 0.3),
    (a.shR.position.x *= 1.1),
    (a.shL.position.x *= 1.1));
  for (const w of [a.hipR, a.hipL]) {
    for (const R of w.children.slice()) R.isMesh && w.remove(R);
    w.scale.y = o / 0.4;
  }
  l.position.y = o;
  for (const w of [a.kneeR, a.kneeL])
    for (const R of w.children.slice())
      if (R.isMesh)
        if ((a.shoes || []).includes(R))
          for (const E of R.children.slice()) E.userData.isOutline && R.remove(E);
        else R.material && R.material.color && R.material.color.getHex() === Ci && w.remove(R);
  (c.add(
    wt(
      i5(
        k0(
          P0('neck', () =>
            k3(
              [
                [0.085, 0.38],
                [0.083, 0.44],
                [0.076, 0.5],
                [0.072, 0.56],
                [0, 0.6],
              ],
              M0(12, 6),
              (w, R, E) => [w, R, E * 0.9 - 0.006],
            ),
          ),
          f,
          { outline: !1 },
        ),
        a.neck,
        (w, R) => C0(0.43, 0.53, R),
      ),
      0.35,
    ),
  ),
    (i.position.y = 0.36));
  const x = a.sleeves || [],
    S = a.elR.children.filter((w) => w.isMesh && x.includes(w));
  for (const w of S) {
    const R = x.indexOf(w) % 3;
    (R === 0 && Xa(w, 'brocade', [1.4, 1.6], 0.3),
      R === 1 && Xa(w, 'silk', 1.2, 0.35),
      R === 2 && oe(wt(w, 0.7), 'border', [6, 1], 0.7, tc));
  }
  for (const w of a.elL.children.slice()) w.isMesh && x.includes(w) && a.elL.remove(w);
  const k = no(E3, uo);
  (a.elL.add(
    Xa(
      i5(
        k0(
          P0('slvL', () =>
            sn(qi(b, !1, !0).clone(), (w, R) => {
              const E = C0(0.04, -0.04, R);
              return [0, 1, 2].map((V) => vt(vt(1, k[V], 0.55), k[V], E));
            }),
          ),
          r.t(uo),
        ),
        a.shL,
        (w, R) => 0.75 * C0(-0.06, 0.04, R),
      ),
      'brocade',
      [1.4, 1.6],
      0.2,
    ),
  ),
    a.elL.add(k0(qi(b, !0, !0), r.t(2768968), { outline: !1 })),
    a.shL.add(wt(k0(E7(b), r.t(Db), { outline: Fe }), 0.3)),
    a.shL.add(Qr(wt(k0(v7(b), r.t(v3), { outline: Fe }), 0.35), 0.8)),
    e &&
      (a.shL.add(
        wt(
          k0(
            x5('sh', [
              [[0.05, 0.12, 0.08], [0.3, 1, 0.5], 1.3],
              [[0.13, 0.08, 0.04], [1, 0.8, 0.2], 1.1],
              [[0.12, 0.05, -0.09], [0.8, 0.6, -0.6], 1.2],
              [[0.02, 0.13, -0.08], [0, 1, -0.5], 1],
              [[0.14, -0.06, 0.04], [1, 0, 0.3], 1],
              [[0.12, -0.12, -0.05], [1, -0.1, -0.4], 0.9],
            ]),
            r.t(f5),
            { outline: !1 },
          ),
          0.3,
        ),
      ),
      c.add(
        wt(
          k0(
            x5('chest', [
              [[0.22 * s, 0.36, 0.17], [0.4, 0.6, 0.8], 1],
              [[0.27 * s, 0.3, 0.06], [0.9, 0.3, 0.3], 0.85],
              [[0.2 * s, 0.2, -0.21], [0.4, 0.1, -0.9], 0.9],
            ]),
            r.t(f5),
            { outline: !1 },
          ),
          0.3,
        ),
      )));
  const A = [
      [0.95, 0.468],
      [0.35, 0.41],
      [-0.15, 0.33],
      [-0.55, 0.24],
      [-0.85, 0.12],
    ],
    g = [
      [-0.95, 0.468],
      [-0.42, 0.405],
      [-0.14, 0.35],
    ],
    m = (w, R) => w.map(([E, V], z) => [E, Math.min(0.468, V + R * (z ? 1 : 0))]);
  c.add(
    oe(
      k0(
        sn(
          Yb('dhbHInner', s, [m([...A.slice(0, 2), [0, 0.355]], 0.05), m(g, 0.05)], 0.09, 0.008).clone(),
          Co(ka),
        ),
        r.t(ka),
        { outline: !1 },
      ),
      'silk',
      [1.2, 0.15],
      0.35,
    ),
  );
  const $ = sn(zb('dhbHCollar', s, [A, g], 0.11, 0.018).clone(), Co(d1));
  let G = 0;
  {
    const w = $.attributes.uv;
    for (let R = 0; R < w.count; R++) G = Math.max(G, w.getX(R));
  }
  (c.add(oe(wt(k0($, r.t(d1), { outline: !1 }), 0.5), 'border', [2.2 / G, 1], 0.75, tc)),
    c.add(oe(wt(k0(a7(), r.t(d1), { outline: Fe }), 0.45), 'brocade', [7, 1.2], 0.55, tc)),
    c.add(wt(k0(r7(), u, { outline: !1 }), 0.9)));
  const N = new C();
  (l.add(N),
    (a.skirt = N),
    N.add(Xa(k0(b5('main', uo), r.t(uo, { side: $e }), { outline: Kn }), 'brocade', [1.4, 1.6], 0.3)),
    N.add(oe(wt(k0(b5('band', Da), r.t(Da), { outline: Kn }), 0.6), 'border', [9, 1], 0.6, tc)));
  for (const w of a.shoes || []) oe(w, 'leather', [2, 1], 0.5);
  l.add(wt(k0(s7(), r.t(h5), { outline: !1 }), 0.7));
  const Y = _3(0.08) * s + 0.012;
  c.add(
    oe(
      wt(
        k0(
          P0('sash', () =>
            sn(
              Us(
                [
                  [Y - 0.004, -0.05],
                  [Y + 0.008, -0.04],
                  [Y + 0.012, -0.012],
                  [Y + 0.012, 0.012],
                  [Y + 0.008, 0.04],
                  [Y - 0.004, 0.05],
                ],
                M0(28, 14),
                0,
                Qt,
                !0,
              ),
              (w, R, E) => Co(ka)(w, 0.08 + R, E * _s),
            ),
          ),
          d,
          { pos: [0, 0.08, 0], scale: [1, 1, _s], outline: Kn },
        ),
        0.45,
      ),
      'twill',
      [10, 9],
      0.45,
    ),
  );
  const K = Y * _s + 0.018;
  (c.add(
    wt(
      k0(
        P0('plaque', () => {
          const w = new ye(0.078, 0.078, 0.02, M0(18, 10));
          return (w.rotateX(et / 2), w);
        }),
        u,
        { outline: Fe, pos: [-0.03, 0.08, K] },
      ),
      1,
    ),
  ),
    c.add(
      k0(
        P0('plaqueTri', () => ue([0.03, 0, -0.03].map((w) => rt(ce(new Tt(0.09, 0.017, 0.01), [0, w, 0]))))),
        r.t(u5),
        { outline: !1, pos: [-0.03, 0.08, K + 0.012] },
      ),
    ));
  const Z = [];
  for (const [w, R] of [
    [-0.08, 0],
    [0.01, 1],
  ])
    Z.push(
      M5(c, [w, 0.04, K - 0.01], 2, [0.2], (E, V) => {
        const z = t7(`sash${R}${V}`, 0.075 - V * 0.008, 0.066 - V * 0.012, 0.21, 0.012, 0.4, V ? 0.03 : 0);
        E.add(
          oe(
            Qr(
              wt(
                k0(
                  P0(`sashP${R}${V}`, () => sn(z.clone(), (t0, j) => Co(ka)(-0.2 + w, 0 - V * 0.2 + j, 0.3))),
                  d,
                  { outline: Fe },
                ),
                0.45,
              ),
              0.7,
            ),
            'twill',
            [2, 4],
            0.45,
          ),
        );
      }),
    );
  const H = [];
  for (const w of [-1, 1]) {
    const R = new C();
    X3(R, w * 0.155, -0.045, w > 0 ? 0.034 : -0.002, w * 0.15);
    const E = cs(1, M0(10, 6), M0(6, 4));
    (R.add(k0(E, Ls(924188), { outline: !1, scale: [0.072, 0.036, 0.02] })),
      R.add(k0(E, p, { outline: !1, pos: [0, -0.002, 0.008], scale: [0.056, 0.026, 0.016] })),
      e &&
        R.add(
          k0(E, Ls(666150), { outline: !1, pos: [-w * 0.004, -0.002, 0.018], scale: [0.012, 0.02, 0.008] }),
        ),
      i.add(R),
      H.push(R));
  }
  ((a.eyes = H),
    i.add(
      k0(
        ji(
          'browR',
          [
            {
              p: [
                [-0.05, 0.035],
                [-0.12, 0.07],
                [-0.21, 0.075],
                [-0.29, 0.03],
                [-0.33, -0.03],
              ],
              w: [0.04, 0.014],
            },
          ],
          0.01,
        ),
        r.t(Ub),
        { outline: !1 },
      ),
    ),
    i.add(
      k0(
        ji(
          'lidR',
          [
            {
              p: [
                [-0.085, -0.022],
                [-0.155, -0.012],
                [-0.23, -0.034],
              ],
              w: [0.012, 0.014],
            },
          ],
          0.006,
        ),
        Ls(1054748),
        { outline: !1 },
      ),
    ),
    e &&
      i.add(
        k0(
          ji(
            'sockR',
            [
              {
                p: [
                  [-0.1, -0.08],
                  [-0.16, -0.092],
                  [-0.225, -0.078],
                ],
                w: [0.012, 0.008],
              },
              {
                p: [
                  [-0.27, -0.06],
                  [-0.3, -0.12],
                ],
                w: [0.008, 0.004],
              },
            ],
            0.004,
          ),
          r.t(Nb),
          { outline: !1 },
        ),
      ),
    i.add(
      wt(
        k0(
          P0('nose', () => {
            const w = N2(M0(10, 6), M0(8, 5), (R, E, V) => {
              const z = C0(-0.2, -1, E);
              return [R * 0.026 * (0.6 + 0.6 * z), E * 0.055, V * 0.022 + 0.016 * z];
            });
            return ce(w, A3(0, -0.1, -0.008), [-0.15, 0, 0]);
          }),
          f,
          { outline: !1 },
        ),
        0.35,
      ),
    ),
    i.add(
      k0(
        P0('mouth', () => H3(new ra(0.1, 0.014), -0.005, -0.205, 0.008)),
        Ls(Fb),
        { outline: !1 },
      ),
    ),
    i.add(Qr(wt(k0(d7(), r.t(Pb), { outline: Fe }), 0.55), 0.6)),
    i.add(wt(k0(p7(), u, { outline: !1 }), 1)),
    i.add(oe(Qr(wt(k0(M7(), h, { outline: Fe }), 0.45), 0.8), 'hair', [3, 2], 0.45)),
    i.add(oe(wt(k0(c7(), h, { outline: Kn }), 0.5), 'hair', [4, 1.5], 0.45)),
    i.add(oe(wt(k0(i7(), h, { outline: Kn }), 0.45), 'hair', [3, 3], 0.45)),
    i.add(oe(wt(k0(l7(), u, { outline: Fe }), 1), 'engrave', [3, 4], 0.5)),
    i.add(k0(u7(), r.t(u5), { outline: !1 })));
  const D = M5(i, [0, 0.36, -0.22], e ? 3 : 2, [0.22, 0.22], (w, R) => {
      const E = 0.17 - R * 0.03,
        V = R === (e ? 2 : 1),
        z = P0('tail' + R, () =>
          dl(
            [l0(0, 0.03, 0), l0(0, -0.1, -0.02), l0(0, V ? -0.28 : -0.25, -0.005)],
            (t0) => E * (1 - (V ? 0.85 : 0.2) * Math.pow(t0, 1.4)),
            (t0) => 0.07 * (1 - 0.4 * t0),
            M0(6, 3),
            M0(5, 4),
            l0(0, -0.1, 0.4),
            y3(E, 0.07),
          ),
        );
      w.add(oe(wt(k0(z, h, { outline: Fe }), 0.5), 'hair', [4, 1.5], 0.45));
    }),
    J = f1(new C());
  c.add(J);
  const b0 = l0(0, 0, 0),
    e0 = Ne(Aa).P;
  (J.add(oe(wt(k0(w5(0, Aa + 0.07, b0, !1, !0), r.t(yn), { outline: Kn }), 0.45), 'leather', [4, 6], 0.25)),
    J.add(k0(g5(0.12, Aa, b0, M0(10, 4), 7), r.t(d1), { outline: !1 })),
    J.add(wt(k0($7(b0), r.t(h5), { outline: !1 }), 0.6)));
  const S0 = f1(new C());
  (S0.position.copy(e0),
    J.add(S0),
    S0.add(oe(wt(k0(w5(Aa - 0.07, 1, e0, !0, !1), r.t(yn), { outline: Kn }), 0.45), 'leather', [4, 6], 0.25)),
    S0.add(k0(g5(Aa, 0.84, e0, M0(12, 5), 11), r.t(d1), { outline: !1 })),
    S0.add(k0(w7(0.5, fo - 0.01, e0), r.t(8360877), { outline: !1 })),
    S0.add(wt(k0(X7(e0), r.t(10467032), { outline: !1 }), 0.4)));
  const O = Ne(fo),
    W = new C();
  (W.position
    .copy(O.P)
    .addScaledVector(O.N, Yc(fo) - jc(fo) * Ml(fo) * 0.75)
    .sub(e0),
    W.quaternion.setFromRotationMatrix(new Qa().makeBasis(O.B, O.N.clone().negate(), O.T)),
    S0.add(W));
  const B = f1(new C());
  (W.add(B),
    B.add(wt(k0(g7(), r.t(yn), { outline: Kn }), 0.45)),
    B.add(k0(x7(), r.t(8360877), { outline: !1 })),
    B.add(k0(R7(), Ls(d5), { outline: !1 })),
    W.add(k0(S7(), Ls(d5), { outline: !1 })));
  for (const w of [-1, 1]) {
    const R = fo + 0.035,
      E = Ne(R),
      V = ur(R, w > 0 ? 0.08 : et - 0.08, e0, 0.004),
      z = new C();
    (z.position.copy(V),
      z.lookAt(V.clone().addScaledVector(E.B, w).addScaledVector(E.N, -0.9)),
      S0.add(z),
      z.add(k0(cs(1, M0(10, 6), M0(8, 5)), Ls(659988), { outline: !1, scale: [0.07, 0.055, 0.018] })),
      z.add(
        k0(cs(1, M0(10, 6), M0(8, 5)), p, { outline: !1, pos: [0, 0, 0.01], scale: [0.05, 0.04, 0.014] }),
      ));
  }
  const T = [];
  for (const w of [-1, 1]) {
    const E = Ne(0.57),
      V = ur(0.57, w > 0 ? -0.25 : et + 0.25, e0, -0.03),
      z = f1(new C());
    (z.position.copy(V), S0.add(z));
    const t0 = E.B.clone().multiplyScalar(w),
      j = t0
        .clone()
        .addScaledVector(l0(0, 1, 0), 0.42)
        .addScaledVector(l0(0, 0, 1), 0.12)
        .normalize(),
      y0 = new _()
        .crossVectors(l0(0, 0, 1), j)
        .normalize()
        .multiplyScalar(-Math.sign(j.x) || 1);
    ((y0.z += 0.55), y0.addScaledVector(j, -y0.dot(j)).normalize());
    const D0 = new _().crossVectors(y0, j).normalize();
    (z.quaternion.setFromRotationMatrix(new Qa().makeBasis(y0, j, D0)),
      z.add(wt(k0(L7(1.18, 0.28, Math.sign(D0.z) || 1), r.t(yn), { outline: Kn }), 0.45)),
      T.push({ j: z, q0: z.quaternion.clone(), sx: Math.sign(j.x) }));
  }
  const v = new C();
  (a.handR.add(v),
    (a.weaponR = v),
    v.add(oe(wt(k0(A7(), r.t(Ob), { outline: Fe }), 0.4), 'weave', [3, 6], 0.5)),
    v.add(oe(wt(k0(y7(), u, { outline: Fe }), 1), 'engrave', [3, 3], 0.5)),
    v.add(wt(k0(k7(), r.t(Kb), { outline: Kn }), 1)),
    v.add(k0(T7(), M, { outline: !1, cast: !1 })));
  const U = f1(new C());
  ((U.position.y = -0.27), v.add(U), U.add(k0(Qb('sw', 1.7, 0.06), d, { outline: Fe, pos: [0, -0, 0] })));
  const y = new At();
  ((y.position.y = U1), v.add(y));
  const X = new At();
  (X.position.set(0, 0.26, 0.3), c.add(X));
  const L = new At();
  return (
    L.position.copy(Ne(0.9).P).sub(e0),
    S0.add(L),
    Object.assign(a.anchors, { weaponTip: y, chest: X, whale: L }),
    a.sec.push((w) => {
      const R = w.time + w.seed,
        E = qb(w),
        V = w.act ? w.actT / w.actDur : 0,
        z = p5(w, 'spin', 0.1, 0.9),
        t0 = w.act === 'castUp' ? qe(0.05, 0.35, V) * (1 - qe(0.72, 0.9, V)) : 0,
        j = w.act === 'castUp' ? qe(0.72, 0.86, V) * (1 - qe(0.9, 1, V)) : 0,
        y0 = w.act === 'attack' ? qe(0, 0.3, V) * (1 - qe(0.35, 0.5, V)) : 0,
        D0 = w.act === 'attack' || w.act === 'attack2' ? qe(0.35, 0.55, V) * (1 - qe(0.75, 1, V)) : 0,
        kt = Math.max(t0, D0, j, p5(w, 'cast', 0.15, 0.85) * 0.7);
      ((J.position.y = Math.sin(R * 0.9) * 0.014 + t0 * 0.12 - j * 0.04),
        S0.rotation.set(
          Math.sin(R * 0.9 + 0.6) * 0.03 + D0 * 0.28 + j * 0.36 - t0 * 0.2 - y0 * 0.1,
          Math.sin(R * 0.7) * 0.03,
          Math.sin(R * 0.8 + 1) * 0.025,
        ),
        (B.rotation.x = -(0.07 + Math.sin(R * 1.4) * 0.03 + kt * 0.6)));
      for (const h0 of T)
        (h0.j.quaternion.copy(h0.q0),
          h0.j.rotateX(Math.sin(R * 1.1 + h0.sx) * 0.05 - t0 * 0.15 + (j + D0 * 0.5) * 0.3),
          h0.j.rotateZ(h0.sx * (Math.sin(R * 0.9 + h0.sx) * 0.05 + t0 * 0.4 + D0 * 0.1 - j * 0.3)));
      for (let h0 = 0; h0 < 2; h0++)
        m5(
          Z[h0],
          a.spinG,
          0.8,
          0.12 + E * 0.9 + Math.sin(R * 9 + h0) * 0.06 * E,
          (h0 ? 0.1 : -0.1) + z * (h0 ? 0.5 : -0.5),
          0.1,
          w,
          h0 * 1.3,
          1 + E,
        );
      (m5(
        D,
        a.spinG,
        0.8,
        0.15 + E * 0.8 + z * 0.3,
        Math.sin(R * 1.1) * 0.06 + z * 0.3,
        0.06,
        w,
        0.4,
        0.6 + E,
      ),
        U.rotation.set(Math.sin(R * 2.3) * 0.15 + E * 0.3, 0, Math.sin(R * 1.7) * 0.12));
    }),
    Gb(a, {
      styleObj: G7,
      radius: 1.15,
      pelvisY: o,
      holdR: !0,
      holdL: !1,
      runHz: 1.15,
      stride: 0.6,
      lean: 0.75,
      bob: 0.9,
      kMul: 1,
      deadLift: 0.38,
      rest: V7,
      opts: t,
      key: 'dhB_heaven' + I.LV,
      runPose: Sn({ SRX: 0.3, SRZ: 0.4, ERX: -0.5, WR: 2.6, SLX: -0.5, SLZ: 0.4, ELX: -1 }),
    })
  );
}
function B7(t = {}) {
  return (I.begin(t), Z7(t));
}
const {
    buildBiped: z7,
    finish: Y7,
    geo: H7,
    xf: Hc,
    part: st,
    sph: S5,
    coneAt: wg,
    rodBetween: Ji,
    gem: gg,
    revolve: cn,
    shapedRevolve: Nc,
    shapedSphere: N7,
    K: oo,
    mirror: xg,
    basic: L5,
    basicHDR: $5,
    J: oc,
    outlineThin: Yo,
    outlineMed: s1,
    torsoR: Oa,
    TORSO_SZ: Je,
    hangDown: R5,
    gl: ft,
    ss: Ht,
    olk: Ta,
    pt: Ze,
    ptRaw: Ue,
    crossCollar: _7,
    seamNormals: P7,
    HIT: I7,
  } = I,
  xt = Math.PI,
  ua = xt * 2,
  it = (t, e) => H7('adm2|' + t, e),
  n0 = (t, e) => (I.LV === 2 ? t : e),
  Qi = () => (I.LV === 2 ? Yo : !1),
  a1 = 1977137,
  t2 = 1318178,
  Ea = 2055007,
  X5 = 1391680,
  k5 = 13819605,
  D7 = 9347992,
  K7 = 1383716,
  O7 = 1715246,
  W7 = 2759198,
  y5 = 15524554,
  A5 = 12892060,
  e2 = 8829090,
  T5 = 2831416,
  E5 = 2761762,
  F7 = 12179145,
  U7 = 5595434,
  C7 = 2761760,
  j7 = 14278870,
  q7 = [0.55, 2, 1.45],
  J7 = [0.85, 2.7, 1.95],
  jo = (t, e, n) => {
    const s = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return s * s * (3 - 2 * s);
  },
  n2 = (t, e, n = 0.12, s = 0.85) =>
    t.act === e ? jo(0, n, t.actT / t.actDur) * (1 - jo(s, 1, t.actT / t.actDur)) : 0,
  P = (t, e, n) => new _(t, e, n),
  Cs = (t, e) => Math.exp(-((t / e) ** 2)),
  r1 = (t, e, n, s) => Math.exp(-((t / n) ** 2) - (e / s) ** 2),
  me = (t, e, n) => Array.from({ length: n + 1 }, (s, o) => t + ((e - t) * o) / n),
  o2 = new _();
new _();
new _();
const An = new _(),
  mo = new _(),
  sa = new _(),
  b1 = new _();
function Q7(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, jo(0, 0.15, n) * (1 - jo(0.8, 1, n)));
  }
  return e;
}
function W3(t) {
  t.computeVertexNormals();
  const e = t.attributes.position,
    n = t.attributes.normal,
    s = new Map();
  for (let o = 0; o < e.count; o++) {
    const a =
      Math.round(e.getX(o) * 2e4) + ',' + Math.round(e.getY(o) * 2e4) + ',' + Math.round(e.getZ(o) * 2e4);
    let r = s.get(a);
    (r || ((r = [0, 0, 0, []]), s.set(a, r)),
      (r[0] += n.getX(o)),
      (r[1] += n.getY(o)),
      (r[2] += n.getZ(o)),
      r[3].push(o));
  }
  for (const o of s.values()) {
    if (o[3].length < 2) continue;
    const a = Math.hypot(o[0], o[1], o[2]) || 1;
    for (const r of o[3]) n.setXYZ(r, o[0] / a, o[1] / a, o[2] / a);
  }
  return t;
}
function pe(t) {
  let e = 0,
    n = 0;
  const s = { uv: !1, vcol: !1, olN: !1, olK: !1 };
  for (const p of t) {
    ((e += p.attributes.position.count), (n += p.index ? p.index.count : p.attributes.position.count));
    for (const M in s) s[M] = s[M] || !!p.attributes[M];
  }
  const o = new Float32Array(e * 3),
    a = new Float32Array(e * 3),
    r = s.uv ? new Float32Array(e * 2) : null,
    c = s.vcol ? new Float32Array(e * 3).fill(1) : null,
    i = s.olN ? new Float32Array(e * 3) : null,
    l = s.olK ? new Float32Array(e).fill(1) : null,
    u = e > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let f = 0,
    h = 0;
  for (const p of t) {
    p.attributes.normal || p.computeVertexNormals();
    const M = p.attributes.position,
      b = p.attributes.normal,
      x = p.attributes.uv,
      S = p.attributes.vcol,
      k = p.attributes.olN,
      A = p.attributes.olK,
      g = M.count;
    for (let m = 0; m < g; m++) {
      const $ = f + m;
      ((o[$ * 3] = M.getX(m)),
        (o[$ * 3 + 1] = M.getY(m)),
        (o[$ * 3 + 2] = M.getZ(m)),
        (a[$ * 3] = b.getX(m)),
        (a[$ * 3 + 1] = b.getY(m)),
        (a[$ * 3 + 2] = b.getZ(m)),
        r && x && ((r[$ * 2] = x.getX(m)), (r[$ * 2 + 1] = x.getY(m))),
        c && S && ((c[$ * 3] = S.getX(m)), (c[$ * 3 + 1] = S.getY(m)), (c[$ * 3 + 2] = S.getZ(m))));
      const G = k || b;
      (i && ((i[$ * 3] = G.getX(m)), (i[$ * 3 + 1] = G.getY(m)), (i[$ * 3 + 2] = G.getZ(m))),
        l && A && (l[$] = A.getX(m)));
    }
    if (p.index) {
      const m = p.index.array;
      for (let $ = 0; $ < m.length; $++) u[h + $] = m[$] + f;
      h += m.length;
    } else {
      for (let m = 0; m < g; m++) u[h + m] = f + m;
      h += g;
    }
    f += g;
  }
  const d = new A0();
  return (
    d.setAttribute('position', new Q(o, 3)),
    d.setAttribute('normal', new Q(a, 3)),
    r && d.setAttribute('uv', new Q(r, 2)),
    c && d.setAttribute('vcol', new Q(c, 3)),
    i && d.setAttribute('olN', new Q(i, 3)),
    l && d.setAttribute('olK', new Q(l, 1)),
    d.setIndex(new Q(u, 1)),
    d
  );
}
function tw(t, e) {
  const n = t.attributes.position,
    s = t.attributes.uv,
    o = new Float32Array(n.count * 3);
  for (let a = 0; a < n.count; a++)
    o.set(e(n.getX(a), n.getY(a), n.getZ(a), s ? s.getX(a) : 0, s ? s.getY(a) : 0), a * 3);
  return (t.setAttribute('vcol', new Q(o, 3)), t);
}
function Bn(t) {
  t.computeBoundingBox();
  const e = t.attributes.position,
    n = t.boundingBox,
    s = n.max.y - n.min.y || 1,
    o = new Float32Array(e.count * 2);
  for (let a = 0; a < e.count; a++)
    ((o[a * 2] = (Math.atan2(e.getX(a), e.getZ(a)) / ua + 1) % 1),
      (o[a * 2 + 1] = (e.getY(a) - n.min.y) / s));
  return (t.setAttribute('uv', new Q(o, 2)), t);
}
const ew = (t, e) => (
  t.setAttribute('olK', new Q(new Float32Array(t.attributes.position.count).fill(e), 1)),
  t
);
function Yt(t, e, n, s, o, a = {}) {
  const c = new le(t, !1, 'centripetal').getSpacedPoints(s),
    i = [],
    l = [],
    u = [],
    f = [],
    h = P(0, 0, 0),
    d = P(0, 0, 0),
    p = P(0, 0, 0),
    M = a.centre || P(0, 0, 0),
    b = o + 1,
    x = a.uvU ?? 1;
  let S = 0;
  for (let g = 0; g <= s; g++) {
    const m = g / s;
    (g && (S += c[g].distanceTo(c[g - 1])),
      h.subVectors(c[Math.min(s, g + 1)], c[Math.max(0, g - 1)]).normalize(),
      a.up ? d.copy(typeof a.up == 'function' ? a.up(m) : a.up) : d.subVectors(c[g], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(0, 1, 0).addScaledVector(h, -h.y),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const $ = e(m),
      G = n(m);
    for (let N = 0; N <= o; N++) {
      const Y = (N / o) * ua - xt / 2,
        K = Math.cos(Y) * $,
        Z = Math.sin(Y) * G + (a.off ? a.off(m) : 0);
      if (
        (i.push(c[g].x + p.x * K + d.x * Z, c[g].y + p.y * K + d.y * Z, c[g].z + p.z * K + d.z * Z),
        l.push((N / o) * x, S),
        a.col && u.push(...a.col(m, Y)),
        g < s && N < o)
      ) {
        const H = g * b + N,
          D = H + b;
        f.push(H, D, H + 1, H + 1, D, D + 1);
      }
    }
  }
  const k = (g, m, $, G) => {
    m < 0 ? h.subVectors(c[1], c[0]).normalize() : h.subVectors(c[s], c[s - 1]).normalize();
    const N = i.length / 3;
    (i.push(c[g].x + h.x * m * $, c[g].y + h.y * m * $, c[g].z + h.z * m * $),
      l.push(0.5 * x, G),
      a.col && u.push(...a.col(g ? 1 : 0, 0)));
    for (let Y = 0; Y < o; Y++) {
      const K = g * b + Y;
      m < 0 ? f.push(N, K, K + 1) : f.push(N, K + 1, K);
    }
  };
  (k(0, -1, a.root ?? 0.002, 0), k(s, 1, a.tip ?? 0, S));
  const A = new A0();
  return (
    A.setAttribute('position', new F(i, 3)),
    A.setAttribute('uv', new F(l, 2)),
    a.col && A.setAttribute('vcol', new F(u, 3)),
    A.setIndex(f),
    W3(A)
  );
}
function qc(t, e, n, s = {}) {
  const o = [],
    a = [],
    r = [],
    c = [],
    i = P(0, 0, 0);
  for (let h = 0; h <= n; h++) {
    const d = h / n;
    for (let p = 0; p <= e; p++) {
      const M = p / e;
      (t(s.closedU && p === e ? 0 : M, d, i),
        o.push(i.x, i.y, i.z),
        a.push(M * (s.su ?? 1), d * (s.sv ?? 1)),
        s.col && r.push(...s.col(M, d, i)));
    }
  }
  let l = !!s.flip;
  if (s.inside) {
    const h = P(0, 0, 0),
      d = P(0, 0, 0),
      p = P(0, 0, 0);
    (t(0.5, 0.5, h),
      t(0.5 + 0.5 / e, 0.5, d),
      t(0.5, 0.5 + 0.5 / n, p),
      (l = P(0, 0, 0).crossVectors(p.sub(h), d.sub(h)).dot(h.clone().sub(s.inside)) < 0));
  }
  const u = e + 1;
  for (let h = 0; h < n; h++)
    for (let d = 0; d < e; d++) {
      const p = h * u + d,
        M = p + u;
      l ? c.push(p, p + 1, M, p + 1, M + 1, M) : c.push(p, M, p + 1, p + 1, M, M + 1);
    }
  const f = new A0();
  return (
    f.setAttribute('position', new F(o, 3)),
    f.setAttribute('uv', new F(a, 2)),
    s.col && f.setAttribute('vcol', new F(r, 3)),
    f.setIndex(c),
    W3(f)
  );
}
function nw(t, e) {
  const n = t.attributes.position,
    s = t.index.array;
  for (let o = 0; o < s.length; o += 3)
    if (
      (An.fromBufferAttribute(n, s[o]),
      mo.fromBufferAttribute(n, s[o + 1]).sub(An),
      sa.fromBufferAttribute(n, s[o + 2]).sub(An),
      b1.crossVectors(mo, sa),
      b1.dot(An.sub(e)) < 0)
    ) {
      const a = s[o + 1];
      ((s[o + 1] = s[o + 2]), (s[o + 2] = a));
    }
  return t;
}
function Jc(t, e, n, s, o = {}) {
  const a = o.inside,
    r = e.length,
    c = n.length,
    i = [],
    l = [],
    u = [],
    f = [],
    h = P(0, 0, 0),
    d = P(0, 0, 0),
    p = P(0, 0, 0),
    M = P(0, 0, 0),
    b = 0.001;
  for (let g = 0; g < 2; g++)
    for (const m of n)
      for (const $ of e)
        (t($, m, h),
          g &&
            (t(Math.min(1, $ + b), m, d),
            t(Math.max(0, $ - b), m, p),
            d.sub(p),
            t($, Math.min(1, m + b), p),
            t($, Math.max(0, m - b), M),
            p.sub(M),
            M.crossVectors(d, p).normalize(),
            M.dot(An.copy(h).sub(a)) > 0 && M.negate(),
            h.addScaledVector(M, s)),
          i.push(h.x, h.y, h.z),
          l.push($ * (o.su ?? 1), m * (o.sv ?? 1)),
          o.col && u.push(...o.col($, m, g)));
  const x = (g, m) => m * r + g,
    S = (g, m) => r * c + m * r + g,
    k = (g, m, $, G) => f.push(g, m, $, m, G, $);
  for (let g = 0; g < c - 1; g++)
    for (let m = 0; m < r - 1; m++)
      (k(x(m, g), x(m + 1, g), x(m, g + 1), x(m + 1, g + 1)),
        k(S(m, g), S(m, g + 1), S(m + 1, g), S(m + 1, g + 1)));
  for (let g = 0; g < c - 1; g++)
    (k(x(0, g), x(0, g + 1), S(0, g), S(0, g + 1)),
      k(x(r - 1, g), S(r - 1, g), x(r - 1, g + 1), S(r - 1, g + 1)));
  for (let g = 0; g < r - 1; g++)
    (k(x(g, c - 1), x(g + 1, c - 1), S(g, c - 1), S(g + 1, c - 1)),
      k(x(g, 0), S(g, 0), x(g + 1, 0), S(g + 1, 0)));
  const A = new A0();
  return (
    A.setAttribute('position', new F(i, 3)),
    A.setAttribute('uv', new F(l, 2)),
    o.col && A.setAttribute('vcol', new F(u, 3)),
    A.setIndex(f),
    nw(A, a),
    A.computeVertexNormals(),
    A
  );
}
function v5(t, e, n, s, o) {
  const r = new le(
      e.map(([k, A]) => P(k, A, 0)),
      !1,
      'centripetal',
    ).getSpacedPoints(o),
    c = [],
    i = [],
    l = [],
    u = P(0, 0, 0),
    f = P(0, 0, 0),
    h = P(0, 0, 0),
    d = P(0, 0, 0),
    p = P(0, 0, 0);
  for (let k = 0; k <= o; k++) {
    const A = r[k],
      g = r[Math.max(0, k - 1)],
      m = r[Math.min(o, k + 1)];
    if (
      (Ja(t, A.x, A.y, h),
      t(A.x, A.y, u),
      u.addScaledVector(h, s),
      t(m.x, m.y, f),
      t(g.x, g.y, d),
      d.subVectors(f, d).normalize(),
      p
        .crossVectors(h, d)
        .normalize()
        .multiplyScalar(n(k / o) / 2),
      c.push(u.x - p.x, u.y - p.y, u.z - p.z, u.x + p.x, u.y + p.y, u.z + p.z),
      i.push(h.x, h.y, h.z, h.x, h.y, h.z),
      k)
    ) {
      const $ = k * 2;
      l.push($ - 2, $ - 1, $, $ - 1, $ + 1, $);
    }
  }
  const M = new A0();
  (M.setAttribute('position', new F(c, 3)), M.setAttribute('normal', new F(i, 3)), M.setIndex(l));
  const b = M.attributes.position,
    x = M.index.array,
    S = M.attributes.normal;
  for (let k = 0; k < x.length; k += 3)
    if (
      (An.fromBufferAttribute(b, x[k]),
      mo.fromBufferAttribute(b, x[k + 1]).sub(An),
      sa.fromBufferAttribute(b, x[k + 2]).sub(An),
      b1.crossVectors(mo, sa),
      b1.x * S.getX(x[k]) + b1.y * S.getY(x[k]) + b1.z * S.getZ(x[k]) < 0)
    ) {
      const A = x[k + 1];
      ((x[k + 1] = x[k + 2]), (x[k + 2] = A));
    }
  return M;
}
function Ja(t, e, n, s) {
  return (
    t(e + 0.002, n, An),
    t(e - 0.002, n, mo),
    An.sub(mo),
    t(e, n + 0.002, mo),
    t(e, n - 0.002, sa),
    mo.sub(sa),
    s.crossVectors(An, mo).normalize()
  );
}
const s2 = new Kt(),
  ow = new Kt(),
  a2 = P(0, 0, 0),
  r2 = P(0, 0, 0),
  sw = P(1, 1, 1),
  V5 = P(0, 0, 1);
function aw(t, e, n, s = 0, o = 0, a = sw) {
  return (
    Ja(t, e, n, r2),
    t(e, n, a2),
    a2.addScaledVector(r2, s),
    s2.setFromUnitVectors(V5, r2),
    o && s2.multiply(ow.setFromAxisAngle(V5, o)),
    new Qa().compose(a2, s2, a)
  );
}
function c2(t, e, n, s = {}) {
  return Yt(
    t,
    (o) =>
      (e * (0.75 + 0.35 * Math.sin(o * xt * 0.9)) * (1 - 0.55 * o) + 0.004) *
      (1 + 0.22 * Math.sin(o * 31 + (s.ph || 0))),
    () => 0.007,
    n,
    4,
    {
      up: s.up || P(0, 0, 1),
      tip: s.tip ?? 0.03,
      col: (o) => {
        const a = 0.62 + 0.5 * Ht(0, 0.7, o);
        return [a, a, a * 0.92];
      },
    },
  );
}
function i2(t, e, n, s = 0, o = 5) {
  const a = [];
  for (let r = 0; r <= o; r++) {
    const c = r / o;
    a.push(
      P(
        t.x + n.x * c * e + Math.sin(c * 7 + s) * 0.025 * c,
        t.y - c * e,
        t.z + n.z * c * e + Math.cos(c * 6 + s) * 0.02 * c,
      ),
    );
  }
  return a;
}
const _c = 0.41,
  hr = 0.41 * 0.94,
  Pc = 0.41 * 0.96;
function rw(t) {
  const e = t.y / hr,
    n = t.z / Pc,
    s = Ht(-0.18, -1, e),
    o = Ht(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.2 + 0.1 * o) * s), n > 0)) {
    const a = Ht(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.19);
    ((t.z += 0.025 * a), (t.y -= 0.03 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * s * Ht(0.2, -0.7, n)), (t.y -= 0.075 * s), t);
}
function cw(t, e) {
  const n = Math.abs(t),
    s = 0.05 + 0.08 * Math.max(0, n - 0.05);
  let o = 0.026 * Cs(e - s, 0.03) * Ht(0.33, 0.2, n);
  return (
    (o -= 0.055 * r1(n - 0.15, e + 0.03, 0.085, 0.055)),
    (o += 0.032 * r1(n - 0.245, e + 0.1, 0.07, 0.035)),
    (o -= 0.05 * r1(n - 0.2, e + 0.21, 0.075, 0.07)),
    (o += 0.016 * Cs(t, 0.024) * Ht(0.03, -0.03, e) * Ht(-0.15, -0.09, e)),
    (o += 0.034 * r1(t, e + 0.12, 0.028, 0.034)),
    (o -= 0.006 * r1(t, e + 0.22, 0.08, 0.012)),
    (o += 0.02 * r1(t, e + 0.35, 0.06, 0.04)),
    o
  );
}
const G5 = P(0, 0, 0);
function F3(t, e, n, s) {
  (s.set(t * _c, e * hr, n * Pc), rw(s));
  const o = Ht(0.2, 0.65, n);
  if (o > 0) {
    const a = cw(s.x, s.y) * o;
    (G5.set(t / _c, e / hr, n / Pc).normalize(), s.addScaledVector(G5, a));
  }
  return s;
}
function qn(t, e, n) {
  const s = Math.max(-0.999, Math.min(0.999, t / _c)),
    o = Math.max(-0.999, Math.min(0.999, e / hr));
  return F3(s, o, Math.sqrt(Math.max(4e-4, 1 - s * s - o * o)), n);
}
function iw() {
  return it('head', () => pe([N7(n0(26, 14), n0(19, 10), (t, e, n) => F3(t, e, n, P(0, 0, 0)).toArray())]));
}
const qo = [
  [0.44, 0.1],
  [0.445, 0.16],
  [0.43, 0.23],
  [0.395, 0.3],
  [0.34, 0.36],
  [0.27, 0.415],
  [0.19, 0.465],
  [0.11, 0.5],
  [0.045, 0.52],
  [0, 0.525],
];
function ml(t) {
  for (let e = 0; e < qo.length - 1; e++) {
    const [n, s] = qo[e],
      [o, a] = qo[e + 1];
    if (t <= a) return n + (o - n) * Math.max(0, (t - s) / (a - s));
  }
  return 0;
}
const js = 0.97,
  lw = () => it('helm', () => Nc(qo, n0(24, 12), (t, e, n) => [t, e, n * js], !0)),
  uw = () =>
    it('helmBand', () =>
      Nc(
        [
          [0.437, 0.07],
          [0.468, 0.08],
          [0.474, 0.16],
          [0.462, 0.18],
          [0.44, 0.185],
        ],
        n0(28, 12),
        (t, e, n) => [t, e, n * js],
        !0,
      ));
function hw() {
  return it('helmRibs', () => {
    const t = [];
    for (let e = 0; e < 6; e++) {
      const n = xt / 6 + (e * xt) / 3,
        s = me(0.2, 0.5, n0(7, 4)).map((o) => {
          const a = ml(o) + 0.004;
          return P(Math.sin(n) * a, o, Math.cos(n) * a * js);
        });
      t.push(
        Yt(
          s,
          (o) => 0.019 * (1 - 0.5 * o),
          () => 0.01,
          n0(6, 3),
          3,
          { centre: P(0, 0.1, 0), tip: 0.01 },
        ),
      );
    }
    return pe(t);
  });
}
const fw = 6;
function U3(t) {
  const e = P(t * 0.4, 0.26, -0.12),
    n = P(t * 0.3, 0.55, 0.78).normalize(),
    s = P(t * 0.9, 0.42, -0.42);
  s.addScaledVector(n, -s.dot(n)).normalize();
  const o = new _().crossVectors(n, s).normalize();
  o.y > 0 && o.negate();
  const a = n.clone().multiplyScalar(-1),
    r = 0.86;
  return (c, i, l) => {
    const u =
        ((0.26 * (1 - c) + 0.12) * (0.5 + 0.5 * Math.sin(xt * Math.min(1, 0.2 + c * 0.95))) + 0.02) *
        (1 - 0.3 * Math.pow(Math.abs(Math.sin(c * xt * 4.5 + 0.5)), 6) * i * i),
      f = 1,
      h = c * r,
      d = 0.16 * c * c;
    return (
      l
        .copy(e)
        .addScaledVector(s, h)
        .addScaledVector(o, u * i * (1 - (1 - f) * i * i) - 0.03)
        .addScaledVector(P(0, 0, -1), d * 0.4 * (0.3 + i))
        .addScaledVector(P(0, 1, 0), 0.08 * c * c)
        .addScaledVector(a, 0.03 * Math.sin(xt * i)),
      l
    );
  };
}
function dw() {
  return it('fins', () =>
    pe(
      [-1, 1].map((t) =>
        Jc(U3(t), me(0, 1, n0(14, 8)), me(0, 1, n0(4, 3)), 0.014, {
          inside: P(0, 0.1, 0),
          su: 3,
          sv: 1,
          col: (n, s, o) => {
            const a = Math.pow(Math.abs(Math.cos(n * xt * fw)), 10) * Ht(0, 0.3, n),
              r = 0.9 + 0.1 * Ht(0, 0.5, s);
            return [r + 1.9 * a * (1 - 0.5 * s), r + 1.2 * a * (1 - 0.5 * s), r + 1 * a * (1 - 0.5 * s)];
          },
        }),
      ),
    ));
}
function pw() {
  return it('finSpines', () => {
    const t = [];
    for (const e of [-1, 1]) {
      const n = U3(e),
        s = me(0, 1, n0(10, 5)).map((o) => n(o, 0, P(0, 0, 0)).add(P(0, 0.006, 0)));
      t.push(
        Yt(
          s,
          (o) => 0.02 * (1 - 0.6 * o) + 0.004,
          (o) => 0.017 * (1 - 0.6 * o) + 0.004,
          n0(10, 5),
          n0(6, 4),
          { centre: P(0, 0, 0), tip: 0.05 },
        ),
      );
    }
    return pe(t);
  });
}
function Mw() {
  return it('crest', () => {
    const t = new dr();
    (t.moveTo(-0.11, -0.03),
      t.lineTo(0.11, -0.03),
      t.lineTo(0.1, 0),
      t.bezierCurveTo(0.09, 0.05, 0.04, 0.09, 0, 0.08),
      t.bezierCurveTo(-0.03, 0.075, -0.035, 0.035, -0.005, 0.03),
      t.bezierCurveTo(0.02, 0.028, 0.03, 0.045, 0.02, 0.055),
      t.bezierCurveTo(0.06, 0.04, 0.03, -0.005, -0.02, 0.005),
      t.bezierCurveTo(-0.07, 0.015, -0.1, 0.03, -0.11, 0),
      t.lineTo(-0.11, -0.03));
    let e = new Mr(t, {
      depth: 0.016,
      bevelEnabled: I.LV === 2,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 1,
      curveSegments: n0(7, 3),
    });
    (e.deleteAttribute('normal'), e.deleteAttribute('uv'), (e = C3(e)));
    const n = e.attributes.position;
    for (let s = 0; s < n.count; s++) {
      const o = n.getX(s),
        a = n.getY(s) + 0.16,
        r = n.getZ(s),
        c = ml(a) * js + 0.012 + r;
      n.setXYZ(s, o, a, Math.sqrt(Math.max(0, c * c - o * o)));
    }
    return (e.computeVertexNormals(), Bn(e));
  });
}
function C3(t) {
  const e = t.attributes.position,
    n = new Map(),
    s = [],
    o = [];
  for (let r = 0; r < e.count; r++) {
    const c =
      Math.round(e.getX(r) * 1e4) + ',' + Math.round(e.getY(r) * 1e4) + ',' + Math.round(e.getZ(r) * 1e4);
    let i = n.get(c);
    (i === void 0 && ((i = s.length / 3), n.set(c, i), s.push(e.getX(r), e.getY(r), e.getZ(r))), o.push(i));
  }
  const a = new A0();
  return (a.setAttribute('position', new F(s, 3)), a.setIndex(o), a);
}
const Z5 = 0.82;
function j3(t, e, n) {
  const s = Z5 + t * (ua - 2 * Z5),
    o = 0.09 - 0.25 * e,
    a = 0.446 + 0.035 * e * e + 0.01 * e;
  return n.set(Math.sin(s) * a, o, Math.cos(s) * a * js);
}
function mw() {
  return it('aventail', () =>
    Jc(j3, me(0, 1, n0(22, 10)), me(0, 1, n0(3, 2)), 0.022, {
      inside: P(0, 0.1, 0),
      su: 1,
      sv: 1,
      col: (t, e, n) => {
        const s = n ? 0.72 : 0.75 + 0.25 * Ht(0, 0.35, e);
        return [s, s, s];
      },
    }));
}
function bw() {
  return it('aventailHem', () => {
    const t = me(0, 1, n0(24, 10)).map((e) => j3(e, 1, P(0, 0, 0)).add(P(0, -0.004, 0)));
    for (const e of t) {
      const n = 1 + 0.012 / Math.hypot(e.x, e.z / js);
      ((e.x *= n), (e.z *= n));
    }
    return Yt(
      t,
      () => 0.016,
      () => 0.018,
      n0(24, 10),
      n0(5, 4),
      { centre: P(0, 0.5, 0), root: 0.01, tip: 0.01 },
    );
  });
}
const l2 = (t, e, n) => {
  const s = Math.cos(e);
  return P(Math.sin(t) * s * (_c + n), Math.sin(e) * (hr + n) + 0.012, Math.cos(t) * s * (Pc + n));
};
function ww() {
  return it('hair', () => {
    const t = [];
    t.push(
      qc(
        (n, s, o) => {
          const a = -xt + n * ua,
            r = Math.pow(Math.max(0, Math.cos(a)), 2),
            c = -0.1 + 0.45 * r + 0.05 * Math.sin(a * 11) * r,
            i = c + (xt / 2 - c) * s;
          return o.copy(l2(a, i, 0.022));
        },
        n0(16, 10),
        n0(3, 3),
        { inside: P(0, 0, 0), su: 6, sv: 1 },
      ),
    );
    const e = [];
    for (const n of [-1, 1])
      for (const [s, o, a, r] of [
        [0.72, 0.6, 0.075, 0.3],
        [0.95, 0.66, 0.08, 1.2],
      ]) {
        const c = l2(n * s, 0.18, 0.02),
          i = [];
        for (let l = 0; l <= 5; l++) {
          const u = l / 5,
            f = 0.04 + 0.04 * u;
          i.push(
            P(
              c.x + n * f * Math.sin(s) + n * Math.sin(u * 5 + r) * 0.012,
              c.y - u * o,
              c.z + Math.cos(s) * f + 0.03 * u,
            ),
          );
        }
        e.push(
          Yt(
            i,
            (l) => a * (1 - 0.7 * Math.pow(l, 1.3)) + 0.004,
            (l) => 0.026 * (1 - 0.5 * l),
            n0(9, 5),
            4,
            {
              up: P(n * Math.sin(s), 0, Math.cos(s)),
              tip: 0.04,
              col: (l) => {
                const u = 1 + 0.9 * Cs(l - 0.2, 0.12);
                return [u * 0.9, u, u * 1.1];
              },
            },
          ),
        );
      }
    for (let n = 0; n < 0; n++) {
      const s = (n / 3) * 2 - 1,
        o = xt + s * 0.75,
        a = l2(o, -0.2, 0.02),
        r = [];
      for (let c = 0; c <= 4; c++) {
        const i = c / 4;
        r.push(P(a.x * (1 + 0.15 * i), a.y - i * 0.55, a.z * (1 + 0.25 * i) - 0.04 * i));
      }
      e.push(
        Yt(
          r,
          (c) => 0.1 * (1 - 0.65 * c) + 0.005,
          (c) => 0.03,
          n0(7, 4),
          4,
          {
            up: P(Math.sin(o), 0, Math.cos(o)),
            tip: 0.05,
            col: (c) => {
              const i = 1 + 0.5 * Cs(c - 0.15, 0.15);
              return [i * 0.9, i, i * 1.1];
            },
          },
        ),
      );
    }
    for (const [n, s, o] of [
      [-0.05, -0.1, 0.2],
      [0.2, 0.27, 0.26],
    ]) {
      const a = [];
      for (let r = 0; r <= 5; r++) {
        const c = r / 5,
          i = 0.16 - c * o,
          l = n + (s - n) * c;
        a.push(qn(l, i, P(0, 0, 0)).add(P(0, 0, 0.018 + 0.012 * (1 - c))));
      }
      e.push(
        Yt(
          a,
          (r) => 0.03 * (1 - 0.75 * r) + 0.004,
          () => 0.012,
          n0(7, 4),
          4,
          { up: P(0, 0.2, 1), tip: 0.03 },
        ),
      );
    }
    return pe([P7(t[0]), ...e.map((n) => ew(n, 0.7))]);
  });
}
const Do = 1.2,
  gw = 2.24,
  D2 = 1.5,
  B5 = 1.15,
  q3 = 0.4 + (0.4 - 0.06) * (D2 - 1),
  z5 = -q3 + 0.012,
  Y5 = 0.3 * Do,
  xw = 0.5 * Do;
function bl(t, e, n) {
  const s = t * ua,
    o = Ht(0.2, -1, Math.cos(s)),
    a = Math.pow(Math.abs(Math.sin(s * 6.5 + 0.4)), 3) * (0.65 + 0.35 * Math.sin(s * 2.3 + 1)),
    r = -z5 - 0.07 + 0.04 * o,
    c = r + 0.09 * a * Ht(0.65, 1, e),
    i = (Y5 + (xw - Y5) * Math.pow(e, 0.9)) * (1 + 0.05 * Math.sin(s * 9 + 0.5) * e) + 0.02 * o * e,
    l = Math.max(z5 + 0.01, 0.06 - e * c);
  return n.set(Math.sin(s) * i, l, Math.cos(s) * i * Je);
}
function Sw() {
  return it('skirt', () =>
    qc(bl, n0(40, 24), n0(5, 3), {
      closedU: !0,
      inside: P(0, -0.1, 0),
      su: 6,
      sv: 2,
      col: (t, e) => {
        const n = 1 - 0.35 * Ht(0.35, 1, e);
        return [n * 0.92, n, n * 1.04];
      },
    }));
}
function Lw() {
  return it('skirtHem', () => {
    const t = n0(40, 24),
      e = [],
      n = P(0, 0, 0);
    for (let s = 0; s < t; s++) (bl(s / t, 1, n), e.push(n.clone()));
    return (
      e.push(e[0].clone()),
      Yt(
        e,
        () => 0.018,
        () => 0.014,
        t,
        3,
        { centre: P(0, 0.06, 0), uvU: 1 },
      )
    );
  });
}
function $w() {
  return it('frontEdge', () => {
    const t = P(0, 0, 0),
      e = me(0, 0.97, n0(8, 4)).map((n) => (bl(0.035 + 0.01 * n, n, t), t.clone().multiplyScalar(1.025)));
    return Yt(
      e,
      () => 0.04,
      () => 0.012,
      n0(8, 4),
      4,
      { centre: P(0, 0, -0.3), tip: 0.01, root: 0.01 },
    );
  });
}
const K2 = [
  [0.12, 0.32, -0.26],
  [0.24, 0.7, -0.46],
  [0.42, 1.14, -0.44],
  [0.58, 1.5, -0.18],
  [0.72, 1.66, 0.2],
  [0.82, 1.58, 0.56],
  [0.86, 1.4, 0.84],
];
function Rw() {
  return it('stalk', () => {
    const t = K2.map(([n, s, o]) => P(n, s, o)),
      e = 13;
    return Yt(
      t,
      (n) => (0.034 * (1 - 0.55 * n) + 0.01) * (1 + 0.22 * Math.pow(Math.abs(Math.sin(n * xt * e)), 8)),
      (n) => (0.032 * (1 - 0.55 * n) + 0.01) * (1 + 0.22 * Math.pow(Math.abs(Math.sin(n * xt * e)), 8)),
      n0(30, 18),
      n0(5, 5),
      {
        centre: P(0.1, 0.9, 0),
        tip: 0.02,
        col: (n) => {
          const s = 0.7 + 0.3 * Ht(0, 0.6, n) - 0.12 * Math.pow(Math.abs(Math.cos(n * xt * e)), 8);
          return [s, s, s * 0.95];
        },
      },
    );
  });
}
function Xw() {
  return it('stalkMount', () =>
    pe([
      Hc(
        Bn(
          cn(
            [
              [0, 0.03],
              [0.09, 0.025],
              [0.11, 0.01],
              [0.11, -0.01],
              [0, -0.012],
            ],
            n0(14, 8),
          ),
        ),
        [0.12, 0.32, -0.255],
        [xt / 2 + 0.25, 0, 0],
      ),
      Hc(
        Bn(
          cn(
            [
              [0.042, -0.04],
              [0.056, -0.03],
              [0.056, 0.03],
              [0.042, 0.04],
            ],
            n0(10, 6),
          ),
        ),
        [0.15, 0.39, -0.3],
        [-0.5, 0, -0.35],
      ),
    ]));
}
function kw() {
  return it('lanternFrame', () => {
    const t = [];
    (t.push(Hc(new aa(0.03, 0.009, 4, n0(10, 6)), [0, -0.02, 0], [0, xt / 2, 0])),
      t.push(Ji([0, -0.045, 0], [0, -0.1, 0], 0.01, 5)));
    const e = cn(
      [
        [0, -0.08],
        [0.03, -0.085],
        [0.07, -0.11],
        [0.12, -0.14],
        [0.15, -0.135],
        [0.14, -0.155],
        [0, -0.155],
      ],
      6,
    );
    {
      const n = e.attributes.position;
      for (let s = 0; s < n.count; s++) {
        const o = n.getX(s),
          a = n.getZ(s),
          r = Math.hypot(o, a);
        r > 0.11 && n.setY(s, n.getY(s) + 0.03 * Ht(0.11, 0.15, r));
      }
      e.computeVertexNormals();
    }
    t.push(e);
    for (let n = 0; n < 6; n++) {
      const s = (n / 6) * ua,
        o = Math.sin(s) * 0.112,
        a = Math.cos(s) * 0.112;
      t.push(
        Ji([o, -0.15, a], [o * 1.12, -0.28, a * 1.12], 0.011, 4),
        Ji([o * 1.12, -0.28, a * 1.12], [o, -0.41, a], 0.011, 4),
      );
    }
    return (
      t.push(
        cn(
          [
            [0, -0.4],
            [0.12, -0.405],
            [0.125, -0.43],
            [0.08, -0.45],
            [0, -0.455],
          ],
          6,
        ),
      ),
      t.push(
        cn(
          [
            [0, -0.45],
            [0.03, -0.46],
            [0.02, -0.5],
            [0, -0.53],
          ],
          n0(8, 5),
        ),
      ),
      pe(t.map((n) => (n.attributes.uv || Bn(n), n)))
    );
  });
}
function yw() {
  return it('lanternLight', () =>
    cn(
      [
        [0, -0.15],
        [0.1, -0.155],
        [0.118, -0.2],
        [0.124, -0.28],
        [0.118, -0.36],
        [0.1, -0.405],
        [0, -0.41],
      ],
      6,
    ));
}
const Aw = 1.86;
function Tw() {
  return it('haft', () =>
    Bn(
      cn(
        [
          [0, -0.62],
          [0.034, -0.61],
          [0.036, 0.3],
          [0.038, 1.1],
          [0.034, 1.24],
          [0, 1.25],
        ],
        n0(10, 6),
      ),
    ));
}
function Ew() {
  return it('haftFit', () =>
    pe([
      Bn(
        cn(
          [
            [0, -0.74],
            [0.012, -0.73],
            [0.04, -0.66],
            [0.05, -0.64],
            [0.048, -0.6],
            [0.036, -0.59],
          ],
          n0(10, 6),
        ),
      ),
      ...[0.15, -0.14, 0.62].map((t) =>
        Bn(
          cn(
            [
              [0.036, t - 0.03],
              [0.047, t - 0.02],
              [0.05, t],
              [0.047, t + 0.02],
              [0.036, t + 0.03],
            ],
            n0(10, 6),
          ),
        ),
      ),
      Bn(
        cn(
          [
            [0.034, 1.16],
            [0.052, 1.18],
            [0.06, 1.22],
            [0.048, 1.25],
            [0.056, 1.28],
            [0.07, 1.31],
            [0.06, 1.34],
            [0.03, 1.35],
          ],
          n0(12, 6),
        ),
      ),
    ]));
}
function vw() {
  return it('grip', () =>
    Bn(
      cn(
        [
          [0.036, -0.11],
          [0.042, -0.1],
          [0.043, 0.1],
          [0.036, 0.11],
        ],
        n0(10, 6),
      ),
    ));
}
function Vw() {
  return it('prongs', () => {
    const t = [],
      e = me(-1, 1, n0(12, 6)).map((n) => P(n * 0.2, 1.33 + 0.05 * n * n - 0.012 * Math.cos(n * xt * 2), 0));
    t.push(
      Yt(
        e,
        () => 0.028,
        () => 0.022,
        n0(12, 6),
        n0(6, 4),
        { up: P(0, 0, 1), root: 0.02, tip: 0.02 },
      ),
    );
    for (const n of [-1, 1]) {
      const s = [P(n * 0.2, 1.37, 0), P(n * 0.25, 1.47, 0), P(n * 0.24, 1.6, 0), P(n * 0.19, 1.71, 0)];
      (t.push(
        Yt(
          s,
          (o) => 0.026 * (1 - 0.45 * o),
          (o) => 0.02 * (1 - 0.4 * o),
          n0(10, 5),
          n0(6, 4),
          { up: P(0, 0, 1), tip: 0.11 },
        ),
      ),
        t.push(
          Yt(
            [P(n * 0.212, 1.74, 0), P(n * 0.235, 1.69, 0), P(n * 0.26, 1.65, 0)],
            (o) => 0.018 * (1 - 0.7 * o),
            () => 0.012,
            4,
            4,
            { up: P(0, 0, 1), tip: 0.04 },
          ),
        ));
    }
    t.push(
      Yt(
        [P(0, 1.3, 0), P(0, 1.5, 0), P(0, 1.72, 0)],
        (n) => 0.03 * (1 - 0.3 * n),
        (n) => 0.022,
        n0(8, 4),
        n0(6, 4),
        { up: P(0, 0, 1), tip: 0.15 },
      ),
    );
    for (const n of [-1, 1])
      t.push(
        Yt(
          [P(n * 0.02, 1.78, 0), P(n * 0.05, 1.73, 0), P(n * 0.075, 1.69, 0)],
          (s) => 0.018 * (1 - 0.7 * s),
          () => 0.012,
          4,
          4,
          { up: P(0, 0, 1), tip: 0.04 },
        ),
      );
    return pe(
      t.map((n) =>
        tw(n, (s, o) => {
          const a = 0.82 + 0.18 * Ht(1.35, 1.75, o);
          return [a, a, a];
        }),
      ),
    );
  });
}
function Gw() {
  return it('tridentKelp', () =>
    pe([
      c2(i2(P(-0.17, 1.34, 0.02), 0.42, P(-0.05, 0, 0), 0.7, 6), 0.045, n0(10, 5), {
        up: P(0, 0, 1),
        ph: 0.7,
      }),
      c2(i2(P(0.15, 1.34, -0.02), 0.3, P(0.06, 0, 0), 2.1, 5), 0.04, n0(8, 4), { up: P(0, 0, 1), ph: 2.1 }),
      c2(i2(P(0, 1.31, 0.03), 0.22, P(0, 0, 0.1), 3.3, 4), 0.035, n0(6, 4), { up: P(0, 0, 1), ph: 3.3 }),
    ]));
}
const Ic = 1.3,
  J3 = -0.14,
  wl = [
    [0.2, 1.5, 0.085],
    [0.52, 1, 0.08],
    [0.82, 0.85, 0.075],
  ];
function O2(t) {
  let e = 0;
  for (const [n, , s] of wl) e = Math.max(e, Cs(t - n, s));
  return e;
}
function Q3(t) {
  let e = 1.05 + 0.04 * Math.sin(t * xt * 13 + 0.4);
  for (const [n, s, o] of wl) e += s * Cs(t - n, o * 1.25);
  return e;
}
const H5 = new _();
function fr(t, e, n) {
  const s = (t - 0.5) * 2 * Ic,
    o = Q3(t),
    a = O2(t),
    r = 0.6,
    c = 0.36 + 0.78 * Ht(0.05, r, e);
  if ((n.set(Math.sin(s) * c, -0.02 + (Math.min(e, r) / r) * o * 0.62, -Math.cos(s) * c * 0.9 + J3), e > r)) {
    const i = (e - r) / (1 - r),
      l = (0.8 + 1.7 * a) * i,
      u = (o * 0.42) / (0.8 + 1.7 * a);
    (H5.set(-Math.sin(s) * 0.75, 0, Math.cos(s) * 0.75 + 0.45).normalize(),
      (n.y += u * Math.sin(l)),
      n.addScaledVector(H5, u * (1 - Math.cos(l))),
      (n.x += Math.sin(s) * 0.12 * i));
  }
  return n;
}
function Zw() {
  return it('mantle', () =>
    qc(fr, n0(32, 14), n0(13, 6), {
      inside: P(0, 0.9, 0.5),
      su: 4,
      sv: 3,
      col: (t, e) => {
        const n = 1 + 0.14 * Math.sin(t * xt * 17 + 2 * e) * (1 - e),
          s = (0.34 + 1.75 * Math.pow(Ht(0.3, 1, e), 1.6)) * n;
        return [s * 0.86, s, s * 0.97];
      },
    }));
}
function Bw() {
  return it('foam', () => {
    const t = n0(44, 20),
      e = P(0, 0, 0);
    P(0, 0, 0);
    const n = me(0.01, 0.99, t).map((o) => fr(o, 1, e).clone()),
      s = [
        Yt(
          n,
          (o) => 0.085 + 0.095 * O2(0.01 + 0.98 * o) + 0.02 * Math.pow(Math.abs(Math.sin(o * xt * 13)), 2),
          (o) => 0.07 + 0.06 * O2(0.01 + 0.98 * o),
          t,
          n0(5, 4),
          { centre: P(0, 1, 0.2), root: 0.04, tip: 0.04 },
        ),
      ];
    return (
      wl.forEach(([o], a) => {
        for (const r of [-0.035, 0, 0.035]) {
          const c = fr(o + r, 1, e).clone(),
            i = 0.16 + (0.1 * ((a * 3 + (r > 0 ? 2 : r < 0 ? 1 : 0)) % 3)) / 2,
            l = [c.clone(), c.clone().add(P(0, -i * 0.45, 0.03)), c.clone().add(P(0, -i, 0.02))];
          s.push(
            Yt(
              l,
              (u) => 0.045 * (1 - 0.7 * u) + 0.008,
              (u) => 0.035 * (1 - 0.6 * u) + 0.006,
              n0(4, 3),
              3,
              { up: P(0, 0, 1), tip: 0.035 },
            ),
          );
        }
      }),
      pe(s)
    );
  });
}
function zw() {
  return it('foamBack', () => {
    const t = P(0, 0, 0),
      e = [],
      n = (a, r) => {
        const c = (a - 0.5) * 2 * Ic;
        return P(Math.sin(c) * r, 0, -Math.cos(c) * r);
      },
      s = (a) => {
        const r = (a - 0.5) * 2 * Ic;
        return P(Math.cos(r), 0, Math.sin(r) * 0.9).normalize();
      };
    for (const [a, r, c] of [
      [0.13, 0.3, 0.05],
      [0.21, 0.16, 0.06],
      [0.36, 0.34, 0.04],
      [0.51, 0.2, 0.055],
      [0.66, 0.32, 0.04],
      [0.81, 0.2, 0.05],
      [0.92, 0.36, 0.035],
    ]) {
      const i = me(r, 0.6, n0(7, 3)).map((l) =>
        fr(a + 0.012 * Math.sin(l * 8 + a * 20), l, t)
          .clone()
          .add(n(a, 0.016)),
      );
      e.push(
        Yt(
          i,
          () => 0.001,
          (l) => c * (0.25 + 0.75 * Math.pow(l, 0.7)),
          n0(7, 3),
          2,
          { up: s(a), root: 0, tip: 0.04 },
        ),
      );
    }
    const o = me(0.04, 0.96, n0(26, 12)).map((a) =>
      fr(a, Math.min(0.55, (0.6 * (0.55 + 0.03 * Math.sin(a * xt * 6))) / (0.62 * Q3(a))), t)
        .clone()
        .add(n(a, 0.018)),
    );
    return (
      e.push(
        Yt(
          o,
          () => 0.001,
          (a) => 0.03 + 0.012 * Math.sin(a * xt * 11),
          n0(26, 12),
          2,
          { up: P(0, 1, 0), root: 0, tip: 0 },
        ),
      ),
      pe(e)
    );
  });
}
const W2 = -0.02,
  tf = -0.42;
function Yw(t, e, n) {
  const s = (t - 0.5) * 2 * Ic,
    o = 0.36 + 0.2 * e,
    a = Math.pow(Math.abs(Math.sin(t * xt * 5.5 + 0.7)), 3),
    r = e * (1 + 0.16 * a * Ht(0.7, 1, e)),
    c = Math.max(-0.47, W2 - r * 0.5);
  return n.set(Math.sin(s) * o, c - W2, -Math.cos(s) * o * 0.9 + J3 - 0.55 * r * r - tf);
}
function Hw() {
  return it('train', () =>
    qc(Yw, n0(16, 10), n0(4, 3), {
      inside: P(0, 0.3, 0.6),
      su: 4,
      sv: 2,
      col: (t, e) => {
        const n = 0.42 - 0.08 * e;
        return [n * 0.9, n, n];
      },
    }));
}
function Nw() {
  return it('helmCrest', () => {
    const e = Jc(
      (n, s, o) => {
        const a = n * 2 - 1,
          r = qo[qo.length - 1][1] - (qo[qo.length - 1][1] - 0.24) * a * a,
          c = -Math.sign(a) * ml(r) * js * Math.min(1, Math.abs(a) * 3);
        o2.set(0, r - 0.12, c * 1).normalize();
        const i = Math.pow(Math.abs(Math.cos(n * xt * 6)), 4),
          l = (0.05 + 0.3 * Math.pow(Math.sin(xt * Math.min(1, n * 1.15)), 0.8)) * (0.78 + 0.22 * i);
        return o.set(0, r - 0.01 + o2.y * l * s, c - 0.01 * Math.sign(a) + o2.z * l * s - 0.05 * s * s);
      },
      me(0, 1, n0(24, 10)),
      me(0, 1, n0(3, 2)),
      0.024,
      {
        inside: P(-1, 0.4, 0),
        su: 3,
        sv: 1,
        col: (n, s, o) => {
          const a = Math.pow(Math.abs(Math.cos(n * xt * 6)), 8),
            r = (0.86 + 0.14 * s) * (1 - 0.12 * a * (1 - s));
          return [r, r, r * 0.97];
        },
      },
    );
    return (e.translate(0.012, 0, 0), e);
  });
}
function _w() {
  return it('beard', () => {
    const t = [],
      e = P(0, 0, 0);
    for (const s of [-1, 1]) {
      const o = qn(s * 0.03, -0.215, P(0, 0, 0));
      (Ja(qn, s * 0.03, -0.215, e), o.addScaledVector(e, 0.012));
      const a = qn(s * 0.1, -0.25, P(0, 0, 0));
      (Ja(qn, s * 0.1, -0.25, e), a.addScaledVector(e, 0.016));
      const r = [
        o,
        a,
        P(s * 0.15, -0.36, a.z - 0.02),
        P(s * 0.17, -0.48, a.z - 0.03),
        P(s * 0.16, -0.6, a.z - 0.02),
      ];
      t.push(
        Yt(
          r,
          (c) => 0.032 * (1 - 0.55 * c) + 0.009 + 0.01 * Math.sin(xt * c),
          (c) => 0.018,
          n0(12, 6),
          4,
          {
            up: P(0, 0, 1),
            tip: 0.05,
            col: (c) => {
              const i = 1 + 0.6 * Cs(c - 0.3, 0.15);
              return [i * 0.9, i, i * 0.95];
            },
          },
        ),
      );
    }
    const n = qn(0, -0.355, P(0, 0, 0));
    return (
      Ja(qn, 0, -0.355, e),
      n.addScaledVector(e, 0.004),
      t.push(
        Yt(
          [
            n,
            n.clone().add(P(0, -0.08, 0.02)),
            n.clone().add(P(0, -0.17, 0.035)),
            n.clone().add(P(0.005, -0.3, 0.03)),
          ],
          (s) => 0.06 * (1 - 0.7 * s) + 0.006,
          (s) => 0.026 * (1 - 0.5 * s),
          n0(8, 4),
          4,
          { up: P(0, 0, 1), tip: 0.06 },
        ),
      ),
      pe(t)
    );
  });
}
function Pw() {
  const t = new dr();
  return (
    t.moveTo(-0.11, -0.03),
    t.lineTo(0.11, -0.03),
    t.lineTo(0.1, 0),
    t.bezierCurveTo(0.09, 0.05, 0.04, 0.09, 0, 0.08),
    t.bezierCurveTo(-0.03, 0.075, -0.035, 0.035, -0.005, 0.03),
    t.bezierCurveTo(0.02, 0.028, 0.03, 0.045, 0.02, 0.055),
    t.bezierCurveTo(0.06, 0.04, 0.03, -0.005, -0.02, 0.005),
    t.bezierCurveTo(-0.07, 0.015, -0.1, 0.03, -0.11, 0),
    t.lineTo(-0.11, -0.03),
    t
  );
}
function Iw() {
  return it('badgeWave', () => {
    let t = new Mr(Pw(), { depth: 0.008, bevelEnabled: !1, curveSegments: n0(7, 3) });
    (t.deleteAttribute('normal'), t.deleteAttribute('uv'), (t = C3(t)));
    const e = t.attributes.position;
    for (let n = 0; n < e.count; n++) {
      const s = e.getX(n) * 0.95,
        o = 0.225 + e.getY(n) * 1.05,
        a = e.getZ(n),
        r = Oa(o, Do) * Je;
      e.setXYZ(n, s, o, Math.sqrt(Math.max(0, r * r - s * s * Je * Je)) + 0.032 + a);
    }
    return (t.computeVertexNormals(), Bn(t));
  });
}
const Dw = oo({
    SRX: -0.32,
    SRZ: 0.36,
    ERX: -0.95,
    WR: 0.12,
    SLX: 0.02,
    SLZ: 0.2,
    ELX: -0.4,
    BX: 0.04,
    HX: 0.06,
    LRZ: 0.06,
    LLZ: 0.06,
  }),
  Kw = oo({
    SRX: -2.5,
    SRZ: 0.3,
    ERX: -0.9,
    WR: 0.9,
    SLX: -1.2,
    SLZ: -0.1,
    ELX: -0.6,
    TY: -0.55,
    HY: 0.35,
    BX: -0.12,
    BY: 0.02,
    LRX: 0.3,
    LLX: -0.3,
  }),
  Ow = oo({
    SRX: -1.45,
    SRZ: 0.05,
    ERX: -0.05,
    WR: 1.75,
    SLX: -1.25,
    SLZ: -0.3,
    ELX: -0.15,
    TY: 0.45,
    HY: -0.35,
    HX: -0.05,
    BX: 0.3,
    BF: 0.22,
    BY: -0.12,
    LRX: -0.75,
    KR: 0.6,
    LLX: 0.5,
    KL: 0.15,
  }),
  Ww = oo({
    SRX: -1.4,
    SRZ: -0.75,
    ERX: -1.2,
    WR: 1.55,
    TY: -0.8,
    HY: 0.5,
    SLX: -0.3,
    SLZ: 0.6,
    BX: 0.04,
    LRX: 0.3,
    LLX: -0.3,
  }),
  Fw = oo({
    SRX: -1.45,
    SRZ: 1.3,
    ERX: -0.06,
    WR: 1.55,
    TY: 0.65,
    HY: -0.3,
    SLX: 0.3,
    SLZ: 0.8,
    BX: 0.16,
    BF: 0.1,
    BY: -0.06,
    LRX: 0.4,
    LLX: -0.4,
  }),
  Uw = oo({
    SRX: -2.95,
    SRZ: 0.12,
    ERX: -0.15,
    WR: -0.15,
    SLX: -2.7,
    SLZ: -0.15,
    ELX: -0.45,
    HX: -0.4,
    BX: -0.16,
    TX: -0.08,
    BY: 0.04,
    LRZ: 0.14,
    LLZ: 0.14,
  }),
  Cw = oo({
    SRX: -1.25,
    SRZ: -0.05,
    ERX: -0.08,
    WR: 2.45,
    SLX: -1.1,
    SLZ: -0.3,
    ELX: -0.3,
    HX: 0,
    BX: 0.42,
    TX: 0.12,
    BY: -0.15,
    LRX: -0.45,
    LLX: -0.45,
    KR: 0.62,
    KL: 0.62,
    LRZ: 0.3,
    LLZ: 0.3,
  }),
  jw = {
    atk: [Kw, Ow],
    atk2: [Ww, Fw],
    cast: oo({
      SLX: -1.55,
      SLZ: -0.12,
      ELX: -0.1,
      SRX: -0.4,
      SRZ: 0.36,
      ERX: -0.9,
      WR: 0.1,
      BX: 0.1,
      BF: 0.06,
      HX: -0.12,
      TY: -0.2,
      LRX: -0.3,
      KR: 0.3,
      LLX: 0.2,
    }),
    castUp: [Uw, Cw],
    spin: oo({
      SRZ: 1.4,
      SRX: 0,
      ERX: -0.05,
      WR: 1.57,
      SLZ: 1.2,
      SLX: 0.1,
      ELX: -0.3,
      BX: 0.06,
      LRZ: 0.16,
      LLZ: 0.16,
      KR: 0.25,
      KL: 0.25,
    }),
    dash: oo({
      BX: 0.5,
      BY: -0.12,
      BF: 0.2,
      HX: -0.4,
      TX: 0.1,
      SRX: -1.1,
      SRZ: 0.15,
      ERX: -0.3,
      WR: 1.6,
      SLX: 0.9,
      SLZ: 0.35,
      ELX: -0.2,
      LRX: -0.85,
      KR: 0.75,
      LLX: 0.85,
      KL: 0.35,
    }),
    hit: I7,
  };
function qw(t) {
  const e = I.LV,
    n = e === 2,
    s = z7({
      scale: gw,
      tw: Do,
      top: a1,
      legs: { thigh: t2, shin: t2, foot: T5, sole: t2, thick: 1.05 },
      arms: { upper: a1, shoulder: a1, forearm: a1, hand: D7, thick: 1.12, wide: !0, lining: X5 },
      face: { none: !0, skin: k5 },
      headGeo: iw,
    }),
    { M: o, torso: a, head: r, rig: c } = s,
    i = o.t(F7),
    l = o.t(y5),
    u = o.t(e2),
    f = o.t(Ea),
    h = o.t(U7),
    d = o.t(k5),
    p = o.t(K7),
    M = $5(...J7);
  ((r.children[0].userData.gloss = 0.3),
    (s.hipR.scale.y = D2),
    (s.hipL.scale.y = D2),
    (a.scale.y = B5),
    (s.neck.scale.y = 1 / B5),
    a.add(
      ft(
        I.blendTo(
          st(
            it('neck', () =>
              Nc(
                [
                  [0.07, 0.38],
                  [0.066, 0.44],
                  [0.062, 0.5],
                  [0.06, 0.56],
                  [0, 0.6],
                ],
                n0(12, 6),
                (Z, H, D) => [Z, H, D * 0.9 - 0.006],
              )),
            d,
            { outline: !1 },
          ),
          s.neck,
          (Z, H) => Ht(0.43, 0.53, H),
        ),
        0.3,
      ),
    ));
  {
    const Z = [];
    for (const H of [-1, 1]) {
      const D = new C();
      (aw(qn, H * 0.15, -0.035, -0.008, H * 0.3).decompose(D.position, D.quaternion, D.scale),
        D.add(st(S5(1, n0(10, 8), n0(6, 6)), L5(O7), { outline: !1, scale: [0.092, 0.05, 0.022] })),
        D.add(
          st(S5(1, n0(10, 8), n0(6, 6)), $5(...q7), {
            outline: !1,
            cast: !1,
            pos: [-H * 0.006, -0.008, 0.012],
            scale: [0.054, 0.015, 0.02],
          }),
        ),
        r.add(D),
        Z.push(D));
    }
    s.eyes = Z;
  }
  (r.add(
    st(
      it('ink', () =>
        pe(
          [-1, 1]
            .flatMap((Z) => [
              v5(
                qn,
                [
                  [Z * 0.05, 0.035],
                  [Z * 0.13, 0.065],
                  [Z * 0.22, 0.075],
                  [Z * 0.28, 0.06],
                ],
                (H) => 0.034 * (1 - 0.45 * H) + 0.006,
                0.008,
                n0(8, 4),
              ),
            ])
            .concat([
              v5(
                qn,
                [
                  [-0.115, -0.262],
                  [-0.05, -0.256],
                  [0, -0.255],
                  [0.05, -0.256],
                  [0.115, -0.262],
                ],
                (Z) => 0.009 * (0.6 + 0.4 * Math.sin(xt * Z)),
                0.004,
                n0(8, 4),
              ),
            ]),
        )),
      L5(W7),
      { outline: !1 },
    ),
  ),
    r.add(Ue(Ta(ft(st(_w(), o.t(2371626), { outline: Yo }), 0.6), 0.7), 'hair', [3, 3], 0.5)),
    r.add(Ue(Ta(ft(st(ww(), p, { outline: Yo }), 0.65), 0.8), 'hair', [8, 2], 0.5)));
  const b = oc(new C());
  (r.add(b),
    b.position.set(0, -0.005, -0.01),
    b.add(Ze(ft(st(lw(), o.t(T5), { outline: s1 }), 0.55), 'engrave', [6, 6], 0.25, e2)),
    b.add(Ue(ft(st(uw(), u, { outline: Qi() }), 0.8), 'border', [n0(10, 8), 1], 0.6, A5)),
    n && b.add(ft(st(hw(), u, { outline: !1 }), 0.8)),
    b.add(Ze(ft(st(Nw(), l, { outline: s1 }), 0.45), 'engrave', [3, 2], 0.2)),
    b.add(Ue(ft(st(Mw(), o.t(y5), { outline: !1 }), 0.6), 'engrave', [3, 3], 0.3)),
    b.add(Ze(Ta(ft(st(dw(), i, { outline: Yo }), 0.45), 0.6), 'leather', [3, 2], 0.2)),
    b.add(ft(st(pw(), l, { outline: !1 }), 0.5)),
    b.add(Ue(ft(st(mw(), f, { outline: s1 }), 0.5), 'lamellar', [4, 1], 0.55, e2)),
    n && b.add(ft(st(bw(), u, { outline: !1 }), 0.8)),
    Ze(a.children[0], 'brocade', [4, 4], 0.3),
    _7(s, Ea, 0.07));
  for (const Z of a.children.slice(-2)) Z.isMesh && Ta(ft(Z, 0.3), 0.6);
  for (const Z of [s.shR, s.shL])
    for (const H of Z.children) H.isMesh && H.geometry.attributes.uv && Ze(H, 'brocade', [4, 4], 0.3);
  for (const Z of [s.elR, s.elL])
    for (const H of Z.children)
      H.isMesh &&
        H.geometry.attributes.uv &&
        H.material.color &&
        H.material.color.getHex() === a1 &&
        Ze(H, 'brocade', [4, 4], 0.3);
  const x = st(Sw(), o.t(a1, { side: $e }), { outline: s1 });
  (c.add(Ze(ft(x, 0.45), 'brocade', [4, 4], 0.3)),
    (s.skirt = x),
    c.add(ft(st(Lw(), o.t(X5), { outline: !1 }), 0.5)),
    c.add(Ze(ft(st($w(), f, { outline: !1 }), 0.4), 'twill', [1, 8], 0.4)),
    a.add(
      Ze(
        ft(
          st(
            it('belt', () => {
              const Z = Oa(0.04, Do) + 0.012;
              return Nc(
                [
                  [Z - 0.01, -0.03],
                  [Z + 0.016, -0.026],
                  [Z + 0.022, 0.03],
                  [Z + 0.016, 0.085],
                  [Z - 0.01, 0.09],
                ],
                n0(30, 12),
                (H, D, J) => [H, D, J * Je],
                !0,
              );
            }),
            o.t(E5),
            { outline: !1 },
          ),
          0.6,
        ),
        'leather',
        [8, 2],
        0.5,
      ),
    ),
    a.add(
      Ue(
        ft(
          st(
            it('plaque', () => {
              const Z = (Oa(0.04, Do) + 0.04) * Je;
              return pe([
                Bn(
                  Hc(
                    cn(
                      [
                        [0, 0.022],
                        [0.06, 0.02],
                        [0.08, 0.008],
                        [0.082, -0.004],
                        [0, -0.004],
                      ],
                      n0(16, 8),
                    ),
                    [0, 0.03, Z],
                    [xt / 2, 0, 0],
                  ),
                ),
              ]);
            }),
            u,
            { outline: !1 },
          ),
          0.8,
        ),
        'engrave',
        [3, 3],
        0.5,
        A5,
      ),
    ),
    a.add(
      Ue(
        ft(
          st(
            it('badge', () =>
              Jc(
                (Z, H, D) => {
                  const J = 0.13 + H * 0.2,
                    b0 = (Z - 0.5) * 0.24,
                    e0 = Oa(J, Do) * Je;
                  return D.set(b0, J, Math.sqrt(Math.max(0, e0 * e0 - b0 * b0 * Je * Je)) + 0.02);
                },
                me(0, 1, n0(6, 3)),
                me(0, 1, n0(6, 3)),
                0.012,
                { inside: P(0, 0.25, 0), su: 1, sv: 1 },
              )),
            o.t(Ea),
            { outline: Qi() },
          ),
          0.4,
        ),
        'lattice',
        [3, 3],
        0.25,
      ),
    ),
    a.add(ft(st(Iw(), l, { outline: !1 }), 0.5)),
    a.add(
      ft(
        st(
          it('badgeRim', () => {
            const Z = [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1],
                [0, 0],
              ].map(([D, J]) => {
                const b0 = 0.13 + J * 0.2,
                  e0 = (D - 0.5) * 0.24,
                  S0 = Oa(b0, Do) * Je;
                return P(e0, b0, Math.sqrt(Math.max(0, S0 * S0 - e0 * e0 * Je * Je)) + 0.03);
              }),
              H = [];
            for (let D = 0; D < 4; D++)
              for (let J = 0; J < 4; J++) H.push(Z[D].clone().lerp(Z[D + 1], J / 4));
            return (
              H.push(Z[4].clone()),
              pe(
                [0, 1, 2, 3].map((D) =>
                  Yt(
                    H.slice(D * 4, D * 4 + 5),
                    () => 0.012,
                    () => 0.008,
                    4,
                    4,
                    { centre: P(0, 0.23, 0), root: 0.012, tip: 0.012 },
                  ),
                ),
              )
            );
          }),
          l,
          { outline: !1 },
        ),
        0.5,
      ),
    ));
  for (const Z of [s.handR, s.handL]) for (const H of Z.children) H.isMesh && ft(H, 0.3);
  for (const Z of [s.kneeR, s.kneeL]) for (const H of Z.children) H.isMesh && ft(H, 0.45);
  (a.add(Ze(ft(st(Zw(), o.t(Ea, { side: $e }), { outline: s1 }), 0.6), 'silk', [4, 4], 0.3)),
    a.add(ft(st(Bw(), o.t(15134952), { outline: Qi() }), 0.5)),
    a.add(ft(st(zw(), o.t(14215392, { side: $e }), { outline: !1 }), 0.4)));
  const S = oc(new C());
  (S.position.set(0, W2, tf),
    a.add(S),
    S.add(Ze(ft(st(Hw(), o.t(Ea, { side: $e }), { outline: s1 }), 0.6), 'silk', [4, 3], 0.3)));
  const k = oc(new C());
  (k.position.set(0.12, 0.32, -0.26), a.add(k));
  const A = (Z) => Z.clone().translate(-0.12, -0.32, 0.26);
  (k.add(
    ft(
      st(
        it('stalkL', () => A(Rw())),
        o.t(11050116),
        { outline: Yo },
      ),
      0.45,
    ),
  ),
    a.add(Ue(ft(st(Xw(), u, { outline: !1 }), 0.8), 'engrave', [3, 3], 0.4)));
  const g = K2[K2.length - 1],
    m = oc(new C());
  (m.position.set(g[0] - 0.12, g[1] - 0.32, g[2] + 0.26), k.add(m));
  const $ = new C();
  ($.scale.setScalar(1.8),
    m.add($),
    $.add(Ue(ft(st(kw(), u, { outline: Yo }), 0.8), 'engrave', [3, 3], 0.4)),
    $.add(st(yw(), M, { outline: !1, cast: !1 })));
  const G = new At();
  (G.position.set(0, -0.28, 0), $.add(G));
  const N = new C();
  (s.handR.add(N),
    (s.weaponR = N),
    N.add(Ze(ft(st(Tw(), o.t(C7), { outline: Yo }), 0.5), 'wood', [2, 6], 0.35)),
    N.add(Ze(ft(st(vw(), o.t(E5), { outline: !1 }), 0.4), 'leather', [5, 5], 0.5)),
    N.add(Ue(ft(st(Ew(), u, { outline: !1 }), 0.8), 'engrave', [3, 2], 0.45)),
    N.add(Ue(ft(st(Vw(), o.t(j7), { outline: Yo }), 0.9), 'engrave', [2, 2], 0.25)),
    n && N.add(Ue(Ta(ft(st(Gw(), h, { outline: !1 }), 0.6), 0.6), 'leather', [2, 4], 0.3)));
  const Y = new At();
  (Y.position.set(0, Aw, 0), N.add(Y));
  const K = new At();
  return (
    K.position.set(0, 0.26, 0.28),
    a.add(K),
    Object.assign(s.anchors, { weaponTip: Y, chest: K, lantern: G }),
    (s.joints = [b, k, m, S]),
    s.sec.push((Z) => {
      const H = Z.time + Z.seed,
        D = Q7(Z),
        J = Z.act ? Z.actT / Z.actDur : 0,
        b0 = n2(Z, 'attack', 0.1, 0.8) + n2(Z, 'attack2', 0.1, 0.8),
        e0 = n2(Z, 'cast', 0.12, 0.9),
        S0 = Z.act === 'castUp' ? jo(0, 0.2, J) * (1 - jo(0.76, 0.84, J)) : 0,
        O = Z.act === 'castUp' ? jo(0.76, 0.84, J) * (1 - jo(0.9, 1, J)) : 0;
      (k.rotation.set(
        Math.sin(H * 0.9) * 0.025 + b0 * 0.22 + e0 * 0.3 - S0 * 0.3 + O * 0.45 - Z.P[2] * 0 + D * -0.12,
        0,
        Math.sin(H * 0.7) * 0.02,
      ),
        R5(
          m,
          s.spinG,
          0.92,
          Math.sin(H * 1.3) * 0.12 - D * 0.5 - b0 * 0.35 + O * 0.6,
          Math.sin(H * 0.9 + 1) * 0.08,
        ),
        $.scale.setScalar(1.8 * (1 + 0.12 * S0 + 0.08 * e0)),
        R5(
          S,
          s.spinG,
          0.85,
          0.02 + D * 0.35 + Math.sin(H * 1.4) * 0.025 + Math.sin(H * 9) * 0.04 * D,
          Math.sin(H * 1.1) * 0.02,
        ));
    }),
    Y7(s, {
      styleObj: jw,
      radius: 1.45,
      holdR: !0,
      runHz: 1.2,
      stride: 0.6,
      lean: 0.8,
      bob: 1,
      kMul: 0.95,
      deadLift: 0.35,
      rest: Dw,
      opts: t,
      key:
        'adm2_drowned' +
        (globalThis.__CHIBI_ITEMS ? '|tally' + (globalThis.__adTally = (globalThis.__adTally || 0) + 1) : ''),
      pelvisY: q3,
      statureFixed: !0,
    })
  );
}
function Jw(t = {}) {
  return (I.begin(t), qw(t));
}
const Sg = {
  gateWater: { who: 'water', make: ld },
  gateMountain: { who: 'mountain', make: w4 },
  gateThunder: { who: 'thunder', make: Xp },
  gateWind: { who: 'wind', make: V6 },
  gateFire: { who: 'fire', make: W8 },
  gateEarth: { who: 'earth', make: hm },
  gateLake: { who: 'lake', make: vb },
  gateHeaven: { who: 'heaven', make: B7 },
  tideAdmiral: { who: 'admiral', make: Jw },
};
export { Sg as LEADS };
