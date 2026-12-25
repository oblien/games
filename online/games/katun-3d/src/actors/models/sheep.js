// Ewe, lamb, Zvonko the bellwether and Bato the ram: round, overstuffed, tiny legs. The ewe batch also holds what a shorn ewe,
// a full ewe, Zvonko and the giant ewe of the Shear Derby need: hidden parts cost no pixels.
// Dye slots: 1 house colour (collar, mark on the back, sweater), 2 face and legs, 3 fleece, 4 accent (cap of the ears, bow).
import { FINISH, TAU } from '../../engine/kit.js';
import { grey, node, partKit } from '../sculpt.js';

const GOLD = 0xf2b93b, PINK = 0xf0a39a, HOOF = 0x2a2328;

/** Sizes in metres. body: half axes, leg: length, head: scale, far: how far the head sits in front */
export const FRAMES = {
  ewe: { body: [0.33, 0.31, 0.46], leg: 0.3, head: 1, far: 0.47, up: 0.17, stance: 0.17, reach: 0.27, stride: 0.95, puffs: 6 },
  lamb: { body: [0.2, 0.2, 0.29], leg: 0.27, head: 0.86, far: 0.29, up: 0.2, stance: 0.11, reach: 0.17, stride: 0.62, puffs: 5 },
  bato: { body: [0.42, 0.39, 0.54], leg: 0.34, head: 1.25, far: 0.55, up: 0.16, stance: 0.22, reach: 0.32, stride: 1.15, puffs: 6 },
};
function fleece(s, F, wild = 0) {
  const [a, b, c] = F.body, n = F.puffs;
  s.dye = 3;
  s.finish = FINISH.fleece;
  s.oval(0, 0, 0, a, b, c, grey(0.93), 10, 6);
  for (let r = -1; r <= 1; r++) for (let i = 0; i < n; i++) {
    const w = ((i + (r ? 0.5 : 0)) / n) * TAU, q = r ? 0.76 : 0.93, x = Math.sin(w) * a * q, y = Math.cos(w) * b * q;
    if (y < -b * 0.75) continue;
    const k = (r ? 0.5 : 0.47) * a + wild * 0.05 * Math.sin(i * 5 + r);
    s.oval(x, y, r * c * 0.63 + 0.02 * Math.sin(i * 3), k, k * 0.92, k * 1.08, grey(1.02 + 0.09 * (y / b) + 0.05 * Math.sin(i * 7 + r * 3)), 6, 4);
  }
  s.oval(0, 0.05, -c * 0.98, a * 0.5, b * 0.5, a * 0.45, grey(1.05), 6, 4);
  s.finish = FINISH.plain;
}
/** Collar around the neck and a big mark on the back: 0 plain, 1 striped, 2 dotted. Shepherds paint their sheep like this. */
function owner(s, F, pattern) {
  const [a, b, c] = F.body, r = a * 0.62;
  s.dye = 1;
  const collar = (z, w, k) => s.loft([s.hoop(z + w, r * k, r * k, 0, F.up * 0.62, 10), s.hoop(z, r * k * 1.07, r * k * 1.07, 0, F.up * 0.62, 10), s.hoop(z - w, r * k, r * k, 0, F.up * 0.62, 10)], [grey(1.15), grey(0.95)], false);
  collar(c * 0.86, 0.055, 1.0);
  const top = b * 1.24;
  if (pattern === 0) s.oval(0, top - 0.075, -0.02, a * 0.62, 0.13, c * 0.52, grey(1.02), 10, 4);
  else if (pattern === 1) for (const z of [-0.36, 0.3]) s.oval(0, top - 0.075, z * c, a * 0.85, 0.125, c * 0.2, grey(1.02), 9, 4);
  else for (const [x, z] of [[0, 0.52], [-0.42, -0.14], [0.42, -0.14], [0, -0.68]]) s.oval(x * a, top - 0.08 - Math.abs(x) * 0.05, z * c, a * 0.31, 0.12, a * 0.31, grey(1.02), 7, 4);
  s.dye = 0;
  s.fine = true;
  if (pattern) for (let i = 0; i < 5; i++) {
    const w = ((i - 2) / 5) * 2.6, x = Math.sin(w) * r * 1.09, y = F.up * 0.62 + Math.cos(w) * r * 1.09;
    s.oval(x, y, c * 0.86, pattern === 1 ? 0.018 : 0.03, pattern === 1 ? 0.04 : 0.03, pattern === 1 ? 0.055 : 0.03, 0xfff4dc, 5, 3);
  }
}
function face(s, F, wool = true) {
  s.dye = 2;
  s.oval(0, 0.03, 0.06, 0.135, 0.15, 0.17, grey(1), 9, 6);
  s.oval(0, -0.045, 0.2, 0.1, 0.088, 0.115, grey(1.22), 8, 5);
  s.dye = 0;
  s.with({ fine: true }, () => {
    s.oval(0, 0.0, 0.3, 0.052, 0.034, 0.03, 0x4a2f36, 7, 3);
    for (const d of [-1, 1]) s.oval(d * 0.022, 0.0, 0.326, 0.01, 0.013, 0.008, 0x1b1418, 4, 2);
  });
  if (!wool) return;
  s.with({ dye: 3, finish: FINISH.fleece }, () => {
    s.oval(0, 0.165, 0.01, 0.15, 0.095, 0.13, grey(1.06), 8, 4);
    for (const d of [-1, 1]) s.oval(d * 0.085, 0.14, 0.085, 0.075, 0.068, 0.07, grey(1.14), 6, 4);
    s.oval(0, 0.05, -0.1, 0.16, 0.16, 0.13, grey(0.98), 8, 4);
  });
}
function eyes(s, angry = false) {
  s.fine = true;
  for (const d of [-1, 1]) {
    s.oval(d * 0.097, 0, 0.155, 0.05, 0.062, 0.042, angry ? 0xffe9c0 : 0xfffaf0, 8, 5);
    s.oval(d * 0.1, -0.002, 0.187, 0.028, 0.036, 0.016, angry ? 0x8a1f14 : 0x1a1418, 7, 4);
    s.oval(d * 0.1 - 0.008, 0.014, 0.202, 0.009, 0.01, 0.006, 0xffffff, 4, 2);
  }
}
const ear = (d, k) => (s) => {
  s.dye = 2;
  s.oval(d * 0.09 * k, -0.015, 0, 0.1 * k, 0.042 * k, 0.055 * k, grey(0.92), 7, 4);
  s.with({ fine: true, dye: 0 }, () => s.oval(d * 0.095 * k, -0.005, 0.025 * k, 0.07 * k, 0.026 * k, 0.036 * k, PINK, 6, 3));
};
/** One leg, y 0 to -1, stretched between hip and hoof */
function leg(s) {
  s.dye = 2;
  s.lathe([[-0.86, 0.045, 0.047], [-0.45, 0.05, 0.05], [0.1, 0.062, 0.062]], [grey(0.9), grey(1.02)], 6);
  s.dye = 0;
  s.lathe([[-1.02, 0.056, 0.064, 0, 0.012], [-0.8, 0.052, 0.054, 0, 0.004]], HOOF, 6);
}
function horn(s, d) {
  const turn = [...Array(9)].map((_, i) => { const w = -0.4 + i * 0.62, r = 0.17 - i * 0.0105; return [d * (0.1 + i * 0.021), 0.115 + Math.cos(w) * r, -0.05 - Math.sin(w) * r]; });
  s.tube(turn, [0.072, 0.07, 0.066, 0.06, 0.052, 0.043, 0.033, 0.022, 0.006], 0xcdb083, 6);
  s.with({ fine: true }, () => { for (let i = 1; i < 7; i++) s.oval(...turn[i], 0.074 - i * 0.007, 0.074 - i * 0.007, 0.03, 0xa3834f, 6, 3); });
}

