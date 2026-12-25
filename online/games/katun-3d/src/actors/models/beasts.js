// Wolf and Old Grey (one batch), the bear, and Šarko the dog. Sneaky, scarred, rude and good.
// Dye slots: 1 coat, 2 back and ears, 3 belly and muzzle, 4 cloth (Šarko's scarf in the house colour).
import { TAU } from '../../engine/kit.js';
import { grey, node, partKit } from '../sculpt.js';

const NOSE = 0x1c1a20, TONGUE = 0xe4675f, TOOTH = 0xfffaf0;
/** tall: height of the body, reach: shoulder and hip in front of and behind the middle, l1 l2: leg bones, neck: joint of the head */
export const BEASTS = {
  wolf: { tall: 0.62, reach: 0.38, back: 0.4, stance: 0.13, l1: 0.29, l2: 0.31, neck: [0.12, 0.46], stride: 1.5, tail: [0.12, -0.52] },
  dog: { tall: 0.46, reach: 0.27, back: 0.29, stance: 0.12, l1: 0.21, l2: 0.23, neck: [0.14, 0.31], stride: 1.15, tail: [0.12, -0.38] },
  bear: { tall: 0.8, reach: 0.46, back: 0.5, stance: 0.3, l1: 0.36, l2: 0.36, neck: [0.18, 0.62], stride: 1.8, tail: [0.12, -0.72] },
};
const bone = (r0, r1, dye = 1, n = 7) => (s) => { s.dye = dye; s.lathe([[-1.05, r1, r1 * 1.08], [-0.55, (r0 + r1) / 2, (r0 + r1) / 2], [0.12, r0, r0 * 1.12]], [grey(0.92), grey(1.02)], n); };
const paw = (k, dye = 3, claws = false) => (s) => {
  s.dye = dye;
  s.oval(0, -0.01, 0.035 * k, 0.075 * k, 0.05 * k, 0.1 * k, grey(0.95), 7, 4);
  s.dye = 0;
  s.fine = true;
  for (let i = -1; i <= 1; i++) s.tube([[i * 0.036 * k, -0.02, 0.11 * k], [i * 0.04 * k, -0.035, (claws ? 0.175 : 0.135) * k]], [0.016 * k, 0.004], claws ? 0xf0e6d2 : NOSE, 4);
};
function pupils(s, { x, z, white = 0xffe89a, r = 0.042, pupil = 0x16131a, look = 0.6 }) {
  s.fine = true;
  for (const d of [-1, 1]) {
    s.oval(d * x, 0, z, r, r * 1.05, r * 0.6, white, 7, 4);
    s.oval(d * x * 0.98, -0.002, z + r * 0.45, r * look * 0.7, r * look, r * 0.3, pupil, 6, 3);
    s.oval(d * x - 0.008, r * 0.3, z + r * 0.72, r * 0.2, r * 0.22, r * 0.1, 0xffffff, 4, 2);
  }
}

