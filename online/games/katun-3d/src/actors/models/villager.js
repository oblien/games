// The six villagers (and Vida of the caravan): about three heads tall, big hands and shoes, silhouettes that differ in black and
// from above. Body idea and colours follow the original villagers of Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
// All parts are rigid. poses/body.js moves them through the handles of makeVillager().
// Dye slots: 1 house colour, 2 cloth, 3 skin, 4 accent. Everything else has its own pigment.
import { TAU, tint } from '../../engine/kit.js';
import { grey, node, partKit } from '../sculpt.js';

const WHITE = 0xf6efdf, INK = 0x1d1c26, GOLD = 0xf2b93b, LEATHER = 0x7a4a2a, SOLE = 0x4a2c1c, MOUTH = 0x6b1f22;

/**
 * Bones in metres before `scale`. hip: height of the hips, trunk: hips to neck, arm: upper and lower arm each, bend: forward lean at rest,
 * stance: half distance of the feet, stride, waddle, bounce, swing: how they walk. skirt: length below the hips.
 */
export const SHAPES = {
  stana: { scale: 0.95, hip: 0.47, trunk: 0.47, shoulder: 0.23, arm: 0.25, hand: 0.95, head: 1.06, bend: 0.42, stance: 0.12, stride: 0.62, waddle: 0.11, bounce: 0.5, swing: 0.55, skirt: 0.37, shoe: 1.12 },
  petar: { scale: 1.08, hip: 0.6, trunk: 0.66, shoulder: 0.39, arm: 0.31, hand: 1.4, head: 1, bend: 0, stance: 0.18, stride: 1.1, waddle: 0.08, bounce: 0.8, swing: 0.9, skirt: 0, shoe: 1.25 },
  jovana: { scale: 1, hip: 0.68, trunk: 0.55, shoulder: 0.235, arm: 0.28, hand: 1, head: 1.02, bend: 0, stance: 0.1, stride: 1.15, waddle: 0.03, bounce: 1.35, swing: 1.15, skirt: 0.46, shoe: 1 },
  vasilije: { scale: 1, hip: 0.86, trunk: 0.52, shoulder: 0.215, arm: 0.35, hand: 1.18, head: 0.95, bend: 0, stance: 0.1, stride: 1.3, waddle: 0.04, bounce: 1.15, swing: 1.4, skirt: 0, shoe: 1.2 },
  jela: { scale: 0.98, hip: 0.6, trunk: 0.53, shoulder: 0.26, arm: 0.27, hand: 1, head: 1.03, bend: 0, stance: 0.12, stride: 0.95, waddle: 0.08, bounce: 0.9, swing: 0.8, skirt: 0.46, shoe: 1 },
  mitar: { scale: 1.02, hip: 0.47, trunk: 0.63, shoulder: 0.33, arm: 0.28, hand: 1.2, head: 1.06, bend: 0.03, stance: 0.18, stride: 0.85, waddle: 0.13, bounce: 0.7, swing: 0.7, skirt: 0, shoe: 1.2 },
  vida: { scale: 0.98, hip: 0.62, trunk: 0.54, shoulder: 0.25, arm: 0.27, hand: 1, head: 1.02, bend: 0, stance: 0.11, stride: 1, waddle: 0.05, bounce: 1, swing: 0.9, skirt: 0.48, shoe: 1 },
};

