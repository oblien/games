// Houses, roofs, windows, fences, bridge, haystack, fountain, paving and yard props of the original village.
// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import { FINISH, MeshBuilder, PALETTE, PI, TAU, lcg, lerp, mixColor, pick, tint } from './kit.js';
import { addBroadleaf, addFern, addFir, addFlower, addRock, addTuft } from './nature.js';
import { BRIDGE_Z, riverX, roadZ } from './original-valley.js'; // only addBridge and buildVillageBackdrop use the old geography

export const FLAG_COLOURS = ['#ac3923', '#096650', '#495582', '#df8931', '#704748', '#3e6e88'];

export const IRON = 4276292;

export const BRASS = 11758642;

export const STAVE = 7422501;

export const SIDES = [-1, 1];

export function addLantern(t, e, i, n, a = 1) {
  let r = new MeshBuilder();
  r.finish = FINISH.lamp;
  r.lathe(
    [
      [-0.168, 0.118],
      [-0.097, 0.151],
      [0.128, 0.127],
      [0.171, 0.099],
    ],
    16760388,
    8,
  );
  r.finish = FINISH.iron;
  r.lathe(
    [
      [-0.235, 0.136],
      [-0.211, 0.188],
      [-0.155, 0.163],
      [-0.135, 0.13],
    ],
    [IRON, BRASS, IRON],
    8,
  );
  r.lathe(
    [
      [0.141, 0.152],
      [0.174, 0.209],
      [0.202, 0.183],
      [0.278, 0.084],
      [0.332, 0.082],
    ],
    [IRON, BRASS, 8145196, IRON],
    8,
  );
  for (let o = 0; o < 4; o++) {
    let d = (TAU * (o + 0.5)) / 4,
      c = 0.148 * Math.sin(d),
      l = 0.148 * Math.cos(d);
    r.rod([c, -0.18, l], [c * 0.91, 0.182, l * 0.91], 0.015, 0.016, IRON, 5);
  }
  let s = [];
  for (let o = 0; o < 7; o++)
    s.push([0.087 * Math.cos((o * TAU) / 12), 0.328 + 0.115 * Math.sin((o * TAU) / 12), 0]);
  r.line(s, 0.014, IRON, 4);
  t.stamp(r, e, i, n, 0.13, a);
}

export function addBarrel(t, e, i, n, a = 1, r = false) {
  let s = new MeshBuilder(),
    o = lcg(12481);
  s.finish = FINISH.post;
  let d = 12,
    c = (h, f) => s.ring(h, f, f, 0, 0, 0, d),
    l = [c(0, 0.247), c(0.164, 0.282), c(0.375, 0.3), c(0.581, 0.278), c(0.72, 0.247)];
  s.surface(l, (h, f, m) => tint(10704677, Math.sin(f * 1.81) * 0.103 + (h + Number(m) - 2) * 0.041));
  for (let h = 0; h < d; h++)
    for (let f = 1; f < l.length; f++) {
      let m = l[f - 1][h],
        g = l[f][h],
        b = (p, u) => [p[0] * 1.007 + u * p[2], p[1], p[2] * 1.007 - u * p[0]];
      s.quad(b(m, -0.017), b(m, 0.017), b(g, 0.017), b(g, -0.017), 5320480);
    }
  if (((s.finish = FINISH.plank), s.cap(l[4], r ? 3418148 : 12815437), !r))
    for (let h = -2; h <= 2; h++) {
      let f = h * 0.079,
        m = Math.sqrt(0.235 ** 2 - f ** 2);
      s.box(0, 0.726, f, 2 * m, 0.012, 0.064, tint(11629884, o() * 0.21));
    }
  s.finish = FINISH.iron;
  for (let [h, f] of [
      [0.058, 0.269],
      [0.184, 0.294],
      [0.543, 0.296],
      [0.69, 0.262],
    ]) {
    s.join(c(h - 0.026, f), c(h + 0.026, f), IRON, 7561806);
    s.join(c(h + 0.026, f), c(h + 0.026, 0.241), 6640704);
    if (h === 0.69) {
      s.join(c(h + 0.026, 0.241), c(h - 0.023, 0.241), IRON);
    }
  }
  t.stamp(s, e, i, n, e * 0.73, a);
}