const SHAPE = {
  wolf: {
    body(s) {
      s.dye = 1;
      s.loft([s.hoop(0.52, 0.12, 0.15, 0, 0.08, 10), s.hoop(0.34, 0.2, 0.245, 0, 0.0, 10), s.hoop(0.1, 0.19, 0.225, 0, -0.01, 10), s.hoop(-0.2, 0.135, 0.15, 0, 0.03, 10), s.hoop(-0.42, 0.16, 0.18, 0, 0.0, 10), s.hoop(-0.56, 0.06, 0.08, 0, 0.03, 10)], (r, c) => { const up = Math.cos((c / 10) * TAU); s.dye = up > 0.6 ? 2 : up < -0.6 ? 3 : 1; return grey(1 + 0.05 * up); });
      s.dye = 2;
      for (let i = 0; i < 7; i++) s.tri([-0.05, 0.2 - Math.abs(i - 1.5) * 0.012, 0.36 - i * 0.12], [0.05, 0.2 - Math.abs(i - 1.5) * 0.012, 0.36 - i * 0.12], [0, 0.35 - i * 0.02, 0.22 - i * 0.12], grey(1.1), grey(1.1), grey(0.85));
    },
    head(s) {
      s.dye = 1;
      s.oval(0, 0.05, 0.06, 0.145, 0.14, 0.16, grey(1.02), 9, 6);
      for (const d of [-1, 1]) s.tube([[d * 0.1, 0.0, 0.04], [d * 0.21, -0.05, -0.04]], [0.09, 0.008], grey(0.95), 5); // cheek fur
      s.dye = 2;
      s.oval(0, 0.125, 0.04, 0.1, 0.065, 0.13, grey(1), 8, 4);
      s.dye = 3;
      s.lathe([[-0.01, 0.02, 0.02, 0, 0.2]], grey(1), 3);
      s.tube([[0, 0.025, 0.14], [0, 0.01, 0.3], [0, 0.005, 0.42]], [0.09, 0.062, 0.042], grey(1), 7);
      s.dye = 0;
      s.oval(0, 0.03, 0.445, 0.042, 0.034, 0.032, NOSE, 7, 4);
      s.with({ fine: true }, () => { for (const d of [-1, 1]) { s.tri([d * 0.03, -0.03, 0.4], [d * 0.05, -0.03, 0.37], [d * 0.042, -0.095, 0.39], TOOTH); s.tri([d * 0.035, -0.032, 0.32], [d * 0.055, -0.03, 0.29], [d * 0.047, -0.075, 0.31], TOOTH); } });
    },
    eyes: (s) => { pupils(s, { x: 0.075, z: 0.165, r: 0.046 }); for (const d of [-1, 1]) s.tube([[d * 0.02, 0.028, 0.2], [d * 0.13, 0.085, 0.15]], [0.02, 0.014], 0x2c2c34, 4); },
    ear: (d) => (s) => { s.dye = 2; s.tube([[0, -0.02, 0], [d * 0.03, 0.17, -0.02]], [0.062, 0.006], grey(0.95), 5); s.with({ fine: true, dye: 0 }, () => s.tri([-0.03 + d * 0.004, 0.0, 0.055], [0.035 + d * 0.004, 0.0, 0.055], [d * 0.026, 0.125, 0.012], 0xc98a86)); },
    earAt: [0.09, 0.155, 0.0], jawAt: [0, -0.02, 0.13],
    jaw(s) { s.dye = 3; s.tube([[0, -0.02, 0.02], [0, -0.025, 0.17], [0, -0.012, 0.25]], [0.058, 0.044, 0.024], grey(0.92), 6); s.dye = 0; s.with({ fine: true }, () => { s.oval(0, 0.018, 0.16, 0.026, 0.012, 0.11, TONGUE, 6, 3); for (const d of [-1, 1]) s.tri([d * 0.02, 0.015, 0.24], [d * 0.035, 0.012, 0.215], [d * 0.03, 0.065, 0.235], TOOTH); }); },
    tail: [(s) => { s.dye = 1; s.tube([[0, 0, 0.03], [0, -0.02, -0.16], [0, 0, -0.3]], [0.055, 0.1, 0.095], grey(1), 7); }, (s) => { s.dye = 2; s.tube([[0, 0, 0.03], [0, 0.0, -0.14], [0, 0.02, -0.3]], [0.095, 0.085, 0.008], grey(1), 7); }],
    thigh: bone(0.085, 0.048), shin: bone(0.047, 0.034, 1, 6), paw: paw(0.92),
    /** Only Old Grey: scar, mane, bitten ear */
    scar(s) { s.fine = true; s.tube([[0.03, 0.17, 0.17], [0.07, 0.07, 0.215], [0.1, -0.03, 0.19]], [0.006, 0.017, 0.005], 0xb8514a, 4); for (const y of [0.12, 0.05]) s.tube([[0.035, y - 0.01, 0.2], [0.115, y + 0.012, 0.18]], [0.007, 0.007], 0x8f3b36, 3); },
    mane(s) { s.dye = 3; for (let i = 0; i < 11; i++) { const w = (i / 11) * TAU, x = Math.sin(w), y = Math.cos(w); s.tube([[x * 0.13, y * 0.15 + 0.03, 0.42], [x * 0.29, y * 0.3 + 0.02, 0.24]], [0.09, 0.01], grey(i % 2 ? 1 : 0.88), 4); } },
  },
  dog: {
    body(s) {
      s.dye = 1;
      s.loft([s.hoop(0.37, 0.1, 0.12, 0, 0.09, 10), s.hoop(0.24, 0.17, 0.19, 0, 0.01, 10), s.hoop(0.02, 0.165, 0.18, 0, 0, 10), s.hoop(-0.22, 0.15, 0.165, 0, 0.0, 10), s.hoop(-0.38, 0.09, 0.1, 0, 0.04, 10)], grey(1));
      s.dye = 2;
      s.oval(0.07, 0.09, -0.06, 0.13, 0.115, 0.17, grey(1), 8, 4);
      s.oval(-0.1, 0.06, -0.27, 0.09, 0.1, 0.1, grey(0.96), 7, 4);
      s.dye = 1;
      for (let i = -2; i <= 2; i++) s.tube([[i * 0.05, -0.02, 0.33], [i * 0.07, -0.19, 0.3]], [0.055, 0.008], grey(1.06), 4);
      s.dye = 4;
      s.loft([s.hoop(0.37, 0.125, 0.14, 0, 0.09, 10), s.hoop(0.32, 0.155, 0.17, 0, 0.065, 10), s.hoop(0.27, 0.15, 0.165, 0, 0.04, 10)], [grey(1.1), grey(0.92)], false);
      s.tri([-0.11, -0.02, 0.4], [0.11, -0.02, 0.4], [0, -0.21, 0.42], grey(1));
    },
    head(s) {
      s.dye = 1;
      s.oval(0, 0.07, 0.05, 0.15, 0.145, 0.15, grey(1.04), 10, 6);
      s.dye = 2;
      s.oval(-0.075, 0.105, 0.06, 0.085, 0.1, 0.12, grey(1), 7, 4);
      s.dye = 3;
      s.tube([[0, 0.02, 0.14], [0, 0.005, 0.27]], [0.085, 0.058], grey(1.05), 7);
      s.dye = 0;
      s.oval(0, 0.04, 0.29, 0.04, 0.032, 0.03, NOSE, 7, 4);
    },
    eyes: (s) => pupils(s, { x: 0.068, z: 0.165, r: 0.044, white: 0xffffff, look: 0.82 }),
    ear: (d) => (s) => { s.dye = 2; s.tube([[0, 0.02, 0], [d * 0.075, 0.0, 0.0], [d * 0.115, -0.12, 0.01]], [0.045, 0.065, 0.03], grey(0.94), 6); },
    earAt: [0.095, 0.155, 0.02], jawAt: [0, -0.015, 0.12],
    jaw(s) { s.dye = 3; s.tube([[0, -0.012, 0.01], [0, -0.01, 0.14]], [0.055, 0.034], grey(0.95), 6); s.dye = 0; s.with({ fine: true }, () => s.oval(0, 0.0, 0.14, 0.032, 0.012, 0.085, TONGUE, 6, 3)); },
    tail: [(s) => { s.dye = 1; s.tube([[0, 0, 0.02], [0, 0.03, -0.13]], [0.045, 0.075], grey(1), 6); }, (s) => { s.dye = 1; s.tube([[0, 0, 0.02], [0, 0.03, -0.11], [0, 0.08, -0.22]], [0.075, 0.075, 0.008], grey(1.08), 6); }],
    thigh: bone(0.075, 0.045), shin: bone(0.045, 0.036, 1, 6), paw: paw(0.85),
  },
  bear: {
    body(s) {
      s.dye = 1;
      s.loft([s.hoop(0.66, 0.2, 0.22, 0, 0.14, 12), s.hoop(0.46, 0.37, 0.38, 0, 0.08, 12), s.hoop(0.12, 0.44, 0.45, 0, -0.01, 12), s.hoop(-0.3, 0.47, 0.47, 0, -0.03, 12), s.hoop(-0.6, 0.36, 0.37, 0, -0.03, 12), s.hoop(-0.76, 0.12, 0.13, 0, 0, 12)], (r, c) => { const up = Math.cos((c / 12) * TAU); s.dye = up < -0.75 && r > 0 && r < 4 ? 3 : up > 0.8 ? 2 : 1; return grey(1 + 0.06 * up); });
      s.dye = 2;
      s.oval(0, 0.36, 0.34, 0.24, 0.17, 0.26, grey(0.98), 9, 4); // hump
      for (let i = 0; i < 8; i++) { const w = i * 0.785 + 0.3; s.tri([Math.sin(w) * 0.42 - 0.05, Math.cos(w) * 0.42, -0.1], [Math.sin(w) * 0.42 + 0.05, Math.cos(w) * 0.42, -0.1], [Math.sin(w) * 0.5, Math.cos(w) * 0.48, -0.3], grey(0.9)); }
    },
    head(s) {
      s.dye = 1;
      s.oval(0, 0.1, 0.1, 0.27, 0.255, 0.25, grey(1.03), 11, 7);
      s.dye = 3;
      s.oval(0, 0.02, 0.32, 0.145, 0.115, 0.17, grey(1.02), 9, 5);
      s.dye = 0;
      s.oval(0, 0.085, 0.475, 0.062, 0.045, 0.04, NOSE, 8, 4);
      s.with({ fine: true }, () => { s.line([[0, 0.05, 0.485], [0, 0.0, 0.48]], 0.008, NOSE, 3); for (const d of [-1, 1]) s.oval(d * 0.2, 0.0, 0.24, 0.05, 0.04, 0.03, 0xc9604a, 6, 3); });
    },
    eyes: (s) => pupils(s, { x: 0.115, z: 0.3, r: 0.05, white: 0xfffaf0, look: 0.62 }),
    brow: (s) => { s.fine = true; for (const d of [-1, 1]) s.tube([[d * 0.05, 0.0, 0.325], [d * 0.12, 0.03, 0.325], [d * 0.19, 0.02, 0.28]], [0.02, 0.028, 0.012], 0x2c1a12, 5); },
    ear: (d) => (s) => { s.dye = 2; s.oval(d * 0.02, 0.05, 0, 0.09, 0.09, 0.05, grey(0.96), 8, 5); s.with({ fine: true, dye: 0 }, () => s.oval(d * 0.02, 0.05, 0.035, 0.055, 0.055, 0.025, 0xb9826a, 7, 3)); },
    earAt: [0.19, 0.28, 0.04], jawAt: [0, -0.055, 0.2],
    jaw(s) { s.dye = 3; s.oval(0, -0.02, 0.11, 0.105, 0.045, 0.14, grey(0.92), 8, 4); s.dye = 0; s.with({ fine: true }, () => { s.oval(0, 0.008, 0.12, 0.07, 0.016, 0.105, TONGUE, 7, 3); for (const d of [-1, 1]) s.tri([d * 0.05, 0.01, 0.22], [d * 0.08, 0.01, 0.2], [d * 0.065, 0.065, 0.21], TOOTH); }); },
    tail: [(s) => { s.dye = 2; s.oval(0, 0, 0, 0.1, 0.09, 0.09, grey(1.05), 7, 4); }],
    thigh: bone(0.18, 0.125, 1, 8), shin: bone(0.125, 0.115, 1, 8), paw: paw(1.75, 2, true),
    /** Napkin: he came to eat */
    scar(s) {
      const z = (x, y) => 0.6 + 0.05 * y - x * x * 0.8;
      for (let i = -2; i <= 1; i++) for (let j = 0; j < 4; j++) { const w = 0.11, x0 = i * w, x1 = x0 + w, y0 = -0.02 - j * w, y1 = y0 - w; s.quad([x0, y1, z(x0, y1)], [x1, y1, z(x1, y1)], [x1, y0, z(x1, y0)], [x0, y0, z(x0, y0)], (i + j) & 1 ? 0xfaf4e6 : 0xd04a3e); }
      s.loft([s.hoop(0.6, 0.22, 0.24, 0, 0.13, 10), s.hoop(0.53, 0.31, 0.32, 0, 0.11, 10)], 0xfaf4e6, false);
    },
  },
};

