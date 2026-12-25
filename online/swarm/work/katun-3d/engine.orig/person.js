// The original villagers: head, scarf, torso, limbs, skirt, basket, crook and the walking pose.
// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import { DynamicDrawUsage, Vector3 } from 'three';
import { Gait, footCycle, stretchBetween, twoBoneIK } from './gait.js';
import { MeshBuilder, PALETTE, PI, TAU, group, lerp, smooth } from './kit.js';

export const SKIN = 16165755;

export const HAIR = 3546407;

export const RED = 13707307;

export const NAVY = 1193556;

export const GOLD = 16758339;

export const CRIMSON = 10164519;

export const CREAM = 16773076;

export const LINEN = 16771272;

export const STRAW = 7680810;

export function addHead(t, e, i, n) {
  let a = group(t, 0, 0.779, 0.014),
    r = new MeshBuilder(),
    s = new MeshBuilder(),
    o = [-1, 1],
    d = n ? 22 : 12,
    c = i ? 1 : 1.058;
  r.lathe(
    [
      [-0.171, 0.034, 0.044, 0, 0.079],
      [-0.155, 0.078, 0.091, 0, 0.046],
      [-0.105, 0.122, 0.127, 0, 0.019],
      [-0.055, 0.147, 0.151, 0, 0.007],
      [-0.027, 0.151, 0.154, 0, 0.003],
      [0.024, 0.15, 0.148, 0, 0],
      [0.082, 0.153, 0.147, 0, -0.005],
      [0.154, 0.113, 0.113, 0, -0.006],
      [0.178, 0.075, 0.08],
    ],
    [13791321, 15966578, SKIN, 16757122, 16429191, SKIN, 14783602],
    d,
  );
  r.oval(0, 0.042, -0.046, 0.169, 0.177, 0.164, HAIR, d, 7);
  for (let h of o) {
    r.oval(h * 0.144, -0.039, -0.002, 0.032, 0.048, 0.029, 15369563, 8, 4);
    if (i) {
      r.rod([h * 0.151, -0.075, 0.021], [h * 0.151, -0.11, 0.026], 0.009, 0.006, GOLD);
      r.oval(h * 0.151, -0.113, 0.025, 0.013, 0.017, 0.013, 2210749, 7, 4);
    }
    let f = 0.061 * h;
    s.oval(f, 0.003, 0.143, 0.036, 0.024, 0.011, 5776438, 12, 5);
    s.oval(f, -0.001, 0.146, 0.034, 0.021, 0.0125, 16774366, 12, 5);
    s.oval(f - h * 0.002, 0.001, 0.156, 0.0176, 0.0207, 0.008, 2496036, 10, 5);
    s.oval(f - h * 0.002, -0.006, 0.162, 0.0141, 0.0129, 0.004, 9654827, 10, 4);
    s.oval(f - h * 0.002, 0.002, 0.164, 0.0114, 0.0157, 0.004, 2167845, 10, 4);
    s.oval(f - 0.006, 0.01, 0.169, 0.0058, 0.0063, 0.0037, 16776954, 7, 3);
    if (n) {
      s.oval(f + 0.008, -0.009, 0.168, 0.003, 0.003, 0.003, 16767122, 5, 3);
    }
    s.line(
      [
        [h * 0.033, 0.009, 0.156],
        [h * 0.052, 0.02, 0.159],
        [h * 0.076, 0.018, 0.153],
        [h * 0.093, 0.01, 0.145],
        [h * 0.103, 0.015, 0.133],
      ],
      i ? 0.0046 : 0.0033,
      HAIR,
      5,
    );
    let m = [
      [h * 0.029, 0.026, 0.151],
      [h * 0.046, 0.036, 0.151],
      [h * 0.071, 0.04, 0.143],
      [h * 0.09, 0.038, 0.134],
      [h * 0.106, 0.03, 0.119],
    ];
    for (let g = 1; g < m.length; g++)
      r.rod(m[g - 1], m[g], g < 3 ? 0.0083 : 0.007, g < 3 ? 0.0083 : g === 3 ? 0.007 : 0.0024, HAIR);
    if (n)
      for (let [g, b, p] of [
          [0.082, -0.057, 0.133],
          [0.097, -0.048, 0.124],
          [0.104, -0.059, 0.118],
        ])
        r.oval(g * h, b, p, 0.0038, 0.0029, 0.0038, 12737349, 5, 3);
    r.lathe(
      [
        [-0.125, 0.003, 0.003, h * 0.139, 0.081],
        [-0.078, 0.018, 0.024, h * 0.139, 0.069],
        [-0.031, 0.022, 0.036, h * 0.143, 0.061],
        [0.04, 0.039, 0.058, h * 0.131, 0.052],
        [0.111, 0.055, 0.066, h * 0.101, 0.033],
      ],
      [7221799, 4792874, HAIR, 5579050],
      10,
    );
  }
  if (
    (r.lathe(
        [
          [-0.079, 0.008, 0.008, 0, 0.156],
          [-0.072, 0.022, 0.022, 0, 0.162],
          [-0.061, 0.021, 0.023, 0, 0.166],
          [-0.04, 0.014, 0.021, 0, 0.152],
          [0.005, 0.011, 0.015, 0, 0.138],
        ],
        [12408901, 15897964, 16758921, SKIN],
        10,
      ),
      r.oval(0, -0.108, 0.146, 0.022, 0.008, 0.005, 15036518, 10, 4),
      r.line(
        [
          [-0.042, -0.093, 0.139],
          [-0.026, -0.1, 0.145],
          [0, -0.102, 0.151],
          [0.026, -0.1, 0.145],
          [0.042, -0.091, 0.139],
        ],
        0.0042,
        7349558,
        6,
      ),
      i)
  ) {
    r.lathe(
      [
        [-0.047, 0.152, 0.131, 0, -0.067],
        [0.015, 0.181, 0.164, 0, -0.037],
        [0.097, 0.182, 0.183, 0, -0.018],
        [0.161, 0.166, 0.166, 0, -0.023],
        [0.195, 0.129, 0.144, 0, -0.014],
        [0.22, 0.072, 0.094, 0, -0.015],
        [0.225, 0.027, 0.056, 0, -0.016],
      ],
      [8067627, CRIMSON, RED, 15218472, 15613226, RED],
      d,
    );
    r.lathe(
      [
        [-0.049, 0.01, 0.02, 0, -0.247],
        [-0.014, 0.131, 0.131, 0, -0.096],
        [0.06, 0.159, 0.159, 0, -0.045],
        [0.1, 0.164, 0.16, 0, -0.01],
      ],
      HAIR,
      d,
    );
    let h = [],
      f = [],
      m = [];
    for (let g = 0; g <= d; g++) {
      let b = (g / d - 0.5) * Math.PI * 1.01;
      h.push([
        0.178 * Math.sin(b),
        0.038 + 0.052 * Math.cos(b) + 0.012 * Math.sin(b * 3),
        0.171 * Math.cos(b) - 0.003,
      ]);
      f.push([0.18 * Math.sin(b), 0.085 + 0.029 * Math.cos(b), 0.182 * Math.cos(b) - 0.009]);
      m.push([0.181 * Math.sin(b), 0.068 + 0.035 * Math.cos(b), 0.181 * Math.cos(b) - 0.006]);
    }
    r.line(h, 0.022, HAIR, 7);
    r.line(f, 0.016, RED, 7);
    r.line(m, 0.0047, GOLD, 6);
    for (let g of o) {
      let b = [
        [0.016 * g, 0.083, 0.161],
        [0.048 * g, 0.065, 0.157],
        [0.081 * g, 0.053, 0.143],
        [0.119 * g, 0.032, 0.114],
        [0.14 * g, -0.023, 0.093],
        [0.138 * g, -0.071, 0.094],
      ];
      for (let p = 1; p < b.length; p++)
        r.rod(
          b[p - 1],
          b[p],
          0.022 - 0.003 * (p - 1),
          p === b.length - 1 ? 0.002 : 0.022 - 0.003 * p,
          5579051,
          9,
        );
    }
    r.oval(-0.117, 0.118, 0.128, 0.041, 0.042, 0.021, CRIMSON, 9, 4);
    for (let g = 0; g < 6; g++)
      r.oval(
        -0.117 + 0.025 * Math.sin((g * TAU) / 6),
        0.118 + 0.025 * Math.cos((g * TAU) / 6),
        0.147,
        0.011,
        0.011,
        0.008,
        GOLD,
        7,
        3,
      );
    r.oval(-0.117, 0.118, 0.158, 0.014, 0.015, 0.01, 1287593, 8, 5);
    r.oval(0, -0.059, -0.186, 0.103, 0.103, 0.081, HAIR, 12, 6);
    r.oval(0, -0.089, -0.223, 0.072, 0.052, 0.055, CRIMSON, 12, 5);
  } else {
    r.lathe(
      [
        [0.051, 0.168, 0.171],
        [0.069, 0.183, 0.182],
        [0.127, 0.185, 0.19],
        [0.142, 0.177, 0.179],
        [0.153, 0.124, 0.123],
      ],
      [HAIR, PALETTE.ink, CRIMSON, RED],
      16,
    );
    r.oval(0, 0.154, 0, 0.074, 0.005, 0.078, GOLD, 12, 3);
    for (let h of o) {
      r.rod([0, -0.081, 0.163], [0.045 * h, -0.095, 0.151], 0.016, 0.019, HAIR, 8);
      r.rod([0.045 * h, -0.095, 0.151], [0.079 * h, -0.089, 0.134], 0.019, 0.004, HAIR, 8);
    }
  }
  r.mesh(a, e);
  a.scale.x = c;
  let l = s.mesh(a, e, 0, -0.013);
  return {
    head: a,
    blink(h) {
      let f = (h + 1.33) % 4.67,
        m = smooth((f - 3.54) / 0.059) * (1 - smooth((f - 3.614) / 0.106));
      l.scale.y = 1 - m * 0.916;
    },
  };
}