export function addBridge(t, e) {
  let i = riverX(BRIDGE_Z),
    n = (s, o, d = 0) => [s + i, 0.142 + 0.25 * Math.cos(s * 0.384) + d, o + BRIDGE_Z],
    a = lcg(23842),
    r = t.finish;
  for (let s = 0; s < 27; s++) {
    let o = (s - 13) * 0.335,
      d = tint(10116914, e.rand() * 0.26 - 0.123);
    t.finish = FINISH.crossbeam;
    t.box(
      ...n(o, 0),
      0.317 + a() * 0.014,
      0.141,
      2.64 + a() * 0.143,
      d,
      (a() - 0.5) * 0.007,
      e.winter ? PALETTE.bone : tint(d, 0.13),
      tint(d, -0.17),
    );
    t.finish = FINISH.iron;
    for (let c of SIDES) {
      let l = n(o, c * (0.958 + a() * 0.04), 0.067);
      t.rod(l, [l[0], l[1] + 0.014, l[2]], 0.029, 0.025, IRON, 6);
    }
  }
  for (let s of SIDES) {
    t.finish = FINISH.limestone;
    for (let o = 0; o < 3; o++)
      for (let d = 0; d < 4; d++) {
        let c = pick([8483689, 9338990, 9995636, 6904656], a);
        t.box(
          i + 3.61 * s,
          -0.94 + 0.351 * o,
          BRIDGE_Z + (d - 1.5) * 0.827 + ((o % 2) - 0.5) * 0.16,
          1.097,
          0.343,
          0.813,
          tint(c, (o - 2) * 0.17),
          a() * 0.056,
          tint(c, 0.25),
        );
      }
    t.finish = FINISH.crossbeam;
    t.rod(n(s * 1.422, -1.28, -0.32), n(s * 1.422, 1.28, -0.32), 0.146, 0.141, STAVE, 7, PALETTE.cut);
    e.hits.push({ x: i, z: BRIDGE_Z + s * 1.214, rx: 4.343, rz: 0.084, y: 1.48, box: true });
    for (let o = 0; o <= 6; o++) {
      let d = (o - 3) * 1.422,
        c = s * 1.214,
        l = o === 0 || o === 6,
        h = l ? 0.269 : 0.187,
        f = n(d, c);
      t.finish = FINISH.post;
      t.box(...n(d, c, 0.083), h, l ? 2.41 : 2.121, h, STAVE, (a() - 0.5) * 0.076, PALETTE.cut);
      t.finish = FINISH.iron;
      for (let b of [l ? 1.183 : 1.039, 0.154])
        t.box(...n(d, c, b), h + 0.018, 0.078, h + 0.018, IRON, 0, 6904387);
      if (
        (l &&
          (t.rod(n(d, c, 1.268), n(d, c, 1.344), 0.21, 0.16, 8602406, 8, PALETTE.cut),
            addLantern(t, f[0], f[1] + 1.566, f[2], 1.032)),
          !o)
      )
        continue;
      let m = d - 1.422;
      if (
        ((t.finish = FINISH.plank),
          t.rod(n(m, c * 0.802, -0.197), n(d, c * 0.802, -0.197), 0.175, 0.174, 5779484, 6),
          t.rod(n(m, c, 1.007), n(d, c, 1.007), 0.075, 0.073, e.winter ? 13552837 : 11627575, 7),
          o > 1 && o < 6)
      ) {
        let b = o % 2 ? m : d,
          p = o % 2 ? d : m;
        t.rod(n(b, c * 0.97, -0.925), n(p, c * 0.97, -0.159), 0.09, 0.098, STAVE, 6);
      }
      t.finish = FINISH.plain;
      let g = [];
      for (let b = 0; b <= 5; b++) {
        let p = b / 5;
        g.push(n(lerp(m, d, p), c, 0.585 - p * (1 - p) * 0.52));
      }
      t.line(g, 0.037, 12816984, 5);
      for (let b = 0; b < 3; b++) {
        let p = 0.542 + b * 0.039;
        t.rod(n(d, c, p), n(d, c, p + 0.032), h * 0.757, h * 0.77, 12223563, 8);
      }
    }
  }
  t.finish = r;
}

export const DARK = 2502699;

export const BEAM = 6763290;

export const SHADOW = 3614238;

export const LIGHT = 15970100;

export const SOOT = 2961192;

export const HOUSE_KINDS = ['home', 'hut', 'barn', 'dairy', 'sawmill'];

export const STONES = [13218440, 11639155, 9930353, 10061672, 14141606, 12957081];

export function addFence(t, e, i, n, a, r, s = 0.88, o = 0) {
  let d = lcg(981),
    c = t.finish;
  t.finish = FINISH.post;
  for (let l = 0; l <= r; l++) {
    let h = l / r,
      f = s * (d() * 0.18 + 0.94);
    t.box(
      lerp(e, n, h),
      o + f * 0.45 - 0.046,
      lerp(i, a, h),
      0.139,
      f + 0.17,
      0.156,
      l % 2 ? BEAM : 8734497,
      d() * 0.236,
      PALETTE.cut,
    );
  }
  t.finish = Math.abs(e - n) > Math.abs(i - a) ? FINISH.plank : FINISH.crossbeam;
  for (let l of [0.34, 0.79])
    t.rod([e, o + l * s, i], [n, o + l * s, a], 0.067, 0.068, 10508840, 5, PALETTE.cut);
  t.finish = c;
}

