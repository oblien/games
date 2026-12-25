// Firs, broadleaf trees, rocks, mountains, flowers, grass tufts and ferns.
// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import { FINISH, MeshBuilder, PALETTE, TAU, lcg, lerp, mixColor, pick, smooth, tint } from './kit.js';

export function addFir(t, e, i, n, a, r, s = 0, o = true) {
  let d = r.rand,
    c = pick([1467483, 941141, 2850914, 4290363, 1796457, 1466716, 935764], d),
    l = s === 2 ? 2 : s ? 3 : 5,
    h = a * (0.135 + d() * 0.095),
    f = d() * 0.082 - 0.041,
    m = t.finish;
  t.finish = FINISH.post;
  t.rod(
    [e, i - a * 0.07, n],
    [e + a * f * 0.87, i + a * 0.934, n],
    a * 0.032,
    a * 0.008,
    4993057,
    s === 2 ? 3 : 5,
  );
  t.finish = FINISH.needles;
  let g = s === 2 ? 4 : s ? 5 : 7;
  for (let b = 0; b < l; b++) {
    let p = b / l,
      u = h * (1 - p * 0.74),
      v = i + a * (0.14 + p * 0.78),
      M = b === l - 1 ? i + a - v : a * (s === 2 ? 0.59 : s ? 0.45 : 0.31),
      S = e + (v - i) * f,
      T = d() * 0.3,
      P = tint(c, p * 0.17 - 0.06 + d() * 0.069),
      y = t.ring(v, u, u, S, n, T, g);
    for (let $ of y) {
      $[1] += (d() - 0.41) * M * 0.28;
      $[0] += (d() - 0.5) * u * 0.36;
      $[2] += (d() - 0.5) * u * 0.36;
    }
    let I = mixColor(795701, P, 0.38),
      E = r.winter ? 15463165 : tint(P, 0.24),
      A = [S + f * M, v + M, n],
      _ = y.map(([$, k, J]) => [lerp(S, $, 0.697), lerp(v, k, 0.61) + M * 0.092, lerp(n, J, 0.697)]);
    for (let $ = 0; $ < g; $++) {
      t.tri(_[$], _[($ + 1) % g], A, I, I, E);
      let [k, J, F] = y[$],
        j = (k - S) / u,
        Z = (F - n) / u,
        X = s ? 1 : 0.94 + d() * 0.18,
        O = s ? P : tint(P, d() * 0.15 - 0.074),
        q = o ? (s === 2 ? 2 : s ? 3 : 4) : 1;
      for (let oe = 0; oe < q; oe++) {
        let Pe = oe / q,
          je = (TAU * Pe) / g,
          We = Math.cos(je) * j + Math.sin(je) * Z,
          ze = Math.cos(je) * Z - Math.sin(je) * j,
          N = Math.sin($ * 11.7 + oe * 13.17 + b * 7.52 + T * 44),
          K = u * X * (1.03 + N * 0.16 - Pe * 0.25),
          de = (o ? 3.41 / (q * g) : 0.6) * K,
          Ee = lerp(J, v, Pe) + M * (Pe * 0.38 + 0.036 * N),
          ue = (ye, vt, lt) => [
            S + K * ye * We + de * vt * ze + f * M * lt,
            Ee + M * lt,
            n + K * ye * ze - de * vt * We,
          ],
          Ye = ue(0.04, 0, 0.77 - Pe * 0.22),
          pt = ue(0.68, N * 0.16, 0.266),
          U = ue(0.74, -1, 0.025 + N * 0.046),
          ct = ue(0.79, 0.94, 0.06 - N * 0.065),
          we = ue(1.05, N * 0.13, 0.044 + N * 0.066),
          be = r.winter ? mixColor(9217475, E, 0.73 + N * 0.18) : tint(O, 0.13 + N * 0.092),
          pe = mixColor(I, O, 0.36),
          Ke = r.winter ? 11123916 : O;
        if (
          (t.tri(Ye, U, pt, pe, pe, be),
            t.tri(Ye, ct, pt, pe, Ke, be),
            t.tri(pt, U, we, be, pe, Ke),
            t.tri(pt, ct, we, be, Ke, E),
            !o)
        )
          continue;
        if (s === 2) {
          t.tri(U, ct, we, I, pe, Ke);
          continue;
        }
        let ve = ue(0.12, 0, 0.074);
        t.tri(ve, U, we, I, I, O);
        t.tri(ve, ct, we, I, I, O);
        for (let ye of [-1, 1]) {
          let vt = ue(0.959 + N * ye * 0.09, ye * 0.73, -0.036 - N * 0.074);
          if (
            (t.tri(pt, ye < 0 ? U : ct, vt, be, pe, Ke),
              t.tri(pt, we, vt, be, Ke, be),
              !s || (s === 1 && oe === 0))
          ) {
            let lt = ue(0.75, ye * (1.29 + 0.21 * N), 0.06 + N * 0.08);
            t.tri(ue(0.35, 0, 0.51), pt, lt, O, be, Ke);
            t.tri(pt, vt, lt, E, pe, Ke);
          }
        }
      }
    }
  }
  t.finish = m;
}

