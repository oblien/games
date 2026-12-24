// OWNER: cosmetics role. Names, prices and LOOKS of bows and outfits.
// Bow ids must match src/war/bows.js (gameplay owns the stats; the balanced values are in BOW_BALANCE below).
// Outfits are cosmetic only: palette swaps of each character's texture, done in code (see recolor.js).

/* ---------- Bows ----------
 look.R, look.thick, look.color -> legacy fields (first-person fallback makeBow in war/camera.js)
 look.tint                      -> accent colour (css) for 2D fallbacks
 look.shape, wood, metal        -> reshaped Ranger mesh fallback
 look.wrap, string              -> grip leather and bowstring colours
 look.tpFull                    -> use the shared sculpted model in third person
 look.detail.legend.theme       -> selects the design, span, width and flex in bowdesigns.js
 look.detail.legend.stringGlow  -> cord tint in bowmodel.js
 Other detail fields are retained for compatibility with the old models. */
export const BOWS = [
  { id: 'hunting', name: 'Falcon', price: 0, desc: 'Balanced draw. Golden wings fold into a celestial arrow.',
    look: { R: 0.42, thick: 0.02, color: 0x5b3417, tint: '#42cfff', tpFull: true,
      shape: { len: 1.224, curve: 1.06, recurve: 1.55, width: 1.02 }, wood: 0x5b3417, wrap: 0x165884, metal: 0xb08a3a, string: 0xf2ecd8,
      detail: { back: 0xffe5a4, core: 0x5b3417, belly: 0x4a2a14, split: [0.3, 0.7], tip: 0xd9c7a0, tipLen: 0.08, caps: 'horn', whip: 0x3b2a1a, serving: 0x3a2a1c, silencer: 0x6b4a2e, shelf: 0x7a5534,
        legend: { theme: 'wind', orn: 0xefbc59, glow: 0x42cfff, gem: 0x99eeff, glowK: 1.8, stringGlow: 0x42cfff, lacquer: true } } } },
  { id: 'long', name: 'Solarius', price: 300, desc: 'Precision bow. A solar flare rewards headshots.',
    look: { R: 0.56, thick: 0.022, color: 0x94582f, tint: '#ffad29', tpFull: true,
      shape: { len: 1.428, curve: 0.78, recurve: 1.14, width: 1 }, wood: 0x94582f, wrap: 0x783412, metal: 0xd9d2bf, string: 0xe6dcc2,
      detail: { back: 0xffefca, core: 0xa0643a, belly: 0x8a4f2a, split: [0.6, 0.66], tip: 0xe6ddc6, tipLen: 0.06, caps: 'horn', wrapEnds: 'metal', serving: 0x4a3c28, silencer: 0x783412, shelf: 0x3a2a1a, flex: 0.42,
        legend: { theme: 'sun', orn: 0xffd570, glow: 0xffad29, gem: 0xfff594, glowK: 1.8, stringGlow: 0xffad29, lacquer: true } } } },
  { id: 'recurve', name: 'Eclipse', price: 150, desc: 'Fastest draw. Twin crescents close around a swift arrow.',
    look: { R: 0.46, thick: 0.021, color: 0x3a2618, tint: '#ad65ff', tpFull: true,
      shape: { len: 1.152, curve: 1.14, recurve: 2.14, width: 1.04 }, wood: 0x3a2618, wrap: 0x41205e, metal: 0xd1a640, string: 0x1c1c1c,
      detail: { back: 0x47336d, core: 0xc49a66, belly: 0x4a2c18, riser: 0x3a2416, split: [0.44, 0.55], tip: 0x2a1a10, tipLen: 0.14, caps: 'metal', bands: true, wrapEnds: 'metal', inlay: 0xc7afff, serving: 0xd1a640, silencer: 0x41205e, shelf: 0x1d2a48,
        legend: { theme: 'moon', orn: 0xded6ff, glow: 0xad65ff, gem: 0xeabfff, glowK: 1.8, stringGlow: 0xad65ff, lacquer: true } } } },
  { id: 'heavy', name: 'Dragonheart', price: 500, desc: 'A heavy draw. Two full body shots defeat a rival.',
    look: { R: 0.40, thick: 0.020, color: 0x2e2420, tint: '#ff5a14', tpFull: true,
      shape: { len: 1.128, curve: 1.32, recurve: 2.36, width: 1.06 }, wood: 0x2e2420, wrap: 0x5a1f1a, metal: 0x8d9298, string: 0xb9b09a,
      detail: { back: 0x4e3e34, core: 0x6a5444, belly: 0x3e2e24, riser: 0x4a3a30, split: [0.3, 0.7], tip: 0x2e2420, tipLen: 0.1, caps: 'none', bands: true, limbBands: true, wrapEnds: 'metal', plates: true, runes: 0xff8a3a, runeGlow: true, serving: 0x2a2a2a, silencer: 0x3a2e26, shelf: 0x3a1512, flex: 0.38,
        legend: { theme: 'dragon', orn: 0x973337, glow: 0xff5a14, gem: 0xff7a1a, glowK: 2.2, stringGlow: 0xff4a08, lacquer: true } } } },
  { id: 'frost', name: 'Absolute Zero', price: 750, desc: 'A piercing ice lance knocks rivals back.',
    look: { R: 0.6, thick: 0.022, color: 0xbfe2f4, tint: '#6fd8ff', tpFull: true,
      shape: { len: 1.404, curve: 0.72, recurve: 2.0, width: 1.04 }, wood: 0xcfe7f4, wrap: 0x1e3a5c, metal: 0xd8f2ff, string: 0xe8f8ff,
      detail: { back: 0xf2fbff, core: 0x9cc9e4, belly: 0x6f9fc4, riser: 0x5f8db4, split: [0.4, 0.62], tip: 0xe8f8ff, tipLen: 0.08, caps: 'none', bands: true, wrapEnds: 'metal', serving: 0x9fd8ff, silencer: 0x1e3a5c, shelf: 0x1a2c44, flex: 0.42,
        legend: { theme: 'frost', orn: 0xa6e2ff, glow: 0x6fd8ff, gem: 0x9fe6ff, glowK: 2.3, stringGlow: 0x7fd8ff, lacquer: true } } } },
  { id: 'wild', name: 'Ancient Spirit', price: 900, desc: 'Move faster while drawing a twisting thorn spear.',
    look: { R: 0.5, thick: 0.023, color: 0x3e2a18, tint: '#8aff5a', tpFull: true,
      shape: { len: 1.272, curve: 1.04, recurve: 2.4, width: 1.08 }, wood: 0x4a3220, wrap: 0x3d5a2a, metal: 0xc9a24a, string: 0xd8e6b0,
      detail: { back: 0x6a4a2c, core: 0x4a3220, belly: 0x2e1f12, riser: 0x3a2716, split: [0.3, 0.7], tip: 0x3a2716, tipLen: 0.06, caps: 'none', wrapEnds: 'whip', whip: 0x6f8f3a, serving: 0x6f8f3a, silencer: 0x3d5a2a, shelf: 0x2a1c10, flex: 0.5,
        legend: { theme: 'wild', orn: 0x5fa83a, glow: 0x8aff5a, gem: 0x3fdc6a, glowK: 1.8, stringGlow: 0x6fd84a, burn: 0x3a2716, amber: 0x8a6a3a, lacquer: true } } } },
  { id: 'storm', name: 'Stormbreaker', price: 1500, desc: 'Ultimate lightning jumps to a second nearby rival.',
    look: { R: 0.54, thick: 0.024, color: 0x20315a, tint: '#38edff', tpFull: true,
      shape: { len: 1.37, curve: 1.04, recurve: 1.42, width: 1.1 }, wood: 0x132c59, wrap: 0x122752, metal: 0xe1edff, string: 0x94e5ff,
      detail: { legend: { theme: 'storm', orn: 0xeabc51, glow: 0x20bcff, gem: 0xbaffff, glowK: 2.4, stringGlow: 0x32efff, lacquer: true } } } },
  { id: 'void', name: 'Void Emperor', price: 3000, desc: 'The ultimate opens a rift that pulls nearby rivals inward.',
    look: { R: 0.56, thick: 0.022, color: 0x210e35, tint: '#ff59cf', tpFull: true,
      shape: { len: 1.41, curve: 1.13, recurve: 1.8, width: 1.06 }, wood: 0x18082e, wrap: 0x3e1445, metal: 0xfab155, string: 0xf7babd,
      detail: { legend: { theme: 'void', orn: 0xffbb4e, glow: 0xee38c7, gem: 0xffefaf, glowK: 2.5, stringGlow: 0xff64cc, lacquer: true } } } },
];

