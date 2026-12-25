// The pace line: how fast the pack runs and how far it is. A pure function of time, so every device agrees without a message.
import { RUN, MASK, HZ } from '../config.js';

const slope = (RUN.v1 - RUN.v0) / RUN.finale;
const d1 = RUN.v0 * RUN.finale + (slope * RUN.finale * RUN.finale) / 2;
const rise = (RUN.v2 - RUN.v1) / RUN.ramp;
const d2 = d1 + RUN.v1 * RUN.ramp + (rise * RUN.ramp * RUN.ramp) / 2;

/** m/s, t in seconds since the first step */
export function speedAt(t) {
  if (t <= 0) return RUN.v0;
  if (t < RUN.finale) return RUN.v0 + slope * t;
  const u = t - RUN.finale;
  return u < RUN.ramp ? RUN.v1 + rise * u : RUN.v2;
}
/** Road metre of the pace line */
export function distAt(t) {
  if (t <= 0) return RUN.v0 * t;
  if (t < RUN.finale) return RUN.v0 * t + (slope * t * t) / 2;
  const u = t - RUN.finale;
  return u < RUN.ramp ? d1 + RUN.v1 * u + (rise * u * u) / 2 : d2 + RUN.v2 * (u - RUN.ramp);
}
export const speedK = (k) => speedAt(k / HZ);
export const distK = (k) => distAt(k / HZ);
export const GATE = distAt(RUN.length);

/** Where the loose masks fly. `squeeze` shortens the lead while the temple gets impatient. */
export const leadAt = (t, lead = MASK.lead) => MASK.extra + lead * speedAt(t);
