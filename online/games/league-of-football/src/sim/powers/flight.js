// FLIGHT effects of a charged shot, played identically by host and clients. Pure. Owner: powers.
import { ELEMENTS } from '../../data/heroes.js';
import { FLIGHTS } from '../../protocol.js';

/**
 * Called for every substep of a free ball that carries a flight effect. `o.ft` = seconds since the kick, advance it here.
 * May change velocity and position. Return true to switch gravity off for this substep.
 */
export function flightStep(o, h, env) {
  o.ft = (o.ft ?? 0) + h;
  const name = FLIGHTS[o.flight], f = ELEMENTS[name]?.flight;
  if (!f) return false;
  if (name === 'volt') {
    // Sideways jinks: +w, -w, +w ... The velocity stays true, only the position moves.
    const v = Math.hypot(o.vx, o.vz) || 1, side = Math.cos((o.ft / f.every) * Math.PI) * ((f.width * Math.PI) / 2 / f.every) * h;
    if (o.ft < 1.1) { o.x += (-o.vz / v) * side; o.z += (o.vx / v) * side; }
  }
  if (name === 'rune') return o.ft < f.time;
  return false;
}
/** Bodies cannot touch a phased ball, and nobody can hold a giant one. */
export const phased = (o) => o.r > 0.4 || (FLIGHTS[o.flight] === 'void' && o.ft >= ELEMENTS.void.flight.from && o.ft < ELEMENTS.void.flight.from + ELEMENTS.void.flight.time);
