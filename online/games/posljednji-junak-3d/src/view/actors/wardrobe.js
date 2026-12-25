// What everybody wears. One entry per figure: head, coat, cape and the colours of the shared limbs.
// `fine` = full detail (heroes and bosses on desktop), otherwise few triangles. Anatomy and embroidery build on the original 3D edition (MIT).
// Heroes are warm and light, soldiers dark blue with dull red caps. At 40 px the outline decides: feather and red cape, green skirt and braid,
// grey fur, ochre with a falcon, hammer and apron, straw hat with crook.
import { BRASS, CAPE, CLOTH, EMBER, FACE, FEATHER, GLOW, LEATHER, METAL, SKIN, TAU, WOOD, place, shadeColor } from '../kit/matter.js';
import { GOLD, IRON } from '../kit/props.js';
import { CREAM, LINEN, NAVY, SIDES, fullCape, fullCoat, fullHead, wrinkle } from './body.js';
import { rankCoat, rankHead } from './body-rank.js';

const SKIN_MAN = 0xce8052, SKIN_WOMAN = 0xce9166, STRAW = 0xe6c063, FUR = 0xb9ab95, FUR_DARK = 0x7d6d5b, WOOL = 0xefe5cf;
const DULL_RED = 0xa3202a, SOLDIER_BLUE = 0x1a3d61, SOLDIER_DARK = 0x162f4c;

// ---------------------------------------------------------------------------------------------------------------- heads

