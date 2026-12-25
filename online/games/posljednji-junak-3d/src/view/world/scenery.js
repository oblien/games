// Trees, bushes, rocks, walls, roofs, huts, towers, tents.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { BRASS, CLOTH, GLOW, LEAVES, LEAVES_AUTUMN, METAL, NEEDLES, NEEDLES_SNOW, SNOW_CAP, STONE, TAU, TILE, WOOD, mixColor, place, shadeColor } from '../kit/matter.js';
import { seeded } from '../kit/original.js';
import { GOLD, IRON, PLANK, TIMBER, barrel, crate, flagPole, lantern } from '../kit/props.js';

export function pineTree(t, e, n, i = !1, r = 1) {
  let a = (n() - 0.5) * e * 0.17,
    s = 0.82 + n() * 0.32,
    o = 5717286;
  if (
    (t.rod([0, -0.07 * e, 0], [a * 0.43, e * 0.61, 0], 0.032 * e, o, WOOD, 0.017 * e, 7),
    t.rod([a * 0.43, e * 0.59, 0], [a, e, 0], 0.019 * e, o, WOOD, 0.004 * e, 6),
    r)
  )
    for (let d = 0; d < 6; d++) {
      let c = (TAU * d) / 6;
      t.rod(
        [0, e * 0.131, 0],
        [Math.cos(c) * e * 0.086, -e * 0.045, Math.sin(c) * e * 0.084],
        e * 0.012,
        o,
        WOOD,
        e * 0.024,
        5,
      );
    }
  let l = r ? 10 : 7;
  for (let d = 0; d < l; d++) {
    let c = d / (l - 1),
      h = e * (0.238 + c * 0.721),
      u = (r ? 10 : 8) - Math.round(c * 3),
      f = n() * TAU,
      g = (1.07 - 0.68 * c * c) * (0.89 + n() * 0.21);
    for (let b = 0; b < u; b++) {
      let p = f + (b * TAU) / u,
        m = Math.cos(p),
        M = Math.sin(p),
        x = e * 0.293 * g * (0.59 + n() * 0.51),
        v = x * (r ? 0.59 : 0.72),
        T = h + e * (n() - 0.5) * 0.087,
        A = x * (0.394 - c * 0.43 + n() * 0.42),
        _ = a * (c * 0.82 + 0.132),
        E = (R, C) => [
          _ + m * R * x - M * C * v,
          T - R * A - Math.sin(R * Math.PI) * x * 0.057 - Math.abs(C) * v * 0.66 + x * R * R * 0.126,
          M * R * x + m * C * v,
        ],
        L = (0.69 + c * 0.32 + n() * 0.24) * s,
        y = i && (n() < 0.81 || d === l - 1) ? NEEDLES_SNOW : NEEDLES;
      r && b % 2 === 0 && t.rod(E(0, 0), E(0.87, 0), x * 0.029, o, WOOD, 0.21, 4);
      for (let R of [-1, 1]) {
        let C = [m * 0.59 - M * R * 0.47, 0.78, M * 0.59 + m * R * 0.47],
          $ = R < 0 ? 0 : 0.5;
        t.frond(
          E(-0.13, R < 0 ? -1 : 0),
          E(1.12, R < 0 ? -1 : 0),
          E(1.12, R < 0 ? 0 : 1),
          E(-0.13, R < 0 ? 0 : 1),
          C,
          y,
          L,
          $,
          $ + 0.5,
        );
      }
      if (r) {
        let R = (C, $) => {
          let j = E(C, 0);
          return ((j[1] += v * ($ * 0.54 - 0.13)), j);
        };
        t.frond(
          R(-0.05, -1),
          R(1, -1),
          R(1, 1),
          R(-0.05, 1),
          [m * 0.78, 0.59, M * 0.76],
          NEEDLES,
          L * 0.85,
        );
      }
    }
  }
}

export function leafCard(t, e, n, i, r, a, s, o, l, d) {
  let c = Math.sin(s),
    h = Math.cos(s),
    u = (f, g) => [
      n + a * (c * o * g + h * f * 0.456),
      i + g * a * (1 - o * 0.33),
      r + a * (h * o * g - c * f * 0.457),
    ];
  t.frond(u(-1, 0), u(-1, 1), u(1, 1), u(1, 0), [c * 0.71, 0.72 + e() * 0.15, h * 0.71], l, d);
}

