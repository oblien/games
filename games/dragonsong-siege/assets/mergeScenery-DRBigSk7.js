import {
  F as Y,
  aa as ct,
  V as T,
  u as st,
  b as ft,
  k as lt,
  b7 as ut,
  h as yt,
  j as pt,
} from './three.module-DmVVhVvg.js';
const dt = 96;
function mt(s, x) {
  const n = s.planes;
  for (let i = 0; i < 4; i++) {
    const e = x[i].crossVectors(n[i & 1].normal, n[2 + (i >> 1)].normal).normalize();
    e.dot(n[5].normal) < 0 && e.negate();
  }
  return x;
}
const nt = new T(),
  et = new T(),
  at = new T(),
  Q = new T();
function xt(s, x, n) {
  const i = new s.constructor(s.length);
  let e = 0;
  for (let p = 0; p < s.length; p += 3) {
    (nt.fromBufferAttribute(x, s[p]),
      et.fromBufferAttribute(x, s[p + 1]).sub(nt),
      at.fromBufferAttribute(x, s[p + 2]).sub(nt),
      Q.crossVectors(et, at));
    const u = Q.length() * 0.06 + 1e-5;
    (Q.dot(n[0]) > u && Q.dot(n[1]) > u && Q.dot(n[2]) > u && Q.dot(n[3]) > u) ||
      ((i[e++] = s[p]), (i[e++] = s[p + 1]), (i[e++] = s[p + 2]));
  }
  return e === s.length ? s : i.subarray(0, e);
}
function gt(s) {
  const x = s.geometry,
    n = x.index,
    i = x.attributes.position,
    e = x.drawRange.start,
    p = x.drawRange.count,
    u = n.array.slice(e, e + p),
    M = [],
    h = new T(),
    t = s.userData.castCount ?? n.count;
  for (let b = 0; b < u.length;) {
    const z = Math.min(b + dt, u.length, e + b < t ? t - e : 1 / 0),
      y = new st();
    for (let o = b; o < z; o++) {
      const c = u[o];
      y.expandByPoint(h.fromBufferAttribute(i, c));
    }
    (M.push({ box: y, cast: e + b < t, indices: u.subarray(b, z), mask: -1 }), (b = z));
  }
  let g = e,
    C = p,
    d = t;
  if (s.castShadow) {
    const b = s.onBeforeShadow,
      z = s.onAfterShadow;
    ((s.onBeforeShadow = function (...y) {
      (b.apply(this, y), x.setDrawRange(0, d));
    }),
      (s.onAfterShadow = function (...y) {
        (z.apply(this, y), x.setDrawRange(g, C));
      }));
  }
  let B = null;
  return (b, z, y, o) => {
    let c = B !== o;
    B = o;
    for (const f of M) {
      const r = z && f.cast && (!y || y.intersectsBox(f.box)),
        v = (r && !y) || b.intersectsBox(f.box),
        F = (r ? 1 : 0) | (v ? 2 : 0);
      f.mask !== F && ((f.mask = F), (c = !0));
    }
    if (!c) return;
    let l = e;
    for (const f of [1, 3, 2]) {
      for (const r of M)
        if (r.mask === f) {
          o && r.rays !== o && ((r.front = xt(r.indices, i, o)), (r.rays = o));
          const v = o ? r.front : r.indices;
          (n.array.set(v, l), (l += v.length));
        }
      (f === 1 && (g = l), f === 3 && (d = l));
    }
    ((C = l - g === u.length ? p : l - g),
      x.setDrawRange(g, C),
      n.clearUpdateRanges(),
      l > e && n.addUpdateRange(e, l - e),
      (n.needsUpdate = !0));
  };
}
function At(s, x = !1, n = !1) {
  const i = [];
  let e = 0;
  for (const o of s.children) {
    const c = o.geometry;
    if (!c || (o.isInstancedMesh && (!x || o.count !== 1)) || o.material.transparent) continue;
    c.boundingBox || c.computeBoundingBox();
    const l = c.boundingBox;
    ((e = Math.max(e, Math.hypot(...['x', 'y', 'z'].map((f) => Math.max(-l.min[f], l.max[f]))))),
      i.push({ mesh: o, box: l, select: null }));
  }
  const p = new Y(),
    u = new Y(),
    M = 0.75,
    h = new Y(),
    t = new Y(),
    g = (o, c) =>
      o.planes.every((l, f) => {
        const r = c.planes[f];
        return Math.abs(l.constant - r.constant) + e * l.normal.distanceTo(r.normal) < M;
      }),
    d = n && Array.from({ length: 4 }, () => new T());
  let B,
    b = !1,
    z,
    y = null;
  return (o, c, l) => {
    if (
      s.visible &&
      (n &&
        !c &&
        (mt(o, d),
        (!B || B.some((f, r) => f.distanceToSquared(d[r]) >= 0.05 * 0.05)) &&
          ((B = d.map((f) => f.clone())), (b = !1))),
      c || (y = null),
      !(b && c === z && g(p, o) && (!l || (y && g(h, l)))))
    ) {
      if (l && c) {
        (h.copy(l), (y = t.copy(l)));
        for (const f of y.planes) f.constant += M;
      }
      ((b = !0), (z = c), p.copy(o), u.copy(o));
      for (const f of u.planes) f.constant += M;
      for (const f of i) {
        const { mesh: r, box: v } = f,
          F = r.geometry,
          q = c && r.castShadow,
          S = q && (!y || y.intersectsBox(v));
        if (((r.visible = S || u.intersectsBox(v)), !r.visible || !F.index || F.index.count < 768)) continue;
        f.select ??= gt(r);
        const R = B && !c && r.material.side === ct && !r.material.wireframe && !r.isInstancedMesh;
        (f.select(u, q, y, R ? B : null), (r.visible = S || F.drawRange.count > 0));
      }
    }
  };
}
const it = [0, 1, -1];
function bt(s, x, n, i, e, p, u, M, h, t, g, C, d) {
  const B = s.position.array,
    b = s.normal.array,
    z = s.uv.array,
    y = p ? null : s.color.array,
    o = t.position.array,
    c = t.normal.array,
    l = t.uv.array,
    f = t.color.array;
  for (let r = C; r < d; r++) {
    const v = r - g,
      F = n ? v + it[v % 3] : v,
      q = x ? x[F] : F,
      S = q * 3,
      R = r * 3,
      L = B[S],
      m = B[S + 1],
      D = B[S + 2];
    ((o[R] = i[0] * L + i[4] * m + i[8] * D + i[12]),
      (o[R + 1] = i[1] * L + i[5] * m + i[9] * D + i[13]),
      (o[R + 2] = i[2] * L + i[6] * m + i[10] * D + i[14]));
    const w = b[S],
      A = b[S + 1],
      I = b[S + 2],
      H = e[0] * w + e[3] * A + e[6] * I,
      j = e[1] * w + e[4] * A + e[7] * I,
      N = e[2] * w + e[5] * A + e[8] * I,
      E = 1 / (Math.sqrt(H * H + j * j + N * N) || 1);
    ((c[R] = H * E),
      (c[R + 1] = j * E),
      (c[R + 2] = N * E),
      (l[r * 2] = z[q * 2]),
      (l[r * 2 + 1] = z[q * 2 + 1]),
      (f[R] = y ? y[S] : u),
      (f[R + 1] = y ? y[S + 1] : M),
      (f[R + 2] = y ? y[S + 2] : h));
  }
}
function* Mt(s, x, n = new ft(), i, e = !0) {
  var F, q, S, R, L;
  let p = 0,
    u = !1;
  for (const { g: m } of s)
    ((p += m.index ? m.index.count : m.attributes.position.count), m.attributes.pat && (u = !0));
  const M = new lt();
  function h(m, D) {
    const w = new Float32Array(p * D);
    return (M.setAttribute(m, new pt(w, D)), w);
  }
  const t = h('position', 3),
    g = h('normal', 3),
    C = h('uv', 2),
    d = h('color', 3),
    B = ((F = s[0]) == null ? void 0 : F.g.attributes.pivot) && h('pivot', 3),
    b = u && h('pat', 2).fill(-1),
    z = u && h('patUv', 2),
    y = new ut(),
    o = new T(),
    c = new T(),
    l = new T();
  let f,
    r = 0,
    v = 3072;
  for (const m of s) {
    const { g: D, m: w } = m,
      A = D.attributes,
      I = (q = D.index) == null ? void 0 : q.array,
      H = I ? I.length : A.position.count,
      j = A.position.array,
      N = (S = A.normal) == null ? void 0 : S.array,
      E = (R = A.uv) == null ? void 0 : R.array,
      V = (L = A.color) == null ? void 0 : L.array,
      ot = w && !m.noFlip && w.determinant() < 0,
      W = m.flat || !N;
    (w && !W && y.getNormalMatrix(w), x && x.push(r));
    const J = m.c !== void 0,
      X = !J && V && m.t !== void 0;
    (J || X) && n.set(J ? m.c : m.t);
    const Z = n.r,
      _ = n.g,
      $ = n.b,
      O = w == null ? void 0 : w.elements;
    if (
      O &&
      !W &&
      !m.f &&
      E &&
      (J || V) &&
      !X &&
      !i &&
      !B &&
      !u &&
      O[3] === 0 &&
      O[7] === 0 &&
      O[11] === 0 &&
      O[15] === 1
    ) {
      const P = r + H;
      for (let U = r; U < P;) {
        U === v && ((v += 3072), yield);
        const a = Math.min(v, P);
        (bt(A, I, ot, O, y.elements, J, Z, _, $, M.attributes, r, U, a), (U = a));
      }
      r = P;
      continue;
    }
    for (let P = 0; P < H; P++) {
      const U = r + P,
        a = U * 3;
      U === v && ((v += 3072), yield);
      const rt = ot ? P + it[P % 3] : P,
        G = I ? I[rt] : rt,
        k = G * 3;
      if (
        (w
          ? o.fromArray(j, k).applyMatrix4(w).toArray(t, a)
          : ((t[a] = j[k]), (t[a + 1] = j[k + 1]), (t[a + 2] = j[k + 2])),
        W ||
          (w
            ? o.fromArray(N, k).applyNormalMatrix(y).toArray(g, a)
            : ((g[a] = N[k]), (g[a + 1] = N[k + 1]), (g[a + 2] = N[k + 2]))),
        E && ((C[U * 2] = E[G * 2]), (C[U * 2 + 1] = E[G * 2 + 1])),
        B && (o.fromArray(A.pivot.array, k), w && o.applyMatrix4(w), o.toArray(B, a)),
        u &&
          A.pat &&
          ((b[U * 2] = A.pat.array[G * 2]),
          (b[U * 2 + 1] = A.pat.array[G * 2 + 1]),
          (z[U * 2] = A.patUv.array[G * 2]),
          (z[U * 2 + 1] = A.patUv.array[G * 2 + 1])),
        m.f ||
          (J
            ? ((d[a] = Z), (d[a + 1] = _), (d[a + 2] = $))
            : V
              ? ((d[a] = X ? V[k] * Z : V[k]),
                (d[a + 1] = X ? V[k + 1] * _ : V[k + 1]),
                (d[a + 2] = X ? V[k + 2] * $ : V[k + 2]))
              : (d[a] = d[a + 1] = d[a + 2] = 1)),
        i)
      ) {
        const K = A.gloss
          ? A.gloss.array[G]
          : ((!m.f && (J || V) ? i(d[a], d[a + 1], d[a + 2]) : void 0) ?? m.gl);
        (K || A.gloss) && ((f ??= h('gloss', 1))[U] = K);
      }
      if ((W || m.f) && P % 3 === 2) {
        const K = a - 6;
        if ((o.fromArray(t, K), m.f)) {
          (c.fromArray(t, a - 3).sub(o), l.fromArray(t, a).sub(o), c.cross(l));
          const tt = Math.hypot(c.x, c.y, c.z) || 1;
          (n.setRGB(1, 1, 1),
            m.f(
              (o.x + t[a - 3] + t[a]) / 3,
              (o.y + t[a - 2] + t[a + 1]) / 3,
              (o.z + t[a - 1] + t[a + 2]) / 3,
              c.x / tt,
              c.y / tt,
              c.z / tt,
              (P - 2) / 3,
              n,
            ),
            n.toArray(d, K),
            n.toArray(d, a - 3),
            n.toArray(d, a));
        }
        W &&
          (c.fromArray(t, a - 3),
          l.fromArray(t, a).sub(c).cross(o.sub(c)).toArray(g, K),
          l.fromArray(g, K).normalize().toArray(g, K),
          l.toArray(g, a - 3),
          l.toArray(g, a));
      }
    }
    r += H;
  }
  return (e && (yield* ht(M)), M);
}
function* ht(s, x = !0) {
  const n = s.attributes.position.array,
    i = new st(),
    e = new yt(),
    { min: p, max: u } = i;
  for (let t = 0; t < n.length; t += 3)
    (t && t % 24576 === 0 && (yield),
      (p.x = Math.min(p.x, n[t])),
      (u.x = Math.max(u.x, n[t])),
      (p.y = Math.min(p.y, n[t + 1])),
      (u.y = Math.max(u.y, n[t + 1])),
      (p.z = Math.min(p.z, n[t + 2])),
      (u.z = Math.max(u.z, n[t + 2])));
  const M = i.getCenter(e.center);
  let h = 0;
  for (let t = 0; t < n.length; t += 3) {
    t && t % 24576 === 0 && (yield);
    const g = n[t] - M.x,
      C = n[t + 1] - M.y,
      d = n[t + 2] - M.z;
    h = Math.max(h, g * g + C * C + d * d);
  }
  ((e.radius = Math.sqrt(h)), (s.boundingSphere = e), x && (s.boundingBox = i));
}
export { ht as a, Mt as m, At as s };
