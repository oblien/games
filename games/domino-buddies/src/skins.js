// The looks to choose from: ten sets of tiles and six tables. Colours are 0xRRGGBB.
// tex: the material of a tile (see bake.js): 0 bone, 1 marble, 2 wood, 3 jade, 4 metal, 5 cookie, 6 night sky, 7 candy
// pip: how the points look: 0 drilled and painted, 1 metal studs, 2 chocolate drops, 3 paws, 4 glass, 5 hearts
const rainbow = [0, 0x2f9bff, 0x2fbf5b, 0xf0403c, 0x9a4bea, 0xff9418, 0x14b8b0, 0xf0489a, 0x7a5a3a, 0x4a5568];
export const TILES = [
  { id: 'ivory', tex: 0, a: 0xfff8e6, b: 0xf0dfba, side: 0xcfae74, back: 0x7d1a2e, gold: 0xe2b04a, gloss: 0.8, pip: 0, dot: 0x1c1712 },
  { id: 'onyx', tex: 1, a: 0x2b2a31, b: 0x101015, side: 0x050507, vein: 0xd8a94c, back: 0x23222c, gold: 0xf0c25c, gloss: 1.15, pip: 1, dot: 0xf1c768 },
  { id: 'marble', tex: 1, a: 0xfbfaf8, b: 0xe6e3e0, side: 0xa9a5a3, vein: 0x8d8f9b, back: 0x1c3f7c, gold: 0xe0ab46, gloss: 1.1, pip: 1, dot: 0xe2ab44 },
  { id: 'jade', tex: 3, a: 0x7fdcae, b: 0x2f9d72, side: 0x11583f, back: 0x0a3f33, gold: 0xf3cf72, gloss: 1.15, pip: 0, dot: 0xfffbea },
  { id: 'candy', tex: 7, a: 0xffffff, b: 0xffe9f4, side: 0xf29cc6, back: 0xf0529c, gold: 0xffffff, gloss: 1.3, pip: 4, dot: rainbow },
  { id: 'cookie', tex: 5, a: 0xeeb768, b: 0xcf8a3c, side: 0x8f541d, back: 0x6b3514, gold: 0x8a4c1c, gloss: 0.12, pip: 2, dot: 0x4a2410 },
  { id: 'paws', tex: 0, a: 0xfff3ea, b: 0xffd8c2, side: 0xe29a78, back: 0xf08a4b, gold: 0xe8895a, gloss: 0.9, pip: 3, dot: 0x5a3226 },
  { id: 'night', tex: 6, a: 0x3b2f9a, b: 0x120d3c, side: 0x07051e, back: 0x24136e, gold: 0xf6d683, gloss: 1.2, pip: 4, dot: 0xffe9a0 },
  { id: 'walnut', tex: 2, a: 0xa9693a, b: 0x6d3a1c, side: 0x3a1b0b, back: 0x203a2f, gold: 0xf0c469, gloss: 0.7, pip: 1, dot: 0xf6dfa4 },
  { id: 'hearts', tex: 7, a: 0xe8344e, b: 0xb3122f, side: 0x6d0618, back: 0x8d0f2a, gold: 0xffe2c2, gloss: 1.25, pip: 5, dot: 0xfff4e8 },
];
export const TABLES = [
  { id: 'emerald', felt: 0x17905c, deep: 0x064a30, wood: 0x8a4a22, dark: 0x3a180a, floor: 0x3a1f57, floor2: 0x180a2b, gold: 0xf0c060 },
  { id: 'royal', felt: 0x2b62c9, deep: 0x0d2a6e, wood: 0x3b2430, dark: 0x140a12, floor: 0x5a1d33, floor2: 0x23070f, gold: 0xf4ca70 },
  { id: 'ruby', felt: 0xbf2740, deep: 0x5c0a1c, wood: 0xa65e26, dark: 0x4a2009, floor: 0x1b3a3d, floor2: 0x081a1d, gold: 0xf6cf78 },
  { id: 'midnight', felt: 0x34405a, deep: 0x121726, wood: 0x6e3320, dark: 0x260d07, floor: 0x122a2c, floor2: 0x050f11, gold: 0xe9b866 },
  { id: 'oasis', felt: 0x18a3a0, deep: 0x07524f, wood: 0xc98a49, dark: 0x6b3d17, floor: 0x9a4a2a, floor2: 0x481c0d, gold: 0xffe09a },
  { id: 'bubblegum', felt: 0xf07fb0, deep: 0xb23a78, wood: 0xfbe6d6, dark: 0xd89f8c, floor: 0x4c9ea6, floor2: 0x1f5a66, gold: 0xffd98a },
];
export const byId = (list, id) => list.find((x) => x.id === id) ?? list[0];
export const dotOf = (skin, n) => (Array.isArray(skin.dot) ? skin.dot[n] : skin.dot);

// Where the points of a number sit in its half: -1, 0 or 1 across and down
export const SPOTS = [
  [], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
];
