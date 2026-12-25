import {
  V as E,
  G as j,
  Q as le,
  as as ot,
  T as be,
  d as Hr,
  j as E0,
  k as $0,
  m as Xe,
  l as W,
  g as i1,
  B as fa,
  D as xe,
  t as Zl,
  b as br,
  C as Fc,
  i as wr,
  E as gr,
  bj as vl,
  ad as er,
  aE as Yl,
  P as _l,
  c as J2,
  az as su,
  e as Hl,
} from './three.module-DmVVhVvg.js';
import { K as T } from './chibi-yW9gdNv3.js';
import { make as X2 } from './oniBosses-CDY_R8Nt.js';
import { make as au } from './inkBosses-fBdKFe7t.js';
import { make as k2 } from './inkChiefs-DqZUMvhK.js';
import { make as zl } from './oniChiefs-DvjIxpQq.js';
import './toon-mYFpz2Z5.js';
import './BufferGeometryUtils-Da9MWot5.js';
import './crowd-CNJqra3Q.js';
const {
    buildBiped: Il,
    finish: Kl,
    geo: Nl,
    xf: re,
    part: v0,
    sph: Ye,
    gem: zm,
    sg: Im,
    revolve: ru,
    K: en,
    basic: Qr,
    basicHDR: tc,
    J: xa,
    outlineThin: qe,
    outlineMed: Sa,
    torsoR: cu,
    blendKeys: Pl,
    TORSO_SZ: iu,
    gl: rt,
    ss: Dt,
    pt: Ge,
    ptRaw: Km,
    olk: Q2,
    tintRatio: $2,
    shapedSphere: eo,
    hangDown: Dl,
  } = T,
  lt = Math.PI,
  Hn = lt * 2,
  U = (t, e) => (T.LV === 2 ? t : e),
  z0 = (t, e) => {
    const n = Nl('og15|' + t, e);
    return (n.name || (n.name = 'og15|' + t), n);
  },
  J = (t, e, n) => new E(t, e, n),
  ti = (t, e) => Math.sign(t) * Math.pow(Math.abs(t), e),
  ei = (t, e, n) => Math.exp(-(((t - e) / n) ** 2)),
  Pe = (t, e, n) => t + (e - t) * n,
  oa = (t, e, n) => [Pe(t[0], e[0], n), Pe(t[1], e[1], n), Pe(t[2], e[2], n)],
  Cc = (t, e, n) => {
    const o = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return o * o * (3 - 2 * o);
  },
  Ol = 15985362,
  uu = 15250492,
  nr = 13621474,
  Fl = 9082275,
  y2 = 15024170,
  Cl = 11085338,
  Ul = 16747082,
  Wl = 1512220,
  ql = 5114896,
  jl = 16315106,
  so = 3237336,
  ni = 5278192,
  Jl = 1982364,
  Ql = 15920868,
  t3 = [1.6, 1.05, 0.18],
  e3 = [1.55, 0.6, 0.16],
  n3 = [1.9, 1, 0.36];
new E();
new E();
new E();
new E();
function A2(t) {
  t.computeVertexNormals();
  const e = t.attributes.position,
    n = t.attributes.normal,
    o = new Map();
  for (let s = 0; s < e.count; s++) {
    const a =
      Math.round(e.getX(s) * 2e4) + ',' + Math.round(e.getY(s) * 2e4) + ',' + Math.round(e.getZ(s) * 2e4);
    let c = o.get(a);
    (c || ((c = [0, 0, 0, []]), o.set(a, c)),
      (c[0] += n.getX(s)),
      (c[1] += n.getY(s)),
      (c[2] += n.getZ(s)),
      c[3].push(s));
  }
  for (const s of o.values()) {
    if (s[3].length < 2) continue;
    const a = Math.hypot(s[0], s[1], s[2]) || 1;
    for (const c of s[3]) n.setXYZ(c, s[0] / a, s[1] / a, s[2] / a);
  }
  return t;
}
function At(t) {
  let e = 0,
    n = 0,
    o = !1,
    s = !1,
    a = !1;
  for (const M of t)
    ((e += M.attributes.position.count),
      (n += M.index ? M.index.count : M.attributes.position.count),
      (o = o || !!M.attributes.uv),
      (s = s || !!M.attributes.vcol),
      (a = a || !!M.attributes.olK));
  const c = new Float32Array(e * 3),
    r = new Float32Array(e * 3),
    i = o ? new Float32Array(e * 2) : null,
    u = s ? new Float32Array(e * 3).fill(1) : null,
    l = a ? new Float32Array(e).fill(1) : null,
    f = e > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let h = 0,
    d = 0;
  for (const M of t) {
    const m = M.attributes.position,
      b = M.attributes.normal,
      L = M.attributes.uv,
      g = M.attributes.vcol,
      x = M.attributes.olK,
      w = m.count;
    for (let R = 0; R < w; R++) {
      const $ = h + R;
      ((c[$ * 3] = m.getX(R)),
        (c[$ * 3 + 1] = m.getY(R)),
        (c[$ * 3 + 2] = m.getZ(R)),
        b
          ? ((r[$ * 3] = b.getX(R)), (r[$ * 3 + 1] = b.getY(R)), (r[$ * 3 + 2] = b.getZ(R)))
          : (r[$ * 3 + 1] = 1),
        i && L && ((i[$ * 2] = L.getX(R)), (i[$ * 2 + 1] = L.getY(R))),
        u && g && ((u[$ * 3] = g.getX(R)), (u[$ * 3 + 1] = g.getY(R)), (u[$ * 3 + 2] = g.getZ(R))),
        l && x && (l[$] = x.getX(R)));
    }
    if (M.index) {
      const R = M.index.array;
      for (let $ = 0; $ < R.length; $++) f[d + $] = R[$] + h;
      d += R.length;
    } else {
      for (let R = 0; R < w; R++) f[d + R] = h + R;
      d += w;
    }
    h += w;
  }
  const p = new $0();
  return (
    p.setAttribute('position', new E0(c, 3)),
    p.setAttribute('normal', new E0(r, 3)),
    i && p.setAttribute('uv', new E0(i, 2)),
    u && p.setAttribute('vcol', new E0(u, 3)),
    l && p.setAttribute('olK', new E0(l, 1)),
    p.setIndex(new E0(f, 1)),
    p
  );
}
function o3(t, e) {
  const n = t.attributes.position,
    o = t.attributes.uv,
    s = new Float32Array(n.count * 3);
  for (let a = 0; a < n.count; a++)
    s.set(e(n.getX(a), n.getY(a), n.getZ(a), o ? o.getX(a) : 0, o ? o.getY(a) : 0), a * 3);
  return (t.setAttribute('vcol', new E0(s, 3)), t);
}
function zr(t, e, n, o = {}) {
  const s = [],
    a = [],
    c = [],
    r = [],
    i = new E();
  for (let h = 0; h <= n; h++) {
    const d = o.vRows ? o.vRows[h] : h / n;
    for (let p = 0; p <= e; p++) {
      const M = p / e;
      (t(o.closedU && p === e ? 0 : M, d, i),
        s.push(i.x, i.y, i.z),
        a.push(M, d),
        o.col && c.push(...o.col(M, d)));
    }
  }
  let u = !!o.flip;
  if (o.inside) {
    const h = new E(),
      d = new E(),
      p = new E(),
      M = o.vRows ? o.vRows[1] * 0.5 : 0.5 / n;
    (t(0.5, M, h),
      t(0.5 + 0.5 / e, M, d),
      t(0.5, M + 0.25 / n, p),
      (u = new E().crossVectors(p.sub(h), d.sub(h)).dot(h.clone().sub(o.inside)) < 0));
  }
  const l = e + 1;
  for (let h = 0; h < n; h++)
    for (let d = 0; d < e; d++) {
      const p = h * l + d,
        M = p + l;
      u ? r.push(p, p + 1, M, p + 1, M + 1, M) : r.push(p, M, p + 1, p + 1, M, M + 1);
    }
  const f = new $0();
  return (
    f.setAttribute('position', new W(s, 3)),
    f.setAttribute('uv', new W(a, 2)),
    o.col && f.setAttribute('vcol', new W(c, 3)),
    f.setIndex(r),
    A2(f)
  );
}
function Oe(t, e, n, o, s, a = {}) {
  const r = new Xe(t, !1, 'centripetal').getSpacedPoints(o),
    i = [],
    u = [],
    l = [],
    f = [],
    h = new E(),
    d = new E(),
    p = new E(),
    M = a.centre || new E(),
    m = a.sq ?? 1,
    b = s + 1;
  for (let x = 0; x <= o; x++) {
    const w = x / o;
    (h.subVectors(r[Math.min(o, x + 1)], r[Math.max(0, x - 1)]).normalize(),
      a.up ? d.copy(a.up) : d.subVectors(r[x], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(0, 1, 0).addScaledVector(h, -h.y),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const R = e(w),
      $ = n(w),
      Y = a.off ? a.off(w) : 0;
    for (let z = 0; z <= s; z++) {
      const _ = (z / s) * Hn,
        X = ti(Math.cos(_), m) * R,
        G = ti(Math.sin(_), m) * $ + Y;
      if (
        (i.push(r[x].x + p.x * X + d.x * G, r[x].y + p.y * X + d.y * G, r[x].z + p.z * X + d.z * G),
        u.push(z / s, w),
        a.col && l.push(...a.col(w, _)),
        x < o && z < s)
      ) {
        const O = x * b + z,
          x0 = O + b;
        f.push(O, x0, O + 1, O + 1, x0, x0 + 1);
      }
    }
  }
  const L = (x, w, R, $) => {
    w < 0 ? h.subVectors(r[1], r[0]).normalize() : h.subVectors(r[o], r[o - 1]).normalize();
    const Y = i.length / 3;
    (i.push(r[x].x + h.x * w * R, r[x].y + h.y * w * R, r[x].z + h.z * w * R),
      u.push(0.5, $),
      a.col && l.push(...a.col($, 0)));
    for (let z = 0; z < s; z++) {
      const _ = x * b + z;
      w < 0 ? f.push(Y, _, _ + 1) : f.push(Y, _ + 1, _);
    }
  };
  (L(0, -1, a.root ?? 0.002, 0), L(o, 1, a.tip ?? 0, 1));
  const g = new $0();
  return (
    g.setAttribute('position', new W(i, 3)),
    g.setAttribute('uv', new W(u, 2)),
    a.col && g.setAttribute('vcol', new W(l, 3)),
    g.setIndex(f),
    A2(g)
  );
}
function lu(t, e) {
  return ru(t, e, 0, Hn, !0);
}
function $n(t, e, n, o = J(0, 1, 0), s = 0) {
  const a = n.clone().normalize(),
    c = new E().crossVectors(o, a);
  (c.lengthSq() < 1e-8 && c.set(1, 0, 0), c.normalize());
  const r = new E().crossVectors(a, c),
    i = new i1().makeBasis(c, r, a);
  return (s && i.multiply(new i1().makeRotationZ(s)), i.setPosition(e), t.clone().applyMatrix4(i));
}
const hu = 0.42,
  E2 = 0.42 * 0.92,
  s3 = 0.42 * 0.96;
function V2(t, e, n, o = new E()) {
  let s = t * hu,
    a = e * E2,
    c = n * s3;
  const r = Dt(-0.02, -0.9, e),
    i = Dt(-0.25, 0.75, n);
  ((s *= 1 + 0.05 * r * (1 - 0.4 * i)),
    (c += 0.15 * r * i * (1 - 0.35 * Dt(0.5, 1, Math.abs(t)))),
    (a -= 0.07 * r * i));
  let u = 0;
  for (const l of [-1, 1])
    ((u -= 0.022 * Math.exp(-(((s - l * 0.15) / 0.1) ** 2) - ((a - 0.025) / 0.075) ** 2) * i),
      (u += 0.022 * Math.exp(-(((s - l * 0.27) / 0.1) ** 2) - ((a + 0.08) / 0.08) ** 2) * i));
  return (n < 0 && (c *= 1 - 0.06 * Dt(0.2, -0.8, e)), o.set(s + t * u, a + e * u, c + n * u));
}
const oi = new E(),
  fs = new E(),
  si = new E(),
  ai = new E();
function ne(t, e, n = 0, o = null) {
  const s = (r, i, u) => {
    const l = r / hu,
      f = i / E2,
      h = Math.sqrt(Math.max(4e-4, 1 - l * l - f * f));
    return V2(l, f, h, u);
  };
  s(t, e, oi);
  const a = 0.004;
  (s(t + a, e, si).sub(s(t - a, e, fs)),
    s(t, e + a, ai).sub(s(t, e - a, fs)),
    fs.crossVectors(si, ai).normalize());
  const c = oi.clone().addScaledVector(fs, n);
  return (o && o.copy(fs), c);
}
const Ao = (t, e) => {
  const n = new E();
  return (ne(t, e, 0, n), n);
};
function a3() {
  return z0('head', () => {
    const t = eo(U(30, 16), U(22, 11), (e, n, o) => V2(e, n, o).toArray(), !0);
    return o3(t, (e, n, o) => {
      const s = 1 - 0.12 * Dt(-0.2, -0.45, n);
      return [s, s, s];
    });
  });
}
function r3() {
  return z0('ears', () =>
    At(
      [-1, 1].map((t) => {
        const e = eo(
          U(9, 6),
          U(7, 4),
          (n, o, s) => {
            const a = Dt(-1, 1, s);
            let c = n * 0.035 * (1 - 0.6 * a),
              r = o * 0.075 * (1 - 0.75 * a ** 1.3) + 0.03 * a * a,
              i = s * 0.1;
            return (n > 0 && (c -= 0.022 * Math.max(0, 1 - (o * o + s * s) * 1.4)), [c, r, i]);
          },
          !0,
        );
        if ((e.rotateY(-lt / 2 + 0.55), e.rotateZ(0.35), t < 0)) {
          e.scale(-1, 1, 1);
          const n = e.index.array;
          for (let o = 0; o < n.length; o += 3) {
            const s = n[o + 1];
            ((n[o + 1] = n[o + 2]), (n[o + 2] = s));
          }
        }
        return (e.translate(t * 0.405, -0.06, -0.03), e.computeVertexNormals(), e);
      }),
    ),
  );
}
function c3() {
  return z0('browRidge', () =>
    At(
      [-1, 1].map((t) => {
        const e = [
          ne(t * 0.035, 0.05, 0),
          ne(t * 0.11, 0.085, 0.012),
          ne(t * 0.2, 0.115, 0.012),
          ne(t * 0.29, 0.13, -0.004),
        ];
        return Oe(
          e,
          (n) => 0.05 * (1 - 0.35 * n) * (0.7 + 0.3 * Math.min(1, n * 5)),
          (n) => 0.03 * (1 - 0.5 * n),
          U(8, 4),
          U(7, 4),
          { centre: J(0, 0, 0), tip: 0.01, sq: 0.8 },
        );
      }),
    ),
  );
}
function i3() {
  return z0('lids', () => {
    const t = [];
    for (const e of [-1, 1]) {
      const n = new E(),
        o = ne(e * 0.15, 0.03, 0, n),
        s = eo(
          U(10, 6),
          U(6, 4),
          (c, r, i) => {
            const u = 0.22 + 0.4 * (e * c),
              l = r >= 0 ? Pe(u, 1.08, r) : u + r * 0.06;
            return [c * 0.095, l * 0.075, i * 0.028 + 0.01];
          },
          !0,
        );
      t.push($n(s, o, n, J(0, 1, 0), e * 0.18));
      const a = Oe(
        [-0.07, -0.035, 0, 0.035, 0.07].map((c) =>
          ne(e * 0.15 + c, 0.03 - 0.06 + 0.012 * (c / 0.07) ** 2 + (0.004 * e * c) / 0.07, 0.006),
        ),
        (c) => 0.004 + 0.008 * Math.sin(lt * c),
        () => 0.006,
        U(5, 3),
        3,
        { centre: J(0, 0, 0) },
      );
      T.LV === 2 && t.push(a);
    }
    return At(t);
  });
}
function u3() {
  return z0('nose', () => {
    const t = ne(0, -0.085, 0),
      e = Ao(0, -0.085),
      n = eo(
        U(14, 8),
        U(9, 6),
        (s, a, c) => {
          const r = s * 0.1 * (1 + 0.25 * Dt(0.1, -0.8, a)),
            i = a * 0.065,
            u = Math.max(-0.2, c) * 0.07 + 0.012;
          return [r, i - 0.01 * Dt(0, -1, a) * (1 - Math.abs(s)), u];
        },
        !0,
      ),
      o = Oe(
        [ne(0, 0.045, -0.004), ne(0, -0.01, 0.012), ne(0, -0.05, 0.03)],
        (s) => 0.03 + 0.02 * s,
        (s) => 0.018 + 0.01 * s,
        U(5, 3),
        U(6, 4),
        { centre: J(0, 0, 0) },
      );
    return At([$n(n, t, e, J(0, 1, 0)), o]);
  });
}
function l3() {
  return z0('nostrils', () =>
    At(
      [-1, 1].map((t) => {
        const e = ne(t * 0.045, -0.12, 0.052),
          n = Ao(t * 0.045, -0.12)
            .add(J(0, -0.9, 0.2))
            .normalize();
        return $n(re(Ye(1, 6, 4), [0, 0, 0], null, [0.022, 0.014, 0.012]), e, n, J(0, 0, 1), 0);
      }),
    ),
  );
}
const Kn = -0.235,
  Ir = 0.15,
  G2 = 0.06,
  or = (t, e = 1, n = 0) =>
    ne(Math.cos(t) * Ir * e, Kn + Math.sin(t) * G2 * e * (Math.sin(t) > 0 ? 0.8 : 1.15), n);
function h3() {
  return z0('maw', () => {
    const t = ne(0, Kn, -0.018),
      e = Ao(0, Kn);
    return $n(re(Ye(1, U(16, 10), U(8, 6)), [0, 0, 0], null, [Ir * 1.02, G2 * 1.05, 0.03]), t, e, J(0, 1, 0));
  });
}
function d3() {
  return z0('lips', () => {
    const t = U(22, 12),
      e = [];
    for (let r = 0; r < t; r++) e.push(or((r / t) * Hn, 1.04, 0.004));
    const n = U(5, 4),
      o = [],
      s = [],
      a = [];
    for (let r = 0; r <= t; r++) {
      const i = (r / t) * Hn,
        u = e[r % t],
        l = e[(r + 1) % t],
        f = e[(r - 1 + t) % t],
        h = new E().subVectors(l, f).normalize(),
        d = Ao(Math.cos(i) * Ir, Kn + Math.sin(i) * G2),
        p = new E().crossVectors(h, d).normalize(),
        M = Math.sin(i) < 0,
        m = M ? 0.026 : 0.019,
        b = M ? 0.03 : 0.024;
      for (let L = 0; L <= n; L++) {
        const g = (L / n) * Hn,
          x = Math.cos(g) * b,
          w = Math.max(-0.3, Math.sin(g)) * m;
        if (
          (o.push(u.x + p.x * x + d.x * w, u.y + p.y * x + d.y * w, u.z + p.z * x + d.z * w),
          s.push(L / n, r / t),
          r < t && L < n)
        ) {
          const R = r * (n + 1) + L,
            $ = R + n + 1;
          a.push(R, R + 1, $, R + 1, $ + 1, $);
        }
      }
    }
    const c = new $0();
    return (c.setAttribute('position', new W(o, 3)), c.setAttribute('uv', new W(s, 2)), c.setIndex(a), A2(c));
  });
}
function f3() {
  return z0('teeth', () => {
    if (T.LV < 2) {
      const n = or(lt / 2, 0.9, -0.004),
        o = Ao(0, Kn + 0.03);
      return $n(new fa(0.2, 0.026, 0.012).translate(0, -0.013, 0), n, o, J(0, 1, 0));
    }
    const t = [],
      e = U(6, 4);
    for (let n = 0; n < e; n++) {
      const o = ((n + 0.5) / e) * 2 - 1,
        s = lt / 2 - o * 0.95,
        a = or(s, 0.92, -0.004),
        c = Ao(Math.cos(s) * Ir * 0.9, Kn + 0.03),
        r = 0.026 * (1 - 0.25 * Math.abs(o)),
        i = 0.03 * (1 - 0.3 * Math.abs(o));
      t.push($n(re(Ye(1, 5, 4), [0, -i * 0.55, 0], null, [r * 0.5, i, 0.012]), a, c, J(0, 1, 0)));
    }
    for (const n of [-1, 1]) {
      const o = lt / 2 + n * (lt / 2 - 0.45),
        s = or(o, 0.95, -0.002);
      t.push(re(new Hr(0.016, 0.06, U(7, 4)), [s.x, s.y - 0.03, s.z], [lt, 0, 0]));
    }
    return At(t);
  });
}
function p3() {
  return z0('tongue', () => {
    const t = ne(0, Kn - 0.032, -0.012),
      e = Ao(0, Kn - 0.03);
    return $n(re(Ye(1, U(12, 6), U(8, 4)), [0, 0, 0], null, [0.085, 0.028, 0.035]), t, e, J(0, 1, 0));
  });
}
const Lr = 0.045;
function du(t) {
  const e = ne(t * 0.125, Kn - 0.05, -0.004);
  return [
    e,
    e.clone().add(J(t * 0.012, 0.075, 0.028)),
    e.clone().add(J(t * 0.04, 0.17, 0.035)),
    e.clone().add(J(t * 0.085, 0.25, 0.012)),
  ];
}
function M3() {
  return z0('tusks', () =>
    At(
      [-1, 1].map((t) =>
        Oe(
          du(t),
          (e) => Lr * (1 - 0.82 * e ** 1.1) * (1 + 0.07 * ei(e, 0.12, 0.04) + 0.05 * ei(e, 0.24, 0.035)),
          (e) => Lr * 0.9 * (1 - 0.82 * e ** 1.1),
          U(10, 5),
          U(7, 5),
          {
            up: J(0, 0, 1),
            tip: 0.03,
            root: 0,
            col: (e) => {
              const n = 0.82 + 0.18 * Dt(0, 0.5, e);
              return [n, n * 0.98, n * 0.93];
            },
          },
        ),
      ),
    ),
  );
}
function m3() {
  return z0('gums', () =>
    At(
      [-1, 1].map((t) => {
        const e = du(t),
          n = Ao(t * 0.125, Kn - 0.05);
        return $n(
          re(Ye(1, U(8, 6), U(5, 4)), [0, 0, 0], null, [Lr * 1.45, Lr * 1.25, 0.03]),
          e[0].clone().addScaledVector(n, 0.004),
          n,
          J(0, 1, 0),
        );
      }),
    ),
  );
}
const fu = (t) => [
  J(t * 0.16, 0.235, 0.22),
  J(t * 0.24, 0.36, 0.27),
  J(t * 0.33, 0.49, 0.25),
  J(t * 0.37, 0.6, 0.15),
  J(t * 0.37, 0.66, 0.08),
];
function b3() {
  return z0('horns', () =>
    At(
      [-1, 1].map((t) =>
        Oe(
          fu(t),
          (e) =>
            0.078 *
            (1 - 0.86 * e ** 1.05) *
            (1 + 0.13 * Math.pow(Math.max(0, Math.sin(e * lt * 7)), 0.6) * (1 - Dt(0.4, 0.66, e))),
          (e) =>
            0.072 *
            (1 - 0.86 * e ** 1.05) *
            (1 + 0.1 * Math.pow(Math.max(0, Math.sin(e * lt * 7)), 0.6) * (1 - Dt(0.4, 0.66, e))),
          U(14, 7),
          U(8, 5),
          {
            up: J(t, 0.3, -0.4),
            tip: 0.035,
            root: 0,
            col: (e, n) => {
              const o = Pe(0.8, 1.04, Dt(0, 0.75, e)),
                s = 1 - 0.2 * Math.max(0, Math.sin(e * lt * 7) * -1) * (1 - Dt(0.4, 0.66, e));
              return [o * s, o * s * 0.98, o * s * 0.94];
            },
          },
        ),
      ),
    ),
  );
}
function w3() {
  return z0('burls', () =>
    At(
      [-1, 1].map((t) => {
        const e = fu(t),
          n = e[1].clone().sub(e[0]).normalize();
        return $n(
          lu(
            [
              [0, -0.03],
              [0.095, -0.03],
              [0.1, -0.005],
              [0.082, 0.018],
              [0.07, 0.02],
              [0, 0.02],
            ].map(([o, s]) => [o, s]),
            U(12, 7),
          ).rotateX(lt / 2),
          e[0].clone().addScaledVector(n, -0.005),
          n,
          J(0, 1, 0),
        );
      }),
    ),
  );
}
const pu = () => $2(Ul, y2),
  T2 = () => $2(Cl, y2);
function Uc(t, e, n, o, s, a, c, r, i, u = 0.35) {
  const l = e.clone().normalize(),
    f = a.clone(),
    h = t.clone().addScaledVector(l, n * 0.3),
    d = l.clone().addScaledVector(f, 0.6).normalize(),
    p = h.clone().addScaledVector(d, n * 0.32),
    M = l.clone().addScaledVector(f, 1.3).normalize(),
    m = p.clone().addScaledVector(M, n * 0.24),
    b = M.clone()
      .addScaledVector(f, -u * 2)
      .normalize(),
    L = m.clone().addScaledVector(b, n * 0.14),
    g = pu(),
    x = T2();
  return Oe(
    [t, h, p, m, L],
    (w) => o * (0.72 + 0.45 * Math.sin(lt * Math.min(1, w * 1.4) * 0.75)) * Math.pow(1 - w, 0.85),
    (w) => s * (1 - 0.65 * w),
    r,
    i,
    {
      centre: c,
      tip: n * 0.05,
      sq: 0.9,
      col: (w) => oa(oa(x, [1, 1, 1], Dt(0, 0.3, w)), g, Dt(0.5, 0.95, w)),
    },
  );
}
function g3(t, e, n, o, s, a) {
  const c = pu(),
    r = T2();
  return Oe(
    t,
    (i) => e * (0.8 + 0.35 * Math.sin(lt * Math.min(1, i * 1.3) * 0.8)) * Math.pow(1 - i, 0.9),
    (i) => n * (1 - 0.6 * i),
    s,
    a,
    { centre: o, tip: 0.02, sq: 0.9, col: (i) => oa(oa(r, [1, 1, 1], Dt(0, 0.3, i)), c, Dt(0.55, 0.95, i)) },
  );
}
function L3() {
  const t = T.LV === 2,
    e = [],
    n = t ? 9 : 7;
  for (let s = 0; s < n; s++) {
    const a = -lt * 0.64 + (s / (n - 1)) * lt * 1.28,
      c = Math.sin(a),
      r = Math.cos(a),
      i = s % 2 === 0 ? 1 : 0.82;
    e.push([
      'crown',
      J(c * 0.29, 0.2 + (1 - Math.abs(c)) * 0.1, -r * 0.2 - 0.02),
      J(c * 0.62, 1, -0.55 - r * 0.2),
      (0.44 + 0.06 * i) * i + 0.04,
      0.13 * (0.85 + 0.15 * i),
      0.05,
      J(c * 0.25, 0.1, -0.9),
    ]);
  }
  e.push(['crown', J(0, 0.33, 0.06), J(0, 1, 0.3), 0.32, 0.11, 0.045, J(0, 0.2, -0.9)]);
  const o = t ? 5 : 3;
  for (let s = 0; s < o; s++) {
    const a = -lt * 0.56 + (s / (o - 1)) * lt * 1.12,
      c = Math.sin(a),
      r = Math.cos(a),
      i = 1 - Math.abs(c),
      u = 1 + 0.08 * i,
      l = (f, h) => J(c * f, h, -r * f);
    e.push([
      'back',
      [l(0.3, 0.25), l(0.405, 0.06), l(0.45, -0.14 * u), l(0.53, -0.25 * u), l(0.6, -0.13 * u)],
      t ? 0.15 : 0.21,
      0.05,
    ]);
  }
  for (const s of [-1, 1])
    e.push([
      'back',
      J(s * 0.36, -0.13, 0.08),
      J(s * 0.85, -0.25, -0.2),
      0.27,
      0.075,
      0.035,
      J(-s * 0.1, 0.7, -0.3),
    ]);
  return e;
}
function ri(t) {
  return z0('mane|' + t, () => {
    const e = J(0, -0.05, -0.02),
      n = U(7, 3),
      o = U(5, 4);
    return At(
      L3()
        .filter((s) => s[0] === t)
        .map(([, s, a, c, r, i, u]) =>
          Array.isArray(s) ? g3(s, a, c, e, n + 1, o) : Uc(s, a, c, r, i, u, e, n, o),
        ),
    );
  });
}
function R3() {
  return z0('scalp', () => {
    const t = U(26, 14),
      e = U(6, 4),
      n = T2();
    return zr(
      (s, a, c) => {
        const r = (s - 0.5) * Hn,
          i = Math.cos(r) * -1,
          u = T.LV === 2 ? 0.035 * Math.abs(Math.sin(r * 8)) : 0,
          l = Pe(-0.16, 0.24, Dt(-0.6, 0.85, i)) + u,
          f = Math.acos(Math.max(-0.999, Math.min(0.999, l / E2))),
          h = Pe(0.03, f, a),
          d = Math.cos(h),
          p = Math.sin(h);
        V2(Math.sin(r) * p, d, -Math.cos(r) * p, c);
        const M = 0.022 * (1 - 0.5 * a * a);
        c.multiplyScalar(1 + M / c.length());
      },
      t,
      e,
      { closedU: !0, inside: J(0, 0, 0), col: (s, a) => oa([1, 1, 1], n, 0.4 * a) },
    );
  });
}
function x3() {
  return z0('brows', () => {
    const t = J(0, -0.1, -0.05),
      e = [];
    for (const n of [-1, 1])
      (e.push(
        Uc(
          ne(n * 0.09, 0.095, 0.02),
          J(n * 0.6, 0.75, 0.42),
          0.22,
          0.048,
          0.02,
          J(n * 0.4, 0.4, -0.6),
          t,
          U(7, 3),
          U(5, 4),
          0.2,
        ),
      ),
        e.push(
          Uc(
            ne(n * 0.2, 0.125, 0.018),
            J(n * 0.95, 0.6, 0.2),
            0.25,
            0.05,
            0.02,
            J(n * 0.3, 0.5, -0.6),
            t,
            U(7, 3),
            U(5, 4),
            0.2,
          ),
        ));
    return At(e);
  });
}
const Rn = 1.82,
  as = (t) => cu(t, Rn) * iu;
function S3() {
  return z0('chest', () =>
    At([
      ...[-1, 1].map((t) => {
        const e = eo(
          U(12, 8),
          U(8, 6),
          (n, o, s) => {
            const a = o < 0 ? o * 0.42 - 0.12 * o * o : o;
            return [n * 1.18, a * 0.82, s * 0.62];
          },
          !0,
        );
        return (
          e.scale(0.108 * Rn, 0.108 * Rn, 0.108 * Rn),
          e.rotateY(t * 0.28),
          e.rotateX(-0.12),
          e.translate(t * 0.1 * Rn, 0.335, as(0.33) - 0.06 * Rn)
        );
      }),
    ]),
  );
}
function X3() {
  return z0('back', () =>
    At([
      ...[-1, 1].map((t) => {
        const e = eo(U(10, 6), U(8, 4), (n, o, s) => [n * 0.135 * Rn, o * 0.15, s * 0.03], !0);
        return (
          e.rotateY(Math.PI + t * 0.42),
          e.rotateZ(-t * 0.12),
          e.translate(t * 0.105 * Rn, 0.3, -as(0.3) + 0.012)
        );
      }),
    ]),
  );
}
function k3() {
  return z0('spine', () =>
    Oe(
      [0.44, 0.34, 0.22, 0.1].map((t) => J(0, t, -as(t) - 0.004)),
      (t) => 0.014 * (1 - 0.5 * t),
      () => 0.006,
      U(5, 3),
      4,
      { centre: J(0, 0.25, 0), tip: 0.02, root: 0.02 },
    ),
  );
}
function $3() {
  return z0('belly', () => {
    const t = eo(
      U(16, 10),
      U(10, 7),
      (e, n, o) => [e * 0.3 * 1.15, n * 0.3 * 0.9 - 0.02 * e * e, o * 0.3 * 0.85],
      !0,
    );
    return (t.translate(0, 0.12, as(0.12) - 0.18), t);
  });
}
const Wc = 0.025;
function y3() {
  return z0('belt', () => {
    const t = cu(Wc, Rn) + 0.025,
      e = new be(t, 0.05, U(6, 4), U(30, 18));
    return (e.rotateX(lt / 2), e.scale(1, 1, iu), e.translate(0, Wc, 0), e);
  });
}
const Ds = [0.12 * Rn, Wc - 0.005, 0];
Ds[2] = as(0) + 0.045;
function A3() {
  return z0('knot', () => {
    const [t, e, n] = Ds,
      o = (s) =>
        Oe(
          [
            J(t, e, n),
            J(t + s * 0.06, e + 0.045, n + 0.02),
            J(t + s * 0.11, e + 0.01, n + 0),
            J(t + s * 0.06, e - 0.03, n + 0.015),
            J(t, e - 0.005, n + 0.01),
          ],
          () => 0.03,
          () => 0.026,
          U(10, 5),
          U(6, 4),
          { up: J(0, 0, 1) },
        );
    return At([o(-1), o(1), re(Ye(1, U(12, 6), U(10, 5)), [t, e, n + 0.02], null, [0.05, 0.048, 0.04])]);
  });
}
function E3(t) {
  return z0('ropeEnd|' + t, () =>
    Oe(
      [J(0, 0, 0), J(0, -t * 0.5, 0.008), J(0, -t, 0)],
      () => 0.027,
      () => 0.027,
      U(6, 3),
      U(6, 4),
      { up: J(0, 0, 1), root: 0.01 },
    ),
  );
}
function V3() {
  return z0('tassel', () => {
    const t = new Hr(0.06, 0.13, U(10, 5), 1, !0);
    (t.rotateX(lt), t.translate(0, -0.1, 0));
    const e = re(Ye(1, U(10, 6), U(8, 4)), [0, -0.025, 0], null, [0.035, 0.03, 0.035]);
    return At([e, t]);
  });
}
function G3() {
  return z0('tasselBind', () => re(new be(0.03, 0.011, U(4, 3), U(10, 6)), [0, -0.045, 0], [lt / 2, 0, 0]));
}
const T3 = 0.04,
  B3 = 14;
function Mu(t) {
  return Pe(0.535, 0.77, Math.pow(Dt(0, 1, t * 1.05), 0.8));
}
function Os(t, e, n) {
  const o = t * Hn,
    s = 1 - Math.abs(((t * B3 + 0.25) % 1) * 2 - 1),
    a = -0.13 - 0.05 * Math.pow(s, 2.2) * Dt(0.6, 1, e),
    c = Math.cos(o),
    r = Pe(T3, a - 0.02 * Math.abs(c), e),
    i = Mu(e) * (1 + 0.02 * Math.sin(o * 5 + 0.7) * e);
  return n.set(Math.sin(o) * i, r, Math.cos(o) * i * 0.86);
}
function Z3() {
  return z0('kilt', () => {
    const t = U(48, 28),
      n = T.LV === 2 ? [0, 0.22, 0.45, 0.65, 0.8, 0.92, 1] : [0, 0.4, 0.75, 1],
      o = (c, r, i) => {
        if (r <= 1) return Os(c, r, i);
        Os(c, 1, i);
        const u = r - 1,
          l = 1 - (0.045 * Math.min(1, u * 2)) / Mu(1);
        return ((i.x *= l), (i.z *= l), (i.y += 0.012 * Math.min(1, u * 3) + 0.09 * Dt(0.5, 1, u)), i);
      },
      s = [...n, 1.35, 2];
    return zr(o, t, s.length - 1, {
      closedU: !0,
      inside: J(0, 0.05, 0),
      vRows: s,
      col: (c, r) => {
        const i = r > 1 ? 0.62 : 0.86 + 0.14 * Dt(0.15, 0.55, r);
        return [i, i, i * 0.98];
      },
    });
  });
}
function v3() {
  return z0('stripes', () => {
    const t = U(12, 6),
      e = [];
    new E();
    const n = new E(),
      o = new E();
    for (let s = 0; s < t; s++) {
      const a = (s + 0.3 + (0.25 * ((s * 5) % 3)) / 2) / t,
        c = 0.4 + (0.25 * ((s * 7) % 4)) / 3,
        r = 0.012 + 0.004 * (s % 2),
        i = (u, l, f) => {
          const h = l,
            d = 1 - h * c,
            p = 0.012 * Math.sin(h * 5 + s) * (T.LV === 2 ? 1 : 0),
            M = r * Math.pow(1 - h, 0.8) * (0.6 + 0.4 * Math.sin(lt * Math.min(1, h * 1.6 + 0.2))),
            m = a + p + (u - 0.5) * 2 * M + 0.025 * h;
          (Os(m, Math.max(0, d), f),
            Os(m + 0.002, Math.max(0, d), n),
            Os(m, Math.max(0, d) + 0.01, o),
            n.sub(f),
            o.sub(f));
          const b = new E().crossVectors(o, n).normalize();
          return (b.x * f.x + b.z * f.z < 0 && b.negate(), f.addScaledVector(b, 0.005));
        };
      e.push(zr(i, 2, U(6, 3), { inside: J(0, 0.05, 0) }));
    }
    return At(e);
  });
}
const Y3 = [
    [0.212, -0.2, 0, 1],
    [0.236, -0.258, 1, 1],
    [0.27, -0.273, 1, 1],
    [0.3, -0.258, 1, 1],
    [0.305, -0.236, 1, 1],
    [0.292, -0.219, 0, 1],
    [0.268, -0.163, 0, 0.35],
    [0.28, -0.152, 0, 0.35],
    [0.278, -0.138, 0, 0.6],
    [0.265, -0.1, 0, 0.6],
    [0.257, -0.066, 0, 0.35],
    [0.268, -0.056, 0, 0.35],
    [0.265, -0.043, 0, 0.6],
    [0.24, 0.045, 0, 0.9],
    [0.238, 0.058, 1, 1],
    [0.243, 0.077, 1, 1],
    [0.21, 0.101, 1, 1],
    [0.195, 0.088, 0, 1],
    [0.2, 0, 0, 1],
    [0.212, -0.2, 0, 1],
  ],
  _3 = [
    [0.212, -0.2, 0, 1],
    [0.27, -0.273, 1, 1],
    [0.305, -0.236, 1, 1],
    [0.288, -0.217, 0, 1],
    [0.267, -0.163, 0, 0.4],
    [0.281, -0.147, 0, 0.5],
    [0.258, -0.066, 0, 0.4],
    [0.268, -0.05, 0, 0.6],
    [0.243, 0.04, 0, 1],
    [0.24, 0.07, 1, 1],
    [0.21, 0.101, 1, 1],
    [0.195, 0.085, 0, 1],
    [0.212, -0.2, 0, 1],
  ];
function H3() {
  return z0('shell', () => {
    const t = T.LV === 2 ? Y3 : _3,
      e = ru(
        t.map(([i, u]) => [i, u]),
        U(18, 10),
        0,
        Hn,
        !0,
      ),
      n = $2(uu, nr),
      o = t.length,
      s = e.attributes.position.count,
      a = s / o,
      c = new Float32Array(s * 3),
      r = new Float32Array(s);
    for (let i = 0; i < s; i++) {
      const u = Math.min(o - 1, Math.floor(i / a)),
        l = u >= o - 3 && u !== o - 1 ? 1 : 0;
      (c.set(t[u][2] ? n : l ? [0.5, 0.54, 0.6] : [0.86, 0.92, 1], i * 3), (r[i] = t[u][3]));
    }
    return (e.setAttribute('vcol', new E0(c, 3)), e.setAttribute('olK', new E0(r, 1)), e);
  });
}
function z3() {
  return z0('rivets', () => {
    const t = [];
    for (const [e, n] of [[-0.11, 0.265]])
      for (let o = 0; o < 6; o++) {
        const s = (o / 6) * Hn + lt / 6 + lt / 2;
        t.push(re(Ye(1, 6, 3), [Math.sin(s) * n, e, Math.cos(s) * n], [0, s, 0], [0.019, 0.019, 0.012]));
      }
    return At(t);
  });
}
const mu = -0.105;
function I3(t) {
  return z0('boss|' + t, () => {
    const n = lu(
        [
          [0, -0.012],
          [0.085, -0.012],
          [0.09, 0],
          [0.082, 0.012],
          [0.07, 0.01],
          [0.058, 0.016],
          [0.035, 0.026],
          [0, 0.03],
        ],
        U(14, 6),
      ).rotateX(lt / 2),
      o = J(t, 0, 0);
    return $n(n, J(t * 0.262, mu, 0), o, J(0, 1, 0));
  });
}
function K3(t) {
  return z0('gem|' + t, () =>
    $n(
      re(Ye(1, U(8, 6), U(6, 4)), [0, 0, 0], null, [0.026, 0.03, 0.016]),
      J(t * 0.292, mu, 0),
      J(t, 0, 0),
      J(0, 1, 0),
    ),
  );
}
function N3(t) {
  return z0('fist|' + t, () => {
    const e = -t;
    T.LV;
    const n = [];
    return (
      n.push(
        eo(
          U(10, 7),
          U(8, 5),
          (s, a, c) => {
            const i =
              Math.pow(Math.abs(s) ** 2.6 + Math.abs(a) ** 2.6 + Math.abs(c) ** 2.6, 0.3846153846153846) || 1;
            return [(s / i) * 0.112, (a / i) * 0.1 + 0.005, (c / i) * 0.128];
          },
          !0,
        ),
      ),
      [0.085, 0.03, -0.03, -0.083].forEach((s, a) => {
        const c = a === 3 ? 0.012 : 0,
          r = a === 3 ? 0.03 : 0.035;
        n.push(
          Oe(
            [
              J(-e * 0.07, -0.07 + c, s),
              J(-e * 0.055, -0.135 + c, s),
              J(e * 0.04, -0.15 + c, s),
              J(e * 0.1, -0.105 + c, s * 0.95),
              J(e * 0.115, -0.05 + c, s * 0.9),
            ],
            () => r * 0.9,
            () => r,
            U(5, 4),
            U(5, 4),
            { up: J(e, 0, 0), sq: 0.75, tip: 0.012 },
          ),
        );
      }),
      n.push(
        Oe(
          [
            J(e * 0.02, 0.03, 0.1),
            J(e * 0.1, -0.02, 0.115),
            J(e * 0.145, -0.075, 0.07),
            J(e * 0.14, -0.095, 0.015),
          ],
          (s) => 0.038 * (1 - 0.15 * s),
          (s) => 0.034 * (1 - 0.15 * s),
          U(5, 4),
          U(6, 4),
          { centre: J(0, -0.02, 0), sq: 0.8, tip: 0.012 },
        ),
      ),
      At(n)
    );
  });
}
function P3(t) {
  return z0('knuckle|' + t, () => {
    const e = -t,
      s = [
        zr(
          (a, c, r) => {
            const i = Pe(0.13, -0.125, a),
              u = Pe(-0.35, 2.4, c),
              l = 0.1 + 0.007 * Math.cos(a * 4 * Hn);
            return r.set(-e * 0.03 - e * Math.cos(u) * l, -0.105 - Math.sin(u) * l, i * (1 - 0.1 * c));
          },
          U(12, 6),
          U(5, 3),
          { inside: J(-e * 0.03, -0.105, 0) },
        ),
      ];
    if (T.LV === 2)
      for (let a = 0; a < 4; a++) {
        const c = Pe(0.09, -0.085, a / 3);
        s.push(re(Ye(1, 6, 4), [-e * 0.02, -0.212, c], null, [0.03, 0.022, 0.028]));
      }
    return At(s);
  });
}
function D3(t) {
  return z0('seam|' + t, () => {
    const e = -t,
      n = [];
    for (let o = 0; o <= 4; o++) {
      const s = Pe(0.115, -0.11, o / 4);
      n.push(J(-e * 0.125, -0.066, s));
    }
    return Oe(
      n,
      () => 0.008,
      () => 0.004,
      U(6, 3),
      4,
      { up: J(-e, 0.35, 0) },
    );
  });
}
function O3() {
  return z0('foot', () => {
    const t = [];
    if (
      (t.push(
        eo(
          U(10, 7),
          U(6, 5),
          (e, n, o) => {
            const s = n < 0 ? n * 0.6 : n;
            return [e * 0.115 * (1 + 0.15 * o), s * 0.07 - 0, o * 0.15];
          },
          !0,
        ).translate(0, -0.165, 0.045),
      ),
      T.LV === 2)
    )
      for (const [e, n] of [
        [-0.065, 0.85],
        [0, 1],
        [0.065, 0.85],
      ])
        t.push(re(Ye(1, 5, 4), [e, -0.19, 0.175], null, [0.042 * n, 0.038 * n, 0.05 * n]));
    return At(t);
  });
}
function F3() {
  return z0('claws', () =>
    At(
      [
        [-0.065, 0.85],
        [0, 1],
        [0.065, 0.85],
      ].map(([t, e]) => {
        const n = new Hr(0.022 * e, 0.05 * e, U(7, 4));
        return (n.rotateX(lt / 2 + 0.5), n.translate(t, -0.2, 0.225), n);
      }),
    ),
  );
}
const C3 = en({
    BY: -0.07,
    BX: 0.14,
    HX: -0.12,
    TX: 0.04,
    SRX: -0.5,
    SRZ: 0.6,
    ERX: -0.8,
    SLX: -0.5,
    SLZ: 0.6,
    ELX: -0.8,
    LRZ: 0.4,
    LLZ: 0.4,
    LRX: -0.3,
    LLX: -0.3,
    KR: 0.6,
    KL: 0.6,
  }),
  ci = en({
    SRX: -2.9,
    SRZ: 0.35,
    ERX: -0.6,
    SLX: -0.6,
    SLZ: 0.8,
    ELX: -0.9,
    TY: -0.35,
    HX: -0.3,
    BX: -0.12,
    BY: 0,
    LRX: -0.7,
    KR: 0.9,
  }),
  U3 = {
    atk: [
      en({ SRX: -1.3, SRZ: 1.35, ERX: -1.3, TY: -0.65, HY: 0.35, BX: 0.02, SLX: -0.7, SLZ: 0.5, ELX: -1.1 }),
      en({
        SRX: -1.55,
        SRZ: -0.2,
        ERX: -0.1,
        TY: 0.6,
        HY: -0.35,
        BX: 0.32,
        BF: 0.2,
        BY: -0.1,
        SLX: -0.3,
        SLZ: 0.6,
        ELX: -1.2,
        LRX: -0.7,
        KR: 0.9,
        LLX: 0.2,
        KL: 0.4,
      }),
    ],
    atk2: [
      en({
        SLX: 0.45,
        SLZ: 0.35,
        ELX: -1.9,
        TY: 0.45,
        HY: -0.2,
        BY: -0.12,
        BX: 0.22,
        SRX: -0.8,
        SRZ: 0.45,
        ERX: -1.3,
      }),
      en({
        SLX: -2.5,
        SLZ: 0.2,
        ELX: -1.4,
        TY: -0.45,
        HY: 0.2,
        BY: -0.02,
        BX: -0.1,
        HX: -0.25,
        SRX: -0.5,
        SRZ: 0.55,
        ERX: -1,
        LLX: -0.5,
        KL: 0.5,
      }),
    ],
    cast: en({
      SRX: -0.85,
      SRZ: 0.12,
      ERX: -0.05,
      SLX: -0.3,
      SLZ: 0.9,
      ELX: -0.6,
      TY: 0.25,
      BX: 0.62,
      BY: -0.2,
      TX: 0.12,
      HX: 0,
      LRX: -0.75,
      LLX: -0.4,
      KR: 1.05,
      KL: 0.9,
      LRZ: 0.45,
      LLZ: 0.45,
    }),
    castUp: [
      en({
        SRX: -2.95,
        SRZ: 0.2,
        ERX: -0.5,
        SLX: -2.95,
        SLZ: 0.2,
        ELX: -0.5,
        HX: -0.45,
        BX: -0.2,
        TX: -0.08,
        BY: 0.02,
      }),
      en({
        SRX: -0.9,
        SRZ: 0.05,
        ERX: -0.1,
        SLX: -0.9,
        SLZ: 0.05,
        ELX: -0.1,
        BX: 0.55,
        TX: 0.15,
        BY: -0.19,
        HX: 0,
        LRX: -0.55,
        LLX: -0.55,
        KR: 0.9,
        KL: 0.9,
        LRZ: 0.42,
        LLZ: 0.42,
      }),
    ],
    spin: en({
      SRX: -0.15,
      SRZ: 1.5,
      ERX: -0.05,
      SLX: -0.9,
      SLZ: 0.4,
      ELX: -1.6,
      TY: 0.3,
      BZ: 0.15,
      BX: 0.05,
      LRZ: 0.35,
      LLZ: 0.35,
      KR: 0.45,
      KL: 0.45,
    }),
    dash: en({
      BX: 0.75,
      BY: -0.17,
      BF: 0.22,
      TY: 0.65,
      TX: 0.1,
      HY: -0.5,
      HX: -0.6,
      SRX: -0.6,
      SRZ: 0.2,
      ERX: -1.9,
      SLX: 0.6,
      SLZ: 0.45,
      ELX: -0.7,
      LRX: -0.9,
      KR: 0.9,
      LLX: 0.8,
      KL: 0.35,
    }),
    hit: en({
      BX: -0.2,
      BY: -0.05,
      HX: -0.3,
      TX: -0.1,
      SRZ: 0.8,
      SLZ: 0.8,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -1,
      ELX: -1,
      KR: 0.6,
      KL: 0.6,
    }),
  };
function W3(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, Cc(0, 0.15, n) * (1 - Cc(0.8, 1, n)));
  }
  return e;
}
function q3(t) {
  const e = T.LV,
    n = e === 2,
    s = Il({
      scale: 2.3,
      tw: Rn,
      top: so,
      legs: { thigh: so, shin: so, foot: so, thick: 1.75 },
      arms: { upper: so, shoulder: so, forearm: nr, hand: nr, thick: 2, wide: !1 },
      face: { none: !0, skin: so },
      headGeo: a3,
    }),
    { M: a, torso: c, head: r, rig: i } = s,
    u = a.t(so),
    l = a.t(Ol),
    f = a.t(uu),
    h = a.t(y2),
    d = a.t(nr);
  (r.add(rt(v0(r3(), u, { outline: n ? qe : !1 }), 0.35)),
    r.add(rt(v0(c3(), u, { outline: !1 }), 0.35)),
    r.add(rt(v0(u3(), a.t(2907081), { outline: !1 }), 0.35)),
    n && r.add(v0(l3(), Qr(990282), { outline: !1 })));
  const p = [],
    M = tc(...t3),
    m = Qr(1312776);
  for (const _ of [-1, 1]) {
    const X = new E(),
      G = ne(_ * 0.15, 0.03, -0.006, X),
      O = new j();
    (O.position.copy(G),
      O.quaternion.setFromUnitVectors(J(0, 0, 1), X),
      O.quaternion.multiply(new le().setFromAxisAngle(J(0, 0, 1), _ * 0.18)),
      r.add(O),
      O.add(v0(Ye(1, U(12, 10), U(8, 8)), M, { outline: !1, scale: [0.08, 0.072, 0.03] })),
      O.add(
        v0(Ye(1, U(8, 8), U(6, 6)), m, {
          outline: !1,
          pos: [-_ * 0.004, -0.008, 0.02],
          scale: [0.027, 0.033, 0.02],
        }),
      ),
      p.push(O));
  }
  ((s.eyes = p),
    r.add(rt(v0(i3(), a.t(2775236), { outline: !1 }), 0.35)),
    r.add(Q2(v0(x3(), h, { outline: n ? qe : !1 }), 0.7)),
    r.add(v0(h3(), Qr(ql), { outline: !1 })),
    n && r.add(v0(p3(), a.t(11022394), { outline: !1 })),
    r.add(rt(v0(d3(), a.t(2446013), { outline: !1 }), 0.35)),
    r.add(rt(v0(f3(), a.t(jl), { outline: !1 }), 0.4)),
    n && r.add(rt(v0(m3(), a.t(2446013), { outline: !1 }), 0.35)),
    r.add(rt(v0(M3(), l, { outline: qe }), 0.6)),
    r.add(rt(v0(w3(), u, { outline: !1 }), 0.35)),
    r.add(Ge(rt(v0(b3(), l, { outline: qe }), 0.6), 'wood', [1, 2], 0.12)),
    r.add(Ge(rt(v0(R3(), h, { outline: qe }), 0.3), 'hair', [10, 1], 0.45)));
  const b = xa(new j());
  (b.position.set(0, 0.22, -0.05), r.add(b));
  const L = Ge(rt(v0(ri('crown'), h, { outline: Sa }), 0.3), 'hair', [2, 1], 0.5);
  (L.position.set(0, -0.22, 0.05), b.add(L));
  const g = xa(new j());
  (g.position.set(0, -0.02, -0.25), r.add(g));
  const x = Ge(rt(v0(ri('back'), h, { outline: Sa }), 0.3), 'hair', [2, 1], 0.5);
  (x.position.set(0, 0.02, 0.25),
    g.add(x),
    r.add(
      Ge(
        rt(
          v0(
            z0('earrings', () =>
              At(
                [-1, 1].map((_) =>
                  re(new be(0.072, 0.019, U(5, 4), U(14, 9)), [_ * 0.425, -0.185, -0.02], [0, lt / 2, 0]),
                ),
              ),
            ),
            f,
            { outline: !1 },
          ),
          1,
        ),
        'engrave',
        [6, 1],
        0.4,
      ),
    ),
    c.add(rt(v0(S3(), a.t(ni), { outline: !1 }), 0.35)),
    n && c.add(rt(v0(X3(), a.t(3896544), { outline: !1 }), 0.35)),
    n && c.add(v0(k3(), a.t(Jl), { outline: !1 })),
    c.add(rt(v0($3(), a.t(ni), { outline: n ? qe : !1 }), 0.35)),
    n &&
      c.add(
        v0(
          z0('navel', () => re(Ye(1, 8, 6), [0, 0.09, as(0.09) + 0.085], null, [0.022, 0.03, 0.012])),
          a.t(1784466),
          { outline: !1 },
        ),
      ),
    c.add(Ge(rt(v0(y3(), h, { outline: qe }), 0.2), 'twill', [U(40, 20), 2], 0.8)),
    c.add(Ge(rt(v0(A3(), h, { outline: n ? qe : !1 }), 0.2), 'twill', [3, 2], 0.8)));
  const w = [];
  for (const [_, X] of n
    ? [
        [-0.025, 0.12],
        [0.035, 0.085],
      ]
    : []) {
    const G = xa(new j());
    (G.position.set(Ds[0] + _, Ds[1] - 0.03, Ds[2] + 0.03),
      c.add(G),
      G.add(Ge(v0(E3(X), h, { outline: qe }), 'twill', [2, 4], 0.8)));
    const O = xa(new j());
    (O.position.set(0, -X, 0),
      G.add(O),
      O.add(Ge(v0(V3(), h, { outline: qe }), 'hair', [4, 1], 0.6)),
      O.add(rt(v0(G3(), f, { outline: !1 }), 1)),
      w.push([G, O]));
  }
  (i.add(Ge(rt(v0(Z3(), a.t(Ql), { outline: Sa }), 0.15), 'fur', [10, 2], 0.55)),
    i.add(v0(v3(), a.t(Wl), { outline: !1 })));
  for (const _ of [s.shR, s.shL])
    _.add(
      Ge(
        rt(
          v0(
            z0('armlet', () =>
              At([
                re(new be(0.138, 0.024, U(5, 4), U(18, 10)), [0, -0.12, 0], [lt / 2, 0, 0]),
                ...(T.LV === 2 ? [re(new be(0.134, 0.013, 4, 18), [0, -0.165, 0], [lt / 2, 0, 0])] : []),
              ]),
            ),
            f,
            { outline: !1 },
          ),
          1,
        ),
        'engrave',
        [8, 1],
        0.4,
      ),
    );
  const R = tc(...e3),
    $ = tc(...n3);
  for (const [_, X, G] of [
    [s.elR, s.handR, -1],
    [s.elL, s.handL, 1],
  ]) {
    for (const O of _.children.slice()) O.isMesh && _.remove(O);
    if (n) for (const O of X.children.slice()) O.isMesh && X.remove(O);
    (_.add(Ge(rt(v0(H3(), d, { outline: Sa }), 1), 'engrave', [5, 6], 0.3)),
      n && _.add(rt(v0(z3(), f, { outline: !1 }), 1)),
      _.add(Ge(rt(v0(I3(G), f, { outline: !1 }), 1), 'engrave', [3, 3], 0.6)),
      _.add(v0(K3(G), $, { outline: !1 })),
      X.scale.setScalar(1.35),
      n
        ? X.add(Q2(rt(v0(N3(G), d, { outline: qe }), 1), 0.45))
        : rt(
            X.children.find((O) => O.isMesh),
            1,
          ),
      X.add(rt(v0(P3(G), a.t(Fl), { outline: qe }), 1)),
      X.add(v0(D3(G), R, { outline: !1 })));
  }
  for (const _ of [s.kneeR, s.kneeL]) {
    for (const X of s.shoes || []) X.parent === _ && _.remove(X);
    (_.add(rt(v0(O3(), u), 0.35)),
      n && _.add(rt(v0(F3(), l, { outline: !1 }), 0.6)),
      _.add(
        Ge(
          rt(
            v0(
              z0('anklet', () =>
                At([re(new be(0.135, 0.03, U(5, 4), U(16, 9)), [0, -0.085, 0], [lt / 2, 0, 0])]),
              ),
              f,
              { outline: !1 },
            ),
            1,
          ),
          'engrave',
          [8, 1],
          0.4,
        ),
      ));
  }
  s.sec.push((_) => {
    const X = _.time + _.seed,
      G = W3(_);
    (b.rotation.set(Math.sin(X * 1.7) * 0.03 - G * 0.12, 0, Math.sin(X * 1.3) * 0.025),
      b.scale.set(1, 1 + Math.sin(X * 6.3) * 0.03 + Math.sin(X * 9.1) * 0.015, 1),
      g.rotation.set(Math.sin(X * 1.9 + 1) * 0.05 + G * 0.18, Math.sin(X * 1.4) * 0.04, 0),
      g.scale.set(1, 1, 1 + Math.sin(X * 5.7 + 2) * 0.04),
      w.forEach(([O, x0], Z0) => {
        (Dl(O, s.spinG, 0.85, G * 0.5 + Math.sin(X * 2.2 + Z0) * 0.06, Math.sin(X * 1.8 + Z0 * 2) * 0.05),
          x0.rotation.set(Math.sin(X * 2.6 + Z0) * 0.1 + G * 0.2, 0, Math.sin(X * 2 + Z0) * 0.06));
      }));
  });
  const Y = new ot();
  (Y.position.set(0, -0.16, 0.04), s.handR.add(Y));
  const z = new ot();
  return (
    z.position.set(0, 0.26, 0.25),
    c.add(z),
    (s.anchors.weaponTip = Y),
    (s.anchors.chest = z),
    Kl(s, {
      styleObj: U3,
      radius: 1.25,
      runHz: 1.25,
      stride: 0.6,
      lean: 0.9,
      bob: 1.5,
      kMul: 0.9,
      deadLift: 0.42,
      pelvisY: 0.4,
      rest: C3,
      opts: t,
      key: 'og15_ogre',
      postAct(_, X, G) {
        _.act === 'cast' && Pl(X, ci, ci, 0, 1 - Cc(0.34, 0.46, G));
      },
    })
  );
}
function j3(t = {}) {
  return (T.begin(t), T.LV === 0 ? X2('ogre', t) : q3(t));
}
const {
    buildBiped: J3,
    finish: Q3,
    geo: T0,
    xf: Nm,
    part: Y0,
    sph: rn,
    revolve: To,
    shapedRevolve: pa,
    shapedSphere: Ma,
    seamNormals: bu,
    gl: Q0,
    ptRaw: Et,
    olk: Xa,
    tintRatio: Rr,
    blendTo: th,
    K: Ko,
    mirror: ii,
    basic: f1,
    basicHDR: wu,
    J: ps,
    outlineThin: ao,
    outlineMed: Ms,
    torsoR: Fs,
    hangDown: ui,
    palmSwell: eh,
    CI: nh,
    TORSO_SZ: sr,
    PALM_W: li,
    PALM_S: hi,
    ss: Ht,
  } = T,
  Wt = Math.PI,
  ie = Wt * 2,
  Fe = () => T.LV === 2,
  q = (t, e) => (T.LV === 2 ? t : e),
  ms = (t) => (T.LV === 2 ? t : !1),
  gu = 15985362,
  oh = 13812640,
  ec = 15250492,
  di = 11106335,
  ka = 16244364,
  qc = 15024170,
  Lu = 11085338,
  sh = 16747082,
  ah = 5114896,
  rh = 16315106,
  jc = 5027483,
  Jc = 9691848,
  ch = 2849897,
  je = 15525593,
  fi = 13024168,
  $a = 13777707,
  ih = 14169146,
  uh = 1916727,
  lh = 10103338,
  hh = [1.6, 1.05, 0.18],
  dh = () => wu(1.7, 0.75, 0.15),
  fh = 2.05,
  Lo = 1.62,
  pi = (t, e, n) => {
    const o = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return o * o * (3 - 2 * o);
  },
  nc = (t, e, n = 0.12, o = 0.85) =>
    t.act === e ? pi(0, n, t.actT / t.actDur) * (1 - pi(o, 1, t.actT / t.actDur)) : 0,
  p1 = (t, e, n, o) => Math.exp(-(t * t) / (n * n) - (e * e) / (o * o)),
  R0 = (t, e, n) => new E(t, e, n),
  sa = new E(0, 0, 1);
function Ru(t) {
  t.computeVertexNormals();
  const e = t.attributes.position,
    n = t.attributes.normal,
    o = new Map();
  for (let s = 0; s < e.count; s++) {
    const a =
      Math.round(e.getX(s) * 2e4) + ',' + Math.round(e.getY(s) * 2e4) + ',' + Math.round(e.getZ(s) * 2e4);
    let c = o.get(a);
    (c || ((c = [0, 0, 0, []]), o.set(a, c)),
      (c[0] += n.getX(s)),
      (c[1] += n.getY(s)),
      (c[2] += n.getZ(s)),
      c[3].push(s));
  }
  for (const s of o.values()) {
    if (s[3].length < 2) continue;
    const a = Math.hypot(s[0], s[1], s[2]) || 1;
    for (const c of s[3]) n.setXYZ(c, s[0] / a, s[1] / a, s[2] / a);
  }
  return t;
}
function ke(t) {
  let e = 0,
    n = 0,
    o = !1,
    s = !1;
  for (const d of t)
    ((e += d.attributes.position.count),
      (n += d.index ? d.index.count : d.attributes.position.count),
      (o = o || !!d.attributes.uv),
      (s = s || !!d.attributes.vcol));
  const a = new Float32Array(e * 3),
    c = new Float32Array(e * 3),
    r = o ? new Float32Array(e * 2) : null,
    i = s ? new Float32Array(e * 3).fill(1) : null,
    u = e > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let l = 0,
    f = 0;
  for (const d of t) {
    const p = d.attributes.position,
      M = d.attributes.normal,
      m = d.attributes.uv,
      b = d.attributes.vcol,
      L = p.count;
    for (let g = 0; g < L; g++) {
      const x = l + g;
      ((a[x * 3] = p.getX(g)),
        (a[x * 3 + 1] = p.getY(g)),
        (a[x * 3 + 2] = p.getZ(g)),
        M
          ? ((c[x * 3] = M.getX(g)), (c[x * 3 + 1] = M.getY(g)), (c[x * 3 + 2] = M.getZ(g)))
          : (c[x * 3 + 1] = 1),
        r && m && ((r[x * 2] = m.getX(g)), (r[x * 2 + 1] = m.getY(g))),
        i && b && ((i[x * 3] = b.getX(g)), (i[x * 3 + 1] = b.getY(g)), (i[x * 3 + 2] = b.getZ(g))));
    }
    if (d.index) {
      const g = d.index.array;
      for (let x = 0; x < g.length; x++) u[f + x] = g[x] + l;
      f += g.length;
    } else {
      for (let g = 0; g < L; g++) u[f + g] = l + g;
      f += L;
    }
    l += L;
  }
  const h = new $0();
  return (
    h.setAttribute('position', new E0(a, 3)),
    h.setAttribute('normal', new E0(c, 3)),
    r && h.setAttribute('uv', new E0(r, 2)),
    i && h.setAttribute('vcol', new E0(i, 3)),
    h.setIndex(new E0(u, 1)),
    h
  );
}
function ph(t, e) {
  const n = t.attributes.position,
    o = t.attributes.uv,
    s = new Float32Array(n.count * 3);
  for (let a = 0; a < n.count; a++)
    s.set(e(n.getX(a), n.getY(a), n.getZ(a), o ? o.getX(a) : 0, o ? o.getY(a) : 0), a * 3);
  return (t.setAttribute('vcol', new E0(s, 3)), t);
}
const xr = (t, e) => [1 + (t[0] - 1) * e, 1 + (t[1] - 1) * e, 1 + (t[2] - 1) * e];
function Eo(t, e, n, o) {
  const s = new i1().compose(
    R0(...(e || [0, 0, 0])),
    new le().setFromEuler(new Zl(...(n || [0, 0, 0]))),
    typeof o == 'number' ? R0(o, o, o) : R0(...(o || [1, 1, 1])),
  );
  return t.clone().applyMatrix4(s);
}
function xu(t, e, n, o = 0, s = null) {
  const a = new le().setFromUnitVectors(sa, n.clone().normalize());
  o && a.multiply(new le().setFromAxisAngle(sa, o));
  const c = new i1().compose(R0(e[0], e[1], e[2]), a, s ? R0(s[0], s[1], s[2]) : R0(1, 1, 1));
  return t.clone().applyMatrix4(c);
}
function to(t, e, n, o, s, a = {}) {
  const r = new Xe(t, !1, 'centripetal').getSpacedPoints(o),
    i = [],
    u = [],
    l = [],
    f = [],
    h = new E(),
    d = new E(),
    p = new E(),
    M = a.centre || new E(),
    m = s + 1;
  for (let g = 0; g <= o; g++) {
    const x = g / o;
    (h.subVectors(r[Math.min(o, g + 1)], r[Math.max(0, g - 1)]).normalize(),
      a.up ? d.copy(a.up) : d.subVectors(r[g], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(0, 1, 0).addScaledVector(h, -h.y),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const w = e(x),
      R = n(x),
      $ = a.off ? a.off(x) : 0;
    for (let Y = 0; Y <= s; Y++) {
      const z = (Y / s) * ie + (a.rot || 0),
        _ = Math.cos(z) * w,
        X = Math.sin(z) * R + $;
      if (
        (i.push(r[g].x + p.x * _ + d.x * X, r[g].y + p.y * _ + d.y * X, r[g].z + p.z * _ + d.z * X),
        u.push(Y / s, x),
        a.col && l.push(...a.col(x, z)),
        g < o && Y < s)
      ) {
        const G = g * m + Y,
          O = G + m;
        f.push(G, O, G + 1, G + 1, O, O + 1);
      }
    }
  }
  const b = (g, x, w, R) => {
    x < 0 ? h.subVectors(r[1], r[0]).normalize() : h.subVectors(r[o], r[o - 1]).normalize();
    const $ = i.length / 3;
    (i.push(r[g].x + h.x * x * w, r[g].y + h.y * x * w, r[g].z + h.z * x * w),
      u.push(0.5, R),
      a.col && l.push(...a.col(R, 0)));
    for (let Y = 0; Y < s; Y++) {
      const z = g * m + Y;
      x < 0 ? f.push($, z, z + 1) : f.push($, z + 1, z);
    }
  };
  (a.root !== !1 && b(0, -1, a.root ?? 0.002, 0), a.tip !== !1 && b(o, 1, a.tip ?? 0, 1));
  const L = new $0();
  return (
    L.setAttribute('position', new W(i, 3)),
    L.setAttribute('uv', new W(u, 2)),
    a.col && L.setAttribute('vcol', new W(l, 3)),
    L.setIndex(f),
    Ru(L)
  );
}
function B2(t, e, n, o, s = {}) {
  const a = t.length,
    c = [],
    r = [],
    i = [],
    u = s.centre || new E(),
    l = new E(),
    f = new E(),
    h = new E(),
    d = o + 1;
  let p = 0;
  for (let m = 0; m <= a; m++) {
    const b = t[m % a];
    (m && (p += b.distanceTo(t[(m - 1) % a])),
      l.subVectors(t[(m + 1) % a], t[(m - 1 + a) % a]).normalize(),
      f.subVectors(b, u),
      f.addScaledVector(l, -f.dot(l)).normalize(),
      h.crossVectors(l, f).normalize());
    for (let L = 0; L <= o; L++) {
      const g = (L / o) * ie + Wt / o,
        x = Math.cos(g) * e,
        w = Math.sin(g) * n;
      if (
        (c.push(b.x + h.x * x + f.x * w, b.y + h.y * x + f.y * w, b.z + h.z * x + f.z * w),
        r.push(L / o, p),
        m < a && L < o)
      ) {
        const R = m * d + L,
          $ = R + d;
        i.push(R, $, R + 1, R + 1, $, $ + 1);
      }
    }
  }
  const M = new $0();
  return (M.setAttribute('position', new W(c, 3)), M.setAttribute('uv', new W(r, 2)), M.setIndex(i), Ru(M));
}
const q1 = 0.42,
  Cs = q1 * 0.92,
  Us = q1 * 0.96;
function Mh(t, e) {
  const n = Math.abs(t);
  let o = 0;
  const s = 0.098 + 0.085 * Math.min(n, 0.3);
  return (
    (o += 0.04 * Math.exp(-(((e - s) / 0.036) ** 2)) * Ht(0.36, 0.2, n) * (1 - 0.35 * p1(t, 0, 0.03, 1))),
    (o -= 0.016 * p1(n - 0.15, e - 0.012, 0.075, 0.05)),
    (o += 0.03 * p1(n - 0.205, e + 0.095, 0.07, 0.05)),
    (o += 0.04 * p1(t, e + 0.15, 0.13, 0.045)),
    (o -= 0.012 * p1(t, e + 0.22, 0.1, 0.03)),
    (o += 0.035 * p1(t, e + 0.29, 0.13, 0.045)),
    o
  );
}
const Mi = new E();
function Su(t) {
  const e = t.y / Cs,
    n = t.z / Us,
    o = Ht(-0.25, -0.85, e);
  ((t.x *= 1 + 0.06 * o), n < 0.2 && (t.z -= 0.03 * o * Ht(0.2, -0.7, n)));
  const s = Ht(0.15, 0.6, n);
  return (
    s > 0 &&
      (Mi.set(t.x / (q1 * q1), t.y / (Cs * Cs), t.z / (Us * Us)).normalize(),
      t.addScaledVector(Mi, Mh(t.x, t.y) * s)),
    t
  );
}
const oc = new E(),
  bs = new E(),
  mi = new E();
function ws(t, e, n) {
  const o = Math.max(0, 1 - (t / q1) ** 2 - (e / Cs) ** 2);
  return Su(n.set(t, e, Us * Math.sqrt(o)));
}
function Ws(t, e, n = 0) {
  (ws(t + 0.004, e, oc),
    ws(t - 0.004, e, bs),
    oc.sub(bs),
    ws(t, e + 0.004, bs),
    ws(t, e - 0.004, mi),
    bs.sub(mi));
  const s = new E().crossVectors(oc, bs).normalize(),
    a = ws(t, e, new E()).addScaledVector(s, n);
  return { p: [a.x, a.y, a.z], n: s };
}
function sc(t, e, n, o = 0, s = 0) {
  const { p: a, n: c } = Ws(e, n, o);
  return (
    t.position.set(a[0], a[1], a[2]),
    t.quaternion.setFromUnitVectors(sa, c),
    s && t.quaternion.multiply(new le().setFromAxisAngle(sa, s)),
    t
  );
}
function mh() {
  return T0('b15|skull', () => {
    const t = q(34, 16),
      e = q(24, 12);
    return Ma(t, e, (n, o, s) => {
      const a = Math.atan2(n, s),
        c = Math.asin(Math.max(-1, Math.min(1, o))),
        r = Math.sign(a) * Wt * Math.pow(Math.abs(a) / Wt, Fe() ? 1.45 : 1.25),
        i = Math.sign(c) * (Wt / 2) * Math.pow(Math.abs(c) / (Wt / 2), 1.15),
        u = new E(q1 * Math.cos(i) * Math.sin(r), Cs * Math.sin(i), Us * Math.cos(i) * Math.cos(r));
      return Su(u).toArray();
    });
  });
}
function bi(t) {
  const e = Ma(q(10, 6), q(8, 5), (n, o, s) => {
    const a = Math.max(0, o);
    let c = n * 0.035,
      r = o * (o > 0 ? 0.15 : 0.085),
      i = s * 0.07 * (1 - 0.75 * a ** 1.6);
    return ((i -= 0.07 * a * a), n > 0 && (c -= 0.022 * Math.max(0, 1 - (o * o + s * s) * 1.3)), [c, r, i]);
  });
  if (t < 0) {
    e.scale(-1, 1, 1);
    const n = e.index.array;
    for (let o = 0; o < n.length; o += 3) {
      const s = n[o + 1];
      ((n[o + 1] = n[o + 2]), (n[o + 2] = s));
    }
  }
  return (
    e.rotateZ(t * -0.35),
    e.rotateY(t * -0.3),
    e.translate(t * 0.405, -0.02, -0.04),
    e.computeVertexNormals(),
    e
  );
}
function bh() {
  return T0('b15|head', () => {
    const t = mh(),
      e = ke([t, bi(-1), bi(1)]),
      n = t.attributes.position.count,
      o = new Float32Array(e.attributes.position.count).fill(1);
    for (let s = n; s < o.length; s++) o[s] = 0.3;
    return (e.setAttribute('olK', new E0(o, 1)), e);
  });
}
function wh() {
  return T0('b15|nose', () =>
    Ma(q(16, 8), q(12, 6), (e, n, o) => {
      const s = Math.exp(-(((n + 0.35) / 0.45) ** 2));
      let a = e * (0.05 + 0.05 * s),
        c = n * 0.07,
        r = Math.max(o, -0.2) * 0.045 * (0.7 + 0.5 * Ht(0.6, -0.4, n));
      return (n > 0.2 && (a *= 1 - 0.45 * (n - 0.2)), n < -0.5 && o > 0 && (r *= 0.85), [a, c, r]);
    }),
  );
}
function gh() {
  return T0('b15|nostrils', () =>
    ke(
      [-1, 1].map((t) =>
        Eo(rn(1, q(10, 6), q(6, 4)), [t * 0.03, -0.052, 0.016], [0.8, 0, 0], [0.018, 0.009, 0.012]),
      ),
    ),
  );
}
function Lh() {
  return T0('b15|mouth', () => {
    const t = q(20, 10),
      e = [0, 0, 0],
      n = [];
    for (let s = 0; s <= t; s++) {
      const a = (s / t) * ie,
        c = Math.cos(a),
        r = Math.sin(a),
        i = r > 0 ? r * 0.062 * (1 - 0.25 * c * c) : -Math.pow(Math.abs(r), 0.55) * 0.075;
      (e.push(c * 0.135 * (1 - 0.1 * Math.abs(r)), i, 0), s && n.push(0, s, s + 1));
    }
    const o = new $0();
    return (
      o.setAttribute('position', new W(e, 3)),
      o.setAttribute(
        'normal',
        new W(
          e.map((s, a) => (a % 3 === 2 ? 1 : 0)),
          3,
        ),
      ),
      o.setIndex(n),
      o
    );
  });
}
function Rh() {
  return T0('b15|teeth', () => {
    const t = [],
      e = q(6, 4);
    for (let n = 0; n < e; n++) {
      const o = ((n + 0.5) / e - 0.5) * 0.21,
        s = (0.21 / e) * 0.84;
      t.push(Eo(new fa(s, 0.034, 0.012), [o, 0.045 - Math.abs(o) * 0.12, 0.006]));
    }
    return ke(t.map((n) => (n.deleteAttribute('uv'), n)));
  });
}
function xh() {
  return T0('b15|tongue', () => Eo(rn(1, q(12, 6), q(6, 4)), [0, -0.048, 0.002], null, [0.08, 0.026, 0.012]));
}
function Sh() {
  return T0('b15|tusks', () =>
    ke(
      [-1, 1].map((t) => {
        const e = Ws(t * 0.1, -0.255, -0.01).p,
          n = Ws(t * 0.118, -0.18, 0.03).p,
          o = Ws(t * 0.135, -0.105, 0.035).p;
        return to(
          [R0(...e), R0(n[0], n[1], n[2] + 0.015), R0(o[0] + t * 0.01, o[1], o[2] + 0.01)],
          (s) => 0.03 * (1 - s * 0.85),
          (s) => 0.028 * (1 - s * 0.85),
          q(5, 3),
          q(7, 5),
          { centre: R0(0, -0.1, 0), tip: 0.012 },
        );
      }),
    ),
  );
}
function Xh(t) {
  return T0('b15|lid' + t, () => {
    const e = q(10, 5),
      n = [],
      o = [];
    for (let i = 0; i <= e; i++) {
      const u = i / e,
        l = u * 2 - 1,
        f = 0.74 - 0.36 * (l * -t) - 0.04 * (1 - l * l);
      if ((n.push(l * 1.25, f, 0.42, l * 1.3, 1.3, 0.05), i)) {
        const h = i * 2;
        o.push(h - 2, h - 1, h, h - 1, h + 1, h);
      }
    }
    const s = new $0();
    (s.setAttribute('position', new W(n, 3)), s.setIndex(o), s.computeVertexNormals());
    const a = s.attributes.normal;
    for (let i = 0; i < a.count; i++) a.setXYZ(i, 0, 0, 1);
    const c = s.index.array,
      r = s.attributes.position;
    for (let i = 0; i < c.length; i += 3) {
      const u = r.getX(c[i]),
        l = r.getY(c[i]),
        f = r.getX(c[i + 1]),
        h = r.getY(c[i + 1]),
        d = r.getX(c[i + 2]),
        p = r.getY(c[i + 2]);
      if ((f - u) * (p - l) - (h - l) * (d - u) < 0) {
        const M = c[i + 1];
        ((c[i + 1] = c[i + 2]), (c[i + 2] = M));
      }
    }
    return s;
  });
}
function kh(t) {
  return T0('b15|lidLine' + t, () => {
    const e = q(10, 5),
      n = [],
      o = [];
    for (let r = 0; r <= e; r++) {
      const i = r / e,
        u = i * 2 - 1,
        l = 0.74 - 0.36 * (u * -t) - 0.04 * (1 - u * u),
        f = 0.12 * (1 - 0.6 * u * u) + 0.04;
      if ((n.push(u * 1.22, l + f * 0.4, 0.47, u * 1.22, l - f, 0.47), r)) {
        const h = r * 2;
        o.push(h - 2, h - 1, h, h - 1, h + 1, h);
      }
    }
    const s = new $0();
    (s.setAttribute('position', new W(n, 3)),
      s.setAttribute(
        'normal',
        new W(
          n.map((r, i) => (i % 3 === 2 ? 1 : 0)),
          3,
        ),
      ),
      s.setIndex(o));
    const a = s.index.array,
      c = s.attributes.position;
    for (let r = 0; r < a.length; r += 3) {
      const i = c.getX(a[r]),
        u = c.getY(a[r]),
        l = c.getX(a[r + 1]),
        f = c.getY(a[r + 1]),
        h = c.getX(a[r + 2]),
        d = c.getY(a[r + 2]);
      if ((l - i) * (d - u) - (f - u) * (h - i) < 0) {
        const p = a[r + 1];
        ((a[r + 1] = a[r + 2]), (a[r + 2] = p));
      }
    }
    return s;
  });
}
const $h = [
    [0.24, 0.26, 0.1],
    [0.42, 0.42, 0],
    [0.58, 0.52, -0.2],
    [0.62, 0.7, -0.38],
    [0.56, 0.86, -0.46],
  ],
  Xu = (t) => [R0(t * 0.15, 0.18, 0.12), ...$h.map(([e, n, o]) => R0(t * e, n, o))];
function yh(t) {
  const e = q(19, 9),
    n = q(8, 6),
    o = 7,
    s = Rr(oh, gu);
  return to(
    Xu(t),
    (a) =>
      0.095 *
      (1 - 0.82 * Math.pow(a, 0.9)) *
      (1 + 0.2 * Ht(0.12, 0, a)) *
      (1 + (a < 0.72 ? 0.07 * Math.max(0, Math.sin(a * o * ie)) * (1 - a) : 0)),
    (a) =>
      0.082 *
      (1 - 0.8 * Math.pow(a, 0.9)) *
      (1 + 0.2 * Ht(0.12, 0, a)) *
      (1 + (a < 0.72 ? 0.07 * Math.max(0, Math.sin(a * o * ie)) * (1 - a) : 0)),
    e,
    n,
    {
      centre: R0(0, 0.1, -0.2),
      tip: 0.03,
      col: (a) =>
        xr(
          s,
          0.15 + 0.55 * Ht(0.55, 1, a) + (a < 0.72 ? 0.18 * Math.max(0, -Math.sin(a * o * ie)) * (1 - a) : 0),
        ),
    },
  );
}
function Ah(t, e) {
  const n = new Xe(Xu(t), !1, 'centripetal');
  return { p: n.getPointAt(e), d: n.getTangentAt(e) };
}
function Qc(t, e, n, o, s, a, c = 1) {
  const r = Rr(sh, qc),
    i = Rr(Lu, qc);
  return to(
    t.map((u) => R0(...u)),
    (u) => e * (0.75 + 0.45 * Math.sin(Math.min(1, u * 1.6) * Wt * 0.5)) * Math.pow(1 - u, 1.3),
    (u) => n * (1 - 0.75 * u),
    o,
    s,
    {
      centre: a,
      tip: 0.02,
      col: (u) => (u < 0.4 ? xr(i, 0.55 * (1 - u / 0.4)) : xr(r, c * 0.55 * Ht(0.55, 1, u))),
    },
  );
}
function Eh() {
  return T0('b15|brows', () => {
    const t = [],
      e = q(7, 3),
      n = q(6, 4),
      o = R0(0, 0, -0.1),
      s = (a, c, r, i, u) =>
        t.push(
          Qc(
            [
              a,
              [a[0] + c[0], a[1] + c[1], a[2] + c[2]],
              [a[0] + r[0], a[1] + r[1], a[2] + r[2]],
              [a[0] + i[0], a[1] + i[1], a[2] + i[2]],
            ],
            u,
            0.034,
            e,
            n,
            o,
          ),
        );
    for (const a of [-1, 1]) {
      const c = (r, i) => Ws(a * r, i, -0.004).p;
      (s(c(0.065, 0.112), [a * 0.02, 0.08, 0.03], [a * 0.06, 0.16, 0.02], [a * 0.1, 0.22, -0.04], 0.05),
        s(c(0.145, 0.128), [a * 0.05, 0.075, 0.02], [a * 0.12, 0.14, -0.01], [a * 0.18, 0.21, -0.08], 0.055),
        s(c(0.235, 0.138), [a * 0.07, 0.055, 0], [a * 0.15, 0.11, -0.05], [a * 0.22, 0.17, -0.13], 0.05));
    }
    return ke(t);
  });
}
function Vh() {
  return T0('b15|beard', () => {
    const t = [],
      e = q(8, 4),
      n = q(6, 4),
      o = R0(0, -0.1, 0),
      s = q(6, 4),
      a = (c, r, i, u, l, f) => {
        const h = c * 1.05,
          d = Math.sin(h),
          p = Math.cos(h),
          M = Math.abs(c),
          m = [d * 0.3, -0.21 - (1 - M) * 0.07, p * 0.25 + l],
          b = 0.28 + 0.42 * M,
          L = [Math.sign(c) * Math.sin(b), -Math.cos(b), 0.3 * p],
          g = (x, w = 0, R = 0) => [
            m[0] + L[0] * r * x + Math.sign(c) * R,
            m[1] + L[1] * r * x + w,
            m[2] + L[2] * r * x,
          ];
        t.push(Qc([m, g(0.35), g(0.7, 0.01, 0.02), g(0.95, 0.15, 0.11)], i, u, e, n, o, f));
      };
    for (let c = 0; c < s; c++) {
      const r = (c / (s - 1)) * 2 - 1;
      a(r, 0.5 + (1 - Math.abs(r)) * 0.06, 0.17 - 0.03 * Math.abs(r), 0.055, 0, 0.9 + 0.1 * Math.abs(r));
    }
    if (T.LV === 2)
      for (let c = 0; c < s - 1; c++) {
        const r = ((c + 0.5) / (s - 1)) * 2 - 1;
        a(r, 0.27, 0.19, 0.06, 0.025, 0.7);
      }
    return (
      t.push(
        Qc(
          [
            [0, -0.32, 0.25],
            [0, -0.5, 0.31],
            [0.02, -0.66, 0.31],
            [0.07, -0.78, 0.37],
          ],
          0.14,
          0.06,
          e,
          n,
          o,
        ),
      ),
      ke(t)
    );
  });
}
const Gh = (t) => Fs(t, Lo) * sr;
function vs(t, e, n) {
  const o = Math.hypot(t, n) || 1,
    s = Math.atan2(t, n),
    a = Math.max(0, n / o),
    c = (t / o) ** 2;
  let r = 0;
  r += 0.15 * Math.exp(-(((e - 0.13) / 0.12) ** 2)) * Ht(-0.03, 0.06, e) * a ** 1.6;
  const i = Ht(0.255, 0.3, e) * Ht(0.46, 0.36, e);
  r +=
    0.055 *
    i *
    (Math.exp(-(((s - 0.5) / 0.38) ** 2)) + Math.exp(-(((s + 0.5) / 0.38) ** 2))) *
    (1 - 0.6 * Math.exp(-((s / 0.12) ** 2)));
  const u = Ht(0.34, 0.45, e) * Ht(0.53, 0.47, e);
  ((r += 0.06 * u * c),
    (r += 0.025 * Ht(0.22, 0.32, e) * Ht(0.44, 0.36, e) * Math.exp(-(((Math.abs(s) - 2.55) / 0.3) ** 2))));
  const l = (o + r) / o;
  return [t * l, e, n * l];
}
const Th = [
    -0.03, 0, 0.04, 0.08, 0.12, 0.16, 0.2, 0.24, 0.27, 0.3, 0.33, 0.36, 0.39, 0.42, 0.45, 0.475, 0.495, 0.505,
  ],
  Bh = [-0.03, 0.04, 0.12, 0.2, 0.27, 0.33, 0.39, 0.45, 0.495, 0.505];
function Zh() {
  return (Fe() ? Th : Bh).map((t) => [
    t >= 0.505 ? 0.001 : Fs(Math.min(t, 0.499), Lo) * (t > 0.49 ? 0.6 : 1),
    t,
  ]);
}
function vh() {
  return T0('b15|torso', () => pa(Zh(), q(28, 14), vs));
}
function j1(t, e, n = 0) {
  const o = Fs(Math.min(e, 0.499), Lo),
    [s, a, c] = vs(Math.sin(t) * o, e, Math.cos(t) * o),
    r = 0.01,
    i = Fs(Math.min(e + r, 0.499), Lo),
    u = Fs(Math.min(e - r, 0.499), Lo),
    l = vs(Math.sin(t + r) * o, e, Math.cos(t + r) * o),
    f = vs(Math.sin(t) * i, e + r, Math.cos(t) * i),
    h = vs(Math.sin(t) * u, e - r, Math.cos(t) * u),
    d = R0(l[0] - s, 0, (l[2] - c) * sr),
    p = R0(f[0] - h[0], f[1] - h[1], (f[2] - h[2]) * sr),
    M = new E().crossVectors(d, p).normalize();
  M.x * Math.sin(t) + M.z * Math.cos(t) < 0 && M.negate();
  const m = Fe() ? 0.004 : 0.014;
  return R0(s, a, c * sr).addScaledVector(M, n + m);
}
function Yh() {
  return T0('b15|neck', () =>
    pa(
      [
        [0.16, 0.38],
        [0.15, 0.46],
        [0.13, 0.52],
        [0.11, 0.57],
        [0, 0.62],
      ],
      q(14, 7),
      (t, e, n) => [t, e, n * 0.9 - 0.01],
    ),
  );
}
const Ro = 0.034;
function wi(t, e) {
  const n = new Xe(
    t.map(([o, s]) => j1(o, s, Ro * 0.85)),
    !1,
    'centripetal',
  );
  return to(
    n.getSpacedPoints(e),
    () => Ro,
    () => Ro * 0.85,
    e,
    q(5, 4),
    { centre: R0(0, 0.25, 0), root: !1, tip: !1 },
  );
}
const gi = [
  [-1.05, 0.02],
  [-0.6, 0.11],
  [-0.25, 0.2],
  [0, 0.25],
  [0.35, 0.33],
  [0.72, 0.41],
  [1.05, 0.465],
  [1.45, 0.49],
  [1.95, 0.475],
  [2.4, 0.42],
  [2.75, 0.33],
];
function _h() {
  return T0('b15|ropes', () =>
    ke([
      wi(gi, q(30, 10)),
      wi(
        gi.map(([t, e]) => [-t, e]),
        q(30, 10),
      ),
    ]),
  );
}
function Hh() {
  return T0('b15|knot', () => {
    const t = j1(0, 0.25, 0.035),
      e = [];
    for (const n of Fe() ? [-1, 1] : []) {
      const o = [];
      for (let s = 0; s < 9; s++) {
        const a = (s / 9) * ie;
        o.push(
          R0(
            t.x + n * 0.045 + Math.cos(a) * 0.04 * n,
            t.y + 0.01 + Math.sin(a) * 0.033,
            t.z + 0.012 + Math.sin(a) * 0.01,
          ),
        );
      }
      e.push(B2(o, Ro * 0.75, Ro * 0.7, q(6, 4), { centre: R0(t.x + n * 0.045, t.y + 0.01, t.z - 0.05) }));
    }
    return (e.push(Eo(rn(1, q(12, 6), q(8, 5)), [t.x, t.y, t.z + 0.01], null, [0.048, 0.042, 0.036])), ke(e));
  });
}
function zh(t) {
  return T0('b15|tok|' + t, () =>
    To(
      [
        [t * 0.9, -t * 1.42],
        [t * 1.02, -t * 1.48],
        [t * 1.05, -t * 1.38],
        [t * 0.9, -t * 0.95],
        [t * 0.78, -t * 0.55],
        [t * 0.6, -t * 0.3],
        [t * 0.3, -t * 0.18],
        [0, -t * 0.15],
      ],
      q(14, 7),
      0,
      ie,
      !0,
    ),
  );
}
function Ih(t) {
  return T0('b15|tokRim|' + t, () =>
    ke([
      Eo(new be(t * 1, t * 0.14, q(5, 3), q(16, 8)), [0, -t * 1.43, 0], [Wt / 2, 0, 0]),
      Eo(new be(t * 0.24, t * 0.09, q(4, 3), q(10, 6)), [0, -t * 0.08, 0]),
    ]),
  );
}
const t2 = 0.28 * Lo,
  Kh = 0.45 * Lo,
  ku = 0.2,
  Nh = (t) => Math.sin(t * 11 + 0.4) * 0.6 + Math.sin(t * 5 - 0.3) * 0.4,
  $u = (t, e) => (t2 + (Kh - t2) * Math.pow(e, 0.85)) * (1 + 0.045 * e * Nh(t));
function Li(t, e) {
  const n = [],
    o = [],
    s = [],
    a = e + 1;
  t.forEach(([r, i, u], l) => {
    for (let f = 0; f <= e; f++) {
      const h = ((f % e) / e) * ie,
        d = $u(h, Math.min(1, i)) * r + u;
      (n.push(Math.sin(h) * d, -i * ku, Math.cos(h) * d), o.push(f / e, l / (t.length - 1)));
    }
  });
  for (let r = 0; r < t.length - 1; r++)
    for (let i = 0; i < e; i++) {
      const u = r * a + i,
        l = u + a;
      s.push(u, l, u + 1, u + 1, l, l + 1);
    }
  const c = new $0();
  return (
    c.setAttribute('position', new W(n, 3)),
    c.setAttribute('uv', new W(o, 2)),
    c.setIndex(s),
    c.computeVertexNormals(),
    bu(c),
    c
  );
}
function Ri(t, e, n) {
  const o = t.attributes.normal;
  if (o.getX(e) * n[0] + o.getY(e) * n[1] + o.getZ(e) * n[2] < 0) {
    const s = t.index.array;
    for (let a = 0; a < s.length; a += 3) {
      const c = s[a + 1];
      ((s[a + 1] = s[a + 2]), (s[a + 2] = c));
    }
    (t.computeVertexNormals(), bu(t));
  }
  return t;
}
function xi(t) {
  return T0('b15|skirt|' + t, () => {
    const e = q(40, 16);
    if (t === 'main') {
      const o = q(6, 3),
        s = [];
      for (let a = 0; a <= o; a++) s.push([1, (a / o) * 0.86, 0]);
      return Ri(Li(s, e), Math.round(o / 2) * (e + 1), [0, 0, 1]);
    }
    return Ri(
      Li(
        [
          [0.955, 0.98, -0.012],
          [0.975, 1.035, -0.004],
          [1, 1.05, 0.012],
          [1, 1.02, 0.026],
          [1, 0.93, 0.022],
          [1, 0.84, 0.008],
        ],
        e,
      ),
      4 * (e + 1),
      [0, 0, 1],
    );
  });
}
const Ph = 0.34;
function ar(t, e, n) {
  const o = t * Ph,
    s = e * 1.12,
    a = $u(o, Math.min(1, s)) + 0.018 + 0.01 * e + (s > 1 ? (s - 1) * 0.25 : 0);
  return n.set(Math.sin(o) * a, -s * ku - 0.01, Math.cos(o) * a);
}
function Dh() {
  return T0('b15|apron', () => {
    const t = q(10, 4),
      e = q(6, 3),
      n = [],
      o = [],
      s = [],
      a = new E();
    for (let u = 0; u <= e; u++)
      for (let l = 0; l <= t; l++) {
        const f = (l / t) * 2 - 1,
          h = u / e;
        (ar(f * (1 - 0.12 * h * h * 0), h, a),
          u === e && (a.y -= 0.03 * (1 - Math.abs(f))),
          n.push(a.x, a.y, a.z),
          o.push((f + 1) / 2, h));
      }
    for (let u = 0; u < e; u++)
      for (let l = 0; l < t; l++) {
        const f = u * (t + 1) + l,
          h = f + t + 1;
        s.push(f, h, f + 1, f + 1, h, h + 1);
      }
    const c = new $0();
    (c.setAttribute('position', new W(n, 3)),
      c.setAttribute('uv', new W(o, 2)),
      c.setIndex(s),
      c.computeVertexNormals());
    const r = c.attributes.normal,
      i = Math.floor(e / 2) * (t + 1) + Math.floor(t / 2);
    if (r.getZ(i) < 0) {
      const u = c.index.array;
      for (let l = 0; l < u.length; l += 3) {
        const f = u[l + 1];
        ((u[l + 1] = u[l + 2]), (u[l + 2] = f));
      }
      c.computeVertexNormals();
    }
    return c.translate(0, 0.01, -Z2);
  });
}
const Z2 = t2 + 0.03;
function Oh() {
  return T0('b15|apronEdge', () => {
    const t = new E(),
      e = [],
      n = q(8, 4);
    for (let o = 0; o <= n; o++)
      e.push(
        ar(-1, o / n, t)
          .clone()
          .add(R0(0, 0, 0)),
      );
    for (let o = 1; o <= n; o++) {
      const s = -1 + (o / n) * 2,
        a = ar(s, 1, t).clone();
      ((a.y -= 0.03 * (1 - Math.abs(s))), e.push(a));
    }
    for (let o = n - 1; o >= 0; o--) e.push(ar(1, o / n, t).clone());
    return to(
      e,
      () => 0.022,
      () => 0.009,
      e.length * 1,
      q(5, 4),
      { centre: R0(0, 0, 0), root: 0, tip: 0 },
    ).translate(0, 0.01, -Z2);
  });
}
function Fh() {
  return T0('b15|belt', () => {
    const t = q(32, 14),
      e = [];
    for (let n = 0; n < t; n++) e.push(j1((n / t) * ie, 0.015, 0.018));
    return B2(e, 0.016, 0.05, q(4, 4), { centre: R0(0, 0.015, 0) });
  });
}
function Ch() {
  return T0('b15|plaque', () => {
    const t = To(
      [
        [0, 0.022],
        [0.05, 0.02],
        [0.075, 0.014],
        [0.085, 0],
        [0, -0.004],
      ],
      q(18, 8),
      0,
      ie,
      !0,
    );
    t.rotateX(Wt / 2);
    const e = j1(0, 0.02, 0.05);
    return (t.translate(e.x, e.y, e.z), t);
  });
}
function Uh(t, e) {
  return e
    ? T0('b15|lin', () => rn(0.001, 4, 3))
    : T0('b15|fore' + t, () =>
        pa(
          [
            [0, -0.157],
            [0.06, -0.152],
            [0.092, -0.142],
            [0.102, -0.125],
            [0.098, -0.1],
            [0.088, -0.07],
            [0.078, -0.035],
            [0.07, 0],
            [0.06, 0.03],
            [0.04, 0.045],
            [0, 0.05],
          ]
            .filter((n, o, s) => Fe() || o % 2 === 0 || o === s.length - 1)
            .map(([n, o]) => [n * t, o]),
          q(14, 7),
          (n, o, s) => [n * 0.92, o, s],
        ),
      );
}
function Wh(t) {
  return T0('b15|upper' + t, () =>
    pa(
      [
        [0, -0.222],
        [0.036, -0.212],
        [0.054, -0.19],
        [0.06, -0.15],
        [0.066, -0.1],
        [0.078, -0.05],
        [0.088, -0.01],
        [0.085, 0.03],
        [0.065, 0.065],
        [0.035, 0.083],
        [0, 0.088],
      ]
        .filter((e, n, o) => Fe() || n % 2 === 0 || n === o.length - 1)
        .map(([e, n]) => [e * t, n]),
      q(12, 7),
      (e, n, o) => [e * (0.95 + 0.07 * Ht(-0.08, 0.02, n)), n, o * 0.95],
    ),
  );
}
function qh(t) {
  return T0('b15|palm' + t, () => {
    const e = -t,
      n = [];
    n.push(
      Ma(q(12, 6), q(8, 4), (a, c, r) => {
        const u =
          Math.pow(Math.abs(a) ** 2.6 + Math.abs(c) ** 2.6 + Math.abs(r) ** 2.6, 0.3846153846153846) || 1;
        let l = (a / u) * 0.062,
          f = (c / u) * 0.1 - 0.09,
          h = (r / u) * (0.115 - 0.02 * Ht(-0.2, 0.9, c));
        return ((l += e * 0.012 * (1 - Math.abs(r / u))), [l, f, h]);
      }),
    );
    const o = [-0.075, -0.026, 0.024, 0.072],
      s = [0.1, 0.125, 0.12, 0.095];
    for (let a = 0; a < 4; a++) {
      const c = o[a],
        r = s[a],
        i = -0.165;
      n.push(
        to(
          [
            R0(0, i + 0.02, c),
            R0(e * 0.006, i - r * 0.45, c * 1.08),
            R0(e * 0.02, i - r * 0.85, c * 1.14),
            R0(e * 0.035, i - r, c * 1.15),
          ],
          (u) => 0.026 * (1 - 0.25 * u),
          (u) => 0.028 * (1 - 0.25 * u),
          q(3, 1),
          q(5, 3),
          { up: R0(e, 0, 0), tip: 0.012 },
        ),
      );
    }
    return (
      n.push(
        to(
          [R0(e * 0.03, -0.04, 0.07), R0(e * 0.045, -0.08, 0.13), R0(e * 0.04, -0.12, 0.165)],
          (a) => 0.034 * (1 - 0.25 * a),
          (a) => 0.03 * (1 - 0.2 * a),
          q(3, 1),
          q(5, 3),
          { up: R0(e, 0, 0), tip: 0.014 },
        ),
      ),
      ke(n)
    );
  });
}
function jh(t) {
  return T0('b15|foot' + t, () => {
    const e = Ma(q(12, 6), q(7, 4), (o, s, a) => {
        let c = o * 0.08 * t,
          r = -0.14 + s * 0.05,
          i = 0.03 + a * (a > 0 ? 0.11 : 0.085) * 1.05;
        return (
          r < -0.172 && (r = -0.172 - (r + 0.172) * 0.25),
          s > 0.5 && a < 0.3 && (r += 0.02 * (s - 0.5) * 2),
          [c, r, i]
        );
      }),
      n = [];
    for (let o = 0; o < (Fe() ? 3 : 0); o++) {
      const s = (o - 1) * 0.045 * t;
      n.push(
        Eo(rn(1, q(6, 5), q(4, 4)), [s, -0.158, 0.135 - Math.abs(o - 1) * 0.012], null, [
          0.03 * t,
          0.022,
          0.032,
        ]),
      );
    }
    return ke([e, ...n]);
  });
}
const rs = 0.56,
  yu = 1.08,
  ac = yu + 0.12,
  rr = [
    [0.985, 0.075],
    [0.94, 0.15],
    [0.9, 0.24],
    [0.87, 0.34],
    [0.85, 0.44],
    [0.835, 0.52],
    [0.82, 0.6],
    [0.808, 0.68],
    [0.8, 0.75],
    [0.77, 0.81],
    [0.71, 0.865],
    [0.62, 0.91],
    [0.5, 0.945],
    [0.34, 0.975],
    [0.15, 1],
    [0, 1.01],
  ].map(([t, e]) => [t * rs, e]),
  Jh = [
    [0.985, 0.075],
    [0.9, 0.24],
    [0.85, 0.44],
    [0.82, 0.6],
    [0.8, 0.75],
    [0.71, 0.865],
    [0.5, 0.945],
    [0.15, 1],
    [0, 1.01],
  ].map(([t, e]) => [t * rs, e]);
function J1(t) {
  for (let e = 0; e < rr.length - 1; e++) {
    const [n, o] = rr[e],
      [s, a] = rr[e + 1];
    if (t <= a) return n + (s - n) * Math.max(0, (t - o) / (a - o));
  }
  return 0;
}
const Qh = 10;
function Si(t, e) {
  if (e < 0.8 || e > 0.985) return 0;
  const n = ((t / ie) * Qh + 0.5) % 1,
    o = Math.abs(n - 0.5) * 2,
    s = (e - 0.8) / 0.18,
    a = 0.85 * Math.sqrt(Math.max(0, s)) * (1 - 0.35 * s);
  return Ht(a + 0.06, a - 0.06, o) * Ht(0, 0.08, s) * Ht(1, 0.85, s);
}
function td() {
  return T0('b15|bellBody', () => {
    const t = Fe() ? rr : Jh,
      e = pa(
        t,
        q(36, 16),
        (o, s, a) => {
          const c = Math.hypot(o, a);
          if (c < 1e-5) return [o, s, a];
          const r = Math.atan2(o, a),
            i = 1 + (Fe() ? ((0.018 * Si(r, s)) / Math.max(0.2, c)) * rs : 0);
          return [o * i, s, a * i];
        },
        !0,
      ),
      n = Rr(Jc, jc);
    return ph(e, (o, s, a) => {
      const c = Math.atan2(o, a),
        r = 0.5 + 0.5 * Math.sin(c * 3 + s * 7) * Math.sin(c * 5 - s * 11 + 1.3),
        i = 0.12 + 0.2 * Ht(0.3, 0.95, s) + 0.22 * r * r + 0.5 * Si(c, s);
      return xr(n, Math.min(0.85, i));
    });
  });
}
function ed() {
  return T0('b15|bellLip', () =>
    To(
      [
        [0.88, 0.07],
        [0.9, 0.005],
        [0.97, -0.012],
        [1.045, 0.004],
        [1.06, 0.035],
        [1.035, 0.07],
        [0.98, 0.095],
      ]
        .filter((t, e) => Fe() || (e !== 1 && e !== 4))
        .map(([t, e]) => [t * rs, e]),
      q(34, 14),
      0,
      ie,
      !0,
    ),
  );
}
function nd() {
  return T0('b15|bellIn', () =>
    To(
      [
        [0.885, 0.06],
        [0.84, 0.35],
        [0.74, 0.62],
        [0.45, 0.8],
        [0, 0.84],
      ].map(([t, e]) => [t * rs, e]),
      q(24, 8),
      0,
      ie,
    ),
  );
}
function od() {
  return T0('b15|bellBands', () => {
    const t = [];
    for (const e of [0.45, 0.78]) {
      const n = J1(e);
      t.push(
        To(
          [
            [n - 0.004, e - 0.03],
            [n + 0.014, e - 0.02],
            [n + 0.014, e + 0.02],
            [n - 0.004, e + 0.03],
          ],
          q(32, 12),
          0,
          ie,
          !0,
        ),
      );
    }
    for (let e = 0; e < (Fe() ? 4 : 0); e++) {
      const n = Wt / 4 + (e * Wt) / 2,
        o = [];
      for (let s = 0; s <= 4; s++) {
        const a = 0.47 + (s / 4) * 0.29,
          c = J1(a) + 0.006;
        o.push(R0(Math.sin(n) * c, a, Math.cos(n) * c));
      }
      t.push(
        to(
          o,
          () => 0.02,
          () => 0.008,
          q(4, 2),
          q(4, 4),
          { centre: R0(0, 0.6, 0), root: 0, tip: 0, rot: Wt / 4 },
        ),
      );
    }
    return ke(t);
  });
}
function sd() {
  return T0('b15|bellStuds', () => {
    const t = [],
      e = To(
        [
          [0.034, 0],
          [0.024, 0.026],
          [0, 0.036],
        ],
        q(6, 4),
      ),
      n = Fe() ? [0.53, 0.615, 0.7] : [0.56, 0.68];
    for (let o = 0; o < 4; o++)
      for (const s of [-0.22, 0.22])
        for (const a of n) {
          const c = (o * Wt) / 2 + s,
            r = J1(a) - 0.004,
            i = R0(Math.sin(c), 0.12, Math.cos(c)).normalize();
          t.push(xu(e.clone().rotateX(Wt / 2), [Math.sin(c) * r, a, Math.cos(c) * r], i));
        }
    return ke(t);
  });
}
function ad() {
  return T0('b15|bellSeats', () => {
    const t = [],
      e = To(
        [
          [0, 0.016],
          [0.035, 0.016],
          [0.05, 0.01],
          [0.075, 0.012],
          [0.085, 0],
        ],
        q(16, 8),
        0,
        ie,
        !0,
      ).rotateX(Wt / 2);
    for (const n of [Wt / 2, -Wt / 2]) {
      const s = J1(0.27) - 0.004;
      t.push(xu(e, [Math.sin(n) * s, 0.27, Math.cos(n) * s], R0(Math.sin(n), 0.1, Math.cos(n))));
    }
    return ke(t);
  });
}
function rd() {
  return T0('b15|bellRope', () => {
    const t = q(28, 12),
      e = [],
      n = 0.835;
    for (let o = 0; o < t; o++) {
      const s = (o / t) * ie,
        a = J1(n) + Ro * 0.8;
      e.push(R0(Math.sin(s) * a, n + 0.012 * Math.sin(s * 2), Math.cos(s) * a));
    }
    return B2(e, Ro, Ro * 0.9, q(5, 4), { centre: R0(0, n, 0) });
  });
}
function cd() {
  return T0('b15|bellHanger', () => {
    const t = [
        To(
          [
            [0.15, 1],
            [0.15, 1.025],
            [0.11, 1.05],
            [0, 1.055],
          ],
          q(16, 8),
          0,
          ie,
          !0,
        ),
      ],
      e = [
        R0(-0.13, 1.03, 0),
        R0(-0.145, 1.12, 0),
        R0(-0.105, 1.22, 0),
        R0(-0.04, 1.26, 0),
        R0(0.04, 1.26, 0),
        R0(0.105, 1.22, 0),
        R0(0.145, 1.12, 0),
        R0(0.13, 1.03, 0),
      ];
    return (
      t.push(
        to(
          e,
          (n) => 0.028 + 0.018 * (Math.abs(n - 0.5) * 2) ** 2,
          (n) => 0.034 + 0.018 * (Math.abs(n - 0.5) * 2) ** 2,
          q(14, 7),
          q(7, 5),
          { up: R0(0, 0, 1), root: 0.01, tip: 0.01 },
        ),
      ),
      ke(
        t.map(
          (n) => (
            n.attributes.uv ||
              n.setAttribute('uv', new E0(new Float32Array(n.attributes.position.count * 2), 2)),
            n
          ),
        ),
      )
    );
  });
}
const id = [
    [0.15, 0],
    [0.05, 0.2],
    [0.2, 0.38],
    [0.02, 0.56],
    [0.14, 0.74],
  ],
  ud = [
    [0.2, 0.38],
    [0.34, 0.47],
    [0.4, 0.58],
  ];
function ld(t, e) {
  return t.map(([n, o]) => {
    const s = Wt + n,
      a = J1(Math.max(0.08, o)) + e;
    return [Math.sin(s) * a, Math.max(0, o), Math.cos(s) * a];
  });
}
function hd(t, e, n, o, s) {
  const a = R0(e[0] - t[0], e[1] - t[1], e[2] - t[2]),
    c = a.length();
  a.normalize();
  const r = R0(s[0], s[1], s[2]);
  r.addScaledVector(a, -r.dot(a)).normalize();
  const i = new E().crossVectors(a, r),
    u = new i1().makeBasis(i, a, r).setPosition((t[0] + e[0]) / 2, (t[1] + e[1]) / 2, (t[2] + e[2]) / 2),
    l = new fa(n, c + n * 0.6, o);
  return (l.deleteAttribute('uv'), l.applyMatrix4(u));
}
function Xi(t) {
  return T0('b15|crack' + t, () => {
    const e = [],
      n = t ? 0.034 : 0.058,
      o = t ? 0.011 : 0.004;
    for (const [s, a] of [
      [id, 1],
      [ud, 0.6],
    ]) {
      const c = ld(s, o);
      for (let r = 0; r < c.length - 1; r++)
        e.push(
          hd(c[r], c[r + 1], n * a * (1 - (0.25 * r) / c.length), t ? 0.01 : 0.008, [c[r][0], 0, c[r][2]]),
        );
    }
    return ke(e);
  });
}
const dd = {
    atk: [li, hi],
    atk2: [ii(li), ii(hi)],
    cast: Ko({
      SRX: -1.55,
      SLX: -1.55,
      SRZ: -0.12,
      SLZ: -0.12,
      ERX: -0.05,
      ELX: -0.05,
      BX: 0.2,
      BF: 0.12,
      BY: -0.13,
      HX: -0.12,
      TX: 0.04,
      LRZ: 0.45,
      LLZ: 0.45,
      LRX: -0.3,
      LLX: -0.3,
      KR: 0.8,
      KL: 0.8,
    }),
    castUp: [
      Ko({
        SRX: -2.9,
        SLX: -2.9,
        SRZ: 0.35,
        SLZ: 0.35,
        ERX: -0.3,
        ELX: -0.3,
        HX: -0.4,
        BX: -0.15,
        BY: 0.03,
        TX: -0.06,
      }),
      Ko({
        SRX: -0.55,
        SLX: -0.55,
        SRZ: 0.22,
        SLZ: 0.22,
        ERX: -0.1,
        ELX: -0.1,
        BX: 0.6,
        BY: -0.2,
        TX: 0.16,
        HX: 0.1,
        LRX: -0.55,
        LLX: -0.55,
        KR: 0.9,
        KL: 0.9,
        LRZ: 0.42,
        LLZ: 0.42,
      }),
    ],
    spin: Ko({
      SRZ: 1.45,
      SLZ: 1.45,
      SRX: 0,
      SLX: 0,
      ERX: -0.05,
      ELX: -0.05,
      BX: 0.06,
      LRZ: 0.28,
      LLZ: 0.28,
      KR: 0.35,
      KL: 0.35,
    }),
    dash: Ko({
      BX: 0.35,
      BY: -0.1,
      BF: 0.25,
      TY: 0.5,
      HY: -0.4,
      SRX: -1.6,
      SRZ: -0.05,
      ERX: -0.05,
      SLX: 0.4,
      SLZ: 0.3,
      ELX: -1.2,
      LRX: -0.8,
      KR: 0.8,
      LLX: 0.6,
      KL: 0.3,
    }),
    hit: Ko({
      BX: -0.12,
      BY: -0.03,
      HX: -0.2,
      TX: -0.08,
      SRZ: 0.45,
      SLZ: 0.45,
      SRX: -0.35,
      SLX: -0.35,
      ERX: -0.6,
      ELX: -0.6,
    }),
  },
  fd = Ko({
    BX: 0.06,
    BY: -0.05,
    HX: 0.04,
    SRX: -0.4,
    SRZ: 0.42,
    ERX: -0.7,
    SLX: -0.4,
    SLZ: 0.42,
    ELX: -0.7,
    LRZ: 0.28,
    LLZ: 0.28,
    KR: 0.38,
    KL: 0.38,
    LRX: -0.15,
    LLX: -0.15,
  });
function pd(t = {}) {
  return (T.begin(t), T.LV === 0 ? X2('bell', t) : Md(t));
}
function Md(t) {
  const e = Fe(),
    n = J3({
      scale: fh,
      tw: Lo,
      top: je,
      headGeo: bh,
      skirt: { color: $a, bot: 0.45, len: 0.2, jag: 0 },
      legs: { thigh: $a, shin: je, foot: je, thick: 1.6 },
      arms: {
        upper: je,
        shoulder: je,
        forearm: je,
        hand: je,
        cuff: ec,
        thick: 1.8,
        wide: !0,
        sleeveGeo: Uh,
        lining: 66051,
      },
      face: { none: !0, skin: je },
    }),
    { M: o, torso: s, head: a, rig: c } = n,
    r = o.t(ec),
    i = o.t(qc),
    u = o.t(gu),
    l = o.t(je),
    f = o.t(ih),
    h = dh();
  ((s.children[0].geometry = vh()),
    Q0(s.children[0], 0.35),
    s.add(
      Q0(
        th(Y0(Yh(), l, { outline: !1 }), n.neck, (X, G) => Ht(0.43, 0.53, G)),
        0.35,
      ),
    ),
    n.skirt && c.remove(n.skirt));
  for (const X of [n.hipR, n.hipL])
    for (const G of X.children)
      if (G.isMesh && G.material.color.getHex() === $a) {
        Et(G, 'weave', [8, 4], 0.3);
        for (const O of G.children.slice()) O.userData.isOutline && G.remove(O);
      }
  Q0(a.children[0], 0.35);
  const d = [];
  for (const X of [-1, 1]) {
    const G = new j();
    (sc(G, X * 0.152, 0.01, 0.004, X * 0.1),
      a.add(G),
      G.add(Y0(e ? rn(1, 12, 8) : rn(1, 10, 8), wu(...hh), { outline: !1, scale: [0.08, 0.076, 0.03] })),
      G.add(
        Y0(rn(1, 8, 6), f1(1312776), {
          outline: !1,
          pos: [-X * 0.006, -0.006, 0.024],
          scale: [0.022, 0.028, 0.012],
        }),
      ));
    const O = new j();
    (O.scale.set(0.08, 0.076, 0.075),
      G.add(O),
      O.add(Q0(Y0(Xh(X), o.t(fi), { outline: !1 }), 0.3)),
      O.add(Y0(kh(X), f1(3810328), { outline: !1 })),
      d.push(G));
  }
  n.eyes = d;
  {
    const X = new j();
    (sc(X, 0, -0.06, -0.012),
      a.add(X),
      X.add(Q0(Xa(Y0(wh(), l, { outline: ms(ao) }), 0.6), 0.35)),
      X.add(Y0(gh(), f1(4860450), { outline: !1 })));
  }
  {
    const X = new j();
    (sc(X, 0, -0.215, 0.012),
      a.add(X),
      X.add(Y0(Lh(), f1(ah), { outline: !1 })),
      X.add(Y0(Rh(), f1(rh), { outline: !1 })),
      X.add(Y0(xh(), f1(lh), { outline: !1 })));
  }
  a.add(Q0(Xa(Y0(Sh(), u, { outline: ms(ao) }), 0.7), 0.5));
  for (const X of [-1, 1]) {
    a.add(
      Et(
        Q0(
          Y0(
            T0('b15|horn' + X, () => yh(X)),
            u,
            { outline: Ms },
          ),
          0.5,
        ),
        'wood',
        [2, 6],
        0.2,
      ),
    );
    const { p: G, d: O } = Ah(X, 0.2),
      x0 = Y0(
        T0('b15|hornRing', () => new be(0.098, 0.022, q(4, 3), q(14, 6))),
        r,
        { outline: !1 },
      );
    (x0.position.copy(G),
      x0.quaternion.setFromUnitVectors(sa, O),
      a.add(Et(Q0(x0, 1), 'engrave', [6, 1], 0.5)));
  }
  a.add(Et(Q0(Xa(Y0(Eh(), i, { outline: ao }), 0.8), 0.45), 'hair', [1.5, 1], 0.15));
  const p = ps(new j());
  (p.position.set(0, -0.2, 0.1),
    a.add(p),
    p.add(
      Et(
        Q0(
          Y0(
            T0('b15|beardP', () => Vh().clone().translate(0, 0.2, -0.1)),
            i,
            { outline: ao },
          ),
          0.45,
        ),
        'hair',
        [1.5, 1],
        0.15,
      ),
    ));
  const M = [];
  for (const X of [-1, 1]) {
    const G = ps(new j());
    (G.position.set(X * 0.43, -0.12, -0.03),
      a.add(G),
      G.add(
        Et(
          Q0(
            Y0(
              T0('b15|earring', () => new be(0.07, 0.019, q(4, 3), q(14, 6))),
              r,
              { outline: ms(ao), pos: [0, -0.07, 0], rot: [0, Wt / 2, 0] },
            ),
            1,
          ),
          'engrave',
          [6, 1],
          0.4,
        ),
      ),
      M.push(G));
  }
  (s.add(Et(Q0(Y0(_h(), f, { outline: !1 }), 0.3), 'twill', [2, 30], 0.6)),
    s.add(Et(Q0(Y0(Hh(), f, { outline: !1 }), 0.3), 'twill', [2, 4], 0.6)));
  const m = j1(0, 0.25, 0.04),
    b = ps(new j());
  (b.position.set(m.x, m.y - 0.035, m.z + 0.02),
    s.add(b),
    b.add(Et(Q0(Y0(zh(0.065), o.t(jc), { outline: ms(ao) }), 0.6), 'engrave', [3, 2], 0.3)),
    b.add(Q0(Y0(Ih(0.065), o.t(ka), { outline: !1 }), 1)),
    b.add(Y0(e ? rn(0.018, 8, 6) : T.gem(0.018, 6, 2), h, { outline: !1, pos: [0, -0.1, 0] })));
  {
    const X = j1(0, 0.1, 0.002);
    s.add(
      Y0(
        T0('b15|navel', () => Eo(rn(1, q(10, 6), q(6, 4)), [X.x, X.y, X.z], null, [0.018, 0.012, 0.006])),
        o.t(fi),
        { outline: !1 },
      ),
    );
  }
  (s.add(Et(Q0(Y0(Fh(), r, { outline: !1 }), 1), 'engrave', [2, 20], 0.5)),
    s.add(Et(Q0(Y0(Ch(), r, { outline: !1 }), 1), 'engrave', [3, 3], 0.6)));
  const L = new j();
  ((L.position.y = 0.05),
    c.add(L),
    (n.skirt = L),
    L.add(Et(Y0(xi('main'), o.t($a, { side: xe }), { outline: Ms }), 'brocade', [14, 2], 0.3)),
    L.add(Et(Q0(Y0(xi('hem'), r, { outline: Ms }), 1), 'border', [24, 1], 0.6, di)));
  const g = ps(new j());
  (g.position.set(0, -0.01, Z2),
    L.add(g),
    g.add(Et(Y0(Dh(), o.t(Lu, { side: xe }), { outline: ms(ao) }), 'brocade', [2, 2], 0.4)),
    g.add(Et(Q0(Y0(Oh(), r, { outline: !1 }), 1), 'engrave', [2, 12], 0.5)));
  for (const [X, G] of [
    [n.handR, -1],
    [n.handL, 1],
  ])
    for (const O of X.children)
      O.isMesh && ((O.geometry = qh(G)), O.scale.setScalar(1.15), Q0(O, 0.35), Xa(O, 0.75));
  for (const X of [n.elR, n.elL]) {
    for (const G of X.children.slice())
      G.isMesh &&
        (G.material.color.getHex() === 66051 ||
          (G.material.color.getHex() === je && !n.sleeves.includes(G))) &&
        X.remove(G);
    for (const G of X.children)
      if (G.isMesh && G.material.color.getHex() === ec) {
        ((G.geometry = T0('b15|cuff', () => new be(0.188, 0.03, q(4, 3), q(16, 6)))), (G.position.y = -0.13));
        for (const O of G.children.slice()) O.userData.isOutline && G.remove(O);
        Et(Q0(G, 1), 'engrave', [6, 1], 0.5);
      }
    X.add(
      Et(
        Q0(
          Y0(
            T0('b15|armlet', () => new be(0.17, 0.032, q(4, 3), q(16, 6))),
            r,
            { outline: !1, pos: [0, -0.02, 0], rot: [Wt / 2, 0, 0] },
          ),
          1,
        ),
        'engrave',
        [8, 1],
        0.5,
      ),
    );
  }
  for (const X of [n.kneeR, n.kneeL])
    X.add(
      Et(
        Q0(
          Y0(
            T0('b15|anklet', () => new be(0.12, 0.03, q(4, 3), q(14, 6))),
            r,
            { outline: !1, pos: [0, -0.08, 0], rot: [Wt / 2, 0, 0] },
          ),
          1,
        ),
        'engrave',
        [6, 1],
        0.5,
      ),
    );
  for (const X of n.shoes || []) X.geometry = jh(1.6);
  for (const X of [n.shR, n.shL])
    for (const G of X.children) G.isMesh && ((G.geometry = Wh(1.8)), Q0(G, 0.35));
  for (const X of [n.elR, n.elL])
    for (const G of X.children) G.isMesh && G.material.color.getHex() === je && Q0(G, 0.35);
  for (const X of [n.kneeR, n.kneeL])
    for (const G of X.children) G.isMesh && G.material.color.getHex() === je && Q0(G, 0.35);
  const x = -(Gh(0.2) + rs * 0.86),
    w = ps(new j());
  (w.position.set(0, -0.14 + ac * Math.cos(0.1), x + ac * Math.sin(0.1)), (w.rotation.x = 0.1), s.add(w));
  const R = new j();
  ((R.position.y = -ac),
    w.add(R),
    R.add(Et(Q0(Y0(td(), o.t(jc), { outline: Ms }), 0.5), 'brocade', [10, 4], 0.3)),
    R.add(Et(Q0(Y0(ed(), o.t(ka), { outline: Ms }), 1), 'border', [22, 5], 0.45, di)),
    R.add(Y0(nd(), o.t(uh, { side: xe }), { outline: !1 })),
    R.add(Et(Q0(Y0(od(), o.t(Jc), { outline: !1 }), 0.6), 'border', [30, 15], 0.35)),
    R.add(Q0(Y0(sd(), o.t(ka), { outline: !1 }), 1)),
    e && R.add(Et(Q0(Y0(ad(), o.t(Jc), { outline: !1 }), 0.6), 'engrave', [2, 2], 0.5)),
    R.add(Et(Q0(Y0(rd(), f, { outline: !1 }), 0.3), 'twill', [2, 12], 0.6)),
    R.add(Et(Q0(Y0(cd(), o.t(ka), { outline: ao }), 1), 'engrave', [3, 3], 0.5)),
    R.add(Y0(e ? rn(0.032, 10, 8) : T.gem(0.032, 6, 2), h, { outline: !1, pos: [0, 1.29, 0] })),
    R.add(Y0(Xi(!1), o.t(ch), { outline: !1 })),
    R.add(Y0(Xi(!0), h, { outline: !1 })));
  const $ = new ot();
  ($.position.set(0, yu * 0.5, 0), R.add($), (n.anchors.bell = $), (n.joints = [n.handR, n.handL]));
  const Y = new ot();
  (Y.position.set(0, -0.26, 0), n.handR.add(Y));
  const z = new ot();
  (z.position.set(0, 0.26, 0.24), s.add(z), (n.anchors.weaponTip = Y), (n.anchors.chest = z));
  const _ = n.root;
  return (
    n.sec.push((X) => {
      const G = X.time + X.seed,
        O = X.run;
      eh(X, n.handR, n.handL, 0.35);
      const x0 = X.base === 'run' ? Math.abs(Math.sin(X.runPh)) : 0,
        Z0 = 0.1 + Math.sin(G * 1.3) * 0.015 + O * (0.12 + x0 * 0.06) - X.P[nh.TX] * 0.3;
      (w.rotation.set(Math.max(0.03, Z0), 0, Math.sin(G * 0.9) * 0.02 + nc(X, 'spin', 0.1, 0.9) * 0.18),
        p.rotation.set(
          Math.sin(G * 1.7) * 0.025 - O * 0.05,
          Math.sin(G * 1.1) * 0.02,
          Math.sin(G * 1.3 + 1) * 0.02,
        ));
      for (let s0 = 0; s0 < 2; s0++)
        ui(M[s0], _, 0.8, O * 0.3 + Math.sin(G * 2.1 + s0) * 0.06, Math.sin(G * 1.7 + s0 * 2) * 0.08);
      ui(b, _, 0.85, O * 0.35 + Math.sin(G * 1.9) * 0.05, Math.sin(G * 1.4) * 0.06);
      const P = Math.max(O, nc(X, 'dash', 0.15, 0.8), nc(X, 'spin', 0.1, 0.9));
      g.rotation.set(
        -(0.02 + 0.03 * Math.sin(G * 1.6) * 0.5 + P * 0.22 + x0 * 0.05),
        0,
        Math.sin(G * 1.2) * 0.015,
      );
    }),
    Q3(n, {
      styleObj: dd,
      radius: 1.2,
      runHz: 1,
      stride: 0.5,
      lean: 0.6,
      bob: 1.6,
      kMul: 0.75,
      deadLift: 0.4,
      rest: fd,
      opts: t,
      key: 'oniB15_bell',
      deadAxis: 'z',
      deadRot: 1.3,
    })
  );
}
const {
    buildBiped: md,
    finish: bd,
    geo: wd,
    merged: Pm,
    mergeGeometries: gd,
    xf: Vo,
    part: G0,
    sph: ki,
    gem: Dm,
    sg: t0,
    sphPart: Ld,
    revolve: Au,
    K: Ze,
    basic: Sr,
    basicHDR: e2,
    J: vo,
    outlineThin: $e,
    outlineMed: fn,
    onSurf: ma,
    headPt: $i,
    coneAt: Rd,
    rodBetween: Om,
    torusRaw: aa,
    blendKeys: yi,
    palmSwell: xd,
    TORSO_SZ: Wo,
    ss: o0,
    shapedRevolve: Bo,
    shapedSphere: dn,
    lockTube: cs,
    tintBy: Ce,
    olk: Pn,
    gl: dt,
    pt: Fm,
    ptRaw: oe,
    blendTo: Yo,
    seamNormals: Sd,
  } = T,
  qt = Math.PI,
  h1 = qt * 2,
  Xd = () => T.LV,
  Qt = () => T.LV === 2,
  U0 = (t, e) => {
    const n = wd('f15|' + t, e);
    return (globalThis.__CHIBI_ITEMS && !n.parameters && (n.parameters = { key: t }), n);
  },
  Eu = 0.92,
  Vu = 0.96,
  is = T.HA,
  Kr = is * Eu,
  Nr = is * Vu,
  _o = 13777472,
  rc = 2838468,
  Ai = 1914768,
  kd = 1320798,
  cc = 16052454,
  $d = 16184558,
  Ei = 15985362,
  yd = 15250492,
  Ad = 5114896,
  Ed = 16315106,
  Vd = 2754315,
  Wn = [1, 0.8, 0.46],
  Gd = [1.6, 1.05, 0.18],
  ra = 1.02,
  Td = 2.35,
  qs = 1.15,
  qn = 1.15,
  ya = 0.21,
  ic = 0.2,
  e1 = (t, e, n) => {
    const o = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return o * o * (3 - 2 * o);
  },
  gs = (t, e, n = 0.12, o = 0.85) =>
    t.act === e ? e1(0, n, t.actT / t.actDur) * (1 - e1(o, 1, t.actT / t.actDur)) : 0,
  ut = (t, e, n) => t + (e - t) * n,
  Jt = (t, e, n) => Math.exp(-(((t - e) / n) ** 2)),
  us = (t) => new E(t[0], t[1], t[2]);
function Bd(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, e1(0, 0.15, n) * (1 - e1(0.8, 1, n)));
  }
  return e;
}
function no(t) {
  const e = t.every((o) => o.attributes.uv),
    n = t.some((o) => o.attributes.vcol);
  return gd(
    t.map((o) => {
      const s = new $0(),
        a = o.attributes.position.count;
      return (
        s.setAttribute('position', o.attributes.position),
        o.attributes.normal || o.computeVertexNormals(),
        s.setAttribute('normal', o.attributes.normal),
        e && s.setAttribute('uv', o.attributes.uv),
        n && s.setAttribute('vcol', o.attributes.vcol || new E0(new Float32Array(a * 3).fill(1), 3)),
        s.setIndex(o.index ? o.index : [...Array(a).keys()]),
        s
      );
    }),
    !1,
  );
}
function ba(t, e) {
  const n = t.attributes.uv;
  let o = 0;
  for (let a = 0; a < n.count; a++) o = Math.max(o, n.getY(a));
  const s = new Float32Array(n.count * 3);
  for (let a = 0; a < n.count; a++) s.set(e(Math.min(1, Math.max(0, n.getY(a) / o)), n.getX(a)), a * 3);
  return (t.setAttribute('vcol', new E0(s, 3)), t);
}
function Zd(t, e) {
  const n = (c) => {
      for (let r = 1; r < t.length; r++)
        if (c <= t[r][1]) {
          const [i, u] = t[r - 1],
            [l, f] = t[r];
          return i + ((l - i) * (c - u)) / (f - u || 1);
        }
      return t[t.length - 1][0];
    },
    o = t[0][1],
    s = t[t.length - 1][1],
    a = [];
  for (let c = 0; c <= e; c++) {
    const r = o + ((s - o) * c) / e;
    a.push([c === 0 ? t[0][0] : c === e ? t[t.length - 1][0] : n(r), r]);
  }
  return a;
}
const vd = new E();
function Yd(t) {
  const e = t.y / Kr,
    n = t.z / Nr,
    o = o0(-0.18, -1, e),
    s = o0(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.1 + 0.08 * s) * o), n > 0)) {
    const a = o0(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.19);
    ((t.z += 0.02 * a), (t.y -= 0.012 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * o * o0(0.2, -0.7, n)), t);
}
function Gu(t) {
  const e = t.y / Kr,
    n = t.z / Nr,
    o = Math.min(1, Math.abs(t.x) / is),
    s = o0(-0.3, -0.8, e) * o0(-0.5, 0.3, n),
    a = Jt(e, -0.22, 0.17) * o0(0.45, 0.85, o) * o0(-0.2, 0.5, n);
  return ((t.x *= 1 + 0.12 * s + 0.07 * a), n > 0 && (t.y -= 0.012 * o0(-0.55, -0.95, e) * n), t);
}
function wn(t, e, n = 0) {
  const o = $i(t, e, 0),
    s = $i(t, e, 0.01),
    a = Gu(new E(...o));
  return [a.x + (s[0] - o[0]) * n * 100, a.y + (s[1] - o[1]) * n * 100, a.z + (s[2] - o[2]) * n * 100];
}
function _d() {
  return U0('skull', () =>
    dn(t0(28, 10, 12), t0(20, 6, 9), (t, e, n) => Gu(Yd(vd.set(t * is, e * Kr, n * Nr))).toArray()),
  );
}
function Hd(t) {
  return U0('ear' + t, () => {
    const e = dn(t0(10, 5, 6), t0(8, 4, 4), (o, s, a) => {
        const c = Math.max(0, s);
        let r = o * 0.026,
          i = s * (s > 0 ? 0.11 : 0.055),
          u = a * 0.052 * (1 - 0.75 * c * c);
        return (
          o > 0 && (r -= 0.02 * Math.max(0, 1 - (s * s * 0.8 + a * a) * 1.3)),
          (u -= 0.05 * c * c),
          (i -= 0.012 * c * c),
          [r, i, u]
        );
      }),
      n = Ce(e, (o, s, a) => {
        const c = o > 0.002 ? 0.82 : 1;
        return [c, c * 0.95, c * 0.95];
      });
    if (t < 0) {
      n.scale(-1, 1, 1);
      const o = n.index.array;
      for (let s = 0; s < o.length; s += 3) {
        const a = o[s + 1];
        ((o[s + 1] = o[s + 2]), (o[s + 2] = a));
      }
    }
    return (
      n.rotateZ(t * -0.35),
      n.rotateY(t * -0.45),
      n.scale(1.5, 1.45, 1.4),
      n.translate(...wn(t * 0.4, -0.05, -0.03).map((o, s) => (s === 0 ? o + t * 0.012 : s === 2 ? 0.02 : o))),
      n.computeVertexNormals(),
      n
    );
  });
}
function zd() {
  return U0('brow', () => {
    const t = t0(9, 4, 4),
      e = t0(5, 4, 4),
      n = [];
    for (const o of [-1, 1]) {
      const s = [
        wn(o * 0.03, 0.025, -0.004),
        wn(o * 0.1, 0.05, 0.012),
        wn(o * 0.19, 0.07, 0.012),
        wn(o * 0.27, 0.07, 0),
        wn(o * 0.32, 0.05, -0.012),
      ].map(us);
      n.push(
        cs(
          s,
          (a) => 0.062 * (1 - 0.55 * a * a),
          (a) => 0.034 * (1 - 0.6 * a),
          t,
          e,
          new E(0, -0.02, -0.05),
        ),
      );
    }
    if (Qt())
      for (const o of [-1, 1])
        n.push(
          Vo(
            dn(t0(6, 5, 5), t0(4, 4, 4), (s, a, c) => [s * 0.022, a * 0.04, c * 0.018]),
            wn(o * 0.022, 0.06, 0),
            [-0.15, 0, o * 0.35],
          ),
        );
    return no(n);
  });
}
function Id() {
  return U0('nose', () =>
    Ce(
      dn(t0(12, 6, 8), t0(9, 4, 6), (t, e, n) => {
        const o = o0(0.4, -0.7, e);
        let s = t * (0.024 + 0.03 * o),
          a = e * 0.052,
          c = n * (0.02 + 0.016 * o);
        return (a < -0.03 && (a = -0.03 + (a + 0.03) * 0.35), n < 0 && (c *= 0.3), [s, a, c]);
      }),
      (t, e, n) => {
        const s = 1 - 0.55 * (Math.max(Jt(t, 0.022, 0.011), Jt(t, -0.022, 0.011)) * o0(-0.024, -0.031, e));
        return [s, s * 0.9, s * 0.9];
      },
    ),
  );
}
function Kd() {
  return U0('cheek', () =>
    no(
      [-1, 1].map((t) => {
        const e = new ot();
        return (
          ma(e, t * 0.24, -0.12, -0.012, t * 0.5),
          e.updateMatrix(),
          dn(t0(8, 5, 6), t0(6, 4, 4), (n, o, s) => [n * 0.07, o * 0.035, s * 0.022]).applyMatrix4(e.matrix)
        );
      }),
    ),
  );
}
function Tu(t, e, n, o) {
  const s = [],
    a = [];
  for (const [u, l] of t) s.push(...wn(e + u, n + l, o));
  for (let u = 1; u < t.length - 1; u++) a.push(0, u, u + 1);
  const c = new $0();
  (c.setAttribute('position', new W(s, 3)), c.setIndex(a));
  const r = c.attributes.position,
    i = c.index.array;
  for (let u = 0; u < i.length; u += 3) {
    const l = i[u],
      f = i[u + 1],
      h = i[u + 2];
    (r.getX(f) - r.getX(l)) * (r.getY(h) - r.getY(l)) - (r.getY(f) - r.getY(l)) * (r.getX(h) - r.getX(l)) <
      0 && ((i[u + 1] = h), (i[u + 2] = f));
  }
  return (c.computeVertexNormals(), c);
}
const Xr = -0.205;
function Nd() {
  return U0('mouth', () => {
    const t = t0(10, 5, 6),
      e = [],
      n = [];
    for (let o = 0; o <= t; o++) {
      const s = (o / t) * 2 - 1;
      (e.push([s * 0.078, 0.008 - 0.016 * s ** 4]),
        n.push([s * 0.078, -0.024 * (1 - s * s) - 0.016 * s ** 4]));
    }
    return Tu([[0, -0.006], ...e, ...n.reverse().slice(1, -1), e[0]], 0, Xr, 0.003);
  });
}
function Pd() {
  return U0('teeth', () => {
    const t = t0(8, 4, 5),
      e = [];
    for (let o = 0; o <= t; o++) {
      const s = (o / t) * 2 - 1;
      e.push([s * 0.06, 0.006 - 0.012 * s ** 4]);
    }
    for (let o = t; o >= 0; o--) {
      const s = (o / t) * 2 - 1;
      e.push([s * 0.06, -0.006 - 0.012 * s ** 4 - 0.002 * Math.abs(Math.sin(s * 9))]);
    }
    const n = [-1, 1].map((o) => {
      const s = wn(o * 0.047, Xr - 0.004, 0.006);
      return Rd(s, [0, -1, 0.3], 0.062, 0.017, t0(6, 4, 4));
    });
    return no([Tu([[0, 0], ...e], 0, Xr, 0.0045), ...n]);
  });
}
function Dd() {
  return U0('lip', () =>
    cs(
      [-0.07, -0.035, 0, 0.035, 0.07].map((t) => us(wn(t, Xr - 0.03 + 0.012 * (t / 0.07) ** 2, 0))),
      (t) => 0.02 * (0.5 + Math.sin(qt * t)),
      (t) => 0.012 * (0.4 + Math.sin(qt * t)),
      t0(6, 3, 4),
      t0(5, 3, 4),
      new E(0, -0.05, -0.1),
    ),
  );
}
function Od(t) {
  const e = [];
  Xd();
  const n = e2(...Gd),
    o = Sr(1312776),
    s = Sr(Vd),
    a = U0('lid', () => {
      const c = t0(9, 4, 6),
        r = [],
        i = [];
      for (let d = 0; d <= c; d++) {
        const p = qt * (d / c),
          M = Math.cos(p) * 0.094,
          m = 0.009 + 0.017 * Math.pow(1 - d / c, 1.5) + 0.004 * Math.sin(p),
          b = Math.sin(p) * 0.052 - 0.004 + 0.012 * (1 - d / c) * 0;
        if ((r.push(M, b + m * 0.6, 0.034, M * 1.02, b - m * 0.4, 0.034), d)) {
          const L = d * 2;
          i.push(L - 2, L - 1, L, L - 1, L + 1, L);
        }
      }
      const u = r.length / 3;
      for (let d = 0; d <= c; d++) {
        const p = qt + qt * (d / c),
          M = Math.cos(p) * 0.088,
          m = Math.sin(p) * 0.045,
          b = 0.0035 * Math.sin((qt * d) / c) + 0.001;
        if ((r.push(M, m - b, 0.033, M, m + b, 0.033), d)) {
          const L = u + d * 2;
          i.push(L - 2, L - 1, L, L - 1, L + 1, L);
        }
      }
      const l = new $0();
      (l.setAttribute('position', new W(r, 3)), l.setIndex(i));
      const f = l.attributes.position,
        h = l.index.array;
      for (let d = 0; d < h.length; d += 3) {
        const p = h[d],
          M = h[d + 1],
          m = h[d + 2];
        (f.getX(M) - f.getX(p)) * (f.getY(m) - f.getY(p)) -
          (f.getY(M) - f.getY(p)) * (f.getX(m) - f.getX(p)) <
          0 && ((h[d + 1] = m), (h[d + 2] = M));
      }
      return (l.computeVertexNormals(), l);
    });
  for (const c of [-1, 1]) {
    const r = new j();
    (ma(r, c * 0.15, -0.02, -0.004, c * 0.32),
      t.add(r),
      r.add(G0(ki(1, t0(12, 8, 10), t0(8, 6, 7)), n, { outline: !1, scale: [0.082, 0.05, 0.03] })),
      r.add(
        G0(ki(1, t0(8, 6, 6), t0(5, 4, 4)), o, {
          outline: !1,
          pos: [0, 0, 0.018],
          scale: [0.02, 0.04, 0.02],
        }),
      ),
      r.add(G0(a, s, { outline: !1, scale: [c < 0 ? 1 : -1, 1, 1] })),
      e.push(r));
  }
  return e;
}
function Fd() {
  return U0('horns', () =>
    no(
      [-1, 1].map((t) => {
        const e = [
            [t * 0.17, 0.23, 0.19],
            [t * 0.22, 0.27, 0.15],
            [t * 0.32, 0.36, 0.05],
            [t * 0.4, 0.42, -0.14],
            [t * 0.43, 0.45, -0.36],
          ].map(us),
          n = (s) => (Qt() ? 0.1 * Math.max(0, Math.sin(s * qt * 6)) * (1 - s) : 0),
          o = cs(
            e,
            (s) => (0.085 * (1 - s) ** 1.1 + 0.008) * (1 + n(s)) * (s < 0.06 ? 1.15 : 1),
            (s) => (0.085 * (1 - s) ** 1.1 + 0.008) * (1 + n(s)) * (s < 0.06 ? 1.15 : 1),
            t0(10, 5, 6),
            t0(6, 4, 4),
            new E(0, 0, 0),
            1,
          );
        return ba(o, (s) => {
          const a = 0.86 + 0.14 * s - (Qt() ? 0.14 * Math.max(0, -Math.sin(s * qt * 6)) * (1 - s) : 0);
          return [a, a * 0.97, a * 0.9];
        });
      }),
    ),
  );
}
function Cd() {
  return U0('eye3rim', () => {
    const t = new ot();
    return (
      ma(t, 0, 0.165, 0.002),
      t.updateMatrix(),
      Vo(aa(1, 0.2, t0(6, 4, 5), t0(18, 8, 10)), null, null, [0.038, 0.068, 0.06]).applyMatrix4(t.matrix)
    );
  });
}
function Ud() {
  return U0('eye3core', () => {
    const t = new ot();
    return (
      ma(t, 0, 0.165, 0.004),
      t.updateMatrix(),
      dn(t0(8, 6, 6), t0(6, 4, 4), (e, n, o) => [
        e * 0.026 * (1 - 0.5 * n * n),
        n * 0.056,
        o * 0.016,
      ]).applyMatrix4(t.matrix)
    );
  });
}
function Ho(t, e, n = 0) {
  const o = is * Math.cos(e) * Math.sin(t),
    s = Kr * Math.sin(e),
    a = Nr * Math.cos(e) * Math.cos(t),
    c = Math.hypot(o, s, a);
  return new E(o, s, a).multiplyScalar((c + n) / c);
}
const Wd = (() => {
    const t = [];
    for (let e = 0; e < 9; e++) {
      const n = (e / 8) * 2 - 1;
      t.push({
        kind: 'crown',
        a: n * 1.3,
        e: 0.9 - 0.34 * Math.abs(n) ** 1.4,
        len: 0.5 + 0.1 * (e % 2) - 0.12 * Math.abs(n),
        w: 0.2 - 0.04 * Math.abs(n),
        u: n,
        curl: e % 2 ? 1 : -1,
      });
    }
    for (const e of [-1, 1])
      for (const [n, o, s] of [
        [1.38, 0.5, 0.42],
        [1.62, 0.2, 0.36],
      ])
        t.push({ kind: 'back', side: !0, a: e * n, e: o, len: s, w: 0.17, u: e });
    for (let e = 0; e < 6; e++) {
      const n = (e / 5) * 2 - 1;
      t.push({
        kind: 'back',
        a: qt + n * 1.1,
        e: 0.62 - 0.12 * Math.abs(n),
        len: 0.5 - 0.08 * Math.abs(n),
        w: 0.21,
        u: n,
      });
    }
    return t;
  })(),
  Ls = new E(0, 1, 0),
  Rs = new E(0, 0, -1);
function qd(t) {
  const e = t.len;
  if (t.kind === 'crown') {
    const c = Ho(t.a, t.e, -0.05),
      i = c
        .clone()
        .normalize()
        .clone()
        .multiplyScalar(0.55)
        .addScaledVector(Ls, 0.75)
        .addScaledVector(Rs, 0.3)
        .normalize(),
      u = c.clone().addScaledVector(i, e * 0.32),
      l = i.clone().addScaledVector(Rs, 0.65).addScaledVector(Ls, 0.05).normalize(),
      f = u.clone().addScaledVector(l, e * 0.36),
      h = l
        .clone()
        .addScaledVector(Rs, 0.3)
        .addScaledVector(Ls, -0.25)
        .add(new E(0.22 * t.curl, 0, 0))
        .normalize();
    return [c, u, f, f.clone().addScaledVector(h, e * 0.32)];
  }
  if (t.side) {
    const c = Math.sign(t.a),
      r = Ho(t.a, t.e, -0.04),
      i = Ho(t.a + c * 0.45, t.e + 0.05, 0.03),
      u = Ho(t.a + c * 0.95, t.e, 0.07);
    return [
      r,
      i,
      u,
      u
        .clone()
        .addScaledVector(Rs, 0.14)
        .addScaledVector(Ls, 0.12)
        .add(new E(c * 0.05, 0, 0)),
    ];
  }
  const n = Ho(t.a, t.e, -0.04),
    o = Ho(t.a, t.e - 0.42, 0.035),
    s = Ho(t.a * 0.98 + qt * 0.02, t.e - 0.86, 0.085),
    a = s
      .clone()
      .addScaledVector(Rs, 0.13)
      .addScaledVector(Ls, 0.1)
      .add(new E(0.09 * t.u, 0, 0));
  return [n, o, s, a];
}
function Vi(t) {
  return U0('mane|' + t, () => {
    const e = t0(7, 4, 4),
      n = t0(5, 4, 4),
      o = Wd.filter(
        (s, a) =>
          s.kind === t &&
          (Qt() || (t === 'crown' ? [0, 2, 3, 5, 6, 8].includes(a) : s.side ? s.e > 0.3 : a % 2 === 0)),
      ).map((s) => {
        const a = cs(
          qd(s),
          (c) => s.w * (1 - c ** 1.7) * (0.8 + 0.2 * Math.min(1, c * 4)) + 0.006,
          (c) => 0.065 * (1 - 0.7 * c),
          e,
          n,
          new E(0, 0, 0),
          1.2,
        );
        return ba(a, (c) => {
          const r = o0(0.05, 0.6, c);
          return [ut(Wn[0], 1, r), ut(Wn[1], 1, r), ut(Wn[2], 0.99, r)];
        });
      });
    return no(o);
  });
}
function jd() {
  return U0('cap', () => {
    const t = Vo(
      Ld(is + 0.01, t0(22, 8, 12), t0(8, 3, 5), 0, h1, 0, qt * 0.46, 8, 3, 12, 5),
      [0, 0.012, -0.035],
      [-0.8, 0, 0],
      [1, Eu, Vu * 1.02],
    );
    return Ce(t, (e, n, o) => {
      const s = o0(0.15, -0.2, o);
      return [ut(Wn[0], 1, s), ut(Wn[1], 1, s), ut(Wn[2], 1, s)];
    });
  });
}
function Jd() {
  return U0('fbrow', () => {
    const t = t0(6, 3, 4),
      e = t0(5, 3, 4),
      n = [];
    for (const o of [-1, 1])
      for (const [s, a, c] of Qt()
        ? [
            [0.075, 0.26, 0.06],
            [0.05, 0.18, 0.045],
          ]
        : [[0.07, 0.24, 0.065]]) {
        const r = us(wn(o * 0.25, s, 0)),
          i = [
            r,
            r
              .clone()
              .add(new E(o * 0.08, 0.05, 0))
              .multiplyScalar(1),
            r.clone().add(new E(o * a * 0.65, a * 0.45, -a * 0.25)),
            r.clone().add(new E(o * a * 0.85, a * 0.85, -a * 0.55)),
          ],
          u = cs(
            i,
            (l) => c * (1 - l) + 0.005,
            (l) => 0.03 * (1 - 0.7 * l),
            t,
            e,
            new E(0, -0.1, -0.2),
            1,
          );
        n.push(
          ba(u, (l) => {
            const f = o0(0, 0.45, l);
            return [ut(Wn[0], 1, f), ut(Wn[1], 1, f), ut(Wn[2], 1, f)];
          }),
        );
      }
    return no(n);
  });
}
function Qd(t, e) {
  const n = t.group.children.find((u) => u.userData && u.userData.chibiKind === 'unlit');
  let o = null;
  const s = e.map(() => []);
  if (n) {
    ((n.geometry = n.geometry.clone()), (o = n.geometry.attributes.color));
    const u = (l, f) =>
      Math.abs(o.getX(l) - f.r) < 0.002 &&
      Math.abs(o.getY(l) - f.g) < 0.002 &&
      Math.abs(o.getZ(l) - f.b) < 0.002;
    for (let l = 0; l < o.count; l++)
      for (let f = 0; f < e.length; f++)
        if (u(l, e[f].mat.color)) {
          s[f].push(l);
          break;
        }
  }
  const a = new br(),
    c = new br();
  let r = 1;
  const i = () => {
    if (o) {
      for (let u = 0; u < e.length; u++) {
        const l = e[u];
        c.copy(a)
          .multiplyScalar(l.mul * r)
          .addScalar(l.add * r);
        for (const f of s[u]) o.setXYZ(f, c.r, c.g, c.b);
      }
      o.needsUpdate = !0;
    }
  };
  return {
    set(u) {
      (a.set(u), i());
    },
    dim(u) {
      ((r = u), i());
    },
    dispose() {
      n && n.geometry.dispose();
    },
  };
}
const tf = Ze({
    BY: -0.05,
    BX: 0.08,
    TY: -0.38,
    HY: 0.32,
    HX: -0.06,
    SRX: -0.95,
    SRZ: 0.22,
    ERX: -2.1,
    SLX: -1.3,
    SLZ: 0.12,
    ELX: -1.55,
    LRX: 0.32,
    KR: 0.42,
    LLX: -0.45,
    KL: 0.38,
    LRZ: 0.12,
    LLZ: 0.08,
  }),
  Gi = Ze({ SRX: 0.4, SRZ: 0.25, ERX: -1.9, TY: -0.45, HY: 0.4, SLX: -1.5, SLZ: 0, ELX: -0.3 }),
  Ti = Ze({
    SRX: -2.6,
    SRZ: 0.05,
    ERX: -0.9,
    SLX: -0.9,
    SLZ: 0.2,
    ELX: -1.9,
    TY: 0.3,
    HY: -0.25,
    BX: -0.12,
    BY: 0.08,
    HX: -0.3,
    LRX: -0.8,
    KR: 1.2,
    LLX: 0.1,
    KL: 0.15,
  }),
  ef = {
    atk: [
      Ze({ SRX: -0.95, SRZ: 0.25, ERX: -2.25, TY: -0.55, HY: 0.45, BY: -0.06 }),
      Ze({
        SRX: -1.62,
        SRZ: -0.06,
        ERX: -0.03,
        TY: 0.55,
        HY: -0.45,
        BX: 0.18,
        BF: 0.22,
        BY: -0.1,
        SLX: -1.15,
        SLZ: 0.2,
        ELX: -2,
        LRX: 0.5,
        KR: 0.3,
        LLX: -0.7,
        KL: 0.6,
      }),
    ],
    atk2: [
      Ze({
        LRX: -1.2,
        KR: 1.9,
        BX: -0.15,
        SRX: -0.9,
        ERX: -2,
        SLX: -1.2,
        ELX: -1.7,
        TY: 0.05,
        HY: 0,
        LLX: 0.15,
        KL: 0.3,
      }),
      Ze({
        LRX: -1.7,
        KR: 0.05,
        BX: -0.42,
        BY: 0,
        BF: 0.08,
        LLX: 0.42,
        KL: 0.3,
        SRX: -0.4,
        SRZ: 0.7,
        ERX: -1.3,
        SLX: -1.1,
        SLZ: 0.3,
        ELX: -1.8,
        HX: 0.3,
        TY: 0.15,
        HY: -0.1,
      }),
    ],
    cast: Ze({
      SRX: -1.57,
      SRZ: 0,
      ERX: -0.02,
      TY: 0.5,
      HY: -0.45,
      SLX: 0.35,
      SLZ: 0.3,
      ELX: -1.9,
      BX: 0.08,
      BY: -0.17,
      BF: 0.06,
      LRZ: 0.5,
      LLZ: 0.5,
      KR: 0.95,
      KL: 0.95,
      LRX: -0.35,
      LLX: -0.35,
    }),
    castUp: [
      Ze({
        SRX: -2.85,
        SRZ: 0.25,
        ERX: -0.55,
        SLX: -2.85,
        SLZ: 0.25,
        ELX: -0.55,
        BY: 0.1,
        BX: -0.15,
        HX: -0.4,
        TX: -0.06,
        LRX: -0.7,
        KR: 1.1,
        LLX: 0.1,
        KL: 0.2,
      }),
      Ze({
        SRX: -0.9,
        SRZ: 0.12,
        ERX: -0.1,
        SLX: -0.9,
        SLZ: 0.12,
        ELX: -0.1,
        BX: 0.62,
        BY: -0.21,
        TX: 0.15,
        HX: 0,
        LRX: -0.65,
        KR: 1,
        LLX: 0.35,
        KL: 1.25,
      }),
    ],
    spin: Ze({
      LRZ: 1.35,
      KR: 0.05,
      LRX: -0.15,
      LLZ: -0.05,
      KL: 0.35,
      BZ: -0.28,
      BY: -0.03,
      SRX: -0.4,
      SRZ: 1.15,
      ERX: -0.5,
      SLX: -0.4,
      SLZ: 1.15,
      ELX: -0.5,
      TY: 0,
      HY: 0,
      TZ: 0.12,
    }),
    dash: Ze({
      BX: 0.45,
      BY: -0.15,
      BF: 0.32,
      TY: 0.6,
      HY: -0.5,
      HX: -0.25,
      SRX: -1.6,
      SRZ: -0.05,
      ERX: -0.03,
      SLX: 0.55,
      SLZ: 0.3,
      ELX: -1.2,
      LRX: -1.05,
      KR: 1,
      LLX: 0.95,
      KL: 0.15,
    }),
    hit: Ze({
      BX: -0.25,
      BF: -0.1,
      BY: -0.04,
      HX: -0.32,
      TX: -0.12,
      SRX: -1.2,
      SRZ: 0.3,
      ERX: -2,
      SLX: -1.3,
      SLZ: 0.2,
      ELX: -1.9,
      LRX: -0.2,
      LLX: 0.25,
      KR: 0.35,
      KL: 0.3,
    }),
  },
  nf = [1.9213, 1.4213, 0.6213],
  of = [1.2213, 0.5213, 0.2213],
  Ys = [
    [0.001, -0.04],
    [0.262, -0.04],
    [0.266, 0.03],
    [0.258, 0.1],
    [0.27, 0.18],
    [0.29, 0.26],
    [0.298, 0.32],
    [0.29, 0.37],
    [0.262, 0.41],
    [0.215, 0.44],
    [0.16, 0.47],
    [0.1, 0.495],
    [0.001, 0.505],
  ];
function js(t) {
  for (let e = 2; e < Ys.length; e++)
    if (t <= Ys[e][1]) {
      const [n, o] = Ys[e - 1],
        [s, a] = Ys[e];
      return (n + (s - n) * Math.max(0, (t - o) / (a - o))) * ra;
    }
  return 0.01;
}
function sf(t, e, n) {
  const o = Math.hypot(t, n) || 1,
    s = Math.max(0, n / o),
    a = Math.max(0, -n / o),
    c = Math.abs(t),
    r = o0(0.215, 0.252, e) * o0(0.43, 0.33, e) * o0(0.24, 0.165, c) * o0(0, 0.035, c) * s,
    i = Jt(t, 0, 0.02) * o0(0.2, 0.28, e) * o0(0.45, 0.38, e) * s;
  let u = 0;
  for (const h of [0.188, 0.128, 0.068])
    for (const d of [-0.05, 0.05]) u += Jt(t, d, 0.032) * Jt(e, h, 0.024);
  u *= s * s;
  const l = (Jt(t, 0.115, 0.06) + Jt(t, -0.115, 0.06)) * Jt(e, 0.33, 0.06) * a,
    f = Jt(t, 0, 0.022) * o0(0.04, 0.14, e) * o0(0.46, 0.36, e) * a;
  return 1 + 0.11 * r - 0.03 * i + 0.055 * u + 0.05 * l - 0.035 * f;
}
function Bu(t, e, n) {
  const o = sf(t, e, n);
  return [t * o, e, n * o];
}
function af(t, e, n) {
  const o = Math.hypot(t, n) || 1,
    s = Math.max(0, n / o),
    a = Math.abs(t),
    c = o0(0.25, 0.18, a) * o0(0, 0.03, a),
    r = o0(0.235, 0.27, e) * o0(0.43, 0.37, e) * c * s,
    i = o0(0.17, 0.215, e) * o0(0.27, 0.235, e) * c * s,
    u = o0(0.01, 0.05, e) * o0(0.225, 0.19, e) * o0(0.125, 0.095, a) * s,
    l = o0(0, 0.06, e) * o0(0.24, 0.18, e) * o0(0.1, 0.14, a) * o0(0.26, 0.2, a) * s,
    f =
      (Jt(e, 0.158, 0.014) + Jt(e, 0.098, 0.014)) * o0(0.115, 0.085, a) * s +
      Jt(t, 0, 0.013) * o0(0.02, 0.06, e) * o0(0.42, 0.36, e) * s,
    h = 1 + 0.1 * r - 0.42 * i + 0.07 * u - 0.16 * l - 0.24 * Math.min(1, f);
  return [h, h * (h < 1 ? 0.93 + 0.07 * h : 1), h * (h < 1 ? 0.93 + 0.07 * h : 1)];
}
function rf() {
  return U0('torso', () =>
    Ce(
      Bo(
        Zd(Ys, t0(19, 6, 8)).map(([t, e]) => [t * ra, e]),
        t0(26, 10, 12),
        Bu,
        !0,
      ),
      af,
    ),
  );
}
function cf(t, e, n = 0) {
  const o = js(e),
    [s, , a] = Bu(Math.sin(t) * o, e, Math.cos(t) * o),
    c = (Math.hypot(s, a) + n) / Math.hypot(s, a);
  return [s * c, e, a * c * Wo];
}
function uf() {
  return U0('neck', () =>
    Bo(
      [
        [0.128, 0.38],
        [0.124, 0.45],
        [0.11, 0.52],
        [0.095, 0.58],
        [0, 0.62],
      ],
      t0(12, 6, 8),
      (t, e, n) => [t, e, n * 0.9 - 0.006],
    ),
  );
}
function Bi(t, e, n = !1) {
  return U0(`upper|${t}|${e}|${n}`, () => {
    const o = [
        [0, -t - 0.04],
        [0.03, -t - 0.03],
        [0.05, -t - 0.005],
        [0.056, -t + 0.025],
        [0.064, -0.16],
        [0.07, -0.11],
        [0.073, -0.07],
        [0.082, -0.03],
        [0.087, 0.01],
        [0.078, 0.045],
        [0.05, 0.07],
        [0, 0.076],
      ],
      s = (n || !Qt() ? o.filter((a, c) => c % 2 === 0 || c === o.length - 1) : o).map(([a, c]) => [
        a * e,
        c,
      ]);
    return Bo(
      s,
      n ? (Qt() ? 7 : 5) : t0(12, 6, 8),
      (a, c, r) => {
        const i = Math.hypot(a, r) || 1,
          u = r / i,
          l = 1 + 0.13 * Jt(c, -0.1, 0.045) * Math.max(0, u) + 0.07 * Jt(c, -0.08, 0.05) * Math.max(0, -u);
        return [a * l * 0.93, c, r * l];
      },
      !0,
    );
  });
}
function Zi(t, e, n = !1) {
  return U0(`fore|${t}|${e}|${n}`, () => {
    const o = [
        [0, -t - 0.012],
        [0.03, -t - 0.006],
        [0.047, -t + 0.012],
        [0.05, -0.15],
        [0.056, -0.11],
        [0.063, -0.07],
        [0.068, -0.03],
        [0.062, 0.02],
        [0.045, 0.045],
        [0, 0.052],
      ],
      s = (n || !Qt() ? o.filter((a, c) => c % 2 === 0 || c === o.length - 1) : o).map(([a, c]) => [
        a * e,
        c,
      ]);
    return Bo(s, n ? (Qt() ? 7 : 5) : t0(10, 6, 7), (a, c, r) => [a * 0.94, c, r], !0);
  });
}
function vi(t, e, n, o, s, a, c, r, i = 0.3, u = 1) {
  return U0('wrap|' + t, () => {
    const l = [[e(n) - 0.004, n - 0.002]];
    for (let d = 0; d <= r; d++) {
      const p = n + ((o - n) * d) / r;
      l.push([e(p) + 0.005, p]);
    }
    l.push([e(o) - 0.004, o + 0.002]);
    const f = (d, p, M) => {
        if (p < n - 1e-4 || p > o + 1e-4) return 0;
        const m = (((((p - n) / (o - n)) * s + Math.atan2(d, M) / h1) % 1) + 1) % 1;
        return m < 0.84 ? m / 0.84 : (1 - m) / 0.16;
      },
      h = Bo(
        l,
        c,
        (d, p, M) => {
          const m = Math.hypot(d, M) || 1,
            b = (m + a * (0.2 + 0.8 * f(d, p, M))) / m;
          return [d * b * u, p, M * b];
        },
        !0,
      );
    return Ce(h, (d, p, M) => {
      const m = f(d, p, M),
        b = 1 - i + i * Math.min(1, m * 1.3) + (m > 0.8 ? 0.03 : 0);
      return [b, b * 0.985, b * 0.96];
    });
  });
}
const Yi = (t) => {
  const e = [
    [0.047, -0.21],
    [0.05, -0.15],
    [0.056, -0.11],
    [0.063, -0.07],
  ];
  for (let n = 1; n < e.length; n++)
    if (t <= e[n][1]) {
      const [o, s] = e[n - 1],
        [a, c] = e[n];
      return (o + ((a - o) * (t - s)) / (c - s)) * qs * 0.94;
    }
  return 0.063 * qs * 0.94;
};
function uc(t, e, n = !1) {
  return U0(`ring|${t}|${e}|${n}`, () =>
    Vo(aa(t, e, 4, n ? 10 : t0(14, 8, 10)), null, [qt / 2, 0, 0], [1, 1, 1.25]),
  );
}
function _i(t, e = !1) {
  return U0(`fist|${t}|${e}`, () => {
    const n = -t,
      o = 0.066,
      s = 0.078,
      a = 0.086,
      c = -0.074,
      r = dn(
        e ? (Qt() ? 10 : 6) : t0(14, 8, 8),
        e ? (Qt() ? 8 : 5) : t0(12, 6, 5),
        (u, l, f) => {
          const d = Math.pow(Math.abs(u) ** 3.2 + Math.abs(l) ** 3.2 + Math.abs(f) ** 3.2, 0.3125) || 1;
          let p = (u / d) * o,
            M = (l / d) * s,
            m = (f / d) * a;
          const b = o0(0.15, 0.75, -l / d) * o0(-0.3, 0.5, (-n * u) / d);
          let L = 0;
          for (const x of [-0.62, -0.21, 0.21, 0.62]) L += Jt(f / d, x, 0.14);
          ((p += -n * 0.006 * b * L), (M -= 0.007 * b * L), (p += n * 0.008 * o0(0, -0.8, l / d)));
          const g = o0(0.2, 0.95, l / d);
          return ((p *= 1 - 0.18 * g), (m *= 1 - 0.22 * g), [p, c + M, m]);
        },
        !0,
      );
    Ce(r, (u, l, f) => {
      const h = (l - c) / s,
        d = o0(0.2, 0.7, (n * u) / o),
        p = o0(0.35, 0.8, -h);
      let M = 0;
      for (const x of [-0.42, 0, 0.42]) M += Jt(f / a, x, 0.06);
      M *= Math.max(d, p) * o0(0.6, 0.1, h);
      const m = o0(0, 0.5, (-n * u) / o),
        b = (((h * 2.2 + (f / a) * 0.55) % 1) + 1) % 1,
        L = m * (1 - p * 0.7) * o0(0.82, 0.96, b),
        g = 1 - 0.3 * Math.min(1, M) - 0.22 * L;
      return [g, g * 0.98, g * 0.95];
    });
    const i = cs(
      [
        [n * 0.05, -0.03, 0.08],
        [n * 0.064, -0.065, 0.06],
        [n * 0.068, -0.098, 0.02],
        [n * 0.06, -0.11, -0.012],
      ].map(us),
      (u) => 0.044 * (1 - 0.25 * u),
      (u) => 0.034 * (1 - 0.2 * u),
      e ? (Qt() ? 3 : 2) : t0(5, 3, 3),
      e ? (Qt() ? 4 : 3) : t0(5, 4, 3),
      new E(0, c, 0),
      1,
    );
    return (
      ba(i, (u) => {
        const l = 1 - 0.18 * o0(0.85, 1, u);
        return [l, l * 0.98, l * 0.95];
      }),
      no([r, i])
    );
  });
}
function lf() {
  return U0('thigh', () => {
    const t = [
        [0, -0.262],
        [0.07, -0.255],
        [0.098, -0.235],
        [0.106, -0.2],
        [0.112, -0.14],
        [0.114, -0.08],
        [0.112, -0.02],
        [0.1, 0.04],
        [0.07, 0.07],
        [0, 0.078],
      ],
      e = (Qt() ? t : t.filter((s, a) => a % 2 === 0 || a === t.length - 1)).map(([s, a]) => [
        s * qn * 0.92,
        a,
      ]),
      n = (s, a, c) => {
        const r = Math.atan2(s, c);
        return Math.sin(r * 5 + 0.4 + a * 9) * o0(0.02, -0.2, a);
      },
      o = Bo(
        e,
        t0(14, 6, 8),
        (s, a, c) => {
          const r = 1 + 0.06 * n(s, a, c);
          return [s * r, a, c * r];
        },
        !0,
      );
    return Ce(o, (s, a, c) => {
      const r = 1 - 0.13 * (0.5 - 0.5 * n(s, a, c)) * o0(0.02, -0.15, a);
      return [r, r, r];
    });
  });
}
function hf() {
  return U0('puff', () => {
    const t = [
        [0.062, -0.05],
        [0.09, -0.044],
        [0.103, -0.028],
        [0.108, 0],
        [0.104, 0.03],
        [0.09, 0.05],
        [0.07, 0.06],
      ].map(([n, o]) => [n * qn * 0.95, o]),
      e = Bo(
        Qt() ? t : t.filter((n, o) => o % 2 === 0),
        t0(12, 7, 7),
        (n, o, s) => {
          const a = Math.atan2(n, s),
            c = 1 + 0.06 * Math.sin(a * 7 + 0.5) * o0(0.05, -0.03, o);
          return [n * c, o, s * c];
        },
        !0,
      );
    return Ce(e, (n, o, s) => {
      const a = Math.atan2(n, s),
        c = 1 - 0.12 * (0.5 - 0.5 * Math.sin(a * 7 + 0.5)) - 0.14 * o0(-0.025, -0.05, o);
      return [c, c, c];
    });
  });
}
const Hi = (t) => {
  const e = [
    [0.04, -0.125],
    [0.053, -0.112],
    [0.058, -0.09],
    [0.068, -0.05],
    [0.074, -0.015],
    [0.073, 0.015],
    [0.06, 0.045],
  ];
  if (t <= e[0][1]) return e[0][0] * qn;
  for (let n = 1; n < e.length; n++)
    if (t <= e[n][1]) {
      const [o, s] = e[n - 1],
        [a, c] = e[n];
      return (o + ((a - o) * (t - s)) / (c - s)) * qn;
    }
  return 0.06 * qn;
};
function df(t) {
  return U0('foot|' + t, () => {
    const e = -t,
      n = dn(
        t0(12, 6, 8),
        t0(8, 4, 5),
        (o, s, a) => {
          const c = Math.max(0, a);
          let r = o * 0.074 * qn * (1 - 0.12 * c * c) + e * 0.008 * c,
            i = -0.138 + s * 0.042,
            u = 0.04 + a * (a > 0 ? 0.122 : 0.088);
          if (
            (i < -0.172 && (i = -0.172 - (i + 0.172) * 0.25),
            (i += 0.03 * o0(0.4, -0.6, a) * Math.max(0, s)),
            a > 0.55)
          ) {
            const l = r / (0.074 * qn),
              f = o0(0.55, 0.95, a);
            let h = 0;
            for (const [d, p] of [
              [0.62, 1.25],
              [0.25, 1],
              [-0.08, 0.9],
              [-0.38, 0.8],
              [-0.66, 0.65],
            ])
              h = Math.max(h, Jt(l * e, d, 0.16) * p);
            ((u += 0.016 * f * (h - 0.6)), (i -= 0.008 * f * Math.max(0, s)));
          }
          return [r, i, u];
        },
        !0,
      );
    return Ce(n, (o, s, a) => {
      const c = (o / (0.074 * qn)) * e,
        r = o0(0.09, 0.15, a);
      let i = 0;
      for (const l of [0.44, 0.08, -0.23, -0.52]) i += Jt(c, l, 0.05);
      const u = 1 - 0.3 * Math.min(1, i) * r - 0.12 * o0(-0.155, -0.172, s);
      return [u, u * 0.95, u * 0.95];
    });
  });
}
const M1 = -0.045,
  xs = 0.075;
function ff() {
  return U0('sash', () => {
    const t = t0(6, 3, 4),
      e = [];
    for (let s = 0; s <= t; s++) {
      const a = s / t,
        c = ut(M1, xs, a);
      e.push([js(c) + 0.018 + 0.02 * Math.sin(qt * a) ** 0.6, c]);
    }
    (e.unshift([js(M1) - 0.004, M1 - 0.004]), e.push([js(xs) - 0.006, xs + 0.004]));
    const n = (s, a, c) => Math.sin(Math.atan2(s, c) * 4 + (a - M1) * 45),
      o = Bo(
        e,
        t0(24, 10, 12),
        (s, a, c) => {
          const r = 1 + 0.025 * n(s, a, c) * o0(M1, M1 + 0.02, a) * o0(xs, xs - 0.02, a);
          return [s * r, a, c * r];
        },
        !0,
      );
    return Ce(o, (s, a, c) => {
      const r = 0.9 + 0.1 * n(s, a, c);
      return [r, r, r];
    });
  });
}
const jn = 0.075,
  u1 = -0.095,
  Pr = (t, e) =>
    1 + 0.05 * e * Math.max(-1, Math.min(1, 1.6 * (1 - 4 * Math.abs((((t * 7) / h1 + 0.15) % 1) - 0.5)))),
  v2 = (t) => ut(0.272, 0.37, Math.pow(t, 0.85)) * ra;
function Zu(t, e, n, o) {
  const s = Au(t, e, n > 0 ? 0 : qt, qt, !0),
    a = s.attributes.position;
  for (let c = 0; c < a.count; c++) {
    const r = o(a.getX(c), a.getY(c), a.getZ(c));
    a.setXYZ(c, r[0], r[1], r[2]);
  }
  return (s.computeVertexNormals(), s);
}
const pf = (t, e, n) => {
  const o = Math.max(0, (jn - e) / (jn - u1)),
    s = Pr(Math.atan2(t, n), Math.min(1, o));
  return [t * s, e, n * s];
};
function Mf(t) {
  return U0('skirt' + t, () => {
    const e = t0(6, 2, 3),
      n = [];
    for (let s = e; s >= 0; s--) {
      const a = s / e;
      n.push([v2(a), ut(jn, u1, a)]);
    }
    const o = Zu(n, t0(14, 6, 7), t, pf);
    return Ce(o, (s, a, c) => {
      const r = (jn - a) / (jn - u1),
        u = 1 - 2 * (1.05 - Pr(Math.atan2(s, c), 1)) * r - 0.06 * o0(0.3, 0, r);
      return [u, u, u];
    });
  });
}
function mf(t) {
  return U0('hem' + t, () => {
    const e = v2(1),
      n = u1,
      o = [
        [e - 0.012, n + 0.03],
        [e - 0.016, n + 0.004],
        [e - 0.01, n - 0.012],
        [e + 0.004, n - 0.016],
        [e + 0.014, n - 0.008],
        [e + 0.016, n + 0.012],
        [e + 0.012, n + 0.03],
        [e + 0.002, n + 0.036],
      ];
    return Zu(Qt() ? o : [o[0], o[2], o[4], o[6], o[7]], t0(14, 6, 7), t, (s, a, c) => {
      const r = Pr(Math.atan2(s, c), 1);
      return [s * r, a, c * r];
    });
  });
}
const lc = (t, e) => 0.72 * o0(jn - 0.02, u1, e) * o0(0, 0.2, Math.abs(t)),
  bf = 0.32;
function wf() {
  return U0('edge', () => {
    const t = t0(6, 2, 3),
      e = [];
    for (let s = t; s >= 0; s--) {
      const a = s / t;
      e.push([v2(a) + 0.007, ut(jn - 0.02, u1 + 0.012, a)]);
    }
    const n = Au(e, 2, bf - 0.04, 0.08, !0),
      o = n.attributes.position;
    for (let s = 0; s < o.count; s++) {
      const a = o.getX(s),
        c = o.getY(s),
        r = o.getZ(s),
        i = Math.max(0, (jn - c) / (jn - u1)),
        u = Pr(Math.atan2(a, r), i);
      o.setXYZ(s, a * u, c, r * u);
    }
    return (n.computeVertexNormals(), n);
  });
}
function gf(t, e, n, o, s, a = new E(0, 0, 1)) {
  const c = new Xe(t.map(us), !1, 'centripetal'),
    r = c.getSpacedPoints(o),
    i = [],
    u = [],
    l = [],
    f = new E(),
    h = new E(),
    d = new E();
  let p = 0;
  for (let b = 0; b <= o; b++) {
    (b && (p += r[b].distanceTo(r[b - 1])),
      f.subVectors(r[Math.min(o, b + 1)], r[Math.max(0, b - 1)]).normalize(),
      d.crossVectors(f, a).normalize(),
      h.crossVectors(d, f).normalize());
    const L = b / o,
      g = e(L) / 2,
      x = n(L) / 2;
    for (let w = 0; w <= s; w++) {
      const R = (w / s) * h1,
        $ = Math.cos(R) * g,
        Y = Math.sin(R) * x;
      (i.push(r[b].x + d.x * $ + h.x * Y, r[b].y + d.y * $ + h.y * Y, r[b].z + d.z * $ + h.z * Y),
        u.push(w / s, p));
    }
    if (b < o)
      for (let w = 0; w < s; w++) {
        const R = b * (s + 1) + w,
          $ = R + 1,
          Y = R + s + 1,
          z = $ + s + 1;
        l.push(R, $, Y, $, z, Y);
      }
  }
  const M = i.length / 3;
  (i.push(r[0].x, r[0].y, r[0].z), u.push(0.5, 0));
  for (let b = 0; b < s; b++) l.push(M, b + 1, b);
  const m = new $0();
  return (
    m.setAttribute('position', new W(i, 3)),
    m.setAttribute('uv', new W(u, 2)),
    m.setIndex(l),
    m.computeVertexNormals(),
    (m.userData.end = {
      p: r[o].clone(),
      t: f
        .subVectors(r[o], r[o - 1])
        .normalize()
        .clone(),
      w: e(1),
      h: n(1),
    }),
    Sd(m)
  );
}
const Lf = [
  {
    pts: [
      [0, 0, 0],
      [-0.03, -0.08, 0.03],
      [-0.045, -0.17, 0.035],
      [-0.05, -0.25, 0.02],
    ],
    w0: 0.07,
    w1: 0.105,
  },
  {
    pts: [
      [0.01, 0, -0.005],
      [0.06, -0.07, 0],
      [0.095, -0.14, -0.005],
      [0.11, -0.2, -0.02],
    ],
    w0: 0.065,
    w1: 0.095,
  },
];
function Y2(t) {
  return U0('sleeve' + t, () => {
    const e = Lf[t],
      n = gf(
        e.pts,
        (o) => ut(e.w0, e.w1, o ** 1.4),
        (o) => ut(e.w0 * 0.55, e.w1 * 0.7, o ** 1.4),
        t0(7, 3, 4),
        t0(8, 5, 6),
      );
    return ba(n, (o, s) => {
      const a = 1 - 0.1 * (0.5 + 0.5 * Math.sin(s * h1 * 3 + o * 4)) * o0(0.2, 0.9, o);
      return [a, a, a];
    });
  });
}
function Rf(t) {
  return U0('cuff' + t, () => {
    const e = Y2(t).userData.end,
      n = new ot();
    return (
      n.position.copy(e.p).addScaledVector(e.t, -0.008),
      n.quaternion.setFromUnitVectors(new E(0, 1, 0), e.t),
      n.updateMatrix(),
      Vo(
        aa(1, 0.13, t0(4, 3, 3), t0(12, 7, 8)),
        null,
        [qt / 2, 0, 0],
        [e.w / 2 + 0.004, e.h / 2 + 0.004, 0.14],
      ).applyMatrix4(n.matrix)
    );
  });
}
function xf(t) {
  return U0('cuffIn' + t, () => {
    const e = Y2(t).userData.end,
      n = new ot();
    return (
      n.position.copy(e.p).addScaledVector(e.t, -0.02),
      n.quaternion.setFromUnitVectors(new E(0, 1, 0), e.t),
      n.updateMatrix(),
      Vo(new Fc(1, t0(12, 6, 8)), null, [qt / 2, 0, 0], [(e.w / 2) * 0.95, (e.h / 2) * 0.95, 1]).applyMatrix4(
        n.matrix,
      )
    );
  });
}
function Sf() {
  return U0('knot', () =>
    Ce(
      dn(t0(12, 6, 8), t0(9, 4, 6), (t, e, n) => {
        const o = Math.atan2(t, n),
          s = 1 + 0.12 * Math.sin(o * 3 + e * 4);
        return [t * 0.07 * s, e * 0.052, n * 0.05 * s];
      }),
      (t, e, n) => {
        const o = Math.atan2(t, n),
          s = 0.88 + 0.12 * Math.sin(o * 3 + (e / 0.052) * 4);
        return [s, s, s];
      },
    ),
  );
}
function ca(t) {
  const e = t < 0.55,
    n = e ? t / 0.55 : (t - 0.55) / 0.45,
    o = e ? ut(0.78, -1, n) : ut(-1, 0.78 - h1, n),
    s = e ? ut(0.45, 0.06, n) : ut(0.06, 0.45, n);
  return cf(o, Math.min(0.44, s), 0.05 + 0.02 * o0(0.4, 0.45, s));
}
const kr = 0.25;
function Xf() {
  return U0('beads', () => {
    const t = t0(12, 9, 8),
      e = [];
    for (let n = 0; n < t; n++) {
      const o = n / t;
      if (Math.abs(o - kr) < 0.035) continue;
      const s = ca(o),
        a = ca(o + 0.01),
        c = new ot();
      (c.position.set(...s),
        c.quaternion.setFromUnitVectors(
          new E(0, 1, 0),
          new E(a[0] - s[0], a[1] - s[1], a[2] - s[2]).normalize(),
        ),
        c.rotateY(n * 1.3),
        c.updateMatrix());
      const r = 0.93 + 0.1 * (0.5 + 0.5 * Math.sin(n * 2.71)),
        i = 0.97 + 0.03 * Math.sin(n * 1.7),
        u = Ce(
          dn(t0(8, 5, 5), t0(6, 4, 4), (l, f, h) => [l * 0.05, f * 0.042, h * 0.05]),
          (l, f) => {
            const h = r * (1 - 0.16 * Jt(f, 0, 0.007));
            return [h, h * i, h * i * 0.96];
          },
        );
      e.push(u.applyMatrix4(c.matrix));
    }
    return no(e);
  });
}
function kf() {
  return U0('bigBead', () => {
    const t = ca(kr),
      e = ca(kr + 0.01),
      n = new ot();
    return (
      n.position.set(...t),
      n.quaternion.setFromUnitVectors(
        new E(0, 1, 0),
        new E(e[0] - t[0], e[1] - t[1], e[2] - t[2]).normalize(),
      ),
      n.updateMatrix(),
      dn(
        t0(12, 6, 8),
        t0(8, 4, 5),
        (o, s, a) => {
          const c = Math.atan2(o, a),
            r = 1 + 0.07 * Math.cos(c * 8);
          return [o * 0.072 * r, s * 0.06, a * 0.072 * r];
        },
        !0,
      ).applyMatrix4(n.matrix)
    );
  });
}
function $f() {
  return U0('gem', () => {
    const t = ca(kr),
      e = new E(t[0], 0, t[2] / Wo).normalize(),
      n = new ot();
    return (
      n.position.set(t[0] + e.x * 0.062, t[1], t[2] + e.z * 0.062),
      n.quaternion.setFromUnitVectors(new E(0, 0, 1), e),
      n.updateMatrix(),
      dn(t0(8, 5, 5), t0(6, 4, 4), (o, s, a) => [o * 0.028, s * 0.034, a * 0.016]).applyMatrix4(n.matrix)
    );
  });
}
function hc(t, e, n, o, s) {
  const a = [],
    c = [],
    r = (f) => [n * t * 0.42 * f * f, t * f];
  for (const f of [1, -1]) {
    const h = a.length / 3,
      d = f * s;
    for (let p = 0; p <= o; p++) {
      const M = p / o,
        [m, b] = r(M),
        [L, g] = r(Math.min(1, M + 0.01)),
        [x, w] = r(Math.max(0, M - 0.01));
      let R = L - x,
        $ = g - w;
      const Y = Math.hypot(R, $) || 1;
      ((R /= Y), ($ /= Y));
      const z = e * Math.pow(1 - M, 0.85) * (1 + 0.45 * Math.sin(qt * M * 0.85)),
        _ = 1 + 0.35 * Math.max(0, Math.sin(M * qt * 3)) * M;
      if (
        (a.push(m - $ * z * (n >= 0 ? _ : 1), b + R * z, d, m + $ * z * (n >= 0 ? 1 : _), b - R * z, d), p)
      ) {
        const X = h + p * 2;
        f > 0 ? c.push(X - 2, X - 1, X, X - 1, X + 1, X) : c.push(X - 2, X, X - 1, X - 1, X, X + 1);
      }
    }
  }
  const i = new $0();
  (i.setAttribute('position', new W(a, 3)), i.setIndex(c));
  const u = i.attributes.position,
    l = i.index.array;
  for (let f = 0; f < l.length; f += 3) {
    const h = l[f],
      d = l[f + 1],
      p = l[f + 2];
    (u.getX(d) - u.getX(h)) * (u.getY(p) - u.getY(h)) - (u.getY(d) - u.getY(h)) * (u.getX(p) - u.getX(h)) <
      0 ==
      u.getZ(h) > 0 && ((l[f + 1] = p), (l[f + 2] = d));
  }
  return (i.computeVertexNormals(), i);
}
const Aa = 0.55;
function zi(t) {
  return U0('halo|' + t, () => {
    const e = t0(14, 7, 8),
      n = [];
    t === 'ring'
      ? n.push(Vo(aa(Aa, 0.042, Qt() ? 4 : 3, t0(30, 12, 12)), null, null, [1, 1, 0.5]))
      : Qt() && n.push(Vo(aa(Aa * 0.84, 0.015, 3, 24), null, null, [1, 1, 0.6]));
    for (let o = 0; o < e; o++) {
      const s = (o / e) * h1,
        a = o % 2 === 0,
        c = a ? 0.42 : 0.3,
        r = t === 'ring' ? hc(c, 0.085, 1, t0(7, 4, 4), 0.012) : hc(c * 0.62, 0.05, 1, t0(5, 3, 3), 0.02);
      if (
        (r.translate(0, Aa + (t === 'ring' ? 0 : 0.01), 0),
        r.rotateZ(-s),
        n.push(r),
        t === 'ring' && a && Qt())
      ) {
        const i = hc(0.13, 0.045, -1, 3, 0.012);
        (i.rotateZ(qt), i.translate(0, Aa - 0.02, 0), i.rotateZ(-s - 0.12), n.push(i));
      }
    }
    return no(n);
  });
}
function yf(t) {
  const e = Qt(),
    n = md({
      scale: Td,
      tw: ra,
      top: _o,
      headGeo: _d,
      legs: { thigh: Ai, shin: cc, foot: _o, thick: qn },
      arms: { upper: _o, shoulder: _o, forearm: _o, hand: cc, thick: qs },
      face: { none: !0, skin: _o },
    }),
    { M: o, torso: s, head: a, rig: c, neck: r } = n;
  (a.scale.setScalar(0.86), (a.position.y = 0.34));
  for (const y of [n.shR, n.shL, n.elR, n.elL, n.handR, n.handL, n.hipR, n.hipL, n.kneeR, n.kneeL])
    for (const v of [...y.children]) v.isMesh && y.remove(v);
  n.shoes = [];
  const i = o.t(_o),
    u = o.t(cc),
    l = o.t(yd),
    f = o.t($d),
    h = o.t(rc),
    d = o.t(Ai),
    p = e2(...nf),
    M = e2(...of);
  ((s.children[0].geometry = rf()),
    dt(s.children[0], 0.35),
    delete s.children[0].userData.cloth,
    s.add(
      dt(
        Yo(G0(uf(), i, { outline: !1 }), r, (y, v) => o0(0.43, 0.53, v)),
        0.35,
      ),
    ));
  for (const y of [-1, 1]) a.add(dt(Pn(G0(Hd(y), i, { outline: $e }), 0.7), 0.35));
  (a.add(dt(Pn(G0(zd(), i, { outline: $e }), 0.5), 0.35)),
    e && a.add(dt(G0(Kd(), i, { outline: !1 }), 0.35)));
  {
    const y = new j();
    (ma(y, 0, -0.098, -0.006),
      a.add(y),
      y.add(dt(Pn(G0(Id(), i, { outline: $e, rot: [-0.22, 0, 0] }), 0.5), 0.35)));
  }
  (a.add(G0(Nd(), Sr(Ad), { outline: !1 })),
    a.add(G0(Pd(), Sr(Ed), { outline: !1 })),
    e && a.add(dt(G0(Dd(), i, { outline: !1 }), 0.35)),
    (n.eyes = Od(a)),
    a.add(oe(dt(Pn(G0(Fd(), o.t(Ei), { outline: $e }), 1), 0.5), 'wood', [1, 5], 0.3)),
    a.add(oe(dt(G0(Cd(), l, { outline: !1 }), 1), 'engrave', [8, 1], 0.4)),
    a.add(G0(Ud(), p, { outline: !1, cast: !1 })));
  const m = vo(new j());
  a.add(m);
  const b = vo(new j());
  (b.position.set(0, 0.1, -0.2),
    a.add(b),
    a.add(oe(dt(G0(jd(), f, { outline: fn }), 0.5), 'hair', [12, 3], 0.15)),
    m.add(oe(dt(Pn(G0(Vi('crown'), f, { outline: fn }), 0.45), 0.5), 'hair', [2, 5], 0.22)));
  const L = Pn(G0(Vi('back'), f, { outline: fn }), 0.6);
  (L.position.set(0, -0.1, 0.2),
    b.add(oe(dt(L, 0.5), 'hair', [2, 5], 0.22)),
    a.add(oe(dt(Pn(G0(Jd(), f, { outline: $e }), 0.8), 0.5), 'hair', [2, 6], 0.3)));
  for (const [y, v, N, D] of [
    [n.shR, n.elR, n.handR, -1],
    [n.shL, n.elL, n.handL, 1],
  ])
    ((v.position.y = -ya),
      (N.position.y = -ic),
      y.add(
        dt(
          Yo(G0(Bi(ya, qs), i, { outline: fn }), v, (r0, S0) => o0(-ya + 0.055, -ya - 0.035, S0)),
          0.35,
        ),
      ),
      v.add(
        dt(
          Yo(G0(Zi(ic, qs), i, { outline: fn }), y, (r0, S0) => o0(-0.055, 0.05, S0)),
          0.35,
        ),
      ),
      v.add(
        oe(
          G0(vi('fore', Yi, -ic - 0.008, -0.098, 4, 0.008, t0(12, 6, 6), e ? 9 : 3, 0.3, 0.94), u, {
            outline: $e,
          }),
          'weave',
          [3, 4],
          0.4,
        ),
      ),
      v.add(
        oe(
          dt(G0(uc(Yi(-0.095) + 0.014, 0.017), l, { outline: $e, pos: [0, -0.094, 0] }), 1),
          'engrave',
          [8, 1],
          0.45,
        ),
      ),
      N.add(oe(G0(_i(D), u, { outline: fn }), 'weave', [3, 3], 0.35)));
  for (const [y, v, N] of [
    [n.hipR, n.kneeR, -1],
    [n.hipL, n.kneeL, 1],
  ]) {
    ((v.position.y = -0.21),
      y.add(
        oe(
          Yo(G0(lf(), d, { outline: fn }), v, (D, r0) => o0(-0.21 + 0.045, -0.21 - 0.03, r0)),
          'weave',
          [4, 4],
          0.35,
        ),
      ),
      v.add(oe(G0(hf(), d, { outline: $e }), 'weave', [4, 4], 0.35)),
      v.add(
        oe(
          G0(vi('shin', Hi, -0.128, 0.04, 4.5, 0.009, t0(12, 6, 6), e ? 11 : 3, 0.3), u, { outline: fn }),
          'weave',
          [3, 4],
          0.4,
        ),
      ));
    for (const D of e ? [-0.035, -0.108] : [-0.108])
      v.add(
        oe(
          dt(G0(uc(Hi(D) + 0.016, 0.016, !e), l, { outline: $e, pos: [0, D, 0] }), 1),
          'engrave',
          [8, 1],
          0.45,
        ),
      );
    v.add(dt(G0(df(N), i, { outline: fn }), 0.35));
  }
  s.add(oe(dt(G0(ff(), h, { outline: fn, scale: [1, 1, Wo] }), 0.5), 'silk', [10, 8], 0.5));
  const g = new j();
  (c.add(g), (n.skirt = g));
  const x = o.t(rc, e ? { side: xe } : void 0);
  for (const [y, v] of [
    [-1, n.hipR],
    [1, n.hipL],
  ])
    (g.add(oe(Yo(G0(Mf(y), x, { outline: fn, scale: [1, 1, Wo] }), v, lc), 'brocade', [4, 6], 0.3)),
      g.add(oe(dt(Yo(G0(mf(y), l, { outline: $e, scale: [1, 1, Wo] }), v, lc), 0.8), 'border', [7, 1], 0.6)));
  g.add(dt(Yo(G0(wf(), l, { outline: !1, scale: [1, 1, Wo] }), n.hipL, lc), 0.8));
  const w = vo(new j());
  (w.position.set(0.1 * ra, 0, js(0) * Wo + 0.05),
    s.add(w),
    w.add(dt(Pn(G0(Sf(), h, { outline: $e }), 0.8), 0.5)));
  for (const y of [0, 1])
    (w.add(
      oe(dt(G0(Y2(y), o.t(rc, e ? { side: xe } : void 0), { outline: $e }), 0.45), 'brocade', [3, 4], 0.3),
    ),
      w.add(dt(G0(Rf(y), l, { outline: !1 }), 0.8)),
      w.add(G0(xf(y), o.t(kd), { outline: !1 })));
  (s.add(dt(Pn(G0(Xf(), o.t(Ei), { outline: e ? $e : !1 }), 0.8), 0.5)),
    s.add(oe(dt(G0(kf(), l, { outline: $e }), 1), 'engrave', [4, 2], 0.5)),
    s.add(G0($f(), p, { outline: !1, cast: !1 })));
  const R = vo(new j());
  (R.position.set(0, 0.34 + 0.05, -0.4),
    r.add(R),
    R.add(G0(zi('ring'), M, { outline: !1, cast: !1 })),
    R.add(G0(zi('core'), p, { outline: !1, cast: !1 })));
  const $ = new ot();
  R.add($);
  const Y = vo(new j());
  (Y.position.set(0, 0.36, -0.1), s.add(Y));
  const z = [];
  for (const [y, v] of [
    [-1, 1],
    [1, 1],
    [-1, 0],
    [1, 0],
  ]) {
    const N = vo(new j());
    (N.position.set(y * 0.2, v ? 0.06 : -0.08, -0.06), Y.add(N));
    const D = e ? $e : !1;
    N.add(dt(G0(Bi(0.27, 0.95, !0), i, { outline: D }), 0.35));
    const r0 = vo(new j());
    ((r0.position.y = -0.27),
      N.add(r0),
      r0.add(dt(G0(Zi(0.2, 0.95, !0), i, { outline: D }), 0.35)),
      e && r0.add(dt(G0(uc(0.06, 0.016, !0), l, { outline: !1, pos: [0, -0.14, 0] }), 1)));
    const S0 = new j();
    ((S0.position.y = -0.17),
      r0.add(S0),
      S0.add(G0(_i(y, !0), u, { outline: D, scale: 1.05 })),
      z.push({ sh: N, el: r0, sx: y, up: v, ph: z.length * 1.7 }));
  }
  let _ = !1,
    X = 0;
  n.preBake = () => {
    Y.scale.setScalar(1);
  };
  const G = new ot();
  (G.position.set(0, -0.1, 0.03), n.handR.add(G));
  const O = new ot();
  (O.position.set(0, -0.1, 0.03), n.handL.add(O));
  const x0 = new ot();
  (x0.position.set(0, -0.15, 0.08), n.kneeR.add(x0));
  const Z0 = new ot();
  (Z0.position.set(0, 0.26, 0.18),
    s.add(Z0),
    Object.assign(n.anchors, { weaponTip: G, fistR: G, fistL: O, footR: x0, chest: Z0, halo: $ }),
    (n.joints = [n.handR, n.handL]),
    n.sec.push((y, v) => {
      const N = y.time + y.seed,
        D = Bd(y),
        r0 = y.deadAmt;
      (xd(y, n.handR, n.handL, 0.25), R.rotation.set(0, 0, N * 0.6));
      const S0 = 1 + Math.sin(N * 7.3) * 0.03 + Math.sin(N * 11.1) * 0.02;
      (R.scale.set(S0 * (1 - r0 * 0.6), S0 * (1 - r0 * 0.6), 1),
        w.rotation.set(-0.15 - D * 0.7 + Math.sin(N * 2) * 0.06, 0, Math.sin(N * 1.5) * 0.08),
        m.rotation.set(Math.sin(N * 5.3) * 0.025 - D * 0.06, 0, Math.sin(N * 4.1) * 0.02),
        m.scale.set(1, 1 + Math.sin(N * 6.7) * 0.025, 1),
        b.rotation.set(-0.05 - D * 0.3 + Math.sin(N * 3.7) * 0.05, Math.sin(N * 2.3) * 0.06, 0),
        (X += ((_ ? 1 : 0) - X) * (1 - Math.exp(-8 * (v || 0)))),
        Math.abs(X - (_ ? 1 : 0)) < 0.003 && (X = _ ? 1 : 0),
        Y.scale.setScalar(Math.max(1e-4, X)));
      const A = Math.max(
          gs(y, 'attack', 0.15, 0.7),
          gs(y, 'dash', 0.15, 0.8),
          gs(y, 'cast', 0.3, 0.85) * 0.8,
        ),
        Z = gs(y, 'castUp', 0.12, 0.75),
        I = Math.max(gs(y, 'spin', 0.1, 0.9), D * 0.5);
      for (const c0 of z) {
        const y0 = Math.sin(N * 1.6 + c0.ph) * 0.06,
          st = A * (0.65 + 0.35 * Math.sin(N * 26 + c0.ph * 2));
        let pt = c0.up ? 1.95 + y0 : 1.25 + y0,
          Rt = c0.up ? 0.2 : -0.1,
          W0 = c0.up ? 0.95 : 0.6,
          j0 = -0.25;
        ((pt = ut(pt, c0.up ? 1.15 : 0.75, st)),
          (Rt = ut(Rt, c0.up ? -1.35 : -1.45, st)),
          (W0 = ut(W0, 0, st)),
          (j0 = ut(j0, -0.1, st)),
          (pt = ut(pt, c0.up ? 2.6 : 2.1, Z)),
          (W0 = ut(W0, 0.3, Z)),
          (pt = ut(pt, c0.up ? 2.1 : 1.6, I)),
          (W0 = ut(W0, 0.1, I)),
          (pt = ut(pt, 0.5, r0)),
          (Rt = ut(Rt, 0.3, r0)),
          (W0 = ut(W0, 0.2, r0)),
          c0.sh.rotation.set(Rt, 0, c0.sx * pt),
          c0.el.rotation.set(j0, 0, c0.sx * W0));
      }
    }));
  const P = bd(n, {
      styleObj: ef,
      radius: 0.95,
      holdR: !0,
      holdL: !0,
      runHz: 1.55,
      stride: 0.95,
      lean: 1.3,
      bob: 1,
      kMul: 1.35,
      deadLift: 0.32,
      pelvisY: 0.46,
      rest: tf,
      opts: t,
      key: 'v15_fist',
      runPose: Ze({
        SRX: -0.55,
        SRZ: 0.2,
        ERX: -1.9,
        SLX: -0.55,
        SLZ: 0.2,
        ELX: -1.9,
        TY: 0,
        HY: 0,
        BX: 0.3,
      }),
      postAct(y, v, N) {
        y.act === 'cast'
          ? yi(v, Gi, Gi, 0, 1 - e1(0.3, 0.42, N))
          : y.act === 'castUp' && yi(v, Ti, Ti, 0, e1(0, 0.12, N) * (1 - e1(0.32, 0.5, N)));
      },
    }),
    s0 = Qd(P, [
      { mat: p, mul: 1.6, add: 0.12 },
      { mat: M, mul: 1.15, add: 0 },
    ]);
  ((P.setAura = (y) => s0.set(y)),
    P.setAura(16742938),
    (P.setArms = (y) => {
      _ = !!y;
    }));
  const V = P.setDead;
  P.setDead = (y) => {
    (V(y), s0.dim(y ? 0.35 : 1));
  };
  const k = P.dispose;
  return (
    (P.dispose = () => {
      (k(), s0.dispose());
    }),
    P
  );
}
function Af(t = {}) {
  return (T.begin(t), T.LV === 0 ? X2('fist', t) : yf(t));
}
const {
    buildBiped: Ef,
    finish: Vf,
    geo: ft,
    merged: He,
    xf: Jn,
    part: D0,
    sph: $r,
    coneAt: Gf,
    rodBetween: n2,
    ringG: Tf,
    torusRaw: Q1,
    gem: cr,
    sg: Tt,
    sphPart: Bf,
    revolve: ls,
    K: Zn,
    mirror: Ii,
    basic: jo,
    basicHDR: _2,
    J: o2,
    outlineThin: yn,
    outlineMed: zo,
    onSurf: vu,
    torsoR: Yu,
    hangDown: s2,
    CI: Je,
    TORSO_SZ: ts,
    HEAD_R: H2,
    gl: Zt,
    ss: Gt,
    shapedSphere: es,
    tintBy: l1,
    tintRatio: _u,
    olk: Ea,
    lockTube: Dr,
    blendTo: Zf,
    pt: Va,
    ptRaw: se,
    seamNormals: Or,
    HAIR_UV: ho,
    headPt: yr,
    torsoBandGeo: vf,
    torsoStripGeo: Yf,
    shade: _f,
  } = T,
  ae = Math.PI,
  ln = ae * 2,
  he = () => T.LV,
  Hu = 0.92,
  zu = 0.96,
  Js = H2,
  v1 = H2 * Hu,
  Y1 = H2 * zu,
  H0 = (t, e, n) => new E(t, e, n),
  T1 = 2367548,
  Ki = 1183260,
  Ga = 13120811,
  Hf = 15783562,
  No = 15657180,
  Ta = 7097506,
  zf = 4600174,
  dc = 10389196,
  If = 6275744,
  Kf = [2.3, 1.55, 0.35],
  Ss = 15985894,
  fc = 4142196,
  Ni = 14673646,
  Nf = 16315886,
  Pf = 11970252,
  Ba = 15257482,
  Pi = () => _2(1.7, 1.8, 2),
  Df = () => _2(0.5, 1.45, 1.1),
  ia = (t, e, n) => {
    const o = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return o * o * (3 - 2 * o);
  },
  Of = (t, e, n = 0.12, o = 0.85) =>
    t.act === e ? ia(0, n, t.actT / t.actDur) * (1 - ia(o, 1, t.actT / t.actDur)) : 0;
function Ff(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, ia(0, 0.15, n) * (1 - ia(0.8, 1, n)));
  }
  return e;
}
function pc(t, e, n, o, s) {
  const a = [];
  let c = t;
  for (let r = 0; r < n; r++) {
    const i = o2(new j());
    (r === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -o[r - 1]),
      c.add(i),
      s(i, r),
      a.push(i),
      (c = i));
  }
  return a;
}
function Mc(t, e, n, o, s, a, c, r = 0, i = 1) {
  const u = c.time + c.seed;
  s2(t[0], e, n, o, s);
  for (let l = 1; l < t.length; l++)
    t[l].rotation.set(
      a * l * 0.5 + Math.sin(u * 2.3 - l * 0.9 + r) * 0.12 * i,
      0,
      Math.sin(u * 1.7 - l * 0.8 + r) * 0.1 * i,
    );
}
function a2(t, e, n, o = 0, s = 0, a = null) {
  const c = new ot();
  return (
    vu(c, e, n, o, s),
    a && c.scale.set(a[0], a[1], a[2]),
    c.updateMatrix(),
    t.clone().applyMatrix4(c.matrix)
  );
}
function Di(t, e, n = 0.006) {
  return ft('nd15|stroke|' + t, () => {
    const o = [],
      s = [],
      a = he() === 2,
      c = H0(0, 0, 0),
      r = H0(0, 0, 0),
      i = H0(0, 0, 0),
      u = H0(0, 0, 0),
      l = H0(0, 0, 0);
    for (const h of e) {
      const d = new Xe(
          h.p.map(([L, g]) => H0(L, g, 0)),
          !1,
          'centripetal',
        ),
        p = a ? Math.max(6, h.p.length * 3) : Math.max(3, h.p.length),
        M = d.getSpacedPoints(p),
        m = o.length / 3,
        b = M.map((L) => H0(...yr(L.x, L.y, n)));
      for (let L = 0; L <= p; L++) {
        const g = L / p,
          x =
            ((h.w[0] + (h.w[1] - h.w[0]) * g) *
              Math.pow(Math.min(1, g / 0.18 + 0.15, (1 - g) / 0.25 + 0.1), 0.6)) /
            2;
        if (
          (i
            .set(...yr(M[L].x, M[L].y, n + 0.01))
            .sub(b[L])
            .normalize(),
          u.subVectors(b[Math.min(p, L + 1)], b[Math.max(0, L - 1)]).normalize(),
          l.crossVectors(i, u).normalize().multiplyScalar(x),
          o.push(b[L].x - l.x, b[L].y - l.y, b[L].z - l.z, b[L].x + l.x, b[L].y + l.y, b[L].z + l.z),
          L)
        ) {
          const w = m + (L - 1) * 2,
            R = w + 1,
            $ = w + 2,
            Y = w + 3;
          (c.set(o[R * 3] - o[w * 3], o[R * 3 + 1] - o[w * 3 + 1], o[R * 3 + 2] - o[w * 3 + 2]),
            r.set(o[$ * 3] - o[w * 3], o[$ * 3 + 1] - o[w * 3 + 1], o[$ * 3 + 2] - o[w * 3 + 2]),
            c.cross(r).dot(i) > 0 ? s.push(w, R, $, R, Y, $) : s.push(w, $, R, R, $, Y));
        }
      }
    }
    const f = new $0();
    return (f.setAttribute('position', new W(o, 3)), f.setIndex(s), f.computeVertexNormals(), f);
  });
}
function Iu(t) {
  const e = t.y / v1,
    n = t.z / Y1,
    o = Gt(-0.18, -1, e),
    s = Gt(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.1 + 0.08 * s) * o), n > 0)) {
    const a = Gt(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.19);
    ((t.z += 0.02 * a), (t.y -= 0.012 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * o * Gt(0.2, -0.7, n)), t);
}
function _s(t, e, n) {
  const o = Js * Math.cos(e) * Math.sin(t),
    s = v1 * Math.sin(e),
    a = Y1 * Math.cos(e) * Math.cos(t),
    c = Iu(H0(o, s, a)),
    r = H0(o / (Js * Js), s / (v1 * v1), a / (Y1 * Y1)).normalize();
  return c.addScaledVector(r, n);
}
function m1(t, e, n, o, s, a = 0.12, c = 0) {
  return Dr(
    t.map(([r, i, u]) => _s(r, i, u)),
    (r) => e * (1 - (1 - a) * Math.pow(r, 1.3)) * (0.75 + 0.25 * Math.min(1, r * 5)),
    (r) => n * (1 - 0.7 * r),
    o,
    s,
    void 0,
    c,
  );
}
function Cf(t, e, n, o, s, a = {}) {
  const r = new Xe(t, e, 'centripetal').getSpacedPoints(n),
    i = o + 1,
    u = a.uvU ?? 1,
    l = [],
    f = [],
    h = [],
    d = H0(0, 0, 0),
    p = H0(0, 0, 0),
    M = H0(0, 0, 0);
  let m = 0;
  const b = (g) => r[Math.max(0, Math.min(n, g))];
  for (let g = 0; g <= n; g++) {
    const x = g / n;
    (g && (m += r[g].distanceTo(r[g - 1])),
      d.subVectors(b(g + 1), b(g - 1)).normalize(),
      a.up ? p.copy(a.up) : p.subVectors(r[g], a.centre || H0(0, 0, 0)),
      p.addScaledVector(d, -p.dot(d)).normalize(),
      M.crossVectors(d, p).normalize());
    for (let w = 0; w <= o; w++) {
      const R = (w / o) * ln,
        [$, Y] = s(x, R, g);
      (l.push(r[g].x + p.x * $ + M.x * Y, r[g].y + p.y * $ + M.y * Y, r[g].z + p.z * $ + M.z * Y),
        h.push((w / o) * u, m));
    }
    if (g < n)
      for (let w = 0; w < o; w++) {
        const R = g * i + w,
          $ = R + 1,
          Y = R + i,
          z = $ + i;
        f.push(R, $, Y, $, z, Y);
      }
  }
  {
    d.subVectors(r[1], r[0]).normalize();
    const g = l.length / 3;
    (l.push(
      r[0].x - d.x * (a.cap0 ?? 0.004),
      r[0].y - d.y * (a.cap0 ?? 0.004),
      r[0].z - d.z * (a.cap0 ?? 0.004),
    ),
      h.push(u / 2, 0),
      d.subVectors(r[n], r[n - 1]).normalize());
    const x = l.length / 3;
    (l.push(
      r[n].x + d.x * (a.cap1 ?? 0.004),
      r[n].y + d.y * (a.cap1 ?? 0.004),
      r[n].z + d.z * (a.cap1 ?? 0.004),
    ),
      h.push(u / 2, m));
    for (let w = 0; w < o; w++) (f.push(g, w + 1, w), f.push(x, n * i + w, n * i + w + 1));
  }
  const L = new $0();
  return (
    L.setAttribute('position', new W(l, 3)),
    L.setAttribute('uv', new W(h, 2)),
    L.setIndex(f),
    L.computeVertexNormals(),
    Or(L)
  );
}
function Uf(t) {
  const e = t.index.array;
  for (let n = 0; n < e.length; n += 3) {
    const o = e[n + 1];
    ((e[n + 1] = e[n + 2]), (e[n + 2] = o));
  }
  return (t.computeVertexNormals(), t);
}
function Wf(t, e, n, o) {
  const s = new Float32Array(t.attributes.position.count * o);
  let a = 0;
  for (const c of e) {
    const r = c.attributes[n].array;
    if (he() === 2 && c.index) {
      const i = c.index.array;
      for (let u = 0; u < i.length; u++, a++) s.set(r.subarray(i[u] * o, i[u] * o + o), a * o);
    } else (s.set(r, a * o), (a += c.attributes.position.count));
  }
  t.setAttribute(n, new E0(s, o));
}
const qf = (t) => (he() === 2 && t.index ? t.index.count : t.attributes.position.count);
function Oi(t, e, n, o, s, a, c, r, i, u = 2, l = '') {
  return ft(`nd15|strip|${t}`, () => {
    const f = he() === 2,
      h = f ? Math.max(1, Math.round(o / 0.08)) : 1,
      d = new fa(1, 1, 1, u, h, 1),
      p = d.attributes.position;
    for (let M = 0; M < p.count; M++) {
      const m = p.getX(M),
        b = p.getY(M),
        L = p.getZ(M),
        g = 0.5 - b,
        x = e + (n - e) * g;
      let w = -g * o;
      g > 0.999 && r && (w += r * (1 - 2 * Math.abs(m)));
      const R = L * s + a * x * (m * m * 4 - 0.33) * 0.25 - c * g * g;
      p.setXYZ(M, m * x, w, R);
    }
    if ((d.computeVertexNormals(), l)) {
      const M = new Float32Array(p.count);
      for (let m = 0; m < p.count; m++) {
        const b = -p.getY(m) / o;
        M[m] = Math.min(
          l !== 'bottom' ? 0.15 + 0.85 * Gt(0, 0.1, b) : 1,
          l !== 'top' ? 0.15 + 0.85 * Gt(1, 0.9, b) : 1,
        );
      }
      d.setAttribute('olK', new E0(M, 1));
    }
    return (i && l1(d, (M, m) => (m < -o * (1 - i[0]) ? i[1] : [1, 1, 1])), d);
  });
}
function Fi(t, e, n = 0) {
  const o = [],
    s = [],
    a = t.length - 1;
  for (let r = 0; r <= a; r++) {
    const i = t[Math.max(0, r - 1)],
      u = t[Math.min(a, r + 1)];
    let l = u[0] - i[0],
      f = u[1] - i[1];
    const h = Math.hypot(l, f) || 1;
    ((l /= h), (f /= h));
    const d = e(r / a) / 2;
    if ((o.push(t[r][0] - f * d, t[r][1] + l * d, n, t[r][0] + f * d, t[r][1] - l * d, n), r)) {
      const p = (r - 1) * 2,
        M = p + 1,
        m = r * 2,
        b = m + 1;
      s.push(M, b, p, p, b, m);
    }
  }
  const c = new $0();
  return (c.setAttribute('position', new W(o, 3)), c.setIndex(s), c.computeVertexNormals(), c);
}
function Ci(t) {
  const e = es(Tt(10, 6, 6), Tt(8, 5, 4), (n, o, s) => {
    const a = Math.max(0, o);
    let c = n * 0.026,
      r = o * (o > 0 ? 0.13 : 0.058) - 0.01 * Gt(-0.3, -1, o),
      i = s * 0.056 * (1 - 0.8 * a ** 1.5) - 0.05 * a * a;
    return (n > 0 && (c -= 0.02 * Math.max(0, 1 - (o * o + s * s) * 1.25) * (1 - 0.6 * a)), [c, r, i]);
  });
  return (
    t < 0 && (e.scale(-1, 1, 1), Uf(e)),
    e.rotateZ(-t * 0.42),
    e.rotateY(t * -0.38),
    e.translate(t * 0.405, -0.045, -0.03),
    e.computeVertexNormals(),
    e
  );
}
function jf() {
  return ft('nd15|head', () => {
    const t = he() === 2,
      e = es(t ? 28 : 14, t ? 20 : 10, (n, o, s) => Iu(H0(n * Js, o * v1, s * Y1)).toArray());
    return He([e, Ci(-1), Ci(1)]);
  });
}
function mc(t, e, n, o = 0, s = 1) {
  return es(Tt(12, 8, 8), Tt(6, 4, 4), (a, c, r) => {
    const i = Math.pow(Math.max(0, 1 - a * a), 0.6);
    return [a * t, c * e * i + o * e * Math.max(0, a * s) ** 2, r * n];
  });
}
function Jf(t, e, n) {
  const o = [],
    s = he() === 2;
  for (const a of [-1, 1]) {
    const c = new j();
    (vu(c, a * n.x, n.y, -0.004, a * n.roll),
      c.add(
        D0(
          ft('nd15|socket' + a, () => mc(n.w * 1.32, n.h * 1.6, 0.03, 0.25, a)),
          jo(Ki),
          { outline: !1 },
        ),
      ),
      c.add(
        D0(
          ft('nd15|iris' + a, () => mc(n.w, n.h, 0.03, 0.2, a)),
          n.glow,
          { outline: !1, cast: !1, pos: [0, -0.002, 0.012] },
        ),
      ),
      c.add(
        D0(
          ft('nd15|slit', () => mc(n.w * 0.17, n.h * 0.92, 0.016)),
          jo(1444364),
          { outline: !1, pos: [0, -0.003, 0.026] },
        ),
      ));
    const r = n.w * 1.32,
      i = n.h * 1.6;
    (c.add(
      D0(
        ft('nd15|lid' + a + he(), () => {
          const u = [],
            l = s ? 12 : 6;
          for (let f = 0; f <= l; f++) {
            const h = -1.02 + (f / l) * 2.04,
              d = h * a,
              p = Math.pow(Math.max(0, 1 - h * h), 0.6);
            u.push([d * r, i * p + 0.25 * i * Math.max(0, h) ** 2 + 0.006]);
          }
          return (
            u.push([a * (r * 1.22), i * 0.5], [a * (r * 1.45), i * 0.72]),
            Fi(
              u,
              (f) => 0.004 + 0.022 * Math.sin(ae * Math.min(1, f * 1.12)) ** 0.7 * (0.45 + 0.55 * f),
              0.034,
            )
          );
        }),
        jo(Ki),
        { outline: !1 },
      ),
    ),
      s &&
        c.add(
          D0(
            ft('nd15|lower' + a, () => {
              const u = [];
              for (let l = 0; l <= 6; l++) {
                const f = -0.2 + (l / 6) * 1.15,
                  h = f * a;
                u.push([
                  h * r,
                  -i * Math.pow(Math.max(0, 1 - f * f), 0.6) - 0.006 + 0.25 * i * Math.max(0, f) ** 2,
                ]);
              }
              return Fi(u, (l) => 0.0025 + 0.005 * Math.sin(ae * l), 0.03);
            }),
            jo(T1),
            { outline: !1 },
          ),
        ),
      t.add(c),
      o.push(c));
  }
  return o;
}
function Qf() {
  return ft('nd15|lips', () =>
    He([
      a2(
        es(Tt(10, 8, 7), Tt(5, 4, 4), (t, e, n) => [
          t * 0.03,
          e * 0.0055 * (1 - 0.4 * t * t) + 0.003 * t * t - 0.0025 * Math.exp(-((t / 0.2) ** 2)),
          n * 0.006,
        ]),
        0,
        -0.19,
        0.002,
      ),
      a2(
        es(Tt(10, 8, 7), Tt(5, 4, 4), (t, e, n) => [t * 0.022, e * 0.0075 * (1 - 0.4 * t * t), n * 0.008]),
        0,
        -0.2035,
        0.002,
      ),
    ]),
  );
}
function t4() {
  return ft('nd15|nose', () => {
    const t = yr(0, -0.112, -0.004),
      e = yr(0, -0.075, -0.008);
    return He([
      n2(e, t, 0.009, Tt(6, 5, 5), 0.003),
      Jn($r(0.0165, Tt(10, 6, 6), Tt(7, 5, 5)), t, null, [1.2, 0.75, 0.85]),
    ]);
  });
}
const e4 = (t) => [
  H0(t * 0.12, 0.26, 0.2),
  H0(t * 0.2, 0.39, 0.14),
  H0(t * 0.29, 0.5, 0.02),
  H0(t * 0.37, 0.56, -0.15),
  H0(t * 0.44, 0.57, -0.32),
  H0(t * 0.49, 0.54, -0.44),
];
function n4() {
  return ft('nd15|horns', () => {
    const t = he() === 2,
      e = t ? 20 : 8,
      n = t ? 7 : 5,
      o = [],
      s = _u(T1, No);
    for (const c of [-1, 1]) {
      const r = (d) =>
          t ? Math.pow(0.5 + 0.5 * Math.cos(d * ln * 5), 3) * Gt(0.12, 0.2, d) * Gt(0.72, 0.55, d) : 0,
        i = (d) => (0.056 * Math.pow(1 - d, 0.85) + 0.003) * (1 + 0.3 * Gt(0.14, 0, d)) * (1 + 0.07 * r(d)),
        u = Cf(e4(c), !1, e, n, (d, p) => [Math.cos(p) * i(d), Math.sin(p) * i(d) * 0.86], {
          centre: H0(0, 0.1, 0),
          uvU: 0.25,
          cap1: 0.02,
        }),
        l = n + 1,
        f = u.attributes.position.count,
        h = new Float32Array(f * 3);
      for (let d = 0; d <= e; d++)
        for (let p = 0; p <= n; p++) {
          const M = d / e,
            m = Gt(0.6, 0.92, M),
            b =
              1 -
              0.1 * r(M) * 0 -
              (t
                ? 0.12 *
                  (1 - Math.pow(0.5 + 0.5 * Math.cos(M * ln * 5), 0.5)) *
                  Gt(0.12, 0.2, M) *
                  Gt(0.72, 0.55, M)
                : 0);
          h.set(
            [(1 + (s[0] - 1) * m) * b, (1 + (s[1] - 1) * m) * b, (1 + (s[2] - 1) * m) * b],
            (d * l + p) * 3,
          );
        }
      (h.set([s[0], s[1], s[2]], (f - 1) * 3),
        h.set([1, 1, 1], (f - 2) * 3),
        u.setAttribute('vcol', new E0(h, 3)),
        o.push(u));
    }
    const a = He(o);
    return (Wf(a, o, 'vcol', 3), a);
  });
}
const b1 = [0, 0.37, -0.22];
function o4() {
  return ft('nd15|hair', () => {
    const t = he() === 2,
      e = t ? 6 : 4,
      n = t ? 6 : 4,
      o = [
        Jn(
          Bf(0.448, 22, 10, 0, ln, 0, ae * 0.52, 10, 3, 12, 5),
          [0, 0.005, -0.012],
          [-0.55, 0, 0],
          [1, Hu, zu],
        ),
      ],
      s = 0.02 / 0.045,
      a = [1],
      c = (u, l) => {
        (o.push(u), a.push(l));
      };
    for (const u of [-1, 1]) {
      (c(
        m1(
          [
            [u * 0.05, 1.32, 0.022],
            [u * 0.24, 1.05, 0.03],
            [u * 0.48, 0.74, 0.034],
            [u * 0.68, 0.4, 0.026],
          ],
          0.24,
          0.05,
          e,
          n,
          0.2,
          ho(0.26, 0.05),
        ),
        s,
      ),
        c(
          m1(
            [
              [u * 0.34, 1.25, 0.022],
              [u * 0.68, 0.95, 0.03],
              [u * 0.9, 0.55, 0.032],
              [u * 1, 0.16, 0.024],
            ],
            0.27,
            0.05,
            e,
            n,
            0.22,
            ho(0.27, 0.05),
          ),
          s,
        ));
      const l = _s(u * 0.98, 0.8, 0.026),
        f = _s(u * 1.1, 0.3, 0.036),
        h = _s(u * 1.16, -0.25, 0.044),
        d = _s(u * 1.2, -0.62, 0.055),
        p = H0(d.x * 1.02, d.y - 0.13, d.z * 0.95 + 0.02),
        M = H0(d.x * 1.08 + u * 0.01, d.y - 0.25, d.z * 0.92 + 0.03);
      (c(
        Dr(
          t ? [l, f, h, d, p, M] : [l, h, p, M],
          (m) => 0.12 * (1 - 0.75 * m ** 1.3) * (0.8 + 0.2 * Math.min(1, m * 6)),
          (m) => 0.036 * (1 - 0.5 * m),
          t ? 12 : 5,
          n,
          H0(0, -0.12, -0.42),
          ho(0.12, 0.036),
        ),
        s,
      ),
        c(
          m1(
            [
              [u * 1.42, 0.3, 0.018],
              [u * 1.62, 0.78, 0.024],
              [u * 2.15, 1.08, 0.022],
              [u * 2.65, 1.2, 0.016],
            ],
            0.34,
            0.042,
            e,
            n,
            0.4,
            ho(0.34, 0.042),
          ),
          s * 0.4,
        ),
        t &&
          c(
            m1(
              [
                [u * 0.95, 0.75, 0.016],
                [u * 1.2, 1.05, 0.022],
                [u * 1.7, 1.22, 0.02],
                [u * 2.4, 1.3, 0.014],
              ],
              0.3,
              0.04,
              e,
              n,
              0.4,
              ho(0.3, 0.04),
            ),
            s * 0.3,
          ));
    }
    if (t)
      for (const u of [ae - 0.42, ae + 0.42])
        c(
          m1(
            [
              [u, -0.62, 0.012],
              [u, -0.1, 0.02],
              [u + 0.04 * Math.sign(u - ae), 0.5, 0.022],
              [u * 0.5 + ae * 0.5, 1.02, 0.016],
            ],
            0.4,
            0.04,
            e,
            n,
            0.45,
            ho(0.4, 0.04),
          ),
          s * 0.3,
        );
    else
      c(
        m1(
          [
            [ae, -0.6, 0.014],
            [ae, 0.1, 0.022],
            [ae, 0.9, 0.018],
          ],
          0.52,
          0.045,
          e,
          n,
          0.5,
          ho(0.52, 0.045),
        ),
        s * 0.3,
      );
    const r = o.map(qf),
      i = He(o);
    {
      const u = i.attributes.position,
        l = i.attributes.normal,
        f = [0, 0.04, -0.02],
        h = H0(0, 0, 0),
        d = H0(0, 0, 0);
      i.setAttribute('olN', l.clone());
      for (let p = 0; p < u.count; p++)
        (h.set((u.getX(p) - f[0]) / Js, (u.getY(p) - f[1]) / v1, (u.getZ(p) - f[2]) / Y1).normalize(),
          d.set(l.getX(p), l.getY(p), l.getZ(p)).lerp(h, 0.7).normalize(),
          l.setXYZ(p, d.x, d.y, d.z));
    }
    {
      const u = new Float32Array(i.attributes.position.count);
      let l = 0;
      (r.forEach((f, h) => {
        (u.fill(a[h], l, l + f), (l += f));
      }),
        i.setAttribute('olK', new E0(u, 1)));
    }
    return l1(i, (u, l, f) => {
      const h = f > 0.2 ? Gt(0.24, 0.1, l) * Gt(0.2, 0.36, f) : 0,
        d = Math.atan2(Math.hypot(u, f), l - 0.05),
        p = Gt(0.48, 0.56, d) * Gt(0.92, 0.84, d) * (l < 0.5 ? 1 : 0),
        M = 1.1 + 0.45 * h + 1 * p;
      return [1 + (M - 1) * 0.85, 1 + (M - 1) * 0.8, M];
    });
  });
}
function s4() {
  return ft('nd15|knot', () => {
    const t = he() === 2,
      e = es(
        t ? 16 : 8,
        t ? 10 : 6,
        (n, o, s) => [b1[0] + n * 0.135, b1[1] + o * 0.105, b1[2] + s * 0.125],
        !0,
      );
    return l1(e, (n, o, s) => {
      const a = Math.atan2(n - b1[0], s - b1[2]),
        c = 1 - 0.24 * Math.pow(0.5 + 0.5 * Math.sin(a * 2 + (o - b1[1]) * 55), 6) + 0.6 * Gt(0.43, 0.47, o);
      return [1 + (c - 1) * 0.85, 1 + (c - 1) * 0.8, c];
    });
  });
}
const w1 = [-0.25, 0.43, -0.16],
  _1 = [0.27, 0.36, -0.29];
function a4() {
  return ft('nd15|pin', () => {
    const t = H0(_1[0] - w1[0], _1[1] - w1[1], _1[2] - w1[2]),
      e = t.length();
    t.normalize();
    const o = [
      ls(
        [
          [0, -0.012],
          [0.009, -0.008],
          [0.011, 0.02],
          [0.0105, e * 0.6],
          [0.006, e * 0.88],
          [0, e],
        ],
        Tt(8, 5, 5),
        0,
        ln,
        !0,
      ),
    ];
    he() === 2 && o.push(Jn(Q1(0.012, 0.004, 4, 10), [0, 0, 0], [0, ae / 2, 0], [1, 1.6, 1]));
    const s = He(o);
    return (s.applyQuaternion(new le().setFromUnitVectors(H0(0, 1, 0), t)), s.translate(w1[0], w1[1], w1[2]));
  });
}
function Ui(t, e, n, o) {
  return ft('nd15|bind|' + t, () => {
    const s = ls(
      [
        [1, -o / 2],
        [1.06, -o * 0.3],
        [1.08, 0],
        [1.06, o * 0.3],
        [1, o / 2],
      ],
      Tt(18, 8, 10),
      0,
      ln,
      !0,
    );
    return (s.scale(e, 1, n), s.computeVertexNormals(), Or(s), s);
  });
}
function r4(t, e, n, o, s, a) {
  return ft(`nd15|tail|${t}|${e}|${n}`, () => {
    const c = he() === 2,
      r = c ? 3 : 2,
      i = [];
    for (let l = 0; l < r; l++) {
      const f = l / (r - 1) - 0.5,
        h = f * o * 0.6,
        d = f * s * (a ? 1.05 : 0.6),
        p = (o / r) * 1.5,
        M = (s / r) * 1.5,
        m = a ? -n - 0.04 - 0.05 * (1 - Math.abs(f) * 2) : -n - 0.07,
        b = (g) => -0.03 * Math.abs(f) * 2 + 0.006 * Math.sin(g * 9 + l),
        L = [
          H0(h * 0.95, 0.06, b(0.06)),
          H0(h + (d - h) * 0.33, -n * 0.33, b(-n * 0.33)),
          H0(h + (d - h) * 0.66, -n * 0.66, b(-n * 0.66)),
          H0(d, m, b(m)),
        ];
      i.push(
        Dr(
          L,
          (g) => (p + (M - p) * g) * (a ? 1 - 0.85 * g ** 1.6 : 1),
          (g) => 0.075 * (1 - (a ? 0.6 : 0.25) * g),
          c ? 6 : 3,
          c ? 5 : 4,
          H0(h, -n / 2, 0.45),
          ho(p, 0.075),
        ),
      );
    }
    const u = He(i);
    return l1(u, (l, f, h) => {
      const d =
        1.1 +
        1 * Math.exp(-((l / (o * 0.2)) ** 2)) * Gt(0.01, -0.03, h) -
        0.1 * Gt(0.6, 1, Math.abs(l) / (o * 0.5));
      return [1 + (d - 1) * 0.85, 1 + (d - 1) * 0.8, d];
    });
  });
}
const Hs = 0.98;
function c4() {
  return ft('nd15|sash', () => {
    const t = he() === 2 ? 22 : 12,
      e = Yu(0.1, Hs) / Math.cos(ae / t) + 0.004;
    return ls(
      [
        [e - 0.004, -0.05],
        [e + 0.006, -0.04],
        [e + 0.011, -0.012],
        [e + 0.011, 0.012],
        [e + 0.006, 0.04],
        [e - 0.004, 0.05],
      ],
      Tt(28, 12, 12),
      0,
      ln,
      !0,
    );
  });
}
function i4() {
  return ft('nd15|sknot', () =>
    He(
      [Jn($r(0.034, Tt(8, 6, 6), Tt(6, 5, 4)), [0, 0, 0.004], null, [1.1, 0.95, 0.7])].concat(
        he() < 2
          ? []
          : [
              Jn(
                Q1(0.036, 0.015, 3, Tt(9, 8, 6), 8),
                [-0.045, 0.012, -0.004],
                [0, 0, 0.35],
                [1.25, 0.72, 0.6],
              ),
              Jn(
                Q1(0.036, 0.015, 3, Tt(9, 8, 6), 8),
                [0.045, 0.012, -0.004],
                [0, 0, -0.35],
                [1.25, 0.72, 0.6],
              ),
            ],
      ),
    ),
  );
}
function u4() {
  return ft('nd15|bell', () => {
    const t = he() === 2,
      e = [
        [0, -0.088],
        [0.03, -0.09],
        [0.046, -0.094],
        [0.05, -0.086],
        [0.045, -0.07],
        [0.038, -0.05],
        [0.034, -0.03],
        [0.03, -0.014],
        [0.018, -0.004],
        [0, 0],
      ],
      n = [ls(t ? e : e.filter((o, s) => s % 2 === 0 || s === e.length - 1), Tt(10, 6, 6), 0, ln, !0)];
    return (
      t && n.push(Jn(Q1(0.039, 0.0045, 3, 10), [0, -0.062, 0], [ae / 2, 0, 0])),
      t && n.push(Jn(Q1(0.012, 0.004, 3, 8), [0, 0.01, 0])),
      He(n)
    );
  });
}
const mo = { rT: 0.275, rB: 0.43, h: 0.37 },
  l4 = (t, e) =>
    (mo.rT + (mo.rB - mo.rT) * (0.35 * e + 0.65 * e ** 1.6)) *
    (1 + 0.07 * e ** 1.2 * Math.sin(t * 8 + 0.3) + 0.022 * e * e * Math.sin(t * 15 + 1)),
  h4 = (t, e) => 0.025 * Math.max(0, -Math.cos(t)) * e;
function Wi(t, e, n) {
  const o = [],
    s = [],
    a = [],
    c = [],
    r = e + 1;
  for (const l of t) {
    if (!l) continue;
    const [f, h, d, p, M = 1] = l;
    for (let m = 0; m <= e; m++) {
      const b = (m / e) * ln,
        L = l4(b, f) + h;
      (o.push(Math.sin(b) * L, -f * mo.h - h4(b, f) + d, Math.cos(b) * L * ts),
        a.push((b * (mo.rT + mo.rB)) / 2, p),
        c.push(M));
    }
  }
  let i = 0;
  for (let l = 0; l < t.length - 1; l++)
    if (t[l]) {
      if (t[l + 1])
        for (let f = 0; f < e; f++) {
          const h = i * r + f,
            d = h + r;
          s.push(h, d, h + 1, h + 1, d, d + 1);
        }
      i++;
    }
  const u = new $0();
  return (
    u.setAttribute('position', new W(o, 3)),
    u.setAttribute('uv', new W(a, 2)),
    u.setIndex(s),
    u.computeVertexNormals(),
    Or(u),
    c.some((l) => l !== 1) && u.setAttribute('olK', new W(c, 1)),
    n && l1(u, (l, f, h) => n(l, f, h, Math.min(1, -f / mo.h))),
    u
  );
}
const d4 = (t, e, n, o = -0.026) => [
  ...(n ? [t, (t + e) / 2, e] : [t, e]).map((s) => [
    s,
    0.004 + 0.006 * Math.sin((ae * (s - t)) / (e - t)),
    0,
    (s - t) * 2,
    1,
  ]),
  null,
  [e, 0.004, 0, 0.3, 1],
  [e, o, 0.003, 0.36, 0.5],
  null,
  [e, o, 0.003, 0.36, 0.5],
  [e - 0.08, o, 0, 0.42, 0],
];
function f4(t) {
  const e = t.attributes.position,
    n = new Float32Array(e.count * 3);
  for (let o = 0; o < e.count; o++) {
    const s = e.getX(o),
      a = e.getZ(o) / ts,
      c = Math.hypot(s, a) || 1,
      r = Math.hypot(1, 0.12);
    n.set([s / c / r, -0.12 / r, (a / c / r) * ts], o * 3);
  }
  return (t.setAttribute('olN', new E0(n, 3)), t);
}
function qi(t) {
  return ft('nd15|skirt|' + t, () => {
    const e = he() === 2,
      n = Tt(40, 14, 18);
    if (t === 'body') {
      const o = Tt(5, 1, 2);
      return Wi(
        Array.from({ length: o + 1 }, (s, a) => {
          const c = (a / o) * 0.9;
          return [c, 0, 0, c * mo.h];
        }),
        n,
        (s, a, c, r) => {
          const i = Math.atan2(s, c / ts),
            u = (1 - 0.15 * r * (0.5 - 0.5 * Math.sin(i * 8 + 0.3))) * (1.04 - 0.1 * r);
          return [u, u, u];
        },
      );
    }
    return f4(Wi(d4(0.9, 1, e), n, null));
  });
}
function p4(t, e, n) {
  const o = Math.atan2(t, n),
    s = Math.pow(Math.max(0, -Math.cos(o)), 1.2),
    a = Gt(0, -0.17, e),
    c = 1 + 0.05 * a * Math.sin(o * 7 + 0.6);
  return [t * c, e - 0.075 * s * a, n * c - 0.025 * s * a];
}
const An = { r: 0.178, y: -0.17, rho: 0.016 };
function bc(t) {
  return ft('nd15|slv|' + t, () => {
    const e = he() === 2,
      n = Tt(20, 10, 12);
    let o;
    if (t === 'outer')
      o = e
        ? [
            [An.r, An.y + 0.002],
            [0.16, -0.135],
            [0.135, -0.09],
            [0.11, -0.045],
            [0.092, -0.008],
            [0.078, 0.02],
            [0.058, 0.04],
            [0, 0.05],
          ]
        : [
            [An.r, An.y + 0.002],
            [0.135, -0.09],
            [0.095, -0.015],
            [0.07, 0.03],
            [0, 0.05],
          ];
    else if (t === 'lining')
      o = [
        [0.07, -0.02],
        [0.1, -0.075],
        [0.13, -0.12],
        [An.r - 0.012, An.y],
      ];
    else {
      o = [];
      const c = e ? 6 : 4;
      for (let r = 0; r <= c; r++) {
        const i = -ae + (r / c) * ln;
        o.push([An.r + An.rho * Math.cos(i), An.y + An.rho * 1.1 * Math.sin(i)]);
      }
    }
    const s = ls(o, n, 0, ln, !0),
      a = s.attributes.position;
    for (let c = 0; c < a.count; c++) {
      const r = p4(a.getX(c), a.getY(c), a.getZ(c));
      a.setXYZ(c, r[0], r[1], r[2]);
    }
    return (
      s.computeVertexNormals(),
      Or(s),
      t === 'outer' &&
        l1(s, (c, r) => {
          const i = 1.03 - 0.1 * Gt(-0.02, -0.2, r);
          return [i, i, i];
        }),
      t === 'lining' &&
        l1(s, (c, r) => {
          const i = 0.7 + 0.3 * Gt(0, -0.16, r);
          return [i, i, i];
        }),
      s
    );
  });
}
const Ku = [-1, 0, 1].map((t) => {
  const e = H0(t * 0.24, -1, 0.18 - Math.abs(t) * 0.05).normalize(),
    n = H0(t * 0.035, -0.05, 0.05),
    o = 0.46 - Math.abs(t) * 0.06;
  return { d: e, a: n, len: o };
});
function M4() {
  return ft('nd15|needles', () => {
    const t = he() === 2,
      e = [];
    for (const { d: n, a: o, len: s } of Ku) {
      const a = [
          [0, -0.095],
          [0.011, -0.086],
          [0.0125, 0],
          [0.0105, s * 0.6],
          [0.005, s * 0.92],
          [0, s + 0.005],
        ],
        c = [ls(t ? a : a.filter((i, u) => u !== 1 && u !== 4), t ? 6 : 4, 0, ln, !0)];
      t && c.push(Jn(Q1(0.011, 0.0035, 3, 6), [0, -0.092, 0], [0, ae / 2, 0], [1, 1.7, 1]));
      const r = He(c);
      (r.applyQuaternion(new le().setFromUnitVectors(H0(0, 1, 0), n)), e.push(r.translate(o.x, o.y, o.z)));
    }
    return He(e);
  });
}
function m4() {
  return ft('nd15|glints', () =>
    He(
      Ku.map(({ d: t, a: e, len: n }) => {
        const o = e.clone().addScaledVector(t, n + 0.02),
          s = cr(0.018, 4, 1).clone().scale(1, 1.9, 1);
        return (s.applyQuaternion(new le().setFromUnitVectors(H0(0, 1, 0), t)), s.translate(o.x, o.y, o.z));
      }),
    ),
  );
}
function b4(t) {
  return ft('nd15|fingers|' + t, () => {
    const e = [],
      n = -t;
    for (let o = 0; o < 4; o++) {
      const s = (o - 1.5) * 0.033,
        a = o === 0 || o === 3 ? 0.0145 : 0.016,
        c = H0(s, -0.03, 0.05),
        r = H0(s * 1.05, -0.07, 0.045),
        i = H0(s * 1.05 + n * 0.012, -0.09, 0.012);
      e.push(
        Dr(
          [c, r, i],
          (u) => 2 * a * (1 - 0.15 * u),
          (u) => 2 * a * (1 - 0.15 * u),
          4,
          5,
          H0(s, -0.04, -0.05),
          0.1,
        ),
      );
    }
    return He(e);
  });
}
const ji = Zn({
    SRX: -2.6,
    SRZ: 0.75,
    ERX: -1,
    TY: -0.55,
    HY: 0.3,
    BX: 0.14,
    BY: -0.08,
    SLX: -0.45,
    SLZ: 0.55,
    ELX: -1.3,
    LRX: -0.45,
    LLX: 0.2,
    KR: 0.8,
    KL: 0.5,
  }),
  Ji = Zn({
    SRX: -1.35,
    SRZ: -0.25,
    ERX: -0.05,
    TY: 0.7,
    HY: -0.45,
    BX: 0.48,
    BF: 0.28,
    BY: -0.13,
    SLX: -0.1,
    SLZ: 0.75,
    ELX: -1.2,
    LRX: -0.85,
    LLX: 0.45,
    KR: 1,
    KL: 0.35,
  }),
  w4 = {
    atk: [ji, Ji],
    atk2: [Ii(ji), Ii(Ji)],
    cast: Zn({
      BX: 0.42,
      BY: -0.14,
      HX: -0.45,
      SRX: -1.1,
      SLX: -1.1,
      SRZ: 1.3,
      SLZ: 1.3,
      ERX: -0.1,
      ELX: -0.1,
      LRX: -0.62,
      LLX: -0.45,
      KR: 1,
      KL: 0.9,
      LRZ: 0.3,
      LLZ: 0.3,
    }),
    castUp: [
      Zn({
        SRX: -2.85,
        SLX: -2.85,
        SRZ: 0.45,
        SLZ: 0.45,
        ERX: -0.6,
        ELX: -0.6,
        HX: -0.5,
        TX: -0.12,
        BX: -0.12,
        BY: 0.14,
        LRX: -0.9,
        LLX: -0.3,
        KR: 1.5,
        KL: 1.1,
      }),
      Zn({
        SRX: -0.9,
        SLX: -0.9,
        SRZ: 0.25,
        SLZ: 0.25,
        ERX: -0.05,
        ELX: -0.05,
        HX: -0.25,
        TX: 0.1,
        BX: 0.6,
        BY: -0.17,
        BF: 0.18,
        LRX: -0.75,
        LLX: 0.1,
        KR: 1.2,
        KL: 0.75,
        LRZ: 0.25,
        LLZ: 0.25,
      }),
    ],
    spin: Zn({
      SRZ: 1.55,
      SLZ: 1.2,
      SRX: -0.35,
      SLX: 0.35,
      ERX: -0.1,
      ELX: -0.35,
      BX: 0.35,
      BY: -0.13,
      BZ: 0.2,
      HX: -0.3,
      TX: 0.05,
      KR: 0.8,
      KL: 0.8,
      LRX: -0.5,
      LLX: -0.35,
      LRZ: 0.25,
      LLZ: 0.25,
    }),
    dash: Zn({
      BX: 0.85,
      BY: -0.15,
      BF: 0.32,
      HX: -0.65,
      TX: 0.05,
      SRX: 0.95,
      SLX: 0.95,
      SRZ: 0.4,
      SLZ: 0.4,
      ERX: -0.2,
      ELX: -0.2,
      LRX: -0.95,
      KR: 1.05,
      LLX: 0.9,
      KL: 0.35,
    }),
    hit: Zn({
      BX: -0.15,
      BY: -0.08,
      HX: -0.3,
      TX: -0.14,
      SRZ: 0.75,
      SLZ: 0.75,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -1.1,
      ELX: -1.1,
      LRX: -0.2,
      LLX: 0.3,
      KR: 0.6,
      KL: 0.5,
    }),
  },
  g4 = Zn({
    BX: 0.28,
    BY: -0.075,
    HX: -0.26,
    TX: 0.08,
    TY: 0.18,
    HY: -0.14,
    SRX: -1.1,
    SRZ: 0.38,
    ERX: -0.85,
    SLX: -0.3,
    SLZ: 0.6,
    ELX: -1.45,
    LRX: -0.62,
    LLX: 0.18,
    KR: 0.95,
    KL: 0.55,
    LRZ: 0.1,
    LLZ: 0.14,
  });
function L4(t) {
  const e = T.LV,
    n = e === 2,
    s = Ef({
      scale: 1.85,
      tw: Hs,
      top: No,
      legs: { thigh: zf, shin: No, foot: T1, thick: 1 },
      arms: { upper: No, shoulder: No, forearm: No, hand: Ss, thick: 1, cuff: Ga },
      face: { none: !0, skin: Ss },
      headGeo: jf,
    }),
    { M: a, torso: c, head: r, rig: i } = s,
    u = a.t(T1),
    l = a.t(Ga),
    f = a.t(No),
    h = a.t(Ta);
  c.add(
    Zt(
      Zf(
        D0(
          ft('nd15|neck', () =>
            T.shapedRevolve(
              [
                [0.07, 0.38],
                [0.066, 0.44],
                [0.058, 0.5],
                [0.056, 0.56],
                [0, 0.6],
              ],
              Tt(12, 6, 6),
              (k, y, v) => [k, y, v * 0.9 - 0.006],
            ),
          ),
          a.t(Ss),
          { outline: !1 },
        ),
        s.neck,
        (k, y) => Gt(0.43, 0.53, y),
      ),
      0.35,
    ),
  );
  const d = [1.6, 1.8],
    p = 0.32;
  Va(c.children[0], 'brocade', d, p);
  for (const k of [s.shR, s.shL]) for (const y of k.children) y.isMesh && Va(y, 'brocade', d, p);
  for (const k of s.shoes || []) se(Zt(k, 0.4), 'brocade', [3, 2], 0.5, dc);
  ((s.eyes = Jf(r, a, { x: 0.155, y: -0.04, w: 0.072, h: 0.036, roll: 0.3, glow: _2(...Kf) })),
    r.add(Zt(D0(t4(), a.t(_f(Ss, 0.98)), { outline: !1 }), 0.35)),
    r.add(Zt(D0(Qf(), a.t(Ga), { outline: !1 }), 0.6)),
    r.add(
      D0(
        Di(
          'brows',
          [-1, 1].map((k) => ({
            p: [
              [k * 0.06, 0.04],
              [k * 0.12, 0.068],
              [k * 0.2, 0.083],
              [k * 0.285, 0.068],
            ],
            w: [0.019, 0.01],
          })),
        ),
        jo(T1),
        { outline: !1 },
      ),
    ),
    r.add(
      D0(
        ft('nd15|browMark', () =>
          He(
            [0, 1, 2].map((k) =>
              a2(
                cr(1, 5, 1),
                (k - 1) * 0.024,
                0.125 + (k === 1 ? 0.01 : 0),
                0.004,
                (k - 1) * -0.5,
                [0.012, 0.03, 0.006],
              ),
            ),
          ),
        ),
        jo(Ga),
        { outline: !1 },
      ),
    ),
    r.add(
      D0(
        Di(
          'clouds',
          [-1, 1].flatMap((k) => [
            {
              p: [
                [k * 0.1, -0.125],
                [k * 0.155, -0.148],
                [k * 0.21, -0.14],
                [k * 0.232, -0.112],
                [k * 0.214, -0.092],
                [k * 0.19, -0.1],
                [k * 0.196, -0.117],
              ],
              w: [0.017, 0.012],
            },
            {
              p: [
                [k * 0.225, -0.134],
                [k * 0.285, -0.118],
                [k * 0.335, -0.075],
                [k * 0.365, -0.02],
              ],
              w: [0.015, 0.006],
            },
          ]),
        ),
        jo(T1),
        { outline: !1 },
      ),
    ),
    r.add(se(Zt(D0(n4(), f, { outline: yn }), 0.5), 'wood', [1, 6], 0.25)),
    r.add(se(Zt(D0(o4(), a.t(fc), { outline: zo }), 0.5), 'hair', [4, 1.5], 0.45)),
    r.add(se(Zt(D0(s4(), a.t(fc), { outline: zo }), 0.4), 'hair', [3, 3], 0.55)),
    r.add(Zt(D0(a4(), a.t(Ni), { outline: yn }), 1)),
    r.add(
      D0(n ? $r(0.016, 8, 6) : cr(0.016, 6, 2), Pi(), {
        outline: !1,
        pos: [_1[0] + 0.01, _1[1] - 0.003, _1[2] - 0.006],
      }),
    ),
    r.add(
      se(
        Zt(
          D0(Ui('root', 0.14, 0.075, 0.06), l, { outline: yn, pos: [0, 0.3, -0.36], rot: [0.9, 0, 0] }),
          0.5,
        ),
        'twill',
        [4, 1],
        0.5,
      ),
    ));
  const M = n ? 4 : 3,
    m = n ? [0.24, 0.24, 0.22, 0.26] : [0.32, 0.3, 0.34],
    b = n ? [0.25, 0.23, 0.2, 0.17, 0.08] : [0.25, 0.21, 0.16, 0.08],
    L = pc(r, [0, 0.3, -0.36], M, m, (k, y) => {
      (k.add(
        se(
          Zt(
            Ea(D0(r4(y, M, m[y], b[y], b[y + 1], y === M - 1), a.t(fc), { outline: zo }), y ? 0.75 : 1),
            0.5,
          ),
          'hair',
          [3, 1.2],
          0.45,
        ),
      ),
        y === 1 &&
          n &&
          k.add(
            se(
              Zt(D0(Ui('mid', b[1] * 0.58, 0.06, 0.05), l, { outline: yn, pos: [0, 0.01, 0] }), 0.5),
              'twill',
              [4, 1],
              0.5,
            ),
          ));
    });
  c.add(
    se(
      D0(Tf(0.14, 0.028, 6, Tt(18, 10, 12), 8), h, {
        pos: [0, 0.452, 0],
        rot: [ae / 2 + 0.25, 0, 0],
        scale: [1, 0.92, 1],
      }),
      'border',
      [6, 1],
      0.7,
      Ba,
    ),
  );
  const g = [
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
    w = (k, y) => k.map(([v, N], D) => [v, Math.min(0.468, N + y * (D ? 1 : 0))]);
  c.add(
    se(
      D0(Yf('nd15Inner', Hs, [w([...g.slice(0, 2), [0, 0.355]], 0.036), w(x, 0.036)], 0.05, 0.008), a.t(Nf), {
        outline: !1,
      }),
      'silk',
      [1.2, 0.15],
      0.35,
    ),
  );
  const R = vf('nd15Collar', Hs, [g, x], 0.07, 0.016);
  let $ = 0;
  {
    const k = R.attributes.uv;
    for (let y = 0; y < k.count; y++) $ = Math.max($, k.getX(y));
  }
  c.add(se(Zt(D0(R, h, { outline: !1 }), 0.4), 'border', [$ / 0.06, 1], 0.75, Ba));
  const Y = new j();
  ((Y.position.y = 0.05),
    i.add(Y),
    (s.skirt = Y),
    Y.add(Va(D0(qi('body'), a.t(Ta, { side: xe }), { outline: zo }), 'brocade', [2.2, 2.4], 0.28)),
    Y.add(se(Zt(D0(qi('hem'), a.t(dc), { outline: zo }), 0.4), 'border', [24, 2], 0.7, Ba)),
    c.add(
      se(Zt(D0(c4(), l, { pos: [0, 0.1, 0], scale: [1, 1, ts], outline: zo }), 0.45), 'twill', [10, 9], 0.45),
    ));
  const z = 0.42,
    _ = Yu(0.1, Hs) + 0.02,
    X = [Math.sin(z) * _, 0.1, Math.cos(z) * _ * ts];
  c.add(
    se(Ea(Zt(D0(i4(), l, { outline: yn, pos: X, rot: [0, z * 0.8, 0] }), 0.45), 0.7), 'twill', [2, 2], 0.45),
  );
  const G = [];
  for (const [k, y, v, N] of [
    [-0.022, 0.05, 0.15, 0],
    [0.024, 0.045, 0.12, 1],
  ]) {
    const D = o2(new j());
    (D.position.set(X[0] + k * Math.cos(z), X[1] - 0.02, X[2] + 0.006 - k * Math.sin(z)),
      (D.rotation.y = z),
      c.add(D),
      D.add(
        se(
          Ea(
            Zt(D0(Oi('sash' + N, y, y * 1.15, v, 0.012, 0.4, 0, 0.025, null, 2), l, { outline: yn }), 0.45),
            0.7,
          ),
          'twill',
          [2, 4],
          0.45,
        ),
      ),
      G.push(D));
  }
  const O = o2(new j());
  (O.position.set(X[0] + 0.005, X[1] - 0.025, X[2] + 0.03),
    c.add(O),
    O.add(
      Zt(
        D0(
          ft('nd15|cord', () => n2([0, 0, 0], [0, -0.1, 0], 0.007, 5)),
          l,
          { outline: !1 },
        ),
        0.4,
      ),
    ));
  const x0 = new j();
  ((x0.position.y = -0.105),
    x0.scale.setScalar(1.15),
    O.add(x0),
    x0.add(se(Zt(D0(u4(), a.t(If), { outline: yn }), 1), 'engrave', [2, 2], 0.45)),
    x0.add(D0(n ? $r(0.014, 8, 6) : cr(0.014, 6, 2), Df(), { outline: !1, pos: [0, -0.1, 0] })));
  const Z0 = [],
    P = _u(dc, Ta);
  for (const k of [s.elR, s.elL])
    (k.add(Va(D0(bc('outer'), f, { outline: zo }), 'brocade', d, p)),
      k.add(se(D0(bc('lining'), a.t(Pf), { outline: !1 }), 'silk', [4, 3], 0.4)),
      k.add(se(Zt(D0(bc('hem'), h, { outline: n ? yn : !1 }), 0.4), 'border', [14, 1], 0.75, Ba)),
      Z0.push(
        pc(k, [0, -0.16, -0.15], n ? 3 : 2, [0.22, 0.22], (y, v) => {
          const N = n ? 3 : 2,
            D = v === N - 1,
            r0 = 0.15 - v * 0.012,
            S0 = D ? 0.1 : 0.15 - (v + 1) * 0.012,
            A = n ? 0.24 : 0.3;
          y.add(
            se(
              Ea(
                Zt(
                  D0(
                    Oi(
                      `slt${N}_${v}`,
                      r0,
                      S0,
                      A,
                      0.016,
                      0.5,
                      0,
                      D ? 0.05 : 0,
                      D ? [0.3, P] : null,
                      3,
                      N === 1 ? '' : v === 0 ? 'bottom' : D ? 'top' : 'both',
                    ),
                    a.t(Ta, { side: xe }),
                    { outline: yn },
                  ),
                  0.45,
                ),
                0.8,
              ),
              'silk',
              [2, 4],
              0.45,
            ),
          );
        }),
      ));
  const s0 = [],
    V = [];
  for (const [k, y] of [
    [s.handR, -1],
    [s.handL, 1],
  ]) {
    (n && k.add(Zt(D0(b4(y), a.t(Ss), { outline: !1 }), 0.35)),
      k.add(Zt(D0(M4(), a.t(Ni), { outline: yn }), 1)),
      k.add(D0(m4(), Pi(), { outline: !1, cast: !1 })));
    const v = new ot();
    (v.position.set(0, -0.05 - 0.5 * (1 / Math.hypot(1, 0.18)), 0.05 + (0.5 * 0.18) / Math.hypot(1, 0.18)),
      k.add(v),
      V.push(v),
      s0.push(
        pc(k, [0, -0.02, -0.02], n ? 4 : 2, [0.15, 0.15, 0.15], (N) => {
          N.add(
            Zt(
              D0(
                ft('nd15|thread' + e, () => n2([0, 0, 0], [0, n ? -0.16 : -0.2, 0], 0.008, 4)),
                a.t(Hf),
                { outline: !1 },
              ),
              0.6,
            ),
          );
        }),
      ));
  }
  ((s.anchors.weaponTip = V[0]), (s.anchors.needleR = V[0]), (s.anchors.needleL = V[1]));
  for (const k of [s.kneeR, s.kneeL])
    k.add(
      D0(
        ft('nd15|toe', () => Gf([0, -0.155, 0.12], [0, 0.32, 1], 0.09, 0.034, 7)),
        u,
        { outline: !1 },
      ),
    );
  return (
    s.sec.push((k) => {
      const y = k.time + k.seed,
        v = Ff(k),
        N = k.act === 'spin' ? Of(k, 'spin', 0.1, 0.9) : 0,
        D = s.spinG;
      Mc(
        L,
        D,
        0.85,
        0.3 + v * 0.85 + Math.sin(y * 9) * 0.08 * v + N * 0.15,
        Math.sin(y * 1.1) * 0.1 + N * 0.3,
        0.1,
        k,
        0,
        1 + v,
      );
      for (let r0 = 0; r0 < 2; r0++)
        (Mc(
          Z0[r0],
          D,
          0.85,
          0.2 + v * 1 + Math.sin(y * 10 + r0) * 0.12 * v,
          (r0 ? 0.12 : -0.12) + N * (r0 ? 0.6 : -0.6),
          0.12,
          k,
          r0 * 1.3,
          1 + v,
        ),
          Mc(
            s0[r0],
            D,
            0.9,
            0.15 + v * 1 + Math.sin(y * 8 + r0 * 2) * 0.1,
            (r0 ? 0.1 : -0.1) + N * (r0 ? 0.5 : -0.5),
            0.15,
            k,
            r0,
            1 + v,
          ),
          s2(G[r0], D, 0.8, 0.05 + v * 0.5 + Math.sin(y * 2.1 + r0) * 0.06, Math.sin(y * 1.6 + r0) * 0.06));
      s2(O, D, 0.9, 0.05 + v * 0.6 + Math.sin(y * 2.6) * 0.1, Math.sin(y * 1.9) * 0.14);
    }),
    Vf(s, {
      styleObj: w4,
      radius: 0.85,
      holdR: !0,
      holdL: !0,
      runHz: 1.9,
      stride: 1,
      lean: 1.6,
      bob: 1.1,
      kMul: 1.45,
      deadLift: 0.3,
      rest: g4,
      opts: t,
      key: 'v15_needle',
      runPose: Zn({ SRX: 0.95, SLX: 0.95, SRZ: 0.32, SLZ: 0.32, ERX: -0.25, ELX: -0.25, BX: 0.5, HX: -0.38 }),
      postAct(k, y, v) {
        if (k.act === 'cast') {
          const N = 1 - ia(0.22, 0.4, v);
          ((y[Je.SRZ] += (-0.45 - y[Je.SRZ]) * N),
            (y[Je.SLZ] += (-0.45 - y[Je.SLZ]) * N),
            (y[Je.SRX] += (-1.6 - y[Je.SRX]) * N),
            (y[Je.SLX] += (-1.6 - y[Je.SLX]) * N),
            (y[Je.ERX] += (-0.9 - y[Je.ERX]) * N),
            (y[Je.ELX] += (-0.9 - y[Je.ELX]) * N));
        }
      },
    })
  );
}
function R4(t = {}) {
  return (T.begin(t), T.LV === 0 ? au('needle', t) : L4(t));
}
const {
    buildBiped: x4,
    finish: S4,
    geo: X4,
    merged: Po,
    xf: ve,
    part: f0,
    sph: sn,
    cyl: Cm,
    coneAt: ir,
    rodBetween: k4,
    torusRaw: r2,
    sg: Um,
    revolve: hn,
    shapedRevolve: Zo,
    shapedSphere: Fr,
    K: zs,
    basic: Xs,
    basicHDR: Ar,
    J: Tn,
    outlineThin: Is,
    outlineMed: ro,
    torsoR: $4,
    hangDown: Nu,
    crossCollar: y4,
    gl: B0,
    ss: ct,
    pt: ze,
    ptRaw: ye,
    olk: Qi,
    tintRatio: c2,
    seamNormals: Pu,
    cloakSwing: A4,
    insideOut: E4,
    TORSO_SZ: zn,
    HIT: V4,
    BL_W: G4,
    BL_S: T4,
    BL2_W: B4,
    BL2_S: Z4,
    BL_UP: v4,
    BL_SLAM: Y4,
  } = T,
  yt = Math.PI,
  we = yt * 2,
  oo = 0.96,
  ks = 2367548,
  t5 = 1183260,
  wc = 13120811,
  e5 = 14463567,
  n5 = 15657180,
  _4 = 13485236,
  H4 = 11844811,
  Dn = 14936304,
  z4 = 8028822,
  I4 = 7097506,
  K4 = 4600174,
  gc = 14211040,
  N4 = 2894421,
  P4 = 16447214,
  i2 = 12831189,
  Ks = 11740718,
  D4 = 8132640,
  Du = 2893126,
  O4 = 7299224,
  o5 = 2761268,
  Lc = 3491226,
  s5 = 2502766,
  a5 = [2.3, 1.55, 0.35],
  F4 = () => Ar(1.45, 1.55, 1.8),
  r5 = () => Ar(1.3, 0.05, 0.05),
  Er = (t, e, n) => {
    const o = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return o * o * (3 - 2 * o);
  },
  C4 = (t, e, n = 0.12, o = 0.85) =>
    t.act === e ? Er(0, n, t.actT / t.actDur) * (1 - Er(o, 1, t.actT / t.actDur)) : 0;
function U4(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, Er(0, 0.15, n) * (1 - Er(0.8, 1, n)));
  }
  return e;
}
function W4(t, e, n, o, s) {
  const a = [];
  let c = t;
  for (let r = 0; r < n; r++) {
    const i = Tn(new j());
    (r === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -o[r - 1]),
      c.add(i),
      s(i, r),
      a.push(i),
      (c = i));
  }
  return a;
}
function q4(t, e, n, o, s, a, c, r = 0, i = 1) {
  const u = c.time + c.seed;
  Nu(t[0], e, n, o, s);
  for (let l = 1; l < t.length; l++)
    t[l].rotation.set(
      a * l * 0.5 + Math.sin(u * 2.3 - l * 0.9 + r) * 0.12 * i,
      0,
      Math.sin(u * 1.7 - l * 0.8 + r) * 0.1 * i,
    );
}
const C = (t, e) => (T.LV === 2 ? t : e),
  g1 = () => (T.LV === 2 ? Is : !1),
  w0 = (t, e) => X4('gn15|' + t, e),
  xn = (t, e) => Math.exp(-((t / e) ** 2)),
  gn = (t, e, n, o) => Math.exp(-((t / n) ** 2) - (e / o) ** 2),
  n0 = (t, e, n) => new E(t, e, n),
  Ve = (t, e, n) => Array.from({ length: n + 1 }, (o, s) => t + ((e - t) * s) / n),
  Sn = new E(),
  Fn = new E(),
  ns = new E(),
  bo = new E();
function Pt(t) {
  let e = 0,
    n = 0,
    o = !1,
    s = !1;
  for (const d of t)
    ((e += d.attributes.position.count),
      (n += d.index ? d.index.count : d.attributes.position.count),
      (o = o || !!d.attributes.uv),
      (s = s || !!d.attributes.vcol));
  const a = new Float32Array(e * 3),
    c = new Float32Array(e * 3),
    r = o ? new Float32Array(e * 2) : null,
    i = s ? new Float32Array(e * 3).fill(1) : null,
    u = e > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let l = 0,
    f = 0;
  for (const d of t) {
    const p = d.attributes.position,
      M = d.attributes.normal,
      m = d.attributes.uv,
      b = d.attributes.vcol,
      L = p.count;
    for (let g = 0; g < L; g++) {
      const x = l + g;
      ((a[x * 3] = p.getX(g)),
        (a[x * 3 + 1] = p.getY(g)),
        (a[x * 3 + 2] = p.getZ(g)),
        M
          ? ((c[x * 3] = M.getX(g)), (c[x * 3 + 1] = M.getY(g)), (c[x * 3 + 2] = M.getZ(g)))
          : (c[x * 3 + 1] = 1),
        r && m && ((r[x * 2] = m.getX(g)), (r[x * 2 + 1] = m.getY(g))),
        i && b && ((i[x * 3] = b.getX(g)), (i[x * 3 + 1] = b.getY(g)), (i[x * 3 + 2] = b.getZ(g))));
    }
    if (d.index) {
      const g = d.index.array;
      for (let x = 0; x < g.length; x++) u[f + x] = g[x] + l;
      f += g.length;
    } else {
      for (let g = 0; g < L; g++) u[f + g] = l + g;
      f += L;
    }
    l += L;
  }
  const h = new $0();
  return (
    h.setAttribute('position', new E0(a, 3)),
    h.setAttribute('normal', new E0(c, 3)),
    r && h.setAttribute('uv', new E0(r, 2)),
    i && h.setAttribute('vcol', new E0(i, 3)),
    h.setIndex(new E0(u, 1)),
    h
  );
}
function cn(t) {
  t.computeBoundingBox();
  const e = t.attributes.position,
    n = t.boundingBox,
    o = n.max.y - n.min.y || 1,
    s = new Float32Array(e.count * 2);
  for (let a = 0; a < e.count; a++)
    ((s[a * 2] = (Math.atan2(e.getX(a), e.getZ(a)) / we + 1) % 1),
      (s[a * 2 + 1] = (e.getY(a) - n.min.y) / o));
  return (t.setAttribute('uv', new E0(s, 2)), t);
}
function j4(t, e) {
  const n = t.attributes.position,
    o = t.index.array;
  for (let s = 0; s < o.length; s += 3)
    if (
      (Sn.fromBufferAttribute(n, o[s]),
      Fn.fromBufferAttribute(n, o[s + 1]).sub(Sn),
      ns.fromBufferAttribute(n, o[s + 2]).sub(Sn),
      bo.crossVectors(Fn, ns),
      bo.dot(Sn.sub(e)) < 0)
    ) {
      const a = o[s + 1];
      ((o[s + 1] = o[s + 2]), (o[s + 2] = a));
    }
  return t;
}
function z2(t, e, n, o = {}) {
  const s = [],
    a = [],
    c = [],
    r = [],
    i = n0(0, 0, 0),
    u = e.length;
  for (const h of n)
    for (const d of e)
      (t(d, h, i),
        s.push(i.x, i.y, i.z),
        a.push(d * (o.su ?? 1), h * (o.sv ?? 1)),
        o.col && c.push(...o.col(d, h, i)));
  let l = !!o.flip;
  if (o.inside) {
    const h = u >> 1,
      d = n.length >> 1,
      p = n0(0, 0, 0),
      M = n0(0, 0, 0),
      m = n0(0, 0, 0);
    (t(e[h], n[d], p),
      t(e[Math.min(u - 1, h + 1)], n[d], M),
      t(e[h], n[Math.min(n.length - 1, d + 1)], m),
      (l = n0(0, 0, 0).crossVectors(m.sub(p), M.sub(p)).dot(p.clone().sub(o.inside)) < 0));
  }
  for (let h = 0; h < n.length - 1; h++)
    for (let d = 0; d < u - 1; d++) {
      const p = h * u + d,
        M = p + u;
      l ? r.push(p, p + 1, M, p + 1, M + 1, M) : r.push(p, M, p + 1, p + 1, M, M + 1);
    }
  const f = new $0();
  return (
    f.setAttribute('position', new W(s, 3)),
    f.setAttribute('uv', new W(a, 2)),
    o.col && f.setAttribute('vcol', new W(c, 3)),
    f.setIndex(r),
    f.computeVertexNormals(),
    f
  );
}
function Cr(t, e, n, o, s = {}) {
  const a = s.inside,
    c = e.length,
    r = n.length,
    i = [],
    u = [],
    l = [],
    f = [],
    h = n0(0, 0, 0),
    d = n0(0, 0, 0),
    p = n0(0, 0, 0),
    M = n0(0, 0, 0),
    m = 0.001;
  for (let w = 0; w < 2; w++)
    for (const R of n)
      for (const $ of e)
        (t($, R, h),
          w &&
            (t(Math.min(1, $ + m), R, d),
            t(Math.max(0, $ - m), R, p),
            d.sub(p),
            t($, Math.min(1, R + m), p),
            t($, Math.max(0, R - m), M),
            p.sub(M),
            M.crossVectors(d, p).normalize(),
            M.dot(Sn.copy(h).sub(a)) > 0 && M.negate(),
            h.addScaledVector(M, o)),
          i.push(h.x, h.y, h.z),
          u.push($ * (s.su ?? 1), R * (s.sv ?? 1)),
          s.col && l.push(...s.col($, R, w)));
  const b = (w, R) => R * c + w,
    L = (w, R) => c * r + R * c + w,
    g = (w, R, $, Y) => f.push(w, R, $, R, Y, $);
  for (let w = 0; w < r - 1; w++)
    for (let R = 0; R < c - 1; R++)
      (g(b(R, w), b(R + 1, w), b(R, w + 1), b(R + 1, w + 1)),
        g(L(R, w), L(R, w + 1), L(R + 1, w), L(R + 1, w + 1)));
  for (let w = 0; w < r - 1; w++)
    (g(b(0, w), b(0, w + 1), L(0, w), L(0, w + 1)),
      g(b(c - 1, w), L(c - 1, w), b(c - 1, w + 1), L(c - 1, w + 1)));
  for (let w = 0; w < c - 1; w++)
    (g(b(w, r - 1), b(w + 1, r - 1), L(w, r - 1), L(w + 1, r - 1)),
      s.top && g(b(w, 0), L(w, 0), b(w + 1, 0), L(w + 1, 0)));
  const x = new $0();
  return (
    x.setAttribute('position', new W(i, 3)),
    x.setAttribute('uv', new W(u, 2)),
    s.col && x.setAttribute('vcol', new W(l, 3)),
    x.setIndex(f),
    j4(x, a),
    x.computeVertexNormals(),
    x
  );
}
function Qn(t, e, n, o, s, a = {}) {
  const r = new Xe(t, !1, 'centripetal').getSpacedPoints(o),
    i = [],
    u = [],
    l = [],
    f = [],
    h = n0(0, 0, 0),
    d = n0(0, 0, 0),
    p = n0(0, 0, 0),
    M = a.centre || n0(0, 0, 0),
    m = s + 1;
  for (let g = 0; g <= o; g++) {
    const x = g / o;
    (h.subVectors(r[Math.min(o, g + 1)], r[Math.max(0, g - 1)]).normalize(),
      a.up ? d.copy(a.up) : d.subVectors(r[g], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(0, 1, 0).addScaledVector(h, -h.y),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const w = e(x),
      R = n(x);
    for (let $ = 0; $ <= s; $++) {
      const Y = ($ / s) * we,
        z = Math.cos(Y) * w,
        _ = Math.sin(Y) * R + (a.off ? a.off(x) : 0);
      if (
        (i.push(r[g].x + p.x * z + d.x * _, r[g].y + p.y * z + d.y * _, r[g].z + p.z * z + d.z * _),
        u.push($ / s, x),
        a.col && l.push(...a.col(x, Y)),
        g < o && $ < s)
      ) {
        const X = g * m + $,
          G = X + m;
        f.push(X, G, X + 1, X + 1, G, G + 1);
      }
    }
  }
  const b = (g, x, w, R) => {
    x < 0 ? h.subVectors(r[1], r[0]).normalize() : h.subVectors(r[o], r[o - 1]).normalize();
    const $ = i.length / 3;
    (i.push(r[g].x + h.x * x * w, r[g].y + h.y * x * w, r[g].z + h.z * x * w),
      u.push(0.5, R),
      a.col && l.push(...a.col(R, 0)));
    for (let Y = 0; Y < s; Y++) {
      const z = g * m + Y;
      x < 0 ? f.push($, z, z + 1) : f.push($, z + 1, z);
    }
  };
  (b(0, -1, a.root ?? 0.002, 0), b(o, 1, a.tip ?? 0, 1));
  const L = new $0();
  return (
    L.setAttribute('position', new W(i, 3)),
    L.setAttribute('uv', new W(u, 2)),
    a.col && L.setAttribute('vcol', new W(l, 3)),
    L.setIndex(f),
    L.computeVertexNormals(),
    Pu(L)
  );
}
function co(t, e, n, o, s) {
  const c = new Xe(
      e.map(([L, g]) => n0(L, g, 0)),
      !1,
      'centripetal',
    ).getSpacedPoints(s),
    r = [],
    i = [],
    u = [],
    l = n0(0, 0, 0),
    f = n0(0, 0, 0),
    h = n0(0, 0, 0),
    d = n0(0, 0, 0),
    p = n0(0, 0, 0);
  for (let L = 0; L <= s; L++) {
    const g = c[L],
      x = c[Math.max(0, L - 1)],
      w = c[Math.min(s, L + 1)];
    if (
      (Ur(t, g.x, g.y, h),
      t(g.x, g.y, l),
      l.addScaledVector(h, o),
      t(w.x, w.y, f),
      t(x.x, x.y, d),
      d.subVectors(f, d).normalize(),
      p
        .crossVectors(h, d)
        .normalize()
        .multiplyScalar(n(L / s) / 2),
      r.push(l.x - p.x, l.y - p.y, l.z - p.z, l.x + p.x, l.y + p.y, l.z + p.z),
      i.push(h.x, h.y, h.z, h.x, h.y, h.z),
      L)
    ) {
      const R = L * 2;
      u.push(R - 2, R - 1, R, R - 1, R + 1, R);
    }
  }
  const M = new $0();
  (M.setAttribute('position', new W(r, 3)), M.setAttribute('normal', new W(i, 3)), M.setIndex(u));
  const m = M.attributes.position,
    b = M.index.array;
  for (let L = 0; L < b.length; L += 3) {
    (Sn.fromBufferAttribute(m, b[L]),
      Fn.fromBufferAttribute(m, b[L + 1]).sub(Sn),
      ns.fromBufferAttribute(m, b[L + 2]).sub(Sn),
      bo.crossVectors(Fn, ns));
    const g = M.attributes.normal;
    if (bo.x * g.getX(b[L]) + bo.y * g.getY(b[L]) + bo.z * g.getZ(b[L]) < 0) {
      const x = b[L + 1];
      ((b[L + 1] = b[L + 2]), (b[L + 2] = x));
    }
  }
  return M;
}
function Ur(t, e, n, o) {
  return (
    t(e + 0.002, n, Sn),
    t(e - 0.002, n, Fn),
    Sn.sub(Fn),
    t(e, n + 0.002, Fn),
    t(e, n - 0.002, ns),
    Fn.sub(ns),
    o.crossVectors(Sn, Fn).normalize()
  );
}
const Rc = new le(),
  J4 = new le(),
  xc = n0(0, 0, 0),
  Sc = n0(0, 0, 0),
  Q4 = n0(1, 1, 1),
  c5 = n0(0, 0, 1);
function L1(t, e, n, o = 0, s = 0, a = Q4) {
  return (
    Ur(t, e, n, Sc),
    t(e, n, xc),
    xc.addScaledVector(Sc, o),
    Rc.setFromUnitVectors(c5, Sc),
    s && Rc.multiply(J4.setFromAxisAngle(c5, s)),
    new i1().compose(xc, Rc, a)
  );
}
const Vr = 0.42,
  ua = 0.42 * 0.92,
  Gr = 0.42 * oo;
function tp(t) {
  const e = t.y / ua,
    n = t.z / Gr,
    o = ct(-0.18, -1, e),
    s = ct(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.1 + 0.08 * s) * o), n > 0)) {
    const a = ct(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.19);
    ((t.z += 0.02 * a), (t.y -= 0.012 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * o * ct(0.2, -0.7, n)), t);
}
function ep(t, e) {
  const n = Math.abs(t),
    o = 0.04 + 0.1 * Math.max(0, n - 0.04);
  let s = 0.02 * xn(e - o, 0.03) * ct(0.34, 0.22, n);
  return (
    (s -= 0.014 * gn(n - 0.155, e + 0.035, 0.07, 0.04)),
    (s += 0.018 * gn(n - 0.24, e + 0.12, 0.08, 0.05)),
    (s += 0.016 * xn(t, 0.026) * ct(0.03, -0.03, e) * ct(-0.16, -0.1, e)),
    (s += 0.03 * gn(t, e + 0.13, 0.03, 0.026)),
    (s -= 0.006 * gn(t, e + 0.205, 0.08, 0.012)),
    (s += 0.014 * gn(t, e + 0.295, 0.075, 0.035)),
    s
  );
}
const Tr = n0(0, 0, 0);
function Ou(t, e, n, o) {
  (o.set(t * Vr, e * ua, n * Gr), tp(o));
  const s = ct(0.2, 0.65, n);
  if (s > 0) {
    const a = ep(o.x, o.y) * s;
    (Tr.set(t / Vr, e / ua, n / Gr).normalize(), o.addScaledVector(Tr, a));
  }
  return o;
}
function R1(t, e, n) {
  const o = Math.max(-0.999, Math.min(0.999, t / Vr)),
    s = Math.max(-0.999, Math.min(0.999, e / ua));
  return Ou(o, s, Math.sqrt(Math.max(4e-4, 1 - o * o - s * s)), n);
}
function np() {
  return w0('skull', () => Fr(C(24, 14), C(18, 10), (e, n, o) => Ou(e, n, o, n0(0, 0, 0)).toArray()));
}
const Xc = 0.455,
  kc = 0.43,
  $c = 0.47;
function op(t, e) {
  const n = Math.abs(t),
    o = 0.05 + 0.13 * Math.max(0, n - 0.03);
  let s = 0.045 * xn(e - o, 0.032) * ct(0.37, 0.25, n);
  ((s += 0.022 * gn(t, e - 0.075, 0.03, 0.05)),
    (s -=
      0.028 *
      gn(
        (n - 0.155) * Math.cos(0.4) + (e + 0.035) * Math.sin(0.4),
        (e + 0.035) * Math.cos(0.4) - (n - 0.155) * Math.sin(0.4),
        0.075,
        0.035,
      )),
    (s += 0.03 * gn(n - 0.235, e + 0.135, 0.085, 0.06)),
    (s += 0.02 * xn(t, 0.035) * ct(0.03, -0.03, e) * ct(-0.17, -0.1, e)),
    (s += 0.055 * gn(t, e + 0.13, 0.05, 0.035)),
    (s += 0.032 * gn(n - 0.058, e + 0.152, 0.03, 0.024)));
  const a = Math.hypot(t / 0.155, (e + 0.24) / 0.056);
  return (
    (s += 0.026 * xn(a - 1.05, 0.3) - 0.045 * ct(0.95, 0.5, a)),
    (s += 0.035 * gn(t, e + 0.345, 0.07, 0.045)),
    s
  );
}
const i5 = (t, e) =>
  Array.from({ length: e + 1 }, (n, o) => {
    const s = (o / e) * we,
      a = Math.sin(s);
    return [
      Math.cos(s) * 0.15 * t,
      -0.24 + a * t * (a > 0 ? 0.046 : 0.054) - 0.01 * Math.cos(s) ** 2 * (a > 0 ? 1 : 0),
    ];
  });
function sp(t, e, n, o) {
  const s = [],
    a = [],
    c = n0(0, 0, 0),
    r = n0(0, 0, 0);
  for (const [u, l] of [e, ...n])
    (Ur(t, u, l, r), t(u, l, c), c.addScaledVector(r, o), s.push(c.x, c.y, c.z));
  for (let u = 1; u < n.length; u++) a.push(0, u, u + 1);
  const i = new $0();
  if (
    (i.setAttribute('position', new W(s, 3)),
    i.setIndex(a),
    i.computeVertexNormals(),
    i.attributes.normal.getZ(0) < 0)
  ) {
    const u = i.index.array;
    for (let l = 0; l < u.length; l += 3) {
      const f = u[l + 1];
      ((u[l + 1] = u[l + 2]), (u[l + 2] = f));
    }
    i.computeVertexNormals();
  }
  return i;
}
function Mn(t, e, n) {
  const o = t / Xc,
    s = e / kc,
    a = Math.max(0.01, 1 - o * o - s * s);
  return (
    n.set(t, e, $c * Math.sqrt(a)),
    Tr.set(t / (Xc * Xc), e / (kc * kc), n.z / ($c * $c)).normalize(),
    n.addScaledVector(Tr, op(t, e))
  );
}
const ap = (t) => 0.135 + 0.225 * ct(-0.42, -0.1, t),
  rp = -0.43,
  u5 = 0.16;
function cp() {
  return w0('mask', () => {
    const t = C(14, 8),
      e = C(14, 8),
      n = [-0.04, ...Ve(0, 1, t), 1.04],
      o = [...Ve(0, 1, e), 1.05],
      a = z2(
        (i, u, l) => {
          const f = Math.min(1, Math.max(0, i)),
            h = Math.min(1, u),
            d = u5 + (rp - u5) * h,
            p = (f * 2 - 1) * ap(d);
          return (
            Mn(p, d, l),
            (i < 0 || i > 1 || u > 1) &&
              (Ur(Mn, p, d, bo), l.addScaledVector(bo, -0.035), l.multiplyScalar(0.985)),
            l
          );
        },
        n,
        o,
        { inside: n0(0, 0, 0) },
      ),
      c = a.attributes.position,
      r = new Float32Array(c.count);
    for (let i = 0, u = 0; i < o.length; i++)
      for (let l = 0; l < n.length; l++, u++) {
        const f = l <= 1 || l >= n.length - 2 || i >= o.length - 2 ? 1 : 0,
          h = c.getX(u),
          d = c.getY(u),
          p = Math.max(
            ct(1.6, 1.1, Math.hypot(h / 0.15, (d + 0.24) / 0.05)),
            ct(1.7, 1.1, Math.hypot((Math.abs(h) - 0.155) / 0.08, (d + 0.035) / 0.045)),
          );
        r[u] = f ? 1 : 0.3 * (1 - p);
      }
    return (a.setAttribute('olK', new E0(r, 1)), a);
  });
}
const ip = {
    atk: [zs({ WR: -0.3 }, G4), T4],
    atk2: [B4, Z4],
    cast: zs({
      SRX: -1.5,
      SRZ: 0.05,
      ERX: -0.05,
      WR: 1.55,
      SLX: -1.3,
      SLZ: -0.25,
      ELX: -0.4,
      TY: 0.4,
      HY: -0.3,
      BX: 0.15,
      BF: 0.15,
      BY: -0.08,
      LRX: -0.6,
      KR: 0.6,
      LLX: 0.4,
    }),
    castUp: [v4, Y4],
    spin: zs({
      WR: 1.57,
      SRZ: 1.45,
      SLZ: 1.2,
      SRX: 0,
      SLX: 0.2,
      ERX: -0.05,
      ELX: -0.4,
      BX: 0.1,
      BZ: 0.1,
      LRZ: 0.18,
      LLZ: 0.18,
      KR: 0.3,
      KL: 0.3,
    }),
    dash: zs({
      BX: 0.45,
      BY: -0.1,
      BF: 0.2,
      HX: -0.4,
      TX: 0.1,
      SRX: -1.2,
      SRZ: 0.1,
      ERX: -0.3,
      WR: 1.55,
      SLX: -1,
      SLZ: -0.2,
      ELX: -0.6,
      LRX: -0.85,
      KR: 0.75,
      LLX: 0.85,
      KL: 0.35,
    }),
    hit: V4,
  },
  up = zs({
    SRX: -0.32,
    SRZ: 0.3,
    ERX: -0.7,
    WR: 0.06,
    SLX: -0.08,
    SLZ: 0.34,
    ELX: -0.85,
    BX: 0.03,
    LRZ: 0.12,
    LLZ: 0.12,
    LRX: -0.06,
    LLX: 0.04,
  }),
  lp = 1.9,
  os = 1.42,
  H1 = [
    [0.472, 0.125],
    [0.478, 0.18],
    [0.47, 0.245],
    [0.452, 0.31],
    [0.415, 0.375],
    [0.356, 0.435],
    [0.278, 0.487],
    [0.18, 0.523],
    [0.08, 0.542],
    [0, 0.546],
  ];
function I2(t) {
  for (let e = 0; e < H1.length - 1; e++) {
    const [n, o] = H1[e],
      [s, a] = H1[e + 1];
    if (t <= a) return n + (s - n) * Math.max(0, (t - o) / (a - o));
  }
  return 0;
}
const hp = () =>
    w0('helm', () =>
      Zo(
        T.LV === 2 ? H1 : H1.filter((t, e) => e % 2 === 0 || e === H1.length - 1),
        C(26, 12),
        (t, e, n) => [t, e, n * oo],
        !0,
      ),
    ),
  dp = () =>
    w0('helmBand', () =>
      Zo(
        T.LV === 2
          ? [
              [0.46, 0.178],
              [0.484, 0.186],
              [0.488, 0.262],
              [0.478, 0.284],
              [0.456, 0.288],
            ]
          : [
              [0.46, 0.178],
              [0.486, 0.184],
              [0.486, 0.272],
              [0.456, 0.288],
            ],
        C(26, 12),
        (t, e, n) => [t, e, n * oo],
        !0,
      ),
    ),
  fp = () =>
    w0('helmBrim', () =>
      Zo(
        T.LV === 2
          ? [
              [0.462, 0.108],
              [0.49, 0.112],
              [0.503, 0.128],
              [0.494, 0.146],
              [0.468, 0.15],
            ]
          : [
              [0.462, 0.108],
              [0.503, 0.128],
              [0.468, 0.15],
            ],
        C(30, 12),
        (t, e, n) => [t, e, n * oo],
        !0,
      ),
    );
function pp() {
  return w0('helmRibs', () => {
    const t = [];
    for (let e = 0; e < 8; e++) {
      const n = yt / 8 + (e * yt) / 4,
        o = Ve(0.292, 0.535, C(6, 3)).map((s) => {
          const a = I2(s) + 0.004;
          return n0(Math.sin(n) * a, s, Math.cos(n) * a * oo);
        });
      t.push(
        Qn(
          o,
          (s) => 0.02 * (1 - 0.55 * s),
          () => 0.011,
          C(4, 3),
          3,
          { centre: n0(0, 0.1, 0), tip: 0.01 },
        ),
      );
    }
    return Pt(t);
  });
}
function Mp() {
  return w0('finial', () =>
    Pt([
      hn(
        T.LV === 2
          ? [
              [0, 0.532],
              [0.075, 0.536],
              [0.09, 0.556],
              [0.064, 0.578],
              [0.038, 0.592],
              [0.032, 0.63],
              [0.05, 0.645],
              [0.046, 0.66],
              [0.022, 0.67],
              [0, 0.672],
            ]
          : [
              [0, 0.532],
              [0.09, 0.556],
              [0.038, 0.592],
              [0.05, 0.645],
              [0, 0.672],
            ],
        C(14, 6),
        0,
        we,
        !0,
      ),
      ve(ir([0, 0.668, 0], [0, 1, 0], 0.14, 0.03, C(8, 6)), null),
    ]),
  );
}
function mp() {
  return w0('helmTassel', () => {
    const t = [],
      e = C(9, 4);
    for (let n = 0; n < e; n++) {
      const o = (n / e) * we + 0.2,
        s = Math.cos(o),
        a = Math.sin(o),
        c = 0.17 + (0.03 * ((n * 5) % 3)) / 2;
      t.push(
        Qn(
          [
            n0(a * 0.025, 0.012, s * 0.025),
            n0(a * 0.09, 0, s * 0.09),
            n0(a * 0.16, -0.04, s * 0.16),
            n0(a * (0.16 + c * 0.3), -c * 0.55, s * (0.16 + c * 0.3)),
          ],
          (r) => 0.04 * (1 - 0.8 * r) + 0.004,
          (r) => 0.016 * (1 - 0.6 * r),
          C(4, 3),
          3,
          { centre: n0(0, 0.05, 0), tip: 0.025 },
        ),
      );
    }
    return (
      t.push(
        hn(
          T.LV === 2
            ? [
                [0, -0.012],
                [0.04, -0.01],
                [0.045, 0.012],
                [0.03, 0.03],
                [0, 0.034],
              ]
            : [
                [0, -0.012],
                [0.045, 0],
                [0, 0.034],
              ],
          C(10, 6),
          0,
          we,
          !0,
        ),
      ),
      Pt(t)
    );
  });
}
const bp = c2(O4, Du),
  wp = [
    [0.3, 0.33, 0.2],
    [0.42, 0.44, 0.16],
    [0.53, 0.585, 0.075],
    [0.59, 0.745, -0.085],
    [0.578, 0.88, -0.3],
  ];
function gp() {
  return w0('helmHorns', () =>
    Pt(
      [-1, 1].map((t) =>
        Qn(
          wp.map(([e, n, o]) => n0(t * e, n, o)),
          (e) => 0.072 * Math.pow(1 - e, 0.75) + 0.004,
          (e) => 0.06 * Math.pow(1 - e, 0.75) + 0.004,
          C(14, 7),
          C(6, 4),
          {
            centre: n0(t * 0.2, 0.2, 0.3),
            tip: 0.03,
            col: (e) => {
              const n = 1 - 0.32 * Math.pow(Math.abs(Math.sin(e * yt * 6.5)), 10) * ct(0.85, 0.6, e),
                o = ct(0.4, 1, e);
              return bp.map((s) => n * (1 + (s - 1) * o));
            },
          },
        ),
      ),
    ),
  );
}
function Lp() {
  return w0('hornSockets', () =>
    Pt(
      [-1, 1].map((t) => {
        const e = hn(
            [
              [0.062, -0.03],
              [0.088, -0.015],
              [0.085, 0.015],
              [0.07, 0.03],
            ],
            C(12, 7),
            0,
            we,
            !0,
          ),
          n = n0(t * 0.3, 0.33, 0.2),
          o = n0(t * 0.42, 0.44, 0.16),
          s = o.clone().sub(n).normalize();
        return (
          e.applyQuaternion(new le().setFromUnitVectors(n0(0, 1, 0), s)),
          e.translate(n.x + s.x * 0.1, n.y + s.y * 0.1, n.z + s.z * 0.1),
          e
        );
      }),
    ),
  );
}
function Rp() {
  return w0('crest', () => {
    const t = new wr();
    (t.moveTo(-0.035, -0.06),
      t.lineTo(-0.03, 0.02),
      t.bezierCurveTo(-0.09, 0.02, -0.1, 0.09, -0.055, 0.1),
      t.bezierCurveTo(-0.05, 0.135, -0.01, 0.15, 0, 0.17),
      t.bezierCurveTo(0.01, 0.15, 0.05, 0.135, 0.055, 0.1),
      t.bezierCurveTo(0.1, 0.09, 0.09, 0.02, 0.03, 0.02),
      t.lineTo(0.035, -0.06),
      t.lineTo(-0.035, -0.06));
    let e = new gr(t, {
      depth: C(0.018, 0.026),
      bevelEnabled: T.LV === 2,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 1,
      curveSegments: C(6, 3),
    });
    (e.deleteAttribute('normal'), e.deleteAttribute('uv'), (e = K2(e)), e.computeVertexNormals());
    const n = e.attributes.position;
    for (let o = 0; o < n.count; o++) {
      const s = n.getX(o),
        a = n.getY(o) + 0.245,
        c = n.getZ(o),
        r = I2(a) * oo + 0.006 + c;
      n.setXYZ(o, s, a, Math.sqrt(Math.max(0, r * r - s * s)));
    }
    return (e.computeVertexNormals(), cn(e));
  });
}
function K2(t) {
  const e = t.attributes.position,
    n = new Map(),
    o = [],
    s = [];
  for (let c = 0; c < e.count; c++) {
    const r =
      Math.round(e.getX(c) * 1e4) + ',' + Math.round(e.getY(c) * 1e4) + ',' + Math.round(e.getZ(c) * 1e4);
    let i = n.get(r);
    (i === void 0 && ((i = o.length / 3), n.set(r, i), o.push(e.getX(c), e.getY(c), e.getZ(c))), s.push(i));
  }
  const a = new $0();
  return (a.setAttribute('position', new W(o, 3)), a.setIndex(s), a);
}
const l5 = 1;
function Fu(t, e, n) {
  const o = l5 + t * (we - 2 * l5),
    s = 0.14 - 0.35 * e,
    a = 0.478 + 0.045 * e * e + 0.008 * e;
  return n.set(Math.sin(o) * a, s, Math.cos(o) * a * oo);
}
function xp() {
  return w0('aventail', () =>
    Cr(Fu, Ve(0, 1, C(22, 10)), Ve(0, 1, C(3, 2)), 0.024, {
      inside: n0(0, 0.1, 0),
      su: 1,
      sv: 1,
      col: (t, e, n) => {
        const o = n ? 0.55 : 0.78 + 0.22 * ct(0, 0.35, e);
        return [o, o, o];
      },
    }),
  );
}
function Sp() {
  return w0('aventailHem', () => {
    const t = Ve(0, 1, C(24, 10)).map((e) => Fu(e, 1, n0(0, 0, 0)).add(n0(0, -0.004, 0)));
    for (const e of t) {
      const n = 1 + 0.012 / Math.hypot(e.x, e.z / oo);
      ((e.x *= n), (e.z *= n));
    }
    return Qn(
      t,
      () => 0.017,
      () => 0.02,
      C(24, 10),
      C(5, 4),
      { centre: n0(0, 0.5, 0), root: 0.01, tip: 0.01 },
    );
  });
}
const Xp = [0.04, 0.1, 0.17, 0.24, 0.31, 0.37, 0.415];
function N2(t, e, n) {
  const o = Math.hypot(t, n) || 1,
    s = Math.max(0, n / o),
    a = 0.07 * xn(e - 0.27, 0.11) * s * s;
  return [t * (1 + 0.02 * xn(e - 0.3, 0.1)), e, n * (1 + a) * zn];
}
const mn = (t) => $4(t, os) + 0.038;
function kp() {
  return w0('cuirass', () =>
    Zo(
      (T.LV === 2 ? Xp : [0.04, 0.17, 0.31, 0.415]).map((t) => [mn(t), t]),
      C(30, 12),
      N2,
      !0,
    ),
  );
}
const $p = (t) => N2(0, t, mn(t))[2];
function yp() {
  return w0('cuirassEdge', () =>
    Pt(
      (T.LV === 2 ? [0.04, 0.415] : [0.415]).map((t) =>
        Zo(
          [
            [mn(t) - 0.004, t - 0.02],
            [mn(t) + 0.016, t - 0.012],
            [mn(t) + 0.016, t + 0.012],
            [mn(t) - 0.004, t + 0.02],
          ],
          C(26, 12),
          (e, n, o) => {
            const s = Math.hypot(e, o) || 1,
              a = N2((e / s) * mn(t), t, (o / s) * mn(t)),
              c = Math.hypot(e, o) / mn(t);
            return [a[0] * c, n, a[2] * c];
          },
          !0,
        ),
      ),
    ),
  );
}
function Ap() {
  return w0('mirror', () =>
    ve(
      hn(
        [
          [0, 0.022],
          [0.07, 0.02],
          [0.112, 0.014],
          [0.13, 0.004],
          [0.13, -0.006],
          [0, -0.006],
        ],
        C(24, 10),
        0,
        we,
        !0,
      ),
      null,
      [yt / 2, 0, 0],
    ),
  );
}
function Ep() {
  return w0('mirrorRing', () =>
    Pt([
      ve(
        hn(
          [
            [0.072, 0.02],
            [0.088, 0.03],
            [0.1, 0.026],
            [0.104, 0.018],
          ],
          C(20, 10),
          0,
          we,
          !0,
        ),
        null,
        [yt / 2, 0, 0],
      ),
      ...(T.LV === 2
        ? [
            ve(
              hn(
                [
                  [0, 0.034],
                  [0.028, 0.03],
                  [0.036, 0.02],
                  [0.03, 0.016],
                ],
                C(16, 8),
                0,
                we,
                !0,
              ),
              null,
              [yt / 2, 0, 0],
            ),
          ]
        : []),
    ]),
  );
}
const nn = 0.035;
function Vp() {
  const t = mn(nn) + 0.004;
  return w0('belt', () =>
    Zo(
      T.LV === 2
        ? [
            [t - 0.01, nn - 0.05],
            [t + 0.016, nn - 0.046],
            [t + 0.022, nn],
            [t + 0.016, nn + 0.046],
            [t - 0.01, nn + 0.05],
          ]
        : [
            [t - 0.01, nn - 0.05],
            [t + 0.02, nn - 0.04],
            [t + 0.02, nn + 0.04],
            [t - 0.01, nn + 0.05],
          ],
      C(30, 12),
      (e, n, o) => [e, n, o * zn],
      !0,
    ),
  );
}
function Gp() {
  return w0('beast', () => {
    const t = new wr();
    (t.moveTo(0, -0.07),
      t.bezierCurveTo(0.05, -0.068, 0.085, -0.03, 0.08, 0.02),
      t.bezierCurveTo(0.078, 0.055, 0.05, 0.072, 0.03, 0.062),
      t.bezierCurveTo(0.015, 0.075, -0.015, 0.075, -0.03, 0.062),
      t.bezierCurveTo(-0.05, 0.072, -0.078, 0.055, -0.08, 0.02),
      t.bezierCurveTo(-0.085, -0.03, -0.05, -0.068, 0, -0.07));
    let e = new gr(t, {
      depth: C(0.014, 0.024),
      bevelEnabled: T.LV === 2,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 1,
      curveSegments: C(3, 2),
    });
    (e.deleteAttribute('normal'), e.deleteAttribute('uv'), (e = K2(e)), e.computeVertexNormals(), cn(e));
    const n = [e];
    return (
      T.LV === 2 &&
        (n.push(
          ...[-1, 1].map((o) => cn(ve(sn(0.019, 8, 6), [o * 0.034, 0.02, 0.03], null, [1.1, 0.8, 0.7]))),
        ),
        n.push(
          ...[-1, 1].map((o) =>
            cn(ve(sn(0.03, 8, 4), [o * 0.04, 0.045, 0.024], [0, 0, -o * 0.4], [1.4, 0.45, 0.5])),
          ),
        ),
        n.push(cn(ve(sn(0.028, 8, 6), [0, -0.012, 0.03], null, [1.3, 0.9, 0.8])))),
      n.push(cn(ve(r2(0.034, 0.008, 4, C(12, 8), 8), [0, -0.07, 0.03]))),
      Pt(n)
    );
  });
}
const P2 = 6,
  Tp = 1.12;
function Cu(t) {
  const e = (t * we) / P2,
    n = t % 2 ? 0 : 0.016;
  return (o, s, a) => {
    const c = e + (o - 0.5) * Tp,
      r = 0.03 * Math.pow(Math.abs(o * 2 - 1), 3),
      i = s * (1 - r / 0.26),
      u = 0.05 - 0.26 * i,
      l = ct(0.2, 0.9, -Math.cos(c)),
      f =
        (0.3 * os + 0.045 + n + 0.12 * os * Math.pow(i, 0.85) * (1 - 0.75 * l) + 0.012 * Math.sin(o * yt)) *
        (1 - 0.04 * l);
    return a.set(Math.sin(c) * f, u, Math.cos(c) * f * zn);
  };
}
function Bp() {
  return w0('tassets', () =>
    Pt(
      Array.from({ length: P2 }, (t, e) =>
        Cr(Cu(e), Ve(0, 1, C(5, 3)), Ve(0, 1, C(3, 2)), 0.02, {
          inside: n0(0, -0.05, 0),
          su: 1,
          sv: 1,
          col: (n, o, s) => {
            const a = s ? 0.5 : (0.62 + 0.38 * ct(0, 0.3, o)) * (e % 2 ? 0.92 : 1);
            return [a, a, a];
          },
        }),
      ),
    ),
  );
}
function Zp() {
  return w0('tassetHem', () =>
    Pt(
      Array.from({ length: P2 }, (t, e) => {
        const n = Cu(e),
          o = Ve(0, 1, C(8, 4)).map((s) => n(s, 1, n0(0, 0, 0)));
        for (const s of o) {
          const a = 1 + 0.008 / Math.hypot(s.x, s.z);
          ((s.x *= a), (s.z *= a));
        }
        return Qn(
          o,
          () => 0.015,
          () => 0.017,
          C(6, 3),
          3,
          { centre: n0(0, 0.3, 0), root: 0.008, tip: 0.008 },
        );
      }),
    ),
  );
}
function vp() {
  return w0('robeSkirt', () => {
    const t = 0.28 * os,
      e = 0.43 * os,
      n = [
        [e - 0.012, -0.34 + 0.025],
        [e - 0.004, -0.34 + 0.002],
        [e + 0.006, -0.34 + 0.008],
        [e, -0.34 + 0.07],
        [t + (e - t) * 0.55, -0.34 * 0.45],
        [t, 0.02],
      ];
    return Zo(
      T.LV === 2 ? n : [n[0], n[2], n[4], n[5]],
      C(32, 12),
      (s, a, c) => {
        const r = Math.atan2(s, c),
          i = ct(0, -0.34, a) * 0.045 * Math.sin(r * 8 + 0.4);
        return [s * (1 + i), a, c * (1 + i) * zn];
      },
      !0,
    );
  });
}
function Yp(t, e, n, o, s, a) {
  return (c, r, i) => {
    const u = (c - 0.5) * a,
      l = e + (n - e) * r - 0.025 * Math.pow(Math.abs(c * 2 - 1), 2),
      f = o + (s - o) * Math.pow(r, 0.8);
    return i.set(t * (Math.cos(u) * f - 0.03), l, Math.sin(u) * f * 0.92);
  };
}
const _p = [
  [0.105, 0.012, 0.075, 0.2, 2.5],
  [0.035, -0.06, 0.188, 0.232, 2.7],
  [-0.035, -0.13, 0.222, 0.262, 2.85],
];
function Hp(t) {
  return w0('pauldron' + t, () => {
    const e = c2(Ks, i2),
      n = c2(D4, i2);
    return Pt(
      _p
        .filter((o, s) => T.LV === 2 || s !== 1)
        .map(([o, s, a, c, r], i) =>
          Cr(Yp(t, o, s, a, c, r), Ve(0, 1, C(7, 4)), [0, 0.62, 0.7, 1], 0.022, {
            inside: n0(0, -0.12, 0),
            su: 2,
            sv: 1,
            col: (u, l, f) =>
              f
                ? n
                : l > 0.66
                  ? e
                  : [1, 1, 1].map((h) => h * (0.86 + 0.14 * ct(0, 0.4, l)) * (i === 0 ? 1.05 : 1)),
          }),
        ),
    );
  });
}
function zp(t, e) {
  return w0('gauntlet' + t, () => {
    const n = -t,
      o = Fr(C(10, 6), C(8, 4), (a, c, r) => {
        const u =
          Math.pow(Math.abs(a) ** 2.7 + Math.abs(c) ** 2.7 + Math.abs(r) ** 2.7, 0.37037037037037035) || 1;
        let l = (a / u) * 0.064,
          f = (c / u) * 0.083,
          h = (r / u) * 0.074;
        const d = ct(0.1, -0.9, c);
        return (
          (l += n * 0.018 * d * ct(-0.6, 0.6, r)),
          (h -= 0.012 * d),
          (f -= 0.006),
          [l * e, f * e, h * e]
        );
      }),
      s = k4(
        [n * 0.03 * e, 0.03 * e, 0.042 * e],
        [n * 0.048 * e, -0.022 * e, 0.07 * e],
        0.026 * e,
        5,
        0.019 * e,
      );
    return Po([o, s]);
  });
}
function Ip(t) {
  return w0('boot', () =>
    Fr(
      C(12, 6),
      C(8, 5),
      (e, n, o) => {
        const s = Math.max(0, o);
        let a = e * 0.077 * t * (1 - 0.32 * s * s),
          c = -0.133 + n * 0.054,
          r = 0.035 + o * (o > 0 ? 0.118 : 0.1);
        return (
          c < -0.172 && (c = -0.172 - (c + 0.172) * 0.3),
          (c += 0.03 * ct(0.5, 1, o) * (1 - Math.abs(n) * 0.5)),
          n > 0.55 && o < 0.4 && (c += 0.012 * (n - 0.55) * 2),
          [a, c, r]
        );
      },
      !0,
    ),
  );
}
const Kp = 1.68;
function Np() {
  return w0('haft', () =>
    cn(
      hn(
        [
          [0, -0.47],
          [0.032, -0.46],
          [0.034, 0.3],
          [0.036, 1.1],
          [0.032, 1.14],
          [0, 1.15],
        ],
        C(9, 6),
        0,
        we,
      ),
    ),
  );
}
function Pp() {
  return w0('haftFit', () =>
    Pt([
      cn(
        hn(
          [
            [0, -0.62],
            [0.008, -0.6],
            [0.03, -0.52],
            [0.045, -0.5],
            [0.046, -0.46],
            [0.038, -0.45],
            [0.036, -0.44],
          ],
          C(10, 6),
        ),
      ),
      ...(T.LV === 2 ? [0.13, -0.11] : []).map((t) =>
        cn(
          hn(
            [
              [0.034, t - 0.025],
              [0.044, t - 0.018],
              [0.046, t],
              [0.044, t + 0.018],
              [0.034, t + 0.025],
            ],
            C(10, 6),
          ),
        ),
      ),
    ]),
  );
}
function Dp() {
  return w0('socket', () =>
    cn(
      hn(
        T.LV === 2
          ? [
              [0.034, 1.08],
              [0.05, 1.1],
              [0.058, 1.13],
              [0.046, 1.16],
              [0.05, 1.19],
              [0.066, 1.215],
              [0.06, 1.245],
              [0.035, 1.26],
            ]
          : [
              [0.034, 1.08],
              [0.058, 1.13],
              [0.046, 1.16],
              [0.066, 1.215],
              [0.035, 1.26],
            ],
        C(12, 6),
      ),
    ),
  );
}
function Op() {
  return w0('grip', () =>
    cn(
      hn(
        [
          [0.034, -0.1],
          [0.04, -0.09],
          [0.041, 0.1],
          [0.034, 0.11],
        ],
        C(9, 6),
      ),
    ),
  );
}
const Uu = -yt / 2 + 0.6;
function Fp() {
  const t = new wr();
  (t.moveTo(-0.04, 0),
    t.quadraticCurveTo(-0.085, 0.15, 0, 0.42),
    t.quadraticCurveTo(0.085, 0.15, 0.04, 0),
    t.lineTo(-0.04, 0));
  const e = new wr();
  return (
    e.moveTo(0.02, -0.03),
    e.quadraticCurveTo(0.2, -0.07, 0.31, -0.21),
    e.quadraticCurveTo(0.235, 0.05, 0.31, 0.31),
    e.quadraticCurveTo(0.2, 0.15, 0.02, 0.13),
    e.lineTo(0.02, -0.03),
    [t, e]
  );
}
function Cp() {
  return w0('blade', () => {
    const [t, e] = Fp(),
      n = {
        depth: C(0.014, 0.03),
        bevelEnabled: T.LV === 2,
        bevelThickness: 0.009,
        bevelSize: 0.012,
        bevelSegments: 1,
        curveSegments: C(8, 4),
      },
      o = [new gr(t, n), new gr(e, n)].map(
        (s, a) => (
          s.deleteAttribute('normal'),
          s.deleteAttribute('uv'),
          (s = K2(s)),
          s.translate(0, 0, -C(0.007, 0.015)),
          s.rotateY(Uu),
          s.translate(0, a ? 0.995 : 1.255, 0),
          s.computeVertexNormals(),
          cn(s)
        ),
      );
    return Pt(o);
  });
}
function Up() {
  return w0('edgeGlow', () => {
    const e = new vl(new er(0.31, -0.21), new er(0.235, 0.05), new er(0.31, 0.31)).getSpacedPoints(C(14, 6)),
      n = [];
    for (const o of [1, -1]) {
      const s = [],
        a = [];
      e.forEach((r, i) => {
        const u = e[Math.max(0, i - 1)],
          l = e[Math.min(e.length - 1, i + 1)],
          f = l.x - u.x,
          h = l.y - u.y,
          d = Math.hypot(f, h) || 1,
          p = h / d,
          M = -f / d,
          m = 0.012 * Math.sin(yt * (0.08 + (0.84 * i) / (e.length - 1)));
        if (
          (s.push(
            r.x - p * 0.004,
            r.y - M * 0.004,
            o * 0.0165,
            r.x - p * (0.004 + m),
            r.y - M * (0.004 + m),
            o * 0.0165,
          ),
          i)
        ) {
          const b = i * 2;
          o < 0 ? a.push(b - 2, b - 1, b, b - 1, b + 1, b) : a.push(b - 2, b, b - 1, b - 1, b, b + 1);
        }
      });
      const c = new $0();
      (c.setAttribute('position', new W(s, 3)),
        c.setIndex(a),
        c.computeVertexNormals(),
        c.rotateY(Uu),
        c.translate(0, 0.995, 0),
        n.push(c));
    }
    return Pt(n);
  });
}
function Wp() {
  return w0('tuft', () => {
    const t = [],
      e = C(7, 3);
    for (let n = 0; n < e; n++) {
      const o = (n / e) * we,
        s = Math.cos(o),
        a = Math.sin(o),
        c = 0.22 + (0.04 * ((n * 3) % 4)) / 3;
      t.push(
        Qn(
          [
            n0(a * 0.03, 0, s * 0.03),
            n0(a * 0.07, -0.05, s * 0.07),
            n0(a * 0.1, -c * 0.6, s * 0.1),
            n0(a * 0.11, -c, s * 0.11),
          ],
          (r) => 0.034 * (1 - 0.75 * r) + 0.004,
          (r) => 0.014 * (1 - 0.5 * r),
          C(4, 3),
          3,
          { centre: n0(0, 0.05, 0), tip: 0.03 },
        ),
      );
    }
    return (
      t.push(
        hn(
          T.LV === 2
            ? [
                [0, -0.03],
                [0.042, -0.028],
                [0.048, 0],
                [0.04, 0.02],
                [0, 0.022],
              ]
            : [
                [0, -0.03],
                [0.048, -0.01],
                [0, 0.022],
              ],
          C(10, 6),
          0,
          we,
          !0,
        ),
      ),
      Pt(t)
    );
  });
}
const _t = { y: 0.46, rT: 0.3, rM: 0.5, rB: 0.68, L1: 0.34, L2: 0.42, arc: yt * 0.94 };
function u2(t, e, n, o, s) {
  const a = yt - _t.arc / 2;
  return (c, r, i) => {
    const u = a + c * _t.arc,
      l = o + (s - o) * r,
      f = t + (e - t) * r + l * Math.sin(c * yt * 7 + 0.5) * ct(0, 0.12, c) * ct(1, 0.88, c);
    return i.set(
      Math.sin(u) * f,
      -n * r - l * 0.25 * (1 - Math.cos(c * yt * 7 + 0.5)) * r,
      Math.cos(u) * f * zn + t * zn,
    );
  };
}
function Za(t, e) {
  return w0('cloak|' + t + '|' + e, () => {
    const o = _t.rM - ((_t.rM - _t.rT) * 0.03) / _t.L1 + 0.006,
      s = t === 'up' ? u2(_t.rT, _t.rM, _t.L1, 0, 0.018) : u2(o, _t.rB, _t.L2 + 0.03, 0.018, 0.04),
      a = z2(s, Ve(0, 1, C(24, 12)), Ve(0, 1, t === 'up' ? C(3, 2) : C(5, 3)), {
        inside: n0(0, -0.2, 0.5),
        su: 4,
        sv: 1.6,
        col: (c, r) => {
          const i = 0.9 + 0.1 * Math.cos(c * yt * 14 + 1 + yt) * ct(0, 0.5, r);
          return [i, i, i];
        },
      });
    return e ? E4(a) : a;
  });
}
function qp() {
  return w0('cloakHem', () => {
    const e = _t.rM - ((_t.rM - _t.rT) * 0.03) / _t.L1 + 0.006,
      n = u2(e, _t.rB, _t.L2 + 0.03, 0.018, 0.04),
      o = e * zn;
    return Cr(
      (s, a, c) => (n(s, 1 - 0.13 * (1 - a), c), (c.x *= 1.02), (c.z = (c.z - o) * 1.02 + o), c),
      Ve(0, 1, C(24, 12)),
      [0, 1],
      0.012,
      { inside: n0(0, -0.6, 0.5), su: 12, sv: 1 },
    );
  });
}
function jp(t) {
  const e = T.LV,
    n = e === 2,
    o = x4({
      scale: lp,
      tw: os,
      top: Lc,
      skirt: { color: s5, bot: 0.42, len: 0.32, jag: 0 },
      legs: { thigh: s5, shin: Ks, foot: ks, sole: _4, thick: 1.2 },
      arms: { upper: Lc, shoulder: Lc, forearm: Ks, hand: z4, thick: 1.2, cuff: Dn },
      face: { none: !0, skin: gc },
      headGeo: np,
    }),
    { M: s, torso: a, head: c, rig: r } = o,
    i = s.t(Ks),
    u = s.t(Dn),
    l = s.t(e5),
    f = s.t(n5),
    h = s.t(i2);
  (a.add(
    B0(
      T.blendTo(
        f0(
          w0('neck', () =>
            Zo(
              [
                [0.074, 0.38],
                [0.072, 0.44],
                [0.066, 0.5],
                [0.064, 0.56],
                [0, 0.6],
              ],
              C(12, 6),
              (V, k, y) => [V, k, y * 0.9 - 0.006],
            ),
          ),
          s.t(gc),
          { outline: !1 },
        ),
        o.neck,
        (V, k) => ct(0.43, 0.53, k),
      ),
      0.35,
    ),
  ),
    (c.children[0].userData.gloss = 0.3),
    ze(a.children[0], 'weave', 3.5, 0.35),
    y4(o, n5, 0.05));
  for (const V of a.children.slice(-2)) V.isMesh && Qi(B0(V, 0.2), 0.6);
  ((o.skirt.geometry = vp()),
    o.skirt.scale.set(1, 1, 1),
    ze(o.skirt, 'weave', 3.5, 0.35),
    a.add(ze(B0(f0(Vp(), s.t(o5), { outline: !1 }), 0.5), 'leather', [8, 6], 0.55)));
  const d = (mn(nn) + 0.03) * zn;
  a.add(ze(B0(f0(Gp(), l, { outline: !1, pos: [0, nn + 0.004, d] }), 1), 'engrave', [3, 3], 0.45));
  for (const V of [o.shR, o.shL, o.hipR, o.hipL])
    for (const k of V.children) k.isMesh && k.geometry.attributes.uv && ze(k, 'weave', 3.5, 0.3);
  for (const V of [o.elR, o.elL, o.kneeR, o.kneeL])
    for (const k of V.children) {
      if (!k.isMesh) continue;
      const y = k.material.color.getHex();
      y === Ks && k.geometry.attributes.uv
        ? ze(B0(k, 0.5), 'lamellar', [3, 3], 0.5, Dn)
        : y === Dn
          ? B0(k, 1)
          : y === ks && ze(B0(k, 0.5), 'leather', [6, 6], 0.4);
    }
  for (const [V, k] of [
    [o.handR, -1],
    [o.handL, 1],
  ])
    for (const y of V.children) y.isMesh && ((y.geometry = zp(k, 1.2)), B0(y, 1));
  for (const V of [o.kneeR, o.kneeL])
    for (const k of V.children) k.isMesh && k.material.color.getHex() === ks && (k.geometry = Ip(1.2));
  if (n)
    for (const V of [o.kneeR, o.kneeL])
      V.add(
        B0(
          f0(
            w0('greaveRims', () =>
              Pt(
                [0.035, -0.095].map((k) =>
                  ve(r2(k > 0 ? 0.082 : 0.07, 0.014, 4, C(12, 8), 8), [0, k, 0], [yt / 2, 0, 0]),
                ),
              ),
            ),
            u,
            { outline: !1 },
          ),
          1,
        ),
      );
  if (n)
    for (const V of [o.elR, o.elL])
      V.add(
        B0(
          f0(
            w0('bracerRim', () => ve(r2(0.074, 0.014, 4, C(12, 8), 8), [0, -0.012, 0], [yt / 2, 0, 0])),
            u,
            { outline: !1 },
          ),
          1,
        ),
      );
  const p = s.t(ks),
    M = [];
  for (const V of [-1, 1]) {
    const k = new j();
    (L1(R1, V * 0.155, -0.032, -0.004, V * 0.3).decompose(k.position, k.quaternion, k.scale),
      k.add(f0(sn(1, 12, 8), Xs(t5), { outline: !1, scale: [0.068 * 1.32, 0.036 * 1.5, 0.03] })),
      k.add(
        f0(sn(1, 12, 8), Ar(...a5), {
          outline: !1,
          cast: !1,
          pos: [0, -0.002, 0.012],
          scale: [0.068, 0.034, 0.03],
        }),
      ),
      k.add(
        f0(sn(1, 8, 6), Xs(1444364), { outline: !1, pos: [0, -0.002, 0.026], scale: [0.012, 0.031, 0.016] }),
      ),
      c.add(k),
      M.push(k));
  }
  ((o.eyes = M),
    c.add(
      f0(
        w0('bareInk', () =>
          Pt(
            [-1, 1].flatMap((V) => [
              co(
                R1,
                [
                  [V * 0.075, 0],
                  [V * 0.15, 0.012],
                  [V * 0.225, 0.005],
                  [V * 0.252, -0.012],
                ],
                (k) => 0.016 * Math.sin(yt * (0.15 + 0.7 * k)) + 0.005,
                0.006,
                C(8, 4),
              ),
              co(
                R1,
                [
                  [V * 0.06, 0.06],
                  [V * 0.16, 0.085],
                  [V * 0.27, 0.07],
                ],
                (k) => 0.03 * (1 - 0.5 * k),
                0.008,
                C(6, 3),
              ),
              co(
                R1,
                [
                  [V * 0.17, -0.085],
                  [V * 0.178, -0.15],
                  [V * 0.2, -0.21],
                  [V * 0.245, -0.232],
                  [V * 0.27, -0.195],
                  [V * 0.244, -0.172],
                ],
                (k) => 0.026 * (1 - 0.55 * k) + 0.004,
                0.006,
                C(12, 5),
              ),
            ]),
          ),
        ),
        p,
        { outline: !1 },
      ),
    ),
    c.add(
      f0(
        w0('bareMouth', () =>
          co(
            R1,
            [
              [-0.062, -0.198],
              [-0.02, -0.207],
              [0.02, -0.207],
              [0.062, -0.198],
            ],
            (V) => 0.012 * (0.6 + 0.4 * Math.sin(yt * V)),
            0.004,
            C(6, 3),
          ),
        ),
        Xs(2757152),
        { outline: !1 },
      ),
    ),
    c.add(
      f0(
        w0('bareFangs', () =>
          Po(
            [-1, 1].map((V) => {
              const k = L1(R1, V * 0.04, -0.206, 0.002);
              return ir([0, 0, 0], [0, -1, 0.25], 0.034, 0.011, 5).applyMatrix4(k);
            }),
          ),
        ),
        f,
        { outline: !1 },
      ),
    ),
    n &&
      c.add(
        B0(
          f0(
            w0('ears', () =>
              Po(
                [-1, 1].map((V) => {
                  const k = Fr(C(10, 6), C(7, 4), (y, v, N) => {
                    const D = (1 + N) / 2;
                    return [
                      y * 0.018 * (0.4 + 0.6 * D),
                      v * 0.06 * Math.pow(D, 0.6) + 0.04 * (1 - D),
                      -0.09 + N * 0.1,
                    ];
                  });
                  return (k.rotateX(-0.35), k.rotateY(V * 0.5), k.translate(V * 0.4, -0.04, -0.02), k);
                }),
              ),
            ),
            s.t(gc),
            { outline: !1 },
          ),
          0.3,
        ),
      ));
  const m = Tn(new j());
  c.add(m);
  const b = s.t(N4);
  m.add(
    B0(
      f0(
        w0('bareHorns', () =>
          Pt(
            [-1, 1].map((V) =>
              Qn(
                [
                  n0(V * 0.16, 0.25, 0.2),
                  n0(V * 0.25, 0.4, 0.15),
                  n0(V * 0.33, 0.55, 0.03),
                  n0(V * 0.37, 0.65, -0.12),
                  n0(V * 0.37, 0.69, -0.25),
                ],
                (k) => 0.056 * Math.pow(1 - k, 0.7) + 0.003,
                (k) => 0.05 * Math.pow(1 - k, 0.7) + 0.003,
                C(9, 4),
                C(5, 4),
                {
                  centre: n0(V * 0.1, 0.2, 0.2),
                  tip: 0.02,
                  col: (k) => {
                    const y = 1 - 0.25 * Math.pow(Math.abs(Math.sin(k * yt * 5)), 10) * ct(0.85, 0.6, k),
                      v = 0.82 + 0.18 * ct(0, 0.5, k);
                    return [y * v, y * v * 0.97, y * v * 0.92];
                  },
                },
              ),
            ),
          ),
        ),
        f,
        { outline: Is },
      ),
      0.5,
    ),
  );
  const L = (V, k, y) => {
    const v = Math.cos(k);
    return n0(Math.sin(V) * v * (Vr + y), Math.sin(k) * (ua + y) + 0.012, Math.cos(V) * v * (Gr + y));
  };
  m.add(
    ye(
      B0(
        f0(
          w0('hairCap', () => {
            const V = Ve(0, 1, C(22, 12)),
              k = Ve(0, 1, C(9, 5)),
              y = z2(
                (v, N, D) => {
                  const r0 = -yt + v * we,
                    S0 = Math.pow(Math.max(0, Math.cos(r0)), 2),
                    A = -0.85 + 1.25 * S0 + 0.06 * Math.sin(r0 * 9) * S0,
                    Z = A + (yt / 2 - A) * N,
                    I = 0.035 - 0.01 * N;
                  return D.copy(L(r0, Z, I));
                },
                V,
                k,
                {
                  inside: n0(0, 0, 0),
                  su: 6,
                  sv: 1,
                  col: (v, N) => {
                    const D = 1 + 1.6 * xn(N - 0.55, 0.13) * (0.6 + 0.4 * Math.cos(v * we - yt));
                    return [D * 0.9, D, D * 1.15];
                  },
                },
              );
            return Pu(y);
          }),
          b,
          { outline: ro },
        ),
        0.5,
      ),
      'hair',
      [8, 2],
      0.6,
    ),
  );
  const g = (V) =>
    Pt(
      V.map(([k, y, v]) =>
        Qn(
          k.map(([N, D, r0]) => L(N, D, r0)),
          (N) => y * (1 - 0.85 * Math.pow(N, 1.4)) * (0.7 + 0.3 * Math.min(1, N * 4)),
          (N) => 0.035 * (1 - 0.6 * N),
          C(v, Math.max(3, v >> 1)),
          4,
          {
            centre: n0(0, 0, 0),
            tip: 0.03,
            col: (N) => {
              const D = 1 + 1.1 * xn(N - 0.25, 0.15);
              return [D * 0.9, D, D * 1.15];
            },
          },
        ),
      ),
    );
  m.add(
    ye(
      Qi(
        B0(
          f0(
            w0('fringe', () =>
              g([
                [
                  [
                    [0.12, 1.25, 0.03],
                    [0.32, 0.9, 0.045],
                    [0.52, 0.5, 0.05],
                    [0.68, 0.2, 0.045],
                    [0.82, -0.05, 0.04],
                  ],
                  0.12,
                  7,
                ],
                [
                  [
                    [-0.12, 1.25, 0.03],
                    [-0.32, 0.9, 0.045],
                    [-0.52, 0.5, 0.05],
                    [-0.68, 0.2, 0.045],
                    [-0.82, -0.05, 0.04],
                  ],
                  0.12,
                  7,
                ],
                ...(T.LV === 2
                  ? [
                      [
                        [
                          [0.05, 1.3, 0.03],
                          [0.14, 0.95, 0.05],
                          [0.24, 0.62, 0.055],
                          [0.33, 0.4, 0.05],
                        ],
                        0.09,
                        5,
                      ],
                      [
                        [
                          [-0.05, 1.3, 0.03],
                          [-0.14, 0.95, 0.05],
                          [-0.24, 0.62, 0.055],
                          [-0.33, 0.4, 0.05],
                        ],
                        0.09,
                        5,
                      ],
                    ]
                  : []),
                [
                  [
                    [1.05, 0.5, 0.03],
                    [1.25, 0.1, 0.05],
                    [1.3, -0.4, 0.06],
                    [1.28, -0.9, 0.08],
                    [1.25, -1.25, 0.1],
                  ],
                  0.12,
                  9,
                ],
                [
                  [
                    [-1.05, 0.5, 0.03],
                    [-1.25, 0.1, 0.05],
                    [-1.3, -0.4, 0.06],
                    [-1.28, -0.9, 0.08],
                    [-1.25, -1.25, 0.1],
                  ],
                  0.12,
                  9,
                ],
              ]),
            ),
            b,
            { outline: g1() },
          ),
          0.5,
        ),
        0.7,
      ),
      'hair',
      [3, 2],
      0.6,
    ),
  );
  const x = W4(m, [0, 0.14, -0.33], 3, [0.27, 0.27], (V, k) => {
      V.add(
        ye(
          B0(
            f0(
              w0('mane' + k, () => {
                const y = C(4, 3),
                  v = [],
                  N = 0.3 + (k === 2 ? 0.05 : 0),
                  D = 0.42 - k * 0.05;
                for (let r0 = 0; r0 < y; r0++) {
                  const S0 = y === 1 ? 0 : (r0 / (y - 1)) * 2 - 1,
                    A = S0 * D * 0.5,
                    Z = S0 * (D * 0.56 + (k === 2 ? 0.02 : 0));
                  v.push(
                    Qn(
                      [
                        n0(A, 0.03, -0.01 * Math.abs(S0)),
                        n0((A + Z) / 2, -N * 0.5, -0.02 - 0.015 * (1 - Math.abs(S0))),
                        n0(Z, -N - (k === 2 ? 0.04 * (1 - Math.abs(S0)) : 0) - 0.02, -0.01),
                      ],
                      (I) => (D / y) * 1.25 * (k === 2 ? 1 - 0.8 * Math.pow(I, 1.5) : 1 - 0.15 * I),
                      (I) => 0.045 * (1 - 0.35 * I),
                      C(4, 2),
                      C(4, 3),
                      {
                        up: n0(0, 0, -1),
                        tip: k === 2 ? 0.05 : 0.01,
                        col: (I) => {
                          const c0 = 1 + (k === 0 ? 1 * xn(I - 0.15, 0.2) : 0.25 * xn(I - 0.3, 0.3));
                          return [c0 * 0.9, c0, c0 * 1.15];
                        },
                      },
                    ),
                  );
                }
                return Pt(v);
              }),
              b,
              { outline: g1() },
            ),
            0.5,
          ),
          'hair',
          [5, 2],
          0.6,
        ),
      );
    }),
    w = Tn(new j());
  (c.add(w),
    w.add(ze(B0(f0(hp(), h, { outline: ro }), 0.5), 'engrave', [6, 6], 0.25)),
    w.add(ye(B0(f0(dp(), i, { outline: !1 }), 0.5), 'border', [C(10, 8), 1], 0.7, e5)),
    w.add(B0(f0(fp(), l, { outline: g1() }), 1)),
    n && w.add(B0(f0(pp(), l, { outline: !1 }), 1)),
    w.add(ye(B0(f0(Mp(), l, { outline: !1 }), 1), 'engrave', [3, 3], 0.4)));
  const R = Tn(new j());
  (R.position.set(0, 0.62, 0),
    w.add(R),
    R.add(ye(B0(f0(mp(), s.t(wc), { outline: g1() }), 0.5), 'hair', [2, 1], 0.6)),
    w.add(B0(f0(gp(), s.t(Du), { outline: Is }), 1)),
    n && w.add(B0(f0(Lp(), l, { outline: !1 }), 1)),
    w.add(ye(B0(f0(Rp(), l, { outline: !1 }), 1), 'engrave', [3, 3], 0.4)),
    w.add(
      f0(n ? sn(0.022, 10, 8) : T.gem(0.022, 6, 2), r5(), {
        outline: !1,
        pos: [0, 0.335, I2(0.335) * oo + 0.03],
        scale: [1, 1.2, 0.6],
      }),
    ),
    w.add(ye(B0(f0(xp(), i, { outline: ro }), 0.5), 'lamellar', [4, 1], 0.55, Dn)),
    w.add(B0(f0(Sp(), u, { outline: !1 }), 1)),
    w.add(B0(f0(cp(), s.t(P4), { outline: Is }), 0.35)),
    w.add(
      f0(
        w0('maskHoles', () =>
          Po(
            [-1, 1].map((V) =>
              ve(sn(1, C(10, 8), C(6, 4)), null, null, [0.086, 0.044, 0.02]).applyMatrix4(
                L1(Mn, V * 0.155, -0.035, 0.006, V * 0.4),
              ),
            ),
          ),
        ),
        Xs(t5),
        { outline: !1 },
      ),
    ),
    w.add(
      f0(
        w0('maskEyes', () =>
          Po(
            [-1, 1].map((V) =>
              ve(sn(1, C(10, 8), C(6, 4)), null, null, [0.064, 0.026, 0.02]).applyMatrix4(
                L1(Mn, V * 0.155, -0.035, 0.018, V * 0.4),
              ),
            ),
          ),
        ),
        Ar(...a5),
        { outline: !1, cast: !1 },
      ),
    ),
    w.add(
      f0(
        w0('maskInk', () =>
          Pt(
            [-1, 1].flatMap((V) => [
              co(
                Mn,
                [
                  [V * 0.04, 0.03],
                  [V * 0.14, 0.082],
                  [V * 0.26, 0.15],
                  [V * 0.31, 0.2],
                ],
                (k) => 0.05 * (1 - 0.75 * k) + 0.006,
                0.006,
                C(8, 4),
              ),
              co(
                Mn,
                [
                  [V * 0.3, -0.05],
                  [V * 0.315, -0.13],
                  [V * 0.28, -0.21],
                ],
                (k) => 0.024 * (1 - 0.7 * k) + 0.004,
                0.005,
                C(6, 3),
              ),
              co(
                Mn,
                [
                  [V * 0.24, -0.06],
                  [V * 0.25, -0.12],
                  [V * 0.225, -0.17],
                ],
                (k) => 0.018 * (1 - 0.7 * k) + 0.003,
                0.005,
                C(5, 3),
              ),
            ]),
          ),
        ),
        p,
        { outline: !1 },
      ),
    ),
    w.add(
      f0(
        w0('maskMouth', () => sp(Mn, [0, -0.245], i5(1, C(20, 10)), 0.004)),
        Xs(2755088),
        { outline: !1 },
      ),
    ),
    w.add(
      B0(
        f0(
          w0('maskLips', () => {
            const V = i5(1.1, C(20, 10)),
              k = V.length >> 1;
            return Pt(
              [V.slice(0, k + 1), V.slice(k)].map((y) =>
                co(Mn, y, (v) => 0.026 * Math.sin(yt * v) + 0.005, 0.01, C(10, 5)),
              ),
            );
          }),
          s.t(wc),
          { outline: !1 },
        ),
        0.5,
      ),
    ),
    w.add(
      B0(
        f0(
          w0('maskFangs', () =>
            Po(
              [-1, 1].flatMap((V) => [
                ir([0, 0, 0], [0, -1, 0.15], 0.1, 0.028, 5).applyMatrix4(L1(Mn, V * 0.09, -0.19, -0.016)),
                ir([0, 0, 0], [0, 1, 0.2], 0.075, 0.024, 5).applyMatrix4(L1(Mn, V * 0.125, -0.288, -0.016)),
              ]),
            ),
          ),
          f,
          { outline: !1 },
        ),
        0.35,
      ),
    ));
  const $ = Tn(new j());
  (a.add($),
    $.add(ze(B0(f0(kp(), i, { outline: ro }), 0.5), 'lamellar', [2, 2], 0.55, Dn)),
    $.add(ye(B0(f0(yp(), f, { outline: !1 }), 0.35), 'twill', [C(40, 24), 1], 0.4)));
  const Y = $p(0.25) + 0.004;
  ($.add(ze(B0(f0(Ap(), u, { outline: !1, pos: [0, 0.25, Y] }), 0.5), 'engrave', [5, 5], 0.4)),
    n && $.add(B0(f0(Ep(), l, { outline: !1, pos: [0, 0.25, Y] }), 1)),
    $.add(
      f0(n ? sn(0.026, 12, 8) : T.gem(0.026, 6, 2), r5(), {
        outline: !1,
        pos: [0, 0.25, Y + 0.04],
        scale: [1, 1, 0.55],
      }),
    ));
  const z = Tn(new j());
  (r.add(z),
    z.add(ye(B0(f0(Bp(), i, { outline: ro }), 0.5), 'lamellar', [1.2, 0.6], 0.55, Dn)),
    n && z.add(B0(f0(Zp(), f, { outline: !1 }), 0.35)));
  const _ = [];
  for (const [V, k] of [
    [o.shR, -1],
    [o.shL, 1],
  ]) {
    const y = Tn(new j());
    (y.position.set(k * 0.01, 0.02, 0),
      (y.rotation.z = -k * 0.18),
      V.add(y),
      _.push(y),
      y.add(ye(B0(f0(Hp(k), h, { outline: ro }), 0.5), 'engrave', [3, 3], 0.3)),
      y.add(
        B0(
          f0(
            w0('paulStud' + k, () =>
              ve(sn(0.034, C(8, 6), C(6, 4)), [k * 0.15, 0.105, 0], null, [1, 0.7, 1]),
            ),
            l,
            { outline: !1 },
          ),
          1,
        ),
      ));
  }
  {
    const V = s.t(H4),
      k = s.t(K4),
      y = Tn(new j());
    (y.position.set(0, _t.y, -0.3 * zn),
      a.add(y),
      y.add(ze(f0(Za('up', !1), V, { outline: ro }), 'brocade', [4, 4], 0.3)),
      y.add(f0(Za('up', !0), k, { outline: !1 })));
    const v = 0.03,
      N = _t.rM - ((_t.rM - _t.rT) * v) / _t.L1 + 0.006,
      D = Tn(new j());
    (D.position.set(0, -0.34 + v, (_t.rT - N) * zn),
      y.add(D),
      D.add(ze(f0(Za('lo', !1), V, { outline: ro }), 'brocade', [4, 4], 0.3)),
      D.add(f0(Za('lo', !0), k, { outline: !1 })),
      D.add(ye(f0(qp(), s.t(I4), { outline: !1 }), 'border', [C(14, 10), 1], 0.6, Dn)));
    const r0 = { up: y, lo: D, min: 0.03, k: 1, deadA: -0.12, deadB: -0.1 };
    (o.sec.push((S0) => A4(S0, r0)),
      n &&
        a.add(
          B0(
            f0(
              w0('clasps', () =>
                Po([-1, 1].map((S0) => ve(sn(0.05, 8, 6), [S0 * 0.18, 0.45, 0.12], null, [1, 1, 0.6]))),
              ),
              l,
              { outline: !1 },
            ),
            1,
          ),
        ));
  }
  const X = new j();
  (o.handR.add(X),
    (o.weaponR = X),
    X.add(B0(f0(Np(), s.t(ks), { outline: Is }), 0.6)),
    X.add(ze(B0(f0(Op(), s.t(o5), { outline: !1 }), 0.4), 'leather', [5, 5], 0.5)),
    X.add(B0(f0(Pp(), u, { outline: !1 }), 1)),
    X.add(ye(B0(f0(Dp(), l, { outline: !1 }), 1), 'engrave', [3, 2], 0.45)),
    X.add(ye(B0(f0(Cp(), s.t(Dn), { outline: g1() }), 1), 'engrave', [2, 2], 0.3)),
    X.add(f0(Up(), F4(), { outline: !1, cast: !1 })));
  const G = Tn(new j());
  (G.position.set(0, 1.07, 0),
    X.add(G),
    G.add(ye(B0(f0(Wp(), s.t(wc), { outline: g1() }), 0.5), 'hair', [2, 1], 0.6)));
  const O = new ot();
  (O.position.set(0, Kp, 0), X.add(O), (o.anchors.weaponTip = O));
  const x0 = new ot();
  (x0.position.set(0, 0.06, 0), c.add(x0), (o.anchors.head = x0));
  let Z0 = !0,
    P = 1;
  ((o.preBake = () => {
    for (const V of [w, $, z, m, ..._]) V.scale.setScalar(1);
  }),
    o.sec.push((V, k) => {
      const y = V.time + V.seed,
        v = U4(V),
        N = V.act === 'spin' ? C4(V, 'spin', 0.1, 0.9) : 0;
      ((P += ((Z0 ? 1 : 0) - P) * (1 - Math.exp(-14 * (k || 0)))),
        Math.abs(P - (Z0 ? 1 : 0)) < 0.003 && (P = Z0 ? 1 : 0));
      const D = Math.max(1e-4, P);
      (w.scale.setScalar(D),
        $.scale.setScalar(D),
        z.scale.setScalar(D),
        _[0].scale.setScalar(D),
        _[1].scale.setScalar(D),
        m.scale.setScalar(Math.max(1e-4, 1 - P)),
        G.rotation.set(Math.sin(y * 2.3) * 0.12 + v * 0.3, 0, Math.sin(y * 1.7) * 0.1),
        Nu(R, o.spinG, 0.6, v * 0.5 + Math.sin(y * 2.1) * 0.06, Math.sin(y * 1.6) * 0.06),
        q4(
          x,
          o.spinG,
          0.8,
          0.12 + v * 1.05 + N * 0.5 + Math.sin(y * 9.5) * 0.08 * v,
          Math.sin(y * 1.1) * 0.08 + N * 0.35,
          0.1,
          V,
          0,
          1 + 1.5 * v,
        ));
    }));
  const s0 = S4(o, {
    styleObj: ip,
    radius: 1,
    holdR: !0,
    runHz: 1.4,
    stride: 0.75,
    lean: 1,
    bob: 1.1,
    kMul: 1,
    deadLift: 0.32,
    rest: up,
    opts: t,
    key: 'gn15_general',
  });
  return (
    (s0.setArmor = (V) => {
      Z0 = V !== !1;
    }),
    s0
  );
}
function Jp(t = {}) {
  return (T.begin(t), T.LV === 0 ? au('general', t) : jp(t));
}
const {
    buildBiped: Qp,
    finish: t6,
    geo: A0,
    xf: On,
    part: X0,
    sph: x1,
    gem: e6,
    sg: b0,
    sphPart: h5,
    revolve: fo,
    K: Ln,
    mirror: d5,
    basic: En,
    basicHDR: va,
    J: y1,
    outlineThin: Te,
    outlineMed: S1,
    torsoR: n6,
    hangDown: Wu,
    CI: Ya,
    TORSO_SZ: yc,
    HA: xo,
    headPt: o6,
    gl: Ct,
    ss: bt,
    olk: Wm,
    pt: Be,
    ptRaw: $s,
    lockTube: Ns,
    HAIR_UV: ur,
    shapedRevolve: Do,
    shapedSphere: B1,
    seamNormals: D2,
    tintBy: qu,
    tintRatio: s6,
    blendTo: a6,
    mergeGeometries: r6,
    ringG: c6,
    torsoStripGeo: i6,
  } = T,
  $t = Math.PI,
  Ne = $t * 2,
  ju = 0.92,
  Ju = 0.96,
  n1 = xo * ju,
  z1 = xo * Ju,
  M0 = (t, e, n) => new E(t, e, n),
  X1 = 2367548,
  f5 = 1183260,
  p5 = 13120811,
  u6 = 9314850,
  M5 = 15657180,
  l6 = 11844811,
  ys = 7097506,
  As = 4600174,
  h6 = 6275744,
  d6 = [2.3, 1.55, 0.35],
  f6 = [2.6, 0.32, 0.18],
  p6 = [1.35, 1.32, 1.25],
  M6 = [0.45, 1.6, 0.9],
  Kt = (t, e, n) => {
    const o = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return o * o * (3 - 2 * o);
  },
  m6 = (t, e, n) => (t < e ? e : t > n ? n : t),
  Ie = (t, e, n) => t + (e - t) * n,
  m5 = (t, e, n = 0.12, o = 0.85) =>
    t.act === e ? Kt(0, n, t.actT / t.actDur) * (1 - Kt(o, 1, t.actT / t.actDur)) : 0,
  b6 = (t) => Kt(0, 0.1, t) * (1 - Kt(0.62, 1, t)),
  w6 = (t) => Kt(0.3, 0.42, t);
function g6(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, Kt(0, 0.15, n) * (1 - Kt(0.8, 1, n)));
  }
  return e;
}
function b5(t, e, n, o, s) {
  const a = [];
  let c = t;
  for (let r = 0; r < n; r++) {
    const i = y1(new j());
    (r === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -o[r - 1]),
      c.add(i),
      s(i, r),
      a.push(i),
      (c = i));
  }
  return a;
}
function w5(t, e, n, o, s, a, c, r = 0, i = 1) {
  const u = c.time + c.seed;
  Wu(t[0], e, n, o, s);
  for (let l = 1; l < t.length; l++)
    t[l].rotation.set(
      a * l * 0.5 + Math.sin(u * 2.3 - l * 0.9 + r) * 0.12 * i,
      0,
      Math.sin(u * 1.7 - l * 0.8 + r) * 0.1 * i,
    );
}
const g5 = () => T.LV === 2;
function Le(t) {
  const e = t.every((o) => o.attributes.uv),
    n = t.some((o) => o.attributes.vcol);
  return r6(
    t.map((o) => {
      const s = new $0(),
        a = o.attributes.position.count;
      if (
        (s.setAttribute('position', o.attributes.position),
        o.attributes.normal || o.computeVertexNormals(),
        s.setAttribute('normal', o.attributes.normal),
        e && s.setAttribute('uv', o.attributes.uv),
        n)
      ) {
        const c = o.attributes.vcol;
        if (c && c.itemSize === 3) s.setAttribute('vcol', c);
        else {
          const r = new Float32Array(a * 3).fill(1);
          if (c)
            for (let i = 0; i < a; i++)
              for (let u = 0; u < 3; u++) r[i * 3 + u] = c.array[i * c.itemSize + u];
          s.setAttribute('vcol', new E0(r, 3));
        }
      }
      return (s.setIndex(o.index ? o.index : [...Array(a).keys()]), s);
    }),
    !1,
  );
}
function Ac(t, e, n = 1) {
  const o = fo(t, e, 0, Ne, !0);
  return (o.scale(n, 1, 1), o.rotateX($t / 2), o.computeVertexNormals(), D2(o), o);
}
function Ec(t, e, n, o, s) {
  const a = fo(
    [
      [0, -o * 0.4],
      [o, 0],
      [o * 0.55, n * 0.5],
      [0, n],
    ],
    s,
    0,
    Ne,
    !0,
  );
  return (
    a.applyQuaternion(new le().setFromUnitVectors(M0(0, 1, 0), M0(e[0], e[1], e[2]).normalize())),
    a.translate(t[0], t[1], t[2]),
    a
  );
}
function io(t, e, n, o, s = M0(0, 1, 0), a = null) {
  const r = new Xe(t, !1, 'centripetal').getSpacedPoints(n),
    i = o + 1,
    u = [],
    l = [],
    f = [],
    h = [],
    d = new E(),
    p = new E(),
    M = new E();
  let m = 0;
  for (let w = 0; w <= n; w++) {
    (w && (m += r[w].distanceTo(r[w - 1])),
      d.subVectors(r[Math.min(n, w + 1)], r[Math.max(0, w - 1)]).normalize(),
      p.crossVectors(d, s),
      p.lengthSq() < 1e-6 && p.set(1, 0, 0),
      p.normalize(),
      M.crossVectors(p, d).normalize());
    const R = w / n,
      $ = e(R),
      Y = a ? a(R) : null;
    for (let z = 0; z <= o; z++) {
      const _ = (z / o) * Ne,
        X = Math.cos(_) * $,
        G = Math.sin(_) * $;
      (u.push(r[w].x + p.x * X + M.x * G, r[w].y + p.y * X + M.y * G, r[w].z + p.z * X + M.z * G),
        l.push((z / o) * Ne * 0.05, m),
        Y && h.push(Y[0], Y[1], Y[2]));
    }
    if (w < n)
      for (let z = 0; z < o; z++) {
        const _ = w * i + z,
          X = _ + i;
        f.push(_, X, _ + 1, _ + 1, X, X + 1);
      }
  }
  d.subVectors(r[1], r[0]).normalize();
  const b = u.length / 3;
  if (
    (u.push(r[0].x - d.x * e(0) * 0.5, r[0].y - d.y * e(0) * 0.5, r[0].z - d.z * e(0) * 0.5),
    l.push(0, -0.01),
    a)
  ) {
    const w = a(0);
    h.push(w[0], w[1], w[2]);
  }
  for (let w = 0; w < o; w++) f.push(b, w + 1, w);
  d.subVectors(r[n], r[n - 1]).normalize();
  const L = u.length / 3,
    g = e(1);
  if (
    (u.push(r[n].x + d.x * g * 0.6, r[n].y + d.y * g * 0.6, r[n].z + d.z * g * 0.6), l.push(0, m + 0.01), a)
  ) {
    const w = a(1);
    h.push(w[0], w[1], w[2]);
  }
  for (let w = 0; w < o; w++) f.push(L, n * i + w, n * i + w + 1);
  const x = new $0();
  return (
    x.setAttribute('position', new W(u, 3)),
    x.setAttribute('uv', new W(l, 2)),
    a && x.setAttribute('vcol', new W(h, 3)),
    x.setIndex(f),
    x.computeVertexNormals(),
    D2(x)
  );
}
const L5 = (t, e, n) => [t[0] + (e[0] - t[0]) * n, t[1] + (e[1] - t[1]) * n, t[2] + (e[2] - t[2]) * n];
function L6(t) {
  const e = t.y / n1,
    n = t.z / z1,
    o = bt(-0.18, -1, e),
    s = bt(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.1 + 0.08 * s) * o), n > 0)) {
    const a = bt(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.19);
    ((t.z += 0.02 * a), (t.y -= 0.012 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * o * bt(0.2, -0.7, n)), t);
}
const R5 = new E();
function A1(t, e, n, o = new E()) {
  const s = t / xo,
    a = e / n1,
    c = n / z1,
    r = Math.abs(s),
    i = bt(0.3, 0.75, c);
  (o.set(t, e, n), L6(o));
  let u = 0.013 * Math.exp(-(((r - 0.55) / 0.17) ** 2) - ((a + 0.17) / 0.14) ** 2) * i;
  return (
    (u += 0.008 * Math.exp(-(((a - 0.12) / 0.08) ** 2) - (s / 0.5) ** 2) * bt(0.6, 0.9, c)),
    (u -= 0.008 * Math.exp(-(((r - 0.52) / 0.16) ** 2) - ((a + 0.47) / 0.12) ** 2) * i),
    R5.set(t / (xo * xo), e / (n1 * n1), n / (z1 * z1)).normalize(),
    o.addScaledVector(R5, u)
  );
}
const I1 = new E(),
  Br = new E(),
  Qs = new E(),
  l2 = new E(),
  Es = (t, e) => z1 * Math.sqrt(Math.max(5e-4, 1 - (t / xo) ** 2 - (e / n1) ** 2));
function _a(t, e, n = 0) {
  const s = A1(t, e, Es(t, e));
  (A1(t + 0.003, e, Es(t + 0.003, e), I1),
    A1(t - 0.003, e, Es(t - 0.003, e), Br),
    I1.sub(Br),
    A1(t, e + 0.003, Es(t, e + 0.003), Qs),
    A1(t, e - 0.003, Es(t, e - 0.003), l2),
    Qs.sub(l2));
  const a = new E().crossVectors(I1, Qs).normalize();
  return [s.addScaledVector(a, n), a];
}
function R6() {
  return A0('sp15|head', () => {
    const t = B1(g5() ? 30 : 14, g5() ? 22 : 10, (n, o, s) => A1(n * xo, o * n1, s * z1).toArray()),
      e = [-1, 1].map((n) => {
        const o = B1(b0(10, 5, 6), b0(8, 4, 4), (s, a, c) => {
          const r = bt(0, 1, a);
          let i = s * 0.026,
            u = a * 0.07 + 0.075 * r * r * (1 - 0.6 * Math.abs(c)),
            l = c * 0.05 * (1 - 0.6 * r) - 0.05 * r * r;
          return (s > 0 && (i -= 0.02 * Math.max(0, 1 - (a * a + c * c) * 1.3)), [i, u, l]);
        });
        if (n < 0) {
          o.scale(-1, 1, 1);
          const s = o.index.array;
          for (let a = 0; a < s.length; a += 3) {
            const c = s[a + 1];
            ((s[a + 1] = s[a + 2]), (s[a + 2] = c));
          }
        }
        return (
          o.rotateZ(n * -0.25),
          o.rotateY(n * -0.5),
          o.translate(n * 0.395, -0.03, -0.03),
          o.computeVertexNormals(),
          o
        );
      });
    return Le([t, ...e]);
  });
}
function x6() {
  return A0('sp15|neck', () =>
    Do(
      [
        [0.07, 0.38],
        [0.066, 0.44],
        [0.06, 0.5],
        [0.058, 0.56],
        [0, 0.6],
      ],
      b0(12, 6, 6),
      (t, e, n) => [t, e, n * 0.9 - 0.006],
    ),
  );
}
function Ke(t, e, n, o, s = 40) {
  const a = [],
    c = [],
    r = [],
    i = (d, p) => {
      const [M, m] = t(d, p, o);
      return (a.push(M.x, M.y, M.z), c.push(m.x, m.y, m.z), a.length / 3 - 1);
    };
  for (const d of e || []) {
    const p = d.p.map(([x, w]) => new er(x, w));
    let M = 0;
    for (let x = 1; x < p.length; x++) M += p[x].distanceTo(p[x - 1]);
    const m = Math.max(d.lin ? p.length - 1 : 2, Math.round(b0(s, 10, 16) * M)),
      b = [];
    if (d.lin) {
      const x = Math.max(1, Math.round(m / (p.length - 1)));
      for (let w = 0; w < p.length - 1; w++)
        for (let R = 0; R < x; R++) b.push(p[w].clone().lerp(p[w + 1], R / x));
      b.push(p[p.length - 1].clone());
    } else b.push(...new Yl(p).getSpacedPoints(m));
    const L = b.length - 1,
      g = a.length / 3;
    for (let x = 0; x <= L; x++) {
      const w = x / L,
        R = b[Math.max(0, x - 1)],
        $ = b[Math.min(L, x + 1)],
        Y = $.x - R.x,
        z = $.y - R.y,
        _ = Math.hypot(Y, z) || 1;
      let X = (d.w[0] + (d.w[1] - d.w[0]) * w) * (0.55 + 0.45 * Kt(0, 0.18, w));
      d.tip !== !1 && (X *= 1 - Kt(0.75, 1, w) * 0.85);
      const G = ((-z / _) * X) / 2,
        O = ((Y / _) * X) / 2;
      if ((i(b[x].x - G, b[x].y - O), i(b[x].x + G, b[x].y + O), x)) {
        const x0 = g + x * 2;
        r.push(x0 - 2, x0 - 1, x0, x0 - 1, x0 + 1, x0);
      }
    }
  }
  for (const d of n || []) {
    const p = a.length / 3,
      M = d.up.length - 1;
    for (let m = 0; m <= M; m++) (i(d.lo[m][0], d.lo[m][1]), i(d.up[m][0], d.up[m][1]));
    for (let m = 1; m <= M; m++) {
      const b = p + m * 2;
      r.push(b - 2, b, b - 1, b - 1, b, b + 1);
    }
  }
  const u = new $0();
  (u.setAttribute('position', new W(a, 3)), u.setAttribute('normal', new W(c, 3)), u.setIndex(r));
  const l = u.attributes.position,
    f = u.attributes.normal,
    h = u.index.array;
  for (let d = 0; d < h.length; d += 3)
    if (
      (I1.fromBufferAttribute(l, h[d + 1]).sub(Br.fromBufferAttribute(l, h[d])),
      Qs.fromBufferAttribute(l, h[d + 2]).sub(Br),
      I1.cross(Qs),
      I1.dot(l2.fromBufferAttribute(f, h[d])) < 0)
    ) {
      const p = h[d + 1];
      ((h[d + 1] = h[d + 2]), (h[d + 2] = p));
    }
  return u;
}
function k1(t, e, n, o, s, a = 1, c = 0.42) {
  const r = [],
    i = [],
    u = (t[0] + e[0]) / 2,
    l = (t[1] + e[1]) / 2,
    f = e[0] - t[0],
    h = e[1] - t[1],
    d = Math.hypot(f, h),
    p = -h / d,
    M = f / d;
  for (let m = 0; m <= s; m++) {
    const b = m / s,
      L = b < c ? (0.5 * b) / c : 0.5 + (0.5 * (b - c)) / (1 - c),
      g = Math.pow(Math.sin($t * L), 0.75),
      x = t[0] + f * b,
      w = t[1] + h * b;
    (r.push([u + (x + p * n * g - u) * a, l + (w + M * n * g - l) * a]),
      i.push([u + (x - p * o * Math.sin($t * b) - u) * a, l + (w - M * o * Math.sin($t * b) - l) * a]));
  }
  return { up: r, lo: i };
}
function Vs(t, e) {
  return (e.updateMatrix(), t.applyMatrix4(new i1().copy(e.matrix).invert()));
}
function Qu(t, e, n) {
  const o = xo * Math.cos(e) * Math.sin(t),
    s = n1 * Math.sin(e),
    a = o6(o, s, n, Math.cos(t) < 0);
  return M0(a[0], a[1], a[2]);
}
function Ha(t, e, n, o, s, a = 0.15, c = []) {
  return Ns(
    [...t.map(([r, i, u]) => Qu(r, i, u)), ...c],
    (r) => e * (1 - (1 - a) * Math.pow(r, 1.3)) * (0.75 + 0.25 * Math.min(1, r * 5)),
    (r) => n * (1 - 0.65 * r),
    o,
    s,
    void 0,
    ur(e, n),
  );
}
const S6 = (t) => t.map(([e, n, o]) => [-e, n, o]),
  Vc = (t, e = 2) =>
    qu(t, (n, o, s) => {
      const a = Math.atan2(Math.hypot(n, s + 0.03), o - 0.05),
        c = bt(0.42, 0.52, a) * bt(0.86, 0.76, a),
        r = 1 + e * c;
      return [r * 1.02, r, r * 0.96];
    }),
  ta = [0.26, 0.15, 0.3];
function za(t, e, n) {
  const o = bt(0.1, 1, n),
    s = Math.atan2(t, n),
    a = bt(0.05, 0.6, e);
  let c = t * ta[0] * (1 - 0.16 * o),
    r = e * ta[1],
    i = n * ta[2];
  const u =
    Math.pow(Math.max(0, Math.cos((Math.abs(s) - 0.98) * 4.6)), 6) *
    a *
    bt(-0.95, -0.2, n) *
    bt(0.95, 0.2, n);
  return (
    (r -= 0.018 * u),
    (r -= 0.018 * Math.exp(-((t * t + (n + 0.15) ** 2) / 0.025)) * a),
    (r += 0.045 * Math.exp(-(((n - 0.62) / 0.3) ** 2) - (t / 0.55) ** 2) * a),
    e < 0 && (r *= 0.8),
    [c, r, i]
  );
}
const ea = [0.47, 0.38, 0.52];
function x5(t, e, n) {
  const o = bt(0.05, -1, n),
    s = bt(0.4, 1, n);
  let a = t * ea[0] * (1 - 0.24 * o),
    c = e * ea[1] * (1 - 0.18 * o),
    r = n * ea[2] * (1 - 0.06 * s);
  return ((c += 0.035 * bt(0.1, 1, e) * bt(-0.7, 0.1, n)), [a, c, r]);
}
const Gc = new E(),
  S5 = new E(),
  Tc = new E(),
  X5 = new E();
function Ia(t, e, n) {
  const o = e.clone().normalize(),
    s = 0.004,
    a = Math.abs(o.y) < 0.9 ? M0(0, 1, 0).cross(o).normalize() : M0(1, 0, 0).cross(o).normalize(),
    c = o.clone().cross(a),
    r = (l, f) => f.fromArray(t(...l.clone().normalize().toArray())),
    i = r(o, new E());
  (r(o.clone().addScaledVector(a, s), Gc),
    r(o.clone().addScaledVector(a, -s), S5),
    Gc.sub(S5),
    r(o.clone().addScaledVector(c, s), Tc),
    r(o.clone().addScaledVector(c, -s), X5),
    Tc.sub(X5));
  const u = new E().crossVectors(Gc, Tc).normalize();
  return (u.dot(o) < 0 && u.negate(), [i.addScaledVector(u, n), u]);
}
const k5 = (t, e) => M0(t, Math.sqrt(Math.max(0.02, 1 - t * t - e * e)), -e),
  X6 = Ln({
    BX: 0.12,
    BY: 0,
    HX: -0.12,
    TX: 0.04,
    SRX: -0.75,
    SRZ: 0.42,
    ERX: -1.25,
    SLX: -0.55,
    SLZ: 0.5,
    ELX: -1.35,
  }),
  $5 = Ln({ SRX: -2.5, SRZ: 0.9, ERX: -1.1, TY: -0.5, HY: 0.3, BX: -0.05, SLX: -0.6, SLZ: 0.5, ELX: -1.3 }),
  y5 = Ln({ SRX: -1.25, SRZ: -0.2, ERX: -0.1, TY: 0.55, HY: -0.4, BX: 0.4, SLX: -0.3, SLZ: 0.7, ELX: -1.2 }),
  k6 = {
    atk: [$5, y5],
    atk2: [d5($5), d5(y5)],
    cast: Ln({
      SRX: -1.45,
      SRZ: 0.5,
      ERX: -0.15,
      TY: 0.2,
      HY: -0.2,
      BX: 0.22,
      SLX: -0.4,
      SLZ: 0.75,
      ELX: -1,
      HX: -0.1,
    }),
    castUp: [
      Ln({
        SRX: -2.7,
        SLX: -2.7,
        SRZ: 0.75,
        SLZ: 0.75,
        ERX: -0.6,
        ELX: -0.6,
        HX: -0.35,
        BX: -0.15,
        TX: -0.1,
      }),
      Ln({ SRX: -1.2, SLX: -1.2, SRZ: 0.35, SLZ: 0.35, ERX: -0.2, ELX: -0.2, BX: 0.55, TX: 0.12, HX: -0.15 }),
    ],
    spin: Ln({ SRX: -0.2, SLX: -0.2, SRZ: 1.4, SLZ: 1.4, ERX: -0.3, ELX: -0.3, BX: 0.05, HX: 0 }),
    dash: Ln({ BX: 0.55, HX: -0.45, SRX: -2, SLX: -2, SRZ: 0.35, SLZ: 0.35, ERX: -0.25, ELX: -0.25 }),
    hit: Ln({
      BX: -0.3,
      HX: -0.3,
      TX: -0.12,
      SRZ: 0.75,
      SLZ: 0.75,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -1.2,
      ELX: -1.2,
    }),
  },
  $6 = Ln({
    BY: 0,
    BX: 0.5,
    BYAW: 0,
    BZ: 0.1,
    BF: 0,
    TX: 0.15,
    TY: 0,
    TZ: 0,
    HX: 0.35,
    HY: 0.35,
    HZ: 0.1,
    SRX: -0.25,
    SLX: -0.35,
    SRZ: 0.35,
    SLZ: 0.45,
    SRY: 0,
    SLY: 0,
    ERX: -0.3,
    ELX: -0.4,
  });
function y6(t) {
  const e = T.LV,
    n = e === 2,
    o = 15920356,
    s = 3422586,
    a = 4870036,
    c = 13225947,
    r = 1.55,
    i = 0.92,
    u = 0.32,
    l = [0.13, 0.14],
    f = Qp({
      scale: r,
      tw: i,
      top: ys,
      arms: { upper: ys, shoulder: ys, forearm: o, hand: o, thick: 0.98 },
      face: { none: !0, skin: o },
      headGeo: R6,
    }),
    { M: h, torso: d, head: p, rig: M } = f;
  h.t(X1);
  const m = h.t(M5),
    b = h.t(h6),
    L = h.t(o),
    g = h.t(p5),
    x = 3.2;
  for (const S of d.children) S.isMesh && Be(S, 'brocade', x, 0.35);
  d.add(
    Ct(
      a6(X0(x6(), L, { outline: !1 }), f.neck, (S, B) => bt(0.43, 0.53, B)),
      0.35,
    ),
  );
  const w = (S, B, K) => _a(S, B, K),
    R = [0.075, -0.052],
    $ = [0.235, -0.012],
    Y = 0.04,
    z = 0.026;
  f.eyes = [];
  for (const S of [-1, 1]) {
    const B = new j(),
      K = [(S * (R[0] + $[0])) / 2, (R[1] + $[1]) / 2 + 0.004],
      [Q, p0] = _a(K[0], K[1], 0);
    (B.position.copy(Q), B.quaternion.setFromUnitVectors(M0(0, 0, 1), p0), p.add(B), f.eyes.push(B));
    const O0 = [S * R[0], R[1]],
      u0 = [S * $[0], $[1]],
      g0 = b0(14, 5, 7),
      J0 = k1(O0, u0, Y, z, g0, 1.22),
      St = k1(O0, u0, Y, z, g0, 0.9),
      gt = k1(O0, u0, Y, z, g0, 1),
      at = 'sp15|eye' + S;
    (B.add(
      X0(
        A0(at + 's', () => Vs(Ke(w, [], [J0], 0.002), B)),
        En(2757680),
        { outline: !1 },
      ),
    ),
      B.add(
        X0(
          A0(at + 'i', () => Vs(Ke(w, [], [St], 0.0045), B)),
          va(...f6),
          { outline: !1, cast: !1 },
        ),
      ));
    const ht = [(S * (R[0] + $[0])) / 2 + S * 0.004, (R[1] + $[1]) / 2 + 0.006];
    (B.add(
      X0(
        A0(at + 'p', () =>
          Vs(
            Ke(
              w,
              [],
              [k1([ht[0], ht[1] - 0.036], [ht[0], ht[1] + 0.032], 0.009, 0.009, b0(8, 3, 4))],
              0.0065,
            ),
            B,
          ),
        ),
        En(1705996),
        { outline: !1 },
      ),
    ),
      n &&
        B.add(
          X0(
            A0(at + 'g', () =>
              Vs(
                Ke(
                  w,
                  [
                    {
                      p: [
                        [ht[0] - S * 0.022, ht[1] + 0.016],
                        [ht[0] - S * 0.012, ht[1] + 0.02],
                      ],
                      w: [0.012, 0.01],
                      tip: !1,
                    },
                  ],
                  [],
                  0.0075,
                ),
                B,
              ),
            ),
            En(16777215),
            { outline: !1 },
          ),
        ));
    const jt = gt.up.slice(1),
      e0 = u0[0] + S * 0.05,
      h0 = u0[1] + 0.034;
    B.add(
      X0(
        A0(at + 'l', () =>
          Vs(
            Ke(
              w,
              [
                {
                  p: [...jt.filter((Bt, fe) => fe % 2 === 0 || fe === jt.length - 1), [e0, h0]],
                  w: [0.012, 0.022],
                },
                {
                  p: gt.lo.slice(Math.floor(g0 * 0.45)).filter((Bt, fe) => fe % 2 === 0),
                  w: [0.004, 0.008],
                  tip: !1,
                },
              ],
              [],
              0.008,
              60,
            ),
            B,
          ),
        ),
        En(f5),
        { outline: !1 },
      ),
    );
  }
  (p.add(
    X0(
      A0('sp15|faceInk', () =>
        Ke(
          w,
          [
            ...[-1, 1].map((S) => ({
              p: [
                [S * 0.06, 0.07],
                [S * 0.14, 0.098],
                [S * 0.22, 0.112],
                [S * 0.28, 0.1],
              ],
              w: [0.022, 0.012],
            })),
            ...[-1, 1].flatMap((S) => [
              {
                p: [
                  [S * 0.265, 0.035],
                  [S * 0.3, 0.085],
                  [S * 0.33, 0.115],
                  [S * 0.36, 0.18],
                ],
                w: [0.012, 0.008],
                lin: !0,
              },
              {
                p: [
                  [S * 0.26, -0.065],
                  [S * 0.3, -0.08],
                  [S * 0.325, -0.125],
                  [S * 0.355, -0.16],
                ],
                w: [0.011, 0.007],
                lin: !0,
              },
            ]),
          ],
          [],
          0.005,
        ),
      ),
      En(X1),
      { outline: !1 },
    ),
  ),
    p.add(
      Ct(
        X0(
          A0('sp15|nose', () => {
            const S = B1(b0(10, 5, 6), b0(8, 4, 5), (p0, O0, u0) => {
                const g0 = bt(0.2, -1, O0);
                return [p0 * 0.017 * (0.6 + 0.6 * g0), O0 * 0.04, Math.max(-0.004, u0 * 0.012 + 0.012 * g0)];
              }),
              [B, K] = _a(0, -0.112, -0.003),
              Q = new ot();
            return (
              Q.position.copy(B),
              Q.quaternion.setFromUnitVectors(M0(0, 0, 1), K),
              Q.updateMatrix(),
              S.applyMatrix4(Q.matrix)
            );
          }),
          L,
          { outline: !1 },
        ),
        0.35,
      ),
    ));
  const _ = 0.042,
    X = -0.192,
    G = (S) =>
      [...Array(b0(12, 6, 6) + 1).keys()].map((B, K, Q) => {
        const p0 = -_ + (2 * _ * B) / (Q.length - 1);
        return [p0, X + S(p0)];
      }),
    O = (S) =>
      0.016 * Math.pow(Math.max(0, 1 - (S / _) ** 2), 0.8) * (1 - 0.45 * Math.exp(-((S / 0.009) ** 2))),
    x0 = (S) => -0.019 * Math.pow(Math.max(0, 1 - (S / (_ * 0.92)) ** 2), 0.7);
  (p.add(
    X0(
      A0('sp15|lipU', () => Ke(w, [], [{ up: G(O), lo: G(() => 0) }], 0.004)),
      h.t(u6),
      { outline: !1 },
    ),
  ),
    p.add(
      Ct(
        X0(
          A0('sp15|lipL', () => Ke(w, [], [{ up: G(() => 0), lo: G(x0) }], 0.0045)),
          g,
          { outline: !1 },
        ),
        0.5,
      ),
    ),
    p.add(
      X0(
        A0('sp15|lipLine', () =>
          Ke(
            w,
            [
              {
                p: [
                  [-_ * 1.08, X + 0.003],
                  [0, X - 0.001],
                  [_ * 1.08, X + 0.003],
                ],
                w: [0.007, 0.006],
              },
            ],
            [],
            0.0055,
          ),
        ),
        En(3804180),
        { outline: !1 },
      ),
    ),
    p.add(
      Ct(
        X0(
          A0('sp15|fangs', () =>
            Le(
              [-1, 1].map((S) => {
                const [B, K] = _a(S * 0.024, X - 0.002, 0.002);
                return Ec(B.toArray(), [S * 0.08 + K.x * 0.35, -1, K.z * 0.35], 0.034, 0.0085, b0(6, 4, 4));
              }),
            ),
          ),
          m,
          { outline: !1 },
        ),
        0.5,
      ),
    ));
  const Z0 = (S) => [
      [S * 0.15, 0.26, 0.2],
      [S * 0.2, 0.41, 0.24],
      [S * 0.215, 0.53, 0.31],
      [S * 0.18, 0.6, 0.42],
      [S * 0.12, 0.575, 0.52],
      [S * 0.085, 0.49, 0.57],
    ],
    P = s6(X1, M5);
  p.add(
    Be(
      Ct(
        X0(
          A0('sp15|horns', () =>
            Le(
              [-1, 1].map((S) =>
                io(
                  Z0(S).map((B) => M0(...B)),
                  (B) => {
                    const K = 0.04 * Math.pow(1 - B, 1.25) + 0.004,
                      Q = B < 0.45 ? Math.pow(Math.max(0, Math.sin(B * $t * 9)), 3) * 0.16 : 0;
                    return K * (1 + Q + 0.15 * bt(0.1, 0, B));
                  },
                  b0(18, 6, 6),
                  b0(7, 4, 4),
                  M0(S, 0, 0),
                  (B) => L5([1, 1, 1], P, bt(0.42, 0.62, B)),
                ),
              ),
            ),
          ),
          m,
          { outline: Te },
        ),
        0.5,
      ),
      'wood',
      [8, 3],
      0.3,
    ),
  );
  const s0 = h.t(s),
    V = (S) => $s(Ct(S, 0.5), 'hair', [4, 1.5], 0.6);
  (p.add(
    V(
      X0(
        A0('sp15|hair', () => {
          const S = b0(9, 4, 5),
            B = b0(6, 4, 4),
            K = [];
          K.push(
            On(
              h5(0.452, 24, 10, 0, Ne, 0, $t * 0.56, 10, 3, 14, 5),
              [0, 0.01, -0.01],
              [-0.76, 0, 0],
              [1, ju, Ju],
            ),
          );
          const Q = [];
          (Q.push([
            [
              [0.05, 1.28, 0.028],
              [0.2, 0.98, 0.032],
              [0.4, 0.7, 0.032],
              [0.62, 0.45, 0.028],
              [0.84, 0.24, 0.02],
            ],
            0.22,
            0.052,
            0.25,
          ]),
            n &&
              Q.push([
                [
                  [0.72, 0.52, 0.018],
                  [0.98, 0.88, 0.024],
                  [1.45, 1.15, 0.022],
                  [2, 1.3, 0.016],
                ],
                0.32,
                0.042,
                0.4,
              ]),
            n &&
              Q.push([
                [
                  [1.3, 1.02, 0.026],
                  [1.68, 0.45, 0.028],
                  [1.95, -0.18, 0.022],
                  [2.25, -0.5, 0.016],
                ],
                0.3,
                0.046,
                0.3,
              ]));
          for (const [p0, O0, u0, g0] of Q)
            (K.push(Ha(p0, O0, u0, S, B, g0)), K.push(Ha(S6(p0), O0, u0, S, B, g0)));
          for (const p0 of [-1, 1]) {
            const O0 = p0 * 1.02,
              u0 = Qu(p0 * 1.2, -0.55, 0.03);
            K.push(
              Ha(
                [
                  [O0, 0.72, 0.026],
                  [p0 * 1.12, 0.3, 0.03],
                  [p0 * 1.18, -0.12, 0.03],
                ],
                0.17,
                0.05,
                b0(10, 4, 5),
                B,
                0.2,
                [
                  u0,
                  u0.clone().add(M0(-p0 * 0.012, -0.1, 0.03)),
                  u0.clone().add(M0(-p0 * 0.035, -0.16, 0.06)),
                ],
              ),
            );
          }
          if (n)
            for (const p0 of [$t - 0.38, $t + 0.38])
              K.push(
                Ha(
                  [
                    [p0, 1, 0.018],
                    [p0, 0.45, 0.02],
                    [p0 * 0.98 + $t * 0.02, -0.05, 0.016],
                    [$t, -0.3, 0.012],
                  ],
                  n ? 0.36 : 0.5,
                  0.045,
                  S,
                  B,
                  0.3,
                ),
              );
          return Vc(Le(K));
        }),
        s0,
        { outline: S1 },
      ),
    ),
  ),
    p.add(
      V(
        X0(
          A0('sp15|bun', () => {
            if (!n)
              return On(
                h5(0.12, 6, 4, 0, Ne, 0, $t, 6, 3, 6, 4),
                [0, 0.3, -0.3],
                [0.9, 0, 0],
                [1.25, 0.8, 0.85],
              );
            const S = M0(0, 0.29, -0.31),
              B = [];
            for (let K = 0; K <= 24; K++) {
              const Q = K / 24,
                p0 = Q * Ne * 2.1 + 0.4,
                O0 = 0.135 * (1 - 0.8 * Q);
              B.push(
                M0(
                  S.x + Math.cos(p0) * O0 * 1.15,
                  S.y + Math.sin(p0) * O0 * 0.75,
                  S.z - 0.03 - 0.09 * Math.sin(Q * $t * 0.5) + 0.04 * (1 - Q) * Math.max(0, Math.sin(p0)),
                ),
              );
            }
            return Ns(
              B,
              (K) => 0.075 * (1 - 0.45 * K),
              (K) => 0.06 * (1 - 0.3 * K),
              22,
              5,
              M0(S.x, S.y, S.z + 0.12),
              ur(0.075, 0.06),
            );
          }),
          s0,
          { outline: Te },
        ),
      ),
    ));
  const k = (S) => M0(S * 0.215, 0.53, -0.085),
    y = (S) => {
      const B = k(S),
        K = [],
        Q = 0.125,
        p0 = S * 0.38;
      for (let O0 = 0; O0 <= 18; O0++) {
        const u0 = -$t / 2 + S * (O0 / 18) * Ne * 0.97,
          g0 = Math.sin(u0) * Q,
          J0 = Math.cos(u0) * Q;
        K.push(M0(B.x + Math.sin(p0) * g0 * 0.9, B.y + Math.cos(p0) * g0, B.z + J0));
      }
      return K;
    };
  (p.add(
    V(
      X0(
        A0('sp15|rings', () =>
          Vc(
            Le(
              [-1, 1].map((S) =>
                Ns(
                  y(S),
                  (B) => 0.105 * (1 - 0.35 * bt(0.85, 1, B)),
                  (B) => 0.072 * (1 - 0.4 * bt(0.85, 1, B)),
                  b0(20, 6, 9),
                  b0(7, 4, 4),
                  k(S),
                  ur(0.105, 0.072),
                ),
              ),
            ),
            0.9,
          ),
        ),
        s0,
        { outline: S1 },
      ),
    ),
  ),
    p.add(
      Be(
        Ct(
          X0(
            A0('sp15|ties', () =>
              Le(
                [-1, 1].map((S) => {
                  const B = k(S),
                    K = S * 0.38,
                    Q = M0(B.x - Math.sin(K) * 0.125 * 0.9, B.y - Math.cos(K) * 0.125, B.z),
                    p0 = new be(0.06, 0.018, b0(4, 3, 3), b0(12, 6, 7));
                  return (
                    p0.scale(1, 1, 1.25),
                    p0.rotateX($t / 2),
                    p0.rotateZ(K),
                    p0.translate(Q.x, Q.y + 0.02, Q.z),
                    p0
                  );
                }),
              ),
            ),
            g,
            { outline: n ? Te : !1 },
          ),
          0.5,
        ),
        'silk',
        3,
        0.5,
      ),
    ),
    p.add(
      Ct(
        X0(
          A0('sp15|pins', () =>
            Le(
              [-1, 1].flatMap((S) => {
                const B = M0(S * 0.05, 0.43, -0.11),
                  K = M0(S * 0.37, 0.57, -0.06);
                return [
                  io(
                    [B, B.clone().lerp(K, 0.5), K],
                    (Q) => 0.014 * (1 - 0.3 * Q),
                    3,
                    b0(6, 4, 4),
                    M0(0, 0, 1),
                  ),
                  On(x1(0.03, n ? 8 : 6, n ? 6 : 4), [K.x + S * 0.02, K.y + 0.008, K.z]),
                  ...(n
                    ? [
                        On(x1(0.016, 6, 4), [K.x + S * 0.02, K.y - 0.05, K.z + 0.005]),
                        io(
                          [M0(K.x + S * 0.02, K.y - 0.02, K.z), M0(K.x + S * 0.02, K.y - 0.04, K.z + 0.003)],
                          () => 0.005,
                          1,
                          4,
                          M0(0, 0, 1),
                        ),
                      ]
                    : []),
                ];
              }),
            ),
          ),
          b,
          { outline: !1 },
        ),
        1,
      ),
    ));
  const v = n ? 3 : 2,
    N = b5(p, [0, 0.12, -0.36], v, [0.24, 0.24], (S, B) => {
      S.add(
        V(
          X0(
            A0('sp15|tail' + B, () => {
              const K = 0.3 - B * 0.06,
                Q = B === v - 1,
                p0 = b0(6, 3, 4),
                O0 = b0(6, 4, 4),
                u0 = (g0, J0, St) =>
                  Ns(
                    [M0(g0 * 0.5, 0.03, 0), M0(g0 * 0.8, -0.12, -0.01 + St), M0(g0, Q ? -0.3 : -0.28, St)],
                    (gt) => J0 * (1 - (Q ? (n ? 0.85 : 0.55) : 0.3) * Math.pow(gt, 1.5)),
                    (gt) => 0.075 * (1 - 0.4 * gt),
                    p0,
                    O0,
                    M0(0, -0.12, 0.3),
                    ur(J0, 0.07),
                  );
              return Vc(Le(n ? [u0(-0.045, K * 0.55, 0), u0(0.05, K * 0.5, 0.01)] : [u0(0, K * 1, 0)]), 0.5);
            }),
            h.t(B % 2 ? a : s),
            { outline: Te },
          ),
        ),
      );
    });
  (d.add(
    $s(
      X0(c6(0.14, 0.026, 6, 20, 8), m, {
        pos: [0, 0.448, 0],
        rot: [$t / 2 + 0.25, 0, 0],
        scale: [1, 0.92, 1],
      }),
      'border',
      [8, 1],
      0.6,
      As,
    ),
  ),
    d.add(
      $s(
        X0(
          i6(
            'sp15collar',
            i,
            [
              [
                [0.95, 0.468],
                [0.35, 0.41],
                [-0.15, 0.33],
                [-0.55, 0.24],
                [-0.85, 0.15],
              ],
              [
                [-0.95, 0.468],
                [-0.42, 0.405],
                [-0.14, 0.35],
              ],
            ],
            0.055,
          ),
          m,
          { outline: !1 },
        ),
        'border',
        [9, 1],
        0.6,
        As,
      ),
    ));
  const D = 0.055,
    r0 = n6(D, i) / Math.cos($t / (n ? 22 : 12)) + 0.006;
  d.add(
    Be(
      Ct(
        X0(
          A0('sp15|sash', () => {
            const S = fo(
              [
                [r0 - 0.004, D - 0.05],
                [r0 + 0.01, D - 0.045],
                [r0 + 0.016, D],
                [r0 + 0.01, D + 0.045],
                [r0 - 0.004, D + 0.05],
              ],
              b0(26, 10, 12),
              0,
              Ne,
              !0,
            );
            return (S.scale(1, 1, yc), S.computeVertexNormals(), D2(S));
          }),
          g,
          { outline: Te },
        ),
        0.5,
      ),
      'silk',
      4,
      0.5,
    ),
  );
  const S0 = [0.06, D + 0.005, r0 * yc + 0.02];
  d.add(
    Be(
      Ct(
        X0(
          A0('sp15|knot', () =>
            Le([
              On(x1(0.042, n ? 10 : 7, n ? 6 : 5), S0, null, [1.1, 0.85, 0.7]),
              ...(n ? [-1, 1] : []).map((S) => {
                const B = [];
                for (let K = 0; K <= 8; K++) {
                  const Q = (K / 8) * Ne;
                  B.push(
                    M0(
                      S0[0] + S * (0.045 + 0.045 * (1 - Math.cos(Q)) * 0.6),
                      S0[1] + Math.sin(Q) * 0.035,
                      S0[2] - 0.005,
                    ),
                  );
                }
                return Ns(
                  B,
                  () => 0.04,
                  () => 0.016,
                  b0(10, 4, 5),
                  b0(5, 3, 3),
                  M0(S0[0] + S * 0.08, S0[1], S0[2] - 0.05),
                  0.1,
                );
              }),
            ]),
          ),
          g,
          { outline: Te },
        ),
        0.5,
      ),
      'silk',
      4,
      0.5,
    ),
  );
  const A = [-1, 1].map((S) =>
      b5(d, [S0[0] + S * 0.03, S0[1] - 0.02, S0[2] - 0.005], 2, [0.12], (B, K) => {
        B.add(
          Be(
            Ct(
              X0(
                A0('sp15|sashTail' + K, () => {
                  const Q = 0.07 - K * 0.012,
                    p0 = 0.13,
                    O0 = b0(4, 2, 2),
                    u0 = 3,
                    g0 = [],
                    J0 = [],
                    St = [];
                  for (let at = 0; at <= O0; at++)
                    for (let ht = 0; ht <= u0; ht++) {
                      const jt = ht / u0 - 0.5,
                        e0 = at / O0,
                        h0 = Q * (K ? 1 - 0.5 * e0 : 1),
                        Bt = K ? 0.04 * (1 - Math.abs(jt) * 2) * e0 * e0 : 0;
                      (g0.push(jt * h0, -e0 * p0 - Bt, -0.012 * Math.cos(jt * $t) + 0.004),
                        St.push(jt * h0, e0 * p0));
                    }
                  for (let at = 0; at < O0; at++)
                    for (let ht = 0; ht < u0; ht++) {
                      const jt = at * (u0 + 1) + ht,
                        e0 = jt + u0 + 1;
                      J0.push(jt, e0, jt + 1, jt + 1, e0, e0 + 1);
                    }
                  const gt = new $0();
                  return (
                    gt.setAttribute('position', new W(g0, 3)),
                    gt.setAttribute('uv', new W(St, 2)),
                    gt.setIndex(J0),
                    gt.computeVertexNormals(),
                    gt
                  );
                }),
                h.t(p5, { side: xe }),
                { outline: Te },
              ),
              0.5,
            ),
            'silk',
            4,
            0.5,
          ),
        );
      }),
    ),
    Z = y1(new j());
  (Z.position.set(S0[0] - 0.005, S0[1] - 0.035, S0[2] + 0.01),
    d.add(Z),
    Z.add(
      Ct(
        X0(
          A0('sp15|dropCap', () =>
            Le([
              io([M0(0, 0, 0), M0(0, -0.05, 0.004)], () => 0.006, 2, 4, M0(0, 0, 1)),
              fo(
                [
                  [0, -0.09],
                  [0.026, -0.082],
                  [0.03, -0.072],
                  [0.02, -0.058],
                  [0, -0.05],
                ],
                b0(10, 5, 6),
                0,
                Ne,
                !0,
              ),
            ]),
          ),
          b,
          { outline: !1 },
        ),
        1,
      ),
    ),
    Z.add(
      X0(
        A0('sp15|drop', () =>
          fo(
            [
              [0, -0.15],
              [0.016, -0.138],
              [0.029, -0.115],
              [0.03, -0.098],
              [0.022, -0.084],
              [0, -0.078],
            ],
            b0(12, 5, 6),
          ),
        ),
        va(...M6),
        { outline: !1, cast: !1 },
      ),
    ));
  const I = (S) => 0.28 * i + (0.47 - 0.28) * i * bt(0, -0.215, S) ** 0.8,
    c0 = (S, B, K) => {
      const Q = Math.atan2(S, K),
        p0 = 1 + 0.05 * Math.sin(Q * 8 + 0.4) * bt(-0.02, -0.2, B);
      return [S * p0, B, K * p0];
    },
    y0 = new j();
  (y0.position.set(0, 0.05, 0),
    y0.scale.set(1, 1, yc),
    M.add(y0),
    (f.skirt = y0),
    y0.add(
      Be(
        X0(
          A0('sp15|skirt', () =>
            Do(
              [
                [I(-0.19) + 0.004, -0.19],
                [I(-0.15), -0.15],
                [I(-0.1), -0.1],
                [I(-0.05), -0.05],
                [I(0) - 0.01, 0],
                [0.2, 0.04],
              ].map(([S, B]) => [S, B]),
              b0(32, 12, 10),
              c0,
              !0,
            ),
          ),
          h.t(As),
          { outline: S1 },
        ),
        'brocade',
        x,
        0.35,
      ),
    ),
    y0.add(
      $s(
        X0(
          A0('sp15|hem', () => {
            const S = I(-0.215),
              B = [
                [S - 0.04, -0.2],
                [S - 0.026, -0.222],
                [S - 0.006, -0.228],
                [S + 0.008, -0.22],
                [S + 0.01, -0.205],
                [I(-0.185) + 0.009, -0.18],
                [I(-0.17) + 0.002, -0.17],
              ];
            return Do(n ? B : [B[0], B[2], B[4], B[6]], b0(32, 12, 10), c0, !0);
          }),
          m,
          { outline: S1 },
        ),
        'border',
        [14, 1],
        0.6,
        As,
      ),
    ),
    y0.add(
      X0(
        A0('sp15|skirtUnder', () =>
          Do(
            [
              [0, -0.12],
              [0.2, -0.16],
              [I(-0.215) - 0.035, -0.205],
            ],
            b0(32, 12, 10),
            c0,
          ),
        ),
        h.t(2759744),
        { outline: !1 },
      ),
    ));
  const st = [
      [0.136, -0.19],
      [0.136, -0.178],
      [0.12, -0.14],
      [0.098, -0.1],
      [0.08, -0.065],
      [0.07, -0.04],
      [0.04, 0],
      [0, 0.03],
    ],
    pt = [
      [0.07, -0.07],
      [0.09, -0.11],
      [0.112, -0.15],
      [0.126, -0.185],
    ],
    Rt = (S, B, K) => {
      const Q = Math.atan2(S, K),
        p0 = 1 + 0.06 * Math.sin(Q * 5 + 0.6) * bt(-0.08, -0.18, B);
      return [S * p0, B - (K < 0 ? 0.012 * bt(-0.1, -0.18, B) : 0), K * p0];
    };
  for (const S of [f.shR, f.shL])
    (S.add(
      Be(
        X0(
          A0('sp15|sleeve', () =>
            Do(n ? st : st.filter((B, K) => K % 2 === 0 || K === 7), b0(16, 8, 9), Rt, !0),
          ),
          h.t(ys),
          { outline: Te },
        ),
        'brocade',
        x,
        0.35,
      ),
    ),
      S.add(
        Be(
          X0(
            A0('sp15|sleeveIn', () => Do(n ? pt : [pt[0], pt[3]], b0(16, 8, 9), Rt, !0)),
            h.t(3022920),
            { outline: !1 },
          ),
          'silk',
          3,
          0.3,
        ),
      ),
      S.add(
        $s(
          X0(
            A0('sp15|sleeveHem', () =>
              Do(
                n
                  ? [
                      [0.126, -0.183],
                      [0.132, -0.2],
                      [0.142, -0.198],
                      [0.146, -0.186],
                      [0.14, -0.172],
                    ]
                  : [
                      [0.126, -0.183],
                      [0.137, -0.201],
                      [0.144, -0.175],
                    ],
                b0(16, 8, 9),
                Rt,
                !0,
              ),
            ),
            m,
            { outline: !1 },
          ),
          'border',
          [7, 1],
          0.6,
          As,
        ),
      ));
  const W0 = A0('sp15|armInk', () =>
    Ke(
      (S, B, K) => {
        const Q = 0.055 + K;
        return [M0(Math.sin(S) * Q, B, Math.cos(S) * Q), M0(Math.sin(S), 0, Math.cos(S))];
      },
      [
        {
          p: [
            [0.2, -0.02],
            [0.6, -0.05],
            [0.4, -0.095],
            [0.8, -0.125],
          ],
          w: [0.018, 0.008],
          lin: !0,
        },
        {
          p: [
            [$t + 0.2, -0.03],
            [$t + 0.6, -0.07],
            [$t + 0.3, -0.115],
          ],
          w: [0.016, 0.006],
          lin: !0,
        },
      ],
      [],
      0.004,
      3,
    ),
  );
  for (const S of [f.elR, f.elL]) S.add(X0(W0, En(X1), { outline: !1 }));
  for (const S of [f.elR, f.elL])
    S.add(
      Ct(
        X0(
          A0('sp15|bangle', () =>
            On(
              fo(
                [
                  [0.056, -0.016],
                  [0.066, -0.012],
                  [0.069, 0],
                  [0.066, 0.012],
                  [0.056, 0.016],
                ],
                b0(14, 6, 8),
                0,
                Ne,
                !0,
              ),
              [0, -0.12, 0],
            ),
          ),
          b,
          { outline: Te },
        ),
        1,
      ),
    );
  for (const [S, B] of [
    [f.handR, -1],
    [f.handL, 1],
  ]) {
    for (const u0 of [...S.children]) u0.isMesh && S.remove(u0);
    const K = [-1.5, -0.5, 0.5, 1.5],
      Q = 0.98,
      p0 = (u0) => M0(u0 * 0.026, -0.05, 0.03 - Math.abs(u0) * 0.006),
      O0 = (u0) => {
        const g0 = p0(u0),
          J0 = u0 * 0.012;
        return [g0, g0.clone().add(M0(J0, -0.035, 0.016)), g0.clone().add(M0(J0 * 1.6, -0.06, 0.04))];
      };
    (S.add(
      Ct(
        X0(
          A0('sp15|hand' + B, () => {
            const u0 = B1(b0(10, 6, 6), b0(7, 4, 4), (J0, St, gt) => {
                const ht =
                  Math.pow(
                    Math.abs(J0) ** 2.6 + Math.abs(St) ** 2.6 + Math.abs(gt) ** 2.6,
                    0.3846153846153846,
                  ) || 1;
                return [(J0 / ht) * 0.06 * Q, (St / ht) * 0.06 * Q - 0.008, (gt / ht) * 0.042 * Q + 0.005];
              }),
              g0 = -B;
            return Le([
              u0,
              ...K.map((J0) => io(O0(J0), (St) => 0.016 - 0.004 * St, b0(4, 1, 1), b0(4, 4, 3), M0(1, 0, 0))),
              io(
                [M0(g0 * 0.03, -0, 0.03), M0(g0 * 0.045, -0.03, 0.06), M0(g0 * 0.04, -0.05, 0.08)],
                (J0) => 0.018 - 0.005 * J0,
                b0(4, 1, 1),
                b0(4, 4, 3),
                M0(0, 1, 0),
              ),
            ]);
          }),
          L,
          { outline: Te },
        ),
        0.35,
      ),
    ),
      S.add(
        Ct(
          X0(
            A0('sp15|claws' + B, () =>
              Le([
                ...K.map((u0) => {
                  const g0 = O0(u0),
                    J0 = g0[2],
                    St = J0.clone().sub(g0[1]).normalize();
                  return io(
                    [
                      J0.clone().addScaledVector(St, -0.008),
                      J0.clone()
                        .addScaledVector(St, 0.05)
                        .add(M0(u0 * 0.008, -0.012, 0.005)),
                      J0.clone()
                        .addScaledVector(St, 0.085)
                        .add(M0(u0 * 0.02, -0.05, -0)),
                    ],
                    (gt) => 0.014 * (1 - gt) + 0.001,
                    b0(5, 2, 2),
                    3,
                    M0(1, 0, 0),
                  );
                }),
                (() => {
                  const u0 = -B,
                    g0 = M0(u0 * 0.04, -0.05, 0.08);
                  return io(
                    [g0, g0.clone().add(M0(u0 * 0, -0.03, 0.03)), g0.clone().add(M0(u0 * 0, -0.065, 0.035))],
                    (J0) => 0.013 * (1 - J0) + 0.001,
                    b0(5, 2, 2),
                    3,
                    M0(1, 0, 0),
                  );
                })(),
              ]),
            ),
            b,
            { outline: Te },
          ),
          1,
        ),
      ));
  }
  const j0 = new ot();
  (j0.position.set(0, -0.12, 0.08), f.handR.add(j0), (f.anchors.weaponTip = j0));
  const xt = y1(new j());
  ((xt.position.y = u), f.spinG.add(xt));
  const kt = 0;
  xt.add(
    Be(
      Ct(
        X0(
          A0('sp15|cara', () => B1(b0(24, 8, 9), b0(14, 6, 6), za, !0)),
          h.t(c),
          { outline: S1 },
        ),
        0.5,
      ),
      'lamellar',
      4,
      0.3,
    ),
  );
  const hs = (S, B, K) => Ia(za, k5(S, B), K);
  xt.add(
    X0(
      A0('sp15|caraInk', () =>
        Ke(
          hs,
          [
            ...[-1, 1].map((S) => ({
              p: [
                [S * 0.2, -0.5],
                [S * 0.42, -0.05],
                [S * 0.36, 0.4],
                [S * 0.14, 0.7],
              ],
              w: [0.09, 0.03],
            })),
            {
              p: [
                [0, 0.1],
                [0, 0.55],
              ],
              w: [0.06, 0.02],
            },
          ],
          [],
          0.004,
          10,
        ),
      ),
      En(X1),
      { outline: !1 },
    ),
  );
  const d1 = [
    [-0.2, 0.52, 0.86],
    [0.2, 0.52, 0.86],
    [-0.42, 0.3, 0.88],
    [0.42, 0.3, 0.88],
    [-0.1, 0.72, 0.68],
    [0.1, 0.72, 0.68],
  ].slice(0, n ? 6 : 4);
  (n &&
    xt.add(
      X0(
        A0('sp15|caraSock', () =>
          Le(
            d1.map((S) => {
              const [B, K] = Ia(za, M0(...S), -0.004),
                Q = x1(0.03, 6, 4).clone();
              return (
                Q.scale(1, 1, 0.5),
                Q.applyQuaternion(new le().setFromUnitVectors(M0(0, 0, 1), K)),
                Q.translate(B.x, B.y, B.z)
              );
            }),
          ),
        ),
        En(f5),
        { outline: !1 },
      ),
    ),
    xt.add(
      X0(
        A0('sp15|caraEyes', () =>
          Le(
            d1.map((S) => {
              const [B, K] = Ia(za, M0(...S), 0.004),
                Q = (n ? x1(0.021, 6, 4) : e6(0.024, 4, 1)).clone();
              return (
                Q.scale(1, 1, 0.7),
                Q.applyQuaternion(new le().setFromUnitVectors(M0(0, 0, 1), K)),
                Q.translate(B.x, B.y, B.z)
              );
            }),
          ),
        ),
        va(...d6),
        { outline: !1, cast: !1 },
      ),
    ));
  const Nn = y1(new j());
  (Nn.position.set(0, 0.06, -0.2), xt.add(Nn));
  const de = new j();
  (de.position.set(0, 0.16, -0.46),
    (de.rotation.x = 0.32),
    Nn.add(de),
    de.add(
      Be(
        Ct(
          X0(
            A0('sp15|abd', () => B1(b0(24, 9, 11), b0(16, 6, 7), x5, !0)),
            m,
            { outline: S1 },
          ),
          0.35,
        ),
        'silk',
        2.5,
        0.45,
      ),
    ),
    de.add(
      X0(
        A0('sp15|pedicel', () =>
          On(
            fo(
              [
                [0.1, -0.1],
                [0.12, -0.05],
                [0.13, 0],
                [0.11, 0.06],
                [0.08, 0.1],
              ],
              b0(12, 6, 7),
            ),
            [0, -0.08, 0.48],
            [$t / 2 - 0.3, 0, 0],
          ),
        ),
        h.t(c),
        { outline: !1 },
      ),
    ));
  const ds = (S, B, K) => Ia(x5, k5(S, B), K),
    F = (S, B) => [S / ea[0], B / ea[2]],
    l0 = (S) => S.map(([B, K]) => F(B, K));
  (de.add(
    X0(
      A0('sp15|mask', () =>
        Ke(
          ds,
          [
            ...[-1, 1].flatMap((S) => [
              {
                p: l0([
                  [S * 0.11, 0.25],
                  [S * 0.17, 0.3],
                  [S * 0.24, 0.37],
                  [S * 0.25, 0.43],
                  [S * 0.21, 0.47],
                ]),
                w: [0.17, 0.03],
              },
              {
                p: l0([
                  [S * 0.24, -0.03],
                  [S * 0.3, -0.1],
                  [S * 0.29, -0.18],
                  [S * 0.23, -0.2],
                  [S * 0.22, -0.15],
                ]),
                w: [0.12, 0.04],
              },
              {
                p: l0([
                  [S * 0.08, -0.17],
                  [S * 0.085, -0.26],
                ]),
                w: [0.12, 0.015],
              },
              {
                p: l0([
                  [S * 0.15, -0.165],
                  [S * 0.145, -0.235],
                ]),
                w: [0.09, 0.012],
              },
            ]),
            {
              p: l0([
                [-0.24, -0.13],
                [-0.12, -0.185],
                [0, -0.2],
                [0.12, -0.185],
                [0.24, -0.13],
              ]),
              w: [0.1, 0.1],
              tip: !1,
            },
            {
              p: l0([
                [0, 0.25],
                [0, 0.4],
                [0.03, 0.5],
              ]),
              w: [0.13, 0.02],
            },
          ],
          [-1, 1].map((S) => k1(F(S * 0.05, 0.05), F(S * 0.25, 0.17), 0.13, 0.08, b0(10, 4, 5))),
          0.006,
          n ? 12 : 4,
        ),
      ),
      En(X1),
      { outline: !1 },
    ),
  ),
    de.add(
      X0(
        A0('sp15|maskEye', () =>
          Ke(
            ds,
            [],
            [-1, 1].map((S) => k1(F(S * 0.1, 0.09), F(S * 0.19, 0.14), 0.04, 0.022, b0(8, 3, 4))),
            0.008,
            12,
          ),
        ),
        m,
        { outline: !1 },
      ),
    ),
    de.add(
      Ct(
        X0(
          A0('sp15|spinner', () =>
            Le([
              Ac(
                [
                  [0, -0.02],
                  [0.07, 0],
                  [0.065, 0.05],
                  [0.04, 0.11],
                  [0.03, 0.13],
                  [0, 0.14],
                ],
                b0(10, 5, 6),
              )
                .rotateX($t)
                .rotateX(-0.3)
                .translate(0, -0.05, -0.47),
              ...(n
                ? [-1, 1].map((S) =>
                    Ec([S * 0.045, -0.09, -0.45], [S * 0.3, -0.5, -1], 0.1, 0.03, b0(7, 4, 5)),
                  )
                : []),
            ]),
          ),
          h.t(l6),
          { outline: Te },
        ),
        1,
      ),
    ),
    de.add(
      X0(
        A0('sp15|silkBead', () => On(x1(0.026, 10, 8), [0, -0.09, -0.6])),
        va(...p6),
        { outline: !1, cast: !1 },
      ),
    ));
  const d0 = new ot();
  (d0.position.set(0, -0.09, -0.6), de.add(d0), (f.anchors.spinner = d0));
  const a0 = [],
    K0 = b0(6, 4, 5);
  for (const S of [-1, 1])
    for (let B = 0; B < 4; B++) {
      const K = [0.75, 1.2, 1.7, 2.2][B],
        Q = S * ta[0] * Math.sin(K) * 0.86,
        p0 = kt + ta[2] * Math.cos(K) * 0.86,
        O0 = 0.02,
        u0 = [0.55, 0.5, 0.52, 0.57][B],
        g0 = [1.08, 1, 1.02, 1.1][B],
        J0 = [1.08, 1.15, 1.15, 1.08][B],
        St = y1(new j());
      ((St.rotation.order = 'YXZ'),
        St.position.set(Q, O0, p0),
        xt.add(St),
        St.add(
          Be(
            Ct(
              X0(
                A0('sp15|femur' + B, () => {
                  const at = [
                      [0, -0.1],
                      [0.055, -0.085],
                      [0.076, -0.04],
                      [0.077, 0.02],
                      [0.07, u0 * 0.3],
                      [0.061, u0 * 0.75],
                      [0.058, u0 * 0.95],
                      [0.04, u0 + 0.045],
                      [0, u0 + 0.06],
                    ],
                    ht = [Ac(n ? at : [at[0], at[2], at[5], at[8]], K0, 0.9)];
                  if (n)
                    for (const jt of [0.38, 0.68])
                      ht.push(Ec([0, 0.058 - jt * 0.012, u0 * jt], [0, 1, 0.75], 0.07, 0.014, 4));
                  return Le(ht);
                }),
                m,
                { outline: Te },
              ),
              0.5,
            ),
            'wood',
            [5, 2],
            0.3,
          ),
        ));
      const gt = y1(new j());
      ((gt.position.z = u0),
        St.add(gt),
        gt.add(
          Be(
            Ct(
              X0(
                A0('sp15|tibia' + B, () => {
                  const at = [
                      [0, -0.058],
                      [0.045, -0.042],
                      [0.058, 0],
                      [0.052, g0 * 0.2],
                      [0.045, g0 * 0.56],
                      [0.048, g0 * 0.62],
                      [0.042, g0 * 0.68],
                      [0.03, g0 * 0.84],
                      [0.018, g0 * 0.95],
                      [0, g0 * 1.02],
                    ],
                    ht = Ac(n ? at : [at[0], at[2], at[4], at[5], at[7], at[9]], K0, 0.92);
                  return qu(ht, (jt, e0, h0) => {
                    const Bt = Math.atan2(jt, e0),
                      fe = g0 * (0.645 + 0.025 * Math.sin(Bt * 3 + B));
                    return L5([1, 1, 1], P, bt(fe - 0.02, fe + 0.025, h0));
                  });
                }),
                m,
                { outline: Te },
              ),
              0.5,
            ),
            'wood',
            [5, 2],
            0.3,
          ),
        ),
        gt.add(
          Be(
            Ct(
              X0(
                A0('sp15|kneeBand' + B, () =>
                  On(
                    fo(
                      n
                        ? [
                            [0.046, -0.016],
                            [0.057, -0.008],
                            [0.057, 0.008],
                            [0.046, 0.016],
                          ]
                        : [
                            [0.05, -0.014],
                            [0.057, 0],
                            [0.05, 0.014],
                          ],
                      K0,
                      0,
                      Ne,
                      !0,
                    ),
                    [0, 0, g0 * 0.62],
                    [$t / 2, 0, 0],
                  ),
                ),
                h.t(ys),
                { outline: !1 },
              ),
              0.5,
            ),
            'silk',
            3,
            0.3,
          ),
        ),
        a0.push({
          fe: St,
          kn: gt,
          sx: S,
          i: B,
          x0: Q,
          y0: O0,
          z0: p0,
          Lf: u0,
          Lt: g0,
          elev0: J0,
          yaw0: S * [0.8, 1.35, 1.95, 2.55][B],
          grp: (B + (S > 0 ? 1 : 0)) & 1,
        }));
    }
  const Mt = new ot();
  (Mt.position.set(0, 0.05, 0), p.add(Mt), (f.anchors.head = Mt));
  const wt = { pitch: 0, lift: 0, abd: 0, legs: a0.map(() => [0, 0, 0]) },
    N0 = a0.map(() => [0, 0, 0]),
    Ue = (S, B) => (S < 0 ? B : 4 + B);
  return (
    f.sec.push((S, B) => {
      const K = S.time + S.seed,
        Q = S.act ? S.actT / S.actDur : 0,
        p0 = g6(S);
      let O0 = 0,
        u0 = 0,
        g0 = Math.sin(K * 1.3) * 0.04;
      for (const e0 of N0) e0.fill(0);
      if (S.run > 0.01) {
        for (let e0 = 0; e0 < 8; e0++) {
          const h0 = S.runPh * 2 + (a0[e0].grp ? $t : 0);
          ((N0[e0][0] += Math.sin(h0) * 0.32 * S.run),
            (N0[e0][1] += Math.max(0, Math.cos(h0)) * 0.42 * S.run));
        }
        g0 += Math.sin(S.runPh * 4) * 0.04 * S.run;
      }
      if (
        ((N0[0][1] += (Math.sin(K * 1.7) * 0.5 + 0.5) * 0.12 * (1 - S.run)),
        (N0[4][1] += (Math.sin(K * 1.7 + 2) * 0.5 + 0.5) * 0.12 * (1 - S.run)),
        S.act === 'attack' || S.act === 'attack2')
      ) {
        const e0 = S.act === 'attack' ? Ue(-1, 0) : Ue(1, 0),
          h0 = b6(Q),
          Bt = w6(Q);
        ((N0[e0][1] += Ie(1.15, 0.2, Bt) * h0),
          (N0[e0][2] += Ie(-0.15, -1.15, Bt) * h0),
          (N0[e0][0] += Ie(-0.1, 0.45, Bt) * h0),
          (O0 += Ie(-0.08, 0.1, Bt) * h0),
          (u0 += Ie(0.03, -0.04, Bt) * h0));
      } else if (S.act === 'cast') {
        const e0 = m5(S, 'cast');
        ((g0 += 0.5 * e0), (u0 -= 0.04 * e0), (O0 += 0.06 * e0));
      } else if (S.act === 'castUp') {
        const e0 = Kt(0, 0.15, Q),
          h0 = Kt(0.75, 0.84, Q);
        ((O0 += Ie(-0.5, 0.12, h0) * e0), (u0 += Ie(0.16, -0.06, h0) * e0), (g0 += Ie(-0.25, 0.12, h0) * e0));
        for (const Bt of [-1, 1]) {
          const fe = N0[Ue(Bt, 0)],
            We = N0[Ue(Bt, 1)];
          ((fe[1] += Ie(1.15, 0.05, h0) * e0),
            (fe[2] += Ie(-0.9, -0.55, h0) * e0),
            (fe[0] += Ie(0.1, 0.35, h0) * e0),
            (We[1] += Ie(0.6, 0, h0) * e0),
            (We[2] += Ie(-0.4, -0.2, h0) * e0));
        }
      } else if (S.act === 'spin') {
        const e0 = m5(S, 'spin', 0.1, 0.9);
        for (const h0 of N0) ((h0[1] += 0.4 * e0), (h0[2] -= 0.55 * e0));
        u0 += 0.06 * e0;
      } else if (S.act === 'dash') {
        const e0 = Kt(0, 0.15, Q) * (1 - Kt(0.25, 0.38, Q)),
          h0 = Kt(0.25, 0.38, Q) * (1 - Kt(0.66, 0.8, Q)),
          Bt = Kt(0.66, 0.8, Q) * (1 - Kt(0.85, 1, Q));
        ((u0 += -0.12 * e0 + 0.3 * h0 - 0.08 * Bt), (O0 += -0.15 * h0 + 0.08 * Bt));
        for (const fe of a0) {
          const We = N0[Ue(fe.sx, fe.i)];
          ((We[2] += 0.25 * e0),
            fe.i < 2
              ? ((We[1] += 0.55 * h0), (We[2] -= 0.75 * h0), (We[0] += 0.3 * h0))
              : ((We[1] -= 0.3 * h0), (We[2] -= 0.6 * h0), (We[0] -= 0.3 * h0)));
        }
      } else if (S.act === 'hit') {
        const e0 = Q < 0.2 ? Kt(0, 0.2, Q) : 1 - Kt(0.2, 1, Q);
        ((O0 -= 0.18 * e0), (N0[0][1] += 0.35 * e0), (N0[4][1] += 0.35 * e0));
      }
      if (S.dead) {
        const e0 = S.deadAmt;
        ((O0 = 0.05 * e0), (u0 = -0.25 * e0), (g0 = -0.1 * e0));
        for (const h0 of a0) {
          const Bt = N0[Ue(h0.sx, h0.i)];
          ((Bt[0] = 0), (Bt[1] = 0.45 * e0), (Bt[2] = 1.35 * e0));
        }
      }
      const J0 =
        B > 0 ? 1 - Math.exp(-(S.act === 'attack' || S.act === 'attack2' ? 26 : S.act ? 16 : 10) * B) : 1;
      ((wt.pitch += (O0 - wt.pitch) * J0), (wt.lift += (u0 - wt.lift) * J0), (wt.abd += (g0 - wt.abd) * J0));
      for (let e0 = 0; e0 < 8; e0++)
        for (let h0 = 0; h0 < 3; h0++) wt.legs[e0][h0] += (N0[e0][h0] - wt.legs[e0][h0]) * J0;
      const St = S.P,
        gt = u + St[Ya.BY] * 0.6 + wt.lift,
        at = St[Ya.BF];
      (xt.position.set(0, gt, at), xt.rotation.set(wt.pitch, 0, 0), (Nn.rotation.x = wt.abd));
      const ht = Math.cos(wt.pitch),
        jt = Math.sin(wt.pitch);
      (M.position.set(0, gt + l[0] * ht - l[1] * jt, at + l[0] * jt + l[1] * ht),
        (M.rotation.x += wt.pitch * 0.75));
      for (let e0 = 0; e0 < 8; e0++) {
        const h0 = a0[e0],
          [Bt, fe, We] = wt.legs[e0],
          q2 = h0.yaw0 - h0.sx * Bt,
          Gl = -wt.pitch * Math.cos(q2),
          Tl = gt + h0.y0 * ht + h0.z0 * Math.sin(-wt.pitch) + 0,
          j2 = h0.elev0 + Gl,
          Bl = Math.asin(m6((Tl + h0.Lf * Math.sin(j2)) / h0.Lt, -1, 1));
        (h0.fe.rotation.set(-(h0.elev0 + fe), q2, 0), (h0.kn.rotation.x = j2 + Bl + We));
      }
      (w5(
        N,
        f.spinG,
        0.8,
        0.25 + p0 * 0.7 + Math.sin(K * 8) * 0.06 * p0,
        Math.sin(K * 1.1) * 0.1,
        0.1,
        S,
        0,
        1 + p0,
      ),
        A.forEach((e0, h0) =>
          w5(
            e0,
            f.spinG,
            0.7,
            0.12 + p0 * 0.6 + Math.sin(K * 2.1 + h0) * 0.05,
            (h0 ? 1 : -1) * 0.12 + Math.sin(K * 1.6 + h0 * 2) * 0.08,
            0.15,
            S,
            h0 * 1.7,
            0.8 + p0,
          ),
        ),
        Wu(Z, f.spinG, 0.75, Math.sin(K * 2.4) * 0.12 + p0 * 0.4, Math.sin(K * 1.9 + 1) * 0.1));
    }),
    t6(f, {
      styleObj: k6,
      radius: 1.3,
      runHz: 1.5,
      stride: 0,
      lean: 0.5,
      bob: 0.7,
      kMul: 1.3,
      deadLift: 0,
      deadRot: 0,
      deadKeys: $6,
      pelvisY: u + l[0],
      rest: X6,
      opts: t,
      key: 'v15lead_spider',
      runPose: Ln({ SRX: -0.85, SLX: -0.85, SRZ: 0.45, SLZ: 0.45, ERX: -1.25, ELX: -1.25, BX: 0.1 }),
      postAct(S, B, K) {
        if (S.act === 'cast') {
          const Q = Kt(0.15, 0.6, K);
          ((B[Ya.SRZ] += (-0.45 + 1.7 * Q) * (1 - Kt(0.9, 1, K))),
            (B[Ya.TY] += (0.5 - 1 * Q) * (1 - Kt(0.9, 1, K))));
        }
      },
    })
  );
}
function A6(t = {}) {
  return (T.begin(t), T.LV === 0 ? k2('spider', t) : y6(t));
}
const {
    buildBiped: E6,
    finish: V6,
    geo: C0,
    merged: Ft,
    xf: Se,
    part: F0,
    sph: Jo,
    coneAt: G6,
    rodBetween: tl,
    torusRaw: o1,
    gem: el,
    sg: q0,
    sphPart: T6,
    revolve: K1,
    shapedSphere: Wr,
    K: on,
    basic: Ka,
    basicHDR: Bc,
    J: E1,
    outlineThin: Vn,
    outlineMed: Gs,
    torsoR: nl,
    hangDown: lr,
    crossCollar: B6,
    TORSO_SZ: Qo,
    lockTube: wa,
    seamNormals: Z6,
    tintBy: ga,
    olk: uo,
    gl: Vt,
    pt: v6,
    ptRaw: Ae,
    HAIR_UV: qr,
    ss: Ot,
  } = T,
  ue = Math.PI,
  _e = ue * 2,
  ol = 0.92,
  sl = 0.96,
  s1 = T.HEAD_R,
  a1 = s1 * ol,
  r1 = s1 * sl,
  nt = (t, e, n) => new E(t, e, n),
  hr = 2367548,
  Y6 = 13120811,
  A5 = 9314850,
  _6 = 14463567,
  E5 = 15657180,
  V5 = 14936304,
  Na = 5531308,
  H6 = 10389196,
  Zc = 15854566,
  z6 = 14472942,
  pn = 12432606,
  vc = 15526134,
  I6 = 6539686,
  K6 = [1.9, 1.3, 0.35],
  N6 = [2.5, 1.05, 0.3],
  P6 = [2.4, 0.9, 0.3],
  In = (t, e, n) => {
    const o = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return o * o * (3 - 2 * o);
  },
  Yt = (t, e, n) => t + (e - t) * n,
  Yc = (t, e, n = 0.12, o = 0.85) =>
    t.act === e ? In(0, n, t.actT / t.actDur) * (1 - In(o, 1, t.actT / t.actDur)) : 0,
  G5 = (t) => In(0, 0.1, t) * (1 - In(0.62, 1, t)),
  T5 = (t) => In(0.3, 0.42, t);
function D6(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, In(0, 0.15, n) * (1 - In(0.8, 1, n)));
  }
  return e;
}
function Pa(t, e, n, o, s) {
  const a = [];
  let c = t;
  for (let r = 0; r < n; r++) {
    const i = E1(new j());
    (r === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -o[r - 1]),
      c.add(i),
      s(i, r),
      a.push(i),
      (c = i));
  }
  return a;
}
function _c(t, e, n, o, s, a, c, r = 0, i = 1) {
  const u = c.time + c.seed;
  lr(t[0], e, n, o, s);
  for (let l = 1; l < t.length; l++)
    t[l].rotation.set(
      a * l * 0.5 + Math.sin(u * 2.3 - l * 0.9 + r) * 0.12 * i,
      0,
      Math.sin(u * 1.7 - l * 0.8 + r) * 0.1 * i,
    );
}
const O6 = (t) => (T.LV === 2 && t.index ? t.index.count : t.attributes.position.count);
function al(t, e, n) {
  const o = new Float32Array(t.attributes.position.count);
  let s = 0;
  return (
    e.forEach((a, c) => {
      const r = O6(a);
      (o.fill(n[c], s, s + r), (s += r));
    }),
    t.setAttribute('olK', new E0(o, 1)),
    t
  );
}
function So(t, e, n, o = {}) {
  const s = [],
    a = [],
    c = [],
    r = e + 1,
    i = o.U ?? 1,
    u = o.V ?? 1;
  for (let f = 0; f <= n; f++)
    for (let h = 0; h <= e; h++) {
      const d = t(h / e, f / n);
      (s.push(d[0], d[1], d[2]), a.push((h / e) * i, (f / n) * u));
    }
  for (let f = 0; f < n; f++)
    for (let h = 0; h < e; h++) {
      const d = f * r + h,
        p = d + 1,
        M = d + r,
        m = M + 1;
      o.flip ? c.push(d, p, M, p, m, M) : c.push(d, M, p, p, M, m);
    }
  const l = new $0();
  return (
    l.setAttribute('position', new W(s, 3)),
    l.setAttribute('uv', new W(a, 2)),
    l.setIndex(c),
    l.computeVertexNormals(),
    Z6(l)
  );
}
function Xn(t, e, n) {
  const s = new Xe(
      t.map(([r, i]) => nt(r, i, 0)),
      !1,
      'centripetal',
    ).getSpacedPoints(n),
    a = [],
    c = [];
  for (let r = 0; r <= n; r++) {
    const i = r / n,
      u = s[Math.max(0, r - 1)],
      l = s[Math.min(n, r + 1)];
    let f = l.x - u.x,
      h = l.y - u.y;
    const d = Math.hypot(f, h) || 1;
    ((f /= d), (h /= d));
    const p = (typeof e == 'function' ? e(i) : e[0] + (e[1] - e[0]) * i) / 2;
    if ((a.push(s[r].x - h * p, s[r].y + f * p, 0, s[r].x + h * p, s[r].y - f * p, 0), r)) {
      const M = r * 2;
      c.push(M - 2, M - 1, M, M - 1, M + 1, M);
    }
  }
  return jr(a, c);
}
function rl(t, e, n) {
  const o = new Xe(t.map(([r, i]) => nt(r, i, 0))).getPoints(n),
    s = new Xe(e.map(([r, i]) => nt(r, i, 0))).getPoints(n),
    a = [],
    c = [];
  for (let r = 0; r <= n; r++) a.push(o[r].x, o[r].y, 0, s[r].x, s[r].y, 0);
  for (let r = 1; r <= n; r++) {
    const i = r * 2;
    c.push(i - 2, i - 1, i, i - 1, i + 1, i);
  }
  return jr(a, c);
}
function jr(t, e) {
  const n = e.slice();
  for (let s = 0; s < n.length; s += 3) {
    const a = n[s] * 3,
      c = n[s + 1] * 3,
      r = n[s + 2] * 3;
    if ((t[c] - t[a]) * (t[r + 1] - t[a + 1]) - (t[c + 1] - t[a + 1]) * (t[r] - t[a]) < 0) {
      const i = n[s + 1];
      ((n[s + 1] = n[s + 2]), (n[s + 2] = i));
    }
  }
  const o = new $0();
  return (o.setAttribute('position', new W(t, 3)), o.setIndex(n), o);
}
function La(t, e) {
  const n = [];
  for (const o of t) {
    const s = o.attributes.position,
      a = new Float32Array(s.count * 3);
    for (let c = 0; c < s.count; c++) {
      const r = s.getX(c),
        i = s.getY(c),
        u = T.headPt(r, i, e),
        l = T.headPt(r, i, e + 0.01);
      s.setXYZ(c, u[0], u[1], u[2]);
      const f = l[0] - u[0],
        h = l[1] - u[1],
        d = l[2] - u[2],
        p = Math.hypot(f, h, d) || 1;
      ((a[c * 3] = f / p), (a[c * 3 + 1] = h / p), (a[c * 3 + 2] = d / p));
    }
    (o.setAttribute('normal', new E0(a, 3)), n.push(o));
  }
  return Ft(n);
}
function cl(t, e, n) {
  const o = [];
  for (const s of t) {
    const a = s.attributes.position,
      c = new Float32Array(a.count * 3);
    for (let r = 0; r < a.count; r++) {
      const i = a.getX(r),
        u = a.getY(r),
        l = e(i, u, n),
        f = e(i, u, n + 0.01);
      a.setXYZ(r, l[0], l[1], l[2]);
      const h = f[0] - l[0],
        d = f[1] - l[1],
        p = f[2] - l[2],
        M = Math.hypot(h, d, p) || 1;
      ((c[r * 3] = h / M), (c[r * 3 + 1] = d / M), (c[r * 3 + 2] = p / M));
    }
    (s.setAttribute('normal', new E0(c, 3)), o.push(s));
  }
  return Ft(o);
}
function F6(t, e, n) {
  const o = e / a1,
    s = n / r1,
    a = Ot(-0.18, -1, o),
    c = Ot(-0.35, 0.6, s);
  if (((t *= 1 - (0.1 + 0.08 * c) * a), s > 0)) {
    const r = Ot(-0.5, -0.9, o) * s * s * Math.max(0, 1 - Math.abs(t) / 0.19);
    ((n += 0.02 * r), (e -= 0.012 * r));
  }
  return (s < 0.2 && (n -= 0.035 * a * Ot(0.2, -0.7, s)), [t, e, n]);
}
function B5(t, e, n) {
  const o = e / a1,
    s = n / r1,
    a = Math.exp(-(((o + 0.2) / 0.16) ** 2)) * Ot(-0.2, 0.5, s),
    c = Ot(-0.35, -0.95, o) * Ot(-0.3, 0.6, s);
  if (((t *= 1 + 0.03 * a - 0.08 * c), s > 0.3)) {
    const r = Ot(-0.6, -0.95, o) * Math.max(0, 1 - Math.abs(t) / 0.14);
    ((e -= 0.012 * r), (n += 0.008 * r));
  }
  return [t, e, n];
}
const Z5 = (t, e, n) => {
  const o = Math.sign(t),
    s = Math.max(0, (e + 0.05) / 0.078),
    a = s * s;
  return [t + o * 0.035 * a, e + 0.075 * a, n - 0.05 * a];
};
function C6() {
  return C0('iL|head3', () => {
    const t = T.headGeo(),
      e = t.attributes.position;
    if (T.LV === 2) {
      const c = e.count - 5400,
        r = new $0(),
        i = new Float32Array(c * 3);
      for (let l = 0; l < c; l++) i.set(Z5(e.getX(5400 + l), e.getY(5400 + l), e.getZ(5400 + l)), l * 3);
      (r.setAttribute('position', new E0(i, 3)), r.computeVertexNormals());
      const u = Wr(26, 18, (l, f, h) => {
        const d = F6(l * s1, f * a1, h * r1);
        return B5(d[0], d[1], d[2]);
      });
      return Ft([u, r]);
    }
    const n = t.clone(),
      o = n.attributes.position,
      s = 128;
    for (let a = 0; a < o.count; a++) o.setXYZ(a, ...(a < s ? B5 : Z5)(o.getX(a), o.getY(a), o.getZ(a)));
    return (n.computeVertexNormals(), n);
  });
}
function U6() {
  return C0('iL|shoe', () =>
    Wr(q0(12, 6, 8), q0(8, 4, 5), (t, e, n) => {
      const o = Math.max(0, n);
      let s = t * 0.075 * (1 - 0.3 * o * o),
        a = -0.133 + e * 0.05,
        c = 0.035 + n * (n > 0 ? 0.12 : 0.1);
      return (
        a < -0.172 && (a = -0.172 - (a + 0.172) * 0.3),
        (a += 0.03 * Ot(0.5, 1, n) * (1 - Math.abs(e) * 0.5)),
        [s, a, c]
      );
    }),
  );
}
const et = { xi: 0.085, xo: 0.228, y: -0.058 };
function W6(t) {
  return [
    [et.xi, et.y + 0.002],
    [0.12, et.y + 0.012],
    [0.16, et.y + 0.012],
    [0.2, et.y + 0],
    [et.xo, et.y - 0.02],
  ].map(([e, n]) => [t * e, n]);
}
function q6(t) {
  return [
    [et.xi, et.y + 0.002],
    [0.12, et.y - 0.022],
    [0.16, et.y - 0.03],
    [0.2, et.y - 0.03],
    [et.xo, et.y - 0.02],
  ].map(([e, n]) => [t * e, n]);
}
function j6() {
  return C0('iL|eyeGlow', () =>
    La(
      [-1, 1].map((t) => rl(W6(t), q6(t), q0(12, 4, 7))),
      0.002,
    ),
  );
}
function J6() {
  return C0('iL|faceInk3', () => {
    const t = q0(10, 4, 6),
      e = [];
    for (const n of [-1, 1]) {
      const o = (s) => s.map(([a, c]) => [n * a, c]);
      (e.push(
        Xn(
          o([
            [0.078, et.y],
            [0.12, et.y + 0.016],
            [0.165, et.y + 0.016],
            [0.205, et.y + 0.002],
            [0.236, et.y - 0.022],
            [0.252, et.y - 0.04],
          ]),
          (s) => 0.012 + 0.012 * Math.sin(ue * Math.min(1, s * 1.15)),
          t,
        ),
      ),
        e.push(
          Xn(
            o([
              [0.13, et.y - 0.03],
              [0.17, et.y - 0.036],
              [0.21, et.y - 0.03],
            ]),
            (s) => 0.007 * Math.sin(ue * s) + 0.001,
            q0(6, 3, 4),
          ),
        ),
        e.push(
          rl(
            o([
              [0.152, et.y + 0.012],
              [0.16, et.y - 0.008],
              [0.157, et.y - 0.03],
            ]),
            o([
              [0.152, et.y + 0.012],
              [0.146, et.y - 0.008],
              [0.151, et.y - 0.03],
            ]),
            q0(6, 3, 3),
          ),
        ),
        e.push(
          Xn(
            o([
              [0.06, 0.05],
              [0.12, 0.072],
              [0.19, 0.07],
              [0.26, 0.04],
            ]),
            (s) => 0.016 * (1 - 0.65 * s) * Math.min(1, 0.4 + s * 4),
            t,
          ),
        ));
    }
    return (
      e.push(
        Xn(
          [
            [0, 0.078],
            [0.008, 0.1],
            [-0.004, 0.122],
            [0.006, 0.146],
            [0.024, 0.16],
            [0.033, 0.148],
            [0.023, 0.14],
          ],
          (n) => 0.014 * (1 - 0.55 * n),
          q0(14, 5, 8),
        ),
      ),
      La(e, 0.003)
    );
  });
}
function Q6() {
  return C0('iL|faceFold2', () => {
    const t = q0(10, 4, 6),
      e = [];
    for (const n of [-1, 1]) {
      const o = (s) => s.map(([a, c]) => [n * a, c]);
      (e.push(
        Xn(
          o([
            [0.09, et.y + 0.03],
            [0.14, et.y + 0.044],
            [0.19, et.y + 0.038],
            [0.228, et.y + 0.012],
          ]),
          (s) => 0.0065 * Math.sin(ue * s) + 0.001,
          t,
        ),
      ),
        e.push(
          Xn(
            o([
              [-0.008, -0.142],
              [0.006, -0.15],
              [0.02, -0.146],
            ]),
            [0.007, 0.004],
            4,
          ),
        ));
    }
    return (e.pop(), La(e, 0.0025));
  });
}
function t8() {
  return C0('iL|mouth2', () => {
    const t = q0(12, 4, 7);
    return La(
      [
        Xn(
          [
            [-0.066, -0.178],
            [-0.046, -0.196],
            [-0.02, -0.206],
            [0, -0.207],
            [0.02, -0.206],
            [0.046, -0.196],
            [0.066, -0.178],
          ],
          (e) => 0.004 + 0.007 * Math.sin(ue * e),
          t,
        ),
      ],
      0.003,
    );
  });
}
function e8() {
  return C0('iL|lip', () =>
    La(
      [
        Xn(
          [
            [-0.022, -0.224],
            [0, -0.227],
            [0.022, -0.224],
          ],
          (t) => 0.006 * Math.sin(ue * t),
          5,
        ),
      ],
      0.0025,
    ),
  );
}
function n8() {
  return C0('iL|nose', () => {
    const t = T.headPt(0, -0.125, -0.012);
    return Se(
      Wr(q0(10, 5, 6), q0(8, 4, 5), (e, n, o) => [
        e * 0.02,
        n * 0.03 - 0.005 * Math.max(0, -n),
        o * 0.014 + 0.005 * Ot(0.2, -0.6, n) * Math.max(0, o),
      ]),
      t,
      [-0.2, 0, 0],
    );
  });
}
function o8() {
  return C0('iL|fang', () => {
    const t = T.headPt(0.034, -0.205, 0);
    return G6(t, [0.1, -1, 0.25], 0.026, 0.008, 5);
  });
}
const Oo = [
  [0.3, 0.24, 0.06],
  [0.42, 0.28, -0.03],
  [0.5, 0.2, -0.13],
  [0.53, 0.06, -0.15],
  [0.49, -0.05, -0.09],
  [0.46, -0.1, -0.03],
];
function s8() {
  return C0('iL|horns3', () => {
    const t = q0(18, 6, 7),
      e = q0(8, 5, 4),
      n = [];
    for (const r of [-1, 1]) {
      const i = Oo.map(([l, f, h]) => nt(r * l, f, h)),
        u = (l) => {
          const f = 0.056 * (1 - 0.82 * Math.pow(l, 0.9)),
            h = T.LV === 2 ? 1 + 0.12 * Math.pow(Math.max(0, Math.cos(l * ue * 9)), 6) * (1 - l) : 1;
          return f * h;
        };
      n.push(
        wa(
          i,
          (l) => u(l) * 2,
          (l) => u(l) * 1.7,
          t,
          e,
          nt(0, 0.05, -0.05),
          0.12,
        ),
      );
    }
    const o = Ft(n),
      s = new br(H6),
      a = new br(hr),
      c = [s.r / a.r, s.g / a.g, s.b / a.b];
    return ga(o, (r, i, u) => {
      const l = Math.hypot(Math.abs(r) - 0.3, i - 0.24, u - 0.06),
        f = Ot(0.12, 0.42, l) * 0.55;
      return [1 + (c[0] - 1) * f, 1 + (c[1] - 1) * f, 1 + (c[2] - 1) * f];
    });
  });
}
function a8() {
  return C0('iL|hornRoots', () =>
    Ft(
      [-1, 1].map((t) => {
        const e = nt(t * Oo[0][0], Oo[0][1], Oo[0][2]),
          o = nt(t * Oo[1][0], Oo[1][1], Oo[1][2])
            .clone()
            .sub(e)
            .normalize(),
          s = K1(
            [
              [0.072, -0.02],
              [0.08, 0],
              [0.072, 0.018],
              [0.058, 0.026],
            ],
            q0(14, 6, 8),
            0,
            _e,
            !0,
          );
        return (
          s.applyQuaternion(new le().setFromUnitVectors(nt(0, 1, 0), o)),
          s.translate(e.x - o.x * 0.01, e.y - o.y * 0.01, e.z - o.z * 0.01),
          s
        );
      }),
    ),
  );
}
function dr(t, e, n) {
  const o = s1 * Math.cos(e) * Math.sin(t),
    s = a1 * Math.sin(e),
    a = r1 * Math.cos(e) * Math.cos(t),
    c = nt(o / (s1 * s1), s / (a1 * a1), a / (r1 * r1)).normalize();
  return nt(o + c.x * n, s + c.y * n, a + c.z * n);
}
function Hc(t, e, n, o, s, a = 0.15) {
  return wa(
    t.map(([c, r, i]) => dr(c, r, i)),
    (c) => e * (1 - (1 - a) * Math.pow(c, 1.3)) * (0.75 + 0.25 * Math.min(1, c * 5)),
    (c) => n * (1 - 0.6 * c),
    o,
    s,
    void 0,
    qr(e, n),
  );
}
function Jr(t, e, n) {
  const o = t.attributes.position,
    s = t.attributes.normal,
    a = new E(),
    c = new E();
  t.setAttribute('olN', s.clone());
  for (let r = 0; r < o.count; r++)
    (a.set((o.getX(r) - e[0]) / s1, (o.getY(r) - e[1]) / a1, (o.getZ(r) - e[2]) / r1).normalize(),
      c.set(s.getX(r), s.getY(r), s.getZ(r)).lerp(a, 0.7).normalize(),
      s.setXYZ(r, c.x, c.y, c.z));
  return ga(t, n);
}
const il = (t, e, n) => {
    const o = Math.atan2(Math.hypot(t, n + 0.02), e - 0.05),
      a = 1 + 0.16 * (Ot(0.42, 0.52, o) * Ot(0.86, 0.76, o) * (e > -0.1 ? 1 : 0)),
      c = 1 - 0.1 * Ot(0, -0.4, e);
    return [a * c, a * c, a * c * 1.01];
  },
  Da = [
    [-1.02, 0.3],
    [-0.85, 0.4],
    [-0.64, 0.74],
    [-0.46, 1.02],
    [-0.3, 0.74],
    [-0.12, 0.5],
    [-0.03, 0.62],
    [0.14, 0.38],
    [0.25, 0.52],
    [0.42, 0.26],
    [0.51, 0.4],
    [0.66, 0.12],
    [0.78, 0.36],
    [0.92, 0.3],
    [1.02, 0.3],
  ],
  r8 = -0.46;
function c8(t) {
  for (let e = 1; e < Da.length; e++) {
    const [n, o] = Da[e - 1],
      [s, a] = Da[e];
    if (t <= s || e === Da.length - 1) {
      const c = Math.min(1, Math.max(0, (t - n) / (s - n))),
        r = c * c * (3 - 2 * c),
        i = a < o ? Yt(r, 1 - Math.pow(1 - c, 0.6), c) : Yt(Math.pow(c, 0.6), r, c);
      return o + (a - o) * i;
    }
  }
  return 0.3;
}
function i8() {
  return C0('iL|fringe2', () => {
    const t = T.LV === 2,
      e = t ? 30 : 13,
      n = t ? 5 : 2,
      o = 1.02,
      s = (l, f) => 0.02 + 0.022 * l + 0.008 * Math.sin(ue * l) + 0.006 * Math.abs(f),
      a = (l, f) => {
        const h = (l * 2 - 1) * o;
        return [Yt(Yt(r8, h, 0.35), h, Math.pow(f, 0.8)), Yt(1.3, c8(h), Math.pow(f, 0.85))];
      },
      c = So(
        (l, f) => {
          const [h, d] = a(l, f);
          return dr(h, d, s(f, h)).toArray();
        },
        e,
        n,
        { U: 1.6, V: 1 },
      ),
      r = So(
        (l, f) => {
          const [h, d] = a(l, f);
          return dr(h, d, s(f, h) - 0.024 * (1 - 0.55 * f)).toArray();
        },
        e,
        n,
        { U: 1.6, V: 1, flip: !0 },
      ),
      i = So(
        (l, f) => {
          const [h, d] = a(l, 1);
          return dr(h, d, s(1, h) - 0.024 * 0.45 * f).toArray();
        },
        e,
        1,
        { U: 1.6, V: 0.02 },
      ),
      u = Ft([c, r, i]);
    return Jr(u, [0, 0.04, -0.02], (l, f, h) => {
      const d = il(l, f, h),
        p = 1 + 0.06 * Ot(0.2, 0.05, f);
      return [d[0] * p, d[1] * p, d[2] * p];
    });
  });
}
function u8() {
  return C0('iL|hair4', () => {
    const t = T.LV === 2,
      e = t ? 10 : 4,
      n = t ? 7 : 4,
      o = Se(
        T6(0.452, 24, 11, 0, _e, 0, ue * 0.57, 12, 4, 16, 6),
        [0, 0.012, -0.012],
        [-0.5, 0, 0],
        [1, ol, sl],
      ),
      s = [],
      a = [];
    for (const u of [-1, 1]) {
      const l = (f) => f.map(([h, d, p]) => [u * h, d, p]);
      (s.push(
        Hc(
          l([
            [0.55, 1, 0.02],
            [0.78, 0.62, 0.03],
            [0.93, 0.25, 0.03],
            [1.02, -0.12, 0.026],
          ]),
          0.24,
          0.055,
          e,
          n,
          0.4,
        ),
      ),
        a.push(0.3),
        t &&
          s.push(
            Hc(
              l([
                [0.8, 1.2, 0.018],
                [1.12, 0.82, 0.026],
                [1.38, 0.38, 0.03],
                [1.55, 0.04, 0.024],
              ]),
              0.3,
              0.05,
              e,
              n,
              0.3,
            ),
          ),
        a.push(0.3),
        s.push(
          Hc(
            l([
              [0.6, 1.25, 0.016],
              [1.3, 0.9, 0.024],
              [1.9, 0.35, 0.026],
              [2.15, -0.25, 0.02],
            ]),
            t ? 0.36 : 0.5,
            0.05,
            e,
            n,
            0.4,
          ),
        ),
        a.push(0.3));
    }
    const c = [o, ...s],
      r = [1, ...a],
      i = Ft(c);
    return (
      al(i, c, r),
      Jr(i, [0, 0.04, -0.02], (u, l, f) => {
        const h = il(u, l, f),
          d = f > 0.22 ? Ot(0.18, 0.05, l) * 0.08 : 0;
        return [h[0] + d, h[1] + d, h[2] + d];
      })
    );
  });
}
function l8() {
  return C0('iL|sideLocks2', () => {
    const t = T.LV === 2,
      e = t ? 12 : 4,
      n = t ? 7 : 4,
      o = [];
    for (const a of [-1, 1]) {
      const c = [
        nt(0.35, 0.12, 0.13),
        nt(0.43, -0.08, 0.12),
        nt(0.47, -0.3, 0.1),
        nt(0.46, -0.5, 0.12),
        nt(0.41, -0.66, 0.18),
        nt(0.34, -0.7, 0.23),
      ].map((r) => nt(a * r.x, r.y, r.z));
      o.push(
        wa(
          c,
          (r) => 0.16 * (1 - 0.85 * Math.pow(r, 1.6)) * (0.8 + 0.2 * Math.min(1, r * 4)),
          (r) => 0.07 * (1 - 0.55 * r),
          e,
          n,
          nt(0, -0.3, -0.1),
          qr(0.16, 0.07),
        ),
      );
    }
    const s = Ft(o);
    return Jr(s, [0, -0.2, -0.05], (a, c) => {
      const r = 1 + 0.14 * Math.exp(-(((c - 0) / 0.12) ** 2)) - 0.08 * Ot(-0.3, -0.7, c);
      return [r, r, r * 1.01];
    });
  });
}
function h8(t, e, n) {
  return C0(`iL|backHair2|${t}|${e}`, () => {
    const o = T.LV === 2,
      s = o ? 5 : 3,
      a = o ? 6 : 4,
      c = t === e - 1,
      r = (t === 0 ? 0.5 : 0.46) - (t / e) * 0.15,
      i = 0.46 - ((t + 1) / e) * 0.17,
      u = [],
      l = o
        ? [
            [0, -1],
            [1, 0],
            [2, 1],
          ]
        : [
            [0, -0.62],
            [2, 0.62],
          ],
      f = o ? 0.42 : 0.6;
    for (const [d, p] of l) {
      const M = p * r * 0.3,
        m = p * i * (c ? 0.42 : 0.3),
        b = r * f,
        L = c ? 0.02 : i * f,
        g = -n - (c && p === 0 ? 0.12 : 0.04),
        x = p === 0 ? -0.015 : 0.01,
        w = [
          nt(M * 0.98, t === 0 ? 0.12 : 0.05, x + (t === 0 ? 0.03 : 0)),
          nt(Yt(M, m, 0.4), -n * 0.4, x - 0.01),
          nt(Yt(M, m, 0.8), -n * 0.8, x),
          nt(m + (c ? p * 0.03 : 0), g, x + (c ? 0.04 : 0)),
        ];
      (u.push(
        wa(
          w,
          (R) => Yt(b, L, c ? Math.pow(R, 1.2) : R),
          (R) => (c ? 0.075 * (1 - 0.6 * R) : 0.075),
          s,
          a,
          nt(0, -n / 2, 0.4),
          qr(b, 0.075),
        ),
      ),
        d === 1 && u[u.length - 1].translate(0, 0, -0.012));
    }
    const h = Ft(u);
    return (
      al(h, u, o ? [0.6, 1, 0.6] : [0.8, 0.8]),
      ga(h, (d, p) => {
        const M = t === 0 ? 1 + 0.18 * Math.exp(-(((p + 0.06) / 0.12) ** 2)) : 1,
          m = 1 - 0.05 * (t / e) - (0.05 * (-p / n)) / e;
        return [M * m, M * m, M * m * 1.01];
      })
    );
  });
}
const Nt = [0, 0.45, -0.12];
function d8() {
  return C0('iL|bun2', () => {
    const t = T.LV === 2,
      e = [],
      n = 1.15,
      o = 14;
    for (let r = 0; r <= o; r++) {
      const i = r / o,
        u = i * n * _e + 0.6,
        l = 0.095 * (1 - 0.45 * i);
      e.push(nt(Nt[0] + Math.sin(u) * l, Nt[1] - 0.03 + i * 0.11, Nt[2] + Math.cos(u) * l * 0.95));
    }
    const s = wa(
        e,
        (r) => 0.085 * (1 - 0.5 * r),
        (r) => 0.075 * (1 - 0.4 * r),
        t ? 20 : 8,
        t ? 6 : 4,
        nt(Nt[0], Nt[1] - 0.06, Nt[2]),
        qr(0.085, 0.075),
      ),
      a = Se(Jo(0.085, t ? 10 : 8, t ? 7 : 6), [Nt[0], Nt[1] + 0, Nt[2]], null, [1, 0.95, 1]),
      c = Ft([s, a]);
    return Jr(c, [Nt[0], Nt[1] - 0.05, Nt[2]], (r, i) => {
      const u = 1 + 0.12 * Ot(0.44, 0.53, i);
      return [u, u, u];
    });
  });
}
function f8() {
  return C0('iL|bunCord', () =>
    Ft([
      Se(o1(0.088, 0.016, 5, 18, 8), [Nt[0], Nt[1] - 0.045, Nt[2]], [ue / 2 - 0.25, 0, 0]),
      ...(T.LV === 2
        ? [
            Se(o1(0.03, 0.01, 4, 10, 6), [0, Nt[1] - 0.07, Nt[2] + 0.1], [0.3, 0, 0.5]),
            Se(o1(0.03, 0.01, 4, 10, 6), [0.02, Nt[1] - 0.075, Nt[2] + 0.1], [0.3, 0, -0.6]),
          ]
        : []),
    ]),
  );
}
const O2 = [
    [-0.13, 0.61, -0.17],
    [0.02, 0.645, -0.13],
    [0.14, 0.6, -0.18],
  ].map((t) => nt(...t)),
  p8 = nt(Nt[0], Nt[1] - 0.02, Nt[2]),
  la = (t, e) => p8.clone().lerp(t, e);
function M8() {
  return C0('iL|sticks2', () =>
    Ft(O2.map((t) => tl(la(t, 0.35).toArray(), la(t, 0.88).toArray(), 0.015, 5, 0.014))),
  );
}
function m8() {
  return C0('iL|ash', () =>
    Ft(O2.map((t) => tl(la(t, 0.88).toArray(), la(t, 0.975).toArray(), 0.0145, 5, 0.012))),
  );
}
function b8() {
  return C0('iL|stickEmbers', () =>
    Ft(O2.map((t) => Se(el(0.021, 5, 1), la(t, 1).toArray(), null, [1, 1.5, 1]))),
  );
}
const h2 = { y0: 0.05, len: 0.43 },
  w8 = (t) => 2 * Math.pow(Math.abs(Math.cos(t * 4 + 0.25)), 0.6) - 1;
function ul(t, e, n) {
  const o = 0.28 * n,
    s = 0.58 * n;
  return (o + (s - o) * (0.18 * e + 0.82 * Math.pow(e, 1.35))) * (1 + 0.05 * Math.pow(e, 1.2) * w8(t));
}
const g8 = (t, e) => h2.y0 - e * h2.len - 0.012 * e * Math.max(0, -Math.cos(t));
function ha(t, e, n, o) {
  const s = ul(t, e, o) + n;
  return [Math.sin(t) * s, g8(t, e), Math.cos(t) * s * Qo];
}
const Zr = 0.83;
function L8(t) {
  return C0('iL|skirt|' + t, () => {
    const e = q0(40, 12, 16),
      n = q0(6, 3, 3);
    return So((o, s) => ha(o * _e, s * Zr, 0, t), e, n, { U: 9, V: 2 });
  });
}
function R8(t) {
  return C0('iL|skirtHem|' + t, () => {
    const e = q0(36, 12, 16),
      n = q0(4, 3, 2),
      s = So(
        (r, i) => {
          const u = r * _e;
          if (i <= 0.6) return ha(u, Zr + (1 - Zr) * (i / 0.6), 0.004 * (i / 0.6), t);
          const [l, f, h] = ha(u, 1, 0.004, t),
            d = Math.hypot(l, h / Qo),
            p = Math.sin(u),
            M = Math.cos(u);
          if (i <= 0.8) {
            const b = 0.028 * ((i - 0.6) / 0.2);
            return [p * (d - b), f - 0.004, M * (d - b) * Qo];
          }
          const m = 0.06 * ((i - 0.8) / 0.2);
          return [p * (d - 0.028), f - 0.004 + m, M * (d - 0.028) * Qo];
        },
        e,
        n,
        { U: 9, V: 1 },
      ),
      a = s.attributes.position,
      c = new Float32Array(a.count * 3);
    for (let r = 0; r < a.count; r++) {
      const i = a.getX(r),
        u = a.getZ(r) / Qo,
        l = Math.hypot(i, u) || 1;
      ((c[r * 3] = (i / l) * 0.97), (c[r * 3 + 1] = -0.243), (c[r * 3 + 2] = (u / l) * 0.97));
    }
    return (s.setAttribute('olN', new E0(c, 3)), s);
  });
}
function x8(t) {
  return C0('iL|skOverlap|' + t, () =>
    cl(
      [
        Xn(
          [
            [-0.78, -0.02],
            [-0.76, -0.3],
            [-0.72, -0.6],
            [-0.69, -Zr - 0.01],
          ],
          [0.13, 0.15],
          q0(8, 3, 4),
        ),
      ],
      (e, n, o) => ha(e, -n, o, t),
      0.006,
    ),
  );
}
function S8(t, e) {
  return C0(`iL|clouds|${t}|${e}`, () => {
    const n = [],
      o = q0(14, 5, 7),
      s = ul(0, 0.72, t),
      a = [
        [-0.13, 0],
        [-0.08, 0.018],
        [-0.02, 0.022],
        [0.035, 0.014],
        [0.06, -0.006],
        [0.055, -0.03],
        [0.034, -0.04],
        [0.016, -0.03],
        [0.02, -0.014],
        [0.034, -0.014],
      ],
      c = [
        [-0.04, -0.008],
        [-0.025, -0.03],
        [-0.04, -0.046],
        [-0.058, -0.04],
        [-0.054, -0.026],
        [-0.044, -0.027],
      ];
    for (let r = 0; r < e; r++) {
      const i = (r / e) * _e + 0.35,
        u = 0.68 + (r % 2) * 0.04,
        l = r % 2 ? -1 : 1,
        f = (h) => h.map(([d, p]) => [i + (l * 1.7 * d) / s, -u + (p / h2.len) * 1.7]);
      (n.push(Xn(f(a), (h) => 0.02 * (1 - 0.6 * h), o)),
        n.push(Xn(f(c), (h) => 0.015 * (1 - 0.6 * h), Math.max(4, o >> 1))));
    }
    return cl(n, (r, i, u) => ha(r, -i, u, t), 0.006);
  });
}
function X8(t) {
  return C0('iL|sash|' + t, () => {
    const n = nl(0.08, t) + 0.012,
      o = [
        [n - 0.004, 0.08 - 0.058],
        [n + 0.012, 0.08 - 0.054],
        [n + 0.017, 0.08 - 0.03],
        [n + 0.019, 0.08],
        [n + 0.017, 0.08 + 0.03],
        [n + 0.012, 0.08 + 0.054],
        [n - 0.004, 0.08 + 0.058],
      ];
    return K1(o, q0(22, 10, 10), 0, _e, !0).scale(1, 1, Qo);
  });
}
function v5(t, e, n, o, s, a) {
  return C0('iL|tail|' + t, () => {
    const c = q0(6, 2, 3),
      r = q0(4, 1, 2),
      i = (f, h, d) => {
        const p = f * 2 - 1,
          M = Yt(e, n, h),
          m = (p * M) / 2,
          b = -h * o + (a ? a * Math.abs(p) * h * h : 0);
        return [m, b, -0.02 * p * p * (1 + h) + (d ? -0.012 : 0)];
      },
      u = So((f, h) => i(f, h, !1), c, r, { U: 1, V: 1 }),
      l = So((f, h) => i(f, h, !0), c, r, { U: 1, V: 1, flip: !0 });
    return Ft([u, l]);
  });
}
const ll = { 3: [0.18, 0.15, 0.14], 2: [0.25, 0.22] };
function k8(t, e, n) {
  return C0(`iL|sleeve5|${t}|${e}|${n}`, () => {
    const o = T.LV === 2,
      s = o ? 16 : 7,
      a = o ? 4 : 2,
      c = ll[e],
      r = c.reduce((d, p) => d + p, 0),
      i = c.slice(0, t).reduce((d, p) => d + p, 0),
      u = Math.max(0, (i - (t ? 0.035 : 0)) / r),
      l = (i + c[t]) / r,
      h = So(
        (d, p) => {
          const M = Yt(u, l, p),
            m = d * _e,
            b = Math.sin(m),
            L = Math.cos(m);
          let g = 0.085 + 0.135 * Math.sin((Math.min(1, M * 1.4) * ue) / 2),
            x = 0.075 + 0.05 * Math.sin((Math.min(1, M * 1.4) * ue) / 2);
          const w = Math.max(0, (M - 0.7) / 0.3),
            R = Math.sqrt(Math.max(4e-4, 1 - w * w));
          ((g *= R), (x *= Math.sqrt(Math.max(4e-4, 1 - Math.min(1, w * 1.08) ** 2))));
          const $ = 1 + 0.05 * Math.sin(m * 3 + 1.3) * M,
            Y = 0.035 - M * r + i - 0.07 * Ot(0.45, 1, M) * (0.5 - 0.5 * n * b) * (0.4 + 0.6 * R);
          return [b * g * $, Y, L * x * $];
        },
        s,
        a,
        { U: 2.6, V: 1.4 },
      );
    return ga(h, (d, p) => {
      const M = Math.min(1, (i - p) / r),
        m = 0.3 * Ot(0.35, 1, M);
      return [1 + m, 1 + m * 0.95, 1 + m * 0.55];
    });
  });
}
const tt = 0.18,
  d2 = (t) => 1 - 0.07 * Math.exp(-((t / 0.06) ** 2));
function $8() {
  return C0('iL|cenBall', () =>
    Wr(
      q0(22, 10, 14),
      q0(14, 6, 9),
      (t, e, n) => {
        const o = d2(e) * tt;
        let s = e * tt * 0.92;
        return (e > 0.84 && (s -= (e - 0.84) * tt * 0.5), [t * o, s, n * o]);
      },
      !0,
    ),
  );
}
const hl = () => {
  const t = [];
  for (const [e, n, o] of [
    [0.5, T.LV === 2 ? 6 : 4, 0],
    [-0.42, T.LV === 2 ? 6 : 4, 0.5],
  ])
    for (let s = 0; s < n; s++) t.push({ el: e, az: ((s + o) / n) * _e, flip: e < 0 });
  return t;
};
function dl(t, e, n) {
  const o = Math.cos(e.el),
    s = Math.sin(e.el),
    a = nt(Math.sin(e.az) * o * tt * d2(s), s * tt * 0.92, Math.cos(e.az) * o * tt * d2(s)),
    c = nt(Math.sin(e.az) * o, s * 1.08, Math.cos(e.az) * o).normalize(),
    r = new le().setFromUnitVectors(nt(0, 0, 1), c),
    i = nt(0, 1, 0).applyQuaternion(r),
    u = nt(0, e.flip ? -1 : 1, 0)
      .sub(c.clone().multiplyScalar(c.y * (e.flip ? -1 : 1)))
      .normalize(),
    l = Math.atan2(i.clone().cross(u).dot(c), i.dot(u));
  return (
    r.multiply(new le().setFromAxisAngle(nt(0, 0, 1), l)),
    t.applyQuaternion(r).translate(a.x + c.x * n, a.y + c.y * n, a.z + c.z * n)
  );
}
function f2(t, e, n) {
  const o = [];
  for (let s = 0; s < n; s++) {
    const a = (s / n) * _e,
      c = Math.cos(a);
    o.push([
      Math.sin(a) * t * (1 - 0.55 * Math.max(0, c)),
      -c * e * 0.5 + (c < 0 ? 0.25 * e * Math.pow(-c, 3) : 0),
    ]);
  }
  return o;
}
function y8(t, e, n) {
  const o = f2(t, e, n),
    s = [0, 0, 0],
    a = [];
  for (const [r, i] of o) s.push(r, i, 0);
  for (let r = 0; r < n; r++) a.push(0, 1 + r, 1 + ((r + 1) % n));
  const c = jr(s, a);
  return (
    c.setAttribute(
      'normal',
      new W(
        new Float32Array(s.length).map((r, i) => (i % 3 === 2 ? 1 : 0)),
        3,
      ),
    ),
    c
  );
}
function A8() {
  return C0('iL|cenGlow', () => Ft(hl().map((t) => dl(y8(0.028, 0.06, q0(14, 6, 8)), t, 0.003))));
}
function E8() {
  return C0('iL|cenRims', () =>
    Ft(
      hl().map((t) => {
        const e = q0(14, 6, 8),
          n = f2(0.038, 0.08, e),
          o = f2(0.027, 0.06, e),
          s = [],
          a = [];
        for (let r = 0; r <= e; r++) {
          const i = n[r % e],
            u = o[r % e];
          s.push(i[0], i[1], 0, u[0], u[1], 0.003);
        }
        for (let r = 1; r <= e; r++) {
          const i = r * 2;
          a.push(i - 2, i - 1, i, i - 1, i + 1, i);
        }
        const c = jr(s, a);
        return (
          c.setAttribute(
            'normal',
            new W(
              new Float32Array(s.length).map((r, i) => (i % 3 === 2 ? 1 : 0)),
              3,
            ),
          ),
          dl(c, t, 0.002)
        );
      }),
    ),
  );
}
function V8() {
  return C0('iL|cenGold', () => {
    const t = T.LV === 2,
      e = [];
    if (
      (e.push(
        K1(
          [
            [tt * 0.93, -0.03],
            [tt * 0.99, -0.026],
            [tt * 1, -0.012],
            [tt * 0.985, 0],
            [tt * 1, 0.012],
            [tt * 0.99, 0.026],
            [tt * 0.93, 0.03],
          ],
          q0(22, 10, 10),
          0,
          _e,
          !0,
        ),
      ),
      e.push(
        K1(
          [
            [0, tt * 0.84],
            [0.07, tt * 0.84],
            [0.08, tt * 0.88],
            [0.062, tt * 0.95],
            [0.04, tt * 1.02],
            [0.05, tt * 1.1],
            [0.038, tt * 1.2],
            [0.012, tt * 1.27],
            [0, tt * 1.29],
          ],
          q0(14, 6, 8),
          0,
          _e,
          !0,
        ),
      ),
      e.push(Se(o1(0.024, 0.008, 4, 10, 6), [0, tt * 1.29 + 0.024, 0], [0, 0, 0])),
      t)
    )
      for (const n of [0, ue / 2]) e.push(Se(o1(tt * 0.975, 0.009, 3, 18, 8), [0, 0, 0], [0, n, 0]));
    return (
      e.push(
        K1(
          [
            [0, -tt * 0.98],
            [0.04, -tt * 0.96],
            [0.05, -tt * 1.02],
            [0.034, -tt * 1.1],
            [0.016, -tt * 1.14],
            [0, -tt * 1.15],
          ],
          q0(12, 6, 8),
          0,
          _e,
          !0,
        ),
      ),
      Ft(
        e.map(
          (n) => (
            n.attributes.uv ||
              n.setAttribute('uv', new W(new Float32Array(n.attributes.position.count * 2), 2)),
            n
          ),
        ),
      )
    );
  });
}
function G8(t) {
  return C0('iL|link|' + t, () => {
    const e = [],
      n = T.LV === 2 ? 2 : 1;
    for (let o = 0; o < n; o++) {
      const s = (-t * (o + 0.5)) / n;
      e.push(Se(o1(0.022, 0.0075, 4, 10, 6), [0, s, 0], [0, o % 2 ? ue / 2 : 0, ue / 2], [1.55, 1, 1]));
    }
    return Ft(e);
  });
}
function T8() {
  return C0('iL|tassel', () =>
    Ft([
      Se(Jo(0.028, q0(10, 5, 6), q0(8, 4, 5)), [0, -0.026, 0]),
      K1(
        [
          [0, -0.17],
          [0.034, -0.166],
          [0.04, -0.12],
          [0.022, -0.068],
          [0.016, -0.06],
          [0.02, -0.054],
          [0, -0.05],
        ],
        q0(12, 5, 7),
        0,
        _e,
        !1,
      ),
    ]),
  );
}
function zc() {
  return C0('iL|puff2', () => {
    const t = T.LV === 2,
      e = Ft(
        t
          ? [Jo(1, 9, 6), Se(Jo(0.72, 7, 5), [0.62, 0.18, 0.18]), Se(Jo(0.64, 7, 5), [-0.56, 0.12, -0.16])]
          : [Jo(1, 8, 6), Se(el(0.7, 6, 1), [0.6, 0.1, 0.1])],
      );
    return ga(e, (n, o) => {
      const s = 0.9 + 0.12 * Ot(-0.8, 0.8, o);
      return [s * 0.98, s * 0.97, s];
    });
  });
}
const B8 = on({
    SRX: -1.2,
    SRZ: 0.62,
    ERX: -0.75,
    SLX: -0.2,
    SLZ: 0.28,
    ELX: -1.25,
    HZ: 0.14,
    HX: 0.1,
    TX: -0.03,
    BX: -0.02,
    LRZ: 0.04,
    LLZ: 0.04,
  }),
  Z8 = {
    atk: [
      on({ SRX: -2.3, SRZ: 0.55, ERX: -0.7, TY: -0.45, HY: 0.3, BX: -0.06 }),
      on({ SRX: -1.35, SRZ: -0.05, ERX: -0.1, TY: 0.45, HY: -0.3, BX: 0.2, BF: 0.1, LRX: -0.3, KR: 0.3 }),
    ],
    atk2: [
      on({ SRX: -1.2, SRZ: -0.45, ERX: -1.1, TY: 0.5, HY: -0.3 }),
      on({ SRX: -1.3, SRZ: 1.3, ERX: -0.1, TY: -0.5, HY: 0.3, BX: 0.1 }),
    ],
    cast: on({
      SLX: -1.45,
      SLZ: -0.3,
      ELX: -1.75,
      HX: 0.2,
      HY: -0.2,
      HZ: 0.05,
      BX: 0.12,
      TY: 0.2,
      SRX: -0.8,
      SRZ: 0.45,
      ERX: -0.8,
    }),
    castUp: [
      on({
        SRX: -3,
        SRZ: 0.12,
        ERX: -0.15,
        HX: -0.45,
        BX: -0.12,
        TX: -0.06,
        SLX: -0.5,
        SLZ: 0.6,
        ELX: -0.9,
        HZ: 0,
      }),
      on({
        SRX: -1.35,
        SRZ: 0.1,
        ERX: -0.1,
        BX: 0.35,
        BY: -0.1,
        HX: 0.05,
        SLX: -0.3,
        SLZ: 0.5,
        LRX: -0.3,
        LLX: -0.3,
        KR: 0.4,
        KL: 0.4,
      }),
    ],
    spin: on({
      SRX: -0.1,
      SRZ: 1.45,
      ERX: -0.05,
      SLX: 0.1,
      SLZ: 0.85,
      ELX: -0.5,
      BX: 0.04,
      HX: -0.05,
      HZ: 0,
    }),
    dash: on({
      BX: 0.35,
      BY: -0.04,
      BF: 0.12,
      HX: -0.25,
      HZ: 0,
      SRX: 0.55,
      SLX: 0.75,
      SRZ: 0.35,
      SLZ: 0.35,
      ERX: -0.3,
      ELX: -0.3,
      LRX: -0.15,
      LLX: 0.2,
      KR: 0.1,
      KL: 0.1,
    }),
    hit: on({
      BX: -0.18,
      BY: -0.03,
      HX: -0.25,
      TX: -0.1,
      SRZ: 0.5,
      SLZ: 0.55,
      SRX: -0.8,
      SLX: -0.45,
      ERX: -0.9,
      ELX: -0.8,
    }),
  };
function v8(t) {
  const e = T.LV,
    n = e === 2,
    o = 1.8,
    s = 0.88,
    a = E6({
      scale: o,
      tw: s,
      top: pn,
      legs: { thigh: pn, shin: pn, foot: hr, thick: 1 },
      arms: { upper: pn, shoulder: pn, forearm: pn, hand: Zc, thick: 0.95, cuff: Na },
      face: { none: !0, skin: Zc },
      headGeo: C6,
    }),
    { M: c, torso: r, head: i, rig: u } = a,
    l = c.t(hr),
    f = c.t(Y6),
    h = c.t(_6),
    d = c.t(Na);
  c.t(pn);
  const p = c.t(z6),
    M = c.t(Zc);
  r.add(
    Vt(
      T.blendTo(
        F0(
          C0('iL|neck', () =>
            T.shapedRevolve(
              [
                [0.07, 0.38],
                [0.066, 0.46],
                [0.06, 0.52],
                [0.058, 0.58],
                [0, 0.62],
              ],
              q0(12, 6, 6),
              (P, s0, V) => [P, s0, V * 0.9 - 0.006],
            ),
          ),
          M,
          { outline: !1 },
        ),
        a.neck,
        (P, s0) => Ot(0.43, 0.53, s0),
      ),
      0.35,
    ),
  );
  const m = (P, s0 = 3.2) => v6(P, 'brocade', s0, 0.28),
    b = (P, s0) => Ae(P, 'hair', s0, 0.22);
  m(r.children[0]);
  for (const P of [a.shR, a.shL, a.elR, a.elL, a.hipR, a.hipL, a.kneeR, a.kneeL])
    for (const s0 of P.children) {
      if (!s0.isMesh) continue;
      const V = s0.material.color.getHex();
      V === pn ? m(s0) : V === Na && Ae(Vt(s0, 0.5), 'twill', [6, 1], 0.5);
    }
  for (const P of [a.hipR, a.hipL]) for (const s0 of P.children.slice()) s0.isMesh && P.remove(s0);
  for (const P of [a.kneeR, a.kneeL])
    for (const s0 of P.children.slice()) s0.isMesh && s0.material.color.getHex() === pn && P.remove(s0);
  for (const P of a.shoes || []) ((P.geometry = U6()), Ae(P, 'felt', [2, 1], 0.4));
  (i.add(F0(j6(), Bc(...K6), { outline: !1, cast: !1 })),
    i.add(F0(J6(), Ka(hr), { outline: !1 })),
    i.add(F0(Q6(), Ka(11836074), { outline: !1 })),
    i.add(F0(t8(), Ka(A5), { outline: !1 })),
    n && i.add(F0(e8(), Ka(14262428), { outline: !1 })),
    i.add(Vt(F0(n8(), M, { outline: !1 }), 0.35)),
    i.add(F0(o8(), c.t(E5), { outline: !1 })),
    (a.eyes = []),
    i.add(Vt(uo(F0(s8(), l, { outline: Vn }), 1), 0.5)),
    i.add(Ae(Vt(F0(a8(), c.t(3813976), { outline: !1 }), 0.3), 'engrave', [3, 1], 0.4)),
    i.add(b(Vt(F0(u8(), p, { outline: Gs }), 0.5), [6, 2])),
    i.add(b(Vt(uo(F0(i8(), p, { outline: Gs }), 0.38), 0.5), [10, 2])),
    i.add(b(Vt(uo(F0(l8(), p, { outline: Vn }), 1.2), 0.5), [5, 1.5])),
    i.add(b(Vt(uo(F0(d8(), p, { outline: Vn }), 0.6), 0.4), [5, 2])),
    i.add(Vt(F0(f8(), d, { outline: !1 }), 0.5)),
    i.add(Vt(F0(M8(), f, { outline: !1 }), 0.2)),
    i.add(F0(m8(), c.t(10262182), { outline: !1 })),
    i.add(F0(b8(), Bc(...P6), { outline: !1, cast: !1 })));
  const L = E1(new j());
  (L.position.set(0, 0.7, -0.15),
    i.add(L),
    e && L.add(F0(zc(), c.t(vc), { outline: !1, cast: !1, scale: [0.03, 0.026, 0.03] })),
    n &&
      L.add(
        F0(zc(), c.t(vc), {
          outline: !1,
          cast: !1,
          pos: [0.04, -0.045, -0.01],
          scale: [0.022, 0.018, 0.022],
        }),
      ));
  const g = Pa(i, [0, 0.06, -0.36], n ? 4 : 3, n ? [0.27, 0.27, 0.25] : [0.36, 0.34], (P, s0) => {
    const V = n ? 4 : 3,
      k = n ? 0.29 : 0.38;
    P.add(b(Vt(F0(h8(s0, V, k), p, { outline: Vn }), 0.5), [3, 1.4]));
  });
  B6(a, Na, 0.06);
  for (const P of r.children.slice(-2)) P.isMesh && Ae(Vt(P, 0.3), 'border', [10, 1], 0.6, V5);
  (r.add(
    Vt(
      F0(
        C0('iL|under', () =>
          Se(o1(0.155, 0.02, 5, 18, 8), [0, 0.45, 0.012], [ue / 2 + 0.25, 0, 0], [1, 0.92, 1]),
        ),
        c.t(E5),
        { outline: !1 },
      ),
      0.4,
    ),
  ),
    r.add(Ae(Vt(F0(X8(s), f, { outline: Vn }), 0.5), 'silk', [12, 6], 0.55)));
  const x = (P) => nl(P, s) * Qo;
  r.add(
    Ae(
      Vt(
        uo(
          F0(
            C0('iL|knot', () => Se(Jo(0.05, 12, 8), [0.07, 0.07, x(0.07) + 0.035], null, [1.1, 0.85, 0.6])),
            f,
            { outline: Vn },
          ),
          0.6,
        ),
        0.5,
      ),
      'silk',
      [2, 2],
      0.5,
    ),
  );
  const w = Pa(r, [0.07, 0.04, x(0.04) + 0.04], n ? 3 : 2, [0.15, 0.15], (P, s0) => {
    const V = n ? 3 : 2,
      k = s0 === V - 1;
    (P.add(
      Ae(
        Vt(
          uo(
            F0(v5(`a${s0}${V}`, 0.08, 0.075, 0.16, 0.012, k ? 0.05 : 0), f, {
              outline: Vn,
              pos: [-0.028, 0, 0],
              rot: [0, 0, 0.07],
            }),
            0.6,
          ),
          0.5,
        ),
        'silk',
        [2, 3],
        0.5,
      ),
    ),
      P.add(
        Ae(
          Vt(
            uo(
              F0(v5(`b${s0}${V}`, 0.065, 0.06, k ? 0.12 : 0.15, 0.012, k ? 0.04 : 0), c.t(A5), {
                outline: Vn,
                pos: [0.035, 0, 0.01],
                rot: [0, 0, -0.09],
              }),
              0.6,
            ),
            0.5,
          ),
          'silk',
          [2, 3],
          0.5,
        ),
      ));
  });
  (u.add(m(F0(L8(s), c.t(pn, { side: xe }), { outline: Gs }))),
    u.add(Ae(Vt(F0(R8(s), d, { outline: Gs }), 0.3), 'border', [16, 1], 0.55, V5)),
    u.add(Ae(F0(x8(s), d, { outline: !1 }), 'twill', [1, 6], 0.4)),
    u.add(F0(S8(s, n ? 6 : 5), l, { outline: !1 })));
  const R = n ? 3 : 2,
    $ = [a.elR, a.elL].map((P, s0) =>
      Pa(P, [0, 0, 0], R, ll[R], (V, k) => {
        V.add(
          m(
            F0(k8(k, R, s0 ? 1 : -1), c.t(pn, { side: xe }), {
              outline: Vn,
              rot: [0, (s0 ? 1 : -1) * 1.05, 0],
              pos: [(s0 ? 1 : -1) * 0.015, 0, 0],
            }),
          ),
        );
      }),
    ),
    Y = n ? 4 : 3,
    z = n ? 0.095 : 0.125,
    _ = Pa(a.handR, [0, -0.06, 0.02], Y, Array(Y).fill(z), (P) => {
      P.add(Ae(Vt(F0(G8(z), h, { outline: !1 }), 1), 'engrave', [1, 1], 0.4));
    }),
    X = E1(new j());
  ((X.position.y = -z - tt * 1.29 - 0.05),
    _[Y - 1].add(X),
    X.add(Ae(Vt(F0($8(), c.t(I6), { outline: Gs }), 1), 'engrave', [4, 2], 0.45, 13232342)),
    X.add(Ae(Vt(F0(V8(), h, { outline: !1 }), 1), 'engrave', [3, 1], 0.5)),
    X.add(Vt(F0(E8(), h, { outline: !1 }), 1)),
    X.add(F0(A8(), Bc(...N6), { outline: !1, cast: !1 })));
  const G = E1(new j());
  ((G.position.y = -tt * 1.15),
    X.add(G),
    G.add(Ae(Vt(uo(F0(T8(), f, { outline: Vn }), 0.7), 0.4), 'hair', [5, 1.4], 0.6)));
  const O = E1(new j());
  ((O.position.y = tt * 1.3 + 0.06), X.add(O));
  const x0 = [];
  for (let P = 0; P < 4; P++) {
    const s0 = E1(new j());
    (O.add(s0), x0.push(s0), s0.add(F0(zc(), c.t(vc), { outline: !1, cast: !1 })));
  }
  ((a.anchors.censer = X), (a.anchors.weaponTip = X));
  const Z0 = { rx: 0, rz: 0 };
  return (
    a.sec.push((P, s0) => {
      const V = P.time + P.seed,
        k = D6(P),
        y = P.act ? P.actT / P.actDur : 0;
      let v = Math.sin(V * 1.05) * 0.2 + 0.4 * P.run + Math.sin(P.runPh * 2) * 0.08 * P.run,
        N = Math.sin(V * 0.75) * 0.12 + 0.06,
        D = 7,
        r0 = 0;
      if (P.act === 'attack') {
        const A = G5(y),
          Z = T5(y);
        ((v = Yt(v, Yt(1.6, -1.55, Z), A)), (D = 16));
      } else if (P.act === 'attack2') {
        const A = G5(y),
          Z = T5(y);
        ((N = Yt(N, Yt(1.1, -1.55, Z), A)), (v = Yt(v, -0.3, A)), (D = 16));
      } else if (P.act === 'spin') {
        const A = Yc(P, 'spin', 0.1, 0.9);
        ((N = Yt(N, -1.45, A)), (v = Yt(v, 0.15, A)), (r0 = A), (D = 22));
      } else if (P.act === 'castUp') {
        const A = In(0.05, 0.25, y) * (1 - In(0.72, 0.8, y)),
          Z = P.actT * 13;
        ((v = Yt(v, Math.cos(Z) * 1.5, A)),
          (N = Yt(N, Math.sin(Z) * 1.5, A)),
          (r0 = A),
          (D = A > 0.5 ? 60 : 14));
        const I = In(0.75, 0.84, y);
        ((v = Yt(v, -1, I)), (N = Yt(N, 0, I)));
      } else if (P.act === 'dash') {
        const A = Yc(P, 'dash');
        ((v = Yt(v, 1.15, A)), (D = 12));
      } else if (P.act === 'cast') {
        const A = Yc(P, 'cast');
        v = Yt(v, 0.15, A);
      }
      P.dead && ((v = 0), (N = 0));
      const S0 = s0 > 0 ? 1 - Math.exp(-D * s0) : 1;
      ((Z0.rx += (v - Z0.rx) * S0), (Z0.rz += (N - Z0.rz) * S0), lr(_[0], a.spinG, 1, Z0.rx, Z0.rz));
      for (let A = 1; A < Y; A++)
        _[A].rotation.set(
          (Math.sin(V * 2.1 - A) * 0.08 + (Z0.rx - v) * 0.25) * (1 - r0),
          0,
          ((Z0.rz - N) * 0.25 + Math.sin(V * 1.6 - A) * 0.05) * (1 - r0),
        );
      (lr(
        G,
        a.spinG,
        0.85,
        Math.sin(V * 2.2) * 0.12 + (Z0.rx - v) * 0.4,
        Math.sin(V * 1.7) * 0.1 + (Z0.rz - N) * 0.4,
      ),
        lr(O, a.spinG, 1, -Z0.rx * 0.25, -Z0.rz * 0.25));
      for (let A = 0; A < 4; A++) {
        const Z = (V * 0.38 + A / 4) % 1,
          I = Math.pow(Math.sin(ue * Math.min(1, Z * 1.15)), 0.6) * (0.06 + Z * 0.11) * (P.dead ? 0.3 : 1);
        (x0[A].position.set(
          Math.sin(V * 1.3 + A * 2.1) * 0.07 * Z,
          0.02 + Z * 0.62,
          Math.cos(V * 1.1 + A) * 0.05 * Z,
        ),
          x0[A].scale.set(Math.max(1e-4, I * 1.25), Math.max(1e-4, I * 0.8), Math.max(1e-4, I * 1.25)));
      }
      {
        const A = (V * 0.3) % 1,
          Z = 0.75 + 0.35 * Math.sin(ue * A) * (P.dead ? 0.2 : 1);
        (L.position.set(Math.sin(V * 0.9) * 0.02, 0.69 + 0.025 * Math.sin(V * 1.3), -0.15),
          L.scale.setScalar(Math.max(1e-4, Z)));
      }
      for (let A = 0; A < 2; A++)
        _c(
          $[A],
          a.spinG,
          0.85,
          0.05 + k * 0.9 + Math.sin(V * 6 + A) * 0.06 * k,
          A ? 0.1 : -0.1,
          0.05,
          P,
          A * 1.3,
          0.6 + k,
        );
      (_c(
        g,
        a.spinG,
        0.85,
        0.12 + k * 0.8 + Math.sin(V * 7) * 0.05 * k,
        Math.sin(V * 0.9) * 0.06,
        0.06,
        P,
        0,
        0.6 + k,
      ),
        _c(w, a.spinG, 0.8, -0.05 + k * 0.7, Math.sin(V * 1.2) * 0.08, 0.04, P, 0.5, 0.6 + k));
    }),
    (a.preBake = () => {
      for (const P of x0) P.scale.setScalar(1);
      L.scale.setScalar(1);
    }),
    V6(a, {
      styleObj: Z8,
      radius: 0.85,
      holdR: !0,
      nod: !0,
      runHz: 1,
      stride: 0.32,
      lean: 0.4,
      bob: 0.35,
      kMul: 0.65,
      deadLift: 0.3,
      rest: B8,
      opts: t,
      key: 'inkL_incense1',
      runPose: on({ SLX: 0.45, SLZ: 0.3, ELX: -0.4, HZ: 0.06 }),
    })
  );
}
function Y8(t = {}) {
  return (T.begin(t), T.LV === 0 ? k2('incense', t) : v8(t));
}
const {
    buildBiped: _8,
    finish: H8,
    geo: I0,
    merged: me,
    xf: mt,
    part: i0,
    sph: Re,
    cyl: Oa,
    capsule: Y5,
    boxG: _5,
    coneAt: Z1,
    rodBetween: F2,
    torusRaw: H5,
    gem: qo,
    sg: _0,
    sphPart: p2,
    revolve: Xo,
    K: Bn,
    basic: po,
    basicHDR: Fa,
    J: Fo,
    outlineThin: ge,
    outlineMed: Ts,
    onSurf: vr,
    hangDown: fr,
    torsoBandGeo: z8,
    torsoStripGeo: I8,
    ringG: K8,
    CI: Ic,
    TORSO_SZ: N1,
    HEAD_R: C2,
    HIT: N8,
    BL2_W: P8,
    BL2_S: D8,
    gl: vt,
    pt: lo,
    ptRaw: te,
    olk: Kc,
    ss: Ut,
    shade: qm,
    lockTube: fl,
    tintBy: U2,
    tintRatio: O8,
    seamNormals: Yr,
    shapedSphere: M2,
    shapedRevolve: W2,
    buildEye: jm,
    arcG: F8,
    HAIR_UV: pl,
    headPt: Nc,
    blendTo: C8,
  } = T,
  it = Math.PI,
  ce = it * 2,
  m2 = 0.92,
  b2 = 0.96,
  c1 = C2,
  ko = C2 * m2,
  P1 = C2 * b2,
  w2 = 2367548,
  U8 = 1183260,
  W8 = 13120811,
  q8 = 9314850,
  z5 = 14463567,
  Ee = 15657180,
  j8 = 13485236,
  J8 = 14936304,
  Io = 3095420,
  Q8 = 6275744,
  tM = [2.6, 0.32, 0.18],
  eM = [1.75, 1.62, 1.22],
  nM = [1.35, 1.25, 0.9],
  Cn = (t, e, n) => {
    const o = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return o * o * (3 - 2 * o);
  },
  da = (t, e, n) => (t < e ? e : t > n ? n : t),
  vn = (t, e, n) => t + (e - t) * n,
  oM = (t, e, n = 0.12, o = 0.85) =>
    t.act === e ? Cn(0, n, t.actT / t.actDur) * (1 - Cn(o, 1, t.actT / t.actDur)) : 0;
function sM(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, Cn(0, 0.15, n) * (1 - Cn(0.8, 1, n)));
  }
  return e;
}
function Ca(t, e, n, o, s) {
  const a = [];
  let c = t;
  for (let r = 0; r < n; r++) {
    const i = Fo(new j());
    (r === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -o[r - 1]),
      c.add(i),
      s(i, r),
      a.push(i),
      (c = i));
  }
  return a;
}
function Ua(t, e, n, o, s, a, c, r = 0, i = 1) {
  const u = c.time + c.seed;
  fr(t[0], e, n, o, s);
  for (let l = 1; l < t.length; l++)
    t[l].rotation.set(
      a * l * 0.5 + Math.sin(u * 2.3 - l * 0.9 + r) * 0.12 * i,
      0,
      Math.sin(u * 1.7 - l * 0.8 + r) * 0.1 * i,
    );
}
function Ml(t, e, n, o = 0, s = 0, a = null, c = null) {
  const r = new ot();
  return (
    c ? vr(r, e, n, o, s, c[0], c[1], c[2]) : vr(r, e, n, o, s),
    a && r.scale.set(a[0], a[1], a[2]),
    r.updateMatrix(),
    t.clone().applyMatrix4(r.matrix)
  );
}
function Wa(t, e, n = 0.008) {
  return I0('pL|hink|' + t, () => {
    const o = [];
    for (const s of e) {
      const a = s.p,
        c = a.length - 1;
      for (let r = 0; r < c; r++) {
        const [i, u] = a[r],
          [l, f] = a[r + 1],
          h = s.w[0] + (s.w[1] - s.w[0]) * ((r + 0.5) / c);
        o.push(
          Ml(
            new _l(Math.hypot(l - i, f - u) + h * 0.55, h),
            (i + l) / 2,
            (u + f) / 2,
            n,
            Math.atan2(f - u, l - i),
          ),
        );
      }
    }
    return me(o);
  });
}
function aM(t, e) {
  const n = [];
  for (const o of e.sides || [-1, 1]) {
    const s = new j();
    vr(s, o * e.x, e.y, e.lift ?? -0.006, o * (e.roll || 0));
    const a = Re(1, 10, 7);
    (s.add(i0(a, po(e.socket ?? U8), { outline: !1, scale: [e.w * 1.32, e.h * 1.5, 0.03] })),
      s.add(i0(a, e.glow, { outline: !1, cast: !1, pos: [0, 0, 0.012], scale: [e.w, e.h, 0.03] })),
      e.slit &&
        s.add(
          i0(Re(1, 8, 6), po(1444364), {
            outline: !1,
            pos: [0, 0, 0.026],
            scale: [e.w * 0.2, e.h * 0.9, 0.016],
          }),
        ),
      (e.parent ? e.parent(o) : t).add(s),
      n.push(s));
  }
  return n;
}
function ml(t) {
  const e = t.attributes.position,
    n = t.index.array;
  let o = 0;
  for (let s = 0; s < n.length; s += 3) {
    const a = n[s],
      c = n[s + 1],
      r = n[s + 2],
      i = e.getX(a),
      u = e.getY(a),
      l = e.getZ(a),
      f = e.getX(c),
      h = e.getY(c),
      d = e.getZ(c),
      p = e.getX(r),
      M = e.getY(r),
      m = e.getZ(r);
    o += i * (h * m - d * M) - u * (f * m - d * p) + l * (f * M - h * p);
  }
  if (o < 0)
    for (let s = 0; s < n.length; s += 3) {
      const a = n[s + 1];
      ((n[s + 1] = n[s + 2]), (n[s + 2] = a));
    }
  return (t.computeVertexNormals(), t);
}
function bl(t) {
  const e = t.y / ko,
    n = t.z / P1,
    o = Ut(-0.18, -1, e),
    s = Ut(-0.35, 0.6, n);
  if (((t.x *= 1 - (0.1 + 0.08 * s) * o), n > 0)) {
    const a = Ut(-0.5, -0.9, e) * n * n * Math.max(0, 1 - Math.abs(t.x) / 0.19);
    ((t.z += 0.02 * a), (t.y -= 0.012 * a));
  }
  return (n < 0.2 && (t.z -= 0.035 * o * Ut(0.2, -0.7, n)), t);
}
const Bs = new E(),
  qa = new E();
function _r(t, e, n) {
  const o = c1 * Math.cos(e) * Math.sin(t),
    s = ko * Math.sin(e),
    a = P1 * Math.cos(e) * Math.cos(t);
  return (
    Bs.set(o, s, a),
    bl(Bs),
    qa.set(o / (c1 * c1), s / (ko * ko), a / (P1 * P1)).normalize(),
    new E(Bs.x + qa.x * n, Bs.y + qa.y * n, Bs.z + qa.z * n)
  );
}
function rM(t, e, n, o, s, a = 0.12, c = 0) {
  const r = t.map((i) => (i.isVector3 ? i : _r(i[0], i[1], i[2])));
  return fl(
    r,
    (i) => e * (1 - (1 - a) * Math.pow(i, 1.3)) * (0.75 + 0.25 * Math.min(1, i * 5)),
    (i) => n * (1 - 0.7 * i),
    o,
    s,
    void 0,
    c,
  );
}
const cM = (t) => t.map((e) => (e.isVector3 ? new E(-e.x, e.y, e.z) : [-e[0], e[1], e[2]]));
function $1(t, e) {
  return I0('pL|cloth|' + t, () => {
    const n = e.nv,
      o = e.ns,
      s = e.len,
      a = [],
      c = [],
      r = [],
      i = o + 1,
      u = e.v0 ?? 0,
      l = e.v1 ?? 1,
      f = [];
    for (let d = 0; d <= n; d++) {
      const p = u + ((l - u) * d) / n,
        M = e.w(p),
        m = e.curl ? e.curl(p) : 0,
        b = e.bend ? e.bend(p) : 0,
        L = e.th;
      for (let g = 0; g <= o; g++) {
        const x = (g / o) * ce,
          w = Math.cos(x),
          R = Math.sin(x);
        (a.push((w * M) / 2, -p * s, (R * L) / 2 + m * (1 - w * w) + b), c.push((g / o) * M * 2, p * s));
      }
      if ((f.push([0, -p * s, m + b]), d < n))
        for (let g = 0; g < o; g++) {
          const x = d * i + g,
            w = x + i;
          r.push(x, w, x + 1, x + 1, w, w + 1);
        }
    }
    for (const [d, p] of [
      [0, f[0]],
      [n, f[n]],
    ]) {
      const M = a.length / 3;
      (a.push(p[0], p[1], p[2]), c.push(e.w(d ? l : u), p[1] * -1));
      for (let m = 0; m < o; m++) r.push(M, d * i + m, d * i + m + 1);
    }
    const h = new $0();
    return (
      h.setAttribute('position', new W(a, 3)),
      h.setAttribute('uv', new W(c, 2)),
      h.setIndex(r),
      ml(h),
      Yr(h)
    );
  });
}
function g2(t, e, n, o = 3) {
  const s = [],
    a = [],
    c = [];
  for (const l of t) {
    const f = l.p,
      h = Math.max(1, (f.length - 1) * o),
      d = s.length / 3,
      p = (M) => {
        const m = M * (f.length - 1),
          b = Math.min(f.length - 2, Math.floor(m)),
          L = m - b;
        return [f[b][0] + (f[b + 1][0] - f[b][0]) * L, f[b][1] + (f[b + 1][1] - f[b][1]) * L];
      };
    for (let M = 0; M <= h; M++) {
      const m = M / h,
        [b, L] = p(m),
        [g, x] = p(Math.max(0, m - 0.5 / h)),
        [w, R] = p(Math.min(1, m + 0.5 / h));
      let $ = w - g,
        Y = R - x;
      const z = Math.hypot($, Y) || 1;
      (($ /= z), (Y /= z));
      const _ = ((l.w[0] + (l.w[1] - l.w[0]) * m) / 2) * (m === 0 || m === 1 ? 0.7 : 1);
      for (const X of [-1, 1]) {
        const G = b - Y * _ * X,
          O = L + $ * _ * X;
        (s.push(G, O, e(G) * 1 + n * 0), a.push(0, 0, n));
      }
      if (M) {
        const X = d + M * 2;
        c.push(X - 2, X - 1, X, X - 1, X + 1, X);
      }
    }
  }
  const r = new $0();
  (r.setAttribute('position', new W(s, 3)), r.setAttribute('normal', new W(a, 3)), r.setIndex(c));
  const i = r.index.array,
    u = r.attributes.position;
  for (let l = 0; l < i.length; l += 3) {
    const f = u.getX(i[l]),
      h = u.getY(i[l]),
      d = u.getX(i[l + 1]),
      p = u.getY(i[l + 1]),
      M = u.getX(i[l + 2]),
      m = u.getY(i[l + 2]);
    if (((d - f) * (m - h) - (p - h) * (M - f)) * n < 0) {
      const b = i[l + 1];
      ((i[l + 1] = i[l + 2]), (i[l + 2] = b));
    }
  }
  return r;
}
function iM(t) {
  return I0('pL|torso|' + t, () => {
    const e =
      T.LV === 2
        ? [
            [0.001, -0.03],
            [0.262, -0.03],
            [0.254, 0.03],
            [0.26, 0.1],
            [0.272, 0.17],
            [0.27, 0.22],
            [0.25, 0.33],
            [0.21, 0.41],
            [0.14, 0.47],
            [0.06, 0.5],
            [0.001, 0.505],
          ]
        : [
            [0.262, -0.03],
            [0.254, 0.04],
            [0.27, 0.17],
            [0.25, 0.33],
            [0.21, 0.41],
            [0.12, 0.48],
            [0, 0.505],
          ];
    return W2(
      e.map(([n, o]) => [n * t, o]),
      _0(20, 10, 10),
      (n, o, s) => {
        const a = Math.hypot(n, s) || 1,
          c = (n / a) ** 2,
          r = Ut(0.24, 0.35, o) * Ut(0.47, 0.39, o);
        return [n * (1 + 0.12 * c * r), o + 0.012 * c * r, s];
      },
      !0,
    );
  });
}
const Un = { rT: 0.266, rB: 0.478, len: 0.6, band: 0.87 },
  wl = (t, e) =>
    (Un.rT + (Un.rB - Un.rT) * Math.pow(e, 1.15)) *
    (1 + 0.05 * Math.pow(e, 1.4) * Math.sin(t * 8 + 0.4) + 0.014 * e * e * Math.sin(t * 15 + 1)),
  gl = (t, e) => 0.05 - e * Un.len - 0.016 * Math.max(0, -Math.cos(t)) * e;
function I5(t) {
  return I0('pL|skirt|' + t, () => {
    const e = t === 'band',
      n = _0(36, 14, 18),
      o = _0(5, 1, 2),
      s = e
        ? [
            [Un.band, 0, 0],
            [1, 0, 0],
            null,
            [1, 0, 0],
            [1, -0.03, 0.002],
            null,
            [1, -0.03, 0.002],
            [0.93, -0.032, 0],
          ]
        : Array.from({ length: o + 1 }, (f, h) => [h / o, 0, 0]),
      a = [],
      c = [],
      r = [];
    for (const f of s) {
      if (!f) continue;
      const [h, d, p] = f;
      for (let M = 0; M <= n; M++) {
        const m = (M / n) * ce,
          b = wl(m, h) + (e ? 0.007 : 0) + d;
        (a.push(Math.sin(m) * b, gl(m, h) + p, Math.cos(m) * b * N1),
          r.push(m / ce, (e ? h - Un.band : h) * Un.len));
      }
    }
    const i = n + 1;
    let u = 0;
    for (let f = 0; f < s.length - 1; f++)
      if (s[f]) {
        if (s[f + 1])
          for (let h = 0; h < n; h++) {
            const d = u * i + h,
              p = d + i;
            c.push(d, p, d + 1, d + 1, p, p + 1);
          }
        u++;
      }
    const l = new $0();
    if (
      (l.setAttribute('position', new W(a, 3)),
      l.setAttribute('uv', new W(r, 2)),
      (l.userData.uvU = (ce * (Un.rT + Un.rB)) / 2),
      l.setIndex(c),
      l.computeVertexNormals(),
      Yr(l),
      e)
    ) {
      const f = l.clone();
      (Yr(f), l.setAttribute('olN', f.attributes.normal));
    }
    return l;
  });
}
const na = (t, e, n) => {
    const o = wl(t, e) + n;
    return [Math.sin(t) * o, gl(t, e), Math.cos(t) * o * N1];
  },
  Ll = (t) => new E(Math.sin(t), 0, Math.cos(t) / N1).normalize();
function K5(t, e, n) {
  return I0('pL|skInk|' + t, () => {
    const o = [],
      s = [],
      a = [],
      c = new E(),
      r = new E(),
      i = new E(),
      u = new E();
    for (const f of e) {
      const h = f.p,
        d = Math.max(1, Math.round(_0(4, 1, 2) * (h.length - 1))),
        p = o.length / 3,
        M = (m) => {
          const b = m * (h.length - 1),
            L = Math.min(h.length - 2, Math.floor(b)),
            g = b - L;
          return [h[L][0] + (h[L + 1][0] - h[L][0]) * g, h[L][1] + (h[L + 1][1] - h[L][1]) * g];
        };
      for (let m = 0; m <= d; m++) {
        const b = m / d,
          [L, g] = M(b),
          [x, w] = M(Math.max(0, b - 0.5 / d)),
          [R, $] = M(Math.min(1, b + 0.5 / d)),
          Y = na(L, g, n),
          z = Ll(L);
        if (
          (i.subVectors(r.fromArray(na(R, $, n)), c.fromArray(na(x, w, n))).normalize(),
          u
            .crossVectors(z, i)
            .normalize()
            .multiplyScalar((f.w[0] + (f.w[1] - f.w[0]) * b) / 2),
          o.push(Y[0] - u.x, Y[1] - u.y, Y[2] - u.z, Y[0] + u.x, Y[1] + u.y, Y[2] + u.z),
          s.push(z.x, z.y, z.z, z.x, z.y, z.z),
          m)
        ) {
          const _ = p + m * 2;
          a.push(_ - 2, _, _ - 1, _ - 1, _, _ + 1);
        }
      }
    }
    const l = new $0();
    return (
      l.setAttribute('position', new W(o, 3)),
      l.setAttribute('normal', new W(s, 3)),
      l.setIndex(a),
      Rl(l),
      l
    );
  });
}
function Rl(t) {
  const e = t.attributes.position,
    n = t.attributes.normal,
    o = t.index.array,
    s = new E(),
    a = new E(),
    c = new E(),
    r = new E();
  for (let i = 0; i < o.length; i += 3)
    if (
      (s.fromBufferAttribute(e, o[i]),
      a.fromBufferAttribute(e, o[i + 1]).sub(s),
      c.fromBufferAttribute(e, o[i + 2]).sub(s),
      r.fromBufferAttribute(n, o[i]),
      a.cross(c).dot(r) < 0)
    ) {
      const u = o[i + 1];
      ((o[i + 1] = o[i + 2]), (o[i + 2] = u));
    }
  return t;
}
function N5(t, e, n, o) {
  return I0('pL|skFill|' + t, () => {
    const s = [],
      a = [],
      c = [],
      r = _0(3, 1, 2);
    for (const u of e) {
      const l = Math.max(2, _0(3, 1, 1) * (u.length - 1)),
        f = s.length / 3,
        h = (d) => {
          const p = d * (u.length - 1),
            M = Math.min(u.length - 2, Math.floor(p)),
            m = p - M;
          return [u[M][0] + (u[M + 1][0] - u[M][0]) * m, u[M][1] + (u[M + 1][1] - u[M][1]) * m];
        };
      for (let d = 0; d <= l; d++) {
        const [p, M] = h(d / l),
          m = Ll(p);
        for (let b = 0; b <= r; b++) {
          const L = vn(M, n, b / r);
          (s.push(...na(p, L, o)), a.push(m.x, m.y, m.z));
        }
        if (d)
          for (let b = 0; b < r; b++) {
            const L = f + (d - 1) * (r + 1) + b,
              g = f + d * (r + 1) + b;
            c.push(L, g, L + 1, L + 1, g, g + 1);
          }
      }
    }
    const i = new $0();
    return (
      i.setAttribute('position', new W(s, 3)),
      i.setAttribute('normal', new W(a, 3)),
      i.setIndex(c),
      Rl(i)
    );
  });
}
function uM(t, e) {
  return I0(`pL|sleeve|${t}|${e}`, () => {
    const n =
        T.LV === 2
          ? [
              [0.14, -0.15],
              [0.147, -0.141],
              [0.143, -0.126],
              [0.136, -0.114],
              [0.112, -0.07],
              [0.09, -0.022],
              [0.074, 0.012],
              [0.058, 0.036],
              [0, 0.045],
            ]
          : [
              [0.14, -0.15],
              [0.146, -0.135],
              [0.136, -0.114],
              [0.1, -0.05],
              [0.074, 0.012],
              [0, 0.045],
            ],
      o = [
        [0.06, -0.03],
        [0.09, -0.075],
        [0.118, -0.118],
        [0.133, -0.14],
        [0.138, -0.151],
      ],
      s = n.filter(([, i]) => i < -0.11).length,
      a = e === 'hem' ? n.slice(0, s) : e ? o : n.slice(s - 1),
      c = Xo(
        a.map(([i, u]) => [i * t, u]),
        _0(16, 8, 8),
        0,
        ce,
        !0,
      ),
      r = c.attributes.position;
    for (let i = 0; i < r.count; i++) {
      const u = r.getX(i),
        l = r.getY(i),
        f = r.getZ(i),
        h = Math.atan2(u, f),
        d = Math.pow(Math.max(0, -Math.cos(h)), 1.3),
        p = Ut(-0.02, -0.15, l),
        M = 1 + 0.045 * p * Math.sin(h * 5 + 0.6);
      r.setXYZ(i, u * M, l - 0.17 * d * p, f * M - 0.05 * d * p);
    }
    return (c.computeVertexNormals(), Yr(c), c);
  });
}
function lM() {
  return I0('pL|knot', () =>
    me([
      mt(T.LV === 2 ? Re(0.046, 12, 9) : qo(0.046, 6, 2), [0, 0, 0], null, [1.05, 0.9, 0.7]),
      mt(H5(0.036, 0.015, 5, 14, 10), [-0.044, 0.012, -0.005], [0, 0, 0.35], [1.2, 0.8, 0.6]),
      mt(H5(0.036, 0.015, 5, 14, 10), [0.044, 0.012, -0.005], [0, 0, -0.35], [1.2, 0.8, 0.6]),
    ]),
  );
}
function P5(t, e, n) {
  return I0('pL|tassel|' + t, () => {
    const o = [
      mt(new J2(0.007 * e, 0.007 * e, n, _0(5, 3, 4)), [0, -n / 2, 0]),
      mt(new J2(0.016 * e, 0.016 * e, 0.022 * e, _0(8, 4, 6)), [0, -n - 0.04 * e, 0]),
      mt(new Hr(0.042 * e, 0.15 * e, _0(10, 4, 6), 1, !0), [0, -n - 0.04 * e - 0.08 * e, 0], [it, 0, 0]),
    ];
    if (T.LV === 2)
      for (let s = 0; s < 6; s++) {
        const a = (s / 6) * ce + 0.3;
        o.push(
          F2(
            [Math.sin(a) * 0.01 * e, -n - 0.06 * e, Math.cos(a) * 0.01 * e],
            [Math.sin(a) * 0.047 * e, -n - 0.2 * e, Math.cos(a) * 0.047 * e],
            0.007 * e,
            4,
            0.004 * e,
          ),
        );
      }
    return me(o.map((s) => (s.attributes.uv && s.deleteAttribute('uv'), s)));
  });
}
const ja = 0.02 / 0.045;
function hM() {
  return I0('pL|hair', () => {
    const t = T.LV === 2,
      e = t ? 8 : 3,
      n = t ? 5 : 4,
      o = [
        mt(p2(0.446, 20, 9, 0, ce, 0, it * 0.5, 10, 3, 10, 4), [0, 0.012, -0.012], [-0.4, 0, 0], [1, m2, b2]),
        mt(p2(0.44, 12, 4, it * 0.9, it * 1.2, it * 0.42, it * 0.44, 6, 2, 8, 2), [0, 0, -0.016], null, [
          1,
          m2,
          b2,
        ]),
      ],
      s = (f, h, d) => new E(f, h, d),
      a = [
        [
          [
            [-0.05, 1.12, 0.026],
            [-0.24, 0.84, 0.03],
            [-0.46, 0.55, 0.026],
            [-0.64, 0.33, 0.018],
          ],
          0.28,
          0.05,
          0.22,
          1,
        ],
        [
          [
            [-0.03, 1, 0.026],
            [-0.12, 0.72, 0.028],
            [-0.2, 0.47, 0.022],
          ],
          0.19,
          0.045,
          0.25,
          1,
        ],
        [
          [
            [-0.9, 0.74, 0.024],
            [-1.07, 0.32, 0.028],
            [-1.14, -0.08, 0.032],
            s(-0.352, -0.3, 0.16),
            s(-0.345, -0.46, 0.18),
          ],
          0.16,
          0.045,
          0.32,
          1,
        ],
        [
          [
            [-0.7, 0.5, 0.016],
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
      c = [],
      r = [1];
    for (const [f, h, d, p, M] of t ? a : a.filter((m, b) => b !== 1))
      (c.push([f, h, d, p], [cM(f), h, d, p]), r.push(M * ja, M * ja));
    if (t)
      for (const f of [it - 0.36, it + 0.36])
        (c.push([
          [
            [f, 1, 0.016],
            [f, 0.45, 0.018],
            [f + 0.03, -0.15, 0.016],
            [f + 0.05, -0.62, 0.012],
          ],
          0.4,
          0.045,
          0.3,
        ]),
          r.push(0.3 * ja));
    else
      (c.push([
        [
          [it, 1, 0.02],
          [it, 0.4, 0.024],
          [it, -0.6, 0.016],
        ],
        0.56,
        0.05,
        0.3,
      ]),
        r.push(0.3 * ja));
    for (const [f, h, d, p] of c) o.push(rM(f, h, d, e, n, p, pl(h, d)));
    const i = (f) => (T.LV === 2 && f.index ? f.index.count : f.attributes.position.count),
      u = o.map(i),
      l = me(o);
    {
      const f = l.attributes.position,
        h = l.attributes.normal,
        d = [0, 0.04, -0.02],
        p = new E(),
        M = new E();
      l.setAttribute('olN', h.clone());
      for (let m = 0; m < f.count; m++)
        (p.set((f.getX(m) - d[0]) / c1, (f.getY(m) - d[1]) / ko, (f.getZ(m) - d[2]) / P1).normalize(),
          M.set(h.getX(m), h.getY(m), h.getZ(m)).lerp(p, 0.7).normalize(),
          h.setXYZ(m, M.x, M.y, M.z));
    }
    {
      const f = new Float32Array(l.attributes.position.count);
      let h = 0;
      (u.forEach((d, p) => {
        (f.fill(r[p], h, h + d), (h += d));
      }),
        l.setAttribute('olK', new E0(f, 1)));
    }
    return U2(l, (f, h, d) => {
      const p = d > 0.2 ? Ut(0.28, 0.12, h) * Ut(0.2, 0.36, d) : 0,
        M = Math.atan2(Math.hypot(f, d), h - 0.05),
        m = Ut(0.5, 0.58, M) * Ut(0.92, 0.84, M) * (h < 0.5 ? 1 : 0),
        b = 1 + 0.6 * p + 1.6 * m;
      return [1 + (b - 1) * 1.05, 1 + (b - 1) * 1, 1 + (b - 1) * 0.8];
    });
  });
}
function dM() {
  return I0('pL|bun', () => mt(Re(0.15, 16, 10), [0, 0.43, -0.08], null, [1, 0.85, 1]));
}
function fM() {
  return I0('pL|crown', () => {
    const t = Xo(
        T.LV === 2
          ? [
              [0.126, -0.025],
              [0.136, 0],
              [0.139, 0.05],
              [0.132, 0.09],
              [0.116, 0.114],
              [0.1, 0.12],
            ]
          : [
              [0.126, -0.025],
              [0.139, 0.03],
              [0.124, 0.105],
              [0.1, 0.12],
            ],
        _0(24, 8, 10),
        0,
        ce,
        !0,
      ),
      e = M2(_0(16, 8, 8), _0(10, 4, 5), (n, o, s) => [n * 0.034, Math.max(o, -0.35) * 0.1, s * 0.13], !0);
    return me([mt(t, [0, 0.43, -0.08]), mt(e, [0, 0.57, -0.08])]);
  });
}
function pM() {
  return I0('pL|pin', () => {
    const t = (e) =>
      me(
        [
          mt(Re(0.03, 8, 6), [e * 0.33, 0.565, -0.08]),
          Z1([e * 0.33, 0.565, -0.08], [e, 0, 0], 0.06, 0.02, 6),
        ].map((n) => (n.attributes.uv && n.deleteAttribute('uv'), n)),
      );
    return me([
      F2([-0.31, 0.565, -0.08], [0.31, 0.565, -0.08], 0.016, 6),
      ...(T.LV === 2
        ? [t(-1), t(1)]
        : [-1, 1].map((e) => Z1([e * 0.3, 0.565, -0.08], [e, 0, 0], 0.07, 0.026, 5))),
      mt(Re(0.03, 8, 6), [0, 0.505, 0.06], null, [1, 1.2, 0.45]),
    ]);
  });
}
function MM() {
  return I0('pL|horn', () => {
    const t = [
        [0.2, 0.22, 0.15],
        [0.29, 0.4, 0.13],
        [0.36, 0.56, 0.06],
        [0.385, 0.71, -0.03],
        [0.34, 0.84, -0.13],
      ].map((p) => new E(...p)),
      e = new Xe(t),
      n = _0(16, 4, 7),
      o = _0(9, 4, 6),
      s = [],
      a = [],
      c = new E(),
      r = new E(),
      i = new E(),
      u = new E(),
      l = new E(1, 0, 0),
      f = (p) =>
        0.082 *
        (1 - 0.82 * Math.pow(p, 1.1)) *
        (1 + (T.LV === 2 ? 0.1 * Math.max(0, Math.cos(p * 3 * ce)) * Ut(0.42, 0.1, p) : 0));
    for (let p = 0; p <= n; p++) {
      const M = p / n;
      (e.getPointAt(M, c),
        e.getTangentAt(M, r),
        i.crossVectors(r, l).normalize(),
        u.crossVectors(i, r).normalize());
      for (let m = 0; m < o; m++) {
        const b = (m / o) * ce,
          L = f(M);
        s.push(
          c.x + (i.x * Math.cos(b) + u.x * Math.sin(b)) * L,
          c.y + (i.y * Math.cos(b) + u.y * Math.sin(b)) * L,
          c.z + (i.z * Math.cos(b) + u.z * Math.sin(b)) * L,
        );
      }
      if (p < n)
        for (let m = 0; m < o; m++) {
          const b = p * o + m,
            L = p * o + ((m + 1) % o);
          a.push(b, b + o, L, L, b + o, L + o);
        }
    }
    (e.getPointAt(1, c), e.getTangentAt(1, r));
    const h = s.length / 3;
    s.push(c.x + r.x * 0.02, c.y + r.y * 0.02, c.z + r.z * 0.02);
    for (let p = 0; p < o; p++) a.push(h, n * o + ((p + 1) % o), n * o + p);
    const d = new $0();
    return (
      d.setAttribute('position', new W(s, 3)),
      d.setIndex(a),
      ml(d),
      U2(d, (p, M) => {
        const m = Ut(0.6, 0.83, M);
        return [1 + (0.18 - 1) * m, 1 + (0.17 - 1) * m, 1 + (0.25 - 1) * m];
      })
    );
  });
}
const Co = [
    [0.015, 0.36],
    [0.015, 0.33],
    [0.04, 0.25],
    [0.02, 0.17],
    [0.05, 0.1],
    [0.03, 0.02],
    [0.06, -0.05],
    [0.035, -0.13],
    [0.06, -0.2],
    [0.04, -0.28],
    [0.03, -0.35],
  ],
  xl = (t) => {
    for (let e = 1; e < Co.length; e++)
      if (t >= Co[e][1]) {
        const [n, o] = Co[e - 1],
          [s, a] = Co[e];
        return vn(s, n, (t - a) / (o - a));
      }
    return Co[Co.length - 1][0];
  };
function mM() {
  return I0('pL|demonFace', () => {
    const t = _0(14, 4, 7),
      e = _0(14, 4, 7),
      n = [],
      o = [],
      s = -0.35,
      a = 0.36,
      c = 1.62;
    for (let f = 0; f <= e; f++) {
      const h = vn(s, a, f / e),
        d = Math.asin(da(h / ko, -0.999, 0.999)),
        p = Math.cos(d),
        M = Math.asin(da(xl(h) / (c1 * p), -1, 1));
      for (let m = 0; m <= t; m++) {
        const b = vn(M, c, Math.pow(m / t, 1.2)),
          L = 0.028 * Math.exp(-(((b - 0.42) / 0.3) ** 2) - ((h - 0.045) / 0.045) ** 2),
          g = 0.02 * Math.exp(-(((b - 0.75) / 0.28) ** 2) - ((h + 0.13) / 0.07) ** 2),
          x = _r(b, d, 0.008 + L + g);
        n.push(x.x, x.y, x.z);
      }
      if (f < e)
        for (let m = 0; m < t; m++) {
          const b = f * (t + 1) + m,
            L = b + t + 1;
          o.push(b, b + 1, L, b + 1, L + 1, L);
        }
    }
    const r = new $0();
    (r.setAttribute('position', new W(n, 3)), r.setIndex(o), r.computeVertexNormals());
    const i = r.attributes.normal,
      u = r.attributes.position;
    let l = 0;
    for (let f = 0; f < u.count; f++)
      l += u.getX(f) * i.getX(f) + u.getY(f) * i.getY(f) + u.getZ(f) * i.getZ(f);
    if (l < 0) {
      const f = r.index.array;
      for (let h = 0; h < f.length; h += 3) {
        const d = f[h + 1];
        ((f[h + 1] = f[h + 2]), (f[h + 2] = d));
      }
      r.computeVertexNormals();
    }
    return r;
  });
}
function bM() {
  return I0('pL|torn', () => {
    const t = _0(16, 4, 8),
      e = [],
      n = [];
    for (let s = 0; s <= t; s++) {
      const a = vn(0.34, -0.33, s / t),
        c = Math.asin(da(a / ko, -0.999, 0.999)),
        r = Math.cos(c),
        i = Math.asin(da(xl(a) / (c1 * r), -1, 1)),
        u = 0.04 + 0.03 * Math.sin(s * 1.7) ** 2,
        l = _r(i - 0.03, c, 0.004),
        f = _r(i - 0.03 - u * 1.1, c, 0.036 + 0.014 * Math.sin(s * 2.3));
      if ((e.push(l.x, l.y, l.z, f.x, f.y, f.z), s)) {
        const h = s * 2;
        n.push(h - 2, h, h - 1, h - 1, h, h + 1);
      }
    }
    const o = new $0();
    return (o.setAttribute('position', new W(e, 3)), o.setIndex(n), o.computeVertexNormals(), o);
  });
}
function D5(t, e) {
  const n = new j();
  vr(n, e * 0.15, -0.048, -0.002, e * 0.14);
  const o = (T.LV === 2, Re(1, 10, 7));
  return (
    n.add(i0(o, po(2760756), { outline: !1, scale: [0.062, 0.034, 0.02] })),
    n.add(i0(o, po(6113138), { outline: !1, pos: [-e * 0.006, -0.004, 0.008], scale: [0.03, 0.028, 0.016] })),
    n.add(
      i0(o, po(1576734), { outline: !1, pos: [-e * 0.006, -0.002, 0.016], scale: [0.012, 0.016, 0.008] }),
    ),
    n.add(
      i0(T.LV === 2 ? Re(1, 6, 4) : qo(1, 4, 1), po(16777215), {
        outline: !1,
        pos: [-e * 0.016, 0.008, 0.024],
        scale: [0.0075, 0.0085, 0.004],
      }),
    ),
    n.add(
      i0(
        I0('pL|lid' + e, () => {
          const s = T.LV === 2 ? 8 : 4,
            a = [],
            c = [];
          for (let r = 0; r <= s; r++) {
            const i = r / s;
            a.push([-e * 0.066 * Math.cos(it * i), 0.036 * Math.sin(it * i) + 0.003]);
          }
          for (let r = 0; r <= 3; r++) {
            const i = 0.55 + (0.4 * r) / 3;
            c.push([-e * 0.064 * Math.cos(it * i), -0.033 * Math.sin(it * i)]);
          }
          return me([
            g2(
              [
                { p: a, w: [0.007, 0.017] },
                { p: [a[s], [e * 0.086, 0.014]], w: [0.014, 0.003] },
              ],
              () => 0.026,
              1,
              1,
            ),
            g2([{ p: c, w: [0.003, 0.005] }], () => 0.024, 1, 1),
          ]);
        }),
        po(1971750),
        { outline: !1 },
      ),
    ),
    t.add(n),
    n
  );
}
const ee = 1.15;
function wM() {
  return I0('pL|shaft', () =>
    Xo(
      [
        [0, -0.565],
        [0.03, -0.565],
        [0.032, -0.3],
        [0.03, 0.4],
        [0.027, 1.07],
        [0, 1.07],
      ],
      _0(12, 6, 7),
      0,
      ce,
      !0,
    ),
  );
}
function gM() {
  return I0('pL|rings', () => {
    const t = (n, o) =>
        Xo(
          T.LV === 2
            ? [
                [o - 0.004, n - 0.022],
                [o + 0.004, n - 0.016],
                [o + 0.008, n],
                [o + 0.004, n + 0.016],
                [o - 0.004, n + 0.022],
              ]
            : [
                [o - 0.002, n - 0.02],
                [o + 0.008, n],
                [o - 0.002, n + 0.02],
              ],
          _0(12, 6, 6),
          0,
          ce,
          !0,
        ),
      e = (T.LV === 2 ? [-0.5, 0, 0.62, 0.92] : [-0.5, 0.9]).map((n) => t(n, 0.031));
    return (
      e.push(
        Xo(
          [
            [0.026, 1],
            [0.033, 1.02],
            [0.036, 1.06],
            [0.05, 1.11],
            [0.062, 1.145],
            [0.066, 1.158],
            [0.058, 1.165],
          ],
          _0(14, 6, 8),
          0,
          ce,
          !0,
        ),
      ),
      e.push(
        Xo(
          [
            [0, -0.64],
            [0.016, -0.638],
            [0.024, -0.625],
            [0.02, -0.605],
            [0.034, -0.59],
            [0.036, -0.565],
            [0.032, -0.548],
          ],
          _0(12, 6, 7),
          0,
          ce,
          !0,
        ),
      ),
      me(e)
    );
  });
}
function LM() {
  return I0('pL|bristle', () => {
    const t = [
        [0.056, ee],
        [0.088, ee + 0.05],
        [0.104, ee + 0.12],
        [0.1, ee + 0.19],
        [0.082, ee + 0.26],
        [0.054, ee + 0.32],
        [0.026, ee + 0.37],
        [0.008, ee + 0.395],
        [0, ee + 0.405],
      ],
      e = W2(
        T.LV === 2 ? t : t.filter((o, s) => s % 2 === 0 || s === t.length - 1),
        _0(14, 6, 9),
        (o, s, a) => {
          const c = Math.atan2(o, a),
            r = 1 + 0.06 * Math.sin(c * 6 + 0.5) * Ut(ee + 0.02, ee + 0.12, s) * Ut(ee + 0.36, ee + 0.2, s);
          return [o * r, s, a * r];
        },
        !0,
      ),
      n = O8(w2, Ee);
    return U2(e, (o, s) => {
      const a = Ut(ee + 0.16, ee + 0.25, s);
      return [1 + (n[0] - 1) * a, 1 + (n[1] - 1) * a, 1 + (n[2] - 1) * a];
    });
  });
}
const O5 = 16052194,
  RM = 13025999,
  xM = 11118009,
  SM = (t, e, n) => (o) => e * (1 - ((2 * o) / t) ** 2) + n / 2 + 0.0025;
function Pc(t, e, n, o) {
  const s = (c, r) => [t + c * n, e + r * n],
    a = [
      { p: [s(-0.006, 0), s(0.008, -0.006)], w: [0.03 * n, 0.024 * n] },
      { p: [s(0, -0.02), s(-0.004, -0.05), s(-0.006, -0.078)], w: [0.016 * n, 0.046 * n] },
      { p: [s(-0.012, -0.075), s(-0.022, -0.112)], w: [0.012 * n, 0.008 * n] },
      { p: [s(0.008, -0.075), s(0.016, -0.112)], w: [0.012 * n, 0.008 * n] },
      { p: [s(0.004, -0.032), s(0.024, -0.046), s(0.034, -0.04)], w: [0.01 * n, 0.007 * n] },
      { p: [s(0.036, 0.04), s(0.033, -0.115)], w: [0.004 * n, 0.007 * n] },
    ];
  return (
    o
      ? a.push({ p: [s(0.036, 0.04), s(0.062, 0.03), s(0.04, 0.016)], w: [0.012 * n, 0.006 * n] })
      : a.push({ p: [s(0.0365, 0.058), s(0.036, 0.034)], w: [0.002 * n, 0.013 * n] }),
    a
  );
}
function XM(t, e) {
  const n = (t / 0.2) * 1.05,
    o = -t * 0.28,
    a =
      T.LV === 2
        ? [...Pc(-0.09, o, n, e % 2 === 0), ...Pc(0.06, o - 0.006, n, e % 2 === 1)]
        : Pc(-0.02, o, n * 1.1, e % 2 === 0);
  return (
    a.push({
      p: [
        [-0.16, o - 0.122 * n],
        [-0.02, o - 0.118 * n],
        [0.15, o - 0.124 * n],
      ],
      w: [0.004, 0.008],
    }),
    a
  );
}
const kM = Bn({
    SRX: -0.32,
    SRZ: 0.36,
    ERX: -0.8,
    WR: 0.04,
    SLX: -0.55,
    SLZ: 0.12,
    ELX: -1.35,
    HX: 0.04,
    LRZ: 0.04,
    LLZ: 0.04,
  }),
  $M = {
    atk: [
      Bn({
        SRX: 0.35,
        SRZ: 0.25,
        ERX: -1.7,
        WR: 1.57,
        TY: -0.45,
        HY: 0.4,
        SLX: -0.6,
        SLZ: 0.3,
        ELX: -1.2,
        BY: -0.03,
      }),
      Bn({
        SRX: -1.5,
        SRZ: 0,
        ERX: -0.05,
        WR: 1.57,
        TY: 0.5,
        HY: -0.4,
        BX: 0.2,
        BF: 0.16,
        BY: -0.07,
        SLX: -0.3,
        SLZ: 0.6,
        ELX: -1,
        LRX: -0.5,
        KR: 0.4,
        LLX: 0.4,
      }),
    ],
    atk2: [Bn({ SLX: -0.5, SLZ: 0.4, ELX: -1.1 }, P8), Bn({ SLX: -0.3, SLZ: 0.7, ELX: -0.9 }, D8)],
    cast: Bn({
      SRX: -1.85,
      SRZ: 0.15,
      ERX: -0.5,
      WR: 1.05,
      HX: -0.08,
      BX: 0.05,
      SLX: -0.55,
      SLZ: 0.35,
      ELX: -1.25,
    }),
    castUp: [
      Bn({
        SRX: -3,
        SRZ: 0.1,
        ERX: -0.1,
        WR: 0,
        HX: -0.45,
        BX: -0.12,
        TX: -0.05,
        SLX: -0.4,
        SLZ: 0.5,
        ELX: -1,
      }),
      Bn({
        SRX: -1.25,
        SRZ: 0,
        ERX: -0.05,
        WR: 1.55,
        BX: 0.4,
        BY: -0.12,
        TX: 0.1,
        HX: -0.05,
        LRX: -0.45,
        LLX: -0.45,
        KR: 0.6,
        KL: 0.6,
        LRZ: 0.2,
        LLZ: 0.2,
      }),
    ],
    spin: Bn({ SRX: -0.1, SRZ: 1.45, ERX: -0.05, WR: 1.57, SLX: 0, SLZ: 1.15, ELX: -0.3, BX: 0.06 }),
    dash: Bn({
      BX: 0.42,
      BY: 0.02,
      BF: 0.2,
      HX: -0.35,
      SRX: -1.5,
      SRZ: 0.05,
      ERX: -0.05,
      WR: 1.57,
      SLX: 0.7,
      SLZ: 0.3,
      ELX: -0.3,
      LRX: 0.1,
      LLX: 0.25,
      KR: 0.05,
      KL: 0.12,
    }),
    hit: N8,
  };
function yM(t) {
  const e = T.LV,
    n = e === 2,
    o = 15985632,
    s = 3159148,
    a = 3555722,
    c = 6010260,
    r = 3967598,
    i = 12432290,
    u = 16513264,
    l = 1.95,
    f = 0.95,
    h = _8({
      scale: l,
      tw: f,
      top: Ee,
      legs: { thigh: Ee, shin: Ee, foot: w2, sole: j8, thick: 1 },
      arms: {
        upper: Ee,
        shoulder: Ee,
        forearm: Ee,
        hand: o,
        thick: 1,
        wide: !0,
        sleeveGeo: uM,
        lining: i,
        hem: Io,
      },
      face: { none: !0, skin: o },
      headGeo: () =>
        I0('pL|head', () =>
          M2(_0(30, 10, 14), _0(22, 6, 10), (F, l0, d0) => bl(new E(F * c1, l0 * ko, d0 * P1)).toArray()),
        ),
    }),
    { M: d, torso: p, head: M, rig: m } = h,
    b = d.t(w2),
    L = d.t(W8),
    g = d.t(z5),
    x = d.t(Q8),
    w = d.t(s),
    R = [1.3, 1.5],
    $ = 0.32,
    Y = 13620966;
  ((p.position.y = 0.05),
    m.add(
      i0(Oa(0.27 * f, 0.28 * f, 0.08, 12), d.t(Ee), { pos: [0, 0.04, 0], scale: [1, 1, N1], outline: !1 }),
    ));
  for (const [F, l0] of [
    [h.hipR, h.kneeR],
    [h.hipL, h.kneeL],
  ]) {
    for (const a0 of F.children.filter((K0) => K0.isMesh)) F.remove(a0);
    const d0 = l0.children.find((a0) => a0.isMesh && !(h.shoes || []).includes(a0));
    d0 && l0.remove(d0);
    for (const a0 of l0.children)
      if (a0.isMesh) for (const K0 of a0.children.filter((Mt) => Mt.userData.isOutline)) a0.remove(K0);
    ((l0.position.y = -0.28),
      F.add(i0(Y5(0.085, 0.16, 6), d.t(Ee), { pos: [0, -0.14, 0], outline: !1 })),
      l0.add(i0(Y5(0.07, 0.08, 6), d.t(Ee), { pos: [0, -0.05, 0], outline: !1 })));
  }
  (p.add(
    vt(
      C8(
        i0(
          I0('pL|neck', () =>
            W2(
              [
                [0.072, 0.38],
                [0.07, 0.44],
                [0.064, 0.5],
                [0.062, 0.56],
                [0, 0.6],
              ],
              _0(12, 6, 6),
              (F, l0, d0) => [F, l0, d0 * 0.9 - 0.006],
            ),
          ),
          d.t(o),
          { outline: !1 },
        ),
        h.neck,
        (F, l0) => Ut(0.43, 0.53, l0),
      ),
      0.35,
    ),
  ),
    M.scale.setScalar(0.88),
    (M.position.y = 0.34),
    (p.children[0].geometry = iM(f)),
    lo(p.children[0], 'brocade', R, $),
    (h.shR.position.x *= 1.04),
    (h.shL.position.x *= 1.04));
  for (let F = 0; F < h.sleeves.length; F += 3)
    (lo(h.sleeves[F], 'brocade', R, $),
      lo(h.sleeves[F + 1], 'silk', 1.2, 0.35),
      te(vt(h.sleeves[F + 2], 0.5), 'brocade', [3, 5], 0.75, Y));
  for (const F of h.shoes || []) te(F, 'felt', [2, 1], 0.55);
  const z = Fo(new j());
  M.add(z);
  const _ = Fo(new j());
  (M.add(_),
    (h.eyes = [D5(M, -1), D5(z, 1)]),
    M.add(
      i0(
        Wa('browR', [
          {
            p: [
              [-0.06, 0.05],
              [-0.15, 0.072],
              [-0.255, 0.06],
            ],
            w: [0.026, 0.01],
          },
        ]),
        b,
        { outline: !1 },
      ),
    ),
    z.add(
      i0(
        Wa('browL', [
          {
            p: [
              [0.06, 0.05],
              [0.15, 0.072],
              [0.255, 0.06],
            ],
            w: [0.026, 0.01],
          },
        ]),
        b,
        { outline: !1 },
      ),
    ),
    M.add(
      i0(
        I0('pL|mouth', () => Ml(F8(0.034, 0.011, n ? 7 : 4, it * 0.6), -0.008, -0.2, 0.006)),
        po(11028554),
        { outline: !1 },
      ),
    ),
    M.add(
      vt(
        i0(
          I0('pL|nose', () => {
            const F = M2(_0(10, 5, 6), _0(8, 4, 5), (l0, d0, a0) => {
              const K0 = Ut(-0.2, -1, d0);
              return [l0 * 0.022 * (0.6 + 0.6 * K0), d0 * 0.045, a0 * 0.02 + 0.012 * K0];
            });
            return mt(F, Nc(0, -0.105, -0.008), [-0.15, 0, 0]);
          }),
          d.t(o),
          { outline: !1 },
        ),
        0.35,
      ),
    ),
    _.add(i0(mM(), d.t(c), { outline: !1 })),
    _.add(
      i0(
        Wa(
          'demonInk',
          [
            {
              p: [
                [0.08, 0.05],
                [0.17, 0.1],
                [0.27, 0.15],
                [0.32, 0.21],
              ],
              w: [0.042, 0.012],
            },
            {
              p: [
                [0.2, -0.1],
                [0.28, -0.14],
                [0.3, -0.22],
              ],
              w: [0.026, 0.008],
            },
            ...(n
              ? [
                  {
                    p: [
                      [0.13, -0.17],
                      [0.2, -0.25],
                      [0.22, -0.31],
                    ],
                    w: [0.018, 0.006],
                  },
                ]
              : []),
          ],
          0.04,
        ),
        d.t(r),
        { outline: !1 },
      ),
    ),
    _.add(
      i0(Wa('seam', [{ p: Co.slice(1, -1), w: [0.03, 0.02] }], 0.026), Fa(2.2, 0.55, 0.3), {
        outline: !1,
        cast: !1,
      }),
    ),
    _.add(i0(bM(), d.t(o, { side: xe }), { outline: !1 })),
    h.eyes.push(
      ...aM(M, {
        sides: [1],
        x: 0.155,
        y: -0.035,
        w: 0.08,
        h: 0.046,
        roll: 0.42,
        glow: Fa(...tM),
        slit: !0,
        lift: 0.03,
        parent: () => _,
      }),
    ),
    _.add(
      i0(
        I0('pL|fang', () =>
          me([
            Z1(Nc(0.07, -0.2, 0.012), [0.1, -1, 0.3], 0.085, 0.022, 6),
            Z1(Nc(0.115, -0.19, 0.012), [0.15, -1, 0.25], 0.05, 0.014, 5),
          ]),
        ),
        d.t(Ee),
        { outline: !1 },
      ),
    ),
    n &&
      _.add(
        i0(
          I0('pL|flap', () =>
            mt(
              p2(0.16, 10, 6, 0, it * 0.6, it * 0.35, it * 0.3, 5, 3, 7, 4),
              [0.29, -0.3, 0.2],
              [0.3, -0.9, 0.8],
              [1, 1, 0.4],
            ),
          ),
          d.t(o, { side: xe }),
          { outline: ge },
        ),
      ),
    _.add(vt(i0(MM(), d.t(Ee), { outline: Ts }), 0.5)),
    n &&
      _.add(
        i0(
          I0('pL|hornHair', () =>
            me(
              [0, 1, 2, 3, 4].map((F) => {
                const l0 = (F / 5) * ce,
                  d0 = [Math.cos(l0) * 0.9, 0.5, Math.sin(l0) * 0.9];
                return Z1(
                  [0.2 + Math.cos(l0) * 0.05, 0.215, 0.15 + Math.sin(l0) * 0.05],
                  d0,
                  0.09 + 0.03 * (F % 2),
                  0.022,
                  4,
                );
              }),
            ),
          ),
          w,
          { outline: ge },
        ),
      ),
    M.add(te(vt(i0(hM(), w, { outline: Ts }), 0.5), 'hair', [4, 1.5], 0.6)),
    M.add(te(vt(i0(dM(), w, { outline: Ts }), 0.3), 'hair', [3, 3], 0.6)),
    M.add(te(vt(i0(fM(), d.t(J8), { outline: ge }), 1), 'engrave', [3, 4], 0.55)),
    M.add(te(vt(i0(pM(), x, { outline: ge }), 0.7), 'engrave', [2, 2], 0.3)),
    M.add(
      i0(n ? Re(0.014, 8, 6) : qo(0.014, 5, 1), Fa(...nM), { outline: !1, cast: !1, pos: [0, 0.505, 0.076] }),
    ));
  const X = [-1, 1].map((F) =>
      Ca(M, [F * 0.06, 0.47, -0.2], n ? 2 : 1, [0.2], (l0, d0) => {
        l0.add(
          te(
            Kc(
              vt(
                i0(
                  $1('rib' + d0, {
                    w: (a0) => (d0 ? 0.095 * (1 - 0.35 * Ut(0.6, 1, a0)) : 0.085 + 0.01 * a0),
                    len: d0 ? 0.22 : 0.21,
                    th: 0.014,
                    curl: () => 0.012,
                    nv: _0(3, 1, 2),
                    ns: _0(8, 4, 4),
                  }),
                  d.t(a),
                  { outline: ge },
                ),
                0.5,
              ),
              0.7,
            ),
            'silk',
            [4, 2],
            0.45,
          ),
        );
      }),
    ),
    G = Ca(M, [0, 0, -0.37], n ? 3 : 2, [0.25, 0.25], (F, l0) => {
      const d0 = 0.27 - l0 * 0.05,
        a0 = l0 === (n ? 2 : 1),
        K0 = I0('pL|tail' + l0, () =>
          fl(
            [new E(0, 0.03, 0), new E(0, -0.1, -0.025), new E(0, a0 ? -0.3 : -0.27, -0.005)],
            (Mt) => d0 * (1 - (a0 ? 0.85 : 0.2) * Math.pow(Mt, 1.4)),
            (Mt) => 0.085 * (1 - 0.4 * Mt),
            _0(7, 3, 4),
            _0(7, 4, 5),
            new E(0, -0.1, 0.4),
            pl(d0, 0.085),
          ),
        );
      F.add(te(vt(i0(K0, w, { outline: ge }), 0.5), 'hair', [4, 1.5], 0.6));
    });
  p.add(
    te(
      i0(K8(0.142, 0.03, 6, 22, 8), d.t(Io), {
        pos: [0, 0.452, 0],
        rot: [it / 2 + 0.25, 0, 0],
        scale: [1, 0.92, 1],
      }),
      'brocade',
      [3, 0.4],
      0.75,
      Y,
    ),
  );
  const O = [
      [0.95, 0.468],
      [0.35, 0.41],
      [-0.15, 0.33],
      [-0.55, 0.24],
      [-0.85, 0.12],
    ],
    x0 = [
      [-0.95, 0.468],
      [-0.42, 0.405],
      [-0.14, 0.35],
    ],
    Z0 = (F, l0) => F.map(([d0, a0], K0) => [d0, Math.min(0.468, a0 + l0 * (K0 ? 1 : 0))]);
  p.add(
    te(
      i0(I8('pLInner', f, [Z0([...O.slice(0, 2), [0, 0.355]], 0.04), Z0(x0, 0.04)], 0.064, 0.008), d.t(u), {
        outline: !1,
      }),
      'silk',
      [1.2, 0.15],
      0.35,
    ),
  );
  const P = z8('pLCollar', f, [O, x0], 0.072, 0.016);
  let s0 = 0;
  {
    const F = P.attributes.uv;
    for (let l0 = 0; l0 < F.count; l0++) s0 = Math.max(s0, F.getX(l0));
  }
  (p.add(te(vt(i0(P, d.t(Io), { outline: !1 }), 0.5), 'brocade', [1.5 / s0, 0.2], 0.8, Y)),
    p.add(
      lo(
        vt(
          i0(
            I0('pL|sash', () =>
              Xo(
                [
                  [0.283, -0.052],
                  [0.293, -0.04],
                  [0.297, 0],
                  [0.293, 0.04],
                  [0.281, 0.052],
                ],
                _0(30, 10, 12),
                0,
                ce,
                !0,
              ),
            ),
            L,
            { scale: [1, 1, N1], outline: !1 },
          ),
          0.5,
        ),
        'silk',
        1,
        0.6,
      ),
    ));
  const V = 0.297 * N1;
  p.add(
    te(
      Kc(vt(i0(lM(), L, { pos: [-0.12, 0, V - 0.012], rot: [-0.1, -0.4, 0] }), 0.5), 0.4),
      'silk',
      [0.7, 0.7],
      0.5,
    ),
  );
  const k = (F, l0, d0, a0) => {
      const K0 = Fo(new j());
      return (
        K0.position.set(F, -0.02, l0),
        p.add(K0),
        K0.add(
          te(
            Kc(
              vt(
                i0(
                  $1('sashEnd' + d0, {
                    w: (Mt) => a0 * (1 - 0.3 * Ut(0.7, 1, Mt)),
                    len: d0,
                    th: 0.016,
                    curl: () => 0.01,
                    nv: _0(4, 1, 2),
                    ns: _0(8, 4, 4),
                  }),
                  d.t(q8),
                  { outline: ge },
                ),
                0.5,
              ),
              0.6,
            ),
            'silk',
            [2, 2],
            0.45,
          ),
        ),
        K0
      );
    },
    y = [k(-0.11, V - 0.01, 0.24, 0.07), k(-0.17, V - 0.03, 0.31, 0.065)],
    v = Fo(new j());
  (v.position.set(0.12, -0.04, V - 0.005),
    p.add(v),
    v.add(
      i0(
        I0('pL|pendCord', () => F2([0, 0.01, 0], [0, -0.075, 0], 0.006, 4)),
        L,
        { outline: !1 },
      ),
    ),
    v.add(
      te(
        vt(
          i0(
            I0('pL|bi', () =>
              mt(
                Xo(
                  [
                    [0.018, -0.009],
                    [0.05, -0.009],
                    [0.057, 0],
                    [0.05, 0.009],
                    [0.018, 0.009],
                    [0.014, 0],
                    [0.018, -0.009],
                  ],
                  _0(18, 6, 7),
                  0,
                  ce,
                  !0,
                ),
                [0, -0.125, 0],
                [it / 2, 0, 0],
              ),
            ),
            x,
            { outline: ge },
          ),
          0.7,
        ),
        'engrave',
        [2, 2],
        0.35,
      ),
    ),
    v.add(i0(P5('pend', 0.9, 0), L, { outline: !1, pos: [0, -0.185, 0] })),
    v.add(i0(n ? Re(0.016, 10, 8) : qo(0.016, 6, 2), g, { outline: !1, pos: [0, -0.19, 0] })));
  const N = new j();
  (m.add(N),
    (h.skirt = N),
    N.add(lo(i0(I5('main'), d.t(Ee, { side: xe }), { outline: Ts }), 'brocade', R, $)),
    N.add(te(vt(i0(I5('band'), d.t(Io), { outline: Ts }), 0.5), 'brocade', [7, 4.2], 0.8, Y)));
  const D = (F, l0, d0, a0 = 0.72) => [
      [F, a0],
      [F + l0 * 0.25, a0 - d0 * 0.6],
      [F + l0 * 0.42, a0 - d0 * 0.35],
      [F + l0 * 0.62, a0 - d0],
      [F + l0 * 0.8, a0 - d0 * 0.5],
      [F + l0, a0 + 0.02],
    ],
    r0 = [
      D(-0.55, 1, 0.36, 0.66),
      D(0.75, 1.1, 0.3, 0.66),
      D(it - 0.3, 1.2, 0.34, 0.66),
      ...(n ? [D(-2.5, 1, 0.3, 0.66)] : []),
    ],
    S0 = [
      D(-0.95, 0.95, 0.27),
      D(-0.15, 0.78, 0.34),
      D(0.55, 0.85, 0.24),
      D(it - 0.6, 1, 0.32),
      D(it + 0.5, 0.9, 0.25),
    ];
  (n && N.add(i0(N5('far', r0, 0.85, 0.006), d.t(RM), { outline: !1 })),
    N.add(i0(N5('near', S0, 0.85, 0.009), d.t(xM), { outline: !1 })),
    N.add(
      i0(
        K5(
          'ridges',
          [
            ...S0.map((F) => ({ p: F, w: [0.05, 0.016] })),
            ...(n ? r0.map((F) => ({ p: F.slice(1, 4), w: [0.022, 0.008] })) : []),
            ...(n
              ? [
                  {
                    p: [
                      [-0.5, 0.42],
                      [-0.42, 0.4],
                      [-0.3, 0.41],
                    ],
                    w: [0.016, 0.005],
                  },
                  {
                    p: [
                      [0.18, 0.37],
                      [0.3, 0.35],
                      [0.4, 0.36],
                    ],
                    w: [0.016, 0.005],
                  },
                ]
              : []),
          ],
          0.012,
        ),
        b,
        { outline: !1 },
      ),
    ),
    N.add(
      i0(
        K5(
          'edge',
          [
            {
              p: [
                [-1.02, 0.02],
                [-1.12, 0.3],
                [-1.28, 0.6],
                [-1.4, 0.875],
              ],
              w: [0.05, 0.05],
            },
          ],
          0.008,
        ),
        d.t(Io),
        { outline: !1 },
      ),
    ),
    e &&
      N.add(
        i0(
          I0('pL|seal', () => {
            const d0 = na(0.36, 0.5, 0.013);
            return mt(_5(0.06, 0.06, 0.008), d0, [0, 0.36, 0]);
          }),
          L,
          { outline: !1 },
        ),
      ));
  const A = (F) => 0.2 + 0.1 * Math.sin(Math.min(1, F * 1.2) * it * 0.5) - 0.14 * Ut(0.78, 1, F) ** 2,
    Z = [h.elR, h.elL].map((F) =>
      Ca(F, [0, -0.08, -0.04], 2, [0.2], (l0, d0) => {
        const a0 = {
            w: (Mt) => A(d0 ? 0.5 + Mt * 0.5 : Mt * 0.5),
            len: d0 ? 0.18 : 0.2,
            th: 0.06,
            curl: () => -0.02,
            nv: _0(d0 ? 4 : 3, 1, 1),
            ns: _0(8, 5, 5),
          },
          K0 = new j();
        ((K0.rotation.y = it / 2),
          l0.add(K0),
          K0.add(
            lo(i0($1('bag' + d0, { ...a0, v1: d0 ? 0.8 : 1 }), d.t(Ee), { outline: ge }), 'brocade', R, $),
          ),
          d0 &&
            K0.add(
              te(
                vt(
                  i0(
                    $1('bagHem', {
                      ...a0,
                      th: 0.066,
                      w: (Mt) => a0.w(Mt) + 0.006,
                      v0: 0.78,
                      v1: 1,
                      nv: _0(2, 1, 1),
                    }),
                    d.t(Io),
                    { outline: ge },
                  ),
                  0.5,
                ),
                'brocade',
                [3, 3],
                0.75,
                Y,
              ),
            ));
      }),
    ),
    I = new j();
  (h.handR.add(I),
    (h.weaponR = I),
    I.add(lo(vt(i0(wM(), L, { outline: ge }), 0.5), 'engrave', [6, 3], 0.22)),
    I.add(te(vt(i0(gM(), g, { outline: !1 }), 1), 'engrave', [2, 4], 0.5)),
    I.add(te(vt(i0(LM(), d.t(Ee), { outline: ge }), 0.5), 'hair', [7, 3], 0.55)),
    I.add(
      i0(
        I0('pL|wet', () => mt(qo(0.024, 6, 2), [0, ee + 0.405, 0], null, [1, 1.6, 1])),
        Fa(...eM),
        { outline: !1, cast: !1 },
      ),
    ));
  const c0 = Fo(new j());
  ((c0.position.y = -0.64),
    I.add(c0),
    c0.add(i0(n ? Re(0.026, 10, 8) : qo(0.026, 6, 2), g, { outline: !1, pos: [0, -0.05, 0] })),
    c0.add(i0(P5('butt', 1.5, 0.03), L, { outline: ge, pos: [0, -0.05, 0] })));
  const y0 = Fo(new j());
  ((y0.position.y = ee + 0.3),
    I.add(y0),
    y0.add(
      i0(
        I0('pL|drip', () =>
          me(
            [
              mt(Re(0.03, 8, 6), [0, -0.14, 0], null, [1, 1.3, 1]),
              Z1([0, -0.12, 0], [0, 1, 0], 0.1, 0.022, 5),
              mt(Re(0.022, 6, 4), [0.03, -0.3, 0.01]),
            ].map((F) => (F.attributes.uv && F.deleteAttribute('uv'), F)),
          ),
        ),
        b,
        { outline: !1 },
      ),
    ));
  const st = new ot();
  ((st.position.y = ee + 0.18), I.add(st));
  const pt = new ot();
  ((pt.position.y = ee + 0.4),
    I.add(pt),
    (h.anchors.brush = st),
    (h.anchors.weaponTip = pt),
    h.handL.add(
      vt(
        i0(
          I0('pL|roller', () =>
            me(
              [
                mt(Oa(0.034, 0.034, 0.44, 10), [0, -0.04, 0.02], [0, 0, it / 2]),
                ...[-1, 1].map((F) =>
                  mt(n ? Re(0.042, 8, 6) : qo(0.042, 6, 2), [F * 0.25, -0.04, 0.02], null, [0.8, 1, 1]),
                ),
              ].map((F) => (!n && F.attributes.uv && F.deleteAttribute('uv'), F)),
            ),
          ),
          x,
          { outline: ge },
        ),
        0.7,
      ),
    ),
    h.handL.add(
      vt(
        i0(
          I0('pL|rollerCaps', () =>
            me([-1, 1].map((F) => mt(Oa(0.04, 0.04, 0.03, 10), [F * 0.215, -0.04, 0.02], [0, 0, it / 2]))),
          ),
          g,
          { outline: !1 },
        ),
        1,
      ),
    ));
  const Rt = n ? 4 : 3,
    W0 = n ? 0.2 : 0.27,
    j0 = 0.36,
    xt = 0.012,
    kt = 0.014,
    hs = Ca(h.handL, [0, -0.06, 0.02], Rt, Array(Rt).fill(W0), (F, l0) => {
      F.add(
        lo(
          i0(
            $1('paper' + W0, {
              w: () => j0,
              len: W0 + 0.012,
              th: xt,
              curl: () => kt,
              nv: 1,
              ns: _0(10, 4, 6),
            }),
            d.t(O5),
            { outline: ge },
          ),
          'felt',
          [3, 3],
          0.25,
        ),
      );
      const d0 = SM(j0, kt, xt);
      (l0 === 0 &&
        F.add(
          te(
            i0(
              $1('mount', {
                w: () => j0 + 0.008,
                len: 0.05,
                th: xt + 0.008,
                curl: () => kt,
                nv: 1,
                ns: _0(10, 4, 6),
              }),
              d.t(Io),
              { outline: !1, pos: [0, -0.005, 0] },
            ),
            'brocade',
            [4, 1],
            0.7,
            z5,
          ),
        ),
        F.add(
          i0(
            I0('pL|figs' + W0 + '|' + l0, () => {
              const a0 = XM(W0, l0).map((Mt) => ({
                  ...Mt,
                  p: Mt.p.map(([wt, N0]) => [wt, N0 - (l0 === 0 ? 0.02 : 0)]),
                })),
                K0 = [g2(a0, d0, 1, n ? 3 : 1)];
              return me(K0);
            }),
            b,
            { outline: !1 },
          ),
        ),
        l0 === Rt - 1 &&
          (F.add(
            i0(
              I0('pL|sheetSeal' + W0, () => mt(_5(0.055, 0.055, xt + 0.006), [0.115, -W0 * 0.8, kt * 0.5])),
              L,
              { outline: !1 },
            ),
          ),
          n &&
            F.add(
              i0(
                I0('pL|plum', () =>
                  me(
                    [
                      ...[0, 1, 2, 3, 4].map((a0) => {
                        const K0 = (a0 / 5) * ce;
                        return mt(new Fc(0.0085, 8), [
                          0.115 + Math.sin(K0) * 0.011,
                          -W0 * 0.8 + Math.cos(K0) * 0.011,
                          kt * 0.5 + xt / 2 + 0.0045,
                        ]);
                      }),
                      mt(new Fc(0.005, 6), [0.115, -W0 * 0.8, kt * 0.5 + xt / 2 + 0.005]),
                    ].map((a0) => (a0.deleteAttribute('uv'), a0)),
                  ),
                ),
                d.t(O5),
                { outline: !1 },
              ),
            ),
          F.add(
            vt(
              i0(
                I0('pL|endRoller' + W0, () =>
                  me([
                    mt(Oa(0.02, 0.02, j0 + 0.03, 8), [0, -W0 - 0.008, kt * 0.4], [0, 0, it / 2]),
                    ...[-1, 1].map((a0) =>
                      mt(Re(0.028, 8, 6), [a0 * (j0 / 2 + 0.03), -W0 - 0.008, kt * 0.4]),
                    ),
                  ]),
                ),
                x,
                { outline: ge },
              ),
              0.7,
            ),
          )));
    }),
    d1 = new ot();
  (d1.position.set(0, 0.26, 0.18), p.add(d1), (h.anchors.chest = d1));
  let Nn = !0,
    de = 1;
  ((h.preBake = () => {
    (z.scale.setScalar(1), _.scale.setScalar(1), y0.scale.setScalar(1));
  }),
    h.sec.push((F, l0) => {
      const d0 = F.time + F.seed,
        a0 = sM(F),
        K0 = F.act === 'spin' ? oM(F, 'spin', 0.1, 0.9) : 0,
        Mt = F.act ? F.actT / F.actDur : 0;
      ((de += ((Nn ? 1 : 0) - de) * (1 - Math.exp(-12 * (l0 || 0)))),
        (l0 === 0 || Math.abs(de - (Nn ? 1 : 0)) < 0.003) && (de = Nn ? 1 : 0),
        z.scale.setScalar(Math.max(1e-4, de)),
        _.scale.setScalar(Math.max(1e-4, 1 - de)));
      const wt = F.act === 'castUp' ? Cn(0.15, 0.4, Mt) * (1 - Cn(0.75, 0.82, Mt)) : 0;
      (fr(y0, h.spinG, 1, 0, 0),
        y0.scale.set(
          Math.max(1e-4, wt),
          Math.max(1e-4, wt * (1 + 0.3 * Math.sin(d0 * 9))),
          Math.max(1e-4, wt),
        ),
        Ua(
          hs,
          h.spinG,
          0.9,
          0.1 + a0 * 1.1 + Math.sin(d0 * 6) * 0.06 * a0 + K0 * 0.3,
          Math.sin(d0 * 0.9) * 0.05 + K0 * 0.5,
          0.12,
          F,
          0,
          0.5 + a0,
        ),
        Ua(
          G,
          h.spinG,
          0.8,
          0.15 + a0 * 0.8 + K0 * 0.3,
          Math.sin(d0 * 1.1) * 0.06 + K0 * 0.3,
          0.06,
          F,
          0.4,
          0.6 + a0,
        ));
      for (let N0 = 0; N0 < 2; N0++)
        (Ua(
          X[N0],
          h.spinG,
          0.85,
          0.2 + a0 * 1 + Math.sin(d0 * 7 + N0) * 0.08 * a0,
          N0 ? 0.12 : -0.12,
          0,
          F,
          N0,
          0.6 + a0,
        ),
          Ua(Z[N0], h.spinG, 0.85, 0.05 + a0 * 0.8, N0 ? 0.08 : -0.08, 0.04, F, N0 * 1.7, 0.5 + a0),
          fr(
            y[N0],
            h.spinG,
            0.8,
            -0.08 - a0 * 0.9 + Math.sin(d0 * 2.1 + N0) * 0.08 - Math.abs(Math.sin(d0 * 11 + N0)) * 0.12 * a0,
            Math.sin(d0 * 1.6 + N0 * 2) * 0.07,
          ));
      (fr(v, h.spinG, 0.85, -a0 * 0.8 + Math.sin(d0 * 2.2) * 0.07, Math.sin(d0 * 1.7 + 1) * 0.1),
        c0.rotation.set(Math.sin(d0 * 2.3) * 0.15 + a0 * 0.3, 0, Math.sin(d0 * 1.7) * 0.12));
    }));
  const ds = H8(h, {
    styleObj: $M,
    radius: 0.9,
    holdR: !0,
    holdL: !0,
    runHz: 1.25,
    stride: 0.42,
    lean: 0.5,
    bob: 0.4,
    kMul: 1,
    deadLift: 0.34,
    pelvisY: 0.6,
    rest: kM,
    opts: t,
    key: 'v15_painter',
    postAct(F, l0, d0) {
      if (F.act === 'cast') {
        const a0 = da((d0 - 0.15) / 0.72, 0, 1) * 4,
          K0 = Math.min(3, Math.floor(a0)),
          Mt = Cn(0, 1, a0 - K0),
          wt = Cn(0.1, 0.18, d0) * (1 - Cn(0.88, 0.96, d0));
        let N0 = 0,
          Ue = 0;
        (K0 === 0
          ? ((N0 = vn(-0.4, 0.35, Mt)), (Ue = 0))
          : K0 === 1
            ? ((N0 = 0), (Ue = vn(-0.35, 0.3, Mt)))
            : K0 === 2
              ? ((N0 = vn(0, 0.4, Mt)), (Ue = vn(0, 0.35, Mt)))
              : ((N0 = -0.25), (Ue = vn(0.05, 0.15, Mt))),
          (l0[Ic.SRZ] += N0 * wt),
          (l0[Ic.SRX] += Ue * wt),
          (l0[Ic.TY] -= N0 * 0.4 * wt));
      }
    },
  });
  return (
    (ds.setSkin = (F) => {
      Nn = F !== !1;
    }),
    ds
  );
}
function AM(t = {}) {
  return (T.begin(t), T.LV === 0 ? k2('painter', t) : yM(t));
}
const {
    buildBiped: EM,
    finish: VM,
    geo: GM,
    merged: TM,
    xf: It,
    part: L0,
    sph: bn,
    coneAt: L2,
    rodBetween: BM,
    gem: Uo,
    revolve: Sl,
    K: Yn,
    mirror: F5,
    basic: Zs,
    basicHDR: C5,
    J: V1,
    outlineThin: Qe,
    outlineMed: Ja,
    torsoR: Xl,
    CI: ZM,
    TORSO_SZ: D1,
    hangDown: kl,
    gl: P0,
    ss: zt,
    shapedSphere: Go,
    olk: Qa,
    pt: tn,
    ptRaw: U5,
  } = T,
  V0 = Math.PI,
  Me = V0 * 2,
  k0 = (t, e) => {
    const n = GM(t, e);
    return (
      n.name || (n.name = t),
      globalThis.__CHIBI_ITEMS && !n.parameters && (n.parameters = { key: t }),
      n
    );
  },
  H = (t, e) => (T.LV === 2 ? t : e),
  O1 = 0.42,
  $o = 0.42 * 0.92,
  vM = 0.42 * 0.96,
  YM = 15985362,
  W5 = 15250492,
  q5 = 11106335,
  _M = 15024170,
  HM = 11085338,
  j5 = 16052712,
  zM = 5114896,
  IM = 16315106,
  Gn = 2340294,
  KM = 5953506,
  NM = 1343631,
  PM = 16763950,
  DM = 13119530,
  OM = 15853260,
  FM = 3818070,
  CM = [1.6, 1.05, 0.18],
  UM = [1.75, 1.45, 0.85],
  ss = (t, e, n) => {
    const o = n <= t ? 0 : n >= e ? 1 : (n - t) / (e - t);
    return o * o * (3 - 2 * o);
  },
  J5 = (t, e, n = 0.12, o = 0.85) =>
    t.act === e ? ss(0, n, t.actT / t.actDur) * (1 - ss(o, 1, t.actT / t.actDur)) : 0,
  m0 = (t, e, n) => new E(t, e, n),
  wo = (t, e, n) => Math.exp(-(((t - e) / n) ** 2)),
  R2 = (t, e) => Math.sign(t) * Math.pow(Math.abs(t), e),
  _n = new E(),
  kn = new E(),
  pr = new E(),
  G1 = new E();
function WM(t, e, n, o, s) {
  const a = [];
  let c = t;
  for (let r = 0; r < n; r++) {
    const i = V1(new j());
    (r === 0 ? i.position.set(e[0], e[1], e[2]) : (i.position.y = -o[r - 1]),
      c.add(i),
      s(i, r),
      a.push(i),
      (c = i));
  }
  return a;
}
function qM(t, e, n, o, s, a, c, r = 0, i = 1) {
  const u = c.time + c.seed;
  kl(t[0], e, n, o, s);
  for (let l = 1; l < t.length; l++)
    t[l].rotation.set(
      a * l * 0.5 + Math.sin(u * 2.3 - l * 0.9 + r) * 0.12 * i,
      0,
      Math.sin(u * 1.7 - l * 0.8 + r) * 0.1 * i,
    );
}
function jM(t) {
  let e = t.run;
  if (t.act === 'dash' || t.act === 'spin') {
    const n = t.actT / t.actDur;
    e = Math.max(e, ss(0, 0.15, n) * (1 - ss(0.8, 1, n)));
  }
  return e;
}
function $l(t) {
  t.computeVertexNormals();
  const e = t.attributes.position,
    n = t.attributes.normal,
    o = new Map();
  for (let s = 0; s < e.count; s++) {
    const a =
      Math.round(e.getX(s) * 2e4) + ',' + Math.round(e.getY(s) * 2e4) + ',' + Math.round(e.getZ(s) * 2e4);
    let c = o.get(a);
    (c || ((c = [0, 0, 0, []]), o.set(a, c)),
      (c[0] += n.getX(s)),
      (c[1] += n.getY(s)),
      (c[2] += n.getZ(s)),
      c[3].push(s));
  }
  for (const s of o.values()) {
    if (s[3].length < 2) continue;
    const a = Math.hypot(s[0], s[1], s[2]) || 1;
    for (const c of s[3]) n.setXYZ(c, s[0] / a, s[1] / a, s[2] / a);
  }
  return t;
}
function Lt(t) {
  let e = 0,
    n = 0;
  const o = { uv: !1, vcol: !1, olN: !1, olK: !1 };
  for (const p of t) {
    ((e += p.attributes.position.count), (n += p.index ? p.index.count : p.attributes.position.count));
    for (const M in o) o[M] = o[M] || !!p.attributes[M];
  }
  const s = new Float32Array(e * 3),
    a = new Float32Array(e * 3),
    c = o.uv ? new Float32Array(e * 2) : null,
    r = o.vcol ? new Float32Array(e * 3).fill(1) : null,
    i = o.olN ? new Float32Array(e * 3) : null,
    u = o.olK ? new Float32Array(e).fill(1) : null,
    l = e > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let f = 0,
    h = 0;
  for (const p of t) {
    p.attributes.normal || p.computeVertexNormals();
    const M = p.attributes.position,
      m = p.attributes.normal,
      b = p.attributes.uv,
      L = p.attributes.vcol,
      g = p.attributes.olN,
      x = p.attributes.olK,
      w = M.count;
    for (let R = 0; R < w; R++) {
      const $ = f + R;
      ((s[$ * 3] = M.getX(R)),
        (s[$ * 3 + 1] = M.getY(R)),
        (s[$ * 3 + 2] = M.getZ(R)),
        (a[$ * 3] = m.getX(R)),
        (a[$ * 3 + 1] = m.getY(R)),
        (a[$ * 3 + 2] = m.getZ(R)),
        c && b && ((c[$ * 2] = b.getX(R)), (c[$ * 2 + 1] = b.getY(R))),
        r && L && ((r[$ * 3] = L.getX(R)), (r[$ * 3 + 1] = L.getY(R)), (r[$ * 3 + 2] = L.getZ(R))));
      const Y = g || m;
      (i && ((i[$ * 3] = Y.getX(R)), (i[$ * 3 + 1] = Y.getY(R)), (i[$ * 3 + 2] = Y.getZ(R))),
        u && x && (u[$] = x.getX(R)));
    }
    if (p.index) {
      const R = p.index.array;
      for (let $ = 0; $ < R.length; $++) l[h + $] = R[$] + f;
      h += R.length;
    } else {
      for (let R = 0; R < w; R++) l[h + R] = f + R;
      h += w;
    }
    f += w;
  }
  const d = new $0();
  return (
    d.setAttribute('position', new E0(s, 3)),
    d.setAttribute('normal', new E0(a, 3)),
    c && d.setAttribute('uv', new E0(c, 2)),
    r && d.setAttribute('vcol', new E0(r, 3)),
    i && d.setAttribute('olN', new E0(i, 3)),
    u && d.setAttribute('olK', new E0(u, 1)),
    d.setIndex(new E0(l, 1)),
    d
  );
}
function yl(t, e) {
  const n = t.attributes.position,
    o = t.attributes.uv,
    s = new Float32Array(n.count * 3);
  for (let a = 0; a < n.count; a++)
    s.set(e(n.getX(a), n.getY(a), n.getZ(a), o ? o.getX(a) : 0, o ? o.getY(a) : 0), a * 3);
  return (t.setAttribute('vcol', new E0(s, 3)), t);
}
function De(t, e, n, o, s, a = {}) {
  const r = new Xe(t, !1, 'centripetal').getSpacedPoints(o),
    i = [],
    u = [],
    l = [],
    f = [],
    h = new E(),
    d = new E(),
    p = new E(),
    M = a.centre || new E(),
    m = a.sq ?? 1,
    b = s + 1,
    L = a.uvU ?? 1;
  let g = 0;
  for (let R = 0; R <= o; R++) {
    const $ = R / o;
    (R && (g += r[R].distanceTo(r[R - 1])),
      h.subVectors(r[Math.min(o, R + 1)], r[Math.max(0, R - 1)]).normalize(),
      a.up ? d.copy(typeof a.up == 'function' ? a.up($) : a.up) : d.subVectors(r[R], M),
      d.addScaledVector(h, -d.dot(h)),
      d.lengthSq() < 1e-10 && d.set(0, 1, 0).addScaledVector(h, -h.y),
      d.normalize(),
      p.crossVectors(h, d).normalize());
    const Y = e($),
      z = n($),
      _ = a.off ? a.off($) : 0,
      X = a.twist ? a.twist($) : 0;
    for (let G = 0; G <= s; G++) {
      const O = (G / s) * Me - V0 / 2 + X,
        x0 = R2(Math.cos(O), m) * Y,
        Z0 = R2(Math.sin(O), m) * z + _;
      if (
        (i.push(r[R].x + p.x * x0 + d.x * Z0, r[R].y + p.y * x0 + d.y * Z0, r[R].z + p.z * x0 + d.z * Z0),
        u.push((G / s) * L, g),
        a.col && l.push(...a.col($, O)),
        R < o && G < s)
      ) {
        const P = R * b + G,
          s0 = P + b;
        f.push(P, s0, P + 1, P + 1, s0, s0 + 1);
      }
    }
  }
  const x = (R, $, Y, z) => {
    $ < 0 ? h.subVectors(r[1], r[0]).normalize() : h.subVectors(r[o], r[o - 1]).normalize();
    const _ = i.length / 3;
    (i.push(r[R].x + h.x * $ * Y, r[R].y + h.y * $ * Y, r[R].z + h.z * $ * Y),
      u.push(0.5 * L, z),
      a.col && l.push(...a.col(R ? 1 : 0, 0)));
    for (let X = 0; X < s; X++) {
      const G = R * b + X;
      $ < 0 ? f.push(_, G, G + 1) : f.push(_, G + 1, G);
    }
  };
  (x(0, -1, a.root ?? 0.002, 0), x(o, 1, a.tip ?? 0, g));
  const w = new $0();
  return (
    w.setAttribute('position', new W(i, 3)),
    w.setAttribute('uv', new W(u, 2)),
    a.col && w.setAttribute('vcol', new W(l, 3)),
    w.setIndex(f),
    $l(w)
  );
}
function Mr(t, e, n, o = {}) {
  const s = [],
    a = [],
    c = [],
    r = [],
    i = new E();
  for (let h = 0; h <= n; h++) {
    const d = h / n;
    for (let p = 0; p <= e; p++) {
      const M = p / e;
      (t(o.closedU && p === e ? 0 : M, d, i),
        s.push(i.x, i.y, i.z),
        a.push(M * (o.su ?? 1), d * (o.sv ?? 1)),
        o.col && c.push(...o.col(M, d, i)));
    }
  }
  let u = !!o.flip;
  if (o.inside) {
    const h = new E(),
      d = new E(),
      p = new E();
    (t(0.5, 0.5, h),
      t(0.5 + 0.5 / e, 0.5, d),
      t(0.5, 0.5 + 0.5 / n, p),
      (u = new E().crossVectors(p.sub(h), d.sub(h)).dot(h.clone().sub(o.inside)) < 0));
  }
  const l = e + 1;
  for (let h = 0; h < n; h++)
    for (let d = 0; d < e; d++) {
      const p = h * l + d,
        M = p + l;
      u ? r.push(p, p + 1, M, p + 1, M + 1, M) : r.push(p, M, p + 1, p + 1, M, M + 1);
    }
  const f = new $0();
  return (
    f.setAttribute('position', new W(s, 3)),
    f.setAttribute('uv', new W(a, 2)),
    o.col && f.setAttribute('vcol', new W(c, 3)),
    f.setIndex(r),
    $l(f)
  );
}
function pe(t, e, n = !0) {
  const o = Sl(t, e, 0, Me, n);
  return ((o.userData.uvU = Me * Math.max(...t.map((s) => s[0]))), o);
}
function Al(t, e, n, o) {
  const s = t.attributes.position,
    a = t.attributes.normal;
  t.setAttribute('olN', a.clone());
  for (let c = 0; c < s.count; c++)
    (_n.set((s.getX(c) - e[0]) / n[0], (s.getY(c) - e[1]) / n[1], (s.getZ(c) - e[2]) / n[2]).normalize(),
      kn.set(a.getX(c), a.getY(c), a.getZ(c)).lerp(_n, o).normalize(),
      a.setXYZ(c, kn.x, kn.y, kn.z));
  return t;
}
const JM = (t, e) => (
  t.setAttribute('olK', new E0(new Float32Array(t.attributes.position.count).fill(e), 1)),
  t
);
function t1(t, e, n, o) {
  let s = t * O1,
    a = e * $o,
    c = n * vM;
  const r = zt(0, -0.8, e),
    i = Math.max(0, n);
  return (
    (s *= 1 + 0.1 * r - 0.06 * zt(0.3, 1, e)),
    (a *= 1 - 0.06 * zt(0.4, 1, e)),
    (c += 0.05 * i * i * zt(0.1, -0.45, e) * wo(t, 0, 0.55)),
    (c -= 0.04 * zt(0.2, -0.6, n) * zt(-0.1, -0.8, e)),
    e < -0.75 && (a = -$o * 0.75 + (a + $o * 0.75) * 0.55),
    o.set(s, a, c)
  );
}
const Ps = (t, e, n = !1) => {
  const o = Math.max(0, 1 - (t / O1) ** 2 - (e / $o) ** 2);
  return G1.set(t / O1, e / $o, Math.sqrt(o) * (n ? -1 : 1)).normalize();
};
function Xt(t, e, n = 0, o = !1) {
  const s = Ps(t, e, o),
    a = t1(s.x, s.y, s.z, new E());
  return (n && a.addScaledVector(Ra(t, e, o), n), a);
}
function Ra(t, e, n = !1) {
  const s = (l, f) => Math.max(-f * 0.995, Math.min(f * 0.995, l)),
    a = Ps(s(t - 0.004, O1), e, n);
  t1(a.x, a.y, a.z, _n);
  const c = Ps(s(t + 0.004, O1), e, n);
  (t1(c.x, c.y, c.z, kn), kn.sub(_n));
  const r = Ps(t, s(e - 0.004, $o), n);
  t1(r.x, r.y, r.z, _n);
  const i = Ps(t, s(e + 0.004, $o), n);
  (t1(i.x, i.y, i.z, pr), pr.sub(_n));
  const u = new E().crossVectors(kn, pr).normalize();
  return (n && u.negate(), u.lengthSq() > 0.5 || u.set(t / O1, e / $o, n ? -0.2 : 0.2).normalize(), u);
}
function Dc(t, e, n, o = 0) {
  return (G1.set(t, e, n).normalize(), t1(G1.x, G1.y, G1.z, new E()).addScaledVector(G1, o));
}
function QM() {
  return k0('dr15|head', () => {
    const t = Go(H(24, 14), H(17, 10), (e, n, o) => t1(e, n, o, pr).toArray());
    return Lt([t, Q5(-1), Q5(1)]);
  });
}
function tm(t, e) {
  return k0('dr15|fist' + t, () => {
    const n = -t,
      o = Go(H(11, 6), H(8, 5), (a, c, r) => {
        const u =
          Math.pow(Math.abs(a) ** 2.7 + Math.abs(c) ** 2.7 + Math.abs(r) ** 2.7, 0.37037037037037035) || 1;
        let l = (a / u) * 0.064,
          f = (c / u) * 0.08,
          h = (r / u) * 0.074;
        const d = zt(0.1, -0.9, c);
        return (
          (l += n * 0.018 * d * zt(-0.6, 0.6, r)),
          (h -= 0.012 * d),
          (h += 0.008 * zt(0.2, 0.9, r) * Math.pow(Math.abs(Math.cos(c * 6.5)), 4)),
          (f -= 0.006),
          [l * e, f * e, h * e]
        );
      }),
      s = BM(
        [n * 0.03 * e, 0.03 * e, 0.042 * e],
        [n * 0.05 * e, -0.022 * e, 0.072 * e],
        0.026 * e,
        H(6, 4),
        0.02 * e,
      );
    return Lt([o, s]);
  });
}
function Q5(t) {
  const e = Go(H(9, 6), H(7, 5), (n, o, s) => {
    const a = zt(-0.2, 1, o);
    let c = n * 0.032,
      r = o * 0.1 + 0.03 * a * a,
      i = s * 0.07 * (1 - 0.75 * a) - 0.06 * a * a;
    return (n > 0 && (c -= 0.026 * Math.max(0, 1 - (o * o + s * s) * 1.2)), [c, r, i]);
  });
  if (t < 0) {
    e.scale(-1, 1, 1);
    const n = e.index.array;
    for (let o = 0; o < n.length; o += 3) {
      const s = n[o + 1];
      ((n[o + 1] = n[o + 2]), (n[o + 2] = s));
    }
  }
  return (
    e.rotateZ(t * -0.45),
    e.rotateY(t * -0.3),
    e.translate(t * 0.425, 0, -0.03),
    e.computeVertexNormals(),
    e
  );
}
function em() {
  return k0('dr15|browRidge', () =>
    Lt(
      [-1, 1]
        .map((t) =>
          De(
            [
              [0.3, 0.165],
              [0.22, 0.15],
              [0.14, 0.12],
              [0.07, 0.09],
              [0.012, 0.072],
            ].map(([e, n]) => Xt(t * e, n, -0.012)),
            (e) => 0.04 * (1 - 0.25 * e) + 0.012 * Math.sin(V0 * e),
            (e) => 0.034 * Math.sin(V0 * (0.15 + 0.85 * e)) + 0.008,
            H(8, 4),
            H(6, 4),
            { centre: m0(0, 0, 0), sq: 0.9 },
          ),
        )
        .concat([It(bn(0.045, H(8, 6), H(6, 4)), Xt(0, 0.072, -0.012).toArray(), null, [0.9, 0.75, 0.6])]),
    ),
  );
}
function nm() {
  return k0('dr15|cheeks', () =>
    Lt(
      [-1, 1].map((t) => {
        const e = Xt(t * 0.215, -0.085, -0.03),
          n = Ra(t * 0.215, -0.085),
          o = Go(H(10, 6), H(8, 5), (a, c, r) => [a * 0.085, c * 0.055 - 0.01 * a * a, r * 0.05]),
          s = new le().setFromUnitVectors(m0(0, 0, 1), n);
        return (o.applyQuaternion(s), o.rotateZ(0), o.translate(e.x, e.y, e.z), o);
      }),
    ),
  );
}
function om() {
  return k0('dr15|nose', () =>
    Lt([
      De(
        [Xt(0, 0.03, -0.012), Xt(0, -0.02, 0.006), Xt(0, -0.055, 0.02)],
        (t) => 0.026 + 0.022 * t,
        (t) => 0.014 + 0.012 * t,
        H(4, 3),
        H(6, 5),
        { centre: m0(0, -0.05, 0) },
      ),
      It(bn(1, H(10, 6), H(7, 5)), Xt(0, -0.08, 0.022).toArray(), [0.25, 0, 0], [0.066, 0.042, 0.045]),
      ...(T.LV === 2 ? [-1, 1] : []).map((t) =>
        It(bn(1, 6, 4), Xt(t * 0.066, -0.095, 0.006).toArray(), [0, t * 0.5, t * 0.3], [0.036, 0.026, 0.03]),
      ),
    ]),
  );
}
const yo = -0.205,
  mr = 0.15,
  F1 = 0.085;
function x2(t, e) {
  const n = V0 - t * Me,
    o = Math.cos(n) * mr,
    s = Math.sin(n) > 0,
    a = s ? F1 * (0.75 + 0.35 * wo(Math.abs(o), 0.075, 0.04)) : F1 * 1.05,
    c = yo + R2(Math.sin(n), s ? 1 : 0.7) * a;
  return Xt(o, c, e);
}
function sm() {
  return k0('dr15|lips', () => {
    const t = H(10, 6),
      e = [],
      n = [];
    for (let o = 0; o <= t; o++)
      (e.push(x2(0.02 + 0.46 * (o / t), 0.006)), n.push(x2(0.52 + 0.46 * (o / t), 0.004)));
    return Lt([
      De(
        e,
        (o) => 0.02 + 0.012 * Math.sin(V0 * o) + 0.008 * wo(Math.abs(o - 0.5), 0.3, 0.1),
        (o) => 0.018 + 0.008 * Math.sin(V0 * o),
        t,
        H(5, 4),
        { centre: Xt(0, yo, -0.2), tip: 0.004, root: 0.004 },
      ),
      De(
        n,
        (o) => 0.012 + 0.01 * Math.sin(V0 * o),
        (o) => 0.014 + 0.006 * Math.sin(V0 * o),
        t,
        H(4, 3),
        { centre: Xt(0, yo, -0.2), tip: 0.004, root: 0.004 },
      ),
    ]);
  });
}
function am() {
  return k0('dr15|mouth', () => {
    const t = H(24, 12),
      e = Xt(0, yo, 0.005),
      n = [e.x, e.y, e.z],
      o = [];
    for (let c = 0; c < t; c++) {
      const r = x2(c / t, 0.005);
      (n.push(r.x, r.y, r.z), o.push(0, 1 + c, 1 + ((c + 1) % t)));
    }
    const s = new $0();
    if (
      (s.setAttribute('position', new W(n, 3)),
      s.setIndex(o),
      s.computeVertexNormals(),
      s.attributes.normal.getZ(0) < 0)
    ) {
      const c = s.index.array;
      for (let r = 0; r < c.length; r += 3) {
        const i = c[r + 1];
        ((c[r + 1] = c[r + 2]), (c[r + 2] = i));
      }
      s.computeVertexNormals();
    }
    return s;
  });
}
function rm() {
  return k0('dr15|teeth', () => {
    const t = [],
      e = H(6, 4);
    for (let n = 0; n < e; n++) {
      const o = (n / (e - 1) - 0.5) * mr * 1.15,
        s = yo + F1 * 0.62,
        a = Xt(o, s - 0.014, 0.008),
        c = Ra(o, s),
        r = new fa(0.036, 0.034, 0.016);
      (r.deleteAttribute('uv'), r.lookAt(c), r.translate(a.x, a.y, a.z), t.push(r));
    }
    for (const n of [-1, 1]) {
      const o = Xt(n * mr * 0.62, yo + F1 * 0.72, 0.01);
      t.push(L2(o.toArray(), [0, -1, 0.12], 0.085, 0.022, H(6, 4)));
    }
    for (let n = 0; n < (T.LV === 2 ? 4 : 0); n++) {
      const o = (n / 3 - 0.5) * mr * 0.8,
        s = Xt(o, yo - F1 * 0.75, 0.008);
      t.push(L2(s.toArray(), [0, 1, 0.1], 0.035, 0.014, 4));
    }
    return TM(t);
  });
}
function cm() {
  return k0('dr15|tongue', () =>
    It(bn(1, H(8, 6), H(6, 4)), Xt(0, yo - F1 * 0.5, 0.006).toArray(), [0, 0, 0], [0.08, 0.032, 0.008]),
  );
}
function im() {
  return k0('dr15|tusks', () =>
    Lt(
      [-1, 1].map((t) => {
        const e = Xt(t * 0.135, -0.27, 0),
          n = [
            e,
            e.clone().add(m0(t * 0.01, 0.06, 0.045)),
            e.clone().add(m0(t * 0.03, 0.13, 0.06)),
            e.clone().add(m0(t * 0.06, 0.2, 0.04)),
          ];
        return De(
          n,
          (o) => 0.044 * (1 - 0.8 * o),
          (o) => 0.04 * (1 - 0.8 * o),
          H(8, 4),
          H(8, 5),
          {
            centre: m0(0, -0.2, -0.2),
            tip: 0.025,
            col: (o) => {
              const s = 0.82 + 0.18 * zt(0, 0.6, o);
              return [s, s * 0.97, s * 0.92];
            },
          },
        );
      }),
    ),
  );
}
function um() {
  return k0('dr15|lids', () =>
    Lt(
      [-1, 1].flatMap((t) => [
        De(
          [
            [0.085, 0.04],
            [0.12, 0.068],
            [0.165, 0.078],
            [0.215, 0.055],
            [0.235, 0.03],
          ].map(([e, n]) => Xt(t * e, n, 0.004)),
          (e) => 0.018 * Math.sin(V0 * (0.1 + 0.8 * e)) + 0.006,
          (e) => 0.012 * Math.sin(V0 * (0.1 + 0.8 * e)) + 0.004,
          H(7, 4),
          H(5, 3),
          { centre: m0(0, 0, 0) },
        ),
        ...(T.LV < 2
          ? []
          : [
              De(
                [
                  [0.1, -0.02],
                  [0.15, -0.038],
                  [0.205, -0.025],
                ].map(([e, n]) => Xt(t * e, n, 0.002)),
                (e) => 0.008 * Math.sin(V0 * e) + 0.003,
                (e) => 0.006 * Math.sin(V0 * e) + 0.002,
                5,
                4,
                { centre: m0(0, 0, 0) },
              ),
            ]),
      ]),
    ),
  );
}
function lm() {
  return k0('dr15|horns', () =>
    Lt(
      [-1, 1].flatMap((t) => {
        const e = Xt(t * 0.18, 0.27, -0.03),
          o = Ra(t * 0.18, 0.27)
            .clone()
            .multiplyScalar(0.4)
            .add(m0(t * 0.35, 0.9, -0.1))
            .normalize(),
          s = [
            e,
            e.clone().addScaledVector(o, 0.1),
            e
              .clone()
              .addScaledVector(o, 0.2)
              .add(m0(t * 0.02, 0, -0.03)),
            e
              .clone()
              .addScaledVector(o, 0.28)
              .add(m0(t * 0.01, 0.02, -0.07)),
            e
              .clone()
              .addScaledVector(o, 0.32)
              .add(m0(-t * 0.02, 0.04, -0.1)),
          ],
          a = 5,
          c = De(
            s,
            (u) =>
              0.06 *
                Math.pow(1 - u, 0.75) *
                (1 + 0.1 * Math.pow(Math.abs(Math.sin(u * V0 * a)), 6) * (1 - u)) +
              0.006,
            (u) =>
              0.058 *
                Math.pow(1 - u, 0.75) *
                (1 + 0.1 * Math.pow(Math.abs(Math.sin(u * V0 * a)), 6) * (1 - u)) +
              0.006,
            H(12, 6),
            H(8, 5),
            {
              up: m0(0, 0, 1),
              tip: 0.02,
              col: (u) => {
                const l = Math.pow(Math.abs(Math.sin(u * V0 * a)), 6),
                  f = 0.78 + 0.22 * zt(0.05, 0.75, u) - 0.08 * (1 - l) * (1 - u);
                return [f, f * 0.97, f * 0.9];
              },
            },
          ),
          r = e.clone().addScaledVector(o, 0.012),
          i = new be(0.064, 0.02, H(4, 3), H(12, 8));
        return (
          i.lookAt(o),
          i.translate(r.x, r.y, r.z),
          i.deleteAttribute('uv'),
          T.LV === 2 ? [c, yl(i, () => [0.85, 0.82, 0.76])] : [c]
        );
      }),
    ),
  );
}
function C1(t, e, n, o, s, a, c = {}) {
  return De(
    t,
    (r) =>
      e * (0.8 + 0.35 * Math.sin(V0 * Math.min(1, r * 1.6) * 0.75)) * Math.pow(1 - r, c.taper ?? 1.25) +
      0.004,
    (r) => n * (1 - 0.75 * r),
    o,
    s,
    {
      centre: a,
      tip: c.tip ?? 0.03,
      sq: 0.85,
      col: (r) => {
        const i = zt(0.4, 0, r),
          u = zt(0.5, 1, r);
        return [1 - 0.08 * i, 0.62 + 0.38 * (1 - i) + 0.32 * u, 0.4 + 0.6 * (1 - i) + 9 * u * u];
      },
    },
  );
}
function U1(t, e, n, o, s) {
  const a = e.clone().normalize(),
    c = o.clone(),
    r = s.clone();
  return [
    t.clone().addScaledVector(a, -0.03),
    t
      .clone()
      .addScaledVector(a, n * 0.3)
      .addScaledVector(c, n * 0.06),
    t
      .clone()
      .addScaledVector(a, n * 0.62)
      .addScaledVector(c, n * 0.16),
    t
      .clone()
      .addScaledVector(a, n * 0.86)
      .addScaledVector(c, n * 0.12)
      .addScaledVector(r, n * 0.12),
    t
      .clone()
      .addScaledVector(a, n * 0.98)
      .addScaledVector(c, -n * 0.02)
      .addScaledVector(r, n * 0.26),
  ];
}
const tr = [0, 0.25, -0.15],
  hm = [0.6, 0.6, 0.55];
function dm() {
  return k0('dr15|mane', () => {
    T.LV;
    const t = [],
      e = [],
      n = H(9, 5);
    for (let s = 0; s < n; s++) {
      const a = s / (n - 1),
        c = -V0 * 0.62 + a * V0 * 1.24,
        r = Math.sin(c),
        i = Math.cos(c),
        u = Dc(r * 0.95, i * 0.95 + 0.05, -0.6, 0),
        l = m0(r, i, -0.32),
        f = (0.37 + (s % 2 ? 0 : 0.06)) * (1 - 0.2 * Math.abs(r)),
        h = (s % 2 ? 1 : -1) * (Math.abs(r) < 0.2 ? 0.5 : 1) * (r > 0 ? 1 : -1),
        d = m0(i * h * 0.7, -r * h * 0.7, 0),
        p = m0(-i * h * 0.9, r * h * 0.9, -0.25);
      (t.push(
        C1(U1(u, l, f, d, p), 0.2 - 0.03 * Math.abs(r), 0.065, H(8, 5), H(5, 4), m0(tr[0], tr[1], tr[2])),
      ),
        e.push(1));
    }
    {
      const s = (u, l, f) => f.set(Math.sin(u) * Math.sin(l), Math.cos(u), -Math.sin(u) * Math.cos(l)),
        a = (u, l) => (s(u, l, _n), _n.z < -0.1 + 0.62 * _n.y && _n.y > -0.38),
        c = (u) => {
          let l = 0,
            f = 2.4;
          for (let h = 0; h < 20; h++) {
            const d = (l + f) / 2;
            a(d, u) ? (l = d) : (f = d);
          }
          return l;
        },
        i = Mr(
          (u, l, f) => {
            const h = (u - 0.5) * Me,
              d = Math.pow(Math.abs(Math.sin(h * 4.5)), 3),
              p = c(h) * Math.pow(l, 0.9) * (1 + 0.13 * d * zt(0.7, 1, l));
            return (s(p, h, kn), f.copy(Dc(kn.x, kn.y, kn.z, 0.04 - 0.024 * l * l)));
          },
          H(28, 12),
          H(7, 3),
          {
            closedU: !0,
            inside: m0(0, 0, 0),
            su: 6,
            sv: 1,
            col: (u, l) => {
              const f = wo(l, 0.42, 0.14),
                h = (u - 0.5) * Me,
                d = Math.max(0, Math.cos(h)) * zt(0.6, 1, l);
              return [1 + 0.05 * f - 0.05 * d, 1 + 0.12 * f - 0.18 * d, 1 + 0.6 * f - 0.35 * d];
            },
          },
        );
      (t.push(i), e.push(1));
    }
    for (let s = 0; s < H(3, 1); s++) {
      const a = H(3, 1) > 1 ? s / (H(3, 1) - 1) : 0.5,
        c = (a - 0.5) * 1.1,
        r = Dc(c * 0.7, -0.18, -0.95, 0);
      (t.push(
        C1(
          U1(r, m0(c * 0.6, -0.75, -0.65), 0.26, m0(c * 0.6, 0, 0), m0(0, 0.6, -0.8)),
          0.16,
          0.05,
          H(6, 4),
          4,
          m0(0, 0, 0),
        ),
      ),
        e.push(0.6));
    }
    for (const s of [-1, 1]) {
      const a = Xt(s * 0.37, -0.12, -0.025);
      (t.push(
        C1(
          U1(a, m0(s * 0.9, -0.15, -0.3), 0.3, m0(0, -0.4, 0), m0(0, 1, 0.1)),
          0.12,
          0.05,
          H(7, 4),
          H(6, 4),
          m0(0, -0.1, 0),
        ),
      ),
        e.push(1));
    }
    const o = Lt(t.map((s, a) => JM(s, e[a])));
    return Al(o, tr, hm, 0.6);
  });
}
function fm() {
  return k0('dr15|brows', () =>
    Lt(
      [-1, 1].flatMap((t) => [
        C1(
          U1(Xt(t * 0.07, 0.115, 0.01), m0(t * 0.6, 0.6, 0.35), 0.2, m0(t, 0.2, 0), m0(t * 0.2, 0.6, -0.5)),
          0.06,
          0.03,
          H(7, 4),
          H(5, 3),
          m0(0, 0, 0),
          { tip: 0.02 },
        ),
        C1(
          U1(Xt(t * 0.17, 0.15, 0.005), m0(t * 0.95, 0.5, 0.1), 0.26, m0(0, 0.6, 0), m0(-t * 0.1, 0.6, -0.5)),
          0.07,
          0.032,
          H(7, 4),
          H(5, 3),
          m0(0, 0, 0),
          { tip: 0.025 },
        ),
      ]),
    ),
  );
}
function pm() {
  return k0('dr15|beard', () => {
    const t = H(7, 4),
      e = [];
    for (let n = 0; n < t; n++) {
      const o = n / (t - 1),
        s = -0.95 + o * 1.9,
        a = Math.sin(s),
        c = 1 - Math.abs(a),
        r = Xt(a * 0.31, -0.3 - 0.04 * c, -0.02),
        i = 0.24 + 0.14 * c;
      e.push(
        C1(
          U1(r, m0(a * 0.75, -1, 0.35 + 0.1 * c), i, m0(a * 0.5, 0, 0.2), m0(a * 0.5, 0.55, 0.3)),
          0.11 + 0.02 * c,
          0.05,
          H(7, 4),
          4,
          m0(0, -0.15, -0.05),
        ),
      );
    }
    return Al(Lt(e), [0, -0.35, 0.05], [0.4, 0.3, 0.35], 0.5);
  });
}
const an = 1.6,
  El = (t) => Xl(t, an) * D1,
  S2 = (t) => [t * 0.17, 0.33, El(0.33) - 0.075, 0.15, 0.1, 0.075],
  Vl = [0, 0.11, El(0.11) - 0.17, 0.3, 0.23, 0.22];
function Mm(t, e, n) {
  const o = (s) => ((t - s[0]) / s[3]) ** 2 + ((e - s[1]) / s[4]) ** 2 + ((n - s[2]) / s[5]) ** 2 < 1;
  return e > -0.03 && e < 0.5 && Math.hypot(t, n / D1) < Xl(e, an) ? !0 : o(S2(-1)) || o(S2(1)) || o(Vl);
}
function Mo(t, e, n = 0) {
  const o = Math.sin(t),
    s = Math.cos(t);
  let a = 0,
    c = 1.2;
  for (let r = 0; r < 22; r++) {
    const i = (a + c) / 2;
    Mm(o * i, e, s * i) ? (a = i) : (c = i);
  }
  return m0(o * (a + n), e, s * (a + n));
}
function mm() {
  return k0('dr15|pecs', () =>
    Lt(
      [-1, 1].map((t) => {
        const [e, n, o, s, a, c] = S2(t);
        return Go(H(10, 6), H(7, 5), (r, i, u) => {
          const l = zt(0.1, -0.7, i);
          return [
            e + r * s * (1 + 0.08 * l),
            n + i * a * (i < 0 ? 0.85 : 1.15),
            o + u * c * (1 - 0.15 * (i > 0 ? i : 0)),
          ];
        });
      }),
    ),
  );
}
function bm() {
  return k0('dr15|belly', () =>
    Go(H(16, 9), H(10, 7), (t, e, n) => {
      const [o, s, a, c, r, i] = Vl;
      let u = o + t * c,
        l = s + e * r,
        f = a + n * i;
      return (
        (f -= 0.03 * wo(t, 0, 0.12) * wo(e, 0.2, 0.25) * Math.max(0, n)),
        (f -= 0.02 * wo(t, 0, 0.09) * wo(e, -0.1, 0.09) * Math.max(0, n)),
        [u, l, f]
      );
    }),
  );
}
function wm(t, e, n, o, s = {}) {
  const a = t.length - 1,
    c = [],
    r = [],
    i = [],
    u = new E(),
    l = new E();
  let f = 0;
  const h = [
    [-0.5, 0],
    [0.5, 0],
    [0.5, 1],
    [-0.5, 1],
  ];
  for (let p = 0; p <= a; p++) {
    (p && (f += t[p].distanceTo(t[p - 1])),
      u.subVectors(t[Math.min(a, p + 1)], t[Math.max(0, p - 1)]).normalize(),
      l.crossVectors(u, e[p]).normalize());
    for (let M = 0; M <= 4; M++) {
      const [m, b] = h[M % 4],
        L = t[p]
          .clone()
          .addScaledVector(l, m * n)
          .addScaledVector(e[p], b * o + (s.lift ?? 0));
      if ((c.push(L.x, L.y, L.z), i.push(f, M / 4), p < a && M < 4)) {
        const g = p * 5 + M,
          x = g + 5;
        r.push(g, g + 1, x, g + 1, x + 1, x);
      }
    }
  }
  const d = new $0();
  return (
    d.setAttribute('position', new W(c, 3)),
    d.setAttribute('uv', new W(i, 2)),
    d.setIndex(r),
    d.computeVertexNormals(),
    d
  );
}
function Oc(t, e, n, o) {
  const s = new Xe(
      t.map(([r, i]) => m0(r, i, 0)),
      !1,
      'centripetal',
    ),
    a = [],
    c = [];
  for (let r = 0; r <= o; r++) {
    const i = s.getPointAt(r / o),
      u = Mo(i.x, i.y, 0.004),
      l = Mo(i.x + 0.03, i.y),
      f = Mo(i.x - 0.03, i.y),
      h = Mo(i.x, i.y + 0.02),
      d = Mo(i.x, i.y - 0.02),
      p = new E().crossVectors(l.sub(f), h.sub(d)).normalize();
    (p.dot(m0(Math.sin(i.x), 0, Math.cos(i.x))) < 0 && p.negate(), a.push(u), c.push(p));
  }
  return wm(a, c, e, n);
}
const gm = Yn({
    SRX: -0.55,
    SRZ: 0.45,
    ERX: -0.9,
    WR: 0.9,
    SLX: -0.55,
    SLZ: 0.45,
    ELX: -0.9,
    WL: 0.9,
    BX: 0.05,
    BY: -0.05,
    LRZ: 0.3,
    LLZ: 0.3,
    KR: 0.35,
    KL: 0.35,
    LRX: -0.15,
    LLX: -0.15,
  }),
  tu = Yn({ SRX: -2.8, SRZ: 0.45, ERX: -0.9, WR: -0.3, TY: -0.45, HY: 0.3, BX: -0.1 }),
  eu = Yn({
    SRX: -0.9,
    SRZ: -0.1,
    ERX: -0.1,
    WR: 1.9,
    TY: 0.5,
    HY: -0.3,
    BX: 0.3,
    BF: 0.15,
    BY: -0.1,
    LRX: -0.5,
    KR: 0.6,
    LLX: 0.3,
  }),
  Lm = Yn({
    SRX: -2,
    SRZ: 1.25,
    ERX: -1.3,
    WR: 1.05,
    SLX: -2,
    SLZ: 1.25,
    ELX: -1.3,
    WL: 1.05,
    HX: 0.1,
    TX: 0.05,
    BY: -0.08,
    LRZ: 0.4,
    LLZ: 0.4,
    KR: 0.5,
    KL: 0.5,
  }),
  Rm = {
    atk: [tu, eu],
    atk2: [F5(tu), F5(eu)],
    cast: Lm,
    castUp: [
      Yn({
        SRX: -3,
        SLX: -3,
        SRZ: 0.3,
        SLZ: 0.3,
        ERX: -0.15,
        ELX: -0.15,
        WR: 0,
        WL: 0,
        HX: -0.45,
        BX: -0.15,
        BY: 0.03,
      }),
      Yn({
        SRX: -2.2,
        SLX: -2.2,
        SRZ: 1.15,
        SLZ: 1.15,
        ERX: -1.4,
        ELX: -1.4,
        WR: 1.2,
        WL: 1.2,
        HX: 0.15,
        BX: 0.22,
        BY: -0.17,
        TX: 0.1,
        KR: 0.85,
        KL: 0.85,
        LRX: -0.4,
        LLX: -0.4,
        LRZ: 0.42,
        LLZ: 0.42,
      }),
    ],
    spin: Yn({
      SRZ: 2,
      SLZ: 2,
      SRX: -0.3,
      SLX: -0.3,
      ERX: -1.1,
      ELX: -1.1,
      WR: 0.4,
      WL: 0.4,
      BY: -0.05,
      LRZ: 0.3,
      LLZ: 0.3,
      KR: 0.4,
      KL: 0.4,
      TY: 0,
      HY: 0,
    }),
    dash: Yn({
      BX: 0.6,
      BY: -0.14,
      BF: 0.22,
      TX: 0.1,
      HX: -0.5,
      SRX: -1.5,
      SLX: -1.5,
      SRZ: 0.25,
      SLZ: 0.25,
      ERX: -0.6,
      ELX: -0.6,
      WR: 1.4,
      WL: 1.4,
      LRX: -0.9,
      KR: 0.9,
      LLX: 0.7,
      KL: 0.35,
    }),
    hit: Yn({
      BX: -0.2,
      BY: -0.05,
      HX: -0.3,
      TX: -0.1,
      SRZ: 0.8,
      SLZ: 0.8,
      SRX: -0.6,
      SLX: -0.6,
      ERX: -1,
      ELX: -1,
      KR: 0.6,
      KL: 0.6,
    }),
  },
  go = 0.82,
  W1 = V0 * 1.42,
  nu = 7,
  un = 0.125;
function xm() {
  return k0('dr15|barrel', () => {
    const t = H(
        [
          [0.152, -un],
          [0.168, -0.098],
          [0.184, -0.05],
          [0.19, 0],
          [0.184, 0.05],
          [0.168, 0.098],
          [0.152, un],
        ],
        [
          [0.152, -un],
          [0.19, 0],
          [0.152, un],
        ],
      ),
      e = pe(t, H(12, 8));
    return (
      e.rotateX(V0 / 2),
      yl(e, (n, o, s) => {
        const a = 0.82 + 0.18 * zt(0.12, 0, Math.abs(s));
        return [a, a, a];
      })
    );
  });
}
function Sm() {
  return k0('dr15|dband', () => {
    const t = pe(
      [
        [0.188, -0.024],
        [0.2, 0],
        [0.188, 0.024],
      ],
      H(12, 8),
    );
    return (t.rotateX(V0 / 2), t);
  });
}
function Xm() {
  return k0('dr15|skins', () => {
    const t = T.LV,
      e = [];
    for (const n of t ? [-1, 1] : [1]) {
      const o = pe(
        H(
          [
            [0.157, un - 0.004],
            [0.1, un + 0.008],
            [0, un + 0.012],
          ],
          [
            [0.157, un - 0.004],
            [0, un + 0.01],
          ],
        ),
        H(12, 8),
      );
      (o.rotateX(V0 / 2), n < 0 && o.rotateY(V0), e.push(o));
    }
    return Lt(e);
  });
}
function km() {
  return k0('dr15|skinRing', () =>
    Lt(
      [-1, 1].map((t) => {
        const e = new su(0.075, 0.095, 12);
        return (e.translate(0, 0, un + 0.0105), t < 0 && e.rotateY(V0), e);
      }),
    ),
  );
}
function $m() {
  return k0('dr15|rims', () => {
    const t = T.LV,
      e = [];
    for (const n of [-1, 1]) {
      const o = Sl(
        H(
          [
            [0.15, -0.012],
            [0.169, -0.002],
            [0.148, 0.012],
          ],
          [
            [0.168, -0.01],
            [0.155, 0.012],
          ],
        ),
        H(12, 8),
      );
      if (
        (o.rotateX(V0 / 2), n < 0 && o.rotateY(V0), o.translate(0, 0, n * (un - 0.004)), e.push(o), t === 2)
      )
        for (let a = 0; a < (n > 0 ? 6 : 0); a++) {
          const c = (a / 6) * Me,
            r = 0.177,
            i = Uo(0.013, 4, 1)
              .clone()
              .rotateX(V0 / 2);
          (i.lookAt(m0(Math.sin(c), Math.cos(c), 0)),
            i.translate(Math.sin(c) * r, Math.cos(c) * r, n * (un - 0.032)),
            e.push(i));
        }
    }
    return Lt(e);
  });
}
function ym() {
  return k0('dr15|frame', () => {
    const t = T.LV,
      e = H(26, 14),
      n = [],
      o = -W1 / 2 - 0.06,
      s = W1 / 2 + 0.06,
      a = [];
    for (let c = 0; c <= e; c++) {
      const r = o + (s - o) * (c / e);
      a.push(m0(Math.sin(r) * go, Math.cos(r) * go, -0.01));
    }
    n.push(
      De(
        a,
        () => 0.03,
        () => 0.05,
        e,
        H(5, 4),
        { up: m0(0, 0, 1), sq: 0.55, uvU: 0.25 },
      ),
    );
    for (const c of t === 2 ? [-1, 1] : []) {
      const r = c * (W1 / 2 + 0.06),
        i = m0(Math.sin(r) * go, Math.cos(r) * go, -0.01);
      n.push(
        It(
          pe(
            [
              [0, -0.05],
              [0.045, -0.035],
              [0.055, 0],
              [0.04, 0.035],
              [0.012, 0.06],
              [0, 0.075],
            ],
            H(8, 6),
          ),
          i.toArray(),
          [0, 0, -r + V0],
        ),
      );
    }
    return Lt(n);
  });
}
function ou(t, e, n) {
  const o = 0.29 * an,
    s = 0.46 * an,
    a = 0.235,
    c = t * Me,
    r = 1 - Math.pow(Math.abs(Math.sin(c * 11)), 0.6),
    i = a + 0.06 * r * zt(0.6, 1, e) + 0.018 * Math.sin(c * 4 + 1),
    u = (o + (s - o) * Math.pow(e, 0.8)) * (1 + 0.035 * Math.sin(c * 7) * e);
  return n.set(Math.sin(c) * u, 0.05 - e * i, Math.cos(c) * u * D1);
}
function Am(t) {
  const e = T.LV,
    n = e === 2,
    s = EM({
      scale: 1.85,
      tw: an,
      top: Gn,
      legs: { thigh: Gn, shin: Gn, foot: Gn, thick: 1.6 },
      arms: { upper: Gn, shoulder: Gn, forearm: Gn, hand: Gn, thick: 1.75 },
      face: { none: !0, skin: Gn },
      headGeo: QM,
    }),
    { M: a, torso: c, head: r, rig: i } = s,
    u = a.t(W5),
    l = a.t(YM),
    f = a.t(_M),
    h = a.t(Gn),
    d = a.t(NM),
    p = a.t(KM),
    M = a.t(PM),
    m = C5(...UM);
  for (const [A, Z] of [
    [s.handR, -1],
    [s.handL, 1],
  ]) {
    for (const I of A.children.slice()) I.isMesh && A.remove(I);
    A.add(P0(L0(tm(Z, 1.75), h), 0.35));
  }
  (c.add(
    P0(
      L0(
        k0('dr15|neck', () =>
          pe(
            [
              [0.2, 0.36],
              [0.19, 0.44],
              [0.17, 0.52],
              [0.16, 0.6],
              [0, 0.66],
            ],
            H(14, 8),
          ),
        ),
        h,
        { outline: !1 },
      ),
      0.35,
    ),
  ),
    r.add(Qa(P0(L0(em(), h, { outline: n ? Qe : !1 }), 0.35), 0.7)),
    n && r.add(P0(L0(nm(), h, { outline: !1 }), 0.35)),
    r.add(P0(L0(om(), h, { outline: !1 }), 0.35)),
    r.add(P0(L0(um(), d, { outline: !1 }), 0.3)));
  {
    const A = [];
    for (const Z of [-1, 1]) {
      const I = new j(),
        c0 = Xt(Z * 0.155, 0.02, -0.008),
        y0 = Ra(Z * 0.155, 0.02);
      (I.position.copy(c0),
        I.quaternion.setFromUnitVectors(m0(0, 0, 1), y0),
        I.rotateZ(Z * 0.22),
        r.add(I),
        I.add(L0(bn(1, H(12, 8), H(7, 6)), C5(...CM), { outline: !1, scale: [0.082, 0.064, 0.024] })),
        I.add(
          L0(bn(1, H(8, 6), H(6, 4)), Zs(1312776), {
            outline: !1,
            pos: [-Z * 0.006, -0.004, 0.02],
            scale: [0.02, 0.026, 0.008],
          }),
        ),
        A.push(I));
    }
    s.eyes = A;
  }
  (r.add(L0(am(), Zs(zM), { outline: !1 })),
    n &&
      r.add(
        L0(
          k0('dr15|nostrils', () =>
            Lt(
              [-1, 1].map((A) =>
                It(
                  bn(1, H(8, 6), H(6, 4)),
                  Xt(A * 0.04, -0.112, 0.012).toArray(),
                  [0.6, A * 0.4, 0],
                  [0.018, 0.01, 0.012],
                ),
              ),
            ),
          ),
          Zs(797232),
          { outline: !1 },
        ),
      ),
    r.add(L0(cm(), Zs(9313570), { outline: !1 })),
    r.add(L0(rm(), Zs(IM), { outline: !1 })),
    r.add(P0(L0(sm(), h, { outline: !1 }), 0.35)),
    r.add(Qa(P0(L0(im(), l, { outline: n ? Qe : !1 }), 0.5), 0.8)),
    r.add(Qa(P0(L0(lm(), l, { outline: Qe }), 0.5), 1)));
  const b = V1(new j());
  (r.add(b),
    b.add(U5(P0(L0(dm(), M, { outline: Ja }), 0.5), 'hair', [3, 2], 0.45)),
    r.add(Qa(P0(L0(fm(), M, { outline: n ? Qe : !1 }), 0.5), 0.8)));
  const L = V1(new j());
  (L.position.set(0, -0.28, 0.2),
    r.add(L),
    L.add(U5(P0(L0(It(pm(), [0, 0.28, -0.2]), M, { outline: Qe }), 0.5), 'hair', [3, 2], 0.45)));
  const g = [];
  for (const A of [-1, 1]) {
    const Z = V1(new j());
    (Z.position.set(A * 0.44, -0.1, -0.02),
      r.add(Z),
      g.push(Z),
      Z.add(
        P0(
          L0(
            k0('dr15|earring', () =>
              It(new be(0.075, 0.017, H(4, 3), H(12, 8)), [0, -0.075, 0], [0, V0 / 2, 0]),
            ),
            u,
            { outline: !1 },
          ),
          1,
        ),
      ));
  }
  (c.add(P0(L0(mm(), p, { outline: !1 }), 0.35)), c.add(P0(L0(bm(), p, { outline: Qe }), 0.35)));
  const x = k0('dr15|straps', () =>
    Lt(
      [-1, 1].flatMap((A) => [
        Oc(
          [
            [A * (V0 - 0.42), 0.18],
            [A * (V0 - 0.55), 0.38],
            [A * 1.9, 0.47],
            [A * 1.1, 0.46],
            [A * 0.45, 0.4],
            [A * 0.06, 0.3],
          ],
          0.075,
          0.022,
          H(12, 8),
        ),
        ...(T.LV === 2
          ? [
              Oc(
                [
                  [A * (V0 - 0.45), 0.14],
                  [A * 2.1, 0.17],
                  [A * 1.4, 0.2],
                  [A * 0.8, 0.24],
                  [A * 0.2, 0.28],
                ],
                0.065,
                0.02,
                9,
              ),
            ]
          : []),
      ]),
    ),
  );
  c.add(tn(P0(L0(x, f, { outline: !1 }), 0.5), 'leather', [8, 1], 0.4));
  {
    const A = Mo(0, 0.29, 0);
    (c.add(
      P0(
        L0(
          k0('dr15|medal', () => {
            const Z = pe(
              [
                [0, 0.03],
                [0.07, 0.028],
                [0.092, 0.014],
                [0.094, 0],
                [0, 0],
              ],
              H(14, 8),
            );
            Z.rotateX(V0 / 2);
            const I = [Z];
            if (n)
              for (let c0 = 0; c0 < 10; c0++) {
                const y0 = (c0 / 10) * Me;
                I.push(
                  It(Uo(0.012, 4, 1), [Math.sin(y0) * 0.075, Math.cos(y0) * 0.075, 0.028], [V0 / 2, 0, 0]),
                );
              }
            return Lt(I);
          }),
          u,
          { outline: !1, pos: [A.x, A.y, A.z - 0.005] },
        ),
        1,
      ),
    ),
      c.add(
        L0(n ? bn(0.03, 12, 8) : Uo(0.03, 6, 2), m, {
          outline: !1,
          pos: [A.x, A.y, A.z + 0.03],
          scale: [1, 1, 0.6],
        }),
      ));
  }
  {
    const A = (Z, I, c0) => Mo(V0 + (Math.sin(I) * Z) / 0.4, 0.27 + Math.cos(I) * Z, 0.03 + c0);
    (c.add(
      tn(
        P0(
          L0(
            k0('dr15|backplate', () =>
              Mr((Z, I, c0) => c0.copy(A(0.15 * I, Z * Me, 0.012 * (1 - I * I))), H(14, 8), 2, {
                inside: m0(0, 0.27, 0),
                closedU: !0,
                su: 2,
                sv: 1,
              }),
            ),
            a.t(HM),
            { outline: !1 },
          ),
          0.5,
        ),
        'engrave',
        [3, 2],
        0.5,
        W5,
      ),
    ),
      c.add(
        P0(
          L0(
            k0('dr15|backrim', () => {
              const Z = H(16, 9),
                I = [];
              for (let c0 = 0; c0 <= Z; c0++) I.push(A(0.15, (c0 / Z) * Me, 0));
              return Lt([
                ...(T.LV === 2
                  ? [
                      De(
                        I,
                        () => 0.02,
                        () => 0.02,
                        Z,
                        5,
                        { centre: A(0, 0, -0.1) },
                      ),
                    ]
                  : []),
                It(bn(0.045, H(8, 6), H(6, 4)), A(0, 0, 0.012).toArray(), null, [1, 1, 0.6]),
              ]);
            }),
            u,
            { outline: n ? Qe : !1 },
          ),
          1,
        ),
      ));
  }
  c.add(
    tn(
      P0(
        L0(
          k0('dr15|scarfBack', () =>
            Oc(
              [
                [-(V0 - 1.35), 0.44],
                [-(V0 - 0.6), 0.4],
                [V0, 0.385],
                [V0 - 0.6, 0.4],
                [V0 - 1.35, 0.44],
              ]
                .map(([A, Z]) => [A < 0 ? A + Me : A, Z])
                .map(([A, Z]) => [A, Z]),
              0.1,
              0.02,
              H(16, 8),
            ),
          ),
          a.t(j5),
          { outline: Qe },
        ),
        0.5,
      ),
      'silk',
      [6, 1],
      0.4,
    ),
  );
  const w = [s.elR, s.elL].map((A) =>
    WM(A, [0, 0, -0.08], 3, [0.18, 0.18, 0.18], (Z, I) => {
      Z.add(
        tn(
          L0(
            k0('dr15|scarfSeg' + I, () => {
              const c0 = 0.15 - I * 0.02,
                y0 = 0.15 - (I + 1) * 0.02,
                st = I === 2;
              return Mr(
                (Rt, W0, j0) => {
                  const xt = c0 + (y0 - c0) * W0,
                    kt = (Rt - 0.5) * xt,
                    hs =
                      -W0 * 0.19 -
                      (st
                        ? 0.06 * zt(0.5, 1, W0) * (1 - 2 * Math.abs(Rt - 0.5)) -
                          0.05 * zt(0.5, 1, W0) * Math.abs(Rt - 0.5) * 2
                        : 0);
                  return j0.set(kt, hs, -0.035 * Math.sin(V0 * Rt) + 0.012 * Math.sin(V0 * W0 + I));
                },
                H(4, 2),
                H(3, 1),
                { flip: !1 },
              );
            }),
            a.t(j5, { side: xe }),
            { outline: e ? Qe : !1 },
          ),
          'silk',
          [4, 4],
          0.4,
        ),
      );
    }),
  );
  for (const A of [s.shR, s.shL])
    A.add(
      P0(
        L0(
          k0('dr15|armring', () =>
            It(
              pe(
                H(
                  [
                    [0.098, -0.03],
                    [0.112, -0.022],
                    [0.116, 0],
                    [0.112, 0.022],
                    [0.098, 0.03],
                  ],
                  [
                    [0.098, -0.03],
                    [0.116, 0],
                    [0.098, 0.03],
                  ],
                ),
                H(14, 8),
              ),
              [0, -0.1, 0],
            ),
          ),
          u,
          { outline: !1 },
        ),
        1,
      ),
    );
  for (const A of [s.elR, s.elL])
    A.add(
      P0(
        L0(
          k0('dr15|bangle', () =>
            It(
              pe(
                H(
                  [
                    [0.082, -0.04],
                    [0.103, -0.028],
                    [0.098, 0],
                    [0.103, 0.028],
                    [0.082, 0.04],
                  ],
                  [
                    [0.082, -0.04],
                    [0.103, 0],
                    [0.082, 0.04],
                  ],
                ),
                H(14, 8),
              ),
              [0, -0.105, 0],
            ),
          ),
          u,
          { outline: !1 },
        ),
        1,
      ),
    );
  const R = k0('dr15|kilt', () => {
      const A = H(55, 22);
      return Mr(ou, A, H(4, 2), {
        closedU: !0,
        inside: m0(0, 0, 0),
        su: 6,
        sv: 1,
        col: (I, c0) => {
          const y0 = 1 - 0.18 * zt(0.4, 0, c0);
          return [y0, y0, y0 * 0.97];
        },
      });
    }),
    $ = tn(P0(L0(R, a.t(OM, { side: xe }), { outline: Ja }), 0.15), 'fur', [7, 3], 0.35);
  (i.add($),
    (s.skirt = $),
    e &&
      i.add(
        L0(
          k0('dr15|rosettes', () => {
            const A = [],
              Z = H(14, 4),
              I = 0.29 * an,
              c0 = 0.46 * an;
            for (let y0 = 0; y0 < Z; y0++) {
              const st = (y0 / Z) * Me + (y0 % 2) * 0.22,
                pt = y0 % 2 ? 0.74 : 0.38,
                Rt = 0.05 - pt * 0.25,
                W0 = (I + (c0 - I) * Math.pow(pt, 0.8)) * (1 + 0.035 * Math.sin(st * 7) * pt) + 0.007,
                j0 = 0.05 + (0.012 * ((y0 * 5) % 3)) / 2;
              for (let xt = 0; xt < (n ? 3 : 2); xt++) {
                const kt = new su(j0 * 0.5, j0, H(4, 3), 1, (xt / 3) * Me + y0, Me / 3 - 0.55);
                (kt.deleteAttribute('uv'),
                  kt.scale(1, 0.8, 1),
                  kt.rotateY(st),
                  kt.rotateX(0),
                  kt.translate(Math.sin(st) * W0, Rt, Math.cos(st) * W0 * D1),
                  A.push(kt));
              }
            }
            return Lt(A);
          }),
          a.t(FM, { side: xe }),
          { outline: !1 },
        ),
      ),
    n &&
      i.add(
        tn(
          L0(
            k0('dr15|hem', () => {
              const A = H(44, 22),
                Z = [],
                I = new E();
              for (let c0 = 0; c0 < A; c0++) (ou(c0 / A, 1, I), Z.push(I.clone()));
              return (
                Z.push(Z[0].clone()),
                De(
                  Z,
                  () => 0.02,
                  () => 0.016,
                  A,
                  3,
                  { centre: m0(0, 0.05, 0), uvU: 1 },
                )
              );
            }),
            a.t(14865330),
            { outline: !1 },
          ),
          'fur',
          [24, 1],
          0.5,
        ),
      ),
    c.add(
      P0(
        L0(
          k0('dr15|belt', () => {
            const A = pe(
              [
                [0.29 * an + 0.01, -0.035],
                [0.29 * an + 0.03, -0.02],
                [0.29 * an + 0.032, 0.02],
                [0.29 * an + 0.012, 0.04],
              ],
              H(30, 14),
            );
            return (A.scale(1, 1, D1), A);
          }),
          u,
          { outline: !1, pos: [0, 0.015, 0] },
        ),
        1,
      ),
    ),
    n &&
      c.add(
        P0(
          L0(
            k0('dr15|buckle', () => {
              const A = 0.29 * an * D1 + 0.03;
              return Lt([
                It(
                  Go(H(8, 6), H(6, 5), (Z, I, c0) => [
                    Z * 0.085,
                    I * 0.07,
                    Math.max(0, c0) * 0.03 + c0 * 0.012,
                  ]),
                  [0, 0.02, A],
                ),
                It(Uo(0.018, 6, 2), [-0.035, 0.035, A + 0.026]),
                It(Uo(0.018, 6, 2), [0.035, 0.035, A + 0.026]),
                It(Uo(0.022, 6, 2), [0, 0, A + 0.03], null, [1.3, 0.8, 0.8]),
                It(new be(0.045, 0.011, H(4, 3), H(12, 8)), [0, -0.045, A + 0.035]),
              ]);
            }),
            u,
            { outline: !1 },
          ),
          1,
        ),
      ));
  const Y = k0('dr15|foot', () =>
    Go(H(10, 7), H(6, 5), (A, Z, I) => {
      const c0 = Math.max(0, I);
      let y0 = A * 0.085 * (1 + 0.15 * c0),
        st = -0.13 + Z * 0.055,
        pt = 0.03 + I * (I > 0 ? 0.13 : 0.085);
      return (
        st < -0.172 && (st = -0.172 - (st + 0.172) * 0.25),
        (st -= 0.012 * c0 * (Z > 0 ? 1 : 0)),
        (pt += 0.012 * Math.pow(Math.abs(Math.cos(A * 4.7)), 3) * zt(0.6, 1, I) * (Z > -0.5 ? 1 : 0)),
        [y0, st, pt]
      );
    }),
  );
  for (const A of [s.hipR, s.hipL]) for (const Z of A.children.slice()) Z.isMesh && A.remove(Z);
  for (const A of [s.kneeR, s.kneeL]) {
    for (const Z of A.children.slice()) Z.isMesh && s.shoes && s.shoes.includes(Z) && A.remove(Z);
    (A.add(P0(L0(Y, h), 0.35)),
      A.add(
        P0(
          L0(
            k0('dr15|anklet', () =>
              It(
                pe(
                  H(
                    [
                      [0.09, -0.035],
                      [0.116, -0.022],
                      [0.112, 0],
                      [0.116, 0.02],
                      [0.09, 0.034],
                    ],
                    [
                      [0.09, -0.035],
                      [0.116, 0],
                      [0.09, 0.034],
                    ],
                  ),
                  H(14, 8),
                ),
                [0, -0.06, 0],
              ),
            ),
            u,
            { outline: !1 },
          ),
          1,
        ),
      ),
      n &&
        A.add(
          P0(
            L0(
              k0('dr15|claws', () =>
                Lt(
                  [-1, 0, 1].map((Z) =>
                    L2([Z * 0.05, -0.16, 0.16 - Math.abs(Z) * 0.02], [Z * 0.2, -0.25, 1], 0.04, 0.015, 5),
                  ),
                ),
              ),
              l,
              { outline: !1 },
            ),
            0.5,
          ),
        ));
  }
  const z = V1(new j());
  (z.position.set(0, 0.84, -0.5),
    c.add(z),
    z.add(tn(P0(L0(ym(), u, { outline: Ja }), 1), 'engrave', [6, 1], 0.4, q5)),
    c.add(
      P0(
        L0(
          k0('dr15|struts', () =>
            Lt(
              [-1, 1].flatMap((A) => {
                const Z = A * (W1 / 2 + 0.06),
                  I = m0(Math.sin(Z) * go, 0.84 + Math.cos(Z) * go - 0.05, -0.51),
                  c0 = Mo(V0 - A * 0.36, 0.28, 0.035),
                  y0 = c0
                    .clone()
                    .lerp(I, 0.5)
                    .add(m0(0, -0.05, -0.04));
                return [
                  De(
                    [c0, y0, I],
                    () => 0.03,
                    () => 0.03,
                    H(6, 3),
                    H(7, 5),
                    { up: m0(0, 0, 1) },
                  ),
                  ...(T.LV === 2 ? [It(bn(0.045, 8, 6), c0.toArray(), null, [1, 1, 0.7])] : []),
                ];
              }),
            ),
          ),
          u,
          { outline: Qe },
        ),
        1,
      ),
    ));
  const _ = xm(),
    X = Sm(),
    G = Xm(),
    O = $m(),
    x0 = km(),
    Z0 = [];
  for (let A = 0; A < nu; A++) {
    const Z = -W1 / 2 + 0.17 + (A / (nu - 1)) * (W1 - 0.34),
      I = V1(new j());
    (I.position.set(Math.sin(Z) * go, Math.cos(Z) * go, 0),
      (I.rotation.z = -Z),
      z.add(I),
      I.add(tn(P0(L0(_, f, { outline: Ja }), 0.5), 'wood', [3, 1], 0.25)),
      n && I.add(tn(P0(L0(X, u, { outline: !1 }), 1), 'border', [4, 1], 0.6, q5)),
      I.add(tn(P0(L0(G, l, { outline: !1 }), 0.15), 'leather', [3, 3], 0.25)),
      n && I.add(L0(x0, f, { outline: !1 })),
      I.add(P0(L0(O, u, { outline: !1 }), 1)),
      Z0.push({ d: I, a: Z }));
  }
  const P = new ot();
  z.add(P);
  const s0 = k0('dr15|stick', () =>
      pe(
        [
          [0, -0.2],
          [0.038, -0.19],
          [0.036, 0],
          [0.034, 0.3],
          [0.044, 0.5],
          [0, 0.53],
        ],
        H(9, 6),
      ),
    ),
    V = k0('dr15|grip', () =>
      pe(
        [
          [0.04, -0.12],
          [0.044, -0.1],
          [0.044, 0.06],
          [0.04, 0.08],
        ],
        H(9, 6),
      ),
    ),
    k = k0('dr15|ferrules', () =>
      Lt([
        pe(
          [
            [0.044, -0.17],
            [0.051, -0.145],
            [0.044, -0.12],
          ],
          H(9, 6),
        ),
        pe(
          [
            [0.045, 0.08],
            [0.051, 0.1],
            [0.045, 0.12],
          ],
          H(9, 6),
        ),
        pe(
          [
            [0.047, 0.44],
            [0.056, 0.47],
            [0.05, 0.52],
          ],
          H(9, 6),
        ),
        pe(
          [
            [0.04, -0.19],
            [0.042, -0.21],
            [0.025, -0.232],
            [0, -0.236],
          ],
          H(9, 6),
        ),
      ]),
    ),
    y = k0('dr15|knob', () => It(bn(0.115, H(11, 8), H(8, 6)), [0, 0.61, 0], null, [1, 1.08, 1])),
    v = k0('dr15|knobBand', () =>
      Lt([
        It(
          pe(
            [
              [0.112, -0.022],
              [0.124, -0.012],
              [0.124, 0.012],
              [0.112, 0.022],
            ],
            H(14, 8),
          ),
          [0, 0.6, 0],
        ),
        ...(n
          ? [0, 1, 2, 3, 4, 5, 6].map((A) => {
              const Z = (A / 7) * Me,
                I = Uo(0.012, 4, 1)
                  .clone()
                  .rotateX(V0 / 2);
              return (
                I.lookAt(m0(Math.sin(Z), 0, Math.cos(Z))),
                I.translate(Math.sin(Z) * 0.126, 0.6, Math.cos(Z) * 0.126)
              );
            })
          : []),
      ]),
    ),
    N = k0('dr15|cap', () =>
      It(new Hl(0.036, H(10, 6), H(3, 2), 0, Me, 0, V0 / 2), [0, 0.725, 0], null, [1, 0.6, 1]),
    ),
    D = [];
  for (const A of [s.handR, s.handL]) {
    const Z = new j();
    (A.add(Z),
      D.push(Z),
      Z.add(tn(P0(L0(s0, a.t(DM), { outline: Qe }), 0.5), 'wood', [2, 4], 0.3)),
      n && Z.add(tn(P0(L0(V, a.t(5904916), { outline: !1 }), 0.5), 'leather', [3, 6], 0.5)),
      n && Z.add(P0(L0(k, u, { outline: !1 }), 1)),
      Z.add(P0(L0(y, a.t(15391933), { outline: Qe }), 0.2)),
      n && Z.add(P0(L0(v, u, { outline: !1 }), 1)),
      Z.add(L0(N, m, { outline: !1 })));
  }
  ((s.weaponR = D[0]), (s.weaponL = D[1]));
  const r0 = new ot();
  (r0.position.set(0, 0.62, 0), D[0].add(r0));
  const S0 = new ot();
  return (
    S0.position.set(0, 0.26, 0.28),
    c.add(S0),
    Object.assign(s.anchors, { weaponTip: r0, drums: P, chest: S0 }),
    (s.joints = [b, L, ...g]),
    s.sec.push((A) => {
      const Z = A.time + A.seed,
        I = jM(A),
        c0 = A.act ? A.actT / A.actDur : 0,
        y0 = J5(A, 'cast', 0.12, 0.9),
        st = Math.sin(Z * 32);
      y0 > 0 &&
        ((s.shR.rotation.x += st * 0.2 * y0),
        (s.shL.rotation.x -= st * 0.2 * y0),
        (s.elR.rotation.x += st * 0.15 * y0),
        (s.elL.rotation.x -= st * 0.15 * y0));
      const pt = A.act === 'castUp' ? ss(0.76, 0.82, c0) * (1 - ss(0.86, 1, c0)) : 0,
        Rt = J5(A, 'spin', 0.08, 0.92);
      for (const { d: j0, a: xt } of Z0) {
        let kt = pt;
        (y0 > 0 && (kt = Math.max(kt, y0 * Math.max(0, xt < 0 ? st : -st) ** 3)),
          Rt > 0 && (kt = Math.max(kt, Rt * Math.max(0, Math.sin(A.spinAng * 2 + xt * 2.2)) ** 6)),
          j0.scale.setScalar(1 + kt * 0.16));
      }
      const W0 = A.base === 'run' ? Math.abs(Math.sin(A.runPh)) : 0;
      ((z.position.y = 0.84 + W0 * 0.03 * A.run - pt * 0.03),
        z.rotation.set(-A.P[ZM.TX] * 0.2 + A.run * 0.06, 0, Math.sin(Z * 0.9) * 0.015));
      for (let j0 = 0; j0 < 2; j0++)
        qM(
          w[j0],
          s.spinG,
          0.8,
          0.18 + I * 1.2 + Math.sin(Z * 10 + j0) * 0.12 * I + Rt * 0.3,
          (j0 ? 0.12 : -0.12) * (1 + Rt * 4),
          0.12,
          A,
          j0 * 1.3,
          1 + 1.5 * I,
        );
      (b.rotation.set(
        Math.sin(Z * 7.3) * 0.025 + Math.sin(Z * 2.1) * 0.02 - I * 0.08,
        Math.sin(Z * 5.1) * 0.02,
        Math.sin(Z * 6.1 + 1) * 0.025,
      ),
        L.rotation.set(Math.sin(Z * 2.4) * 0.05 + I * 0.15, 0, Math.sin(Z * 1.8) * 0.06 + Rt * 0.2));
      for (let j0 = 0; j0 < 2; j0++)
        kl(g[j0], s.spinG, 0.7, Math.sin(Z * 2.2 + j0) * 0.15 + I * 0.4, Math.sin(Z * 1.7 + j0 * 2) * 0.12);
    }),
    VM(s, {
      styleObj: Rm,
      radius: 1.2,
      holdR: !0,
      holdL: !0,
      runHz: 1.15,
      stride: 0.55,
      lean: 0.7,
      bob: 1.5,
      kMul: 0.9,
      deadLift: 0.4,
      rest: gm,
      opts: t,
      key:
        'oniC_drum15' +
        (globalThis.__CHIBI_ITEMS ? '|tally' + (globalThis.__drTally = (globalThis.__drTally || 0) + 1) : ''),
      deadAxis: 'z',
      deadRot: 1.25,
      runPose: Yn({ SRX: -0.8, SLX: -0.8, SRZ: 0.4, SLZ: 0.4, ERX: -1, ELX: -1, WR: 1.1, WL: 1.1 }),
    })
  );
}
function Em(t = {}) {
  return (T.begin(t), T.LV === 0 ? zl('drum', t) : Am(t));
}
const Jm = {
  ogre: { of: 'B', make: j3 },
  bell: { of: 'B', make: pd },
  fist: { of: 'B', make: Af },
  needle: { of: 'A', make: R4 },
  general: { of: 'A', make: Jp },
  spider: { of: 'A', make: A6 },
  incense: { of: 'A', make: Y8 },
  painter: { of: 'A', make: AM },
  drum: { of: 'B', make: Em },
};
export { Jm as LEADS };