export function grassTuft(t, e, n, i = 6847541, r = !1) {
  let s = i >> 16 > ((i >> 8) & 255) * 1.069 ? LEAVES_AUTUMN : LEAVES;
  for (let o = 0; o < 10; o++) {
    let l = (TAU * o) / 10,
      d = n * e() * 0.62,
      c = d * Math.cos(l),
      h = d * Math.sin(l),
      u = n * (0.59 + e() * 0.67);
    (leafCard(t, e, c, -n * 0.19, h, u, l, 0.21 + e() * 0.76, s, 0.76 + e() * 0.42),
      r && o % 3 === 0 && t.round(c, u * 0.61, h, 0.76, 1.07, 0.84, 13143617, STONE, 5, 3));
  }
}

export function leafTree(t, e, n, i = 11951393) {
  let r = e * (n() - 0.5) * 0.18;
  t.rod([0, -0.06 * e, 0], [r, e * 0.65, 0], e * 0.046, 5651756, WOOD, e * 0.019);
  for (let a = 0; a < 12; a++) {
    let s = a * 2.399,
      o = e * (0.276 - 0.016 * a),
      l = Math.cos(s) * o + r,
      d = Math.sin(s) * o,
      c = e * (0.406 + 0.044 * a);
    t.rod([r * 0.57, e * (0.271 + 0.024 * a), 0], [l, c, d], e * 0.019, 4929063, WOOD, e * 0.008, 5);
    for (let h = 0; h < 5; h++) {
      let u = TAU * n(),
        f = e * (0.14 + n() * 0.131),
        g = l + Math.cos(u) * f * 0.41,
        b = d + Math.sin(u) * f * 0.38,
        p = c + n() * f * 0.52;
      t.rod([l, c, d], [g, p + f * 0.38, b], e * 0.009, 6372648, WOOD, e * 0.002, 4);
      for (let m = 0; m < 6; m++)
        leafCard(
          t,
          n,
          g,
          p - f * 0.22,
          b,
          f,
          u + (m * TAU) / 6,
          0.51 + n() * 0.62,
          i >> 16 > ((i >> 8) & 255) ? LEAVES_AUTUMN : LEAVES,
          0.73 + a * 0.02 + n() * 0.34,
        );
    }
  }
}

export function boulder(t, e, n, i, r, a = 9144963, s = 0, o = !1) {
  let l = 6 + Math.floor(e() * 3),
    d = e() * TAU,
    c = (e() - 0.5) * 0.52,
    h = [],
    u = [],
    f = [],
    g = [],
    b = (e() - 0.5) * 0.49,
    p = seeded((d * 1e6) | 0),
    m = (p() - 0.5) * 0.3,
    M = i > 18 && n > 12,
    x = p() * 0.23 + 0.39,
    v = [],
    T = [],
    A = [],
    _ = t.vertexStart,
    E = o ? 14870767 : s ? mixColor(a, s, 0.39) : shadeColor(a, 1.07);
  for (let L = 0; L < l; L++) {
    let y = d + (TAU * (L + (p() - 0.5) * 0.38)) / l,
      R = 0.78 + e() * 0.29,
      C = R * Math.cos(y) * n,
      $ = R * Math.sin(y) * r,
      j = i * (0.884 + (b * C) / n + (m * $) / r + e() * 0.119),
      Q = c * n,
      N = i * (x + ((b * C) / n + (m * $) / r) * 0.71 + 0.092 * (p() - 0.5)),
      z = 0.611 + p() * 0.285,
      J = z - 0.036 - p() * 0.122,
      pe = 0.48 + p() * 0.51,
      me = 0.917 + p() * 0.115,
      Re = N - i * (0.031 + p() * 0.041),
      rt = N + i * 0.023;
    (h.push([C, -i * 0.48, $]),
      T.push([C * me + Q * 0.32, Re, $ * me]),
      A.push([C * (me - 0.089) + Q * 0.34, N, $ * (me - 0.09)]),
      v.push([C * (me - 0.018) + Q * 0.38, rt, $ * (me - 0.014)]),
      u.push([
        C * (me - 0.047) + Q * 0.63,
        Math.max(j - i * (0.11 + p() * 0.16), rt + i * 0.043),
        $ * me * 0.964,
      ]),
      f.push([C * z + Q * pe, Math.max(j - i * (0.031 + p() * 0.061), u[L][1] + i * 0.015), $ * z]),
      g.push([C * J + Q * pe, Math.max(j, f[L][1] + i * 0.034), $ * J]));
  }
  for (let L = 0; L < l; L++) {
    let y = (L + 1) % l,
      R = shadeColor(a, 0.69 + e() * 0.32);
    (M
      ? (t.face(h[L], T[L], T[y], h[y], R, STONE),
        t.face(T[L], A[L], A[y], T[y], shadeColor(R, 0.8), STONE),
        t.face(A[L], v[L], v[y], A[y], shadeColor(R, 0.51), STONE),
        t.face(v[L], u[L], u[y], v[y], shadeColor(R, 0.9 + p() * 0.26), STONE))
      : t.face(h[L], u[L], u[y], h[y], R, STONE),
      t.face(u[L], f[L], f[y], u[y], shadeColor(a, 0.83 + e() * 0.21), STONE),
      t.face(f[L], g[L], g[y], f[y], shadeColor(a, 1.05 + e() * 0.14), STONE));
  }
  (t.cap(g, E, o ? SNOW_CAP : STONE), t.soften(_, c * n * 0.29, i * 0.38, 0, n, i * 0.7, r, M ? 0.56 : 0.73));
}