export const SIDES = [-1, 1];

export function addTrim(t, e, i, n, a, r, s = CRIMSON, o = PALETTE.gold) {
  let d = a + 0.0015;
  t.lathe(
    [
      [e, n, d],
      [e + i * 0.13, n, d],
      [e + i * 0.87, n, d],
      [e + i, n, d],
    ],
    [o, s, o],
    24,
  );
  let c = (l, h) => [
    Math.sin((l * TAU) / r) * (n + 0.0025),
    e + h * i,
    Math.cos((l * TAU) / r) * (d + 0.0025),
  ];
  for (let l = 0; l < r; l++) {
    t.quad(c(l, 0.5), c(l + 0.5, 0.9), c(l + 1, 0.5), c(l + 0.5, 0.1), o);
    t.quad(c(l + 0.18, 0.5), c(l + 0.5, 0.74), c(l + 0.82, 0.5), c(l + 0.5, 0.26), s);
  }
}

export function addBasket(t) {
  t.lathe(
    [
      [-0.32, 0.12],
      [-0.13, 0.155],
      [-0.104, 0.155 + 0.006],
    ],
    [PALETTE.wood, STRAW],
    12,
    0.26,
  );
  for (let n = 0; n < 12; n++) {
    let a = (n * TAU) / 12;
    t.rod(
      [0.12 * Math.cos(a), -0.32, 0.12 * Math.sin(a)],
      [0.155 * Math.cos(a), -0.11, 0.155 * Math.sin(a)],
      0.004,
      0.005,
      STRAW,
      4,
    );
  }
  for (let [n, a] of [
      [-0.315, 0.126],
      [-0.24, 0.14],
      [-0.135, 0.161],
    ])
    t.join(t.ring(n, a, a, 0, 0, 0, 12), t.ring(n + 0.022, a + 0.002, a + 0.002, 0, 0, 0, 12), NAVY);
  t.cap(t.ring(-0.102, 0.155 - 0.009, 0.155 - 0.009, 0, 0, 0, 12), 2650490);
  let i = [];
  for (let n = 0; n <= 10; n++)
    i.push([Math.cos((PI * n) / 10) * 0.155, Math.sin((PI * n) / 10) * 0.16 - 0.12, 0]);
  t.line(i, 0.012, NAVY);
}

