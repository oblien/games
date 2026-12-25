// What a clerk's feet need to know: speed, grip, walls. The host, the bots and the player's own page (client/self.js) ask the same function,
// so a prediction and the truth stay together. W is the Sim or client/model.js, both use the same field names.
import { FX, HOLD } from '../protocol.js';
import { SPILLS, THING, massOf } from '../data/goods.js';
import { TUNE } from '../data/tune.js';
import { walkSpeed } from './body.js';
import { onIce } from './layout.js';

const NAMES = { FX, HOLD, THING };
/** The spill under a point, or undefined. kind: 'slippery' | 'sticky' */
export function spillAt(W, x, z, kind, shrink = 0.9) {
  for (const s of W.spills) if ((!kind || SPILLS[s.k]?.kind === kind) && Math.hypot(s.x - x, s.z - z) < s.r * shrink) return s;
  return undefined;
}
/** Does this clerk mind their step? A mop in the hands or a janitor's apron. */
export const sure = (c, mod) => !!mod.noSlip || c.hold?.k === THING.MOP;

/** Holding on: GRAB pressed, empty hands, a shelf or a counter within reach. For the ferry. */
export const holdsOn = (c, solids, grab) => !!grab && !c.hold && solids.some((s) => s.h > 0.6 && c.x > s.x0 - 0.85 && c.x < s.x1 + 0.85 && c.z > s.z0 - 0.85 && c.z < s.z1 + 0.85);

/** Options for stepFeet in body.js. lunge: seconds left. grab: the button is held */
export function feet(W, c, layout, solids, mod, lunge = 0, grab = false) {
  const k = c.hold?.k, deck = W.env?.deck ?? 0;
  return {
    speed: walkSpeed(c, mod, NAMES), mass: k === undefined ? 0 : k < 24 ? massOf(k) : k === HOLD.CART ? 0.6 : 1,
    ice: onIce(layout, c.x, c.z), slick: !sure(c, mod) && !!spillAt(W, c.x, c.z, 'slippery'), pull: Math.abs(deck) > 0.12 && !holdsOn(c, solids, grab) ? deck * TUNE.walk.deck : 0, cart: k === HOLD.CART,
    lunge, solids, w: layout.w, d: layout.d, face: null,
  };
}
