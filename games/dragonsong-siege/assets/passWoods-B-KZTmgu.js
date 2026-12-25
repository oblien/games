import {
  b as jt,
  V as yt,
  k as Kt,
  l as gt,
  g as ro,
  aw as Ce,
  aa as vn,
  F as Ae,
  B as Ct,
  e as H0,
  T as wt,
  c as O0,
  az as Sn,
  j as ao,
  a as Vt,
  R as Pn,
  q as Ze,
  D as Se,
  d as ot,
  P as xo,
  M as Oo,
  C as Ro,
  Q as Pe,
  a9 as zn,
  ad as Zt,
  X as vo,
  ax as Qt,
  G as Re,
  A as Xe,
  I as Tn,
  t as In,
  n as le,
  S as ze,
  aU as Ye,
  i as Qe,
  E as Dn,
  aF as Cn,
  aC as Je,
  a$ as An,
  au as Rn,
} from './three.module-DmVVhVvg.js';
import { p as Wn, d as Bn } from './battleView-DuvLsIHW.js';
import { r as st, a as q0, o as _0, t as Jo, f as Fn, e as Gn } from './toon-mYFpz2Z5.js';
import { o as ge, M as ie, T as Te, m as jn, n as En } from './map-BTntZ7Ml.js';
import { E as We } from './elements-QiB4Q42q.js';
import { f as Be } from './stone-TEwUz6Hs.js';
import { c as Ln } from './cinderAssets-BjOfoaHH.js';
import { N as _n } from './fx-SsD-wn0D.js';
const Eo = 2 * Math.PI,
  Ko = new yt(0, 1, 0),
  qt = (t, n, c) => new yt(t, n, c),
  zt = (t, n, c, e) => qt(t.x + Math.cos(n) * c, t.y + e, t.z + Math.sin(n) * c);
function js(t, n = 1.5, c = !1, e = !1, o = !1) {
  const s = [],
    l = [],
    h = new ro();
  t.traverse((a) => {
    if (!a.isInstancedMesh) return;
    (a.computeBoundingSphere(), a.geometry.boundingBox || a.geometry.computeBoundingBox());
    const x = a.geometry.boundingBox;
    a.boundingSphere.radius += n;
    const m = [];
    for (let p = 0; p < a.count; p++) {
      a.getMatrixAt(p, h);
      const u = a.geometry.boundingSphere.clone().applyMatrix4(h);
      u.radius += n;
      const i = x.clone().applyMatrix4(h);
      if (e) i.expandByScalar(n);
      else if (n) {
        const w = Math.max(0, x.max.y - 0.34),
          g = 0.00285 * w * w * 1.07 * 4.2 * h.getMaxScaleOnAxis() + 0.01;
        ((i.min.x -= g), (i.max.x += g), (i.min.z -= g), (i.max.z += g));
      }
      m.push({
        sphere: u,
        box: i,
        matrix: h.clone(),
        color: a.instanceColor ? new jt().fromArray(a.instanceColor.array, 3 * p) : null,
      });
    }
    let d = s.find(({ mesh: p }) => {
      var u, i;
      return (
        p.geometry === a.geometry &&
        p.material === a.material &&
        p.renderOrder === a.renderOrder &&
        ((u = p.parent) == null ? void 0 : u.renderOrder) ===
          ((i = a.parent) == null ? void 0 : i.renderOrder) &&
        p.layers.mask === a.layers.mask &&
        p.castShadow === a.castShadow &&
        p.receiveShadow === a.receiveShadow &&
        p.customDepthMaterial === a.customDepthMaterial &&
        !!p.instanceColor == !!a.instanceColor
      );
    });
    (d ? l.push(a) : ((d = { mesh: a, cells: [], slots: [], visible: [], casters: [] }), s.push(d)),
      d.cells.push({ bound: a.boundingSphere.clone(), trees: m }),
      d.slots.push(...m));
  });
  for (const a of l) {
    const x = a.parent;
    (a.removeFromParent(), x !== t && !x.children.length && x.removeFromParent());
  }
  for (const a of s) {
    const { mesh: x, cells: m, slots: d } = a;
    if (m.length > 1) {
      ((x.count = d.length),
        (x.instanceMatrix = new Ce(new Float32Array(d.length * 16), 16)),
        x.instanceColor && (x.instanceColor = new Ce(new Float32Array(d.length * 3), 3)));
      for (const p of m) x.boundingSphere.union(p.bound);
      for (let p = 0; p < d.length; p++)
        (x.setMatrixAt(p, d[p].matrix), d[p].color && x.setColorAt(p, d[p].color));
    }
    if (((a.visible = d.slice()), x.castShadow)) {
      c &&
        x.geometry.index &&
        x.geometry.userData.bodyCount &&
        x.material.side === vn &&
        !s.some((i) => i !== a && i.mesh.geometry === x.geometry) &&
        ((a.silhouette = Wn(x.geometry.attributes.position)), (a.selectPines = Bn(x)));
      const p = x.onBeforeShadow,
        u = x.onAfterShadow;
      ((x.onBeforeShadow = function (...i) {
        ((a.viewCount = this.count), (this.count = a.visible.length + a.casters.length), p.apply(this, i));
      }),
        (x.onAfterShadow = function (...i) {
          (u.apply(this, i), (this.count = a.viewCount));
        }));
    }
  }
  const r = o ? new Ae() : null,
    b = r && new Ae();
  let M = 0,
    y = !1;
  if (r)
    for (const { cells: a } of s)
      for (const x of a) M = Math.max(M, x.bound.center.length() + x.bound.radius);
  return (a, x, m = null, d = null, p = null) => {
    if (t.visible) {
      if (r)
        if (!a || m || x) y = !1;
        else {
          if (
            y &&
            r.planes.every((i, w) => {
              const g = a.planes[w];
              return Math.abs(i.constant - g.constant) + M * i.normal.distanceTo(g.normal) < 0.18;
            })
          ) {
            if (c)
              for (const i of s)
                i.selectPines && ((i.mesh.count = i.visible.length), i.selectPines(p, i.visible));
            return;
          }
          (r.copy(a), b.copy(a));
          for (const i of b.planes) i.constant += 0.18;
          ((a = b), (y = !0));
        }
      for (const {
        mesh: u,
        cells: i,
        slots: w,
        visible: g,
        casters: I,
        selectPines: S,
        silhouette: D,
      } of s) {
        if (!a && !m && u.count === w.length) continue;
        const A = u.castShadow ? x : null;
        (a && (D == null || D.prepare(a)), (g.length = I.length = 0));
        for (const { bound: B, trees: G } of i)
          if (!(a && !a.intersectsSphere(B) && !(A != null && A.intersectsSphere(B))))
            for (const T of G)
              (m && m.intersectsBox(T.box)) ||
                (!a || (a.intersectsSphere(T.sphere) && (D ? D.intersects(T.matrix) : a.intersectsBox(T.box)))
                  ? g.push(T)
                  : A != null &&
                    A.intersectsSphere(T.sphere) &&
                    (!d || (A.intersectsBox(T.box) && d.intersectsBox(T.box))) &&
                    I.push(T));
        ((u.count = g.length), (u.visible = g.length + I.length > 0), S == null || S(p, g));
        let L = !1;
        for (let B = 0; B < g.length + I.length; B++) {
          const G = B < g.length ? g[B] : I[B - g.length];
          w[B] !== G &&
            ((w[B] = G), u.setMatrixAt(B, G.matrix), G.color && u.setColorAt(B, G.color), (L = !0));
        }
        if (L)
          for (const B of [u.instanceMatrix, u.instanceColor])
            B &&
              (B.clearUpdateRanges(),
              B.addUpdateRange(0, (g.length + I.length) * B.itemSize),
              (B.needsUpdate = !0));
      }
    }
  };
}
function Es(t, n) {
  const c = n === 'high',
    e = n === 'low',
    o = st(1245),
    s = st(8792),
    l = [],
    h = [],
    r = [],
    b = new jt();
  function M(p, u, i = 1) {
    return (l.push(p.x, p.y, p.z), b.setHex(u).multiplyScalar(i), h.push(b.r, b.g, b.b), l.length / 3 - 1);
  }
  function y(p, u, i) {
    for (let w = 0; w < i; w++) {
      const g = (w + 1) % i;
      r.push(p + w, p + g, u + w, p + g, u + g, u + w);
    }
  }
  function a(p, u, i, w = 6308665, g = !1) {
    let I,
      S = qt(1, 0, 0);
    const D = s() * Eo;
    for (let A = 0; A < p.length; A++) {
      const L = p[Math.min(p.length - 1, A + 1)]
        .clone()
        .sub(p[Math.max(0, A - 1)])
        .normalize();
      Math.abs(S.dot(L)) > 0.97 && (S = Math.abs(L.y) < 0.97 ? Ko.clone() : qt(1, 0, 0));
      const B = L.clone().cross(S).normalize();
      S = B.clone().cross(L);
      const G = l.length / 3;
      for (let T = 0; T < i; T++) {
        const j = (T / i) * Eo + D + A * 0.13,
          q = S.clone().multiplyScalar(Math.cos(j)).addScaledVector(B, Math.sin(j)),
          c0 = u[A] * (1 + 0.105 * Math.sin(T * 8 + D)),
          R0 = g && q.y > 0.45;
        M(
          p[A].clone().addScaledVector(q, c0),
          R0 ? 14476538 : w,
          R0 ? 1 : 0.77 + 0.26 * Math.sin(T * 8) + s() * 0.28,
        );
      }
      (A && y(I, G, i), (I = G));
    }
  }
  function x(p, u, i, w, g, I, S, D = !1) {
    const A = (V0, $, K) => zt(zt(p, u, V0 * i, g * V0 + K * w), u + Math.PI / 2, $ * w, 0),
      L = S ? 16286520 : 4815203,
      B = S ? 11352599 : 1526082,
      G = S ? 0.38 + 0.31 * s() : 0.68 + 0.27 * s(),
      T = 13490928,
      j = 16186111,
      q = e || D ? 2 : c ? 5 : 3,
      c0 = s() * 0.28 - 0.14,
      R0 = M(A(0.25, c0, S ? 0.43 : 0.48), j, I * 1.25),
      G0 = M(A(0.35, 0, -0.51), B, I * 0.6),
      k0 = q * 2 + 1;
    let $0, et, ft;
    for (let V0 = 0; V0 <= k0; V0++) {
      const $ = (V0 / k0) * Math.PI,
        K = (V0 % 2 ? 1 : 0.73) * (0.85 + s() * 0.24),
        e0 = 0.08 + Math.sin($) * K,
        v = -Math.cos($) * (0.45 + Math.sin($) * 0.86) * K,
        d0 = -0.16 * Math.sin($) - s() * 0.16 + c0 * v,
        x0 = G * (V0 % 2 ? 0.87 : 1),
        w0 = M(A(e0 * x0, v * x0, d0 + 0.14), T, I * (0.69 + 0.31 * s())),
        P0 = c && !D ? M(A(e0 * x0 * 0.88, v * x0 * 0.87, d0 + 0.38), j, I * (0.96 + 0.28 * s())) : w0,
        F0 = M(A(e0, v, d0 - (V0 % 2 ? 0.18 : 0)), V0 % 2 ? L : B, I * (0.78 + 0.38 * s()));
      if (
        V0 &&
        (r.push(R0, P0, ft, et, w0, F0, et, F0, $0, G0, $0, F0),
        P0 !== w0 && r.push(ft, P0, w0, ft, w0, et),
        c && !D && V0 > 1 && V0 < k0)
      ) {
        const j0 = A(e0 * 1.12 + 0.06, v * 1.15 + 0.09, d0 - 0.3),
          vt = M(j0, L, I * 1.23),
          Bt = M(j0, B, I);
        r.push($0, F0, vt, Bt, F0, $0);
      }
      if (V0 === 0 || V0 === k0) {
        const j0 = [R0, P0, G0, G0, w0, F0];
        (P0 !== w0 && j0.push(G0, P0, w0), r.push(...(V0 ? j0.reverse() : j0)));
      }
      ((ft = P0), ($0 = F0), (et = w0));
    }
  }
  const m = qt(0, -0.08, 0);
  if (t === 'brush')
    for (let p = 0; p < 7; p++) {
      const u = p * 2.4,
        i = 0.29 + s() * 0.58,
        w = 0.64 + s() * 0.84,
        g = zt(m, u, s() * 0.16, 0),
        I = zt(g, u, i * 0.38, w * 0.42),
        S = zt(I, u + 0.23, i * 0.48, w * 0.35),
        D = zt(S, u - 0.5, i * 0.16, w * 0.26);
      a([g, I, S, D], [0.037, 0.025, 0.016, 0.004], 4, 7360585, !0);
      for (const A of [I, S]) {
        const L = zt(A, u + s() * 3 - 1.5, 0.16 + s() * 0.23, 0.12 + s() * 0.19),
          B = zt(L, u - 1.2, 0.09, 0.16);
        (a([A, L, B], [0.018, 0.012, 0.003], 3, 5650232, !0),
          s() > 0.38 && a([L, zt(L, u, 0.09, 0.064)], [0.047, 0.02], 4, 15920639));
      }
    }
  else if (!e)
    for (let p = 0; p < (c ? 6 : 3); p++) {
      const u = (Eo * p) / (c ? 6 : 3) + s() * 0.4;
      a(
        [qt(0, 0.42, 0), zt(m, u, 0.23, 0.21), zt(m, u - 0.25, 0.52 + s() * 0.5, 0.03)],
        [0.16, 0.13, 0.022],
        4,
      );
    }
  if (t === 'pine') {
    const p = (i) => qt(0.065 * Math.sin(i * 1.3), i, 0.031 * i);
    a([m, ...[0.5, 1.8, 3.1, 4.7, 5.6].map(p)], [0.29, 0.23, 0.15, 0.083, 0.028, 0.004], e ? 4 : 7);
    const u = [7, 7, 6, 6, 5, 5];
    for (let i = 0; i < u.length; i++) {
      const w = u[i],
        g = 1.96 + i * 0.61;
      for (let I = 0; I < w; I++) {
        const S = (Eo * I) / w + i * 2.48 + o() * 0.39,
          D = (2.06 - 0.27 * i) * (0.84 + o() * 0.23),
          A = (0.69 - 0.069 * i) * (0.83 + o() * 0.3),
          L = -0.42 + i * 0.078 + o() * 0.24,
          B = p(g + (o() - 0.5) * 0.34),
          G = 0.84 + i * 0.055 + o() * 0.24;
        if (e && I >= w - 2) continue;
        const T = zt(B, S, 0.03, 0);
        if (
          (c && i < 4 && a([B, zt(B, S, D * 0.7, L * 0.77 - A * 0.29)], [0.07, 0.024], 3),
          x(T, e ? (Eo * I) / (w - 2) + i : S, D, A * (e ? 1.34 : 1), L, G, !1),
          c && i < 5)
        ) {
          const j = I % 2 ? -1 : 1;
          x(zt(T, S, D * 0.41, L * 0.41 + 0.035), S + j * 0.53, D * 0.54, A * 0.56, L * 0.56, G, !1, !0);
        }
      }
    }
    for (let i = 0; i < (e ? 3 : 5); i++) x(p(5.39 + 0.09 * s()), i * 2.34, 0.58, 0.28, -0.39, 1.38, !1, !0);
    a([p(5.29), p(5.49), p(5.68)], [0.19, 0.14, 0.023], 6, 15134463);
  } else if (t !== 'brush') {
    const p = t === 'maple',
      u = [
        m,
        qt(-0.09, 0.52, 0.03),
        qt(0.08, 1.33, 0),
        qt(-0.14, 1.89, 0.13),
        qt(-0.06, 2.33, -0.04),
        qt(0.32, 2.91, -0.09),
        qt(0.14, 3.45, -0.15),
        qt(0.26, 4, -0.22),
      ];
    a(u, [0.34, 0.233, 0.18, 0.145, 0.118, 0.082, 0.036, 0.006], c ? 9 : 5);
    for (let i = 0; i < 9; i++) {
      const w = i * 2.39 + o() * 0.42,
        g = u[2 + Math.floor(i / 2)],
        I = 1.29 - i * 0.068 + o() * 0.31,
        S = zt(g, w, I * 0.43, 0.31 + o() * 0.39),
        D = zt(S, w - 0.52, I * 0.42, 0.1 + o() * 0.18),
        A = zt(D, w + 0.12, I * 0.21, 0.34 + o() * 0.41);
      if (!(e && i % 3 === 2)) {
        (a([g, S, D, A], [0.12 - i * 0.008, 0.072, 0.046, 0.008], c ? 6 : 3),
          e ||
            a(
              [
                g.clone().lerp(S, 0.78).addScaledVector(Ko, 0.079),
                S.clone().addScaledVector(Ko, 0.075),
                D.clone().addScaledVector(Ko, 0.048),
              ],
              [0.028, 0.096, 0.056],
              4,
              14739706,
            ));
        for (let L = 0; L < (c ? 4 : e ? 1 : 2); L++) {
          const B = [S, D, A, S][L],
            G = w + [1.17, -1.04, -0.33, -1.54][L] + s() * 0.52,
            T = zt(B, G, 0.26 + s() * 0.3, 0.1 + s() * 0.29),
            j = zt(T, G + 0.8, s() * 0.27, 0.22 + s() * 0.38);
          if (
            (a([B, T, j], [L === 2 ? 0.018 : 0.045, 0.023, 0.003], 3, 6899513, !e),
            c &&
              (a([T, zt(T, G - 0.68, 0.21, 0.24)], [0.018, 0.003], 3),
              a([T.clone().lerp(j, 0.54), zt(j, G + 1.3, 0.19, 0.046)], [0.009, 0.003], 3)),
            p && L < 2)
          ) {
            const q = 0.4 + s() * 0.24;
            (x(T, G, q * 1.8, q, s() * 0.29 - 0.14, 0.8 + s() * 0.4, !0),
              c && x(j, G - 1.3, q * 1.45, q * 0.78, 0, 1.08, !0, !0));
          }
        }
      }
    }
  }
  if (!e) {
    const p = t === 'brush' ? 0.48 : 0.86,
      u = [1.12, 0.73, 0.11],
      i = [-0.075, 0.15, 0.28],
      w = c ? 13 : 8;
    let g;
    for (let I = 0; I < 3; I++) {
      const S = l.length / 3;
      for (let D = 0; D < w; D++) {
        const A = (-Eo * D) / w,
          L = p * u[I] * (0.93 + 0.21 * Math.sin(3 * A) + s() * 0.21),
          B = p * (i[I] + 0.04 * Math.cos(4 * A));
        M(
          qt(Math.cos(A) * L - p * 0.19, B, Math.sin(A) * L * 0.73),
          I === 0 ? 8885678 : I === 1 ? 14213877 : 11715293,
        );
      }
      (I && y(g, S, w), (g = S));
    }
    for (let I = 1; I < w - 1; I++) r.push(g, g + I, g + I + 1);
  }
  const d = new Kt();
  return (
    d.setAttribute('position', new gt(l, 3)),
    d.setAttribute('color', new gt(h, 3)),
    d.setIndex(r),
    d.computeVertexNormals(),
    d
  );
}
const Ut = (t, n, c) => t + (n - t) * c,
  Nn = (t, n, c) => (t < n ? n : t > c ? c : t),
  Ho = (t, n, c) => {
    const e = Nn((c - t) / (n - t), 0, 1);
    return e * e * (3 - 2 * e);
  };
function te(t, n, c) {
  let e = (Math.imul(t | 0, 668265261) ^ Math.imul(n | 0, 374761393) ^ Math.imul(c | 0, 2654435769)) | 0;
  return (
    (e = Math.imul(e ^ (e >>> 15), 2246822507)),
    (e = Math.imul(e ^ (e >>> 13), 3266489909)),
    ((e ^ (e >>> 16)) >>> 0) / 4294967296
  );
}
function Un(t, n, c) {
  const e = Math.floor(t),
    o = Math.floor(n);
  let s = t - e,
    l = n - o;
  ((s = s * s * (3 - 2 * s)), (l = l * l * (3 - 2 * l)));
  const h = te(e, o, c),
    r = te(e + 1, o, c),
    b = te(e, o + 1, c),
    M = te(e + 1, o + 1, c);
  return h + (r - h) * s + (b - h) * l + (h - r - b + M) * s * l;
}
function Qo(t, n, c, e = 4) {
  let o = 0,
    s = 0.5,
    l = 1,
    h = 0;
  for (let r = 0; r < e; r++) ((o += s * Un(t * l, n * l, c + r * 17)), (h += s), (s *= 0.5), (l *= 2.03));
  return o / h;
}
function On(t, n, c, e) {
  if (n < -30) return 1;
  const o = Qo(t * 0.035, n * 0.035, 11);
  let s = Ho(16, -24, n + (o - 0.5) * 36);
  const l = Qo(t * 0.055 + 40, n * 0.055, 23);
  return (
    (s = Math.max(s, Ho(0.6, 0.7, l) * 0.92)),
    e &&
      (s = Math.max(
        s,
        0.28 + 0.71 * Ho(0.28, 0.68, 0.6 * o + 0.4 * l + 0.09 * Math.sin(n * 0.19 + t * 0.095)),
      )),
    c && (s = Math.max(s, 0.86)),
    s
  );
}
function* Ls(t, n, c, e, o) {
  const s = [196, 203, 208];
  for (let l = 0; l < n; l++)
    for (let h = 0; h < n; h++) {
      h === 0 && l % 16 === 0 && (yield);
      const r = ((h + 0.5) / n - 0.5) * c,
        b = ((l + 0.5) / n - 0.5) * c,
        M = On(r, b, e, o),
        y = Qo(r * 0.07, b * 0.07, 3),
        a = Qo(r * 0.22, b * 0.22, 5, 3),
        x = Ut(162, 122, y) + (a - 0.5) * 30,
        m = Ut(144, 124, y) + (a - 0.5) * 26,
        d = Ut(88, 76, y) + (a - 0.5) * 18,
        p = 0.94 + (a - 0.5) * 0.12,
        u = 212 * p,
        i = 219 * p,
        w = 227 * p;
      let g = Ut(x, u, M),
        I = Ut(m, i, M),
        S = Ut(d, w, M);
      if (!e) {
        const B = Qo((r + 0.32 * b) * 0.39, b * 0.85, 89, 2),
          G = Ho(0.26, 0.79, 0.3 * M + 0.42 * a + 0.27 * y + 0.35 * B),
          T = Math.max(M, G * 0.86),
          j = (B - 0.5) * 30;
        ((g = Ut(x + 9, u + 12, T) + j), (I = Ut(m + 7, i + 9, T) + j), (S = Ut(d + 33, w + 4, T) + j));
      }
      const D = Ho(14, 4, Math.hypot((r + 30) * 0.8, b - 22)) * (1 - M * 0.6);
      ((g = Ut(g, 98, D * 0.5)), (I = Ut(I, 96, D * 0.5)), (S = Ut(S, 78, D * 0.5)));
      const A = Ho(78, 90, Math.max(Math.abs(r), Math.abs(b))),
        L = (l * n + h) * 4;
      ((t[L] = Ut(g, s[0], A)), (t[L + 1] = Ut(I, s[1], A)), (t[L + 2] = Ut(S, s[2], A)), (t[L + 3] = 255));
    }
}
function Fe({ mat4: t, matBetween: n, mergeGeos: c, winter: e = !0 }, o) {
  const s = [],
    l = [],
    d = new Ct(),
    p = new H0(1, o ? 10 : 7, o ? 7 : 4),
    u = (T, j, q) => (j == null ? l : s).push({ g: T, m: q, c: j }),
    i = (T, j, q, c0) => u(d, T, t(j, c0, q)),
    w = (T, j, q, c0) => u(p, T, t(j, c0, q)),
    g = (T, j, q, c0) => u(new O0(c0, c0, 1, o ? 7 : 4), T, n(j, q));
  function I(T, j, q, c0 = !1) {
    const R0 = [];
    c0 && ([T, j] = [j, T]);
    for (let k0 = 1; k0 < T.length; k0++)
      R0.push(...T[k0 - 1], ...T[k0], ...j[k0], ...T[k0 - 1], ...j[k0], ...j[k0 - 1]);
    const G0 = new Kt();
    (G0.setAttribute('position', new gt(R0, 3)), G0.computeVertexNormals(), u(G0, q));
  }
  const S = (T, j, q) => {
      for (let c0 = 1; c0 < j.length; c0++) g(T, j[c0 - 1], j[c0], q);
    },
    D = [
      [-2.36, 0.28, 0.35],
      [-1.94, 0.59, 0.14],
      [-1.24, 0.78, 0.04],
      [-0.38, 0.87, 0],
      [0.56, 0.86, 0.01],
      [1.37, 0.71, 0.09],
      [1.98, 0.41, 0.27],
      [2.47, 0.035, 0.62],
    ],
    A = (T, j) => D.map(([q, c0, R0]) => [c0 * T, R0 + j, q]);
  for (const T of [-1, 1]) {
    const j = [
      [0.48, -0.42, 2498090],
      [0.84, 0.16, 5580586],
      [0.94, 0.32, 10828072],
      [0.99, 0.46, 15116627],
      [1, 0.5, 1061448],
      [1, 0.59, 5580586],
    ];
    for (let q = 1; q < j.length; q++) {
      const [c0, R0, G0] = j[q - 1],
        [k0, $0] = j[q];
      I(A(T * c0, R0), A(T * k0, $0), G0, T > 0);
    }
    if (
      (I(A(T, 0.59), A(T * 0.84, 0.59), 5580586, T < 0),
      I(A(T * 0.84, 0.59), A(T * 0.81, 0.38), 2498090, T < 0),
      S(10828072, A(T * 0.96, 0.61), 0.056),
      o)
    ) {
      S(15116627, A(T * 0.87, 0.625), 0.016);
      for (const [q, c0, R0] of D.slice(1, -1))
        w(15116627, [T * c0 * 0.99, R0 + 0.416, q], [0.023, 0.042, 0.04]);
    }
  }
  for (let T = 0, j = o ? 9 : 5; T < j; T++)
    I(
      A(-0.86 + (1.72 * T) / j, 0.397),
      A(-0.86 + (1.72 * (T + 1)) / j, 0.397),
      [10969402, 13206090, 11825216][T % 3],
    );
  (i(5580586, [0, 0.66, -2.33], [0.56, 0.57, 0.08]), i(15116627, [0, 0.96, -2.35], [0.64, 0.08, 0.13]));
  for (const T of [-1.64, 0.92]) i(5580586, [0, 0.58, T], [1.26, 0.09, 0.26]);
  for (const T of [-1, 1]) {
    (i(5580586, [T * 0.615, 0.781, -0.32], [0.085, 0.45, 2.02]),
      i(null, [T * 0.618, 1.06, -0.32], [0.042, 0.324, 1.87]),
      i(15116627, [T * 0.67, 0.89, -0.32], [0.05, 0.05, 1.99]));
    for (let j = 0, q = o ? 6 : 3; j <= q; j++)
      i(
        j % 3 === 0 ? 10828072 : 5580586,
        [T * 0.64, 1, -1.28 + (1.92 * j) / q],
        [0.092, 0.68, j % 3 === 0 ? 0.086 : 0.04],
      );
    (i(10828072, [T * 0.51, 0.892, T * 0.97 - 0.32], [0.29, 0.75, 0.09]),
      i(5580586, [T * 0.344, 0.88, T * 0.99 - 0.32], [0.07, 0.91, 0.1]),
      i(15116627, [T * 0.344, 1.17, T * 0.99 - 0.32], [0.09, 0.05, 0.12]),
      i(2498090, [0, 0.87, T * 0.66 - 0.32], [0.75, 0.9, 0.06]));
  }
  const L = (T, j, q = 0) => [(0.885 + q) * Math.sin(j), 1.23 + (0.605 + q) * Math.cos(j), T],
    B = (T, j = 0) =>
      Array.from({ length: o ? 13 : 9 }, (q, c0) => L(T, Math.PI * (c0 / (o ? 12 : 8) - 0.5), j));
  for (const T of [-1.42, 0.78]) {
    const j = B(T);
    (I(
      j,
      j.map(([q]) => [q, 1.215, T]),
      5580586,
      T > 0,
    ),
      S(15116627, j, 0.042),
      i(2126453, [0, 1.22, T], [1.78, 0.103, 0.11]),
      i(15116627, [0, 1.43, T + Math.sign(T) * 0.03], [0.237, 0.237, 0.079], [0, 0, Math.PI / 4]),
      i(10828072, [0, 1.43, T + Math.sign(T) * 0.052], [0.153, 0.153, 0.11], [0, 0, Math.PI / 4]));
  }
  const G = o ? 12 : 8;
  for (let T = 0; T < G; T++) {
    const j = Math.PI * (T / G - 0.5),
      q = Math.PI * ((T + 1) / G - 0.5);
    (I([L(-1.42, j), L(0.78, j)], [L(-1.42, q), L(0.78, q)], T % 2 ? 2126453 : 3768201),
      o && g(1061448, L(-1.42, j), L(0.78, j), 0.017));
  }
  for (const T of [-1.15, -0.32, 0.51]) S(1061448, B(T, 0.012), 0.035);
  for (const T of [-1, 1])
    (i(1061448, [T * 0.876, 1.217, -0.32], [0.106, 0.115, 2.32]),
      i(15116627, [T * 0.876, 1.24, -0.32], [0.115, 0.03, 2.35]),
      e && w(14740983, [T * 0.861, 1.31, -0.4], [0.084, 0.049, 0.96]),
      w(10828072, [T * 0.276, 1.038, 0.711], [0.136, 0.226, 0.067], [0, 0, T * 0.37]),
      w(15116627, [T * 0.318, 0.886, 0.742], [0.088, 0.052, 0.07]),
      w(12595492, [T * 0.89, 1.15, 0.795], [0.069, 0.091, 0.069]),
      o && g(10828072, [T * 0.89, 1.1, 0.795], [T * 0.92, 0.913, 0.8], 0.039));
  if ((e && w(14740983, [0, 1.834, -0.32], [0.325, 0.088, 1.153]), e && o))
    for (const [T, j, q, c0] of [
      [0.23, 1.795, -0.81, 0.24],
      [-0.27, 1.789, 0.16, 0.21],
      [0.29, 1.775, 0.35, 0.16],
    ])
      w(14740983, [T, j, q], [c0, 0.064, c0 * 1.33], [0, 0, -T]);
  if (
    (g(14326354, [-0.41, 0.92, -1.58], [0.99, 0.155, -2.67], 0.045),
    w(9720887, [1.085, 0.083, -2.76], [0.13, 0.054, 0.38], [0.44, -0.91, 0, 'YXZ']),
    o)
  ) {
    for (const T of [0.18, 0.128])
      u(new wt(T, 0.029, 4, 12), 15317876, t([0.26, 0.512, 1.42], [Math.PI / 2, 0, 0]));
    e && w(14740983, [-0.34, 0.678, 1.04], [0.34, 0.053, 0.117]);
  }
  (g(5580586, [0, 0.74, 1.98], [0, 1.995, 2.105], 0.052),
    g(15116627, [0, 1.922, 2.075], [0, 2.026, 2.69], 0.041),
    g(2498090, [0, 1.76, 2.56], [0, 2.01, 2.56], 0.015),
    w(null, [0, 1.54, 2.56], [0.183, 0.237, 0.183]));
  for (const T of [1.321, 1.759])
    (g(10828072, [0, T - 0.037, 2.56], [0, T + 0.037, 2.56], 0.137),
      o && g(15116627, [0, T - 0.012, 2.56], [0, T + 0.012, 2.56], 0.143));
  if ((g(13776930, [0, 1.315, 2.56], [0, 1.06, 2.59], 0.036), o))
    for (const T of [1.435, 1.645])
      u(new wt(0.165, 0.011, 3, 10), 11225119, t([0, T, 2.56], [Math.PI / 2, 0, 0]));
  return { boat: c(s), windows: c(l) };
}
const B0 = Math.PI * 2,
  wo = Math.PI / 180,
  Ke = '"Kaiti SC", STKaiti, "Songti SC", serif',
  de = {
    lake: {
      pavilion: { a: 31, d: 45.7 },
      islet: { a: 126, d: 37.5, r: 2.7 },
      sampans: [
        { a: 27, d: 35.4, turn: 0.5, roll: 0.06 },
        { a: 133, d: 40.2, turn: -0.6, roll: -0.05 },
        { a: 68, d: 41.2, turn: 0.31, roll: 0.04 },
      ],
      reeds: [
        [14, 'in', 6],
        [33, 'out', 7],
        [60, 'in', 5],
        [76, 'out', 8],
        [112, 'in', 6],
        [118, 'out', 7],
        [150, 'in', 5],
        [330, 'in', 5],
        [345, 'out', 6],
        [24, 'in', 4],
      ],
    },
    gathering: [
      {
        kind: 'craneCliffs',
        lane: 'east',
        pillars: [
          [228, 14, 2.7, 12, 1],
          [262, 13.8, 2.3, 9, 2],
          [198, 13.4, 1.9, 7, 3],
          [244, 18.5, 3.2, 15, 4],
          [292, 13.4, 1.9, 10, 5],
        ],
        wader: [214, 12.2],
        rocks: [
          [240, 9.6, 0.9],
          [206, 10.2, 0.7],
          [276, 10.3, 1],
          [186, 11.2, 0.7],
          [302, 11.4, 0.8],
          [256, 10.8, 0.5],
        ],
        tracks: [
          [236, 10.6],
          [210, 10.8],
        ],
        feathers: [232, 8.6, 3.2],
      },
      {
        kind: 'leopardDen',
        lane: 'west',
        cave: [196, 14.8],
        grove: {
          rings: [
            [12.4, 0],
            [15, 9],
            [17.8, 4],
          ],
          from: 150,
          to: 312,
          step: 17,
        },
        racks: [
          [236, 12.6],
          [172, 12.4],
        ],
        pelt: [256, 11.9],
      },
      { kind: 'mountainStair', lane: 'south', at: [195, 13.5], down: 225 },
    ],
    field: [
      { kind: 'statue', figure: 'crane', x: 36.5, z: 25, facing: 140 },
      { kind: 'statue', figure: 'rhino', x: 30.5, z: -24.5, facing: 120 },
      { kind: 'statue', figure: 'mantis', x: -40.5, z: 33, facing: 30 },
      { kind: 'bellTower', x: 39.5, z: 5.5, facing: 150 },
      { kind: 'stupa', x: 18, z: 45, facing: 60 },
      { kind: 'bellTower', x: -69, z: 54, facing: 18 },
      { kind: 'bellTower', x: 58, z: 4, facing: 36 },
      { kind: 'stupa', x: -31, z: 78, facing: 310 },
      { kind: 'stupa', x: 34, z: 68, facing: 148 },
      { kind: 'statue', figure: 'crane', x: -7, z: 64, facing: 117 },
      { kind: 'statue', figure: 'mantis', x: -57, z: 45, facing: 145 },
      { kind: 'statue', figure: 'rhino', x: 59, z: 32, facing: 320 },
      ...[
        [-38.5, 15, 0.9],
        [15.5, -17.5, 0.8],
        [-27, 20, 0.75],
        [25, 41, 1],
        [45, 29, 0.9],
        [-49, 25, 1],
        [35, -21, 0.85],
        [-6, 43, 0.8],
        [9, 39, 0.9],
        [51, -8, 0.8],
        [-37, 49, 1],
        [31, 13, 0.9],
        [-20, 26, 0.7],
        [16, 2, 0.75],
        [-73, 29, 1.05],
        [-57, 35, 0.85],
        [-44, 60, 1.25],
        [-21, 65, 1],
        [-10, 80, 0.9],
        [2, 77, 1.2],
        [17, 65, 0.95],
        [31, 86, 1.1],
        [47, 60, 1],
        [67, 46, 0.95],
        [74, 15, 0.85],
        [55, 12, 1.1],
        [71, -5, 1.2],
      ].map(([t, n, c]) => ({ kind: 'crystals', x: t, z: n, s: c })),
    ],
  },
  Hn = {
    kingViper: { el: 'moc', beast: '蛇', motif: 'vine' },
    kingMantis: { el: 'kim', beast: '螳', motif: 'key' },
    kingMonkey: { el: 'hoa', beast: '猿', motif: 'flame' },
  },
  qn = { moc: [104, 214, 128], kim: [244, 232, 182], hoa: [250, 112, 62] };
function $n(t) {
  const [n, c] = t.pts[0],
    [e, o] = t.pts[1],
    s = Math.hypot(e - n, o - c) || 1,
    l = (n - e) / s,
    h = (c - o) / s;
  return { x: n, z: c, bx: l, bz: h, exit: Math.atan2(-h, -l), back: Math.atan2(h, l) };
}
const Vn = (t) => Math.atan2(Math.cos(t * wo), Math.sin(t * wo));
function tn(t, n, c) {
  const e = de.lake,
    o = (l, h, r = n) => [r.x + Math.cos(l) * h, r.z + Math.sin(l) * h],
    s = [];
  for (const l of de.gathering) {
    const h = t.findIndex((y) => y.id === l.lane),
      r = c.find((y) => y.lane === h);
    if (h < 0 || !r) continue;
    const b = $n(t[h]),
      M = (y) => o(y[0] * wo, y[1], r);
    if (l.kind === 'craneCliffs')
      s.push({
        kind: l.kind,
        F: b,
        K: r,
        pillars: l.pillars.map((y) => [...M(y), y[2], y[3], y[4]]),
        wader: M(l.wader),
        rocks: l.rocks.map((y) => [...M(y), y[2]]),
        tracks: l.tracks.map(M),
        feathers: [...M(l.feathers), l.feathers[2]],
      });
    else if (l.kind === 'leopardDen') {
      const [y, a] = M(l.cave);
      s.push({
        kind: l.kind,
        F: b,
        K: r,
        x: y,
        z: a,
        mouth: Math.atan2(r.z - a, r.x - y),
        grove: l.grove,
        racks: l.racks.map(M),
        pelt: M(l.pelt),
      });
    } else if (l.kind === 'mountainStair') {
      const [y, a] = M(l.at),
        x = l.down * wo;
      s.push({ kind: l.kind, F: b, K: r, x: y, z: a, yaw: Math.atan2(Math.cos(x), Math.sin(x)) });
    }
  }
  for (const l of de.field) s.push({ ...l, yaw: l.facing === void 0 ? 0 : Vn(l.facing) });
  return { isle: n, pol: o, S: e, pieces: s };
}
const on = { W: 10, D: 3.8, top: 1.2, hw: 2.2, steps: 6, run: 0.9 };
function go(t, n, c, e) {
  let o = Math.imul(
    Math.round(t * 97) ^
      Math.imul(Math.round(c * 61), 7919) ^
      Math.imul(Math.round(n * 89), 104729) ^
      Math.imul(e | 0, 1013),
    2654435761,
  );
  return ((o ^= o >>> 15), (o = Math.imul(o, 2246822519)), (o ^= o >>> 13), ((o >>> 0) % 10007) / 10007);
}
function Ge(t) {
  const n = (t >> 16) & 255,
    c = (t >> 8) & 255,
    e = t & 255,
    o = Math.max(n, c, e),
    s = Math.min(n, c, e),
    l = o ? (o - s) / o : 0,
    h = 0.3 * n + 0.59 * c + 0.11 * e;
  if (l < 0.16 && h > 150) return t;
  const r = 0.42 * Math.min(1, l * 1.6),
    b = (M, y) => Math.round(Math.max(0, Math.min(255, (M + (h - M) * r) * 0.9 * y)));
  return (b(n, 0.97) << 16) | (b(c, 1) << 8) | b(e, 1.04);
}
function _s(t, n, c, e, o) {
  const s = ie.truongbach,
    l = tn(s.LANES, Te, s.KING_SPOTS),
    h = st(8812),
    r = (m, d, p, u, i, w) => {
      ((t.fillStyle = w),
        t.beginPath(),
        t.ellipse(n(m), c(d), Math.max(0.5, p * e), Math.max(0.5, u * e), i, 0, B0),
        t.fill());
    },
    b = (m, d, p, u, i, w = 0.5) => {
      const g = t.createRadialGradient(n(m), c(d), 0, n(m), c(d), p * e);
      (g.addColorStop(0, u),
        g.addColorStop(w, u),
        g.addColorStop(1, i),
        (t.fillStyle = g),
        t.beginPath(),
        t.arc(n(m), c(d), p * e, 0, B0),
        t.fill());
    },
    M = (m, d) => {
      ((t.fillStyle = d),
        t.beginPath(),
        m.forEach(([p, u], i) => (i ? t.lineTo(n(p), c(u)) : t.moveTo(n(p), c(u)))),
        t.closePath(),
        t.fill());
    },
    y = (m, d, p, u, i, w = 0.9) => {
      const g = Math.cos(i),
        I = Math.sin(i),
        S = (D, A) => [m + D * g - A * I, d + D * I + A * g];
      M(
        [S(-p - 0.15, -u - 0.15), S(p + 0.15, -u - 0.15), S(p + 0.15, u + 0.15), S(-p - 0.15, u + 0.15)],
        'rgb(128,138,154)',
      );
      for (let D = -p; D < p - 0.01; D += w)
        for (let A = -u; A < u - 0.01; A += w) {
          const L = Math.min(w, p - D),
            B = Math.min(w, u - A),
            G = 0.86 + h() * 0.16,
            T = h() < 0.22,
            j = T ? 'rgb(226,233,242)' : `rgb(${(166 * G) | 0},${(176 * G) | 0},${(190 * G) | 0})`;
          (M(
            [
              S(D + 0.05, A + 0.05),
              S(D + L - 0.05, A + 0.05),
              S(D + L - 0.05, A + B - 0.05),
              S(D + 0.05, A + B - 0.05),
            ],
            j,
          ),
            T ||
              M(
                [
                  S(D + 0.05, A + 0.05),
                  S(D + L - 0.05, A + 0.05),
                  S(D + L - 0.05, A + 0.16),
                  S(D + 0.05, A + 0.16),
                ],
                'rgba(214,222,232,0.55)',
              ));
        }
    },
    a = (m, d, p) => (u, i) => [m + u * Math.cos(p) + i * Math.sin(p), d - u * Math.sin(p) + i * Math.cos(p)],
    x = (m, d, p, u, i, w) => {
      let g = m,
        I = d;
      for (let S = 0; S < u; S++) {
        ((p += (h() - 0.5) * 0.35), (g += Math.cos(p) * i), (I += Math.sin(p) * i));
        const D = S % 2 ? 1 : -1,
          A = -Math.sin(p) * 0.14 * D,
          L = Math.cos(p) * 0.14 * D;
        w(g + A, I + L, p);
      }
    };
  ((t.lineCap = 'round'),
    (t.lineJoin = 'round'),
    Zn(t, n, c, e, o, { Q: h, ell: r, halo: b, quad: M, pavement: y, pol: l.pol }),
    Xn(t, n, c, e, o, { Q: h, ell: r, halo: b }, s.KING_SPOTS));
  for (const m of l.pieces)
    if (m.kind === 'mountainStair') {
      const d = a(m.x, m.z, m.yaw),
        { D: p, hw: u, steps: i, run: w } = on;
      (y(...d(0, -p / 2 - 2.8), u + 0.5, 1, -m.yaw, 0.8),
        y(...d(-0.2, p / 2 + i * w + 4.5), u + 0.6, 4.6, -m.yaw - 0.04, 0.9),
        b(...d(0, -0.1), 7.5, 'rgba(120,130,148,0.35)', 'rgba(120,130,148,0)', 0.55));
    } else if (m.kind === 'craneCliffs') {
      for (const [w, g, I] of m.pillars) {
        b(w, g, I + 3.2, 'rgba(112,122,138,0.55)', 'rgba(112,122,138,0)', 0.45);
        for (let S = 0; S < 70; S++) {
          const D = h() * B0,
            A = I * 0.9 + Math.pow(h(), 1.5) * 3.2,
            L = w + Math.cos(D) * A,
            B = g + Math.sin(D) * A,
            G = 0.08 + h() * 0.22;
          (r(L + 0.05, B - 0.05, G * 1.2, G * 0.8, h() * 3, 'rgba(60,70,88,0.4)'),
            r(L, B, G, G * 0.7, h() * 3, h() < 0.5 ? 'rgb(150,160,176)' : 'rgb(184,192,206)'));
        }
      }
      const d = (w, g, I) => {
        ((t.strokeStyle = 'rgba(96,108,128,0.75)'), (t.lineWidth = 0.05 * e));
        for (const S of [-0.5, 0, 0.5])
          (t.beginPath(),
            t.moveTo(n(w), c(g)),
            t.lineTo(n(w + Math.cos(I + S) * 0.22), c(g + Math.sin(I + S) * 0.22)),
            t.stroke());
        (t.beginPath(),
          t.moveTo(n(w), c(g)),
          t.lineTo(n(w - Math.cos(I) * 0.09), c(g - Math.sin(I) * 0.09)),
          t.stroke());
      };
      m.tracks.forEach(([w, g], I) =>
        x(w, g, Math.atan2(m.K.z - g, m.K.x - w), 9 - I * 2, 0.55 - I * 0.05, d),
      );
      const [p, u, i] = m.feathers;
      for (let w = 0; w < 16; w++) {
        const g = h() * B0,
          I = Math.sqrt(h()) * i,
          S = p + Math.cos(g) * I,
          D = u + Math.sin(g) * I,
          A = h() * B0;
        (r(S, D, 0.22, 0.05, A, 'rgba(248,250,252,0.95)'),
          r(S + Math.cos(A) * 0.17, D + Math.sin(A) * 0.17, 0.06, 0.04, A, 'rgba(40,40,46,0.9)'));
      }
    } else if (m.kind === 'leopardDen') {
      const d = m.mouth,
        p = m.x + Math.cos(d) * 2.6,
        u = m.z + Math.sin(d) * 2.6;
      (b(p, u, 4.4, 'rgba(78,74,80,0.75)', 'rgba(78,74,80,0)', 0.35),
        b(
          p + Math.cos(d) * 3,
          u + Math.sin(d) * 3,
          4.2,
          'rgba(110,112,124,0.45)',
          'rgba(110,112,124,0)',
          0.3,
        ));
      const i = (w, g, I) => {
        const S = 'rgba(70,72,84,0.8)';
        r(w, g, 0.13, 0.11, I, S);
        for (const [D, A] of [
          [-0.75, 0.2],
          [-0.25, 0.25],
          [0.25, 0.25],
          [0.75, 0.2],
        ])
          r(w + Math.cos(I + D) * A, g + Math.sin(I + D) * A, 0.05, 0.045, 0, S);
      };
      (x(p, u, d, 11, 0.62, i),
        x(p + Math.cos(d - 1.2) * 0.7, u + Math.sin(d - 1.2) * 0.7, d - 0.35, 9, 0.6, i),
        (t.strokeStyle = 'rgba(232,226,210,0.95)'));
      for (let w = 0; w < 9; w++) {
        const g = d + (h() - 0.5) * 2.2,
          I = 1.5 + h() * 3.5,
          S = p + Math.cos(g) * I,
          D = u + Math.sin(g) * I,
          A = h() * 3;
        ((t.lineWidth = 0.08 * e),
          t.beginPath(),
          t.moveTo(n(S - Math.cos(A) * 0.25), c(D - Math.sin(A) * 0.25)),
          t.lineTo(n(S + Math.cos(A) * 0.25), c(D + Math.sin(A) * 0.25)),
          t.stroke());
      }
    } else if (m.kind === 'statue') y(m.x, m.z, 2.2, 2.2, (m.facing + 45) * wo, 1.1);
    else if (m.kind === 'bellTower') {
      y(m.x, m.z, 2.9, 2.9, -m.yaw, 1);
      for (let d = 0; d < 26; d++) {
        const p = h() * B0,
          u = 2.4 + h() * 2.8,
          i = m.x + Math.cos(p) * u,
          w = m.z + Math.sin(p) * u;
        r(i, w, 0.16, 0.09, h() * 3, h() < 0.6 ? 'rgb(58,140,116)' : 'rgb(40,104,88)');
      }
    } else if (m.kind === 'stupa') {
      b(m.x, m.z, 6.4, 'rgba(150,160,178,0.45)', 'rgba(150,160,178,0)', 0.5);
      const d = 28,
        p = 3,
        u = 3.9;
      for (let i = 0; i < d; i++) {
        const w = (i / d) * B0 + 0.02,
          g = ((i + 1) / d) * B0 - 0.02,
          I = 0.86 + h() * 0.16;
        M(
          [l.pol(w, p, m), l.pol(g, p, m), l.pol(g, u, m), l.pol(w, u, m)],
          `rgb(${(168 * I) | 0},${(176 * I) | 0},${(190 * I) | 0})`,
        );
      }
    }
}
function Ns(t) {
  const {
      root: n,
      B: c,
      M: e,
      C: o,
      toon: s,
      rng: l,
      solid: h,
      reserve: r,
      flick: b,
      textBoard: M,
      smallFire: y,
      mat4: a,
      matBetween: x,
      mergeGeos: m,
      boxGeo: d,
      roofGeo: p,
      rockGeo: u,
      canvasTex: i,
      makeCanvas: w,
      blob: g,
      laneOK: I,
      laneDist: S,
      inClearZone: D,
      LANES: A,
      BOUNDS: L,
      occupied: B,
      boxes: G,
      glowWarm: T,
    } = t,
    j = (R, W, Y = 0) => (t.tallCap ? t.tallCap(R, W, Y) < 50 : !1),
    q = t.ISLE || Te,
    c0 = tn(A, q, ie.truongbach.KING_SPOTS),
    { pol: R0 } = c0,
    G0 = c0.S,
    k0 = l(31337),
    $0 = null,
    et = [],
    ft = (R, W) => R > L.minX - 1 && R < L.maxX + 1 && W > L.minZ - 1 && W < L.maxZ + 1,
    V0 = (R, W, Y) =>
      Math.hypot(R - Math.min(Math.max(R, Y.minX), Y.maxX), W - Math.min(Math.max(W, Y.minZ), Y.maxZ)),
    $ = (R, W, Y, i0 = null, E = 0.15) =>
      I(R, W, Y, 0.1) &&
      !D(R, W, Y + 0.05) &&
      !B.some((H) => H !== i0 && Math.hypot(R - H.x, W - H.z) < H.r + Y + E) &&
      !G.some((H) => V0(R, W, H) < Y + 0.3),
    K = (R, W, Y) => {
      if (!ft(R, W)) {
        r(R, W, Y);
        return;
      }
      I(R, W, Y, 0.06) && !D(R, W, Y + 0.02) ? h(R, W, Y) : r(R, W, Y);
    },
    e0 = (R, W, Y = 8, i0 = !1) => new O0(R, W, 1, Y, 1, i0),
    v = (R, W) =>
      c.add(R, e.vc, W && typeof W.color == 'number' && !W.keep ? { ...W, color: Ge(W.color) } : W),
    d0 = (R, W, Y, i0 = 0) => ({
      par: a([R, i0, W], [0, Y, 0]),
      w: (E, H) => [R + E * Math.cos(Y) + H * Math.sin(Y), W - E * Math.sin(Y) + H * Math.cos(Y)],
    }),
    x0 = (R, W) => Math.atan2(R, W),
    w0 = (R) => new jt(R),
    P0 = w0(15660024),
    F0 = w0(14542576),
    j0 = [Math.SQRT1_2, Math.SQRT1_2],
    vt = x0(j0[0], j0[1]),
    Bt = (R, W, Y = 8359038, i0 = 0.55, E = 1) => {
      const H = w0(R),
        t0 = w0(W),
        Q = w0(Y);
      return (r0, l0, X, m0, I0, C0, T0, W0) => {
        const F = go(r0, l0, X, E);
        I0 > i0 + (F - 0.5) * 0.2
          ? W0.copy(F < 0.5 ? P0 : F0)
          : W0.copy(l0 < 1.2 && F < 0.12 ? Q : F < 0.35 ? t0 : H);
      };
    },
    Ft = (R, W, Y, i0, E, H) => {
      const t0 = p(R, W, Y, i0, E, 2, 6, 4);
      return (c.add(t0.geo, e.roof, { ...H, outline: q0, lo: () => p(R, W, Y, i0, E, 2, 4, 2).geo }), t0);
    },
    to = new Oo({ color: new jt(2.7, 0.5, 0.2) }),
    f = [3108800, 15921898, 13121580, 3119708, 15253568].map(Ge),
    U = m([{ g: new xo(0.34, 0.42) }, { g: new xo(0.34, 0.42), m: a([0, 0, 0], [0, Math.PI, 0]) }]),
    C = e0(0.018, 0.018, 3, !0);
  function V(R, W, Y, i0 = f, E = 0.52) {
    const H = (l0) => [
        R[0] + (W[0] - R[0]) * l0,
        R[1] + (W[1] - R[1]) * l0 - Y * 4 * l0 * (1 - l0),
        R[2] + (W[2] - R[2]) * l0,
      ],
      t0 = Math.hypot(W[0] - R[0], W[2] - R[2]),
      Q = Math.atan2(-(W[2] - R[2]), W[0] - R[0]);
    for (let l0 = 0; l0 < 6; l0++)
      v(C, { matrix: x(H(l0 / 6), H((l0 + 1) / 6)), color: 5917242, outline: !1, cast: !1 });
    const r0 = Math.max(2, Math.floor(t0 / E));
    for (let l0 = 0; l0 < r0; l0++) {
      const X = (l0 + 0.5) / r0,
        m0 = H(X);
      v(U, {
        pos: [m0[0], m0[1] - 0.23, m0[2]],
        rot: [(k0() - 0.5) * 0.5, Q, (k0() - 0.5) * 0.08, 'YXZ'],
        color: i0[l0 % i0.length],
        outline: !1,
        cast: !1,
        min: l0 % 2 ? 'mid' : void 0,
      });
    }
  }
  function z(R, W, Y, i0 = 5914672) {
    return (
      v(e0(0.06, 0.08, 5, !0), { pos: [R, Y / 2, W], scale: [1, Y, 1], color: i0, outline: !1 }),
      v(new H0(0.1, 6, 4), { pos: [R, Y + 0.05, W], color: o.gold, outline: !1 }),
      v(e0(0.18, 0.22, 6), {
        pos: [R, 0.1, W],
        scale: [1, 0.2, 1],
        color: o.stoneDark,
        outline: !1,
        cast: !1,
      }),
      K(R, W, 0.2),
      [R, Y - 0.1, W]
    );
  }
  const k = (R) => {
      const W = R ? 6 : 4;
      return [
        { g: new O0(0.34, 0.4, 0.22, W), m: a([0, 0.11, 0]) },
        { g: new O0(0.11, 0.14, 0.75, W), m: a([0, 0.6, 0]) },
        { g: new O0(0.32, 0.26, 0.12, W), m: a([0, 1.03, 0]) },
        ...[0, 1, 2].map((Y) => ({
          g: new Ct(0.07, 0.34, 0.07),
          m: a([Math.cos(Y * 2.094 + 0.5) * 0.2, 1.26, Math.sin(Y * 2.094 + 0.5) * 0.2]),
        })),
        { g: new ot(0.48, 0.32, W), m: a([0, 1.58, 0]), roof: !0 },
        { g: new H0(0.08, R ? 6 : 4, R ? 4 : 2), m: a([0, 1.8, 0]), roof: !0 },
      ];
    },
    P = (R) =>
      m(
        k(R).map((W) => ({
          ...W,
          flat: !0,
          f: (Y, i0, E, H, t0, Q, r0, l0) => {
            t0 > 0.6 && i0 > 1.5
              ? l0.copy(P0)
              : l0.set(W.roof ? (t0 > 0.2 ? 3118200 : 2059352) : go(Y, i0, E, 3) < 0.3 ? 9081500 : 11055290);
          },
        })),
      ),
    O = P(1),
    a0 = P(0),
    n0 = e0(0.17, 0.17, 5, !0);
  function N(R, W, Y = 1, i0 = 0, E = !0) {
    (v(O, { pos: [R, 0, W], rot: [0, i0, 0], scale: Y, lo: a0 }),
      c.add(n0, T, { pos: [R, 1.26 * Y, W], scale: [Y, 0.3 * Y, Y], outline: !1, cast: !1 }),
      E ? K(R, W, 0.38 * Y) : r(R, W, 0.4 * Y),
      g(R, W, 0.4 * Y, 1.8 * Y));
  }
  const h0 = (R) => {
      const W = [
          {
            g: new H0(1, R ? 7 : 5, 2, 0, B0, 0, Math.PI / 2),
            m: a([0, 0, 0], void 0, [1.1, 0.32, 1]),
            c: 15265524,
          },
        ],
        Y = [
          [0, 0, 0, 0.26, 1.9],
          [0.45, 0.1, 0.5, 0.18, 1.2],
          [-0.4, 0.2, 0.55, 0.2, 1.4],
          [0.1, -0.45, -0.4, 0.16, 1],
          [-0.35, -0.3, -0.25, 0.13, 0.8],
        ];
      for (const [i0, E, H, t0, Q] of Y) {
        const r0 = Math.atan2(E, i0),
          l0 = a([i0 * 0.6, 0, E * 0.6], [Math.sin(r0) * H, 0, -Math.cos(r0) * H, 'XYZ']),
          X = new O0(t0, t0 * 1.1, Q, R ? 6 : 4, 1, !0);
        X.translate(0, Q / 2, 0);
        const m0 = new ot(t0, t0 * 1.8, R ? 6 : 4, 1, !0);
        (m0.translate(0, Q + t0 * 0.9, 0),
          W.push({
            g: X,
            m: l0,
            flat: !0,
            f: (I0, C0, T0, W0, F, o0, u0, y0) =>
              y0.set(u0 % 4 === 0 ? 14086394 : u0 % 3 === 0 ? 9423846 : 11131887),
          }),
          W.push({
            g: m0,
            m: l0,
            flat: !0,
            f: (I0, C0, T0, W0, F, o0, u0, y0) => y0.set(u0 % 2 ? 15924223 : 13036022),
          }));
      }
      return m(W);
    },
    J = h0(1),
    Z = h0(0);
  function s0(R, W, Y) {
    $(R, W, 0.9 * Y, $0) &&
      (v(J, { pos: [R, 0, W], rot: [0, k0() * B0, 0], scale: Y, lo: Z, outline: _0 }),
      K(R, W, 0.8 * Y),
      g(R, W, 0.9 * Y, 1.9 * Y));
  }
  function b0(R, W, Y, i0 = !1) {
    const E = d0(R, W, Y),
      H = 11055290;
    (v(d(2.3, 0.36, 1.9), { parent: E.par, pos: [0, 0.18, 0], color: 8424086, outline: q0 }),
      v(d(2.1, 0.08, 1.7), { parent: E.par, pos: [0, 0.4, 0], color: P0, outline: !1, cast: !1 }),
      v(d(1.8, 0.2, 0.5), { parent: E.par, pos: [0, 0.1, 1.15], color: H, outline: !1 }),
      v(d(1.9, 1.55, 0.3), { parent: E.par, pos: [0, 1.18, -0.6], color: o.cream, outline: q0 }),
      v(d(1.3, 0.9, 0.06), { parent: E.par, pos: [0, 1.2, -0.43], color: 6957604, outline: !1 }),
      v(new Ro(0.32, 12), { parent: E.par, pos: [0, 1.32, -0.39], color: o.gold, outline: !1, cast: !1 }));
    for (const T0 of [-1, 1])
      (v(e0(0.11, 0.13, 8), {
        parent: E.par,
        pos: [T0 * 0.82, 1.17, 0.55],
        scale: [1, 1.55, 1],
        color: o.red,
      }),
        v(d(0.12, 1.55, 1.1), { parent: E.par, pos: [T0 * 0.9, 1.17, -0.1], color: o.cream, outline: !1 }));
    (v(d(2, 0.2, 1.5), { parent: E.par, pos: [0, 2.02, 0], color: o.red }),
      v(d(2.15, 0.16, 1.65), { parent: E.par, pos: [0, 2.18, 0], color: o.tealDark, outline: !1 }),
      v(d(1.1, 0.5, 0.45), { parent: E.par, pos: [0, 0.65, -0.2], color: H }),
      v(new H0(0.22, 6, 4), {
        parent: E.par,
        pos: [0, 1.08, -0.25],
        scale: [1.1, 0.9, 0.9],
        color: 10134188,
        outline: !1,
        min: 'mid',
      }),
      v(new H0(0.13, 6, 4), {
        parent: E.par,
        pos: [0, 1.38, -0.22],
        color: 10134188,
        outline: !1,
        min: 'mid',
      }),
      v(new ot(0.04, 0.22, 4), {
        parent: E.par,
        pos: [0, 1.38, -0.04],
        rot: [Math.PI / 2, 0, 0],
        color: 9081500,
        outline: !1,
        min: 'mid',
      }));
    for (const T0 of [-1, 1])
      v(new H0(0.07, 6, 4), {
        parent: E.par,
        pos: [T0 * 0.35, 0.95, -0.1],
        color: T0 > 0 ? 15253568 : 13647920,
        outline: !1,
        min: 'mid',
      });
    (Ft(2.9, 2.3, 0.95, 0.42, 0.2, { parent: E.par, pos: [0, 2.26, 0] }),
      v(new H0(0.14, 6, 4), { parent: E.par, pos: [0, 3.3, 0], color: o.gold, olLo: null }),
      v(new ot(0.07, 0.3, 6), { parent: E.par, pos: [0, 3.55, 0], color: o.gold, outline: !1 }),
      v(d(0.8, 0.32, 0.06), { parent: E.par, pos: [0, 1.85, 0.62], color: o.gold, outline: !1 }));
    const [Q, r0] = E.w(0, 1.75);
    (v(new H0(0.34, 10, 6, 0, B0, Math.PI / 2, Math.PI / 2), { pos: [Q, 0.62, r0], color: 5208682 }),
      v(new wt(0.33, 0.04, 4, 12), {
        pos: [Q, 0.62, r0],
        rot: [Math.PI / 2, 0, 0],
        color: o.gold,
        outline: !1,
      }));
    for (let T0 = 0; T0 < 3; T0++) {
      const W0 = (T0 / 3) * B0;
      v(e0(0.04, 0.05, 4), {
        matrix: x(
          [Q + Math.cos(W0) * 0.24, 0.45, r0 + Math.sin(W0) * 0.24],
          [Q + Math.cos(W0) * 0.32, 0, r0 + Math.sin(W0) * 0.32],
        ),
        color: 4088920,
        outline: !1,
      });
    }
    (v(new Ro(0.28, 8), {
      pos: [Q, 0.6, r0],
      rot: [-Math.PI / 2, 0, 0],
      color: 3813936,
      outline: !1,
      cast: !1,
    }),
      y(Q, 0.6, r0, 0.22, null, null, k0),
      K(Q, r0, 0.36),
      K(R, W, 1.05));
    const [l0, X] = E.w(0, -0.4);
    if ((K(l0, X, 0.95), g(R, W, 1.4, 3.2), !i0)) return;
    const m0 = new zn(16754784, 5, 7.5, 2),
      [I0, C0] = E.w(0, 1.3);
    (m0.position.set(I0, 1.6, C0), n.add(m0), b.push({ light: m0, base: 5, ph: 2.1, amt: 0.12 }));
  }
  function f0(R, W, Y, i0) {
    const E = d0(R, W, Y),
      H = 0.95,
      t0 = 2.45,
      Q = 2.2;
    (v(d(Q * 2 + 0.3, 0.22, Q * 2 + 0.3), {
      parent: E.par,
      pos: [0, H - 0.11, 0],
      color: o.wood,
      outline: q0,
    }),
      v(d(Q * 2 + 0.1, 0.05, Q * 2 + 0.1), {
        parent: E.par,
        pos: [0, H + 0.02, 0],
        color: 10187081,
        outline: !1,
        cast: !1,
      }));
    for (const F of [-1, 0, 1])
      for (const o0 of [-1, 0, 1])
        v(e0(0.13, 0.15, 6), {
          parent: E.par,
          pos: [F * 1.95, (H - 0.2) / 2, o0 * 1.95],
          scale: [1, H - 0.2, 1],
          color: o.woodDark,
          outline: F === 0 && o0 === 0 ? !1 : _0,
        });
    for (const F of [-1, 1])
      v(d(Q * 2, 0.16, 0.18), { parent: E.par, pos: [0, H - 0.3, F * 1.95], color: o.woodDark, outline: !1 });
    for (let F = 0; F < 3; F++)
      v(d(1.6, H - 0.3 * F, 0.4), {
        parent: E.par,
        pos: [0, (H - 0.3 * F) / 2, -Q - 0.35 - F * 0.4],
        color: F ? o.stoneDark : o.stone,
        outline: !1,
      });
    for (const F of [-1, 1])
      for (const o0 of [-1, 1])
        v(e0(0.15, 0.17, 8), {
          parent: E.par,
          pos: [F * 1.85, H + t0 / 2, o0 * 1.85],
          scale: [1, t0, 1],
          color: o.red,
        });
    for (const F of [-1, 1])
      (v(d(3.95, 0.26, 0.26), { parent: E.par, pos: [0, H + t0 - 0.1, F * 1.85], color: o.red, outline: !1 }),
        v(d(0.26, 0.26, 3.95), {
          parent: E.par,
          pos: [F * 1.85, H + t0 - 0.1, 0],
          color: o.red,
          outline: !1,
        }));
    (v(d(4.5, 0.3, 4.5), { parent: E.par, pos: [0, H + t0 + 0.17, 0], color: o.bracket }),
      v(d(4.6, 0.07, 4.6), { parent: E.par, pos: [0, H + t0 + 0.02, 0], color: o.gold, outline: !1 }));
    for (const [F, o0, u0] of [
      [0, 1.85, 0],
      [1.85, 0, Math.PI / 2],
      [-1.85, 0, Math.PI / 2],
    ])
      v(d(3.2, 0.35, 0.05), {
        parent: E.par,
        pos: [F, H + t0 - 0.42, o0],
        rot: [0, u0, 0],
        color: 13015634,
        outline: !1,
        min: 'mid',
      });
    for (const [F, o0, u0, y0] of [
      [-1.85, -1.85, 1.85, -1.85],
      [-1.85, -1.85, -1.85, 1.85],
      [1.85, -1.85, 1.85, 1.85],
      [-1.85, 1.85, -0.75, 1.85],
      [0.75, 1.85, 1.85, 1.85],
    ]) {
      if (o0 === -1.85 && y0 === -1.85) {
        for (const [rt, Pt] of [
          [-1.85, -0.85],
          [0.85, 1.85],
        ])
          v(d(Math.abs(Pt - rt), 0.1, 0.12), {
            parent: E.par,
            pos: [(rt + Pt) / 2, H + 0.6, -1.85],
            color: o.redDark,
            outline: !1,
          });
        continue;
      }
      const E0 = Math.hypot(u0 - F, y0 - o0);
      (v(d(E0, 0.1, 0.12), {
        parent: E.par,
        pos: [(F + u0) / 2, H + 0.6, (o0 + y0) / 2],
        rot: [0, Math.atan2(-(y0 - o0), u0 - F), 0],
        color: o.redDark,
        outline: !1,
      }),
        v(d(E0, 0.32, 0.04), {
          parent: E.par,
          pos: [(F + u0) / 2, H + 0.35, (o0 + y0) / 2],
          rot: [0, Math.atan2(-(y0 - o0), u0 - F), 0],
          color: 13015634,
          outline: !1,
          cast: !1,
          min: 'mid',
        }));
    }
    const r0 = H + t0 + 0.32,
      l0 = Ft(5.9, 5.9, 1.9, 0.62, 0.24, { parent: E.par, pos: [0, r0, 0] });
    for (const F of l0.corners)
      v(new ot(0.09, 0.42, 5), {
        parent: E.par,
        pos: [F[0] * 1.02, r0 + F[1] + 0.12, F[2] * 1.02],
        rot: [Math.sign(F[2]) * 0.6, 0, -Math.sign(F[0]) * 0.6],
        color: o.gold,
        outline: !1,
      });
    for (const F of l0.hips)
      for (let o0 = 0; o0 < F.length - 1; o0++)
        v(e0(0.08, 0.08, 5), {
          parent: E.par,
          matrix: x(
            [F[o0][0], r0 + F[o0][1] + 0.06, F[o0][2]],
            [F[o0 + 1][0], r0 + F[o0 + 1][1] + 0.06, F[o0 + 1][2]],
          ),
          color: o.tealDark,
          outline: !1,
        });
    (v(new H0(0.26, 8, 5), { parent: E.par, pos: [0, r0 + 1.95, 0], color: o.gold, outline: q0, olLo: null }),
      v(new ot(0.12, 0.6, 6), { parent: E.par, pos: [0, r0 + 2.35, 0], color: o.gold, outline: !1 }));
    for (const F of [-1, 1])
      (v(e0(0.015, 0.015, 3), {
        parent: E.par,
        pos: [F * 2.15, H + t0 + 0, 2.15],
        scale: [1, 0.5, 1],
        color: o.iron,
        outline: !1,
        cast: !1,
      }),
        c.add(new H0(0.26, 7, 5), to, {
          parent: E.par,
          pos: [F * 2.15, H + t0 - 0.45, 2.15],
          scale: [1, 1.15, 1],
          outline: !1,
          cast: !1,
        }),
        v(e0(0.16, 0.16, 8), {
          parent: E.par,
          pos: [F * 2.15, H + t0 - 0.13, 2.15],
          scale: [1, 0.08, 1],
          color: o.goldDark,
          outline: !1,
          cast: !1,
        }),
        v(e0(0.16, 0.16, 8), {
          parent: E.par,
          pos: [F * 2.15, H + t0 - 0.77, 2.15],
          scale: [1, 0.08, 1],
          color: o.goldDark,
          outline: !1,
          cast: !1,
        }));
    (v(d(0.9, 0.08, 0.6), {
      parent: E.par,
      pos: [0, H + 0.42, 0.2],
      color: 5910050,
      outline: !1,
      min: 'mid',
    }),
      v(d(0.12, 0.38, 0.12), {
        parent: E.par,
        pos: [0, H + 0.2, 0.2],
        color: 5910050,
        outline: !1,
        min: 'mid',
      }));
    for (const F of [-1, 1])
      v(e0(0.24, 0.26, 8), {
        parent: E.par,
        pos: [F * 0.8, H + 0.07, 0.2],
        scale: [1, 0.12, 1],
        color: 12071980,
        outline: !1,
        min: 'mid',
      });
    for (let F = 0; F < 2; F++)
      v(d(1.7, 0.14, 0.42), {
        parent: E.par,
        pos: [0, H - 0.3 - F * 0.3, Q + 0.3 + F * 0.42],
        color: o.wood,
        outline: !1,
      });
    const X = Q + 1.05,
      m0 = Math.max(X + 0.8, i0);
    for (let F = X, o0 = 0; F < m0; F += 0.42, o0++)
      v(d(1.8 - (o0 % 3) * 0.06, 0.08, 0.36), {
        parent: E.par,
        pos: [((o0 % 2) - 0.5) * 0.04, 0.13, F],
        rot: [0, ((o0 % 3) - 1) * 0.03, 0],
        color: o0 % 4 === 1 ? 10187081 : o.wood,
        outline: !1,
        cast: !1,
      });
    for (const F of [-1, 1]) {
      v(d(0.12, 0.1, m0 - X), {
        parent: E.par,
        pos: [F * 0.95, 0.06, (X + m0) / 2],
        color: o.woodDark,
        outline: !1,
        cast: !1,
      });
      for (let o0 = X + 0.2; o0 < m0; o0 += 1.6)
        v(e0(0.08, 0.1, 5), {
          parent: E.par,
          pos: [F * 1, 0.3, o0],
          scale: [1, 0.6, 1],
          color: o.woodDark,
          outline: !1,
        });
    }
    K(R, W, 2.75);
    const [I0, C0] = E.w(0, -Q - 0.75);
    r(I0, C0, 1);
    for (let F = X; F < m0; F += 1.2) {
      const [o0, u0] = E.w(0, F);
      r(o0, u0, 0.9);
    }
    g(R, W, 3.2, 5.5);
    const [T0, W0] = E.w(-4.6, -3.2);
    if ($(T0, W0, 0.2, $0)) {
      const F = z(T0, W0, 3.4),
        [o0, u0] = E.w(-2.6, -2.6);
      V([o0, r0 + 0.05, u0], F, 0.45);
    }
  }
  const M0 = Fe(t, !0),
    N0 = Fe(t, !1);
  function S0(R, W, Y, i0) {
    const E = a([R, se, W], [i0, Y, i0 * 0.5, 'YXZ']);
    (v(M0.boat, { parent: E, lo: N0.boat, outline: !1 }),
      c.add(M0.windows, T, { parent: E, lo: N0.windows, outline: !1, cast: !1 }));
    const H = new yt(0, 1.54, 2.56).applyMatrix4(E),
      t0 = [];
    for (let Q = 0; Q < 13; Q++) {
      const r0 = Q * 0.082,
        l0 = 0.065 + 0.29 * go(Q, 1, 3, 25);
      t0.push({
        g: d(l0, 0.006, 0.023),
        c: new jt(1.5, 0.6, 0.13).multiplyScalar(1 - 0.82 * r0),
        m: a([0.58 * r0 + (go(Q, 5, 7, 1) - 0.5) * 0.38, 0, 0.58 * r0], [0, vt, 0]),
      });
    }
    (v(m(t0), { pos: [H.x, se + 0.018, H.z], cast: !1, outline: !1, min: 'mid' }),
      K(R, W, 1),
      g(R, W, 1.4, 1));
  }
  {
    const W = (H) => H * wo;
    {
      const H = W(G0.pavilion.a),
        t0 = G0.pavilion.d,
        [Q, r0] = R0(H, t0),
        l0 = t0 > (q.r + q.R) / 2,
        X = l0 ? -1 : 1;
      f0(Q, r0, x0(X * Math.cos(H), X * Math.sin(H)), Math.abs((l0 ? q.R : q.r) - t0) + 3.2);
    }
    {
      const { a: H, d: t0, r: Q } = G0.islet,
        r0 = W(H),
        [l0, X] = R0(r0, t0);
      (v(new O0(Q, Q + 0.7, 1.1, 12), { pos: [l0, -0.5, X], color: 7305864, outline: q0 }),
        v(new O0(Q - 0.05, Q, 0.1, 12), { pos: [l0, 0.07, X], color: P0, outline: !1, cast: !1 }));
      const m0 = u(17, !0, 'mid');
      for (let C0 = 0; C0 < 9; C0++) {
        const T0 = (C0 / 9) * B0 + k0() * 0.4,
          W0 = Q + 0.2 + k0() * 0.5,
          F = 0.45 + k0() * 0.45;
        v(m0, {
          pos: [l0 + Math.cos(T0) * W0, -0.25, X + Math.sin(T0) * W0],
          rot: [k0() * 0.16, k0() * 6, k0() * 0.14],
          scale: [F * 1.3, F * 0.8, F],
          outline: _0,
          min: C0 % 2 ? 'mid' : void 0,
        });
      }
      b0(l0, X, x0(Math.cos(r0 + Math.PI), Math.sin(r0 + Math.PI)));
      const I0 = R0(r0 + 0.07, t0 + 1.6);
      (N(I0[0], I0[1], 0.62, -r0, !1), r(l0, X, Q + 1.2));
    }
    for (const H of G0.sampans) {
      const t0 = W(H.a),
        [Q, r0] = R0(t0, H.d);
      S0(Q, r0, -t0 + H.turn, H.roll);
    }
    const Y = (H, t0) =>
        m([
          { g: new ot(0.03, 1.4, 3, 1, !H), m: a([0, 0.7, 0]), c: t0 },
          { g: new ot(0.03, 1.1, 3, 1, !H), m: a([0.12, 0.55, 0.05], [0, 0, -0.2]), c: t0 },
          ...(H ? [{ g: new ot(0.03, 1.2, 3), m: a([-0.1, 0.6, -0.04], [0.15, 0, 0.18]), c: t0 }] : []),
          { g: new O0(0.05, 0.05, 0.24, H ? 5 : 4), m: a([0, 1.1, 0]), c: 15922422 },
        ]),
      i0 = [14209720, 12760202].map((H) => [Y(1, H), Y(0, H)]),
      E = q.bridges.map((H, t0) => jn(t0));
    for (const [H, t0, Q] of G0.reeds) {
      const r0 = W(H);
      for (let l0 = 0; l0 < Q; l0++) {
        const X = r0 + (k0() - 0.5) * 0.09,
          m0 = t0 === 'in' ? q.r + 0.1 + k0() * 0.9 : q.R - 1 + k0() * 0.9,
          [I0, C0] = R0(X, m0),
          T0 = [(k0() - 0.5) * 0.35, k0() * 6, (k0() - 0.5) * 0.35],
          W0 = 0.7 + k0() * 0.6,
          [F] = i0[k0() < 0.5 ? 0 : 1];
        S(I0, C0) < 4.2 ||
          E.some(
            ([o0, u0]) => Math.hypot(I0 - o0[0], C0 - o0[1]) < 7 || Math.hypot(I0 - u0[0], C0 - u0[1]) < 7,
          ) ||
          v(F, { pos: [I0, -0.42 - 0.15, C0], rot: T0, scale: W0, outline: !1, cast: !1, min: 'mid' });
      }
    }
  }
  const z0 = (R, W, Y, i0) => {
      const E = i0 ? 8 : 6,
        H = i0 ? 5 : 3,
        t0 = new O0(R * 0.84, R, W, E, H),
        Q = t0.attributes.position;
      for (let l0 = 0; l0 < Q.count; l0++) {
        const X = Q.getX(l0),
          m0 = Q.getY(l0),
          I0 = Q.getZ(l0),
          C0 = m0 > W / 2 - 1e-4,
          T0 = go(X * 3, m0 * 3, I0 * 3, Y),
          W0 = go(X * 3, m0 * 3, I0 * 3, Y + 7),
          F = 0.88 + T0 * 0.24;
        Q.setXYZ(
          l0,
          X * F,
          C0 ? m0 + (W0 - 0.5) * 0.4 : m0 + (Math.abs(m0) < W / 2 - 1e-4 ? (W0 - 0.5) * W * 0.06 : 0),
          I0 * F,
        );
      }
      t0.translate(0, W / 2 - 0.4, 0);
      const r0 = [w0(10134706), w0(8753310), w0(7305865), w0(11187392)];
      return m([
        {
          g: t0,
          flat: !0,
          f: (l0, X, m0, I0, C0, T0, W0, F) => {
            const o0 = go(l0, X, m0, Y + 3);
            C0 > 0.5
              ? F.copy(o0 < 0.5 ? P0 : F0)
              : F.copy(r0[(((Math.floor(X * 0.9 + o0 * 1.5) + (W0 % 2)) % 4) + 4) % 4]);
          },
        },
      ]);
    },
    v0 = (R, W = !0) => {
      const Y = R ? 8 : 5,
        i0 = 16054008,
        E = 1842210,
        H = [
          { g: new H0(0.34, Y, R ? 6 : 4), m: a([0, 1, 0], [0.12, 0, 0], [0.85, 0.8, 1.55]), c: i0 },
          { g: new ot(0.22, 0.6, Y), m: a([0, 1, -0.62], [-Math.PI / 2 - 0.35, 0, 0]), c: E },
          { g: new O0(0.045, 0.06, 1, Y - 2), m: x([0, 1.12, 0.4], [0, 1.55, 0.52]), c: E },
          { g: new O0(0.04, 0.045, 1, Y - 2), m: x([0, 1.55, 0.52], [0, 1.9, 0.46]), c: E },
          { g: new H0(0.09, Y, 4), m: a([0, 1.95, 0.5]), c: i0 },
          { g: new H0(0.055, 6, 3), m: a([0, 2.02, 0.5]), c: 13777450 },
          { g: new ot(0.035, 0.26, 4), m: a([0, 1.93, 0.66], [Math.PI / 2 + 0.25, 0, 0]), c: 9079408 },
          { g: new O0(0.022, 0.022, 1, 4), m: x([0.08, 0.86, 0.05], [0.08, 0, 0.08]), c: 2763306 },
          W
            ? { g: new O0(0.022, 0.022, 1, 4), m: x([-0.08, 0.86, 0.05], [-0.08, 0.6, 0.32]), c: 2763306 }
            : { g: new O0(0.022, 0.022, 1, 4), m: x([-0.08, 0.86, 0.05], [-0.1, 0, 0]), c: 2763306 },
        ];
      return m(H);
    },
    U0 = v0(1, !0),
    nt = v0(0, !0),
    dt = v0(1, !1),
    mt = v0(0, !1),
    Y0 = (R, W, Y, i0, E = 1, H = !0) =>
      v(H ? U0 : dt, { pos: [R, W, Y], rot: [0, i0, 0], scale: E, lo: H ? nt : mt, outline: _0 }),
    p0 = m([
      { g: new wt(0.42, 0.14, 4, 10), m: a([0, 0.1, 0], [Math.PI / 2, 0, 0]), c: 7230528 },
      { g: new Ro(0.38, 8), m: a([0, 0.06, 0], [-Math.PI / 2, 0, 0]), c: 5126698 },
      { g: new H0(0.1, 6, 4), m: a([0.08, 0.12, 0.05], void 0, [1, 0.8, 1.2]), c: 15921126 },
      { g: new H0(0.1, 6, 4), m: a([-0.1, 0.12, -0.04], void 0, [1, 0.8, 1.2]), c: 15525592 },
    ]);
  function L0(R) {
    const W = [];
    for (const [Q, r0, l0, X, m0] of R.pillars) {
      (v(z0(l0, X, m0, 1), { pos: [Q, 0, r0], rot: [0, m0, 0], lo: z0(l0, X, m0, 0), outline: q0 }),
        K(Q, r0, l0 * 0.92),
        g(Q, r0, l0 * 1.1, X),
        et.push((C0, T0) => Math.hypot(C0 - Q, T0 - r0) < l0 + 2.6));
      const I0 = X - 0.4;
      W.push([Q, I0, r0, l0]);
      for (const [C0, T0, W0] of [
        [0.35, 0.55, 1.4],
        [-0.5, 0.33, 1.1],
      ]) {
        const F = Math.atan2(j0[1], j0[0]) + C0,
          o0 = l0 * (0.95 - 0.2 * T0),
          u0 = Q + Math.cos(F) * o0,
          y0 = r0 + Math.sin(F) * o0,
          E0 = X * T0;
        (v(d(W0, 0.28, 0.8), { pos: [u0, E0, y0], rot: [0, -F, 0], color: 10134446, outline: _0 }),
          v(d(W0 + 0.05, 0.12, 0.82), {
            pos: [u0, E0 + 0.19, y0],
            rot: [0, -F, 0],
            color: P0,
            outline: !1,
            cast: !1,
          }));
      }
      v(p0, { pos: [Q + 0.2, I0 + 0.05, r0 - 0.1], outline: _0, min: 'mid' });
    }
    const [Y, i0, E] = W;
    if (
      (Y && Y0(Y[0] - 0.5, Y[1] + 0.05, Y[2] + 0.4, 0.8, 1.15, !0),
      i0 && Y0(i0[0] - 0.4, i0[1] + 0.05, i0[2] + 0.2, -0.5, 1.1, !1),
      E && Y0(E[0] + 0.2, E[1] + 0.05, E[2] + 0.3, 2.2, 1.05, !0),
      i0)
    ) {
      const Q = Math.PI * 0.75,
        [r0, , l0, X] = i0,
        m0 = r0 + Math.cos(Q) * X * 0.8,
        I0 = l0 + Math.sin(Q) * X * 0.8,
        C0 = Math.min(4.6, i0[1] * 0.5),
        T0 = m0 + Math.cos(Q) * 1.6,
        W0 = I0 + Math.sin(Q) * 1.6;
      (v(e0(0.07, 0.12, 5), { matrix: x([m0, C0 - 0.3, I0], [T0, C0 + 0.25, W0]), color: 5126698 }),
        v(e0(0.04, 0.06, 4), {
          matrix: x(
            [m0 + Math.cos(Q) * 0.9, C0, I0 + Math.sin(Q) * 0.9],
            [m0 + Math.cos(Q) * 1.3, C0 + 0.7, I0 + Math.sin(Q) * 1.3 - 0.3],
          ),
          color: 5126698,
          outline: !1,
        }),
        Y0(T0 - Math.cos(Q) * 0.3, C0 + 0.15, W0 - Math.sin(Q) * 0.3, 1.9, 0.95, !0));
    }
    R.wader && !j(R.wader[0], R.wader[1], 0.4) && Y0(R.wader[0], 0, R.wader[1], -1.2, 1.2, !1);
    for (const [Q, r0, l0, X] of [Y, i0].filter(Boolean)) {
      const m0 = Math.atan2(j0[1], j0[0]) - 0.12,
        I0 = Q + Math.cos(m0) * (X * 0.84 + 0.08),
        C0 = l0 + Math.sin(m0) * (X * 0.84 + 0.08),
        T0 = x0(Math.cos(m0), Math.sin(m0)),
        W0 = Math.min(5.2, r0 * 0.55),
        F = r0 - 0.6;
      (v(e0(0.06, 0.06, 5), {
        matrix: x(
          [I0 - Math.cos(T0) * 0.6, F, C0 + Math.sin(T0) * 0.6],
          [I0 + Math.cos(T0) * 0.6, F, C0 - Math.sin(T0) * 0.6],
        ),
        color: o.tealDark,
        outline: !1,
      }),
        v(d(1, W0, 0.04), {
          pos: [I0, F - W0 / 2, C0],
          rot: [0.05, T0, 0, 'YXZ'],
          color: 16185074,
          outline: _0,
          cast: !1,
        }),
        v(new Ro(0.32, 14), {
          pos: [I0 + Math.sin(T0) * 0.04, F - W0 * 0.32, C0 + Math.cos(T0) * 0.04],
          rot: [0.05, T0, 0, 'YXZ'],
          color: 13119530,
          outline: !1,
          cast: !1,
        }),
        v(d(1, 0.32, 0.05), {
          pos: [I0, F - W0 + 0.2, C0],
          rot: [0.05, T0, 0, 'YXZ'],
          color: 1842210,
          outline: !1,
          cast: !1,
        }));
    }
    Y &&
      i0 &&
      V(
        [Y[0] + 0.6, Y[1] - 0.2, Y[2] + 1.2],
        [i0[0] - 0.8, i0[1] - 0.2, i0[2] - 0.6],
        1.2,
        [16185074, 16185074, 13119530],
        0.6,
      );
    const H = u(17, !0),
      t0 = u(17, !0, 'low');
    for (const [Q, r0, l0] of R.rocks) {
      const X = [k0() * 0.17, k0() * 6, k0() * 0.14];
      $(Q, r0, l0 * 0.9) &&
        (v(H, {
          pos: [Q, l0 * 0.3, r0],
          rot: X,
          scale: [l0 * 1.2, l0 * 0.8, l0],
          outline: _0,
          olLo: null,
          receive: !0,
          lo: t0,
        }),
        K(Q, r0, l0 * 0.9));
    }
  }
  const D0 = (R, W) => {
      const Y = R ? 5 : 4,
        i0 = R ? 2 : 1,
        E = 5.6,
        H = new O0(0.12, 0.2, E, Y, i0, !0);
      H.translate(0, E / 2, 0);
      const t0 = w0(15526368),
        Q = w0(14210248),
        r0 = w0(2762532),
        l0 = m([
          {
            g: H,
            flat: !0,
            f: (I0, C0, T0, W0, F, o0, u0, y0) => {
              const E0 = go(I0 * 5, C0 * 5, T0 * 5, W);
              y0.copy(E0 < 0.2 ? r0 : E0 < 0.5 ? Q : t0);
            },
          },
        ]),
        X = [],
        m0 = [
          [2.6, 0.9, 0],
          [3.3, -0.8, 1.6],
          [3.9, 0.7, 3.4],
          [4.5, -0.6, 4.9],
        ];
      for (const [I0, C0, T0] of m0) {
        const W0 = Math.cos(T0 + W) * Math.abs(C0),
          F = Math.sin(T0 + W) * Math.abs(C0);
        ((R || I0 > 4) &&
          X.push({ g: new O0(0.03, 0.06, 1, 3, 1, !0), m: x([0, I0, 0], [W0, I0 + 0.9, F]), c: 12104356 }),
          (I0 > 4 || (R && I0 > 3.5)) &&
            X.push({
              g: new Qt(0.42 + (I0 % 1) * 0.2, 0),
              m: a([W0 * 1.05, I0 + 1.05, F * 1.05], [0.3, T0, 0.2]),
              flat: !0,
              f: (o0, u0, y0, E0, rt, Pt, Mt, fo) =>
                fo.set(rt > 0.75 ? 15660024 : Mt % 3 ? 14727244 : 13146676),
            }));
      }
      return (
        X.push({
          g: new Qt(0.55, 0),
          m: a([0, E + 0.1, 0]),
          flat: !0,
          f: (I0, C0, T0, W0, F, o0, u0, y0) => y0.set(F > 0.7 ? 15660024 : u0 % 3 ? 14727244 : 13146676),
        }),
        { stem: l0, crown: m(X) }
      );
    },
    ut = (R, W, Y, i0, E, H) => {
      v(d(E, H, 0.05), { pos: [R, W, Y], rot: [0, i0, 0], color: 14198336, outline: _0 });
      for (let t0 = 0; t0 < 9; t0++) {
        const Q = ((t0 % 3) - 1) * E * 0.3 + (k0() - 0.5) * 0.08,
          r0 = (Math.floor(t0 / 3) - 1) * H * 0.3 + (k0() - 0.5) * 0.08;
        v(new Ro(0.06 + k0() * 0.03, 6), {
          pos: [
            R + Math.cos(i0) * Q + Math.sin(i0) * 0.03,
            W + r0,
            Y - Math.sin(i0) * Q + Math.cos(i0) * 0.03,
          ],
          rot: [0, i0, 0],
          color: 2760728,
          outline: !1,
          cast: !1,
          min: 'mid',
        });
      }
    },
    tt = (R, W, Y, i0, E) => {
      if (
        (v(new H0(0.17, 8, 6), { pos: [R, W, Y], scale: [0.9, 0.85, 1.2], color: o.ivory, outline: _0 }),
        v(new ot(0.09, 0.3, 5), {
          pos: [R + Math.sin(i0) * 0.2, W - 0.06, Y + Math.cos(i0) * 0.2],
          rot: [Math.PI / 2, i0, 0, 'YXZ'],
          color: o.ivory,
          outline: !1,
        }),
        E)
      )
        for (const H of [-1, 1]) {
          const t0 = R + Math.cos(i0) * H * 0.12,
            Q = Y - Math.sin(i0) * H * 0.12,
            r0 = t0 + Math.cos(i0) * H * 0.45,
            l0 = Q - Math.sin(i0) * H * 0.45;
          (v(e0(0.025, 0.04, 4), {
            matrix: x([t0, W + 0.1, Q], [r0, W + 0.6, l0]),
            color: 13154456,
            outline: !1,
          }),
            v(e0(0.02, 0.03, 4), {
              matrix: x(
                [(t0 + r0) / 2, W + 0.35, (Q + l0) / 2],
                [(t0 + r0) / 2 + Math.cos(i0) * H * 0.05, W + 0.7, (Q + l0) / 2 - Math.sin(i0) * H * 0.05],
              ),
              color: 13154456,
              outline: !1,
              min: 'mid',
            }));
        }
    };
  function St(R, W) {
    if (j(R, W, 1.3) || !$(R, W, 1)) return;
    const Y = Math.PI / 4,
      i0 = Math.cos(Y),
      E = -Math.sin(Y);
    for (const H of [-1, 1])
      v(e0(0.08, 0.1, 5), {
        pos: [R + i0 * H * 1.15, 1.25, W + E * H * 1.15],
        scale: [1, 2.5, 1],
        color: 5126698,
      });
    v(e0(0.06, 0.06, 5), {
      matrix: x([R - i0 * 1.4, 2.35, W - E * 1.4], [R + i0 * 1.4, 2.35, W + E * 1.4]),
      color: 5126698,
    });
    for (const [H, t0] of [
      [-0.75, 'skull'],
      [-0.2, 'pelt'],
      [0.5, 'antler'],
      [0.95, 'bones'],
    ]) {
      const Q = R + i0 * H,
        r0 = W + E * H,
        l0 = t0 === 'pelt' ? 0.15 : 0.4;
      if (
        (v(e0(0.012, 0.012, 3), {
          pos: [Q, 2.35 - l0 / 2, r0],
          scale: [1, l0, 1],
          color: 3811872,
          outline: !1,
          cast: !1,
        }),
        t0 === 'pelt')
      )
        ut(Q, 2.2 - 0.55, r0, Y, 0.75, 1);
      else if (t0 === 'skull') tt(Q, 2.35 - l0 - 0.15, r0, Y, !1);
      else if (t0 === 'antler') tt(Q, 2.35 - l0 - 0.15, r0, Y, !0);
      else
        for (let X = 0; X < 3; X++)
          v(e0(0.035, 0.035, 4), {
            pos: [Q + i0 * (X - 1) * 0.1, 2.35 - l0 - 0.3 - X * 0.05, r0 + E * (X - 1) * 0.1],
            scale: [1, 0.5, 1],
            rot: [0, 0, (X - 1) * 0.15],
            color: o.ivory,
            outline: !1,
            min: 'mid',
          });
    }
    (K(R + i0 * 1.15, W + E * 1.15, 0.2),
      K(R - i0 * 1.15, W - E * 1.15, 0.2),
      r(R, W, 1.3),
      g(R, W, 1.3, 2.4));
  }
  function At(R, W) {
    if (j(R, W, 0.9) || !$(R, W, 0.9)) return;
    const Y = Math.PI / 4,
      i0 = Math.cos(Y),
      E = -Math.sin(Y);
    for (const t0 of [-1, 1])
      v(e0(0.05, 0.06, 5), {
        matrix: x(
          [R + i0 * t0 * 0.8, 0, W + E * t0 * 0.8 - 0.25],
          [R + i0 * t0 * 0.75, 2, W + E * t0 * 0.75 + 0.1],
        ),
        color: 5980464,
      });
    (v(e0(0.04, 0.04, 4), {
      matrix: x([R - i0, 1.85, W - E + 0.08], [R + i0, 1.85, W + E + 0.08]),
      color: 5980464,
      outline: !1,
    }),
      v(e0(0.04, 0.04, 4), {
        matrix: x([R - i0, 0.35, W - E - 0.2], [R + i0, 0.35, W + E - 0.2]),
        color: 5980464,
        outline: !1,
      }));
    const H = a([R, 1.1, W - 0.05], [-0.2, Y, 0, 'YXZ']);
    v(d(1.4, 1.35, 0.05), { matrix: H, color: 14198336, outline: _0 });
    for (let t0 = 0; t0 < 14; t0++)
      v(new Ro(0.07 + k0() * 0.04, 6), {
        parent: H,
        pos: [(k0() - 0.5) * 1.2, (k0() - 0.5) * 1.15, 0.03],
        color: 2760728,
        outline: !1,
        cast: !1,
        min: 'mid',
      });
    (K(R, W, 0.6), g(R, W, 0.9, 2));
  }
  function Gt(R) {
    const { x: W, z: Y, F: i0 } = R,
      E = Math.cos(R.mouth),
      H = Math.sin(R.mouth),
      t0 = (Q0) => m([{ g: u(19, !0, Q0), t: 14673130 }]),
      Q = t0('high'),
      r0 = t0('low'),
      l0 = (Q0, J0) => [W + E * Q0 - H * J0, Y + H * Q0 + E * J0];
    for (const [Q0, J0, it, at, K0, ct] of [
      [0, 0, 3.6, 3.1, 3.4, 0.3],
      [-1.8, -2.9, 2.9, 2.7, 2.7, 1.2],
      [-1.6, 2.9, 2.7, 2.4, 2.5, 2],
      [-3.4, 0.2, 3, 3.6, 2.7, 0.8],
      [1.4, -2.7, 1.7, 1.5, 1.6, 2.6],
      [1.6, 2.8, 1.5, 1.3, 1.4, 0.4],
      [-0.6, -5, 2.2, 1.9, 2.1, 1.7],
    ]) {
      const [xt, oo] = l0(Q0, J0);
      (v(Q, {
        pos: [xt, at * 0.42, oo],
        rot: [0, ct, 0],
        scale: [it, at, K0],
        outline: _0,
        receive: !0,
        lo: r0,
      }),
        K(xt, oo, Math.min(it, K0) * 0.9));
    }
    const X = W + E * 2.55,
      m0 = Y + H * 2.55,
      I0 = x0(E, H);
    (c.add(new H0(1.5, 12, 6, 0, B0, 0, Math.PI / 2), e.dark, {
      pos: [X, 0, m0],
      rot: [0, I0, 0],
      scale: [1.05, 1.45, 0.55],
      outline: !1,
      cast: !1,
    }),
      v(u(31, !0), {
        pos: [X - E * 0.2, 2.25, m0 - H * 0.2],
        rot: [0.09, I0, 0.05, 'YXZ'],
        scale: [2.12, 0.69, 1.19],
        outline: _0,
        lo: u(31, !0, 'low'),
      }));
    for (let Q0 = 0; Q0 < 6; Q0++) {
      const J0 = (Q0 / 5 - 0.5) * 2,
        it = X + E * 0.35 + Math.cos(I0) * J0,
        at = m0 + H * 0.35 - Math.sin(I0) * J0,
        K0 = 0.4 + (Q0 % 3) * 0.25;
      v(new ot(0.07, K0, 5), {
        pos: [it, 1.95 - K0 / 2, at],
        rot: [Math.PI, 0, 0],
        color: 13626102,
        outline: !1,
        cast: !1,
        min: 'mid',
      });
    }
    (r(X + E * 1.6, m0 + H * 1.6, 1.6),
      g(W, Y, 4.2, 3.2),
      et.push((Q0, J0) => Math.hypot(Q0 - W, J0 - Y) < 6.4));
    const { rings: C0, from: T0, to: W0, step: F } = R.grove,
      o0 = R.K,
      u0 = Math.atan2(Y - o0.z, W - o0.x) / wo,
      y0 = (Q0, J0) => {
        const it = Math.max(0, Math.min(9, (Q0 - X) * j0[0] + (J0 - m0) * j0[1]));
        return Math.hypot(Q0 - X - j0[0] * it, J0 - m0 - j0[1] * it);
      },
      E0 = !t.birches && D0(1, 2),
      rt = !t.birches && D0(0, 2),
      Pt = [];
    let Mt = 0;
    for (const [Q0, J0] of C0)
      for (let it = T0 + J0; it <= W0; it += F, Mt++) {
        const at = it * wo,
          K0 = Q0 + (k0() - 0.5) * 1.2,
          ct = o0.x + Math.cos(at) * K0,
          xt = o0.z + Math.sin(at) * K0,
          oo = k0() * B0,
          Et = 0.9 + k0() * 0.3;
        if (
          Math.abs(((((it - u0) % 360) + 540) % 360) - 180) < 16 ||
          y0(ct, xt) < 2.4 ||
          j(ct, xt, 1.4) ||
          !$(ct, xt, 0.5, null, 0.4) ||
          (t.CAMPS || []).some((Z0) => Math.hypot(ct - Z0.x, xt - Z0.z) < Z0.r + 4)
        )
          continue;
        const A0 = { pos: [ct, 0, xt], rot: [0, oo, 0], scale: Et };
        (t.birches
          ? t.birches.push({ p: A0.pos, r: A0.rot, s: Et })
          : (v(E0.stem, { ...A0, outline: _0, lo: Mt % 2 ? rt.stem : null }),
            v(E0.crown, { ...A0, outline: !1, lo: Mt % 2 ? rt.crown : null })),
          K(ct, xt, 0.35),
          r(ct, xt, 1.3),
          g(ct, xt, 0.9, 5.5 * Et),
          Math.hypot(ct - o0.x, xt - o0.z) < 15 && Pt.length < 5 && Pt.push([ct, xt, Et, Mt]));
      }
    const fo = new Ct(0.035, 0.62, 0.02);
    for (const [Q0, J0, it, at] of Pt) {
      const K0 = Math.PI / 4 + ((at % 3) - 1) * 0.3,
        ct = 0.19 * it,
        xt = 1.3 + (at % 2) * 0.4,
        oo = x0(Math.cos(K0), Math.sin(K0));
      for (let Et = -1; Et <= 1; Et++) {
        const A0 = Q0 + Math.cos(K0) * ct - Math.sin(K0) * Et * 0.07,
          Z0 = J0 + Math.sin(K0) * ct + Math.cos(K0) * Et * 0.07;
        v(fo, {
          pos: [A0, xt + Et * 0.05, Z0],
          rot: [0, oo, 0.45],
          color: Et ? 3811876 : 6961708,
          outline: !1,
          cast: !1,
          min: 'mid',
        });
      }
    }
    for (const [Q0, J0] of R.racks) St(Q0, J0);
    R.pelt && At(...R.pelt);
  }
  const Rt = (R) => {
    const W = R ? 6 : 4,
      Y = R ? 4 : 2,
      i0 = Bt(10397360, 8621207, 8359038, 0.62, 5),
      E = [],
      H = (t0, Q) => E.push({ g: t0, m: Q, flat: !0, f: i0 });
    (H(new Ct(1.1, 0.55, 1.4), a([0, 0.27, 0])),
      H(new Ct(1.2, 0.1, 1.5), a([0, 0.6, 0])),
      H(new H0(0.5, W, Y), a([0, 1, -0.25], void 0, [1, 0.85, 1.1])),
      H(new H0(0.46, W, Y), a([0, 1.45, 0.12], void 0, [0.9, 1.15, 0.85])));
    for (const t0 of [-1, 1])
      (H(new O0(0.12, 0.14, 1, W - 2), x([t0 * 0.25, 1.3, 0.28], [t0 * 0.25, 0.68, 0.42])),
        H(new H0(0.16, W - 2, Y - 2), a([t0 * 0.25, 0.72, 0.5], void 0, [1, 0.7, 1.2])),
        H(new H0(0.22, W - 2, Y - 2), a([t0 * 0.4, 0.82, -0.3], void 0, [0.8, 0.9, 1.3])));
    (H(new H0(0.17, W - 2, Y - 2), a([0.28, 0.83, 0.75])),
      H(new H0(0.42, W, Y), a([0, 2.1, 0.22], void 0, [1, 0.95, 0.95])),
      H(new wt(0.4, 0.17, R ? 4 : 3, R ? 10 : 7), a([0, 2.05, 0.08], [0, 0, 0], [1, 1.05, 1])));
    for (let t0 = 0; t0 < (R ? 5 : 3); t0++) {
      const Q = (t0 / (R ? 4 : 2)) * Math.PI;
      H(new H0(0.12, 5, 3), a([Math.cos(Q) * 0.45, 2.05 + Math.sin(Q) * 0.45, 0.02]));
    }
    H(new Ct(0.42, 0.26, 0.3), a([0, 1.98, 0.58]));
    for (const t0 of [-1, 1]) E.push({ g: new H0(0.06, 5, 3), m: a([t0 * 0.16, 2.18, 0.58]), c: 4081232 });
    return (
      E.push({ g: new Ct(0.3, 0.06, 0.08), m: a([0, 1.86, 0.71]), c: 5911088 }),
      H(new wt(0.22, 0.08, 4, R ? 8 : 5, Math.PI * 1.4), a([0, 1.35, -0.72], [0, Math.PI / 2, 0.6])),
      m(E)
    );
  };
  function Ot(R, W, Y) {
    const i0 = d0(R, W, Y),
      E = (A0, Z0 = {}) => ({ parent: i0.par, pos: A0, ...Z0 }),
      { W: H, D: t0, top: Q, hw: r0, steps: l0, run: X } = on,
      m0 = -H / 2,
      I0 = H / 2,
      C0 = -t0 / 2,
      T0 = t0 / 2,
      W0 = 11713220,
      F = 9213602,
      o0 = 13423322;
    (v(d(H, Q, t0), E([0, Q / 2, 0], { color: W0, outline: q0 })),
      v(d(H + 0.3, 0.32, t0 + 0.3), E([0, 0.16, 0], { color: F, outline: !1, cast: !1 })),
      v(d(H + 0.12, 0.1, t0 + 0.12), E([0, Q + 0.04, 0], { color: o0, outline: !1, cast: !1 })));
    for (let A0 = 0; A0 < 5; A0++)
      v(
        new H0(1, 8, 3, 0, B0, 0, Math.PI / 2),
        E([m0 + 0.8 + A0 * 2.1 + k0() * 0.5, Q + 0.08, C0 + 0.5 + k0() * (t0 - 1)], {
          scale: [0.8 + k0() * 0.5, 0.12, 0.5 + k0() * 0.3],
          color: P0,
          outline: !1,
          cast: !1,
          min: 'mid',
        }),
      );
    for (let A0 = 0; A0 < 3; A0++) {
      const Z0 = Q - A0 * (Q / 3),
        bt = C0 - (A0 + 1) * 0.66;
      v(d(r0 * 2, Z0, 0.66), E([0, Z0 / 2, bt + 0.33], { color: A0 % 2 ? W0 : o0, outline: _0 }));
    }
    for (let A0 = 0; A0 < l0; A0++) {
      const Z0 = Q - (A0 + 1) * (Q / l0),
        bt = T0 + A0 * X;
      (Z0 > 0.01 &&
        v(d(r0 * 2, Z0, X), E([0, Z0 / 2, bt + X / 2], { color: A0 % 2 ? W0 : o0, outline: _0, cast: !1 })),
        v(
          d(0.12 + r0 * 2, 0.04, 0.2),
          E([0, Z0 + 0.02, bt + 0.1], { color: P0, outline: !1, cast: !1, min: 'mid' }),
        ));
      for (const Nt of [-1, 1]) {
        const eo = Z0 + 0.55;
        (v(
          d(0.5, eo, X + 0.02),
          E([Nt * (r0 + 0.25), eo / 2, bt + X / 2], { color: F, outline: A0 === 0 ? _0 : !1 }),
        ),
          v(
            d(0.54, 0.08, X + 0.04),
            E([Nt * (r0 + 0.25), eo + 0.04, bt + X / 2], { color: P0, outline: !1, cast: !1, min: 'mid' }),
          ));
      }
    }
    for (const A0 of [-1, 1])
      v(d(0.62, 0.8, 0.62), E([A0 * (r0 + 0.25), 0.4, T0 + l0 * X + 0.3], { color: F }));
    const u0 = (A0, Z0, bt, Nt) => {
      const eo = Math.hypot(bt - A0, Nt - Z0),
        no = Math.atan2(-(Nt - Z0), bt - A0);
      (v(
        d(eo, 0.42, 0.24),
        E([(A0 + bt) / 2, Q + 0.21, (Z0 + Nt) / 2], { rot: [0, no, 0], color: o0, outline: !1 }),
      ),
        v(
          d(eo + 0.02, 0.06, 0.28),
          E([(A0 + bt) / 2, Q + 0.45, (Z0 + Nt) / 2], {
            rot: [0, no, 0],
            color: P0,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
        ));
      for (const [yn, kn] of [
        [A0, Z0],
        [bt, Nt],
      ])
        v(d(0.3, 0.7, 0.3), E([yn, Q + 0.35, kn], { color: F, outline: _0 }));
    };
    (u0(m0 + 0.15, C0 + 0.15, -r0 - 0.1, C0 + 0.15),
      u0(r0 + 0.1, C0 + 0.15, I0 - 0.15, C0 + 0.15),
      u0(m0 + 0.15, T0 - 0.15, -r0 - 0.1, T0 - 0.15),
      u0(r0 + 0.1, T0 - 0.15, I0 - 0.15, T0 - 0.15),
      u0(m0 + 0.15, C0 + 0.15, m0 + 0.15, T0 - 0.15),
      u0(I0 - 0.15, C0 + 0.15, I0 - 0.15, T0 - 0.15));
    const y0 = -0.45,
      E0 = Q,
      rt = [-1.9, 1.9],
      Pt = [-3.85, 3.85],
      Mt = 4.9,
      fo = 3.55;
    for (const A0 of rt) {
      (v(d(0.78, 0.55, 0.78), E([A0, E0 + 0.27, y0], { color: F })),
        v(e0(0.25, 0.28, 10), E([A0, E0 + Mt / 2, y0], { scale: [1, Mt, 1], color: o.red, outline: q0 })));
      for (const Z0 of [-1, 1])
        v(
          new O0(0.36, 0.36, 0.24, 10),
          E([A0, E0 + 0.62, y0 + Z0 * 0.58], { rot: [0, 0, Math.PI / 2], color: o0, outline: _0 }),
        );
    }
    for (const A0 of Pt)
      (v(d(0.66, 0.5, 0.66), E([A0, E0 + 0.25, y0], { color: F })),
        v(e0(0.21, 0.24, 8), E([A0, E0 + fo / 2, y0], { scale: [1, fo, 1], color: o.red, outline: q0 })));
    const Q0 = E0 + Mt - 1.2;
    (v(d(4.4, 0.32, 0.4), E([0, Q0 - 0.65, y0], { color: o.red })),
      v(d(4.6, 0.36, 0.44), E([0, Q0 + 0.95, y0], { color: o.red })),
      v(d(4.5, 0.06, 0.46), E([0, Q0 - 0.47, y0], { color: o.gold, outline: !1 })),
      v(d(5, 0.32, 0.8), E([0, Q0 + 1.27, y0], { color: o.bracket })),
      v(d(5.1, 0.06, 0.84), E([0, Q0 + 1.12, y0], { color: o.gold, outline: !1 })),
      v(d(2.2, 1.05, 0.14), E([0, Q0 + 0.17, y0], { color: o.gold, outline: q0 })));
    const J0 = M(256, 112, '#1d5a4a', null, '#f2d27a', '長白山', `bold 74px ${Ke}`, { dy: 4 }),
      it = s(16777215, { map: J0 });
    for (const A0 of [-1, 1])
      c.add(
        new xo(1.95, 0.85),
        it,
        E([0, Q0 + 0.17, y0 + A0 * 0.075], { rot: [0, A0 > 0 ? 0 : Math.PI, 0], outline: !1, cast: !1 }),
      );
    const at = Q0 + 1.43,
      K0 = Ft(5.6, 1.9, 0.95, 0.55, 0.22, E([0, at, y0]));
    v(d(K0.hr * 2 + 0.4, 0.3, 0.3), E([0, at + K0.H + 0.08, y0], { color: o.tealDark, outline: _0 }));
    for (const A0 of [-1, 1])
      v(
        new wt(0.26, 0.09, 5, 8, Math.PI * 1.25),
        E([A0 * (K0.hr + 0.2), at + K0.H + 0.4, y0], {
          rot: [0, 0, A0 > 0 ? -0.2 : Math.PI * 0.95],
          color: o.gold,
          outline: _0,
        }),
      );
    v(new H0(0.2, 8, 6), E([0, at + K0.H + 0.35, y0], { color: o.gold, outline: _0 }));
    for (const A0 of K0.corners)
      v(
        new ot(0.08, 0.36, 5),
        E([A0[0], at + A0[1] + 0.1, y0 + A0[2]], {
          rot: [Math.sign(A0[2]) * 0.6, 0, -Math.sign(A0[0]) * 0.6],
          color: o.gold,
          outline: !1,
        }),
      );
    for (const A0 of [-1, 1]) {
      const Z0 = (rt[A0 > 0 ? 1 : 0] + Pt[A0 > 0 ? 1 : 0]) / 2,
        bt = E0 + fo - 0.5;
      (v(d(2.3, 0.28, 0.34), E([Z0, bt - 0.4, y0], { color: o.red, outline: !1 })),
        v(d(2.45, 0.3, 0.38), E([Z0, bt + 0.25, y0], { color: o.red, outline: !1 })),
        v(d(1.5, 0.42, 0.1), E([Z0, bt - 0.07, y0], { color: o.bracket, outline: !1 })),
        v(d(2.7, 0.26, 0.66), E([Z0, bt + 0.53, y0], { color: o.bracket, outline: !1 })));
      const Nt = bt + 0.66,
        eo = Ft(3.1, 1.6, 0.7, 0.45, 0.2, E([Z0, Nt, y0]));
      v(d(eo.hr * 2 + 0.3, 0.24, 0.24), E([Z0, Nt + eo.H + 0.06, y0], { color: o.tealDark, outline: !1 }));
      for (const no of eo.corners)
        Math.sign(no[0]) === A0 &&
          v(
            new ot(0.07, 0.3, 5),
            E([Z0 + no[0], Nt + no[1] + 0.08, y0 + no[2]], {
              rot: [Math.sign(no[2]) * 0.6, 0, -Math.sign(no[0]) * 0.6],
              color: o.gold,
              outline: !1,
            }),
          );
    }
    const ct = Rt(1),
      xt = Rt(0);
    for (const A0 of [-1, 1]) {
      const Z0 = A0 < 0 ? m0 + 0.75 : I0 - 0.75,
        bt = T0 - 0.85;
      (v(ct, E([Z0, Q, bt], { rot: [0, A0 * -0.25, 0], scale: [A0, 1, 1], lo: xt, outline: q0 })),
        v(
          new wt(0.4, 0.05, 4, 12),
          E([Z0, Q + 1.75, bt + 0.1], { rot: [Math.PI / 2 - 0.25, 0, 0], color: 13119530, outline: !1 }),
        ),
        r(...i0.w(Z0, bt), 0.9));
    }
    for (let A0 = m0 + 0.8; A0 <= I0 - 0.8 + 1e-6; A0 += 1.6) K(...i0.w(A0, 0), 1.5);
    for (let A0 = 0; A0 < l0; A0++)
      for (const Z0 of [-1, 1]) r(...i0.w(Z0 * (r0 + 0.25), T0 + A0 * X + X / 2), 0.5);
    for (let A0 = 0; A0 < l0 + 2; A0++) r(...i0.w(0, T0 + A0 * 1.2), 2.2);
    (g(R, W, 5.4, 1.4), g(...i0.w(0, y0), 4.4, 7.5));
    const oo = Math.cos(Y),
      Et = Math.sin(Y);
    et.push((A0, Z0) => {
      const bt = A0 - R,
        Nt = Z0 - W,
        eo = bt * oo - Nt * Et,
        no = bt * Et + Nt * oo;
      return Math.abs(eo) < H / 2 + 3.3 && no > C0 - 2 && no < T0 + l0 * X + 2.4;
    });
  }
  const co = (R, W) => {
    const Y = W ? 6 : 4,
      i0 = W ? 4 : 2,
      E = [],
      H = Bt(9015708, 7107712, 7635055, 0.5, R.length),
      t0 = (m0, I0) => E.push({ g: m0, m: I0, flat: !0, f: H }),
      Q = (m0, I0, C0, T0 = C0) => t0(new O0(T0, C0, 1, Y - 2), x(m0, I0)),
      r0 = (m0, I0, C0, T0) => t0(new H0(I0, Y, i0), a(m0, T0, C0));
    (t0(new O0(1.25, 1.35, 0.9, 8), a([0, 0.45, 0], [0, Math.PI / 8, 0])),
      t0(new O0(1.42, 1.42, 0.16, 8), a([0, 0.98, 0], [0, Math.PI / 8, 0])));
    const l0 = 1.06,
      X = (m0, I0, C0) => [m0, l0 + I0, C0];
    if (R === 'crane') {
      (Q(X(0.18, 1.85, 0), X(0.18, 0.95, 0.06), 0.17, 0.15),
        Q(X(0.18, 0.95, 0.06), X(0.18, 0, 0.1), 0.14, 0.12),
        r0(X(0.18, 0.05, 0.2), 0.15, [1, 0.5, 1.6]),
        Q(X(-0.2, 1.85, 0), X(-0.32, 2.2, 0.6), 0.17),
        Q(X(-0.32, 2.2, 0.6), X(-0.28, 1.45, 0.72), 0.13, 0.1),
        t0(new ot(0.78, 1.1, Y), a(X(0, 1.95, 0))),
        Q(X(0, 2.3, 0), X(0, 3.55, -0.06), 0.42, 0.5),
        r0(X(0, 2.42, 0.02), 0.44, [1, 0.35, 0.9]));
      for (const W0 of [-1, 1]) r0(X(W0 * 0.5, 3.4, 0), 0.2);
      const m0 = X(0.5, 3.4, 0),
        I0 = X(1.1, 4.05, -0.12),
        C0 = X(1.45, 4.85, 0);
      (Q(m0, I0, 0.14), Q(I0, C0, 0.12, 0.09));
      const T0 = Math.atan2(C0[1] - m0[1], C0[0] - m0[0]);
      t0(
        new Ct(1.9, 0.07, 0.8),
        a([(m0[0] + C0[0]) / 2 + 0.28, (m0[1] + C0[1]) / 2 - 0.42, -0.08], [0.12, 0, T0]),
      );
      for (let W0 = 0; W0 < 4; W0++)
        t0(
          new Ct(0.6, 0.06, 0.15),
          a(
            [C0[0] + 0.12 + W0 * 0.05, C0[1] - 0.25 - W0 * 0.2, -0.3 + W0 * 0.16],
            [0, 0.15, T0 - 0.5 - W0 * 0.12],
          ),
        );
      (Q(X(-0.5, 3.4, 0), X(-0.85, 3.05, 0.55), 0.14),
        Q(X(-0.85, 3.05, 0.55), X(-0.55, 3.2, 1.2), 0.12, 0.09),
        t0(new ot(0.11, 0.42, Y - 2), a(X(-0.5, 3.1, 1.4), [Math.PI / 2 + 0.4, 0, 0])),
        t0(new Ct(1.15, 0.07, 0.6), a(X(-0.72, 2.85, 0.35), [0.35, 0.55, -0.35])),
        Q(X(0, 3.6, -0.02), X(0, 4.25, 0.12), 0.13, 0.11),
        r0(X(0, 4.45, 0.18), 0.29, [0.9, 0.95, 1.15]),
        t0(new ot(0.1, 0.95, Y - 2), a(X(0, 4.36, 0.82), [Math.PI / 2 + 0.25, 0, 0])),
        t0(new ot(0.1, 0.36, 4), a(X(0, 4.6, -0.18), [-1.1, 0, 0])));
    } else if (R === 'mantis') {
      (Q(X(0.24, 1.7, 0), X(0.36, 0.9, 0.5), 0.16, 0.14),
        Q(X(0.36, 0.9, 0.5), X(0.36, 0, 0.7), 0.13, 0.12),
        Q(X(-0.24, 1.7, 0), X(-0.4, 0.85, -0.4), 0.16, 0.14),
        Q(X(-0.4, 0.85, -0.4), X(-0.45, 0, -0.8), 0.13, 0.12));
      for (const [m0, I0] of [
        [0.36, 0.82],
        [-0.45, -0.7],
      ])
        r0(X(m0, 0.05, I0), 0.14, [1, 0.5, 1.5]);
      (t0(new ot(0.72, 1.15, Y), a(X(0, 1.55, 0))), Q(X(0, 1.9, 0), X(0, 3.2, 0.12), 0.3, 0.38));
      for (const m0 of [-1, 1]) {
        const I0 = X(m0 * 0.4, 3.08, 0.08),
          C0 = X(m0 * 0.66, 3.75, 0.48),
          T0 = X(m0 * 0.6, 3, 0.82);
        (r0(I0, 0.17),
          Q(I0, C0, 0.13, 0.11),
          Q(C0, T0, 0.11, 0.08),
          t0(new Ct(0.06, 0.78, 0.2), x(C0, T0).multiply(new ro().makeTranslation(0, 0, 0.12))),
          t0(new ot(0.07, 0.3, 4), a([T0[0], T0[1] - 0.05, T0[2] + 0.1], [2.6, 0, 0])));
      }
      (Q(X(0, 3.2, 0.12), X(0, 3.48, 0.16), 0.12),
        t0(new ot(0.34, 0.62, Y), a(X(0, 3.62, 0.25), [Math.PI, 0, 0], [1, 1, 0.75])));
      for (const m0 of [-1, 1])
        (r0(X(m0 * 0.27, 3.8, 0.28), 0.14), Q(X(m0 * 0.1, 3.92, 0.2), X(m0 * 0.5, 4.75, -0.25), 0.03, 0.02));
    } else {
      for (const m0 of [-1, 1])
        (Q(X(m0 * 0.45, 1.5, 0), X(m0 * 1, 0.8, 0.25), 0.3, 0.26),
          Q(X(m0 * 1, 0.8, 0.25), X(m0 * 1.1, 0, 0.1), 0.25, 0.22),
          r0(X(m0 * 1.12, 0.06, 0.24), 0.24, [1, 0.45, 1.4]));
      (r0(X(0, 1.55, 0), 0.62, [1.25, 0.7, 0.95]),
        r0(X(0, 2.4, 0), 0.82, [1.05, 1.05, 0.85]),
        t0(new wt(0.72, 0.09, 4, Y + 2), a(X(0, 1.92, 0), [Math.PI / 2, 0, 0], [1.05, 0.85, 1])));
      for (const m0 of [-1, 1]) r0(X(m0 * 0.82, 2.95, 0), 0.32);
      (Q(X(0.82, 2.95, 0), X(1, 2.75, 0.62), 0.24, 0.21),
        Q(X(1, 2.75, 0.62), X(0.72, 2.85, 1.32), 0.2, 0.18),
        r0(X(0.7, 2.86, 1.45), 0.27),
        Q(X(-0.82, 2.95, 0), X(-1.2, 2.35, -0.3), 0.24, 0.21),
        Q(X(-1.2, 2.35, -0.3), X(-0.88, 2.1, 0.12), 0.2, 0.18),
        r0(X(-0.85, 2.1, 0.22), 0.25),
        r0(X(0, 3.42, 0.32), 0.5, [0.95, 0.85, 1.25]),
        t0(new ot(0.16, 0.62, Y - 2), a(X(0, 3.62, 0.95), [-0.45, 0, 0])),
        t0(new ot(0.1, 0.3, Y - 2), a(X(0, 3.72, 0.62), [-0.3, 0, 0])));
      for (const m0 of [-1, 1]) t0(new ot(0.1, 0.26, 4), a(X(m0 * 0.32, 3.82, 0.12), [0, 0, -m0 * 0.4]));
    }
    return m(E);
  };
  function To(R, W, Y, i0, E = 1.18) {
    if (!$(W, Y, 1.45)) return;
    v(co(R, 1), { pos: [W, 0, Y], rot: [0, i0, 0], scale: E, lo: co(R, 0), outline: q0 });
    const H = d0(W, Y, i0);
    (v(d(0.7, 0.62, 0.04), {
      parent: H.par,
      pos: [0, 0.62, 1.38],
      rot: [-0.08, 0, 0],
      color: 13119530,
      outline: !1,
      cast: !1,
    }),
      v(d(0.62, 0.08, 0.045), {
        parent: H.par,
        pos: [0, 0.82, 1.39],
        rot: [-0.08, 0, 0],
        color: o.gold,
        outline: !1,
        cast: !1,
      }));
    const [t0, Q] = H.w(0.75, 1.75);
    v(new H0(0.22, 8, 4, 0, B0, Math.PI / 2, Math.PI / 2), {
      pos: [t0, 0.2, Q],
      color: 5208682,
      outline: _0,
      min: 'mid',
    });
    for (let r0 = 0; r0 < 3; r0++)
      v(new H0(0.07, 6, 4), {
        pos: [t0 + (r0 - 1) * 0.09, 0.22, Q + (r0 % 2) * 0.05],
        color: r0 === 1 ? 15253568 : 13647920,
        outline: !1,
        cast: !1,
        min: 'mid',
      });
    (K(W, Y, 1.45), r(W, Y, 4.2), g(W, Y, 1.5, 6.2));
  }
  function jo(R, W, Y) {
    if (!$(R, W, 2.4)) return;
    const i0 = 11055290,
      E = 8424086,
      H = d0(R, W, Y);
    (v(d(3.6, 0.85, 3.6), { parent: H.par, pos: [0, 0.42, 0], color: E, outline: q0 }),
      v(d(3.5, 0.08, 3.5), { parent: H.par, pos: [0, 0.88, 0], color: P0, outline: !1, cast: !1 }));
    for (let F = 0; F < 2; F++)
      v(d(1.6, 0.85 - F * 0.28, 0.35), {
        parent: H.par,
        pos: [0, (0.85 - F * 0.28) / 2, 1.95 + F * 0.35],
        color: i0,
        outline: !1,
      });
    for (const [F, o0, u0] of [
      [-1.3, -1.3, 3.6],
      [1.3, -1.3, 3.6],
      [-1.3, 1.3, 3.6],
      [1.3, 1.3, 1.4],
    ])
      v(e0(0.15, 0.17, 7), {
        parent: H.par,
        pos: [F, 0.85 + u0 / 2, o0],
        scale: [1, u0, 1],
        color: u0 < 2 ? 6958630 : o.red,
      });
    v(new ot(0.17, 0.4, 5), {
      parent: H.par,
      pos: [1.3, 0.85 + 1.4 + 0.15, 1.3],
      rot: [0.3, 0, 0.5],
      color: 9067066,
      outline: !1,
    });
    for (const [F, o0, u0, y0] of [
      [-1.3, -1.3, 1.3, -1.3],
      [-1.3, -1.3, -1.3, 1.3],
      [-1.3, 1.3, 0.6, 1],
    ]) {
      const E0 = Math.hypot(u0 - F, y0 - o0);
      v(d(E0 + 0.2, 0.22, 0.22), {
        parent: H.par,
        pos: [(F + u0) / 2, 0.85 + 3.5, (o0 + y0) / 2],
        rot: [0, Math.atan2(-(y0 - o0), u0 - F), u0 === 0.6 ? -0.15 : 0],
        color: o.redDark,
        outline: !1,
      });
    }
    const t0 = H.par.clone().multiply(a([-0.25, 0.85 + 3.62, -0.2], [0.13, 0, -0.16]));
    (Ft(4.4, 4.4, 1.4, 0.5, 0.22, { matrix: t0 }),
      c.add(new H0(0.18, 8, 6), e.vc, {
        matrix: t0.clone().multiply(a([0, 1.45, 0])),
        color: o.gold,
        outline: _0,
      }));
    const Q = [
        [0.02, 1.15],
        [0.28, 1.12],
        [0.42, 0.95],
        [0.5, 0.55],
        [0.6, 0.2],
        [0.72, 0.02],
        [0.66, 0],
      ].map(([F, o0]) => new Zt(F, o0)),
      [r0, l0] = H.w(2.6, 0.7);
    (v(new vo(Q, 12), {
      pos: [r0, 0.55, l0],
      rot: [1.25, 0.6, 0.2],
      scale: 1.25,
      color: 5212790,
      outline: q0,
      lo: new vo(Q, 7),
    }),
      v(new wt(0.62, 0.05, 4, 14), {
        pos: [r0, 0.55, l0],
        rot: [1.25, 0.6, 0.2],
        color: o.gold,
        outline: !1,
        min: 'mid',
      }));
    const [X, m0] = H.w(-2.2, 2.2),
      [I0, C0] = H.w(-0.4, 3.3);
    (v(e0(0.16, 0.18, 7), { matrix: x([X, 0.18, m0], [I0, 0.3, C0]), color: 7228980 }),
      K(R, W, 2.45),
      K(r0, l0, 0.8),
      r(R, W, 4.6),
      g(R, W, 2.8, 5.5));
    const [T0, W0] = H.w(-4.5, -2.8);
    if ($(T0, W0, 0.2)) {
      const F = z(T0, W0, 3.3),
        [o0, u0] = H.w(-1.3, -1.3);
      V([o0, 4.5, u0], F, 0.4);
    }
  }
  function Io(R, W, Y) {
    if (!$(R, W, 2.5)) return;
    const i0 = 15659508,
      E = 14673388,
      H = d0(R, W, Y),
      t0 = { parent: H.par, rot: [0, Math.PI / 4, 0] };
    (v(d(4.4, 0.6, 4.4), { ...t0, pos: [0, 0.3, 0], color: E, outline: q0 }),
      v(d(3.5, 0.55, 3.5), { ...t0, pos: [0, 0.88, 0], color: i0, outline: q0 }),
      v(d(3.6, 0.07, 3.6), { ...t0, pos: [0, 0.6, 0], color: o.gold, outline: !1, cast: !1 }),
      v(d(2.7, 0.45, 2.7), { ...t0, pos: [0, 1.38, 0], color: E, outline: _0 }),
      v(new H0(1.5, 12, 6, 0, B0, 0, Math.PI * 0.62), {
        pos: [R, 1.6, W],
        scale: [1, 0.95, 1],
        color: i0,
        outline: q0,
        lo: new H0(1.5, 8, 4, 0, B0, 0, Math.PI * 0.62),
      }),
      v(d(0.95, 0.5, 0.95), { ...t0, pos: [0, 3.1, 0], color: E, outline: _0 }),
      v(d(1.05, 0.08, 1.05), { ...t0, pos: [0, 3.37, 0], color: o.gold, outline: !1 }),
      v(new ot(0.42, 2.3, 10), { pos: [R, 4.55, W], color: o.gold, outline: _0 }));
    for (let r0 = 0; r0 < 6; r0++)
      v(new wt(0.4 - r0 * 0.055, 0.045, 4, 12), {
        pos: [R, 3.65 + r0 * 0.3, W],
        rot: [Math.PI / 2, 0, 0],
        color: o.goldDark,
        outline: !1,
        min: 'mid',
      });
    (v(new ot(0.5, 0.25, 10), { pos: [R, 5.75, W], color: o.gold, outline: _0 }),
      v(new H0(0.13, 8, 6), { pos: [R, 6, W], color: o.gold, outline: !1 }),
      v(d(0.62, 0.8, 0.1), { parent: H.par, pos: [0, 2.25, 1.5], color: 9054754, outline: _0 }),
      v(new wt(0.33, 0.05, 4, 10, Math.PI), {
        parent: H.par,
        pos: [0, 2.62, 1.556],
        color: o.gold,
        outline: !1,
      }),
      v(d(4.3, 0.06, 4.3), { ...t0, pos: [0, 0.62, 0], color: P0, outline: !1, cast: !1, min: 'mid' }),
      K(R, W, 2.5),
      g(R, W, 2.6, 6));
    const Q = Math.atan2(Math.cos(Y), Math.sin(Y));
    for (const r0 of [-35, 55, 145, 235]) {
      const l0 = Q + r0 * wo,
        X = R + Math.cos(l0) * 6.4,
        m0 = W + Math.sin(l0) * 6.4;
      if (!$(X, m0, 0.2)) continue;
      const I0 = z(X, m0, 2.7);
      V([R + Math.cos(l0) * 0.15, 5.4, W + Math.sin(l0) * 0.15], I0, 0.5);
    }
    for (const r0 of [-1, 1]) {
      const [l0, X] = H.w(r0 * 2.26, 4.67);
      $(l0, X, 0.4) && N(l0, X, 0.85, Y);
    }
  }
  for (const R of c0.pieces)
    R.kind === 'craneCliffs'
      ? L0(R)
      : R.kind === 'leopardDen'
        ? Gt(R)
        : R.kind === 'mountainStair'
          ? Ot(R.x, R.z, R.yaw)
          : R.kind === 'statue'
            ? To(R.figure, R.x, R.z, R.yaw)
            : R.kind === 'bellTower'
              ? jo(R.x, R.z, R.yaw)
              : R.kind === 'stupa'
                ? Io(R.x, R.z, R.yaw)
                : R.kind === 'crystals'
                  ? s0(R.x, R.z, R.s)
                  : R.kind === 'lantern' && N(R.x, R.z, R.s || 1, R.yaw);
  if (et.length) {
    const R = new WeakSet(),
      W = new ro(),
      Y = new yt(),
      i0 = new Pe(),
      E = new yt();
    t.onDetail.push(() =>
      n.traverse((H) => {
        if (
          !H.isInstancedMesh ||
          R.has(H) ||
          (R.add(H),
          H.geometry.boundingBox || H.geometry.computeBoundingBox(),
          H.geometry.boundingBox.max.y < 3.2)
        )
          return;
        let t0 = 0;
        for (let Q = 0; Q < H.count; Q++) {
          H.getMatrixAt(Q, W);
          const r0 = W.elements[12],
            l0 = W.elements[14];
          ft(r0, l0) ||
            !et.some((X) => X(r0, l0)) ||
            (W.decompose(Y, i0, E), H.setMatrixAt(Q, W.compose(Y, i0, E.setScalar(1e-4))), t0++);
        }
        t0 && (H.instanceMatrix.needsUpdate = !0);
      }),
    );
  }
}
const se = -0.42,
  so = {
    fire: [-24.8, 15.3],
    benches: [
      [1.75, 1.8],
      [2.62, 1.9],
    ],
    ridgeTents: [],
    roundTents: [
      [-23.2, 19.9, 1.35],
      [-23.2, 3.7, 0.9],
    ],
    crates: [
      [-30.4, 17, 0.9, 0.3],
      [-24, 13.6, 0.8, 0.2],
      [-17.6, 19.9, 0.75, 0.6],
    ],
    barrels: [
      [-25.4, 12.4, 0.8],
      [-17.9, 18.9, 0.7],
    ],
    sacks: [[-29.2, 17.8]],
    banner: [-17.8, 12.9],
    track: [
      [-20.8, 15.2],
      [-17.4, 13.6],
      [-14.6, 12],
    ],
  };
function Us(t, n, c) {
  const { x: o, z: s, r: l, R: h } = c,
    r = [
      [l, 0],
      [l + 0.32, -0.62],
      [l + 1, -1.25],
      [h - 1, -1.25],
      [h - 0.32, -0.62],
      [h, 0],
    ],
    b = [],
    M = [],
    y = (B, G, T) => (b.push(B, G, T), b.length / 3 - 1),
    a = y(o, 0, s),
    x = [];
  for (let B = 0; B < 144; B++) {
    const G = (B / 144) * Math.PI * 2;
    x.push(y(o + Math.cos(G) * l, 0, s + Math.sin(G) * l));
  }
  for (let B = 0; B < 144; B++) M.push(a, x[(B + 1) % 144], x[B]);
  let m = x;
  for (let B = 1; B < r.length; B++) {
    const [G, T] = r[B],
      j = [];
    for (let q = 0; q < 144; q++) {
      const c0 = (q / 144) * Math.PI * 2;
      j.push(y(o + Math.cos(c0) * G, T, s + Math.sin(c0) * G));
    }
    for (let q = 0; q < 144; q++) {
      const c0 = (q + 1) % 144;
      M.push(m[q], m[c0], j[q], m[c0], j[c0], j[q]);
    }
    m = j;
  }
  const d = n / 2,
    p = new t.Shape([new t.Vector2(-d, d), new t.Vector2(-d, -d), new t.Vector2(d, -d), new t.Vector2(d, d)]),
    u = new t.Path();
  for (let B = 0; B <= 144; B++) {
    const G = (B / 144) * Math.PI * 2,
      T = o + Math.cos(G) * h,
      j = s + Math.sin(G) * h;
    B ? u.lineTo(T, -j) : u.moveTo(T, -j);
  }
  p.holes.push(u);
  const i = new t.ShapeGeometry(p, 1);
  i.rotateX(-Math.PI / 2);
  const w = i.attributes.position,
    g = b.length / 3;
  for (let B = 0; B < w.count; B++) b.push(w.getX(B), 0, w.getZ(B));
  const I = i.index.array;
  for (let B = 0; B < I.length; B++) M.push(g + I[B]);
  i.dispose();
  const S = new t.BufferGeometry();
  (S.setAttribute('position', new t.Float32BufferAttribute(b, 3)), S.setIndex(M), S.computeVertexNormals());
  const D = S.attributes.position,
    A = S.attributes.normal,
    L = new Float32Array(D.count * 2);
  for (let B = 0; B < D.count; B++)
    (Math.abs(D.getY(B)) < 1e-6 && A.setXYZ(B, 0, 1, 0),
      (L[B * 2] = D.getX(B) / n + 0.5),
      (L[B * 2 + 1] = 0.5 - D.getZ(B) / n));
  return (S.setAttribute('uv', new t.BufferAttribute(L, 2)), S.computeBoundingSphere(), S);
}
function Zn(t, n, c, e, o, s) {
  const { Q: l, ell: h, halo: r, quad: b, pavement: M, pol: y } = s,
    a = Te,
    x = ie.truongbach,
    m = n(a.x),
    d = c(a.z),
    p = (u, i, w) => {
      ((t.fillStyle = w), t.beginPath(), t.arc(m, d, i * e, 0, B0), t.arc(m, d, u * e, 0, B0, !0), t.fill());
    };
  (p(a.r - 0.02, a.R + 0.02, 'rgb(44,56,72)'),
    p(a.r, a.r + 0.4, 'rgb(92,104,120)'),
    p(a.R - 0.4, a.R, 'rgb(92,104,120)'));
  for (const [u, i] of [
    [a.r - 1.6, a.r],
    [a.R, a.R + 1.6],
  ]) {
    const w = u >= a.R,
      g = t.createRadialGradient(m, d, u * e, m, d, i * e);
    (g.addColorStop(0, w ? 'rgba(128,142,162,0.75)' : 'rgba(128,142,162,0)'),
      g.addColorStop(1, w ? 'rgba(128,142,162,0)' : 'rgba(128,142,162,0.75)'),
      (t.fillStyle = g),
      t.beginPath(),
      t.arc(m, d, i * e, 0, B0),
      t.arc(m, d, u * e, 0, B0, !0),
      t.fill());
  }
  (p(a.r - 0.3, a.r - 0.04, 'rgb(236,242,248)'),
    p(a.R + 0.04, a.R + 0.3, 'rgb(236,242,248)'),
    p(a.r - 0.04, a.r + 0.02, 'rgba(60,72,90,0.8)'),
    p(a.R - 0.02, a.R + 0.04, 'rgba(60,72,90,0.8)'),
    (t.lineCap = 'round'));
  for (const [u, i] of [
    [a.r, 1],
    [a.R, -1],
  ])
    for (let w = 0; w < 260; w++) {
      const g = l() * B0,
        I = 0.15 + l() * 0.3,
        [S, D] = y(g, u + i * 0.03),
        [A, L] = y(g + (l() - 0.5) * 0.004, u + i * I);
      ((t.strokeStyle = l() < 0.5 ? 'rgba(40,50,64,0.6)' : 'rgba(150,164,182,0.45)'),
        (t.lineWidth = (0.04 + l() * 0.05) * e),
        t.beginPath(),
        t.moveTo(n(S), c(D)),
        t.lineTo(n(A), c(L)),
        t.stroke());
    }
  for (const [u, i, w] of [
    [a.r, -1, 1100],
    [a.R, 1, 1400],
  ])
    for (let g = 0; g < w; g++) {
      const I = l() * B0,
        S = u + i * (0.25 + Math.pow(l(), 1.8) * 2.4),
        [D, A] = y(I, S),
        L = 0.06 + l() * 0.16,
        B = 0.7 + l() * 0.3;
      (h(D + 0.04, A - 0.04, L * 1.15, L * 0.8, I, 'rgba(70,82,100,0.35)'),
        h(D, A, L, L * 0.72, I, `rgb(${(150 * B) | 0},${(160 * B) | 0},${(176 * B) | 0})`));
    }
  a.bridges.forEach((u, i) => {
    const w = u.a + Math.PI / 2;
    for (const [g, I] of [
      [a.r - 2.2, 2.4],
      [a.R + 2.2, 2.4],
    ])
      M(...y(u.a, g), u.w + 0.7, I, w, 0.9);
  });
  for (const u of x.GATES) {
    const i = u.front + 2.8,
      w = Math.atan2(u.nx, -u.nz);
    (M(u.x + (u.nx * i) / 2, u.z + (u.nz * i) / 2, u.halfWidth + 2.6, i / 2, w, 0.95),
      r(
        u.x + u.nx * (i + 0.6),
        u.z + u.nz * (i + 0.6),
        4.2,
        'rgba(120,132,150,0.3)',
        'rgba(120,132,150,0)',
        0.5,
      ));
  }
  {
    const [u, i] = ge,
      w = 7.6,
      g = [];
    for (const S of x.LANES) {
      const [D, A] = S.pts[S.pts.length - 2];
      g.push(Math.atan2(A - i, D - u));
    }
    for (const S of x.ROUTES[0]) {
      const D = S.findIndex((A) => A[0] === u && A[1] === i);
      D >= 0 && D + 1 < S.length && g.push(Math.atan2(S[D + 1][1] - i, S[D + 1][0] - u));
    }
    const I = (S, D) => g.some((A) => Math.abs(Math.atan2(Math.sin(S - A), Math.cos(S - A))) < D);
    (r(u, i, w + 3, 'rgba(118,130,148,0.45)', 'rgba(118,130,148,0)', 0.7),
      (t.fillStyle = 'rgb(104,112,126)'),
      t.beginPath(),
      t.arc(n(u), c(i), w * e, 0, B0),
      t.fill(),
      (t.lineCap = 'butt'));
    for (let S = 1.35; S < w - 0.3; S += 1) {
      const D = Math.max(5, Math.round((S * B0) / 1.25)),
        A = l() * B0,
        L = S < 2.6;
      for (let B = 0; B < D; B++) {
        const G = A + (B / D) * B0,
          T = 0.86 + l() * 0.18,
          j = S > 2.6 && I(G + Math.PI / D, 0.32),
          q = !L && !j && l() < 0.14,
          c0 = L ? [128, 136, 152] : j ? [150, 158, 172] : [166, 174, 188];
        ((t.strokeStyle = q
          ? 'rgb(226,233,242)'
          : `rgb(${(c0[0] * T) | 0},${(c0[1] * T) | 0},${(c0[2] * T) | 0})`),
          (t.lineWidth = 0.84 * e),
          t.beginPath(),
          t.arc(n(u), c(i), S * e, G + 0.035, G + B0 / D - 0.035),
          t.stroke(),
          !q &&
            !j &&
            ((t.strokeStyle = 'rgba(222,228,238,0.5)'),
            (t.lineWidth = 0.1 * e),
            t.beginPath(),
            t.arc(n(u), c(i), (S + 0.36) * e, G + 0.035, G + B0 / D - 0.035),
            t.stroke()));
      }
    }
    for (const S of g)
      for (const D of [-0.9, 0.9]) {
        const A = -Math.sin(S) * D,
          L = Math.cos(S) * D;
        ((t.strokeStyle = 'rgba(70,80,96,0.32)'),
          (t.lineWidth = 0.22 * e),
          (t.lineCap = 'round'),
          t.beginPath(),
          t.moveTo(n(u + Math.cos(S) * (w + 0.6) + A), c(i + Math.sin(S) * (w + 0.6) + L)),
          t.lineTo(n(u + Math.cos(S) * 3.2 + A), c(i + Math.sin(S) * 3.2 + L)),
          t.stroke());
      }
    t.lineCap = 'butt';
    {
      const D = B0 / 52,
        A = [];
      for (let L = 0; L < 52; L++) A.push(I((L + 0.5) * D, 0.36));
      for (let L = 0; L < 52; L++) {
        if (A[L]) continue;
        let B = 0;
        for (let q = L; !A[(q + 52) % 52] && B < 52; q--) B++;
        for (let q = L + 1; !A[q % 52] && B < 52; q++) B++;
        if (B < 4) continue;
        const G = L * D,
          T = 0.9 + l() * 0.12,
          j = 0.92 + 0.12 * Math.cos(G + D / 2 - Math.PI / 4);
        ((t.strokeStyle = 'rgb(58,66,80)'),
          (t.lineWidth = 0.62 * e),
          t.beginPath(),
          t.arc(n(u), c(i), (w + 0.14) * e, G, G + D),
          t.stroke(),
          (t.strokeStyle = `rgb(${(196 * T * j) | 0},${(204 * T * j) | 0},${(218 * T * j) | 0})`),
          (t.lineWidth = 0.48 * e),
          t.beginPath(),
          t.arc(n(u), c(i), (w + 0.14) * e, G + 0.012, G + D - 0.012),
          t.stroke());
      }
    }
    ((t.strokeStyle = 'rgb(78,86,102)'),
      (t.lineWidth = 0.3 * e),
      t.beginPath(),
      t.arc(n(u), c(i), 2.75 * e, 0, B0),
      t.stroke(),
      (t.strokeStyle = 'rgba(214,222,234,0.6)'),
      (t.lineWidth = 0.08 * e),
      t.beginPath(),
      t.arc(n(u), c(i), 2.92 * e, 0, B0),
      t.stroke(),
      (t.fillStyle = 'rgb(176,146,78)'),
      t.beginPath(),
      t.arc(n(u), c(i), 1 * e, 0, B0),
      t.fill(),
      (t.fillStyle = 'rgb(56,110,98)'),
      t.beginPath(),
      t.arc(n(u), c(i), 0.84 * e, 0, B0),
      t.fill());
    for (let S = 0; S < 8; S++) {
      const D = (S / 8) * B0 + 0.39;
      h(u + Math.cos(D) * 0.5, i + Math.sin(D) * 0.5, 0.26, 0.1, D, 'rgb(196,170,108)');
    }
    for (let S = 0; S < 18; S++) {
      const D = Math.PI * 1.25 + (l() - 0.5) * Math.PI * 1.1,
        A = w + 0.35 + l() * 0.5;
      I(D, 0.4) ||
        h(
          u + Math.cos(D) * A,
          i + Math.sin(D) * A,
          0.5 + l() * 0.5,
          0.18 + l() * 0.1,
          D + Math.PI / 2,
          'rgba(234,240,248,0.85)',
        );
    }
  }
  {
    const [u, i] = so.fire,
      w = x.HERO_SPAWN;
    ((t.strokeStyle = 'rgba(120,132,148,0.42)'),
      (t.lineWidth = 2.2 * e),
      (t.lineCap = 'round'),
      (t.lineJoin = 'round'),
      t.beginPath(),
      so.track.forEach(([S, D], A) => (A ? t.lineTo(n(S), c(D)) : t.moveTo(n(S), c(D)))),
      t.stroke(),
      r(w.x, w.z, w.r + 2.2, 'rgba(122,134,150,0.45)', 'rgba(122,134,150,0)', 0.55),
      r(u, i, 5.2, 'rgba(126,136,150,0.5)', 'rgba(126,136,150,0)', 0.4),
      r(u, i, 2.4, 'rgba(52,48,50,0.7)', 'rgba(52,48,50,0)', 0.35));
    for (const [S, D] of [...so.ridgeTents, ...so.roundTents])
      r(S, D, 3.2, 'rgba(126,136,150,0.4)', 'rgba(126,136,150,0)', 0.5);
    const [g, I] = x.NPC_SPOTS.teaLady;
    r(g + 0.4, I + 1.1, 3.6, 'rgba(126,136,150,0.4)', 'rgba(126,136,150,0)', 0.5);
  }
}
function Xn(t, n, c, e, o, s, l) {
  const { Q: h, ell: r, halo: b } = s;
  for (const M of l) {
    const y = Hn[M.type];
    if (!y) continue;
    const [a, x, m] = qn[y.el],
      d = (B) => `rgba(${a},${x},${m},${B})`,
      p = M.r,
      u = n(M.x),
      i = c(M.z),
      w = (B, G) => [M.x + Math.cos(B) * G, M.z + Math.sin(B) * G],
      g = (B, G, T, j, q) => {
        ((t.strokeStyle = q), (t.lineWidth = G * e), t.beginPath(), t.arc(u, i, B * e, T, j), t.stroke());
      },
      I = (B, G) => {
        ((t.fillStyle = G), t.beginPath(), t.arc(u, i, B * e, 0, B0), t.fill());
      },
      S = (B, G, T) => {
        ((t.strokeStyle = T),
          (t.lineWidth = G * e),
          t.beginPath(),
          B.forEach(([j, q], c0) => (c0 ? t.lineTo(n(j), c(q)) : t.moveTo(n(j), c(q)))),
          t.stroke());
      };
    (b(M.x, M.z, p + 3.4, 'rgba(108,120,140,0.55)', 'rgba(108,120,140,0)', 0.5),
      I(p + 0.62, 'rgb(64,72,86)'),
      (t.lineCap = 'butt'));
    {
      const B = Math.round((B0 * (p + 0.3)) / 0.95),
        G = h() * B0;
      for (let T = 0; T < B; T++) {
        const j = G + (T / B) * B0,
          q = 0.88 + h() * 0.14,
          c0 = 0.92 + 0.12 * Math.cos(j - Math.PI / 4);
        g(
          p + 0.3,
          0.52,
          j + 0.02,
          j + B0 / B - 0.02,
          `rgb(${(188 * q * c0) | 0},${(196 * q * c0) | 0},${(210 * q * c0) | 0})`,
        );
      }
    }
    I(p + 0.02, 'rgb(46,52,64)');
    for (let B = 0.62; B < p - 0.2; B += 0.86) {
      const G = Math.max(5, Math.round((B * B0) / 1.05)),
        T = h() * B0;
      for (let j = 0; j < G; j++) {
        const q = T + (j / G) * B0,
          c0 = 0.84 + h() * 0.2;
        (g(B, 0.78, q + 0.03, q + B0 / G - 0.03, `rgb(${(84 * c0) | 0},${(94 * c0) | 0},${(112 * c0) | 0})`),
          h() < 0.5 && g(B + 0.3, 0.08, q + 0.05, q + B0 / G - 0.05, 'rgba(150,162,184,0.35)'));
      }
    }
    (g(p - 0.42, 0.2, 0, B0, d(0.92)), g(p - 2.05, 0.12, 0, B0, d(0.78)), (t.lineCap = 'round'));
    const D = p - 1.95,
      A = p - 0.55,
      L = (D + A) / 2;
    if (y.motif === 'vine') {
      const G = [];
      for (let T = 0; T <= 144; T++) {
        const j = (T / 144) * B0;
        G.push(w(j, L + Math.sin(j * 18) * 0.32));
      }
      S(G, 0.08, d(0.55));
      for (let T = 0; T < 18; T++) {
        const j = ((T + 0.25) / 18) * B0,
          [q, c0] = w(j, L + 0.42);
        r(q, c0, 0.2, 0.08, j + 0.9, d(0.6));
        const [R0, G0] = w(j + B0 / 18 / 2, L - 0.36);
        ((t.strokeStyle = d(0.5)),
          (t.lineWidth = 0.05 * e),
          t.beginPath(),
          t.arc(n(R0), c(G0), 0.12 * e, 0, 4.4),
          t.stroke());
      }
    } else if (y.motif === 'key') {
      const G = [];
      for (let T = 0; T < 24; T++) {
        const j = (T / 24) * B0,
          q = ((T + 0.5) / 24) * B0,
          c0 = ((T + 1) / 24) * B0;
        G.push(
          w(j, D + 0.25),
          w(j, A - 0.25),
          w(q, A - 0.25),
          w(q, L),
          w((j + q) / 2, L),
          w((j + q) / 2, D + 0.25),
          w(c0, D + 0.25),
        );
      }
      ((t.lineCap = 'butt'),
        (t.lineJoin = 'miter'),
        S(G, 0.08, d(0.55)),
        (t.lineCap = 'round'),
        (t.lineJoin = 'round'));
    } else
      for (let G = 0; G < 16; G++) {
        const T = (G / 16) * B0,
          j = B0 / 16 / 2.3;
        ((t.strokeStyle = d(0.6)), (t.lineWidth = 0.07 * e), t.beginPath());
        for (const [q, c0] of [
          [T - j, D + 0.2],
          [T - j * 0.3, L],
          [T - j * 0.55, A - 0.15],
          [T + j * 0.1, L + 0.15],
          [T + j * 0.25, A - 0.05],
          [T + j * 0.6, L - 0.1],
          [T + j, D + 0.2],
        ]) {
          const [R0, G0] = w(q, c0);
          t.lineTo(n(R0), c(G0));
        }
        t.stroke();
      }
    for (let B = 0; B < 8; B++) {
      const G = (B / 8) * B0 + Math.PI / 8;
      S([w(G, 1.95), w(G, D - 0.2)], 0.08, d(0.5));
    }
    (I(1.72, 'rgba(30,34,42,0.85)'),
      g(1.72, 0.1, 0, B0, d(0.6)),
      t.save(),
      t.translate(u, i),
      t.rotate(-Math.PI / 4),
      (t.font = `bold ${Math.round(2.3 * e)}px ${Ke}`),
      (t.textAlign = 'center'),
      (t.textBaseline = 'middle'),
      (t.fillStyle = 'rgba(14,16,22,0.7)'),
      t.fillText(We[y.el].glyph, 0.06 * e, 0.1 * e),
      (t.fillStyle = d(0.95)),
      t.fillText(We[y.el].glyph, 0, 0),
      t.restore());
    for (let B = 0; B < 7; B++) {
      let G = h() * B0,
        T = 2.2 + h() * (p - 2.8),
        [j, q] = w(G, T),
        c0 = G + (h() - 0.5) * 1.4;
      const R0 = [[j, q]];
      for (let G0 = 0; G0 < 4; G0++)
        ((c0 += (h() - 0.5) * 1.1), (j += Math.cos(c0) * 0.38), (q += Math.sin(c0) * 0.38), R0.push([j, q]));
      S(R0, 0.035, 'rgba(22,26,34,0.7)');
    }
    for (let B = 0; B < 22; B++) {
      const G = Math.PI * 1.25 + (h() - 0.5) * Math.PI * 1.5,
        T = p + 0.15 + h() * 0.7,
        [j, q] = w(G, T),
        c0 = 0.3 + h() * 0.5;
      r(j, q, c0 * 1.6, c0 * 0.55, G + Math.PI / 2, 'rgba(236,242,250,0.92)');
    }
    for (let B = 0; B < 10; B++) {
      const G = h() * B0,
        [T, j] = w(G, p - 0.15 - h() * 0.5);
      r(T, j, 0.25 + h() * 0.3, 0.12, G + Math.PI / 2, 'rgba(226,234,246,0.75)');
    }
  }
}
function Os(t) {
  const {
      root: n,
      R: c,
      B: e,
      M: o,
      C: s,
      toon: l,
      solid: h,
      reserve: r,
      blob: b,
      mat4: M,
      matBetween: y,
      mergeGeos: a,
      boxGeo: x,
      roofGeo: m,
      cylY: d,
      glowWarm: p,
      onDetail: u,
      detail: i,
      ISLE: w,
      BRIDGE_ENDS: g,
      WATER: I,
      HERO_SPAWN: S,
      NPC: D,
      SHOPS: A,
      laneOK: L,
      occupied: B,
      fire: G,
      fires: T,
      ridgeTent: j,
      roundTent: q,
      teaStall: c0,
      barrel: R0,
      crate: G0,
      cart: k0,
      chevaux: $0,
      sandbags: et,
      makeBanner: ft,
      bannerTex: V0,
      textBoard: $,
      outlineThin: K,
      outlineMed: e0,
      canvasTex: v,
      makeCanvas: d0,
    } = t,
    x0 = st(4242),
    w0 = (C, V) => [w.x + Math.cos(C) * V, w.z + Math.sin(C) * V];
  for (const [C, V, z] of I) h(C, V, z);
  const P0 = (() => {
      const V = d0(256, 256),
        z = V.getContext('2d'),
        k = st(9091);
      ((z.fillStyle = 'rgb(176,176,176)'), z.fillRect(0, 0, 256, 256), (z.lineCap = 'round'));
      for (let O = 0; O < 70; O++) {
        const a0 = k() * 256,
          n0 = k() * 256,
          N = 14 + k() * 34,
          h0 = 1 + k() * 2.2,
          J = 200 + k() * 55;
        ((z.strokeStyle = `rgba(${J | 0},${J | 0},${J | 0},${0.5 + k() * 0.5})`), (z.lineWidth = h0));
        for (const Z of [-256, 0, 256])
          for (const s0 of [-256, 0, 256])
            (z.beginPath(),
              z.moveTo(a0 + Z - N / 2, n0 + s0),
              z.quadraticCurveTo(a0 + Z, n0 + s0 - 3 - k() * 2, a0 + Z + N / 2, n0 + s0),
              z.stroke());
      }
      for (let O = 0; O < 40; O++) {
        const a0 = k() * 256,
          n0 = k() * 256,
          N = 20 + k() * 40;
        ((z.strokeStyle = 'rgba(120,120,120,0.45)'), (z.lineWidth = 2 + k() * 2));
        for (const h0 of [-256, 0, 256])
          for (const J of [-256, 0, 256])
            (z.beginPath(),
              z.moveTo(a0 + h0 - N / 2, n0 + J),
              z.quadraticCurveTo(a0 + h0, n0 + J + 3, a0 + h0 + N / 2, n0 + J),
              z.stroke());
      }
      const P = v(V, !0);
      return ((P.anisotropy = 4), P);
    })(),
    F0 = (() => {
      const C = new Sn(w.r - 0.1, w.R + 0.1, 128, 6);
      (C.rotateX(-Math.PI / 2), C.translate(w.x, se, w.z));
      const V = C.attributes.position,
        z = C.attributes.uv,
        k = new Float32Array(V.count * 3),
        P = new jt(5214118),
        O = new jt(1060938),
        a0 = new jt();
      for (let N = 0; N < V.count; N++) {
        const h0 = V.getX(N),
          J = V.getZ(N),
          Z = Math.hypot(h0 - w.x, J - w.z),
          s0 = Math.min(1, Math.max(0, (Z - w.r) / (w.R - w.r)));
        (a0.copy(P).lerp(O, Math.pow(Math.sin(Math.PI * s0), 0.55)),
          (k[N * 3] = a0.r * 1.35),
          (k[N * 3 + 1] = a0.g * 1.35),
          (k[N * 3 + 2] = a0.b * 1.35),
          z.setXY(N, h0 / 9, J / 9));
      }
      C.setAttribute('color', new ao(k, 3));
      const n0 = new Vt(C, l(16777215, { map: P0, vertexColors: !0 }));
      return ((n0.name = 'lake'), (n0.receiveShadow = !0), n.add(n0), n0);
    })(),
    j0 = (() => {
      const V = { high: 26, mid: 18, low: 10 },
        z = (() => {
          const b0 = d0(256, 64),
            f0 = b0.getContext('2d'),
            M0 = st(4417);
          ((f0.fillStyle = '#000'), f0.fillRect(0, 0, 256, 64), (f0.lineCap = 'round'));
          for (let S0 = 0; S0 < 26; S0++) {
            const z0 = 64 * (0.25 + M0() * 0.5),
              v0 = 256 * (0.05 + M0() * 0.3),
              U0 = 256 * (0.6 + M0() * 0.35),
              nt = 60 + M0() * 120;
            ((f0.strokeStyle = `rgba(${nt | 0},${nt | 0},${nt | 0},${0.25 + M0() * 0.35})`),
              (f0.lineWidth = 3 + M0() * 9),
              f0.beginPath(),
              f0.moveTo(v0, z0),
              f0.bezierCurveTo(
                v0 + (U0 - v0) * 0.3,
                z0 - 6 + M0() * 12,
                v0 + (U0 - v0) * 0.7,
                z0 - 6 + M0() * 12,
                U0,
                z0 + (M0() - 0.5) * 8,
              ),
              f0.stroke());
          }
          const N0 = v(b0, !1);
          return ((N0.wrapS = Pn), N0);
        })(),
        k = new Float32Array(312),
        P = new Float32Array(208),
        O = new Float32Array(104),
        a0 = new Float32Array(208),
        n0 = [];
      for (let Z = 0; Z < 26; Z++) {
        let s0, b0, f0, M0;
        for (
          let p0 = 0;
          p0 < 30 &&
          ((s0 = x0() * B0),
          (b0 = w.r + 2.2 + x0() * (w.R - w.r - 4.4)),
          ([f0, M0] = w0(s0, b0)),
          !!g.some(([L0, D0]) => Yn(f0, M0, L0, D0) < 7.5));
          p0++
        );
        const N0 = -Math.sin(s0),
          S0 = Math.cos(s0),
          z0 = Math.cos(s0),
          v0 = Math.sin(s0),
          U0 = 4.5 + x0() * 4.5,
          nt = 1.1 + x0() * 0.9,
          dt = se + 0.18 + x0() * 0.2,
          mt = x0(),
          Y0 = x0();
        ([
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].forEach(([p0, L0], D0) => {
          const ut = Z * 4 + D0;
          (k.set(
            [f0 + (N0 * p0 * U0) / 2 + (z0 * L0 * nt) / 2, dt, M0 + (S0 * p0 * U0) / 2 + (v0 * L0 * nt) / 2],
            ut * 3,
          ),
            P.set([p0 > 0 ? 1 : 0, L0 > 0 ? 1 : 0], ut * 2),
            (O[ut] = mt + Y0 * 0.001 * D0),
            a0.set([N0, S0], ut * 2));
        }),
          n0.push(Z * 4, Z * 4 + 2, Z * 4 + 1, Z * 4, Z * 4 + 3, Z * 4 + 2));
      }
      const N = new Kt();
      (N.setAttribute('position', new ao(k, 3)),
        N.setAttribute('uv', new ao(P, 2)),
        N.setAttribute('aPhase', new ao(O, 1)),
        N.setAttribute('aDir', new ao(a0, 2)),
        N.setIndex(n0));
      const h0 = new Ze({
          uniforms: { uTime: { value: 0 }, uFocus: { value: new yt() }, uMap: { value: z } },
          vertexShader: `
        uniform float uTime; uniform vec3 uFocus;
        attribute float aPhase; attribute vec2 aDir; varying vec2 vUv; varying float vA; varying float vT;
        void main() {
          float t = fract(uTime * 0.045 + aPhase);
          vec3 p = position + vec3(aDir.x, 0.0, aDir.y) * (t * 3.0) + vec3(0.0, t * 0.9, 0.0);
          vUv = uv; vT = t;
          vA = smoothstep(0.0, 0.25, t) * (1.0 - smoothstep(0.55, 1.0, t)) * (1.0 - smoothstep(46.0, 66.0, length(p.xz - uFocus.xz)));
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
          fragmentShader: `
        uniform sampler2D uMap; uniform float uTime; varying vec2 vUv; varying float vA; varying float vT;
        void main() {
          // the streaks slide along the wisp and spread across it as it thins
          vec2 q = vec2(vUv.x * 0.8 + vT * 0.25, 0.5 + (vUv.y - 0.5) * (1.0 - vT * 0.35));
          float m = texture2D(uMap, q).r;
          float edge = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x) * smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.65, vUv.y);
          float a = m * edge * vA * 0.55;
          if (a < 0.006) discard;
          gl_FragColor = vec4(1.12, 1.17, 1.24, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
          transparent: !0,
          depthWrite: !1,
          side: Se,
        }),
        J = new Vt(N, h0);
      return (
        (J.frustumCulled = !1),
        (J.renderOrder = 9),
        (J.name = 'steam'),
        n.add(J),
        u.push((Z) => N.setDrawRange(0, (V[Z] || 26) * 6)),
        h0
      );
    })(),
    vt = new O0(0.2, 0.2, 0.5, 6);
  g.forEach(([C, V], z) => {
    const k = w.bridges[z].w,
      P = Math.hypot(V[0] - C[0], V[1] - C[1]),
      O = (V[0] - C[0]) / P,
      a0 = (V[1] - C[1]) / P,
      n0 = (C[0] + V[0]) / 2,
      N = (C[1] + V[1]) / 2,
      h0 = Math.atan2(-a0, O),
      J = M([n0, 0, N], [0, h0, 0]),
      Z = (S0, z0) => [n0 + O * S0 - a0 * z0, N + a0 * S0 + O * z0],
      s0 = z === 0,
      b0 = P + 2.4,
      f0 = k + 0.15;
    if (s0) {
      const S0 = Math.round(b0 / 0.62);
      for (let z0 = 0; z0 < S0; z0++) {
        const v0 = -b0 / 2 + (z0 + 0.5) * (b0 / S0);
        e.add(x(b0 / S0 - 0.06, 0.16, f0 * 2 - x0() * 0.2), o.vc, {
          parent: J,
          pos: [v0, -0.02, (x0() - 0.5) * 0.1],
          rot: [0, (x0() - 0.5) * 0.03, 0],
          color: z0 % 4 === 1 ? s.woodLight : z0 % 3 ? s.wood : 9069120,
          outline: !1,
        });
      }
      for (const z0 of [-1, 1])
        e.add(x(b0, 0.5, 0.34), o.vc, {
          parent: J,
          pos: [0, -0.22, z0 * (f0 + 0.1)],
          color: s.woodDark,
          outline: K,
        });
    } else {
      e.add(x(b0, 0.4, f0 * 2, 2.2), o.stone, { parent: J, pos: [0, -0.16, 0], outline: !1 });
      for (const S0 of [-1, 1])
        e.add(x(b0, 0.62, 0.42), o.vc, {
          parent: J,
          pos: [0, -0.2, S0 * (f0 + 0.14)],
          color: s.stoneDark,
          outline: K,
        });
      for (const S0 of [-1, 1])
        e.add(x(b0, 0.06, 0.36), o.vc, {
          parent: J,
          pos: [0, 0.07, S0 * (f0 - 0.2)],
          color: s.stoneLight,
          outline: !1,
          cast: !1,
          min: 'mid',
        });
    }
    for (const S0 of [-0.32, 0, 0.32]) {
      const z0 = S0 * P;
      e.add(x(1.3, 1.8, f0 * 2 + 0.9), o.vc, {
        parent: J,
        pos: [z0, -1.15, 0],
        color: s0 ? s.woodDark : s.stoneDark,
        outline: !1,
        cast: !1,
      });
      for (const v0 of [-1, 1])
        e.add(new O0(0.66, 0.66, 1.8, 3), o.vc, {
          parent: J,
          pos: [z0, -1.15, v0 * (f0 + 0.45)],
          rot: [0, v0 > 0 ? Math.PI / 2 : -Math.PI / 2, 0],
          color: s0 ? s.woodDark : s.stone,
          outline: !1,
          cast: !1,
        });
    }
    const M0 = [],
      N0 = Math.max(4, Math.round(P / 1.55));
    for (let S0 = 0; S0 <= N0; S0++) M0.push(-P / 2 + (S0 * P) / N0);
    for (const S0 of [-1, 1]) {
      const z0 = S0 * (f0 + 0.12);
      if (s0) {
        for (const v0 of M0)
          (e.add(d(0.12, 0.14, 6), o.vc, {
            parent: J,
            pos: [v0, 0.62, z0],
            scale: [1, 1.24, 1],
            color: s.red,
          }),
            e.add(new H0(0.14, 7, 5), o.vc, {
              parent: J,
              pos: [v0, 1.3, z0],
              color: s.gold,
              outline: !1,
              min: 'mid',
            }));
        for (const [v0, U0, nt] of [
          [1.08, 0.07, s.redDark],
          [0.55, 0.05, s.red],
        ])
          e.add(d(U0, U0, 5), o.vc, {
            parent: J,
            matrix: y([-P / 2, v0, z0], [P / 2, v0, z0]),
            color: nt,
            outline: v0 > 1 ? K : !1,
          });
      } else {
        for (const v0 of M0)
          (e.add(x(0.28, 1, 0.28), o.vc, { parent: J, pos: [v0, 0.5, z0], color: s.ivory }),
            e.add(new H0(0.15, 7, 5), o.vc, {
              parent: J,
              pos: [v0, 1.08, z0],
              scale: [1, 1.3, 1],
              color: z === 2 ? s.gold : 3118200,
              outline: !1,
            }));
        (e.add(x(P, 0.12, 0.18), o.vc, { parent: J, pos: [0, 0.86, z0], color: s.stoneLight, outline: K }),
          e.add(x(P, 0.1, 0.2), o.vc, { parent: J, pos: [0, 0.14, z0], color: s.stoneLight, outline: !1 }));
        for (let v0 = 0; v0 < M0.length - 1; v0++) {
          const U0 = (M0[v0] + M0[v0 + 1]) / 2,
            nt = M0[v0 + 1] - M0[v0] - 0.34;
          (e.add(x(nt, 0.6, 0.07), o.vc, {
            parent: J,
            pos: [U0, 0.5, z0],
            color: 14870250,
            outline: !1,
            min: 'mid',
          }),
            e.add(x(0.3, 0.3, 0.09), o.vc, {
              parent: J,
              pos: [U0, 0.5, z0],
              rot: [0, 0, Math.PI / 4],
              color: 3118200,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
        }
      }
    }
    for (const S0 of [-1, 1])
      for (const z0 of [-1, 1]) {
        const v0 = S0 * (P / 2 + 0.9),
          U0 = z0 * (f0 + 0.85),
          [nt, dt] = Z(v0, U0);
        if (L(nt, dt, 0.4)) {
          (e.add(x(0.42, 1.7, 0.42), o.vc, { parent: J, pos: [v0, 0.85, U0], color: s.stone }),
            e.add(x(0.62, 0.12, 0.62), o.vc, {
              parent: J,
              pos: [v0, 1.76, U0],
              color: s.stoneDark,
              outline: !1,
            }),
            e.add(vt, p, { parent: J, pos: [v0, 2.08, U0], outline: !1, cast: !1 }));
          for (const [mt, Y0] of [
            [-0.2, -0.2],
            [0.2, -0.2],
            [-0.2, 0.2],
            [0.2, 0.2],
          ])
            e.add(x(0.07, 0.5, 0.07), o.vc, {
              parent: J,
              pos: [v0 + mt, 2.08, U0 + Y0],
              color: s.red,
              outline: !1,
              min: 'mid',
            });
          (e.add(new ot(0.5, 0.36, 4), o.vc, {
            parent: J,
            pos: [v0, 2.5, U0],
            rot: [0, Math.PI / 4, 0],
            color: s.teal,
          }),
            e.add(new H0(0.08, 6, 4), o.vc, { parent: J, pos: [v0, 2.72, U0], color: s.gold, outline: !1 }),
            h(nt, dt, 0.4),
            b(nt, dt, 0.5, 2.6));
        }
      }
    if (z === 2) {
      const S0 = -P / 2 - 1.6,
        z0 = f0 + 1.15,
        v0 = 5.3;
      if ([-1, 1].every((nt) => L(...Z(S0, nt * z0), 0.42))) {
        for (const mt of [-1, 1]) {
          (e.add(d(0.3, 0.34, 10), o.vc, {
            parent: J,
            pos: [S0, v0 / 2, mt * z0],
            scale: [1, v0, 1],
            color: s.red,
          }),
            e.add(x(0.9, 0.6, 0.9), o.vc, { parent: J, pos: [S0, 0.3, mt * z0], color: s.stoneDark }));
          const [Y0, p0] = Z(S0, mt * z0);
          (h(Y0, p0, 0.45), b(Y0, p0, 0.6, v0));
        }
        (e.add(x(0.36, 0.46, z0 * 2 + 1), o.vc, { parent: J, pos: [S0, v0 - 0.55, 0], color: s.red }),
          e.add(x(0.42, 0.3, z0 * 2 + 0.6), o.vc, {
            parent: J,
            pos: [S0, v0 - 0.05, 0],
            color: s.bracket,
            outline: !1,
          }));
        const nt = m(z0 * 2 + 2.2, 1.7, 0.95, 0.5, 0.2, 2, 6, 3);
        e.add(nt.geo, o.roof, {
          parent: M([0, 0, 0], [0, Math.PI / 2, 0]).premultiply(J),
          pos: [0, v0 + 0.1, S0],
          outline: e0,
          lo: () => m(z0 * 2 + 2.2, 1.7, 0.95, 0.5, 0.2, 2, 4, 2).geo,
        });
        for (const mt of nt.corners)
          e.add(new ot(0.08, 0.38, 5), o.vc, {
            parent: M([0, 0, 0], [0, Math.PI / 2, 0]).premultiply(J),
            pos: [mt[0], v0 + 0.1 + mt[1] + 0.1, S0 + mt[2]],
            rot: [Math.sign(mt[2]) * 0.6, 0, -Math.sign(mt[0]) * 0.6],
            color: s.gold,
            outline: !1,
          });
        const dt = $(
          256,
          96,
          '#1f2e58',
          '#d8ae4a',
          '#ecc764',
          '天池',
          'bold 64px "Kaiti SC", STKaiti, "Songti SC", serif',
          { bw: 6, dy: 4 },
        );
        (e.add(x(0.12, 0.86, 2), o.vc, {
          parent: J,
          pos: [S0 + 0.2, v0 - 1.25, 0],
          color: s.gold,
          outline: !1,
        }),
          e.add(new xo(1.86, 0.72), l(16777215, { map: dt }), {
            parent: M([0, 0, 0], [0, Math.PI / 2, 0]).premultiply(J),
            pos: [0, v0 - 1.25, S0 + 0.27],
            outline: !1,
            cast: !1,
            chunk: '0,0',
          }));
      }
    }
    (b(n0, N, P / 2 + 1, 0.4), r(...C, k + 2.5), r(...V, k + 2.5));
  });
  const Bt = [[S.x, S.z], ...Object.values(D)],
    Ft = A.flatMap((C) => {
      const V = ge[0] - C.x,
        z = ge[1] - C.z,
        k = Math.hypot(V, z) || 1,
        P = V / k,
        O = z / k;
      return [
        [C.x, C.z, 1.2],
        [C.x + P * 1.6, C.z + O * 1.6, 1.4],
        C.id === 'book' ? [C.x - 2.4, 2.6, 2.6] : [C.x - P * 1.9, C.z - O * 1.9, 3.6],
      ];
    }),
    to = [],
    f = (C, V, z, k = '') => {
      const P =
        L(C, V, z, 0.1) &&
        Bt.every(([O, a0]) => Math.hypot(C - O, V - a0) > z + 1.2) &&
        Ft.every(([O, a0, n0]) => Math.hypot(C - O, V - a0) > z + n0) &&
        t.circles.every((O) => Math.hypot(C - O.x, V - O.z) > z + O.r + 0.1);
      return (!P && k && to.push(`${k} ${C.toFixed(1)},${V.toFixed(1)}`), P);
    };
  {
    const [C, V] = so.fire;
    {
      const [z, k] = D.teaLady,
        P = Math.PI / 4,
        O = Math.cos(P),
        a0 = Math.sin(P),
        n0 = z - (0.5 * O - 1.06 * a0),
        N = k - (-0.5 * a0 - 1.06 * O);
      c0(n0, N, P);
    }
    if (f(C, V, 1.2, 'fire')) {
      T.push(G(C, V, 1, 9));
      for (const [z, k] of so.benches) {
        const P = C + Math.cos(z) * 2.6,
          O = V + Math.sin(z) * 2.6;
        f(P, O, 0.7, 'bench') &&
          (e.add(d(0.28, 0.28, 8), o.vc, {
            matrix: y(
              [P - (Math.sin(z) * k) / 2, 0.28, O + (Math.cos(z) * k) / 2],
              [P + (Math.sin(z) * k) / 2, 0.28, O - (Math.cos(z) * k) / 2],
            ),
            color: s.wood,
          }),
          h(P, O, 0.7));
      }
    }
    for (const [z, k] of so.ridgeTents) {
      const P = Math.atan2(C - z, V - k),
        O = Math.sin(P),
        a0 = Math.cos(P);
      [-1.3, 0, 1.3].every((n0) => f(z + O * n0, k + a0 * n0, 1.75, 'ridge tent')) && j(z, k, P);
    }
    for (const [z, k, P] of so.roundTents)
      f(z, k, P + 0.3, 'round tent') && q(z, k, Math.atan2(C - z, V - k), P, s.cloth, 9083534, !0);
    for (const [z, k, P, O] of so.crates) f(z, k, P * 0.68, 'crate') && G0(z, k, P, O);
    for (const [z, k, P] of so.barrels) f(z, k, 0.5 * P, 'barrel') && R0(z, k, P);
    for (const [z, k] of so.sacks)
      f(z + 0.2, k + 0.1, 0.55, 'sacks') &&
        (e.add(new H0(0.42, 10, 8), o.vc, { pos: [z, 0.3, k], scale: [1, 0.75, 0.8], color: s.cloth }),
        e.add(new H0(0.36, 9, 7), o.vc, {
          pos: [z + 0.5, 0.26, k + 0.25],
          rot: [0, 0.8, 0],
          scale: [1, 0.7, 0.8],
          color: 12560253,
          min: 'mid',
        }),
        h(z + 0.2, k + 0.1, 0.55));
    {
      const [z, k] = so.banner;
      if (f(z, k, 0.35, 'banner')) {
        (e.add(d(0.13, 0.17, 6), o.vc, { pos: [z, 4, k], scale: [1, 8, 1], color: s.redDark }),
          e.add(new ot(0.2, 0.5, 6), o.vc, { pos: [z, 8.25, k], color: s.gold }),
          e.add(d(0.05, 0.05, 5), o.vc, {
            matrix: y([z, 7.6, k], [z + 1.6, 7.6, k - 1.6]),
            color: s.woodDark,
          }),
          e.add(d(0.3, 0.38, 7), o.vc, { pos: [z, 0.2, k], scale: [1, 0.4, 1], color: s.stoneDark }));
        const P = t.standard ? null : V0('#1f7a62', '#e2b040', '#f4e2a0', '白', !0),
          O = ft(P, 1.6, t.standard ? 4.8 : 3.8, 1, [z, 7.55, k], 7.7, t.standard);
        ((O.rotation.y = Math.PI / 4), h(z, k, 0.35), b(z, k, 0.5, 8));
      }
    }
    g.forEach(([z, k], P) => {
      const O = Math.hypot(k[0] - z[0], k[1] - z[1]),
        a0 = (k[0] - z[0]) / O,
        n0 = (k[1] - z[1]) / O;
      for (const N of [-1, 1]) {
        let h0 = !1;
        for (const J of [3.2, 2.4, 4.2, 5.2])
          for (const Z of [6.4, 7.2, 5.8, 8]) {
            const s0 = z[0] - a0 * J - n0 * N * Z,
              b0 = z[1] - n0 * J + a0 * N * Z;
            h0 ||
              !f(s0, b0, 1.2) ||
              Qn(w, s0, b0, 1.8) ||
              ($0(s0, b0, Math.atan2(-n0, a0), 2.4, !0), (h0 = !0));
          }
      }
    });
  }
  to.length && globalThis.__TB_DEBUG && console.log('[camp] skipped:', to.join('; '));
  let U = 0;
  return {
    update(C, V, z) {
      ((j0.uniforms.uTime.value = V),
        z && j0.uniforms.uFocus.value.copy(z),
        (U = V),
        P0.offset.set((U * 0.011) % 1, (U * 0.006) % 1));
    },
    water: F0,
  };
}
const Yn = (t, n, [c, e], [o, s]) => {
    const l = o - c,
      h = s - e,
      r = l * l + h * h,
      b = r ? Math.max(0, Math.min(1, ((t - c) * l + (n - e) * h) / r)) : 0;
    return Math.hypot(c + l * b - t, e + h * b - n);
  },
  Qn = (t, n, c, e) => {
    const o = Math.hypot(n - t.x, c - t.z);
    return o > t.r - e && o < t.R + e;
  },
  ue = ['high', 'mid', 'low'],
  Jn = {
    high: { thin: 0.02, med: 0.045, cast: !0, seg: 1, roof: [12, 5], roofB: [4, 2], keep: 2, chunks: !0 },
    mid: { thin: 0, med: 0.045, cast: !0, seg: 0.6, roof: [7, 3], roofB: [4, 2], keep: 1, chunks: !0 },
    low: { thin: 0, med: 0, cast: !1, seg: 0.5, roof: [5, 2], roofB: [4, 1], keep: 0, chunks: !1 },
  },
  Kn = new jt(2824980),
  en = '"Kaiti SC", STKaiti, "Songti SC", "Noto Serif CJK SC", serif',
  _ = {
    granite: 9410207,
    graniteDark: 7041660,
    graniteLight: 11120825,
    plaster: 8745577,
    plasterDark: 6443081,
    brick: 6775135,
    cream: 10657172,
    red: 8007465,
    redDark: 5579295,
    lacquer: 2496271,
    lacquerHi: 4400669,
    gold: 9402956,
    goldDark: 6575414,
    jade: 3954258,
    jadeDark: 3098435,
    jadeEdge: 2110257,
    bracket: 3426383,
    bracketDark: 2438459,
    snow: 15791610,
    snowShade: 14016232,
    ice: 13031398,
    frost: 13226973,
    statue: 8357261,
    statueDark: 5922920,
    bronze: 4870726,
    bronzeDark: 3159855,
    dark: 1182988,
    passage: 2235419,
    pine: 2836036,
    pineDark: 2045494,
    trunk: 3812390,
    blossom: 11569302,
    rock: 7568264,
    rockDark: 5857646,
    wood: 10187081,
    char: 2760732,
    soot: 1971730,
    ember: 16747066,
  },
  he = {
    west: { name: '南門', beast: 'crane', glyph: '鶴', banner: 0, main: !1 },
    main: { name: '山門', beast: 'tiger', glyph: '虎', banner: 1, main: !0 },
    east: { name: '東門', beast: 'tortoise', glyph: '龜', banner: 2, main: !1 },
  },
  je = {
    side: {
      DW: 2.2,
      DH: 3.8,
      BW: 4.6,
      BD: 3.8,
      PL: 0.45,
      H1: 6.4,
      R1: 1.5,
      UH: 1.8,
      R2: 2,
      pole: 8.6,
      banner: [0.95, 4.2],
      board: [2.3, 0.95],
    },
    main: {
      DW: 2.7,
      DH: 4.6,
      BW: 6,
      BD: 4.4,
      PL: 0.55,
      H1: 7.5,
      R1: 1.8,
      UH: 2.3,
      R2: 2.6,
      pole: 10.2,
      banner: [1.1, 5],
      board: [3, 1.1],
    },
  },
  Ee = (t) => t.PL + t.DH + 0.42 + t.board[1] / 2,
  pe = new jt(13884904),
  ts = 0.32,
  ht = 0.35,
  Do = 0.12,
  Lo = [-42, -42],
  uo = [
    { r: 35, y: 2 },
    { r: 24, y: 5 },
    { r: 13, y: 8.4 },
  ],
  ye = [
    { x: -16.6, z: -2.2, kind: 'drum' },
    { x: -2.2, z: -16.6, kind: 'bell' },
  ],
  Bo = 2.7,
  Le = (t, n) => ye.some((c) => Math.abs(t - c.x) < Bo && Math.abs(n - c.z) < Bo),
  Wo = (t, n, c) => t + (n - t) * c,
  me = (t, n, c) => (t < n ? n : t > c ? c : t),
  os = (t) => t * t * (3 - 2 * t);
function Zo(t, n, c) {
  let e = Math.imul(t | 0, 374761393) + Math.imul(n | 0, 668265263) + Math.imul(c | 0, 2147483587);
  return ((e = Math.imul(e ^ (e >>> 13), 1274126177)), ((e ^ (e >>> 16)) >>> 0) / 4294967296);
}
const fe = new yt(0, 1, 0),
  So = new yt(),
  es = new yt(),
  zo = new Pe(),
  _e = new In(),
  Fo = new yt(),
  Ne = new Map();
function Dt(t) {
  let n = Ne.get(t);
  return (n || Ne.set(t, (n = new jt(t))), n);
}
function X0(t, n, c) {
  return (
    _e.set(n ? n[0] : 0, n ? n[1] : 0, n ? n[2] : 0, (n && n[3]) || 'XYZ'),
    zo.setFromEuler(_e),
    c === void 0 ? Fo.set(1, 1, 1) : typeof c == 'number' ? Fo.setScalar(c) : Fo.set(c[0], c[1], c[2]),
    new ro().compose(So.set(t ? t[0] : 0, t ? t[1] : 0, t ? t[2] : 0), zo, Fo)
  );
}
function Xo(t, n, c = 1) {
  So.set(n[0] - t[0], n[1] - t[1], n[2] - t[2]);
  const e = So.length();
  return (
    So.divideScalar(e),
    zo.setFromUnitVectors(fe, So),
    Fo.set(c, e, c),
    new ro().compose(es.set((t[0] + n[0]) / 2, (t[1] + n[1]) / 2, (t[2] + n[2]) / 2), zo, Fo)
  );
}
function bo(t, n, c, e, o) {
  return new ro().compose(new yt(t, n, c), new Pe().setFromAxisAngle(fe, Math.atan2(e, o)), new yt(1, 1, 1));
}
function ns(t) {
  for (const n in t.attributes) {
    const c = t.attributes[n],
      e = c.itemSize,
      o = c.array;
    for (let s = 0; s < c.count; s += 3)
      for (let l = 0; l < e; l++) {
        const h = (s + 1) * e + l,
          r = (s + 2) * e + l,
          b = o[h];
        ((o[h] = o[r]), (o[r] = b));
      }
  }
}
const g0 = new Ct(1, 1, 1);
g0.userData.occ = { box: !0 };
const No = new xo(1, 1),
  Ue = new Map(),
  ae = new Map(),
  Oe = new Map(),
  He = new Map(),
  pt = (t) => {
    let n = Ue.get(t);
    return (n || (Ue.set(t, (n = new O0(1, 1, 1, t))), (n.userData.occ = { cyl: Math.cos(Math.PI / t) })), n);
  },
  io = (t) => {
    let n = ae.get(t);
    return (n || ae.set(t, (n = new ot(1, 1, t))), n);
  },
  ke = (t) => {
    let n = ae.get(-t);
    return (n || ae.set(-t, (n = new ot(1, 1, t, 1, !0))), n);
  },
  Wt = (t, n) => {
    const c = t * 100 + n;
    let e = Oe.get(c);
    return (
      e ||
        (Oe.set(c, (e = new H0(1, t, n))),
        (e.userData.occ = { sph: Math.cos(Math.PI / t) * Math.cos(Math.PI / n) })),
      e
    );
  },
  yo = (t) => {
    let n = He.get(t);
    return (n || He.set(t, (n = new Ro(1, t))), n);
  },
  ss = new O0(1, 1, 1, 4, 1, !0),
  as = new Je(1, 0),
  _o = new Ye(1, 0),
  It =
    (t, n = 0.6) =>
    (c, e, o, s, l, h, r, b) =>
      b.copy(Dt(l > n ? _.snow : t)),
  rs = (t, n) => (c, e, o, s, l, h, r, b) => b.copy(Dt(e > n && l > 0.2 ? _.snow : t));
function qo(t, n) {
  const c = [];
  let e = 0,
    o = 0;
  for (const a of t) {
    const x = a.g.index ? a.g.toNonIndexed() : a.g.clone();
    (x.applyMatrix4(a.m),
      a.m.determinant() < 0 && ns(x),
      (a.flat || !x.attributes.normal) && (x.deleteAttribute('normal'), x.computeVertexNormals()));
    const m = x.attributes.position.count;
    (c.push({ g: x, it: a, n: m, o: 0 }), (e += m), n && a.ol > 0 && (o += m));
  }
  const s = e + o,
    l = new Float32Array(s * 3),
    h = new Float32Array(s * 3),
    r = new Float32Array(s * 3),
    b = new Float32Array(s);
  let M = 0;
  const y = new jt();
  for (const a of c) {
    const { g: x, it: m, n: d } = a,
      p = x.attributes.position.array;
    if ((l.set(p, M * 3), h.set(x.attributes.normal.array, M * 3), m.f))
      for (let u = 0; u < d; u += 3) {
        const i = u * 3,
          w = (p[i] + p[i + 3] + p[i + 6]) / 3,
          g = (p[i + 1] + p[i + 4] + p[i + 7]) / 3,
          I = (p[i + 2] + p[i + 5] + p[i + 8]) / 3,
          S = p[i + 3] - p[i],
          D = p[i + 4] - p[i + 1],
          A = p[i + 5] - p[i + 2],
          L = p[i + 6] - p[i],
          B = p[i + 7] - p[i + 1],
          G = p[i + 8] - p[i + 2];
        let T = D * G - A * B,
          j = A * L - S * G,
          q = S * B - D * L;
        const c0 = Math.hypot(T, j, q) || 1;
        (y.copy(Dt(m.c !== void 0 ? m.c : 16777215)), m.f(w, g, I, T / c0, j / c0, q / c0, u / 3, y));
        for (let R0 = 0; R0 < 3; R0++) {
          const G0 = (M + u + R0) * 3;
          ((r[G0] = y.r), (r[G0 + 1] = y.g), (r[G0 + 2] = y.b));
        }
      }
    else if (m.c === void 0 && x.attributes.color) r.set(x.attributes.color.array, M * 3);
    else {
      const u = m.c === void 0 ? Dt(16777215) : typeof m.c == 'number' ? Dt(m.c) : m.c;
      for (let i = 0; i < d; i++) {
        const w = (M + i) * 3;
        ((r[w] = u.r), (r[w + 1] = u.g), (r[w + 2] = u.b));
      }
    }
    if (m.haze)
      for (let u = M * 3; u < (M + d) * 3; u += 3)
        ((r[u] += (pe.r - r[u]) * m.haze),
          (r[u + 1] += (pe.g - r[u + 1]) * m.haze),
          (r[u + 2] += (pe.b - r[u + 2]) * m.haze));
    ((a.o = M), (M += d));
  }
  if (n) {
    for (const a of c)
      if (a.it.ol > 0) {
        const x = a.it.ol;
        for (let m = 0; m < a.n; m += 3)
          for (let d = 0; d < 3; d++) {
            const p = (a.o + m + (d === 0 ? 0 : 3 - d)) * 3,
              u = (M + m + d) * 3,
              i = h[p],
              w = h[p + 1],
              g = h[p + 2],
              I = Math.hypot(i, w, g) || 1;
            ((l[u] = l[p] + (i / I) * x),
              (l[u + 1] = l[p + 1] + (w / I) * x),
              (l[u + 2] = l[p + 2] + (g / I) * x),
              (h[u] = i / I),
              (h[u + 1] = w / I),
              (h[u + 2] = g / I));
          }
        M += a.n;
      }
  }
  b.fill(2, e);
  for (const a of c) a.g.dispose();
  return {
    pos: l,
    nor: h,
    col: r,
    flag: b,
    nb: e,
    n: s,
    parts: c.map((a) => ({ o: a.o, n: a.n, it: a.it })),
  };
}
const xe = new yt(22, 26, 22).normalize(),
  be = new yt(-20, 35, 12).normalize(),
  cs = [0.2, 0.35, 0.5, 0.7].map(
    (t) => new yt(Math.cos(t) * Math.SQRT1_2, Math.sin(t), Math.cos(t) * Math.SQRT1_2),
  ),
  qe = [-7, -7],
  ls = 8.5,
  is = -0.6,
  fs = -0.72;
function nn(t, n, c, e, o) {
  if (t * xe.x + n * xe.y + c * xe.z > is) return !0;
  if (Math.hypot(e - qe[0], o - qe[1]) > ls) return !1;
  for (const s of cs) if (t * s.x + n * s.y + c * s.z > fs) return !0;
  return !1;
}
function ds(t, n) {
  t.boundingBox || t.computeBoundingBox();
  const c = t.boundingBox,
    e = n.elements,
    o = Math.hypot(e[0], e[1], e[2]),
    s = Math.hypot(e[4], e[5], e[6]),
    l = Math.hypot(e[8], e[9], e[10]);
  return [(c.max.x - c.min.x) * o, (c.max.y - c.min.y) * s, (c.max.z - c.min.z) * l].sort((h, r) => h - r);
}
function us(t) {
  if (t.cast !== void 0) return t.cast;
  const [n, c, e] = ds(t.g, t.m);
  return n >= 0.15 && c >= 0.35 && e >= 1.2;
}
const hs = (t) => t.nb,
  Co = { snow: null, shade: null, frost: null };
function ps(t) {
  Co.snow || ((Co.snow = Dt(_.snow)), (Co.shade = Dt(_.snowShade)), (Co.frost = Dt(_.frost)));
  const { pos: n, col: c, nb: e } = t,
    o = Co.snow,
    s = Co.shade,
    l = Co.frost;
  let h = 0;
  for (let r = 0; r * 3 < e; r++) {
    for (; h < t.parts.length - 1 && r * 3 >= t.parts[h].o + t.parts[h].n;) h++;
    if (t.parts[h].it.wx === !1) continue;
    const b = r * 9,
      M = n[b + 3] - n[b],
      y = n[b + 4] - n[b + 1],
      a = n[b + 5] - n[b + 2],
      x = n[b + 6] - n[b],
      m = n[b + 7] - n[b + 1],
      d = n[b + 8] - n[b + 2];
    let p = y * d - a * m,
      u = a * x - M * d,
      i = M * m - y * x;
    const w = Math.hypot(p, u, i);
    if (w < 1e-12) continue;
    if (((p /= w), (u /= w), (i /= w), u > 0.55)) {
      const A = u > 0.8 ? 0 : 0.5;
      for (let L = 0; L < 3; L++) {
        const B = b + L * 3;
        ((c[B] = o.r + (s.r - o.r) * A),
          (c[B + 1] = o.g + (s.g - o.g) * A),
          (c[B + 2] = o.b + (s.b - o.b) * A));
      }
      continue;
    }
    const g = Math.abs(u) < 0.55 && i < -0.3 ? Math.min(1, (-i - 0.3) * 1.6) * 0.7 : 0,
      I = Math.min(n[b + 1], n[b + 4], n[b + 7]),
      S = Math.max(n[b + 1], n[b + 4], n[b + 7]),
      D = Math.abs(u) < 0.3 && S - I > 0.6;
    for (let A = 0; A < 3; A++) {
      const L = b + A * 3;
      let B = c[L],
        G = c[L + 1],
        T = c[L + 2];
      if (D) {
        const j = (n[L + 1] - I) / (S - I),
          q = 0.8 + 0.2 * Math.min(1, j * 2.2),
          c0 = (0.22 * Math.max(0, j - 0.55)) / 0.45;
        ((B = B * q + (l.r - B * q) * c0),
          (G = G * q + (l.g - G * q) * c0),
          (T = T * q + (l.b - T * q) * c0));
      }
      (g && ((B += (s.r - B) * g), (G += (s.g - G) * g), (T += (s.b - T) * g)),
        (c[L] = B),
        (c[L + 1] = G),
        (c[L + 2] = T));
    }
  }
}
function sn(t) {
  const c = new Map(),
    e = new ro(),
    o = new yt();
  for (const r of t) {
    const b = r.it.g.userData.occ;
    if (!b) continue;
    const M = r.it.m;
    e.copy(M).invert();
    let y = 1 / 0,
      a = -1 / 0,
      x = 1 / 0,
      m = -1 / 0;
    for (let i = 0; i < 8; i++)
      (o.set(i & 1 ? 0.5 : -0.5, i & 2 ? 0.5 : -0.5, i & 4 ? 0.5 : -0.5).applyMatrix4(M),
        (y = Math.min(y, o.x)),
        (a = Math.max(a, o.x)),
        (x = Math.min(x, o.z)),
        (m = Math.max(m, o.z)));
    const d = M.elements,
      p = [Math.hypot(d[0], d[1], d[2]), Math.hypot(d[4], d[5], d[6]), Math.hypot(d[8], d[9], d[10])],
      u = { inv: e.elements.slice(), tol: p.map((i) => 0.004 / i), occ: b };
    for (let i = Math.floor(y / 2); i <= Math.floor(a / 2); i++)
      for (let w = Math.floor(x / 2); w <= Math.floor(m / 2); w++) {
        const g = i * 4096 + w;
        let I = c.get(g);
        (I || c.set(g, (I = [])), I.push(u));
      }
  }
  const s = (r, b, M, y, a) => {
      const x = r.inv;
      ((a[0] = x[0] * b + x[4] * M + x[8] * y + x[12]),
        (a[1] = x[1] * b + x[5] * M + x[9] * y + x[13]),
        (a[2] = x[2] * b + x[6] * M + x[10] * y + x[14]));
    },
    l = [0, 0, 0],
    h = (r, b) => {
      const M = r.occ,
        [y, a, x] = r.tol,
        [m, d, p] = l;
      return M.box
        ? Math.abs(m) <= 0.5 + y * b && Math.abs(d) <= 0.5 + a * b && Math.abs(p) <= 0.5 + x * b
        : M.cyl
          ? Math.abs(d) <= 0.5 + a * b && Math.hypot(m, p) <= M.cyl + Math.max(y, x) * b
          : Math.hypot(m, d, p) <= M.sph + Math.max(y, a, x) * b;
    };
  return (r, b) => {
    const M = (r[b] + r[b + 3] + r[b + 6]) / 3,
      y = (r[b + 1] + r[b + 4] + r[b + 7]) / 3,
      a = (r[b + 2] + r[b + 5] + r[b + 8]) / 3,
      x = c.get(Math.floor(M / 2) * 4096 + Math.floor(a / 2));
    if (!x) return !1;
    t: for (const m of x)
      if ((s(m, M, y, a, l), !!h(m, -1))) {
        for (let d = 0; d < 9; d += 3)
          if ((s(m, r[b + d], r[b + d + 1], r[b + d + 2], l), !h(m, 1))) continue t;
        return !0;
      }
    return !1;
  };
}
function ve(t, n = null, c = !0) {
  const { pos: e, n: o } = t,
    s = new Uint8Array(o / 3),
    l = new yt(),
    h = new yt(),
    r = new yt(),
    b = t.parts ? sn(t.parts) : () => !1;
  let M = 0;
  for (let x = 0; x < o / 3; x++) {
    if (b(e, x * 9)) continue;
    if (!c) {
      ((s[x] = 1), (M += 3));
      continue;
    }
    (l.fromArray(e, x * 9),
      h.fromArray(e, x * 9 + 3),
      r.fromArray(e, x * 9 + 6),
      n && (l.applyMatrix4(n), h.applyMatrix4(n), r.applyMatrix4(n)),
      h.sub(l),
      r.sub(l));
    const m = l.x + (h.x + r.x) / 3,
      d = l.z + (h.z + r.z) / 3;
    h.cross(r);
    const p = h.length();
    p < 1e-9 || (h.divideScalar(p), nn(h.x, h.y, h.z, m, d) && ((s[x] = 1), (M += 3)));
  }
  const y = {
    pos: new Float32Array(M * 3),
    nor: new Float32Array(M * 3),
    col: new Float32Array(M * 3),
    flag: new Float32Array(M),
    nb: M,
    n: M,
  };
  let a = 0;
  for (let x = 0; x < o / 3; x++)
    if (s[x]) {
      const m = x * 3;
      (y.pos.set(t.pos.subarray(m * 3, m * 3 + 9), a * 3),
        y.nor.set(t.nor.subarray(m * 3, m * 3 + 9), a * 3),
        y.col.set(t.col.subarray(m * 3, m * 3 + 9), a * 3),
        y.flag.set(t.flag.subarray(m, m + 3), a),
        (a += 3));
    }
  return y;
}
function ms(t, n, c, e = null) {
  const o = qo(t, n);
  ps(o);
  let s = 0,
    l = hs(o);
  const h = (D) => {
      for (; s < o.parts.length && (o.parts[s].it.ol <= 0 || D >= l + o.parts[s].n);)
        (o.parts[s].it.ol > 0 && (l += o.parts[s].n), s++);
      return Math.min(s, o.parts.length - 1);
    },
    { pos: r, nor: b, col: M, flag: y, nb: a, n: x } = o,
    m = new Uint8Array(o.parts.length);
  c &&
    o.parts.forEach((D, A) => {
      m[A] = D.it.cast !== !1 && us(D.it) ? 1 : 0;
    });
  const d = new Int8Array(x / 3),
    p = sn(o.parts);
  let u = 0;
  for (let D = 0; D < x / 3; D++) {
    const A = D * 9,
      L = r[A + 3] - r[A],
      B = r[A + 4] - r[A + 1],
      G = r[A + 5] - r[A + 2],
      T = r[A + 6] - r[A],
      j = r[A + 7] - r[A + 1],
      q = r[A + 8] - r[A + 2];
    let c0 = B * q - G * j,
      R0 = G * T - L * q,
      G0 = L * j - B * T;
    const k0 = Math.hypot(c0, R0, G0);
    if (k0 < 1e-9) {
      d[D] = -1;
      continue;
    }
    ((c0 /= k0), (R0 /= k0), (G0 /= k0));
    const $0 =
      nn(c0, R0, G0, (r[A] + r[A + 3] + r[A + 6]) / 3, (r[A + 2] + r[A + 5] + r[A + 8]) / 3) && !p(r, A);
    let et = !1;
    if (D * 3 < a) {
      for (; u < o.parts.length - 1 && D * 3 >= o.parts[u].o + o.parts[u].n;) u++;
      et = m[u] === 1 && c0 * be.x + R0 * be.y + G0 * be.z < 0.02;
    }
    if (((d[D] = et ? ($0 ? 1 : 0) : $0 ? 2 : -1), e && d[D] >= 1)) {
      const ft = o.parts[D * 3 < a ? u : h(D * 3)].it.sec;
      e[ft] = (e[ft] || 0) + 1;
    }
  }
  const i = [0, 0, 0];
  for (let D = 0; D < d.length; D++) d[D] >= 0 && (i[d[D]] += 3);
  const w = i[0] + i[1] + i[2],
    g = {
      pos: new Float32Array(w * 3),
      nor: new Float32Array(w * 3),
      col: new Float32Array(w * 3),
      flag: new Float32Array(w),
    },
    I = [0, i[0], i[0] + i[1]];
  for (let D = 0; D < d.length; D++) {
    const A = d[D];
    if (A < 0) continue;
    const L = I[A],
      B = D * 3;
    (g.pos.set(r.subarray(B * 3, B * 3 + 9), L * 3),
      g.nor.set(b.subarray(B * 3, B * 3 + 9), L * 3),
      g.col.set(M.subarray(B * 3, B * 3 + 9), L * 3),
      g.flag.set(y.subarray(B, B + 3), L),
      (I[A] += 3));
  }
  const S = re(g);
  return (
    S.setDrawRange(i[0], i[1] + i[2]),
    {
      geo: S,
      castCount: i[0] + i[1],
      start: i[0],
      stats: { all: x / 3, color: (i[1] + i[2]) / 3, shadow: (i[0] + i[1]) / 3 },
    }
  );
}
function re(t) {
  const n = new Kt();
  return (
    n.setAttribute('position', new ao(t.pos, 3)),
    n.setAttribute('normal', new ao(t.nor, 3)),
    n.setAttribute('color', new ao(t.col, 3)),
    n.setAttribute('flag', new ao(t.flag, 1)),
    n.computeBoundingSphere(),
    n
  );
}
function $e(t, n, c = !1, e = null) {
  const o = t.map((M) => {
      const y = qo(M, n);
      return (e && e(y), ve(y, null, c));
    }),
    s = o.reduce((M, y) => M + y.n, 0),
    l = {
      pos: new Float32Array(s * 3),
      nor: new Float32Array(s * 3),
      col: new Float32Array(s * 3),
      flag: new Float32Array(s),
    },
    h = [];
  let r = 0;
  for (const M of o)
    (l.pos.set(M.pos, r * 3),
      l.nor.set(M.nor, r * 3),
      l.col.set(M.col, r * 3),
      l.flag.set(M.flag, r),
      (r += M.n),
      h.push(r));
  return { geo: re(l), ends: h };
}
function Yo(t) {
  const n = qo(
      t.map((e) => ({ ol: 0, ...e, m: e.m || new ro() })),
      !1,
    ),
    c = new Kt();
  return (
    c.setAttribute('position', new ao(n.pos, 3)),
    c.setAttribute('normal', new ao(n.nor, 3)),
    c.setAttribute('color', new ao(n.col, 3)),
    c.computeBoundingSphere(),
    c
  );
}
const xs = Jo(16777215, { vertexColors: !0 }),
  Uo = xs.clone();
Uo.onBeforeCompile = (t) => {
  ((t.uniforms.hullColor = { value: Kn }),
    (t.vertexShader = t.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float flag;
varying float vFlag;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
	vFlag = flag;`,
      )),
    (t.fragmentShader = t.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform vec3 hullColor;
varying float vFlag;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `if ( vFlag > 1.5 ) outgoingLight = hullColor;
	#include <opaque_fragment>`,
      )));
};
Uo.customProgramCacheKey = () => 'sanctuary-vc-hull';
function bs(t, n, c, e, o) {
  ((n.userData.dr = [o.drawRange.start, o.drawRange.count]),
    (o.drawRange.start = 0),
    (o.drawRange.count = n.userData.castCount));
}
function Ms(t, n, c, e, o) {
  ((o.drawRange.start = n.userData.dr[0]), (o.drawRange.count = n.userData.dr[1]));
}
class ws {
  constructor(n) {
    ((this.tier = n),
      (this.q = Jn[n]),
      (this.chunks = [[], [], []]),
      (this.frame = null),
      (this.section = '-'),
      (this.tally = {}));
  }
  ok(n) {
    return !n || (n === 'mid' ? this.q.keep >= 1 : this.q.keep >= 2);
  }
  n(n, c = 3) {
    return Math.max(c, Math.round(n * this.q.seg));
  }
  ow(n) {
    return !n || this.backdrop ? 0 : n === q0 ? this.q.med : this.q.thin;
  }
  add(n, c = {}) {
    if (!this.ok(c.min)) return;
    const e = c.m ? c.m.clone() : X0(c.p, c.r, c.s),
      o = c.frame !== void 0 ? c.frame : this.frame;
    o && e.premultiply(o);
    const s = {
      g: n,
      m: e,
      c: c.c,
      f: c.f,
      flat: c.flat,
      ol: this.ow(c.ol === void 0 ? _0 : c.ol),
      haze: this.backdrop ? ts : 0,
      cast: this.backdrop ? !1 : c.cast,
      sec: this.section,
      wx: c.wx,
    };
    if (c.list) {
      c.list.push(s);
      return;
    }
    const l = (n.index ? n.index.count : n.attributes.position.count) / 3;
    this.tally[this.section] = (this.tally[this.section] || 0) + l * (s.ol > 0 ? 2 : 1);
    const h = (e.elements[12] - e.elements[14]) / Math.SQRT2;
    this.chunks[this.q.chunks ? (h < -9 ? 0 : h < 9 ? 1 : 2) : 0].push(s);
  }
}
function ho(t, n, c, e, o = {}) {
  const s = o.thick ?? 0.28,
    l = o.SU ?? 10,
    h = o.SV ?? 4,
    r = o.vMax ?? 1,
    b = (o.snow ?? 0.5) - (o.load ?? 0.18),
    M = o.seed ?? 1,
    y = t / 2,
    a = n / 2,
    x = Math.max(0, (t - n) / 2),
    m = [
      { e0: [-y, a], e1: [y, a], r0: [-x, 0], r1: [x, 0] },
      { e0: [y, -a], e1: [-y, -a], r0: [x, 0], r1: [-x, 0] },
      { e0: [y, a], e1: [y, -a], r0: [x, 0], r1: [x, 0] },
      { e0: [-y, -a], e1: [-y, a], r0: [-x, 0], r1: [-x, 0] },
    ],
    d = (G, T, j, q) => {
      let c0 = Wo(Wo(G.e0[0], G.e1[0], T), Wo(G.r0[0], G.r1[0], T), j),
        R0 = Wo(Wo(G.e0[1], G.e1[1], T), Wo(G.r0[1], G.r1[1], T), j);
      const G0 = Math.abs(T * 2 - 1),
        k0 = (1 - j) * (1 - j),
        $0 = e * G0 * G0 * G0 * k0,
        et = 0.45 * e * G0 * G0 * G0 * G0 * k0;
      ((c0 += Math.sign(c0) * et), (R0 += Math.sign(R0) * et));
      let ft = c * (0.28 * j + 0.72 * j * j) + $0;
      return (q && (ft -= s * (1 - 0.5 * j)), [c0, ft, R0]);
    },
    p = { pos: [], col: [] },
    u = { pos: [], col: [] };
  let i = p;
  const w = (G, T, j, q) => {
      const c0 = T[0] - G[0],
        R0 = T[1] - G[1],
        G0 = T[2] - G[2],
        k0 = j[0] - G[0],
        $0 = j[1] - G[1],
        et = j[2] - G[2],
        ft = R0 * et - G0 * $0,
        V0 = G0 * k0 - c0 * et,
        $ = c0 * $0 - R0 * k0;
      if (!(ft * ft + V0 * V0 + $ * $ < 1e-10)) {
        i.pos.push(...G, ...T, ...j);
        for (let K = 0; K < 3; K++) i.col.push(q.r, q.g, q.b);
      }
    },
    g = [Dt(_.jade), Dt(_.jadeDark)],
    I = Dt(_.jadeEdge),
    S = Dt(_.snow),
    D = Dt(3810338),
    A = Dt(_.red),
    L = r > 0.6 ? Math.max(2, Math.ceil(h / 2)) : 1;
  m.forEach((G, T) => {
    for (let j = 0; j < l; j++) {
      const q = j / l,
        c0 = (j + 1) / l,
        R0 = Math.abs(q + c0 - 1),
        G0 = b + 0.1 * (Zo(j, T, M) - 0.5) + 0.3 * R0 * R0;
      for (let V0 = 0; V0 < h; V0++) {
        const $ = (V0 / h) * r,
          K = ((V0 + 1) / h) * r,
          e0 = ($ + K) / 2,
          v = V0 === 0 && h >= 3 ? I : e0 > G0 ? S : g[j & 1],
          d0 = d(G, q, $),
          x0 = d(G, c0, $),
          w0 = d(G, c0, K),
          P0 = d(G, q, K);
        (w(d0, x0, w0, v), w(d0, w0, P0, v));
      }
      i = u;
      for (let V0 = 0; V0 < L; V0++) {
        const $ = (V0 / L) * r,
          K = ((V0 + 1) / L) * r,
          e0 = d(G, q, $, 1),
          v = d(G, c0, $, 1),
          d0 = d(G, c0, K, 1),
          x0 = d(G, q, K, 1);
        (w(e0, d0, v, D), w(e0, x0, d0, D));
      }
      i = p;
      const k0 = d(G, q, 0),
        $0 = d(G, c0, 0),
        et = d(G, q, 0, 1),
        ft = d(G, c0, 0, 1);
      (w(k0, et, ft, A), w(k0, ft, $0, A));
    }
  });
  const B = (G) => {
    const T = new Kt();
    return (
      T.setAttribute('position', new gt(G.pos, 3)),
      T.setAttribute('color', new gt(G.col, 3)),
      T.computeVertexNormals(),
      T
    );
  };
  return {
    geo: B(p),
    under: B(u),
    H: c,
    hr: x,
    vMax: r,
    corners: m.map((G) => d(G, 1, 0)),
    edge: (G, T) => d(m[G], T, 0, 1),
    hips: m.map((G) => [0, 0.25, 0.5, 0.75, 1].map((T) => d(G, 1, T * r))),
    topY: c * (0.28 * r + 0.72 * r * r),
  };
}
function oe(t, n, c, e) {
  const o = t / 2,
    s = n / 2,
    l = Math.max(0, (t - n) / 2);
  return Math.min(0.95, Math.max(1 - e / s, o > l ? (o - c) / (o - l) : 0) + 0.05);
}
function po(t, n, c, e = 0, o = {}) {
  const s = t.section;
  t.section = s.split('/')[0] + '/roofs';
  const l = o.tip ?? 0.5;
  if (
    (t.add(n.geo, { p: [0, c, e], ol: o.ol === void 0 ? q0 : o.ol, wx: !1 }),
    t.ok('mid') && t.add(n.under, { p: [0, c, e], ol: 0, wx: !1 }),
    t.ok('high') && !t.backdrop && o.icicles !== !1)
  ) {
    const r = st(Math.round(c * 97 + e * 31 + n.H * 13));
    n.edge &&
      [0, 1, 2, 3].forEach((b) => {
        const M = n.edge(b, 0),
          y = n.edge(b, 1),
          a = Math.max(3, Math.round(Math.hypot(y[0] - M[0], y[2] - M[2]) / 1.6));
        for (let x = 0; x < a; x++) {
          const m = 0.1 + (0.8 * (x + 0.2 + r() * 0.6)) / a,
            d = n.edge(b, m),
            p = 0.18 + r() * r() * 0.55;
          t.add(ke(3), {
            p: [d[0], c + d[1] - p / 2 + 0.02, d[2] + e],
            r: [Math.PI, r() * 2, 0],
            s: [0.05 + r() * 0.03, p, 0.05 + r() * 0.03],
            c: _.ice,
            ol: 0,
            wx: !1,
            cast: !1,
          });
        }
      });
  }
  if (o.tips !== !1 && !t.backdrop)
    for (const r of n.corners) {
      const b = Math.sign(r[0]),
        M = Math.sign(r[2]);
      (So.set(b * 0.8, 1, M * 0.8).normalize(), zo.setFromUnitVectors(fe, So));
      const y = new ro().compose(
        new yt(r[0] + b * 0.1, c + r[1] + 0.12, r[2] + e + M * 0.1),
        zo,
        new yt(l * 0.2, l, l * 0.2),
      );
      t.add(io(t.n(5, 4)), { m: y, c: _.gold, ol: 0 });
    }
  if (o.hips !== !1 && t.ok('high') && !t.backdrop)
    for (const r of n.hips)
      for (const [b, M] of [
        [0, 2],
        [2, 4],
      ])
        t.add(ss, {
          m: Xo([r[b][0], c + r[b][1] + 0.07, r[b][2] + e], [r[M][0], c + r[M][1] + 0.07, r[M][2] + e], 0.09),
          c: _.jadeEdge,
          ol: 0,
          min: 'mid',
        });
  if (n.vMax < 1) {
    t.section = s;
    return;
  }
  const h = c + n.H;
  if (
    n.hr > 0.3 &&
    (t.add(g0, { p: [0, h + 0.08, e], s: [n.hr * 2 + 0.5, 0.34, 0.34], f: It(_.jadeEdge, 0.5), ol: q0 }),
    !t.backdrop)
  )
    for (const r of [-1, 1])
      (t.add(new wt(0.34, 0.11, t.n(5, 3), t.n(9, 5), Math.PI * 1.25), {
        p: [r * (n.hr + 0.3), h + 0.48, e],
        r: [0, 0, r > 0 ? -0.2 : Math.PI * 0.95],
        c: _.gold,
        ol: _0,
        min: 'mid',
      }),
        t.add(g0, {
          p: [r * (n.hr + 0.3), h + 0.28, e],
          s: [0.32, 0.45, 0.4],
          c: _.jadeEdge,
          ol: 0,
          min: 'mid',
        }));
  if (t.backdrop) {
    t.section = s;
    return;
  }
  (t.add(Wt(t.n(10, 6), t.n(7, 4)), { p: [0, h + 0.5, e], s: 0.26, c: _.gold, ol: q0 }),
    t.add(io(t.n(6, 4)), { p: [0, h + 0.88, e], s: [0.13, 0.42, 0.13], c: _.gold, ol: 0 }),
    (t.section = s));
}
function lo(t, n, c, e, o = 0.35) {
  const s = [];
  for (let l = 0; l < c; l++) {
    const h = (l / c) * Math.PI * 2,
      r = 1 - o + e() * o * 2;
    s.push(new Zt(Math.cos(h) * t * r, Math.sin(h) * n * r));
  }
  return new Cn(new Qe(s));
}
function ee(t, n, c, e, o, s, l, h, r, b = 1840146, M = null) {
  for (let y = 0; y < o; y++) {
    e += (r() - 0.5) * 1.1;
    const a = s * (0.7 + r() * 0.6),
      x = n + Math.cos(e) * a,
      m = c + Math.sin(e) * a,
      d = X0([(n + x) / 2, (c + m) / 2, h], [0, 0, e - Math.PI / 2], [l * (1 - y / (o + 1)), a + l, 1]);
    (M && d.premultiply(M), t.push({ g: No, m: d, c: b, ol: 0 }), (n = x), (c = m));
  }
}
function gs(t) {
  return Yo(
    t
      ? [
          { g: pt(3), m: X0([0, 0, 0.5], [Math.PI / 2, 0, 0], [0.032, 1, 0.032]), c: _.wood },
          { g: No, m: X0([0, 0, 0.86], [0, Math.PI / 2, 0], [0.3, 0.17, 1]), c: 15262418 },
        ]
      : [
          { g: pt(4), m: X0([0, 0, 0.5], [Math.PI / 2, 0, 0], [0.032, 1, 0.032]), c: _.wood },
          { g: g0, m: X0([0, 0.07, 0.86], null, [0.02, 0.17, 0.3]), c: 15262418 },
          { g: g0, m: X0([0.07, 0, 0.86], null, [0.17, 0.02, 0.3]), c: 11680302 },
        ],
  );
}
function ys(t) {
  const n = [
      [0, 0.68],
      [0.38, 0.44],
      [0.95, 0],
    ],
    c = t / 2,
    e = [],
    o = (l, h, r, b) => e.push(...l, ...h, ...r, ...l, ...r, ...b);
  for (let l = 0; l < 2; l++) {
    const [h, r] = n[l],
      [b, M] = n[l + 1];
    o([-c, r, h], [-c, M, b], [c, M, b], [c, r, h]);
  }
  for (const l of [-1, 1]) {
    const h = l * c,
      r = [
        [h, 0, 0],
        [h, n[0][1], 0],
        [h, n[1][1], n[1][0]],
        [h, 0, n[2][0]],
      ];
    l > 0
      ? e.push(...r[0], ...r[2], ...r[1], ...r[0], ...r[3], ...r[2])
      : e.push(...r[0], ...r[1], ...r[2], ...r[0], ...r[2], ...r[3]);
  }
  const s = new Kt();
  return (s.setAttribute('position', new gt(e, 3)), s.computeVertexNormals(), s);
}
function ks(t, n, c) {
  const e = new Qe([
      new Zt(-n, 0),
      new Zt(n, 0),
      new Zt(n, 0.12),
      new Zt(n * 0.45, c * 0.62),
      new Zt(0, c),
      new Zt(-n * 0.45, c * 0.62),
      new Zt(-n, 0.12),
    ]),
    o = new Dn(e, { depth: t, bevelEnabled: !1 });
  return (o.translate(0, 0, -t / 2), o.rotateY(Math.PI / 2), o);
}
function an(t, n) {
  const c = document.createElement('canvas');
  return ((c.width = t), (c.height = n), c);
}
function rn(t) {
  const n = new le(t);
  return ((n.colorSpace = ze), (n.anisotropy = 4), n);
}
let Me = null,
  we = null;
const cn = 3;
function vs(t) {
  if (Me) return Me;
  const n = 1024,
    c = 160,
    e = n / cn,
    o = an(n, c),
    s = o.getContext('2d');
  return (
    t.forEach((l, h) => {
      const r = h * e;
      ((s.fillStyle = '#232c38'),
        s.fillRect(r, 0, e, c),
        (s.strokeStyle = '#8f7c50'),
        (s.lineWidth = 8),
        s.strokeRect(r + 8, 8, e - 16, c - 16),
        (s.strokeStyle = 'rgba(143,124,80,0.55)'),
        (s.lineWidth = 3),
        s.strokeRect(r + 20, 20, e - 40, c - 40));
      const b = st(31 + h);
      let M = s.createLinearGradient(0, 0, 0, 46);
      (M.addColorStop(0, 'rgba(226,234,242,0.85)'),
        M.addColorStop(1, 'rgba(226,234,242,0)'),
        (s.fillStyle = M),
        s.fillRect(r, 0, e, 46));
      for (const [y, a] of [
        [r, 0],
        [r + e, 0],
        [r, c],
        [r + e, c],
      ])
        ((M = s.createRadialGradient(y, a, 0, y, a, 70)),
          M.addColorStop(0, 'rgba(226,234,242,0.8)'),
          M.addColorStop(1, 'rgba(226,234,242,0)'),
          (s.fillStyle = M),
          s.fillRect(y - 70, a - 70, 140, 140));
      s.fillStyle = 'rgba(232,239,246,0.7)';
      for (let y = 0; y < 140; y++) {
        const a = r + b() * e,
          x = b() < 0.7 ? b() * 30 : c - b() * 18;
        s.fillRect(a, x, 1 + b() * 3, 1 + b() * 2);
      }
      ((s.fillStyle = '#e2d3a0'),
        (s.font = `bold 96px ${en}`),
        (s.textAlign = 'center'),
        (s.textBaseline = 'middle'),
        s.fillText(l, r + e / 2, c / 2 + 5));
    }),
    (Me = rn(o))
  );
}
function Ss() {
  if (we) return we;
  const t = 512,
    n = 512,
    c = 128,
    e = an(t, n),
    o = e.getContext('2d');
  [
    ['#46766a', '鶴'],
    ['#86403a', '虎'],
    ['#465f80', '龜'],
    ['#86403a', '山'],
  ].forEach(([h, r], b) => {
    const M = b * c + 4,
      y = c - 8;
    ((o.fillStyle = h),
      o.beginPath(),
      o.moveTo(M, 0),
      o.lineTo(M + y, 0),
      o.lineTo(M + y, n - 4),
      o.lineTo(M + y / 2, n - 70),
      o.lineTo(M, n - 4),
      o.closePath(),
      o.fill(),
      (o.strokeStyle = '#a8955f'),
      (o.lineWidth = 9),
      o.beginPath(),
      o.moveTo(M + 6, 0),
      o.lineTo(M + 6, n - 14),
      o.moveTo(M + y - 6, 0),
      o.lineTo(M + y - 6, n - 14),
      o.stroke(),
      (o.fillStyle = '#a8955f'),
      o.fillRect(M, 0, y, 26),
      o.fillRect(M, 34, y, 6),
      o.beginPath(),
      o.arc(M + y / 2, 180, 44, 0, Math.PI * 2),
      o.fill(),
      (o.fillStyle = h),
      o.beginPath(),
      o.arc(M + y / 2, 180, 37, 0, Math.PI * 2),
      o.fill(),
      (o.fillStyle = '#d2c08a'),
      (o.font = `bold 58px ${en}`),
      (o.textAlign = 'center'),
      (o.textBaseline = 'middle'),
      o.fillText(r, M + y / 2, 183),
      (o.fillStyle = 'rgba(210,192,138,0.85)'));
    for (let m = 0; m < 3; m++) o.fillRect(M + y / 2 - 3, 250 + m * 46, 6, 28);
    const a = st(91 + b);
    o.fillStyle = 'rgba(220,228,236,0.16)';
    for (let m = 0; m < 7; m++) o.fillRect(M + a() * y, 40 + a() * 80, 3 + a() * 6, 120 + a() * 260);
    const x = o.createLinearGradient(0, 0, 0, 60);
    (x.addColorStop(0, 'rgba(228,236,244,0.75)'),
      x.addColorStop(1, 'rgba(228,236,244,0)'),
      (o.fillStyle = x),
      o.fillRect(M, 0, y, 60),
      (o.globalCompositeOperation = 'destination-out'));
    for (let m = 60; m < n; m += 7 + a() * 9)
      for (const d of [M, M + y]) {
        const p = 2 + a() * (4 + (m / n) * 14);
        (o.beginPath(),
          o.moveTo(d, m),
          o.lineTo(d + (d === M ? p : -p), m + 3 + a() * 4),
          o.lineTo(d, m + 8 + a() * 6),
          o.fill());
      }
    for (let m = 0; m < 14; m++) {
      const d = M + (m + 0.5) * (y / 14),
        p = n - 4 - 66 * (1 - Math.abs(d - (M + y / 2)) / (y / 2));
      o.fillRect(d - 1.5, p - 10 - a() * 34, 3, 60);
    }
    for (let m = 0; m < 3; m++)
      (o.beginPath(),
        o.ellipse(
          M + 14 + a() * (y - 28),
          230 + a() * 220,
          3 + a() * 6,
          4 + a() * 8,
          a() * 3,
          0,
          Math.PI * 2,
        ),
        o.fill());
    o.globalCompositeOperation = 'source-over';
  });
  const l = rn(e);
  return ((l.generateMipmaps = !0), (we = l));
}
function* Hs({ tier: t = 'high', wall: n = En, gates: c = ie.truongbach.GATES, doorSkin: e } = {}) {
  const o = new Re();
  o.name = 'sanctuary';
  let s = ue.includes(t) ? t : 'high';
  const l = ['west', 'main', 'east'],
    h = c.map((f, U) => {
      const C = he[f.id] || he[l[U]] || he.west,
        V = C.main ? je.main : je.side,
        z = bo(f.x, 0, f.z, f.nx, f.nz),
        k = (Z, s0, b0) => [f.x + Z * f.nz + b0 * f.nx, s0, f.z - Z * f.nx + b0 * f.nz],
        P = V.BD + ht,
        O = (ht - V.BD) / 2,
        a0 = (
          C.main ? [-(V.DW + 0.95), V.DW + 0.95, -(V.BW - 0.7), V.BW - 0.7] : [-(V.DW + 1), V.DW + 1]
        ).map((Z) => ({ t: Z, y: V.H1 - 0.78, n: 0.95, r: C.main ? 0.46 : 0.42 })),
        n0 = [-1, 1].map((Z) => ({ s: Z, t: Z * (V.BW + 1.8), n: 0.72 })),
        N = [-1, 1].map((Z) => ({ s: Z, t: Z * (C.main ? V.BW - 0.3 : V.BW - 0.1), n: 0.64 })),
        h0 = n0.map((Z) => {
          const s0 = k(Z.t, 0, Z.n);
          return s0[0] + s0[2];
        }),
        J = h0[1] >= h0[0] - 1e-6 ? 1 : -1;
      return {
        G: f,
        gi: U,
        st: C,
        D: V,
        F: z,
        W: k,
        depth: P,
        nc: O,
        lanterns: a0,
        poles: n0,
        statues: N,
        burnT: J,
      };
    }),
    r = [];
  for (const f of h) for (const U of f.lanterns) r.push({ ...b(f.W(U.t, U.y, U.n)), r: U.r, gate: f.gi });
  function b(f) {
    return { x: f[0], y: f[1], z: f[2] };
  }
  const M = [];
  {
    const f = n.map((C) => C.slice()),
      U = 9;
    for (const [C, V] of [
      [0, 1],
      [f.length - 1, f.length - 2],
    ]) {
      const z = f[C][0] - f[V][0],
        k = f[C][1] - f[V][1],
        P = Math.hypot(z, k);
      f[C] = [f[C][0] + (z / P) * U, f[C][1] + (k / P) * U];
    }
    for (let C = 0; C + 1 < f.length; C++) {
      const V = f[C],
        z = f[C + 1],
        k = Math.hypot(z[0] - V[0], z[1] - V[1]),
        P = (z[0] - V[0]) / k,
        O = (z[1] - V[1]) / k,
        a0 = -O,
        n0 = P,
        N = [];
      for (const f0 of h) {
        const M0 = (f0.G.x - V[0]) * P + (f0.G.z - V[1]) * O,
          N0 = (f0.G.x - V[0]) * a0 + (f0.G.z - V[1]) * n0;
        Math.abs(N0) < 0.5 && M0 > -1 && M0 < k + 1 && N.push([M0 - f0.D.BW + 0.3, M0 + f0.D.BW - 0.3]);
      }
      const h0 = (f0) => [V[0] + P * f0 - a0 * 0.5, V[1] + O * f0 - n0 * 0.5];
      let J = 0,
        Z = k;
      if (C > 0) {
        let f0 = 0;
        for (; f0 < k && Le(...h0(f0));) f0 += 0.05;
        f0 > 0 && (J = f0 - 0.6);
      }
      if (C + 2 < f.length) {
        let f0 = k;
        for (; f0 > 0 && Le(...h0(f0));) f0 -= 0.05;
        f0 < k && (Z = f0 + 0.6);
      }
      (N.push([-1e9, J], [Z, 1e9]), N.sort((f0, M0) => f0[0] - M0[0]));
      let s0 = -1e9;
      const b0 = [];
      for (const [f0, M0] of N) (f0 > s0 + 0.05 && b0.push([s0, f0]), (s0 = Math.max(s0, M0)));
      for (const [f0, M0] of b0)
        M0 - f0 > 0.1 &&
          M.push({
            a: V,
            ux: P,
            uz: O,
            nx: a0,
            nz: n0,
            t0: f0,
            t1: M0,
            axis: Math.abs(P) < 1e-6 || Math.abs(O) < 1e-6,
          });
    }
  }
  const y = [],
    a = [],
    x = (f, U, C, V) =>
      a.push({ minX: +f.toFixed(3), maxX: +U.toFixed(3), minZ: +C.toFixed(3), maxZ: +V.toFixed(3) }),
    m = (f, U, C) => y.push({ x: +f.toFixed(3), z: +U.toFixed(3), r: C }),
    d = -1.5,
    p = 0.75;
  for (const f of M) {
    const U = (C, V) => [f.a[0] + f.ux * C + f.nx * V, f.a[1] + f.uz * C + f.nz * V];
    if (f.axis) {
      const C = [U(f.t0, d), U(f.t1, p)];
      x(
        Math.min(C[0][0], C[1][0]),
        Math.max(C[0][0], C[1][0]),
        Math.min(C[0][1], C[1][1]),
        Math.max(C[0][1], C[1][1]),
      );
    } else {
      const C = f.t1 - f.t0,
        V = Math.max(2, Math.ceil(C / 0.9) + 1);
      for (let z = 0; z < V; z++) {
        const k = U(f.t0 + (C * z) / (V - 1), -0.45);
        m(k[0], k[1], 1);
      }
    }
  }
  for (const f of ye) x(f.x - Bo, f.x + Bo, f.z - Bo, f.z + Bo);
  for (const f of h) {
    const { G: U, D: C, W: V } = f;
    if (Math.abs(U.nx) < 1e-6 || Math.abs(U.nz) < 1e-6) {
      const k = V(-C.BW - 0.1, 0, -C.BD - 0.3),
        P = V(C.BW + 0.1, 0, ht);
      x(Math.min(k[0], P[0]), Math.max(k[0], P[0]), Math.min(k[2], P[2]), Math.max(k[2], P[2]));
    } else {
      const P = ht - 1.2,
        O = C.BW + 0.1 - 1.2,
        a0 = Math.ceil((2 * O) / 0.9);
      for (let Z = 0; Z <= a0; Z++) {
        const s0 = V(-O + (2 * O * Z) / a0, 0, P);
        m(s0[0], s0[2], 1.2);
      }
      const n0 = 1.6,
        N = -C.BD + n0 - 0.2,
        h0 = C.BW - n0,
        J = Math.ceil((2 * h0) / 1.2);
      for (let Z = 0; Z <= J; Z++) {
        const s0 = V(-h0 + (2 * h0 * Z) / J, 0, N);
        m(s0[0], s0[2], n0);
      }
    }
    for (const k of f.statues) {
      const P = V(k.t, 0, k.n);
      m(P[0], P[2], 0.6);
    }
    for (const k of f.poles) {
      const P = V(k.t, 0, k.n);
      m(P[0], P[2], 0.42);
    }
  }
  const u = Jo(16777215, { map: vs(h.map((f) => f.st.name)) }),
    i = (() => {
      const f = [];
      h.forEach((P, O) => {
        const [a0, n0] = P.D.board,
          N = new xo(a0 - 0.22, n0 - 0.2),
          h0 = N.attributes.uv;
        for (let J = 0; J < h0.count; J++) h0.setX(J, (O + 0.02 + h0.getX(J) * 0.96) / cn);
        (N.applyMatrix4(X0([0, Ee(P.D), ht + 0.205]).premultiply(P.F)), f.push(N));
      });
      const U = [],
        C = [],
        V = [];
      for (const P of f) {
        const O = P.toNonIndexed();
        (U.push(...O.attributes.position.array),
          C.push(...O.attributes.normal.array),
          V.push(...O.attributes.uv.array));
      }
      const z = new Kt();
      (z.setAttribute('position', new gt(U, 3)),
        z.setAttribute('normal', new gt(C, 3)),
        z.setAttribute('uv', new gt(V, 2)),
        z.computeBoundingSphere());
      const k = new Vt(z, u);
      return ((k.matrixAutoUpdate = !1), (k.name = 'sanctuaryBoards'), k);
    })();
  o.add(i);
  const w = new jt(1, 0.2, 0.075),
    g = new jt(0.78, 0.13, 0.045),
    I = new jt(0.09, 0.025, 0.02),
    S = new Oo({ vertexColors: !0, color: new jt(2.6, 2.6, 2.6) }),
    D = (() => {
      const f = (k, P) => {
          const O = [],
            a0 = [];
          let n0 = 0;
          for (const h0 of r) {
            const J = ve(
              qo([{ g: Wt(k, P), m: X0([h0.x, h0.y, h0.z], null, [h0.r, h0.r * 1.18, h0.r]), ol: 0 }], !1),
            );
            (a0.push(J), O.push([n0, n0 + J.n]), (n0 += J.n));
          }
          const N = {
            pos: new Float32Array(n0 * 3),
            nor: new Float32Array(n0 * 3),
            col: new Float32Array(n0 * 3),
            flag: new Float32Array(n0),
          };
          return (
            a0.forEach((h0, J) => {
              const Z = O[J][0];
              (N.pos.set(h0.pos, Z * 3), N.nor.set(h0.nor, Z * 3), N.col.set(h0.col, Z * 3));
            }),
            { geo: re(N), ranges: O }
          );
        },
        U = [f(8, 6), f(6, 4)],
        C = new Vt(U[0].geo, S);
      ((C.matrixAutoUpdate = !1), (C.castShadow = !1), (C.name = 'sanctuaryLanterns'));
      const V = new Array(r.length).fill(null);
      function z(k, P) {
        if (V[k] === P) return;
        V[k] = P;
        const O = r[k];
        for (const { geo: a0, ranges: n0 } of U) {
          const N = a0.attributes.color,
            h0 = a0.attributes.position;
          for (let J = n0[k][0]; J < n0[k][1]; J++) {
            const Z = Math.atan2(h0.getZ(J) - O.z, h0.getX(J) - O.x),
              s0 = Math.floor(((Z + Math.PI) / (Math.PI * 2)) * 10 + 0.5) & 1,
              b0 = P ? (s0 ? g : w) : I;
            N.setXYZ(J, b0.r, b0.g, b0.b);
          }
          N.needsUpdate = !0;
        }
      }
      return (
        r.forEach((k, P) => z(P, !0)),
        {
          mesh: C,
          paint: z,
          setLow(k) {
            C.geometry = U[k ? 1 : 0].geo;
          },
        }
      );
    })();
  o.add(D.mesh);
  const A = Jo(16777215, { map: Ss(), vertexColors: !0, side: Se, alphaTest: 0.5 }),
    L = (() => {
      const C = [],
        V = [],
        z = [],
        k = [],
        P = [],
        O = [],
        a0 = [],
        n0 = [],
        N = [],
        h0 = [],
        J = [],
        Z = [],
        s0 = [];
      for (const Y0 of h)
        for (const p0 of Y0.poles) {
          const [L0, D0] = Y0.D.banner,
            ut = Y0.D.pole - 0.35,
            tt = V.length / 3,
            St = p0.s;
          for (let At = 0; At <= 12; At++)
            for (let Gt = 0; Gt <= 3; Gt++) {
              const Rt = Gt / 3,
                Ot = At / 12,
                co = p0.t + St * (0.12 + Rt * L0),
                To = ut - Ot * D0,
                jo = p0.n + 0.02,
                Io = Y0.W(co, To, jo);
              (V.push(...Io),
                a0.push(...Io),
                O.push(Y0.G.nx, 0, Y0.G.nz),
                n0.push(Y0.G.nx, 0, Y0.G.nz),
                N.push(Y0.G.nz * St, 0, -Y0.G.nx * St),
                h0.push(Math.pow(Ot, 1.1) * (0.4 + 0.6 * Rt) + 0.15 * Ot),
                J.push(Y0.gi * 1.7 + p0.s * 0.9 + Rt * 0.6),
                Z.push(Ot),
                s0.push(C.length));
              const R = St > 0 ? Rt : 1 - Rt,
                W = Y0.st.banner;
              (z.push((W + 0.03 + R * 0.94) / 4, 1 - Ot), k.push(1, 1, 1));
            }
          for (let At = 0; At < 12; At++)
            for (let Gt = 0; Gt < 3; Gt++) {
              const Rt = tt + At * 4 + Gt,
                Ot = Rt + 1,
                co = Rt + 3 + 1,
                To = co + 1;
              P.push(Rt, co, Ot, Ot, co, To);
            }
          C.push({ gate: Y0.gi, s: p0.s, start: tt, count: 52, burnt: 0, cut: 1, top: ut, bh: D0 });
        }
      const b0 = new Kt();
      (b0.setAttribute('position', new gt(V, 3)),
        b0.setAttribute('normal', new gt(O, 3)),
        b0.setAttribute('uv', new gt(z, 2)),
        b0.setAttribute('color', new gt(k, 3)),
        b0.setIndex(P),
        b0.computeBoundingSphere(),
        (b0.boundingSphere.radius += 1));
      const f0 = new Vt(b0, A);
      ((f0.matrixAutoUpdate = !1), (f0.name = 'sanctuaryStreamers'));
      const M0 = Float32Array.from(a0),
        N0 = Float32Array.from(n0),
        S0 = Float32Array.from(N),
        z0 = Float32Array.from(h0),
        v0 = Float32Array.from(J),
        U0 = Float32Array.from(Z),
        nt = Uint8Array.from(s0);
      function dt(Y0) {
        const p0 = b0.attributes.position.array;
        for (let L0 = 0; L0 < z0.length; L0++) {
          const D0 = z0[L0],
            ut = Math.sin(Y0 * 2.1 + v0[L0] + D0 * 4.2),
            tt = Math.sin(Y0 * 1.3 + v0[L0] * 1.7 + D0 * 2.5),
            St = 0.32 * D0 * ut,
            At = 0.1 * D0 * tt;
          p0[L0 * 3] = M0[L0 * 3] + N0[L0 * 3] * St + S0[L0 * 3] * At;
          const Gt = C[nt[L0]];
          ((p0[L0 * 3 + 1] =
            (U0[L0] > Gt.cut ? Gt.top - Gt.cut * Gt.bh : M0[L0 * 3 + 1]) - Math.abs(At) * 0.3),
            (p0[L0 * 3 + 2] = M0[L0 * 3 + 2] + N0[L0 * 3 + 2] * St + S0[L0 * 3 + 2] * At));
        }
        b0.attributes.position.needsUpdate = !0;
      }
      function mt(Y0, p0) {
        const L0 = C[Y0];
        if (L0.burnt === p0) return;
        ((L0.burnt = p0), (L0.cut = p0 === 0 ? 1 : p0 === 1 ? 0.6 : 0.4));
        const D0 = b0.attributes.color,
          ut = p0 === 0 ? [1, 1, 1] : p0 === 1 ? [0.5, 0.36, 0.3] : [0.2, 0.15, 0.13];
        for (let tt = L0.start; tt < L0.start + L0.count; tt++) {
          const St = p0 === 1 && U0[tt] > L0.cut - 0.17 ? 0.35 : 1;
          D0.setXYZ(tt, ut[0] * St, ut[1] * St, ut[2] * St);
        }
        D0.needsUpdate = !0;
      }
      return { mesh: f0, recs: C, wave: dt, burn: mt };
    })();
  o.add(L.mesh);
  const B = (() => {
      const f = [
          [0, 0],
          [0.5, 0.12],
          [0.6, 0.38],
          [0.48, 0.75],
          [0.24, 1.15],
          [0, 1.5],
        ].map(([P, O]) => new Zt(P, O)),
        U = new vo(f, 7),
        C = new vo(f, 6),
        V = Yo([
          { g: U, c: 16777215 },
          { g: C, m: X0([0, 0.02, 0], null, [0.55, 0.7, 0.55]), c: 16777215 },
        ]),
        z = V.attributes.color,
        k = U.index ? U.index.count : U.attributes.position.count;
      for (let P = 0; P < z.count; P++) {
        const O = P >= k;
        z.setXYZ(P, O ? 1.9 : 1.05, O ? 0.95 : 0.3, O ? 0.22 : 0.04);
      }
      return V;
    })(),
    G = (() => {
      const f = [
          [0, 0],
          [0.55, 0.2],
          [0.5, 0.75],
          [0, 1.5],
        ].map(([z, k]) => new Zt(z, k)),
        U = Yo([{ g: new vo(f, 5), c: 16777215 }]),
        C = U.attributes.color,
        V = U.attributes.position;
      for (let z = 0; z < C.count; z++) {
        const k = V.getY(z) < 0.9 && Math.hypot(V.getX(z), V.getZ(z)) < 0.3;
        C.setXYZ(z, k ? 1.6 : 1.1, k ? 0.75 : 0.35, k ? 0.18 : 0.05);
      }
      return U;
    })(),
    T = new Oo({ vertexColors: !0, transparent: !0, blending: Xe, depthWrite: !1 }),
    j = 64,
    q = new Tn(B, T, j);
  ((q.count = 0),
    (q.visible = !1),
    (q.frustumCulled = !1),
    (q.castShadow = !1),
    (q.name = 'sanctuaryFlames'),
    o.add(q));
  let c0 = [];
  const R0 = (() => {
    const f = st(77),
      U = [];
    for (let a0 = 0; a0 < 9; a0++) {
      const n0 = (a0 / 9) * Math.PI * 2 + f();
      U.push({
        g: new Qt(1, 1),
        m: X0(
          [Math.cos(n0) * (0.9 + f() * 0.9), 0.5 + f() * 1.6, Math.sin(n0) * (0.6 + f() * 0.6) + 0.4],
          null,
          0.7 + f() * 0.6,
        ),
        c: 16777215,
      });
    }
    const C = new Oo({ color: 14210770, transparent: !0, opacity: 0, depthWrite: !1 }),
      V = Yo(U),
      z = Yo(U.map((a0) => ({ ...a0, g: new Qt(1, 0) }))),
      k = new Vt(V, C);
    ((k.visible = !1), (k.castShadow = !1), (k.renderOrder = 2), (k.name = 'sanctuaryDust'), o.add(k));
    let P = -1,
      O = 1;
    return {
      setLow(a0) {
        k.geometry = a0 ? z : V;
      },
      start(a0) {
        const n0 = a0.W(0, 0, 1);
        (k.position.set(n0[0], 0, n0[2]),
          (k.rotation.y = Math.atan2(a0.G.nx, a0.G.nz)),
          (O = a0.st.main ? 1.6 : 1.3),
          (P = 0),
          (k.visible = !0));
      },
      update(a0) {
        if (P < 0) return;
        P += a0;
        const n0 = P / 1.7;
        if (n0 >= 1) {
          ((P = -1), (k.visible = !1));
          return;
        }
        const N = 1 - (1 - n0) ** 3;
        (k.scale.set(O * (0.5 + 1.5 * N), O * (0.4 + 1.3 * N), O * (0.5 + 1 * N)),
          (C.opacity = 0.8 * (1 - n0) ** 1.6));
      },
    };
  })();
  function G0(f) {
    const { D: U } = f,
      C = f.burnT,
      V = f.poles[C > 0 ? 1 : 0],
      z = f.poles[C > 0 ? 0 : 1],
      k = V.t + C * (0.12 + U.banner[0] / 2),
      P = U.pole - 0.35 - U.banner[1] * 0.62,
      O = z.t - C * (0.12 + U.banner[0] / 2);
    return [
      ['smoke', 0.6, U.PL + 1.4, 0.7, 0.5, 1],
      ['fire', k, P, V.n + 0.1, 0.8, 2],
      ['smoke', k, P + 2.2, V.n + 0.1, 1.3, 2],
      ['smoke', 0.9, U.PL + U.DH * 0.75, 0.6, 1, 2],
      ['fire', -0.7, U.PL + 0.05, 0.62, 0.8, 3, 3],
      ['fire', 0.85, U.PL + 0.05, 0.7, 0.55, 3, 3],
      ['smoke', 0, U.PL + 3.2, 0.9, 1.8, 3],
      ['fire', -0.8, 1.8, 0.9, 1, 4, 4],
      ['fire', 0.9, 1.25, 1.5, 0.8, 4, 4],
      ['fire', 0.1, 2.6, 0.3, 0.65, 4, 4],
      ['fire', -1.9, 0.55, 1.7, 0.5, 4, 4],
      ['smoke', 0, 3.8, 0.7, 2.4, 4, 4],
      ['smoke', -1.6, 2.2, 1.6, 1.8, 4, 4],
      ['fire', C * U.BW * 0.45, U.H1 + 0.75, 1.25, 0.8, 4, 4],
      ['fire', C * U.BW * 0.15, U.H1 + 0.95, 0.95, 0.55, 4, 4],
      ['smoke', C * U.BW * 0.3, U.H1 + 2.8, 1, 2, 4, 4],
      ['fire', O, P + 0.4, V.n + 0.1, 0.7, 4, 4],
    ];
  }
  const k0 = {};
  function* $0(f) {
    const U = new ws(f),
      C = new Re();
    ((C.name = 'sanctuary-' + f), (U.section = 'wall'), et(U), yield, (U.section = 'towers'));
    for (const z of ye) ft(U, z);
    const V = [];
    for (const z of h) (yield, (U.section = 'gate-' + z.G.id), V.push(V0(U, z)));
    (yield,
      (U.section = 'interior'),
      (U.backdrop = !0),
      e0(U),
      (U.backdrop = !1),
      (U.bake = { all: 0, color: 0, shadow: 0 }));
    for (const [z, k] of U.chunks.entries()) {
      if (!k.length) continue;
      (yield, (U.secColor = U.secColor || {}));
      const P = ms(k, !0, U.q.cast, U.secColor);
      for (const a0 in P.stats) U.bake[a0] += P.stats[a0];
      const O = new Vt(P.geo, Uo);
      ((O.matrixAutoUpdate = !1),
        (O.name = `sanctuaryStatic${z}`),
        (O.receiveShadow = U.q.cast),
        U.q.cast &&
          P.castCount > 0 &&
          ((O.castShadow = !0),
          (O.userData.castCount = P.castCount),
          (O.onBeforeShadow = bs),
          (O.onAfterShadow = Ms)),
        C.add(O));
    }
    for (const z of V) C.add(z.doors, z.dmg, z.heap);
    return (o.add(C), { group: C, gates: V, K: U });
  }
  function et(f) {
    for (const U of M) {
      const C = U.t1 - U.t0,
        V = bo(U.a[0] + U.ux * (U.t0 + C / 2), 0, U.a[1] + U.uz * (U.t0 + C / 2), U.nx, U.nz);
      ((f.frame = V),
        f.add(g0, { p: [0, 0.5, -0.475], s: [C, 1, 2.05], f: It(_.granite), ol: q0 }),
        f.add(g0, { p: [0, 2.45, -0.5], s: [C, 2.9, 1.6], c: _.plaster, ol: q0 }),
        f.add(g0, { p: [0, 3.95 + 0, -0.5], s: [C, 0.4, 1.66], c: _.cream, ol: 0 }),
        f.add(ks(C + 0.02, 1.2, 0.6), { p: [0, 4.15, -0.5], f: rs(_.jade, 4.4), ol: q0, wx: !1 }),
        f.add(g0, { p: [0, 4.2, -0.5], s: [C, 0.1, 2.34], c: _.jadeEdge, ol: 0 }),
        f.ok('mid') && f.add(ys(C - 0.4), { p: [0, 0, 0.55], c: _.snowShade, ol: 0, wx: !1, cast: !1 }));
      const z = Math.floor((C - 3) / 6.5);
      for (let k = 0; k <= z && C > 4; k++) {
        const P = z === 0 ? 0 : -C / 2 + 1.5 + ((C - 3) * k) / z;
        (f.add(g0, { p: [P, 2, 0], s: [0.8, 4, 1.4], f: It(_.granite), ol: _0, min: 'mid' }),
          f.add(g0, {
            p: [P, 4.05, 0.05],
            s: [0.95, 0.16, 1.5],
            f: It(_.graniteDark, 0.5),
            ol: 0,
            min: 'high',
          }));
      }
      if (f.ok('high'))
        for (let k = 0; k < z; k++) {
          const P = -C / 2 + 1.5 + ((C - 3) * k) / z,
            O = -C / 2 + 1.5 + ((C - 3) * (k + 1)) / z,
            a0 = O - P - 1.6;
          a0 > 1 && f.add(g0, { p: [(P + O) / 2, 2.55, 0.31], s: [a0, 2, 0.02], c: _.plasterDark, ol: 0 });
        }
    }
    f.frame = null;
  }
  function ft(f, U) {
    f.frame = bo(U.x, 0, U.z, 0, 1);
    const C = Bo;
    (f.add(g0, { p: [0, 0.5, 0], s: [2 * C + 0.3, 1, 2 * C + 0.3], f: It(_.granite), ol: q0 }),
      f.add(g0, { p: [0, 2.85, 0], s: [2 * C, 3.7, 2 * C], c: _.plaster, ol: q0 }),
      f.add(g0, { p: [0, 4.5, 0], s: [2 * C + 0.06, 0.4, 2 * C + 0.06], c: _.cream, ol: 0 }));
    for (const J of [-1, 1])
      for (const Z of [-1, 1])
        f.add(pt(f.n(8)), {
          p: [J * (C - 0.05), 2.85, Z * (C - 0.05)],
          s: [0.24, 3.7, 0.24],
          c: _.red,
          ol: 0,
        });
    for (const [J, Z, s0] of [
      [0, C + 0.02, 0],
      [C + 0.02, 0, Math.PI / 2],
    ]) {
      (f.add(yo(f.n(14, 8)), { p: [J, 2.9, Z], r: [0, s0, 0], s: 0.85, c: _.jadeEdge, ol: 0 }),
        f.add(new wt(0.88, 0.08, f.n(4, 3), f.n(16, 8)), {
          p: [J, 2.9, Z],
          r: [0, s0, 0],
          c: _.gold,
          ol: 0,
          min: 'high',
        }));
      for (const b0 of [0, Math.PI / 2])
        f.add(g0, { p: [J, 2.9, Z], r: [0, s0, b0], s: [1.6, 0.07, 0.04], c: _.gold, ol: 0, min: 'high' });
    }
    (f.add(g0, { p: [0, 4.95, 0], s: [2 * C + 0.4, 0.4, 2 * C + 0.4], c: _.bracket, ol: 0 }),
      f.add(g0, { p: [0, 4.77, 0], s: [2 * C + 0.45, 0.06, 2 * C + 0.45], c: _.gold, ol: 0 }));
    const [V, z] = f.tier === 'mid' ? f.q.roofB : f.q.roof,
      k = 2 * C + 2.2,
      P = 1.85,
      O = ho(k, k, 1.4, 0.6, { SU: V, SV: Math.max(2, z - 1), vMax: oe(k, k, P, P), snow: 0.45, seed: 31 });
    po(f, O, 5.1, 0, { tip: 0.45 });
    const a0 = 5.7,
      n0 = 2.2;
    f.add(g0, { p: [0, a0 - 0.1, 0], s: [2 * P + 0.2, 0.25, 2 * P + 0.2], c: _.redDark, ol: 0 });
    for (const J of [-1, 1])
      for (const Z of [-1, 1])
        f.add(pt(f.n(8)), { p: [J * P, a0 + n0 / 2, Z * P], s: [0.17, n0, 0.17], c: _.red, ol: _0 });
    for (const [J, Z, s0, b0] of [
      [0, 1, 2 * P, 0.1],
      [0, -1, 2 * P, 0.1],
      [1, 0, 0.1, 2 * P],
      [-1, 0, 0.1, 2 * P],
    ])
      (f.add(g0, { p: [J * P, a0 + 0.55, Z * P], s: [s0, 0.1, b0], c: _.red, ol: 0 }),
        f.add(g0, { p: [J * P, a0 + 0.25, Z * P], s: [s0, 0.5, b0 * 0.4], c: _.redDark, ol: 0, min: 'mid' }));
    if (U.kind === 'drum') {
      f.add(pt(f.n(16, 8)), {
        p: [0, a0 + 1.15, 0],
        r: [0, 0, Math.PI / 2],
        s: [0.85, 1.25, 0.85],
        c: _.red,
        ol: q0,
      });
      for (const J of [-1, 1])
        (f.add(yo(f.n(16, 8)), {
          p: [J * 0.63, a0 + 1.15, 0],
          r: [0, (J * Math.PI) / 2, 0],
          s: 0.82,
          c: 10787978,
          ol: 0,
        }),
          f.add(new wt(0.84, 0.05, 3, f.n(16, 8)), {
            p: [J * 0.6, a0 + 1.15, 0],
            r: [0, Math.PI / 2, 0],
            c: _.gold,
            ol: 0,
            min: 'mid',
          }));
      f.add(g0, { p: [0, a0 + 0.2, 0], s: [1.3, 0.4, 0.9], c: _.redDark, ol: 0 });
    } else {
      const J = new vo(
        [
          [0, 1.15],
          [0.35, 1.12],
          [0.48, 0.9],
          [0.52, 0.4],
          [0.68, 0.06],
          [0.7, 0],
          [0, 0],
        ].map(([Z, s0]) => new Zt(Z, s0)),
        f.n(14, 7),
      );
      (f.add(J, { p: [0, a0 + 0.45, 0], c: _.bronze, ol: q0 }),
        f.add(g0, { p: [0, a0 + 1.75, 0], s: [2 * P, 0.2, 0.22], c: _.redDark, ol: 0 }),
        f.add(new wt(0.12, 0.04, 3, 8), { p: [0, a0 + 1.65, 0], c: _.bronzeDark, ol: 0, min: 'mid' }));
    }
    f.add(g0, { p: [0, a0 + n0 + 0.12, 0], s: [2 * P + 0.4, 0.26, 2 * P + 0.4], c: _.bracket, ol: 0 });
    const N = ho(2 * P + 2, 2 * P + 2, 1.9, 0.85, { SU: V, SV: z, snow: 0.42, seed: 32 }),
      h0 = a0 + n0 + 0.25;
    (po(f, N, h0, 0, { tip: 0.5 }),
      f.add(Wt(f.n(8, 5), f.n(6, 4)), { p: [0, h0 + N.H + 0.2, 0], s: 0.22, c: _.gold, ol: _0 }),
      f.add(Wt(f.n(8, 5), f.n(6, 4)), { p: [0, h0 + N.H + 0.5, 0], s: 0.15, c: _.gold, ol: 0 }),
      (f.frame = null));
  }
  function V0(f, U) {
    const { D: C, st: V, depth: z, nc: k } = U,
      { DW: P, DH: O, BW: a0, BD: n0, PL: N, H1: h0 } = C;
    f.frame = U.F;
    const [J, Z] = f.q.roof;
    (f.add(g0, {
      p: [0, N / 2, (-n0 - 0.6 + 1.25) / 2],
      s: [2 * a0 + 1.6, N, n0 + 1.85],
      f: It(_.granite),
      ol: q0,
    }),
      f.add(g0, {
        p: [0, (N * 0.62) / 2, 1.25 + 0.24],
        s: [2 * P + 1.4, N * 0.62, 0.48],
        c: _.graniteLight,
        ol: _0,
      }),
      f.add(g0, {
        p: [0, (N * 0.3) / 2, 1.25 + 0.7],
        s: [2 * P + 1.8, N * 0.3, 0.46],
        c: _.graniteLight,
        ol: _0,
      }));
    for (const p0 of [-1, 1])
      f.add(g0, {
        p: [p0 * (P + 0.85), N * 0.75, 1.5],
        s: [0.3, N * 0.5, 0.95],
        f: It(_.granite),
        ol: _0,
        min: 'mid',
      });
    const s0 = a0 - P - 0.2;
    for (const p0 of [-1, 1]) {
      const L0 = p0 * (P + 0.2 + s0 / 2);
      if (
        (f.add(g0, { p: [L0, (N + h0) / 2, k], s: [s0, h0 - N, z], c: _.plaster, ol: q0 }),
        f.add(g0, { p: [L0, N + 0.45, k], s: [s0 + 0.02, 0.9, z + 0.08], f: It(_.granite), ol: 0 }),
        V.main)
      ) {
        const D0 = p0 * (P + 0.2 + s0 * 0.45),
          ut = 0.7,
          tt = 3.1;
        if (
          (f.add(g0, {
            p: [D0, N + tt / 2 + 0.05, ht + 0.02],
            s: [2 * ut + 0.4, tt + 0.35, 0.1],
            c: _.red,
            ol: 0,
          }),
          f.add(g0, { p: [D0, N + tt / 2, ht + 0.06], s: [2 * ut, tt, 0.1], c: _.lacquer, ol: 0 }),
          f.add(g0, { p: [D0, N + tt / 2, ht + 0.12], s: [0.04, tt, 0.02], c: _.dark, ol: 0 }),
          f.ok('mid'))
        )
          for (let St = 0; St < 5; St++)
            for (const At of [-0.45, -0.18, 0.18, 0.45])
              f.add(_o, { p: [D0 + At, N + 0.5 + St * 0.55, ht + 0.13], s: 0.06, c: _.gold, ol: 0 });
        for (const St of [-0.22, 0.22])
          f.add(yo(f.n(8, 6)), { p: [D0 + St, N + tt * 0.5, ht + 0.14], s: 0.12, c: _.gold, ol: 0 });
      } else {
        const D0 = N + 3;
        if (
          (f.add(yo(f.n(14, 8)), { p: [L0, D0, ht + 0.02], s: 0.62, c: _.jadeEdge, ol: 0 }),
          f.add(new wt(0.64, 0.08, f.n(4, 3), f.n(16, 8)), { p: [L0, D0, ht + 0.03], c: _.gold, ol: 0 }),
          f.ok('high'))
        )
          for (const ut of [0, Math.PI / 4, Math.PI / 2, -Math.PI / 4])
            f.add(g0, { p: [L0, D0, ht + 0.04], r: [0, 0, ut], s: [1.2, 0.05, 0.03], c: _.gold, ol: 0 });
      }
    }
    (f.add(g0, { p: [0, (N + O + h0) / 2, k], s: [2 * P + 0.4, h0 - N - O, z], c: _.plaster, ol: q0 }),
      f.add(g0, { p: [0, h0 - 0.25, k], s: [2 * a0 + 0.04, 0.5, z + 0.06], c: _.cream, ol: 0 }),
      f.add(g0, { p: [0, N + O + 0.16, ht - 0.1], s: [2 * P + 0.6, 0.34, 0.5], c: _.red, ol: _0 }));
    for (const p0 of [-1, 1])
      f.add(g0, { p: [p0 * (P + 0.1), N + O / 2, ht - 0.15], s: [0.22, O, 0.48], c: _.redDark, ol: 0 });
    (f.add(g0, { p: [0, N + 0.08, Do - 0.05], s: [2 * P, 0.16, 0.3], c: _.graniteDark, ol: 0 }),
      f.add(g0, { p: [0, N + 0.02, k - 0.2], s: [2 * P, 0.03, z - 0.6], c: 3025449, ol: 0, wx: !1 }));
    for (const p0 of [-1, 1])
      f.add(No, {
        p: [p0 * (P - 0.01), N + O / 2, (Do - n0 + 0.2) / 2],
        r: [0, (-p0 * Math.PI) / 2, 0],
        s: [n0 + Do - 0.2, O, 1],
        c: _.passage,
        ol: 0,
      });
    (f.add(No, { p: [0, N + O / 2, -n0 + 0.25], s: [2 * P, O, 1], c: _.dark, ol: 0 }),
      f.add(No, {
        p: [0, N + O - 0.01, (Do - n0) / 2],
        r: [Math.PI / 2, 0, 0],
        s: [2 * P, n0 + Do, 1],
        c: _.dark,
        ol: 0,
      }));
    const b0 = [P + 0.3, a0 - 0.05];
    for (const p0 of [-1, 1])
      for (const L0 of b0)
        (f.add(pt(f.n(10, 5)), { p: [p0 * L0, (N + h0) / 2, ht], s: [0.24, h0 - N, 0.24], c: _.red, ol: _0 }),
          f.add(pt(f.n(10, 5)), {
            p: [p0 * L0, N + 0.14, ht],
            s: [0.34, 0.28, 0.34],
            f: It(_.granite),
            ol: 0,
            min: 'mid',
          }));
    const [f0, M0] = C.board;
    if (
      (f.add(g0, { p: [0, Ee(C), ht + 0.12], s: [f0, M0, 0.16], c: _.gold, ol: q0 }),
      f.add(g0, { p: [0, h0 + 0.25, k], s: [2 * a0 + 0.5, 0.5, z + 0.5], c: _.bracket, ol: 0 }),
      f.add(g0, { p: [0, h0 + 0.03, k], s: [2 * a0 + 0.56, 0.07, z + 0.56], c: _.gold, ol: 0 }),
      f.ok('high'))
    ) {
      const p0 = Math.round((2 * a0) / 0.75);
      for (let L0 = 0; L0 <= p0; L0++)
        f.add(g0, {
          p: [-a0 + (2 * a0 * L0) / p0, h0 + 0.3, ht + 0.27],
          s: [0.3, 0.26, 0.12],
          c: L0 & 1 ? _.gold : _.bracketDark,
          ol: 0,
        });
    }
    const N0 = a0 - 1.4,
      S0 = (z - 1.6) / 2,
      z0 = 2 * a0 + 2.4,
      v0 = z + 2.4,
      U0 = ho(z0, v0, C.R1, 0.75, { SU: J, SV: Z, vMax: oe(z0, v0, N0, S0), snow: 0.4, seed: 11 + U.gi });
    po(f, U0, h0 + 0.5, k, { tip: V.main ? 0.6 : 0.5 });
    const nt = h0 + 0.8,
      dt = nt + C.UH;
    f.add(g0, { p: [0, (nt + dt) / 2, k], s: [2 * N0, C.UH, 2 * S0], c: _.cream, ol: q0 });
    const mt = V.main ? [-N0, -N0 / 3, N0 / 3, N0] : [-N0, 0, N0];
    for (const p0 of mt)
      f.add(pt(f.n(8, 5)), { p: [p0, (nt + dt) / 2, k + S0], s: [0.17, C.UH, 0.17], c: _.red, ol: 0 });
    for (let p0 = 0; p0 + 1 < mt.length; p0++) {
      const L0 = (mt[p0] + mt[p0 + 1]) / 2,
        D0 = mt[p0 + 1] - mt[p0] - 0.5;
      if (
        (f.add(g0, {
          p: [L0, dt - C.UH * 0.42, k + S0 + 0.02],
          s: [D0, C.UH * 0.5, 0.04],
          c: _.redDark,
          ol: 0,
        }),
        f.ok('high'))
      )
        for (let ut = 1; ut < 4; ut++)
          f.add(g0, {
            p: [L0 - D0 / 2 + (D0 * ut) / 4, dt - C.UH * 0.42, k + S0 + 0.05],
            s: [0.04, C.UH * 0.5, 0.02],
            c: _.gold,
            ol: 0,
          });
    }
    (V.main &&
      (f.add(g0, { p: [0, dt - C.UH * 0.45, k + S0 + 0.06], s: [0.75, 1.15, 0.1], c: _.gold, ol: _0 }),
      f.add(g0, { p: [0, dt - C.UH * 0.45, k + S0 + 0.12], s: [0.55, 0.95, 0.02], c: 2634816, ol: 0 })),
      f.add(g0, { p: [0, dt + 0.15, k], s: [2 * N0 + 0.4, 0.3, 2 * S0 + 0.4], c: _.bracket, ol: 0 }),
      f.add(g0, { p: [0, dt + 0.02, k], s: [2 * N0 + 0.45, 0.05, 2 * S0 + 0.45], c: _.gold, ol: 0 }));
    const Y0 = ho(2 * N0 + 2.3, 2 * S0 + 2.3, C.R2, 0.9, { SU: J, SV: Z, snow: 0.38, seed: 21 + U.gi });
    (po(f, Y0, dt + 0.3, k, { tip: V.main ? 0.65 : 0.55 }), (f.section = 'gate-lanterns'));
    for (const p0 of U.lanterns)
      (f.add(g0, {
        p: [p0.t, h0 + 0.05, (ht + p0.n) / 2 + 0.1],
        s: [0.12, 0.12, p0.n - ht + 0.5],
        c: _.redDark,
        ol: 0,
      }),
        f.add(pt(3), {
          p: [p0.t, (h0 + p0.y + p0.r) / 2, p0.n],
          s: [0.015, h0 - p0.y - p0.r, 0.015],
          c: _.dark,
          ol: 0,
          min: 'mid',
        }),
        f.add(pt(f.n(10, 5)), {
          p: [p0.t, p0.y + p0.r * 1.08, p0.n],
          s: [p0.r * 0.6, 0.12, p0.r * 0.6],
          c: _.gold,
          ol: 0,
        }),
        f.add(pt(f.n(10, 5)), {
          p: [p0.t, p0.y - p0.r * 1.08, p0.n],
          s: [p0.r * 0.6, 0.12, p0.r * 0.6],
          c: _.gold,
          ol: 0,
          min: 'mid',
        }),
        f.add(io(f.n(5, 4)), {
          p: [p0.t, p0.y - p0.r * 1.08 - 0.3, p0.n],
          r: [Math.PI, 0, 0],
          s: [0.08, 0.45, 0.08],
          c: _.red,
          ol: 0,
          min: 'mid',
        }));
    f.section = 'gate-poles';
    for (const p0 of U.poles)
      (f.add(g0, { p: [p0.t, 0.3, p0.n], s: [0.8, 0.6, 0.8], f: It(_.granite), ol: _0 }),
        f.add(pt(f.n(8, 5)), { p: [p0.t, C.pole / 2, p0.n], s: [0.12, C.pole, 0.12], c: _.red, ol: _0 }),
        f.add(Wt(f.n(8, 5), f.n(6, 4)), {
          p: [p0.t, C.pole + 0.12, p0.n],
          s: 0.18,
          c: _.gold,
          ol: 0,
          min: 'mid',
        }),
        f.add(io(f.n(6, 4)), { p: [p0.t, C.pole + 0.5, p0.n], s: [0.13, 0.55, 0.13], c: _.gold, ol: 0 }),
        f.add(pt(f.n(5, 4)), {
          m: Xo([p0.t, C.pole - 0.3, p0.n], [p0.t + p0.s * (C.banner[0] + 0.35), C.pole - 0.3, p0.n], 0.05),
          c: _.goldDark,
          ol: 0,
        }));
    for (const p0 of U.statues) $(f, U, p0);
    return ((f.frame = null), K(f, U));
  }
  function $(f, U, C) {
    const V = f.section;
    f.section = 'statues';
    const z = U.D.PL,
      k = new ro().multiplyMatrices(U.F, X0([C.t, z, C.n], [0, -C.s * 0.18, 0], 1.15)),
      P = (Z, s0) => f.add(Z, { ...s0, frame: k });
    (P(g0, { p: [0, 0.3, 0], s: [1, 0.6, 1], f: It(_.granite), ol: _0 }),
      P(g0, { p: [0, 0.64, 0], s: [0.86, 0.08, 0.86], c: _.graniteDark, ol: 0, min: 'mid' }));
    const O = 0.68,
      a0 = _.statue,
      n0 = _.statueDark,
      N = { high: 9, mid: 5, low: 5 }[f.tier],
      h0 = { high: 6, mid: 3, low: 3 }[f.tier],
      J = It(a0, 0.42);
    if (U.st.beast === 'crane') {
      (P(new O0(0.32, 0.4, 0.3, f.n(7, 5)), { p: [0, O + 0.15, 0], f: It(_.rockDark, 0.7), ol: 0, flat: !0 }),
        P(pt(4), { p: [0, O + 0.62, 0.02], s: [0.04, 0.65, 0.04], c: n0, ol: 0 }),
        P(pt(4), { m: Xo([0.02, O + 0.7, 0.05], [0.1, O + 0.95, -0.1], 0.035), c: n0, ol: 0, min: 'mid' }),
        P(Wt(N, h0), { p: [0, O + 1.15, -0.05], r: [-0.35, 0, 0], s: [0.3, 0.3, 0.48], f: J, ol: _0 }));
      for (const Z of [-1, 1])
        P(Wt(N, h0), {
          p: [Z * 0.2, O + 1.17, -0.12],
          r: [-0.4, 0, 0],
          s: [0.1, 0.24, 0.42],
          c: n0,
          ol: 0,
          min: 'mid',
        });
      (P(io(f.n(5, 4)), { p: [0, O + 1.06, -0.48], r: [-2, 0, 0], s: [0.14, 0.35, 0.1], c: _.dark, ol: 0 }),
        P(pt(f.n(6, 4)), { m: Xo([0, O + 1.3, 0.2], [0, O + 1.85, 0.32], 0.07), c: a0, ol: _0 }),
        P(Wt(N, h0), { p: [0, O + 1.92, 0.33], s: 0.13, c: a0, ol: _0 }),
        P(Wt(f.n(6, 4), f.n(4, 3)), { p: [0, O + 2.02, 0.31], s: [0.07, 0.04, 0.07], c: _.red, ol: 0 }),
        P(io(f.n(5, 4)), {
          p: [0, O + 1.9, 0.55],
          r: [Math.PI / 2 - 0.15, 0, 0],
          s: [0.04, 0.32, 0.04],
          c: _.gold,
          ol: 0,
        }),
        P(g0, {
          p: [0, O + 1.42, 0.24],
          r: [0.3, 0, 0],
          s: [0.24, 0.14, 0.05],
          c: _.red,
          ol: 0,
          min: 'mid',
        }));
    } else if (U.st.beast === 'tiger') {
      const Z = (s0, b0, f0, M0, N0, S0, z0, v0) => {
        if (N0 > 0.75) {
          v0.copy(Dt(_.snow));
          return;
        }
        const U0 = b0 - z - O;
        v0.copy(Dt(((Math.floor(U0 * 6.5 + s0 * 1.3) % 3) + 3) % 3 === 0 && U0 > 0.2 ? n0 : a0));
      };
      (P(Wt(N, h0), { p: [0, O + 0.42, -0.2], s: [0.45, 0.42, 0.5], f: Z, ol: _0 }),
        P(Wt(N, h0), { p: [0, O + 0.85, 0.08], s: [0.36, 0.48, 0.34], f: Z, ol: _0 }),
        P(Wt(N, h0), { p: [0, O + 1.42, 0.2], s: [0.4, 0.36, 0.36], f: It(a0, 0.5), ol: _0 }),
        P(Wt(f.n(8, 5), f.n(6, 4)), { p: [0, O + 1.32, 0.5], s: [0.2, 0.14, 0.14], c: _.statueDark, ol: 0 }));
      for (const s0 of [-1, 1])
        (P(io(f.n(5, 4)), {
          p: [s0 * 0.26, O + 1.75, 0.15],
          r: [0, 0, -s0 * 0.4],
          s: [0.11, 0.2, 0.08],
          c: a0,
          ol: 0,
        }),
          P(pt(f.n(6, 4)), { p: [s0 * 0.2, O + 0.38, 0.35], s: [0.11, 0.75, 0.11], c: a0, ol: 0 }),
          P(Wt(f.n(6, 4), f.n(5, 3)), {
            p: [s0 * 0.2, O + 0.06, 0.42],
            s: [0.14, 0.08, 0.17],
            c: a0,
            ol: 0,
            min: 'mid',
          }),
          P(Wt(f.n(6, 4), f.n(5, 3)), {
            p: [s0 * 0.14, O + 1.45, 0.52],
            s: 0.05,
            c: _.gold,
            ol: 0,
            min: 'mid',
          }));
      (P(new wt(0.32, 0.06, f.n(5, 3), f.n(9, 5), Math.PI * 1.1), {
        p: [C.s * 0.38, O + 0.35, -0.45],
        r: [0, Math.PI / 2, 0.5],
        c: a0,
        ol: 0,
        min: 'mid',
      }),
        P(io(f.n(8, 5)), {
          p: [0, O + 1, 0.33],
          r: [Math.PI / 2 - 0.25, 0, 0],
          s: [0.3, 0.18, 0.12],
          c: _.red,
          ol: 0,
        }),
        P(Wt(f.n(6, 4), f.n(5, 3)), { p: [0, O + 0.92, 0.44], s: 0.07, c: _.gold, ol: 0 }));
    } else {
      (P(Wt(N, f.n(6, 4)), {
        p: [0, O, -0.05],
        s: [0.55, 0.42, 0.68],
        f: (Z, s0, b0, f0, M0, N0, S0, z0) => z0.copy(Dt(M0 > 0.8 ? _.snow : (S0 >> 1) % 3 === 0 ? n0 : a0)),
        ol: _0,
        flat: !0,
      }),
        P(pt(f.n(10, 6)), { p: [0, O + 0.04, -0.05], s: [0.6, 0.08, 0.72], c: n0, ol: 0 }),
        P(Wt(N, h0), { p: [0, O + 0.2, 0.68], s: [0.2, 0.18, 0.26], f: J, ol: _0 }));
      for (const Z of [-1, 1])
        for (const s0 of [-1, 1])
          P(Wt(f.n(6, 4), f.n(5, 3)), {
            p: [Z * 0.45, O + 0.06, s0 * 0.42],
            s: [0.16, 0.1, 0.2],
            c: a0,
            ol: 0,
            min: 'mid',
          });
      (P(g0, { p: [0, O + 0.95, -0.08], s: [0.62, 1.1, 0.18], f: It(7304315, 0.6), ol: _0 }),
        P(pt(f.n(10, 6)), {
          p: [0, O + 1.5, -0.08],
          r: [Math.PI / 2, 0, 0],
          s: [0.31, 0.18, 0.31],
          f: It(7304315, 0.45),
          ol: 0,
        }),
        P(g0, { p: [0, O + 0.95, 0.02], s: [0.36, 0.7, 0.02], c: _.gold, ol: 0, min: 'mid' }),
        P(g0, { p: [0, O + 0.95, 0.034], s: [0.3, 0.62, 0.01], c: 2634816, ol: 0, min: 'mid' }),
        P(g0, {
          p: [0, O + 0.42, 0.62],
          r: [-0.5, 0, 0],
          s: [0.3, 0.16, 0.04],
          c: _.red,
          ol: 0,
          min: 'mid',
        }));
    }
    f.section = V;
  }
  function K(f, U) {
    const { D: C, gi: V } = U,
      { DW: z, DH: k, PL: P, BW: O, BD: a0, H1: n0 } = C,
      N = f.tier === 'low',
      h0 = f.tier === 'high',
      J = gs(N),
      Z = f.q.thin,
      s0 = f.q.med,
      b0 = Z || s0,
      f0 = st(500 + V),
      M0 = { b: [[], []], d1: [[], []], d2: [[], []], d3: [[], []] },
      N0 = _o,
      S0 = new wt(0.17, 0.035, N ? 3 : 5, N ? 6 : 10);
    [-1, 1].forEach((F, o0) => {
      const u0 = M0.b[o0],
        y0 = z - 0.03,
        E0 = F * (z / 2 + 0);
      if ((u0.push({ g: g0, m: X0([E0, k / 2, 0], null, [y0, k, 0.2]), c: _.lacquer, ol: b0 }), !e)) {
        if (!N) {
          for (const ct of [0.32, k - 0.32])
            u0.push({ g: g0, m: X0([E0, ct, 0.105], null, [y0 - 0.14, 0.1, 0.03]), c: _.gold, ol: 0 });
          u0.push({
            g: g0,
            m: X0([F * (z - 0.07), k / 2, 0.105], null, [0.06, k - 0.1, 0.02]),
            c: _.lacquerHi,
            ol: 0,
          });
        }
        const J0 = N ? 0 : h0 ? (U.st.main ? 9 : 7) : 5,
          it = h0 ? (U.st.main ? 5 : 4) : 3;
        for (let ct = 0; ct < J0; ct++)
          for (let xt = 0; xt < it; xt++) {
            const oo = 0.7 + ((k - 1.4) * ct) / (J0 - 1),
              Et = F * (0.36 + ((z - 0.75) * xt) / (it - 1));
            (Math.abs(oo - k * 0.48) < 0.42 && Math.abs(Et - F * 0.45) < 0.4) ||
              u0.push({ g: N0, m: X0([Et, oo, 0.12], null, h0 ? 0.065 : 0.08), c: _.gold, ol: 0 });
          }
        const at = k * 0.48,
          K0 = F * 0.45;
        if ((u0.push({ g: yo(N ? 8 : 12), m: X0([K0, at, 0.106], null, 0.28), c: _.gold, ol: 0 }), !N)) {
          for (const ct of [-0.09, 0.09])
            u0.push({ g: yo(6), m: X0([K0 + ct, at + 0.05, 0.11], null, 0.045), c: _.dark, ol: 0 });
          u0.push({ g: g0, m: X0([K0, at + 0.14, 0.11], null, [0.26, 0.04, 0.01]), c: _.goldDark, ol: 0 });
        }
        u0.push({ g: S0, m: X0([K0, at - 0.2, 0.13]), c: _.gold, ol: N ? 0 : Z });
      }
      const rt = (J0, it, at) =>
          J0.push({ g: J, m: X0([it, at, 0], [0.15 + f0() * 0.35, (f0() - 0.5) * 0.6, 0]), ol: 0 }),
        Pt = (J0, it, at, K0, ct = _.soot) =>
          J0.push({
            g: lo(K0, K0 * 0.85, N ? 7 : 11, f0),
            m: X0([it, at, 0.112 + J0.length * 4e-4]),
            c: ct,
            ol: 0,
          }),
        Mt = (J0, it, at) => {
          (J0.push({ g: lo(0.16, 0.1, 7, f0), m: X0([it, at, 0.114], [0, 0, f0() * 3]), c: 13146730, ol: 0 }),
            J0.push({
              g: lo(0.06, 0.03, 5, f0),
              m: X0([it, at, 0.116], [0, 0, f0() * 3]),
              c: 2759186,
              ol: 0,
            }));
        },
        fo = (J0, it, at, K0) => {
          if (
            (J0.push({ g: lo(K0 * 1.3, K0 * 1.15, 9, f0, 0.4), m: X0([it, at, 0.115]), c: 13146730, ol: 0 }),
            J0.push({ g: lo(K0, K0 * 0.85, 9, f0, 0.4), m: X0([it, at, 0.118]), c: 460037, ol: 0 }),
            !N)
          )
            for (let ct = 0; ct < 5; ct++) {
              const xt = (ct / 5) * Math.PI * 2 + f0();
              J0.push({
                g: io(3),
                m: X0(
                  [it + Math.cos(xt) * K0 * 1.05, at + Math.sin(xt) * K0 * 0.9, 0.2],
                  [Math.PI / 2 - 0.3, 0, xt - Math.PI / 2],
                  [0.03, 0.26 + f0() * 0.12, 0.03],
                ),
                c: 14200954,
                ol: 0,
              });
            }
        },
        Q0 = () => F * (0.25 + f0() * (z - 0.5));
      (Pt(M0.d1[o0], F * z * 0.45, 0.45, 0.55),
        Mt(M0.d1[o0], Q0(), 1.2 + f0() * 2),
        Mt(M0.d1[o0], Q0(), 1 + f0() * 2.5),
        Mt(M0.d1[o0], Q0(), 0.8 + f0() * 2.5));
      for (let J0 = 0; J0 < 3; J0++) rt(M0.d1[o0], Q0(), 1 + f0() * (k - 1.8));
      (ee(M0.d2[o0], F * z * 0.5, k * 0.55, F > 0 ? 0.6 : 2.4, N ? 3 : 5, 0.34, 0.09, 0.119, f0, 13146730),
        ee(M0.d2[o0], F * z * 0.3, k * 0.25, F > 0 ? -0.9 : 4, N ? 2 : 4, 0.3, 0.08, 0.119, f0, 13146730),
        F > 0 ? fo(M0.d2[o0], F * z * 0.62, k * 0.33, 0.36) : Mt(M0.d2[o0], F * z * 0.6, k * 0.4),
        Pt(M0.d2[o0], F * z * 0.3, k * 0.62, 0.42, 3811872),
        rt(M0.d2[o0], Q0(), 1 + f0() * (k - 2)),
        Pt(M0.d3[o0], F * z * 0.5, 0.7, 0.9),
        fo(M0.d3[o0], F * z * 0.42, k * 0.72, 0.32),
        ee(M0.d3[o0], F * z * 0.15, k * 0.25, F > 0 ? 1.2 : 2, N ? 3 : 5, 0.36, 0.1, 0.12, f0, 14200954),
        rt(M0.d3[o0], Q0(), 1 + f0() * (k - 2)));
    });
    const z0 = X0([z, k - 0.25, 0])
        .multiply(X0(null, [-0.06, -0.62, 0.11, 'YXZ']))
        .multiply(X0([-z, -(k - 0.25), 0])),
      v0 = X0([-z, 0, 0])
        .multiply(X0(null, [0, 0.16, 0]))
        .multiply(X0([z, 0, 0])),
      U0 = (F, o0) => F.map((u0) => ({ ...u0, m: u0.m.clone().premultiply(o0) })),
      nt = [
        [...M0.b[0], ...M0.b[1]],
        [...M0.d1[0], ...M0.d1[1]],
        [...M0.d2[0], ...M0.d2[1]],
        [
          ...U0([...M0.b[0], ...M0.d1[0], ...M0.d2[0], ...M0.d3[0]], v0),
          ...U0([...M0.b[1], ...M0.d1[1], ...M0.d2[1], ...M0.d3[1]], z0),
        ],
      ],
      dt = Dt(_.frost),
      mt = (F) => {
        for (let o0 = 0; o0 < F.nb; o0++) {
          const u0 = F.pos[o0 * 3 + 1],
            y0 = u0 < 1.5 ? 0.1 * (1 - u0 / 1.5) : 0;
          if (y0 > 0)
            for (let E0 = 0; E0 < 3; E0++) {
              const rt = o0 * 3 + E0;
              F.col[rt] += ([dt.r, dt.g, dt.b][E0] - F.col[rt]) * y0;
            }
        }
      },
      Y0 = $e(nt, b0 > 0, !1, mt),
      p0 = new Vt(Y0.geo, Uo);
    ((p0.castShadow = !1),
      (p0.receiveShadow = f.q.cast),
      (p0.rotation.order = 'YXZ'),
      (p0.name = 'sanctuaryDoors-' + U.G.id));
    const L0 = e == null ? void 0 : e(p0, z, k, v0, z0),
      D0 = st(700 + V),
      ut = [[], [], [], [], []],
      tt = (F, o0, u0) => f.add(o0, { ...u0, frame: U.F, list: ut[F] }),
      St = N ? _o : as,
      At = (F, o0) => {
        N && (o0 = Math.ceil(o0 / 2));
        for (let u0 = 0; u0 < o0; u0++) {
          let y0 = (D0() * 2 - 1) * (O - 0.4);
          (Math.abs(y0) < z + 0.5 && (y0 = Math.sign(y0 || 1) * (z + 0.5 + D0() * (O - z - 0.9))),
            tt(F, J, {
              p: [y0, P + 1 + D0() * (n0 - P - 2), ht - 0.02],
              r: [0.15 + D0() * 0.35, (D0() - 0.5) * 0.6, 0],
              ol: 0,
            }));
        }
      },
      Gt = (F, o0) => {
        N && (o0 = Math.ceil(o0 / 2));
        for (let u0 = 0; u0 < o0; u0++)
          tt(F, J, {
            p: [(D0() - 0.5) * 2 * (O + 0.5), -0.1, 2.2 + D0() * 3],
            r: [-(0.55 + D0() * 0.4), (D0() - 0.5) * 0.8, 0, 'YXZ'],
            ol: 0,
          });
      },
      Rt = (F, o0, u0, y0, E0 = 2761245) =>
        tt(F, lo(y0, y0 * 0.8, N ? 7 : 12, D0, 0.3), { p: [o0, u0, ht + 0.012 + F * 0.002], c: E0, ol: 0 }),
      Ot = (F, o0, u0, y0) =>
        tt(F, lo(y0, y0 * 0.7, N ? 6 : 10, D0, 0.35), {
          p: [o0, 0.02 + F * 0.002, u0],
          r: [-Math.PI / 2, 0, D0() * 3],
          c: 11975876,
          ol: 0,
        }),
      co = (F, o0, u0, y0) => {
        for (let E0 = 0; E0 < o0; E0++)
          tt(F, g0, {
            p: [(D0() - 0.5) * 2 * y0, 0.05, u0 + D0() * 1.6],
            r: [D0() * 0.4, D0() * 3, D0() * 0.4],
            s: [0.34, 0.06, 0.24],
            c: E0 & 1 ? _.jade : _.jadeDark,
            ol: 0,
          });
      },
      To = (F, o0, u0) => {
        for (let y0 = 0; y0 < o0; y0++) {
          const E0 = (D0() < 0.5 ? -1 : 1) * (z * 0.4 + D0() * (z + 0.6)),
            rt = u0 * (0.6 + D0() * 0.7);
          tt(F, St, {
            p: [E0, P * (Math.abs(E0) < z + 1 ? 1 : 0) + rt * 0.4, 0.6 + D0() * 1.2],
            r: [D0() * 3, D0() * 3, D0() * 3],
            s: [rt * 1.3, rt, rt * 1.1],
            c: D0() < 0.5 ? _.granite : _.graniteDark,
            flat: !0,
            ol: N ? 0 : Z,
          });
        }
      },
      jo = (F, o0, u0) => {
        for (const [y0, E0, rt, Pt] of o0) {
          const Mt = U.F.clone();
          ee(ut[F], y0, E0, rt, N ? Math.min(Pt, 3) : Pt, 0.4, u0, ht + 0.015, D0, 12365468, Mt);
        }
      };
    (Rt(1, -z - 0.6, P + 0.8, 0.6),
      Rt(1, z + 0.7, P + 1.6, 0.5),
      At(1, 4),
      Gt(1, 6),
      Ot(1, -1.2, 2.6, 1.2),
      Ot(1, 1.4, 3.4, 1),
      Ot(1, 0.2, 4.4, 1.3),
      jo(
        2,
        [
          [-z - 0.5, P + 3, 2.4, 6],
          [z + 0.5, P + 2.6, 0.7, 6],
          [-(O - 0.6), P + 1.6, 1.8, 5],
          [O - 0.6, P + 3.4, 2.8, 5],
        ],
        0.11,
      ));
    for (const [F, o0, u0] of [
      [z + 1.3, P + 1.5, 0.45],
      [-(z + 1.5), P + 3.6, 0.36],
    ])
      if ((tt(2, lo(u0, u0 * 0.75, N ? 7 : 10, D0, 0.4), { p: [F, o0, ht + 0.02], c: _.brick, ol: 0 }), !N))
        for (let y0 = 0; y0 < 2; y0++)
          tt(2, No, {
            p: [F, o0 - u0 * 0.3 + y0 * u0 * 0.45, ht + 0.024],
            s: [u0 * 1.2, 0.035, 1],
            c: 6116688,
            ol: 0,
          });
    {
      const F = (C.BD + ht + 2.4) / 2,
        o0 = Math.atan2(C.R1 * (0.28 + 1.44 * 0.18), F),
        u0 = U.nc + F * (1 - 0.18),
        y0 = n0 + 0.5 + C.R1 * (0.28 * 0.18 + 0.72 * 0.0324) + 0.03;
      (tt(2, lo(0.7, 0.32, N ? 7 : 10, D0, 0.3), {
        p: [U.burnT * O * 0.5, y0, u0],
        r: [-Math.PI / 2 + o0, 0, 0],
        c: 3810848,
        ol: 0,
      }),
        co(2, N ? 2 : 8, 1.3, O * 0.7));
    }
    for (let F = 0; F < 3; F++)
      tt(2, g0, {
        p: [(F - 1) * 1.6 + (D0() - 0.5), 0.06, 1.7 + D0() * 1.2],
        r: [0.05, D0() * 3, 0.1],
        s: [0.32, 0.08, 1.3 + D0() * 0.6],
        c: F === 1 ? _.lacquerHi : _.lacquer,
        ol: N ? 0 : Z,
      });
    if (!N)
      for (let F = 0; F < 6; F++)
        tt(2, g0, {
          p: [(D0() - 0.5) * 3, 0.03, 1.2 + D0() * 1.5],
          r: [0, D0() * 3, 0],
          s: [0.05, 0.03, 0.3 + D0() * 0.3],
          c: 14200954,
          ol: 0,
        });
    (Rt(2, 0, P + k + 0.6, 0.8, 3813417),
      At(2, 3),
      Gt(2, 4),
      Rt(3, -0.3, n0 - 0.6, 1.2, 2761245),
      Rt(3, 0.5, P + k + 0.2, 1.1, 2366488),
      Rt(3, -z - 0.4, P + 2.6, 0.8, 2761245),
      jo(
        3,
        [
          [-(O - 0.4), P + 3.6, -0.6, 6],
          [O - 0.5, P + 1.2, 2.2, 6],
          [z + 0.6, n0 - 0.9, -1.4, 5],
        ],
        0.13,
      ),
      To(3, N ? 3 : 9, 0.24),
      co(3, N ? 2 : 6, 0.8, z + 1.5),
      At(3, 3),
      Gt(3, 4));
    {
      const F = (C.BD + ht + 2.4) / 2,
        o0 = Math.atan2(C.R1 * (0.28 + 1.44 * 0.25), F),
        u0 = U.nc + F * (1 - 0.25),
        y0 = n0 + 0.5 + C.R1 * (0.28 * 0.25 + 0.72 * 0.0625) + 0.04;
      (tt(4, lo(O * 0.5, 0.42, N ? 8 : 14, D0, 0.3), {
        p: [U.burnT * O * 0.25, y0, u0],
        r: [-Math.PI / 2 + o0, 0, 0],
        c: 3811874,
        ol: 0,
      }),
        tt(4, lo(O * 0.32, 0.26, N ? 7 : 11, D0, 0.3), {
          p: [U.burnT * O * 0.25, y0 + 0.012, u0],
          r: [-Math.PI / 2 + o0, 0, 0],
          c: 1314316,
          ol: 0,
        }));
      for (let E0 = 0; E0 < 4; E0++)
        tt(4, g0, {
          p: [(D0() - 0.5) * 2 * (z + 1), 0.07, 2.6 + D0() * 1.4],
          r: [0.04, D0() * 3, 0.1],
          s: [0.3, 0.1, 1 + D0() * 0.8],
          c: E0 & 1 ? _.char : 3808278,
          ol: N ? 0 : Z,
        });
    }
    const Io = $e(ut.slice(1), Z > 0, !0),
      R = new Vt(Io.geo, Uo);
    ((R.matrixAutoUpdate = !1),
      (R.castShadow = !1),
      (R.receiveShadow = f.q.cast),
      (R.visible = !1),
      (R.name = 'sanctuaryDamage-' + U.G.id));
    const W = st(900 + V),
      Y = z + 0.5,
      i0 = k * 0.72,
      E = 1.8,
      H = 1.9,
      t0 = Do + (H - E) / 2,
      Q = (H + E) / 2,
      r0 = [],
      l0 = (F, o0) => f.add(F, { ...o0, frame: null, list: r0 });
    l0(new H0(1, N ? 8 : 12, N ? 3 : 5, 0, Math.PI * 2, 0, Math.PI / 2), {
      p: [0, -0.05, t0],
      s: [Y, i0 * 0.86, Q],
      flat: !0,
      f: (F, o0, u0, y0, E0, rt, Pt, Mt) =>
        Mt.copy(Dt(E0 > 0.8 ? 13225168 : Zo(Pt, 7, V) < 0.5 ? 8025196 : 6183251)),
      ol: Z,
    });
    const X = [_.granite, _.graniteDark, _.graniteLight, _.plaster, _.plasterDark, 6117459],
      m0 = N ? 8 : 26;
    for (let F = 0; F < m0; F++) {
      let o0, u0;
      do ((o0 = W() * 2 - 1), (u0 = W() * 2 - 1));
      while (o0 * o0 + u0 * u0 > 1);
      const y0 = Math.sqrt(Math.max(0, 1 - o0 * o0 - u0 * u0)) * i0 * 0.86,
        E0 = (0.22 + W() * 0.3) * (1.25 - (0.5 * y0) / i0) * 1.15;
      l0(St, {
        p: [o0 * Y * 1.02, y0 + E0 * 0.15, t0 + u0 * Q],
        r: [W() * 3, W() * 3, W() * 3],
        s: [E0 * (1 + W() * 0.5), E0 * (0.7 + W() * 0.4), E0 * (1 + W() * 0.4)],
        flat: !0,
        c: X[(W() * X.length) | 0],
        ol: 0,
      });
    }
    for (let F = 0; F < (N ? 3 : 7); F++) {
      const o0 = (W() * 2 - 1) * 0.8,
        u0 = (W() * 2 - 1) * 0.6,
        y0 = Math.sqrt(Math.max(0, 1 - o0 * o0 - u0 * u0)) * i0 * 0.8,
        E0 = 1.6 + W() * 1.6,
        rt = X0([o0 * Y, y0, t0 + u0 * Q], [0.25 + W() * 0.6, W() * Math.PI * 2, W() * 0.3, 'YXZ']);
      (l0(g0, {
        m: rt.clone().multiply(X0(null, null, [0.24, 0.24, E0])),
        c: F % 3 === 0 ? _.redDark : _.char,
        ol: Z,
      }),
        l0(g0, { m: rt.clone().multiply(X0([0, 0, E0 / 2], null, [0.25, 0.25, 0.16])), c: _.ember, ol: 0 }));
    }
    for (let F = 0; F < 3; F++) {
      const o0 = (F - 1) * 0.55 + (W() - 0.5) * 0.2,
        u0 = 0.3 + W() * 0.4,
        y0 = Math.sqrt(Math.max(0, 1 - o0 * o0 - u0 * u0)) * i0 * 0.86,
        E0 = X0(
          [o0 * Y, y0 * 0.9 + 0.12, t0 + u0 * Q],
          [-0.9 - W() * 0.4, (W() - 0.5) * 1.2, (W() - 0.5) * 0.8],
        ),
        rt = 0.9 + W() * 0.6,
        Pt = 1.2 + W() * 0.7;
      if ((l0(g0, { m: E0.clone().multiply(X0(null, null, [rt, Pt, 0.16])), c: _.lacquer, ol: Z }), !N))
        for (let Mt = 0; Mt < 4; Mt++)
          l0(_o, {
            m: E0.clone().multiply(
              X0([((Mt % 2) - 0.5) * rt * 0.5, ((Mt >> 1) - 0.5) * Pt * 0.5, 0.1], null, 0.07),
            ),
            c: _.gold,
            ol: 0,
          });
    }
    l0(pt(N ? 6 : 10), {
      p: [-Y * 0.7, 0.35, t0 + Q * 0.6],
      r: [Math.PI / 2, 0.6, 0],
      s: [0.24, 1.4, 0.24],
      c: _.red,
      ol: Z,
    });
    for (let F = 0; F < (N ? 2 : 7); F++)
      l0(g0, {
        p: [(W() - 0.5) * 2 * Y, i0 * 0.3 + W() * i0 * 0.4, t0 + (W() - 0.3) * Q],
        r: [W(), W() * 3, W()],
        s: [0.36, 0.06, 0.26],
        c: _.jade,
        ol: 0,
      });
    l0(yo(N ? 8 : 14), {
      p: [0, 0.03, t0 + Q * 0.45],
      r: [-Math.PI / 2, 0, 0],
      s: [Y * 1.5, Q * 1.25, 1],
      c: 3813676,
      ol: 0,
    });
    const I0 = Math.atan2(U.G.nx, U.G.nz),
      C0 = new ro().makeRotationY(I0).setPosition(U.G.x, 0, U.G.z),
      T0 = f.q.cast ? qo(r0, Z > 0) : ve(qo(r0, !1), C0),
      W0 = new Vt(re(T0), Uo);
    return (
      (W0.castShadow = f.q.cast),
      (W0.receiveShadow = f.q.cast),
      (W0.visible = !1),
      (W0.name = 'sanctuaryHeap-' + U.G.id),
      W0.position.set(U.G.x, 0, U.G.z),
      (W0.rotation.y = I0),
      { doors: p0, ds: Y0, dmg: R, dmgSet: Io, heap: W0, setPanels: L0 }
    );
  }
  function e0(f) {
    const [U, C] = f.q.roofB,
      V = (J) => (J * Math.PI) / 180,
      z = (J, Z) => [Lo[0] + Math.cos(V(Z)) * J, Lo[1] + Math.sin(V(Z)) * J],
      k = (J) => [Math.cos(V(J)), Math.sin(V(J))];
    let P = 0;
    for (const J of uo) {
      f.frame = null;
      const Z = 24,
        s0 = 24;
      f.add(yo(Z), { p: [Lo[0], J.y, Lo[1]], r: [-Math.PI / 2, 0, 0], s: [J.r, J.r, 1], c: _.snow, ol: 0 });
      const b0 = new O0(J.r, J.r + 0.15, J.y - P, s0, 1, !0);
      f.add(b0, { p: [Lo[0], (J.y + P) / 2, Lo[1]], c: _.granite, ol: q0 });
      const [f0, M0] = z(J.r, 45),
        N0 = bo(f0, 0, M0, Math.SQRT1_2, Math.SQRT1_2),
        S0 = f.ok('mid') ? 3 : 2,
        z0 = J.y - P;
      for (let v0 = 0; v0 < S0; v0++)
        f.add(g0, {
          frame: N0,
          p: [0, P + (z0 * (S0 - v0)) / S0 / 2, 0.1 + v0 * 0.55 - 0.3],
          s: [4.2, (z0 * (S0 - v0)) / S0, 0.55 + 0.6],
          c: _.graniteLight,
          ol: 0,
        });
      for (const v0 of [-1, 1])
        f.add(g0, {
          frame: N0,
          p: [v0 * 2.3, P + z0 / 2, 1],
          s: [0.4, z0 + 0.25, 2.9],
          f: It(_.granite),
          ol: _0,
        });
      P = J.y;
    }
    {
      const J = z(37.7, 45),
        Z = z(48, 45),
        s0 = bo((J[0] + Z[0]) / 2, 0, (J[1] + Z[1]) / 2, Math.SQRT1_2, Math.SQRT1_2);
      f.add(g0, {
        frame: s0,
        p: [0, 0.02, 0],
        s: [3.2, 0.04, Math.hypot(Z[0] - J[0], Z[1] - J[1])],
        c: 12897493,
        ol: 0,
      });
    }
    if (
      (v(f, z(29.4, 45), k(45), uo[0].y, { w: 15, d: 8.5, h: 4.6, cols: 6, double: !0, seed: 41 }),
      v(f, z(18.6, 45), k(45), uo[1].y, { w: 18, d: 8.5, h: 5.4, cols: 8, double: !0, seed: 42, big: !0 }),
      v(f, z(29.5, 82), k(82), uo[0].y, { w: 10, d: 6, h: 3.8, cols: 4, seed: 43 }),
      v(f, z(29.5, 8), k(8), uo[0].y, { w: 10, d: 6, h: 3.8, cols: 4, seed: 44 }),
      v(f, z(6.5, 45), k(45), uo[2].y, { w: 8, d: 5, h: 3.4, cols: 4, seed: 45, wall: _.cream }),
      d0(f, z(18.5, 100), uo[1].y),
      x0(f, z(39.2, 45)),
      f.ok('mid'))
    )
      for (const J of [41.5, 37.6])
        for (const Z of [-1, 1]) {
          const [s0, b0] = z(J, 45),
            f0 = bo(s0, 0, b0, Math.SQRT1_2, Math.SQRT1_2);
          f.frame = f0;
          const M0 = Z * 2.4;
          (f.add(g0, { p: [M0, 0.15, 0], s: [0.6, 0.3, 0.6], c: _.graniteDark, ol: 0 }),
            f.add(pt(f.n(6, 4)), { p: [M0, 0.7, 0], s: [0.13, 0.9, 0.13], c: _.granite, ol: 0 }),
            f.add(g0, { p: [M0, 1.32, 0], s: [0.5, 0.4, 0.5], c: _.granite, ol: _0 }),
            f.add(io(4), {
              p: [M0, 1.72, 0],
              r: [0, Math.PI / 4, 0],
              s: [0.5, 0.42, 0.5],
              f: It(_.graniteDark, 0.4),
              ol: _0,
            }));
        }
    ((f.frame = null), (f.section = 'interior-misc'));
    const [O, a0, n0] = uo.map((J) => J.y);
    [
      [-41, -4.6, 0, 1],
      [-50, -7.5, 0, 1.15],
      [-60.5, -10, 0, 1.25],
      [-23.5, -5.2, 0, 0.85],
      [-6.2, -31.5, 0, 0.95],
      [-7.2, -41, 0, 1.1],
      [-10, -51, 0, 1.2],
      [-31.5, -17.5, O, 1],
      [-17.5, -31.5, O, 1],
      [-38, -27.5, a0, 1.15],
      [-27, -37, a0, 1.1],
      [-47.5, -32, n0, 1.3],
      [-33, -46, n0, 1.25],
      [-44, -42, n0, 1.4],
    ].forEach(([J, Z, s0, b0], f0) => {
      (f.ok('mid') ? f0 % 2 === 0 || f0 >= 11 : f0 % 3 === 0) && w0(f, J, s0, Z, b0, f0);
    });
    for (const [J, Z] of [
      [-10.6, -16.9],
      [-16.9, -10.6],
    ])
      P0(f, J, 0, Z);
    const h0 = st(77);
    f.section = 'interior-crag';
    for (const [J, Z, s0, b0] of [
      [20, 160, 22, 12],
      [24, 205, 28, 14],
      [21, 250, 24, 12],
      [24, 290, 18, 11],
      [10, 225, 15, 8],
      [28, 128, 12, 9],
      [28, 322, 11, 9],
    ].slice(0, f.ok('mid') ? 6 : 4)) {
      const [f0, M0] = z(J, Z),
        N0 = f.n(7, 6),
        S0 = new O0(b0 * 0.12, b0, s0, N0, 3),
        z0 = S0.attributes.position;
      for (let U0 = 0; U0 < z0.count; U0++) {
        const nt = z0.getY(U0),
          dt = 1 - Math.abs(nt) / s0;
        (z0.setX(U0, z0.getX(U0) * (0.85 + 0.3 * Zo(U0, Z, 3)) + (dt > 0.2 ? (h0() - 0.5) * b0 * 0.15 : 0)),
          z0.setZ(U0, z0.getZ(U0) * (0.85 + 0.3 * Zo(U0, Z, 5))));
      }
      S0.deleteAttribute('normal');
      const v0 = uo[uo.length - 1].y;
      f.add(S0, {
        p: [f0, v0 + s0 / 2 - 1.5, M0],
        r: [0, Z * 0.05, 0],
        flat: !0,
        f: (U0, nt, dt, mt, Y0, p0, L0, D0) =>
          D0.copy(Dt(Y0 > 0.8 || nt > v0 + s0 * 0.62 ? _.snow : Zo(L0, Z, 9) < 0.5 ? _.rock : _.rockDark)),
        ol: q0,
      });
    }
  }
  function v(f, [U, C], [V, z], k, P) {
    f.section = 'interior-halls';
    const [O, a0] = f.q.roofB;
    f.frame = bo(U, k, C, V, z);
    const { w: n0, d: N, h: h0 } = P,
      J = 0.7;
    if (
      (f.add(g0, { p: [0, J / 2, 0], s: [n0 + 2.2, J, N + 2.2], f: It(_.granite), ol: q0 }),
      f.add(g0, { p: [0, J + h0 / 2, 0], s: [n0, h0, N], c: P.wall || _.plaster, ol: q0 }),
      !f.ok('mid'))
    )
      f.add(g0, { p: [0, J + h0 * 0.4, N / 2 + 0.03], s: [n0 * 0.7, h0 * 0.72, 0.06], c: 4531748, ol: 0 });
    else
      for (let s0 = 0; s0 < P.cols; s0++) {
        const b0 = -n0 / 2 + 0.25 + ((n0 - 0.5) * s0) / (P.cols - 1);
        if (
          (f.add(g0, { p: [b0, J + h0 / 2, N / 2 + 0.05], s: [0.42, h0, 0.42], c: _.red, ol: 0 }),
          s0 + 1 < P.cols && (P.cols < 5 || (s0 > 0 && s0 < P.cols - 2)))
        ) {
          const f0 = -n0 / 2 + 0.25 + ((n0 - 0.5) * (s0 + 1)) / (P.cols - 1);
          f.add(g0, {
            p: [(b0 + f0) / 2, J + h0 * 0.4, N / 2 + 0.02],
            s: [f0 - b0 - 0.6, h0 * 0.72, 0.06],
            c: 4531748,
            ol: 0,
          });
        }
      }
    (f.add(g0, { p: [0, J + h0 - 0.25, 0], s: [n0 + 0.06, 0.5, N + 0.06], c: _.cream, ol: 0 }),
      f.add(g0, { p: [0, J + h0 + 0.2, 0], s: [n0 + 0.6, 0.4, N + 0.6], c: _.bracket, ol: 0 }));
    const Z = J + h0 + 0.4;
    if (P.double && f.ok('mid')) {
      const s0 = n0 / 2 - 1.6,
        b0 = N / 2 - 1.2,
        f0 = n0 + 3.2,
        M0 = N + 3.2,
        N0 = ho(f0, M0, 1.6, 0.7, {
          SU: O,
          SV: Math.max(2, a0),
          vMax: oe(f0, M0, s0, b0),
          snow: 0.35,
          seed: P.seed,
          load: 0,
        });
      po(f, N0, Z, 0, { tip: 0.6, hips: !1 });
      const S0 = Z + 0.5,
        z0 = P.big ? 2.4 : 2;
      (f.add(g0, { p: [0, S0 + z0 / 2, 0], s: [2 * s0, z0, 2 * b0], c: _.cream, ol: q0 }),
        f.add(g0, {
          p: [0, S0 + z0 * 0.45, b0 + 0.02],
          s: [2 * s0 - 1.2, z0 * 0.5, 0.05],
          c: _.redDark,
          ol: 0,
        }),
        f.add(g0, { p: [0, S0 + z0 + 0.15, 0], s: [2 * s0 + 0.4, 0.3, 2 * b0 + 0.4], c: _.bracket, ol: 0 }));
      const v0 = ho(2 * s0 + 3, 2 * b0 + 3, P.big ? 3.2 : 2.7, 0.9, {
        SU: O,
        SV: a0 + 1,
        snow: 0.32,
        seed: P.seed + 100,
        load: 0,
      });
      po(f, v0, S0 + z0 + 0.3, 0, { tip: 0.7, hips: !1 });
    } else {
      const s0 = ho(n0 + 3, N + 3, 2.4, 0.8, { SU: O, SV: a0 + 1, snow: 0.33, seed: P.seed, load: 0 });
      po(f, s0, Z, 0, { tip: 0.6, hips: !1 });
    }
    f.frame = null;
  }
  function d0(f, [U, C], V) {
    ((f.section = 'interior-pagoda'),
      (f.frame = bo(U, V, C, Math.SQRT1_2, Math.SQRT1_2)),
      f.add(g0, { p: [0, 0.4, 0], s: [7.2, 0.8, 7.2], f: It(_.granite), ol: q0 }));
    let z = 0.8,
      k = 4.6;
    const P = f.ok('mid') ? 4 : 3;
    for (let n0 = 0; n0 < P; n0++) {
      const N = n0 === 0 ? 3 : 2 - n0 * 0.06,
        h0 = z + N;
      (f.add(g0, { p: [0, z + N / 2, 0], s: [k, N, k], c: n0 === 0 ? _.plaster : _.cream, ol: q0 }),
        f.add(g0, {
          p: [0, z + N * 0.4, k / 2 + 0.02],
          s: [k * 0.3, N * 0.55, 0.05],
          c: n0 === 0 ? 3809308 : _.redDark,
          ol: 0,
        }));
      const J = k - 0.5,
        Z = k + 2.1,
        s0 = ho(Z, Z, 1.15, 0.55, {
          SU: 4,
          SV: f.ok('mid') ? 2 : 1,
          vMax: oe(Z, Z, J / 2, J / 2),
          snow: 0.3,
          seed: 60 + n0,
          load: 0,
        });
      (f.add(g0, { p: [0, h0 + 0.1, 0], s: [k + 0.3, 0.2, k + 0.3], c: _.bracket, ol: 0 }),
        po(f, s0, h0 + 0.15, 0, { tip: 0.4, hips: !1, tips: f.ok('mid') }),
        (z = h0 + 0.15 + s0.topY - 0.35),
        (k = J));
    }
    const O = ho(k + 1.6, k + 1.6, 1.3, 0.5, { SU: 4, SV: 2, snow: 0.3, seed: 70, load: 0 });
    po(f, O, z + 0.35, 0, { hips: !1, tip: 0.4 });
    const a0 = z + 0.35 + O.H;
    f.add(pt(4), { p: [0, a0 + 1.3, 0], s: [0.08, 2.6, 0.08], c: _.goldDark, ol: 0 });
    for (let n0 = 0; n0 < 3; n0++)
      f.add(pt(5), {
        p: [0, a0 + 0.4 + n0 * 0.38, 0],
        s: [0.34 - n0 * 0.04, 0.1, 0.34 - n0 * 0.04],
        c: _.gold,
        ol: 0,
      });
    (f.add(_o, { p: [0, a0 + 2.5, 0], s: 0.3, c: _.gold, ol: 0 }),
      f.add(io(4), { p: [0, a0 + 3, 0], s: [0.16, 0.6, 0.16], c: _.gold, ol: 0 }),
      (f.frame = null));
  }
  function x0(f, [U, C]) {
    ((f.section = 'interior-burner'),
      (f.frame = bo(U, 0, C, Math.SQRT1_2, Math.SQRT1_2)),
      f.add(g0, { p: [0, 0.3, 0], s: [2.6, 0.6, 2.6], f: It(_.granite), ol: q0 }));
    for (let k = 0; k < 3; k++) {
      const P = (k / 3) * Math.PI * 2 + 0.5;
      f.add(pt(4), {
        p: [Math.cos(P) * 0.62, 0.95, Math.sin(P) * 0.62],
        s: [0.13, 0.75, 0.13],
        c: _.bronzeDark,
        ol: 0,
      });
    }
    const V = new vo(
      [
        [0, 0],
        [0.7, 0.02],
        [0.98, 0.3],
        [1.05, 0.75],
        [0.95, 1.05],
        [1.02, 1.12],
      ].map(([k, P]) => new Zt(k, P)),
      f.n(9, 7),
    );
    f.add(V, { p: [0, 1.2, 0], c: _.bronze, ol: q0 });
    const z = ho(2.3, 2.3, 0.9, 0.4, { SU: 4, SV: 2, snow: 0.2, seed: 80, load: 0 });
    (po(f, z, 2.85, 0, { hips: !1, tip: 0.3, ol: _0 }),
      f.add(pt(6), { p: [0, 2.6, 0], s: [0.55, 0.5, 0.55], c: _.bronzeDark, ol: 0 }),
      f.add(_o, { p: [0, 3.85, 0], s: 0.22, c: _.gold, ol: 0 }),
      (f.frame = null));
  }
  function w0(f, U, C, V, z, k) {
    f.section = 'interior-trees';
    const P = 5;
    f.add(pt(4), { p: [U, C + 0.8 * z, V], s: [0.22 * z, 1.6 * z, 0.22 * z], c: _.trunk, ol: 0 });
    const O = f.ok('mid')
      ? [
          [2.1, 2.4, 2.1],
          [1.65, 2.1, 3.3],
          [1.1, 1.8, 4.4],
        ]
      : [
          [2, 2.9, 2.2],
          [1.3, 2.4, 3.9],
        ];
    for (const [a0, n0, N] of O)
      (f.add(ke(P), {
        p: [U, C + N * z, V],
        r: [0, k + N, 0],
        s: [a0 * z, n0 * z, a0 * z],
        c: k % 3 ? _.pine : _.pineDark,
        ol: q0,
        flat: !0,
      }),
        f.add(ke(P), {
          p: [U, C + (N + n0 * 0.2) * z, V],
          r: [0, k + N + 0.3, 0],
          s: [a0 * 0.66 * z, n0 * 0.62 * z, a0 * 0.66 * z],
          c: _.snow,
          ol: 0,
          flat: !0,
        }));
  }
  function P0(f, U, C, V) {
    f.add(pt(4), { p: [U, C + 1.2, V], s: [0.22, 2.4, 0.22], c: 4140074, ol: 0 });
    for (const [k, P] of [
      [0.9, 0.3],
      [-0.6, 0.7],
    ])
      f.add(pt(4), { m: Xo([U, C + 2, V], [U + k, C + 3, V + P], 0.09), c: 4140074, ol: 0 });
    const z = st(Math.round(U * 13 + V));
    for (let k = 0; k < (f.ok('mid') ? 4 : 3); k++) {
      const P = (k / 4) * Math.PI * 2;
      f.add(new Qt(1, 0), {
        p: [U + Math.cos(P) * 0.9 + (z() - 0.5) * 0.4, C + 3 + z() * 0.9, V + Math.sin(P) * 0.9],
        r: [z(), z(), z()],
        s: 0.8 + z() * 0.35,
        flat: !0,
        f: (O, a0, n0, N, h0, J, Z, s0) =>
          s0.copy(Dt(h0 > 0.45 ? _.snow : (Z & 3) === 0 ? 9397106 : _.blossom)),
        ol: q0,
      });
    }
  }
  const F0 = h.map((f) => {
    const U = G0(f),
      C = U.map(([Z, s0, b0, f0, M0]) => {
        const N0 = f.W(s0, b0, f0);
        return { x: N0[0], y: N0[1], z: N0[2], kind: Z, size: M0, active: !1, gate: f.gi };
      }),
      V = r.map((Z, s0) => (Z.gate === f.gi ? s0 : -1)).filter((Z) => Z >= 0),
      z = L.recs.map((Z, s0) => (Z.gate === f.gi ? s0 : -1)).filter((Z) => Z >= 0),
      k = { stage: -1, shake: 0, collapse: -1, lastT: NaN },
      P = f.W(0, f.D.PL, Do),
      O = Math.atan2(f.G.nx, f.G.nz),
      a0 = [-f.G.nx, -f.G.nz],
      n0 = () => k0[s].gates[f.gi];
    function N(Z) {
      const { doors: s0 } = n0();
      let b0 = 0,
        f0 = 0,
        M0 = 0,
        N0 = 0,
        S0 = 0;
      if (k.collapse >= 0) {
        const z0 = me(k.collapse / 0.32, 0, 1),
          v0 = z0 * z0;
        ((b0 = Wo(k.stage >= 3 ? -0.04 : 0, -1.35, v0)),
          (f0 = 0.12 * v0),
          (M0 = -0.08 * v0),
          (N0 = 0.5 * v0),
          (S0 = -0.25 * v0),
          (s0.visible = k.collapse < 0.42));
      } else {
        const z0 = k.stage >= 4 ? 0 : k.shake,
          v0 = Math.sin(Z * 41 + f.gi) * z0,
          U0 = Math.sin(Z * 29 + f.gi * 2) * z0;
        ((b0 = (k.stage === 2 ? -0.012 : 0) + U0 * 0.014 - Math.abs(v0) * 0.02),
          (f0 = v0 * 0.012),
          (M0 = U0 * 0.01),
          (N0 = Math.abs(v0) * 0.06));
      }
      (s0.rotation.set(b0, O + f0, M0), s0.position.set(P[0] + a0[0] * N0, P[1] + S0, P[2] + a0[1] * N0));
    }
    function h0() {
      const { doors: Z, ds: s0, dmg: b0, dmgSet: f0, heap: M0, setPanels: N0 } = n0(),
        S0 = k.stage;
      (N0 == null || N0(S0),
        S0 < 3
          ? s0.geo.setDrawRange(0, s0.ends[S0])
          : s0.geo.setDrawRange(s0.ends[2], s0.ends[3] - s0.ends[2]),
        (Z.visible = S0 < 4 || k.collapse >= 0),
        (b0.visible = S0 >= 1),
        S0 >= 1 && f0.geo.setDrawRange(0, f0.ends[S0 - 1]),
        (M0.visible = S0 === 4),
        (M0.scale.y = k.collapse >= 0 ? 0.05 : 1),
        N(0));
    }
    function J(Z) {
      const s0 = k.stage;
      ((k.stage = Z),
        (k.collapse = Z === 4 && s0 >= 0 && s0 < 4 ? 0 : -1),
        k.collapse === 0 && R0.start(f),
        Z >= 4 && (k.shake = 0),
        U.forEach((b0, f0) => {
          C[f0].active = b0[6] !== void 0 ? Z === b0[6] : Z >= b0[5];
        }),
        V.forEach((b0, f0) => D.paint(b0, Z < 3 || (Z === 3 && f0 !== 0))),
        z.forEach((b0, f0) => L.burn(b0, Z >= 4 ? 2 : Z >= 2 && L.recs[b0].s === f.burnT ? 1 : 0)),
        j0(),
        h0());
    }
    return {
      L: f,
      S: k,
      fx: U,
      applyStage: h0,
      applyDoors: N,
      ctl: {
        point: b(f.W(0, f.D.PL + f.D.DH * 0.5, 0.6)),
        emitters: C,
        setHealth(Z) {
          const s0 = +Z,
            b0 = s0 > 0 ? (s0 < 0.25 ? 3 : s0 < 0.5 ? 2 : s0 < 0.75 ? 1 : 0) : 4;
          b0 !== k.stage && J(b0);
        },
        hit(Z) {
          k.stage < 4 && (k.shake = Math.min(1.2, Math.max(k.shake, me(+Z || 0, 0, 1))));
        },
        update(Z, s0) {
          if (s0 === k.lastT) return;
          k.lastT = s0;
          const { heap: b0 } = n0();
          k.collapse >= 0
            ? ((k.collapse += Z),
              (b0.scale.y = 0.05 + 0.95 * os(me((k.collapse - 0.12) / 0.5, 0, 1))),
              k.collapse > 0.8 ? ((k.collapse = -1), (b0.scale.y = 1), (n0().doors.visible = !1)) : N(s0))
            : k.shake > 0.002
              ? ((k.shake *= Math.exp(-Z * 5.5)), N(s0))
              : k.shake !== 0 && ((k.shake = 0), N(s0));
        },
      },
    };
  });
  function j0() {
    c0 = [];
    for (const f of F0)
      f.S.stage < 0 ||
        f.fx.forEach(([U, C, V, z, k, P, O], a0) => {
          if (U !== 'fire') return;
          const n0 = O !== void 0 ? f.S.stage === O : f.S.stage >= P;
          if (!(n0 && s === 'low' && k < 0.9 && a0 % 2) && n0) {
            const N = f.L.W(C, V, z);
            c0.push({ x: N[0], y: N[1], z: N[2], s: k * 0.75, ph: a0 * 1.7 + f.L.gi * 3.1 });
          }
        });
    ((q.count = Math.min(j, c0.length)), (q.visible = q.count > 0));
  }
  const vt = new ro();
  function Bt(f) {
    for (let U = 0; U < q.count; U++) {
      const C = c0[U],
        V = 1 + 0.16 * Math.sin(f * 9.3 + C.ph) + 0.08 * Math.sin(f * 15.1 + C.ph * 2);
      (zo.setFromAxisAngle(fe, f * 0.8 + C.ph),
        vt.compose(
          So.set(C.x, C.y, C.z),
          zo,
          Fo.set(C.s * (1.05 - 0.1 * V), C.s * V, C.s * (1.05 - 0.1 * V)),
        ),
        q.setMatrixAt(U, vt));
    }
    q.count && (q.instanceMatrix.needsUpdate = !0);
  }
  function* Ft(f) {
    !ue.includes(f) || k0[f] || ((k0[f] = yield* $0(f)), (k0[f].group.visible = !1));
  }
  function to(f) {
    if (ue.includes(f)) {
      ((s = f), Fn(Ft(f)));
      for (const U in k0) k0[U].group.visible = U === f;
      ((q.geometry = f === 'low' ? G : B), R0.setLow(f === 'low'), D.setLow(f === 'low'));
      for (const U of F0) U.S.stage >= 0 && U.applyStage();
      j0();
    }
  }
  ((k0[s] = yield* $0(s)), to(s));
  for (const f of F0) f.ctl.setHealth(1);
  return {
    group: o,
    circles: y,
    boxes: a,
    gates: F0.map((f) => f.ctl),
    lights: [],
    prepareDetail: Ft,
    setDetail: to,
    update(f, U, C) {
      (L.wave(U),
        S.color.setScalar(2.6 * (1 + 0.035 * Math.sin(U * 11.3) + 0.025 * Math.sin(U * 6.7 + 1.3))));
      for (const V of F0) V.ctl.update(f, U);
      (q.visible && Bt(U), R0.update(f));
    },
    get detail() {
      return s;
    },
    get tally() {
      return k0[s].K.tally;
    },
    get bake() {
      return {
        ...k0[s].K.bake,
        ...Object.fromEntries(Object.entries(k0[s].K.secColor || {}).map(([f, U]) => ['c:' + f, U])),
      };
    },
  };
}
const lt = Math.PI,
  $o = lt * 2,
  Tt = 5583398,
  Yt = 12882525,
  Lt = 15054180,
  _t = 10757922,
  Ao = 3683132,
  Vo = 7975844,
  ko = 16115912,
  Ps = 14411507,
  Ht = [-1, 1];
function mo(t, n, c, e = !1) {
  const o = [],
    s = [],
    l = [],
    h = [];
  for (let b = 0; b <= n; b++)
    for (let M = 0; M <= t; M++) {
      const [y, a, x, m, d, p, u, i] = c(M / t, b / n);
      if ((o.push(y, a, x), s.push(p, u, i), l.push(m, d), b && M)) {
        const w = b * (t + 1) + M,
          g = w - 1,
          I = w - t - 1,
          S = I - 1;
        e ? h.push(S, g, I, g, w, I) : h.push(S, I, g, g, I, w);
      }
    }
  const r = new Kt();
  return (
    r.setAttribute('position', new gt(o, 3)),
    r.setAttribute('color', new gt(s, 3)),
    r.setAttribute('uv', new gt(l, 2)),
    r.setIndex(h),
    r.computeVertexNormals(),
    r
  );
}
function qs({ B: t, M: n, mat4: c, matBetween: e, glowWarm: o, lamp: s, windowPane: l }) {
  const h = [],
    r = new Ct(),
    b = new Qt(1),
    M = new O0(1, 1, 1, 5, 1, !0),
    y = new O0(1, 1, 1, 10),
    a = { outline: !1, cast: !1, min: 'mid' },
    x = { outline: !1 },
    m = { outline: !1, cast: !1 },
    d = ($, K, e0, v, d0, x0, w0 = x, P0 = n.vc) =>
      t.add(K, P0, { parent: $, pos: e0, scale: v, color: d0 ?? void 0, rot: x0, ...w0 }),
    p = ($, ...K) => d($, r, ...K),
    u = ($, K, e0, v, d0, x0, w0) => d($, y, K, [e0, v, e0], d0, null, x0, w0),
    i = ($, K, e0, v, d0, x0 = m) =>
      t.add(M, n.vc, { parent: $, matrix: e(K, e0).scale(new yt(v, 1, v)), color: d0, ...x0 }),
    w = ($, K = 10) =>
      new vo(
        $.map((e0) => new Zt(...e0)),
        K,
      ),
    g = ($, K, e0, v) => c(K, e0, v).premultiply($),
    I = ($, K) => new yt(...K).applyMatrix4($);
  function S($, K, e0, v, d0) {
    const { x: x0, y: w0, z: P0 } = I($, K);
    h.push({ x: x0, y: w0, z: P0, kind: e0, size: v, place: d0 });
  }
  function D($, K, e0, v, d0 = !1) {
    d($, b, K, e0, Ps, v, d0 ? a : m);
  }
  function A($, K, e0, v, d0 = 1) {
    const x0 = g($, [K, e0, v], null, d0);
    u(x0, [0, 0, 0], 0.216, 0.42, null, m, o);
    for (const P0 of Ht)
      (u(x0, [0, P0 * 0.244, 0], 0.21, 0.095, _t, m),
        u(x0, [0, P0 * 0.3, 0], 0.155, 0.045, Lt, a),
        p(x0, [P0 * 0.103, 0, 0.188], [0.019, 0.42, 0.024], Tt, null, a));
    u(x0, [0, -0.41, 0], 0.039, 0.22, _t, a);
    const w0 = I($, [K, e0, v]);
    s(w0.x, w0.y, w0.z, 2.94 * d0, 0.83 * d0);
  }
  function L($, K, e0, v) {
    const d0 = [e0, 0.24, v];
    (i($, K, d0, 0.026, Yt),
      i($, [e0 * 0.972, -0.04, v * 0.98], [e0 * 1.014, 0.43, v * 1.01], 0.067, Tt),
      u($, d0, 0.078, 0.078, Yt, a),
      D($, [e0, 0.04, v], [0.25, 0.105, 0.19], null, !0));
  }
  function B($) {
    for (const e0 of Ht) {
      const v = (w0, P0) => {
        const F0 = Math.sin(lt * P0),
          j0 = Math.sin(lt * w0),
          vt = 2.76 - F0 * 0.142,
          Bt = -0.087 * F0 + 0.057 * Math.sin(5 * $o * P0),
          Ft = Math.sin(lt * P0) * Math.max(0, 1 - (w0 - 0.68) ** 2 * 7);
        return [
          e0 * (1.91 * w0 + j0 * Bt),
          vt * (1 - w0) + j0 * Bt,
          4.4 * P0 - 2.2,
          1.62 * P0,
          (1 - w0) * 1.45,
          1.34 + Ft * 4.29,
          1.04 + Ft * 0.81,
          0.86 - Ft * 0.26,
        ];
      };
      t.add(mo(8, 20, v, e0 > 0), n.tent, { parent: $, outline: !1, lo: () => mo(5, 10, v, e0 > 0) });
      const d0 = (w0, P0) => {
        const F0 = (w0 * 2 - 1) * (1.91 - 1.902 * P0),
          j0 = Math.max(0, 1 - Math.abs(F0) * 0.82) * (1 - P0);
        return [F0, 2.76 * P0, e0 * 2.2, F0 * 0.42 + 0.8, P0 * 1.4, 1.12 + j0 * 9, 0.77 + j0 * 1.75, 0.64];
      };
      (t.add(mo(8, 4, d0, e0 < 0), n.tent, { parent: $, outline: !1 }),
        i($, [0, 2.76, e0 * 2.1], [0, 2.76, e0 * 2.53], 0.073, Tt, x));
      for (const w0 of Ht)
        (L($, [0, 2.76, e0 * 2.45], w0 * 1.34, e0 * 3.18),
          i($, [0, 2.76, e0 * 2.22], [w0 * 1.91, 0.015, e0 * 2.22], 0.063, _t),
          i($, [0, 2.72, e0 * 2.27], [w0 * 1.84, 0.03, e0 * 2.27], 0.022, Lt, a));
      const x0 = (w0, P0) => {
        const F0 = 0.82 * (1 - P0) + 0.21 * Math.sin(P0 * lt) + w0 * (0.42 - 0.33 * P0),
          j0 = 0.76 + 0.35 * Math.sin(5 * lt * w0);
        return [e0 * F0, 0.055 + P0 * 1.92, 2.25 + 0.11 * j0, w0, P0, 1.72 * j0, 1.18 * j0, 0.72 * j0];
      };
      (t.add(mo(6, 6, x0, e0 < 0), n.tent, { parent: $, ...m }),
        i($, [e0 * 0.52, 0.95, 2.38], [e0 * 0.92, 0.84, 2.38], 0.052, _t));
      for (let w0 = 0; w0 < 9; w0++) {
        const P0 = w0 * 0.091 + 0.11;
        i(
          $,
          [e0 * 1.91 * P0, 2.76 * (1 - P0) - 0.116, 2.24],
          [e0 * 1.91 * (P0 + 0.043), 2.76 * (0.957 - P0) - 0.116, 2.24],
          0.021,
          ko,
          a,
        );
      }
    }
    (p($, [0, 0.59, 2.216], [1.21, 1.18, 0.025], 6497301, null, m),
      l($, [0, 0.71, 2.27], 0, 0.79, 0.88),
      p($, [0, 1.68, 2.24], [0.36, 0.36, 0.05], _t, [0, 0, lt / 4], m),
      p($, [0, 1.68, 2.28], [0.17, 0.17, 0.05], Lt, [0, 0, lt / 4], m));
    const K = I($, [0, 0.6, 2.5]);
    s(K.x, K.y, K.z, 2.75, 0.52);
  }
  function G($, K) {
    const e0 = (x0, w0) => {
        const P0 = $o * x0,
          F0 = K * (1.05 - 0.05 * w0) + Math.cos(P0 * 14) * 0.04 * Math.sin(lt * w0),
          j0 = Math.sin(lt * w0) * (0.64 + 0.34 * Math.cos(6 * P0));
        return [
          Math.sin(P0) * F0,
          1.7 * w0,
          Math.cos(P0) * F0,
          x0 * 5,
          w0 * 1.3,
          0.88 + 8 * j0,
          0.68 + 1.48 * j0,
          0.59 - 0.125 * j0,
        ];
      },
      v = (x0, w0) => {
        const P0 = x0 * $o,
          F0 = 0.045 + (K * 1.18 - 0.045) * w0,
          j0 = 3.6 - 1.9 * w0 - (0.073 - 0.057 * Math.cos(P0 * 14)) * Math.sin(lt * w0);
        return [Math.sin(P0) * F0, j0, Math.cos(P0) * F0, 5 * x0, 1.5 - w0 * 1.5, 1.56, 1.05, 0.88];
      };
    (t.add(mo(28, 4, e0), n.tent, { parent: $, outline: !1 }),
      t.add(mo(42, 6, v, !0), n.tent, { parent: $, outline: !1, lo: () => mo(28, 3, v, !0) }));
    const d0 = (x0, w0) => {
      const P0 = 0.709 + 0.139 * w0 + 0.052 * Math.sin(x0 * 14 * lt) ** 2,
        [F0, j0, vt] = v(x0, P0);
      return [F0, j0 + 0.026, vt, x0, w0, 0.61, 0.045, 0.026];
    };
    t.add(mo(42, 1, d0, !0), n.vc, { parent: $, ...m });
    for (const [x0, w0, P0, F0] of [
      [0.19, K + 0.16, 0.21, 3487049],
      [0.32, K + 0.15, 0.057, Yt],
      [1.62, K * 1.18, 0.24, _t],
      [1.51, K * 1.18 + 0.02, 0.053, Lt],
    ])
      d($, new O0(w0, w0, P0, 28, 1, !0), [0, x0, 0], 1, F0, null, m);
    for (let x0 = 0; x0 < 14; x0++) {
      const w0 = (x0 * lt) / 7,
        P0 = g($, [0, 0, 0], [0, w0, 0]);
      (i(P0, [0, 3.61, 0], [0, 1.72, K * 1.18], 0.038, Yt),
        d($, b, d0((x0 + 0.5) / 14, 0.47).slice(0, 3), [0.078, 0.079, 0.078], Lt, null, a),
        p(P0, [0, 1.63, K * 1.18], [0.135, 0.135, 0.077], Lt, [0, 0, lt / 4], a),
        [2, 6, 9, 12].includes(x0) && L(P0, [0, 1.72, K * 1.18], 0.15, K * 1.42));
    }
    l($, [0, 0.95, K + 0.14], 0, 0.9, 0.81);
    for (const x0 of Ht) {
      const w0 = (x0 * 5 * lt) / 14;
      (l($, [Math.sin(w0) * (K + 0.07), 0.91, Math.cos(w0) * (K + 0.07)], w0, 0.99, 0.56),
        p($, [x0 * 0.61, 0.75, K + 0.09], [0.14, 1.5, 0.18], Tt));
    }
    (p($, [0, 0.23, K + 0.14], [1.27, 0.41, 0.18], Tt),
      p($, [0, 0.092, K + 0.285], [1.62, 0.18, 0.51], 9332551),
      u($, [0, 3.63, 0], 0.21, 0.15, _t),
      u($, [0, 3.8, 0], 0.087, 0.27, Tt),
      d($, b, [0, 3.99, 0], 0.137, Lt),
      u($, [0.91, 3.54, -0.65], 0.127, 1.25, Ao),
      u($, [0.91, 4.13, -0.65], 0.163, 0.123, Tt),
      u($, [0.91, 4.199, -0.65], 0.12, 0.012, 1512472, a),
      S($, [0.91, 4.21, -0.65], 'smoke', 0.35, 'tent:chimney'));
  }
  function T($, K) {
    const e0 = K ? 2.45 : 2.5,
      v = K ? -0.76 : -0.22,
      d0 = K ? 2.67 : 3.01,
      x0 = 8,
      w0 = (F0, j0) => {
        const vt = (2 * F0 - 1) * e0,
          Bt = Math.sin(lt * x0 * F0) ** 2,
          Ft = Math.sin(lt * F0) * 0.103 + 0.14 * Math.sin(lt * j0) + 0.05 * Bt,
          to = d0 + (K ? 0.63 : 0.62) * j0 - Ft + (K ? 0 : 0.111 * (1 - j0)),
          f = 0.76 + 0.28 * Bt + 0.62 * (1 - j0) ** 4;
        return [
          vt,
          to,
          v - (K ? 2.43 : 2.19) * j0,
          F0,
          j0,
          K ? 0.43 * f : 1.23 * f,
          K ? 1.54 : 1,
          K ? 1.18 : 0.87,
        ];
      },
      P0 = (F0, j0) => {
        const [vt, Bt, Ft] = w0(F0, 0),
          to = 0.221 + 0.099 * Math.abs(Math.sin(lt * x0 * F0));
        return [vt, Bt - to * j0, Ft + j0 * 0.052, F0, 1 - j0, 1.1, 1, 0.9];
      };
    (t.add(mo(32, 5, w0), K ? n.tent : n.stripe, { parent: $, outline: !1 }),
      t.add(mo(32, 1, P0, !0), n.vc, { parent: $, color: K ? 2254428 : 10625572, ...m }));
    for (let F0 = 0; F0 < x0; F0++) {
      const j0 = P0(F0 / x0, 0.89),
        vt = P0((F0 + 0.5) / x0, 0.89),
        Bt = P0((F0 + 1) / x0, 0.89);
      (i($, j0, vt, 0.025, Lt),
        i($, vt, Bt, 0.025, Lt),
        p($, [vt[0], vt[1] + 0.131, vt[2] + 0.012], [0.097, 0.097, 0.022], Lt, [0, 0, lt / 4], a),
        (K || F0 % 2) &&
          D(
            $,
            [j0[0] + 0.32, w0((F0 + 0.55) / x0, 0.9)[1] + 0.08, v - (K ? 2.28 : 1.98)],
            [0.44, 0.076, 0.285],
            [0.27, 0, 0],
          ));
    }
    for (const F0 of Ht) {
      (i($, [F0 * e0, d0, v], [F0 * e0, d0 + 0.63, v - (K ? 2.43 : 2.19)], 0.059, Tt),
        i($, [F0 * e0, d0, v], [F0 * e0, d0 - 0.52, v], 0.024, Yt),
        A($, F0 * e0, d0 - 0.746, v, K ? 0.87 : 1));
      for (const j0 of [0.18, d0 - 0.59, d0 - 0.38])
        u($, [F0 * (K ? 2.1 : 2.15), j0, K ? -1 : -0.5], 0.128, 0.086, Yt, a);
    }
  }
  function j($) {
    T($, !1);
    const K = w([
      [0.12, 0],
      [0.207, 0.022],
      [0.302, 0.174],
      [0.29, 0.294],
      [0.177, 0.394],
      [0.141, 0.414],
      [0.157, 0.435],
    ]);
    for (const d0 of [!1, !0]) {
      const x0 = d0 ? g($, [1.7, 0.59, -1.54], null, 0.86364) : g($, [-0.71, 1.01, 0.51]),
        w0 = d0 ? Ao : Vo;
      (d(x0, K, [0, 0, 0], 1, w0),
        u(x0, [0, 0.431, 0], 0.19, 0.047, Lt, m),
        u(x0, [0, 0.486, 0], 0.057, 0.074, w0, m),
        i(x0, [0.21, 0.15, 0], [0.367, 0.235, 0], 0.078, w0));
      const P0 = [0.44, d0 ? 0.452 : 0.39, 0];
      (i(x0, [0.345, 0.206, 0], P0, 0.054, w0),
        d(x0, new wt(0.245, 0.032, 4, 10, lt), [0, 0.326, 0], 1, d0 ? Ao : Tt),
        S(x0, P0, 'steam', d0 ? 0.28 : 0.23, d0 ? 'tea:kettle' : 'tea:pot'));
    }
    p($, [0.01, 0.965, 0.51], [2.46, 0.088, 0.751], 8861482);
    for (const d0 of Ht)
      (p($, [0.01, 1.018, 0.51 + 0.36 * d0], [2.46, 0.055, 0.054], Yt, null, a),
        u($, [1.9 * d0, 0.477, 0.55], 0.291, 0.095, _t, m),
        u($, [1.9 * d0, 0.409, 0.55], 0.267, 0.042, Yt, a));
    const e0 = w(
      [
        [0.065, 0],
        [0.076, 0.047],
        [0.14, 0.112],
        [0.152, 0.165],
        [0.13, 0.165],
        [0.12, 0.12],
        [0, 0.105],
      ],
      8,
    );
    for (const [d0, x0] of [
      [-0.038, 0.72],
      [0.253, 0.343],
      [0.494, 0.704],
      [0.828, 0.324],
      [0.972, 0.692],
    ])
      (d($, e0, [d0, 1.011, x0], 1, ko),
        u($, [d0, 1.144, x0], 0.128, 0.009, 10372387, m),
        u($, [d0, 1.038, x0], 0.082, 0.04, 2704743, a));
    p($, [0, 1.084, -2], [3.86, 0.09, 0.42], Tt);
    for (const d0 of [-1.91, -0.47, 0.99, 1.91]) p($, [d0, 1.76, -1.988], [0.077, 1.49, 0.37], Tt);
    const v = w(
      [
        [0.09, 0],
        [0.141, 0.061],
        [0.18, 0.222],
        [0.152, 0.309],
        [0.105, 0.361],
      ],
      8,
    );
    for (const [d0, x0, w0] of [
      [-1.6, 1.79, Vo],
      [-1.1, 1.79, 10901044],
      [-0.73, 1.79, ko],
      [1.28, 1.79, Vo],
      [1.68, 1.79, 12014385],
      [-1.29, 1.13, ko],
      [-0.77, 1.13, 9522741],
      [1.41, 1.13, 8996145],
    ])
      (d($, v, [d0, x0, -1.972], 1, w0),
        u($, [d0, x0 + 0.37, -1.972], 0.13, 0.057, _t, a),
        p($, [d0, x0 + 0.199, -1.786], [0.129, 0.14, 0.026], Yt, [0, 0, lt / 4], a));
    (l($, [0.26, 1.61, -2.061], 0, 1.19, 0.869), p($, [0, 0.357, 0.981], [2.64, 0.046, 0.04], Lt, null, a));
    for (const d0 of [-1.02, 0, 1.02])
      (p($, [d0, 0.558, 0.985], [0.174, 0.174, 0.041], Lt, [0, 0, lt / 4], m),
        p($, [d0, 0.558, 1.011], [0.072, 0.072, 0.033], _t, [0, 0, lt / 4], a));
  }
  function q($) {
    T($, !0);
    for (let K = 0; K < 5; K++) {
      const e0 = -1.01 - K * 0.419,
        v = g($, [3.15, 1.93, e0], [0, K, 0.19 * Math.cos(K)]);
      for (const d0 of Ht) {
        const x0 = [d0 * 0.104, -0.423, 0.078 * d0];
        (i(v, [0, 0, 0], x0, 0.035, 7767623, a),
          d(v, b, x0, [0.125, 0.214, 0.121], K % 2 ? 13143624 : 10962242, [0.12, 0, d0 * 0.33], a));
      }
    }
    for (const K of Ht) {
      const e0 = g($, [K * 1.43, 0.982, -1.382]);
      (d(
        e0,
        w(
          [
            [0.151, 0],
            [0.208, 0.193],
            [0.225, 0.233],
          ],
          8,
        ),
        [0, 0, 0],
        1,
        Yt,
      ),
        u(e0, [0, 0.183, 0], 0.22, 0.037, 7684384, a));
      for (let v = -1; v <= 1; v++)
        d(e0, b, [v * 0.11, 0.244, -0.04], [0.104, 0.14, 0.148], K > 0 ? 16755539 : 11228739);
    }
  }
  function c0($, K) {
    if (
      (d(
        $,
        w(
          [
            [0.176, 0],
            [0.267, 0.322],
            [0.247, 0.458],
            [0.212, 0.459],
            [0.198, 0.361],
            [0, 0.361],
          ],
          8,
        ),
        [0, 0, 0],
        1,
        K ? Vo : Tt,
      ),
      u($, [0, 0.304, 0], 0.272, 0.058, K ? 2902101 : Ao, m),
      K)
    )
      for (const e0 of [-1, 0, 1]) {
        const v = g($, [e0 * 0.115, 0.552, 0.017], [0, 0, -0.273 * e0]);
        (u(v, [0, 0, 0], 0.069, 0.454, ko), u(v, [0, 0.108, 0], 0.073, 0.039, _t, a));
      }
    else (u($, [0, 0.397, 0], 0.204, 0.021, 5330532, m), D($, [0.151, 0.485, 0], [0.139, 0.064, 0.23]));
  }
  function R0($) {
    const K = g($, [-0.146, 0, 1.408]);
    (p(K, [0, 0.39, 0], [1.93, 0.78, 0.466], 7680550), p(K, [0, 0.811, 0], [2.09, 0.103, 0.586], Tt));
    for (const v of Ht) p(K, [v * 0.695, 0.373, 0.262], [0.403, 0.393, 0.067], 10042666, [0, 0, lt / 4], a);
    for (let v = 0; v < 3; v++) {
      const d0 = g(K, [-0.565, 0.931 + v * 0.125, 0.046], [0, -0.16 + v * 0.176, 0]);
      (p(d0, [0, 0, 0], [0.541, 0.102, 0.404], ko),
        p(d0, [0, 0.057, 0], [0.558, 0.042, 0.426], [3166602, _t, 3171930][v]),
        p(d0, [-0.16, 0.081, 0.014], [0.074, 0.01, 0.236], Lt, null, a));
    }
    const e0 = w(
      [
        [0.048, -0.34],
        [0.073, -0.27],
        [0.073, 0.285],
        [0.048, 0.346],
        [0, 0.346],
      ],
      7,
    );
    for (let v = 0; v < 3; v++) {
      const d0 = g(K, [0.103, 0.953 + (v === 2 ? 0.129 : 0), -0.078 + (v % 2) * 0.16], [0, 0.09, lt / 2]);
      (d(d0, e0, [0, 0, 0], 1, ko), u(d0, [0, 0, 0], 0.079, 0.071, _t, a));
    }
    d(
      K,
      w(
        [
          [0.123, 0],
          [0.187, 0.287],
          [0.143, 0.393],
          [0.16, 0.457],
        ],
        9,
      ),
      [0.702, 0.866, 0],
      1,
      Vo,
    );
    for (let v = -1; v <= 1; v++) {
      const d0 = g(K, [0.701 + v * 0.083, 1.371 - 0.102 * Math.abs(v), 0.013], [0, 0, -0.213 * v]);
      (d(d0, e0, [0, 0, 0], 1, ko), u(d0, [0, 0.218, 0], 0.076, 0.053, _t, a));
    }
  }
  function G0($, K) {
    const e0 = g($, [-1.47, 2.93, -2.42], [0, 0, K]);
    for (const v of Ht) {
      (p(e0, [v * 1.28, -0.062, 0], [0.143, 0.161, 3.56], Tt),
        p(e0, [0, -0.066, v * 1.659], [2.74, 0.196, 0.156], Tt));
      for (let d0 = -3; d0 <= 3; d0++)
        (D(e0, [v * 1.126, 0.081, 0.438 * d0], [0.225 + 0.15 * Math.cos(d0 * 2), 0.091, 0.398]),
          d0 < 3 && D(e0, [v * 0.641, 0.069, d0 * 0.606 + 0.139], [0.593, 0.052, 0.09], null, !0));
    }
    for (const v of [3.46, 4.038]) p($, [-1.75, v, -2.15], [0.54, 0.113, 0.54], Ao);
    (p($, [-1.75, 4.336, -2.15], [0.38, 0.015, 0.38], 1512473, null, m),
      S($, [-1.75, 4.34, -2.15], 'smoke', 0.46, 'shop:chimney'),
      A($, -0.379, 2.095, -1.288, 0.813));
  }
  function k0($) {
    const K = g($, [0, 1.034, 0], [1.07, 0.61, 0, 'YXZ']);
    d(
      K,
      w(
        [
          [0.437, -0.34],
          [0.521, -0.095],
          [0.521, 0.095],
          [0.437, 0.34],
        ],
        14,
      ),
      [0, 0, 0],
      1,
      _t,
    );
    for (const e0 of Ht)
      (u(K, [0, e0 * 0.351, 0], 0.445, 0.051, 14991498),
        u(K, [0, e0 * 0.301, 0], 0.481, 0.064, 4860194),
        p($, [e0 * 0.271, 0.432, 0], [0.125, 1.04, 0.114], Tt, [0.58, 0, 0]),
        p($, [e0 * 0.271, 0.432, 0], [0.125, 1.04, 0.114], Tt, [-0.58, 0, 0]));
    u(K, [0, 0.382, 0], 0.147, 0.014, _t, m);
    for (let e0 = 0; e0 < 14; e0++) {
      const v = (e0 * $o) / 14;
      d(K, b, [0.392 * Math.sin(v), 0.381, 0.392 * Math.cos(v)], 0.031, Lt, null, a);
    }
    D($, [-0.098, 1.589, -0.09], [0.338, 0.069, 0.212]);
  }
  function $0($) {
    p($, [0, 0.321, 0], [0.744, 0.642, 0.683], null, null, x, n.crate);
    for (const K of Ht)
      (p($, [K * 0.235, 0.329, 0], [0.058, 0.673, 0.702], Ao),
        p($, [K * 0.235, 0.44, 0.363], [0.064, 0.083, 0.017], Lt, null, a));
    (D($, [0.154, 0.673, -0.054], [0.337, 0.092, 0.332]),
      D($, [-0.114, 0.667, -0.159], [0.237, 0.071, 0.224], null, !0));
  }
  function et($) {
    const K = g($, [0, 0.575, 0], [0.231, 0, 0.212]);
    p(K, [0, 0, 0], [2.279, 0.131, 1.251], Tt);
    for (const e0 of Ht) {
      (p(K, [1.11 * e0, 0.219, 0.551], [0.095, 0.49, 0.099], Tt),
        p(K, [0, 0.184, 0.591 * e0], [2.27, 0.163, 0.087], 9590067),
        p(K, [0.318, 0.391, 0.591 * e0], [1.631, 0.163, 0.087], 7618601),
        i(K, [-1, 0.027, e0 * 0.463], [e0 > 0 ? -1.56 : -2.263, -0.036, e0 * 0.461], 0.086, Tt));
      const v = g($, [0.17, e0 > 0 ? 0.493 : 0.617, e0 * 0.79], e0 > 0 ? [-0.34, 0.24, 0.83] : [0, 0, -0.76]);
      (d(v, new wt(0.538, 0.091, 5, 14, e0 > 0 ? lt * 1.61 : $o), [0, 0, 0], 1, Tt),
        e0 > 0 &&
          (d(v, new wt(0.548, 0.029, 3, 14, lt * 1.61), [0, 0, 0.085], 1, 9274769, null, a),
          i(v, [0, 0, 0], [0.219, -0.147, 0.025], 0.053, Yt)));
      for (let d0 = 0; d0 < (e0 > 0 ? 7 : 8); d0++) {
        const x0 = (d0 * lt) / 4;
        i(v, [0, 0, 0], [0.535 * Math.cos(x0), 0.535 * Math.sin(x0), 0], 0.042, 9851951);
      }
      d(v, y, [0, 0, 0], [0.134, 0.235, 0.134], Ao, [lt / 2, 0, 0]);
    }
    ($0(g(K, [0.556, 0.068, -0.118], [0, -0.107, 0], 1.17)),
      d(K, b, [-0.279, 0.314, 0], [0.488, 0.393, 0.436], 14134136, [0, -0.37, 0.242]),
      u(K, [-0.212, 0.677, 0], 0.09, 0.117, Yt, a),
      p($, [-1.864, 0.068, 0.619], [0.779, 0.086, 0.135], 8475703, [0, -0.28, 0]),
      D(K, [0.326, 0.483, -0.567], [0.756, 0.078, 0.125]),
      D($, [-0.379, 0.045, 0.759], [0.794, 0.122, 0.273]));
  }
  function ft($, K) {
    const e0 = K / 2;
    (i($, [-e0 * 0.747, 0.775, -0.151], [0.225, 0.076, -0.557], 0.088, 9065519),
      p($, [0.331, 0.517, 0.14], [K * 0.62, 0.187, 0.056], 8995880, [0, 0, 0.143]));
    for (const v of Ht) {
      const d0 = v * (e0 - 0.195);
      for (let x0 = 0; x0 < 3; x0++)
        i($, [d0 - 0.037 + 0.041 * x0, 0.788, -0.093], [d0 + 0.07 + 0.041 * x0, 0.5, 0.174], 0.034, Yt, a);
      D($, [d0 * 0.75, 0.755, 0], [e0 * 0.46, 0.098, 0.169]);
    }
    D($, [-0.317, 0.064, 0.336], [0.472, 0.135, 0.379]);
  }
  function V0($) {
    (p($, [0, 0.197, 0], [0.826, 0.372, 0.674], 6644084),
      p($, [0, 0.878, 0], [0.637, 1.074, 0.458], 9868443),
      p($, [0, 1.331, 0], [0.719, 0.155, 0.531], 5920103),
      p($, [0, 0.844, 0.242], [0.31, 0.64, 0.041], 5322809));
    for (const K of [0.71, 0.975]) p($, [0, K, 0.275], [0.148, 0.148, 0.022], Lt, [0, 0, lt / 4], a);
    (D($, [0, 1.439, 0], [0.509, 0.172, 0.412]), D($, [0.265, 0.081, 0.232], [0.558, 0.177, 0.351]));
  }
  return {
    ridge: B,
    yurt: G,
    tea: j,
    herbs: q,
    books: R0,
    forge: G0,
    parcel: c0,
    drum: k0,
    crate: $0,
    cart: et,
    damaged: ft,
    milestone: V0,
    emitters: h,
  };
}
function $s(t, n) {
  const c = t.image.getContext('2d'),
    e = st(94731);
  (c.save(), n && ((c.globalAlpha = 0.44), c.drawImage(n, 0, 0, 256, 256), (c.globalAlpha = 1)));
  for (let o = 0; o < 8; o++) {
    const s = o * 32;
    for (let l = -1; l < 4; l++) {
      const h = l * 64 + (o % 2) * 32,
        r = c.createLinearGradient(h, s, h + 5, s + 32);
      (r.addColorStop(0, 'rgba(185,206,255,.32)'),
        r.addColorStop(0.28, 'rgba(68,86,116,.04)'),
        r.addColorStop(1, 'rgba(16,17,38,.44)'),
        (c.fillStyle = r),
        c.fillRect(h + 1, s + 1, 62, 30));
      for (let b = 0; b < 8; b++) {
        const M = 1 + e() * 9;
        ((c.fillStyle = b % 3 ? 'rgba(13,19,43,.32)' : 'rgba(230,237,255,.46)'),
          c.fillRect(h + 1 + e() * (62 - M), s + (b % 3 ? 27 : 1) + e() * 3, M, 1 + e() * 3));
      }
    }
  }
  c.restore();
}
function Vs(t, n) {
  const c = st(n ? 3127 : 6041);
  (t.save(), (t.globalCompositeOperation = 'source-atop'));
  const e = t.createLinearGradient(0, 0, 0, 320);
  (e.addColorStop(0, 'rgba(67,19,20,.36)'),
    e.addColorStop(0.35, 'rgba(240,110,39,.10)'),
    e.addColorStop(0.83, 'rgba(59,16,27,.36)'),
    e.addColorStop(1, 'rgba(16,6,22,.76)'),
    (t.fillStyle = e),
    t.fillRect(0, 0, 128, 320));
  for (let o = 0; o < 21; o++)
    ((t.fillStyle = o % 2 ? 'rgba(254,190,86,.1)' : 'rgba(33,7,21,.14)'),
      t.fillRect(0, c() * 320, 128, 0.7 + c() * 3.8));
  ((t.globalCompositeOperation = 'destination-out'),
    (t.fillStyle = '#000'),
    n || (t.translate(128, 0), t.scale(-1, 1)),
    t.beginPath(),
    t.moveTo(0, 320));
  for (let o = 0; o <= 19; o++) t.lineTo(o * 7, 309 - c() * 23 - (o % 4 === 0 ? 14 + c() * 47 : 0));
  (t.lineTo(132, 325), t.lineTo(-1, 325), t.fill());
  for (const o of [71, 191, 222, 249, 267])
    (t.beginPath(), t.moveTo(129, o - 10), t.lineTo(110 - c() * 38, o - 16), t.lineTo(128, o + 14), t.fill());
  t.restore();
}
function Zs({ B: t, vc: n, gates: c, mergeGeos: e, mat4: o, root: s }) {
  const l = st(17877),
    h = new ot(1, 1, 5),
    r = new Je(1, 0),
    b = new Ct(1, 1, 1);
  function M(x, m, d, p, u, i = !1) {
    t.add(x, n, { pos: m, scale: d, rot: u, color: p, outline: !1, cast: !1, min: i ? 'mid' : 'low' });
  }
  function y(x, m, d, p, u) {
    M(r, [x, m + 0.065, d - 0.046], [u * 0.105, 0.13, 0.21], 12964584);
    for (let i = 0; i < u; i++) {
      const w = p * (0.31 + 0.86 * l() ** 2),
        g = (i - u * 0.5) * 0.186,
        I = 0.048 + 0.04 * w;
      M(
        h,
        [x + g, m - w * 0.5 + 0.058, d],
        [I, w, I],
        i % 2 ? 11915756 : 8956876,
        [Math.PI, 0, (l() - 0.5) * 0.14],
        i % 3 === 1,
      );
    }
  }
  for (const x of [-1, 1]) {
    for (const m of [8.9, 13.6, 25.7, 31.6, 35.7, 45, 52])
      (y(x * m, 6.75, -35.939, 0.78 + l() * 0.51, 9 + Math.floor(2 * Math.sin(m))),
        M(b, [x * m, 6.08, -35.925], [0.68, 0.18, 0.32], 5590875),
        M(b, [x * m, 5.85, -35.93], [0.39, 0.38, 0.26], 8485243));
    for (const m of [4.2, 6.7]) y(x * m, 8.82, -34.086, 1.17, 8);
    y(x * 2.1, 6.85, -34.22, 0.71, 4);
    for (const m of [2.6, 6.99]) y(x * m, 1.02, -34.066, 0.4, 5);
    for (const m of [17, 21.83, 23.6]) y(x * m, 7.12, -34.79, 0.91, 6);
    for (const [m, d, p] of [
      [7.73, -34.48, 9],
      [16.08, -34.99, 7],
      [23.93, -34.99, 7],
    ])
      for (let u = 1; u < p; u++) {
        const i = (u % 2 ? 0.64 : 0.91) + l() * 0.095;
        (M(b, [x * m, u + 0.37, d], [i, 0.84, 0.296], u % 3 ? 8288121 : 9867408),
          u % 2 && M(r, [x * (m + 0.04), u + 0.78, d + 0.14], [i * 0.52, 0.088, 0.1], 12502490, void 0, !0));
      }
    for (const m of [3.58, 5.14, 7.03, 12.6, 15.23, 17.22, 22.83, 25, 28]) {
      const d = m < 8 ? -33.97 : m > 16 && m < 24 ? -34.72 : -35.56;
      for (let p = 0; p < 4; p++) {
        const u = 0.13 + l() * 0.23;
        M(
          r,
          [x * m + l() - 0.5, u * 0.31, d + l() * 0.37],
          [u, u * 0.52, u * 0.69],
          p === 0 ? 11647441 : 6511718,
          [0.1, l() * 6, 0.18],
          p % 2 === 1,
        );
      }
    }
  }
  const a = c.map((x) => {
    const m = x.id === 'main',
      d = m ? 2.49 : 1.79,
      p = m ? -34.465 : -34.957,
      u = [],
      i = [0],
      w = new Qt(1),
      g = new xo(1, 1),
      I = (L) => (L.index ? L.index.count : L.attributes.position.count);
    let S = 0;
    function D(L, B, G, T, j) {
      (u.push({ g: L, m: o(B, T, G), c: j }), (S += I(L)));
    }
    for (let L = 1; L <= 4; L++) {
      for (const B of [-1, 1]) {
        let G = x.x + B * (d + (m ? 0.72 : 0.55)),
          T = 1.33 + (L - 1) * (m ? 1.45 : 1.01) + l() * 0.25;
        for (let j = 0; j < 6; j++) {
          const q = B * (0.11 + l() * (m ? 0.5 : 0.128)),
            c0 = (l() - 0.43) * 0.81,
            R0 = Math.hypot(q, c0),
            G0 = Math.atan2(c0, q),
            k0 = (0.09 - 0.01 * j) * (0.66 + L * 0.18);
          (D(g, [G + q * 0.5, T + c0 * 0.5, p], [R0 + 0.039, k0, 1], [0, 0, G0], 2432552),
            j % 2 === 0 && D(w, [G, T, p], [0.08 + k0, 0.045 + k0, 0.041], null, 4931394),
            (G += q),
            (T += c0));
        }
        for (let j = 0; j < 4; j++) {
          const q = (0.085 + 0.071 * L) * (0.54 + l());
          D(
            w,
            [x.x + B * (d + (0.5 - l()) * L * 1.13), q * 0.25, p + 1 + l() * L * 1.26],
            [q, q * 0.62, q * 0.88],
            [l(), l() * 6, l()],
            j % 2 ? 4667964 : 7628395,
          );
        }
      }
      i.push(S);
    }
    const A = new Vt(e(u), n);
    return (
      (A.name = 'passSiege-' + x.id),
      (A.visible = !1),
      (A.receiveShadow = !0),
      s.add(A),
      { mesh: A, ends: i, stage: 0 }
    );
  });
  return (x, m) => {
    const d = a[x];
    !d ||
      d.stage === m ||
      ((d.stage = m), d.mesh.geometry.setDrawRange(0, d.ends[m]), (d.mesh.visible = m > 0));
  };
}
function Xs(t, n, c, e, o) {
  const s = new O0(0.31 * o, 0.34 * o, 0.047, 8),
    l = new Ye(0.131 * o),
    h = new wt(0.265 * o, 0.028 * o, 4, 12);
  (t.push({ g: s, m: n([c, e, 0.159], [Math.PI / 2, 0, 0]), c: 7688236 }),
    t.push({ g: h, m: n([c, e, 0.195]), c: 12816976 }));
  for (const r of [-1, 1])
    (t.push({
      g: l,
      m: n([c + r * 0.15 * o, e + 0.04 * o, 0.21], [0, 0, r * 0.39], [1, 0.68, 1]),
      c: 12420681,
    }),
      t.push({ g: l, m: n([c + r * 0.16 * o, e - 0.1 * o, 0.212], null, [0.64, 1.07, 0.5]), c: 7627321 }));
  t.push({ g: l, m: n([c, e - 0.087 * o, 0.248]), c: 14858341 });
}
function Ys(t, n, c, e) {
  const o = st(63816),
    s = new Qt(1),
    l = new O0(0.126, 0.149, 1, 7),
    h = new O0(0.061, 0.072, 1, 5),
    r = (b, M, y, a) => t.add(b, M, { matrix: e(y, a), color: 3416362, outline: !1, cast: !1 });
  for (let b = 0; b < 7; b++) {
    const M = b * 2.4,
      y = Math.cos(M),
      a = Math.sin(M),
      x = (m, d, p) => [-5 + y * m - a * p, d, -24 + a * m + y * p];
    (r(l, n, x(0.2, 0.45, 0), x(0.82, 0.22, 0.12)), r(h, c, x(0.81, 0.22, 0.12), x(0.848, 0.208, 0.129)));
  }
  for (let b = 0; b < 56; b++) {
    const M = b * 2.4,
      y = 0.24 + 0.61 * o(),
      a = 0.042 + o() * 0.084;
    t.add(s, b % 3 === 0 ? c : n, {
      pos: [-5 + Math.cos(M) * y, 0.13 + o() * 0.064, -24 + Math.sin(M) * y],
      scale: [a, 0.71 * a, a * 0.9],
      color: b % 2 ? 5187878 : 12534567,
      outline: !1,
      cast: !1,
      min: b % 2 ? 'mid' : 'low',
    });
  }
}
const Po = Math.PI * 2;
function Ie(t, n) {
  const c = document.createElement('canvas');
  ((c.width = t), (c.height = n));
  const e = new le(c);
  return ((e.colorSpace = ze), (e.anisotropy = 4), { map: e, g: c.getContext('2d') });
}
function zs(t) {
  const { map: n, g: c } = Ie(512, 512),
    e = st(1187);
  if (
    ((c.fillStyle = '#8b8686'),
    c.fillRect(0, 0, 512, 256),
    (c.fillStyle = '#e0e9fa'),
    c.fillRect(0, 256, 512, 256),
    t)
  ) {
    for (let o = 0; o < 3; o++) c.drawImage(t.stone, 6, 4, 167, 79, o * 171, 0, 171, 256);
    (c.drawImage(t.snow, 168, 279, 230, 130, 0, 256, 512, 256),
      (c.fillStyle = 'rgba(175,173,158,.15)'),
      c.fillRect(0, 0, 512, 256));
  }
  for (let o = 0; o < 295; o++) {
    const s = e() * 540 - 28,
      l = e() * 251;
    (c.beginPath(), c.moveTo(s, l));
    for (let h = 1; h <= 4; h++) c.lineTo(s + h * 9, l + Math.sin(s * 0.03 + h * 0.64) * 3 + e() * 2);
    ((c.strokeStyle = o % 3 ? 'rgba(39,34,48,.17)' : 'rgba(255,231,195,.28)'),
      (c.lineWidth = 0.7 + e() * 3),
      c.stroke());
  }
  for (let o = 0; o < 14; o++) {
    const s = new Path2D();
    let l = o * 37 + e() * 26,
      h = e() * 140;
    s.moveTo(l, h);
    for (let r = 0; r < 7; r++) ((l += e() * 17 - 10), (h += e() * 14 + 5), s.lineTo(l, h));
    ((c.strokeStyle = 'rgba(38,32,42,.7)'),
      (c.lineWidth = 2.6),
      c.stroke(s),
      c.save(),
      c.translate(-2, -1),
      (c.strokeStyle = 'rgba(223,200,173,.47)'),
      (c.lineWidth = 1.2),
      c.stroke(s),
      c.restore());
  }
  return n;
}
function Ts(t, n, c = !1) {
  const e = st(t),
    o = c ? 8 : 15,
    s = [],
    l = [],
    h = [],
    r = [],
    b = [],
    M = e() * Po,
    y = (i) => Math.sign(i) * Math.pow(Math.abs(i), 0.73);
  for (let i = 0; i < o; i++) {
    const w = ((i + 0.22 * e()) * Po) / o,
      g = 0.8 + e() * 0.18;
    b.push({
      x: g * y(Math.sin(w)),
      z: g * y(Math.cos(w)),
      tilt: 0.165 * Math.cos(w + M) + 0.115 * (e() - 0.5),
      chip: e(),
      ledge: 0.5 + 0.5 * Math.cos(2 * w - M),
      sag: 0.11 * e() + 0.035 * Math.cos(5 * w + M),
    });
  }
  const a = (i, w, g, I, S = !0) => {
      const D = s.length / 3;
      for (let A = 0; A <= o; A++) {
        const [L, B, G] = i[A % o],
          T = b[A % o],
          j = w * (0.82 + 0.29 * T.chip);
        if (
          (s.push(L, B, G),
          h.push(j, j, j * (g ? 0.99 : 1.035)),
          I
            ? l.push(0.5 + L * 0.4, (g ? 0.25 : 0.75) - G * 0.2)
            : l.push(0.02 + (0.96 * A) / o, Math.min(0.96, 0.518 + Math.max(0, B + 0.15) * 0.51)),
          A && S)
        ) {
          const q = D + A - o - 2,
            c0 = D + A - 1;
          r.push(q, q + 1, c0, c0, q + 1, c0 + 1);
        }
      }
      return D;
    },
    x = (i, w, g, I = 0) =>
      b.map((S) => {
        const D = w + g * S.ledge - I * S.chip;
        return [S.x * D + i * 0.12, i + S.tilt + S.chip * 0.036, S.z * D - i * 0.12];
      });
  (a(x(-0.82, 0.84, 0.11), 0.25, !1, !1, !1),
    a(x(-0.11, 1.02, 0.04), 1.02, !1, !1),
    c || (a(x(-0.045, 0.97, 0.08), 1.58, !1, !1), a(x(0.012, 0.87, -0.018), 0.34, !1, !1)),
    a(x(0.07, 0.99, -0.15, 0.08), 0.67, !1, !1),
    a(x(0.33, 0.93, -0.21, 0.1), 1.41, !1, !1));
  const m = x(0.48, 0.74, -0.25, 0.11);
  (a(m, 1.54, !1, !1), a(m, 1.53, !1, !0, !1));
  let d = a(x(0.55, 0.47, -0.11, 0.1), 1.17, !1, !0);
  function p(i, w, g) {
    const I = s.length / 3;
    (s.push(0.05, w, -0.03), l.push(0.5, g ? 0.25 : 0.75), h.push(1.32, 1.32, 1.32));
    for (let S = 0; S < o; S++) r.push(i + S, i + S + 1, I);
  }
  if ((p(d, 0.61, !1), n)) {
    const i = (w, g, I) =>
      b.map((S) => {
        const D = (0.825 - 0.265 * S.ledge - 0.055 * S.chip) * g;
        return [S.x * D + 0.044, w + S.tilt - I * S.sag, S.z * D - 0.07];
      });
    (a(i(0.455, 0.78, 1.3), 0.33, !0, !0, !1),
      a(i(0.51, 1.08, 1.55), 0.68, !0, !0),
      c || a(i(0.576, 1.09, 0.68), 1.1, !0, !0),
      (d = a(i(0.69, 0.81, 0.34), 1.33, !0, !0)),
      p(d, 0.79, !0));
  }
  const u = new Kt();
  return (
    u.setAttribute('position', new gt(s, 3)),
    u.setAttribute('color', new gt(h, 3)),
    u.setAttribute('uv', new gt(l, 2)),
    u.setIndex(r),
    u.computeVertexNormals(),
    u
  );
}
function Qs({ root: t, variant: n, instancedChunks: c, art: e, plain: o, snow: s, den: l, B: h, vc: r }) {
  const b = st(12887),
    M = Jo(16777215, { map: zs(e), vertexColors: !0 }),
    y = new Qt(1),
    a = [Be(29, 'summit', 'low'), Be(103, 'slate', 'low', 'snow')],
    x = [[], [], []],
    m = [];
  for (const w of [o, s, l])
    for (const g of w) {
      const [I, S, D] = g.p,
        [A, L, B] = g.s,
        G = w === l,
        T = w === o,
        j = T ? 0 : 1 + Math.floor(b() * 2);
      x[j].push({ ...g, r: [g.r[0] * 0.28, g.r[1], g.r[2] * 0.5], c: G ? 15329776 : g.c });
      const q = Math.max(A, B);
      if (S > L || Math.abs(I) > 60 || D > 60) continue;
      m.push({ p: [I, 0.008, D], r: [0, g.r[1], 0], s: [A, 1, B] });
      const c0 = b() * Po;
      q > 1.2 &&
        h.add(a[T ? 0 : 1], r, {
          pos: [I + A * 0.8 * Math.cos(c0), 0.07, D + B * 0.8 * Math.sin(c0)],
          scale: [A * 0.43, Math.min(L * 0.32, 0.54), B * 0.38],
          rot: [0.04, -c0, -0.1],
          min: 'mid',
          outline: !1,
          cast: !1,
        });
      for (let R0 = 0; R0 < (q > 1.2 ? 10 : 4); R0++) {
        const G0 = c0 + R0 * 2.38,
          k0 = q * (0.82 + b() * 0.48),
          $0 = Math.min(q, 2) * (0.043 + 0.152 * b() ** 2);
        h.add(y, r, {
          pos: [I + k0 * Math.cos(G0), $0 * 0.26, D + k0 * Math.sin(G0)],
          scale: [1.45 * $0, $0 * (0.35 + b() * 0.45), $0],
          rot: [0.2, G0, -0.14],
          color: R0 % 4 === 2 && !T ? 12241371 : R0 % 2 ? 7497824 : 10195600,
          min: R0 > 3 ? 'mid' : void 0,
          outline: !1,
          cast: !1,
        });
      }
    }
  x.forEach((w, g) => {
    const I = (S) => c(Ts([930, 213, 4343][g], g !== 0, S), M, w, { cast: !S, receive: !S }, S ? 48 : 32);
    n(t, { high: () => I(!1), mid: 'high', low: () => I(!0) });
  });
  const { g: d, map: p } = Ie(64, 64),
    u = d.createRadialGradient(32, 32, 0, 32, 32, 32);
  (u.addColorStop(0, '#1a1724'),
    u.addColorStop(0.55, 'rgba(26,23,36,.68)'),
    u.addColorStop(1, 'rgba(26,23,36,0)'),
    (d.fillStyle = u),
    d.fillRect(0, 0, 64, 64));
  const i = Gn(
    new xo(2.7, 2.7).rotateX(-Math.PI / 2),
    new Oo({ map: p, transparent: !0, depthWrite: !1 }),
    m,
    { cast: !1 },
  );
  ((i.children[0].renderOrder = -2), t.add(i));
}
function Js(t, n) {
  const c = t * 32,
    e = 384,
    { map: o, g: s } = Ie(c, e),
    l = st(18752),
    h = ['#99775b', '#a37b57', '#785946', '#906247', '#9e7450', '#8a664a'];
  for (let r = 0; r < t; r++) {
    const b = r * 32;
    ((s.fillStyle = h[Math.floor(l() * h.length)]), s.fillRect(b, 0, 32, e));
    const M = 30 + l() * (e - 60),
      y = b + 8 + l() * 16;
    for (let a = 0; a < 64; a++) {
      const x = b + 1 + l() * 30,
        m = l() * e,
        d = l() * e * 0.54;
      ((s.strokeStyle = l() < 0.54 ? 'rgba(40,31,38,.29)' : 'rgba(255,238,199,.27)'),
        (s.lineWidth = l() * 1.6 + 0.4),
        s.beginPath(),
        s.moveTo(x, m));
      for (let p = 1; p <= 7; p++) {
        const u = m + (d * p) / 7,
          i = Math.exp(-Math.abs(M - u) * 0.052) * (x - y) * 0.27;
        s.lineTo(x + i + l() * 1.1, u);
      }
      s.stroke();
    }
    ((s.fillStyle = 'rgba(49,28,20,.65)'),
      s.beginPath(),
      s.ellipse(y, M, 3.4, 10, 0.15, 0, Po),
      s.fill(),
      (s.fillStyle = 'rgba(247,207,152,.68)'),
      s.fillRect(b, 0, 2.1, e),
      (s.fillStyle = 'rgba(39,22,26,.68)'),
      s.fillRect(b + 29, 0, 3, e));
    for (const a of [-1, 1]) {
      const x = a === 1 ? 0 : e;
      ((s.strokeStyle = 'rgba(40,27,25,.75)'),
        (s.lineWidth = 2),
        s.beginPath(),
        s.moveTo(y, x),
        s.lineTo(y + 4 * a, x + 49 * a),
        s.lineTo(y + a, x + (65 + l() * 52) * a),
        s.stroke());
      for (const m of [8, 21]) {
        const d = x + (26 + l() * 7) * a;
        ((s.fillStyle = '#433842'),
          s.beginPath(),
          s.arc(b + m, d, 2.9, 0, Po),
          s.fill(),
          (s.fillStyle = '#b7a592'),
          s.fillRect(b + m - 1.9, d - 2.5, 3.7, 1.9));
      }
    }
  }
  n && ((s.globalAlpha = 0.23), s.drawImage(n.mud, 0, 0, c, e), (s.globalAlpha = 1));
  for (let r = 0; r < 3100; r++) {
    const b = l() * c,
      M = l() < 0.5,
      y = l() ** 2 * (64 + 27 * Math.sin(b * 0.05));
    s.fillStyle = r % 6 === 0 ? 'rgba(44,35,41,.65)' : 'rgba(226,233,243,.71)';
    const a = 0.7 + l() * 5 * (1 - y / 100);
    (s.beginPath(), s.ellipse(b, M ? y : e - y, a, a * 0.8, 0.23, 0, Po), s.fill());
  }
  for (let r = 0; r < 2; r++) {
    const b = e * (0.32 + r * 0.36);
    for (let M = 0; M < 310; M++)
      ((s.fillStyle = M % 3 ? 'rgba(39,34,42,.17)' : 'rgba(195,179,156,.42)'),
        s.fillRect(l() * c, b + (l() - 0.5) * 23, l() * 26, l() * 4));
  }
  for (const r of [-1, 1]) {
    const b = e * (0.39 + l() * 0.2);
    for (let M = 0; M < 6; M++) {
      const y = r === 1 ? c - 21 - 34 * M : 18 + 34 * M,
        a = b + (M % 2 ? -7 : 7) + M * 3.6 * r;
      (s.save(),
        s.translate(y, a),
        s.rotate(l() * 0.43 - 0.22),
        (s.globalAlpha = 0.56 - 0.075 * M),
        (s.fillStyle = '#b7b4b7'),
        s.beginPath(),
        s.ellipse(0, 0, 8.8, 4.5, 0, 0, Po),
        s.fill(),
        (s.fillStyle = '#3c3539'),
        s.fillRect(-5, -4, 3, 8),
        (s.fillStyle = '#eeeaf1'));
      for (let x = 0; x < 23; x++) s.fillRect(l() * 22 - 11, l() * 16 - 8, l() * 3, 1.8);
      s.restore();
    }
  }
  return Jo(16777215, { map: o });
}
function Ks({ B: t, vc: n, deck: c, par: e, R: o, n: s, length: l, width: h, matBetween: r }) {
  const b = st(7247 + Math.round(e.elements[12])),
    M = h,
    y = (d, p, u, i) => t.add(d, n, { parent: e, pos: p, color: u, outline: !1, cast: !1, ...i }),
    a = new Qt(1, 0),
    x = new H0(1, 7, 4),
    m = new O0(0.146, 0.186, 1.34, 8);
  y(new Ct(l, 0.095, M * 2), [0, 0.049, 0], 4599866);
  for (let d = 0; d < s; d++) {
    const p = -l / 2 + ((d + 0.5) * l) / s,
      u = d === 0 || d === s - 1,
      i = new Ct(l / s - 0.031, 0.105, 2 * M - 0.1 - o() * 0.25),
      w = i.attributes.uv;
    for (let g = 0; g < w.count; g++) w.setX(g, (d + w.getX(g)) / s);
    t.add(i, c, {
      parent: e,
      pos: [p, (u ? 0.071 : 0.124) + 0.021 * b(), (o() - 0.5) * 0.12],
      rot: [0, (o() - 0.5) * 0.019, 0],
      outline: !1,
      cast: !1,
    });
  }
  for (const d of [-1, 1]) {
    const p = d * M,
      u = [0.35 - l / 2, 0, l / 2 - 0.35];
    y(new Ct(l + 0.4, 0.26, 0.32), [0, 0.165, p], 7357238);
    for (const i of u) {
      (y(m, [i, 0.73, p], 8929072, { cast: !0 }),
        y(new O0(0.21, 0.24, 0.175, 8), [i, 0.34, p], 5587256),
        y(new O0(0.19, 0.18, 0.09, 8), [i, 1.34, p], 11766096));
      for (let w = 0; w < 4; w++)
        y(new O0(0.184, 0.182, 0.057, 8, 1, !0), [i, 1.035 + w * 0.052, p], w % 2 ? 11175257 : 14858881, {
          min: w % 2 ? 'mid' : void 0,
          rot: [d * 0.08, 0, 0.075],
        });
      y(x, [i, 1.414, p], 15200250, { scale: [0.206, 0.109, 0.195] });
    }
    for (let i = 0; i < 2; i++) {
      const w = (S) => [u[i] + S * (u[i + 1] - u[i]), 1.13 - 1.02 * S * (1 - S), p],
        g = new O0(0.061, 0.061, 1, 5, 1, !0);
      for (let S = 0; S < 14; S++)
        y(g, null, S % 2 ? 12162404 : 13741432, { matrix: r(w(S / 14), w((S + 1) / 14)) });
      const I = new Ct(u[i + 1] - u[i], 0.14, 0.13);
      y(I, [u[i + 1] * 0.5 + u[i] * 0.5, 0.583, p], 8470321);
      for (let S = 0; S < 4; S++)
        y(a, [u[i] + 0.39 + b() * 3.1, 0.658, p], 14214387, {
          scale: [0.18 + b() * 0.34, 0.05, 0.087],
          min: 'mid',
        });
    }
    for (let i = 0; i < 19; i++) {
      const w = 0.445 * i - 4.02,
        g = 0.094 + 0.08 * b();
      (b() > 0.16 &&
        y(a, [w, 0.324, p - 0.12 * d], 13819885, { scale: [0.36 + 0.14 * b(), g, 0.22 + b() * 0.255] }),
        b() < 0.5 &&
          y(a, [w - 0.06, 0.22, p - 0.39 * d], 14739699, { scale: [0.39, g * 0.41, 0.31], min: 'mid' }));
    }
    for (const i of [-1, 1]) {
      const w = i * (l / 2 + 0.35),
        g = d * (M + 0.15);
      for (let I = 0; I < 2; I++) {
        const S = 0.84 - I * 0.133;
        y(new Ct(S, 0.26, S), [w, 0.124 + 0.244 * I, g], I ? 8879222 : 6051168, { rot: [0, b() * 0.24, 0] });
      }
      y(a, [w, 0.5, g], 14213357, { scale: [0.44, 0.102, 0.43] });
    }
  }
}
function t1(t, n, c) {
  const e = st(5185),
    o = new Qt(1),
    s = new O0(1, 1, 1, 7, 1, !0),
    l = new O0(1, 1, 1, 8, 1, !0),
    h = (x, m) => t.add(x, n, { outline: !1, cast: !1, ...m }),
    r = (x, m, d, p, u = !1) =>
      h(o, {
        parent: x,
        pos: m,
        scale: d,
        rot: p,
        min: u ? 'mid' : void 0,
        color: e() < 0.5 ? 13884907 : 14871546,
      }),
    b = (x, m, d, p, u = !1) =>
      h(s, { matrix: c(x, m).scale(new yt(d, 1, d)), color: p, min: u ? 'mid' : void 0 });
  function M(x, m, d, p) {
    const u = d ? 0.233 : 0.182 + e() * 0.034,
      i = new jt(p ? 11635560 : 9661004),
      w = new jt(15121027),
      g = [],
      I = [],
      S = [],
      D = 10,
      A = !d && m > 1.5 && e() < 0.54;
    for (let B = 0; B < D; B++) {
      const G = (Po * B) / D,
        T = u * (0.88 + 0.16 * e()),
        j = T * Math.sin(G),
        q = T * Math.cos(G),
        c0 = m - 0.1 + 0.12 * Math.sin(G) + 0.09 * e(),
        R0 = A ? m + 0.24 + e() * 0.16 : m + 0.02 + (B % 2 ? 0 : e() * 0.32),
        G0 = A ? 0.22 : 0.74;
      g.push(j * 1.14, -0.09, q * 1.14, j, c0, q, j * G0, R0, q * G0);
      const k0 = 0.66 + e() * 0.79;
      for (const [ft, V0] of [
        [i, k0 * 0.46],
        [i, k0],
        [w, k0],
      ])
        I.push(ft.r * V0, ft.g * V0, ft.b * V0);
      const $0 = 3 * B,
        et = ($0 + 3) % (3 * D);
      S.push(
        $0,
        et,
        $0 + 1,
        $0 + 1,
        et,
        et + 1,
        $0 + 1,
        et + 1,
        $0 + 2,
        $0 + 2,
        et + 1,
        et + 2,
        $0 + 2,
        et + 2,
        D * 3,
      );
    }
    (g.push(0, m + (A ? 0.38 : 0.03), 0), I.push(w.r, w.g, w.b));
    const L = new Kt();
    if (
      (L.setAttribute('position', new gt(g, 3)),
      L.setAttribute('color', new gt(I, 3)),
      L.setIndex(S),
      L.computeVertexNormals(),
      h(L, { parent: x, cast: !0 }),
      A || r(x, [0, m + 0.09, 0], [u * 1.15, 0.135, u * 1.09]),
      d || e() < 0.56)
    ) {
      const B = d ? m - 0.44 : Math.min(m - 0.22, 0.93);
      for (let G = 0; G < 3; G++)
        h(l, {
          parent: x,
          pos: [0, B + 0.075 * G, 0],
          rot: [0.07, 0, -0.085],
          scale: [u * 1.16, 0.072, u * 1.16],
          color: d ? (G === 1 ? 15046244 : 11285804) : G === 1 ? 10711367 : 13939070,
        });
    }
    r(x, [0, 0.08, 0.12], [0.31 + 0.16 * e(), 0.14 + 0.19 * e(), 0.32 + 0.13 * e()]);
  }
  function y(x, m, d) {
    const p = (w, g, I = 0) => [x[0] + w * (m[0] - x[0]) + I * 0.52, g, x[1] + w * (m[1] - x[1]) + I * 0.86],
      u = (w) => 1.26 - w * (0.18 + 0.13 * d);
    (b(p(-0.06, 0.48), p(1.05, 0.52), 0.092, 9201485),
      b(p(-0.07, u(0)), p(1.08, u(1)), 0.126, 11436638),
      b(p(0.05, 0.48, 0.1), p(0.89, u(0.89), 0.1), 0.069, 11964520, !0));
    for (const w of [0.03, 0.74])
      for (let g = 0; g < 3; g++) {
        const I = w + g * 0.029;
        b(
          p(I, u(I) - 0.16, 0.077),
          p(I + 0.055, u(I) + 0.124, 0.088),
          0.036,
          g === 1 ? 11369287 : 15189900,
          g === 2,
        );
      }
    const i = Math.atan2(x[1] - m[1], m[0] - x[0]);
    for (let w = 0; w < 7; w++) {
      const g = w / 6;
      r(null, p(g, u(g) + 0.122), [0.33, 0.06 + e() * 0.082, 0.17], [0, i, 0.064]);
    }
  }
  function a(x, m, d) {
    const p = (u, i) => [x + Math.cos(d) * u, i + 0.02 * u, m + Math.sin(d) * u];
    b(p(0, 0.16), p(2, 0.16), 0.196, 9660485);
    for (const u of [0, 2])
      h(new O0(0.169, 0.19, 0.09, 7), { pos: p(u, 0.16), rot: [0, -d, Math.PI / 2, 'YXZ'], color: 12816996 });
    for (let u = 0; u < 6; u++) {
      const i = 0.07 + u * 0.364;
      (r(null, p(i, 0.341), [0.34, 0.07 + 0.08 * e(), 0.17], [0, -d, 0]),
        u % 2 && r(null, p(i, 0.085), [0.57, 0.15, 0.34], [0, -d, 0], !0));
    }
  }
  return { stake: M, brace: y, fallen: a };
}
const Xt = 2 * Math.PI;
function $t(t, n, c, e) {
  ((t.lineWidth = e), (t.strokeStyle = c), t.stroke(n));
}
function Go(t, n, c, e, o, s, l) {
  ((t.fillStyle = l), t.beginPath(), t.ellipse(n, c, e, o, s, 0, Xt), t.fill());
}
function ce(t, n, c, e, o) {
  const s = t.createRadialGradient(n, c, 0, n, c, e);
  (s.addColorStop(0, o),
    s.addColorStop(1, 'rgba(84,122,157,0)'),
    (t.fillStyle = s),
    t.fillRect(n - e, c - e, 2 * e, 2 * e));
}
function Is(t) {
  if (!t) return null;
  const n = document.createElement('canvas');
  n.width = n.height = 128;
  const c = n.getContext('2d'),
    e = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  return (
    c.drawImage(t.snow, 160, 264, 163, 150, 0, 0, 128, 128),
    e.addColorStop(0, '#fff'),
    e.addColorStop(0.54, 'rgba(255,255,255,.83)'),
    e.addColorStop(1, 'rgba(255,255,255,0)'),
    (c.globalCompositeOperation = 'destination-in'),
    (c.fillStyle = e),
    c.fillRect(0, 0, 128, 128),
    n
  );
}
function ln(t, n) {
  ((t.lineJoin = t.lineCap = 'round'),
    $t(t, n, 'rgba(110,115,136,.23)', 2.38),
    $t(t, n, 'rgba(140,152,170,.46)', 1.56),
    $t(t, n, 'rgba(187,198,214,.73)', 1.11),
    $t(t, n, '#cfd8e7', 0.47),
    (t.fillStyle = '#7498a6'),
    t.fill(n));
}
function fn(t, n, c, e, o) {
  ce(t, n, c, e, o() < 0.72 ? 'rgba(31,71,91,.85)' : 'rgba(171,203,211,.66)');
  for (let s = 0; s < 5; s++) {
    const l = o() * Xt,
      h = o() * e;
    ce(
      t,
      n + h * Math.cos(l),
      c + h * Math.sin(l),
      (0.08 + o() * 0.65) * e,
      s % 2 ? 'rgba(30,68,88,.48)' : 'rgba(187,212,218,.44)',
    );
  }
}
function dn(t, n, c, e, o, s) {
  ($t(t, n, 'rgba(21,40,58,.18)', 2.06),
    $t(t, n, 'rgba(32,61,67,.33)', 1.15),
    $t(t, n, 'rgba(23,46,68,.58)', 0.57),
    $t(t, n, 'rgba(186,217,229,.75)', 0.16),
    t.save(),
    t.translate(0.04, -0.17),
    $t(t, c, 'rgba(32,71,89,.38)', 0.11),
    $t(t, c, 'rgba(161,197,208,.44)', 0.048),
    t.restore());
  const l = new Path2D(),
    h = new Path2D(),
    r = Is(s);
  for (const [b, M] of e) {
    const y = 2 + Math.floor(6 * o());
    for (let a = 0; a < y; a++) {
      const x = 0.018 + 0.077 * o() ** 2,
        m = b + o() * 0.36,
        d = M + o() * 0.33;
      (h.moveTo(m + x, d), h.arc(m, d, x, 0, Xt));
    }
    for (let a = 0; a < 6; a++) {
      const x = b + (o() - 0.5) * 3,
        m = M + (o() - 0.5) * 3,
        d = 0.04 + o() ** 3;
      (l.moveTo(x, m), l.lineTo(x + d, m - d * (0.82 + o() * 0.35)));
    }
    r &&
      o() < 0.38 &&
      ((t.globalAlpha = 0.13), t.drawImage(r, b - 1.42, M - 1.45, 2.84, 2.9), (t.globalAlpha = 1));
  }
  (t.save(),
    t.translate(0.019, -0.049),
    (t.fillStyle = 'rgba(15,60,85,.56)'),
    t.fill(h),
    t.restore(),
    (t.fillStyle = 'rgba(209,238,248,.54)'),
    t.fill(h),
    $t(t, l, 'rgba(198,218,238,.38)', 0.03),
    $t(t, c, 'rgba(233,246,250,.21)', 0.125),
    $t(t, c, 'rgba(222,243,252,.79)', 0.038));
}
function De(t, n, c, e, o, s) {
  const l = Math.cos(e),
    h = Math.sin(e),
    r = o * (0.53 + s() * 0.55),
    b = o * (0.19 + s() * 0.38),
    M = new Path2D(),
    y = s() < 0.87;
  for (let a = 0; a < 13; a++) {
    const x = (Xt * a) / 13,
      m = 0.61 + 0.57 * s(),
      d = r * m * Math.cos(x),
      p = b * m * Math.sin(x),
      u = n + d * l - p * h,
      i = c + d * h + p * l;
    a ? M.lineTo(u, i) : M.moveTo(u, i);
  }
  (M.closePath(),
    (t.fillStyle = 'rgba(83,106,131,.72)'),
    t.fill(M),
    t.save(),
    t.translate(-0.047, 0.062),
    (t.fillStyle = 'rgba(153,171,194,.93)'),
    t.fill(M),
    y && (t.translate(-0.035, 0.063), (t.fillStyle = 'rgba(222,229,242,.82)'), t.fill(M)),
    t.restore());
  for (let a = 0; a < 7; a++) {
    const x = s() * 1.3 - 0.65,
      m = s() * 1.4 - 0.7,
      d = 0.024 + s() ** 2 * 0.112,
      p = n + x * l - m * h,
      u = c + x * h + m * l;
    (Go(t, p + 0.035, u - 0.046, d * 1.38, d, e, 'rgba(39,53,68,.57)'),
      Go(t, p, u, d * 1.28, d * 0.87, e, a % 4 ? 'rgba(229,235,244,.87)' : 'rgba(140,131,123,.9)'));
  }
}
function o1({ g: t, X: n, Y: c, k: e, R: o, Q: s, art: l, pts: h, half: r, bridges: b, streamDist: M }) {
  const y = st(5721),
    a = [s(), s(), s(), s()].map((u) => u * Xt),
    x = new Path2D(),
    m = new Path2D(),
    d = [],
    p = [];
  for (const u of [-1, 1])
    for (let i = 0; i < h.length; i++) {
      const w = h[u < 0 ? i : h.length - i - 1],
        g = w.s,
        I = a[u < 0 ? 0 : 1],
        S = a[u < 0 ? 2 : 3],
        D = r + 0.32 * Math.sin(g * 0.68 + I) + 0.19 * Math.sin(g * 1.3 + S) + 0.24 * (y() - 0.5),
        A = w.x - w.dz * D * u,
        L = w.z + w.dx * D * u;
      (d.length ? x.lineTo(A, L) : x.moveTo(A, L), d.push({ x: A, z: L, nx: -w.dz * u, nz: w.dx * u }));
    }
  x.closePath();
  for (let u = 0; u < h.length; u += 3) {
    if (o() < 0.35) continue;
    const i = h[u];
    let w = i.x + (o() - 0.5) * r * 1.4,
      g = i.z + (o() - 0.5) * r * 0.9,
      I = o() * Xt;
    m.moveTo(w, g);
    for (let S = 0; S < 4; S++)
      ((I += (o() - 0.5) * 1.3), (w += Math.cos(I) * 0.5), (g += Math.sin(I) * 0.5), m.lineTo(w, g));
  }
  for (let u = 0; u < h.length; u += 7) {
    const i = h[u],
      w = s() < 0.55,
      g = s() < 0.5 ? -1 : 1;
    let I = i.x - i.dz * g * (r - 0.3),
      S = i.z + i.dx * g * (r - 0.3),
      D = Math.atan2(-i.dx * g, i.dz * g) + (s() - 0.5) * 0.8;
    const A = 3 + Math.floor(s() * 4);
    m.moveTo(I, S);
    for (let L = 0; L < A; L++) {
      ((D += s() - 0.5), (I += Math.cos(D) * (0.35 + s() * 0.4)), (S += Math.sin(D) * (0.35 + s() * 0.4)));
      const B = s();
      if (!(!w || M(I, S) > r) && (m.lineTo(I, S), B < 0.28)) {
        const G = D + (B < 0.14 ? 0.78 : -0.78);
        (m.lineTo(I + Math.cos(G) * 0.56, S + Math.sin(G) * 0.56), m.moveTo(I, S));
      }
    }
  }
  (t.save(), t.translate(n(0), c(0)), t.scale(e, e), ln(t, x), t.save(), t.clip(x));
  for (const { x: u, z: i, dx: w, dz: g } of h) {
    const I = (y() - 0.5) * r * 1.75,
      S = u - g * I,
      D = i + w * I;
    (y() < 0.44 && fn(t, S, D, 1.5 + y() * 1.8, y), p.push([S, D]));
  }
  (dn(t, x, m, p, y, l), t.restore());
  for (const u of d) {
    const i = y() * 0.63 - 0.09;
    y() < 0.74 && De(t, u.x + i * u.nx, u.z + i * u.nz, Math.atan2(-u.nx, u.nz), 0.63 + y() * 0.47, y);
  }
  for (let u = 0; u < h.length; u += 2) {
    const i = h[u],
      w = o() < 0.5 ? -1 : 1,
      g = r + 0.6 + o() * 0.8,
      I = i.x - i.dz * w * g,
      S = i.z + i.dx * w * g,
      D = 0.32 + o() * 0.52,
      A = 0.17 + o() * 0.3,
      L = o() * 3;
    ce(t, I, S, D + A + 0.27, 'rgba(221,226,237,.73)');
    for (let B = 0; B < 3; B++) {
      const G = L + 2 * B,
        T = y() * 0.17;
      Go(t, I + Math.cos(G) * D, S + Math.sin(G) * A, 0.05 + T, T, G, 'rgba(226,232,242,.62)');
    }
  }
  for (const u of b) {
    (t.save(), t.translate(u.x, u.z), t.rotate(Math.atan2(u.dz, u.dx)));
    for (let i = 0; i < 7; i++)
      ((t.fillStyle = 'rgba(25,23,40,.14)'), t.fillRect(-4.4, -3.32 - 0.105 * i, 8.8, 6.64 + 0.21 * i));
    t.restore();
  }
  t.restore();
}
function un(t, n, c) {
  const o = new Path2D(),
    s = [];
  for (let l = 0; l < 100; l++) {
    const h = (Xt * l) / 100,
      r = n * (1 + 0.071 * Math.sin(4 * h) + 0.047 * Math.sin(7 * h + 0.6)) + 0.26 * (c() - 0.5),
      b = r * Math.cos(h),
      M = r * Math.sin(h);
    (s.push([b, M, h]), l ? o.lineTo(b, M) : o.moveTo(b, M));
  }
  return (o.closePath(), ln(t, o), { edge: o, points: s });
}
function hn(t, n, c, e, o, s) {
  (t.save(), t.clip(e));
  const l = [];
  for (let h = 0; h < n * 19; h++) {
    const r = Xt * c(),
      b = n * Math.sqrt(c()),
      M = b * Math.cos(r),
      y = b * Math.sin(r);
    (c() < 0.42 && fn(t, M, y, 0.7 + c() * 2.2, c), l.push([M, y]));
  }
  (dn(t, e, o, l, c, s), t.restore());
}
function e1(t, n, c, e, o, s, l, h) {
  const r = st(1851),
    b = new Path2D();
  (t.save(), t.translate(n(o), c(s)), t.scale(e, e));
  const { edge: M, points: y } = un(t, 3.25, r),
    a = [];
  for (let m = 0; m < 6; m++) {
    const d = l() * Xt,
      p = 0.4 + l() * 0.91;
    a.push([Math.cos(d) * p, Math.sin(d) * p * 0.71, 0.17 + l() * 0.4, 0.12 + l() * 0.21, l() * 3]);
  }
  for (let m = 0; m < 10; m++) {
    let d = l() * Xt;
    const p = 1.9 + l() * 1.1;
    let u = Math.cos(d) * p,
      i = Math.sin(d) * p * 0.83;
    b.moveTo(u, i);
    for (let w = 0; w < 4; w++)
      ((d += (l() - 0.5) * 1.1), (u += Math.cos(d) * 0.38), (i += Math.sin(d) * 0.38), b.lineTo(u, i));
  }
  hn(t, 3.3, r, M, b, h);
  const x = new Path2D();
  for (let m = 0; m < 36; m++) {
    const d = (Xt * m) / 36,
      p = 1.18 + 0.18 * Math.sin(4 * d) + 0.19 * r(),
      u = p * Math.cos(d) * 1.26 + 0.4,
      i = p * Math.sin(d) * 0.87;
    m ? x.lineTo(u, i) : x.moveTo(u, i);
  }
  (x.closePath(),
    $t(t, x, '#bad1db', 0.29),
    (t.fillStyle = '#274a5c'),
    t.fill(x),
    t.save(),
    t.clip(x),
    ce(t, 0.49, 0.34, 1.43, '#719d9e'));
  for (const [m, d, p, u, i] of a)
    (Go(t, m, d, p, u, i, '#779fae'), Go(t, m - 0.035, d - 0.06, 0.85 * p, 0.94 * u, i, '#accbd9'));
  t.restore();
  for (const [m, d, p] of y) r() < 0.34 && De(t, m, d, p + 1.57, 0.72, r);
  for (let m = 0; m < 40; m++) {
    const d = l() * Xt,
      p = 3.2 + l() * 1.6;
    Go(
      t,
      Math.cos(d) * p,
      Math.sin(d) * p,
      0.09 + l() * 0.21,
      0.05 + l() * 0.11,
      l() * 3,
      l() < 0.5 ? 'rgba(96,88,78,.57)' : 'rgba(154,149,143,.5)',
    );
  }
  t.restore();
}
function n1(t, n, c, e, o) {
  const s = t.r - 0.21,
    l = t.r + 2.5,
    h = 256 / l,
    r = document.createElement('canvas');
  r.width = r.height = 512;
  const b = r.getContext('2d'),
    M = st(4331);
  (b.translate(256, 256), b.scale(h, h));
  const { edge: y, points: a } = un(b, s, M),
    x = new Path2D();
  (b.save(), b.clip(y));
  for (let u = 0; u < 9; u++) {
    const i = 0.42 + n() * 0.68,
      w = n() * 10 - 5,
      g = n() * 7 - 4;
    Go(b, g, w, 2 + n() * 3, i, -1 + 0.26 * n(), 'rgba(205,222,233,.22)');
  }
  b.restore();
  for (let u = 0; u < 14; u++) {
    let i = (n() - 0.5) * 10,
      w = (n() - 0.5) * 10,
      g = n() * Xt;
    x.moveTo(i, w);
    for (let I = 0; I < 6; I++)
      if (
        ((g += (n() - 0.5) * 1.2),
        (i += Math.cos(g) * 0.83),
        (w += Math.sin(g) * 0.83),
        x.lineTo(i, w),
        M() < 0.54)
      ) {
        const S = g + (M() < 0.5 ? 1 : -1) * 0.64;
        (x.lineTo(i + Math.cos(S) * 0.5, w + Math.sin(S) * 0.5), x.moveTo(i, w));
      }
  }
  hn(b, s, M, y, x, c);
  const m = new H0(1, 7, 4);
  for (const [u, i, w] of a) {
    const g = 0.36 + 0.74 * M();
    (De(b, u * 1.028, i * 1.028, w + 1.57, g, M),
      M() < 0.14 &&
        e.add(m, o, {
          pos: [t.x + u * 1.04, 0.042, t.z + i * 1.04],
          scale: [0.8 * g, 0.07 + M() * 0.18, 0.21 + 0.21 * M()],
          rot: [0, 1.57 - w, 0],
          color: M() < 0.7 ? 13095138 : 15001842,
          outline: !1,
          cast: !1,
        }));
  }
  const d = new le(r);
  ((d.colorSpace = ze), (d.anisotropy = 4));
  const p = new Vt(
    new xo(2 * l, 2 * l),
    new An({ map: d, alphaTest: 0.25, shininess: 60, specular: 3820120 }),
  );
  return ((p.rotation.x = -Math.PI / 2), p.position.set(t.x, 0.036, t.z), (p.receiveShadow = !0), p);
}
function s1(t, n, c, e) {
  const o = st(81743);
  for (const s of t) {
    const l = (o() < 0.5 ? -1 : 1) * (2.34 + o() * 0.62),
      h = s.x - l * s.dz,
      r = s.z + l * s.dx;
    if (!(c(h, r) < 4.6 || e(h, r, 1.3) || o() < 0.31))
      for (let b = 0; b < 5; b++)
        n.push({
          p: [h + 0.8 * (o() - 0.5), 0.012, r + 0.8 * (o() - 0.5)],
          r: [o() * 0.42, o() * Xt, (o() - 0.5) * 0.32],
          s: 0.32 + 0.54 * o(),
          c: o() < 0.5 ? 13873016 : 10259047,
        });
  }
}
let ne;
function a1(t = !1) {
  if (ne) return ne;
  async function n(c) {
    const e = new Image(),
      o = 'lamdu/' + c + '.jpg';
    ((e.src = t ? Ln(o) : new URL(o, document.baseURI).href), await e.decode());
    const s = e.naturalWidth / 2,
      l = e.naturalHeight / 2;
    return Array.from({ length: 4 }, (h, r) => {
      const b = document.createElement('canvas');
      return (
        (b.width = b.height = 512),
        b.getContext('2d').drawImage(e, (r % 2) * s + 2, (r >> 1) * l + 2, s - 4, l - 4, 0, 0, 512, 512),
        b
      );
    });
  }
  return (
    (ne = Promise.all([n('pass'), n('camp')])
      .then(([[c, e, o, s], [l, h, r, b]]) => ({
        stone: c,
        snow: e,
        mud: o,
        roof: s,
        door: l,
        tent: h,
        stripe: r,
        paving: b,
      }))
      .catch(() => null)),
    ne
  );
}
function Ve(t, n, c, e, o = 0, s = !1) {
  let l = n;
  if (s) {
    ((l = document.createElement('canvas')), (l.width = l.height = 2 * n.width));
    const r = l.getContext('2d');
    r.translate(n.width, n.height);
    for (const b of [-1, 1])
      for (const M of [-1, 1]) (r.save(), r.scale(b, M), r.drawImage(n, 0, 0), r.restore());
  }
  const h = t.createPattern(l, 'repeat');
  return (h.setTransform(new DOMMatrix().rotate(o).scale((e * c) / n.width)), h);
}
function r1(t, n, c) {
  const e = c(18061),
    o = new Qt(1);
  function s(l, h, r, b, M = !1) {
    t.add(o, n, {
      parent: l,
      pos: h,
      scale: r,
      rot: b,
      color: e() > 0.55 ? 14542575 : 12766690,
      min: M ? 'mid' : void 0,
      cast: !1,
      outline: !1,
    });
  }
  return {
    wall(l, h, r, b) {
      for (let M = -b / 2 + 0.27; M < b / 2; M += 0.58)
        (e() > 0.06 && s(null, [l + M, h, r], [0.53 + e() * 0.18, 0.07 + e() * 0.13, 0.24 + 0.12 * e()]),
          e() < 0.4 && s(null, [l + M, h - 0.08, r + 0.19], [0.13, 0.11 + 0.22 * e(), 0.13], null, !0));
    },
    ridge(l) {
      for (let h = -2.3; h < 2.5; h += 0.42) s(l, [0, 2.69, h], [0.09 + 0.21 * e(), 0.103, 0.42]);
      for (const h of [-1, 1]) {
        for (let r = 0; r < 26; r++) {
          const b = 0.12 + e() * 1.7,
            M = r < 9 ? 2.16 : (e() - 0.5) * 4.22;
          s(
            l,
            [b * h, 2.63 - (b * 2.6) / 1.9, M],
            [0.07 + e() * 0.35, 0.055, 0.097],
            [0, 0, -h * 0.94],
            r > 8,
          );
        }
        for (let r = 0; r < 7; r++) s(l, [h * 1.89, 0.056, r * 0.69 - 2], [0.39, 0.2 * e() + 0.08, 0.64]);
      }
    },
    round(l, h) {
      const r = Math.atan2(1.9, h);
      for (let b = 0; b < 14; b++) {
        const M = (b * Math.PI) / 7;
        for (let y = 0; y < 6; y++) {
          const a = (0.08 + e() * 0.88) * h;
          if (
            (s(
              l,
              [a * Math.sin(M), 3.61 - (1.9 * a) / h, a * Math.cos(M)],
              [0.05 + e() * 0.06, 0.055, 0.12 + 0.29 * e()],
              [r, M, 0, 'YXZ'],
              y > 1,
            ),
            y < 3 && e() < 0.74)
          ) {
            const x = M + y * 0.143,
              m = h * 0.96;
            s(
              l,
              [m * Math.sin(x), 1.77, m * Math.cos(x)],
              [0.13 + e() * 0.28, 0.07, 0.12 + e() * 0.15],
              [r, x, 0, 'YXZ'],
              y === 2,
            );
          }
        }
      }
      s(l, [0, 3.6, 0], [0.29, 0.12, 0.29]);
    },
    awning(l) {
      for (let h = -6; h <= 6; h++)
        (s(l, [h * 0.38, 3.61, -2.35], [0.46, 0.07 + e() * 0.08, 0.25], [0.31, 0, 0]),
          e() < 0.63 && s(l, [h * 0.38, 2.94, -0.29], [0.21 + e() * 0.24, 0.08, 0.16], [0.31, 0, 0], !0));
    },
    roof(l, h) {
      for (const r of h)
        for (let b = 0; b < r.length - 1; b++) {
          const M = r[b],
            y = r[b + 1];
          for (let a = 0; a < 5; a++) {
            const x = M.map((m, d) => m + ((y[d] - m) * a) / 5);
            ((x[1] += 2.99), s(l, x, [0.16 + e() * 0.08, 0.085 + e() * 0.08, 0.18], null, a % 2 === 1));
          }
        }
    },
  };
}
function c1({ lines: t, resample: n, nearOther: c, ell: e, fillWith: o, rng: s, mountain: l = !1 }) {
  const h = s(50194),
    r = new Path2D(),
    b = new Path2D(),
    M = new Path2D(),
    y = new Path2D(),
    a = new Path2D(),
    x = new Path2D();
  t.forEach((m, d) => {
    for (const p of n(m, 0.26)) {
      const u = Math.atan2(p.dz, p.dx);
      for (let i = 0; i < 5; i++) {
        const w = h() * 4.9 - 2.45,
          g = p.x - p.dz * w,
          I = p.z + p.dx * w;
        (e(h() < 0.35 ? r : b, g, I, 0.12 + h() * 0.64, 0.018 + 0.061 * h(), u + 0.15 * (h() - 0.5)),
          h() < 0.36 && e(x, g, I, 0.06, 0.035, u));
      }
      for (const i of [-1, 1]) {
        const w = i * (2.63 + Math.sin(p.s * 1.4 + i) * 0.21 + h() * 0.86),
          g = p.x - p.dz * w,
          I = p.z + p.dx * w;
        if (c(g, I, d, 2.7)) continue;
        const S = 0.09 + h() * 0.32;
        (e(y, g + 0.11, I - 0.06, 0.44, S, u),
          e(a, g, I, 0.48, S, u),
          e(M, g - 0.08, I + 0.07, 0.29, S * 0.4, u));
        for (let D = 0; D < 4; D++) {
          const A = i * (h() * 1.9 - 0.85),
            L = 0.03 + h() ** 2 * 0.135,
            B = g + p.dz * A,
            G = I - p.dx * A;
          (e(x, B + 0.045, G - 0.03, L * 1.2, L, u), h() < 0.75 && e(M, B, G, L, L * 0.8, u));
        }
      }
    }
  });
  for (const m of l
    ? [
        [
          [-24.2, 14.3],
          [-21.9, 14.2],
          [-20.8, 15.2],
          [-17.4, 13.6],
          [-15.2, 12.2],
        ],
        [
          [-24, 15],
          [-25.7, 14],
          [-25.3, 12.4],
          [-24.9, 10.6],
        ],
        [
          [-17.3, 4.3],
          [-16.3, 5.6],
          [-15.9, 6.4],
        ],
      ]
    : [
        [
          [-2, -33],
          [-3.9, -30],
          [-5.8, -27],
          [-6.5, -25],
          [-8.6, -24],
        ],
        [
          [1.8, -23],
          [4, -22.5],
          [6, -21],
          [8.5, -20.1],
          [10, -19.5],
        ],
        [
          [-13.3, -10.2],
          [-12, -11.4],
          [-11, -13.5],
          [-9.7, -15.6],
        ],
        [
          [2.4, 29.9],
          [4.2, 32],
          [6.3, 33],
          [8, 35.8],
          [13.5, 38.2],
        ],
        [
          [38, 18.8],
          [38.7, 16.2],
          [40.5, 14.6],
          [42, 16.3],
        ],
        [
          [29, 20],
          [25, 19],
          [24, 17.5],
          [23.4, 15.8],
          [19.6, 14.7],
        ],
        [
          [-38, 33.5],
          [-37, 30.2],
          [-37, 27],
          [-40, 26.8],
          [-42.8, 28],
        ],
        [
          [-9, 44],
          [-7.7, 41.6],
          [-9.5, 39.5],
          [-9.3, 36.2],
        ],
        [
          [-21, 4.6],
          [-24, 4.1],
          [-26.8, 4.85],
          [-29.8, 7.4],
          [-32, 8],
        ],
      ]) {
    let d = 1;
    for (const p of n(m, 0.52)) {
      const u = d * (0.09 + h() * 0.06);
      d *= -1;
      const i = p.x - p.dz * u,
        w = p.z + p.dx * u,
        g = Math.atan2(p.dz, p.dx) + 0.26 * (h() - 0.5);
      (e(M, i + 0.04, w - 0.03, 0.16, 0.091, g),
        e(y, i, w, 0.17, 0.092, g),
        e(x, i + p.dx * 0.05, w + p.dz * 0.05, 0.095, 0.064, g));
    }
  }
  for (let m = 0; m < 2430; m++) {
    const d = (h() - 0.5) * (m < 620 ? 50 : 118),
      p = m < 620 ? -30 + h() * 23 : -32 + h() * 98;
    if (!c(d, p, -1, 3.3))
      for (let u = 0; u < 6; u++) {
        const i = d + 1.4 * (h() - 0.5),
          w = p + 1.1 * (h() - 0.5),
          g = 0.04 + h() ** 3 * 0.21;
        (e(u % 2 === 0 ? b : y, i, w, g * 1.6, g * 0.7, -0.43),
          e(u % 3 === 0 ? M : a, i - 0.055, w + 0.066, g * 1.56, g * 0.69, -0.45));
      }
  }
  (o(b, 'rgba(32,30,41,.34)'),
    o(r, 'rgba(182,180,204,.25)'),
    o(y, 'rgba(46,43,65,.56)'),
    o(a, 'rgba(185,192,217,.54)'),
    o(x, 'rgba(34,31,40,.62)'),
    o(M, 'rgba(233,238,252,.47)'));
}
function l1(t, n, c = 1) {
  const e = [],
    o = [],
    s = [],
    l = [];
  for (const { x: y, y: a, z: x, radius: m, power: d, gate: p } of n)
    for (const u of [1, 0]) {
      const i = e.length / 3;
      for (const [w, g] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        (e.push(y, a, x), o.push(w, g), s.push(m, d, p ? 1 : 0, u));
      l.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
  const h = new Kt();
  (h.setAttribute('position', new gt(e, 3)),
    h.setAttribute('uv', new gt(o, 2)),
    h.setAttribute('lamp', new gt(s, 4)),
    h.setIndex(l));
  const r = { uTime: { value: 0 }, uGate: { value: 1 }, uWind: { value: 0 }, uReflection: { value: c } },
    b = new Ze({
      transparent: !0,
      depthWrite: !1,
      side: Se,
      forceSinglePass: !0,
      premultipliedAlpha: !0,
      uniforms: r,
      vertexShader: `
      attribute vec4 lamp;
      uniform float uTime, uGate, uWind;
      varying vec2 vLocal, vStone;
      varying float vPower, vGround;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.);
        float radius = lamp.x;
        float phase = dot(position.xz, vec2(5.1, 7.7));
        float flicker = 1. + (.065 + .058*uWind) * sin(phase + uTime * 8.) + .04 * sin(phase - uTime * 13.);
        vPower = lamp.y * flicker * mix(1., uGate, lamp.z) * (1.-smoothstep(62., 99., -p.z));
        vGround = lamp.w;
        vLocal = uv;
        vStone = position.xz;
        if (vGround > .5) {
          vec3 toEye = -p.xyz * mat3(modelViewMatrix);
          vec2 f = normalize(toEye.xz + .0001);
          vLocal.y = 1.65 * uv.y + .65;
          vec2 offset = mat2(f.y, -f.x, f.x, f.y) * vLocal * radius;
          vStone += offset;
          p = modelViewMatrix * vec4(vStone.x, .016, vStone.y, 1.);
        } else {
          p.xy += uv * radius * .57;
          p.z += min(.48, radius * .084);
        }
        gl_Position = projectionMatrix * p;
      }`,
      fragmentShader: `
      uniform float uReflection;
      varying vec2 vLocal, vStone;
      varying float vPower, vGround;
      ${_n}
      void main() {
        vec2 p = vLocal;
        float d = length(p);
        float glow, glints = 0.;
        if (vGround > .5) {
          // Rough slush scatters warm light. Broken, narrow highlights
          // stretch across the wet stones on the near side of each lamp.
          vec2 q = vec2(vStone.x - vStone.y, vStone.x + vStone.y);
          float grain = vnoise(q * vec2(3.2, 11.));
          float wet = vnoise(vStone * 1.9);
          glow = pow(max(0., 1. - d), 2.4) * (.24 + .25 * wet + .16 * grain);
          float x = abs(p.x + .13 * (wet - .5));
          float band = (1. - smoothstep(.0, .22 + .14 * p.y, x)) *
            smoothstep(-.08, .35, p.y) * (1. - smoothstep(.23, 1.81, p.y));
          glints = uReflection * band * (.023 + .8 * smoothstep(.69, 1., grain * .82 + wet * .31));
        } else {
          glow = .165 * pow(max(0., 1. - d), 3.);
          glints = .068 * exp(-d * d * 26.);
        }
        vec3 c = vec3(1., .285, .042) * glow + vec3(1.27, .56, .13) * glints;
        gl_FragColor = vPower * vec4(c, min(.38, glow + glints * .45));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
    M = new Vt(h, b);
  return (
    (M.name = 'lamduLanternLight'),
    (M.frustumCulled = !1),
    (M.renderOrder = -1),
    t.add(M),
    (y, a, x) => {
      ((r.uWind.value = x), (r.uTime.value = y), (r.uGate.value = a ? 1 : 0));
    }
  );
}
const Jt = Math.PI * 2;
function Mo(t, n) {
  (t.beginPath(), t.arc(0, 0, n, 0, Jt));
}
function kt(t, n, c) {
  ((t.lineWidth = n), (t.strokeStyle = c), t.stroke());
}
function i1(t, n, c, e, o) {
  (t.save(), t.translate(n, c), t.rotate(o), t.scale(e, e), (t.lineJoin = 'bevel'), (t.lineCap = 'butt'));
  for (const s of [0, -0.73])
    (t.beginPath(),
      t.moveTo(s - 0.4, -0.68),
      t.lineTo(s + 0.28, 0),
      t.lineTo(s - 0.4, 0.68),
      kt(t, 0.35, 'rgba(40,31,33,.8)'),
      kt(t, 0.23, 'rgba(162,145,132,.73)'),
      t.save(),
      t.translate(-0.06, 0),
      t.beginPath(),
      t.moveTo(s - 0.39, -0.64),
      t.lineTo(s + 0.25, 0),
      t.lineTo(s - 0.39, 0.64),
      kt(t, 0.066, 'rgba(250,227,186,.75)'),
      t.restore());
  t.restore();
}
function pn(t, n, c, e, o) {
  const s = Jt / c,
    l = 0.37,
    h = (n * s - 0.08) * 0.5;
  for (let r = 0; r < c; r++) {
    (t.save(), t.rotate(r * s), t.translate(n + 0.08 * (e() - 0.5), 0), t.rotate(0.12 * (e() - 0.5)));
    const b = 0.025 + e() ** 3 * 0.18;
    (t.beginPath(),
      t.moveTo(-l, -h + 0.05),
      t.lineTo(l - 0.06, -h - 0.04),
      t.lineTo(l, -h + 0.05),
      t.lineTo(l, h - b),
      t.lineTo(l - b, h + 0.05),
      t.lineTo(-l, h - 0.05),
      t.closePath(),
      (t.fillStyle = o ? ['#867773', '#9c9187', '#8b7f7a'][r % 3] : ['#a69e9d', '#b1a9a2', '#948e90'][r % 3]),
      t.fill(),
      kt(t, 0.075, '#544f54'),
      t.beginPath(),
      t.moveTo(-l + 0.07, h - 0.12),
      t.lineTo(-l + 0.07, -h + 0.08),
      t.lineTo(l - 0.1, -h + 0.03),
      kt(t, 0.085, 'rgba(250,239,219,.59)'),
      e() < 0.43 &&
        (t.beginPath(),
        t.moveTo(l, 0.21),
        t.lineTo(0.09, 0.12),
        t.lineTo(0.04, 0.19),
        t.lineTo(-0.22, 0.06),
        kt(t, 0.048, 'rgba(54,42,43,.68)')),
      t.restore());
  }
}
function mn(t, n, c, e, o, s, l) {
  for (let h = 0; h < l; h++) {
    const r = c() * Jt,
      b = n * Math.cos(r),
      M = n * Math.sin(r),
      y = e(b + o, M + s);
    if (y < 2.5) continue;
    const a = Math.min(1, (y - 2.5) / 1.7);
    (t.save(), t.translate(b, M), t.rotate(r));
    for (let x = 0; x < 12; x++) {
      const m = 0.07 + (c() - 0.5) * 1.45,
        d = (c() - 0.5) * 2.5,
        p = (0.08 + 0.4 * c() ** 2) * a;
      for (const u of [0, 1])
        (t.beginPath(),
          t.ellipse(m - 0.045 * u, d + 0.055 * u, p, p * 1.65, 0.3, 0, Jt),
          (t.fillStyle = u ? 'rgba(224,230,239,.59)' : 'rgba(60,55,65,.48)'),
          t.fill());
    }
    t.restore();
  }
}
function xn(t, n, c, e, o, s, l) {
  (t.save(), t.rotate((o + s) * 0.5));
  const h = (s - o) * 0.5;
  (t.beginPath(), t.arc(0, 0, e + l, -h, h), t.arc(0, 0, e - l, h, -h, !0), t.closePath(), t.clip());
  const r = (e + l) * Math.sin(h),
    b = Math.floor(c() * 3) * 170 + 18,
    M = Math.floor(c() * 6) * 85 + 11;
  ((t.globalAlpha = 0.52),
    (t.globalCompositeOperation = 'soft-light'),
    t.drawImage(n, b, M, 122, 57, e - l - 0.72, -r, 2 * l + 0.74, 2 * r),
    t.restore());
}
function f1(t, n, c, e, o, s, l, h, r) {
  const b = st(1805);
  (t.save(),
    t.translate(c(o), e(s)),
    t.scale(n, n),
    Mo(t, 7.4),
    (t.fillStyle = 'rgba(221,201,186,.22)'),
    t.fill());
  for (const [y, a, x] of h)
    (l && xn(t, l.stone, b, y, a, x, 0.47),
      t.beginPath(),
      t.arc(0, 0, y - 0.44, a, x),
      kt(t, 0.064, 'rgba(254,238,210,.37)'),
      t.beginPath(),
      t.arc(0, 0, y + 0.42, a, x),
      kt(t, 0.067, 'rgba(55,53,61,.48)'));
  (pn(t, 7.07, 32, b, !1), mn(t, 7.48, b, r, o, s, 66));
  const M = t.createLinearGradient(-2.9, 2.9, 2.9, -2.9);
  for (const [y, a] of [
    [0, '#69514b'],
    [0.2, '#ebc48a'],
    [0.35, '#ae7951'],
    [0.6, '#897468'],
    [0.8, '#d6ad75'],
    [1, '#6f5a52'],
  ])
    M.addColorStop(y, a);
  for (const [y, a] of [
    [2.52, 0.114],
    [2.77, 0.048],
    [6.62, 0.067],
  ])
    (Mo(t, y), kt(t, a + 0.087, '#443943'), kt(t, a, M), Mo(t, y - 0.5 * a), kt(t, 0.016, '#e1c294'));
  t.save();
  for (let y = 0; y < 64; y++) {
    t.rotate(Jt / 64);
    const a = y % 4 ? 0.095 : 0.157;
    ((t.fillStyle = '#54474b'),
      t.fillRect(2.59, -0.042, a, 0.084),
      (t.fillStyle = y % 4 ? '#b3a088' : '#e1ba77'),
      t.fillRect(2.59, -0.023, a - 0.012, 0.042),
      y % 8 === 0 &&
        (t.save(),
        t.translate(6.12, 0),
        t.rotate(Math.PI / 4),
        (t.fillStyle = '#65534b'),
        t.fillRect(-0.208, -0.208, 0.416, 0.416),
        (t.fillStyle = '#bda789'),
        t.fillRect(-0.159, -0.159, 0.318, 0.318),
        (t.fillStyle = '#624342'),
        t.fillRect(-0.107, -0.107, 0.214, 0.214),
        t.restore()));
  }
  (t.restore(), (t.lineCap = 'round'));
  for (let y = 0; y < 1850; y++) {
    const a = b() * Jt,
      x = 1.5 + Math.sqrt(b()) * 5.18,
      m = x * Math.cos(a),
      d = x * Math.sin(a);
    (t.beginPath(),
      t.moveTo(m, d),
      t.lineTo(m + 0.018 + 0.118 * b() ** 4, d + 0.024 * b()),
      kt(t, 0.008 + 0.021 * b(), b() > 0.48 ? 'rgba(251,238,204,.26)' : 'rgba(44,34,39,.26)'));
  }
  (Mo(t, 1.55),
    (t.fillStyle = '#645e60'),
    t.fill(),
    kt(t, 0.125, '#493d3d'),
    Mo(t, 1.52),
    kt(t, 0.073, M),
    Mo(t, 1.42),
    kt(t, 0.067, '#dfba77'),
    t.rotate(Math.PI * 0.25));
  for (let y = 0; y < 8; y++) {
    const a = !(y % 2),
      x = a ? 2.41 : 1.4,
      m = a ? 0.39 : 0.21;
    (t.beginPath(),
      t.moveTo(0, 0),
      t.lineTo(0.51, -m),
      t.lineTo(x, 0),
      t.lineTo(0.51, m),
      t.closePath(),
      (t.fillStyle = a ? '#932f24' : '#555460'),
      t.fill(),
      kt(t, 0.069, '#583b35'),
      t.beginPath(),
      t.moveTo(0, 0),
      t.lineTo(0.51, -m),
      t.lineTo(x, 0),
      (t.fillStyle = a ? '#e25736' : '#b6a495'),
      t.fill(),
      kt(t, 0.04, '#edbc77'),
      t.rotate(Jt / 8));
  }
  (Mo(t, 0.24),
    (t.fillStyle = M),
    t.fill(),
    kt(t, 0.05, '#402a26'),
    Mo(t, 0.147),
    (t.fillStyle = '#544442'),
    t.fill(),
    kt(t, 0.026, '#ffce80'),
    (t.fillStyle = '#dfa856'),
    t.fillRect(-0.065, -0.065, 0.13, 0.13),
    t.restore());
}
const bn = {
  kingPipa: { stone: 4352341, trim: 13020265, post: 2441527, tile: 4351062, inlay: '#7aad8e' },
  kingSerpent: { stone: 8952988, trim: 14993029, post: 4018773, tile: 4215913, inlay: '#e2c693' },
  kingSword: { stone: 9787971, trim: 14001493, post: 7547675, tile: 5451825, inlay: '#c9643d' },
};
function d1(t, n, c, e, o, s, l) {
  const { x: h, z: r, r: b, type: M } = o,
    y = st(845 + o.lane);
  if ((t.save(), t.translate(c(h), e(r)), t.scale(n, n), s))
    for (let a = 0; a < 24; a++) xn(t, s.stone, y, 3.24, (a * Jt) / 24, ((a + 1) * Jt) / 24, 1.65);
  (pn(t, b, 24, y, !0), Mn(t, M, !1), mn(t, b + 0.14, y, l, h, r, 30), t.restore());
}
function Mn(t, n, c) {
  (t.save(), (t.globalAlpha = c ? 1 : 0.84), (t.lineCap = 'round'), (t.lineJoin = 'round'));
  for (let e = 0; e < 8; e++) {
    (t.rotate(Jt / 8),
      t.beginPath(),
      t.moveTo(1.99, 0),
      n === 'kingPipa'
        ? (t.bezierCurveTo(2.12, -0.54, 2.86, -0.48, 2.99, 0),
          t.bezierCurveTo(2.86, 0.48, 2.12, 0.54, 1.99, 0))
        : n === 'kingSerpent'
          ? (t.bezierCurveTo(2.54, -1.02, 3, 0.02, 2.44, 0.19),
            t.bezierCurveTo(2.11, 0.23, 2.29, -0.29, 2.46, -0.1))
          : (t.lineTo(2.34, -0.23), t.lineTo(2.98, 0), t.lineTo(2.34, 0.23), t.closePath()));
    for (const o of [-1, 1])
      (t.moveTo(3.12, 0),
        n === 'kingPipa'
          ? (t.quadraticCurveTo(3.32, 0.93 * o, 4.06, 1.26 * o),
            t.lineTo(3.89, 0.28 * o),
            t.lineTo(3.39, 0),
            t.moveTo(3.42, 0.22 * o),
            t.lineTo(3.92, 0.81 * o))
          : n === 'kingSerpent'
            ? (t.bezierCurveTo(3.4, 0.62 * o, 4.32, 0.31 * o, 3.9, 1.17 * o),
              t.bezierCurveTo(3.54, 1.54 * o, 3.33, 0.64 * o, 3.67, 0.91 * o),
              t.moveTo(3.52, 0),
              t.lineTo(4.26, 0.37 * o))
            : (t.lineTo(3.35, 0.98 * o),
              t.lineTo(3.84, 1.26 * o),
              t.lineTo(3.57, 0.5 * o),
              t.lineTo(4.34, 0)));
    c
      ? (kt(t, 0.26, 'rgba(255,255,255,.23)'), kt(t, 0.102, '#fff'))
      : (kt(t, 0.192, '#31282b'), kt(t, 0.088, bn[n].inlay));
  }
  t.restore();
}
function u1(t, n, c) {
  const e = new xo(10, 10),
    o = { kingPipa: 7597996, kingSerpent: 16771488, kingSword: 16741683 },
    s = n.map(({ type: l, x: h, z: r }) => {
      const b = document.createElement('canvas');
      b.width = b.height = 256;
      const M = b.getContext('2d');
      (M.translate(128, 128),
        M.scale(25.6, 25.6),
        Mn(M, l, !0),
        (M.globalCompositeOperation = 'destination-out'),
        (M.fillStyle = '#fff'));
      for (const [x, m] of c)
        Math.hypot(x - h, m - r) > 8 || (M.beginPath(), M.arc(x - h, m - r, 3.09, 0, Jt), M.fill());
      const y = new le(b),
        a = new Vt(
          e,
          new Oo({
            map: y,
            color: o[l],
            transparent: !0,
            opacity: 0,
            depthWrite: !1,
            blending: Xe,
            toneMapped: !1,
          }),
        );
      return (
        (a.name = 'king-seal-' + l),
        a.position.set(h, 0.018, r),
        (a.rotation.x = -Math.PI / 2),
        (a.visible = !1),
        t.add(a),
        { mesh: a, active: !1, amount: 0 }
      );
    });
  return {
    setActive(l, h) {
      s[l] && (s[l].active = !!h);
    },
    update(l, h) {
      for (let r = 0; r < s.length; ++r) {
        const b = s[r];
        (!b.active && !b.amount) ||
          ((b.amount = Rn.clamp(b.amount + l * (b.active ? 2.8 : -1.85), 0, 1)),
          (b.mesh.visible = b.amount > 0),
          (b.mesh.material.opacity = b.amount * (0.43 + 0.095 * Math.sin(h * 2.73 + r))));
      }
    },
  };
}
function h1(t, n, c, e, o = !1) {
  (t.save(), t.translate(n, c), t.scale(e, e), (t.lineCap = 'round'), (t.lineJoin = 'round'));
  const s = new Path2D();
  for (const h of [2.87, 2.49, 0.63, 0.4]) (s.moveTo(h, 0), s.arc(0, 0, h, 0, Jt));
  const l = (h, r) => [Math.cos(h) * r, Math.sin(h) * r];
  for (let h = 0; h < 8; h++) {
    const r = (h * Jt) / 8;
    (s.moveTo(...l(r, 0.61)),
      s.bezierCurveTo(...l(r - 0.64, 1.09), ...l(r - 0.19, 1.69), ...l(r, 2.36)),
      s.bezierCurveTo(...l(r + 0.19, 1.69), ...l(r + 0.64, 1.09), ...l(r, 0.61)),
      s.moveTo(...l(r, 1.2)),
      s.lineTo(...l(r, 1.78)));
    for (const b of [-0.15, 0, 0.15]) (s.moveTo(...l(r + b, 2.53)), s.lineTo(...l(r + b, 2.83)));
    (s.moveTo(...l(r + 0.32, 2.69)), s.lineTo(...l(r + 0.46, 2.69)));
  }
  (o ||
    (Mo(t, 2.96),
    (t.fillStyle = 'rgba(51,35,39,.51)'),
    t.fill(),
    (t.strokeStyle = 'rgba(34,21,24,.78)'),
    (t.lineWidth = 0.2),
    t.stroke(s)),
    (t.strokeStyle = o ? '#fff' : 'rgba(201,133,83,.66)'),
    (t.lineWidth = 0.085),
    t.stroke(s),
    t.restore());
}
function p1(t, n, c, e, o) {
  const { type: s } = c,
    l = bn[s],
    h = s === 'kingPipa',
    r = s === 'kingSerpent',
    b = new Ct(),
    M = new O0(0.23, 0.28, 1, 8),
    y = new O0(0.305, 0.305, 0.085, 8),
    a = new Qt(1, 0),
    x = new O0(0.32, 1.04, 0.46, 4),
    m = new ot(0.145, 0.56, 6),
    d = new H0(0.17, 6, 4),
    p = r ? new wt(0.34, 0.089, 5, 14) : null;
  for (const [u, i, w] of e) {
    const g = o([u, 0, i], [0, -w - Math.PI / 2, 0]),
      I = (S, D, A, L, B, G = !1) =>
        t.add(S, n, {
          parent: g,
          pos: D,
          color: A,
          scale: L,
          rot: B,
          outline: !1,
          cast: !G,
          min: G ? 'mid' : void 0,
        });
    I(M, [0, 3.16, 0], l.post, [1, 6.28, 1]);
    for (const [S, D, A, L] of [
      [0.21, 1.34, 0.42, 6840425],
      [0.51, 1.18, 0.2, l.stone],
      [0.69, 0.86, 0.15, l.trim],
      [1.05, 0.79, 0.64, l.stone],
      [1.41, 0.94, 0.14, l.trim],
    ])
      I(b, [0, S, 0], L, [D, A, D]);
    for (const S of [1.66, 2.31, 4.8, 6.25, 6.5, 6.68]) I(y, [0, S, 0], l.trim);
    for (let S = 0; S < (h ? 2 : 1); S++) {
      const D = 6.34 + 0.63 * S,
        A = 1 - S * 0.18;
      (I(b, [0, D, 0], l.trim, [1.31 * A, 0.11, 1.31 * A]),
        I(x, [0, D + 0.27, 0], l.tile, [A, 1, A], [0, Math.PI / 4, 0]),
        I(a, [0, D + 0.49, 0], 15132390, [0.59 * A, 0.17, 0.63 * A]));
      for (const L of [-1, 1])
        (I(b, [L * 0.71 * A, D + 0.1, 0], l.tile, [0.55 * A, 0.14, 1.47 * A], [0, 0, 0.29 * L], !0),
          I(a, [L * 0.74 * A, D + 0.2, 0], 13359077, [0.36 * A, 0.106, 0.93 * A], [0, 0, L * 0.23], !0));
    }
    if (r) {
      for (let S = 0; S < 5; S++)
        I(p, [0, 1.69 + S * 0.33, 0], S === 4 ? l.trim : 5413267, 1, [1.18, 0.3 * S, 0]);
      I(d, [0.14, 3.18, 0.36], 10409157, [1, 1.4, 1.35]);
    } else if (h)
      for (const S of [-1, 1])
        (I(b, [S * 0.78, 5.9, 0.58], l.trim, [0.05, 0.99, 0.05]),
          I(m, [S * 0.78, 5.36, 0.58], l.trim, [1.4, 0.74, 1.4]),
          I(d, [S * 0.78, 5.1, 0.58], l.stone, [0.48, 0.62, 0.48]));
    else
      for (const S of [-1, 1])
        (I(b, [0.41 * S, 2.19, 0.35], l.post, [0.13, 2.6, 0.18], [0, 0, -0.35 * S]),
          I(m, [0.87 * S, 3.59, 0.35], l.trim, 1, [0, 0, -0.35 * S]));
    I(a, [0.21, 0.19, 0.44], 13489116, [1.03, 0.31, 0.98]);
  }
}
const wn = [
    [
      [-30, 1],
      [-37, -4],
      [-44, -6],
      [-51, -12],
      [-60, -9],
      [-66, 4],
      [-64, 16],
      [-57, 24],
      [-54, 37],
      [-63.5, 48.5],
    ],
    [
      [35, 3],
      [43, 0],
      [50, 5],
      [60, 8],
      [64, 17],
      [65, 27],
      [57, 36],
      [48, 39],
      [42, 49],
    ],
    [
      [-35, 39],
      [-28, 45],
      [-26, 55],
      [-35, 63],
      [-39, 74],
      [-28, 79],
      [-18, 75],
      [-10, 70],
      [3, 64],
    ],
    [
      [3, 64],
      [16, 58],
      [21, 58],
      [26, 63],
      [36, 76],
      [46, 78],
      [50, 68],
      [49, 60],
    ],
    [
      [-45, 54],
      [-54, 66],
      [-50, 74],
      [-39, 74],
    ],
    [
      [27, 27],
      [20, 31],
      [16, 39],
      [9, 45],
    ],
    [
      [-27, 29],
      [-20, 32],
      [-15.5, 27],
      [-11, 26],
      [-7, 26],
    ],
    [
      [-8, -2],
      [-10, 7],
      [-4, 13],
    ],
    [
      [10, -2],
      [15, -4],
      [22, -3],
      [26, 1],
      [26, 4.7],
    ],
  ],
  gn = [
    [-13, -6, 7, 3, 0.31, 19, 0.79, 0.13],
    [14, -8, 6, 3, -0.45, 16, 0.78, 0.24],
    [-4, 5, 4, 3, 0, 9, 0.67, 0.22],
    [7, 15, 5, 3, 0.18, 11, 0.7, 0.05],
    [-22, -7, 8, 5, -0.5, 19, 1, 0.11],
    [27, -10, 8, 5, 0.54, 19, 0.95, 0.29],
    [-36, -19, 12, 6, 0.53, 31, 1.17, 0.04],
    [42, -17, 13, 7, -0.4, 33, 1.1, 0.12],
    [-58, -24, 13, 7, 0.38, 34, 1.1, 0.13],
    [62, -17, 14, 10, 0.67, 34, 1.08, 0.05],
    [-53, 14, 7, 5, -0.3, 14, 1, 0.04],
    [48, 21, 10, 6, -0.9, 26, 1.06, 0.16],
    [15, 25, 10, 4, 0.27, 18, 0.83, 0.36],
    [-13, 36, 7, 4, -0.6, 17, 0.95, 0.07],
    [32, 40, 8, 5, -0.58, 22, 1.14, 0.12],
    [18, 48, 10, 4, 0.23, 21, 1.21, 0.02],
    [-21, 59, 11, 6, 0.46, 19, 1.12, 0.02],
    [-39, 47, 7, 4, 0.31, 14, 0.91, 0.05],
    [34, 59, 11, 6, 0.12, 21, 1.2, 0.14],
    [9, 55, 5, 5, 0.23, 11, 0.88, 0.15],
    [-59, 32, 9, 4, -0.28, 21, 1.2, 0.03],
    [-65, 75, 11, 7, 0.4, 32, 1.19, 0.08],
    [-30, 86, 16, 6, -0.28, 31, 0.96, 0.24],
    [22, 85, 9, 6, 0.18, 18, 1.16, 0.04],
    [59, 83, 12, 6, -0.21, 34, 1.13, 0.17],
    [67, 42, 8, 8, 0.32, 18, 1.04, 0.24],
  ],
  m1 = {
    trails: [
      [
        [66, -15],
        [63, -6],
        [66, 3],
        [61, 13],
        [67, 24],
        [65, 35],
        [56, 40],
        [52, 50],
      ],
      [
        [44, -16],
        [46, -3],
        [51, 5],
        [47, 15],
        [56, 20],
        [67, 24],
      ],
      [
        [28, 33],
        [31, 43],
        [27, 51],
        [31, 60],
        [24, 71],
        [14, 75],
        [4, 70],
        [-5, 71],
        [-17, 74],
        [-28, 70],
        [-38, 63],
      ],
      [
        [24, 71],
        [31, 81],
        [41, 82],
        [50, 79],
      ],
      [
        [4, 70],
        [8, 61],
        [4, 49],
        [0, 42],
        [-12, 40],
        [-16, 36],
      ],
      [
        [-30, 53],
        [-39, 52],
        [-42, 48],
        [-47, 38],
        [-47, 30],
        [-57, 25],
        [-65, 37],
        [-61, 47],
        [-52, 54],
        [-49, 64],
        [-45, 76],
      ],
      [
        [-65, 37],
        [-71, 23],
        [-65, 15],
        [-54, 12],
        [-47, 30],
      ],
    ],
    groves: [
      [-69, 8, 12, 4, -0.3, 24, 1.12, 0.02],
      [-57, 17, 6, 4, 0.7, 12, 0.92, 0.26],
      [-75, 42, 16, 4, 1.43, 28, 1.12, 0.09],
      [-54, 39, 7, 4, 0.89, 16, 1.05, 0.02],
      [-62, 57, 12, 5, -0.16, 25, 1.12, 0.05],
      [-35, 83, 14, 6, -0.28, 26, 1.13, 0.11],
      [-27, 58, 9, 5, 0.19, 16, 0.93, 0.24],
      [-11, 59, 14, 6, 0.52, 26, 1.08, 0.06],
      [-4, 85, 16, 6, 0.05, 31, 1.13, 0.04],
      [21, 84, 10, 4, -0.26, 18, 0.95, 0.22],
      [18, 55, 13, 5, 0.98, 24, 1.02, 0.12],
      [41, 61, 12, 7, 0.48, 32, 1.16, 0.05],
      [68, 82, 12, 6, -0.64, 25, 1.1, 0.15],
      [71, 55, 16, 7, -1.49, 38, 1.07, 0.04],
      [43, 34, 9, 4, 0.15, 15, 0.88, 0.18],
      [58, 29, 7, 4, 0.3, 12, 0.96, 0.09],
      [74, 4, 11, 5, -1.4, 21, 1.12, 0.02],
      [55, -5, 7, 4, -0.17, 14, 1.05, 0.23],
    ],
  };
function x1(t, n, c = wn) {
  let e = 1 / 0;
  for (const o of c)
    for (let s = 1; s < o.length; s++) {
      const [l, h] = o[s - 1],
        r = o[s][0] - l,
        b = o[s][1] - h,
        M = Math.max(0, Math.min(1, ((t - l) * r + (n - h) * b) / (r * r + b * b)));
      e = Math.min(e, (t - l - M * r) ** 2 + (n - h - M * b) ** 2);
    }
  return Math.sqrt(e);
}
function b1(t, n = gn) {
  const c = st(221905);
  for (const [e, o, s, l, h, r, b, M] of n)
    for (let y = 0; y < r * 2; y++) {
      const a = c() * Math.PI * 2,
        x = Math.sqrt(c()),
        m = e + x * (s * Math.cos(a) * Math.cos(h) - l * Math.sin(a) * Math.sin(h)),
        d = o + x * (s * Math.cos(a) * Math.sin(h) + l * Math.sin(a) * Math.cos(h)),
        p = c(),
        u = p < M ? 1 : p < M + 0.14 ? 2 : 0;
      t(m, d, u, b * (0.73 + 0.56 * c()) * (1.18 - 0.26 * x));
    }
  for (let e = 0; e < 300; e++) {
    const o = c() * 156 - 78,
      s = c() * 120 - 30;
    (Math.abs(o) < 50 && s < 53) || t(o, s, c() > 0.85 ? 2 : 0, 0.76 + 0.5 * c());
  }
}
function M1(t, n, c, e, o, s = wn, l = gn) {
  const h = st(1096152);
  (t.save(), t.translate(n(0), c(0)), t.scale(e, e));
  const r = o && Ve(t, o.mud, 1, 5.7, 24, !0),
    b = o && Ve(t, o.snow, 1, 5.1, 39, !0);
  t.lineCap = t.lineJoin = 'round';
  for (const [M, y, a, x, m] of l) {
    (t.save(), t.translate(M, y), t.rotate(m), t.scale(a + 1, x + 1));
    const d = t.createRadialGradient(0, 0, 0, 0, 0, 1.24);
    (d.addColorStop(0, 'rgba(79,94,119,.44)'),
      d.addColorStop(0.7, 'rgba(155,173,193,.26)'),
      d.addColorStop(1, 'rgba(189,204,226,0)'),
      (t.fillStyle = d),
      t.fillRect(-1.3, -1.3, 2.6, 2.6),
      t.restore());
  }
  for (const M of s) {
    (t.beginPath(), t.moveTo(...M[0]));
    for (let y = 1; y < M.length - 1; y++) {
      const [a, x] = M[y],
        m = ([d, p]) => [a + 0.16 * (d - a), x + 0.16 * (p - x)];
      (t.lineTo(...m(M[y - 1])), t.quadraticCurveTo(a, x, ...m(M[y + 1])));
    }
    t.lineTo(...M.at(-1));
    for (const [y, a] of [
      [3.8, 'rgba(237,239,245,.23)'],
      [2.94, 'rgba(94,103,120,.32)'],
      [2.4, 'rgba(135,125,121,.62)'],
      [1.95, 'rgba(204,199,192,.56)'],
      [1.06, 'rgba(161,143,129,.42)'],
    ])
      ((t.strokeStyle = a), (t.lineWidth = y), t.stroke());
    o &&
      (t.save(),
      (t.globalCompositeOperation = 'multiply'),
      (t.globalAlpha = 0.27),
      (t.lineWidth = 2.48),
      (t.strokeStyle = r),
      t.stroke(),
      (t.globalCompositeOperation = 'soft-light'),
      (t.globalAlpha = 0.67),
      (t.lineWidth = 3.7),
      (t.strokeStyle = b),
      t.stroke(),
      t.restore());
    for (let y = 1; y < M.length; y++) {
      const [a, x] = M[y - 1],
        m = M[y][0] - a,
        d = M[y][1] - x;
      (t.save(), t.translate(a, x), t.rotate(Math.atan2(d, m)));
      const p = Math.hypot(m, d);
      let u = 1;
      for (let i = 0; i < p; i += 0.29) {
        const w = h() > 0.5 ? 1 : -1;
        for (let g = 0; g < 4; g++) {
          const I = i + 0.42 * h(),
            S = w * (0.86 + 0.98 * h()),
            D = 0.09 + 0.37 * h(),
            A = 0.035 + 0.19 * h(),
            L = h() - 0.5;
          ((t.fillStyle = 'rgba(77,80,93,.32)'),
            t.beginPath(),
            t.ellipse(I + 0.05, S + 0.06, D, A, L, 0, 6.283),
            t.fill(),
            (t.fillStyle = 'rgba(226,233,244,.61)'),
            t.beginPath(),
            t.ellipse(I, S, D, A, L, 0, 6.283),
            t.fill());
        }
        h() < 0.76 &&
          ((t.fillStyle = 'rgba(84,74,76,.39)'),
          t.beginPath(),
          t.ellipse(i, 0.24 * Math.sin(i * 0.64) + u * 0.15, 0.163, 0.074, u * 0.14, 0, 6.283),
          t.fill(),
          (u = -u));
      }
      t.restore();
    }
  }
  t.restore();
}
export {
  b1 as A,
  p1 as B,
  Qs as C,
  Ls as D,
  M1 as E,
  c1 as F,
  i1 as G,
  o1 as H,
  Ho as I,
  Qo as J,
  _s as K,
  Vs as L,
  Nn as M,
  x1 as N,
  Hn as O,
  On as P,
  f1 as Q,
  d1 as R,
  e1 as S,
  Es as a,
  l1 as b,
  Hs as c,
  Zs as d,
  Xs as e,
  Ys as f,
  qs as g,
  te as h,
  Us as i,
  wn as j,
  u1 as k,
  a1 as l,
  m1 as m,
  Ut as n,
  n1 as o,
  Ve as p,
  s1 as q,
  Js as r,
  r1 as s,
  js as t,
  Ks as u,
  t1 as v,
  $s as w,
  h1 as x,
  Os as y,
  Ns as z,
};