export function addRoof(t, e, i, n, a, r, s, o = false, d = false) {
  let c = e.rand,
    l = t.finish,
    h = o ? 1 : 6,
    f = o ? 7 : Math.min(15, Math.floor(n * 8.25)),
    m = (2 * n) / f;
  for (let b of SIDES) {
    let p = b * i,
      u = (v, M, S = 0) => [v * p, lerp(r, a, v) + S, M];
    t.finish = FINISH.plank;
    t.quad(u(0, -n), u(1, -n), u(1, n), u(0, n), 4270112);
    t.finish = d ? FINISH.limestone : s ? FINISH.tile : FINISH.plank;
    for (let v = 0; v < f; v++) {
      let M = tint(d ? 4937829 : s ? 11289892 : 8079661, c() * 0.168 - 0.092),
        S = c() * 0.018;
      for (let T = 0; T < h; T++) {
        let P = o ? M : tint(M, c() * 0.248 - 0.13),
          y = e.winter ? mixColor(13097449, 16774630, 0.5 + Math.sin(v * 4.86 + T * 0.7) * 0.26) : P,
          I = T % 2 ? -0.44 : 0,
          E = v === f - 1,
          A = Math.max(-n, -n + (v + I) * m) + 0.006,
          _ = E ? n - 0.003 : -n + (v + 1 + I) * m - 0.007,
          $ = (T + 1) / h + (o ? S : S * 0.44 + c() * 0.011),
          k = T / h,
          J = $ - 0.012,
          F = 0.092 + (e.winter ? 0.029 : 0),
          j = lerp(A, _, 0.43 + 0.07 * Math.sin(v * 5.3)),
          Z = u(k, j, 0.052),
          X = u(J, j, F + (s ? 0.029 : 0.013)),
          O = u(J, A, F - 0.014),
          q = u(J, _, F - 0.009),
          oe = tint(y, -0.32);
        t.quad(u(k, A, 0.029), Z, X, O, oe, tint(y, -0.094), tint(y, 0.15), y);
        t.quad(Z, u(k, _, 0.03), q, X, oe, oe, tint(y, -0.1), y);
        let Pe = u($, j, F),
          je = u($, A + 0.008, F - 0.03),
          We = u($, _ - 0.012, F - 0.032),
          ze = tint(y, 0.25);
        t.quad(O, X, Pe, je, y, ze, ze, y);
        t.quad(X, q, We, Pe, ze, y, y, ze);
        t.quad(je, Pe, u($, j, 0), u($, A, 0), oe, oe, SHADOW, SHADOW);
        t.quad(Pe, We, u($, _, 0), u($, j, 0), oe, oe, SHADOW, SHADOW);
        if (!(o)) {
          t.quad(u(k, A, 0.031), O, je, u($, A, 0), SHADOW, oe, oe, SHADOW);
          t.quad(u(k, _, 0.03), q, We, u($, _, 0), SHADOW, oe, oe, SHADOW);
        }
      }
    }
    t.finish = FINISH.crossbeam;
    t.rod(u(1, -n - 0.08, -0.043), u(1, n + 0.08, -0.043), 0.101, 0.099, 6763027, 7, PALETTE.cut);
    t.finish = FINISH.plank;
    for (let v of SIDES) {
      let M = v * (n + 0.022);
      if (
        (t.rod(u(0, M, 0.077), u(1.053, M, 0.061), 0.114, 0.104, 10376229, 7, PALETTE.cut),
          t.rod(u(0, M, -0.071), u(1.038, M, -0.067), 0.079, 0.071, 5777688, 5),
          !o)
      ) {
        t.finish = FINISH.iron;
        for (let S of [0.13, 0.91])
          t.rod(u(S, M, 0.069), u(S, M + v * 0.132, 0.069), 0.032, 0.028, DARK, 6);
        t.finish = FINISH.plank;
      }
    }
    if (!o)
      for (let v = 0; v < 7; v++) {
        let M = (n * (v - 3)) / 3.41;
        t.rod(u(0.755, M, -0.123), u(1.027, M, -0.117), 0.091, 0.073, BEAM, 5, PALETTE.cut);
      }
  }
  t.finish = d ? FINISH.limestone : s ? FINISH.tile : FINISH.crossbeam;
  let g = o ? 1 : Math.round(n * 4);
  for (let b = 0; b < g; b++) {
    let p = -n - 0.11 + ((2 * n + 0.22) * b) / g;
    t.rod(
      [0, r + 0.078, p],
      [0, r + 0.078, p + (2 * n + 0.22) / g + 0.011],
      0.159,
      0.132,
      e.winter ? 16774636 : tint(d ? 8091504 : s ? 10501659 : 7947050, Math.sin(b * 3.71) * 0.11),
      9,
      7353628,
    );
  }
  t.finish = l;
}

export function addWindow(t, e, i, n, a, r = false) {
  let s = new MeshBuilder();
  s.box(0, 0, 0, 0.667, 0.786, 0.112, BEAM);
  s.finish = FINISH.lamp;
  s.box(0, 0, 0.067, 0.537, 0.628, 0.055, 16757813);
  s.finish = FINISH.post;
  s.box(0, 0, 0.099, 0.063, 0.656, 0.051, SHADOW);
  s.box(0, 0, 0.103, 0.57, 0.058, 0.049, SHADOW);
  s.box(0, -0.41, 0.073, 0.824, 0.104, 0.197, BEAM, 0, PALETTE.cut);
  for (let o of SIDES) {
    for (let d = -1; d <= 1; d++)
      s.box(o * 0.494 + d * 0.088, 0.032, 0.044, 0.083, 0.694, 0.071, tint(2581842, d * 0.09));
    for (let d of [-0.23, 0.27]) s.box(o * 0.494, d, 0.084, 0.262, 0.064, 0.027, 1454379);
  }
  if (r) {
    s.finish = FINISH.plank;
    s.box(0, -0.411, 0.214, 1.072, 0.164, 0.214, 9323553, 0, 4273179);
    s.box(0, -0.373, 0.329, 1.11, 0.048, 0.044, 12284722);
    s.finish = FINISH.plain;
    let o = lcg(Math.floor(Math.abs(e) * 4319 + i * 319));
    for (let d = 0; d < 10; d++) {
      let c = (d - 4.5) * 0.102,
        l = o() * 0.122;
      addFern(s, c, -0.338, 0.267, 0.125 + l * 0.49, d % 2 ? 6525489 : 3499571, 5);
      s.oval(
        c,
        -0.251 + l,
        0.278 + o() * 0.041,
        0.06,
        0.055,
        0.071,
        pick([14690842, 16742484, 16704175], o),
        6,
        3,
        0.12,
      );
    }
  }
  t.stamp(s, e, i, n, a);
}