export function addTorso(t, e, i, n) {
  let a = new MeshBuilder();
  a.lathe(
    [
      [0.48, 0.124, 0.094, 0, 0.01],
      [0.533, 0.079, 0.076, 0, 0.002],
      [0.655, 0.074, 0.07, 0, 0.019],
    ],
    [15044712, SKIN],
    13,
  );
  let r = [
      [-0.03, 0.185, 0.151, 0.002, 0.197],
      [0.147, 0.16, 0.118, 0, 0.16],
      [0.25, 0.178, 0.138, 0.012, 0.315],
      [0.353, 0.213, 0.166, 0.021, 0.482],
      [0.435, 0.215, 0.151, 0.016, 0.713],
      [0.487, 0.216, 0.12, 0.004, 0.888],
      [0.511, 0.193, 0.105, 0.002, 0.85],
      [0.537, 0.11, 0.084, 0, 0.81],
    ],
    s = [],
    o = [];
  for (let [d, c, l, h, f] of r) {
    let g = [];
    for (let b = 0; b < 28; b++) {
      let p = b <= 6 ? f * (b / 3 - 1) : f + ((b - 6) * (TAU - 2 * f)) / 22;
      g.push([Math.sin(p) * c, d, Math.cos(p) * l + h]);
    }
    s.push(g);
    o.push([g[6][0], d, g[6][2] + 0.003]);
  }
  a.surface(s, (d, c, l) =>
    c < 6 ?
    c === 0 || c === 5 ?
    15186331 :
    CREAM :
    c === 6 || c === 27 ?
    CRIMSON :
    d === 5 && !l ?
    14495792 :
    n,
  );
  a.cap(s[s.length - 1], LINEN);
  a.lathe(
    [
      [0.51, 0.115, 0.093],
      [0.549, 0.097, 0.089],
      [0.563, 0.092, 0.081],
    ],
    [CREAM, 15908194],
    14,
  );
  for (let d of SIDES) {
    let c = o.map(([l, h, f]) => [d * l, h, f]);
    a.line(c, 0.011, GOLD);
    for (let l = 2; l <= 5; l++) {
      let [h, f, m] = c[l];
      a.oval(h + d * 0.013, f - 0.026, m + 0.002, 0.014, 0.015, 0.011, 16763988, 7, 4);
      a.oval(h + d * 0.041, f - 0.015, m - 0.024, 0.011, 0.01, 0.01, GOLD, 7, 3);
    }
  }
  a.line(
    [
      [0, 0.286, 0.178],
      [0, 0.378, 0.19],
      [0, 0.468, 0.158],
      [0, 0.519, 0.114],
    ],
    0.007,
    16172672,
  );
  a.oval(0, 0.393, 0.191, 0.026, 0.032, 0.012, GOLD, 10, 4);
  a.oval(0, 0.395, 0.201, 0.016, 0.021, 0.009, NAVY, 9, 4);
  a.lathe(
    [
      [-0.023, 0.197, 0.151],
      [0.044, 0.192, 0.15],
      [0.083, 0.185, 0.149],
    ],
    [NAVY, STRAW],
    18,
  );
  addTrim(a, 0.022, 0.101, 0.199, 0.159, 13, i ? CRIMSON : NAVY);
  a.oval(0, 0.074, 0.16, 0.049, 0.054, 0.024, GOLD, 12, 5);
  a.oval(0, 0.074, 0.179, 0.031, 0.032, 0.014, 1674135, 12, 5);
  if (!(i)) {
    a.lathe(
      [
        [-0.139, 0.235, 0.185],
        [0.025, 0.194, 0.146],
        [0.044, 0.19, 0.15],
      ],
      [n, CRIMSON],
      16,
    );
  }
  a.mesh(t, e);
}