/** Skull, nose, ears, eyes, hair, beard. beard: 0 none, 1 short, 2 full, 3 huge. moustache: 0 to 3 */
function face(t, fine, { skin = SKIN_MAN, hair = 0x2d201d, woman = false, beard = 0, moustache = 1, bald = false, angry = false }) {
  const sides = fine ? 22 : 9;
  t.sculpt([[-4.72, 1.06, 1.37, 0, 2.36, 0.74], [-4.28, 1.96, 2.53, 0, 1.5, 0.91], [-3.32, 2.85, 3.64, 0, 0.38, 0.95], [-1.7, 3.35, 4.06, 0, 0.03], [-0.93, 3.5, 4.18, 0, 0, 1.064], [-0.16, 3.44, 4, 0, -0.14, 0.86], [0.6, 3.54, 4.45, 0, -0.12, 1.063], [1.41, 3.65, 4.31], [2.76, 3.53, 4.07, 0, -0.14, bald ? 1.02 : 0.87], [4.14, 2.6, 3.2], [4.96, 1.2, 1.3]],
    skin, SKIN, sides, (d, c, h) => { if (h > 0 && h < 9 && d[2] > 0) d[2] += 0.57 * Math.sin(c) * Math.abs(Math.cos(c)); if (woman) d[0] *= 0.935; });
  t.sculpt([[-1.99, 0.55, 0.4, 0, 4.25, 0.72], [-1.69, 0.72, 0.8, 0, 4.55], [-1.38, 0.62, 0.76, 0, 4.62, 1.12], [-0.32, 0.38, 0.48, 0, 4.22, 1.09], [0.71, 0.41, 0.38, 0, 4.11]], skin, SKIN, fine ? 10 : 5);
  if (!bald) t.sculpt([[-4.38, 1.76, 2.82, 0, -1.53], [-2.8, 3.47, 3.68, 0, -1.55], [-0.82, 3.89, 4.09, 0, -1.32], [2.87, 4.03, 4.16, 0, -0.89], [4.76, 3.1, 3.4, 0, -0.53]], hair, FACE, fine ? 20 : 8, wrinkle);
  for (const d of SIDES) {
    t.round(d * 3.54, -0.81, 0.03, 0.64, 1.15, 0.65, skin, SKIN, 6, 3);
    if (fine) t.at(place(d * 1.614, -0.191, 3.94, d * 0.29, 0, d * 0.123), () => {
      t.round(0, -0.013, 0, 0.977, 0.44, 0.345, 0xf2dcc0, SKIN); t.round(-0.1 * d, 0, 0.29, 0.4, 0.39, 0.173, 0x442b24, FACE); t.round(-0.097 * d, -0.03, 0.424, 0.26, 0.29, 0.113, 0x161921, FACE, 8, 4); t.round(0.03, 0.1, 0.52, 0.11, 0.11, 0.065, 0xfff4e8, SKIN, 6, 3);
    });
    const inner = angry ? -0.15 : 0.47, outer = angry ? 1.1 : 0.49;
    t.at(place(d * 1.614, -0.191, 3.94, d * 0.29, 0, d * 0.123), () => { t.rod([-d * 1.08, inner, 0.3], [d * 0.24, 0.79, 0.21], woman ? 0.17 : 0.3, hair, FACE, woman ? 0.2 : 0.36, 5); t.rod([d * 0.24, 0.79, 0.21], [d * 1.39, outer, -0.27], woman ? 0.17 : 0.3, hair, FACE, 0.07, 5); });
    if (!bald) t.rod([d * 3.41, 2.47, 1.94], [d * 3.25, -1.74, 1.75], 0.78, hair, FACE, 0.31, fine ? 7 : 4);
    if (woman) t.round(d * 3.71, -2.29, 0.64, 0.3, 0.65, 0.32, GOLD, BRASS, 6, 4);
    if (moustache) {
      const m = 0.72 + moustache * 0.3, out = 2.7 + moustache * 1.05, up = moustache > 1 ? 0.9 * moustache : -0.35;
      t.rod([d * 0.1, -2.18, 4.52], [d * 1.62, -2.6, 4.5], 0.44 * m, hair, FACE, 0.52 * m, fine ? 8 : 4);
      t.rod([d * 1.56, -2.6, 4.5], [d * out, -3.3, 3.5], 0.52 * m, hair, FACE, 0.27 * m, fine ? 8 : 4);
      t.rod([d * out, -3.3, 3.5], [d * (out + 0.75), -3.2 + up, 3.1], 0.27 * m, hair, FACE, 0.05, fine ? 7 : 4);
    }
  }
  if (beard) {
    const b = [0, 0, 1.7, 4.2][beard];
    t.sculpt([[-5.48 - b, 1.15 + b * 0.12, 1.34, 0, 2.01 + b * 0.1, 0.69], [-4.88 - b * 0.55, 2.44 + b * 0.16, 2.92, 0, 1.6], [-4.09, 3 + b * 0.12, 3.97, 0, 0.42 + b * 0.06, 1.1], [-2.04, 3.53, 3.82, 0, -0.13, 1.21], [-0.82, 3.46, 2.93, 0, -0.12, 1.03]], hair, FACE, fine ? 20 : 8, (d, c, h) => { d[1] -= Math.max(0, Math.sin(c)) * Math.min(h * 0.37, 1.34); wrinkle(d, c, h); });
  }
  if (fine) { t.round(0, -2.97, 4.18, 1.09, 0.29, 0.26, woman ? 0xa34a42 : 0x935349, SKIN); }
}
/** Head tilt of all hats */
const hat = (t, build, y = 2.07, tilt = -0.081) => t.at(place(0, y, -0.29, 0, tilt, -0.05), build);
/** Curved feather standing up from x, y, z and bending backwards */
function plume(t, x, y, z, length, dark, light, side = 0.2, width = 0.95) {
  const at = (k, w) => [x + side * k * length * 0.42 + w * width * (1 - (k * 1.35 - 0.45) ** 2 * 0.62), y + length * k * (1 - 0.22 * k), z - length * 0.62 * k * k];
  for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6; t.face(at(a, -1), at(b, -1), at(b, 1), at(a, 1), i % 3 === 1 || i > 4 ? dark : light, FEATHER, [0.2, 0.55, 0.8]); }
  t.rod(at(0, 0), at(0.9, 0), 0.16, 0xf5ead2, FEATHER, 0.06, 4);
}
/** A row of soft tufts, for collars, hats and hems */
function fur(t, rows, color, fine) {
  for (const [y, rx, rz, size, z = 0, n = fine ? 14 : 9] of rows) for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + y * 0.7, s = size * (0.86 + 0.26 * Math.abs(Math.sin(i * 7.1 + y)));
    t.round(rx * Math.cos(a), y + Math.sin(i * 3.7) * size * 0.16, z + rz * Math.sin(a), s, s * 1.06, s, shadeColor(color, 0.86 + 0.26 * Math.abs(Math.sin(i * 2.3 + y))), FACE, fine ? 7 : 5, fine ? 4 : 3);
  }
}
const heads = {
  vuk(t, fine) {
    face(t, fine, { hair: 0x231916, beard: 1, moustache: 1 });
    hat(t, () => {
      const n = fine ? 22 : 9;
      t.sculpt([[-0.2, 4.1, 4.9, 0, 0, 0.63], [0.2, 4.48, 5.16], [3.0, 4.52, 5.08, 0, 0, 1.15], [3.55, 4.1, 4.66]], 0x1d1a1d, CLOTH, n);
      t.sculpt([[2.5, 4.62, 5.2], [3.12, 4.62, 5.2]], GOLD, BRASS, n); // gold band instead of a red top: seen from above he is no soldier
      t.sculpt([[3.44, 3.6, 4.1], [3.72, 3.3, 3.8]], 0x2a2529, CLOTH, n);
      t.cone(0, 3.68, 0, 1.75, 0.2, 1.75, GOLD, BRASS, 8);
      plume(t, 3.4, 2.4, 0.6, 15.5, 0x8d9097, 0xf6f1e4, 0.42, 1.25);
    });
  },
  jela(t, fine) {
    const hair = 0x5a3322;
    face(t, fine, { skin: SKIN_WOMAN, hair, woman: true, moustache: 0 });
    t.sculpt([[-1.2, 4.3, 4.2, 0, -1.2], [2.4, 4.45, 4.7, 0, -0.75], [4.7, 3.5, 3.9, 0, -0.5], [5.9, 1.4, 1.6, 0, -0.5]], hair, FACE, fine ? 20 : 8, wrinkle);
    const petals = [0xf4efe2, 0xe05a4e, 0xf6cf57, 0xf4efe2, 0xe88fa0]; // wreath of meadow flowers
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU, x = Math.cos(a) * 4.55, z = Math.sin(a) * 4.85 - 0.4, y = 3.25 - Math.sin(a) * 0.35;
      t.round(x, y, z, 1.06, 0.92, 1.06, petals[i % 5], CLOTH, fine ? 7 : 5, 3); if (fine) t.round(x * 1.14, y + 0.3, z * 1.14, 0.38, 0.4, 0.38, 0xf2b233, CLOTH, 5, 3);
      t.round(Math.cos(a + 0.26) * 4.7, y - 0.25, Math.sin(a + 0.26) * 5 - 0.4, 0.95, 0.45, 0.95, 0x3e7d3a, CLOTH, 5, 3);
    }
  },
  novak(t, fine) {
    face(t, fine, { hair: 0x77685a, beard: 2, moustache: 2 });
    hat(t, () => {
      t.sculpt([[-0.6, 4.5, 5.2, 0, 0, 0.7], [0.4, 5.4, 6.1], [3.2, 5.7, 6.2], [5.4, 4.7, 5.1], [6.6, 2.2, 2.5]], FUR_DARK, FACE, fine ? 20 : 9, (d, a, h) => { const k = 1 + 0.07 * Math.sin(7 * a + h * 1.9) + 0.05 * Math.sin(11 * a - h); d[0] *= k; d[2] *= k; });
      fur(t, [[0.8, 5.3, 6, 1.25], [4.2, 4.5, 4.9, 1.3]], FUR_DARK, fine);
      t.round(0, 2.6, 6.3, 1.25, 1.35, 0.5, GOLD, BRASS, 8, 4);
    }, 2.3);
  },
  milica(t, fine) {
    const hair = 0x3b1f18;
    face(t, fine, { skin: SKIN_WOMAN, hair, woman: true, moustache: 0 });
    t.sculpt([[-3.4, 3.6, 3.5, 0, -1.7], [0.4, 4.35, 4.4, 0, -1.1], [3.2, 4.3, 4.5, 0, -0.75], [5.1, 3.1, 3.5, 0, -0.5], [5.8, 1.2, 1.4, 0, -0.5]], hair, FACE, fine ? 20 : 8, wrinkle);
    t.sculpt([[1.9, 4.46, 4.98, 0, -0.35], [3.15, 4.4, 4.9, 0, -0.42]], 0x9c5a22, LEATHER, fine ? 20 : 9);
    t.round(0, 2.6, 4.55, 0.95, 0.95, 0.4, GOLD, BRASS, 7, 4);
    t.round(0, 3.1, -5.2, 1.7, 1.7, 1.5, 0x9c5a22, LEATHER, 7, 4); // tied tail of hair, falls to the shoulder blades
    for (let i = 0; i < 6; i++) t.round(Math.sin(i * 0.9) * 0.5, 2.6 - i * 2.25, -6.3 - 1.3 * Math.sin(i * 0.62), 2 - Math.abs(i - 2) * 0.24, 1.75, 1.75 - i * 0.1, shadeColor(hair, 1 + 0.2 * (i % 2)), FACE, 7, 4);
    plume(t, -3.5, 2.6, -2.2, 12.5, 0x4a3427, 0xc9a06a, -0.35, 1.05); plume(t, -3.2, 2.4, -3, 10, 0x3c2a20, 0xf0e2c4, -0.75, 0.95);
  },
  krsto(t, fine) {
    face(t, fine, { hair: 0x1c1614, beard: 3, moustache: 3, bald: true });
    t.sculpt([[1.4, 3.85, 4.72, 0, -0.1], [3.1, 3.72, 4.45, 0, -0.16]], 0xb8432a, CLOTH, fine ? 20 : 9);
    for (const d of SIDES) t.rod([d * 0.4, 2.3, -4.6], [d * 2.4, -1.4, -7], 0.75, 0xb8432a, CLOTH, 0.35, 5);
  },
  stana(t, fine) {
    const hair = 0x7b4a26;
    face(t, fine, { skin: SKIN_WOMAN, hair, woman: true, moustache: 0 });
    for (const d of SIDES) for (let i = 0; i < 6; i++) t.round(d * (4 + 0.25 * i), -1 - i * 1.7, 0.4 + i * 0.35, 1.35 - i * 0.1, 1.2, 1.2, shadeColor(hair, 0.95 + 0.2 * (i % 2)), FACE, 6, 3);
    hat(t, () => {
      const n = fine ? 26 : 12; // a straw hat as wide as her shoulders
      t.sculpt([[0.2, 4.4, 4.9, 0, 0, 0.72], [0.7, 11.4, 11.8, 0, 0, 0.84], [1.25, 11.5, 11.9, 0, 0, 1.08], [1.7, 4.9, 5.3]], STRAW, CLOTH, n, (d, a, h) => { if (h === 1 || h === 2) d[1] += 1.15 * Math.sin(2 * a + 0.6) - 0.7; });
      t.sculpt([[1.5, 4.8, 5.2], [4.4, 4.4, 4.7], [5.7, 3.2, 3.4], [6, 1.2, 1.3]], shadeColor(STRAW, 1.05), CLOTH, n);
      t.sculpt([[1.7, 5.05, 5.45], [3.1, 4.85, 5.2]], 0x7a4b8c, CLOTH, n);
    }, 2.35, -0.14);
  },
  // ------------------------------------------------ soldiers: dull red caps
  soldier(t) { face(t, false, { moustache: 1 }); cap(t, DULL_RED); },
  guard(t) {
    face(t, false, { hair: 0x4a3428, moustache: 3 });
    hat(t, () => { t.sculpt([[-0.4, 4.5, 5.2], [1.6, 4.5, 5.15, 0, 0, 1.1], [7.8, 4, 4.6, 0, -0.5]], DULL_RED, CLOTH, 9); t.sculpt([[-0.5, 4.75, 5.4], [1.3, 4.7, 5.35]], 0xd9a53b, BRASS, 9); t.round(0, 3.6, 4.9, 1.2, 1.5, 0.4, 0xd9a53b, BRASS, 6, 3); t.cone(0, 7.6, -0.5, 0.9, 5.4, 0.35, 0xe8e2d2, FEATHER, 5); });
  },
  sharp(t) { // broad dark hat with one brim turned up
    face(t, false, { hair: 0x35261f, moustache: 1 });
    hat(t, () => { t.sculpt([[0, 4.5, 5], [0.5, 9, 9.2, 0, 0, 0.8], [1.1, 9, 9.2], [1.5, 4.9, 5.3]], 0x2c3a35, CLOTH, 11, (d, a, h) => { if ((h === 1 || h === 2) && d[0] > 3) { d[1] += (d[0] - 3) * 0.85; d[0] = 3 + (d[0] - 3) * 0.55; } }); t.sculpt([[1.3, 4.8, 5.2], [5, 4, 4.3], [5.6, 2.4, 2.6]], 0x34463f, CLOTH, 9); t.sculpt([[1.4, 5, 5.4], [2.5, 4.85, 5.2]], DULL_RED, CLOTH, 9); });
  },
  medic(t) {
    face(t, false, { hair: 0x6d5a49, moustache: 2 });
    hat(t, () => { t.sculpt([[-0.4, 4.45, 5.15], [4.4, 4.2, 4.9], [5.3, 3, 3.6]], WOOL, CLOTH, 9); t.block(0, 2.2, 5.2, 1.1, 3.6, 0.5, 0x2f8f5b, CLOTH); t.block(0, 2.2, 5.2, 3.6, 1.1, 0.5, 0x2f8f5b, CLOTH); });
  },
  leader(t, fine) {
    face(t, true, { hair: 0x3a2a24, beard: 0, moustache: 3, angry: true });
    hat(t, () => { t.sculpt([[-0.4, 4.6, 5.3], [2, 4.6, 5.25], [8.6, 4.2, 4.8, 0, -0.6]], 0x7c1a28, CLOTH, 16); t.sculpt([[-0.5, 4.85, 5.5], [1.6, 4.8, 5.45]], 0xe2b04a, BRASS, 16); t.round(0, 4.4, 5, 1.6, 2, 0.5, 0xffd368, BRASS, 8, 4); plume(t, 0, 7.4, 1.2, 13, 0xb8303a, 0xf1ead9, 0.1, 1.9); });
  },
  commander(t) { bossFace(t); bicorne(t); },
  commander_bald(t) { bossFace(t); t.round(1.3, 4.4, 1.9, 0.8, 0.3, 0.8, 0xffe9d0, SKIN, 6, 3); }, // a shine on the bald head
  keeper(t) {
    face(t, true, { hair: 0xd8dde0, skin: 0xb9a08c, beard: 3, moustache: 2 });
    t.sculpt([[-7, 5.6, 5.6, 0, -1.6, 0.7], [-2, 5.9, 5.8, 0, -1.8, 0.85], [3, 5.7, 5.7, 0, -1.3], [7, 3.6, 4, 0, -1.7, 1.1], [10.5, 0.6, 0.7, 0, -4.2, 1.1]], 0x4b6470, CLOTH, 18, (d, a) => { if (Math.sin(a) > 0.35) d[2] *= 0.72; });
    for (const d of SIDES) { t.rod([d * 4.6, 4, -0.5], [d * 9.4, 7.8, -1.6], 1.5, 0xe0d2b4, FACE, 1, 7); t.rod([d * 9.4, 7.8, -1.6], [d * 10.6, 13, 0.6], 1, 0xe0d2b4, FACE, 0.12, 7); }
  },
  marshal(t) {
    face(t, true, { hair: 0xe9f1f6, skin: 0xd3a48b, beard: 1, moustache: 3, angry: true });
    hat(t, () => { t.sculpt([[-0.8, 5, 5.6], [0.6, 6, 6.6], [4.4, 6.2, 6.7], [6.8, 4.4, 4.8]], 0xdfe9ef, FACE, 16, (d, a, h) => { d[0] *= 1 + 0.06 * Math.sin(9 * a + h); }); fur(t, [[1.4, 5.7, 6.3, 1.5]], 0xf4f8fa, true); t.round(0, 3.6, 6.6, 1.7, 1.9, 0.6, 0x7fd0ef, GLOW, 6, 4); for (let i = -2; i <= 2; i++) t.rod([i * 2, 6, 3.4 - Math.abs(i) * 0.6], [i * 2.7, 11.5 - Math.abs(i) * 1.5, 2.4], 0.7, 0xc9ecfa, METAL, 0.08, 5); }, 2.2);
  },
  bigdrum(t) {
    face(t, true, { hair: 0x1e1713, beard: 0, moustache: 3 });
    t.round(0, -4.6, 1.6, 4.6, 2.6, 4, SKIN_MAN, SKIN, 12, 6); // double chin
    hat(t, () => { t.sculpt([[-0.4, 4.7, 5.4], [1.4, 4.7, 5.4], [3.4, 6.8, 7.2, 0, 0, 1.1], [6.8, 6.4, 6.8], [8.8, 3, 3.2]], 0xc9742a, CLOTH, 16, (d, a, h) => { if (h > 1) { const k = 1 + 0.07 * Math.sin(8 * a); d[0] *= k; d[2] *= k; } }); t.round(0, 9.4, 0, 1.5, 1.5, 1.5, 0xffd368, BRASS, 8, 5); });
  },
  dummy(t) { // sack with a painted face and a bucket
    t.sculpt([[-5, 1.6, 1.8], [-3, 4, 4.2], [1, 4.6, 4.7], [4, 3.6, 3.8]], 0xc9a873, CLOTH, 10, wrinkle);
    for (const d of SIDES) { t.rod([d * 1 - 0.7, 0.9, 4.3], [d * 2.2 + 0.7, -0.7, 4.2], 0.28, 0x3b2a22, FACE, 0.28, 4); t.rod([d * 2.2 - 0.2, 0.9, 4.2], [d * 1 + 0.2, -0.7, 4.3], 0.28, 0x3b2a22, FACE, 0.28, 4); }
    t.rod([-1.6, -2.6, 4], [1.8, -2.2, 4], 0.25, 0x3b2a22, FACE, 0.25, 4); for (const d of SIDES) t.rod([d * 0.2, -1.6, 4.5], [d * 4.4, -2.5, 3.6], 0.6, STRAW, FACE, 0.15, 4);
    t.at(place(0.6, 3, -0.4, 0, -0.12, 0.22), () => { t.cone(0, 0, 0, 5.4, 7.6, 4.3, 0x7d6a55, WOOD, 10); for (const y of [0.6, 5.8]) t.cone(0, y, 0, 5.6 - y * 0.12, 0.8, 5.6 - y * 0.12, IRON, METAL, 10); });
  },
};
const cap = (t, red) => { t.sculpt([[1.73, 4.42, 5.21], [2.96, 4.33, 5.01, 0, 0, 1.16], [6.78, 3.55, 4.2, 0, -0.49]], red, CLOTH, 9); t.rod([1.36, 6.74, -1.83], [4.46, 2.27, -2.97], 0.38, 0x182333, CLOTH, 0.82, 4); };
const bossFace = (t) => face(t, true, { hair: 0x4b3a33, skin: 0xd28a63, moustache: 3, bald: true, angry: true });
/** The hat that flies off when his guard is broken for the first time */
export function bicorne(t) {
  hat(t, () => {
    t.sculpt([[-0.4, 4.6, 5.2, 0, 0, 0.8], [0.4, 12.6, 5.6, 0, 0, 0.9], [2.2, 13.4, 5.4], [7.4, 6, 3.4, 0, -0.3, 1.1], [9.4, 1.6, 1.4, 0, -0.4]], 0x1c2740, CLOTH, 22, (d, a, h) => { if (h === 1 || h === 2) d[1] += Math.abs(d[0]) * 0.17; });
    for (const d of SIDES) t.rod([d * 12.8, 3.6, 0], [0, 9.6, 1.4], 0.55, 0xe2b04a, BRASS, 0.55, 6);
    t.round(0, 4.6, 5.2, 1.9, 2.4, 0.7, 0xffd368, BRASS, 9, 5); plume(t, 0, 8.4, 0.4, 15, 0xc23a34, 0xf6eedd, 0.05, 2.5);
  });
}
/** Flying caps: 0 soldier, 1 commander */
export const capModel = (t) => t.at(place(0, -4, 0), () => cap(t, DULL_RED));
export const bicorneModel = (t) => t.at(place(0, -5, 0), () => bicorne(t));