export function addBroadleaf(t, e, i, n, a, r, s = false, o = 0) {
  let d = r.rand,
    c = r.winter ?
    10194302 :
    r.autumn ?
    pick([11420440, 14381600, 14395176], d) :
    pick([7836453, 5141037, 9610027, 6453292], d),
    l = lcg((e * 15671 + n * 8951 + a * 3217) | 0),
    h = t.finish;
  t.finish = FINISH.post;
  let f = [e, i + a * 0.41, n];
  t.rod([e, i - 0.17, n], [e, i + a * 0.79, n], a * 0.071, a * 0.035, PALETTE.bark, o ? 4 : 7);
  for (let m = 0; m < (o ? 3 : 6); m++) {
    let g = 2.4 * m + 0.15,
      b = a * (m ? 0.19 : 0.01),
      p = [e + b * Math.cos(g), i + a * (m ? 0.61 + d() * 0.19 : 0.87), n + b * Math.sin(g)];
    t.finish = FINISH.post;
    t.rod(f, p, a * 0.037, a * 0.014, PALETTE.bark, 5);
    let u = a * (0.165 + d() * 0.073);
    t.finish = FINISH.needles;
    t.oval(...p, u, u * 0.92, u, tint(c, d() * 0.19 - 0.17), o ? 5 : 7, o ? 2 : 3, 0.27, d);
    for (let v = 0; v < (o ? 3 : 7); v++) {
      let M = v * 2.4 + g,
        S = Math.sin(M),
        T = Math.cos(M),
        P = u * (0.47 + 0.27 * l()),
        y = 0.47 - 0.82 * l(),
        I = r.winter ? mixColor(10463931, 16118254, y + 0.43) : tint(c, y * 0.48 - l() * 0.14);
      t.oval(
        p[0] + S * u * 0.67,
        p[1] + u * y,
        p[2] + T * u * 0.67,
        P * 1.23,
        P * 0.87,
        P,
        I,
        o ? 5 : 7,
        3,
        0.32,
        l,
      );
    }
    if (
      (r.winter &&
        t.oval(p[0], p[1] + u * 0.56, p[2], u * 0.92, u * 0.53, u * 0.88, 15656912, 5, 3, 0.34, d),
        (t.finish = FINISH.plain),
        s && !r.winter)
    )
      for (let v = 0; v < 7; v++) {
        let M = v * 2.38,
          S = u * (0.81 + d() * 0.15);
        t.oval(
          p[0] + S * Math.cos(M),
          p[1] + u * (d() - 0.65),
          p[2] + S * Math.sin(M),
          0.083,
          0.076,
          0.08,
          r.season === 0 ? 16769744 : 13580311,
          5,
          2,
        );
      }
  }
  t.finish = h;
}

export function addRock(t, e, i, n, a, r, s, o, d = 0) {
  let c = o.rand,
    l = t.finish;
  t.finish = FINISH.karst;
  let h = pick([9208432, 11772548, 12101766, 10522743, 14007440, 8618867], c),
    f = d ? 6 : 5,
    m = t.ring(i - r * 0.16, a, s, e, n, c() * 0.27, f),
    g = t.ring(i + r * 0.51, a * 0.84, s * 0.91, e + a * 0.01, n - s * 0.034, 0.031, f),
    b = t.ring(
      i + r * 0.92,
      a * 0.53,
      s * 0.47,
      e + a * (c() - 0.61) * 0.56,
      n + s * (c() - 0.52) * 0.61,
      0.074,
      f,
    );
  for (let u = 0; u < f; u++) {
    g[u][1] += r * (c() - 0.5) * 0.41;
    b[u][1] += r * (c() - 0.5) * 0.25;
  }
  let p = b.map(([u, v, M], S) => [lerp(g[S][0], u, 0.71), lerp(g[S][1], v, 0.83), lerp(g[S][2], M, 0.71)]);
  if (
    (t.surface([m, g, p, b], (u, v, M) =>
        tint(h, [-0.38, -0.135, 0.027, 0.17][u + Number(M)] + (v % 3) * 0.024),
      ),
      t.cap(b, o.winter ? 16184024 : tint(h, 0.32)),
      d)
  )
    for (let u = 0; u < f; u++) {
      if (c() > 0.3) {
        t.tri(
          b[u],
          g[u],
          b[(u + 1) % f].map((v, M) => lerp(b[u][M], v, 0.23) + (M === 1 ? 0.006 : 0)),
          tint(h, 0.51),
        );
      }
    }
  t.finish = l;
}