export function addScarf(t, e) {
  let i = new MeshBuilder();
  for (let n of SIDES) {
    let a = n < 0 ? 0.31 : 0.45,
      r = [],
      s = [];
    for (let o = 0; o <= 7; o++) {
      let d = o / 7,
        c = 0.014 + 0.057 * Math.sin(d * PI * 0.838),
        l = [];
      for (let h of [-1, 0, 1]) {
        let f = n * (0.014 + 0.089 * d + h * c),
          m = -d * a + h * d * d * 0.035;
        l.push([f, m, -0.068 * Math.sin(PI * d) - 0.043 * d - 0.016 * h * h]);
      }
      if (o)
        for (let h = 0; h < 2; h++) i.quad(s[h], s[h + 1], l[h + 1], l[h], h ? RED : CRIMSON);
      s = l;
      r.push(l[2]);
    }
    i.line(r, 0.005, GOLD, 5);
  }
  return i.mesh(t, e, 0, -0.089, -0.234);
}

export function addCrook(t, e) {
  let i = new MeshBuilder();
  i.rod([0, -1.087, 0], [0, 0.46, 0], 0.021, 0.023, 9453603, 10);
  i.rod([0, -1.092, 0], [0, -1.028, 0], 0.022, 0.024, GOLD, 9);
  i.rod([0, -0.117, 0], [0, 0.087, 0], 0.029, 0.029, STRAW, 9);
  for (let a of [-0.112, -0.088, 0.069, 0.286, 0.316, 0.449])
    i.rod([0, a, 0], [0, a + 0.012, 0], 0.03, 0.03, GOLD, 9);
  let n = [];
  for (let a = 0; a <= 18; a++) {
    let r = (PI * 1.13 * a) / 18;
    n.push([0, 0.446 + 0.125 * Math.sin(r), 0.109 * (1 - Math.cos(r))]);
  }
  i.line(n, 0.023, PALETTE.wood, 8);
  i.oval(...n[18], 0.026, 0.032, 0.026, GOLD, 8, 4);
  return i.mesh(t, e);
}

