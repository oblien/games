// The six ultimates and GIANT MITTS. The marker lies on the grass during the wind-up, whoever leaves it in time is safe. Owner: powers.
import { ARENAS } from '../../data/arenas.js';
import { heroOf } from '../../data/heroes.js';
import { BALL } from '../../data/tuning.js';
import { ACT, STATUS, ZONE, attackZ, point, teamOf, yawOf } from '../../protocol.js';
import { inZone, keepInside } from '../body.js';
import { gainUlt } from '../play.js';
import { ballOf, clamp, emit, setAct } from '../state.js';
import { applyStatus, boom, foesIn, freeBall, launchBody, ready, secondsFor, tossUp } from './common.js';
import { rob } from './skills.js';
import { addZone, landing } from './zones.js';

/** What happens when the wind-up is over. c = b.casting: { at, yaw, d, x, z } with the point that was marked on the grass. */
export const ULTS = {
  kira(w, b, p) {
    const frozen = [];
    for (const { o } of foesIn(w, b.team, b.x, b.z, p.radius)) {
      if (o.y > 0.6 || o.phased || o.status === STATUS.frozen) continue;
      const own = ballOf(w, o);
      if (applyStatus(w, o, 'frozen', secondsFor(o, p.freeze), { by: b.slot })) { frozen.push(o.slot); if (own) own.robbed = o.slot; }
    }
    const ball = w.balls.find((o) => !o.fake && o.owner < 0 && o.r < 0.5 && Math.hypot(o.x - b.x, o.z - b.z) < p.radius);
    if (ball && !ballOf(w, b)) { ball.owner = b.slot; ball.last = b.slot; ball.pass = ball.shot = null; ball.flight = 0; ball.spin = 0; b.graceUntil = w.time + 900; }
    addZone(w, { type: ZONE.iceFloor, team: b.team, x: b.x, z: b.z, r: p.radius, seconds: p.floorTime, by: b.slot });
    boom(w, 'cryo', b, b.slot, { hit: frozen });
  },
  nova(w, b, p, c) {
    addZone(w, { type: ZONE.singularity, team: b.team, x: c.x, z: c.z, r: p.radius, seconds: p.pull, by: b.slot });
  },
  zane(w, b, p) {
    const until = w.time + p.time * 1000;
    b.thunder = { until, shot: true };
    b.buffs = b.buffs.filter((x) => x.id !== 'thunder');
    b.buffs.push({ id: 'thunder', until, mods: { spd: p.speed } });
    b.immuneUntil = Math.max(b.immuneUntil, until);
    boom(w, 'thunder', b, b.slot);
  },
  brax(w, b, p) {
    addZone(w, { type: ZONE.quakeRing, team: b.team, x: b.x, z: b.z, r: p.radius, seconds: p.radius / p.speed, by: b.slot });
    boom(w, 'slam', b, b.slot);
  },
  pip(w, b, p) {
    const ball = w.balls.find((o) => !o.fake);
    if (!ball) return;
    b.giant = { until: w.time + p.time * 1000, ball: ball.id, flat: 0, flatAt: 0 };
    if (ball.owner >= 0) freeBall(w, ball, Math.sin(b.yaw) * 5, 3, Math.cos(b.yaw) * 5);
    ball.big = { until: b.giant.until, team: b.team, by: b.slot };
    boom(w, 'grow', ball, b.slot);
  },
  ayla(w, b, p) {
    addZone(w, { type: ZONE.hurricane, team: b.team, x: 0, z: 0, yaw: yawOf(0, attackZ(b.team)), r: 15, seconds: p.time, by: b.slot });
    boom(w, 'gust', b, b.slot);
  },
  warden(w, b, p) {
    b.mittsUntil = w.time + p.time * 1000;
    b.buffs = b.buffs.filter((x) => x.id !== 'mitts');
    b.buffs.push({ id: 'mitts', until: b.mittsUntil, mods: {} });
    addZone(w, { type: ZONE.mitts, team: b.team, x: b.x, z: b.z, r: 1.25, seconds: p.time, by: b.slot });
    boom(w, 'mitts', b, b.slot);
  },
};

export function stepUlts(w, b) {
  if (b.casting) {
    const c = b.casting;
    if (!ready(b)) {
      // Interrupted: more than half of the charge comes back.
      b.casting = null; b.ult = Math.max(b.ult, 60);
      boom(w, 'fizzle', b, b.slot);
    } else if (w.time >= c.at) { b.casting = null; ULTS[b.hero]?.(w, b, heroOf(b.hero).ult, c); }
  }
  if (b.thunder && w.time >= b.thunder.until) b.thunder = null;
}