/** kind: wolf (and Old Grey), dog or bear */
export function makeBeast(kind, cache) {
  const F = BEASTS[kind], D = SHAPE[kind], part = partKit(cache), none = () => {};
  const root = node({ add() {} }), tumble = node(root), inner = node(tumble), body = node(inner, 0, F.tall, 0);
  part(body, 'body', D.body);
  const extra = { scar: null, mane: part(body, 'mane', D.mane ?? none) };
  const head = node(body, 0, ...F.neck);
  part(head, 'head', D.head);
  if (kind === 'bear') extra.scar = part(body, 'scar', D.scar);
  else extra.scar = part(head, 'scar', D.scar ?? none);
  const eye = part(head, 'eyes', D.eyes, 0, kind === 'bear' ? 0.17 : kind === 'dog' ? 0.105 : 0.09, 0), brow = part(head, 'brow', D.brow ?? none, 0, 0.245, 0);
  const ears = [-1, 1].map((d) => part(head, 'ear' + d, D.ear(d), d * D.earAt[0], D.earAt[1], D.earAt[2])), jaw = part(head, 'jaw', D.jaw, ...D.jawAt);
  const tail = [part(body, 'tail0', D.tail[0], 0, ...F.tail)];
  if (D.tail[1]) tail.push(part(tail[0], 'tail1', D.tail[1], 0, kind === 'dog' ? 0.03 : 0, kind === 'dog' ? -0.12 : -0.28));
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([side, front]) => ({ side, front, thigh: part(inner, 'thigh', D.thigh), shin: part(inner, 'shin', D.shin), paw: part(inner, 'paw', D.paw) }));
  const snout = node(head, 0, kind === 'bear' ? -0.02 : -0.05, kind === 'bear' ? 0.5 : 0.42);
  return { kind, frame: F, root, tumble, inner, body, head, eye, brow, ears, jaw, tail, legs, extra, snout };
}
export const BEAST_DYES = {
  wolf: [0x79808c, 0x4a4f5b, 0xc4c1b8], grey: [0xb0b4b9, 0x6f757f, 0xeceae2], bear: [0x7a4c2c, 0x5c3720, 0xc79a68], dog: [0xfaf5ea, 0x8a5a34, 0xfffaf0],
};