// The catalog and the game use one speed table.
export { BOW_STATS as BOW_BALANCE } from '../war/bows.js';

/* ---------- Outfits ----------
 palette roles: primary (main cloth), secondary (second cloth), trim (gold piping/embroidery),
 metal (armour plates; absent = keep), leather (multiplier for brown leather; absent = keep).
 `tint` is the swatch colour for 2D fallbacks. */
export const OUTFITS = [
  { id: 'duskwing', name: 'Duskwing', price: 0, tint: '#176584',
    palette: { primary: '#12469d', secondary: '#191938', trim: '#ffc162', metal: '#19264d', gem: '#0ceaff' } },
  { id: 'emberfang', name: 'Emberfang', price: 0, tint: '#bd2035',
    palette: { primary: '#b30e26', secondary: '#2e1521', trim: '#ec873d', metal: '#281e31', gem: '#ff4512' } },
  { id: 'thornveil', name: 'Thornveil', price: 0, tint: '#23834a',
    palette: { primary: '#12865c', secondary: '#40222b', trim: '#ebc478', metal: '#093f3b', gem: '#83ff64' } },
  { id: 'frostguard', name: 'Frostguard', price: 0, tint: '#93ddfb',
    palette: { primary: '#1264ab', secondary: '#162245', trim: '#c9f5ff', metal: '#537fb5', gem: '#3efffe' } },
  { id: 'suncrest', name: 'Suncrest', price: 0, tint: '#f7b837',
    palette: { primary: '#fff1cf', secondary: '#421d30', trim: '#f5a52e', metal: '#ffeac1', gem: '#ff2c39' } },
  { id: 'voidweave', name: 'Voidweave', price: 0, tint: '#8b3dd7',
    palette: { primary: '#7023c1', secondary: '#21132e', trim: '#c69ffe', metal: '#241337', gem: '#ff43ea' } },
  // Level rewards are previewable at the Tailor. -1 excludes them from the free starting wardrobe.
  { id: 'aurora', name: 'Aurora', price: -1, level: 3, tint: '#32e4c3',
    desc: 'An exclusive Duskwing dye with sea glass enamel and rose gold trim.',
    palette: { primary: '#17c297', secondary: '#073b50', trim: '#ffa384', metal: '#236a76', gem: '#ffb3ee' } },
  { id: 'astral', name: 'Astral', price: -1, level: 10, tint: '#839bff',
    desc: 'Twin silver crescents guard a constellation of sapphire stars.',
    palette: { primary: '#5650d2', secondary: '#231a48', trim: '#bcdeff', metal: '#302772', gem: '#19f3ff' } },
  { id: 'sovereign', name: 'Sovereign', price: -1, level: 20, tint: '#fac14b',
    desc: 'Gilded wings, a ruby sun and a mantle of blackened steel.',
    palette: { primary: '#9e1434', secondary: '#330e25', trim: '#ffbe42', metal: '#231f33', gem: '#ff291e' } },
];

