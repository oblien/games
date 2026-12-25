// What a charged shot does on the way (host part of FLIGHT) and where it hits (IMPACT). Owner: powers.
import { ARENAS } from '../../data/arenas.js';
import { ELEMENTS, heroOf } from '../../data/heroes.js';
import { BALL, PLAY } from '../../data/tuning.js';
import { FLIGHTS, STATUS, ZONE, attackZ, elementId, point, round2, teamOf, yawOf } from '../../protocol.js';
import { inZone } from '../body.js';
import { addBall, clamp, emit, newBall } from '../state.js';
import { applyStatus, boom, foesIn, ready, secondsFor, tossUp } from './common.js';
import { addZone, zoneById } from './zones.js';

/** The kick event was written before the kick was changed: correct it, so guests fly the right ball at once. */
function retell(w, ball, more = {}) {
  const e = w.events.findLast((x) => x[0] === 'kick' && x[1].n === ball.kick);
  if (e) Object.assign(e[1], { v: [round2(ball.vx), round2(ball.vy), round2(ball.vz)], f: ball.flight }, more);
}
/** Same corner, same height, another speed. `straight` = seconds without gravity. */
function reshape(w, ball, b, speed, straight = 0) {
  const v = Math.hypot(ball.vx, ball.vz) || 1, dx = ball.vx / v, dz = ball.vz / v, line = attackZ(b.team) * ARENAS[w.arena].halfL;
  const dist = clamp(Math.abs(line - ball.z) / Math.max(0.35, Math.abs(dz)), 2, 34), g = BALL.gravity * w.env.gravity, t0 = dist / v, t = dist / speed, fall = Math.max(0, t - straight);
  const height = Math.max(0.3, ball.y + ball.vy * t0 - 0.5 * g * t0 * t0);
  ball.vx = dx * speed; ball.vz = dz * speed; ball.vy = clamp((height - ball.y + 0.5 * g * fall * fall) / t, -9, 7);
}
const SHOTS = new Set(['shot', 'volley', 'header', 'punt']);

/** Every kick, after the ball got its velocity. ball.shot is set for shots. */
export function onKick(w, ball, b, kind) {
  const shot = ball.shot;
  ball.strip = null;
  if (!shot || !SHOTS.has(kind)) return;
  const speed = Math.hypot(ball.vx, ball.vz), more = {};
  let changed = false;
  if (b.boosts.includes('banana')) {
    // BANANA BOOTS: bends twice as much, but never leaves the boot quite straight.
    const a = (w.rng.sign() * 2 * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a), x = ball.vx;
    ball.vx = x * c + ball.vz * s; ball.vz = ball.vz * c - x * s;
    changed = true;
  }
  if (b.thunder?.shot && !b.keeper) {
    b.thunder.shot = false; shot.thunder = true; more.th = true;
    reshape(w, ball, b, heroOf('zane').ult.shot);
    changed = true;
  } else if (FLIGHTS[ball.flight] === 'rune') {
    const f = ELEMENTS.rune.flight;
    reshape(w, ball, b, Math.min(BALL.maxSpeed, speed * f.speed), f.time);
    changed = true;
  }
  if (FLIGHTS[ball.flight] === 'boom') split(w, ball, b);
  shot.kmh = Math.round(Math.hypot(ball.vx, ball.vz) * 3.6);
  if (changed) retell(w, ball, more);
}
/** SPLIT: two fakes fan out beside the real ball. */
function split(w, ball, b) {
  const f = ELEMENTS.boom.flight, a = (f.spread * Math.PI) / 180;
  for (const side of [-1, 1]) {
    if (w.balls.length >= 7) return;
    const s = Math.sin(a * side), c = Math.cos(a * side), o = addBall(w, newBall(w, ball.x, ball.y, ball.z, true));
    Object.assign(o, { vx: ball.vx * c + ball.vz * s, vz: ball.vz * c - ball.vx * s, vy: ball.vy, team: b.team, by: b.slot, zap: 0, until: w.time + f.time * 1000, last: b.slot, els: [...ball.shot.els], shot: { ...ball.shot, impact: null, spent: true }, kick: ball.kick, looseAt: w.time });
  }
}
/** Host side of flights that touch the world: ice strips, cannonballs, big bends. */
export function stepFlights(w, dt) {
  for (const ball of w.balls) {
    if (ball.fake) continue;
    if (ball.cannon) burst(w, ball);
    const name = ball.owner < 0 && ball.shot && !ball.inNet ? FLIGHTS[ball.flight] : null;
    if (name === 'frost' && Math.hypot(ball.vx, ball.vz) > 7) strip(w, ball); else ball.strip = null;
    if (name === 'gale') bend(w, ball, dt);
  }
}
/** BLACK ICE: strips under the path that grow with the ball. A bent shot is made of several straight pieces. */
function strip(w, ball) {
  const f = ELEMENTS.frost.flight, s = ball.strip;
  let zone = s && zoneById(w, s.id);
  if (zone) {
    const dx = ball.x - s.x, dz = ball.z - s.z, long = Math.hypot(dx, dz);
    if (long > 0.2) {
      const nx = dx / long, nz = dz / long, v = Math.hypot(ball.vx, ball.vz) || 1, turned = Math.abs(nx * ball.vz - nz * ball.vx) / v;
      Object.assign(zone, { x: s.x + dx / 2, z: s.z + dz / 2, d: long / 2, yaw: yawOf(dx, dz), until: w.time + f.time * 1000 });
      if (long > 9 || (turned > 0.12 && long > 2.5)) zone = null;
    }
  }
  if (zone) return;
  const made = addZone(w, { type: ZONE.iceLane, team: teamOf(ball.shot.by), x: ball.x, z: ball.z, yaw: yawOf(ball.vx, ball.vz), r: f.width / 2, d: 0.1, seconds: f.time, by: ball.shot.by });
  ball.strip = { id: made.id, x: ball.x, z: ball.z };
}
/** BIG BEND: steering pulls 2.2 times as hard and for longer. The normal share is applied by play.js. */
function bend(w, ball, dt) {
  const b = w.bodies[ball.shot.by], f = ELEMENTS.gale.flight, age = (w.time - ball.shot.at) / 1000;
  if (!b || age > f.time) return;
  const v = Math.hypot(ball.vx, ball.vz) || 1, px = -ball.vz / v, pz = ball.vx / v, side = b.intent.x * px + b.intent.z * pz;
  const pull = PLAY.aftertouch * b.mods.aftertouch * (f.bend * (1 - age / f.time) - Math.max(0, 1 - age / PLAY.aftertouchTime)) * side * dt;
  ball.vx += px * pull; ball.vz += pz * pull;
}
/** CANNONBALL: the blocker is on the floor, the shot goes on. */
function burst(w, ball) {
  const c = ball.cannon, keep = ELEMENTS.quake.flight.keep, o = w.bodies[c.hit];
  ball.cannon = null;
  if (ball.owner >= 0) return;
  Object.assign(ball, { vx: c.vx * keep, vy: Math.max(c.vy, 1), vz: c.vz * keep, shot: c.shot, flight: c.flight, was: null, last: c.shot.by });
  ball.x += ball.vx * 0.05; ball.z += ball.vz * 0.05;
  if (o) o.retrapAt = w.time + 700;
}

