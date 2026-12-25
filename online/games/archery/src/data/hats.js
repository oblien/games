// Hats. The position in the list is the number on the wire: append only.
// from: how a player gets it. note: sound recipe hint for audio. value: how many hats it counts as.

/** @typedef {{id:string,name:string,from:'start'|'rival'|'stitch'|'wins'|'level'|'match',rival?:string,sound:string,value:number}} Hat */
const hat = (id, name, from, sound, extra) => ({ id, name, from, sound, value: 1, ...extra });

/** @type {Hat[]} */
export const HATS = [
  hat('feather', 'Feather Cap', 'start', 'swish'),
  hat('straw', 'Straw Hat', 'start', 'rustle'),
  hat('pot', 'Cooking Pot', 'start', 'clang'),
  hat('jester', 'Jester Cap', 'start', 'jingle'),
  hat('falcon', 'Falcon Hood', 'rival', 'screech', { rival: 'fox' }),
  hat('flower', 'Flower Pot', 'rival', 'clink', { rival: 'moss' }),
  hat('skull', 'Dragon Skull', 'rival', 'crunch', { rival: 'rook' }),
  hat('weathercock', 'Weathercock', 'rival', 'squeak', { rival: 'kite' }),
  hat('snowglobe', 'Snow Globe', 'rival', 'ting', { rival: 'snowdrop' }),
  hat('banana', 'Banana Bunch', 'rival', 'squish', { rival: 'hawk' }),
  hat('nest', "Bird's Nest", 'rival', 'chirp', { rival: 'raven' }),
  hat('sunhat', 'Giant Sun Hat', 'rival', 'flop', { rival: 'wren' }),
  hat('chicken', 'Live Chicken', 'stitch', 'cluck'),
  hat('cheese', 'Cheese Wheel', 'stitch', 'thud'),
  hat('cake', 'Birthday Cake', 'stitch', 'splat'),
  hat('teapot', 'Teapot', 'stitch', 'whistle'),
  hat('bucket', 'Bucket', 'stitch', 'bonk'),
  hat('beehive', 'Beehive', 'stitch', 'buzz'),
  hat('fish', 'Big Fish', 'stitch', 'slap'),
  hat('castle', 'Tiny Castle', 'stitch', 'crumble'),
  hat('anvil', 'Anvil', 'stitch', 'clang'),
  hat('pie', 'Meat Pie', 'stitch', 'plop'),
  hat('laurel', 'Laurel Wreath', 'wins', 'rustle'),
  hat('crown', 'Royal Crown', 'level', 'chime'),
  hat('golden', 'Golden Crown', 'match', 'chime', { value: 5 }), // only from the decree, never owned
];
export const HAT_INDEX = Object.fromEntries(HATS.map((h, i) => [h.id, i]));
export const START_HATS = HATS.filter((h) => h.from === 'start').map((h) => h.id);
/** Stitches needed to own a stitched hat. */
export const STITCHES = 5;
/** How many hats a list of tower or stand entries counts as. */
export const hatValue = (list) => list.reduce((n, h) => n + (HATS[h.k]?.value ?? 1), 0);
