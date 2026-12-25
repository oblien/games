// Colours of light. A ramp has three stops: the dark edge, the body and the hot core. Values above 0.95 glow (bloom).
// Class colours come from DESIGN.md section 7. Nothing here may look like the HUSH yellow, except the ramp with that name.
import { BONE, HUSH, INK } from '../data/palette.js';

/** '#rrggbb' to linear light */
export function linear(hex, k = 1) {
  const n = parseInt(hex.slice(1), 16), c = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * k;
  return [c(n >> 16), c((n >> 8) & 255), c(n & 255)];
}
const ramp = (edge, body, k, core, h) => [linear(edge), linear(body, k), linear(core, h)];

/*
 * The tone mapping of the engine pulls bright colours towards white: an orange with 2.0 in red turns into salmon. So the body of a ramp stays
 * close to 1.1 in its strongest channel (that is enough for a little bloom), and hotter means a shift of the hue towards yellow, not more of the same.
 */
export const RAMPS = {
  steel: ramp('#46557a', '#b9c9e8', 1.02, '#ffffff', 1.6),
  white: ramp('#7f889c', '#e6eeff', 1.08, '#ffffff', 1.9),
  impact: ramp('#a2490f', '#ffb14e', 1.1, '#fff0c8', 1.7),
  ember: ramp('#7d1202', '#ff5a08', 1.04, '#ffb83e', 1.5),
  fire: ramp('#8c1503', '#ff7206', 1.06, '#ffd65e', 1.55),
  storm: ramp('#01536e', '#14d6c4', 1.1, '#c9fff4', 1.7),
  wind: ramp('#3f8f98', '#b7efe9', 0.95, '#ffffff', 1.5),
  violet: ramp('#1d0740', '#8440ff', 1.15, '#dcbcff', 1.7),
  shadow: ramp('#0a0214', '#46168f', 0.9, '#b483ff', 1.6),
  acid: ramp('#0c3504', '#55c81e', 1.1, '#c4ff8e', 1.45),
  frost: ramp('#0b3a9a', '#2f9dff', 1.12, '#cdf1ff', 1.6),
  arcane: ramp('#260b96', '#6a48ff', 1.2, '#d5c6ff', 1.7),
  holy: ramp('#8a4a00', '#ffab1c', 1.1, '#fff0be', 1.7),
  cluck: ramp('#7a0f50', '#ff3fb0', 1.1, '#ffd2ee', 1.6),
  heal: ramp('#0a6b34', '#4fdc74', 1.08, '#e4ffe6', 1.5),
  coin: ramp('#7a4200', '#ffb52a', 1.1, '#ffe9ae', 1.6),
  hush: ramp('#3b4300', HUSH, 1, HUSH, 1.35),
  soot: ramp('#020101', '#120d0b', 1, '#33271f', 1),
  ink: ramp('#000000', INK, 1, BONE, 0.5),
  dust: ramp('#6e3a16', '#c07f42', 1, '#ecc190', 1.2),
  stone: ramp('#3b3532', '#8d7f74', 1, '#d8c8b6', 1.2),
  bone: ramp('#6b5a41', BONE, 1, '#fffaf0', 1.4),
  yolk: ramp('#a34a00', '#ff9d10', 1.02, '#ffe2a0', 1.35),
  red: ramp('#5c0a04', '#ff2f1a', 1.08, '#ffb090', 1.5),
  blue: ramp('#0a2470', '#3584ff', 1.12, '#c4deff', 1.6),
  silence: ramp('#1c0f22', '#8f5f9c', 1.1, '#f3dcff', 1.6),
};
export const RAMP_IDS = Object.keys(RAMPS);
/** Number of a ramp in the shaders */
export const R = Object.fromEntries(RAMP_IDS.map((name, i) => [name, i]));
/** All stops one after the other, the uniform of every effect shader */
export const RAMP_STOPS = new Float32Array(RAMP_IDS.flatMap((name) => RAMPS[name].flat()));

/** Main and second ramp of a class, the plain colour for decals and stones */
export const CLASS_LIGHT = {
  warrior: { main: 'ember', second: 'impact', rgb: linear('#ff7a2e') },
  shaman: { main: 'storm', second: 'white', rgb: linear('#49e3d0') },
  rogue: { main: 'violet', second: 'acid', rgb: linear('#9b6bff') },
  mage: { main: 'frost', second: 'arcane', rgb: linear('#63c7ff') },
  paladin: { main: 'holy', second: 'white', rgb: linear('#ffb938') },
};
export const MARK_LIGHT = { cracked: 'ember', charged: 'storm', venom: 'acid', frozen: 'frost', judged: 'holy' };
/** Confetti of Pop and of the winners */
export const PARTY = ['cluck', 'frost', 'ember', 'violet', 'heal', 'white', 'blue'];

/** Cells of the sheet `shapes` (8 columns, 12 rows) */
export const T = {
  flame: [0, 1, 2, 3, 4, 5, 6, 7], streak: [8], fat: [9], needle: [10], brush: [11], glint: [12], glint8: [13], star: [14], sun: [15], shard: [16, 17, 19], chunk: [18], ice: [16, 17, 18, 19], flake: [20, 21],
  hexstar: [22], spike: [23], leaf: [24, 25], feather: [26, 27], rock: [28, 29, 30], splinter: [31], rune: [32, 33, 34, 35, 36, 37, 38, 39], tri: [40], diamond: [41], hex: [42], chevron: [43], geo: [40, 41, 42],
  drop: [44], bubble: [45], splat: [46], skull: [47], wisp: [48, 49, 50, 51], ring: [52], swirl: [53], swirl5: [54], shock: [55], crescent: [56], slash: [57], line: [58], star5: [59], halo: [60], wing: [61], link: [62],
  fist: [63], hand: [64], claw: [65], sunrays: [66], sunring: [67], moon: [68], fracture: [69], flare: [70], chain: [71], crest: [72], broken: [73], shout: [75], plus: [76], facet: [78], horn: [79], boltsign: [80],
  starring: [81], thorn: [82], blade: [83], fracture2: [84],
};
/** Cells of the decals: 0-3 the sheet `ground`, 4-7 the sheet `circles` */
export const D = { cracks: 0, frost: 1, scorch: 2, burn: 3, arcane: 4, sun: 5, leaves: 6, blades: 7 };