/** Skull with ears, nose and cheeks. Everybody shares the round face, the nose makes the difference. */
function skull(s, { nose = [0.055, 0.05, 0.06], drop = 0.19, jaw = 0.255, cheeks = 0xe77f62, old = false } = {}) {
  s.dye = 3;
  s.lathe([[0, 0.1, 0.1], [0.05, 0.2, 0.2, 0, 0.012], [0.14, jaw + 0.012, 0.255, 0, 0.012], [0.26, 0.285, 0.268], [0.39, 0.265, 0.25], [0.49, 0.18, 0.17], [0.54, 0.05, 0.05]], [grey(0.86), grey(0.96), grey(1), grey(1.03), grey(1.02)], 13);
  s.oval(0, drop, 0.27, ...nose, grey(0.93), 8, 5);
  for (const d of [-1, 1]) s.oval(d * 0.285, 0.23, -0.01, 0.045, 0.07, 0.04, grey(0.9), 6, 4);
  s.dye = 0;
  s.with({ fine: true }, () => {
    for (const d of [-1, 1]) s.oval(d * 0.17, 0.155, 0.205, 0.055, 0.036, 0.028, cheeks, 7, 3);
    if (old) for (const d of [-1, 1]) s.line([[d * 0.07, 0.17, 0.272], [d * 0.115, 0.12, 0.25], [d * 0.12, 0.08, 0.23]], 0.006, 0x9a5c40, 3);
  });
}
function eyes(s, iris = 0x3a2a20, size = 1) {
  s.fine = true;
  for (const d of [-1, 1]) {
    s.oval(d * 0.102, 0, 0.238, 0.066 * size, 0.082 * size, 0.034, 0xfdf9ee, 9, 5);
    s.oval(d * 0.096, -0.004, 0.262, 0.035 * size, 0.05 * size, 0.02, iris, 8, 4);
    s.oval(d * 0.096 - 0.012, 0.018, 0.279, 0.012, 0.014, 0.008, 0xffffff, 5, 3);
  }
}
const brow = (colour, thick = 0.019, long = 0.075) => (s) => {
  s.fine = true;
  s.tube([[-long, -0.008, 0], [0, 0.014, 0.012], [long, -0.004, -0.02]], [thick * 0.6, thick, thick * 0.55], colour, 5);
};
/** Open mouth, 1 = shouting. Closed it is a dark line. */
function mouth(s) {
  s.fine = true;
  s.oval(0, 0, 0, 0.072, 0.07, 0.026, MOUTH, 9, 4);
  s.oval(0, -0.028, 0.012, 0.045, 0.03, 0.02, 0xd9695f, 7, 3);
  s.oval(0, 0.04, 0.014, 0.05, 0.016, 0.016, 0xfffaf0, 7, 3);
}
/** Limbs hang from y 0 to y -1 and are stretched between their joints. */
const limb = (rows, colours, n = 7) => (s) => s.lathe(rows.map(([y, r, q]) => [y, r, q ?? r]), colours, n);
function hand(side, k) {
  return (s) => {
    s.dye = 3;
    s.oval(0, -0.035 * k, 0.005, 0.078 * k, 0.088 * k, 0.07 * k, grey(1), 8, 5);
    s.oval(-side * 0.055 * k, -0.02 * k, 0.05 * k, 0.03 * k, 0.045 * k, 0.034 * k, grey(0.94), 5, 3);
    s.with({ fine: true }, () => {
      for (let i = -1; i <= 1; i++) s.oval(side * 0.02 * k, -0.075 * k + i * 0.03 * k, 0.058 * k, 0.045 * k, 0.012 * k, 0.018 * k, grey(0.86), 5, 2);
    });
  };
}
/** Opanci: soft leather shoes with a curled tip */
const opanak = (k, leather = LEATHER, sock = 0xe9dcc0, curl = true) => (s) => {
  s.oval(0, -0.01, 0.055 * k, 0.088 * k, 0.075 * k, 0.17 * k, leather, 9, 5);
  s.oval(0, -0.055, 0.055 * k, 0.092 * k, 0.03, 0.176 * k, SOLE, 9, 3);
  if (curl) s.tube([[0, 0.0, 0.2 * k], [0, 0.055 * k, 0.25 * k], [0, 0.11 * k, 0.225 * k]], [0.04 * k, 0.026 * k, 0.008], tint(leather, 0.1), 5);
  s.lathe([[0.02, 0.06 * k, 0.06 * k, 0, -0.01], [0.1, 0.066, 0.066]], sock, 7);
};
/** Flat Montenegrin cap: black rim, top in the house colour */
function cap(s, { r = 0.28, tilt = 0.03, tassel = false } = {}) {
  s.lathe([[0.4, r - 0.005, r - 0.012], [0.52, r + 0.015, r + 0.005, tilt * 0.4, 0]], INK, 12);
  s.dye = 1;
  s.lathe([[0.515, r + 0.018, r + 0.008, tilt * 0.4, 0], [0.56, r + 0.012, r + 0.004, tilt * 0.6, 0], [0.585, r - 0.05, r - 0.05, tilt, 0], [0.59, 0.03, 0.03, tilt, 0]], [grey(0.85), grey(1.05), grey(1.15)], 12);
  s.dye = 0;
  s.with({ fine: true }, () => s.oval(tilt, 0.592, 0.02, 0.07, 0.008, 0.07, GOLD, 8, 3));
  if (tassel) s.tube([[r * 0.7, 0.57, 0], [r + 0.05, 0.52, 0.02], [r + 0.07, 0.36, 0.03]], [0.014, 0.014, 0.04], GOLD, 5);
}
const sash = (s, y, r, q, z, h = 0.12) => {
  s.dye = 1;
  s.lathe([[y, r, q, 0, z], [y + h * 0.5, r + 0.012, q + 0.012, 0, z], [y + h, r - 0.004, q - 0.004, 0, z]], [grey(0.86), grey(1.1)], 12);
  s.dye = 0;
};
const buttons = (s, points, colour = GOLD) => s.with({ fine: true }, () => points.forEach((p) => s.oval(...p, 0.017, 0.017, 0.012, colour, 5, 3)));

/** Two cones that swing on their own: from the waist to the knee and from the knee to the hem. paint(band, column) gives colours */
function skirtUpper(len, r0, r1, paint) {
  return (s) => s.loft([s.ring(-len * 0.62, r1 * 0.9, r1 * 0.84, 0, 0, 0, 14), s.ring(-len * 0.28, r1 * 0.72, r1 * 0.66, 0, 0, 0, 14), s.ring(0.06, r0, r0 * 0.86, 0, 0, 0, 14)], (r, c) => paint(s, r, c, 0), false);
}
function skirtLower(len, r1, paint, apron = null) {
  return (s) => {
    s.loft([s.ring(-len, r1 * 1.08, r1 * 1.0, 0, 0, 0, 14), s.ring(-len * 0.86, r1 * 1.05, r1 * 0.98, 0, 0, 0, 14), s.ring(-len * 0.5, r1 * 0.84, r1 * 0.78, 0, 0, 0, 14)], (r, c, up) => paint(s, r + (up ? 1 : 0), c, 1), false);
    s.dye = 0;
    s.cap(s.ring(-len * 0.8, r1, r1 * 0.94, 0, 0, 0, 10), 0x4b3a3a);
    apron?.(s);
  };
}