export function addHouse(t, e, i = 'home', n = 1, a = false) {
  let { winter: r, rand: s } = e,
  o = i === 'barn',
    d = i === 'home',
    c = i === 'dairy',
    l = i === 'sawmill',
    h = o ? 2.394 : d ? 2.35 : 1.9,
    f = l ? 1.72 : d || o ? 1.83 : 1.612,
    m = d ? 1.68 : 1.544,
    g = h + (d ? 1.96 : o ? 1.67 : 1.71),
    b = t.finish;
  if (
    ((t.finish = FINISH.limestone),
      t.box(0, (h - 0.43) / 2, 0, f * 2, h + 0.427, m * 2, o || l ? BEAM : 7825239),
      t.box(0, 0.044, 0, f * 2 + 0.21, 0.44, m * 2 + 0.214, 5524801, 0, 9272675),
      !a)
  )
    for (let M of SIDES)
      if (o || l)
        for (let S = 0; S < 11; S++) {
          t.finish = FINISH.plank;
          let T = ((S + 0.44) * h) / 11;
          t.rod(
            [-f - 0.184, T, m * M],
            [f + 0.184, T, m * M],
            0.123,
            0.125,
            tint(9191710, s() * 0.21),
            7,
            PALETTE.cut,
          );
          t.finish = FINISH.crossbeam;
          t.rod(
            [f * M, T, -m - 0.183],
            [f * M, T, m + 0.183],
            0.127,
            0.129,
            tint(7811350, s() * 0.19),
            7,
            PALETTE.cut,
          );
        }
  else {
    let S = d ? 7 : 5;
    for (let T = 0; T < S; T++)
      for (let P = 0; P < 2; P++) {
        let y = P ? m : f,
          I = h / S,
          E = -y - 0.017;
        for (; E < y - 0.04;) {
          let A = Math.min(y + 0.013, E + 0.346 + s() * 0.653),
            _ = (A + E) / 2,
            $ = Math.max(0.041, A - E - 0.026),
            k = tint(pick(STONES, s), T === 0 ? -0.28 : -s() * 0.094);
          t.box(
            P ? (f - 0.025) * M : _,
            (T + 0.5) * I,
            P ? _ : (m - 0.023) * M,
            P ? 0.19 : $,
            I - 0.028,
            P ? $ : 0.18,
            k,
            0,
            tint(k, 0.19),
          );
          E = A;
        }
      }
  }
  t.finish = FINISH.plank;
  for (let M of SIDES) {
    let S = m * M;
    t.tri([-f, h - 0.05, S], [f, h - 0.05, S], [0, g + 0.021, S], 7485460);
    for (let T = 0; T < (a ? 2 : 7); T++) {
      let P = a ? 2 : 7,
        y = T / P,
        I = (m + 0.024) * M;
      t.quad(
        [-f * (1 - y), lerp(h, g, y), I],
        [f * (1 - y), lerp(h, g, y), I],
        [f * (1 - y - 1 / P), lerp(h, g, y + 1 / P) - 0.012, I],
        [-f * (1 - y - 1 / P), lerp(h, g, y + 1 / P) - 0.012, I],
        tint(12940855, s() * 0.25 - 0.14),
      );
    }
    if (
      (t.box(0, h + 0.52, (m + 0.052) * M, 0.594, 0.552, 0.081, 3614490),
        t.box(0, h + 0.52, (m + 0.099) * M, 0.426, 0.417, 0.047, 1844774),
        t.box(0, h + 0.52, (m + 0.136) * M, 0.056, 0.424, 0.043, 10048284),
        t.box(0, h, (m + 0.11) * M, f * 2 + 0.34, 0.18, 0.152, BEAM, 0, PALETTE.cut),
        !a)
    ) {
      let T = (m + 0.102) * M;
      t.box(0, h + 0.243, T, 0.775, 0.087, 0.199, 5580825, 0, PALETTE.cut);
      for (let P of SIDES) {
        t.rod([P * f * 0.89, h + 0.057, T], [P * 0.225, g - 0.181, T], 0.074, 0.067, 7551262, 6);
        t.rod([P * 0.922, h + 0.074, T], [P * 0.423, h + 0.547, T], 0.063, 0.051, BEAM, 6);
      }
      if (o) {
        t.finish = FINISH.plank;
        t.rod([0, h + 0.827, T], [0, h + 0.827, T + M * 0.76], 0.083, 0.083, 6632991, 6, PALETTE.cut);
        t.finish = FINISH.iron;
        t.rod([0, h + 0.803, T + M * 0.613], [0, h + 0.346, T + M * 0.613], 0.018, 0.023, DARK, 6);
        t.rod(
          [-0.064, h + 0.683, T + M * 0.621],
          [0.064, h + 0.683, T + M * 0.621],
          0.113,
          0.121,
          5522227,
          9,
          10448963,
        );
      } else {
        let P = (m + 0.112) * M;
        t.finish = FINISH.iron;
        t.rod([0, h + 1.052, P], [0, h + 1.052, P + 0.042 * M], 0.155, 0.133, 7484449, 10, 12946502);
        t.rod(
          [0, h + 1.052, P + 0.041 * M],
          [0, h + 1.052, P + 0.051 * M],
          0.082,
          0.082,
          8009245,
          8,
        );
      }
      t.finish = FINISH.plank;
    }
  }
  addRoof(t, e, f + 0.302, m + 0.33, h - 0.146, g + 0.176, d || l, a, c);
  let p = d ? -0.551 : 0,
    u = m + 0.104,
    v = o ? 1.97 : 1.08;
  t.finish = FINISH.post;
  t.box(p, 0.878, u, v, 1.827, 0.124, SOOT);
  for (let M = 0; M < 6; M++) {
    let S = v / 6;
    t.box(
      p + v * -0.5 + S * (M + 0.5),
      0.862,
      u + 0.097,
      S - 0.015,
      1.72,
      0.081,
      tint(o ? 9979680 : 5521710, s() * 0.17),
    );
  }
  for (let M of SIDES) {
    t.box(p + M * (v * 0.5 + 0.041), 0.899, u + 0.061, 0.139, 1.882, 0.179, BEAM);
    t.finish = FINISH.iron;
    t.box(p, 0.946 + 0.606 * M, u + 0.156, v, 0.079, 0.05, DARK);
    for (let S of SIDES)
      t.rod(
        [p + S * v * 0.42, 0.946 + 0.606 * M, u + 0.159],
        [p + S * v * 0.42, 0.946 + 0.606 * M, u + 0.207],
        0.026,
        0.021,
        13210965,
        6,
      );
    t.finish = FINISH.post;
    if (o) {
      t.rod([M * 0.021, 0.234, u + 0.184], [M * 0.878, 1.472, u + 0.184], 0.069, 0.069, PALETTE.cut, 5);
    }
    if (!(a)) {
      addWindow(t, (f + 0.065) * M, 1.239, -0.704, M * PI * 0.5, !r && !o);
      if (d || o) {
        addWindow(t, (f + 0.065) * M, 1.239, 0.761, M * PI * 0.5);
      }
    }
  }
  if (
    ((t.finish = FINISH.plank),
      t.box(p, 1.851, u + 0.088, v + 0.432, 0.147, 0.246, 6893589, 0, PALETTE.cut),
      (t.finish = FINISH.iron),
      t.oval(p + 0.266, 0.851, u + 0.184, 0.042, 0.042, 0.052, PALETTE.gold, 5, 3),
      (t.finish = FINISH.limestone),
      t.box(p, 0.074, u + 0.261, v + 0.478, 0.191, 0.498, 10258022, 0, 12890509),
      d && addWindow(t, 0.771, 1.28, m + 0.086, 0, !r),
      !l && !o)
  ) {
    if ((t.box(0.826, g - 0.32, -0.722, 0.502, 1.836, 0.514, 8217422, 0, 11704434), !a))
      for (let M = 0; M < 7; M++)
        for (let S of SIDES) {
          let T = M % 2 === 0;
          t.box(
            0.826 + (T ? 0.143 * S : 0),
            g - 0.977 + M * 0.207,
            -0.722 + (T ? 0 : 0.143 * S),
            T ? 0.277 : 0.572,
            0.196,
            T ? 0.578 : 0.277,
            STONES[(M * 11 + S + 6) % 6],
          );
        }
    for (let M = 0; M < 4; M++)
      t.box(0.826, g - 0.801 + 0.369 * M, -0.722, 0.543, 0.064, 0.541, 7823434);
    t.box(0.826, g + 0.585, -0.722, 0.652, 0.171, 0.651, r ? 16708831 : 12955274, 0, 10125928);
    t.box(0.826, g + 0.676, -0.722, 0.396, 0.021, 0.382, 3155492);
  }
  if (c)
    for (let M = 0; M < 4; M++) {
      let S = (M < 2 ? -1 : 1) * (M % 2 ? 0.874 : 1.431);
      addBarrel(t, S, 0.034, u + 0.307, M % 2 === 0 ? 0.935 : 1.147);
    }
  if (((t.finish = FINISH.crossbeam), l))
    for (let M = 0; M < 9; M++) {
      let S = (M % 3) * 0.274 - 1.59,
        T = ((M / 3) | 0) * 0.255 + 0.152;
      t.rod([S, T, u - 0.11], [S, T, u + 0.676], 0.137, 0.144, BEAM, 7, PALETTE.cut);
    }
  if (n > 1 || d) {
    t.finish = FINISH.post;
    let M = 2.014;
    for (let S of SIDES) {
      t.rod(
        [S * 1.61, M - 0.48, m + 0.672],
        [S * 1.19, M - 0.09, m + 0.672],
        0.069,
        0.078,
        7748891,
        6,
      );
      t.box(S * 1.61, 0.155, m + 0.676, 0.271, 0.37, 0.29, 7563610, 0, 11709076);
    }
    for (let S of SIDES) t.box(S * 1.61, M * 0.5, m + 0.676, 0.111, M, 0.123, 6696214);
    t.finish = FINISH.crossbeam;
    for (let S = -6; S <= 6; S++)
      t.box(
        S * 0.277,
        M,
        m + 0.421,
        0.27,
        0.113,
        1.06 + 0.049 * Math.cos(S * 4.12),
        8142878,
        0,
        r ? PALETTE.bone : tint(9985065, Math.sin(S * 1.82) * 0.11),
      );
    t.finish = FINISH.plank;
    t.box(0, M - 0.07, m + 0.884, 3.69, 0.153, 0.138, BEAM);
    for (let S = -4; S <= 4; S++) t.box(S * 0.414, M - 0.091, m + 0.924, 0.067, 0.133, 0.163, PALETTE.cut);
  }
  if (!a) {
    let M = o ? -1.432 : p - v * 0.5 - 0.316;
    t.finish = FINISH.iron;
    t.rod([M, 1.856, u], [M, 1.856, u + 0.362], 0.029, 0.026, DARK);
    addLantern(t, M, 1.574, u + 0.311, 0.651);
  }
  if (((t.finish = b), n >= 3 || o)) {
    let M = new MeshBuilder();
    addHaystack(M, e, 0.573);
    t.stamp(M, 1.735, 0, 1.512);
  }
  if (!a) {
    addPaving(t, e, p, u + 0.432, v * 0.83, 0.628);
    let M = { ...e, rand: lcg(Math.floor(829 * f) + n * 87) };
    for (let S of SIDES)
      for (let T = 0; T < 12; T++) {
        let P = S * (f + 0.111 + M.rand() * 0.22),
          y = (M.rand() - 0.49) * m * 2;
        if (!(r)) {
          addFern(t, P, 0.014, y, 0.193 + M.rand() * 0.261, T % 2 ? e.moss : e.green, 8);
          if (T % 2 === 0) {
            addFlower(t, P, 0.018, y, 0.326 + M.rand() * 0.179, M, true);
          }
        }
        if (T % 3 === 0) {
          addRock(t, P, -0.079, y, 0.152, 0.224, 0.21, M);
        }
      }
  }
}