/* ---------- Texture region rules ----------
 Each texel is classified by HSV (h in degrees, may wrap below 0; s and v 0..1); the first matching rule wins.
 role 'keep' protects skin. Tuned from hue masks of the six Quaternius atlases (painted, not swatch atlases). */
const SKIN = { role: 'keep', h: [12, 40], s: [0.12, 0.6], v: [0.6, 1] };
const GOLD = { role: 'trim', h: [38, 62], s: [0.5, 1], v: [0.4, 1] };
const LEATHER = { role: 'leather', h: [8, 44], s: [0.2, 1], v: [0, 0.5] };
const REDS = { h: [-30, 16], s: [0.42, 1], v: [0.06, 1] };
export const CHAR_RULES = {
  Ranger: [SKIN, GOLD, { role: 'primary', h: [70, 215], s: [0.12, 1], v: [0.04, 1] }, { ...REDS, role: 'secondary' }, LEATHER],
  Rogue: [SKIN, GOLD, { ...REDS, role: 'primary' }, LEATHER],
  Monk: [SKIN, { role: 'keep', h: [18, 75], s: [0, 0.34], v: [0.55, 1] }, GOLD, { role: 'primary', h: [36, 62], s: [0.24, 0.6], v: [0.28, 1] }], // beard + brown skin kept
  Cleric: [SKIN, GOLD, { role: 'primary', h: [18, 70], s: [0.06, 0.45], v: [0.3, 1] }, LEATHER], // beige robe (and mask)
  Warrior: [SKIN, GOLD, { role: 'metal', h: [0, 360], s: [0, 0.13], v: [0, 1] }, { ...REDS, role: 'primary' }, LEATHER],
  Wizard: [SKIN, { ...GOLD, s: [0.45, 1], v: [0.35, 1] }, { role: 'primary', h: [195, 268], s: [0.2, 1], v: [0.04, 1] }, LEATHER],
};
/** Ranger bow texture: gold accents -> metal, teal panels -> wrap, the rest is wood. */
export const BOW_TEX_RULES = [
  { role: 'metal', h: [36, 64], s: [0.45, 1], v: [0.35, 1] },
  { role: 'wrap', h: [120, 220], s: [0.12, 1], v: [0, 1] },
  { role: 'wood', h: [0, 360], s: [0, 1], v: [0, 1] },
];