/** What makes each of them special. torso, head, own hat and extras; sleeve: [upper arm draw, lower arm draw] */
const LOOKS = {
  stana: {
    torso(s) {
      s.dye = 2;
      s.lathe([[-0.06, 0.2, 0.19], [0.08, 0.215, 0.2], [0.24, 0.24, 0.22, 0, -0.02], [0.36, 0.22, 0.19, 0, -0.035], [0.46, 0.12, 0.12, 0, -0.01]], [grey(0.9), grey(1), grey(1.12), grey(1.1)], 11);
      s.dye = 0;
      // Shawl ends crossed on the chest, silver brooch
      for (const d of [-1, 1]) s.tube([[d * 0.17, 0.4, 0.05], [d * 0.1, 0.26, 0.2], [-d * 0.05, 0.08, 0.21]], [0.05, 0.055, 0.04], 0x3b3848, 5);
      s.with({ fine: true }, () => s.oval(0, 0.2, 0.245, 0.035, 0.035, 0.015, 0xe8e4d8, 7, 3));
      sash(s, -0.02, 0.215, 0.205, 0, 0.09);
    },
    head(s) {
      skull(s, { nose: [0.05, 0.05, 0.095], drop: 0.17, jaw: 0.24, old: true });
      s.oval(0, 0.44, 0.13, 0.17, 0.075, 0.12, 0xe9e5dd, 9, 4); // white hair under the scarf
      s.with({ fine: true }, () => {
        s.oval(0.06, 0.12, 0.262, 0.014, 0.014, 0.012, 0x8a4a34, 5, 3); // a wart, of course
        for (const d of [-1, 1]) s.line([...Array(9)].map((_, i) => [d * 0.102 + Math.sin((i / 8) * TAU) * 0.088, 0.275 + Math.cos((i / 8) * TAU) * 0.088, 0.268 - Math.abs(Math.sin((i / 8) * TAU)) * 0.012]), 0.008, 0xb98a3a, 3);
      });
    },
    hat(s) {
      // Black headscarf: hood open at the face, band in the house colour, knot under the chin
      s.loft([s.hoop(0.14, 0.3, 0.315, 0, 0.27), s.hoop(0.06, 0.325, 0.34, 0, 0.28), s.hoop(-0.1, 0.33, 0.345, 0, 0.27), s.hoop(-0.24, 0.25, 0.26, 0, 0.25), s.hoop(-0.33, 0.09, 0.1, 0, 0.22)], [0x2e2b38, 0x34313f, 0x2b2935, 0x24222d], false);
      s.dye = 1;
      s.loft([s.hoop(0.15, 0.306, 0.32, 0, 0.27), s.hoop(0.095, 0.326, 0.34, 0, 0.275)], [grey(1.1)], false);
      s.dye = 0;
      s.oval(0, -0.01, 0.17, 0.06, 0.045, 0.05, 0x34313f, 7, 4);
      for (const d of [-1, 1]) s.tube([[0, -0.01, 0.18], [d * 0.08, -0.07, 0.2], [d * 0.11, -0.16, 0.18]], [0.03, 0.045, 0.012], 0x2e2b38, 5);
      s.with({ fine: true }, () => { for (let i = -2; i <= 2; i++) for (const y of [0.1, -0.1]) s.oval(i * 0.1, 0.57 - Math.abs(i) * 0.035 - Math.abs(y) * 0.3, -0.06 + y, 0.024, 0.014, 0.024, [0xd9543c, 0xf0c04a, 0x6fae6a][(i + 5) % 3], 5, 3); });
    },
    tail: { at: [0, 0.16, -0.27], draw(s) { s.loft([s.hoop(0.02, 0.13, 0.05), s.hoop(-0.04, 0.1, 0.07, 0, -0.12), s.hoop(-0.06, 0.02, 0.02, 0, -0.3)], [0x2b2935, 0x24222d]); s.with({ fine: true }, () => s.oval(0, -0.1, -0.06, 0.03, 0.03, 0.02, 0xd9543c, 6, 3)); } },
    skirt: [0.21, 0.31, (s, r, c, lower) => { const front = c <= 2 || c >= 12; s.dye = front && !(lower && r === 0) ? 0 : 2; return front ? (lower && r === 0 ? grey(1) : c % 2 ? 0xc24434 : 0xb23a2a) : grey(lower ? (r === 0 ? 1.35 : 1) : 1.05); },
      (s) => s.with({ fine: true }, () => { for (let i = -2; i <= 2; i++) s.oval(i * 0.055, -0.31, 0.29 - i * i * 0.007, 0.016, 0.016, 0.01, GOLD, 5, 3); })],
    upper: (s) => { s.dye = 1; limb([[-1.06, 0.075], [-0.8, 0.1], [-0.35, 0.105], [0.12, 0.07]], [grey(0.9), grey(1), grey(1.12)])(s); },
    fore: (s) => { s.dye = 1; limb([[-0.72, 0.075], [-0.5, 0.085], [0.08, 0.08]], [grey(1), grey(1.1)])(s); s.dye = 0; limb([[-0.8, 0.07], [-0.7, 0.08]], 0xf0e8d8)(s); s.dye = 3; limb([[-1, 0.045], [-0.76, 0.05]], grey(0.95))(s); },
    legs: [0, (s) => limb([[-1.0, 0.05], [-0.4, 0.06], [0.05, 0.06]], [0xe9e2d2, 0xb7a99a])(s)],
    shoe(s) { s.oval(0, 0.0, 0.05, 0.105, 0.075, 0.175, 0xc2413a, 9, 5); s.oval(0, -0.05, 0.05, 0.108, 0.03, 0.18, 0x6d2b2b, 8, 3); s.oval(0, 0.075, 0.15, 0.05, 0.045, 0.05, 0xfaf3e2, 6, 4); s.with({ fine: true }, () => s.oval(0, 0.04, 0.02, 0.075, 0.045, 0.07, 0xe9dcc8, 7, 3)); },
    brow: 0xe9e5dd, iris: 0x4a6a78, eye: 0.92,
  },
  petar: {
    torso(s) {
      s.dye = 2;
      s.lathe([[-0.08, 0.27, 0.22], [0.05, 0.285, 0.24, 0, 0.02], [0.22, 0.33, 0.27, 0, 0.03], [0.4, 0.385, 0.27, 0, 0.02], [0.53, 0.34, 0.21, 0, 0], [0.63, 0.15, 0.14]], [grey(0.9), grey(0.95), grey(1), grey(1.05), grey(1)], 13);
      s.dye = 0;
      // Open waistcoat
      s.loft([0.0, 0.2, 0.4, 0.54, 0.6].map((y, i) => Array.from({ length: 15 }, (_, k) => { const a = 0.62 + (k / 14) * (TAU - 1.24), r = [0.3, 0.35, 0.4, 0.35, 0.22][i], q = [0.255, 0.29, 0.285, 0.225, 0.17][i]; return [Math.sin(a) * r, y, Math.cos(a) * q + 0.02]; })), (r, c) => (c === 0 || c === 13 ? GOLD : c === 14 ? 0x3b2a22 : [0x5a3d2c, 0x634330, 0x5a3d2c, 0x4d3426][r]), false);
      sash(s, -0.05, 0.292, 0.25, 0.02, 0.17);
      s.with({ fine: true }, () => {
        s.tube([[0, 0.1, 0.3], [0.03, 0.3, 0.31], [0, 0.45, 0.27]], [0.004, 0.012, 0.004], 0x3a2418, 4); // chest hair
        s.box(0.1, 0.03, 0.27, 0.05, 0.16, 0.03, GOLD, 0.3);
      });
      s.dye = 3;
      s.lathe([[0.5, 0.14, 0.14, 0, 0.02], [0.68, 0.13, 0.13, 0, 0.01]], grey(0.92), 9);
    },
    head(s) {
      skull(s, { nose: [0.075, 0.062, 0.08], drop: 0.205, jaw: 0.285 });
      s.oval(0, 0.33, -0.085, 0.292, 0.25, 0.235, 0x2b1d15, 11, 6);
      for (const d of [-1, 1]) s.tube([[d * 0.285, 0.36, 0.04], [d * 0.285, 0.2, 0.09]], [0.04, 0.012], 0x2b1d15, 4);
      s.with({ fine: true, dye: 3 }, () => s.oval(0, 0.045, 0.215, 0.07, 0.05, 0.05, grey(0.96), 7, 3));
    },
    hat: (s) => cap(s, { r: 0.292, tilt: 0.05 }),
    /** The famous moustache */
    tail: { at: [0, 0.135, 0.27], front: true, draw(s) { for (const d of [-1, 1]) s.tube([[d * 0.005, 0.01, 0.035], [d * 0.11, -0.025, 0.045], [d * 0.22, -0.01, 0.0], [d * 0.33, 0.07, -0.06], [d * 0.37, 0.16, -0.07]], [0.052, 0.062, 0.05, 0.03, 0.006], 0x2b1d15, 7); } },
    upper: (s) => { s.dye = 1; limb([[-1.05, 0.105], [-0.7, 0.13], [-0.25, 0.14], [0.14, 0.1]], [grey(0.92), grey(1), grey(1.12)])(s); },
    fore: (s) => { s.dye = 1; limb([[-0.2, 0.125], [0.1, 0.11]], grey(0.85))(s); s.dye = 3; limb([[-1, 0.075], [-0.55, 0.1], [-0.1, 0.095]], [grey(0.95), grey(1)])(s); },
    legs: [(s) => limb([[-1.08, 0.125], [-0.6, 0.165], [0.06, 0.14]], [0x2c4a78, 0x35568a])(s), (s) => limb([[-1.0, 0.085], [-0.72, 0.095], [-0.6, 0.12], [0.08, 0.125]], [0x3a2a20, 0x4b3528, 0x35568a])(s)],
    shoe: opanak(1.25, 0x5a3a26, 0x3a2a20, false), brow: 0x2b1d15, thick: 0.034, iris: 0x33241a,
  },
  jovana: {
    torso(s) {
      s.dye = 2;
      s.lathe([[-0.06, 0.18, 0.155], [0.08, 0.165, 0.14], [0.26, 0.205, 0.17, 0, 0.015], [0.4, 0.22, 0.16, 0, 0.005], [0.5, 0.12, 0.11]], [grey(0.95), grey(1), grey(1.05), grey(1.03)], 11);
      s.dye = 4;
      s.loft([0.02, 0.16, 0.3, 0.42].map((y, i) => Array.from({ length: 13 }, (_, k) => { const a = 0.5 + (k / 12) * (TAU - 1.0), r = [0.178, 0.19, 0.222, 0.2][i], q = [0.155, 0.165, 0.187, 0.15][i]; return [Math.sin(a) * r, y, Math.cos(a) * q + [0, 0.005, 0.015, 0.005][i]]; })), (r, c) => { s.dye = c === 0 || c === 11 ? 0 : 4; return c === 0 || c === 11 ? GOLD : grey(1 + r * 0.06); }, false);
      s.dye = 0;
      sash(s, -0.03, 0.192, 0.167, 0, 0.1);
      buttons(s, [[0, 0.16, 0.19], [0, 0.25, 0.2], [0, 0.34, 0.187]], 0xd9543c);
      s.dye = 3;
      s.lathe([[0.42, 0.09, 0.09], [0.58, 0.08, 0.08]], grey(0.92), 8);
    },
    head(s) {
      skull(s, { nose: [0.04, 0.038, 0.05], drop: 0.2, jaw: 0.24 });
      const hair = 0x7a3d1e;
      s.oval(0, 0.33, -0.07, 0.31, 0.27, 0.265, hair, 12, 6);
      for (const d of [-1, 1]) {
        s.oval(d * 0.115, 0.475, 0.06, 0.185, 0.115, 0.2, tint(hair, 0.09), 9, 5);
        s.tube([[d * 0.26, 0.42, 0.12], [d * 0.305, 0.25, 0.1], [d * 0.27, 0.08, 0.1]], [0.055, 0.045, 0.012], tint(hair, 0.06), 5);
      }
      s.with({ fine: true }, () => { for (const d of [-1, 1]) s.oval(d * 0.3, 0.13, 0.02, 0.02, 0.028, 0.02, GOLD, 5, 3); });
    },
    /** Ribbon in the house colour with a flower */
    hat(s) {
      s.dye = 1;
      s.tube([...Array(10)].map((_, i) => { const a = -1.75 + (i / 9) * 3.5; return [Math.sin(a) * 0.318, 0.34 + Math.cos(a) * 0.255, 0.05]; }), Array(10).fill(0.036), grey(1.1), 5);
      s.dye = 0;
      for (let i = 0; i < 5; i++) s.oval(0.235 + Math.sin((i / 5) * TAU) * 0.05, 0.51 + Math.cos((i / 5) * TAU) * 0.05, 0.1, 0.034, 0.034, 0.02, 0xfff2e0, 5, 3);
      s.oval(0.235, 0.51, 0.115, 0.026, 0.026, 0.02, GOLD, 5, 3);
    },
    tail: { at: [0, 0.27, -0.29], draw(s) { s.oval(0, -0.1, -0.02, 0.078, 0.13, 0.075, 0x7a3d1e, 8, 5); }, next: [
      { at: [0, -0.2, -0.01], draw(s) { s.oval(0, -0.09, 0, 0.068, 0.125, 0.066, 0x8a4724, 8, 5); } },
      { at: [0, -0.18, 0], draw(s) { s.oval(0, -0.08, 0, 0.052, 0.105, 0.05, 0x7a3d1e, 7, 4); s.dye = 1; s.oval(0, -0.165, 0, 0.055, 0.032, 0.055, grey(1.1), 7, 3); for (const d of [-1, 1]) s.oval(d * 0.055, -0.17, 0, 0.05, 0.038, 0.02, grey(1), 6, 3); s.dye = 0; s.tube([[0, -0.18, 0], [0, -0.29, 0.01]], [0.04, 0.008], 0x9a552c, 5); } }] },
    skirt: [0.175, 0.3, (s, r, c, lower) => { const front = c <= 1 || c >= 13; s.dye = front ? 4 : lower && r === 0 ? 4 : 2; return front ? grey(c % 2 ? 1.15 : 1) : grey(lower ? (r === 0 ? 1 : 0.96) : 1.02 - (c % 2) * 0.05); },
      (s) => s.with({ fine: true }, () => { for (let i = -1; i <= 1; i++) s.oval(i * 0.06, -0.3, 0.262, 0.022, 0.022, 0.012, GOLD, 5, 3); })],
    upper: (s) => { s.dye = 1; limb([[-0.98, 0.09], [-0.6, 0.118], [-0.25, 0.11], [0.12, 0.07]], [grey(0.95), grey(1.06), grey(1.12)])(s); },
    fore: (s) => { s.dye = 1; limb([[-0.14, 0.095], [0.06, 0.09]], grey(0.85))(s); s.dye = 3; limb([[-1, 0.045], [-0.5, 0.06], [-0.05, 0.058]], [grey(0.96), grey(1.02)])(s); },
    legs: [0, (s) => limb([[-1.0, 0.05], [-0.55, 0.065], [0.05, 0.065]], [0xefe6d4, 0xe0d2ba])(s)],
    shoe: opanak(1, 0x9a4a2c), brow: 0x5a2f1a, iris: 0x3f6b3a, eye: 1.08,
  },
  vasilije: {
    torso(s) {
      s.dye = 2;
      s.lathe([[-0.06, 0.155, 0.13], [0.1, 0.15, 0.13], [0.28, 0.185, 0.145], [0.4, 0.2, 0.14], [0.49, 0.1, 0.1]], [grey(0.92), grey(0.98), grey(1.03), grey(1.05)], 11);
      s.dye = 4;
      s.loft([0.0, 0.16, 0.3, 0.42].map((y, i) => Array.from({ length: 13 }, (_, k) => { const a = 0.75 + (k / 12) * (TAU - 1.5), r = [0.17, 0.168, 0.203, 0.19][i], q = [0.145, 0.148, 0.165, 0.14][i]; return [Math.sin(a) * r, y, Math.cos(a) * q]; })), (r) => grey(0.95 + r * 0.08), false);
      s.dye = 0;
      sash(s, -0.04, 0.172, 0.148, 0, 0.09);
      s.finish = 0;
      s.tube([[0.13, -0.09, 0.1], [0.2, 0.16, 0.12]], [0.016, 0.018], 0xc98d4a, 5); // the flute in the sash
      s.dye = 3;
      s.lathe([[0.4, 0.075, 0.075], [0.58, 0.07, 0.07]], grey(0.92), 8);
    },
    head(s) {
      skull(s, { nose: [0.05, 0.046, 0.075], drop: 0.2, jaw: 0.232 });
      const hair = 0xc08a45;
      s.oval(0, 0.32, -0.075, 0.29, 0.25, 0.24, hair, 10, 5);
      for (const [x, y, z, a] of [[-0.24, 0.32, 0.1, -1], [-0.27, 0.22, 0.02, -1], [0.24, 0.32, 0.1, 1], [0.27, 0.21, 0.02, 1], [-0.1, 0.42, 0.2, -0.4], [0.08, 0.43, 0.2, 0.5]]) s.tube([[x, y, z], [x + a * 0.09, y - 0.09, z + 0.03]], [0.055, 0.006], tint(hair, a * 0.06), 5);
      s.with({ fine: true }, () => { for (const [x, y] of [[-0.15, 0.2], [-0.19, 0.185], [-0.165, 0.165], [0.15, 0.2], [0.19, 0.185], [0.165, 0.165]]) s.oval(x, y, 0.238 - Math.abs(x) * 0.1, 0.009, 0.009, 0.012, 0xb0683c, 4, 2); });
    },
    hat(s) {
      const straw = 0xe8c263;
      s.lathe([[0.385, 0.5, 0.5], [0.4, 0.5, 0.5], [0.44, 0.28, 0.28], [0.45, 0.255, 0.255]], [tint(straw, -0.25), straw, tint(straw, 0.1)], 16);
      s.dye = 1;
      s.lathe([[0.445, 0.264, 0.264], [0.53, 0.258, 0.258]], grey(1.05), 13);
      s.dye = 0;
      s.lathe([[0.525, 0.254, 0.254], [0.6, 0.235, 0.235], [0.655, 0.17, 0.17, 0.02, 0], [0.665, 0.03, 0.03, 0.02, 0]], [straw, tint(straw, 0.12), tint(straw, 0.2)], 13);
      s.with({ fine: true }, () => { s.line([...Array(17)].map((_, i) => [Math.sin((i / 16) * TAU) * 0.4, 0.426, Math.cos((i / 16) * TAU) * 0.4]), 0.006, 0xb98d3c, 3); s.tube([[0.2, 0.52, 0.18], [0.36, 0.72, 0.1]], [0.012, 0.035], 0x4f7f4a, 4); });
    },
    upper: (s) => { s.dye = 1; limb([[-1.03, 0.07], [-0.6, 0.085], [-0.2, 0.092], [0.1, 0.065]], [grey(0.92), grey(1), grey(1.12)])(s); },
    fore: (s) => { s.dye = 1; limb([[-0.18, 0.085], [0.06, 0.078]], grey(0.85))(s); s.dye = 3; limb([[-1, 0.045], [-0.5, 0.055], [-0.05, 0.052]], [grey(0.96), grey(1.02)])(s); },
    legs: [(s) => limb([[-1.05, 0.085], [-0.5, 0.105], [0.06, 0.1]], [0x8a7a5a, 0x97865f])(s), (s) => { limb([[-0.55, 0.085], [-0.45, 0.09], [0.06, 0.088]], [0x6f6248, 0x97865f])(s); s.oval(0, 0.0, 0.07, 0.055, 0.07, 0.03, 0xb2573c, 5, 3); s.dye = 3; limb([[-1.0, 0.045], [-0.5, 0.055]], grey(0.95))(s); }],
    shoe: opanak(1.2, 0x8a5a30, 0xb2573c), brow: 0x9a6a34, iris: 0x4a6f8a, eye: 1.05,
  },
  jela: {
    torso(s) {
      s.dye = 2;
      s.lathe([[-0.08, 0.215, 0.19], [0.06, 0.205, 0.18], [0.26, 0.23, 0.2, 0, 0.02], [0.42, 0.22, 0.17], [0.5, 0.12, 0.11]], [grey(0.95), grey(1), grey(1.04), grey(1)], 11);
      s.dye = 0;
      sash(s, -0.03, 0.225, 0.2, 0, 0.1);
      s.dye = 3;
      s.lathe([[0.42, 0.09, 0.09], [0.58, 0.085, 0.085]], grey(0.92), 8);
      s.dye = 0;
      // Green shawl over the shoulders with a border and fringe
      s.dye = 4;
      s.loft([s.ring(0.13, 0.37, 0.31, 0, -0.01, 0, 14), s.ring(0.3, 0.335, 0.27, 0, 0, 0, 14), s.ring(0.44, 0.25, 0.2, 0, 0, 0, 14), s.ring(0.54, 0.13, 0.13, 0, 0, 0, 14)], (r, c) => grey([0.82, 1, 1.15][r] + (c % 2) * 0.06), false);
      s.dye = 0;
      s.with({ fine: true }, () => { for (let i = 0; i < 14; i++) { const a = ((i + 0.5) / 14) * TAU; s.tube([[Math.sin(a) * 0.362, 0.14, Math.cos(a) * 0.3], [Math.sin(a) * 0.385, 0.045, Math.cos(a) * 0.325]], [0.024, 0.006], i % 2 ? GOLD : 0x1f5a44, 3); } });
      for (let i = -3; i <= 3; i++) s.oval(i * 0.055, 0.42 - (9 - i * i) * 0.012, 0.19 + (9 - i * i) * 0.004, 0.026, 0.028, 0.012, GOLD, 6, 3); // necklace of coins
    },
    head(s) {
      skull(s, { nose: [0.045, 0.042, 0.052], drop: 0.2, jaw: 0.262 });
      const hair = 0x3a2417;
      s.oval(0, 0.33, -0.07, 0.308, 0.265, 0.26, hair, 12, 6);
      for (const d of [-1, 1]) s.oval(d * 0.13, 0.45, 0.075, 0.18, 0.1, 0.16, tint(hair, 0.06), 8, 4);
      s.oval(0, 0.52, -0.2, 0.15, 0.13, 0.14, tint(hair, 0.05), 9, 5); // bun
      s.with({ fine: true }, () => { for (const d of [-1, 1]) { s.oval(d * 0.3, 0.12, 0.02, 0.026, 0.036, 0.02, GOLD, 6, 3); s.tube([[d * 0.03, 0.57, -0.22], [d * 0.19, 0.66, -0.24]], [0.012, 0.02], GOLD, 4); } s.oval(-0.075, 0.115, 0.256, 0.012, 0.012, 0.01, 0x5a2f1a, 4, 3); });
    },
    hat(s) {
      s.dye = 1;
      s.tube([...Array(10)].map((_, i) => { const a = -1.7 + (i / 9) * 3.4; return [Math.sin(a) * 0.315, 0.32 + Math.cos(a) * 0.25, 0.1 - Math.abs(a) * 0.03]; }), Array(10).fill(0.042), grey(1.08), 5);
      s.dye = 0;
      s.with({ fine: true }, () => { for (let i = -3; i <= 3; i++) s.oval(Math.sin(i * 0.36) * 0.31, 0.32 + Math.cos(i * 0.36) * 0.245, 0.145 - Math.abs(i) * 0.012, 0.028, 0.03, 0.012, GOLD, 6, 3); });
    },
    tail: { at: [0.21, 0.0, 0.14], body: true, draw(s) { s.oval(0, -0.12, 0.02, 0.085, 0.1, 0.07, 0xa8642f, 8, 5); s.lathe([[-0.045, 0.045, 0.04], [0.02, 0.055, 0.05]], [0x7a4520, 0xc27a3a], 7); s.with({ fine: true }, () => { for (const [x, y, z] of [[-0.03, 0.02, 0.03], [0.02, 0.025, 0.02], [0, -0.1, 0.09]]) s.oval(x, y, z, 0.026, 0.024, 0.014, GOLD, 6, 3); }); } },
    skirt: [0.215, 0.34, (s, r, c, lower) => { const front = c <= 1 || c >= 13; s.dye = lower && r === 0 ? 4 : front ? 0 : 2; return lower && r === 0 ? grey(0.95) : front ? (c === 0 ? 0xc9622f : 0xb8552a) : grey(0.97 - (c % 2) * 0.09); },
      (s) => s.with({ fine: true }, () => { for (let i = -2; i <= 2; i++) s.oval(i * 0.06, -0.3, 0.3 - i * i * 0.008, 0.018, 0.018, 0.01, 0xfff0ce, 5, 3); })],
    upper: (s) => { s.dye = 1; limb([[-1.05, 0.085], [-0.65, 0.11], [-0.2, 0.105], [0.1, 0.07]], [grey(0.95), grey(1.02), grey(1.1)])(s); },
    fore: (s) => { s.dye = 1; limb([[-0.7, 0.098], [-0.45, 0.092], [0.06, 0.082]], [grey(0.92), grey(1.05)])(s); s.dye = 3; limb([[-1, 0.046], [-0.6, 0.055]], grey(0.97))(s); s.dye = 0; s.with({ fine: true }, () => limb([[-0.9, 0.058], [-0.84, 0.058]], GOLD)(s)); },
    legs: [0, (s) => limb([[-1.0, 0.055], [-0.5, 0.068], [0.05, 0.068]], [0x7a2f3d, 0x6b2a36])(s)],
    shoe: opanak(1, 0x6a3a22), brow: 0x3a2417, iris: 0x5a3a1c, eye: 1.04,
  },
  mitar: {
    torso(s) {
      s.dye = 2;
      s.lathe([[-0.1, 0.29, 0.26, 0, 0.02], [0.05, 0.345, 0.34, 0, 0.07], [0.2, 0.36, 0.355, 0, 0.075], [0.36, 0.325, 0.27, 0, 0.03], [0.5, 0.27, 0.2], [0.6, 0.14, 0.13]], [grey(0.86), grey(0.95), grey(1.04), grey(1.08), grey(1.05)], 13);
      s.dye = 0;
      // Shirt front showing between the coat edges
      s.loft([[0.02, 0.05, 0.428], [0.18, 0.085, 0.44], [0.34, 0.1, 0.32], [0.5, 0.06, 0.22]].map(([y, r, z]) => [[-r, y, z - 0.03], [0, y, z], [r, y, z - 0.03], [0, y, z - 0.12]]), 0xf2ead8, false);
      sash(s, -0.045, 0.335, 0.33, 0.055, 0.12);
      buttons(s, [[-0.13, 0.12, 0.41], [-0.14, 0.24, 0.4], [-0.135, 0.36, 0.32], [0.13, 0.12, 0.41], [0.14, 0.24, 0.4], [0.135, 0.36, 0.32]]);
      s.with({ fine: true }, () => s.line([[0.1, 0.1, 0.42], [0.18, 0.02, 0.42], [0.25, 0.09, 0.37]], 0.01, GOLD, 4)); // watch chain
    },
    head(s) {
      skull(s, { nose: [0.075, 0.066, 0.075], drop: 0.2, jaw: 0.28, cheeks: 0xe0604a });
      const hair = 0xece8de;
      s.oval(0, 0.3, -0.085, 0.31, 0.23, 0.235, hair, 11, 5);
      for (const d of [-1, 1]) s.oval(d * 0.27, 0.15, 0.06, 0.07, 0.15, 0.1, hair, 7, 4);
    },
    hat: (s) => cap(s, { r: 0.285, tilt: -0.06, tassel: true }),
    /** Beard and moustache, down to the belly */
    tail: { at: [0, 0.12, 0.17], front: true, draw(s) { s.oval(0, -0.12, 0.03, 0.225, 0.2, 0.125, 0xf0ece2, 10, 6); s.tube([[0, -0.2, 0.08], [0.01, -0.4, 0.14]], [0.14, 0.02], 0xe4dfd3, 7); for (const d of [-1, 1]) s.tube([[0, 0.02, 0.12], [d * 0.1, -0.005, 0.12], [d * 0.21, 0.03, 0.05]], [0.045, 0.045, 0.01], 0xffffff, 6); } },
    /** Gusle on the back, hidden while he plays */
    back(s) {
      s.oval(0.04, 0.12, -0.36, 0.15, 0.2, 0.09, 0xa8632c, 9, 5);
      s.oval(0.04, 0.12, -0.44, 0.11, 0.15, 0.02, 0xe6cfa0, 9, 3);
      s.tube([[0.04, 0.28, -0.38], [-0.06, 0.62, -0.36], [-0.12, 0.82, -0.33]], [0.035, 0.028, 0.03], 0x7a4520, 6);
      s.oval(-0.14, 0.9, -0.31, 0.05, 0.07, 0.085, 0x8a5226, 7, 4); // carved head
      s.with({ fine: true }, () => s.line([[0.04, 0.0, -0.462], [-0.05, 0.6, -0.4]], 0.006, INK, 3));
      s.tube([[0.25, -0.02, -0.34], [-0.22, 0.44, -0.33]], [0.03, 0.03], 0x4d3426, 4); // strap
    },
    upper: (s) => { s.dye = 1; limb([[-1.05, 0.1], [-0.65, 0.125], [-0.2, 0.13], [0.12, 0.09]], [grey(0.92), grey(1), grey(1.12)])(s); },
    fore: (s) => { s.dye = 1; limb([[-0.7, 0.115], [-0.4, 0.108], [0.08, 0.1]], [grey(0.95), grey(1.05)])(s); s.dye = 0; limb([[-0.8, 0.085], [-0.68, 0.1]], 0xf2ead8)(s); s.dye = 3; limb([[-1, 0.06], [-0.75, 0.065]], grey(0.97))(s); },
    legs: [(s) => limb([[-1.1, 0.13], [-0.5, 0.16], [0.08, 0.15]], [0x4a5a3c, 0x55663f])(s), (s) => limb([[-1.0, 0.085], [-0.65, 0.09], [-0.5, 0.115], [0.08, 0.12]], [0xe9e0cc, 0xd8cbb0, 0x55663f])(s)],
    shoe: opanak(1.2, 0x5f3d26), brow: 0xf4f0e6, thick: 0.034, iris: 0x35566e, eye: 0.95,
  },
  vida: {
    torso(s) {
      s.lathe([[-0.08, 0.2, 0.18], [0.06, 0.19, 0.17], [0.26, 0.225, 0.19, 0, 0.01], [0.42, 0.225, 0.17], [0.52, 0.12, 0.11]], [0x5b3f7a, 0x65478a, 0x6f4f96, 0x65478a], 11);
      s.lathe([[-0.03, 0.212, 0.19], [0.05, 0.215, 0.192]], 0xe0a531, 11);
      s.loft([s.ring(0.2, 0.32, 0.26, 0, -0.02, 0, 12), s.ring(0.42, 0.25, 0.2, 0, 0, 0, 12), s.ring(0.53, 0.13, 0.13, 0, 0, 0, 12)], [0xe08a3c, 0xf0a24e], false);
      s.dye = 3;
      s.lathe([[0.42, 0.09, 0.09], [0.58, 0.085, 0.085]], grey(0.92), 8);
    },
    head(s) { skull(s, { nose: [0.045, 0.042, 0.055], drop: 0.2, jaw: 0.25 }); s.oval(0, 0.33, -0.07, 0.31, 0.265, 0.26, 0x2b2230, 12, 6); for (const d of [-1, 1]) { s.oval(d * 0.12, 0.46, 0.07, 0.18, 0.1, 0.17, 0x35293c, 8, 4); s.oval(d * 0.3, 0.12, 0.02, 0.035, 0.045, 0.025, GOLD, 6, 3); } },
    hat(s) { s.lathe([[0.42, 0.42, 0.4], [0.44, 0.42, 0.4], [0.47, 0.27, 0.26], [0.62, 0.22, 0.22], [0.66, 0.1, 0.1]], [0x5b2f3a, 0x7a3d4c, 0x8a4858, 0x7a3d4c], 14); s.lathe([[0.48, 0.275, 0.265], [0.53, 0.262, 0.252]], 0xe0a531, 12); s.tube([[0.24, 0.52, 0.05], [0.4, 0.76, -0.05], [0.36, 0.9, -0.14]], [0.03, 0.05, 0.01], 0x3f8a7c, 5); },
    skirt: [0.205, 0.33, (s, r, c, lower) => (lower && r === 0 ? 0xe0a531 : c % 2 ? 0x4c8a80 : 0x3f7a72), null],
    upper: limb([[-1.05, 0.085], [-0.6, 0.11], [0.1, 0.075]], [0xf2ead8, 0xfaf4e6]), fore: (s) => { limb([[-0.75, 0.1], [-0.4, 0.09], [0.06, 0.08]], [0xf2ead8, 0xfaf4e6])(s); s.dye = 3; limb([[-1, 0.046], [-0.6, 0.055]], grey(0.97))(s); },
    legs: [0, limb([[-1.0, 0.055], [-0.5, 0.068], [0.05, 0.068]], [0x3b2f4a, 0x4a3b5c])], shoe: opanak(1, 0x4a2f3a), brow: 0x2b2230, iris: 0x5a3a1c, eye: 1.04,
  },
};