// ---------------------------------------------------------------------------------------------------------------- coats

/** Trunk with vest, shirt front, sash, belt. Everything about 22 high from the hip up. */
function trunk(t, fine, { main, under = 0x4d3728, shirt = LINEN, sash = 0x7a2b22, trim = GOLD, collar = LINEN, broad = 1, belly = 0, pouch = true, open = 1 }) {
  const n = fine ? 22 : 9;
  t.sculpt([[-7.81, 4.53, 3.18, 0, 0.18, 0.86], [-5.03, 7.83, 4.99], [-3.19, 8.29, 5.96], [0.69, 8.15, 5.24]], under, CLOTH, fine ? 14 : 8, wrinkle);
  t.sculpt([[-2.4, 8.3, 5.6, 0, 0, 0.81], [-1.05, 7.7, 5.3 + belly * 0.4], [3.8, 6.6 + belly * 0.5, 4.7 + belly, 0, belly * 0.4], [7.6, 7.1 * broad + belly * 0.4, 4.85 + belly * 0.8, 0, belly * 0.35], [12.4, 8.4 * broad, 5.3 + belly * 0.25, 0, 0.35], [15.27, 9 * broad, 5.6, 0, 0.46, 1.08], [18.19, 9.26 * broad, 5.1], [20.06, 9 * broad, 4.64], [21.38, 6.35, 3.69], [22.13, 3.03, 3.22]],
    main, CLOTH, n, (d, c, h) => { const u = 1 + 0.024 * Math.sin(c * 8 + h * 0.66); d[2] *= u; if (d[2] > 0) d[1] -= 0.33 * Math.sin(c); });
  t.sculpt([[19.8, 3.41, 3.08], [22.89, 2.76, 2.48, 0, 0.48], [26.87, 2.49, 2.53, 0, 1.03]], SKIN_MAN, SKIN, fine ? 10 : 6);
  if (collar) t.sculpt([[20.77, 4.05, 4.16], [21.57, 4.13, 4.12, 0, 0.03], [23.42, 3.37, 3.35, 0, 0.39]], collar, CLOTH, n, wrinkle);
  const front = [[3.87, 1.05, 4.97 + belly], [9, 1.56, 5.5 + belly * 0.7], [14.82, 2.78, 6.12], [18.21, 3.21, 5.2], [20.21, 3.71, 4.31], [22.08, 2.91, 3.63]];
  if (open) for (let d = 1; d < front.length; d++) { const [c, h, u] = front[d - 1], [f, g, b] = front[d]; for (const p of SIDES) { t.face([0, c, u + 0.42], [p * h, c, u], [p * g, f, b], [0, f, b + 0.42], shadeColor(shirt, p < 0 ? 1 : 0.91), CLOTH, [p * 0.26, 0.1, 1]); if (trim) t.rod([p * h, c, u], [p * g, f, b], fine ? 0.36 : 0.45, trim, BRASS, undefined, fine ? 6 : 4); } }
  if (sash) {
    t.sculpt([[-2.47, 8.61, 6.02 + belly * 0.4, 0, 0, 0.76], [-1.61, 8.91, 6.11 + belly * 0.5], [1.1, 8.63, 6.05 + belly * 0.7, 0, 0, 0.84], [3.09, 8.01, 5.81 + belly * 0.9, 0, 0, 0.9], [4.86, 7.26, 5.22 + belly]], sash, CLOTH, n, (d, c, h) => { d[1] += 0.5 * Math.sin(2 * c + h * 0.66); });
    t.sculpt([[-0.4, 8.95, 6.3 + belly * 0.7], [1.9, 8.6, 6.27 + belly * 0.8]], 0x72361f, LEATHER, n);
    t.block(0, 0.82, 6.45 + belly * 0.75, 3.4, 2.6, 0.5, GOLD, BRASS, 0.28);
  }
  if (pouch) for (const d of SIDES) t.at(place(d * 8.08, -0.84, 2.11, d * 1.06, 0, -0.22 * d), () => { t.block(0, 0, 0, 4.79, 4.84, 2.98, 0x4a2819, LEATHER, 0.61); if (fine) { t.block(0, 0.81, 1.12, 4.98, 2.43, 1.32, 0x764027, LEATHER, 0.44); t.round(0, 0.17, 1.89, 0.41, 0.43, 0.31, GOLD, BRASS, 6, 4); } });
}
/** Skirt or long coat tails from the waist down */
function skirt(t, fine, color, length, wide, hem = 0, folds = 9) {
  const n = fine ? 30 : 14, fold = (k) => (d, a) => { const f = 1 + k * Math.sin(folds * a); d[0] *= f; d[2] *= f; };
  t.sculpt([[2, 7.4, 5.4], [-2, 8.7, 6.4, 0, 0, 0.92], [-length * 0.5, 9.2 + wide * 0.55, 7.6 + wide * 0.6], [-length + 1.6, 9.4 + wide, 8.2 + wide, 0, 0, 1.05]], color, CLOTH, n, (d, a, h) => h > 1 && fold(0.035 * h)(d, a), 0);
  t.sculpt([[-length + 1.6, 9.5 + wide, 8.3 + wide], [-length, 9.7 + wide, 8.5 + wide]], hem || shadeColor(color, 0.8), CLOTH, n, (d, a) => fold(0.1)(d, a), 0);
}
/** Diagonal strap over the chest */
const strap = (t, side, color = 0x6b3b22) => { t.rod([side * 6.6, 19.6, 4.6], [-side * 7.4, 0.8, 6.2], 0.72, color, LEATHER, 0.72, 5); t.rod([side * 6.6, 19.6, 4.6], [side * 4.6, 20.4, -4], 0.72, color, LEATHER, 0.72, 5); t.rod([side * 4.6, 20.4, -4], [-side * 7.4, 0.8, -6], 0.72, color, LEATHER, 0.72, 5); };
const scabbard = (t) => { t.rod([6.16, 1.44, 5.29], [10.37, -14.81, -5.32], 1.27, 0x552b1e, LEATHER, 0.67, 6); t.rod([5.96, 2.07, 5.5], [6.41, 0.76, 4.93], 1.5, GOLD, BRASS, 1.46, 6); t.rod([9.9, -13.2, -4.3], [10.5, -15.2, -5.6], 1, GOLD, BRASS, 0.8, 6); };
const embroidery = (t, color = CREAM) => { for (const d of SIDES) for (let c = 0; c < 7; c++) { const h = 6.18 + c * 1.85, u = 1.73 + c * 0.39, f = 5.1 + 0.72 * Math.sin(c * 0.44), g = c / 7; t.rod([d * u, h, f], [d * (5.61 + 1.9 * g), h + 0.72, 3.67], 0.17, color, BRASS); t.round(d * u, h, f + 0.114, 0.32, 0.33, 0.25, GOLD, BRASS, 6, 4); } };
/** Soldier trunk with backpack and cross belts. The rank and file wears this in different colours. */
function uniform(t, { main, belt = DULL_RED, strapColor = 0xa89072, pack = true, trim = 0xb88a3a, epaulettes = false, collar = DULL_RED, broad = 1 }) {
  t.sculpt([[-5.8, 8.39, 5.47, 0, 0, 0.78], [4, 6.91 * broad, 5.02], [14.9, 9.07 * broad, 5.71, 0, 0.29, 1.1], [19, 9.31 * broad, 5.08], [22, 4, 3.81]], main, CLOTH, 9, wrinkle);
  t.sculpt([[20.2, 4.11, 4.13], [23.97, 3.39, 3.32], [26, 2.8, 2.74, 0, 1.07]], collar, CLOTH, 7);
  t.sculpt([[-2.52, 8.69, 6.37, 0, 0, 0.79], [1.2, 8.43, 6.18], [4.39, 7.52, 5.62]], belt, CLOTH, 9);
  t.block(0, 0.72, 6.17, 3.61, 2.41, 0.69, trim, BRASS);
  for (const r of SIDES) {
    t.rod([r * 3.71, 20.81, 4], [r * 2.39, 13.16, 6.2], 0.41, trim, BRASS, 0.34, 4); t.rod([r * 2.39, 13.16, 6.2], [r * 0.61, 4.11, 5.13], 0.31, trim, BRASS, 0.24, 4);
    t.block(r * 8.02, 0.23, 1.42, 3.46, 4.72, 3.43, 0x5d3118, LEATHER);
    if (strapColor) t.timber([6.31, 20.26, r * 3.93], [-5.92, 0.64, r * 6.07], 2.13, 0.59, strapColor, CLOTH);
    if (epaulettes) { t.cone(r * 9.4 * broad, 19.4, 0, 3.6, 1.2, 3.1, 0xd9a53b, BRASS, 8); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; t.rod([r * 9.4 * broad + Math.cos(a) * 3.3, 19.5, Math.sin(a) * 3.3], [r * 9.4 * broad + Math.cos(a) * 3.7, 16.9, Math.sin(a) * 3.7], 0.42, 0xd9a53b, BRASS, 0.3, 4); } }
  }
  if (pack) { t.block(1.26, 11.11, -6.94, 11.11, 11.9, 4.72, 0x54301b, LEATHER, 0.93); t.rod([-5.29, 17, -8.41], [7.62, 17, -8.41], 2.06, 0x7d6750, CLOTH, 1.96, 6); }
}
const coats = {
  vuk(t, fine) { trunk(t, fine, { main: 0xc23326, under: 0x5b3d2a, sash: 0xe3a53a, trim: 0xf2c14e }); if (fine) embroidery(t, 0xf6d27a); scabbard(t); strap(t, 1); t.at(place(-9.6, -1.6, -2.6, -0.5), () => { t.block(0, 0, 0, 7.5, 6.6, 3.4, 0x8a5230, LEATHER, 0.8); t.block(0, 1.6, 1.4, 7.9, 3.6, 1.3, 0xa3663c, LEATHER, 0.5); }); },
  jela(t, fine) {
    trunk(t, fine, { main: 0x15805f, under: 0x0f5a45, sash: 0xd9553f, trim: 0xf2c14e, pouch: false });
    skirt(t, fine, 0x1a8a66, 18.5, 4.6, 0xf1e6c8);
    t.sculpt([[1, 5, 5.9, 0, 0.9], [-8, 5.6, 9.4, 0, 0.9], [-16.4, 6.2, 12.7, 0, 0.9]], 0xf4ead0, CLOTH, fine ? 16 : 10, (d, a) => { if (Math.sin(a) < 0.25) { d[2] = Math.min(d[2], 2); d[0] *= 0.82; } }, 0); // apron
    strap(t, -1);
    t.at(place(11.2, -3.4, 0.6, 1.2), () => { // herb bag, open and full
      t.sculpt([[-5, 3.8, 2.6], [-2, 5, 3.6], [2.4, 4.8, 3.4], [3.2, 4.5, 3.2]], 0xa06a3b, LEATHER, fine ? 12 : 8, wrinkle);
      for (let i = 0; i < 8; i++) { const a = i * 0.8; t.rod([Math.cos(a) * 2.4, 2.4, Math.sin(a) * 1.5], [Math.cos(a) * 5, 7.4 + (i % 3) * 1.3, Math.sin(a) * 3.4], 1.05, [0x6fbf4a, 0x4fa03f, 0x93cf5c][i % 3], FEATHER, 0.2, 4); }
      for (let i = 0; i < 4; i++) t.round(Math.cos(i * 1.7) * 3.1, 7.4 + (i % 2), Math.sin(i * 1.7) * 2.2, 0.95, 0.9, 0.95, [0xf6cf57, 0xe88fa0, 0xf4efe2, 0xc58be0][i], CLOTH, 5, 3);
    });
  },
  novak(t, fine) {
    trunk(t, fine, { main: 0x4f7fbd, under: 0x37598a, sash: 0x8c4a2a, trim: 0xe8c36a, broad: 1.2, belly: 0.6 });
    skirt(t, fine, 0x42699f, 13.5, 2.6, FUR);
    fur(t, [[20.4, 9.8, 6.6, 3.7, -0.4], [18, 12, 7.6, 3.3, -0.6]], FUR, fine); scabbard(t);
  },
  milica(t, fine) {
    trunk(t, fine, { main: 0xcf8420, under: 0x7a4a24, sash: 0x2f6f6a, trim: 0xf7e2ac, pouch: true });
    skirt(t, fine, 0xb8701c, 10.5, 2.2, 0xf1dca6, 7); scabbard(t); strap(t, 1, 0x4d2c1b);
    t.at(place(-5.4, 13.4, -6.4, 0, 0.12, -0.5), () => { t.cone(0, -8, 0, 2, 16, 2.5, 0x6b3b22, LEATHER, 8); t.cone(0, 7.5, 0, 2.7, 1.2, 2.7, GOLD, BRASS, 8); for (let i = 0; i < 4; i++) t.rod([Math.cos(i * 1.6) * 1, 7, Math.sin(i * 1.6) * 1], [Math.cos(i * 1.6) * 1.8, 13, Math.sin(i * 1.6) * 1.8], 0.8, 0xf0e2c4, FEATHER, 0.3, 4); });
  },
  krsto(t, fine) {
    trunk(t, fine, { main: 0x5d6068, under: 0x3a3230, sash: 0, trim: 0xc9783f, collar: 0, broad: 1.22, belly: 1.3, shirt: 0x6c6f78, pouch: false });
    t.sculpt([[19, 4.6, 5.4, 0, 0.9], [10, 6.6, 6.7, 0, 1], [0, 7.8, 7.6, 0, 1], [-15.5, 8.8, 8.4, 0, 1]], 0x96562b, LEATHER, fine ? 18 : 10, (d, a) => { if (Math.sin(a) < 0.05) { d[2] = Math.min(d[2], 0.6); d[0] *= 0.94; } }, 0);
    t.block(0, 4.4, 8.4, 8, 5.6, 0.8, 0x7d4522, LEATHER, 0.5); for (const d of SIDES) t.rod([d * 4.4, 18.8, 5.6], [d * 3, 21.2, -3.6], 0.8, 0x7d4522, LEATHER, 0.8, 5);
    t.rod([-2.4, 3, 9.2], [-2.8, 9.4, 9.4], 0.5, IRON, METAL, 0.5, 5); t.rod([1.6, 3, 9.2], [1.2, 8.6, 9.6], 0.8, 0xb07a45, WOOD, 0.8, 5); t.sculpt([[-2.6, 8.9, 6.6, 0, 0.3], [0.2, 8.8, 6.6, 0, 0.4]], 0x4a2819, LEATHER, fine ? 18 : 9);
  },
  stana(t, fine) {
    trunk(t, fine, { main: 0x8a55a3, under: 0x5b356e, sash: 0xe9c25c, trim: 0xf4ecd8, pouch: false });
    skirt(t, fine, 0x75468c, 17.5, 4, 0xf4ecd8, 8); fur(t, [[19.6, 9, 6, 2.5, -0.3]], WOOL, fine);
    t.at(place(-10, -2, 1, -1.1), () => { t.cone(0, -4, 0, 2.6, 8, 1.6, 0xd9c49a, LEATHER, 8); t.cone(0, 4, 0, 1.1, 1.6, 1.1, 0x6b3b22, WOOD, 6); }); // water skin
  },
  soldier: (t) => uniform(t, { main: SOLDIER_BLUE }),
  runner: (t) => uniform(t, { main: 0x2a566c, pack: false, strapColor: 0x6d3a22, collar: 0x9a7f5c }),
  guard: (t) => uniform(t, { main: SOLDIER_DARK, epaulettes: true, broad: 1.12, pack: false, strapColor: 0xd8cdb4 }),
  sharp: (t) => { uniform(t, { main: 0x35483d, belt: 0x6b3b22, pack: false, collar: 0x57402c, strapColor: 0x6d3a22 }); t.at(place(-6.5, 11, -6.5, 0, 0, 0.4), () => t.cone(0, -6, 0, 1.6, 13, 2, 0x5d3118, LEATHER, 7)); },
  sapper: (t) => { // apron, satchel full of bombs
    uniform(t, { main: SOLDIER_BLUE, pack: false }); t.block(0, 2, 6.6, 12, 20, 0.8, 0x7d4522, LEATHER, 0.5);
    t.at(place(0, 9, -8), () => { t.cone(0, -8, 0, 6.6, 13, 7.4, 0x8a6a3f, WOOD, 10); for (const y of [-7, 2.6]) t.cone(0, y, 0, 7.5, 1.3, 7.5, IRON, METAL, 10); for (let i = 0; i < 3; i++) t.oval(Math.cos(i * 2.1) * 3, 7, Math.sin(i * 2.1) * 3, 2.8, 2.8, 2.8, 0x2b2c31, METAL, 6); });
  },
  medic: (t) => { uniform(t, { main: 0xd9cba8, belt: 0x2f8f5b, pack: false, collar: 0x2f8f5b, strapColor: 0x6d3a22 }); t.at(place(1, 9, -7.4), () => { t.block(0, 0, 0, 13, 13, 5.6, 0xf0e7d2, CLOTH, 1.2); t.block(0, 0, -3.2, 2.7, 8.6, 0.9, 0x2f8f5b, CLOTH); t.block(0, 0, -3.2, 8.6, 2.7, 0.9, 0x2f8f5b, CLOTH); }); },
  leader(t) { trunk(t, true, { main: 0x5b1f33, under: 0x1f2f4a, shirt: 0x1b2c48, sash: 0xc58a2c, trim: 0xe2b04a, collar: 0x7c1a28, broad: 1.12 }); epaulettes(t, 1.12); skirt(t, true, 0x4b1a2b, 12, 1.6, 0xd9a53b); embroidery(t, 0xe2b04a); scabbard(t); },
  commander(t) {
    trunk(t, true, { main: 0xe9e0cb, under: 0x22344f, shirt: 0x9c2230, sash: 0x9c2230, trim: 0xe2b04a, collar: 0x9c2230, broad: 1.24, belly: 1.8 }); epaulettes(t, 1.28); skirt(t, true, 0xd9cfb8, 13, 2, 0xe2b04a); embroidery(t, 0xe2b04a); scabbard(t);
    for (let i = 0; i < 3; i++) { t.round(4.2 + i * 1.9, 14.8 - i * 0.5, 6.2 - i * 0.5, 1.05, 1.05, 0.4, [0xffd368, 0xd8dee3, 0xd98a45][i], BRASS, 8, 4); t.block(4.2 + i * 1.9, 16.6 - i * 0.5, 6 - i * 0.5, 1.2, 2.2, 0.3, [0xc23a34, 0x2f6f9c, 0x3b8a55][i], CLOTH); }
  },
  keeper(t) { trunk(t, true, { main: 0x3f5661, under: 0x2c3e47, shirt: 0x2c3e47, sash: 0x8c7a56, trim: 0x9fb8bd, collar: 0x5f7781, broad: 1.12 }); skirt(t, true, 0x496571, 27, 6, 0x8fb0b8, 7); fur(t, [[20.6, 9.6, 6.4, 2.9, -0.4]], 0x8f8a80, true); t.at(place(-8, 6, 6, 0.4, 0, 1.2), () => { t.rod([0, -8, 0], [0, 0, 0], 0.9, 0xe0d2b4, FACE, 1.8, 8); t.rod([0, 0, 0], [3, 7, 0], 1.8, 0xe0d2b4, FACE, 3.3, 8); t.cone(3, 6.6, 0, 3.4, 1, 3.6, GOLD, BRASS, 9); }); },
  marshal(t) { trunk(t, true, { main: 0x8fb8d6, under: 0x39536f, shirt: 0xf1f7fa, sash: 0x39536f, trim: 0xe6f3fa, collar: 0xf4f8fa, broad: 1.26, belly: 0.8 }); skirt(t, true, 0x7aa7c9, 17, 3, 0xf4f8fa); fur(t, [[20.6, 10.6, 7, 3.6, -0.4], [18, 12.4, 8, 3, -0.4]], 0xf4f8fa, true); epaulettes(t, 1.3, 0xc9ecfa); },
  bigdrum(t) { trunk(t, true, { main: 0xb5622a, under: 0x4a2a1f, shirt: 0xf1e2c2, sash: 0x7c1a28, trim: 0xffd368, collar: 0xffd368, broad: 1.3, belly: 5.2 }); epaulettes(t, 1.36); for (const d of SIDES) t.rod([d * 7, 21, 0], [d * 5, 5, 11], 1.1, 0x6b3b22, LEATHER, 1.1, 6); },
  dummy(t) { t.sculpt([[-7, 7.6, 5.4], [2, 6.6, 5], [14, 8.6, 5.6], [19, 8.6, 4.8], [22, 3, 3]], 0x7d8a6a, CLOTH, 10, wrinkle); t.rod([-24, 17.4, 0], [24, 17.4, 0], 1.7, 0x8a6238, WOOD, 1.5, 6); t.rod([0, 24, 0], [0, -34, 0], 2.1, 0x8a6238, WOOD, 2.3, 6); for (const d of SIDES) for (let i = 0; i < 6; i++) t.rod([d * 17, 17.4, 0], [d * (22 + (i % 3)), 17.4 + Math.sin(i * 1.05) * 4, Math.cos(i * 1.05) * 4], 0.6, STRAW, FACE, 0.2, 4); for (let i = 0; i < 9; i++) t.rod([Math.cos(i * 0.7) * 5, -6, Math.sin(i * 0.7) * 3.5], [Math.cos(i * 0.7) * 7.5, -13 - (i % 3), Math.sin(i * 0.7) * 5.5], 0.7, STRAW, FACE, 0.2, 4); t.block(-4, 10, 5.6, 5, 5, 0.6, 0xb0553c, CLOTH, 0.3); },
};
function epaulettes(t, broad, color = 0xe2b04a) { for (const r of SIDES) { t.cone(r * 9.4 * broad, 19.4, 0, 4, 1.4, 3.4, color, BRASS, 12); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; t.rod([r * 9.4 * broad + Math.cos(a) * 3.7, 19.6, Math.sin(a) * 3.7], [r * 9.4 * broad + Math.cos(a) * 4.2, 16.4, Math.sin(a) * 4.2], 0.42, color, BRASS, 0.3, 4); } } }