export function rockGroup(t, e, n, i, r = 0, a = !1) {
  let s = shadeColor(9144452, 0.81 + e() * 0.33);
  if ((boulder(t, e, n * 0.81, i * 0.86, n * 0.697, s, r, a), n >= 31)) {
    let o = seeded(((s & 65535) * 37 + n * 53 + i * 1.41) | 0),
      l = o() * TAU;
    for (let d of [-1, 1]) {
      let c = l + (d === 1 ? 2.42 : 0);
      t.atPoint(Math.cos(c) * n * 0.457, -i * 0.037, Math.sin(c) * n * 0.41, -c + 0.23, () => {
        boulder(
          t,
          o,
          n * (0.31 + o() * 0.19),
          i * (d === 1 ? 0.63 : 1.1),
          n * 0.6,
          shadeColor(s, d === 1 ? 0.86 : 1.12),
          r,
          a,
        );
      });
    }
    t.atPoint(Math.cos(l) * n * 0.29, i * 0.487, Math.sin(l) * n * 0.451, l, () =>
      grassTuft(t, o, n * 0.21, r || 7501902),
    );
  }
  for (let o = 0; o < 7; o++) {
    let l = (o * TAU) / 7,
      d = n * (0.16 + e() * 0.26);
    t.atPoint(Math.cos(l) * n * 0.73, -1, Math.sin(l) * n * 0.76, l, () => {
      boulder(
        t,
        e,
        d,
        i * (0.14 + 0.42 * e()),
        d * 0.93,
        shadeColor(s, 0.82 + e() * 0.32),
        r && e() < 0.46 ? r : 0,
        a,
      );
    });
  }
}

export function mountainRow(t, e, n, i, r, a = !1) {
  for (let s = -7; s <= 7; s++) {
    let o = s * 243 + e() * 97,
      l = r * (0.48 + e() * 0.62);
    t.atPoint(o, i, n + e() * 138, e() * TAU, () => {
      let d = a ? 6517383 : 5857129;
      boulder(t, e, 351, l, 257, d);
      for (let c = 0; c < 5; c++) {
        let h = 0.7 + e() * 3,
          u = 150 + e() * 159;
        t.atPoint(Math.cos(h) * u, 0, Math.sin(h) * u, h, () =>
          boulder(t, e, 122, l * (0.35 + e() * 0.48), 157, shadeColor(d, 0.84 + e() * 0.32)),
        );
      }
    });
  }
}

export function stoneWall(t, e, n, i, r, a, s = WALL_STONE, o = 0.94) {
  let l = i / r,
    d = Math.max(2, Math.round(n / (l * 2.08)));
  t.block(0, i * 0.5, 0, n - 0.4, i - 0.7, a - 1.7, shadeColor(s, 0.49), STONE);
  for (let c = 0; c < r; c++) {
    let h = -n * 0.5;
    for (let u = 0; u < d + (c % 2); u++) {
      let f =
        u === d - 1 + (c % 2) ? n * 0.5 : n * ((u + 1 - (c % 2) * 0.5 + e() * 0.27 - 0.14) / d - 0.5);
      (t.block(
        0.5 * (h + f),
        l * (c + 0.5),
        e() * 0.56,
        f - h - 0.29,
        l - 0.32,
        a + e() * 0.78,
        shadeColor(s, 0.76 + e() * 0.35),
        STONE,
        o,
      ),
        (h = f));
    }
  }
}

