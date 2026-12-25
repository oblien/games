// The modes. A mode changes rules and adds a little logic, the world stays the same.
// { id, rules, length(people, opts) seconds, start(w), step(w, dt), price?(w, by, who) points for an unzip, onUnzip?(w, by, who),
//   status(w) -> public JSON, secret(w, p) -> private JSON for one person }
import { heist } from './heist.js';
import { inspector } from './inspector.js';
import { contract } from './contract.js';

export const MODES = { heist, inspector, contract };
/** What a mode or a twist may change. */
export const RULES = {
  bite: true, // suits can bite
  jelly: true, // royal jelly near the end
  tingle: 1, // factor for the radius, 0 is off
  sleepy: 0.03, // share of real ants that are late for the drum
  gap: 1, // time between drums, factor
  day: ['hush', 'bow', 'dark', 'hush', 'bow'],
  pay: 1, // factor for stolen sugar
  thinTo: 0.45, // share of the ants left at the end
  sight: 1, // factor for how far one can see: the view and the bots read it
  sock: 0, // seconds a striped sock shows on a new suit after a theft
};
