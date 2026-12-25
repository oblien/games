// Goalkeepers: what they see of a shot, diving, catching, parrying. People and bots use the same body and the same dive. Owner: core.
import { ARENAS } from '../data/arenas.js';
import { ULT, WARDEN } from '../data/tuning.js';
import { ACT, STATUS, point, teamOf } from '../protocol.js';
import { envOf, stepBall } from './ball.js';
import { applyStatus } from './body.js';
import { ballOf, clamp, emit, mainBall, setAct } from './state.js';
import { onImpact } from './powers/index.js';
import { gainUlt } from './play.js';

/** Keepers leave their zone only in golden goal with EMPTY NETS. */
export function holdZone(w, b) {
  if (w.emptyNets) return;
  const a = ARENAS[w.arena], own = b.team === 0 ? 1 : -1, x = a.zone[0] / 2 - 0.4, z = a.halfL - a.zone[1];
  if (Math.abs(b.x) > x) { b.x = clamp(b.x, -x, x); b.vx = 0; }
  if (b.z * own < z) { b.z = own * z; b.vz = 0; }
}
export const inOwnZone = (w, b, o, pad = 0) => { const a = ARENAS[w.arena], own = b.team === 0 ? 1 : -1; return Math.abs(o.x) < a.zone[0] / 2 + pad && o.z * own > a.halfL - a.zone[1] - pad; };

const probe = {};
/**
 * When and where a free ball crosses z = plane. Flies a copy, so walls, curve and flight effects count. Pure, used by host and client.
 * @returns {{t:number,x:number,y:number}|null} reused object, null when it never gets there within `most` seconds
 */
export function crossing(ball, plane, env, most = 1.4) {
  if ((plane - ball.z) * ball.vz <= 0 || Math.abs(ball.vz) < 1.5) return null;
  const p = probe, dt = 1 / 30;
  p.x = ball.x; p.y = ball.y; p.z = ball.z; p.vx = ball.vx; p.vy = ball.vy; p.vz = ball.vz; p.spin = ball.spin; p.r = ball.r; p.flight = ball.flight; p.ft = ball.ft; p.inNet = 0;
  for (let t = 0; t < most; t += dt) {
    const x = p.x, y = p.y, z = p.z;
    stepBall(p, dt, env);
    if ((plane - p.z) * (plane - z) <= 0) { const k = clamp((plane - z) / (p.z - z || 1e-6), 0, 1); seen.t = t + k * dt; seen.x = x + (p.x - x) * k; seen.y = y + (p.y - y) * k; return seen; }
    if (p.vz * ball.vz <= 0) return null;
  }
  return null;
}
const seen = { t: 0, x: 0, y: 0 };

/**
 * A Warden whose stick rests drifts towards the right side of a dangerous shot. A hint for beginners, never enough to save it alone.
 * Pure, the client predicts with it. k: { x, z, team }, goal: { w, x }. @returns {number} sideways stick -1..1
 */
export function leanOf(k, ball, goal, env) {
  const own = k.team === 0 ? 1 : -1;
  if (!ball || ball.owner >= 0 || ball.vz * own < 6) return 0;
  const c = crossing(ball, k.z, env, WARDEN.leanTime);
  if (!c || Math.abs(c.x - goal.x) > goal.w / 2 + 0.8 || Math.abs(c.x - k.x) < 0.3) return 0;
  return Math.sign(c.x - k.x) * WARDEN.lean;
}