/** kind: 'ewe' (also Zvonko, shorn and giant), 'lamb' or 'bato' */
export function makeSheep(kind, cache) {
  const F = FRAMES[kind], part = partKit(cache), [a, b, c] = F.body, tall = F.leg + b * 0.74;
  const root = node({ add() {} }), tumble = node(root), inner = node(tumble), body = node(inner, 0, tall, 0);
  const coat = part(body, 'coat', (s) => fleece(s, F, kind === 'bato' ? 1 : 0)), marks = [0, 1, 2].map((i) => part(body, 'mark' + i, (s) => owner(s, F, i)));
  const extra = {};
  if (kind === 'ewe') {
    extra.bald = part(body, 'bald', (s) => { s.dye = 3; s.oval(0, -0.02, 0, a * 0.62, b * 0.7, c * 0.92, grey(0.86), 10, 5); s.oval(0, 0.04, c * 0.78, a * 0.4, b * 0.5, a * 0.5, grey(0.9), 7, 4); });
    extra.sweater = part(body, 'sweater', (s) => {
      s.dye = 1;
      const rows = [-0.72, -0.58, -0.3, 0, 0.3, 0.58, 0.7], wide = (z) => Math.sqrt(1 - (z * 0.86) ** 2);
      s.loft(rows.map((z) => s.hoop(-z * c * 0.95, a * 0.7 * wide(z) + 0.015, b * 0.78 * wide(z) + 0.015, 0, -0.02, 12)).map((r) => r), (r, i) => { s.dye = r % 2 ? 0 : 1; return r % 2 ? 0xfaf0dc : grey(i % 2 ? 1.12 : 0.92); }, false);
      s.dye = 0;
      s.with({ fine: true }, () => { for (let i = -1; i <= 1; i++) s.oval(0.02 * i, b * 0.78, i * 0.13, 0.035, 0.02, 0.035, 0xd9543c, 5, 3); });
    });
    extra.udder = part(body, 'udder', (s) => { s.oval(0, -b * 0.98, -c * 0.42, 0.13, 0.095, 0.13, PINK, 8, 4); for (const d of [-1, 1]) s.oval(d * 0.05, -b * 1.27, -c * 0.42, 0.024, 0.04, 0.024, 0xdc7f78, 5, 3); });
  }
  const tail = part(body, 'tail', (s) => { s.dye = 3; s.finish = FINISH.fleece; s.oval(0, -0.05, -0.05, a * 0.24, a * 0.34, a * 0.24, grey(1.08), 6, 4); }, 0, b * 0.35, -c * 1.12);
  const head = node(body, 0, F.up, F.far);
  head.scale.setScalar(F.head * (kind === 'lamb' ? 1 : 1.05));
  part(head, 'head', (s) => face(s, F));
  const eye = part(head, 'eyes', (s) => eyes(s, kind === 'bato'), 0, 0.055, 0), ears = [-1, 1].map((d) => part(head, 'ear' + d, ear(d, kind === 'lamb' ? 1.25 : 1), d * 0.11, 0.09, -0.01));
  const jaw = part(head, 'jaw', (s) => { s.fine = true; s.oval(0, 0, 0, 0.055, 0.045, 0.05, 0x7a2b30, 7, 3); s.oval(0, -0.02, 0.02, 0.035, 0.02, 0.04, 0xe5857d, 6, 3); }, 0, -0.105, 0.215);
  if (kind === 'bato') {
    for (const d of [-1, 1]) part(head, 'horn' + d, (s) => horn(s, d));
    extra.brows = [-1, 1].map((d) => part(head, 'brow' + d, (s) => { s.fine = true; s.tube([[d * 0.03, -0.012, 0.2], [d * 0.1, 0.012, 0.2], [d * 0.165, 0.03, 0.16]], [0.022, 0.024, 0.01], 0x201a1e, 5); }, 0, 0.115, 0));
  }
  if (kind !== 'lamb') {
    extra.bell = part(body, 'bell', (s) => {
      const k = kind === 'bato' ? 0.6 : 1.25;
      s.lathe([[-0.2 * k, 0.1 * k, 0.1 * k], [-0.16 * k, 0.092 * k, 0.092 * k], [-0.05 * k, 0.065 * k, 0.065 * k], [0, 0.02, 0.02]], [0xc07f1c, GOLD, 0xffd976], 9);
      s.oval(0, -0.21 * k, 0, 0.03 * k, 0.03 * k, 0.03 * k, 0x6b4312, 6, 3);
    }, 0, F.up * 0.62 - a * 0.52, c * 1.02);
  }
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([side, front]) => ({ side, front, bone: part(inner, 'leg', leg) }));
  return { kind, frame: F, tall, root, tumble, inner, body, coat, marks, extra, tail, head, eye, ears, jaw, legs };
}

