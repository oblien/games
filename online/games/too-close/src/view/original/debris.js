// Trees, and everything that flies around the storm.
// Original picture code. The number above each piece is its line in the captured game.js.
import { TREE } from '../../sim/props.js';
import { LEAF } from './model-data.js';
import { MeshBuilder, SURFACE, _k, cA, fA, gk, hA, hk, ik, mk, nk, oA, pA, pk, sA, yk } from './pieces.js';
import { BoxGeometry, BufferAttribute, BufferGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshLambertNodeMaterial, MeshStandardNodeMaterial, Vector3 } from 'three/webgpu';
import { abs, attribute, cameraPosition, clamp, cos, dot, float, fract, length, max, min, mix, normalGeometry, normalize, positionGeometry, sign, sin, smoothstep, step, transformNormalToView, uv as uv_, varying, vec3, vec4 } from 'three/tsl';
import { shared, withAir } from './storm.js';
import { ex, ix, nx, tx } from './cars.js';
import { groundColor } from './tracks.js';
import { GROUND_LAYER } from './trail.js';

// 11297
var TREE_LOOK = (function (e) {
  return (
    (e[(e.Cottonwood = 0)] = `Cottonwood`),
    (e[(e.Oak = 1)] = `Oak`),
    (e[(e.Elm = 2)] = `Elm`),
    (e[(e.Cedar = 3)] = `Cedar`),
    (e[(e.Spruce = 4)] = `Spruce`),
    (e[(e.Willow = 5)] = `Willow`),
    (e[(e.Dead = 6)] = `Dead`),
    e
  );
})({});
// 11309
function yA(e, t, n, r) {
  let i = Math.sin(Math.floor(t / 130) * 12.9 + Math.floor(n / 130) * 78.2) * 43758.5,
    a = i - Math.floor(i) < 0.45 ? r < 0.86 : r < 0.12;
  return e === TREE.Cedar
    ? a
      ? 4
      : 3
    : e === TREE.Oak
      ? a
        ? 2
        : 1
      : e === TREE.Cottonwood
        ? 0
        : e === TREE.Willow
          ? 5
          : 6;
}
// 11326
var bA = {
    0: {
      spray: LEAF.Broad,
      leaf: [0.082, 0.088, 0.031],
      bark: [0.11, 0.095, 0.075],
      bole: 3.3,
      girth: 0.34,
      limbs: 13,
      reach: 3.8,
      climb: 0.74,
      top: 14.4,
      broad: 0.38,
      round: 1.25,
      cards: 10,
      droop: 0,
    },
    1: {
      spray: LEAF.Dense,
      leaf: [0.052, 0.062, 0.025],
      bark: [0.075, 0.06, 0.047],
      bole: 2,
      girth: 0.42,
      limbs: 13,
      reach: 4.7,
      climb: 0.34,
      top: 9.2,
      broad: 0.3,
      round: 1.35,
      cards: 10,
      droop: 0,
    },
    2: {
      spray: LEAF.Broad,
      leaf: [0.066, 0.075, 0.026],
      bark: [0.085, 0.072, 0.06],
      bole: 2.7,
      girth: 0.3,
      limbs: 11,
      reach: 4.7,
      climb: 1.05,
      top: 10.4,
      broad: 0.72,
      round: 1.25,
      cards: 10,
      droop: 0.12,
    },
    3: {
      spray: LEAF.Plume,
      leaf: [0.028, 0.043, 0.028],
      bark: [0.084, 0.05, 0.028],
      bole: 0.3,
      girth: 0.17,
      limbs: 0,
      reach: 1.75,
      climb: 0,
      top: 7.4,
      broad: 0,
      round: 0,
      cards: 0,
      droop: 0,
    },
    4: {
      spray: LEAF.Bough,
      leaf: [0.024, 0.044, 0.035],
      bark: [0.078, 0.048, 0.026],
      bole: 0.5,
      girth: 0.19,
      limbs: 0,
      reach: 2.2,
      climb: 0,
      top: 8.7,
      broad: 0,
      round: 0,
      cards: 0,
      droop: 0,
    },
    5: {
      spray: LEAF.Willow,
      leaf: [0.086, 0.096, 0.038],
      bark: [0.085, 0.07, 0.05],
      bole: 0.8,
      girth: 0.19,
      limbs: 9,
      reach: 2.7,
      climb: 0.72,
      top: 5.4,
      broad: 0.4,
      round: 1,
      cards: 8,
      droop: 0.42,
    },
    6: {
      spray: LEAF.Dense,
      leaf: [0.075, 0.08, 0.085],
      bark: [0.13, 0.118, 0.102],
      bole: 2.6,
      girth: 0.33,
      limbs: 8,
      reach: 3.4,
      climb: 0.62,
      top: 9.4,
      broad: 0.35,
      round: 0,
      cards: 0,
      droop: 0,
    },
  };
