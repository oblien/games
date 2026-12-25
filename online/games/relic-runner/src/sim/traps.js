// Stones and wraths: what loose masks do to the road, and the rules that keep it fair.
import { HZ, LANE, MASK } from '../config.js';
import { ALL, NEED, laneBit, passes } from './blocks.js';
import { distK, speedK } from './pace.js';
import { plan, poseOf } from './route.js';

/** wrath: needs the big charge of the mask's family instead of the normal one */
export const TRAPS = {
  raise: { need: NEED.solid, half: 0.6 },
  break: { need: NEED.hole, half: 3 },
  log: { need: NEED.low, half: 0.5, all: true, wrath: true },
  beam: { need: NEED.high, half: 0.5, all: true, wrath: true },
  twins: { need: NEED.solid, half: 0.6, twin: true, wrath: true },
  rift: { need: NEED.hole, seconds: 1.25, twin: true, wrath: true },
};
export const KINDS = Object.keys(TRAPS);

/** lane: where the mask hovers. For twin traps this lane stays free */
export function makeTrap(kind, lane, s, k, owner) {
  const def = TRAPS[kind];
  const lanes = def.all ? ALL : def.twin ? ALL & ~laneBit(lane) : laneBit(lane);
  const half = def.half ?? (speedK(k) * def.seconds) / 2;
  const s0 = def.seconds ? s : s - half;
  return { kind, lane, need: def.need, lanes, s0, s1: s0 + 2 * half, k, owner, skip: {} };
}
const clash = (a, b, gap) => a.s0 - gap < b.s1 && a.s1 + gap > b.s0 && a.lanes & b.lanes;

/**
 * Would everybody on the road still have a way through? bodies: live bodies, blocks: everything already there.
 * Everyone gets `react` seconds before the first move, so a trap never needs inhuman hands.
 */
export function fair(trap, bodies, blocks, react = 0.4) {
  const all = [...blocks, trap];
  for (const b of bodies) {
    const s = distK(b.k) + b.d;
    if ((trap.s0 - s) / speedK(b.k) < MASK.minWarn - 0.05) return false;
    const steps = Math.min(26, Math.ceil(((trap.s1 - s) / speedK(b.k)) * 10) + 5);
    const known = plan({ k: b.k, d: b.d, lane: b.lane, pose: poseOf(b) }, blocks, 6);
    // Somebody who must act on an older obstacle right now does so, everybody else first has to see the trap.
    const late = !known || known.move === 0 || known.wait > 18 ? Math.round(react * 10) : 0;
    if (!plan({ k: b.k + late * 6, d: b.d, lane: b.lane, pose: late ? 0 : poseOf(b) }, all, steps - late)) return false;
  }
  return true;
}
/** Find the place for a trap: where the mask is, or up to 12 m further on. null: refused, costs nothing */
export function place(kind, lane, s, k, owner, bodies, blocks) {
  for (let i = 0; i < 5; i++) {
    const trap = makeTrap(kind, lane, s + i * 3, k, owner);
    if (blocks.some((b) => clash(trap, b, 1.5))) continue;
    if (fair(trap, bodies, blocks)) return trap;
  }
  return null;
}
export const laneX = (lane) => lane * LANE;
export { passes };
