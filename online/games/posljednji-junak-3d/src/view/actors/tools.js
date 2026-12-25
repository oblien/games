// What figures hold in the sword hand: +y is the blade, the grip is at the origin. Pistol and long gun point along +z.
import { BRASS, CLOTH, FACE, GLOW, LEATHER, METAL, WOOD, TAU, place } from '../kit/matter.js';
import { GOLD, IRON } from '../kit/props.js';
import { fullWeapon } from './body.js';
import { rankWeapon } from './body-rank.js';
import { BLADE_TIP, sabre } from './sabre.js';

/** The Golden Sabre: same shape, broader, golden, glowing edge */
export function goldenSabre(t) {
  t.cone(0, -3.4, 0, 0.95, 6.2, 0.9, 0x7c1a28, LEATHER, 10);
  for (const y of [-2.8, -1.2, 0.6]) t.cone(0, y, 0, 1.08, 0.3, 1.08, 0xffd368, BRASS, 10);
  t.rod([0, 2.6, -3.6], [0, 2.6, 3.6], 0.7, 0xffd368, BRASS, 0.7, 8); t.round(0, 2.6, -3.8, 0.95, 0.95, 0.95, 0xff6b4a, GLOW, 7, 4); t.round(0, 2.6, 3.8, 0.95, 0.95, 0.95, 0xff6b4a, GLOW, 7, 4); t.round(0, -3.8, 0, 1.2, 1.1, 1.2, 0xffd368, BRASS, 8, 5);
  const at = (a, side, o) => { const l = 1 - 0.2 * a * a - 0.45 * Math.max(0, (a - 0.8) / 0.2); return a === 1 ? BLADE_TIP : [side * 0.62 * l, 2.9 + a * (BLADE_TIP[1] - 2.9), BLADE_TIP[2] * a * a * (0.48 + 0.52 * a) + (o * 1.75 - 0.15) * l]; };
  for (let i = 0; i < 12; i++) for (const l of [-1, 1]) for (const h of [-1, 1]) {
    const a = i / 12, b = (i + 1) / 12, d = at(a, l, 0), c = at(b, l, 0), u = at(a, 0, h), f = b === 1 ? null : at(b, 0, h), color = h === 1 ? 0xfff0b0 : 0xe6a417, kind = h === 1 ? GLOW : BRASS, n = [l, 0.1 * h * b, 0.42 * h];
    if (l === h) t.face(d, c, f ?? u, f && u, color, kind, n); else t.face(d, u, f ?? c, f && c, color, kind, n);
  }
}
function hammer(t) {
  t.rod([0, -7, 0], [0, 27, 0], 1.15, 0x8a5a34, WOOD, 1.3, 8); for (const y of [-6.4, -3, 0.4, 3.8]) t.cone(0, y, 0, 1.5, 0.9, 1.5, 0x4a2819, LEATHER, 8);
  t.block(0, 27.5, 0, 8.6, 9.4, 17.5, 0x6d737c, METAL, 1.4); for (const z of [-6.6, 6.6]) t.block(0, 27.5, z, 9.4, 10.2, 2.4, 0xc9783f, BRASS, 0.6); t.cone(0, 31.6, 0, 1.9, 2.6, 1.6, 0xc9783f, BRASS, 8);
}
function crook(t) {
  t.rod([0, -23, 0], [0, 27, 0], 1.05, 0x9a6a3a, WOOD, 0.95, 8);
  const hook = (a) => [0, 28.5 + Math.sin(a) * 6.2, 6 - Math.cos(a) * 6]; for (let i = 0; i < 9; i++) { const a = -0.2 + i * 0.5, b = a + 0.5; t.rod(hook(a), hook(b), 1.05 - i * 0.04, 0xb07a45, WOOD, 1.01 - i * 0.04, 7); }
  t.rod([0, 21, 0], [0, 23, 0], 1.6, 0x7a4b8c, CLOTH, 1.6, 8); for (const s of [-1, 1]) t.rod([0, 21.6, 0], [s * 1.4, 15.4, -1.6], 0.75, 0x7a4b8c, CLOTH, 0.3, 4);
  t.round(0, 25.4, 12.2, 0.9, 1, 0.9, 0xffd368, BRASS, 7, 4);
}
/** Bosses fight with something that can be seen from far away */
function greatSabre(t) { t.at(place(0, 0, 0, 0, 0, 0, 1.55, 1.12, 1.9), () => sabre(t)); }
function staff(t) {
  t.rod([0, -25, 0], [0, 30, 0], 1.3, 0x5d5346, WOOD, 1.1, 8); t.rod([0, 30, 0], [0, 33, 4.6], 1, IRON, METAL, 0.8, 6);
  t.cone(0, 20.5, 5.4, 3.4, 1.6, 3.8, IRON, METAL, 7); t.cone(0, 22, 5.4, 2.8, 6.4, 3, 0x9ff0ff, GLOW, 7); t.cone(0, 28.4, 5.4, 4, 3, 1.1, IRON, METAL, 7);
}
function mallet(t) { t.rod([0, -6, 0], [0, 26, 0], 1.2, 0x8a5a34, WOOD, 1.2, 8); t.round(0, 29, 0, 7, 6.4, 7, 0xf1e2c2, FACE, 12, 7); t.cone(0, 28, 0, 7.2, 2, 7.2, 0x9c2230, CLOTH, 12); }
export const TOOLS = { sabre: (t, fine) => (fine ? fullWeapon(t, 0) : rankWeapon(t, 0)), golden: goldenSabre, hammer, crook, great: greatSabre, staff, mallet };
export const GUNS = [null, (t, fine) => (fine ? fullWeapon : rankWeapon)(t, 1), (t, fine) => (fine ? fullWeapon : rankWeapon)(t, 2)];

/** Round shield, bigger than the original so that it reads: he can only be hurt from behind */
export function bigShield(t) {
  t.cone(0, 0, 0, 15.5, 1.8, 15.5, 0x5c4a3a, WOOD, 14); t.cone(0, 1.4, 0, 16.2, 1.4, 14.8, IRON, METAL, 14); t.cone(0, 2.6, 0, 11.6, 1.2, 10.6, 0x8f2231, CLOTH, 14); t.cone(0, 3.6, 0, 5.4, 2.8, 2, GOLD, BRASS, 10);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; t.round(Math.cos(a) * 13.4, 2.9, Math.sin(a) * 13.4, 1.1, 0.8, 1.1, GOLD, BRASS, 6, 3); }
}