export function addHaystack(t, e, i = 1) {
  let n = new MeshBuilder();
  n.rod([0, -0.17, 0], [0, 2.99, 0], 0.082, 0.061, BEAM, 7, PALETTE.cut);
  n.lathe(
    [
      [-0.103, 0.964],
      [0.242, 1.269],
      [1.05, 1.101],
      [2.014, 0.612],
      [2.45, 0.209],
      [2.49, 0.04],
    ],
    [10180889, 12876566, 14981664, 16035625, 16303442],
    15,
    0.233,
  );
  for (let a = 0; a < 5; a++) {
    let r = 0.21 + a * 0.426,
      s = [1.274, 1.238, 1.156, 0.935, 0.701][a],
      o = n.ring(r + 0.376, s * 0.811, s * 0.811, 0, 0, 0.032 * a, 32),
      d = n.ring(r + 0.061, s, s, 0, 0, 0.032 * a, 32),
      c = n.ring(r - 0.12, s * 1.035, s * 1.035, 0, 0, 0.032 * a, 32);
    for (let l = 0; l < d.length; l++) {
      c[l][1] -= 0.141 * Math.sin(21 * l + a);
      d[l][1] += 0.066 * Math.sin(21 * l + a);
    }
    n.surface([c, d, o], (l, h, f) =>
      tint([11955239, 16170564, 14980393][l + Number(f)], Math.sin(h * 14 + a) * 0.11),
    );
  }
  for (let a = 0; a < 72; a++) {
    let r = e.rand() * 2.16 + 0.142,
      s = TAU * e.rand(),
      o = Math.min(1.28, 1.64 - 0.56 * r),
      d = (c, l) => [Math.cos(s + l) * (o - c * 0.398), r + c, Math.sin(s + l) * (o - c * 0.398)];
    n.tri(
      d(0.146, 0.04),
      d(-0.144, 0.014),
      d(-0.247, -0.042),
      pick([16301645, LIGHT, 12023332, 16175994], e.rand),
    );
  }
  if (e.winter) {
    n.lathe(
      [
        [1.89, 0.78],
        [2.546, 0.181],
      ],
      15922149,
      9,
    );
  }
  t.stamp(n, 0, 0, 0, 0, i);
}

