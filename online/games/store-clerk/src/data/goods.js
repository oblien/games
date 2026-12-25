// Goods and things. The position in GOODS and THINGS is the number on the wire: only append.

/**
 * @typedef {object} Good
 * @property {string} id
 * @property {string} name for sentences: "We are out of {name}."
 * @property {string} shout what a clerk shouts when calling for it
 * @property {number} price
 * @property {number} mass
 * @property {boolean} breaks
 * @property {number|null} spill index in SPILLS when it breaks
 * @property {[number,number,number]} size visible size in metres: width, height, depth. The original's sizes, already multiplied
 * @property {string} color main colour, for icons, sparks and paper scraps
 * @property {string} trick what it does when thrown, see DESIGN.md 3.4
 */
/** @type {Good[]} */
export const GOODS = [
  { id: 'milk', name: 'milk', shout: 'MILK!', price: 12, mass: 0.6, breaks: true, spill: 0, size: [0.35, 0.37, 0.35], color: '#ffffff', trick: 'break' },
  { id: 'cereal', name: 'cereal', shout: 'CEREAL!', price: 15, mass: 0.4, breaks: false, spill: null, size: [0.42, 0.43, 0.19], color: '#ff6f5e', trick: 'none' },
  { id: 'eggs', name: 'eggs', shout: 'EGGS!', price: 14, mass: 0.4, breaks: true, spill: 1, size: [0.51, 0.15, 0.32], color: '#fff8ee', trick: 'mask' },
  { id: 'jam', name: 'jam', shout: 'JAM!', price: 10, mass: 0.4, breaks: true, spill: 2, size: [0.3, 0.18, 0.3], color: '#d8246c', trick: 'break' },
  { id: 'soda', name: 'soda', shout: 'SODA!', price: 8, mass: 0.35, breaks: false, spill: null, size: [0.25, 0.24, 0.25], color: '#4fc3ff', trick: 'rocket' },
  { id: 'tp', name: 'toilet paper', shout: 'PAPER!', price: 18, mass: 0.2, breaks: false, spill: null, size: [0.42, 0.3, 0.42], color: '#f6f4ee', trick: 'trail' },
  { id: 'cheese', name: 'cheese', shout: 'CHEESE!', price: 16, mass: 0.8, breaks: false, spill: null, size: [0.54, 0.13, 0.54], color: '#ffc83d', trick: 'wheel' },
  { id: 'chips', name: 'chips', shout: 'CHIPS!', price: 9, mass: 0.15, breaks: false, spill: null, size: [0.48, 0.41, 0.19], color: '#4fc3ff', trick: 'none' },
  { id: 'melon', name: 'melon', shout: 'MELON!', price: 20, mass: 1.6, breaks: true, spill: 4, size: [0.44, 0.44, 0.44], color: '#3f9b46', trick: 'bowl' },
  { id: 'fish', name: 'fish', shout: 'FISH!', price: 22, mass: 0.7, breaks: false, spill: null, size: [0.62, 0.2, 0.16], color: '#7fb7d8', trick: 'jump' },
  { id: 'ketchup', name: 'ketchup', shout: 'KETCHUP!', price: 13, mass: 0.45, breaks: true, spill: 3, size: [0.26, 0.38, 0.26], color: '#e23b2e', trick: 'break' },
];
export const GOOD = Object.fromEntries(GOODS.map((g, i) => [g.id, i]));

/** Item types on the wire (5 bits): 0 to 10 are GOODS, then these. */
export const THING = { BOX: 11, MOP: 12, MEGAPHONE: 13, COIN: 14, SACK: 15, SAMPLE: 16, MUG: 17 };
export const THINGS = {
  11: { id: 'box', name: 'box', mass: 1.1, size: [0.55, 0.5, 0.55], color: '#c98e55' },
  12: { id: 'mop', name: 'mop', mass: 0.5, size: [0.38, 0.12, 1.2], color: '#4fc3ff' },
  13: { id: 'megaphone', name: 'megaphone', mass: 0.5, size: [0.35, 0.35, 0.5], color: '#ff4f9a' },
  14: { id: 'coin', name: 'coins', mass: 0.1, size: [0.24, 0.06, 0.24], color: '#ffc83d' },
  15: { id: 'sack', name: 'sack', mass: 0.8, size: [0.5, 0.5, 0.5], color: '#8a6a4a' },
  16: { id: 'sample', name: 'free samples', mass: 0.3, size: [0.4, 0.1, 0.4], color: '#ffffff' },
  17: { id: 'mug', name: 'coffee', mass: 0.2, size: [0.16, 0.18, 0.16], color: '#7a4a2a' },
};
export const isGood = (t) => t >= 0 && t < GOODS.length;
export const thing = (t) => GOODS[t] ?? THINGS[t];
export const massOf = (t) => thing(t)?.mass ?? 0.5;

/** Spills on the wire (3 bits). grip: slippery makes people fall, sticky slows them down */
export const SPILLS = [
  { id: 'milk', color: '#ffffff', edge: '#dfe9f0', kind: 'slippery' },
  { id: 'egg', color: '#ffd34a', edge: '#fff6dc', kind: 'slippery' },
  { id: 'jam', color: '#e0337f', edge: '#a81457', kind: 'sticky' },
  { id: 'ketchup', color: '#e23b2e', edge: '#a81f16', kind: 'slippery', footprints: true },
  { id: 'melon', color: '#ff6b6b', edge: '#3f9b46', kind: 'slippery' },
  { id: 'water', color: '#a9dcf5', edge: '#7fc4e6', kind: 'slippery' }, // wet floor after mopping, freezer leak
  { id: 'cream', color: '#fff3e2', edge: '#ffc9dc', kind: 'slippery' }, // the cake
];
export const WET = 5;

/** Things two people carry (2 bits). prize: what the store gets */
export const BIGS = [
  { id: 'fridge', name: 'fridge', size: [0.9, 1.7, 0.8], prize: 30 },
  { id: 'piano', name: 'piano', size: [1.5, 1.1, 0.8], prize: 30 },
  { id: 'cake', name: 'cake', size: [1.0, 1.5, 1.0], prize: 150, spill: 6 },
  { id: 'statue', name: "Mr. Crumb's statue", size: [0.8, 1.9, 0.8], prize: 30 },
];
