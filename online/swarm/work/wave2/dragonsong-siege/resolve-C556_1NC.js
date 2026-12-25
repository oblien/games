const c = (a, A, L) => (a < A ? A : a > L ? L : a);

function S(a, A, L) {
  const X = a.minX - 8,
    Z = a.minZ - 8,
    i = Math.ceil((a.maxX - a.minX + 16) / 4),
    E = Math.ceil((a.maxZ - a.minZ + 16) / 4),
    M = Array.from({
      length: i * E
    }, () => []);
  A.forEach((t, n) => {
    const l = c(Math.floor((t.x - t.r - 2.5 - X) / 4), 0, i - 1),
      o = c(Math.floor((t.x + t.r + 2.5 - X) / 4), 0, i - 1),
      e = c(Math.floor((t.z - t.r - 2.5 - Z) / 4), 0, E - 1),
      k = c(Math.floor((t.z + t.r + 2.5 - Z) / 4), 0, E - 1);
    if (!(
        t.x + t.r + 2.5 < X ||
        t.z + t.r + 2.5 < Z ||
        t.x - t.r - 2.5 > X + i * 4 ||
        t.z - t.r - 2.5 > Z + E * 4
      ))
      for (let h = e; h <= k; h++)
        for (let s = l; s <= o; s++) M[h * i + s].push(n);
  });
  const y = new Int32Array(i * E + 1);
  let D = 0;
  for (let t = 0; t < M.length; t++)((y[t] = D), (D += M[t].length));
  y[M.length] = D;
  const p = new Int32Array(D);
  M.forEach((t, n) => p.set(t, y[n]));
  const I = Float64Array.from(A, (t) => t.x),
    v = Float64Array.from(A, (t) => t.z),
    J = Float64Array.from(A, (t) => t.r),
    P = Float64Array.from(L, (t) => t.minX),
    g = Float64Array.from(L, (t) => t.maxX),
    F = Float64Array.from(L, (t) => t.minZ),
    B = Float64Array.from(L, (t) => t.maxZ),
    K = L.length;
  return function(n, l = 0.5) {
    let o = n.x,
      e = n.z;
    for (let k = 0; k < 8; k++) {
      let h = !1;
      const s = c(Math.floor((o - X) / 4), 0, i - 1),
        j = c(Math.floor((e - Z) / 4), 0, E - 1) * i + s;
      for (let r = y[j], q = y[j + 1]; r < q; r++) {
        const f = p[r],
          z = o - I[f],
          C = e - v[f],
          x = J[f] + l,
          m = z * z + C * C;
        if (m < x * x) {
          if (m > 1e-12) {
            const w = x / Math.sqrt(m);
            ((o = I[f] + z * w), (e = v[f] + C * w));
          } else o = I[f] + x;
          h = !0;
        }
      }
      for (let r = 0; r < K; r++) {
        const q = o < P[r] ? P[r] : o > g[r] ? g[r] : o,
          f = e < F[r] ? F[r] : e > B[r] ? B[r] : e,
          z = o - q,
          C = e - f,
          x = z * z + C * C;
        if (x > 1e-12) {
          if (x < l * l) {
            const m = l / Math.sqrt(x);
            ((o = q + z * m), (e = f + C * m), (h = !0));
          }
        } else {
          h = !0;
          const m = o - P[r],
            w = g[r] - o,
            G = e - F[r],
            H = B[r] - e,
            R = Math.min(m, w, G, H);
          R === H ? (e = B[r] + l) : R === G ? (e = F[r] - l) : R === m ? (o = P[r] - l) : (o = g[r] + l);
        }
      }
      if (
        ((o = o < a.minX ? a.minX : o > a.maxX ? a.maxX : o),
          (e = e < a.minZ ? a.minZ : e > a.maxZ ? a.maxZ : e),
          !h)
      )
        break;
    }
    return ((n.x = o), (n.z = e), n);
  };
}
export {
  S as m
};