/**
 * One villager. Returns the joints and parts, poses/body.js drives them.
 * root > tumble (rolls and falls around the middle of the body) > inner > hips > head and torso. Limbs live in `inner`.
 */
export function makeVillager(id, cache) {
  const S = SHAPES[id], L = LOOKS[id], part = partKit(cache);
  const root = node({ add() {} }), tumble = node(root), inner = node(tumble), hips = node(inner, 0, S.hip, 0);
  const torso = part(hips, 'torso', L.torso);
  const back = part(hips, 'back', L.back ?? (() => {}));
  const head = node(hips, 0, S.trunk, 0);
  head.scale.setScalar(S.head);
  part(head, 'head', L.head);
  const hat = part(head, 'hat', L.hat), eye = part(head, 'eyes', (s) => eyes(s, L.iris, L.eye), 0, 0.275, 0);
  const brows = [-1, 1].map((d) => part(head, 'brow', brow(L.brow, L.thick), d * 0.105, 0.385, 0.262));
  const lips = part(head, 'mouth', mouth, 0, 0.095, 0.252);
  // Loose ends: scarf, braid, beard, pouch. A chain of swinging parts.
  const tails = [];
  for (let t = L.tail, holder = t?.body ? hips : head, i = 0; t; t = L.tail.next?.[i++], holder = tails[tails.length - 1]) tails.push(part(holder, 'tail' + i, t.draw, ...t.at));
  const skirts = L.skirt ? [part(inner, 'skirt0', skirtUpper(S.skirt, L.skirt[0], L.skirt[1], L.skirt[2])), part(inner, 'skirt1', skirtLower(S.skirt, L.skirt[1], L.skirt[2], L.skirt[3]))] : [];
  const arms = [-1, 1].map((d) => ({ upper: part(inner, 'upper', L.upper), fore: part(inner, 'fore', L.fore), hand: part(inner, 'hand' + d, hand(d, S.hand)) }));
  const legs = [-1, 1].map(() => ({ thigh: L.legs[0] ? part(inner, 'thigh', L.legs[0]) : null, shin: part(inner, 'shin', L.legs[1]), foot: part(inner, 'foot', L.shoe) }));
  /** Where loads and tools hold on. over: overhead, pack: on the back, lap: in the arms, grip: right hand, left: left hand, crown: top of the head */
  const hold = { over: node(hips, 0, S.trunk + 0.92, 0.02), pack: node(hips, 0, S.trunk * 0.35, id === 'mitar' ? -0.52 : id === 'petar' ? -0.36 : -0.27), lap: node(hips, 0, S.trunk * 0.42, id === 'mitar' ? 0.62 : id === 'petar' ? 0.48 : 0.42), grip: node(inner), left: node(inner), crown: node(head, 0, id === 'vasilije' ? 0.66 : 0.6, 0), shoulder: node(hips, S.shoulder * 0.9, S.trunk + 0.1, 0) };
  return { id, shape: S, front: !!L.tail?.front, root, tumble, inner, hips, torso, back, head, hat, eye, brows, lips, tails, skirts, arms, legs, hold };
}