export function addLimbs(t, e, i, n) {
  let a = new MeshBuilder(),
    r = new MeshBuilder(),
    s = new MeshBuilder(),
    o = new MeshBuilder(),
    d = new MeshBuilder(),
    c = new MeshBuilder();
  a.lathe(
    [
      [-1.095, 0.061, 0.062],
      [-0.976, 0.074, 0.074],
      [-0.782, 0.068, 0.069],
      [-0.571, 0.079, 0.081],
      [-0.247, 0.099, 0.093],
      [-0.098, 0.094, 0.088],
      [0.085, 0.073, 0.073],
      [0.202, 0.039, 0.039],
    ],
    [15250311, LINEN, CREAM, LINEN, CREAM, LINEN, CREAM],
    12,
  );
  r.lathe(
    [
      [-1.035, 0.044],
      [-0.982, 0.056],
      [-0.902, 0.061],
      [-0.841, 0.06],
      [-0.729, 0.062],
      [-0.67, 0.063],
      [-0.602, 0.072],
      [-0.236, 0.08],
      [-0.115, 0.077],
      [0.052, 0.058],
      [0.109, 0.037],
    ],
    [GOLD, CRIMSON, GOLD, RED, GOLD, 14197892, CREAM, LINEN, CREAM, LINEN],
    12,
  );
  s.oval(0, -0.012, 0, 0.052, 0.061, 0.057, SKIN, 10, 5);
  s.oval(-i * 0.022, 0.016, 0.041, 0.034, 0.032, 0.027, 15634532, 8, 4);
  for (let l = 0; l < 3; l++)
    s.oval(i * 0.016, -0.032 + l * 0.021, 0.034, 0.041, 0.014, 0.027, SKIN, 6, 3);
  if (!(n)) {
    o.lathe(
      [
        [-1.14, 0.071],
        [-0.858, 0.098],
        [-0.387, 0.122],
        [-0.135, 0.116],
        [0.084, 0.089],
      ],
      NAVY,
      10,
    );
  }
  d.lathe(
    [
      [-1.053, 0.051],
      [-0.915, 0.064],
      [-0.782, 0.061],
      [-0.471, 0.083],
      [-0.345, 0.092],
      [-0.284, 0.093],
      [-0.161, 0.083],
      [0.014, 0.078],
      [0.109, 0.07],
    ],
    [HAIR, STRAW, STRAW, 9454635, GOLD, STRAW, NAVY, NAVY],
    10,
  );
  c.lathe(
    [
      [-0.087, 0.072, 0.128, 0, 0.049],
      [-0.069, 0.083, 0.149, 0, 0.06],
      [-0.042, 0.082, 0.145, 0, 0.061],
      [-0.004, 0.079, 0.123, 0, 0.034],
      [0.043, 0.065, 0.078, 0, 0.012],
      [0.076, 0.062, 0.071],
    ],
    [HAIR, 4991281, 9718065, STRAW, 6564391],
    12,
  );
  for (let l = 0; l < 3; l++)
    c.line(
      [
        [-0.061, 0.004 - l * 0.013, 0.048 + l * 0.04],
        [0, 0.047 - l * 0.014, 0.054 + l * 0.04],
        [0.06, 0.004 - l * 0.013, 0.048 + l * 0.04],
      ],
      0.006,
      15309127,
      5,
    );
  return {
    upper: a.mesh(t, e),
    lower: r.mesh(t, e),
    palm: s.mesh(t, e),
    thigh: n ? null : o.mesh(t, e),
    shin: d.mesh(t, e),
    foot: c.mesh(t, e),
  };
}

