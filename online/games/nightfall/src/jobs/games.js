// All solo jobs: the game, the colour of its machine and the key of its last chord (semitones). Owner: jobs.
import { bubbles, crabs, signals, crates, pulse } from './games/tap.js';
import { inky, wires, weld, filter, sort, kelp, scrub, dish, noodles } from './games/drag.js';
import { fill, steam, radio, scan } from './games/hold.js';

/** @type {Record<string, {make:(k:any) => any, look:string, tune:number}>} */
export const GAMES = {
  bubbles: { make: bubbles, look: 'aqua', tune: 0 }, inky: { make: inky, look: 'violet', tune: 3 }, signals: { make: signals, look: 'yellow', tune: 5 },
  radio: { make: radio, look: 'coral', tune: 2 }, wires: { make: wires, look: 'yellow', tune: 0 }, weld: { make: weld, look: 'coral', tune: -2 },
  steam: { make: steam, look: 'coral', tune: -4 }, filter: { make: filter, look: 'aqua', tune: -2 }, crates: { make: crates, look: 'yellow', tune: -5 },
  sort: { make: sort, look: 'aqua', tune: 2 }, fill: { make: fill, look: 'lime', tune: 0 }, pulse: { make: pulse, look: 'coral', tune: 5 },
  scan: { make: scan, look: 'aqua', tune: 7 }, noodles: { make: noodles, look: 'yellow', tune: 3 }, kelp: { make: kelp, look: 'lime', tune: 4 },
  crabs: { make: crabs, look: 'lime', tune: 2 }, scrub: { make: scrub, look: 'violet', tune: 5 }, dish: { make: dish, look: 'violet', tune: 7 },
};
