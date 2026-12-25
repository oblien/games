// The body of a traveller: one skinned mesh, one bone per part, moved by code (pose.js).
// All positions are in the bind pose: standing, arms down, looking to -z. Metres. Head 45 % of the height, big hands and boots.
import * as T from 'three';
import { Sculpt } from './geo.js';

/** name, parent, x, y, z */
const TABLE = [
  ['root', null, 0, 0, 0],
  ['hips', 'root', 0, 0.42, 0],
  ['chest', 'hips', 0, 0.58, 0.01],
  ['head', 'chest', 0, 0.93, 0],
  ['hat', 'head', 0, 1.5, 0.03],
  ['sprout', 'hat', 0, 1.9, 0.04],
  ['armL', 'chest', -0.27, 0.83, 0.01],
  ['foreL', 'armL', -0.27, 0.64, 0.01],
  ['handL', 'foreL', -0.27, 0.46, 0.01],
  ['armR', 'chest', 0.27, 0.83, 0.01],
  ['foreR', 'armR', 0.27, 0.64, 0.01],
  ['handR', 'foreR', 0.27, 0.46, 0.01],
  ['legL', 'hips', -0.145, 0.42, 0],
  ['footL', 'legL', -0.145, 0.23, 0.01],
  ['legR', 'hips', 0.145, 0.42, 0],
  ['footR', 'legR', 0.145, 0.23, 0.01],
  ['tailA', 'chest', -0.13, 0.9, 0.24],
  ['tailB', 'tailA', -0.13, 0.9, 0.52],
  ['pack', 'chest', 0, 0.72, 0.2],
  ['pole', 'pack', 0.2, 0.95, 0.4],
  ['lamp', 'pole', 0.33, 1.28, 0.7],
  ['gun', 'handR', 0.27, 0.41, 0.01],
  ['rod', 'handR', 0.27, 0.41, 0.01],
  ['wingL', 'chest', -0.1, 0.86, 0.28],
  ['tipL', 'wingL', -1.3, 0.86, 0.28],
  ['wingR', 'chest', 0.1, 0.86, 0.28],
  ['tipR', 'wingR', 1.3, 0.86, 0.28],
  ['leaf', 'root', 0, 2.42, 0],
];
export const BONES = TABLE.map((r) => r[0]);
/** Index of each bone by name. */
export const B = Object.fromEntries(BONES.map((n, i) => [n, i]));
export const BIND = TABLE.map(([, , x, y, z]) => [x, y, z]);
export const PARENT = TABLE.map(([, p]) => (p ? B[p] : -1));
/** Where a bone sits in its parent. */
export const LOCAL = TABLE.map(([, p, x, y, z]) => (p ? [x - BIND[B[p]][0], y - BIND[B[p]][1], z - BIND[B[p]][2]] : [x, y, z]));

/** Skeleton from rows of [name, parent, x, y, z] in the bind pose, without rotations. */
export function skeletonOf(table) {
  const index = Object.fromEntries(table.map((r, i) => [r[0], i]));
  const bones = table.map(([name, parent, x, y, z]) => {
    const b = new T.Bone(), p = parent ? table[index[parent]].slice(2) : [0, 0, 0];
    b.name = name;
    b.rotation.order = 'YXZ';
    b.position.set(x - p[0], y - p[1], z - p[2]);
    b.userData.home = b.position.clone();
    return b;
  });
  table.forEach(([, parent], i) => parent && bones[index[parent]].add(bones[i]));
  return new T.Skeleton(bones, table.map(([, , x, y, z]) => new T.Matrix4().makeTranslation(-x, -y, -z)));
}
export function makeSkeleton() {
  const bones = TABLE.map(([name], i) => {
    const b = new T.Bone();
    b.name = name;
    b.position.set(...LOCAL[i]);
    return b;
  });
  PARENT.forEach((p, i) => p >= 0 && bones[p].add(bones[i]));
  // The bind pose has no rotations, so the inverse of each bone is only a shift.
  const back = BIND.map(([x, y, z]) => new T.Matrix4().makeTranslation(-x, -y, -z));
  return new T.Skeleton(bones, back);
}