/** p = numbers from data/heroes.js. Returns the slots that were hit. */
const IMPACTS = {
  frost: (w, at, s, p) => foesIn(w, teamOf(s.by), at.x, at.z, p.radius).filter(({ o }) => ready(o) && o.y < 1.2 && applyStatus(w, o, 'frozen', secondsFor(o, p.freeze), { by: s.by })),
  void: (w, at, s, p) => foesIn(w, teamOf(s.by), at.x, at.z, p.radius).filter(({ o, d }) => ready(o) && applyStatus(w, o, 'lifted', secondsFor(o, p.lift), { by: s.by, up: tossUp(w, o, 1.7), push: { x: ((at.x - o.x) / (d || 1)) * Math.min(9, d * 1.5), z: ((at.z - o.z) / (d || 1)) * Math.min(9, d * 1.5) } })),
  volt: (w, at, s, p) => foesIn(w, teamOf(s.by), at.x, at.z, p.radius).filter(({ o }) => ready(o) && !o.phased).slice(0, p.targets).filter(({ o }) => applyStatus(w, o, 'zapped', secondsFor(o, p.zap), { by: s.by })),
  quake: (w, at, s, p) => foesIn(w, teamOf(s.by), at.x, at.z, p.radius).filter(({ o }) => ready(o) && o.y < 0.6 && applyStatus(w, o, 'lifted', secondsFor(o, p.lift), { by: s.by, up: tossUp(w, o, o.keeper ? 1 : 2.2) })),
  boom: (w, at, s, p) => foesIn(w, teamOf(s.by), at.x, at.z, p.radius).filter(({ o, d }) => ready(o) && applyStatus(w, o, 'knocked', secondsFor(o, 0.8), { by: s.by, up: 4, push: { x: ((o.x - at.x) / (d || 1)) * p.push, z: ((o.z - at.z) / (d || 1)) * p.push } })),
  gale: (w, at, s, p) => foesIn(w, teamOf(s.by), at.x, at.z, p.radius).filter(({ o }) => ready(o) && applyStatus(w, o, 'lifted', secondsFor(o, p.lift), { by: s.by, up: tossUp(w, o, o.keeper ? 1.2 : p.height) })),
};
/**
 * A shot hit something: a body (o), a wall or post (null), or the back of the net. Runs the IMPACT of ball.shot.impact once per shot.
 * Event: impact { el: element of the IMPACT, p, s: shooter, fl: element of the FLIGHT or null, from: slot of the last passer or -1, hit: [slots] }
 */
export function onImpact(w, ball, o) {
  const s = ball.shot;
  if (!s) return;
  if (s.thunder && o?.keeper && o.team !== teamOf(s.by)) { s.thunder = false; applyStatus(w, o, 'zapped', heroOf('zane').ult.zap, { force: true, by: s.by }); boom(w, 'zap', o, s.by, { hit: o.slot }); }
  if (s.flight === 'quake' && o && !o.keeper && teamOf(s.by) !== o.team && !ball.cannon) {
    ball.cannon = { vx: ball.vx, vy: ball.vy, vz: ball.vz, shot: s, flight: ball.flight, hit: o.slot };
    applyStatus(w, o, 'knocked', 0.9, { by: s.by, push: { x: ball.vx * 0.35, z: ball.vz * 0.35 }, up: 3 });
    return; // it hits the wall, the Warden or the net later
  }
  if (!s.impact || s.spent) return;
  s.spent = true;
  const wall = !o && w.zones.find((z) => z.type === ZONE.rampart && inZone(z, ball.x, ball.z, ball.r + 0.5));
  if (wall) { w.zones = w.zones.filter((z) => z !== wall); boom(w, 'rubble', [wall.x, 1, wall.z], s.by, { a: round2(wall.yaw) }); }
  const hit = IMPACTS[s.impact]?.(w, ball, s, ELEMENTS[s.impact].impact) ?? [];
  emit(w, 'impact', { el: s.impact, p: point(ball), s: s.by, fl: s.flight ?? null, from: s.from ?? -1, hit: hit.map(({ o: x }) => x.slot) });
}
export { STATUS, elementId };