export function addSkirt(t, e) {
  let i = new MeshBuilder(),
    a = [
      [-0.665, 0.339, 0.296],
      [-0.576, 0.33, 0.294],
      [-0.487, 0.32, 0.283],
      [-0.368, 0.297, 0.252],
      [-0.213, 0.254, 0.209],
      [-0.087, 0.22, 0.172],
      [0.013, 0.2, 0.157],
      [0.056, 0.177, 0.144],
    ].map(([f, m, g]) =>
      i.ring(f, m, g, 0, 0, 0, 48).map(([b, p, u], v) => {
        let M = 1 + (v % 3 === 0 ? -0.075 : 0.013) * smooth(-f * 6);
        return [b * M, p, u * M];
      }),
    );
  i.surface(a, (f, m, g) => (f === 0 && !g ? 15119483 : m % 3 === 0 && f !== 6 ? 15910048 : CREAM));
  addTrim(i, -0.665, 0.078, 0.342, 0.305, 23);
  addTrim(i, -0.568, 0.018, 0.337, 0.298, 20, RED, GOLD);
  i.cap(a[0], 5317432);
  let r = i.mesh(t, e),
    s = r.geometry.getAttribute('position');
  if ('setUsage' in s) {
    s.setUsage(DynamicDrawUsage);
  }
  let o = s.array.slice(),
    d = new Map();
  for (let f = 0; f < o.length; f += 3) {
    let m = o[f + 1];
    if (!(d.has(m))) {
      d.set(m, []);
    }
    d.get(m).push(f);
  }
  let c = [...d].map(([f, m]) => ({
      y: f,
      indices: m,
      weight: smooth((0.038 - f) / 0.398),
      hem: smooth((0.02 - f) / 0.69),
    })),
    l = (f, m) => {
      let [g, b] = m > f.knee[1] ? [f.hip, f.knee] : [f.knee, f.ankle];
      return lerp(g[2], b[2], Math.max(0, Math.min(1, (g[1] - m) / (g[1] - b[1] || 1e-4))));
    },
    h = s.array;
  r.geometry.boundingSphere.radius += 0.54;
  return (f, m, g, b, p) => {
    r.position.copy(f);
    for (let { y: u, indices: v, weight: M, hem: S } of c) {
      let T = Math.min(1, -u / 0.612) * p,
        P = l(m[0], f.y + u + T),
        y = l(m[1], f.y + u + T),
        I = Math.max(m[0].ankle[2], m[1].ankle[2]),
        E = Math.min(m[0].ankle[2], m[1].ankle[2]),
        A = Math.max(P, y),
        _ = Math.min(P, y),
        $ = 0.72 * A + 0.28 * I,
        k = 0.72 * _ + 0.28 * E,
        J = 0.244 * Math.tanh(Math.max(0, $ - 0.045) * 3.5),
        F = 0.226 * Math.tanh(Math.max(0, -k - 0.022) * 3.3);
      for (let j of v) {
        let Z = o[j],
          X = o[j + 2],
          O = smooth((X + 0.219) / 0.438);
        h[j] = Z + S * g + b * X;
        h[j + 1] = u + T + S * (g * Z + 0.021 * b * X);
        h[j + 2] = X + M * ((J + F) * O - F) - Z * b;
      }
    }
    s.needsUpdate = true;
  };
}