// ---------------------------------------------------------------------------------------------------------------- capes and braids

/** Cloth from the shoulders. The CAPE material flutters in the wind by itself. */
function cape(t, fine, color, length, wide, hem = 0, half = 0) {
  const nx = fine ? 18 : 8, ny = fine ? 10 : 5;
  const at = (r, a) => { const s = r * 2 - 1, k = half ? Math.max(-1, s * 0.62 + half * 0.42) : s; return [k * (7.96 + a * wide) + Math.sin(a * 4.2) * 0.8, -a * (length + 3.5 * s * (half || 0.35)) + 0.34 * Math.sin(17 * s) * a, -(1.27 + 3.7 * a) - 1.48 * Math.cos(s * 11 + a) - 0.68 * Math.sin(19 * s - a * 3) + s * s * 2.72]; };
  for (let r = 0; r < nx; r++) for (let a = 0; a < ny; a++) {
    const c = shadeColor(color, 0.84 + 0.16 * Math.sin((r / nx) * 21) + 0.1 * Math.cos(a * 0.4));
    t.face(at(r / nx, a / ny), at(r / nx, (a + 1) / ny), at((r + 1) / nx, (a + 1) / ny), at((r + 1) / nx, a / ny), c, CAPE);
  }
  if (hem) for (let r = 0; r < nx; r++) t.face(at(r / nx, 0.93), at(r / nx, 1.012), at((r + 1) / nx, 1.012), at((r + 1) / nx, 0.93), hem, CAPE, [0, 0.2, -1]);
}
const capes = {
  vuk: (t, fine) => cape(t, fine, 0xd9281c, 20.5, 6.5, 0xf2c14e),
  jela(t, fine) { // braid down to the hips with a red ribbon. Hangs from the head, not from the shoulders
    for (let d = 0; d < 13; d++) t.round(0.95 * Math.sin(d * 2.9), -d * 1.95, -0.6 - 1.6 * Math.sin(d * 0.2), 2.15 - d * 0.075, 1.8, 1.9 - d * 0.05, shadeColor(0x6d3d27, 0.88 + 0.26 * (d % 2)), FACE, fine ? 8 : 5, fine ? 4 : 3);
    for (const s of SIDES) t.at(place(0, -25, -1.6, 0, 0, s * 0.9), () => { t.round(0, 2.4, 0, 1.5, 2.3, 0.8, 0xe04a3a, CLOTH, 7, 4); t.rod([0, 0, 0], [0, -5, 0.4], 0.8, 0xe04a3a, CLOTH, 0.5, 4); });
    t.round(0, -26.6, -1.5, 1.4, 2.6, 1.4, 0x6d3d27, FACE, 7, 4);
  },
  novak: (t, fine) => cape(t, fine, 0x3a5f92, 29, 8.5, FUR),
  milica: (t, fine) => cape(t, fine, 0xf0dcae, 19, 5.5, 0x9c5a22, 0.8),
  krsto: null,
  stana: (t, fine) => cape(t, fine, 0xefe5cf, 24, 7.5, 0x7a4b8c),
  leader: (t) => cape(t, true, 0x8f2231, 25, 7, 0xe2b04a),
  commander: (t) => cape(t, true, 0xa32230, 29, 9.5, 0xe2b04a),
  keeper: (t) => cape(t, true, 0x58727c, 31, 9, 0x9fb8bd),
  marshal: (t) => cape(t, true, 0xdbe9f2, 28, 9, 0x7fd0ef),
  bigdrum: null,
};

