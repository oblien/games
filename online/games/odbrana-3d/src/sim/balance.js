// Numbers that decide how hard and how close battles are. Owner: package "online" (dev/balance.mjs measures them). Import them from data.js.

/** Side sizes of the Feud. Index = players per side - 1. */
export const SIDES = [
  { share: 1, gold: 300, pads: 10, units: 1, health: 1, aid: 24, slide: 32, spite: 42 },
  { share: 0.95, gold: 285, pads: 10, units: 1.3, health: 1.25, aid: 19, slide: 26, spite: 55 },
  { share: 0.9, gold: 270, pads: 12, units: 1.5, health: 1.6, aid: 16, slide: 21, spite: 67 },
  { share: 0.85, gold: 255, pads: 14, units: 1.7, health: 1.7, aid: 14, slide: 18, spite: 80 },
];
/** Campaign and Night Watch. Index = players - 1. health: [normal, hard]. pads: maps 1-36, bigPads: maps 37-48 (null = as in the original) */
export const COOP = [
  { share: 1, units: 1, health: [1.25, 1.6], pads: 10, bigPads: null, spite: 42 },
  { share: 0.95, units: 1.6, health: [1.5, 1.95], pads: 12, bigPads: 20, spite: 55 },
  { share: 0.9, units: 2.1, health: [1.7, 2.2], pads: 14, bigPads: 20, spite: 67 },
  { share: 0.85, units: 2.5, health: [1.9, 2.5], pads: 16, bigPads: 22, spite: 80 },
  { share: 0.8, units: 2.8, health: [2.05, 2.7], pads: 16, bigPads: 24, spite: 90 },
  { share: 0.76, units: 3, health: [2.2, 2.9], pads: 16, bigPads: 24, spite: 100 },
  { share: 0.73, units: 3.2, health: [2.35, 3.1], pads: 16, bigPads: 24, spite: 110 },
  { share: 0.7, units: 3.4, health: [2.5, 3.3], pads: 16, bigPads: 24, spite: 120 },
];

/** Straw of every Feud wave for a side of one: [kind, count, seconds between units] */
export const FEUD_WAVES = [
  [['line', 8, 0.75]],
  [['line', 8, 0.6], ['scout', 8, 0.5]],
  [['line', 12, 0.55], ['guard', 4, 1]],
  [['horse', 8, 0.8], ['scout', 10, 0.45]],
  [['chief', 1, 1], ['line', 14, 0.55]],
  [['standard', 2, 3], ['line', 16, 0.45], ['guard', 5, 0.9]],
  [['horse', 12, 0.65], ['guard', 8, 0.8]],
  [['standard', 2, 3], ['scout', 20, 0.35], ['guard', 9, 0.75]],
  [['horse', 12, 0.6], ['line', 20, 0.4], ['guard', 8, 0.8]],
  [['chief', 1, 1], ['standard', 2, 3], ['guard', 12, 0.7], ['horse', 10, 0.7], ['line', 20, 0.4]],
];
export const FEUD_LENGTHS = { full: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], quick: [1, 2, 4, 5, 7, 9, 10] };
/** Health of Feud straw = hp * (base + grow * (wave - 1)) * SIDES.health * field.health */
export const FEUD_HEALTH = { base: 2.3, grow: 0.2 };
export const FEUD_PAY = { base: 100, grow: 10 };