export function makePerson(t, e, i = true, n = false, a = RED, r = false) {
  let s = group(t),
    o = group(s, 0, 0.84),
    d = e.mat.actor ?? e.mat.stone,
    c = i && !r,
    { head: l, blink: h } = addHead(o, d, i, n || !r),
    f = i ? addScarf(l, d) : null,
    m = i ? addSkirt(s, d) : null;
  addTorso(o, d, i, a);
  let g = SIDES.map((P) => addLimbs(s, d, P, i)),
    b = [],
    p = c ? addCrook(s, d) : null,
    u = new MeshBuilder();
  if (c) {
    addBasket(u);
  }
  let v = c ? u.mesh(s, d) : null,
    M = new Gait(),
    S = new Vector3();

  function T(P, y, I, E) {
    M.update(s, P, y, I, false, E);
    let { cycle: A, bank: _, stride: $ } = M,
    k = E?.flight ?? 0,
      J = E?.compression ?? 0,
      F = E?.slope,
      j = smooth(($ - 1.49) / 1.86),
      Z = M.pace * (1 - 0.72 * k),
      X = 0.551 - 0.243 * smooth(($ - 1.36) / 1.05) - 0.085 * j,
      O = (A - X * 0.5) * TAU,
      q = Math.sin(O) * Z,
      oe = (0.5 - 0.5 * Math.cos(2 * O)) * Z,
      Pe = Math.sin(1.94 * P),
      je = o.position,
      We = -0.032 * Math.cos(O) * Z;
    je.set(We, 0.849 + 0.005 * Pe - 0.047 * Z - 0.061 * J + 0.041 * oe - 0.028 * k, 0);
    o.rotation.set(
      0.041 + 0.126 * Z + 0.061 * j + 0.063 * J - 0.053 * k,
      -0.195 * q - 0.032 * _,
      -0.062 * _ + We * 0.83 + 0.009 * Pe,
      'YXZ',
    );
    l.rotation.set(
      -o.rotation.x * 0.81 + 0.034 * Math.cos(1.32 * P) + 0.017 - 0.023 * oe,
      -o.rotation.y * 0.8 + 0.27 * _ + 0.115 * Math.sin(0.48 * P) + (n ? -0.136 : 0),
      -0.56 * o.rotation.z + 0.021 * Math.cos(0.67 * P),
    );
    h(P);
    if (f) {
      f.rotation.set(
        0.091 + 0.107 * Math.sin(3.6 * P) + 0.72 * Z + 0.31 * k + 0.13 * q,
        0.17 * Math.sin(3.11 * P) + 0.47 * _,
        0.082 * Math.cos(P * 2.33) - 0.117 * q,
      );
    }
    let ze = 0.103 + 0.097 * Z + 0.054 * j + 0.127 * k + 0.051 * J;
    for (let N = 0; N < 2; N++) {
      let K = SIDES[N],
        de = g[N],
        Ee = footCycle(A + 0.5 * N, X, $),
        ue = Ee.lift * Z,
        Ye = lerp(0.047 * K * (1 - Z) + Ee.z * Z, N === 0 ? 0.286 : -0.342, k),
        pt = K * (0.117 - 0.032 * Z) + _ * 0.036,
        U = (F?.(pt, Ye) ?? 0) * (1 - k),
        ct = Z * Math.sin(Ee.swing * TAU) * 0.48 + k * (N === 0 ? -0.04 : 0.76),
        we = Math.max(0, Math.sin(ct)) * 0.136 + Math.max(0, -Math.sin(ct)) * 0.063,
        be = [pt, 0.087 + U + ue * (0.101 + 0.134 * j) + k * (N === 0 ? 0.189 : 0.106) + we, Ye],
        pe = [je.x + 0.101 * K, je.y, 0.044 * K * q],
        Ke = twoBoneIK(pe, be, [K * 0.126, 0, 1], 0.41, 0.405);
      if (((b[N] = { hip: pe, knee: Ke, ankle: be }), de.thigh)) {
        stretchBetween(de.thigh, pe, Ke);
        stretchBetween(de.shin, Ke, be);
      } else {
        let lt = je.y - 0.665 + ze,
          R = Math.min(1, Math.max(0, (lt + 0.034 - be[1]) / Math.max(0.001, Ke[1] - be[1]))),
          x = lerp(be[2], Ke[2], R),
          V = [lerp(be[0], Ke[0], R), lerp(be[1], Ke[1], R), Math.tanh(x / 0.443) * 0.435];
        de.shin.visible = V[1] > be[1] + 0.016;
        if (de.shin.visible) {
          stretchBetween(de.shin, V, be);
        }
      }
      de.foot.position.set(...be);
      de.foot.rotation.set(ct, K * (0.131 - 0.094 * Z), 0, 'YXZ');
      S.set(0.202 * K, 0.437, 0.002)
        .applyQuaternion(o.quaternion)
        .add(je);
      let ve = S.toArray(),
        ye;
      if (N === 0 && p) {
        let lt = 0.064 + 0.27 * Z + 0.14 * q + 0.35 * k,
          R = 0.35 + 0.118 * q,
          x = (F?.(-0.397, R - 0.065) ?? 0) * (1 - k);
        ye = [
          -0.383 + We - 0.083 * k,
          1.091 + x + 0.006 * Pe + 0.069 * oe + 0.042 * Z + 0.127 * k,
          R,
        ];
        p.position.set(...ye);
        p.rotation.set(lt, -0.71 + 0.13 * q, -0.093 - 0.089 * _, 'ZXY');
      } else {
        if (N === 1 && v) {
          ye = [
            0.446 + We + 0.061 * k,
            0.83 + oe * 0.042 + 0.104 * k + 0.035 * j - 0.023 * J + 0.004 * Pe,
            0.089 - 0.181 * q - 0.063 * Z,
          ];
          v.position.set(...ye);
          v.rotation.set(
            0.105 + 0.237 * Z * Math.sin(O - 0.91) - k * 0.27,
            0.043 * Math.cos(P) + 0.083 * q,
            0.129 + 0.091 * _ + 0.077 * q,
          );
        } else {
          ye = [
            K * (0.269 + 0.049 * Z + 0.066 * k) + We,
            0.821 + 0.037 * oe + 0.096 * j + 0.185 * k + 0.008 * Pe,
            0.097 - 0.264 * K * q + 0.098 * j - 0.072 * K * k,
          ];
        }
      }
      let vt = twoBoneIK(ve, ye, [0.48 * K, -0.54, -1], 0.286, 0.285);
      stretchBetween(de.upper, ve, vt);
      stretchBetween(de.lower, vt, ye);
      de.palm.position.set(...ye);
      de.palm.rotation.y = -0.4 * K;
    }
    m?.(je, b, 0.018 * Math.sin(O - 0.94) * Z + 0.011 * _, 0.038 * q + 0.044 * _, ze);
  }
  T(0, 0, 0);
  return { root: s, pose: T };
}