// 11433
var xA = 2.39996;
// 11434
function buildTree(e, t) {
  let n = bA[e],
    r = new MeshBuilder(101 + e * 37),
    i = new MeshBuilder(509 + e * 53),
    { leaf: a, bark: o, girth: s, bole: c, top: l } = n,
    u = new Vector3(0, (n.bole + n.top) * 0.5, 0),
    d = new Vector3(),
    f = new Vector3(),
    p = new Vector3(),
    m = new Vector3(),
    h = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
    g = (e, t, o, s, g, _ = a) => {
      m.set(i.any(1), i.any(1) + 0.15, i.any(1)).normalize();
      let v = e[0] + m.x * t,
        y = e[1] + m.y * t * 0.85,
        b = e[2] + m.z * t;
      m.set(m.x + i.any(0.8), m.y + i.any(0.8), m.z + i.any(0.8)).normalize();
      let x = s === LEAF.Willow;
      (x && m.setY(m.y * 0.25).normalize(),
        d.set(0, 1, 0).cross(m),
        d.lengthSq() < 0.01 && d.set(1, 0, 0),
        d.normalize(),
        f.crossVectors(m, d));
      let S = x ? i.any(0.2) : i.random() * 6.28,
        C = Math.cos(S),
        w = Math.sin(S),
        T = Math.min(1, Math.hypot(v, (y - u.y) * 0.8, b) / n.reach),
        E = 0.62 + 0.38 * Math.min(1, Math.max(0, (y - e[1]) / Math.max(0.1, t) + 0.7)),
        D =
          g *
          (0.36 + 0.64 * T * T) *
          E *
          (0.68 + 0.4 * Math.min(1, Math.max(0, (y - c) / (l - c)))) *
          (0.86 + i.random() * 0.28),
        O = h(_, D),
        [k, A] = sA(s),
        j = (t, n) => {
          let i = t * C - n * w,
            a = t * w + n * C,
            s = v + (d.x * i + f.x * a) * o,
            c = y + (d.y * i + f.y * a) * o,
            l = b + (d.z * i + f.z * a) * o;
          (p.set(s - u.x, (c - u.y) * 0.9 + 0.9, l - u.z).normalize(),
            m.set(s - e[0], c - e[1] + 0.25, l - e[2]).normalize(),
            p.multiplyScalar(0.85).addScaledVector(m, 0.4).normalize(),
            r.corner(
              s,
              c,
              l,
              p.x,
              p.y,
              p.z,
              k + (t * 0.5 + 0.5) * cA[0],
              A + (0.5 - n * 0.5) * cA[1],
              O,
              SURFACE.Leaf,
            ));
        };
      for (let [e, t] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, -1],
        [1, 1],
        [-1, 1],
      ])
        j(e, t);
    },
    _ = (e, n, i, a, o, s, c, l, u, m, g = 0.45) => {
      let _ = t || c === LEAF.Weeds ? 1 : 2,
        [v, y] = sA(c),
        b = new Vector3(...n).normalize();
      (d.set(-b.z, 0, b.x),
        d.lengthSq() < 0.01 && d.set(1, 0, 0),
        d.normalize(),
        f.crossVectors(d, b),
        d.multiplyScalar(Math.cos(s)).addScaledVector(f, Math.sin(s)));
      let x = (t, n) => {
        let s = n / _,
          c = e[0] + b.x * i * s + d.x * t * a,
          f = e[1] + b.y * i * s + o * s * s * i + d.y * t * a,
          x = e[2] + b.z * i * s + d.z * t * a;
        (p.set(c, 0, x),
          p.lengthSq() < 1e-4 && p.set(b.x, 0, b.z),
          p
            .normalize()
            .multiplyScalar(0.9)
            .addScaledVector(b, 0.25)
            .addScaledVector(d, t * 0.35),
          (p.y += g),
          p.normalize());
        let S = u + (m - u) * s;
        r.corner(
          c,
          f,
          x,
          p.x,
          p.y,
          p.z,
          v + (t * 0.49 + 0.5) * cA[0],
          y + (1 - s * 0.995) * cA[1],
          h(l, S),
          SURFACE.Leaf,
        );
      };
      for (let e = 0; e < _; e++)
        for (let [t, n] of [
          [-1, 0],
          [1, 0],
          [1, 1],
          [-1, 0],
          [1, 1],
          [-1, 1],
        ])
          x(t, e + n);
    };
  r.piece(0, 0, 0, 9);
  let v = t ? 4 : 7;
  if ((r.rod([0, -0.4, 0], [0, 0.75, 0], s * 1.5, s * 1.06, v, o, SURFACE.Bark), !t))
    for (let e = 0; e < 7; e++) {
      let t = e * 0.9,
        n = s * (0.25 + (e % 3) * 0.24);
      r.rod(
        [Math.cos(t) * n, 0.5, Math.sin(t) * n],
        [Math.cos(t) * n * 0.8, 0.95 + i.random() * 0.85, Math.sin(t) * n * 0.8],
        s * 0.26,
        0.01,
        4,
        [0.24, 0.17, 0.1],
        SURFACE.Timber,
      );
    }
  let y = e === 3 || e === 4,
    b = y ? n.reach * 0.86 : 0.5;
  for (let e = 0; e < (t ? 3 : y ? 16 : 14); e++) {
    let n = e * xA + i.any(0.4),
      r = b + i.random() * (y ? 0.7 : 1.15),
      a = (t ? 1.05 : 0.55) + i.random() * 0.75 * (1.35 - (r - b) * 0.6),
      o = e % 4 == 1 ? [0.075, 0.086, 0.034] : e % 4 == 3 ? [0.112, 0.106, 0.048] : [0.155, 0.128, 0.066];
    _(
      [Math.cos(n) * r, -0.12, Math.sin(n) * r],
      [Math.cos(n) * 0.3 + i.any(0.28), 1, Math.sin(n) * 0.3 + i.any(0.28)],
      a,
      a * (t ? 0.9 : 0.8),
      0,
      i.random() * 3.14,
      LEAF.Weeds,
      o,
      0.5,
      1.15,
      1.6,
    );
  }
  if (y) {
    let c = e === 3,
      { reach: u } = n;
    (r.piece(0, 2.6, 0, 0.8), r.rod([0, 0.7, 0], [0, l * 0.93, 0], s, 0.02, t ? 3 : 5, o, SURFACE.Bark));
    let d = (e, t) => {
      let n = 1 + Math.sin(t * 2 + e * 5) * 0.13 + Math.sin(t * 5 - e * 14) * 0.1;
      return c
        ? u * Math.min(1, 0.72 + e * 2.4) * (1 - e) ** 0.62 * n
        : u * (1 - e) ** 0.88 * (0.92 + n * 0.08);
    };
    for (let e = 0; e < (t ? 3 : 9); e++) {
      let n = (e + 0.6) / (t ? 3.6 : 9.6),
        r = d(n, 0) * (t ? 0.8 : 0.62) + 0.12;
      _(
        [0, 0.35 + n * (l - 0.9) - r, 0],
        [0.001, 1, 0],
        r * 2.1,
        r,
        0,
        e * 1.1,
        LEAF.Clump,
        a,
        0.24,
        0.3,
        0.6,
      );
    }
    if (c) {
      let e = t ? 44 : 270;
      for (let n = 0; n < e; n++) {
        let o = 1 - Math.sqrt(1 - (n + 0.5) / e) * 0.99,
          s = n * xA + i.any(0.35),
          c = Math.floor((((s % 6.283) + 6.283) % 6.283) / 1.571),
          f = Math.floor(o * 3);
        r.piece(
          Math.cos(c * 1.571 + 0.78) * u * 0.4,
          1 + f * 2,
          Math.sin(c * 1.571 + 0.78) * u * 0.4,
          0.02 + ((c * 3 + f) % 6) * 0.045,
        );
        let p = d(o, s),
          m = 0.5 + o * 1.5 + i.any(0.4),
          h = 0.12 + o * (l - 1.1),
          g = [Math.cos(s) * p * 0.42, h - 0.1, Math.sin(s) * p * 0.42],
          v = (p * 0.62 + 0.42) * (0.78 + i.random() * 0.46) * (t ? 1.25 : 1),
          y = 0.72 + i.random() * 0.5;
        _(
          g,
          [Math.cos(s), m, Math.sin(s)],
          v,
          v * (t ? 0.6 : 0.42),
          0.16,
          i.random() * 3.14,
          t && n % 3 ? LEAF.Clump : LEAF.Plume,
          a,
          0.2 * y,
          y * (0.95 + o * 0.3),
        );
      }
      for (let e = 0; e < (t ? 1 : 4); e++)
        _(
          [i.any(0.12), l - 1.5 + i.any(0.25), i.any(0.12)],
          [i.any(0.16), 1, i.any(0.16)],
          1.35,
          t ? 0.5 : 0.36,
          0,
          e * 0.8,
          LEAF.Plume,
          a,
          0.6,
          1.1,
        );
    } else {
      let e = t ? 8 : 15;
      for (let n = 0; n < e; n++) {
        let o = n / (e - 0.4),
          s = Math.max(3, Math.round((t ? 5 : 13) * (1 - o * 0.6)));
        for (let e = 0; e < s; e++) {
          let c = (e / s) * 6.283 + n * xA + i.any(0.22),
            f = Math.floor((((c % 6.283) + 6.283) % 6.283) / 1.571),
            p = Math.floor(o * 3);
          r.piece(
            Math.cos(f * 1.571 + 0.78) * u * 0.4,
            1 + p * 2.6,
            Math.sin(f * 1.571 + 0.78) * u * 0.4,
            0.02 + ((f * 3 + p) % 6) * 0.045,
          );
          let m = (d(o, c) + 0.3) * (0.66 + i.random() * 0.5),
            h = 0.5 + o * (l - 1.35) + i.any(0.1),
            g = -0.36 + o * 0.92 + i.any(0.09),
            v = 0.74 + i.random() * 0.46;
          for (let e of t ? [0.5] : [0.35, -0.75])
            _(
              [0, h, 0],
              [Math.cos(c), g, Math.sin(c)],
              m * (e > 0 ? 1 : 0.86),
              m * (t ? 0.56 : 0.4) + 0.08,
              0.2,
              e + i.any(0.5),
              LEAF.Bough,
              a,
              0.07 * v,
              1.3 * v,
            );
        }
      }
      for (let e = 0; e < (t ? 1 : 3); e++)
        _([0, l - 1.45, 0], [i.any(0.06), 1, i.any(0.06)], 1.5, 0.34, 0, e * 1.05, LEAF.Bough, a, 0.6, 1.1);
    }
    return r.finish();
  }
  let x = (e) => [Math.sin(e * 0.33) * 0.32 * (e / l) * 2, e, Math.sin(e * 0.27 + 1.4) * 0.3 * (e / l) * 2];
  r.piece(0, c + 1, 0, 0.9);
  let S = t ? 2 : 5,
    C = l * 0.86;
  for (let e = 0; e < S; e++) {
    let t = 0.7 + ((C - 0.7) * e) / S,
      n = 0.7 + ((C - 0.7) * (e + 1)) / S,
      i = (e) => s * (1.05 - (e / l) * 0.98);
    r.rod(x(t), x(n), i(t), i(n), v, o, SURFACE.Bark);
  }
  let w = (e, r) => {
      let a = 0.9 + i.random() * 0.22;
      if (t) for (let t = 0; t < 2; t++) g(e, r * 0.5, r * 1.42, LEAF.Crown, a);
      else
        for (let t = 0; t < n.cards; t++)
          g(e, r * (0.25 + i.random() * 0.95), r * (0.58 + i.random() * 0.34), n.spray, a);
    },
    T = (e, t, n, a, s) => {
      for (let c = 0; c < 3; c++) {
        d.set(t[0], t[1], t[2]).normalize();
        let c = [
            e[0] + (d.x + i.any(0.62)) * n,
            e[1] + (d.y + i.any(0.5) + 0.12) * n,
            e[2] + (d.z + i.any(0.62)) * n,
          ],
          l = 0.55 + i.random() * 0.45,
          u = [e[0] + (c[0] - e[0]) * l, e[1] + (c[1] - e[1]) * l, e[2] + (c[2] - e[2]) * l];
        (r.rod(e, u, Math.max(0.011, a), 0.006, 3, o, SURFACE.Bark),
          s > 1 && T(u, [u[0] - e[0], u[1] - e[1], u[2] - e[2]], n * 0.62, a * 0.5, s - 1));
      }
    },
    E = [],
    { limbs: D } = n;
  for (let i = 0; i < D; i++) {
    let a = i / D,
      l = c + (C - c) * a * (e === 2 ? 0.62 : 1),
      u = i * xA + r.any(0.4),
      [d, , f] = x(l),
      p =
        n.reach *
        (e === 1 ? 0.84 : 1) *
        (0.5 + 0.62 * Math.max(0, Math.cos((a - n.broad) * 1.75))) *
        (0.88 + r.any(0.18)),
      m = n.climb * (0.7 + a * 0.7),
      h = (e) => [
        d + Math.cos(u + e * 0.25) * p * e,
        l + p * e * m + e * e * p * (0.16 - n.droop),
        f + Math.sin(u + e * 0.25) * p * e,
      ],
      g = h(0.6),
      _ = 0.28 + 0.5 * r.random();
    (E.push([...g, _]), r.piece(g[0], g[1], g[2], _));
    let v = s * 0.46 * (1 - a * 0.5);
    ((t && i % 2 != 0) ||
      (r.rod([d, l, f], h(0.5), v, v * 0.6, t ? 3 : 5, o, SURFACE.Bark),
      r.rod(h(0.5), h(1), v * 0.6, 0.02, t ? 3 : 4, o, SURFACE.Bark)),
      e !== 6 && w(h(0.97), n.round * (0.86 + r.random() * 0.3)));
    for (let i = 0; i < 4; i++) {
      let a = 0.36 + i * 0.19,
        s = h(a),
        c = u + (i % 2 ? 1 : -1) * (0.75 + r.random() * 0.5),
        l = p * 0.4 * (1.15 - a * 0.4),
        d = [
          s[0] + Math.cos(c) * l,
          s[1] + l * (0.35 + r.random() * 0.45 - n.droop),
          s[2] + Math.sin(c) * l,
        ];
      if ((t || r.rod(s, d, v * 0.32, 0.012, 3, o, SURFACE.Bark), e === 6)) {
        T(d, [d[0] - s[0], d[1] - s[1], d[2] - s[2]], 1.15, v * 0.17, t ? 1 : 2);
        continue;
      }
      let f = n.round * (0.78 + r.random() * 0.42);
      !t && i % 2 && w(d, f);
    }
  }
  if (e !== 6) {
    let t = e === 5 ? 9 : e === 1 ? 23 : 19,
      i = e === 2 ? 0.62 : 0.54;
    for (let a = 0; a < t; a++) {
      let o = 1 - ((a + 0.5) / t) * 1.72,
        s = Math.sqrt(Math.max(0, 1 - o * o)),
        u = a * xA + 0.6,
        d =
          n.reach *
          (e === 1 ? 0.86 : 0.76) *
          (e === 2 ? 0.86 + o * 0.32 : 1 - o * 0.14) *
          (0.84 + r.random() * 0.3),
        f = c + (l - c) * (i + o * 0.42),
        [p, , m] = x(f),
        h = [p + Math.cos(u) * s * d, f + r.any(0.3), m + Math.sin(u) * s * d],
        [g] = [...E].sort(
          (e, t) =>
            Math.hypot(e[0] - h[0], e[1] - h[1], e[2] - h[2]) -
            Math.hypot(t[0] - h[0], t[1] - h[1], t[2] - h[2]),
        );
      (g && r.piece(...g), w(h, n.round * (0.86 + r.random() * 0.36)));
    }
    r.piece(0, C, 0, 0.24);
    for (let e = 0; e < 3; e++)
      w([x(C)[0] + r.any(0.9), C + r.any(0.7) + 0.2, x(C)[2] + r.any(0.9)], n.round);
  } else T(x(C), [0.1, 1, 0.1], 1.4, s * 0.12, t ? 1 : 2);
  return r.finish();
}
// 11801
function CA(e, t) {
  let n = e.random(),
    r = e.any(0.17);
  if (n < 0.42) return [t - r, t + r * 0.3 + e.any(0.05), t + r];
  if (n < 0.68) return [t + e.any(0.05), t + e.any(0.07), t + e.any(0.05)];
  let i = (e.random() < 0.5 ? -1 : 1) * (0.2 + e.random() * 0.36);
  return n < 0.84
    ? [t + i, t + i * 0.14, t + e.any(0.05)]
    : n < 0.94
      ? [t + e.any(0.05), t - i * 0.1, t + i]
      : [t, t + i, t + e.any(0.06)];
}
// 11813
var wA = [0.12, 0.094, 0.07];
// 11814
var TA = [0.095, 0.074, 0.054];
// 11815
var EA = 0.2222;
// 11816
var ej = 0.118;
// 11817
var tj = 0.0952;
// 11818
function nj(e, t, n, r, i, a, o, s, c, l, u, d) {
  let f = l === SURFACE.Siding ? SURFACE.TornSiding : SURFACE.TornBoards,
    p = [n, n + (r - n) * d, r],
    m = (t, n, r) =>
      n
        ? [
            t[0] + r * (0.012 + e.random() ** 2 * 0.15),
            t[1] + r * (0.012 + e.random() ** 2 * 0.24),
            t[2] + r * (0.012 + e.random() ** 2 * 0.15),
          ]
        : t,
    h = m(i, o, 1),
    g = m(a, s, -1),
    _ = (n, r, i, a, o = !1) => {
      for (let s of [0, 1]) {
        let c = s + 1,
          l = [t(p[s], n[s]), t(p[c], n[c]), t(p[c], r[c]), t(p[s], r[s])];
        e.face(o === u ? l : l.reverse(), a, i);
      }
    };
  (_(h, g, l, c), o && _(i, h, f, c), s && _(g, a, f, c), _(i, a, SURFACE.Timber, TA, !0));
}
// 11840
function rj(e, t, n, r, i, a) {
  for (let o = 0; o < n; o++)
    for (let s = 0; s < r; s++)
      e.face(
        [t(o / n, s / r), t((o + 1) / n, s / r), t((o + 1) / n, (s + 1) / r), t(o / n, (s + 1) / r)],
        i,
        a + 0.3,
        !0,
      );
}
// 11850
function ij(e, t, n, r, i, a, o, s, c) {
  let l = n[0] - t[0],
    u = n[2] - t[2],
    d = Math.hypot(l, u),
    f = o === SURFACE.Siding,
    p = Math.max(1, Math.round(d / r)),
    m = (e, n) => [t[0] + (l * e) / d, t[1] + n, t[2] + (u * e) / d, f ? n : e + ej, f ? e : n],
    h = Math.max(i(0), i(0.5), i(1)),
    g = (t) => s + (c - s) * (e.random() * 0.6 + (1 - Math.min(1, t / h)) * 0.4),
    _ = o === SURFACE.Tin || o === SURFACE.Rust;
  if (e.isFar || _) {
    for (let t = 0; t < p; t++) {
      let [n, r] = [t / p, (t + 1) / p],
        [s, c] = [i(n), i(r)],
        l = m(((n + r) / 2) * d, (s + c) / 4);
      e.piece(l[0], l[1], l[2], g((s + c) / 4));
      let u = (e, t) => m((n + (r - n) * e) * d, (s + (c - s) * e) * t);
      e.isFar ? e.face([u(0, 0), u(1, 0), u(1, 1), u(0, 1)], a, o, !0) : rj(e, u, 2, 4, a, o);
    }
    return;
  }
  let v = (t, n, r, i) => {
      let [a, o, s] = m(t, n);
      e.box(r, i, 0.045, a + (u / d) * 0.045, o, s - (l / d) * 0.045, wA, SURFACE.Timber, [
        0,
        Math.atan2(-u, l),
        0,
      ]);
    },
    y = () => (e.random() < 0.3 ? 1 : 2 + Math.floor(e.random() * 4));
  if (!f) {
    let n = Math.ceil(d / EA - 0.05),
      r = Array.from({ length: p }, () => 0.44 + e.random() * 0.2),
      s = Array.from({ length: p }, () => (e.random() < 0.24 ? 0.35 + e.random() * 0.7 : 0)),
      c = Array.from({ length: n }, (t, a) => {
        let o = Math.min(p - 1, Math.floor((a / n) * p)),
          c = Math.min(i(a / n), i((a + 1) / n)),
          l = s[o] ?? 0;
        return {
          share: 0.2 + e.random() * 0.6,
          foot: l && CA(e, Math.max(0.3, l * (0.35 + e.random() * 0.95))),
          mid: CA(e, Math.max(l + 0.75, c * (r[o] ?? 0.5) + e.any(0.42))),
        };
      }),
      l = (e) => Math.min(d, e * EA),
      u = (t, n) => {
        let r = c[t];
        if (!r) return;
        let [s, u] = [l(t), l(t + 1)],
          f = [i(s / d), i((s + u) / 2 / d), i(u / d)],
          p = [0, 0, 0],
          h = n === 2 ? r.mid : n === 1 && r.foot ? r.foot : p,
          g = n === 2 ? f : n === 1 ? r.mid : r.foot || p;
        nj(e, m, s, u, h, g, h !== p, g !== f, a, o, !1, r.share);
      };
    for (let r = 0; r < n; r++) c[r]?.foot && (e.piece(t[0], t[1], t[2], 9), u(r, 0));
    for (let t of [1, 2])
      for (let r = 0; r < n;) {
        let a = Math.min(n - r, y()),
          [o, s] = [l(r), l(r + a)],
          f = c[r]?.mid[1] ?? 1,
          p = i((o + s) / 2 / d),
          h = t === 1 ? f * 0.55 : (f + p) / 2,
          _ = m((o + s) / 2, h);
        e.piece(_[0], _[1], _[2], g(h));
        for (let e = 0; e < a; e++) u(r + e, t);
        (a > 1 && v((o + s) / 2, h + e.any(0.3), s - o - 0.03, 0.1), (r += a));
      }
    return;
  }
  let b = tj * (h > 12 ? 6 : 2),
    x = Math.ceil(h / b),
    S = (e) => {
      if (i(0) >= e) return [0, d];
      let [t, n] = [0, 0.5];
      for (let r = 0; r < 12; r++) {
        let r = (t + n) / 2;
        i(r) >= e ? (n = r) : (t = r);
      }
      return [n * d, (1 - n) * d];
    },
    C = Array.from({ length: x }, (t, n) => {
      let [r, i] = [n * b, Math.min(h, (n + 1) * b)],
        a = 0.2 + e.random() * 0.6,
        [o, s, c] = [S(r), S(r + (i - r) * a), S(i - 0.002)],
        l = [o[0], s[0], c[0]],
        u = [o[1], s[1], c[1]],
        f = new Map(),
        m = l,
        g = -1;
      for (let t = 1; t < p; t++) {
        let n = CA(e, (t / p) * d + e.any(0.3));
        Math.min(...n) < Math.max(...l) + 0.1 ||
          Math.max(...n) > Math.min(...u) - 0.1 ||
          (f.set(g < 0 ? t - 1 : g, { low: m, high: n }), ([m, g] = [n, t]));
      }
      return (
        f.set(g < 0 ? Math.floor(p / 2) : g, { low: m, high: u }),
        { y0: r, y1: i, share: a, lowest: l, highest: u, parts: f }
      );
    }),
    w = (t, n) => {
      let r = C[t],
        i = r?.parts.get(n);
      r &&
        i &&
        nj(
          e,
          (e, t) => m(t, e),
          r.y0,
          r.y1,
          i.low,
          i.high,
          i.low !== r.lowest,
          i.high !== r.highest,
          a,
          o,
          !0,
          r.share,
        );
    };
  for (let n = 0; n < p; n++) {
    let r = ((n + 0.5) / p) * d,
      i = e.random() < 0.28 ? Math.round((0.3 + e.random() * 0.9) / b) : 0;
    e.piece(t[0], t[1], t[2], 9);
    for (let e = 0; e < i; e++) w(e, n);
    for (let t = i; t < x;) {
      let i = Math.min(x - t, y() + 1),
        a = (t + i / 2) * b,
        [o, s] = S(Math.min(a, h - 0.05)),
        c = m(Math.max(o, Math.min(s, r)), a);
      e.piece(c[0], c[1], c[2], g(a));
      for (let e = 0; e < i; e++) w(t + e, n);
      (i > 2 && r > o && r < s && v(r + e.any(0.3), a, 0.09, i * b - 0.04), (t += i));
    }
  }
}
// 11987
function aj(e, t, n, r, i, a, o, s, c, l, u) {
  let d = Math.hypot(n[0] - t[0], n[2] - t[2]),
    f = Math.hypot(r[0] - t[0], r[1] - t[1], r[2] - t[2]),
    p = Math.max(1, Math.round(d / o)),
    m = (e, a, o) => {
      let s = (o) => {
        let s = t[o] + (n[o] - t[o]) * e;
        return s + (r[o] + (i[o] - r[o]) * e - s) * a;
      };
      return [s(0), s(1) + o, s(2), e * d, a * f];
    },
    h = Math.max(2, Math.round(f / a / 0.3)),
    g = Array.from({ length: p + 1 }, (t, n) =>
      Array.from({ length: a * h }, () => (n === 0 || n === p ? 0 : e.any(0.2 / d)) + n / p),
    );
  for (let t = 0; t < p; t++)
    for (let n = 0; n < a; n++) {
      let r = 0.02 + e.random() * 0.05,
        i = t / p,
        o = (t + 1) / p + 0.006,
        _ = n / a - (n ? 0.02 : 0),
        v = (n + 1) / a,
        y = m((i + o) / 2, (_ + v) / 2, 0);
      if (
        (e.piece(y[0], y[1], y[2], l + (u - l) * (i * 0.62 + (1 - v) * 0.18 + e.random() * 0.2)), e.isFar)
      )
        e.face([m(i, _, r + 0.03), m(o, _, r + 0.03), m(o, v, r), m(i, v, r)], s, c, !0);
      else if (c !== SURFACE.Shingles)
        rj(
          e,
          (e, t) => m(i + (o - i) * e, _ + (v - _) * t, r + 0.03 * (1 - t)),
          2,
          f / a > 1.6 ? 6 : 4,
          s,
          c,
        );
      else {
        for (let l = 0; l < h; l++) {
          let [u, d] = [g[t]?.[n * h + l] ?? i, g[t + 1]?.[n * h + l] ?? o],
            [f, p] = [(n + l / h) / a - 0.012, (n + (l + 1) / h) / a];
          e.face(
            [m(u, f, r + 0.035), m(d, f, r + 0.035), m(d, p, r + 0.012), m(u, p, r + 0.012)],
            s,
            c,
            !0,
          );
        }
        for (let r = 0; r < 3; r++) {
          let o = (n + (r + 0.5) / 3) / a,
            s = 0.1 / f,
            [c, l] = [Math.max(0.004, i + e.any(0.3) / d), Math.min(0.996, (t + 1) / p + e.any(0.3) / d)];
          e.face(
            [
              m(c, o - s, -0.02),
              m(l, o - s, -0.02),
              m(l + e.any(0.1) / d, o + s, -0.02),
              m(c + e.any(0.1) / d, o + s, -0.02),
            ],
            wA,
            SURFACE.Timber,
            !0,
          );
        }
      }
    }
}
// 12053
function oj(e, t, n, r, i, a, o, s, c) {
  let [l, u, d] = [Math.cos(a), Math.sin(a), Math.sin(o)],
    f = Math.cos(o),
    p = e.any(0.25);
  nj(
    e,
    (e, i) => [t + l * e + u * i * f, n + i * d + e * p, r - u * e + l * i * f, e + ej, i],
    0,
    EA,
    CA(e, -i / 2),
    CA(e, i / 2),
    !0,
    !0,
    s,
    c,
    !0,
    0.2 + e.random() * 0.6,
  );
}
// 12072
function sj(e, t, n, r, i, a, o, s, c, l) {
  let u = Math.round(i / EA),
    d = i / u,
    f = Array.from({ length: u }, (t, n) => CA(e, (n / u - 0.5) * 0.7 + e.any(0.16))),
    p = (e, i) => [t + o * e, n + i, r, e + ej, i];
  for (let m of [-1, 1]) {
    e.piece(t, n + (m * a) / 4, r, l + (m < 0 ? 0.1 : 0));
    for (let t = 0; t < u; t++) {
      let n = (t - u / 2) * d,
        r = f[t] ?? [0, 0, 0],
        i = [(m * a) / 2, (m * a) / 2, (m * a) / 2];
      nj(e, p, n, n + d, m < 0 ? i : r, m < 0 ? r : i, m > 0, m < 0, s, SURFACE.Boards, !1, 0.5);
    }
    let h = r + o * 0.05;
    for (let r of [-1, 1]) {
      let s = r * 0.3 + e.any(0.1),
        l = a / 2 - m * s;
      e.box(0.18, l, 0.06, t + r * (i / 2 - 0.09), n + (m * a) / 2 - (m * l) / 2, h, c);
      let u = Math.hypot(i, a) / 2 - 0.12;
      e.box(0.16, u, 0.05, t + (r * m * i) / 4, n + (m * a) / 4, h + o * 0.012, c, SURFACE.Plain, [
        0,
        0,
        -r * Math.atan2(i, a),
      ]);
    }
    e.box(i, 0.18, 0.06, t, n + m * (a / 2 - 0.09), h, c);
  }
}
// 12100
function cj(e, t, n, r, i, a, o) {
  if (e.isFar) return;
  let s = Array.from({ length: 4 }, () => [e.any(t * 0.75), e.any(n * 0.75), 0.7 + e.random() * 0.9]);
  e.piece(0, 0.1, 0, 8);
  for (let i = 0; i < r; i++) {
    let r = s[i % s.length] ?? [0, 0, 0.4],
      o = i % 3 == 0,
      c = e.random() ** 0.7 * 2.6,
      l = e.random() * 6.283,
      u = o ? e.any(t + 2.2) : r[0] + Math.cos(l) * c,
      d = o ? e.any(n + 2.2) : r[1] + Math.sin(l) * c,
      f = o ? 0.14 : 0.16 + r[2] * Math.max(0, 1 - c / 2.7) * (0.4 + e.random() * 0.8),
      p = e.random();
    oj(
      e,
      u,
      f,
      d,
      0.8 + e.random() * 2.2,
      e.random() * 6.283,
      o ? e.any(0.03) : e.any(0.62),
      p < 0.6 ? a : wA,
      p < 0.6 ? SURFACE.Boards : SURFACE.Timber,
    );
  }
  for (let r = 0; r < i; r++) {
    let i = e.any(t + 1.6),
      a = e.any(n + 1.6),
      s = e.random() * 6.283,
      [c, l] = [Math.cos(s), Math.sin(s)],
      u = 0.12 + e.random() * 0.34,
      d = (e, t) => {
        let [n, o] = [(e - 0.5) * 1.1, (t - 0.5) * 2.5];
        return [
          i + c * n + l * o,
          0.2 + u * o * o * (0.35 + 0.3 * e) + Math.sin(o * 3 + r) * 0.05,
          a - l * n + c * o,
          e + r,
          t * 2.5,
        ];
      };
    for (let t = 0; t < 2; t++)
      for (let n = 0; n < 5; n++)
        e.face(
          [d(t / 2, n / 5), d((t + 1) / 2, n / 5), d((t + 1) / 2, (n + 1) / 5), d(t / 2, (n + 1) / 5)],
          o,
          SURFACE.Tin,
          !0,
        );
  }
}
// 12151
var lj = 900;
// 12152
var uj = 1500;
// 12153
var dj = 520;
// 12154
var fj = [
    { count: 11, size: [0.9, 1.5], build: (e) => hj(e, pj, 2.6) },
    { count: 9, size: [0.8, 1.4], weather: 0.9, build: (e) => hj(e, pj, 3) },
    { count: 4, size: [0.9, 1.2], build: (e) => hj(e, [0.42, 0.4, 0.355], 2.1) },
    {
      count: 9,
      size: [1, 1.5],
      bend: 0.75,
      build: (e) => {
        let t = (e, t) => {
          let n = (e / 3 - 0.5) * 1.1,
            r = (t / 5 - 0.5) * 2.7;
          return [n, 0.5 * (t / 5) ** 2.4 + n * r * 0.16, r, n + 1, r + 2];
        };
        for (let n = 0; n < 3; n++)
          for (let r = 0; r < 5; r++)
            n + r < 7 &&
              e.face([t(n, r), t(n + 1, r), t(n + 1, r + 1), t(n, r + 1)], [0.2, 0.208, 0.212], SURFACE.Tin, !0);
      },
    },
    {
      count: 5,
      size: [0.8, 1.2],
      bend: 0.35,
      build: (e) => {
        for (let t = 0; t < 4; t++) {
          let [n, r, i] = [(t - 2) * 0.27, -0.6 + e.any(0.22), 0.6 + e.any(0.22)];
          e.face(
            [
              [r, 0.03, n - 0.02, r, n],
              [r, 0, n + 0.27, r, n + 0.27],
              [i, 0, n + 0.27, i, n + 0.27],
              [i, 0.03, n - 0.02, i, n],
            ],
            [0.075, 0.066, 0.06],
            SURFACE.Shingles,
            !0,
          );
        }
        for (let t of [-0.36, 0.05, 0.42])
          oj(e, t, -0.03, e.any(0.2), 1.1 + e.random() * 0.6, 0, 0, [0.12, 0.094, 0.07], SURFACE.Timber);
      },
    },
    {
      count: 4,
      size: [0.8, 1.2],
      bend: 0.12,
      build: (e) => {
        for (let t = 0; t < 4; t++)
          oj(e, (t - 1.5) * 0.215, 0, e.any(0.35), 1.7 + e.random() * 0.9, 0, 0, mj, SURFACE.Siding);
        e.box(0.95, 0.09, 0.05, 0, -0.07, e.any(0.3), [0.12, 0.094, 0.07], SURFACE.Timber);
      },
    },
    {
      count: 5,
      size: [0.9, 1.7],
      build: (e) => {
        let t = [0.07, 0.056, 0.042];
        e.rod([0, 0, -1.3], [0.12, 0.1, 0.1], 0.07, 0.05, 5, t, SURFACE.Bark, !0).rod(
          [0.12, 0.1, 0.1],
          [-0.05, 0.3, 1.2],
          0.05,
          0.012,
          4,
          t,
          SURFACE.Bark,
        );
        for (let [n, r, i] of [
          [-0.4, 0.7, 0.3],
          [0, -0.75, 0.4],
          [0.35, 0.6, 0.7],
          [0.7, -0.5, 0.2],
        ]) {
          e.rod([0.08, 0.08, n], [r, i, n + 0.7], 0.03, 0.006, 3, t, SURFACE.Bark);
          for (let t = 0; t < 22; t++) {
            let t = 0.35 + e.random() * 0.75,
              a = [r * t + e.any(0.2), i * t + e.any(0.16), n + 0.7 * t + e.any(0.2)],
              o = e.random() * 6.283,
              s = 0.13 + e.random() * 0.14,
              [c, l, u] = [Math.cos(o) * s, e.any(0.14), Math.sin(o) * s],
              [d, f] = [-u * 0.3, c * 0.3],
              p = e.random() < 0.3 ? [0.1, 0.085, 0.03] : [0.05, 0.06, 0.022];
            e.face(
              [
                [a[0], a[1], a[2], 0, 0],
                [a[0] + c * 0.45 + d, a[1] + l * 0.6, a[2] + u * 0.45 + f, 1, 0],
                [a[0] + c, a[1] + l, a[2] + u, 1, 1],
                [a[0] + c * 0.45 - d, a[1] + l * 0.6, a[2] + u * 0.45 - f, 0, 1],
              ],
              p,
              SURFACE.Plain,
              !0,
            );
          }
        }
      },
    },
    {
      count: 3,
      size: [1, 1.3],
      build: (e) => {
        e.rod([0, 0, -0.8], [0, 0, 0.8], 0.085, 0.075, 6, [0.13, 0.11, 0.088], SURFACE.Bark, !0);
        for (let t of [-0.3, 0.1, 0.5])
          for (let n = 0; n < 5; n++)
            e.rod(
              [Math.sin(n) * 0.3 + n * 0.5, n * 0.12 * t, t + Math.sin(n * 1.7 + t) * 0.2],
              [
                Math.sin(n + 1) * 0.3 + (n + 1) * 0.5,
                (n + 1) * 0.12 * t,
                t + Math.sin((n + 1) * 1.7 + t) * 0.2,
              ],
              0.014,
              0.014,
              3,
              [0.1, 0.09, 0.08],
            );
      },
    },
    {
      count: 2,
      size: [1, 1.1],
      isBig: !0,
      build: (e) => {
        for (let t = 0; t < 9; t++) {
          let n = t > 5 ? (t - 5) * (0.3 + e.random() * 0.12) : 0;
          oj(e, (t - 4) * 0.222, 0, -n / 2, 3 - n, 0, 0, pj, SURFACE.Boards);
        }
        for (let t of [-1, 1])
          e.box(0.16, 0.14, 3, t * 0.92, 0, 0, mj)
            .box(2, 0.14, 0.16, 0, 0, t * 1.42, mj)
            .box(0.15, 0.13, 3.3, 0, 0, 0, mj, SURFACE.Plain, [0, t * 0.55, 0]);
      },
    },
    {
      count: 2,
      size: [1, 1.2],
      build: (e) => {
        for (let t of [-1, 1])
          e.box(0.1, 0.1, 1.5, t * 0.45, 0, 0, mj).box(1, 0.1, 0.1, 0, 0, t * 0.72, mj);
        e.box(0.05, 0.06, 1.4, 0, 0, 0, mj).box(0.9, 0.06, 0.05, 0, 0, 0, mj);
      },
    },
    {
      count: 4,
      size: [0.9, 1.3],
      build: (e) =>
        e
          .box(0.16, 0.2, 3.8, 0, 0, 0, [0.12, 0.094, 0.07], SURFACE.Timber)
          .box(0.12, 0.16, 1.4, 0.5, 0, 0.9, [0.12, 0.094, 0.07], SURFACE.Timber, [0, 0.8, 0]),
    },
    {
      count: 2,
      size: [1, 1.1],
      isBig: !0,
      build: (e) => {
        let t = [0.2, 0.205, 0.205];
        for (let n = 0; n < 5; n++)
          e.rod([(n - 2) * 0.3, 0, -2.1], [(n - 2) * 0.3, 0, 2.1], 0.032, 0.032, 5, t, SURFACE.Tin);
        for (let n of [-2.1, -0.7, 0.7, 2.1]) e.rod([-0.64, 0, n], [0.64, 0, n], 0.036, 0.036, 5, t, SURFACE.Tin);
        e.rod([-0.6, 0.03, -2.1], [0.6, 0.03, 0.7], 0.026, 0.026, 5, t, SURFACE.Tin).rod(
          [-1.3, 0, -2.3],
          [0.95, 0, -2.3],
          0.11,
          0.1,
          7,
          [0.13, 0.11, 0.088],
          SURFACE.Bark,
          !0,
        );
      },
    },
    {
      count: 2,
      size: [1, 1.15],
      isBig: !0,
      bend: 0.2,
      build: (e) => {
        for (let t = 0; t < 5; t++) {
          let n = (t - 2) * 1.02,
            r = 2.3 + e.random() * 0.5,
            i = t > 2 ? 0.9 : 0.06,
            a = (e, t) => [
              n + (e - 0.5) * 1.05,
              0.14 + i * Math.max(0, t / 4 - 0.35) ** 2 * 2.2,
              (t / 4 - 0.5) * r * 2,
              n + e,
              t * r * 0.5,
            ];
          for (let t = 0; t < 4; t++)
            e.face([a(0, t), a(0, t + 1), a(1, t + 1), a(1, t)], [0.2, 0.208, 0.212], SURFACE.Tin, !0);
        }
        for (let t of [-2.1, -0.7, 0.7, 2])
          e.box(0.09, 0.2, 4.4 + e.any(0.5), t, 0, e.any(0.3), [0.12, 0.094, 0.07], SURFACE.Timber);
        for (let t of [-1.7, 0, 1.6])
          e.box(5 + e.any(0.4), 0.07, 0.14, 0, 0.1, t, [0.12, 0.094, 0.07], SURFACE.Timber);
      },
    },
  ];