export function buildMountains(t, e) {
  let i = new MeshBuilder(),
    n = lcg(3651 + e.region * 171 + (e.summer ? 8845 : 0));
  for (let a = 0; a < 3; a++) {
    let r = (t.software ? 128 : 334) + a * 36,
      s = 94 + a * 53,
      o = [17, 45, 67][a],
      d = [],
      c = [];
    for (let l = 0; l < r; l++) {
      let h = (TAU * l) / r,
        f = e.region === 1 ? 1.16 : e.region === 2 ? 0.83 : 1,
        m =
        0.54 +
        0.34 * Math.sin(h * 7 + 0.5 + a * 1.73) +
        0.21 * Math.cos(h * 13 + 1.9) +
        0.18 * Math.sin(h * 31 + a + 0.65) +
        0.044 * n() +
        0.067 * Math.sin(h * 49 + 7.32) +
        0.081 * Math.cos(h * 21),
        g = o * (0.52 + m * 0.58) * f;
      if (a === 0) {
        g = 6 + Math.abs(m) * 11;
      }
      if (!(e.cover)) {
        g *= 0.821 + Math.abs(Math.sin(h * 0.47)) * 0.086;
      }
      if (e.cover &&
        Math.cos(h) > 0.1) {
        g *= (0.37 + smooth((Math.sin(h) + 0.259) * 5.6) * 0.4) * (0.68 + n() * 0.44);
      }
      let b = [],
        p = [],
        u = a === 0 ? 1000788 : a === 1 ? 1587046 : 4415115,
        v = a ? pick([5400986, 7308974, 7495558, 6911902, 8691132], n) : 4027240,
        M = n();
      for (let S = 0; S <= 7; S++) {
        let T = S / 7,
          P = h + (n() - 0.47) * 0.009 + Math.sin(h * 11) * 0.015 * T,
          y = lerp(-5, g, T) + Math.sin(Math.PI * T) * (n() - 0.5) * 7,
          I =
          s +
          (T - 0.92) * 32 +
          M * 3.7 +
          Math.sin(P * 9) * 9 +
          Math.sin(h * 24 + 3 * T) * 3.4 +
          (n() - 0.5) * 2.1;
        b.push([Math.sin(P) * I, y, -Math.cos(P) * I]);
        let E = (0.755 + (n() - 0.5) * 0.24) * (e.winter ? 0.65 : e.summer ? 1.07 : 1),
          A = a && y > o * E * f * (e.cover ? 0.562 : 0.914);
        p.push(A ? pick([16772830, 16710650, 14147828], n) : mixColor(u, v, smooth((T - 0.31) * 1.51)));
      }
      d.push(b);
      c.push(p);
    }
    for (let l = 0; l < r; l++) {
      let h = d[l],
        f = d[(l + 1) % r],
        m = c[l],
        g = c[(l + 1) % r];
      for (let b = 0; b < 7; b++)
        if (
          (i.tri(h[b], f[b], f[b + 1], m[b], g[b], g[b + 1]),
            i.tri(h[b], h[b + 1], f[b + 1], m[b], m[b + 1], g[b + 1]),
            a && b > 2 && (m[b + 1] > 14671806 || g[b + 1] > 14671806))
        ) {
          let p = (u, v, M) => [
            lerp(u[0], v[0], M) * 0.997,
            lerp(u[1], v[1], M) + 0.074,
            lerp(u[2], v[2], M) * 0.997,
          ];
          i.tri(
            p(h[b + 1], f[b + 1], 0.004),
            p(h[b + 1], f[b + 1], 0.31),
            p(h[b], f[b + 1], 0.14),
            16051672,
            15789792,
            12502204,
          );
        }
    }
  }
  i.mesh(t.env, t.mat.mountain);
}