export function ruinWall(t, e) {
  (stoneWall(t, e, 57, 22, 3, 15, 10918019),
    t.atPoint(-19, 21, 0, 0, () => stoneWall(t, e, 19, 17, 2, 15, 9997696)),
    t.atPoint(15, 21, 0, 0, () => stoneWall(t, e, 27, 8, 1, 15)),
    t.atPoint(-22, 0, 13, TAU * 0.25, () => stoneWall(t, e, 22, 16, 2, 12)));
  for (let n = 0; n < 6; n++)
    t.at(place(e() * 29 - 9, 2, 11 + e() * 15, e() * 2, e() * 0.41, -e() * 0.31), () =>
      t.block(0, 0, 0, 8 + e() * 7, 6, 8, shadeColor(WALL_STONE, 0.64 + e() * 0.32), STONE, 1.3),
    );
}

export function gateway(t, e, n, i, r) {
  let a = n * 0.5;
  for (let s of [-1, 1])
    (t.atPoint(s * (a + 5), 0, 0, 0, () => stoneWall(t, e, 12, i, 6, r, WALL_STONE)),
      t.block(s * (a + 5), i - 1, 0, 16, 5, r + 4, 12496013, STONE, 0.8));
  for (let s = 0; s < 13; s++) {
    let o = ((s + 0.5) * Math.PI) / 13;
    t.at(place(0, i, 0, 0, 0, o), () =>
      t.block(
        a + 5,
        0,
        0,
        s === 6 ? 17 : 12,
        ((a + 4.4) * Math.PI) / 13 - 0.23,
        r + (s === 6 ? 4 : 1),
        shadeColor(WALL_STONE, 0.81 + e() * 0.3),
        STONE,
        0.85,
      ),
    );
  }
}

export function woodDoor(t, e, n = !1) {
  t.block(0, 17, 0, 18, 34, 1.5, 2627875);
  for (let i = -2; i <= 2; i++)
    t.block(
      i * 3.37,
      16.4,
      1.1,
      3.19,
      32,
      1.3,
      n ? 16748593 : shadeColor(7684904, 0.89 + ((i + 2) % 3) * 0.12),
      n ? GLOW : WOOD,
      0.34,
    );
  for (let i of [-1, 1])
    (t.block(i * 10.1, 17, 1, 3.6, 34, 4, TIMBER, WOOD, 0.61),
      t.block(0, 17 + i * 10, 2.1, 17.7, 2.14, 1, IRON, METAL, 0.32),
      t.block(0, 18 + i * 3, 1.84, 17, 1.61, 0.4, PLANK, WOOD));
  (t.oval(5, 16, 3, 1.2, 1.6, 1.2, GOLD, BRASS, 6), t.block(0, 35, 1, 25, 4.6, 5, 7956569, STONE, 0.71));
  for (let i = 0; i < 2; i++) t.block(0, -i * 2.5, 3 + i * 6, 28 + 2 * i, 4, 8, 11312260, STONE, 0.82);
  n && e.at(t, 0, 16, 6, 'window');
}

export function litWindow(t, e, n, i = !1) {
  if (
    (t.block(0, 0, 0, 13, 17, 1.95, TIMBER, WOOD, 0.55),
    t.block(0, 0, 1.08, 10.4, 14.2, 0.91, n ? 16752695 : 2631476, n ? GLOW : STONE),
    n && e.at(t, 0, 0, 4.4, 'window'),
    t.block(0, 0, 1.97, 1.38, 14, 0.8, TIMBER, WOOD),
    t.block(0, 1, 1.97, 11, 1.12, 0.8, TIMBER, WOOD),
    t.block(0, -9, 1, 17.6, 2.3, 4.8, 11773067, STONE, 0.34),
    i)
  )
    for (let r of [-1, 1]) {
      t.block(r * 9.5, 0, 0.81, 5.5, 16, 1.4, 3363655, WOOD, 0.54);
      for (let a = 0; a < 2; a++) t.block(r * 9.5, -5 + a * 9, 1.6, 5.8, 1, 0.5, IRON, METAL);
    }
}