/** Zones that do something every step. Ice only changes the grip, body.js reads it. */
export function stepZones(w, dt) {
  const wind = [0, 0];
  for (const z of [...w.zones]) {
    if (z.type === ZONE.singularity) hole(w, z, dt);
    else if (z.type === ZONE.quakeRing) ring(w, z, dt);
    else if (z.type === ZONE.updraft) whirl(w, z);
    else if (z.type === ZONE.hurricane) { wind[1] += attackZ(z.team) * heroOf('ayla').ult.ballAir; blow(w, z, dt); }
    else if (z.type === ZONE.rampart) wall(w, z);
    else if (z.type === ZONE.mitts) { const b = w.bodies[z.by]; if (b) { z.x = b.x; z.z = b.z; } }
  }
  w.env.wind = wind;
  w.zones = w.zones.filter((z) => z.until > w.time);
}
/** VOID SINGULARITY. Pulls rivals and the free ball, tears the ball from a carrier near the middle, then spits everything out. */
function hole(w, z, dt) {
  const p = heroOf('nova').ult, over = w.time >= z.until, age = (w.time - z.at) / 1000;
  for (const { o, d } of foesIn(w, z.team, z.x, z.z, z.r, false)) {
    if (o.phased || o.dash?.kind === 'slide') continue;
    const nx = d > 0.01 ? (z.x - o.x) / d : 0, nz = d > 0.01 ? (z.z - o.z) / d : 0, ball = ballOf(w, o);
    if (over) {
      if (d > 5.5) continue;
      const speed = p.throwOut * (1 - (0.45 * d) / 5.5);
      applyStatus(w, o, 'knocked', 0.9, { by: z.by, push: { x: -nx * speed || speed, z: -nz * speed }, up: 4.5 });
      continue;
    }
    if (w.time < o.immuneUntil) continue;
    // In the air the pull is weak: a Flux Leap gets you out.
    const pull = (3.8 + 5.4 * (1 - d / z.r)) * Math.min(1, age / 0.25) * (o.y > 0.4 ? 0.3 : 1) / Math.sqrt(o.mods?.weight ?? 1);
    if (d > 0.8) { const go = Math.min(d - 0.7, pull * dt), side = go * 0.35; o.x += nx * go - nz * side; o.z += nz * go + nx * side; keepInside(o, ARENAS[w.arena], 0.42, false); }
    if (ball && d < 2.4) { const by = w.bodies[z.by]; if (by) rob(w, by, o, ball); freeBall(w, ball, 0, 2.5, 0); o.retrapAt = w.time + 900; }
  }
  const nova = w.bodies[z.by];
  for (const o of w.balls) {
    if (o.fake || o.owner >= 0) continue;
    const dx = z.x - o.x, dz = z.z - o.z, d = Math.hypot(dx, dz);
    if (d > z.r) continue;
    if (over) {
      if (!nova || nova.team !== z.team) continue;
      // Straight to her feet, for a third of a second nobody can touch it.
      const tx = nova.x + nova.vx * 0.4 - o.x, tz = nova.z + nova.vz * 0.4 - o.z, far = Math.hypot(tx, tz) || 0.01, speed = clamp(far / 0.5, 5, 20), t = far / speed;
      freeBall(w, o, (tx / far) * speed, clamp((0.4 - o.y) / t + 0.5 * BALL.gravity * t, -4, 5), (tz / far) * speed);
      o.last = nova.slot; o.flight = 2; o.ft = 0.25;
      nova.retrapAt = 0;
      w.horizon = { at: w.time, by: nova.slot };
      continue;
    }
    if (o.r > 0.5) continue;
    if (o.shot && Math.hypot(o.vx, o.vz) < 9) { o.shot = null; o.flight = 0; }
    const f = 1 / Math.max(0.6, d), brake = Math.exp(-(d < 3 ? 6 : 2.4) * dt);
    o.vx = (o.vx + dx * f * 44 * dt) * brake; o.vz = (o.vz + dz * f * 44 * dt) * brake;
    o.vy = (o.vy + ((1.5 - o.y) * 26 + BALL.gravity * w.env.gravity) * dt) * Math.exp(-4 * dt);
    o.looseAt = w.time;
  }
  if (over) boom(w, 'collapse', [z.x, 1.4, z.z], z.by);
}
/** EARTHSHAKER: a ring that runs outwards. Jump over it. */
function ring(w, z, dt) {
  const p = heroOf('brax').ult, front = ((w.time - z.at) / 1000) * p.speed, back = front - p.speed * dt - 0.35;
  z.hit ??= [];
  for (const { o, d } of foesIn(w, z.team, z.x, z.z, z.r)) {
    if (d > front || d < back || o.y > 0.25 || z.hit.includes(o.slot)) continue;
    z.hit.push(o.slot);
    const own = ballOf(w, o);
    if (applyStatus(w, o, 'lifted', secondsFor(o, p.lift), { by: z.by, up: tossUp(w, o, o.keeper ? 1 : 2.6), push: { x: ((o.x - z.x) / (d || 1)) * 2.5, z: ((o.z - z.z) / (d || 1)) * 2.5 } }) && own) own.robbed = o.slot;
  }
  for (const o of w.balls) {
    const d = Math.hypot(o.x - z.x, o.z - z.z);
    if (o.owner >= 0 || o.y > 0.5 || d > front || d < back) continue;
    o.vy = Math.sqrt(2 * BALL.gravity * w.env.gravity * p.ballPop); o.vx *= 0.4; o.vz *= 0.4; o.looseAt = w.time; o.shot = null; o.pass = null;
  }
}
/** UPDRAFT: everybody and every ball goes up, once per second and visitor. */
function whirl(w, z) {
  const p = heroOf('ayla').skill;
  for (const o of w.bodies) {
    if (!o || o.keeper || o.y > 0.4 || o.status === STATUS.frozen || w.time < (o.upAt ?? 0) || Math.hypot(o.x - z.x, o.z - z.z) > z.r) continue;
    o.upAt = w.time + 1300;
    launchBody(w, o, p.height, 'updraft');
    if (o.status === STATUS.none) setAct(w, o, ACT.leap, 1.4);
  }
  for (const o of w.balls) if (o.owner < 0 && o.y < 1 && o.r < 0.5 && Math.hypot(o.x - z.x, o.z - z.z) < z.r) { o.vy = Math.sqrt(2 * BALL.gravity * w.env.gravity * p.height); o.vx *= 0.35; o.vz *= 0.35; o.looseAt = w.time; }
}
/** HURRICANE: running against it is hard, paper-thin rivals sail away. */
function blow(w, z, dt) {
  const p = heroOf('ayla').ult, dir = attackZ(z.team);
  for (const o of w.bodies) {
    if (!o) continue;
    const mine = o.team === z.team, against = !mine && o.vz * dir < -0.5;
    o.buffs = o.buffs.filter((x) => x.id !== 'wind' + z.team);
    if ((mine && !o.keeper) || against) o.buffs.push({ id: 'wind' + z.team, until: w.time + 100, mods: { spd: mine ? p.mates : p.rivals } });
    if (o.status === STATUS.pancake && !mine) {
      o.z += dir * 7 * dt; o.blown = (o.blown ?? 0) + 7 * dt;
      keepInside(o, ARENAS[w.arena], 0.42, false);
      if (o.blown > 10) { o.blown = -99; combo(w, 'paperPlane', z.by); }
    } else o.blown = 0;
  }
}
/** RAMPART: heroes cannot walk through it. */
function wall(w, z) {
  const s = Math.sin(z.yaw), c = Math.cos(z.yaw);
  for (const o of w.bodies) {
    if (!o || o.y > 1.8 || o.phased || !inZone(z, o.x, o.z, 0.38)) continue;
    const dx = o.x - z.x, dz = o.z - z.z, along = dx * s + dz * c, side = dx * c - dz * s, A = z.d + 0.38 - Math.abs(along), S = z.r + 0.38 - Math.abs(side);
    if (A < S) { const k = (Math.sign(along) || 1) * A; o.x += s * k; o.z += c * k; } else { const k = (Math.sign(side) || 1) * S; o.x += c * k; o.z -= s * k; }
  }
  for (const o of w.balls) if (o.wallAt > (o.wallSeen ?? 0)) { o.wallSeen = o.wallAt; if (inZone(z, o.x, o.z, o.r + 0.5)) o.rampartAt = o.wallAt; }
}
/** Banner, points and a place in the collection. */
export function combo(w, id, slot) {
  const b = w.bodies[slot];
  if (!b) return;
  b.stats.combos++; b.stats.points += 40;
  emit(w, 'combo', { id, s: slot });
}
export { landing, gainUlt, point, teamOf };