/** SHOOT without the ball. yaw null: towards the stick, or to the side of the shot when the stick rests. */
export function dive(w, b, yaw) {
  if (b.dash || w.time < b.tackleAt || ballOf(w, b) || b.y > 0.3) return false;
  let a = yaw;
  if (a == null && Math.hypot(b.intent.x, b.intent.z) > 0.15) a = Math.atan2(b.intent.x, b.intent.z);
  if (a == null) { const o = mainBall(w), c = o && crossing(o, b.z, envOf(w)); a = Math.atan2(Math.sign((c ? c.x : o?.x ?? 0) - b.x) || 1, 0); }
  const x = Math.sin(a), z = Math.cos(a), length = WARDEN.diveLength * (b.diveLength ?? 1);
  b.tackleAt = w.time + (WARDEN.diveTime + WARDEN.recover) * 1000;
  b.dash = { x, z, speed: length / WARDEN.diveTime, until: w.time + WARDEN.diveTime * 1000, kind: 'dive' };
  // Left and right as the keeper sees it, looking up the pitch.
  const right = (b.team === 0 ? -1 : 1) * x > 0;
  setAct(w, b, right ? ACT.diveL : ACT.diveR, WARDEN.diveTime + WARDEN.recover);
  return true;
}
/** The ball ends in his hands: charge, fuse and shot are gone. */
export function holdBall(w, b, ball) {
  ball.owner = b.slot; ball.last = b.slot; ball.pass = null; ball.shot = null; ball.was = null; ball.flight = 0;
  ball.charge = 0; ball.els = []; ball.chain = []; ball.fuseAt = 0; ball.vx = ball.vy = ball.vz = ball.spin = 0;
  b.hands = true; b.dash = null; b.loadAt = 0; b.holdUntil = w.time + WARDEN.hold * 1000; b.graceUntil = b.holdUntil; b.bot.throwAt = 0;
}
/** A free ball meets this keeper's hands. @returns {boolean} true when he touched it */
export function keeperTouch(w, b, ball) {
  if (b.status !== STATUS.none || w.time < b.retrapAt) return false;
  const shot = ball.shot, mine = ball.last >= 0 && teamOf(ball.last) === b.team, big = b.mittsUntil > w.time ? WARDEN.mitts.reach : 1;
  // A pass between two friends flies through his box, not into his arms.
  if (mine && ball.pass && ball.pass.to >= 0 && ball.pass.to !== b.slot && w.time - ball.pass.at < 900) return false;
  const diving = b.dash?.kind === 'dive';
  // Arms stretch along the dive, otherwise they stay close to the body.
  const ax = diving ? b.dash.x : 0, az = diving ? b.dash.z : 0, along = clamp((ball.x - b.x) * ax + (ball.z - b.z) * az, 0, WARDEN.reach * big);
  const dx = ball.x - (b.x + ax * along), dz = ball.z - (b.z + az * along), d = Math.hypot(dx, dz);
  const top = b.y + (diving ? WARDEN.diveTop : WARDEN.stand) * (big > 1 ? 1.25 : 1);
  if (d > (diving ? 0.5 : WARDEN.bodyReach) * big + ball.r || ball.y > top) return false;
  const speed = Math.hypot(ball.vx, ball.vy, ball.vz), charge = shot?.charge ?? 0;
  b.stats.touches++;
  const soft = (big > 1 ? charge < 3 : charge < 2) && speed < WARDEN.catchSpeed * (diving ? 0.9 : 1);
  if (shot && !mine) {
    b.stats.saves++; b.stats.blocks++; b.stats.points += 40;
    gainUlt(w, b, ULT.save); gainUlt(w, w.bodies[shot.by], ULT.shot);
    emit(w, 'save', { s: b.slot, catch: soft, p: point(ball), by: shot.by });
  }
  if (soft) {
    holdBall(w, b, ball);
    setAct(w, b, ACT.catch, 0.4);
    if (!shot || mine) emit(w, 'trap', { s: b.slot, from: -1, plus: 0, c: 0, why: 'loose', el: 0 });
    return true;
  }
  onImpact(w, ball, b);
  const out = b.team === 0 ? -1 : 1, side = Math.sign(ball.x - w.goal.x || dx || 1);
  if (charge >= 3) applyStatus(w, b, 'knocked', 1.3, { force: true, by: shot.by, push: { x: ball.vx * 0.5, z: ball.vz * 0.6 }, up: 3 });
  const keep = charge >= 3 ? 0.55 : 0.36;
  // A Flux shot often tears through the hands, everything else is pushed wide, away from the feet in front of the goal.
  if (charge >= 3 && w.rng.chance(WARDEN.tear)) { ball.vx *= 0.8; ball.vz *= 0.8; } else { ball.vx = side * (speed * keep + 1.5) + w.rng.range(-1, 1); ball.vz = out * speed * keep * 0.45; ball.vy = 2.4 + speed * 0.1; }
  ball.was = shot && !mine ? { ...shot, until: w.time + 2500 } : null;
  ball.last = b.slot; ball.pass = null; ball.shot = null; ball.flight = 0; ball.looseAt = w.time;
  b.retrapAt = w.time + 350;
  return true;
}
