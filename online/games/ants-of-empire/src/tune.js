// Every number of the rules. Metres, seconds, ants. Nothing in here knows the DOM, three.js or the network.
// Change numbers here, run `node tools/matches.mjs`, compare with the table in docs/DESIGN.md.

/** Ant kinds, in wire order. pull: strength on food. bite: what a charge can chew. tough: bite needed to toss it. room: places it takes. */
export const KINDS = ['worker', 'soldier', 'spitter', 'guardian', 'beetle'];
export const ANT = [
  { pull: 1, bite: 1, tough: 2, room: 1 },
  { pull: 0.6, bite: 3, tough: 3, room: 1 },
  { pull: 0.6, bite: 1, tough: 2, room: 1 },
  { pull: 3, bite: 3, tough: 8, room: 2 },
  { pull: 8, bite: 8, tough: 12, room: 4 },
];

/** Food kinds, in wire order. w: weight. pts: points. max: ants per queen that find a place to grip. r: radius. split: tears in halves when dead even. */
export const FOODS = ['berry', 'acorn', 'cookie', 'sandwich', 'sack', 'cake', 'slice'];
export const FOOD = [
  { w: 8, pts: 4, max: 14, r: 0.9, split: true },
  { w: 8, pts: 8, max: 14, r: 0.9, split: true },
  { w: 14, pts: 8, max: 22, r: 1.5, split: true },
  { w: 22, pts: 14, max: 28, r: 2.1, split: true },
  { w: 5, pts: 0, max: 10, r: 0.8, split: false },
  { w: 60, pts: 30, max: 60, r: 3, split: false },
  { w: 6, pts: 4, max: 14, r: 0.9, split: false },
];
export const BERRY = 0, ACORN = 1, COOKIE = 2, SANDWICH = 3, SACK = 4, CAKE = 5, SLICE = 6;

/** What a queen is doing, in wire order. */
export const FREE = 0, GRIP = 1, CHARGE = 2, DIG = 3, TUMBLE = 4, OUT = 5;

export const T = {
  STEP: 1 / 30,
  ROUND: 240,
  OVERTIME: 20,

  /** Distance of the nests from the middle, by number of nests. The walls stand `rim` metres further out. */
  ring: [18, 18, 17, 19, 21, 24, 27, 30, 32],
  rim: 8,
  mid: { x: 50, z: 50 },

  queen: { speed: 5.7, perAnt: 0.022, slowest: 4.7, turn: 12, r: 0.7, reach: 1.9, tough: 10, guard: 0.4, crown: 3, out: 3, safe: 2, home: 6 },
  swarm: { start: 9, limit: [14, 22, 30, 38], egg: 6, eggLow: 1.4, low: 8, perPoint: 0.25, most: 40, disc: 0.55 },
  /** Loose ants: fly, lie dizzy, belong to the first queen who walks over them, or run back to their owner. */
  loose: { fly: 0.6, dizzy: 2.6, near: 1.8, max: 48, over: 6 },

  pull: { top: 3.6, friction: 0.6, drag: 0.8, ramp: 0.8, swing: 3.2 },
  /** The ring closes on the food every `beat` seconds. Pressing on it multiplies your force for `hold` seconds. */
  heave: { beat: 1.1, hold: 0.45, perfect: 0.09, good: 0.2, factor: [1, 1.1, 1.8, 2.5], ally: 0.25, combo: 0.07, most: 5 },
  /** Grip: 1 is firm, 0 slips off. Dead even costs `rate` per second on both sides. Both nearly at 0: the food tears in two. */
  tug: { rate: 0.17, regain: 0.12, even: 0.1, slip: 1, bump: 0.2, won: 0.25, pot: 0.09, potMax: 2, drop: 2 },

  charge: { wind: 0.22, speed: 8.75, time: 0.8, cool: 3.5, aim: 25, range: 9, front: 1.3, max: 8, tumble: 0.35 },
  crumbs: { perNest: 4, every: 2.4, near: 1.5, perAnt: 0.5, max: 40, spill: 0.5 },
  nest: { r: 3, deliver: 5, guard: 7, guardEvery: 0.9 },
  raid: { near: 5.6, dig: 1.6, share: 0.12, min: 4, max: 15, crown: 1.5, from: 10, again: 10 },
  /** The leader wears the crown after leading for `after` seconds. Knock her out and a sack with `bounty` of her points falls out. */
  crown: { from: 10, after: 2, bounty: 0.1, min: 3 },
  levels: [15, 40, 75],
  cake: { at: 190, share: 0.22, min: 24, weight: 0.75, slice: 0.13 },
  /** Food falls from the sky. `share` pieces per queen at a time: always fewer pieces than queens, that is what makes friends fight. */
  drops: { share: 0.5, every: 3.5, warn: 2.6, squash: 1.4, nest: 9.5, away: 9 },
};
