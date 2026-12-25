// Small helpers shared by skills, ultimates, impacts and cards. Owner: powers.
import { STATUS, point, teamOf } from '../../protocol.js';
import { MOVE } from '../../data/tuning.js';
import { applyStatus } from '../body.js';
import { emit } from '../state.js';

/** Goalkeepers shake off magic faster, otherwise every ultimate near a goal would be a free goal. */
export const KEEPER_SHARE = 0.5;
export const secondsFor = (o, seconds) => (o.keeper ? seconds * KEEPER_SHARE : seconds);

/** Everybody of the other team inside a circle, nearest first. `team` = the team that uses the power. */
export function foesIn(w, team, x, z, radius, keepers = true) {
  const list = [];
  for (const o of w.bodies) {
    if (!o || o.team === team || (!keepers && o.keeper)) continue;
    const d = Math.hypot(o.x - x, o.z - z);
    if (d <= radius) list.push({ o, d });
  }
  return list.sort((a, b) => a.d - b.d);
}
export const ready = (o) => o.status === STATUS.none;
/** Upward speed for a body that shall reach `height`, before applyStatus divides by the weight. */
export const tossUp = (w, o, height) => Math.sqrt(2 * MOVE.gravity * w.env.gravity * height) * Math.sqrt(o.mods?.weight ?? 1);

/** Throw into the air without taking the controls away: pads, whirls and vents. A volley up there is a SLAM DUNK. */
export function launchBody(w, o, height, how) {
  o.vy = Math.sqrt(2 * MOVE.gravity * w.env.gravity * height);
  o.y = Math.max(o.y, 0.02);
  o.liftedBy = how; o.liftedAt = w.time;
}
/** Give the ball away in a direction, with charge and fuse. */
export function freeBall(w, ball, vx, vy, vz) {
  const from = w.bodies[ball.owner];
  ball.owner = -1; ball.vx = vx; ball.vy = vy; ball.vz = vz; ball.spin = 0;
  ball.pass = null; ball.shot = null; ball.flight = 0; ball.looseAt = w.time; ball.inNet = 0;
  if (from) from.retrapAt = Math.max(from.retrapAt, w.time + 450);
}
/** Free effects of this package. `k` is known to src/view/fx, everybody else may ignore it. */
export const boom = (w, k, at, s = -1, more = {}) => emit(w, 'boom', { k, p: Array.isArray(at) ? at : point(at), s, ...more });
export const shotBy = (w, ball) => (ball.last >= 0 ? teamOf(ball.last) : -1);
export { applyStatus };
