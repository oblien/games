// The original sheep and dog with their walking pose.
// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import { Vector3 } from 'three';
import { Gait, footCycle, stretchBetween, twoBoneIK } from './gait.js';
import { FINISH, MeshBuilder, PALETTE, TAU, group, lcg, lerp, smooth, tint } from './kit.js';
import { CREAM, CRIMSON, GOLD, HAIR, RED } from './person.js';

export const SIDES = [-1, 1];

export function makeAnimal(t, e, i, n, a = false) {
  let r = group(t),
    s = group(r, 0, 0.55),
    o = group(s, 0, 0.068, 0.348),
    d = i ? 11751713 : 4927808,
    c = [16773848, 16178098, 16769725, 16773087, 15255704][n % 5],
    l = i ? 14187318 : tint(c, -0.21),
    h = lcg(n + 2830),
    f = new MeshBuilder(),
    m = new MeshBuilder();
  if (
    (i || (f.finish = FINISH.fleece),
      f.oval(0, 0, -0.019, i ? 0.185 : 0.294, i ? 0.211 : 0.298, i ? 0.436 : 0.477, i ? d : c, 14, 7),
      i)
  ) {
    f.oval(0, 0.082, 0.003, 0.175, 0.154, 0.393, HAIR, 12, 6);
    f.oval(0, -0.021, 0.26, 0.199, 0.226, 0.183, CREAM, 10, 6);
    f.oval(0, 0.051, 0.268, 0.176, 0.202, 0.153, d, 10, 6);
  } else
    for (let P = -2; P <= 2; P++) {
      let y = 0.171 * P - 0.028,
        I = 0.239 * Math.sqrt(1 - (y * y) / 0.25),
        E = (a ? 10 : 8) - Math.abs(P);
      for (let A = 0; A < E; A++) {
        let _ = (TAU * (A + 0.48 * (P % 2))) / E,
          $ = I * Math.cos(_),
          k = 0.112 + 0.024 * h();
        f.oval(
          Math.sin(_) * I,
          $,
          y + h() * 0.046,
          k,
          k * 0.94,
          0.145,
          tint(c, $ < -0.072 ? -0.116 : h() * 0.113),
          a ? 8 : 6,
          a ? 5 : 4,
          0.047,
          h,
        );
      }
    }
  f.mesh(s, e);
  let g = new MeshBuilder();
  if (i) {
    g.rod([0, 0, 0], [0, 0.107, -0.17], 0.046, 0.073, d, 8);
    g.oval(0, 0.116, -0.185, 0.076, 0.073, 0.078, d, 10, 5);
    g.rod([0, 0.119, -0.184], [0, 0.163, -0.278], 0.076, 0.081, d, 9);
    g.rod([0, 0.163, -0.278], [0, 0.171, -0.396], 0.082, 0.045, CREAM, 9);
    g.rod([0, 0.171, -0.394], [0, 0.152, -0.481], 0.046, 0.005, CREAM, 9);
  } else {
    g.oval(0, -0.047, -0.093, 0.078, 0.118, 0.083, c, 9, 5);
  }
  let b = g.mesh(s, e, 0, 0.075, -0.394),
    p = i || n % 3 === 0;
  if (
    (m.rod([0, -0.091, -0.106], [0, 0.12, 0.099], 0.156, 0.137, d, 12),
      m.oval(0, 0.127, 0.113, 0.174, 0.18, 0.176, d, 14, 7),
      m.oval(0, i ? 0.083 : 0.037, 0.232, 0.12, 0.103, 0.137, i ? CREAM : 7950661, 12, 6),
      m.oval(0, i ? 0.119 : 0.061, 0.345, 0.057, 0.039, 0.039, 2169126, 9, 5),
      m.oval(-0.014, i ? 0.14 : 0.08, 0.368, 0.019, 0.01, 0.008, 7365751, 7, 3),
      i)
  ) {
    m.oval(0, 0.008, 0.29, 0.076, 0.047, 0.056, HAIR, 9, 4);
    m.oval(0, -0.023, 0.303, 0.045, 0.059, 0.026, 15886695, 8, 5);
  } else {
    m.oval(0, 0.25, 0.105, 0.178, 0.111, 0.171, c, 11, 6);
    for (let P of [-1, 0, 1])
      m.oval(P * 0.089, 0.242, 0.2, 0.083, 0.081, 0.077, tint(c, P * 0.066), 9, 5);
  }
  let u = SIDES.map((P) => {
    if (i) {
      m.oval(0.095 * P, 0.196, 0.229, 0.041, 0.019, 0.024, 16758347, 8, 4);
    }
    m.oval(0.097 * P, 0.139, 0.246, 0.031, 0.036, 0.028, PALETTE.ink, 10, 5);
    m.oval(0.099 * P, 0.133, 0.266, 0.021, 0.024, 0.011, 3545382, 8, 4);
    m.oval(0.096 * P - 0.006, 0.151, 0.273, 0.012, 0.013, 0.009, CREAM, 7, 3);
    let y = new MeshBuilder();
    if (i) {
      y.lathe(
        [
          [-0.023, 0.066, 0.057],
          [0.058, 0.071, 0.054, P * 0.022, -0.008],
          [0.157, 0.029, 0.024, P * 0.044, -0.027],
          [0.19, 0.005, 0.005, P * 0.048, -0.028],
        ],
        [d, HAIR, HAIR],
        9,
      );
      y.tri([-0.046, 0.033, 0.059], [0.06, 0.033, 0.059], [P * 0.042, 0.157, 0.009], 14252372);
    } else {
      y.rod([0, 0, 0], [0.105 * P, -0.027, 0], 0.049, 0.063, d, 8);
      y.oval(0.121 * P, -0.043, 0, 0.077, 0.059, 0.054, d, 10, 5);
      y.oval(0.126 * P, -0.043, 0.04, 0.054, 0.036, 0.023, 13991013, 9, 4);
    }
    return y.mesh(o, e, P * 0.127, 0.21, 0.105);
  });
  if (p) {
    m.rod([0, -0.027, -0.008], [0, 0.046, 0.06], 0.164, 0.158, RED, 12);
    m.rod([0, 0.003, 0.026], [0, 0.013, 0.036], 0.166, 0.164, CRIMSON, 12);
    m.rod([0, -0.065, 0.132], [0, -0.146, 0.146], 0.038, 0.069, GOLD, 9);
    m.oval(0, -0.153, 0.15, 0.026, 0.026, 0.026, 7877918, 8, 4);
  }
  m.mesh(o, e);
  let v = SIDES.flatMap((P) =>
      SIDES.map((y) => {
        let I = new MeshBuilder(),
          E = new MeshBuilder(),
          A = new MeshBuilder();
        I.lathe(
          [
            [-1.12, 0.04],
            [-0.96, 0.053],
            [-0.43, 0.077],
            [-0.087, 0.093],
            [0.221, 0.074],
          ],
          l,
          8,
        );
        E.lathe(
          [
            [-1.044, 0.029],
            [-0.781, 0.034],
            [-0.43, 0.038, 0.039, 0, y * 0.043],
            [-0.263, 0.044, 0.046, 0, y * 0.035],
            [0.011, 0.051],
            [0.118, 0.035],
          ],
          [i ? CREAM : d, i ? CREAM : d, d, l, l],
          7,
        );
        A.oval(0, 0.041, 0.019, i ? 0.059 : 0.049, 0.042, i ? 0.077 : 0.061, i ? CREAM : PALETTE.ink, 8, 4);
        return { s: P, front: y, thigh: I.mesh(r, e), shin: E.mesh(r, e), paw: A.mesh(r, e) };
      }),
    ),
    M = new Gait(),
    S = new Vector3();

  function T(P, y, I) {
    M.update(r, P, y, I, true);
    let { cycle: E, stride: A, bank: _ } = M,
    $ = M.pace,
      k = smooth((A - 0.84) / 0.78) * $,
      J = E * TAU,
      F = i || a ? 0 : smooth((Math.sin(P * 0.971 + n * 1.75) + 0.17) / 0.78) * (1 - $),
      j = Math.sin(2.2 * P + n * 2),
      Z = $ * Math.sin(J * 2 - 0.71);
    s.position.y = 0.55 + 0.006 * j + 0.037 * Z - 0.021 * $ - 0.026 * F;
    s.rotation.set(
      0.034 * Z + 0.107 * F,
      0.057 * $ * Math.sin(J),
      -0.136 * _ + 0.023 * Math.sin(J) * $,
    );
    o.position.set(0, 0.064 - 0.149 * F, 0.348 + 0.13 * F);
    let X = i ? 0.11 : 0.159;
    o.rotation.set(
      lerp(X + 0.054 * j, 1.52 + 0.035 * Math.sin(6 * P), F) + 0.097 * Z,
      0.31 * _ + 0.319 * Math.sin(P * 1.15 + n * 3) * (1 - 0.85 * $),
      0.059 * j,
    );
    for (let O = 0; O < 2; O++) {
      let q = Math.max(0, Math.cos(P * 2.13 + O * 0.31 + n * 7)) ** 21;
      u[O].rotation.z = SIDES[O] * (0.133 * Z + (i ? 0.13 : 0.38) * q);
      u[O].rotation.x = 0.083 * $ * Math.sin(J * 2 - 1.25) + 0.119 * q;
    }
    b.rotation.y = Math.cos(P * (i ? 11 : 4.1) + n) * (i ? 0.81 : 0.145);
    b.rotation.x = i ? 0.107 + 0.174 * Z : 0.09 * j;
    for (let { s: O, front: q, thigh: oe, shin: Pe, paw: je } of v) {
      let We = O * (i ? 0.106 : 0.139),
        ze = q * (i ? 0.257 : 0.272);
      S.set(We, -0.078, ze).applyQuaternion(s.quaternion).add(s.position);
      let N = S.toArray(),
        K = E + (O > 0 ? 0.5 : 0) + (q === 1 ? 0.23 + 0.27 * k : 0),
        de = footCycle(K, 0.488 - 0.278 * k, A),
        Ee = [
          We,
          0.047 + $ * de.lift * (0.144 + k * 0.039),
          ze + 0.32 * Math.tanh(de.z / 0.32) * $ + 0.014 * O,
        ],
        ue = twoBoneIK(N, Ee, [O * 0.18, 0, -q], 0.218, 0.234);
      stretchBetween(oe, N, ue);
      stretchBetween(Pe, ue, Ee);
      je.position.set(Ee[0], Ee[1] - 0.047, Ee[2]);
      je.rotation.x = 0.37 * $ * de.lift;
    }
  }
  T(0, 0, 0);
  return { root: r, pose: T };
}
