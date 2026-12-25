// Everything a body can run into, as plain boxes on the road, and the one function that decides about a hit.
// Host, wearer and bots all use passes(). No raycasts, no meshes.
import { LANE } from '../config.js';

/** What a block asks from a body. */
export const NEED = {
  solid: 0, // nobody passes: change lane
  low: 1, // jump over it
  high: 2, // slide under it
  hole: 3, // no floor: be in the air
};
export const ACT = { run: 0, jump: 1, slide: 2, stumble: 3, fall: 4 };

const HALF = [0.95, 0.95, 0.95, 0.8]; // how far from the lane centre a block reaches, by need
export const BODY_HALF = 0.3; // half length of a body along the road

/** Does the block cover this x? lanes is a bit mask: 1 left, 2 middle, 4 right */
export function covers(block, x) {
  const half = HALF[block.need];
  for (let l = -1; l <= 1; l++) if (block.lanes & (1 << (l + 1)) && Math.abs(x - l * LANE) < half) return true;
  return false;
}
/** true: the body gets through at this moment */
export function passes(block, b, s) {
  if (s + BODY_HALF < block.s0 || s - BODY_HALF > block.s1) return true;
  if (!covers(block, b.x)) return true;
  if (block.need === NEED.solid) return b.y > 2.4;
  if (block.need === NEED.low) return b.y > 0.8;
  if (block.need === NEED.high) return b.act === ACT.slide && b.y < 0.1;
  return b.y > 0.02 || s < block.s0 + 0.3 || s > block.s1 - 0.3;
}
export const laneBit = (l) => 1 << (l + 1);
export const ALL = 7;