export function addFountain(t, e) {
  let i = t.finish;
  t.finish = FINISH.limestone;
  t.rod([0, -0.28, 0], [0, 0.68, 0], 1.039, 1.06, 5851965, 14, 1593691);
  t.rod([0, 0.672, 0], [0, 0.691, 0], 0.97, 0.97, 2710365, 16, 2520950);
  for (let n = 0; n < 3; n++) {
    let a = n === 2 ? 13 : 12,
      r = n === 2 ? 0.084 : 0;
    for (let s = 0; s < a; s++) {
      let o = ((s + 0.47 * n) * TAU) / a,
        d = tint(pick(STONES, e.rand), (n - 1) * 0.125);
      t.box(
        Math.sin(o) * 1.089,
        0.147 + n * 0.292,
        Math.cos(o) * 1.089,
        6.83 / a - 0.012,
        0.282,
        0.299 + r,
        d,
        o,
        e.winter && n === 2 ? 16511198 : tint(d, 0.18),
        tint(d, -0.14),
      );
    }
  }
  for (let n of SIDES) {
    t.finish = FINISH.post;
    t.box(1.082 * n, 1.187, 0, 0.218, 2.437, 0.24, 6894616);
    t.finish = FINISH.iron;
    for (let a of [0.951, 1.921]) t.box(n * 1.082, a, 0, 0.236, 0.078, 0.262, DARK);
    t.finish = FINISH.plank;
    t.rod([n * 1.074, 1.965, 0], [n * 0.3, 2.85, 0], 0.085, 0.081, BEAM, 6);
  }
  t.rod([-1.317, 1.827, 0], [1.519, 1.827, 0], 0.101, 0.103, PALETTE.wood, 9, PALETTE.cut);
  t.finish = FINISH.iron;
  t.rod([1.487, 1.823, 0], [1.487, 1.376, 0], 0.051, 0.054, DARK);
  t.rod([1.463, 1.376, 0], [1.81, 1.376, 0], 0.064, 0.056, PALETTE.wood);
  t.finish = FINISH.plain;
  for (let n = -4; n <= 4; n++)
    t.rod(
      [n * 0.054, 1.827, 0],
      [n * 0.054 + 0.05, 1.827, 0],
      0.156,
      0.156,
      tint(13015391, Math.sin(n * 3.11) * 0.085),
      10,
    );
  t.rod([0, 1.374, 0.126], [0, 1.82, 0.126], 0.026, 0.023, 14002795, 6);
  addBarrel(t, 0, 0.812, 0.123, 0.592, true);
  for (let n of SIDES) t.rod([n * 0.147, 1.219, 0.125], [0, 1.41, 0.125], 0.019, 0.018, DARK, 5);
  addRoof(t, e, 1.438, 0.927, 2.188, 3.291, true);
  t.finish = i;
}

export function addPaving(t, e, i, n, a, r) {
  let s = lcg(4819 + Math.floor(413 * a)),
    o = t.finish;
  t.finish = FINISH.limestone;
  for (let d = 0; d < 22; d++) {
    let c = d * 2.4,
      l = Math.sqrt(d / 22),
      h = i + a * l * Math.sin(c),
      f = n + r * l * Math.cos(c),
      m = (0.16 + 0.168 * s()) * (1.33 - l * 0.4),
      g = tint(pick(STONES, s), -0.17 + s() * 0.19),
      b = t.ring(0.046 + s() * 0.028, m, m * (0.49 + 0.43 * s()), h, f, s(), 6),
      p = b.map(([v, , M]) => [v, -0.109, M]),
      u = b.map(([v, M, S]) => [lerp(v, h, 0.092), M + 0.021, lerp(S, f, 0.071)]);
    t.join(p, b, tint(g, -0.31));
    t.join(b, u, g, tint(g, 0.26));
    t.cap(u, e.winter ? 13751763 : g);
  }
  t.finish = o;
}

