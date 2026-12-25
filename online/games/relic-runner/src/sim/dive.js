// The dive as a pure function of the clock. The host, the diver, the runner and everybody who watches compute the same path
// from five numbers and the list of lane changes, so nothing about it has to travel twice.
import { BODY, DIVE, HZ, LANE, MASK, ticks } from '../config.js';

export const WINDUP = ticks(DIVE.windup), COMMIT = ticks(DIVE.commit);

/** k: start tick, from: metres in front of the pace line, first: offset of the first runner in line, x: where the mask is */
export function makeDive({ k, from, first, x, lane, gold = false }) {
  return { k, from, u: (from - first) / DIVE.flight, x, lanes: [[k, lane]], gold, near: {} };
}
/** Where a mask stands. A golden one covers two lanes: left pair or right pair */
export const spotOf = (lane, gold) => (gold ? (lane < 0 ? -LANE / 2 : LANE / 2) : lane * LANE);
/** Metres in front of the pace line at tick k. Before the flight the mask rears back a little */
export function diveOffset(d, k) {
  const t = (k - d.k) / HZ;
  if (t < DIVE.windup) return d.from + 2.2 * Math.sin((Math.PI * t) / DIVE.windup) * (1 - t / DIVE.windup);
  return d.from - d.u * (t - DIVE.windup);
}
/** Sideways position at tick k, from the list of lane changes */
export function diveX(d, k) {
  let x = d.x;
  for (let i = 0; i < d.lanes.length; i++) {
    const [k0, lane] = d.lanes[i], end = Math.min(k, d.lanes[i + 1]?.[0] ?? k), to = spotOf(lane, d.gold);
    if (end <= k0) break;
    x = to + (x - to) * Math.exp((-MASK.steer * (end - k0)) / HZ);
  }
  return x;
}
export function laneAt(d, k) {
  let lane = d.lanes[0][1];
  for (const [at, l] of d.lanes) if (at <= k) lane = l;
  return lane;
}
/** Bit mask of the lanes it threatens */
export const threat = (lane, gold) => (gold ? (lane < 0 ? 3 : 6) : 1 << (lane + 1));
/** The tick in which the mask meets a runner with this offset */
export const contactAt = (d, offset) => d.k + WINDUP + Math.round(((d.from - offset) / d.u) * HZ);
/** First contact that has not happened yet, for the end of steering. offsets: of all runners who can be hit */
export function nextContact(d, k, offsets) {
  let best = Infinity;
  for (const o of offsets) {
    const at = contactAt(d, o);
    if (at > k && at < best) best = at;
  }
  return best;
}
export const canSteer = (d, k, offsets) => nextContact(d, k, offsets) - k >= COMMIT;
export const halfOf = (d) => (d.gold ? DIVE.goldHalf : DIVE.half);
/** The mask has passed everybody and flies home */
export const divePast = (d, k) => k > d.k + WINDUP && diveOffset(d, k) < BODY.back - 4;
export const diveEnd = (d) => contactAt(d, BODY.back - 4) + ticks(DIVE.home);