// ---------------------------------------------------------------------------------------------------------------- list

const hero = (id, more = {}) => ({ id, hero: true, head: heads[id], coat: coats[id], cape: capes[id], trousers: 0x6b4a33, wool: true, sleeve: LINEN, cuff: LINEN, skin: SKIN_MAN, woman: false, tool: 'sabre', ...more });
const soldier = (id, coat, more = {}) => ({ id, hero: false, head: heads[id] ?? heads.soldier, headId: heads[id] ? id : 'soldier', coat: coats[coat], coatId: coat, cape: null, trousers: 0x24344f, wool: false, sleeve: SOLDIER_BLUE, cuff: SOLDIER_BLUE, skin: SKIN_MAN, woman: false, tool: 'sabre', ...more });
const boss = (id, more = {}) => ({ id, hero: false, boss: true, head: heads[id], coat: coats[id], cape: capes[id], trousers: 0x22344f, wool: false, sleeve: 0xe9e0cb, cuff: 0xe9e0cb, skin: SKIN_MAN, woman: false, tool: 'great', ...more });
/** Figures of the original that world still uses: scouts and watchmen */
const original = (id, more = {}) => ({ id: 'o-' + id, hero: true, head: (t, fine) => (fine ? fullHead(t, id, true) : rankHead(t, id)), coat: (t, fine) => (fine ? fullCoat(t, id, true) : rankCoat(t, id)), cape: (t) => fullCape(t, id), trousers: NAVY, wool: true, sleeve: LINEN, cuff: LINEN, skin: SKIN_MAN, woman: false, tool: 'sabre', ...more });
export const WARDROBE = {
  vuk: hero('vuk'), jela: hero('jela', { woman: true, skin: SKIN_WOMAN, braid: true, trousers: 0x6b4a33 }), novak: hero('novak', { sleeve: 0x4f7fbd, cuff: 0x4f7fbd, wide: 1.13 }), milica: hero('milica', { woman: true, skin: SKIN_WOMAN }),
  krsto: hero('krsto', { sleeve: SKIN_MAN, cuff: SKIN_MAN, wide: 1.1, tool: 'hammer' }), stana: hero('stana', { woman: true, skin: SKIN_WOMAN, tool: 'crook' }),
  line: soldier('soldier', 'soldier'), runner: soldier('soldier', 'runner', { sleeve: 0xb9a98a, cuff: 0xb9a98a }), guard: soldier('guard', 'guard', { wide: 1.08 }), sharp: soldier('sharp', 'sharp', { sleeve: 0x35483d, cuff: 0x35483d }), sapper: soldier('soldier', 'sapper'), doctor: soldier('medic', 'medic', { sleeve: 0xb9a98a, cuff: 0xb9a98a }),
  chief: boss('leader', { sleeve: 0x5b1f33, cuff: 0x5b1f33 }), leader: boss('leader', { sleeve: 0x5b1f33, cuff: 0x5b1f33 }), commander: boss('commander', { wide: 1.06 }), commander_bald: boss('commander', { head: heads.commander_bald, headId: 'commander_bald', wide: 1.06 }),
  keeper: boss('keeper', { sleeve: 0x496571, cuff: 0x496571, tool: 'staff' }), marshal: boss('marshal', { sleeve: 0x8fb8d6, cuff: 0x8fb8d6, wide: 1.08 }), bigdrum: boss('bigdrum', { sleeve: 0xb5622a, cuff: 0xb5622a, wide: 1.16, tool: 'mallet' }),
  dummy: { id: 'dummy', hero: false, head: heads.dummy, coat: coats.dummy, cape: null, post: true, trousers: 0, sleeve: 0, cuff: 0, skin: SKIN_MAN, woman: false, tool: '' },
  scout: original('scout'), soko: original('soko', { woman: true, skin: SKIN_WOMAN }), gunner: original('gunner'), builder: original('builder'), rider: original('rider'),
};
WARDROBE.shadow = { ...WARDROBE.keeper };
export const wearOf = (coat) => WARDROBE[coat] ?? WARDROBE.line;
export { STRAW, EMBER };