export function plotMesh(t, e, i) {
  let n = e.kind,
    a = new MeshBuilder(),
    r = t.rand,
    s = 2.42,
    o = 1.98,
    d = 1.86;
  switch (
    ((n === 'spring' || n === 'fire') && addPaving(a, t, 0, 0, 2.217, 2.021),
      n === 'pen' && addPaving(a, t, 0, 1.193, 1.6, 0.91),
      n)
  ) {
    case 'home':
    case 'hut':
    case 'sawmill':
    case 'dairy':
    case 'barn':
      addHouse(a, t, n, e.level);
      s = n === 'home' ? 4.691 : 4.213;
      break;
    case 'spring':
      addFountain(a, t);
      o = d = 1.42;
      s = 3.54;
      break;
    case 'pen': {
      let c = new MeshBuilder();
      for (let l of SIDES) {
        addFence(a, l * 2.418, -1.933, l * 2.418, 1.921, 3, 1.02);
        addFence(a, l * 2.418, 1.921, l * 0.892, 1.921, 1, 1.02);
        c.box(l * 1.45, 0.91, 0.714, 0.143, 1.85, 0.186, BEAM);
      }
      addFence(a, -2.418, -1.934, 2.418, -1.934, 5, 1.02);
      c.box(0, 0.714, -0.872, 2.981, 1.857, 0.14, 9654570);
      for (let l = 0; l < 6; l++) c.box(0, 0.24 + l * 0.229, -0.798, 2.927, 0.036, 0.068, BEAM);
      addRoof(c, t, 1.82, 1.22, 1.59, 2.778, false);
      a.stamp(c, -0.34, 0, -0.802);
      a.box(1.623, 0.213, 0.704, 0.638, 0.411, 1.67, BEAM, 0, LIGHT);
      s = 3.1;
      o = 1.671;
      d = 1.17;
      break;
    }
    case 'quarry':
      for (let c = 0; c < 12; c++) {
        let l = (c % 4) - 1.5,
          h = ((c / 4) | 0) - 1.5;
        addRock(a, l, 0, h, 0.81, 0.44 + r() * 1.28, 0.764, t, 1);
      }
      for (let c of SIDES) a.rod([c * 0.82, 0, 1.183], [0, 2.735, 1.231], 0.136, 0.116, BEAM);
      a.rod([-1.9, 2.763, 1.231], [1.993, 2.763, 1.231], 0.178, 0.123, PALETTE.wood, 7, PALETTE.cut);
      a.rod([1.813, 0.842, 1.231], [1.813, 2.817, 1.231], 0.027, 0.031, DARK);
      a.box(1.813, 0.688, 1.231, 0.58, 0.451, 0.6, 8747367);
      s = 3;
      break;
    case 'haystack':
    case 'grass': {
      let c = new MeshBuilder();
      addHaystack(c, t, n === 'grass' ? 0.784 : 1);
      a.stamp(c, n === 'grass' ? 0 : 0.45, 0.022, -0.359);
      if (n === 'haystack') {
        a.stamp(c, -1.143, 0.023, 0.143, 0.421, 0.73);
        a.stamp(c, 1.478, 0.023, 0.76, 0.183, 0.51);
        addFence(a, -2.113, -1.612, 2.291, -1.674, 4);
        addFence(a, 0.941, 1.613, 2.104, 1.572, 1);
      }
      for (let l = 0; l < 138; l++) {
        let h = r() * TAU,
          f = 1.142 + r() * 1.372,
          m = f * Math.cos(h),
          g = f * Math.sin(h) * 0.78;
        addTuft(
          a,
          m,
          -0.044,
          g,
          0.49 + r() * 0.425,
          t,
          t.winter ? 13682852 : pick([LIGHT, 9871404, 12746771, 16108628], r),
        );
      }
      s = n === 'grass' ? 2.343 : 2.981;
      o = d = n === 'grass' ? 1 : 1.676;
      break;
    }
    case 'pasture': {
      a.rod([0, -0.31, 0], [0, 0.028, 0], 3.134, 2.935, t.moss, 16, t.winter ? 13161165 : 8960568);
      addFence(a, -2.29, -1.634, 1.386, -2.257, 4);
      addFence(a, 1.386, -2.257, 2.78, -0.728, 2);
      for (let c = 0; c < 215; c++) {
        let l = r() * TAU,
          h = Math.sqrt(r()) * 2.95,
          f = h * Math.sin(l),
          m = h * Math.cos(l);
        addTuft(a, f, 0.012, m, 0.25 + r() * 0.27, t, t.winter ? 12700089 : 7382575, 4);
        if (c % 2 === 0 && !t.winter) {
          addFlower(a, f, 0.029, m, 0.24 + r() * 0.227, t);
        }
      }
      s = 1.15;
      o = d = 0;
      break;
    }
    case 'forest':
    case 'pine':
    case 'orchard': {
      for (let c = 0; c < (n === 'forest' ? 6 : 3); c++) {
        let l = ((c % 3) - 1) * 1.555 + (c > 2 ? 0.23 : 0),
          h = c > 2 ? 0.803 : n === 'forest' ? -0.92 : c === 1 ? 0.53 : -0.379,
          f = c === 1 ? 5.694 : 3.21 + r() * 1.37;
        if (n === 'orchard' || (t.region === 2 && n === 'forest' && c % 2 === 0)) {
          addBroadleaf(a, l, -0.135, h, f * 0.78, t, n === 'orchard');
        } else {
          addFir(a, l, -0.063, h, f, t);
        }
      }
      s = n === 'orchard' ? 4.531 : 5.695;
      o = 2.07;
      d = 1.32;
      break;
    }
    case 'stone': {
      for (let c = 0; c < 13; c++) {
        let l = c * 2.4,
          h = Math.sqrt(c / 13) * 2.07;
        addRock(
          a,
          h * Math.sin(l),
          -0.151,
          h * Math.cos(l) * 0.88,
          0.68 + r() * 0.775,
          (1 - c / 15) * (2.1 + 0.92 * r()),
          0.691 + r() * 0.71,
          t,
          1,
        );
      }
      s = 2.795;
      o = 2.382;
      d = 1.95;
      break;
    }
    case 'garden': {
      a.box(0, -0.026, 0, 3.557, 0.32, 2.737, BEAM);
      for (let l = 0; l < 5; l++) a.box((l - 2) * 0.684, 0.132, 0, 0.603, 0.098, 2.614, 5452578);
      let c = [16205331, 16040486, 15920077, 8543134];
      for (let l = 0; l < 35; l++) {
        let h = (l % 5) * 0.681 - 1.348,
          f = ((l / 5) | 0) * 0.376 - 1.109,
          m = i?.age !== void 0 ? Math.min(0.96, 0.192 + i.age * 0.78) : 0.18;
        addTuft(a, h, 0.176, f, m, t, 6849570, 6);
        if (m > 0.35) {
          a.oval(h, 0.149 + m, f, 0.106, 0.106, 0.106, c[i?.seed ?? 0], 5, 3);
        }
      }
      addFence(a, -1.861, -1.341, 1.861, -1.341, 4, 0.594);
      o = d = 0;
      s = 1.25;
      break;
    }
    case 'wall':
      for (let c = 0; c < 4; c++)
        for (let l = 0; l < 6; l++)
          a.box(
            (l - 2.5) * 0.643 + (c % 2) * 0.144,
            0.083 + c * 0.339,
            0,
            0.607,
            0.328,
            0.643,
            pick(STONES, r),
            r() * 0.121,
            t.winter ? PALETTE.bone : 13812127,
          );
      s = 1.63;
      o = 2.014;
      d = 0.414;
      break;
    case 'fire':
      for (let c = 0; c < 12; c++) {
        let l = (c * TAU) / 12;
        addRock(a, Math.sin(l), 0, Math.cos(l), 0.293, 0.35, 0.311, t);
      }
      a.finish = FINISH.limestone;
      a.rod([0, 0, 0], [0, 0.098, 0], 0.93, 0.96, 5321514, 12, 3546906);
      for (let c = 0; c < 11; c++) {
        let l = c * 2.399,
          h = Math.cos(l),
          f = Math.sin(l);
        a.finish = FINISH.plank;
        a.rod(
          [h * 0.81, 0.214, f * 0.81],
          [-f * 0.21, 0.319 + 0.061 * Math.sin(c * 4.67), h * 0.21],
          0.142,
          0.094,
          SOOT,
          7,
          9650720,
        );
        let m = 0.131 + r() * 0.094,
          g = 0.786 + (1 - (c % 4) / 4) * r() * 0.965,
          b = 0.26 * Math.sin(c * 7.13),
          p = ((c % 3) + 0.19) * 0.184;
        a.finish = FINISH.embers;
        a.lathe(
          [
            [0.194, m, m, h * p, f * p],
            [0.421, m * 1.2, m, h * p * 0.97, f * p * 0.97],
            [lerp(0.416, g, 0.38), m * 0.73, m * 0.91, h * p * 0.71 + b * 0.34, f * p * 0.756],
            [lerp(0.416, g, 0.74), m * 0.38, m * 0.42, h * p * 0.49 - b * 0.28, f * p * 0.61],
            [g, 0.007, 0.007, h * p * 0.42 + b * 0.51, f * p * 0.47],
          ],
          [16734476, 16765487, 16746778, 16729093],
          6,
        );
      }
      a.finish = FINISH.plain;
      s = 1.83;
      o = d = 0.874;
      break;
  }
  return { b: a, rx: o, rz: d, high: s, box: HOUSE_KINDS.includes(n) || n === 'wall' || n === 'pen' };
}

