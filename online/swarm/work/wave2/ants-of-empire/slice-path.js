const Z = (e, r, t) => Math.min(t, Math.max(r, e)),
  q = (e) => e * e,
  _ = (e, r) => q(e.x - r.x) + q(e.z - r.z);
function be(e, r, t, n) {
  const a = r.x - e.x,
    o = r.z - e.z,
    i = a * a + o * o;
  for (const u of n) {
    const s = u.x - e.x,
      f = u.z - e.z,
      c = u.r + t;
    if (
      s + c < Math.min(a, 0) ||
      s - c > Math.max(a, 0) ||
      f + c < Math.min(o, 0) ||
      f - c > Math.max(o, 0)
    )
      continue;
    const d = i > 0 ? Z((s * a + f * o) / i, 0, 1) : 0;
    if (d > 0 && q(s - a * d) + q(f - o * d) < c * c - 1e-6) return !1;
  }
  return !0;
}
function Ne(e, r, t, n = 100) {
  const a = r + 0.05;
  for (let o = 0; o < 4; ++o) {
    ((e.x = Z(e.x, a, n - a)), (e.z = Z(e.z, a, n - a)));
    let i = !1;
    for (const u of t) {
      const s = e.x - u.x,
        f = e.z - u.z,
        c = r + u.r,
        d = s * s + f * f;
      if (d >= c * c - 1e-6) continue;
      i = !0;
      const m = c / Math.sqrt(d || 1);
      ((e.x = u.x + (d ? s * m : c)), (e.z = u.z + f * m));
    }
    if (!i) return e;
  }
  if (((e.x = Z(e.x, a, n - a)), (e.z = Z(e.z, a, n - a)), t.some((o) => _(e, o) < q(o.r + r) - 1e-6)))
    for (let o = 0.04; o < 5; o *= 1.65)
      for (let i = 0; i < 24; ++i) {
        const u = (i * Math.PI) / 12,
          s = e.x + Math.cos(u) * o,
          f = e.z + Math.sin(u) * o;
        if (
          !(s < a || f < a || s > n - a || f > n - a) &&
          !t.some((c) => q(c.x - s) + q(c.z - f) < q(c.r + r))
        )
          return ((e.x = s), (e.z = f), e);
      }
  return e;
}
const P = 101,
  ge = P * P,
  ce = new Float32Array(ge),
  De = new Int32Array(ge),
  D = new Uint8Array(ge),
  K = new Int32Array(ge * 4),
  F = new Float64Array(ge * 4);
let ye = 0;
function gt(e, r) {
  let t = ye++;
  for (; t > 0;) {
    const n = (t - 1) >> 1;
    if (F[n] <= r) break;
    ((K[t] = K[n]), (F[t] = F[n]), (t = n));
  }
  ((K[t] = e), (F[t] = r));
}
function jr() {
  const e = K[0],
    r = --ye;
  let t = 0;
  for (; 2 * t + 1 < r;) {
    let n = 2 * t + 1;
    if ((n + 1 < r && F[n + 1] < F[n] && ++n, F[n] >= F[r])) break;
    ((K[t] = K[n]), (F[t] = F[n]), (t = n));
  }
  return ((K[t] = K[r]), (F[t] = F[r]), e);
}
function Nr(e, r, t, n, a) {
  const o = Ne({ x: r.x, z: r.z }, t + 0.08, n);
  if ((!a || _(o, a) <= a.r * a.r) && be(e, o, t, n)) return [o];
  (D.fill(0), D.fill(1, 0, P), D.fill(1, ge - P));
  for (let d = 1; d < P - 1; ++d) ((D[d * P] = 1), (D[(d + 1) * P - 1] = 1));
  for (const d of n) {
    const m = d.r + t + 0.14,
      h = Math.max(1, Math.ceil(d.x - m)),
      g = Math.min(99, d.x + m);
    for (let y = Math.max(1, Math.ceil(d.z - m)); y <= Math.min(99, d.z + m); ++y)
      for (let k = h; k <= g; ++k) q(k - d.x) + q(y - d.z) < m * m && (D[y * P + k] = 1);
  }
  (ce.fill(1 / 0), (ye = 0));
  let i = -1,
    u = 1 / 0;
  for (let d = 1; d <= 5 && !ye; d += 2)
    for (let m = Math.max(1, Math.floor(e.z) - d); m <= Math.min(99, Math.ceil(e.z) + d); ++m)
      for (let h = Math.max(1, Math.floor(e.x) - d); h <= Math.min(99, Math.ceil(e.x) + d); ++h) {
        const g = m * P + h;
        D[g] ||
          !be(e, { x: h, z: m }, t, n) ||
          ((De[g] = -1),
          (ce[g] = Math.sqrt(_(e, { x: h, z: m }))),
          gt(g, ce[g] + Math.sqrt(_(o, { x: h, z: m }))));
      }
  for (; ye;) {
    const d = jr();
    if (D[d]) continue;
    D[d] = 1;
    const m = d % P,
      h = Math.floor(d / P),
      g = q(m - o.x) + q(h - o.z);
    if ((g < u && ((u = g), (i = d)), a && q(m - a.x) + q(h - a.z) < a.r * a.r)) {
      i = d;
      break;
    }
    if (g < 4 && be({ x: m, z: h }, o, t, n)) {
      i = d;
      break;
    }
    for (let y = -1; y <= 1; ++y)
      for (let k = -1; k <= 1; ++k) {
        const E = d + y * P + k;
        if (D[E]) continue;
        const se = ce[d] + (k * y ? Math.SQRT2 : 1);
        se >= ce[E] - 1e-5 ||
          ((ce[E] = se), (De[E] = d), gt(E, se + 1.08 * Math.sqrt(q(m + k - o.x) + q(h + y - o.z))));
      }
  }
  if (i === -1) return [o];
  const s = [];
  for (let d = i; d !== -1; d = De[d]) s.push({ x: d % P, z: Math.floor(d / P) });
  const f = [];
  let c = e;
  for (; s.length;) {
    let d = 0;
    for (; d < s.length - 1 && !be(c, s[d], t, n);) ++d;
    ((c = s[d]), f.push(c), (s.length = d));
  }
  return ((!a || _(c, a) >= a.r * a.r) && be(c, o, t, n) && f.push(o), f);
}
function N(e, r, t) {
  return { level: e, age: e, time: r, cost: t };
}
