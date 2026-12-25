// Tables and numbers of the Big Garden. OWNER: modes. Only append, never reorder: ids travel as indexes.

/** Grass of the Big Garden. hits: with a level 0 saw. coins: per bale. The first one is also the wild grass of the versus modes. */
export const GRASS = [
  { id: 'meadow', name: 'Meadow', hits: 1, coins: 10, height: 0.78, base: '#12963a', tip: '#8cf23c', soil: '#0e7a34', mowed: '#c6ee78', note: 0 },
  { id: 'sunny', name: 'Sunny', hits: 3, coins: 20, height: 0.88, base: '#f08a00', tip: '#ffe030', soil: '#c56a00', mowed: '#fff0a0', note: 4 },
  { id: 'blossom', name: 'Blossom', hits: 6, coins: 40, height: 0.98, base: '#d4187a', tip: '#ff8fd2', soil: '#a5105d', mowed: '#ffd3ec', note: 7 },
  { id: 'frost', name: 'Frost', hits: 12, coins: 70, height: 1.08, base: '#0b6fd6', tip: '#70f2ff', soil: '#0a55a6', mowed: '#cdf5ff', note: 9 },
  { id: 'royal', name: 'Royal', hits: 24, coins: 120, height: 1.18, base: '#5418c4', tip: '#c98bff', soil: '#40119a', mowed: '#e6d2ff', note: 12 },
  { id: 'ember', name: 'Ember', hits: 46, coins: 200, height: 1.28, base: '#b80f1c', tip: '#ff8a1e', soil: '#8c0b16', mowed: '#ffd3b0', note: 16 },
  { id: 'prism', name: 'Prism', hits: 90, coins: 400, height: 1.42, base: '#6a4cff', tip: '#ffffff', soil: '#4a35c0', mowed: '#f7f1ff', note: 19 },
];

/** Big Garden: beds in the order in which their gates open. grass: index into GRASS. */
export const BEDS = [
  { id: 1, name: 'Front lawn', grass: 0 },
  { id: 2, name: 'Sunny bed', grass: 1 },
  { id: 3, name: 'Blossom bed', grass: 2 },
  { id: 4, name: 'Frost bed', grass: 3 },
  { id: 5, name: 'Royal bed', grass: 4 },
  { id: 6, name: 'Ember ring', grass: 5 },
  { id: 7, name: 'Prism heart', grass: 6 },
];
/** Big Garden: crew upgrades. price is per crew member, every purchase upgrades everyone. */
export const SHOP = [
  { id: 'power', name: 'Power', icon: 'power', color: '#ffb52e', price: [110, 180, 290, 470, 760, 1230, 1990, 3220, 5220, 8450], text: 'Cuts tougher grass' },
  { id: 'width', name: 'Width', icon: 'width', color: '#4fa8ff', price: [170, 315, 580, 1075, 1990, 3680], base: 2.6, step: 0.5, text: 'Wider saws' },
  { id: 'pack', name: 'Pack', icon: 'pack', color: '#ff6f9f', price: [90, 160, 290, 525], base: 12, step: 5, text: 'Carry more bales' },
  // Two levels: a full pack slows you by 35, 22 and 10 percent, the same table as in the versus modes (PACK.slow).
  { id: 'strength', name: 'Strength', icon: 'strength', color: '#b377ff', price: [100, 230], text: 'Full packs slow you less' },
  { id: 'speed', name: 'Speed', icon: 'speed', color: '#3ddc84', price: [210, 440, 925], base: 7.6, step: 0.7, text: 'Everyone drives faster' },
];

/** Everything else a designer may want to change about the co-op mode. */
export const GARDEN = {
  clippings: 40, // per bale
  hitEvery: 0.1,
  power: 1.6, // damage factor per level
  frenzy: 2, // damage factor in Rainbow Frenzy
  needsPower: 6, // hits left at which NEEDS POWER shows
  toughEvery: 4, // seconds between two NEEDS POWER of one mower
  tough: 0.35, // slowest driving speed while grass resists. Grass that falls after a few hits slows you less
  gateAt: 0.85,
  popAt: 0.95, // of a bed: nobody has to hunt for the last tufts
  popSpeed: 14, // m/s, how fast that runs across the bed
  length: 280,
  perBed: 16, // extra seconds
  most: 376, // six gates of 16 seconds
  stars: [0, 30, 70], // seconds left
  crewPrice: [1, 2, 3, 3.9, 4.7, 5.5, 6.2, 6.9], // prices are multiplied by this, by number of mowers
  free: 3, // free upgrades after lost tries, at most
  freeOrder: ['power', 'width', 'pack'],
  rope: { reach: 9, snap: 10, damage: 0.5, twang: 0.5, caught: 0.35, rest: 3, thick: 0.35 },
  rusty: { beside: 5, speed: 13, swap: 2.5, obey: 4 }, // swap: seconds until he may change sides again by himself, obey: longer after a honk
  mole: { from: 3, every: 20, needs: 6, takes: 2, peek: 2.6, reach: 2.2, speed: 6.9, runs: 8, dizzy: 1.4 },
  weed: { from: 4, hearts: 3, at: 0.35, every: 4, step: 1, radius: 6, most: 8, saw: 0.4, rope: 1 },
  bramble: { hp: 60, perMower: 60, boost: 4, touch: 1, rope: 6, sneezeAt: [0.66, 0.33], sneeze: 8, push: 14, body: 1.7 },
  hard: { picnic: { hits: 0.7, time: 30, pests: 0.5 }, proper: { hits: 1, time: 0, pests: 1 }, jungle: { hits: 1.35, time: -20, pests: 2 } },
};