/** Colours of the clothes. The parts marked `tint` take the colour of the owner. */
export const INK = { skin: '#ffc08e', skinLow: '#f7a06c', hair: '#4a2740', hairTop: '#6b3a55', coat: '#15857c', coatLow: '#0e635f', trousers: '#2b3f66', bone: '#fff0cd', leather: '#8d4527', strap: '#d98a3d', sole: '#33233a', scarf: '#ff5433', scarf2: '#ff8a45', roll: '#8fe0c3', brass: '#ffd479', white: '#ffffff' };

export const FACE_BOX = { x: 0, y: 1.265, z: -0.05, w: 0.7, h: 0.7 };

/** Everything that is the same for all looks. o: { coat, hair, trousers, pack, scarf } for the Locals. */
export function sculptBody(s, o = {}) {
  const c = { ...INK, ...o.ink };
  // Head: a soft bun with cheeks. The face is a drawing on its front.
  s.on(B.head).ball(0, 1.3, -0.005, 0.455, 0.405, 0.415, c.skin, { seg: 24, rows: 16, face: FACE_BOX, shade: 1.0 });
  if (o.nose !== false) s.ball(0, 1.235, -0.425, 0.062 * (o.nose ?? 1), 0.052 * (o.nose ?? 1), 0.058 * (o.nose ?? 1), c.skinLow, { seg: 10, gloss: 0.25 });
  s.both((k) => {
    s.ball(k * 0.45, 1.25, 0.03, 0.07, 0.1, 0.085, c.skin, { seg: 8, rot: [0, 0, k * -0.12] });
  });
  if (o.bald !== true) {
    // Hair: a cap at the back, tufts over the ears and a wild fringe under the hat.
    s.ball(0, 1.335, 0.075, 0.478, 0.4, 0.4, c.hair, { seg: 18, rows: 11, top: c.hairTop });
    s.both((k) => {
      s.ball(k * 0.4, 1.36, -0.13, 0.1, 0.19, 0.17, c.hair, { seg: 8, rot: [0.2, 0, k * 0.16], top: c.hairTop });
      s.ball(k * 0.36, 1.08, 0.2, 0.13, 0.16, 0.16, c.hair, { seg: 8, rot: [0.3, 0, k * -0.3] });
      s.ball(k * 0.14, 1.04, 0.33, 0.15, 0.15, 0.12, c.hair, { seg: 8, rot: [0.4, 0, k * -0.2] });
      s.ball(k * 0.2, 1.51, -0.33, 0.14, 0.09, 0.1, c.hair, { seg: 8, rot: [0.3, 0, k * 0.5], top: c.hairTop });
    });
    s.ball(-0.04, 1.53, -0.35, 0.13, 0.09, 0.1, c.hair, { seg: 8, rot: [0.3, 0, -0.35], top: c.hairTop });
  }
  // Coat: a little barrel with a hem, two pockets and buttons.
  s.on(B.hips).turn(0, 0, 0, [[0.05, 0.3], [0.2, 0.31], [0.27, 0.35], [0.29, 0.44], [0.27, 0.54]], c.trousers, { seg: 16, cloth: 1 });
  s.on(B.chest).turn(0, 0, 0, [[0.31, 0.4], [0.328, 0.43], [0.315, 0.52], [0.29, 0.66], [0.255, 0.8], [0.2, 0.88], [0.06, 0.93]], c.coat, { seg: 18, cloth: 1, top: c.coat, gloss: 0.05 });
  s.hoop(0, 0.425, 0, 0.318, 0.03, c.bone, { seg: 18, sides: 5, cloth: 1 });
  for (const y of [0.55, 0.68]) s.ball(0, y, -0.3 + (y - 0.55) * 0.2, 0.03, 0.03, 0.018, c.brass, { seg: 8, gloss: 1 });
  // Scarf: two fat turns and two tails that fly behind.
  s.hoop(0, 0.9, 0.005, 0.235, 0.085, c.scarf, { seg: 18, sides: 8, cloth: 1, rot: [0.08, 0, 0.05] });
  s.hoop(0, 0.965, 0.0, 0.225, 0.07, c.scarf2, { seg: 18, sides: 8, cloth: 1, rot: [-0.06, 0, -0.05] });
  s.on(B.tailA).rope([[-0.13, 0.9, 0.2], [-0.15, 0.89, 0.36], [-0.14, 0.88, 0.53]], [0.055, 0.075, 0.08], c.scarf, { flat: 2.2, seg: 7, cloth: 1, caps: 1 });
  s.on(B.tailB).rope([[-0.14, 0.88, 0.52], [-0.16, 0.87, 0.7], [-0.14, 0.86, 0.86]], [0.08, 0.085, 0.07], c.scarf2, { flat: 2.2, seg: 7, cloth: 1, caps: 1 });
  // Arms in the owner's colour, cuffs, mitten hands with a thumb.
  for (const [k, arm, fore, hand] of [[-1, B.armL, B.foreL, B.handL], [1, B.armR, B.foreR, B.handR]]) {
    const x = k * 0.27;
    s.on(arm).rope([[x * 0.92, 0.84, 0.01], [x, 0.74, 0.01], [x, 0.635, 0.01]], [0.1, 0.1, 0.092], c.white, { tint: 1, cloth: 1, seg: 9 });
    s.on(fore).rope([[x, 0.645, 0.01], [x, 0.53, 0.01]], [0.093, 0.105], c.white, { tint: 1, cloth: 1, seg: 9 });
    s.hoop(x, 0.512, 0.01, 0.075, 0.042, c.bone, { seg: 12, sides: 6, cloth: 1 });
    s.on(hand).ball(x, 0.408, 0.005, 0.112, 0.118, 0.106, c.skin, { seg: 12, rows: 9 });
    s.ball(x - k * 0.09, 0.44, -0.055, 0.045, 0.062, 0.045, c.skin, { seg: 8, rot: [0.4, 0, k * 0.7] });
  }
  // Legs and boots that are far too big.
  for (const [k, leg, foot] of [[-1, B.legL, B.footL], [1, B.legR, B.footR]]) {
    const x = k * 0.145;
    s.on(leg).rope([[x, 0.43, 0], [x, 0.25, 0.005]], [0.115, 0.1], c.trousers, { seg: 9, cloth: 1 });
    s.on(foot).hoop(x, 0.235, 0.012, 0.092, 0.05, c.strap, { seg: 12, sides: 6 });
    s.ball(x * 1.06, 0.125, -0.05, 0.135, 0.125, 0.2, c.leather, { seg: 14, rows: 9, box: 0.8, top: '#a85a34', gloss: 0.35 });
    s.ball(x * 1.06, 0.035, -0.055, 0.145, 0.042, 0.215, c.sole, { seg: 14, rows: 5, box: 0.5 });
    s.ball(x * 1.06, 0.15, -0.19, 0.105, 0.085, 0.07, '#b9683d', { seg: 8, gloss: 0.4 });
  }
  return s;
}

