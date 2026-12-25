// Six playable villagers. Duplicates are allowed. House colour goes on sash, cap band and sleeves, never on the face.
// talent: multipliers the simulation reads. big: the big move. look: what src/actors builds.

/**
 * @typedef {{id:string,name:string,blurb:string,talent:string,big:{id:string,name:string,cooldownMs:number,counter:string},
 *   mods:Record<string,number>, look:{height:number,girth:number,bend:number,skirt:boolean,skin:number,hair:number,cloth:number,accent:number,hat:string,extra:string}}} Villager
 */

/** mods, all optional: speed, eweSlow (multiplies the slowness of carried ewes, 0 = none), hay, log, stone, wheel (extra pieces),
 *  fly (shove distance), downMs (added to lying time), shy (sheep notice at this share of the distance), wish (extra stars per caravan wish),
 *  shout (range), cheer (bots within 8 m work this much faster), steady (1 = never falls to sheep or gusts) */
export const VILLAGERS = Object.freeze([
  {
    id: 'stana', name: 'Baba Stana', blurb: 'Tiny, bent, unstoppable',
    talent: 'Never falls to sheep or gusts. A ewe hardly slows her.',
    big: { id: 'slipper', name: 'Flying slipper', cooldownMs: 20000, counter: 'Hide behind a house' },
    mods: { speed: 0.94, eweSlow: 0.4, steady: 1 },
    look: { height: 0.82, girth: 1.05, bend: 0.38, skirt: true, skin: 0xd9a27c, hair: 0xd8d4cc, cloth: 0x2c2a33, accent: 0xb23a2a, hat: 'scarf', extra: 'apron' },
  },
  {
    id: 'petar', name: 'Petar', blurb: 'Moustache first, questions later',
    talent: 'Carries more of everything and shoves further.',
    big: { id: 'lift', name: 'Up you go!', cooldownMs: 24000, counter: 'Tap three times to break free' },
    mods: { speed: 0.95, hay: 2, log: 1, stone: 1, wheel: 1, fly: 3.4 },
    look: { height: 1.12, girth: 1.32, bend: 0, skirt: false, skin: 0xcf9168, hair: 0x2b1d15, cloth: 0xe9dfc8, accent: 0x4a3a2c, hat: 'cap', extra: 'moustache' },
  },
  {
    id: 'jovana', name: 'Jovana', blurb: 'Fast, braided, laughing',
    talent: 'Runs faster and gets up sooner.',
    big: { id: 'dash', name: 'Downhill dash', cooldownMs: 18000, counter: 'Stand by a wall' },
    mods: { speed: 1.07, downMs: -300 },
    look: { height: 1.0, girth: 0.92, bend: 0, skirt: true, skin: 0xe0ab84, hair: 0x5a2f1a, cloth: 0xf2ead8, accent: 0x7a2f3d, hat: 'none', extra: 'braid' },
  },
  {
    id: 'vasilije', name: 'Vasilije', blurb: 'Lanky boy with a flute and a dog',
    talent: 'Sheep notice him late.',
    big: { id: 'dog', name: 'Go, Šarko!', cooldownMs: 22000, counter: 'A shout breaks it' },
    mods: { shy: 0.5 },
    look: { height: 1.06, girth: 0.8, bend: 0, skirt: false, skin: 0xe2b18a, hair: 0x9a6a34, cloth: 0xdccfae, accent: 0x54683c, hat: 'straw', extra: 'flute' },
  },
  {
    id: 'jela', name: 'Jela', blurb: 'Every pocket jingles',
    talent: 'The caravan pays her two stars more.',
    big: { id: 'salt', name: 'Salt!', cooldownMs: 20000, counter: 'Pick it up and throw it back' },
    mods: { wish: 2 },
    look: { height: 0.96, girth: 1.0, bend: 0, skirt: true, skin: 0xd59f78, hair: 0x3a2417, cloth: 0xe7dcc3, accent: 0x2f7a5c, hat: 'none', extra: 'shawl' },
  },
  {
    id: 'mitar', name: 'Mitar', blurb: 'Sings whether you like it or not',
    talent: 'His shout reaches 11 m. Cousins near him work faster.',
    big: { id: 'gusle', name: 'Gusle solo', cooldownMs: 24000, counter: 'Shove him first' },
    mods: { shout: 11, cheer: 1.25 },
    look: { height: 1.0, girth: 1.28, bend: 0.08, skirt: false, skin: 0xcb8d66, hair: 0xe8e4da, cloth: 0x6b5135, accent: 0x8c2f25, hat: 'cap', extra: 'beard' },
  },
]);
export const VILLAGER_IDS = Object.freeze(VILLAGERS.map((v) => v.id));
export const villager = (id) => VILLAGERS.find((v) => v.id === id) ?? VILLAGERS[0];

/** Numbers of the big moves. Half charged at the start of each season. */
export const BIG = Object.freeze({
  slipper: { range: 12, speed: 13, turn: 7, downMs: 1000, lifeMs: 2200 },
  lift: { holdMs: 2500, taps: 3, far: 7, reach: 1.7 },
  dash: { ms: 1200, speed: 10, downMs: 800 },
  dog: { sheep: 8, range: 10, ms: 4000 },
  salt: { far: 8, range: 9, ms: 5000 },
  gusle: { windMs: 500, range: 5.5, ms: 3000, slow: 0.4 },
});

/** Head wear of the Family Book (src/ui/book.js). Index = wire value, 0 = the villager's own. Append only. */
export const HATS = Object.freeze([
  { id: 'own', name: 'As mother dressed me', at: 0 },
  { id: 'straw', name: 'Straw hat', at: 40 },
  { id: 'flowers', name: 'Flower crown', at: 150 },
  { id: 'redcap', name: 'Red cap', at: 350 },
  { id: 'bell', name: 'Cow bell', at: 650 },
  { id: 'wolf', name: 'Wolf-fur cap', at: 1100 },
  { id: 'cheese', name: 'Cheese hat', at: 1800 },
  { id: 'crown', name: 'Golden crook crown', at: 3000 },
]);