/** Fleece and face by name. "Biserka was stolen" hurts more when everybody knows what she looks like. */
const COATS = {
  Biserka: [0xfbf6e8, 0x3a3036], Rumenka: [0xe9c39a, 0x7a4030], 'Šara': [0xf6efe0, 0xc98f5a], 'Đurđa': [0xf3e3bd, 0x4a3a34], Pega: [0xfff8ea, 0xd9a878], Belka: [0xffffff, 0xf0cdb4],
  Zora: [0xf6dcc8, 0x5a3a3a], 'Ruža': [0xf4d3cc, 0x4b2e36], Cveta: [0xf9edbd, 0x6a4a34], Mrkva: [0xe3a86a, 0x5a3322], Jagoda: [0xf8ebe2, 0xa8554a], Sivka: [0xb9b9bd, 0x3c3c44],
  Garava: [0x5a5058, 0x2a2428], Lepa: [0xfaf2dc, 0x2f2a30], Vidra: [0x94735a, 0x3a2a24], Sofka: [0xefe8dc, 0x6f5a50], Malina: [0xecc9c4, 0x5c2f3a], Stojka: [0xd9d2c4, 0x2f2a2c],
  'Đoko': [0xfffaf0, 0x3f3238], Mrvica: [0xffffff, 0xf2cfb8], Tufna: [0xf4e4c8, 0x6a4a3a], 'Pužić': [0xe8d8c4, 0x4a3a38], Bobi: [0xc9a27c, 0x4a2f26], Grudva: [0xffffff, 0x4a4450],
};
export const coatOf = (name, id = 0) => COATS[name] ?? Object.values(COATS)[id % 18];