/** Rucksack with a rolled blanket, brass and straps. The lantern hangs from a bent stick on its right. */
export function sculptPack(s, o = {}) {
  const c = { ...INK, ...o.ink };
  s.on(B.pack);
  s.box(0, 0.7, 0.34, 0.5, 0.46, 0.26, c.leather, { seg: 14, rows: 8, box: 0.42, cloth: 1 });
  s.box(0, 0.62, 0.45, 0.4, 0.24, 0.13, c.strap, { seg: 12, rows: 7, box: 0.42, cloth: 1 });
  s.box(0, 0.83, 0.41, 0.49, 0.18, 0.2, '#f0a243', { seg: 12, rows: 7, box: 0.5, cloth: 1 });
  s.ball(0, 0.75, 0.52, 0.035, 0.05, 0.02, c.brass, { seg: 8, gloss: 1 });
  s.rope([[-0.31, 0.96, 0.36], [0.31, 0.96, 0.36]], [0.092, 0.092], c.roll, { seg: 10, cloth: 1, stripes: [c.roll, '#c8f5e0', c.roll, '#5fc4a0'], bands: 7 });
  s.both((k) => {
    s.hoop(k * 0.17, 0.96, 0.36, 0.085, 0.022, c.leather, { seg: 12, sides: 5, rot: [0, 0, Math.PI / 2] });
    s.on(B.chest).rope([[k * 0.17, 0.92, 0.18], [k * 0.19, 0.89, -0.06], [k * 0.205, 0.76, -0.23], [k * 0.2, 0.6, -0.27]], 0.034, c.leather, { flat: 1.6, seg: 6 });
    s.on(B.pack);
  });
  return s;
}
export function sculptLamp(s) {
  s.on(B.pole).rope([[0.2, 0.86, 0.4], [0.24, 1.12, 0.5], [0.29, 1.29, 0.6], [0.33, 1.31, 0.7]], [0.026, 0.024, 0.02, 0.018], '#7a4a2b', { seg: 6 });
  // Origin of the lamp bone is the hook: it swings and grows from there.
  s.on(B.lamp).hoop(0.33, 1.255, 0.7, 0.045, 0.012, INK.brass, { seg: 10, sides: 5, rot: [Math.PI / 2, 0, 0], gloss: 1 });
  s.turn(0.33, 1.0, 0.7, [[0.02, 0.23], [0.06, 0.215], [0.13, 0.17], [0.135, 0.155]], '#ffffff', { seg: 12, tint: 1, gloss: 0.4 });
  s.ball(0.33, 1.065, 0.7, 0.112, 0.108, 0.112, '#ffe9a0', { seg: 12, rows: 9, glow: 1, top: '#fff6cf' });
  s.turn(0.33, 1.0, 0.7, [[0.02, -0.055], [0.085, -0.05], [0.112, -0.028], [0.1, -0.008]], '#ffffff', { seg: 12, tint: 1, gloss: 0.4 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    s.rope([[0.33 + Math.cos(a) * 0.1, 0.985, 0.7 + Math.sin(a) * 0.1], [0.33 + Math.cos(a) * 0.122, 1.07, 0.7 + Math.sin(a) * 0.122], [0.33 + Math.cos(a) * 0.112, 1.16, 0.7 + Math.sin(a) * 0.112]], 0.011, INK.brass, { seg: 5, gloss: 1, caps: 1 });
  }
  return s;
}
/** Leaf sail for gliding, fishing rod. Hidden by the scale of their bone. */
export function sculptTools(s) {
  s.on(B.leaf);
  const vein = (u) => 0.2 * Math.sin(Math.PI * u);
  s.sheet((u, v) => {
    const a = u * 2 - 1, w = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.75, q = (v * 2 - 1) * 0.62 * w;
    return [a * 1.35, 2.5 + 0.3 * (1 - a * a) - q * q * 0.5 - 0.08, q];
  }, (u, v) => (Math.abs(v - 0.5) < 0.13 ? '#d8f07a' : (Math.floor(u * 10) + (v > 0.5 ? 1 : 0)) % 2 ? '#8fd04a' : '#6cbb45'), 10, 6, { gloss: 0.3 });
  s.rope([[-1.4, 2.4, 0], [-0.7, 2.62 + vein(0.2) * 0.2, 0], [0, 2.7, 0], [0.7, 2.62, 0], [1.42, 2.38, 0]], [0.012, 0.03, 0.036, 0.03, 0.014], '#dff08a', { seg: 5 });
  s.both((k) => s.rope([[k * 0.42, 2.02, 0], [k * 0.4, 2.36, 0], [k * 0.34, 2.66, 0]], 0.022, '#7fb84a', { seg: 5 }));
  s.on(B.rod).rope([[0.27, 0.41, 0.24], [0.27, 0.42, -0.5], [0.27, 0.5, -1.25]], [0.026, 0.018, 0.008], '#a5673a', { seg: 5 });
  s.ball(0.27, 0.36, -0.06, 0.05, 0.05, 0.03, INK.brass, { seg: 8, gloss: 1 });
  return s;
}
export { Sculpt };