// 12352
var pj = [0.215, 0.034, 0.024];
// 12353
var mj = [0.4, 0.38, 0.33];
// 12354
function hj(e, t, n) {
  for (let r = 0; r < 3; r++) {
    let i = (r - 1) * 0.225,
      a = -n / 2 + e.random() * 0.7,
      o = n / 2 - e.random() * 0.7,
      s = (e) => 0.09 * e * e * 0.4;
    for (let n of [1, -1]) {
      let c = n * 0.02,
        l = [
          [i - 0.1, s(a) + c, a, 0, a],
          [i, s(a + 0.22) + c, a + 0.22, 0.1, a],
          [i + 0.1, s(a) + c, a + 0.05, 0.2, a],
          [i + 0.1, s(o) + c, o - 0.16, 0.2, o],
          [i + 0.02, s(o) + c, o, 0.1, o],
          [i - 0.1, s(o) + c, o - 0.24, 0, o],
        ].map(([e, t, n, i, a]) => [e, t, n, i + r * 0.2, a]);
      e.face(n > 0 ? [...l].reverse() : l, t, SURFACE.Boards);
    }
  }
  e.box(0.7, 0.05, 0.12, 0, -0.045, n * 0.18, [0.12, 0.094, 0.07], SURFACE.Timber);
}
// 12375
function gj(e, t = !1) {
  let n = (t) => e.reduce((e, { shape: n, count: r }) => e + t(n) * r, 0),
    r = n((e) => e.getAttribute(`position`).count),
    i = { position: 3, normal: 3, uv: 2, tint: 4 },
    a = Object.keys(i),
    o = Object.fromEntries(a.map((e) => [e, new Float32Array(r * i[e])])),
    s = new Float32Array(r * 4),
    c = new Float32Array(r * 4),
    l = new Float32Array(r),
    u = new Uint32Array(n((e) => e.index?.count ?? e.getAttribute(`position`).count)),
    d = 0,
    f = 0,
    p = 0;
  for (let { shape: t, count: n, size: r, weather: m = 0, isBig: h = !1, bend: g = 0 } of e) {
    let e = t.getAttribute(`position`).count;
    for (let _ = 0; _ < n; _++, p++) {
      let n = (p * 0.6180339) % 1,
        _ = h
          ? [22 + Math.random() * 9, 52 + Math.random() * 30, 5 + Math.random() * 5, 9 + Math.random() * 4]
          : [
              14 + Math.random() * 17,
              26 + Math.random() * 74,
              0.6 + Math.random() * 5,
              6 + Math.random() * 7,
            ],
        v = [r[0] + (r[1] - r[0]) * Math.random(), n, m, +!!h];
      for (let e of a) o[e].set(t.getAttribute(e).array, d * i[e]);
      for (let t = 0; t < e; t++) (s.set(_, (d + t) * 4), c.set(v, (d + t) * 4), (l[d + t] = g));
      let y = t.index?.count ?? e;
      for (let e = 0; e < y; e++) u[f++] = d + (t.index ? t.index.getX(e) : e);
      d += e;
    }
  }
  let m = new BufferGeometry();
  for (let e of a) m.setAttribute(e, new BufferAttribute(o[e], i[e]));
  (m.setAttribute(`way`, new BufferAttribute(s, 4)),
    m.setAttribute(`own`, new BufferAttribute(c, 4)),
    m.setAttribute(`bend`, new BufferAttribute(l, 1)),
    m.setIndex(new BufferAttribute(u, 1)));
  let h = attribute(`way`, `vec4`),
    g = attribute(`own`, `vec4`),
    _ = g.y,
    v = shared.seconds.add(_.mul(50)),
    y = fract(v.div(h.w)),
    b = y.mul(h.y),
    x = h.x.add(y.mul(9)).add(sin(v.mul(1.3).add(_.mul(30))).mul(2.5)),
    S = _.mul(60).add(hk(v, h.x, h.w, mix(float(34), float(24), g.w))),
    C = gk(x, b, h.z, S),
    w = g.w,
    T = mix(C, yk(C), w),
    E = normalize(vec3(sin(S).negate(), 0.18, cos(S))),
    D = v.mul(mix(float(0.7).add(_.mul(1.3)), float(0.35).add(_.mul(0.4)), w)).add(_.mul(40)),
    O = sin(v.mul(1.3).add(_.mul(50))).mul(0.42),
    k = sin(v.mul(0.9).add(_.mul(80))).mul(0.4),
    A = mix(float(1.3), float(0.92), smoothstep(24, 80, length(T.sub(cameraPosition)))),
    j = smoothstep(0, 0.06, y)
      .mul(smoothstep(1, 0.8, y))
      .mul(smoothstep(mix(float(12), float(t ? 17 : 11), w), mix(float(26), float(t ? 28 : 20), w), length(T.sub(cameraPosition))))
      .mul(hA(T, mix(float(5), float(t ? 13 : 9), w)))
      .mul(t ? smoothstep(120, 85, length(T.sub(cameraPosition))).mul(_k(T).oneMinus()) : 1),
    ee = t ? new MeshLambertNodeMaterial({ side: 2 }) : new MeshStandardNodeMaterial({ roughness: 0.88 }),
    te = attribute(`bend`, `float`)
      .mul(
        _.mul(0.5)
          .add(0.65)
          .add(sin(v.mul(_.mul(2.5).add(3.5))).mul(0.5)),
      )
      .max(0.004),
    ne = te.mul(positionGeometry.z),
    M = sin(ne),
    re = cos(ne),
    N = vec3(positionGeometry.x, positionGeometry.y.mul(re).add(re.oneMinus().div(te)), M.div(te).sub(positionGeometry.y.mul(M))),
    ie = vec3(normalGeometry.x, normalGeometry.y.mul(re).add(normalGeometry.z.mul(M)), normalGeometry.z.mul(re).sub(normalGeometry.y.mul(M)));
  ((ee.positionNode = T.add(ik(N.mul(g.x).mul(A).mul(j), E, D, O, k))),
    (ee.normalNode = normalize(transformNormalToView(varying(ik(ie, E, D, O, k))))));
  let ae = varying(attribute(`tint`, `vec4`));
  if (t) {
    let e = oA(uv_()),
      t = step(SURFACE.Leaf - 0.5, ae.w),
      n = ae.xyz.mul(e.r.mul(2.6));
    ((ee.colorNode = mix(ae.xyz, mix(vec3(dot(n, vec3(0.3, 0.5, 0.2))), n, 0.78), t)),
      (ee.maskNode = t.lessThan(0.5).or(e.a.greaterThan(0.5))));
  } else {
    let e = (function (e, t, n, r, i) {
      let a = step(SURFACE.TornBoards - 0.5, e.w);
      return mix(fA(vec4(e.xyz, mix(e.w, float(SURFACE.Timber), a)), t, n, r, i).color, pA(t), a);
    })(ae, uv_(), varying(positionGeometry), varying(_), varying(g.z)).toVar();
    ((ee.colorNode = e), (ee.emissiveNode = e.mul(0.12)));
  }
  withAir(ee, float(1));
  let oe = new Mesh(m, ee);
  return ((oe.frustumCulled = !1), oe);
}
// 12468
function createDebris(e) {
  let t = (e) => {
      let t = new InstancedBufferAttribute(new Float32Array(e * 4), 4);
      return (t.setUsage(ex), t);
    },
    n = (e, n, r) => {
      let i = new InstancedBufferGeometry();
      ((i.index = r.index),
        i.setAttribute(`position`, r.getAttribute(`position`)),
        i.setAttribute(`normal`, r.getAttribute(`normal`)));
      let a = [`start`, `throwBy`, `shape`, `hue`].map((n) => {
        let r = t(e);
        return (i.setAttribute(n, r), r);
      });
      i.instanceCount = e;
      let o = attribute(`start`, `vec4`),
        s = attribute(`throwBy`, `vec4`),
        c = attribute(`shape`, `vec4`),
        l = attribute(`hue`, `vec4`),
        u = c.w,
        d = new MeshStandardNodeMaterial({ roughness: 0.88 }),
        f = n ? shared.seconds.add(u.mul(50)) : max(ix.sub(o.w), 0),
        p = vec3(shared.foot.x, 0, shared.foot.y),
        m = n ? fract(f.div(s.w)) : clamp(f.div(s.w), 0, 1),
        h = n ? m.mul(s.y) : m.mul(m).mul(s.y.mul(3).add(46)),
        g = o.xz.sub(n ? p.xz : pk(f)),
        _ = float(17).add(u.mul(16)),
        v = clamp(c.z, 0.25, 2),
        y = n ? s.x.add(m.mul(9)).add(sin(f.mul(1.3).add(u.mul(30))).mul(2.5)) : mix(length(g), _, smoothstep(0, 0.45, m)),
        b = (n ? u.mul(60) : g.y.atan(g.x)).add(
          n ? hk(f, s.x, s.w, float(38)) : mk(f, length(g), _, s.w.mul(0.45), mix(float(37), float(27), smoothstep(0.3, 1.6, v))),
        ),
        x = clamp(h.div(165), 0, 1),
        S = p.add(
          vec3(cos(b).mul(y).add(shared.lean.x.mul(x)), h.add(n ? s.z : o.y), sin(b).mul(y).add(shared.lean.y.mul(x))),
        ),
        C = S,
        w = n ? smoothstep(0, 0.06, m).mul(smoothstep(1, 0.8, m)) : float(1),
        T = u.mul(97),
        E = f.mul(n ? float(1.4).add(u.mul(2.4)) : float(1.6).add(u.mul(2.8)).div(v.add(0.5))).add(T);
      if (!n) {
        let e = l.w,
          t = s.y.add(s.y.mul(s.y).add(s.w.mul(e.oneMinus()).mul(30)).sqrt()).div(15),
          n = min(f, t),
          r = o.xyz
            .add(vec3(s.x, 0, s.z).mul(n.mul(float(1).sub(n.mul(0.12)))))
            .add(vec3(0, s.y.mul(n).sub(n.mul(n).mul(7.5)), 0)),
          i = o.xyz.add(vec3(s.x, s.y.mul(0.5), s.z).mul(f.mul(0.6))),
          a = mix(i, S, smoothstep(0, 1.1, f));
        ((C = mix(r, a, e)),
          (w = mix(smoothstep(48, 40, f), smoothstep(1, 0.75, f.div(s.w)), e).mul(f.greaterThan(0).select(1, 0))),
          (E = mix(n.mul(float(3).add(u.mul(5)).div(v.add(0.5))).add(T), E, e)));
      }
      let D = normalize(vec3(sin(u.mul(91)), cos(u.mul(57)), sin(u.mul(33).add(1))).add(0.01)),
        O = smoothstep(9, 24, length(C.sub(cameraPosition))).mul(hA(C, float(3.5))),
        k = smoothstep(0.3, 0.48, c.x.div(c.z)).mul(smoothstep(0.06, 0.12, c.y)),
        A = positionGeometry.x.mul(3).add(u.mul(17)).add(sign(positionGeometry.z).mul(5)),
        j = fract(sin(A.mul(12.9898)).mul(43758.5)),
        ee = step(0.49, abs(positionGeometry.z)),
        te = min(0.42, c.x.div(c.z).mul(1.9)).mul(j).mul(ee),
        ne = vec3(positionGeometry.x, positionGeometry.y, positionGeometry.z.mul(te.oneMinus())),
        M = normalize(positionGeometry),
        re = sin(M.x.mul(7.1).add(u.mul(40)))
          .mul(sin(M.y.mul(6.3).add(u.mul(23))))
          .mul(sin(M.z.mul(8.7).add(u.mul(61)))),
        N = M.mul(re.mul(0.2).add(0.52)),
        ie = mix(ne, N, k).mul(c.xyz).mul(w).mul(O),
        ae = normalize(vec3(sin(b).negate(), 0.12, cos(b))),
        oe = (e) =>
          n ? ik(e, ae, E, sin(f.mul(2.3).add(T)).mul(0.3), sin(f.mul(1.7).add(T)).mul(0.3)) : nk(e, D, E);
      d.positionNode = C.add(oe(n ? ie.mul(vec3(1, 1, 1.7)) : ie));
      let se = normalize(mix(normalGeometry, M.add(re.mul(0.35)), k));
      d.normalNode = normalize(transformNormalToView(varying(oe(se))));
      let ce = varying(vec3(l.x, l.y, l.z)),
        le = varying(positionGeometry.x.mul(7).add(u.mul(40))),
        ue = fract(sin(le.floor().mul(78.233)).mul(43758.5)),
        de = ce.x.mul(0.3).add(ce.y.mul(0.5)).add(ce.z.mul(0.2)),
        fe = vec3(de, de.mul(0.82), de.mul(0.66)).mul(0.8),
        pe = varying(k),
        me = varying(positionGeometry),
        he = groundColor(me.xz.add(me.y).mul(0.42).add(varying(u)), float(GROUND_LAYER.Mud));
      ((d.colorNode = mix(mix(ce, fe, 0.35).mul(ue.mul(0.75).add(0.5)), ce.mul(he).mul(1.15), pe)),
        withAir(d, n ? float(1) : void 0));
      let ge = new Mesh(i, d);
      return ((ge.frustumCulled = !1), (ge.castShadow = !1), { mesh: ge, values: a });
    },
    r = n(lj, !1, e ? new BoxGeometry(1, 1, 1, 2, 2, 2) : new BoxGeometry(1, 1, 1, 3, 3, 4)),
    i = n(uj, !1, new BoxGeometry(1, 1, 1, 2, 1, 1)),
    a = ({ values: e }, t) => {
      let [n, r, i, a] = e;
      for (let e = 0; e < t; e++) n.setW(e, 1e9);
      return { start: n, throwBy: r, shape: i, hue: a, count: t, next: 0, first: 0, fresh: 0 };
    },
    o = [r.mesh, i.mesh],
    s = a(r, lj),
    c = a(i, uj),
    l = n(dj, !0, new BoxGeometry(1, 1, 1, 2, 1, 1));
  {
    let [e, t, n, r] = l.values;
    for (let i = 0; i < dj; i++) {
      let a = (i * 0.6180339) % 1;
      (e.setXYZW(i, 0, 0, 0, 0),
        t.setXYZW(
          i,
          12 + Math.random() * 26,
          9 + Math.random() ** 2 * 44,
          0.4 + Math.random() * 5,
          4 + Math.random() * 7,
        ),
        n.setXYZW(i, 0.022 + Math.random() * 0.02, 0.012, 0.3 + Math.random() * 0.55, a),
        r.setXYZW(i, 0.3, 0.21, 0.09, 1));
    }
  }
  let u = [
    gj(
      fj.map(({ count: e, size: t, weather: n, isBig: r, bend: i, build: a }, o) => {
        let s = new MeshBuilder(300 + o);
        return (a(s), { shape: s.finish(), count: e, size: t, weather: n, isBig: r, bend: i });
      }),
    ),
    gj(
      [
        {
          shape: buildTree(TREE_LOOK.Oak, !1)
            .translate(0, -4, 0)
            .rotateX(-Math.PI / 2),
          count: 1,
          size: [0.7, 0.9],
          isBig: !0,
        },
      ],
      !0,
    ),
  ];
  return {
    objects: [r.mesh, i.mesh, l.mesh, ...u],
    setShare(e) {
      ([s, c].forEach((t, n) => {
        ((t.count = Math.round([lj, uj][n] * Math.max(e, 0.25))),
          (t.next = t.first = t.fresh = 0),
          (o[n].geometry.instanceCount = t.count));
      }),
        (l.mesh.geometry.instanceCount = Math.round(dj * e)));
    },
    tear(e, t, n, r, i, a, o, l, u, d, f, p, m, h = 0, g = 0) {
      if (l > 0.08 && o / u > 0.42) {
        if (Math.random() < 0.67) return;
        let e = Math.min(1, 0.5 / u);
        ((o *= e), (l *= e), (u *= e));
      }
      let _ = o / u < 0.3 ? c : s;
      (_.start.setXYZW(_.next, e, t, n, ix.value + h),
        _.throwBy.setXYZW(_.next, r, i, a, m ? 5 + Math.random() * 4 : g),
        _.shape.setXYZW(_.next, o, l, u, Math.random()),
        _.hue.setXYZW(_.next, d, f, p, +!!m),
        (_.next = (_.next + 1) % _.count),
        _.fresh++);
    },
    flush() {
      for (let e of [s, c]) {
        if (!e.fresh) continue;
        let t = Math.min(e.fresh, e.count - e.first);
        for (let n of [e.start, e.throwBy, e.shape, e.hue])
          e.fresh >= e.count
            ? nx(n)
            : (tx(n, e.first * 4, t * 4), t < e.fresh && tx(n, 0, (e.fresh - t) * 4));
        ((e.first = e.next), (e.fresh = 0));
      }
    },
    clear() {
      for (let e of [s, c]) {
        for (let t = 0; t < e.count; t++) e.start.setW(t, 1e9);
        e.fresh = e.count;
      }
    },
  };
}

export { TREE_LOOK, aj, buildTree, cj, createDebris, ij, sj, yA };