export function addFlower(t, e, i, n, a, r, s = false) {
  let o = r.rand,
    d = pick([16761656, 16775660, 11243775, 16774373, 16459828, 16214324, 16693802, 7571691], o),
    c = a * (o() - 0.5) * 0.61,
    l = [e + c, i + a, n];
  t.tri([e - 0.012, i - 0.03, n], [e + 0.012, i - 0.03, n], l, 2388290, 3245110, 10801226);
  let h = a * 0.231;
  for (let f of [-1, 1]) {
    let m = i + a * (f === 1 ? 0.43 : 0.26),
      g = e + (c * (m - i)) / a;
    t.tri(
      [g, m, n],
      [g + f * h, m + h * 0.44, n + h * 0.47],
      [g + f * h * 1.47, m + h * 1.8, n - h * 0.56],
      1270845,
      3311425,
      12441938,
    );
  }
  if (s) {
    for (let f = 0; f < 5; f++) {
      let m = f * TAU * 0.2;
      t.oval(
        l[0] + h * 0.64 * Math.sin(m),
        l[1] - 0.007,
        l[2] + h * 0.64 * Math.cos(m),
        h * 0.54,
        h * 0.44,
        h * 0.5,
        d,
        4,
        2,
      );
    }
    t.oval(l[0], l[1] + 0.016, l[2], h * 0.51, h * 0.57, h * 0.53, 16096801, 5, 2);
  } else {
    for (let f = 0; f < 4; f++) {
      let m = (f * TAU) / 4,
        g = (b) => [l[0] + h * Math.cos(m + b), l[1] + h * 0.44, l[2] + h * Math.sin(m + b)];
      t.tri(l, g(-0.734), g(0.734), 16099364, d, d);
    }
    t.tri(
      [l[0] - 0.48 * h, l[1] + h * 0.58, l[2]],
      [l[0] + h * 0.52, l[1] + 0.63 * h, l[2]],
      [l[0], l[1] - h * 0.37, l[2]],
      d,
    );
  }
}

export function addTuft(t, e, i, n, a, r, s = r.green, o = 4) {
  let d = r.rand;
  for (let c = 0; c < o; c++) {
    let l = d() * TAU,
      h = a * (0.61 + d() * 0.47),
      f = Math.sin(l) * h * 0.54,
      m = Math.cos(l) * h * 0.54,
      g = h * 0.136,
      b = [e + f * 0.48, i - h * 0.11, n + m * 0.48],
      p = [e + f * 1.87, i + h, n + m * 1.82],
      u = tint(s, 0.31 + d() * 0.15),
      v = [b[0] - g, b[1], b[2] + g * 0.632],
      M = [b[0] + g, b[1], b[2] - g * 0.632];
    if (h > 0.238) {
      let S = [e + f * 0.77 - g * 0.58, i + h * 0.572, n + m * 0.81 + g * 0.31],
        T = [S[0] + g * 1.13, S[1], S[2] - g * 0.59];
      t.quad(v, M, T, S, tint(s, -0.25), tint(s, -0.177), s, s);
      t.tri(S, T, p, s, s, u);
    } else t.tri(v, M, p, tint(s, -0.16), s, u);
  }
}

export function addFern(t, e, i, n, a, r, s = 9) {
  for (let o = 0; o < s; o++) {
    let d = (o + 1) / s,
      c = o * 2.4 + e + n,
      l = Math.sin(c),
      h = Math.cos(c),
      f = (0.46 + 0.71 * d) * a,
      m = a * (1.25 - d * 0.74 + 0.12 * Math.sin(7.3 * o)),
      g = (S, T, P) => [e + l * f * S + h * a * T, i + m * P, n + h * f * S - l * a * T],
      b = g(0, 0, -0.21),
      p = g(0.53, 0, 0.87),
      u = g(1, -0.018, 1 - d * 0.45),
      v = tint(r, -0.49),
      M = tint(r, 0.43 - 0.29 * d);
    for (let S of [-1, 1]) {
      let T = g(0.57, 0.19 * S, 0.77),
        P = tint(r, S * 0.091 - d * 0.14);
      t.tri(b, p, T, v, P, r);
      t.tri(T, p, u, r, P, M);
    }
  }
}