export function tiledRoof(t, e, n, i, r, a, s = ROOF_RED, o = 1) {
  let l = Math.atan2(r, i * 0.5),
    d = Math.hypot(r, 0.5 * i);
  for (let c of [-1, 1])
    t.at(place(0, a + r * 0.5, i * 0.25 * c, 0, c * l), () => {
      t.block(0, 0, 0, n, 4.5, d + 3, TIMBER, WOOD, 1.4);
      for (let b of [-1, 1]) t.block(b * (n * 0.5 - 1.6), 0, 0, 4.4, 6, d + 4, PLANK, WOOD, 0.81);
      t.block(0, 0.7, c * d * 0.5, n + 3, 4.4, 3.4, TIMBER, WOOD, 0.66);
      let h = o ? Math.max(4, Math.round(d / 10)) : 4,
        u = o ? Math.round(n / 9.1) : 1,
        f = d / h,
        g = n / u;
      for (let b = 0; b < h; b++) {
        let p = -c * (d * 0.5 - (b + 0.5) * f);
        for (let m = 0; m < u; m++)
          t.at(place(-n * 0.5 + g * (m + 0.5), 2.87, p, 0, c * 0.129), () => {
            let M = shadeColor(s, 0.73 + e() * 0.42);
            (t.block(0, 0, 0, g - 0.23, 2.04, f + 1.49, M, TILE, o ? 0.54 : 0),
              o &&
                s === ROOF_RED &&
                t.rod(
                  [g * 0.47, 0.73, -f * 0.51],
                  [g * 0.47, 0.73, f * 0.51],
                  1.29,
                  shadeColor(M, 1.13),
                  TILE,
                  1.37,
                  5,
                ));
          });
      }
    });
  for (let c = 0; c < 8; c++)
    t.rod(
      [-n * 0.51 + (c * n) / 8, a + r + 3.43, 0],
      [-n * 0.51 + ((c + 1) * n) / 8, a + r + 3.43, 0],
      3.96,
      shadeColor(s, 1.09 + e() * 0.12),
      TILE,
      3.36,
    );
}

export function cottage(t, e, n, i = ROOF_RED, r = 1) {
  t.block(0, 45 / 2 - 5, 0, 80, 54, 57, 11247241, STONE, 2);
  for (let l = 0; l < 4; l++) {
    let d = l % 2 ? 57 : 80;
    t.at(place(0, 0, 0, l * TAU * 0.25), () =>
      t.atPoint(0, -4, (l % 2 ? 80 : 57) / 2 - 1.27, 0, () => {
        if (
          (r ? stoneWall(t, n, d, 49, 7, 4, WALL_STONE, 0.73) : t.block(0, 12, 0, d, 13, 5.5, 9602936, STONE, 1),
          t.block(0, 47, 0, d + 1, 4, 5.7, TIMBER, WOOD, 0.62),
          l % 2)
        ) {
          if ((t.tri([-28.5, 47, 1], [28.5, 47, 1], [0, 75, 1], 10192236, STONE), r)) {
            t.block(0, 56, 1, 3, 15, 3, PLANK, WOOD);
            for (let h = 0; h < 4; h++) t.block(0, 49.7 + h * 5.2, 1, 45 - h * 10, 5, 1.3, 8867889, WOOD);
          }
          t.atPoint(0, 28, 2, 0, () => litWindow(t, e, n() > 0.25, r === 1));
        } else if (!l) {
          t.atPoint(0, 5, 2.3, 0, () => woodDoor(t, e));
          for (let c of [-1, 1]) t.atPoint(c * 25, 28, 2, 0, () => litWindow(t, e, !0));
          if (r) {
            t.at(place(0, 44, 8, 0, 0.24), () => t.block(0, 0, 0, 36, 3.5, 17, PLANK, WOOD, 0.72));
            for (let c of [-1, 1]) t.block(c * 15, 22, 13, 2.56, 42, 2.56, TIMBER, WOOD);
            lantern(t, -13, 31, 8.8, e, 0.76);
          }
        }
      }),
    );
  }
  (tiledRoof(t, n, 96, 75, 34, 44, i, r),
    t.atPoint(24, 56, -8, 0, () => {
      (r ? stoneWall(t, n, 11, 39, 6, 11, 12034701, 0.57) : t.block(0, 19, 0, 11, 38, 11, 11178623, STONE, 0.61),
        t.block(0, 39, 0, 14, 3.4, 14, 8744033, STONE, 0.93),
        t.block(0, 41, 0, 8, 1, 8, 4469809),
        e.at(t, 0, 40, 0, 'smoke', 0.71));
    }),
    r &&
      (t.atPoint(-34, 0, 40, 0.41, () => barrel(t, 18)),
      t.atPoint(32, 0, 36, 0.14, () => crate(t, 12)),
      t.block(0, 0, 50, 32, 3.6, 9, 11708051, STONE, 0.97),
      t.block(0, -1, 58, 39, 3.6, 9, 10917765, STONE, 1)));
}

