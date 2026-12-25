// Every number of the simulation. 1 unit is about the width of a glove. Seconds, unless the name ends in Ms.
// A twist changes some of them for one season: read them from `w.r`, never from RULES, inside src/sim.
export const RULES = {
  TICK: 30,
  // Gloves
  FREE: 10.5, CARRY: 6.2, PULL: 5.2, // speed with empty hands, with a jug, in a tug
  REACH: 0.95, // closed fingers take a jug this near
  HANDS: 2, // so many gloves fit on one jug
  SLIP: 1.8, // in a tug the older grip slips after this time. Pressing again makes yours the newer one
  REGRIP: 0.15, // pause between two grips
  HOLD: 0, // a grip slips by itself after this time, 0 is never
  LUNGE: 2.6, LUNGE_SPEED: 17, LUNGE_TIME: 0.3, HIT: 0.7, // a slap jumps at the rival nearest to the tap, this far, this fast, this long, and lands this near
  SLAP_COOL: 1.0, MISS_COOL: 0.5, // pause after a hit, after a miss
  NUMB: 0.55, SAFE: 1.6, // a slapped glove cannot grip, then cannot be hurt again
  BONK: 4.6, BONK_NUMB: 0.4, // a flying jug this fast knocks a rival's hand open
  HOP: 5.2, // speed of a jug that was slapped out of a hand
  // Jugs
  JUG: 0.3, FRICTION: 13, THROW: 1.12, THROW_MAX: 9, BOUNCE: 0.45,
  STILL: 3.4, // let go slower than this and the jug stays where it is
  JUGS: 2.25, // jugs per pot in every wave
  GOLDS: 1, GOLD_BEAT: 8, // golden jugs per day, on which beat they jump out of the spring
  // Pots
  POT: 0.42, RING: 1.2, DRINKS: 3, SIZE: 6, // radius of the stone, radius of the ring, jugs per bell, beads until it closes
  WANDER: 0, // how fast the pots go round, turns per minute
  // Clock
  BEATS: 16, BPM: Object.freeze([88, 92, 96, 102, 108, 114, 120]), DAYS: 7,
  FREEZE: 1.1, // the bell: 0.35 s stand still, then it pours. Gloves may move, nobody can grip
  DUSK: 7, CARD: 9, CARD_AFTER: 1.6,
  // Points
  SEASON: Object.freeze([1, 2, 3]), GLOW: 4, RARE: 10, // a stone that glows pays this much more at dusk, a rare colour this much
};
/** Length of a day in seconds */
export const dayLength = (day, r = RULES) => (r.BEATS * 60) / r.BPM[Math.min(6, day)];
/** Jugs in one wave */
export const jugsFor = (pots, r = RULES) => Math.min(20, Math.round(r.JUGS * pots));

/** Places of the pots and the springs, by number of pots. x is the long side. On a phone in portrait the picture turns by 90 degrees. */
export const LAYOUTS = Object.freeze({
  2: { size: [11, 7.6], pots: [[-3.7, 0], [3.7, 0]], springs: [[0, 0]] },
  3: { size: [11, 7.6], pots: [[-3.4, 1.7], [0, -2.5], [3.4, 1.7]], springs: [[0, 0.5]] },
  4: { size: [11, 7.6], pots: [[-3.6, -2.0], [3.6, -2.0], [3.6, 2.0], [-3.6, 2.0]], springs: [[0, 0]] },
  5: { size: [13, 9], pots: [[-2.7, 2.8], [-4.7, -0.9], [0, -3.1], [4.7, -0.9], [2.7, 2.8]], springs: [[0, 0]] },
  6: { size: [13, 9], pots: [[-4.7, -2.6], [0, -3.1], [4.7, -2.6], [4.7, 2.6], [0, 3.1], [-4.7, 2.6]], springs: [[-2, 0], [2, 0]] },
});

// Experiments: RULES='{"JUGS":3}' node tools/simulate.mjs
if (typeof process !== 'undefined' && process.env?.RULES) Object.assign(RULES, JSON.parse(process.env.RULES));