export function buildVillageBackdrop(t, e, i) {
  let n = new MeshBuilder(),
    a = new MeshBuilder(),
    r = e.rand,
    s = (c, l) => {
      let h = roadZ(c) + l;
      return [c, e.y(c, h) + 0.048, h];
    },
    o = e.winter ? 11445910 : 12620367;
  for (let c = -54; c < 57; c += 0.55) {
    let l = c + 0.55;
    if (Math.abs(c - riverX(BRIDGE_Z)) < 4.14) continue;
    let h = r() * 0.18,
      f = r() * 0.18,
      m = tint(o, r() * 0.16);
    if (t.software) {
      n.quad(s(c, -0.938 - h), s(l, -0.993 - f), s(l, 0.983 + f), s(c, 1.02 + h), m);
    }
    for (let g of SIDES) {
      if (t.software) {
        n.quad(
          s(c, g * 0.491),
          s(l, g * 0.491),
          s(l, g * 0.726),
          s(c, g * 0.726),
          mixColor(o, PALETTE.stone, 0.21),
        );
      }
      for (let b = 0; b < 2; b++) {
        let p = s(c + r() * 0.61, g * (0.361 + r() * 0.69)),
          u = 0.043 + r() * 0.126,
          v = tint(o, -r() * 0.34);
        if (t.software) {
          n.oval(p[0], p[1], p[2], u, 0.042, 0.093, v, 4, 2);
        }
      }
    }
  }
  let d = riverX(BRIDGE_Z);
  addBridge(a, e);
  for (let c of SIDES) {
    t.ground?.pool(d, BRIDGE_Z + c * 1.1, 5.8, 1.07, 0.88);
    for (let l of SIDES) t.ground?.pool(d + 4.266 * l, BRIDGE_Z + c * 1.214, 1.846, 1.742, 0.6, 0.241, 0, 1);
  }
  t.ground?.saveValley();
  for (let c = 0; c < 7; c++) {
    let l = -25 + c * 4.481,
      h = -29.25 - r() * 5.413,
      f = e.y(l, h),
      m = new MeshBuilder();
    addHouse(m, e, c % 2 === 0 ? 'home' : 'hut', 1, true);
    let g = 0.69 + r() * 0.27;
    a.stamp(m, l, f - 0.176, h, r() - 0.5, g);
    e.hits.push({ x: l, z: h, y: f + 4, rx: 1.844 * g, rz: 1.716 * g, box: true });
  }
  if (!i.creative)
    for (let [c, l] of [
        [-31, -15],
        [-30.75, 6.338],
        [29, 11.6],
        [21, -21.5],
      ]) {
      let h = e.y(c, l);
      a.rod([c, h - 0.151, l], [c, h + 2.35, l], 0.078, 0.061, PALETTE.bark);
      a.box(c, h + 1.796, l, 1.283, 0.372, 0.136, PALETTE.wood);
      a.tri(
        [c + 0.64, h + 1.469, l + 0.05],
        [c + 1.017, h + 1.8, l + 0.05],
        [c + 0.64, h + 2.107, l + 0.05],
        14127175,
      );
    }
  if (t.software) {
    n.mesh(t.env, t.mat.stone);
  }
  a.mesh(t.props, t.mat.stone);
}