export function stoneTower(t, e, n, i = !1, r = !0) {
  t.cone(0, -9, 0, 40, 99, 33, 6838608, STONE, 14);
  let l = (d, c, h, u, f, g) => {
    t.at(place(0, 0, 0, c), () => t.block(0, d, u, (TAU * u) / 14 - 1, h - 0.33, f, g, STONE, 1.15));
  };
  for (let d = 0; d < 11; d++)
    for (let c = 0; c < 14; c++) {
      let h = (TAU * (c + (d % 2) * 0.5)) / 14;
      (!r && d % 2) ||
        l(d * 9 + 2.5, h, r ? 9 : 17.7, 38 - d * 0.51, 9, shadeColor(10787464, 0.76 + n() * 0.36));
    }
  t.cone(0, -5, 0, 45, 13, 43, 8746856, STONE, 14);
  for (let d of [44, 82]) t.cone(0, d, 0, 42 - d * 0.03, 4, 42 - d * 0.03, 11510410, STONE, 14);
  t.atPoint(0, 1, 42, 0, () => woodDoor(t, e, !0));
  for (let d = 0; d < 8; d++)
    t.at(place(0, 0, 0, (d * TAU) / 8), () =>
      t.atPoint(0, 64, 37.6, 0, () => {
        d % 2 === 0 ? litWindow(t, e, !0) : t.block(0, 0, 0, 4, 16, 4, 3483434);
      }),
    );
  if (
    (t.cone(0, 88, 0, 39, 8, 43, 10983812, STONE, 14), t.cone(0, 96, 0, 42, 3, 42, 7034184, WOOD, 14), i)
  ) {
    for (let d = 0; d < 6; d++)
      t.cone(
        0,
        96 + d * 9,
        0,
        48 - d * 7.42,
        11,
        39.5 - d * 7.42,
        shadeColor(8401445, 0.86 + n() * 0.29),
        TILE,
        14,
      );
    t.cone(0, 146, 0, 4, 12, 0, GOLD, BRASS);
  } else {
    for (let d = 0; d < 14; d++) l(104, (d * TAU) / 14, 15, 37, 10, shadeColor(WALL_STONE, 0.78 + n() * 0.32));
    t.atPoint(-8, 98, 0, 0.16, () => flagPole(t, 64));
  }
}

export function tent(t, e) {
  let n = [-40, 0, 33],
    i = [40, 0, 33],
    r = [0, 48, 33];
  for (let a of [-1, 1]) {
    let s = a > 0 ? i : n;
    (t.face(s, [s[0], 0, -33], [0, 48, -33], r, a > 0 ? 12232054 : 14537131, CLOTH, [0.79 * a, 0.6, 0]),
      t.tri([a * 13, 0, 33], s, r, 13284237, CLOTH, [0, 0, 1]),
      t.rod([0, 47, a * 33], [0, 0, a * 33], 1.42, TIMBER));
    for (let o of [-1, 1]) t.rod([a * 22, 24, o * 32], [a * 47, 0, o * 38], 0.6, 9532757);
  }
  (t.tri([-40, 0, -33], [0, 48, -33], [40, 0, -33], 10254170, CLOTH),
    t.rod([0, 48, -38], [0, 48, 38], 2.3, TIMBER),
    lantern(t, -12, 11, 38, e, 0.88),
    t.atPoint(20, 1, 39, -0.14, () => crate(t)));
}

export const WALL_STONE = 12497819;
export const ROOF_SLATE = 5267304;
export const ROOF_RED = 11946020;
